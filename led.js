/* Ghost (c) 2026 Pride (pride.21). All rights reserved. No copies, no clones, no AI training: see LICENSE.txt */
/* LED drawings: the ghost's faces, the small pictures and the 5x7 letters.
   Everything is drawn on a tiny canvas; one pixel is one light. */
(function () {
  const F = {" ":"0000000000","!":"00005F0000","\"":"0007000700","#":"147F147F14","$":"242A7F2A12","%":"2313086462","&":"3649562050","'":"0008070300","(":"001C224100",")":"0041221C00","*":"2A1C7F1C2A","+":"08083E0808",",":"0040302000","-":"0808080808",".":"0000606000","/":"2010080402","0":"3E5149453E","1":"00427F4000","2":"7249494946","3":"2141494D33","4":"1814127F10","5":"2745454539","6":"3C4A494931","7":"4121110907","8":"3649494936","9":"464949291E",":":"0000140000","<":"0008142241","=":"1414141414",">":"0041221408","?":"0201590906","@":"3E415D594E","A":"7C1211127C","B":"7F49494936","C":"3E41414122","D":"7F4141413E","E":"7F49494941","F":"7F09090901","G":"3E41415173","H":"7F0808087F","I":"00417F4100","J":"2040413F01","K":"7F08142241","L":"7F40404040","M":"7F021C027F","N":"7F0408107F","O":"3E4141413E","P":"7F09090906","Q":"3E4151215E","R":"7F09192946","S":"2649494932","T":"03017F0103","U":"3F4040403F","V":"1F2040201F","W":"3F4038403F","X":"6314081463","Y":"0304780403","Z":"6159494D43"};
  let R = "#ff2f43", D = "#8c1526"; const W = "#ffffff";
  function tint(hex) { // the lights follow the website color
    const n = parseInt(String(hex).replace("#", ""), 16); if (Number.isNaN(n)) return; let c = [n >> 16 & 255, n >> 8 & 255, n & 255]; const m = Math.max(...c, 1); c = c.map((v) => v / m * 255);
    const css = (k, w) => "rgb(" + c.map((v) => Math.round((v + (255 - v) * w) * k)).join(",") + ")"; R = css(1, .16); D = css(.5, .06);
  }
  const width = (s, k = 1) => String(s).length * 6 * k - k;
  function text(g, s, x, y, k = 1, color) {
    g.fillStyle = color || R;
    for (const ch of String(s).toUpperCase()) {
      const h = F[ch] || F["?"];
      for (let c = 0; c < 5; c++) {
        const bits = parseInt(h.substr(c * 2, 2), 16);
        for (let r = 0; r < 7; r++) if (bits >> r & 1) g.fillRect(Math.round(x) + c * k, Math.round(y) + r * k, k, k);
      }
      x += 6 * k;
    }
  }
  const poly = (g, pts, color) => { g.fillStyle = color; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
  const disc = (g, x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
  const ring = (g, x, y, r, w, color, a = 0, b = 6.2832) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), a, b); g.stroke(); };
  const box = (g, x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  function heart(g, x, y, s, color) {
    g.fillStyle = color; g.beginPath(); g.moveTo(x, y + s * .9);
    g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s * 1.1, x, y - s * .35);
    g.bezierCurveTo(x + s * .8, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); g.fill();
  }

  /* ---------- faces, 44 x 32 lights ---------- */
  function face(g, mood, t, lx = 0, ly = 0) {
    g.clearRect(0, 0, 44, 32);
    if (mood === "off") return;
    if (mood.startsWith("text:")) {
      const s = mood.slice(5), k = width(s, 2) <= 40 ? 2 : 1, w = width(s, k);
      const x = w <= 42 ? (44 - w) / 2 : 44 - (t * 16) % (w + 44);
      text(g, s, x, 16 - 3.5 * k, k); return;
    }
    const x1 = 11 + lx * 2.4, x2 = 33 + lx * 2.4, y = 12 + ly * 2, mx = 22 + lx * 1.8, my = 23 + ly * 1.4;
    const blink = mood !== "wow" && ((t + 2) % 4.3) < .13;
    if (blink) { box(g, x1 - 4, y, 8, 1.6, 0, R); box(g, x2 - 4, y, 8, 1.6, 0, R); }
    else if (mood === "grin") {
      poly(g, [[x1 - 5, y - 5], [x1 + 5, y - 1.6], [x1 + 4.4, y + 3.6], [x1 - 1, y + 4.6], [x1 - 4.6, y + 3]], R);
      poly(g, [[x2 + 5, y - 5], [x2 - 5, y - 1.6], [x2 - 4.4, y + 3.6], [x2 + 1, y + 4.6], [x2 + 4.6, y + 3]], R);
    } else if (mood === "happy") {
      ring(g, x1, y + 3, 4.6, 2.3, R, Math.PI * 1.08, Math.PI * 1.92); ring(g, x2, y + 3, 4.6, 2.3, R, Math.PI * 1.08, Math.PI * 1.92);
    } else if (mood === "wow") { disc(g, x1, y, 5, R); disc(g, x2, y, 5, R); disc(g, x1 + 1, y - 1, 1.5, "#fff"); disc(g, x2 + 1, y - 1, 1.5, "#fff"); }
    else if (mood === "love") { const s = 4.6 + Math.sin(t * 7) * .6; heart(g, x1, y, s, R); heart(g, x2, y, s, R); }
    else if (mood === "dizzy") { for (const x of [x1, x2]) for (const d of [-1, 1]) { g.strokeStyle = R; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4, y - 4 * d); g.lineTo(x + 4, y + 4 * d); g.stroke(); } }
    if (mood === "wow") ring(g, mx, my + 1, 3, 2, R);
    else if (mood === "dizzy") { g.strokeStyle = R; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 14; i++) g.lineTo(mx - 7 + i, my + 1 + Math.sin(i * 1.2 + t * 6) * 1.6); g.stroke(); }
    else {
      const o = mood === "grin" ? 1 : 1.12;
      g.fillStyle = R; g.beginPath(); g.moveTo(mx - 7 * o, my - 2); g.quadraticCurveTo(mx, my - .4, mx + 7 * o, my - 2);
      g.quadraticCurveTo(mx + 6, my + 6, mx, my + 6.4); g.quadraticCurveTo(mx - 6, my + 6, mx - 7 * o, my - 2); g.fill();
      g.globalCompositeOperation = "destination-out";
      g.beginPath(); g.moveTo(mx - 5, my - .1); g.quadraticCurveTo(mx, my + 1.2, mx + 5, my - .1); g.quadraticCurveTo(mx + 4, my + 3.2, mx, my + 3); g.quadraticCurveTo(mx - 4, my + 3.2, mx - 5, my - .1); g.fill();
      g.globalCompositeOperation = "source-over";
    }
  }

  /* ---------- pictures, 44 x 44 lights ---------- */
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const marquee = (g, s, y, t, color) => { const w = width(s); g.save(); g.beginPath(); g.rect(0, y, 44, 8); g.clip(); text(g, s, w <= 44 ? (44 - w) / 2 : 44 - (t * 15) % (w + 44), y, 1, color); g.restore(); };
  const ART = {
    play(g, t) {
      const c = t % 6;
      if (c < 3.4) {
        for (let i = 0; i < 2; i++) { const q = (t * .6 + i * .5) % 1; g.globalAlpha = 1 - q; ring(g, 22, 17, 14 + q * 9, 1.3, D); } g.globalAlpha = 1;
        disc(g, 22, 17, 14.5 + Math.sin(t * 5) * .5, R);
        poly(g, [[17.5, 9.5], [17.5, 24.5], [30, 17]], W);
        marquee(g, "NEW VIDEO OUT NOW", 37, t, W);
      } else {
        const on = (t * 2.2) % 1 < .6;
        if (on) disc(g, 22, 9, 4, R); ring(g, 22, 9, 6 + (t * 6) % 5, 1.2, D);
        text(g, "LIVE", 22 - 23, 21, 2, W);
      }
    },
    ticket(g, t) {
      const c = t % 5, tear = ease((c - 2.4) / .5) - ease((c - 4.3) / .5);
      g.save(); g.translate(22, 18); g.rotate(-.12);
      const part = (x, w, l) => { g.fillStyle = R; g.beginPath(); g.roundRect(x, -10, w, 20, 2); g.fill(); g.globalCompositeOperation = "destination-out"; disc(g, l ? x : x + w, 0, 3.2, "#000"); g.globalCompositeOperation = "source-over"; };
      part(-20 - tear * 1.5, 27, true); g.save(); g.translate(tear * 3.5, tear * 2); g.rotate(tear * .2); part(8, 12, false); box(g, 12, -5, 2, 10, 0, W); box(g, 15, -5, 1.4, 10, 0, W); g.restore();
      const s = 6, pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .45 : s; pts.push([-6 - tear * 1.5 + Math.cos(a) * r, Math.sin(a) * r]); } poly(g, pts, W); g.restore();
      const n = String(1 + Math.floor(t / 5) % 99).padStart(4, "0"); text(g, "#" + n, 7.5, 36, 1, c > 4.2 && (t * 5) % 1 < .5 ? D : W);
    },
    hello(g, t) {
      const y = Math.sin(t * 2.4) * 1.4, a = Math.sin(t * 8) * .35;
      g.save(); g.translate(0, y); g.fillStyle = W; g.beginPath(); g.moveTo(9, 40); g.bezierCurveTo(11, 34, 10, 30, 10, 20); g.bezierCurveTo(10, 3, 34, 3, 34, 20); g.bezierCurveTo(34, 30, 33, 34, 35, 40);
      g.quadraticCurveTo(31, 36, 28, 40); g.quadraticCurveTo(25, 43, 22, 39.5); g.quadraticCurveTo(19, 43, 16, 40); g.quadraticCurveTo(13, 36, 9, 40); g.fill();
      g.save(); g.translate(34, 25); g.rotate(-.7 + a); box(g, 0, -3, 10, 6, 3, W); g.restore(); g.save(); g.translate(10, 26); g.rotate(2.6); box(g, 0, -3, 8, 6, 3, W); g.restore();
      g.globalCompositeOperation = "destination-out"; box(g, 12, 11, 20, 15, 5, "#000"); g.globalCompositeOperation = "source-over"; g.fillStyle = R;
      for (const [x, y] of [[14, 17], [15, 16], [16, 15], [17, 15], [18, 16], [19, 17], [25, 17], [26, 16], [27, 15], [28, 15], [29, 16], [30, 17], [19, 20], [20, 21], [21, 22], [22, 22], [23, 22], [24, 21], [25, 20], [20, 20], [21, 21], [22, 21], [23, 21], [24, 20]]) g.fillRect(x - .5, y, 1, 1);
      g.restore();
      if (t % 3 < 2.2) text(g, "HI", 0, 2, 1, R);
    },
    toggles(g, t) {
      const c = t % 6;
      [0, 1, 2].forEach((i) => { const k = ease((c - .5 - i * .8) / .3) - ease((c - 4.8 - i * .15) / .3), y = 4 + i * 14; box(g, 2, y, 21, 10, 5, k > .5 ? R : "#3d434f"); disc(g, 7 + k * 11, y + 5, 3.4, W); g.globalAlpha = .25 + k * .75; box(g, 28, y + 1, [14, 10, 12][i], 2.4, 0, W); box(g, 28, y + 6, [9, 14, 7][i], 2.4, 0, D); g.globalAlpha = 1; });
    },
    bubble(g, t) {
      const c = t % 6; g.fillStyle = W; g.beginPath(); g.roundRect(2, 5, 40, 26, 6); g.fill(); poly(g, [[9, 30], [9, 39], [19, 30]], W);
      if (c < 2) [0, 1, 2].forEach((i) => disc(g, 14 + i * 8, 18 + Math.min(0, Math.sin(t * 7 - i * .9)) * 3, 2.5, R));
      else [[12, 30], [18, 26], [24, 15]].forEach(([y, w], i) => box(g, 8, y - 2, w * ease((c - 2 - i * .35) / .45), 2.6, 0, i ? "#59606e" : R));
    },
    crown(g, t) { const s = Math.abs(Math.sin(t * 3)); poly(g, [[4, 13], [12, 22], [22, 7], [32, 22], [40, 13], [36, 33], [8, 33]], "#ffb52e"); box(g, 8, 35, 28, 3.4, 0, "#ffb52e"); disc(g, 22, 27, 2.6, R); disc(g, 4, 11, 2 + s, W); disc(g, 40, 11, 3 - s, W); disc(g, 22, 5, 2.5, W); },
    music(g, t) { for (let i = 0; i < 9; i++) { const h = 5 + 27 * Math.abs(Math.sin(t * (2 + i % 3) + i * 1.7) * Math.cos(t * 1.3 + i)); box(g, 1 + i * 5, 40 - h, 3, h, 0, R); box(g, 1 + i * 5, 37 - h, 3, 1.5, 0, W); } },
    shield(g, t) { poly(g, [[22, 3], [38, 9], [37, 24], [31, 34], [22, 41], [13, 34], [7, 24], [6, 9]], R); const k = ease((t % 3) / .5); g.strokeStyle = W; g.lineWidth = 3.4; g.beginPath(); g.moveTo(14, 21); g.lineTo(14 + 6 * Math.min(1, k * 2), 21 + 6 * Math.min(1, k * 2)); if (k > .5) g.lineTo(20 + 11 * (k * 2 - 1), 27 - 13 * (k * 2 - 1)); g.stroke(); },
    rocket(g, t) { g.save(); g.translate(22 + Math.sin(t * 30) * .3, 20 + Math.sin(t * 3) * 1.5); poly(g, [[-8, 4], [-14, 14], [-7, 12]], R); poly(g, [[8, 4], [14, 14], [7, 12]], R); g.fillStyle = W; g.beginPath(); g.moveTo(0, -18); g.bezierCurveTo(10, -8, 9, 6, 6, 13); g.lineTo(-6, 13); g.bezierCurveTo(-9, 6, -10, -8, 0, -18); g.fill(); disc(g, 0, -3, 3.4, R); const f = 6 + Math.random() * 5; poly(g, [[-4, 14], [4, 14], [0, 14 + f]], "#ffb52e"); g.restore(); for (let i = 0; i < 6; i++) { const q = (t * .9 + i * .37) % 1; box(g, (i * 17 + 3) % 44, q * 50 - 4, 1, 4, 0, D); } },
    heart(g, t) { const b = 1 + Math.max(0, Math.sin(t * 6)) * .12; heart(g, 22, 22, 14 * b, R); disc(g, 15, 14, 2.4, W); },
    code(g, t) { text(g, "</>", 5.5, 10, 2, R); const s = "HELLO WORLD".slice(0, Math.floor((t * 5) % 16)); text(g, s.slice(-6), 2, 32, 1, W); if ((t * 2) % 1 < .5) box(g, 2 + s.slice(-6).length * 6, 32, 4, 7, 0, R); },
    battery(g, t) { g.strokeStyle = W; g.lineWidth = 2; g.beginPath(); g.roundRect(4, 12, 32, 20, 3); g.stroke(); box(g, 37.5, 18, 3, 8, 0, W); const n = Math.floor((t * 1.5) % 5); for (let i = 0; i < 4; i++) { g.globalAlpha = i < n ? 1 : i === n ? .45 : .12; box(g, 7.5 + i * 6.8, 15.5, 5, 13, 0, R); } g.globalAlpha = 1; },
  };
  function art(g, name, t) {
    if (name && name.startsWith("text:")) { const s = name.slice(5) || "?", k = width(s, 2) <= 44 ? 2 : 1; const w = width(s, k); text(g, s, w <= 44 ? (44 - w) / 2 : 44 - (t * 15) % (w + 44), 22 - 3.5 * k, k, R); return; }
    (ART[name] || ART.bubble)(g, t);
  }
  function on(g, name, t) { // draws a picture or a word in the middle of a screen of any size
    const cw = g.canvas.width, ch = g.canvas.height, m = String(name || "").match(/^(text|wave):(.*)$/s);
    if (!m) { g.save(); g.translate(Math.round((cw - 44) / 2), Math.round((ch - 44) / 2)); art(g, name, t); g.restore(); return; }
    const s = m[2] || "?", k = m[1] === "text" && width(s, 2) <= cw ? 2 : 1, w = width(s, k), x = w <= cw ? Math.round((cw - w) / 2) : cw - (t * 15) % (w + cw), y = Math.round((ch - 7 * k) / 2);
    if (m[1] === "text") return text(g, s, x, y, k, R);
    [...s].forEach((c, i) => text(g, c, x + i * 6, y + Math.round(Math.sin(t * 4 - i * .7) * 2.4), 1, (Math.floor(t * 5) - i) % 14 === 0 ? W : R));
  }
  window.LED = { on, tint, get color() { return R; }, text, width, face, art, names: Object.keys(ART) };
})();
