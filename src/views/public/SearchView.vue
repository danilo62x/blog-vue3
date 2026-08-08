<template>
  <div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <header>
      <h1 class="font-bold text-heading text-title-sm sm:text-title-md">{{ t('search.title') }}</h1>
      <form class="relative mt-6" @submit.prevent="submit">
        <IconBase
          name="search"
          :size="20"
          class-name="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          v-model="term"
          :placeholder="t('search.placeholder')"
          class="h-14 w-full rounded-xl border border-themed bg-transparent pl-12 pr-28 text-base text-body focus-ring"
        />
        <button
          type="submit"
          class="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {{ t('common.search') }}
        </button>
      </form>

      <div v-if="!query" class="mt-6">
        <p class="text-sm text-muted">{{ t('search.suggestions') }}</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <button v-for="row in suggestions" :key="row.tag" type="button" @click="pick(row.tag)">
            <Badge color="gray">{{ row.tag }}</Badge>
          </button>
        </div>
      </div>
    </header>

    <section v-if="query" class="mt-10">
      <p class="text-sm text-muted">{{ t('search.count', { count: results.length, term: query }) }}</p>

      <div v-if="results.length === 0" class="mt-8">
        <EmptyState icon="search" :title="t('search.emptyTitle')" :description="t('search.emptyDesc')" />
      </div>
      <ul v-else class="mt-6 divide-y divide-[color:var(--tx-border)]">
        <li v-for="post in results" :key="post.id" class="py-6">
          <div class="flex flex-wrap items-center gap-2">
            <Badge v-if="categoryOf(post.categoryId)" :color="categoryOf(post.categoryId)!.color">
              {{ categoryOf(post.categoryId)!.name }}
            </Badge>
            <span class="text-xs text-muted">
              {{ formatDate(post.publishedAt, locale) }}{{ authorOf(post.authorId) ? ` · ${authorOf(post.authorId)!.name}` : '' }}
            </span>
          </div>
          <h2 class="mt-2 text-lg font-bold text-heading">
            <RouterLink :to="`/post/${post.slug}`" class="transition hover:text-brand-600">
              {{ post.title }}
            </RouterLink>
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ searchSnippet(post, query) }}</p>
          <RouterLink
            :to="`/post/${post.slug}`"
            class="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400"
          >
            {{ t('home.readPost') }}
            <IconBase name="arrow-right" :size="15" />
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { formatDate } from '@/lib/format'
import { authorById, categoryById, filterPosts, searchSnippet, tagCounts } from '@/data/query'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const blog = useBlogStore()

usePageTitle(() => t('search.title'))

const query = computed(() => (route.query.q as string) ?? '')
const term = ref(query.value)

watch(query, (value) => (term.value = value))

const results = computed(() => (query.value ? filterPosts(blog.posts, { search: query.value, onlyLive: true }) : []))
const suggestions = computed(() => tagCounts(blog.posts).slice(0, 10))

const categoryOf = (id: number) => categoryById(blog.categories, id)
const authorOf = (id: number) => authorById(blog.authors, id)

function submit() {
  const value = term.value.trim()
  router.push({ path: '/busca', query: value ? { q: value } : {} })
}

function pick(tag: string) {
  term.value = tag
  router.push({ path: '/busca', query: { q: tag } })
}
</script>
