import { useState } from 'react'
import { FileText, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useDemoState } from '../context/useDemoState'
import { DEFAULT_RESUME_DATA } from '../data/mockAssessments'

export function ResumePage() {
  const { resumeData, setResumeData } = useDemoState()
  const [newSkill, setNewSkill] = useState('')
  const [newAchievement, setNewAchievement] = useState('')

  const addSkill = () => {
    const trimmed = newSkill.trim()
    if (!trimmed || resumeData.skills.includes(trimmed)) return
    setResumeData({ ...resumeData, skills: [...resumeData.skills, trimmed] })
    setNewSkill('')
  }

  const removeSkill = (skill: string) => {
    setResumeData({
      ...resumeData,
      skills: resumeData.skills.filter((s) => s !== skill),
    })
  }

  const addEducation = () => {
    setResumeData({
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
    setResumeData({
      ...resumeData,
      education: resumeData.education.filter((e) => e.id !== id),
    })
  }

  const addExperience = () => {
    setResumeData({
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
    setResumeData({
      ...resumeData,
      experience: resumeData.experience.filter((e) => e.id !== id),
    })
  }

  const addProject = () => {
    setResumeData({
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
    setResumeData({
      ...resumeData,
      projects: resumeData.projects.filter((p) => p.id !== id),
    })
  }

  const addCertification = () => {
    setResumeData({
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
    setResumeData({
      ...resumeData,
      certifications: resumeData.certifications.filter((c) => c.id !== id),
    })
  }

  const addAchievement = () => {
    const trimmed = newAchievement.trim()
    if (!trimmed) return
    setResumeData({
      ...resumeData,
      achievements: [...resumeData.achievements, trimmed],
    })
    setNewAchievement('')
  }

  const removeAchievement = (idx: number) => {
    setResumeData({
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
            title="Interactive Engineering Resume Studio"
            subtitle="Customize personal details, coding profiles, experience, projects, education, certifications, and achievements with live print/PDF export."
            actions={
              <>
                <Button
                  variant="outline"
                  size="md"
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={() => setResumeData(DEFAULT_RESUME_DATA)}
                >
                  Reset Template
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<Printer className="h-4 w-4" />}
                  onClick={() => window.print()}
                >
                  Print / Save PDF
                </Button>
              </>
            }
          />
        </div>

        <div className="no-print">
          <PhasePreviewNotice
            phaseLabel="Local Resume Persistence & Print Export"
            description="Changes save automatically in browser storage. Use Print / Save PDF to export only the formatted resume sheet via your browser print dialog."
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-12">
          {/* Form Column */}
          <div className="no-print space-y-5 xl:col-span-5">
            {/* Personal & Contact Details */}
            <TiltCard glow="blue" maxTilt={1} className="space-y-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-500" />
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  Personal & Contact Details
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={resumeData.fullName}
                  onChange={(e) => setResumeData({ ...resumeData, fullName: e.target.value })}
                  placeholder="Full Name"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
                <input
                  type="text"
                  value={resumeData.role}
                  onChange={(e) => setResumeData({ ...resumeData, role: e.target.value })}
                  placeholder="Target Role"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
                <input
                  type="email"
                  value={resumeData.email}
                  onChange={(e) => setResumeData({ ...resumeData, email: e.target.value })}
                  placeholder="Email"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
                <input
                  type="text"
                  value={resumeData.phone}
                  onChange={(e) => setResumeData({ ...resumeData, phone: e.target.value })}
                  placeholder="Phone"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
                <input
                  type="text"
                  value={resumeData.location}
                  onChange={(e) => setResumeData({ ...resumeData, location: e.target.value })}
                  placeholder="Location"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
                <input
                  type="text"
                  value={resumeData.website}
                  onChange={(e) => setResumeData({ ...resumeData, website: e.target.value })}
                  placeholder="Portfolio URL"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
              </div>

              <p className="pt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                Coding Profiles
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={resumeData.github}
                  onChange={(e) => setResumeData({ ...resumeData, github: e.target.value })}
                  placeholder="GitHub"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
                <input
                  type="text"
                  value={resumeData.linkedin}
                  onChange={(e) => setResumeData({ ...resumeData, linkedin: e.target.value })}
                  placeholder="LinkedIn"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
                <input
                  type="text"
                  value={resumeData.leetcode}
                  onChange={(e) => setResumeData({ ...resumeData, leetcode: e.target.value })}
                  placeholder="LeetCode"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Professional Summary
                </label>
                <textarea
                  rows={3}
                  value={resumeData.summary}
                  onChange={(e) => setResumeData({ ...resumeData, summary: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-800 dark:bg-[#090d14]"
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
                  className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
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
                      className="text-slate-500 hover:text-orange-500 cursor-pointer"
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
                  Internships & Experience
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
                      className="text-slate-400 hover:text-orange-500 cursor-pointer"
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
                        setResumeData({ ...resumeData, experience: updated })
                      }}
                      placeholder="Company"
                      className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                    />
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => {
                        const updated = resumeData.experience.map((x) =>
                          x.id === exp.id ? { ...x, role: e.target.value } : x,
                        )
                        setResumeData({ ...resumeData, experience: updated })
                      }}
                      placeholder="Role"
                      className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                    />
                  </div>
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) => {
                      const updated = resumeData.experience.map((x) =>
                        x.id === exp.id ? { ...x, period: e.target.value } : x,
                      )
                      setResumeData({ ...resumeData, experience: updated })
                    }}
                    placeholder="Dates"
                    className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                  <textarea
                    rows={2}
                    value={exp.highlights}
                    onChange={(e) => {
                      const updated = resumeData.experience.map((x) =>
                        x.id === exp.id ? { ...x, highlights: e.target.value } : x,
                      )
                      setResumeData({ ...resumeData, experience: updated })
                    }}
                    placeholder="Impact & metrics..."
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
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
                      className="text-slate-400 hover:text-orange-500 cursor-pointer"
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
                      setResumeData({ ...resumeData, projects: updated })
                    }}
                    placeholder="Project Name"
                    className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                  <input
                    type="text"
                    value={proj.tech}
                    onChange={(e) => {
                      const updated = resumeData.projects.map((x) =>
                        x.id === proj.id ? { ...x, tech: e.target.value } : x,
                      )
                      setResumeData({ ...resumeData, projects: updated })
                    }}
                    placeholder="Tech Stack"
                    className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                  <textarea
                    rows={2}
                    value={proj.highlights}
                    onChange={(e) => {
                      const updated = resumeData.projects.map((x) =>
                        x.id === proj.id ? { ...x, highlights: e.target.value } : x,
                      )
                      setResumeData({ ...resumeData, projects: updated })
                    }}
                    placeholder="Key engineering details..."
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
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
                      className="text-slate-400 hover:text-orange-500 cursor-pointer"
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
                      setResumeData({ ...resumeData, education: updated })
                    }}
                    placeholder="Institution"
                    className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => {
                        const updated = resumeData.education.map((x) =>
                          x.id === edu.id ? { ...x, degree: e.target.value } : x,
                        )
                        setResumeData({ ...resumeData, education: updated })
                      }}
                      placeholder="Degree"
                      className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                    />
                    <input
                      type="text"
                      value={edu.period}
                      onChange={(e) => {
                        const updated = resumeData.education.map((x) =>
                          x.id === edu.id ? { ...x, period: e.target.value } : x,
                        )
                        setResumeData({ ...resumeData, education: updated })
                      }}
                      placeholder="Period"
                      className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                    />
                  </div>
                  <input
                    type="text"
                    value={edu.details}
                    onChange={(e) => {
                      const updated = resumeData.education.map((x) =>
                        x.id === edu.id ? { ...x, details: e.target.value } : x,
                      )
                      setResumeData({ ...resumeData, education: updated })
                    }}
                    placeholder="GPA / Coursework"
                    className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                </div>
              ))}
            </TiltCard>

            {/* Certifications & Achievements */}
            <TiltCard glow="orange" maxTilt={1} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  Certifications & Achievements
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
                      setResumeData({ ...resumeData, certifications: updated })
                    }}
                    placeholder="Certification"
                    className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs sm:col-span-5 dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                  <input
                    type="text"
                    value={cert.issuer}
                    onChange={(e) => {
                      const updated = resumeData.certifications.map((x) =>
                        x.id === cert.id ? { ...x, issuer: e.target.value } : x,
                      )
                      setResumeData({ ...resumeData, certifications: updated })
                    }}
                    placeholder="Issuer"
                    className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs sm:col-span-4 dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                  <input
                    type="text"
                    value={cert.year}
                    onChange={(e) => {
                      const updated = resumeData.certifications.map((x) =>
                        x.id === cert.id ? { ...x, year: e.target.value } : x,
                      )
                      setResumeData({ ...resumeData, certifications: updated })
                    }}
                    placeholder="Year"
                    className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs sm:col-span-2 dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                  <button
                    type="button"
                    onClick={() => removeCertification(cert.id)}
                    className="flex items-center justify-center text-slate-400 hover:text-orange-500 cursor-pointer"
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
                  placeholder="Add achievement..."
                  className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                />
                <Button variant="accent" size="sm" onClick={addAchievement}>
                  Add
                </Button>
              </div>
              <ul className="space-y-1.5">
                {resumeData.achievements.map((ach, idx) => (
                  <li
                    key={`${ach}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                  >
                    <span>{ach}</span>
                    <button
                      type="button"
                      onClick={() => removeAchievement(idx)}
                      className="text-slate-400 hover:text-orange-500 cursor-pointer"
                      aria-label="Remove achievement"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </TiltCard>
          </div>

          {/* Live ATS-Friendly Printable Resume Sheet */}
          <div className="xl:col-span-7">
            <div className="print-only-sheet rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-xl">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-slate-900 pb-4">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-slate-950">
                    {resumeData.fullName || 'Your Name'}
                  </h2>
                  <p className="text-sm font-bold text-blue-700">{resumeData.role}</p>
                </div>
                <div className="no-print">
                  <Badge color="green">ATS Live Preview</Badge>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                <span>{resumeData.email}</span>
                <span>{resumeData.phone}</span>
                <span>{resumeData.location}</span>
                {resumeData.website && <span>{resumeData.website}</span>}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-700">
                {resumeData.github && <span>GitHub: {resumeData.github}</span>}
                {resumeData.linkedin && <span>LinkedIn: {resumeData.linkedin}</span>}
                {resumeData.leetcode && <span>LeetCode: {resumeData.leetcode}</span>}
              </div>

              {/* Summary */}
              {resumeData.summary && (
                <section className="mt-5">
                  <h3 className="border-b border-slate-200 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Professional Summary
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {resumeData.summary}
                  </p>
                </section>
              )}

              {/* Skills */}
              {resumeData.skills.length > 0 && (
                <section className="mt-4">
                  <h3 className="border-b border-slate-200 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Technical Skills
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-800">
                    {resumeData.skills.join(' · ')}
                  </p>
                </section>
              )}

              {/* Experience */}
              {resumeData.experience.length > 0 && (
                <section className="mt-4">
                  <h3 className="border-b border-slate-200 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Experience & Internships
                  </h3>
                  <div className="mt-2 space-y-3">
                    {resumeData.experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-xs font-bold text-slate-950">
                            {exp.role} — <span className="text-blue-700">{exp.company}</span>
                          </p>
                          <span className="font-mono text-[11px] text-slate-500">{exp.period}</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          {exp.highlights}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Projects */}
              {resumeData.projects.length > 0 && (
                <section className="mt-4">
                  <h3 className="border-b border-slate-200 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Engineering Projects
                  </h3>
                  <div className="mt-2 space-y-3">
                    {resumeData.projects.map((proj) => (
                      <div key={proj.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-xs font-bold text-slate-950">{proj.name}</p>
                          <span className="font-mono text-[11px] text-slate-600">{proj.tech}</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          {proj.highlights}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Education */}
              {resumeData.education.length > 0 && (
                <section className="mt-4">
                  <h3 className="border-b border-slate-200 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Education
                  </h3>
                  <div className="mt-2 space-y-2">
                    {resumeData.education.map((edu) => (
                      <div key={edu.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-xs font-bold text-slate-950">
                            {edu.school} — {edu.degree}
                          </p>
                          <span className="font-mono text-[11px] text-slate-500">{edu.period}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-700">{edu.details}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Certifications & Achievements */}
              {(resumeData.certifications.length > 0 || resumeData.achievements.length > 0) && (
                <section className="mt-4">
                  <h3 className="border-b border-slate-200 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Certifications & Achievements
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                    {resumeData.certifications.map((cert) => (
                      <li key={cert.id}>
                        <span className="font-semibold">{cert.title}</span> — {cert.issuer} (
                        {cert.year})
                      </li>
                    ))}
                    {resumeData.achievements.map((ach, idx) => (
                      <li key={`${ach}-${idx}`}>{ach}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
