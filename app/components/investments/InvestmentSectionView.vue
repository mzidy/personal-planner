<script setup lang="ts">
import type {
  InvestmentKind,
  InvestmentsOverview,
  PositionWithMetrics
} from '~~/shared/types/investments'
import { decimal, enumLabel, plural } from '~~/shared/utils/slovene'

const props = defineProps<{
  /** Omit for the portfolio overview across every kind. */
  kind?: InvestmentKind
}>()

const { data: overview, refresh } = await usePlannerFetch<InvestmentsOverview>(
  'investments-overview',
  '/api/investments/overview'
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

const activeGroup = computed(() =>
  props.kind ? overview.value?.groups.find(group => group.kind === props.kind) || null : null
)

const shownTotals = computed(() => (activeGroup.value ? activeGroup.value : overview.value?.totals))

const isOption = computed(() => props.kind === 'option')

const form = reactive({
  symbol: '',
  name: '',
  quantity: '',
  unitCost: '',
  // v-model on a number input yields a number once filled in and '' when empty.
  currentPrice: '' as number | '',
  optionType: 'call' as 'call' | 'put',
  strike: '' as number | '',
  expiry: '',
  notes: ''
})

const saving = ref(false)
const errorMessage = ref('')
const priceDrafts = reactive<Record<string, number | ''>>({})

function money(value: number | null | undefined, currency = 'USD') {
  if (value === null || value === undefined) {
    return '—'
  }
  return value.toLocaleString('sl-SI', { style: 'currency', currency, maximumFractionDigits: 2 })
}

function signed(value: number, currency = 'USD') {
  const prefix = value > 0 ? '+' : ''
  return `${prefix}${money(value, currency)}`
}

function tone(value: number) {
  if (value === 0) return 'text-muted'
  return value > 0 ? 'text-emerald-700' : 'text-rose-700'
}

async function addPosition() {
  if (!props.kind || saving.value) {
    return
  }

  const symbol = form.symbol.trim()
  const quantity = Number(form.quantity)
  const unitCost = Number(form.unitCost)

  if (!symbol || !quantity || Number.isNaN(unitCost)) {
    return
  }

  saving.value = true
  errorMessage.value = ''

  try {
    await $fetch('/api/investments/positions', {
      method: 'POST',
      body: {
        kind: props.kind,
        symbol,
        name: form.name.trim(),
        quantity,
        unitCost,
        currentPrice: form.currentPrice === '' ? null : form.currentPrice,
        notes: form.notes.trim(),
        ...(isOption.value
          ? {
              optionType: form.optionType,
              strike: form.strike === '' ? null : form.strike,
              expiry: form.expiry || null
            }
          : {})
      }
    })

    form.symbol = ''
    form.name = ''
    form.quantity = ''
    form.unitCost = ''
    form.currentPrice = ''
    form.strike = ''
    form.expiry = ''
    form.notes = ''
    await refresh()
  } catch {
    errorMessage.value = 'Pozicije ni bilo mogoče dodati. Preveri oznako, količino in ceni.'
  } finally {
    saving.value = false
  }
}

async function savePrice(position: PositionWithMetrics) {
  const raw = priceDrafts[position.id]
  if (raw === undefined || raw === '') {
    return
  }

  errorMessage.value = ''

  try {
    await $fetch(`/api/investments/positions/${position.id}`, {
      method: 'PATCH',
      body: { currentPrice: raw }
    })
    delete priceDrafts[position.id]
    await refresh()
  } catch {
    errorMessage.value = 'Cene ni bilo mogoče posodobiti.'
  }
}

async function deletePosition(position: PositionWithMetrics) {
  errorMessage.value = ''

  try {
    await $fetch(`/api/investments/positions/${position.id}`, { method: 'DELETE' })
    await refresh()
  } catch {
    errorMessage.value = 'Pozicije ni bilo mogoče izbrisati.'
  }
}
</script>

<template>
  <div v-if="overview" class="space-y-8">
    <AppPageHero
      eyebrow="Portfelj"
      :title="activeGroup ? activeGroup.label : 'Naložbe'"
      :subtitle="activeGroup ? activeGroup.blurb : 'Vse, kar imaš v lasti, po skladih, delnicah in opcijah.'"
    >
      <template #aside>
        <PanelCard class="min-w-[14rem]" tone="muted">
          <p class="eyebrow">Tržna vrednost</p>
          <p class="mt-3 font-display text-4xl font-bold tracking-[-0.06em]">
            {{ money(shownTotals?.marketValue) }}
          </p>
          <p class="mt-2 text-sm" :class="tone(shownTotals?.profitLoss || 0)">
            {{ signed(shownTotals?.profitLoss || 0) }} ({{ decimal(shownTotals?.profitLossPercent || 0, 2) }} %)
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

    <p v-if="errorMessage" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ errorMessage }}
    </p>

    <div class="grid gap-4 md:grid-cols-4">
      <PanelCard>
        <p class="eyebrow">Pozicije</p>
        <p class="mt-2 text-2xl font-semibold">{{ shownTotals?.positionCount }}</p>
      </PanelCard>
      <PanelCard>
        <p class="eyebrow">Vloženo</p>
        <p class="mt-2 text-2xl font-semibold">{{ money(shownTotals?.invested) }}</p>
      </PanelCard>
      <PanelCard>
        <p class="eyebrow">Tržna vrednost</p>
        <p class="mt-2 text-2xl font-semibold">{{ money(shownTotals?.marketValue) }}</p>
      </PanelCard>
      <PanelCard>
        <p class="eyebrow">Nerealiziran dobiček/izguba</p>
        <p class="mt-2 text-2xl font-semibold" :class="tone(shownTotals?.profitLoss || 0)">
          {{ signed(shownTotals?.profitLoss || 0) }}
        </p>
        <p class="mt-1 text-sm text-muted">{{ decimal(shownTotals?.profitLossPercent || 0, 2) }} %</p>
      </PanelCard>
    </div>

    <!-- Overview: one card per kind -->
    <div v-if="!activeGroup" class="grid gap-6 xl:grid-cols-3">
      <PanelCard v-for="group in overview.groups" :key="group.kind" class="space-y-4">
        <div>
          <p class="eyebrow">{{ group.label }}</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">{{ money(group.marketValue) }}</h2>
          <p class="mt-1 text-sm text-muted">{{ group.blurb }}</p>
          <p class="mt-2 text-sm font-semibold" :class="tone(group.profitLoss)">
            {{ signed(group.profitLoss) }} ({{ decimal(group.profitLossPercent, 2) }} %)
            <span class="font-normal text-muted"> · {{ group.positionCount }} {{ plural(group.positionCount, 'pozicija', 'poziciji', 'pozicije', 'pozicij') }}</span>
          </p>
        </div>

        <div v-if="group.positions.length" class="space-y-2">
          <div
            v-for="position in group.positions.slice(0, 4)"
            :key="position.id"
            class="flex items-center justify-between gap-3 rounded-soft bg-surface-low px-4 py-3"
          >
            <div class="min-w-0">
              <p class="font-semibold text-ink">{{ position.symbol }}</p>
              <p class="truncate text-xs text-muted">{{ position.name || `${position.quantity} @ ${money(position.unitCost)}` }}</p>
            </div>
            <p class="shrink-0 text-sm font-semibold" :class="tone(position.profitLoss)">
              {{ decimal(position.profitLossPercent, 1) }} %
            </p>
          </div>
          <NuxtLink
            :to="`/investments/${group.kind === 'stock' ? 'stocks' : group.kind === 'option' ? 'options' : 'etf'}`"
            class="block pt-1 text-sm font-semibold text-accent"
          >
            Prikaži vse →
          </NuxtLink>
        </div>
        <p v-else class="rounded-soft bg-surface-low px-4 py-6 text-center text-sm text-muted">
          Tukaj še ni ničesar.
        </p>
      </PanelCard>
    </div>

    <!-- Per-kind: add form + holdings -->
    <template v-else>
      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Nova pozicija</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
            Dodaj {{ isOption ? 'opcijo' : activeGroup.label === 'ETF' ? 'sklad' : 'delnico' }}
          </h2>
        </div>
        <form class="space-y-3" @submit.prevent="addPosition">
          <div class="grid gap-3 md:grid-cols-[0.7fr_1.3fr]">
            <input
              v-model="form.symbol"
              class="w-full rounded-2xl bg-surface-low px-4 py-3 uppercase outline-none"
              type="text"
              :placeholder="isOption ? 'SPY' : activeGroup.label === 'ETF' ? 'VWCE' : 'AAPL'"
              required
            />
            <input
              v-model="form.name"
              class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="text"
              placeholder="Ime (neobvezno)"
            />
          </div>

          <div class="grid gap-3 md:grid-cols-3">
            <label class="block">
              <span class="eyebrow">{{ isOption ? 'Pogodbe' : 'Količina' }}</span>
              <input
                v-model="form.quantity"
                class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
                type="number"
                step="poljubno"
                min="0"
                placeholder="10"
                required
              />
            </label>
            <label class="block">
              <span class="eyebrow">{{ isOption ? 'Plačana premija' : 'Nakupna cena' }}</span>
              <input
                v-model="form.unitCost"
                class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
                type="number"
                step="poljubno"
                min="0"
                placeholder="102.50"
                required
              />
            </label>
            <label class="block">
              <span class="eyebrow">Trenutna cena</span>
              <input
                v-model="form.currentPrice"
                class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
                type="number"
                step="poljubno"
                min="0"
                placeholder="Neobvezno"
              />
            </label>
          </div>

          <div v-if="isOption" class="grid gap-3 md:grid-cols-3">
            <label class="block">
              <span class="eyebrow">Vrsta</span>
              <select v-model="form.optionType" class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none">
                <option value="call">Nakupna (call)</option>
                <option value="put">Prodajna (put)</option>
              </select>
            </label>
            <label class="block">
              <span class="eyebrow">Izvršilna cena</span>
              <input
                v-model="form.strike"
                class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
                type="number"
                step="poljubno"
                min="0"
                placeholder="450"
              />
            </label>
            <label class="block">
              <span class="eyebrow">Zapadlost</span>
              <input v-model="form.expiry" class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="date" />
            </label>
          </div>

          <input
            v-model="form.notes"
            class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            type="text"
            placeholder="Opombe (neobvezno)"
          />
          <button
            class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white disabled:opacity-50"
            :disabled="saving || !form.symbol.trim() || !form.quantity || !form.unitCost"
          >
            Dodaj pozicijo
          </button>
        </form>
      </PanelCard>

      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">V lasti</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
            {{ activeGroup.positionCount }} {{ plural(activeGroup.positionCount, 'pozicija', 'poziciji', 'pozicije', 'pozicij') }}
          </h2>
        </div>

        <p v-if="!activeGroup.positions.length" class="rounded-soft bg-surface-low px-4 py-8 text-center text-sm text-muted">
          {{ activeGroup.label }}: pozicij še ni. Prvo dodaj zgoraj.
        </p>

        <div v-else class="space-y-3">
          <article v-for="position in activeGroup.positions" :key="position.id" class="rounded-soft bg-surface-low px-5 py-4">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="font-display text-lg font-bold tracking-[-0.03em] text-ink">{{ position.symbol }}</p>
                  <StatusPill
                    v-if="position.optionType"
                    :label="enumLabel(position.optionType)"
                    :tone="position.optionType === 'call' ? 'teal' : 'mist'"
                  />
                  <span v-if="!position.priced" class="text-xs font-semibold text-muted">ni sprotne cene</span>
                </div>
                <p v-if="position.name" class="mt-1 text-sm text-muted">{{ position.name }}</p>
                <p class="mt-1 text-sm text-muted">
                  {{ position.quantity }} {{ isOption ? plural(position.quantity, 'pogodba', 'pogodbi', 'pogodbe', 'pogodb') : plural(position.quantity, 'enota', 'enoti', 'enote', 'enot') }} po {{ money(position.unitCost, position.currency) }}
                  <span v-if="position.strike"> · izvršilna cena {{ money(position.strike, position.currency) }}</span>
                  <span v-if="position.expiry"> · zapade {{ position.expiry }}</span>
                </p>
                <p v-if="position.notes" class="mt-1 text-sm text-muted">{{ position.notes }}</p>
              </div>

              <div class="text-right">
                <p class="font-display text-xl font-bold tracking-[-0.03em] text-ink">
                  {{ money(position.marketValue, position.currency) }}
                </p>
                <p class="mt-1 text-sm font-semibold" :class="tone(position.profitLoss)">
                  {{ signed(position.profitLoss, position.currency) }} ({{ decimal(position.profitLossPercent, 2) }} %)
                </p>
                <p class="mt-1 text-xs text-muted">Vloženo {{ money(position.invested, position.currency) }}</p>
              </div>
            </div>

            <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <input
                  v-model="priceDrafts[position.id]"
                  class="w-36 rounded-full bg-surface px-4 py-2 text-sm outline-none"
                  type="number"
                  step="poljubno"
                  min="0"
                  :placeholder="position.currentPrice !== null ? `Cena ${position.currentPrice}` : 'Nastavi ceno'"
                  @keyup.enter="savePrice(position)"
                />
                <button
                  class="rounded-full bg-surface px-4 py-2 text-xs font-semibold text-ink disabled:opacity-40"
                  type="button"
                  :disabled="!priceDrafts[position.id]"
                  @click="savePrice(position)"
                >
                  Posodobi ceno
                </button>
              </div>
              <button class="text-xs font-semibold text-rose-700" type="button" @click="deletePosition(position)">
                Izbriši
              </button>
            </div>
          </article>
        </div>
      </PanelCard>
    </template>
  </div>
</template>
