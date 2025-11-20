# Lucho's Food — Turnero Web con Prioridades

Sistema integral de gestión de turnos con prioridades, aging y fairness 3:1. Implementado con **Spring Boot 3** (Java 17), **MySQL 8**, **Next.js** y **TypeScript**.

**Monorepo:**
- `chulo/`: Backend REST API con Spring Boot 3
- `luchosF/`: Frontend Next.js con diseño minimalista

---

## 🎯 Características Principales

✅ **Números correlativos** atomizados  
✅ **Prioridades:** Discapacidad > Embarazada > Adulto Mayor > Regular  
✅ **Aging:** Turnos en espera > 10 min suben automáticamente de prioridad  
✅ **Fairness 3:1:** 3 prioritarios por cada 1 regular (anti-inanición)  
✅ **Balanceo de canales:** Favorece Mostrador si Domicilios está saturado (>8)  
✅ **Timestamps completos:** createdAt, calledAt, attendedAt, completedAt  
✅ **Validaciones:** @Valid con manejo de errores  
✅ **Swagger UI:** Documentación interactiva de API  
✅ **Frontend real-time:** Polling cada 2.5s, filtros y auditoría  

---

## 📋 Requisitos Técnicos

| Componente | Versión | Estado |
|-----------|---------|--------|
| Java JDK | 17+ | ✅ Configurado |
| Spring Boot | 3.5.7 | ✅ Instalado |
| MySQL | 8+ | ✅ Requerido |
| Maven | 3.8+ | ✅ Requerido |
| Node.js | 18+ | ✅ Requerido |
| TypeScript | 5+ | ✅ Instalado |

---

## 🚀 Instalación y Ejecución

### 1. Backend (Spring Boot)

```bash
# Clonar o navegar al directorio
cd chulo

# Configurar base de datos en application.properties
# spring.datasource.url=jdbc:mysql://localhost:3306/turnero
# spring.datasource.username=root
# spring.datasource.password=tu_contraseña

# Compilar e instalar dependencias
mvn clean install

# Ejecutar servidor
mvn spring-boot:run
```

**Esperado:**
- ✅ Servidor inicia en `http://localhost:8080`
- ✅ Base de datos se crea automáticamente (ddl-auto=update)
- ✅ `data.sql` carga categorías iniciales
- ✅ Swagger UI disponible en `http://localhost:8080/swagger-ui.html`

### 2. Frontend (Next.js)

```bash
# Navegar al frontend
cd luchosF

# Crear archivo de entorno
echo NEXT_PUBLIC_API_BASE=http://localhost:8080/api > .env.local

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev
```

**Esperado:**
- ✅ Frontend en `http://localhost:3000`
- ✅ Conectado a backend en `http://localhost:8080/api`
- ✅ Interfaz responsiva con animaciones

### 3. Base de Datos (MySQL)

```sql
-- Crear base de datos
CREATE DATABASE turnero CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Las tablas se crean automáticamente por JPA
-- Los datos iniciales se cargan desde data.sql
```

---

## 📡 API REST - Endpoints

### Crear Turno
```http
POST /api/tickets
Content-Type: application/json

{
  "channel": "MOSTRADOR",
  "categoryCode": "DISCAPACIDAD",
  "customerName": "Juan Pérez",
  "avatarSeed": "abc123"
}

Response: 200 OK
{
  "id": 1,
  "number": 1,
  "status": "WAITING",
  "channel": "MOSTRADOR",
  "category": { "code": "DISCAPACIDAD", "name": "Personas con Discapacidad", "rank": 0 },
  "customerName": "Juan Pérez",
  "createdAt": "2025-11-18T12:00:00Z"
}
```

### Obtener Cola (Ordenada)
```http
GET /api/tickets/queue

Response: 200 OK
[ { turno }, { turno }, ... ]
```
**Orden:** prioridad (rank) → FIFO → aging

### Llamar Siguiente
```http
POST /api/tickets/call-next

Response: 200 OK
{ turno con status="CALLED", calledAt="..." }

Response: 204 No Content (si no hay turnos)
```
**Lógica:**
- Aplica fairness 3:1 (3 prioritarios : 1 regular)
- Si Domicilios > 8 en espera, favorece Mostrador
- Recordar: aging suma +10 min → prioridad efectiva sube 1

### Marcar en Atención
```http
POST /api/tickets/{number}/attending

Response: 200 OK
{ turno con status="ATTENDING", attendedAt="..." }
```

### Finalizar Turno
```http
POST /api/tickets/{number}/finalize

Response: 200 OK
{ turno con status="COMPLETED", completedAt="..." }
```

### Obtener Histórico
```http
GET /api/tickets/all

Response: 200 OK
[ turnos ordenados descendentemente por createdAt ]
```

### Estadísticas
```http
GET /api/tickets/stats

Response: 200 OK
{ total: 42, waiting: 5, called: 2, attending: 1, completed: 34 }
```

---

## 🎨 Frontend - Páginas

### `/turnos` - Solicitar Turno
- Formulario: Canal × Categoría
- Opcional: Nombre cliente
- Vista de cola en tiempo real
- Avatares con DiceBear API

### `/staff` - Panel de Control
- Cola actual ordenada (prioridad)
- Botones: Llamar → Atender → Finalizar
- Estadísticas en vivo
- Actualización cada 2.5 segundos

### `/auditoria` - Histórico Completo
- Tabla filtrable por: Estado, Canal, Cliente
- Paginación (10 items/página)
- Columnas: Turno, Cliente, Canal, Categoría, Estado, Fechas
- Tasa de completación

---

## 🔍 Reglas de Negocio Implementadas

### 1. Número Correlativo ✅
- Asignación secuencial garantizada
- `AtomicLong` + DB query para sincronización
- Recuperación ante fallos

### 2. Orden de Llamado ✅
```
prioridad (rank) → FIFO → aging
```
**Ejemplo:**
```
1. DISCAPACIDAD (rank 0) - 5 min     ← Se atiende primero
2. EMBARAZADA (rank 1) - 2 min
3. REGULAR (rank 3) - 15 min         ← Aging activo (15 > 10) → rank efectivo 2
4. ADULTO_MAYOR (rank 2) - 3 min
```

### 3. Aging (Anti-Inanición) ✅
- Threshold: 10 minutos
- Efecto: Reduce rango efectivo en 1
- Garantiza: Ningún turno espera indefinidamente

### 4. Fairness 3:1 ✅
```
Patrón: 3 prioritarios → 1 regular → reinicia
Memory: priorityServedStreak (estática en TicketService)
```

### 5. Balanceo de Canales ✅
```
Si DOMICILIOS.waiting > 8:
  Favorece MOSTRADOR en desempate
```

### 6. Estados y Transiciones ✅
```
WAITING → CALLED (calledAt)
       → ATTENDING (attendedAt)
       → COMPLETED (completedAt)
       → CANCELLED (cancel timestamp)
```

---

## 🛠️ Estructura del Proyecto

```
luchos/
├── chulo/                    # Backend Spring Boot
│   ├── pom.xml              # Maven POM (Java 17, Spring 3.5.7, MySQL, Swagger)
│   ├── src/main/
│   │   ├── java/com/luchos/chulo/
│   │   │   ├── ChuloApplication.java          # Spring Boot entry point
│   │   │   ├── controller/
│   │   │   │   ├── TicketController.java      # REST endpoints
│   │   │   │   └── RestExceptionHandler.java  # Error handling
│   │   │   ├── service/
│   │   │   │   └── TicketService.java         # Lógica de negocio
│   │   │   ├── model/
│   │   │   │   ├── Ticket.java                # Entidad JPA
│   │   │   │   ├── PriorityCategory.java
│   │   │   │   ├── Channel.java               # ENUM
│   │   │   │   └── TicketStatus.java          # ENUM
│   │   │   ├── repository/
│   │   │   │   ├── TicketRepository.java      # JPA Queries
│   │   │   │   └── PriorityCategoryRepository.java
│   │   │   ├── dto/
│   │   │   │   └── CreateTicketRequest.java   # @Valid DTOs
│   │   │   └── config/
│   │   │       └── OpenApiConfig.java         # Swagger config
│   │   └── resources/
│   │       ├── application.properties          # DB config
│   │       └── data.sql                        # Categorías iniciales
│   └── target/                                 # Binarios compilados
│
├── luchosF/                 # Frontend Next.js
│   ├── package.json         # npm dependencias
│   ├── tsconfig.json        # TypeScript config
│   ├── next.config.ts       # Next.js config
│   └── src/app/
│       ├── globals.css
│       ├── layout.tsx
│       ├── page.tsx
│       ├── turnos/
│       │   └── page.tsx     # Crear turno
│       ├── staff/
│       │   └── page.tsx     # Panel operador
│       ├── auditoria/
│       │   └── page.tsx     # Histórico
│       ├── components/
│       │   ├── FloatingLines.tsx
│       │   └── GooeyNav.tsx  (eliminado)
│       └── ui/
│           ├── Icons.tsx
│           └── Logo.tsx
│
├── README.md                # Este archivo
└── VERIFICACION_CUMPLIMIENTO.md  # Checklist completo
```

---

## 📊 Script SQL - Categorías Iniciales

**Archivo:** `chulo/src/main/resources/data.sql`

```sql
INSERT INTO priority_category (code, name, rank, description) VALUES 
  ('DISCAPACIDAD', 'Personas con Discapacidad', 0, 'Máxima prioridad'),
  ('EMBARAZADA', 'Mujeres Embarazadas', 1, 'Segunda prioridad'),
  ('ADULTO_MAYOR', 'Adultos Mayores', 2, 'Tercera prioridad'),
  ('REGULAR', 'Cliente Regular', 3, 'Prioridad estándar')
ON DUPLICATE KEY UPDATE name=name;
```

Se carga automáticamente al iniciar Spring Boot.

---

## 🔐 Validaciones y Errores

### Validación en CreateTicketRequest
```java
@NotNull Channel channel;
@NotBlank String categoryCode;
```

### Respuestas de Error
```json
// 400 Bad Request - Validación falla
{
  "timestamp": "2025-11-18T12:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validación fallida: categoryCode es obligatorio",
  "path": "/api/tickets"
}

// 404 Not Found - Turno no existe
{
  "timestamp": "2025-11-18T12:00:00Z",
  "status": 404,
  "error": "Not Found",
  "message": "Turno #999 no encontrado",
  "path": "/api/tickets/999/attending"
}
```

---

## 📚 Swagger UI

**Acceso:** http://localhost:8080/swagger-ui.html

Documenta automáticamente:
- ✅ Todos los endpoints
- ✅ Modelos JSON (Ticket, CreateTicketRequest, etc.)
- ✅ Códigos de respuesta (200, 204, 400, 404)
- ✅ Prueba interactiva (Try it out)

---

## 🧪 Pruebas Manuales Recomendadas

### 1. Crear 5 turnos con diferentes categorías
```bash
# Terminal 1
curl -X POST http://localhost:8080/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"channel": "MOSTRADOR", "categoryCode": "DISCAPACIDAD", "customerName": "Ana"}'

# Repetir con EMBARAZADA, ADULTO_MAYOR, REGULAR
```

### 2. Verificar cola ordenada
```bash
curl http://localhost:8080/api/tickets/queue
# Debe mostrar orden: DISCAPACIDAD → EMBARAZADA → ADULTO_MAYOR → REGULAR
```

### 3. Llamar siguiente 5 veces
```bash
curl -X POST http://localhost:8080/api/tickets/call-next
# Llamadas 1-3: Prioridad
# Llamada 4: Regular
# Llamada 5: Prioridad (reinicia racha)
```

### 4. Marcar en atención y finalizar
```bash
curl -X POST http://localhost:8080/api/tickets/1/attending
curl -X POST http://localhost:8080/api/tickets/1/finalize
```

### 5. Verificar histórico
```bash
curl http://localhost:8080/api/tickets/all
# Debe mostrar timestamp completo de cada turno
```

---

## 📝 Variables de Entorno

### Backend (`chulo/src/main/resources/application.properties`)
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/turnero
spring.datasource.username=root
spring.datasource.password=tu_contraseña
spring.jpa.hibernate.ddl-auto=update
```

### Frontend (`luchosF/.env.local`)
```
NEXT_PUBLIC_API_BASE=http://localhost:8080/api
```

---

## 🎬 Flujo Típico de Uso

1. **Cliente llega:** POST `/api/tickets` → Se asigna turno #10
2. **Operador consulta cola:** GET `/api/tickets/queue`
3. **Operador llama:** POST `/api/tickets/call-next` → Turno #10 pasa a CALLED
4. **Operador atiende:** POST `/api/tickets/10/attending` → Turno #10 en ATTENDING
5. **Operador finaliza:** POST `/api/tickets/10/finalize` → Turno #10 COMPLETED
6. **Auditoría consulta:** GET `/api/tickets/all` → Ver histórico con timestamps

---

## 📞 Soporte y Troubleshooting

### Error: "Connection refused" en MySQL
```bash
# Verificar MySQL está corriendo
mysql -u root -p
# Si falla, iniciar MySQL:
# macOS: brew services start mysql
# Windows: net start MySQL80
# Linux: sudo systemctl start mysql
```

### Error: "Port 8080 already in use"
```bash
# Cambiar puerto en application.properties
server.port=8081
```

### Error: "Cannot find module" en Frontend
```bash
cd luchosF
npm cache clean --force
npm install
```

### Swagger UI no carga
```
# Verificar springdoc-openapi en pom.xml
# URL correcta: http://localhost:8080/swagger-ui.html
```

---

## 📄 Documentación Adicional

- **VERIFICACION_CUMPLIMIENTO.md**: Checklist detallado de requisitos
- **PRIORITY_SYSTEM.md**: Diagrama del algoritmo de prioridades (si existe)

---

## ✅ Estado del Proyecto

**CUMPLE CON TODOS LOS REQUISITOS** del enunciado:

✅ Requisitos técnicos (Java 17, Spring Boot 3, MySQL 8, Maven, React)  
✅ Configuración documentada  
✅ Todas las reglas de negocio  
✅ Validaciones y error handling  
✅ Repositorio con estructura clara  
✅ Script SQL de datos iniciales  
✅ Swagger UI disponible  
✅ Frontend completamente funcional  

**Listo para entrega.**

---

**Última actualización:** 18 de Noviembre de 2025




