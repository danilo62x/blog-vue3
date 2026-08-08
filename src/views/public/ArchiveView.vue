<template>
  <div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <header>
      <h1 class="font-bold text-heading text-title-sm sm:text-title-md">{{ t('archive.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('archive.subtitle', { count: total }) }}</p>
    </header>

    <section class="mt-8">
      <p class="text-sm font-medium text-heading">{{ t('archive.filterByTag') }}</p>
      <div class="mt-3 flex flex-wrap gap-2">
        <button type="button" @click="tag = null">
          <Badge :color="tag === null ? 'brand' : 'gray'" :variant="tag === null ? 'solid' : 'soft'">
            {{ t('common.all') }}
          </Badge>
        </button>
        <button v-for="row in tags" :key="row.tag" type="button" @click="tag = row.tag">
          <Badge :color="tag === row.tag ? 'brand' : 'gray'" :variant="tag === row.tag ? 'solid' : 'soft'">
            {{ row.tag }} · {{ row.count }}
          </Badge>
        </button>
      </div>
    </section>

    <div v-if="groups.length === 0" class="mt-12">
      <EmptyState icon="file-text" :title="t('archive.emptyTitle')" :description="t('archive.emptyDesc')" />
    </div>
    <div v-else class="mt-12 space-y-10">
      <section v-for="group in groups" :key="group.month">
        <h2 class="text-sm font-semibold uppercase tracking-wider text-brand-500">
          {{ monthLabel(group.month) }}
        </h2>
        <ul class="mt-4 divide-y divide-[color:var(--tx-border)] border-y border-themed">
          <li v-for="post in group.posts" :key="post.id" class="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
            <time class="w-20 shrink-0 text-xs text-muted">{{ formatDate(post.publishedAt, locale) }}</time>
            <RouterLink
              :to="`/post/${post.slug}`"
              class="flex-1 text-sm font-medium text-heading transition hover:text-brand-600"
            >
              {{ post.title }}
            </RouterLink>
            <Badge v-if="categoryOf(post.categoryId)" :color="categoryOf(post.categoryId)!.color">
              {{ categoryOf(post.categoryId)!.name }}
            </Badge>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { formatDate } from '@/lib/format'
import { archiveGroups, categoryById, livePosts, tagCounts } from '@/data/query'

const LOCALES: Record<string, string> = { 'pt-BR': 'pt-BR', en: 'en-US', es: 'es-ES' }

const { t, locale } = useI18n()
usePageTitle(() => t('nav.archive'))

const blog = useBlogStore()
const tag = ref<string | null>(null)

const groups = computed(() => {
  const all = archiveGroups(blog.posts)
  if (!tag.value) return all
  return all
    .map((g) => ({ ...g, posts: g.posts.filter((p) => p.tags.includes(tag.value as string)) }))
    .filter((g) => g.posts.length > 0)
})

const tags = computed(() => tagCounts(blog.posts))
const total = computed(() => livePosts(blog.posts).length)

const categoryOf = (id: number) => categoryById(blog.categories, id)

function monthLabel(month: string) {
  const [year, m] = month.split('-')
  const date = new Date(Number(year), Number(m) - 1, 1)
  return new Intl.DateTimeFormat(LOCALES[locale.value] ?? 'pt-BR', { month: 'long', year: 'numeric' }).format(date)
}
</script>
