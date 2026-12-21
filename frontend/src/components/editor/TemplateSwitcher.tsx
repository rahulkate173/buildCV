import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { Eye, FolderHeart, LayoutGrid } from 'lucide-react'
import { templatesApi } from '@/api/client'
import { useResumeStore } from '@/store/useResumeStore'
import ResumeFormatPreviewModal, {
  type CategoryFilter,
} from '@/components/editor/ResumeFormatPreviewModal'
import { getTemplateByKey, registerCustomTemplates } from '@/data/templates'

export const RESUME_TEMPLATES = [
  { key: 'executive', label: 'Executive', tag: 'ATS' },
  { key: 'modern',    label: 'Modern',    tag: 'Tech' },
  { key: 'classic',   label: 'Classic',   tag: 'Academic' },
  { key: 'compact',   label: 'Compact',   tag: 'Senior' },
]

export default function TemplateSwitcher() {
  const { activeTemplate, setActiveTemplate } = useResumeStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'gallery' | 'preview'>('gallery')
  const [modalCategory, setModalCategory] = useState<CategoryFilter>('all')

  useEffect(() => {
    templatesApi
      .listCustom()
      .then((res) => {
        registerCustomTemplates(res.data?.templates || [])
      })
      .catch(() => {})
  }, [])

  const activeMeta = getTemplateByKey(activeTemplate)
  const isOverleaf = activeMeta?.source === 'overleaf'
  const isCustom = activeMeta?.source === 'custom' || activeTemplate.startsWith('custom-')

  return (
    <div className="flex items-center gap-1 flex-wrap">
      <span className="text-xs text-[var(--gf-muted)] mr-1 font-mono">Template:</span>
      {RESUME_TEMPLATES.map(({ key, label, tag }) => (
        <button
          key={key}
          type="button"
          id={`template-${key}`}
          onClick={() => setActiveTemplate(key)}
          className={clsx(
            'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gf-accent)]',
            activeTemplate === key
              ? 'bg-[var(--gf-accent)] text-white font-semibold shadow-sm'
              : 'text-[var(--gf-text)] hover:text-[var(--gf-brand)] hover:bg-[var(--gf-hover)] border border-transparent hover:border-[var(--gf-line)]'
          )}
        >
          {label}
          <span className={clsx(
            'text-[9px] font-mono px-1 py-0.5 rounded',
            activeTemplate === key ? 'bg-white/20 text-white' : 'text-[var(--gf-muted)]'
          )}>
            {tag}
          </span>
        </button>
      ))}

      {isOverleaf && activeMeta && (
        <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--gf-accent)] text-white text-xs font-semibold">
          {activeMeta.label}
          <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-white/20 text-white">
            p.{activeMeta.page}
          </span>
        </span>
      )}

      {isCustom && (
        <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--gf-accent)] text-white text-xs font-semibold">
          {activeMeta?.label || 'Custom Template'}
          <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-white/20 text-white">
            Yours
          </span>
        </span>
      )}

      <button
        type="button"
        onClick={() => {
          setModalMode('preview')
          setModalCategory('all')
          setModalOpen(true)
        }}
        className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs text-[var(--gf-text)] hover:text-[var(--gf-brand)] hover:bg-[var(--gf-hover)] border border-transparent hover:border-[var(--gf-line)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gf-accent)]"
        title="Preview active format"
      >
        <Eye className="w-3.5 h-3.5" />
        Preview
      </button>

      <button
        type="button"
        onClick={() => {
          setModalMode('gallery')
          setModalCategory('custom')
          setModalOpen(true)
        }}
        className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs text-[var(--gf-text)] hover:text-[var(--gf-brand)] hover:bg-[var(--gf-hover)] border border-transparent hover:border-[var(--gf-line)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gf-accent)]"
        title="Browse Your Templates with preview"
      >
        <FolderHeart className="w-3.5 h-3.5" />
        Your Templates
      </button>

      <button
        type="button"
        onClick={() => {
          setModalMode('gallery')
          setModalCategory('all')
          setModalOpen(true)
        }}
        className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs text-[var(--gf-text)] hover:text-[var(--gf-brand)] hover:bg-[var(--gf-hover)] border border-transparent hover:border-[var(--gf-line)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gf-accent)]"
        title="Browse Overleaf CV formats"
      >
        <LayoutGrid className="w-3.5 h-3.5" />
        Overleaf
      </button>

      <ResumeFormatPreviewModal
        open={modalOpen}
        selectedKey={activeTemplate}
        initialMode={modalMode}
        initialCategory={modalCategory}
        onSelect={(key) => setActiveTemplate(key)}
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}
