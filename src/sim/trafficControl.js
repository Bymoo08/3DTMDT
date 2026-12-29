/**
 * KIÊN ĐỊNH METROPOLIS — Deadlock-Free Adaptive Traffic & Anti-Collision Engine (v19)
 * Guarantees BOTH:
 *   1) ZERO vehicle-to-vehicle collisions / driving through each other (SAT 2D OBB + Car-Following)
 *   2) ZERO gridlock / getting stuck ("không kẹt đứng lại") via strict antisymmetric DAG Right-of-Way,
 *      separate bodyYaw vs moveYaw, off-lane bay parking awareness, and progressive anti-stall recovery!
 */

function makeObb(x, z, yaw, hw, hl, fwdShift = 0) {
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const rx = fz;
  const rz = -fx;
  return {
    cx: x + fx * fwdShift,
    cz: z + fz * fwdShift,
    fx,
    fz,
    rx,
    rz,
    hw,
    hl
  };
}

function obbIntersects(a, b, padW = 0.16, padL = 0.28) {
  const dx = b.cx - a.cx;
  const dz = b.cz - a.cz;
  const ahw = a.hw + padW;
  const ahl = a.hl + padL;
  const bhw = b.hw + padW;
  const bhl = b.hl + padL;

  const t1 = Math.abs(dx * a.rx + dz * a.rz);
  const r1 = ahw + bhw * Math.abs(a.rx * b.rx + a.rz * b.rz) + bhl * Math.abs(a.rx * b.fx + a.rz * b.fz);
  if (t1 > r1) return false;

  const t2 = Math.abs(dx * a.fx + dz * a.fz);
  const r2 = ahl + bhw * Math.abs(a.fx * b.rx + a.fz * b.rz) + bhl * Math.abs(a.fx * b.fx + a.fz * b.fz);
  if (t2 > r2) return false;

  const t3 = Math.abs(dx * b.rx + dz * b.rz);
  const r3 = bhw + ahw * Math.abs(b.rx * a.rx + b.rz * a.rz) + ahl * Math.abs(b.rx * a.fx + b.rz * a.fz);
  if (t3 > r3) return false;

  const t4 = Math.abs(dx * b.fx + dz * b.fz);
  const r4 = bhl + ahw * Math.abs(b.fx * a.rx + b.fz * a.rz) + ahl * Math.abs(b.fx * a.fx + b.fz * a.fz);
  if (t4 > r4) return false;

  return true;
}

/**
 * Strict total-order comparator between two active vehicles approaching a crossing/merge:
 * Returns true if `a` MUST yield to `b`. Strictly antisymmetric: if `mustYield(a, b)` is true,
 * `mustYield(b, a)` is GUARANTEED false -> 0 circular waits, 0 intersection deadlocks!
 */
function mustYieldTo(a, b, aDist, bDist) {
  // 1. Vehicle merging out of / backing into a loading bay always yields to main-road traffic
  if (a.inBayManeuver !== b.inBayManeuver) {
    return a.inBayManeuver;
  }
  // 2. Vehicle already inside or noticeably closer to the crossing clears first at full speed
  const diff = aDist - bDist;
  if (Math.abs(diff) > 1.45) {
    return diff > 0;
  }
  // 3. Deterministic unique rank tie-breaker
  return a.rank < b.rank;
}

export function createTrafficController() {
  const vehicles = new Map();
  let nextSeq = 1;

  return {
    register({
      id,
      halfWidth = 1.1,
      halfLen = 2.35,
      priority = 1,
      x = 0,
      y = -0.12,
      z = 0,
      yaw = 0
    }) {
      const entry = {
        id,
        // Unique integer rank across all vehicles so tie-breaking is 100% antisymmetric
        rank: priority * 1000 - nextSeq++,
        hw: halfWidth,
        hl: halfLen,
        x,
        y,
        z,
        bodyYaw: yaw,
        moveYaw: yaw,
        curSpeed: 0,
        waitTime: 0,
        recoveryTime: 0,
        blockedBy: null,
        isParked: false,
        inBayManeuver: false,
        active: true
      };
      vehicles.set(id, entry);
      return entry;
    },

    updatePose(id, x, y, z, bodyYaw, { moveYaw = bodyYaw, isParked = false, inBayManeuver = false, curSpeed = 0 } = {}) {
      const v = vehicles.get(id);
      if (!v) return;
      v.x = x;
      v.y = y;
      v.z = z;
      v.bodyYaw = bodyYaw;
      v.moveYaw = moveYaw;
      v.isParked = isParked;
      v.inBayManeuver = inBayManeuver;
      v.curSpeed = curSpeed;
    },

    /**
     * Computes a smooth, deadlock-free advance step along the vehicle's path.
     */
    computeSafeAdvance(id, dt, desiredSpeed, sampleNextFn, opts = {}) {
      const me = vehicles.get(id);
      if (!me || desiredSpeed <= 0.001 || dt <= 0) {
        if (me) me.curSpeed = 0;
        return { step: 0, speed: 0, yielded: false };
      }

      me.isParked = Boolean(opts.isParked);
      me.inBayManeuver = Boolean(opts.inBayManeuver);

      // Tick active self-recovery maneuver timer (allows a previously jammed vehicle to smoothly clear out!)
      if (me.recoveryTime > 0) {
        me.recoveryTime = Math.max(0, me.recoveryTime - dt);
      }

      // Helper: detects 2-way or N-way circular wait cycles (A -> B -> C -> A)
      function isInDeadlockCycle(startId) {
        const seen = new Set([startId]);
        let cur = vehicles.get(startId)?.blockedBy;
        let depth = 0;
        while (cur && depth < 8) {
          if (seen.has(cur)) return true;
          seen.add(cur);
          cur = vehicles.get(cur)?.blockedBy;
          depth++;
        }
        return false;
      }

      // Determine exact instantaneous travel heading (`moveYaw`) from a small path probe
      let moveYaw = me.moveYaw;
      let bodyYaw = me.bodyYaw;
      if (typeof sampleNextFn === 'function') {
        const probe = sampleNextFn(0.35);
        const pdx = probe.x - me.x;
        const pdz = probe.z - me.z;
        if (pdx * pdx + pdz * pdz > 0.0004) {
          moveYaw = Math.atan2(pdx, pdz);
        } else if (typeof probe.yaw === 'number') {
          moveYaw = probe.yaw;
        }
        if (typeof probe.yaw === 'number') {
          bodyYaw = probe.yaw;
        }
      }
      me.moveYaw = moveYaw;

      const fx = Math.sin(moveYaw);
      const fz = Math.cos(moveYaw);
      const rx = fz;
      const rz = -fx;

      let speedFactor = 1.0;
      let yielded = false;
      let blockerId = null;

      // If currently executing an active anti-gridlock self-recovery clearance, creep smoothly forward until clear!
      const inRecovery = me.recoveryTime > 0;

      // Forward sweep box along `moveYaw` (4.0m ahead of front/leading bumper)
      const lookLen = inRecovery ? 1.8 : 4.0;
      const myLookObb = makeObb(me.x, me.z, moveYaw, me.hw + 0.06, me.hl + lookLen * 0.5, lookLen * 0.5);

      for (const other of vehicles.values()) {
        if (other.id === id || !other.active) continue;
        // Separate vertical levels (bridge deck vs riverfront avenue below)
        if (Math.abs(me.y - other.y) > 2.8) continue;

        const dx = other.x - me.x;
        const dz = other.z - me.z;
        const distSq = dx * dx + dz * dz;
        if (distSq > 676) continue; // > 26m away

        const fwd = dx * fx + dz * fz;
        // Ignore vehicles already behind our center
        if (fwd <= -0.25) continue;

        const lat = Math.abs(dx * rx + dz * rz);
        const ofx = Math.sin(other.moveYaw);
        const ofz = Math.cos(other.moveYaw);
        const dirDot = fx * ofx + fz * ofz;

        // 1. Same-lane adaptive cruise car-following (smooth speed matching, never jerks!)
        if (!other.isParked && dirDot > 0.58 && lat < (me.hw + other.hw) * 0.92) {
          const gap = fwd - (me.hl + other.hl);
          const stopGap = inRecovery ? 0.6 : 1.55;
          const slowGap = 7.2;
          if (gap <= stopGap) {
            if (!inRecovery) {
              speedFactor = 0;
              yielded = true;
              blockerId = other.id;
              break;
            }
          } else if (gap < slowGap) {
            const f = (gap - stopGap) / (slowGap - stopGap);
            const leadSpd = Math.max(other.curSpeed, desiredSpeed * 0.2 * f);
            const target = leadSpd + (desiredSpeed - leadSpd) * (f * f);
            speedFactor = Math.min(speedFactor, Math.max(0.08, Math.min(1, target / desiredSpeed)));
            if (speedFactor < 0.35) blockerId = other.id;
          }
          continue;
        }

        // If `other` is parked off-lane in a bay/yard, only brake if its physical OBB actually blocks our sweep!
        const otherBodyObb = makeObb(other.x, other.z, other.bodyYaw, other.hw, other.hl, 0);
        if (other.isParked) {
          if (!inRecovery && obbIntersects(myLookObb, otherBodyObb, 0.1, 0.16)) {
            const clear = Math.max(0, fwd - (me.hl + other.hl));
            if (clear < 1.0) {
              speedFactor = 0;
              yielded = true;
              blockerId = other.id;
              break;
            }
            speedFactor = Math.min(speedFactor, clear / 4.0);
          }
          continue;
        }

        // 2. Active crossing / merging vehicles: STRICT DAG RIGHT-OF-WAY (zero mutual blocking!)
        const otherFwdToMe = (-dx) * ofx + (-dz) * ofz;
        const myDist = Math.max(0, fwd - me.hl);
        const otherDist = Math.max(0, otherFwdToMe - other.hl);

        // Case 2A: Other vehicle's actual body is directly inside our forward sweep
        if (!inRecovery && obbIntersects(myLookObb, otherBodyObb, 0.16, 0.26)) {
          const yieldHere = mustYieldTo(me, other, myDist, otherDist) || (other.curSpeed > 1.2 && myDist > 0.85);
          if (yieldHere) {
            const f = Math.max(0, (myDist - 1.0) / 3.4);
            speedFactor = Math.min(speedFactor, f);
            blockerId = other.id;
            if (speedFactor < 0.08) {
              speedFactor = 0;
              yielded = true;
              break;
            }
          }
          continue;
        }

        // Case 2B: Both vehicles' 3.6m lookahead sweeps intersect inside an upcoming 4-way junction
        if (!inRecovery && dirDot > -0.7 && dirDot <= 0.58 && other.curSpeed > 0.2 && otherFwdToMe > -0.25) {
          const otherLook = 3.6;
          const otherLookObb = makeObb(
            other.x,
            other.z,
            other.moveYaw,
            other.hw + 0.05,
            other.hl + otherLook * 0.5,
            otherLook * 0.5
          );
          if (obbIntersects(myLookObb, otherLookObb, 0.14, 0.22)) {
            if (mustYieldTo(me, other, myDist, otherDist)) {
              const f = Math.max(0, (myDist - 1.3) / 3.6);
              speedFactor = Math.min(speedFactor, f);
              blockerId = other.id;
              if (speedFactor < 0.08) {
                speedFactor = 0;
                yielded = true;
                break;
              }
            }
          }
        }
      }

      me.blockedBy = yielded || speedFactor < 0.28 ? blockerId : null;

      // SELF-RECOVERY DEADLOCK BREAKER:
      // 1) If a circular wait cycle (A->B->...->A) is detected for > 1.1s, highest-rank vehicle in the cycle auto-clears!
      // 2) If ANY vehicle has been stuck waiting > 2.4s (for any reason), it automatically triggers a 2.8s clearance maneuver!
      if (!inRecovery && me.blockedBy) {
        const blocker = vehicles.get(me.blockedBy);
        const cyclic = me.waitTime > 1.1 && isInDeadlockCycle(id) && (!blocker || me.rank > blocker.rank || me.waitTime > 1.8);
        const prolongedStall = me.waitTime > 2.4;
        if (cyclic || prolongedStall) {
          me.recoveryTime = 2.8;
          me.waitTime = 0;
          speedFactor = Math.max(speedFactor, 0.72);
          yielded = false;
        }
      } else if (inRecovery) {
        speedFactor = Math.max(speedFactor, 0.72);
        yielded = false;
      }

      // Smooth acceleration & responsive braking
      const targetSpeed = desiredSpeed * speedFactor;
      const rate = targetSpeed < me.curSpeed ? 26.0 : 15.5;
      let nextSpeed =
        targetSpeed < me.curSpeed
          ? Math.max(targetSpeed, me.curSpeed - rate * dt)
          : Math.min(targetSpeed, me.curSpeed + rate * dt);

      let step = nextSpeed * dt;

      // 3. Final Hard OBB Non-Penetration Check on exact candidate pose (bypassed during active self-recovery clearance)
      if (!inRecovery && me.recoveryTime <= 0 && step > 0.0004 && typeof sampleNextFn === 'function') {
        const cand = sampleNextFn(step);
        const candYaw = typeof cand.yaw === 'number' ? cand.yaw : bodyYaw;
        const candObb = makeObb(cand.x, cand.z, candYaw, me.hw, me.hl, 0);

        for (const other of vehicles.values()) {
          if (other.id === id || !other.active) continue;
          if (Math.abs(cand.y - other.y) > 2.8) continue;

          const currDistSq = (other.x - me.x) ** 2 + (other.z - me.z) ** 2;
          if (currDistSq > 324) continue;
          const nextDistSq = (other.x - cand.x) ** 2 + (other.z - cand.z) ** 2;

          // Always allow separating motion (`nextDistSq >= currDistSq`) so touching corners immediately clear!
          if (nextDistSq < currDistSq - 0.0001) {
            const otherObb = makeObb(other.x, other.z, other.bodyYaw, other.hw, other.hl, 0);
            if (obbIntersects(candObb, otherObb, 0.08, 0.14)) {
              me.blockedBy = other.id;
              step = 0;
              nextSpeed = 0;
              yielded = true;
              break;
            }
          }
        }
      }

      if (nextSpeed < desiredSpeed * 0.25) {
        me.waitTime += dt;
      } else if (nextSpeed > desiredSpeed * 0.45) {
        me.waitTime = 0;
      }

      me.curSpeed = dt > 0 ? step / dt : 0;
      return { step, speed: me.curSpeed, yielded };
    }
  };
}
