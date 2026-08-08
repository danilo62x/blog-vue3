import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Public site (navbar + footer)
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/post/:slug',
      name: 'post',
      component: () => import('@/views/public/PostView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/categoria/:slug',
      name: 'category',
      component: () => import('@/views/public/CategoryView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/autor/:slug',
      name: 'author',
      component: () => import('@/views/public/AuthorView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/busca',
      name: 'search',
      component: () => import('@/views/public/SearchView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/arquivo',
      name: 'archive',
      component: () => import('@/views/public/ArchiveView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Auth (blank layout)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // CMS (guarded, sidebar layout)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/posts',
      name: 'posts',
      component: () => import('@/views/app/PostsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/posts/:id',
      name: 'post-editor',
      component: () => import('@/views/app/PostEditorView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/categorias',
      name: 'categories',
      component: () => import('@/views/app/CategoriesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/comentarios',
      name: 'comments',
      component: () => import('@/views/app/CommentsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/midia',
      name: 'media',
      component: () => import('@/views/app/MediaView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/autores',
      name: 'authors',
      component: () => import('@/views/app/AuthorsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    // 404 (blank layout)
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
