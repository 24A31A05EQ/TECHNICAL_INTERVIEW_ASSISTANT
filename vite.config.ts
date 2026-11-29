import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import generateQuestionsHandler from './api/ai/generate-questions.ts'
import evaluateAnswerHandler from './api/ai/evaluate-answer.ts'
import explainConceptHandler from './api/ai/explain-concept.ts'
import generateCertificationExamHandler from './api/ai/generate-certification-exam.ts'

const CONFIG_DIR = path.dirname(fileURLToPath(import.meta.url))

function parseDotEnvFile(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {}
  const parsed: Record<string, string> = {}
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eqIndex = line.indexOf('=')
    if (eqIndex <= 0) continue
    const key = line.slice(0, eqIndex).trim()
    let val = line.slice(eqIndex + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    parsed[key] = val
  }
  return parsed
}

function syncServerEnvFromDotEnv(mode: string, envDir: string): void {
  // Always apply non-empty values from .env files so edits to server-side AI env vars
  // (AI_API_KEY, AI_BASE_URL, AI_MODEL) override stale process.env values from an earlier run.
  const files = ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`]
  for (const file of files) {
    const entries = parseDotEnvFile(path.join(envDir, file))
    for (const [key, value] of Object.entries(entries)) {
      if (value.length > 0) {
        process.env[key] = value
      }
    }
  }
}

function localAiApiPlugin(): Plugin {
  return {
    name: 'prepforge-local-ai-api',
    configureServer(server) {
      const envDir = server.config.envDir || server.config.root || CONFIG_DIR
      const mode = server.config.mode || 'development'

      // Load server-side env vars (such as AI_API_KEY, AI_BASE_URL, AI_MODEL) into Node process.env only;
      // Vite still only exposes VITE_* variables to browser bundles.
      syncServerEnvFromDotEnv(mode, envDir)

      server.middlewares.use('/api/ai/generate-questions', (req, res) => {
        syncServerEnvFromDotEnv(mode, envDir)
        void generateQuestionsHandler(req, res)
      })
      server.middlewares.use('/api/ai/evaluate-answer', (req, res) => {
        syncServerEnvFromDotEnv(mode, envDir)
        void evaluateAnswerHandler(req, res)
      })
      server.middlewares.use('/api/ai/explain-concept', (req, res) => {
        syncServerEnvFromDotEnv(mode, envDir)
        void explainConceptHandler(req, res)
      })
      server.middlewares.use('/api/ai/generate-certification-exam', (req, res) => {
        syncServerEnvFromDotEnv(mode, envDir)
        void generateCertificationExamHandler(req, res)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localAiApiPlugin()],
})
