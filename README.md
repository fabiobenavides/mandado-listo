# Mandado Listo / Ready List

[Español](#español) · [English](#english) · [Android APK](#generar-apk-android)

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

### Generar APK Android

La versión APK empaqueta HTML, CSS, JavaScript e íconos mediante [Capacitor 8](https://capacitorjs.com/docs/v8/android). Una vez instalada, podés abrirla en modo avión desde el primer inicio: listas, favoritos, fechas, avisos al abrir la app y cambios de idioma no dependen de Internet. No es un acceso directo a GitHub Pages. Google Calendar necesita conexión; el APK no exporta .ics (usá la web para esa opción) ni crea notificaciones automáticas en segundo plano. La base local del APK es independiente de la versión web y no se migra sola.

**Requisitos de compilación:** Node.js 22+ (recomendado 24 con npm 11), JDK 21, Android Studio 2025.2.1+ y SDK Android API 36/build-tools 36.0.0. Configurá `JAVA_HOME` y `ANDROID_HOME` hacia las instalaciones del equipo.

Desde PowerShell, en la raíz del repo:

```powershell
npm ci --ignore-scripts
npm test
npm run android:apk
```

El APK de prueba aparece en `android/app/build/outputs/apk/debug/app-debug.apk`. Para preparar el proyecto sin compilar: `npm run android:apk -- --prepare-only`, y abrí `android/` desde Android Studio. El proyecto Android y `www/` se generan localmente; no modifica ni sustituye los archivos servidos por GitHub Pages. Se requiere conexión para descargar herramientas y compilar por primera vez, no para ejecutar los pendientes.

También podés descargar el archivo ZIP del artefacto **mandado-listo-debug-apk** en la ejecución exitosa de **Actions → Android APK**, extraer el APK e instalarlo en tu Android (permití instalación desde la fuente correspondiente). Android 7+ con Android System WebView actualizado. Es una APK de depuración para pruebas. Cada runner puede usar una firma de depuración distinta; para actualizar sin desinstalar ni perder datos, compilá siempre con la misma clave local (no borres tu debug.keystore) o define una clave de firma de release propia y segura. Nunca publiques claves en GitHub. Si Android rechaza una actualización por firma distinta, no desinstales la app con datos importantes.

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

### Build an Android APK

The APK bundles HTML, CSS, JavaScript and icons using [Capacitor 8](https://capacitorjs.com/docs/v8/android). Once installed, lists, favorites, date/time, foreground alerts and language switching work in airplane mode from the first launch. It does not depend on GitHub Pages. Google Calendar needs an internet connection; APK .ics download is not supported (use the web option), and no background notification is scheduled. App data is separate from browser data and is not migrated automatically.

**Build requirements:** Node.js 22+ (24 with npm 11 recommended), JDK 21, Android Studio 2025.2.1+, Android SDK API 36/build-tools 36.0.0. Set `JAVA_HOME` and `ANDROID_HOME` to your installed tools.

From PowerShell in the repository root:

```powershell
npm ci --ignore-scripts
npm test
npm run android:apk
```

Find the test APK at `android/app/build/outputs/apk/debug/app-debug.apk`. To prepare without compiling: `npm run android:apk -- --prepare-only`, then open `android/` in Android Studio. Native files and `www/` are generated locally; Pages deployment is unchanged. Internet is required for the initial build/dependency download, not for core app usage.

Alternatively, download and unzip the **mandado-listo-debug-apk** artifact from a successful **Actions → Android APK** run. Install the APK on Android 7+ with an updated Android System WebView (allow installs from the appropriate source). CI debug builds are for testing; runner signing keys may differ. For future in-place upgrades without losing data, build using the same local signing key (keep your debug.keystore) or securely manage a dedicated release key. Never commit signing keys. Do not uninstall an app containing important data just to bypass a signing mismatch.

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
