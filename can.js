/* 缶の見本（選んだ配合と名前がその場でラベルに反映される SVG） */
HS._canN = 0;
HS.canSVG = function (o) {
  const u = 'c' + (++HS._canN);
  // o: { b,a,u,m, size, name, lang, compact }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const name = (o.name || '').trim() || 'HASUMI';
  const up = name.toUpperCase();
  let lines = [up];
  if (up.length > 10) {
    const mid = Math.floor(up.length / 2);
    let cut = -1, best = 99;
    for (let i = 0; i < up.length; i++) if (up[i] === ' ' && Math.abs(i - mid) < best) { best = Math.abs(i - mid); cut = i; }
    lines = cut > 0 ? [up.slice(0, cut), up.slice(cut + 1)] : [up.slice(0, mid), up.slice(mid)];
  }
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = Math.max(10, Math.min(lines.length > 1 ? 17 : 26, 90 / (longest * 0.64)));
  const rows = [['B', o.b], ['A', o.a], ['U', o.u], ['M', o.m]];
  const labelX = 52, labelW = 196;
  let dots = '';
  rows.forEach(([k, v], i) => {
    const y = 176 + i * 30;
    dots += `<text x="${labelX + 12}" y="${y + 4}" class="cl-k">${k}</text>`;
    for (let n = 1; n <= 4; n++) {
      const cx = labelX + 34 + (n - 1) * 13;
      dots += n <= v
        ? `<circle cx="${cx}" cy="${y}" r="4.2" fill="#3f6a17"/>`
        : `<circle cx="${cx}" cy="${y}" r="3.6" fill="none" stroke="#8b7a5a" stroke-width="1"/>`;
    }
  });
  const code = `${o.b}-${o.a}-${o.u}-${o.m}`;
  return `
<svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(name)} ・ ${o.size}g ・ ${code}">
  <defs>
    <linearGradient id="${u}body" x1="0" x2="1">
      <stop offset="0" stop-color="#1b1d21"/><stop offset=".22" stop-color="#3a3e45"/>
      <stop offset=".5" stop-color="#2a2d33"/><stop offset=".85" stop-color="#16181b"/><stop offset="1" stop-color="#25282d"/>
    </linearGradient>
    <linearGradient id="${u}kraft" x1="0" x2="1">
      <stop offset="0" stop-color="#cdb98f"/><stop offset=".25" stop-color="#e9d9b6"/>
      <stop offset=".7" stop-color="#e2cfa8"/><stop offset="1" stop-color="#bfa97c"/>
    </linearGradient>
    <linearGradient id="${u}lid" x1="0" x2="1">
      <stop offset="0" stop-color="#232529"/><stop offset=".3" stop-color="#4a4f57"/><stop offset="1" stop-color="#1a1c1f"/>
    </linearGradient>
    <filter id="${u}sh" x="-20%" y="-10%" width="140%" height="130%"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>
  <ellipse cx="150" cy="378" rx="104" ry="10" fill="#1d2023" opacity=".22" filter="url(#${u}sh)"/>
  <rect x="40" y="70" width="220" height="300" rx="18" fill="url(#${u}body)"/>
  <rect x="38" y="40" width="224" height="62" rx="16" fill="url(#${u}lid)"/>
  <rect x="38" y="96" width="224" height="6" fill="#0f1012" opacity=".55"/>
  <path d="M38 56 C 60 40, 120 34, 150 44 C 170 50, 160 76, 140 80 C 118 84, 96 78, 84 92 C 78 99, 70 96, 62 92 C 50 86, 40 84, 38 72 Z" fill="#7bb32e"/>
  <path d="M86 88 C 84 120, 88 160, 86 200 C 85 214, 79 214, 79 200 L 80 92 Z" fill="#7bb32e"/>
  <path d="M232 52 C 244 56, 250 66, 246 78 L 244 150 C 243 160, 237 160, 237 150 L 236 80 C 234 70, 228 60, 232 52 Z" fill="#7bb32e"/>
  <rect x="${labelX}" y="124" width="${labelW}" height="222" fill="url(#${u}kraft)"/>
  <line x1="${labelX + 84}" y1="134" x2="${labelX + 84}" y2="336" stroke="#8b7a5a" stroke-width=".8"/>
  <text x="${labelX + 12}" y="148" class="cl-s">BLEND</text>
  <text x="${labelX + 12}" y="160" class="cl-s">${code}</text>
  ${dots}
  <text x="${labelX + 12}" y="320" class="cl-s">HASUMI</text>
  <text x="${labelX + 12}" y="332" class="cl-s">TOKYO</text>
  ${lines.map((l, i) => `<text x="${labelX + 94}" y="${(lines.length > 1 ? 146 : 160) + i * (fs + 3)}" class="cl-name" style="font-size:${fs.toFixed(1)}px">${esc(l)}</text>`).join('')}
  <text x="${labelX + 94}" y="180" class="cl-s">MADE TO ORDER MATCHA</text>
  <line x1="${labelX + 94}" y1="196" x2="${labelX + labelW - 10}" y2="196" stroke="#8b7a5a" stroke-width=".8"/>
  <text x="${labelX + labelW - 10}" y="230" text-anchor="end" class="cl-size">${o.size}g</text>
  <text x="${labelX + 94}" y="262" class="cl-s">Blended in</text>
  <text x="${labelX + 94}" y="274" class="cl-s">Kiyosumi, Tokyo</text>
  <text x="${labelX + 94}" y="300" class="cl-s">Made in Japan</text>
  <text x="${labelX + 94}" y="332" class="cl-jp">葉澄</text>
  <rect x="40" y="70" width="18" height="300" fill="#fff" opacity=".04"/>
</svg>`;
};
