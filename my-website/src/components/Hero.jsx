import DotChart from './DotChart.jsx'

export default function Hero({ site }) {
  return (
    <section className="hero">
      <div className="wrap">
        <div>
          <div className="intro">
            <h1>{site.name}</h1>
            {site.photo ? <img className={site.photo.endsWith('.png') ? 'cutout' : ''} src={site.photo} alt={site.name} /> : <div className="photo">Your photo</div>}
          </div>
          <p className="role">{site.role || 'Data Engineer'}</p>
          <p>{site.intro}</p>
          <div className="row">
            <a className="btn" href="#projects">View projects</a>
            {site.resume && <a className="btn plain" href={site.resume}>Resume (PDF)</a>}
            {site.contact.linkedin && <a className="btn plain" href={site.contact.linkedin}>LinkedIn</a>}
            {site.contact.github && <a className="btn plain" href={site.contact.github}>GitHub</a>}
          </div>
        </div>
        <DotChart />
      </div>
    </section>
  )
}
