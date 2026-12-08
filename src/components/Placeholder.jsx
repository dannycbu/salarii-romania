// Ține locul unui grafic până când îi conectăm datele.
export default function Placeholder({ chart }) {
  return (
    <div className="placeholder">
      <svg viewBox="0 0 160 60" aria-hidden="true">
        {[14, 30, 46, 38, 26, 18, 12, 8, 5].map((h, i) => (
          <rect key={i} x={6 + i * 17} y={56 - h} width="12" height={h} rx="1.5" />
        ))}
      </svg>
      <p>Aici va fi un grafic ({chart}).</p>
    </div>
  );
}
