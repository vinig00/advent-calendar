const doors = [
  {day:27, icon:"✦", title:"Город звёзд", text:"", task:""},
  {day:28, icon:"✧", title:"Искра волшебства", text:"Вспомни, сколько хорошего произошло за этот год. Даже самые маленькие победы заслуживают внимания.", task:"Запиши три момента уходящего года, за которые ты благодарен."},
  {day:29, icon:"✵", title:"Время для тепла", text:"Самые ценные подарки — это моменты, проведённые с теми, кто нам дорог.", task:"Напиши тёплое сообщение человеку, которого хочется порадовать."},
  {day:30, icon:"❋", title:"Загадай желание", text:"Пусть в новом году будет больше открытий, смелых идей и приятных неожиданностей.", task:"Загадай желание на следующий год и сделай первый маленький шаг к нему."},
  {day:31, icon:"★", title:"С Новым годом!", text:"Пусть 2027 год подарит тебе уют, счастье, здоровье и множество поводов улыбаться. Пусть всё самое важное сбудется!", task:"Встречай Новый год в хорошем настроении и помни: впереди целый год возможностей."}
];
const unlockTime = slot => dateFor(slot).getTime() - msMskOffset;
const newYear = Date.UTC(CALENDAR_START.year+1, 0, 1) - msMskOffset;
const countdownTarget = DEVELOPMENT_MODE ? unlockTime(27) : newYear;
const storageKey = "advent_"+CALENDAR_START.year+"_"+CALENDAR_START.month+"_"+CALENDAR_START.day+"_opened"+(DEVELOPMENT_MODE?"_dev":"");
let opened = new Set();
try{const data=JSON.parse(localStorage.getItem(storageKey)||"[]"); if(Array.isArray(data)) opened=new Set(data.filter(d=>doors.some(x=>x.day===d)))}catch{}
let preview = new URLSearchParams(location.search).get("preview")==="1";
let previewOpened = new Set();
const $ = id=>document.getElementById(id);
$("calendarYear").textContent=calendarYearLabel;
$("calendarPeriod").textContent=calendarPeriodLabel;
document.querySelector('meta[name="description"]').setAttribute("content","Пять маленьких новогодних сюрпризов — "+calendarPeriodLabel+".");
const dialog=$("surprise"), calendar=$("calendar");
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify([...opened]))}catch{}};
const canOpen=(day, now=calendarNow())=>now>=unlockTime(day);
let previousCityAvailability=null;
function render(){
  const viewed=preview?new Set([...opened,...previewOpened]):opened;
  for(const d of doors){
    const button=$("door-"+d.day);
    const available=preview||canOpen(d.day);
    // An earlier opened door is only displayed once it becomes available.
    const isOpened=available&&viewed.has(d.day);
    button.classList.toggle("is-open",isOpened);
    button.classList.toggle("is-available",available&&!isOpened);
    const statusMarkup=isOpened?'✓ Открыто':available?'Открыть <span aria-hidden="true">✧</span>':'<span class="lockicon" aria-hidden="true"></span> Закрыто';
    button.querySelector(".status").innerHTML=statusMarkup;
    if(d.day===27)button.querySelector(".city-preview .status").innerHTML=statusMarkup;
    button.setAttribute("aria-label",dateLabel(d.day)+" — "+(isOpened?"открыто":available?"открыть сюрприз":"пока закрыто"));
  }
  const currentCityAvailability=preview||canOpen(27);
  if(previousCityAvailability!==currentCityAvailability){previousCityAvailability=currentCityAvailability;refreshCity()}
  const count=doors.filter(d=>(preview||canOpen(d.day))&&viewed.has(d.day)).length;
  $("progressText").textContent="Открыто "+count+" из 5";
  $("progressBar").style.width=count*20+"%";
  $("previewToggle").textContent=preview?"Выйти из предпросмотра":"Предпросмотр";
  $("previewBanner").textContent=preview?"Режим предпросмотра: доступны все окошки, прогресс не сохраняется.":DEVELOPMENT_MODE?"Режим разработки: условное время за 12 часов до открытия.":"";
}
function plural(n,a,b,c){return n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c}
function tick(){
  const delta=Math.max(0,countdownTarget-calendarNow()), mins=Math.floor(delta/60000), days=Math.floor(mins/1440), hrs=Math.floor(mins%1440/60), rem=mins%60;
  $("countdown").textContent=delta<=0?(DEVELOPMENT_MODE?"Календарь открыт!":"С Новым годом!"):(DEVELOPMENT_MODE?"До открытия календаря: ":"До Нового года: ")+days+" "+plural(days,"день","дня","дней")+" · "+String(hrs).padStart(2,"0")+" ч · "+String(rem).padStart(2,"0")+" мин";
  render();
}
function show(d){
  const available=preview||canOpen(d.day);
  $("modalDate").textContent=dateLabel(d.day);
  if(available && d.day===27){openCity();return}
  if(available){
    if(preview) previewOpened.add(d.day); else {opened.add(d.day);save()}
    $("modalIcon").textContent=d.icon;$("modalHeading").textContent=d.title;$("modalText").textContent=d.text;
    $("task").hidden=false;$("taskText").textContent=d.task;$("modalButton").textContent="Здорово!";
  }else{
    $("modalIcon").textContent="❄";$("modalHeading").textContent="Всё в своё время";
    $("modalText").textContent="Этот маленький сюрприз откроется "+dateLabel(d.day)+" в 00:00 по московскому времени. Возвращайся!";
    $("task").hidden=true;$("modalButton").textContent="Буду ждать";
  }
  render();
  dialog.showModal();
  refreshCity();
}
for(const d of doors){
  const b=document.createElement("button");b.type="button";b.className="door";b.id="door-"+d.day;
  b.innerHTML='<span class="corner tl" aria-hidden="true">✧</span><span class="corner tr" aria-hidden="true">✧</span><span class="corner bl" aria-hidden="true">✧</span><span class="corner br" aria-hidden="true">✧</span><span class="ornament" aria-hidden="true">'+d.icon+'</span><span class="date-number">'+dateNumber(d.day)+'</span><span class="month">'+dateMonth(d.day)+'</span><span class="rule"></span><span class="status"></span>';
  if(d.day===27) prepareCityDoor(b,d);
  b.addEventListener("click",()=>show(d));calendar.append(b);
}
$("previewToggle").addEventListener("click",()=>{preview=!preview;previewOpened.clear();render()});
$("closeDialog").addEventListener("click",()=>dialog.close());
$("modalButton").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()}});
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
  for(let i=0;i<38;i++){const f=document.createElement("i");f.className="flake";const size=1+Math.random()*2.5;
    f.style.cssText="left:"+Math.random()*100+"%;width:"+size+"px;height:"+size+"px;animation-duration:"+(13+Math.random()*17)+"s;animation-delay:-"+Math.random()*25+"s;opacity:"+(0.1+Math.random()*.5);document.querySelector(".snow").append(f)}
}
