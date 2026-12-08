# Impozit progresiv pe salarii — simulare pentru România

Ce ar însemna înlocuirea cotei unice de 10% pe salarii cu un impozit progresiv,
**neutru bugetar** (statul încasează la fel), cu CAS și CASS neschimbate.

Live: https://dannycbu.github.io/salarii-romania/

## Grila implicită

Pragurile sunt legate de câștigul salarial mediu brut (9.532 lei, septembrie 2026 — INS TEMPO FOM107G):

| Salariu brut lunar | Cotă |
|--------------------|------|
| până la 4.325 lei (salariul minim) | 0% |
| 4.325 – 9.532 lei (salariul mediu) | 10% |
| 9.532 – 14.298 lei (1,5 × salariul mediu) | 20% |
| peste 14.298 lei | 35% |

Cotele se aplică, ca acum, pe salariu după scăderea CAS și CASS (pe 65% din partea de brut din fiecare
tranșă). Deducerea personală dispare, înlocuită de tranșa de 0%.

Rezultat (populația de 4,6 mil. salariați cu normă întreagă din ancheta INS, la nivelul salariilor din 2026):

- impozit încasat: **+0,59%** față de sistemul actual (≈ 2,68 mld. lei/lună, 32 mld. lei/an) — practic neutru;
- **84,3%** dintre salariați plătesc mai puțin impozit;
- se pierde de la **≈ 13.875 lei brut** pe lună în sus.

Varianta calibrată exact (10% → 9.000, 20% → 15.500, 35% peste) dă +0,02% la buget, 82,9% câștigă.

Fără praguri suplimentare (doar 0% + 10%), bugetul ar pierde 43,6% din impozitul pe salarii.
Alte grile neutre găsite (rulează `node scripts/calibrate.mjs`):

- 10% → 7.000, 20% → 20.000, 30% peste (24% pierd, de la ~11.400 lei)
- 10% → 10.000, 25% → 17.500, 35% peste (19% pierd, de la ~12.900 lei)
- 10% → 11.000, 20% → 15.000, 40% peste (13% pierd, de la ~15.100 lei)

În aplicație pragurile și cotele pot fi modificate, iar efectul bugetar se recalculează pe loc.

## Ce face aplicația

1. **Calculator** — salariul brut introdus → CAS, CASS, impozit, total rețineri și net, acum vs. progresiv.
2. **Tabel** — salarii brute de la 3.000 la 30.000 lei: procentul reținerilor și netul, acum vs. progresiv.
3. **Grila** — pragurile și cotele, editabile, cu impactul asupra bugetului și ponderea celor care câștigă.

## Rulare locală

```
npm install
npm run dev                    # http://localhost:5178
node scripts/calibrate.mjs     # recalculează grilele neutre bugetar
npm run build
```

Deploy automat pe GitHub Pages la fiecare push pe `main`.

## Structură

```
src/tax.js                  regulile fiscale actuale (iulie 2026) și grila progresivă
src/population.js           populația sintetică de salarii 2026 + simularea bugetară
src/data/distributie-oct2024.json   distribuția INS pe 16 tranșe de venit brut
src/components/             Calculator, TabelComparativ, Grila, Sources
scripts/calibrate.mjs       căutarea grilelor neutre bugetar
data/raw/                   fișierele sursă INS (xlsx, pdf, csv TEMPO)
```

## Reguli fiscale actuale modelate (de la 1 iulie 2026)

- Salariul minim 4.325 lei; CAS 25%, CASS 10%, impozit 10%.
- Deducerea personală de bază (fără persoane în întreținere): 20% din salariul minim până la salariul
  minim, −0,5 pp la fiecare 50 lei peste, zero peste 6.325 lei.
- Suma netaxabilă de 200 lei la salariul minim (venit brut ≤ 4.600 lei).
- Nemodelate: deduceri pentru persoane în întreținere, tineri sub 26 ani, copii la școală; scutiri pentru dizabilități.

## Date și ipoteze

- **Distribuția salariilor**: INS, *Ancheta salariilor în luna octombrie 2024* (publicată 28.11.2025),
  pe baza D112 și REGES — 4.615.393 salariați cu normă întreagă, 16 tranșe de venit brut realizat.
  Octombrie 2025 va fi publicat de INS pe 18.12.2026.
- **Actualizare la 2026**: salariile cresc cu creșterea câștigului mediu brut (INS TEMPO FOM107G:
  oct. 2024 8.612 lei → oct. 2026 estimat 9.610 lei, factor 1,116), dar nu sub salariul minim de 4.325 lei.
- În tranșe, salariile sunt distribuite uniform; peste 30.000 lei, distribuție Pareto (α ≈ 3,9)
  calibrată pe media totală INS (8.374 lei).
- **Acoperire**: ancheta exclude administrația publică și apărarea (CAEN 84), funcționarii publici,
  magistrații, forțele armate și normele parțiale; neutralitatea e calculată pe sectorul acoperit.
- Nu sunt incluse efecte de comportament (evaziune, renegocieri, trecere la PFA/SRL).

Fișiere în `data/raw/`: anexele INS pentru octombrie 2023 și 2024 (xlsx + pdf) și seriile TEMPO
FOM107G (brut), FOM106G (net), FOM108C (brut orar), ian. 2025 – sep. 2026.
