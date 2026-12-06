# CRUD Productos — API NestJS

API REST para gestión de productos con autenticación JWT. Construida con **NestJS**, **MySQL**, **Drizzle ORM** y documentada con **Swagger**.

---

## Características

- Registro, login y logout de usuarios
- Contraseñas hasheadas con **bcrypt**
- Autenticación **JWT** (Bearer Token)
- CRUD completo de productos (protegido con JWT)
- Validación de DTOs con `class-validator`
- Prefijo global `/api`
- Documentación interactiva en Swagger
- CORS habilitado para `http://localhost:4200` (Angular u otro frontend)
- Seed de datos demo (usuario admin + productos de ejemplo)

---

## Stack tecnológico

| Tecnología | Uso |
|---|---|
| NestJS 11 | Framework backend |
| TypeScript | Lenguaje |
| MySQL | Base de datos |
| Drizzle ORM | ORM / esquema / migraciones |
| Passport + JWT | Autenticación |
| bcrypt | Hash de contraseñas |
| Swagger (`@nestjs/swagger`) | Documentación de la API |
| class-validator / class-transformer | Validación de requests |

---

## Requisitos previos

- **Node.js** 18+ (recomendado LTS)
- **npm**
- **MySQL** 8+ en ejecución local o remota
- Cliente HTTP (Swagger UI, Postman, Insomnia, curl, etc.)

---

## Estructura del proyecto

```text
src/
├── auth/                 # Módulo de autenticación
│   ├── dto/              # LoginDto, RegisterDto
│   ├── guards/           # JwtAuthGuard
│   ├── strategies/       # JwtStrategy
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── products/             # Módulo CRUD de productos
│   ├── dto/              # CreateProductDto, UpdateProductDto
│   ├── products.controller.ts
│   ├── products.service.ts
│   └── products.module.ts
├── database/             # Provider del pool MySQL + Drizzle
├── db/
│   ├── schema.ts         # Tablas users y products
│   └── seed.ts           # Datos iniciales
├── app.module.ts
├── app.controller.ts
├── app.service.ts
└── main.ts               # Bootstrap, CORS, Swagger, ValidationPipe
```

---

## Instalación paso a paso

### 1. Clonar e instalar dependencias

```bash
git clone <url-del-repositorio>
cd crud_productos
npm install
```

### 2. Configurar variables de entorno

Copia el archivo de ejemplo:

```bash
cp .env.example .env
```

En Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

Edita `.env` con tus valores:

```env
PORT=3000
DATABASE_URL=mysql://root:TU_PASSWORD@localhost:3306/crud_productos
JWT_SECRET=CAMBIAR_ESTE_SECRETO
JWT_EXPIRES_IN=1d
```

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `DATABASE_URL` | Cadena de conexión MySQL | `mysql://usuario:password@host:3306/nombre_bd` |
| `JWT_SECRET` | Secreto para firmar tokens (cámbialo en producción) | cadena larga y aleatoria |
| `JWT_EXPIRES_IN` | Expiración del token JWT | `1d`, `12h`, `3600s` |

> **Importante:** no subas el archivo `.env` al repositorio. Ya debería estar en `.gitignore`.

### 3. Crear la base de datos

En MySQL:

```sql
CREATE DATABASE crud_productos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Crear / sincronizar tablas

Puedes usar **push** (rápido en desarrollo) o **migrate** (recomendado si vas a versionar cambios de esquema):

```bash
# Sincroniza el schema.ts directamente con MySQL (desarrollo)
npm run db:push

# O bien: generar migración + aplicar
npm run db:generate
npm run db:migrate
```

### 5. Cargar datos demo (opcional pero recomendado)

```bash
npm run db:seed
```

Esto crea (o actualiza) el usuario demo y productos de ejemplo si aún no existen.

**Credenciales de prueba:**

| Campo | Valor |
|---|---|
| Correo | `correo@mail.com` |
| Password | `Admin123456` |

### 6. Ejecutar la API

```bash
# Desarrollo con recarga automática (recomendado)
npm run start:dev

# Una sola ejecución
npm run start

# Producción
npm run build
npm run start:prod
```

Al iniciar verás algo como:

- API: [http://localhost:3000/api](http://localhost:3000/api)
- Swagger: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

---

## Scripts disponibles

| Script | Descripción |
|---|---|
| `npm run start` | Inicia la app una vez |
| `npm run start:dev` | Desarrollo con watch |
| `npm run start:debug` | Desarrollo con debugger |
| `npm run start:prod` | Ejecuta el build de producción |
| `npm run build` | Compila TypeScript a `dist/` |
| `npm run db:push` | Empuja el schema a MySQL |
| `npm run db:generate` | Genera archivos de migración Drizzle |
| `npm run db:migrate` | Aplica migraciones |
| `npm run db:studio` | Abre Drizzle Studio |
| `npm run db:seed` | Inserta / actualiza datos demo |
| `npm run lint` | ESLint |
| `npm run test` | Tests unitarios |
| `npm run test:e2e` | Tests end-to-end |
| `npm run test:cov` | Cobertura de tests |

---

## Modelo de datos

### Tabla `users`

| Columna | Tipo | Notas |
|---|---|---|
| `id` | INT | PK, autoincrement |
| `nombre` | VARCHAR(150) | Obligatorio |
| `correo` | VARCHAR(180) | Único, obligatorio |
| `password_hash` | VARCHAR(255) | Hash bcrypt |
| `direccion` | VARCHAR(255) | Opcional |
| `created_at` | TIMESTAMP | Default now |
| `updated_at` | TIMESTAMP | Auto update |

### Tabla `products`

| Columna | Tipo | Notas |
|---|---|---|
| `id` | INT | PK, autoincrement |
| `nombre` | VARCHAR(150) | Obligatorio |
| `precio` | DECIMAL(10,2) | Obligatorio |
| `descripcion` | TEXT | Opcional |
| `cantidad` | INT | Default `0` |
| `created_at` | TIMESTAMP | Default now |
| `updated_at` | TIMESTAMP | Auto update |

---

## Endpoints de la API

Prefijo global: **`/api`**

### Auth — `/api/auth`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/api/auth/register` | No | Registrar usuario |
| `POST` | `/api/auth/login` | No | Iniciar sesión y obtener JWT |
| `POST` | `/api/auth/logout` | Bearer JWT | Cerrar sesión (el cliente debe borrar el token) |

#### Registrar usuario

```http
POST /api/auth/register
Content-Type: application/json

{
  "nombre": "Juan Perez",
  "correo": "juan@mail.com",
  "password": "12345678",
  "direccion": "Bogotá, Colombia"
}
```

Validaciones:

- `nombre`: string, mínimo 3 caracteres
- `correo`: email válido
- `password`: string, mínimo 6 caracteres
- `direccion`: opcional

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "correo": "correo@mail.com",
  "password": "Admin123456"
}
```

Respuesta típica:

```json
{
  "message": "Login correcto",
  "access_token": "<JWT>",
  "user": {
    "id": 1,
    "nombre": "Administrador",
    "correo": "correo@mail.com",
    "direccion": "Bogotá, Colombia"
  }
}
```

Usa el `access_token` en las rutas protegidas:

```http
Authorization: Bearer <JWT>
```

#### Logout

```http
POST /api/auth/logout
Authorization: Bearer <JWT>
```

Como el JWT es stateless, el backend confirma el cierre de sesión y el cliente debe eliminar el token localmente.

---

### Products — `/api/products` (todas requieren JWT)

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/products` | Crear producto |
| `GET` | `/api/products` | Listar productos |
| `GET` | `/api/products/:id` | Obtener producto por ID |
| `PATCH` | `/api/products/:id` | Actualizar producto (parcial) |
| `DELETE` | `/api/products/:id` | Eliminar producto |

#### Crear producto

```http
POST /api/products
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "nombre": "Teclado mecánico",
  "precio": 129.9,
  "descripcion": "Teclado RGB para programación",
  "cantidad": 10
}
```

Validaciones:

- `nombre`: string, mínimo 2 caracteres
- `precio`: número ≥ 0, máx. 2 decimales
- `descripcion`: opcional
- `cantidad`: entero ≥ 0

#### Actualizar producto

```http
PATCH /api/products/1
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "precio": 99.9,
  "cantidad": 8
}
```

Todos los campos son opcionales (`PartialType` de `CreateProductDto`).

---

### Health / raíz

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api` | Mensaje de bienvenida del `AppController` |

---

## Swagger

Documentación interactiva:

**[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

Pasos recomendados:

1. Ejecuta `POST /auth/login` con el usuario demo
2. Copia el `access_token`
3. Pulsa **Authorize** en Swagger e ingresa: `Bearer <token>` (o solo el token, según indique la UI)
4. Prueba los endpoints de productos

---

## Flujo típico de uso

```text
1. npm run db:push
2. npm run db:seed
3. npm run start:dev
4. Login en /api/auth/login
5. Usar access_token en /api/products
```

Ejemplo con `curl` (login + listar productos):

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"correo\":\"correo@mail.com\",\"password\":\"Admin123456\"}"

# Listar productos (reemplaza <TOKEN>)
curl http://localhost:3000/api/products ^
  -H "Authorization: Bearer <TOKEN>"
```

En bash/macOS/Linux usa `\` en lugar de `^` para continuar líneas.

---

## CORS

La API permite origen:

- `http://localhost:4200`

Métodos: `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`  
Headers: `Content-Type`, `Accept`, `Authorization`

Si tu frontend corre en otro puerto/origen, actualiza la configuración en `src/main.ts`.

---

## Validación global

En `main.ts` se usa `ValidationPipe` con:

- `whitelist: true` — elimina propiedades no declaradas en el DTO
- `forbidNonWhitelisted: true` — rechaza requests con campos extras
- `transform: true` — transforma tipos (útil para números en productos)

---

## Seguridad (notas)

- Las contraseñas **nunca** se guardan en texto plano; se hashean con bcrypt
- Protege `JWT_SECRET` y `DATABASE_URL`; no los subas al repo
- En producción usa un `JWT_SECRET` fuerte y distinto al de desarrollo
- Los endpoints de productos requieren JWT válido
- El usuario demo (`correo@mail.com`) es solo para pruebas; cámbialo o elimínalo en entornos reales

---

## Solución de problemas

| Problema | Posible causa / solución |
|---|---|
| `DATABASE_URL no está configurada` | Falta `.env` o la variable no está definida |
| Error de conexión MySQL | Verifica que MySQL esté activo, usuario/password y que exista la BD |
| `JWT_SECRET no está configurado` | Agrégalo en `.env` |
| `401 Unauthorized` en productos | Token ausente, inválido o expirado; vuelve a hacer login |
| `409 Conflict` al registrar | El correo ya existe |
| Tablas no existen | Ejecuta `npm run db:push` o las migraciones |
| No puedo entrar con el demo | Ejecuta `npm run db:seed` |

---

## Licencia

Proyecto de práctica / demostración. Ajusta la licencia según tus necesidades.
