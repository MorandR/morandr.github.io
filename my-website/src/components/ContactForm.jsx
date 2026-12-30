import { useState } from 'react'

// Sends messages through Formspree, which forwards them to your inbox.
// Your email address is never in this code or on the page.
const KEY = 'contact-draft'
const EMPTY = { name: '', email: '', message: '' }
const loadDraft = () => {
  try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY)) } } catch { return EMPTY }
}
const saveDraft = (d) => { try { sessionStorage.setItem(KEY, JSON.stringify(d)) } catch { /* storage unavailable */ } }

export default function ContactForm({ formId }) {
  const [values, setValues] = useState(loadDraft)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error | setup

  const change = (e) => {
    const next = { ...values, [e.target.name]: e.target.value }
    setValues(next)
    saveDraft(next)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    if (!formId) return setStatus('setup')
    const trap = new FormData(e.currentTarget).get('_gotcha') // filled in only by bots
    setStatus('sending')
    try {
      const res = await fetch(`https://formspree.io/f/${formId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...values, _gotcha: trap }),
      })
      if (!res.ok) throw new Error(res.status)
      setValues(EMPTY)
      saveDraft(EMPTY)
      setStatus('sent')
    } catch {
      setStatus('error') // what they typed stays in the form
    }
  }

  if (status === 'sent') {
    return (
      <div className="sent" role="status">
        <h3>Thanks, your message was sent</h3>
        <p>I'll reply to the email address you gave.</p>
        <button className="btn plain" onClick={() => setStatus('idle')}>Send another message</button>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit}>
      <label htmlFor="cf-name">Your name<input id="cf-name" name="name" autoComplete="name" required value={values.name} onChange={change} /></label>
      <label htmlFor="cf-email">Your email<input id="cf-email" name="email" type="email" autoComplete="email" required value={values.email} onChange={change} /></label>
      <label className="wide" htmlFor="cf-message">Message<textarea id="cf-message" name="message" rows="5" required value={values.message} onChange={change} /></label>
      <input className="trap" name="_gotcha" tabIndex="-1" autoComplete="off" aria-hidden="true" />
      <div className="wide">
        <button className="btn" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
        <p role="status">
          {status === 'error' && 'That did not send. Your message is still here, so please try again in a moment.'}
          {status === 'setup' && 'This form is not connected yet. Add your form ID in src/data/site.js.'}
        </p>
      </div>
    </form>
  )
}
