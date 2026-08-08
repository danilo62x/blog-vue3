// ===== Blog & CMS editorial — domínio =====

export type BlockType = 'paragraph' | 'heading' | 'quote' | 'list' | 'image' | 'code'

export interface Block {
  type: BlockType
  /** Texto do parágrafo, título, citação ou código. */
  text?: string
  /** Itens da lista. */
  items?: string[]
  /** URL da imagem. */
  src?: string
  /** Legenda da imagem ou autoria da citação. */
  caption?: string
  /** Linguagem do bloco de código. */
  lang?: string
}

export type PostStatus = 'rascunho' | 'agendado' | 'publicado'

export interface Seo {
  title: string
  description: string
  keywords: string[]
}

export interface Post {
  id: number
  slug: string
  title: string
  excerpt: string
  blocks: Block[]
  cover: string
  categoryId: number
  authorId: number
  tags: string[]
  status: PostStatus
  /** ISO. Para agendados, é a data futura de publicação. */
  publishedAt: string
  readingMinutes: number
  views: number
  featured: boolean
  seo: Seo
}

export interface Category {
  id: number
  slug: string
  name: string
  description: string
  /** Uma das cores do Badge: brand, success, warning, error, gray. */
  color: 'brand' | 'success' | 'warning' | 'error' | 'gray'
}

export interface Author {
  id: number
  slug: string
  name: string
  role: string
  bio: string
  avatar: string
  links: { label: string; url: string }[]
}

export type CommentStatus = 'pendente' | 'aprovado' | 'recusado' | 'spam'

export interface Comment {
  id: number
  postId: number
  author: string
  email: string
  avatar: string
  body: string
  createdAt: string
  status: CommentStatus
  parentId: number | null
}

export type MediaKind = 'image' | 'video' | 'file'

export interface MediaItem {
  id: number
  name: string
  url: string
  kind: MediaKind
  width: number
  height: number
  sizeKb: number
  uploadedAt: string
}

export interface SeriesPoint {
  label: string
  value: number
}

export interface TagCount {
  tag: string
  count: number
}

export interface ArchiveGroup {
  /** AAAA-MM */
  month: string
  posts: Post[]
}
