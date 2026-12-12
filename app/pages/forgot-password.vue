<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: 'guest'
})

const form = reactive({
  email: ''
})

const pending = ref(false)
const message = ref('')
const debugToken = ref('')

async function submit() {
  pending.value = true
  message.value = ''

  try {
    const response = await $fetch<{ sent: boolean; debugToken?: string }>('/api/auth/request-password-reset', {
      method: 'POST',
      body: form
    })

    debugToken.value = response.debugToken || ''
    message.value = 'Če račun obstaja, je ponastavitev pripravljena.'
  } catch (error) {
    message.value = error instanceof Error ? error.message : 'Ponastavitve ni bilo mogoče začeti.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="space-y-8">
    <div class="space-y-3">
      <p class="eyebrow">Ponastavitev gesla</p>
      <h1 class="font-display text-4xl font-extrabold tracking-[-0.06em]">Povrni dostop.</h1>
      <p class="text-base leading-7 text-muted">
        Začni ponastavitev gesla za svoj račun. V predstavitvenem načinu se koda pokaže kar tukaj, zato e-pošta ni potrebna.
      </p>
    </div>

    <form class="space-y-4" @submit.prevent="submit">
      <label class="block space-y-2">
        <span class="text-sm font-medium text-ink">E-pošta</span>
        <input
          v-model="form.email"
          class="w-full rounded-2xl border border-outline/20 bg-surface px-4 py-3 outline-none transition focus:border-accent/20"
          type="email"
          autocomplete="email"
          required
        />
      </label>

      <button class="w-full rounded-full bg-ink px-5 py-3 font-semibold text-white transition hover:scale-[1.01]" :disabled="pending">
        {{ pending ? 'Pripravljanje …' : 'Pripravi povezavo za ponastavitev' }}
      </button>
    </form>

    <p v-if="message" class="rounded-2xl bg-surface-low px-4 py-3 text-sm text-muted">
      {{ message }}
    </p>

    <NuxtLink
      v-if="debugToken"
      class="inline-flex rounded-full bg-surface-low px-5 py-3 font-semibold text-ink"
      :to="`/reset-password?token=${debugToken}`"
    >
      Nadaljuj s predstavitveno kodo
    </NuxtLink>

    <div class="text-sm text-muted">
      Se geslo spomniš? <NuxtLink class="text-ink" to="/login">Nazaj na prijavo</NuxtLink>
    </div>
  </div>
</template>
