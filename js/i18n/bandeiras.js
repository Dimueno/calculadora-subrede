// Bandeiras em SVG (emojis de bandeira não aparecem no Windows). Todas em 30x20.

/** Pontos de uma estrela de 5 pontas centrada em (cx, cy) com raio r. */
function estrela(cx, cy, r) {
  const pontos = [];
  for (let i = 0; i < 10; i++) {
    const raio = i % 2 === 0 ? r : r * 0.382;
    const angulo = (Math.PI / 5) * i - Math.PI / 2;
    pontos.push(`${(cx + raio * Math.cos(angulo)).toFixed(2)},${(cy + raio * Math.sin(angulo)).toFixed(2)}`);
  }
  return pontos.join(' ');
}

const faixasEua = Array.from({ length: 7 }, (_, i) => (i % 2 === 0
  ? `<rect y="${((20 / 7) * i).toFixed(2)}" width="30" height="${(20 / 7).toFixed(2)}" fill="#B22234"/>` : '')).join('');

const FORMAS = {
  US: `<rect width="30" height="20" fill="#fff"/>${faixasEua}<rect width="12.5" height="11.43" fill="#3C3B6E"/>`
    + `<g fill="#fff">${[[2.5, 2.5], [6.25, 2.5], [10, 2.5], [4.4, 5.7], [8.1, 5.7], [2.5, 8.9], [6.25, 8.9], [10, 8.9]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.7"/>`).join('')}</g>`,
  BR: `<rect width="30" height="20" fill="#009C3B"/><polygon points="15,2 28,10 15,18 2,10" fill="#FFDF00"/>`
    + `<circle cx="15" cy="10" r="5" fill="#002776"/><path d="M10.2 9 Q15 7.4 19.8 11" stroke="#fff" stroke-width="1" fill="none"/>`,
  ES: `<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/>`,
  FR: `<rect width="10" height="20" fill="#0055A4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#EF4135"/>`,
  DE: `<rect width="30" height="6.67" fill="#000"/><rect y="6.67" width="30" height="6.67" fill="#DD0000"/><rect y="13.34" width="30" height="6.66" fill="#FFCE00"/>`,
  JP: `<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/>`,
  CN: `<rect width="30" height="20" fill="#DE2910"/><g fill="#FFDE00"><polygon points="${estrela(5, 5, 3)}"/>`
    + `${[[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => `<polygon points="${estrela(x, y, 1)}"/>`).join('')}</g>`,
  IN: `<rect width="30" height="6.67" fill="#FF9933"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.34" width="30" height="6.66" fill="#138808"/>`
    + `<g stroke="#000080" stroke-width="0.25" fill="none"><circle cx="15" cy="10" r="2.7" stroke-width="0.5"/><line x1="15" y1="10" x2="17.60" y2="10.00"/><line x1="15" y1="10" x2="17.51" y2="10.67"/><line x1="15" y1="10" x2="17.25" y2="11.30"/><line x1="15" y1="10" x2="16.84" y2="11.84"/><line x1="15" y1="10" x2="16.30" y2="12.25"/><line x1="15" y1="10" x2="15.67" y2="12.51"/><line x1="15" y1="10" x2="15.00" y2="12.60"/><line x1="15" y1="10" x2="14.33" y2="12.51"/><line x1="15" y1="10" x2="13.70" y2="12.25"/><line x1="15" y1="10" x2="13.16" y2="11.84"/><line x1="15" y1="10" x2="12.75" y2="11.30"/><line x1="15" y1="10" x2="12.49" y2="10.67"/><line x1="15" y1="10" x2="12.40" y2="10.00"/><line x1="15" y1="10" x2="12.49" y2="9.33"/><line x1="15" y1="10" x2="12.75" y2="8.70"/><line x1="15" y1="10" x2="13.16" y2="8.16"/><line x1="15" y1="10" x2="13.70" y2="7.75"/><line x1="15" y1="10" x2="14.33" y2="7.49"/><line x1="15" y1="10" x2="15.00" y2="7.40"/><line x1="15" y1="10" x2="15.67" y2="7.49"/><line x1="15" y1="10" x2="16.30" y2="7.75"/><line x1="15" y1="10" x2="16.84" y2="8.16"/><line x1="15" y1="10" x2="17.25" y2="8.70"/><line x1="15" y1="10" x2="17.51" y2="9.33"/></g>`,
};

/** Devolve o SVG (string) da bandeira do país (US, BR, ES, FR, DE, JP, CN, IN). */
export function bandeira(pais) {
  return `<svg class="bandeira" viewBox="0 0 30 20" width="24" height="16" role="img" aria-hidden="true" focusable="false">`
    + `${FORMAS[pais] ?? ''}<rect width="30" height="20" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1"/></svg>`;
}
