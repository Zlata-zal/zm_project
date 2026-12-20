import type { ArticleCategory } from './types'
import softdrama from '../../assets/image/softdarama.jpg'
import silk from '../../assets/image/silk.jpg'
import textil from '../../assets/image/textil.jpg'
import hat from '../../assets/image/hat.jpg'
import linen from '../../assets/image/linen.jpg'

// Обложки статей из фото сайта: по одной на рубрику, пока у статей нет своих картинок
export const CATEGORY_COVERS: Record<ArticleCategory, string> = {
  types: softdrama,
  trends: silk,
  brands: textil,
  stories: hat,
  tips: linen,
}
