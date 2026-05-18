import { createRouter, createWebHashHistory } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'

const routes = [
  {
    path: '/',
    component: MainLayout,
    redirect: { name: 'discover-recommend' },
    children: [
      {
        path: 'discover',
        component: () =>
          import(/* webpackChunkName: "discover" */ '@/views/discover/DiscoverFrame.vue'),
        redirect: { name: 'discover-recommend' },
        children: [
          {
            path: 'recommend',
            name: 'discover-recommend',
            component: () =>
              import(
                /* webpackChunkName: "discover" */ '@/views/discover/RecommendView.vue'
              )
          },
          {
            path: 'toplist',
            name: 'discover-toplist',
            component: () =>
              import(
                /* webpackChunkName: "discover" */ '@/views/discover/ToplistView.vue'
              )
          },
          {
            path: 'playlists',
            name: 'discover-playlists',
            component: () =>
              import(
                /* webpackChunkName: "discover" */ '@/views/discover/PlaylistPlazaView.vue'
              )
          }
        ]
      },
      {
        path: 'playlist/:id',
        name: 'playlist',
        component: () =>
          import(/* webpackChunkName: "playlist" */ '@/views/playlist/PlaylistDetailView.vue')
      },
      {
        path: 'search',
        name: 'search',
        component: () =>
          import(/* webpackChunkName: "search" */ '@/views/search/SearchView.vue')
      },
      {
        path: 'mine',
        name: 'mine',
        component: () => import(/* webpackChunkName: "mine" */ '@/views/mine/MineView.vue')
      },
      {
        path: 'liked',
        name: 'liked-songs',
        component: () =>
          import(/* webpackChunkName: "mine" */ '@/views/mine/LikedSongsView.vue')
      },
      {
        path: 'login',
        name: 'login',
        component: () => import(/* webpackChunkName: "auth" */ '@/views/auth/LoginView.vue')
      },
      {
        path: 'lyric',
        name: 'lyric',
        component: () =>
            import('@/views/playlist/LyricView.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
