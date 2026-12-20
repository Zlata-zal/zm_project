import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../assets/styles/zm/theme.scss'
import { UiKitPage } from './UiKitPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UiKitPage />
  </StrictMode>,
)
