# ⚠️ IMPORTANTE: REINICIAR SERVIDOR

La pantalla blanca en el Login se debe a que hemos añadido variables de entorno nuevas (`AUTH_SECRET`) y Next.js necesita un reinicio para leerlas.

### Solución:

1.  Ve a tu terminal.
2.  Presiona **Ctrl + C** para detener el servidor.
3.  Ejecuta de nuevo:
    ```bash
    npm run dev
    ```
4.  Recarga la página.

¡El login debería aparecer correctamente!
