// Все экраны приложения ZM. Переходы между ними делает App через setActiveView.
export type View =
  | 'onboarding' // первый запуск: три слайда знакомства
  | 'auth' // вход и регистрация
  | 'home' // гость: приветствие с тестом; вошедший: «Сегодня»
  | 'test'
  | 'result' // «Твой типаж»
  | 'wardrobe'
  | 'articles'
  | 'article'
  | 'profile'
  | 'assistant' // ИИ-стилист
  | 'store' // стилист в примерочной (демо)
  | 'fitting' // вещи в примерочную (демо)
  | 'staff' // экран консультанта (демо)

export type Navigate = (to: View) => void

// Экраны без шапки, нижнего меню и подвала: у них своя верхняя строка
export const BARE_VIEWS: View[] = ['onboarding', 'auth', 'test', 'result', 'store', 'fitting', 'staff']
