/**
 * Wizard steps for designing a habit, following the method in James Clear's
 * "Atomic Habits": identity first (ch. 2), then the Four Laws of Behavior
 * Change and their tactics as listed in the book's own "How to Create a Good
 * Habit" summary — make it obvious, attractive, easy, satisfying.
 *
 * Prompts are written here in our own words; the two bracket templates are the
 * book's named formats for implementation intentions and habit stacking.
 *
 * Field keys are permanent — answers are stored against them.
 */
export type HabitLaw = 'identity' | 'obvious' | 'attractive' | 'easy' | 'satisfying'

export interface HabitWizardField {
  key: string
  label: string
  placeholder: string
  /** Long answers get a textarea, short ones a single line. */
  multiline?: boolean
  optional?: boolean
}

export interface HabitWizardStep {
  key: string
  law: HabitLaw
  lawLabel: string
  title: string
  intro: string
  /** Where this comes from in the book, shown as a small source note. */
  source: string
  fields: HabitWizardField[]
}

export const HABIT_LAW_LABELS: Record<HabitLaw, string> = {
  identity: 'Identiteta',
  obvious: '1. zakon: naj bo očitno',
  attractive: '2. zakon: naj bo privlačno',
  easy: '3. zakon: naj bo preprosto',
  satisfying: '4. zakon: naj bo nagrajujoče'
}

export const HABIT_WIZARD_STEPS: HabitWizardStep[] = [
  {
    key: 'identity',
    law: 'identity',
    lawLabel: HABIT_LAW_LABELS.identity,
    title: 'Kdo želiš postati?',
    intro:
      'Začni pri osebi, ne pri rezultatu. Navada se obdrži, ko je dokaz identitete, ki jo želiš imeti, in vsaka ponovitev je nov dokaz.',
    source: '2. poglavje – kako navade oblikujejo identiteto',
    fields: [
      {
        key: 'identityStatement',
        label: 'Kakšna oseba želim biti',
        placeholder: 'npr. močna oseba, ki se giblje vsak dan'
      },
      {
        key: 'evidence',
        label: 'Kaj bi to dokazalo?',
        placeholder: 'npr. vadba trikrat na teden, tudi ko se mi ne da',
        multiline: true
      }
    ]
  },
  {
    key: 'habit',
    law: 'identity',
    lawLabel: HABIT_LAW_LABELS.identity,
    title: 'Poimenuj navado',
    intro:
      'Eno konkretno, ponovljivo dejanje, ki je glas za to identiteto. Naj bo tako majhno, da mu je težko reči ne.',
    source: '1. poglavje – presenetljiva moč atomskih navad',
    fields: [
      {
        key: 'habitName',
        label: 'Navada',
        placeholder: 'npr. vadba za moč'
      },
      {
        key: 'frequency',
        label: 'Kako pogosto',
        placeholder: 'npr. vsak delovni dan'
      }
    ]
  },
  {
    key: 'obvious',
    law: 'obvious',
    lawLabel: HABIT_LAW_LABELS.obvious,
    title: 'Naj bo očitno',
    intro:
      'Večini spodleti zaradi nejasnosti, ne zaradi pomanjkanja motivacije. Čas in kraj določi vnaprej in navado pripni na nekaj, kar že počneš.',
    source: '4.–6. poglavje – načrt izvedbe, povezovanje navad, oblikovanje okolja',
    fields: [
      {
        key: 'implementationIntention',
        label: '[Dejanje] ob [uri] na [kraju]',
        placeholder: 'npr. vadba ob 7.00 v domači telovadnici'
      },
      {
        key: 'habitStack',
        label: 'Po [obstoječi navadi] sledi [nova navada]',
        placeholder: 'npr. ko si natočim jutranjo kavo, se preoblečem za vadbo'
      },
      {
        key: 'environment',
        label: 'Kako bo sprožilec viden?',
        placeholder: 'npr. oprema pripravljena pri vratih že zvečer',
        multiline: true,
        optional: true
      }
    ]
  },
  {
    key: 'attractive',
    law: 'attractive',
    lawLabel: HABIT_LAW_LABELS.attractive,
    title: 'Naj bo privlačno',
    intro:
      'To, kar moraš narediti, poveži z nečim, kar si želiš, in si določi kratek obred, ki je vedno pred tem.',
    source: '8.–9. poglavje – povezovanje s skušnjavo, motivacijski obredi, kultura',
    fields: [
      {
        key: 'temptationBundle',
        label: 'S čim jo lahko povežeš?',
        placeholder: 'npr. najljubši podkast poslušam samo med vadbo'
      },
      {
        key: 'ritual',
        label: 'Majhen obred tik pred tem',
        placeholder: 'npr. vsakič ista pesem za ogrevanje',
        optional: true
      },
      {
        key: 'culture',
        label: 'Kdo v tvoji bližini to že počne?',
        placeholder: 'npr. vadba s sodelavcem, ki nikoli ne izpusti',
        optional: true
      }
    ]
  },
  {
    key: 'easy',
    law: 'easy',
    lawLabel: HABIT_LAW_LABELS.easy,
    title: 'Naj bo preprosto',
    intro:
      'Navado zmanjšaj, dokler začetek ne traja največ dve minuti. Najprej se uči tega, da se prikažeš. Obseg pride pozneje.',
    source: '11.–14. poglavje – pravilo dveh minut, manj ovir',
    fields: [
      {
        key: 'twoMinuteVersion',
        label: 'Dvominutna različica',
        placeholder: 'npr. obujem športne copate in naredim en niz'
      },
      {
        key: 'friction',
        label: 'Katero oviro lahko odstraniš?',
        placeholder: 'npr. odpovem oddaljen fitnes in vadim doma',
        multiline: true,
        optional: true
      }
    ]
  },
  {
    key: 'satisfying',
    law: 'satisfying',
    lawLabel: HABIT_LAW_LABELS.satisfying,
    title: 'Naj bo nagrajujoče',
    intro:
      'Kar je nagrajeno, se ponavlja. Privošči si nekaj takoj, naj bo niz viden, in že zdaj sprejmi pravilo: nikoli ne izpusti dvakrat zapored.',
    source: '15.–17. poglavje – nagrajevanje, sledenje navadam, odgovornost',
    fields: [
      {
        key: 'reward',
        label: 'Takojšnja nagrada, ko končaš',
        placeholder: 'npr. odkljukam rutino in grem pod dolg tuš'
      },
      {
        key: 'tracking',
        label: 'Kako boš beležil/-a napredek?',
        placeholder: 'npr. kot postavko dnevne rutine v tej aplikaciji'
      },
      {
        key: 'missedPlan',
        label: 'Kaj se zgodi, ko izpustiš dan?',
        placeholder: 'npr. jutri naredim dvominutno različico, ne glede na vse',
        multiline: true,
        optional: true
      }
    ]
  }
]

export const HABIT_WIZARD_FIELD_KEYS = HABIT_WIZARD_STEPS.flatMap(step =>
  step.fields.map(field => field.key)
)

export function isHabitWizardFieldKey(value: string) {
  return HABIT_WIZARD_FIELD_KEYS.includes(value)
}

/** The habit's display name, falling back so a draft is still identifiable. */
export function habitPlanTitle(answers: Record<string, string>) {
  return (answers.habitName || answers.identityStatement || '').trim() || 'Neimenovana navada'
}
