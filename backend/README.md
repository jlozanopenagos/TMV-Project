# TMV · Servicios, Reglas de Negocio y Persistencia

**El núcleo que conecta la experiencia web con los datos del negocio.**

El backend de Tu Mayorista Virtual procesa las solicitudes de la interfaz, gestiona la identidad de los usuarios y mantiene la información comercial. Está desplegado en **Render** e integrado con una base de datos **MySQL en Enzonic**.

[🌐 Visitar la plataforma](https://tmv.lozano-julian05.workers.dev/) · [Presentación del proyecto](../README.md) · [Frontend](../frontend/README.md)

## Su papel en la plataforma

La interfaz solicita información o envía una operación al servidor. El backend verifica los datos y permisos, ejecuta las reglas correspondientes y accede a la base de datos. Después devuelve el resultado para que la interfaz lo presente al usuario.

Está construido con **Java 21, Spring Boot, Spring Security y Spring Data JPA**, con **Gradle** para la construcción del proyecto. Esta base permite separar la atención de solicitudes, la lógica comercial y la persistencia.

## Capacidades disponibles

- **Cuentas y autenticación:** registro, inicio de sesión y consulta de la identidad autenticada.
- **Permisos diferenciados:** acceso público al catálogo y operaciones de productos reservadas a administradores.
- **Gestión del catálogo:** consulta, creación, edición y retiro de productos, con precio, categoría, imagen y existencias.
- **Persistencia comercial:** operaciones para usuarios, productos, pedidos, detalles y registros de pago.
- **Validación:** comprobación de datos y reglas del negocio antes de completar las operaciones.

La autenticación y la administración del catálogo están conectadas con la interfaz desplegada. Las operaciones de pedidos y registros de pago existen en el backend; la confirmación de compra y el cobro siguen pendientes de integración en la experiencia web. No hay una pasarela de pago implementada.

## Cómo se organiza

```text
backend/
├── database/                            — Estructura y referencias de datos
│   ├── schema.sql                       — Definición de tablas y relaciones
│   ├── seed.sql                         — Ejemplos del dominio comercial
│   └── Diagrama ER TMV.jpg               — Vista de entidades y relaciones
├── qa/                                  — Organización de calidad
│   ├── test-plans/
│   │   └── api-test-cases.md             — Escenarios de verificación de servicios
│   ├── test-data/
│   │   └── mock-payloads.json            — Referencias para pruebas
│   └── postman/
│       └── tmv_api_collection.json       — Organización de consultas de prueba
└── tmv/tmv/                             — Aplicación del servidor
    ├── build.gradle                     — Dependencias y construcción
    ├── settings.gradle                  — Identificación del proyecto
    ├── gradlew                          — Construcción en Linux y macOS
    ├── gradlew.bat                      — Construcción en Windows
    ├── Dockerfile                       — Empaquetado para despliegue
    ├── .dockerignore                    — Exclusiones del empaquetado
    ├── gradle/wrapper/
    │   ├── gradle-wrapper.properties    — Definición de herramienta de construcción
    │   └── gradle-wrapper.jar           — Soporte de construcción
    └── src/
        ├── main/
        │   ├── resources/               — Configuración general de la aplicación
        │   └── java/com/tmv/
        │       ├── TmvApplication.java  — Inicio de la aplicación
        │       ├── controller/          — Recepción de solicitudes
        │       │   ├── AuthController.java — Acceso y registro
        │       │   ├── UsuarioController.java — Cuentas de usuario
        │       │   ├── ProductoController.java — Catálogo de productos
        │       │   ├── PedidoController.java — Pedidos
        │       │   ├── DetallePedidoController.java — Artículos de cada pedido
        │       │   └── PagoController.java — Registros de pago
        │       ├── service/             — Reglas y operaciones del negocio
        │       │   ├── UsuarioService.java — Operaciones de cuentas
        │       │   ├── UsuarioServiceJPA.java — Reglas y persistencia de cuentas
        │       │   ├── UsuarioServiceImp.java — Integración con autenticación
        │       │   ├── ProductoService.java — Operaciones de productos
        │       │   ├── ProductoServiceJPA.java — Reglas y persistencia de productos
        │       │   ├── PedidoService.java — Operaciones de pedidos
        │       │   ├── PedidoServiceJPA.java — Reglas y persistencia de pedidos
        │       │   ├── DetallePedidoService.java — Operaciones de artículos del pedido
        │       │   ├── DetallePedidoServiceJPA.java — Persistencia de artículos del pedido
        │       │   ├── PagoService.java — Operaciones de registros de pago
        │       │   └── PagoServiceJPA.java — Reglas y persistencia de pagos
        │       ├── repository/          — Consulta y almacenamiento
        │       │   ├── UsuarioRepository.java — Cuentas
        │       │   ├── ProductoRepository.java — Productos
        │       │   ├── PedidoRepository.java — Pedidos
        │       │   ├── DetallePedidoRepository.java — Artículos del pedido
        │       │   └── PagoRepository.java — Registros de pago
        │       ├── model/               — Entidades del negocio
        │       │   ├── Usuario.java     — Cuentas
        │       │   ├── Rol.java         — Tipos de cuenta
        │       │   ├── Producto.java    — Productos del catálogo
        │       │   ├── Pedido.java      — Pedidos
        │       │   ├── DetallePedido.java — Artículos y cantidades
        │       │   ├── Pago.java        — Pago asociado al pedido
        │       │   ├── Envio.java       — Entregas
        │       │   ├── Conductor.java   — Conductores
        │       │   ├── Vehiculo.java    — Vehículos
        │       │   └── AsignacionVehiculo.java — Asignaciones de transporte
        │       ├── dto/                 — Contratos de intercambio de datos
        │       │   ├── AuthRequestDTO.java — Solicitud de acceso
        │       │   ├── AuthResponseDTO.java — Respuesta de autenticación
        │       │   ├── UsuarioDTO.java  — Datos de cuentas
        │       │   ├── ProductoDTO.java — Datos de productos
        │       │   ├── PedidoDTO.java   — Datos de pedidos
        │       │   ├── DetallePedidoDTO.java — Datos de artículos del pedido
        │       │   ├── PagoDTO.java     — Datos de registros de pago
        │       │   ├── EnvioDTO.java    — Datos de entregas
        │       │   ├── ConductorDTO.java — Datos de conductores
        │       │   ├── VehiculoDTO.java — Datos de vehículos
        │       │   └── AsignacionVehiculoDTO.java — Datos de asignaciones de transporte
        │       ├── security/            — Identidad y permisos
        │       │   ├── SecurityConfig.java — Políticas de acceso
        │       │   ├── JwtFilter.java   — Comprobación de identidad
        │       │   └── JwtUtil.java     — Gestión de tokens
        │       ├── config/
        │       │   └── DataInitializer.java — Preparación de datos iniciales
        │       ├── cors/
        │       │   └── CorsConfig.java  — Control de sitios permitidos
        │       └── exception/
        │           └── GlobalExceptionHandler.java — Tratamiento común de errores
        └── test/java/com/tmv/
            └── TmvApplicationTests.java — Verificación de inicio del servidor
```

## Criterios de desarrollo

La autorización se verifica en el servidor y las claves de acceso de las cuentas se protegen con BCrypt. Las operaciones de persistencia utilizan transacciones. El retiro de productos conserva su registro, permitiendo mantener el historial sin mostrarlos en el catálogo activo.

La separación por capas facilita localizar las reglas, modificar la persistencia y evolucionar los servicios sin trasladar esas responsabilidades al navegador. El área de calidad reúne una prueba de carga del contexto y materiales para organizar la revisión de los servicios.
