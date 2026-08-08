import { defineStore } from 'pinia'
import { ref } from 'vue'
import { AUTHORS, CATEGORIES, COMMENTS, MEDIA, POSTS } from '@/data/mock'
import type { Author, Category, Comment, CommentStatus, MediaItem, Post } from '@/data/types'

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)

const seed = () => ({
  posts: POSTS.map((p) => ({
    ...p,
    tags: [...p.tags],
    blocks: p.blocks.map((b) => ({ ...b })),
    seo: { ...p.seo, keywords: [...p.seo.keywords] },
  })),
  categories: CATEGORIES.map((c) => ({ ...c })),
  authors: AUTHORS.map((a) => ({ ...a, links: a.links.map((l) => ({ ...l })) })),
  comments: COMMENTS.map((c) => ({ ...c })),
  media: MEDIA.map((m) => ({ ...m })),
})

export const useBlogStore = defineStore(
  'bl-data',
  () => {
    const initial = seed()

    const posts = ref<Post[]>(initial.posts)
    const categories = ref<Category[]>(initial.categories)
    const authors = ref<Author[]>(initial.authors)
    const comments = ref<Comment[]>(initial.comments)
    const media = ref<MediaItem[]>(initial.media)

    // ---- Posts ----
    function addPost(data: Omit<Post, 'id'>): Post {
      const post: Post = { ...data, id: nextId(posts.value) }
      posts.value = [post, ...posts.value]
      return post
    }
    function updatePost(id: number, patch: Partial<Post>) {
      posts.value = posts.value.map((p) => (p.id === id ? { ...p, ...patch } : p))
    }
    function removePost(id: number) {
      posts.value = posts.value.filter((p) => p.id !== id)
      comments.value = comments.value.filter((c) => c.postId !== id)
    }
    function publishPost(id: number) {
      posts.value = posts.value.map((p) =>
        p.id === id ? { ...p, status: 'publicado' as const, publishedAt: new Date().toISOString() } : p
      )
    }
    function unpublishPost(id: number) {
      posts.value = posts.value.map((p) => (p.id === id ? { ...p, status: 'rascunho' as const } : p))
    }
    function toggleFeatured(id: number) {
      posts.value = posts.value.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p))
    }
    function registerView(id: number) {
      posts.value = posts.value.map((p) => (p.id === id ? { ...p, views: p.views + 1 } : p))
    }

    // ---- Categorias ----
    function addCategory(data: Omit<Category, 'id'>): Category {
      const row: Category = { ...data, id: nextId(categories.value) }
      categories.value = [...categories.value, row]
      return row
    }
    function updateCategory(id: number, patch: Partial<Category>) {
      categories.value = categories.value.map((c) => (c.id === id ? { ...c, ...patch } : c))
    }
    function removeCategory(id: number) {
      categories.value = categories.value.filter((c) => c.id !== id)
    }

    // ---- Autores ----
    function addAuthor(data: Omit<Author, 'id'>): Author {
      const row: Author = { ...data, id: nextId(authors.value) }
      authors.value = [...authors.value, row]
      return row
    }
    function updateAuthor(id: number, patch: Partial<Author>) {
      authors.value = authors.value.map((a) => (a.id === id ? { ...a, ...patch } : a))
    }
    function removeAuthor(id: number) {
      authors.value = authors.value.filter((a) => a.id !== id)
    }

    // ---- Comentários ----
    function addComment(
      data: Omit<Comment, 'id' | 'createdAt' | 'status'> & { status?: CommentStatus }
    ): Comment {
      const row: Comment = {
        ...data,
        status: data.status ?? 'pendente',
        id: nextId(comments.value),
        createdAt: new Date().toISOString(),
      }
      comments.value = [row, ...comments.value]
      return row
    }
    function setCommentStatus(id: number, status: CommentStatus) {
      comments.value = comments.value.map((c) => (c.id === id ? { ...c, status } : c))
    }
    function removeComment(id: number) {
      comments.value = comments.value.filter((c) => c.id !== id && c.parentId !== id)
    }

    // ---- Mídia ----
    function addMedia(data: Omit<MediaItem, 'id' | 'uploadedAt'>): MediaItem {
      const row: MediaItem = { ...data, id: nextId(media.value), uploadedAt: new Date().toISOString() }
      media.value = [row, ...media.value]
      return row
    }
    function removeMedia(id: number) {
      media.value = media.value.filter((m) => m.id !== id)
    }

    function reset() {
      const fresh = seed()
      posts.value = fresh.posts
      categories.value = fresh.categories
      authors.value = fresh.authors
      comments.value = fresh.comments
      media.value = fresh.media
    }

    return {
      posts,
      categories,
      authors,
      comments,
      media,
      addPost,
      updatePost,
      removePost,
      publishPost,
      unpublishPost,
      toggleFeatured,
      registerView,
      addCategory,
      updateCategory,
      removeCategory,
      addAuthor,
      updateAuthor,
      removeAuthor,
      addComment,
      setCommentStatus,
      removeComment,
      addMedia,
      removeMedia,
      reset,
    }
  },
  {
    persist: {
      key: 'bl-data',
      pick: ['posts', 'categories', 'authors', 'comments', 'media'],
    },
  }
)
