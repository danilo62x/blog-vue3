<template>
  <RouterLink v-if="compact" :to="`/post/${post.slug}`" class="group flex gap-3">
    <img :src="post.cover" alt="" loading="lazy" class="h-16 w-20 shrink-0 rounded-lg object-cover" />
    <div class="min-w-0">
      <h3 class="line-clamp-2 text-sm font-semibold text-heading transition group-hover:text-brand-600">
        {{ post.title }}
      </h3>
      <p class="mt-1 text-xs text-muted">
        {{ formatDate(post.publishedAt, locale) }} · {{ t('post.readingTime', { count: post.readingMinutes }) }}
      </p>
    </div>
  </RouterLink>

  <article
    v-else
    class="group flex flex-col overflow-hidden rounded-2xl border border-themed surface-card shadow-theme-sm transition hover:shadow-theme-lg"
  >
    <RouterLink
      :to="`/post/${post.slug}`"
      :class="`block overflow-hidden ${featured ? 'aspect-16/9' : 'aspect-3/2'}`"
    >
      <img
        :src="post.cover"
        :alt="post.title"
        loading="lazy"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    </RouterLink>
    <div class="flex flex-1 flex-col p-5 md:p-6">
      <RouterLink v-if="category" :to="`/categoria/${category.slug}`" class="self-start">
        <Badge :color="category.color">{{ category.name }}</Badge>
      </RouterLink>
      <h3 :class="`mt-3 font-bold text-heading ${featured ? 'text-title-sm' : 'text-lg'}`">
        <RouterLink :to="`/post/${post.slug}`" class="transition group-hover:text-brand-600">
          {{ post.title }}
        </RouterLink>
      </h3>
      <p :class="`mt-2 flex-1 text-sm text-muted ${featured ? 'line-clamp-3' : 'line-clamp-2'}`">
        {{ post.excerpt }}
      </p>

      <div class="mt-5 flex items-center gap-3 border-t border-themed pt-4">
        <template v-if="author">
          <img :src="author.avatar" :alt="author.name" loading="lazy" class="h-8 w-8 rounded-full object-cover" />
          <div class="min-w-0 flex-1">
            <RouterLink
              :to="`/autor/${author.slug}`"
              class="block truncate text-xs font-medium text-heading transition hover:text-brand-600"
            >
              {{ author.name }}
            </RouterLink>
            <p class="truncate text-xs text-muted">{{ formatDate(post.publishedAt, locale) }}</p>
          </div>
        </template>
        <span class="inline-flex shrink-0 items-center gap-1 text-xs text-muted">
          <IconBase name="clock" :size="13" />
          {{ t('post.readingTime', { count: post.readingMinutes }) }}
        </span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { formatDate } from '@/lib/format'
import { useBlogStore } from '@/stores/blog'
import { authorById, categoryById } from '@/data/query'
import type { Post } from '@/data/types'

const props = withDefaults(
  defineProps<{
    post: Post
    /** Cartão grande, usado no destaque da home. */
    featured?: boolean
    /** Linha compacta, usada em listas laterais. */
    compact?: boolean
  }>(),
  { featured: false, compact: false }
)

const { t, locale } = useI18n()
const blog = useBlogStore()

const category = computed(() => categoryById(blog.categories, props.post.categoryId))
const author = computed(() => authorById(blog.authors, props.post.authorId))
</script>
