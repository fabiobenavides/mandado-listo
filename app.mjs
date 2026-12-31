import {alarmPlan,nativePlugin,createSync} from "./reminders.mjs?v=1";
import {formatListText,copyListText,canShareText,shareListText} from "./text-export.mjs?v=1";
import {MAX_BACKUP_BYTES,readBackup,exportBackup,restoreBackup,exportFile,readListBackup,exportListBackup,suggestListName,importListBackup} from "./backup.mjs?v=2";
import {KEY,initial,parse,clean,addPlace,renamePlace,addTask,toggleTask,removePlace,clearDone,filtered,findFavorite,addFavorite,removeFavorite,reuseFavorite} from "./core.mjs?v=3";
import {tr,displayName,LANG_KEY,readLanguage} from "./i18n.mjs?v=11";
import {DEFAULT_TIME,localDay,setDue,dueStatus,urgent,compareDue,dueLabel,calendarURL,calendarFile,eventTimes,activeAlerts} from "./dates.mjs?v=5";
const $=id=>document.getElementById(id),el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
let data,storageOK=true,storedLang=null;try{data=parse(localStorage.getItem(KEY))}catch{data=initial();storageOK=false}
try{storedLang=localStorage.getItem(LANG_KEY)}catch{}
let lang=readLanguage(location.search,storedLang),selected="all",filter="pending",query="",modalAction,deleteAction,lastMsg=null;
const T=(key,args)=>tr(lang,key,args), id=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
let alarmState=null,opening=false,pendingOpen=null,nativeListener=null,transferMsg=null,listExporting=false;
const syncAlarms=createSync(()=>storageOK?alarmPlan(data,lang):null,nativePlugin,(result,error)=>{alarmState=error?"error":result?.enabled?"enabled":"disabled";renderNotificationStatus()});
const save=()=>{try{if(!storageOK)throw Error();localStorage.setItem(KEY,JSON.stringify(data))}catch{storageOK=false;return false}void syncAlarms(false);return true};
function report(key,args){lastMsg=key?{key,args}:null;$("status").textContent=storageOK?(key?T(key,args):""):T("storageFail")}
function changed(key,args){save();render();report(key,args)}
function applyLanguage(){void syncAlarms(true);document.documentElement.lang=lang;document.title=T("brand")+" · "+T("myReminders");for(const e of document.querySelectorAll("[data-i]"))e.textContent=T(e.dataset.i);for(const e of document.querySelectorAll("[data-ph]"))e.placeholder=T(e.dataset.ph);for(const e of document.querySelectorAll("[data-aria]"))e.setAttribute("aria-label",T(e.dataset.aria));document.querySelector(".language").setAttribute("aria-label",lang==="es"?"Idioma":"Language");for(const e of document.querySelectorAll("[data-lang]"))e.setAttribute("aria-pressed",String(e.dataset.lang===lang));render();if(lastMsg)report(lastMsg.key,lastMsg.args);else report();if(transferMsg)backupReport(transferMsg)}
for(const b of document.querySelectorAll("[data-lang]"))b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem(LANG_KEY,lang)}catch{}const url=new URL(location.href);url.searchParams.set("lang",lang);history.replaceState(null,"",url);applyLanguage()};
function placeName(x){const p=data.places.find(p=>p.id===x);return p?displayName(p,lang):T("list")}
function options(s,value){s.replaceChildren();for(const p of data.places){const o=el("option","",displayName(p,lang));o.value=p.id;s.append(o)}if(data.places.some(p=>p.id===value))s.value=value}
function renderFavorites(){const visible=data.favorites.filter(f=>selected==="all"||f.placeId===selected);$("fav-count").textContent=String(visible.length);$("new-favorite").disabled=!data.places.length;const root=$("fav-list");root.replaceChildren();if(!visible.length){root.append(el("p","fav-empty",T("emptyFav")));return}
 for(const f of visible){const row=el("div","fav-row"),info=el("div","tasktext");info.append(el("strong","",f.text),el("small","",placeName(f.placeId)));const add=el("button","small",T("add"));add.type="button";add.setAttribute("aria-label",T("favAdd",{name:f.text}));add.onclick=()=>{if(reuseFavorite(data,f.id,id())){filter="pending";query="";$("search").value="";changed("favAdded")}else report("alreadyPending")};const remove=el("button","fav-remove","×");remove.type="button";remove.setAttribute("aria-label",T("favRemove",{name:f.text}));remove.onclick=()=>{removeFavorite(data,f.id);changed("favRemoved")};row.append(info,add,remove);root.append(row)}}
let alertSignature=null;
function renderDueAlerts(now=new Date()){
 const alerts=activeAlerts(data.tasks,now);
 const signature=JSON.stringify([lang,alerts.map(({task,status})=>[task.id,task.text,placeName(task.placeId),task.dueDate,task.dueTime,status])]);
 if(signature===alertSignature)return;
 alertSignature=signature;
 const section=$("due-alerts"),list=$("due-alert-list");
 section.hidden=!alerts.length;
 $("due-alert-summary").textContent=alerts.length?T(alerts.length===1?"alertOne":"alertMany",{n:alerts.length}):"";
 list.replaceChildren();
 for(const {task,status} of alerts){
  const row=el("li","alert-row "+status),info=el("div","tasktext");
  info.append(el("strong","",task.text),el("small","",placeName(task.placeId)+" · "+dueLabel(task,lang)),el("span","alert-badge",T(status)));
  const done=el("button","small alert-done",T("alertComplete"));done.type="button";
  done.setAttribute("aria-label",T("markDone",{name:task.text}));
  done.onclick=()=>{if(!task.done){toggleTask(data,task.id);changed("marked")}};
  row.append(info,done);list.append(row);
 }
}
const normal=v=>v.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function render(){renderDueAlerts();if(selected!=="all"&&!data.places.some(p=>p.id===selected))selected="all";$("pending").textContent=data.tasks.filter(t=>!t.done).length;const urgentCount=data.tasks.filter(t=>urgent(t)).length;$("urgent-shortcut").hidden=!urgentCount;$("urgent-shortcut").textContent=T("urgentCount",{n:urgentCount});const cards=$("places");cards.replaceChildren();for(const p of [{id:"all",name:T("all"),icon:"☷"},...data.places]){const n=data.tasks.filter(t=>!t.done&&(p.id==="all"||t.placeId===p.id)).length;const b=el("button","place");b.type="button";b.setAttribute("aria-pressed",String(selected===p.id));const icon=el("span","icon",p.icon||"📋");icon.setAttribute("aria-hidden","true");const txt=el("span");txt.append(el("b","",p.id==="all"?p.name:displayName(p,lang)),el("small","",n===1?T("onePending"):T("manyPending",{n})));b.append(icon,txt);b.onclick=()=>{selected=p.id;render()};cards.append(b)}
 $("list-label").textContent=T(selected==="all"?"allLists":"listLabel");$("list-title").textContent=selected==="all"?T("myReminders"):placeName(selected);renderSettings();const old=$("select-place").value;options($("select-place"),selected==="all"?old:selected);$("select-place").disabled=!data.places.length;$("task").disabled=!data.places.length;$("add-form").querySelector("button").disabled=!data.places.length;
 for(const b of document.querySelectorAll("[data-filter]"))b.setAttribute("aria-pressed",String(filter===b.dataset.filter));const q=normal(query.trim());const items=filtered(data,selected,filter==="urgent"?"pending":filter,"").filter(t=>(filter!=="urgent"||urgent(t))&&(!q||normal(t.text+" "+placeName(t.placeId)).includes(q))).sort(compareDue);const list=$("list");list.replaceChildren();
 for(const t of items){const row=el("div","taskrow"+(t.done?" done":"")),label=el("label","tasklabel"),check=el("input","check");check.type="checkbox";check.checked=t.done;check.setAttribute("aria-label",T(t.done?"markPending":"markDone",{name:t.text}));const txt=el("span","tasktext");txt.append(el("strong","",t.text),el("small","",placeName(t.placeId)));if(t.dueDate&&dueStatus(t)){const kind=dueStatus(t);txt.append(el("span","due-badge "+(t.done?"done-badge":kind),T(kind)+" · "+dueLabel(t,lang)))}label.append(check,txt);check.onchange=()=>changed(toggleTask(data,t.id)?"marked":"reopened");const edit=el("button","edit",T("edit"));edit.type="button";edit.setAttribute("aria-label",T("edit")+": "+t.text);edit.onclick=()=>editTask(t.id);const favorite=findFavorite(data,t.placeId,t.text),star=el("button","star",favorite?"★":"☆");star.type="button";star.setAttribute("aria-pressed",String(!!favorite));star.setAttribute("aria-label",T(favorite?"starRemove":"starAdd",{name:t.text}));star.onclick=()=>{const f=findFavorite(data,t.placeId,t.text);if(f){removeFavorite(data,f.id);changed("favRemoved")}else{addFavorite(data,t.placeId,t.text,id());$("favorites").open=true;changed("favSaved")}};const actions=el("div","task-actions");if(t.dueDate&&!t.done&&dueStatus(t)){const cal=el("button","calendar-btn","🔔");cal.type="button";cal.title=T("calendar");cal.setAttribute("aria-label",T("calendar")+": "+t.text);cal.onclick=()=>calendarDialog(t);actions.append(cal)}actions.append(star,edit);row.append(label,actions);list.append(row)}
 $("empty").hidden=items.length>0;$("empty-title").textContent=T(q?"noMatch":filter==="done"?"noDone":filter==="urgent"?"noUrgent":data.places.length?"caughtUp":"noLists");$("empty-copy").textContent=T(q?"noMatchTip":filter==="done"?"noDoneTip":data.places.length?"newTip":"noListsTip");renderFavorites();renderNotificationStatus();$("clear-done").hidden=!data.tasks.some(t=>t.done&&(selected==="all"||t.placeId===selected))}
function openModal(title,body,action,onDelete=null,saveKey="save"){closeSettings();const dlg=$("modal");$("modal-title").textContent=T(title);$("modal-body").replaceChildren(...body);modalAction=action;deleteAction=onDelete;$("modal-delete").hidden=!onDelete;$("modal-save").hidden=!action;$("modal-save").textContent=T(saveKey);$("modal-cancel").textContent=T(action?"cancel":"close");dlg.showModal();$("modal-body").querySelector("input,select")?.focus()}
function field(key,value,max=180){const l=el("label","",T(key)),i=el("input");i.required=true;i.maxLength=max;i.value=value||"";l.append(i);return [l,i]}
function listField(value){const l=el("label","",T("list")),s=el("select");options(s,value);l.append(s);return [l,s]}
const kinds={general:"📋",place:"📍",event:"🎉",person:"👤"};
function typeField(value){const l=el("label","",T("type")),s=el("select");for(const k of Object.keys(kinds)){const o=el("option","",T(k));o.value=k;s.append(o)}s.value=value||"general";l.append(s);return [l,s]}
function setKind(p,k){if(p.kind!==k&&!(p.kind===undefined&&k==="place"&&["super","meat","errands"].includes(p.id)))p.icon=kinds[k]||"📋";p.kind=k}
function validateName(value,except){const v=clean(value,60);if(!v)throw Error("emptyName");if(data.places.some(p=>p.id!==except&&(normal(p.name)===normal(v)||normal(displayName(p,lang))===normal(v))))throw Error("duplicateName");return v}
function handle(fn){try{fn();return true}catch(e){$("modal-error")?.remove();const p=el("p","note",T(e.message));p.id="modal-error";p.setAttribute("role","alert");$("modal-body").append(p);return false}}
$("modal-form").onsubmit=e=>{e.preventDefault();if(modalAction&&handle(modalAction))$("modal").close()};$("modal-cancel").onclick=()=>$("modal").close();$("modal-delete").onclick=()=>{const fn=deleteAction;if(fn){$("modal").close();fn()}};
function confirmRemove(title,msg,fn){openModal(title,[el("p","",msg)],fn,null,"delete")}
const settings=$("settings-dialog");
function closeSettings(){if(settings.open)settings.close()}
function renderSettings(){
 const all=selected==="all";
 $("settings-scope").textContent=T("settingsScope",{name:all?T("all"):placeName(selected)});
 $("settings-select-hint").hidden=!all;
 $("place-edit").disabled=all;
 $("list-export").disabled=all||listExporting;
}
$("settings").onclick=()=>{renderSettings();settings.showModal();$("settings-close").focus()};
$("settings-close").onclick=closeSettings;
settings.addEventListener("close",()=>setTimeout(openReminder,0));
$("new-place").onclick=()=>{const [l,i]=field("name","",60);i.placeholder=T("namePlaceholder");const [t,s]=typeField("general");openModal("newList",[l,t],()=>{selected=addPlace(data,validateName(i.value),id());setKind(data.places.find(p=>p.id===selected),s.value);filter="pending";query="";$("search").value="";changed("listCreated")})};
$("place-edit").onclick=()=>{const p=data.places.find(p=>p.id===selected);if(!p)return;const [l,i]=field("name",displayName(p,lang),60),[t,s]=typeField(p.kind||(["super","meat","errands"].includes(p.id)?"place":"general"));openModal("editList",[l,t],()=>{const name=validateName(i.value,p.id);if(name!==displayName(p,lang))renamePlace(data,p.id,name);setKind(p,s.value);changed("listUpdated")},()=>confirmRemove("deleteList",T("deleteListCopy",{name:displayName(p,lang)}),()=>{removePlace(data,p.id);selected="all";changed("listDeleted")}))};
function renderNotificationStatus(){
 const native=nativePlugin(),button=$("enable-alerts"),status=$("notification-status");button.hidden=!native||alarmState==="enabled";
 status.textContent=lang==="es"?(native?(alarmState==="enabled"?"Avisos de Android activados. El sistema puede retrasarlos.":alarmState==="error"?"No se pudo confirmar la programación. Volvé a abrir la app.":"Activá avisos de Android para recibir recordatorios con la app cerrada."):"En la web los avisos aparecen solo al abrir la app."):native?(alarmState==="enabled"?"Android alerts enabled. The system may delay delivery.":alarmState==="error"?"Scheduling could not be confirmed. Reopen the app.":"Enable Android alerts to receive reminders while the app is closed."):"Web alerts only appear when the app is open.";
 button.textContent=lang==="es"?"Activar avisos Android":"Enable Android alerts";
}
$("enable-alerts").onclick=async()=>{const p=nativePlugin();if(!p)return;const b=$("enable-alerts");b.disabled=true;try{const r=await p.enable();await syncAlarms(true);if(!r?.enabled)$("notification-status").textContent=lang==="es"?"Permití las notificaciones de Mandado Listo desde Ajustes de Android.":"Allow Ready List notifications in Android Settings."}catch{$("notification-status").textContent=lang==="es"?"No se pudieron activar los avisos.":"Could not enable alerts."}finally{b.disabled=false}};
async function openReminder(){
 const p=nativePlugin();if(!p||opening||$("modal").open||settings.open||!storageOK)return;
 opening=true;try{if(!pendingOpen)pendingOpen=(await p.takeOpen())?.id??null;if($("modal").open||settings.open||!pendingOpen)return;
 const task=data.tasks.find(t=>t.id===pendingOpen&&!t.done);pendingOpen=null;if(task){selected=task.placeId;filter="pending";query="";$("search").value="";render();editTask(task.id)}}
 catch{}finally{opening=false}
}
function connectAlarms(){const p=nativePlugin();if(!p)return;void syncAlarms(true);if(nativeListener!==p&&typeof p.addListener==="function"){nativeListener=p;try{Promise.resolve(p.addListener("open",()=>void openReminder())).catch(()=>{nativeListener=null})}catch{nativeListener=null}}void openReminder()}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)connectAlarms()});window.addEventListener("focus",connectAlarms);window.addEventListener("pageshow",connectAlarms);$("modal").addEventListener("close",()=>setTimeout(openReminder,0));
function dateFields(task){const grid=el("div","date-fields"),dl=el("label","",T("dueDate")),date=el("input"),tl=el("label","",T("dueTime")),time=el("input");date.type="date";date.value=task?.dueDate||"";time.type="time";time.value=task?.dueTime||DEFAULT_TIME;time.disabled=!date.value;date.oninput=()=>{time.disabled=!date.value;if(!time.value)time.value=DEFAULT_TIME};dl.append(date);tl.append(time);grid.append(dl,tl);return [grid,date,time]}
function calendarDialog(task){const group=placeName(task.placeId);const summary=el("p","",task.text+" · "+dueLabel(task,lang));const instructions=el("p","",T("calendarInstructions")),consent=el("p","",T("calendarConsent")),notice=el("p","note",T("calendarNotSynced"));const link=el("a","calendar-link",T("googleCalendar"));link.href=calendarURL(task,group,lang);link.target="_blank";link.rel="noopener noreferrer";const download=el("button","small",T("downloadCalendar"));download.type="button";download.onclick=()=>{const blob=new Blob([calendarFile(task,group,lang)],{type:"text/calendar;charset=utf-8"}),url=URL.createObjectURL(blob);const a=el("a");a.href=url;a.download="mandado-listo.ics";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};const nativeAndroid=globalThis.Capacitor?.getPlatform?.()==="android";const calendarControls=nativeAndroid?[el("p","note",T("androidCalendarNotice"))]:[download];openModal("calendarTitle",[summary,instructions,link,...calendarControls,consent,notice],null)}
function editTask(taskId){const t=data.tasks.find(t=>t.id===taskId);if(!t)return;const [l,i]=field("reminder",t.text),[q,s]=listField(t.placeId),[grid,dt,tm]=dateFields(t);openModal("editReminder",[l,q,grid],()=>{const v=clean(i.value);if(!v)throw Error("writeTask");setDue(t,dt.value,tm.value);t.text=v;t.placeId=s.value;changed("reminderUpdated")},()=>confirmRemove("deleteReminder",T("deleteReminderCopy"),()=>{data.tasks=data.tasks.filter(v=>v.id!==t.id);changed("reminderDeleted")}))}
$("new-favorite").onclick=()=>{const [l,i]=field("favText",""),[q,s]=listField(selected==="all"?$("select-place").value:selected);openModal("newFavoriteTitle",[l,q],()=>{if(!addFavorite(data,s.value,i.value,id()))throw Error("favExists");changed("favSaved")})};
$("add-form").onsubmit=e=>{e.preventDefault();try{const record={};setDue(record,$("due-date").value,$("due-time").value);const newId=addTask(data,$("select-place").value,$("task").value,id());Object.assign(data.tasks.find(t=>t.id===newId),record);$("task").value="";$("due-date").value="";$("due-time").value=DEFAULT_TIME;$("due-time").disabled=true;$("add-date").open=false;if(selected!=="all")selected=$("select-place").value;filter="pending";query="";$("search").value="";changed("reminderAdded");$("task").focus()}catch(e){report(e.message)}};
$("due-date").oninput=()=>{$("due-time").disabled=!$("due-date").value;if(!$("due-time").value)$("due-time").value=DEFAULT_TIME};$("urgent-shortcut").onclick=()=>{selected="all";filter="urgent";query="";$("search").value="";render();$("list-title").scrollIntoView({block:"nearest"})};let renderedDay=localDay();const checkDay=()=>{const now=new Date(),current=localDay(now);if(current!==renderedDay){renderedDay=current;render()}else renderDueAlerts(now)};document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkDay()});window.addEventListener("focus",checkDay);window.addEventListener("pageshow",checkDay);setInterval(checkDay,30000);
$("search").oninput=e=>{query=e.target.value;render()};for(const b of document.querySelectorAll("[data-filter]"))b.onclick=()=>{filter=b.dataset.filter;render()};
$("clear-done").onclick=()=>confirmRemove("clearDone",selected==="all"?T("doneAll"):T("doneList",{name:placeName(selected)}),()=>{clearDone(data,selected);changed("doneRemoved")});
$("help").onclick=()=>openModal("helpTitle",["help1","help2","help3","help4","help5","helpAlerts"].map(k=>el("p","",T(k))),null);
function backupReport(key){transferMsg=key;$("backup-status").textContent=T(key)}
$("backup-export").onclick=async()=>{closeSettings();if(!storageOK){backupReport("backupStorageFail");return}const button=$("backup-export");button.disabled=true;try{const json=exportBackup(data,lang);const result=await exportFile(json,"mandado-listo-"+new Date().toISOString().replace(/[:.]/g,"-")+".json");backupReport(result==="native"?"backupShared":"backupDownloaded")}catch(e){backupReport(["backupInvalid","backupNativeFail","backupTooLarge"].includes(e.message)?e.message:"backupExportFail")}finally{button.disabled=false}};
$("backup-import").onclick=()=>{closeSettings();$("backup-file").click()};
$("backup-file").onchange=async()=>{const input=$("backup-file"),file=input.files?.[0];input.value="";if(!file)return;
 try{if(file.size>MAX_BACKUP_BYTES)throw Error("backupTooLarge");const backup=readBackup(await file.text());const counts={lists:backup.data.places.length,tasks:backup.data.tasks.length,favorites:backup.data.favorites.length};
 openModal("backupConfirmTitle",[el("p","",T("backupSummary",counts)),el("p","note",T("backupConfirmWarning"))],()=>{
  if(!storageOK)throw Error("backupStorageFail");
  const restored=restoreBackup(localStorage,backup,true);
  data=restored.data;lang=restored.preferences.language;selected="all";filter="pending";query="";$("search").value="";alertSignature=null;
  const url=new URL(location.href);url.searchParams.set("lang",lang);history.replaceState(null,"",url);applyLanguage();report();backupReport("backupRestored");
 },null,"backupReplace");
 }catch(e){backupReport(["backupInvalid","backupTooLarge"].includes(e.message)?e.message:"backupReadFail")}
};
$("list-export").onclick=async()=>{
 const button=$("list-export");
 const placeId=selected;
 if(placeId==="all"||listExporting)return;
 closeSettings();
 if(!storageOK){backupReport("backupStorageFail");return}
 listExporting=true;button.disabled=true;
 try{
  const json=exportListBackup(data,placeId,lang);
  const result=await exportFile(json,"mandado-lista-"+new Date().toISOString().replace(/[:.]/g,"-")+".json");
  backupReport(result==="native"?"backupShared":"backupDownloaded");
 }catch(e){backupReport(["backupInvalid","backupNativeFail","backupTooLarge"].includes(e.message)?e.message:"backupExportFail")}
 finally{listExporting=false;renderSettings()}
};
$("list-import").onclick=()=>{closeSettings();$("list-file").click()};
$("list-file").onchange=async()=>{
 const input=$("list-file"),file=input.files?.[0];input.value="";if(!file)return;
 try{
  if(file.size>MAX_BACKUP_BYTES)throw Error("backupTooLarge");
  const backup=readListBackup(await file.text());
  const [label,name]=field("name",suggestListName(data,backup,lang),60);
  const counts={name:backup.data.places[0].name,tasks:backup.data.tasks.length,favorites:backup.data.favorites.length};
  openModal("listImportTitle",[el("p","",T("listImportSummary",counts)),label,el("p","note",T("listImportWarning"))],()=>{
   if(!storageOK)throw Error("backupStorageFail");
   const imported=importListBackup(localStorage,data,backup,name.value,lang,id,true);
   data=imported.data;void syncAlarms(true);selected=imported.placeId;filter="all";query="";$("search").value="";alertSignature=null;
   render();report("listImported");backupReport("listImported");$("list-title").scrollIntoView({block:"center"});
  },null,"listImport");
 }catch(e){backupReport(e.message==="backupTooLarge"?"backupTooLarge":e.message==="backupInvalid"?"listInvalid":"backupReadFail")}
};
$("text-export").onclick=()=>{
 const text=formatListText(data,selected,lang);
 const field=el("textarea","text-export-preview");field.value=text;field.readOnly=true;field.rows=10;field.setAttribute("aria-label",T("textExportPreview"));field.setAttribute("spellcheck","false");
 const actions=el("div","text-export-actions"),copy=el("button","primary",T("textExportCopy")),status=el("p","note");copy.type="button";status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.hidden=true;
 const show=key=>{status.textContent=T(key);status.hidden=false};
 copy.onclick=async()=>{const ok=await copyListText(field);show(ok?"textExportCopied":"textExportManual")};
 actions.append(copy);
 if(canShareText()){
  const share=el("button","small",T("textExportShare"));share.type="button";
  share.onclick=async()=>{share.disabled=true;try{await shareListText(field.value,T("textExportTitle"));show("textExportShareOpened")}catch{show("textExportShareUnavailable")}finally{share.disabled=false}};actions.append(share);
 }
 openModal("textExportTitle",[el("p","",T("textExportHint")),field,actions,status],null);
};
applyLanguage();
connectAlarms();setTimeout(connectAlarms,500);
