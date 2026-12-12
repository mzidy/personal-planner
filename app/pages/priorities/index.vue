<script setup lang="ts">
import type { ObjectiveRecord, ObjectiveStatus } from '~~/shared/types/planner'
import { enumLabel, plural } from '~~/shared/utils/slovene'
import { requestErrorMessage } from '~~/shared/utils/request-error'

definePageMeta({
  middleware: 'protected'
})

const { clear } = useUserSession()
const { data: objectives, refresh } = await usePlannerFetch<ObjectiveRecord[]>('priorities-page', '/api/priorities')
const localObjectives = ref<ObjectiveRecord[]>([])
const draggedId = ref<string | null>(null)
const hoverLane = ref<ObjectiveStatus | null>(null)
const errorMessage = ref('')

const form = reactive({
  title: '',
  detail: '',
  status: 'focus',
  urgency: 'medium',
  focusWindow: 'Jutranje poglobljeno delo'
})

async function handlePriorityError(error: unknown, fallbackMessage: string) {
  const fetchError = error as {
    status?: number
    statusCode?: number
  }

  const status = fetchError?.status || fetchError?.statusCode

  if (status === 401) {
    await clear()
    await navigateTo('/login?reason=session-expired')
    return
  }

  errorMessage.value = requestErrorMessage(error, fallbackMessage)
}

watch(
  objectives,
  value => {
    localObjectives.value = value ? [...value] : []
  },
  { immediate: true }
)

const groups = computed<{ key: ObjectiveStatus; title: string; items: ObjectiveRecord[] }[]>(() => {
  const source = localObjectives.value || []
  return [
    { key: 'focus', title: 'Takojšnje ukrepanje', items: source.filter(item => item.status === 'focus') },
    { key: 'scheduled', title: 'Strateška rast', items: source.filter(item => item.status === 'scheduled') },
    { key: 'indoor', title: 'Notri', items: source.filter(item => item.status === 'indoor' || item.status === 'delegated') },
    { key: 'outdoor', title: 'Zunaj', items: source.filter(item => item.status === 'outdoor') },
    { key: 'backlog', title: 'Za pozneje in drobnarije', items: source.filter(item => item.status === 'backlog') }
  ]
})

async function createObjective() {
  errorMessage.value = ''

  try {
    await $fetch('/api/priorities', {
      method: 'POST',
      body: form
    })
    form.title = ''
    form.detail = ''
    await refresh()
  } catch (error) {
    await handlePriorityError(error, 'Naloge ni bilo mogoče dodati.')
  }
}

async function moveObjective(id: string, status: ObjectiveStatus) {
  const previous = [...localObjectives.value]
  localObjectives.value = localObjectives.value.map(item => (item.id === id ? { ...item, status } : item))

  try {
    await $fetch(`/api/priorities/${id}`, {
      method: 'PATCH',
      body: { status }
    })
    await refresh()
  } catch (error) {
    localObjectives.value = previous
    await handlePriorityError(error, 'Naloge ni bilo mogoče posodobiti.')
  }
}

async function markDone(id: string) {
  await moveObjective(id, 'done')
}

/**
 * Deleting is irreversible and the button sits next to "Mark done", so the
 * first click only arms it; the second one actually deletes.
 */
const pendingDeleteId = ref<string | null>(null)
let disarmTimer: ReturnType<typeof setTimeout> | null = null

function armDelete(id: string) {
  pendingDeleteId.value = id
  if (disarmTimer) clearTimeout(disarmTimer)
  disarmTimer = setTimeout(() => {
    pendingDeleteId.value = null
  }, 4000)
}

function disarmDelete() {
  if (disarmTimer) clearTimeout(disarmTimer)
  pendingDeleteId.value = null
}

onBeforeUnmount(disarmDelete)

async function deleteObjective(id: string) {
  if (pendingDeleteId.value !== id) {
    armDelete(id)
    return
  }

  disarmDelete()
  errorMessage.value = ''

  try {
    await $fetch(`/api/priorities/${id}`, { method: 'DELETE' })
    await refresh()
  } catch (error) {
    await handlePriorityError(error, 'Naloge ni bilo mogoče izbrisati.')
  }
}

function dragStart(id: string) {
  draggedId.value = id
}

function dragEnd() {
  draggedId.value = null
  hoverLane.value = null
}

function dragEnterLane(status: ObjectiveStatus) {
  hoverLane.value = status
}

async function dropOnLane(status: ObjectiveStatus) {
  if (!draggedId.value) {
    return
  }

  const objective = localObjectives.value.find(item => item.id === draggedId.value)
  const draggedObjectiveId = draggedId.value

  draggedId.value = null
  hoverLane.value = null

  if (!objective || objective.status === status) {
    return
  }

  await moveObjective(draggedObjectiveId, status)
}
</script>

<template>
  <div class="space-y-8">
    <AppPageHero
      eyebrow="Operativni pregled"
      title="Naloge"
      subtitle="Pomembno delo naj bo na očeh, ostalo premakni na izbran čas, opravljeno pa odkljukaj brez navlake."
    >
      <template #aside>
        <PanelCard class="min-w-[14rem]" tone="muted">
          <p class="eyebrow">Število</p>
          <p class="mt-3 font-display text-4xl font-bold tracking-[-0.06em]">{{ objectives?.length || 0 }}</p>
          <p class="mt-2 text-sm text-muted">spremljanih nalog</p>
        </PanelCard>
      </template>
    </AppPageHero>

    <div class="grid gap-6 xl:grid-cols-[1.35fr_0.75fr]">
      <div class="grid gap-6 md:grid-cols-2">
        <PanelCard
          v-for="group in groups"
          :key="group.key"
          class="space-y-4 transition-all duration-200"
          :class="hoverLane === group.key ? 'ring-2 ring-accent/30 bg-surface' : ''"
          @dragenter.prevent="dragEnterLane(group.key)"
          @dragover.prevent="dragEnterLane(group.key)"
          @dragleave="hoverLane === group.key ? (hoverLane = null) : null"
          @drop.prevent="dropOnLane(group.key)"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="eyebrow">{{ group.title }}</p>
              <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">{{ group.items.length }} {{ plural(group.items.length, 'naloga', 'nalogi', 'naloge', 'nalog') }}</h2>
            </div>
            <StatusPill
              :label="enumLabel(group.key)"
              :tone="group.key === 'focus' ? 'ink' : group.key === 'scheduled' ? 'teal' : group.key === 'outdoor' ? 'teal' : 'mist'"
            />
          </div>
          <div class="space-y-3">
            <article
              v-for="item in group.items"
              :key="item.id"
              draggable="true"
              class="rounded-soft bg-surface-low px-5 py-4 transition-opacity duration-150"
              :class="draggedId === item.id ? 'opacity-45' : ''"
              @dragstart="dragStart(item.id)"
              @dragend="dragEnd"
            >
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-semibold text-ink">{{ item.title }}</p>
                <StatusPill :label="enumLabel(item.urgency)" :tone="item.urgency === 'critical' ? 'danger' : item.urgency === 'high' ? 'ink' : 'mist'" />
              </div>
              <p class="mt-2 text-sm leading-6 text-muted">{{ item.detail }}</p>
              <div class="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
                <span>{{ item.focusWindow }}</span>
                <div class="flex items-center gap-4">
                  <button class="font-semibold text-ink" @click="markDone(item.id)">Označi kot opravljeno</button>
                  <button
                    class="font-semibold transition-colors"
                    :class="pendingDeleteId === item.id ? 'text-rose-700' : 'text-muted hover:text-rose-700'"
                    :aria-label="pendingDeleteId === item.id ? `Potrdi izbris: ${item.title}` : `Izbriši: ${item.title}`"
                    @click="deleteObjective(item.id)"
                    @blur="pendingDeleteId === item.id && disarmDelete()"
                  >
                    {{ pendingDeleteId === item.id ? 'Res izbrišem?' : 'Izbriši' }}
                  </button>
                </div>
              </div>
            </article>
          </div>
        </PanelCard>
      </div>

      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Nova naloga</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Zapiši naslednjo premišljeno potezo.</h2>
        </div>
        <p v-if="errorMessage" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {{ errorMessage }}
        </p>
        <form class="space-y-3" @submit.prevent="createObjective">
          <input v-model="form.title" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="text" placeholder="Ime naloge" required />
          <textarea
            v-model="form.detail"
            class="min-h-[8rem] w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
            placeholder="Opiši obseg in zakaj je pomembna."
            required
          />
          <select v-model="form.status" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none">
            <option value="focus">Takojšnje ukrepanje</option>
            <option value="scheduled">Strateška rast</option>
            <option value="indoor">Notri</option>
            <option value="outdoor">Zunaj</option>
            <option value="backlog">Za pozneje in drobnarije</option>
          </select>
          <select v-model="form.urgency" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none">
            <option value="critical">Nujna</option>
            <option value="high">Visoka</option>
            <option value="medium">Srednja</option>
            <option value="low">Nizka</option>
          </select>
          <input v-model="form.focusWindow" class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none" type="text" placeholder="Najboljši čas za delo" />
          <button class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white">Dodaj nalogo</button>
        </form>
      </PanelCard>
    </div>
  </div>
</template>
