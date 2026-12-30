import { useRef } from 'react'

const isVideo = (src) => /\.(mp4|webm|mov)$/i.test(src)

const Item = ({ m, title }) => {
  if (m.todo) return <div className="todo">Add: {m.todo}</div>
  if (m.youtube) return <iframe src={`https://www.youtube-nocookie.com/embed/${m.youtube}`} title={m.caption || title} allowFullScreen loading="lazy" />
  if (isVideo(m.src)) return <video src={m.src} poster={m.poster} controls playsInline preload="metadata" />
  return <img src={m.src} alt={m.caption || title} loading="lazy" />
}

export default function Media({ items: all, title }) {
  const items = all?.filter((m) => !m.todo || import.meta.env.DEV) // "todo" slots only show on your computer
  const strip = useRef(null)
  if (!items?.length) return null
  const move = (way) => strip.current.scrollBy({ left: way * strip.current.clientWidth, behavior: 'smooth' })
  return (
    <div className="media">
      <div className="strip" ref={strip}>
        {items.map((m) => (
          <figure key={m.src || m.youtube || m.todo}>
            <Item m={m} title={title} />
            {m.caption && <figcaption>{m.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {items.length > 1 && (
        <div className="arrows">
          <button aria-label="Previous" onClick={() => move(-1)}>←</button>
          <button aria-label="Next" onClick={() => move(1)}>→</button>
          <small>{items.length} items</small>
        </div>
      )}
    </div>
  )
}