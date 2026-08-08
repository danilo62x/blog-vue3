import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Block, Post, PostStatus } from '@/data/types'

export interface EditorDraft {
  id: number | null
  title: string
  slug: string
  excerpt: string
  blocks: Block[]
  cover: string
  categoryId: number
  authorId: number
  tags: string[]
  status: PostStatus
  publishedAt: string
  featured: boolean
  seoTitle: string
  seoDescription: string
  seoKeywords: string[]
}

const EMPTY = (): EditorDraft => ({
  id: null,
  title: '',
  slug: '',
  excerpt: '',
  blocks: [{ type: 'paragraph', text: '' }],
  cover: '',
  categoryId: 1,
  authorId: 1,
  tags: [],
  status: 'rascunho',
  publishedAt: new Date().toISOString(),
  featured: false,
  seoTitle: '',
  seoDescription: '',
  seoKeywords: [],
})

export const useEditorStore = defineStore(
  'bl-editor',
  () => {
    const draft = ref<EditorDraft>(EMPTY())
    const dirty = ref(false)

    function loadFrom(post: Post) {
      draft.value = {
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        blocks: post.blocks.map((b) => ({ ...b })),
        cover: post.cover,
        categoryId: post.categoryId,
        authorId: post.authorId,
        tags: [...post.tags],
        status: post.status,
        publishedAt: post.publishedAt,
        featured: post.featured,
        seoTitle: post.seo.title,
        seoDescription: post.seo.description,
        seoKeywords: [...post.seo.keywords],
      }
      dirty.value = false
    }

    function startNew() {
      draft.value = { ...EMPTY(), blocks: [{ type: 'paragraph', text: '' }] }
      dirty.value = false
    }

    function patch(value: Partial<EditorDraft>) {
      draft.value = { ...draft.value, ...value }
      dirty.value = true
    }

    function setBlock(index: number, block: Block) {
      const blocks = draft.value.blocks.map((b, i) => (i === index ? block : b))
      draft.value = { ...draft.value, blocks }
      dirty.value = true
    }

    function addBlock(block: Block, at?: number) {
      const blocks = [...draft.value.blocks]
      blocks.splice(at ?? blocks.length, 0, block)
      draft.value = { ...draft.value, blocks }
      dirty.value = true
    }

    function removeBlock(index: number) {
      const blocks = draft.value.blocks.filter((_, i) => i !== index)
      draft.value = {
        ...draft.value,
        blocks: blocks.length ? blocks : [{ type: 'paragraph', text: '' }],
      }
      dirty.value = true
    }

    function moveBlock(index: number, direction: -1 | 1) {
      const blocks = [...draft.value.blocks]
      const target = index + direction
      if (target < 0 || target >= blocks.length) return
      ;[blocks[index], blocks[target]] = [blocks[target], blocks[index]]
      draft.value = { ...draft.value, blocks }
      dirty.value = true
    }

    function markClean() {
      dirty.value = false
    }

    function reset() {
      draft.value = EMPTY()
      dirty.value = false
    }

    return {
      draft,
      dirty,
      loadFrom,
      startNew,
      patch,
      setBlock,
      addBlock,
      removeBlock,
      moveBlock,
      markClean,
      reset,
    }
  },
  {
    persist: {
      key: 'bl-editor',
      pick: ['draft', 'dirty'],
    },
  }
)
