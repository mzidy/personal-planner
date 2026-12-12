<script setup lang="ts">
import type { FinanceOverview } from '~~/shared/types/planner'
import type { MarketsOverview } from '~~/shared/types/markets'
import MarketsIndexTrendChart from '~/components/markets/IndexTrendChart.vue'
import MarketsPriceMaChart from '~/components/markets/PriceMaChart.vue'
import MarketsVolatilityStrip from '~/components/markets/VolatilityStrip.vue'
import type { TickerSeries } from '~~/shared/types/ticker-series'
import { decimal, enumLabel } from '~~/shared/utils/slovene'
import { requestErrorMessage } from '~~/shared/utils/request-error'

const props = defineProps<{
  section: 'overview' | 'investing' | 'income' | 'expenses'
}>()

const { currency, percent, shortDate, toIso } = useExecutiveFormat()
const { data: finance, refresh } = await usePlannerFetch<FinanceOverview>('finance-page', '/api/finance/overview')
const { data: markets } = await usePlannerFetch<MarketsOverview>('finance-markets', '/api/markets/indices')

const filteredTransactions = computed(() => {
  if (!finance.value) {
    return []
  }

  switch (props.section) {
    case 'income':
      return finance.value.transactions.filter(item => item.direction === 'income')
    case 'expenses':
      return finance.value.transactions.filter(item => item.direction === 'expense')
    case 'investing':
      return finance.value.transactions.filter(item => {
        const category = finance.value?.categories.find(categoryItem => categoryItem.id === item.categoryId)
        return category?.name.toLowerCase().includes('investment') || item.title.toLowerCase().includes('dividend')
      })
    default:
      return finance.value.transactions
  }
})

const visibleAccounts = computed(() => {
  if (!finance.value) {
    return []
  }

  if (props.section === 'investing') {
    return finance.value.accounts.filter(account => account.type === 'investment')
  }

  if (props.section === 'overview') {
    return finance.value.accounts
  }

  return finance.value.accounts.filter(account => account.type !== 'investment')
})

const visibleCategories = computed(() => {
  if (!finance.value) {
    return []
  }

  switch (props.section) {
    case 'income':
      return finance.value.categories.filter(item => item.type === 'income')
    case 'expenses':
      return finance.value.categories.filter(item => item.type === 'expense')
    case 'investing':
      return finance.value.categories.filter(item => item.name.toLowerCase().includes('investment'))
    default:
      return finance.value.categories
  }
})

const sectionHeading = computed(() => {
  switch (props.section) {
    case 'investing':
      return 'Dolgoročni kapital ostaja na očeh.'
    case 'income':
      return 'Prihodke je preprosto preveriti.'
    case 'expenses':
      return 'Odhodki naj bodo premišljeni.'
    default:
      return 'Tvoje premoženje diha.'
  }
})

const sectionSubtitle = computed(() => {
  switch (props.section) {
    case 'investing':
      return 'Spremljaj stanje naložb, ponovna vlaganja in sestavo portfelja, ne da bi se načrtovalnik spremenil v borzni terminal.'
    case 'income':
      return 'Prilivi so ločeni od ostalih zapisov, da so plača, dividende in prenosi berljivi na prvi pogled.'
    case 'expenses':
      return 'Osredotoči se na nenujne izdatke, pritisk na mejo porabe in proračune po kategorijah, da lahko hitro ukrepaš.'
    default:
      return 'Ročno beleženje denarja ostaja preprosto, mesečna slika pa dovolj jasna za premišljene odločitve.'
  }
})

const tickerInput = ref('')
const tickerSeries = ref<TickerSeries | null>(null)
const loadingTicker = ref(false)
const tickerError = ref('')

async function lookupTicker() {
  const symbol = tickerInput.value.trim()
  if (!symbol || loadingTicker.value) {
    return
  }

  loadingTicker.value = true
  tickerError.value = ''

  try {
    tickerSeries.value = await $fetch<TickerSeries>('/api/markets/series', { query: { symbol } })
  } catch (error) {
    tickerSeries.value = null
    tickerError.value = requestErrorMessage(error, 'Te oznake ni bilo mogoče naložiti.')
  } finally {
    loadingTicker.value = false
  }
}

/** A ticker picked on the watchlist is charted here. */
function showTicker(symbol: string) {
  tickerInput.value = symbol
  lookupTicker()
}

function signedPercent(value: number | null) {
  if (value === null) {
    return '—'
  }
  return `${value > 0 ? '+' : ''}${decimal(value, 2)} %`
}

function percentTone(value: number | null) {
  if (!value) {
    return 'text-muted'
  }
  return value > 0 ? 'text-emerald-700' : 'text-rose-700'
}

const INVESTMENT_CURRENCIES = ['USD', 'EUR', 'GBP', 'CHF', 'JPY']

/**
 * Creates a real investment position, so an entry made here also shows up under
 * Investments and is counted by Portfolio management — rather than living in a
 * second, parallel ledger.
 */
const investment = reactive({
  kind: 'stock' as 'etf' | 'stock' | 'option',
  symbol: '',
  lot: '',
  price: '',
  openedAt: '',
  currency: 'USD'
})

const savingInvestment = ref(false)
const investmentError = ref('')
const investmentSaved = ref('')

const investmentValid = computed(
  () => Boolean(investment.symbol.trim()) && Number(investment.lot) > 0 && Number(investment.price) >= 0
)

onMounted(() => {
  if (!investment.openedAt) {
    investment.openedAt = new Date().toISOString().slice(0, 10)
  }
})

async function addInvestment() {
  if (!investmentValid.value || savingInvestment.value) {
    return
  }

  savingInvestment.value = true
  investmentError.value = ''
  investmentSaved.value = ''

  try {
    await $fetch('/api/investments/positions', {
      method: 'POST',
      body: {
        kind: investment.kind,
        symbol: investment.symbol.trim().toUpperCase(),
        quantity: Number(investment.lot),
        unitCost: Number(investment.price),
        currency: investment.currency,
        openedAt: investment.openedAt || null
      }
    })

    investmentSaved.value = `${investment.symbol.trim().toUpperCase()}: dodano.`
    investment.symbol = ''
    investment.lot = ''
    investment.price = ''
  } catch (error) {
    investmentError.value = requestErrorMessage(error, 'Naložbe ni bilo mogoče shraniti.')
  } finally {
    savingInvestment.value = false
  }
}

const form = reactive({
  accountId: '',
  categoryId: '',
  title: 'Nova postavka',
  amount: 250,
  direction: 'expense',
  status: 'verified',
  occurredAt: new Date().toISOString().slice(0, 16),
  notes: ''
})

watch(
  finance,
  value => {
    if (!value) {
      return
    }
    form.accountId ||= value.accounts[0]?.id || ''
    form.categoryId ||= value.categories.find(item => item.type === form.direction)?.id || value.categories[0]?.id || ''
  },
  { immediate: true }
)

watch(
  () => form.direction,
  direction => {
    const category = finance.value?.categories.find(item => item.type === direction)
    if (category) {
      form.categoryId = category.id
    }
  }
)

async function createTransaction() {
  await $fetch('/api/finance/transactions', {
    method: 'POST',
    body: {
      ...form,
      amount: Number(form.amount),
      occurredAt: toIso(form.occurredAt)
    }
  })
  await refresh()
}
</script>

<template>
  <div v-if="finance" class="space-y-8">
    <AppPageHero eyebrow="Finančni povzetek" :title="sectionHeading" :subtitle="sectionSubtitle">
      <template #aside>
        <PanelCard class="min-w-[14rem]" tone="muted">
          <p class="eyebrow">Neto vrednost</p>
          <p class="mt-3 font-display text-4xl font-bold tracking-[-0.06em]">{{ currency(finance.netWorth) }}</p>
        </PanelCard>
      </template>
    </AppPageHero>

    <FinanceTabs />

    <!-- Above Markets: one ticker against its 200-day average, and the watchlist beside it. -->
    <div v-if="section === 'investing'" class="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <PanelCard class="min-w-0 space-y-4">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p class="eyebrow">Oznaka delnice</p>
            <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Cena in 200-dnevno povprečje</h2>
            <p class="mt-1 text-sm text-muted">Zaključni tečaji zadnjih dvanajstih mesecev.</p>
          </div>
          <form class="flex flex-wrap items-center gap-2" @submit.prevent="lookupTicker">
            <input
              v-model="tickerInput"
              class="w-40 rounded-2xl bg-surface-low px-4 py-3 uppercase outline-none"
              type="text"
              maxlength="12"
              placeholder="AAPL"
              autocapitalize="characters"
              spellcheck="false"
            />
            <button
              class="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-40"
              :disabled="loadingTicker || !tickerInput.trim()"
            >
              {{ loadingTicker ? 'Nalaganje …' : 'Prikaži' }}
            </button>
          </form>
        </div>

        <p v-if="tickerError" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {{ tickerError }}
        </p>

        <template v-if="tickerSeries">
          <div class="flex flex-wrap items-end gap-x-8 gap-y-2 border-t border-outline/10 pt-4">
            <div>
              <p class="eyebrow">{{ tickerSeries.symbol }}</p>
              <p class="mt-1 text-sm text-muted">{{ tickerSeries.name }}</p>
            </div>
            <div>
              <p class="eyebrow">Sprememba v 12 mesecih</p>
              <p class="mt-1 font-display text-xl font-bold" :class="percentTone(tickerSeries.changePercent)">
                {{ signedPercent(tickerSeries.changePercent) }}
              </p>
            </div>
            <div>
              <p class="eyebrow">Glede na 200-dnevno povprečje</p>
              <p class="mt-1 font-display text-xl font-bold" :class="percentTone(tickerSeries.gapToMa200Percent)">
                {{ signedPercent(tickerSeries.gapToMa200Percent) }}
              </p>
            </div>
          </div>

          <MarketsPriceMaChart :series="tickerSeries" />
        </template>

        <p
          v-else-if="!tickerError"
          class="rounded-soft bg-surface-low px-4 py-8 text-center text-sm text-muted"
        >
          Vpiši oznako za prikaz grafa, na primer AAPL, MSFT ali VWCE.DE.
        </p>
      </PanelCard>

      <FinanceWatchlistCard @select="showTicker" />
    </div>

    <PanelCard class="space-y-4">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="eyebrow">Trgi</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Zadnjih 12 tednov</h2>
          <p class="mt-1 text-sm text-muted">
            Sprememba v odstotkih od prvega tedna, zato si oba indeksa delita isto os.
          </p>
        </div>
        <p v-if="markets?.fetchedAt && !markets.error" class="text-xs text-muted">
          V živo z Yahoo Finance · posodobljeno {{ shortDate(markets.fetchedAt) }}
        </p>
      </div>

      <MarketsIndexTrendChart v-if="markets && markets.series.length" :series="markets.series" />

      <MarketsVolatilityStrip v-if="markets?.volatility" :series="markets.volatility" />
      <p v-else class="rounded-soft bg-surface-low px-4 py-8 text-center text-sm text-muted">
        Podatki o trgih trenutno niso na voljo. Ob naslednjem nalaganju se osvežijo samodejno.
      </p>
    </PanelCard>

    <!-- Investing shows only this: the generic ledger cards belong to the other sections. -->
    <PanelCard v-if="section === 'investing'" class="space-y-4">
      <div>
        <p class="eyebrow">Nova transakcija</p>
        <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Dodaj naložbo</h2>
        <p class="mt-1 text-sm text-muted">
          Shrani se kot pozicija, zato je vidna tudi v razdelku
          <NuxtLink to="/investments" class="font-semibold text-accent">Naložbe</NuxtLink>.
        </p>
      </div>

      <form class="space-y-3" @submit.prevent="addInvestment">
        <div class="grid gap-3 md:grid-cols-2">
          <label class="block">
            <span class="eyebrow">Oznaka delnice</span>
            <input
              v-model="investment.symbol"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 uppercase outline-none"
              type="text"
              maxlength="24"
              placeholder="VWCE"
              autocapitalize="characters"
              spellcheck="false"
              required
            />
          </label>
          <label class="block">
            <span class="eyebrow">Vrsta</span>
            <select
              v-model="investment.kind"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            >
              <option value="stock">Delnica</option>
              <option value="etf">ETF</option>
            </select>
          </label>
        </div>

        <div class="grid gap-3 md:grid-cols-2">
          <label class="block">
            <span class="eyebrow">Količina</span>
            <input
              v-model="investment.lot"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="number"
              step="poljubno"
              min="0"
              placeholder="10"
              required
            />
          </label>
          <label class="block">
            <span class="eyebrow">Cena na enoto</span>
            <input
              v-model="investment.price"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="number"
              step="poljubno"
              min="0"
              placeholder="118.40"
              required
            />
          </label>
        </div>

        <div class="grid gap-3 md:grid-cols-2">
          <label class="block">
            <span class="eyebrow">Datum</span>
            <input
              v-model="investment.openedAt"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="date"
            />
          </label>
          <label class="block">
            <span class="eyebrow">Valuta</span>
            <select
              v-model="investment.currency"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            >
              <option v-for="code in INVESTMENT_CURRENCIES" :key="code" :value="code">{{ code }}</option>
            </select>
          </label>
        </div>

        <p v-if="investmentError" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {{ investmentError }}
        </p>
        <p v-else-if="investmentSaved" class="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {{ investmentSaved }}
        </p>

        <button
          class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white disabled:opacity-50"
          :disabled="savingInvestment || !investmentValid"
        >
          {{ savingInvestment ? 'Shranjevanje …' : 'Dodaj naložbo' }}
        </button>
      </form>
    </PanelCard>

    <div v-if="section !== 'investing'" class="grid gap-6 xl:grid-cols-[1.3fr_0.8fr]">
      <PanelCard class="space-y-4">
        <div class="grid gap-4 md:grid-cols-4">
          <div class="rounded-soft bg-surface-low px-4 py-4">
            <p class="eyebrow">Mesečna poraba</p>
            <p class="mt-2 text-xl font-semibold">{{ currency(finance.monthlySpend) }}</p>
          </div>
          <div class="rounded-soft bg-surface-low px-4 py-4">
            <p class="eyebrow">Mesečni prihodki</p>
            <p class="mt-2 text-xl font-semibold">{{ currency(finance.monthlyIncome) }}</p>
          </div>
          <div class="rounded-soft bg-surface-low px-4 py-4">
            <p class="eyebrow">Stopnja varčevanja</p>
            <p class="mt-2 text-xl font-semibold">{{ percent(finance.savingsRate) }}</p>
          </div>
          <div class="rounded-soft bg-surface-low px-4 py-4">
            <p class="eyebrow">Stanje proračuna</p>
            <p class="mt-2 text-xl font-semibold">{{ finance.budgetHealth }}</p>
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <div class="rounded-soft bg-surface-low px-5 py-5">
            <p class="eyebrow">Računi</p>
            <div class="mt-4 space-y-3">
              <div v-for="account in visibleAccounts" :key="account.id" class="flex items-center justify-between gap-4">
                <div>
                  <p class="font-semibold text-ink">{{ account.name }}</p>
                  <p class="text-sm text-muted">{{ enumLabel(account.type) }}</p>
                </div>
                <p class="font-semibold text-ink">{{ currency(account.balance) }}</p>
              </div>
            </div>
          </div>
          <div class="rounded-soft bg-surface-low px-5 py-5">
            <p class="eyebrow">{{ section === 'income' ? 'Kategorije prihodkov' : 'Proračuni po kategorijah' }}</p>
            <div class="mt-4 space-y-3">
              <div v-for="category in visibleCategories" :key="category.id" class="flex items-center justify-between gap-4">
                <div>
                  <p class="font-semibold text-ink">{{ category.name }}</p>
                  <p class="text-sm text-muted">{{ enumLabel(category.type) }}</p>
                </div>
                <p class="font-semibold text-ink">
                  {{ category.budget ? currency(category.budget) : category.type === 'income' ? 'Spremljano' : 'Brez omejitve' }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </PanelCard>

      <PanelCard tone="dark" class="space-y-4">
        <div>
          <p class="eyebrow text-white/55">Stanje proračuna</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">{{ finance.budgetHealth }}</h2>
        </div>
        <p class="text-sm leading-7 text-white/78">
          Trenutno si znotraj mesečne meje, zato ostane prostor za potovanja, ne da bi trpelo varčevanje.
        </p>
        <div class="rounded-soft bg-white/6 px-5 py-5">
          <p class="eyebrow text-white/55">Meja</p>
          <p class="mt-2 text-lg font-semibold text-white">
            {{ finance.target ? currency(finance.target.spendingLimit) : 'Cilj ni nastavljen' }}
          </p>
        </div>
      </PanelCard>
    </div>

    <div v-if="section !== 'investing'" class="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Postavke</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
            {{ section === 'income' ? 'Prihodki' : section === 'expenses' ? 'Odhodki' : 'Nedavne transakcije' }}
          </h2>
        </div>
        <div class="space-y-3">
          <article v-for="item in filteredTransactions" :key="item.id" class="rounded-soft bg-surface-low px-5 py-4">
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="font-semibold text-ink">{{ item.title }}</p>
                <p class="text-sm text-muted">{{ shortDate(item.occurredAt) }} · {{ item.notes || item.status }}</p>
              </div>
              <p class="font-semibold" :class="item.direction === 'income' ? 'text-emerald-600' : 'text-ink'">
                {{ item.direction === 'income' ? '+' : '-' }}{{ currency(item.amount) }}
              </p>
            </div>
          </article>
        </div>
      </PanelCard>

      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Nova transakcija</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Ročno beleženje denarja</h2>
        </div>
        <form class="space-y-3" @submit.prevent="createTransaction">
          <select v-model="form.accountId" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none">
            <option v-for="account in finance.accounts" :key="account.id" :value="account.id">
              {{ account.name }}
            </option>
          </select>
          <select v-model="form.direction" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none">
            <option value="expense">Odhodek</option>
            <option value="income">Prihodek</option>
          </select>
          <select v-model="form.categoryId" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none">
            <option v-for="category in finance.categories.filter(item => item.type === form.direction)" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
          <input v-model="form.title" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="text" />
          <input v-model.number="form.amount" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="number" min="1" />
          <input v-model="form.occurredAt" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="datetime-local" />
          <textarea v-model="form.notes" class="min-h-[7rem] w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" />
          <button class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white">Dodaj transakcijo</button>
        </form>
      </PanelCard>
    </div>
  </div>
</template>
