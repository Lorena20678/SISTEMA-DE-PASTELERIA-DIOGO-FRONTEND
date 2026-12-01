<script setup>
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'

const cartStore = useCartStore()
const router = useRouter()

// Dentro del <script setup> de CartView.vue

const procederAComprar = () => {
  const token = localStorage.getItem('auth_token')

  if (token) {
    // Si ya tiene sesión activa, va directo al Checkout
    router.push('/checkout')
  } else {
    // Si no ha iniciado sesión, guardamos el destino y lo enviamos a registrarse
    localStorage.setItem('redirect_after_login', '/checkout')
    router.push('/register')
  }
}

// Controladores para incrementar / decrementar cantidad
const aumentarCantidad = (item) => {
  if (cartStore.addToCart) {
    cartStore.addToCart(item, 1)
  } else if (item.cantidad !== undefined) {
    item.cantidad++
  }
}

const disminuirCantidad = (item) => {
  if (item.cantidad > 1) {
    item.cantidad--
  } else {
    cartStore.removeFromCart(item.id)
  }
}
</script>

<template>
  <section class="py-5 bg-diogo-light min-vh-100">
    <div class="container">
      <h2 class="fw-bold text-dark-diogo mb-4">Tu Carrito de Compras</h2>

      <div v-if="cartStore.items && cartStore.items.length > 0" class="row g-4">
        <!-- TABLA DE PRODUCTOS -->
        <div class="col-lg-8">
          <div class="card border-0 shadow-sm rounded-4 p-3">
            <div class="table-responsive">
              <table class="table align-middle">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Precio</th>
                    <th class="text-center">Cantidad</th>
                    <th>Subtotal</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in cartStore.items" :key="item.id">
                    <td><strong>{{ item.nombre }}</strong></td>
                    <td>S/ {{ Number(item.precioActual || item.precio).toFixed(2) }}</td>
                    
                    <!-- SELECTOR DE CANTIDAD (+ / -) -->
                    <td class="text-center">
                      <div class="d-inline-flex align-items-center border rounded-3 bg-light">
                        <button 
                          @click="disminuirCantidad(item)" 
                          class="btn btn-sm btn-link text-decoration-none text-dark fw-bold px-2 py-0"
                          title="Disminuir"
                        >
                          -
                        </button>
                        <span class="px-2 fw-bold text-dark-diogo small">{{ item.cantidad }}</span>
                        <button 
                          @click="aumentarCantidad(item)" 
                          class="btn btn-sm btn-link text-decoration-none text-dark fw-bold px-2 py-0"
                          title="Aumentar"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    <td class="fw-bold">S/ {{ (Number(item.precioActual || item.precio) * item.cantidad).toFixed(2) }}</td>
                    <td>
                      <button @click="cartStore.removeFromCart(item.id)" class="btn btn-sm btn-outline-danger">Eliminar</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- RESUMEN DE ORDEN -->
        <div class="col-lg-4">
          <div class="card border-0 shadow-sm rounded-4 p-4">
            <h5 class="fw-bold mb-3">Resumen de Orden</h5>
            <div class="d-flex justify-content-between mb-2">
              <span>Subtotal:</span>
              <span>S/ {{ Number(cartStore.subtotalPrice || 0).toFixed(2) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-2">
              <span>Delivery:</span>
              <span>S/ {{ Number(cartStore.deliveryFee || 0).toFixed(2) }}</span>
            </div>
            <hr>
            <div class="d-flex justify-content-between fw-bold fs-5 mb-4 text-dark-diogo">
              <span>Total:</span>
              <span class="text-orange">S/ {{ Number(cartStore.totalPrice || 0).toFixed(2) }}</span>
            </div>

            <div class="d-grid gap-3">
              <!-- Botón Proceder a Comprar con fondo marrón oscuro corporativo -->
              <button @click="procederAComprar" class="btn btn-proceder btn-lg w-100 fw-bold rounded-3 shadow-sm">
                Proceder a Comprar
              </button>

              <!-- Botón Seguir Comprando -->
              <router-link to="/catalogo" class="btn btn-outline-orange btn-lg w-100 fw-bold rounded-3 text-decoration-none text-center shadow-sm">
                Seguir Comprando
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- CARRITO VACÍO -->
      <div v-else class="text-center py-5 card border-0 shadow-sm rounded-4">
        <div class="fs-1 mb-2">🛒</div>
        <p class="text-muted fs-5">No has agregado productos al carrito todavía.</p>
        <div>
          <router-link to="/catalogo" class="btn btn-orange px-4 py-2 fw-semibold rounded-3 text-decoration-none">
            Ver Catálogo
          </router-link>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bg-diogo-light { background-color: #FBF7F0; }
.text-dark-diogo { color: #2D1500; }
.text-orange { color: #E56A00; }
.btn-orange { background-color: #E56A00; color: white; border: none; }
.btn-orange:hover { background-color: #c95c00; color: white; }

/* Estilo para el botón Proceder a Comprar con fondo marrón oscuro corporativo */
.btn-proceder {
  background-color: #362016;
  border: 2px solid #362016;
  color: #FFFFFF;
  transition: all 0.3s ease;
}
.btn-proceder:hover {
  background-color: #271710;
  border-color: #271710;
  color: #FFFFFF;
}

.btn-outline-orange {
  color: #E56A00;
  border: 2px solid #E56A00;
  background-color: transparent;
  transition: all 0.3s ease;
}
.btn-outline-orange:hover {
  background-color: #E56A00;
  color: white;
}
</style>