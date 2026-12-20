import React from 'react'
import Header from './header/Header'
import Footer from './footer/Footer'
import styles from './Layout.module.scss'
import type { AuthUser } from './auth/AuthModal'
import { TabBar, type TabKey } from '../shared/ui'
import { BARE_VIEWS, type Navigate, type View } from '../app/navigation'

interface LayoutProps {
  children: React.ReactNode
  user: AuthUser | null
  activeView: View
  onNavigate: Navigate
}

// Какая вкладка нижнего меню горит на каком экране
const TAB_FOR_VIEW: Partial<Record<View, TabKey>> = {
  home: 'home',
  wardrobe: 'wardrobe',
  assistant: 'assistant',
  articles: 'articles',
  article: 'articles',
  profile: 'profile',
}

/**
 * Оболочка экранов.
 * Телефон: без шапки, снизу стеклянное меню. Компьютер: шапка с разделами и подвал.
 * Экраны из BARE_VIEWS (тест, вход, магазин…) рисуются без оболочки: у них своя верхняя строка.
 */
const Layout: React.FC<LayoutProps> = ({ children, user, activeView, onNavigate }) => {
  if (BARE_VIEWS.includes(activeView)) {
    return <main className={styles.bare}>{children}</main>
  }

  // Гостю на приветствии меню не нужно: там одна главная кнопка
  const isGuestWelcome = !user && activeView === 'home'
  const activeTab = isGuestWelcome ? undefined : TAB_FOR_VIEW[activeView]

  return (
    <div className={styles.app}>
      <div className={styles.headerDesktopOnly}>
        <Header user={user} activeView={activeView} onNavigate={onNavigate} />
      </div>
      <main className={activeTab ? `${styles.main} ${styles.withTabBar}` : styles.main}>{children}</main>
      <div className={styles.footerDesktopOnly}>
        <Footer onNavigate={onNavigate} />
      </div>
      {activeTab ? <TabBar active={activeTab} onNavigate={(to) => onNavigate(to)} /> : null}
    </div>
  )
}

export default Layout
