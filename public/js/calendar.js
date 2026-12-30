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
const dialog=$("surprise"), calendar=$("calendar"), friendsAlbum=$("friendsAlbum");
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify([...opened]))}catch{}};
const canOpen=(day, now=calendarNow())=>now>=unlockTime(day);
let previousCityAvailability=null,previousFriendsAvailability=null;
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
    button.setAttribute("aria-label",dateLabel(d.day)+" — "+(isOpened?"открыто":available?"открыть сюрприз":"пока закрыто"));
  }
  const currentCityAvailability=canOpen(27),currentFriendsAvailability=canOpen(28);
  if(previousCityAvailability!==currentCityAvailability||previousFriendsAvailability!==currentFriendsAvailability){previousCityAvailability=currentCityAvailability;previousFriendsAvailability=currentFriendsAvailability;refreshCity()}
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
function openFriendsAlbum(){
  if(!canOpen(28)||friendsAlbum.open||cityOpen||dialog.open)return;
  cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;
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
  cityHover=false;cityFocus=false;friendsHover=false;friendsFocus=false;
  $("door-28").focus({preventScroll:true});
  friendsFocus=false;refreshCity();
});
for(const d of doors){
  const b=document.createElement("button");b.type="button";b.className="door";b.id="door-"+d.day;
  b.innerHTML='<span class="corner tl" aria-hidden="true">✧</span><span class="corner tr" aria-hidden="true">✧</span><span class="corner bl" aria-hidden="true">✧</span><span class="corner br" aria-hidden="true">✧</span><span class="ornament" aria-hidden="true">'+d.icon+'</span><span class="date-number">'+dateNumber(d.day)+'</span><span class="month">'+dateMonth(d.day)+'</span><span class="rule"></span><span class="status"></span>';
  if(d.day===27) prepareCityDoor(b,d);
  if(d.day===28) prepareFriendsDoor(b,d);
  if(d.day===29){
    b.classList.add("slytherin-door");
    b.innerHTML=b.innerHTML.replace('<span class="ornament" aria-hidden="true">'+d.icon+'</span>','<span class="ornament" aria-hidden="true"><span class="slytherin-emblem"></span></span>');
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
