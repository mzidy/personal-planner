import type { ClaudemyStage } from '../types/claudemy'

/** The pipeline in order, with what the learner sees while each step runs. */
export const CLAUDEMY_STAGES: { stage: ClaudemyStage; label: string; working: string }[] = [
  { stage: 'mapping', label: 'Razčleni temo', working: 'Iščem, kako se tema običajno poučuje' },
  { stage: 'sourcing', label: 'Sestavi seznam virov', working: 'Na spletu iščem strani, vredne branja' },
  { stage: 'fetching', label: 'Prenesi strani', working: 'Prenašam in shranjujem strani' },
  { stage: 'reading', label: 'Preberi in zapiši', working: 'Berem strani in pišem zapiske z viri' },
  { stage: 'clustering', label: 'Pregled soglasja', working: 'Ugotavljam, o čem se viri strinjajo in kje se razhajajo' },
  { stage: 'planning', label: 'Načrt lekcij', working: 'Načrtujem lekcije' },
  { stage: 'sample', label: 'Vzorčna lekcija', working: 'Pišem in preverjam 1. lekcijo' },
  { stage: 'feedback', label: 'Tvoje pripombe', working: 'Čakam, da poslušaš 1. lekcijo' },
  { stage: 'writing', label: 'Ostale lekcije', working: 'Pišem in preverjam preostale lekcije' },
  { stage: 'done', label: 'Pripravljeno', working: 'Tečaj je pripravljen' }
]

const WORKING = new Set<ClaudemyStage>(['mapping', 'sourcing', 'fetching', 'reading', 'clustering', 'planning', 'sample', 'writing'])

/** A stage the pipeline advances by itself, as opposed to one that waits for the learner. */
export function isClaudemyWorking(stage: ClaudemyStage) {
  return WORKING.has(stage)
}

export function claudemyStageIndex(stage: ClaudemyStage) {
  return CLAUDEMY_STAGES.findIndex(entry => entry.stage === stage)
}
