<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')">
      <template #action>
        <RouterLink
          to="/app/posts/novo"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" :size="16" />
          {{ t('dashboard.newPost') }}
        </RouterLink>
      </template>
    </PageHeader>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        :title="t('dashboard.kpi.views')"
        :value="formatCompact(views, locale)"
        icon="eye"
        accent="brand"
        :hint="t('dashboard.kpi.viewsHint')"
        trend="up"
        trend-value="+12%"
      />
      <KpiCard
        :title="t('dashboard.kpi.posts')"
        :value="monthPosts"
        icon="file-text"
        accent="success"
        :hint="t('dashboard.kpi.postsHint', { count: drafts })"
      />
      <KpiCard
        :title="t('dashboard.kpi.pending')"
        :value="pending"
        icon="message-circle"
        accent="warning"
        :hint="t('dashboard.kpi.pendingHint')"
      />
      <KpiCard
        :title="t('dashboard.kpi.subscribers')"
        :value="formatNumber(NEWSLETTER_COUNT, locale)"
        icon="mail"
        accent="info"
        :hint="t('dashboard.kpi.subscribersHint')"
        trend="up"
        trend-value="+640"
      />
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-3">
      <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm xl:col-span-2 md:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-base font-semibold text-heading">{{ t('dashboard.charts.views') }}</h2>
          <span class="text-xs text-muted">{{ t('dashboard.charts.lastMonths', { count: 8 }) }}</span>
        </div>
        <div class="mt-4">
          <ApexChart type="area" :height="300" :series="viewsSeries" :options="viewsOptions" />
        </div>
      </div>

      <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.charts.subscribers') }}</h2>
        <div class="mt-4">
          <ApexChart type="bar" :height="300" :series="subscribersSeries" :options="subscribersOptions" />
        </div>
      </div>
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-3">
      <!-- Mais lidos -->
      <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-semibold text-heading">{{ t('dashboard.mostRead') }}</h2>
          <RouterLink to="/app/posts" class="text-xs font-medium text-brand-600 dark:text-brand-400">
            {{ t('common.viewAll') }}
          </RouterLink>
        </div>
        <ul class="mt-4 space-y-4">
          <li v-for="(post, i) in popular" :key="post.id" class="flex gap-3">
            <span class="text-lg font-bold text-brand-500">{{ String(i + 1).padStart(2, '0') }}</span>
            <div class="min-w-0 flex-1">
              <RouterLink
                :to="`/app/posts/${post.id}`"
                class="line-clamp-2 text-sm font-medium text-heading transition hover:text-brand-600"
              >
                {{ post.title }}
              </RouterLink>
              <p class="mt-0.5 text-xs text-muted">
                {{ formatNumber(post.views, locale) }} · {{ authorOf(post.authorId)?.name }}
              </p>
            </div>
          </li>
        </ul>
      </div>

      <!-- Agendados -->
      <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.scheduled') }}</h2>
        <p v-if="scheduled.length === 0" class="mt-6 text-sm text-muted">{{ t('dashboard.noScheduled') }}</p>
        <ul v-else class="mt-4 space-y-4">
          <li v-for="post in scheduled" :key="post.id">
            <RouterLink
              :to="`/app/posts/${post.id}`"
              class="line-clamp-2 text-sm font-medium text-heading transition hover:text-brand-600"
            >
              {{ post.title }}
            </RouterLink>
            <div class="mt-1.5 flex items-center gap-2">
              <PostPill :status="post.status" />
              <span class="text-xs text-muted">{{ formatDate(post.publishedAt, locale) }}</span>
            </div>
          </li>
        </ul>
      </div>

      <!-- Moderação -->
      <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-semibold text-heading">{{ t('dashboard.moderation') }}</h2>
          <RouterLink to="/app/comentarios" class="text-xs font-medium text-brand-600 dark:text-brand-400">
            {{ t('common.viewAll') }}
          </RouterLink>
        </div>
        <p v-if="queue.length === 0" class="mt-6 text-sm text-muted">{{ t('dashboard.noPending') }}</p>
        <ul v-else class="mt-4 divide-y divide-[color:var(--tx-border)]">
          <li v-for="comment in queue" :key="comment.id" class="py-3">
            <div class="flex items-center justify-between gap-2">
              <p class="truncate text-sm font-medium text-heading">{{ comment.author }}</p>
              <CommentPill :status="comment.status" />
            </div>
            <p class="mt-1 line-clamp-2 text-xs text-muted">{{ comment.body }}</p>
            <p class="mt-1 truncate text-xs text-muted">{{ postOf(comment.postId)?.title ?? '—' }}</p>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/bl/KpiCard.vue'
import PostPill from '@/components/bl/PostPill.vue'
import CommentPill from '@/components/bl/CommentPill.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { formatCompact, formatDate, formatNumber } from '@/lib/format'
import {
  authorById,
  commentsByStatus,
  draftCount,
  mostRead,
  pendingCount,
  postsThisMonth,
  postById,
  scheduledPosts,
  totalViews,
} from '@/data/query'
import { NEWSLETTER_COUNT, SUBSCRIBERS_SERIES, VIEWS_SERIES } from '@/data/mock'

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.dashboard'))

const blog = useBlogStore()

const views = computed(() => totalViews(blog.posts))
const monthPosts = computed(() => postsThisMonth(blog.posts))
const pending = computed(() => pendingCount(blog.comments))
const drafts = computed(() => draftCount(blog.posts))
const popular = computed(() => mostRead(blog.posts, 5))
const scheduled = computed(() => scheduledPosts(blog.posts))
const queue = computed(() => commentsByStatus(blog.comments, 'pendente').slice(0, 5))

const authorOf = (id: number) => authorById(blog.authors, id)
const postOf = (id: number) => postById(blog.posts, id)

const viewsSeries = computed(() => [
  { name: t('dashboard.charts.viewsSeries'), data: VIEWS_SERIES.map((p) => p.value) },
])

const viewsOptions = computed<ApexOptions>(() => ({
  xaxis: { categories: VIEWS_SERIES.map((p) => p.label) },
  yaxis: { labels: { formatter: (v: number) => formatCompact(v, locale.value) } },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
}))

const subscribersSeries = computed(() => [
  { name: t('dashboard.charts.subscribersSeries'), data: SUBSCRIBERS_SERIES.map((p) => p.value) },
])

const subscribersOptions = computed<ApexOptions>(() => ({
  xaxis: { categories: SUBSCRIBERS_SERIES.map((p) => p.label) },
  yaxis: { labels: { formatter: (v: number) => formatCompact(v, locale.value) } },
  plotOptions: { bar: { borderRadius: 6, columnWidth: '55%' } },
  colors: ['#12b76a'],
}))
</script>
