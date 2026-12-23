export const DEFAULT_TIME="08:00";
export function localDay(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-")}
export function validDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value||""))return false;const d=new Date(value+"T12:00:00");return !Number.isNaN(d.getTime())&&localDay(d)===value}
export function validTime(value){return /^([01]\d|2[0-3]):[0-5]\d$/.test(value||"")}
export function setDue(task,date,time){if(!date){delete task.dueDate;delete task.dueTime;return}if(!validDate(date)||!validTime(time||DEFAULT_TIME))throw Error("invalidDue");task.dueDate=date;task.dueTime=time||DEFAULT_TIME}
export function dueStatus(t,today=localDay()){if(!validDate(t.dueDate))return null;return t.dueDate<today?"overdue":t.dueDate===today?"today":"upcoming"}
export function urgent(t,today=localDay()){return !t.done&&["today","overdue"].includes(dueStatus(t,today))}
export function compareDue(a,b){return (a.dueDate||"9999-12-31").localeCompare(b.dueDate||"9999-12-31")||(a.dueTime||DEFAULT_TIME).localeCompare(b.dueTime||DEFAULT_TIME)}
export function dueLabel(t,lang){if(!validDate(t.dueDate))return "";const date=new Date(t.dueDate+"T"+(validTime(t.dueTime)?t.dueTime:DEFAULT_TIME)+":00");return new Intl.DateTimeFormat(lang==="en"?"en-US":"es-CR",{dateStyle:"medium",timeStyle:"short"}).format(date)}
function asUTC(date){return date.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"")}
export function eventTimes(task){if(!validDate(task.dueDate))throw Error("invalidDue");const start=new Date(task.dueDate+"T"+(validTime(task.dueTime)?task.dueTime:DEFAULT_TIME)+":00");if(Number.isNaN(start.valueOf()))throw Error("invalidDue");return {start,end:new Date(start.valueOf()+15*60*1000)}}
export function calendarURL(task,group,lang){const {start,end}=eventTimes(task);const url=new URL("https://calendar.google.com/calendar/render");url.search=new URLSearchParams({action:"TEMPLATE",text:task.text,dates:asUTC(start)+"/"+asUTC(end),details:(lang==="en"?"Ready List · List: ":"Mandado Listo · Lista: ")+group,ctz:Intl.DateTimeFormat().resolvedOptions().timeZone,sprop:"website:mandado-listo"}).toString();return url.href}
function esc(value){return String(value).replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,")}
function fold(line){let out="",part="",bytes=0;for(const c of line){const n=new TextEncoder().encode(c).length;if(bytes+n>75){out+=part+"\r\n";part=" ";bytes=1}part+=c;bytes+=n}return out+part}
export function calendarFile(task,group,lang,now=new Date()){const {start,end}=eventTimes(task);const uid=String(task.id).replace(/[^a-zA-Z0-9_-]/g,"");return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Mandado Listo//Reminder//ES","CALSCALE:GREGORIAN","BEGIN:VEVENT", "UID:"+uid+"@mandado-listo.local","DTSTAMP:"+asUTC(now),"DTSTART:"+asUTC(start),"DTEND:"+asUTC(end),"SUMMARY:"+esc(task.text),"DESCRIPTION:"+esc((lang==="en"?"Ready List · List: ":"Mandado Listo · Lista: ")+group),"TRANSP:TRANSPARENT","BEGIN:VALARM","TRIGGER:PT0M","ACTION:DISPLAY","DESCRIPTION:"+esc(task.text),"END:VALARM","END:VEVENT","END:VCALENDAR"].map(fold).join("\r\n")+"\r\n"}

export const ALERT_LEAD_MINUTES=30;
// Only today's unfinished reminders; compare local wall-clock time, not UTC dates.
export function alertStatus(task,now=new Date()){
 if(task.done||!validDate(task.dueDate)||task.dueDate!==localDay(now))return null;
 const minutes=(eventTimes(task).start.getTime()-now.getTime())/60000;
 return minutes<=0?"alertDue":minutes<=ALERT_LEAD_MINUTES?"alertSoon":null;
}
export function activeAlerts(tasks,now=new Date()){
 return tasks.map(task=>({task,status:alertStatus(task,now)})).filter(a=>a.status!==null).sort((a,b)=>compareDue(a.task,b.task));
}
