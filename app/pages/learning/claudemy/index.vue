<script setup lang="ts">
import type { ClaudemyCourseRecord, ClaudemyCourseSummary, ClaudemyLevel } from '~~/shared/types/claudemy'
import { CLAUDEMY_STAGES, claudemyStageIndex, isClaudemyWorking } from '~~/shared/utils/claudemy-stages'
import { enumLabel, plural } from '~~/shared/utils/slovene'
import { requestErrorMessage } from '~~/shared/utils/request-error'

definePageMeta({
  middleware: 'protected'
})

useHead({ title: 'Claudemy' })

const { data: courses } = await usePlannerFetch<ClaudemyCourseSummary[]>('claudemy-courses', '/api/learning/claudemy/courses')

/** What every course together has used so far. */
const totals = computed(() =>
  (courses.value || []).reduce(
    (sum, course) => ({
      inputTokens: sum.inputTokens + course.inputTokens,
      outputTokens: sum.outputTokens + course.outputTokens,
      webSearches: sum.webSearches + course.webSearches
    }),
    { inputTokens: 0, outputTokens: 0, webSearches: 0 }
  )
)

const form = reactive({
  topic: '',
  level: 'beginner' as ClaudemyLevel,
  lessonCount: 12,
  person: ''
})
const creating = ref(false)
const errorMessage = ref('')

async function createCourse() {
  if (!form.topic.trim() || creating.value) {
    return
  }
  creating.value = true
  errorMessage.value = ''

  try {
    const course = await $fetch<ClaudemyCourseRecord>('/api/learning/claudemy/courses', {
      method: 'POST',
      body: { ...form, topic: form.topic.trim(), person: form.person.trim() }
    })
    await navigateTo(`/learning/claudemy/${course.id}`)
  } catch (error) {
    errorMessage.value = requestErrorMessage(error, 'Tečaja ni bilo mogoče začeti.')
  } finally {
    creating.value = false
  }
}

function stageLabel(course: ClaudemyCourseSummary) {
  if (course.error) {
    return 'Ustavljeno'
  }
  if (course.stage === 'done') {
    return 'Pripravljeno'
  }
  const index = claudemyStageIndex(course.stage)
  return `${index + 1} od ${CLAUDEMY_STAGES.length} · ${CLAUDEMY_STAGES[index]?.label}`
}

function stageTone(course: ClaudemyCourseSummary) {
  if (course.error) {
    return 'danger'
  }
  if (course.stage === 'done') {
    return 'teal'
  }
  return isClaudemyWorking(course.stage) ? 'mist' : 'ink'
}

function formatDay(value: string) {
  return new Date(value).toLocaleDateString('sl-SI', { month: 'short', day: 'numeric' })
}
</script>

<template>
  <div class="space-y-8">
    <div class="pointer-events-none sticky top-24 z-20 -mb-4 flex justify-end">
      <ClaudemyUsageMeter
        class="pointer-events-auto"
        label="Vsi tečaji"
        :input-tokens="totals.inputTokens"
        :output-tokens="totals.outputTokens"
        :web-searches="totals.webSearches"
      />
    </div>

    <AppPageHero
      eyebrow="Učenje z AI · Claudemy"
      title="Katerakoli tema kot kratek zvočni tečaj."
      subtitle="Claudemy temo razišče na spletu, ugotovi, o čem se večina dobrih virov strinja in kje se razhajajo, nato pa napiše dvominutne lekcije za dva voditelja. Vsaka ima kartico za en zaslon in eno majhno stvar za preizkus. Lekcije so v angleščini."
    />

    <p v-if="errorMessage" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ errorMessage }}
    </p>

    <div class="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <PanelCard class="space-y-5">
        <div>
          <p class="eyebrow">Nov tečaj</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Česa se želiš naučiti?</h2>
        </div>

        <form class="space-y-3" @submit.prevent="createCourse">
          <input
            v-model="form.topic"
            class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            type="text"
            maxlength="160"
            placeholder="Tema, npr. pogajanja, peka z drožmi, tehnični razgovori"
            required
          />
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="space-y-1">
              <span class="eyebrow">Raven</span>
              <select v-model="form.level" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none">
                <option value="beginner">Začetna</option>
                <option value="intermediate">Osnove že poznam</option>
                <option value="advanced">Napredna</option>
              </select>
            </label>
            <label class="space-y-1">
              <span class="eyebrow">Lekcije</span>
              <input
                v-model.number="form.lessonCount"
                class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
                type="number"
                min="4"
                max="20"
              />
            </label>
          </div>
          <label class="block space-y-1">
            <span class="eyebrow">Po delu ene osebe (neobvezno)</span>
            <input
              v-model="form.person"
              class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="text"
              maxlength="120"
              placeholder="npr. Chris Voss. Pusti prazno za širšo raziskavo teme."
            />
          </label>
          <button
            class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white disabled:opacity-50"
            :disabled="creating || form.topic.trim().length < 2"
          >
            {{ creating ? 'Začenjam …' : 'Ustvari tečaj' }}
          </button>
        </form>

        <div class="space-y-2 rounded-soft bg-surface-low px-5 py-4 text-sm leading-6 text-muted">
          <p class="font-semibold text-ink">Kako deluje</p>
          <p>
            Razčleni temo, prebere 20 do 40 strani (največ tri z istega mesta, tudi take, ki se ne strinjajo), zapiske združi v teme s številom virov, ki se strinjajo, in načrtuje lekcije. Najprej nastane prva lekcija, ostale pa, ko jo poslušaš in poveš, kaj naj se spremeni.
          </p>
          <p>
            Vsaka povezava na kartici vodi na stran, ki jo je tečaj res prebral. Izdelava traja 15 do 30 minut z odprto to stranjo in stane približno 3 do 6 $ porabe Claude API. Lekcije berejo glasovi tvojega brskalnika.
          </p>
        </div>
      </PanelCard>

      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Tečaji</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">{{ courses?.length || 0 }} {{ plural(courses?.length || 0, 'tečaj', 'tečaja', 'tečaji', 'tečajev') }}</h2>
        </div>
        <p v-if="!courses?.length" class="text-sm text-muted">Tečajev še ni. Začni prvega na levi.</p>
        <div v-else class="space-y-3">
          <NuxtLink
            v-for="course in courses"
            :key="course.id"
            :to="`/learning/claudemy/${course.id}`"
            class="block rounded-soft bg-surface-low px-5 py-4 transition-colors hover:bg-surface"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="font-semibold">{{ course.topic }}</p>
                <p class="mt-1 text-sm text-muted">
                  {{ enumLabel(course.level) }}<template v-if="course.person"> · po delu: {{ course.person }}</template> · napisane lekcije: {{ course.lessonsWritten }} od {{ course.lessonCount }} · poslušane: {{ course.lessonsHeard }}
                </p>
              </div>
              <div class="flex shrink-0 flex-col items-end gap-2">
                <StatusPill :label="stageLabel(course)" :tone="stageTone(course)" />
                <span class="text-xs text-muted">{{ formatDay(course.updatedAt) }}</span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </PanelCard>
    </div>
  </div>
</template>
