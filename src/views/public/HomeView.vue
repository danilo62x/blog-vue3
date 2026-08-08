<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <!-- Destaque -->
    <section v-if="hero" class="grid gap-8 lg:grid-cols-2 lg:items-center">
      <RouterLink :to="`/post/${hero.slug}`" class="group block overflow-hidden rounded-2xl">
        <img
          :src="hero.cover"
          :alt="hero.title"
          class="aspect-16/10 w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </RouterLink>
      <div>
        <RouterLink v-if="heroCategory" :to="`/categoria/${heroCategory.slug}`">
          <Badge :color="heroCategory.color">{{ heroCategory.name }}</Badge>
        </RouterLink>
        <h1 class="mt-4 font-bold text-heading text-title-sm sm:text-title-md">
          <RouterLink :to="`/post/${hero.slug}`" class="transition hover:text-brand-600">
            {{ hero.title }}
          </RouterLink>
        </h1>
        <p class="mt-4 text-base text-muted sm:text-lg">{{ hero.excerpt }}</p>
        <div class="mt-6 flex flex-wrap items-center gap-4">
          <RouterLink v-if="heroAuthor" :to="`/autor/${heroAuthor.slug}`" class="flex items-center gap-3">
            <img :src="heroAuthor.avatar" alt="" class="h-10 w-10 rounded-full object-cover" />
            <div>
              <p class="text-sm font-medium text-heading">{{ heroAuthor.name }}</p>
              <p class="text-xs text-muted">
                {{ formatDate(hero.publishedAt, locale) }} ·
                {{ t('post.readingTime', { count: hero.readingMinutes }) }}
              </p>
            </div>
          </RouterLink>
          <RouterLink
            :to="`/post/${hero.slug}`"
            class="ml-auto inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {{ t('home.readPost') }}
            <IconBase name="arrow-right" :size="16" />
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Categorias -->
    <section class="mt-14">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <RouterLink
          v-for="c in blog.categories"
          :key="c.id"
          :to="`/categoria/${c.slug}`"
          class="rounded-2xl border border-themed surface-card p-5 transition hover:shadow-theme-md"
        >
          <Badge :color="c.color">{{ c.name }}</Badge>
          <p class="mt-3 line-clamp-2 text-sm text-muted">{{ c.description }}</p>
          <p class="mt-3 text-xs text-muted">
            {{ t('home.postCount', { count: countByCategory(blog.posts, c.id) }) }}
          </p>
        </RouterLink>
      </div>
    </section>

    <!-- Últimos posts + sidebar -->
    <div class="mt-14 grid gap-10 lg:grid-cols-3">
      <section class="lg:col-span-2">
        <h2 class="font-bold text-heading text-title-sm">{{ t('home.latest') }}</h2>
        <div class="mt-6 grid gap-6 sm:grid-cols-2">
          <PostCard v-for="post in latest" :key="post.id" :post="post" />
        </div>
        <div class="mt-8">
          <RouterLink
            to="/arquivo"
            class="inline-flex h-11 items-center gap-2 rounded-xl border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {{ t('home.seeArchive') }}
            <IconBase name="arrow-right" :size="16" />
          </RouterLink>
        </div>
      </section>

      <aside class="space-y-8">
        <section class="rounded-2xl border border-themed surface-card p-5">
          <h2 class="text-base font-bold text-heading">{{ t('home.mostRead') }}</h2>
          <ul class="mt-4 space-y-4">
            <li v-for="(post, i) in popular" :key="post.id" class="flex gap-3">
              <span class="text-lg font-bold text-brand-500">{{ String(i + 1).padStart(2, '0') }}</span>
              <div class="min-w-0">
                <RouterLink
                  :to="`/post/${post.slug}`"
                  class="line-clamp-2 text-sm font-semibold text-heading transition hover:text-brand-600"
                >
                  {{ post.title }}
                </RouterLink>
                <p class="mt-1 text-xs text-muted">
                  {{ t('home.views', { count: post.views, formatted: formatNumber(post.views, locale) }) }}
                </p>
              </div>
            </li>
          </ul>
        </section>

        <section class="rounded-2xl border border-themed surface-card p-5">
          <h2 class="text-base font-bold text-heading">{{ t('home.tags') }}</h2>
          <div class="mt-4 flex flex-wrap gap-2">
            <RouterLink v-for="row in tags" :key="row.tag" :to="`/busca?q=${encodeURIComponent(row.tag)}`">
              <Badge color="gray">{{ row.tag }} · {{ row.count }}</Badge>
            </RouterLink>
          </div>
        </section>

        <Newsletter compact />
      </aside>
    </div>

    <div class="mt-14">
      <Newsletter />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import PostCard from '@/components/bl/PostCard.vue'
import Newsletter from '@/components/bl/Newsletter.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { formatDate, formatNumber } from '@/lib/format'
import { authorById, categoryById, countByCategory, featuredPost, livePosts, mostRead, tagCounts } from '@/data/query'

const { t, locale } = useI18n()
usePageTitle()

const blog = useBlogStore()

const hero = computed(() => featuredPost(blog.posts))
const live = computed(() => livePosts(blog.posts))
const latest = computed(() => live.value.filter((p) => p.id !== hero.value?.id).slice(0, 6))
const popular = computed(() => mostRead(blog.posts, 5))
const tags = computed(() => tagCounts(blog.posts).slice(0, 12))
const heroAuthor = computed(() => (hero.value ? authorById(blog.authors, hero.value.authorId) : undefined))
const heroCategory = computed(() => (hero.value ? categoryById(blog.categories, hero.value.categoryId) : undefined))
</script>
