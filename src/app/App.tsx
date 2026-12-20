import React, { useEffect, useState } from 'react'
import Layout from '../widgets/Layout'
import type { AuthUser } from '../widgets/auth/AuthModal'
import type { KibbeResult } from '../pages/test/types'
import { getCurrentUser, logout, saveTestResult } from '../services/auth'
import type { View } from './navigation'
import { endDemo, isDemoUser, loadDemoUser, saveDemoResult, startDemo } from '../services/demo'

import OnboardingPage, { ONBOARDED_KEY, markOnboarded } from '../pages/onboarding/OnboardingPage'
import AuthPage, { type AuthMode } from '../pages/auth/AuthPage'
import WelcomePage from '../pages/welcome/WelcomePage'
import TodayPage from '../pages/today/TodayPage'
import TestPage from '../pages/test/TestPage'
import ResultPage from '../pages/result/ResultPage'
import WardrobePage from '../pages/wardrobe/WardrobePage'
import ArticlesPage from '../pages/article/ArticlesPage'
import ArticlePage from '../pages/article/ArticlePage'
import Profile from '../pages/account/Profile'
import AssistantPage from '../pages/assistant/AssistantPage'
import StorePage from '../pages/store/StorePage'
import FittingPage from '../pages/store/FittingPage'
import StaffPage from '../pages/store/StaffPage'
import { fullArticles } from '../pages/article/ArticleData'

const PENDING_RESULT_KEY = 'zm_pending_result'
const NEEDS_ACCOUNT: View[] = ['wardrobe', 'profile']

const readPendingResult = (): KibbeResult | null => {
  try {
    const raw = localStorage.getItem(PENDING_RESULT_KEY)
    return raw ? (JSON.parse(raw) as KibbeResult) : null
  } catch {
    return null
  }
}

// Первый запуск: нет отметки о знакомстве и нет сохранённого пользователя
const firstView = (): View => {
  try {
    if (!localStorage.getItem(ONBOARDED_KEY) && !localStorage.getItem('zm_user_data')) return 'onboarding'
  } catch {
    // без хранилища просто открываем главную
  }
  return 'home'
}

const App: React.FC = () => {
  const [view, setView] = useState<View>(firstView)
  const [user, setUser] = useState<AuthUser | null>(loadDemoUser)
  const [currentArticleId, setCurrentArticleId] = useState<string | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode>('register')
  // Куда вернуться после входа, после результата и с экранов магазина
  const [afterAuth, setAfterAuth] = useState<View>('home')
  const [backFromStore, setBackFromStore] = useState<View>('home')
  const [pendingResult, setPendingResult] = useState<KibbeResult | null>(readPendingResult)

  useEffect(() => {
    if (loadDemoUser()) return // в демо сервер не спрашиваем
    getCurrentUser()
      .then((current) => current && setUser(current))
      .catch((err) => console.error('Не удалось загрузить пользователя:', err))
  }, [])

  const go = (to: View) => {
    if (!user && NEEDS_ACCOUNT.includes(to)) {
      setAfterAuth(to)
      setAuthMode('register')
      setView('auth')
    } else {
      if (to === 'store' && view !== 'fitting' && view !== 'staff') setBackFromStore(view)
      setView(to)
    }
    window.scrollTo({ top: 0 })
  }

  const openAuth = (mode: AuthMode, then: View = 'home') => {
    setAuthMode(mode)
    setAfterAuth(then)
    setView('auth')
  }

  const openArticle = (id: string) => {
    setCurrentArticleId(id)
    setView('article')
    window.scrollTo({ top: 0 })
  }

  const handleAuthSuccess = async ({ user: nextUser, mode }: { user: AuthUser; mode: AuthMode }) => {
    setUser(nextUser)
    // Результат теста, пройденного до регистрации, сохраняем в аккаунт
    if (pendingResult && !nextUser.kibbeResult) {
      try {
        const updated = await saveTestResult(pendingResult)
        setUser(updated)
        localStorage.removeItem(PENDING_RESULT_KEY)
        setPendingResult(null)
        setView('result')
        return
      } catch (err) {
        console.error('Не удалось сохранить результат:', err)
      }
    }
    if (mode === 'register' && !nextUser.kibbeResult && afterAuth === 'home') setView('test')
    else setView(afterAuth)
  }

  const handleDemo = (filled: boolean) => {
    markOnboarded()
    const demoUser = startDemo(filled)
    if (!filled && pendingResult) {
      // тест, пройденный гостем, сразу попадает в демо-аккаунт
      setUser(saveDemoResult(demoUser, pendingResult))
      localStorage.removeItem(PENDING_RESULT_KEY)
      setPendingResult(null)
      setView('result')
      return
    }
    setUser(demoUser)
    setView(filled ? 'home' : 'test')
    window.scrollTo({ top: 0 })
  }

  const handleTestFinish = async (result: KibbeResult) => {
    if (user && isDemoUser(user)) {
      setUser(saveDemoResult(user, result))
      setView('result')
      window.scrollTo({ top: 0 })
      return
    }
    if (!user) {
      try {
        localStorage.setItem(PENDING_RESULT_KEY, JSON.stringify(result))
      } catch {
        // без хранилища результат живёт до перезагрузки
      }
      setPendingResult(result)
      setView('result')
      return
    }
    try {
      setUser(await saveTestResult(result))
    } catch (err) {
      console.error('Не удалось сохранить результат:', err)
      setPendingResult(result)
    }
    setView('result')
    window.scrollTo({ top: 0 })
  }

  const handleLogout = () => {
    if (isDemoUser(user)) endDemo()
    else logout()
    setUser(null)
    setView('home')
  }

  const renderScreen = () => {
    switch (view) {
      case 'onboarding':
        return <OnboardingPage onDone={() => setView('home')} onLogin={() => openAuth('login')} />

      case 'auth':
        return <AuthPage key={authMode} initialMode={authMode} onBack={() => setView(afterAuth === 'home' || NEEDS_ACCOUNT.includes(afterAuth) ? 'home' : afterAuth)} onSuccess={handleAuthSuccess} onDemo={handleDemo} />

      case 'test':
        return <TestPage onBack={() => setView('home')} onFinish={handleTestFinish} />

      case 'result': {
        const result = user?.kibbeResult ?? pendingResult
        if (!result) return <TestPage onBack={() => setView('home')} onFinish={handleTestFinish} />
        return (
          <ResultPage
            result={result}
            isGuest={!user}
            onBack={() => setView(user ? 'profile' : 'home')}
            onSave={() => openAuth('register', 'result')}
            onRetake={() => setView('test')}
            onOpenWardrobe={() => go('wardrobe')}
            onAskAssistant={() => go('assistant')}
          />
        )
      }

      case 'wardrobe':
        return <WardrobePage user={user} onAskAssistant={() => go('assistant')} onStartTest={() => go('test')} />

      case 'assistant':
        return <AssistantPage user={user} onStartTest={() => go('test')} onOpenWardrobe={() => go('wardrobe')} />

      case 'articles':
        return <ArticlesPage user={user} onOpenArticle={openArticle} />

      case 'article': {
        const article = fullArticles.find((a) => a.id === currentArticleId)
        if (!article) return <ArticlesPage user={user} onOpenArticle={openArticle} />
        const related = fullArticles.filter((a) => a.id !== article.id && a.category === article.category).slice(0, 3)
        return <ArticlePage article={article} related={related} onBack={() => setView('articles')} onOpenArticle={openArticle} />
      }

      case 'profile':
        if (!user) return null
        return (
          <Profile
            user={user}
            onLogout={handleLogout}
            onOpenWardrobe={() => go('wardrobe')}
            onOpenResult={() => go('result')}
            onRefine={() => go('test')}
            onAskAssistant={() => go('assistant')}
            onOpenStore={() => go('store')}
          />
        )

      case 'store':
        return <StorePage user={user} onBack={() => setView(backFromStore)} onBringToRoom={() => go('fitting')} />

      case 'fitting':
        return <FittingPage onBack={() => setView('store')} onOpenStaff={() => go('staff')} />

      case 'staff':
        return <StaffPage onBack={() => setView('fitting')} />

      case 'home':
      default:
        return user ? (
          <TodayPage user={user} onNavigate={go} onStartTest={() => go('test')} onOpenArticle={openArticle} />
        ) : (
          <WelcomePage
            onStartTest={() => go('test')}
            onLogin={() => openAuth('login')}
            onOpenAssistant={() => go('assistant')}
            onOpenStore={() => go('store')}
          />
        )
    }
  }

  return (
    <Layout user={user} activeView={view} onNavigate={go}>
      {renderScreen()}
    </Layout>
  )
}

export default App
