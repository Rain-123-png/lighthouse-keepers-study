// Canvas-generated textures: wood, stone, storm window, charts, clock face, clues.
import * as THREE from 'three';

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function grain(ctx, w, h, base, streak, count, horizontal = true) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < count; i++) {
    ctx.strokeStyle = streak;
    ctx.globalAlpha = 0.05 + Math.random() * 0.13;
    ctx.lineWidth = 1 + Math.random() * 2.4;
    ctx.beginPath();
    if (horizontal) {
      const y = Math.random() * h;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + (Math.random() * 8 - 4), w * 0.7, y + (Math.random() * 8 - 4), w, y);
    } else {
      const x = Math.random() * w;
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + (Math.random() * 8 - 4), h * 0.3, x + (Math.random() * 8 - 4), h * 0.7, x, h);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export const woodTexture = () => canvasTex(512, 512, (ctx, w, h) => {
  grain(ctx, w, h, '#6b4423', '#3c2410', 90);
  grain(ctx, w, h, 'rgba(0,0,0,0)', '#a9763f', 50);
  ctx.fillStyle = 'rgba(30,16,6,.55)';
  for (let y = 0; y <= h; y += 128) ctx.fillRect(0, y - 2, w, 4);
});
export const floorTexture = () => canvasTex(512, 512, (ctx, w, h) => {
  grain(ctx, w, h, '#54401f', '#2e1f0c', 80, false);
  grain(ctx, w, h, 'rgba(0,0,0,0)', '#8a6a38', 44, false);
  ctx.fillStyle = 'rgba(20,12,4,.6)';
  for (let x = 0; x <= w; x += 86) ctx.fillRect(x - 2, 0, 4, h);
});
export const wallTexture = () => canvasTex(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#274d52'; ctx.fillRect(0, 0, w, h);
  for (let row = 0; row < 8; row++) {
    for (let col = -1; col < 4; col++) {
      const x = col * 150 + (row % 2) * 75, y = row * 64;
      const shade = 38 + Math.random() * 22;
      ctx.fillStyle = `rgb(${shade * 0.75},${shade + 42},${shade + 46})`;
      ctx.beginPath(); ctx.roundRect(x + 3, y + 3, 144, 58, 10); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,.06)';
      ctx.fillRect(x + 8, y + 6, 134, 8);
    }
  }
});
export const rugTexture = () => canvasTex(512, 384, (ctx, w, h) => {
  ctx.fillStyle = '#5e2233'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 7; ctx.strokeRect(20, 20, w - 40, h - 40);
  ctx.strokeStyle = '#2e6b6e'; ctx.lineWidth = 4; ctx.strokeRect(44, 44, w - 88, h - 88);
  ctx.fillStyle = '#c9973f';
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) {
    const x = 84 + i * 58, y = 76 + j * 58;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
    ctx.globalAlpha = 0.75; ctx.fillRect(-11, -11, 22, 22); ctx.restore();
  }
  ctx.globalAlpha = 1;
});
export const stormWindowTexture = () => canvasTex(512, 512, (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0a2e3e'); sky.addColorStop(0.55, '#14505e'); sky.addColorStop(1, '#0b3542');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  // Moon with halo, upper right.
  const halo = ctx.createRadialGradient(392, 108, 8, 392, 108, 130);
  halo.addColorStop(0, 'rgba(240,248,220,.85)'); halo.addColorStop(0.25, 'rgba(200,230,220,.28)');
  halo.addColorStop(1, 'rgba(200,230,220,0)');
  ctx.fillStyle = halo; ctx.fillRect(240, 0, 272, 260);
  ctx.fillStyle = '#f2f4da'; ctx.beginPath(); ctx.arc(392, 108, 38, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(180,190,170,.5)';
  [[378, 96, 8], [404, 122, 6], [396, 88, 5]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  });
  // Storm clouds.
  ctx.fillStyle = 'rgba(8,26,36,.78)';
  for (let i = 0; i < 16; i++) {
    const x = Math.random() * w, y = Math.random() * 170;
    ctx.beginPath(); ctx.ellipse(x, y, 60 + Math.random() * 90, 20 + Math.random() * 22, 0, 0, 7); ctx.fill();
  }
  // Sea with whitecaps.
  ctx.fillStyle = '#0d3d4a'; ctx.fillRect(0, 318, w, h - 318);
  ctx.strokeStyle = 'rgba(220,245,240,.8)'; ctx.lineWidth = 3;
  for (let row = 0; row < 7; row++) {
    ctx.beginPath();
    const y = 336 + row * 25;
    for (let x = 0; x <= w; x += 16) {
      const yy = y + Math.sin(x * 0.05 + row * 1.7) * 6;
      x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.globalAlpha = 0.35 + row * 0.09; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Rain streaks.
  ctx.strokeStyle = 'rgba(200,235,240,.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 110; i++) {
    const x = Math.random() * w, y = Math.random() * h;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 30); ctx.stroke();
  }
});
export const clockFaceTexture = () => canvasTex(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#f4e8c8'; ctx.beginPath(); ctx.arc(256, 256, 250, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(256, 256, 238, 0, 7); ctx.stroke();
  ctx.fillStyle = '#4a3410'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.font = 'bold 52px Georgia, serif';
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, 256 + Math.cos(a) * 186, 256 + Math.sin(a) * 186);
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    ctx.save(); ctx.translate(256, 256); ctx.rotate(a);
    ctx.fillRect(-2, -232, i % 5 === 0 ? 5 : 3, i % 5 === 0 ? 22 : 12);
    ctx.restore();
  }
  ctx.font = 'italic 30px Georgia, serif'; ctx.fillStyle = '#8a6a34';
  ctx.fillText('E. Marlow & Sons', 256, 342);
});
export const chartTexture = () => canvasTex(512, 384, (ctx, w, h) => {
  ctx.fillStyle = '#e9d9ae'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 6; ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.fillStyle = '#4a3410'; ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('SIGNAL ORDER', w / 2, 58);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('when the current returns', w / 2, 92);
  const flags = [
    ['#1f8a8c', 'SEA', 'first'],
    ['#e8a83c', 'LAMP', 'second'],
    ['#c23b2e', 'DANGER', 'last'],
  ];
  flags.forEach(([color, name, order], i) => {
    const x = 78 + i * 150;
    ctx.strokeStyle = '#5a4320'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, 130); ctx.lineTo(x, 268); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x, 132); ctx.lineTo(x + 104, 156); ctx.lineTo(x, 182); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3410'; ctx.font = 'bold 27px Georgia, serif';
    ctx.fillText(name, x + 48, 306);
    ctx.font = 'italic 23px Georgia, serif'; ctx.fillStyle = '#8a5a10';
    ctx.fillText(order, x + 48, 338);
  });
});
export const seaChartTexture = () => canvasTex(512, 384, (ctx, w, h) => {
  ctx.fillStyle = '#dcc794'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#7fb3b0';
  ctx.beginPath(); ctx.moveTo(0, 250);
  ctx.bezierCurveTo(140, 190, 210, 300, 330, 240);
  ctx.bezierCurveTo(420, 196, 470, 230, 512, 210);
  ctx.lineTo(512, 384); ctx.lineTo(0, 384); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,67,32,.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(150, 150, 34 + i * 30, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#c23b2e';
  ctx.beginPath(); ctx.arc(150, 150, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3410'; ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Gull Rock', 176, 142);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('the reef that sings', 176, 176);
  ctx.strokeStyle = '#8a5a10'; ctx.setLineDash([8, 7]); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(150, 150); ctx.quadraticCurveTo(300, 90, 448, 150); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#4a3410'; ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('✕', 436, 162);
});
export const portraitTexture = () => canvasTex(384, 512, (ctx, w, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#173a42'); bg.addColorStop(1, '#0a2229');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,205,110,.2)';
  ctx.beginPath(); ctx.arc(292, 104, 56, 0, 7); ctx.fill();
  ctx.fillStyle = '#f6c453'; ctx.beginPath(); ctx.arc(292, 104, 26, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(246,196,83,.65)'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(292, 104); ctx.lineTo(30, 196); ctx.stroke();
  // Keeper silhouette: cap, beard, oilskin coat.
  ctx.fillStyle = '#10181c';
  ctx.beginPath(); ctx.ellipse(180, 250, 74, 88, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(84, 512); ctx.quadraticCurveTo(96, 356, 180, 342);
  ctx.quadraticCurveTo(264, 356, 276, 512); ctx.closePath(); ctx.fill();
  ctx.fillRect(104, 150, 152, 26);
  ctx.beginPath(); ctx.ellipse(180, 152, 70, 34, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath(); ctx.moveTo(128, 268); ctx.quadraticCurveTo(180, 402, 232, 268);
  ctx.quadraticCurveTo(180, 312, 128, 268); ctx.fill();
  ctx.fillStyle = '#d8b58a';
  ctx.beginPath(); ctx.ellipse(180, 226, 46, 52, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#10181c';
  ctx.beginPath(); ctx.arc(162, 220, 5, 0, 7); ctx.arc(198, 220, 5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#10181c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(180, 244, 17, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = '#f4e8c8'; ctx.font = 'italic 25px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Keeper E. Marlow, 1897', w / 2, 484);
});
export const projectionTexture = () => canvasTex(512, 256, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(256, 128, 20, 256, 128, 250);
  glow.addColorStop(0, 'rgba(255,220,150,.34)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ffbe55'; ctx.shadowBlur = 26;
  ctx.fillStyle = '#fff0c0';
  ctx.font = 'bold 128px Georgia, serif';
  ctx.fillText('2 7 4 9', 256, 118);
  ctx.shadowBlur = 12; ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('· the lens remembers ·', 256, 212);
});
export const glowTexture = () => canvasTex(256, 256, (ctx, w, h) => {
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,236,180,1)');
  g.addColorStop(0.28, 'rgba(255,196,92,.62)');
  g.addColorStop(0.62, 'rgba(255,150,50,.18)');
  g.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
});
export const bookSpineTexture = (title, bg, fg) => canvasTex(96, 384, (ctx, w, h) => {
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = fg;
  ctx.fillRect(8, 22, w - 16, 5); ctx.fillRect(8, h - 27, w - 16, 5);
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-Math.PI / 2);
  ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, 0, 0); ctx.restore();
});
