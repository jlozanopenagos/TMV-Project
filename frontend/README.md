# TMV · Interfaz y Experiencia de Usuario

**La puerta de entrada a una plataforma de comercio mayorista conectada.**

El frontend convierte los servicios de TMV en una experiencia visual para clientes y administradores. Permite descubrir productos, organizar un carrito, gestionar cuentas y mantener el catálogo desde el navegador.

[🌐 Visitar TMV](https://tmv.lozano-julian05.workers.dev/) · [Presentación del proyecto](../README.md) · [Backend](../backend/README.md)

## Su papel en la plataforma

La interfaz está desplegada en **Cloudflare Workers** y se comunica con el backend en **Render**, que valida las operaciones y accede a **MySQL en Enzonic**. Así, la información comercial y las cuentas se gestionan mediante servicios del servidor.

El frontend utiliza **HTML5, CSS propio y JavaScript modular**. La presentación se adapta a distintos tamaños de pantalla y mantiene una identidad visual compartida entre secciones.

## Experiencia disponible

- Catálogo con búsqueda, categorías, ordenación, paginación y precios en pesos colombianos.
- Favoritos y carrito con cantidades, eliminación de artículos y resumen de totales.
- Registro, inicio y cierre de sesión, con navegación según el tipo de cuenta.
- Administración de productos, precios, imágenes y existencias.
- Información del negocio, aliados y solicitudes de contacto mediante Web3Forms.

Los carritos se guardan por usuario en el navegador y contrastan precios y disponibilidad con el catálogo al abrirse. Los favoritos también se conservan localmente. La confirmación de compra y el cobro todavía no están integrados en la interfaz.

## Cómo se organiza

```text
frontend/
├── index.html                     — Inicio del sitio
├── components/                    — Fragmentos visuales compartidos
│   ├── header.html                — Encabezado público
│   ├── headerAdmin.html           — Encabezado administrativo
│   ├── footer.html                — Información comercial y contacto
│   ├── productCard.html           — Presentación de producto
│   └── cartItem.html              — Presentación de artículo del carrito
├── pages/                         — Vistas del sitio
│   ├── productos.html             — Catálogo de productos
│   ├── carrito.html               — Selección y totales
│   ├── login.html                 — Acceso y registro
│   ├── homePageAdmin.html         — Administración del catálogo
│   ├── quienes-somos.html         — Negocio y equipo
│   ├── que-ofrecemos.html         — Oferta comercial
│   ├── aliados.html               — Alianzas comerciales
│   └── contactanos.html           — Atención al cliente
├── scripts/                       — Interacción y comunicación
│   ├── main.js                    — Carga e inicialización de componentes
│   ├── index.js                   — Carga de encabezado y pie iniciales
│   ├── utils.js                   — Acceso compartido a utilidades
│   ├── auth/                      — Cuentas y protección de acceso
│   │   ├── UsuarioData.js         — Operaciones de cuenta y sesión
│   │   ├── sessionStorage.js      — Gestión local de token y perfil
│   │   ├── authGuard.js           — Comprobación de sesión y permisos
│   │   ├── loginUsuario.js        — Inicio de sesión
│   │   ├── registroUsuario.js     — Registro de cuentas
│   │   └── authToggle.js          — Alternancia entre formularios
│   ├── catalog/                   — Exploración de productos
│   │   ├── productsArea.js        — Carga y presentación del catálogo
│   │   ├── productsData.js        — Caché y formato de precios
│   │   ├── productCard.js         — Tarjetas e interacción de productos
│   │   ├── categoryFilters.js     — Selección de categorías
│   │   ├── catalogHero&Toolbar.js — Búsqueda y ordenación
│   │   ├── pagination.js          — Navegación por páginas
│   │   └── favorites.js           — Gestión de favoritos
│   ├── components/                — Comportamiento de elementos compartidos
│   │   ├── navbar.js              — Navegación, cuenta y contador del carrito
│   │   ├── navbarAdmin.js         — Navegación administrativa
│   │   ├── footer.js              — Interacciones del pie de página
│   │   └── cartItem.js            — Cantidades y eliminación de artículos
│   ├── pages/                     — Coordinación de cada vista
│   │   ├── home.js                — Interacciones de inicio
│   │   ├── catalog.js             — Inicialización del catálogo
│   │   ├── carrito.js             — Gestión del carrito por usuario
│   │   ├── login.js               — Coordinación de acceso y registro
│   │   ├── homePageAdmin.js       — Gestión de productos
│   │   └── contact.js             — Validación y envío de contacto
│   ├── services/                  — Intercambio con el servidor
│   │   ├── api.js                 — Comunicación HTTP centralizada
│   │   └── product-service.js     — Consulta y adaptación de productos
│   └── utils/                     — Herramientas compartidas
│       ├── utils.js               — Utilidades y validaciones generales
│       ├── validators.js          — Validación de entradas
│       └── formatters.js          — Presentación de datos
├── styles/                        — Diseño visual
│   ├── main.css                   — Colores, tipografías y estilos globales
│   ├── components/                — Estilos de componentes compartidos
│   │   ├── header.css             — Encabezado público
│   │   ├── headerAdmin.css        — Encabezado administrativo
│   │   ├── navbar.css             — Navegación
│   │   ├── footer.css             — Pie de página
│   │   └── productCard.css        — Tarjetas de producto
│   └── pages/                     — Estilos específicos por vista
│       ├── home.css               — Inicio
│       ├── catalog.css            — Catálogo
│       ├── carrito.css            — Carrito
│       ├── login.css              — Acceso y registro
│       ├── homePageAdmin.css      — Administración
│       ├── aboutus.css            — Presentación del negocio
│       ├── allies.css             — Aliados
│       ├── contact.css            — Contacto
│       └── que-ofrecemos.css      — Oferta comercial
├── assets/                        — Recursos visuales y multimedia
│   ├── images/                    — Imágenes comerciales y productos
│   ├── team/                      — Fotografías del equipo
│   ├── icons/                     — Iconografía
│   └── audio/                     — Recursos de sonido
└── qa/                            — Organización de calidad
    ├── test-plans/                — Criterios de revisión
    │   ├── responsive-checklist.md — Adaptación a pantallas
    │   └── cross-browser-test.md  — Compatibilidad entre navegadores
    └── selenium/                  — Escenarios de pruebas del navegador
        ├── README.md              — Orientación del área de pruebas
        ├── config/
        │   └── webdriver-config.js — Entorno de pruebas
        ├── pages/                 — Representación de vistas para pruebas
        │   ├── BasePage.js        — Base compartida
        │   ├── HomePage.js        — Inicio
        │   ├── ContactPage.js     — Contacto
        │   ├── CatalogPage.js     — Catálogo
        │   └── AlliesPage.js      — Aliados
        ├── tests/                 — Recorridos de verificación
        │   ├── navigation.test.js — Navegación
        │   ├── contact-form.test.js — Formulario de contacto
        │   └── cart-flow.test.js  — Recorrido del carrito
        ├── test-data/
        │   └── user-data.json     — Referencias para escenarios de prueba
        └── reports/               — Resultados de verificación
            └── .gitkeep           — Conservación de la carpeta
```

## Qué aporta esta organización

La separación entre presentación, interacción y comunicación permite mejorar una sección sin concentrar toda la aplicación en un único módulo. Los componentes compartidos mantienen una experiencia coherente y las actualizaciones coordinadas reflejan los cambios del catálogo y del carrito.

Los formularios ofrecen validación y mensajes de estado. Las vistas protegidas consultan al servidor para comprobar la sesión; la autorización de las operaciones corresponde al backend.

El sitio publicado puede utilizarse directamente desde el navegador. El área de calidad reúne escenarios de navegación, contacto y carrito, además de criterios de compatibilidad y adaptación visual.
