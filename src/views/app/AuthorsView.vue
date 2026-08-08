<template>
  <div>
    <PageHeader :title="t('authors.title')" :subtitle="t('authors.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="startCreate"
        >
          <IconBase name="plus" :size="16" />
          {{ t('authors.new') }}
        </button>
      </template>
    </PageHeader>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="author in blog.authors"
        :key="author.id"
        class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm"
      >
        <div class="flex items-center gap-3">
          <img :src="author.avatar" :alt="author.name" class="h-12 w-12 rounded-full object-cover" />
          <div class="min-w-0">
            <p class="truncate text-base font-bold text-heading">{{ author.name }}</p>
            <p class="truncate text-xs text-brand-600 dark:text-brand-400">{{ author.role }}</p>
          </div>
        </div>
        <p class="mt-3 line-clamp-3 text-sm text-muted">{{ author.bio }}</p>
        <div class="mt-4 flex gap-6 border-t border-themed pt-4 text-sm">
          <div>
            <p class="font-bold text-heading">{{ postsOf(author.id).length }}</p>
            <p class="text-xs text-muted">{{ t('authors.posts') }}</p>
          </div>
          <div>
            <p class="font-bold text-heading">{{ formatNumber(viewsOf(author.id), locale) }}</p>
            <p class="text-xs text-muted">{{ t('authors.views') }}</p>
          </div>
          <RouterLink
            :to="`/autor/${author.slug}`"
            class="ml-auto self-center text-xs font-medium text-brand-600 dark:text-brand-400"
          >
            {{ t('authors.viewPublic') }}
          </RouterLink>
        </div>
        <div class="mt-4 flex gap-2">
          <button
            type="button"
            class="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="startEdit(author)"
          >
            <IconBase name="edit" :size="15" />
            {{ t('common.edit') }}
          </button>
          <button
            type="button"
            :disabled="postsOf(author.id).length > 0"
            :title="postsOf(author.id).length > 0 ? t('authors.cannotRemove') : undefined"
            class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500 disabled:opacity-40"
            :aria-label="t('common.remove')"
            @click="remove(author.id)"
          >
            <IconBase name="trash" :size="15" />
          </button>
        </div>
      </article>
    </div>

    <ModalBase
      :open="open"
      :title="editing ? t('authors.editTitle') : t('authors.newTitle')"
      size="lg"
      @close="open = false"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="space-y-1.5 block">
          <span class="block text-sm font-medium text-heading">{{ t('authors.form.name') }}</span>
          <input v-model="form.name" :class="INPUT" />
        </label>
        <label class="space-y-1.5 block">
          <span class="block text-sm font-medium text-heading">{{ t('authors.form.role') }}</span>
          <input v-model="form.role" :class="INPUT" />
        </label>
        <label class="space-y-1.5 block sm:col-span-2">
          <span class="block text-sm font-medium text-heading">{{ t('authors.form.bio') }}</span>
          <textarea
            v-model="form.bio"
            :rows="3"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          />
        </label>
        <label class="space-y-1.5 block sm:col-span-2">
          <span class="block text-sm font-medium text-heading">{{ t('authors.form.links') }}</span>
          <textarea
            v-model="form.links"
            :rows="3"
            placeholder="LinkedIn|https://…"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          />
          <span class="block text-xs text-muted">{{ t('authors.form.linksHint') }}</span>
        </label>
      </div>

      <template #footer>
        <div class="flex justify-end gap-3">
          <button
            type="button"
            class="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body"
            @click="open = false"
          >
            {{ t('common.cancel') }}
          </button>
          <button
            type="button"
            :disabled="!form.name.trim()"
            class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white disabled:opacity-40"
            @click="save"
          >
            {{ t('common.save') }}
          </button>
        </div>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { useUiStore } from '@/stores/ui'
import { formatNumber } from '@/lib/format'
import { blogImage } from '@/data/mock'
import { postsOfAuthor, slugify } from '@/data/query'
import type { Author } from '@/data/types'

interface FormState {
  name: string
  role: string
  bio: string
  links: string
}

const EMPTY = (): FormState => ({ name: '', role: '', bio: '', links: '' })

const INPUT = 'h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.authors'))

const blog = useBlogStore()
const ui = useUiStore()

const open = ref(false)
const editing = ref<Author | null>(null)
const form = ref<FormState>(EMPTY())

const postsOf = (id: number) => postsOfAuthor(blog.posts, id)
const viewsOf = (id: number) => postsOf(id).reduce((sum, p) => sum + p.views, 0)

function startCreate() {
  editing.value = null
  form.value = EMPTY()
  open.value = true
}

function startEdit(row: Author) {
  editing.value = row
  form.value = {
    name: row.name,
    role: row.role,
    bio: row.bio,
    links: row.links.map((l) => `${l.label}|${l.url}`).join('\n'),
  }
  open.value = true
}

function save() {
  const links = form.value.links
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, url] = line.split('|')
      return { label: (label ?? '').trim(), url: (url ?? '#').trim() }
    })

  if (editing.value) {
    blog.updateAuthor(editing.value.id, {
      name: form.value.name,
      role: form.value.role,
      bio: form.value.bio,
      links,
      slug: slugify(form.value.name),
    })
    ui.notifySuccess(t('authors.updated'))
  } else {
    blog.addAuthor({
      name: form.value.name,
      role: form.value.role,
      bio: form.value.bio,
      links,
      slug: slugify(form.value.name) || `autor-${Date.now()}`,
      avatar: blogImage(`author-${form.value.name || Date.now()}`, 120, 120),
    })
    ui.notifySuccess(t('authors.created'))
  }
  open.value = false
}

function remove(id: number) {
  blog.removeAuthor(id)
  ui.notifySuccess(t('authors.removed'))
}
</script>
