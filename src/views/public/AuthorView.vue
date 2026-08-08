<template>
  <div v-if="!author" class="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
    <EmptyState icon="user" :title="t('author.notFoundTitle')" :description="t('author.notFoundDesc')">
      <template #action>
        <RouterLink
          to="/"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white"
        >
          {{ t('post.backHome') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <header
      class="flex flex-col gap-6 rounded-2xl border border-themed surface-card p-6 sm:flex-row sm:items-center md:p-8"
    >
      <img :src="author.avatar" :alt="author.name" class="h-24 w-24 shrink-0 rounded-2xl object-cover" />
      <div>
        <p class="text-xs uppercase tracking-wider text-brand-500">{{ author.role }}</p>
        <h1 class="mt-1 font-bold text-heading text-title-sm">{{ author.name }}</h1>
        <p class="mt-3 max-w-2xl text-muted">{{ author.bio }}</p>
        <div class="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted">
          <span>{{ t('home.postCount', { count: rows.length }) }}</span>
          <span>{{ t('home.views', { count: views, formatted: formatNumber(views, locale) }) }}</span>
          <a
            v-for="link in author.links"
            :key="link.label"
            :href="link.url"
            class="font-medium text-brand-600 dark:text-brand-400"
          >
            {{ link.label }}
          </a>
        </div>
      </div>
    </header>

    <h2 class="mt-12 text-lg font-bold text-heading">{{ t('author.posts') }}</h2>
    <div v-if="rows.length === 0" class="mt-6">
      <EmptyState icon="file-text" :title="t('author.emptyTitle')" :description="t('author.emptyDesc')" />
    </div>
    <div v-else class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <PostCard v-for="post in rows" :key="post.id" :post="post" />
    </div>

    <section class="mt-14">
      <h2 class="text-lg font-bold text-heading">{{ t('author.team') }}</h2>
      <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <RouterLink
          v-for="a in team"
          :key="a.id"
          :to="`/autor/${a.slug}`"
          class="flex items-center gap-3 rounded-2xl border border-themed surface-card p-4 transition hover:shadow-theme-md"
        >
          <img :src="a.avatar" alt="" class="h-12 w-12 rounded-full object-cover" />
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-heading">{{ a.name }}</p>
            <p class="truncate text-xs text-muted">{{ a.role }}</p>
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import EmptyState from '@/components/ui/EmptyState.vue'
import PostCard from '@/components/bl/PostCard.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { formatNumber } from '@/lib/format'
import { authorBySlug, postsOfAuthor } from '@/data/query'

const route = useRoute()
const { t, locale } = useI18n()
const blog = useBlogStore()

const slug = computed(() => (route.params.slug as string) ?? '')
const author = computed(() => authorBySlug(blog.authors, slug.value))

usePageTitle(() => author.value?.name ?? t('author.notFoundTitle'))

const rows = computed(() => (author.value ? postsOfAuthor(blog.posts, author.value.id) : []))
const views = computed(() => rows.value.reduce((sum, p) => sum + p.views, 0))
const team = computed(() => blog.authors.filter((a) => a.id !== author.value?.id))
</script>
