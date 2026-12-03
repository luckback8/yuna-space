// 태양계 3D 페이지: Three.js로 만든 우주 공간
// - 성운이 흐르는 하늘, 반짝이는 별, 빛나는 태양, 8개 행성(무늬·기울기·고리·대기), 달, 소행성대
// - 드래그로 돌려 보고, 휠로 확대하고, 행성을 누르면 카메라가 따라가며 정보 창이 열림
// - 크기·거리·속도는 실제 비율이 아니라 한눈에 보기 좋게 줄였어요. (정보 창의 숫자는 실제 값)
// - 행성 표면 무늬는 사진이 아니라 코드로 그린 그림이에요. (인터넷에서 이미지를 받지 않음)

(function () {
  const container = document.getElementById("space");
  const fallback = document.getElementById("space-fallback");

  function showFallback(message) {
    if (message) fallback.querySelector("p").textContent = message;
    fallback.hidden = false;
  }

  if (typeof THREE === "undefined" || !THREE.OrbitControls) {
    showFallback();
    return;
  }

  // =====================================================================
  // 1. 천체 데이터
  //    radius·distance는 화면용 크기(실제 비율 아님), facts는 실제 값
  // =====================================================================
  const DEG = Math.PI / 180;

  const SUN_INFO = {
    id: "sun", name: "태양", icon: "☀️", type: "별 · 태양계의 중심", radius: 6, color: "#ffb03b",
    desc: "태양계의 중심에 있는 별이에요. 태양계 전체 질량의 약 99.8%를 차지하고, 스스로 빛과 열을 내요.",
    facts: [["지름", "약 139만 km (지구의 약 109배)"], ["표면 온도", "약 5,500℃"], ["자전 주기", "약 25~35일 (위치마다 다름)"], ["나이", "약 46억 년"]]
  };

  const PLANETS = [
    {
      id: "mercury", name: "수성", type: "지구형 행성", radius: 0.6, distance: 12, periodDays: 88, dayHours: 1408, tilt: 0.03, color: "#a8a29c",
      desc: "태양에 가장 가깝고 가장 작은 행성이에요. 대기가 거의 없어서 낮에는 매우 뜨겁고 밤에는 매우 추워요.",
      facts: [["지름", "4,879 km"], ["태양과의 평균 거리", "약 5,800만 km"], ["공전 주기", "약 88일"], ["자전 주기", "약 59일"], ["위성", "0개"]],
      paint: { kind: "rocky", seed: 11, base: "#8c8580", spots: ["#6e6863", "#a8a29c", "#5a5550", "#9a8f86"], craters: 260 }
    },
    {
      id: "venus", name: "금성", type: "지구형 행성", radius: 1.0, distance: 16, periodDays: 225, dayHours: -5832, tilt: 177, color: "#e8c88a",
      desc: "두꺼운 이산화탄소 대기 때문에 태양계에서 가장 뜨거운 행성이에요. 다른 행성과 반대 방향으로 자전해요.",
      facts: [["지름", "12,104 km"], ["태양과의 평균 거리", "약 1억 820만 km"], ["공전 주기", "약 225일"], ["자전 주기", "약 243일 (거꾸로 돎)"], ["위성", "0개"]],
      paint: { kind: "bands", seed: 22, colors: ["#e8c88a", "#d9a75f", "#f0d9a8", "#c99a55", "#ecd3a0"], swirls: 160 },
      atmosphere: [0xffe0a0, 0.35]
    },
    {
      id: "earth", name: "지구", type: "지구형 행성", radius: 1.05, distance: 21, periodDays: 365.25, dayHours: 24, tilt: 23.4, color: "#2f7fd1",
      desc: "우리가 사는 행성이에요. 표면의 약 70%가 바다이고, 생명체가 사는 것으로 알려진 유일한 행성이에요.",
      facts: [["지름", "12,756 km"], ["태양과의 평균 거리", "약 1억 4,960만 km"], ["공전 주기", "약 365일"], ["자전 주기", "약 24시간"], ["위성", "1개 (달)"]],
      paint: { kind: "earth", seed: 33 },
      atmosphere: [0x6fb7ff, 0.5], clouds: true, moon: true
    },
    {
      id: "mars", name: "화성", type: "지구형 행성", radius: 0.75, distance: 27, periodDays: 687, dayHours: 24.6, tilt: 25.2, color: "#c2502d",
      desc: "흙에 녹슨 철 성분이 많아 붉게 보이는 '붉은 행성'이에요. 태양계에서 가장 높은 화산인 올림푸스 산이 있어요.",
      facts: [["지름", "6,792 km"], ["태양과의 평균 거리", "약 2억 2,800만 km"], ["공전 주기", "약 687일"], ["자전 주기", "약 24시간 37분"], ["위성", "2개"]],
      paint: { kind: "rocky", seed: 44, base: "#c2502d", spots: ["#a3401f", "#d9774f", "#8a3518", "#e0a080"], craters: 90, caps: true }
    },
    {
      id: "jupiter", name: "목성", type: "목성형 행성", radius: 3.2, distance: 40, periodDays: 4333, dayHours: 9.9, tilt: 3.1, color: "#c99a6b",
      desc: "태양계에서 가장 큰 행성이에요. 수백 년 동안 이어진 거대한 폭풍 '대적점'이 있어요.",
      facts: [["지름", "142,984 km (지구의 약 11배)"], ["태양과의 평균 거리", "약 7억 7,800만 km"], ["공전 주기", "약 12년"], ["자전 주기", "약 10시간"], ["위성", "90개 이상"]],
      paint: {
        kind: "bands", seed: 55, colors: ["#e8d5b5", "#c99a6b", "#f2e6d0", "#a8714a", "#d9b48a", "#8c5a3a"], swirls: 260,
        spot: { x: 0.62, y: 0.64, rx: 46, ry: 22, color: "rgba(193,84,58,0.9)", inner: "rgba(222,120,80,0.8)" }
      }
    },
    {
      id: "saturn", name: "토성", type: "목성형 행성", radius: 2.7, distance: 54, periodDays: 10759, dayHours: 10.7, tilt: 26.7, color: "#d9bf80",
      desc: "얼음과 돌 조각으로 된 아름다운 고리를 가진 행성이에요. 밀도가 물보다 낮아요.",
      facts: [["지름", "120,536 km"], ["태양과의 평균 거리", "약 14억 3,000만 km"], ["공전 주기", "약 29년"], ["자전 주기", "약 10시간 30분"], ["위성", "140개 이상"]],
      paint: { kind: "bands", seed: 66, colors: ["#f0dca8", "#d9bf80", "#e8d098", "#c9a45c", "#f5e6c0"], swirls: 160 },
      ring: { inner: 3.5, outer: 6.4, style: "saturn" }
    },
    {
      id: "uranus", name: "천왕성", type: "목성형 행성", radius: 1.8, distance: 68, periodDays: 30687, dayHours: -17.2, tilt: 97.8, color: "#9fe3ea",
      desc: "자전축이 거의 옆으로 누워 있어서, 굴러가듯이 태양 주위를 도는 행성이에요.",
      facts: [["지름", "51,118 km"], ["태양과의 평균 거리", "약 28억 7,000만 km"], ["공전 주기", "약 84년"], ["자전 주기", "약 17시간 (거꾸로 돎)"], ["위성", "27개 이상"]],
      paint: { kind: "bands", seed: 77, colors: ["#bff3f7", "#a9eaf0", "#9fe3ea", "#b5eef3"], swirls: 60 },
      ring: { inner: 2.6, outer: 3.3, style: "faint" },
      atmosphere: [0x9ff3ff, 0.3]
    },
    {
      id: "neptune", name: "해왕성", type: "목성형 행성", radius: 1.75, distance: 80, periodDays: 60190, dayHours: 16.1, tilt: 28.3, color: "#3a4fc4",
      desc: "태양에서 가장 먼 행성이에요. 태양계에서 가장 강한 바람이 불어요.",
      facts: [["지름", "49,528 km"], ["태양과의 평균 거리", "약 45억 km"], ["공전 주기", "약 165년"], ["자전 주기", "약 16시간"], ["위성", "14개 이상"]],
      paint: {
        kind: "bands", seed: 88, colors: ["#4a6be0", "#3a4fc4", "#5b7cf0", "#2e3fa8"], swirls: 120,
        spot: { x: 0.3, y: 0.38, rx: 30, ry: 14, color: "rgba(20,30,90,0.8)" }
      },
      atmosphere: [0x6f8cff, 0.35]
    }
  ];

  // =====================================================================
  // 2. 장면 · 카메라 · 조작
  // =====================================================================
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch (e) {
    showFallback("🛰️ 이 브라우저에서는 3D(WebGL)를 쓸 수 없어요.");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  container.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 6000);
  const HOME_CAM = new THREE.Vector3(0, 62, 118);
  const ORIGIN = new THREE.Vector3(0, 0, 0);
  camera.position.copy(HOME_CAM);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.9;
  controls.minDistance = 2;
  controls.maxDistance = 600;

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  // =====================================================================
  // 3. 그림 도우미 (캔버스로 무늬를 그려 텍스처로 씀)
  // =====================================================================
  // 항상 같은 무늬가 나오게 하는 난수
  function makeRandom(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const gauss = r => (r() + r() + r() + r() - 2) / 2;   // 대략 -1 ~ 1, 가운데에 몰림
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const rgbOf = hex => { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };

  function canvasTexture(w, h, paint, isColor = true) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    paint(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c);
    if (isColor) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  // 왼쪽·오른쪽 끝이 이어지도록 세 번 그림 (구에 감았을 때 이음매가 안 보이게)
  function blob(ctx, w, x, y, rx, ry, fill) {
    ctx.fillStyle = fill;
    for (const dx of [-w, 0, w]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function softBlob(ctx, w, x, y, r, rgb, alpha) {
    for (const dx of [-w, 0, w]) {
      const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, r);
      g.addColorStop(0, `rgba(${rgb},${alpha})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x + dx - r, y - r, r * 2, r * 2);
    }
  }
  function polarShade(ctx, w, h, rgba, edge) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, rgba); g.addColorStop(edge, "rgba(0,0,0,0)");
    g.addColorStop(1 - edge, "rgba(0,0,0,0)"); g.addColorStop(1, rgba);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // 암석 행성: 얼룩 + 크레이터 (+ 극관)
  function paintRocky(o) {
    return (ctx, w, h) => {
      const r = makeRandom(o.seed);
      ctx.fillStyle = o.base;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) softBlob(ctx, w, r() * w, r() * h, 10 + r() * 70, rgbOf(pick(r, o.spots)), 0.15 + r() * 0.3);
      for (let i = 0; i < o.craters; i++) {
        const x = r() * w, y = h * 0.08 + r() * h * 0.84, rad = 2 + r() * 9;
        blob(ctx, w, x, y, rad, rad, "rgba(0,0,0,0.2)");
        blob(ctx, w, x - rad * 0.25, y - rad * 0.25, rad * 0.65, rad * 0.65, "rgba(255,255,255,0.06)");
      }
      if (o.caps) polarShade(ctx, w, h, "rgba(255,250,245,0.95)", 0.06);
    };
  }

  // 가스 행성: 줄무늬 + 소용돌이 (+ 큰 점)
  function paintBands(o) {
    return (ctx, w, h) => {
      const r = makeRandom(o.seed);
      let y = 0;
      while (y < h) {
        const bh = h * (0.02 + r() * 0.07);
        ctx.fillStyle = pick(r, o.colors);
        ctx.fillRect(0, y, w, bh + 1);
        y += bh;
      }
      for (let i = 0; i < o.swirls; i++) {
        blob(ctx, w, r() * w, r() * h, 30 + r() * 160, 2 + r() * 7, `rgba(${rgbOf(pick(r, o.colors))},${0.25 + r() * 0.35})`);
      }
      ctx.filter = "blur(3px)";
      ctx.drawImage(ctx.canvas, 0, 0);
      ctx.filter = "none";
      if (o.spot) {
        const s = o.spot;
        blob(ctx, w, s.x * w, s.y * h, s.rx, s.ry, s.color);
        if (s.inner) blob(ctx, w, s.x * w, s.y * h, s.rx * 0.6, s.ry * 0.55, s.inner);
      }
      polarShade(ctx, w, h, "rgba(0,0,0,0.25)", 0.15);
    };
  }

  // 지구: 바다 + 대륙 + 극지방 얼음
  function paintEarth(o) {
    return (ctx, w, h) => {
      const r = makeRandom(o.seed);
      const sea = ctx.createLinearGradient(0, 0, 0, h);
      sea.addColorStop(0, "#1d4f91"); sea.addColorStop(0.5, "#2f7fd1"); sea.addColorStop(1, "#1d4f91");
      ctx.fillStyle = sea;
      ctx.fillRect(0, 0, w, h);
      const lands = [[0.18, 0.33], [0.26, 0.66], [0.5, 0.3], [0.54, 0.6], [0.74, 0.34], [0.84, 0.72]];
      lands.forEach(([cx, cy]) => {
        for (let i = 0; i < 70; i++) {
          const rad = 6 + r() * 20;
          blob(ctx, w, cx * w + gauss(r) * w * 0.07, cy * h + gauss(r) * h * 0.12, rad * 1.3, rad,
            pick(r, ["#3f8f3a", "#5aa04a", "#8a7a45", "#6f9a3f", "#a08a55"]));
        }
      });
      polarShade(ctx, w, h, "rgba(255,255,255,0.95)", 0.07);
    };
  }

  function paintClouds(ctx, w, h) {
    const r = makeRandom(99);
    for (let i = 0; i < 260; i++) {
      blob(ctx, w, r() * w, h * 0.1 + r() * h * 0.8, 20 + r() * 70, 4 + r() * 10, `rgba(255,255,255,${0.15 + r() * 0.35})`);
    }
    ctx.filter = "blur(4px)";
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.filter = "none";
  }

  function paintSun(ctx, w, h) {
    const r = makeRandom(7);
    ctx.fillStyle = "#ffb03b";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      softBlob(ctx, w, r() * w, r() * h, 4 + r() * 26, pick(r, ["255,230,120", "255,170,60", "255,120,40", "255,245,200"]), 0.25 + r() * 0.4);
    }
  }

  function paintGlow(ctx, w, h) {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,0.6)");
    g.addColorStop(0.5, "rgba(255,255,255,0.15)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // 토성 고리: 안쪽→바깥쪽 줄무늬 + 카시니 간극
  function paintRing(style) {
    return (ctx, w, h) => {
      const r = makeRandom(style === "saturn" ? 101 : 202);
      let a = 0.5;
      for (let x = 0; x < w; x++) {
        const t = x / w;
        let next;
        if (style === "saturn") {
          next = (0.35 + 0.5 * r()) * (0.65 + 0.35 * Math.sin(t * 40));
          if (t > 0.6 && t < 0.66) next *= 0.06;
        } else {
          next = (Math.abs(t - 0.3) < 0.02 || Math.abs(t - 0.75) < 0.03) ? 0.5 : 0.04;
        }
        a = a * 0.55 + next * 0.45;
        let alpha = a;
        if (t < 0.04) alpha *= t / 0.04;
        if (t > 0.96) alpha *= (1 - t) / 0.04;
        const shade = 0.75 + 0.25 * Math.sin(t * 9);
        ctx.fillStyle = style === "saturn"
          ? `rgba(${Math.round(232 * shade)},${Math.round(208 * shade)},${Math.round(155 * shade)},${alpha.toFixed(3)})`
          : `rgba(190,240,250,${alpha.toFixed(3)})`;
        ctx.fillRect(x, 0, 1, h);
      }
    };
  }

  // 배경 하늘: 분홍·보라빛 성운이 흐르는 은하수 띠
  function paintNebula(ctx, w, h) {
    const r = makeRandom(2026);
    ctx.fillStyle = "#05020c";
    ctx.fillRect(0, 0, w, h);
    const band = x => h * 0.5 + Math.sin((x / w) * Math.PI * 2) * h * 0.12;
    const colors = ["255,111,181", "140,90,255", "70,110,230", "200,80,200", "255,160,210"];
    for (let i = 0; i < 70; i++) softBlob(ctx, w, r() * w, r() * h, 120 + r() * 260, pick(r, colors), 0.015 + r() * 0.025);
    for (let i = 0; i < 260; i++) {
      const x = r() * w;
      softBlob(ctx, w, x, band(x) + gauss(r) * h * 0.14, 40 + r() * 200, pick(r, colors), 0.03 + r() * 0.07);
    }
    for (let i = 0; i < 3000; i++) {
      const x = r() * w;
      const y = r() < 0.6 ? band(x) + gauss(r) * h * 0.18 : r() * h;
      ctx.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.6})`;
      ctx.fillRect(x, y, r() < 0.9 ? 1 : 2, 1);
    }
  }

  function paintStar(ctx, w, h) {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.8)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function painterFor(p) {
    if (p.kind === "rocky") return paintRocky(p);
    if (p.kind === "earth") return paintEarth(p);
    return paintBands(p);
  }

  const glowTex = canvasTexture(256, 256, paintGlow, false);
  function glowSprite(color, scale, opacity) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color, transparent: true, opacity,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    s.scale.set(scale, scale, 1);
    return s;
  }

  // =====================================================================
  // 4. 우주 배경: 성운 하늘 + 별
  // =====================================================================
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(2000, 64, 32),
    new THREE.MeshBasicMaterial({ map: canvasTexture(2048, 1024, paintNebula), side: THREE.BackSide, depthWrite: false })
  );
  sky.rotation.z = 0.5;   // 은하수 띠를 비스듬하게
  scene.add(sky);

  const starTex = canvasTexture(64, 64, paintStar, false);
  function makeStars(count, size, seed, inBand) {
    const r = makeRandom(seed);
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
    const palette = [[1, 1, 1], [1, 0.82, 0.92], [0.8, 0.88, 1], [1, 0.95, 0.8]];
    for (let i = 0; i < count; i++) {
      const u = inBand ? gauss(r) * 0.3 : r() * 2 - 1;   // 띠 별은 가운데(은하수)에 몰리게
      const th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), R = 900 + r() * 700;
      pos.set([Math.cos(th) * s * R, u * R, Math.sin(th) * s * R], i * 3);
      const c = pick(r, palette), b = 0.45 + r() * 0.55;
      col.set([c[0] * b, c[1] * b, c[2] * b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({
      size, map: starTex, vertexColors: true, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending
    }));
  }
  const starsFar = makeStars(7000, 4, 1, false);
  const starsBand = makeStars(5000, 3.5, 2, true);
  const starsBright = makeStars(400, 11, 3, false);
  starsBand.rotation.z = 0.5;
  scene.add(starsFar, starsBand, starsBright);

  // =====================================================================
  // 5. 태양
  // =====================================================================
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SUN_INFO.radius, 64, 48),
    new THREE.MeshBasicMaterial({ map: canvasTexture(1024, 512, paintSun) })
  );
  scene.add(sunMesh);
  const sunCore = glowSprite(0xffffff, 15, 0.55);
  const sunGlow = glowSprite(0xffc46b, 26, 0.9);
  const sunHalo = glowSprite(0xff6fb5, 52, 0.45);   // 사이트 색(분홍)을 띤 코로나
  scene.add(sunCore, sunGlow, sunHalo);

  scene.add(new THREE.PointLight(0xfff4e6, 1.8, 0));
  scene.add(new THREE.AmbientLight(0x6a5a8a, 0.22));

  const sunObj = { data: SUN_INFO, holder: sunMesh, mesh: sunMesh, radius: SUN_INFO.radius };
  sunMesh.userData.target = sunObj;

  // =====================================================================
  // 6. 행성 · 달 · 고리 · 궤도
  // =====================================================================
  const startAngles = makeRandom(5);
  const planetObjs = PLANETS.map(p => {
    const holder = new THREE.Object3D();          // 궤도 위의 위치
    const tilt = new THREE.Object3D();            // 자전축 기울기
    tilt.rotation.z = p.tilt * DEG;
    holder.add(tilt);
    scene.add(holder);

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(p.radius, 48, 32),
      new THREE.MeshStandardMaterial({ map: canvasTexture(1024, 512, painterFor(p.paint)), roughness: 1, metalness: 0 })
    );
    tilt.add(mesh);

    const obj = {
      data: p, holder, mesh, radius: p.radius,
      angle0: startAngles() * Math.PI * 2,
      spin: 0.5 * Math.sign(p.dayHours) * Math.min(3, Math.pow(24 / Math.abs(p.dayHours), 0.4))
    };
    mesh.userData.target = obj;

    if (p.atmosphere) holder.add(glowSprite(p.atmosphere[0], p.radius * 3.2, p.atmosphere[1]));

    if (p.clouds) {
      obj.clouds = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius * 1.025, 48, 32),
        new THREE.MeshStandardMaterial({ map: canvasTexture(1024, 512, paintClouds), transparent: true, depthWrite: false, roughness: 1 })
      );
      tilt.add(obj.clouds);
    }

    if (p.moon) {
      obj.moonPivot = new THREE.Object3D();
      holder.add(obj.moonPivot);
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 32, 24),
        new THREE.MeshStandardMaterial({
          map: canvasTexture(512, 256, paintRocky({ seed: 404, base: "#9a9a9a", spots: ["#7a7a7a", "#b5b5b5", "#6a6a6a"], craters: 160 })),
          roughness: 1
        })
      );
      moon.position.x = 2.2;
      obj.moonPivot.add(moon);
    }

    if (p.ring) {
      const { inner, outer } = p.ring;
      const geo = new THREE.RingGeometry(inner, outer, 160, 1);
      // 텍스처가 안쪽→바깥쪽 방향으로 감기도록 UV를 다시 계산
      const pos = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
      }
      const ring = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        map: canvasTexture(1024, 8, paintRing(p.ring.style)),
        transparent: true, side: THREE.DoubleSide, depthWrite: false
      }));
      ring.rotation.x = -Math.PI / 2;
      tilt.add(ring);
    }

    const pts = [];
    for (let k = 0; k <= 256; k++) {
      const a = (k / 256) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * p.distance, 0, Math.sin(a) * p.distance));
    }
    obj.orbit = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xff6fb5, transparent: true, opacity: 0.22 })
    );
    scene.add(obj.orbit);

    return obj;
  });

  // =====================================================================
  // 7. 소행성대 (화성과 목성 사이)
  // =====================================================================
  const BELT_COUNT = 1600;
  const belt = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.14, 0),
    new THREE.MeshStandardMaterial({ color: 0x9c8f8a, roughness: 1, flatShading: true }),
    BELT_COUNT
  );
  {
    const r = makeRandom(303);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const s = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < BELT_COUNT; i++) {
      const a = r() * Math.PI * 2, d = 33.2 + gauss(r) * 2.4;
      v.set(Math.cos(a) * d, (r() - 0.5) * 0.9, Math.sin(a) * d);
      e.set(r() * Math.PI, r() * Math.PI, r() * Math.PI);
      q.setFromEuler(e);
      const k = 0.4 + r() * 1.4;
      s.set(k, k * (0.6 + r() * 0.6), k);
      m.compose(v, q, s);
      belt.setMatrixAt(i, m);
    }
  }
  scene.add(belt);

  // =====================================================================
  // 8. 화면 위 글자·버튼 (이름표, 천체 고르기, 정보 창, 조작 막대)
  // =====================================================================
  const allObjs = [sunObj, ...planetObjs];
  const labelsBox = document.getElementById("space-labels");
  const chipsBox = document.getElementById("planet-chips");
  const infoPanel = document.getElementById("info-panel");

  allObjs.forEach(o => {
    const label = document.createElement("button");
    label.type = "button";
    label.className = "planet-label";
    label.textContent = o.data.name;
    label.addEventListener("click", () => focusOn(o));
    labelsBox.appendChild(label);
    o.label = label;

    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.innerHTML = `<span class="chip-dot" style="background:${o.data.color}"></span>`;
    chip.append(o.data.name);
    chip.addEventListener("click", () => focusOn(o));
    chipsBox.appendChild(chip);
    o.chip = chip;
  });

  function setActive(target) {
    allObjs.forEach(o => {
      const on = o === target;
      o.chip.classList.toggle("active", on);
      o.label.classList.toggle("active", on);
      if (o.orbit) o.orbit.material.opacity = on ? 0.75 : 0.22;
    });
  }

  function showInfo(o) {
    const d = o.data;
    infoPanel.innerHTML = "";

    const close = document.createElement("button");
    close.type = "button";
    close.className = "info-close";
    close.setAttribute("aria-label", "닫기");
    close.textContent = "✕";
    close.addEventListener("click", overview);

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = d.type;

    const title = document.createElement("h3");
    title.textContent = (d.icon || "🪐") + " " + d.name;

    const desc = document.createElement("p");
    desc.className = "info-desc";
    desc.textContent = d.desc;

    const facts = document.createElement("dl");
    facts.className = "info-facts";
    d.facts.forEach(([k, v]) => {
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v;
      facts.append(dt, dd);
    });

    infoPanel.append(close, tag, title, desc, facts);

    // 이 행성 문제 풀기 (태양계 페이지와 같은 문제·같은 팝업)
    if (typeof planetQuiz !== "undefined" && typeof QuizModal !== "undefined" && planetQuiz[d.id]) {
      const ids = Object.keys(planetQuiz);
      const items = ids.map(id => ({
        title: "🪐 " + planetQuiz[id].name + " 문제",
        q: planetQuiz[id].q, options: planetQuiz[id].options,
        answer: planetQuiz[id].answer, explain: planetQuiz[id].explain
      }));
      const quizBtn = document.createElement("button");
      quizBtn.type = "button";
      quizBtn.className = "info-quiz";
      quizBtn.textContent = "❓ " + d.name + " 문제 풀기";
      quizBtn.addEventListener("click", () => QuizModal.open(items, ids.indexOf(d.id)));
      infoPanel.appendChild(quizBtn);
    }
    infoPanel.hidden = false;
  }

  // 조작 막대
  let timeScale = 1, paused = false, showLabels = true;
  const playBtn = document.getElementById("btn-play");
  const speedRange = document.getElementById("speed-range");
  const speedLabel = document.getElementById("speed-label");

  playBtn.addEventListener("click", () => {
    paused = !paused;
    playBtn.textContent = paused ? "▶ 재생" : "⏸ 멈춤";
  });
  speedRange.addEventListener("input", () => {
    timeScale = Math.pow(10, (speedRange.value - 50) / 50);   // 0.1배 ~ 10배
    speedLabel.textContent = (timeScale < 1 ? timeScale.toFixed(2) : timeScale.toFixed(1)) + "배";
  });
  document.getElementById("chk-orbits").addEventListener("change", e => {
    planetObjs.forEach(o => { o.orbit.visible = e.target.checked; });
  });
  document.getElementById("chk-labels").addEventListener("change", e => {
    showLabels = e.target.checked;
  });
  document.getElementById("btn-home").addEventListener("click", overview);

  // =====================================================================
  // 9. 행성 고르기 · 카메라 따라가기
  // =====================================================================
  const pickables = allObjs.map(o => o.mesh);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downAt = null;

  function pickAt(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables, false)[0];
    return hit ? hit.object.userData.target : null;
  }
  renderer.domElement.addEventListener("pointerdown", e => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener("pointerup", e => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
    downAt = null;
    if (moved > 5) return;            // 드래그였으면 고르지 않음
    const target = pickAt(e);
    if (target) focusOn(target);
  });
  renderer.domElement.addEventListener("pointermove", e => {
    if (e.buttons) return;
    renderer.domElement.style.cursor = pickAt(e) ? "pointer" : "";
  });

  let focus = null, mode = "free", moveTime = 0;
  const offset = new THREE.Vector3(), last = new THREE.Vector3(), want = new THREE.Vector3();
  const p = new THREE.Vector3(), delta = new THREE.Vector3();

  function focusOn(o) {
    focus = o;
    mode = "moving";
    moveTime = 0;
    o.holder.getWorldPosition(p);
    const dist = o.radius * 4.5 + 5;
    offset.copy(camera.position).sub(p);
    offset.y = Math.max(offset.y, offset.length() * 0.3);   // 살짝 위에서 내려다보게
    offset.setLength(dist);
    setActive(o);
    showInfo(o);
  }

  function overview() {
    focus = null;
    mode = "home";
    setActive(null);
    infoPanel.hidden = true;
  }

  function updateCamera(dt) {
    if (focus && mode === "moving") {
      moveTime += dt;
      focus.holder.getWorldPosition(p);
      want.copy(p).add(offset);
      camera.position.lerp(want, 0.07);
      controls.target.lerp(p, 0.12);
      if (moveTime > 1.6 || (camera.position.distanceTo(want) < 0.15 && controls.target.distanceTo(p) < 0.05)) {
        camera.position.copy(want);
        controls.target.copy(p);
        last.copy(p);
        mode = "follow";
      }
    } else if (focus && mode === "follow") {
      // 행성이 움직인 만큼 카메라도 같이 움직임 (그 안에서 자유롭게 돌려 볼 수 있음)
      focus.holder.getWorldPosition(p);
      delta.copy(p).sub(last);
      camera.position.add(delta);
      controls.target.add(delta);
      last.copy(p);
    } else if (mode === "home") {
      camera.position.lerp(HOME_CAM, 0.05);
      controls.target.lerp(ORIGIN, 0.08);
      if (camera.position.distanceTo(HOME_CAM) < 0.3) mode = "free";
    }
  }

  // 이름표를 3D 위치에 맞춰 화면에 놓기
  const tmp = new THREE.Vector3();
  function updateLabels() {
    const w = container.clientWidth, h = container.clientHeight;
    allObjs.forEach(o => {
      const el = o.label;
      if (!showLabels) { el.style.display = "none"; return; }
      o.holder.getWorldPosition(tmp);
      tmp.y += o.radius * 1.25;
      tmp.project(camera);
      if (tmp.z > 1 || tmp.z < -1) { el.style.display = "none"; return; }
      el.style.display = "";
      el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, -100%)`;
    });
  }

  // =====================================================================
  // 10. 움직이기 (매 화면마다)
  // =====================================================================
  const clock = new THREE.Clock();
  const DAYS_PER_SEC = 365 / 24;   // 1배 속도에서 지구가 24초에 한 바퀴
  let simDays = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const k = paused ? 0 : timeScale;
    simDays += dt * k * DAYS_PER_SEC;

    planetObjs.forEach(o => {
      const a = o.angle0 + (simDays / o.data.periodDays) * Math.PI * 2;
      o.holder.position.set(Math.cos(a) * o.data.distance, 0, -Math.sin(a) * o.data.distance);
      o.mesh.rotation.y += dt * k * o.spin;
      if (o.clouds) o.clouds.rotation.y += dt * k * o.spin * 1.15;
      if (o.moonPivot) o.moonPivot.rotation.y += dt * k * 1.2;
    });

    sunMesh.rotation.y += dt * k * 0.05;
    sunGlow.scale.setScalar(26 + Math.sin(t * 1.7) * 0.8);       // 태양이 숨 쉬듯 빛남
    sunHalo.material.opacity = 0.4 + Math.sin(t * 1.1) * 0.07;
    belt.rotation.y += dt * k * 0.03;
    starsBright.material.opacity = 0.75 + Math.sin(t * 0.9) * 0.25;   // 밝은 별 반짝임
    sky.rotation.y += dt * 0.002;

    updateCamera(dt);
    controls.update();
    renderer.render(scene, camera);
    updateLabels();
  }
  animate();
})();
