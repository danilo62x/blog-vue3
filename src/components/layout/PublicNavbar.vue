<template>
  <header
    :class="`sticky top-0 z-40 border-b transition-colors ${
      scrolled ? 'surface-header border-themed backdrop-blur' : 'border-transparent bg-transparent'
    }`"
  >
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
      <RouterLink to="/" class="flex items-center gap-2.5">
        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">
          <IconBase name="file-text" :size="18" />
        </span>
        <span class="text-lg font-bold text-heading">{{ t('brand') }}</span>
      </RouterLink>

      <nav class="ml-6 hidden items-center gap-1 lg:flex">
        <RouterLink
          v-for="c in blog.categories.slice(0, 4)"
          :key="c.id"
          :to="`/categoria/${c.slug}`"
          :class="linkClass(`/categoria/${c.slug}`)"
        >
          {{ c.name }}
        </RouterLink>
        <RouterLink to="/arquivo" :class="linkClass('/arquivo')">{{ t('nav.archive') }}</RouterLink>
        <RouterLink to="/sobre" :class="linkClass('/sobre')">{{ t('nav.about') }}</RouterLink>
      </nav>

      <div class="ml-auto flex items-center gap-1 sm:gap-2">
        <form class="relative hidden xl:block" @submit.prevent="submitSearch">
          <IconBase
            name="search"
            :size="16"
            class-name="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            v-model="term"
            :placeholder="t('nav.searchPlaceholder')"
            class="h-10 w-52 rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body focus-ring"
          />
        </form>

        <button
          type="button"
          :aria-label="t('common.theme')"
          class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="ui.toggleDarkMode()"
        >
          <IconBase :name="ui.darkMode ? 'sun' : 'moon'" :size="18" />
        </button>
        <LanguageSwitcher />

        <RouterLink
          v-if="isAuth"
          to="/app"
          class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex"
        >
          {{ t('nav.dashboard') }}
        </RouterLink>
        <RouterLink
          v-else
          to="/login"
          class="hidden h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex"
        >
          {{ t('nav.login') }}
        </RouterLink>

        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden"
          aria-label="Menu"
          @click="mobileOpen = !mobileOpen"
        >
          <IconBase :name="mobileOpen ? 'x' : 'menu'" :size="22" />
        </button>
      </div>
    </div>

    <div v-if="mobileOpen" class="surface-card border-t border-themed lg:hidden">
      <nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">
        <form class="relative mb-2" @submit.prevent="submitSearch">
          <IconBase
            name="search"
            :size="16"
            class-name="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            v-model="term"
            :placeholder="t('nav.searchPlaceholder')"
            class="h-11 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body focus-ring"
          />
        </form>
        <RouterLink
          v-for="c in blog.categories"
          :key="c.id"
          :to="`/categoria/${c.slug}`"
          class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {{ c.name }}
        </RouterLink>
        <RouterLink
          to="/arquivo"
          class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {{ t('nav.archive') }}
        </RouterLink>
        <RouterLink
          to="/sobre"
          class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {{ t('nav.about') }}
        </RouterLink>
        <div class="mt-2 border-t border-themed pt-3">
          <RouterLink
            :to="isAuth ? '/app' : '/login'"
            class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white"
          >
            {{ isAuth ? t('nav.dashboard') : t('nav.login') }}
          </RouterLink>
        </div>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { useBlogStore } from '@/stores/blog'
import IconBase from '@/components/ui/IconBase.vue'
import LanguageSwitcher from '@/components/ui/LanguageSwitcher.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const ui = useUiStore()
const auth = useAuthStore()
const blog = useBlogStore()

const mobileOpen = ref(false)
const scrolled = ref(false)
const term = ref('')

const isAuth = computed(() => auth.user !== null)

const linkClass = (to: string) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    route.path === to ? 'text-brand-600 dark:text-brand-400' : 'text-body hover:text-heading'
  }`

function submitSearch() {
  if (!term.value.trim()) return
  router.push(`/busca?q=${encodeURIComponent(term.value.trim())}`)
  term.value = ''
}

function onScroll() {
  scrolled.value = window.scrollY > 8
}

watch(
  () => route.path,
  () => (mobileOpen.value = false)
)

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>
