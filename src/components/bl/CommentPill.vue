<template>
  <Badge :color="COMMENT_COLOR[status]" dot>{{ t(`commentStatuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { CommentStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ status: CommentStatus }>()

const { t } = useI18n()

const COMMENT_COLOR: Record<CommentStatus, Color> = {
  pendente: 'warning',
  aprovado: 'success',
  recusado: 'gray',
  spam: 'error',
}
</script>
