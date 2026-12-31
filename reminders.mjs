import {DEFAULT_TIME,validDate,validTime} from "./dates.mjs?v=5";
// The native alarm stores only IDs, local wall-clock dates/times and fired state.
export function alarmPlan(data,language){
 const seen=new Set(),reminders=[];
 for(const t of data.tasks){
  if(t.done||typeof t.id!=="string"||!/^[A-Za-z0-9_-]{1,128}$/.test(t.id)||seen.has(t.id)||!validDate(t.dueDate))continue;
  seen.add(t.id);reminders.push({id:t.id,date:t.dueDate,time:validTime(t.dueTime)?t.dueTime:DEFAULT_TIME});
 }
 return {language,reminders:reminders.sort((a,b)=>a.id.localeCompare(b.id))};
}
export function nativePlugin(cap=globalThis.Capacitor){
 try{if(cap?.getPlatform?.()!=="android"||!cap.isPluginAvailable?.("TaskReminders"))return null;const p=cap.Plugins?.TaskReminders;return p&&typeof p.sync==="function"&&typeof p.enable==="function"&&typeof p.takeOpen==="function"?p:null}catch{return null}
}
export function createSync(snapshot,plugin,onResult){
 let chain=Promise.resolve(),last="";
 return force=>{chain=chain.then(async()=>{const p=plugin(),data=snapshot();if(!p||!data)return;const key=JSON.stringify(data);if(!force&&key===last)return;try{const result=await p.sync(data);last=key;onResult(result,null)}catch(e){last="";onResult(null,e)}}).catch(()=>{last=""});return chain};
}
