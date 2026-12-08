import { calculActual, calculProgresiv, RULES } from '../tax.js';
import { numar, procent, semn } from '../format.js';

// Salariul minim, apoi 5.000, 6.000 … 30.000.
const SALARII = [RULES.salariuMinim, ...Array.from({ length: 26 }, (_, i) => 5000 + i * 1000)];

export default function TabelComparativ({ grila, brutUtilizator }) {
  const randuri = SALARII.map((brut) => {
    const a = calculActual(brut);
    const p = calculProgresiv(brut, grila);
    return { brut, a, p, dif: p.net - a.net };
  });

  // Rândul cel mai apropiat de salariul introdus de utilizator.
  const apropiat = Number.isFinite(brutUtilizator)
    ? randuri.reduce((best, r) => (Math.abs(r.brut - brutUtilizator) < Math.abs(best.brut - brutUtilizator) ? r : best)).brut
    : null;

  return (
    <>
      <div className="table-scroll">
        <table className="cmp-table">
          <thead>
            <tr>
              <th scope="col" rowSpan="2">Brut</th>
              <th scope="colgroup" colSpan="2">Rețineri din brut</th>
              <th scope="colgroup" colSpan="3">Salariu net</th>
            </tr>
            <tr>
              <th scope="col">Acum</th>
              <th scope="col">Progresiv</th>
              <th scope="col">Acum</th>
              <th scope="col">Progresiv</th>
              <th scope="col">Diferență</th>
            </tr>
          </thead>
          <tbody>
            {randuri.map(({ brut, a, p, dif }) => (
              <tr key={brut} className={brut === apropiat ? 'you' : ''}>
                <th scope="row">
                  {numar(brut)}
                  {brut === RULES.salariuMinim && <span className="muted"> (minim)</span>}
                </th>
                <td>{procent(a.procentTaxe)}</td>
                <td className={cls(a.procentTaxe - p.procentTaxe)}>{procent(p.procentTaxe)}</td>
                <td>{numar(a.net)}</td>
                <td>{numar(p.net)}</td>
                <td className={cls(dif)}>{semn(dif)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">
        Sume în lei pe lună. Rândul evidențiat e cel mai apropiat de salariul introdus în calculator.
      </p>
    </>
  );
}

function cls(x) {
  return x > 0.00001 ? 'win' : x < -0.00001 ? 'lose' : '';
}
