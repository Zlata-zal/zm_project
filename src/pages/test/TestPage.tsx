import React, { useState } from 'react'
import { steps } from './TestQw'
import { calculateResult } from '../../features/analuzeTest/CalculateResalts'
import type { StepOption, KibbeResult, StepLayer } from './types'
import { ArrowLeftIcon, ArrowRightIcon, Button, CheckIcon, CloseIcon, IconButton } from '../../shared/ui'
import styles from './TestPage.module.scss'

interface TestPageProps {
  onBack?: () => void
  onFinish?: (result: KibbeResult) => void
}

const LAYERS: { key: StepLayer; roman: string; label: string }[] = [
  { key: 'body', roman: 'i', label: 'фигура' },
  { key: 'face', roman: 'ii', label: 'лицо' },
  { key: 'colour', roman: 'iii', label: 'цвет' },
  { key: 'aesthetic', roman: 'iv', label: 'эстетика' },
]

const LETTERS = ['А', 'Б', 'В', 'Г', 'Д', 'Е']

const TestPage: React.FC<TestPageProps> = ({ onBack, onFinish }) => {
  const [stepIndex, setStepIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, StepOption>>({})

  const step = steps[stepIndex]
  const isLast = stepIndex === steps.length - 1
  const selectedAnswer = answers[step.id]
  const layerIndex = Math.max(0, LAYERS.findIndex((l) => l.key === step.layer))
  const layer = LAYERS[layerIndex]

  // Прогресс внутри каждой из четырёх частей: полоска на часть
  const layerProgress = LAYERS.map((l) => {
    const inLayer = steps.filter((s) => s.layer === l.key)
    const done = inLayer.filter((s) => steps.indexOf(s) < stepIndex || (s.id === step.id && selectedAnswer)).length
    return inLayer.length ? done / inLayer.length : 0
  })

  const handleSelect = (option: StepOption) => {
    setAnswers((prev) => ({ ...prev, [step.id]: option }))
  }

  const handleNext = () => {
    if (!selectedAnswer) return
    if (isLast) {
      const allAnswers = Object.values(answers)
      const layersCompleted = Array.from(new Set(steps.filter((s) => answers[s.id]).map((s) => s.layer))) as StepLayer[]
      const result = calculateResult(allAnswers, layersCompleted)
      onFinish?.(result)
    } else {
      setStepIndex((i) => i + 1)
      window.scrollTo({ top: 0 })
    }
  }

  const handleBack = () => {
    if (stepIndex > 0) setStepIndex((i) => i - 1)
    else onBack?.()
  }

  return (
    <section className={styles.screen}>
      <header className={styles.top}>
        <div className={styles.topRow}>
          <IconButton label="Выйти из теста" icon={<CloseIcon />} onClick={onBack} />
          <span className={styles.counter}>
            <b>{stepIndex + 1}</b> / {steps.length}
          </span>
        </div>
        <div className={styles.progress} aria-hidden="true">
          {LAYERS.map((l, i) => (
            <span key={l.key} className={styles.progressTrack}>
              <span className={styles.progressFill} style={{ width: `${Math.round(layerProgress[i] * 100)}%` }} />
            </span>
          ))}
        </div>
      </header>

      <div className={styles.body}>
        <div className={styles.question}>
          <p className={styles.part}>
            {layer.roman} · {layer.label}
            {step.label ? ` · ${step.label.replace(/^Шаг\s*\d+\s*·\s*/i, '').toLowerCase()}` : ''}
          </p>
          <h1 className={styles.title}>{step.title}</h1>
          {step.subtitle && <p className={styles.subtitle}>{step.subtitle}</p>}
        </div>

        <div className={styles.options} role="radiogroup" aria-label={step.title}>
          {step.options.map((option, index) => {
            const isSelected = selectedAnswer?.label === option.label
            return (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={isSelected ? `${styles.option} ${styles.optionOn}` : styles.option}
                onClick={() => handleSelect(option)}
              >
                <span className={styles.letter}>{isSelected ? <CheckIcon size={14} /> : LETTERS[index] ?? index + 1}</span>
                <span className={styles.optionText}>{option.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <footer className={styles.nav}>
        <Button variant="glass" onClick={handleBack} className={styles.navBack}>
          <ArrowLeftIcon size={16} /> {stepIndex === 0 ? 'Выйти' : 'Назад'}
        </Button>
        <Button onClick={handleNext} disabled={!selectedAnswer} iconRight={<ArrowRightIcon />} className={styles.navNext}>
          {isLast ? 'Узнать результат' : 'Далее'}
        </Button>
      </footer>
    </section>
  )
}

export default TestPage
