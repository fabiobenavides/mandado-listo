import {tr,displayName} from "./i18n.mjs?v=9";
import {compareDue,dueLabel} from "./dates.mjs?v=5";

const oneLine=value=>String(value).replace(/[\r\n\t]+/g," ").trim();
export function formatListText(data,placeId,lang){
 const places=placeId==="all"?data.places:data.places.filter(p=>p.id===placeId);
 const blocks=places.map(place=>{
  const tasks=data.tasks.filter(t=>t.placeId===place.id).sort(compareDue);
  const lines=tasks.map(task=>{
   const date=dueLabel(task,lang);
   return (task.done?"☑ ":"☐ ")+oneLine(task.text)+(date?" ("+date+")":"");
  });
  return [oneLine(displayName(place,lang)),...(lines.length?lines:[tr(lang,"textExportEmpty")])].join("\n");
 });
 return blocks.length?blocks.join("\n\n"):tr(lang,"textExportNoLists");
}
// Clipboard support differs across browsers and Android WebView. When unavailable,
// preserve the text selection for manual copying (never pretend copying succeeded).
export async function copyListText(field,clipboard=globalThis.navigator?.clipboard,doc=globalThis.document){
 const value=field.value;
 if(clipboard?.writeText){try{await clipboard.writeText(value);return true}catch{}}
 field.focus();field.select();field.setSelectionRange?.(0,value.length);
 try{return doc?.execCommand?.("copy")===true}catch{return false}
}
export function canShareText(cap=globalThis.Capacitor){
 return !!(cap?.isNativePlatform?.()&&cap.isPluginAvailable?.("Share")&&cap.Plugins?.Share?.share);
}
export async function shareListText(text,title,cap=globalThis.Capacitor){
 if(!canShareText(cap))throw Error("textExportShareUnavailable");
 // Invoked only after user presses Share; the Android chooser controls destination.
 await cap.Plugins.Share.share({text,title});
}
