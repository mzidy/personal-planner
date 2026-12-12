<script setup lang="ts">
import {
  COMPOUND_LABELS,
  calculateEndAmount,
  solveContribution,
  solveReturnRate,
  solveStartingAmount,
  solveYears,
  type CompoundFrequency,
  type ContributionFrequency,
  type ContributionTiming,
  type InvestmentInputs
} from '~~/shared/utils/investment-math'
import { enumLabel } from '~~/shared/utils/slovene'

definePageMeta({
  middleware: 'protected'
})

const TABS = [
  { label: 'Pregled', to: '/investments' },
  { label: 'ETF', to: '/investments/etf' },
  { label: 'Delnice', to: '/investments/stocks' },
  { label: 'Opcije', to: '/investments/options' },
  { label: 'Analiza', to: '/investments/analysis' },
  { label: 'Kalkulator', to: '/investments/calculator' }
]

const route = useRoute()

/** Which field the calculator solves for; the rest are inputs. */
type SolveFor = 'endAmount' | 'contribution' | 'returnRate' | 'startingAmount' | 'years'

const MODES: { key: SolveFor; label: string }[] = [
  { key: 'endAmount', label: 'Končni znesek' },
  { key: 'contribution', label: 'Dodatno vplačilo' },
  { key: 'returnRate', label: 'Stopnja donosa' },
  { key: 'startingAmount', label: 'Začetni znesek' },
  { key: 'years', label: 'Trajanje naložbe' }
]

const mode = ref<SolveFor>('endAmount')

const form = reactive({
  startingAmount: 20000,
  years: 10,
  returnRate: 6,
  compound: 'annually' as CompoundFrequency,
  contribution: 1000,
  contributionTiming: 'end' as ContributionTiming,
  contributionFrequency: 'month' as ContributionFrequency,
  /** Only used by the four solve-for-an-input modes. */
  targetAmount: 200000
})

const COMPOUND_OPTIONS = Object.keys(COMPOUND_LABELS) as CompoundFrequency[]

const solvedLabel = computed(() => MODES.find(item => item.key === mode.value)?.label || '')

/** The field being solved for is hidden from the inputs. */
function shows(field: SolveFor) {
  return mode.value !== field
}

const inputs = computed<InvestmentInputs>(() => ({
  startingAmount: Number(form.startingAmount) || 0,
  years: Number(form.years) || 0,
  returnRate: Number(form.returnRate) || 0,
  compound: form.compound,
  contribution: Number(form.contribution) || 0,
  contributionFrequency: form.contributionFrequency,
  contributionTiming: form.contributionTiming
}))

interface Solved {
  /** The figure the active mode was asked to find, if it is not the end balance. */
  value: number | null
  unit: string
  unreachable: boolean
}

const solved = computed<Solved>(() => {
  const target = Number(form.targetAmount) || 0

  switch (mode.value) {
    case 'contribution': {
      const value = solveContribution(inputs.value, target)
      return { value, unit: form.contributionFrequency === 'month' ? 'na mesec' : 'na leto', unreachable: value === null }
    }
    case 'startingAmount': {
      const value = solveStartingAmount(inputs.value, target)
      return { value, unit: '', unreachable: value === null }
    }
    case 'returnRate': {
      const value = solveReturnRate(inputs.value, target)
      return { value, unit: '% na leto', unreachable: value === null }
    }
    case 'years': {
      const value = solveYears(inputs.value, target)
      return { value, unit: 'let', unreachable: value === null }
    }
    default:
      return { value: null, unit: '', unreachable: false }
  }
})

/**
 * Once a solver has found the missing figure, the full breakdown is produced by
 * feeding it back through the forward calculation — so every mode shows the
 * same four totals and the same schedule.
 */
const result = computed(() => {
  if (mode.value === 'endAmount') {
    return calculateEndAmount(inputs.value)
  }

  const value = solved.value.value
  if (value === null) {
    return null
  }

  switch (mode.value) {
    case 'contribution':
      return calculateEndAmount({ ...inputs.value, contribution: value })
    case 'startingAmount':
      return calculateEndAmount({ ...inputs.value, startingAmount: value })
    case 'returnRate':
      return calculateEndAmount({ ...inputs.value, returnRate: value })
    case 'years':
      return calculateEndAmount({ ...inputs.value, years: value })
    default:
      return null
  }
})

function money(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—'
  }
  return value.toLocaleString('sl-SI', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// ---- Donut ----------------------------------------------------------------
const SEGMENTS = [
  { key: 'startingAmount', label: 'Začetni znesek', tone: 'text-ink' },
  { key: 'totalContributions', label: 'Skupna vplačila', tone: 'text-teal' },
  { key: 'totalInterest', label: 'Obresti', tone: 'text-rose-400' }
] as const

const donut = computed(() => {
  const current = result.value
  if (!current) {
    return []
  }

  // Negative parts (a solver can return a negative starting amount) would break
  // the arc maths, so they are clamped to zero for the chart only.
  const parts = SEGMENTS.map(segment => ({
    ...segment,
    value: Math.max(0, current[segment.key])
  }))
  const total = parts.reduce((sum, part) => sum + part.value, 0)

  if (total <= 0) {
    return []
  }

  const radius = 60
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return parts.map(part => {
    const fraction = part.value / total
    const segment = {
      ...part,
      percent: Math.round(fraction * 100),
      dash: `${fraction * circumference} ${circumference}`,
      offset: -offset * circumference
    }
    offset += fraction
    return segment
  })
})
</script>

<template>
  <div class="space-y-8">
    <AppPageHero
      eyebrow="Kalkulator"
      title="Naložbeni kalkulator"
      subtitle="Izračunaj katerokoli od petih vrednosti. Ostale vpiši, kalkulator poišče manjkajočo."
    >
      <template #aside>
        <PanelCard class="min-w-[15rem]" tone="muted">
          <p class="eyebrow">Končno stanje</p>
          <p class="mt-3 font-display text-3xl font-bold tracking-[-0.05em]">
            {{ money(result?.endBalance) }}
          </p>
        </PanelCard>
      </template>
    </AppPageHero>

    <div class="flex flex-wrap items-center gap-2">
      <NuxtLink
        v-for="tab in TABS"
        :key="tab.to"
        :to="tab.to"
        class="rounded-full px-4 py-2 text-sm font-semibold transition-colors"
        :class="route.path === tab.to ? 'bg-ink text-white' : 'bg-surface-low text-ink hover:bg-surface'"
      >
        {{ tab.label }}
      </NuxtLink>
    </div>

    <!-- Solve-for selector -->
    <div class="flex flex-wrap gap-2">
      <button
        v-for="item in MODES"
        :key="item.key"
        type="button"
        class="rounded-full px-4 py-2 text-sm font-semibold transition-colors"
        :class="mode === item.key ? 'bg-accent text-white' : 'bg-surface-low text-ink hover:bg-surface'"
        @click="mode = item.key"
      >
        {{ item.label }}
      </button>
    </div>

    <div class="grid gap-6 xl:grid-cols-[1fr_1fr]">
      <!-- Inputs -->
      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Vnosi</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
            Računam: {{ solvedLabel }}
          </h2>
        </div>

        <label v-if="mode !== 'endAmount'" class="block">
          <span class="eyebrow">Ciljno končno stanje</span>
          <input
            v-model.number="form.targetAmount"
            class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            type="number"
            min="0"
            step="1000"
          />
        </label>

        <label v-if="shows('startingAmount')" class="block">
          <span class="eyebrow">Začetni znesek</span>
          <input
            v-model.number="form.startingAmount"
            class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            type="number"
            step="1000"
          />
        </label>

        <label v-if="shows('years')" class="block">
          <span class="eyebrow">Po (letih)</span>
          <input
            v-model.number="form.years"
            class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            type="number"
            min="0"
            step="1"
          />
        </label>

        <label v-if="shows('returnRate')" class="block">
          <span class="eyebrow">Stopnja donosa (%)</span>
          <input
            v-model.number="form.returnRate"
            class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            type="number"
            step="0.1"
          />
        </label>

        <label class="block">
          <span class="eyebrow">Obrestovanje</span>
          <select
            v-model="form.compound"
            class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
          >
            <option v-for="option in COMPOUND_OPTIONS" :key="option" :value="option">
              {{ COMPOUND_LABELS[option] }}
            </option>
          </select>
        </label>

        <label v-if="shows('contribution')" class="block">
          <span class="eyebrow">Dodatno vplačilo</span>
          <input
            v-model.number="form.contribution"
            class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            type="number"
            step="100"
          />
        </label>

        <div class="rounded-soft bg-surface-low px-4 py-4">
          <p class="eyebrow">Vplačilo na</p>
          <div class="mt-3 flex flex-wrap items-center gap-4">
            <label v-for="timing in (['beginning', 'end'] as const)" :key="timing" class="flex items-center gap-2">
              <input v-model="form.contributionTiming" :value="timing" type="radio" class="h-4 w-4 accent-black" />
              <span class="text-sm font-medium text-ink">{{ enumLabel(timing) }}</span>
            </label>
          </div>
          <p class="eyebrow mt-4">vsakega obdobja:</p>
          <div class="mt-3 flex flex-wrap items-center gap-4">
            <label v-for="freq in (['month', 'year'] as const)" :key="freq" class="flex items-center gap-2">
              <input v-model="form.contributionFrequency" :value="freq" type="radio" class="h-4 w-4 accent-black" />
              <span class="text-sm font-medium text-ink">{{ enumLabel(freq) }}</span>
            </label>
          </div>
        </div>
      </PanelCard>

      <!-- Results -->
      <PanelCard class="space-y-5">
        <div>
          <p class="eyebrow">Rezultati</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Razčlenitev</h2>
        </div>

        <p
          v-if="solved.unreachable"
          class="rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
        >
          S temi vnosi cilja ni mogoče doseči. Poskusi z daljšim obdobjem, višjim vplačilom ali višjim donosom.
        </p>

        <div v-else-if="result" class="space-y-5">
          <div
            v-if="mode !== 'endAmount' && solved.value !== null"
            class="rounded-soft bg-accent px-5 py-5 text-white"
          >
            <p class="eyebrow text-white/55">Potrebno: {{ solvedLabel.toLowerCase() }}</p>
            <p class="mt-2 font-display text-3xl font-bold tracking-[-0.05em]">
              {{ mode === 'returnRate' || mode === 'years' ? `${solved.value.toLocaleString('sl-SI', { maximumFractionDigits: 2 })} ${solved.unit}` : `${money(solved.value)} ${solved.unit}` }}
            </p>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between gap-4 border-b border-outline/10 pb-2">
              <span class="font-semibold text-ink">Končno stanje</span>
              <span class="font-display text-xl font-bold tracking-[-0.03em]">
                {{ money(result.endBalance) }}
              </span>
            </div>
            <div class="flex items-center justify-between gap-4">
              <span class="text-muted">Začetni znesek</span>
              <span class="font-semibold text-ink">{{ money(result.startingAmount) }}</span>
            </div>
            <div class="flex items-center justify-between gap-4">
              <span class="text-muted">Skupna vplačila</span>
              <span class="font-semibold text-ink">{{ money(result.totalContributions) }}</span>
            </div>
            <div class="flex items-center justify-between gap-4">
              <span class="text-muted">Skupne obresti</span>
              <span class="font-semibold text-ink">{{ money(result.totalInterest) }}</span>
            </div>
          </div>

          <!-- Donut -->
          <div v-if="donut.length" class="flex flex-wrap items-center gap-6">
            <svg viewBox="0 0 160 160" class="h-40 w-40 shrink-0 -rotate-90" role="img" aria-label="Sestava stanja">
              <circle
                v-for="segment in donut"
                :key="segment.key"
                cx="80"
                cy="80"
                r="60"
                fill="none"
                stroke="currentColor"
                stroke-width="28"
                :stroke-dasharray="segment.dash"
                :stroke-dashoffset="segment.offset"
                :class="segment.tone"
              />
            </svg>
            <ul class="space-y-2">
              <li v-for="segment in donut" :key="segment.key" class="flex items-center gap-3">
                <span class="h-3 w-3 shrink-0 rounded-sm bg-current" :class="segment.tone"></span>
                <span class="text-sm text-muted">{{ segment.label }}</span>
                <span class="text-sm font-semibold text-ink">{{ segment.percent }} %</span>
              </li>
            </ul>
          </div>
        </div>
      </PanelCard>
    </div>

    <!-- Yearly schedule -->
    <PanelCard v-if="result && result.schedule.length" class="space-y-4">
      <div>
        <p class="eyebrow">Leto za letom</p>
        <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Potek varčevanja</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[34rem] text-sm">
          <thead>
            <tr class="border-b border-outline/15 text-left">
              <th class="py-2 pr-4 font-semibold text-ink">Leto</th>
              <th class="py-2 pr-4 text-right font-semibold text-ink">Začetek</th>
              <th class="py-2 pr-4 text-right font-semibold text-ink">Vplačila</th>
              <th class="py-2 pr-4 text-right font-semibold text-ink">Obresti</th>
              <th class="py-2 text-right font-semibold text-ink">Konec</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in result.schedule" :key="row.year" class="border-b border-outline/8">
              <td class="py-2 pr-4 text-muted">{{ row.year }}</td>
              <td class="py-2 pr-4 text-right text-muted">{{ money(row.startBalance) }}</td>
              <td class="py-2 pr-4 text-right text-muted">{{ money(row.contributions) }}</td>
              <td class="py-2 pr-4 text-right text-muted">{{ money(row.interest) }}</td>
              <td class="py-2 text-right font-semibold text-ink">{{ money(row.endBalance) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="text-xs leading-5 text-muted">
        Stopnja donosa se obrestuje {{ COMPOUND_LABELS[form.compound] }} in se preračuna v enakovredno stopnjo za vsako obdobje vplačila. Zneski so pred davki, stroški in inflacijo.
      </p>
    </PanelCard>
  </div>
</template>
