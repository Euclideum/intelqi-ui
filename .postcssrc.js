import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import fontSizesInRem from './postcss/index.js'

export default {
  plugins: [tailwindcss, fontSizesInRem, autoprefixer],
}
