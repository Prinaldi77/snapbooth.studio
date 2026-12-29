// Snap Booth — Pure Monochrome Editorial Photobooth App
import { BACKDROPS, drawStudioBackdrop, drawDemoSubjectLayer, getSegmentedForeground } from './backdrops.js';
import { TEMPLATES, FILTERS, renderStripTo } from './templates.js';
import { initLdrController } from './ldr.js';
import { initHero3D } from './hero3d.js';
import { initStudioAudio } from './audio.js';
import { supabase, isSupabaseReady } from './supabase.js';
import { GIFEncoder, quantize, applyPalette } from 'gifenc';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isEN = location.pathname.startsWith('/en');

const TXT = isEN ? {
  searchFound: 'Closest styles for your search — click any card to open in Studio.',
  searchEmpty: 'Type a vibe like “mono”, “vintage”, “love”, or tap shuffle.',
  searchNone: 'No exact match found. Showing popular templates to start with.',
  searchShuffle: 'Shuffled picks — click any strip to start in Studio.',
  pauseMotion: 'Pause motion',
  playMotion: 'Play motion',
  fbEmpty: 'Please write a message first.',
  fbSending: 'Sending…',
  fbError: 'Could not send right now. Please try again.',
  fbSent: 'Thanks! Your feedback was received.',
  stepOf: (i, n) => `Step ${i} of ${n}`,
  nextBtn: 'NEXT →',
  doneBtn: 'DONE',
  camUnavailable: 'Camera is not available in this browser. Try Upload instead.',
  camDenied: 'Camera permission denied. Allow access in browser settings or use Upload.',
  camError: n => `Could not open camera (${n}). Try Upload instead.`,
  camNotReady: 'Camera not ready',
  nextStyle: { template: 'Next: Look →', look: 'Next: Backdrop →', backdrop: 'Next: Save →', save: 'Done ✓' },
  saveReady: 'Your strip is ready to download above.',
  needPhotos: 'Capture all frames first — or tap Demo poses to try.',
  dlPng: 'Strip downloaded as PNG ✓',
  dlHd: 'HD (3×) strip downloaded ✓',
  dlAnimStart: 'Creating GIF…',
  dlAnimDone: 'GIF downloaded ✓',
  dlVidStart: 'Recording 5s video…',
  dlVidDone: '5-second video downloaded ✓',
  linkCopied: 'Invite link copied ✓',
  shareOk: 'Shared ✓',
  shareCancel: 'Share cancelled.',
  bdNone: 'No backdrop — photos stay original.',
  bdOn: n => `Backdrop “${n}” active behind subject.`,
  bdLoading: 'Separating subject from background…',
  bdFallback: n => `Backdrop “${n}” applied (soft mask fallback).`,
  demoRoomMsg: n => `Demo room (${n} people): snap poses and download your strip.`,
  flipReady: 'Camera ready — tap Record 5 Seconds.',
  flipNoCam: 'Camera unavailable. Allow camera access and try again.',
  flipNoRec: 'Recording is not supported in this browser.',
  flipDone: 'Flipbook ready — play or download your video.',
  peopleLabel: n => `${n} people`,
  emptySlot: '+ photo',
  openPreview: 'Open preview',
  autoSnap: n => `Snap ${n}-Shot Strip`,
  modalPng: 'PNG downloaded ✓',
  modalAnim: 'GIF downloaded ✓',
  modalVidStart: 'Creating video…',
  modalVidDone: 'Video downloaded ✓',
  examples: ['mono editorial black white', 'vintage theater date night', 'romantic love fade strip', 'denim cool scrapbook'],
} : {
  searchFound: 'Gaya yang paling cocok — klik kartu untuk langsung pakai di Studio.',
  searchEmpty: 'Ketik gaya seperti “mono”, “vintage”, “love”, atau tekan tombol acak.',
  searchNone: 'Tidak ada yang persis cocok. Ini template populer untuk mulai.',
  searchShuffle: 'Rekomendasi acak — klik strip untuk langsung pakai di Studio.',
  pauseMotion: 'Hentikan animasi',
  playMotion: 'Jalankan animasi',
  fbEmpty: 'Pesan belum diisi — ceritakan dulu ya.',
  fbSending: 'Mengirim…',
  fbError: 'Gagal mengirim saat ini. Coba lagi sebentar lagi.',
  fbSent: 'Makasih! Masukanmu sudah diterima.',
  stepOf: (i, n) => `Langkah ${i} dari ${n}`,
  nextBtn: 'LANJUT →',
  doneBtn: 'SELESAI',
  camUnavailable: 'Kamera tidak tersedia di browser ini. Coba Upload foto dari galeri.',
  camDenied: 'Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau pakai Upload foto.',
  camError: n => `Kamera tidak bisa dibuka (${n}). Coba Upload foto dari galeri.`,
  camNotReady: 'Kamera belum siap',
  nextStyle: { template: 'Lanjut: Gaya →', look: 'Lanjut: Latar →', backdrop: 'Lanjut: Simpan →', save: 'Selesai ✓' },
  saveReady: 'Strip siap diunduh di panel Simpan.',
  needPhotos: 'Ambil semua frame dulu ya — atau tekan Pose demo untuk mencoba.',
  dlPng: 'Strip terunduh sebagai PNG ✓',
  dlHd: 'Strip HD (3×) terunduh ✓',
  dlAnimStart: 'Membuat GIF…',
  dlAnimDone: 'GIF terunduh ✓',
  dlVidStart: 'Merekam video 5 detik…',
  dlVidDone: 'Video 5 detik terunduh ✓',
  linkCopied: 'Link undangan disalin ✓',
  shareOk: 'Berhasil dibagikan ✓',
  shareCancel: 'Pembagian dibatalkan.',
  bdNone: 'Tanpa latar — foto tampil apa adanya.',
  bdOn: n => `Latar “${n}” aktif di belakang subjek.`,
  bdLoading: 'Memisahkan subjek dari latar asli…',
  bdFallback: n => `Latar “${n}” aktif (mode masker halus).`,
  demoRoomMsg: n => `Demo room ${n} orang: ambil foto lalu unduh stripnya.`,
  flipReady: 'Kamera siap — tekan Rekam 5 Detik.',
  flipNoCam: 'Kamera tidak tersedia. Izinkan kamera lalu coba lagi.',
  flipNoRec: 'Browser ini tidak mendukung perekaman.',
  flipDone: 'Flipbook siap — putar atau unduh videonya.',
  peopleLabel: n => `${n} orang`,
  emptySlot: '+ foto',
  openPreview: 'Buka pratinjau',
  autoSnap: n => `Ambil ${n} Foto Otomatis`,
  modalPng: 'PNG terunduh ✓',
  modalAnim: 'GIF terunduh ✓',
  modalVidStart: 'Membuat video…',
  modalVidDone: 'Video terunduh ✓',
  examples: ['mono hitam putih editorial', 'tiket bioskop vintage hangat', 'love letter pasangan ldr', 'denim scrapbook biru'],
};

if (isEN) {
  document.documentElement.lang = 'en';
  const lh = $('#lang-hint');
  if (lh) lh.hidden = false;
}
$('#lang-hint-x')?.addEventListener('click', () => { $('#lang-hint').hidden = true; });

// ---- Real-time online presence (Supabase Realtime)
let presenceChannel = null;
function initOnlinePresence() {
  const el = $('#live-count');
  if (el) el.textContent = '1';
  if (!isSupabaseReady || !supabase) return;
  const key = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `u-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  presenceChannel = supabase.channel('presence:snapbooth-online', {
    config: { presence: { key } },
  });
  const syncCount = () => {
    const countEl = $('#live-count');
    if (!countEl || !presenceChannel) return;
    const total = Math.max(1, Object.keys(presenceChannel.presenceState()).length);
    countEl.textContent = String(total);
  };
  presenceChannel
    .on('presence', { event: 'sync' }, syncCount)
    .on('presence', { event: 'join' }, syncCount)
    .on('presence', { event: 'leave' }, syncCount)
    .subscribe(async status => {
      if (status === 'SUBSCRIBED') {
        await presenceChannel.track({ online_at: new Date().toISOString() });
      }
    });
}
initOnlinePresence();

// ---- Mini Studio Audio Player (3 royalty-free tracks + SFX toggle + ducking)
const studioAudio = initStudioAudio({ isEN });
function beep(freq = 880, dur = 0.08) {
  if (!studioAudio.isSfxOn()) return;
  try {
    const C = window._ac ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = C.createOscillator();
    const g = C.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.08, C.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, C.currentTime + dur);
    o.connect(g).connect(C.destination);
    o.start();
    o.stop(C.currentTime + dur);
  } catch (e) {}
}

// ---- Modals
function openModal(id) {
  const m = $('#' + id);
  if (!m) return;
  m.hidden = false;
  const f = m.querySelector('textarea') || m.querySelector('.modal-card');
  if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
}
function closeModal(id) {
  const m = $('#' + id);
  if (!m) return;
  m.hidden = true;
  if (id === 'print-modal' && gifAnim) {
    cancelAnimationFrame(gifAnim);
    gifAnim = null;
  }
}
$$('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.dataset.close)));
$$('.modal-backdrop').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModal(m.id); }));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    $$('.modal-backdrop').forEach(m => { if (!m.hidden) closeModal(m.id); });
    const dlg = $('#view');
    if (dlg && dlg.open) dlg.close();
  }
});
$('#faq-open-btn')?.addEventListener('click', () => openModal('faq-modal'));
$('#feedback-open-btn')?.addEventListener('click', () => openModal('feedback-modal'));

// ---- Feedback form
const fbMsg = $('#feedback-message');
fbMsg?.addEventListener('input', () => {
  const cnt = $('#feedback-count');
  if (cnt) cnt.textContent = `${fbMsg.value.length} / 1000`;
});
$('#feedback-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const st = $('#feedback-status');
  const form = e.currentTarget;
  const submitBtn = form.querySelector('button[type="submit"]');
  const message = fbMsg.value.trim();
  if (!message) {
    st.textContent = TXT.fbEmpty;
    fbMsg.focus();
    return;
  }
  const type = form.querySelector('input[name="type"]:checked')?.value || 'saran';
  const contact = ($('#feedback-contact')?.value || '').trim();
  if (submitBtn) submitBtn.disabled = true;
  st.textContent = TXT.fbSending;
  if (isSupabaseReady && supabase) {
    const { error } = await supabase.from('feedback').insert({
      type,
      message,
      contact,
      lang: isEN ? 'en' : 'id',
    });
    if (error) {
      st.textContent = TXT.fbError;
      if (submitBtn) submitBtn.disabled = false;
      return;
    }
  }
  st.textContent = TXT.fbSent;
  beep(990, 0.1);
  setTimeout(() => {
    closeModal('feedback-modal');
    form.reset();
    fbMsg.value = '';
    const cnt = $('#feedback-count');
    if (cnt) cnt.textContent = '0 / 1000';
    if (submitBtn) submitBtn.disabled = false;
    st.textContent = '';
  }, 900);
});

// ---- Pure Monochrome SVG Tutorial Illustrations (replaces old maroon screenshots)
function tutSVG(kind) {
  const base = (inner) => `<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tutorial diagram">
    <rect x="1" y="1" width="318" height="198" rx="16" fill="#111111" stroke="#333333" stroke-width="1.5"/>
    ${inner}
  </svg>`;
  const map = {
    start: base(`<rect x="52" y="42" width="216" height="44" rx="10" fill="#1B1B1B" stroke="#444"/><rect x="70" y="54" width="110" height="20" rx="10" fill="#FFFFFF"/><rect x="190" y="54" width="60" height="20" rx="10" stroke="#777"/><rect x="72" y="106" width="52" height="62" rx="6" fill="#222" stroke="#555"/><rect x="134" y="100" width="52" height="68" rx="6" fill="#2B2B2B" stroke="#888"/><rect x="196" y="106" width="52" height="62" rx="6" fill="#222" stroke="#555"/>`),
    cam: base(`<rect x="56" y="28" width="208" height="126" rx="12" fill="#1A1A1A" stroke="#666" stroke-width="1.5"/><path d="M68 48V38h10M242 38h10v10M252 134v10h-10M78 144H68v-10" stroke="#FFF" stroke-width="2"/><circle cx="160" cy="86" r="26" stroke="#FFF" stroke-width="2"/><circle cx="160" cy="86" r="10" fill="#FFF"/><rect x="116" y="164" width="88" height="18" rx="9" fill="#FFF"/>`),
    timer: base(`<circle cx="160" cy="96" r="54" stroke="#555" stroke-width="2"/><path d="M160 42 A54 54 0 0 1 214 96" stroke="#FFF" stroke-width="3"/><text x="160" y="108" text-anchor="middle" fill="#FFF" font-family="Inter Tight, sans-serif" font-size="38" font-weight="600">3</text><rect x="64" y="162" width="44" height="18" rx="9" fill="#222" stroke="#555"/><rect x="114" y="162" width="44" height="18" rx="9" fill="#FFF"/><rect x="164" y="162" width="44" height="18" rx="9" fill="#222" stroke="#555"/><rect x="214" y="162" width="44" height="18" rx="9" fill="#222" stroke="#555"/>`),
    snap: base(`<rect x="44" y="40" width="52" height="120" rx="6" fill="#1F1F1F" stroke="#FFF" stroke-width="1.5"/><rect x="52" y="50" width="36" height="22" rx="2" fill="#FFF"/><rect x="52" y="78" width="36" height="22" rx="2" fill="#888"/><rect x="52" y="106" width="36" height="22" rx="2" fill="#444"/><rect x="52" y="134" width="36" height="16" rx="2" fill="#2A2A2A"/><rect x="122" y="64" width="154" height="30" rx="15" fill="#FFF"/><circle cx="142" cy="79" r="7" fill="#000"/><rect x="122" y="108" width="154" height="30" rx="15" stroke="#666" stroke-width="1.5"/>`),
    tpl: base(`<rect x="46" y="34" width="66" height="132" rx="8" fill="#FFF"/><rect x="56" y="46" width="46" height="28" fill="#222"/><rect x="56" y="80" width="46" height="28" fill="#555"/><rect x="56" y="114" width="46" height="28" fill="#333"/><rect x="127" y="34" width="66" height="132" rx="8" fill="#1A1A1A" stroke="#777" stroke-width="1.5"/><rect x="137" y="46" width="46" height="28" fill="#555"/><rect x="137" y="80" width="46" height="28" fill="#777"/><rect x="137" y="114" width="46" height="28" fill="#444"/><rect x="208" y="34" width="66" height="132" rx="8" fill="#242424" stroke="#555"/><rect x="218" y="46" width="46" height="28" fill="#999"/><rect x="218" y="80" width="46" height="28" fill="#666"/><rect x="218" y="114" width="46" height="28" fill="#888"/>`),
    look: base(`<circle cx="84" cy="76" r="18" fill="#FFF"/><circle cx="134" cy="76" r="18" fill="#D4D4D4"/><circle cx="184" cy="76" r="18" fill="#555" stroke="#888"/><circle cx="234" cy="76" r="18" fill="#111" stroke="#FFF" stroke-width="2"/><rect x="50" y="120" width="66" height="26" rx="13" fill="#FFF"/><rect x="127" y="120" width="66" height="26" rx="13" stroke="#666"/><rect x="204" y="120" width="66" height="26" rx="13" stroke="#666"/>`),
    bd: base(`<rect x="52" y="34" width="64" height="60" rx="8" fill="#1E1E1E" stroke="#FFF" stroke-width="1.5"/><path d="M68 34v60M84 34v60M100 34v60" stroke="#444" stroke-width="4"/><rect x="128" y="34" width="64" height="60" rx="8" fill="#1E1E1E" stroke="#555"/><circle cx="148" cy="54" r="3" fill="#FFF"/><circle cx="172" cy="72" r="2.5" fill="#FFF"/><circle cx="164" cy="48" r="2" fill="#FFF"/><rect x="204" y="34" width="64" height="60" rx="8" fill="#2A2A2A" stroke="#555"/><rect x="52" y="116" width="216" height="44" rx="10" fill="#161616" stroke="#444"/>`),
    save: base(`<rect x="108" y="24" width="104" height="22" rx="11" fill="#222" stroke="#555"/><path d="M160 56v48m0 0-16-16m16 16 16-16" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="64" y="122" width="192" height="26" rx="13" fill="#FFF"/><rect x="64" y="156" width="90" height="22" rx="11" stroke="#666"/><rect x="166" y="156" width="90" height="22" rx="11" stroke="#666"/>`),
    ldr: base(`<rect x="38" y="38" width="106" height="124" rx="14" fill="#191919" stroke="#FFF" stroke-width="1.5"/><rect x="176" y="38" width="106" height="124" rx="14" fill="#191919" stroke="#777" stroke-width="1.5"/><circle cx="91" cy="86" r="20" stroke="#FFF" stroke-width="2"/><circle cx="229" cy="86" r="20" stroke="#888" stroke-width="2"/><path d="M144 100h32" stroke="#FFF" stroke-width="2" stroke-dasharray="4 4"/><rect x="62" y="132" width="58" height="14" rx="7" fill="#FFF"/><rect x="200" y="132" width="58" height="14" rx="7" fill="#555"/>`),
    link: base(`<rect x="46" y="64" width="228" height="40" rx="20" fill="#1B1B1B" stroke="#777" stroke-width="1.5"/><text x="160" y="89" text-anchor="middle" fill="#FFF" font-family="Space Mono, monospace" font-size="13">SNAP-8A4K</text><rect x="96" y="122" width="128" height="28" rx="14" fill="#FFF"/>`),
  };
  return map[kind] || map.start;
}

const TUTS = isEN ? {
  solo: [
    ['Start from the landing screen', 'Tap <b>Start Booth</b> for live camera capture, or <b>Upload</b> to pick photos from your gallery.', 'start'],
    ['Allow camera access', 'Tap <b>Start Camera</b> and allow permission. Switch between Camera and Upload anytime.', 'cam'],
    ['Pick a timer', 'Tap <b>Timer</b> to cycle 0s, 3s, 5s, or 10s. Flip Cam, Mirror, and Flash are right beside it.', 'timer'],
    ['Take your shots', 'Tap <b>Snap 4-Shot Strip</b> for automatic capture, or <b>Snap 1</b> for a single frame. Tap any slot to retake.', 'snap'],
    ['Choose a template', 'In step 1 (Template), choose your strip design and shot count (3 or 4).', 'tpl'],
    ['Adjust paper & filter', 'In step 2 (Look), select paper tone and film filter like Natural, Mono, or Sepia.', 'look'],
    ['Pick a studio backdrop', 'In step 3 (Backdrop), add subtle studio patterns to your strip.', 'bd'],
    ['Save HD for free', 'In step 4 (Save), download standard PNG, <b>HD (3×) PNG for free</b>, GIF, or 5s video.', 'save'],
  ],
  ldr: [
    ['Pick room size', 'Choose 2–4 people on the LDR selector, then tap <b>LDR Mode</b>.', 'ldr'],
    ['Copy invite link', 'Use your generated <b>SNAP-XXXX</b> room code and copy the invite link.', 'link'],
    ['Try demo room', 'Want to preview the flow immediately? Tap <b>Start Demo Room</b> on 1 device.', 'cam'],
    ['Synced countdown', 'Everyone hits ready and poses on one shared countdown.', 'timer'],
    ['One combined strip', 'All frames land in one photo strip ready to download in HD.', 'save'],
  ],
} : {
  solo: [
    ['Mulai dari halaman depan', 'Tekan <b>Mulai Foto</b> untuk kamera langsung, atau <b>Upload</b> untuk memilih foto dari galeri.', 'start'],
    ['Izinkan kamera', 'Tekan <b>Nyalakan Kamera</b> lalu izinkan akses kamera. Ganti sumber kapan saja lewat tab Kamera / Upload.', 'cam'],
    ['Pilih timer', 'Tekan <b>Timer</b> untuk 0s, 3s, 5s, atau 10s. Ada juga Balik Kamera, Cermin, dan Flash.', 'timer'],
    ['Ambil foto', 'Tekan <b>Ambil 4 Foto Otomatis</b> untuk strip otomatis, atau <b>Ambil 1</b> untuk satu frame. Ketuk slot untuk ulang.', 'snap'],
    ['Pilih template', 'Di langkah 1 (Template), pilih desain strip dan jumlah foto (3 atau 4). Strip berubah langsung.', 'tpl'],
    ['Atur kertas & filter', 'Di langkah 2 (Gaya), pilih warna kertas dan filter film seperti Natural, Mono, atau Sepia.', 'look'],
    ['Tambah latar studio', 'Di langkah 3 (Latar), pilih pola latar tambahan untuk mempercantik strip.', 'bd'],
    ['Simpan HD gratis', 'Di langkah 4 (Simpan), unduh PNG, <b>HD (3×) gratis</b>, GIF, atau video 5 detik.', 'save'],
  ],
  ldr: [
    ['Pilih jumlah orang', 'Di halaman utama, pilih 2–4 orang lalu tekan <b>Mode LDR</b>.', 'ldr'],
    ['Salin link undangan', 'Kode room <b>SNAP-XXXX</b> dibuat otomatis — tekan Salin Link Undangan.', 'link'],
    ['Coba demo room', 'Ingin langsung mencoba alurnya? Tekan <b>Mulai Demo Room</b> di 1 perangkat.', 'cam'],
    ['Countdown barengan', 'Semua peserta siap dan berpose mengikuti hitung mundur bersama.', 'timer'],
    ['Satu strip bersama', 'Semua foto tergabung menjadi satu strip siap diunduh dalam kualitas HD.', 'save'],
  ],
};

let tutTab = 'solo', tutIdx = 0;
function renderTut() {
  const steps = TUTS[tutTab];
  tutIdx = Math.max(0, Math.min(tutIdx, steps.length - 1));
  const cur = steps[tutIdx];
  $('#tut-stage').innerHTML = tutSVG(cur[2]);
  $('#tut-step-count').textContent = TXT.stepOf(tutIdx + 1, steps.length);
  $('#tut-title').textContent = cur[0];
  $('#tut-desc').innerHTML = cur[1];
  $('#tut-dots').innerHTML = steps.map((_, i) => `<span class="${i === tutIdx ? 'on' : ''}"></span>`).join('');
  $('#tut-prev').disabled = tutIdx === 0;
  $('#tut-next').textContent = tutIdx === steps.length - 1 ? TXT.doneBtn : TXT.nextBtn;
}
$$('[data-tut-tab]').forEach(b => b.addEventListener('click', () => {
  tutTab = b.dataset.tutTab;
  tutIdx = 0;
  $$('[data-tut-tab]').forEach(x => {
    x.classList.toggle('is-active', x === b);
    x.setAttribute('aria-selected', String(x === b));
  });
  renderTut();
}));
$('#tut-prev')?.addEventListener('click', () => { tutIdx--; renderTut(); });
$('#tut-next')?.addEventListener('click', () => {
  if (tutIdx >= TUTS[tutTab].length - 1) closeModal('tutorial-modal');
  else { tutIdx++; renderTut(); }
});
$('#tutorial-open-btn')?.addEventListener('click', () => { renderTut(); openModal('tutorial-modal'); });

// ---- LDR Mode controller (wired to Supabase Realtime at bottom of file)

// ============================================================ DATA & STUDIO STATE
const state = {
  slots: [null, null, null, null],
  selected: 0,
  shotCount: 4,
  timer: 3,
  facing: 'user',
  mirror: true,
  flash: false,
  stream: null,
  mode: 'camera',
  busy: false,
  template: 'editorial',
  toneIdx: 0,
  filter: 'natural',
  backdrop: 'none',
  caption: '',
};

const SHOWCASE_ITEMS = [
  { id: 'editorial', tpl: 'editorial', toneIdx: 0, filter: 'bw', backdrop: 'studio-gray', title: 'Bold Editorial · B&W', desc: isEN ? 'Stacked serif editorial strip over neutral studio gray.' : 'Strip editorial serif tebal dengan latar studio abu netral.' },
  { id: 'film35', tpl: 'film35', toneIdx: 0, filter: 'vintage', backdrop: 'noir-curtain', title: '35mm Film Roll', desc: isEN ? 'Analog sprocket-hole film stock with frame numbers.' : 'Bingkai roll film 35mm lengkap dengan lubang sproket & kode frame.' },
  { id: 'player', tpl: 'player', toneIdx: 0, filter: 'matte', backdrop: 'red-curtain', title: 'Music Player · Noir', desc: isEN ? 'Audio waveform, scrubber, and custom song title.' : 'Waveform musik, progress bar, dan judul lagu custom.' },
  { id: 'ticket', tpl: 'ticket', toneIdx: 0, filter: 'warm', backdrop: 'yearbook-tan', title: 'Theater Ticket', desc: isEN ? 'Notched cinema stub with DATE/TIME/ROW/SEAT & barcode.' : 'Tiket bioskop berlekuk lengkap dengan kolom kursi & barcode.' },
  { id: 'airmail', tpl: 'airmail', toneIdx: 0, filter: 'matte', backdrop: 'satin-pink', title: 'Love Letter · Airmail', desc: isEN ? 'Airmail stripes, heart stamp, and serrated frames.' : 'Tepi surat airmail, cap hati, dan bingkai prangko bergerigi.' },
  { id: 'duet', tpl: 'duet', toneIdx: 1, filter: 'bw', backdrop: 'noir-curtain', title: 'Double Column · Twin', desc: isEN ? 'Twin 2-column strip layout built for pairs & duets.' : 'Layout 2 kolom kembar yang cocok untuk pasangan & sahabat.' },
  { id: 'diner', tpl: 'diner', toneIdx: 0, filter: 'sepia', backdrop: 'burgundy-polka', title: 'Retro Diner', desc: isEN ? 'Double rules with black-and-white checkered bands.' : 'Border ganda klasik dengan pita catur hitam-putih.' },
  { id: 'sticker', tpl: 'sticker', toneIdx: 0, filter: 'flash', backdrop: 'satin-lilac', title: 'Sticker Pop', desc: isEN ? 'Playful corner stars, hearts, and pill stickers.' : 'Stiker bintang, hati, dan badge pill di sudut frame.' },
  { id: 'pixel', tpl: 'pixel', toneIdx: 1, filter: 'natural', backdrop: 'stars-night', title: 'Pixel Retro · 8-Bit', desc: isEN ? 'Retro arcade borders with starry midnight backdrop.' : 'Bingkai arcade retro dengan latar malam berbintang.' },
  { id: 'polka', tpl: 'polka', toneIdx: 0, filter: 'warm', backdrop: 'mocha-polka', title: 'Polka Serif', desc: isEN ? 'Rounded frames on dotted paper with italic serif footer.' : 'Sudut foto membulat di kertas polkadot dengan serif italic.' },
  { id: 'sidetext', tpl: 'sidetext', toneIdx: 0, filter: 'bw', backdrop: 'yearbook-blue', title: 'Minimal Side · Yearbook', desc: isEN ? 'Vertical editorial side-text over retro yearbook blue.' : 'Teks vertikal di sisi kanan dengan latar yearbook biru klasik.' },
  { id: 'gallery', tpl: 'gallery', toneIdx: 2, filter: 'bw', backdrop: 'pastel-aura', title: 'Clean Gallery · Noir', desc: isEN ? 'Gallery margins with subtle corner crop marks.' : 'Margin galeri bersih dengan tanda crop di tiap sudut.' },
];

// ============================================================ VIEW & TOP BAR SWITCH
const switchEl = $('.switch');
let exploreMode = false;

function setExploreMode(on, scrollToWall = false) {
  exploreMode = !!on;
  const make = $('.make');
  if (make) make.classList.toggle('explore', exploreMode);
  $('#mCreate')?.setAttribute('aria-pressed', String(!exploreMode));
  $('#mExplore')?.setAttribute('aria-pressed', String(exploreMode));
  if (scrollToWall) {
    $('#create')?.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
  }
}

let hero3d = null;
function showView(id) {
  ['view-landing', 'view-studio', 'view-flipbook'].forEach(v => {
    const el = $('#' + v);
    if (el) el.hidden = (v !== id);
  });
  if (switchEl) switchEl.style.visibility = id === 'view-landing' ? 'visible' : 'hidden';
  if (hero3d) hero3d.setActive(id === 'view-landing');
  if (id === 'view-landing') {
    requestAnimationFrame(() => updateScrollChoreography());
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function enterStudio(mode, preset = null) {
  if (preset) {
    if (preset.tpl) state.template = preset.tpl;
    if (typeof preset.toneIdx === 'number') state.toneIdx = preset.toneIdx;
    if (preset.filter) state.filter = preset.filter;
    if (preset.backdrop) state.backdrop = preset.backdrop;
  }
  showView('view-studio');
  if (mode) setMode(mode);
  const capEl = $('#strip-caption-input');
  if (capEl) capEl.value = state.caption;
  buildSlots();
  buildTemplates();
  buildPapers();
  buildFilters();
  buildBackdrops();
  renderStrip();
  setStyleStep('template');
  if (mode === 'camera') startCamera().catch(() => {});
  updateHUD();
  updateShutter();
}

function setMode(m) {
  state.mode = m;
  $('#mode-camera-btn')?.classList.toggle('is-active', m === 'camera');
  $('#mode-upload-btn')?.classList.toggle('is-active', m === 'upload');
  const cs = $('#camera-stage');
  const us = $('#upload-stage');
  if (cs) cs.hidden = m !== 'camera';
  if (us) us.hidden = m !== 'upload';
  if (m === 'upload') stopCameraTracks();
  updateShutter();
}

$('#mCreate')?.addEventListener('click', () => {
  if ($('#view-landing').hidden) { stopCameraTracks(); stopFlip(); showView('view-landing'); }
  setExploreMode(false, true);
});
$('#mExplore')?.addEventListener('click', () => {
  if ($('#view-landing').hidden) { stopCameraTracks(); stopFlip(); showView('view-landing'); }
  setExploreMode(true, true);
});
$('#side-gallery-link')?.addEventListener('click', e => { e.preventDefault(); setExploreMode(true, true); });
$('#menu-gallery')?.addEventListener('click', e => { e.preventDefault(); setExploreMode(true, false); });
$('#menu-home')?.addEventListener('click', e => {
  e.preventDefault();
  setExploreMode(false, false);
  window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
});

$('#top-start-btn')?.addEventListener('click', () => enterStudio('camera'));
$('#mode-camera-btn')?.addEventListener('click', () => { setMode('camera'); startCamera().catch(() => {}); });
$('#mode-upload-btn')?.addEventListener('click', () => setMode('upload'));
$('#landing-camera-btn')?.addEventListener('click', () => enterStudio('camera'));
$('#booth-enter-btn')?.addEventListener('click', () => enterStudio('camera'));
$('#landing-upload-btn')?.addEventListener('click', () => enterStudio('upload'));
$('#hub-upload-btn')?.addEventListener('click', () => enterStudio('upload'));
$('#studio-back-btn')?.addEventListener('click', () => { stopCameraTracks(); showView('view-landing'); });
$('#nav-home-btn')?.addEventListener('click', () => {
  stopCameraTracks();
  stopFlip();
  showView('view-landing');
  setExploreMode(false, false);
});

// ============================================================ ARTWORK & WORDMARK
// Pre-build 4 crisp demo foreground canvases (transparent background) once for Landing showcase & Demo poses
let _demoSlotCache = null;
function getDemoSlots() {
  if (_demoSlotCache) return _demoSlotCache;
  _demoSlotCache = [0, 1, 2, 3].map(seed => {
    const src = document.createElement('canvas');
    src.width = 480; src.height = 360;
    drawDemoSubjectLayer(src.getContext('2d'), 480, 360, seed, false);

    const fg = document.createElement('canvas');
    fg.width = 480; fg.height = 360;
    drawDemoSubjectLayer(fg.getContext('2d'), 480, 360, seed, true);

    return { src, fg, zoom: 1, panX: 0, panY: 0 };
  });
  return _demoSlotCache;
}

function renderShowcaseDataURL(item, seed, landscape = false) {
  const demo = getDemoSlots();
  const rotatedSlots = [0, 1, 2, 3].map(i => demo[(seed + i) % demo.length]);

  const stripCv = document.createElement('canvas');
  renderStripTo(stripCv.getContext('2d'), 260, 0.72, {
    template: item.tpl,
    toneIdx: item.toneIdx || 0,
    shotCount: 3,
    slots: rotatedSlots,
    filter: item.filter || 'natural',
    backdrop: item.backdrop || 'none',
    isEN,
  });

  if (!landscape) {
    return stripCv.toDataURL('image/jpeg', 0.86);
  }

  // Wide editorial gallery card framing the actual rendered strip on a dark matte stage
  const cv = document.createElement('canvas');
  cv.width = 420; cv.height = 304;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(210, 152, 20, 210, 152, 250);
  g.addColorStop(0, '#232323');
  g.addColorStop(1, '#090909');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 420, 304);

  // Subtle backdrop preview swatch behind the strip card
  ctx.save();
  ctx.globalAlpha = 0.22;
  drawStudioBackdrop(ctx, 0, 0, 420, 304, item.backdrop || 'studio-gray');
  ctx.restore();

  // Center the actual strip upright + a tilted echo behind it
  const sh = 272;
  const sw = Math.round((stripCv.width / stripCv.height) * sh);
  ctx.save();
  ctx.translate(210 - sw * 0.62, 158);
  ctx.rotate(-0.11);
  ctx.globalAlpha = 0.52;
  ctx.drawImage(stripCv, -sw / 2, -sh / 2, sw, sh);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.drawImage(stripCv, 210 - sw / 2, 152 - sh / 2, sw, sh);
  ctx.restore();

  return cv.toDataURL('image/jpeg', 0.86);
}

// Monumental cut-corner geometric SVG wordmark: SNAPBOOTH
function buildWordmark(text = 'SNAPBOOTH') {
  const el = $('#wordmark');
  if (!el) return;
  const glyphs = {
    S: 'M14 0h52v18H22v22h32l12 12v36L54 100H0V82h46V58H14L0 44V14L14 0z',
    N: 'M0 100V0h18l34 62V0h18v100H52L18 38v62z',
    A: 'M14 0h42l14 14v86H50V62H20v38H0V14L14 0zm6 20v24h30V20H20z',
    P: 'M0 0h54l14 14v28L54 56H20v44H0V0zm20 18v20h28V18H20z',
    B: 'M0 0h50l14 14v22L54 46l12 12v28L52 100H0V0zm20 18v22h24V18H20zm0 40v24h26V58H20z',
    O: 'M14 0h42l14 14v72L56 100H14L0 86V14L14 0zm6 20v60h30V20H20z',
    T: 'M0 0h70v20H45v80H25V20H0z',
    H: 'M0 0h20v40h30V0h20v100H50V60H20v40H0z',
  };
  const widths = { S: 66, N: 70, A: 70, P: 68, B: 66, O: 70, T: 70, H: 70 };
  const gap = 9;
  let x = 0;
  const paths = [];
  for (const ch of text) {
    const w = widths[ch] || 66;
    const d = glyphs[ch] || glyphs.O;
    paths.push(`<path d="${d}" transform="translate(${x} 0)"/>`);
    x += w + gap;
  }
  const totalW = x - gap;
  el.innerHTML = `<svg viewBox="0 0 ${totalW} 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${paths.join('')}</svg>`;
}

// ============================================================ LANDING CHOREOGRAPHY
const prefersReduced = () =>
  document.body.classList.contains('still-all') ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp01 = v => Math.max(0, Math.min(1, v));
let flyEls = [];
let ribbonEls = [];
let wallTiles = [];
let showcaseCache = [];
let wallX = 0;
let wallTargetX = 0;
let wallAuto = true;
let isDraggingWall = false;
let dragStartX = 0;
let dragMoved = 0;
let wallTileW = 240;
let wallGap = 18;
let wallCols = 6;
let currentLightboxItem = null;

// Clean, spaced anchors so hero flying cards frame the wordmark without piling on each other
const FLY_ANCHORS = [
  { sx: 0.14, sy: 0.34, ex: -0.08, ey: 0.16, w: 0.095, tilt: -9 },
  { sx: 0.34, sy: 0.24, ex: 0.22, ey: -0.10, w: 0.088, tilt: 6 },
  { sx: 0.62, sy: 0.22, ex: 0.78, ey: -0.10, w: 0.092, tilt: -7 },
  { sx: 0.87, sy: 0.36, ex: 1.10, ey: 0.18, w: 0.096, tilt: 9 },
  { sx: 0.12, sy: 0.74, ex: -0.10, ey: 0.90, w: 0.092, tilt: 8 },
  { sx: 0.42, sy: 0.78, ex: 0.32, ey: 1.12, w: 0.085, tilt: -6 },
  { sx: 0.86, sy: 0.74, ex: 1.10, ey: 0.92, w: 0.090, tilt: -8 },
  { sx: 0.26, sy: 0.48, ex: 0.02, ey: 0.50, w: 0.080, tilt: -4 },
];

function initLandingShowcase() {
  showcaseCache = SHOWCASE_ITEMS.map((item, idx) => ({
    ...item,
    tallUrl: renderShowcaseDataURL(item, idx + 1, false),
    wideUrl: renderShowcaseDataURL(item, idx + 3, true),
  }));

  const heroCanvas = $('#hero-3d-canvas');
  if (heroCanvas) {
    hero3d = initHero3D({
      canvas: heroCanvas,
      textures: showcaseCache.map(item => item.tallUrl),
      boostButton: $('#hero-boost-btn'),
      heroEl: $('#top'),
      isPausedFn: prefersReduced,
    });
  }

  const ribbonLayer = $('#ribbon-layer');
  if (ribbonLayer) {
    ribbonLayer.innerHTML = '';
    ribbonEls = showcaseCache.map((item, i) => {
      const d = document.createElement('div');
      d.className = 'card-ribbon';
      const img = document.createElement('img');
      img.src = item.tallUrl;
      img.alt = item.title;
      d.appendChild(img);
      ribbonLayer.appendChild(d);
      return { el: d, i, total: showcaseCache.length };
    });
  }

  buildWall();
  layoutWall();
  updateScrollChoreography();
  initWallInteractions();
  initHubSearch();
  initMenuObserver();
  startLoop();
}

function buildWall() {
  const wall = $('#explore');
  if (!wall) return;
  wall.innerHTML = '';
  wallTiles = [];
  const rows = 3;
  wallCols = 6;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < wallCols; c++) {
      const idx = (r * wallCols + c) % showcaseCache.length;
      const item = showcaseCache[idx];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile';
      btn.setAttribute('aria-label', `${item.title} — ${TXT.openPreview}`);
      const img = document.createElement('img');
      img.src = item.wideUrl;
      img.alt = item.title;
      btn.appendChild(img);
      btn.addEventListener('click', () => {
        if (!exploreMode || dragMoved > 8) return;
        openLightbox(item);
      });
      wall.appendChild(btn);
      wallTiles.push({ el: btn, r, c, item });
    }
  }
}

function layoutWall() {
  const vw = window.innerWidth;
  wallTileW = vw < 640 ? 186 : Math.min(310, Math.max(220, vw * 0.21));
  const tileH = wallTileW * 0.72;
  wallGap = vw < 640 ? 14 : 20;
  const rowStep = tileH + wallGap;
  const totalW = wallCols * (wallTileW + wallGap);

  wallTiles.forEach(t => {
    const rowOffset = t.r === 1 ? -(wallTileW * 0.5) : 0;
    let x = t.c * (wallTileW + wallGap) + rowOffset + wallX;
    x = ((x % totalW) + totalW) % totalW - totalW * 0.5;
    const y = (t.r - 1) * rowStep - tileH * 0.5;
    const curveTilt = Math.max(-10, Math.min(10, (x / (vw * 0.8)) * 6));
    const scale = 1 - Math.min(0.14, Math.abs(x / (vw * 1.4)) * 0.14);
    t.el.style.width = `${wallTileW}px`;
    t.el.style.height = `${tileH}px`;
    t.el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotateY(${-curveTilt}deg)`;
  });
}

function initWallInteractions() {
  const wall = $('#explore');
  if (!wall) return;
  wall.addEventListener('pointerdown', e => {
    if (!exploreMode) return;
    isDraggingWall = true;
    wallAuto = false;
    dragStartX = e.clientX;
    dragMoved = 0;
    wall.classList.add('is-dragging');
    wall.setPointerCapture?.(e.pointerId);
  });
  wall.addEventListener('pointermove', e => {
    if (!isDraggingWall) return;
    const dx = e.clientX - dragStartX;
    dragStartX = e.clientX;
    dragMoved += Math.abs(dx);
    wallTargetX += dx * 1.15;
  });
  const endDrag = () => {
    if (!isDraggingWall) return;
    isDraggingWall = false;
    wall.classList.remove('is-dragging');
    setTimeout(() => { if (!isDraggingWall) wallAuto = true; }, 2200);
  };
  wall.addEventListener('pointerup', endDrag);
  wall.addEventListener('pointercancel', endDrag);
  wall.addEventListener('wheel', e => {
    if (!exploreMode) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      wallTargetX -= e.deltaX;
      wallAuto = false;
    }
  }, { passive: true });
}

function updateScrollChoreography() {
  const landing = $('#view-landing');
  if (!landing || landing.hidden) return;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const reduced = prefersReduced();

  // 1. Hero Three.js 3D tunnel scroll progress & GPU auto-pause when scrolled past
  const hero = $('#top');
  if (hero && hero3d) {
    const r = hero.getBoundingClientRect();
    const span = Math.max(1, hero.offsetHeight - vh);
    const p = reduced ? 0 : clamp01(-r.top / span);
    hero3d.setScrollProgress(p);
    hero3d.setActive(r.bottom > -40);
  }

  // 2. Headline reveal + sweeping strip ribbon (strictly behind text at z-index 12)
  const how = $('#how');
  if (how) {
    const r = how.getBoundingClientRect();
    const span = Math.max(1, how.offsetHeight - vh);
    const p = reduced ? 0.52 : clamp01(-r.top / span);
    const lines = $$('#big-headline .in');
    lines.forEach((ln, i) => {
      const lp = reduced ? 1 : clamp01((p - i * 0.05) / 0.22);
      const ease = 1 - Math.pow(1 - lp, 3);
      ln.style.transform = `translateY(${(1 - ease) * 105}%)`;
      ln.style.opacity = (0.2 + ease * 0.8).toFixed(3);
    });
    const cw = Math.max(76, Math.min(156, vw * 0.105));
    const ch = cw * 1.34;
    ribbonEls.forEach(c => {
      const offset = (c.i / c.total) * 1.25;
      const t = p * 1.65 - offset + 0.35;
      if (t < -0.15 || t > 1.15) { c.el.style.opacity = '0'; return; }
      const x = vw * 1.12 - t * (vw * 1.34) - cw / 2;
      const y = vh * 0.5 + Math.sin(t * Math.PI * 1.5 - 0.5) * (vh * 0.24) - ch / 2;
      const rot = (t - 0.5) * 14;
      const op = Math.sin(clamp01(t) * Math.PI) * 0.56;
      c.el.style.width = `${cw}px`;
      c.el.style.height = `${ch}px`;
      c.el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg)`;
      c.el.style.opacity = op.toFixed(3);
    });
  }
}

let rafStarted = false;
function startLoop() {
  if (rafStarted) return;
  rafStarted = true;
  const tick = () => {
    const landing = $('#view-landing');
    if (landing && !landing.hidden) {
      if (!prefersReduced() && wallAuto && !isDraggingWall) {
        wallTargetX -= exploreMode ? 0.55 : 0.28;
      }
      wallX += (wallTargetX - wallX) * 0.1;
      layoutWall();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

window.addEventListener('scroll', () => requestAnimationFrame(updateScrollChoreography), { passive: true });
window.addEventListener('resize', () => { layoutWall(); updateScrollChoreography(); });

function initMenuObserver() {
  const make = $('.make');
  if (!make || !('IntersectionObserver' in window)) { make?.classList.add('in'); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) make.classList.add('in'); });
  }, { threshold: 0.16 });
  io.observe(make);
}

$('#motion-toggle')?.addEventListener('click', e => {
  const on = document.body.classList.toggle('still-all');
  const btn = e.currentTarget;
  btn.setAttribute('aria-pressed', String(on));
  btn.textContent = on ? TXT.playMotion : TXT.pauseMotion;
  updateScrollChoreography();
});

// Lightbox
function openLightbox(item) {
  currentLightboxItem = item;
  const dlg = $('#view');
  if (!dlg) return;
  $('#viewImg').src = item.wideUrl;
  $('#viewImg').alt = item.title;
  $('#viewText').textContent = `${item.title} — ${item.desc}`;
  if (dlg.showModal) dlg.showModal();
  else dlg.setAttribute('open', '');
}
$('#viewShut')?.addEventListener('click', () => $('#view')?.close());
$('#view')?.addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
$('#viewUse')?.addEventListener('click', () => {
  if (!currentLightboxItem) return;
  $('#view')?.close();
  enterStudio('camera', currentLightboxItem);
});

// Center desk search & shuffle
function initHubSearch() {
  const input = $('#prompt');
  const form = $('#form');
  const said = $('#said');
  const found = $('#found-strips');
  const bar = $('.run i');
  if (!input || !form || !said || !found) return;

  let exIdx = 0;
  setInterval(() => {
    if (document.activeElement === input || input.value.trim()) return;
    exIdx = (exIdx + 1) % TXT.examples.length;
    input.placeholder = TXT.examples[exIdx];
  }, 3200);

  function renderMatches(items, msg) {
    said.textContent = msg;
    found.innerHTML = '';
    items.slice(0, 3).forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'found-card';
      btn.style.animationDelay = `${idx * 70}ms`;
      btn.innerHTML = `<img src="${item.wideUrl}" alt="${item.title}"><span class="found-meta">${item.title}</span>`;
      btn.addEventListener('click', () => enterStudio('camera', item));
      found.appendChild(btn);
    });
  }

  function runSearch(query) {
    if (bar) {
      bar.style.transition = 'none';
      bar.style.transform = 'scaleX(0)';
      void bar.offsetWidth;
      bar.style.transition = 'transform 0.4s linear';
      bar.style.transform = 'scaleX(1)';
    }
    const q = query.trim().toLowerCase();
    if (!q) { renderMatches(showcaseCache.slice(0, 3), TXT.searchEmpty); return; }
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = showcaseCache.map(item => {
      const t = TEMPLATES.find(x => x.id === item.tpl);
      const hay = `${item.title} ${item.desc} ${item.filter} ${t ? t.words : ''}`.toLowerCase();
      let score = 0;
      tokens.forEach(tok => { if (hay.includes(tok)) score += 1; });
      return { item, score };
    }).sort((a, b) => b.score - a.score);
    const hits = scored.filter(s => s.score > 0).map(s => s.item);
    renderMatches(hits.length ? hits : showcaseCache.slice(0, 3), hits.length ? TXT.searchFound : TXT.searchNone);
    beep(740, 0.05);
  }

  form.addEventListener('submit', e => { e.preventDefault(); runSearch(input.value); });
  $('#mix-style-btn')?.addEventListener('click', () => {
    const shuffled = [...showcaseCache].sort(() => Math.random() - 0.5).slice(0, 3);
    renderMatches(shuffled, TXT.searchShuffle);
    beep(880, 0.06);
  });
}

// ============================================================ CAMERA & STUDIO
const videoEl = () => $('#camera-video');
async function startCamera() {
  const err = $('#camera-state-error');
  if (err) err.hidden = true;
  const card = $('#camera-state-card');
  if (!navigator.mediaDevices?.getUserMedia) { showCamError(TXT.camUnavailable); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: state.facing }, width: { ideal: 1920 }, height: { ideal: 1440 } },
      audio: false
    });
    state.stream = stream;
    const v = videoEl();
    v.srcObject = stream;
    const f = FILTERS.find(x => x.id === state.filter);
    v.style.filter = f ? f.css : 'none';
    await v.play().catch(() => {});
    $('#viewfinder-box')?.classList.toggle('is-mirrored', state.mirror);
    if (card) card.hidden = true;
    startLiveRing();
    updateShutter();
  } catch (e) {
    const denied = e && (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError');
    showCamError(denied ? TXT.camDenied : TXT.camError(e?.name || 'error'));
  }
}
function showCamError(msg) {
  const card = $('#camera-state-card'); if (card) card.hidden = false;
  const err = $('#camera-state-error'); if (err) { err.textContent = msg; err.hidden = false; }
  const title = $('#camera-state-title'); if (title) title.textContent = TXT.camNotReady;
  updateShutter();
}
function stopCameraTracks() {
  stopLiveRing();
  if (state.stream) { state.stream.getTracks().forEach(t => t.stop()); state.stream = null; }
  updateShutter();
}

$('#start-camera-btn')?.addEventListener('click', () => startCamera().catch(() => {}));
$('#fallback-upload-btn')?.addEventListener('click', () => setMode('upload'));
$('#flip-camera-btn')?.addEventListener('click', async () => {
  state.facing = state.facing === 'user' ? 'environment' : 'user';
  stopCameraTracks();
  await startCamera().catch(() => {});
});
$('#mirror-toggle-btn')?.addEventListener('click', e => {
  state.mirror = !state.mirror;
  e.currentTarget.textContent = isEN ? (state.mirror ? 'Mirror: On' : 'Mirror: Off') : (state.mirror ? 'Cermin: On' : 'Cermin: Off');
  e.currentTarget.setAttribute('aria-pressed', String(state.mirror));
  e.currentTarget.classList.toggle('is-pressed', state.mirror);
  $('#viewfinder-box')?.classList.toggle('is-mirrored', state.mirror);
});
$('#flash-toggle-btn')?.addEventListener('click', e => {
  state.flash = !state.flash;
  e.currentTarget.textContent = state.flash ? 'Flash: On' : 'Flash: Off';
  e.currentTarget.setAttribute('aria-pressed', String(state.flash));
  e.currentTarget.classList.toggle('is-pressed', state.flash);
});
const TIMERS = [0, 3, 5, 10];
let timerIdx = 1;
$('#timer-cycle-btn')?.addEventListener('click', () => {
  timerIdx = (timerIdx + 1) % TIMERS.length;
  state.timer = TIMERS[timerIdx];
  const lbl = $('#timer-label'); if (lbl) lbl.textContent = state.timer + 's';
  beep(700, 0.05);
});

// Continuous 20 fps Live Photo ring-buffer (1.2s pre-shutter + 0.6s post-shutter)
let liveRing = [];
let liveRingTimer = null;
function captureMiniFrame() {
  const v = videoEl();
  if (!v || !v.videoWidth) return null;
  const cv = document.createElement('canvas');
  cv.width = 480;
  cv.height = Math.round((v.videoHeight / v.videoWidth) * 480) || 360;
  const ctx = cv.getContext('2d');
  if (state.mirror) { ctx.translate(cv.width, 0); ctx.scale(-1, 1); }
  ctx.drawImage(v, 0, 0, cv.width, cv.height);
  return cv;
}
function startLiveRing() {
  stopLiveRing();
  liveRing = [];
  liveRingTimer = setInterval(() => {
    if (!state.stream || state.mode !== 'camera') return;
    const mf = captureMiniFrame();
    if (mf) {
      liveRing.push(mf);
      if (liveRing.length > 24) liveRing.shift();
    }
  }, 50);
}
function stopLiveRing() {
  if (liveRingTimer) {
    clearInterval(liveRingTimer);
    liveRingTimer = null;
  }
}
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }
async function countdown(seconds) {
  const ov = $('#countdown-overlay'), num = $('#countdown-num');
  if (!ov || !num || seconds <= 0) return;
  studioAudio.setDucking(true);
  ov.hidden = false;
  try {
    for (let i = seconds; i >= 1; i--) {
      num.textContent = i;
      num.style.animation = 'none';
      void num.offsetWidth;
      num.style.animation = '';
      beep(600, 0.08);
      await wait(1000);
    }
  } finally {
    ov.hidden = true;
    studioAudio.setDucking(false);
  }
}
function doFlash() {
  const f = $('#flash-curtain');
  if (f) { f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  if (state.flash) {
    document.body.style.filter = 'brightness(1.6)';
    setTimeout(() => { document.body.style.filter = ''; }, 180);
  }
  beep(1200, 0.06);
}
function captureFromVideo() {
  const v = videoEl();
  if (!v || !v.videoWidth) return null;
  const cv = document.createElement('canvas');
  cv.width = v.videoWidth; cv.height = v.videoHeight;
  const ctx = cv.getContext('2d');
  if (state.mirror) { ctx.translate(cv.width, 0); ctx.scale(-1, 1); }
  ctx.drawImage(v, 0, 0, cv.width, cv.height);
  return cv;
}
function makeSlot(srcCanvas, clip = null) { return { src: srcCanvas, zoom: 1, panX: 0, panY: 0, clip }; }
async function snapOne(index) {
  const cv = captureFromVideo();
  if (!cv) return false;
  doFlash();
  const preFrames = liveRing.slice(-24);
  const slot = makeSlot(cv, preFrames.length >= 2 ? preFrames : []);
  state.slots[index] = slot;
  state.selected = index;
  buildSlots(); renderStrip(); updateHUD();
  // Capture 0.6s post-shutter frames asynchronously for natural iPhone Live Photo feel
  if (state.stream && state.mode === 'camera' && Array.isArray(slot.clip)) {
    let added = 0;
    const postTimer = setInterval(() => {
      if (!state.stream || state.mode !== 'camera' || state.slots[index] !== slot || added >= 12) {
        clearInterval(postTimer);
        if (slot.clip && slot.clip.length < 4) slot.clip = null;
        return;
      }
      const mf = captureMiniFrame();
      if (mf) {
        slot.clip.push(mf);
        added++;
      }
    }, 50);
  }
  return true;
}
function nextEmpty(from = 0) {
  for (let i = 0; i < state.shotCount; i++) {
    const idx = (from + i) % state.shotCount;
    if (!state.slots[idx]) return idx;
  }
  return state.selected;
}
function updateHUD() {
  const filled = state.slots.slice(0, state.shotCount).filter(Boolean).length;
  const mc = $('#mobile-slot-count'); if (mc) mc.textContent = `${filled}/${state.shotCount}`;
  const vs = $('#vf-slot-indicator'); if (vs) vs.textContent = isEN ? `SHOT ${nextEmpty() + 1} / ${state.shotCount}` : `FOTO ${nextEmpty() + 1} / ${state.shotCount}`;
  const f = FILTERS.find(x => x.id === state.filter);
  const vf = $('#vf-filter-indicator'); if (vf) vf.textContent = f ? f.name : 'Natural';
  const sl = $('#shutter-auto-label'); if (sl) sl.textContent = TXT.autoSnap(state.shotCount);
}
function updateShutter() {
  const camReady = !!state.stream;
  const a = $('#shutter-auto-btn'); if (a) a.disabled = state.mode !== 'camera' || !camReady || state.busy;
  const s = $('#shutter-single-btn'); if (s) s.disabled = state.mode !== 'camera' || !camReady || state.busy;
}
$('#shutter-single-btn')?.addEventListener('click', async () => {
  if (state.busy) return;
  state.busy = true; updateShutter();
  await countdown(state.timer);
  await snapOne(nextEmpty());
  state.selected = nextEmpty();
  buildSlots(); updateHUD();
  state.busy = false; updateShutter();
});
$('#shutter-auto-btn')?.addEventListener('click', async () => {
  if (state.busy) return;
  state.busy = true; updateShutter();
  for (let i = 0; i < state.shotCount; i++) {
    state.selected = i; updateHUD();
    await countdown(state.timer);
    await snapOne(i);
    if (i < state.shotCount - 1) await wait(350);
  }
  state.busy = false; updateShutter(); updateHUD();
  switchMobileStep('style');
});

// ---- Upload
function loadImageFile(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = url;
  });
}
async function addFiles(files) {
  const imgs = [...files].filter(f => f.type.startsWith('image/')).slice(0, 4);
  let idx = nextEmpty();
  for (const f of imgs) {
    if (!state.slots.slice(0, state.shotCount).includes(null) && state.slots.filter(Boolean).length >= state.shotCount) break;
    try {
      const img = await loadImageFile(f);
      const target = state.slots[idx] ? nextEmpty() : idx;
      state.slots[target] = makeSlot(img);
      idx = nextEmpty(target + 1);
    } catch (e) {}
  }
  buildSlots(); renderStrip(); updateHUD();
}
$('#multi-file-input')?.addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
const dz = $('#upload-dropzone');
if (dz) {
  ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', e => addFiles(e.dataTransfer.files));
}

// ---- Demo poses (with transparent foreground layer for instant studio backdrop replacement!)
function fillDemo() {
  const demos = getDemoSlots();
  for (let i = 0; i < state.shotCount; i++) {
    const d = demos[i % demos.length];
    state.slots[i] = { src: d.src, fg: d.fg, zoom: 1, panX: 0, panY: 0 };
  }
  state.selected = 0;
  buildSlots(); renderStrip(); updateHUD();
}
$('#demo-fill-btn')?.addEventListener('click', fillDemo);
$('#clear-all-btn')?.addEventListener('click', () => {
  state.slots = [null, null, null, null];
  const ed = $('#slot-editor'); if (ed) ed.hidden = true;
  buildSlots(); renderStrip(); updateHUD();
});

// ---- Slots UI
function buildSlots() {
  const tray = $('#slots-tray');
  if (!tray) return;
  tray.innerHTML = '';
  for (let i = 0; i < state.shotCount; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'slot-thumb' + (i === state.selected ? ' is-selected' : '');
    b.setAttribute('aria-label', `Frame ${i + 1}${state.slots[i] ? ' filled' : ' empty'}`);
    const num = document.createElement('span');
    num.className = 'slot-num';
    num.textContent = i + 1;
    b.appendChild(num);
    const s = state.slots[i];
    if (s) {
      if (s.src instanceof HTMLCanvasElement) {
        const c = document.createElement('canvas');
        c.width = s.src.width; c.height = s.src.height;
        c.getContext('2d').drawImage(s.src, 0, 0);
        b.appendChild(c);
      } else {
        const im = new Image(); im.src = s.src.src; im.alt = `Photo ${i + 1}`;
        b.appendChild(im);
      }
    } else {
      const l = document.createElement('span');
      l.className = 'slot-empty-label';
      l.textContent = TXT.emptySlot;
      b.appendChild(l);
    }
    b.addEventListener('click', () => { state.selected = i; buildSlots(); });
    tray.appendChild(b);
  }
  const ed = $('#slot-editor');
  if (!ed) return;
  if (state.slots[state.selected]) {
    ed.hidden = false;
    $('#slot-editor-title').textContent = `Frame ${state.selected + 1}`;
    $('#crop-zoom-input').value = state.slots[state.selected].zoom;
    $('#crop-panx-input').value = state.slots[state.selected].panX;
    $('#crop-pany-input').value = state.slots[state.selected].panY;
  } else {
    ed.hidden = true;
  }
}
$('#crop-zoom-input')?.addEventListener('input', e => { const s = state.slots[state.selected]; if (s) { s.zoom = +e.target.value; renderStrip(); } });
$('#crop-panx-input')?.addEventListener('input', e => { const s = state.slots[state.selected]; if (s) { s.panX = +e.target.value; renderStrip(); } });
$('#crop-pany-input')?.addEventListener('input', e => { const s = state.slots[state.selected]; if (s) { s.panY = +e.target.value; renderStrip(); } });
$('#slot-clear-btn')?.addEventListener('click', () => { state.slots[state.selected] = null; $('#slot-editor').hidden = true; buildSlots(); renderStrip(); updateHUD(); });
$('#slot-close-editor-btn')?.addEventListener('click', () => { $('#slot-editor').hidden = true; });
$('#slot-retake-btn')?.addEventListener('click', async () => {
  if (state.mode !== 'camera') { setMode('camera'); await startCamera().catch(() => {}); }
  await countdown(state.timer);
  await snapOne(state.selected);
});
$('#slot-upload-btn')?.addEventListener('click', () => $('#single-slot-file-input')?.click());
$('#single-slot-file-input')?.addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  const img = await loadImageFile(f);
  state.slots[state.selected] = makeSlot(img);
  buildSlots(); renderStrip(); updateHUD();
  e.target.value = '';
});

// ---- Style steps
const STEP_ORDER = ['template', 'look', 'backdrop', 'save'];
let styleStep = 'template';
function setStyleStep(s) {
  styleStep = s;
  $$('.style-step-btn').forEach(b => {
    const on = b.dataset.styleStep === s;
    b.classList.toggle('is-active', on);
    if (on) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
  });
  $$('.style-panel').forEach(p => { p.hidden = p.dataset.stylePanel !== s; });
  const idx = STEP_ORDER.indexOf(s);
  const prev = $('#style-prev-btn'); if (prev) prev.disabled = idx <= 0;
  const next = $('#style-next-btn'); if (next) next.textContent = TXT.nextStyle[s] || '→';
}
$$('.style-step-btn').forEach(b => b.addEventListener('click', () => setStyleStep(b.dataset.styleStep)));
$('#style-prev-btn')?.addEventListener('click', () => { const i = STEP_ORDER.indexOf(styleStep); if (i > 0) setStyleStep(STEP_ORDER[i - 1]); });
$('#style-next-btn')?.addEventListener('click', () => {
  const i = STEP_ORDER.indexOf(styleStep);
  if (styleStep === 'save') { $('#export-status').textContent = TXT.saveReady; return; }
  if (i < STEP_ORDER.length - 1) setStyleStep(STEP_ORDER[i + 1]);
});
function setShots(n) {
  state.shotCount = n;
  $('#shots-3-btn')?.classList.toggle('is-active', n === 3);
  $('#shots-4-btn')?.classList.toggle('is-active', n === 4);
  if (state.selected >= n) state.selected = n - 1;
  buildSlots(); renderStrip(); updateHUD();
}
$('#shots-3-btn')?.addEventListener('click', () => setShots(3));
$('#shots-4-btn')?.addEventListener('click', () => setShots(4));

function switchMobileStep(step) {
  $$('.step-tab').forEach(t => {
    const on = t.dataset.step === step;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', String(on));
  });
  $('#panel-capture')?.classList.toggle('is-mobile-active', step === 'capture');
  $('#panel-style')?.classList.toggle('is-mobile-active', step !== 'capture');
  if (step === 'save') setStyleStep('save');
  else if (step === 'style' && styleStep === 'save') setStyleStep('template');
}
$$('.step-tab').forEach(t => t.addEventListener('click', () => switchMobileStep(t.dataset.step)));
$('#mobile-to-style-btn')?.addEventListener('click', () => switchMobileStep('style'));

// ---- Builders (12 Templates, Template-Specific Paper Tones, 7 Film Filters, 14 Studio Backdrops)
$('#strip-caption-input')?.addEventListener('input', e => {
  state.caption = e.target.value;
  renderStrip();
});

function buildTemplates() {
  const g = $('#template-grid'); if (!g) return;
  g.innerHTML = '';
  const demo = getDemoSlots().slice(0, 3);
  TEMPLATES.forEach(t => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tpl-btn' + (state.template === t.id ? ' is-active' : '');
    b.setAttribute('aria-label', `${t.name} template`);
    const cv = document.createElement('canvas');
    renderStripTo(cv.getContext('2d'), 130, 0.36, {
      template: t.id,
      toneIdx: 0,
      shotCount: 3,
      slots: demo,
      filter: state.filter,
      backdrop: 'none',
      isEN,
    });
    b.appendChild(cv);
    const nm = document.createElement('span'); nm.className = 'tpl-name'; nm.textContent = t.name;
    b.appendChild(nm);
    if (t.tag) { const tg = document.createElement('span'); tg.className = 'tpl-tag'; tg.textContent = t.tag; b.appendChild(tg); }
    b.addEventListener('click', () => {
      state.template = t.id;
      state.toneIdx = 0;
      buildTemplates();
      buildPapers();
      renderStrip();
    });
    g.appendChild(b);
  });
}

function buildPapers() {
  const w = $('#paper-swatches'); if (!w) return;
  w.innerHTML = '';
  const t = TEMPLATES.find(x => x.id === state.template) || TEMPLATES[0];
  t.tones.forEach((tone, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch-btn' + (state.toneIdx === idx ? ' is-active' : '');
    b.innerHTML = `<span class="swatch-dot" style="background:${tone.bg}"></span><span>${tone.name}</span>`;
    b.addEventListener('click', () => {
      state.toneIdx = idx;
      buildPapers();
      renderStrip();
    });
    w.appendChild(b);
  });
}

function buildFilters() {
  const w = $('#filter-row'); if (!w) return;
  w.innerHTML = '';
  FILTERS.forEach(f => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'filter-chip' + (state.filter === f.id ? ' is-active' : '');
    b.textContent = f.name;
    b.addEventListener('click', () => {
      state.filter = f.id;
      const v = videoEl(); if (v) v.style.filter = f.css;
      buildFilters(); renderStrip(); updateHUD();
    });
    w.appendChild(b);
  });
}

async function applyBackdropSegmentation(bdObj) {
  const st = $('#backdrop-status');
  if (bdObj.id === 'none') {
    if (st) st.textContent = TXT.bdNone;
    renderStrip();
    return;
  }
  const activeSlots = state.slots.slice(0, state.shotCount).filter(Boolean);
  const needSeg = activeSlots.filter(s => !s.fg);
  if (needSeg.length > 0) {
    if (st) st.textContent = TXT.bdLoading;
    let usedFallback = false;
    await Promise.all(needSeg.map(slot => getSegmentedForeground(slot, status => {
      if (status === 'fallback') usedFallback = true;
    })));
    if (st) st.textContent = usedFallback ? TXT.bdFallback(isEN ? bdObj.nameEN : bdObj.nameID) : TXT.bdOn(isEN ? bdObj.nameEN : bdObj.nameID);
  } else {
    if (st) st.textContent = TXT.bdOn(isEN ? bdObj.nameEN : bdObj.nameID);
  }
  renderStrip();
}

function buildBackdrops() {
  const g = $('#backdrop-grid'); if (!g) return;
  g.innerHTML = '';
  BACKDROPS.forEach(bd => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bd-btn' + (state.backdrop === bd.id ? ' is-active' : '');
    const cv = document.createElement('canvas'); cv.width = 180; cv.height = 112;
    const ctx = cv.getContext('2d');
    if (bd.id === 'none') {
      ctx.fillStyle = '#1C1C1C'; ctx.fillRect(0, 0, 180, 112);
      ctx.strokeStyle = '#666'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, 92); ctx.lineTo(160, 20); ctx.stroke();
    } else {
      drawStudioBackdrop(ctx, 0, 0, 180, 112, bd.id);
    }
    b.appendChild(cv);
    const s = document.createElement('span');
    s.textContent = isEN ? bd.nameEN : bd.nameID;
    b.appendChild(s);
    b.addEventListener('click', () => {
      state.backdrop = bd.id;
      buildBackdrops();
      renderStrip();
      applyBackdropSegmentation(bd);
    });
    g.appendChild(b);
  });
}

// ---- Strip rendering (delegated to templates.js)
function getRenderOpts(scaleFactor) {
  return {
    template: state.template,
    toneIdx: state.toneIdx,
    shotCount: state.shotCount,
    slots: state.slots,
    filter: state.filter,
    backdrop: state.backdrop,
    caption: state.caption,
    isEN,
    scaleFactor,
  };
}
function renderStrip() {
  const cv = $('#strip-preview-canvas'); if (!cv) return;
  renderStripTo(cv.getContext('2d'), 360, 1, getRenderOpts(1));
  const wrap = $('#strip-canvas-wrap'); if (wrap) wrap.style.height = Math.min(500, cv.height * 0.48) + 'px';
}
$('#strip-preview-canvas')?.addEventListener('click', e => {
  const cv = e.currentTarget; const r = cv.getBoundingClientRect();
  const relY = (e.clientY - r.top) / r.height;
  const idx = Math.floor(relY * state.shotCount);
  if (idx >= 0 && idx < state.shotCount) { state.selected = idx; buildSlots(); switchMobileStep('capture'); }
});

// ---- Downloads (lossless PNG: 1080px standard / 1800px HD print quality)
function stripCanvas(hd = false) {
  const cv = document.createElement('canvas');
  const sf = hd ? 5 : 3;
  renderStripTo(cv.getContext('2d'), hd ? 1800 : 1080, sf, getRenderOpts(sf));
  return cv;
}
function downloadCanvas(cv, name) {
  const a = document.createElement('a'); a.download = name; a.href = cv.toDataURL('image/png'); a.click();
}
function ensurePhotos() {
  if (state.slots.slice(0, state.shotCount).some(s => !s)) {
    const st = $('#export-status'); if (st) st.textContent = TXT.needPhotos;
    return false;
  }
  return true;
}
$('#download-strip-btn')?.addEventListener('click', () => {
  if (!ensurePhotos()) return;
  downloadCanvas(stripCanvas(false), 'snap-booth-strip.png');
  $('#export-status').textContent = TXT.dlPng;
  beep(990, 0.1);
});
$('#download-hd-btn')?.addEventListener('click', () => {
  if (!ensurePhotos()) return;
  downloadCanvas(stripCanvas(true), 'snap-booth-strip-hd.png');
  $('#export-status').textContent = TXT.dlHd;
  beep(1040, 0.12);
});
function renderGifFrame(ctx, w, h, frameIdx) {
  const tpl = TEMPLATES.find(t => t.id === state.template) || TEMPLATES[0];
  const tone = tpl.tones[state.toneIdx] || tpl.tones[0];
  const filterObj = FILTERS.find(f => f.id === state.filter) || FILTERS[0];
  const slot = state.slots[frameIdx];

  // Paper tone background matching selected template
  ctx.save();
  ctx.fillStyle = tone.bg || '#111111';
  ctx.fillRect(0, 0, w, h);

  // Inner photo viewport
  const pad = 20;
  const bottomBar = 68;
  const fx = pad;
  const fy = pad;
  const fw = w - pad * 2;
  const fh = h - pad - bottomBar;

  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();

  if (state.backdrop && state.backdrop !== 'none') {
    drawStudioBackdrop(ctx, fx, fy, fw, fh, state.backdrop);
  } else {
    ctx.fillStyle = '#181818';
    ctx.fillRect(fx, fy, fw, fh);
  }

  const drawSource = slot ? ((state.backdrop && state.backdrop !== 'none' && slot.fg) ? slot.fg : slot.src) : null;
  if (drawSource) {
    const sw = drawSource.naturalWidth || drawSource.width || 1;
    const sh = drawSource.naturalHeight || drawSource.height || 1;
    const baseScale = Math.max(fw / sw, fh / sh) * (slot.zoom || 1);
    const dw = sw * baseScale;
    const dh = sh * baseScale;
    const ox = fx + (fw - dw) / 2 + ((slot.panX || 0) * fw * 0.25);
    const oy = fy + (fh - dh) / 2 + ((slot.panY || 0) * fh * 0.25);
    ctx.filter = filterObj.css && filterObj.css !== 'none' ? filterObj.css : 'none';
    ctx.drawImage(drawSource, ox, oy, dw, dh);
    ctx.filter = 'none';
  }
  ctx.restore();

  // Subtle editorial border around frame
  ctx.strokeStyle = 'rgba(128,128,128,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(fx + 0.5, fy + 0.5, fw - 1, fh - 1);

  // Editorial bottom bar with brand mark + Leica red dot + frame counter
  const barY = h - bottomBar;
  ctx.fillStyle = tone.ink || '#FFFFFF';
  ctx.font = 'italic 500 20px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('snapbooth', pad, barY + 34);
  ctx.fillStyle = '#D92D20';
  ctx.beginPath();
  ctx.arc(pad + 102, barY + 29, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = tone.muted || '#A3A3A3';
  ctx.font = '600 9px "Inter Tight", sans-serif';
  ctx.fillText('STUDIO', pad + 112, barY + 32);

  ctx.fillStyle = tone.ink || '#FFFFFF';
  ctx.font = '700 12px "Space Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`0${frameIdx + 1} / 0${state.shotCount}`, w - pad, barY + 33);

  // Frame progress ticks along bottom
  const dotY = barY + 50;
  for (let i = 0; i < state.shotCount; i++) {
    const segW = (fw - (state.shotCount - 1) * 6) / state.shotCount;
    const sx = pad + i * (segW + 6);
    ctx.fillStyle = i === frameIdx ? '#D92D20' : (tone.muted ? `${tone.muted}55` : 'rgba(160,160,160,0.35)');
    ctx.fillRect(sx, dotY, segW, 3);
  }
  ctx.restore();
}

async function makeStripGifBlob() {
  const w = 360;
  const h = 450;
  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  const gif = GIFEncoder();
  for (let frame = 0; frame < state.shotCount; frame++) {
    renderGifFrame(ctx, w, h, frame);
    const { data } = ctx.getImageData(0, 0, w, h);
    const palette = quantize(data, 256);
    const index = applyPalette(data, palette);
    gif.writeFrame(index, w, h, { palette, delay: 480 });
    await wait(0);
  }
  gif.finish();
  const blob = new Blob([gif.bytes()], { type: 'image/gif' });
  return { blob, url: URL.createObjectURL(blob) };
}
$('#download-gif-btn')?.addEventListener('click', async () => {
  if (!ensurePhotos()) return;
  $('#export-status').textContent = TXT.dlAnimStart;
  const { url } = await makeStripGifBlob();
  const a = document.createElement('a'); a.download = 'snap-booth-strip.gif'; a.href = url; a.click();
  $('#export-status').textContent = TXT.dlAnimDone;
  setTimeout(() => URL.revokeObjectURL(url), 4000);
});
async function makeStripVideoBlob(seconds = 5) {
  const width = 540;
  const sf = 1.5;
  const cv = document.createElement('canvas');
  const baseOpts = getRenderOpts(sf);
  renderStripTo(cv.getContext('2d'), width, sf, baseOpts);
  const stream = cv.captureStream ? cv.captureStream(20) : null;
  const mimeType = window.MediaRecorder
    ? (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
          ? 'video/webm'
          : 'video/mp4')
    : null;
  if (!stream || !mimeType) return { blob: null, url: cv.toDataURL('image/png') };

  let rec;
  try {
    rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3500000 });
  } catch (e) {
    rec = new MediaRecorder(stream, { mimeType });
  }
  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
  const done = new Promise(r => rec.onstop = r);
  rec.start(160);

  const ctx = cv.getContext('2d');
  const hasLiveClip = state.slots.slice(0, state.shotCount).some(s => s && Array.isArray(s.clip) && s.clip.length >= 4);
  const start = Date.now();
  const totalMs = seconds * 1000;

  await new Promise(res => {
    const tick = () => {
      const elapsed = Date.now() - start;
      const t = elapsed / 1000;
      const animatedSlots = state.slots.map((s, i) => {
        if (!s) return null;
        if (hasLiveClip && Array.isArray(s.clip) && s.clip.length >= 4) {
          // Natural forward Live Photo playback (1.8s motion + 0.55s gentle hold on hero still)
          const cycle = 2.35;
          const phase = (t + i * 0.12) % cycle;
          if (phase >= 1.8) {
            return { ...s, fg: s.fg };
          }
          const idx = Math.min(s.clip.length - 1, Math.floor((phase / 1.8) * s.clip.length));
          return { ...s, src: s.clip[idx], fg: null };
        }
        // Clean smooth Ken Burns motion for static uploaded / demo photos
        const zoomWave = 1 + 0.03 + Math.sin(t * 1.25 + i * 1.0) * 0.03;
        const panWaveX = Math.cos(t * 0.95 + i * 0.85) * 0.032;
        const panWaveY = Math.sin(t * 0.85 + i * 1.15) * 0.025;
        return {
          ...s,
          zoom: (s.zoom || 1) * zoomWave,
          panX: (s.panX || 0) + panWaveX,
          panY: (s.panY || 0) + panWaveY,
        };
      });

      // Clean strip — NO black overlay bar covering the template design
      renderStripTo(ctx, width, sf, { ...baseOpts, slots: animatedSlots });

      if (elapsed < totalMs) requestAnimationFrame(tick);
      else res();
    };
    tick();
  });

  rec.stop();
  await done;
  const blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' });
  return { blob, url: URL.createObjectURL(blob) };
}
$('#download-video-btn')?.addEventListener('click', async () => {
  if (!ensurePhotos()) return;
  $('#export-status').textContent = TXT.dlVidStart;
  const { url } = await makeStripVideoBlob(5);
  const a = document.createElement('a'); a.download = 'snap-booth-strip-video.webm'; a.href = url; a.click();
  $('#export-status').textContent = TXT.dlVidDone;
  setTimeout(() => URL.revokeObjectURL(url), 4000);
});
$('#share-strip-btn')?.addEventListener('click', async () => {
  if (!ensurePhotos()) return;
  const cv = stripCanvas(false);
  try {
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const file = new File([blob], 'snap-booth-strip.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Snap Booth Strip', text: 'Photo strip from Snap Booth' });
    } else if (navigator.share) {
      await navigator.share({ title: 'Snap Booth Strip', text: 'Photo strip from Snap Booth', url: location.href });
    } else {
      await navigator.clipboard.writeText(location.href);
      $('#export-status').textContent = TXT.linkCopied; return;
    }
    $('#export-status').textContent = TXT.shareOk;
  } catch (e) { $('#export-status').textContent = TXT.shareCancel; }
});
$('#print-sheet-btn')?.addEventListener('click', openPrintModal);
let modalVideoUrl = null;
let modalVideoBusy = false;
function openPrintModal() {
  ensurePhotos(); renderStrip();
  if (gifAnim) { cancelAnimationFrame(gifAnim); gifAnim = null; }
  const vid = $('#printed-video-el');
  if (modalVideoUrl) { URL.revokeObjectURL(modalVideoUrl); modalVideoUrl = null; }
  if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); vid.hidden = true; }
  modalVideoBusy = false;
  const cv = stripCanvas(false);
  $('#printed-strip-img').src = cv.toDataURL('image/png');
  $('#printed-strip-img').hidden = false;
  $('#printed-gif-wrap').hidden = true;
  const st = $('#modal-save-status');
  if (st) st.textContent = '';
  $$('.modal-tab-btn').forEach((b, i) => b.classList.toggle('is-active', i === 0));
  openModal('print-modal');
}
let gifAnim = null;
function setPrintTab(tab) {
  $$('.modal-tab-btn').forEach(b => b.classList.remove('is-active'));
  $(tab === 'photo' ? '#modal-tab-photo' : tab === 'gif' ? '#modal-tab-gif' : '#modal-tab-video')?.classList.add('is-active');
  $('#printed-strip-img').hidden = tab !== 'photo';
  $('#printed-gif-wrap').hidden = tab !== 'gif';
  const vid = $('#printed-video-el'); vid.hidden = tab !== 'video';
  const st = $('#modal-save-status');
  if (gifAnim) { cancelAnimationFrame(gifAnim); gifAnim = null; }
  if (tab === 'photo' && st) st.textContent = '';
  if (tab === 'gif') {
    if (st) st.textContent = '';
    const cv = $('#printed-gif-canvas');
    cv.width = 360;
    cv.height = 450;
    const ctx = cv.getContext('2d');
    const t0 = Date.now();
    const tick = () => {
      const frame = Math.floor((Date.now() - t0) / 480) % state.shotCount;
      renderGifFrame(ctx, 360, 450, frame);
      gifAnim = requestAnimationFrame(tick);
    };
    tick();
  }
  if (tab === 'video' && !modalVideoUrl && !modalVideoBusy) {
    modalVideoBusy = true;
    if (st) st.textContent = TXT.modalVidStart;
    makeStripVideoBlob(5).then(({ blob, url }) => {
      modalVideoBusy = false;
      if (!blob) {
        if (st) st.textContent = isEN ? 'Video preview not supported in this browser.' : 'Pratinjau video tidak didukung di browser ini.';
        return;
      }
      modalVideoUrl = url;
      vid.src = url;
      vid.play().catch(() => {});
      if (st) st.textContent = isEN ? 'Video ready — tap Download Video to save.' : 'Video siap diputar — tekan Download Video untuk simpan.';
    }).catch(() => {
      modalVideoBusy = false;
      if (st) st.textContent = isEN ? 'Could not generate video.' : 'Gagal membuat video.';
    });
  }
}
$('#modal-tab-photo')?.addEventListener('click', () => setPrintTab('photo'));
$('#modal-tab-gif')?.addEventListener('click', () => setPrintTab('gif'));
$('#modal-tab-video')?.addEventListener('click', () => setPrintTab('video'));
$('#modal-download-btn')?.addEventListener('click', () => {
  downloadCanvas(stripCanvas(true), 'snap-booth-strip-hd.png');
  $('#modal-save-status').textContent = TXT.modalPng;
});
$('#modal-download-gif-btn')?.addEventListener('click', async () => {
  $('#modal-save-status').textContent = TXT.dlAnimStart;
  const { url } = await makeStripGifBlob();
  const a = document.createElement('a'); a.download = 'snap-booth-strip.gif'; a.href = url; a.click();
  $('#modal-save-status').textContent = TXT.modalAnim;
  setTimeout(() => URL.revokeObjectURL(url), 4000);
});
$('#modal-download-video-btn')?.addEventListener('click', async () => {
  $('#modal-save-status').textContent = TXT.modalVidStart;
  const { url } = await makeStripVideoBlob(5);
  const a = document.createElement('a'); a.download = 'snap-booth-strip-video.webm'; a.href = url; a.click();
  $('#modal-save-status').textContent = TXT.modalVidDone;
});
$('#modal-share-btn')?.addEventListener('click', () => $('#share-strip-btn')?.click());

// ---- Flipbook recorder
let flipStream = null, flipRecorder = null, flipChunks = [], flipUrl = null;
$('#flipbook-btn')?.addEventListener('click', () => {
  showView('view-flipbook');
  $('#flip-playback').hidden = true;
  $('#flip-download-btn').disabled = true;
  $('#flip-record-btn').disabled = true;
});
$('#flip-back-btn')?.addEventListener('click', () => { stopFlip(); showView('view-landing'); });
function stopFlip() {
  if (flipStream) { flipStream.getTracks().forEach(t => t.stop()); flipStream = null; }
  if (flipRecorder && flipRecorder.state !== 'inactive') { try { flipRecorder.stop(); } catch (e) {} }
}
$('#flip-start-cam')?.addEventListener('click', async () => {
  try {
    flipStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'user' } }, audio: false });
    const v = $('#flip-video'); v.srcObject = flipStream; await v.play().catch(() => {});
    $('#flip-state').hidden = true; $('#flip-record-btn').disabled = false;
    $('#flip-status').textContent = TXT.flipReady;
  } catch (e) { $('#flip-status').textContent = TXT.flipNoCam; }
});
$('#flip-record-btn')?.addEventListener('click', async () => {
  if (!flipStream || !window.MediaRecorder) { $('#flip-status').textContent = TXT.flipNoRec; return; }
  flipChunks = [];
  flipRecorder = new MediaRecorder(flipStream, { mimeType: MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : 'video/mp4' });
  flipRecorder.ondataavailable = e => flipChunks.push(e.data);
  flipRecorder.onstop = () => {
    const blob = new Blob(flipChunks, { type: flipRecorder.mimeType });
    if (flipUrl) URL.revokeObjectURL(flipUrl);
    flipUrl = URL.createObjectURL(blob);
    const pv = $('#flip-playback'); pv.src = flipUrl; pv.hidden = false; pv.play().catch(() => {});
    $('#flip-download-btn').disabled = false; $('#flip-record-btn').disabled = false;
    $('#flip-status').textContent = TXT.flipDone;
  };
  const cnt = $('#flip-count'); cnt.hidden = false;
  studioAudio.setDucking(true);
  flipRecorder.start(200);
  try {
    for (let i = 5; i >= 1; i--) { cnt.textContent = i; beep(600, 0.08); await wait(1000); }
  } finally {
    cnt.hidden = true;
    flipRecorder.stop();
    studioAudio.setDucking(false);
  }
});
$('#flip-download-btn')?.addEventListener('click', () => {
  if (!flipUrl) return;
  const a = document.createElement('a'); a.href = flipUrl; a.download = 'snap-booth-flipbook.webm'; a.click();
});

// ---- Init
initLandingShowcase();
initLdrController({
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
});
buildSlots();
buildTemplates();
buildPapers();
buildFilters();
buildBackdrops();
renderStrip();
updateHUD();
updateShutter();
setStyleStep('template');
window.addEventListener('beforeunload', () => {
  stopCameraTracks();
  stopFlip();
  if (presenceChannel) { try { presenceChannel.unsubscribe(); } catch (e) {} }
});
