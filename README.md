# Modeler-FLUX

Modelador visual interactivo de **flujos de proceso (ISO 5807 / BPMN)** con gestión de **roles**, **carriles de responsabilidad (swimlanes)**, **importación y descarga bidireccional en lenguaje Mermaid (`.mmd`)**, **simulación paso a paso**, autoguardado local y exportación a **PNG (2x HD), SVG, Mermaid (`.mmd`) y JSON**.

No requiere instalación, servidor local ni archivos `.bat`: funciona directamente abriendo `index.html` en tu navegador o desplegado como aplicación web estática.

## Formas incluidas (16 tipos)
- **Flujo Principal:** Inicio/Fin (Terminal), Función/Proceso (Cuadrado/Rectángulo), Condicional (Rombo con ramas automáticas Sí/No), Subproceso.
- **Datos y Documentos:** Entrada/Salida (Paralelogramo), Documento, Varios Documentos, Base de Datos (Cilindro).
- **Operaciones y Control:** Entrada Manual, Operación Manual, Preparación (Hexágono), Espera/Retraso (Delay).
- **Conectores y Notas:** Conector en página, Referencia a otra página, Nota/Comentario, Pantalla/Alerta.

## Cómo usar o desplegar

### 1. Uso inmediato sin servidor
Haz doble clic directamente sobre `index.html` y se abrirá en tu navegador con todas las funciones activas (incluyendo autoguardado y exportación).

### 2. Despliegue gratis en GitHub Pages (Recomendado)
1. Crea un repositorio en GitHub (por ejemplo `Modeler-FLUX`) y sube esta carpeta:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Modeler-FLUX"
   git branch -M main
   git remote add origin https://github.com/<tu-usuario>/Modeler-FLUX.git
   git push -u origin main
   ```
2. En GitHub ve a **Settings → Pages → Build and deployment → Source** y elige **GitHub Actions**.
3. En ~30 segundos quedará publicada en `https://<tu-usuario>.github.io/Modeler-FLUX/`.

### 3. Despliegue en Vercel / Netlify / Cloudflare Pages
- Conecta tu repositorio de Git (o arrastra la carpeta directamente en [Netlify Drop](https://app.netlify.com/drop)).
- **Build command:** *(dejar vacío)*
- **Output directory:** `.`
