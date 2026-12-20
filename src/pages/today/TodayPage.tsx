import type { AuthUser } from '../../widgets/auth/AuthModal'
import { fullArticles } from '../article/ArticleData'
import { ArrowRightIcon, Button, Chip, GlassCard, HangerIcon, SparkleIcon } from '../../shared/ui'
import styles from './TodayPage.module.scss'

import type { View } from '../../app/navigation'

interface TodayPageProps {
  user: AuthUser
  onNavigate: (to: View) => void
  onStartTest: () => void
  onOpenArticle: (id: string) => void
}

const todayLabel = () =>
  new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

/** Главная для вошедшего пользователя: экран «Сегодня» из нового дизайна */
const TodayPage = ({ user, onNavigate, onStartTest, onOpenArticle }: TodayPageProps) => {
  const result = user.kibbeResult
  const name = user.name || user.email.split('@')[0]
  const palette = (result?.colourPalette ?? []).slice(0, 5)
  const article = fullArticles[0]

  return (
    <section className={styles.page}>
      <header className={styles.head}>
        <span className={styles.date}>{todayLabel()}</span>
        <h1 className={styles.title}>Привет, {name}</h1>
      </header>

      {result ? (
        <button type="button" className={styles.typeCard} onClick={() => onNavigate('result')}>
          <span className={styles.eyebrow}>Твой типаж · глава {result.bodyChapter}</span>
          <span className={styles.typeName}>{result.bodyTypeName}</span>
          <span className={styles.traits}>
            {result.bodyTraits.slice(0, 3).map((t, i) => (
              <Chip key={t} tone={i === 0 ? 'aqua' : 'default'} className={i === 0 ? undefined : styles.traitOutline}>
                {t}
              </Chip>
            ))}
          </span>
        </button>
      ) : (
        <GlassCard tone="wine" padding="l" className={styles.emptyType}>
          <span className={styles.eyebrow}>Твой типаж</span>
          <span className={styles.typeName}>Пока неизвестен</span>
          <p className={styles.emptyText}>28 вопросов о фигуре, лице и цвете, и приложение подберёт силуэты и образы под тебя.</p>
          <Button variant="glass" iconRight={<ArrowRightIcon />} onClick={onStartTest}>
            Пройти тест
          </Button>
        </GlassCard>
      )}

      <button type="button" className={styles.ask} onClick={() => onNavigate('assistant')}>
        <span className={styles.askIcon} aria-hidden="true">
          <SparkleIcon size={22} />
        </span>
        <span className={styles.askText}>
          <b>Спроси ИИ-стилиста</b>
          <span>что надеть сегодня, на работу, на вечер</span>
        </span>
        <ArrowRightIcon />
      </button>

      <div className={styles.grid}>
        <GlassCard padding="m" className={styles.tile}>
          <span className={styles.tileLabel}>Цветотип</span>
          <span className={styles.tileValue}>{result?.colourSeasonName ?? 'Ещё не определён'}</span>
          {palette.length > 0 ? (
            <span className={styles.dots} aria-label="Твоя палитра">
              {palette.map((hex) => (
                <span key={hex} className={styles.dot} style={{ background: hex }} />
              ))}
            </span>
          ) : (
            <span className={styles.tileHint}>Пройди блок теста о цвете</span>
          )}
        </GlassCard>
        <GlassCard tone="surface" padding="m" className={styles.tile}>
          <span className={styles.tileLabelMuted}>Эстетика</span>
          <span className={styles.tileValue}>{result?.aestheticName ?? 'Ещё не определена'}</span>
          <span className={styles.tileHintMuted}>{result?.aestheticDescription ?? 'Пройди блок теста об эстетике'}</span>
        </GlassCard>
      </div>

      <button type="button" className={styles.wardrobe} onClick={() => onNavigate('wardrobe')}>
        <span className={styles.wardrobeIcon} aria-hidden="true">
          <HangerIcon size={22} />
        </span>
        <span className={styles.askText}>
          <b>Гардероб</b>
          <span>Добавь вещи, и стилист соберёт образы под сезон и ситуацию</span>
        </span>
        <ArrowRightIcon />
      </button>

      {article ? (
        <button type="button" className={styles.article} onClick={() => onOpenArticle(article.id)}>
          <span className={styles.articleTag}>{article.categoryLabel}</span>
          <span className={styles.articleTitle}>{article.title}</span>
          <span className={styles.articleMeta}>{article.readTime} мин чтения</span>
        </button>
      ) : null}
    </section>
  )
}

export default TodayPage
