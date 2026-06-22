# Documentación PC4 — Capa 2: Backend
## Sistema de Semáforo Inteligente | Av. Faucett × Av. Argentina, Callao

**Fecha:** 22 de junio de 2026
**Integrantes:** Ernesto Caldas (U202412543) · Loana Rodríguez (U202115571) · Jersson Aguilar (U20231E612)
**Curso:** Redes y Protocolos de Comunicaciones — Sección 17828, UPC
**Docente:** Jose Luis Soncco Alvarez

---

## 1. Módulo desarrollado

Se implementó la **Capa 2 — Lógica de Aplicación (Backend)** de la arquitectura 3-tier del sistema, correspondiente al **Servidor APP** (`192.168.100.50`, puerto 3000). Esta capa recibe peticiones HTTP del dashboard React (Capa 1), aplica la lógica de negocio del control semafórico adaptativo y del módulo de priorización de emergencias, y consulta o modifica el estado de los datos persistidos en la Capa 3.

Para esta fase de prototipo (PC4), los datos de la Capa 3 (MySQL 8.4) son simulados mediante un módulo de estado en memoria (`data/estado.js`), el cual replica fielmente la estructura de las 9 tablas relacionales del DER. Esta decisión permite demostrar el comportamiento completo del sistema sin requerir una instancia de base de datos activa. Cada repositorio incluye comentarios con las consultas SQL equivalentes que se ejecutarían en producción contra el Servidor BD (`192.168.100.30`).

---

## 2. Tecnologías utilizadas

| Componente | Tecnología | Versión |
|---|---|---|
| Entorno de ejecución | Node.js | 20 LTS |
| Framework web | Express.js | 4.x |
| Patrón de diseño | Repository Pattern | — |
| Datos simulados | In-memory (data/estado.js) | — |
| Esquema de BD real | MySQL | 8.4 (schema.sql) |
| Hot reload desarrollo | Nodemon | 3.x |
| CORS | cors | 2.8.x |

---

## 3. Patrón de diseño: Repository Pattern

La arquitectura interna del backend sigue el **Repository Pattern**, que separa la lógica de negocio del acceso a datos en cuatro capas con responsabilidades bien definidas:

```
Petición HTTP (Postman / Dashboard React)
        |
  routes/*.js        --> define el método HTTP (GET/POST) y la URL exacta
        |
  controllers/*.js   --> valida la entrada, orquesta la lógica, devuelve JSON
        |
  repositories/*.js  --> abstrae el acceso a datos (hoy: memoria / futuro: MySQL)
        |
  data/estado.js     --> estado global simulado (reemplazable por MySQL 8.4)
```

**Ventaja clave para el proyecto:** cuando se conecte MySQL 8.4 real en el Servidor BD (`192.168.100.30`), solo se modifican los archivos `repositories/*.js`. Los controllers, rutas y lógica de negocio no cambian.

---

## 4. Estructura del proyecto

```
Redes_back/
|-- package.json               (dependencias: express, cors, nodemon)
|-- server.js                  (entrada principal, inicia en puerto 3000)
|-- app.js                     (configuración Express + montaje de rutas)
|
|-- data/
|   `-- estado.js              (BD simulada en memoria: 36 sensores + estado)
|
|-- repositories/              (acceso a datos con queries MySQL comentados)
|   |-- semaforosRepository.js
|   |-- sensoresRepository.js
|   |-- traficoRepository.js
|   |-- emergenciasRepository.js
|   |-- calidadAireRepository.js
|   |-- vmsRepository.js
|   |-- interseccionRepository.js
|   `-- sistemaRepository.js
|
|-- controllers/               (lógica HTTP, validaciones, respuestas JSON)
|   |-- semaforosController.js
|   |-- sensoresController.js
|   |-- traficoController.js
|   |-- emergenciasController.js
|   |-- calidadAireController.js
|   |-- vmsController.js
|   |-- interseccionController.js
|   `-- sistemaController.js
|
|-- routes/                    (definición de los 27 endpoints)
|   |-- semaforos.js
|   |-- sensores.js
|   |-- trafico.js
|   |-- emergencias.js
|   |-- calidadAire.js
|   |-- vms.js
|   |-- interseccion.js
|   `-- sistema.js
|
`-- database/
    `-- schema.sql             (9 tablas MySQL + seed data)
```

---

## 5. Datos simulados — data/estado.js

El archivo replica la estructura completa de las 9 tablas del DER:

| Tabla MySQL | Dato en memoria | Contenido |
|---|---|---|
| intersecciones | estado.interseccion | Nombre, coordenadas GPS, flujo diario |
| fases_semaforo | estado.fases | 5 fases con duración en segundos |
| estado_semaforo | estado.semaforo | Fase activa, modo emergencia, tiempo restante |
| sensores | estado.sensores | Los 36 dispositivos IoT con IP y última lectura |
| lecturas_sensor | Actualizado en sensoresRepository | Telemetría en tiempo real |
| emergencias | estado.historialEmergencias | Registro histórico de emergencias |
| estadisticas_trafico | estado.estadisticasDelDia | Totales diarios de vehículos y ajustes |
| calidad_aire | sensores[tipo=SENSOR_CALIDAD_AIRE] | CO2, PM2.5, NO2 por punto cardinal |
| vms_mensajes | sensores[tipo=PANEL_VMS] | Mensaje activo por panel |

### Dispositivos IoT incluidos (36 total — subred 192.168.10.0/24)

| Cantidad | Tipo | Ubicaciones | IPs |
|---|---|---|---|
| 4 | Camara IP vision computacional | N / S / E / O | 192.168.10.11 al .14 |
| 8 | Sensor inductivo vehicular | N-C1, N-C2, S-C1, S-C2, E-C1, E-C2, O-C1, O-C2 | 192.168.10.15 al .22 |
| 4 | Controlador semafórico Swarco NTCIP-1202 | N / S / E / O | 192.168.10.23 al .26 |
| 8 | Semaforo peatonal | Peat. N-1, N-2, S-1, S-2, E-1, E-2, O-1, O-2 | 192.168.10.27 al .34 |
| 4 | Sensor acústico de sirenas (umbral >= 100 dB) | N / S / E / O | 192.168.10.35 al .38 |
| 4 | Sensor de calidad de aire (CO2 / PM2.5 / NO2) | N / S / E / O | 192.168.10.39 al .42 |
| 4 | Controlador panel VMS | N / S / E / O | 192.168.10.43 al .46 |

---

## 6. Endpoints implementados (27 total)

Todos bajo el prefijo `/api/v1/` — base URL: `http://localhost:3000/api/v1`

---

### 6.1 Modulo Semaforos (6 endpoints)

**GET /semaforos/estado**
Devuelve el estado en tiempo real de la intersección: fase activa, modo emergencia, tiempo restante de fase y vehículos por minuto. Es el endpoint principal que consume el dashboard del CCT-Callao.

Respuesta de ejemplo:
```json
{
  "mensaje": "Estado actual de la interseccion Faucett x Argentina",
  "datos": {
    "interseccion": "Av. Elmer Faucett x Av. Argentina",
    "fase_actual": "VERDE_FAUCETT",
    "modo_emergencia": false,
    "tiempo_restante_fase": 25,
    "vehiculos_por_minuto": 140,
    "ciclo_activo": true,
    "ultimo_ajuste": "2026-06-22T15:30:00.000Z"
  }
}
```

---

**GET /semaforos/fases**
Lista el ciclo completo de las 5 fases semafóricas con sus duraciones configuradas.

Respuesta de ejemplo:
```json
{
  "total": 5,
  "fases": [
    { "id_fase": 1, "codigo": "VERDE_FAUCETT",   "duracion_segundos": 45 },
    { "id_fase": 2, "codigo": "AMBAR_FAUCETT",   "duracion_segundos": 5  },
    { "id_fase": 3, "codigo": "VERDE_ARGENTINA", "duracion_segundos": 30 },
    { "id_fase": 4, "codigo": "AMBAR_ARGENTINA", "duracion_segundos": 5  },
    { "id_fase": 5, "codigo": "ROJO_TOTAL",      "duracion_segundos": 0  }
  ]
}
```

---

**POST /semaforos/alerta-emergencia**
Simula la detección de una sirena >= 100 dB. Cambia todas las fases a ROJO TOTAL, registra la emergencia y actualiza los 4 paneles VMS con mensaje de alerta.

Body requerido:
```json
{
  "unidad": "SAMU-07",
  "tipo": "AMBULANCIA",
  "hospital_destino": "Hospital San José",
  "sensor_detector": "SENSOR_ACUSTICO-Norte"
}
```

| Campo | Requerido | Valores válidos |
|---|---|---|
| unidad | SI | Ej: "SAMU-07", "PNP-FAUCETT-03" |
| tipo | NO | AMBULANCIA, PATRULLA_PNP, BOMBEROS |
| hospital_destino | NO | "Hospital San José", "Hospital Alberto Barton" |
| sensor_detector | NO | "SENSOR_ACUSTICO-Norte/Sur/Este/Oeste" |

---

**POST /semaforos/restablecer**
Cierra la emergencia activa, calcula su duración en segundos y retorna el ciclo normal (VERDE_FAUCETT).

Body: `{}`

---

**POST /semaforos/override-fase**
Permite al operador del CCT-Callao cambiar manualmente la fase activa.

Body requerido:
```json
{ "codigo_fase": "VERDE_ARGENTINA" }
```

Valores válidos: `VERDE_FAUCETT` · `AMBAR_FAUCETT` · `VERDE_ARGENTINA` · `AMBAR_ARGENTINA` · `ROJO_TOTAL`

---

**POST /semaforos/ajustar-ciclo**
Recalibra los tiempos de verde por eje. Simula el motor adaptativo que recalcula cada 30 segundos según el diseño del informe.

Body (al menos uno de los dos campos):
```json
{ "verde_faucett": 50, "verde_argentina": 35 }
```

Rango válido para ambos campos: 10 a 120 segundos.

---

### 6.2 Modulo Sensores IoT (4 endpoints)

**GET /sensores**
Lista los 36 dispositivos IoT con IP, tipo, estado (ACTIVO/INACTIVO) y última lectura.
Query param opcional: `?tipo=CAMARA_IP` para filtrar por tipo de sensor.

---

**GET /sensores/tipos**
Resumen agrupado por tipo de sensor con cantidad total y cantidad de activos.

Respuesta de ejemplo:
```json
{
  "total_dispositivos": 36,
  "tipos": [
    { "tipo": "CAMARA_IP",           "cantidad": 4, "activos": 4 },
    { "tipo": "SENSOR_INDUCTIVO",    "cantidad": 8, "activos": 8 },
    { "tipo": "CONTROLADOR_SWARCO",  "cantidad": 4, "activos": 4 },
    { "tipo": "SEMAFORO_PEATONAL",   "cantidad": 8, "activos": 8 },
    { "tipo": "SENSOR_ACUSTICO",     "cantidad": 4, "activos": 4 },
    { "tipo": "SENSOR_CALIDAD_AIRE", "cantidad": 4, "activos": 4 },
    { "tipo": "PANEL_VMS",           "cantidad": 4, "activos": 4 }
  ]
}
```

---

**GET /sensores/:id**
Detalle completo de un sensor por su ID del 1 al 36, incluyendo sus datos más recientes.

Ejemplo: `GET /sensores/1` devuelve la Cámara Norte (192.168.10.11) con conteo de vehículos por categoría.

---

**POST /sensores/lectura**
Simula la llegada de un mensaje MQTT desde un sensor IoT. Actualiza los datos del sensor e incrementa el contador de mensajes procesados.

Body requerido:
```json
{ "id_sensor": 1, "datos": { "vehiculos_detectados": 45 } }
```

---

### 6.3 Modulo Trafico (4 endpoints)

**GET /trafico/flujo**
Flujo vehicular en tiempo real calculado a partir de cámaras y sensores inductivos.

Respuesta de ejemplo:
```json
{
  "flujo": {
    "vehiculos_por_minuto": 140,
    "carriles_con_vehiculo": 4,
    "velocidad_promedio_kmh": 31,
    "nivel_congestion": "MEDIO",
    "detalle_por_punto": [
      { "punto": "Norte", "total": 38, "motos": 8, "autos": 22, "camiones": 8 },
      { "punto": "Sur",   "total": 32, "motos": 6, "autos": 20, "camiones": 6 },
      { "punto": "Este",  "total": 44, "motos": 10,"autos": 28, "camiones": 6 },
      { "punto": "Oeste", "total": 26, "motos": 5, "autos": 17, "camiones": 4 }
    ]
  }
}
```

---

**GET /trafico/estadisticas**
Estadísticas acumuladas del día: total vehículos, hora punta mañana y tarde, tiempo de espera promedio, ajustes de fase y emergencias procesadas.

---

**GET /trafico/historial**
Últimos N vehículos registrados manualmente. Query param: `?limit=50` (default: 20).

---

**POST /trafico/vehiculo**
Registra el paso de un vehículo. Incrementa el contador del día.

Body requerido:
```json
{
  "tipo_vehiculo": "AUTO",
  "punto_entrada": "Norte",
  "velocidad_kmh": 38,
  "carril": 1
}
```

| Campo | Valores válidos |
|---|---|
| tipo_vehiculo | MOTO · AUTO · CAMION · BUS |
| punto_entrada | Norte · Sur · Este · Oeste |

---

### 6.4 Modulo Emergencias (4 endpoints)

**GET /emergencias/historial**
Lista todas las emergencias registradas con unidad, tipo, hospital destino, tiempo de detección y duración en segundos.

---

**GET /emergencias/activa**
Devuelve la emergencia en curso o `null` si no hay ninguna activa. El dashboard del CCT-Callao consulta este endpoint periódicamente.

---

**GET /emergencias/resumen**
Agrupa el historial por tipo de unidad (AMBULANCIA, PATRULLA_PNP, BOMBEROS) con conteo total y duración promedio. Útil para los reportes semanales/mensuales del MPC/MTC.

---

**POST /emergencias/cancelar**
Cancela manualmente la emergencia activa (falsa alarma u override del operador). Devuelve HTTP 400 si no hay emergencia activa.

Body: `{}`

---

### 6.5 Modulo Calidad del Aire (3 endpoints)

El informe especifica que los 4 sensores de calidad de aire miden CO2, PM2.5 y NO2 con una frecuencia de muestreo de cada 60 segundos, y que sus valores se correlacionan con el nivel de congestión vehicular. Están ubicados en los puntos cardinales de la intersección con IPs 192.168.10.39 al 192.168.10.42.

**GET /calidad-aire**
Lecturas actuales de los 4 sensores más el promedio global de la intersección.

Respuesta de ejemplo:
```json
{
  "promedio_global": {
    "co2_ppm_promedio": 424,
    "pm25_ugm3_promedio": 19.4,
    "no2_ugm3_promedio": 43
  },
  "lecturas": [
    { "ubicacion": "Norte", "co2_ppm": 420, "pm25_ugm3": 18.5, "no2_ugm3": 42, "indice_aqi": "BUENO"    },
    { "ubicacion": "Sur",   "co2_ppm": 435, "pm25_ugm3": 22.1, "no2_ugm3": 48, "indice_aqi": "MODERADO" },
    { "ubicacion": "Este",  "co2_ppm": 415, "pm25_ugm3": 16.8, "no2_ugm3": 38, "indice_aqi": "BUENO"    },
    { "ubicacion": "Oeste", "co2_ppm": 428, "pm25_ugm3": 20.3, "no2_ugm3": 45, "indice_aqi": "BUENO"    }
  ]
}
```

Clasificacion del indice AQI calculado automaticamente:

| PM2.5 (ug/m3) | Indice AQI |
|---|---|
| menor o igual a 15 | BUENO |
| 16 a 35 | MODERADO |
| mayor a 35 | MALO |

---

**GET /calidad-aire/:ubicacion**
Lectura de un punto específico. Valores válidos: `Norte` · `Sur` · `Este` · `Oeste`

Ejemplo: `GET /calidad-aire/Norte` devuelve el sensor 192.168.10.39

---

**POST /calidad-aire/lectura**
Registra una nueva lectura ambiental. Simula el ciclo de 60 segundos del sensor.

Body requerido:
```json
{
  "ubicacion": "Norte",
  "co2_ppm": 450,
  "pm25_ugm3": 25.3,
  "no2_ugm3": 55
}
```

---

### 6.6 Modulo Paneles VMS (3 endpoints)

**GET /vms/estado**
Estado de los 4 paneles de mensajería variable con su mensaje actual y nivel de brillo. Durante emergencia muestran "EMERGENCIA — CEDA EL PASO AL VEHICULO DE EMERGENCIA".

---

**POST /vms/mensaje**
Envía un mensaje a un panel específico. Máximo 80 caracteres, se convierte a mayúsculas automáticamente.

Body requerido:
```json
{ "id_sensor": 33, "mensaje": "ACCIDENTE - REDUZCA VELOCIDAD" }
```

| id_sensor | Panel | IP |
|---|---|---|
| 33 | Norte | 192.168.10.43 |
| 34 | Sur | 192.168.10.44 |
| 35 | Este | 192.168.10.45 |
| 36 | Oeste | 192.168.10.46 |

---

**POST /vms/mensaje-global**
Difunde el mismo mensaje a los 4 paneles simultáneamente.

Body requerido:
```json
{ "mensaje": "CIERRE PARCIAL - USE VIAS ALTERNAS" }
```

---

### 6.7 Modulo Interseccion y Sistema (4 endpoints)

**GET /interseccion/info**
Información general de la intersección: coordenadas GPS, velocidad máxima, flujo diario estimado vs real, hospitales próximos con distancia, y datos de arquitectura de red (subredes, protocolo RIPv2, topología Hub-and-Spoke).

---

**GET /sistema/salud**
Health check general de todos los subsistemas. Retorna HTTP 200 si todo está operativo o HTTP 207 si algún sensor está offline.

Respuesta de ejemplo:
```json
{
  "salud": {
    "estado_general": "SALUDABLE",
    "servidor_app": { "ip": "192.168.100.50", "estado": "ACTIVO", "puerto": 3000 },
    "base_datos":   { "ip": "192.168.100.30", "motor": "MySQL 8.4", "estado": "SIMULADO" },
    "greengrass":   { "ip": "192.168.100.40", "estado": "ACTIVO" },
    "dns":          { "ip": "192.168.100.10", "estado": "ACTIVO" },
    "sensores_iot": { "activos": 36, "total": 36, "cobertura_pct": 100 },
    "aws_iot_core": { "region": "sa-east-1", "estado": "SIMULADO", "latencia_ms": 95 }
  }
}
```

---

**GET /sistema/metricas**
Métricas operativas de la sesión actual: uptime del servidor, mensajes MQTT procesados, latencia de emergencias (380ms vs umbral de 500ms del informe), ajustes de fase y fase actual.

---

## 7. Flujo completo de emergencia — ejemplo paso a paso

Demostración del módulo de priorización de emergencias usando los endpoints:

**Paso 1 — Sensor acústico Norte detecta sirena de ambulancia:**
```
POST /api/v1/semaforos/alerta-emergencia
Body: { "unidad": "SAMU-07", "tipo": "AMBULANCIA", "hospital_destino": "Hospital San José" }
```

**Paso 2 — Verificar ROJO TOTAL activo en la intersección:**
```
GET /api/v1/semaforos/estado
Esperado: fase_actual = "ROJO_TOTAL", modo_emergencia = true
```

**Paso 3 — Verificar emergencia registrada en el sistema:**
```
GET /api/v1/emergencias/activa
Esperado: unidad = "SAMU-07", hospital_destino = "Hospital San José"
```

**Paso 4 — Confirmar paneles VMS actualizados:**
```
GET /api/v1/vms/estado
Esperado: mensaje_actual = "EMERGENCIA - CEDA EL PASO AL VEHICULO DE EMERGENCIA"
```

**Paso 5 — Ambulancia cruzó la intersección, restablecer normalidad:**
```
POST /api/v1/semaforos/restablecer
Body: {}
Esperado: fase_actual = "VERDE_FAUCETT", modo_emergencia = false, duracion_segundos registrada
```

---

## 8. Esquema de base de datos — database/schema.sql

Contiene las 9 tablas MySQL del DER con:
- Claves foráneas con integridad referencial
- Índices compuestos `(id_sensor, registrado_en)` en `lecturas_sensor` y `calidad_aire` para consultas de series temporales de alta frecuencia
- Campos ENUM para valores controlados (tipo sensor, fase, índice AQI, estado)
- Datos semilla (INSERT) con la intersección, los 36 sensores, las 5 fases semafóricas y 2 emergencias históricas de ejemplo

Para ejecutarlo en el Servidor BD real (192.168.100.30):
```bash
mysql -u app_semaforo -p semaforo_callao < database/schema.sql
```

---

## 9. Cómo ejecutar el proyecto

```bash
npm install       # instalar dependencias

npm run dev       # modo desarrollo con hot reload (nodemon)
npm start         # modo producción
```

Servidor disponible en: `http://localhost:3000`

---

## 10. Posicion en la arquitectura 3-tier

```
Capa 1 — Presentacion  |  Nginx + React 18  |  192.168.100.20  |  Pendiente
Capa 2 — Aplicacion    |  Node.js + Express |  192.168.100.50  |  Implementado (este modulo)
Capa 3 — Datos         |  MySQL 8.4         |  192.168.100.30  |  schema.sql listo (simulado)
                        |  DynamoDB Local    |  192.168.100.60  |  Simulado
```

Los ~2,000 ciudadanos que consumen la API pública son atendidos por AWS IoT Core en São Paulo (sa-east-1) con latencia de ~380ms, por debajo del umbral crítico de 500ms definido para el módulo de emergencias.

---

## 11. Resumen de todos los endpoints

| N | Metodo | Endpoint | Modulo |
|---|--------|----------|--------|
| 1 | GET | /api/v1/semaforos/estado | Semaforos |
| 2 | GET | /api/v1/semaforos/fases | Semaforos |
| 3 | POST | /api/v1/semaforos/alerta-emergencia | Semaforos |
| 4 | POST | /api/v1/semaforos/restablecer | Semaforos |
| 5 | POST | /api/v1/semaforos/override-fase | Semaforos |
| 6 | POST | /api/v1/semaforos/ajustar-ciclo | Semaforos |
| 7 | GET | /api/v1/sensores | Sensores IoT |
| 8 | GET | /api/v1/sensores/tipos | Sensores IoT |
| 9 | GET | /api/v1/sensores/:id | Sensores IoT |
| 10 | POST | /api/v1/sensores/lectura | Sensores IoT |
| 11 | GET | /api/v1/trafico/flujo | Trafico |
| 12 | GET | /api/v1/trafico/estadisticas | Trafico |
| 13 | GET | /api/v1/trafico/historial | Trafico |
| 14 | POST | /api/v1/trafico/vehiculo | Trafico |
| 15 | GET | /api/v1/emergencias/historial | Emergencias |
| 16 | GET | /api/v1/emergencias/activa | Emergencias |
| 17 | GET | /api/v1/emergencias/resumen | Emergencias |
| 18 | POST | /api/v1/emergencias/cancelar | Emergencias |
| 19 | GET | /api/v1/calidad-aire | Calidad Aire |
| 20 | GET | /api/v1/calidad-aire/:ubicacion | Calidad Aire |
| 21 | POST | /api/v1/calidad-aire/lectura | Calidad Aire |
| 22 | GET | /api/v1/vms/estado | Paneles VMS |
| 23 | POST | /api/v1/vms/mensaje | Paneles VMS |
| 24 | POST | /api/v1/vms/mensaje-global | Paneles VMS |
| 25 | GET | /api/v1/interseccion/info | Interseccion |
| 26 | GET | /api/v1/sistema/salud | Sistema |
| 27 | GET | /api/v1/sistema/metricas | Sistema |
