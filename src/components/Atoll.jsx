// The mark (SPEC §1): a ring-shaped island forming a zero, with one red landing dot.
// The coast is drawn by hand on purpose: no perfect circle.
export default function Atoll({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="atoll">
      <path
        className="atoll-land"
        fillRule="evenodd"
        d="M20 3.5c6.2-.3 11.8 2.6 14.3 7.4 2.9 5.4 2.6 12-.6 17-3 4.7-8.3 8.2-14.1 8.1-6.4.1-11.6-3.6-14.2-8.9C3 22 3.3 15.6 6.6 10.8 9.2 6.6 14.1 3.7 20 3.5Zm-.3 8.1c-4.7.2-8.2 3.8-8.5 8.3-.2 4.8 3.4 8.6 8.4 8.6 4.9.2 8.7-3.6 8.8-8.4.1-4.9-3.8-8.7-8.7-8.5Z"
      />
      <circle className="atoll-landing" cx="30.5" cy="9.5" r="2.4" />
    </svg>
  );
}
