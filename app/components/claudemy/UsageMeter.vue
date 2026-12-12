<script setup lang="ts">
import { estimateClaudemyCost } from '~~/shared/utils/claudemy-check'
import { plural } from '~~/shared/utils/slovene'

const props = defineProps<{
  inputTokens: number
  outputTokens: number
  webSearches: number
  /** A step is running right now, so the numbers are about to move. */
  running?: boolean
  label?: string
}>()

/**
 * Claude API usage so far, kept in view while a course is being built.
 * Input counts cache writes at 1.25x and cache reads at 0.1x, as they bill,
 * so the estimate follows the invoice rather than the raw token count.
 */
const cost = computed(() => estimateClaudemyCost(props))

function compact(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}k`
  }
  return String(value)
}
</script>

<template>
  <div
    class="inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border sm:rounded-full border-outline/20 bg-surface/95 px-4 py-2 text-xs shadow-ambient backdrop-blur"
    :title="`Poraba Claude API${label ? ` (${label})` : ''}: ${inputTokens.toLocaleString('sl-SI')} vhodnih žetonov (predpomnilnik upoštevan po obračunu), ${outputTokens.toLocaleString('sl-SI')} izhodnih žetonov, ${webSearches} ${plural(webSearches, 'spletno iskanje', 'spletni iskanji', 'spletna iskanja', 'spletnih iskanj')}. Ocena po ceniku za Claude Opus 5.5: 4 $ / 20 $ na milijon žetonov in 10 $ na 1.000 iskanj.`"
  >
    <span class="flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-muted">
      <span class="relative flex h-2 w-2">
        <span v-if="running" class="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-75" />
        <span class="relative inline-flex h-2 w-2 rounded-full" :class="running ? 'bg-teal' : 'bg-outline'" />
      </span>
      {{ label || 'Žetoni' }}
    </span>
    <span class="tabular-nums text-ink">
      <span class="font-semibold">{{ compact(inputTokens) }}</span> noter · <span class="font-semibold">{{ compact(outputTokens) }}</span> ven
    </span>
    <span class="tabular-nums text-muted">{{ webSearches }} {{ plural(webSearches, 'iskanje', 'iskanji', 'iskanja', 'iskanj') }}</span>
    <span class="font-display text-sm font-bold tabular-nums text-ink">≈ ${{ cost.toFixed(2) }}</span>
  </div>
</template>
