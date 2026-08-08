<template>
  <Badge :color="POST_COLOR[status]" dot>{{ t(`postStatuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { PostStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ status: PostStatus }>()

const { t } = useI18n()

const POST_COLOR: Record<PostStatus, Color> = {
  rascunho: 'gray',
  agendado: 'warning',
  publicado: 'success',
}
</script>
