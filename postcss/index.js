// intelqi-ui/postcss: font sizes written in px (the framework's type scale,
// component styles) become rem, as SuccessLMS builds them, so every text
// follows the reader's browser size in step with the spacing, which is
// already in rem. Add it after tailwindcss in your PostCSS config:
//
//   import tailwindcss from 'tailwindcss'
//   import autoprefixer from 'autoprefixer'
//   import fontSizesInRem from 'intelqi-ui/postcss'
//   export default { plugins: [tailwindcss, fontSizesInRem, autoprefixer] }
const fontSizesInRem = () => ({
  postcssPlugin: 'intelqi-font-sizes-in-rem',
  Declaration: {
    'font-size': (declaration) => {
      declaration.value = declaration.value.replace(
        /(\d*\.?\d+)px\b/g,
        (_, size) => `${Number(size) / 16}rem`,
      )
    },
  },
})
fontSizesInRem.postcss = true

export { fontSizesInRem }
export default fontSizesInRem
