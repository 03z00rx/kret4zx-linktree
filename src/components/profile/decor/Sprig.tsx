export function Sprig({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="44"
      height="22"
      viewBox="0 0 44 22"
      className={className}
    >
      <path
        d="M2 18 C14 14 26 10 42 3"
        className="fill-none stroke-vine"
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <path
        d="M12 15 c-3-6 1-10 6-9 c1 5-2 8-6 9z"
        className="fill-sage"
      />
      <path
        d="M24 11 c-2-6 2-9 6-8 c1 5-2 7-6 8z"
        className="fill-sage-mid"
      />
      <path
        d="M34 7 c0-5 4-7 7-5 c0 4-3 6-7 5z"
        className="fill-sage"
      />
    </svg>
  );
}
