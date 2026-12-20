export function FloorPlan({ activeId, onSelect }) {
  const rooms = [
    { id: 1, name: '2-411', x: 20,  y: 20, w: 120, h: 80 },
    { id: 2, name: '2-412', x: 160, y: 20, w: 120, h: 80 },
    { id: 3, name: '2-413', x: 20,  y: 140, w: 120, h: 80 },
    { id: 4, name: '2-414', x: 160, y: 140, w: 120, h: 80 },
  ];
  return (
    <svg viewBox="0 0 300 240" className="floorplan" role="img" aria-label="Схема этажа">
      <rect x="0" y="0" width="300" height="240" fill="#eef1f6" />
      <rect x="150" y="110" width="10" height="20" fill="#d7dde5" /> {/* лестница */}
      {rooms.map((r) => (
        <g key={r.id} onClick={() => onSelect?.(r.id)} style={{ cursor: 'pointer' }}>
          <rect
            x={r.x} y={r.y} width={r.w} height={r.h} rx="4"
            fill={r.id === activeId ? '#f5a623' : '#ffffff'}
            stroke="#003a70" strokeWidth="2"
          />
          <text x={r.x + r.w / 2} y={r.y + r.h / 2} textAnchor="middle"
            fill="#003a70" fontSize="14" fontWeight="600">{r.name}</text>
        </g>
      ))}
    </svg>
  );
}