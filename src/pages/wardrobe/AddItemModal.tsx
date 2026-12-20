import React, { useState } from 'react'
import styles from './AddItemModal.module.scss'
import type { WardrobeCategory, WardrobeItem } from './types'
import { categoryLabelsSingular } from './types'
import { Button, CameraIcon, CloseIcon, IconButton } from '../../shared/ui'
import { removeImageBackground, blobToBase64, compressImage, extractDominantColour } from '../wardrobe/imageProcessing'

interface AddItemModalProps {
  onClose: () => void
  onSave: (item: Omit<WardrobeItem, 'id' | 'addedAt'>) => void
}

// Пресеты цветов
const COLOUR_PRESETS = [
  '#5c1e1f', '#2c1810', '#383d41', '#000000',
  '#c9a96e', '#d8c4a8', '#efead4', '#ffffff',
  '#c4988a', '#963132', '#7f4f24', '#4a3018',
  '#2e0a0b', '#555e63', '#8e979e', '#a8a59a',
]

const AddItemModal: React.FC<AddItemModalProps> = ({ onClose, onSave }) => {
  const [photo, setPhoto] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<WardrobeCategory>('dress')
  const [colour, setColour] = useState('#5c1e1f')
  const [brand, setBrand] = useState('')
  const [notes, setNotes] = useState('')

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setProcessing(true)
    setProgress(0)

    try {
      // Шаг 1: удаляем фон
      const blob = await removeImageBackground(file, (p) => setProgress(p))

      // Шаг 2: конвертируем в base64
      const base64 = await blobToBase64(blob)

      // Шаг 3: сжимаем до 400px
      const compressed = await compressImage(base64, 400)

      setPhoto(compressed)

      // Шаг 4: пытаемся определить цвет автоматически
      try {
        const dominantColour = await extractDominantColour(compressed)
        setColour(dominantColour)
      } catch {
        // Игнорируем, оставляем дефолтный цвет
      }
    } catch (err) {
      console.error('Ошибка обработки фото:', err)
      alert('Не удалось обработать фото. Попробуй другое.')
    } finally {
      setProcessing(false)
    }
  }

  const handleSave = () => {
    if (!photo) {
      alert('Сначала загрузи фото')
      return
    }
    if (!title.trim()) {
      alert('Введи название вещи')
      return
    }

    onSave({
      title: title.trim(),
      category,
      photo,
      colour,
      brand: brand.trim() || undefined,
      notes: notes.trim() || undefined,
    })
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="add-item-title" onClick={(e) => e.stopPropagation()}>
        <div className={styles.handle} aria-hidden="true" />
        <div className={styles.head}>
          <h2 id="add-item-title" className={styles.title}>Новая вещь</h2>
          <IconButton label="Закрыть" icon={<CloseIcon />} tone="surface" onClick={onClose} />
        </div>

        <div className={styles.photoZone}>
          {processing ? (
            <div className={styles.processing} role="status">
              <div className={styles.spinner} />
              <p className={styles.processingText}>Убираем фон</p>
              <div className={styles.progressTrack}>
                <span className={styles.progressFill} style={{ width: `${progress}%` }} />
              </div>
              <p className={styles.processingMeta}>{progress}%</p>
            </div>
          ) : photo ? (
            <div className={styles.preview}>
              <img src={photo} alt="Фото вещи без фона" />
              <button type="button" className={styles.previewRetake} onClick={() => setPhoto(null)}>
                Переснять
              </button>
            </div>
          ) : (
            <label className={styles.upload}>
              <input type="file" accept="image/*" onChange={handleFileSelect} className={styles.fileInput} />
              <span className={styles.uploadIcon}>
                <CameraIcon size={24} />
              </span>
              <span className={styles.uploadText}>
                <b>Загрузить или сфотографировать</b>
                <small>Фон уберём автоматически</small>
              </span>
            </label>
          )}
        </div>

        {!processing && (
          <>
            {!photo && (
              <ul className={styles.tips}>
                <li>однотонная поверхность</li>
                <li>дневной свет</li>
                <li>снимай прямо сверху</li>
              </ul>
            )}

            <label className={styles.field}>
              <span className={styles.label}>Название</span>
              <input
                type="text"
                className={styles.input}
                placeholder="Шёлковое платье миди"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <div className={styles.field}>
              <span className={styles.label}>Категория</span>
              <div className={styles.chips} role="radiogroup" aria-label="Категория">
                {(Object.keys(categoryLabelsSingular) as WardrobeCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="radio"
                    aria-checked={category === cat}
                    className={category === cat ? `${styles.chip} ${styles.chipOn}` : styles.chip}
                    onClick={() => setCategory(cat)}
                  >
                    {categoryLabelsSingular[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Основной цвет</span>
              <div className={styles.colours}>
                {COLOUR_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Цвет ${c}`}
                    aria-pressed={colour === c}
                    className={colour === c ? `${styles.swatch} ${styles.swatchOn}` : styles.swatch}
                    style={{ background: c }}
                    onClick={() => setColour(c)}
                  />
                ))}
              </div>
            </div>

            <div className={styles.row}>
              <label className={styles.field}>
                <span className={styles.label}>Бренд</span>
                <input type="text" className={styles.input} placeholder="Sandro, COS…" value={brand} onChange={(e) => setBrand(e.target.value)} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Заметка</span>
                <input type="text" className={styles.input} placeholder="Любимое…" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
            </div>

            <div className={styles.actions}>
              <Button variant="glass" onClick={onClose}>
                Отмена
              </Button>
              <Button onClick={handleSave} disabled={!photo || !title.trim()} className={styles.save}>
                Сохранить
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default AddItemModal
