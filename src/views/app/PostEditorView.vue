<template>
  <div>
    <PageHeader
      :title="existing ? t('editor.editTitle') : t('editor.newTitle')"
      :subtitle="existing ? `/${existing.slug}` : t('editor.newSubtitle')"
      :crumbs="crumbs"
    >
      <template #action>
        <div class="flex flex-wrap items-center gap-2">
          <Badge v-if="editor.dirty" color="warning">{{ t('editor.unsaved') }}</Badge>
          <PostPill :status="draft.status" />
          <button
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="save()"
          >
            <IconBase name="check" :size="16" />
            {{ t('common.save') }}
          </button>
          <button
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="save('publicado')"
          >
            <IconBase name="rocket" :size="16" />
            {{ t('editor.publish') }}
          </button>
        </div>
      </template>
    </PageHeader>

    <div class="surface-card rounded-2xl border p-5 md:p-6">
      <Tabs v-model="tab" :tabs="tabs">
        <template #default="{ index }">
          <!-- Conteúdo -->
          <div v-if="index === 0" class="space-y-5">
            <label class="space-y-1.5 block">
              <span :class="LABEL">{{ t('editor.fields.title') }}</span>
              <input
                :value="draft.title"
                :class="`${INPUT} text-base font-semibold`"
                :placeholder="t('editor.fields.titlePlaceholder')"
                @input="onTitle(($event.target as HTMLInputElement).value)"
              />
            </label>

            <label class="space-y-1.5 block">
              <span :class="LABEL">{{ t('editor.fields.slug') }}</span>
              <input
                :value="draft.slug"
                :class="INPUT"
                placeholder="meu-post"
                @input="editor.patch({ slug: slugify(($event.target as HTMLInputElement).value) })"
              />
            </label>

            <label class="space-y-1.5 block">
              <span :class="LABEL">{{ t('editor.fields.excerpt') }}</span>
              <textarea
                :value="draft.excerpt"
                :rows="3"
                class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
                :placeholder="t('editor.fields.excerptPlaceholder')"
                @input="editor.patch({ excerpt: ($event.target as HTMLTextAreaElement).value })"
              />
            </label>

            <div>
              <p :class="LABEL">{{ t('editor.fields.body') }}</p>
              <p class="mt-1 text-xs text-muted">{{ t('editor.readingEstimate', { count: readingMinutes }) }}</p>
              <div class="mt-3">
                <BlockEditor
                  :blocks="draft.blocks"
                  @change="editor.setBlock"
                  @add="editor.addBlock"
                  @remove="editor.removeBlock"
                  @move="editor.moveBlock"
                />
              </div>
            </div>
          </div>

          <!-- Publicação -->
          <div v-else-if="index === 1" class="max-w-xl space-y-5">
            <div class="grid gap-5 sm:grid-cols-2">
              <label class="space-y-1.5 block">
                <span :class="LABEL">{{ t('editor.fields.category') }}</span>
                <select
                  :value="draft.categoryId"
                  :class="INPUT"
                  @change="editor.patch({ categoryId: Number(($event.target as HTMLSelectElement).value) })"
                >
                  <option v-for="c in blog.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                </select>
              </label>
              <label class="space-y-1.5 block">
                <span :class="LABEL">{{ t('editor.fields.author') }}</span>
                <select
                  :value="draft.authorId"
                  :class="INPUT"
                  @change="editor.patch({ authorId: Number(($event.target as HTMLSelectElement).value) })"
                >
                  <option v-for="a in blog.authors" :key="a.id" :value="a.id">{{ a.name }}</option>
                </select>
              </label>
            </div>

            <label class="space-y-1.5 block">
              <span :class="LABEL">{{ t('editor.fields.cover') }}</span>
              <input
                :value="draft.cover"
                :class="INPUT"
                placeholder="https://…"
                @input="editor.patch({ cover: ($event.target as HTMLInputElement).value })"
              />
              <img v-if="draft.cover" :src="draft.cover" alt="" class="mt-3 aspect-16/9 rounded-lg object-cover" />
            </label>

            <div class="space-y-1.5">
              <span :class="LABEL">{{ t('editor.fields.tags') }}</span>
              <div class="flex gap-2">
                <input
                  v-model="tagInput"
                  :class="INPUT"
                  :placeholder="t('editor.fields.tagsPlaceholder')"
                  @keydown.enter.prevent="addTag"
                />
                <button
                  type="button"
                  class="h-10 shrink-0 rounded-lg border border-themed px-4 text-sm font-medium text-body"
                  @click="addTag"
                >
                  {{ t('common.add') }}
                </button>
              </div>
              <div class="flex flex-wrap gap-2 pt-2">
                <button v-for="tag in draft.tags" :key="tag" type="button" @click="removeTag(tag)">
                  <Badge color="gray" icon="x">{{ tag }}</Badge>
                </button>
              </div>
            </div>

            <div class="grid gap-5 sm:grid-cols-2">
              <label class="space-y-1.5 block">
                <span :class="LABEL">{{ t('editor.fields.status') }}</span>
                <select
                  :value="draft.status"
                  :class="INPUT"
                  @change="editor.patch({ status: ($event.target as HTMLSelectElement).value as PostStatus })"
                >
                  <option v-for="s in POST_STATUSES" :key="s" :value="s">{{ t(`postStatuses.${s}`) }}</option>
                </select>
              </label>
              <label class="space-y-1.5 block">
                <span :class="LABEL">{{ t('editor.fields.publishedAt') }}</span>
                <input
                  type="date"
                  :value="draft.publishedAt.slice(0, 10)"
                  :class="INPUT"
                  @input="
                    editor.patch({ publishedAt: new Date(($event.target as HTMLInputElement).value).toISOString() })
                  "
                />
              </label>
            </div>

            <label class="flex cursor-pointer items-center gap-2 text-sm text-body">
              <input
                type="checkbox"
                :checked="draft.featured"
                class="h-4 w-4 rounded border-themed accent-brand-500"
                @change="editor.patch({ featured: ($event.target as HTMLInputElement).checked })"
              />
              {{ t('editor.fields.featured') }}
            </label>
          </div>

          <!-- SEO -->
          <div v-else-if="index === 2" class="max-w-xl space-y-5">
            <label class="space-y-1.5 block">
              <span :class="LABEL">{{ t('editor.fields.seoTitle') }}</span>
              <input
                :value="draft.seoTitle"
                :class="INPUT"
                :placeholder="draft.title"
                @input="editor.patch({ seoTitle: ($event.target as HTMLInputElement).value })"
              />
              <span class="block text-xs text-muted">
                {{ t('editor.charCount', { count: (draft.seoTitle || draft.title).length, max: 60 }) }}
              </span>
            </label>
            <label class="space-y-1.5 block">
              <span :class="LABEL">{{ t('editor.fields.seoDescription') }}</span>
              <textarea
                :value="draft.seoDescription"
                :rows="3"
                class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
                :placeholder="draft.excerpt"
                @input="editor.patch({ seoDescription: ($event.target as HTMLTextAreaElement).value })"
              />
              <span class="block text-xs text-muted">
                {{ t('editor.charCount', { count: (draft.seoDescription || draft.excerpt).length, max: 160 }) }}
              </span>
            </label>
            <label class="space-y-1.5 block">
              <span :class="LABEL">{{ t('editor.fields.seoKeywords') }}</span>
              <input
                :value="draft.seoKeywords.join(', ')"
                :class="INPUT"
                placeholder="cache, performance"
                @input="onKeywords(($event.target as HTMLInputElement).value)"
              />
            </label>

            <div class="rounded-xl border border-themed p-4">
              <p class="text-xs uppercase tracking-wider text-muted">{{ t('editor.serpPreview') }}</p>
              <p class="mt-2 text-base text-brand-600 dark:text-brand-400">
                {{ draft.seoTitle || draft.title || t('editor.untitled') }}
              </p>
              <p class="text-xs text-success-600">diariodebordo.com/post/{{ draft.slug || 'slug' }}</p>
              <p class="mt-1 text-sm text-muted">{{ draft.seoDescription || draft.excerpt }}</p>
            </div>
          </div>

          <!-- Prévia -->
          <article v-else class="mx-auto max-w-2xl">
            <h1 class="font-bold text-heading text-title-sm">{{ draft.title || t('editor.untitled') }}</h1>
            <p v-if="draft.excerpt" class="mt-3 text-lg text-muted">{{ draft.excerpt }}</p>
            <img v-if="draft.cover" :src="draft.cover" alt="" class="mt-6 aspect-16/9 w-full rounded-2xl object-cover" />
            <div class="mt-8">
              <PostBody :blocks="draft.blocks" />
            </div>
          </article>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import BlockEditor from '@/components/bl/BlockEditor.vue'
import PostBody from '@/components/bl/PostBody.vue'
import PostPill from '@/components/bl/PostPill.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import type { Crumb } from '@/components/ui/Breadcrumb.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { useEditorStore } from '@/stores/editor'
import { useUiStore } from '@/stores/ui'
import { blogImage } from '@/data/mock'
import { estimateReadingMinutes, postById, slugify } from '@/data/query'
import type { PostStatus } from '@/data/types'

const POST_STATUSES: PostStatus[] = ['rascunho', 'agendado', 'publicado']

const INPUT = 'h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'
const LABEL = 'block text-sm font-medium text-heading'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const blog = useBlogStore()
const editor = useEditorStore()
const ui = useUiStore()

const tab = ref(0)
const tagInput = ref('')

const id = computed(() => (route.params.id as string) ?? 'novo')
const existing = computed(() => (id.value !== 'novo' ? postById(blog.posts, Number(id.value)) : undefined))

usePageTitle(() => (existing.value ? t('editor.editTitle') : t('editor.newTitle')))

const draft = computed(() => editor.draft)
const readingMinutes = computed(() => estimateReadingMinutes({ blocks: draft.value.blocks }))

const tabs = computed<TabItem[]>(() => [
  { label: t('editor.tabs.content'), icon: 'file-text' },
  { label: t('editor.tabs.settings'), icon: 'settings' },
  { label: t('editor.tabs.seo'), icon: 'search' },
  { label: t('editor.tabs.preview'), icon: 'eye' },
])

const crumbs = computed<Crumb[]>(() => [
  { label: t('appNav.posts'), href: '/app/posts', icon: 'file-text' },
  { label: existing.value ? t('editor.editTitle') : t('editor.newTitle') },
])

// Carrega uma vez por post aberto.
watch(
  id,
  () => {
    if (existing.value) editor.loadFrom(existing.value)
    else editor.startNew()
  },
  { immediate: true }
)

function onTitle(value: string) {
  editor.patch({ title: value, slug: draft.value.slug || slugify(value) })
}

function onKeywords(value: string) {
  editor.patch({
    seoKeywords: value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  })
}

function addTag() {
  const value = tagInput.value.trim()
  if (!value || draft.value.tags.includes(value)) return
  editor.patch({ tags: [...draft.value.tags, value] })
  tagInput.value = ''
}

function removeTag(tag: string) {
  editor.patch({ tags: draft.value.tags.filter((x) => x !== tag) })
}

function save(status?: PostStatus) {
  const d = draft.value
  const slug = d.slug || slugify(d.title) || `post-${Date.now()}`
  const nextStatus = status ?? d.status
  const payload = {
    slug,
    title: d.title || t('editor.untitled'),
    excerpt: d.excerpt,
    blocks: d.blocks,
    cover: d.cover || blogImage(slug),
    categoryId: d.categoryId,
    authorId: d.authorId,
    tags: d.tags,
    status: nextStatus,
    publishedAt:
      nextStatus === 'publicado' && d.status !== 'publicado' ? new Date().toISOString() : d.publishedAt,
    readingMinutes: readingMinutes.value,
    featured: d.featured,
    seo: {
      title: d.seoTitle || d.title,
      description: d.seoDescription || d.excerpt,
      keywords: d.seoKeywords,
    },
  }

  if (existing.value) {
    blog.updatePost(existing.value.id, payload)
    ui.notifySuccess(t('editor.saved'))
  } else {
    const created = blog.addPost({ ...payload, views: 0 })
    ui.notifySuccess(t('editor.created'))
    router.replace(`/app/posts/${created.id}`)
  }
  editor.markClean()
}
</script>
