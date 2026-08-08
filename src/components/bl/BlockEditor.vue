<template>
  <div class="space-y-4">
    <div v-for="(block, index) in blocks" :key="index" class="rounded-xl border border-themed p-4">
      <div class="mb-3 flex items-center justify-between gap-2">
        <select
          :value="block.type"
          class="h-8 rounded-lg border border-themed bg-transparent px-2 text-xs font-medium text-body focus-ring"
          @change="onTypeChange(index, ($event.target as HTMLSelectElement).value as BlockType)"
        >
          <option v-for="tp in TYPES" :key="tp.type" :value="tp.type">
            {{ t(`editor.blocks.${tp.type}`) }}
          </option>
        </select>
        <div class="flex items-center gap-1">
          <button
            type="button"
            :disabled="index === 0"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
            :aria-label="t('editor.moveUp')"
            @click="emit('move', index, -1)"
          >
            <IconBase name="arrow-up" :size="15" />
          </button>
          <button
            type="button"
            :disabled="index === blocks.length - 1"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
            :aria-label="t('editor.moveDown')"
            @click="emit('move', index, 1)"
          >
            <IconBase name="arrow-down" :size="15" />
          </button>
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
            :aria-label="t('common.remove')"
            @click="emit('remove', index)"
          >
            <IconBase name="trash" :size="15" />
          </button>
        </div>
      </div>

      <div v-if="block.type === 'list'" class="space-y-2">
        <div v-for="(item, j) in block.items ?? []" :key="j" class="flex gap-2">
          <input
            :value="item"
            :class="CONTROL"
            :placeholder="t('editor.listItem')"
            @input="setListItem(index, block, j, ($event.target as HTMLInputElement).value)"
          />
          <button
            type="button"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
            :aria-label="t('common.remove')"
            @click="emit('change', index, { ...block, items: (block.items ?? []).filter((_, k) => k !== j) })"
          >
            <IconBase name="x" :size="15" />
          </button>
        </div>
        <button
          type="button"
          class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body"
          @click="emit('change', index, { ...block, items: [...(block.items ?? []), ''] })"
        >
          <IconBase name="plus" :size="13" />
          {{ t('editor.addListItem') }}
        </button>
      </div>

      <div v-else-if="block.type === 'image'" class="space-y-2">
        <input
          :value="block.src ?? ''"
          :class="CONTROL"
          :placeholder="t('editor.imageUrl')"
          @input="emit('change', index, { ...block, src: ($event.target as HTMLInputElement).value })"
        />
        <input
          :value="block.caption ?? ''"
          :class="CONTROL"
          :placeholder="t('editor.imageCaption')"
          @input="emit('change', index, { ...block, caption: ($event.target as HTMLInputElement).value })"
        />
        <img v-if="block.src" :src="block.src" alt="" class="mt-2 max-h-48 rounded-lg object-cover" />
      </div>

      <input
        v-else-if="block.type === 'heading'"
        :value="block.text ?? ''"
        :class="`${CONTROL} font-semibold`"
        :placeholder="t('editor.headingText')"
        @input="emit('change', index, { ...block, text: ($event.target as HTMLInputElement).value })"
      />

      <div v-else class="space-y-2">
        <textarea
          :value="block.text ?? ''"
          :rows="block.type === 'code' ? 6 : 4"
          :class="`${CONTROL} ${block.type === 'code' ? 'font-mono' : ''}`"
          :placeholder="t(`editor.placeholders.${block.type}`)"
          @input="emit('change', index, { ...block, text: ($event.target as HTMLTextAreaElement).value })"
        />
        <input
          v-if="block.type === 'quote'"
          :value="block.caption ?? ''"
          :class="CONTROL"
          :placeholder="t('editor.quoteSource')"
          @input="emit('change', index, { ...block, caption: ($event.target as HTMLInputElement).value })"
        />
      </div>
    </div>

    <div class="flex flex-wrap gap-2 border-t border-themed pt-4">
      <span class="self-center text-xs uppercase tracking-wider text-muted">{{ t('editor.addBlock') }}</span>
      <button
        v-for="tp in TYPES"
        :key="tp.type"
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="emit('add', emptyBlock(tp.type))"
      >
        <IconBase :name="tp.icon" :size="14" />
        {{ t(`editor.blocks.${tp.type}`) }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import type { Block, BlockType } from '@/data/types'

/** Editor de corpo em blocos: cada bloco tem tipo, conteúdo e ordem. */
defineProps<{ blocks: Block[] }>()

const emit = defineEmits<{
  change: [index: number, block: Block]
  add: [block: Block]
  remove: [index: number]
  move: [index: number, direction: -1 | 1]
}>()

const { t } = useI18n()

const TYPES: { type: BlockType; icon: string }[] = [
  { type: 'paragraph', icon: 'file-text' },
  { type: 'heading', icon: 'list' },
  { type: 'quote', icon: 'message-circle' },
  { type: 'list', icon: 'list' },
  { type: 'image', icon: 'folder' },
  { type: 'code', icon: 'copy' },
]

const CONTROL =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted'

function emptyBlock(type: BlockType): Block {
  if (type === 'list') return { type, items: [''] }
  if (type === 'image') return { type, src: '', caption: '' }
  return { type, text: '' }
}

function onTypeChange(index: number, type: BlockType) {
  emit('change', index, { ...emptyBlock(type) })
}

function setListItem(index: number, block: Block, at: number, value: string) {
  const items = [...(block.items ?? [])]
  items[at] = value
  emit('change', index, { ...block, items })
}
</script>
