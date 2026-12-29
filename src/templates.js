// Snap Booth — 12 Distinct Original Strip Templates + 7 Film Filters
import { drawStudioBackdrop } from './backdrops.js';

export const FILTERS = [
  { id: 'natural', name: 'Natural', css: 'none' },
  { id: 'bw', name: 'B&W', css: 'grayscale(1) contrast(1.14)' },
  { id: 'vintage', name: 'Vintage', css: 'sepia(.28) contrast(1.06) brightness(1.02) saturate(.92)' },
  { id: 'warm', name: 'Warm', css: 'sepia(.32) saturate(1.18) hue-rotate(-8deg) brightness(1.04)' },
  { id: 'flash', name: 'Flash', css: 'contrast(1.18) brightness(1.12) saturate(1.05)' },
  { id: 'sepia', name: 'Sepia', css: 'sepia(.72) contrast(1.05)' },
  { id: 'matte', name: 'Matte', css: 'contrast(.88) brightness(1.08) saturate(.82)' },
];

export const TEMPLATES = [
  {
    id: 'editorial',
    name: 'Bold Editorial',
    tag: 'ICON',
    words: 'editorial bold serif mono black white minimal klasik modern',
    defaultCaption: 'SNAP BOOTH',
    tones: [
      { name: 'Newsprint', bg: '#F4F1EA', ink: '#121212', accent: '#121212', muted: '#6A655D' },
      { name: 'Warm Butter', bg: '#F7ECD1', ink: '#2B1F14', accent: '#2B1F14', muted: '#7A6754' },
      { name: 'Film Black', bg: '#111111', ink: '#F5F5F5', accent: '#FFFFFF', muted: '#9A9A9A' },
    ],
  },
  {
    id: 'sidetext',
    name: 'Minimal Side',
    tag: '',
    words: 'minimal clean side text vertical stone studio putih modern',
    defaultCaption: 'SNAP.BOOTH',
    tones: [
      { name: 'Warm Stone', bg: '#EAE6DF', ink: '#181818', accent: '#181818', muted: '#726C63' },
      { name: 'Studio White', bg: '#FFFFFF', ink: '#111111', accent: '#111111', muted: '#777777' },
      { name: 'Darkroom', bg: '#141414', ink: '#F2F2F2', accent: '#FFFFFF', muted: '#8E8E8E' },
    ],
  },
  {
    id: 'gallery',
    name: 'Clean Gallery',
    tag: '',
    words: 'gallery white bersih crop marks minimal aesthetic',
    defaultCaption: 'snapbooth.studio',
    tones: [
      { name: 'Paper White', bg: '#FFFFFF', ink: '#151515', accent: '#151515', muted: '#7A7A7A' },
      { name: 'Warm Cream', bg: '#F8F2E6', ink: '#2A211A', accent: '#2A211A', muted: '#7B6E61' },
      { name: 'Chalk Ink', bg: '#0E0E0E', ink: '#FFFFFF', accent: '#FFFFFF', muted: '#969696' },
    ],
  },
  {
    id: 'duet',
    name: 'Double Column',
    tag: 'NEW',
    words: 'double twin duet 2 column grid bareng couple friends',
    defaultCaption: 'SNAP · DUET',
    tones: [
      { name: 'Clean Grid', bg: '#FFFFFF', ink: '#111111', accent: '#111111', muted: '#737373' },
      { name: 'Dark Grid', bg: '#101010', ink: '#F5F5F5', accent: '#FFFFFF', muted: '#909090' },
      { name: 'Cream Grid', bg: '#F4ECDD', ink: '#2B2118', accent: '#2B2118', muted: '#7B6B5B' },
    ],
  },
  {
    id: 'ticket',
    name: 'Theater Ticket',
    tag: '',
    words: 'ticket tiket cinema bioskop vintage retro film date',
    defaultCaption: 'ADMIT ONE',
    tones: [
      { name: 'Ticket Ivory', bg: '#F3E9D8', ink: '#7A1F1D', accent: '#9E2A26', muted: '#8B5C54' },
      { name: 'Box Office', bg: '#191616', ink: '#F3E9D8', accent: '#E5C687', muted: '#A39480' },
      { name: 'Matinee Mint', bg: '#DCEAE2', ink: '#1D4438', accent: '#215444', muted: '#597D70' },
    ],
  },
  {
    id: 'player',
    name: 'Music Player',
    tag: 'NEW',
    words: 'music musik lagu song player vinyl playlist waveform aesthetic',
    defaultCaption: 'our song',
    tones: [
      { name: 'Noir Velvet', bg: '#181012', ink: '#F7EFEA', accent: '#F7EFEA', muted: '#A89499' },
      { name: 'Blush Satin', bg: '#F8E3E8', ink: '#4A1F2C', accent: '#A63A5B', muted: '#8B5F6D' },
      { name: 'After Hours', bg: '#0E1320', ink: '#EBF0FA', accent: '#9EB8F0', muted: '#7B8AA8' },
    ],
  },
  {
    id: 'airmail',
    name: 'Love Letter',
    tag: 'NEW',
    words: 'love letter cinta surat airmail romantic couple pasangan ldr',
    defaultCaption: 'with love,',
    tones: [
      { name: 'Blush Airmail', bg: '#FCECEF', ink: '#6B2433', accent: '#C83E58', muted: '#9A6370' },
      { name: 'Cream Letter', bg: '#FAF2E4', ink: '#5C2C22', accent: '#A63B2C', muted: '#8C6B5E' },
      { name: 'Sky Post', bg: '#ECF3FA', ink: '#213B5C', accent: '#3665A3', muted: '#647C99' },
    ],
  },
  {
    id: 'film35',
    name: '35mm Film Roll',
    tag: 'NEW',
    words: 'film 35mm analog roll kodak sprocket retro camera',
    defaultCaption: 'ISO 400',
    tones: [
      { name: 'Noir Stock', bg: '#111111', ink: '#F4F4F4', accent: '#FF8A3D', muted: '#9E9E9E' },
      { name: 'Silver Halide', bg: '#222428', ink: '#F2F4F8', accent: '#B8D4FF', muted: '#9AA0AA' },
      { name: 'Warm Cine', bg: '#1B1410', ink: '#F7EAD8', accent: '#F2B45E', muted: '#A6907C' },
    ],
  },
  {
    id: 'diner',
    name: 'Retro Diner',
    tag: '',
    words: 'diner retro checker catur vintage classic cafe',
    defaultCaption: 'the snap booth',
    tones: [
      { name: 'Espresso', bg: '#2A1914', ink: '#F7E7C8', accent: '#F7E7C8', muted: '#C4A886' },
      { name: 'Cherry', bg: '#5B1419', ink: '#FDF1DE', accent: '#FDF1DE', muted: '#D8B1A6' },
      { name: 'Midnight', bg: '#121212', ink: '#FFFFFF', accent: '#FFFFFF', muted: '#A3A3A3' },
    ],
  },
  {
    id: 'polka',
    name: 'Polka Serif',
    tag: '',
    words: 'polka dot serif rounded lucu cute aesthetic vintage',
    defaultCaption: 'Snap Booth',
    tones: [
      { name: 'Warm Polka', bg: '#F8F0E3', ink: '#2B2018', accent: '#6E4C37', muted: '#8C7A6B' },
      { name: 'Snow Polka', bg: '#F7F7F7', ink: '#141414', accent: '#141414', muted: '#7A7A7A' },
      { name: 'Noir Polka', bg: '#161616', ink: '#F5F5F5', accent: '#F5F5F5', muted: '#9A9A9A' },
    ],
  },
  {
    id: 'sticker',
    name: 'Sticker Pop',
    tag: '',
    words: 'sticker pop cute lucu star bintang flower bestie sahabat',
    defaultCaption: 'SNAP 24/7',
    tones: [
      { name: 'Pop White', bg: '#FFFFFF', ink: '#141414', accent: '#2D55E8', muted: '#666666' },
      { name: 'Blush Pop', bg: '#FFF0F5', ink: '#3B1828', accent: '#D93E78', muted: '#8E5B70' },
      { name: 'Sky Pop', bg: '#EDF4FF', ink: '#18294A', accent: '#2660DC', muted: '#60749A' },
    ],
  },
  {
    id: 'pixel',
    name: 'Pixel Retro',
    tag: '',
    words: 'pixel retro game 8bit arcade cute fun',
    defaultCaption: 'START',
    tones: [
      { name: 'Sky 8-Bit', bg: '#D6ECFF', ink: '#132B4C', accent: '#2A63C7', muted: '#4A6E9E' },
      { name: 'Night Arcade', bg: '#101426', ink: '#F5F7FF', accent: '#7CE8FF', muted: '#8D98BF' },
      { name: 'Mint Game', bg: '#DCF7E8', ink: '#14382A', accent: '#1D7D58', muted: '#4D7D6A' },
    ],
  },
];

// ============================================================ DRAWING HELPERS
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCover(ctx, src, x, y, w, h, slot, filterCss) {
  if (!src) return;
  const sw = src.width || src.naturalWidth || 640;
  const sh = src.height || src.naturalHeight || 480;
  const scale = Math.max(w / sw, h / sh) * (slot ? slot.zoom : 1);
  const dw = sw * scale;
  const dh = sh * scale;
  const panX = slot ? slot.panX * w * 0.18 : 0;
  const panY = slot ? slot.panY * h * 0.18 : 0;
  const dx = x + (w - dw) / 2 + panX;
  const dy = y + (h - dh) / 2 + panY;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  try { ctx.filter = filterCss || 'none'; } catch (e) {}
  ctx.drawImage(src, dx, dy, dw, dh);
  try { ctx.filter = 'none'; } catch (e) {}
}

function drawPhotoSlot(ctx, slot, idx, x, y, w, h, opts, tone, radius = 0) {
  const f = FILTERS.find(item => item.id === opts.filter) || FILTERS[0];
  const s = opts.scaleFactor || 1;
  ctx.save();
  if (radius > 0) roundRectPath(ctx, x, y, w, h, radius);
  else { ctx.beginPath(); ctx.rect(x, y, w, h); }
  ctx.clip();

  if (slot && slot.src) {
    if (opts.backdrop && opts.backdrop !== 'none') {
      // Draw studio backdrop BEHIND segmented foreground subject
      drawStudioBackdrop(ctx, x, y, w, h, opts.backdrop);
      const fgSrc = slot.fg || slot.src;
      drawCover(ctx, fgSrc, x, y, w, h, slot, f.css);
    } else {
      drawCover(ctx, slot.src, x, y, w, h, slot, f.css);
    }
  } else {
    ctx.fillStyle = tone.ink === '#FFFFFF' || tone.ink === '#F5F5F5' || tone.ink === '#F2F2F2' || tone.ink === '#F7EFEA' || tone.ink === '#EBF0FA' || tone.ink === '#F4F4F4' || tone.ink === '#F2F4F8' || tone.ink === '#F7EAD8' || tone.ink === '#F7E7C8' || tone.ink === '#FDF1DE' || tone.ink === '#F3E9D8' || tone.ink === '#F5F7FF'
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = tone.muted;
    ctx.lineWidth = 1.4 * s;
    ctx.setLineDash([6 * s, 5 * s]);
    ctx.strokeRect(x + 2 * s, y + 2 * s, w - 4 * s, h - 4 * s);
    ctx.setLineDash([]);
    ctx.fillStyle = tone.muted;
    ctx.textAlign = 'center';
    ctx.font = `700 ${12 * s}px "Space Mono", monospace`;
    ctx.fillText(`FRAME ${idx + 1}`, x + w / 2, y + h / 2 + 4 * s);
  }
  ctx.restore();
}

function drawSparkle(ctx, cx, cy, r, col) {
  const ir = r * 0.25;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r); ctx.lineTo(cx + ir, cy - ir); ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx + ir, cy + ir); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - ir, cy + ir);
  ctx.lineTo(cx - r, cy); ctx.lineTo(cx - ir, cy - ir); ctx.closePath(); ctx.fill();
}

function drawStampBorder(ctx, x, y, w, h, s, col) {
  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.6 * s;
  ctx.setLineDash([3.5 * s, 4 * s]);
  ctx.strokeRect(x - 3 * s, y - 3 * s, w + 6 * s, h + 6 * s);
  ctx.setLineDash([]);
  ctx.restore();
}

function drawCheckerBand(ctx, x, y, w, h, size, c1, c2) {
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? c1 : c2;
      ctx.fillRect(x + c * size, y + r * size, Math.min(size, x + w - (x + c * size)), Math.min(size, y + h - (y + r * size)));
    }
  }
}

function drawBarcode(ctx, x, y, w, h, col) {
  ctx.fillStyle = col;
  let cx = x;
  const pattern = [2, 1, 3, 1, 1, 2, 1, 4, 2, 1, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 1, 2, 2];
  let i = 0;
  while (cx < x + w - 2) {
    const bw = pattern[i % pattern.length] * (w / 46);
    if (i % 2 === 0) ctx.fillRect(cx, y, Math.min(bw, x + w - cx), h);
    cx += bw + w / 86;
    i++;
  }
}

function drawHeart(ctx, cx, cy, size, col) {
  ctx.save();
  ctx.fillStyle = col;
  ctx.beginPath();
  const top = cy - size * 0.2;
  ctx.moveTo(cx, cy + size * 0.52);
  ctx.bezierCurveTo(cx - size * 0.72, cy + size * 0.08, cx - size * 0.62, top - size * 0.45, cx, top);
  ctx.bezierCurveTo(cx + size * 0.62, top - size * 0.45, cx + size * 0.72, cy + size * 0.08, cx, cy + size * 0.52);
  ctx.fill();
  ctx.restore();
}

function drawPill(ctx, cx, cy, text, bg, fg, s, fontSize = 10.5) {
  ctx.font = `700 ${fontSize * s}px "Inter Tight", sans-serif`;
  const tw = ctx.measureText(text).width;
  const pw = tw + 18 * s;
  const ph = (fontSize + 10) * s;
  ctx.fillStyle = bg;
  roundRectPath(ctx, cx - pw / 2, cy - ph / 2, pw, ph, ph / 2);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5 * s);
  ctx.textBaseline = 'alphabetic';
}

// ============================================================ MAIN STRIP RENDERER
export function renderStripTo(ctx, W, scaleFactor = 1, opts = {}) {
  const s = scaleFactor;
  const t = TEMPLATES.find(x => x.id === opts.template) || TEMPLATES[0];
  const tone = t.tones[opts.toneIdx || 0] || t.tones[0];
  const n = opts.shotCount || 4;
  const slots = opts.slots || [];
  const cap = (opts.caption && opts.caption.trim()) ? opts.caption.trim() : t.defaultCaption;
  const dateStr = new Date().toLocaleDateString(opts.isEN ? 'en-US' : 'id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const renderOpts = { ...opts, scaleFactor: s };

  // Special Twin 2-Column Duet layout
  if (t.id === 'duet') {
    const pad = 18 * s, colGap = 14 * s, rowGap = 10 * s;
    const fw = (W - pad * 2 - colGap) / 2;
    const fh = Math.round(fw * 0.88);
    const headerH = 26 * s, footerH = 44 * s;
    const H = pad + headerH + n * fh + (n - 1) * rowGap + footerH + pad;
    ctx.canvas.width = W; ctx.canvas.height = H;
    ctx.fillStyle = tone.bg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = tone.muted; ctx.globalAlpha = 0.28;
    ctx.setLineDash([4 * s, 4 * s]);
    ctx.beginPath(); ctx.moveTo(W / 2, pad); ctx.lineTo(W / 2, H - pad); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    ctx.fillStyle = tone.muted; ctx.font = `700 ${9 * s}px "Space Mono", monospace`; ctx.textAlign = 'center';
    ctx.fillText('SNAP BOOTH · TWIN', W * 0.25 + pad * 0.15, pad + 14 * s);
    ctx.fillText('SNAP BOOTH · TWIN', W * 0.75 - pad * 0.15, pad + 14 * s);
    for (let i = 0; i < n; i++) {
      const y = pad + headerH + i * (fh + rowGap);
      drawPhotoSlot(ctx, slots[i], i, pad, y, fw, fh, renderOpts, tone, 3 * s);
      drawPhotoSlot(ctx, slots[(i + 1) % n] || slots[i], i, pad + fw + colGap, y, fw, fh, renderOpts, tone, 3 * s);
    }
    ctx.fillStyle = tone.ink; ctx.font = `700 ${11 * s}px "Inter Tight", sans-serif`;
    ctx.fillText(cap.toUpperCase(), W * 0.25 + pad * 0.15, H - pad - 18 * s);
    ctx.fillText(cap.toUpperCase(), W * 0.75 - pad * 0.15, H - pad - 18 * s);
    ctx.fillStyle = tone.muted; ctx.font = `400 ${8.5 * s}px "Space Mono", monospace`;
    ctx.fillText(dateStr, W * 0.25 + pad * 0.15, H - pad - 4 * s);
    ctx.fillText(dateStr, W * 0.75 - pad * 0.15, H - pad - 4 * s);
    return H;
  }

  // Standard single-column strip geometry tuned per template
  const isFilm = t.id === 'film35';
  const isSide = t.id === 'sidetext';
  const padX = isFilm ? 34 * s : (t.id === 'airmail' ? 26 * s : 22 * s);
  const padTop = t.id === 'ticket' ? 68 * s : t.id === 'pixel' ? 60 * s : t.id === 'diner' ? 40 * s : t.id === 'gallery' ? 24 * s : 32 * s;
  const gap = t.id === 'gallery' ? 10 * s : t.id === 'player' || t.id === 'airmail' ? 16 * s : 12 * s;
  const photoW = isSide ? (W - padX * 2 - 22 * s) : (W - padX * 2);
  const photoH = Math.round(photoW * 0.76);
  const footerH = t.id === 'editorial' ? 92 * s
    : t.id === 'ticket' ? 112 * s
    : t.id === 'player' ? 118 * s
    : t.id === 'airmail' ? 88 * s
    : t.id === 'diner' ? 88 * s
    : t.id === 'pixel' ? 64 * s
    : t.id === 'sticker' ? 66 * s
    : 64 * s;
  const H = padTop + n * photoH + (n - 1) * gap + footerH + 18 * s;

  ctx.canvas.width = W;
  ctx.canvas.height = H;
  ctx.fillStyle = tone.bg;
  ctx.fillRect(0, 0, W, H);

  // Template background patterns BEFORE photos
  if (t.id === 'polka') {
    const step = 22 * s;
    ctx.fillStyle = tone.ink;
    ctx.globalAlpha = 0.08;
    for (let py = 12 * s; py < H; py += step) {
      for (let px = ((Math.round(py / step) % 2) ? 11 * s : 0); px < W; px += step) {
        ctx.beginPath(); ctx.arc(px, py, 2.2 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  if (t.id === 'airmail') {
    // Diagonal airmail border stripes
    ctx.save();
    ctx.lineWidth = 10 * s;
    const band = 12 * s;
    for (let i = -H; i < W + H; i += 28 * s) {
      ctx.fillStyle = (Math.floor(i / (28 * s)) % 2 === 0) ? tone.accent : 'rgba(255,255,255,0.72)';
      ctx.fillRect(i, 0, 14 * s, band);
      ctx.fillRect(i, H - band, 14 * s, band);
    }
    ctx.strokeStyle = tone.accent;
    ctx.lineWidth = 1.6 * s;
    ctx.strokeRect(14 * s, 16 * s, W - 28 * s, H - 32 * s);
    ctx.restore();
  }

  if (t.id === 'diner') {
    const sq = 10 * s;
    drawCheckerBand(ctx, 0, 0, W, sq * 2, sq, tone.ink, tone.bg);
    drawCheckerBand(ctx, 0, H - sq * 2, W, sq * 2, sq, tone.ink, tone.bg);
    ctx.strokeStyle = tone.accent;
    ctx.lineWidth = 1.5 * s;
    ctx.strokeRect(12 * s, sq * 2 + 8 * s, W - 24 * s, H - sq * 4 - 16 * s);
  }

  if (t.id === 'film35') {
    // Film sprocket holes left & right
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    const holeW = 14 * s, holeH = 20 * s, step = 38 * s;
    for (let hy = 18 * s; hy < H - 18 * s; hy += step) {
      roundRectPath(ctx, 9 * s, hy, holeW, holeH, 4 * s); ctx.fill();
      roundRectPath(ctx, W - 9 * s - holeW, hy, holeW, holeH, 4 * s); ctx.fill();
    }
    ctx.fillStyle = tone.accent;
    ctx.font = `700 ${9 * s}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(`SNAP 400 · ${cap.toUpperCase()}`, W / 2, 19 * s);
  }

  if (t.id === 'ticket') {
    ctx.strokeStyle = tone.accent;
    ctx.lineWidth = 2 * s;
    ctx.strokeRect(12 * s, 12 * s, W - 24 * s, H - 24 * s);
    ctx.lineWidth = 1 * s;
    ctx.strokeRect(16 * s, 16 * s, W - 32 * s, H - 32 * s);
    ctx.fillStyle = tone.ink;
    ctx.textAlign = 'center';
    ctx.font = `700 ${17 * s}px "Space Mono", monospace`;
    ctx.fillText('THEATER TICKET', W / 2, 42 * s);
    ctx.font = `400 ${9 * s}px "Space Mono", monospace`;
    ctx.fillStyle = tone.muted;
    ctx.fillText(`${cap.toUpperCase()}  ·  ★ ★ ★`, W / 2, 57 * s);
  }

  if (t.id === 'pixel') {
    // Pixel border + retro clouds
    ctx.fillStyle = tone.accent;
    const p = 6 * s;
    for (let px = 0; px < W; px += p * 2) {
      ctx.fillRect(px, 0, p, p);
      ctx.fillRect(px, H - p, p, p);
    }
    ctx.fillStyle = tone.ink;
    ctx.textAlign = 'center';
    ctx.font = `700 ${16 * s}px "Space Mono", monospace`;
    ctx.fillText('■ SNAP BOOTH ■', W / 2, 34 * s);
    ctx.fillStyle = tone.accent;
    ctx.font = `700 ${9.5 * s}px "Space Mono", monospace`;
    ctx.fillText('PLAYER 01  ·  LV.99', W / 2, 49 * s);
  }

  // Draw photos
  const radius = t.id === 'polka' ? 12 * s : t.id === 'sticker' ? 8 * s : 0;
  for (let i = 0; i < n; i++) {
    const fy = padTop + i * (photoH + gap);
    const fx = padX;
    if (t.id === 'player' || t.id === 'airmail') {
      drawStampBorder(ctx, fx, fy, photoW, photoH, s, tone.accent);
    }
    drawPhotoSlot(ctx, slots[i], i, fx, fy, photoW, photoH, renderOpts, tone, radius);

    if (t.id === 'gallery') {
      // Corner + crop marks
      ctx.strokeStyle = tone.muted;
      ctx.lineWidth = 1.2 * s;
      const cm = 5 * s;
      [[fx, fy], [fx + photoW, fy], [fx, fy + photoH], [fx + photoW, fy + photoH]].forEach(([cx, cy]) => {
        ctx.beginPath(); ctx.moveTo(cx - cm, cy); ctx.lineTo(cx + cm, cy); ctx.moveTo(cx, cy - cm); ctx.lineTo(cx, cy + cm); ctx.stroke();
      });
    } else if (t.id === 'pixel') {
      ctx.strokeStyle = tone.ink;
      ctx.lineWidth = 3 * s;
      ctx.strokeRect(fx, fy, photoW, photoH);
    } else if (t.id !== 'player' && t.id !== 'airmail') {
      ctx.strokeStyle = tone.ink;
      ctx.globalAlpha = t.id === 'film35' ? 0.35 : 0.85;
      ctx.lineWidth = (t.id === 'editorial' ? 2 : 1.4) * s;
      if (radius > 0) { roundRectPath(ctx, fx, fy, photoW, photoH, radius); ctx.stroke(); }
      else ctx.strokeRect(fx, fy, photoW, photoH);
      ctx.globalAlpha = 1;
    }

    if (t.id === 'film35') {
      ctx.fillStyle = tone.accent;
      ctx.font = `700 ${9 * s}px "Space Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(`0${i + 1}A`, fx + 6 * s, fy + photoH - 6 * s);
      ctx.textAlign = 'right';
      ctx.fillText('▶', fx + photoW - 6 * s, fy + photoH - 6 * s);
    }
  }

  // Template-specific stickers & side text
  if (t.id === 'sticker') {
    drawSparkle(ctx, padX + 4 * s, padTop + 8 * s, 11 * s, tone.accent);
    drawSparkle(ctx, W - padX - 6 * s, padTop + photoH + gap * 0.5, 9 * s, '#FFD15C');
    drawPill(ctx, W - padX - 30 * s, padTop + 2 * photoH + gap, 'so cute', tone.accent, '#FFFFFF', s, 9);
    drawHeart(ctx, padX + 8 * s, padTop + photoH + 6 * s, 13 * s, '#FF5C8A');
  }

  if (t.id === 'sidetext') {
    ctx.save();
    ctx.translate(W - 14 * s, padTop + n * (photoH + gap) - 16 * s);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = tone.ink;
    ctx.textAlign = 'left';
    ctx.font = `700 ${11 * s}px "Inter Tight", sans-serif`;
    ctx.fillText(`${cap.toUpperCase()}  ·  ${dateStr}`, 0, 0);
    ctx.restore();
  }

  // Ticket side notches
  if (t.id === 'ticket') {
    ctx.fillStyle = '#080808';
    const ny = H - footerH - 4 * s;
    ctx.beginPath(); ctx.arc(0, ny, 10 * s, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W, ny, 10 * s, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    ctx.strokeStyle = tone.accent;
    ctx.setLineDash([5 * s, 4 * s]);
    ctx.beginPath(); ctx.moveTo(14 * s, ny); ctx.lineTo(W - 14 * s, ny); ctx.stroke();
    ctx.setLineDash([]);
  }

  // Footers per template
  const fyStart = H - footerH - 12 * s;
  ctx.textAlign = 'center';

  if (t.id === 'editorial') {
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${9 * s}px "Space Mono", monospace`;
    ctx.fillText('@SNAPBOOTH.STUDIO', W / 2, fyStart + 16 * s);
    ctx.fillStyle = tone.ink;
    ctx.font = `700 ${34 * s}px Georgia, serif`;
    ctx.fillText(cap.toUpperCase().slice(0, 14), W / 2, fyStart + 52 * s);
    drawSparkle(ctx, 40 * s, fyStart + 38 * s, 9 * s, tone.ink);
    drawSparkle(ctx, W - 40 * s, fyStart + 44 * s, 7 * s, tone.ink);
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${9 * s}px "Space Mono", monospace`;
    ctx.fillText(dateStr, W / 2, fyStart + 72 * s);
  } else if (t.id === 'player') {
    ctx.fillStyle = tone.ink;
    ctx.font = `${28 * s}px "Great Vibes", Georgia, serif`;
    ctx.fillText(cap, W / 2, fyStart + 28 * s);
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${9 * s}px "Space Mono", monospace`;
    ctx.fillText(dateStr, W / 2, fyStart + 44 * s);
    // Audio waveform bars
    const bars = 26;
    const bw = 3 * s;
    const gapB = 4 * s;
    const totalBW = bars * (bw + gapB);
    const sx = (W - totalBW) / 2;
    for (let i = 0; i < bars; i++) {
      const amp = (0.35 + Math.abs(Math.sin(i * 0.72 + 1.1)) * 0.65) * 16 * s;
      ctx.fillStyle = i < 15 ? tone.accent : tone.muted;
      ctx.fillRect(sx + i * (bw + gapB), fyStart + 62 * s - amp / 2, bw, amp);
    }
    // Progress bar + controls
    ctx.fillStyle = tone.muted;
    ctx.fillRect(padX, fyStart + 82 * s, W - padX * 2, 2.2 * s);
    ctx.fillStyle = tone.accent;
    ctx.fillRect(padX, fyStart + 82 * s, (W - padX * 2) * 0.58, 2.2 * s);
    ctx.beginPath(); ctx.arc(padX + (W - padX * 2) * 0.58, fyStart + 83 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tone.ink;
    ctx.font = `700 ${13 * s}px "Inter Tight", sans-serif`;
    ctx.fillText('⏮     ⏸     ⏭', W / 2, fyStart + 104 * s);
  } else if (t.id === 'ticket') {
    ctx.strokeStyle = tone.accent;
    ctx.lineWidth = 1.2 * s;
    const bw = (W - padX * 2) / 4;
    const labels = [['DATE', dateStr.slice(0, 6)], ['TIME', '21:00'], ['ROW', '04'], ['SEAT', `0${n}`]];
    labels.forEach(([k, v], i) => {
      const bx = padX + i * bw;
      ctx.strokeRect(bx, fyStart + 10 * s, bw, 32 * s);
      ctx.fillStyle = tone.muted;
      ctx.font = `700 ${7.5 * s}px "Space Mono", monospace`;
      ctx.fillText(k, bx + bw / 2, fyStart + 21 * s);
      ctx.fillStyle = tone.ink;
      ctx.font = `700 ${10 * s}px "Space Mono", monospace`;
      ctx.fillText(v, bx + bw / 2, fyStart + 35 * s);
    });
    drawBarcode(ctx, padX + 18 * s, fyStart + 52 * s, W - padX * 2 - 36 * s, 32 * s, tone.accent);
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${8.5 * s}px "Space Mono", monospace`;
    ctx.fillText(`NO. SB-2026-0${n}4`, W / 2, fyStart + 98 * s);
  } else if (t.id === 'airmail') {
    drawHeart(ctx, padX + 14 * s, fyStart + 28 * s, 16 * s, tone.accent);
    ctx.fillStyle = tone.ink;
    ctx.font = `${30 * s}px "Great Vibes", Georgia, serif`;
    ctx.fillText(cap, W / 2, fyStart + 36 * s);
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${9.5 * s}px "Space Mono", monospace`;
    ctx.fillText(`xoxo · snap booth · ${dateStr}`, W / 2, fyStart + 58 * s);
  } else if (t.id === 'diner') {
    ctx.fillStyle = tone.ink;
    ctx.font = `${30 * s}px "Great Vibes", Georgia, serif`;
    ctx.fillText(cap, W / 2, fyStart + 34 * s);
    ctx.fillStyle = tone.muted;
    ctx.font = `700 ${9 * s}px "Space Mono", monospace`;
    ctx.fillText(`BOOTH STRIP  ·  ${dateStr}`, W / 2, fyStart + 54 * s);
  } else if (t.id === 'sticker') {
    drawPill(ctx, W / 2, fyStart + 26 * s, cap.toUpperCase(), tone.accent, '#FFFFFF', s, 11);
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${9 * s}px "Space Mono", monospace`;
    ctx.fillText(dateStr, W / 2, fyStart + 50 * s);
  } else if (t.id === 'pixel') {
    ctx.fillStyle = tone.accent;
    ctx.fillRect(padX, fyStart + 12 * s, W - padX * 2, 26 * s);
    ctx.fillStyle = tone.bg;
    ctx.font = `700 ${11 * s}px "Space Mono", monospace`;
    ctx.fillText(`◀  ${cap.toUpperCase()}  ·  MENU  ▶`, W / 2, fyStart + 29 * s);
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${8.5 * s}px "Space Mono", monospace`;
    ctx.fillText(dateStr, W / 2, fyStart + 50 * s);
  } else if (t.id === 'polka') {
    ctx.fillStyle = tone.ink;
    ctx.font = `italic 700 ${24 * s}px Georgia, serif`;
    ctx.fillText(cap, W / 2, fyStart + 28 * s);
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${9 * s}px "Space Mono", monospace`;
    ctx.fillText(dateStr, W / 2, fyStart + 46 * s);
  } else if (t.id === 'film35') {
    ctx.fillStyle = tone.accent;
    ctx.font = `700 ${11 * s}px "Space Mono", monospace`;
    ctx.fillText(`REC ●  ${dateStr}`, W / 2, fyStart + 26 * s);
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${8.5 * s}px "Space Mono", monospace`;
    ctx.fillText('SNAP BOOTH 35MM · COLOR NEGATIVE', W / 2, fyStart + 44 * s);
  } else {
    ctx.fillStyle = tone.ink;
    ctx.font = `600 ${11.5 * s}px "Inter Tight", sans-serif`;
    ctx.fillText(cap.toUpperCase(), W / 2, fyStart + 26 * s);
    ctx.fillStyle = tone.muted;
    ctx.font = `400 ${9 * s}px "Space Mono", monospace`;
    ctx.fillText(dateStr, W / 2, fyStart + 44 * s);
  }

  return H;
}
