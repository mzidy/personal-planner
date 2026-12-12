<script setup lang="ts">
import type { GoalAreaWithMilestones } from '~~/shared/types/planner'
import { enumLabel } from '~~/shared/utils/slovene'

definePageMeta({
  middleware: 'protected'
})

const { percent, longDate, toIso } = useExecutiveFormat()
const { data: goals, refresh } = await usePlannerFetch<GoalAreaWithMilestones[]>('goals-page', '/api/goals')

const form = reactive({
  title: 'Nov letni cilj',
  summary: 'Cilj opiši v enem mirnem stavku.',
  currentPercent: 0,
  targetPercent: 100,
  tone: 'ink',
  dueDate: new Date().toISOString().slice(0, 16)
})

async function createGoal() {
  await $fetch('/api/goals', {
    method: 'POST',
    body: {
      ...form,
      dueDate: toIso(form.dueDate)
    }
  })
  await refresh()
}
</script>

<template>
  <div class="space-y-8">
    <AppPageHero
      eyebrow="Dolgoročna smer"
      title="Letni cilji"
      subtitle="Spremljaj dolgoročne cilje brez motivacijske navlake. Napredek je izmerjen, mejniki so konkretni."
    />

    <div class="grid gap-6 xl:grid-cols-[1.35fr_0.75fr]">
      <div class="grid gap-6 md:grid-cols-2">
        <PanelCard v-for="goal in goals" :key="goal.id" :tone="goal.tone === 'ink' ? 'light' : 'muted'" class="space-y-4">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="eyebrow">Področje</p>
              <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">{{ goal.title }}</h2>
            </div>
            <StatusPill :label="percent(goal.currentPercent)" :tone="goal.tone === 'teal' ? 'teal' : 'ink'" />
          </div>
          <p class="text-sm leading-7 text-muted">{{ goal.summary }}</p>
          <div class="h-2 rounded-full bg-surface-high">
            <div class="h-2 rounded-full bg-accent" :style="{ width: `${goal.currentPercent}%` }" />
          </div>
          <p class="text-sm text-muted">Ciljni datum: {{ goal.dueDate ? longDate(goal.dueDate) : 'brez roka' }}</p>
          <div class="space-y-2">
            <p class="eyebrow">Mejniki</p>
            <div v-for="milestone in goal.milestones" :key="milestone.id" class="rounded-soft bg-surface-low px-4 py-3">
              <div class="flex items-center justify-between gap-4">
                <p class="font-medium text-ink">{{ milestone.title }}</p>
                <StatusPill :label="enumLabel(milestone.status)" :tone="milestone.status === 'completed' ? 'teal' : 'mist'" />
              </div>
            </div>
          </div>
        </PanelCard>
      </div>

      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Ustvari cilj</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Dodaj novo letno usmeritev.</h2>
        </div>
        <form class="space-y-3" @submit.prevent="createGoal">
          <input v-model="form.title" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="text" />
          <textarea v-model="form.summary" class="min-h-[8rem] w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" />
          <input v-model.number="form.currentPercent" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="number" min="0" max="100" />
          <input v-model.number="form.targetPercent" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="number" min="0" max="100" />
          <select v-model="form.tone" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none">
            <option value="ink">Temna</option>
            <option value="teal">Zelena</option>
            <option value="mist">Svetla</option>
          </select>
          <input v-model="form.dueDate" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="datetime-local" />
          <button class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white">Ustvari cilj</button>
        </form>
      </PanelCard>
    </div>
  </div>
</template>
