function prepareFriendsDoor(b,d){
  b.classList.add("friends-door");
  const commonFace=b.innerHTML.replace('<span class="ornament" aria-hidden="true">'+d.icon+'</span>','<span class="ornament" aria-hidden="true"><span class="friends-emblem"></span></span>');
  b.innerHTML='<div class="friends-front">'+commonFace+'</div><div class="friends-preview" aria-hidden="true"><img class="friends-photo" alt="" src="./assets/images/day28-fashion.png?v=__BUILD_VERSION__"><span class="city-date">'+dateNumber(d.day)+'<small>'+dateMonth(d.day)+'</small></span><span class="status"></span></div>';
  b.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch"){friendsHover=true;cityHover=false;slytherinHover=false;slytherinFocus=false;refreshCity()}});
  b.addEventListener("pointerleave",()=>{friendsHover=false;refreshCity()});
  b.addEventListener("focus",()=>{if(b.matches(":focus-visible")){friendsFocus=true;slytherinHover=false;slytherinFocus=false;refreshCity()}});
  b.addEventListener("blur",()=>{friendsFocus=false;refreshCity()});
}
