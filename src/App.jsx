import { useMemo, useRef, useState } from 'react';
import dist from './data/distributie-oct2024.json';
import { PROGRESIV, RULES, SALARIU_MEDIU } from './tax.js';
import { buildPopulation, simuleaza } from './population.js';
import Section from './components/Section.jsx';
import Grila from './components/Grila.jsx';
import Calculator from './components/Calculator.jsx';
import TabelComparativ from './components/TabelComparativ.jsx';
import Sources from './components/Sources.jsx';

// Grila editabilă: P1, C2, P2, C3 (prima tranșă e fixă: 0% până la salariul minim, apoi 10%).
const GRILA_IMPLICITA = {
  p1: PROGRESIV.transe[1].pana,
  c2: PROGRESIV.transe[2].cota,
  p2: PROGRESIV.transe[2].pana,
  c3: PROGRESIV.transe[3].cota,
};

function construiesteGrila({ p1, c2, p2, c3 }) {
  return {
    transe: [
      { pana: RULES.salariuMinim, cota: 0 },
      { pana: p1, cota: 0.1 },
      { pana: p2, cota: c2 },
      { pana: Infinity, cota: c3 },
    ],
  };
}

function esteValida({ p1, c2, p2, c3 }) {
  return p1 > RULES.salariuMinim && p2 > p1 && c2 >= 0 && c2 <= 1 && c3 >= 0 && c3 <= 1;
}

const populatie = buildPopulation(dist);

export default function App() {
  const [param, setParam] = useState(GRILA_IMPLICITA);
  const [brut, setBrut] = useState(SALARIU_MEDIU);

  // Cât timp grila editată e invalidă (ex. în timpul tastării unui prag), calculele folosesc ultima grilă validă.
  const invalid = !esteValida(param);
  const ultimaValida = useRef(param);
  if (!invalid) ultimaValida.current = param;
  const efectiv = invalid ? ultimaValida.current : param;

  const grila = useMemo(() => construiesteGrila(efectiv), [efectiv]);
  const sim = useMemo(() => simuleaza(populatie, grila), [grila]);

  return (
    <div className="page">
      <header className="masthead">
        <p className="kicker">Simulare fiscală · salarii 2026</p>
        <h1>Ce ar însemna un impozit progresiv pe salarii</h1>
        <p className="lede">
          Salariul minim nu mai plătește impozit, iar partea de peste el se impozitează cu 10%.
          Două praguri mai sus recuperează diferența, astfel încât bugetul încasează la fel ca acum.
          CAS și CASS rămân neschimbate.
        </p>
      </header>

      <main>
        <Section
          id="grila"
          title="Grila propusă și efectul asupra bugetului"
          lede="Pragurile sunt salariul mediu brut (9.532 lei, septembrie 2026) și de 1,5 ori salariul mediu. Impozitul pe salarii încasat rămâne practic același. Poți modifica pragurile și cotele pentru a vedea alte variante."
        >
          <Grila
            param={param}
            setParam={setParam}
            implicit={GRILA_IMPLICITA}
            invalid={invalid}
            sim={sim}
            populatie={populatie}
          />
        </Section>

        <Section
          id="calculator"
          title="Cât ai plăti tu"
          lede="Introdu salariul brut lunar și compară reținerile de acum cu cele din grila progresivă. Valoarea inițială e salariul mediu brut."
        >
          <Calculator brut={brut} setBrut={setBrut} grila={grila} />
        </Section>

        <Section
          id="tabel"
          title="Comparație pe niveluri de salariu"
          lede="Procentul total reținut din brut (CAS + CASS + impozit) și salariul net, acum și cu impozit progresiv."
        >
          <TabelComparativ grila={grila} brutUtilizator={brut} />
        </Section>
      </main>

      <Sources populatie={populatie} />
    </div>
  );
}
