import { useState } from 'react'
import { ArrowRightIcon, Button } from '../../shared/ui'
import leaderPhoto from '../../assets/image/leader-tee.jpg'
import silkPhoto from '../../assets/image/silk.jpg'
import linenPhoto from '../../assets/image/linen.jpg'
import styles from './OnboardingPage.module.scss'

export const ONBOARDED_KEY = 'zm_onboarded'

interface OnboardingPageProps {
  /** Пользователь прошёл слайды или нажал «Пропустить» */
  onDone: () => void
  /** «У меня уже есть аккаунт» */
  onLogin: () => void
}

const SLIDES = [
  {
    title: 'Привет, это ZM',
    text: 'Приложение, которое знает, что тебе идёт. Начнём с короткого знакомства.',
    photo: leaderPhoto,
  },
  {
    title: 'Узнай свой типаж',
    text: '28 вопросов о фигуре, лице и цвете, и у тебя появится свой визуальный код.',
    photo: silkPhoto,
  },
  {
    title: 'Одевайся точечно',
    text: 'Образы для работы, вечера и поездок. ИИ-стилист в приложении и в примерочных магазинов-партнёров.',
    photo: linenPhoto,
  },
]

export const markOnboarded = () => {
  try {
    localStorage.setItem(ONBOARDED_KEY, '1')
  } catch {
    // приватный режим: экран покажется ещё раз, это не страшно
  }
}

/** Первый запуск: три слайда знакомства, показываются один раз */
const OnboardingPage = ({ onDone, onLogin }: OnboardingPageProps) => {
  const [index, setIndex] = useState(0)
  const slide = SLIDES[index]
  const isLast = index === SLIDES.length - 1

  const finish = () => {
    markOnboarded()
    onDone()
  }

  return (
    <section className={styles.screen} aria-roledescription="знакомство">
      <div className={styles.photoWrap}>
        {SLIDES.map((s, i) => (
          <img
            key={s.title}
            src={s.photo}
            alt=""
            className={i === index ? `${styles.photo} ${styles.photoOn}` : styles.photo}
          />
        ))}
        <div className={styles.topRow}>
          <span className={styles.logo}>ZM</span>
          {!isLast && (
            <button type="button" className={styles.skip} onClick={finish}>
              Пропустить
            </button>
          )}
        </div>
      </div>

      <div className={styles.sheet}>
        <div className={styles.dots} aria-hidden="true">
          {SLIDES.map((s, i) => (
            <span key={s.title} className={i === index ? `${styles.dot} ${styles.dotOn}` : styles.dot} />
          ))}
        </div>
        <p className={styles.counter}>
          {index + 1} / {SLIDES.length}
        </p>
        <h1 className={styles.title} aria-live="polite">
          {slide.title}
        </h1>
        <p className={styles.text}>{slide.text}</p>

        <div className={styles.actions}>
          {isLast ? (
            <Button size="lg" fullWidth iconRight={<ArrowRightIcon />} onClick={finish}>
              Начать
            </Button>
          ) : (
            <Button size="lg" fullWidth iconRight={<ArrowRightIcon />} onClick={() => setIndex(index + 1)}>
              Далее
            </Button>
          )}
          <button
            type="button"
            className={styles.login}
            onClick={() => {
              markOnboarded()
              onLogin()
            }}
          >
            У меня уже есть аккаунт
          </button>
        </div>
      </div>
    </section>
  )
}

export default OnboardingPage
