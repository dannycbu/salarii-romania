# Salariile din România

Aplicație care arată **distribuția salariilor** din România — nu doar media, ci toată curba:
câți salariați sunt în fiecare tranșă de venit, pe sexe, vârste, ocupații și activități economice.

Live: https://dannycbu.github.io/salarii-romania/

## Rulare locală

```
npm install
npm run dev      # http://localhost:5178
npm run build    # build de producție în dist/
```

Deploy-ul pe GitHub Pages se face automat la fiecare push pe `main`
(`.github/workflows/deploy-pages.yml`).

## Structură

```
data/raw/          fișierele sursă descărcate de la INS (xlsx + pdf), neprelucrate
public/data/       seturile de date JSON pe care le citește aplicația
  manifest.json    lista seturilor disponibile
src/
  App.jsx          pagina și secțiunile
  components/      Section, Placeholder (ține locul graficelor), Sources
  data/loadData.js încărcarea manifestului și a seturilor de date
```

## Sursa datelor

**INS — Ancheta salariilor în luna octombrie** (comunicatul „Salariile în luna octombrie”),
construită pe date administrative: declarația D112 (ANAF) și registrul REGES (Inspecția Muncii).

Cel mai recent an disponibil: **octombrie 2024** (publicat 28.11.2025). Comunicatul pentru
octombrie 2025 este programat de INS pentru 18.12.2026.

Ce conține anexa xlsx (`data/raw/ins-venitul-brut-octombrie2024.xlsx`):

| Foaie     | Conținut |
|-----------|----------|
| grafic 1  | Număr de salariați pe **16 tranșe de venit brut realizat**, bărbați / femei |
| grafic 2  | Salariul brut de bază și venitul brut realizat pe activități CAEN |
| grafic 3  | Venitul brut realizat pe grupe de vârstă și sexe |
| Tabel 1   | Nr. salariați, salariu de bază, venit realizat pe activități CAEN și sexe |
| Tabel 2   | Idem, pe grupe majore de ocupații (ISCO-08) |
| Tabel 3   | Idem, pe grupe de vârstă |
| Tabel 4   | Structura procentuală pe tranșe de venit, total / bărbați / femei |

Repere octombrie 2024:

- 4.615.393 salariați cu normă întreagă care au lucrat cel puțin 23 de zile (47% femei)
- venit brut realizat mediu: 8.374 lei (bărbați 8.605, femei 8.114); salariu brut de bază mediu: 6.553 lei
- 35,1% sub 5.000 lei brut, ~40% între 5.001 și 10.000 lei, ~25% peste 10.000 lei, 1,5% peste 30.000 lei

Tranșele (lei brut/lună): ≤3700, 3701–4000, 4001–4500, 4501–5000, 5001–6000, 6001–7000,
7001–8000, 8001–10000, 10001–12000, 12001–14000, 14001–16000, 16001–18000, 18001–22000,
22001–26000, 26001–30000, >30000.

**Ce nu acoperă:** administrația publică și apărarea (CAEN 84), funcționarii publici, magistrații,
demnitarii, forțele armate, zilierii și salariații cu normă parțială.

### Date 2026 (TEMPO, descărcate 08.12.2026)

Pentru 2026, INS publică **doar medii lunare**, nu distribuție pe tranșe. Fișierele din
`data/raw/` (CSV exportat din TEMPO, ian. 2025 – sep. 2026, 102 activități CAEN Rev.3):

| Fișier | Matrice | Conținut |
|--------|---------|----------|
| `tempo-FOM107G.csv` | FOM107G | Câștigul salarial mediu **brut** lunar pe activități CAEN Rev.3 |
| `tempo-FOM106G.csv` | FOM106G | Câștigul salarial mediu **net** lunar pe activități CAEN Rev.3 |
| `tempo-FOM108C.csv` | FOM108C | Câștigul salarial mediu brut **orar** pe activități CAEN Rev.3 |

Total economie 2026 (lei): brut 9.220 (ian.) → 9.532 (sep.); net 5.518 (ian.) → 5.717 (sep.).
Pe județe și sexe (FOM106H / FOM107H) există doar anual, cel mai recent 2025.

Alte surse utile pentru mai târziu:

- INS TEMPO `FOM121A` / `FOM121B` — serii 2013–2024 pe activități, ocupații, vârste și sexe (doar medii, nu tranșe)
- INS TEMPO `FOM120A` — indicatori din ancheta structurii câștigurilor salariale (Eurostat SES)
- Câștigul salarial mediu lunar (comunicatul lunar INS) — medie pe toată economia, inclusiv sectorul public
