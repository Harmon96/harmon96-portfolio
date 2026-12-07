export function Arrow({
  direction = 'right',
}: {
  direction?: 'right' | 'up-right' | 'up' | 'down' | 'left';
}) {
  return (
    <svg
      className={`arrow arrow--${direction}`}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 12h14m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
