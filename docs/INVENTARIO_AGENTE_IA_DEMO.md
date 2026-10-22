# Inventario inteligente y agente AgroStock AI (demo)

## 1. Resumen

Se implementó un módulo de inventario por empresa dentro de CropFind. Cada producto del catálogo de la empresa tiene existencias, umbral de alerta, estado, historial de movimientos y configuración de agotado automático.

Un agente llamado **AgroStock AI** monitorea el inventario. Cuando un producto baja de su umbral o llega a cero:

1. Genera una notificación dentro de la plataforma.
2. Genera un mensaje de WhatsApp en modo demo.
3. Abre una conversación guiada para reponer el producto o configurar el agotado automático.

La implementación es funcional en el frontend y usa `localStorage`. No requiere backend, API keys ni servicios externos para la demo.

Ruta del módulo:

```text
/mi-local/inventario
```

Usuario demo recomendado:

```text
Email: agroverde@test.com
Contraseña: demo123
Empresa: AgroVerde SAS
```

---

## 2. Qué se implementó

### Gestión de inventario

- Inventario independiente por empresa, identificado con el `id` del usuario autenticado.
- Catálogo construido con:
  - Productos demo de `src/data/mockData.js` cuyo `companyId` coincide con la empresa.
  - Productos propios guardados en `cropfind_products_<userId>`.
- Stock, umbral, unidad, precio, categoría e imagen por producto.
- Estados:
  - `Saludable`: stock mayor al umbral.
  - `Stock bajo`: stock mayor a cero y menor o igual al umbral.
  - `Sin stock`: stock en cero.
- Acciones:
  - Entrada de inventario.
  - Salida de inventario.
  - Ajuste manual del stock.
  - Cambio de umbral.
  - Reposición con una cantidad.
  - Reposición con varios lotes de cantidades diferentes.
  - Simulación de venta para demostrar la alerta.
  - Marcado manual como agotado.
  - Volver a publicar un producto con stock.
- Historial de movimientos por producto.
- Búsqueda, filtro por estado y filtro por categoría.
- Métricas de productos, stock bajo, agotados y valor total del inventario.
- Configuración de WhatsApp y canales de notificación.
- Botón para restablecer la demo.

### Agente AgroStock AI

- Detecta productos en stock bajo o sin stock.
- Pregunta si el usuario desea reponer.
- Si responde que sí, permite:
  - Una sola cantidad.
  - Varias cantidades o lotes.
- Si responde que no, pregunta si desea activar el agotado automático.
- Ejecuta la acción y confirma el nuevo estado del inventario.
- Genera el mensaje de WhatsApp demo correspondiente.
- Se abre automáticamente una vez por sesión cuando hay alertas.
- También puede abrirse manualmente desde la página, desde cada producto o desde la campana de notificaciones.

### Notificaciones

- Notificación dentro de la app mediante `FollowContext.addNotification`.
- Mensaje de WhatsApp demo guardado en el estado del inventario.
- Vista previa tipo WhatsApp.
- Enlace `wa.me` con el texto precargado.
- Historial de hasta 80 mensajes demo.

### Integración con el marketplace

- Los productos de la empresa autenticada reflejan su stock real en:
  - Catálogo del mercado.
  - Secciones de productos destacados.
  - Descuentos de la semana.
  - Página pública de la tienda.
  - Ficha detallada del producto.
- Si el producto no tiene stock:
  - Se muestra como `Sin stock` o `Agotado`, según la configuración.
  - El botón de añadir al carrito queda deshabilitado.
- Los productos de otras empresas no se modifican porque la demo solo tiene el inventario del usuario actual.

---

## 3. Agentes utilizados

### 3.1 Agente de desarrollo

La implementación de este módulo fue realizada con **opencode**, usando el modelo **deepseek-v4.1-flash-free** como asistente de codificación.

Su trabajo incluyó:

- Exploración de la arquitectura existente.
- Diseño del modelo de datos local.
- Implementación de la capa de inventario.
- Implementación del contexto global.
- Implementación de la página, modales y agente conversacional.
- Integración con marketplace, tienda y notificaciones.
- Verificación con lint y build.

Este agente no se ejecuta dentro de la aplicación. Es la herramienta usada para desarrollar el código.

### 3.2 Agente del producto

El agente que ve el usuario se llama **AgroStock AI** y es un agente determinista basado en reglas, no un LLM.

Características:

- No llama a OpenAI, Anthropic, Gemini ni a ningún proveedor externo.
- No necesita API key.
- No envía datos del inventario a terceros.
- Responde siempre de la misma forma ante la misma entrada, lo que hace la demo reproducible.
- Usa botones guiados y un parser simple de texto para:
  - Detectar sí/no.
  - Detectar una cantidad o varias cantidades.
  - Extraer números de un mensaje.
- Genera mensajes de WhatsApp con plantillas locales.

La decisión de usar reglas es intencional para la demo. Un LLM no es necesario para ejecutar acciones deterministas de inventario, y añadirlo introduciría coste, latencia, dependencia de red y riesgos de privacidad.

Si en el futuro se quiere un agente conversacional más flexible, se puede mantener el motor de acciones actual y añadir un LLM únicamente como capa de interpretación de lenguaje natural. Las acciones seguirían validándose con reglas y permisos del backend.

---

## 4. Arquitectura

### 4.1 Proveedores globales

`InventoryProvider` se montó dentro de `AuthProvider` y `FollowProvider`, porque necesita:

- El usuario autenticado para separar el inventario por empresa.
- `addNotification` para publicar alertas dentro de la plataforma.

Orden actual:

```text
BrowserRouter
└── AuthProvider
    └── FollowProvider
        └── InventoryProvider
            └── OpportunityProvider
                └── CartProvider
                    └── App
```

Archivo: `src/main.jsx`.

### 4.2 Archivos principales

| Archivo | Responsabilidad |
| --- | --- |
| `src/utils/inventory.js` | Modelo, persistencia, catálogo, estados, alertas, WhatsApp y parser del agente. |
| `src/context/InventoryContext.jsx` | Estado global, acciones, sincronización y notificaciones. |
| `src/pages/InventoryPage.jsx` | Página principal de inventario. |
| `src/components/inventory/InventoryAgentDrawer.jsx` | Conversación del agente. |
| `src/components/inventory/StockMovementModal.jsx` | Entrada, salida, ajuste y umbral. |
| `src/components/inventory/WhatsAppDemoModal.jsx` | Vista previa e historial de WhatsApp. |
| `src/App.jsx` | Ruta lazy `/mi-local/inventario`. |
| `src/pages/MyLocalPage.jsx` | Acceso desde el panel de Mi Local. |
| `src/pages/StoreManagementPage.jsx` | Acceso desde la gestión de tienda. |
| `src/components/market/ProductMarketSection.jsx` | Stock real en el catálogo del mercado. |
| `src/components/market/ProductSection.jsx` | Stock real en secciones de productos. |
| `src/components/market/WeeklyDiscounts.jsx` | Stock real en descuentos. |
| `src/components/market/MarketProductCard.jsx` | Bloqueo de carrito cuando no hay stock. |
| `src/pages/StorePage.jsx` | Stock real en la tienda pública. |
| `src/components/ui/ProductDetailModal.jsx` | Ficha con stock y bloqueo de compra. |

### 4.3 Persistencia

Clave principal:

```text
cropfind_inventory_v1_<userId>
```

Clave de productos propios:

```text
cropfind_products_<userId>
```

Otras claves relacionadas:

```text
cropfind_user
cropfind_followed
cropfind_cart
```

El inventario se guarda completo en un único objeto JSON por usuario. Incluye:

- versión del formato,
- `userId`,
- número de WhatsApp,
- canales habilitados,
- productos,
- mensajes de WhatsApp,
- fecha de creación de la demo,
- marca de semilla inicial.

La lectura pasa por un saneador que:

- Valida que el `userId` coincida.
- Elimina productos duplicados.
- Limita la cantidad de productos.
- Limita el historial.
- Recorta textos.
- Normaliza números.
- Descarta imágenes que no sean URL HTTP/HTTPS para no duplicar imágenes `data:` en el almacenamiento.

### 4.4 Catálogo y semilla

El catálogo se reconstruye desde los productos demo y los productos propios.

En la primera inicialización se aplica una semilla artificial:

- El primer producto del catálogo baja al 8% de su stock original.
- Su umbral se establece en el 15% del stock original, con un mínimo igual al stock sembrado.

Esto produce una alerta visible inmediatamente y permite demostrar el agente sin esperar a que ocurra una venta real.

La semilla solo se aplica si no existe inventario guardado. Si el usuario restablece la demo, se vuelve a crear.

---

## 5. Flujo funcional del agente

### 5.1 Inicio

1. El usuario inicia sesión con una empresa verificada.
2. Entra a `/mi-local/inventario`.
3. `InventoryProvider` carga el inventario guardado o crea uno nuevo.
4. El primer producto se siembra con stock bajo.
5. Se genera una notificación in-app y un mensaje de WhatsApp demo.
6. La página abre el agente una vez por sesión si hay alertas.

### 5.2 Alerta de stock bajo

La alerta se genera cuando:

```text
0 < stock <= umbral
```

La marca `lowAlerted` evita repetir la misma alerta en cada render o movimiento.

La marca se reinicia cuando:

```text
stock > umbral
```

### 5.3 Producto sin stock

Cuando el stock llega a cero:

- El estado visible es `Sin stock`.
- Si `autoOutOfStock` está activo, el producto se marca como `Agotado` y se genera la alerta de agotado.
- Si `autoOutOfStock` no está activo, no se genera automáticamente la alerta de agotado y la publicación conserva su disponibilidad base.
- En ambos casos el marketplace bloquea la compra porque el stock es cero y muestra `Sin stock` o `Agotado`.

Esta distinción permite cumplir la regla solicitada: el usuario decide si quiere que el producto se marque como agotado automáticamente al llegar a cero.

### 5.4 Conversación

Flujo principal:

```text
Agente: Detecté stock bajo. ¿Quieres reponerlo?
Usuario: Sí
Agente: ¿Una cantidad o varias cantidades?
Usuario: Una cantidad
Agente: ¿Cuántas unidades?
Usuario: 500
Agente: registra la entrada, actualiza el stock y confirma.
```

Flujo con varios lotes:

```text
Agente: ¿Una cantidad o varias cantidades?
Usuario: Varias cantidades
Agente: Agrega hasta 5 lotes.
Usuario: 100 / 250 / 50
Agente: registra los tres lotes, suma 400 y confirma el nuevo stock.
```

Flujo cuando el usuario no quiere reponer:

```text
Agente: ¿Quieres reponerlo?
Usuario: No
Agente: ¿Quieres marcarlo como agotado automáticamente al llegar a 0?
Usuario: Sí
Agente: activa autoOutOfStock y confirma.
```

Si el usuario responde que no al agotado automático:

- No se modifica `autoOutOfStock`.
- Si ya estaba activo, se desactiva.
- El agente confirma que no cambiará el estado.
- El producto seguirá mostrando `Sin stock` cuando llegue a cero y no se podrá comprar.

### 5.5 Fin de la conversación

Al completar una acción, el agente muestra:

- Confirmación de la acción.
- Stock actualizado.
- Estado de la alerta.
- Botón para ver el WhatsApp demo.
- Botón para atender otra alerta.
- Botón para cerrar.

---

## 6. Notificaciones y WhatsApp

### 6.1 Notificación dentro de la plataforma

Se usa la API existente de `FollowContext`:

```js
addNotification({
  icon: '⚠️',
  title: 'Stock bajo detectado',
  message: '...',
})
```

La notificación aparece en la campana del header y en `NotificationsPanel`.

Limitación actual: las notificaciones de `FollowContext` no se persisten en `localStorage`; existen mientras la app está abierta. Las alertas de inventario sí quedan registradas en el historial de WhatsApp y en el historial de movimientos.

### 6.2 WhatsApp demo

El navegador no puede enviar mensajes de WhatsApp automáticamente sin un backend.

La demo implementa:

1. Generación del texto con plantilla local.
2. Guardado del mensaje en `waMessages`.
3. Vista previa tipo WhatsApp.
4. Enlace:

```text
https://wa.me/<numero>?text=<mensaje-codificado>
```

Al pulsar **Abrir en WhatsApp**, se abre WhatsApp con el texto precargado. El usuario debe presionar enviar manualmente.

Tipos de mensaje:

- `low`: producto por agotarse.
- `out`: producto agotado.
- `restock`: reposición registrada.
- `auto_out`: agotado automático activado.

Número por defecto:

- Se toma de `user.phone` si existe.
- Si no, se toma del WhatsApp de la empresa en `mockData`.
- Si no existe, se usa `+57 300 000 0000`.

El número se puede editar desde la tarjeta **Configuración del agente**.

### 6.3 Producción real

Para enviar mensajes automáticos se necesita un backend. La arquitectura recomendada es:

```text
Frontend
  ↓
Backend / API segura
  ↓
Meta WhatsApp Cloud API
  ↓
Webhook de respuestas
  ↓
Backend actualiza inventario y responde al agente
```

Requisitos de producción:

- Cuenta de WhatsApp Business.
- Número verificado.
- Token permanente guardado solo en el backend.
- Plantillas de mensaje aprobadas por Meta.
- Consentimiento del destinatario.
- Manejo de rebotes, errores y límites de frecuencia.
- Idempotencia para no duplicar alertas.
- Webhook con verificación de firma.
- Persistencia en base de datos compartida.
- Control de permisos por empresa.
- Registro de auditoría.

El archivo `docs/PLAN_BACKEND.md` contiene el plan general de backend del proyecto. Este módulo está preparado para migrar las acciones actuales a endpoints sin cambiar la experiencia del agente.

---

## 7. Cómo hacer la demo

### Paso 1: iniciar sesión

Usar:

```text
agroverde@test.com
demo123
```

### Paso 2: abrir inventario

Ir a:

```text
Mi Local → Inventario y Agente
```

o directamente a:

```text
/mi-local/inventario
```

### Paso 3: mostrar la alerta inicial

La página debe mostrar:

- Un producto en stock bajo.
- Una notificación en la campana.
- Un mensaje de WhatsApp demo.
- El agente abriéndose automáticamente una vez por sesión.

### Paso 4: reponer con una cantidad

En el agente:

1. Pulsar **Sí, reponer**.
2. Pulsar **Una cantidad**.
3. Escribir, por ejemplo, `500`.
4. Pulsar **Registrar**.

Resultado esperado:

- El stock aumenta.
- El historial registra una entrada.
- Se genera un mensaje de WhatsApp de reposición.
- La alerta se resuelve si el stock supera el umbral.

### Paso 5: reponer con varios lotes

1. Abrir el agente en otro producto o volver a simular stock bajo.
2. Pulsar **Sí, reponer**.
3. Pulsar **Varias cantidades**.
4. Agregar lotes como `100`, `250` y `50`.
5. Pulsar **Registrar lotes**.

Resultado esperado:

- Se suman los lotes.
- El historial muestra el total.
- El mensaje de WhatsApp resume la reposición.

### Paso 6: probar la decisión de no reponer

1. Abrir una alerta.
2. Pulsar **No, gracias**.
3. Pulsar **Sí, marcarlo como agotado**.

Resultado esperado:

- Se activa `autoOutOfStock`.
- Si el producto ya está en cero, queda marcado como agotado.
- Si todavía tiene stock, se marcará al llegar a cero.
- Se genera el mensaje de WhatsApp de configuración.

### Paso 7: simular una venta

En la fila de un producto, pulsar el botón de rayo.

Resultado esperado:

- Se descuenta stock suficiente para cruzar el umbral.
- Se genera una nueva alerta de stock bajo.
- El agente puede abrirse para reponer.

### Paso 8: revisar el marketplace

Ir a:

```text
/empresas
```

Buscar un producto de AgroVerde SAS.

Resultado esperado:

- Se muestra la disponibilidad y el stock actualizados.
- Si está agotado, el botón de carrito está deshabilitado.
- La ficha muestra el stock cuando el producto está siendo gestionado por inventario.

### Paso 9: revisar WhatsApp

Pulsar **WhatsApp demo** en el header del inventario.

Resultado esperado:

- Se abre la vista previa.
- Se ven los mensajes generados.
- El botón **Abrir en WhatsApp** abre `wa.me` con el texto.
- El botón **Copiar** copia el mensaje.

### Paso 10: restablecer la demo

En **Configuración del agente**, pulsar **Reiniciar demo**.

Resultado esperado:

- Se borra el inventario guardado.
- Se vuelve a sembrar el primer producto con stock bajo.
- Se genera una nueva alerta y un nuevo mensaje de WhatsApp.
- El historial de movimientos y mensajes se reinicia.

---

## 8. Modelo de datos

Ejemplo simplificado:

```json
{
  "version": 1,
  "userId": 1,
  "whatsappNumber": "+57 310 456 7890",
  "whatsappEnabled": true,
  "inAppEnabled": true,
  "items": [
    {
      "productId": 1,
      "source": "demo",
      "name": "Cacao en Grano Fermentado Premium",
      "category": "Cacao",
      "price": 18500,
      "unit": "kg",
      "image": "https://...",
      "baseAvailability": "Disponible",
      "stock": 160,
      "threshold": 300,
      "autoOutOfStock": false,
      "outOfStock": false,
      "lowAlerted": true,
      "outAlerted": false,
      "demoSeededLow": true,
      "createdAt": "2026-10-22T...",
      "updatedAt": "2026-10-22T...",
      "history": [
        {
          "type": "entrada",
          "qty": 500,
          "note": "Reposición desde AgroStock AI",
          "at": "2026-10-22T..."
        }
      ]
    }
  ],
  "waMessages": [
    {
      "id": "wa-...",
      "at": "2026-10-22T...",
      "productId": 1,
      "productName": "Cacao en Grano Fermentado Premium",
      "kind": "low",
      "text": "⚠️ El producto está por agotarse...",
      "status": "demo"
    }
  ],
  "seededAt": "2026-10-22T...",
  "demoSeededLow": true
}
```

### Reglas de estado

```text
stock <= 0              -> Sin stock
0 < stock <= umbral     -> Stock bajo
stock > umbral          -> Saludable
```

### Reglas de alertas

- `lowAlerted` evita repetir la alerta de stock bajo.
- `outAlerted` evita repetir la alerta de agotado.
- Ambas marcas se reinician cuando el stock vuelve a superar el umbral.
- `autoOutOfStock` solo aplica cuando el stock llega a cero.
- El agente registra las acciones en `history`.
- La entrada de stock reabre la publicación (`outOfStock: false`).

---

## 9. Decisiones de diseño

### ¿Por qué un agente determinista y no un LLM?

Porque las acciones son transaccionales y verificables:

- Reponer.
- Descontar.
- Ajustar.
- Cambiar umbral.
- Activar agotado automático.

Un LLM añadiría ambigüedad. Las reglas permiten una demo estable, sin coste por token y sin enviar datos a terceros.

### ¿Por qué varias cantidades?

Porque en el agro es común recibir un producto en varios lotes con cantidades diferentes. El agente suma los lotes y guarda el total como una entrada, manteniendo la descripción en la nota y la confirmación.

### ¿Por qué WhatsApp demo?

Porque un frontend no puede enviar mensajes automáticos de WhatsApp sin credenciales privadas. La demo usa `wa.me` y una bandeja local para mostrar el flujo completo sin simular una integración inexistente.

### ¿Por qué solo afecta a la empresa autenticada?

Porque el inventario vive en `localStorage` y no existe una base de datos compartida. El marketplace de otras empresas no conoce el stock local. En producción, el backend sería la fuente de verdad y todos los compradores verían el mismo stock.

---

## 10. Verificación

Comandos ejecutados:

```bash
npm run lint
npm run build
```

Resultado:

- `npm run lint`: sin errores; se mantienen advertencias del proyecto y algunas advertencias de estilo de React.
- `npm run build`: build de Vite completado correctamente.

No existe suite de tests automatizados en el proyecto.

Checklist manual recomendada:

- [ ] Iniciar sesión con AgroVerde.
- [ ] Abrir `/mi-local/inventario`.
- [ ] Ver alerta inicial y notificación.
- [ ] Abrir el agente automáticamente y manualmente.
- [ ] Reponer con una cantidad.
- [ ] Reponer con varios lotes.
- [ ] Rechazar reposición y activar agotado automático.
- [ ] Rechazar reposición y no activar agotado automático.
- [ ] Simular venta y ver nueva alerta.
- [ ] Verificar que el marketplace bloquea la compra sin stock.
- [ ] Abrir WhatsApp demo y generar el enlace `wa.me`.
- [ ] Cambiar el número de WhatsApp.
- [ ] Desactivar notificaciones in-app y WhatsApp.
- [ ] Restablecer la demo.
- [ ] Recargar la página y comprobar persistencia.
- [ ] Cerrar sesión y entrar con otra empresa para comprobar aislamiento.

---

## 11. Limitaciones y siguientes pasos

### Limitaciones actuales

- Inventario local por navegador y por usuario.
- Sin sincronización entre dispositivos.
- Sin backend ni base de datos compartida.
- WhatsApp no se envía automáticamente.
- Las notificaciones in-app no se persisten.
- Sin control de concurrencia para ventas simultáneas.
- Sin órdenes de compra reales ni reserva de stock.
- Sin roles avanzados ni auditoría centralizada.

### Siguientes pasos recomendados

1. Crear endpoints de inventario en el backend.
2. Migrar `localStorage` a una base de datos.
3. Implementar reserva de stock al agregar al carrito.
4. Crear webhook de WhatsApp Cloud API.
5. Persistir notificaciones y lecturas.
6. Añadir historial de auditoría por usuario.
7. Añadir unidades de medida y conversiones.
8. Añadir alertas por correo como canal alternativo.
9. Añadir pruebas automatizadas del motor de reglas.
10. Evaluar un LLM solo como capa de lenguaje natural, manteniendo las acciones validadas por el backend.

---

## 12. Archivos relacionados

```text
src/main.jsx
src/App.jsx
src/utils/inventory.js
src/context/InventoryContext.jsx
src/pages/InventoryPage.jsx
src/components/inventory/InventoryAgentDrawer.jsx
src/components/inventory/StockMovementModal.jsx
src/components/inventory/WhatsAppDemoModal.jsx
src/components/market/ProductMarketSection.jsx
src/components/market/ProductSection.jsx
src/components/market/WeeklyDiscounts.jsx
src/components/market/MarketProductCard.jsx
src/pages/StorePage.jsx
src/components/ui/ProductDetailModal.jsx
src/pages/MyLocalPage.jsx
src/pages/StoreManagementPage.jsx
src/context/FollowContext.jsx
src/context/AuthContext.jsx
src/data/mockData.js
docs/PLAN_BACKEND.md
```
