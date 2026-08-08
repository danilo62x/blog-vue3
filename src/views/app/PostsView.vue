<template>
  <div>
    <PageHeader :title="t('posts.title')" :subtitle="t('posts.subtitle')">
      <template #action>
        <RouterLink
          to="/app/posts/novo"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" :size="16" />
          {{ t('posts.new') }}
        </RouterLink>
      </template>
    </PageHeader>

    <div class="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
      <label class="relative w-full lg:max-w-xs">
        <IconBase
          name="search"
          :size="18"
          class-name="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          :value="search"
          :placeholder="t('posts.searchPlaceholder')"
          class="h-10 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body focus-ring"
          @input="onSearch(($event.target as HTMLInputElement).value)"
        />
      </label>

      <select :value="status" :class="SELECT" @change="onStatus(($event.target as HTMLSelectElement).value)">
        <option v-for="s in STATUSES" :key="s" :value="s">
          {{ s === 'all' ? t('posts.allStatuses') : t(`postStatuses.${s}`) }}
        </option>
      </select>

      <select :value="categoryId" :class="SELECT" @change="onCategory(($event.target as HTMLSelectElement).value)">
        <option value="all">{{ t('posts.allCategories') }}</option>
        <option v-for="c in blog.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>

      <select :value="authorId" :class="SELECT" @change="onAuthor(($event.target as HTMLSelectElement).value)">
        <option value="all">{{ t('posts.allAuthors') }}</option>
        <option v-for="a in blog.authors" :key="a.id" :value="a.id">{{ a.name }}</option>
      </select>

      <span class="text-sm text-muted lg:ml-auto">{{ t('posts.count', { count: rows.length }) }}</span>
    </div>

    <EmptyState
      v-if="visible.length === 0"
      icon="file-text"
      :title="t('posts.emptyTitle')"
      :description="t('posts.emptyDesc')"
    />
    <div v-else class="overflow-x-auto rounded-2xl border border-themed surface-card shadow-theme-sm">
      <table class="w-full min-w-[880px] text-sm">
        <thead>
          <tr class="border-b border-themed text-left text-xs uppercase tracking-wider text-muted">
            <th class="px-5 py-3 font-medium">{{ t('posts.columns.title') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('posts.columns.category') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('posts.columns.author') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('posts.columns.date') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('posts.columns.views') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('common.status') }}</th>
            <th class="w-36 px-5 py-3" />
          </tr>
        </thead>
        <tbody class="divide-y divide-[color:var(--tx-border)]">
          <tr v-for="post in visible" :key="post.id">
            <td class="px-5 py-3">
              <div class="flex items-center gap-3">
                <img :src="post.cover" alt="" loading="lazy" class="h-10 w-14 rounded object-cover" />
                <div class="min-w-0">
                  <RouterLink
                    :to="`/app/posts/${post.id}`"
                    class="line-clamp-1 font-medium text-heading transition hover:text-brand-600"
                  >
                    {{ post.title }}
                  </RouterLink>
                  <p class="line-clamp-1 text-xs text-muted">/{{ post.slug }}</p>
                </div>
                <span v-if="post.featured" class="shrink-0">
                  <IconBase name="star" :size="14" class-name="text-warning-500" />
                </span>
              </div>
            </td>
            <td class="px-5 py-3">
              <Badge v-if="categoryOf(post.categoryId)" :color="categoryOf(post.categoryId)!.color">
                {{ categoryOf(post.categoryId)!.name }}
              </Badge>
            </td>
            <td class="px-5 py-3 text-body">{{ authorOf(post.authorId)?.name ?? '—' }}</td>
            <td class="px-5 py-3 text-muted">{{ formatDate(post.publishedAt, locale) }}</td>
            <td class="px-5 py-3 text-muted">{{ formatNumber(post.views, locale) }}</td>
            <td class="px-5 py-3">
              <PostPill :status="post.status" />
            </td>
            <td class="px-5 py-3">
              <div class="flex justify-end gap-1">
                <button
                  type="button"
                  class="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-warning-500"
                  :aria-label="t('posts.toggleFeatured')"
                  @click="onToggleFeatured(post.id)"
                >
                  <IconBase name="star" :size="16" />
                </button>
                <button
                  type="button"
                  class="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-success-600"
                  :aria-label="t('posts.togglePublish')"
                  @click="onTogglePublish(post)"
                >
                  <IconBase :name="post.status === 'publicado' ? 'eye-off' : 'check-circle'" :size="16" />
                </button>
                <RouterLink
                  :to="`/app/posts/${post.id}`"
                  class="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-brand-500"
                  :aria-label="t('common.edit')"
                >
                  <IconBase name="edit" :size="16" />
                </RouterLink>
                <button
                  type="button"
                  class="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
                  :aria-label="t('common.remove')"
                  @click="onRemove(post.id)"
                >
                  <IconBase name="trash" :size="16" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="total > 1" class="mt-6">
      <Pagination :page="current" :total-pages="total" @change="page = $event" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import PostPill from '@/components/bl/PostPill.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { useUiStore } from '@/stores/ui'
import { formatDate, formatNumber } from '@/lib/format'
import { authorById, categoryById, filterPosts, pageCount, paginate, sortByDate } from '@/data/query'
import type { Post, PostStatus } from '@/data/types'

const STATUSES: (PostStatus | 'all')[] = ['all', 'publicado', 'agendado', 'rascunho']
const PER_PAGE = 10

const SELECT = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.posts'))

const blog = useBlogStore()
const ui = useUiStore()

const search = ref('')
const status = ref<PostStatus | 'all'>('all')
const categoryId = ref<number | 'all'>('all')
const authorId = ref<number | 'all'>('all')
const page = ref(1)

const rows = computed(() =>
  sortByDate(
    filterPosts(blog.posts, {
      search: search.value,
      status: status.value,
      categoryId: categoryId.value,
      authorId: authorId.value,
    })
  )
)

const total = computed(() => pageCount(rows.value.length, PER_PAGE))
const current = computed(() => Math.min(page.value, total.value))
const visible = computed(() => paginate(rows.value, current.value, PER_PAGE))

const categoryOf = (id: number) => categoryById(blog.categories, id)
const authorOf = (id: number) => authorById(blog.authors, id)

function onSearch(value: string) {
  search.value = value
  page.value = 1
}
function onStatus(value: string) {
  status.value = value as PostStatus | 'all'
  page.value = 1
}
function onCategory(value: string) {
  categoryId.value = value === 'all' ? 'all' : Number(value)
  page.value = 1
}
function onAuthor(value: string) {
  authorId.value = value === 'all' ? 'all' : Number(value)
  page.value = 1
}

function onToggleFeatured(id: number) {
  blog.toggleFeatured(id)
  ui.notifySuccess(t('posts.featuredToggled'))
}

function onTogglePublish(post: Post) {
  if (post.status === 'publicado') {
    blog.unpublishPost(post.id)
    ui.notifySuccess(t('posts.unpublished'))
  } else {
    blog.publishPost(post.id)
    ui.notifySuccess(t('posts.published'))
  }
}

function onRemove(id: number) {
  blog.removePost(id)
  ui.notifySuccess(t('posts.removed'))
}
</script>
