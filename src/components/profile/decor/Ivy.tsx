export function Ivy({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="86"
      height="110"
      viewBox="0 0 86 110"
      className={className}
    >
      <path
        d="M80 2 C62 26 70 52 52 74 C42 86 30 92 18 106"
        className="fill-none stroke-vine"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <path
        d="M70 22 c-12-2-16 8-12 14 c8 0 13-6 12-14z"
        className="fill-sage-mid"
      />
      <path
        d="M66 48 c10-6 18 0 16 8 c-8 3-14-1-16-8z"
        className="fill-sage"
      />
      <path
        d="M52 74 c-12 0-15 10-10 15 c8-1 12-7 10-15z"
        className="fill-sage-mid"
      />
      <path
        d="M30 92 c8-8 17-5 17 3 c-7 5-13 4-17-3z"
        className="fill-sage"
      />
    </svg>
  );
}
