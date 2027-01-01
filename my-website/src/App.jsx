import { useEffect, useState } from 'react'
import Home from './components/Home.jsx'
import Secret from './components/Secret.jsx'
import Projects from './components/Projects.jsx'
import { site } from './data/site.js'
import { projects } from './data/projects.js'
import LoanCalculator from '../../auto_loan-calculator/LoanCalculator.jsx'

const readHash = () => window.location.hash.slice(1)

export default function App() {
  const [hash, setHash] = useState(readHash)
  useEffect(() => {
    const on = () => setHash(readHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const project = projects.some((p) => p.id === hash) ? hash : ''
  const onProjects = hash === 'projects' || !!project

  useEffect(() => {
    if (project) return // Projects.jsx scrolls to it
    const el = hash && hash !== 'projects' && document.getElementById(hash)
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [hash, project])

  return (
    <>
      <header>
        <div className="wrap">
          <a className="name" href="#home"> 
            <img src="rm-logo-favicon/favicon.ico" alt={site.name} />
            Home
          </a>
          <a className="secret" href="#secret" aria-current={hash === 'secret' ? 'page' : undefined}>Secret</a>
          <nav aria-label="Main">
            <a href="#projects" aria-current={onProjects ? 'page' : undefined}>Projects</a>
            <a href="#about">Experience</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>
      <main>
        {hash === 'secret' ? <Secret /> :
        hash === 'auto-loan-calculator' ? <LoanCalculator /> :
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
