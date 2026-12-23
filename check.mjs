import assert from 'node:assert/strict';import {initial,addPlace,renamePlace,addTask,toggleTask,filtered,removePlace,clearDone,parse} from './core.mjs';const s=initial();addPlace(s,'Farmacia','ph');addTask(s,'super','Comprar leche','t');addTask(s,'ph','Recoger medicinas','u');assert.equal(filtered(s,'all','pending').length,2);toggleTask(s,'t');assert.equal(filtered(s,'super','done')[0].text,'Comprar leche');assert.equal(filtered(s,'all','pending','FARMACIA')[0].id,'u');let restored=parse(JSON.stringify(s));toggleTask(restored,'t');assert.equal(filtered(restored,'super','pending').length,1);renamePlace(restored,'ph','Farmacia central');assert.equal(filtered(restored,'ph','all')[0].id,'u');assert.throws(()=>addPlace(restored,'supermercado','x'));removePlace(restored,'ph');assert.equal(restored.tasks.length,1);toggleTask(restored,'t');clearDone(restored,'super');assert.equal(restored.tasks.length,0);console.log('Model checks passed')
import {addFavorite,findFavorite,removeFavorite,reuseFavorite} from './core.mjs';
const old=parse(JSON.stringify({places:initial().places,tasks:[{id:'original',placeId:'super',text:'Leche',done:true}]}));
assert.deepEqual(old.favorites,[]);
assert.equal(addFavorite(old,'super','Leche','f'),true);
assert.equal(addFavorite(old,'super',' leche ','dup'),false);
assert.equal(reuseFavorite(old,'f','new'),true);
assert.equal(reuseFavorite(old,'f','dup'),false);
assert.equal(filtered(old,'super','pending').length,1);
clearDone(old,'super');assert.equal(findFavorite(old,'super','LECHE').id,'f');
const reloaded=parse(JSON.stringify(old));removeFavorite(reloaded,'f');assert.equal(reloaded.tasks.length,1);
addFavorite(reloaded,'super','Leche','f2');removePlace(reloaded,'super');assert.equal(reloaded.favorites.length,0);
console.log('Favorites and legacy persistence checks passed');
import {tr,displayName,readLanguage} from './i18n.mjs';
assert.equal(readLanguage('?lang=en','es'),'en');
assert.equal(readLanguage('', 'en'),'en');
assert.equal(displayName(initial().places[0],'en'),'Grocery store');
assert.equal(displayName({id:'super',name:'Mi súper'},'en'),'Mi súper');
assert.equal(tr('en','markDone',{name:'Comprar leche'}),'Mark Comprar leche as done');
const event=initial();addPlace(event,'Cumpleaños Ana','party');addTask(event,'party','Comprar pastel','cake');toggleTask(event,'cake');assert.equal(filtered(parse(JSON.stringify(event)),'party','done').length,1);
console.log('Language, custom list and data retention checks passed');

import {setDue,localDay,urgent,dueStatus,calendarURL,calendarFile,compareDue} from './dates.mjs';
const reminder={id:'date-1',text:'Comprar pastel, café; leche',done:false};
setDue(reminder,'2026-12-25','09:15');assert.equal(dueStatus(reminder,'2026-12-25'),'today');assert.equal(urgent(reminder,'2026-12-26'),true);assert.equal(urgent(reminder,'2026-12-24'),false);assert.equal(compareDue(reminder,{}),-1);
const url=new URL(calendarURL(reminder,'Cumpleaños','es'));assert.equal(url.hostname,'calendar.google.com');assert.equal(url.searchParams.get('text'),reminder.text);assert.equal(url.searchParams.get('action'),'TEMPLATE');
const ics=calendarFile(reminder,'Cumpleaños','es');assert.ok(ics.includes('BEGIN:VALARM'));assert.ok(ics.includes('TRIGGER:PT0M'));assert.ok(ics.includes('SUMMARY:Comprar pastel\\, café\\; leche'));
assert.throws(()=>setDue({},'2026-02-30','08:00'));setDue(reminder,'','');assert.equal(urgent(reminder,'2026-12-26'),false);assert.equal(reminder.dueDate,undefined);
console.log('Due date and calendar export checks passed');
