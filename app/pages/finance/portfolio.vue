<script setup lang="ts">
import type { PortfolioOverview, PortfolioRuleRecord } from '~~/shared/types/portfolio'
import { enumLabel } from '~~/shared/utils/slovene'

definePageMeta({
  middleware: 'protected'
})

const { data: overview, refresh } = await usePlannerFetch<PortfolioOverview>(
  'portfolio-overview',
  '/api/portfolio/overview'
)

const form = reactive({
  name: '',
  description: '',
  dateSet: '',
  isIndex: false,
  geo: ''
})

const saving = ref(false)
const errorMessage = ref('')

onMounted(() => {
  if (!form.dateSet) {
    form.dateSet = new Date().toISOString().slice(0, 10)
  }
})

function money(value: number | undefined) {
  return (value || 0).toLocaleString('sl-SI', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 })
}

function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('sl-SI', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

async function addRule() {
  const name = form.name.trim()
  if (!name || saving.value) {
    return
  }

  saving.value = true
  errorMessage.value = ''

  try {
    await $fetch('/api/portfolio/rules', {
      method: 'POST',
      body: {
        name,
        description: form.description.trim(),
        dateSet: form.dateSet || undefined,
        isIndex: form.isIndex,
        geo: form.geo.trim()
      }
    })
    form.name = ''
    form.description = ''
    form.isIndex = false
    form.geo = ''
    await refresh()
  } catch {
    errorMessage.value = 'Pravila ni bilo mogoče shraniti. Preveri ime in datum.'
  } finally {
    saving.value = false
  }
}

async function deleteRule(rule: PortfolioRuleRecord) {
  errorMessage.value = ''

  try {
    await $fetch(`/api/portfolio/rules/${rule.id}`, { method: 'DELETE' })
    await refresh()
  } catch {
    errorMessage.value = 'Pravila ni bilo mogoče izbrisati.'
  }
}
</script>

<template>
  <div v-if="overview" class="space-y-8">
    <AppPageHero
      eyebrow="Disciplina"
      title="Upravljanje portfelja"
      subtitle="Zapiši pravila, po katerih nameravaš vlagati, nato portfelj primerjaj z njimi."
    >
      <template #aside>
        <PanelCard class="min-w-[14rem]" tone="muted">
          <p class="eyebrow">Zapisana pravila</p>
          <p class="mt-3 font-display text-4xl font-bold tracking-[-0.06em]">{{ overview.rules.length }}</p>
          <p class="mt-2 text-sm text-muted">pozicij za preverjanje: {{ overview.positions.length }}</p>
        </PanelCard>
      </template>
    </AppPageHero>

    <FinanceTabs />

    <p v-if="errorMessage" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ errorMessage }}
    </p>

    <!-- Section 1: rules -->
    <PanelCard class="space-y-4">
      <div>
        <p class="eyebrow">1. del</p>
        <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Določi pravila</h2>
        <p class="mt-1 text-sm text-muted">Omejitve, po katerih želiš vlagati.</p>
      </div>

      <p v-if="!overview.rules.length" class="rounded-soft bg-surface-low px-4 py-8 text-center text-sm text-muted">
        Pravil še ni. Prvo dodaj spodaj.
      </p>

      <div v-else class="space-y-3">
        <article v-for="rule in overview.rules" :key="rule.id" class="rounded-soft bg-surface-low px-5 py-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-semibold text-ink">{{ rule.name }}</p>
                <StatusPill v-if="rule.isIndex" label="Indeks" tone="teal" />
                <StatusPill v-if="rule.geo" :label="rule.geo" tone="mist" />
              </div>
              <p v-if="rule.description" class="mt-2 text-sm leading-6 text-muted">{{ rule.description }}</p>
              <p class="mt-2 text-xs text-muted">Določeno {{ formatDate(rule.dateSet) }}</p>
            </div>
            <button class="shrink-0 text-xs font-semibold text-rose-700" @click="deleteRule(rule)">Izbriši</button>
          </div>
        </article>
      </div>

      <form class="space-y-3 border-t border-outline/10 pt-4" @submit.prevent="addRule">
        <input
          v-model="form.name"
          class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
          type="text"
          placeholder="Ime pravila, npr. Nikoli več kot 5 % v eni delnici"
          required
        />
        <input
          v-model="form.description"
          class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
          type="text"
          placeholder="Dodaten opis (neobvezno)"
        />
        <div class="grid gap-3 md:grid-cols-3">
          <label class="block">
            <span class="eyebrow">Datum določitve</span>
            <input
              v-model="form.dateSet"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="date"
            />
          </label>
          <label class="block">
            <span class="eyebrow">Območje</span>
            <input
              v-model="form.geo"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="text"
              placeholder="npr. svet, ZDA, Evropa"
            />
          </label>
          <label class="flex items-center gap-3 self-end rounded-2xl bg-surface-low px-4 py-3">
            <input v-model="form.isIndex" class="h-4 w-4 accent-black" type="checkbox" />
            <span class="text-sm font-semibold text-ink">Je indeks</span>
          </label>
        </div>
        <button
          class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white disabled:opacity-50"
          :disabled="saving || !form.name.trim()"
        >
          Dodaj pravilo
        </button>
      </form>
    </PanelCard>

    <!-- Section 2: portfolio -->
    <PanelCard class="space-y-4">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="eyebrow">2. del</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Portfelj</h2>
          <p class="mt-1 text-sm text-muted">Naložbe, ki jih bodo ta pravila preverjala.</p>
        </div>
        <div v-if="overview.positions.length" class="text-right">
          <p class="eyebrow">Tržna vrednost</p>
          <p class="mt-1 font-display text-2xl font-bold tracking-[-0.04em]">{{ money(overview.marketValue) }}</p>
        </div>
      </div>

      <p v-if="!overview.positions.length" class="rounded-soft bg-surface-low px-4 py-8 text-center text-sm leading-6 text-muted">
        Pozicij še ni. Dodaš jih na strani
        <NuxtLink to="/investments" class="font-semibold text-accent">Naložbe</NuxtLink>
        in tukaj se pokažejo za primerjavo s pravili.
      </p>

      <div v-else class="space-y-3">
        <div
          v-for="position in overview.positions"
          :key="position.id"
          class="flex flex-wrap items-center justify-between gap-3 rounded-soft bg-surface-low px-5 py-4"
        >
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="font-semibold text-ink">{{ position.symbol }}</p>
              <StatusPill :label="enumLabel(position.kind)" tone="mist" />
            </div>
            <p v-if="position.name" class="mt-1 text-sm text-muted">{{ position.name }}</p>
          </div>
          <p class="shrink-0 font-semibold text-ink">{{ money(position.marketValue) }}</p>
        </div>
      </div>

      <p class="rounded-soft bg-surface-low px-4 py-3 text-xs leading-5 text-muted">
        Samodejno preverjanje pozicij glede na zgornja pravila še ni narejeno. Pravila in naložbe se za zdaj beležijo ločeno.
      </p>
    </PanelCard>
  </div>
</template>
