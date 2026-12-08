import { CASTIG_MEDIU } from '../population.js';
import { numar } from '../format.js';

export default function Sources({ populatie }) {
  return (
    <footer className="sources">
      <h2>Metodologie și surse</h2>
      <h3>Reguli fiscale actuale (de la 1 iulie 2026)</h3>
      <ul>
        <li>Salariul minim brut: 4.325 lei. CAS 25%, CASS 10%, impozit 10%.</li>
        <li>
          Deducerea personală de bază, fără persoane în întreținere: 20% din salariul minim până la salariul minim,
          scade cu 0,5 puncte procentuale la fiecare 50 de lei în plus și dispare peste 6.325 lei brut.
        </li>
        <li>
          Suma netaxabilă de 200 lei pentru salariul minim, dacă venitul brut nu depășește 4.600 lei. Presupunem
          că salariul de bază e salariul minim pentru orice venit brut în acest interval.
        </li>
        <li>
          Nu sunt modelate: deducerile pentru persoane în întreținere, deducerea pentru tinerii sub 26 de ani,
          deducerea pentru copii la școală, scutirile pentru persoane cu dizabilități.
        </li>
      </ul>

      <h3>Cum am calculat neutralitatea bugetară</h3>
      <ul>
        <li>
          Distribuția salariilor: INS, <em>Ancheta salariilor în luna octombrie 2024</em>, cu 16 tranșe de venit brut
          realizat pentru {numar(populatie.total)} salariați cu normă întreagă (date din D112 și REGES).
        </li>
        <li>
          Salariile din 2024 sunt aduse la nivelul din 2026 cu creșterea câștigului salarial mediu brut
          (oct. 2024: {numar(CASTIG_MEDIU.oct2024)} lei → oct. 2026 estimat ≈ {numar(CASTIG_MEDIU.oct2024 * populatie.factor)} lei,
          factor {populatie.factor.toFixed(3)}), dar nu sub noul salariu minim. Media brută rezultată:{' '}
          {numar(populatie.medieBruta)} lei.
        </li>
        <li>
          În fiecare tranșă salariile sunt distribuite uniform. Peste 30.000 lei folosim o distribuție Pareto
          (α ≈ {populatie.alfa.toFixed(1)}) calibrată pe media totală publicată de INS.
        </li>
        <li>
          Ancheta exclude administrația publică și apărarea (CAEN 84), funcționarii publici, magistrații, forțele
          armate și salariații cu normă parțială, deci neutralitatea e calculată pe sectorul acoperit de anchetă.
        </li>
        <li>Efecte de comportament (evaziune, renegocieri salariale, migrare spre PFA sau SRL) nu sunt incluse.</li>
      </ul>

      <p>
        Surse:{' '}
        <a href="https://insse.ro/cms/ro/content/salariile-%C3%AEn-luna-octombrie-2024" target="_blank" rel="noreferrer">
          INS — Salariile în luna octombrie 2024
        </a>
        {' · '}
        <a href="http://statistici.insse.ro:8077/tempo-online/" target="_blank" rel="noreferrer">
          INS TEMPO (FOM107G)
        </a>
        {' · '}
        <a href="https://github.com/dannycbu/salarii-romania" target="_blank" rel="noreferrer">
          cod și calcule
        </a>
      </p>
    </footer>
  );
}
