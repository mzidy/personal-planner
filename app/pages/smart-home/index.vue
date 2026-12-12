<script setup lang="ts">
import type { SmartHomeOverview, SmartHomeProvider } from '~~/shared/types/smart-home'
import { requestErrorMessage } from '~~/shared/utils/request-error'

definePageMeta({
  middleware: 'protected'
})

useHead({ title: 'Pametni dom' })

const { data: overview } = await usePlannerFetch<SmartHomeOverview>('smart-home', '/api/smart-home')

const roborock = computed(() => overview.value?.accounts.roborock || null)
const xiaomi = computed(() => overview.value?.accounts.xiaomi || null)
const devices = computed(() => overview.value?.devices || [])

type Pending = 'code' | 'login' | 'qr' | 'devices-roborock' | 'devices-xiaomi' | 'disconnect-roborock' | 'disconnect-xiaomi'
const pending = ref<Pending | null>(null)
const errorMessage = ref('')

function messageOf(error: unknown, fallback: string) {
  return requestErrorMessage(error, fallback)
}

// ---------------------------------------------------------------- Roborock app

const email = ref(roborock.value?.email || '')
const code = ref('')
const notice = ref('')
const roborockAwaitingCode = computed(() => roborock.value?.status === 'awaiting_code' || notice.value !== '')

async function requestCode() {
  if (!email.value.trim() || pending.value) {
    return
  }
  pending.value = 'code'
  errorMessage.value = ''
  try {
    overview.value = await $fetch<SmartHomeOverview>('/api/smart-home/roborock/code', {
      method: 'POST',
      body: { email: email.value.trim() }
    })
    notice.value = `Roborock je poslal prijavno kodo na ${email.value.trim()}.`
    code.value = ''
  } catch (error) {
    errorMessage.value = messageOf(error, 'Kode od Roborocka ni bilo mogoče zahtevati.')
  } finally {
    pending.value = null
  }
}

async function login() {
  if (!code.value.trim() || pending.value) {
    return
  }
  pending.value = 'login'
  errorMessage.value = ''
  try {
    overview.value = await $fetch<SmartHomeOverview>('/api/smart-home/roborock/login', {
      method: 'POST',
      body: { code: code.value.trim() }
    })
    notice.value = ''
    code.value = ''
  } catch (error) {
    errorMessage.value = messageOf(error, 'Prijava ni uspela.')
  } finally {
    pending.value = null
  }
}

// ---------------------------------------------------------------- Xiaomi Home

const scanning = computed(() => xiaomi.value?.status === 'awaiting_scan' && Boolean(xiaomi.value.qrImageUrl))
let polling = false
let alive = true

async function showQr() {
  pending.value = 'qr'
  errorMessage.value = ''
  try {
    overview.value = await $fetch<SmartHomeOverview>('/api/smart-home/xiaomi/qr', { method: 'POST' })
    waitForScan()
  } catch (error) {
    errorMessage.value = messageOf(error, 'Kode QR od Xiaomija ni bilo mogoče dobiti.')
  } finally {
    pending.value = null
  }
}

/** Each request waits up to ~20 s on Xiaomi's side, so this loop is gentle on its own. */
async function waitForScan() {
  if (polling) {
    return
  }
  polling = true
  try {
    while (alive && scanning.value) {
      const result = await $fetch<SmartHomeOverview & { scanned: boolean }>('/api/smart-home/xiaomi/poll', { method: 'POST' })
      overview.value = { accounts: result.accounts, devices: result.devices }
    }
  } catch (error) {
    errorMessage.value = messageOf(error, 'Prijava v Xiaomi se ni zaključila.')
    overview.value = await $fetch<SmartHomeOverview>('/api/smart-home').catch(() => overview.value)
  } finally {
    polling = false
  }
}

onMounted(() => {
  if (scanning.value) {
    waitForScan()
  }
})
onBeforeUnmount(() => {
  alive = false
})

// ---------------------------------------------------------------- both

async function refreshDevices(provider: SmartHomeProvider) {
  pending.value = `devices-${provider}`
  errorMessage.value = ''
  try {
    overview.value = await $fetch<SmartHomeOverview>(`/api/smart-home/${provider}/devices`, { method: 'POST' })
  } catch (error) {
    errorMessage.value = messageOf(error, 'Naprav ni bilo mogoče znova naložiti.')
  } finally {
    pending.value = null
  }
}

async function disconnect(provider: SmartHomeProvider) {
  const app = provider === 'xiaomi' ? 'Xiaomi Home' : 'Roborock'
  if (!window.confirm(`Prekinem povezavo z računom ${app}? Sesalnik v aplikaciji ${app} deluje naprej.`)) {
    return
  }
  pending.value = `disconnect-${provider}`
  errorMessage.value = ''
  try {
    await $fetch(`/api/smart-home/${provider}`, { method: 'DELETE' })
    overview.value = await $fetch<SmartHomeOverview>('/api/smart-home')
    if (provider === 'roborock') {
      notice.value = ''
    }
  } catch (error) {
    errorMessage.value = messageOf(error, 'Povezave ni bilo mogoče prekiniti.')
  } finally {
    pending.value = null
  }
}

function expiresAt(value: string | null) {
  return value ? new Date(value).toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit' }) : ''
}
</script>

<template>
  <div class="space-y-8">
    <AppPageHero
      eyebrow="Pametni dom"
      title="Tvoj dom, od tukaj."
      subtitle="Naprave, ki jih lahko vidiš in upravljaš iz načrtovalnika prek istih oblakov, kot jih uporabljajo njihove aplikacije. Za začetek robotski sesalnik iz aplikacije Xiaomi Home ali Roborock."
    />

    <p v-if="errorMessage" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{{ errorMessage }}</p>

    <div class="grid gap-6 xl:grid-cols-2">
      <!-- Xiaomi Home -->
      <PanelCard class="space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="eyebrow">Xiaomi Home</p>
            <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
              {{ xiaomi?.connectedAt ? 'Povezano.' : 'Poveži se s kodo QR.' }}
            </h2>
            <p v-if="xiaomi?.connectedAt" class="mt-1 text-sm text-muted">
              {{ xiaomi.email }}<template v-if="xiaomi.region"> · strežnik {{ xiaomi.region }}</template>
            </p>
          </div>
          <StatusPill v-if="xiaomi?.connectedAt" label="Povezano" tone="teal" />
        </div>

        <p v-if="!xiaomi?.connectedAt && !scanning" class="text-sm leading-6 text-muted">
          Za sesalnik v aplikaciji Xiaomi Home. Kodo skeniraš z aplikacijo in potrdiš na telefonu. Gesla ne vpisuješ, seja, ki jo vrne Xiaomi, pa se shrani šifrirano.
        </p>

        <div v-if="scanning" class="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img
            :src="xiaomi!.qrImageUrl!"
            alt="Koda QR za prijavo v Xiaomi"
            class="h-44 w-44 shrink-0 rounded-soft bg-white p-2"
            referrerpolicy="no-referrer"
          />
          <div class="space-y-2 text-sm leading-6">
            <p class="font-semibold">Skeniraj z aplikacijo Xiaomi Home.</p>
            <p class="text-muted">
              V aplikaciji Xiaomi Home tapni <span class="font-semibold text-ink">+</span> zgoraj desno, izberi
              <span class="font-semibold text-ink">Scan</span>, skeniraj kodo in prijavo potrdi na telefonu. Ta stran nadaljuje sama.
            </p>
            <p class="text-xs text-muted">Čakam na skeniranje … Koda velja do {{ expiresAt(xiaomi!.qrExpiresAt) }}.</p>
            <p class="text-xs text-muted sm:hidden">
              Imaš Xiaomi Home na tem telefonu? Odpri to stran na računalniku ali tablici in kodo skeniraj od tam.
            </p>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            v-if="!scanning"
            class="rounded-full px-5 py-3 text-sm font-semibold disabled:opacity-50"
            :class="xiaomi?.connectedAt ? 'bg-surface-low text-ink' : 'bg-ink text-white'"
            :disabled="pending !== null"
            @click="showQr"
          >
            {{ pending === 'qr' ? 'Pridobivanje kode …' : xiaomi?.connectedAt ? 'Poveži znova' : 'Pokaži kodo QR' }}
          </button>
          <template v-if="xiaomi?.connectedAt">
            <button
              class="rounded-full bg-surface-low px-5 py-3 text-sm font-semibold text-ink disabled:opacity-50"
              :disabled="pending !== null"
              @click="refreshDevices('xiaomi')"
            >
              {{ pending === 'devices-xiaomi' ? 'Nalaganje …' : 'Znova naloži naprave' }}
            </button>
            <button
              class="rounded-full bg-surface-low px-5 py-3 text-sm font-semibold text-rose-700 disabled:opacity-50"
              :disabled="pending !== null"
              @click="disconnect('xiaomi')"
            >
              Prekini povezavo
            </button>
          </template>
        </div>
      </PanelCard>

      <!-- Roborock app -->
      <PanelCard class="space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="eyebrow">Aplikacija Roborock</p>
            <h2 class="mt-2 font-display text-2xl font-bold tracking-[-0.05em]">
              {{ roborock?.connectedAt ? 'Povezano.' : 'Poveži se s kodo iz e-pošte.' }}
            </h2>
            <p v-if="roborock?.connectedAt" class="mt-1 text-sm text-muted">
              {{ roborock.email }}<template v-if="roborock.region"> · {{ roborock.region }}</template>
            </p>
          </div>
          <StatusPill v-if="roborock?.connectedAt" label="Povezano" tone="teal" />
        </div>

        <template v-if="!roborock?.connectedAt || roborockAwaitingCode">
          <p class="text-sm leading-6 text-muted">
            Za sesalnik v aplikaciji Roborock. Roborock pošlje kodo na naslov računa. Gesla ne vpisuješ.
          </p>
          <form class="flex flex-col gap-3 sm:flex-row" @submit.prevent="requestCode">
            <input
              v-model="email"
              class="w-full rounded-2xl bg-surface-low px-4 py-3 outline-none"
              type="email"
              autocomplete="email"
              placeholder="E-pošta tvojega računa Roborock"
              required
            />
            <button
              class="shrink-0 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="pending !== null || !email.trim()"
            >
              {{ pending === 'code' ? 'Pošiljanje …' : roborockAwaitingCode ? 'Pošlji novo kodo' : 'Pošlji kodo' }}
            </button>
          </form>
          <template v-if="roborockAwaitingCode">
            <p v-if="notice" class="rounded-2xl bg-teal/15 px-4 py-3 text-sm text-accent">{{ notice }}</p>
            <form class="flex flex-col gap-3 sm:flex-row" @submit.prevent="login">
              <input
                v-model="code"
                class="w-full rounded-2xl bg-surface-low px-4 py-3 tracking-[0.3em] outline-none"
                type="text"
                inputmode="numeric"
                autocomplete="one-time-code"
                maxlength="8"
                placeholder="Koda iz e-pošte"
                required
              />
              <button
                class="shrink-0 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                :disabled="pending !== null || !code.trim()"
              >
                {{ pending === 'login' ? 'Povezovanje …' : 'Poveži' }}
              </button>
            </form>
          </template>
        </template>

        <div v-if="roborock?.connectedAt" class="flex flex-wrap gap-2">
          <button
            class="rounded-full bg-surface-low px-5 py-3 text-sm font-semibold text-ink disabled:opacity-50"
            :disabled="pending !== null"
            @click="refreshDevices('roborock')"
          >
            {{ pending === 'devices-roborock' ? 'Nalaganje …' : 'Znova naloži naprave' }}
          </button>
          <button
            class="rounded-full bg-surface-low px-5 py-3 text-sm font-semibold text-rose-700 disabled:opacity-50"
            :disabled="pending !== null"
            @click="disconnect('roborock')"
          >
            Prekini povezavo
          </button>
        </div>
      </PanelCard>
    </div>

    <p v-if="(xiaomi?.connectedAt || roborock?.connectedAt) && !devices.length" class="text-sm text-muted">
      Na povezanih računih še ni sesalnikov. Dodaj sesalnik v njegovi aplikaciji, nato znova naloži naprave.
    </p>
    <div v-if="devices.length" class="grid gap-6 2xl:grid-cols-2">
      <SmartHomeVacuumCard v-for="device in devices" :key="device.id" :device="device" />
    </div>
  </div>
</template>
