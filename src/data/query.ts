import type {
  ArchiveGroup,
  Author,
  Category,
  Comment,
  CommentStatus,
  Post,
  PostStatus,
  TagCount,
} from './types'

// ---- Lookups ------------------------------------------------------------

export function postById(list: Post[], id: number): Post | undefined {
  return list.find((p) => p.id === id)
}
export function postBySlug(list: Post[], slug: string): Post | undefined {
  return list.find((p) => p.slug === slug)
}
export function categoryById(list: Category[], id: number): Category | undefined {
  return list.find((c) => c.id === id)
}
export function categoryBySlug(list: Category[], slug: string): Category | undefined {
  return list.find((c) => c.slug === slug)
}
export function authorById(list: Author[], id: number): Author | undefined {
  return list.find((a) => a.id === id)
}
export function authorBySlug(list: Author[], slug: string): Author | undefined {
  return list.find((a) => a.slug === slug)
}

// ---- Publicação ---------------------------------------------------------

/** Publicado e com data já passada — o que o leitor pode ver. */
export function isLive(post: Post): boolean {
  return post.status === 'publicado' && new Date(post.publishedAt) <= new Date()
}

export function livePosts(list: Post[]): Post[] {
  return sortByDate(list.filter(isLive))
}

export function sortByDate(list: Post[]): Post[] {
  return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

export function featuredPost(list: Post[]): Post | undefined {
  const live = livePosts(list)
  return live.find((p) => p.featured) ?? live[0]
}

export function mostRead(list: Post[], limit = 5): Post[] {
  return [...livePosts(list)].sort((a, b) => b.views - a.views).slice(0, limit)
}

/** Mesma categoria primeiro, depois tags em comum. */
export function relatedPosts(list: Post[], current: Post, limit = 3): Post[] {
  const others = livePosts(list).filter((p) => p.id !== current.id)
  const score = (p: Post) => {
    let s = p.categoryId === current.categoryId ? 3 : 0
    s += p.tags.filter((tag) => current.tags.includes(tag)).length
    return s
  }
  return [...others].sort((a, b) => score(b) - score(a)).slice(0, limit)
}

// ---- Busca e filtros ----------------------------------------------------

export interface PostFilters {
  search?: string
  categoryId?: number | 'all'
  authorId?: number | 'all'
  status?: PostStatus | 'all'
  tag?: string
  onlyLive?: boolean
}

export function filterPosts(list: Post[], f: PostFilters = {}): Post[] {
  const term = (f.search ?? '').trim().toLowerCase()
  return list.filter((p) => {
    if (f.onlyLive && !isLive(p)) return false
    if (f.status && f.status !== 'all' && p.status !== f.status) return false
    if (f.categoryId && f.categoryId !== 'all' && p.categoryId !== f.categoryId) return false
    if (f.authorId && f.authorId !== 'all' && p.authorId !== f.authorId) return false
    if (f.tag && !p.tags.includes(f.tag)) return false
    if (!term) return true
    return (
      p.title.toLowerCase().includes(term) ||
      p.excerpt.toLowerCase().includes(term) ||
      p.tags.some((tag) => tag.toLowerCase().includes(term)) ||
      p.blocks.some((b) => (b.text ?? '').toLowerCase().includes(term))
    )
  })
}

/** Primeiro trecho do post que contém o termo, para o resultado de busca. */
export function searchSnippet(post: Post, term: string, radius = 90): string {
  const needle = term.trim().toLowerCase()
  if (!needle) return post.excerpt
  const haystack = post.blocks.map((b) => b.text ?? '').join(' ')
  const at = haystack.toLowerCase().indexOf(needle)
  if (at === -1) return post.excerpt
  const start = Math.max(0, at - radius)
  const end = Math.min(haystack.length, at + needle.length + radius)
  return `${start > 0 ? '…' : ''}${haystack.slice(start, end).trim()}${end < haystack.length ? '…' : ''}`
}

// ---- Tags e arquivo -----------------------------------------------------

export function tagCounts(list: Post[]): TagCount[] {
  const counts = new Map<string, number>()
  for (const p of livePosts(list)) {
    for (const tag of p.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function archiveGroups(list: Post[]): ArchiveGroup[] {
  const groups = new Map<string, Post[]>()
  for (const p of livePosts(list)) {
    const month = p.publishedAt.slice(0, 7)
    groups.set(month, [...(groups.get(month) ?? []), p])
  }
  return [...groups.entries()]
    .map(([month, posts]) => ({ month, posts }))
    .sort((a, b) => b.month.localeCompare(a.month))
}

export function postsOfCategory(list: Post[], categoryId: number): Post[] {
  return livePosts(list).filter((p) => p.categoryId === categoryId)
}

export function postsOfAuthor(list: Post[], authorId: number): Post[] {
  return livePosts(list).filter((p) => p.authorId === authorId)
}

export function countByCategory(list: Post[], categoryId: number): number {
  return postsOfCategory(list, categoryId).length
}

// ---- Comentários --------------------------------------------------------

export function commentsOfPost(list: Comment[], postId: number, onlyApproved = true): Comment[] {
  return list
    .filter((c) => c.postId === postId && (!onlyApproved || c.status === 'aprovado'))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

/** Comentários de primeiro nível com as respostas aninhadas. */
export function threadOfPost(list: Comment[], postId: number): { comment: Comment; replies: Comment[] }[] {
  const rows = commentsOfPost(list, postId)
  return rows
    .filter((c) => c.parentId === null)
    .map((comment) => ({
      comment,
      replies: rows.filter((r) => r.parentId === comment.id),
    }))
}

export function commentsByStatus(list: Comment[], status: CommentStatus | 'all'): Comment[] {
  const rows = status === 'all' ? list : list.filter((c) => c.status === status)
  return [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function pendingCount(list: Comment[]): number {
  return list.filter((c) => c.status === 'pendente').length
}

// ---- Métricas do painel -------------------------------------------------

export function totalViews(list: Post[]): number {
  return list.reduce((sum, p) => sum + p.views, 0)
}

export function postsThisMonth(list: Post[]): number {
  const now = new Date()
  return list.filter((p) => {
    if (!isLive(p)) return false
    const d = new Date(p.publishedAt)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length
}

export function draftCount(list: Post[]): number {
  return list.filter((p) => p.status === 'rascunho').length
}

export function scheduledPosts(list: Post[]): Post[] {
  return list
    .filter((p) => p.status === 'agendado')
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt))
}

/** Estimativa de tempo de leitura a partir do corpo (200 palavras por minuto). */
export function estimateReadingMinutes(post: Pick<Post, 'blocks'>): number {
  const words = post.blocks
    .map((b) => `${b.text ?? ''} ${(b.items ?? []).join(' ')}`)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

// ---- Paginação ----------------------------------------------------------

export function paginate<T>(list: T[], page: number, perPage: number): T[] {
  const start = (page - 1) * perPage
  return list.slice(start, start + perPage)
}

export function pageCount(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage))
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
