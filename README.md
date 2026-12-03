# PawStore 🐾 · Frontend

Tienda online de productos para perros, hecha como proyecto final de la diplomatura. La idea es que cada usuario cargue el perfil de su perro (tamaño y etapa de vida) y la tienda le marque qué productos le sirven y cuáles no.

Sitio: https://pawstoreweb.netlify.app
API: https://pawstore-api.onrender.com/api
Backend: https://github.com/GonzaloGM-prog/pawstore-api

La API está en el plan gratuito de Render, así que si hace rato que nadie la usa la primera carga puede tardar casi un minuto.

Qué hace
Cualquiera puede ver la tienda, filtrar productos, ver el detalle y armar el carrito.
Para comprar hay que iniciar sesión o registrarse.
Cada usuario puede crear varios perfiles de perros (nombre, raza, tamaño, etapa). Para buscar la raza se usa TheDogAPI, a través del backend.
Se elige un perro activo desde la barra de arriba. Si un producto no es apto para ese perro, el botón queda deshabilitado y dice por qué.
Cada perro tiene su lista de favoritos, guardada en la base de datos.
El checkout permite envío a domicilio o retiro en el local. El pago es simulado.
En "Mis pedidos" se ve el historial y se puede cancelar un pedido si todavía no salió.
El administrador tiene un panel para productos, categorías, pedidos y usuarios.
Tema claro y oscuro, y se adapta a celular.
Regla de compatibilidad

Un producto es apto para un perro si el tamaño del perro está entre los tamaños del producto y lo mismo con la etapa. Si el producto no tiene tamaños o etapas cargados, sirve para todos. El frontend usa esto para avisar, pero el backend lo vuelve a comprobar al guardar favoritos y al crear un pedido.

Tecnologías

React 19, Vite, Tailwind CSS v4, React Router, Axios, React Hook Form con Zod, React Toastify y SweetAlert2.

Rutas
Ruta	Quién entra
/, /tienda, /producto/:id, /carrito, /login, /registro	Todos
/checkout, /mis-pedidos, /mis-pedidos/:id, /mis-perros, /favoritos	Usuarios con sesión
/admin/productos, /admin/categorias, /admin/pedidos, /admin/usuarios	Solo admin
Cómo correrlo

Hace falta Node 20.19 o más nuevo y tener el backend andando (local o el publicado).

bash
pnpm install
cp .env.example .env
pnpm dev

Se abre en http://localhost:5173. En el .env hay una sola variable:

VITE_API_URL: dirección de la API. Local http://localhost:4000/api, publicada https://pawstore-api.onrender.com/api.

Otros comandos: pnpm build genera la carpeta dist, pnpm preview la sirve y pnpm lint revisa el código.

Estructura
src/
  api/         llamadas al backend con Axios
  components/  piezas reutilizables (barra, tarjetas, formularios)
  context/     sesión, tema, perfiles de perros y carrito
  pages/       una pantalla por ruta (y admin/ para el panel)
  schemas/     validaciones con Zod
  utils/       compatibilidad, formatos y mensajes de error
  App.jsx      rutas
  main.jsx     arranque de la app
Algunas decisiones
La sesión, el tema, el perro activo y el carrito están en Context porque los usan varias pantallas a la vez.
El token se guarda en localStorage y un interceptor de Axios lo manda en cada pedido.
Las rutas protegidas del frontend solo evitan que el usuario vea pantallas que no le corresponden. La seguridad de verdad está en el backend.
El carrito se guarda en el navegador, así que se puede armar sin cuenta.
Los filtros de la tienda quedan en la URL, por eso se pueden compartir y el botón "atrás" funciona.
Los productos y categorías no se borran, se desactivan, para no romper pedidos viejos.
El navegador nunca manda precios: el servidor toma los precios de la base.
Despliegue

Está en Netlify, conectado a este repositorio. El archivo netlify.toml tiene el comando de build y la redirección necesaria para que al recargar en /tienda no dé error. La variable VITE_API_URL se carga en el panel de Netlify. En Render, CORS_ORIGIN incluye la dirección de este sitio.

Gonzalo Miranda, diplomatura en desarrollo web (React y MERN).