// Caută grile progresive (0% până la salariul minim, 10% până la P1, C2 până la P2, C3 peste P2)
// care aduc la buget același impozit pe salarii ca sistemul actual.
// Rulare: node scripts/calibrate.mjs

import { readFileSync } from 'node:fs';
import { RULES, PROGRESIV } from '../src/tax.js';
import { buildPopulation, simuleaza } from '../src/population.js';

const dist = JSON.parse(readFileSync(new URL('../src/data/distributie-oct2024.json', import.meta.url), 'utf8'));
const pop = buildPopulation(dist);

const lei = (x) => Math.round(x).toLocaleString('ro-RO');
const pc = (x, d = 1) => `${(x * 100).toFixed(d)}%`;

console.log(`Salariați: ${lei(pop.total)} | factor 2024→2026: ${pop.factor.toFixed(4)} | medie brută 2026: ${lei(pop.medieBruta)} lei`);
console.log(`Tranșa >30.000 (2024): medie ${lei(pop.medieTop)} lei, Pareto alfa ${pop.alfa.toFixed(2)}`);
console.log(`Impozit actual: ${lei(pop.impozitActual)} lei/lună ≈ ${(pop.impozitActual * 12 / 1e9).toFixed(2)} mld lei/an\n`);

const grila = (p1, c2, p2, c3) => ({
  transe: [
    { pana: RULES.salariuMinim, cota: 0 },
    { pana: p1, cota: 0.1 },
    { pana: p2, cota: c2 },
    { pana: Infinity, cota: c3 },
  ],
});

const doar10 = simuleaza(pop, { transe: [{ pana: RULES.salariuMinim, cota: 0 }, { pana: Infinity, cota: 0.1 }] });
console.log(`Doar 0% + 10%: diferență ${pc(doar10.diferenta)} față de impozitul actual\n`);

console.log('Grile neutre (±0,4%), pe combinații de cote:');
for (const [c2, c3] of [[0.2, 0.3], [0.2, 0.35], [0.2, 0.4], [0.25, 0.35]]) {
  for (let p1 = 6000; p1 <= 12000; p1 += 500) {
    for (let p2 = p1 + 1000; p2 <= 40000; p2 += 500) {
      const s = simuleaza(pop, grila(p1, c2, p2, c3));
      if (Math.abs(s.diferenta) > 0.004) continue;
      console.log(
        `  10%→${lei(p1)}  ${c2 * 100}%→${lei(p2)}  ${c3 * 100}% peste | buget ${pc(s.diferenta, 2)} | câștigă ${pc(s.pondereCastiga)} | pierde de la ${lei(s.pragPierdere)} lei`
      );
    }
  }
}

const ales = simuleaza(pop, PROGRESIV);
console.log(`\nGrila aleasă (src/tax.js): buget ${pc(ales.diferenta, 2)}, câștigă ${pc(ales.pondereCastiga)}, pierde de la ${lei(ales.pragPierdere)} lei brut`);
