export const KEY="mandado-listo:v1";
export function initial(){return {places:[{id:"super",name:"Supermercado",icon:"🛒"},{id:"meat",name:"Carnicería",icon:"🥩"},{id:"errands",name:"Mandados",icon:"📍"}],tasks:[],favorites:[]}}
export function clean(text,max=180){return String(text||"").trim().slice(0,max)}
export function addPlace(state,name,id){name=clean(name,60);if(!name)throw Error("Escribí el nombre del lugar.");if(state.places.some(p=>p.name.toLocaleLowerCase()===name.toLocaleLowerCase()))throw Error("Ya existe un lugar con ese nombre.");state.places.push({id,name,icon:"📍"});return id}
export function renamePlace(state,id,name){name=clean(name,60);if(!name)throw Error("Escribí el nombre del lugar.");if(state.places.some(p=>p.id!==id&&p.name.toLocaleLowerCase()===name.toLocaleLowerCase()))throw Error("Ya existe un lugar con ese nombre.");const p=state.places.find(p=>p.id===id);if(p)p.name=name}
export function addTask(state,placeId,text,id){text=clean(text);if(!text||!state.places.some(p=>p.id===placeId))throw Error("Escribí un recordatorio y elegí su lugar.");state.tasks.push({id,placeId,text,done:false});return id}
export function toggleTask(state,id){const task=state.tasks.find(t=>t.id===id);if(task)task.done=!task.done;return task?.done}
export function removePlace(state,id){state.places=state.places.filter(p=>p.id!==id);state.tasks=state.tasks.filter(t=>t.placeId!==id);state.favorites=state.favorites.filter(f=>f.placeId!==id)}
export function clearDone(state,placeId){state.tasks=state.tasks.filter(t=>!t.done||(placeId!=="all"&&t.placeId!==placeId))}
export function filtered(state,placeId="all",filter="pending",search=""){const norm=v=>v.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");const q=norm(search.trim());return state.tasks.filter(t=>(placeId==="all"||t.placeId===placeId)&&(filter==="all"||(filter==="done")===t.done)&&(!q||norm(t.text+" "+(state.places.find(p=>p.id===t.placeId)?.name||"")).includes(q)))}
export function parse(raw){if(!raw)return initial();const state=JSON.parse(raw);if(!state||!Array.isArray(state.places)||!Array.isArray(state.tasks))throw Error("Formato de datos inválido");if(!Array.isArray(state.favorites))state.favorites=[];return state}

const same=(a,b)=>clean(a).toLocaleLowerCase()===clean(b).toLocaleLowerCase();
export function findFavorite(state,placeId,text){return state.favorites.find(f=>f.placeId===placeId&&same(f.text,text))}
export function addFavorite(state,placeId,text,id){text=clean(text);if(!text||!state.places.some(p=>p.id===placeId))throw Error("Escribí un favorito y elegí su lugar.");if(findFavorite(state,placeId,text))return false;state.favorites.push({id,placeId,text});return true}
export function removeFavorite(state,id){state.favorites=state.favorites.filter(f=>f.id!==id)}
export function reuseFavorite(state,id,newId){const f=state.favorites.find(f=>f.id===id);if(!f||state.tasks.some(t=>!t.done&&t.placeId===f.placeId&&same(t.text,f.text)))return false;addTask(state,f.placeId,f.text,newId);return true}
