# Mandado Listo / Ready List

[Español](#español) · [English](#english)

## Español

Mandado Listo es una aplicación web personal para organizar pendientes y listas de recordatorios, desde compras hasta eventos, trámites y favores.

**GitHub Pages:** [Abrir Mandado Listo](https://fabiobenavides.github.io/mandado-listo/) (requiere habilitar Pages).

### Funcionalidades

- Crear, editar y eliminar listas por lugar, evento, persona o cualquier tema.
- Agregar recordatorios, editarlos, moverlos entre listas y marcarlos como hechos o pendientes.
- Buscar y filtrar pendientes, hechos y recordatorios de hoy o vencidos.
- Guardar favoritos por lista y reutilizarlos sin duplicar tareas pendientes.
- Asignar fecha y hora opcionales. La hora por defecto es 8:00 a. m.
- Al abrir o volver a la app, ver arriba los pendientes de hoy que ya llegaron a su hora o están a 30 minutos o menos; se actualizan mientras está abierta y se pueden marcar hechos desde el aviso. Los pendientes de días anteriores siguen en Hoy y vencidos.
- Preparar avisos en Google Calendar o exportar un archivo `.ics` con una alarma. Es necesario guardar el evento y configurar la notificación en el calendario; no hay push automático.
- Cambiar entre español e inglés sin perder datos.
- Instalar la aplicación web en la pantalla de inicio con su propio ícono (según navegador).

### Uso y privacidad

No requiere cuenta, backend, base de datos ni APIs de IA. Los datos se guardan en localStorage del navegador y no se sincronizan. Cambiar de navegador, dispositivo u origen web no traslada las listas. Borrar los datos del navegador elimina las listas. Al abrir Google Calendar se comparte el título, lista, fecha y hora del recordatorio con Google. Los eventos de calendario son independientes: editá o eliminá el evento para modificar o cancelar el aviso si el recordatorio cambia.

### Instalar en Android

Abrí la página en Chrome, tocá el menú de tres puntos y elegí **Instalar aplicación** o **Agregar a pantalla de inicio**, según la versión del navegador. No necesitás APK. El manifest permite una ventana independiente y un ícono propio, pero no garantiza funcionamiento sin conexión.

### Desarrollo local

HTML, CSS y JavaScript puro, sin dependencias de ejecución ni paso de compilación. Desde la raíz:

```sh
python -m http.server 8000
```

Abrí http://localhost:8000/ y ejecutá las pruebas con Node.js:

```sh
node check.mjs
```

### Publicación en GitHub Pages

En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save**. Una vez habilitado, los cambios en main se publican al completar el despliegue.

## English

Ready List is a personal web app to organize reminders and checklists, from shopping to events, errands and favors.

**GitHub Pages:** [Open Ready List](https://fabiobenavides.github.io/mandado-listo/?lang=en) (Pages must be enabled).

### Features

- Create, edit and delete lists for places, events, people or any topic.
- Add reminders, edit them, move them between lists and mark them done or pending.
- Search and filter pending, completed, due today and overdue reminders.
- Save favorites per list and reuse them without duplicating pending tasks.
- Assign an optional date and time. The default time is 8:00 a.m.
- When opening or returning to the app, see today's reminders that are due now or within 30 minutes at the top; they refresh while the app is open and can be marked done from the alert. Earlier overdue reminders remain in Today & overdue.
- Prepare Google Calendar reminders or export an `.ics` file with an alarm. Save the calendar event and configure its notification; automatic push is not supported.
- Switch between Spanish and English without losing data.
- Install the web app on the home screen with its own icon, depending on browser support.

### Usage and privacy

No account, backend, database or AI APIs are required. Data is stored in browser localStorage and is not synchronized. Changing browsers, devices or web origins does not transfer your lists. Clearing browser data deletes them. Opening Google Calendar shares the reminder title, list, date and time with Google. Calendar events are independent: edit or delete the calendar event to change or cancel its notification if a reminder changes.

### Install on Android

Open the page in Chrome, tap the three-dot menu and select **Install app** or **Add to Home screen**, depending on the browser version. No APK is required. The manifest supports a standalone window and app icon but does not guarantee offline usage.

### Local development

Plain HTML, CSS and JavaScript, with no runtime dependencies or build step. From the repository root:

```sh
python -m http.server 8000
```

Open http://localhost:8000/ and run the tests with Node.js:

```sh
node check.mjs
```

### GitHub Pages deployment

In the repository: **Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save**. After enabling Pages, changes to main are published when deployment completes.
