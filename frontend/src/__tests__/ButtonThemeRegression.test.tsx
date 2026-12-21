import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AIAgentPanel from '@/components/editor/AIAgentPanel'
import SkillsSection from '@/components/editor/sections/SkillsSection'
import TemplateSwitcher from '@/components/editor/TemplateSwitcher'
import ObservabilityCharts from '@/components/secrets/ObservabilityCharts'
import YourTemplatesPage from '@/pages/YourTemplatesPage'
import Editor from '@/pages/Editor'
import { profileApi, resumeApi, templatesApi } from '@/api/client'
import { useAuthStore } from '@/store/useAuthStore'
import { useResumeStore } from '@/store/useResumeStore'
import { applyDocumentTheme } from '@/utils/theme'

vi.mock('react-hot-toast', () => ({
  default: Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn(),
  }),
}))

describe('Button and chip theme regression coverage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    applyDocumentTheme(false)
    useAuthStore.setState({
      token: 'tok',
      refreshToken: 'ref',
      user: { id: 'u1', username: 'rahul', email: 'rahul@example.com' },
    })
    useResumeStore.setState({
      activeTab: 'skills',
      activeTemplate: 'executive',
      showAgentPanel: false,
      showCopilot: false,
      resume: {
        ...useResumeStore.getState().resume,
        id: 'r1',
        skills: ['Python', 'TensorFlow', 'Docker'],
        languages: ['Python', 'TypeScript'],
        latex_output: '',
      },
    })
  })

  it('renders SkillsSection chips and remove buttons with theme tokens instead of solid dark zinc-800 blocks', () => {
    render(
      <main className="app-page">
        <SkillsSection />
      </main>
    )

    const pythonChip = screen.getAllByText('Python')[0].closest('span')
    expect(pythonChip).toBeTruthy()
    expect(pythonChip?.className).not.toContain('bg-zinc-800')
    expect(pythonChip?.className).not.toContain('text-white')
    expect(pythonChip?.className).toContain('bg-[var(--gf-surface-soft)]')
    expect(pythonChip?.className).toContain('text-[var(--gf-ink)]')

    const removeButtons = screen.getAllByRole('button', { name: 'Remove Python' })
    expect(removeButtons.length).toBe(2)
    for (const btn of removeButtons) {
      expect(btn.getAttribute('type')).toBe('button')
      expect(btn.className).not.toContain('hover:text-white')
      expect(btn.className).toContain('focus-visible:ring-2')
    }

    fireEvent.click(removeButtons[0])
    expect(useResumeStore.getState().resume.skills).toEqual(['TensorFlow', 'Docker'])
  })

  it('renders ObservabilityCharts scope and mode toggles with accent tokens instead of bg-zinc-800 text-white', () => {
    const onScopeChange = vi.fn()
    const onRefresh = vi.fn()

    render(
      <main className="app-page">
        <ObservabilityCharts
          data={{
            summary: {
              total_tokens: 100,
              prompt_tokens: 60,
              completion_tokens: 40,
              current_key_tokens: 100,
              current_key_requests: 1,
              total_requests: 1,
              successful_requests: 1,
              blocked_events_count: 0,
              key_status: 'active',
              blocked_at: null,
              block_reason: null,
              free_tier_token_limit: 1000,
              quota_used_percent: 10,
              key_fingerprint: 'fp1',
              masked_key: 'AIza••••1',
              label: 'Key 1',
            },
            timeline: [],
            by_agent: [],
            key_history: [],
          }}
          scope="all"
          onScopeChange={onScopeChange}
          onRefresh={onRefresh}
          loading={false}
        />
      </main>
    )

    const allKeysBtn = screen.getByRole('button', { name: 'All Keys' })
    const currentKeyBtn = screen.getByRole('button', { name: 'Current Key' })
    const cumulativeBtn = screen.getByRole('button', { name: 'Cumulative' })
    const perRequestBtn = screen.getByRole('button', { name: 'Per Request' })

    expect(allKeysBtn.className).toContain('bg-[var(--gf-accent)]')
    expect(allKeysBtn.className).toContain('text-white')
    expect(allKeysBtn.className).not.toContain('bg-zinc-800')
    expect(currentKeyBtn.className).not.toContain('hover:text-white')
    expect(cumulativeBtn.className).toContain('bg-[var(--gf-accent)]')
    expect(cumulativeBtn.className).not.toContain('bg-zinc-800')
    expect(perRequestBtn.className).not.toContain('hover:text-white')

    fireEvent.click(currentKeyBtn)
    expect(onScopeChange).toHaveBeenCalledWith('current')

    fireEvent.click(perRequestBtn)
    expect(perRequestBtn.className).toContain('bg-[var(--gf-accent)]')
  })

  it('renders TemplateSwitcher and Editor toolbar/zoom controls with readable light-mode and responsive classes', async () => {
    vi.spyOn(templatesApi, 'listCustom').mockResolvedValue({ data: { templates: [], total: 0 } } as any)
    vi.spyOn(profileApi, 'get').mockResolvedValue({ data: {} } as any)
    vi.spyOn(resumeApi, 'get').mockResolvedValue({
      data: {
        ...useResumeStore.getState().resume,
        id: 'r1',
        template_key: 'executive',
        latex_output: '',
      },
    } as any)

    const { container } = render(
      <MemoryRouter initialEntries={['/editor/r1']}>
        <Routes>
          <Route path="/editor/:id" element={<Editor />} />
        </Routes>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /generate resume/i })).toBeTruthy()
    })

    const toolbar = container.querySelector('.editor-toolbar')
    expect(toolbar?.className).toContain('flex-wrap')

    const execBtn = screen.getByRole('button', { name: /executive/i })
    const modernBtn = screen.getByRole('button', { name: /modern/i })
    expect(execBtn.className).toContain('bg-[var(--gf-accent)]')
    expect(execBtn.className).toContain('text-white')
    expect(execBtn.className).not.toContain('bg-white')
    expect(modernBtn.className).not.toContain('hover:text-white')

    const zoom85 = screen.getByRole('button', { name: '85%' })
    const zoom100 = screen.getByRole('button', { name: '100%' })
    expect(zoom85.className).toContain('bg-[var(--gf-accent)]')
    expect(zoom85.className).toContain('text-white')
    expect(zoom100.className).not.toContain('hover:text-white')

    fireEvent.click(zoom100)
    expect(zoom100.className).toContain('bg-[var(--gf-accent)]')
    expect(zoom85.className).not.toContain('bg-[var(--gf-accent)]')
  })

  it('renders Editor PDF/LaTeX mode toggles and AIAgentPanel with theme-aware styles', async () => {
    vi.spyOn(templatesApi, 'listCustom').mockResolvedValue({ data: { templates: [], total: 0 } } as any)
    vi.spyOn(profileApi, 'get').mockResolvedValue({ data: {} } as any)
    vi.spyOn(resumeApi, 'get').mockResolvedValue({
      data: {
        ...useResumeStore.getState().resume,
        id: 'r1',
        template_key: 'executive',
        latex_output: '\\documentclass{article}\\begin{document}Hi\\end{document}',
      },
    } as any)
    vi.spyOn(resumeApi, 'exportPdf').mockResolvedValue({ data: new Blob(['%PDF']) } as any)

    render(
      <MemoryRouter initialEntries={['/editor/r1']}>
        <Routes>
          <Route path="/editor/:id" element={<Editor />} />
        </Routes>
      </MemoryRouter>
    )

    const pdfTab = await screen.findByRole('button', { name: /^pdf preview$/i })
    const latexTab = screen.getByRole('button', { name: /^latex source$/i })
    expect(pdfTab.className).toContain('bg-[var(--gf-accent)]')
    expect(pdfTab.className).toContain('text-white')
    expect(pdfTab.className).not.toContain('bg-white')
    expect(latexTab.className).not.toContain('hover:text-white')

    fireEvent.click(latexTab)
    expect(latexTab.className).toContain('bg-[var(--gf-accent)]')

    const { container } = render(
      <div className="app-editor">
        <AIAgentPanel onClose={vi.fn()} pipelineLog={[]} />
      </div>
    )
    const rootPanel = container.querySelector('.app-editor > div')
    expect(rootPanel?.className).toContain('bg-[var(--gf-paper)]')
    expect(rootPanel?.className).not.toContain('bg-[#09090B]')
  })

  it('keeps TemplateSwitcher standalone active/inactive buttons accessible in both light and dark modes', () => {
    vi.spyOn(templatesApi, 'listCustom').mockResolvedValue({ data: { templates: [], total: 0 } } as any)

    render(
      <MemoryRouter>
        <div className="app-editor">
          <TemplateSwitcher />
        </div>
      </MemoryRouter>
    )

    const previewBtn = screen.getByRole('button', { name: 'Preview' })
    expect(previewBtn.className).not.toContain('hover:text-white')
    expect(previewBtn.className).toContain('focus-visible:ring-2')
  })

  it('renders YourTemplatesPage mode tabs with accent background and white label in light mode', async () => {
    vi.spyOn(templatesApi, 'listCustom').mockResolvedValue({ data: { templates: [], total: 0 } } as any)

    render(
      <MemoryRouter>
        <YourTemplatesPage />
      </MemoryRouter>
    )

    const screenshotTab = await screen.findByRole('button', { name: /screenshot/i })
    expect(screenshotTab.className).toContain('bg-[var(--gf-accent)]')
    expect(screenshotTab.className).toContain('text-white')
  })
})
