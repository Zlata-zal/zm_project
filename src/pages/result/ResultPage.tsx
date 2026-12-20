import { useState } from 'react'
import type { KibbeResult } from '../test/types'
import { ArrowRightIcon, Button, Chip, CheckIcon, CloseIcon, SegmentedControl, SparkleIcon, TopBar } from '../../shared/ui'
import { getStyleGuide } from './styleGuide'
import styles from './ResultPage.module.scss'

type Tab = 'silhouette' | 'palette' | 'fabrics'

const TABS: { value: Tab; label: string }[] = [
  { value: 'silhouette', label: 'Силуэты' },
  { value: 'palette', label: 'Палитра' },
  { value: 'fabrics', label: 'Ткани' },
]

interface ResultPageProps {
  result: KibbeResult
  /** Гость: результат пока лежит в браузере, предлагаем сохранить через регистрацию */
  isGuest: boolean
  onBack: () => void
  onSave: () => void
  onRetake: () => void
  onOpenWardrobe: () => void
  onAskAssistant: () => void
}

/** «Твой типаж»: результат теста с вкладками силуэтов, палитры и тканей */
const ResultPage = ({ result, isGuest, onBack, onSave, onRetake, onOpenWardrobe, onAskAssistant }: ResultPageProps) => {
  const [tab, setTab] = useState<Tab>('silhouette')
  const guide = getStyleGuide(result.bodyPrimary, result.bodySecondary)

  const facts = [
    { label: 'Лицо', value: result.faceTypeName },
    { label: 'Цветотип', value: result.colourSeasonName },
    { label: 'Эстетика', value: result.aestheticName },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value))

  return (
    <section className={styles.screen}>
      <div className={styles.inner}>
        <TopBar onBack={onBack} title="Твой результат" />

        <div className={styles.grid}>
          <div className={styles.col}>
            <article className={styles.hero}>
              <span className={styles.heroGlow} aria-hidden="true" />
              <p className={styles.heroEyebrow}>глава {result.bodyChapter} · типаж</p>
              <h1 className={styles.heroTitle}>{result.bodyTypeName}</h1>
              <p className={styles.heroText}>{result.bodyDescription}</p>
              {result.bodyTraits?.length > 0 && (
                <div className={styles.heroChips}>
                  {result.bodyTraits.map((trait) => (
                    <span key={trait} className={styles.heroChip}>
                      {trait}
                    </span>
                  ))}
                </div>
              )}
            </article>

            {facts.length > 0 && (
              <div className={styles.facts}>
                {facts.map((f) => (
                  <div key={f.label} className={styles.fact}>
                    <span className={styles.factLabel}>{f.label}</span>
                    <span className={styles.factValue}>{f.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.col}>
            <SegmentedControl options={TABS} value={tab} onChange={setTab} ariaLabel="Раздел результата" />

            <div className={styles.panel} role="tabpanel">
              {tab === 'silhouette' && guide && (
                <div className={styles.lists}>
                  <div>
                    <h2 className={styles.listTitle}>Идёт</h2>
                    <ul className={styles.list}>
                      {guide.good.map((g) => (
                        <li key={g}>
                          <span className={`${styles.mark} ${styles.markYes}`}>
                            <CheckIcon size={12} />
                          </span>
                          {g}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h2 className={styles.listTitle}>Избегать</h2>
                    <ul className={styles.list}>
                      {guide.avoid.map((a) => (
                        <li key={a}>
                          <span className={`${styles.mark} ${styles.markNo}`}>
                            <CloseIcon size={12} />
                          </span>
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {tab === 'palette' &&
                (result.colourPalette?.length ? (
                  <div className={styles.paletteBlock}>
                    <div className={styles.swatches}>
                      {result.colourPalette.map((hex) => (
                        <span key={hex} className={styles.swatch}>
                          <span className={styles.swatchColor} style={{ background: hex }} />
                          <span className={styles.swatchHex}>{hex.toUpperCase()}</span>
                        </span>
                      ))}
                    </div>
                    {result.colourDescription && <p className={styles.panelText}>{result.colourDescription}</p>}
                  </div>
                ) : (
                  <p className={styles.panelText}>Палитра появится, когда ответишь на вопросы о цвете.</p>
                ))}

              {tab === 'fabrics' && guide && (
                <div className={styles.paletteBlock}>
                  <div className={styles.fabricChips}>
                    {guide.fabrics.map((f) => (
                      <Chip key={f} tone="aqua">
                        {f}
                      </Chip>
                    ))}
                  </div>
                  {result.aestheticDescription && (
                    <p className={styles.panelText}>
                      <b>{result.aestheticName}.</b> {result.aestheticDescription}
                    </p>
                  )}
                </div>
              )}
            </div>

            <button type="button" className={styles.assistantCard} onClick={onAskAssistant}>
              <span className={styles.assistantIcon}>
                <SparkleIcon size={20} />
              </span>
              <span className={styles.assistantText}>
                <b>Собрать образ с ИИ-стилистом</b>
                <small>на работу, вечер или поездку под твой типаж</small>
              </span>
              <ArrowRightIcon />
            </button>

            <div className={styles.actions}>
              {isGuest ? (
                <>
                  <Button size="lg" fullWidth iconRight={<ArrowRightIcon />} onClick={onSave}>
                    Сохранить результат
                  </Button>
                  <p className={styles.note}>Создай аккаунт, чтобы типаж не потерялся и открылся гардероб</p>
                </>
              ) : (
                <Button size="lg" fullWidth iconRight={<ArrowRightIcon />} onClick={onOpenWardrobe}>
                  Перейти в гардероб
                </Button>
              )}
              <button type="button" className={styles.retake} onClick={onRetake}>
                Пройти тест заново
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ResultPage
