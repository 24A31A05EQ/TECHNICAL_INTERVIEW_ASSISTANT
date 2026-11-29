import type { ResumeTemplateId } from '../components/resume/resumeTemplates'
import type { ResumeData } from '../data/mockAssessments'

const PAGE_WIDTH = 595
const PAGE_HEIGHT = 842
const MARGIN_X = 46
const TOP_Y = 796
const BOTTOM_Y = 48
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2

function sanitizeAscii(input: string): string {
  return input
    .replace(/[–—]/g, '-')
    .replace(/[·•]/g, '*')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function escapePdfText(input: string): string {
  const clean = sanitizeAscii(input)
  return clean.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function wrapLines(text: string, maxChars: number): string[] {
  const clean = sanitizeAscii(text)
  if (!clean) return []
  const words = clean.split(' ')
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

function getSectionOrder(
  template: ResumeTemplateId,
): Array<'summary' | 'skills' | 'experience' | 'projects' | 'education' | 'certifications'> {
  if (template === 'developer') {
    return ['summary', 'skills', 'projects', 'experience', 'education', 'certifications']
  }
  if (template === 'minimal') {
    return ['summary', 'experience', 'projects', 'skills', 'education', 'certifications']
  }
  return ['summary', 'skills', 'experience', 'projects', 'education', 'certifications']
}

function getAccentRgb(template: ResumeTemplateId): [number, number, number] {
  if (template === 'modern') return [0.02, 0.59, 0.41]
  if (template === 'developer') return [0.76, 0.25, 0.05]
  if (template === 'minimal') return [0.28, 0.33, 0.41]
  return [0.11, 0.31, 0.85]
}

/**
 * Generates an ATS-readable Portrait A4 PDF (PDF 1.4) directly from the finalized resume snapshot.
 */
export function buildResumePdfBlob(data: ResumeData, template: ResumeTemplateId): Blob {
  const pages: string[][] = [[]]
  let currentPage = pages[0]
  let y = TOP_Y

  const [accR, accG, accB] = getAccentRgb(template)

  const ensureSpace = (needed: number) => {
    if (y - needed < BOTTOM_Y) {
      currentPage = []
      pages.push(currentPage)
      y = TOP_Y
    }
  }

  const drawText = (
    font: 'F1' | 'F2',
    size: number,
    r: number,
    g: number,
    b: number,
    x: number,
    posY: number,
    text: string,
  ) => {
    const safe = escapePdfText(text)
    if (!safe) return
    currentPage.push(
      `BT /${font} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${x} ${posY} Tm (${safe}) Tj ET`,
    )
  }

  const drawRule = (posY: number, thickness = 0.75, r = 0.82, g = 0.85, b = 0.9) => {
    currentPage.push(
      `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG ${thickness} w ${MARGIN_X} ${posY} m ${PAGE_WIDTH - MARGIN_X} ${posY} l S`,
    )
  }

  const drawParagraph = (
    text: string,
    opts?: { font?: 'F1' | 'F2'; size?: number; indent?: number; color?: [number, number, number] },
  ) => {
    const font = opts?.font ?? 'F1'
    const size = opts?.size ?? 9.5
    const indent = opts?.indent ?? 0
    const [r, g, b] = opts?.color ?? [0.2, 0.25, 0.33]
    const maxChars = Math.max(40, Math.floor((CONTENT_WIDTH - indent) / (size * 0.5)))
    const lines = wrapLines(text, maxChars)
    for (const line of lines) {
      ensureSpace(14)
      drawText(font, size, r, g, b, MARGIN_X + indent, y, line)
      y -= 13
    }
  }

  const drawSectionHeading = (title: string) => {
    ensureSpace(30)
    y -= 6
    drawText('F2', 10, 0.06, 0.09, 0.16, MARGIN_X, y, title.toUpperCase())
    y -= 4
    drawRule(y, template === 'classic' ? 1 : 0.75, accR, accG, accB)
    y -= 14
  }

  // Header
  drawText('F2', 20, 0.04, 0.06, 0.1, MARGIN_X, y, data.fullName || 'Candidate Resume')
  y -= 16
  if (data.role.trim()) {
    drawText('F2', 11, accR, accG, accB, MARGIN_X, y, data.role)
    y -= 14
  }

  const contactLine = [data.email, data.phone, data.location, data.website]
    .map((v) => v.trim())
    .filter(Boolean)
    .join('  |  ')
  if (contactLine) {
    drawParagraph(contactLine, { size: 9, color: [0.3, 0.35, 0.42] })
  }

  const profileLine = [
    data.github.trim() ? `GitHub: ${data.github.trim()}` : '',
    data.linkedin.trim() ? `LinkedIn: ${data.linkedin.trim()}` : '',
    data.leetcode.trim() ? `LeetCode: ${data.leetcode.trim()}` : '',
  ]
    .filter(Boolean)
    .join('  |  ')
  if (profileLine) {
    drawParagraph(profileLine, { size: 9, color: [0.25, 0.3, 0.38] })
  }

  y -= 2
  drawRule(y, 1.4, 0.1, 0.14, 0.2)
  y -= 12

  // Ordered sections
  for (const key of getSectionOrder(template)) {
    if (key === 'summary' && data.summary.trim()) {
      drawSectionHeading('Professional Summary')
      drawParagraph(data.summary)
    } else if (key === 'skills' && data.skills.length > 0) {
      drawSectionHeading('Technical Skills')
      drawParagraph(data.skills.join('  *  '))
    } else if (key === 'experience' && data.experience.length > 0) {
      drawSectionHeading('Experience & Internships')
      for (const exp of data.experience) {
        ensureSpace(28)
        drawText('F2', 10, 0.06, 0.09, 0.16, MARGIN_X, y, `${exp.role} - ${exp.company}`)
        if (exp.period.trim()) {
          const periodX = Math.max(MARGIN_X + 260, PAGE_WIDTH - MARGIN_X - exp.period.trim().length * 5.2)
          drawText('F1', 8.5, 0.39, 0.45, 0.54, periodX, y, exp.period)
        }
        y -= 13
        if (exp.highlights.trim()) {
          drawParagraph(exp.highlights, { indent: 8 })
        }
        y -= 3
      }
    } else if (key === 'projects' && data.projects.length > 0) {
      drawSectionHeading('Engineering Projects')
      for (const proj of data.projects) {
        ensureSpace(28)
        const titleLine = proj.tech.trim() ? `${proj.name}  [${proj.tech.trim()}]` : proj.name
        drawParagraph(titleLine, { font: 'F2', size: 10, color: [0.06, 0.09, 0.16] })
        if (proj.highlights.trim()) {
          drawParagraph(proj.highlights, { indent: 8 })
        }
        y -= 3
      }
    } else if (key === 'education' && data.education.length > 0) {
      drawSectionHeading('Education')
      for (const edu of data.education) {
        ensureSpace(24)
        drawParagraph(`${edu.school} - ${edu.degree} (${edu.period})`, {
          font: 'F2',
          size: 9.5,
          color: [0.06, 0.09, 0.16],
        })
        if (edu.details.trim()) {
          drawParagraph(edu.details, { indent: 8 })
        }
        y -= 2
      }
    } else if (
      key === 'certifications' &&
      (data.certifications.length > 0 || data.achievements.length > 0)
    ) {
      drawSectionHeading('Certifications & Achievements')
      for (const cert of data.certifications) {
        drawParagraph(`* ${cert.title} - ${cert.issuer} (${cert.year})`, { indent: 6 })
      }
      for (const ach of data.achievements) {
        drawParagraph(`* ${ach}`, { indent: 6 })
      }
    }
  }

  // Assemble PDF 1.4 objects cleanly across 1 or more pages
  const objects: string[] = []
  const fontRegularId = 3
  const fontBoldId = 4
  const firstPageId = 5
  const pageIds: number[] = []

  pages.forEach((_, idx) => {
    pageIds.push(firstPageId + idx * 2)
  })

  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>\nendobj\n`,
  )
  objects.push(`${fontRegularId} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`)
  objects.push(`${fontBoldId} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`)

  pages.forEach((cmds, idx) => {
    const pageId = firstPageId + idx * 2
    const contentId = pageId + 1
    const stream = cmds.join('\n')
    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`,
    )
    objects.push(
      `${contentId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    )
  })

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

export function downloadResumePdf(data: ResumeData, template: ResumeTemplateId): void {
  const blob = buildResumePdfBlob(data, template)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const slug =
    sanitizeAscii(data.fullName || 'resume')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'candidate'
  link.href = url
  link.download = `prepforge-resume-${slug}-${template}.pdf`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
