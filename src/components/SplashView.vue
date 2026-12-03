<script setup>
import { onMounted, onUnmounted } from 'vue'

const emit = defineEmits(['terminado'])

let timerId = null

onMounted(() => {
  timerId = setTimeout(() => {
    emit('terminado')
  }, 2500)
})

onUnmounted(() => {
  if (timerId) {
    clearTimeout(timerId)
  }
})
</script>

<template>
  <div class="splash-container d-flex flex-column align-items-center justify-content-center position-relative">
    <!-- Contenido central de bienvenida -->
    <div class="content-wrapper text-center animate-pop">
      <!-- GIF del conejito alargado y prominente -->
      <div class="video-mascota-container mb-2 mx-auto cake-bounce">
        <img
          src="/videos/pastelito.gif"
          alt="Conejito Diogo"
          class="w-100 h-100 object-fit-contain"
        />
      </div>

      <!-- Eslogan estilizado en tamaño proporcional -->
      <div class="text-block mb-3">
        <h2 class="fw-bold text-white-sub mb-1">El dulce sabor de</h2>
        <h1 class="fw-black text-naranja tracking-wide">tus momentos especiales</h1>
      </div>

      <!-- Spinner circular de carga -->
      <div class="spinner-border text-naranja mx-auto" role="status" style="width: 2.4rem; height: 2.4rem; border-width: 0.28em;">
        <span class="visually-hidden">Cargando...</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.splash-container {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background-color: #362016;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  animation: fadeOut 0.5s ease-in-out 2s forwards;
}

.content-wrapper {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 600px;
  padding: 0 20px;
}

.video-mascota-container {
  width: 320px;
  height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cake-bounce {
  animation: danceCake 1.2s ease-in-out infinite alternate;
}

@keyframes danceCake {
  0% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-8px) rotate(-2deg);
  }
  100% {
    transform: translateY(0) rotate(2deg);
  }
}

.text-white-sub {
  color: #FFFBF7 !important;
  font-size: 1.25rem;
  letter-spacing: 0.5px;
}

.text-naranja {
  color: #F58220 !important;
  font-size: 1.55rem;
}

.fw-black { font-weight: 900; }
.fw-bold { font-weight: 700; }

@keyframes fadeOut {
  to {
    opacity: 0;
    visibility: hidden;
    display: none;
  }
}

.animate-pop {
  animation: popIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes popIn {
  0% { transform: scale(0.85); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
</style>