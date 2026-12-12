<script setup lang="ts">
import { BatteryMedium, Fan, House, MapPin, Pause, Play, RefreshCw, X } from 'lucide-vue-next'
import type {
  SmartHomeDevice,
  VacuumAction,
  VacuumConsumables,
  VacuumMapView,
  VacuumStatus,
  VacuumSummary
} from '~~/shared/types/smart-home'
import { plural } from '~~/shared/utils/slovene'
import { requestErrorMessage } from '~~/shared/utils/request-error'

const props = defineProps<{
  device: SmartHomeDevice
}>()

/** How often the status is asked for while the page is visible. Each ask is one round trip through Roborock's cloud. */
const POLL_MS = 20_000

const status = ref<VacuumStatus | null>(props.device.lastStatus)
const consumables = ref<VacuumConsumables | null>(null)
const summary = ref<VacuumSummary | null>(null)
const online = ref(props.device.online)
const loading = ref(false)
const busy = ref<VacuumAction | null>(null)
const errorMessage = ref('')
let timer: ReturnType<typeof setInterval> | null = null
let settle: ReturnType<typeof setTimeout> | null = null

/** While cleaning, the map is fetched again at most this often, so the path grows on screen. */
const MAP_ACTIVE_MS = 60_000

const map = ref<VacuumMapView | null>(null)
const mapError = ref('')
const mapLoading = ref(false)
const mapOpen = ref(false)
const dialogHeight = ref(560)
let lastMapAt = 0

// The map comes through Xiaomi Home for now; over Roborock's MQTT it is a separate encrypted frame.
const mapAvailable = computed(() => props.device.supported && props.device.provider === 'xiaomi')

function messageOf(error: unknown, fallback: string) {
  return requestErrorMessage(error, fallback)
}

async function refresh(details = false) {
  if (!props.device.supported || loading.value) {
    return
  }
  loading.value = true
  try {
    const result = await $fetch<{ status: VacuumStatus; consumables: VacuumConsumables | null; summary: VacuumSummary | null }>(
      `/api/smart-home/devices/${props.device.id}/status`,
      { query: details ? { details: '1' } : {} }
    )
    status.value = result.status
    online.value = result.status.state !== 101
    if (details) {
      consumables.value = result.consumables
      summary.value = result.summary
    }
    errorMessage.value = ''
  } catch (error) {
    errorMessage.value = messageOf(error, 'Sesalnik ni dosegljiv.')
    const code = (error as { statusCode?: number })?.statusCode
    if (code === 504) {
      online.value = false
    }
  } finally {
    loading.value = false
  }
}

async function send(action: VacuumAction, value?: number) {
  busy.value = action
  errorMessage.value = ''
  try {
    await $fetch(`/api/smart-home/devices/${props.device.id}/command`, {
      method: 'POST',
      body: value === undefined ? { action } : { action, value }
    })
    // The robot takes a moment to change state after it accepts a command.
    if (settle) {
      clearTimeout(settle)
    }
    settle = setTimeout(() => refresh(), 2500)
  } catch (error) {
    errorMessage.value = messageOf(error, 'Ukaz ni uspel.')
  } finally {
    busy.value = null
  }
}

async function loadMap() {
  if (!mapAvailable.value || mapLoading.value) {
    return
  }
  mapLoading.value = true
  try {
    map.value = await $fetch<VacuumMapView>(`/api/smart-home/devices/${props.device.id}/map`)
    mapError.value = ''
    lastMapAt = Date.now()
  } catch (error) {
    mapError.value = messageOf(error, 'Zemljevida ni bilo mogoče naložiti.')
  } finally {
    mapLoading.value = false
  }
}

function openMap() {
  dialogHeight.value = Math.max(240, Math.round(window.innerHeight * 0.72))
  mapOpen.value = true
}

function onDialogKey(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    mapOpen.value = false
  }
}

watch(mapOpen, open => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    window.addEventListener('keydown', onDialogKey)
  } else {
    window.removeEventListener('keydown', onDialogKey)
  }
})

const mapTime = computed(() =>
  map.value ? new Date(map.value.fetchedAt).toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit' }) : ''
)

function onFanChange(event: Event) {
  const value = Number((event.target as HTMLSelectElement).value)
  if (Number.isFinite(value)) {
    send('fan', value)
  }
}

function startPolling() {
  stopPolling()
  timer = setInterval(() => {
    if (document.visibilityState === 'visible') {
      refresh()
      if (status.value?.active && Date.now() - lastMapAt > MAP_ACTIVE_MS) {
        loadMap()
      }
    }
  }, POLL_MS)
}

function stopPolling() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function onVisibility() {
  if (document.visibilityState === 'visible') {
    refresh()
  }
}

onMounted(() => {
  refresh(true)
  loadMap()
  startPolling()
  document.addEventListener('visibilitychange', onVisibility)
})

onBeforeUnmount(() => {
  stopPolling()
  if (settle) {
    clearTimeout(settle)
  }
  document.removeEventListener('visibilitychange', onVisibility)
  window.removeEventListener('keydown', onDialogKey)
  document.body.style.overflow = ''
})

const batteryTone = computed(() => {
  const battery = status.value?.battery ?? 100
  return battery < 20 ? 'bg-rose-500' : battery < 50 ? 'bg-amber-400' : 'bg-teal'
})

const checked = computed(() =>
  status.value ? new Date(status.value.checkedAt).toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ''
)

const parts = computed(() =>
  consumables.value
    ? [
        { label: 'Glavna krtača', value: consumables.value.mainBrush },
        { label: 'Stranska krtača', value: consumables.value.sideBrush },
        { label: 'Filter', value: consumables.value.filter },
        { label: 'Senzorji', value: consumables.value.sensors }
      ].filter(part => part.value !== null)
    : []
)
</script>

<template>
  <PanelCard class="space-y-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="eyebrow">{{ device.productName || 'Roborock' }}<template v-if="device.model"> · {{ device.model }}</template></p>
        <h2 class="mt-2 font-display text-3xl font-bold tracking-[-0.05em]">{{ device.name }}</h2>
      </div>
      <div class="flex items-center gap-2">
        <StatusPill :label="online ? 'Povezan' : 'Nedosegljiv'" :tone="online ? 'teal' : 'danger'" />
        <button
          v-if="device.supported"
          class="rounded-full bg-surface-low p-2 text-muted transition hover:text-ink disabled:opacity-50"
          :disabled="loading"
          title="Osveži"
          @click="refresh(true)"
        >
          <RefreshCw class="h-4 w-4" :class="loading ? 'animate-spin' : ''" />
        </button>
      </div>
    </div>

    <p v-if="!device.supported" class="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
      <template v-if="device.provider === 'xiaomi'">
        {{ device.model }} ni sesalnik proizvajalca Roborock, zato uporablja druge ukaze, ki jih ta aplikacija še ne pošilja. Delujejo sesalniki Roborock v aplikaciji Xiaomi Home (modeli, ki se začnejo z roborock.vacuum ali rockrobo.vacuum).
      </template>
      <template v-else>
        Ta naprava uporablja protokol Roborock {{ device.protocolVersion }}, ki ga aplikacija še ne zna upravljati. Podprte so samo naprave »1.0« (večina sesalnikov Roborock, tudi serije S5, S6, S7, S8 in Q5).
      </template>
    </p>

    <template v-else>
      <div class="grid gap-4 sm:grid-cols-3">
        <div class="rounded-soft bg-surface-low px-5 py-4">
          <p class="eyebrow">{{ online ? 'Stanje' : 'Zadnje znano' }}</p>
          <p class="mt-2 font-display text-2xl font-bold tracking-[-0.04em]">{{ status?.stateLabel || '…' }}</p>
          <p v-if="status && (status.cleanMinutes || status.cleanAreaM2)" class="mt-1 text-xs text-muted">
            Zadnje sesanje {{ status.cleanMinutes }} min<template v-if="status.cleanAreaM2 !== null"> · {{ status.cleanAreaM2 }} m²</template>
          </p>
        </div>
        <div class="rounded-soft bg-surface-low px-5 py-4">
          <p class="eyebrow flex items-center gap-1.5"><BatteryMedium class="h-3.5 w-3.5" /> Baterija</p>
          <p class="mt-2 font-display text-2xl font-bold tracking-[-0.04em]">
            {{ status?.battery ?? '…' }}<span v-if="status?.battery !== null && status?.battery !== undefined">%</span>
          </p>
          <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
            <div class="h-full rounded-full transition-all" :class="batteryTone" :style="{ width: `${status?.battery ?? 0}%` }" />
          </div>
        </div>
        <label class="block rounded-soft bg-surface-low px-5 py-4">
          <span class="eyebrow flex items-center gap-1.5"><Fan class="h-3.5 w-3.5" /> Moč sesanja</span>
          <select
            class="mt-2 w-full rounded-xl bg-surface px-3 py-2 text-sm font-semibold outline-none disabled:opacity-50"
            :disabled="!status || busy !== null"
            :value="status?.fanPower ?? ''"
            @change="onFanChange"
          >
            <option v-if="status && !status.fanOptions.some(option => option.value === status!.fanPower)" :value="status.fanPower ?? ''">
              {{ status.fanLabel || 'Neznano' }}
            </option>
            <option v-for="option in status?.fanOptions || []" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
      </div>

      <p v-if="status?.errorLabel" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
        Sesalnik sporoča: {{ status.errorLabel }}
      </p>

      <div class="flex flex-wrap gap-3">
        <button
          v-if="!status?.active"
          class="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          :disabled="busy !== null"
          @click="send('start')"
        >
          <Play class="h-4 w-4" /> {{ busy === 'start' ? 'Zaganjanje …' : status?.state === 10 ? 'Nadaljuj' : 'Začni sesati' }}
        </button>
        <button
          v-else
          class="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          :disabled="busy !== null"
          @click="send('pause')"
        >
          <Pause class="h-4 w-4" /> {{ busy === 'pause' ? 'Ustavljanje …' : 'Premor' }}
        </button>
        <button
          class="inline-flex items-center gap-2 rounded-full bg-surface-low px-5 py-3 text-sm font-semibold text-ink disabled:opacity-50"
          :disabled="busy !== null || status?.onDock"
          @click="send('dock')"
        >
          <House class="h-4 w-4" /> {{ busy === 'dock' ? 'Pošiljanje domov …' : 'Nazaj na postajo' }}
        </button>
        <button
          class="inline-flex items-center gap-2 rounded-full bg-surface-low px-5 py-3 text-sm font-semibold text-ink disabled:opacity-50"
          :disabled="busy !== null"
          @click="send('find')"
        >
          <MapPin class="h-4 w-4" /> {{ busy === 'find' ? 'Klicanje …' : 'Poišči ga' }}
        </button>
      </div>

      <p v-if="errorMessage" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{{ errorMessage }}</p>

      <div v-if="parts.length || summary || mapAvailable" class="grid gap-6 border-t ghost-divider pt-5 sm:grid-cols-2">
        <div v-if="parts.length || mapAvailable" class="space-y-3">
          <p v-if="parts.length" class="eyebrow">Deli, preostala življenjska doba</p>
          <div v-for="part in parts" :key="part.label" class="space-y-1">
            <div class="flex justify-between text-sm">
              <span>{{ part.label }}</span>
              <span :class="(part.value ?? 100) < 10 ? 'font-semibold text-rose-700' : 'text-muted'">{{ part.value }}%</span>
            </div>
            <div class="h-1.5 overflow-hidden rounded-full bg-surface-low">
              <div
                class="h-full rounded-full"
                :class="(part.value ?? 100) < 10 ? 'bg-rose-500' : 'bg-ink'"
                :style="{ width: `${part.value}%` }"
              />
            </div>
          </div>

          <div v-if="mapAvailable" class="space-y-2" :class="parts.length ? 'pt-3' : ''">
            <p class="eyebrow">Zemljevid</p>
            <button
              v-if="map"
              type="button"
              class="block w-full rounded-soft bg-surface-low p-2 transition-colors hover:bg-surface-high"
              title="Odpri zemljevid"
              @click="openMap"
            >
              <SmartHomeVacuumMap :map="map" :max-height="170" />
            </button>
            <p v-else class="rounded-soft bg-surface-low px-4 py-6 text-center text-xs text-muted">
              {{ mapLoading ? 'Nalaganje zemljevida …' : mapError || 'Zemljevida še ni.' }}
            </p>
            <p v-if="map" class="text-xs text-muted">Klikni za povečavo · posodobljeno {{ mapTime }}</p>
          </div>
        </div>
        <div v-if="summary" class="space-y-3">
          <p class="eyebrow">Skupaj</p>
          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="rounded-soft bg-surface-low px-3 py-3">
              <p class="font-display text-xl font-bold">{{ summary.count ?? '—' }}</p>
              <p class="text-xs text-muted">sesanj</p>
            </div>
            <div class="rounded-soft bg-surface-low px-3 py-3">
              <p class="font-display text-xl font-bold">{{ summary.hours ?? '—' }}</p>
              <p class="text-xs text-muted">ur</p>
            </div>
            <div class="rounded-soft bg-surface-low px-3 py-3">
              <p class="font-display text-xl font-bold">{{ summary.areaM2 ?? '—' }}</p>
              <p class="text-xs text-muted">m²</p>
            </div>
          </div>
        </div>
      </div>

      <p v-if="checked" class="text-xs text-muted">Preverjeno ob {{ checked }} · osveži se vsakih {{ POLL_MS / 1000 }} s, ko je stran odprta</p>
    </template>

    <Teleport to="body">
      <div
        v-if="mapOpen && map"
        class="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        :aria-label="`Zemljevid: ${device.name}`"
        @click.self="mapOpen = false"
      >
        <div class="max-h-full w-full max-w-5xl space-y-4 overflow-auto rounded-panel bg-surface p-5 text-ink shadow-ambient sm:p-6">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="eyebrow">Zemljevid</p>
              <h3 class="mt-1 font-display text-2xl font-bold tracking-[-0.04em]">{{ device.name }}</h3>
            </div>
            <div class="flex gap-2">
              <button
                class="rounded-full bg-surface-low p-2 text-muted transition hover:text-ink disabled:opacity-50"
                :disabled="mapLoading"
                title="Osveži zemljevid"
                @click="loadMap"
              >
                <RefreshCw class="h-4 w-4" :class="mapLoading ? 'animate-spin' : ''" />
              </button>
              <button class="rounded-full bg-surface-low p-2 text-muted transition hover:text-ink" title="Zapri" @click="mapOpen = false">
                <X class="h-4 w-4" />
              </button>
            </div>
          </div>

          <SmartHomeVacuumMap :map="map" :max-height="dialogHeight" />

          <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-ink" /> Robot</span>
            <span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-green-600" /> Postaja</span>
            <span class="flex items-center gap-1.5"><span class="h-0.5 w-4 bg-ink/50" /> Zadnje sesanje</span>
            <span v-if="map.noGo.length || map.walls.length" class="flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-sm border border-rose-600 bg-rose-600/15" /> Prepovedano območje
            </span>
            <span v-if="map.noMop.length" class="flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-sm border border-purple-600 bg-purple-600/15" /> Brez brisanja
            </span>
            <span>{{ map.rooms.length }} {{ plural(map.rooms.length, 'soba', 'sobi', 'sobe', 'sob') }} · posodobljeno {{ mapTime }}</span>
          </div>
          <p v-if="mapError" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{{ mapError }}</p>
        </div>
      </div>
    </Teleport>
  </PanelCard>
</template>
