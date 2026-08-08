<template>
  <section
    :class="`rounded-2xl border border-themed ${
      compact ? 'surface-card p-5' : 'bg-brand-500 px-6 py-10 text-center sm:px-12'
    }`"
  >
    <h2 :class="compact ? 'text-base font-bold text-heading' : 'font-bold text-white text-title-sm'">
      {{ t('newsletter.title') }}
    </h2>
    <p :class="`mt-2 text-sm ${compact ? 'text-muted' : 'mx-auto max-w-lg text-brand-100'}`">
      {{ t('newsletter.subtitle', { count: NEWSLETTER_COUNT, formatted: formatNumber(NEWSLETTER_COUNT, locale) }) }}
    </p>
    <form
      :class="`mt-5 flex gap-2 ${compact ? 'flex-col' : 'mx-auto max-w-md flex-col sm:flex-row'}`"
      @submit.prevent="submit"
    >
      <input
        v-model="email"
        type="email"
        required
        :placeholder="t('newsletter.placeholder')"
        :class="`h-11 flex-1 rounded-lg border px-3.5 text-sm focus-ring ${
          compact
            ? 'border-themed bg-transparent text-body'
            : 'border-transparent bg-white text-gray-900 placeholder:text-gray-400'
        }`"
      />
      <button
        type="submit"
        :class="`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition ${
          compact ? 'bg-brand-500 text-white hover:bg-brand-600' : 'bg-brand-700 text-white hover:bg-brand-800'
        }`"
      >
        {{ t('newsletter.cta') }}
        <IconBase name="mail" :size="16" />
      </button>
    </form>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { useUiStore } from '@/stores/ui'
import { NEWSLETTER_COUNT } from '@/data/mock'
import { formatNumber } from '@/lib/format'

withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })

const { t, locale } = useI18n()
const ui = useUiStore()
const email = ref('')

function submit() {
  if (!/.+@.+\..+/.test(email.value)) return
  ui.notifySuccess(t('newsletter.success'))
  email.value = ''
}
</script>
