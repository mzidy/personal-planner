import { z } from 'zod'

/** Checks without a sentence of their own answer in Slovenian too. */
export default defineNitroPlugin(() => {
  z.config(z.locales.sl())
})
