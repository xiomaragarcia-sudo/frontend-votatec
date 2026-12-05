// Medidor circular de participación (una sola serie: no necesita leyenda)
export default function AnilloParticipacion({ porcentaje, size = 160, grosor = 12, oscuro = false, children }: {
  porcentaje: number; size?: number; grosor?: number; oscuro?: boolean; children?: React.ReactNode;
}) {
  const r = (size - grosor) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, porcentaje));
  const id = `grad-${size}-${grosor}`;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`Participación ${p}%`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3a8cf0" />
            <stop offset="100%" stopColor="#00b894" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={oscuro ? 'rgb(255 255 255 / 0.1)' : '#e8edf5'} strokeWidth={grosor} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={grosor} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.7,.2,1)' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}
