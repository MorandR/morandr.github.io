import { useEffect, useMemo, useRef, useState } from 'react'
import { compare, addMonths, toDay, toISO } from './loan.js'
import { flushSync } from 'react-dom'
import { makePdf } from './pdf.js'
import './LoanCalculator.css'

const today = () => { const d = new Date(); return toISO(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) }
// The numbers showxn when the page opens
const blank = () => ({
  principal: '', apr: '', term: '', payment: '',
  start: '', first: '', firstAmount: '', firstInterest: '', payDay: '',
  extras: [],
  skipped: [], // numbers of removed monthly payments
  // Changed amounts by payment number. once: false means from that payment on
  changes: {},
})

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
const span = (n) => [[Math.floor(n / 12), 'year'], [n % 12, 'month']].filter(([v]) => v).map(([v, w]) => `${v} ${w}${v === 1 ? '' : 's'}`).join(' ')
const isDate = (s) => /^(19|20|21)\d\d-\d\d-\d\d$/.test(s)

// The three first payment boxes together show when interest began, so they replace the loan date
const knowsFirst = (f) => isDate(f.first) && String(f.firstAmount).trim() !== '' && String(f.firstInterest).trim() !== ''

// Turns what was typed into numbers, or explains what needs fixing
function read(f) {
  const loan = { principal: num(f.principal), rate: num(f.apr) / 100, term: num(f.term), payment: num(f.payment), firstAmount: num(f.firstAmount), payDay: num(f.payDay), first: f.first }
  if (!(loan.principal > 0 && loan.principal <= 1e8)) return { error: 'Enter the initial loan balance.' }
  if (String(f.apr).trim() === '') return { error: 'Enter the interest rate.' }
  if (!(loan.rate >= 0 && loan.rate <= 1)) return { error: 'Enter an interest rate between 0 and 100%.' }
  if (!(Number.isInteger(loan.term) && loan.term >= 1 && loan.term <= 480)) return { error: 'Enter the terms as 1 to 480 months.' }
  if (!(loan.payment >= 0 && loan.firstAmount >= 0)) return { error: 'Enter payments as numbers, or leave them blank.' }
  if (loan.firstAmount >= loan.principal) return { error: 'The first payment amount has to be less than the loan balance.' }
  if (!(Number.isInteger(loan.payDay) && loan.payDay >= 0 && loan.payDay <= 31)) return { error: 'Enter a payment day from 1 to 31, or leave it blank.' }
  if (!isDate(f.first)) return { error: 'Choose a first payment date.' }
  const useDate = isDate(f.start) && !knowsFirst(f)
  if (useDate && toDay(f.first) <= toDay(f.start)) return { error: 'The first payment has to come after the loan date.' }
  const typed = !useDate && f.firstInterest.trim() !== ''
  const interest = num(f.firstInterest)
  if (!(interest >= 0 && interest < loan.principal)) return { error: 'Enter the first payment interest as a number, or leave it blank.' }
  // Interest begins on the loan date. Without one, work back from the first payment: one
  // month, or however many days the interest typed in covers. `carry` makes up the last fraction of a day.
  const perDay = (loan.principal * loan.rate) / 365
  loan.start = useDate ? f.start : typed && perDay ? toISO(toDay(f.first) - Math.round(interest / perDay)) : addMonths(f.first, -1)
  loan.carry = typed ? interest - perDay * (toDay(f.first) - toDay(loan.start)) : 0
  const extras = f.extras.map((x) => ({ ...x, amount: num(x.amount) })).filter((x) => x.kind === 'payoff' || x.amount !== 0)
  if (extras.some((x) => !(x.amount >= 0))) return { error: 'Enter one-time payments as numbers.' }
  if (extras.some((x) => !isDate(x.date) || x.date < loan.start)) return { error: `One-time payments need a date on or after ${dateText(loan.start, { month: 'long', day: 'numeric', year: 'numeric' })}, when the interest starts.` }
  const result = compare({ ...loan, extras, skipped: f.skipped, changes: f.changes })
  if (result.original && !result.revised) return { error: 'With these payment changes the loan is never paid off. Remove or raise one of them.' }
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
  const lastPayoff = result.original.payoff > result.revised.payoff ? result.original.payoff : result.revised.payoff
  const x0 = toDay(loan.start), x1 = toDay(lastPayoff)
  const x = (day) => left + ((day - x0) / (x1 - x0)) * (w - left - right)
  const y = (v) => top + (1 - v / loan.principal) * (h - top - bottom)
  const points = (rows) => [[x0, loan.principal], ...rows.map((r) => [toDay(r.date), r.balance])]
  const agreed = points(result.original.rows), faster = points(result.revised.rows)
  const line = (p) => p.map(([d, v], i) => `${i ? 'L' : 'M'}${x(d).toFixed(1)} ${y(v).toFixed(1)}`).join('')
  const end = faster.at(-1)[0]

  const y0 = Number(loan.start.slice(0, 4)), y1 = Number(lastPayoff.slice(0, 4))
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
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Balance falls from ${whole(loan.principal)} to zero by ${monthYear(result.revised.payoff)} with the one-time payments, and by ${monthYear(result.original.payoff)} without them. The schedule below lists every payment.`}>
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

// A payment you can type over. It is saved on Enter or when you leave the box.
function AmountBox({ row, changed, onSave }) {
  const [text, setText] = useState(plain(row.amount))
  const save = () => {
    const amount = Math.round(num(text) * 100) / 100
    if (amount > 0 && amount !== row.amount) onSave(row.n, amount)
    else setText(plain(row.amount))
  }
  return <input type="text" inputMode="decimal" autoComplete="off" aria-label={`Payment ${row.n}, ${row.date}`} className={changed ? 'changed' : undefined} value={text} onFocus={(e) => e.target.select()} onChange={(e) => setText(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} />
}

const total = (rows, key) => plain(rows.reduce((sum, r) => sum + r[key], 0))

function Schedule({ rows, editing, changes, onToggle, onSave }) {
  return (
    <div className={editing ? 'sheet editing' : 'sheet'} tabIndex="0" role="region" aria-label="Payment schedule">
      <table>
        <thead><tr><th scope="col"><span className="wide">Term</span><span className="slim">#</span></th><th scope="col">Date</th><th scope="col">Payment</th><th scope="col">Principal</th><th scope="col">Interest</th><th scope="col">Balance</th></tr></thead>
        <tbody>
          {rows.map((r, i) => {
            const out = r.kind === 'skipped'
            const newYear = i > 0 && rows[i - 1].date.slice(0, 4) !== r.date.slice(0, 4)
            return (
              <tr key={r.id ? `one-${r.id}` : r.n} className={`${r.id ? 'extra' : out ? 'out' : r.balance === 0 ? 'last' : ''}${newYear ? ' new-year' : ''}`}>
                <td>
                  {r.id ? <><span className="wide">{kinds[r.kind].split(' ')[0]}</span><span className="slim">{short[r.kind]}</span></>
                    : editing ? <button type="button" aria-label={`${out ? 'Put back' : 'Remove'} payment ${r.n}, ${r.date}`} onClick={() => onToggle(r.n)}>{out ? 'Undo' : '×'}</button>
                    : r.n}
                </td>
                <th scope="row"><span className="wide">{dateText(r.date, { month: 'short', day: 'numeric', year: 'numeric' })}</span><span className="slim">{dateText(r.date, { month: 'numeric', day: 'numeric', year: '2-digit' })}</span></th>
                {out ? <><td>Removed</td><td>–</td><td>–</td></> : <><td>{editing && r.n ? <AmountBox key={r.amount} row={r} changed={!!changes[r.n]} onSave={onSave} /> : plain(r.amount)}</td><td>{plain(r.principal)}</td><td>{plain(r.interest)}</td></>}
                <td>{plain(r.balance)}</td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row"><span className="wide">Total</span></th>
            <td><span className="slim">Total</span></td>
            {['amount', 'principal', 'interest'].map((key) => <td key={key}><span className="wide">{total(rows, key)}</span><span className="slim">{whole(rows.reduce((sum, r) => sum + r[key], 0)).slice(1)}</span></td>)}
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

const save = (file) => {
  const url = URL.createObjectURL(file)
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

// The loan details that are saved under the payments in a CSV, so importing it restores them
const details = { principal: 'Initial loan balance', apr: 'Interest rate', term: 'Terms', payment: 'Standard monthly payment', start: 'Loan date', first: 'First payment date', firstAmount: 'First payment amount', firstInterest: 'First payment interest', payDay: 'Monthly payment day' }

function csvFile(rows, form) {
  const lines = [
    ['Date', 'Type', 'Payment', 'Principal', 'Interest', 'Balance'],
    ...rows.map((r) => [r.date, r.id ? kinds[r.kind] : r.kind === 'skipped' ? 'Removed' : 'Monthly', r.amount.toFixed(2), r.principal.toFixed(2), r.interest.toFixed(2), r.balance.toFixed(2)]),
    [],
    ['Loan details', 'Value'],
    ...Object.entries(details).map(([key, label]) => [label, String(form[key]).replace(/[$,%\s]/g, '')]),
  ]
  return new File([lines.map((l) => l.join(',')).join('\n')], 'loan-schedule.csv', { type: 'text/csv' })
}

// Splits CSV text into rows of cells. Handles quotes, and commas, semicolons or tabs between cells.
function cellsOf(text) {
  const clean = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const top = clean.slice(0, clean.indexOf('\n') + 1 || undefined)
  const gap = [',', ';', '\t'].sort((a, b) => top.split(b).length - top.split(a).length)[0]
  const rows = [['']]
  let quoted = false
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i], row = rows.at(-1)
    if (c === '"') { if (quoted && clean[i + 1] === '"') { row[row.length - 1] += '"'; i++ } else quoted = !quoted }
    else if (c === gap && !quoted) row.push('')
    else if (c === '\n' && !quoted) rows.push([''])
    else row[row.length - 1] += c
  }
  return rows.map((r) => r.map((c) => c.trim()))
}

// 2023-02-07, 2/7/2023 or 2/7/23
function csvDate(s) {
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4}|\d\d)$/.exec(s)
  const iso = us ? `${us[3].length === 2 ? `20${us[3]}` : us[3]}-${us[1].padStart(2, '0')}-${us[2].padStart(2, '0')}` : s.slice(0, 10)
  return isDate(iso) && toISO(toDay(iso)) === iso ? iso : ''
}

const csvKind = (s) => (/remove|skip/i.test(s) ? 'skipped' : /pay ?off/i.test(s) ? 'payoff' : /principal|^pp$/i.test(s) ? 'principal' : /month/i.test(s) ? 'monthly' : /regular/i.test(s) ? 'regular' : '')

// Turns a CSV into a filled-in form. Needs Date and Payment (or Amount) columns; Type is optional.
function readCsv(text, form) {
  const table = cellsOf(text)
  const at = table.findIndex((r) => r.some((c) => /date/i.test(c)) && r.some((c) => /payment|amount/i.test(c)))
  if (at < 0) return { error: 'That file needs a Date column and a Payment or Amount column.' }
  const column = (test) => table[at].findIndex((c) => test.test(c))
  const col = { date: column(/date/i), amount: column(/^(payment|amount)/i) < 0 ? column(/payment|amount/i) : column(/^(payment|amount)/i), type: column(/type|kind/i), balance: column(/balance/i) }

  const next = { ...form, extras: [], skipped: [], changes: {} }
  const payments = []
  let restored = false
  for (const r of table.slice(at + 1)) {
    const key = Object.keys(details).find((k) => details[k].toLowerCase() === r[0].toLowerCase())
    if (key) { next[key] = r[1] || ''; restored = true; continue }
    const date = csvDate(r[col.date] || ''), amount = Math.abs(num((r[col.amount] || '').replace(/[()]/g, '')))
    const kind = col.type < 0 ? '' : csvKind(r[col.type] || '')
    if (date && (amount > 0 || kind === 'skipped')) payments.push({ date, amount, kind, closes: col.balance >= 0 && r[col.balance] !== '' && num(r[col.balance]) === 0 })
  }
  if (!payments.length) return { error: 'No payments found. Dates should look like 2023-02-07 or 2/7/2023.' }
  if (payments.length > 1500) return { error: 'That file has too many payments to be one loan.' }
  if (!isDate(next.first)) return { error: 'Fill in all fields first, then import your payments.' }
  payments.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))

  const count = payments.filter((p) => p.kind !== 'skipped').length

  // Match payments to the monthly schedule. Anything else becomes a one-time payment.
  const dates = Array.from({ length: 600 }, (_, i) => (i ? addMonths(next.first, i, num(next.payDay)) : next.first))
  const monthly = {}
  for (const p of payments) {
    const n = dates.indexOf(p.date) + 1
    if (p.kind === 'skipped') continue
    if (n && !monthly[n] && (p.kind === 'monthly' || p.kind === '')) monthly[n] = p
    else next.extras.push({ id: next.extras.length + 1, date: p.date, amount: p.kind === 'payoff' ? '' : plain(p.amount), kind: p.kind === 'principal' || p.kind === 'payoff' ? p.kind : 'regular' })
  }
  // A month with no payment, between the first and last ones in the file, was missed or paid late
  const from = payments[0].date, to = payments.at(-1).date
  dates.forEach((d, i) => { if (d >= from && d <= to && !monthly[i + 1]) next.skipped.push(i + 1) })

  // Turn the amounts into as few payment changes as possible
  if (monthly[1] && !restored) next.firstAmount = plain(monthly[1].amount)
  const plan = read({ ...next, extras: [], skipped: [] })
  if (plan.error) return { form: next, count, restored }
  let usual = plan.result.payment
  const paid = Object.keys(monthly).map(Number).filter((n) => n > 1)
  paid.forEach((n, i) => {
    const { amount, closes } = monthly[n]
    if (amount === usual || (closes && amount < usual * 1.1)) return // the last payment works itself out
    const once = closes || monthly[paid[i + 1]]?.amount === usual
    next.changes[n] = { amount, once }
    if (!once) usual = amount
  })
  return { form: next, count, restored }
}

function pdfFile({ loan, result, shown, original }) {
  const x0 = toDay(loan.start), x1 = toDay(result.original.payoff) > toDay(shown.payoff) ? toDay(result.original.payoff) : toDay(shown.payoff)
  const curve = (rows) => [[x0, loan.principal], ...rows.map((r) => [toDay(r.date), r.balance])].map(([d, v]) => [(d - x0) / (x1 - x0), 1 - v / loan.principal])
  const day = (iso) => dateText(iso, { month: 'short', day: 'numeric', year: 'numeric' })
  return makePdf({
    title: original ? 'Loan Schedule' : 'Revised Loan Schedule',
    headline: !original && result.saved > 0 ? `Saves ${usd(result.saved)} in interest${result.sooner > 0 ? ` and finishes ${span(result.sooner)} early` : ''}` : `${usd(result.payment)} a month`,
    facts: [
      [['Initial balance', usd(loan.principal)], ['Interest rate', `${+(loan.rate * 100).toFixed(3)}%`], ['Terms', `${loan.term} months`], ['Standard payment', usd(result.payment)], ['First payment', day(loan.first)]],
      [['Paid off', day(shown.payoff)], ['Last payment', usd(shown.final)], ['Total interest', usd(shown.interest)], ['Total paid', usd(shown.paid)]],
    ],
    curves: [...(original ? [] : [{ points: curve(result.original.rows), dashed: true }]), { points: curve(shown.rows) }],
    head: ['Term', 'Date', 'Payment', 'Principal', 'Interest', 'Balance'],
    rows: [...shown.rows.map((r, i) => ({
      cells: [r.id ? kinds[r.kind].split(' ')[0] : r.n, day(r.date), ...(r.kind === 'skipped' ? ['Removed', '-', '-'] : [plain(r.amount), plain(r.principal), plain(r.interest)]), plain(r.balance)],
      shade: !!r.id, bold: r.balance === 0, newYear: i > 0 && shown.rows[i - 1].date.slice(0, 4) !== r.date.slice(0, 4),
    })), { cells: ['Total', '', total(shown.rows, 'amount'), total(shown.rows, 'principal'), total(shown.rows, 'interest'), ''], bold: true, newYear: true }],
    note: 'Estimate only. Interest is counted daily on a 365-day year. Your lender may round or apply payments differently.',
  })
}

// One button that opens a short menu. Share only appears where the device can share a PDF.
function ShareMenu({ onPrint, pdf, csv }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    if (!open) return
    const outside = (e) => { if (!box.current.contains(e.target)) setOpen(false) }
    const escape = (e) => { if (e.key === 'Escape') { setOpen(false); box.current.querySelector('button').focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open])

  const canShare = useMemo(() => { try { return navigator.canShare({ files: [new File([''], 'a.pdf', { type: 'application/pdf' })] }) } catch { return false } }, [])
  const share = async () => {
    const file = pdf()
    try { await navigator.share({ files: [file], title: 'Loan schedule' }) } catch (e) { if (e.name !== 'AbortError') save(file) } // closing the share screen is fine
  }
  const choices = [canShare && ['Share PDF', share], ['Save PDF', () => save(pdf())], ['Print', onPrint], ['Download CSV', () => save(csv())]].filter(Boolean)

  return (
    <div className="share" ref={box}>
      <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>Print or share</button>
      {open && <ul>{choices.map(([text, run]) => <li key={text}><button type="button" onClick={() => { setOpen(false); run() }}>{text}</button></li>)}</ul>}
    </div>
  )
}

export default function LoanCalculator() {
  const [form, setForm] = useState(blank)
  const [showOriginal, setShowOriginal] = useState(false)
  const [editing, setEditing] = useState(false)
  const [once, setOnce] = useState(false)
  const schedule = useRef(null)
  const [imported, setImported] = useState(null) // the message after an import, and the form to go back to
  const { loan, result, error } = useMemo(() => read(form), [form])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const setExtra = (id, change) => setForm({ ...form, extras: form.extras.map((x) => (x.id === id ? { ...x, ...change } : x)) })
  const addExtra = () => {
    const last = form.extras.at(-1)
    const from = last && isDate(last.date) ? last.date : form.first
    setForm({ ...form, extras: [...form.extras, { id: Math.max(0, ...form.extras.map((x) => x.id)) + 1, date: isDate(from) ? addMonths(from, 1) : today(), amount: '', kind: 'principal' }] })
  }
  const saveAmount = (n, amount) => {
    const changes = { ...form.changes, [n]: { amount, once } }
    // Payment 1 has its own box. To carry on from it, the change starts at payment 2
    if (n === 1) { delete changes[1]; if (!once) changes[2] = { amount, once } }
    setForm({ ...form, changes, firstAmount: n === 1 ? plain(amount) : form.firstAmount })
  }
  const importCsv = async (e) => {
    const file = e.target.files[0]
    e.target.value = '' // so the same file can be chosen again
    if (!file) return
    const next = file.size > 1e6 ? { error: 'That file is too big to be a payment list.' } : readCsv(await file.text(), form)
    if (next.error) return setImported({ text: next.error })
    setForm(next.form)
    setShowOriginal(false)
    setEditing(false)
    setImported({ text: `Loaded ${next.count} ${next.count === 1 ? 'payment' : 'payments'} from ${file.name}.${next.restored ? '' : ' Check that the loan details below are for the same loan.'}`, before: form })
  }
  const clearAll = () => {
    setForm(blank())
    setShowOriginal(false)
    setEditing(false)
    setImported(null)  
  }

  const dropChange = (n) => { const changes = { ...form.changes }; delete changes[n]; setForm({ ...form, changes }) }
  const edit = () => { setEditing(true); setShowOriginal(false); schedule.current?.scrollIntoView() }
  // Opens the browser's print window, where "Save as PDF" is one of the choices
  const print = () => {
    flushSync(() => setEditing(false))
    const title = document.title
    document.title = 'Loan schedule' // becomes the PDF's file name
    window.addEventListener('afterprint', () => { document.title = title }, { once: true })
    window.print()
  }
  const toggle = (n) => setForm({ ...form, skipped: form.skipped.includes(n) ? form.skipped.filter((x) => x !== n) : [...form.skipped, n] })
  const dropExtra = (id) => setForm({ ...form, extras: form.extras.filter((x) => x.id !== id) })

  // What each one-time payment did, shown under it
  const outcome = (x) => {
    if (!result) return kindNotes[x.kind]
    const row = result.revised.rows.find((r) => r.id === x.id)
    if (row) return x.kind === 'payoff' ? `Exactly ${usd(row.amount)} closes the loan that day.` : row.balance === 0 ? `Only ${usd(row.amount)} is needed. It closes the loan.` : x.kind === 'regular' ? `${usd(row.interest)} to interest, ${usd(row.principal)} to the balance.` : kindNotes.principal
    return x.kind === 'payoff' || num(x.amount) > 0 ? 'Not used: the loan is already paid off by this date.' : kindNotes[x.kind]
  }
  
  const locked = knowsFirst(form)
  const firstOfMonth = !locked && isDate(form.start) && !form.start.endsWith('-01') ? `${form.start.slice(0, 8)}01` : ''

  const changed = result && ((result.revised.rows.some((r) => r.id || r.kind === 'skipped')) || Object.keys(form.changes).length > 0)
  const original = !editing && (showOriginal || !changed)
  const shown = result && (original ? result.original : result.revised)
  const paymentNote = !result ? 'Leave blank to calculate it' : !loan.payment ? 'Calculated for you, or type your own' : result.original.months !== loan.term ? `Takes ${result.original.months} payments. ${usd(result.needed)} finishes in ${loan.term}` : `Finishes in ${loan.term} payments`

  return (
    <section className="loan">
      <form className="wrap" onSubmit={(e) => e.preventDefault()}>
        <h1>Auto Loan Calculator</h1>
        <details className="how">
          <summary>How to use this</summary>
          <ol>
            <li>Enter your loan: Leave the monthly payment blank to have it calculated.</li>
            <li>Add your first payment: Copy it from your statement. New loan? Enter the loan date and leave the interest blank.</li>
            <li>Add any changes: Add a one-time payment, or press Edit payments to change or remove one.</li>
            <li>See the difference: Switch between Revised and Original to compare.</li>
            <li>Save a copy: Press Print or share. Nothing is saved when you close the page, but you can import a downloaded CSV later.</li>
          </ol>
        </details>

        <div className="import">
          <label className="btn">Import CSV<input type="file" id="loan-import" accept=".csv,text/csv,text/plain" onChange={importCsv} /></label>
                   <p aria-live="polite">{imported ? imported.text : 'Load payments from a file, or pick up where you left off.'}{imported?.before && <> <button type="button" className="suggest" onClick={() => { setForm(imported.before); setImported(null) }}>Undo</button></>}</p>
          <button type="button" className="btn" onClick={clearAll}>Clear all fields</button>
        </div>

        <h2>Loan Details</h2>
        <div className="grid">
          <Field id="loan-amount" label="Initial Loan Balance" before="$" value={form.principal} onChange={set('principal')} />
          <Field id="loan-apr" label="Interest Rate" after="%" value={form.apr} onChange={set('apr')} />
          <Field id="loan-term" label="Terms" after="months" inputMode="numeric" value={form.term} onChange={set('term')} />
          <Field id="loan-payment" label="Standard Monthly Payment" before="$" value={form.payment} placeholder={result && !loan.payment ? plain(result.payment) : ''} onChange={set('payment')} note={paymentNote} />
          <div>
            <Field id="loan-start" label="Loan Date" type="date" disabled={locked} value={locked ? (loan ? loan.start : '') : form.start} onChange={set('start')} note={locked ? 'Worked out from your first payment' : firstOfMonth ? 'Did interest start on the 1st?' : 'When interest starts. Blank assumes one month before the first payment'} />
            {firstOfMonth && <button type="button" className="suggest" onClick={() => setForm({ ...form, start: firstOfMonth })}>Use {dateText(firstOfMonth, { month: 'long', day: 'numeric', year: 'numeric' })}</button>}
          </div>
          <Field id="loan-day" label="Monthly Payment Day" inputMode="numeric" value={form.payDay} placeholder={isDate(form.first) ? String(Number(form.first.slice(8))) : ''} onChange={set('payDay')} note="Day of the month, after the first payment" />
        </div>

        <h2>First Payment</h2>
        <div className="grid">
          <Field id="loan-first" label="First Payment Date" type="date" value={form.first} onChange={set('first')} />
          <Field id="loan-first-interest" label="First Payment Interest" before="$" value={form.firstInterest} placeholder={result ? plain(result.original.rows[0].interest) : ''} onChange={set('firstInterest')} note={form.firstInterest && isDate(form.start) && !locked ? 'Not used with a loan date. Fill in the first payment amount to use it' : 'From your statement'} />
          <Field id="loan-first-amount" label="First Payment Amount" before="$" value={form.firstAmount} placeholder={result ? plain(result.payment) : ''} onChange={set('firstAmount')} note="Leave blank if it's the standard amount" />
        </div>

        <h2>Payment Changes</h2>
        {Object.entries(form.changes).length > 0 && (
          <ul className="changes">
            {Object.entries(form.changes).map(([n, c]) => (
              <li key={n}>
                <span><b>{usd(c.amount)}</b> {c.once ? 'on' : 'from'} {isDate(form.first) ? dateText(addMonths(form.first, n - 1, n > 1 ? num(form.payDay) : 0), { month: 'short', day: 'numeric', year: 'numeric' }) : `payment ${n}`}{c.once ? ' only' : ' on'}</span>
                <button type="button" className="drop" aria-label={`Remove the change to ${usd(c.amount)} at payment ${n}`} onClick={() => dropChange(n)}>×</button>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="btn" disabled={!!error} onClick={edit}>Change a payment amount</button>

        <h2>One-Time Payments</h2>
        <div className={form.extras.length > 5 ? 'many' : undefined}>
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
        </div>
        <button type="button" className="btn" onClick={addExtra}>Add a one-time payment</button>
      </form>

      {!error && (
        <div className="wrap paper">
          <h1>Loan Schedule</h1>
          <dl>
            <div><dt>Initial balance</dt><dd>{usd(loan.principal)}</dd></div>
            <div><dt>Interest rate</dt><dd>{num(form.apr)}%</dd></div>
            <div><dt>Terms</dt><dd>{loan.term} months</dd></div>
            <div><dt>Standard payment</dt><dd>{usd(result.payment)}</dd></div>
            <div><dt>First payment</dt><dd>{dateText(loan.first, { month: 'short', day: 'numeric', year: 'numeric' })}</dd></div>
          </dl>
        </div>
      )}

      <div className="loan-panel">
        <div className="wrap">
          <div role="status">
            {error ? <p className="problem">{error}</p> : (
              <>
                {changed && result.saved > 0 ? (
                  <p className="big">You save <strong>{usd(result.saved)}</strong> {result.sooner > 0 ? `and finish ${span(result.sooner)} early` : 'in interest'}</p>
                ) : changed && result.saved < 0 ? (
                  <p className="big">You pay <strong>{usd(-result.saved)}</strong> more in interest{result.sooner < 0 && ` and finish ${span(-result.sooner)} later`}</p>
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

      <div className="wrap loan-schedule" ref={schedule}>
        {!error && (
          <>
            <div className="split">
              <h2>{original ? 'Schedule' : 'Revised Schedule'}</h2>
              <div className="row">
                {changed && (
                  <div className="choice">
                    <label><input type="radio" id="loan-show-revised" name="loan-show" checked={!original} onChange={() => setShowOriginal(false)} /><span>Revised</span></label>
                    <label><input type="radio" id="loan-show-original" name="loan-show" checked={original} onChange={() => { setShowOriginal(true); setEditing(false) }} /><span>Original</span></label>
                  </div>
                )}
                <button type="button" className="btn" aria-pressed={editing} onClick={() => { setEditing(!editing); setShowOriginal(false) }}>{editing ? 'Done' : 'Edit payments'}</button>
                <ShareMenu onPrint={print} pdf={() => pdfFile({ loan, result, shown, original })} csv={() => csvFile(shown.rows, form)} />
              </div>
            </div>
            {(editing || (!original && form.skipped.length > 0)) && (
              <>
              {editing && (
                <div className="choice scope" role="group" aria-label="A new amount applies to">
                  <label><input type="radio" id="loan-scope-on" name="loan-scope" checked={!once} onChange={() => setOnce(false)} /><span>From that payment on</span></label>
                  <label><input type="radio" id="loan-scope-one" name="loan-scope" checked={once} onChange={() => setOnce(true)} /><span>Just that payment</span></label>
                </div>
              )}
              <p className="hint">
                {editing ? 'Type a new amount over any payment and press Enter. Press × to remove one.' : 'Interest from a removed payment is added to the next one.'}
                {form.skipped.length > 0 && <> <button type="button" className="suggest" onClick={() => setForm({ ...form, skipped: [] })}>Put all back</button></>}
              </p>
              </>
            )}
            <Schedule rows={shown.rows} editing={editing} changes={form.changes} onToggle={toggle} onSave={saveAmount} />
          </>
        )}
        <p className="fine">Estimate only. Interest is counted daily on a 365-day year, and your lender may round or apply payments differently. Nothing you type is saved.</p>
      </div>
    </section>
  )
}
