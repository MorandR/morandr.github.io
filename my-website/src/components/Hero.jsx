const Cake = ({ x, top = '#a3123f' }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-44 330h88l-5-26h-78z" fill="#a8622c" />
    <path d="M18 330h26l-5-26H18z" fill="#8a4c1f" />
    <path d="M-42 304v-34q0-8 8-8h68q8 0 8 8v34z" fill="#fff3cf" />
    <path d="M18 304v-42h16q8 0 8 8v34z" fill="#f3dca0" />
    <path d="M-42 276v-8q0-10 10-10h64q10 0 10 10v14q-6 8-12 0-7-7-13 2-7 14-14 1-7-9-14-1-7 9-14 1-8-8-17-1z" fill={top} />
    <path d="M0 260q-20-14-17-27 3-11 17-11t17 11q3 13-17 27z" fill="#e8213f" />
    <path d="M4 257q15-13 13-24-2-8-9-10 4 16-4 34z" fill="#b90f2e" />
    <path d="M-13 224q7 1 13 6 6-5 13-6-5-7-10-6l-3-7-3 7q-5-1-10 6z" fill="#2f8f4e" />
    <circle cx="-7" cy="236" r="1.6" fill="#ffd9a0" /><circle cx="2" cy="243" r="1.6" fill="#ffd9a0" /><circle cx="7" cy="234" r="1.6" fill="#ffd9a0" />
  </g>
)

// Raw ingredients: [x, y, size, kind]
const raw = [
  [60, 312, 17, 'b'], [104, 316, 13, 'c'], [150, 306, 22, 's'], [206, 314, 15, 'c'], [250, 312, 17, 'b'], [300, 307, 21, 's'], [346, 315, 14, 'c'],
  [390, 310, 18, 'b'], [130, 278, 14, 'b'], [228, 284, 13, 's'], [322, 276, 13, 'b'], [-60, 312, 17, 'c'], [-20, 308, 20, 's'], [16, 315, 14, 'b'], [-150, 310, 18, 'b'], [-105, 308, 20, 's'],
]
const Raw = ({ d: [x, y, r, k] }) =>
  k === 'b' ? (
    <g><circle cx={x} cy={y} r={r} fill="#e8213f" /><path d={`M${x} ${y + r}a${r} ${r} 0 0 0 ${r}-${r * 1.4}q-${r * 0.2} ${r}-${r} ${r * 1.4}z`} fill="#b90f2e" /><circle cx={x - 3} cy={y - r * 0.5} r={r * 0.28} fill="#b90f2e" /></g>
  ) : k === 's' ? (
    <g transform={`rotate(${(x % 7) * 9 - 20} ${x} ${y})`}><rect x={x - r} y={y - r * 0.8} width={r * 2} height={r * 1.6} rx="3" fill="#ffe08a" /><path d={`M${x - r} ${y + r * 0.3}h${r * 2}v${r * 0.5}h-${r * 2}z`} fill="#e9b949" /></g>
  ) : (
    <g transform={`rotate(${(x % 9) * 8} ${x} ${y})`}><rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx="4" fill="#c9833f" /><circle cx={x - 4} cy={y - 3} r="2" fill="#8a4c1f" /><circle cx={x + 5} cy={y + 4} r="2" fill="#8a4c1f" /></g>
  )

function Factory() {
  return (
    <svg className="factory" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A conveyor belt carries mixed raw ingredients into a machine marked extract, transform and load. Neat mini cheesecakes come out the other side.">
      <rect x="-1200" y="372" width="3600" height="60" fill="var(--floor)" />
      <rect x="-1200" y="330" width="3600" height="34" fill="var(--navy)" />
      <path className="belt" d="M-1200 334H2440" stroke="var(--gold-deep)" strokeWidth="5" strokeDasharray="26 14" />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-1180 + i * 92} cy="350" r="9" fill="var(--gold)" stroke="var(--royal)" strokeWidth="3" />)}
      {raw.map((d, i) => <Raw key={i} d={d} />)}
      {[838, 950, 1062, 1174, 1286, 1398].map((x, i) => <Cake key={x} x={x} top={['#a3123f', '#ffc93c', '#5a2a1c'][i % 3]} />)}
      {/* the machine */}
      <path d="M452 420v-60h40v60zM708 420v-60h40v60z" fill="var(--navy)" />
      <path d="M470 60h120l-30 62h-60z" fill="#fff" /><path d="M548 60h42l-30 62h-22z" fill="#b7c3ec" />
      <rect x="640" y="66" width="34" height="60" rx="4" fill="#b7c3ec" /><rect x="634" y="58" width="46" height="14" rx="7" fill="#fff" />
      <rect x="424" y="112" width="352" height="256" rx="26" fill="var(--gold)" />
      <path d="M724 112h26q26 0 26 26v204q0 26-26 26h-26z" fill="var(--gold-deep)" />
      <path d="M424 262h40q10 0 10 10v60h-50zM776 236h-40q-10 0-10 10v86h50z" fill="var(--navy)" />
      <rect x="500" y="136" width="200" height="86" rx="43" fill="var(--navy)" /><rect x="508" y="144" width="184" height="70" rx="35" fill="var(--royal)" />
      {[552, 600, 648].map((x, i) => (
        <g key={x} className="cog" style={{ transformOrigin: `${x}px 179px`, animationDirection: i % 2 ? 'reverse' : 'normal' }}>
          {[0, 45, 90, 135].map((a) => <rect key={a} x={x - 5} y="153" width="10" height="52" rx="2" fill={i === 1 ? '#fff' : 'var(--gold)'} transform={`rotate(${a} ${x} 179)`} />)}
          <circle cx={x} cy="179" r="18" fill={i === 1 ? '#fff' : 'var(--gold)'} /><circle cx={x} cy="179" r="7" fill="var(--navy)" />
        </g>
      ))}
      {['Extract', 'Transform', 'Load'].map((t, i) => (
        <g key={t}><rect x={i === 0 ? 484 : i === 1 ? 556 : 654} y="246" width={i === 1 ? 90 : 64} height="30" rx="15" fill="#fff" /><text x={[516, 601, 686][i]} y="266" textAnchor="middle" fontSize="16" fontWeight="600" fill="var(--navy)">{t}</text></g>
      ))}
      <circle cx="516" cy="308" r="13" fill="var(--royal)" /><circle cx="556" cy="308" r="13" fill="#fff" />
      <rect x="590" y="298" width="112" height="20" rx="10" fill="var(--navy)" /><rect x="594" y="302" width="78" height="12" rx="6" fill="var(--gold-light)" />
    </svg>
  )
}

export default function Hero({ site }) {
  return (
    <section className="hero">
      <div className="wrap">
        <h1>{site.headline}</h1>
        <p>{site.intro}</p>
        <div className="row">
          <a className="btn" href="#projects">View all projects</a>
          <a className="btn plain" href="#contact">Get in touch</a>
        </div>
      </div>
      <Factory />
    </section>
  )
}
