<template>
  <div class="flex h-full flex-col">
    <PageHeader :title="t('media.title')" :subtitle="t('media.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="upload"
        >
          <IconBase name="plus" :size="16" />
          {{ t('media.upload') }}
        </button>
      </template>
    </PageHeader>

    <div class="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="k in KINDS"
          :key="k"
          type="button"
          :class="`h-9 rounded-lg px-3 text-sm font-medium transition ${
            kind === k
              ? 'bg-brand-500 text-white'
              : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          }`"
          @click="kind = k"
        >
          {{ k === 'all' ? t('common.all') : t(`media.kinds.${k}`) }}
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
          :placeholder="t('media.searchPlaceholder')"
          class="h-10 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body focus-ring"
        />
      </label>
    </div>

    <EmptyState v-if="rows.length === 0" icon="folder" :title="t('media.emptyTitle')" :description="t('media.emptyDesc')" />
    <div v-else class="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      <button
        v-for="item in rows"
        :key="item.id"
        type="button"
        class="group overflow-hidden rounded-xl border border-themed surface-card text-left transition hover:shadow-theme-md"
        @click="selected = item"
      >
        <div class="flex aspect-4/3 items-center justify-center bg-gray-100 dark:bg-gray-800">
          <img
            v-if="item.kind === 'image' && item.url"
            :src="item.url"
            :alt="item.name"
            loading="lazy"
            class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <IconBase v-else :name="KIND_ICON[item.kind]" :size="28" class-name="text-muted" />
        </div>
        <div class="p-3">
          <p class="truncate text-xs font-medium text-heading">{{ item.name }}</p>
          <p class="mt-0.5 text-[11px] text-muted">{{ sizeLabel(item.sizeKb) }}</p>
        </div>
      </button>
    </div>

    <Drawer
      :open="selected !== null"
      :title="selected?.name"
      :subtitle="selected ? formatDate(selected.uploadedAt, locale) : undefined"
      @close="selected = null"
    >
      <div v-if="selected" class="space-y-5">
        <img
          v-if="selected.kind === 'image' && selected.url"
          :src="selected.url"
          :alt="selected.name"
          class="w-full rounded-xl object-cover"
        />
        <div v-else class="flex h-40 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800">
          <IconBase :name="KIND_ICON[selected.kind]" :size="36" class-name="text-muted" />
        </div>

        <Badge color="gray">{{ t(`media.kinds.${selected.kind}`) }}</Badge>

        <dl class="divide-y divide-[color:var(--tx-border)] rounded-xl border border-themed text-sm">
          <div v-for="field in fields" :key="field.key" class="flex justify-between gap-3 px-4 py-2.5">
            <dt class="text-muted">{{ t(field.key) }}</dt>
            <dd class="text-right font-medium text-heading">{{ field.value }}</dd>
          </div>
        </dl>
      </div>

      <template #footer>
        <div v-if="selected" class="flex gap-2">
          <button
            type="button"
            class="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="copyUrl(selected)"
          >
            <IconBase name="copy" :size="16" />
            {{ t('media.copyUrl') }}
          </button>
          <button
            type="button"
            class="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-error-500 transition hover:bg-error-50 dark:hover:bg-error-500/10"
            @click="remove(selected)"
          >
            <IconBase name="trash" :size="16" />
            {{ t('common.remove') }}
          </button>
        </div>
      </template>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import Drawer from '@/components/ui/Drawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBlogStore } from '@/stores/blog'
import { useUiStore } from '@/stores/ui'
import { formatDate } from '@/lib/format'
import { blogImage } from '@/data/mock'
import type { MediaItem, MediaKind } from '@/data/types'

const KINDS: (MediaKind | 'all')[] = ['all', 'image', 'video', 'file']

const KIND_ICON: Record<MediaKind, string> = { image: 'folder', video: 'eye', file: 'file-text' }

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.media'))

const blog = useBlogStore()
const ui = useUiStore()

const kind = ref<MediaKind | 'all'>('all')
const search = ref('')
const selected = ref<MediaItem | null>(null)

const rows = computed(() => {
  const term = search.value.trim().toLowerCase()
  return blog.media.filter((m) => {
    if (kind.value !== 'all' && m.kind !== kind.value) return false
    return !term || m.name.toLowerCase().includes(term)
  })
})

const sizeLabel = (sizeKb: number) => (sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`)

const fields = computed(() => {
  const item = selected.value
  if (!item) return []
  return [
    { key: 'media.fields.name', value: item.name },
    { key: 'media.fields.dimensions', value: item.width ? `${item.width} × ${item.height}` : '—' },
    { key: 'media.fields.size', value: sizeLabel(item.sizeKb) },
    { key: 'media.fields.uploadedAt', value: formatDate(item.uploadedAt, locale.value) },
  ]
})

function upload() {
  const seq = blog.media.length + 1
  const created = blog.addMedia({
    name: `imagem-${seq}.jpg`,
    url: blogImage(`media-upload-${seq}`, 400, 260),
    kind: 'image',
    width: 1200,
    height: 675,
    sizeKb: 180 + ((seq * 13) % 90),
  })
  selected.value = created
  ui.notifySuccess(t('media.uploaded'))
}

function copyUrl(item: MediaItem) {
  if (item.url && navigator.clipboard) navigator.clipboard.writeText(item.url).catch(() => {})
  ui.notifySuccess(t('media.copied'))
}

function remove(item: MediaItem) {
  blog.removeMedia(item.id)
  selected.value = null
  ui.notifySuccess(t('media.removed'))
}
</script>
