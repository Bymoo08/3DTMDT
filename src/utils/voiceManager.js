/**
 * Vietnamese Smart-HQ Voice & PA Broadcast Manager (v10)
 * - Tier 1 (0ms latency): Pre-generated Microsoft Neural Vietnamese MP3s in ./assets/voices/<key>.mp3
 *   (vi-VN-HoaiMyNeural & vi-VN-NamMinhNeural)
 * - Tier 2 (Dynamic Vietnamese text): Local /api/tts Neural endpoint in serve.py
 * - Tier 3 (Offline fallback): Browser Web Speech API (lang = 'vi-VN')
 */

const VOICE_STORAGE_KEY = 'tmdt3d_voice_enabled';

export function createVoiceManager() {
  let enabled = localStorage.getItem(VOICE_STORAGE_KEY) !== '0';
  let audioCtx = null;
  let currentAudio = null;
  let playToken = 0;
  const listeners = new Set();
  const audioCache = new Map();

  function emit(state) {
    listeners.forEach((fn) => fn(state));
  }

  function ensureAudioContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  /** Pleasant 2-tone smart building PA chime before voice announcement. */
  function playBroadcastChime() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [
        { freq: 587.33, start: 0, dur: 0.14 },   // D5
        { freq: 880.0, start: 0.11, dur: 0.22 }  // A5
      ];
      notes.forEach(({ freq, start, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(0.11, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      });
    } catch {
      // Ignore WebAudio chime errors
    }
  }

  function stopCurrent({ silent = false } = {}) {
    playToken++;
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch {
        // Ignore
      }
      currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    if (!silent) {
      emit({ playing: false });
    }
  }

  function speakWebSpeechFallback(text, meta, token) {
    if (!('speechSynthesis' in window)) {
      emit({ playing: false });
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      utter.rate = 1.04;
      const voices = window.speechSynthesis.getVoices();
      const vnVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('vi'));
      if (vnVoice) utter.voice = vnVoice;

      utter.onend = () => {
        if (token === playToken) emit({ playing: false });
      };
      utter.onerror = () => {
        if (token === playToken) emit({ playing: false });
      };

      emit({ playing: true, ...meta, text });
      window.speechSynthesis.speak(utter);
    } catch {
      emit({ playing: false });
    }
  }

  function playAudioUrl(url, text, meta, token, allowDynamicFallback = true) {
    let audio = audioCache.get(url);
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      audio.src = url;
      audioCache.set(url, audio);
    } else {
      audio.currentTime = 0;
    }

    currentAudio = audio;
    emit({ playing: true, ...meta, text });

    audio.onended = () => {
      if (token === playToken) {
        currentAudio = null;
        emit({ playing: false });
      }
    };

    audio.onerror = () => {
      if (token !== playToken) return;
      currentAudio = null;
      if (allowDynamicFallback) {
        const dynUrl = `/api/tts?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(meta.voiceId || 'vi-VN-HoaiMyNeural')}`;
        playAudioUrl(dynUrl, text, meta, token, false);
      } else {
        speakWebSpeechFallback(text, meta, token);
      }
    };

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (token === playToken) {
          speakWebSpeechFallback(text, meta, token);
        }
      });
    }
  }

  // Warm-preload the most common room voices after startup idle
  setTimeout(() => {
    ['r-meeting', 'r-pantry', 'r-studio', 'r-exec'].forEach((k) => {
      const url = `./assets/voices/${k}.mp3`;
      const a = new Audio();
      a.preload = 'metadata';
      a.src = url;
      audioCache.set(url, a);
    });
  }, 1500);

  return {
    isEnabled() {
      return enabled;
    },
    setEnabled(val) {
      enabled = Boolean(val);
      localStorage.setItem(VOICE_STORAGE_KEY, enabled ? '1' : '0');
      if (!enabled) stopCurrent();
      return enabled;
    },
    toggle() {
      return this.setEnabled(!enabled);
    },
    stop() {
      stopCurrent();
    },
    onStateChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    /** Play dedicated Vietnamese voice announcement for one of the 13 rooms (or 'summon-all' / 'dismiss'). */
    speakRoomAction(room, { forceAll = false } = {}) {
      if (!enabled || !room) return;
      stopCurrent({ silent: true });
      const token = ++playToken;
      playBroadcastChime();

      const act = room.roomAction || {};
      const useSummonAllClip = forceAll && act.agents !== 'all';
      const clipKey = useSummonAllClip ? 'summon-all' : room.id;
      const text = useSummonAllClip
        ? `Thông báo điều động: Triệu tập toàn bộ 10 AI Agent khẩn trương di chuyển về ${room.name}.`
        : act.voiceText || act.desc || room.description;
      const voiceId = act.voiceId || 'vi-VN-HoaiMyNeural';
      const voiceLabel = voiceId.includes('NamMinh') ? 'Giọng Nam Minh AI' : 'Giọng Hoài My AI';

      const meta = {
        roomCode: room.code,
        roomName: room.shortName,
        voiceId,
        voiceLabel
      };

      setTimeout(() => {
        if (token !== playToken) return;
        playAudioUrl(`./assets/voices/${clipKey}.mp3`, text, meta, token, true);
      }, 170);
    },
    speakClip(clipKey, text, meta = {}) {
      if (!enabled) return;
      stopCurrent({ silent: true });
      const token = ++playToken;
      playBroadcastChime();
      setTimeout(() => {
        if (token !== playToken) return;
        playAudioUrl(`./assets/voices/${clipKey}.mp3`, text, {
          roomCode: meta.roomCode || 'TÒA NHÀ',
          roomName: meta.roomName || 'Điều hành Trung tâm',
          voiceId: meta.voiceId || 'vi-VN-NamMinhNeural',
          voiceLabel: meta.voiceLabel || 'Giọng AI Tiếng Việt'
        }, token, true);
      }, 150);
    },
    speakCustom(text, { roomCode = 'CHỈ THỊ', roomName = 'Giao việc 3D', voiceId = 'vi-VN-NamMinhNeural' } = {}) {
      if (!enabled || !text) return;
      stopCurrent({ silent: true });
      const token = ++playToken;
      playBroadcastChime();
      const voiceLabel = voiceId.includes('NamMinh') ? 'Giọng Nam Minh AI' : 'Giọng Hoài My AI';
      const dynUrl = `/api/tts?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(voiceId)}`;
      setTimeout(() => {
        if (token !== playToken) return;
        playAudioUrl(dynUrl, text, { roomCode, roomName, voiceId, voiceLabel }, token, false);
      }, 150);
    }
  };
}
