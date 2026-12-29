import * as THREE from 'three';
import { WORKFLOW_LINKS } from '../data/officeData.js?v=30';
import { isFloorVisible, viewState } from '../sim/viewState.js?v=30';

export function buildWorkflows(scene) {
  const group = new THREE.Group();
  const items = [];

  const cyanTubeMat = new THREE.MeshBasicMaterial({ color: '#00d4ff', transparent: true, opacity: 0.42 });
  const orangeTubeMat = new THREE.MeshBasicMaterial({ color: '#ff8a1e', transparent: true, opacity: 0.45 });
  const cyanPacketMat = new THREE.MeshBasicMaterial({ color: '#a5f3fc' });
  const orangePacketMat = new THREE.MeshBasicMaterial({ color: '#fed7aa' });
  const packetGeo = new THREE.SphereGeometry(0.14, 10, 10);

  WORKFLOW_LINKS.forEach((link, idx) => {
    const start = new THREE.Vector3(...link.from);
    const end = new THREE.Vector3(...link.to);
    const mid = start.clone().lerp(end, 0.5);
    const dist = start.distanceTo(end);
    mid.y += Math.min(3.2, 0.9 + dist * 0.08);

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.045, 6, false);
    const isOrange = link.color === 'orange';
    const tube = new THREE.Mesh(tubeGeo, isOrange ? orangeTubeMat : cyanTubeMat);
    group.add(tube);

    const linkPackets = [];
    for (let p = 0; p < 2; p++) {
      const pkt = new THREE.Mesh(packetGeo, isOrange ? orangePacketMat : cyanPacketMat);
      group.add(pkt);
      linkPackets.push({
        mesh: pkt,
        curve,
        speed: 0.22 + (idx % 3) * 0.05,
        offset: p * 0.5 + idx * 0.13
      });
    }
    items.push({ link, tube, packets: linkPackets });
  });

  scene.add(group);

  return {
    setVisible(visible) {
      group.visible = visible;
    },
    update(t) {
      if (!group.visible) return;
      items.forEach(({ link, tube, packets }) => {
        const show = viewState.focusFloor !== 'all' && isFloorVisible(link.fromFloor) && isFloorVisible(link.toFloor);
        tube.visible = show;
        packets.forEach((p) => {
          p.mesh.visible = show;
          if (show) {
            const u = (t * p.speed + p.offset) % 1;
            p.curve.getPointAt(u, p.mesh.position);
          }
        });
      });
    }
  };
}
