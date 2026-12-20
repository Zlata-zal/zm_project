import { useState } from 'react'
import { Button, CheckIcon, TopBar } from '../../shared/ui'
import { things } from '../../shared/lib/plural'
import { STORE, WHERE_LABEL, loadCart, productById, useFittingRequest, type RequestStatus } from './storeDemo'
import styles from './Store.module.scss'

interface FittingPageProps {
  onBack: () => void
  onOpenStaff: () => void
}

const STATUS_STEPS: { status: RequestStatus; label: string }[] = [
  { status: 'sent', label: 'Запрос отправлен' },
  { status: 'accepted', label: 'Консультант принял и несёт вещи' },
  { status: 'delivered', label: 'Вещи у тебя в примерочной' },
]

/** Вещи в примерочную: номер кабинки, комментарий и статус запроса (демо) */
const FittingPage = ({ onBack, onOpenStaff }: FittingPageProps) => {
  const [request, setRequest] = useFittingRequest()
  const cart = loadCart()
  const lines = request?.lines ?? cart?.lines ?? []
  const [room, setRoom] = useState(request?.room ?? STORE.room)
  const [comment, setComment] = useState(request?.comment ?? '')

  const sent = Boolean(request)
  const statusIndex = request ? STATUS_STEPS.findIndex((s) => s.status === request.status) : -1

  const send = () => {
    setRequest({
      room,
      lines,
      lookName: cart?.lookName ?? 'Образ',
      comment: comment.trim(),
      status: 'sent',
      createdAt: new Date().toISOString(),
    })
  }

  return (
    <section className={styles.screen}>
      <div className={styles.inner}>
        <TopBar onBack={onBack} title="Вещи в примерочную" />

        {lines.length === 0 ? (
          <p className={styles.lead}>Сначала выбери образ в примерочной.</p>
        ) : (
          <div className={styles.lines}>
            {lines.map((line) => {
              const p = productById(line.productId)
              if (!p) return null
              const where = p.sizes.find((s) => s.label === line.size)?.where
              return (
                <div key={line.productId} className={styles.line}>
                  <img src={p.photo} alt="" />
                  <span className={styles.lineBody}>
                    <b>{p.name}</b>
                    <small>{where ? WHERE_LABEL[where] : ''}</small>
                  </span>
                  <span className={styles.lineSize}>{line.size}</span>
                </div>
              )
            })}
          </div>
        )}

        <div className={styles.roomCard}>
          <div>
            <b>Номер примерочной</b>
            <small>взят из QR-кода, можно поменять</small>
          </div>
          <div className={styles.stepper}>
            <button type="button" aria-label="Меньше" disabled={sent || room <= 1} onClick={() => setRoom((r) => r - 1)}>
              −
            </button>
            <output aria-live="polite">{room}</output>
            <button type="button" aria-label="Больше" disabled={sent || room >= 20} onClick={() => setRoom((r) => r + 1)}>
              +
            </button>
          </div>
        </div>

        <label className={styles.field}>
          <span className={styles.label}>Комментарий консультанту</span>
          <textarea
            className={styles.textarea}
            rows={2}
            placeholder="Например: принесите ещё S на всякий случай"
            value={comment}
            disabled={sent}
            onChange={(e) => setComment(e.target.value)}
          />
        </label>

        {sent && (
          <ol className={styles.timeline} aria-label="Статус запроса">
            {STATUS_STEPS.map((s, i) => (
              <li key={s.status} className={i <= statusIndex ? `${styles.tlItem} ${styles.tlDone}` : styles.tlItem}>
                <span className={styles.tlDot}>{i <= statusIndex ? <CheckIcon size={12} /> : null}</span>
                {s.label}
                {s.status === 'accepted' && i <= statusIndex && <small> · примерочная №{request?.room}</small>}
              </li>
            ))}
          </ol>
        )}

        <button type="button" className={styles.staffLink} onClick={onOpenStaff}>
          Как это видит консультант →
        </button>
      </div>

      <footer className={styles.bottom}>
        <div className={styles.bottomInner}>
          {!sent ? (
            <Button size="lg" fullWidth onClick={send} disabled={lines.length === 0}>
              Позвать консультанта · {things(lines.length)}
            </Button>
          ) : request?.status === 'delivered' ? (
            <Button size="lg" fullWidth variant="glass" onClick={() => setRequest(null)}>
              Готово, закрыть запрос
            </Button>
          ) : (
            <Button size="lg" fullWidth variant="glass" onClick={() => setRequest(null)}>
              Отменить запрос
            </Button>
          )}
        </div>
      </footer>
    </section>
  )
}

export default FittingPage
