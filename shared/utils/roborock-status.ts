import type { VacuumConsumables, VacuumFanOption, VacuumStatus, VacuumSummary } from '../types/smart-home'

/**
 * Reading a V1 Roborock vacuum's raw answers. Codes and lifetimes come from
 * python-roborock (roborock/data/v1/v1_code_mappings.py and const.py).
 */

const STATES: Record<number, [sl: string, en: string]> = {
  1: ['Zaganjanje', 'Starting'],
  2: ['Polnilnik odklopljen', 'Charger disconnected'],
  3: ['Pripravljen', 'Idle'],
  4: ['Daljinsko upravljanje', 'Remote control'],
  5: ['Sesanje', 'Cleaning'],
  6: ['Vračanje na postajo', 'Returning home'],
  7: ['Ročni način', 'Manual mode'],
  8: ['Polnjenje', 'Charging'],
  9: ['Težava s polnjenjem', 'Charging problem'],
  10: ['Premor', 'Paused'],
  11: ['Točkovno sesanje', 'Spot cleaning'],
  12: ['Napaka', 'Error'],
  13: ['Izklapljanje', 'Shutting down'],
  14: ['Posodabljanje', 'Updating'],
  15: ['Priklapljanje na postajo', 'Docking'],
  16: ['Na poti do cilja', 'Going to target'],
  17: ['Sesanje območja', 'Zoned cleaning'],
  18: ['Sesanje sobe', 'Room cleaning'],
  22: ['Praznjenje posode', 'Emptying the bin'],
  23: ['Pranje krpe', 'Washing the mop'],
  26: ['Na poti na pranje krpe', 'Going to wash the mop'],
  29: ['Kartiranje', 'Mapping'],
  100: ['Napolnjen', 'Fully charged'],
  101: ['Nedosegljiv', 'Offline'],
  103: ['Zaklenjen', 'Locked']
}

const ERRORS: Record<number, [sl: string, en: string]> = {
  1: ['Laserski senzor je zakrit', 'Laser sensor blocked'],
  2: ['Odbijač je zataknjen', 'Bumper stuck'],
  3: ['Kolesa visijo v zraku', 'Wheels suspended'],
  4: ['Napaka senzorja za previs', 'Cliff sensor error'],
  5: ['Glavna krtača je blokirana', 'Main brush jammed'],
  6: ['Stranska krtača je blokirana', 'Side brush jammed'],
  7: ['Kolesa so blokirana', 'Wheels jammed'],
  8: ['Robot je ujet', 'Robot trapped'],
  9: ['Ni posode za prah', 'No dustbin'],
  10: ['Filter je moker ali zamašen', 'Filter is wet or blocked'],
  11: ['Zaznano močno magnetno polje', 'Strong magnetic field detected'],
  12: ['Baterija je skoraj prazna', 'Battery low'],
  13: ['Napaka pri polnjenju', 'Charging error'],
  14: ['Napaka baterije', 'Battery error'],
  15: ['Stenski senzor je umazan', 'Wall sensor dirty'],
  16: ['Robot je nagnjen', 'Robot tilted'],
  17: ['Napaka stranske krtače', 'Side brush error'],
  18: ['Napaka ventilatorja', 'Fan error'],
  19: ['Postaja ni priključena na elektriko', 'Dock not connected to power'],
  20: ['Optični senzor je umazan', 'Optical flow sensor dirty'],
  21: ['Navpični odbijač je pritisnjen', 'Vertical bumper pressed'],
  22: ['Napaka iskalnika postaje', 'Dock locator error'],
  23: ['Vrnitev na postajo ni uspela', 'Could not return to the dock'],
  24: ['Zaznano prepovedano območje', 'No-go zone detected'],
  25: ['Napaka kamere', 'Camera error'],
  26: ['Napaka stenskega senzorja', 'Wall sensor error'],
  28: ['Robot je na preprogi', 'Robot on carpet'],
  29: ['Filter je zamašen', 'Filter blocked'],
  30: ['Zaznan navidezni zid', 'Invisible wall detected'],
  31: ['Preproge ni mogoče prečkati', 'Cannot cross carpet'],
  32: ['Notranja napaka', 'Internal error']
}

/** States in which the robot is out doing something, so Pause and Dock make sense. */
const ACTIVE = new Set([1, 4, 5, 6, 7, 11, 15, 16, 17, 18, 29])
const ON_DOCK = new Set([8, 9, 22, 23, 100])

/**
 * Fan power is a percentage on older models (gen 1, S5) and a mode code from
 * 101 on newer ones. The current value says which table the robot speaks.
 */
const FAN_MODES: VacuumFanOption[] = [
  { value: 101, label: 'Tiho' },
  { value: 102, label: 'Uravnoteženo' },
  { value: 103, label: 'Turbo' },
  { value: 104, label: 'Največ' }
]
const FAN_PERCENT: VacuumFanOption[] = [
  { value: 38, label: 'Tiho' },
  { value: 60, label: 'Uravnoteženo' },
  { value: 75, label: 'Turbo' },
  { value: 100, label: 'Največ' }
]
const OTHER_FAN_LABELS: Record<number, string> = { 105: 'Nežno', 106: 'Samodejno', 77: 'Turbo', 90: 'Največ' }

export const ROBOROCK_FAN_VALUES = new Set([...FAN_MODES, ...FAN_PERCENT].map(option => option.value))

export function roborockFanOptions(current: number | null): VacuumFanOption[] {
  return current !== null && current >= 101 ? FAN_MODES : FAN_PERCENT
}

function fanLabel(value: number | null) {
  if (value === null) {
    return ''
  }
  const known = [...FAN_MODES, ...FAN_PERCENT].find(option => option.value === value)
  return known?.label || OTHER_FAN_LABELS[value] || (value <= 100 ? `${value} %` : `Način ${value}`)
}

function numberOrNull(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** get_status answers with a one-element list holding the status object. */
export function readRoborockStatus(result: unknown, checkedAt: string, language: 'sl' | 'en' = 'sl'): VacuumStatus {
  // Alexa speaks English only, the pages are Slovenian.
  const word = language === 'sl' ? 0 : 1
  const raw = (Array.isArray(result) ? result[0] : result) as Record<string, unknown> | undefined
  if (!raw || typeof raw !== 'object') {
    throw new Error('Sesalnik je odgovoril brez stanja')
  }

  const state = numberOrNull(raw.state) ?? 0
  const errorCode = numberOrNull(raw.error_code) ?? 0
  const fanPower = numberOrNull(raw.fan_power)
  const cleanArea = numberOrNull(raw.clean_area)

  return {
    state,
    stateLabel: STATES[state]?.[word] || `${language === 'sl' ? 'Stanje' : 'State'} ${state}`,
    active: ACTIVE.has(state),
    onDock: ON_DOCK.has(state),
    battery: numberOrNull(raw.battery),
    fanPower,
    fanLabel: fanLabel(fanPower),
    fanOptions: roborockFanOptions(fanPower),
    cleanMinutes: Math.round((numberOrNull(raw.clean_time) ?? 0) / 60),
    // The robot reports area in mm².
    cleanAreaM2: cleanArea === null ? null : Math.round(cleanArea / 100_000) / 10,
    errorCode,
    errorLabel: errorCode ? ERRORS[errorCode]?.[word] || `${language === 'sl' ? 'Napaka' : 'Error'} ${errorCode}` : '',
    dndEnabled: raw.dnd_enabled === 1,
    checkedAt
  }
}

/** Seconds of use after which Roborock recommends replacing each part. */
const LIFETIMES = {
  mainBrush: 1_080_000,
  sideBrush: 720_000,
  filter: 540_000,
  sensors: 108_000
}

function percentLeft(used: unknown, lifetime: number) {
  const seconds = numberOrNull(used)
  return seconds === null ? null : Math.max(0, Math.round(100 - (seconds / lifetime) * 100))
}

export function readRoborockConsumables(result: unknown): VacuumConsumables {
  const raw = ((Array.isArray(result) ? result[0] : result) || {}) as Record<string, unknown>
  return {
    mainBrush: percentLeft(raw.main_brush_work_time, LIFETIMES.mainBrush),
    sideBrush: percentLeft(raw.side_brush_work_time, LIFETIMES.sideBrush),
    filter: percentLeft(raw.filter_work_time, LIFETIMES.filter),
    sensors: percentLeft(raw.sensor_dirty_time, LIFETIMES.sensors)
  }
}

/** Older firmware answers get_clean_summary with a list, newer with an object. */
export function readRoborockSummary(result: unknown): VacuumSummary {
  let time: number | null
  let area: number | null
  let count: number | null
  if (Array.isArray(result)) {
    ;[time, area, count] = [numberOrNull(result[0]), numberOrNull(result[1]), numberOrNull(result[2])]
  } else {
    const raw = (result || {}) as Record<string, unknown>
    ;[time, area, count] = [numberOrNull(raw.clean_time), numberOrNull(raw.clean_area), numberOrNull(raw.clean_count)]
  }
  return {
    hours: time === null ? null : Math.round(time / 360) / 10,
    areaM2: area === null ? null : Math.round(area / 1_000_000),
    count
  }
}
