# Roble

Sistema web para la gestión de proyectos de mobiliario personalizado con **visualización interactiva en 3D**. Conecta a clientes con carpinteros: el cliente solicita un mueble, revisa y aprueba el diseño en 3D antes de su fabricación, sigue el avance y paga en línea.

Proyecto de titulación de la Tecnología Superior en Desarrollo de Software, Escuela Politécnica Nacional (EPN).

**Demo:** [roblecarpinter.netlify.app](https://roblecarpinter.netlify.app) · **API:** [roble-dgq1.onrender.com](https://roble-dgq1.onrender.com/api/ping)

## Funcionalidades

| Rol | Puede hacer |
| --- | --- |
| **Administrador** | Gestionar usuarios, aprobar o rechazar carpinteros, atender quejas y sugerencias, aplicar sanciones, reasignar proyectos y reembolsar pagos |
| **Carpintero** | Registrarse y subir su CV, gestionar muebles, planos, modelos 3D y proyectos, enviar propuestas de diseño, registrar estados de avance y chatear con el cliente |
| **Cliente** | Registrarse, explorar carpinteros y catálogo, solicitar proyectos, aprobar o rechazar propuestas 3D, seguir el avance, pagar con Stripe, chatear y presentar quejas |

Todos los roles pueden iniciar y cerrar sesión, recuperar su contraseña y editar su perfil. Un carpintero necesita la aprobación del administrador para operar.

## Tecnologías

| Capa | Herramientas |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, Zustand, React Router, Three.js |
| Backend | Node.js, Express 5, Socket.IO |
| Datos y archivos | Firestore (base de datos), Cloudinary (imágenes, PDF y modelos 3D) |
| Seguridad | JWT, bcrypt, Helmet, CORS con lista de orígenes, límite de peticiones |
| Servicios | Stripe (pagos), Resend (correos), Google (inicio de sesión) |
| Despliegue | Render (backend), Netlify (frontend) |

## Estructura

```
Roble/
├── Frontend/          # Aplicación React (Vite)
│   └── src/           # pages, components, routes, services, context
├── backend/           # API REST y chat en tiempo real
│   ├── src/           # routers, controllers, models, middlewares, helpers, sockets
│   ├── scripts/       # crear administrador, migrar datos, probar correo
│   └── test/          # pruebas de integración
└── firebase.json      # emuladores de Firebase
```

## Instalación local

### Requisitos

- Node.js 22 o superior
- Proyecto de Firebase con Firestore (o el emulador, que requiere [Firebase CLI](https://firebase.google.com/docs/cli) y Java)
- Cuentas de Cloudinary, Stripe (modo de prueba), Resend y un Client ID de Google

```bash
git clone https://github.com/Anthon-Chang/Roble.git
cd Roble
```

### Backend

```bash
cd backend
npm install
cp .env.example .env   # completar con tus credenciales
npm run crear-admin    # crea el administrador definido en ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev            # http://localhost:4000
```

Las variables están documentadas en [`backend/.env.example`](backend/.env.example). `JWT_SECRET` es obligatoria: sin ella el servidor no arranca.

Para trabajar sin credenciales de Firebase, descomenta `FIRESTORE_EMULATOR_HOST` y `FIREBASE_PROJECT_ID=demo-roble` en `.env` y ejecuta `firebase emulators:start` en la raíz del repositorio.

### Frontend

```bash
cd Frontend
npm install
npm run dev            # http://localhost:5173
```

Crea `Frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:4000
VITE_GOOGLE_CLIENT_ID=tu_client_id_de_google
VITE_STRAPI_KEY=pk_test_tu_clave_publica_de_stripe
```

> `VITE_STRAPI_KEY` es la clave **pública** de Stripe. Las variables `VITE_*` quedan visibles en el navegador, así que no coloques claves secretas en ellas.

## API

Todas las rutas parten de `/api`. Las rutas privadas esperan el encabezado `Authorization: Bearer <token>`.

| Ruta base | Recurso |
| --- | --- |
| `/auth` | Inicio de sesión con Google y cierre de sesión |
| `/admin` | Administración de usuarios, carpinteros y proyectos |
| `/carpintero` | Cuenta, perfil, CV y listado de aprobados |
| `/cliente` | Cuenta y perfil |
| `/mueble` | Mobiliario |
| `/plans` | Catálogo de planos |
| `/models` | Catálogo de modelos 3D |
| `/proyecto` | Solicitud y gestión de proyectos |
| `/propuesta` | Propuestas de diseño 3D |
| `/estado` | Avances, pagos y reembolsos |
| `/mensaje` | Historial del chat (los mensajes en vivo usan Socket.IO) |
| `/queja` | Quejas y sugerencias |
| `/sancion` | Sanciones a carpinteros |

### Archivos admitidos

| Tipo | Formatos | Tamaño máximo |
| --- | --- | --- |
| Imágenes | JPG, PNG, WebP | 5 MB |
| CV | PDF | 5 MB |
| Modelos 3D | OBJ, GLB, GLTF | 50 MB |

Los modelos GLB y GLTF se comprimen antes de subirse a Cloudinary, cuyo plan gratuito admite hasta 10 MB por archivo.

## Pruebas

```bash
cd backend
npm test
```

Las pruebas de integración usan Firestore y Cloudinary simulados, por lo que no necesitan credenciales.

## Autores

- **Andre (Anthon) Chang** — [@Anthon-Chang](https://github.com/Anthon-Chang) · componente backend
- **Roger Grefa** — integrante del equipo de desarrollo

## Capturas

<img width="1910" height="1035" alt="image" src="https://github.com/user-attachments/assets/d4df85bf-881c-4e37-b2bc-a9ef0010067a" />

<img width="1910" height="1035" alt="image" src="https://github.com/user-attachments/assets/f6b1dbb2-83c3-4494-870c-4dbe77fd7519" />

<img width="1910" height="1035" alt="image" src="https://github.com/user-attachments/assets/289a8f11-1464-458b-becd-c8788c881c56" />

<img width="1910" height="1347" alt="image" src="https://github.com/user-attachments/assets/3365a1d2-440e-4413-9c2f-d360be5be669" />

<img width="1910" height="1035" alt="image" src="https://github.com/user-attachments/assets/022c2fdd-474f-4f7c-a3cd-31bba98b7224" />

<img width="1910" height="1135" alt="image" src="https://github.com/user-attachments/assets/26e458ac-39a3-4f65-8948-591a12bc3153" />

<img width="1910" height="1135" alt="image" src="https://github.com/user-attachments/assets/0e194e0d-e189-4806-8280-0d16462a41a6" />

<img width="1910" height="1135" alt="image" src="https://github.com/user-attachments/assets/9dd697b2-2d9c-4e1b-b38f-8f975a049f04" />

<img width="1910" height="1102" alt="image" src="https://github.com/user-attachments/assets/ba1c7450-c488-40c8-a4f1-a0508b3b1d7a" />

<img width="1910" height="1367" alt="image" src="https://github.com/user-attachments/assets/3546a9e9-12f0-4def-bce2-083aed720e81" />

<img width="1910" height="922" alt="image" src="https://github.com/user-attachments/assets/f488e79c-0043-45a2-a149-9cc2cc1b4179" />

<img width="1910" height="1765" alt="image" src="https://github.com/user-attachments/assets/3580aaf6-94f6-4559-92fc-5588d74fae13" />
