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

export function SideIvyLeft({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="220"
      height="520"
      viewBox="0 0 220 520"
      className={className}
    >
      <path
        d="M200 4 C150 80 190 150 130 220 C80 280 120 360 60 420 C30 452 20 490 14 516"
        className="fill-none stroke-vine"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d="M176 70 c-22-4-32 14-24 26 c16 1 26-10 24-26z"
        className="fill-sage-mid"
      />
      <path
        d="M168 150 c18-12 34 0 30 16 c-16 6-28-2-30-16z"
        className="fill-sage"
      />
      <path
        d="M120 230 c-24 0-30 20-20 30 c16-2 24-14 20-30z"
        className="fill-sage-mid"
      />
      <path
        d="M104 320 c16-16 34-10 34 6 c-14 10-26 8-34-6z"
        className="fill-sage"
      />
      <path
        d="M66 410 c-22 2-26 22-16 30 c14-4 20-16 16-30z"
        className="fill-sage-mid"
      />
      <g className="fill-card stroke-petal-line" strokeWidth={1}>
        <circle cx="150" cy="190" r="7" />
        <circle cx="161" cy="198" r="7" />
        <circle cx="156" cy="211" r="7" />
        <circle cx="143" cy="211" r="7" />
        <circle cx="139" cy="198" r="7" />
      </g>
      <circle cx="150" cy="202" r="4.5" className="fill-pollen" />
    </svg>
  );
}

export function SideIvyRight({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="200"
      height="460"
      viewBox="0 0 200 460"
      className={className}
    >
      <path
        d="M10 6 C60 70 20 140 80 200 C130 250 90 330 150 380 C170 400 182 430 188 456"
        className="fill-none stroke-vine"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d="M32 60 c22-6 34 10 28 24 c-16 3-28-6-28-24z"
        className="fill-sage"
      />
      <path
        d="M44 140 c-18-12-34 0-30 16 c16 6 28-2 30-16z"
        className="fill-sage-mid"
      />
      <path
        d="M100 220 c24-2 32 18 22 30 c-16-2-24-12-22-30z"
        className="fill-sage"
      />
      <path
        d="M120 320 c-18-14-34-6-32 10 c14 8 26 4 32-10z"
        className="fill-sage-mid"
      />
      <path
        d="M60 100 c-6 -14 4 -24 14 -20 c0 10 -6 16 -14 20z"
        className="fill-sage-pale"
      />
      <path
        d="M150 140 L150 158"
        className="stroke-olive"
        strokeWidth={1.2}
      />
      <path
        d="M150 144 C142 132 130 136 132 146 C134 154 144 152 150 148z"
        className="fill-sage-pale stroke-vine"
        strokeWidth={0.8}
      />
      <path
        d="M150 144 C158 132 170 136 168 146 C166 154 156 152 150 148z"
        className="fill-sage-light stroke-vine"
        strokeWidth={0.8}
      />
    </svg>
  );
}
