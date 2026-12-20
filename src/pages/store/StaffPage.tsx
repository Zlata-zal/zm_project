import { TopBar } from '../../shared/ui'
import { things } from '../../shared/lib/plural'
import { WHERE_LABEL, productById, useFittingRequest } from './storeDemo'
import styles from './Store.module.scss'

interface StaffPageProps {
  onBack: () => void
}

/** Экран консультанта: заказы в примерочные (демо). Открой во второй вкладке, чтобы видеть оба экрана сразу */
const StaffPage = ({ onBack }: StaffPageProps) => {
  const [request, setRequest] = useFittingRequest()
  const active = request && request.status !== 'delivered' ? 1 : 0

  const statusText = !request
    ? ''
    : request.status === 'sent'
      ? 'новый'
      : request.status === 'accepted'
        ? 'у тебя в работе'
        : 'доставлено'

  return (
    <section className={`${styles.screen} ${styles.staff}`}>
      <div className={styles.inner}>
        <TopBar onBack={onBack} title={<span className={styles.staffTitle}>ZM · магазин <small>консультант</small></span>} />

        <header className={styles.staffHead}>
          <h1 className={styles.title}>Заказы в примерочные</h1>
          <span className={styles.staffCount}>{active ? `${active} активный` : 'нет активных'}</span>
        </header>

        {request ? (
          <article className={request.status === 'sent' ? `${styles.order} ${styles.orderNew}` : styles.order}>
            <div className={styles.orderHead}>
              <span className={styles.roomBadge}>№ {request.room}</span>
              <div>
                <b>
                  Примерочная №{request.room} · {things(request.lines.length)}
                </b>
                <small>образ «{request.lookName}» от ИИ-стилиста</small>
              </div>
              <span className={styles.orderStatus}>{statusText}</span>
            </div>

            <ul className={styles.orderLines}>
              {request.lines.map((line) => {
                const p = productById(line.productId)
                if (!p) return null
                const where = p.sizes.find((s) => s.label === line.size)?.where
                return (
                  <li key={line.productId}>
                    <span>{p.name}</span>
                    <b>{line.size}</b>
                    <small className={where === 'stock' ? styles.whereStock : undefined}>{where ? WHERE_LABEL[where] : ''}</small>
                  </li>
                )
              })}
            </ul>

            {request.comment && <p className={styles.orderComment}>«{request.comment}»</p>}

            {request.status === 'sent' && (
              <button type="button" className={styles.staffBtn} onClick={() => setRequest({ ...request, status: 'accepted' })}>
                Принять заказ
              </button>
            )}
            {request.status === 'accepted' && (
              <button type="button" className={styles.staffBtn} onClick={() => setRequest({ ...request, status: 'delivered' })}>
                Отнёс в примерочную
              </button>
            )}
            {request.status === 'delivered' && <p className={styles.orderDone}>Готово. Покупатель видит, что вещи у него.</p>}
          </article>
        ) : (
          <p className={styles.lead}>Новых заказов нет. Отправь запрос с экрана покупателя, и он появится здесь.</p>
        )}

        <article className={`${styles.order} ${styles.orderMuted}`}>
          <div className={styles.orderHead}>
            <span className={styles.roomBadge}>№ 2</span>
            <div>
              <b>Примерочная №2 · 1 вещь</b>
              <small>льняная рубашка · L</small>
            </div>
            <span className={styles.orderStatus}>в работе у Анны</span>
          </div>
        </article>
        <article className={`${styles.order} ${styles.orderMuted}`}>
          <div className={styles.orderHead}>
            <span className={styles.roomBadge}>№ 7</span>
            <div>
              <b>Примерочная №7 · 2 вещи</b>
              <small>платье с запахом · S, серьги</small>
            </div>
            <span className={styles.orderStatus}>выполнено</span>
          </div>
        </article>
      </div>
    </section>
  )
}

export default StaffPage
