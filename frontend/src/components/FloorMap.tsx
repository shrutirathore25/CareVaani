import type { Department, MapData } from '../types';

function wrap(name: string, max = 16): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const w of name.split(' ')) {
    if (cur && (cur + ' ' + w).length > max) { lines.push(cur); cur = w; }
    else cur = (cur ? cur + ' ' : '') + w;
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

interface Props {
  data: MapData; floor: number; highlightId?: number | null; onSelect?: (d: Department) => void;
}

export default function FloorMap({ data, floor, highlightId, onSelect }: Props) {
  const [vx, vy, vw, vh] = data.view_box;
  const rooms = data.rooms.filter((r) => r.floor === floor);
  const target = rooms.find((r) => r.id === highlightId);
  const start = floor === 0 ? { x: data.entrance.x, y: data.entrance.y } : { x: 200, y: 195 };
  let path = '';
  if (target) {
    const cx = target.map_x + target.map_w / 2;
    const endY = target.map_y < 195 ? target.map_y + target.map_h : target.map_y;
    path = floor === 0 ? `M${start.x} ${start.y} V195 H${cx} V${endY}` : `M${start.x} ${start.y} H${cx} V${endY}`;
  }
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="w-full rounded-3xl border-2 border-plum/15 bg-white shadow-pop" role="img"
         aria-label={`Hospital floor plan, floor ${floor}`}>
      {data.blocks.map((b) => (
        <g key={b.id}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={12} className="fill-cream-2 stroke-plum/30" strokeWidth={2} />
          <text x={b.x + b.w / 2} y={b.y - 8} textAnchor="middle" className="fill-plum" fontSize={16} fontWeight={700}>{b.name}</text>
        </g>
      ))}
      <text x={400} y={200} textAnchor="middle" className="fill-plum/50" fontSize={11}>corridor</text>
      {rooms.map((r) => {
        const on = r.id === highlightId;
        const lines = wrap(r.name);
        const cy = r.map_y + r.map_h / 2 - ((lines.length - 1) * 8);
        return (
          <g key={r.id} onClick={() => onSelect?.(r)} className={onSelect ? 'cursor-pointer' : ''}>
            <rect x={r.map_x} y={r.map_y} width={r.map_w} height={r.map_h} rx={8}
                  className={on ? 'fill-butter stroke-coral animate-pulse' : 'fill-sage/60 stroke-plum'}
                  strokeWidth={on ? 4 : 2} />
            <text textAnchor="middle" fontSize={13} fontWeight={on ? 700 : 500} className="fill-plum">
              {lines.map((ln, i) => <tspan key={i} x={r.map_x + r.map_w / 2} y={cy + i * 16 + 4}>{ln}</tspan>)}
            </text>
          </g>
        );
      })}
      {path && <path d={path} fill="none" strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" className="stroke-coral" />}
      <g>
        <circle cx={start.x} cy={start.y} r={9} className="fill-plum" />
        <text x={start.x} y={start.y + (floor === 0 ? 26 : -14)} textAnchor="middle" fontSize={12} fontWeight={700} className="fill-plum">
          {floor === 0 ? data.entrance.label : 'Lift / Stairs'}
        </text>
      </g>
      {target && (
        <text x={target.map_x + target.map_w / 2} y={target.map_y + (target.map_y < 195 ? -6 : target.map_h + 16)} textAnchor="middle"
              fontSize={13} fontWeight={700} className="fill-coral">▼ Destination</text>
      )}
    </svg>
  );
}
