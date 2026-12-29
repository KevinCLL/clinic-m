# CODA · Web pública y edición con Pages CMS

## Revisión local

Usa Node 22 y `npm ci`. Para ejecutar las pruebas de navegador hace falta Chrome de Puppeteer.

| Comando | Resultado |
| --- | --- |
| `npm run dev` | Desarrollo con los JSON de la rama local en http://localhost:7777 |
| `npm test` | Comprueba los campos, relaciones, imágenes y rutas sin modificar el contenido |
| `npm run build:prerender` | Genera en dist el HTML y el sitemap, sin publicar |
| `npm run preview -- --strictPort` | Sirve la compilación en http://localhost:4173 |
| `npm run compare:live` | Con la previsualización abierta, compara cada página del sitemap público en Chrome a 390, 768 y 1440 px |
| `npm run compare:review` | Con la previsualización abierta en 4173, revisa las páginas locales en esas tres anchuras, incluidas las nuevas, en `coverage/review/index.html` |
| `npm run dev:cms` | Descarga el contenido del repositorio privado de pruebas y sirve una copia en http://localhost:7778 o en el siguiente puerto libre |

La comparación guarda las capturas, los datos de cada página, `results.json` y un visor `index.html` en `coverage/comparison`. Se oculta el mapa externo y se detienen las animaciones durante las capturas. Se comprueban texto, enlaces, textos alternativos, título, descripción, fuentes y píxeles. Cualquier diferencia hace que el comando devuelva un código de error. Con `npm run compare:prod` puedes guardar solo la referencia y con `npm run compare:local` repetir la comparación contra esa referencia. Las fuentes y la caché del navegador pueden variar entre sesiones.

Para revisar cambios intencionados usa `npm run compare:review` después de compilar. El informe conserva las capturas de las páginas nuevas y permite comparar con producción las que tienen la misma URL. En este modo las diferencias visuales no provocan un error. Comprueba los enlaces antiguos por separado.

Los formularios en localhost bloquean los envíos. El destino técnico de los mensajes en la web pública permanece en el código. Cambiar el correo mostrado en el CMS no cambia el destinatario.

## Ensayo aislado

El proyecto privado [clinic-m-cms-pruebas](https://github.com/KevinCLL/clinic-m-cms-pruebas) contiene los JSON, las imágenes editoriales, `.pages.yml` y la automatización del equipo. No contiene la aplicación ni un despliegue. Conecta [Pages CMS](https://app.pagescms.org/github/KevinCLL/clinic-m-cms-pruebas/main) únicamente a ese repositorio durante las pruebas. Selecciona la rama main del proyecto de pruebas. Un guardado crea un commit en ese proyecto privado.

Para ver una edición reciente detén la vista anterior con `Ctrl+C` y vuelve a ejecutar `npm run dev:cms`. Abre la URL que aparece junto a `Local` en la terminal. Si el puerto 7778 está ocupado, Vite elige otro y la vista anterior conserva su propia copia.

Se necesita acceso por Git al repositorio privado. El comando usa `git pull --ff-only` en `coverage/cms-private`, valida el contenido y prepara una copia temporal dentro de `coverage`. Los cambios de prueba quedan separados de los originales. Las carpetas generadas están excluidas de Git. No edites la copia temporal ni guardes datos de pacientes en el CMS.

Las ediciones del repositorio privado quedan allí. Si se decide conservar algún cambio, revisarlo e incorporarlo expresamente al proyecto principal. La vista local de la demo en el puerto 7792 usa el proyecto principal y es independiente de este ensayo privado.

## Validación y publicación

El proyecto principal es público. La configuración de [Pages CMS en la rama de preparación](https://app.pagescms.org/github/KevinCLL/clinic-m/pages-cms) se guarda en `.pages.yml`. No usar la rama de preparación para ensayar con datos privados. Antes de integrar la rama, comprobar que se hayan incorporado todos los cambios recientes de la clínica y evitar guardados durante el cambio de rama.

En `KevinCLL/clinic-m`, los cambios en `pages-cms` y `main` activan el flujo **Validar y publicar la web**. Instala las dependencias, comprueba el código y los datos, genera las páginas en Chrome y prepara el paquete de GitHub Pages. El trabajo de publicación solo puede ejecutarse desde `main` y con la variable de repositorio `PUBLICAR_WEB` en `true`. Si falta o vale `false`, se omite. La compilación no necesita credenciales de despliegue.

### Cuando se autorice publicar

1. Conservar `PUBLICAR_WEB=false` mientras se revisan los cambios y se integra `pages-cms` en `main`. Comprobar la validación en Actions y el contenido de [Pages CMS en main](https://app.pagescms.org/github/KevinCLL/clinic-m/main).
2. En **Settings → Pages**, cambiar la fuente de publicación de la rama `gh-pages` a **GitHub Actions**. Mantener el dominio personalizado y comprobar que el entorno `github-pages` permite publicar desde `main`.
3. En **Settings → Secrets and variables → Actions → Variables**, cambiar `PUBLICAR_WEB` a `true`. Lanzar el flujo manualmente sobre `main` para la primera publicación. Los siguientes guardados del CMS en esa rama iniciarán la compilación automáticamente.
4. Verificar el dominio, las páginas, los perfiles y el sitemap. Ante un fallo, revisar el primer paso fallido. Para pausar los siguientes despliegues, poner la variable en `false`. Esto no retira lo ya publicado ni cancela un trabajo en curso. Para recuperar una versión anterior, revertir el cambio en Git y volver a validar y publicar.

El comando heredado `npm run deploy` escribe directamente en `gh-pages` y no consulta la variable de Actions. No usarlo para las pruebas ni con la automatización activa.

## Edición

| Qué quieres editar | Dónde encontrarlo en Pages CMS |
| --- | --- |
| Portada, servicios destacados y etapas de la vida | Inicio |
| Fotos, cargos y asignación de especialidades | Quiénes somos → Profesionales |
| Tarjetas de servicios | Qué ofrecemos → Servicios generales |
| Contenido de las especialidades y consulta del equipo asignado | Qué ofrecemos → Especialidades |
| Intervenciones que comparten varias especialidades | Qué ofrecemos → Áreas de intervención |
| Fichas y responsables de las actividades | Qué ofrecemos → Actividades → Listado |
| Fotos y descripciones de las instalaciones | Nuestro espacio |
| Teléfono, correo público y enlaces a redes | Contacto → Tel., correo y redes |
| Días de apertura y horas de atención | Contacto → Horarios |
| Dirección, transporte, aparcamiento y mapa | Contacto → Dirección y mapa |
| Etiquetas y mensajes de confirmación | Contacto → Formulario |
| Identidad, logotipo e icono de la pestaña | Configuración general → Nombre y logotipo |
| Navegación y pie de página | Configuración general → Menú y pie de página |
| Descripción de la clínica, palabras clave e imagen al compartir | Configuración general → SEO y compartir |

- La primera opción de cada grupo de páginas reúne su presentación y textos generales. Los elementos plegados muestran su título. Despliega la fila que quieras editar. Si cambias la dirección, el horario o el teléfono, revisa los textos escritos a mano en **Contacto → Página de contacto → Buscadores**.
- En **Quiénes somos → Profesionales** la visibilidad y el orden controlan el listado. Al crear o duplicar un profesional, una especialidad, un área o una actividad, Pages CMS genera el nombre del archivo. La web y las asignaciones usan ese nombre, aunque la copia conserve datos internos de la ficha original.
- Al duplicar, revisa los textos de **Buscadores**, las etiquetas, la imagen y las asignaciones. Se copian también. Si quieres preparar la ficha sin mostrarla, desactiva **Mostrar en la web** antes de guardarla.
- Si aún no tienes un retrato, deja la foto vacía. La tarjeta mostrará las iniciales. **Áreas adicionales en la tarjeta** permite enlazar una etapa sin especialidad propia, como Adultos.
- En **Inicio → Etapas de la vida** selecciona el área de destino de cada imagen. Puedes enlazar varias etapas a la misma área. Su página muestra las intervenciones y enlaza las especialidades que tienen seleccionada esa área.
- Dentro de una especialidad puedes desactivar **Mostrar esta pregunta en la web** para conservar una pregunta frecuente en el editor sin mostrarla en la ficha ni en los datos estructurados.
- Para asignar o quitar especialidades, abre **Quiénes somos → Profesionales**, elige una persona y edita **Especialidades**. Puedes elegir varias o dejar la selección vacía. La web obtiene de aquí los nombres que muestra en cada especialidad. Si necesitas un orden distinto al del equipo, rellena **Orden en las especialidades**.
- En **Qué ofrecemos → Especialidades** se consulta el equipo de cada especialidad. Las actividades se siguen asignando en **Qué ofrecemos → Actividades → Listado** y se consultan en la ficha del profesional. Las áreas se editan una vez y se muestran en el catálogo y en los detalles vinculados.
- Los resúmenes del editor son de solo lectura. Tras guardar espera a que termine **Actualizar resumen del equipo** y vuelve a abrir la ficha. Las asignaciones ocultas se indican entre paréntesis. Para sincronizar los resúmenes en una copia local ejecuta `node scripts/sync-team.mjs`. El flujo solo actualiza los resúmenes en la misma rama que recibió el cambio. Funciona en `main` del proyecto privado y en `main` y `pages-cms` del principal.
- La tarjeta que enlaza a las actividades se edita en **Qué ofrecemos → Página de servicios**. La página que se abre al pulsarla se edita en **Qué ofrecemos → Actividades → Presentación**.
- Los textos admiten **negrita** con `**palabras**` en los campos indicados. En los párrafos de las especialidades, `## ` al principio crea un subtítulo. En las respuestas, una línea en blanco separa párrafos. El contenido se representa como texto sin ejecutar HTML.
- Sube una sola foto en JPG, PNG o WebP estático de hasta 6 MB. Para aprovechar el espacio elige fotos cuadradas para retratos y horizontales para cabeceras. Si las proporciones no coinciden pueden quedar márgenes. Si dejas una imagen opcional vacía aparecerá una ilustración o las iniciales en el caso del equipo. El logotipo y la imagen para compartir siguen siendo obligatorios. Antes de borrar un archivo de la biblioteca, retira todas sus referencias.
- Antes de borrar una ficha retira sus referencias. Para una baja temporal usa **Mostrar en la web**. Ocultar contenido no garantiza confidencialidad, ya que el sitio es estático y el repositorio principal es público.
- El campo `{equipo}` de la descripción para buscadores se sustituye por los nombres visibles. Las URL, el sitemap y los datos estructurados se generan con el catálogo al compilar.

## Preparación de imágenes

Vite ejecuta el mismo procesado al arrancar `npm run dev:cms`, durante el desarrollo y al compilar. Las imágenes nuevas se orientan según sus metadatos y se ajustan sin recorte ni ampliación a 2560 y 960 píxeles de lado mayor. Si ya caben en 960 píxeles se reutiliza una sola versión. Se genera WebP con calidad 90 o compresión sin pérdidas para imágenes con canal alfa. Los originales se conservan. Los archivos generados en `src/assets/generated` se excluyen de Git y de la biblioteca del CMS.

Las imágenes originales aprobadas se reconocen por nombre y huella SHA-256 en `scripts/approved-images.json`. Mantienen su presentación previa y sus variantes de `src/assets/variants`. Al sustituir el archivo por otro, aunque tenga el mismo nombre, se aplica el procesamiento nuevo. No se recuperan copias de `images-original`. La compilación solo incluye las fotos en uso y los adornos de la web. Los originales de la biblioteca siguen en el repositorio público aunque no aparezcan en la web.

## Páginas del equipo y buscadores

Cada profesional visible tiene una página en `/quienes-somos/<nombre-y-apellidos>/`. El equipo, las especialidades y las actividades enlazan a ella. Al ocultar al profesional desaparecen el perfil, sus enlaces y la entrada del sitemap en la siguiente compilación.

En **Quiénes somos → Profesionales → Página individual** puedes añadir una presentación, formación y experiencia. Separa los párrafos de la presentación con una línea en blanco. Escribe una entrada por línea en formación y experiencia. Las secciones vacías se omiten. Los títulos comunes y el enlace de vuelta al equipo se editan en la página de **Quiénes somos**.

La dirección se genera al dar de alta a la persona y se conserva al editar el nombre. Las fichas anteriores mantienen sus direcciones originales. El título y la descripción para buscadores se generan con los datos del perfil salvo que rellenes sus campos personalizados.

La compilación genera el HTML de cada perfil y sus datos estructurados de tipo `ProfilePage`. Las direcciones canónicas y el sitemap usan el dominio `www.codasaludmental.es` con barra final en las páginas. Tras publicar, comprobar la indexación de los perfiles y las consultas por nombre en Search Console.
