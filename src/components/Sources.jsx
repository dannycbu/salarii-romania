export default function Sources() {
  return (
    <footer className="sources">
      <h2>Surse și metodologie</h2>
      <p>
        Datele provin din <strong>Ancheta salariilor în luna octombrie</strong> a Institutului
        Național de Statistică, construită pe date administrative (declarația D112 la ANAF și
        registrul REGES al Inspecției Muncii).
      </p>
      <ul>
        <li>
          Populația: salariații cu program complet care au lucrat cel puțin 23 de zile în octombrie
          (≈4,6 milioane de persoane în 2024).
        </li>
        <li>
          Exclusiv administrația publică și apărarea (CAEN 84), funcționarii publici, magistrații,
          demnitarii, forțele armate, zilierii și salariații cu normă parțială.
        </li>
        <li>Sumele sunt <strong>brute</strong>, în lei pe lună, și includ sporuri, prime și alte adaosuri.</li>
      </ul>
      <p>
        <a href="https://insse.ro/cms/ro/content/salariile-%C3%AEn-luna-octombrie-2024" target="_blank" rel="noreferrer">
          INS — Salariile în luna octombrie 2024
        </a>
      </p>
    </footer>
  );
}
