// Audio files are the exact tracks supplied by the user.
const cityTracks={humming:"./assets/music/day27-humming.mp3?v=__BUILD_VERSION__",summer:"./assets/music/day27-summer-montage.mp3?v=__BUILD_VERSION__",bard:"./assets/music/day28-bard-dance.mp3?v=__BUILD_VERSION__",friendsAlbum:"./assets/music/day28-ill-be-there-for-you.mp3?v=__BUILD_VERSION__",slytherinHover:"./assets/music/day29-catherine-howards-fate.mp3?v=__BUILD_VERSION__",slytherinAlbum:"./assets/music/day29-silver-springs.mp3?v=__BUILD_VERSION__",jan1Hover:"./assets/music/day30-wolven-storm.mp3?v=__BUILD_VERSION__",jan1Album:"./assets/music/day30-vagabond.mp3?v=__BUILD_VERSION__"};
const cityDialog=$("cityDialog"), cityAudio=$("cityAudio");
let cityHover=false,cityFocus=false,friendsHover=false,friendsFocus=false,slytherinHover=false,slytherinFocus=false,jan1Hover=false,jan1Focus=false,cityOpen=false,soundMuted=false,soundReady=false,loadedTrack=null,desiredTrack=null,playToken=0;
const volumeKey="advent_city_volume";
let musicVolume=76;
const albumTrackGain=.45; // The album track plays at 45% of the shared volume.
const trackVolume=track=>musicVolume/100*(track==="friendsAlbum"?albumTrackGain:1);
try{const saved=localStorage.getItem(volumeKey);if(saved!==null&&saved!==""&&Number.isFinite(Number(saved)))musicVolume=Math.max(0,Math.min(100,Math.round(Number(saved))))}catch{}
function setMusicVolume(value,persist=true){
 const n=Number(value);
 if(!Number.isFinite(n))return;
 musicVolume=Math.max(0,Math.min(100,Math.round(n)));
 cityAudio.volume=trackVolume(desiredTrack||loadedTrack);
 for(const [slider,valueLabel] of [["pageVolume","pageVolumeValue"],["cityVolume","cityVolumeValue"],["friendsAlbumVolume","friendsAlbumVolumeValue"],["slytherinGalleryVolume","slytherinGalleryVolumeValue"],["jan1GalleryVolume","jan1GalleryVolumeValue"]]){
   $(slider).value=String(musicVolume);
   $(slider).setAttribute("aria-valuetext",musicVolume+"%");
   $(valueLabel).textContent=musicVolume+"%";
 }
 if(persist)try{localStorage.setItem(volumeKey,String(musicVolume))}catch{}
}
for(const id of ["pageVolume","cityVolume","friendsAlbumVolume","slytherinGalleryVolume","jan1GalleryVolume"]){
 $(id).addEventListener("input",e=>setMusicVolume(e.target.value));
}
setMusicVolume(musicVolume,false);
function soundLabels(){
 const playingEnabled=!soundMuted&&soundReady;
 for(const id of ["soundToggle","citySound","friendsAlbumSound","slytherinGallerySound","jan1GallerySound"]){
   $(id).textContent=playingEnabled?"♪ Выключить звук":"♪ Включить звук";
   $(id).setAttribute("aria-pressed",String(playingEnabled));
 }
}
function selectTrack(track){
 if(track===desiredTrack && (!track || !cityAudio.paused))return;
 desiredTrack=track;
 const ticket=++playToken;
 cityAudio.pause();
 if(!track||soundMuted)return;
 if(loadedTrack!==track){cityAudio.src=cityTracks[track];loadedTrack=track;}
 cityAudio.currentTime=0;
 cityAudio.volume=trackVolume(desiredTrack||loadedTrack);
 cityAudio.loop=track==="humming"||track==="bard"||track==="friendsAlbum"||track==="slytherinHover"||track==="slytherinAlbum"||track==="jan1Hover"||track==="jan1Album";
 cityAudio.play().then(()=>{
   if(ticket!==playToken)return;
   soundReady=true;soundLabels();
 }).catch(()=>{
   if(ticket!==playToken)return;
   soundReady=false;soundLabels();
 });
}
function cityPreviewActive(){return canOpen(27)&&cityHover&&!cityOpen&&!dialog.open&&!friendsAlbum.open&&!slytherinGallery.open&&!jan1Gallery.open}
function friendsPreviewActive(){return canOpen(28)&&(friendsHover||friendsFocus)&&!cityPreviewActive()&&!cityOpen&&!dialog.open&&!friendsAlbum.open&&!slytherinGallery.open&&!jan1Gallery.open}
function slytherinPreviewActive(){return canOpen(29)&&(slytherinHover||slytherinFocus)&&!cityPreviewActive()&&!friendsPreviewActive()&&!cityOpen&&!dialog.open&&!friendsAlbum.open&&!slytherinGallery.open&&!jan1Gallery.open}
function jan1PreviewActive(){return canOpen(30)&&(jan1Hover||jan1Focus)&&!cityOpen&&!dialog.open&&!friendsAlbum.open&&!slytherinGallery.open&&!jan1Gallery.open}
function activeMusicTrack(){return jan1Gallery.open?"jan1Album":slytherinGallery.open?"slytherinAlbum":friendsAlbum.open?(cityTracks.friendsAlbum?"friendsAlbum":null):cityOpen?"summer":jan1PreviewActive()?"jan1Hover":cityPreviewActive()?"humming":friendsPreviewActive()?"bard":slytherinPreviewActive()?"slytherinHover":null}

// The miniature crystal ball only cycles while the unlocked third card is hovered.
const SLYTHERIN_HOVER_FRAME_COUNT=6,SLYTHERIN_HOVER_FRAME_MS=2500;
let slytherinHoverFrame=0,slytherinHoverTimer=null;
function paintSlytherinHoverFrame(index){
 for(let i=0;i<SLYTHERIN_HOVER_FRAME_COUNT;i++){
  $("slytherinHoverFrame"+i).classList.toggle("is-active",i===index);
 }
}
function syncSlytherinHoverGallery(active){
 if(active){
  if(slytherinHoverTimer!==null)return;
  slytherinHoverFrame=0;paintSlytherinHoverFrame(slytherinHoverFrame);
  slytherinHoverTimer=setInterval(()=>{
   slytherinHoverFrame=(slytherinHoverFrame+1)%SLYTHERIN_HOVER_FRAME_COUNT;
   paintSlytherinHoverFrame(slytherinHoverFrame);
  },SLYTHERIN_HOVER_FRAME_MS);
 }else if(slytherinHoverTimer!==null){
  clearInterval(slytherinHoverTimer);slytherinHoverTimer=null;
 }
}

function refreshCity(){
 const jan1=jan1PreviewActive(),hover=!jan1&&cityPreviewActive(),friends=!jan1&&friendsPreviewActive(),slytherin=!jan1&&slytherinPreviewActive();
 document.body.classList.toggle("city-hover",hover);
 document.body.classList.toggle("friends-hover",friends);
 document.body.classList.toggle("slytherin-hover",slytherin);
 document.body.classList.toggle("jan1-hover",jan1);
 syncSlytherinHoverGallery(slytherin&&slytherinHover);
 document.body.classList.toggle("city-open",cityOpen);
 selectTrack(soundMuted?null:activeMusicTrack());
}
function toggleSound(){
 if(soundReady&&!soundMuted){
   soundMuted=true;refreshCity();soundLabels();return;
 }
 soundMuted=false;
 const track=activeMusicTrack();
 if(track){desiredTrack=null;selectTrack(track);return;}
 // Use this explicit interaction to authorize later hover playback without audible sound.
 const ticket=++playToken;
 cityAudio.src=cityTracks.humming;loadedTrack="humming";
 cityAudio.volume=0;
 cityAudio.play().then(()=>{
   if(ticket!==playToken)return;
   cityAudio.pause();cityAudio.currentTime=0;cityAudio.volume=trackVolume(desiredTrack||loadedTrack);
   soundReady=true;soundLabels();
 }).catch(()=>{if(ticket===playToken){soundReady=false;soundLabels()}});
}
$("soundToggle").addEventListener("click",toggleSound);
$("citySound").addEventListener("click",toggleSound);
$("friendsAlbumSound").addEventListener("click",toggleSound);
$("slytherinGallerySound").addEventListener("click",toggleSound);
$("jan1GallerySound").addEventListener("click",toggleSound);
let closingCity=false;
let cityEntrance=null,cityCoverEntrance=null,cityExit=null;
// A finished Web Animation with fill:"forwards" still affects styles.
// Always cancel old effects before measuring or showing the dialog again.
function clearCityAnimations(){
 const previous=[cityEntrance,cityCoverEntrance,cityExit];
 cityEntrance=cityCoverEntrance=cityExit=null;
 for(const animation of previous) if(animation)animation.cancel();
}
function openCity(){
 if(!canOpen(27)||cityOpen||closingCity||friendsAlbum.open||slytherinGallery.open||dialog.open||jan1Gallery.open)return;
 clearCityAnimations();
 const b=$("door-27"),start=b.getBoundingClientRect();
 opened.add(27);save();
 // Clear hover so that the preview track never continues while the story is open.
 cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;slytherinHover=false;slytherinFocus=false;cityOpen=true;
 refreshCity();render();cityDialog.showModal();
 const end=cityDialog.getBoundingClientRect();
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
   cityCoverEntrance=cityDialog.querySelector(".cinema-cover").animate([{opacity:1},{opacity:1,offset:.12},{opacity:0}],{duration:540,easing:"ease-in-out"});
   cityEntrance=cityDialog.animate([
     {transform:`translate(${start.left+start.width/2-end.left-end.width/2}px,${start.top+start.height/2-end.top-end.height/2}px) scale(${start.width/end.width},${start.height/end.height})`,opacity:.45},
     {transform:"translate(0,0) scale(1)",opacity:1}
   ],{duration:540,easing:"cubic-bezier(.2,.8,.2,1)"});
 }
 $("cityClose").focus({preventScroll:true});
}
function closeCity(){
 if(!cityOpen||closingCity)return;
 closingCity=true;
 const b=$("door-27");
 // Capture the current visual state even when the entrance is still in progress.
 const computed=getComputedStyle(cityDialog);
 const fromTransform=computed.transform==="none"?"translate(0,0) scale(1)":computed.transform;
 const fromOpacity=Number(computed.opacity);
 clearCityAnimations();
 const start=cityDialog.getBoundingClientRect(),end=b.getBoundingClientRect();
 selectTrack(null);
 const finish=()=>{
   // Hide first, then remove the retained final frame of the exit animation.
   cityDialog.close();
   clearCityAnimations();
   cityOpen=false;cityHover=false;cityFocus=false;closingCity=false;
   refreshCity();b.focus({preventScroll:true});cityFocus=false;refreshCity();
 };
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){finish();return}
 const a=cityExit=cityDialog.animate([
   {transform:fromTransform,opacity:fromOpacity},
   {transform:`translate(${end.left+end.width/2-start.left-start.width/2}px,${end.top+end.height/2-start.top-start.height/2}px) scale(${end.width/start.width},${end.height/start.height})`,opacity:0}
 ],{duration:320,easing:"ease-in",fill:"forwards"});
 // Ignore callbacks from animations that have already been replaced.
 a.finished.then(()=>{if(cityExit===a)finish()},()=>{if(cityExit===a)finish()});
}
$("cityClose").addEventListener("click",closeCity);
cityDialog.addEventListener("cancel",e=>{e.preventDefault();closeCity()});
cityDialog.addEventListener("click",e=>{if(e.target===cityDialog)closeCity()});
dialog.addEventListener("close",()=>{cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;slytherinHover=false;slytherinFocus=false;jan1Hover=false;jan1Focus=false;refreshCity()});

tick();setInterval(tick,1000);
