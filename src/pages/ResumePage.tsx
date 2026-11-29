import { useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eraser,
  FileText,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { ResumePreviewSheet } from '../components/resume/ResumePreviewSheet'
import { ResumeTemplateSelector } from '../components/resume/ResumeTemplateSelector'
import type { ResumeTemplateId } from '../components/resume/resumeTemplates'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useDemoState } from '../context/useDemoState'
import { DEFAULT_RESUME_DATA } from '../data/mockAssessments'
import type { ResumeData } from '../data/mockAssessments'
import {
  areResumeSnapshotsEqual,
  cloneResumeData,
  createEmptyResumeData,
  validateResumeData,
} from '../lib/resumeBuilder'
import type { ResumeValidationResult } from '../lib/resumeBuilder'
import { downloadResumePdf } from '../lib/resumePdf'

interface GeneratedResumeSnapshot {
  data: ResumeData
  template: ResumeTemplateId
  generatedAt: string
}

const INPUT_BASE =
  'h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500'

const ENTRY_INPUT_BASE =
  'h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500'

export function ResumePage() {
  const { resumeData, setResumeData, resumeTemplate, setResumeTemplate } = useDemoState()
  const [newSkill, setNewSkill] = useState('')
  const [newAchievement, setNewAchievement] = useState('')
  const [generatedResume, setGeneratedResume] = useState<GeneratedResumeSnapshot | null>(null)
  const [validation, setValidation] = useState<ResumeValidationResult | null>(null)

  const hasPendingEdits = useMemo(() => {
    if (!generatedResume) return false
    return !areResumeSnapshotsEqual(
      resumeData,
      resumeTemplate,
      generatedResume.data,
      generatedResume.template,
    )
  }, [generatedResume, resumeData, resumeTemplate])

  const updateDraft = (next: ResumeData) => {
    setResumeData(next)
    if (validation && !validation.valid) {
      setValidation(null)
    }
  }

  const handleGenerateResume = () => {
    const result = validateResumeData(resumeData)
    if (!result.valid) {
      setValidation(result)
      return
    }
    setValidation(null)
    setGeneratedResume({
      data: cloneResumeData(resumeData),
      template: resumeTemplate,
      generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })
  }

  const handleDownloadResume = () => {
    if (!generatedResume) return
    downloadResumePdf(generatedResume.data, generatedResume.template)
  }

  const handlePrintResume = () => {
    if (!generatedResume) return
    window.print()
  }

  const addSkill = () => {
    const trimmed = newSkill.trim()
    if (!trimmed || resumeData.skills.includes(trimmed)) return
    updateDraft({ ...resumeData, skills: [...resumeData.skills, trimmed] })
    setNewSkill('')
  }

  const removeSkill = (skill: string) => {
    updateDraft({
      ...resumeData,
      skills: resumeData.skills.filter((s) => s !== skill),
    })
  }

  const addEducation = () => {
    updateDraft({
      ...resumeData,
      education: [
        ...resumeData.education,
        {
          id: `edu-${Date.now()}`,
          school: 'University / Institute Name',
          degree: 'B.S. in Computer Science',
          period: '2022 – 2026',
          details: 'Relevant coursework, honors, or GPA.',
        },
      ],
    })
  }

  const removeEducation = (id: string) => {
    updateDraft({
      ...resumeData,
      education: resumeData.education.filter((e) => e.id !== id),
    })
  }

  const addExperience = () => {
    updateDraft({
      ...resumeData,
      experience: [
        ...resumeData.experience,
        {
          id: `exp-${Date.now()}`,
          company: 'Tech Company',
          role: 'Software Engineering Intern',
          period: 'Summer 2025',
          highlights:
            'Built backend APIs and optimized database queries; collaborated on automated tests and CI checks.',
        },
      ],
    })
  }

  const removeExperience = (id: string) => {
    updateDraft({
      ...resumeData,
      experience: resumeData.experience.filter((e) => e.id !== id),
    })
  }

  const addProject = () => {
    updateDraft({
      ...resumeData,
      projects: [
        ...resumeData.projects,
        {
          id: `proj-${Date.now()}`,
          name: 'New Engineering Project',
          tech: 'React, TypeScript, PostgreSQL',
          highlights:
            'Designed and implemented core workflow with clean architecture, caching, and responsive UI.',
        },
      ],
    })
  }

  const removeProject = (id: string) => {
    updateDraft({
      ...resumeData,
      projects: resumeData.projects.filter((p) => p.id !== id),
    })
  }

  const addCertification = () => {
    updateDraft({
      ...resumeData,
      certifications: [
        ...resumeData.certifications,
        {
          id: `cert-${Date.now()}`,
          title: 'Technical Certification Title',
          issuer: 'Issuing Organization',
          year: '2026',
        },
      ],
    })
  }

  const removeCertification = (id: string) => {
    updateDraft({
      ...resumeData,
      certifications: resumeData.certifications.filter((c) => c.id !== id),
    })
  }

  const addAchievement = () => {
    const trimmed = newAchievement.trim()
    if (!trimmed) return
    updateDraft({
      ...resumeData,
      achievements: [...resumeData.achievements, trimmed],
    })
    setNewAchievement('')
  }

  const removeAchievement = (idx: number) => {
    updateDraft({
      ...resumeData,
      achievements: resumeData.achievements.filter((_, i) => i !== idx),
    })
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="no-print">
          <SectionHeader
            eyebrow="Resume Builder"
            eyebrowColor="green"
            title="Engineering Resume Studio"
            subtitle="Complete your resume details, pick a layout template, and click Generate Resume to render an ATS-friendly document ready to download or print."
            actions={
              <>
                <Button
                  variant="outline"
                  size="md"
                  leftIcon={<Eraser className="h-4 w-4" />}
                  onClick={() => updateDraft(createEmptyResumeData())}
                >
                  Clear Form
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={() => updateDraft(cloneResumeData(DEFAULT_RESUME_DATA))}
                >
                  Reset Sample Data
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<Sparkles className="h-4 w-4" />}
                  onClick={handleGenerateResume}
                >
                  Generate Resume
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  disabled={!generatedResume}
                  leftIcon={<Download className="h-4 w-4" />}
                  onClick={handleDownloadResume}
                >
                  Download Resume
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  disabled={!generatedResume}
                  leftIcon={<Printer className="h-4 w-4" />}
                  onClick={handlePrintResume}
                >
                  Print / Save as PDF
                </Button>
              </>
            }
          />
        </div>

        <div className="no-print">
          <PhasePreviewNotice
            phaseLabel="Explicit Resume Generation"
            description="Your draft inputs save locally as you type, while the formatted resume preview only appears and updates when you explicitly click Generate Resume."
          />
        </div>

        <div className="no-print">
          <ResumeTemplateSelector
            selectedTemplate={resumeTemplate}
            onSelectTemplate={setResumeTemplate}
          />
        </div>

        {validation && !validation.valid && (
          <div
            role="alert"
            className="no-print rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-800 dark:text-rose-200"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <div className="space-y-1">
                <p className="font-bold">Complete required fields before generating your resume:</p>
                <ul className="list-disc space-y-0.5 pl-4">
                  {validation.summaryErrors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-12">
          {/* Form Column */}
          <div className="no-print space-y-5 xl:col-span-5">
            {/* Personal & Contact Details */}
            <TiltCard glow="blue" maxTilt={1} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-500" />
                  <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                    Personal &amp; Contact Details
                  </h2>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  * Required fields
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <input
                    type="text"
                    value={resumeData.fullName}
                    onChange={(e) => updateDraft({ ...resumeData, fullName: e.target.value })}
                    placeholder="Full Name *"
                    aria-invalid={Boolean(validation?.fieldErrors.fullName)}
                    className={`w-full ${INPUT_BASE} ${
                      validation?.fieldErrors.fullName
                        ? 'border-rose-500 focus:border-rose-500 dark:border-rose-500'
                        : ''
                    }`}
                  />
                  {validation?.fieldErrors.fullName && (
                    <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      {validation.fieldErrors.fullName}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <input
                    type="text"
                    value={resumeData.role}
                    onChange={(e) => updateDraft({ ...resumeData, role: e.target.value })}
                    placeholder="Target Role *"
                    aria-invalid={Boolean(validation?.fieldErrors.role)}
                    className={`w-full ${INPUT_BASE} ${
                      validation?.fieldErrors.role
                        ? 'border-rose-500 focus:border-rose-500 dark:border-rose-500'
                        : ''
                    }`}
                  />
                  {validation?.fieldErrors.role && (
                    <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      {validation.fieldErrors.role}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <input
                    type="email"
                    value={resumeData.email}
                    onChange={(e) => updateDraft({ ...resumeData, email: e.target.value })}
                    placeholder="Email *"
                    aria-invalid={Boolean(validation?.fieldErrors.email)}
                    className={`w-full ${INPUT_BASE} ${
                      validation?.fieldErrors.email
                        ? 'border-rose-500 focus:border-rose-500 dark:border-rose-500'
                        : ''
                    }`}
                  />
                  {validation?.fieldErrors.email && (
                    <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      {validation.fieldErrors.email}
                    </p>
                  )}
                </div>
                <input
                  type="text"
                  value={resumeData.phone}
                  onChange={(e) => updateDraft({ ...resumeData, phone: e.target.value })}
                  placeholder="Phone"
                  className={INPUT_BASE}
                />
                <input
                  type="text"
                  value={resumeData.location}
                  onChange={(e) => updateDraft({ ...resumeData, location: e.target.value })}
                  placeholder="Location"
                  className={INPUT_BASE}
                />
                <input
                  type="text"
                  value={resumeData.website}
                  onChange={(e) => updateDraft({ ...resumeData, website: e.target.value })}
                  placeholder="Portfolio URL"
                  className={INPUT_BASE}
                />
              </div>

              <p className="pt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                Coding Profiles
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={resumeData.github}
                  onChange={(e) => updateDraft({ ...resumeData, github: e.target.value })}
                  placeholder="GitHub"
                  className={INPUT_BASE}
                />
                <input
                  type="text"
                  value={resumeData.linkedin}
                  onChange={(e) => updateDraft({ ...resumeData, linkedin: e.target.value })}
                  placeholder="LinkedIn"
                  className={INPUT_BASE}
                />
                <input
                  type="text"
                  value={resumeData.leetcode}
                  onChange={(e) => updateDraft({ ...resumeData, leetcode: e.target.value })}
                  placeholder="LeetCode"
                  className={INPUT_BASE}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Professional Summary
                </label>
                <textarea
                  rows={3}
                  value={resumeData.summary}
                  onChange={(e) => updateDraft({ ...resumeData, summary: e.target.value })}
                  placeholder="Summarize your core engineering strengths, languages, and target impact..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                />
              </div>
            </TiltCard>

            {/* Skills */}
            <TiltCard glow="green" maxTilt={1} className="space-y-3">
              <h2 className="text-sm font-bold text-slate-950 dark:text-white">Skills</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkill()
                    }
                  }}
                  placeholder="Add skill (e.g. Kubernetes)"
                  className={`flex-1 ${INPUT_BASE}`}
                />
                <Button variant="primary" size="sm" onClick={addSkill} leftIcon={<Plus className="h-3.5 w-3.5" />}>
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {resumeData.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="cursor-pointer text-slate-500 hover:text-orange-500"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </TiltCard>

            {/* Internships / Experience */}
            <TiltCard glow="orange" maxTilt={1} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  Internships &amp; Experience
                </h2>
                <Button variant="outline" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addExperience}>
                  Add
                </Button>
              </div>
              {resumeData.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-orange-500">Role #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      className="cursor-pointer text-slate-400 hover:text-orange-500"
                      aria-label="Remove experience"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => {
                        const updated = resumeData.experience.map((x) =>
                          x.id === exp.id ? { ...x, company: e.target.value } : x,
                        )
                        updateDraft({ ...resumeData, experience: updated })
                      }}
                      placeholder="Company"
                      className={ENTRY_INPUT_BASE}
                    />
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => {
                        const updated = resumeData.experience.map((x) =>
                          x.id === exp.id ? { ...x, role: e.target.value } : x,
                        )
                        updateDraft({ ...resumeData, experience: updated })
                      }}
                      placeholder="Role"
                      className={ENTRY_INPUT_BASE}
                    />
                  </div>
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) => {
                      const updated = resumeData.experience.map((x) =>
                        x.id === exp.id ? { ...x, period: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, experience: updated })
                    }}
                    placeholder="Dates"
                    className={`w-full ${ENTRY_INPUT_BASE}`}
                  />
                  <textarea
                    rows={2}
                    value={exp.highlights}
                    onChange={(e) => {
                      const updated = resumeData.experience.map((x) =>
                        x.id === exp.id ? { ...x, highlights: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, experience: updated })
                    }}
                    placeholder="Impact & metrics..."
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                  />
                </div>
              ))}
            </TiltCard>

            {/* Projects */}
            <TiltCard glow="blue" maxTilt={1} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">Projects</h2>
                <Button variant="outline" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addProject}>
                  Add
                </Button>
              </div>
              {resumeData.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-blue-500">Project #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeProject(proj.id)}
                      className="cursor-pointer text-slate-400 hover:text-orange-500"
                      aria-label="Remove project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={proj.name}
                    onChange={(e) => {
                      const updated = resumeData.projects.map((x) =>
                        x.id === proj.id ? { ...x, name: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, projects: updated })
                    }}
                    placeholder="Project Name"
                    className={`w-full ${ENTRY_INPUT_BASE}`}
                  />
                  <input
                    type="text"
                    value={proj.tech}
                    onChange={(e) => {
                      const updated = resumeData.projects.map((x) =>
                        x.id === proj.id ? { ...x, tech: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, projects: updated })
                    }}
                    placeholder="Tech Stack"
                    className={`w-full ${ENTRY_INPUT_BASE}`}
                  />
                  <textarea
                    rows={2}
                    value={proj.highlights}
                    onChange={(e) => {
                      const updated = resumeData.projects.map((x) =>
                        x.id === proj.id ? { ...x, highlights: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, projects: updated })
                    }}
                    placeholder="Key engineering details..."
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                  />
                </div>
              ))}
            </TiltCard>

            {/* Education */}
            <TiltCard glow="green" maxTilt={1} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">Education</h2>
                <Button variant="outline" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addEducation}>
                  Add
                </Button>
              </div>
              {resumeData.education.map((edu) => (
                <div
                  key={edu.id}
                  className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-500">Education Entry</span>
                    <button
                      type="button"
                      onClick={() => removeEducation(edu.id)}
                      className="cursor-pointer text-slate-400 hover:text-orange-500"
                      aria-label="Remove education"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) => {
                      const updated = resumeData.education.map((x) =>
                        x.id === edu.id ? { ...x, school: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, education: updated })
                    }}
                    placeholder="Institution"
                    className={`w-full ${ENTRY_INPUT_BASE}`}
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => {
                        const updated = resumeData.education.map((x) =>
                          x.id === edu.id ? { ...x, degree: e.target.value } : x,
                        )
                        updateDraft({ ...resumeData, education: updated })
                      }}
                      placeholder="Degree"
                      className={ENTRY_INPUT_BASE}
                    />
                    <input
                      type="text"
                      value={edu.period}
                      onChange={(e) => {
                        const updated = resumeData.education.map((x) =>
                          x.id === edu.id ? { ...x, period: e.target.value } : x,
                        )
                        updateDraft({ ...resumeData, education: updated })
                      }}
                      placeholder="Period"
                      className={ENTRY_INPUT_BASE}
                    />
                  </div>
                  <input
                    type="text"
                    value={edu.details}
                    onChange={(e) => {
                      const updated = resumeData.education.map((x) =>
                        x.id === edu.id ? { ...x, details: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, education: updated })
                    }}
                    placeholder="GPA / Coursework"
                    className={`w-full ${ENTRY_INPUT_BASE}`}
                  />
                </div>
              ))}
            </TiltCard>

            {/* Certifications & Achievements */}
            <TiltCard glow="orange" maxTilt={1} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  Certifications &amp; Achievements
                </h2>
                <Button variant="outline" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addCertification}>
                  Add Cert
                </Button>
              </div>
              {resumeData.certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-12 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <input
                    type="text"
                    value={cert.title}
                    onChange={(e) => {
                      const updated = resumeData.certifications.map((x) =>
                        x.id === cert.id ? { ...x, title: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, certifications: updated })
                    }}
                    placeholder="Certification"
                    className={`${ENTRY_INPUT_BASE} sm:col-span-5`}
                  />
                  <input
                    type="text"
                    value={cert.issuer}
                    onChange={(e) => {
                      const updated = resumeData.certifications.map((x) =>
                        x.id === cert.id ? { ...x, issuer: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, certifications: updated })
                    }}
                    placeholder="Issuer"
                    className={`${ENTRY_INPUT_BASE} sm:col-span-4`}
                  />
                  <input
                    type="text"
                    value={cert.year}
                    onChange={(e) => {
                      const updated = resumeData.certifications.map((x) =>
                        x.id === cert.id ? { ...x, year: e.target.value } : x,
                      )
                      updateDraft({ ...resumeData, certifications: updated })
                    }}
                    placeholder="Year"
                    className={`${ENTRY_INPUT_BASE} sm:col-span-2`}
                  />
                  <button
                    type="button"
                    onClick={() => removeCertification(cert.id)}
                    className="flex cursor-pointer items-center justify-center text-slate-400 hover:text-orange-500"
                    aria-label="Remove certification"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newAchievement}
                  onChange={(e) => setNewAchievement(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addAchievement()
                    }
                  }}
                  placeholder="Add achievement..."
                  className={`flex-1 ${INPUT_BASE}`}
                />
                <Button variant="accent" size="sm" onClick={addAchievement}>
                  Add
                </Button>
              </div>
              <ul className="space-y-1.5">
                {resumeData.achievements.map((ach, idx) => (
                  <li
                    key={`${ach}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-200"
                  >
                    <span>{ach}</span>
                    <button
                      type="button"
                      onClick={() => removeAchievement(idx)}
                      className="cursor-pointer text-slate-400 hover:text-orange-500"
                      aria-label="Remove achievement"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </TiltCard>

            {/* Bottom Form Generate Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d121a]">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {generatedResume
                  ? hasPendingEdits
                    ? 'You have unsaved preview edits. Regenerate to update the document.'
                    : 'Generated resume matches your current form inputs.'
                  : 'Ready? Generate your ATS-friendly resume when your details are complete.'}
              </p>
              <Button
                variant="primary"
                size="md"
                leftIcon={<Sparkles className="h-4 w-4" />}
                onClick={handleGenerateResume}
              >
                Generate Resume
              </Button>
            </div>
          </div>

          {/* Explicit Generated Preview Column */}
          <div className="space-y-4 xl:col-span-7">
            {generatedResume ? (
              <>
                <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 dark:border-slate-800/90 dark:bg-[#0d121a]">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge color={hasPendingEdits ? 'orange' : 'green'} dot>
                      {hasPendingEdits
                        ? 'Edits Pending — Click Generate Resume to Refresh'
                        : `Generated at ${generatedResume.generatedAt}`}
                    </Badge>
                    {!hasPendingEdits && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Up to date
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {hasPendingEdits && (
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                        onClick={handleGenerateResume}
                      >
                        Regenerate Resume
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Download className="h-3.5 w-3.5" />}
                      onClick={handleDownloadResume}
                    >
                      Download Resume
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Printer className="h-3.5 w-3.5" />}
                      onClick={handlePrintResume}
                    >
                      Print / Save as PDF
                    </Button>
                  </div>
                </div>

                <ResumePreviewSheet
                  data={generatedResume.data}
                  template={generatedResume.template}
                />
              </>
            ) : (
              <div className="no-print flex min-h-[460px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/80 p-8 text-center dark:border-slate-800 dark:bg-[#0d121a]/80">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-500">
                  <FileText className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-950 dark:text-white">
                  No Resume Generated Yet
                </h3>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Fill out your details on the left and select a template above. Your resume will not
                  appear or update automatically while typing—click{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Generate Resume
                  </span>{' '}
                  to render your ATS-friendly document for preview, download, and PDF printing.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                  <Button
                    variant="primary"
                    size="md"
                    leftIcon={<Sparkles className="h-4 w-4" />}
                    onClick={handleGenerateResume}
                  >
                    Generate Resume
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
