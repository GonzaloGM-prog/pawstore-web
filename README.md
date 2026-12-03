# PawStore 🐾 · Frontend

Tienda online de productos para perros. Cada cliente crea el **perfil de su perro** (tamaño y etapa de vida) y la tienda le muestra y le deja comprar solo lo que es **apto para ese perro**.

- **Sitio publicado:** https://pawstoreweb.netlify.app
- **API (backend):** https://pawstore-api.onrender.com/api
- **Repositorio del backend:** https://github.com/GonzaloGM-prog/pawstore-api

> El plan gratuito de Render "duerme" la API tras un rato sin uso: la primera carga puede tardar hasta un minuto.

## Qué se puede hacer

**Visitante (sin cuenta)**
- Ver la tienda, buscar y filtrar productos, y ver el detalle de cada uno.
- Armar el carrito. El carrito se guarda en el navegador y no se pierde al recargar.
- Al finalizar la compra se le pide iniciar sesión o crear una cuenta, y después vuelve al checkout.

**Cliente**
- Crear uno o más **perfiles de perros** (nombre, raza, tamaño, etapa, peso y foto). Hay un buscador de razas conectado a una API externa (TheDogAPI) que completa raza, tamaño sugerido y foto.
- Elegir el **perro activo** desde la barra. La tienda se adapta a ese perro.
- Guardar productos en la **lista de favoritos de cada perro** (cada perro tiene la suya, guardada en la base de datos).
- Comprar con **envío a domicilio** o **retiro en el local**, pagando en efectivo, transferencia o tarjeta.
- Ver sus pedidos, el detalle de cada uno y cancelarlos mientras estén pendientes o preparándose.

**Administrador**
- Panel con **productos** (alta, edición, imagen, stock y precio, desactivar y reactivar), **categorías**, **pedidos** (cambiar estado y confirmar pagos) y **usuarios** (consulta).

## La regla central: compatibilidad

Un producto es apto para un perro si el **tamaño** del perro está entre los tamaños del producto y su **etapa** está entre las etapas del producto. Si el producto no define tamaños o etapas, sirve para todos.

Según el perro activo, la tienda cambia su comportamiento:
- Los productos no aptos muestran el botón **deshabilitado** con el motivo ("No apto: …").
- Hay un filtro **"Solo aptos para [perro]"**.
- Un producto no apto no se puede agregar al carrito ni a favoritos.
- El backend **vuelve a controlar la regla** al guardar favoritos y al crear un pedido. El frontend avisa rápido, pero quien decide es el servidor.

## Tecnologías

React 19 · Vite · Tailwind CSS v4 · React Router · Axios · React Hook Form · Zod · React Toastify · SweetAlert2

## Cumplimiento del enunciado

| Requisito | Dónde está |
| --- | --- |
| React + Vite + Tailwind v4 | Todo el proyecto (`vite.config.js`, `src/index.css`) |
| Rutas protegidas y dinámicas | `RutaProtegida` (login y rol admin); `/producto/:id` y `/mis-pedidos/:id` |
| Autenticación con JWT y roles | `AuthContext`, interceptor de Axios, panel solo para admin |
| Formularios con validación | React Hook Form + Zod en login, registro, perros, checkout y panel admin |
| Axios | `src/api/` (una instancia con token automático) |
| Selector de perfiles con lista persistente | `PerfilContext`, `SelectorPerfil`, favoritos por perro |
| Comportamiento según el perfil | Compatibilidad: botones deshabilitados, filtro "solo aptos", avisos |
| Al menos 3 CRUD | Productos, categorías y perfiles de perros (además de pedidos) |
| Filtros avanzados y paginación | Tienda: texto, categoría, precio, tamaño, etapa, aptos para el perro, orden; paginado desde el servidor |
| API externa | TheDogAPI, a través del backend (buscador de razas) |
| Tema claro y oscuro | `TemaContext` (se recuerda la elección) |
| Responsive | Tailwind, menú desplegable en celular |
| Avisos al usuario | React Toastify y SweetAlert2 |

## Rutas de la aplicación

| Ruta | Acceso | Pantalla |
| --- | --- | --- |
| `/` | Público | Inicio |
| `/tienda` | Público | Catálogo con filtros (los filtros viven en la URL) |
| `/producto/:id` | Público | Detalle de un producto |
| `/carrito` | Público | Carrito |
| `/login`, `/registro` | Público | Ingresar y crear cuenta |
| `/checkout` | Con sesión | Finalizar compra |
| `/mis-pedidos`, `/mis-pedidos/:id` | Con sesión | Lista y detalle de pedidos |
| `/mis-perros` | Con sesión | Perfiles de perros |
| `/favoritos` | Con sesión | Favoritos del perro activo |
| `/admin/productos`, `/admin/categorias`, `/admin/pedidos`, `/admin/usuarios` | Solo admin | Panel de administración |

## Flujo de una compra

```mermaid
flowchart TD
    A["Agrega productos al carrito"] --> B{"¿Inició sesión?"}
    B -- No --> C["Login o registro"]
    C --> D["Vuelve al checkout"]
    B -- Sí --> D
    D --> E["Elige entrega: envío o retiro"]
    E --> F["Elige pago: efectivo, transferencia o tarjeta"]
    F --> G["Se envían solo ids y cantidades"]
    G --> H{"El servidor valida: compatibilidad y stock"}
    H -- Falla --> I["Aviso y vuelve al carrito"]
    H -- Todo bien --> J{"¿Pago con tarjeta aprobado?"}
    J -- No --> K["Pago rechazado: no se crea el pedido"]
    J -- Sí --> L["Se descuenta el stock y se crea el pedido"]
    L --> M["Confirmación y Mis pedidos"]
```

El navegador **nunca manda precios ni totales**: el servidor toma los precios reales de la base y guarda una copia en cada pedido.

El pago es **simulado**: no se cobra dinero real ni se guardan tarjetas (solo se envían los últimos 4 dígitos).

## Instalación

Requisitos: Node.js 20.19 o superior, y el [backend](https://github.com/GonzaloGM-prog/pawstore-api) funcionando (local o el publicado).

```bash
pnpm install        # o: npm install
cp .env.example .env      # en Windows: copy .env.example .env
pnpm dev            # o: npm run dev
```

La app queda en `http://localhost:5173`.

### Variables de entorno

| Variable | Para qué sirve |
| --- | --- |
| `VITE_API_URL` | Dirección de la API. Local: `http://localhost:4000/api`. Publicada: `https://pawstore-api.onrender.com/api` |

El archivo `.env` no se sube a GitHub; en el repositorio está `.env.example` como modelo. Las variables de Vite se incorporan al compilar, por eso hay que definirlas antes del `build`.

### Scripts

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo con recarga automática |
| `pnpm build` | Compila la versión de producción en `dist/` |
| `pnpm preview` | Sirve la versión compilada para probarla |
| `pnpm lint` | Revisa el código con ESLint |

## Estructura

```
src/
├── api/          # Llamadas al backend (Axios): auth, productos, perfiles, pedidos, admin
├── components/   # Piezas reutilizables: barra, tarjetas, botones, formularios, paginado
│   └── admin/    # Formulario de producto del panel
├── context/      # Estado compartido: sesión, tema, perfiles de perros y carrito
├── pages/        # Una pantalla por ruta
│   └── admin/    # Pantallas del panel de administración
├── schemas/      # Validaciones con Zod
├── utils/        # Compatibilidad, formato de precios y fechas, mensajes de error, constantes
├── App.jsx       # Mapa de rutas
└── main.jsx      # Punto de entrada y capas de contexto
public/
├── productos/    # Imágenes de los productos
└── favicon.svg
```

## Decisiones de diseño

- **Estado compartido con Context:** la sesión, el tema, los perfiles y el carrito los necesitan varias pantallas a la vez (por ejemplo, la barra y la tienda).
- **El token JWT va en `localStorage`** y un interceptor de Axios lo agrega a cada pedido. Al abrir la app se valida con el servidor.
- **Las rutas protegidas son solo comodidad:** la seguridad real está en el backend, que responde 401 o 403 si no corresponde.
- **El carrito vive en el navegador:** un visitante puede armarlo sin cuenta, y la base de datos solo guarda el pedido final.
- **Los filtros de la tienda se guardan en la URL:** se pueden compartir, el botón "atrás" funciona y se conservan al recargar.
- **Borrado lógico:** los productos y categorías se desactivan en vez de borrarse, para no romper pedidos anteriores.

## Despliegue

Publicado en **Netlify**, conectado a este repositorio. El archivo `netlify.toml` define el comando de compilación (`pnpm build`), la carpeta publicada (`dist`) y la redirección que hace que las rutas como `/tienda` funcionen al recargar la página. La variable `VITE_API_URL` se configura en el panel de Netlify.

En el backend (Render), la variable `CORS_ORIGIN` incluye la dirección de este sitio.

## Autor

Gonzalo Miranda · Proyecto final de la diplomatura en desarrollo web (React).