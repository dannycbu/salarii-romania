import { calculActual, calculProgresiv, RULES } from '../tax.js';
import { lei, numar, procent, semn } from '../format.js';

const RANDURI = [
  { key: 'cas', label: 'CAS (pensie, 25%)' },
  { key: 'cass', label: 'CASS (sănătate, 10%)' },
  { key: 'impozit', label: 'Impozit pe venit' },
];

export default function Calculator({ brut, setBrut, grila }) {
  const valid = Number.isFinite(brut) && brut > 0;
  const a = valid ? calculActual(brut) : null;
  const p = valid ? calculProgresiv(brut, grila) : null;
  const dif = valid ? p.net - a.net : 0;

  return (
    <div className="calc">
      <label className="calc-input">
        <span>Salariul brut lunar</span>
        <div className="input-wrap">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="100"
            value={Number.isFinite(brut) ? brut : ''}
            onChange={(e) => setBrut(e.target.value === '' ? NaN : Number(e.target.value))}
            aria-describedby="calc-note"
          />
          <span className="suffix">lei</span>
        </div>
      </label>

      {valid && (
        <>
          <div className={`verdict ${dif > 0 ? 'win' : dif < 0 ? 'lose' : ''}`} role="status">
            {dif > 0 && <>Cu impozit progresiv ai primi <strong>{lei(dif)}</strong> în plus pe lună.</>}
            {dif < 0 && <>Cu impozit progresiv ai primi <strong>{lei(-dif)}</strong> mai puțin pe lună.</>}
            {dif === 0 && <>Salariul net rămâne la fel.</>}
          </div>

          <table className="calc-table">
            <thead>
              <tr>
                <th scope="col"></th>
                <th scope="col">Acum</th>
                <th scope="col">Progresiv</th>
                <th scope="col">Diferență</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Salariu brut</th>
                <td>{lei(brut)}</td>
                <td>{lei(brut)}</td>
                <td></td>
              </tr>
              {RANDURI.map((r) => (
                <tr key={r.key}>
                  <th scope="row">{r.label}</th>
                  <td>−{lei(a[r.key])}</td>
                  <td>−{lei(p[r.key])}</td>
                  <td className={cls(a[r.key] - p[r.key])}>{a[r.key] === p[r.key] ? '—' : semn(a[r.key] - p[r.key])}</td>
                </tr>
              ))}
              <tr className="sub">
                <th scope="row">Total rețineri</th>
                <td>{lei(a.taxe)} <span className="muted">({procent(a.procentTaxe)})</span></td>
                <td>{lei(p.taxe)} <span className="muted">({procent(p.procentTaxe)})</span></td>
                <td className={cls(a.taxe - p.taxe)}>{semn(a.taxe - p.taxe)}</td>
              </tr>
              <tr className="total">
                <th scope="row">Salariu net</th>
                <td>{lei(a.net)}</td>
                <td>{lei(p.net)}</td>
                <td className={cls(dif)}>{semn(dif)}</td>
              </tr>
            </tbody>
          </table>

          <h3 className="calc-sub">Cum se calculează impozitul progresiv</h3>
          <table className="calc-table detaliu-table">
            <thead>
              <tr>
                <th scope="col">Tranșă de brut</th>
                <th scope="col">Partea ta</th>
                <th scope="col">Cotă</th>
                <th scope="col">Impozit</th>
              </tr>
            </thead>
            <tbody>
              {transeCalcul(brut, grila).map((t, i) => (
                <tr key={i} className={t.parte > 0 ? '' : 'inactive'}>
                  <th scope="row">
                    {t.pana === Infinity ? `peste ${numar(t.de)}` : `${numar(t.de)} – ${numar(t.pana)}`}
                  </th>
                  <td>{t.parte > 0 ? lei(t.parte) : '—'}</td>
                  <td>{procent(t.cota, 0)}</td>
                  <td>{t.parte > 0 ? lei(t.impozit) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="note">
            Impozitul pe fiecare tranșă = partea ta din tranșă × 65% (după CAS și CASS) × cota tranșei.
            Tranșele pe care salariul tău nu le atinge sunt estompate: schimbarea cotei lor nu îți modifică impozitul.
          </p>

          <p id="calc-note" className="note">
            Acum: impozit 10% pe (brut − CAS − CASS − deducere personală
            {a.deducere > 0 ? ` de ${lei(a.deducere)}` : ''}).{' '}
            {brut >= RULES.salariuMinim && brut <= RULES.plafonSumaNetaxabila &&
              `Se aplică suma netaxabilă de ${RULES.sumaNetaxabila} lei pentru salariul minim. `}
            {brut < RULES.salariuMinim &&
              `Sub salariul minim (${lei(RULES.salariuMinim)}) e vorba de normă parțială; calculul presupune contribuții la salariul efectiv. `}
            Progresiv: fără deducere personală; fiecare cotă se aplică pe partea de salariu din tranșa ei, după CAS și CASS.
          </p>
        </>
      )}
    </div>
  );
}

// Toate tranșele grilei, cu partea din salariu care cade în fiecare (0 pentru cele neatinse).
function transeCalcul(brut, grila) {
  const fractie = 1 - RULES.cas - RULES.cass;
  let de = 0;
  return grila.transe.map((t) => {
    const parte = Math.max(0, Math.min(brut, t.pana) - de);
    const rand = { de, pana: t.pana, cota: t.cota, parte, impozit: parte * fractie * t.cota };
    de = t.pana;
    return rand;
  });
}

function cls(x) {
  return x > 0 ? 'win' : x < 0 ? 'lose' : '';
}
