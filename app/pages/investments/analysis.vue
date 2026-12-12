<script setup lang="ts">
import type { TickerReviewRecord, TickerReviewsPayload } from '~~/shared/types/ticker'
import { decimal, plural } from '~~/shared/utils/slovene'
import { requestErrorMessage } from '~~/shared/utils/request-error'

definePageMeta({
  middleware: 'protected'
})

const { data: payload, refresh } = await usePlannerFetch<TickerReviewsPayload>(
  'ticker-reviews',
  '/api/ticker/reviews'
)

const TABS = [
  { label: 'Pregled', to: '/investments' },
  { label: 'ETF', to: '/investments/etf' },
  { label: 'Delnice', to: '/investments/stocks' },
  { label: 'Opcije', to: '/investments/options' },
  { label: 'Analiza', to: '/investments/analysis' },
  { label: 'Kalkulator', to: '/investments/calculator' }
]

const route = useRoute()

const symbolInput = ref('')
const running = ref(false)
const errorMessage = ref('')
const expandedId = ref<string | null>(null)

const history = computed(() => payload.value?.history || [])

async function runAnalysis() {
  const symbol = symbolInput.value.trim()
  if (!symbol || running.value) {
    return
  }

  running.value = true
  errorMessage.value = ''

  try {
    const record = await $fetch<TickerReviewRecord>('/api/ticker/reviews', {
      method: 'POST',
      body: { symbol }
    })
    symbolInput.value = ''
    await refresh()
    expandedId.value = record.id
  } catch (error) {
    errorMessage.value = requestErrorMessage(error, 'Analize ni bilo mogoče izvesti. Preveri oznako in poskusi znova.')
  } finally {
    running.value = false
  }
}

async function deleteReview(review: TickerReviewRecord) {
  errorMessage.value = ''

  try {
    await $fetch(`/api/ticker/reviews/${review.id}`, { method: 'DELETE' })
    await refresh()
  } catch {
    errorMessage.value = 'Analize ni bilo mogoče izbrisati.'
  }
}

function toggle(review: TickerReviewRecord) {
  expandedId.value = expandedId.value === review.id ? null : review.id
}

function money(value: number | null, currency = 'USD') {
  if (value === null) {
    return '—'
  }
  const abs = Math.abs(value)
  if (abs >= 1e9) return `${decimal(value / 1e9, 2)}B ${currency}`
  if (abs >= 1e6) return `${decimal(value / 1e6, 2)}M ${currency}`
  return `${value.toLocaleString('sl-SI', { maximumFractionDigits: 2 })} ${currency}`
}

function num(value: number | null, suffix = '') {
  return value === null ? '—' : `${value.toLocaleString('sl-SI', { maximumFractionDigits: 2 })}${suffix}`
}

function signedPercent(value: number | null) {
  if (value === null) {
    return '—'
  }
  return `${value > 0 ? '+' : ''}${decimal(value, 2)} %`
}

function tone(value: number | null) {
  if (value === null || value === 0) {
    return 'text-muted'
  }
  return value > 0 ? 'text-emerald-700' : 'text-rose-700'
}

function shortDateTime(value: string) {
  return new Date(value).toLocaleString('sl-SI', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

/**
 * The review comes back as small, predictable markdown (## headings, - bullets,
 * **bold**), so it is rendered directly rather than pulling in a parser.
 */
interface ReviewBlock {
  heading: string
  paragraphs: string[]
  bullets: string[]
}

function parseReview(markdown: string): ReviewBlock[] {
  const blocks: ReviewBlock[] = []
  let current: ReviewBlock | null = null

  for (const rawLine of markdown.split('\n')) {
    const line = rawLine.trim()

    if (line.startsWith('## ')) {
      current = { heading: line.slice(3).trim(), paragraphs: [], bullets: [] }
      blocks.push(current)
      continue
    }

    if (!line) {
      continue
    }

    if (!current) {
      current = { heading: '', paragraphs: [], bullets: [] }
      blocks.push(current)
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      current.bullets.push(line.slice(2).trim())
    } else {
      current.paragraphs.push(line)
    }
  }

  return blocks
}

/** Turns **bold** into markup; everything else is escaped by the v-html caller. */
function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function inlineMarkdown(value: string) {
  return escapeHtml(value).replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-ink">$1</strong>')
}
</script>

<template>
  <div class="space-y-8">
    <AppPageHero
      eyebrow="Raziskava"
      title="Analiza delnice"
      subtitle="Vpiši oznako za jasen pregled tehnične in temeljne slike. Vsaka analiza se shrani."
    >
      <template #aside>
        <PanelCard class="min-w-[14rem]" tone="muted">
          <p class="eyebrow">Shranjene analize</p>
          <p class="mt-3 font-display text-4xl font-bold tracking-[-0.06em]">{{ history.length }}</p>
          <p class="mt-2 text-sm text-muted">Najnovejše najprej</p>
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

    <PanelCard class="space-y-4">
      <div>
        <p class="eyebrow">Nova analiza</p>
        <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Analiziraj delnico</h2>
        <p class="mt-1 text-sm text-muted">
          Cene z Yahoo Finance, temeljni podatki neposredno iz poročil podjetja pri SEC.
        </p>
      </div>

      <form class="flex flex-wrap gap-3" @submit.prevent="runAnalysis">
        <input
          v-model="symbolInput"
          class="min-w-[12rem] flex-1 rounded-2xl bg-surface-low px-4 py-3 uppercase outline-none"
          type="text"
          maxlength="12"
          placeholder="AAPL"
          autocapitalize="characters"
          spellcheck="false"
          :disabled="running"
        />
        <button
          class="rounded-full bg-ink px-6 py-3 font-semibold text-white disabled:opacity-50"
          :disabled="running || !symbolInput.trim()"
        >
          {{ running ? 'Analiziranje …' : 'Analiziraj' }}
        </button>
      </form>

      <p v-if="running" class="text-sm text-muted">
        Pridobivam cene za dve leti in zadnje letno poročilo, nato sledi pisna ocena. To traja nekaj sekund.
      </p>
      <p v-if="errorMessage" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {{ errorMessage }}
      </p>

      <p class="rounded-soft bg-surface-low px-4 py-3 text-xs leading-5 text-muted">
        To je izobraževalna raziskava, ne naložbeni nasvet. Pisno oceno ustvari jezikovni model in je lahko napačna, številke nad njo pa so izračunane neposredno iz navedenih virov.
      </p>
    </PanelCard>

    <PanelCard class="space-y-4">
      <div>
        <p class="eyebrow">Zgodovina</p>
        <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
          {{ history.length }} {{ plural(history.length, 'shranjena analiza', 'shranjeni analizi', 'shranjene analize', 'shranjenih analiz') }}
        </h2>
      </div>

      <p v-if="!history.length" class="rounded-soft bg-surface-low px-4 py-8 text-center text-sm text-muted">
        Analiz še ni. Zgoraj vpiši prvo oznako.
      </p>

      <div v-else class="space-y-3">
        <article v-for="review in history" :key="review.id" class="rounded-soft bg-surface-low">
          <div class="flex flex-wrap items-start justify-between gap-3 px-5 py-4">
            <button type="button" class="min-w-0 flex-1 text-left" @click="toggle(review)">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-display text-lg font-bold tracking-[-0.03em] text-ink">{{ review.symbol }}</p>
                <StatusPill
                  :label="signedPercent(review.technical.return12m)"
                  :tone="(review.technical.return12m || 0) >= 0 ? 'teal' : 'mist'"
                />
                <span class="text-sm text-muted">{{ review.companyName }}</span>
              </div>
              <p class="mt-1 text-sm text-muted">
                {{ num(review.technical.price) }} {{ review.technical.currency }} ·
                {{ shortDateTime(review.createdAt) }}
              </p>
            </button>
            <div class="flex shrink-0 items-center gap-3">
              <button type="button" class="text-xs font-semibold text-ink" @click="toggle(review)">
                {{ expandedId === review.id ? 'Skrij' : 'Odpri' }}
              </button>
              <button type="button" class="text-xs font-semibold text-rose-700" @click="deleteReview(review)">
                Izbriši
              </button>
            </div>
          </div>

          <div v-if="expandedId === review.id" class="space-y-6 border-t border-outline/10 px-5 py-5">
            <!-- Technical -->
            <section>
              <p class="eyebrow">Tehnično</p>
              <div class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div class="rounded-2xl bg-surface px-4 py-3">
                  <p class="eyebrow">Cena</p>
                  <p class="mt-1 font-semibold text-ink">{{ num(review.technical.price) }}</p>
                </div>
                <div class="rounded-2xl bg-surface px-4 py-3">
                  <p class="eyebrow">RSI (14)</p>
                  <p class="mt-1 font-semibold text-ink">{{ num(review.technical.rsi14) }}</p>
                </div>
                <div class="rounded-2xl bg-surface px-4 py-3">
                  <p class="eyebrow">52-tedenski razpon</p>
                  <p class="mt-1 font-semibold text-ink">
                    {{ num(review.technical.low52w) }} – {{ num(review.technical.high52w) }}
                  </p>
                </div>
                <div class="rounded-2xl bg-surface px-4 py-3">
                  <p class="eyebrow">Nihajnost</p>
                  <p class="mt-1 font-semibold text-ink">{{ num(review.technical.volatility, '%') }}</p>
                </div>
              </div>

              <div class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div v-for="span in (['1m', '3m', '6m', '12m'] as const)" :key="span" class="rounded-2xl bg-surface px-4 py-3">
                  <p class="eyebrow">Donos {{ span }}</p>
                  <p
                    class="mt-1 font-semibold"
                    :class="tone(review.technical[`return${span}` as 'return1m'])"
                  >
                    {{ signedPercent(review.technical[`return${span}` as 'return1m']) }}
                  </p>
                </div>
              </div>

              <ul class="mt-3 space-y-1.5">
                <li
                  v-for="signal in review.technical.signals"
                  :key="signal"
                  class="flex gap-2 text-sm leading-6 text-muted"
                >
                  <span class="text-ink">·</span>{{ signal }}
                </li>
              </ul>
            </section>

            <!-- Fundamental -->
            <section>
              <p class="eyebrow">Temeljno</p>
              <p v-if="!review.fundamental.available" class="mt-3 rounded-2xl bg-surface px-4 py-3 text-sm leading-6 text-muted">
                {{ review.fundamental.note }}
              </p>
              <template v-else>
                <div class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div class="rounded-2xl bg-surface px-4 py-3">
                    <p class="eyebrow">Prihodki</p>
                    <p class="mt-1 font-semibold text-ink">{{ money(review.fundamental.revenue) }}</p>
                    <p class="mt-1 text-xs" :class="tone(review.fundamental.revenueGrowthPercent)">
                      {{ signedPercent(review.fundamental.revenueGrowthPercent) }} na leto
                    </p>
                  </div>
                  <div class="rounded-2xl bg-surface px-4 py-3">
                    <p class="eyebrow">Čisti dobiček</p>
                    <p class="mt-1 font-semibold text-ink">{{ money(review.fundamental.netIncome) }}</p>
                    <p class="mt-1 text-xs text-muted">
                      {{ num(review.fundamental.netMarginPercent, ' %') }} marža
                    </p>
                  </div>
                  <div class="rounded-2xl bg-surface px-4 py-3">
                    <p class="eyebrow">Donos na kapital</p>
                    <p class="mt-1 font-semibold text-ink">
                      {{ num(review.fundamental.returnOnEquityPercent, '%') }}
                    </p>
                  </div>
                  <div class="rounded-2xl bg-surface px-4 py-3">
                    <p class="eyebrow">P/E</p>
                    <p class="mt-1 font-semibold text-ink">{{ num(review.fundamental.peRatio) }}</p>
                    <p class="mt-1 text-xs text-muted">tržna kapitalizacija {{ money(review.fundamental.marketCap) }}</p>
                  </div>
                </div>

                <ul class="mt-3 space-y-1.5">
                  <li
                    v-for="signal in review.fundamental.signals"
                    :key="signal"
                    class="flex gap-2 text-sm leading-6 text-muted"
                  >
                    <span class="text-ink">·</span>{{ signal }}
                  </li>
                </ul>
                <p class="mt-3 text-xs leading-5 text-muted">{{ review.fundamental.note }}</p>
              </template>
            </section>

            <!-- Written review -->
            <section>
              <p class="eyebrow">Ocena</p>
              <p
                v-if="!review.review"
                class="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
              >
                Za to analizo ni pisne ocene.
                <span v-if="review.reviewError">{{ review.reviewError }}</span>
              </p>
              <div v-else class="mt-3 space-y-4">
                <div v-for="(block, index) in parseReview(review.review)" :key="index">
                  <h3
                    v-if="block.heading"
                    class="font-display text-base font-bold tracking-[-0.02em] text-ink"
                  >
                    {{ block.heading }}
                  </h3>
                  <p
                    v-for="(paragraph, pIndex) in block.paragraphs"
                    :key="`p-${pIndex}`"
                    class="mt-2 text-sm leading-7 text-muted"
                    v-html="inlineMarkdown(paragraph)"
                  />
                  <ul v-if="block.bullets.length" class="mt-2 space-y-1.5">
                    <li
                      v-for="(bullet, bIndex) in block.bullets"
                      :key="`b-${bIndex}`"
                      class="flex gap-2 text-sm leading-7 text-muted"
                    >
                      <span class="text-ink">·</span>
                      <span v-html="inlineMarkdown(bullet)" />
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          </div>
        </article>
      </div>
    </PanelCard>
  </div>
</template>
