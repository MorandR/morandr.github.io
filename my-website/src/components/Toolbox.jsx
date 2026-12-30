import { useState } from 'react'
import { projects, monthLabel } from '../data/projects.js'

const usedIn = (tool) => projects.filter((p) => p.tools.some((t) => t.name === tool))

export default function Toolbox({ sections }) {
  const [picked, setPicked] = useState(sections[0].section) // open at first; use '' for none
  const [clicked, setClicked] = useState(false)
  const [tool, setTool] = useState('')
  const open = sections.find((g) => g.section === picked)
  const list = tool ? usedIn(tool) : []

  const pick = (section) => { setPicked(section); setTool(''); setClicked(true) }
  const toggle = (e, name) => { e.preventDefault(); setTool(tool === name ? '' : name) }

  return (
    <div className="toolbox">
      <div className="pills">
        {sections.filter((g) => g !== open).map((g) => (
          <button key={g.section} aria-expanded="false" onClick={() => pick(g.section)}>{g.section}</button>
        ))}
      </div>

      {open && (
        <div className="picked" key={open.section}>
          <button autoFocus={clicked} aria-expanded="true" onClick={() => pick('')}>{open.section}</button>
          <ul className="tags">
            {open.tools.map((t, i) => (
              <li key={t} style={{ animationDelay: `${200 + i * 60}ms` }}>
                {usedIn(t).length ? (
                  <a href="#about" role="button" aria-expanded={tool === t} onClick={(e) => toggle(e, t)} onKeyDown={(e) => e.key === ' ' && toggle(e, t)}>{t}</a>
                ) : t}
              </li>
            ))}
          </ul>
        </div>
      )}

      {list.length > 0 && (
        <div className="uses" key={tool} role="status">
          <strong>{tool} is used in {list.length} {list.length === 1 ? 'project' : 'projects'}</strong>
          {list.map((p, i) => (
            <a key={p.id} href={`#${p.id}`} style={{ animationDelay: `${i * 70}ms` }}><span>{p.title}</span><small>{monthLabel(p.date)}</small></a>
          ))}
        </div>
      )}
    </div>
  )
}
