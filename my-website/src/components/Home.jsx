import Hero from './Hero.jsx'
import Toolbox from './Toolbox.jsx'
import ContactForm from './ContactForm.jsx'
import { projects, monthLabel } from '../data/projects.js'

// Projects marked featured: 1, 2, 3... in that order, or the newest six.
const marked = projects.filter((p) => p.featured).sort((a, b) => a.featured - b.featured)
const featured = marked.length ? marked : projects.slice(0, 6)


// The card picture: `preview` if the project has one, otherwise the first image in its media list
const cover = (p) => p.preview || p.media?.find((m) => /\.(png|jpe?g|webp|gif)$/i.test(m.src || ''))?.src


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
  const links = [['LinkedIn', site.contact.linkedin], ['GitHub', site.contact.github]].filter(([, url]) => url)

  return (
    <>
      <Hero site={site} />

      <section className="wrap band" id="skills">
        <h2>Toolbox</h2>
        <p>Pick a section, then an underlined tool to see where I used it.</p>
        <Toolbox sections={sections} />
      </section>

      <section className="wrap band">
        <div className="split">
          <h2>Selected projects</h2>
          <a className="more" href="#projects">See all {projects.length} projects</a>
        </div>
        <div className="cards">
          {featured.map((p) => (
            <a className="card" key={p.id} href={`#${p.id}`}>
              {cover(p) && <img src={cover(p)} alt="" loading="lazy" />}
              <small>{p.period || monthLabel(p.date)}</small>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              {p.result && <strong>{p.result}</strong>}
            </a>
          ))}
        </div>
      </section>

      <section className="work" id="about">
        <div className="wrap band two">
          <div>
            <h2>Experience</h2>
            <ol className="jobs">
              {site.experience.map((j) => (
                <li key={j.role}>
                  <small>{j.dates}</small>
                  <h3>{j.role}</h3>
                  <p>{j.place}</p>
                  {j.points && <div className="did"><h4>What I did</h4><ul>{j.points.map((t) => <li key={t}>{t}</li>)}</ul></div>}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2>Education</h2>
            <ol className="jobs">
              {[].concat(site.education).map((e) => (
                <li key={e.degree}><small>{e.dates}</small><h3>{e.degree}</h3><p>{e.school}</p></li>
              ))}
            </ol>
            <h2 className="next">About me</h2>
            {site.about.map((t) => <p key={t}>{t}</p>)}
          </div>
        </div>
      </section>

      <section className="reach" id="contact">
        <div className="wrap band">
          <h2>Get in touch</h2>
          <div>
            {site.contact.formId && <ContactForm formId={site.contact.formId} />}
            <ul className="contact">
              {links.map(([label, url]) => (
                <li key={label}><span>{label}</span><a href={url}>{url.replace(/^https?:\/\/(www\.)?/, '')}</a></li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
