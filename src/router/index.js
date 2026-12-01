import { createRouter, createWebHistory } from 'vue-router'

// Importación de Vistas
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
      meta: { requiresAuth: true } // 👈 Ruta protegida
    },
    { 
      path: '/perfil', 
      name: 'profile', 
      component: ProfileView,
      meta: { requiresAuth: true } // 👈 Ruta protegida
    },
    { path: '/terminos', name: 'terminos', component: TerminosView },
    { path: '/privacidad', name: 'privacidad', component: PrivacidadView },
    { path: '/libro-reclamaciones', name: 'libro-reclamaciones', component: LibroReclamacionesView }
  ]
})

// Navigation Guard global para proteger rutas
router.beforeEach((to, from, next) => {
  // Verificamos si la ruta requiere autenticación
  const requiereAutenticacion = to.matched.some(record => record.meta.requiresAuth)
  
  // Puedes cambiar esto según cómo guardes tu sesión (ej. localStorage.getItem('token') o authStore)
  const tokenUsuario = localStorage.getItem('diogo_token') || localStorage.getItem('user')

  if (requiereAutenticacion && !tokenUsuario) {
    // Si no está logueado, lo mandamos al login y guardamos a dónde quería ir
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router