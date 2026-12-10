const patterns = [
  "M0 90 H420 M40 0 V180 M120 20 L200 150 M260 10 V170",
  "M30 140 Q140 10 250 140 T470 140 M0 40 H420 M80 0 V180",
  "M20 20 H200 V160 H20 Z M220 50 H400 M220 90 H360 M220 130 H320",
  "M40 150 L120 30 L200 150 M240 40 H400 M240 80 H360 M240 120 H400",
  "M30 30 H180 V150 H30 Z M210 90 H400 M90 0 V180",
];

export function StudyMark({ index, title }: { index: number; title: string }) {
  const d = patterns[index % patterns.length];
  return (
    <div className="mark" aria-hidden="true">
      <svg viewBox="0 0 420 180" fill="none" role="presentation">
        <title>{title}</title>
        <path d={d} stroke="#c5d4ff" strokeOpacity="0.55" strokeWidth="1.2" />
        <circle cx="340" cy="46" r="18" stroke="#e7c48a" strokeOpacity="0.8" />
        <text
          x="28"
          y="156"
          fill="#8e98aa"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
          fontSize="13"
        >
          {String(index + 1).padStart(2, "0")}
        </text>
      </svg>
    </div>
  );
}

export function Logo({ className = "h-7 w-auto" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo.png?v=2" alt="" aria-hidden="true" className={className} width={28} height={28} />;
}
