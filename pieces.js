// 신안모란 11단지 팝업북: 이 세계의 색과 조각들 (paper spec은 scene.js 맨 위).
// 모든 조각은 평평한 종이 카드: 윤곽(pts) + 겹친 인쇄(paint). 스킬의 countryside 예제 조각은 쓰지 않는다.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
export const D = P2.draw2;
// 성능: 종이 가장자리 떨림은 유지하되 윤곽 점 간격을 4배로 (기본 roughen은 카드 한 장에 600~700점 = 삼각형 ~2,900개)
const rough = (pts, r) => { const b = P2.bbox(pts), m = Math.min(b.w, b.h); return P2.roughen(pts, r, { step: Math.max(0.12 * m, Math.max(b.w, b.h) / 60) }); };

// ---- 팔레트: 눈 내린 겨울 저녁의 한국 아파트 단지 -------------------------------------------------------------
// 땅은 차가운 눈(밝고 채도 낮음), 카드는 크림 벽 + 벽돌·청록 띠, 따뜻한 창문 불빛이 주인공 색.
export const C = {
  ground: '#dfe4ee', snow: '#f1f4f9', snowB: '#dde4ef', snowShade: '#b4c0d8', snowInk: '#7d8bb5',
  asphalt: '#7b7f91', slush: '#a7adbe', bank: '#cfd6e4', line: '#ebe7dc', lane: '#d6ae4c',
  pave: '#b5bbca', rubber: '#a8685a', rubberB: '#5f8a76',
  wall: '#ebe1cd', wall2: '#e6e2d8', brick: '#b2513b', teal: '#3d7280', plum: '#7a4b60',
  win: '#ffc45a', winB: '#ffdc94', winC: '#ff9c4c', winOff: '#a99170',
  pine: '#3f5f4a', pineB: '#2c4636', pineTip: '#6a8a62', bark: '#7c4734', twig: '#8c7a86', branch: '#5a4650',
  red: '#c8452d', mustard: '#e0a83a', green: '#4f7a5a', blue: '#4f6f9a', cream: '#f4ead6', ink: '#2e2430', glass: '#5d6884',
};
const SNOWL = { shadowColor: 'rgba(48,62,118,0.36)', lipColor: '#ffffff', rimColor: '#f7f9fd' };

/** 한글 글자 인쇄 (모양 좌표: y가 위). size = 글자 높이(단위). */
export function text(g, s, x, y, size, color, { weight = 800, align = 'center' } = {}) {
  g.save(); g.translate(x, y); g.scale(size / 100, -size / 100);
  g.font = `${weight} 100px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, 0, 0); g.restore();
}
/** 바닥선 위 눈 더미(둥근 혹들), 한 경로로 채움. */
function driftPath(g, x0, x1, y, h, r) {
  g.beginPath(); g.moveTo(x0 - 0.2, y - 0.3); g.lineTo(x0 - 0.2, y);
  let x = x0 - 0.2;
  while (x < x1 + 0.2) { const w = 0.3 + r() * 0.5, hh = h * (0.55 + r() * 0.6); g.quadraticCurveTo(x + w / 2, y + hh * 2, x + w, y); x += w; }
  g.lineTo(x, y - 0.3); g.closePath(); g.fill();
}

// ---- 아파트 벽 ----------------------------------------------------------------------------------------------
export const FLOOR = 0.44, BASE = 0.42, TOPB = 0.5;
export const wallHOf = (floors) => BASE + floors * FLOOR + TOPB;

/** 긴 정면: 층마다 발코니 난간(눈 쌓임), 켜진/꺼진 창, 계단실 세로 줄(창마다 불빛), 현관 차양과 불 켜진 문. */
export function paintFacade({ floors, wall = C.wall, band = C.brick, label = '', num = '', cores = 2 }) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, wallH = wallHOf(floors);
    P.gradient(P2.shade(wall, -0.07), P2.shade(wall, 0.05), 0); P.felt(0.5);
    const n = Math.max(3, Math.round(W / 1.15)), uw = W / n;
    const coreU = new Set(Array.from({ length: cores }, (_, i) => Math.min(n - 1, Math.floor((i + 0.5) * n / cores))));
    // 받침(1층 아래 띠)과 계단실 기둥
    P.layer((g) => g.fillRect(x0 - 1, -1, W + 2, BASE + 1), P2.shade(wall, -0.24), { lip: 0.6, depth: 0.5 });
    P.layer((g) => { for (const u of coreU) g.fillRect(x0 + u * uw + uw * 0.08, BASE, uw * 0.84, floors * FLOOR); }, P2.shade(wall, -0.1), { lip: 0.7, depth: 0.6 });
    const lit = [], stair = [];
    P.draw((g) => {
      for (let f = 0; f < floors; f++) for (let u = 0; u < n; u++) {
        const y = BASE + f * FLOOR;
        if (coreU.has(u)) {   // 계단실 창: 거의 다 켜짐(복도 센서등)
          const sx = x0 + u * uw + uw * 0.34, sw = uw * 0.32, sy = y + FLOOR * 0.3, sh = FLOOR * 0.45, on = r() < 0.45;
          g.fillStyle = on ? C.winB : C.winOff; g.fillRect(sx, sy, sw, sh); if (on) stair.push([sx, sy, sw, sh]); continue;
        }
        const wx = x0 + u * uw + uw * 0.1, ww = uw * 0.8, wy = y + FLOOR * 0.34, wh = FLOOR * 0.5;
        const on = r() < 0.42, t = r();
        g.fillStyle = on ? (t < 0.55 ? C.win : t < 0.85 ? C.winB : C.winC) : C.winOff; g.fillRect(wx, wy, ww, wh);
        if (on) { lit.push([wx, wy, ww, wh, t]); if (r() < 0.45) { g.fillStyle = P2.rgba('#9a5a3a', 0.38); g.fillRect(wx + (r() < 0.5 ? 0 : ww * 0.62), wy, ww * 0.38, wh); } }
        g.fillStyle = P2.shade(wall, -0.45); g.fillRect(wx + ww * 0.485, wy, ww * 0.03, wh);
      }
    });
    P.glow((gc) => {
      for (const [x, y, w, h, t] of lit) { const v = Math.round(130 + t * 110); gc.fillStyle = `rgb(${v},${v},${v})`; gc.fillRect(x, y, w, h); }
      gc.fillStyle = '#d0d0d0'; for (const [x, y, w, h] of stair) gc.fillRect(x, y, w, h);
    });
    // 발코니 난간: 한 겹(모든 층), 그 위에 쌓인 눈 줄
    P.layer((g) => { for (let f = 0; f < floors; f++) for (let u = 0; u < n; u++) if (!coreU.has(u)) g.fillRect(x0 + u * uw + uw * 0.04, BASE + f * FLOOR + FLOOR * 0.03, uw * 0.92, FLOOR * 0.29); },
      P2.shade(wall, 0.14), { lip: 0.6, depth: 0.35, shadow: 0.9 });
    P.draw((g) => { g.fillStyle = C.snow; for (let f = 0; f < floors; f++) for (let u = 0; u < n; u++) if (!coreU.has(u)) g.fillRect(x0 + u * uw + uw * 0.04, BASE + f * FLOOR + FLOOR * 0.29, uw * 0.92, FLOOR * 0.07); });
    // 꼭대기 띠와 단지 이름
    P.layer((g) => g.fillRect(x0 - 1, wallH - TOPB + 0.05, W + 2, box.y1 - wallH + TOPB + 1), band, { lip: 0.8, depth: 0.7 });
    if (label) P.layer((g) => text(g, label, x0 + W * 0.05, wallH - TOPB / 2 + 0.03, 0.3, C.cream, { align: 'left' }), C.cream, { lip: 0.4, depth: 0.3, shadow: 0.6 });
    if (num) {   // 정면 꼭대기의 큰 동 번호: 크림 판 위에 띠 색 글자 (카메라가 보는 면이라 여기에 크게)
      const nw = Math.min(W * 0.34, 2.9), nh = 0.95, nx = box.x1 - nw - W * 0.05, ny = wallH - TOPB - nh - 0.08;
      P.layer((g) => g.fillRect(nx, ny, nw, nh), C.cream, { lip: 0.8, depth: 0.6 });
      P.layer((g) => text(g, num, nx + nw / 2, ny + nh * 0.5, nh * 0.78, band), band, { lip: 0.5, depth: 0.4, shadow: 0.6 });
    }
    // 현관: 차양(눈 덮임) + 불 켜진 유리문
    const doors = [];
    for (const u of coreU) {
      const cx = x0 + (u + 0.5) * uw;
      P.draw((g) => { g.fillStyle = C.winB; g.fillRect(cx - uw * 0.22, 0, uw * 0.44, BASE + FLOOR * 0.7); g.fillStyle = P2.shade(wall, -0.5); g.fillRect(cx - 0.015, 0, 0.03, BASE + FLOOR * 0.7); });
      doors.push([cx - uw * 0.22, 0, uw * 0.44, BASE + FLOOR * 0.7]);
      P.layer((g) => { g.fillRect(cx - uw * 0.42, BASE + FLOOR * 0.74, uw * 0.84, 0.1); }, band, { lip: 0.8, depth: 0.5 });
      P.layer((g) => { g.beginPath(); g.ellipse(cx, BASE + FLOOR * 0.84 + 0.02, uw * 0.44, 0.07, 0, 0, Math.PI * 2); g.fill(); }, C.snow, { ...SNOWL, depth: 0.4 });
    }
    P.glow((gc) => { gc.fillStyle = '#ffffff'; for (const [x, y, w, h] of doors) gc.fillRect(x, y, w, h); });
    // 벽 밑에 쌓인 눈
    P.layer((g) => driftPath(g, x0, box.x1, 0, 0.16, r), C.snow, { ...SNOWL, depth: 0.5 });
    P.innerShade('#3a3456', { alpha: 0.28, blurPx: 10 });
  };
}

/** 옆벽(박공): 크게 칠한 동 번호, 세로 띠, 작은 창 한 줄. */
export function paintEnd({ floors, wall = C.wall, band = C.brick, num = '', brand = '신안' }) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, cx = box.x0 + W / 2, wallH = wallHOf(floors);
    P.gradient(P2.shade(wall, -0.1), P2.shade(wall, 0.03), 0); P.felt(0.5);
    P.layer((g) => g.fillRect(x0 - 1, -1, W + 2, BASE + 1), P2.shade(wall, -0.24), { lip: 0.6, depth: 0.5 });
    const lit = [];
    P.draw((g) => { for (let f = 0; f < floors; f++) { const wx = cx + W * 0.2, wy = BASE + f * FLOOR + FLOOR * 0.3, on = r() < 0.4; g.fillStyle = on ? C.winB : C.winOff; g.fillRect(wx, wy, 0.22, FLOOR * 0.42); if (on) lit.push([wx, wy, 0.22, FLOOR * 0.42]); } });
    P.glow((gc) => { gc.fillStyle = '#b4b4b4'; for (const [x, y, w, h] of lit) gc.fillRect(x, y, w, h); });
    P.layer((g) => g.fillRect(x0 + W * 0.1, BASE, Math.min(0.42, W * 0.1), wallH - BASE - TOPB), band, { lip: 0.7, depth: 0.6 });
    P.layer((g) => g.fillRect(x0 - 1, wallH - TOPB + 0.05, W + 2, box.y1 - wallH + TOPB + 1), band, { lip: 0.8, depth: 0.7 });
    const ns = Math.min(W * 0.26, 1.2);
    if (num) {
      P.layer((g) => text(g, num, cx - W * 0.04, wallH - TOPB - ns * 0.95, ns, band), band, { lip: 0.6, depth: 0.5, shadow: 0.7 });
      P.layer((g) => text(g, brand, cx - W * 0.04, wallH - TOPB - ns * 1.95, ns * 0.42, P2.shade(band, -0.15), { weight: 700 }), band, { lip: 0.4, depth: 0.3, shadow: 0.5 });
    }
    P.layer((g) => driftPath(g, x0, box.x1, 0, 0.16, r), C.snow, { ...SNOWL, depth: 0.5 });
    P.innerShade('#3a3456', { alpha: 0.3, blurPx: 10 });
  };
}

/** 지붕: 눈이 덮고, 처마 쪽에 지붕색 띠와 눈 처마끝. */
export const paintRoofSnow = (tile = null) => (P) => {
  const { box, r } = P;
  P.gradient(C.snowB, C.snow, 0); P.felt(0.35);
  P.marks('dab', { color: C.snowShade, alpha: 0.22, size: 0.07, density: 0.3 });
  if (tile) P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.16 + 1), tile, { lip: 0.6, depth: 0.5 });
  P.layer((g) => driftPath(g, box.x0, box.x1, box.y0 + box.h * (tile ? 0.14 : 0.04), 0.07, r), C.snow, { ...SNOWL, depth: 0.4 });
  P.innerShade(C.snowInk, { alpha: 0.22, blurPx: 10 });
};
/** 옥상 탑(물탱크실): 콘크리트 + 눈 모자 + 작은 동 번호. */
export const paintRooftop = (num, band) => (P) => {
  const { box, r } = P;
  P.gradient(P2.shade(C.wall2, -0.12), C.wall2, 0); P.felt(0.5);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y1 - box.h * 0.22, box.w + 2, box.h), band, { lip: 0.6, depth: 0.5 });
  if (num) P.layer((g) => text(g, num, box.x0 + box.w / 2, box.y0 + box.h * 0.42, box.h * 0.36, P2.shade(band, -0.1)), band, { lip: 0.4, depth: 0.3 });
  P.layer((g) => driftPath(g, box.x0, box.x1, box.y1 - 0.02, 0.06, r), C.snow, { ...SNOWL, depth: 0.4 });
};

// ---- 상가, 유치원, 노인정 정면 --------------------------------------------------------------------------------
const lightWin = (P, rects, v = 220) => P.glow((gc) => { gc.fillStyle = `rgb(${v},${v},${v})`; for (const [x, y, w, h] of rects) gc.fillRect(x, y, w, h); });

export const paintShops = (wallH) => (P) => {
  const { box, r } = P, x0 = box.x0, W = box.w, wall = '#d9d1c4';
  P.gradient(P2.shade(wall, -0.1), wall, 0); P.felt(0.5);
  const shops = [['편의점', C.green], ['세탁소', C.blue], ['부동산', C.brick], ['태권도', C.mustard]], sw = W / shops.length, win = [];
  P.draw((g) => { shops.forEach((_, i) => { const x = x0 + i * sw + sw * 0.1; g.fillStyle = i % 2 ? C.winB : C.win; g.fillRect(x, 0.1, sw * 0.8, 0.95); win.push([x, 0.1, sw * 0.8, 0.95]); g.fillStyle = P2.shade(wall, -0.5); g.fillRect(x + sw * 0.39, 0.1, 0.04, 0.95); }); });
  P.draw((g) => { for (let i = 0; i < 5; i++) { const x = x0 + W * (0.06 + i * 0.19), on = r() < 0.75; g.fillStyle = on ? C.win : C.winOff; g.fillRect(x, 1.62, W * 0.14, 0.55); if (on) win.push([x, 1.62, W * 0.14, 0.55]); } });
  lightWin(P, win, 230);
  P.layer((g) => { shops.forEach(([, c], i) => { g.fillStyle = c; g.fillRect(x0 + i * sw + sw * 0.04, 1.12, sw * 0.92, 0.36); }); }, C.green, { lip: 0.8, depth: 0.6 });
  P.layer((g) => shops.forEach(([t], i) => text(g, t, x0 + (i + 0.5) * sw, 1.3, 0.24, C.cream)), C.cream, { lip: 0.3, depth: 0.3, shadow: 0.5 });
  P.layer((g) => g.fillRect(x0 - 1, wallH - 0.4, W + 2, box.y1), C.plum, { lip: 0.8, depth: 0.6 });
  P.layer((g) => text(g, '신안상가', x0 + W / 2, wallH - 0.2, 0.26, C.cream), C.cream, { lip: 0.3, depth: 0.3 });
  P.layer((g) => driftPath(g, x0, box.x1, 0, 0.12, r), C.snow, { ...SNOWL, depth: 0.5 });
  P.innerShade('#3a3456', { alpha: 0.28, blurPx: 10 });
};
export const paintPlain = (wall, band, label = '') => (P) => {
  const { box, r } = P;
  P.gradient(P2.shade(wall, -0.12), wall, 0); P.felt(0.5);
  P.layer((g) => g.fillRect(box.x0 + box.w * 0.15, 0.2, box.w * 0.7, 0.18), band, { lip: 0.6, depth: 0.5 });
  if (label) P.layer((g) => text(g, label, box.x0 + box.w / 2, 1.6, 0.3, P2.shade(band, -0.2)), band, { lip: 0.4, depth: 0.3 });
  P.layer((g) => driftPath(g, box.x0, box.x1, 0, 0.12, r), C.snow, { ...SNOWL, depth: 0.5 });
  P.innerShade('#3a3456', { alpha: 0.28, blurPx: 10 });
};
export const paintKinder = (wallH) => (P) => {
  const { box, r } = P, x0 = box.x0, W = box.w, cx = x0 + W / 2, wall = '#f0d9a2';
  P.gradient(P2.shade(wall, -0.1), wall, 0); P.felt(0.5);
  P.layer((g) => { [C.red, C.mustard, C.green, C.blue].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(cx, 0, W * 0.44 - i * 0.18, 0, Math.PI); g.arc(cx, 0, W * 0.44 - i * 0.18 - 0.16, Math.PI, 0, true); g.fill(); }); }, C.red, { lip: 0.7, depth: 0.5 });
  const win = [];
  P.draw((g) => { for (const dx of [-0.32, 0.32]) { const x = cx + dx * W; g.fillStyle = C.win; g.beginPath(); g.arc(x, wallH * 0.55, 0.36, 0, Math.PI * 2); g.fill(); win.push([x - 0.3, wallH * 0.55 - 0.3, 0.6, 0.6]); } });
  lightWin(P, win, 200);
  P.layer((g) => { g.fillRect(cx - 1.1, wallH - 0.62, 2.2, 0.46); }, C.cream, { lip: 0.7, depth: 0.5 });
  P.layer((g) => text(g, '신안유치원', cx, wallH - 0.39, 0.28, C.red), C.red, { lip: 0.3, depth: 0.3 });
  P.layer((g) => driftPath(g, x0, box.x1, 0, 0.12, r), C.snow, { ...SNOWL, depth: 0.5 });
  P.innerShade('#3a3456', { alpha: 0.28, blurPx: 10 });
};
export const paintSenior = (wallH) => (P) => {
  const { box, r } = P, x0 = box.x0, W = box.w, cx = x0 + W / 2, wall = '#b9705a';
  P.gradient(P2.shade(wall, -0.1), wall, 0); P.felt(0.6);
  P.marks('brick', { color: P2.shade(wall, -0.4), alpha: 0.4, size: 0.035 });
  const win = [];
  P.draw((g) => { g.fillStyle = C.win; for (const dx of [-0.3, 0.27]) { const x = cx + dx * W - 0.4; g.fillRect(x, 0.75, 0.8, 0.62); win.push([x, 0.75, 0.8, 0.62]); }
    g.fillStyle = '#5a3a2a'; for (const dx of [-0.3, 0.27]) { const x = cx + dx * W; g.fillRect(x - 0.02, 0.75, 0.04, 0.62); g.fillRect(x - 0.4, 1.04, 0.8, 0.04); } });
  lightWin(P, win, 235);
  P.layer((g) => { g.fillStyle = '#6a4a34'; g.fillRect(cx - 0.32, 0, 0.64, 1.25); }, '#6a4a34', { lip: 0.7, depth: 0.5 });
  P.layer((g) => { g.fillRect(cx - 0.95, wallH - 0.6, 1.9, 0.44); }, C.cream, { lip: 0.8, depth: 0.6 });
  P.layer((g) => text(g, '노인정', cx, wallH - 0.38, 0.3, '#5a3020'), '#5a3020', { lip: 0.3, depth: 0.3 });
  P.layer((g) => driftPath(g, x0, box.x1, 0, 0.12, r), C.snow, { ...SNOWL, depth: 0.5 });
  P.innerShade('#3a2440', { alpha: 0.3, blurPx: 10 });
};

// ---- 나무 ---------------------------------------------------------------------------------------------------
/** 눈 쌓인 층층 침엽수(단지 화단의 전나무·향나무). 겹친 교차 카드용 윤곽 + 인쇄. */
export function pine(r, { h = 7, w = 4.4, tiers = 5 } = {}) {
  const tH = h * 0.1, tw = w * 0.07, span = h - tH, R = [[tw, 0], [tw, tH]], tips = [];
  const yb = (k) => tH + span * (k / tiers) * 0.9;
  for (let k = 0; k < tiers; k++) {
    const hw = (w / 2) * (1 - 0.72 * k / tiers) * (0.92 + r() * 0.16), y0 = yb(k), y1 = yb(k + 1), droop = 0.16 * (1 - k / tiers);
    R.push([Math.max(tw, hw * 0.3), y0 + 0.02], [hw, y0 - droop], [hw * 0.8, y0 + (y1 - y0) * 0.3], [hw * 0.34, y1]);
    tips.push([hw, y0 - droop, y1]);
  }
  R.push([0, h]);
  const pts = rough([...R, ...R.slice(0, -1).reverse().map(([x, y]) => [-x, y])], r);
  const paint = (P) => {
    P.gradient(C.pineB, C.pine, 0); P.felt(0.6);
    P.layer((g) => g.fillRect(-tw * 1.1, -0.2, tw * 2.2, tH + 0.4), C.bark, { lip: 0.5, depth: 0.5 });
    P.layer((g) => { for (const [hw, yt] of tips) { g.beginPath(); g.moveTo(-hw * 0.95, yt + 0.02); g.lineTo(hw * 0.95, yt + 0.02); g.lineTo(hw * 0.5, yt + 0.28); g.lineTo(-hw * 0.5, yt + 0.28); g.closePath(); g.fill(); } }, C.pineB, { lip: 0.4, depth: 0.5 });
    P.marks('tick', { color: C.pineTip, alpha: 0.55, size: 0.05, angle: 0.6, density: 0.8 });
    // 층마다 윗면에 두툼한 눈, 아래로 늘어진 눈덩이
    P.layer((g) => {
      g.lineJoin = 'round'; g.lineCap = 'round';
      for (const [hw, yt, y1] of tips) {
        g.lineWidth = (y1 - yt) * 0.32; g.beginPath(); g.moveTo(hw * 0.96, yt + 0.06); g.lineTo(hw * 0.34, y1 - 0.02); g.lineTo(-hw * 0.34, y1 - 0.02); g.lineTo(-hw * 0.96, yt + 0.06); g.stroke();
        for (let k = 0; k < 4; k++) { const t = r(), x = (t - 0.5) * hw * 1.6; g.beginPath(); g.ellipse(x, yt + (y1 - yt) * (0.18 + (1 - Math.abs(x) / hw) * 0.45), 0.16 + r() * 0.12, 0.12, 0, 0, Math.PI * 2); g.fill(); }
      }
      g.beginPath(); g.ellipse(0, h - 0.18, 0.22, 0.2, 0, 0, Math.PI * 2); g.fill();
    }, C.snow, { ...SNOWL, depth: 0.6 });
    P.innerShade(C.pineB, { alpha: 0.35, blurPx: 8 });
  };
  return [pts, paint];
}
/** 눈 얹힌 활엽수(느티나무·벚나무의 겨울 가지): 둥근 수관에 가지 부채 + 눈덩이, 가끔 붉은 열매(산수유). */
export function bareTree(r, { h = 7.5, w = 5.4, berries = false } = {}) {
  // 잎 진 겨울나무: 굵은 줄기에서 갈라지는 가지(윤곽이 곧 가지 모양), 가지 위마다 눈 한 줄, 끝에 잔가지 덩이
  const fork = h * 0.32, bw = w * 0.05;
  const br = Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (0.16 + 0.68 * i / 6) + (r() - 0.5) * 0.12, k = 0.7 + r() * 0.3, y0 = fork + (i % 3) * h * 0.06;
    return { y0, x1: Math.cos(a) * w * 0.46 * k, y1: Math.min(h * 0.97, y0 + Math.sin(a) * h * 0.62 * k), mx: Math.cos(a) * w * 0.16, my: y0 + Math.sin(a) * h * 0.28 }; });
  const draw = (g) => { g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-w * 0.075, 0); g.lineTo(-w * 0.045, fork + 0.2); g.lineTo(w * 0.045, fork + 0.2); g.lineTo(w * 0.075, 0); g.closePath(); g.fill();
    for (const b of br) { g.lineWidth = bw * 2.4; g.beginPath(); g.moveTo(0, b.y0); g.quadraticCurveTo(b.mx, b.my, b.x1, b.y1); g.stroke();
      const a = Math.atan2(b.y1 - b.my, b.x1 - b.mx); g.lineWidth = bw * 1.1;
      for (const da of [-0.55, 0, 0.5]) { g.beginPath(); g.moveTo(b.x1, b.y1); g.lineTo(b.x1 + Math.cos(a + da) * w * 0.12, Math.min(h * 1.0, b.y1 + Math.sin(a + da) * w * 0.12)); g.stroke(); } } };
  const pts = rough(P2.fromDrawing(draw, { w: w * 1.15, h: h * 1.05, name: 'bare tree' }), r);
  const paint = (P) => {
    P.gradient(P2.shade(C.branch, -0.15), P2.shade(C.branch, 0.12), 0); P.felt(0.6);
    P.marks('hatch', { color: P2.shade(C.branch, -0.35), alpha: 0.4, size: 0.035, angle: 1.3 });

    P.layer((g) => { g.lineCap = 'round'; for (const b of br) { g.lineWidth = bw * 1.2; g.beginPath(); const t0 = 0.3; g.moveTo(b.mx * t0 * 2, b.y0 + (b.my - b.y0) * t0 * 2 + bw); g.quadraticCurveTo(b.mx + bw * 0.5, b.my + bw * 1.2, b.x1, b.y1 + h * 0.045); g.stroke(); }
      g.beginPath(); g.ellipse(0, fork + 0.12, w * 0.08, h * 0.025, 0, 0, Math.PI * 2); g.fill(); }, C.snow, { ...SNOWL, depth: 0.5 });
    if (berries) P.layer((g) => { for (const b of br) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(b.mx + (b.x1 - b.mx) * (0.5 + r() * 0.4), b.my + (b.y1 - b.my) * (0.5 + r() * 0.4) + w * 0.03, w * 0.02, 0, Math.PI * 2); g.fill(); } }, C.red, { lip: 0.8, depth: 0.3 });
    P.innerShade('#3a2c40', { alpha: 0.35, blurPx: 8 });
  };
  return [pts, paint];
}
/** 눈 덮인 회양목 생울타리(낮은 카드). */
export function hedge(r, { w = 3.6, h = 1.3 } = {}) {
  const pts = rough(P2.shape.mound(r, { w, h, lobes: 7, depth: 0.16, n: 44 }), r);
  const paint = (P) => {
    P.gradient(C.pineB, P2.shade(C.green, -0.1), 0); P.felt(0.6);
    P.marks('leaf', { color: P2.shade(C.green, 0.15), alpha: 0.6, size: 0.12, density: 0.9 });
    P.layer((g) => { g.beginPath(); g.ellipse(0, h * 0.78, w * 0.52, h * 0.32, 0, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse((r() - 0.5) * w * 0.8, h * 0.5, 0.15 + r() * 0.12, 0.13, 0, 0, Math.PI * 2); g.fill(); } }, C.snow, { ...SNOWL, depth: 0.5 });
    P.layer((g) => { for (let i = 0; i < 7; i++) { g.beginPath(); g.arc((r() - 0.5) * w * 0.7, h * (0.2 + r() * 0.25), 0.07, 0, Math.PI * 2); g.fill(); } }, C.red, { lip: 0.8, depth: 0.3 });
    P.innerShade(C.pineB, { alpha: 0.35, blurPx: 8 });
  };
  return [pts, paint];
}
/** 치워 쌓아 둔 눈더미의 돛 한 장(겹쳐 세움). */
export function snowSail(r, { w = 3, h = 1.4, k = 0 } = {}) {
  const pts = rough(P2.shape.mound(r, { w, h, lobes: 4, depth: 0.1, n: 32 }), r), col = [C.snowShade, '#d2dae9', C.snow][Math.min(2, k)];
  const paint = (P) => { P.gradient(P2.shade(col, -0.06), P2.shade(col, 0.06), 0); P.felt(0.35); P.marks('dab', { color: P2.shade(col, -0.12), alpha: 0.35, size: 0.1, density: 0.4 }); if (k === 0) P.marks('dot', { color: '#8a8696', alpha: 0.5, size: 0.04, density: 0.3 }); P.innerShade(C.snowInk, { alpha: 0.3, blurPx: 8 }); };
  return [pts, paint];
}

// ---- 소품 (drawnPiece: 채움 한 번이 종이 한 겹) -----------------------------------------------------------------
const finish = (paint, glow = null) => glow ? (P) => { paint(P); P.glow(glow); } : paint;
export function car(color) {
  const dark = P2.shade(color, -0.25);
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(color); D.rect(g, -1.3, 0.24, 2.6, 0.5, 0.14);
    g.fillStyle = ink(color); D.poly(g, [[-0.85, 0.7], [0.5, 0.7], [0.26, 1.08], [-0.62, 1.08]]);
    g.fillStyle = ink(C.glass, 'print'); D.poly(g, [[-0.74, 0.74], [-0.2, 0.74], [-0.2, 1.02], [-0.56, 1.02]]); D.poly(g, [[-0.12, 0.74], [0.4, 0.74], [0.2, 1.02], [-0.12, 1.02]]);
    g.fillStyle = ink(dark, 'print'); D.rect(g, -1.3, 0.42, 2.6, 0.04);
    g.fillStyle = ink('#e64a3a', 'print'); D.rect(g, -1.3, 0.52, 0.09, 0.12);
    g.fillStyle = ink('#fff1c4', 'print'); D.rect(g, 1.21, 0.52, 0.09, 0.1);
    g.fillStyle = ink(C.snow); D.ell(g, -0.2, 1.1, 0.5, 0.1); D.rect(g, 0.5, 0.7, 0.75, 0.08, 0.04); D.rect(g, -1.28, 0.7, 0.42, 0.07, 0.03);
    g.fillStyle = ink('#3a3644'); D.ell(g, -0.78, 0.24, 0.24, 0.24); D.ell(g, 0.78, 0.24, 0.24, 0.24);
    g.fillStyle = ink('#9aa0ae', 'print'); D.ell(g, -0.78, 0.24, 0.1, 0.1); D.ell(g, 0.78, 0.24, 0.1, 0.1);
  }, { w: 2.8, h: 1.3, name: 'car' });
}
export function lampPost() {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#3e3a4e'); D.rect(g, -0.16, 0, 0.32, 0.22, 0.04); D.rect(g, -0.06, 0, 0.12, 3.4);
    g.fillStyle = ink('#3e3a4e'); D.poly(g, [[-0.3, 3.34], [0.3, 3.34], [0.22, 3.42], [-0.22, 3.42]]);
    g.fillStyle = ink(C.winB); D.rect(g, -0.2, 3.42, 0.4, 0.46, 0.05);
    g.fillStyle = ink('#3e3a4e'); D.poly(g, [[-0.32, 3.86], [0.32, 3.86], [0, 4.12]]);
    g.fillStyle = ink(C.snow); D.ell(g, 0, 4.02, 0.24, 0.08);
  }, { w: 0.8, h: 4.2, name: 'lamp' });
  return [pts, finish(paint, (gc) => gc.fillRect(-0.2, 3.42, 0.4, 0.46))];
}
export function bench() {
  return P2.drawnPiece((g, ink) => {
    const wood = '#9a6440';
    g.fillStyle = ink('#3e3a4e'); D.rect(g, -0.9, 0, 0.1, 0.62); D.rect(g, 0.8, 0, 0.1, 0.62);
    g.fillStyle = ink(wood); D.rect(g, -1.05, 0.48, 2.1, 0.14, 0.03); D.rect(g, -1.05, 0.78, 2.1, 0.12, 0.03); D.rect(g, -1.05, 1.0, 2.1, 0.12, 0.03);
    g.fillStyle = ink('#3e3a4e'); D.rect(g, -0.92, 0.6, 0.08, 0.5); D.rect(g, 0.84, 0.6, 0.08, 0.5);
    g.fillStyle = ink(C.snow); D.ell(g, 0, 0.64, 0.95, 0.07); D.ell(g, 0.1, 1.14, 0.85, 0.05);
  }, { w: 2.3, h: 1.25, name: 'bench' });
}
export function bins() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#8f8a96'); D.rect(g, -1.22, 0, 2.44, 0.12, 0.03);
    [['#e0a83a', -0.82], ['#4f6f9a', 0], ['#4f7a5a', 0.82]].forEach(([c, x]) => {
      g.fillStyle = ink(c); D.rect(g, x - 0.38, 0.06, 0.76, 0.94, 0.06);
      g.fillStyle = ink(P2.shade(c, -0.3)); D.rect(g, x - 0.4, 0.96, 0.8, 0.14, 0.04);
      g.fillStyle = ink(C.cream, 'print'); D.rect(g, x - 0.22, 0.45, 0.44, 0.22, 0.03);
      g.fillStyle = ink(C.snow); D.ell(g, x, 1.12, 0.4, 0.08);
    });
  }, { w: 2.5, h: 1.25, name: 'bins' });
}
export function bikeShelter() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#8f8a96'); D.rect(g, -2.2, 0, 4.4, 0.08);
    g.fillStyle = ink('#3e3a4e'); D.rect(g, -2.0, 0, 0.12, 2.0); D.rect(g, 1.88, 0, 0.12, 2.0);
    g.fillStyle = ink(C.teal); D.poly(g, [[-2.25, 1.95], [2.25, 1.95], [2.0, 2.35], [-2.0, 2.35]]);
    g.fillStyle = ink(C.snow); D.poly(g, [[-2.0, 2.3], [2.0, 2.3], [1.8, 2.48], [-1.7, 2.5]]);
    for (const [bx, c] of [[-1.15, C.red], [0.05, C.blue], [1.2, C.mustard]]) {
      g.fillStyle = ink('#3a3644'); D.ell(g, bx - 0.36, 0.34, 0.32, 0.32); D.ell(g, bx + 0.36, 0.34, 0.32, 0.32);
      g.fillStyle = ink('#c8c2cc', 'print'); D.ell(g, bx - 0.36, 0.34, 0.2, 0.2); D.ell(g, bx + 0.36, 0.34, 0.2, 0.2);
      g.fillStyle = ink(c); D.poly(g, [[bx - 0.36, 0.34], [bx - 0.04, 0.74], [bx + 0.32, 0.74], [bx + 0.36, 0.34], [bx + 0.22, 0.4], [bx - 0.04, 0.62], [bx - 0.26, 0.38]]);
      g.fillStyle = ink('#3a3644'); D.rect(g, bx - 0.12, 0.74, 0.2, 0.06, 0.03); D.rect(g, bx + 0.26, 0.74, 0.06, 0.2);
    }
  }, { w: 4.6, h: 2.6, name: 'bike shelter' });
}
export function slide() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#3d7280'); D.rect(g, -1.3, 0, 0.12, 2.0); D.rect(g, -0.7, 0, 0.12, 2.0);
    g.fillStyle = ink('#3d7280'); for (let k = 0; k < 4; k++) D.rect(g, -1.3, 0.35 + k * 0.4, 0.72, 0.08);
    g.fillStyle = ink(C.mustard); D.rect(g, -1.4, 1.45, 0.9, 0.16);
    g.fillStyle = ink(C.red); D.poly(g, [[-1.5, 2.0], [-0.4, 2.0], [-0.95, 2.6]]);
    g.fillStyle = ink(C.red); D.poly(g, [[-0.6, 1.62], [-0.5, 1.45], [1.45, 0.05], [1.6, 0.05], [1.6, 0.25]]);
    g.fillStyle = ink(C.snow); D.ell(g, -0.95, 2.36, 0.3, 0.08); D.ell(g, 0.3, 0.92, 0.45, 0.07, -0.62);
  }, { w: 3.4, h: 2.7, name: 'slide' });
}
export function swing() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#4f6f9a'); D.poly(g, [[-1.7, 0], [-1.5, 0], [-1.35, 2.5], [-1.5, 2.5]]); D.poly(g, [[1.7, 0], [1.5, 0], [1.35, 2.5], [1.5, 2.5]]);
    g.fillStyle = ink(C.mustard); D.rect(g, -1.6, 2.4, 3.2, 0.16, 0.04);
    g.fillStyle = ink('#8f8a96'); for (const x of [-0.95, -0.45, 0.45, 0.95]) D.rect(g, x - 0.03, 0.72, 0.06, 1.7);
    g.fillStyle = ink(C.red); D.rect(g, -1.0, 0.64, 0.6, 0.12, 0.03); D.rect(g, 0.4, 0.64, 0.6, 0.12, 0.03);
    g.fillStyle = ink(C.snow); D.ell(g, -0.7, 0.78, 0.3, 0.05); D.ell(g, 0.7, 0.78, 0.3, 0.05); D.ell(g, 0, 2.58, 1.5, 0.06);
  }, { w: 3.6, h: 2.7, name: 'swing' });
}
export function springRider() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#8f8a96'); D.rect(g, -0.3, 0, 0.6, 0.08); D.rect(g, -0.06, 0, 0.12, 0.45);
    g.fillStyle = ink(C.mustard); D.ell(g, -0.05, 0.62, 0.48, 0.24); D.ell(g, 0.32, 0.95, 0.2, 0.2);
    g.fillStyle = ink('#e0703a'); D.poly(g, [[0.48, 0.96], [0.68, 0.9], [0.48, 0.86]]);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0.38, 1.0, 0.03, 0.03);
    g.fillStyle = ink(C.red); D.rect(g, 0.22, 0.98, 0.06, 0.06);
    g.fillStyle = ink(C.snow); D.ell(g, -0.15, 0.85, 0.3, 0.06); D.ell(g, 0.32, 1.14, 0.14, 0.04);
  }, { w: 1.4, h: 1.25, name: 'spring rider' });
}
export function snowman() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#6b4a3a'); D.poly(g, [[-0.4, 1.4], [-0.95, 1.85], [-0.9, 1.9], [-0.36, 1.48]]); D.poly(g, [[0.4, 1.4], [0.95, 1.8], [0.9, 1.86], [0.36, 1.48]]);
    g.fillStyle = ink(C.snow); D.rect(g, -0.46, 0, 0.92, 0.3); D.ell(g, 0, 0.56, 0.62, 0.55); D.ell(g, 0, 1.36, 0.45, 0.42); D.ell(g, 0, 1.97, 0.31, 0.3);
    g.fillStyle = ink(C.red); D.rect(g, -0.36, 1.66, 0.72, 0.14, 0.05); D.rect(g, 0.12, 1.24, 0.14, 0.44, 0.04);
    g.fillStyle = ink(C.ink); D.rect(g, -0.26, 2.18, 0.52, 0.06); D.rect(g, -0.18, 2.2, 0.36, 0.34, 0.03);
    g.fillStyle = ink(C.mustard, 'print'); D.rect(g, -0.18, 2.26, 0.36, 0.06);
    g.fillStyle = ink('#e8782e'); D.poly(g, [[0.04, 1.97], [0.34, 1.92], [0.04, 1.9]]);
    g.fillStyle = ink(C.ink, 'print'); for (const [x, y] of [[-0.1, 2.06], [0.1, 2.06], [0, 1.45], [0, 1.25], [0, 0.85]]) D.ell(g, x, y, 0.035, 0.035);
  }, { w: 2.0, h: 2.6, name: 'snowman' });
}
export function cat(coat = '#d98a3e') {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(coat); D.poly(g, [[-0.5, 0.36], [-0.78, 0.7], [-0.72, 0.74], [-0.42, 0.44]]);
    D.ell(g, -0.05, 0.36, 0.42, 0.2); D.rect(g, -0.36, 0, 0.1, 0.3); D.rect(g, 0.2, 0, 0.1, 0.3); D.ell(g, 0.36, 0.56, 0.18, 0.16);
    D.poly(g, [[0.24, 0.66], [0.27, 0.82], [0.34, 0.7]]); D.poly(g, [[0.4, 0.7], [0.48, 0.82], [0.5, 0.66]]);
    g.fillStyle = ink(P2.shade(coat, -0.3), 'print'); for (const x of [-0.25, -0.1, 0.05]) D.rect(g, x, 0.3, 0.05, 0.2);
    g.fillStyle = ink('#2a1e20', 'print'); D.ell(g, 0.42, 0.58, 0.025, 0.03);
  }, { w: 1.7, h: 0.9, name: 'cat' });
}
export function magpie() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#2c3a5c'); D.poly(g, [[-0.2, 0.42], [-0.72, 0.56], [-0.7, 0.62], [-0.16, 0.52]]);
    g.fillStyle = ink('#2a2632'); D.ell(g, 0.02, 0.45, 0.26, 0.14); D.ell(g, 0.26, 0.6, 0.12, 0.11); D.rect(g, -0.02, 0, 0.04, 0.34);
    g.fillStyle = ink(C.cream); D.ell(g, 0.0, 0.42, 0.14, 0.08);
    g.fillStyle = ink('#2a2632'); D.poly(g, [[0.36, 0.62], [0.48, 0.58], [0.36, 0.56]]);
  }, { w: 1.6, h: 0.8, name: 'magpie' });
}
