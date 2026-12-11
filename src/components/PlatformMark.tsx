const shapes = {
  gente: (
    <>
      <path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1M16 14a5 5 0 0 1 5 5v1M15.5 5.4a3.2 3.2 0 0 1 0 6.2" />
      <circle cx="9" cy="8" r="3.1" />
    </>
  ),
  fotogenicos: (
    <>
      <path d="M8 4H5a1 1 0 0 0-1 1v3m12-4h3a1 1 0 0 1 1 1v3m-16 8v3a1 1 0 0 0 1 1h3m8 0h3a1 1 0 0 0 1-1v-3" />
      <path d="M9 9h6l3 3-6 6-6-6z" />
    </>
  ),
  copucha: (
    <>
      <path d="M6 5h14M6 10h10M6 15h14M6 15v5l5-5" />
      <path d="M20 10h.01M3 5h.01M3 10h.01" />
    </>
  ),
  alo: (
    <path d="M12 20h-1l-5 2v-4a7.5 7.5 0 1 1 13-5.5M8 12h2l1.5-3 2 6 1.5-3H19" />
  ),
  regiones: (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="m15.5 8.5-2 5-5 2 2-5z" />
    </>
  ),
};

export type PlatformSymbol = keyof typeof shapes;

export function PlatformMark({
  symbol,
  size = 22,
}: {
  symbol: PlatformSymbol;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes[symbol]}
    </svg>
  );
}
