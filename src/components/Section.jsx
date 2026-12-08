export default function Section({ id, title, lede, children }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {lede && <p className="section-lede">{lede}</p>}
      {children}
    </section>
  );
}
