// Bit, the sprint game's guide: the brand's mark in the student's accent, with
// a face and a graduation cap. A flat SVG where every part carries its m-*
// class and the CSS owns the movement. Nothing moves at rest; the state is a
// class on the root: none = idle, is-talking = speech being typed (no loop),
// is-cheer = one hop, the same reaction the CSS exposes as is-hop.
export type MascotState = 'idle' | 'talking' | 'cheer';

export function Mascot({
  state,
  pausing = false,
  size = 104,
  label,
}: {
  state: MascotState;
  pausing?: boolean;
  size?: number;
  label: string;
}) {
  const cls = [
    'g-mascot',
    state === 'talking' ? 'is-talking' : '',
    state === 'cheer' ? 'is-cheer' : '',
    pausing ? 'is-pausing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      className={cls}
      viewBox="0 0 120 136"
      width={size}
      height={Math.round((size * 136) / 120)}
      role="img"
      aria-label={label}
    >
      <ellipse className="m-shadow" cx="60" cy="129" rx="28" ry="4.5" />
      <g className="m-all">
        <rect className="m-foot" x="41" y="108" width="14" height="18" rx="7" />
        <rect className="m-foot" x="65" y="108" width="14" height="18" rx="7" />
        <rect className="m-arm m-arm--l" x="8" y="68" width="14" height="26" rx="7" />
        <rect className="m-arm m-arm--r" x="98" y="68" width="14" height="26" rx="7" />
        <rect className="m-edge" x="20" y="43" width="80" height="73" rx="22" />
        <rect className="m-body" x="20" y="36" width="80" height="73" rx="22" />
        <rect className="m-face" x="31" y="52" width="58" height="44" rx="17" />
        <circle className="m-cheek" cx="41" cy="83" r="4" />
        <circle className="m-cheek" cx="79" cy="83" r="4" />
        <g className="m-eyes">
          <ellipse className="m-eye" cx="48" cy="69" rx="5" ry="7" />
          <ellipse className="m-eye" cx="72" cy="69" rx="5" ry="7" />
          <circle className="m-glint" cx="49.8" cy="66.2" r="1.7" />
          <circle className="m-glint" cx="73.8" cy="66.2" r="1.7" />
        </g>
        <g className="m-eyes-happy">
          <path d="M43 72q5-8 10 0" />
          <path d="M67 72q5-8 10 0" />
        </g>
        <path className="m-mouth" d="M52 81h16a8 8 0 0 1-16 0z" />
        <path className="m-cap-base" d="M33 41V31h54v10z" />
        <path className="m-cap-top" d="M60 7l45 17-45 18-45-18z" />
        <path className="m-string" d="M60 24L97 27.5" />
        <circle className="m-tuft" cx="60" cy="24" r="3" />
        <g className="m-drop">
          <path className="m-string" d="M97 27.5V46" />
          <rect className="m-tuft" x="93" y="45" width="8" height="12" rx="3.5" />
        </g>
      </g>
    </svg>
  );
}
