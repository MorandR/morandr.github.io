import Hero from './Hero.jsx'
import Art from './Art.jsx'
import { projects, toolbox, monthLabel } from '../data/projects.js'

const Card = ({ p }) => (
  <a className="card" href={`#${p.id}`}>
    <Art project={p} />
    <h3>{p.title}</h3>
    <p>{p.summary}</p>
    <small>{monthLabel(p.date)}</small>
  </a>
)

const contactRows = [
  /*['email', 'Email', (v) => `mailto:${v}`],*/
  ['github', 'GitHub', (v) => v],
  ['linkedin', 'LinkedIn', (v) => v],
]


export default function Home({ site }) {
  // Start with the sections in site.js, then add any other tools used in projects.
  const sections = site.toolbox.map((g) => ({ ...g, tools: [...g.tools] }))
  const used = projects.flatMap((p) => p.tools).sort((a, b) => !!b.section - !!a.section)
  used.forEach((t) => {
    if (sections.some((g) => g.tools.includes(t.name))) return
    const name = t.section || 'Other tools'
    const match = sections.find((g) => g.section === name)
    if (match) match.tools.push(t.name)
    else sections.splice(-1, 0, { section: name, tools: [t.name] })
  })

  return (
    <>
      <Hero site={site} />
      <section className="wrap band">
        <div className="split">
          <h2>Recent work</h2>
          <a className="more" href="#projects">See all {projects.length} projects</a>
        </div>
        <div className="cards">{projects.slice(0, 3).map((p) => <Card key={p.id} p={p} />)}</div>
      </section>

      <section className="about" id="about">
        <div className="wrap band two">
          <div>
            <h2>About me</h2>
            {site.about.map((t) => <p key={t}>{t}</p>)}
            <h3>Toolbox</h3>
                {sections.map((g) => (
                  <div key={g.section}>
                    <h4>{g.section}</h4>
                    <ul className="tags">{g.tools.map((t) => <li key={t}>{t}</li>)}</ul>
                  </div>
                ))}          
          </div>
          <div>
            <h2>Experience</h2>
            <ol className="jobs">
              {site.experience.map((j) => (
                <li key={j.role}><strong>{j.role}</strong><span>{j.place}</span><span>{j.dates}</span></li>
              ))}

            <h2>Education</h2>
              {site.education.map((e) => (
                <li key={e.degree}><strong>{e.degree}</strong><span>{e.school}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="reach" id="contact">
        <div className="wrap band">
          <h2>Get in touch</h2>
          <ul className="contact">
            {contactRows.map(([key, label, href]) => {
              const v = site.contact[key]
              return (
                <li key={key}>
                  <span>{label}</span>
                  {v ? <a href={href(v)}>{v.replace(/^https?:\/\/(www\.)?/, '')}</a> : <em>Add yours in src/data/site.js</em>}
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </>
  )
}
