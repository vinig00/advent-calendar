const doors = [
  {day:27, icon:"✦", text:"", task:""},
  {day:28, icon:"✧", text:"", task:""},
  {day:29, icon:"✵", text:"Самые ценные подарки — это моменты, проведённые с теми, кто нам дорог.", task:"Напиши тёплое сообщение человеку, которого хочется порадовать."},
  {day:30, icon:"❋", text:"Пусть в новом году будет больше открытий, смелых идей и приятных неожиданностей.", task:"Загадай желание на следующий год и сделай первый маленький шаг к нему."},
  {day:31, icon:"★", text:"Пусть 2027 год подарит тебе уют, счастье, здоровье и множество поводов улыбаться. Пусть всё самое важное сбудется!", task:"Встречай Новый год в хорошем настроении и помни: впереди целый год возможностей."}
];
const unlockTime = slot => dateFor(slot).getTime() - msMskOffset;
const storageKey = "advent_"+CALENDAR_START.year+"_"+CALENDAR_START.month+"_"+CALENDAR_START.day+"_opened";
let opened = new Set();
try{const data=JSON.parse(localStorage.getItem(storageKey)||"[]"); if(Array.isArray(data)) opened=new Set(data.filter(d=>doors.some(x=>x.day===d)))}catch{}
const $ = id=>document.getElementById(id);
$("calendarYear").textContent=calendarYearLabel;
$("calendarPeriod").textContent=calendarPeriodLabel;
document.querySelector('meta[name="description"]').setAttribute("content","Пять маленьких новогодних сюрпризов — "+calendarPeriodLabel+".");
const dialog=$("surprise"), calendar=$("calendar"), friendsAlbum=$("friendsAlbum"), slytherinGallery=$("slytherinGallery"), jan1Gallery=$("jan1Gallery");
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify([...opened]))}catch{}};
const canOpen=(day, now=calendarNow())=>now>=unlockTime(day);
let previousCityAvailability=null,previousFriendsAvailability=null,previousSlytherinAvailability=null,previousJan1Availability=null;
function render(){
  for(const d of doors){
    const button=$("door-"+d.day);
    const available=canOpen(d.day);
    // An earlier opened door is only displayed once it becomes available.
    const isOpened=available&&opened.has(d.day);
    button.classList.toggle("is-open",isOpened);
    button.classList.toggle("is-available",available&&!isOpened);
    const statusMarkup=isOpened?'✓ Открыто':available?'Открыть <span aria-hidden="true">✧</span>':'<span class="lockicon" aria-hidden="true"></span> Закрыто';
    button.querySelector(".status").innerHTML=statusMarkup;
    if(d.day===27)button.querySelector(".city-preview .status").innerHTML=statusMarkup;
    if(d.day===28)button.querySelector(".friends-preview .status").innerHTML=statusMarkup;
    if(d.day===29)button.querySelector(".slytherin-preview .status").innerHTML=statusMarkup;
    button.setAttribute("aria-label",dateLabel(d.day)+" — "+(isOpened?"открыто":available?"открыть сюрприз":"пока закрыто"));
  }
  const currentCityAvailability=canOpen(27),currentFriendsAvailability=canOpen(28),currentSlytherinAvailability=canOpen(29),currentJan1Availability=canOpen(30);
  if(previousCityAvailability!==currentCityAvailability||previousFriendsAvailability!==currentFriendsAvailability||previousSlytherinAvailability!==currentSlytherinAvailability||previousJan1Availability!==currentJan1Availability){previousCityAvailability=currentCityAvailability;previousFriendsAvailability=currentFriendsAvailability;previousSlytherinAvailability=currentSlytherinAvailability;previousJan1Availability=currentJan1Availability;refreshCity()}
  const count=doors.filter(d=>canOpen(d.day)&&opened.has(d.day)).length;
  $("progressText").textContent="Открыто "+count+" из 5";
  $("progressBar").style.width=count*20+"%";
}
function tick(){render()}
function show(d){
  const available=canOpen(d.day);
  $("modalDate").textContent=dateLabel(d.day);
  if(available && d.day===27){openCity();return}
  if(available && d.day===28){openFriendsAlbum();return}
  if(available && d.day===29){openSlytherinGallery();return}
  if(available && d.day===30){openJan1Gallery();return}
  if(available){
    opened.add(d.day);save();
    $("modalIcon").textContent=d.icon;$("modalHeading").textContent="";$("modalHeading").hidden=true;dialog.setAttribute("aria-labelledby","modalDate");$("modalText").textContent=d.text;
    $("task").hidden=false;$("taskText").textContent=d.task;$("modalButton").textContent="Здорово!";
  }else{
    $("modalIcon").textContent="❄";$("modalHeading").hidden=false;$("modalHeading").textContent="Всё в своё время";dialog.setAttribute("aria-labelledby","modalHeading");
    $("modalText").textContent="Этот маленький сюрприз откроется "+dateLabel(d.day)+" в 00:00 по московскому времени. Возвращайся!";
    $("task").hidden=true;$("modalButton").textContent="Буду ждать";
  }
  render();
  dialog.showModal();
  refreshCity();
}

// January 1 opened gallery: final five images and captions.
const JAN1_GALLERY_ITEMS=[{"image":"./assets/images/day30-gallery-01.webp?v=__BUILD_VERSION__","alt":"Йеннифэр — «Какие мы гадюки»","text":"День за днём я вижу в тебе женщину"},{"image":"./assets/images/day30-gallery-02.webp?v=__BUILD_VERSION__","alt":"Йеннифэр на фоне гор","text":"Мудрую, властную, рассудительную и своенравную женщину, несущую красоту и созидание в этот мир и в души людей."},{"image":"./assets/images/day30-gallery-03.webp?v=__BUILD_VERSION__","alt":"Геральт в двух костюмах","text":"Женщину, которая подпускает к себе с выверенной тщательностью и требованиями, и сподвигает и поощряет быть лучшей версией себя."},{"image":"./assets/images/day30-gallery-04.webp?v=__BUILD_VERSION__","alt":"Геральт и Йеннифэр на фоне заснеженных гор","text":"И это я ещё не говорю о том, как ты привлекательна и внешне, и душевно. Знала бы ты, что я чувствую, когда вижу, как ты расчёсываешь свои отливающие каштановым вьющиеся волосы по утрам или рассказываешь мне про свой сумасшедший день. Обожаю это"},{"image":"./assets/images/day30-gallery-05.webp?v=__BUILD_VERSION__","alt":"Йеннифэр — «Очень необычно, зайка»","text":"Ты прекрасна и удивительна. Спасибо тебе, за то, что даришь мне свою мудрость и красоту каждый день. Я люблю тебя.\nВот визуализация того, как я тебя вижу.\nНа картинке ты после прочтения всей этой слащавости."}];
const JAN1_PHOTO_RATIOS=[736/736,736/905,720/1280,750/750,736/736];
const jan1PhotoButtons=Array.from(jan1Gallery.querySelectorAll(".jan1-photo"));
const jan1Stage=$("jan1Stage"),jan1Caption=$("jan1Caption");
let jan1SelectedIndex=-1,jan1CaptionAnimation=null;
function selectJan1Photo(index,toggle=false){
  if(!Number.isInteger(index)||index< -1||index>=JAN1_GALLERY_ITEMS.length)return;
  if(toggle&&index===jan1SelectedIndex)index=-1;
  jan1SelectedIndex=index;
  if(index>=0)jan1Gallery.style.setProperty("--jan1-selected-ratio",String(JAN1_PHOTO_RATIOS[index]));
  for(let i=0;i<jan1PhotoButtons.length;i++)jan1PhotoButtons[i].setAttribute("aria-pressed",String(i===index));
  jan1Stage.classList.toggle("has-selection",index>=0);
  jan1Caption.replaceChildren();
  if(index>=0){
    for(const paragraph of JAN1_GALLERY_ITEMS[index].text.split("\n")){
      const p=document.createElement("p");p.textContent=paragraph;jan1Caption.appendChild(p);
    }
  }
  jan1Caption.scrollTop=0;
  if(jan1CaptionAnimation){jan1CaptionAnimation.cancel();jan1CaptionAnimation=null}
  if(index>=0&&typeof jan1Caption.animate==="function"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    jan1CaptionAnimation=jan1Caption.animate([{opacity:0},{opacity:1}],{duration:240,delay:260,fill:"backwards",easing:"ease-out"});
  }
}
for(let i=0;i<jan1PhotoButtons.length;i++){
  const button=jan1PhotoButtons[i],item=JAN1_GALLERY_ITEMS[i],image=button.querySelector("img"),placeholder=button.querySelector(".jan1-photo-placeholder");
  if(item.image){image.src=item.image;image.alt=item.alt;image.hidden=false;placeholder.hidden=true}
  button.addEventListener("click",()=>selectJan1Photo(i,true));
  button.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowDown"||e.key==="ArrowLeft"||e.key==="ArrowUp"){e.preventDefault();const step=e.key==="ArrowRight"||e.key==="ArrowDown"?1:-1;const next=(i+step+jan1PhotoButtons.length)%jan1PhotoButtons.length;selectJan1Photo(next);jan1PhotoButtons[next].focus({preventScroll:true})}});
}
function openJan1Gallery(){
  if(!canOpen(30)||jan1Gallery.open||cityOpen||dialog.open||friendsAlbum.open||slytherinGallery.open)return;
  cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;slytherinHover=false;slytherinFocus=false;jan1Hover=false;jan1Focus=false;
  $("jan1GalleryDate").textContent=dateLabel(30);
  selectJan1Photo(-1);
  document.body.classList.add("jan1-open");jan1Gallery.showModal();jan1Gallery.scrollTop=0;
  opened.add(30);save();render();refreshCity();
  $("jan1GalleryClose").focus({preventScroll:true});
}
function closeJan1Gallery(){if(jan1Gallery.open)jan1Gallery.close()}
$("jan1GalleryClose").addEventListener("click",closeJan1Gallery);
jan1Gallery.addEventListener("cancel",e=>{e.preventDefault();closeJan1Gallery()});
jan1Gallery.addEventListener("close",()=>{
  document.body.classList.remove("jan1-open");jan1Hover=false;jan1Focus=false;
  $("door-30").focus({preventScroll:true});jan1Focus=false;refreshCity();
});

// 31 December: introductory text, eight original attachments, and the final text page.
let orbPages=[],orbIndex=0,orbFade=null;
function getOrbPages(){
 return [{"kind":"text","alt":"Текст первой страницы"},{"src":"./assets/images/day29-gallery-01.webp?v=__BUILD_VERSION__","alt":"Четыре героини лежат рядом на каменном полу","position":"center","fit":"cover","padding":"0"},{"src":"./assets/images/day29-gallery-02.webp?v=__BUILD_VERSION__","alt":"Две героини танцуют в солнечном саду","position":"70% center","fit":"cover","padding":"0"},{"src":"./assets/images/day29-gallery-03.webp?v=__BUILD_VERSION__","alt":"Четыре героини в светлых платьях среди цветов","position":"center","fit":"cover","padding":"0"},{"src":"./assets/images/day29-gallery-04.webp?v=__BUILD_VERSION__","alt":"Девушка в светлом платье с венком в саду","position":"35% center","fit":"cover","padding":"0"},{"src":"./assets/images/day29-gallery-05.webp?v=__BUILD_VERSION__","alt":"Портрет рыжеволосой девушки","position":"55% center","fit":"cover","padding":"0"},{"src":"./assets/images/day29-gallery-06.webp?v=__BUILD_VERSION__","alt":"Две девушки танцуют в зале","position":"center 38%","fit":"cover","padding":"0"},{"src":"./assets/images/day29-gallery-07.webp?v=__BUILD_VERSION__","alt":"Две героини наблюдают за танцующей парой","position":"48% center","fit":"cover","padding":"0"},{"src":"./assets/images/day29-gallery-08.webp?v=__BUILD_VERSION__","alt":"Участники представления выходят на поклон","position":"center","fit":"cover","padding":"0"},{"kind":"final-text","alt":"Заключительное поздравление"}];
}
function renderOrbPage(){
 if(!orbPages.length)return;
 const page=orbPages[orbIndex],image=$("orbVisionImage"),text=$("orbVisionText"),finalText=$("orbVisionFinalText");
 const introPage=page.kind==="text",finalPage=page.kind==="final-text",textPage=introPage||finalPage;
 if(orbFade){orbFade.cancel();orbFade=null}
 $("orbVision").classList.toggle("is-text",textPage);
 image.hidden=textPage;text.hidden=!introPage;finalText.hidden=!finalPage;
 if(textPage){(finalPage?finalText:text).scrollTop=0}
 else{
  image.src=page.src;image.alt=page.alt;image.style.objectPosition=page.position||"center";
  image.style.objectFit=page.fit||"cover";image.style.padding=page.padding||"0";
 }
 $("orbCount").textContent=(orbIndex+1)+" / "+orbPages.length;
 const target=finalPage?finalText:introPage?text:image;
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&typeof target.animate==="function"){
  orbFade=target.animate([{opacity:.15},{opacity:1}],{duration:280,easing:"ease-out"});
 }
}
function stepOrb(direction){
 if(!slytherinGallery.open||!orbPages.length)return;
 orbIndex=(orbIndex+direction+orbPages.length)%orbPages.length;
 renderOrbPage();
}
function openSlytherinGallery(){
 if(!canOpen(29)||slytherinGallery.open||dialog.open||friendsAlbum.open||cityOpen||jan1Gallery.open)return;
 cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;slytherinHover=false;slytherinFocus=false;
 orbPages=getOrbPages();orbIndex=0;
 $("slytherinGalleryDate").textContent=dateLabel(29);
 renderOrbPage();slytherinGallery.showModal();slytherinGallery.scrollTop=0;
 opened.add(29);save();render();refreshCity();
 $("slytherinGalleryClose").focus({preventScroll:true});
}
function closeSlytherinGallery(){if(slytherinGallery.open)slytherinGallery.close()}
$("orbPrev").addEventListener("click",()=>stepOrb(-1));
$("orbNext").addEventListener("click",()=>stepOrb(1));
$("slytherinGalleryClose").addEventListener("click",closeSlytherinGallery);
slytherinGallery.addEventListener("keydown",event=>{
 if(event.target.id==="slytherinGalleryVolume")return;
 if(event.key==="ArrowLeft"){event.preventDefault();stepOrb(-1)}
 else if(event.key==="ArrowRight"){event.preventDefault();stepOrb(1)}
});
slytherinGallery.addEventListener("cancel",event=>{event.preventDefault();closeSlytherinGallery()});
slytherinGallery.addEventListener("close",()=>{
 if(orbFade){orbFade.cancel();orbFade=null}
 cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;slytherinHover=false;slytherinFocus=false;
 $("door-29").focus({preventScroll:true});slytherinHover=false;slytherinFocus=false;refreshCity();
});

function openFriendsAlbum(){
  if(!canOpen(28)||friendsAlbum.open||cityOpen||dialog.open||slytherinGallery.open||jan1Gallery.open)return;
  cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;slytherinHover=false;slytherinFocus=false;
  $("friendsAlbumDate").textContent=dateLabel(28);
  friendsAlbum.showModal();
  friendsAlbum.scrollTop=0;
  document.body.classList.toggle("friends-open",true);
  opened.add(28);save();render();refreshCity();
  $("friendsAlbumClose").focus({preventScroll:true});
}
function closeFriendsAlbum(){if(friendsAlbum.open)friendsAlbum.close()}
$("friendsAlbumClose").addEventListener("click",closeFriendsAlbum);
friendsAlbum.addEventListener("cancel",e=>{e.preventDefault();closeFriendsAlbum()});
friendsAlbum.addEventListener("close",()=>{
  document.body.classList.toggle("friends-open",false);
  cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;slytherinHover=false;slytherinFocus=false;
  $("door-28").focus({preventScroll:true});
  friendsFocus=false;refreshCity();
});
for(const d of doors){
  const b=document.createElement("button");b.type="button";b.className="door";b.id="door-"+d.day;
  b.innerHTML='<span class="corner tl" aria-hidden="true">✧</span><span class="corner tr" aria-hidden="true">✧</span><span class="corner bl" aria-hidden="true">✧</span><span class="corner br" aria-hidden="true">✧</span><span class="ornament" aria-hidden="true">'+d.icon+'</span><span class="date-number">'+dateNumber(d.day)+'</span><span class="month">'+dateMonth(d.day)+'</span><span class="rule"></span><span class="status"></span>';
  // Leave the January 1 theme when entering or focusing another calendar slot.
  if(d.day!==30){
    const leaveJan1=()=>{if(jan1Hover||jan1Focus){jan1Hover=false;jan1Focus=false;refreshCity()}};
    b.addEventListener("pointerenter",leaveJan1);
    b.addEventListener("focus",leaveJan1);
  }
  if(d.day===27) prepareCityDoor(b,d);
  if(d.day===28) prepareFriendsDoor(b,d);
  if(d.day===30){
    const ornament=b.querySelector(".ornament");
    ornament.innerHTML='<span class="jan1-emblem"></span>';
    const tarot=document.createElement("img");
    tarot.className="jan1-tarot-preview";
    tarot.alt="";tarot.setAttribute("aria-hidden","true");tarot.draggable=false;
    tarot.width=941;tarot.height=1672;tarot.decoding="async";
    tarot.src="./assets/images/day30-tarot.png?v=__BUILD_VERSION__";
    b.append(tarot);
    const selectJan1=()=>{cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;slytherinHover=false;slytherinFocus=false;refreshCity()};
    b.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch"){jan1Hover=true;jan1Focus=false;selectJan1()}});
    b.addEventListener("pointerleave",()=>{jan1Hover=false;refreshCity()});
    b.addEventListener("focus",()=>{if(b.matches(":focus-visible")){jan1Focus=true;selectJan1()}});
    b.addEventListener("blur",()=>{jan1Focus=false;refreshCity()});
  }
  if(d.day===29){
    b.classList.add("slytherin-door");
    b.innerHTML=b.innerHTML.replace('<span class="ornament" aria-hidden="true">'+d.icon+'</span>','<span class="ornament" aria-hidden="true"><span class="slytherin-emblem"></span></span>');
    b.insertAdjacentHTML("beforeend",'<div class="slytherin-preview" aria-hidden="true"><div class="slytherin-portrait-stage"><img class="slytherin-photo" alt="" src="./assets/images/day29-portrait.png?v=__BUILD_VERSION__" width="941" height="1672" decoding="async" draggable="false"><div class="slytherin-hover-orb" aria-hidden="true"><img id="slytherinHoverFrame0" class="slytherin-hover-frame is-active" src="./assets/images/day29-hover-01.webp?v=__BUILD_VERSION__" style="object-position:center" alt="" decoding="async" draggable="false"><img id="slytherinHoverFrame1" class="slytherin-hover-frame" src="./assets/images/day29-hover-02.webp?v=__BUILD_VERSION__" style="object-position:center" alt="" decoding="async" draggable="false"><img id="slytherinHoverFrame2" class="slytherin-hover-frame" src="./assets/images/day29-hover-03.webp?v=__BUILD_VERSION__" style="object-position:center 20%" alt="" decoding="async" draggable="false"><img id="slytherinHoverFrame3" class="slytherin-hover-frame" src="./assets/images/day29-hover-04.webp?v=__BUILD_VERSION__" style="object-position:center" alt="" decoding="async" draggable="false"><img id="slytherinHoverFrame4" class="slytherin-hover-frame" src="./assets/images/day29-hover-05.webp?v=__BUILD_VERSION__" style="object-position:center" alt="" decoding="async" draggable="false"><img id="slytherinHoverFrame5" class="slytherin-hover-frame" src="./assets/images/day29-hover-06.webp?v=__BUILD_VERSION__" style="object-position:center 30%" alt="" decoding="async" draggable="false"></div></div><span class="city-date">'+dateNumber(d.day)+'<small>'+dateMonth(d.day)+'</small></span><span class="status"></span></div>');
  }
  b.insertAdjacentHTML("beforeend",'<span class="slytherin-fill" aria-hidden="true"></span>');
  const bronzeFrame=document.createElement("img");
  bronzeFrame.className="slytherin-frame";bronzeFrame.src=$("slytherin-frame-asset").src;
  bronzeFrame.alt="";bronzeFrame.draggable=false;bronzeFrame.setAttribute("aria-hidden","true");b.append(bronzeFrame);
  if(d.day===29){
    b.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch"){slytherinHover=true;slytherinFocus=false;cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;refreshCity()}});
    b.addEventListener("pointerleave",()=>{slytherinHover=false;refreshCity()});
    b.addEventListener("focus",()=>{if(b.matches(":focus-visible")){slytherinFocus=true;cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;refreshCity()}});
    b.addEventListener("blur",()=>{slytherinFocus=false;refreshCity()});
  }
  b.addEventListener("click",()=>show(d));calendar.append(b);
}
$("closeDialog").addEventListener("click",()=>dialog.close());
$("modalButton").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()}});
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
  for(let i=0;i<38;i++){const f=document.createElement("i");f.className="flake";const size=1+Math.random()*2.5;
    f.style.cssText="left:"+Math.random()*100+"%;width:"+size+"px;height:"+size+"px;animation-duration:"+(13+Math.random()*17)+"s;animation-delay:-"+Math.random()*25+"s;opacity:"+(0.1+Math.random()*.5);document.querySelector(".snow").append(f)}
}
