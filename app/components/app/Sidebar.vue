<script setup lang="ts">
import { Mic } from 'lucide-vue-next'

withDefaults(
  defineProps<{
    mobile?: boolean
  }>(),
  {
    mobile: false
  }
)

const navigation = useNavigation()
const { mode, setMode } = useViewMode()
const route = useRoute()
const runtimeConfig = useRuntimeConfig()

interface NavTarget {
  to: string
  /** Extra route prefixes this entry owns, for sections that live outside its own path. */
  match?: string[]
}

function ownsRoute(path: string) {
  return route.path === path || route.path.startsWith(`${path}/`)
}

function isParentActive(item: NavTarget) {
  return ownsRoute(item.to) || (item.match || []).some(ownsRoute)
}

function isChildActive(child: NavTarget) {
  return child.match?.length ? child.match.some(ownsRoute) : route.path === child.to
}
</script>

<template>
  <div
    class="w-72 shrink-0 border-r ghost-divider bg-gradient-to-b from-surface to-surface-low px-7 py-8"
    :class="mobile ? 'flex h-full flex-col' : 'hidden lg:flex lg:flex-col'"
  >
    <div>
      <p class="font-display text-xl font-extrabold tracking-[-0.04em] text-ink">
        {{ runtimeConfig.public.appName }}
      </p>
      <p class="mt-1 text-xs uppercase tracking-[0.22em] text-muted">
        {{ runtimeConfig.public.appTagline }}
      </p>
    </div>

    <nav class="mt-10 flex-1 space-y-2">
      <div v-for="item in navigation" :key="item.to" class="space-y-2">
        <NuxtLink
          :to="item.to"
          class="relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200"
          :class="
            isParentActive(item)
              ? item.accent
                ? 'bg-ink text-white nav-active'
                : 'bg-surface text-ink nav-active'
              : item.accent
                ? 'bg-ink/95 text-white hover:bg-ink'
                : 'text-muted hover:bg-surface hover:text-ink'
          "
        >
          <component :is="item.icon" class="h-4 w-4" />
          <span>{{ item.label }}</span>
        </NuxtLink>

        <div
          v-if="item.children?.length && isParentActive(item)"
          class="ml-5 space-y-1 border-l border-outline/10 pl-4"
        >
          <NuxtLink
            v-for="child in item.children"
            :key="child.to"
            :to="child.to"
            class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-all duration-200"
            :class="
              isChildActive(child)
                ? 'bg-surface text-ink'
                : 'text-muted hover:bg-surface hover:text-ink'
            "
          >
            <component :is="child.icon" class="h-3.5 w-3.5" />
            <span>{{ child.label }}</span>
          </NuxtLink>
        </div>
      </div>

      <!-- Directly under AI Learning: how much of the app the sidebar shows. -->
      <div class="pt-2">
        <div
          class="grid grid-cols-2 gap-1 rounded-2xl bg-surface-low p-1 text-xs font-semibold"
          role="radiogroup"
          aria-label="Prikaz stranske vrstice"
        >
          <button
            v-for="option in (['basic', 'extended'] as const)"
            :key="option"
            type="button"
            role="radio"
            :aria-checked="mode === option"
            class="rounded-xl px-3 py-2 uppercase tracking-[0.12em] transition-colors"
            :class="mode === option ? 'bg-ink text-white' : 'text-muted hover:text-ink'"
            @click="setMode(option)"
          >
            {{ option === 'basic' ? 'Osnovno' : 'Razširjeno' }}
          </button>
        </div>
      </div>
    </nav>

    <div class="space-y-2 border-t ghost-divider pt-6 text-sm">
      <NuxtLink
        to="/voice"
        class="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left font-medium transition"
        :class="route.path === '/voice' ? 'bg-ink text-white' : 'bg-surface text-muted hover:text-ink'"
      >
        <Mic class="h-4 w-4 shrink-0" />
        Glasovno upravljanje
      </NuxtLink>
      <button class="w-full rounded-2xl bg-surface px-4 py-3 text-left font-medium text-muted transition hover:text-ink">
        Nastavitve
      </button>
      <button class="w-full rounded-2xl bg-surface px-4 py-3 text-left font-medium text-muted transition hover:text-ink">
        Pomoč
      </button>
    </div>
  </div>
</template>
