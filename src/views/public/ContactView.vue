<template>
  <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
    <header class="max-w-2xl">
      <p class="text-sm font-semibold uppercase tracking-wider text-brand-500">{{ t('contact.eyebrow') }}</p>
      <h1 class="mt-2 font-bold text-heading text-title-sm sm:text-title-md">{{ t('contact.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('contact.subtitle') }}</p>
    </header>

    <div class="mt-10 grid gap-8 lg:grid-cols-5">
      <div class="lg:col-span-3">
        <div class="rounded-2xl border border-themed surface-card p-6 shadow-theme-sm md:p-8">
          <Form
            :validation-schema="schema"
            :initial-values="INITIAL"
            class="space-y-5"
            @submit="handleSubmit"
          >
            <div class="grid gap-5 sm:grid-cols-2">
              <FormField name="name" :label="t('contact.form.name')" placeholder="Ana Martins" />
              <FormField name="email" type="email" :label="t('contact.form.email')" placeholder="ana@exemplo.com" />
            </div>
            <FormField name="subject" as="select" :label="t('contact.form.subject')">
              <option value="">{{ t('contact.form.subjectPlaceholder') }}</option>
              <option v-for="s in SUBJECTS" :key="s" :value="s">{{ t(`contact.subjects.${s}`) }}</option>
            </FormField>
            <FormField
              name="message"
              as="textarea"
              :rows="6"
              :label="t('contact.form.message')"
              :placeholder="t('contact.form.messagePlaceholder')"
            />
            <button
              type="submit"
              class="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
            >
              {{ t('contact.form.submit') }}
              <IconBase name="arrow-right" :size="18" />
            </button>
          </Form>
        </div>
      </div>

      <aside class="space-y-4 lg:col-span-2">
        <div v-for="c in CHANNELS" :key="c.labelKey" class="flex gap-4 rounded-2xl border border-themed surface-card p-5">
          <span
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"
          >
            <IconBase :name="c.icon" :size="20" />
          </span>
          <div class="min-w-0">
            <p class="text-xs uppercase tracking-wider text-muted">{{ t(c.labelKey) }}</p>
            <p class="mt-1 break-words text-sm font-medium text-heading">{{ c.value }}</p>
          </div>
        </div>

        <div class="rounded-2xl border border-themed surface-card p-5">
          <h2 class="text-sm font-semibold text-heading">{{ t('contact.correctionsTitle') }}</h2>
          <p class="mt-2 text-sm text-muted">{{ t('contact.correctionsDesc') }}</p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'

const CHANNELS = [
  { icon: 'mail', labelKey: 'contact.channels.newsroom', value: 'redacao@diariodebordo.com' },
  { icon: 'mail', labelKey: 'contact.channels.press', value: 'imprensa@diariodebordo.com' },
  { icon: 'briefcase', labelKey: 'contact.channels.ads', value: 'parcerias@diariodebordo.com' },
  { icon: 'clock', labelKey: 'contact.channels.hours', value: 'Seg a sex, 9h às 18h' },
]

const SUBJECTS = ['pauta', 'correcao', 'parceria', 'outro'] as const

const INITIAL = { name: '', email: '', subject: '', message: '' }

const { t } = useI18n()
usePageTitle(() => t('nav.contact'))
const ui = useUiStore()

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      name: yup.string().required(t('validation.required')),
      email: yup.string().email(t('validation.email')).required(t('validation.required')),
      subject: yup.string().required(t('validation.required')),
      message: yup.string().min(10, t('validation.min', { count: 10 })).required(t('validation.required')),
    })
  )
)

function handleSubmit(_values: Record<string, unknown>, { resetForm }: { resetForm: () => void }) {
  ui.notifySuccess(t('contact.success'))
  resetForm()
}
</script>
