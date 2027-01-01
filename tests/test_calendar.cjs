const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..','public');
class Animation {
 constructor(el,frames,options){this.el=el;this.frames=frames;this.options=options;this.playState='running';this.finished=new Promise((res,rej)=>{this.resolve=res;this.reject=rej});this.finished.catch(()=>{});}
 finish(){if(this.playState!=='running')return;this.playState='finished';this.resolve(this);}
 cancel(){if(this.playState==='running')this.reject(new Error('AbortError'));this.playState='idle';this.el.animations.delete(this);}
}
class El{
 constructor(){this.listeners={};this.style={setProperty(n,v){this[n]=v}};this.map={};this.children=[];this.attrs={};this.open=false;this.paused=true;this.animations=new Set();
 this.classList={set:new Set(),add(n){this.set.add(n)},remove(n){this.set.delete(n)},toggle(n,b){b?this.set.add(n):this.set.delete(n)},contains(n){return this.set.has(n)}}}
 addEventListener(n,f){(this.listeners[n]??=[]).push(f)}
 fire(n,e={}){for(const f of this.listeners[n]??[])f({target:this,preventDefault(){},...e})}
 append(el){if(el.id)nodes[el.id]=el}
 querySelector(s){return this.map[s]??=new El}
 querySelectorAll(s){assert.equal(s,'.jan1-photo');return this.photoButtons??=Array.from({length:5},()=>new El)}
 setAttribute(n,v){this.attrs[n]=String(v)}
 replaceChildren(){this.children=[]}
 appendChild(el){this.children.push(el)}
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
const intervals=new Map();let intervalId=0;
class TestDate extends Date {static now(){return now}}
const context={Date:TestDate,document:{body,getElementById:get,createElement:()=>new El,querySelector:get},
 location:{search:'?preview=1'},URLSearchParams,localStorage:{getItem:()=>null,setItem(){}},
 matchMedia:()=>({matches:false}),getComputedStyle:computed,setInterval(cb,ms){const id=++intervalId;intervals.set(id,{cb,ms});return id},clearInterval(id){intervals.delete(id)},console};
vm.createContext(context);
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...index.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m=>m[1].split('?')[0]);
assert.equal(scripts.length,5);
for(const script of scripts) vm.runInContext(fs.readFileSync(path.join(root,script),'utf8'),context,{filename:script});
const ev=s=>vm.runInContext(s,context);const flush=()=>new Promise(r=>setImmediate(r));
const card=get('door-27'),dialog=get('cityDialog'),cover=dialog.querySelector('.cinema-cover');
(async()=>{
 assert.match(body.inserted,/Тут только мемы/);
 assert.doesNotMatch(index,/previewToggle|previewBanner|предпросмотр/i);
 assert.equal(ev('typeof preview'),'undefined');
 assert.equal(ev('typeof previewOpened'),'undefined');
 assert.doesNotMatch(index,/debugToggle|debugDate|debug-controls|Режим отладки/i);
 assert.equal(ev('typeof debugMode'),'undefined');
 assert.equal(ev('typeof debugSlot'),'undefined');
 const second=get('door-28');
 const third=get('door-29');
 assert(third.classList.contains('slytherin-door'));
 assert.match(third.innerHTML,/class="slytherin-emblem"/);
 assert.match(third.innerHTML,/>31<\/span><span class="month">декабря/);
 const albumMarkup=index.slice(index.indexOf('<div class="friends-album-grid">'),index.indexOf('</dialog>',index.indexOf('<div class="friends-album-grid">')));
 assert.equal((albumMarkup.match(/class="friends-story-image"/g)||[]).length,4);
 assert.equal((albumMarkup.match(/<p>/g)||[]).length,8);
 assert.doesNotMatch(albumMarkup,/<(?:strong|b)(?:\s|>)/i);
 assert(second.classList.contains('friends-door'));
 assert.match(second.innerHTML,/class="friends-emblem"/);
 assert.match(second.innerHTML,/day28-fashion\.png/);
 assert.match(second.innerHTML,/>30<small>декабря<\/small>/);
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
 assert.doesNotMatch(card.innerHTML,/Город звёзд|city-label/);
 assert.match(body.inserted,/aria-label="29 декабря"/);
 assert(ev("doors.every(d=>!Object.hasOwn(d,'title'))"));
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
   assert.equal(get('modalHeading').hidden,false);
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
 // Hovering on December 29 cannot reveal the next day's background or audio.
 now=Date.UTC(2026,11,29,21)-1;ev('tick()');
 second.fire('pointerenter',{pointerType:'mouse'});await flush();
 assert(!body.classList.contains('friends-hover'));assert(ev('cityAudio.paused'));
 // A card already under the pointer becomes active when Moscow midnight arrives.
 now++;ev('tick()');await flush();
 assert(body.classList.contains('friends-hover'));assert(!body.classList.contains('city-hover'));
 assert.equal(ev('loadedTrack'),'bard');assert.match(ev('cityAudio.src'),/day28-bard-dance\.mp3/);
 assert.equal(ev('cityAudio.loop'),true);assert.equal(ev('cityAudio.volume'),.35);assert(!ev('cityAudio.paused'));
 second.fire('pointerleave');await flush();
 assert(!body.classList.contains('friends-hover'));assert(ev('cityAudio.paused'));
 second.fire('pointerenter',{pointerType:'mouse'});await flush();
 get('soundToggle').fire('click');await flush();
 assert(body.classList.contains('friends-hover'));assert(ev('cityAudio.paused'));
 get('soundToggle').fire('click');await flush();assert(!ev('cityAudio.paused'));
 card.fire('pointerenter',{pointerType:'mouse'});await flush();
 assert(body.classList.contains('city-hover'));assert(!body.classList.contains('friends-hover'));assert.equal(ev('loadedTrack'),'humming');
 card.fire('pointerleave');second.fire('pointerenter',{pointerType:'mouse'});await flush();
 second.fire('click');await flush();
 assert(get('friendsAlbum').open);assert(!get('surprise').open);
 assert(body.classList.contains('friends-open'));assert(!body.classList.contains('friends-hover'));
 assert.equal(ev('loadedTrack'),'friendsAlbum');assert.match(ev('cityAudio.src'),/day28-ill-be-there-for-you\.mp3/);
 assert(Math.abs(ev('cityAudio.volume')-.35*.45)<1e-9);
 get('friendsAlbumVolume').value='80';get('friendsAlbumVolume').fire('input');
 assert(Math.abs(ev('cityAudio.volume')-.8*.45)<1e-9);
 assert.equal(get('pageVolume').value,'80');assert.equal(get('cityVolume').value,'80');
 get('friendsAlbumSound').fire('click');await flush();assert(ev('cityAudio.paused'));
 get('friendsAlbumSound').fire('click');await flush();assert(!ev('cityAudio.paused'));
 get('friendsAlbumClose').fire('click');assert(!get('friendsAlbum').open);assert(ev('cityAudio.paused'));
 for(let i=0;i<3;i++){second.fire('click');await flush();assert(get('friendsAlbum').open);get('friendsAlbum').fire('cancel');assert(!get('friendsAlbum').open);assert(ev('cityAudio.paused'));}
 // The third card stays locked until Moscow midnight on December 31.
 const unlock=Date.UTC(2026,11,30,21),gallery=get('slytherinGallery');
 now=unlock-1;ev('tick()');third.fire('pointerenter',{pointerType:'mouse'});await flush();
 assert(!body.classList.contains('slytherin-hover'));assert(ev('cityAudio.paused'));
 assert.equal(ev('slytherinHoverTimer'),null);
 now=unlock;ev('tick()');await flush();
 assert(body.classList.contains('slytherin-hover'));
 assert.equal(ev('loadedTrack'),'slytherinHover');assert.match(ev('cityAudio.src'),/day29-catherine-howards-fate\.mp3/);
 const hoverTimer=ev('slytherinHoverTimer');
 assert.equal(intervals.get(hoverTimer).ms,2500);
 function frameIs(n){for(let i=0;i<6;i++)assert.equal(get('slytherinHoverFrame'+i).classList.contains('is-active'),i===n)}
 frameIs(0);for(let n=1;n<=6;n++){intervals.get(hoverTimer).cb();frameIs(n%6)}
 third.fire('pointerleave');assert(!body.classList.contains('slytherin-hover'));assert(ev('cityAudio.paused'));assert(!intervals.has(hoverTimer));
 third.fire('pointerenter',{pointerType:'mouse'});frameIs(0);third.fire('click');await flush();
 assert(gallery.open);assert(!body.classList.contains('slytherin-hover'));assert.equal(ev('slytherinHoverTimer'),null);
 assert.equal(ev('loadedTrack'),'slytherinAlbum');assert.match(ev('cityAudio.src'),/day29-silver-springs\.mp3/);
 assert.equal(ev('cityAudio.loop'),true);
 function checkPage(n){
   assert.equal(get('orbCount').textContent,n+' / 10');
   assert.equal(get('orbVisionText').hidden,n!==1);assert.equal(get('orbVisionFinalText').hidden,n!==10);
   assert.equal(get('orbVisionImage').hidden,n===1||n===10);
   if(n>1&&n<10)assert.match(get('orbVisionImage').src,new RegExp('day29-gallery-'+String(n-1).padStart(2,'0')+'\\.webp'));
 }
 checkPage(1);for(let n=2;n<=10;n++){get('orbNext').fire('click');checkPage(n)}
 assert.match(index,/С новым годом, твой подарок под ёлкой/);
 assert.doesNotMatch(index,/на ведьмовской полке в гостиной/);
 get('orbNext').fire('click');checkPage(1);get('orbPrev').fire('click');checkPage(10);
 gallery.fire('keydown',{key:'ArrowRight'});checkPage(1);
 get('slytherinGalleryVolume').value='35';get('slytherinGalleryVolume').fire('input');assert.equal(ev('cityAudio.volume'),.35);assert.equal(get('pageVolume').value,'35');
 get('slytherinGallerySound').fire('click');await flush();assert(ev('cityAudio.paused'));
 get('slytherinGallerySound').fire('click');await flush();assert(!ev('cityAudio.paused'));
 get('slytherinGalleryClose').fire('click');assert(!gallery.open);assert(ev('cityAudio.paused'));
 third.fire('click');checkPage(1);gallery.fire('cancel');assert(!gallery.open);
 // The 1 January gallery has its own two tracks, follows the same clock lock,
 // and shares the global sound/volume settings. Switching pictures must not restart playback.
 const fourth=get('door-30'),janGallery=get('jan1Gallery'),janUnlock=Date.UTC(2026,11,31,21);
 assert.match(fourth.querySelector('.ornament').innerHTML,/jan1-emblem/);
 assert.match(index,/day30-hover-background\.png/);assert.match(index,/day30-pendant-gallery\.png/);
 assert.equal((index.match(/data-jan1-index="/g)||[]).length,5);
 now=janUnlock-1;ev('tick()');
 fourth.fire('pointerenter',{pointerType:'mouse'});await flush();
 assert(!body.classList.contains('jan1-hover'));assert(ev('cityAudio.paused'));
 now++;ev('tick()');await flush();
 assert(body.classList.contains('jan1-hover'));assert.equal(ev('loadedTrack'),'jan1Hover');
 assert.match(ev('cityAudio.src'),/day30-wolven-storm\.mp3/);
 assert(!ev('cityAudio.paused'));assert(ev('cityAudio.loop'));
 fourth.fire('pointerleave');await flush();assert(ev('cityAudio.paused'));
 fourth.fire('pointerenter',{pointerType:'touch'});await flush();assert(ev('cityAudio.paused'));
 fourth.fire('pointerenter',{pointerType:'mouse'});await flush();
 assert.equal(ev('loadedTrack'),'jan1Hover');assert.equal(ev('cityAudio.volume'),.35);
 third.fire('pointerenter',{pointerType:'mouse'});await flush();
 assert(!body.classList.contains('jan1-hover'));assert.equal(ev('loadedTrack'),'slytherinHover');
 third.fire('pointerleave');fourth.fire('pointerenter',{pointerType:'mouse'});await flush();
 assert.equal(ev('loadedTrack'),'jan1Hover');
 fourth.fire('click');await flush();
 assert(janGallery.open);assert(body.classList.contains('jan1-open'));assert(!body.classList.contains('jan1-hover'));
 assert.equal(ev('loadedTrack'),'jan1Album');assert.match(ev('cityAudio.src'),/day30-vagabond\.mp3/);
 assert(ev('cityAudio.loop'));assert(!ev('cityAudio.paused'));
 const initialToken=ev('playToken');
 const janButtons=janGallery.querySelectorAll('.jan1-photo');
 for(let i=0;i<5;i++){
   janButtons[i].fire('click');
   assert.equal(ev('jan1SelectedIndex'),i);
   assert.equal(janButtons[i].attrs['aria-pressed'],'true');
   assert.equal(janButtons[i].querySelector('img').hidden,false);
   assert.match(janButtons[i].querySelector('img').src,new RegExp('day30-gallery-'+String(i+1).padStart(2,'0')+'\\.webp'));
   assert.equal(get('jan1Caption').children.map(p=>p.textContent).join('\n'),ev('JAN1_GALLERY_ITEMS['+i+'].text'));
   assert.equal(ev('playToken'),initialToken);
 }
 janButtons[4].fire('click');assert.equal(ev('jan1SelectedIndex'),-1);
 janButtons[4].fire('keydown',{key:'ArrowRight'});assert.equal(ev('jan1SelectedIndex'),0);
 assert.equal(ev('playToken'),initialToken);
 get('jan1GalleryVolume').value='67';get('jan1GalleryVolume').fire('input');
 assert.equal(ev('cityAudio.volume'),.67);assert.equal(get('pageVolume').value,'67');
 get('jan1GallerySound').fire('click');await flush();assert(ev('cityAudio.paused'));
 get('jan1GallerySound').fire('click');await flush();assert(!ev('cityAudio.paused'));
 get('jan1GalleryClose').fire('click');await flush();
 assert(!janGallery.open);assert(!body.classList.contains('jan1-open'));assert(ev('cityAudio.paused'));assert.equal(ev('desiredTrack'),null);
 // Opening directly without hovering starts the album track, and cancellation stops it.
 fourth.fire('click');await flush();assert(janGallery.open);assert.equal(ev('loadedTrack'),'jan1Album');
 janGallery.fire('cancel');await flush();assert(!janGallery.open);assert(ev('cityAudio.paused'));
 now=Date.UTC(2026,11,29+31-27)-3*3600000;ev('tick()');
 get('door-31').fire('click');assert.equal(get('modalHeading').textContent,'');assert.equal(get('modalHeading').hidden,true);get('closeDialog').fire('click');
 assert.equal(get('progressText').textContent,'Открыто 5 из 5');
 console.log('PASS: all five midnight unlocks, blocked ?preview=1, progress, eight tracks, album typography, Slytherin and January galleries, hover cycles, background switching, volume/mute and open/close cycles');
})().catch(e=>{console.error(e);process.exit(1)});
