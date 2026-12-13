export function Flower({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="64"
      height="24"
      viewBox="0 0 64 24"
      className={className}
    >
      <path
        d="M2 18 C20 10 44 10 62 18"
        className="fill-none stroke-vine"
        strokeWidth={1.2}
      />
      <g className="fill-card stroke-petal-line" strokeWidth={0.8}>
        <circle cx="32" cy="6" r="4" />
        <circle cx="38" cy="10" r="4" />
        <circle cx="35" cy="17" r="4" />
        <circle cx="29" cy="17" r="4" />
        <circle cx="26" cy="10" r="4" />
      </g>
      <circle cx="32" cy="12" r="2.6" className="fill-pollen" />
      <path d="M10 15 c-4-5 0-9 5-7 c0 4-2 6-5 7z" className="fill-sage" />
      <path d="M54 15 c4-5 0-9-5-7 c0 4 2 6 5 7z" className="fill-sage" />
    </svg>
  );
}
