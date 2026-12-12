<script setup lang="ts">
import type { StatsOverview } from '~~/shared/types/stats'
import {
  isPlausibleWeight,
  isoWeekStart,
  localNoonIso,
  parseWeight,
  todayIso
} from '~~/shared/utils/weigh-in'
import { GENDERS, GENDER_LABELS, ageOn, type Gender } from '~~/shared/utils/profile'
import StatsWeightTrendChart from '~/components/stats/WeightTrendChart.vue'
import { APPEARANCE_KEY } from '~/composables/useAppTheme'
import { decimal, plural } from '~~/shared/utils/slovene'
import { requestErrorMessage } from '~~/shared/utils/request-error'

definePageMeta({
  middleware: 'protected'
})

const { data: overview, refresh } = await usePlannerFetch<StatsOverview>('stats-overview', '/api/stats/overview')

const TABS = [
  { label: 'Pregled', to: '/stats' },
  { label: 'Osebna rast', to: '/stats/growth' }
]

const route = useRoute()

const dateInput = ref(todayIso())
const weightInput = ref('')
const bodyFatInput = ref('')
const notesInput = ref('')
const savingWeighIn = ref(false)

// v-model on a number input yields a number once filled in and '' when empty.
const heightInput = ref<number | ''>('')
const targetInput = ref<number | ''>('')
const genderInput = ref<Gender | ''>('')
const birthInput = ref('')
const savingProfile = ref(false)

const age = computed(() => (overview.value?.profile?.birthDate ? ageOn(overview.value.profile.birthDate, todayIso()) : null))

const errorMessage = ref('')

watch(
  overview,
  value => {
    heightInput.value = value?.profile?.heightCm ?? ''
    targetInput.value = value?.profile?.targetWeightKg ?? ''
    genderInput.value = value?.profile?.gender ?? ''
    birthInput.value = value?.profile?.birthDate ?? ''
  },
  { immediate: true }
)

async function saveProfile() {
  if (savingProfile.value) {
    return
  }

  savingProfile.value = true
  errorMessage.value = ''

  try {
    await $fetch('/api/stats/profile', {
      method: 'POST',
      body: {
        heightCm: heightInput.value === '' ? null : heightInput.value,
        targetWeightKg: targetInput.value === '' ? null : targetInput.value,
        gender: genderInput.value || null,
        birthDate: birthInput.value || null
      }
    })
    // Gender and age choose the automatic theme, so it may change now.
    await Promise.all([refresh(), refreshNuxtData(APPEARANCE_KEY)])
  } catch (error) {
    errorMessage.value = requestErrorMessage(error, 'Profila ni bilo mogoče shraniti. Preveri vrednosti in poskusi znova.')
  } finally {
    savingProfile.value = false
  }
}

/** The ISO week the chosen date falls in, which is what the entry replaces. */
const selectedWeekKey = computed(() => isoWeekStart(dateInput.value))

const selectedWeekLogged = computed(() =>
  Boolean(
    selectedWeekKey.value &&
      overview.value?.history.some(entry => entry.weekKey === selectedWeekKey.value)
  )
)

const weightValue = computed(() => parseWeight(weightInput.value))
const canSaveWeighIn = computed(
  () => isPlausibleWeight(weightValue.value) && Boolean(localNoonIso(dateInput.value))
)

async function saveWeighIn() {
  if (!canSaveWeighIn.value || savingWeighIn.value) {
    return
  }

  savingWeighIn.value = true
  errorMessage.value = ''

  try {
    await $fetch('/api/stats/weigh-ins', {
      method: 'POST',
      body: {
        weightKg: weightValue.value,
        bodyFatPercent: bodyFatInput.value.trim() ? Number(bodyFatInput.value) : null,
        notes: notesInput.value.trim(),
        measuredAt: localNoonIso(dateInput.value)
      }
    })
    weightInput.value = ''
    bodyFatInput.value = ''
    notesInput.value = ''
    dateInput.value = todayIso()
    await refresh()
  } catch {
    errorMessage.value = 'Tehtanja ni bilo mogoče shraniti. Teža mora biti med 25 in 400 kg.'
  } finally {
    savingWeighIn.value = false
  }
}

async function deleteWeighIn(id: string) {
  errorMessage.value = ''

  try {
    await $fetch(`/api/stats/weigh-ins/${id}`, { method: 'DELETE' })
    await refresh()
  } catch {
    errorMessage.value = 'Tehtanja ni bilo mogoče izbrisati.'
  }
}

function formatDelta(value: number | null) {
  if (value === null) {
    return '—'
  }
  const sign = value > 0 ? '+' : ''
  return `${sign}${decimal(value, 1)} kg`
}

function deltaTone(value: number | null) {
  if (value === null || value === 0) {
    return 'text-muted'
  }
  return value < 0 ? 'text-emerald-700' : 'text-rose-700'
}

function formatWeek(weekKey: string) {
  return new Date(weekKey).toLocaleDateString('sl-SI', { month: 'short', day: 'numeric' })
}
</script>

<template>
  <div v-if="overview" class="space-y-8">
    <AppPageHero
      eyebrow="Telesne mere"
      title="Moji podatki"
      subtitle="Dovolj je eno tehtanje na teden. Višina in cilj ostaneta, gibanje pove vse."
    >
      <template #aside>
        <PanelCard class="min-w-[14rem]" tone="muted">
          <p class="eyebrow">Trenutna teža</p>
          <p class="mt-3 font-display text-4xl font-bold tracking-[-0.06em]">
            {{ overview.currentWeightKg !== null ? `${decimal(overview.currentWeightKg, 1)} kg` : '—' }}
          </p>
          <p class="mt-2 text-sm" :class="deltaTone(overview.weekChangeKg)">
            {{ formatDelta(overview.weekChangeKg) }} glede na prejšnji vnos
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
        <p class="eyebrow">Sprememba v 12 tednih</p>
        <p class="mt-2 text-2xl font-semibold" :class="deltaTone(overview.twelveWeekChangeKg)">
          {{ formatDelta(overview.twelveWeekChangeKg) }}
        </p>
      </PanelCard>
      <PanelCard>
        <p class="eyebrow">ITM</p>
        <p class="mt-2 text-2xl font-semibold">{{ overview.bmi !== null ? decimal(overview.bmi, 1) : '—' }}</p>
        <p class="mt-1 text-sm text-muted">{{ overview.bmiLabel || 'Dodaj svojo višino' }}</p>
      </PanelCard>
      <PanelCard>
        <p class="eyebrow">Do cilja</p>
        <p class="mt-2 text-2xl font-semibold">
          {{ overview.targetDeltaKg !== null ? formatDelta(overview.targetDeltaKg) : '—' }}
        </p>
        <p class="mt-1 text-sm text-muted">
          {{ overview.profile?.targetWeightKg != null ? `Cilj ${overview.profile.targetWeightKg} kg` : 'Nastavi cilj' }}
        </p>
      </PanelCard>
      <PanelCard>
        <p class="eyebrow">Niz tehtanj</p>
        <p class="mt-2 text-2xl font-semibold">{{ overview.streakWeeks }} ted.</p>
        <p class="mt-1 text-sm" :class="overview.currentWeekLogged ? 'text-emerald-700' : 'text-muted'">
          {{ overview.currentWeekLogged ? 'Ta teden je vpisan' : 'Ta teden še čaka' }}
        </p>
      </PanelCard>
    </div>

    <PanelCard class="space-y-4">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="eyebrow">Gibanje</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Zadnjih 12 tednov</h2>
        </div>
        <div class="flex items-center gap-4 text-sm text-muted">
          <span class="flex items-center gap-2"><span class="h-2 w-6 rounded-full bg-ink"></span>Teža</span>
          <span v-if="overview.profile?.targetWeightKg != null" class="flex items-center gap-2">
            <span class="h-0.5 w-6 rounded-full bg-teal"></span>Cilj
          </span>
        </div>
      </div>

      <StatsWeightTrendChart :series="overview.series" :target-weight-kg="overview.profile?.targetWeightKg">
        <template #empty>
          Tehtanj še ni. Prvo vpiši spodaj in graf se bo polnil teden za tednom.
        </template>
      </StatsWeightTrendChart>
    </PanelCard>

    <div class="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Tedensko tehtanje</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
            {{ selectedWeekLogged ? 'Popravi ta teden' : 'Vpiši tehtanje' }}
          </h2>
          <p class="mt-2 text-sm text-muted">
            <template v-if="selectedWeekKey">
              Teden {{ formatWeek(selectedWeekKey) }}: en vnos na teden, {{ selectedWeekLogged ? 'shranjevanje zamenja obstoječega.' : 'ta bo prvi.' }}
            </template>
            <template v-else>Izberi datum.</template>
          </p>
        </div>
        <form class="space-y-3" @submit.prevent="saveWeighIn">
          <label class="block">
            <span class="eyebrow">Datum</span>
            <input
              v-model="dateInput"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="date"
              required
            />
          </label>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="block">
              <span class="eyebrow">Teža (kg)</span>
              <input
                v-model="weightInput"
                class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
                type="text"
                inputmode="decimal"
                placeholder="82.4"
                required
              />
            </label>
            <label class="block">
              <span class="eyebrow">Telesna maščoba % (neobvezno)</span>
              <input
                v-model="bodyFatInput"
                class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
                type="number"
                step="0.1"
                min="2"
                max="70"
                placeholder="18.5"
              />
            </label>
          </div>
          <input
            v-model="notesInput"
            class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            type="text"
            placeholder="Opomba (neobvezno), npr. po tednu na poti"
          />
          <button
            class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white disabled:opacity-50"
            :disabled="savingWeighIn || !canSaveWeighIn"
          >
            {{ selectedWeekLogged ? 'Posodobi tehtanje' : 'Shrani tehtanje' }}
          </button>
        </form>
      </PanelCard>

      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Telesni profil</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Višina in cilj</h2>
          <p v-if="age !== null || overview.profile?.gender" class="mt-1 text-sm text-muted">
            <template v-if="overview.profile?.gender">{{ GENDER_LABELS[overview.profile.gender] }}</template>
            <template v-if="age !== null && overview.profile?.gender"> · </template>
            <template v-if="age !== null">starost: {{ age }}</template>
          </p>
        </div>
        <form class="space-y-3" @submit.prevent="saveProfile">
          <label class="block">
            <span class="eyebrow">Višina (cm)</span>
            <input
              v-model="heightInput"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="number"
              step="0.5"
              min="80"
              max="260"
              placeholder="182"
            />
          </label>
          <label class="block">
            <span class="eyebrow">Ciljna teža (kg)</span>
            <input
              v-model="targetInput"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="number"
              step="0.1"
              min="25"
              max="400"
              placeholder="78"
            />
          </label>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="block">
              <span class="eyebrow">Spol</span>
              <select v-model="genderInput" class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none">
                <option value="">Ni nastavljeno</option>
                <option v-for="gender in GENDERS" :key="gender" :value="gender">{{ GENDER_LABELS[gender] }}</option>
              </select>
            </label>
            <label class="block">
              <span class="eyebrow">Datum rojstva</span>
              <input v-model="birthInput" class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="date" />
            </label>
          </div>
          <button
            class="w-full rounded-full bg-surface-low px-5 py-3 font-semibold text-ink disabled:opacity-50"
            :disabled="savingProfile"
          >
            Shrani profil
          </button>
        </form>
      </PanelCard>
    </div>

    <PanelCard class="space-y-4">
      <div>
        <p class="eyebrow">Zgodovina</p>
        <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
          {{ overview.history.length }} {{ plural(overview.history.length, 'zabeleženo tehtanje', 'zabeleženi tehtanji', 'zabeležena tehtanja', 'zabeleženih tehtanj') }}
        </h2>
      </div>
      <p v-if="!overview.history.length" class="text-sm text-muted">Zabeleženega še ni ničesar.</p>
      <div v-else class="space-y-3">
        <div
          v-for="entry in overview.history"
          :key="entry.id"
          class="flex flex-wrap items-center justify-between gap-3 rounded-soft bg-surface-low px-5 py-4"
        >
          <div>
            <p class="font-semibold text-ink">
              {{ decimal(entry.weightKg, 1) }} kg
              <span v-if="entry.bodyFatPercent !== null" class="ml-2 text-sm font-normal text-muted">
                {{ decimal(entry.bodyFatPercent, 1) }} % telesne maščobe
              </span>
            </p>
            <p class="mt-1 text-sm text-muted">
              Teden {{ formatWeek(entry.weekKey) }}<span v-if="entry.notes"> · {{ entry.notes }}</span>
            </p>
          </div>
          <button class="text-sm font-semibold text-rose-700" @click="deleteWeighIn(entry.id)">Izbriši</button>
        </div>
      </div>
    </PanelCard>
  </div>
</template>
