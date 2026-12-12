<script setup lang="ts">
import { requestErrorMessage } from '~~/shared/utils/request-error'

definePageMeta({
  layout: 'auth',
  middleware: 'guest'
})

const route = useRoute()
const { data: bootstrap } = await usePlannerFetch<{
  demoMode: boolean
  singleUserMode: boolean
  canRegister: boolean
  demoCredentials: { email: string; password: string } | null
}>('auth-bootstrap', '/api/auth/bootstrap')

const form = reactive({
  email: bootstrap.value?.demoCredentials?.email || '',
  password: bootstrap.value?.demoCredentials?.password || ''
})

const pending = ref(false)
const resetPending = ref(false)
const errorMessage = ref('')

const emailInput = ref<HTMLInputElement | null>(null)
const passwordInput = ref<HTMLInputElement | null>(null)

/**
 * Safari (and some password managers) fill fields without firing the `input`
 * event that v-model listens for, so the reactive state stays empty while the
 * inputs visibly hold values — and the form submits blank credentials. Reading
 * the elements at submit time is the reliable source of truth.
 */
function syncFromDom() {
  const email = emailInput.value?.value
  const password = passwordInput.value?.value

  if (email && email !== form.email) {
    form.email = email
  }
  if (password && password !== form.password) {
    form.password = password
  }
}

async function submit() {
  syncFromDom()

  if (!form.email.trim() || !form.password) {
    errorMessage.value = 'Vpiši e-pošto in geslo.'
    return
  }

  pending.value = true
  errorMessage.value = ''

  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: form.email.trim(), password: form.password }
    })
    // Every session starts in the basic view.
    resetViewMode()
    await reloadNuxtApp({ path: '/dashboard', ttl: 0 })
  } catch (error) {
    errorMessage.value = requestErrorMessage(error, 'Prijava ni uspela.')
  } finally {
    pending.value = false
  }
}

async function resetDemoWorkspace() {
  resetPending.value = true
  errorMessage.value = ''

  try {
    const response = await $fetch<{
      demoCredentials: { email: string; password: string }
    }>('/api/auth/reset-demo', {
      method: 'POST'
    })

    form.email = response.demoCredentials.email
    form.password = response.demoCredentials.password
    await reloadNuxtApp({ path: '/login', ttl: 0 })
  } catch (error) {
    errorMessage.value = requestErrorMessage(error, 'Predstavitvenega prostora ni bilo mogoče ponastaviti.')
  } finally {
    resetPending.value = false
  }
}
</script>

<template>
  <div class="space-y-8">
    <div class="space-y-3">
      <p class="eyebrow">Varna prijava</p>
      <h1 class="font-display text-4xl font-extrabold tracking-[-0.06em]">Dobrodošlica nazaj.</h1>
      <p class="text-base leading-7 text-muted">
        Prijavi se v svoj zasebni načrtovalnik z geslom ali z Googlovim računom.
      </p>
    </div>

    <form class="space-y-4" @submit.prevent="submit">
      <label class="block space-y-2">
        <span class="text-sm font-medium text-ink">E-pošta</span>
        <input
          ref="emailInput"
          v-model="form.email"
          class="w-full rounded-2xl border border-outline/20 bg-surface px-4 py-3 outline-none transition focus:border-accent/20"
          type="email"
          autocomplete="email"
          required
          @change="syncFromDom"
        />
      </label>
      <label class="block space-y-2">
        <span class="text-sm font-medium text-ink">Geslo</span>
        <input
          ref="passwordInput"
          v-model="form.password"
          class="w-full rounded-2xl border border-outline/20 bg-surface px-4 py-3 outline-none transition focus:border-accent/20"
          type="password"
          autocomplete="current-password"
          required
          @change="syncFromDom"
        />
      </label>

      <p v-if="route.query.oauth === 'error'" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
        Prijava z Googlom ni uspela. Poskusi znova.
      </p>
      <p v-if="route.query.oauth === 'workspace-locked'" class="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
        Ta prostor že ima lastnika. Prijavi se z njegovim računom.
      </p>
      <p v-if="route.query.oauth === 'email-unverified'" class="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
        Račun s tem Googlovim naslovom že obstaja in ima geslo. Prijavi se z njim.
      </p>
      <p v-if="errorMessage" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {{ errorMessage }}
      </p>
      <p
        v-if="!bootstrap?.demoCredentials && bootstrap?.demoMode"
        class="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700"
      >
        Predstavitveni podatki v tem prostoru ne veljajo več. Prijavi se s trenutnim računom ali prostor ponastavi.
      </p>
      <button
        v-if="!bootstrap?.demoCredentials && bootstrap?.demoMode"
        class="w-full rounded-full border border-outline/20 bg-surface px-5 py-3 font-semibold text-ink transition hover:bg-surface-low"
        :disabled="resetPending"
        type="button"
        @click="resetDemoWorkspace"
      >
        {{ resetPending ? 'Ponastavljanje predstavitvenega prostora …' : 'Ponastavi predstavitveni prostor' }}
      </button>

      <button
        class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white transition hover:scale-[1.01]"
        :disabled="pending"
        type="submit"
      >
        {{ pending ? 'Prijavljanje …' : 'Prijava z geslom' }}
      </button>
    </form>

    <div class="rounded-panel border border-outline/15 bg-surface px-6 py-6">
      <p class="eyebrow">OAuth</p>
      <a
        class="mt-3 flex w-full items-center justify-center rounded-full bg-surface-low px-5 py-3 font-semibold text-ink transition hover:bg-surface-high"
        href="/auth/google"
      >
        Nadaljuj z Googlom
      </a>
    </div>

    <div
      v-if="bootstrap?.demoCredentials"
      class="rounded-panel border border-dashed border-outline/25 bg-surface-low px-6 py-5 text-sm text-muted"
    >
      <p class="font-semibold text-ink">Podatki za predstavitveni prostor</p>
      <p class="mt-2">{{ bootstrap.demoCredentials.email }}</p>
      <p>{{ bootstrap.demoCredentials.password }}</p>
    </div>

    <div class="flex items-center justify-between text-sm text-muted">
      <NuxtLink class="hover:text-ink" to="/forgot-password">Pozabljeno geslo?</NuxtLink>
      <NuxtLink class="hover:text-ink" to="/register">
        {{ bootstrap?.singleUserMode === false ? 'Ustvari račun' : 'Želiš pripraviti prostor?' }}
      </NuxtLink>
    </div>
  </div>
</template>
