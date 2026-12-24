import { useEffect, useMemo, useRef, useState } from 'react'
import Art from './Art.jsx'
import { projects, categories, monthLabel } from '../data/projects.js'

const load = (k) => { try { return sessionStorage.getItem(k) || '' } catch { return '' } }
const save = (k, v) => { try { sessionStorage.setItem(k, v) } catch { /* storage unavailable */ } }

const textOf = (p) =>
  [p.title, p.summary, p.what, p.why, monthLabel(p.date), ...p.categories, ...(p.how || []), ...p.tools.flatMap((t) => [t.name, t.use])]
    .filter(Boolean).join(' ').toLowerCase()

const Block = ({ title, items, ordered }) => {
  if (!items?.length) return null
  const L = ordered ? 'ol' : 'ul'
  return <><h4>{title}</h4><L>{items.map((t) => <li key={t}>{t}</li>)}</L></>
}

const Project = ({ p }) => (
  <article id={p.id}>
    <Art project={p} />
    <small>{monthLabel(p.date)}</small>
    <h3>{p.title}</h3>
    <p className="lead">{p.summary}</p>
    <ul className="tags">{p.categories.map((c) => <li key={c}>{c}</li>)}</ul>
    {p.links?.length > 0 && <div className="row">{p.links.map((l) => <a className="btn" key={l.url} href={l.url}>{l.label}</a>)}</div>}
    <div className="body">
      <div>
        <h4>What it is</h4><p>{p.what}</p>
        {p.why && <><h4>Why I built it</h4><p>{p.why}</p></>}
        <Block title="How it works" items={p.how} ordered />
        <Block title="What I would improve" items={p.improve} />
        {p.details && <details><summary>{p.details.title}</summary><ul>{p.details.items.map((t) => <li key={t}>{t}</li>)}</ul></details>}
      </div>
      <aside>
        <h4>Built with</h4>
        <dl>{p.tools.map((t) => <div key={t.name}><dt>{t.name}</dt>{t.use && <dd>{t.use}</dd>}</div>)}</dl>
      </aside>
    </div>
  </article>
)

export default function Projects({ target }) {
  const [query, setQuery] = useState(() => load('q'))
  const [cat, setCat] = useState(() => load('cat'))
  useEffect(() => { save('q', query); save('cat', cat) }, [query, cat])

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return projects.filter((p) => (!cat || p.categories.includes(cat)) && words.every((w) => textOf(p).includes(w)))
  }, [query, cat])

  const clear = () => { setQuery(''); setCat('') }

  // A link to one project always shows it, even if a filter was hiding it:
  // clear the filters first, then scroll once the project is on the page.
  const pending = useRef('')
  useEffect(() => { pending.current = target }, [target])
  useEffect(() => {
    if (!pending.current) return
    const el = document.getElementById(pending.current)
    if (!el) return clear()
    pending.current = ''
    el.scrollIntoView()
  }, [target, shown])

  const months = [...new Set(shown.map((p) => p.date))]

  return (
    <>
      <section className="top">
        <div className="wrap">
          <h1>Projects</h1>
          <input id="search" type="search" aria-label="Search projects" placeholder="Search projects, skills or tools" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="filters" role="group" aria-label="Filter by category">
            <button aria-pressed={!cat} onClick={() => setCat('')}>All {projects.length}</button>
            {categories.map(([c, n]) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(cat === c ? '' : c)}>{c} {n}</button>)}
          </div>
        </div>
      </section>
      <div className="wrap list">
        <nav aria-label="Project index">
          <p aria-live="polite">Showing {shown.length} of {projects.length}</p>
          {months.map((m) => (
            <div key={m}><b>{monthLabel(m)}</b>{shown.filter((p) => p.date === m).map((p) => <a key={p.id} href={`#${p.id}`}>{p.title}</a>)}</div>
          ))}
        </nav>
        <div>
          {shown.map((p) => <Project key={p.id} p={p} />)}
          {!shown.length && <div className="none"><h3>No projects match that</h3><p>Try a different word or category.</p><button className="btn" onClick={clear}>Show all projects</button></div>}
        </div>
      </div>
    </>
  )
}
