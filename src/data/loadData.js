// Încarcă seturile de date din public/data/.
// manifest.json listează seturile disponibile; fiecare set e un fișier JSON separat.
// Folosim import.meta.env.BASE_URL ca să meargă și pe GitHub Pages (/salarii-romania/).

const base = import.meta.env.BASE_URL;

export async function loadManifest() {
  const res = await fetch(`${base}data/manifest.json`);
  if (!res.ok) throw new Error(`manifest.json: HTTP ${res.status}`);
  return res.json();
}

export async function loadDataset(file) {
  const res = await fetch(`${base}data/${file}`);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return res.json();
}
