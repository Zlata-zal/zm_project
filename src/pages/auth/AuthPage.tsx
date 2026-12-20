import { useState, type FormEvent } from 'react'
import { register, login, type AuthUser } from '../../services/auth'
import { ArrowRightIcon, Button, EyeIcon, SegmentedControl, TopBar } from '../../shared/ui'
import silkPhoto from '../../assets/image/silk.jpg'
import { isDemoAvailable } from '../../services/demo'
import styles from './AuthPage.module.scss'

export type AuthMode = 'login' | 'register'

interface AuthPageProps {
  initialMode?: AuthMode
  onBack: () => void
  onSuccess: (payload: { user: AuthUser; mode: AuthMode }) => void
  /** Служебный вход без сервера: filled — с готовым типажом и вещами */
  onDemo?: (filled: boolean) => void
}

const MODES: { value: AuthMode; label: string }[] = [
  { value: 'register', label: 'Регистрация' },
  { value: 'login', label: 'Вход' },
]

/** Вход и регистрация на весь экран. Логика прежняя: services/auth */
const AuthPage = ({ initialMode = 'register', onBack, onSuccess, onDemo }: AuthPageProps) => {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agree, setAgree] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isRegister = mode === 'register'
  const canSubmit = !isLoading && email.trim() !== '' && password !== '' && (!isRegister || (name.trim() !== '' && agree))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setError(null)
    setIsLoading(true)
    try {
      const user = isRegister ? await register(email.trim(), password, name.trim()) : await login(email.trim(), password)
      onSuccess({ user, mode })
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Что-то пошло не так, попробуй ещё раз')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className={styles.screen}>
      <div className={styles.aside} aria-hidden="true">
        <img src={silkPhoto} alt="" className={styles.asidePhoto} />
        <div className={styles.asideCaption}>
          <span className={styles.asideLogo}>ZM</span>
          <p>Типаж, гардероб и образы на всех устройствах</p>
        </div>
      </div>

      <div className={styles.panel}>
        <TopBar onBack={onBack} />

        <div className={styles.head}>
          <h1 className={styles.title}>{isRegister ? 'Создай аккаунт' : 'С возвращением'}</h1>
          <p className={styles.lead}>
            {isRegister
              ? 'Сохраним типаж, гардероб и образы на всех устройствах'
              : 'Войди, чтобы открыть свой типаж и гардероб'}
          </p>
        </div>

        <SegmentedControl options={MODES} value={mode} onChange={(m) => { setMode(m); setError(null) }} ariaLabel="Вход или регистрация" tone="plain" />

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <label className={styles.field}>
              <span className={styles.label}>Имя</span>
              <input
                className={styles.input}
                type="text"
                autoComplete="given-name"
                placeholder="Как тебя зовут"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}

          <label className={styles.field}>
            <span className={styles.label}>Почта</span>
            <input
              className={styles.input}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@mail.ru"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Пароль</span>
            <span className={styles.passwordRow}>
              <input
                className={styles.input}
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder={isRegister ? 'Не короче 6 символов' : 'Твой пароль'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={showPassword ? `${styles.eye} ${styles.eyeOn}` : styles.eye}
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((v) => !v)}
              >
                <EyeIcon />
              </button>
            </span>
          </label>

          {isRegister && (
            <label className={styles.agree}>
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>Принимаю условия сервиса и политику конфиденциальности</span>
            </label>
          )}

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" fullWidth disabled={!canSubmit} iconRight={<ArrowRightIcon />}>
            {isLoading ? 'Секунду…' : isRegister ? 'Продолжить' : 'Войти'}
          </Button>
        </form>

        {isRegister && <p className={styles.next}>Дальше тест из 28 вопросов: по нему подберём силуэты и цвета</p>}

        {onDemo && isDemoAvailable() && (
          <div className={styles.demo}>
            <p className={styles.demoTitle}>Служебный вход без сервера</p>
            <p className={styles.demoText}>Данные хранятся только на этом устройстве. Для проверки экранов и показа.</p>
            <div className={styles.demoButtons}>
              <button type="button" className={styles.demoBtn} onClick={() => onDemo(true)}>
                Демо с готовым типажом
              </button>
              <button type="button" className={styles.demoBtn} onClick={() => onDemo(false)}>
                Демо с нуля
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default AuthPage
