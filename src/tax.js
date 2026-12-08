// Modelul fiscal pentru salarii — sistemul actual și sistemul progresiv propus.
// Modul pur (fără dependențe), folosit și de aplicație, și de scripts/calibrate.mjs.

// Reguli în vigoare de la 1 iulie 2026.
export const RULES = {
  salariuMinim: 4325,
  cas: 0.25, // pensie
  cass: 0.10, // sănătate
  impozit: 0.10, // cota unică actuală
  // Suma netaxabilă pentru salariul minim (OUG 89/2025): 200 lei scutiți de CAS, CASS și impozit,
  // dacă salariul de bază e salariul minim și venitul brut nu depășește 4.600 lei.
  sumaNetaxabila: 200,
  plafonSumaNetaxabila: 4600,
  // Deducerea personală de bază (art. 77 Cod fiscal), fără persoane în întreținere:
  // 20% din salariul minim până la salariul minim, apoi -0,5 pp pentru fiecare tranșă (începută) de 50 lei,
  // până la salariul minim + 2.000 lei.
  deducereProcentBaza: 20,
  deducerePasLei: 50,
  deducerePasProcent: 0.5,
  deducerePlafonPesteMinim: 2000,
};

// Câștigul salarial mediu brut, total economie — ultima lună publicată de INS (TEMPO FOM107G, sep. 2026).
export const SALARIU_MEDIU = 9532;

// Grila progresivă propusă: pragurile sunt pe salariul BRUT, cotele se aplică
// pe partea de bază impozabilă (brut minus CAS și CASS) care cade în fiecare tranșă —
// exact ca la cota de 10% de acum, care se aplică tot după contribuții.
// Pragurile: salariul mediu și 1,5 × salariul mediu. Impactul bugetar: scripts/calibrate.mjs.
export const PROGRESIV = {
  transe: [
    { pana: RULES.salariuMinim, cota: 0 },
    { pana: SALARIU_MEDIU, cota: 0.10 },
    { pana: Math.round(1.5 * SALARIU_MEDIU), cota: 0.20 },
    { pana: Infinity, cota: 0.35 },
  ],
};

const round = (x) => Math.round(x);

// Suma netaxabilă se aplică doar pentru salariul minim (presupunem salariu de bază = salariul minim
// pentru venituri brute între salariul minim și plafonul de 4.600 lei).
export function sumaNetaxabila(brut, r = RULES) {
  return brut >= r.salariuMinim && brut <= r.plafonSumaNetaxabila ? r.sumaNetaxabila : 0;
}

export function deducerePersonala(brut, r = RULES) {
  if (brut <= r.salariuMinim) return Math.ceil((r.deducereProcentBaza / 100) * r.salariuMinim);
  const peste = brut - r.salariuMinim;
  if (peste > r.deducerePlafonPesteMinim) return 0;
  const pasi = Math.ceil(peste / r.deducerePasLei);
  const procent = Math.max(0, r.deducereProcentBaza - pasi * r.deducerePasProcent);
  return Math.ceil((procent / 100) * r.salariuMinim);
}

// CAS și CASS — identice în ambele sisteme.
export function contributii(brut, r = RULES) {
  const baza = Math.max(0, brut - sumaNetaxabila(brut, r));
  return { cas: round(baza * r.cas), cass: round(baza * r.cass) };
}

export function calculActual(brut, r = RULES) {
  const { cas, cass } = contributii(brut, r);
  const deducere = deducerePersonala(brut, r);
  const bazaImpozabila = Math.max(0, brut - sumaNetaxabila(brut, r) - cas - cass - deducere);
  const impozit = round(bazaImpozabila * r.impozit);
  return rezultat(brut, cas, cass, impozit, { deducere, bazaImpozabila });
}

// Impozitul progresiv: pe fiecare tranșă de brut, cota se aplică pe partea rămasă după CAS și CASS.
export function impozitProgresiv(brut, grila = PROGRESIV, r = RULES) {
  const fractieDupaContributii = 1 - r.cas - r.cass;
  let impozit = 0;
  let jos = 0;
  const detaliu = [];
  for (const t of grila.transe) {
    const parte = Math.max(0, Math.min(brut, t.pana) - jos);
    const imp = parte * fractieDupaContributii * t.cota;
    detaliu.push({ de: jos, pana: t.pana, cota: t.cota, parte, impozit: imp });
    impozit += imp;
    jos = t.pana;
    if (brut <= jos) break;
  }
  return { impozit: round(impozit), detaliu };
}

export function calculProgresiv(brut, grila = PROGRESIV, r = RULES) {
  const { cas, cass } = contributii(brut, r);
  const { impozit, detaliu } = impozitProgresiv(brut, grila, r);
  return rezultat(brut, cas, cass, impozit, { detaliu });
}

function rezultat(brut, cas, cass, impozit, extra) {
  const taxe = cas + cass + impozit;
  return {
    brut,
    cas,
    cass,
    impozit,
    taxe,
    net: brut - taxe,
    procentTaxe: brut > 0 ? taxe / brut : 0,
    ...extra,
  };
}
