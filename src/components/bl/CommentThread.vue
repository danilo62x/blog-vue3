<template>
  <section>
    <h2 class="text-lg font-bold text-heading">{{ t('comments.title', { count: total }) }}</h2>

    <ul class="mt-6 space-y-6">
      <li v-for="item in thread" :key="item.comment.id">
        <article class="flex gap-3">
          <img
            :src="item.comment.avatar"
            alt=""
            loading="lazy"
            class="h-10 w-10 shrink-0 rounded-full object-cover"
          />
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-baseline gap-x-2">
              <p class="text-sm font-semibold text-heading">{{ item.comment.author }}</p>
              <p class="text-xs text-muted">{{ formatDateTime(item.comment.createdAt, locale) }}</p>
            </div>
            <p class="mt-1.5 text-sm leading-relaxed text-body">{{ item.comment.body }}</p>
            <button
              type="button"
              class="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-400"
              @click="replyTo = replyTo === item.comment.id ? null : item.comment.id"
            >
              <IconBase name="message-circle" :size="13" />
              {{ replyTo === item.comment.id ? t('comments.cancelReply') : t('comments.reply') }}
            </button>
          </div>
        </article>

        <ul v-if="item.replies.length > 0" class="mt-4 space-y-4 border-l border-themed pl-6 sm:ml-5">
          <li v-for="reply in item.replies" :key="reply.id" class="flex gap-3">
            <img :src="reply.avatar" alt="" loading="lazy" class="h-8 w-8 shrink-0 rounded-full object-cover" />
            <div class="min-w-0">
              <div class="flex flex-wrap items-baseline gap-x-2">
                <p class="text-sm font-semibold text-heading">{{ reply.author }}</p>
                <p class="text-xs text-muted">{{ formatDateTime(reply.createdAt, locale) }}</p>
              </div>
              <p class="mt-1 text-sm leading-relaxed text-body">{{ reply.body }}</p>
            </div>
          </li>
        </ul>
      </li>

      <li v-if="thread.length === 0" class="text-sm text-muted">{{ t('comments.empty') }}</li>
    </ul>

    <form class="mt-8 rounded-2xl border border-themed surface-card p-5 md:p-6" @submit.prevent="submit">
      <h3 class="text-base font-semibold text-heading">
        {{ replyTo ? t('comments.replyingTo') : t('comments.leaveOne') }}
      </h3>
      <div class="mt-4 grid gap-4 sm:grid-cols-2">
        <input v-model="name" required :placeholder="t('comments.name')" :class="INPUT" />
        <input v-model="email" required type="email" :placeholder="t('comments.email')" :class="INPUT" />
      </div>
      <textarea
        v-model="body"
        required
        :rows="4"
        :placeholder="t('comments.placeholder')"
        class="focus-ring mt-4 w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
      />
      <p class="mt-2 text-xs text-muted">{{ t('comments.moderationNote') }}</p>
      <button
        type="submit"
        class="mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        {{ t('comments.send') }}
        <IconBase name="arrow-right" :size="16" />
      </button>
    </form>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { formatDateTime } from '@/lib/format'
import { useBlogStore } from '@/stores/blog'
import { useUiStore } from '@/stores/ui'
import { threadOfPost } from '@/data/query'
import { blogImage } from '@/data/mock'

const props = defineProps<{ postId: number }>()

const { t, locale } = useI18n()
const blog = useBlogStore()
const ui = useUiStore()

const name = ref('')
const email = ref('')
const body = ref('')
const replyTo = ref<number | null>(null)

const INPUT = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

const thread = computed(() => threadOfPost(blog.comments, props.postId))
const total = computed(() => thread.value.reduce((sum, item) => sum + 1 + item.replies.length, 0))

function submit() {
  if (!name.value.trim() || !/.+@.+\..+/.test(email.value) || body.value.trim().length < 3) return
  blog.addComment({
    postId: props.postId,
    author: name.value.trim(),
    email: email.value.trim(),
    avatar: blogImage(`comment-${name.value}`, 120, 120),
    body: body.value.trim(),
    parentId: replyTo.value,
  })
  name.value = ''
  email.value = ''
  body.value = ''
  replyTo.value = null
  ui.notifySuccess(t('comments.submitted'))
}
</script>
