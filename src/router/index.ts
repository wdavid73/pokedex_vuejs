import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/onboarding',
      name: 'Onboarding',
      component: () => import('@/views/OnboardingView.vue'),
    },
    {
      path: '/',
      name: 'Pokedex',
      component: () => import('@/views/PokedexView.vue'),
    },
    {
      path: '/pokemon/:name',
      name: 'PokemonDetail',
      component: () => import('@/views/PokemonDetailView.vue'),
      props: true,
    },
    {
      path: '/favorites',
      name: 'Favorites',
      component: () => import('@/views/FavoritesView.vue'),
    },
    {
      path: '/regions',
      name: 'Regions',
      component: () => import('@/views/RegionsView.vue'),
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('@/views/ProfileView.vue'),
    },
  ],
})

export default router
