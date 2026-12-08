// Populația sintetică de salarii brute lunare (nivel 2026), construită din distribuția INS
// pe tranșe din octombrie 2024, și simularea impactului bugetar al unei grile progresive.
//
// Ipoteze:
// - prima tranșă („până la 3.700 lei”) = salariul minim din 2024 (normă întreagă, lună completă);
// - în interiorul tranșelor închise, salariile sunt distribuite uniform;
// - tranșa deschisă (peste 30.000 lei) urmează o distribuție Pareto, cu media aleasă astfel încât
//   media totală să fie exact venitul mediu brut publicat de INS (8.374 lei);
// - actualizare la 2026: fiecare salariu crește cu creșterea câștigului mediu brut
//   (oct. 2024 → oct. 2026 estimat), dar nu poate fi sub noul salariu minim (4.325 lei).

import { RULES, calculActual, impozitProgresiv } from './tax.js';

// Câștigul salarial mediu brut, total economie (INS / TEMPO FOM107G):
// oct. 2024 = 8.612; sep. 2025 = 9.078; oct. 2025 = 9.152; sep. 2026 = 9.532 lei.
export const CASTIG_MEDIU = { oct2024: 8612, sep2025: 9078, oct2025: 9152, sep2026: 9532 };
export const FACTOR_CRESTERE =
  (CASTIG_MEDIU.oct2025 * (CASTIG_MEDIU.sep2026 / CASTIG_MEDIU.sep2025)) / CASTIG_MEDIU.oct2024;

export function buildPopulation(dist, { factor = FACTOR_CRESTERE, salariuMinim = RULES.salariuMinim, puncte = 300 } = {}) {
  const transe = dist.transe.map((t) => ({ ...t, n: t.barbati + t.femei }));
  const total = transe.reduce((s, t) => s + t.n, 0);

  let masaInchise = 0;
  for (const t of transe) {
    if (t.pana === null) continue;
    masaInchise += t.n * (t.de === 0 ? dist.salariuMinim : (t.de + t.pana) / 2);
  }
  const top = transe[transe.length - 1];
  const medieTop = (dist.venitMediuBrut * total - masaInchise) / top.n;
  const alfa = medieTop / (medieTop - top.de); // Pareto: medie = alfa·xm / (alfa − 1)

  const pct = [];
  for (const t of transe) {
    if (t.de === 0) {
      pct.push([dist.salariuMinim, t.n]);
    } else if (t.pana !== null) {
      for (let i = 0; i < puncte; i++) pct.push([t.de + ((i + 0.5) / puncte) * (t.pana - t.de), t.n / puncte]);
    } else {
      const k = puncte * 10;
      for (let i = 0; i < k; i++) pct.push([t.de / Math.pow(1 - (i + 0.5) / k, 1 / alfa), t.n / k]);
    }
  }

  const populatie = pct.map(([w, pondere]) => {
    const brut = Math.max(salariuMinim, w * factor);
    return { brut, pondere, impozitActual: calculActual(brut).impozit };
  });
  const impozitActual = populatie.reduce((s, p) => s + p.impozitActual * p.pondere, 0);
  const masaSalariala = populatie.reduce((s, p) => s + p.brut * p.pondere, 0);

  return { populatie, total, impozitActual, medieBruta: masaSalariala / total, medieTop, alfa, factor };
}

// Impactul unei grile asupra bugetului și al salariaților.
export function simuleaza(pop, grila) {
  let propus = 0;
  let castiga = 0;
  let pierd = 0;
  for (const p of pop.populatie) {
    const t = impozitProgresiv(p.brut, grila).impozit;
    propus += t * p.pondere;
    if (t < p.impozitActual) castiga += p.pondere;
    else if (t > p.impozitActual) pierd += p.pondere;
  }
  return {
    actual: pop.impozitActual,
    propus,
    diferenta: propus / pop.impozitActual - 1,
    pondereCastiga: castiga / pop.total,
    ponderePierd: pierd / pop.total,
    pragPierdere: pragPierdere(grila),
  };
}

// Primul salariu brut (pas de 25 lei) de la care impozitul progresiv e mai mare decât cel actual.
export function pragPierdere(grila, max = 100000) {
  for (let w = RULES.salariuMinim; w <= max; w += 25) {
    if (impozitProgresiv(w, grila).impozit > calculActual(w).impozit) return w;
  }
  return null;
}
