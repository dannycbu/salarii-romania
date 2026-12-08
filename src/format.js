const nf = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 });

export const lei = (x) => `${nf.format(Math.round(x))} lei`;
export const numar = (x) => nf.format(Math.round(x));
export const procent = (x, d = 1) =>
  `${new Intl.NumberFormat('ro-RO', { minimumFractionDigits: d, maximumFractionDigits: d }).format(x * 100)}%`;
export const semn = (x) => (x > 0 ? `+${numar(x)}` : x < 0 ? `−${numar(-x)}` : '0');
export const semnProcent = (x, d = 1) => (x > 0 ? '+' : x < 0 ? '−' : '') + procent(Math.abs(x), d);
