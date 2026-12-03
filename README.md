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

## 📋 Historial de Versiones

### v1.4.0 — Guía por voz con Biscochito, Tema Oscuro Global e Historial Real (01/12/2026 – 02/12/2026)
- **Guía por voz con Biscochito:** Integración de audio en cada uno de los cinco pasos del módulo de personalización de tortas para orientar a los usuarios que no sepan cómo continuar.
- **Tema oscuro global (`tema-oscuro-global`):** Activación y persistencia en `localStorage` desde el interruptor de foco en `Navbar.vue`, adaptando vistas, catálogo, promociones y el modal del historial de tortas.
- **Historial real de tortas:** Eliminación de registros ficticios para consultar, mostrar y reutilizar los diseños reales guardados en la base de datos.
- **Página principal, promociones y ajustes de compra:** Identidad visual **DIOGO** (`logo.png`), barra de navegación con buscador, barra superior (Huancayo, Perú y contacto), menú de categorías, banner «Diseño de Tortas» con botón «Pedir Ahora», galería animada de 11 imágenes, sección de video («Mira cómo se hace una torta»), vista `promociones.blade.php` y ajustes de filtros, precios dinámicos y subtotales del carrito.

### v1.3.0 — Diseñador con IA, interfaces y retroalimentación de usuarios (12/11/2026 – 30/11/2026)
- **Módulo de diseño de tortas con IA:** Trabajo en `CustomCakeView.vue` y formulario de creación de pasteles (tamaño, sabor, relleno, cobertura, decoración, referencia y vista previa).
- **Interfaces, carrito y checkout:** Avances en vistas de Inicio, Catálogo, Detalle de producto, Carrito, Login, Registro, Mis pedidos, Contactos, Nosotros, precarga de mapas y lógica de pagos.
- **Encuesta de retroalimentación (18/11/2026):** Recopilación de observaciones de usuarios para guiar mejoras de usabilidad e interfaz.

### v1.2.0 — Propuesta visual del diseñador de tortas (27/10/2026)
- Planteamiento visual de opciones de tortas, rellenos, tamaños y elementos interactivos de personalización.

### v1.1.0 — Identidad y metodología del proyecto (09/2026)
- Definición del nombre **Diogo**, propuesta de valor, modelo de innovación y criterios de interfaz (paleta cálida en tonos marrón, naranja, rojo, amarillo y verde, con fondos crema).

### v1.0.0 — Diseño inicial de la página principal (04/06/2026)
- Estructura inicial de la página principal (encabezado, navegación, buscador, categorías, banner y ubicación en Huancayo, Perú).

### Funcionalidades pendientes o por verificar
- Sección de pasteles más vendidos con fila adicional y botones «Comprar ahora» (pendiente de confirmar).
- Integración completa del formulario de pedidos con Google Maps, cotización/confirmación en pantalla y animación de Mochi en motocicleta.
- Conexión total de cupones promocionales, favoritos y panel administrativo en el flujo completo.
