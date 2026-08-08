<template>
  <div class="space-y-6">
    <template v-for="(block, i) in blocks" :key="i">
      <h2 v-if="block.type === 'heading'" class="pt-2 text-xl font-bold text-heading sm:text-2xl">
        {{ block.text }}
      </h2>

      <blockquote
        v-else-if="block.type === 'quote'"
        class="border-l-4 border-brand-500 py-1 pl-5 text-lg italic leading-relaxed text-heading"
      >
        {{ block.text }}
        <cite v-if="block.caption" class="mt-2 block text-sm not-italic text-muted">— {{ block.caption }}</cite>
      </blockquote>

      <ul v-else-if="block.type === 'list'" class="space-y-2 pl-5">
        <li
          v-for="(item, j) in block.items ?? []"
          :key="j"
          class="list-disc text-base leading-relaxed text-body marker:text-brand-500"
        >
          {{ item }}
        </li>
      </ul>

      <figure v-else-if="block.type === 'image'">
        <img :src="block.src" :alt="block.caption ?? ''" loading="lazy" class="w-full rounded-2xl" />
        <figcaption v-if="block.caption" class="mt-2 text-center text-xs text-muted">{{ block.caption }}</figcaption>
      </figure>

      <pre
        v-else-if="block.type === 'code'"
        class="overflow-x-auto rounded-xl border border-themed bg-gray-50 p-4 text-sm leading-relaxed text-body dark:bg-gray-900"
      ><code>{{ block.text }}</code></pre>

      <p v-else class="text-base leading-relaxed text-body">{{ block.text }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { Block } from '@/data/types'

/** Renderiza o corpo de um post a partir dos blocos. */
defineProps<{ blocks: Block[] }>()
</script>
