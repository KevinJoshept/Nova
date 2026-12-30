# Pagos con tarjeta en Nova

Las páginas de débito y crédito leen el carrito y abren Checkout Pro mediante la API Orders. El comprador elige la tarjeta y completa el pago en Mercado Pago. La disponibilidad depende de la cuenta y del país. La integración no obliga a usar un tipo concreto de tarjeta.

## Activación

### Opción Render

El archivo `render.yaml` prepara un servicio web de prueba en Render. En el panel de Render, crea un Blueprint desde el repositorio de Nova y selecciona la rama `main`. Introduce el valor de `MP_ACCESS_TOKEN` directamente en el panel. No lo publiques ni lo envíes por chat.

Cuando Render muestre la dirección HTTPS del servicio, coloca esa dirección en `payment-api-config.js` y publica el cambio en GitHub. El nombre final de la dirección lo asigna Render. El plan gratuito tiene límites y puede suspender el servicio por inactividad. Render desaconseja usarlo en producción.

### Otro alojamiento

1. Crea una aplicación de Mercado Pago para la cuenta comercial de Nova en Colombia y obtén su Access Token.
2. Publica la carpeta `payments-backend` en un servicio que ejecute Node.js 20 o superior. GitHub Pages no ejecuta este servidor. El comando de inicio es `node server.mjs` desde esa carpeta.
3. Configura en el servicio las variables `MP_ACCESS_TOKEN` (token de la aplicación), `NOVA_SITE_ORIGIN` (por defecto `https://kevinjoshept.github.io`), `NOVA_SITE_URL` (por defecto `https://kevinjoshept.github.io/Nova`) y `PORT` si el servicio lo requiere. Guarda el token únicamente en el servicio.
4. En `payment-api-config.js`, establece `window.NOVA_PAYMENT_API` con la URL HTTPS pública del servidor, sin barra final. Publica ese cambio en GitHub Pages.
5. Realiza una compra de prueba con las cuentas y tarjetas de prueba de Mercado Pago antes de aceptar pagos reales.

## Catálogo y confirmación

El servidor usa `catalog.json` para los precios. Si cambias los productos o precios de las páginas, ejecuta `node payments-backend/build-catalog.mjs` desde la raíz y vuelve a publicar el servidor. El servidor registra el identificador y la referencia de cada orden creada en sus registros.

La página de retorno no confirma pagos ni despacha pedidos. Antes de entregar, comprueba el estado en Mercado Pago. Para confirmación automática falta integrar notificaciones y almacenamiento persistente de pedidos.

Documentación oficial
https://www.mercadopago.com.co/developers/en/docs/checkout-pro-orders/create-order
