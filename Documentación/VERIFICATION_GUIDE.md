# Guía de Verificación: Flujo Completo

He optimizado el botón de "Añadir al Carrito" para que, si no estás logueado, te redirija al Login y **te devuelva a la misma página** después.

Aquí tienes los pasos para probar el flujo completo:

### 1. 🕵️‍♂️ Prueba de Acceso (Usuario Anónimo)
1.  Abre una ventana de **Incógnito**.
2.  Ve a `http://localhost:3000/restaurants`
3.  Entra en un restaurante (ej. "La Taberna de Pepe").
4.  Intenta añadir un producto al carrito.
    *   **Resultado Esperado**: Debes ser redirigido a `/login?callbackUrl=...`.

### 2. 🔐 Prueba de Login (Continuidad)
1.  En la página de login, entra con:
    *   **User**: `client@tupper.com`
    *   **Pass**: `123456`
    *   **Resultado Esperado**: Deberías volver automáticamente a la página del restaurante.

### 3. 🛒 Prueba de Carrito (Persistencia)
1.  Añade ahora sí el producto.
    *   **Resultado**: El botón cambia a "Agregando..." y el contador del carrito (arriba derecha) se actualiza.
2.  Abre el carrito (icono en el menú).
    *   **Resultado**: Ves el producto ahí.
3.  Cierra sesión (`Mi Cuenta` -> `Cerrar Sesión`).
4.  Vuelve a iniciar sesión.
    *   **Resultado**: ¡El carrito sigue ahí! (Persistencia en DB).

### 4. ✅ Prueba de Checkout (Confirmación)
1.  Abre el carrito.
2.  Haz clic en **"Realizar Pedido"**.
3.  **Resultado Final**:
    *   Redirección a `/orders/[ID]`.
    *   Ves el mensaje "¡Pedido Confirmado!".
    *   El carrito se ha vaciado.
