// Makes the loan schedule into a PDF file, with no library needed.
// Measurements are in points (72 to an inch) from the top left of a Letter page.

const WIDTH = 612, HEIGHT = 792, EDGE = 48
const INK = '0.09 0.13 0.3', SOFT = '0.35 0.4 0.55', LINE = '0.87 0.9 0.97', BLUE = '0.11 0.25 0.75', GOLD = '1 0.95 0.81'

// Helvetica letter widths, from the space to ~, used to line numbers up on the right
const WIDTHS = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584]
const plainText = (s) => String(s).replace(/[^ -~]/g, '-')
const widthOf = (s, size) => ([...s].reduce((w, c) => w + WIDTHS[c.charCodeAt(0) - 32], 0) * size) / 1000
const n = (v) => +v.toFixed(2)

//   title, headline: text
//   facts:  rows of [label, value] pairs
//   curves: [{ points: [[0..1 across, 0..1 down]], dashed }]   the balance chart
//   head:   column names
//   rows:   [{ cells, shade, bold, newYear }]
export function makePdf({ title, headline, facts, curves, head, rows, note }) {
  const pages = []
  let page
  const text = (s, x, y, { size = 9, bold, color = INK, right } = {}) => {
    const t = plainText(s)
    page.push(`BT /${bold ? 'B' : 'R'} ${size} Tf ${color} rg ${n(right ? x - widthOf(t, size) : x)} ${n(HEIGHT - y)} Td (${t.replace(/[\\()]/g, '\\$&')}) Tj ET`)
  }
  const box = (x, y, w, h, color) => page.push(`${color} rg ${n(x)} ${n(HEIGHT - y - h)} ${n(w)} ${n(h)} re f`)

  // Column edges: the first two line up on the left, the rest on the right
  const columns = [EDGE + 4, EDGE + 76, 292, 378, 456, WIDTH - EDGE - 4]
  const row = (cells, y, style) => cells.forEach((c, i) => text(c, columns[i], y, { ...style, right: i > 1 }))
  const newPage = () => { page = []; pages.push(page) }
  const heading = (y) => { row(head, y, { bold: false, color: SOFT }); box(EDGE, y + 5, WIDTH - EDGE * 2, 0.75, SOFT); return y + 18 }

  newPage()
  text(title, EDGE, 66, { size: 22 })
  text(headline, EDGE, 88, { size: 12, color: BLUE })
  let y = 116
  facts.forEach((line) => {
    line.forEach(([label, value], i) => { text(label, EDGE + i * 104, y, { size: 8, color: SOFT }); text(value, EDGE + i * 104, y + 14, { size: 11 }) })
    y += 36
  })

  const chart = { x: EDGE, y: y + 2, w: WIDTH - EDGE * 2, h: 96 }
  box(chart.x, chart.y + chart.h, chart.w, 0.75, LINE)
  curves.forEach(({ points, dashed }) => {
    const path = points.map(([px, py], i) => `${n(chart.x + px * chart.w)} ${n(HEIGHT - chart.y - py * chart.h)} ${i ? 'l' : 'm'}`).join(' ')
    page.push(`q ${dashed ? `${SOFT} RG 1 w [4 3] 0 d` : `${BLUE} RG 1.75 w`} ${path} S Q`)
  })
  text(curves.length > 1 ? 'Balance over time. Solid: this schedule. Dashed: original.' : 'Balance over time', WIDTH - EDGE, chart.y + 8, { size: 8, color: SOFT, right: true })
  y = heading(chart.y + chart.h + 28)

  rows.forEach((r, i) => {
    if (y > HEIGHT - 60) { newPage(); y = heading(54) }
    if (r.shade) box(EDGE, y - 10.5, WIDTH - EDGE * 2, 15, GOLD)
    if (r.newYear) box(EDGE, y - 11, WIDTH - EDGE * 2, 1, BLUE)
    row(r.cells, y, { bold: r.bold })
    if (i < rows.length - 1) box(EDGE, y + 4.5, WIDTH - EDGE * 2, 0.4, LINE)
    y += 15
  })
  if (y > HEIGHT - 66) { newPage(); y = 54 }
  text(note, EDGE, y + 10, { size: 8, color: SOFT })
  pages.forEach((p, i) => { page = p; text(`Page ${i + 1} of ${pages.length}`, WIDTH - EDGE, HEIGHT - 28, { size: 8, color: SOFT, right: true }) })

  // Put the pieces together in the order the PDF format expects
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ]
  pages.forEach((p, i) => {
    const body = p.join('\n')
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${WIDTH} ${HEIGHT}] /Resources << /Font << /R 3 0 R /B 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`)
    objects.push(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`)
  })
  let file = '%PDF-1.4\n'
  const starts = objects.map((o, i) => { const at = file.length; file += `${i + 1} 0 obj\n${o}\nendobj\n`; return at })
  const table = file.length
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${starts.map((s) => `${String(s).padStart(10, '0')} 00000 n \n`).join('')}`
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF`
  return new File([file], 'loan-schedule.pdf', { type: 'application/pdf' })
}
