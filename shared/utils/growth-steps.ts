/**
 * The Personal Growth prompts, in order.
 *
 * Answers are stored against `key`, so keys are permanent: renaming one orphans
 * whatever was written against it. Adding a step is just another entry here —
 * the page and the API pick it up with no further changes.
 */
export interface GrowthStep {
  key: string
  question: string
  hint: string
}

export const GROWTH_STEPS: GrowthStep[] = [
  {
    key: 'why-alive',
    question: 'Zakaj živim?',
    hint: 'Ne, kako je prišlo do tega, ampak čemu živiš.'
  },
  {
    key: 'give-life',
    question: 'Za kaj bi dal/-a življenje?',
    hint: 'Odgovor običajno pove, kaj ti v resnici največ pomeni.'
  }
]

export const GROWTH_STEP_KEYS = GROWTH_STEPS.map(step => step.key)

export function isGrowthStepKey(value: string) {
  return GROWTH_STEP_KEYS.includes(value)
}
