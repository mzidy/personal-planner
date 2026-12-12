<script setup lang="ts">
import {
  VOICE_COMMANDS,
  isVoiceMatch,
  matchVoiceCommand,
  type VoiceAction
} from '~~/shared/utils/voice-commands'
import type { SpeechEngine, SpeechLanguage } from '~/composables/useLocalSpeech'
import { plural } from '~~/shared/utils/slovene'
import { requestErrorMessage } from '~~/shared/utils/request-error'

definePageMeta({
  middleware: 'protected'
})

interface LogEntry {
  id: number
  transcript: string
  summary: string
  status: 'done' | 'failed' | 'unmatched'
  detail: string
  at: string
}

const speech = useLocalSpeech()

const engine = ref<SpeechEngine>('browser')
const language = ref<SpeechLanguage>('sl')
const browserSupported = ref(true)
const listening = ref(false)
const transcript = ref('')
const interim = ref('')
const errorMessage = ref('')
const progress = ref(0)
const progressLabel = ref('')
const log = ref<LogEntry[]>([])

let entryId = 0

onMounted(() => {
  browserSupported.value = speech.browserSupported()
  if (!browserSupported.value) {
    engine.value = 'local'
  }
})

onBeforeUnmount(() => {
  if (listening.value) {
    speech.stop(engine.value)
  }
})

function record(entry: Omit<LogEntry, 'id' | 'at'>) {
  log.value.unshift({
    ...entry,
    id: (entryId += 1),
    at: new Date().toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  })
  log.value = log.value.slice(0, 25)
}

async function execute(action: VoiceAction, heard: string) {
  try {
    await $fetch(action.endpoint, { method: 'POST', body: action.body })
    record({ transcript: heard, summary: action.summary, status: 'done', detail: action.endpoint })
  } catch (error) {
    record({
      transcript: heard,
      summary: action.summary,
      status: 'failed',
      detail: requestErrorMessage(error, 'Zahteva je bila zavrnjena.')
    })
  }
}

/** Every command is additive, so a match runs straight away. */
async function run(heard: string) {
  transcript.value = heard
  const result = matchVoiceCommand(heard)

  if (!isVoiceMatch(result)) {
    record({ transcript: heard, summary: '—', status: 'unmatched', detail: result.reason })
    return
  }

  await execute(result.action, heard)
}

function toggle() {
  errorMessage.value = ''

  if (listening.value) {
    speech.stop(engine.value)
    return
  }

  transcript.value = ''
  interim.value = ''
  progress.value = 0
  progressLabel.value = ''

  void speech.start(engine.value, language.value, {
    onInterim: text => {
      interim.value = text
    },
    onResult: text => {
      interim.value = ''
      void run(text)
    },
    onError: message => {
      errorMessage.value = message
    },
    onStateChange: value => {
      listening.value = value
    },
    onProgress: (percent, label) => {
      progress.value = percent
      progressLabel.value = label
    }
  })
}

/** Lets the library be tried without a microphone. */
const typed = ref('')

async function runTyped() {
  const text = typed.value.trim()
  if (!text) {
    return
  }
  typed.value = ''
  await run(text)
}

const STATUS_TONES: Record<LogEntry['status'], 'teal' | 'danger' | 'mist'> = {
  done: 'teal',
  failed: 'danger',
  unmatched: 'mist'
}
</script>

<template>
  <div class="space-y-8">
    <AppPageHero
      eyebrow="Brez rok"
      title="Glasovno upravljanje"
      subtitle="Izgovori enega od spodnjih ukazov v slovenščini ali angleščini in se izvede takoj. Vsi ukazi samo dodajajo, nobeden ne briše."
    >
      <template #aside>
        <PanelCard class="min-w-[14rem]" tone="muted">
          <p class="eyebrow">Ukazi</p>
          <p class="mt-3 font-display text-4xl font-bold tracking-[-0.06em]">{{ VOICE_COMMANDS.length }}</p>
          <p class="mt-2 text-sm text-muted">izvedeni v tej seji: {{ log.filter(item => item.status === 'done').length }}</p>
        </PanelCard>
      </template>
    </AppPageHero>

    <p
      v-if="!browserSupported"
      class="rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
    >
      Ta brskalnik nima vgrajenega prepoznavanja govora, zato je izbrano prepoznavanje na napravi.
    </p>
    <p v-if="errorMessage" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ errorMessage }}
    </p>

    <div class="grid gap-6 xl:grid-cols-[1fr_1fr]">
      <PanelCard class="space-y-5">
        <div>
          <p class="eyebrow">Mikrofon</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
            {{ listening ? 'Poslušam …' : 'Povej, kaj imaš v mislih' }}
          </h2>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">
            <span class="eyebrow">Jezik</span>
            <select
              v-model="language"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              :disabled="listening"
            >
              <option value="sl">Slovenščina</option>
              <option value="en">Angleščina</option>
            </select>
          </label>
          <label class="block">
            <span class="eyebrow">Prepoznavanje</span>
            <select
              v-model="engine"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              :disabled="listening"
            >
              <option value="browser" :disabled="!browserSupported">Brskalnik (hitro)</option>
              <option value="local">Na tej napravi (zasebno)</option>
            </select>
          </label>
        </div>

        <p
          class="rounded-soft px-4 py-3 text-xs leading-5"
          :class="engine === 'local' ? 'bg-emerald-50 text-emerald-900' : 'bg-surface-low text-muted'"
        >
          <template v-if="engine === 'local'">
            Whisper teče v tem zavihku, zato zvok nikoli ne zapusti računalnika. Model se prenese ob prvi uporabi in nato ostane shranjen. Prepoznavanje je počasnejše in manj natančno kot v brskalniku.
          </template>
          <template v-else>
            Vgrajeno prepoznavanje brskalnika. Hitro in natančno brez prenosa, vendar zvok za prepis pošlje Applu ali Googlu. Podpora za slovenščino je neenakomerna. Če ne posluša, preklopi na prepoznavanje na napravi.
          </template>
        </p>

        <button
          type="button"
          class="flex w-full items-center justify-center gap-3 rounded-full px-6 py-5 text-lg font-semibold transition-colors disabled:opacity-40"
          :class="listening ? 'bg-rose-600 text-white' : 'bg-ink text-white'"
          :disabled="engine === 'browser' && !browserSupported"
          @click="toggle"
        >
          <span
            class="inline-block h-3 w-3 rounded-full"
            :class="listening ? 'animate-pulse bg-white' : 'bg-white/60'"
          />
          {{ listening ? 'Ustavi in prepiši' : 'Začni poslušati' }}
        </button>

        <div v-if="progressLabel" class="space-y-2">
          <div class="flex items-center justify-between text-sm text-muted">
            <span>{{ progressLabel }}</span>
            <span class="tabular-nums">{{ progress }} %</span>
          </div>
          <div class="h-1.5 overflow-hidden rounded-full bg-surface-low">
            <div class="h-full rounded-full bg-ink transition-[width] duration-200" :style="{ width: `${progress}%` }" />
          </div>
        </div>

        <div class="rounded-soft bg-surface-low px-5 py-4">
          <p class="eyebrow">Slišano</p>
          <p class="mt-2 min-h-[2.5rem] text-sm leading-7 text-ink">
            {{ transcript || interim || '—' }}
            <span v-if="interim" class="text-muted">…</span>
          </p>
        </div>

        <form class="space-y-2" @submit.prevent="runTyped">
          <label class="block">
            <span class="eyebrow">Ali vpiši ukaz</span>
            <input
              v-model="typed"
              class="mt-2 w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="text"
              placeholder="Dodaj zapisek servis peči zapade marca"
            />
          </label>
          <button
            class="w-full rounded-full bg-surface-low px-5 py-3 text-sm font-semibold text-ink disabled:opacity-40"
            :disabled="!typed.trim()"
          >
            Izvedi
          </button>
        </form>
      </PanelCard>

      <PanelCard class="space-y-4">
        <div>
          <p class="eyebrow">Ta seja</p>
          <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">Kaj je bilo narejeno</h2>
        </div>

        <p v-if="!log.length" class="rounded-soft bg-surface-low px-4 py-8 text-center text-sm text-muted">
          Še ničesar. Pritisni Začni poslušati ali vpiši ukaz.
        </p>

        <div v-else class="space-y-3">
          <article v-for="entry in log" :key="entry.id" class="rounded-soft bg-surface-low px-5 py-4">
            <div class="flex flex-wrap items-center gap-2">
              <StatusPill
                :label="entry.status === 'done' ? 'Opravljeno' : entry.status === 'failed' ? 'Ni uspelo' : 'Ni razumljeno'"
                :tone="STATUS_TONES[entry.status]"
              />
              <span class="text-xs text-muted">{{ entry.at }}</span>
            </div>
            <p class="mt-2 text-sm font-medium text-ink">{{ entry.summary }}</p>
            <p class="mt-1 text-xs italic text-muted">“{{ entry.transcript }}”</p>
            <p v-if="entry.status !== 'done'" class="mt-1 text-xs text-muted">{{ entry.detail }}</p>
          </article>
        </div>
      </PanelCard>
    </div>

    <VoiceAlexaCard />

    <PanelCard class="space-y-4">
      <div>
        <p class="eyebrow">Knjižnica</p>
        <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
          {{ VOICE_COMMANDS.length }} {{ plural(VOICE_COMMANDS.length, 'stvar, ki jo razume', 'stvari, ki ju razume', 'stvari, ki jih razume', 'stvari, ki jih razume') }}
        </h2>
        <p class="mt-1 text-sm text-muted">Ukaz sproži katerakoli od besednih zvez na desni.</p>
      </div>

      <div class="space-y-3">
        <article
          v-for="command in VOICE_COMMANDS"
          :key="command.key"
          class="grid gap-3 rounded-soft bg-surface-low px-5 py-4 md:grid-cols-[1fr_1.2fr]"
        >
          <div>
            <p class="font-semibold text-ink">{{ command.label }}</p>
            <p class="mt-1 text-sm italic text-muted">{{ command.example }}</p>
          </div>
          <div class="flex flex-wrap items-start gap-2">
            <span
              v-for="trigger in command.triggers"
              :key="trigger"
              class="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted"
            >
              {{ trigger }}
            </span>
          </div>
        </article>
      </div>
    </PanelCard>
  </div>
</template>
