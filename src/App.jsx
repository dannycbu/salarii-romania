import { useEffect, useState } from 'react';
import { loadManifest } from './data/loadData.js';
import Section from './components/Section.jsx';
import Placeholder from './components/Placeholder.jsx';
import Sources from './components/Sources.jsx';

// Secțiunile planificate ale aplicației. Fiecare va primi un grafic
// când adăugăm setul de date corespunzător în public/data/.
const SECTIONS = [
  {
    id: 'distributie',
    title: 'Distribuția pe tranșe de venit brut',
    lede: 'Câți salariați cu normă întreagă câștigă în fiecare tranșă, de la sub 3.700 lei la peste 30.000 lei brut pe lună.',
    chart: 'histogramă',
  },
  {
    id: 'sexe',
    title: 'Bărbați și femei',
    lede: 'Aceeași distribuție, separat pe sexe, și diferența de venit mediu.',
    chart: 'histograme suprapuse',
  },
  {
    id: 'activitati',
    title: 'Pe activități economice',
    lede: 'Salariul brut de bază și venitul brut realizat în fiecare secțiune CAEN.',
    chart: 'bare orizontale',
  },
  {
    id: 'ocupatii',
    title: 'Pe grupe de ocupații',
    lede: 'De la ocupații elementare la specialiști și conducători.',
    chart: 'bare orizontale',
  },
  {
    id: 'varsta',
    title: 'Pe grupe de vârstă',
    lede: 'Cum evoluează venitul de-a lungul carierei, pe sexe.',
    chart: 'linii',
  },
];

export default function App() {
  const [manifest, setManifest] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadManifest().then(setManifest).catch((e) => setError(e.message));
  }, []);

  const datasets = manifest?.datasets ?? [];

  return (
    <div className="page">
      <header className="masthead">
        <p className="kicker">Piața muncii · România</p>
        <h1>Cât câștigă, de fapt, salariații din România</h1>
        <p className="lede">
          Media ascunde forma distribuției. Aici ne uităm la toată curba: câți oameni
          sunt în fiecare tranșă de venit, pe sexe, vârste, ocupații și activități.
        </p>
        <p className="status" role="status">
          {error
            ? `Nu am putut încărca datele: ${error}`
            : manifest === null
              ? 'Se încarcă…'
              : datasets.length === 0
                ? 'Schelet — seturile de date urmează să fie adăugate.'
                : `${datasets.length} seturi de date încărcate.`}
        </p>
      </header>

      <nav className="toc" aria-label="Cuprins">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`}>{s.title}</a>
        ))}
      </nav>

      <main>
        {SECTIONS.map((s) => (
          <Section key={s.id} id={s.id} title={s.title} lede={s.lede}>
            <Placeholder chart={s.chart} />
          </Section>
        ))}
      </main>

      <Sources />
    </div>
  );
}
