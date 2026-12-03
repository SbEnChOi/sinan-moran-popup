// 신안모란 11단지 · 우리 동네 팝업북 (겨울 저녁)
// 배치는 OpenStreetMap에서 뽑은 실제 단지 모양(site.js). 조각은 pieces.js, 받침 코드는 harness.js(스킬 그대로).
//
// PAPER SPEC
// BRIEF    "우리 동네를 팝업북처럼": 군포 산본 신안모란 11단지(1151~1158동, 15~23층), 겨울 저녁, 눈, 창문 불빛.
//          꼭 넣을 것: 아파트 8개 동, 놀이터, 노인정, 자전거 보관소, 나무. 브라우저 3D, 걸어 다니는 캐릭터.
// SUBJECT  눈 덮인 아파트 단지가 책장에서 일어선다. 첫눈에 보이는 것: 불 켜진 창이 층층이 박힌 크림색 동들과
//          옆벽의 큰 동 번호, 그 사이 놀이터에 선 빨간 패딩의 아이.
// STOCK    카드스톡(벽·나무), 얇은 흰 종이(눈 모자), 땅은 차가운 회청 종이; 섬유는 조용히.
// PALETTE  땅 #dfe4ee/#f1f4f9(눈), 리드 #ebe1cd 크림 벽 + #b2513b 벽돌 띠, 강조 #ffc45a 창 불빛 · #3d7280 청록,
//          잉크 #2e2430, 그림자 #2e3a8e 남보라, 원경 안개 #1c2658.
// LIGHT    창백한 푸른 달빛 키(측면 위), 앞 채움 0.45, 남보라 그림자; 창문 발광 1.45, 가로등·현관 따뜻한 웅덩이.
// LENS     fov 26, 47도 내려다봄, 선명 띠 ~40 %, 최대 블러 18 px, 아래 가장자리에 큰 나무가 흐리게 걸침.
// FORMAT   16:9(1600x900 검토), 다른 비율은 harness가 맞춤.
// GROUND   눈(푸른 물결 얼룩), 제설된 단지 도로(바퀴 자국, 양쪽 눈둑), 바깥 큰길, 놀이터 고무바닥, 발자국 길.
// LAYOUT   실제 배치 그대로. 이끄는 선 = 단지 안 대각선 길(상가 앞 → 놀이터 옆). 아이는 놀이터 오른쪽 아래.
// MOTION   책장 펴짐: 가까운 카드부터 일어섬(harness 기본). 나무는 아주 약하게 흔들림.
// LIFE     내리는 눈, 옥상에서 피어나는 김, 고양이(어슬렁), 까치(쪼다 흩어짐), 가끔 지나가는 새 떼.
// TYPES    아파트·상가·노인정·유치원 = box fold, 나무 = 교차 카드, 눈더미 = 겹친 돛, 소품·동물 = 단일 카드.
// SOUND    harness 기본 종이 소리만.
// BANNED   회색·검정 그림자, 매끈한 CG 면, 예제 마을 조각·색, 강, 모서리가 칼날처럼 보이는 카드.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';
import { SITE } from './site.js';
import * as K from './pieces.js';
const { C, D } = K;

// ---- 1. 빛: 이 세계의 저녁(winter)과 눈 온 낮(snowday) ---------------------------------------------------------
const moods = { ...MOODS,
  winter: { key: '#c2ceff', ki: 1.45, fill: '#7a8ad0', fi: 0.62, sky: '#3a4aa8', skyG: '#22243e', si: 0.7, leak: '#2a3a7e', wrap: 0.4, glow: 1.3, lamp: 7,
    post: { exposure: 0.88, tint: [0.98, 0.98, 1.03], saturation: 1.05, haze: '#1c2658', hazeStart: 22, hazeEnd: 75, hazeAmount: 0.75, vignette: 0.12, vignetteColor: '#0c1030', shadowTint: '#182256', shadowLift: 0.04 } },
  snowday: { key: '#fbf0e0', ki: 3.0, fill: '#a4bbe0', fi: 0.95, sky: '#e8eefa', skyG: '#8a90a8', si: 0.5, leak: '#6c84b0', glow: 0.35,
    post: { exposure: 0.86, tint: [1.0, 1.0, 1.02], saturation: 0.95, haze: '#aab4c8', hazeStart: 34, hazeEnd: 95, hazeAmount: 0.3, vignette: 0.04, vignetteColor: '#5a6488' } },
};
const HERO_AT = [3.6, 7.0];
const H = createHarness({ ground: C.ground, stock: '#eef1f6', mood: 'winter', moods, play: true,
  view: { pitch: 47, dist: 84, target: [1.5, 2.0, -0.8] }, testView: { dist: 34, target: [1, 2, -2] },
  bounds: { x0: -70, x1: 70, z0: -66, z1: 46 },
  walkArea: { x0: -21, x1: 21, z0: -14, z1: 19 }, camBox: { x0: -3, x1: 5, z0: -3, z1: 5 }, subject: HERO_AT,
  // 성능: 초점 흐림 탭 40 -> 24(생성 시에만 바뀌는 셰이더 상수), 화면 접촉 그늘(SSAO) 끔, 샤픈 끔 (three-js.md 9장의 저사양 단계)
  lens: { taps: 24, ao: 0, sharpen: 0 } });
const { walk, flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// ---- 2. 기하 도우미: 도로 거리, 건물 발자국, 다각형 안쪽 ---------------------------------------------------------
const segD = (x, z, pts) => { let d = Infinity; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], vx = pts[i + 1][0] - ax, vz = pts[i + 1][1] - az, L2 = vx * vx + vz * vz || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2)); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };
const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const HALF = { secondary: 2.6, tertiary: 2.0, residential: 1.4, living_street: 1.3, service: 1.0 };
const ROADS = [...SITE.roads.map((pts, i) => ({ pts, half: i === 0 ? 1.5 : 1.2, inner: true })), ...SITE.streets.map((s) => ({ pts: s.pts, half: HALF[s.kind] ?? 1, name: s.name, kind: s.kind }))];
const roadDist = (x, z) => { let d = Infinity; for (const r of ROADS) d = Math.min(d, segD(x, z, r.pts) - r.half); return d; };
const FOOT = [];   // { c, w, d, yaw }
const inFoot = (x, z, m = 0) => FOOT.some(({ c, w, d, yaw }) => { const dx = x - c[0], dz = z - c[1], lx = dx * Math.cos(yaw) - dz * Math.sin(yaw), lz = dx * Math.sin(yaw) + dz * Math.cos(yaw); return Math.abs(lx) < w / 2 + m && Math.abs(lz) < d / 2 + m; });
const PLAY = SITE.play, inPlay = (x, z) => inPoly(x, z, PLAY);
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => roadDist(x, z) > 0.5 + m && !inFoot(x, z, 0.9 + m) && !inPlay(x, z) && keepOut.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
// 건물 정면 좌표계: u = 정면을 따라, v = 바깥(카메라 쪽)
const along = (b, u, v) => { const ca = Math.cos(b.yaw), sa = Math.sin(b.yaw); return [b.hinge[0] + u * ca + v * sa, b.hinge[1] - u * sa + v * ca]; };

// ---- 3. 인쇄된 땅 --------------------------------------------------------------------------------------------
const offsetLine = (pts, o) => pts.map(([x, z], i) => { const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(pts.length - 1, i + 1)], tx = bx - ax, tz = bz - az, n = Math.hypot(tx, tz) || 1; return [x - tz / n * o, z + tx / n * o]; });
const densify = (pts, step = 0.6) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } out.push(pts[pts.length - 1].slice()); return out; };
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {   // ppu 30: 길 가장자리 계단 무늬 방지
  washes(['#c9d3e6', '#d8dff0', '#e9edf6', '#c2cbe0']);
  // 공원: 더 깨끗한 눈, 작은 나무 그림자 점
  for (const pts of Object.values(SITE.parks)) { torn(pts, P2.rgba('#eef2f9', 0.85)); }
  // 단지 경계: 연석 + 그 안쪽은 더 하얀 눈
  torn(SITE.complex, P2.rgba(C.snow, 0.75));
  line([...SITE.complex, SITE.complex[0]], 0.32, P2.rgba('#8f95ab', 0.75));
  // 바깥 큰길과 골목: 눈둑 → 젖은 아스팔트 → 바퀴 자국, 큰길엔 노란 중앙선
  const road = (r) => {
    const pts = densify(r.pts);
    torn(bandOf(pts, r.half + 0.55), C.bank);
    torn(bandOf(pts, r.half), r.inner ? C.slush : C.asphalt, 'rgba(240,244,250,0.6)');
    for (const s of [-1, 1]) line(offsetLine(pts, s * r.half * 0.42), r.half * 0.3, P2.rgba(r.inner ? '#7b8196' : '#5d6274', 0.55));
    if (r.kind === 'secondary' || r.kind === 'tertiary') { line(offsetLine(pts, 0.1), 0.1, C.lane); line(offsetLine(pts, -0.1), 0.1, C.lane); }
  };
  for (const r of ROADS.filter((r) => !r.inner)) road(r);
  for (const r of ROADS.filter((r) => r.inner)) road(r);
  // 주차 칸 선(주차 통로 양옆)
  for (const i of [1, 5]) { const pts = densify(SITE.roads[i], 1.5); for (const s of [-1, 1]) for (let k = 1; k < pts.length - 1; k++) { const [x, z] = pts[k], [x2, z2] = pts[k + 1], tx = x2 - x, tz = z2 - z, n = Math.hypot(tx, tz) || 1, nx = -tz / n * s, nz = tx / n * s;
    line([[x + nx * 1.35, z + nz * 1.35], [x + nx * 2.9, z + nz * 2.9]], 0.08, P2.rgba(C.line, 0.7)); } }
  // 놀이터: 고무 바닥(빨강·초록), 그 위에 녹다 만 눈 조각
  torn(PLAY, C.rubber);
  { const c = PLAY.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]); torn(PLAY.map(([x, z]) => [c[0] + (x - c[0]) * 0.55, c[1] + (z - c[1]) * 0.55]), C.rubberB);
    for (let k = 0; k < 9; k++) { const x = c[0] + (rnd() - 0.5) * 5, z = c[1] + (rnd() - 0.5) * 8; if (!inPoly(x, z, PLAY)) continue; const r = 0.8 + rnd() * 1.1; torn(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i / 10 * 6.28) * r * (0.8 + rnd() * 0.4), z + Math.sin(i / 10 * 6.28) * r * 0.7]), P2.rgba(C.snow, 0.9)); } }
  // 현관에서 길까지 밟힌 눈길(살짝 어둡고 푸르다)과 발자국
  for (const b of SITE.buildings) { const n = Math.max(1, Math.round(b.w / 5));
    for (let i = 0; i < n; i++) { const u = (b.gableFront ? 0 : (i + 0.5) / n * b.w - b.w / 2), [x0, z0] = along(b, u, 0.2);
      let best = null; for (const r of SITE.roads) for (const p of densify(r, 0.8)) { const d = Math.hypot(p[0] - x0, p[1] - z0); if (!best || d < best.d) best = { d, p }; }
      if (!best || best.d > 9) continue; const [x1, z1] = best.p, mid = [(x0 + x1) / 2 + (rnd() - 0.5) * 1.2, (z0 + z1) / 2 + (rnd() - 0.5) * 1.2], path = P2.pathLine([[x0, z0], mid, [x1, z1]]).pts;
      line(path, 0.75, P2.rgba('#c3cadc', 0.85));
      for (let k = 0; k < path.length; k += 1) { const [x, z] = path[k]; g.fillStyle = P2.rgba('#a4acc4', 0.6); g.beginPath(); g.ellipse(X(x + (k % 2 ? 0.14 : -0.14)), Z(z), 0.07 * ppu, 0.11 * ppu, 0, 0, 7); g.fill(); } } }
  // 눈 결: 바람에 쌓인 물결선과 반짝이 점
  drifts((x, y) => { if (rnd() < 0.55) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#b8c2da' : '#ffffff', 0.7); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x, y - 3, x + 6, y); g.stroke(); }
    else { g.fillStyle = rnd() < 0.6 ? '#ffffff' : '#c4cde3'; g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); } });
}, { ppu: 30 });

// ---- 4. 건물: box fold. 정면 = 층층이 불 켜진 창, 옆벽 = 큰 동 번호, 지붕 = 눈 ---------------------------------
const BANDS = { 1151: C.brick, 1152: C.teal, 1153: C.brick, 1154: C.plum, 1155: C.teal, 1156: C.brick, 1157: C.plum, 1158: C.teal };
const LIFE = { vents: [], creatures: [] };
let lampsLeft = 14;
const lamp = (x, y, z, k = 1, d = 9) => { if (lampsLeft-- > 0) H.lamp(x, y, z, k, d); };
function apartment(b, { res = 2, main = true } = {}) {
  const floors = b.floors, wallH = K.wallHOf(floors), roofH = 0.3, band = BANDS[b.name] || [C.brick, C.teal, C.plum][(+b.name || 0) % 3];
  const coresOf = (len) => Math.max(1, Math.round(len / 4.5));
  const facade = (len) => K.paintFacade({ floors, band, label: main ? '신안' : '', num: main ? b.name : '', cores: coresOf(len) });
  const end = K.paintEnd({ floors, band, num: b.name });
  const print = H.cardOpts(b.hinge[0], b.hinge[1], 1, null, res);
  const node = boxFold({ w: b.w, d: b.d, wallH, roofH, overhang: 0.15, paper: H.paper, seed: +b.name || 7, print,
    paints: { front: b.gableFront ? end : facade(b.w), gable: b.gableFront ? facade(b.d) : end, roof: K.paintRoofSnow(band) } });
  if (main) {   // 옥상 물탱크실: 지붕마루에 붙어 함께 접힌다. 겨울 저녁 보일러 김이 피어오른다
    const rt = makeCard(P2.shape.rect(1.9, 1.1), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', folds: ['bottom'], seed: +b.name + 3, pxPerUnit: 60, effects: print.effects, paint: K.paintRooftop(b.name, band) });
    rt.position.set(Math.min(b.w * 0.18, 1.2), -roofH * 0.2, 0); node.userData.ridge.add(rt);
    LIFE.vents.push({ object: rt, offset: [0.5, 1.1, 0] });
  }
  const h = popup(null, null, { node, height: wallH + roofH, x: b.hinge[0], z: b.hinge[1], yaw: b.yaw });
  h.group.name = `apt ${b.name}`;
  H.glowing(h.group);
  FOOT.push({ c: b.c, w: b.w, d: b.d, yaw: b.yaw });
  return h;
}
function facility(f, { wallH, roofH, front, gable, roof }) {
  const n = [Math.sin(f.yaw), Math.cos(f.yaw)], hx = f.c[0] + n[0] * f.d / 2, hz = f.c[1] + n[1] * f.d / 2;
  const node = boxFold({ w: f.w, d: f.d, wallH, roofH, overhang: 0.2, paper: H.paper, seed: 500 + FOOT.length, print: H.cardOpts(hx, hz, 1, null, 1.8), paints: { front, gable, roof } });
  const h = popup(null, null, { node, height: wallH + roofH, x: hx, z: hz, yaw: f.yaw });
  H.glowing(h.group); FOOT.push({ c: f.c, w: f.w, d: f.d, yaw: f.yaw });
  return { h, hinge: [hx, hz], yaw: f.yaw, w: f.w };
}
walk.block((x, z) => inFoot(x, z, 0.35));

// ---- 5. 주인공: 빨간 패딩에 털모자 쓴 아이 (앞 카드 + 뒤에 선 옆 카드 = T, 서로 베지 않게 층을 나눔) ---------------
function kidDoll() {
  const THREE = H.THREE, g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 72, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => { const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } }); return out; }, pts);
  const plain = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(); P.innerShade(P2.shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const coat = '#d9482f', coatSide = '#b93d29', quilt = '#a8341f', scarf = '#f0c04a', hat = '#2f5f8a', pants = '#343a5a', boot = '#5a3426', skin = '#f6dfc4', hair = '#3a2418', mitt = '#f0c04a';
  const Z = { hat: 0.16, face: 0.08, coat: 0, legs: -0.16 };
  // 몸통: 누빔 패딩(가로 누빔선), 목도리, 지퍼, 주머니
  const coatFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(coat); D.rect(gg, -0.4, 0, 0.8, 1.28, 0.24);
    gg.fillStyle = ink(quilt, 'print'); for (let k = 1; k < 5; k++) D.rect(gg, -0.4, k * 0.25, 0.8, 0.035);
    gg.fillStyle = ink('#8a2a1a', 'print'); D.rect(gg, -0.015, 0, 0.03, 1.1);
    gg.fillStyle = ink(P2.shade(coat, -0.12)); D.rect(gg, -0.33, 0.2, 0.2, 0.18, 0.05); D.rect(gg, 0.13, 0.2, 0.2, 0.18, 0.05);
    gg.fillStyle = ink(scarf); D.rect(gg, -0.32, 1.06, 0.64, 0.22, 0.1); D.rect(gg, 0.08, 0.6, 0.18, 0.52, 0.05);
    gg.fillStyle = ink('#c8452d', 'print'); D.rect(gg, 0.08, 0.68, 0.18, 0.05); D.rect(gg, 0.08, 0.8, 0.18, 0.05);
  }, { w: 0.85, h: 1.3, name: 'coat' });
  const coatY = 0.78, cx = ext(coatFront), coatTop = coatY + cx.y1;
  card(coatFront, 401, { y: coatY, z: Z.coat, back: plain(P2.shade(coat, -0.08)), name: 'coat' });
  const coatSidePiece = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(coatSide); D.rect(gg, -0.26, 0, 0.52, 1.24, 0.2); gg.fillStyle = ink(quilt, 'print'); for (let k = 1; k < 5; k++) D.rect(gg, -0.26, k * 0.25, 0.52, 0.03); }, { w: 0.55, h: 1.3, name: 'coat side' });
  const TORSO = 0.32, coatSideZ = behind(coatSidePiece, Z.coat), coatBack = Z.coat - T / 2 - GAP - TORSO;
  card(coatSidePiece, 402, { y: 0.8, z: coatSideZ, ry: PROFILE, name: 'coat side', cut: band(coatSidePiece[0], coatBack - coatSideZ, 9, 0) });
  // 다리: 바지 + 겨울 부츠(털 테두리)
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(pants); D.rect(gg, -0.1, 0.2, 0.2, 0.78, 0.05); gg.fillStyle = ink(boot); D.rect(gg, -0.13, 0, 0.26, 0.3, 0.07); gg.fillStyle = ink('#efe6d6'); D.rect(gg, -0.13, 0.26, 0.26, 0.07, 0.03); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(pants, -0.08)); D.rect(gg, -0.1, 0.2, 0.2, 0.78, 0.05); gg.fillStyle = ink(boot); D.rect(gg, -0.1, 0, 0.32, 0.3, 0.08); gg.fillStyle = ink('#efe6d6'); D.rect(gg, -0.1, 0.26, 0.22, 0.07, 0.03); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => { const hip = new THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip); const side = legSide(i);
    card(legFront(i), 410 + i, { y: -0.97, parent: hip, name: `leg ${i}` }); card(side, 420 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` }); return hip; });
  // 머리: 추위에 빨개진 볼
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.38);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.3, 0.52, 0.6, 0.12, 0.06);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.36, 0.045, 0.055); D.ell(gg, 0.12, 0.36, 0.045, 0.055);
    gg.fillStyle = ink('#f08a7a', 'print'); D.ell(gg, -0.2, 0.24, 0.07, 0.05); D.ell(gg, 0.2, 0.24, 0.07, 0.05);
    gg.fillStyle = ink('#8a3a22', 'print'); D.ell(gg, 0, 0.17, 0.06, 0.035);
  }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 404, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hatY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38); gg.fillStyle = ink(hair); D.ell(gg, -0.12, 0.44, 0.24, 0.32);
    gg.fillStyle = ink('#f08a7a', 'print'); D.ell(gg, 0.12, 0.26, 0.06, 0.05); gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.36, 0.03, 0.045); }, { w: 0.75, h: 0.8, name: 'head side' });
  const headSideZ = behind(headSide, Z.face);
  card(headSide, 405, { y: headY, z: headSideZ, ry: PROFILE, name: 'head side', cut: band(band(headSide[0], coatTop + GAP - headY, hatY - GAP - headY), ext(headSide).x1 - 0.42, 9, 0) });
  // 털모자: 남색 + 흰 방울 + 겨자색 줄
  const hatPiece = (c) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.35, 0, 0.7, 0.38, 0.17); gg.fillStyle = ink(P2.shade(c, -0.25)); D.rect(gg, -0.36, 0, 0.72, 0.11, 0.04);
    gg.fillStyle = ink(scarf, 'print'); D.rect(gg, -0.35, 0.19, 0.7, 0.05); gg.fillStyle = ink('#f6f1e6'); D.ell(gg, 0, 0.45, 0.14, 0.13); }, { w: 0.75, h: 0.62, name: 'hat' });
  card(hatPiece(hat), 406, { y: hatY, z: Z.hat, name: 'hat' });
  // 옆 카드는 모자 몸통만(방울 아래에서 자름): 정면에서 옆 카드 방울이 가는 막대처럼 솟아 보였다
  const hatSide = hatPiece(P2.shade(hat, -0.08)); card(hatSide, 407, { y: hatY, z: behind(hatSide, Z.face), ry: PROFILE, name: 'hat side', cut: band(band(hatSide[0], -1, 0.2), ext(hatSide).x1 - 0.26, 9, 0) });
  // 팔: 패딩 소매 + 노란 벙어리장갑
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.11, 0.16, 0.22, 0.64, 0.1); gg.fillStyle = ink(quilt, 'print'); D.rect(gg, -0.11, 0.42, 0.22, 0.03); gg.fillStyle = ink(mitt); D.ell(gg, 0, 0.1, 0.1, 0.1); }, { w: 0.3, h: 0.85, name });
  const shoulderX = cx.x1 + ext(armArt(coat, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => { const sh = new THREE.Group(); sh.position.set(x, 1.98, Z.coat); body.add(sh); const side = armArt(coatSide, `arm ${i} side`);
    card(armArt(coat, `arm ${i}`), 430 + i, { y: -0.8, parent: sh, name: `arm ${i}` }); card(side, 440 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side`, cut: band(side[0], -1, 0.55) }); return sh; });
  // 걸음: 디딘 발은 걸은 거리에 비례(미끄러지지 않음), 팔은 반대로, 몸은 살짝 튐 — 회전만
  const legLen = 0.97, stepLen = 1.0, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => { const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1; arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7; body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait; };
  return g;
}
const placeHero = (x, z) => { const doll = kidDoll(), h = popup(null, null, { node: doll, height: 3.5, x, z, sway: 0.2, scale: 1.2 }); H.setHero(h, { stride: doll.userData.stride }); return h; };

// ---- 6. ?test: 재료 시험 카드 (아파트 한 동 + 나무 + 소품 + 아이) -------------------------------------------------
let rnd = P2.rng(11);
if (flags.TEST) {
  placeHero(1.5, 0.5);
  apartment({ name: '1158', floors: 15, c: [-3, -4.5], hinge: [-3, -3], yaw: 0.15, w: 8, d: 3, gableFront: false }, { res: 2 });
  popup(...K.pine(rnd, { h: 5.5, w: 3.6 }), { x: 5.5, z: -3, cross: true, sway: 0.4 });
  popup(...K.bareTree(rnd, { h: 6, w: 4.2, berries: true }), { x: 8.5, z: -6, cross: true, sway: 0.4 });
  popup(...K.snowman(), { x: 4, z: 1.8, scale: 1.1 }); popup(...K.car('#4f6f9a'), { x: -3.5, z: 2.6, scale: 1.2 });
  popup(...K.lampPost(), { x: 2.6, z: -1, scale: 0.9 }); lamp(2.6, 3.4, -0.7, 0.8, 9);
  popup(...K.bikeShelter(), { x: -7.5, z: 1.5, yaw: 0.2 });
} else buildWorld();

// ---- 7. 세계 ----------------------------------------------------------------------------------------------------
function buildWorld() {
  // 7a. 단지 8개 동(실제 배치)과 시설
  for (const b of SITE.buildings) apartment(b, { res: 2, main: true });
  const F = SITE.facilities;
  const shops = facility(F.commercial, { wallH: 2.8, roofH: 0.5, front: K.paintShops(2.8), gable: K.paintPlain('#d9d1c4', C.plum), roof: K.paintRoofSnow(C.plum) });
  const senior = facility(F.yes, { wallH: 2.4, roofH: 1.2, front: K.paintSenior(2.4), gable: K.paintPlain('#b9705a', '#7a4030'), roof: K.paintRoofSnow('#6a4a5a') });
  const kinder = facility(F.kindergarten, { wallH: 2.4, roofH: 1.0, front: K.paintKinder(2.4), gable: K.paintPlain('#f0d9a2', C.red), roof: K.paintRoofSnow(C.red) });
  for (const f of [shops, senior, kinder]) { const [x, z] = along(f, 0, 0.9); lamp(x, 2.2, z, 0.8, 8); }
  // 옆 단지: 화면이 닿는 곳만, 조금 거칠게
  for (const b of SITE.neighbours) if (H.inReach(b.c[0], b.c[1], 0.2, 4)) apartment(b, { res: 0.8, main: false });

  // 7b. 주인공과 놀이터
  const hero = placeHero(...HERO_AT); mark(...HERO_AT, 2.2);
  H.spots.play = [0.4, 11]; H.spots.hero = HERO_AT;
  popup(...K.lampPost(), { x: HERO_AT[0] + 1.6, z: HERO_AT[1] - 1.2, scale: 0.9 }); lamp(HERO_AT[0] + 1.6, 3.3, HERO_AT[1] - 0.9, 1, 10); mark(HERO_AT[0] + 1.6, HERO_AT[1] - 1.2, 0.8);
  const P = [
    [K.slide(), -0.6, 9.4, 0.25, 1.0], [K.swing(), 1.4, 13.2, 0.3, 0.95], [K.springRider(), -1.6, 12.4, -0.2, 1.1],
    [K.springRider(), 2.6, 9.6, 0.2, 1.0], [K.snowman(), 2.9, 11.6, -0.2, 1.05], [K.bench(), -2.4, 8.6, 0.35, 0.9],
  ];
  for (const [pc, x, z, yaw, s] of P) { popup(...pc, { x, z, yaw, scale: s, solid: 0.6 }); mark(x, z, 1.4); }
  walk.solid(-0.6, 9.4, 1.4); walk.solid(1.4, 13.2, 1.6);
  // 놀이터 테두리 회양목
  for (const [x, z, yaw] of [[-3.6, 10.2, 1.2], [4.8, 12.2, 1.2], [-2.0, 15.4, 0.3]]) if (!inFoot(x, z, 0.4)) { popup(...K.hedge(rnd, { w: 3.2 }), { x, z, yaw: yaw + (rnd() - 0.5) * 0.2, sway: 0.2 }); mark(x, z, 1.5); }

  // 7c. 동마다 현관 앞 작은 장면 (자전거 보관소, 분리수거함, 벤치, 생울타리) — 같은 조합 반복 없이
  const SCENES = { 1158: ['bike', 'bins', 'hedge'], 1157: ['bins', 'bench', 'hedge'], 1155: ['bike', 'hedge'], 1156: ['bins', 'hedge'], 1154: ['bench', 'hedge'], 1153: ['bike', 'bins'], 1152: ['hedge', 'bench'], 1151: ['bins', 'bike'] };
  const prop = (k) => k === 'bike' ? K.bikeShelter() : k === 'bins' ? K.bins() : k === 'bench' ? K.bench() : K.hedge(rnd, { w: 3.4 });
  for (const b of SITE.buildings) {
    const kinds = SCENES[b.name] || [], span = b.gableFront ? b.w + 2 : b.w;
    kinds.forEach((k, i) => {
      for (const v of [2.0, 2.8, 3.6]) for (const du of [0, 1.5, -1.5]) {
        const u = (i - (kinds.length - 1) / 2) * span / (kinds.length + 0.5) + du, [x, z] = along(b, u, v);
        if (!free(x, z, 0.2) || !H.inReach(x, z, 0.1, 1)) continue;
        popup(...prop(k), { x, z, yaw: b.yaw + (rnd() - 0.5) * 0.25, scale: k === 'hedge' ? 1 : 0.95, solid: 0.8, sway: k === 'hedge' ? 0.2 : 0 }); mark(x, z, k === 'bike' ? 2.6 : 1.8); return;
      }
    });
    // 현관 등: 앞쪽 동만 (빛 개수는 고정)
    if (b.hinge[1] > -2) { const [x, z] = along(b, 0, 0.8); lamp(x, 1.4, z, 0.7, 7); }
  }

  // 7d. 주차된 차: 주차 통로 양옆
  const CARS = ['#e8e4dc', '#4f6f9a', '#2e2a36', '#c8452d', '#9aa0ae', '#e8e4dc', '#4f7a5a'];
  let ci = 0;
  for (const i of [1, 5, 3, 0]) { const pts = densify(SITE.roads[i], 3.1);
    for (let k = 1; k < pts.length - 1; k++) for (const s of [-1, 1]) {
      const [x0, z0] = pts[k], [x2, z2] = pts[k + 1], tx = x2 - x0, tz = z2 - z0, n = Math.hypot(tx, tz) || 1, x = x0 - tz / n * s * 2.3, z = z0 + tx / n * s * 2.3;
      if (rnd() < 0.3 || inFoot(x, z, 0.6) || inPlay(x, z) || keepOut.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r) || !H.inReach(x, z, 0.1, 1)) continue;
      popup(...K.car(CARS[ci++ % CARS.length]), { x, z, scale: 0.9 + rnd() * 0.15, solid: 1.0 }); mark(x, z, 1.6);
    } }

  // 7e. 가로등: 단지 길을 따라
  for (const i of [0, 2, 3]) { const pts = densify(SITE.roads[i], 8);
    for (let k = 1; k < pts.length; k++) { const [x0, z0] = pts[k - 1], [x1, z1] = pts[k], tx = x1 - x0, tz = z1 - z0, n = Math.hypot(tx, tz) || 1, x = x1 + tz / n * 1.9, z = z1 - tx / n * 1.9;
      if (!free(x, z, 0) || !H.inReach(x, z, 0.1, 2)) continue; popup(...K.lampPost(), { x, z, scale: 0.85, solid: 0.3 }); lamp(x, 3.0, z + 0.3, 1.1, 10); mark(x, z, 1.2); } }

  // 7f. 치운 눈더미(겹친 돛)와 까치·고양이
  for (const r of [SITE.roads[0], SITE.roads[1], SITE.roads[2]]) for (const end of [r[0], r[r.length - 1]]) {
    for (const [dx, dz] of [[2.4, 0.6], [-2.4, 0.6], [0.6, 2.6], [0.6, -2.6]]) { const x = end[0] + dx, z = end[1] + dz;
      if (!free(x, z, 0.3) || !H.inReach(x, z, 0.1, 1)) continue;
      H.stack(x, z, [0, 1, 2].map((k) => ({ pts: K.snowSail(rnd, { w: 3.2 - k * 0.5, h: 1.5 - k * 0.3, k })[0], paint: K.snowSail(rnd, { k })[1], d: k * 0.45, dx: (k - 1) * 0.3 })), { solid: 0.8 }); mark(x, z, 2); break; } }
  const critters = [['cat', -9.5, 1.0], ['cat', 9.0, 4.6], ['magpie', -4.0, -5.0], ['magpie', 6.6, -7.5], ['magpie', 0.8, 2.6]];
  for (const [k, x0, z0] of critters) { let x = x0, z = z0; for (let t = 0; t < 8 && !free(x, z, 0); t++) { x = x0 + (rnd() - 0.5) * 4; z = z0 + (rnd() - 0.5) * 4; }
    const h = popup(...(k === 'cat' ? K.cat(rnd() < 0.5 ? '#d98a3e' : '#8f8172') : K.magpie()), { x, z, scale: k === 'cat' ? 1.2 : 1.0 }); LIFE.creatures.push([h, k === 'cat' ? 'pet' : 'peck']); mark(x, z, 1); }

  // 7g. 나무: 단지 경계 화단(안쪽으로 1.7), 그다음 빈 땅을 느린 잡음으로 채움(숲·무리·빈터)
  const trees = [];
  const tree = (x, z, s = 1, kind = null) => {
    const r = rnd(), k = kind || (r < 0.5 ? 'pine' : r < 0.85 ? 'bare' : 'berry');
    const [pts, paint] = k === 'pine' ? K.pine(rnd, { h: 5 + rnd() * 2, w: 3.4 + rnd() * 1.2 }) : K.bareTree(rnd, { h: 5.8 + rnd() * 2, w: 4.2 + rnd() * 1.4, berries: k === 'berry' });
    popup(pts, paint, { x, z, cross: true, scale: s, sway: 0.35, solid: 0.5 }); trees.push([x, z]);
  };
  { const poly = SITE.complex;
    for (let i = 0; i < poly.length - 1; i++) { const [ax, az] = poly[i], [bx, bz] = poly[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 3.4);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, px = ax + (bx - ax) * t, pz = az + (bz - az) * t; let nx = -(bz - az) / L, nz = (bx - ax) / L;
        if (!inPoly(px + nx, pz + nz, poly)) { nx = -nx; nz = -nz; }
        const x = px + nx * 1.7, z = pz + nz * 1.7;
        if (!free(x, z, 0.6) || !H.inReach(x, z, 0.15, 3) || trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 3.0)) continue;
        tree(x, z, 0.9 + rnd() * 0.2); } } }
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [1.3, 4.1, 2.2];
  const lush = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.15 + ph[1]) + 0.18 * Math.sin(x * 0.22 + z * 0.17 + ph[2]);
  const parks = Object.values(SITE.parks), inPark = (x, z) => parks.some((p) => inPoly(x, z, p));
  const SMALL = ['hedge', 'hedge', 'bench', 'bins', 'snow', 'snow'], used = {}, CAP = { bench: 4, bins: 4 };
  const fill = (see) => { for (let gz = -60; gz <= 42; gz += 3.0) for (let gx = -66; gx <= 66; gx += 3.0) {
    rnd = P2.rng(cellSeed(gx, gz, 31)); const x = gx + (rnd() - 0.5) * 2.4, z = gz + (rnd() - 0.5) * 2.4;
    if (!see(x, z, 0.12, 3)) continue;
    const l = lush(x, z) + (inPark(x, z) ? 0.25 : 0), inside = inPoly(x, z, SITE.complex);
    if (l < 0.3 || !free(x, z, 0.8)) continue;
    if ((l > 0.52 || inPark(x, z)) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > (inside ? 4.2 : 3.4))) { tree(x, z, 0.85 + rnd() * 0.3); continue; }
    if (!inside && rnd() < 0.5) continue;
    let k = SMALL[Math.floor(rnd() * SMALL.length)]; if ((used[k] || 0) >= (CAP[k] ?? 99)) k = 'snow'; used[k] = (used[k] || 0) + 1;
    if (k === 'snow') H.stack(x, z, [0, 1, 2].map((q) => ({ pts: K.snowSail(rnd, { w: 2.6 - q * 0.4, h: 1.1 - q * 0.2, k: q })[0], paint: K.snowSail(rnd, { k: q })[1], d: q * 0.4 })));
    else popup(...(k === 'bench' ? K.bench() : k === 'bins' ? K.bins() : K.hedge(rnd, { w: 2.8 + rnd() })), { x, z, scale: 0.9 + rnd() * 0.2, sway: k === 'hedge' ? 0.2 : 0, solid: 0.6 });
    mark(x, z, 1.4);
  } };
  fill(H.inFrame);
  // 화면 아래 가장자리에 크게 걸친 흐린 나무 (미니어처 느낌)
  rnd = P2.rng(303);
  for (const [sx, dz, s] of [[-0.95, 4.5, 1.6], [-0.3, 6.5, 1.4], [0.55, 6, 1.5], [1.05, 4.5, 1.7]]) { const p = H.groundAt(sx, -1); if (!p) continue; tree(p.x, p.z + dz, s); }
  RES = 0.7; fill((x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y)); RES = 1;
  void hero;
}

// ---- 8. 살아 있는 동네: 눈, 옥상 김, 고양이·까치, 가끔 지나는 새 ------------------------------------------------
if (!flags.TEST) {
  const night = flags.MOOD === 'snowday' ? 0 : 1;
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 23, wind: [0.7, 0.3] });
  life.fallers({ count: 320, cut: 'disc', colors: ['#ffffff', '#f0f4fc', '#dfe7f6'], size: [0.025, 0.045], fall: [0.25, 0.45], sway: 0.6, tumble: 0.6, land: 4, night: 1 });
  life.flock({ size: 4, height: 3.6, colors: ['#2a2632', '#f2efe8'] });
  for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam: 1.2 });
  life.setNight(night);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();
