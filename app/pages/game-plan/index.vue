<script setup lang="ts">
import { ArrowRight, Check } from 'lucide-vue-next'
import { GAME_PLANS, gamePlanProgress, type GamePlanStates } from '~~/shared/utils/game-plans'

definePageMeta({
  middleware: 'protected'
})

const { data: states } = await usePlannerFetch<GamePlanStates>('game-plan', '/api/game-plan')

const plans = computed(() => GAME_PLANS.map(plan => ({ plan, progress: gamePlanProgress(plan, states.value || {}) })))
const done = computed(() => plans.value.reduce((sum, item) => sum + item.progress.done, 0))
const total = computed(() => plans.value.reduce((sum, item) => sum + item.progress.total, 0))

/** What to do next: the plan already under way, otherwise the first unfinished one. */
const current = computed(
  () => plans.value.find(item => item.progress.done > 0 && item.progress.next) || plans.value.find(item => item.progress.next) || null
)
</script>

<template>
  <div class="space-y-8">
    <AppPageHero
      eyebrow="Personal Game Plan"
      title="From saved post to real life"
      subtitle="Six posts you saved, each turned into steps you can carry out. Work on one plan at a time."
    >
      <template #aside>
        <PanelCard class="min-w-[14rem]" tone="muted">
          <p class="eyebrow">Steps done</p>
          <p class="mt-3 font-display text-4xl font-bold tracking-[-0.06em]">
            {{ done }}<span class="text-2xl text-muted">/{{ total }}</span>
          </p>
        </PanelCard>
      </template>
    </AppPageHero>

    <PanelCard v-if="current?.progress.next" class="flex flex-wrap items-center justify-between gap-4">
      <div class="min-w-0 flex-1 basis-64">
        <p class="eyebrow">{{ current.progress.done ? 'Continue' : 'Start here' }} · {{ current.plan.title }}</p>
        <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">{{ current.progress.next.title }}</h2>
        <p class="mt-1 text-sm text-muted">{{ current.progress.next.when }}</p>
      </div>
      <NuxtLink
        :to="`/game-plan/${current.plan.slug}#${current.progress.next.key}`"
        class="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white"
      >
        Open step <ArrowRight class="h-4 w-4" />
      </NuxtLink>
    </PanelCard>

    <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      <NuxtLink v-for="({ plan, progress }, index) in plans" :key="plan.slug" :to="`/game-plan/${plan.slug}`" class="block">
        <PanelCard class="flex h-full flex-col gap-4">
          <div class="flex items-center justify-between gap-3">
            <p class="eyebrow">Plan {{ index + 1 }}</p>
            <span v-if="!progress.next" class="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <Check class="h-3.5 w-3.5" /> Finished
            </span>
            <span v-else class="text-xs font-semibold tabular-nums text-muted">{{ progress.done }} of {{ progress.total }}</span>
          </div>
          <div class="flex-1">
            <h2 class="font-display text-2xl font-bold tracking-[-0.05em]">{{ plan.title }}</h2>
            <p class="mt-2 text-sm leading-6 text-muted">{{ plan.promise }}</p>
          </div>
          <div class="h-2 overflow-hidden rounded-full bg-surface-high">
            <div class="h-full rounded-full bg-teal" :style="{ width: `${progress.percent}%` }" />
          </div>
          <p class="text-xs text-muted">{{ plan.duration }} · from {{ plan.source.handle }}</p>
        </PanelCard>
      </NuxtLink>
    </div>
  </div>
</template>
