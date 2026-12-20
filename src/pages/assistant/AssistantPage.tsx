import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { AuthUser } from '../../services/auth'
import type { WardrobeItem } from '../wardrobe/types'
import { getItems, saveLook } from '../wardrobe/wardrobeStorage'
import { CameraIcon, SendIcon, SparkleIcon } from '../../shared/ui'
import { things } from '../../shared/lib/plural'
import { answer, type StylistReply } from './stylistEngine'
import styles from './AssistantPage.module.scss'

interface AssistantPageProps {
  user: AuthUser | null
  onStartTest: () => void
  onOpenWardrobe: () => void
}

type Message =
  | { id: number; from: 'user'; text: string }
  | { id: number; from: 'bot'; reply: StylistReply; question: string; saved?: boolean }

const PROMPTS = ['Что надеть на работу?', 'Образ на свидание', 'Собраться в поездку', 'Вечер в театре, на улице холодно']

/** ИИ-стилист: чат с подсказками под типаж, сезон и повод */
const AssistantPage = ({ user, onStartTest, onOpenWardrobe }: AssistantPageProps) => {
  const [items, setItems] = useState<WardrobeItem[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const nextId = useRef(1)
  const endRef = useRef<HTMLDivElement>(null)
  const result = user?.kibbeResult

  useEffect(() => {
    getItems().then(setItems)
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, typing])

  const ask = (question: string, variant = 0) => {
    const text = question.trim()
    if (!text || typing) return
    setMessages((m) => [...m, { id: nextId.current++, from: 'user', text }])
    setDraft('')
    setTyping(true)
    // Небольшая пауза, чтобы ответ не появлялся мгновенно
    window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, from: 'bot', reply: answer(text, result, items, variant), question: text }])
      setTyping(false)
    }, 650)
  }

  const another = (msg: Extract<Message, { from: 'bot' }>) => {
    const variant = messages.filter((m) => m.from === 'bot' && m.question === msg.question).length
    setTyping(true)
    window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, from: 'bot', reply: answer(msg.question, result, items, variant), question: msg.question }])
      setTyping(false)
    }, 500)
  }

  const save = async (msg: Extract<Message, { from: 'bot' }>) => {
    const look = msg.reply.look
    if (!look || msg.saved) return
    await saveLook({ name: look.name, description: msg.reply.text, itemIds: look.items.map((i) => i.id) })
    setMessages((m) => m.map((x) => (x.id === msg.id ? { ...x, saved: true } : x)))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(draft)
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <span className={styles.badge}>
          <SparkleIcon size={22} />
        </span>
        <div>
          <h1 className={styles.title}>ИИ-стилист</h1>
          <p className={styles.sub}>{result ? `знает твой типаж ${result.bodyTypeName} и гардероб` : 'подскажет образ под повод и сезон'}</p>
        </div>
      </header>

      <div className={styles.chat} aria-live="polite">
        {messages.length === 0 && (
          <div className={styles.intro}>
            <p className={styles.bubbleBot}>
              Привет{user?.name ? `, ${user.name}` : ''}! Напиши, куда собираешься и какая погода, и я соберу образ
              {items.length >= 2 ? ' из твоих вещей' : ''}.
            </p>
            {!result && (
              <button type="button" className={styles.inlineCta} onClick={onStartTest}>
                Сначала пройти тест, чтобы советы были точнее
              </button>
            )}
          </div>
        )}

        {messages.map((msg) =>
          msg.from === 'user' ? (
            <p key={msg.id} className={styles.bubbleUser}>
              {msg.text}
            </p>
          ) : (
            <div key={msg.id} className={styles.botBlock}>
              <p className={styles.bubbleBot}>{msg.reply.text}</p>
              {msg.reply.look && (
                <article className={styles.lookCard}>
                  <div className={styles.lookHead}>
                    <b>Образ «{msg.reply.look.name}»</b>
                    <small>{things(msg.reply.look.items.length)} из твоего гардероба</small>
                  </div>
                  <div className={styles.lookItems}>
                    {msg.reply.look.items.map((item) => (
                      <span key={item.id} className={styles.lookItem} style={{ background: `${item.colour}1f` }} title={item.title}>
                        <img src={item.photo} alt={item.title} />
                      </span>
                    ))}
                  </div>
                  <div className={styles.lookActions}>
                    <button type="button" className={styles.primarySmall} onClick={() => save(msg)} disabled={msg.saved}>
                      {msg.saved ? 'Сохранено' : 'Сохранить образ'}
                    </button>
                    <button type="button" className={styles.ghostSmall} onClick={() => another(msg)}>
                      Другой вариант
                    </button>
                  </div>
                </article>
              )}
              {(msg.reply.suggestTest || msg.reply.suggestWardrobe) && (
                <div className={styles.followUps}>
                  {msg.reply.suggestTest && (
                    <button type="button" className={styles.ghostSmall} onClick={onStartTest}>
                      Пройти тест
                    </button>
                  )}
                  {msg.reply.suggestWardrobe && user && (
                    <button type="button" className={styles.ghostSmall} onClick={onOpenWardrobe}>
                      Добавить вещи
                    </button>
                  )}
                </div>
              )}
            </div>
          ),
        )}

        {typing && (
          <p className={`${styles.bubbleBot} ${styles.typing}`} aria-label="Стилист печатает">
            <span />
            <span />
            <span />
          </p>
        )}
        <div ref={endRef} />
      </div>

      <div className={styles.composer}>
        <div className={styles.prompts}>
          {PROMPTS.map((p) => (
            <button key={p} type="button" className={styles.prompt} onClick={() => ask(p)} disabled={typing}>
              {p}
            </button>
          ))}
        </div>
        <form className={styles.inputRow} onSubmit={onSubmit}>
          <button type="button" className={styles.iconBtn} aria-label="Фото вещи скоро" title="Фото вещи скоро" disabled>
            <CameraIcon />
          </button>
          <input
            className={styles.input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Куда идёшь сегодня?"
            aria-label="Вопрос стилисту"
          />
          <button type="submit" className={styles.send} aria-label="Отправить" disabled={!draft.trim() || typing}>
            <SendIcon />
          </button>
        </form>
        <p className={styles.note}>Пока ответы собираются по правилам ZM, нейросеть подключим позже</p>
      </div>
    </div>
  )
}

export default AssistantPage
