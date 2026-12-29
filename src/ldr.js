// Snap Booth — Real-Time Multi-Device LDR Mode (Supabase Postgres + Realtime Broadcast)
import { supabase, isSupabaseReady } from './supabase.js';
import { drawDemoSubjectLayer } from './backdrops.js';

const $ = (s, r = document) => r.querySelector(s);

function getClientId() {
  try {
    let id = sessionStorage.getItem('snapbooth_client_id');
    if (!id) {
      id = 'c_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      sessionStorage.setItem('snapbooth_client_id', id);
    }
    return id;
  } catch (e) {
    return 'c_' + Math.random().toString(36).slice(2, 10);
  }
}

function getSavedName(fallback) {
  try { return localStorage.getItem('snapbooth_display_name') || fallback; }
  catch (e) { return fallback; }
}

function saveName(name) {
  try { localStorage.setItem('snapbooth_display_name', name); } catch (e) {}
}

function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

function compositeGrid(entries, shotIdx) {
  // entries: [{ clientId, name, img }]
  const W = 640;
  const H = 480;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#0B0B0B';
  ctx.fillRect(0, 0, W, H);

  const count = Math.max(1, entries.length);
  const gap = 4;

  const drawFit = (img, x, y, w, h, label) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const sw = img.width || img.naturalWidth || 480;
    const sh = img.height || img.naturalHeight || 360;
    const sc = Math.max(w / sw, h / sh);
    const dw = sw * sc, dh = sh * sc;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    if (label) {
      ctx.font = '600 13px "Inter Tight", sans-serif';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(0,0,0,0.62)';
      ctx.fillRect(x + 8, y + h - 26, tw + 14, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(label, x + 15, y + h - 12);
    }
    ctx.restore();
  };

  if (count === 1) {
    drawFit(entries[0].img, 0, 0, W, H, entries[0].name);
  } else if (count === 2) {
    const cw = (W - gap) / 2;
    drawFit(entries[0].img, 0, 0, cw, H, entries[0].name);
    drawFit(entries[1].img, cw + gap, 0, cw, H, entries[1].name);
  } else {
    const cw = (W - gap) / 2;
    const ch = (H - gap) / 2;
    entries.slice(0, 4).forEach((ent, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      drawFit(ent.img, col * (cw + gap), row * (ch + gap), cw, ch, ent.name);
    });
  }
  return cv;
}

export function initLdrController(ctx) {
  const {
    state,
    enterStudio,
    startCamera,
    countdown,
    captureFromVideo,
    fillDemo,
    buildSlots,
    renderStrip,
    updateHUD,
    openModal,
    closeModal,
    isEN,
    beep,
  } = ctx;

  const clientId = getClientId();
  let roomSize = 2;
  let activeRoom = null; // { code, maxPeople, shotCount, isHost }
  let participants = [];
  let channel = null;
  let myReady = false;
  let collectedFrames = {}; // { [shotIdx]: { [clientId]: { clientId, name, img } } }

  const T = isEN ? {
    noDb: 'Supabase is not configured yet.',
    enterName: 'Please enter your name first.',
    enterCode: 'Enter a valid room code (e.g. SNAP-XXXX).',
    roomNotFound: 'Room not found or already expired.',
    roomFull: 'This room is already full.',
    creating: 'Creating room…',
    joining: 'Joining room…',
    linkCopied: 'Invite link copied ✓',
    readyOn: 'Ready ✓',
    readyOff: 'Tap Ready',
    hostBadge: 'HOST',
    guestReady: 'READY',
    guestWait: 'WAITING',
    people: n => `${n} people`,
    waMsg: (code, url) => `Let's take an LDR photo strip together on Snap Booth! Room code: ${code}\n${url}`,
    shootLive: (i, n) => `LDR Sync · Shooting frame ${i} / ${n}…`,
    shootDone: 'LDR strip combined! Pick a template & download HD.',
    demoMsg: n => `Demo room (${n} people): snap poses and download your strip.`,
  } : {
    noDb: 'Supabase belum terkonfigurasi.',
    enterName: 'Isi nama kamu dulu ya.',
    enterCode: 'Masukkan kode room yang valid (misal SNAP-XXXX).',
    roomNotFound: 'Room tidak ditemukan atau sudah kedaluwarsa.',
    roomFull: 'Room ini sudah penuh.',
    creating: 'Membuat room…',
    joining: 'Masuk ke room…',
    linkCopied: 'Link undangan disalin ✓',
    readyOn: 'Siap ✓',
    readyOff: 'Saya Siap',
    hostBadge: 'HOST',
    guestReady: 'SIAP',
    guestWait: 'MENUNGGU',
    people: n => `${n} orang`,
    waMsg: (code, url) => `Yuk foto strip LDR bareng di Snap Booth! Kode room: ${code}\n${url}`,
    shootLive: (i, n) => `LDR Sinkron · Memotret frame ${i} / ${n}…`,
    shootDone: 'Strip LDR berhasil digabung! Pilih template & unduh HD.',
    demoMsg: n => `Demo room ${n} orang: ambil foto lalu unduh stripnya.`,
  };

  function setStatus(msg) {
    const el = $('#ldr-demo-note');
    if (el) el.textContent = msg || '';
  }

  function setView(view) {
    const setup = $('#ldr-setup-view');
    const lobby = $('#ldr-lobby-view');
    if (setup) setup.hidden = view !== 'setup';
    if (lobby) lobby.hidden = view !== 'lobby';
  }

  function renderRoster() {
    const list = $('#ldr-roster');
    const pill = $('#ldr-count-pill');
    const startBtn = $('#ldr-start-btn');
    const readyBtn = $('#ldr-ready-btn');
    if (!activeRoom) return;

    if (pill) pill.textContent = `${participants.length} / ${activeRoom.maxPeople}`;
    if (list) {
      list.innerHTML = participants.map(p => {
        const isMe = p.client_id === clientId;
        const badge = p.is_host
          ? `<span class="ldr-badge is-host">${T.hostBadge}</span>`
          : `<span class="ldr-badge ${p.is_ready ? 'is-ready' : ''}">${p.is_ready ? T.guestReady : T.guestWait}</span>`;
        const safeName = p.display_name.replace(/[<>&"]/g, '');
        return `<li class="ldr-member"><span>${safeName}${isMe ? ' (you)' : ''}</span>${badge}</li>`;
      }).join('');
    }
    if (startBtn) startBtn.hidden = !activeRoom.isHost;
    if (readyBtn) {
      readyBtn.hidden = activeRoom.isHost;
      readyBtn.textContent = myReady ? T.readyOn : T.readyOff;
      readyBtn.classList.toggle('btn-ink', !myReady);
      readyBtn.classList.toggle('btn-outline', myReady);
    }
  }

  async function refreshRoster() {
    if (!supabase || !activeRoom) return;
    const { data } = await supabase
      .from('ldr_participants')
      .select('client_id, display_name, is_host, is_ready, joined_at')
      .eq('room_code', activeRoom.code)
      .order('joined_at', { ascending: true });
    if (data) {
      participants = data;
      renderRoster();
    }
  }

  function captureEncodedFrame(shotIdx) {
    let cv = captureFromVideo();
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = 480; cv.height = 360;
      drawDemoSubjectLayer(cv.getContext('2d'), 480, 360, shotIdx + (activeRoom?.isHost ? 0 : 1), false);
    }
    // Scale down for fast Realtime broadcast (< 50KB)
    const out = document.createElement('canvas');
    out.width = 480; out.height = 360;
    const octx = out.getContext('2d');
    octx.drawImage(cv, 0, 0, 480, 360);
    return { canvas: out, dataUrl: out.toDataURL('image/jpeg', 0.78) };
  }

  async function applyCompositeShot(shotIdx) {
    const bucket = collectedFrames[shotIdx];
    if (!bucket) return;
    // Keep deterministic order matching participant join order
    const ordered = [];
    participants.forEach(p => {
      if (bucket[p.client_id]) ordered.push(bucket[p.client_id]);
    });
    Object.values(bucket).forEach(entry => {
      if (!ordered.some(o => o.clientId === entry.clientId)) ordered.push(entry);
    });
    if (!ordered.length) return;
    const comp = compositeGrid(ordered, shotIdx);
    state.slots[shotIdx] = { src: comp, zoom: 1, panX: 0, panY: 0 };
    buildSlots();
    renderStrip();
    updateHUD();
  }

  async function runSyncedShoot(shotCount, timerSec) {
    collectedFrames = {};
    closeModal('ldr-modal');
    state.shotCount = shotCount;
    enterStudio('camera');
    await startCamera().catch(() => {});

    const st = $('#export-status');
    const myName = getSavedName(activeRoom?.isHost ? 'Host' : 'Guest');

    for (let i = 0; i < shotCount; i++) {
      if (st) st.textContent = T.shootLive(i + 1, shotCount);
      await countdown(timerSec);
      const { canvas, dataUrl } = captureEncodedFrame(i);
      beep(1150, 0.08);
      if (!collectedFrames[i]) collectedFrames[i] = {};
      collectedFrames[i][clientId] = { clientId, name: myName, img: canvas };
      await applyCompositeShot(i);

      if (channel) {
        channel.send({
          type: 'broadcast',
          event: 'ldr_frame',
          payload: { shotIdx: i, clientId, name: myName, dataUrl },
        });
      }
      if (i < shotCount - 1) await new Promise(r => setTimeout(r, 450));
    }
    if (st) st.textContent = T.shootDone;
  }

  function subscribeRoom(code) {
    if (channel) { supabase.removeChannel(channel); channel = null; }
    channel = supabase.channel(`ldr:${code}`, { config: { broadcast: { self: false } } });

    channel
      .on('broadcast', { event: 'sync_roster' }, () => { refreshRoster(); })
      .on('broadcast', { event: 'start_shoot' }, ({ payload }) => {
        runSyncedShoot(payload.shotCount || 4, payload.timer || 3);
      })
      .on('broadcast', { event: 'ldr_frame' }, async ({ payload }) => {
        if (!payload || typeof payload.shotIdx !== 'number' || !payload.dataUrl) return;
        try {
          const img = await loadImage(payload.dataUrl);
          if (!collectedFrames[payload.shotIdx]) collectedFrames[payload.shotIdx] = {};
          collectedFrames[payload.shotIdx][payload.clientId] = {
            clientId: payload.clientId,
            name: payload.name || 'Friend',
            img,
          };
          await applyCompositeShot(payload.shotIdx);
        } catch (e) {}
      })
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') {
          await refreshRoster();
          channel.send({ type: 'broadcast', event: 'sync_roster', payload: { from: clientId } });
        }
      });
  }

  async function createLiveRoom() {
    if (!isSupabaseReady) { setStatus(T.noDb); return; }
    const nameInput = $('#ldr-name-input');
    const name = (nameInput?.value || '').trim();
    if (!name) { setStatus(T.enterName); nameInput?.focus(); return; }
    saveName(name);
    setStatus(T.creating);

    const code = 'SNAP-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const { error: rErr } = await supabase.from('ldr_rooms').insert({
      code,
      host_id: clientId,
      max_people: roomSize,
      shot_count: state.shotCount,
      status: 'waiting',
    });
    if (rErr) { setStatus(rErr.message); return; }

    const { error: pErr } = await supabase.from('ldr_participants').insert({
      room_code: code,
      client_id: clientId,
      display_name: name,
      is_host: true,
      is_ready: true,
    });
    if (pErr) { setStatus(pErr.message); return; }

    activeRoom = { code, maxPeople: roomSize, shotCount: state.shotCount, isHost: true };
    myReady = true;
    const codeEl = $('#ldr-room-code'); if (codeEl) codeEl.textContent = code;
    setView('lobby');
    setStatus('');
    subscribeRoom(code);
    await refreshRoster();
  }

  async function joinLiveRoom(codeOverride = null) {
    if (!isSupabaseReady) { setStatus(T.noDb); return; }
    const nameInput = $('#ldr-name-input');
    const codeInput = $('#ldr-join-code-input');
    const name = (nameInput?.value || '').trim();
    const code = (codeOverride || codeInput?.value || '').trim().toUpperCase();
    if (!name) { setStatus(T.enterName); nameInput?.focus(); return; }
    if (!/^SNAP-[A-Z0-9]{4,}$/.test(code)) { setStatus(T.enterCode); codeInput?.focus(); return; }
    saveName(name);
    setStatus(T.joining);

    const { data: room, error: rErr } = await supabase
      .from('ldr_rooms')
      .select('code, host_id, max_people, shot_count, status, expires_at')
      .eq('code', code)
      .maybeSingle();
    if (rErr || !room) { setStatus(T.roomNotFound); return; }

    const { data: existing } = await supabase
      .from('ldr_participants')
      .select('client_id')
      .eq('room_code', code);

    const alreadyIn = existing?.some(p => p.client_id === clientId);
    if (!alreadyIn && existing && existing.length >= room.max_people) {
      setStatus(T.roomFull);
      return;
    }

    const isHost = room.host_id === clientId;
    const { error: pErr } = await supabase.from('ldr_participants').upsert({
      room_code: code,
      client_id: clientId,
      display_name: name,
      is_host: isHost,
      is_ready: isHost,
    }, { onConflict: 'room_code,client_id' });
    if (pErr) { setStatus(pErr.message); return; }

    activeRoom = { code: room.code, maxPeople: room.max_people, shotCount: room.shot_count, isHost };
    myReady = isHost;
    const codeEl = $('#ldr-room-code'); if (codeEl) codeEl.textContent = room.code;
    setView('lobby');
    setStatus('');
    subscribeRoom(room.code);
    await refreshRoster();
  }

  async function leaveRoom() {
    if (supabase && activeRoom) {
      await supabase.from('ldr_participants').delete().eq('room_code', activeRoom.code).eq('client_id', clientId);
      if (channel) {
        channel.send({ type: 'broadcast', event: 'sync_roster', payload: { from: clientId } });
        supabase.removeChannel(channel);
        channel = null;
      }
    }
    activeRoom = null;
    participants = [];
    myReady = false;
    setView('setup');
    setStatus('');
  }

  // Bind UI controls
  document.querySelectorAll('#ldr-size-seg .seg-btn').forEach(b => b.addEventListener('click', () => {
    roomSize = +b.dataset.roomSize;
    document.querySelectorAll('#ldr-size-seg .seg-btn').forEach(x => {
      const on = x === b;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-checked', String(on));
    });
  }));

  $('#ldr-create-btn')?.addEventListener('click', () => {
    const nameInput = $('#ldr-name-input');
    if (nameInput && !nameInput.value) nameInput.value = getSavedName('');
    setStatus('');
    setView(activeRoom ? 'lobby' : 'setup');
    openModal('ldr-modal');
  });

  $('#ldr-create-live-btn')?.addEventListener('click', createLiveRoom);
  $('#ldr-join-live-btn')?.addEventListener('click', () => joinLiveRoom());

  $('#ldr-ready-btn')?.addEventListener('click', async () => {
    if (!supabase || !activeRoom) return;
    myReady = !myReady;
    await supabase.from('ldr_participants')
      .update({ is_ready: myReady })
      .eq('room_code', activeRoom.code)
      .eq('client_id', clientId);
    await refreshRoster();
    channel?.send({ type: 'broadcast', event: 'sync_roster', payload: { from: clientId } });
  });

  $('#ldr-start-btn')?.addEventListener('click', async () => {
    if (!activeRoom || !activeRoom.isHost) return;
    await supabase.from('ldr_rooms').update({ status: 'shooting' }).eq('code', activeRoom.code);
    channel?.send({
      type: 'broadcast',
      event: 'start_shoot',
      payload: { shotCount: activeRoom.shotCount, timer: 3 },
    });
    runSyncedShoot(activeRoom.shotCount, 3);
  });

  $('#ldr-leave-btn')?.addEventListener('click', leaveRoom);

  $('#ldr-copy-btn')?.addEventListener('click', async () => {
    const code = activeRoom?.code || '';
    if (!code) return;
    const url = `${location.origin}${location.pathname}?room=${code}`;
    try { await navigator.clipboard.writeText(url); setStatus(T.linkCopied); }
    catch (e) { setStatus(url); }
  });

  $('#ldr-wa-btn')?.addEventListener('click', () => {
    const code = activeRoom?.code || '';
    if (!code) return;
    const url = `${location.origin}${location.pathname}?room=${code}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(T.waMsg(code, url))}`, '_blank', 'noopener');
  });

  $('#ldr-demo-btn')?.addEventListener('click', () => {
    closeModal('ldr-modal');
    enterStudio('camera');
    setTimeout(() => fillDemo(), 240);
    const st = $('#export-status');
    if (st) st.textContent = T.demoMsg(roomSize);
  });

  // Auto-open Join dialog if URL has ?room=SNAP-XXXX
  const urlRoom = new URLSearchParams(location.search).get('room');
  if (urlRoom && /^SNAP-[A-Z0-9]{4,}$/i.test(urlRoom.trim())) {
    const codeInput = $('#ldr-join-code-input');
    if (codeInput) codeInput.value = urlRoom.trim().toUpperCase();
    const nameInput = $('#ldr-name-input');
    if (nameInput && !nameInput.value) nameInput.value = getSavedName('');
    setView('setup');
    setTimeout(() => openModal('ldr-modal'), 280);
  }
}
