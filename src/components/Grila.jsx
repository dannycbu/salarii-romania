import { RULES, SALARIU_MEDIU } from '../tax.js';
import { lei, numar, procent, semnProcent } from '../format.js';

export default function Grila({ param, setParam, implicit, sim, populatie }) {
  const { p1, c2, p2, c3 } = param;
  const modificat = p1 !== implicit.p1 || p2 !== implicit.p2 || c2 !== implicit.c2 || c3 !== implicit.c3;
  const invalid = !(p1 > RULES.salariuMinim && p2 > p1 && c2 >= 0 && c3 >= 0 && c2 <= 1 && c3 <= 1);

  const set = (k, v) => setParam((prev) => ({ ...prev, [k]: v }));
  const neutru = Math.abs(sim.diferenta) < 0.01;
  const difLunar = sim.propus - sim.actual;

  return (
    <div className="grila">
      <table className="grila-table">
        <thead>
          <tr>
            <th scope="col">Salariu brut lunar</th>
            <th scope="col">Cotă de impozit</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>până la {numar(RULES.salariuMinim)} lei <span className="muted">(salariul minim)</span></td>
            <td><strong>0%</strong></td>
          </tr>
          <tr>
            <td>
              {numar(RULES.salariuMinim)} –{' '}
              <NumInput value={p1} onChange={(v) => set('p1', v)} step={500} label="Primul prag, lei" /> lei
              {p1 === SALARIU_MEDIU && <span className="muted"> (salariul mediu)</span>}
            </td>
            <td><strong>10%</strong></td>
          </tr>
          <tr>
            <td>
              {numar(p1)} – <NumInput value={p2} onChange={(v) => set('p2', v)} step={500} label="Al doilea prag, lei" /> lei
              {p2 === Math.round(1.5 * SALARIU_MEDIU) && <span className="muted"> (1,5 × salariul mediu)</span>}
            </td>
            <td>
              <NumInput value={Math.round(c2 * 100)} onChange={(v) => set('c2', v / 100)} step={1} label="Cota a doua, procente" narrow />%
            </td>
          </tr>
          <tr>
            <td>peste {numar(p2)} lei</td>
            <td>
              <NumInput value={Math.round(c3 * 100)} onChange={(v) => set('c3', v / 100)} step={1} label="Cota a treia, procente" narrow />%
            </td>
          </tr>
        </tbody>
      </table>
      <p className="note">
        Ca și acum, cotele se aplică pe salariu după scăderea CAS și CASS: din fiecare 100 lei brut dintr-o tranșă,
        65 lei sunt impozitați cu cota tranșei. Deducerea personală dispare, fiind înlocuită de tranșa de 0%.
      </p>

      {invalid ? (
        <p className="verdict lose">
          Pragurile trebuie să fie crescătoare și peste salariul minim, iar cotele între 0% și 100%.
        </p>
      ) : (
        <div className="stats">
          <Stat
            label="Impozit încasat față de acum"
            value={semnProcent(sim.diferenta, 2)}
            sub={`${difLunar >= 0 ? '+' : '−'}${(Math.abs(difLunar) / 1e6).toLocaleString('ro-RO', { maximumFractionDigits: 1 })} mil. lei/lună`}
            tone={neutru ? 'ok' : sim.diferenta < 0 ? 'lose' : 'win'}
          />
          <Stat
            label="Salariați care câștigă"
            value={procent(sim.pondereCastiga)}
            sub={`≈ ${numar((sim.pondereCastiga * populatie.total) / 1000)} mii persoane`}
          />
          <Stat
            label="Pierd de la"
            value={sim.pragPierdere ? lei(sim.pragPierdere) : '—'}
            sub="salariu brut lunar"
          />
        </div>
      )}

      <p className="note">
        Impozit pe salarii încasat acum, estimat pentru {numar(populatie.total / 1000)} mii salariați cu normă întreagă:{' '}
        {numar(sim.actual / 1e6)} mil. lei/lună (≈ {numar((sim.actual * 12) / 1e9)} mld. lei/an).
        {modificat && (
          <>
            {' '}
            <button type="button" className="link" onClick={() => setParam(implicit)}>
              Revino la grila implicită
            </button>
          </>
        )}
      </p>
    </div>
  );
}

function NumInput({ value, onChange, step, label, narrow }) {
  return (
    <input
      className={`num ${narrow ? 'narrow' : ''}`}
      type="number"
      inputMode="numeric"
      min="0"
      step={step}
      value={value}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

function Stat({ label, value, sub, tone = '' }) {
  return (
    <div className={`stat ${tone}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-sub">{sub}</div>
    </div>
  );
}
