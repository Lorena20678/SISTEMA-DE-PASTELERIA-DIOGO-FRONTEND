# Pastelería Diogo — Frontend (Vue.js + Vite)

Interfaz web desacoplada de **Pastelería Diogo**, construida con Vue.js y Vite, conectada al backend API en Laravel. Permite explorar el catálogo de productos, gestionar el carrito y pedidos, registrar reclamos en el Libro de Reclamaciones Virtual, administrar la cuenta de usuario y utilizar el flujo interactivo de diseño de tortas personalizado con IA.

---

## Arquitectura Desacoplada

* **Frontend (`SISTEMA-DE-PASTELERIA-DIOGO-FRONTEND`)**: Interfaz de usuario en Vue.js + Vite con gestión de estado en Pinia y comunicación REST mediante Axios (`src/services/api.js`).
* **Backend y Base de Datos (`pasteleria-diogo-backend`)**: API en Laravel + MySQL 8.0 en Docker (`mysql_sistema`), con controladores para productos (`ProductController`), pedidos (`OrderController`, `OrderItemController`), diseño e historial de tortas (`CakeDesignController`, `HistorialTortaController`, `CustomizationOptionController`), autenticación (`AuthController`), reclamos (`ReclamoController`) y equipo (`AboutTeamController`).

---

## Requisitos e Instalación Local

### Requisitos previos

* Node.js (versión LTS recomendada) y npm.
* Backend de Pastelería Diogo en ejecución (por defecto en `http://127.0.0.1:8000`) con su base de datos MySQL activa.

### Pasos de instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno (si aplica):**
   Si el proyecto utiliza variables de entorno para la URL base de la API (por ejemplo, en un archivo `.env` local ignorado por Git), configúrala apuntando al servidor de Laravel (por ejemplo `http://127.0.0.1:8000/api`).

3. **Ejecutar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Compilar para producción:**
   ```bash
   npm run build
   ```

---

## Estructura Principal del Frontend

```text
SISTEMA-DE-PASTELERIA-DIOGO-FRONTEND/
├── public/
│   ├── icon/
│   ├── images/
│   ├── personalizar/
│   ├── videos/
│   ├── A.png … E.png
│   ├── caramelo.png
│   ├── corazon.png
│   ├── decoracion.png
│   ├── estrella.png
│   ├── favicon.ico
│   ├── logo-diogo.png
│   ├── pack_cupcake.jpg
│   ├── pastel.png
│   ├── torta_futbol.jpg
│   ├── torta_spayderman.jpg
│   ├── torta_unicornio.jpg
│   ├── torta.png
│   └── tortas_grandes.jpg
├── src/
│   ├── assets/
│   │   ├── base.css
│   │   ├── logo.svg
│   │   └── main.css
│   ├── components/
│   │   ├── icons/
│   │   │   ├── IconCommunity.vue
│   │   │   ├── IconDocumentation.vue
│   │   │   ├── IconEcosystem.vue
│   │   │   ├── IconSupport.vue
│   │   │   └── IconTooling.vue
│   │   ├── CakeHistoryModal.vue
│   │   ├── HelloWorld.vue
│   │   ├── Navbar.vue
│   │   ├── SplashView.vue
│   │   ├── TheWelcome.vue
│   │   └── WelcomeItem.vue
│   ├── data/
│   │   └── tortasComunidadData.js
│   ├── router/
│   │   └── index.js
│   ├── services/
│   │   └── api.js
│   ├── stores/
│   │   ├── cart.js
│   │   └── productStore.js
│   ├── views/
│   │   ├── AboutView.vue
│   │   ├── CartView.vue
│   │   ├── CatalogView.vue
│   │   ├── CheckoutView.vue
│   │   ├── CustomCakeView.vue
│   │   ├── HomeView.vue
│   │   ├── LibroReclamacionesView.vue
│   │   ├── LoginView.vue
│   │   ├── PrivacidadView.vue
│   │   ├── ProfileView.vue
│   │   ├── PromotionsView.vue
│   │   ├── RegisterView.vue
│   │   └── TerminosView.vue
│   ├── App.vue
│   └── main.js
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

* `src/views/` — Vistas principales de la aplicación (`HomeView.vue`, `CatalogView.vue`, `CustomCakeView.vue`, `CartView.vue`, `CheckoutView.vue`, `PromotionsView.vue`, `LoginView.vue`, `RegisterView.vue`, `ProfileView.vue`, `AboutView.vue`, `LibroReclamacionesView.vue`, `PrivacidadView.vue`, `TerminosView.vue`).
* `src/components/` — Componentes reutilizables (`Navbar.vue`, `CakeHistoryModal.vue`, `SplashView.vue`, e iconos en `icons/`).
* `src/stores/` — Estado global de la aplicación (`cart.js`, `productStore.js`).
* `src/services/api.js` — Servicio de conexión hacia la API del backend en Laravel.
* `src/router/index.js` — Configuración de rutas de navegación.
* `src/data/tortasComunidadData.js` — Datos de apoyo para tortas de la comunidad.
* `public/` — Recursos estáticos, logotipo (`logo-diogo.png`), íconos en `icon/`, imágenes de tortas/elementos y carpetas `images/`, `personalizar/` y `videos/`.

---

## Flujo de Trabajo Completo (Backend + Base de Datos + Frontend)

1. Levantar la base de datos MySQL con Docker desde el repositorio del backend (`docker compose up -d`).
2. Iniciar el servidor de Laravel (`php artisan serve`).
3. Iniciar el servidor del frontend (`npm run dev`).

---

## Historial de Versiones y Actualizaciones

### v1.8.0 — Centralización del Tema Oscuro, Limpieza de Vistas y Ajustes de UI (22/12/2026)

* **Tema oscuro global en `Navbar.vue`**: Consolidación de las reglas de `tema-oscuro-global` para **Promociones** (`.promo-sidebar`, `.promo-card`, inputs, selects y badges de ahorro), **Catálogo** (`.catalogo-sidebar`, `.producto-card-diogo`, buscador y modal) y el **Modal de Historial de tortas** (`.modal-historial-backdrop`, variables `--hist-*`, pista de carrera, cupón 50% y tarjetas).
* **Limpieza de estilos oscuros en vistas y modales**: Retiro de reglas locales (`:global(.dark)`, `:global(.dark-mode)`, `:global([data-theme='dark'])`, `@media (prefers-color-scheme: dark)`) en `CatalogView.vue` y `CakeHistoryModal.vue`, manteniendo el tema claro base.
* **Ajustes en `PromotionsView.vue`**: Eliminación del ícono SVG del carrito dentro del botón «Agregar al Carrito».
* **Recursos en `public/images/`**: Incorporación de `selva_negra.png` y `tres_leches.png`.

### v1.7.0 — Vista Previa, Resumen Colapsable y Recursos de Voz en Paso 6 (07/12/2026)

* **Vista previa y botón de regeneración (`CustomCakeView.vue`)**: Adecuación del botón «Generar otra versión» a la paleta del sistema, limpieza de la cabecera de vista previa eliminando el botón desbordado y flujo directo hacia el Paso 6.
* **Resumen desplegable en Paso 6**: Visualización compacta inicial de la torta generada con opción «Ver todo» / «Ocultar» para expandir los detalles completos bajo demanda.
* **Audios y animación de Biscochito (`public/personalizar/`)**: Incorporación de `biscochito-paso-6.gif` y `audio-paso-6.mp3`, diferenciación de audio y mensajes del Paso 2 según cumpleaños u otras ocasiones, y actualización de audios de los pasos 1, 3, 4 y 5.

### v1.6.0 — Normalización del Diseñador de Tortas e Íconos de Ocasión (03/12/2026)

* **Diseñador de tortas paso a paso (`CustomCakeView.vue`)**: Normalización de la respuesta de `/api/customization-options` (compatible con arreglo plano y estructura agrupada) con respaldo para las ocasiones por defecto, corrección de sintaxis en `<script setup>` y cálculo estimado resiliente ante respuestas de cotización.
* **Recursos gráficos de ocasión (`public/icon/`)**: Organización de los íconos de ocasión en `public/icon/` y actualización de rutas en las tarjetas del Paso 1.

### v1.5.0 — Desacoplamiento Backend/Frontend y Limpieza de Vistas (03/12/2026)

* **Desacoplamiento de lógica y precios al backend**: Eliminación de respaldos locales con precios fijos en `HomeView.vue` y `PromotionsView.vue` (conectando `PromotionsView.vue` a `/products` para filtrar ofertas/promociones desde la API), centralizando cálculos y reglas de negocio en los controladores de Laravel y stores de Pinia.
* **Autenticación, registro y perfil (`LoginView.vue`, `RegisterView.vue`, `ProfileView.vue`)**: Validación segura de rutas de redirección tras el login, enlaces funcionales a Términos y Privacidad en el registro, limpieza de temporizadores al desmontar y compatibilidad de campos en historial de pedidos y diseños de IA.
* **Reclamaciones y vistas legales (`LibroReclamacionesView.vue`, `PrivacidadView.vue`, `TerminosView.vue`)**: Limpieza de estado al reiniciar el formulario de reclamaciones, campos geográficos editables y estructura semántica de listas en políticas y términos.
* **Shell global y punto de entrada (`App.vue`, `main.js`)**: Limpieza de enlaces externos con `rel="noopener noreferrer"` y URL directa de WhatsApp en el pie de página, manteniendo la inicialización de Vue, Pinia, Router y Bootstrap.

### v1.4.0 — Guía por voz con Biscochito, Tema Oscuro Global e Historial Real (01/12/2026 – 02/12/2026)

* **Guía por voz con Biscochito**: Integración de audio en cada uno de los cinco pasos del módulo de personalización de tortas para orientar a los usuarios que no sepan cómo continuar.
* **Tema oscuro global (`tema-oscuro-global`)**: Activación y persistencia en `localStorage` desde el interruptor de foco en `Navbar.vue`, adaptando vistas, catálogo, promociones y el modal del historial de tortas.
* **Historial real de tortas**: Eliminación de registros ficticios para consultar, mostrar y reutilizar los diseños reales guardados en la base de datos.
* **Página principal, promociones y ajustes de compra**: Identidad visual DIOGO (`logo.png`), barra de navegación con buscador, barra superior (Huancayo, Perú y contacto), menú de categorías, banner «Diseño de Tortas» con botón «Pedir Ahora», galería animada de 11 imágenes, sección de video («Mira cómo se hace una torta»), vista de promociones y ajustes de filtros, precios dinámicos y subtotales del carrito.

### v1.3.0 — Diseñador con IA, Interfaces y Retroalimentación de Usuarios (12/11/2026 – 30/11/2026)

* **Módulo de diseño de tortas con IA**: Trabajo en `CustomCakeView.vue` y formulario de creación de pasteles (tamaño, sabor, relleno, cobertura, decoración, referencia y vista previa).
* **Interfaces, carrito y checkout**: Avances en vistas de Inicio, Catálogo, Detalle de producto, Carrito, Login, Registro, Mis pedidos, Contactos, Nosotros, precarga de mapas y lógica de pagos.
* **Encuesta de retroalimentación (18/11/2026)**: Recopilación de observaciones de usuarios para guiar mejoras de usabilidad e interfaz.

### v1.2.0 — Propuesta visual del diseñador de tortas (27/10/2026)

* Planteamiento visual de opciones de tortas, rellenos, tamaños y elementos interactivos de personalización.

### v1.1.0 — Identidad y metodología del proyecto (09/2026)

* Definición del nombre Diogo, propuesta de valor, modelo de innovación y criterios de interfaz (paleta cálida en tonos marrón, naranja, rojo, amarillo y verde, con fondos crema).

### v1.0.0 — Diseño inicial de la página principal (04/06/2026)

* Estructura inicial de la página principal (encabezado, navegación, buscador, categorías, banner y ubicación en Huancayo, Perú).
