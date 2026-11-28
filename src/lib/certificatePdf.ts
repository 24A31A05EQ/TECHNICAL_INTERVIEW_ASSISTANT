export interface CertificatePdfInput {
  recipientName: string
  certificateTitle: string
  categoryLabel: string
  scoreSummary: string
  completionDate: string
  certificateId: string
  projectDetails: string
}

function escapePdfText(input: string): string {
  // Strip non-ASCII characters cleanly to WinAnsi/ASCII safe text and escape PDF parens/backslashes
  const ascii = input.replace(/[^\x20-\x7E]/g, '-')
  return ascii.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    if (!current) {
      current = word
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

/**
 * Builds a valid single-page landscape A4 PDF document (PDF 1.4) using built-in Helvetica fonts.
 */
export function buildCertificatePdfBlob(input: CertificatePdfInput): Blob {
  // Landscape A4 in points: 842 x 595
  const width = 842
  const height = 595

  const cmds: string[] = []

  // White background & dark outer border + emerald/blue inner accents
  cmds.push('1 1 1 rg 0 0 842 595 re f')
  cmds.push('0.039 0.055 0.090 RG 3 w 28 28 786 539 re S')
  cmds.push('0.063 0.725 0.506 RG 1.5 w 38 38 766 519 re S')

  // Top header dark banner
  cmds.push('0.039 0.055 0.090 rg 38 475 766 82 re f')
  // Accent tri-color stripe (emerald, blue, orange)
  cmds.push('0.063 0.725 0.506 rg 38 471 255 4 re f')
  cmds.push('0.231 0.510 0.965 rg 293 471 256 4 re f')
  cmds.push('0.976 0.451 0.086 rg 549 471 255 4 re f')

  const drawText = (
    font: 'F1' | 'F2',
    size: number,
    r: number,
    g: number,
    b: number,
    x: number,
    y: number,
    text: string,
  ) => {
    cmds.push(
      `BT /${font} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`,
    )
  }

  // Header text
  drawText('F2', 16, 0.063, 0.725, 0.506, 62, 520, 'PREPFORGE AI')
  drawText('F1', 10, 0.796, 0.835, 0.882, 62, 500, 'Technical Interview Preparation Assistant')
  drawText('F2', 10, 0.976, 0.451, 0.086, 540, 512, 'PLATFORM ASSESSMENT CERTIFICATE')

  // Certificate body
  drawText('F1', 11, 0.392, 0.455, 0.545, 62, 425, 'CERTIFICATE OF ACHIEVEMENT')
  drawText('F2', 26, 0.039, 0.055, 0.090, 62, 390, input.certificateTitle)

  drawText('F1', 12, 0.278, 0.333, 0.412, 62, 348, 'This platform certificate is proudly presented to')
  drawText('F2', 24, 0.145, 0.388, 0.922, 62, 314, input.recipientName)

  // Horizontal divider under name
  cmds.push('0.886 0.910 0.941 RG 1 w 62 298 718 0 re S')

  const detailLines = wrapText(input.projectDetails, 92)
  let detailY = 272
  for (const line of detailLines.slice(0, 3)) {
    drawText('F1', 11, 0.200, 0.255, 0.333, 62, detailY, line)
    detailY -= 17
  }

  // Metadata cards row
  cmds.push('0.973 0.980 0.988 rg 62 128 718 78 re f')
  cmds.push('0.886 0.910 0.941 RG 1 w 62 128 718 78 re S')

  drawText('F2', 9, 0.392, 0.455, 0.545, 80, 184, 'DOMAIN / TRACK')
  drawText('F2', 12, 0.039, 0.055, 0.090, 80, 162, input.categoryLabel)

  drawText('F2', 9, 0.392, 0.455, 0.545, 290, 184, 'VERIFIED RESULT')
  drawText('F2', 12, 0.063, 0.725, 0.506, 290, 162, input.scoreSummary)

  drawText('F2', 9, 0.392, 0.455, 0.545, 495, 184, 'COMPLETION DATE')
  drawText('F2', 12, 0.039, 0.055, 0.090, 495, 162, input.completionDate)

  drawText('F2', 9, 0.392, 0.455, 0.545, 640, 184, 'CERTIFICATE ID')
  drawText('F2', 11, 0.145, 0.388, 0.922, 640, 162, input.certificateId)

  // Footer
  drawText(
    'F1',
    9,
    0.392,
    0.455,
    0.545,
    62,
    82,
    'Issued by PrepForge AI (Technical Interview Preparation Assistant) from recorded platform progress.',
  )
  drawText(
    'F1',
    9,
    0.392,
    0.455,
    0.545,
    62,
    66,
    'This is a platform-issued assessment certificate and does not represent external academic accreditation.',
  )

  const streamContent = cmds.join('\n')
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = [0]
  for (const obj of objects) {
    offsets.push(pdf.length)
    pdf += obj
  }

  const xrefOffset = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n`
  pdf += '0000000000 65535 f \n'
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`

  return new Blob([pdf], { type: 'application/pdf' })
}

export function downloadCertificatePdf(input: CertificatePdfInput): void {
  const blob = buildCertificatePdfBlob(input)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const safeName = input.certificateTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  link.href = url
  link.download = `prepforge-${safeName}-${input.certificateId}.pdf`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
