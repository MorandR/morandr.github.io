import { useEffect, useMemo, useRef, useState } from 'react'
import { compare, addMonths, toDay, toISO } from './loan.js'
import './LoanCalculator.css'

// The numbers shown when the page opens. This page is public, so keep them made up.
const today = () => { const d = new Date(); return toISO(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) }
const example = () => {
  const start = today()
  return { principal: '25,000', apr: '6.5', term: '60', payment: '', start, first: addMonths(start, 1), extras: [{ id: 1, date: addMonths(start, 6), amount: '1,000', kind: 'principal' }] }
}

const kinds = { principal: 'Principal only', regular: 'Regular payment', payoff: 'Pay off the loan' }
const short = { principal: 'PP', regular: 'Reg', payoff: 'Off' } // on phones
const kindNotes = {
  principal: 'All of it lowers the balance.',
  regular: 'Covers the interest first, then the balance.',
}

const num = (s) => (String(s).trim() === '' ? 0 : Number(String(s).replace(/[$,%\s]/g, '')))
const usd = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
const whole = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const plain = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const dateText = (iso, options) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...options })
const monthYear = (iso) => dateText(iso, { month: 'short', year: 'numeric' })
const monthDay = (iso) => dateText(iso, { month: 'short', day: 'numeric' })
const span = (n) => [[Math.floor(n / 12), 'year'], [n % 12, 'month']].filter(([v]) => v).map(([v, w]) => `${v} ${w}${v === 1 ? '' : 's'}`).join(' ')
const isDate = (s) => /^(19|20|21)\d\d-\d\d-\d\d$/.test(s)

// Turns what was typed into numbers, or explains what needs fixing
function read(f) {
  const loan = { principal: num(f.principal), rate: num(f.apr) / 100, term: num(f.term), payment: num(f.payment), start: f.start, first: f.first }
  if (!(loan.principal > 0 && loan.principal <= 1e8)) return { error: 'Enter the initial loan balance.' }
  if (!(loan.rate >= 0 && loan.rate <= 1)) return { error: 'Enter an interest rate between 0 and 100%.' }
  if (!(Number.isInteger(loan.term) && loan.term >= 1 && loan.term <= 480)) return { error: 'Enter the terms as 1 to 480 months.' }
  if (!(loan.payment >= 0)) return { error: 'Enter the standard monthly payment as a number, or leave it blank.' }
  if (!isDate(f.start) || !isDate(f.first)) return { error: 'Choose a loan date and a first payment date.' }
  if (toDay(f.first) <= toDay(f.start)) return { error: 'The first payment has to come after the loan date.' }
  const extras = f.extras.map((x) => ({ ...x, amount: num(x.amount) })).filter((x) => x.kind === 'payoff' || x.amount !== 0)
  if (extras.some((x) => !(x.amount >= 0))) return { error: 'Enter one-time payments as numbers.' }
  if (extras.some((x) => !isDate(x.date) || x.date < f.start)) return { error: 'One-time payments need a date on or after the loan date.' }
  const result = compare({ ...loan, extras })
  return result.original ? { loan, result } : { error: `That monthly payment is too small to pay off this loan. You need ${usd(result.needed)} to finish in ${loan.term} months.` }
}

function Field({ label, before, after, note, ...input }) {
  return <label>{label}<span className="box">{before}<input type="text" inputMode="decimal" autoComplete="off" {...input} />{after}</span>{note && <small>{note}</small>}</label>
}

function BalanceChart({ loan, result }) {
  const box = useRef(null)
  const [w, setW] = useState(640)
  const [at, setAt] = useState(null)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, e.contentRect.width)))
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])

  const h = 230, left = 52, right = 10, top = 14, bottom = 28
  const x0 = toDay(loan.start), x1 = toDay(result.original.payoff)
  const x = (day) => left + ((day - x0) / (x1 - x0)) * (w - left - right)
  const y = (v) => top + (1 - v / loan.principal) * (h - top - bottom)
  const points = (rows) => [[x0, loan.principal], ...rows.map((r) => [toDay(r.date), r.balance])]
  const agreed = points(result.original.rows), faster = points(result.revised.rows)
  const line = (p) => p.map(([d, v], i) => `${i ? 'L' : 'M'}${x(d).toFixed(1)} ${y(v).toFixed(1)}`).join('')
  const end = faster.at(-1)[0]

  const y0 = Number(loan.start.slice(0, 4)), y1 = Number(result.original.payoff.slice(0, 4))
  const step = Math.ceil((y1 - y0 + 1) / Math.max(2, Math.floor((w - left) / 64)))
  const years = []
  for (let n = y0 + 1; n <= y1; n += step) years.push(n)

  const balanceAt = (p, day) => p.findLast(([d]) => d <= day)[1]
  const move = (e) => {
    const px = e.clientX - box.current.getBoundingClientRect().left
    setAt(Math.round(Math.min(x1, Math.max(x0, x0 + ((px - left) / (w - left - right)) * (x1 - x0)))))
  }
  const day = at === null ? null : Math.min(x1, Math.max(x0, at))

  return (
    <figure>
      <figcaption>
        <span className="key with">{day === null ? 'Revised' : `Revised: ${whole(balanceAt(faster, day))}`}</span>
        <span className="key without">{day === null ? 'Original' : `Original: ${whole(balanceAt(agreed, day))}`}</span>
        <span>{day === null ? 'Balance over time' : monthYear(toISO(day))}</span>
      </figcaption>
      <div ref={box} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}>
        <svg width={w} height={h} role="img" aria-label={`Balance falls from ${whole(loan.principal)} to zero by ${monthYear(result.revised.payoff)} with the one-time payments, and by ${monthYear(result.original.payoff)} without them. The schedule below lists every payment.`}>
          {[0, 0.5, 1].map((k) => <g key={k}><line className="grid" x1={left} x2={w - right} y1={y(loan.principal * k)} y2={y(loan.principal * k)} /><text x={left - 8} y={y(loan.principal * k) + 4} textAnchor="end">{loan.principal * k >= 10000 ? `$${+((loan.principal * k) / 1000).toFixed(1)}k` : whole(loan.principal * k)}</text></g>)}
          {years.map((n) => { const px = x(toDay(`${n}-01-01`)); return px < w - 24 && px > left + 12 && <text key={n} x={px} y={h - 6} textAnchor="middle">{n}</text> })}
          <path className="area" d={`${line(faster)}L${x(end)} ${y(0)}L${left} ${y(0)}Z`} />
          <path className="agreed" d={line(agreed)} />
          <path className="faster" d={line(faster)} />
          <circle cx={x(end)} cy={y(0)} r="6" />
          {day !== null && <line className="cursor" x1={x(day)} x2={x(day)} y1={top} y2={y(0)} />}
        </svg>
      </div>
    </figure>
  )
}

function Schedule({ rows }) {
  let n = 0
  return (
    <div className="sheet" tabIndex="0" role="region" aria-label="Payment schedule">
      <table>
        <thead><tr><th scope="col"><span className="wide">Term</span><span className="slim">#</span></th><th scope="col">Date</th><th scope="col">Payment</th><th scope="col">Principal</th><th scope="col">Interest</th><th scope="col">Balance</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={r.id ? 'extra' : r.balance === 0 ? 'last' : undefined}>
              <td>{r.id ? <><span className="wide">{kinds[r.kind].split(' ')[0]}</span><span className="slim">{short[r.kind]}</span></> : ++n}</td>
              <th scope="row"><span className="wide">{dateText(r.date, { month: 'short', day: 'numeric', year: 'numeric' })}</span><span className="slim">{dateText(r.date, { month: 'numeric', day: 'numeric', year: '2-digit' })}</span></th>
              <td>{plain(r.amount)}</td><td>{plain(r.principal)}</td><td>{plain(r.interest)}</td><td>{plain(r.balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function downloadCsv(rows, name) {
  const lines = [['Date', 'Type', 'Payment', 'Principal', 'Interest', 'Balance'], ...rows.map((r) => [r.date, r.id ? kinds[r.kind] : 'Monthly', r.amount.toFixed(2), r.principal.toFixed(2), r.interest.toFixed(2), r.balance.toFixed(2)])]
  const url = URL.createObjectURL(new Blob([lines.map((l) => l.join(',')).join('\n')], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `${name}-schedule.csv` })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function LoanCalculator() {
  const [form, setForm] = useState(example)
  const [showOriginal, setShowOriginal] = useState(false)
  const { loan, result, error } = useMemo(() => read(form), [form])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const setStart = (e) => {
    const start = e.target.value
    // Keep the first payment a month after the loan date, unless it was changed by hand
    setForm({ ...form, start, first: !form.firstChosen && isDate(start) ? addMonths(start, 1) : form.first })
  }
  const setExtra = (id, change) => setForm({ ...form, extras: form.extras.map((x) => (x.id === id ? { ...x, ...change } : x)) })
  const addExtra = () => {
    const last = form.extras.at(-1)
    const from = last && isDate(last.date) ? last.date : form.first
    setForm({ ...form, extras: [...form.extras, { id: Math.max(0, ...form.extras.map((x) => x.id)) + 1, date: isDate(from) ? addMonths(from, 1) : today(), amount: '', kind: 'principal' }] })
  }
  const dropExtra = (id) => setForm({ ...form, extras: form.extras.filter((x) => x.id !== id) })

  // What each one-time payment did, shown under it
  const outcome = (x) => {
    if (!result) return kindNotes[x.kind]
    const row = result.revised.rows.find((r) => r.id === x.id)
    if (row) return x.kind === 'payoff' ? `Exactly ${usd(row.amount)} closes the loan that day.` : row.balance === 0 ? `Only ${usd(row.amount)} is needed. It closes the loan.` : x.kind === 'regular' ? `${usd(row.interest)} to interest, ${usd(row.principal)} to the balance.` : kindNotes.principal
    return x.kind === 'payoff' || num(x.amount) > 0 ? 'Not used: the loan is already paid off by this date.' : kindNotes[x.kind]
  }

  const changed = result && result.revised.rows.some((r) => r.id)
  const original = showOriginal || !changed
  const shown = result && (original ? result.original : result.revised)
  const paymentNote = !result ? 'Leave blank to calculate it' : !loan.payment ? 'Calculated for you, or type your own' : result.original.months !== loan.term ? `Takes ${result.original.months} payments. ${usd(result.needed)} finishes in ${loan.term}` : `Finishes in ${loan.term} payments`

  return (
    <section className="loan">
      <form className="wrap" onSubmit={(e) => e.preventDefault()}>
        <h1>Loan calculator</h1>

        <h2>Loan details</h2>
        <div className="grid">
          <Field id="loan-amount" label="Initial loan balance" before="$" value={form.principal} onChange={set('principal')} />
          <Field id="loan-apr" label="Interest rate" after="%" value={form.apr} onChange={set('apr')} />
          <Field id="loan-term" label="Terms" after="months" inputMode="numeric" value={form.term} onChange={set('term')} />
          <Field id="loan-payment" label="Standard monthly payment" before="$" value={form.payment} placeholder={result && !loan.payment ? plain(result.payment) : ''} onChange={set('payment')} note={paymentNote} />
          <Field id="loan-start" label="Loan date" type="date" value={form.start} onChange={setStart} />
          <Field id="loan-first" label="First payment" type="date" value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value, firstChosen: true })} />
        </div>

        <h2>One-time payments</h2>
        {form.extras.map((x, i) => (
          <fieldset key={x.id}>
            <legend>One-time payment {i + 1}</legend>
            <div className="choice">
              {Object.entries(kinds).map(([kind, text]) => (
                <label key={kind}><input type="radio" id={`loan-kind-${x.id}-${kind}`} name={`loan-kind-${x.id}`} checked={x.kind === kind} onChange={() => setExtra(x.id, { kind })} /><span>{text}</span></label>
              ))}
            </div>
            <Field id={`loan-once-date-${x.id}`} aria-label="Date" type="date" value={x.date} onChange={(e) => setExtra(x.id, { date: e.target.value })} />
            {x.kind !== 'payoff' && <Field id={`loan-once-${x.id}`} aria-label="Amount" placeholder="Amount" before="$" value={x.amount} onChange={(e) => setExtra(x.id, { amount: e.target.value })} />}
            <p>{outcome(x)}</p>
            <button type="button" className="drop" aria-label={`Remove one-time payment ${i + 1}`} onClick={() => dropExtra(x.id)}>×</button>
          </fieldset>
        ))}
        <button type="button" className="btn" onClick={addExtra}>Add a one-time payment</button>
      </form>

      <div className="loan-panel">
        <div className="wrap">
          <div role="status">
            {error ? <p className="problem">{error}</p> : (
              <>
                {changed && result.saved > 0 ? (
                  <p className="big">You save <strong>{usd(result.saved)}</strong> {result.sooner > 0 ? `and finish ${span(result.sooner)} early` : 'in interest'}</p>
                ) : (
                  <p className="big">You pay <strong>{usd(result.payment)}</strong> a month until {monthYear(result.original.payoff)}</p>
                )}
                <dl>
                  <div><dt>Paid off</dt><dd>{monthYear(result.revised.payoff)}</dd></div>
                  <div><dt>Last payment</dt><dd>{usd(result.revised.final)}</dd></div>
                  <div><dt>Total interest</dt><dd>{usd(result.revised.interest)}</dd></div>
                </dl>
              </>
            )}
          </div>
          {!error && <BalanceChart loan={loan} result={result} />}
        </div>
      </div>

      <div className="wrap loan-schedule">
        {!error && (
          <>
            <div className="split">
              <h2>{original ? 'Schedule' : 'Revised schedule'}</h2>
              <div className="row">
                {changed && (
                  <div className="choice">
                    <label><input type="radio" id="loan-show-revised" name="loan-show" checked={!original} onChange={() => setShowOriginal(false)} /><span>Revised</span></label>
                    <label><input type="radio" id="loan-show-original" name="loan-show" checked={original} onChange={() => setShowOriginal(true)} /><span>Original</span></label>
                  </div>
                )}
                <button type="button" className="btn csv" onClick={() => downloadCsv(shown.rows, original ? 'original' : 'revised')}>Download CSV</button>
              </div>
            </div>
            <Schedule rows={shown.rows} />
          </>
        )}
        <p className="fine">Estimate only. Interest is counted daily on a 365-day year, and your lender may round or apply payments differently. Nothing you type is saved.</p>
      </div>
    </section>
  )
}
