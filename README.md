# TMV · Comercio Mayorista en una Plataforma Conectada

**Explorar productos, organizar compras y administrar un negocio desde una misma experiencia web.**

Tu Mayorista Virtual integra una interfaz accesible, un backend funcional y una base de datos persistente para acercar la oferta mayorista a sus clientes. Su propósito es facilitar la consulta de productos y dar al negocio un espacio centralizado para mantener su catálogo.

[🌐 Visitar la plataforma](https://tmv.lozano-julian05.workers.dev/) · [Repositorio del proyecto](https://github.com/jlozanopenagos/TMV-Project)

## Qué ofrece

| Para los clientes | Para el negocio |
| --- | --- |
| Explorar productos, buscar, filtrar por categoría y ordenar resultados. | Crear y editar productos, precios, imágenes, categorías y existencias. |
| Guardar favoritos y organizar un carrito con cantidades y totales en pesos colombianos. | Retirar productos del catálogo conservando su registro. |
| Registrarse e iniciar sesión para acceder a su carrito. | Acceder a un espacio de administración con permisos diferenciados. |
| Consultar información comercial y enviar solicitudes de contacto. | Presentar su oferta, identidad y canales de atención. |

La plataforma está desplegada y disponible desde el navegador. La confirmación de pedidos y el cobro siguen pendientes de integración en la interfaz; el carrito permite preparar la compra. Los favoritos y carritos se conservan en el navegador, mientras que las cuentas y el catálogo se almacenan mediante el backend.

## Tres capas que trabajan juntas

**Cliente → Interfaz web → Backend → Base de datos**

La interfaz presenta la información y recoge las acciones del usuario. El backend valida las solicitudes, aplica las reglas del negocio y consulta o actualiza la base de datos. Sus respuestas permiten que la interfaz muestre los resultados.

| Capa | Tecnologías | Despliegue |
| --- | --- | --- |
| **Presentación** | HTML5, CSS y JavaScript modular | Cloudflare Workers |
| **Lógica y servicios** | Java 21, Spring Boot, Spring Security, Spring Data JPA y Gradle | Render |
| **Persistencia** | MySQL | Enzonic |

Esta separación permite evolucionar la experiencia visual y las reglas comerciales de forma independiente, manteniendo los datos del negocio centralizados. El servidor verifica la identidad y los permisos antes de autorizar las operaciones protegidas. El formulario de contacto utiliza Web3Forms para el envío de solicitudes.

## Cómo se organiza el proyecto

| Área del repositorio | Propósito | Qué resuelve |
| --- | --- | --- |
| **Frontend** | Reunir páginas, componentes compartidos, estilos, recursos visuales y comunicación con el servidor. | Facilita mantener una experiencia consistente y desarrollar cada sección con responsabilidades claras. |
| **Backend** | Separar la recepción de solicitudes, los contratos de datos, las reglas del negocio y el acceso a la información. | Evita concentrar toda la lógica en un único lugar y facilita localizar cambios y mantener las operaciones. |
| **Base de datos** | Representar usuarios, productos, pedidos y sus relaciones. | Mantiene la información persistente y conectada con el funcionamiento comercial. |
| **Documentación y calidad** | Agrupar referencias de arquitectura, requisitos y materiales de verificación. | Ayuda a comprender el proyecto y orientar su mantenimiento. |

Consulta la presentación de cada módulo: [interfaz y experiencia de usuario](frontend/README.md) · [servicios y persistencia](backend/README.md).

## Criterios de desarrollo

- **Reutilización:** los elementos compartidos de navegación y presentación favorecen la coherencia entre páginas.
- **Responsabilidades delimitadas:** la interacción visual, las reglas comerciales y el acceso a datos se mantienen separados.
- **Validación y control de acceso:** formularios y servicios comprueban los datos; el backend aplica los permisos y protege las claves de acceso de las cuentas mediante hash.
- **Consistencia de datos:** las operaciones de persistencia utilizan transacciones y el retiro de productos conserva su historial.
- **Respuesta al usuario:** la interfaz contempla estados de carga, errores y ausencia de resultados.

El proyecto incluye una prueba de inicio del contexto del backend y materiales de planificación de calidad. Las plantillas de Selenium y Postman aún no constituyen una suite automatizada funcional.

## Equipo

Proyecto colaborativo de **Julian Steven Lozano, Angela María Lara, Juan David Diaz y Luisa Fernanda Sepulveda**.

Angela María Lara participa en desarrollo frontend y coordinación Scrum, con enfoque en experiencia de usuario e interfaces. El trabajo del equipo integra presentación, servicios y persistencia en una plataforma comercial desplegada.
