# Aula Virtual Carrasquilla

Interfaz pública rediseñada y vista de presentación para las rutas de formación de la Institución Educativa Técnica Integrado Carrasquilla Industrial, en Quibdó, Chocó. El diseño visual usa azul noche, azul tecnológico, verde esmeralda y dorado, iconos SVG locales, Inter local, fotografías con atribución y estilos responsive.

El proyecto incluye dos modos distintos:

- **Vista estática:** páginas de presentación, catálogo, biblioteca, programa semanal, dashboard demostrativo y evaluación de práctica. El progreso, los cuestionarios y la bitácora se guardan solo en `localStorage` del navegador. La elección de perfil no autentica usuarios, no sincroniza datos y no equivale a notas o insignias oficiales.
- **Moodle:** instancia autoalojada de Moodle 4.5 con Nginx, PHP-FPM, MariaDB y tema institucional basado en Boost. La autenticación real es la que ofrece Moodle. En el primer inicio se crean las categorías, los cursos, las secciones y el currículo descrito más adelante.

## Requisitos

- Docker Desktop con Docker Compose v2 en Windows.
- Conectividad a Internet durante la primera construcción para obtener Moodle y las imágenes de contenedor. Después de construir y descargar los recursos, el LMS puede funcionar desde la LAN sin Internet.

## Abrir la vista de presentación

Desde PowerShell, en esta carpeta:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\previsualizar.ps1
```

Abre [http://127.0.0.1:8080](http://127.0.0.1:8080). La vista previa se enlaza solo a `localhost`; déjala abierta mientras presentas y detén el servidor con `Ctrl+C`. Si el puerto 8080 está ocupado, detén el proceso que lo usa o cambia el puerto en `previsualizar.ps1`.

Los botones **Vista demo** permiten revisar las pantallas de directivos, docentes y estudiantes. Son perfiles ilustrativos, no roles autenticados. Las operaciones de acceso, matrículas, calificaciones, certificados y permisos reales pertenecen a Moodle.

El nivel inicial mostrado en las tarjetas es una propuesta de presentación, no un prerrequisito definido en el currículo; la institución debe validarlo junto con los criterios de certificación.

## Publicar la vista estática en GitHub Pages

El sitio estático puede publicarse desde la raíz del repositorio (`index.html`, `app.js`, `data.js` y `style.css`). En GitHub, abre **Settings → Pages**, elige **Deploy from a branch**, selecciona `main` y la carpeta `/(root)`. Moodle, PHP, MariaDB y la autenticación real no se ejecutan en GitHub Pages; el sitio publicado es solo una demostración y no debe recibir datos reales de estudiantes.

## Inicio local

Desde PowerShell, en esta carpeta:

```powershell
Copy-Item .env.example .env
notepad .env
docker compose up --build -d
docker compose logs -f moodle
```

En `.env`, asigna contraseñas distintas y aleatorias a los campos vacíos. La contraseña administrativa debe tener al menos 12 caracteres. Abre `http://localhost:8080` e inicia sesión con `MOODLE_ADMIN_USER` y `MOODLE_ADMIN_PASSWORD`. Si cambias `WEB_PORT`, ajusta también el puerto de `MOODLE_WWWROOT`.

El primer inicio descarga Moodle 4.5 desde la rama `MOODLE_405_STABLE`, prepara el paquete de idioma español y puede tardar varios minutos. Una tarea separada ejecuta el cron de Moodle cada minuto. Los datos se conservan en volúmenes Docker. `docker compose down` detiene los servicios sin borrar esos datos.

El enlace queda limitado a localhost por defecto. Para pruebas con datos ficticios en una LAN aislada, cambia `WEB_BIND_ADDRESS` a la IP de red del equipo anfitrión y actualiza `MOODLE_WWWROOT` para usar el nombre DNS o la IP que utilizarán los clientes. Configura el cortafuegos. No transmitas credenciales o datos de estudiantes por HTTP; configura HTTPS antes de cualquier uso real.

## Diagnóstico si localhost no abre

Si el navegador muestra `ERR_CONNECTION_REFUSED`, Docker no pudo iniciar los contenedores o el puerto no está activo.

1. Instala o abre **Docker Desktop** en Windows. Espera hasta que indique **Docker Desktop is running**.
2. Reinicia Docker Desktop y asegúrate de que esté seleccionado el motor Linux.
3. Desde PowerShell, verifica:

```powershell
docker version
docker compose ps
Get-NetTCPConnection -State Listen -LocalPort 8080 -ErrorAction SilentlyContinue
```

Si `docker version` indica que el comando no existe, Docker Desktop no está instalado o no está disponible en `PATH`. Instálalo desde el instalador oficial de Docker y reinicia Windows.

Después inicia los servicios y verifica los registros:

```powershell
docker compose up --build -d
docker compose ps
docker compose logs --tail=100 moodle
docker compose logs --tail=100 nginx
```

No uses `http://localhost:8080` hasta que `docker compose ps` muestre `nginx` activo y el puerto `8080` aparezca enlazado. Si el navegador muestra `ERR_CONNECTION_REFUSED`, prueba primero `http://127.0.0.1:8080`.

Si el primer inicio está todavía creando Moodle, puedes ver el avance con:

```powershell
docker compose logs -f moodle
```

El primer arranque puede tardar varios minutos mientras descarga Moodle, instala PHP y crea la base de datos.

Al modificar el tema o los recursos visuales de la instancia Moodle, reconstruye las imágenes para que tomen los cambios:

```powershell
docker compose up --build -d
docker compose exec moodle php admin/cli/purge_caches.php
```

## Cursos, cuentas y roles

El sembrado inicial crea:

- **Directivos:** Software libre para la gestión institucional (12 horas, 4 semanas), con el Plan de Adopción como proyecto final.
- **Docentes:** Software libre para la enseñanza y la planeación (22 horas, 6 semanas), con portafolio pedagógico.
- **Estudiantes:** Software libre en la práctica: del usuario al monitor TIC (24 horas, 6 semanas), con proyecto aplicado.

Cada curso tiene secciones M1–M7, horas de la tabla 25, descripciones de las actividades y evaluaciones de C2–C4, y la rúbrica correspondiente. El contenido se inicializa mediante APIs de Moodle; no modifica directamente el esquema interno de Moodle. Las descripciones aún deben convertirse en actividades interactivas calificables (tareas, foros, cuestionarios, finalización y revisión entre pares) antes de usarlo como curso piloto.

Moodle crea sus roles estándar de administración, gestión, docencia y estudiante. El sembrado agrega los roles **Directivo (supervisión)** y **Monitor de aula** a partir del arquetipo de estudiante, sin permisos para editar cursos ni consultar calificaciones ajenas. El administrador debe matricular usuarios en la categoría/curso correspondiente y revisar los permisos antes del piloto.

Para crear usuarios, usa **Administración del sitio → Usuarios → Cuentas → Subir usuarios** y una plantilla CSV revisada. No habilites autorregistro público. Antes de importar estudiantes menores, publica la política de tratamiento de datos aprobada y verifica las autorizaciones de acudientes requeridas.

## Operación y límites de seguridad

- Este Compose es para desarrollo local y pruebas. Publica HTTP solo en localhost por defecto; no lo expongas directamente a Internet ni ingreses datos reales de estudiantes.
- Para producción, despliega en Ubuntu Server LTS o Debian estable, configura HTTPS con certificado confiable por los equipos de la LAN, firewall, copias cifradas y probadas, cron, actualizaciones, monitorización y procedimientos de recuperación. Revisa las versiones soportadas de Moodle y PHP antes de cada despliegue.
- Los respaldos y la restauración, DHCP/DNS institucional, Kiwix, repositorio de paquetes, antivirus y sincronización híbrida requieren configuración operativa adicional; el Compose no los simula.
- Moodle soporta progreso, calificaciones, foros, tareas, rúbricas, importación de usuarios y sesiones. El certificado institucional, las actividades evaluadas y el flujo de revisión por pares deben configurarse y probarse en Moodle antes de abrir cohortes.
- No subas secretos al repositorio. El archivo `.env` está excluido por `.gitignore`.

El currículo implementado se conserva en `data.js` y `local/carrasquilla/db/catalog.json`. El DOCX fuente y su extracción Markdown se mantienen en la copia local, pero se excluyen de la publicación pública hasta revisar y retirar sus metadatos de autor y referencias a datos de contacto.

## Recursos gráficos

Las imágenes, iconos y tipografía se sirven desde archivos locales; la interfaz no descarga fuentes, librerías ni imágenes de CDNs. Las fotografías de archivo son referenciales, no son de la institución ni de estudiantes de Carrasquilla; reemplázalas por fotografías institucionales solo con permisos de imagen y autorizaciones de acudientes. Revisa [assets/CREDITOS.md](./assets/CREDITOS.md) y las licencias almacenadas en `assets/licenses/`.
