import { spawnSync } from "node:child_process";
import { access, copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { buildVersion, setBuildVersion } from './versioning.mjs';

const releaseRun = process.env.MANDADO_LISTO_RELEASE_RUN_NUMBER;
const prepareOnly = process.argv.includes('--prepare-only');
if (releaseRun !== undefined && !prepareOnly) throw new Error('Release version requires --prepare-only; use the dedicated Android release workflow.');
const version = buildVersion(releaseRun);

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const native = resolve(root, "android");
const run = (cmd, args, cwd = root) => {
  const result = spawnSync(cmd, args, { cwd, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${cmd} failed (${result.status})`);
};
const exists = async (path) => { try { await access(path); return true; } catch { return false; } };
const capCLI = resolve(root, "node_modules", "@capacitor", "cli", "bin", "capacitor");
run(process.execPath, [resolve(root, "scripts", "prepare-android.mjs")]);
if (!(await exists(resolve(native, "app", "build.gradle")))) {
  if (await exists(native)) throw new Error("Incomplete android/ directory; remove or restore it before trying again.");
  run(process.execPath, [capCLI, "add", "android"]);
}
run(process.execPath, [capCLI, "sync", "android"]);

// Replace generated launcher PNG resources with the existing app artwork;
// adaptive foreground uses the maskable PNG (same artwork as the PWA).
const res = resolve(native, "app", "src", "main", "res");
for (const folder of await readdir(res)) {
  if (!/^mipmap-(m|h|xh|xxh|xxxh)dpi$/.test(folder)) continue;
  for (const filename of await readdir(resolve(res, folder))) {
    if (!/^ic_launcher(?:_round|_foreground)?\.png$/.test(filename)) continue;
    const source = filename.includes("foreground") ? "maskable-512.png" : "icon-192.png";
    await copyFile(resolve(root, source), resolve(res, folder, filename));
  }
}
// Personal checklists stay in the application's storage. Do not opt them into
// Android cloud Auto Backup (device-level transfer behavior remains OS-specific).
const manifest = resolve(native, "app", "src", "main", "AndroidManifest.xml");
const before = await readFile(manifest, "utf8");
if (!before.includes('android:allowBackup="false"')) {
  if (!before.includes('android:allowBackup="true"')) throw new Error("Unexpected Android backup configuration");
  await writeFile(manifest, before.replace('android:allowBackup="true"', 'android:allowBackup="false"'));
}

// Native offline notification receiver and Capacitor plugin, copied into generated project.
const javaDir=resolve(native,"app","src","main","java","dev","fabesa","mandadolisto");
await mkdir(javaDir,{recursive:true});
for(const name of ["MainActivity.java","TaskReminderReceiver.java","TaskRemindersPlugin.java"])await copyFile(resolve(root,"scripts","native",name),resolve(javaDir,name));
let manifestText=await readFile(manifest,"utf8");
if(!manifestText.includes('android:name=".TaskReminderReceiver"')){
 const receiver='<receiver android:name=".TaskReminderReceiver" android:exported="false"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED"/><action android:name="android.intent.action.MY_PACKAGE_REPLACED"/><action android:name="android.intent.action.TIME_SET"/><action android:name="android.intent.action.TIMEZONE_CHANGED"/></intent-filter></receiver>';
 manifestText=manifestText.replace("</application>",receiver+"\n    </application>");
}
for(const permission of ["POST_NOTIFICATIONS","RECEIVE_BOOT_COMPLETED"]){if(!manifestText.includes('android:name="android.permission.'+permission+'"'))manifestText=manifestText.replace("</manifest>",'    <uses-permission android:name="android.permission.'+permission+'"/>\n</manifest>');}
await writeFile(manifest,manifestText);

const gradle = resolve(native, "app", "build.gradle");
await writeFile(gradle, setBuildVersion(await readFile(gradle, "utf8"), version));
console.log(`Android version ${version.name} (code ${version.code})`);

if (prepareOnly) {
  console.log("Android project prepared in android/.");
} else {
  if (process.platform === "win32") {
    // .bat files require cmd.exe. Arguments are fixed (not user data).
    run(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", "gradlew.bat assembleDebug --no-daemon"], native);
  } else {
    run("bash", ["gradlew", "assembleDebug", "--no-daemon"], native);
  }
  const apk = resolve(native, "app", "build", "outputs", "apk", "debug", "app-debug.apk");
  await access(apk);
  console.log(`Debug APK: ${apk}`);
}
