import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// CSS Global de Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css'
// 👈 AGREGA ESTA LÍNEA AQUÍ (es el JS que hace funcionar la hamburguesa)
import 'bootstrap/dist/js/bootstrap.bundle.min.js' 

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')