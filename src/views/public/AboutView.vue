<template>
  <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
    <header class="grid gap-8 lg:grid-cols-2 lg:items-center">
      <div>
        <p class="text-sm font-semibold uppercase tracking-wider text-brand-500">{{ t('about.eyebrow') }}</p>
        <h1 class="mt-2 font-bold text-heading text-title-sm sm:text-title-md">{{ t('about.title') }}</h1>
        <p class="mt-4 text-muted">{{ t('about.p1') }}</p>
        <p class="mt-3 text-muted">{{ t('about.p2') }}</p>
      </div>
      <img
        :src="cover"
        alt=""
        class="aspect-4/3 w-full rounded-2xl object-cover shadow-theme-lg"
      />
    </header>

    <section class="mt-12 grid grid-cols-2 gap-6 rounded-2xl border border-themed surface-card p-6 lg:grid-cols-4">
      <div>
        <p class="font-bold text-brand-500 text-title-sm">{{ published }}</p>
        <p class="mt-1 text-sm text-muted">{{ t('about.stats.posts') }}</p>
      </div>
      <div>
        <p class="font-bold text-brand-500 text-title-sm">{{ formatNumber(views, locale) }}</p>
        <p class="mt-1 text-sm text-muted">{{ t('about.stats.views') }}</p>
      </div>
      <div>
        <p class="font-bold text-brand-500 text-title-sm">{{ formatNumber(NEWSLETTER_COUNT, locale) }}</p>
        <p class="mt-1 text-sm text-muted">{{ t('about.stats.subscribers') }}</p>
      </div>
      <div>
        <p class="font-bold text-brand-500 text-title-sm">{{ blog.authors.length }}</p>
        <p class="mt-1 text-sm text-muted">{{ t('about.stats.authors') }}</p>
      </div>
    </section>

    <section class="mt-14">
      <h2 class="font-bold text-heading text-title-sm">{{ t('about.principlesTitle') }}</h2>
      <div class="mt-8 grid gap-6 sm:grid-cols-2">
        <div v-for="p in PRINCIPLES" :key="p.titleKey" class="rounded-2xl border border-themed p-6">
          <span
            class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"
          >
            <IconBase :name="p.icon" :size="20" />
          </span>
          <h3 class="mt-4 text-base font-bold text-heading">{{ t(p.titleKey) }}</h3>
          <p class="mt-2 text-sm text-muted">{{ t(p.descKey) }}</p>
        </div>
      </div>
    </section>

    <section class="mt-14">
      <h2 class="font-bold text-heading text-title-sm">{{ t('about.teamTitle') }}</h2>
      <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <RouterLink
          v-for="author in blog.authors"
          :key="author.id"
          :to="`/autor/${author.slug}`"
          class="rounded-2xl border border-themed surface-card p-5 transition hover:shadow-theme-md"
        >
          <img :src="author.avatar" :alt="author.name" class="h-14 w-14 rounded-full object-cover" />
          <h3 class="mt-4 text-base font-bold text-heading">{{ author.name }}</h3>
          <p class="text-sm text-brand-600 dark:text-brand-400">{{ author.role }}</p>
          <p class="mt-2 line-clamp-3 text-sm text-muted">{{ author.bio }}</p>
        </RouterLink>
      </div>
    </section>

    <section class="mt-14">
      <h2 class="font-bold text-heading text-title-sm">{{ t('about.pitchTitle') }}</h2>
      <p class="mt-3 text-muted">{{ t('about.pitchDesc') }}</p>
      <RouterLink
        to="/contato"
        class="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        {{ t('about.pitchCta') }}
        <IconBase name="arrow-right" :size="18" />
      </RouterLink>
    </section>

    <div class="mt-14">
      <Newsletter />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Newsletter from '@/components/bl/Newsletter.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { formatNumber } from '@/lib/format'
import { blogImage, NEWSLETTER_COUNT } from '@/data/mock'
import { livePosts, totalViews } from '@/data/query'

const PRINCIPLES = [
  { icon: 'search', titleKey: 'about.principles.p1.title', descKey: 'about.principles.p1.desc' },
  { icon: 'check-circle', titleKey: 'about.principles.p2.title', descKey: 'about.principles.p2.desc' },
  { icon: 'eye', titleKey: 'about.principles.p3.title', descKey: 'about.principles.p3.desc' },
  { icon: 'shield-check', titleKey: 'about.principles.p4.title', descKey: 'about.principles.p4.desc' },
]

const { t, locale } = useI18n()
usePageTitle(() => t('nav.about'))

const blog = useBlogStore()

const cover = blogImage('about-newsroom', 960, 720)
const published = computed(() => livePosts(blog.posts).length)
const views = computed(() => totalViews(blog.posts))
</script>
