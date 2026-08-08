<template>
  <div>
    <PageHeader :title="t('comments.adminTitle')" :subtitle="t('comments.adminSubtitle', { count: pending })" />

    <div class="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="f in FILTERS"
          :key="f"
          type="button"
          :class="`h-9 rounded-lg px-3 text-sm font-medium transition ${
            filter === f
              ? 'bg-brand-500 text-white'
              : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          }`"
          @click="filter = f"
        >
          {{ f === 'all' ? t('common.all') : t(`commentStatuses.${f}`) }}
        </button>
      </div>
      <label class="relative w-full lg:ml-auto lg:max-w-xs">
        <IconBase
          name="search"
          :size="18"
          class-name="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          v-model="search"
          :placeholder="t('comments.searchPlaceholder')"
          class="h-10 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body focus-ring"
        />
      </label>
    </div>

    <EmptyState
      v-if="rows.length === 0"
      icon="message-circle"
      :title="t('comments.emptyAdminTitle')"
      :description="t('comments.emptyAdminDesc')"
    />
    <ul v-else class="space-y-4">
      <li v-for="comment in rows" :key="comment.id" class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex min-w-0 gap-3">
            <img :src="comment.avatar" alt="" loading="lazy" class="h-10 w-10 shrink-0 rounded-full object-cover" />
            <div class="min-w-0">
              <p class="text-sm font-semibold text-heading">{{ comment.author }}</p>
              <p class="truncate text-xs text-muted">{{ comment.email }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <CommentPill :status="comment.status" />
            <span class="text-xs text-muted">{{ formatDateTime(comment.createdAt, locale) }}</span>
          </div>
        </div>

        <p class="mt-3 text-sm leading-relaxed text-body">{{ comment.body }}</p>

        <p v-if="postOf(comment.postId)" class="mt-3 text-xs text-muted">
          {{ t('comments.onPost') }}:
          <RouterLink
            :to="`/app/posts/${postOf(comment.postId)!.id}`"
            class="font-medium text-brand-600 dark:text-brand-400"
          >
            {{ postOf(comment.postId)!.title }}
          </RouterLink>
          <span v-if="comment.parentId" class="ml-2">· {{ t('comments.isReply') }}</span>
        </p>

        <div class="mt-4 flex flex-wrap gap-2 border-t border-themed pt-4">
          <button
            type="button"
            :disabled="comment.status === 'aprovado'"
            class="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-success-600 transition hover:bg-success-50 disabled:opacity-40 dark:hover:bg-success-500/10"
            @click="act(comment.id, 'aprovado', t('comments.approved'))"
          >
            <IconBase name="check-circle" :size="15" />
            {{ t('comments.approve') }}
          </button>
          <button
            type="button"
            :disabled="comment.status === 'recusado'"
            class="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
            @click="act(comment.id, 'recusado', t('comments.rejected'))"
          >
            <IconBase name="eye-off" :size="15" />
            {{ t('comments.reject') }}
          </button>
          <button
            type="button"
            :disabled="comment.status === 'spam'"
            class="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-warning-600 transition hover:bg-warning-50 disabled:opacity-40 dark:hover:bg-warning-500/10"
            @click="act(comment.id, 'spam', t('comments.markedSpam'))"
          >
            <IconBase name="alert-triangle" :size="15" />
            {{ t('comments.markSpam') }}
          </button>
          <button
            type="button"
            class="ml-auto inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-error-500 transition hover:bg-error-50 dark:hover:bg-error-500/10"
            @click="remove(comment.id)"
          >
            <IconBase name="trash" :size="15" />
            {{ t('common.remove') }}
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import CommentPill from '@/components/bl/CommentPill.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { useUiStore } from '@/stores/ui'
import { formatDateTime } from '@/lib/format'
import { commentsByStatus, pendingCount, postById } from '@/data/query'
import type { CommentStatus } from '@/data/types'

const FILTERS: (CommentStatus | 'all')[] = ['pendente', 'aprovado', 'recusado', 'spam', 'all']

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.comments'))

const blog = useBlogStore()
const ui = useUiStore()

const filter = ref<CommentStatus | 'all'>('pendente')
const search = ref('')

const rows = computed(() => {
  const base = commentsByStatus(blog.comments, filter.value)
  const term = search.value.trim().toLowerCase()
  if (!term) return base
  return base.filter(
    (c) =>
      c.author.toLowerCase().includes(term) ||
      c.body.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term)
  )
})

const pending = computed(() => pendingCount(blog.comments))

const postOf = (id: number) => postById(blog.posts, id)

function act(id: number, status: CommentStatus, message: string) {
  blog.setCommentStatus(id, status)
  ui.notifySuccess(message)
}

function remove(id: number) {
  blog.removeComment(id)
  ui.notifySuccess(t('comments.removed'))
}
</script>
