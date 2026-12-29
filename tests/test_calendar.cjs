const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..','public');
class Animation {
 constructor(el,frames,options){this.el=el;this.frames=frames;this.options=options;this.playState='running';this.finished=new Promise((res,rej)=>{this.resolve=res;this.reject=rej});this.finished.catch(()=>{});}
 finish(){if(this.playState!=='running')return;this.playState='finished';this.resolve(this);}
 cancel(){if(this.playState==='running')this.reject(new Error('AbortError'));this.playState='idle';this.el.animations.delete(this);}
}
class El{
 constructor(){this.listeners={};this.style={};this.map={};this.open=false;this.paused=true;this.animations=new Set();
 this.classList={set:new Set(),add(n){this.set.add(n)},toggle(n,b){b?this.set.add(n):this.set.delete(n)},contains(n){return this.set.has(n)}}}
 addEventListener(n,f){(this.listeners[n]??=[]).push(f)}
 fire(n,e={}){for(const f of this.listeners[n]??[])f({target:this,preventDefault(){},...e})}
 append(el){if(el.id)nodes[el.id]=el}
 querySelector(s){return this.map[s]??=new El}
 setAttribute(){}
 matches(){return false}
 getBoundingClientRect(){return {left:20,top:20,width:200,height:300,right:220,bottom:320}}
 showModal(){this.open=true}
 close(){this.open=false;this.fire('close')}
 focus(){}
 animate(frames,options){const a=new Animation(this,frames,options);this.animations.add(a);return a}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
 insertAdjacentHTML(where,markup){assert.equal(where,'beforeend');this.inserted=markup;}
}
const nodes={},get=id=>nodes[id]??=new El,body=new El;
function computed(el){
 let style={transform:'none',opacity:'1'};
 for(const a of el.animations){
  if(a.playState==='running')style={...style,...a.frames[0]};
  if(a.playState==='finished'&&a.options.fill==='forwards')style={...style,...a.frames.at(-1)};
 }
 return style;
}
let now=Date.UTC(2026,11,28,12);
class TestDate extends Date {static now(){return now}}
const context={Date:TestDate,document:{body,getElementById:get,createElement:()=>new El,querySelector:get},
 location:{search:'?preview=1'},URLSearchParams,localStorage:{getItem:()=>null,setItem(){}},
 matchMedia:()=>({matches:false}),getComputedStyle:computed,setInterval(){},console};
vm.createContext(context);
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...index.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m=>m[1].split('?')[0]);
assert.equal(scripts.length,4);
for(const script of scripts) vm.runInContext(fs.readFileSync(path.join(root,script),'utf8'),context,{filename:script});
const ev=s=>vm.runInContext(s,context);const flush=()=>new Promise(r=>setImmediate(r));
const card=get('door-27'),dialog=get('cityDialog'),cover=dialog.querySelector('.cinema-cover');
(async()=>{
 assert.match(body.inserted,/Тут только мемы/);
 assert.doesNotMatch(index,/previewToggle|previewBanner|предпросмотр/i);
 assert.equal(ev('typeof preview'),'undefined');
 assert.equal(ev('typeof previewOpened'),'undefined');
 assert.equal(ev('calendarPeriodLabel'),'29 декабря – 2 января');
 assert.equal(ev('calendarYearLabel'),'2026–2027');
 const expected=['29 декабря','30 декабря','31 декабря','1 января','2 января'];
 for(let slot=27;slot<=31;slot++){
   const timestamp=Date.UTC(2026,11,29+slot-27)-3*3600000;
   assert.equal(ev('dateLabel('+slot+')'),expected[slot-27]);
   assert.equal(ev('unlockTime('+slot+')'),timestamp);
   assert.equal(ev('canOpen('+slot+','+(timestamp-1)+')'),false);
   assert.equal(ev('canOpen('+slot+','+timestamp+')'),true);
 }
 assert.match(card.innerHTML,/>29<small>декабря<\/small>/);
 assert.match(get('door-30').innerHTML,/>1<\/span><span class="month">января/);
 assert.match(get('door-31').innerHTML,/>2<\/span><span class="month">января/);
 assert(ev('doors.every(d=>!canOpen(d.day))'));
 assert.match(card.innerHTML,/class="seb-logo"/);
 card.fire('pointerenter',{pointerType:'mouse'});await flush();
 assert(!body.classList.contains('city-hover'));assert(ev('cityAudio.paused'));
 card.fire('click');assert(get('surprise').open);get('closeDialog').fire('click');
 ev('openCity()');assert(!dialog.open);
 assert.equal(get('progressText').textContent,'Открыто 0 из 5');
 for(let slot=27;slot<=31;slot++){
   const midnight=Date.UTC(2026,11,29+slot-27)-3*3600000;
   const door=get('door-'+slot);
   now=midnight-1;ev('tick()');
   assert(!door.classList.contains('is-available'));
   door.fire('click');assert(!dialog.open);assert(get('surprise').open);
   assert.equal(get('modalHeading').textContent,'Всё в своё время');
   get('closeDialog').fire('click');
   now=midnight;ev('tick()');
   for(let id=27;id<=31;id++)assert.equal(get('door-'+id).classList.contains('is-available'),id<=slot);
 }
 now=Date.UTC(2026,11,28,21);ev('tick()');await flush();
 card.fire('pointerleave');
 get('pageVolume').value='35';get('pageVolume').fire('input');
 for(let i=0;i<6;i++){
  card.fire('pointerenter',{pointerType:'mouse'});await flush();
  assert(body.classList.contains('city-hover'));
  assert.equal(ev('loadedTrack'),'humming');assert.match(ev('cityAudio.src'),/day27-humming\.mp3/);
  card.fire('click');await flush();assert(dialog.open);
  assert.equal(ev('loadedTrack'),'summer');assert.match(ev('cityAudio.src'),/day27-summer-montage\.mp3/);assert.equal(ev('cityAudio.volume'),.35);
  if(i%2===0){ev('cityEntrance.finish()');ev('cityCoverEntrance.finish()');assert.equal(computed(dialog).opacity,'1');}
  if(i%2===0)get('cityClose').fire('click');else dialog.fire('cancel');
  ev('cityExit.finish()');await flush();
  assert(!dialog.open);assert.equal(dialog.animations.size,0);assert.equal(cover.animations.size,0);
  assert.equal(computed(dialog).opacity,'1');assert(ev('cityAudio.paused'));
 }
 assert.equal(get('progressText').textContent,'Открыто 1 из 5');
 for(let slot=28;slot<=31;slot++){
   now=Date.UTC(2026,11,29+slot-27)-3*3600000;ev('tick()');
   get('door-'+slot).fire('click');
   assert.equal(get('modalHeading').textContent,ev('doors['+(slot-27)+'].title'));
   get('closeDialog').fire('click');
 }
 assert.equal(get('progressText').textContent,'Открыто 5 из 5');
 console.log('PASS: all five midnight unlocks, blocked ?preview=1, progress, both tracks, volume and six open/close cycles');
})().catch(e=>{console.error(e);process.exit(1)});
