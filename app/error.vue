<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const missing = computed(() => props.error.statusCode === 404)
const title = computed(() => (missing.value ? 'Te strani ni.' : 'Nekaj je šlo narobe.'))
useHead({ title })
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-background px-6 text-ink">
    <div class="max-w-md text-center">
      <p class="eyebrow">Napaka {{ error.statusCode }}</p>
      <h1 class="mt-3 font-display text-4xl font-bold tracking-[-0.05em]">{{ title }}</h1>
      <p class="mt-3 leading-7 text-muted">
        {{ missing ? 'Naslov je morda napačen ali pa je bila stran odstranjena.' : 'Poskusi znova. Če se ponavlja, se vrni na začetek.' }}
      </p>
      <button
        class="mt-6 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white"
        type="button"
        @click="clearError({ redirect: '/dashboard' })"
      >
        Na začetek
      </button>
    </div>
  </div>
</template>
