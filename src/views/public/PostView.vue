<template>
  <div v-if="!post || !isLive(post)" class="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
    <EmptyState icon="file-text" :title="t('post.notFoundTitle')" :description="t('post.notFoundDesc')">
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

  <article v-else>
    <header class="mx-auto max-w-3xl px-4 pt-10 sm:px-6 lg:px-8">
      <RouterLink v-if="category" :to="`/categoria/${category.slug}`">
        <Badge :color="category.color">{{ category.name }}</Badge>
      </RouterLink>
      <h1 class="mt-4 font-bold text-heading text-title-sm sm:text-title-md">{{ post.title }}</h1>
      <p class="mt-4 text-lg text-muted">{{ post.excerpt }}</p>

      <div class="mt-6 flex flex-wrap items-center gap-4 border-y border-themed py-4">
        <RouterLink v-if="author" :to="`/autor/${author.slug}`" class="flex items-center gap-3">
          <img :src="author.avatar" alt="" class="h-10 w-10 rounded-full object-cover" />
          <div>
            <p class="text-sm font-medium text-heading">{{ author.name }}</p>
            <p class="text-xs text-muted">{{ author.role }}</p>
          </div>
        </RouterLink>
        <div class="text-xs text-muted">
          <p>{{ formatDate(post.publishedAt, locale) }}</p>
          <p>
            {{ t('post.readingTime', { count: post.readingMinutes }) }} ·
            {{ t('home.views', { count: post.views, formatted: formatNumber(post.views, locale) }) }}
          </p>
        </div>
        <button
          type="button"
          class="ml-auto inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="share"
        >
          <IconBase name="link" :size="16" />
          {{ t('post.share') }}
        </button>
      </div>
    </header>

    <div class="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <img :src="post.cover" :alt="post.title" class="aspect-16/9 w-full rounded-2xl object-cover" />
    </div>

    <div class="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
      <PostBody :blocks="post.blocks" />

      <div v-if="post.tags.length > 0" class="mt-10 flex flex-wrap gap-2 border-t border-themed pt-6">
        <RouterLink v-for="tag in post.tags" :key="tag" :to="`/busca?q=${encodeURIComponent(tag)}`">
          <Badge color="gray">{{ tag }}</Badge>
        </RouterLink>
      </div>

      <aside
        v-if="author"
        class="mt-10 flex flex-col gap-4 rounded-2xl border border-themed surface-card p-6 sm:flex-row"
      >
        <img :src="author.avatar" :alt="author.name" class="h-16 w-16 shrink-0 rounded-full object-cover" />
        <div>
          <p class="text-xs uppercase tracking-wider text-muted">{{ t('post.writtenBy') }}</p>
          <RouterLink
            :to="`/autor/${author.slug}`"
            class="mt-1 block text-lg font-bold text-heading transition hover:text-brand-600"
          >
            {{ author.name }}
          </RouterLink>
          <p class="mt-2 text-sm text-muted">{{ author.bio }}</p>
          <div class="mt-3 flex flex-wrap gap-3">
            <a
              v-for="link in author.links"
              :key="link.label"
              :href="link.url"
              class="text-xs font-medium text-brand-600 dark:text-brand-400"
            >
              {{ link.label }}
            </a>
          </div>
        </div>
      </aside>

      <div class="mt-10">
        <Newsletter compact />
      </div>

      <div class="mt-12">
        <CommentThread :post-id="post.id" />
      </div>
    </div>

    <section v-if="related.length > 0" class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <h2 class="text-lg font-bold text-heading">{{ t('post.related') }}</h2>
      <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <PostCard v-for="p in related" :key="p.id" :post="p" />
      </div>
    </section>
  </article>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PostBody from '@/components/bl/PostBody.vue'
import PostCard from '@/components/bl/PostCard.vue'
import CommentThread from '@/components/bl/CommentThread.vue'
import Newsletter from '@/components/bl/Newsletter.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { useUiStore } from '@/stores/ui'
import { formatDate, formatNumber } from '@/lib/format'
import { authorById, categoryById, isLive, postBySlug, relatedPosts } from '@/data/query'

const route = useRoute()
const { t, locale } = useI18n()

const blog = useBlogStore()
const ui = useUiStore()

const slug = computed(() => (route.params.slug as string) ?? '')
const post = computed(() => postBySlug(blog.posts, slug.value))

usePageTitle(() => post.value?.title ?? t('post.notFoundTitle'))

const author = computed(() => (post.value ? authorById(blog.authors, post.value.authorId) : undefined))
const category = computed(() => (post.value ? categoryById(blog.categories, post.value.categoryId) : undefined))
const related = computed(() => (post.value ? relatedPosts(blog.posts, post.value, 3) : []))

// Uma visualização por post aberto.
watch(
  () => post.value?.id,
  (id) => {
    if (id && post.value && isLive(post.value)) blog.registerView(id)
  },
  { immediate: true }
)

function share() {
  const url = `${window.location.origin}${window.location.pathname}`
  if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {})
  ui.notifySuccess(t('post.linkCopied'))
}
</script>
