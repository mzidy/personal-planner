<script setup lang="ts">
import { ArrowLeft, Check, ExternalLink, Plus } from 'lucide-vue-next'
import { GAME_PLANS, gamePlanBySlug, gamePlanProgress, gamePlanStepId, type GamePlanStates, type GamePlanStep } from '~~/shared/utils/game-plans'
import { requestErrorMessage } from '~~/shared/utils/request-error'

definePageMeta({
  middleware: 'protected',
  validate: route => Boolean(gamePlanBySlug(String(route.params.slug)))
})

const route = useRoute()
const plan = gamePlanBySlug(String(route.params.slug))!
const following = GAME_PLANS[GAME_PLANS.indexOf(plan) + 1] || null

const { data: states } = await usePlannerFetch<GamePlanStates>('game-plan', '/api/game-plan')

const progress = computed(() => gamePlanProgress(plan, states.value || {}))
const idOf = (step: GamePlanStep) => gamePlanStepId(plan, step)
const stateOf = (step: GamePlanStep) => states.value?.[idOf(step)] || { done: false, note: '', added: false }

const notes = reactive<Record<string, string>>(Object.fromEntries(plan.steps.map(step => [step.key, stateOf(step).note])))
const errorMessage = ref('')

/*
 * One request at a time, in order. Leaving a note saves it, and the click that
 * left it is often on this step's tick or Add button; those stay enabled so
 * that click is not lost, and queueing keeps an older answer from landing last.
 */
let queue: Promise<void> = Promise.resolve()

function send(request: () => Promise<GamePlanStates>) {
  queue = queue.then(async () => {
    try {
      states.value = await request()
      errorMessage.value = ''
    } catch (error) {
      errorMessage.value = requestErrorMessage(error, 'Tega ni bilo mogoče shraniti. Poskusi znova.')
    }
  })
}

const patch = (step: GamePlanStep, body: { done?: boolean; note?: string }) =>
  send(() => $fetch<GamePlanStates>(`/api/game-plan/steps/${idOf(step)}`, { method: 'PATCH', body }))

function toggle(step: GamePlanStep) {
  patch(step, { done: !stateOf(step).done })
}

/** Notes save when the field is left, and only if they changed. */
function saveNote(step: GamePlanStep) {
  const note = (notes[step.key] || '').trim()
  if (note !== stateOf(step).note) {
    patch(step, { note })
  }
}

function add(step: GamePlanStep) {
  send(() => $fetch<GamePlanStates>(`/api/game-plan/steps/${idOf(step)}/add`, { method: 'POST' }))
}
</script>

<template>
  <div class="space-y-8">
    <NuxtLink to="/game-plan" class="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
      <ArrowLeft class="h-4 w-4" /> Vsi načrti
    </NuxtLink>

    <AppPageHero :eyebrow="plan.duration" :title="plan.title" :subtitle="plan.promise">
      <template #aside>
        <PanelCard class="min-w-[14rem]" tone="muted">
          <p class="eyebrow">Napredek</p>
          <p class="mt-3 font-display text-4xl font-bold tracking-[-0.06em]">
            {{ progress.done }}<span class="text-2xl text-muted">/{{ progress.total }}</span>
          </p>
        </PanelCard>
      </template>
    </AppPageHero>

    <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Ideje</p>
          <a
            :href="plan.source.url"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-accent"
          >
            »{{ plan.source.title }}«, {{ plan.source.author }} <ExternalLink class="h-3.5 w-3.5" />
          </a>
        </div>
        <dl class="space-y-3">
          <div v-for="idea in plan.ideas" :key="idea.name">
            <dt class="font-semibold">{{ idea.name }}</dt>
            <dd class="text-sm leading-6 text-muted">{{ idea.gist }}</dd>
          </div>
        </dl>
      </PanelCard>
      <PanelCard tone="muted">
        <p class="eyebrow">Realen pogled</p>
        <p class="mt-3 text-sm leading-7">{{ plan.realityCheck }}</p>
      </PanelCard>
    </div>

    <p v-if="errorMessage" role="alert" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{{ errorMessage }}</p>

    <ol class="space-y-4">
      <li v-for="(step, index) in plan.steps" :id="step.key" :key="step.key" class="scroll-mt-28">
        <PanelCard class="space-y-4">
          <div class="flex items-start gap-4">
            <button
              type="button"
              role="checkbox"
              :aria-checked="stateOf(step).done"
              :aria-label="`${index + 1}. korak opravljen: ${step.title}`"
              class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-semibold transition-colors"
              :class="stateOf(step).done ? 'bg-ink text-white' : 'border-2 border-outline/40 text-muted hover:border-ink hover:text-ink'"
              @click="toggle(step)"
            >
              <Check v-if="stateOf(step).done" class="h-5 w-5" />
              <template v-else>{{ index + 1 }}</template>
            </button>
            <div class="min-w-0">
              <h2 class="font-display text-xl font-bold tracking-[-0.04em]">{{ step.title }}</h2>
              <p class="mt-1 text-sm text-muted">{{ step.when }}</p>
            </div>
          </div>

          <div class="space-y-4 sm:pl-14">
            <ul class="list-disc space-y-2 pl-5 text-sm leading-6">
              <li v-for="action in step.actions" :key="action">{{ action }}</li>
            </ul>
            <p class="text-sm leading-6"><span class="font-semibold">Opravljeno, ko:</span> {{ step.doneWhen }}</p>

            <label v-if="step.write" class="block">
              <span class="text-sm font-semibold">{{ step.write }}</span>
              <textarea
                v-model="notes[step.key]"
                rows="3"
                maxlength="4000"
                class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 text-sm leading-6 outline-none"
                placeholder="Piši sem. Shrani se, ko zapustiš polje."
                @blur="saveNote(step)"
              />
            </label>

            <div v-if="step.add" class="flex flex-wrap items-center gap-3 rounded-soft bg-surface-low px-4 py-3">
              <p class="min-w-0 flex-1 basis-56 text-sm">{{ step.add.text }}</p>
              <NuxtLink
                v-if="stateOf(step).added"
                :to="step.add.kind === 'routine' ? '/priorities/routine' : '/priorities'"
                class="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700"
              >
                <Check class="h-4 w-4" /> {{ step.add.kind === 'routine' ? 'V tvoji dnevni rutini' : 'Med tvojimi nalogami' }}
              </NuxtLink>
              <button
                v-else
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
                @click="add(step)"
              >
                <Plus class="h-4 w-4" /> {{ step.add.kind === 'routine' ? 'Dodaj v dnevno rutino' : 'Dodaj med naloge' }}
              </button>
            </div>
          </div>
        </PanelCard>
      </li>
    </ol>

    <NuxtLink v-if="following" :to="`/game-plan/${following.slug}`" class="block text-sm font-semibold text-accent">
      Naslednji načrt: {{ following.title }} →
    </NuxtLink>
  </div>
</template>
