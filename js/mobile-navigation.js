// Mobile glass navigation and page transitions for the duty dashboard.
const host=document.createElement('div');
document.body.append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>*{box-sizing:border-box}#mobile-liquid-dock{position:absolute;bottom:34px;left:50%;transform:translateX(-50%);border-radius:40px;width:264px;height:60px;padding:6px}.dock-expanded-layer{position:relative;display:flex;gap:6px;height:100%}.liquid-glass-pill{position:relative;flex:1;border-radius:32px;font:bold 14px system-ui;cursor:pointer}.hidden{display:none}
/* Mobile glass toolbar and sliding selection lens */
@media all {
  #mobile-liquid-dock {
    --glass-tint: rgba(224, 248, 247, .55);
    --glass-ink: #094640;
  }
  :host([data-theme="dark"]) #mobile-liquid-dock {
    --glass-tint: rgba(16, 38, 44, .68);
    --glass-ink: #d9fff8;
  }
  :host([data-theme="xmas"]) #mobile-liquid-dock {
    --glass-tint: rgba(43, 48, 36, .67);
    --glass-ink: #fff1bf;
  }
  #mobile-liquid-dock:not(.dock-collapsed) {
    background: var(--glass-tint) !important;
    -webkit-backdrop-filter: blur(8px) saturate(160%);
    backdrop-filter: blur(8px) saturate(160%);
    box-shadow: inset 0 1px 2px #fffd, inset 0 -1px 2px #183c4666, 0 6px 18px #102f4038;
  }
  #mobile-liquid-dock .liquid-glass-pill {
    background: transparent !important;
    border: 0 !important;
    box-shadow: none !important;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: var(--glass-ink) !important;
  }
  #mobile-liquid-dock .liquid-glass-pill::before,
  #mobile-liquid-dock .liquid-glass-pill::after { opacity: 0; }
  #mobile-liquid-dock .dock-expanded-layer::before {
    content: "";
    position: absolute;
    inset: 0 auto 0 0;
    width: calc((100% - 6px) / 2);
    border-radius: 999px;
    pointer-events: none;
    background: linear-gradient(147deg, #ffffff54, #ffffff0a 42%, #8cded724 78%, #ffffff69);
    box-shadow: inset 1px 1px 2px #fffe, inset -1px -1px 2px #98cfcfa8, 0 2px 5px #103a4438;
    transition: transform 180ms cubic-bezier(.2,.8,.25,1);
  }

}
@media (prefers-reduced-motion: reduce) {
  #mobile-liquid-dock .dock-expanded-layer::before { transition: none; }
}

  #mobile-liquid-dock:not(.dock-collapsed) {
    -webkit-backdrop-filter: blur(4px) saturate(165%);
    backdrop-filter: blur(4px) saturate(165%);
    box-shadow: inset 0 1px 1px #fffffff2, inset 1px 0 2px #c5ffff8c,
      inset -1px -2px 3px #51748288, 0 5px 14px #102f4038;
  }
  #mobile-liquid-dock .liquid-glass-pill {
    touch-action: manipulation;
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
  }
.liquid-glass-pill{display:flex;align-items:center;justify-content:center;gap:7px}
#mobile-liquid-dock .dock-expanded-layer {touch-action:none}
#mobile-liquid-dock .dock-expanded-layer.holding::before {
  width:50%; height:calc(100% + 26px); top:-13px; left:0;
  transform:translateX(var(--lens-x)); transition:none; z-index:2;
  border-radius:999px; border:1px solid #e4ffffa8; box-sizing:border-box;
  background:linear-gradient(135deg,#ffffff3b,transparent 27% 71%,#83c9ce35);
  box-shadow:inset 1px 2px 2px #ffffffe3,inset -2px -2px 2px #98acdaa1,
    inset 3px -1px 3px #ffb78b82,0 4px 8px #142e392b;
}
#mobile-liquid-dock .holding .liquid-glass-pill:active::after {display:none}
#mobile-liquid-dock .holding .liquid-glass-pill:active > :is(svg,span) {transform:none}
#mobile-liquid-dock .holding > button {
  mask-image: linear-gradient(to right, black var(--cut), transparent var(--cut),
    transparent calc(var(--cut) + var(--lens-width)), black calc(var(--cut) + var(--lens-width)));
}
.glass-window {display:none;position:absolute;pointer-events:none;overflow:hidden;
  left:0;top:-13px;width:50%;height:calc(100% + 26px);border-radius:999px;
  transform:translateX(var(--lens-x));z-index:3}
.holding .glass-window {display:block}
.glass-copy {position:absolute;top:13px;height:calc(100% - 26px);width:200%;display:flex;
  gap:6px;left:calc(0px - var(--lens-x));transform-origin:calc(var(--lens-x) + 25%) center;
  transform:scale(1.14,1.32);color:var(--glass-ink)}
.glass-copy > div {flex:1;display:flex;align-items:center;justify-content:center;gap:7px;
  font:bold 14px system-ui}

#mobile-liquid-dock .dock-expanded-layer.holding::before,.holding .glass-window {
 width:var(--lens-width);height:calc(100% + 26px + var(--squash));top:calc(-13px - var(--squash) / 2);
}
.holding .glass-copy {width:var(--track-width);top:calc(13px + var(--squash) / 2);height:var(--track-height);transform-origin:calc(var(--lens-x) + var(--lens-width) / 2) center}

#mobile-liquid-dock .dock-expanded-layer::before {
  transform: translate3d(var(--lens-x,0px),0,0);
  width:var(--lens-width,calc((100% - 6px) / 2));
  transition: top 110ms ease,height 110ms ease;
  top:0;height:100%;
}
#mobile-liquid-dock .dock-expanded-layer.holding::before {
  top:calc(-13px - var(--squash) / 2);
  height:calc(100% + 26px + var(--squash));
}
.liquid-glass-pill {-webkit-tap-highlight-color:transparent}

/* The magnified copy starts at the same scale as the text beneath it. */
@media (prefers-reduced-motion: no-preference) {
  .holding .glass-copy {
    animation: focus-lens 240ms cubic-bezier(.25,.55,.3,1) both;
  }
  #mobile-liquid-dock .dock-expanded-layer.holding::before {
    transition: top 240ms cubic-bezier(.25,.55,.3,1), height 240ms cubic-bezier(.25,.55,.3,1);
  }
}
@keyframes focus-lens {
  from { transform: scale(1); }
  to { transform: scale(1.14,1.32); }
}

#mobile-liquid-dock{position:fixed;left:max(18px,env(safe-area-inset-left,0px));right:max(18px,env(safe-area-inset-right,0px));margin-inline:auto;transform:none;bottom:max(4px, calc(env(safe-area-inset-bottom, 0px) - 6px));width:auto;max-width:460px;height:58px;padding:5px}
.dock-expanded-layer,.glass-copy{gap:0}
.liquid-glass-pill,.glass-copy>div{min-width:0;padding:0;flex:1 1 0;flex-direction:column;gap:3px;font:600 clamp(9px,2.45vw,11px)/1.15 system-ui}

.liquid-glass-pill svg,.glass-copy svg{width:18px;height:18px}

#mobile-liquid-dock{
 --side-left:max(18px,env(safe-area-inset-left,0px));
 --side-right:max(18px,env(safe-area-inset-right,0px));
 --full:min(460px,calc(100vw - var(--side-left) - var(--side-right)));
 left:auto;right:max(var(--side-right),calc((100vw - 460px)/2));width:var(--full);margin:0;
 transition:width .38s cubic-bezier(.22,.8,.22,1),height .38s ease,right .38s ease;
}
#mobile-liquid-dock .dock-expanded-layer{position:absolute;right:5px;left:auto;top:5px;width:calc(var(--full) - 10px);height:48px;transition:none}
#mobile-liquid-dock.compact{width:48px;height:48px;right:var(--side-right)}
#mobile-liquid-dock.compact .dock-expanded-layer{opacity:0;transition-delay:0s;pointer-events:none;visibility:hidden}
#dock-reopen{position:absolute;inset:0 0 auto auto;width:48px;height:48px;border:0;border-radius:inherit;background:transparent;color:var(--glass-ink);display:grid;place-items:center;opacity:0;visibility:hidden;transition:none}
.compact #dock-reopen{visibility:visible;opacity:1}
@media(prefers-reduced-motion:reduce){#mobile-liquid-dock,#mobile-liquid-dock .dock-expanded-layer,#dock-reopen{transition:none}}
#mobile-liquid-dock:not(:has(.holding)){overflow:hidden}

@media(min-width:640px){:host{display:none!important}} #mobile-liquid-dock{z-index:42}</style><nav id="mobile-liquid-dock" aria-label="Mobile navigation"><div class="dock-expanded-layer"><button type="button" class="liquid-glass-pill" aria-pressed="true"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3z"/></svg><span>Home</span></button><button type="button" class="liquid-glass-pill" aria-pressed="false"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 13l2 2 5-5"/></svg><span>Duties</span></button><button type="button" class="liquid-glass-pill" aria-pressed="false"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 20v-2a5 5 0 0 0-10 0v2 M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 4a4 4 0 0 1 0 7 M18 14q4 1 4 6"/></svg><span>Members</span></button><button type="button" class="liquid-glass-pill" aria-pressed="false"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18v15H3z M3 10h18 M7 3v5 M17 3v5 M7 14h3 M14 14h3"/></svg><span>Meetings</span></button><button type="button" class="liquid-glass-pill" aria-pressed="false"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18 M8 6V3h8v3 M6 7l1 14h10l1-14 M10 10v7 M14 10v7"/></svg><span>Waste</span></button><button type="button" class="liquid-glass-pill" aria-pressed="false"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h18l-7 8v7l-4 2v-9z"/></svg><span>Filter</span></button></div></nav>`;

const layer = root.querySelector('.dock-expanded-layer');
const buttons = [...layer.querySelectorAll('button')];
const lens = document.createElement('div');
lens.className = 'glass-window';
lens.setAttribute('aria-hidden', 'true');
const copy = document.createElement('div');
copy.className = 'glass-copy';
for (const button of buttons) {
  const label = document.createElement('div');
  for (const child of button.children) label.append(child.cloneNode(true));
  copy.append(label);
}
lens.append(copy);
layer.append(lens);
let gesture, selected=0, position=0, speed=0, goal=0, stretch=0, frame=0, lastTime=0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let travel=layer.clientWidth/buttons.length, width=travel;
layer.style.setProperty('--track-width',layer.clientWidth+'px');
layer.style.setProperty('--track-height',layer.clientHeight+'px');
function paint() {
  const left=position-stretch/2;
  layer.style.setProperty('--lens-x',left+'px');
  layer.style.setProperty('--lens-width',(width+stretch)+'px');
  layer.style.setProperty('--squash',(-stretch*.4)+'px');
  buttons.forEach((b,i)=>b.style.setProperty('--cut',(left-i*travel)+'px'));
}
function step(time) {
  const elapsed=Math.min(32,Math.max(0,time-lastTime));
  lastTime=time;
  // Small substeps keep the spring consistent across screen refresh rates.
  const n=Math.max(1,Math.ceil(elapsed/8)), dt=elapsed/1000/n;
  for(let i=0;i<n;i++){
    const damping=gesture?.held ? 25 : 30;
    speed+=((goal-position)*260-speed*damping)*dt;
    position+=speed*dt;
    stretch+=(Math.min(15,Math.abs(speed)*.023)-stretch)*(1-Math.exp(-15*dt));
  }
  if(Math.abs(position-goal)<.12 && Math.abs(speed)<2 && stretch<.2){
    position=goal; speed=stretch=frame=0;
  } else frame=requestAnimationFrame(step);
  paint();
}
function moveTo(x){
  goal=x;
  if(reduced.matches){cancelAnimationFrame(frame);frame=speed=stretch=0;position=goal;paint();}
  else if(!frame){lastTime=performance.now();frame=requestAnimationFrame(step);}
}
function hold(){
  gesture.held=true;
  layer.classList.add('holding');
}
function drag(x){
  const left=Math.max(0,Math.min(travel*(buttons.length-1),gesture.start+(x-gesture.x)));
  gesture.target=Math.round(left/travel);
  moveTo(left);
}
function finish(commit){
  const g=gesture;
  clearTimeout(g.timer);
  gesture=null;
  layer.classList.remove('holding');
  if(commit){pulse();buttons[g.target].click();}
  moveTo(selected*travel);
}
const tabs=['home','roster','matrix','meetings','monthly'];
buttons.forEach((button,i)=>button.addEventListener('click',()=>{
  if(i===5) toggleMobileFilters();
  else {
    if(state.mobileFiltersOpen) toggleMobileFilters(false);
    switchTab(tabs[i]);
  }
  sync();
}));
layer.addEventListener('pointerdown',e=>{
  const i=buttons.indexOf(e.target.closest('button'));
  if(i<0||gesture||!e.isPrimary||e.button!==0)return;
  gesture={id:e.pointerId,x:e.clientX,start:i*travel,target:i,held:false,timer:setTimeout(hold,200)};
  layer.setPointerCapture(e.pointerId);
  moveTo(i*travel);
});
layer.addEventListener('pointermove',e=>{
  if(gesture?.id!==e.pointerId)return;
  if(!gesture.held && Math.abs(e.clientX-gesture.x)>5){clearTimeout(gesture.timer);hold();}
  if(gesture.held)drag(e.clientX);
});
layer.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  if(gesture.held)drag(e.clientX);
  const r=layer.getBoundingClientRect();
  finish(e.clientX>=r.left-12 && e.clientX<=r.right+12 && e.clientY>=r.top-18 && e.clientY<=r.bottom+18);
});
for(const type of ['lostpointercapture','pointercancel'])layer.addEventListener(type,e=>{
  if(gesture?.id===e.pointerId)finish(false);
});
layer.addEventListener('click',e=>{if(e.detail>0)e.stopImmediatePropagation()},true);
new ResizeObserver(()=>{
  travel=width=layer.clientWidth/buttons.length;
  layer.style.setProperty('--track-width',layer.clientWidth+'px');
  if(gesture)finish(false);
  goal=position=selected*travel;speed=stretch=0;paint();
}).observe(layer);
paint();
const dock=root.getElementById('mobile-liquid-dock');
const reopen=document.createElement('button');
reopen.id='dock-reopen';
reopen.type='button';
dock.append(reopen);
function setCompact(compact){
  if(gesture || dock.classList.contains('compact')===compact)return;
  if(compact){
    reopen.replaceChildren(buttons[selected].querySelector('svg').cloneNode(true));
    reopen.setAttribute('aria-label',(state.lang==='zh'?'展開導覽：':'Expand navigation, ')+buttons[selected].textContent);
  }
  const focused=dock.contains(document.activeElement);
  layer.inert=compact;
  dock.classList.toggle('compact',compact);
  if(focused)(compact?reopen:buttons[selected]).focus({preventScroll:true});
}

const workspace=document.getElementById('main-workspace');
let keepDockOpen=false;
function resumeCollapse(event){
  if(!event.composedPath().includes(host)) keepDockOpen=false;
}
document.addEventListener('touchmove',resumeCollapse,{capture:true,passive:true});
document.addEventListener('wheel',resumeCollapse,{capture:true,passive:true});
document.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse')resumeCollapse(event);
},true);
document.addEventListener('keydown',event=>{
  if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key))resumeCollapse(event);
},true);
function watchScroll(scroller,read){
  let last=read(),distance=0;
  scroller.addEventListener('scroll',()=>{
    const y=Math.max(0,read()), delta=y-last;
    last=y;
    if(keepDockOpen){distance=0;return;}
    if(!delta || !host.getClientRects().length || state.mobileFiltersOpen)return;
    distance=Math.sign(delta)===Math.sign(distance)?distance+delta:delta;
    if(Math.abs(distance)>=18){setCompact(true);distance=0;}
  },{passive:true});
}
watchScroll(window,()=>window.scrollY);
watchScroll(workspace,()=>workspace.scrollTop);
function expandDock(){
  keepDockOpen=true;
  setCompact(false);
}
// Handle contact before the browser decides whether the tap stops a fling.
reopen.addEventListener('pointerdown',event=>{
  if(event.isPrimary && event.button===0)expandDock();
});
reopen.addEventListener('click',expandDock);
const labels={en:['Home','Duties','Members','Meetings','Waste','Filter'],zh:['首頁','值日','成員','會議','廢棄物','篩選']};
function sync(){
  const lang=state.lang==='zh'?'zh':'en';
  const i=state.mobileFiltersOpen?5:Math.max(0,tabs.indexOf(state.activeTab));
  buttons.forEach((b,j)=>{
    b.setAttribute('aria-pressed',String(i===j));
    if (b.lastElementChild.textContent !== labels[lang][j]) {
      b.lastElementChild.textContent=labels[lang][j];
      copy.children[j].lastElementChild.textContent=labels[lang][j];
    }
  });
  if(i!==selected){selected=i;moveTo(i*travel);}
  if(dock.classList.contains('compact')){
    reopen.replaceChildren(buttons[i].querySelector('svg').cloneNode(true));
  }
  reopen.setAttribute('aria-label',(lang==='zh'?'展開導覽：':'Expand navigation, ')+labels[lang][i]);
  host.dataset.theme=document.documentElement.classList.contains('xmas')?'xmas':document.documentElement.classList.contains('dark')?'dark':'light';
}
const observer=new MutationObserver(sync);
observer.observe(document.documentElement,{attributes:true,attributeFilter:['class','lang']});
observer.observe(document.getElementById('controls-bar-section'),{attributes:true,attributeFilter:['class']});
observer.observe(document.querySelector('.tab-btn[data-tab="home"]'),{subtree:true,childList:true,characterData:true});
for(const key of tabs)observer.observe(document.getElementById('view-'+key),{attributes:true,attributeFilter:['class']});
const panels = new Map(tabs.map(key => [key, document.getElementById('view-' + key)]));
let previous = state.activeTab;
let pendingFrame = 0;
let pageMotion;
const pageObserver = new MutationObserver(() => {
  const current = state.activeTab;
  if (current === previous) return;
  previous = current;
  cancelAnimationFrame(pendingFrame);
  pageMotion?.cancel();
  if (reduced.matches) return;
  // switchTab queues its render before this observer runs.
  pendingFrame = requestAnimationFrame(() => {
    if (state.activeTab !== current || reduced.matches) return;
    pageMotion = panels.get(current).animate([
      {opacity: 0},
      {opacity: 1}
    ], {duration: 320, easing: 'ease-in-out'});
  });
});
for (const panel of panels.values()) {
  panel.classList.remove('animate-fade');
  pageObserver.observe(panel, {attributes: true, attributeFilter: ['class']});
}
sync();
const legacy=document.getElementById('mobile-liquid-dock');
legacy.style.setProperty('display','none','important');

const sheet = document.getElementById('controls-bar-section');
const phone = matchMedia('(max-width:639px)');
const filterStyle = document.createElement('style');
filterStyle.textContent = `
@media(max-width:639px){
  #controls-bar-section.liquid-glass-sheet{
    bottom:calc(68px + max(4px,env(safe-area-inset-bottom) - 6px));
    max-height:calc(100dvh - 105px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
    background:linear-gradient(140deg,#ffffff73,transparent 55%),#e1f3f1e0!important;
    -webkit-backdrop-filter:blur(20px) saturate(145%);backdrop-filter:blur(20px) saturate(145%);
    border:1px solid #ffffff99!important;border-radius:26px;
    box-shadow:inset 0 1px 2px #ffffffa8,0 14px 40px #102a3840!important;
    animation:none!important;
  }
  html:is(.dark,.xmas) #controls-bar-section.liquid-glass-sheet{
    background:linear-gradient(145deg,#a9e8e824,transparent 54%),#142d31eb!important;
  }
  #controls-bar-section #btn-today-week{
    background:linear-gradient(150deg,#ffffff65,transparent 52%),#37af9e69!important;
    color:#073e3b!important;border:1px solid #278f8377!important;
    box-shadow:inset 0 1px 2px #ffffffbb;
  }
  html:is(.dark,.xmas) #controls-bar-section #btn-today-week{
    background:linear-gradient(150deg,#c7fff338,transparent 52%),#167d6f9c!important;color:#effffb!important;
  }
}`;
document.head.append(filterStyle);
const originalFilters = toggleMobileFilters;
let flight = null, desired = state.mobileFiltersOpen;
toggleMobileFilters = function(force = null){
  const show = force ?? !(flight ? desired : state.mobileFiltersOpen);
  if (!phone.matches || reduced.matches || !sheet.animate) {
    flight?.cancel(); flight=null; desired=show; originalFilters(show); return;
  }
  if(show === (flight ? desired : state.mobileFiltersOpen)) return;
  desired=show;
  if(flight){flight.reverse();return;}
  if(show){setCompact(false);originalFilters(true);}
  const a=sheet.getBoundingClientRect(), b=buttons[5].getBoundingClientRect();
  if(!a.width || !a.height){originalFilters(show);return;}
  const dx=b.left+b.width/2-a.left-a.width/2, dy=b.top+b.height/2-a.top-a.height/2;
  flight=sheet.animate([
    {opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale('+b.width/a.width+','+b.height/a.height+')'},
    {opacity:1,transform:'none'}
  ],{duration:300,easing:'cubic-bezier(.25,.65,.3,1)',direction:show?'normal':'reverse',fill:'both'});
  flight.onfinish=()=>{
    if(!desired)originalFilters(false);
    flight.cancel();flight=null;
  };
};
document.addEventListener('pointerdown',e=>{
  if(phone.matches && state.mobileFiltersOpen && !sheet.contains(e.target) && !e.composedPath().includes(host))
    toggleMobileFilters(false);
},true);

// A single short pulse for deliberate control activation.
function pulse(){navigator.vibrate?.(8);}
const actions='button,a[href],summary,[role="button"],[role="tab"],[role="option"],[data-tab],[data-member-opt],[data-duty-opt],input:is([type="button"],[type="submit"])';
document.addEventListener('click',e=>{
  if(!e.isTrusted || e.defaultPrevented || e.composedPath().includes(layer))return;
  if(e.composedPath().some(el=>el.matches?.(actions) && !el.matches(':disabled,[aria-disabled="true"]')))pulse();
},true);
document.addEventListener('change',e=>{
  if(e.isTrusted && e.target.matches('select,input:is([type="checkbox"],[type="radio"],[type="date"])'))pulse();
});

const headerGlassStyle=document.createElement('style');
headerGlassStyle.textContent=`
.header-glass-select{isolation:isolate;touch-action:none;user-select:none;-webkit-user-select:none;
 background:linear-gradient(140deg,#dbffff33,#659f9b17)!important;
 box-shadow:inset 0 1px 2px #ffffff70;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
[role="group"].header-glass-select{position:relative}
#theme-dropdown-menu.header-glass-select{background-color:#eff9f6d9!important}
#theme-dropdown-menu.header-glass-select::before,
[role="group"].header-glass-select:has(> #lang-en)::before{
 box-sizing:border-box;border-radius:999px;
 background:linear-gradient(150deg,#ffffff2e,transparent 40%,transparent 74%,#b6eeee1c);
 box-shadow:inset 0 1px 1px #ffffffe0,inset 1px 0 1px #e1ffff80,
   inset -1px -1px 1px #48777665,0 1px 2px #102a341c;
}
#theme-dropdown-menu.header-glass-select.dragging,
[role="group"].header-glass-select.dragging:has(> #lang-en){--lift:1.012}
#theme-dropdown-menu.header-glass-select>.theme-opt-btn{background:transparent!important;position:relative}

html:is(.dark,.xmas) #theme-dropdown-menu.header-glass-select{background-color:#1c3032d9!important}
.header-glass-select::before{content:'';position:absolute;left:0;top:0;pointer-events:none;
 width:var(--choice-w);height:var(--choice-h);border-radius:12px;
 transform:translate(var(--choice-x),var(--choice-y)) scale(var(--lift,1));
 background:linear-gradient(145deg,#e5ffff65,#57b5ad36 58%,#97d6ce52);
 box-shadow:inset 1px 1px 2px #ffffffbc,inset -1px -1px 2px #598d9390,0 2px 5px #0e323526;
 transition:transform .22s ease-out}
.header-glass-select.dragging{--lift:1.035}
.header-glass-select.dragging::before{transition:transform 55ms linear}
#app-header .header-glass-select>button{position:relative;background:transparent!important;box-shadow:none!important}
@media(prefers-reduced-motion:no-preference){
 #admin-modal:not(.hidden)>div,#share-modal:not(.hidden)>div{animation:header-dialog-enter 240ms cubic-bezier(.2,.7,.25,1) both}
 @keyframes header-dialog-enter{from{opacity:0;transform:translateY(-9px) scale(.97)}to{opacity:1;transform:none}}
}
@media(prefers-reduced-motion:reduce){.header-glass-select::before{transition:none!important}}
`;
headerGlassStyle.textContent += `
/* The renderer marks exactly one language button bg-white on every render.
   Anchor the resting lens to those same two grid cells, including after resize. */
[role="group"].header-glass-select:has(> #lang-en){
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:0;
}
[role="group"].header-glass-select:not(.dragging):has(> #lang-en)::before{
  grid-area:1/1;position:relative;inset:auto;width:100%;height:100%;
  transform:translateX(0);align-self:stretch;
}
[role="group"].header-glass-select:not(.dragging):has(> #lang-zh.bg-white)::before{
  transform:translateX(100%);
}
.header-glass-select>#lang-en{grid-area:1/1}
.header-glass-select>#lang-zh{grid-area:1/2}
`;
headerGlassStyle.textContent += `
#app-header [role="group"].header-glass-select:has(> #lang-en){
  --lang-radius:12px;
  --lang-inset:3px;
  padding:var(--lang-inset);
  border-radius:var(--lang-radius);
}
#app-header [role="group"].header-glass-select:has(> #lang-en)::before,
#app-header .header-glass-select>:is(#lang-en,#lang-zh){
  border-radius:calc(var(--lang-radius) - var(--lang-inset) - 1px);
}
`;
headerGlassStyle.textContent += `
#theme-dropdown-menu.header-glass-select {
  animation:none; transform-origin:top right;
}
@media (prefers-reduced-motion:no-preference) {
  #theme-dropdown-menu.header-glass-select {
    display:block; visibility:visible; opacity:1; transform:none;
    transition:opacity 160ms ease, transform 180ms ease-out, visibility 0s;
  }
  #theme-dropdown-menu.header-glass-select.hidden {
    visibility:hidden; pointer-events:none; opacity:0; transform:translateY(-5px) scale(.985);
    transition:opacity 140ms ease, transform 150ms ease-in, visibility 0s 150ms;
  }
}
`;
document.head.append(headerGlassStyle);
function setupHeaderLens(group,vertical,current){
  const choices=[...group.querySelectorAll('button')];
  let pointer=null, moved=false, suppress=false;
  group.classList.add('header-glass-select');
  function draw(choice,pos){
    if(!choice || !group.offsetWidth)return;
    const x=choice.offsetLeft,y=choice.offsetTop;
    group.style.setProperty('--choice-x',(vertical?x:(pos??x))+'px');
    group.style.setProperty('--choice-y',(vertical?(pos??y):y)+'px');
    group.style.setProperty('--choice-w',choice.offsetWidth+'px');
    group.style.setProperty('--choice-h',choice.offsetHeight+'px');
  }
  function syncChoice(){if(pointer===null)draw(current(choices));}
  new ResizeObserver(syncChoice).observe(group);
  group.addEventListener('click',e=>{
    if(suppress && e.isTrusted && e.detail){e.preventDefault();e.stopImmediatePropagation();return;}
  },true);
  // Read the selection after the button's own handler updates the language.
  group.addEventListener('click',syncChoice);
  const coord=e=>vertical?e.clientY:e.clientX;
  let start;
  group.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || !e.target.closest('button'))return;
    pointer=e.pointerId;start=coord(e);moved=false;suppress=false;
  });
  function candidate(e){
    return choices.reduce((best,b)=>{
      const mid=c=>{const r=c.getBoundingClientRect();return vertical?r.top+r.height/2:r.left+r.width/2};
      return Math.abs(mid(b)-coord(e))<Math.abs(mid(best)-coord(e))?b:best;
    });
  }
  group.addEventListener('pointermove',e=>{
    if(pointer!==e.pointerId || (!moved && Math.abs(coord(e)-start)<3))return;
    moved=true;group.classList.add('dragging');group.setPointerCapture(pointer);
    const b=candidate(e),r=group.getBoundingClientRect(),offset=c=>vertical?c.offsetTop:c.offsetLeft;
    const p=coord(e)-(vertical?r.top+b.offsetHeight/2:r.left+b.offsetWidth/2);
    draw(b,Math.max(offset(choices[0]),Math.min(offset(choices.at(-1)),p)));
  });
  function finish(e){
    if(pointer!==e.pointerId)return;
    pointer=null;group.classList.remove('dragging');
    if(moved && e.type==='pointerup'){
      suppress=true;candidate(e).click();pulse();
    }
    syncChoice();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])group.addEventListener(name,finish);
  group.addEventListener('pointerleave',e=>{if(!moved)finish(e)});
  syncChoice();
}
setupHeaderLens(document.getElementById('lang-en').parentElement,false,choices=>choices[state.lang==='zh'?1:0]);
setupHeaderLens(document.getElementById('theme-dropdown-menu'),true,choices=>choices.find(b=>b.dataset.themeVal===state.themeMode)||choices[0]);

document.addEventListener('keydown', event => {
  const menu = document.getElementById('theme-dropdown-menu');
  if (event.key !== 'Escape' || menu.classList.contains('hidden')) return;
  const trigger = document.getElementById('theme-select');
  trigger.click();
  trigger.focus();
});
