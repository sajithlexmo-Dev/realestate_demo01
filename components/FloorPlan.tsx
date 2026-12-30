import type { PlanId } from "@/lib/data";

type Kind = "living" | "bed" | "bath" | "kitchen" | "dining" | "study" | "plain" | "balcony";
type Room = [x: number, y: number, w: number, h: number, kind: Kind, label?: string];
// door: hinge x, y, opening direction along the wall (dx, dy), swing direction (sx, sy)
type Door = [number, number, number, number, number, number];
const plans: Record<PlanId, { size: [number, number]; rooms: Room[]; doors: Door[] }> = {
  one: {
    size: [100, 96],
    rooms: [[0, 0, 52, 11, "balcony"], [0, 11, 52, 50, "living", "Living"], [52, 11, 48, 50, "bed", "Bedroom"], [0, 61, 34, 35, "kitchen", "Kitchen"], [34, 61, 18, 35, "plain"], [52, 61, 20, 35, "bath", "Bath"], [72, 61, 28, 35, "study", "Study"]],
    doors: [[38, 61, 1, 0, 0, -1], [52, 76, 0, 1, 1, 0], [34, 70, 0, 1, -1, 0], [52, 50, 0, 1, 1, 0], [38, 96, 1, 0, 0, -1], [72, 82, 0, 1, 1, 0]],
  },
  two: {
    size: [100, 100],
    rooms: [[0, 0, 46, 11, "balcony"], [0, 11, 46, 50, "living", "Living"], [0, 61, 46, 39, "kitchen", "Kitchen"], [46, 11, 12, 89, "plain"], [58, 11, 42, 36, "bed", "Bedroom"], [58, 47, 21, 21, "bath", "Bath"], [79, 47, 21, 21, "bath", "Ensuite"], [58, 68, 42, 32, "bed", "Bedroom"]],
    doors: [[46, 30, 0, 1, -1, 0], [46, 66, 0, 1, -1, 0], [58, 34, 0, 1, 1, 0], [58, 57, 0, 1, 1, 0], [58, 72, 0, 1, 1, 0], [48, 100, 1, 0, 0, -1], [90.5, 47, 1, 0, 0, -1]],
  },
  three: {
    size: [112, 112],
    rooms: [[0, 0, 50, 11, "balcony"], [0, 11, 50, 44, "living", "Living"], [0, 55, 50, 28, "dining", "Dining"], [0, 83, 34, 29, "kitchen", "Kitchen"], [34, 83, 16, 29, "plain", "Utility"], [50, 11, 12, 101, "plain"], [62, 11, 50, 36, "bed", "Main bed"], [62, 47, 25, 18, "bath", "Bath"], [87, 47, 25, 18, "bath", "Ensuite"], [62, 65, 50, 23, "bed", "Bedroom"], [62, 88, 50, 24, "bed", "Bedroom"]],
    doors: [[50, 30, 0, 1, -1, 0], [50, 62, 0, 1, -1, 0], [62, 34, 0, 1, 1, 0], [62, 55, 0, 1, 1, 0], [62, 70, 0, 1, 1, 0], [62, 94, 0, 1, 1, 0], [34, 99, 0, 1, 1, 0], [52, 112, 1, 0, 0, -1], [101, 47, 1, 0, 0, -1]],
  },
};
const D = 8;
const wide = ([, , w, h, kind]: Room) => kind === "bed" && w > h * 1.7;

function Furniture({ r: [x, y, w, h, kind] }: { r: Room }) {
  const cx = x + w / 2, cy = y + h / 2, soft = { fill: "#dfe3d3" }, warm = { fill: "#ead9b0" };
  switch (kind) {
    case "living": return <g><rect x={x + 3} y={cy - 12} width="8" height="24" rx="2" {...soft} /><rect x={x + 3} y={cy - 12} width="3" height="24" rx="1.5" /><rect x={x + 14} y={cy - 6} width="9" height="12" rx="1.5" {...warm} /><rect x={x + 15} y={y + h - 9} width="8" height="7" rx="2" {...soft} /></g>;
    case "bed": { const bw = 20, cx = wide([x, y, w, h, kind]) ? x + w - 13 : x + w / 2; return <g><rect x={cx - bw / 2} y={y + h - 22} width={bw} height="20" rx="1.5" {...soft} /><path d={`M${cx - bw / 2} ${y + h - 15}h${bw}`} /><rect x={cx - bw / 2 + 2} y={y + h - 7} width={bw / 2 - 3} height="4" rx="1" /><rect x={cx + 1} y={y + h - 7} width={bw / 2 - 3} height="4" rx="1" /></g>; }
    case "bath": return <g><rect x={x + w - 8} y={y + h - 14} width="6" height="12" rx="2.5" /><circle cx={x + w - 12} cy={y + h - 4.5} r="2.2" /></g>;
    case "kitchen": return <g><path d={`M${x + 1} ${y + h - 7}h${w - 2}M${x + 7} ${y + h - 7}v${-h / 2}`} /><circle cx={cx - 3} cy={y + h - 4} r="1.4" /><circle cx={cx + 2} cy={y + h - 4} r="1.4" /><rect x={x + w - 12} y={y + h - 6} width="7" height="4" rx="1" /></g>;
    case "dining": return <g transform="translate(0 4)"><ellipse cx={cx + 6} cy={cy} rx="10" ry="5.5" {...warm} />{[-6, 0, 6].map((d) => <g key={d}><rect x={cx + 4.5 + d} y={cy - 9.5} width="3" height="3" rx="1" /><rect x={cx + 4.5 + d} y={cy + 6.5} width="3" height="3" rx="1" /></g>)}</g>;
    case "study": return <g><rect x={x + w - 8} y={cy - 9} width="6" height="18" {...warm} /><circle cx={x + w - 12} cy={cy} r="2.5" /></g>;
    default: return null;
  }
}

export default function FloorPlan({ id, label }: { id: PlanId; label: string }) {
  const { size: [w, h], rooms, doors } = plans[id];
  return (
    <svg viewBox={`-6 -6 ${w + 12} ${h + 12}`} role="img" aria-label={label}>
      {rooms.map((r, i) => <rect key={i} x={r[0]} y={r[1]} width={r[2]} height={r[3]} fill={r[4] === "bath" ? "#eef3f4" : r[4] === "balcony" ? "#f1efe6" : "#fff"} stroke="#17130f" strokeWidth={r[4] === "balcony" ? 0.5 : 1.7} />)}
      <g fill="#fff" stroke="#6d675e" strokeWidth="0.45">{rooms.map((r, i) => <Furniture key={i} r={r} />)}</g>
      {doors.map(([x, y, dx, dy, sx, sy], i) => (
        <g key={i} fill="none"><path d={`M${x} ${y}l${dx * D} ${dy * D}`} stroke="#fff" strokeWidth="2.2" /><path d={`M${x} ${y}l${sx * D} ${sy * D}A${D} ${D} 0 0 ${dx * sy - dy * sx > 0 ? 0 : 1} ${x + dx * D} ${y + dy * D}`} stroke="#6d675e" strokeWidth="0.5" /></g>
      ))}
      <g fontSize="3.6" fill="#17130f" textAnchor="middle">{rooms.map((r, i) => r[5] && <text key={i} x={wide(r) ? r[0] + 18 : r[0] + r[2] / 2} y={r[1] + 6.5}>{r[5]}</text>)}</g>
    </svg>
  );
}
