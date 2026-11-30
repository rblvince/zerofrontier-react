import { useId } from 'react';

/** A titled section of a desk (/me, /curator), with a quiet line in place of an empty list. */
export default function DeskSection({ title, empty, children }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="project-section">
      <h2 id={id} className="section-title">{title}</h2>
      {empty ? <p className="annotation">{empty}</p> : children}
    </section>
  );
}
