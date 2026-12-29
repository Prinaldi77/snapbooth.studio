/**
 * Snap Booth — Mini Studio Player (Opsi 1)
 * - 3 curated royalty-free instrumental loops in /audio/
 * - Lazy-loaded HTML5 Audio (zero network load until user presses Play)
 * - Smooth fade-in & automatic volume ducking during camera countdown / flipbook recording
 * - Separate Camera SFX toggle
 */

export const STUDIO_TRACKS = [
  {
    id: 'darkroom-jazz',
    num: '01',
    title: 'Darkroom Jazz',
    moodID: 'Piano Rhodes · Vinyl hangat',
    moodEN: 'Rhodes piano · Warm vinyl',
    src: '/audio/01-darkroom-jazz.wav',
  },
  {
    id: 'midnight-ambient',
    num: '02',
    title: 'Midnight Ambient',
    moodID: 'Pad analog · Ruang gelap',
    moodEN: 'Analog pad · Darkroom score',
    src: '/audio/02-midnight-ambient.wav',
  },
  {
    id: 'warm-film',
    num: '03',
    title: 'Warm Film Lo-Fi',
    moodID: 'Lo-fi lembut · Nostalgia 35mm',
    moodEN: 'Soft lo-fi · 35mm nostalgia',
    src: '/audio/03-warm-film.wav',
  },
];

export function initStudioAudio({ isEN = false } = {}) {
  const toggleBtn = document.getElementById('sound-toggle-btn');
  const popover = document.getElementById('audio-popover');
  const playBtn = document.getElementById('audio-play-btn');
  const listEl = document.getElementById('audio-track-list');
  const volRange = document.getElementById('audio-vol-range');
  const volLabel = document.getElementById('audio-vol-label');
  const sfxToggle = document.getElementById('audio-sfx-toggle');
  const statusEl = document.getElementById('audio-status');

  let currentIdx = 0;
  let playing = false;
  let sfxOn = true;
  let userVolume = 0.24;
  let ducked = false;
  let audioEl = null;
  let fadeRaf = 0;

  function effectiveVolume() {
    return ducked ? Math.min(userVolume, 0.06) : userVolume;
  }

  function rampVolume(target, ms = 420) {
    if (!audioEl) return;
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    const startVol = audioEl.volume;
    const startTime = performance.now();
    const step = now => {
      if (!audioEl) return;
      const p = Math.min(1, (now - startTime) / Math.max(1, ms));
      const eased = 1 - Math.pow(1 - p, 2);
      audioEl.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));
      if (p < 1) fadeRaf = requestAnimationFrame(step);
      else fadeRaf = 0;
    };
    fadeRaf = requestAnimationFrame(step);
  }

  function ensureAudio(idx) {
    const track = STUDIO_TRACKS[idx] || STUDIO_TRACKS[0];
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.loop = true;
      audioEl.preload = 'none';
      audioEl.volume = 0;
      audioEl.addEventListener('error', () => {
        playing = false;
        updateUI();
        if (statusEl) {
          statusEl.textContent = isEN ? 'Could not load track.' : 'Gagal memuat lagu.';
        }
      });
    }
    const targetPath = new URL(track.src, location.origin).href;
    if (audioEl.src !== targetPath) {
      audioEl.src = track.src;
      audioEl.load();
    }
    return audioEl;
  }

  async function playTrack(idx = currentIdx) {
    currentIdx = idx;
    const el = ensureAudio(idx);
    if (statusEl) statusEl.textContent = '';
    try {
      el.volume = Math.min(el.volume, 0.02);
      await el.play();
      playing = true;
      rampVolume(effectiveVolume(), 650);
    } catch (e) {
      playing = false;
      if (statusEl) {
        statusEl.textContent = isEN ? 'Tap again to start audio.' : 'Ketuk lagi untuk memutar audio.';
      }
    }
    updateUI();
  }

  function pauseTrack() {
    if (!audioEl) {
      playing = false;
      updateUI();
      return;
    }
    playing = false;
    rampVolume(0, 260);
    setTimeout(() => {
      if (!playing && audioEl) audioEl.pause();
    }, 280);
    updateUI();
  }

  function renderTracks() {
    if (!listEl) return;
    listEl.innerHTML = '';
    STUDIO_TRACKS.forEach((track, idx) => {
      const active = idx === currentIdx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'audio-track' + (active ? ' is-active' : '') + (active && playing ? ' is-playing' : '');
      btn.setAttribute('aria-pressed', String(active && playing));
      btn.innerHTML = `
        <span class="audio-track-num">${track.num}</span>
        <span class="audio-track-meta">
          <span class="audio-track-title">${track.title}</span>
          <span class="audio-track-mood">${isEN ? track.moodEN : track.moodID}</span>
        </span>
        <span class="audio-track-state" aria-hidden="true">${active && playing ? '<i class="eq"></i><i class="eq"></i><i class="eq"></i>' : '▸'}</span>
      `;
      btn.addEventListener('click', () => {
        if (idx === currentIdx && playing) pauseTrack();
        else playTrack(idx);
      });
      listEl.appendChild(btn);
    });
  }

  function updateUI() {
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-playing', playing);
      toggleBtn.setAttribute('aria-pressed', String(playing || sfxOn));
      const txt = toggleBtn.querySelector('.sound-text');
      if (txt) {
        txt.textContent = playing ? STUDIO_TRACKS[currentIdx].num : (sfxOn ? 'Audio' : 'Mute');
      }
    }
    if (playBtn) {
      playBtn.textContent = playing ? (isEN ? 'Pause' : 'Jeda') : (isEN ? 'Play' : 'Putar');
      playBtn.setAttribute('aria-pressed', String(playing));
    }
    if (sfxToggle) {
      sfxToggle.setAttribute('aria-pressed', String(sfxOn));
      sfxToggle.classList.toggle('is-active', sfxOn);
      const stateTxt = sfxToggle.querySelector('.sfx-state');
      if (stateTxt) stateTxt.textContent = sfxOn ? 'ON' : 'OFF';
    }
    if (volLabel) {
      volLabel.textContent = `${Math.round(userVolume * 100)}%`;
    }
    renderTracks();
  }

  function setPopoverOpen(open) {
    if (!popover || !toggleBtn) return;
    popover.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
  }

  toggleBtn?.addEventListener('click', e => {
    e.stopPropagation();
    if (!popover) return;
    setPopoverOpen(popover.hidden);
  });

  playBtn?.addEventListener('click', () => {
    if (playing) pauseTrack();
    else playTrack(currentIdx);
  });

  volRange?.addEventListener('input', e => {
    userVolume = Math.max(0, Math.min(1, Number(e.target.value) / 100));
    if (audioEl && playing) rampVolume(effectiveVolume(), 120);
    if (volLabel) volLabel.textContent = `${Math.round(userVolume * 100)}%`;
  });

  sfxToggle?.addEventListener('click', () => {
    sfxOn = !sfxOn;
    updateUI();
  });

  document.addEventListener('click', e => {
    if (!popover || popover.hidden) return;
    if (popover.contains(e.target) || toggleBtn?.contains(e.target)) return;
    setPopoverOpen(false);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && popover && !popover.hidden) {
      setPopoverOpen(false);
    }
  });

  // Initial state
  if (volRange) volRange.value = String(Math.round(userVolume * 100));
  updateUI();

  return {
    isSfxOn() {
      return sfxOn;
    },
    setDucking(on) {
      ducked = Boolean(on);
      if (audioEl && playing) {
        rampVolume(effectiveVolume(), ducked ? 220 : 520);
      }
    },
  };
}
