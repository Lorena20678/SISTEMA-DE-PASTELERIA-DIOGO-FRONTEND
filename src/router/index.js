import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import CatalogView from '../views/CatalogView.vue'
import CustomCakeView from '../views/CustomCakeView.vue'
import PromotionsView from '../views/PromotionsView.vue'
import AboutView from '../views/AboutView.vue'
import CartView from '../views/CartView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import CheckoutView from '../views/CheckoutView.vue'
import ProfileView from '../views/ProfileView.vue'
import TerminosView from '../views/TerminosView.vue'
import PrivacidadView from '../views/PrivacidadView.vue'
import LibroReclamacionesView from '../views/LibroReclamacionesView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/catalogo', name: 'catalog', component: CatalogView },
    { path: '/disena-tu-torta', name: 'custom-cake', component: CustomCakeView },
    { path: '/promociones', name: 'promotions', component: PromotionsView },
    { path: '/nosotros', name: 'about', component: AboutView },
    { path: '/carrito', name: 'cart', component: CartView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/register', name: 'register', component: RegisterView },
    {
      path: '/checkout',
      name: 'checkout',
      component: CheckoutView,
      meta: { requiresAuth: true }
    },
    {
      path: '/perfil',
      name: 'profile',
      component: ProfileView,
      meta: { requiresAuth: true }
    },
    { path: '/terminos', name: 'terminos', component: TerminosView },
    { path: '/privacidad', name: 'privacidad', component: PrivacidadView },
    { path: '/libro-reclamaciones', name: 'libro-reclamaciones', component: LibroReclamacionesView }
  ]
})

function tieneSesionActiva() {
  try {
    return Boolean(
      localStorage.getItem('diogo_token') ||
      localStorage.getItem('token') ||
      localStorage.getItem('auth_token')
    )
  } catch {
    return false
  }
}

router.beforeEach((to, from, next) => {
  const requiereAutenticacion = to.matched.some((record) => record.meta.requiresAuth)

  if (requiereAutenticacion && !tieneSesionActiva()) {
    next({ name: 'login', query: { redirect: to.fullPath } })
    return
  }

  next()
})

export default router