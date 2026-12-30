export default function LocationMap({ pin: [x, y], name }: { pin: [number, number]; name: string }) {
  const minor = [60, 130, 200, 270, 340, 410, 480, 550, 620];
  return (
    <svg className="map" viewBox="0 0 700 420" role="img" aria-label={`Illustrated map showing ${name}`}>
      <rect width="700" height="420" fill="#e6e3d9" />
      <path d="M0 330C120 290 190 350 300 335S520 270 700 318V420H0Z" fill="#b9cbd0" />
      <path d="M390 40h120l18 74-60 34-88-20ZM70 60l96-14 22 78-104 18Z" fill="#c5cfae" />
      <g stroke="#f6f4ee" fill="none">
        {minor.map((m) => <path key={m} strokeWidth="4" d={`M${m} -10L${m + 34} 300`} />)}
        {[34, 88, 146, 204, 262].map((m) => <path key={m} strokeWidth="4" d={`M-10 ${m}L710 ${m - 22}`} />)}
        <path strokeWidth="13" d="M-10 292C160 240 260 292 380 262S600 214 710 252" /><path strokeWidth="11" d="M300 -10C330 90 280 190 352 300" />
      </g>
      <path d="M-10 178C140 150 300 196 430 164S600 96 710 112" fill="none" stroke="#6d1a2d" strokeWidth="2" strokeDasharray="8 6" />
      <circle cx={x} cy={y} r="44" fill="#6d1a2d" opacity=".12" /><circle cx={x} cy={y} r="9" fill="#6d1a2d" /><circle cx={x} cy={y} r="3" fill="#fff" />
      <g transform={`translate(${x} ${y - 34})`}><rect x="-74" y="-17" width="148" height="32" rx="16" fill="#17130f" /><text textAnchor="middle" y="4" fill="#f4f2ed" fontSize="14">{name}</text></g>
    </svg>
  );
}
