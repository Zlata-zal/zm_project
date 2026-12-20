import { ArrowRightIcon, Button, Chip, HangerIcon, SparkleIcon, StoreIcon } from '../../shared/ui'
import leaderPhoto from '../../assets/image/leader-blazer.jpg'
import styles from './WelcomePage.module.scss'

interface WelcomePageProps {
  onStartTest: () => void
  onLogin: () => void
  onOpenAssistant: () => void
  onOpenStore: () => void
}

const FEATURES = [
  {
    icon: <SparkleIcon size={22} />,
    title: 'Типаж и цветотип',
    text: 'Силуэты, ткани и палитра, которые подходят именно тебе.',
  },
  {
    icon: <HangerIcon size={22} />,
    title: 'Гардероб по ситуациям',
    text: 'Работа, вечер, поездка: образы под сезон и повод из твоих вещей.',
  },
  {
    icon: <StoreIcon size={22} />,
    title: 'Стилист в примерочной',
    text: 'В магазинах-партнёрах ZM собирает образ из наличия и зовёт консультанта.',
  },
]

/** Главная для гостя: приветствие с фото и приглашением пройти тест */
const WelcomePage = ({ onStartTest, onLogin, onOpenAssistant, onOpenStore }: WelcomePageProps) => {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.photoWrap}>
          <img src={leaderPhoto} alt="Основательница ZM" className={styles.photo} />
          <div className={styles.topRow}>
            <span className={styles.logo}>ZM</span>
            <button type="button" className={styles.loginPill} onClick={onLogin}>
              Войти
            </button>
          </div>
          <div className={styles.photoChips}>
            <Chip tone="glass">типаж фигуры</Chip>
            <Chip tone="glass">цветотип</Chip>
            <Chip tone="glass">эстетика</Chip>
          </div>
        </div>

        <div className={styles.copy}>
          <p className={styles.eyebrow}>Тест · 28 вопросов · 4 части</p>
          <h1 className={styles.title}>Твой стиль говорит раньше тебя</h1>
          <p className={styles.lead}>
            Ответь на вопросы о себе, и приложение подберёт силуэты, цвета и образы под твою внешность.
          </p>
          <div className={styles.actions}>
            <Button size="lg" fullWidth iconRight={<ArrowRightIcon />} onClick={onStartTest}>
              Пройти тест
            </Button>
            <button type="button" className={styles.secondary} onClick={onLogin}>
              У меня уже есть аккаунт
            </button>
          </div>
        </div>
      </section>

      <section className={styles.features} aria-label="Что умеет ZM">
        {FEATURES.map((f) => (
          <article key={f.title} className={styles.feature}>
            <span className={styles.featureIcon}>{f.icon}</span>
            <h2 className={styles.featureTitle}>{f.title}</h2>
            <p className={styles.featureText}>{f.text}</p>
          </article>
        ))}
      </section>

      <section className={styles.links}>
        <button type="button" className={styles.linkCard} onClick={onOpenAssistant}>
          <span>
            <b>Спроси ИИ-стилиста</b>
            <small>что надеть на работу, свидание, в поездку</small>
          </span>
          <ArrowRightIcon />
        </button>
        <button type="button" className={`${styles.linkCard} ${styles.linkCardWine}`} onClick={onOpenStore}>
          <span>
            <b>ZM в примерочной</b>
            <small>как это работает в магазине, демо</small>
          </span>
          <ArrowRightIcon />
        </button>
      </section>
    </div>
  )
}

export default WelcomePage
