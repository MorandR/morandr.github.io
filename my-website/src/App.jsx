import { useEffect, useState } from 'react'
import Home from './components/Home.jsx'
import Secret from './components/Secret.jsx'
import Projects from './components/Projects.jsx'
import { site } from './data/site.js'
import { projects } from './data/projects.js'
import LoanCalculator from '../../auto-loan-calculator/LoanCalculator.jsx'

// The page name from the address: /projects gives 'projects'. Old links like /#projects still work.
const trim = (text) => text.replace(/^[#/]+|\/+$/g, '')
const readPage = () => trim(window.location.hash) || trim(window.location.pathname)
const pathOf = (page) => (page && page !== 'home' ? `/${page}` : '/')

export default function App() {
  const [visit, setVisit] = useState(() => ({ page: readPage() }))
  const { page } = visit
  useEffect(() => {
    const show = () => {
      const page = readPage()
      if (window.location.hash || window.location.pathname !== pathOf(page)) window.history.replaceState(null, '', pathOf(page))
      setVisit({ page })
    }
    // Links are written as #projects. Open them as /projects, without reloading.
    const click = (e) => {
      const link = e.target.closest('a[href^="#"]')
      if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      const next = pathOf(link.hash)
      if (next !== window.location.pathname) window.history.pushState(null, '', next)
      show()
    }
    show()
    document.addEventListener('click', click)
    window.addEventListener('popstate', show)
    return () => { document.removeEventListener('click', click); window.removeEventListener('popstate', show) }
  }, [])

  const project = projects.some((p) => p.id === page) ? page : ''
  const onProjects = page === 'projects' || !!project

  useEffect(() => {
    if (project) return // Projects.jsx scrolls to it
    const el = page && page !== 'projects' && document.getElementById(page)
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [visit, page, project])

  return (
    <>
      <header>
        <div className="wrap">
          <a className="name" href="#home"> 
            <img src="/rm-logo-favicon/favicon.ico" alt={site.name} />
            Home
          </a>
          <a className="secret" href="#secret" aria-current={page === 'secret' ? 'page' : undefined}>Secret</a>
          <nav aria-label="Main">
            <a href="#projects" aria-current={onProjects ? 'page' : undefined}>Projects</a>
            <a href="#about">Experience</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>
      <main>
        {page === 'secret' ? <Secret /> :
        page === 'auto-loan-calculator' ? <LoanCalculator /> :
        onProjects ? <Projects target={project} /> : 
        <Home site={site} />}
      </main>      
        
      
      <footer>
        <div className="wrap">
          © {new Date().getFullYear()} {site.name}
        </div>
      </footer>
    
    </>
  )
}
