import type { ReactNode } from 'react'
import { Badge } from '../ui/Badge'
import type { ResumeData } from '../../data/mockAssessments'
import { getResumeTemplateMeta } from './resumeTemplates'
import type { ResumeTemplateId } from './resumeTemplates'

type ResumeSectionKey =
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'certifications'

interface TemplateTheme {
  sheetClass: string
  headerWrapClass: string
  nameClass: string
  roleClass: string
  contactWrapClass: string
  profilesWrapClass: string
  sectionClass: string
  sectionTitleClass: string
  skillsMode: 'dots' | 'pills' | 'mono-tags' | 'commas'
  entryClass: string
  accentSubTextClass: string
  techLabelClass: string
  sectionOrder: ResumeSectionKey[]
}

const TEMPLATE_THEMES: Record<ResumeTemplateId, TemplateTheme> = {
  classic: {
    sheetClass: 'rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-8',
    headerWrapClass: 'border-b-2 border-slate-900 pb-4',
    nameClass: 'text-2xl font-extrabold tracking-tight text-slate-950',
    roleClass: 'mt-0.5 text-sm font-bold text-blue-800',
    contactWrapClass: 'mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-700',
    profilesWrapClass: 'mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-700',
    sectionClass: 'mt-4',
    sectionTitleClass:
      'border-b border-slate-300 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-900',
    skillsMode: 'dots',
    entryClass: 'resume-entry',
    accentSubTextClass: 'text-blue-800',
    techLabelClass: 'font-mono text-[11px] text-slate-600',
    sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
  },
  modern: {
    sheetClass:
      'overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl',
    headerWrapClass: 'border-b border-slate-200 bg-slate-50/90 px-6 py-5 sm:px-8',
    nameClass: 'text-2xl font-extrabold tracking-tight text-slate-950',
    roleClass: 'mt-0.5 text-sm font-bold text-emerald-700',
    contactWrapClass:
      'mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-slate-600',
    profilesWrapClass:
      'mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-700',
    sectionClass: 'mt-5',
    sectionTitleClass:
      'inline-flex items-center gap-2 border-b-2 border-emerald-500/40 pb-1 text-xs font-extrabold uppercase tracking-widest text-slate-900',
    skillsMode: 'pills',
    entryClass: 'resume-entry border-l-2 border-emerald-500/35 pl-3',
    accentSubTextClass: 'text-emerald-700',
    techLabelClass:
      'rounded bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700',
    sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
  },
  developer: {
    sheetClass:
      'rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-8',
    headerWrapClass: 'border-b-2 border-slate-800 pb-4',
    nameClass: 'text-2xl font-extrabold tracking-tight text-slate-950',
    roleClass: 'mt-0.5 font-mono text-xs font-bold uppercase tracking-wider text-orange-700',
    contactWrapClass: 'mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600',
    profilesWrapClass:
      'mt-2 flex flex-wrap gap-2 font-mono text-[11px] font-semibold text-slate-800',
    sectionClass: 'mt-4',
    sectionTitleClass:
      'border-b border-slate-200 pb-1 font-mono text-xs font-bold uppercase tracking-wider text-slate-900',
    skillsMode: 'mono-tags',
    entryClass: 'resume-entry',
    accentSubTextClass: 'text-orange-700',
    techLabelClass:
      'rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-700',
    sectionOrder: ['summary', 'skills', 'projects', 'experience', 'education', 'certifications'],
  },
  minimal: {
    sheetClass: 'rounded-2xl border border-slate-200 bg-white p-7 text-slate-900 shadow-xl sm:p-10',
    headerWrapClass: 'border-b border-slate-200 pb-4',
    nameClass: 'text-2xl font-semibold tracking-tight text-slate-950',
    roleClass: 'mt-0.5 text-sm font-medium text-slate-600',
    contactWrapClass: 'mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500',
    profilesWrapClass: 'mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500',
    sectionClass: 'mt-5',
    sectionTitleClass:
      'border-b border-slate-100 pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500',
    skillsMode: 'commas',
    entryClass: 'resume-entry',
    accentSubTextClass: 'text-slate-700',
    techLabelClass: 'text-[11px] text-slate-500',
    sectionOrder: ['summary', 'experience', 'projects', 'skills', 'education', 'certifications'],
  },
}

interface ResumePreviewSheetProps {
  data: ResumeData
  template: ResumeTemplateId
}

export function ResumePreviewSheet({ data, template }: ResumePreviewSheetProps) {
  const theme = TEMPLATE_THEMES[template]
  const meta = getResumeTemplateMeta(template)

  const contactItems = [data.email, data.phone, data.location, data.website].filter(Boolean)
  const profileItems =
    template === 'developer'
      ? [
          data.github ? `GitHub: ${data.github}` : '',
          data.leetcode ? `LeetCode: ${data.leetcode}` : '',
          data.linkedin ? `LinkedIn: ${data.linkedin}` : '',
        ].filter(Boolean)
      : [
          data.github ? `GitHub: ${data.github}` : '',
          data.linkedin ? `LinkedIn: ${data.linkedin}` : '',
          data.leetcode ? `LeetCode: ${data.leetcode}` : '',
        ].filter(Boolean)

  const renderSkills = () => {
    if (data.skills.length === 0) return null
    if (theme.skillsMode === 'dots') {
      return <p className="mt-2 text-xs leading-relaxed text-slate-800">{data.skills.join(' · ')}</p>
    }
    if (theme.skillsMode === 'commas') {
      return <p className="mt-2 text-xs leading-relaxed text-slate-700">{data.skills.join(', ')}</p>
    }
    const chipClass =
      theme.skillsMode === 'mono-tags'
        ? 'rounded border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-800'
        : 'rounded-full border border-emerald-500/25 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800'

    return (
      <div className="mt-2 flex flex-wrap gap-1.5">
        {data.skills.map((skill) => (
          <span key={skill} className={chipClass}>
            {skill}
          </span>
        ))}
      </div>
    )
  }

  const sectionRenderers: Record<ResumeSectionKey, () => ReactNode> = {
    summary: () =>
      data.summary ? (
        <section key="summary" className={theme.sectionClass}>
          <h3 className={theme.sectionTitleClass}>Professional Summary</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-700">{data.summary}</p>
        </section>
      ) : null,

    skills: () =>
      data.skills.length > 0 ? (
        <section key="skills" className={theme.sectionClass}>
          <h3 className={theme.sectionTitleClass}>Technical Skills</h3>
          {renderSkills()}
        </section>
      ) : null,

    experience: () =>
      data.experience.length > 0 ? (
        <section key="experience" className={theme.sectionClass}>
          <h3 className={theme.sectionTitleClass}>Experience &amp; Internships</h3>
          <div className="mt-2.5 space-y-3">
            {data.experience.map((exp) => (
              <div key={exp.id} className={theme.entryClass}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-bold text-slate-950">
                    {exp.role} — <span className={theme.accentSubTextClass}>{exp.company}</span>
                  </p>
                  <span className="font-mono text-[11px] text-slate-500">{exp.period}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{exp.highlights}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null,

    projects: () =>
      data.projects.length > 0 ? (
        <section key="projects" className={theme.sectionClass}>
          <h3 className={theme.sectionTitleClass}>Engineering Projects</h3>
          <div className="mt-2.5 space-y-3">
            {data.projects.map((proj) => (
              <div key={proj.id} className={theme.entryClass}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-bold text-slate-950">{proj.name}</p>
                  {proj.tech && <span className={theme.techLabelClass}>{proj.tech}</span>}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{proj.highlights}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null,

    education: () =>
      data.education.length > 0 ? (
        <section key="education" className={theme.sectionClass}>
          <h3 className={theme.sectionTitleClass}>Education</h3>
          <div className="mt-2.5 space-y-2">
            {data.education.map((edu) => (
              <div key={edu.id} className={theme.entryClass}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-bold text-slate-950">
                    {edu.school} — {edu.degree}
                  </p>
                  <span className="font-mono text-[11px] text-slate-500">{edu.period}</span>
                </div>
                {edu.details && <p className="mt-0.5 text-xs text-slate-700">{edu.details}</p>}
              </div>
            ))}
          </div>
        </section>
      ) : null,

    certifications: () =>
      data.certifications.length > 0 || data.achievements.length > 0 ? (
        <section key="certifications" className={theme.sectionClass}>
          <h3 className={theme.sectionTitleClass}>Certifications &amp; Achievements</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {data.certifications.map((cert) => (
              <li key={cert.id}>
                <span className="font-semibold text-slate-900">{cert.title}</span> — {cert.issuer} (
                {cert.year})
              </li>
            ))}
            {data.achievements.map((ach, idx) => (
              <li key={`${ach}-${idx}`}>{ach}</li>
            ))}
          </ul>
        </section>
      ) : null,
  }

  const bodyPaddingClass = template === 'modern' ? 'px-6 pb-6 sm:px-8 sm:pb-8' : ''

  return (
    <div
      data-resume-template={template}
      className={`print-only-sheet print-flow ${theme.sheetClass}`}
    >
      {template === 'modern' && (
        <div className="h-2 w-full bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-500" />
      )}

      <header className={theme.headerWrapClass}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className={theme.nameClass}>{data.fullName || 'Your Name'}</h2>
            <p className={theme.roleClass}>{data.role}</p>
          </div>
          <div className="no-print flex items-center gap-1.5">
            <Badge color={meta.accent}>{meta.name} Template</Badge>
            {meta.atsRecommended && <Badge color="green">ATS Friendly</Badge>}
          </div>
        </div>

        {contactItems.length > 0 && (
          <div className={theme.contactWrapClass}>
            {contactItems.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        )}

        {profileItems.length > 0 && (
          <div className={theme.profilesWrapClass}>
            {profileItems.map((item) => (
              <span
                key={item}
                className={
                  template === 'developer'
                    ? 'rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-800'
                    : undefined
                }
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className={bodyPaddingClass}>{theme.sectionOrder.map((key) => sectionRenderers[key]())}</div>
    </div>
  )
}
