// Fondo de la portada: las 15 comunas de la Región de Coquimbo en su posición real
// (latitud/longitud) y un barrido de radar que "enciende" cada comuna al pasar.
// Es decorativo (aria-hidden) y muy tenue para no competir con el contenido.

const COMUNAS: [string, number, number][] = [
  ["La Higuera", -29.51, -71.2],
  ["La Serena", -29.9, -71.25],
  ["Coquimbo", -29.95, -71.34],
  ["Vicuña", -30.03, -70.71],
  ["Paihuano", -30.03, -70.52],
  ["Andacollo", -30.23, -71.08],
  ["Río Hurtado", -30.27, -70.7],
  ["Ovalle", -30.6, -71.2],
  ["Monte Patria", -30.69, -70.95],
  ["Punitaqui", -30.83, -71.26],
  ["Combarbalá", -31.18, -71.0],
  ["Canela", -31.4, -71.45],
  ["Illapel", -31.63, -71.17],
  ["Salamanca", -31.78, -70.96],
  ["Los Vilos", -31.91, -71.51],
];

// Proyección simple al lienzo 100 x 140 (norte arriba).
const W = 100;
const H = 140;
const proyectar = (lat: number, lon: number) => ({ x: ((lon + 71.85) / 1.75) * W, y: ((-29.2 - lat) / 3.0) * H });
const CENTRO = { x: 50, y: 72 };
const VUELTA_S = 7; // segundos por vuelta del radar

const PUNTOS = COMUNAS.map(([nombre, lat, lon]) => {
  const p = proyectar(lat, lon);
  // Ángulo desde el centro, medido como el barrido (0° arriba, sentido horario).
  const ang = (Math.atan2(p.x - CENTRO.x, -(p.y - CENTRO.y)) * 180) / Math.PI;
  const retraso = (((ang + 360) % 360) / 360) * VUELTA_S;
  return { nombre, ...p, retraso };
});

export function MapaRadar({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden>
      <div className="relative aspect-[100/140] h-full">
        {/* Barrido: cono de luz que gira desde el centro */}
        <div
          className="radar-barrido absolute rounded-full"
          style={{
            width: "140%",
            aspectRatio: "1",
            left: `${(CENTRO.x / W) * 100}%`,
            top: `${(CENTRO.y / H) * 100}%`,
            animationDuration: `${VUELTA_S}s`,
          }}
        />
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible">
          {[18, 36, 54, 72].map((r) => (
            <circle key={r} cx={CENTRO.x} cy={CENTRO.y} r={r} fill="none" stroke="var(--separator)" strokeWidth="0.25" />
          ))}
          <line x1={CENTRO.x} y1={CENTRO.y - 72} x2={CENTRO.x} y2={CENTRO.y + 72} stroke="var(--separator)" strokeWidth="0.2" />
          <line x1={CENTRO.x - 72} y1={CENTRO.y} x2={CENTRO.x + 72} y2={CENTRO.y} stroke="var(--separator)" strokeWidth="0.2" />
          {PUNTOS.map((p) => (
            <g key={p.nombre}>
              <circle
                className="radar-eco"
                cx={p.x}
                cy={p.y}
                r="3.2"
                fill="var(--tint)"
                style={{ animationDelay: `${p.retraso}s`, animationDuration: `${VUELTA_S}s`, transformOrigin: `${p.x}px ${p.y}px` }}
              />
              <circle
                className="radar-punto"
                cx={p.x}
                cy={p.y}
                r="1.1"
                style={{ animationDelay: `${p.retraso}s`, animationDuration: `${VUELTA_S}s` }}
              />
              <text x={p.x + 2.4} y={p.y + 1} className="radar-texto" fontSize="2.6">
                {p.nombre}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
