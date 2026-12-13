export function Butterfly({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="30"
      height="24"
      viewBox="0 0 30 24"
      className={className}
    >
      <path
        d="M15 6 L15 20"
        className="stroke-olive"
        strokeWidth={1.2}
        strokeLinecap="round"
      />
      <path
        d="M15 9 C9 1 2 3 3 9 C4 14 11 14 15 11z"
        className="fill-sage-pale stroke-vine"
        strokeWidth={0.8}
      />
      <path
        d="M15 9 C21 1 28 3 27 9 C26 14 19 14 15 11z"
        className="fill-sage-light stroke-vine"
        strokeWidth={0.8}
      />
      <path
        d="M15 12 C11 14 8 19 11 21 C13 22 15 17 15 13z"
        className="fill-sage"
      />
      <path
        d="M15 12 C19 14 22 19 19 21 C17 22 15 17 15 13z"
        className="fill-sage-pale"
      />
    </svg>
  );
}
