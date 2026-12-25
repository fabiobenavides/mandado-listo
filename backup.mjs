import {KEY} from "./core.mjs";
import {LANG_KEY,displayName} from "./i18n.mjs";
import {validDate,validTime} from "./dates.mjs";
export const MAX_BACKUP_BYTES=4*1024*1024;
const TYPE="mandado-listo";
function invalid(){throw Error("backupInvalid")}
const object=(v)=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
function shape(v,required,optional=[]){if(!object(v)||!required.every(k=>Object.hasOwn(v,k))||Object.keys(v).some(k=>!required.includes(k)&&!optional.includes(k)))invalid()}
function str(v,max){if(typeof v!=="string"||!v.trim()||v.length>max)invalid();return v}
function id(v){if(typeof v!=="string"||!/^[A-Za-z0-9_-]{1,128}$/.test(v)||v==="all")invalid();return v}
function unique(items){const ids=new Set();for(const v of items){if(ids.has(v.id))invalid();ids.add(v.id)}return ids}
function array(v){if(!Array.isArray(v)||v.length>20000)invalid();return v}
export function validateBackup(raw){
 shape(raw,["app","version","exportedAt","data","preferences"]);
 if(raw.app!==TYPE||raw.version!==1||typeof raw.exportedAt!=="string"||!Number.isFinite(Date.parse(raw.exportedAt)))invalid();
 shape(raw.data,["places","tasks","favorites"]);shape(raw.preferences,["language"]);
 const language=raw.preferences.language;if(language!=="es"&&language!=="en")invalid();
 const places=array(raw.data.places).map(p=>{shape(p,["id","name","icon"],["kind"]);const v={id:id(p.id),name:str(p.name,60),icon:str(p.icon,32)};if(Object.hasOwn(p,"kind")){if(!["general","place","event","person"].includes(p.kind))invalid();v.kind=p.kind}return v});
 const placeIDs=unique(places);
 const tasks=array(raw.data.tasks).map(t=>{shape(t,["id","placeId","text","done"],["dueDate","dueTime"]);const v={id:id(t.id),placeId:id(t.placeId),text:str(t.text,180),done:t.done};if(!placeIDs.has(v.placeId)||typeof v.done!=="boolean")invalid();if(Object.hasOwn(t,"dueDate")){if(typeof t.dueDate!=="string"||!validDate(t.dueDate))invalid();v.dueDate=t.dueDate;if(Object.hasOwn(t,"dueTime")){if(typeof t.dueTime!=="string"||!validTime(t.dueTime))invalid();v.dueTime=t.dueTime}}else if(Object.hasOwn(t,"dueTime"))invalid();return v});
 unique(tasks);
 const favorites=array(raw.data.favorites).map(t=>{shape(t,["id","placeId","text"]);const v={id:id(t.id),placeId:id(t.placeId),text:str(t.text,180)};if(!placeIDs.has(v.placeId))invalid();return v});unique(favorites);
 return {app:TYPE,version:1,exportedAt:raw.exportedAt,data:{places,tasks,favorites},preferences:{language}};
}
export function readBackup(text){if(typeof text!=="string"||new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)throw Error("backupTooLarge");let raw;try{raw=JSON.parse(text)}catch{invalid()}return validateBackup(raw)}
export function exportBackup(data,language,now=new Date()){const backup=validateBackup({app:TYPE,version:1,exportedAt:now.toISOString(),data,preferences:{language}});const json=JSON.stringify(backup,null,2);if(new TextEncoder().encode(json).length>MAX_BACKUP_BYTES)throw Error("backupTooLarge");return json}
export function restoreBackup(storage,backup,confirmed){
 if(confirmed!==true)return false;
 const validated=validateBackup(backup),oldLang=storage.getItem(LANG_KEY);
 // Write language first; the primary state is committed last. Roll back the
 // preference if localStorage refuses the main state (e.g. quota exceeded).
 try{storage.setItem(LANG_KEY,validated.preferences.language);storage.setItem(KEY,JSON.stringify(validated.data))}
 catch{try{if(oldLang===null)storage.removeItem(LANG_KEY);else storage.setItem(LANG_KEY,oldLang)}catch{}throw Error("backupStorageFail")}
 return validated;
}
export async function exportFile(json,filename,cap=globalThis.Capacitor){
 if(cap?.isNativePlatform?.()){
  if(!cap.isPluginAvailable?.("Filesystem")||!cap.isPluginAvailable?.("Share")||!cap.Plugins?.Filesystem?.writeFile||!cap.Plugins?.Share?.share)throw Error("backupNativeFail");
  const file=await cap.Plugins.Filesystem.writeFile({path:filename,data:json,directory:"CACHE",encoding:"utf8"});
  if(typeof file?.uri!=="string"||!file.uri.startsWith("file://"))throw Error("backupNativeFail");
  await cap.Plugins.Share.share({files:[file.uri],title:filename});return "native";
 }
 const url=URL.createObjectURL(new Blob([json],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return "web";
}

const LIST_TYPE="mandado-listo-list";
export function validateListBackup(raw){
 shape(raw,["app","version","exportedAt","data"]);
 if(raw.app!==LIST_TYPE)invalid();
 const validated=validateBackup({app:TYPE,version:raw.version,exportedAt:raw.exportedAt,data:raw.data,preferences:{language:"es"}});
 if(validated.data.places.length!==1)invalid();
 return {app:LIST_TYPE,version:1,exportedAt:validated.exportedAt,data:validated.data};
}
export function readListBackup(text){
 if(typeof text!=="string"||new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)throw Error("backupTooLarge");
 let raw;try{raw=JSON.parse(text)}catch{invalid()}
 return validateListBackup(raw);
}
export function exportListBackup(data,placeId,language,now=new Date()){
 const place=data.places.find(p=>p.id===placeId);
 if(!place)invalid();
 const copy={...place,name:displayName(place,language)};
 if(!copy.kind&&["super","meat","errands"].includes(place.id))copy.kind="place";
 const backup=validateListBackup({app:LIST_TYPE,version:1,exportedAt:now.toISOString(),data:{places:[copy],tasks:data.tasks.filter(t=>t.placeId===placeId),favorites:data.favorites.filter(f=>f.placeId===placeId)}});
 const json=JSON.stringify(backup,null,2);
 if(new TextEncoder().encode(json).length>MAX_BACKUP_BYTES)throw Error("backupTooLarge");
 return json;
}
const normalized=name=>name.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function nameTaken(state,name,language){
 return state.places.some(p=>normalized(p.name)===normalized(name)||normalized(displayName(p,language))===normalized(name));
}
export function suggestListName(state,backup,language){
 const name=validateListBackup(backup).data.places[0].name;
 if(!nameTaken(state,name,language))return name;
 for(let i=2;i<=state.places.length+2;i++){
  const suffix=" ("+i+")",candidate=name.slice(0,60-suffix.length)+suffix;
  if(!nameTaken(state,candidate,language))return candidate;
 }
 throw Error("duplicateName");
}
export function importListBackup(storage,state,backup,name,language,makeId,confirmed){
 if(confirmed!==true)return false;
 const list=validateListBackup(backup).data;
 name=typeof name==="string"?name.trim():"";
 if(!name||name.length>60)throw Error("emptyName");
 if(nameTaken(state,name,language))throw Error("duplicateName");
 // Imported records are always copies. Never reuse source IDs or change other lists.
 const used=new Set(["all","super","meat","errands",...state.places.map(p=>p.id),...state.tasks.map(t=>t.id),...state.favorites.map(f=>f.id)]);
 function freshId(){
  for(let i=0;i<20;i++){const next=id(makeId());if(!used.has(next)){used.add(next);return next}}
  throw Error("backupInvalid");
 }
 const placeId=freshId();
 const next={places:[...state.places,{...list.places[0],id:placeId,name}],tasks:[...state.tasks,...list.tasks.map(t=>({...t,id:freshId(),placeId}))],favorites:[...state.favorites,...list.favorites.map(f=>({...f,id:freshId(),placeId}))]};
 // Commit once; only return new state after storage succeeds. Language is untouched.
 try{storage.setItem(KEY,JSON.stringify(next))}catch{throw Error("backupStorageFail")}
 return {data:next,placeId};
}
