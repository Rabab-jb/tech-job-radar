# Publicar Tech Job Radar y el portfolio (gratis)

Tiempo estimado: 45–60 minutos. Necesitas cuentas gratuitas en GitHub, Neon y Render.

## 1. Subir el proyecto a GitHub

1. En GitHub, crea un repositorio público llamado `tech-job-radar`, **sin** README ni licencia (ya los incluye el proyecto).
2. En la carpeta del proyecto:

```bash
git init -b main
git add .
git commit -m "Tech Job Radar: Angular + NestJS + PostgreSQL"
git remote add origin https://github.com/Rabab-jb/tech-job-radar.git
git push -u origin main
```

3. En la pestaña **Actions** comprueba que el pipeline termina en verde. Si falla, abre el registro y mándamelo.
4. En el repositorio, pulsa el engranaje de **About** y añade una descripción y los topics: `angular`, `nestjs`, `typescript`, `postgresql`, `data-analysis`.

## 2. Base de datos gratuita en Neon

1. Crea un proyecto en [neon.com](https://neon.com), región Europa (Frankfurt).
2. Copia la cadena de conexión (`Connection string`). Debe acabar en `?sslmode=require`.

Plan gratuito de Neon (comprobado el 13/12/2026): 1 GB por proyecto y 100 CU-horas al mes. El cómputo se suspende tras 5 minutos sin uso y se reactiva en la siguiente petición.

Por qué no usar la base de datos gratuita de Render: sus bases de datos gratuitas **caducan a los 30 días** de crearse.

## 3. Publicar la demo en Render

1. En [render.com](https://render.com), elige **New → Blueprint** y conecta el repositorio. Render lee `render.yaml`.
2. Cuando pida `DATABASE_URL`, pega la cadena de Neon.
3. Pulsa **Apply**. La primera construcción tarda varios minutos.
4. Al arrancar, la aplicación carga sola los 400 datos de ejemplo si la base de datos está vacía (`SEED_ON_START`).
5. Abre la URL `https://tech-job-radar-xxxx.onrender.com`. La API está en `/api` y la documentación en `/docs`.

Condiciones del plan gratuito de Render (comprobadas el 13/12/2026): el servicio se duerme tras 15 minutos sin visitas y tarda alrededor de 1 minuto en despertar, así que **la primera visita puede ser lenta**. Render indica que los servicios gratuitos no son para producción.

Pon esta nota en tu LinkedIn y en el README: "La demo puede tardar un minuto en arrancar."

## 4. Publicar el portfolio en GitHub Pages

1. Crea un repositorio público llamado `Rabab-jb.github.io` (el nombre exacto de tu usuario).
2. Copia `portfolio/index.html` a la raíz de ese repositorio.
3. Abre `index.html` y rellena el objeto `LINKS` (línea ~194):

```js
const LINKS = {
  github: 'https://github.com/Rabab-jb',
  linkedin: 'https://www.linkedin.com/in/TU-PERFIL',
  radarRepo: 'https://github.com/Rabab-jb/tech-job-radar',
  radarDemo: 'https://tech-job-radar-xxxx.onrender.com',
};
```

4. Sube los cambios. En **Settings → Pages**, elige la rama `main` y la carpeta `/ (root)`.
5. Tu portfolio estará en `https://rabab-jb.github.io` en un par de minutos.

El portfolio muestra tu correo. Quítalo de `index.html` si no quieres que sea público.

## 5. Después de publicar

- Abre la demo y revisa las tres pantallas (panel, ofertas y Match). Haz una captura nueva si cambia algo.
- Añade el proyecto a LinkedIn (Destacados) y al CV, con los enlaces al repositorio y a la demo. Pídeme que lo incorpore al CV cuando esté en línea.
- Escribe el post de LinkedIn con una captura del panel y la frase "los datos de la demo son sintéticos".

## Si algo falla

- **Render no arranca:** mira los registros (Logs). Lo más habitual es una `DATABASE_URL` sin `?sslmode=require`.
- **La demo muestra datos vacíos:** la base de datos ya tenía tablas sin filas. Borra la base de datos en Neon, créala de nuevo y reinicia el servicio.
- **Cualquier error:** copia el registro y mándamelo.
