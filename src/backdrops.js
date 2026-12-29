// Snap Booth — Original Studio Backdrops & Client-Side Person Segmentation

export const BACKDROPS = [
  { id: 'none', nameID: 'Asli', nameEN: 'Original' },
  { id: 'red-curtain', nameID: 'Tirai Merah', nameEN: 'Red Curtain' },
  { id: 'noir-curtain', nameID: 'Tirai Noir', nameEN: 'Noir Curtain' },
  { id: 'yearbook-blue', nameID: 'Yearbook Biru', nameEN: 'Yearbook Blue' },
  { id: 'yearbook-tan', nameID: 'Yearbook Tan', nameEN: 'Yearbook Tan' },
  { id: 'studio-gray', nameID: 'Studio Abu', nameEN: 'Studio Gray' },
  { id: 'sky-mist', nameID: 'Kabut Langit', nameEN: 'Sky Mist' },
  { id: 'satin-pink', nameID: 'Satin Pink', nameEN: 'Satin Pink' },
  { id: 'satin-lilac', nameID: 'Satin Lilac', nameEN: 'Satin Lilac' },
  { id: 'burgundy-polka', nameID: 'Polka Marun', nameEN: 'Burgundy Polka' },
  { id: 'slate-polka', nameID: 'Polka Slate', nameEN: 'Slate Polka' },
  { id: 'mocha-polka', nameID: 'Polka Moka', nameEN: 'Mocha Polka' },
  { id: 'stars-night', nameID: 'Bintang Malam', nameEN: 'Starry Night' },
  { id: 'pastel-aura', nameID: 'Aura Pastel', nameEN: 'Pastel Aura' },
];

// Deterministic pseudo-random helper so canvas patterns don't flicker between renders
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawPleatedCurtain(ctx, x, y, w, h, colors) {
  const folds = 9;
  const fw = w / folds;
  for (let i = 0; i < folds; i++) {
    const fx = x + i * fw;
    const g = ctx.createLinearGradient(fx, y, fx + fw, y);
    g.addColorStop(0, colors[0]);
    g.addColorStop(0.28, colors[1]);
    g.addColorStop(0.55, colors[2]);
    g.addColorStop(0.82, colors[1]);
    g.addColorStop(1, colors[0]);
    ctx.fillStyle = g;
    ctx.fillRect(fx - 0.5, y, fw + 1, h);
  }
  const vig = ctx.createLinearGradient(x, y, x, y + h);
  vig.addColorStop(0, 'rgba(0,0,0,0.42)');
  vig.addColorStop(0.38, 'rgba(255,255,255,0.06)');
  vig.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(x, y, w, h);
}

function drawMottledYearbook(ctx, x, y, w, h, base, clouds, seed) {
  const baseGrad = ctx.createRadialGradient(x + w * 0.5, y + h * 0.36, w * 0.05, x + w * 0.5, y + h * 0.48, Math.max(w, h) * 0.78);
  baseGrad.addColorStop(0, base[0]);
  baseGrad.addColorStop(0.6, base[1]);
  baseGrad.addColorStop(1, base[2]);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(x, y, w, h);

  const rand = rng(seed);
  for (let i = 0; i < 24; i++) {
    const cx = x + rand() * w;
    const cy = y + rand() * h;
    const r = (0.14 + rand() * 0.24) * Math.max(w, h);
    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    const col = clouds[i % clouds.length];
    cg.addColorStop(0, col);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle canvas texture grain
  ctx.fillStyle = 'rgba(255,255,255,0.028)';
  for (let i = 0; i < 90; i++) {
    ctx.fillRect(x + rand() * w, y + rand() * h, 2, 2);
  }
}

function drawSatinDrape(ctx, x, y, w, h, c0, c1, c2, hi) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, c0);
  g.addColorStop(0.5, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  // Soft curved specular sheen bands like folded satin fabric
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let i = 0; i < 5; i++) {
    const sx = x - w * 0.1 + i * (w * 0.28);
    const sg = ctx.createLinearGradient(sx, y, sx + w * 0.26, y + h * 0.5);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.48, hi);
    sg.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.bezierCurveTo(sx + w * 0.16, y + h * 0.35, sx - w * 0.08, y + h * 0.7, sx + w * 0.22, y + h);
    ctx.lineTo(sx + w * 0.42, y + h);
    ctx.bezierCurveTo(sx + w * 0.18, y + h * 0.65, sx + w * 0.38, y + h * 0.32, sx + w * 0.2, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawPolka(ctx, x, y, w, h, bg0, bg1, dotColor) {
  const g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.35, w * 0.08, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.75);
  g.addColorStop(0, bg0);
  g.addColorStop(1, bg1);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  const step = Math.max(18, Math.round(w * 0.12));
  const r = Math.max(2.2, step * 0.16);
  ctx.fillStyle = dotColor;
  let row = 0;
  for (let py = y + step * 0.5; py < y + h + step; py += step * 0.85) {
    const offset = row % 2 === 0 ? 0 : step * 0.5;
    for (let px = x + offset; px < x + w + step; px += step) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    row++;
  }
}

function drawSparkleStar(ctx, cx, cy, outerR, color) {
  const innerR = outerR * 0.26;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  ctx.lineTo(cx + innerR, cy - innerR);
  ctx.lineTo(cx + outerR, cy);
  ctx.lineTo(cx + innerR, cy + innerR);
  ctx.lineTo(cx, cy + outerR);
  ctx.lineTo(cx - innerR, cy + innerR);
  ctx.lineTo(cx - outerR, cy);
  ctx.lineTo(cx - innerR, cy - innerR);
  ctx.closePath();
  ctx.fill();
}

export function drawStudioBackdrop(ctx, x, y, w, h, id) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  switch (id) {
    case 'red-curtain':
      drawPleatedCurtain(ctx, x, y, w, h, ['#2D0608', '#7B161B', '#A92429']);
      break;
    case 'noir-curtain':
      drawPleatedCurtain(ctx, x, y, w, h, ['#070707', '#1C1C1C', '#343434']);
      break;
    case 'yearbook-blue':
      drawMottledYearbook(ctx, x, y, w, h, ['#5C85B5', '#2F527B', '#182C45'], ['rgba(165,204,242,0.28)', 'rgba(20,40,68,0.34)', 'rgba(92,138,186,0.22)'], 42);
      break;
    case 'yearbook-tan':
      drawMottledYearbook(ctx, x, y, w, h, ['#A98462', '#70513A', '#3B281B'], ['rgba(232,199,165,0.28)', 'rgba(54,36,24,0.32)', 'rgba(166,120,86,0.22)'], 77);
      break;
    case 'studio-gray': {
      const g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.36, w * 0.04, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.78);
      g.addColorStop(0, '#B8B8B8');
      g.addColorStop(0.55, '#767676');
      g.addColorStop(1, '#3D3D3D');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      break;
    }
    case 'sky-mist': {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, '#B8D8F0');
      g.addColorStop(0.55, '#DCECF8');
      g.addColorStop(1, '#F6FAFD');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      const rand = rng(19);
      for (let i = 0; i < 6; i++) {
        const cx = x + rand() * w;
        const cy = y + h * (0.2 + rand() * 0.65);
        const r = w * (0.25 + rand() * 0.25);
        const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        cg.addColorStop(0, 'rgba(255,255,255,0.62)');
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'satin-pink':
      drawSatinDrape(ctx, x, y, w, h, '#E6A7BC', '#F5CCD9', '#C9839C', 'rgba(255,244,248,0.48)');
      break;
    case 'satin-lilac':
      drawSatinDrape(ctx, x, y, w, h, '#B2A0D4', '#D7CCEC', '#8D79B5', 'rgba(248,244,255,0.48)');
      break;
    case 'burgundy-polka':
      drawPolka(ctx, x, y, w, h, '#691D2A', '#3B0E17', 'rgba(250,234,218,0.36)');
      break;
    case 'slate-polka':
      drawPolka(ctx, x, y, w, h, '#4D627A', '#2B3A4A', 'rgba(242,247,252,0.4)');
      break;
    case 'mocha-polka':
      drawPolka(ctx, x, y, w, h, '#755342', '#473025', 'rgba(247,232,208,0.38)');
      break;
    case 'stars-night': {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, '#090D1C');
      g.addColorStop(0.55, '#131D38');
      g.addColorStop(1, '#232F54');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      const rand = rng(108);
      for (let i = 0; i < 10; i++) {
        const bx = x + rand() * w;
        const by = y + rand() * h;
        const br = w * (0.04 + rand() * 0.08);
        const bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        bg.addColorStop(0, 'rgba(255,244,200,0.22)');
        bg.addColorStop(1, 'rgba(255,244,200,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 22; i++) {
        const sx = x + rand() * w;
        const sy = y + rand() * h;
        const sr = (0.015 + rand() * 0.025) * w;
        if (i % 4 === 0) drawSparkleStar(ctx, sx, sy, sr * 1.4, 'rgba(255,248,220,0.92)');
        else {
          ctx.fillStyle = 'rgba(255,250,235,0.75)';
          ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.1, sr * 0.5), 0, Math.PI * 2); ctx.fill();
        }
      }
      break;
    }
    case 'pastel-aura': {
      ctx.fillStyle = '#F7EAF2';
      ctx.fillRect(x, y, w, h);
      const blobs = [
        [0.2, 0.25, '#FFBFD6', 0.6],
        [0.82, 0.28, '#C9C2FF', 0.62],
        [0.5, 0.85, '#FFD9B8', 0.65],
        [0.45, 0.42, '#FFFFFF', 0.42],
      ];
      blobs.forEach(([px, py, col, rs]) => {
        const cx = x + w * px;
        const cy = y + h * py;
        const r = Math.max(w, h) * rs;
        const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        bg.addColorStop(0, col);
        bg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
      const rand = rng(202);
      for (let i = 0; i < 8; i++) {
        drawSparkleStar(ctx, x + rand() * w, y + rand() * h, Math.max(4, w * 0.03), 'rgba(255,255,255,0.85)');
      }
      break;
    }
    default:
      ctx.fillStyle = '#181818';
      ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

// ============================================================ DEMO SUBJECT LAYER
// Draws crisp illustrated studio figures with an optional transparent background
// so backdrop switching works instantaneously on Demo poses & Landing showcases.
export function drawDemoSubjectLayer(ctx, w, h, seed = 0, transparentBg = false) {
  ctx.save();
  if (transparentBg) {
    ctx.clearRect(0, 0, w, h);
  } else {
    drawStudioBackdrop(ctx, 0, 0, w, h, ['noir-curtain', 'red-curtain', 'yearbook-blue', 'studio-gray'][seed % 4]);
  }

  const skinSets = ['#F1C9A9', '#E6B792', '#F5D4B8', '#DDA87E'];
  const outfitSets = [
    ['#EAEAEA', '#1A1A1A', '#261C17', '#1C1412'],
    ['#1F1F1F', '#D8C7B8', '#332018', '#1A1210'],
    ['#324A6B', '#F2E7DC', '#261B16', '#3A2319'],
    ['#8C2D3D', '#EDEDED', '#1B1412', '#2E1F18'],
  ];
  const o = outfitSets[seed % outfitSets.length];
  const skin = skinSets[seed % skinSets.length];
  const skin2 = skinSets[(seed + 1) % skinSets.length];

  const drawFigure = (cx, baseY, sc, shirt, hair, sk, expr, sideArm) => {
    ctx.save();
    // Shoulders & torso
    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + h * 0.25 * sc, w * 0.165 * sc, h * 0.36 * sc, 0, Math.PI, 0, false);
    ctx.lineTo(cx + w * 0.165 * sc, h + 10);
    ctx.lineTo(cx - w * 0.165 * sc, h + 10);
    ctx.closePath();
    ctx.fill();

    // Subtle collar line
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = Math.max(1.5, w * 0.006);
    ctx.beginPath();
    ctx.arc(cx, baseY - h * 0.02 * sc, w * 0.048 * sc, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Neck
    ctx.fillStyle = sk;
    ctx.fillRect(cx - w * 0.028 * sc, baseY - h * 0.08 * sc, w * 0.056 * sc, h * 0.09 * sc);

    // Optional playful raised arm/hand
    if (sideArm) {
      ctx.strokeStyle = shirt;
      ctx.lineWidth = w * 0.058 * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + sideArm * w * 0.11 * sc, baseY + h * 0.05 * sc);
      ctx.lineTo(cx + sideArm * w * 0.19 * sc, baseY - h * 0.12 * sc);
      ctx.stroke();
      ctx.fillStyle = sk;
      ctx.beginPath();
      ctx.arc(cx + sideArm * w * 0.195 * sc, baseY - h * 0.145 * sc, w * 0.032 * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    // Back hair volume
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - h * 0.21 * sc, w * 0.105 * sc, h * 0.145 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = sk;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - h * 0.21 * sc, w * 0.088 * sc, h * 0.122 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Front bangs / hair top
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - h * 0.295 * sc, w * 0.092 * sc, h * 0.068 * sc, 0, Math.PI * 0.96, Math.PI * 2.04);
    ctx.fill();

    // Subtle rosy cheeks
    ctx.fillStyle = 'rgba(220,120,115,0.22)';
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.045 * sc, baseY - h * 0.18 * sc, w * 0.018 * sc, h * 0.014 * sc, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + w * 0.045 * sc, baseY - h * 0.18 * sc, w * 0.018 * sc, h * 0.014 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#1B1615';
    const eyeY = baseY - h * 0.205 * sc;
    const eyeDx = w * 0.032 * sc;
    const eyeR = Math.max(1.8, w * 0.009 * sc);
    ctx.beginPath();
    ctx.arc(cx - eyeDx, eyeY, eyeR, 0, Math.PI * 2);
    if (expr === 2) {
      ctx.strokeStyle = '#1B1615';
      ctx.lineWidth = Math.max(1.5, w * 0.006 * sc);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + eyeDx, eyeY + eyeR * 0.4, eyeR * 1.4, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      ctx.arc(cx + eyeDx, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Smile
    ctx.strokeStyle = '#6E3B33';
    ctx.lineWidth = Math.max(1.5, w * 0.0055 * sc);
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (expr === 1) {
      ctx.arc(cx, baseY - h * 0.155 * sc, w * 0.022 * sc, 0.12 * Math.PI, 0.88 * Math.PI);
    } else {
      ctx.arc(cx, baseY - h * 0.16 * sc, w * 0.018 * sc, 0.15 * Math.PI, 0.85 * Math.PI);
    }
    ctx.stroke();
    ctx.restore();
  };

  const pose = seed % 3;
  if (pose === 0) {
    drawFigure(w * 0.35, h * 0.72, 1.0, o[0], o[2], skin, 0, 0);
    drawFigure(w * 0.65, h * 0.74, 0.96, o[1], o[3], skin2, 2, 1);
  } else if (pose === 1) {
    drawFigure(w * 0.5, h * 0.71, 1.08, o[0], o[2], skin, 1, -1);
  } else {
    drawFigure(w * 0.34, h * 0.73, 0.96, o[1], o[3], skin2, 1, -1);
    drawFigure(w * 0.66, h * 0.72, 1.02, o[0], o[2], skin, 0, 0);
  }

  ctx.restore();
}

// ============================================================ CLIENT-SIDE PERSON SEGMENTATION
// Lazily loads MediaPipe Selfie Multiclass Segmenter (hair + face + body/hands/fingers + clothes + accessories)
// with fallback to standard selfie_segmenter, 3x3 morphological closing to prevent finger/gap leaks,
// and full-resolution alpha-matte compositing so subject stays razor-sharp.
let segmenterPromise = null;

async function loadSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const mod = await import(/* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14');
      const vision = await mod.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );
      try {
        return await mod.ImageSegmenter.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float16/latest/selfie_multiclass_256x256.tflite',
          },
          outputCategoryMask: false,
          outputConfidenceMasks: true,
          runningMode: 'IMAGE',
        });
      } catch (e) {
        return await mod.ImageSegmenter.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite',
          },
          outputCategoryMask: false,
          outputConfidenceMasks: true,
          runningMode: 'IMAGE',
        });
      }
    })();
  }
  return segmenterPromise;
}

// Fast 1-pass 3x3 morphological closing (dilate -> erode) to heal tiny holes on fingers/hands
function closeMaskGaps(src, w, h) {
  const dilated = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - 1);
    const y1 = Math.min(h - 1, y + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - 1);
      const x1 = Math.min(w - 1, x + 1);
      let mx = 0;
      for (let yy = y0; yy <= y1; yy++) {
        const row = yy * w;
        for (let xx = x0; xx <= x1; xx++) {
          const v = src[row + xx];
          if (v > mx) mx = v;
        }
      }
      dilated[y * w + x] = mx;
    }
  }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - 1);
    const y1 = Math.min(h - 1, y + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - 1);
      const x1 = Math.min(w - 1, x + 1);
      let mn = 1;
      for (let yy = y0; yy <= y1; yy++) {
        const row = yy * w;
        for (let xx = x0; xx <= x1; xx++) {
          const v = dilated[row + xx];
          if (v < mn) mn = v;
        }
      }
      const idx = y * w + x;
      // Blend 0.35 closed + 0.65 original to bridge micro-holes without bloating silhouette
      out[idx] = src[idx] * 0.65 + mn * 0.35;
    }
  }
  return out;
}

function buildSoftFallbackMask(src) {
  const sw = src.width || src.naturalWidth || 640;
  const sh = src.height || src.naturalHeight || 480;
  const cv = document.createElement('canvas');
  cv.width = sw; cv.height = sh;
  const ctx = cv.getContext('2d');
  ctx.drawImage(src, 0, 0, sw, sh);
  ctx.globalCompositeOperation = 'destination-in';
  const g = ctx.createRadialGradient(sw * 0.5, sh * 0.52, Math.min(sw, sh) * 0.24, sw * 0.5, sh * 0.56, Math.max(sw, sh) * 0.5);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.92)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, sw, sh);
  ctx.globalCompositeOperation = 'source-over';
  return cv;
}

export async function getSegmentedForeground(slot, onStatus) {
  if (!slot) return null;
  if (slot.fg) return slot.fg;
  if (!slot.src) return null;

  let result = null;
  try {
    if (onStatus) onStatus('loading');
    const seg = await loadSegmenter();
    const sw = slot.src.width || slot.src.naturalWidth || 640;
    const sh = slot.src.height || slot.src.naturalHeight || 480;

    // Analyze mask on a fast 512px canvas while compositing back onto FULL native resolution
    const maxDim = 512;
    const sc = Math.min(1, maxDim / Math.max(sw, sh));
    const tw = Math.max(1, Math.round(sw * sc));
    const th = Math.max(1, Math.round(sh * sc));

    const work = document.createElement('canvas');
    work.width = tw; work.height = th;
    const wctx = work.getContext('2d');
    wctx.imageSmoothingEnabled = true;
    wctx.imageSmoothingQuality = 'high';
    wctx.drawImage(slot.src, 0, 0, tw, th);

    result = seg.segment(work);
    const masks = result?.confidenceMasks;
    if (!masks || !masks.length) {
      slot.fg = buildSoftFallbackMask(slot.src);
      return slot.fg;
    }

    // Multiclass model outputs 6 masks where index 0 = background;
    // 1 - background preserves hair, face, body, hands/fingers, clothes & accessories together.
    const raw = new Float32Array(tw * th);
    if (masks.length > 2) {
      const bg = masks[0].getAsFloat32Array();
      for (let i = 0; i < raw.length; i++) raw[i] = Math.max(0, Math.min(1, 1 - bg[i]));
    } else {
      const fg = masks[masks.length - 1].getAsFloat32Array();
      raw.set(fg);
    }

    const smoothed = closeMaskGaps(raw, tw, th);

    // Draw alpha matte onto small mask canvas
    const maskCv = document.createElement('canvas');
    maskCv.width = tw; maskCv.height = th;
    const mctx = maskCv.getContext('2d');
    const maskImg = mctx.createImageData(tw, th);
    const mpx = maskImg.data;
    for (let i = 0; i < smoothed.length; i++) {
      // Finger-preserving gentle alpha ramp
      const alpha = Math.max(0, Math.min(1, (smoothed[i] - 0.18) / 0.34));
      const a = Math.round(alpha * 255);
      const o = i * 4;
      mpx[o] = 255;
      mpx[o + 1] = 255;
      mpx[o + 2] = 255;
      mpx[o + 3] = a;
    }
    mctx.putImageData(maskImg, 0, 0);

    // Upscale feathered alpha matte to FULL native source resolution
    const alphaCv = document.createElement('canvas');
    alphaCv.width = sw; alphaCv.height = sh;
    const actx = alphaCv.getContext('2d');
    actx.imageSmoothingEnabled = true;
    actx.imageSmoothingQuality = 'high';
    try { actx.filter = 'blur(1.4px)'; } catch (e) {}
    actx.drawImage(maskCv, 0, 0, sw, sh);
    try { actx.filter = 'none'; } catch (e) {}

    // Composite full-resolution original photo with feathered alpha matte
    const out = document.createElement('canvas');
    out.width = sw; out.height = sh;
    const octx = out.getContext('2d');
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(slot.src, 0, 0, sw, sh);
    octx.globalCompositeOperation = 'destination-in';
    octx.drawImage(alphaCv, 0, 0, sw, sh);
    octx.globalCompositeOperation = 'source-over';

    slot.fg = out;
    return slot.fg;
  } catch (e) {
    slot.fg = buildSoftFallbackMask(slot.src);
    if (onStatus) onStatus('fallback');
    return slot.fg;
  } finally {
    try { result?.close?.(); } catch (e) {}
  }
}
