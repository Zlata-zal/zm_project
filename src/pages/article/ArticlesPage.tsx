import React, { useState } from 'react'
import styles from './ArticlesPage.module.scss'
import type { AuthUser } from '../../widgets/auth/AuthModal'
import type { Article, ArticleCategory } from './types'
import { fullArticles } from './ArticleData'
import { CATEGORY_COVERS } from './covers'

interface ArticlesPageProps {
  user: AuthUser | null
  articles?: Article[]
  onOpenArticle?: (id: string) => void
}

type Filter = ArticleCategory | 'all' | 'personal'

const CATEGORIES: { id: ArticleCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'все' },
  { id: 'types', label: 'типажи' },
  { id: 'trends', label: 'тренды' },
  { id: 'brands', label: 'бренды' },
  { id: 'stories', label: 'истории' },
  { id: 'tips', label: 'советы' },
]

// В статьях типажи записаны как softDramatic, в результате теста как dramatic-romantic / romantic
const matchesType = (article: Article, primary?: string, typeName?: string) => {
  if (!article.forKibbeTypes?.length) return false
  const nameKey = typeName ? typeName.replace(/\s+(\w)/g, (_, c: string) => c.toUpperCase()).replace(/^\w/, (c) => c.toLowerCase()) : ''
  return article.forKibbeTypes.some((t) => t === primary || t === nameKey)
}

const ArticlesPage: React.FC<ArticlesPageProps> = ({ user, articles = fullArticles, onOpenArticle }) => {
  const [filter, setFilter] = useState<Filter>('all')

  const primary = user?.kibbeResult?.bodyPrimary
  const typeName = user?.kibbeResult?.bodyTypeName
  const personal = articles.filter((a) => matchesType(a, primary, typeName))
  const usedCategories = CATEGORIES.filter((c) => c.id === 'all' || articles.some((a) => a.category === c.id))

  const filtered = articles.filter((a) => {
    if (filter === 'all') return true
    if (filter === 'personal') return personal.includes(a)
    return a.category === filter
  })
  const [first, ...rest] = filtered

  const open = (id: string) => onOpenArticle?.(id)

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        {typeName && <p className={styles.eyebrow}>подобрано для {typeName}</p>}
        <h1 className={styles.title}>Статьи</h1>
      </header>

      <div className={styles.filters} role="radiogroup" aria-label="Рубрика">
        {personal.length > 0 && (
          <button
            type="button"
            role="radio"
            aria-checked={filter === 'personal'}
            className={filter === 'personal' ? `${styles.filter} ${styles.filterWine}` : `${styles.filter} ${styles.filterPersonal}`}
            onClick={() => setFilter('personal')}
          >
            для тебя · {personal.length}
          </button>
        )}
        {usedCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={filter === c.id}
            className={filter === c.id ? `${styles.filter} ${styles.filterOn}` : styles.filter}
            onClick={() => setFilter(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {!first ? (
        <p className={styles.empty}>В этой рубрике пока пусто</p>
      ) : (
        <>
          <button type="button" className={styles.feature} onClick={() => open(first.id)}>
            <img src={CATEGORY_COVERS[first.category]} alt="" className={styles.featureImg} />
            <span className={styles.featureShade} aria-hidden="true" />
            <span className={styles.featureBody}>
              <span className={styles.badge}>{first.categoryLabel}</span>
              <span className={styles.featureTitle}>{first.title}</span>
              <span className={styles.featureMeta}>
                {first.author} · {first.readTime} мин
              </span>
            </span>
          </button>

          <div className={styles.list}>
            {rest.map((a) => (
              <button key={a.id} type="button" className={styles.card} onClick={() => open(a.id)}>
                <img src={CATEGORY_COVERS[a.category]} alt="" className={styles.cardImg} />
                <span className={styles.cardBody}>
                  <span className={styles.cardCat}>{a.categoryLabel}</span>
                  <span className={styles.cardTitle}>{a.title}</span>
                  <span className={styles.cardMeta}>
                    {a.author} · {a.readTime} мин
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default ArticlesPage
