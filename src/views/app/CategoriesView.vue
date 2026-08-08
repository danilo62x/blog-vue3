<template>
  <div>
    <PageHeader :title="t('categories.title')" :subtitle="t('categories.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="startCreate"
        >
          <IconBase name="plus" :size="16" />
          {{ t('categories.new') }}
        </button>
      </template>
    </PageHeader>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="row in blog.categories"
        :key="row.id"
        class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm"
      >
        <div class="flex items-start justify-between gap-3">
          <Badge :color="row.color">{{ row.name }}</Badge>
          <span class="text-xs text-muted">{{ t('home.postCount', { count: countOf(row.id) }) }}</span>
        </div>
        <p class="mt-3 text-sm text-muted">{{ row.description }}</p>
        <p class="mt-3 text-xs text-muted">/categoria/{{ row.slug }}</p>
        <div class="mt-4 flex gap-2 border-t border-themed pt-4">
          <button
            type="button"
            class="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="startEdit(row)"
          >
            <IconBase name="edit" :size="15" />
            {{ t('common.edit') }}
          </button>
          <button
            type="button"
            :disabled="countOf(row.id) > 0"
            :title="countOf(row.id) > 0 ? t('categories.cannotRemove') : undefined"
            class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500 disabled:opacity-40"
            :aria-label="t('common.remove')"
            @click="remove(row.id)"
          >
            <IconBase name="trash" :size="15" />
          </button>
        </div>
      </article>
    </div>

    <ModalBase
      :open="open"
      :title="editing ? t('categories.editTitle') : t('categories.newTitle')"
      @close="open = false"
    >
      <div class="space-y-4">
        <label class="space-y-1.5 block">
          <span class="block text-sm font-medium text-heading">{{ t('categories.form.name') }}</span>
          <input v-model="form.name" :class="INPUT" />
        </label>
        <label class="space-y-1.5 block">
          <span class="block text-sm font-medium text-heading">{{ t('categories.form.description') }}</span>
          <textarea
            v-model="form.description"
            :rows="3"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          />
        </label>
        <div class="space-y-1.5">
          <span class="block text-sm font-medium text-heading">{{ t('categories.form.color') }}</span>
          <div class="flex flex-wrap gap-2">
            <button v-for="color in COLORS" :key="color" type="button" @click="form.color = color">
              <Badge :color="color" :variant="form.color === color ? 'solid' : 'soft'">{{ color }}</Badge>
            </button>
          </div>
        </div>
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
import Badge from '@/components/ui/Badge.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { useUiStore } from '@/stores/ui'
import { countByCategory, slugify } from '@/data/query'
import type { Category } from '@/data/types'

const COLORS: Category['color'][] = ['brand', 'success', 'warning', 'error', 'gray']

interface FormState {
  name: string
  description: string
  color: Category['color']
}

const EMPTY = (): FormState => ({ name: '', description: '', color: 'brand' })

const INPUT = 'h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

const { t } = useI18n()
usePageTitle(() => t('appNav.categories'))

const blog = useBlogStore()
const ui = useUiStore()

const open = ref(false)
const editing = ref<Category | null>(null)
const form = ref<FormState>(EMPTY())

const countOf = (id: number) => countByCategory(blog.posts, id)

function startCreate() {
  editing.value = null
  form.value = EMPTY()
  open.value = true
}

function startEdit(row: Category) {
  editing.value = row
  form.value = { name: row.name, description: row.description, color: row.color }
  open.value = true
}

function save() {
  if (editing.value) {
    blog.updateCategory(editing.value.id, { ...form.value, slug: slugify(form.value.name) })
    ui.notifySuccess(t('categories.updated'))
  } else {
    blog.addCategory({ ...form.value, slug: slugify(form.value.name) || `categoria-${Date.now()}` })
    ui.notifySuccess(t('categories.created'))
  }
  open.value = false
}

function remove(id: number) {
  blog.removeCategory(id)
  ui.notifySuccess(t('categories.removed'))
}
</script>
