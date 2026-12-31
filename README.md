# Ready List / Mandado Listo

[English](#english) · [Español](#español) · [Android APK](#build-an-android-apk)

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

The APK bundles HTML, CSS, JavaScript and icons using [Capacitor 8](https://capacitorjs.com/docs/v8/android). Once installed, lists, favorites, date/time, foreground alerts and language switching work in airplane mode from the first launch. It does not depend on GitHub Pages. Google Calendar needs an internet connection; APK .ics download is not supported (use the web option), and local Android notifications are separate from calendar events. App data is separate from browser data and is not migrated automatically.

#### Stable APK updates (recommended)

For APK installation and updates, use the dedicated **Android release APK** workflow after the one-time key setup described in [Permanent Android signing](docs/android-release-signing.md). Signed releases preserve the application ID and increment versionCode; the debug builds below are for testing only. The first migration from an old debug APK requires a verified full JSON backup, uninstall, install the signed release and restore. Later updates do not require uninstalling.

#### Option 1: build the debug APK using GitHub Actions

You do not need Android Studio or the SDK installed on your computer for this option.

1. Sign in to GitHub and open [Actions](https://github.com/fabiobenavides/mandado-listo/actions) in the repository.
2. Select the **Android APK** workflow.
3. Once the workflow is on the default branch, choose **Run workflow → main → Run workflow**. It also runs automatically on every push/merge to `main` and on pull requests targeting `main`.
4. Open the run for the desired branch and commit, wait for it to succeed, then download **mandado-listo-debug-apk** under **Summary → Artifacts**.
5. Extract the ZIP: it contains `app-debug.apk`. Artifacts are retained for 14 days. While the change is only in a pull request, you can download the artifact from its successful run instead of dispatching the workflow from `main`.

#### Option 2: build the APK on Windows

**Build requirements:** Node.js 22+ (24 with npm 11 recommended), JDK 21, Android Studio 2025.2.1+, Android SDK API 36/build-tools 36.0.0. Set `JAVA_HOME` and `ANDROID_HOME` to your installed tools. In SDK Manager, install the specified platform and Build Tools and accept their licenses.

After pulling the repository changes (`git pull` on `main` after merging, or check out the PR branch to test beforehand), run in PowerShell from the repository root:

```powershell
npm ci --ignore-scripts
npm test
npm run android:apk
```

Find the test APK at `android/app/build/outputs/apk/debug/app-debug.apk`. To prepare without compiling: `npm run android:apk -- --prepare-only`, then open `android/` in Android Studio. Native files and `www/` are generated locally; Pages deployment is unchanged. Internet is required for the initial build/dependency download, not for core app usage.

#### Install, test and update

Copy only the APK built by your repository or your own local build to the phone and open it from the file manager. Google Play installation is not required. Install the APK on Android 7+ with an updated Android System WebView (allow installs from the appropriate source). CI debug builds are for testing; runner signing keys may differ. For future in-place upgrades without losing data, use the signed release workflow and the permanent signing key described above. Never commit signing keys. Do not uninstall an app containing important data just to bypass a signing mismatch.

### Backup and transfer data (web and APK)

The gear icon next to ES/EN groups list editing, text/JSON export, import, full backups, notification status and help. Select a particular list to edit or export its JSON; select All to export every list as text.

Open **Settings (⚙) → Export all (JSON)** to save every list, reminder (including dates, times and completed status), favorite and language preference as JSON. Web downloads the file; Android opens its native share menu so you can save or send it with an app you choose. Creating the backup works offline; nothing is automatically sent or synchronized. Backups contain personal data: keep them in a secure place.

On another phone, browser or APK, open **Settings (⚙) → Import backup** and select the Ready List JSON file (up to 4 MB). Review the summary and confirm replacement. Export your current data first if you want to retain it: importing replaces everything rather than merging. Canceling, an invalid/cross-app file or a storage error will not replace the lists. External calendar events are unaffected.

#### Share just one list

Select a list and tap **Settings (⚙) → Export this list**. The JSON contains only that list's name/type, reminders (including dates, times and completed status), and favorites, not your other lists or language preference. Share it via Android's share menu or the web download. On the receiving device, choose **Settings (⚙) → Import a list**, review the summary and choose a name. A conflicting name receives a suggested numbered suffix; importing adds a separate copy with fresh IDs without replacing any existing data or changing the recipient's language. This is a snapshot, not synchronization. The single-list file is distinct from a complete backup; both work offline in the APK.


### Export list as plain text

Select a list (or **All**) and tap **Settings (⚙) → Export as text**. Preview all its reminders, including completed ones, check marks and scheduled dates/times, then tap **Copy text** and paste into SMS, WhatsApp, email or another app. If automatic copying is unavailable, select the text manually. Android APK also offers **Share text**, which opens the device’s chooser; nothing is sent automatically. Text export excludes favorite templates and is not an importable backup; the JSON export remains unchanged. It works offline to prepare and copy/share to an available local destination; messaging delivery may require Internet.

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

---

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

La versión APK empaqueta HTML, CSS, JavaScript e íconos mediante [Capacitor 8](https://capacitorjs.com/docs/v8/android). Una vez instalada, podés abrirla en modo avión desde el primer inicio: listas, favoritos, fechas, avisos al abrir la app y cambios de idioma no dependen de Internet. No es un acceso directo a GitHub Pages. Google Calendar necesita conexión; el APK no exporta .ics (usá la web para esa opción) ; los avisos nativos de Android son independientes de los eventos de calendario. La base local del APK es independiente de la versión web y no se migra sola.

#### Actualizaciones estables del APK (recomendado)

Para instalar y actualizar la aplicación, utilizá el workflow **Android release APK** después de configurar la clave una sola vez según la [guía de firma permanente](docs/android-release-signing.md#español). Las versiones firmadas mantienen el identificador y aumentan versionCode; las APK debug de abajo son solo para pruebas. La primera migración desde una APK debug requiere respaldo JSON completo verificado, desinstalar, instalar la versión firmada y restaurar. Las siguientes actualizaciones no requieren desinstalar.

#### Opción 1: generar el APK debug en GitHub Actions

No necesitás instalar Android Studio ni el SDK en tu computadora para esta opción.

1. Iniciá sesión en GitHub y abrí [Actions](https://github.com/fabiobenavides/mandado-listo/actions) en el repositorio.
2. Seleccioná el workflow **Android APK**.
3. Cuando este workflow esté en la rama predeterminada, elegí **Run workflow → main → Run workflow**. También se ejecuta automáticamente en cada push/merge a `main` y en los pull requests dirigidos a `main`.
4. Abrí la ejecución correspondiente a la rama y commit deseados, esperá que finalice correctamente y, en **Summary → Artifacts**, descargá **mandado-listo-debug-apk**.
5. Descomprimí el ZIP: contiene `app-debug.apk`. Los artefactos se conservan 14 días. Mientras el cambio esté únicamente en un pull request, podés descargar el artefacto de su ejecución exitosa en lugar de lanzar el workflow desde `main`.

#### Opción 2: generar el APK en Windows

**Requisitos de compilación:** Node.js 22+ (recomendado 24 con npm 11), JDK 21, Android Studio 2025.2.1+ y SDK Android API 36/build-tools 36.0.0. Configurá `JAVA_HOME` y `ANDROID_HOME` hacia las instalaciones del equipo. En SDK Manager, instalá la plataforma y los Build Tools indicados y aceptá sus licencias.

Después de bajar los cambios del repo (`git pull` en `main` tras el merge, o la rama del PR para probarlo antes), ejecutá desde PowerShell en la raíz del repo:

```powershell
npm ci --ignore-scripts
npm test
npm run android:apk
```

El APK de prueba aparece en `android/app/build/outputs/apk/debug/app-debug.apk`. Para preparar el proyecto sin compilar: `npm run android:apk -- --prepare-only`, y abrí `android/` desde Android Studio. El proyecto Android y `www/` se generan localmente; no modifica ni sustituye los archivos servidos por GitHub Pages. Se requiere conexión para descargar herramientas y compilar por primera vez, no para ejecutar los pendientes.

#### Instalar, probar y actualizar

Copiá únicamente el APK generado por tu repo o por tu propia compilación al teléfono, abrilo desde el administrador de archivos y permití la instalación desde esa fuente si Android lo solicita. No es necesario instalar desde Google Play. Android 7+ con Android System WebView actualizado. Es una APK de depuración para pruebas. Cada runner puede usar una firma de depuración distinta; para actualizar sin desinstalar ni perder datos, usá el workflow de release firmado y conservá la clave permanente descrita arriba. Nunca publiques claves en GitHub. Si Android rechaza una actualización por firma distinta, no desinstales la app con datos importantes.

### Respaldar datos y compartir una lista (web y APK)

El engranaje junto a ES/EN reúne la edición de listas, exportación en texto/JSON, importación, respaldos completos, notificaciones y ayuda. Seleccioná una lista específica para editarla o exportar su JSON; elegí Todos para exportar todas como texto.

En **Configuración (⚙) → Exportar todo (JSON)** podés descargar o compartir todas tus listas, recordatorios, favoritos e idioma. **Configuración (⚙) → Importar respaldo** restaura todo después de confirmar el reemplazo.

Para compartir solo una lista, seleccionala y tocá **Configuración (⚙) → Exportar esta lista**. El JSON contiene únicamente esa lista, sus recordatorios (incluidas fechas, horas y estado de completado) y favoritos, no las demás listas ni el idioma. En el otro dispositivo, elegí **Configuración (⚙) → Importar una lista**, revisá el resumen y elegí el nombre. Si ya existe un nombre igual, se propone uno con sufijo numérico. Se agrega una copia independiente con identificadores nuevos, sin borrar ni cambiar otras listas o el idioma. No hay sincronización ni creación automática de eventos en calendario. El archivo individual es distinto del respaldo completo. Ambos funcionan sin conexión en el APK; compartí los archivos solo con quienes querás.

### Exportar una lista como texto

Seleccioná una lista (o **Todos**) y tocá **Configuración (⚙) → Exportar como texto**. Verás una vista previa con todos los pendientes, incluidos los hechos, sus marcas y fechas/horas. Tocá **Copiar texto** y pegalo en SMS, WhatsApp, correo u otra app; si la copia automática no está disponible, seleccioná el texto manualmente. El APK Android también ofrece **Compartir texto**, que abre el menú de compartir del dispositivo; no se envía nada automáticamente. El texto no incluye los favoritos como plantillas ni permite restaurar datos; la exportación JSON sigue igual. Preparar y copiar el texto funciona sin Internet; enviar mensajes puede requerir conexión.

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



### Android local notifications / Notificaciones locales Android

**EN:** In the APK, open **Settings (⚙) → Notifications → Enable Android alerts** and allow notifications. Pending tasks with future due dates/times are automatically scheduled through Android AlarmManager (no network, push, account or AI). When due, a privacy-preserving generic notification opens the relevant task. Editing the date/time, completing, removing a task/list or restoring data reconciles the local schedule; past imported tasks do not trigger a burst of notifications. Reopening the app retries synchronization; reboot, app update and timezone/time changes reconcile pending alarms. Android may delay alerts in Doze/battery-saving mode; force-stopping the app prevents delivery until reopened. Notification permission or a disabled notification channel prevents notices. Web continues to display the foreground panel only; no background web notification. Verify actual on-device delivery, tap, cancellation and reboot with a near-future test reminder.

**ES:** En el APK, abrí **Configuración (⚙) → Notificaciones → Activar avisos Android** y permití las notificaciones. Los pendientes con fecha/hora futuras se programan automáticamente mediante AlarmManager de Android (sin Internet, push, cuenta ni IA). La notificación es genérica para proteger la privacidad; al tocarla abre el pendiente correspondiente. Editar fecha/hora, marcar como hecho, eliminar una tarea/lista o restaurar datos actualiza el calendario de avisos; los pendientes vencidos importados no generan una avalancha de avisos. Al abrir la app se reintenta sincronizar, y al reiniciar, actualizar o cambiar hora/zona horaria se reprograman alarmas pendientes. Android puede retrasarlas por ahorro de batería y forzar la detención impide avisos hasta volver a abrir la app. Si no se concede permiso de notificaciones o se desactiva el canal, no habrá avisos. En web solo funciona el panel al abrir. Probar físicamente entrega, apertura, cancelación y reinicio con un recordatorio próximo.
