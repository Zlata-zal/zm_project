import React, { useEffect, useRef, useState } from 'react'
import styles from './Article.module.scss'
import type { FullArticle } from './types'
import { CATEGORY_COVERS } from './covers'
import { ArrowLeftIcon, IconButton, ShareIcon } from '../../shared/ui'

interface ArticlePageProps {
  article: FullArticle
  related?: FullArticle[]
  onBack: () => void
  onOpenArticle?: (id: string) => void
}

const ArticlePage: React.FC<ArticlePageProps> = ({
  article,
  related = [],
  onBack,
  onOpenArticle,
}) => {
  const [readProgress, setReadProgress] = useState(0)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return
      const el = contentRef.current
      const totalHeight = el.scrollHeight - window.innerHeight
      const scrolled = window.scrollY
      const progress = Math.min(100, Math.max(0, (scrolled / totalHeight) * 100))
      setReadProgress(progress)

      const headings = el.querySelectorAll('h2[id]')
      let current: string | null = null
      headings.forEach(h => {
        const rect = h.getBoundingClientRect()
        if (rect.top < 200) current = h.id
      })
      if (current) setActiveSection(current)
    }
    window.addEventListener('scroll', handleScroll)
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Извлекаем заголовки для оглавления
  const tocItems = article.content
    .filter((b): b is Extract<typeof b, { type: 'heading' }> => b.type === 'heading')
    .map(b => ({ id: b.id, text: b.text }))

  const dateString = new Date(article.publishedAt).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, text: article.deck, url })
      } else {
        await navigator.clipboard.writeText(`${article.title} ${url}`)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      // пользователь закрыл окно «Поделиться»
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.progress} style={{ width: `${readProgress}%` }} aria-hidden="true" />

      <div className={styles.topRow}>
        <IconButton label="К статьям" icon={<ArrowLeftIcon />} onClick={onBack} />
        <IconButton label={copied ? 'Ссылка скопирована' : 'Поделиться'} icon={<ShareIcon />} onClick={share} />
      </div>

      <header className={styles.header}>
        <div className={styles.cover}>
          <img src={CATEGORY_COVERS[article.category]} alt="" />
        </div>
        <div className={styles.headText}>
          <p className={styles.eyebrow}>
            {article.categoryLabel} · {article.readTime} мин чтения
          </p>
          <h1 className={styles.headline}>{article.title}</h1>
          <p className={styles.deck}>{article.deck}</p>
          <p className={styles.meta}>
            <b>{article.author}</b> · {dateString}
          </p>
        </div>
      </header>

      <div className={styles.layout} ref={contentRef}>
        {tocItems.length > 1 && (
          <aside className={styles.toc} aria-label="Оглавление">
            <p className={styles.tocLabel}>Оглавление</p>
            <ul>
              {tocItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={activeSection === item.id ? `${styles.tocItem} ${styles.tocItemOn}` : styles.tocItem}
                    onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  >
                    {item.text}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}

        <article className={styles.content}>
          {article.content.map((block, i) => {
            if (block.type === 'heading') {
              return (
                <h2 key={i} id={block.id} className={styles.h2}>
                  {block.text}
                </h2>
              )
            }
            if (block.type === 'paragraph') {
              return (
                <p key={i} className={styles.p}>
                  {block.text}
                </p>
              )
            }
            if (block.type === 'quote') {
              return (
                <blockquote key={i} className={styles.quote}>
                  <p>«{block.text}»</p>
                  {block.author && <cite>{block.author}</cite>}
                </blockquote>
              )
            }
            if (block.type === 'image') {
              return (
                <figure key={i} className={styles.figure}>
                  {block.src ? <img src={block.src} alt={block.caption ?? ''} /> : <div className={styles.figurePlaceholder} />}
                  {block.caption && <figcaption>{block.caption}</figcaption>}
                </figure>
              )
            }
            if (block.type === 'list') {
              return (
                <ul key={i} className={styles.list}>
                  {block.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )
            }
            return null
          })}
        </article>
      </div>

      {related.length > 0 && (
        <section className={styles.related}>
          <h2 className={styles.relatedTitle}>Читать дальше</h2>
          <div className={styles.relatedGrid}>
            {related.map((rel) => (
              <button key={rel.id} type="button" className={styles.relatedCard} onClick={() => onOpenArticle?.(rel.id)}>
                <img src={CATEGORY_COVERS[rel.category]} alt="" />
                <span>
                  <small>{rel.categoryLabel}</small>
                  <b>{rel.title}</b>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default ArticlePage
