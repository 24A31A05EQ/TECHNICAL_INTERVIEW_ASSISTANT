import type { ResumeTemplateId } from '../components/resume/resumeTemplates'
import type { ResumeData } from '../data/mockAssessments'

export type ResumeRequiredField = 'fullName' | 'role' | 'email' | 'content'

export interface ResumeValidationResult {
  valid: boolean
  fieldErrors: Partial<Record<ResumeRequiredField, string>>
  summaryErrors: string[]
}

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function createEmptyResumeData(): ResumeData {
  return {
    fullName: '',
    role: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    github: '',
    linkedin: '',
    leetcode: '',
    summary: '',
    skills: [],
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    achievements: [],
  }
}

export function cloneResumeData(data: ResumeData): ResumeData {
  return {
    ...data,
    skills: [...data.skills],
    achievements: [...data.achievements],
    education: data.education.map((item) => ({ ...item })),
    experience: data.experience.map((item) => ({ ...item })),
    projects: data.projects.map((item) => ({ ...item })),
    certifications: data.certifications.map((item) => ({ ...item })),
  }
}

export function validateResumeData(data: ResumeData): ResumeValidationResult {
  const fieldErrors: Partial<Record<ResumeRequiredField, string>> = {}
  const summaryErrors: string[] = []

  const fullName = data.fullName.trim()
  const role = data.role.trim()
  const email = data.email.trim()

  if (!fullName) {
    const msg = 'Full Name is required to generate your resume.'
    fieldErrors.fullName = msg
    summaryErrors.push(msg)
  }

  if (!role) {
    const msg = 'Target Role is required to generate your resume.'
    fieldErrors.role = msg
    summaryErrors.push(msg)
  }

  if (!email) {
    const msg = 'Email address is required so recruiters can contact you.'
    fieldErrors.email = msg
    summaryErrors.push(msg)
  } else if (!BASIC_EMAIL_REGEX.test(email)) {
    const msg = 'Enter a valid email address (for example, name@example.com).'
    fieldErrors.email = msg
    summaryErrors.push(msg)
  }

  const hasSummary = data.summary.trim().length > 0
  const hasSkills = data.skills.some((s) => s.trim().length > 0)
  const hasExperience = data.experience.some(
    (e) => e.company.trim().length > 0 || e.role.trim().length > 0 || e.highlights.trim().length > 0,
  )
  const hasProjects = data.projects.some(
    (p) => p.name.trim().length > 0 || p.highlights.trim().length > 0,
  )
  const hasEducation = data.education.some(
    (ed) => ed.school.trim().length > 0 || ed.degree.trim().length > 0,
  )

  if (!hasSummary && !hasSkills && !hasExperience && !hasProjects && !hasEducation) {
    const msg =
      'Add at least one substantive section (Professional Summary, Skills, Experience, Projects, or Education) before generating.'
    fieldErrors.content = msg
    summaryErrors.push(msg)
  }

  return {
    valid: summaryErrors.length === 0,
    fieldErrors,
    summaryErrors,
  }
}

export function areResumeSnapshotsEqual(
  aData: ResumeData,
  aTemplate: ResumeTemplateId,
  bData: ResumeData,
  bTemplate: ResumeTemplateId,
): boolean {
  if (aTemplate !== bTemplate) return false
  return JSON.stringify(aData) === JSON.stringify(bData)
}
