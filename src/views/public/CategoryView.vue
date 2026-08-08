<template>
  <div v-if="!category" class="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
    <EmptyState icon="tag" :title="t('category.notFoundTitle')" :description="t('category.notFoundDesc')">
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
    <header class="max-w-2xl">
      <Badge :color="category.color">{{ t('category.eyebrow') }}</Badge>
      <h1 class="mt-3 font-bold text-heading text-title-sm sm:text-title-md">{{ category.name }}</h1>
      <p class="mt-3 text-muted">{{ category.description }}</p>
      <p class="mt-2 text-sm text-muted">{{ t('home.postCount', { count: rows.length }) }}</p>
    </header>

    <nav class="mt-8 flex flex-wrap gap-2">
      <RouterLink
        v-for="c in blog.categories"
        :key="c.id"
        :to="`/categoria/${c.slug}`"
        :class="`h-9 rounded-lg px-4 text-sm font-medium leading-9 transition ${
          c.id === category.id
            ? 'bg-brand-500 text-white'
            : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
        }`"
      >
        {{ c.name }}
      </RouterLink>
    </nav>

    <div v-if="visible.length === 0" class="mt-10">
      <EmptyState icon="file-text" :title="t('category.emptyTitle')" :description="t('category.emptyDesc')" />
    </div>
    <div v-else class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <PostCard v-for="post in visible" :key="post.id" :post="post" />
    </div>

    <div v-if="total > 1" class="mt-10">
      <Pagination :page="current" :total-pages="total" @change="page = $event" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'
import PostCard from '@/components/bl/PostCard.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { categoryBySlug, pageCount, paginate, postsOfCategory } from '@/data/query'

const PER_PAGE = 6

const route = useRoute()
const { t } = useI18n()
const blog = useBlogStore()

const slug = computed(() => (route.params.slug as string) ?? '')
const category = computed(() => categoryBySlug(blog.categories, slug.value))

usePageTitle(() => category.value?.name ?? t('category.notFoundTitle'))

const page = ref(1)
watch(slug, () => (page.value = 1))

const rows = computed(() => (category.value ? postsOfCategory(blog.posts, category.value.id) : []))
const total = computed(() => pageCount(rows.value.length, PER_PAGE))
const current = computed(() => Math.min(page.value, total.value))
const visible = computed(() => paginate(rows.value, current.value, PER_PAGE))
</script>
