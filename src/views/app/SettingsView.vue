<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" :crumbs="crumbs" />

    <div class="surface-card rounded-2xl border p-5 md:p-6">
      <Tabs v-model="tab" :tabs="tabs">
        <template #default="{ index }">
          <!-- Perfil -->
          <form v-if="index === 0" class="max-w-lg space-y-4" @submit.prevent="saveProfile">
            <h3 class="font-semibold text-heading">{{ t('settings.profile.title') }}</h3>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
              <input v-model="name" :class="INPUT" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
              <input v-model="email" type="email" :class="INPUT" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.role') }}</label>
              <input :value="auth.user?.role ?? ''" disabled :class="`${INPUT} opacity-60`" />
            </div>
            <button
              type="submit"
              class="h-11 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {{ t('common.save') }}
            </button>
          </form>

          <!-- Publicação -->
          <form v-else-if="index === 1" class="max-w-lg space-y-4" @submit.prevent="savePublication">
            <h3 class="font-semibold text-heading">{{ t('settings.publication.title') }}</h3>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">
                {{ t('settings.publication.name') }}
              </label>
              <input v-model="publication" :class="INPUT" />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">
                  {{ t('settings.publication.cnpj') }}
                </label>
                <input value="12.345.678/0001-90" :class="INPUT" />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">
                  {{ t('settings.publication.phone') }}
                </label>
                <input value="+55 11 4000-1234" :class="INPUT" />
              </div>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">
                {{ t('settings.publication.address') }}
              </label>
              <input value="Rua das Flores, 123 — Centro, São Paulo" :class="INPUT" />
            </div>
            <button
              type="submit"
              class="h-11 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {{ t('common.save') }}
            </button>
          </form>

          <!-- Notificações -->
          <div v-else class="max-w-lg space-y-1">
            <h3 class="mb-4 font-semibold text-heading">{{ t('settings.notifications.title') }}</h3>
            <div
              v-for="key in NOTIF_KEYS"
              :key="key"
              class="flex items-center justify-between border-b border-themed py-4 last:border-0"
            >
              <div class="pr-4">
                <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${key}`) }}</p>
                <p class="text-xs text-muted">{{ t(`settings.notifications.${key}Desc`) }}</p>
              </div>
              <SwitchToggle :model-value="notifs[key]" @update:model-value="toggleNotif(key, $event)" />
            </div>
          </div>
        </template>
      </Tabs>
    </div>

    <p class="mt-4 inline-flex items-center gap-2 text-xs text-muted">
      <IconBase name="info" :size="14" /> {{ t('auth.demoHint') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Crumb } from '@/components/ui/Breadcrumb.vue'

type NotifKey = 'newComment' | 'scheduledPublished' | 'weeklyReport'

const NOTIF_KEYS: NotifKey[] = ['newComment', 'scheduledPublished', 'weeklyReport']

const INPUT = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

const { t } = useI18n()
usePageTitle(() => t('settings.title'))

const auth = useAuthStore()
const ui = useUiStore()

const tab = ref(0)
const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')
const publication = ref(auth.user?.publication ?? 'Diário de Bordo')
const notifs = ref<Record<NotifKey, boolean>>({
  newComment: true,
  scheduledPublished: true,
  weeklyReport: false,
})

const tabs = computed<TabItem[]>(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.publication'), icon: 'file-text' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
])

const crumbs = computed<Crumb[]>(() => [
  { label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' },
  { label: t('settings.title') },
])

function saveProfile() {
  auth.updateProfile({ name: name.value, email: email.value })
  ui.notifySuccess(t('settings.profile.saved'))
}

function savePublication() {
  auth.updateProfile({ publication: publication.value })
  ui.notifySuccess(t('settings.publication.saved'))
}

function toggleNotif(key: NotifKey, value: boolean) {
  notifs.value[key] = value
  ui.notifySuccess(t('settings.saved'))
}
</script>
