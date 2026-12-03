# 🎂 Pastelería Diogo — Frontend (Vue.js + Vite)

Interfaz web desacoplada de **Pastelería Diogo**, construida con **Vue.js** y **Vite**, conectada al backend API en **Laravel**. Permite explorar el catálogo de productos, gestionar el carrito y pedidos, enviar reclamos y utilizar el flujo interactivo de diseño de tortas personalizado con IA.

---

## 🏗️ Arquitectura Desacoplada

- **Frontend (`SISTEMA-DE-PASTELERIA-DIOGO-FRONTEND`):** Interfaz de usuario en Vue.js + Vite.
- **Backend y Base de Datos (`pasteleria-diogo-backend`):** API en Laravel + MySQL 8.0 en Docker (`mysql_sistema`).

---

## ⚙️ Requisitos e Instalación Local

### Requisitos previos
- Node.js (versión LTS recomendada) y npm
- Backend de **Pastelería Diogo** en ejecución (por defecto en `http://127.0.0.1:8000`) con su base de datos MySQL activa

### Pasos de instalación

1. **Instalar dependencias:**

   ```bash
   npm install
   ```

2. **Configurar variables de entorno (si aplica):**

   Si el proyecto utiliza variables de entorno para la URL base de la API (por ejemplo en un archivo `.env` local ignorado por Git), configúrala apuntando al servidor de Laravel (por ejemplo `http://127.0.0.1:8000/api`).

3. **Ejecutar el servidor de desarrollo:**

   ```bash
   npm run dev
   ```

4. **Compilar para producción:**

   ```bash
   npm run build
   ```

---

## 📁 Estructura Principal del Frontend

- `src/` — Componentes, vistas, rutas, estado y servicios de consumo de la API de Pastelería Diogo.
- `public/` — Recursos estáticos públicos.
- `index.html` — Plantilla HTML principal.
- `vite.config.ts` — Configuración de Vite.
- `package.json` — Scripts y dependencias del proyecto.

---

## 🔗 Flujo de Trabajo Completo (Backend + Base de Datos + Frontend)

1. Levantar la base de datos MySQL con Docker desde el repositorio del backend (`docker compose up -d`).
2. Iniciar el servidor de Laravel (`php artisan serve`).
3. Iniciar el servidor del frontend (`npm run dev`).

## 📝 Historial de Versiones

### v1.1.0 — Audio en los 5 pisos de personalización y tema oscuro
- **Audio en personalización (5 pisos):** Se incorporó soporte de audio en los 5 pisos del módulo de personalización de tortas.
- **Tema oscuro:** Se implementó el modo/tema oscuro en la interfaz del sistema.
