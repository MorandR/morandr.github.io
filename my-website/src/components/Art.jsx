// Drawings used when a project has no photo. Set `image` on a project to replace one.
const rnd = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
// Same palette as the top of styles.css, plus light tints for shapes.
const P = {
  royal: '#1d3fbf', deep: '#142b85', navy: '#0b1640', gold: '#f7b917', goldDeep: '#cf8f06',
  sky: '#9db2ff', white: '#ffffff', mist: '#dfe6ff', butter: '#ffe39a',
}

const cluster = (centers, colors, n, spread, seed) => {
  const r = rnd(seed)
  return centers.flatMap(([cx, cy], i) =>
    Array.from({ length: n }, (_, j) => {
      const a = r() * 6.283, d = Math.sqrt(r()) * spread
      return <circle key={`${i}-${j}`} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r="6" fill={colors[i % colors.length]} />
    })
  )
}

const drawings = {
  cakes: [P.royal, () =>
    Array.from({ length: 18 }, (_, i) => {
      const x = 40 + (i % 6) * 64 + (Math.floor(i / 6) % 2) * 32 - 16, y = 45 + Math.floor(i / 6) * 76
      return (
        <g key={i}><circle cx={x + 4} cy={y + 5} r="29" fill={P.deep} /><circle cx={x} cy={y} r="29" fill="#a8622c" /><circle cx={x} cy={y} r="25" fill="#fff3cf" />
          <circle cx={x} cy={y} r="18" fill={['#a3123f', '#5a2a1c', '#4657b8'][i % 3]} /><circle cx={x} cy={y} r="7" fill={[P.butter, P.white, P.white][i % 3]} /></g>
      )
    })],
  form: [P.gold, () => (
    <g>
      <rect x="66" y="34" width="150" height="220" rx="12" fill={P.goldDeep} /><rect x="58" y="26" width="150" height="220" rx="12" fill={P.white} />
      <rect x="200" y="50" width="150" height="220" rx="12" fill={P.goldDeep} /><rect x="192" y="42" width="150" height="220" rx="12" fill={P.white} />
      {[58, 192].map((x, k) => (
        <g key={x} transform={`translate(${x} ${k ? 16 : 0})`}>
          <circle cx="34" cy="60" r="17" fill={k ? P.gold : P.royal} /><rect x="60" y="48" width="66" height="9" rx="4" fill={P.navy} /><rect x="60" y="64" width="42" height="7" rx="3" fill="#b7c3ec" />
          {[0, 1, 2].map((i) => <rect key={i} x="17" y={94 + i * 32} width="116" height="22" rx="6" fill={P.mist} />)}
          <rect x="17" y="194" width="60" height="22" rx="11" fill={P.royal} />
        </g>
      ))}
    </g>
  )],
  gate: [P.navy, () => (
    <g fontSize="15" fontWeight="600" textAnchor="middle">
      <path d="M104 140H190M190 140C240 140 220 76 280 76M190 140C240 140 220 204 280 204" fill="none" stroke={P.sky} strokeWidth="7" />
      <circle cx="80" cy="140" r="46" fill={P.sky} /><circle cx="80" cy="126" r="14" fill={P.navy} /><path d="M52 166q4-22 28-22t28 22q-12 14-28 14t-28-14z" fill={P.navy} />
      <path d="M190 108l32 32-32 32-32-32z" fill={P.white} />
      <rect x="262" y="48" width="112" height="56" rx="12" fill={P.gold} /><text x="318" y="81" fill={P.navy}>Members</text>
      <rect x="262" y="176" width="112" height="56" rx="12" fill={P.white} /><text x="318" y="209" fill={P.navy}>Dues page</text>
    </g>
  )],
  two: [P.mist, () => (
    <g>
      <circle cx="128" cy="150" r="98" fill={P.white} /><circle cx="286" cy="118" r="82" fill={P.butter} />
      {cluster([[128, 150], [286, 118]], [P.royal, P.goldDeep], 34, 80, 11)}
      <path d="M114 150h28M128 136v28M272 118h28M286 104v28" stroke={P.navy} strokeWidth="6" strokeLinecap="round" />
    </g>
  )],
  curve: [P.royal, () => {
    const r = rnd(5), f = (x) => 140 - 78 * Math.sin((x - 20) / 62)
    return (
      <g>
        {Array.from({ length: 80 }, (_, i) => { const x = 8 + i * 4.9; return <circle key={i} cx={x} cy={f(x) + (r() - 0.5) * 66} r="5" fill={P.sky} /> })}
        <path d={'M' + Array.from({ length: 81 }, (_, i) => `${i * 5} ${f(i * 5).toFixed(1)}`).join('L')} fill="none" stroke={P.gold} strokeWidth="9" strokeLinejoin="round" />
      </g>
    )
  }],
  ten: [P.navy, () => cluster(
    [[56, 60], [140, 44], [226, 66], [312, 46], [362, 122], [276, 146], [184, 144], [92, 150], [140, 236], [270, 236]],
    [P.gold, P.sky, P.white, '#4f74ff', P.butter, P.goldDeep, '#c3d0ff', '#ff9d3b', '#7be0e8', '#6a7fd6'], 15, 32, 77)],
  matrix: [P.deep, () => {
    const c = [P.gold, P.sky, P.white, '#4f74ff']
    return (
      <g>
        {Array.from({ length: 64 }, (_, i) => <rect key={i} x={44 + (i % 8) * 25} y={33 + Math.floor(i / 8) * 25 + Math.floor(i / 16) * 6} width="21" height="21" rx="4" fill={c[Math.floor(i / 16)]} />)}
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x="268" y={42 + i * 25} width="21" height="21" rx="4" fill={P.navy} />)}
        <path d="M308 128h20M308 142h20" stroke={P.white} strokeWidth="5" strokeLinecap="round" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x="346" y={33 + i * 25 + Math.floor(i / 2) * 6} width="21" height="21" rx="4" fill={c[Math.floor(i / 2)]} />)}
      </g>
    )
  }],
}

export default function Art({ project }) {
  if (project.image) return <img className="art" src={project.image} alt={project.title} loading="lazy" />
  const [bg, draw] = drawings[project.art] || drawings.two
  return (
    <svg className="art" viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ background: bg }}>
      {draw()}
    </svg>
  )
}
