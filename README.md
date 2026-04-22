# Rocket Express (Challenge)

Microservicio REST en Node.js + TypeScript para gestionar el manifiesto de carga de naves espaciales. El sistema determina si una nave puede despegar según el peso total y el tipo de materiales cargados.

---

## Levantar el proyecto

### Requisitos

- Node.js v18 o superior
- Ultimamente estoy usando pnpm, para instalarlo podes usar `npm install -g pnpm`

### Pasos

```bash
# Clonar el repositorio o copiar la carpeta del proyecto que te envie
git clone <URL_DEL_REPO>
cd Rocket-Express

# Instalar dependencias
pnpm install

# Iniciar el servidor en modo desarrollo
pnpm dev
```

El servidor queda disponible en `http://localhost:3000`.

Por defecto usa el puerto 3000. Si querés cambiarlo, podes hacerlo midificando el puerto en src/server.ts o creando un archivo `.env` en la raíz del proyecto con la variable `PORT`, pero como es un challenge no creo que sea necesaria la variable de entorno.

---

## Cómo probar la API

El único endpoint es:

```
POST http://localhost:3000/manifest
Content-Type: application/json
```

### Naves disponibles

| shipId       | Peso máximo |
|--------------|-------------|
| orion        | 1.000 kg    |
| enterprise   | 5.000 kg    |
| discovery    | 10.000 kg   |

### Reglas de negocio

- Cada nave tiene un límite de peso total.
- Si hay más de 2 elementos de tipo `RAD`, el peso máximo se reduce un 15%.
- Si hay elementos `BIO` y `RAD` al mismo tiempo, el manifiesto se rechaza salvo que haya exactamente el doble de `GEN` que de `BIO`.

---

### Ejemplos

Para probarlo levantá el servidor con `pnpm dev` y en Postman usá:

`POST http://localhost:3000/manifest`

En la pestaña Body seleccioná `raw` y el tipo `JSON`, después pegá cualquiera de los ejemplos de abajo.

Los posibles resultados son:

- Carga normal dentro del limite
- Mas de 2 RAD, se reduce el limite de peso
- Bio-Hazard rechazado (sin suficientes GEN)
- Bio-Hazard aprobado (doble de GEN que BIO)
- Exceso de peso
- Nave no encontrada
- Datos inválidos

---

#### Carga normal dentro del limite

```json
{
  "shipId": "orion",
  "cargo": [
    { "id": "c1", "weight": 200, "type": "GEN" },
    { "id": "c2", "weight": 300, "type": "GEN" }
  ]
}
```

Respuesta `200`:
```json
{
  "message": "Manifiesto procesado exitosamente",
  "shipId": "orion",
  "totalWeight": 500,
  "allowedWeight": 1000,
  "status": "READY_FOR_TAKEOFF"
}
```

---

#### Mas de 2 RAD, se reduce el limite de peso

```json
{
  "shipId": "enterprise",
  "cargo": [
    { "id": "r1", "weight": 500, "type": "RAD" },
    { "id": "r2", "weight": 500, "type": "RAD" },
    { "id": "r3", "weight": 500, "type": "RAD" },
    { "id": "g1", "weight": 100, "type": "GEN" }
  ]
}
```

Respuesta `200`: el límite baja de 5000 a 4250 kg, la carga es 1600 kg, pasa.

---

#### Bio-Hazard rechazado (sin suficientes GEN)

```json
{
  "shipId": "orion",
  "cargo": [
    { "id": "b1", "weight": 100, "type": "BIO" },
    { "id": "r1", "weight": 100, "type": "RAD" }
  ]
}
```

Respuesta `400`:
```json
{
  "status": "REJECTED",
  "error": "Protocolo Bio-Hazard: Se requiere exactamente el doble de elementos GEN que de BIO."
}
```

---

#### Bio-Hazard aprobado (doble de GEN que BIO)

```json
{
  "shipId": "orion",
  "cargo": [
    { "id": "b1", "weight": 100, "type": "BIO" },
    { "id": "r1", "weight": 100, "type": "RAD" },
    { "id": "g1", "weight": 100, "type": "GEN" },
    { "id": "g2", "weight": 100, "type": "GEN" }
  ]
}
```

Respuesta `200`: 1 BIO + 1 RAD + 2 GEN, cumple la condición.

---

#### Exceso de peso

```json
{
  "shipId": "orion",
  "cargo": [
    { "id": "c1", "weight": 999, "type": "GEN" },
    { "id": "c2", "weight": 999, "type": "GEN" }
  ]
}
```

Respuesta `400`:
```json
{
  "status": "REJECTED",
  "error": "Exceso de peso: La carga (1998kg) supera el límite permitido (1000kg)."
}
```

---

#### Nave no encontrada

```json
{
  "shipId": "nave-inexistente",
  "cargo": [
    { "id": "c1", "weight": 100, "type": "GEN" }
  ]
}
```

Respuesta `404`:
```json
{
  "status": "REJECTED",
  "error": "La nave con ID 'nave-inexistente' no existe en nuestra flota."
}
```

---

#### Datos inválidos

```json
{
  "shipId": "",
  "cargo": [
    { "id": "c1", "weight": -50, "type": "NUCLEAR" }
  ]
}
```

Respuesta `400` (tambien muestra errores de validación):
```json
{
  "error": "Error de validación de datos",
  "details": [
    { "path": ["shipId"], "message": "El shipId es obligatorio" },
    { "path": ["cargo", 0, "weight"], "message": "El peso debe ser mayor a 0" },
    { "path": ["cargo", 0, "type"], "message": "El tipo debe ser RAD, BIO o GEN" }
  ]
}
```

---

## Decisiones tomadas

**Arquitectura en capas.** Separé el código en Controller, Service y Repository (que simula la DB). El controller maneja HTTP, el service tiene toda la lógica de negocio separada del controller y el repository se encarga del acceso a datos. De esta forma cada capa tiene una sola responsabilidad y es fácil de modificar sin tocar el resto. Esta es la arquitectura que vengo usando en mis últimos proyectos.

**Repository asíncrono.** El `ShipRepository` usa `async/await` con un `setTimeout` para simular latencia como se solicitó.

**Validación con Zod.** Elegí Zod porque permite definir el esquema una sola vez y TypeScript infiere los tipos automáticamente. El middleware de validación actúa antes de que la petición llegue al controller, así la lógica de negocio siempre recibe datos correctos. Para hacerlo usé algo de IA al igual que para generar los ejemplos (espero que no te moleste).

**Orden de evaluación de reglas.** Primero se ajusta el límite de peso por la penalización de RAD, después se evalúa el protocolo Bio-Hazard, y por último se compara el peso total contra el límite. El orden importa porque la penalización de RAD afecta el límite que se usa en la validación final.

---

## Posibles mejoras

- Endpoint `GET /ships` para que el que lo prueba pueda consultar las naves disponibles.
- Agregar tests unitarios para el servicio y el middleware de validación, como te mencioné, me gustaría aprender más sobre tests.
- Guardar un historial de manifiestos procesados pero requiere una base de datos.
- Dockerizar el proyecto para simplificar el despliegue, actualmente intento aprender más sobre docker.
