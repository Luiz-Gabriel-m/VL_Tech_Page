/* ==========================================================================
   VL TECH — 3D FRAMED AGENCY BRAND PLAQUE (Three.js PBR Studio Piece)
   - Thick black textured wood/anodized gallery frame with beveled mitered edges
   - Recessed museum matte passe-partout with bevel-cut windows
   - Left Display: Minimalist high-tech VL Tech architectural & server schematic
   - Right Top Plaque: Brushed metal plaque with "Created by" + fluid handwritten
     "VL Tech" script signature (with live ink-stroke replay animation)
   - Right Bottom Plaque: Brushed metal plaque with laser-etched "VL Tech" wordmark
   - Physical museum glass pane with Fresnel reflection + studio PMREM lighting
   ========================================================================== */

const THREE = window.THREE;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ==========================================================================
   1. PROCEDURAL STUDIO ENVIRONMENT (PMREM FOR REALISTIC METAL & GLASS)
   ========================================================================== */
function createStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0c10);

  const planeGeo = new THREE.PlaneGeometry(1, 1);
  const addSoftbox = (hex, intensity, pos, scale, rot) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(hex).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(planeGeo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    if (rot) mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  // Overhead museum gallery strip light
  addSoftbox(0xffffff, 3.2, [0, 6.2, 3.5], [10, 3.4, 1], [Math.PI / 2.6, 0, 0]);
  // Diagonal key softbox (creates sweeping specular reflection on brushed metal)
  addSoftbox(0xf4f7ff, 2.6, [-6.8, 3.0, 5.2], [5.5, 7.2, 1], [0, Math.PI / 3.4, -0.18]);
  // Right fill strip
  addSoftbox(0xdbe6ff, 1.9, [6.8, 1.2, 4.8], [4.5, 6.4, 1], [0, -Math.PI / 3.2, 0.14]);
  // Subtle crimson VL Tech accent bounce
  addSoftbox(0xff1e26, 0.85, [4.2, -4.6, 3.4], [5.5, 2.2, 1], [-Math.PI / 2.8, 0, 0]);
  // Warm lower gallery bounce
  addSoftbox(0xffffff, 0.9, [-2.5, -5.2, 3.2], [7, 2.8, 1], [-Math.PI / 2.2, 0, 0]);

  const envRT = pmrem.fromScene(envScene, 0.035);

  planeGeo.dispose();
  envScene.traverse((obj) => {
    if (obj.material) obj.material.dispose();
  });
  pmrem.dispose();

  return envRT;
}

/* ==========================================================================
   2. PROCEDURAL PBR TEXTURES (BLACK FRAME GRAIN, MAT BOARD, BRUSHED METAL)
   ========================================================================== */
function createTexturedBlackFrameMaps() {
  const size = 512;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cColor.width = cBump.width = size;
  cColor.height = cBump.height = size;

  const ctxC = cColor.getContext('2d');
  const ctxB = cBump.getContext('2d');

  // Deep obsidian textured wood / carbon finish
  ctxC.fillStyle = '#121216';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Directional fine open-pore grain
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 18 + Math.random() * 75;
    const thick = 0.6 + Math.random() * 1.4;
    const light = Math.random() > 0.52;
    ctxC.fillStyle = light ? 'rgba(42, 43, 52, 0.36)' : 'rgba(4, 4, 6, 0.55)';
    ctxC.fillRect(x, y, len, thick);

    ctxB.fillStyle = light ? 'rgba(185, 185, 185, 0.38)' : 'rgba(48, 48, 48, 0.45)';
    ctxB.fillRect(x, y, len, thick);
  }

  // Subtle micro-stipple texture
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const s = 0.8 + Math.random() * 1.3;
    ctxB.fillStyle = Math.random() > 0.5 ? 'rgba(215,215,215,0.22)' : 'rgba(35,35,35,0.28)';
    ctxB.fillRect(x, y, s, s);
  }

  const colorMap = new THREE.CanvasTexture(cColor);
  const bumpMap = new THREE.CanvasTexture(cBump);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(3, 1);
  bumpMap.repeat.set(3, 1);

  return { colorMap, bumpMap };
}

function createMatBoardTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#111116';
  ctx.fillRect(0, 0, size, size);

  // Subtle archival cotton-paper grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const alpha = 0.02 + Math.random() * 0.045;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 1.8})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function drawBrushedMetalBase(ctx, w, h, seedShift = 0) {
  // Subtle anodized titanium-silver metallic gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#c6cbd3');
  grad.addColorStop(0.24, '#e6eaf0');
  grad.addColorStop(0.5, '#b6bcc6');
  grad.addColorStop(0.76, '#dde2e9');
  grad.addColorStop(1, '#aeb5c0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine horizontal brushed-metal hairlines (anisotropic feel)
  for (let i = 0; i < 3600; i++) {
    const y = ((i * 73.13 + seedShift * 19) % h);
    const x = ((i * 197.7 + seedShift * 43) % w);
    const len = 80 + ((i * 31) % 340);
    const bright = i % 2 === 0;
    ctx.fillStyle = bright ? 'rgba(255, 255, 255, 0.14)' : 'rgba(28, 32, 40, 0.11)';
    ctx.fillRect(x, y, len, 1.15);
  }

  // Soft edge chamfer shadow + top rim light
  const edgeGrad = ctx.createLinearGradient(0, 0, 0, h);
  edgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  edgeGrad.addColorStop(0.04, 'rgba(255, 255, 255, 0)');
  edgeGrad.addColorStop(0.95, 'rgba(0, 0, 0, 0)');
  edgeGrad.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, w, h);

  // Hairline engraved inner hairline border
  const inset = Math.round(Math.min(w, h) * 0.042);
  ctx.strokeStyle = 'rgba(20, 24, 32, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
}

function createBrushedMetalRoughnessBump() {
  const w = 1024;
  const h = 512;
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  cBump.width = cRough.width = w;
  cBump.height = cRough.height = h;

  const ctxB = cBump.getContext('2d');
  const ctxR = cRough.getContext('2d');

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, w, h);
  ctxR.fillStyle = '#4e4e4e'; // ~0.30 base metallic roughness
  ctxR.fillRect(0, 0, w, h);

  for (let i = 0; i < 3200; i++) {
    const y = Math.random() * h;
    const x = Math.random() * w;
    const len = 70 + Math.random() * 280;
    const light = Math.random() > 0.5;
    ctxB.fillStyle = light ? 'rgba(205,205,205,0.22)' : 'rgba(55,55,55,0.22)';
    ctxB.fillRect(x, y, len, 1.2);

    ctxR.fillStyle = light ? 'rgba(115,115,115,0.25)' : 'rgba(42,42,42,0.25)';
    ctxR.fillRect(x, y, len, 1.2);
  }

  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  return { bumpMap, roughnessMap };
}

/* ==========================================================================
   3. CALLIGRAPHIC HAND-WRITTEN "VL Tech" SIGNATURE ENGINE (UPPER RIGHT PLAQUE)
   ========================================================================== */
function sampleCubicBezier(p0, p1, p2, p3, steps = 42) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x =
      mt * mt * mt * p0[0] +
      3 * mt * mt * t * p1[0] +
      3 * mt * t * t * p2[0] +
      t * t * t * p3[0];
    const y =
      mt * mt * mt * p0[1] +
      3 * mt * mt * t * p1[1] +
      3 * mt * t * t * p2[1] +
      t * t * t * p3[1];
    pts.push({ x, y, t });
  }
  return pts;
}

function buildSignatureStrokes() {
  // Normalized to 1400 x 980 canvas — centered below "Created by"
  // Expressive, energetic athlete/architect calligraphy spelling "VL Tech"
  const strokes = [
    // 1. Dynamic "V" downstroke + sweeping upward flourish
    {
      color: '#101218',
      baseWidth: 16,
      segments: [
        [[188, 398], [218, 376], [244, 412], [268, 520]],
        [[268, 520], [286, 608], [302, 668], [316, 676]],
        [[316, 676], [336, 664], [398, 502], [486, 354]],
      ],
    },
    // 2. Connected calligraphic "L" loop descending & sweeping right
    {
      color: '#101218',
      baseWidth: 15,
      segments: [
        [[486, 354], [504, 324], [526, 326], [516, 366]],
        [[516, 366], [488, 476], [438, 616], [428, 660]],
        [[428, 660], [424, 682], [470, 676], [552, 646]],
      ],
    },
    // 3. Sweeping "T" horizontal crown stroke
    {
      color: '#101218',
      baseWidth: 13.5,
      segments: [
        [[592, 434], [674, 404], [790, 384], [876, 382]],
      ],
    },
    // 4. "T" stem with slight italic slant
    {
      color: '#101218',
      baseWidth: 14,
      segments: [
        [[724, 402], [706, 492], [682, 594], [670, 656]],
      ],
    },
    // 5. Flowing cursive "ech" ligature
    {
      color: '#101218',
      baseWidth: 12.2,
      segments: [
        // 'e'
        [[724, 586], [776, 582], [826, 548], [818, 522]],
        [[818, 522], [806, 498], [750, 524], [744, 578]],
        [[744, 578], [738, 628], [786, 642], [848, 612]],
        // 'c'
        [[848, 612], [886, 590], [928, 536], [956, 524]],
        [[956, 524], [916, 514], [872, 566], [878, 612]],
        [[878, 612], [886, 646], [944, 636], [998, 574]],
        // 'h' tall loop + arch + energetic tail
        [[998, 574], [1036, 514], [1072, 416], [1082, 366]],
        [[1082, 366], [1088, 344], [1062, 354], [1048, 412]],
        [[1048, 412], [1024, 512], [1002, 596], [992, 640]],
        [[992, 640], [1024, 576], [1076, 526], [1106, 538]],
        [[1106, 538], [1124, 548], [1104, 612], [1132, 624]],
        [[1132, 624], [1166, 634], [1214, 598], [1258, 564]],
      ],
    },
    // 6. Authorial sweeping crimson-ink underline flourish (masterpiece mark)
    {
      color: '#a81219',
      baseWidth: 7.5,
      segments: [
        [[264, 738], [528, 688], [888, 678], [1228, 720]],
      ],
    },
  ];

  // Pre-sample all points & compute cumulative arc lengths for smooth replay
  let totalLength = 0;
  const sampled = strokes.map((stroke) => {
    const pts = [];
    stroke.segments.forEach((seg, sIdx) => {
      const segPts = sampleCubicBezier(seg[0], seg[1], seg[2], seg[3], 36);
      if (sIdx > 0) segPts.shift();
      pts.push(...segPts);
    });

    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    }
    const startDist = totalLength;
    totalLength += len;
    return { ...stroke, pts, startDist, length: len };
  });

  return { strokes: sampled, totalLength };
}

function createUpperSignaturePlaqueTexture() {
  const w = 1400;
  const h = 980;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Offscreen static base (brushed metal + "Created by") so replay only redraws ink!
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = w;
  baseCanvas.height = h;
  const baseCtx = baseCanvas.getContext('2d');

  const renderBase = () => {
    drawBrushedMetalBase(baseCtx, w, h, 1);

    // Subtle micro-accent divider lines flanking "Created by"
    baseCtx.save();
    baseCtx.strokeStyle = 'rgba(20, 22, 28, 0.24)';
    baseCtx.lineWidth = 2;
    baseCtx.beginPath();
    baseCtx.moveTo(430, 214);
    baseCtx.lineTo(548, 214);
    baseCtx.moveTo(852, 214);
    baseCtx.lineTo(970, 214);
    baseCtx.stroke();

    // Upper text line: "Created by" — clean, small, premium sans-serif
    baseCtx.font = '500 36px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
    baseCtx.textAlign = 'center';
    baseCtx.textBaseline = 'middle';

    // Etched bottom light catch
    baseCtx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    baseCtx.fillText('CREATED BY', w / 2, 216);

    // Primary crisp etched ink
    baseCtx.fillStyle = 'rgba(18, 20, 26, 0.78)';
    baseCtx.fillText('CREATED BY', w / 2, 214);

    // Subtle bottom micro-serial hallmark
    baseCtx.font = '500 18px "JetBrains Mono", monospace';
    baseCtx.fillStyle = 'rgba(20, 22, 28, 0.42)';
    baseCtx.fillText('AUTHENTIC STUDIO MARK  ·  ED. 01/01', w / 2, h - 86);
    baseCtx.restore();
  };

  renderBase();

  const sigData = buildSignatureStrokes();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const drawFrame = (progress = 1) => {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(baseCanvas, 0, 0);

    const drawDist = clamp(progress, 0, 1) * sigData.totalLength;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of sigData.strokes) {
      if (drawDist <= stroke.startDist) break;
      const localMax = Math.min(stroke.length, drawDist - stroke.startDist);

      let accum = 0;
      for (let i = 1; i < stroke.pts.length; i++) {
        const pA = stroke.pts[i - 1];
        const pB = stroke.pts[i];
        const segLen = Math.hypot(pB.x - pA.x, pB.y - pA.y);
        if (accum >= localMax) break;

        const ratio = Math.min(1, (localMax - accum) / (segLen || 1));
        const ex = pA.x + (pB.x - pA.x) * ratio;
        const ey = pA.y + (pB.y - pA.y) * ratio;

        // Calligraphic pen-pressure modulation: thicker on downstrokes, tapered ends
        const progressNorm = (accum + segLen * 0.5) / (stroke.length || 1);
        const taper = Math.sin(clamp(progressNorm, 0.02, 0.98) * Math.PI);
        const dy = pB.y - pA.y;
        const pressure = dy > 0 ? 1.18 : 0.72;
        const lineW = Math.max(2.2, stroke.baseWidth * (0.42 + 0.58 * Math.pow(taper, 0.42)) * pressure);

        // Subtle metallic specular bevel highlight beneath ink
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.lineWidth = lineW + 1.4;
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y + 2.2);
        ctx.lineTo(ex, ey + 2.2);
        ctx.stroke();

        // Main fluid calligraphic ink
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = lineW;
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        accum += segLen;
      }
    }

    ctx.restore();
    texture.needsUpdate = true;
  };

  drawFrame(1);

  return {
    texture,
    redrawBase() {
      renderBase();
    },
    drawProgress: drawFrame,
  };
}

/* ==========================================================================
   4. LOWER BRUSHED METAL PLAQUE ("VL Tech" WORDMARK — RIGHT BOTTOM)
   ========================================================================== */
function createLowerBrandPlaqueTexture() {
  const w = 1400;
  const h = 496;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const render = () => {
    drawBrushedMetalBase(ctx, w, h, 7);

    // Subtle brushed crimson hairline accent bar underneath wordmark
    ctx.save();
    const barW = 140;
    ctx.fillStyle = '#c8141c';
    ctx.fillRect((w - barW) / 2, h * 0.73, barW, 4);

    // Prominent, modern, tech-oriented sans-serif "VL Tech"
    ctx.font = '800 132px "Syne", "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Laser-etched metallic light catch (lower bevel)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.fillText('VL Tech', w / 2, h * 0.46 + 3.5);

    // Deep milled obsidian-graphite wordmark
    ctx.fillStyle = '#101218';
    ctx.fillText('VL Tech', w / 2, h * 0.46);

    // Tiny corner mounting rivets printed into plaque detail
    const rivets = [
      [58, 58],
      [w - 58, 58],
      [58, h - 58],
      [w - 58, h - 58],
    ];
    for (const [rx, ry] of rivets) {
      ctx.beginPath();
      ctx.arc(rx, ry, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(30, 34, 42, 0.35)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(rx - 1.5, ry - 1.5, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fill();
    }

    ctx.restore();
    texture.needsUpdate = true;
  };

  render();
  return { texture, render };
}

/* ==========================================================================
   5. LEFT DISPLAY VISUAL (HIGH-TECH VL TECH WIREFRAME & SERVER SCHEMATIC)
   ========================================================================== */
function createLeftTechVisualTexture() {
  const w = 1024;
  const h = 1260;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const render = (time = 0) => {
    // Deep architectural obsidian print/display backdrop
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, 30, w * 0.5, h * 0.5, h * 0.72);
    bg.addColorStop(0, '#161924');
    bg.addColorStop(0.55, '#0b0c12');
    bg.addColorStop(1, '#060609');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Fine engineering blueprint coordinate grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    const step = 48;
    ctx.beginPath();
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Subtle concentric radar/orbital rings around central schematic
    ctx.save();
    ctx.translate(w / 2, h * 0.48);
    for (const r of [165, 275, 385]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = r === 275 ? 'rgba(255, 30, 38, 0.24)' : 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = r === 275 ? 1.8 : 1.1;
      ctx.setLineDash(r === 385 ? [8, 10] : []);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // Isometric Stylized Server Rack / Compute Blade Architecture (Wireframe)
    const rackLeft = 228;
    const rackTop = 278;
    const rackW = 568;
    const rackH = 668;

    // Outer rack chassis wireframe
    ctx.strokeStyle = 'rgba(232, 236, 245, 0.34)';
    ctx.lineWidth = 2;
    ctx.strokeRect(rackLeft, rackTop, rackW, rackH);

    // Corner precision ticks
    const tick = 22;
    ctx.strokeStyle = '#ff1e26';
    ctx.lineWidth = 3;
    ctx.beginPath();
    // TL
    ctx.moveTo(rackLeft - 10, rackTop + tick);
    ctx.lineTo(rackLeft - 10, rackTop - 10);
    ctx.lineTo(rackLeft + tick, rackTop - 10);
    // TR
    ctx.moveTo(rackLeft + rackW - tick, rackTop - 10);
    ctx.lineTo(rackLeft + rackW + 10, rackTop - 10);
    ctx.lineTo(rackLeft + rackW + 10, rackTop + tick);
    // BL
    ctx.moveTo(rackLeft - 10, rackTop + rackH - tick);
    ctx.lineTo(rackLeft - 10, rackTop + rackH + 10);
    ctx.lineTo(rackLeft + tick, rackTop + rackH + 10);
    // BR
    ctx.moveTo(rackLeft + rackW - tick, rackTop + rackH + 10);
    ctx.lineTo(rackLeft + rackW + 10, rackTop + rackH + 10);
    ctx.lineTo(rackLeft + rackW + 10, rackTop + rackH - tick);
    ctx.stroke();

    // 7 Modular Server Blades inside the schematic
    const bladeCount = 7;
    const bladeGap = 16;
    const innerPad = 24;
    const bladeH = (rackH - innerPad * 2 - bladeGap * (bladeCount - 1)) / bladeCount;
    const activeBlade = Math.floor((time * 0.9) % bladeCount);

    for (let i = 0; i < bladeCount; i++) {
      const bx = rackLeft + innerPad;
      const by = rackTop + innerPad + i * (bladeH + bladeGap);
      const bw = rackW - innerPad * 2;
      const isActive = i === activeBlade;

      ctx.fillStyle = isActive ? 'rgba(255, 30, 38, 0.11)' : 'rgba(255, 255, 255, 0.025)';
      ctx.fillRect(bx, by, bw, bladeH);

      ctx.strokeStyle = isActive ? 'rgba(255, 30, 38, 0.68)' : 'rgba(220, 226, 238, 0.18)';
      ctx.lineWidth = isActive ? 1.8 : 1.1;
      ctx.strokeRect(bx, by, bw, bladeH);

      // Status beacon LED on left of blade
      ctx.beginPath();
      ctx.arc(bx + 24, by + bladeH / 2, isActive ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? '#ff1e26' : 'rgba(248, 248, 252, 0.35)';
      ctx.fill();

      // Schematic ventilation slots & telemetry waveform bars
      for (let s = 0; s < 14; s++) {
        const sx = bx + 54 + s * 18;
        const barH = 12 + Math.sin(time * 2.2 + i * 1.1 + s * 0.55) * 8;
        ctx.fillStyle =
          isActive && s > 9 ? 'rgba(255, 30, 38, 0.72)' : 'rgba(248, 248, 252, 0.22)';
        ctx.fillRect(sx, by + (bladeH - barH) / 2, 7, barH);
      }

      // Blade unit ID
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isActive ? '#ffffff' : 'rgba(248, 248, 252, 0.45)';
      ctx.fillText(`NODE-0${i + 1}`, bx + bw - 20, by + bladeH / 2);
    }

    // Center translucent VL geometric emblem overlay
    ctx.save();
    ctx.translate(w / 2, h * 0.48);
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8, 9, 13, 0.84)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '800 76px "Syne", "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('VL', 0, 4);
    ctx.restore();

    // Top & Bottom minimal technical editorial legends
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ff1e26';
    ctx.fillText('VL TECH // CORE ARCHITECTURE', 78, 108);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(248, 248, 252, 0.5)';
    ctx.fillText('REV 2026.01', w - 78, 108);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(248, 248, 252, 0.46)';
    ctx.fillText('SYSTEM SCHEMATIC  ·  HIGH-PERFORMANCE CLOUD', 78, h - 86);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 30, 38, 0.85)';
    ctx.fillText('99.98% SLA', w - 78, h - 86);

    // Subtle horizontal scan sweep
    const scanY = ((time * 90) % h);
    const scanGrad = ctx.createLinearGradient(0, scanY - 40, 0, scanY + 40);
    scanGrad.addColorStop(0, 'rgba(255, 30, 38, 0)');
    scanGrad.addColorStop(0.5, 'rgba(255, 30, 38, 0.08)');
    scanGrad.addColorStop(1, 'rgba(255, 30, 38, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 40, w, 80);

    texture.needsUpdate = true;
  };

  render(0);
  return { texture, render };
}

/* ==========================================================================
   6. BUILD PHYSICAL 3D FRAMED MEMORABILIA ASSEMBLY
   ========================================================================== */
function buildFramedPlaqueAssembly(resources) {
  const root = new THREE.Group();

  // Overall frame geometry
  const W = 6.4;
  const H = 4.3;
  const border = 0.34;
  const frameDepth = 0.36;
  const innerW = W - border * 2;
  const innerH = H - border * 2;

  const frameMaps = createTexturedBlackFrameMaps();
  resources.textures.push(frameMaps.colorMap, frameMaps.bumpMap);

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x16161b,
    map: frameMaps.colorMap,
    bumpMap: frameMaps.bumpMap,
    bumpScale: 0.014,
    roughness: 0.52,
    metalness: 0.18,
    envMapIntensity: 0.9,
  });

  // Outer thick textured black frame (4 solid bars with slight inner step)
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(W, border, frameDepth), frameMat);
  topBar.position.set(0, (H - border) / 2, 0);
  root.add(topBar);

  const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(W, border, frameDepth), frameMat);
  bottomBar.position.set(0, -(H - border) / 2, 0);
  root.add(bottomBar);

  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(border, innerH, frameDepth), frameMat);
  leftBar.position.set(-(W - border) / 2, 0, 0);
  root.add(leftBar);

  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(border, innerH, frameDepth), frameMat);
  rightBar.position.set((W - border) / 2, 0, 0);
  root.add(rightBar);

  // Subtle recessed metallic inner lip / fillet inside frame
  const lipMat = new THREE.MeshStandardMaterial({
    color: 0x262730,
    roughness: 0.32,
    metalness: 0.78,
    envMapIntensity: 1.15,
  });
  const lipT = 0.04;
  const lipD = 0.14;
  const lipZ = 0.08;
  const makeLip = (w, h, x, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, lipD), lipMat);
    m.position.set(x, y, lipZ);
    root.add(m);
  };
  makeLip(innerW, lipT, 0, innerH / 2 - lipT / 2);
  makeLip(innerW, lipT, 0, -innerH / 2 + lipT / 2);
  makeLip(lipT, innerH - lipT * 2, -innerW / 2 + lipT / 2, 0);
  makeLip(lipT, innerH - lipT * 2, innerW / 2 - lipT / 2, 0);

  // Backing board (solid rear seal)
  const backBoard = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.06, H - 0.06, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x09090d, roughness: 0.85, metalness: 0.1 })
  );
  backBoard.position.set(0, 0, -frameDepth / 2 + 0.03);
  root.add(backBoard);

  // Museum Mat Board (Passe-partout) with real recessed cutout depth!
  const matTex = createMatBoardTexture();
  resources.textures.push(matTex);

  const matBoardMat = new THREE.MeshStandardMaterial({
    color: 0x15151c,
    map: matTex,
    roughness: 0.92,
    metalness: 0.04,
    envMapIntensity: 0.45,
  });

  // Base mat plane sitting recessed inside the frame
  const matPlane = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), matBoardMat);
  matPlane.position.set(0, 0, -0.02);
  root.add(matPlane);

  // Helper to construct a crisp archival bevel-cut recessed frame window
  const bevelTrimMat = new THREE.MeshStandardMaterial({
    color: 0xdedee6,
    roughness: 0.65,
    metalness: 0.12,
  });
  const addWindowBevel = (cx, cy, winW, winH, z) => {
    const bw = 0.028;
    const bd = 0.038;
    const grp = new THREE.Group();
    const t = new THREE.Mesh(new THREE.BoxGeometry(winW + bw * 2, bw, bd), bevelTrimMat);
    t.position.set(cx, cy + winH / 2 + bw / 2, z);
    const b = new THREE.Mesh(new THREE.BoxGeometry(winW + bw * 2, bw, bd), bevelTrimMat);
    b.position.set(cx, cy - winH / 2 - bw / 2, z);
    const l = new THREE.Mesh(new THREE.BoxGeometry(bw, winH, bd), bevelTrimMat);
    l.position.set(cx - winW / 2 - bw / 2, cy, z);
    const r = new THREE.Mesh(new THREE.BoxGeometry(bw, winH, bd), bevelTrimMat);
    r.position.set(cx + winW / 2 + bw / 2, cy, z);
    grp.add(t, b, l, r);
    root.add(grp);
  };

  // Shared brushed metal PBR roughness & bump maps for BOTH right plaques
  const metalMaps = createBrushedMetalRoughnessBump();
  resources.textures.push(metalMaps.bumpMap, metalMaps.roughnessMap);

  // 1. LEFT DISPLAY: High-tech VL Tech architectural & server schematic
  const leftW = 2.46;
  const leftH = 3.04;
  const leftX = -1.36;
  const leftY = 0;

  const leftVisual = createLeftTechVisualTexture();
  resources.textures.push(leftVisual.texture);

  const leftDisplayMesh = new THREE.Mesh(
    new THREE.BoxGeometry(leftW, leftH, 0.03),
    new THREE.MeshStandardMaterial({
      map: leftVisual.texture,
      roughness: 0.34,
      metalness: 0.22,
      envMapIntensity: 0.85,
    })
  );
  leftDisplayMesh.position.set(leftX, leftY, -0.005);
  root.add(leftDisplayMesh);
  addWindowBevel(leftX, leftY, leftW, leftH, 0.006);

  // 2. RIGHT TOP PLAQUE: Brushed metal + "Created by" + handwritten "VL Tech" signature
  const rightX = 1.34;
  const rightW = 2.58;
  const topPlaqueH = 1.82;
  const topPlaqueY = 0.61;

  const sigPlaque = createUpperSignaturePlaqueTexture();
  resources.textures.push(sigPlaque.texture);

  const metalSideMat = new THREE.MeshStandardMaterial({
    color: 0x9aa2b0,
    metalness: 0.9,
    roughness: 0.26,
    envMapIntensity: 1.4,
  });

  const topPlaqueFaceMat = new THREE.MeshStandardMaterial({
    map: sigPlaque.texture,
    bumpMap: metalMaps.bumpMap,
    bumpScale: 0.007,
    roughnessMap: metalMaps.roughnessMap,
    roughness: 0.32,
    metalness: 0.84,
    envMapIntensity: 1.35,
  });

  const topPlaqueMesh = new THREE.Mesh(
    new THREE.BoxGeometry(rightW, topPlaqueH, 0.055),
    [metalSideMat, metalSideMat, metalSideMat, metalSideMat, topPlaqueFaceMat, metalSideMat]
  );
  topPlaqueMesh.position.set(rightX, topPlaqueY, 0.008);
  root.add(topPlaqueMesh);
  addWindowBevel(rightX, topPlaqueY, rightW + 0.02, topPlaqueH + 0.02, 0.012);

  // 3. RIGHT BOTTOM PLAQUE: Brushed metal + prominent tech sans-serif "VL Tech"
  const botPlaqueH = 0.92;
  const botPlaqueY = -1.06;

  const brandPlaque = createLowerBrandPlaqueTexture();
  resources.textures.push(brandPlaque.texture);

  const botPlaqueFaceMat = new THREE.MeshStandardMaterial({
    map: brandPlaque.texture,
    bumpMap: metalMaps.bumpMap,
    bumpScale: 0.007,
    roughnessMap: metalMaps.roughnessMap,
    roughness: 0.3,
    metalness: 0.86,
    envMapIntensity: 1.4,
  });

  const botPlaqueMesh = new THREE.Mesh(
    new THREE.BoxGeometry(rightW, botPlaqueH, 0.055),
    [metalSideMat, metalSideMat, metalSideMat, metalSideMat, botPlaqueFaceMat, metalSideMat]
  );
  botPlaqueMesh.position.set(rightX, botPlaqueY, 0.008);
  root.add(botPlaqueMesh);
  addWindowBevel(rightX, botPlaqueY, rightW + 0.02, botPlaqueH + 0.02, 0.012);

  // 4. MUSEUM GLASS PANE (Physical reflection + clearcoat + subtle studio diagonal sheen)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.14,
    roughness: 0.04,
    metalness: 0.05,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.65,
    depthWrite: false,
  });
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), glassMat);
  glassPane.position.set(0, 0, 0.125);
  root.add(glassPane);

  // Soft gallery wall drop shadow plane behind the frame
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d');
  const sGrad = sCtx.createRadialGradient(128, 128, 42, 128, 128, 126);
  sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  sGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.34)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  resources.textures.push(shadowTex);

  const wallShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 1.24, H * 1.28),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  wallShadow.position.set(0.08, -0.14, -0.32);
  root.add(wallShadow);

  return {
    root,
    glassPane,
    leftVisual,
    sigPlaque,
    brandPlaque,
    frameDims: { W, H },
  };
}

/* ==========================================================================
   7. MAIN INITIALIZATION, INTERACTIVE LIGHTING & 60/120FPS LOOP
   ========================================================================== */
function initPlaqueStudio() {
  const stage = document.getElementById('plaqueStage');
  const canvas = document.getElementById('plaqueCanvas');
  const fallback = document.getElementById('plaqueFallback');
  if (!stage || !canvas) return;

  const showFallback = () => {
    canvas.classList.add('hidden');
    if (fallback) fallback.classList.remove('hidden');
  };

  if (!THREE) {
    showFallback();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.warn('[vl-plaque] WebGL unavailable, displaying static fallback:', err);
    showFallback();
    return;
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resources = { textures: [] };

  let width = stage.clientWidth || window.innerWidth;
  let height = stage.clientHeight || window.innerHeight;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  const envRT = createStudioEnvMap(renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
  camera.position.set(0, 0, 8.2);

  // Studio Lighting Rig
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambientLight);

  const keySpot = new THREE.SpotLight(0xfff8f0, 3.2, 26, Math.PI / 3.4, 0.52, 1.2);
  keySpot.position.set(-2.6, 4.4, 7.6);
  scene.add(keySpot);

  const fillLight = new THREE.DirectionalLight(0xdbe8ff, 1.25);
  fillLight.position.set(4.5, 1.4, 5.2);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xff1e26, 0.85);
  rimLight.position.set(3.8, -3.4, 2.6);
  scene.add(rimLight);

  // Interactive cursor-driven gallery specular light (sweeps across brushed metal!)
  const pointerLight = new THREE.PointLight(0xffffff, 2.2, 14, 1.6);
  pointerLight.position.set(0.6, 0.8, 3.4);
  scene.add(pointerLight);

  const assembly = buildFramedPlaqueAssembly(resources);
  scene.add(assembly.root);

  // Lighting presets
  const LIGHTING_PRESETS = {
    gallery: {
      keyColor: 0xfff7ee,
      keyInt: 3.2,
      fillColor: 0xdbe8ff,
      fillInt: 1.25,
      rimColor: 0xff1e26,
      rimInt: 0.75,
      pointerColor: 0xffffff,
      pointerInt: 2.2,
      exposure: 1.18,
    },
    silver: {
      keyColor: 0xffffff,
      keyInt: 3.9,
      fillColor: 0xf4f8ff,
      fillInt: 1.85,
      rimColor: 0xb8d0ff,
      rimInt: 1.1,
      pointerColor: 0xffffff,
      pointerInt: 2.8,
      exposure: 1.28,
    },
    crimson: {
      keyColor: 0xf2f4ff,
      keyInt: 2.6,
      fillColor: 0xff2b36,
      fillInt: 1.35,
      rimColor: 0xff1e26,
      rimInt: 2.8,
      pointerColor: 0xffd6d8,
      pointerInt: 2.4,
      exposure: 1.15,
    },
  };

  function applyLightingPreset(presetKey) {
    const p = LIGHTING_PRESETS[presetKey];
    if (!p) return;
    keySpot.color.setHex(p.keyColor);
    keySpot.intensity = p.keyInt;
    fillLight.color.setHex(p.fillColor);
    fillLight.intensity = p.fillInt;
    rimLight.color.setHex(p.rimColor);
    rimLight.intensity = p.rimInt;
    pointerLight.color.setHex(p.pointerColor);
    pointerLight.intensity = p.pointerInt;
    renderer.toneMappingExposure = p.exposure;
  }

  // Responsive camera distance so the entire framed plaque fits comfortably on any screen
  let baseCamZ = 8.4;
  let targetCamZ = 8.4;
  let currentCamZ = 8.4;

  function computeFitDistance() {
    const vFov = (camera.fov * Math.PI) / 180;
    const fitH = (assembly.frameDims.H * 1.34) / (2 * Math.tan(vFov / 2));
    const fitW = (assembly.frameDims.W * 1.22) / (2 * Math.tan(vFov / 2) * camera.aspect);
    baseCamZ = clamp(Math.max(fitH, fitW), 6.8, 14.5);
    targetCamZ = baseCamZ;
  }
  computeFitDistance();
  currentCamZ = baseCamZ;
  camera.position.z = currentCamZ;

  // Interactive Orbit / Tilt + Hover Specular Tracking
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let targetRotY = -0.11;
  let targetRotX = 0.04;
  let currentRotY = -0.26;
  let currentRotX = 0.09;
  let hoverX = 0.2;
  let hoverY = 0.25;

  const onPointerDown = (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.classList.add('is-dragging');
    canvas.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const nx = (e.clientX / (width || 1)) * 2 - 1;
    const ny = -((e.clientY / (height || 1)) * 2 - 1);
    hoverX = clamp(nx, -1, 1);
    hoverY = clamp(ny, -1, 1);

    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    targetRotY = clamp(targetRotY + dx * 0.0055, -0.78, 0.78);
    targetRotX = clamp(targetRotX + dy * 0.0045, -0.42, 0.42);
  };

  const onPointerUp = (e) => {
    if (!isDragging) return;
    isDragging = false;
    canvas.classList.remove('is-dragging');
    canvas.releasePointerCapture?.(e.pointerId);
  };

  const onWheel = (e) => {
    e.preventDefault();
    targetCamZ = clamp(targetCamZ + e.deltaY * 0.0045, Math.max(4.5, baseCamZ * 0.56), baseCamZ * 1.28);
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  // Signature Ink Replay State
  let sigAnimating = !prefersReduced;
  let sigProgress = prefersReduced ? 1 : 0;

  function replaySignature() {
    if (prefersReduced) {
      assembly.sigPlaque.drawProgress(1);
      return;
    }
    sigProgress = 0;
    sigAnimating = true;
    assembly.sigPlaque.drawProgress(0);
  }

  // Re-render plaque canvas text once Google Fonts (Inter / Syne / JetBrains Mono) finish loading
  document.fonts?.ready.then(() => {
    assembly.sigPlaque.redrawBase();
    assembly.sigPlaque.drawProgress(sigProgress);
    assembly.brandPlaque.render();
    assembly.leftVisual.render(0);
  });

  // Wire up Studio Dock UI Controls
  const lightBtns = Array.from(document.querySelectorAll('[data-light]'));
  lightBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.light;
      applyLightingPreset(mode);
      lightBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });

  const replayBtn = document.getElementById('replaySigBtn');
  replayBtn?.addEventListener('click', replaySignature);

  const toggleGlassBtn = document.getElementById('toggleGlassBtn');
  let glassEnabled = true;
  toggleGlassBtn?.addEventListener('click', () => {
    glassEnabled = !glassEnabled;
    assembly.glassPane.visible = glassEnabled;
    toggleGlassBtn.textContent = glassEnabled ? 'Glass: ON' : 'Glass: OFF';
    toggleGlassBtn.classList.toggle('is-active', glassEnabled);
    toggleGlassBtn.setAttribute('aria-pressed', String(glassEnabled));
  });

  const resetViewBtn = document.getElementById('resetViewBtn');
  resetViewBtn?.addEventListener('click', () => {
    targetRotY = -0.11;
    targetRotX = 0.04;
    targetCamZ = baseCamZ;
  });

  // Resize handler with debounce
  let resizeTimer = null;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      width = stage.clientWidth || window.innerWidth;
      height = stage.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      computeFitDistance();
    }, 90);
  };
  window.addEventListener('resize', onResize, { passive: true });

  // Render Loop (60/120fps normalized dt, pauses when tab hidden or off-screen)
  let rafId = null;
  let isVisible = true;
  let lastNow = performance.now();
  let elapsed = 0;
  let lastSchematicTick = 0;

  function renderFrame(now) {
    if (!isVisible || document.hidden) {
      rafId = null;
      return;
    }

    const dt = clamp((now - lastNow) / 1000, 0.001, 0.05);
    lastNow = now;
    elapsed += dt;

    const damp = 1 - Math.exp(-6.5 * dt);

    // Subtle organic hover parallax added to user's inspected angle
    const hoverOffsetY = !isDragging && !prefersReduced ? hoverX * 0.08 : 0;
    const hoverOffsetX = !isDragging && !prefersReduced ? -hoverY * 0.05 : 0;

    currentRotY += (targetRotY + hoverOffsetY - currentRotY) * damp;
    currentRotX += (targetRotX + hoverOffsetX - currentRotX) * damp;
    currentCamZ += (targetCamZ - currentCamZ) * damp;

    assembly.root.rotation.y = currentRotY;
    assembly.root.rotation.x = currentRotX;
    assembly.root.position.y = prefersReduced ? 0 : Math.sin(elapsed * 1.1) * 0.025;
    camera.position.z = currentCamZ;

    // Move studio specular light with pointer for authentic brushed metal sheen
    const lightDamp = 1 - Math.exp(-4.5 * dt);
    pointerLight.position.x += (hoverX * 4.2 - pointerLight.position.x) * lightDamp;
    pointerLight.position.y += (hoverY * 2.8 + 0.6 - pointerLight.position.y) * lightDamp;

    // Animate handwritten "VL Tech" ink stroke
    if (sigAnimating) {
      sigProgress = Math.min(1, sigProgress + dt * 0.62);
      assembly.sigPlaque.drawProgress(sigProgress);
      if (sigProgress >= 1) sigAnimating = false;
    }

    // Refresh subtle server-rack schematic scan (~24fps) for low GPU upload cost
    if (!prefersReduced && now - lastSchematicTick > 42) {
      lastSchematicTick = now;
      assembly.leftVisual.render(elapsed);
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderFrame);
  }

  function startLoop() {
    if (!rafId && isVisible && !document.hidden) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) startLoop();
      else stopLoop();
    },
    { threshold: 0.05 }
  );
  observer.observe(stage);

  const onVisibilityChange = () => {
    if (document.hidden) stopLoop();
    else startLoop();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const onContextLost = (e) => {
    e.preventDefault();
    stopLoop();
  };
  const onContextRestored = () => startLoop();
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  startLoop();

  window.addEventListener('beforeunload', () => {
    stopLoop();
    clearTimeout(resizeTimer);
    observer.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('wheel', onWheel);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });
    resources.textures.forEach((t) => t.dispose());
    envRT.dispose();
    renderer.dispose();
  });
}

initPlaqueStudio();
