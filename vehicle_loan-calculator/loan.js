// The math behind the loan calculator. No React in here, so it can be tested on its own.
//
// Interest builds up daily, the way most car loans work:
//   interest = balance x (APR / 365) x days since the last payment
// A payment is one of three kinds:
//   regular    covers the interest first, and the rest lowers the balance
//   principal  goes entirely to the balance; the interest waits for the next regular payment
//   payoff     whatever closes the loan that day (balance + interest)
//
// Dates are 'YYYY-MM-DD' strings on the outside and whole day numbers on the inside,
// so time zones and daylight saving can never shift a payment.

const DAY = 86400000
const MAX_PAYMENTS = 600 // 50 years: past this, the payment is too small to matter

export const toDay = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / DAY
}
export const toISO = (day) => new Date(day * DAY).toISOString().slice(0, 10)

// Same day of the month, n months later (Jan 31 + 1 month = Feb 28 or 29)
export const addMonths = (s, n) => {
  const [y, m, d] = s.split('-').map(Number)
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate()
  return toISO(Date.UTC(y, m - 1 + n, Math.min(d, last)) / DAY)
}

const cents = (n) => Math.round((n + Number.EPSILON) * 100) / 100

// Walks through a list of payments and splits each one into interest and principal.
//   payments: [{ date, amount, kind, id }]   an id marks a one-time payment
//   fold: if a monthly payment would leave less than 10% of itself owing, that bit is
//         added to it, so a loan never ends with one more payment of a few dollars
export function applyPayments({ principal, rate, start, payments, fold = false }) {
  let balance = cents(principal)
  let owed = 0 // interest built up since it was last paid
  let last = toDay(start)
  const rows = []

  for (const p of payments) {
    if (balance <= 0) break
    const kind = p.kind || 'regular'
    const day = toDay(p.date)
    owed += (balance * rate * (day - last)) / 365
    last = day

    const due = cents(owed)
    const payoff = cents(balance + due)
    let amount = kind === 'payoff' ? payoff : cents(Math.min(p.amount, payoff))
    if (fold && !p.id && payoff - amount < amount * 0.1) amount = payoff

    const interest = kind === 'principal' && amount < payoff ? Math.max(0, cents(amount - balance)) : Math.min(due, amount)
    const toBalance = cents(amount - interest)

    if (interest > 0) owed = interest === due ? 0 : owed - interest
    balance = cents(balance - toBalance)
    rows.push({ date: p.date, kind, id: p.id, amount, principal: toBalance, interest, balance })
  }
  return rows
}

// Monthly payments plus any one-time payments, in date order.
// On a shared date the monthly payment is applied first.
function timeline({ first, payment, count, extras = [] }) {
  const list = Array.from({ length: count }, (_, i) => ({ date: addMonths(first, i), amount: payment }))
  list.push(...extras)
  return list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : !!a.id - !!b.id))
}

// The smallest monthly payment, to the cent, that clears the loan within the term
export function monthlyPayment({ principal, rate, start, first, term }) {
  const clears = (c) => {
    const rows = applyPayments({ principal, rate, start, payments: timeline({ first, payment: c / 100, count: term }) })
    return rows.at(-1).balance <= 0
  }
  let low = 0
  let high = Math.ceil(principal * 100 * (1 + rate * (toDay(first) - toDay(start) + 31 * term) / 365)) + 1
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2)
    if (clears(mid)) high = mid
    else low = mid
  }
  return high / 100
}

const total = (rows, key) => cents(rows.reduce((sum, r) => sum + r[key], 0))

const summarize = (rows) => ({
  rows,
  paid: total(rows, 'amount'),
  interest: total(rows, 'interest'),
  payoff: rows.at(-1).date,
  months: rows.filter((r) => !r.id).length,
  final: rows.at(-1).amount,
})

// The whole calculation: the original schedule, and the one revised by one-time payments.
//   extras: [{ id, date, amount, kind }]
// `needed` is the exact payment that finishes on time. `original` is null when the
// payment given is too small to ever clear the balance.
export function compare({ principal, rate, start, first, term, payment, extras = [] }) {
  const needed = monthlyPayment({ principal, rate, start, first, term })
  const base = payment || needed
  const run = (ones) =>
    applyPayments({ principal, rate, start, fold: true, payments: timeline({ first, payment: base, count: MAX_PAYMENTS, extras: ones }) })

  const before = run([])
  if (before.at(-1).balance > 0) return { needed, original: null }
  const original = summarize(before)
  const revised = summarize(run(extras))
  const [ay, am] = original.payoff.split('-').map(Number)
  const [by, bm] = revised.payoff.split('-').map(Number)
  return { needed, payment: base, original, revised, saved: cents(original.interest - revised.interest), sooner: (ay - by) * 12 + am - bm }
}
