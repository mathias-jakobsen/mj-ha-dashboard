var on=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--mdc-theme-surface","--rgb-card-background-color","--primary-text-color","--secondary-text-color","--primary-color","--accent-color","--divider-color","--ha-card-border-color","--ha-card-border-radius","--green-color","--success-color","--warning-color","--error-color","--info-color","--app-header-background-color","--rgb-primary-text-color","--rgb-primary-color","--paper-font-body1_-_font-family"];function oe(i,e){let t=typeof document<"u"?document.documentElement?.lang:"",n=i?.language||e?.locale?.language||e?.language||t||"en";return String(n).split("-")[0].toLowerCase()}function y(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function O(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Vt(i,e,t=6){let n=[],r=new Set,a=e||null,o=0;for(;a&&!r.has(a)&&o<t;){r.add(a);let s=i?.devices?.[a];if(!s)break;n.push(s),a=s.parent_device_id||null,o+=1}return n}function ei(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Ut(i,e,t=void 0){if(!i||!e)return!1;let n={...t?{entity:t}:{},tap_action:e},r=new Event("hass-action",{bubbles:!0,composed:!0});return r.detail={config:n,action:"tap"},i.dispatchEvent(r)}function ti({hostElement:i,mountContainer:e=null,triggerElement:t,items:n=[],selectedValue:r="",variant:a="default",ariaLabel:o="Select option",onSelect:s,onClose:l}){if(!t||!Array.isArray(n)||n.length===0)return()=>{};t.classList.add("is-open"),t.setAttribute("aria-expanded","true");let c=document.createElement("div"),d=typeof c.showPopover=="function";d?(c.setAttribute("popover","manual"),c.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:none;background:transparent;overflow:visible;pointer-events:auto;"):c.style.cssText="position:fixed;inset:0;z-index:10000;margin:0;padding:0;pointer-events:auto;";try{let C=i?window.getComputedStyle(i):null,D=document.querySelector("home-assistant"),H=D?window.getComputedStyle(D):null,N=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let F of on){let G=C?.getPropertyValue(F)?.trim()||H?.getPropertyValue(F)?.trim()||N?.getPropertyValue(F)?.trim()||"";G&&c.style.setProperty(F,G)}}catch{}let u=a==="native-menu",p=t.getBoundingClientRect(),h=u?Math.max(180,Math.min(240,Math.round(window.innerWidth-24))):Math.max(200,Math.min(280,Math.round(p.width+56))),m=Math.min(300,n.length*(u?44:42)+16),g=window.innerHeight-p.bottom-16,f=p.top-16,_=g<m&&f>g,b=Math.max(12,Math.min(window.innerWidth-192,Math.round(window.innerWidth-p.right))),v=Math.max(12,Math.min(window.innerWidth-h-12,Math.round(p.right-h))),w=u?_?`right:${b}px;bottom:${Math.max(12,Math.round(window.innerHeight-p.top+4))}px;min-width:184px;max-width:248px;`:`right:${b}px;top:${Math.max(12,Math.round(p.bottom+4))}px;min-width:184px;max-width:248px;`:_?`left:${v}px;bottom:${Math.max(12,Math.round(window.innerHeight-p.top+6))}px;width:${h}px;`:`left:${v}px;top:${Math.max(12,Math.round(p.bottom+6))}px;width:${h}px;`,x=c.attachShadow({mode:"open"});x.innerHTML=`
    <style>
      :host {
        all: initial;
        font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
      }
      .menu-backdrop {
        position: fixed;
        inset: 0;
        background: transparent;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
      }
      .dropdown-menu {
        position: fixed;
        box-sizing: border-box;
        max-height: 300px;
        overflow-y: auto;
        padding: ${u?"6px 0":"6px"};
        border-radius: ${u?"12px":"16px"};
        background: ${u?"var(--card-background-color, var(--ha-card-background))":"color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 96%, transparent)"};
        ${u?"":"-webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px);"}
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
        box-shadow: ${u?"0 6px 20px rgba(0, 0, 0, 0.28), 0 2px 6px rgba(0, 0, 0, 0.16)":"0 10px 30px rgba(0, 0, 0, 0.28)"};
        display: flex;
        flex-direction: column;
        gap: ${u?"0":"3px"};
        transform-origin: ${_?"bottom right":"top right"};
        animation: mjDropdownMenuIn 150ms cubic-bezier(0.2, 0.9, 0.3, 1);
      }
      @keyframes mjDropdownMenuIn {
        from {
          opacity: 0;
          transform: scale(0.95) translateY(${_?"5px":"-5px"});
        }
        to {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
      }
      .dropdown-option {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--primary-text-color);
        font-family: inherit;
        font-size: ${u?"14px":"13px"};
        font-weight: ${u?"400":"500"};
        line-height: 1.25;
        text-align: left;
        width: 100%;
        min-height: ${u?"44px":"38px"};
        padding: ${u?"0 16px":"8px 10px"};
        border-radius: ${u?"0":"10px"};
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: ${u?"14px":"10px"};
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: background-color 120ms ease;
      }
      .dropdown-option:hover,
      .dropdown-option:focus-visible {
        background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
        outline: none;
      }
      .dropdown-option.is-selected {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
        color: var(--primary-color, #03a9f4);
        font-weight: 600;
      }
      .dropdown-option-main {
        display: flex;
        align-items: center;
        gap: ${u?"14px":"8px"};
        min-width: 0;
        flex: 1;
      }
      .dropdown-option-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dropdown-option ha-icon {
        --mdc-icon-size: ${u?"20px":"18px"};
        color: ${u?"var(--secondary-text-color)":"inherit"};
        flex-shrink: 0;
      }
    </style>
    <div class="menu-backdrop" id="menu-backdrop" aria-hidden="true"></div>
    <div class="dropdown-menu" id="dropdown-menu" role="listbox" style="${w}" aria-label="${y(o)}">
      ${n.map((C,D)=>{let H=C.value===r,N=C.icon?`<ha-icon icon="${y(C.icon)}"></ha-icon>`:"";return`
            <button
              type="button"
              role="option"
              aria-selected="${H?"true":"false"}"
              class="dropdown-option ${H?"is-selected":""}"
              data-option-index="${D}"
            >
              <span class="dropdown-option-main">
                ${N}
                <span class="dropdown-option-label">${y(C.label)}</span>
              </span>
              ${H?'<ha-icon icon="mdi:check"></ha-icon>':""}
            </button>
          `}).join("")}
    </div>
  `;let S=e||(d&&i?.shadowRoot?i.shadowRoot:document.body),A=!1,k=C=>{let D=!1,H=null,N=()=>{D||(D=!0,H!==null&&(window.clearTimeout(H),H=null),window.removeEventListener("click",F,!0),window.removeEventListener("pointerdown",G,!0))},F=W=>{W.preventDefault(),W.stopPropagation(),typeof W.stopImmediatePropagation=="function"&&W.stopImmediatePropagation(),N()},G=W=>{W!==C&&N()};window.addEventListener("click",F,!0),window.addEventListener("pointerdown",G,!0),H=window.setTimeout(N,450)},$=({suppressTrailingClick:C=!1,originPointerEvent:D=null}={})=>{if(!A){if(A=!0,window.removeEventListener("keydown",E,!0),window.removeEventListener("resize",$),window.removeEventListener("location-changed",$),window.removeEventListener("hashchange",$),window.removeEventListener("scroll",T,!0),window.removeEventListener("touchmove",P,!0),window.removeEventListener("pointerdown",L,!0),C&&k(D),d)try{c.hidePopover()}catch{}c.parentNode&&c.parentNode.removeChild(c),t.classList.remove("is-open"),t.setAttribute("aria-expanded","false"),typeof l=="function"&&l()}},E=C=>{C.key==="Escape"&&(C.preventDefault(),C.stopPropagation(),$())},T=C=>{let D=x.getElementById("dropdown-menu");D&&C.composedPath&&C.composedPath().includes(D)||$()},P=C=>{let D=x.getElementById("dropdown-menu");D&&C.composedPath&&C.composedPath().includes(D)||$()},L=C=>{let D=typeof C.composedPath=="function"?C.composedPath():[],H=x.getElementById("dropdown-menu");H&&D.includes(H)||D.includes(t)||$({suppressTrailingClick:!0,originPointerEvent:C})},R=x.getElementById("menu-backdrop");if(R?.addEventListener("pointerdown",C=>{$({suppressTrailingClick:!0,originPointerEvent:C})}),R?.addEventListener("click",C=>{C.stopPropagation(),$()}),x.querySelectorAll(".dropdown-option").forEach(C=>{C.addEventListener("click",D=>{D.stopPropagation();let H=Number(C.getAttribute("data-option-index")),N=n[H];$(),N&&typeof s=="function"&&s(N.value,N)})}),S.appendChild(c),d)try{c.showPopover()}catch{c.removeAttribute("popover"),c.style.zIndex="10000"}return window.addEventListener("keydown",E,!0),window.addEventListener("resize",$),window.addEventListener("location-changed",$),window.addEventListener("hashchange",$),window.addEventListener("scroll",T,{passive:!0,capture:!0}),window.addEventListener("touchmove",P,{passive:!0,capture:!0}),window.addEventListener("pointerdown",L,{passive:!0,capture:!0}),$}function In(i,{isHorizontallyActive:e=()=>!0,guardPointerEvents:t=!0}={}){if(!i)return()=>{};let n=!1,r=!1,a=u=>{e()?(n=!0,u.stopPropagation()):n=!1},o=u=>{n&&u.stopPropagation()},s=()=>{n=!1};i.addEventListener("touchstart",a,{passive:!0}),i.addEventListener("touchmove",o,{passive:!0}),i.addEventListener("touchend",s,{passive:!0}),i.addEventListener("touchcancel",s,{passive:!0});let l=u=>{u.pointerType!=="mouse"&&e()?(r=!0,u.stopPropagation()):r=!1},c=u=>{r&&u.stopPropagation()},d=()=>{r=!1};return t&&(i.addEventListener("pointerdown",l),i.addEventListener("pointermove",c),i.addEventListener("pointerup",d),i.addEventListener("pointercancel",d),i.addEventListener("lostpointercapture",d)),()=>{i.removeEventListener("touchstart",a),i.removeEventListener("touchmove",o),i.removeEventListener("touchend",s),i.removeEventListener("touchcancel",s),t&&(i.removeEventListener("pointerdown",l),i.removeEventListener("pointermove",c),i.removeEventListener("pointerup",d),i.removeEventListener("pointercancel",d),i.removeEventListener("lostpointercapture",d))}}function Pn(i){if(!i)return()=>{};let e=0,t=0,n=null,r=!1,a=0,o=0,s=null,l=null,c=g=>{let f=g.touches?.[0];if(!f){r=!1;return}r=!0,e=f.clientX,t=f.clientY,n=null},d=g=>{if(!r)return;let f=g.touches?.[0];if(!f)return;let _=Math.abs(f.clientX-e),b=Math.abs(f.clientY-t);n===null&&(_>=5||b>=5)&&(n=_>=b?"x":"y"),(n==="x"||n===null&&_>b)&&g.stopPropagation()},u=()=>{r=!1,n=null},p=g=>{g.pointerType!=="mouse"&&(l=g.pointerId,a=g.clientX,o=g.clientY,s=null)},h=g=>{if(l===null||g.pointerId!==l)return;let f=Math.abs(g.clientX-a),_=Math.abs(g.clientY-o);s===null&&(f>=5||_>=5)&&(s=f>=_?"x":"y"),(s==="x"||s===null&&f>_)&&g.stopPropagation()},m=g=>{g.pointerId===l&&(l=null,s=null)};return i.addEventListener("touchstart",c,{passive:!0}),i.addEventListener("touchmove",d,{passive:!0}),i.addEventListener("touchend",u,{passive:!0}),i.addEventListener("touchcancel",u,{passive:!0}),i.addEventListener("pointerdown",p),i.addEventListener("pointermove",h),i.addEventListener("pointerup",m),i.addEventListener("pointercancel",m),()=>{i.removeEventListener("touchstart",c),i.removeEventListener("touchmove",d),i.removeEventListener("touchend",u),i.removeEventListener("touchcancel",u),i.removeEventListener("pointerdown",p),i.removeEventListener("pointermove",h),i.removeEventListener("pointerup",m),i.removeEventListener("pointercancel",m)}}function ut(i){if(!i)return()=>{};let e=()=>{let a=i.scrollLeft>4,o=i.scrollLeft+i.clientWidth<i.scrollWidth-4;i.classList.toggle("has-more-left",a),i.classList.toggle("has-more-right",o)};i.addEventListener("scroll",e,{passive:!0});let t=In(i,{isHorizontallyActive:()=>i.scrollWidth>i.clientWidth+1}),n=null;typeof ResizeObserver=="function"&&(n=new ResizeObserver(e),n.observe(i));let r=window.requestAnimationFrame(e);return()=>{window.cancelAnimationFrame(r),i.removeEventListener("scroll",e),t(),n&&(n.disconnect(),n=null)}}function bt(i){if(!Number.isFinite(i)||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),r=e%60;return t>0?`${t}:${String(n).padStart(2,"0")}:${String(r).padStart(2,"0")}`:`${n}:${String(r).padStart(2,"0")}`}function yt(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a=!!(e.isSeekSlider??i.classList.contains("mj-seek-slider")),o="idle",s=null,l=0,c=0,d=h=>{let m=i.getBoundingClientRect();if(m.width<=0)return t;let g=a?Math.max(0,Math.min(1,(h-m.left)/m.width)):Math.max(0,Math.min(1,(h-(m.left+9))/Math.max(1,m.width-18)));return Math.round(t+g*(n-t))},u=h=>{let m=Math.max(t,Math.min(n,Number(h))),g=n>t?(m-t)/(n-t):0,f=g*100;return i.style.setProperty("--slider-pct",`${f.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(m)),i.setAttribute("data-value",String(m)),m};In(i,{isHorizontallyActive:()=>!r,guardPointerEvents:!1}),i.addEventListener("pointerdown",h=>{if(!(r||h.button>0))if(h.stopPropagation(),s=h.pointerId,l=h.clientX,c=h.clientY,h.pointerType==="mouse"){o="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let m=u(d(h.clientX));e.onInput?.(m)}else o="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==s||o==="idle"||o==="cancelled")return;let m=h.clientX-l,g=h.clientY-c;if(o==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(m)){o="cancelled";return}if(Math.abs(m)>=8&&Math.abs(m)>=Math.abs(g)){o="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(o==="dragging"){h.stopPropagation();let f=u(d(h.clientX));e.onInput?.(f)}});let p=(h,m)=>{if(h.pointerId!==s)return;let g=o;if(o="idle",s=null,i.classList.remove("dragging"),g==="dragging"){if(!m){let f=u(d(h.clientX));e.onCommit?.(f)}e.onDragEnd?.()}else if(g==="pending"&&!m){let f=u(d(h.clientX));e.onInput?.(f),e.onCommit?.(f)}};i.addEventListener("pointerup",h=>p(h,!1)),i.addEventListener("pointercancel",h=>p(h,!0)),i.addEventListener("lostpointercapture",h=>{o==="dragging"&&h.pointerId===s&&p(h,!0)}),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(r)return;let m=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let f=u(m+g);e.onInput?.(f),e.onCommit?.(f)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let f=u(m-g);e.onInput?.(f),e.onCommit?.(f)}})}var Lr={en:{"card.name":"MJ Area card","card.description":"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, climate, and 1-tap light control.","status.lights_on":"{count} on","status.light_on":"1 on","status.lights_off":"All off","status.motion":"Motion","status.open":"Open","status.alert":"Alert","status.playing":"Playing","status.heating":"Heating","status.fan":"Fan active","action.toggle_lights":"Toggle lights","editor.area_id":"Area","editor.navigation_path":"Navigation path","editor.show_light_toggle":"Show light toggle button","editor.show_alerts":"Show active status tags","editor.show_color_glow":"Dynamic light color background","editor.show_brightness_bar":"Show subtle brightness bar","editor.enable_brightness_slide":"Horizontal slide to adjust brightness","editor.enable_hold_action":"Hold to turn off room lights & media"},da:{"card.name":"MJ Omr\xE5dekort","card.description":"Dynamisk omr\xE5dekort i native Tile-stil med lysfarve-/scene-gradient, lysstyrkeskalering, klima og 1-tryk lysstyring.","status.lights_on":"{count} t\xE6ndt","status.light_on":"1 t\xE6ndt","status.lights_off":"Slukket","status.motion":"Bev\xE6gelse","status.open":"\xC5ben","status.alert":"Alarm","status.playing":"Afspiller","status.heating":"Opvarmer","status.fan":"Bl\xE6ser aktiv","action.toggle_lights":"Skift lys","editor.area_id":"Omr\xE5de","editor.navigation_path":"Navigationssti","editor.show_light_toggle":"Vis lysknap","editor.show_alerts":"Vis aktive statusm\xE6rker","editor.show_color_glow":"Dynamisk baggrundsfarve fra lys","editor.show_brightness_bar":"Vis diskret lysstyrkelinje","editor.enable_brightness_slide":"Tr\xE6k vandret for at justere lysstyrke","editor.enable_hold_action":"Hold inde for at slukke lys & medier i rummet"}},oo=[255,193,7],to=[{key:"alert",deviceClasses:["moisture","smoke","gas","carbon_monoxide","tamper","problem"],labelKey:"status.alert",icon:"mdi:alert-circle",tone:"danger",pulse:!0},{key:"open",deviceClasses:["door","window","garage_door","opening"],labelKey:"status.open",icon:"mdi:door-open",tone:"orange",pulse:!1},{key:"motion",deviceClasses:["motion","occupancy","presence"],labelKey:"status.motion",icon:"mdi:motion-sensor",tone:"warning",pulse:!1}];function Pt(i,e="en",t={}){let r=(Lr[e]||Lr.en)[i]??Lr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Nn(i){return Math.max(0,Math.min(255,Math.round(i)))}function io(i){let e=Math.max(1500,Math.min(8e3,Number(i)||2700))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[Nn(t),Nn(n),Nn(r)]}function Ll(i){let e=i?.attributes||{};return Array.isArray(e.rgb_color)&&e.rgb_color.length===3?{rgb:e.rgb_color.map(t=>Nn(t)),hasExplicitColor:!0}:e.color_temp_kelvin?{rgb:io(e.color_temp_kelvin),hasExplicitColor:!0}:e.color_temp?{rgb:io(Math.round(1e6/Number(e.color_temp))),hasExplicitColor:!0}:{rgb:oo,hasExplicitColor:!1}}function Il(i,e){let t=i[0]-e[0],n=i[1]-e[1],r=i[2]-e[2];return Math.sqrt(t*t+n*n+r*r)}function no(i){let e=Math.max(i[0],i[1],i[2]),t=Math.min(i[0],i[1],i[2]);return e===0?0:(e-t)/e}function Pl(i){if(!i.length)return[];let e=i.filter(a=>a.hasExplicitColor),n=[...e.length>0?e:i].sort((a,o)=>{let s=no(a.rgb)*.7+a.brightnessRatio*.3;return no(o.rgb)*.7+o.brightnessRatio*.3-s}),r=[];for(let a of n)if(!r.some(s=>Il(s,a.rgb)<52)&&(r.push(a.rgb),r.length===3))break;return r}function Nl(i){let e=i?.attributes||{};if(e.brightness!==void 0&&e.brightness!==null)return!0;let t=Array.isArray(e.supported_color_modes)?e.supported_color_modes:[];return t.length===0?!1:t.some(n=>n&&n!=="onoff"&&n!=="unknown")}function Ke(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function ro(i,e=""){if(!i||i.state==="unavailable"||i.state==="unknown")return null;let t=Number(i.state);if(Number.isNaN(t))return null;let n=i.attributes?.unit_of_measurement||e,r=n==="%"?Math.round(t):Number(t.toFixed(1));return n==="%"?`${r}%`:`${r} ${n}`.trim()}function ao(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var Ir=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._hassThrottleTimerId=null,this._isDraggingBrightness=!1,this._dragThrottleTimerId=null,this._dragPostSettleTimerId=null,this._suppressNextClick=!1,this._cachedEntitiesRef=null,this._cachedDevicesRef=null,this._cachedExcludedKey="",this._cachedAreaId="",this._cachedAreaEntityIds=[]}connectedCallback(){this._config?.area_id&&this._hass&&this._evaluateAndRender(!1)}disconnectedCallback(){this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),this._dragPostSettleTimerId!==null&&(window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=null),this._isDraggingBrightness=!1}static getConfigForm(){return{schema:[{name:"area_id",required:!0,selector:{area:{}}},{name:"navigation_path",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"show_light_toggle",selector:{boolean:{}}},{name:"show_alerts",selector:{boolean:{}}},{name:"show_color_glow",selector:{boolean:{}}},{name:"show_brightness_bar",selector:{boolean:{}}},{name:"enable_brightness_slide",selector:{boolean:{}}},{name:"enable_hold_action",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Pt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e){let t=Object.keys(e?.areas||{})[0]||"";return{area_id:t,navigation_path:t?`room_${t}`:"",show_light_toggle:!0,show_alerts:!0,show_color_glow:!0,show_brightness_bar:!0}}setConfig(e){if(!e?.area_id&&!e?.area)throw new Error("area_id is required");let t=e.area_id||e.area;this._config={...e||{},area_id:t,navigation_path:e.navigation_path||`room_${t}`,show_light_toggle:e.show_light_toggle!==!1,show_alerts:e.show_alerts!==!1,show_color_glow:e.show_color_glow!==!1,show_brightness_bar:e.show_brightness_bar!==!1,enable_brightness_slide:e.enable_brightness_slide!==!1,enable_hold_action:e.enable_hold_action!==!1,excluded_entities:e.excluded_entities||[]},this._cachedAreaId="",this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){if(this._hass=e,!(!this._config?.area_id||this._isDraggingBrightness||!this.isConnected)){if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{this._hassThrottleTimerId=null,this.isConnected&&!this._isDraggingBrightness&&this._evaluateAndRender(!1)},150))}}_evaluateAndRender(e=!1){let t=this._computeSnapshot();!e&&t.signature===this._lastRenderSignature||(this._lastRenderSignature=t.signature,this._render(t))}_getAreaCandidateEntityIds(e,t){let n=e?.entities||null,r=e?.devices||null,a=this._config.excluded_entities||[],o=a.join(",");if(this._cachedEntitiesRef===n&&this._cachedDevicesRef===r&&this._cachedAreaId===t&&this._cachedExcludedKey===o)return this._cachedAreaEntityIds;let s=new Set(a),l=r||{},c=u=>{let p=null,h=!1,m=u||null,g=0,f=new Set;for(;m&&!f.has(m)&&g<6;){f.add(m);let _=l[m];if(!_)break;_.disabled_by!=null&&(h=!0),!p&&_.area_id&&(p=_.area_id),m=_.parent_device_id||null,g+=1}return{area:p,disabled:h}},d=[];if(n)for(let[u,p]of Object.entries(n)){if(s.has(u)||p?.hidden===!0||p?.hidden_by!=null||p?.disabled_by!=null||p?.entity_category==="diagnostic"||p?.entity_category==="config")continue;let h=p?.device_id?c(p.device_id):{area:null,disabled:!1};if(h.disabled)continue;(p?.area_id||h.area||null)===t&&d.push(u)}return this._cachedEntitiesRef=n,this._cachedDevicesRef=r,this._cachedAreaId=t,this._cachedExcludedKey=o,this._cachedAreaEntityIds=d,d}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:6,min_rows:2}}_computeSnapshot(){let e=this._hass,t=this._config.area_id,n=oe(this._config,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},a=new Set(this._config.excluded_entities||[]),o=[],s=[],l=[],c=[],d=[],u=[],p=0,h=0,m=!1,g=!1,f=!1,_=!1,b=new Set;if(e?.entities&&e?.states){let F=this._getAreaCandidateEntityIds(e,t);for(let G of F){let W=e.states[G];if(!W)continue;let V=G.split(".")[0];if(V==="light"){if(o.push(G),W.state==="on"){let J=W.attributes?.brightness,ae=J!=null?Math.max(.01,Math.min(1,Number(J)/255)):1;p+=ae,Nl(W)&&(s.push(G),h+=ae);let U=Ll(W);u.push({rgb:U.rgb,hasExplicitColor:U.hasExplicitColor,brightnessRatio:ae})}}else if(V==="climate"&&W.attributes?.hvac_action==="heating")f=!0;else if(V==="fan"&&W.state==="on")_=!0;else if(V==="media_player"){let J=W.attributes?.device_class==="tv";J&&d.push(String(W.state||"")),(W.state==="playing"||J&&W.state==="on")&&c.push({entityId:G,isTv:J,title:String(W.attributes?.media_title||W.attributes?.app_name||"").trim(),source:String(W.attributes?.source||"").trim()})}else if(V==="binary_sensor"&&W.state==="on"&&this._config.show_alerts){let J=W.attributes?.device_class;for(let ae of to)ae.deviceClasses.includes(J)&&b.add(ae.key)}}}let v=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,w=new Set(["on","playing","paused","buffering","idle"]),x=d.length>0&&!d.some(F=>w.has(F));for(let F of c)!F.isTv&&x&&(F.title&&v.test(F.title)||F.source&&v.test(F.source))||(m=!0,F.isTv&&(g=!0),l.push(F.entityId));let S=u.length,A=S>0?p/S:0,k=Math.round(A*100),$=s.length>0?Math.max(1,Math.min(100,Math.round(h/s.length*100))):k,E=Pl(u),T=r.temperature_entity_id?ro(e?.states?.[r.temperature_entity_id],"\xB0C"):null,P=r.humidity_entity_id?ro(e?.states?.[r.humidity_entity_id],"%"):null,L=[];if(T&&L.push(T),P&&L.push(P),L.length===0)if(S>0){let F=S===1?Pt("status.light_on",n):Pt("status.lights_on",n,{count:S});L.push(k<100?`${F} \xB7 ${k}%`:F)}else m?L.push(Pt("status.playing",n)):o.length>0&&L.push(Pt("status.lights_off",n));let R=[];if(this._config.show_alerts){for(let F of to)b.has(F.key)&&R.push({key:F.key,icon:F.icon,label:Pt(F.labelKey,n),tone:F.tone,pulse:F.pulse});m&&R.push({key:"playing",icon:g?"mdi:television-play":"mdi:music-note",label:Pt("status.playing",n),tone:"success",pulse:!1}),f&&R.push({key:"heating",icon:"mdi:fire",label:Pt("status.heating",n),tone:"danger",pulse:!1}),_&&R.push({key:"fan",icon:"mdi:fan",label:Pt("status.fan",n),tone:"teal",pulse:!1})}let C=R.slice(0,4),D=C.map(F=>`${F.key}:${F.icon}`).join(","),H=E.map(F=>F.join(",")).join(";"),N=`${n}|${r.name}|${r.icon}|${L.join("\xB7")}|${o.length}|${S}|${s.length}|${k}|${$}|${H}|${f?1:0}|${D}`;return{language:n,areaEntry:r,lightEntityIds:o,activeDimmableLightIds:s,activeMediaEntityIds:l,activeLightsCount:S,isAnyLightOn:S>0,averageBrightnessRatio:A,averageBrightnessPercent:k,dimmableAverageBrightnessPercent:$,sceneColors:E,isHeating:f,tempText:T,humidityText:P,metricText:L.join(" \xB7 "),statusBadges:C,signature:N}}_buildLightingStyles(e){if(!e.isAnyLightOn||!this._config.show_color_glow)return{cardBackground:"",cardBorder:"",iconBackground:"",iconForeground:"",barGradient:"",slideFill:"",slideEdge:""};let t=e.sceneColors.length>0?e.sceneColors:[oo],n=t[0],r=Math.max(.15,Math.min(1,e.averageBrightnessRatio)),a=.06+r*.14,o=.03+r*.07,s=.16+r*.24,l=.14+r*.16,c,d;t.length===1?(c=`linear-gradient(135deg, ${Ke(n,a)} 0%, ${Ke(n,o)} 100%), var(--ha-card-background, var(--card-background-color))`,d=`linear-gradient(90deg, ${Ke(n,.55)}, ${Ke(n,.92)})`):t.length===2?(c=`linear-gradient(125deg, ${Ke(t[0],a)} 0%, ${Ke(t[1],a)} 100%), var(--ha-card-background, var(--card-background-color))`,d=`linear-gradient(90deg, ${Ke(t[0],.85)}, ${Ke(t[1],.85)})`):(c=`linear-gradient(120deg, ${Ke(t[0],a)} 0%, ${Ke(t[1],a*.9)} 50%, ${Ke(t[2],a)} 100%), var(--ha-card-background, var(--card-background-color))`,d=`linear-gradient(90deg, ${Ke(t[0],.85)} 0%, ${Ke(t[1],.85)} 50%, ${Ke(t[2],.85)} 100%)`);let u=Ke(n,s),p=Ke(n,l),h=`rgb(${n[0]}, ${n[1]}, ${n[2]})`,m=`linear-gradient(90deg, ${Ke(n,.18)} 0%, ${Ke(n,.34)} 100%)`,g=Ke(n,.82);return{cardBackground:c,cardBorder:u,iconBackground:p,iconForeground:h,barGradient:d,slideFill:m,slideEdge:g}}_turnOffRoomLightsAndMedia(e){this._hass&&(O("medium"),e.isAnyLightOn&&e.lightEntityIds.length>0&&this._hass.callService("light","turn_off",{entity_id:e.lightEntityIds}),e.activeMediaEntityIds.length>0&&this._hass.callService("media_player","media_pause",{entity_id:e.activeMediaEntityIds}))}_toggleAreaLights(e,t){if(e.stopPropagation(),!this._hass||t.lightEntityIds.length===0)return;O("light");let n=t.isAnyLightOn?"turn_off":"turn_on";this._hass.callService("light",n,{entity_id:t.lightEntityIds})}_render(e=null){if(!this.shadowRoot||!this._config?.area_id)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let t=e||this._computeSnapshot(),{areaEntry:n,isAnyLightOn:r,activeLightsCount:a,lightEntityIds:o,activeDimmableLightIds:s,averageBrightnessPercent:l,dimmableAverageBrightnessPercent:c,isHeating:d,metricText:u,statusBadges:p,language:h}=t,m=this._buildLightingStyles(t),g=this._config.show_light_toggle&&o.length>0,f=this._config.enable_brightness_slide!==!1&&s.length>0,_=r&&this._config.show_brightness_bar&&l>0,b=a>1?`<span class="light-count-dot">${a}</span>`:"",v=g?`
        <button
          type="button"
          class="action-circle ${r?"on":""}"
          aria-label="${y(Pt("action.toggle_lights",h))}"
          aria-pressed="${r?"true":"false"}"
        >
          <ha-icon icon="${r?"mdi:lightbulb":"mdi:lightbulb-outline"}"></ha-icon>
          ${b}
        </button>
      `:"",w=p.length>0?`
          <div class="status-cluster">
            ${p.map(T=>`
                  <span
                    class="status-dot tone-${T.tone} ${T.pulse?"is-pulse":""}"
                    title="${y(T.label)}"
                    aria-label="${y(T.label)}"
                  >
                    <ha-icon icon="${y(T.icon)}"></ha-icon>
                  </span>
                `).join("")}
          </div>
        `:"",x=r&&m.cardBackground?`background: ${m.cardBackground}; border-color: ${m.cardBorder};`:"",S=r&&m.iconBackground?`background: ${m.iconBackground}; color: ${m.iconForeground};`:"",A=f?`
        <div
          class="slide-fill"
          id="brightness-slide-fill"
          aria-hidden="true"
          style="width: ${c}%; background: ${m.slideFill||"rgba(255, 193, 7, 0.24)"}; box-shadow: inset -2px 0 0 ${m.slideEdge||"rgba(255, 193, 7, 0.85)"};"
        ></div>
        <div
          class="slide-pill"
          id="brightness-slide-pill"
          aria-hidden="true"
          style="${S}"
        >${c}%</div>
      `:"",k=_?`
        <div class="brightness-track" aria-hidden="true">
          <div class="brightness-fill" id="brightness-bar-fill" style="width: ${l}%; background: ${m.barGradient||"var(--state-light-active-color, #ffc107)"};"></div>
        </div>
      `:"";this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          height: 100%;
          container-type: inline-size;
        }
        ha-card {
          position: relative;
          overflow: hidden;
          height: 100%;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 12px;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          transition: background 220ms ease, border-color 220ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ha-card:hover,
        ha-card:focus-visible {
          filter: brightness(1.04);
          outline: none;
        }
        .slide-fill {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 0%;
          opacity: 0;
          pointer-events: none;
          z-index: 0;
          transition: opacity 140ms ease;
        }
        .slide-pill {
          position: absolute;
          top: 12px;
          right: 12px;
          height: 36px;
          padding: 0 12px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.25)));
          -webkit-backdrop-filter: blur(8px);
          backdrop-filter: blur(8px);
          pointer-events: none;
          opacity: 0;
          transform: scale(0.92);
          z-index: 3;
          transition: opacity 130ms ease, transform 130ms ease;
        }
        ha-card.is-sliding .slide-fill {
          opacity: 1;
        }
        ha-card.is-sliding .slide-pill {
          opacity: 1;
          transform: scale(1);
        }
        ha-card.is-sliding .top-right {
          opacity: 0;
        }
        ha-card.is-sliding .brightness-track {
          height: 5px;
        }
        ha-card.is-sliding .brightness-fill {
          transition: none;
        }
        .top-row {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          min-width: 0;
        }
        .top-right {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 6px;
          min-width: 0;
          transition: opacity 120ms ease;
        }
        .status-cluster {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          flex-wrap: nowrap;
        }
        .status-dot {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 14px;
        }
        .status-dot.is-pulse {
          animation: mj-badge-pulse 1.8s ease-in-out infinite;
        }
        @keyframes mj-badge-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.08); opacity: 0.78; }
        }
        .room-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09);
          color: var(--secondary-text-color);
          --mdc-icon-size: 20px;
          transition: background-color 200ms ease, color 200ms ease;
        }
        .action-circle {
          position: relative;
          appearance: none;
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09);
          color: var(--secondary-text-color);
          --mdc-icon-size: 18px;
          transition: background-color 180ms ease, color 180ms ease, transform 100ms ease;
        }
        .light-count-dot {
          position: absolute;
          top: -3px;
          right: -3px;
          min-width: 16px;
          height: 16px;
          padding: 0 4px;
          box-sizing: border-box;
          border-radius: 999px;
          background: var(--primary-text-color);
          color: var(--card-background-color);
          font-size: 10px;
          font-weight: 700;
          line-height: 16px;
          text-align: center;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
        }
        .action-circle:active {
          transform: scale(0.92);
        }
        .bottom-block {
          position: relative;
          z-index: 1;
          margin-top: 10px;
          min-width: 0;
        }
        .room-name {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.3;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .meta-line {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 2px;
          min-height: 18px;
          min-width: 0;
        }
        .metrics {
          font-size: 12px;
          font-weight: 400;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .metrics.heating {
          color: color-mix(in srgb, var(--secondary-text-color) 65%, var(--error-color, #f44336) 35%);
        }
        .tone-warning {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          color: var(--warning-color, #ff9800);
        }
        .tone-orange {
          background: rgba(255, 112, 67, 0.2);
          color: #ff7043;
        }
        .tone-danger {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.18);
          color: var(--error-color, #f44336);
        }
        .tone-success {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
        }
        .tone-teal {
          background: rgba(38, 166, 154, 0.2);
          color: #26a69a;
        }
        .brightness-track {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 3px;
          z-index: 2;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          transition: height 140ms ease;
        }
        .brightness-fill {
          height: 100%;
          border-radius: 0 2px 2px 0;
          transition: width 240ms ease, background 240ms ease;
        }
        @container (max-width: 170px) {
          ha-card {
            padding: 10px;
          }
          .slide-pill {
            top: 10px;
            right: 10px;
          }
          .room-name {
            font-size: 13px;
          }
          .status-dot {
            width: 20px;
            height: 20px;
            --mdc-icon-size: 12px;
          }
        }
      </style>
      <ha-card
        style="${x}"
        tabindex="0"
        role="button"
        aria-label="${y(n.name)}"
      >
        ${A}
        <div class="top-row">
          <div class="room-icon" style="${S}">
            <ha-icon icon="${y(n.icon||"mdi:home-outline")}"></ha-icon>
          </div>
          <div class="top-right">
            ${w}
            ${v}
          </div>
        </div>
        <div class="bottom-block">
          <div class="room-name">${y(n.name)}</div>
          <div class="meta-line">
            ${u?`<span class="metrics ${d?"heating":""}">${y(u)}</span>`:""}
          </div>
        </div>
        ${k}
      </ha-card>
    `;let $=this.shadowRoot.querySelector("ha-card");if($){let T=!1,P=0,L=0,R=null,C="idle",D=c,H=c,N=null,F=this.shadowRoot.getElementById("brightness-slide-fill"),G=this.shadowRoot.getElementById("brightness-slide-pill"),W=this.shadowRoot.getElementById("brightness-bar-fill"),V=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)},J=j=>{if(!this._hass||s.length===0)return;let Z=Math.max(1,Math.min(100,Math.round(j)));Z!==N&&(N=Z,this._hass.callService("light","turn_on",{entity_id:s,brightness_pct:Z}))},ae=j=>{let Z=Math.max(1,Math.min(100,Math.round(j)));H=Z,F&&(F.style.width=`${Z}%`),W&&(W.style.width=`${Z}%`),G&&(G.textContent=`${Z}%`)},U=(j,Z)=>{if(V(),R!==null&&j.pointerId!==R)return;let de=C;C="idle",R=null,de==="sliding"&&($.classList.remove("is-sliding"),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),Z||(J(H),O("light")),this._dragPostSettleTimerId!==null&&window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=window.setTimeout(()=>{if(this._dragPostSettleTimerId=null,this._isDraggingBrightness=!1,this.isConnected&&this._hass){let ve=this._computeSnapshot().signature;ve!==this._lastRenderSignature&&(this._lastRenderSignature=ve,this._render())}},320),window.setTimeout(()=>{this._suppressNextClick=!1},60))};$.addEventListener("pointerdown",j=>{j.button>0||j.target?.closest?.(".action-circle")||(T=!1,this._suppressNextClick=!1,P=j.clientX,L=j.clientY,R=j.pointerId,D=c,H=D,N=null,C=f?"pending":"idle",V(),this._config.enable_hold_action!==!1&&(this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,C!=="sliding"&&(C="cancelled",T=!0,this._turnOffRoomLightsAndMedia(t))},520)))}),$.addEventListener("pointermove",j=>{if(R===null||j.pointerId!==R)return;let Z=j.clientX-P,de=j.clientY-L;if((Math.abs(Z)>10||Math.abs(de)>10)&&V(),C==="pending"){if(Math.abs(de)>=10&&Math.abs(de)>=Math.abs(Z)){C="cancelled";return}if(Math.abs(Z)>=10&&Math.abs(Z)>Math.abs(de)*1.2){C="sliding",this._isDraggingBrightness=!0,this._suppressNextClick=!0,$.classList.add("is-sliding"),O("selection");try{$.setPointerCapture(j.pointerId)}catch{}}else return}if(C==="sliding"){j.stopPropagation();let ve=Math.max(120,$.getBoundingClientRect().width),ye=Z-Math.sign(Z)*10,we=Math.round(ye/(ve*.85)*100),xe=Math.max(1,Math.min(100,D+we));ae(xe),this._dragThrottleTimerId===null&&(this._dragThrottleTimerId=window.setTimeout(()=>{this._dragThrottleTimerId=null,this._isDraggingBrightness&&J(H)},140))}}),$.addEventListener("pointerup",j=>U(j,!1)),$.addEventListener("pointercancel",j=>U(j,!0)),$.addEventListener("contextmenu",j=>{(T||C==="sliding")&&j.preventDefault()}),$.addEventListener("click",()=>{if(T||this._suppressNextClick){T=!1,this._suppressNextClick=!1;return}O("selection"),ao(this._config.navigation_path)}),$.addEventListener("keydown",j=>{j.target?.closest?.(".action-circle")||(j.key==="Enter"||j.key===" ")&&(j.preventDefault(),O("selection"),ao(this._config.navigation_path))})}let E=this.shadowRoot.querySelector(".action-circle");E?.addEventListener("click",T=>this._toggleAreaLights(T,t)),E&&r&&S&&E.setAttribute("style",S)}};customElements.get("mj-area-card")||customElements.define("mj-area-card",Ir);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-area-card")||window.customCards.push({type:"mj-area-card",name:"MJ Area card",description:"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, heating indicator, and 1-tap light control.",preview:!0});var Rl="mj_scene_palette_v1:",Dl="mj_home_scroll:",Nr="mj_devices_card:",Rr=":filter",Ol="mj_energy_price_card_prefs:";var so=!1;function Hl(i,e=""){try{let t=window.localStorage?.getItem(i);return t??e}catch{return e}}function ii(i,e,t=""){let n=Hl(i,t);return e instanceof Set?e.has(n)?n:t:Array.isArray(e)?e.includes(n)?n:t:n}function Ri(i,e){try{window.localStorage?.setItem(i,String(e))}catch{}}function lo(i){try{window.localStorage?.removeItem(i)}catch{}}function Rn(i,e=null){try{let t=window.localStorage?.getItem(i);if(!t)return e;let n=JSON.parse(t);return n??e}catch{return e}}function Dn(i,e){try{window.localStorage?.setItem(i,JSON.stringify(e))}catch{}}function Pr(i,e,t,n){if(!i||typeof i.length!="number")return;let r=[];for(let o=0;o<i.length;o+=1){let s=i.key(o);s&&s.startsWith(e)&&(!t||s.endsWith(t))&&r.push(s)}if(r.length<=n)return;let a=r.length-n;for(let o=0;o<a;o+=1)i.removeItem(r[o])}function co(i){let e=i?.areas;if(!(!e||typeof e!="object"))try{let t=window.localStorage;if(!t)return;let n=[];for(let r=0;r<t.length;r+=1){let a=t.key(r);if(!a||!a.startsWith(Nr)||!a.endsWith(Rr))continue;let o=a.slice(Nr.length,a.length-Rr.length);o!=="all_areas"&&!e[o]&&n.push(a)}for(let r of n)t.removeItem(r)}catch{}}function uo(){if(!so){so=!0;try{let i=window.localStorage;if(i){let e=[];for(let t=0;t<i.length;t+=1){let n=i.key(t);n&&n.startsWith(Rl)&&e.push(n)}for(let t of e)i.removeItem(t);Pr(i,Nr,Rr,40),Pr(i,Ol,"",16)}}catch{}try{Pr(window.sessionStorage,Dl,"",24)}catch{}}}var jl=new Set(["by_area","recent","enabled","disabled"]),Dr={en:{"card.name":"MJ Automations card","card.description":"Filterable automations directory with area grouping, active running count, and last-run times.","filter.recent":"Recent","filter.by_area":"By area","filter.running":"Running","filter.disabled":"Off","group.house_and_system":"House & system","group.other_areas":"Other areas","status.running":"Running","status.running_multi":"{count} running","time.just_now":"Just now","time.minutes_ago":"{count}m ago","time.hours_ago":"{count}h ago","time.days_ago":"{count}d ago","time.never":"Never triggered","state.off":"Off","toast.turned_on":"Enabled: {name}","toast.turned_off":"Disabled: {name}","empty.none":"No automations match this filter","empty.none_running":"No automations are currently running","search.placeholder":"Search automations...","search.toggle":"Search automations","search.clear":"Clear search","editor.show_filters":"Show filters"},da:{"card.name":"MJ Automatiseringskort","card.description":"Filtrerbar automatiseringsoversigt med rumopdeling, aktivt k\xF8rende t\xE6ller og seneste k\xF8rsel.","filter.recent":"Seneste","filter.by_area":"Efter rum","filter.running":"K\xF8rer","filter.disabled":"Sl\xE5et fra","group.house_and_system":"Hus & system","group.other_areas":"\xD8vrige omr\xE5der","status.running":"K\xF8rer","status.running_multi":"{count} k\xF8rer","time.just_now":"Lige nu","time.minutes_ago":"{count} min. siden","time.hours_ago":"{count} t. siden","time.days_ago":"{count} d. siden","time.never":"Aldrig k\xF8rt","state.off":"Sl\xE5et fra","toast.turned_on":"Sl\xE5et til: {name}","toast.turned_off":"Sl\xE5et fra: {name}","empty.none":"Ingen automatiseringer matcher dette filter","empty.none_running":"Ingen automatiseringer k\xF8rer aktivt lige nu","search.placeholder":"S\xF8g i automatiseringer...","search.toggle":"S\xF8g i automatiseringer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis filtre"}},ho="mj_automations_filter_v3";function Fe(i,e="en",t={}){let r=(Dr[e]||Dr.en)[i]??Dr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Fl(i,e){if(!i)return Fe("time.never",e);let t=new Date(i),n=t.getTime();if(Number.isNaN(n))return Fe("time.never",e);let r=String(t.getHours()).padStart(2,"0"),a=String(t.getMinutes()).padStart(2,"0"),o=`${r}:${a}`,s=Math.max(0,Math.floor((Date.now()-n)/1e3));if(s<60)return`${o} \xB7 ${Fe("time.just_now",e)}`;let l=Math.floor(s/60);if(l<60)return`${o} \xB7 ${Fe("time.minutes_ago",e,{count:l})}`;let c=Math.floor(l/60);if(c<24)return`${o} \xB7 ${Fe("time.hours_ago",e,{count:c})}`;let d=String(t.getDate()).padStart(2,"0"),u=String(t.getMonth()+1).padStart(2,"0"),p=Math.floor(c/24);return`${d}.${u} ${o} \xB7 ${Fe("time.days_ago",e,{count:p})}`}var Or=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter=ii(ho,jl,"by_area"),this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._clockTimer=null,this._stripOverflowCleanup=null}connectedCallback(){this._clockTimer===null&&(this._clockTimer=window.setInterval(()=>{this._hass&&this.isConnected&&!document.hidden&&this._renderResultsOnly()},3e4))}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clockTimer!==null&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}_writeStorage(e,t){Ri(e,t)}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Fe(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0}}setConfig(e){this._config={show_filters:!0,excluded_entities:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectAutomations(){let e=this._hass;if(!e?.states)return[];let t=new Set(this._config.excluded_entities||[]),n=new Map;Object.values(e.areas||{}).forEach((o,s)=>{o?.area_id&&n.set(o.area_id,s)});let r=new Map;Object.values(e.floors||{}).forEach((o,s)=>{o?.floor_id&&r.set(o.floor_id,s)});let a=[];for(let[o,s]of Object.entries(e.states)){if(!o.startsWith("automation.")||t.has(o))continue;let l=e.entities?.[o];if(l&&(l.hidden===!0||l.hidden_by!=null||l.disabled_by!=null))continue;let c=l?.area_id||null,d=c?e.areas?.[c]:null,u=d?.name||"",p=d?.floor_id&&r.has(d.floor_id)?r.get(d.floor_id):999,h=c&&n.has(c)?n.get(c):999,m=s.attributes?.friendly_name||o,g=m;if(u&&m.toLowerCase().startsWith(u.toLowerCase())){let w=m.slice(u.length).replace(/^[\s\-–:]+/,"").trim();w&&(g=w.charAt(0).toUpperCase()+w.slice(1))}let f=s.state==="on",_=Math.max(0,Number(s.attributes?.current||0)),b=s.attributes?.last_triggered||null,v=b&&new Date(b).getTime()||0;a.push({entityId:o,name:m,shortName:g,areaId:c,areaName:u,floorRank:p,areaRank:h,icon:s.attributes?.icon||"mdi:robot-outline",isOn:f,runningCount:_,lastTriggeredRaw:b,lastTriggeredMs:v})}return a}_computeSignature(){let e=oe(this._config,this._hass),n=this._collectAutomations().map(r=>`${r.entityId}:${r.isOn?1:0}:${r.runningCount}:${r.lastTriggeredMs}`).sort().join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=n?e.filter(l=>l.name.toLowerCase().includes(n)||l.areaName.toLowerCase().includes(n)):e,a=r.filter(l=>l.runningCount>0),o=(l,c)=>{let d=c?l.shortName:l.name,u=Fl(l.lastTriggeredRaw,t),p=[];!c&&l.areaName&&p.push(l.areaName),l.isOn||p.push(Fe("state.off",t)),p.push(u);let h=l.runningCount>0?`<span class="running-badge">${y(l.runningCount>1?Fe("status.running_multi",t,{count:l.runningCount}):Fe("status.running",t))}</span>`:"";return`
        <div class="auto-row ${l.isOn?"is-on":"is-off"} ${l.runningCount>0?"is-running":""}" data-entity-id="${y(l.entityId)}">
          <span class="auto-icon">
            <ha-icon icon="${y(l.runningCount>0?"mdi:play-circle-outline":l.icon)}"></ha-icon>
          </span>
          <div class="auto-info">
            <div class="auto-title-line">
              <span class="auto-name">${y(d)}</span>
              ${h}
            </div>
            <span class="auto-meta">${y(p.join(" \xB7 "))}</span>
          </div>
          <button
            type="button"
            class="toggle-pill ${l.isOn?"on":"off"}"
            data-toggle-id="${y(l.entityId)}"
            aria-pressed="${l.isOn?"true":"false"}"
            aria-label="${y(l.name)}"
          >
            <span class="toggle-knob"></span>
          </button>
        </div>
      `};if(this._activeFilter==="by_area"){if(r.length===0)return`<div class="empty-state">${y(Fe("empty.none",t))}</div>`;let l=[...r].sort((u,p)=>u.floorRank-p.floorRank||u.areaRank-p.areaRank||p.runningCount-u.runningCount||u.shortName.localeCompare(p.shortName)),c=new Map,d=!1;for(let u of l){let p=u.areaId?this._hass?.areas?.[u.areaId]:null,h=p?.floor_id?this._hass?.floors?.[p.floor_id]:null;h&&(d=!0);let m=h?.floor_id||(u.areaId?"__other_floor__":"__house_floor__");c.has(m)||c.set(m,{floorId:h?.floor_id||null,isHouseBucket:!u.areaId,floorTitle:h?h.name:u.areaId?Fe("group.other_areas",t):Fe("group.house_and_system",t),floorIcon:h?ei(h):u.areaId?"mdi:home-group":"mdi:robot-outline",areas:new Map});let g=c.get(m),f=u.areaId||"__house__";if(!g.areas.has(f)){let _=p?.icon||"mdi:home-outline";g.areas.set(f,{title:u.areaName||Fe("group.house_and_system",t),icon:u.areaId?_:"mdi:home-group",isHouse:!u.areaId,items:[]})}g.areas.get(f).items.push(u)}return Array.from(c.values()).map(u=>{let p=d?`<div class="floor-heading"><ha-icon icon="${y(u.floorIcon)}"></ha-icon><span>${y(u.floorTitle)}</span></div>`:"",h=Array.from(u.areas.values()).map(m=>`
                <div class="area-group">
                  ${!(d&&u.isHouseBucket&&m.isHouse)?`<div class="group-heading"><ha-icon icon="${y(m.icon)}"></ha-icon><span>${y(m.title)}</span></div>`:""}
                  <div class="auto-grid">
                    ${m.items.map(f=>o(f,!0)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${p}${h}</div>`}).join("")}let s=r;if(this._activeFilter==="running"?s=a.sort((l,c)=>c.runningCount-l.runningCount||c.lastTriggeredMs-l.lastTriggeredMs):this._activeFilter==="disabled"?s=r.filter(l=>!l.isOn).sort((l,c)=>l.name.localeCompare(c.name)):s=[...r].sort((l,c)=>c.runningCount-l.runningCount||c.lastTriggeredMs-l.lastTriggeredMs||l.name.localeCompare(c.name)),s.length===0){let l=this._activeFilter==="running"?"empty.none_running":"empty.none";return`<div class="empty-state">${y(Fe(l,t))}</div>`}return`<div class="auto-grid">${s.map(l=>o(l,!1)).join("")}</div>`}_bindResultEvents(e){this.shadowRoot&&(this.shadowRoot.querySelectorAll(".toggle-pill").forEach(t=>{t.addEventListener("click",n=>{if(n.stopPropagation(),!this._hass)return;let r=t.getAttribute("data-toggle-id"),a=this._hass.states?.[r];if(!r||!a)return;let o=a.state==="on",s=a.attributes?.friendly_name||r;O("light"),this._hass.callService("automation",o?"turn_off":"turn_on",{entity_id:r}),this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Fe(o?"toast.turned_off":"toast.turned_on",e,{name:s}),duration:3e3},bubbles:!0,composed:!0}))})}),this.shadowRoot.querySelectorAll(".auto-row").forEach(t=>{t.addEventListener("click",()=>{let n=t.getAttribute("data-entity-id");n&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:n},bubbles:!0,composed:!0}))})}))}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=oe(this._config,this._hass),n=this._collectAutomations();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents(t)}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=oe(this._config,this._hass),s=this._collectAutomations(),l=s.reduce((f,_)=>f+_.runningCount,0),c=s.filter(f=>!f.isOn).length,d=this._buildResultsHtml(s,o),u=[{key:"by_area",label:Fe("filter.by_area",o),count:s.length,tone:""},{key:"recent",label:Fe("filter.recent",o),count:s.length,tone:""},{key:"running",label:Fe("filter.running",o),count:l,tone:l>0?"running-active":""},{key:"disabled",label:Fe("filter.disabled",o),count:c,tone:""}];this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          container-type: inline-size;
        }
        .wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .toolbar-row {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .filter-strip {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          flex: 1;
          min-width: 0;
          padding-bottom: 2px;
        }
        .filter-strip::-webkit-scrollbar {
          display: none;
        }
        .filter-strip.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .filter-strip.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .filter-strip.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        .search-toggle {
          appearance: none;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .search-toggle.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
        .search-toggle ha-icon {
          --mdc-icon-size: 18px;
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 38px;
          padding: 0 12px;
          border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.25)));
          background: var(--ha-card-background, var(--card-background-color));
        }
        .search-bar ha-icon {
          --mdc-icon-size: 18px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .search-input {
          flex: 1;
          min-width: 0;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 14px;
          outline: none;
        }
        .search-clear {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          padding: 2px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .results-container {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .filter-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          border-radius: 999px;
          height: 34px;
          padding: 0 13px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          -webkit-tap-highlight-color: transparent;
        }
        .filter-chip.running-active {
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.45);
          color: var(--success-color, #4caf50);
        }
        .filter-chip.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
        .filter-chip.active.running-active {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.5);
          color: var(--success-color, #4caf50);
        }
        .chip-count {
          font-size: 11px;
          opacity: 0.8;
        }
        .floor-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .floor-section + .floor-section {
          margin-top: 8px;
        }
        .floor-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: 0.1px;
          color: var(--primary-text-color);
          padding: 4px 2px 0;
          --mdc-icon-size: 20px;
        }
        .floor-heading ha-icon {
          flex-shrink: 0;
          color: var(--primary-text-color);
        }
        .area-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .group-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: 0.1px;
          color: var(--secondary-text-color);
          padding: 4px 2px 2px;
          --mdc-icon-size: 18px;
        }
        .group-heading ha-icon {
          flex-shrink: 0;
          color: var(--secondary-text-color);
        }
        .auto-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 8px;
        }
        @container (min-width: 640px) {
          .auto-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @container (min-width: 1040px) {
          .auto-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        .auto-row {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 58px;
          padding: 10px 14px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          cursor: pointer;
          min-width: 0;
          transition: filter 120ms ease, border-color 160ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .auto-row:hover {
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 94%, var(--primary-text-color) 6%);
        }
        .auto-row.is-off {
          opacity: 0.72;
        }
        .auto-row.is-running {
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.45);
        }
        .auto-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
        }
        .auto-row.is-running .auto-icon {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
        }
        .auto-row.is-off .auto-icon {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .auto-icon ha-icon {
          --mdc-icon-size: 20px;
        }
        .auto-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
          gap: 2px;
        }
        .auto-title-line {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .auto-name {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .running-badge {
          font-size: 10px;
          font-weight: 600;
          padding: 1px 6px;
          border-radius: 999px;
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
          flex-shrink: 0;
        }
        .auto-meta {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .toggle-pill {
          appearance: none;
          border: none;
          width: 40px;
          height: 24px;
          border-radius: 999px;
          padding: 3px;
          box-sizing: border-box;
          display: inline-flex;
          align-items: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: background-color 160ms ease;
        }
        .toggle-pill.on {
          background: var(--primary-color, #03a9f4);
          justify-content: flex-end;
        }
        .toggle-pill.off {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.28);
          justify-content: flex-start;
        }
        .toggle-knob {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
        }
        .empty-state {
          font-size: 14px;
          color: var(--secondary-text-color);
          padding: 20px 8px;
          text-align: center;
        }
      </style>
      <div class="wrapper">
        ${this._config.show_filters!==!1?`
              <div class="toolbar-row">
                <div class="filter-strip">
                  ${u.map(f=>`
                        <button type="button" class="filter-chip ${f.tone} ${this._activeFilter===f.key?"active":""}" data-filter="${f.key}">
                          <span>${y(f.label)}</span>
                          <span class="chip-count">${f.count}</span>
                        </button>
                      `).join("")}
                </div>
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                  id="toggle-search"
                  aria-label="${y(Fe("search.toggle",o))}"
                >
                  <ha-icon icon="mdi:magnify"></ha-icon>
                </button>
              </div>
              ${this._searchOpen?`
                    <div class="search-bar">
                      <ha-icon icon="mdi:magnify"></ha-icon>
                      <input
                        type="search"
                        class="search-input"
                        id="search-input"
                        value="${y(this._searchQuery)}"
                        placeholder="${y(Fe("search.placeholder",o))}"
                      />
                      <button type="button" class="search-clear" id="clear-search" aria-label="${y(Fe("search.clear",o))}">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `:""}
            `:""}
        <div class="results-container">${d}</div>
      </div>
    `,this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let p=this.shadowRoot.querySelector(".filter-strip");p&&(e>0&&(p.scrollLeft=e),this._stripOverflowCleanup=ut(p),e>0&&window.requestAnimationFrame(()=>{p.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(f=>{f.addEventListener("click",()=>{let _=f.getAttribute("data-filter")||"recent";this._activeFilter=_,this._writeStorage(ho,_),this._lastRenderSignature="",this._render()})});let h=this.shadowRoot.getElementById("toggle-search");h&&h.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let m=this.shadowRoot.getElementById("search-input");if(m){if(n&&(m.focus(),r!==null&&a!==null))try{m.setSelectionRange(r,a)}catch{}m.addEventListener("input",()=>{this._searchQuery=m.value||"",this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}),m.addEventListener("keydown",f=>{f.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let g=this.shadowRoot.getElementById("clear-search");g&&g.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let f=this.shadowRoot.getElementById("search-input");f&&(f.value="",f.focus()),this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents(o)}};customElements.get("mj-automations-card")||customElements.define("mj-automations-card",Or);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-automations-card")||window.customCards.push({type:"mj-automations-card",name:"MJ Automations card",description:"Native filterable automations directory with area grouping, active running counter, and last-run times.",preview:!0});var po="mj_batteries_card_filter",mo="mj_batteries_card_sort",Bl=new Set(["all","low","medium","good"]),ql=new Set(["lowest","area"]),Hr={en:{"card.name":"MJ Batteries card","card.description":"Visual battery monitor with health filters, level bars, and lowest-first sorting.","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter bar","filter.all":"All","filter.low":"Low","filter.medium":"Medium","filter.healthy":"Healthy","sort.lowest":"Lowest first","sort.area":"By area","search.toggle":"Search batteries","search.placeholder":"Filter by device or area...","search.clear":"Clear search","state.low":"Low","state.ok":"OK","group.other_areas":"House & system","empty.no_batteries":"No matching batteries found."},da:{"card.name":"MJ Batterikort","card.description":"Visuel batterioversigt med statusfiltre, niveau-bj\xE6lker og laveste-f\xF8rst sortering.","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterlinje","filter.all":"Alle","filter.low":"Lavt","filter.medium":"Mellem","filter.healthy":"OK","sort.lowest":"Laveste f\xF8rst","sort.area":"Efter rum","search.toggle":"S\xF8g i batterier","search.placeholder":"Filtrer efter enhed eller rum...","search.clear":"Ryd s\xF8gning","state.low":"Lavt","state.ok":"OK","group.other_areas":"Hus & system","empty.no_batteries":"Ingen matchende batterier fundet."}};function Nt(i,e="en"){return(Hr[e]||Hr.en)[i]??Hr.en[i]??i}function zl(i,e){let t=String(i||"").trim();if(!t)return"";if(e){let r=e.trim().toLowerCase();if(t.toLowerCase().startsWith(r)&&t.length>r.length){let o=t.slice(r.length).replace(/^[\s\-–—·:]+/,"").trim();o&&(t=o.charAt(0).toUpperCase()+o.slice(1))}}return t.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||t}function Vl(i,e){return e?"mdi:battery-alert":i===null?"mdi:battery-check":i<=10?"mdi:battery-alert":i<=20?"mdi:battery-20":i<=30?"mdi:battery-30":i<=40?"mdi:battery-40":i<=50?"mdi:battery-50":i<=60?"mdi:battery-60":i<=70?"mdi:battery-70":i<=80?"mdi:battery-80":i<=90?"mdi:battery-90":"mdi:battery"}var jr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._activeFilter=ii(po,Bl,"all"),this._sortMode=ii(mo,ql,"lowest"),this._searchOpen=!1,this._searchQuery="",this._lastSignature="",this._shellMounted=!1,this._stripOverflowCleanup=null}connectedCallback(){if(this._shellMounted&&!this._stripOverflowCleanup){let e=this.shadowRoot?.getElementById("batt-filter-strip");e&&(this._stripOverflowCleanup=ut(e))}this._hass&&this._render()}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null)}_writeStorage(e,t){Ri(e,t)}static getConfigForm(){return{schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Nt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{low_battery_threshold:20,show_filters:!0}}setConfig(e){this._config={low_battery_threshold:20,show_filters:!0,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastSignature){this._render();return}this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&this._hass&&this._render()},350))}}_collectBatteries(){let e=this._hass;if(!e?.states)return[];let t=Number(this._config.low_battery_threshold??20),n=new Set(this._config.excluded_entities||[]),r=new Set(this._config.excluded_areas||[]),a=new Set(this._config.excluded_labels||[]),o=e.entities||{},s=e.devices||{},l=e.areas||{},c=e.floors||{},d=new Map(Object.values(c).map((h,m)=>[h.floor_id,m])),u=new Map(Object.values(l).map((h,m)=>[h.area_id,m])),p=[];for(let[h,m]of Object.entries(e.states)){let g=h.startsWith("sensor."),f=h.startsWith("binary_sensor.");if(!g&&!f||m?.attributes?.device_class!=="battery"||n.has(h)||!m||m.state==="unknown"||m.state==="unavailable")continue;let _=o[h];if(_&&(_.hidden===!0||_.hidden_by!=null||_.disabled_by!=null))continue;let b=[],v=_?.device_id||null,w=new Set;for(;v&&!w.has(v)&&b.length<6;){w.add(v);let V=s[v];if(!V)break;b.push(V),v=V.parent_device_id||null}let x=b[0]||null,S=b[b.length-1]||x;if(b.some(V=>V.disabled_by!=null))continue;let A=[...Array.isArray(_?.labels)?_.labels:[],...b.flatMap(V=>Array.isArray(V.labels)?V.labels:[])];if(A.some(V=>a.has(V))||A.some(V=>String(V).toLowerCase().includes("vehicle")))continue;let k=b.find(V=>V.area_id)?.area_id||"",$=_?.area_id||k;if($&&r.has($))continue;let E=$?l[$]:null,T=E?.name||"",P=E?.floor_id&&d.has(E.floor_id)?d.get(E.floor_id):999,L=$&&u.has($)?u.get($):999,R=S?.name_by_user||S?.name||x?.name_by_user||x?.name||"",C=m.attributes?.friendly_name||h,D=zl(R||C,T),H=null,N=!1,F="healthy",G=100,W=100;if(g){let V=Number(m.state);if(Number.isNaN(V))continue;H=Math.max(0,Math.min(100,Math.round(V))),G=H,W=H,H<=t?F="low":H<=Math.max(t+20,40)?F="medium":F="healthy"}else N=m.state==="on",F=N?"low":"healthy",G=N?0:101,W=N?10:100;p.push({entityId:h,name:D,friendlyName:C,areaId:$,areaName:T,floorRank:P,areaRank:L,numericLevel:H,isBinaryLow:N,bucket:F,sortValue:G,barPercent:W,icon:Vl(H,N)})}return p}_renderBatteryCardHtml(e,t){let n=e.numericLevel!==null?`${e.numericLevel}%`:Nt(e.isBinaryLow?"state.low":"state.ok",t);return`
      <button type="button" class="batt-card bucket-${e.bucket}" data-entity-id="${y(e.entityId)}">
        <div class="batt-top">
          <span class="batt-icon">
            <ha-icon icon="${y(e.icon)}"></ha-icon>
          </span>
          <div class="batt-meta">
            <span class="batt-name">${y(e.name)}</span>
            ${e.areaName?`<span class="batt-area">${y(e.areaName)}</span>`:""}
          </div>
          <span class="batt-pct">${y(n)}</span>
        </div>
        <div class="batt-bar">
          <div class="batt-bar-fill" style="width:${e.barPercent}%;"></div>
        </div>
      </button>
    `}_syncStripOverflowFade(){let e=this.shadowRoot?.querySelector(".filter-strip");if(!e)return;let t=e.scrollLeft>4,n=e.scrollLeft+e.clientWidth<e.scrollWidth-4;e.classList.toggle("has-more-left",t),e.classList.toggle("has-more-right",n)}_ensureShell(){if(this._shellMounted||!this.shadowRoot)return;this._shellMounted=!0;let e=["all","low","medium","healthy"];this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          container-type: inline-size;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        .wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .toolbar[hidden],
        .search-bar[hidden] {
          display: none;
        }
        .filter-strip {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          flex: 1;
          min-width: 0;
          padding-bottom: 2px;
        }
        .filter-strip::-webkit-scrollbar {
          display: none;
        }
        .filter-strip.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .filter-strip.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .filter-strip.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        .filter-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          white-space: nowrap;
          cursor: pointer;
          flex-shrink: 0;
          -webkit-tap-highlight-color: transparent;
        }
        .filter-chip.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
        .filter-chip.chip-low.active {
          background: rgba(244, 67, 54, 0.18);
          border-color: rgba(244, 67, 54, 0.45);
          color: var(--error-color, #ef5350);
        }
        .filter-chip.chip-medium.active {
          background: rgba(255, 152, 0, 0.18);
          border-color: rgba(255, 152, 0, 0.45);
          color: var(--warning-color, #ff9800);
        }
        .filter-chip.chip-healthy.active {
          background: rgba(76, 175, 80, 0.18);
          border-color: rgba(76, 175, 80, 0.45);
          color: #4caf50;
        }
        .chip-count {
          font-size: 11px;
          font-weight: 700;
          opacity: 0.85;
          font-variant-numeric: tabular-nums;
        }
        .toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .sort-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          --mdc-icon-size: 16px;
        }
        .search-toggle {
          appearance: none;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 18px;
        }
        .search-toggle.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 10px 4px 12px;
          border-radius: 14px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          --mdc-icon-size: 18px;
          color: var(--secondary-text-color);
        }
        .search-input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 14px;
          padding: 7px 0;
        }
        .search-clear {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
        }
        .results-container {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .floor-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .floor-section + .floor-section {
          margin-top: 8px;
        }
        .floor-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: 0.1px;
          color: var(--primary-text-color);
          padding: 4px 2px 0;
          --mdc-icon-size: 20px;
        }
        .floor-heading ha-icon {
          flex-shrink: 0;
          color: var(--primary-text-color);
        }
        .area-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .group-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: 0.1px;
          color: var(--secondary-text-color);
          padding: 4px 2px 2px;
          --mdc-icon-size: 18px;
        }
        .group-heading ha-icon {
          flex-shrink: 0;
          color: var(--secondary-text-color);
        }
        .batt-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }
        @container (min-width: 640px) {
          .batt-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        @container (min-width: 960px) {
          .batt-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
        .batt-card {
          appearance: none;
          width: 100%;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 12px;
          border-radius: var(--ha-card-border-radius, 14px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          text-align: left;
          font-family: inherit;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: transform 100ms ease, border-color 140ms ease;
        }
        .batt-card:active {
          transform: scale(0.98);
        }
        .batt-card.bucket-low {
          border-color: rgba(244, 67, 54, 0.42);
          background:
            linear-gradient(135deg, rgba(244, 67, 54, 0.11), transparent 60%),
            var(--ha-card-background, var(--card-background-color));
        }
        .batt-card.bucket-medium {
          border-color: rgba(255, 152, 0, 0.34);
        }
        .batt-top {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .batt-icon {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 19px;
        }
        .bucket-low .batt-icon {
          background: rgba(244, 67, 54, 0.16);
          color: var(--error-color, #ef5350);
        }
        .bucket-medium .batt-icon {
          background: rgba(255, 152, 0, 0.16);
          color: var(--warning-color, #ff9800);
        }
        .bucket-healthy .batt-icon {
          background: rgba(76, 175, 80, 0.15);
          color: #4caf50;
        }
        .batt-meta {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .batt-name {
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .batt-area {
          font-size: 11.5px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .batt-pct {
          font-size: 13.5px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          flex-shrink: 0;
        }
        .bucket-low .batt-pct {
          color: var(--error-color, #ef5350);
        }
        .bucket-medium .batt-pct {
          color: var(--warning-color, #ff9800);
        }
        .bucket-healthy .batt-pct {
          color: #4caf50;
        }
        .batt-bar {
          width: 100%;
          height: 6px;
          border-radius: 999px;
          background: rgba(127, 127, 127, 0.22);
          overflow: hidden;
        }
        .batt-bar-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 260ms ease;
        }
        .bucket-low .batt-bar-fill {
          background: var(--error-color, #ef5350);
        }
        .bucket-medium .batt-bar-fill {
          background: var(--warning-color, #ff9800);
        }
        .bucket-healthy .batt-bar-fill {
          background: #4caf50;
        }
        .empty-state {
          font-size: 14px;
          color: var(--secondary-text-color);
          padding: 24px 8px;
          text-align: center;
        }
      </style>
      <div class="wrapper">
        <div class="toolbar" id="batt-toolbar">
          <div class="filter-strip" id="batt-filter-strip">
            ${e.map(r=>`
                  <button type="button" class="filter-chip chip-${r}" data-filter="${r}">
                    <span class="chip-label"></span>
                    <span class="chip-count">0</span>
                  </button>
                `).join("")}
          </div>
          <div class="toolbar-actions">
            <button type="button" class="sort-btn" id="batt-sort-btn">
              <ha-icon id="batt-sort-icon" icon="mdi:sort-ascending"></ha-icon>
              <span id="batt-sort-label"></span>
            </button>
            <button type="button" class="search-toggle" id="batt-search-toggle">
              <ha-icon icon="mdi:magnify"></ha-icon>
            </button>
          </div>
        </div>
        <div class="search-bar" id="batt-search-bar" hidden>
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input type="search" class="search-input" id="batt-search-input" />
          <button type="button" class="search-clear" id="batt-search-clear">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        <div class="results-container" id="batt-results"></div>
      </div>
    `;let t=this.shadowRoot.getElementById("batt-filter-strip");t&&(this._stripOverflowCleanup?.(),this._stripOverflowCleanup=ut(t)),this.shadowRoot.querySelectorAll(".filter-chip").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-filter")||"all";a!==this._activeFilter&&(this._activeFilter=a,this._writeStorage(po,a),this._lastSignature="",this._render())})}),this.shadowRoot.getElementById("batt-sort-btn")?.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"lowest":"area",this._writeStorage(mo,this._sortMode),this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-search-toggle")?.addEventListener("click",()=>{this._searchOpen=!this._searchOpen;let r=this.shadowRoot.getElementById("batt-search-input");!this._searchOpen&&this._searchQuery&&(this._searchQuery="",r&&(r.value="")),this._lastSignature="",this._render(),this._searchOpen&&r&&r.focus()});let n=this.shadowRoot.getElementById("batt-search-input");n&&(n.addEventListener("input",()=>{this._searchQuery=n.value,this._lastSignature="",this._render()}),n.addEventListener("keydown",r=>{r.key==="Escape"&&(this._searchQuery="",n.value="",this._searchOpen=!1,this._lastSignature="",this._render())})),this.shadowRoot.getElementById("batt-search-clear")?.addEventListener("click",()=>{let r=this.shadowRoot.getElementById("batt-search-input");this._searchQuery?(this._searchQuery="",r&&(r.value="",r.focus())):this._searchOpen=!1,this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-results")?.addEventListener("click",r=>{let o=r.target?.closest?.(".batt-card")?.getAttribute("data-entity-id");o&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:o},bubbles:!0,composed:!0}))})}_render(){if(!this.shadowRoot||!this._hass)return;this._ensureShell();let e=oe(this._config,this._hass),t=this._collectBatteries(),n=[e,this._config.show_filters!==!1?1:0,this._activeFilter,this._sortMode,this._searchOpen?1:0,this._searchQuery,t.map(p=>`${p.entityId}:${p.sortValue}:${p.bucket}`).join("|")].join("#");if(n===this._lastSignature)return;this._lastSignature=n;let r={all:t.length,low:t.filter(p=>p.bucket==="low").length,medium:t.filter(p=>p.bucket==="medium").length,healthy:t.filter(p=>p.bucket==="healthy").length},a=this._config.show_filters!==!1,o=this.shadowRoot.getElementById("batt-toolbar");if(o&&(o.hidden=!a),a){this.shadowRoot.querySelectorAll(".filter-chip").forEach(g=>{let f=g.getAttribute("data-filter")||"all";g.classList.toggle("active",this._activeFilter===f);let _=g.querySelector(".chip-label"),b=g.querySelector(".chip-count");_&&(_.textContent=Nt(`filter.${f}`,e)),b&&(b.textContent=String(r[f]??0))});let p=this.shadowRoot.getElementById("batt-sort-icon"),h=this.shadowRoot.getElementById("batt-sort-label");p&&p.setAttribute("icon",this._sortMode==="area"?"mdi:floor-plan":"mdi:sort-ascending"),h&&(h.textContent=Nt(this._sortMode==="area"?"sort.area":"sort.lowest",e));let m=this.shadowRoot.getElementById("batt-search-toggle");m&&(m.classList.toggle("active",!!(this._searchOpen||this._searchQuery)),m.setAttribute("aria-label",Nt("search.toggle",e)))}let s=this.shadowRoot.getElementById("batt-search-bar");if(s){s.hidden=!(a&&this._searchOpen);let p=this.shadowRoot.getElementById("batt-search-input");p&&(p.setAttribute("placeholder",Nt("search.placeholder",e)),p.value!==this._searchQuery&&(p.value=this._searchQuery));let h=this.shadowRoot.getElementById("batt-search-clear");h&&h.setAttribute("aria-label",Nt("search.clear",e))}let l=this._searchQuery.trim().toLowerCase(),c=t.filter(p=>this._activeFilter!=="all"&&p.bucket!==this._activeFilter?!1:l?p.name.toLowerCase().includes(l)||p.areaName.toLowerCase().includes(l)||p.friendlyName.toLowerCase().includes(l):!0),d="";if(c.length===0)d=`<div class="empty-state">${y(Nt("empty.no_batteries",e))}</div>`;else if(this._sortMode==="area"){let p=[...c].sort((g,f)=>g.floorRank-f.floorRank||g.areaRank-f.areaRank||g.sortValue-f.sortValue||g.name.localeCompare(f.name)),h=new Map,m=!1;for(let g of p){let f=g.areaId?this._hass?.areas?.[g.areaId]:null,_=f?.floor_id?this._hass?.floors?.[f.floor_id]:null;_&&(m=!0);let b=_?.floor_id||"__other_floor__";h.has(b)||h.set(b,{floorId:_?.floor_id||null,floorTitle:_?.name||Nt("group.other_areas",e),floorIcon:_?ei(_):"mdi:home-group",areas:new Map});let v=h.get(b),w=g.areaId||"__other__";if(!v.areas.has(w)){let x=f?.icon||"mdi:home-outline";v.areas.set(w,{title:g.areaName||Nt("group.other_areas",e),icon:g.areaId?x:"mdi:home-group",isUnassigned:!g.areaId,items:[]})}v.areas.get(w).items.push(g)}d=Array.from(h.values()).map(g=>{let f=m?`<div class="floor-heading"><ha-icon icon="${y(g.floorIcon)}"></ha-icon><span>${y(g.floorTitle)}</span></div>`:"",_=Array.from(g.areas.values()).map(b=>`
                <div class="area-group">
                  ${!(m&&!g.floorId&&b.isUnassigned&&g.areas.size===1)?`<div class="group-heading"><ha-icon icon="${y(b.icon)}"></ha-icon><span>${y(b.title)}</span></div>`:""}
                  <div class="batt-grid">
                    ${b.items.map(w=>this._renderBatteryCardHtml(w,e)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${f}${_}</div>`}).join("")}else d=`
        <div class="batt-grid">
          ${[...c].sort((h,m)=>h.sortValue-m.sortValue||h.name.localeCompare(m.name)).map(h=>this._renderBatteryCardHtml(h,e)).join("")}
        </div>
      `;let u=this.shadowRoot.getElementById("batt-results");u&&(u.innerHTML=d),window.requestAnimationFrame(()=>this._syncStripOverflowFade())}getCardSize(){return 6}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-batteries-card")||customElements.define("mj-batteries-card",jr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-batteries-card")||window.customCards.push({type:"mj-batteries-card",name:"MJ Batteries card",description:"Visual battery monitor with health filters, level bars, and lowest-first sorting.",preview:!1});var Fr={en:{"card.name":"MJ Cover card","card.description":"Native tile-style cover card with stateless (RTS) and My position support.","action.open":"Open","action.my":"My","action.stop":"Stop","action.close":"Close","state.open":"Open","state.closed":"Closed","state.opening":"Opening","state.closing":"Closing","state.unavailable":"Unavailable","state.unknown":"Unknown","editor.entity":"Cover entity","editor.name":"Name (optional)","editor.my_position_entity":"Favorite position button (optional)"},da:{"card.name":"MJ Gardinkort","card.description":"Gardinkort i native tile-stil med underst\xF8ttelse for RTS og favoritposition.","action.open":"Op","action.my":"My","action.stop":"Stop","action.close":"Ned","state.open":"\xC5ben","state.closed":"Lukket","state.opening":"\xC5bner","state.closing":"Lukker","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","editor.entity":"Gardin-entitet","editor.name":"Navn (valgfrit)","editor.my_position_entity":"Favoritposition-knap (valgfrit)"}};function Di(i,e="en"){return(Fr[e]||Fr.en)[i]??Fr.en[i]??i}var Br=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature=""}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"cover"}}},{name:"name",selector:{text:{}}},{name:"my_position_entity",selector:{entity:{domain:"button"}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Di(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("cover."))||"",name:"",my_position_entity:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-cover-card");this._config={name:"",my_position_entity:"",...e},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let t=this._collectSnapshot(),n=this._computeSignature(t);n!==this._lastRenderSignature&&(this._lastRenderSignature=n,this._render(t))}getCardSize(){return 2}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=oe(t,e),r=e?.states?.[t.entity]||null,a=r?.attributes||{},o=a.assumed_state===!0,l=!!(Number(a.supported_features||0)&8),c=!!(t.my_position_entity&&e?.states?.[t.my_position_entity]&&e?.entities?.[t.my_position_entity]?.hidden_by==null&&e?.entities?.[t.my_position_entity]?.disabled_by==null),d=t.name||a.friendly_name||t.entity,u=a.icon||(!o&&r?.state==="open"?"mdi:blinds-open":"mdi:blinds"),p="";if(!o&&r){let m=`state.${r.state}`,g=Di(m,n),f=a.current_position;f!=null&&!Number.isNaN(Number(f))?p=`${g} \xB7 ${Math.round(Number(f))}%`:p=g}let h=!o&&r?.state==="open";return{language:n,displayName:d,icon:u,subtitle:p,isAssumedState:o,isVisuallyOpen:h,supportsStop:l,hasMyButton:c}}_computeSignature(e=null){let t=e||this._collectSnapshot();return`${t.language}|${t.displayName}|${t.icon}|${t.subtitle}|${t.isAssumedState}|${t.isVisuallyOpen}|${t.supportsStop}|${t.hasMyButton}`}_render(e=null){if(!this.shadowRoot)return;let t=e||this._collectSnapshot(),n=[{action:"open",icon:"mdi:arrow-up",label:Di("action.open",t.language)}];t.hasMyButton&&n.push({action:"my",icon:"mdi:star-outline",label:Di("action.my",t.language)}),t.supportsStop&&n.push({action:"stop",icon:"mdi:stop",label:Di("action.stop",t.language)}),n.push({action:"close",icon:"mdi:arrow-down",label:Di("action.close",t.language)});let r=t.isVisuallyOpen?"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)":"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",a=t.isVisuallyOpen?"var(--info-color, #03a9f4)":"var(--primary-text-color)";this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          container-type: inline-size;
        }
        ha-card {
          padding: 12px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .top-row {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          min-width: 0;
          flex: 1;
          -webkit-tap-highlight-color: transparent;
        }
        .icon-badge {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .icon-badge ha-icon {
          --mdc-icon-size: 20px;
        }
        .text-col {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .cover-name {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cover-state {
          font-size: 12px;
          color: var(--secondary-text-color);
        }
        .controls-bar {
          display: grid;
          grid-template-columns: repeat(var(--cover-control-count, 4), minmax(0, 1fr));
          gap: 6px;
        }
        .ctrl-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          border-radius: 10px;
          height: 40px;
          padding: 0 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          white-space: nowrap;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .ctrl-btn ha-icon {
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .ctrl-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
        }
        .ctrl-btn:active {
          transform: scale(0.95);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.2);
        }
        @container (max-width: 279px) {
          .ctrl-label {
            display: none;
          }
          .ctrl-btn {
            padding: 0;
          }
        }
        @container (min-width: 360px) {
          ha-card {
            padding: 10px 12px;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
          }
          .controls-bar {
            display: inline-flex;
            align-items: center;
            flex-shrink: 0;
            gap: 6px;
          }
          .ctrl-btn {
            width: 36px;
            min-width: 36px;
            height: 36px;
            padding: 0;
          }
          .ctrl-label {
            display: none;
          }
        }
        @container (min-width: 500px) {
          .ctrl-btn {
            width: auto;
            min-width: 58px;
            padding: 0 10px;
          }
          .ctrl-label {
            display: inline;
          }
        }
      </style>
      <ha-card>
        <div class="top-row" id="cover-header" role="button" tabindex="0">
          <span class="icon-badge" style="background: ${r}; color: ${a};">
            <ha-icon icon="${y(t.icon)}"></ha-icon>
          </span>
          <div class="text-col">
            <span class="cover-name">${y(t.displayName)}</span>
            ${t.subtitle?`<span class="cover-state">${y(t.subtitle)}</span>`:""}
          </div>
        </div>
        <div class="controls-bar" style="--cover-control-count: ${n.length};">
          ${n.map(s=>`
                <button type="button" class="ctrl-btn" data-cover-action="${s.action}" aria-label="${y(s.label)}" title="${y(s.label)}">
                  <ha-icon icon="${s.icon}"></ha-icon>
                  <span class="ctrl-label">${y(s.label)}</span>
                </button>
              `).join("")}
        </div>
      </ha-card>
    `;let o=this.shadowRoot.getElementById("cover-header");if(o){let s=()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))};o.addEventListener("click",s),o.addEventListener("keydown",l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),s())})}this.shadowRoot.querySelectorAll(".ctrl-btn").forEach(s=>{s.addEventListener("click",l=>{if(l.stopPropagation(),!this._hass)return;let c=s.getAttribute("data-cover-action");O("light"),c==="open"?this._hass.callService("cover","open_cover",{entity_id:this._config.entity}):c==="close"?this._hass.callService("cover","close_cover",{entity_id:this._config.entity}):c==="stop"?this._hass.callService("cover","stop_cover",{entity_id:this._config.entity}):c==="my"&&this._config.my_position_entity&&this._hass.callService("button","press",{entity_id:this._config.my_position_entity})})})}};customElements.get("mj-cover-card")||customElements.define("mj-cover-card",Br);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-cover-card")||window.customCards.push({type:"mj-cover-card",name:"MJ Cover card",description:"Native tile-style cover card with stateless (RTS) and optional My position button support.",preview:!0});var sn=new Set(["danish_energy_prices","energidataservice","nordpool","tibber","stromligning","epex_spot","entsoe","frank_energie","amber_electric"]),Ul=new Set(["low","medium","high","extreme"]);function fo(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function go(i,e){if(!e)return null;let t=fo(i,e);return t.length>0?t[t.length-1].id:e}function _o(i,e,t={},n=!1){if(!e||!i?.states?.[e])return!1;let r=new Set(t?.exclusions?.entities||t?.excluded_entities||[]),a=new Set(t?.exclusions?.devices||t?.excluded_devices||[]),o=new Set(t?.exclusions?.labels||t?.excluded_labels||[]);if(r.has(e))return!1;let s=i.entities?.[e];if(s&&(s.hidden===!0||s.hidden_by!=null||s.disabled_by!=null||!n&&(s.entity_category==="diagnostic"||s.entity_category==="config")))return!1;let l=fo(i,s?.device_id);return!(l.some(c=>c.disabled_by!=null)||l.some(c=>a.has(c.id))||o.size>0&&[...Array.isArray(s?.labels)?s.labels:[],...l.flatMap(d=>Array.isArray(d.labels)?d.labels:[])].some(d=>o.has(d)))}function Oi(i){if(!Array.isArray(i)||i.length===0)return!1;let e=i.find(r=>r&&typeof r=="object");if(!e)return!1;let t=e.hour!==void 0||e.start!==void 0||e.startsAt!==void 0||e.starts_at!==void 0||e.start_time!==void 0||e.time!==void 0,n=e.price!==void 0||e.value!==void 0||e.total!==void 0||e.price_per_kwh!==void 0;return t&&n}function bo(i){return!Array.isArray(i)||i.length<12?!1:i.slice(0,6).every(e=>{let t=Number(e);return e!==null&&e!==""&&!Number.isNaN(t)&&Number.isFinite(t)})}function qr(i){let e=i?.attributes;if(!e||typeof e!="object")return!1;if(Oi(e.raw_today)||bo(e.today)||Oi(e.prices)||Oi(e.data))return!0;if(Array.isArray(e.raw_today)||Array.isArray(e.today)){let t=String(e.unit_of_measurement||"").toLowerCase();return t.includes("/kwh")||t.includes("/mwh")}return!1}function Wl(i,e){if(!e.startsWith("sensor."))return 0;let t=i?.states?.[e];if(!t)return 0;let n=t.attributes||{},r=i.entities?.[e],a=String(r?.platform||"").toLowerCase(),o=String(r?.translation_key||"").toLowerCase(),s=e.toLowerCase(),l=String(n.unit_of_measurement||"").toLowerCase();if(String(n.device_class||"").toLowerCase()==="enum")return 0;let d=`${o} ${s}`;if(/(lowest|highest|remaining_min|today_min|today_max|tomorrow_min|tomorrow_max|cheapest_window|best_window|price_level|average_price|mean_price|tomorrow_)/.test(d))return 0;let u=0;Oi(n.raw_today)?u+=55:bo(n.today)?u+=45:Oi(n.prices)||Oi(n.data)?u+=40:(Array.isArray(n.raw_today)||Array.isArray(n.today))&&(sn.has(a)||l.includes("/kwh")||l.includes("/mwh"))&&(u+=25),sn.has(a)&&(u+=30),(l.includes("/kwh")||l.includes("/mwh"))&&(u+=15),/(current_price|electricity_price|energy_price|spot_price|elpris|energi_data_service|nordpool|stromligning|tibber|epex)/.test(d)&&(u+=15);let p=Number(t.state);return t.state!=="unavailable"&&t.state!=="unknown"&&t.state!==""&&!Number.isNaN(p)&&Number.isFinite(p)&&(u+=10),r?.device_id&&(u+=5),u}function zr(i,e,t={}){let n={deviceId:null,priceLevelEntity:null,todayLowestEntity:null,todayHighestEntity:null,remainingLowestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null}};if(!i?.states||!i?.entities||!e)return n;let a=i.entities[e]?.device_id||null;if(!a)return n;let o=go(i,a),s={...n,deviceId:a,thresholds:{low:null,medium:null,high:null}};for(let[l,c]of Object.entries(i.entities)){if(l===e||!c?.device_id||!(c.device_id===a||go(i,c.device_id)===o))continue;let u=l.startsWith("number.")||l.startsWith("input_number.");if(!_o(i,l,t,u))continue;let p=i.states[l],h=p?.attributes||{},m=String(p?.state||"").toLowerCase(),g=String(h.device_class||"").toLowerCase(),f=String(c.translation_key||"").toLowerCase(),_=l.toLowerCase(),b=String(h.friendly_name||"").toLowerCase(),v=`${f} ${_} ${b}`;if(u){if(!(/(threshold|limit|grænse|tærskel|price|pris)/.test(v)||String(h.unit_of_measurement||"").toLowerCase().includes("/kwh")))continue;!s.thresholds.low&&/(^|[^a-z])(low|cheap|lav|billig)([^a-z]|$)/.test(v)?s.thresholds.low=l:!s.thresholds.medium&&/(^|[^a-z])(medium|mid|normal|mellem)([^a-z]|$)/.test(v)?s.thresholds.medium=l:!s.thresholds.high&&/(^|[^a-z])(high|expensive|høj|dyr)([^a-z]|$)/.test(v)&&(s.thresholds.high=l);continue}if(l.startsWith("binary_sensor.")){(h.is_active_now!==void 0||h.duration_hours!==void 0||/(in_cheapest_window|cheapest_window|best_window|billigste_vindue)/.test(v))&&!s.inCheapestWindowEntity&&(s.inCheapestWindowEntity=l);continue}if(!l.startsWith("sensor."))continue;if(!s.priceLevelEntity&&(g==="enum"&&/(price_level|level|niveau|tier)/.test(v)||h.low_threshold!==void 0&&h.high_threshold!==void 0||g==="enum"&&Ul.has(m))){s.priceLevelEntity=l;continue}if(!s.cheapestWindowEntity&&(h.average_price!==void 0&&h.duration_hours!==void 0||/(cheapest_window|best_window|billigste_vindue)/.test(v))){s.cheapestWindowEntity=l;continue}let S=/(remaining|rest|tilbage)/.test(v),A=/(tomorrow|i_morgen|imorgen)/.test(v),k=/(today|i_dag|idag)/.test(v),$=/(?:^|[\s_-])(lowest|min|lavest|billigst)(?:$|[\s_-])/.test(v),E=/(?:^|[\s_-])(highest|max|højest|dyrest)(?:$|[\s_-])/.test(v);S&&$&&!A&&!s.remainingLowestEntity?s.remainingLowestEntity=l:A&&$&&!s.tomorrowLowestEntity?s.tomorrowLowestEntity=l:A&&E&&!s.tomorrowHighestEntity?s.tomorrowHighestEntity=l:k&&$&&!S&&!A&&!s.todayLowestEntity?s.todayLowestEntity=l:k&&E&&!A&&!s.todayHighestEntity&&(s.todayHighestEntity=l)}return s}function ni(i,e,t){return e&&i?.states?.[e]?e:t&&i?.states?.[t]?t:null}function Rt(i,e={}){let t=e?.energy||{},n=Array.isArray(t.related_entities)?t.related_entities.filter(v=>!!(v&&i?.states?.[v])):[];if(!i?.states)return{priceEntity:null,deviceId:null,hasPriceSeries:!1,priceLevelEntity:null,remainingLowestEntity:null,todayLowestEntity:null,todayHighestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null},thresholdItems:[],relatedEntities:n};let r=null;if(t.price_entity&&i.states[t.price_entity])r=t.price_entity;else{let v=0,w=null;for(let x of Object.keys(i.states)){if(!x.startsWith("sensor.")||!_o(i,x,e,!1))continue;let S=Wl(i,x);(S>v||S===v&&S>0&&w&&x.localeCompare(w)<0)&&(v=S,w=x)}v>=35&&(r=w)}let a=zr(i,r,e),o=r?i.states[r]:null,s=qr(o),l=ni(i,t.price_level_entity,a.priceLevelEntity),c=ni(i,t.remaining_lowest_entity,a.remainingLowestEntity),d=ni(i,t.today_lowest_entity,a.todayLowestEntity),u=ni(i,t.today_highest_entity,a.todayHighestEntity),p=ni(i,t.tomorrow_lowest_entity,a.tomorrowLowestEntity),h=ni(i,t.tomorrow_highest_entity,a.tomorrowHighestEntity),m=ni(i,t.cheapest_window_entity,a.cheapestWindowEntity),g=ni(i,t.in_cheapest_window_entity,a.inCheapestWindowEntity),f=Array.isArray(t.threshold_entities)?t.threshold_entities.filter(v=>{let w=typeof v=="string"?v:v?.entity;return!!(w&&i.states[w])}):[],_=f;_.length===0&&(_=[],a.thresholds.low&&i.states[a.thresholds.low]&&_.push({entity:a.thresholds.low,tier:"low",color:"green"}),a.thresholds.medium&&i.states[a.thresholds.medium]&&_.push({entity:a.thresholds.medium,tier:"medium",color:"amber"}),a.thresholds.high&&i.states[a.thresholds.high]&&_.push({entity:a.thresholds.high,tier:"high",color:"red"}));let b={...a.thresholds};if(f.length>0)for(let v of f)v&&typeof v=="object"&&v.entity&&(v.tier==="low"?b.low=v.entity:v.tier==="medium"?b.medium=v.entity:v.tier==="high"&&(b.high=v.entity));return{priceEntity:r,deviceId:a.deviceId,hasPriceSeries:s,priceLevelEntity:l,remainingLowestEntity:c,todayLowestEntity:d,todayHighestEntity:u,tomorrowLowestEntity:p,tomorrowHighestEntity:h,cheapestWindowEntity:m,inCheapestWindowEntity:g,thresholds:b,thresholdItems:_,relatedEntities:n}}var yo=15,vo="ignore_unavailable",Gl=/(?:^|[\s_.-])(tomorrow|next[\s_-]?day|i[\s_-]?morgen|imorgen|morgendag\w*|morgenens)(?:$|[\s_.-])/i;function Kl(i,e){if(!e||!i)return null;let t=new Set,n=e,r=e,a=0;for(;n&&!t.has(n)&&a<6;){t.add(n);let o=i[n];if(!o)break;r=o.id||n,n=o.parent_device_id||null,a+=1}return r}function vt(i={}){let e=i?.unavailable_min_minutes;if(e==null||e==="")return yo*60*1e3;let t=Number(e);return!Number.isFinite(t)||t<=0?0:Math.round(t*60*1e3)}function wt(i,e,t=Date.now()){if(!e||e<=0)return{isEligible:!0,expiresAtMs:null};let n=i?.last_changed;if(!n)return{isEligible:!0,expiresAtMs:null};let r=Date.parse(n);if(Number.isNaN(r))return{isEligible:!0,expiresAtMs:null};let a=r+e;return t>=a?{isEligible:!0,expiresAtMs:null}:{isEligible:!1,expiresAtMs:a}}function xt(i,e=null){let t=i?.vehicles||{},n=Array.isArray(t.items)?t.items:[],r=new Set,a=new Set,o=new Set;if(e?.vehicleDeviceIdSet)for(let h of e.vehicleDeviceIdSet)typeof h=="string"&&h.trim()&&r.add(h.trim());for(let h of n){typeof h?.device_id=="string"&&h.device_id.trim()&&r.add(h.device_id.trim()),typeof h?.device_name=="string"&&h.device_name.trim()&&a.add(h.device_name.trim());for(let m of Object.values(h?.entities||{}))typeof m=="string"&&m.includes(".")&&o.add(m)}let s=t.label,l=s===null||s===""?"":String(s||"vehicle").trim(),c=i?.system?.ignore_unavailable_label,d=c===null||c===""?"":String(c||vo).trim(),u=i?.system?.unavailable_min_minutes,p=u==null||u===""?yo:Math.max(0,Number(u)||0);return{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,unavailable_min_minutes:p,ignore_vehicle_unavailable:i?.system?.ignore_vehicle_unavailable!==!1,ignore_expected_unavailable:i?.system?.ignore_expected_unavailable!==!1,ignore_unavailable_label:d,unavailable_excluded_entities:i?.system?.unavailable_excluded_entities||[],unavailable_excluded_devices:i?.system?.unavailable_excluded_devices||[],unavailable_excluded_labels:i?.system?.unavailable_excluded_labels||[],vehicle_label:l,vehicle_device_ids:Array.from(r),vehicle_device_names:Array.from(a),vehicle_entities:Array.from(o),excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}function Hi(i,e=null){let t=xt(i,e);return{unavailable_min_minutes:t.unavailable_min_minutes,ignore_vehicle_unavailable:t.ignore_vehicle_unavailable,ignore_expected_unavailable:t.ignore_expected_unavailable,ignore_unavailable_label:t.ignore_unavailable_label,unavailable_excluded_entities:t.unavailable_excluded_entities,unavailable_excluded_devices:t.unavailable_excluded_devices,unavailable_excluded_labels:t.unavailable_excluded_labels,vehicle_label:t.vehicle_label,vehicle_device_ids:t.vehicle_device_ids,vehicle_device_names:t.vehicle_device_names,vehicle_entities:t.vehicle_entities}}function Vr(i={}){let e=i?.ignore_vehicle_unavailable!==!1,t=i?.vehicle_label!==void 0?i.vehicle_label:"vehicle",n=String(t||"").trim().toLowerCase(),r=new Set((Array.isArray(i?.vehicle_device_ids)?i.vehicle_device_ids:[]).map(s=>String(s||"").trim()).filter(Boolean)),a=new Set((Array.isArray(i?.vehicle_device_names)?i.vehicle_device_names:[]).map(s=>String(s||"").trim().toLowerCase()).filter(Boolean)),o=new Set((Array.isArray(i?.vehicle_entities)?i.vehicle_entities:[]).map(s=>String(s||"").trim()).filter(Boolean));return{shouldIgnoreVehicleUnavailable:e,normalizedVehicleLabel:n,vehicleDeviceIds:r,vehicleDeviceNames:a,vehicleEntities:o}}function Yl(i,e){if(!e?.shouldIgnoreVehicleUnavailable||!Array.isArray(i))return!1;for(let t of i)if(t){if(t.id&&e.vehicleDeviceIds.has(t.id))return!0;if(e.vehicleDeviceNames.size>0){let n=String(t.name||"").trim().toLowerCase(),r=String(t.name_by_user||"").trim().toLowerCase();if(n&&e.vehicleDeviceNames.has(n)||r&&e.vehicleDeviceNames.has(r))return!0}if(e.normalizedVehicleLabel&&Array.isArray(t.labels)){for(let n of t.labels)if(String(n||"").trim().toLowerCase()===e.normalizedVehicleLabel)return!0}}return!1}function Ur(i,e,t,n){if(!n?.shouldIgnoreVehicleUnavailable)return!1;if(i&&n.vehicleEntities.has(i))return!0;if(n.normalizedVehicleLabel&&Array.isArray(e?.labels)){for(let r of e.labels)if(String(r||"").trim().toLowerCase()===n.normalizedVehicleLabel)return!0}return Yl(t,n)}function kt(i,e={}){let t=Vr(e),n=e?.ignore_expected_unavailable!==!1,r=new Set((Array.isArray(e?.unavailable_excluded_entities)?e.unavailable_excluded_entities:[]).map(d=>String(d||"").trim()).filter(Boolean)),a=new Set((Array.isArray(e?.unavailable_excluded_devices)?e.unavailable_excluded_devices:[]).map(d=>String(d||"").trim()).filter(Boolean)),o=new Set((Array.isArray(e?.unavailable_excluded_labels)?e.unavailable_excluded_labels:[]).map(d=>String(d||"").trim().toLowerCase()).filter(Boolean)),s=e?.ignore_unavailable_label!==void 0?e.ignore_unavailable_label:vo,l=String(s||"").trim().toLowerCase();l&&o.add(l);let c=new Set;if(n&&i?.states){let d=i.entities||{},u=i.devices||{};for(let[p,h]of Object.entries(i.states)){if(!p.startsWith("sensor."))continue;let m=d[p],g=m?.device_id;if(!g)continue;let f=String(m?.platform||"").toLowerCase();if(sn.has(f)||qr(h)){let _=Kl(u,g);_&&c.add(_)}}}return{vehicleMatcher:t,shouldIgnoreExpectedUnavailable:n,unavailableExcludedEntities:r,unavailableExcludedDevices:a,unavailableExcludedLabels:o,energyPriceRootDeviceIds:c}}function Ql(i,e,t,n,r){if(!r?.shouldIgnoreExpectedUnavailable||!i||!i.startsWith("sensor.")&&!i.startsWith("binary_sensor."))return!1;let a=t?.attributes||{},o=String(e?.translation_key||""),s=String(a.friendly_name||""),l=`${o} ${i} ${s}`;if(!Gl.test(l))return!1;let c=String(e?.platform||"").toLowerCase();if(sn.has(c)||r.energyPriceRootDeviceIds.size>0&&Array.isArray(n)&&n.some(u=>u?.id&&r.energyPriceRootDeviceIds.has(u.id)))return!0;let d=String(a.unit_of_measurement||"").toLowerCase();return!!(d.includes("/kwh")||d.includes("/mwh"))}function St(i,e,t,n,r){if(!r)return!1;if(i&&r.unavailableExcludedEntities.has(i)||r.unavailableExcludedDevices.size>0&&Array.isArray(n)&&n.some(a=>a?.id&&r.unavailableExcludedDevices.has(a.id)))return!0;if(r.unavailableExcludedLabels.size>0){let a=[...Array.isArray(e?.labels)?e.labels:[],...Array.isArray(n)?n.flatMap(o=>Array.isArray(o?.labels)?o.labels:[]):[]];for(let o of a)if(r.unavailableExcludedLabels.has(String(o||"").trim().toLowerCase()))return!0}return Ur(i,e,n,r.vehicleMatcher)?!0:Ql(i,e,t,n,r)}var Wr={en:{"card.default_title":"Devices","card.description":"Human-friendly native-look device list with battery, update, and health indicators.","filter.all":"All","filter.battery":"Battery","filter.attention":"Attention","status.update_available":"Update","status.offline":"Offline","status.unavailable":"Unavailable","status.low_battery":"Low battery","empty.no_devices":"No devices found","empty.no_matches":"No devices match this filter","section.unassigned":"Other devices","section.other_areas":"Other areas","search.placeholder":"Search devices...","search.toggle":"Search devices","search.clear":"Clear search","editor.title":"Title","editor.area_id":"Area (optional)","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter pills","editor.show_manufacturer":"Show model subtitle","editor.show_unassigned":"Show unassigned devices","editor.compact":"Compact rows"},da:{"card.default_title":"Enheder","card.description":"Overskuelig enhedsliste i native stil med batteri-, opdaterings- og statusindikatorer.","filter.all":"Alle","filter.battery":"Batteri","filter.attention":"Opm\xE6rksomhed","status.update_available":"Opdatering","status.offline":"Offline","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","empty.no_devices":"Ingen enheder fundet","empty.no_matches":"Ingen enheder matcher filteret","section.unassigned":"\xD8vrige enheder","section.other_areas":"\xD8vrige omr\xE5der","search.placeholder":"S\xF8g i enheder...","search.toggle":"S\xF8g i enheder","search.clear":"Ryd s\xF8gning","editor.title":"Titel","editor.area_id":"Omr\xE5de (valgfrit)","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterknapper","editor.show_manufacturer":"Vis model som undertitel","editor.show_unassigned":"Vis enheder uden omr\xE5de","editor.compact":"Kompakte r\xE6kker"}},Xl=[["light","mdi:lightbulb-outline"],["climate","mdi:thermostat"],["cover","mdi:blinds-horizontal"],["fan","mdi:air-purifier"],["media_player","mdi:speaker"],["camera","mdi:cctv"],["lock","mdi:lock-outline"],["siren","mdi:bullhorn-outline"],["switch","mdi:toggle-switch-outline"],["binary_sensor","mdi:motion-sensor"],["sensor","mdi:gauge"],["button","mdi:gesture-tap-button"],["update","mdi:package-up"]];function lt(i,e="en"){return(Wr[e]||Wr.en)[i]??Wr.en[i]??i}function Jl(i,e){if(e)return"mdi:battery-alert";if(i===null||Number.isNaN(i))return"mdi:battery";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return t===100?"mdi:battery":`mdi:battery-${t}`}function Zl(i){O("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",i);let e=new Event("location-changed",{bubbles:!0,composed:!0});window.dispatchEvent(e)}var Gr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter="all",this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this._stripOverflowCleanup=null,this._hasPrunedAreaStorage=!1}connectedCallback(){this._hass&&this._config&&(this._lastRenderSignature="",this._render())}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{if(this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass){let n=this._computeRenderSignature();n!==this._lastRenderSignature&&(this._lastRenderSignature=n,this._render())}},t)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"area_id",selector:{area:{}}},{type:"grid",name:"",schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}},{name:"show_manufacturer",selector:{boolean:{}}},{name:"show_unassigned",selector:{boolean:{}}},{name:"compact",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return lt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"",low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1}}setConfig(e){this._config={title:"",area_id:null,low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],compact:!1,...e||{}},this._activeFilter=this._loadSavedFilter(),this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeRenderSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeRenderSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 4}getGridOptions(){return{columns:12,min_columns:6}}_storageKey(){return`mj_devices_card:${this._config?.area_id||"all_areas"}:filter`}_loadSavedFilter(){try{let e=window.localStorage?.getItem(this._storageKey());if(e==="all"||e==="battery"||e==="attention")return e}catch{}return"all"}_saveFilter(e){try{window.localStorage?.setItem(this._storageKey(),e)}catch{}}_collectDeviceRecords(){let e=this._hass;if(!e?.devices)return[];let t=new Set(this._config.excluded_devices||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=this._config.area_id||null,o=Number(this._config.low_battery_threshold??20),s=vt(this._config),l=Date.now(),c=kt(e,this._config),d=0,u=e.devices||{},p=_=>{let b=[],v=new Set,w=_||null,x=0;for(;w&&!v.has(w)&&x<6;){v.add(w);let S=u[w];if(!S)break;b.push(S),w=S.parent_device_id||null,x+=1}return b},h=_=>{for(let b of p(_))if(b.area_id)return b.area_id;return null},m=(_,b=new Set,v=0)=>{if(!_||b.has(_)||v>=6)return _;b.add(_);let w=u[_];if(!w?.parent_device_id)return _;let x=h(w.parent_device_id);return!w.area_id||w.area_id===x?m(w.parent_device_id,b,v+1):_},g=new Map;for(let[_,b]of Object.entries(e.entities||{})){let v=b?.device_id;if(!v||b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null||!e.states?.[_])continue;let w=m(v);g.has(w)||g.set(w,[]),g.get(w).push({entityId:_,entityEntry:b,stateObj:e.states[_]})}let f=[];for(let _ of Object.values(u)){if(!_)continue;if(_.parent_device_id){let H=h(_.parent_device_id);if(!_.area_id||_.area_id===H)continue}let b=p(_.id);if(b.some(H=>H.disabled_by!=null||t.has(H.id))||r.size>0&&b.flatMap(N=>Array.isArray(N.labels)?N.labels:[]).some(N=>r.has(N)))continue;let v=h(_.id);if(a){if(v!==a)continue}else if(v&&n.has(v)||!v&&!this._config.show_unassigned)continue;let w=g.get(_.id)||[];if(w.length===0)continue;let x=null,S=null,A=!1,k=!1,$=!1,E=!1,T=!1,P=new Set;for(let{entityId:H,entityEntry:N,stateObj:F}of w){let G=H.split(".")[0];P.add(G);let W=F?.state,V=F?.attributes?.device_class,J=H.toLowerCase();if(W==="unavailable"&&!St(H,N,F,b,c)){let ae=wt(F,s,l);ae.isEligible?T=!0:ae.expiresAtMs&&(d===0||ae.expiresAtMs<d)&&(d=ae.expiresAtMs)}if(G==="sensor"&&V==="battery"){k=!0;let ae=String(W??"").trim(),U=ae!==""?Number(ae):Number.NaN;if(!Number.isNaN(U)){let j=Math.round(U);(x===null||j<x)&&(x=j,S=`${x}%`),U<=o&&(A=!0)}}else G==="binary_sensor"&&V==="battery"&&(k=!0,W==="on"&&(A=!0));G==="update"&&W==="on"&&($=!0),(G==="binary_sensor"&&(V==="connectivity"||J.endsWith("_online"))&&W==="off"||G==="sensor"&&J.endsWith("_node_status")&&(W==="dead"||W==="unavailable"))&&(E=!0)}let L="mdi:devices";for(let[H,N]of Xl)if(P.has(H)){L=N;break}let R=_.name_by_user||_.name||_.id,C=[];if(this._config.show_manufacturer){let H=_.model||_.manufacturer||"";H&&H.toLowerCase()!==R.toLowerCase()&&C.push(H)}let D=A||$||E||T;f.push({id:_.id,name:R,subtitle:C.join(" \xB7 "),areaId:v,areaName:v&&e.areas?.[v]?.name||"",icon:L,hasBattery:k,batteryPercentage:x,batteryText:S,isLowBattery:A,hasPendingUpdate:$,isOffline:E,hasUnavailable:T,needsAttention:D})}return this._syncUnavailableExpiryTimer(d),f.sort((_,b)=>_.needsAttention!==b.needsAttention?_.needsAttention?-1:1:_.name.localeCompare(b.name))}_computeRenderSignature(){let e=oe(this._config,this._hass),n=this._collectDeviceRecords().map(r=>`${r.id}:${r.batteryText||""}:${r.isLowBattery?1:0}:${r.hasPendingUpdate?1:0}:${r.isOffline?1:0}:${r.hasUnavailable?1:0}`).join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_groupRecordsByFloorAndArea(e,t){if(this._config.area_id)return[{floorTitle:null,floorIcon:null,areaGroups:[{groupTitle:null,areaId:this._config.area_id,items:e}]}];let n=Object.values(this._hass?.areas||{}),r=Object.values(this._hass?.floors||{}),a=new Map,o=[];for(let u of e)u.areaId&&this._hass?.areas?.[u.areaId]?(a.has(u.areaId)||a.set(u.areaId,[]),a.get(u.areaId).push(u)):o.push(u);let s=new Set,l=[];for(let u of r){let p=[];for(let h of n)if(h.floor_id===u.floor_id&&!s.has(h.area_id)){s.add(h.area_id);let m=a.get(h.area_id);m&&m.length>0&&p.push({groupTitle:h.name,groupIcon:h.icon||"mdi:home-outline",areaId:h.area_id,items:m})}p.length>0&&l.push({floorTitle:u.name,floorIcon:ei(u),areaGroups:p})}let c=[];for(let u of n)if(!s.has(u.area_id)){s.add(u.area_id);let p=a.get(u.area_id);p&&p.length>0&&c.push({groupTitle:u.name,groupIcon:u.icon||"mdi:home-outline",areaId:u.area_id,items:p})}let d=l.length>0;return c.length>0&&l.push({floorTitle:d?lt("section.other_areas",t):null,floorIcon:d?"mdi:home-group":null,areaGroups:c}),o.length>0&&l.push({floorTitle:d?lt("section.unassigned",t):null,floorIcon:d?"mdi:devices":null,areaGroups:[{groupTitle:d?null:lt("section.unassigned",t),groupIcon:"mdi:home-group",areaId:null,items:o}]}),l}_renderDeviceRow(e,t){let n=[];if(e.isOffline||e.hasUnavailable){let s=e.isOffline?lt("status.offline",t):lt("status.unavailable",t);n.push(`<span class="pill pill-warning"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${y(s)}</span>`)}if(e.hasPendingUpdate&&n.push(`<span class="pill pill-info"><ha-icon icon="mdi:update"></ha-icon>${y(lt("status.update_available",t))}</span>`),e.hasBattery){let s=Jl(e.batteryPercentage,e.isLowBattery),l=e.batteryText||(e.isLowBattery?lt("status.low_battery",t):"OK"),c=e.isLowBattery?"pill pill-danger":"pill pill-neutral";n.push(`<span class="${c}"><ha-icon icon="${s}"></ha-icon>${y(l)}</span>`)}let r=e.needsAttention?"device-row attention":"device-row",a=e.needsAttention?"device-icon attention":"device-icon",o=e.subtitle?`<div class="device-subtitle">${y(e.subtitle)}</div>`:"";return`
      <button
        type="button"
        class="${r}"
        data-device-id="${y(e.id)}"
        aria-label="${y(e.name)}"
      >
        <div class="${a}">
          <ha-icon icon="${y(e.icon)}"></ha-icon>
        </div>
        <div class="device-meta">
          <div class="device-name">${y(e.name)}</div>
          ${o}
        </div>
        <div class="device-badges">
          ${n.join("")}
          <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </div>
      </button>
    `}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=e.filter(o=>this._activeFilter==="battery"&&!o.hasBattery||this._activeFilter==="attention"&&!o.needsAttention?!1:n?o.name.toLowerCase().includes(n)||(o.subtitle||"").toLowerCase().includes(n)||(o.areaName||"").toLowerCase().includes(n):!0);return e.length===0?`<div class="empty-state">${y(lt("empty.no_devices",t))}</div>`:r.length===0?`<div class="empty-state">${y(lt("empty.no_matches",t))}</div>`:this._groupRecordsByFloorAndArea(r,t).map(o=>{let s=o.floorTitle?`<div class="floor-heading"><ha-icon icon="${y(o.floorIcon||"mdi:home-floor-a")}"></ha-icon><span>${y(o.floorTitle)}</span></div>`:"",l=o.areaGroups.map(c=>{let d=c.groupTitle?`<div class="group-header"><ha-icon icon="${y(c.groupIcon||"mdi:home-outline")}"></ha-icon><span>${y(c.groupTitle)}</span></div>`:"",u=c.items.map(p=>this._renderDeviceRow(p,t)).join("");return`<div class="device-group">${d}<div class="device-list">${u}</div></div>`}).join("");return`<div class="floor-section">${s}${l}</div>`}).join("")}_bindResultEvents(){this.shadowRoot&&this.shadowRoot.querySelectorAll(".device-row").forEach(e=>{e.addEventListener("click",()=>{let t=e.getAttribute("data-device-id");t&&Zl(`/config/devices/device/${t}`)})})}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=oe(this._config,this._hass),n=this._collectDeviceRecords();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents()}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-bar")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null;!this._hasPrunedAreaStorage&&this._hass?.areas&&(this._hasPrunedAreaStorage=!0,co(this._hass));let o=oe(this._config,this._hass),s=this._collectDeviceRecords(),l=s.filter(b=>b.hasBattery).length,c=s.filter(b=>b.needsAttention).length,d=this._config.show_filters!==!1&&s.length>3;(!d||this._activeFilter==="battery"&&l===0||this._activeFilter==="attention"&&c===0)&&(this._activeFilter="all");let u=this._config.title||"",p=this._buildResultsHtml(s,o),h=d?`
        <div class="toolbar-row">
          <div class="filter-bar" role="tablist">
            <button type="button" class="filter-chip ${this._activeFilter==="all"?"active":""}" data-filter="all">
              ${y(lt("filter.all",o))} <span class="chip-count">${s.length}</span>
            </button>
            ${l>0?`<button type="button" class="filter-chip ${this._activeFilter==="battery"?"active":""}" data-filter="battery">
                    ${y(lt("filter.battery",o))} <span class="chip-count">${l}</span>
                  </button>`:""}
            ${c>0?`<button type="button" class="filter-chip ${this._activeFilter==="attention"?"active":""}" data-filter="attention">
                    ${y(lt("filter.attention",o))} <span class="chip-count chip-alert">${c}</span>
                  </button>`:""}
          </div>
          <button
            type="button"
            class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
            id="toggle-search"
            aria-label="${y(lt("search.toggle",o))}"
          >
            <ha-icon icon="mdi:magnify"></ha-icon>
          </button>
        </div>
        ${this._searchOpen?`
              <div class="search-bar">
                <ha-icon icon="mdi:magnify"></ha-icon>
                <input
                  type="search"
                  class="search-input"
                  id="search-input"
                  value="${y(this._searchQuery)}"
                  placeholder="${y(lt("search.placeholder",o))}"
                />
                <button type="button" class="search-clear" id="clear-search" aria-label="${y(lt("search.clear",o))}">
                  <ha-icon icon="mdi:close"></ha-icon>
                </button>
              </div>
            `:""}
      `:"";this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          container-type: inline-size;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        .wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .card-title {
          font-size: 16px;
          font-weight: 500;
          color: var(--primary-text-color);
          padding: 0 2px;
        }
        .toolbar-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .filter-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          flex: 1;
          min-width: 0;
          padding-bottom: 2px;
        }
        .filter-bar::-webkit-scrollbar {
          display: none;
        }
        .filter-bar.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .filter-bar.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .filter-bar.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        .search-toggle {
          appearance: none;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .search-toggle.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
        .search-toggle ha-icon {
          --mdc-icon-size: 18px;
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 10px 4px 12px;
          border-radius: 14px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
        }
        .search-bar ha-icon {
          --mdc-icon-size: 18px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .search-input {
          flex: 1;
          min-width: 0;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 14px;
          padding: 7px 0;
          outline: none;
        }
        .search-clear {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          padding: 4px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .filter-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          border-radius: 999px;
          padding: 6px 12px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
        }
        .filter-chip.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
        .chip-count {
          font-size: 11px;
          font-weight: 700;
          opacity: 0.85;
          font-variant-numeric: tabular-nums;
        }
        .chip-alert {
          color: var(--warning-color, #ff9800);
          font-weight: 700;
          opacity: 1;
        }
        .results-container {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .floor-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .floor-section + .floor-section {
          margin-top: 8px;
        }
        .floor-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: 0.1px;
          color: var(--primary-text-color);
          padding: 4px 2px 0;
          --mdc-icon-size: 20px;
        }
        .floor-heading ha-icon {
          flex-shrink: 0;
          color: var(--primary-text-color);
        }
        .device-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .group-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: 0.1px;
          color: var(--secondary-text-color);
          padding: 4px 2px 2px;
          --mdc-icon-size: 18px;
        }
        .group-header ha-icon {
          flex-shrink: 0;
          color: var(--secondary-text-color);
        }
        .device-list {
          display: grid;
          grid-template-columns: 1fr;
          gap: 10px;
        }
        @container (min-width: 600px) {
          .device-list {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @container (min-width: 980px) {
          .device-list {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        .device-row {
          appearance: none;
          box-sizing: border-box;
          width: 100%;
          text-align: left;
          font-family: inherit;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: ${this._config.compact?"8px 10px":"10px 12px"};
          border-radius: var(--ha-card-border-radius, 14px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          cursor: pointer;
          color: var(--primary-text-color);
          -webkit-tap-highlight-color: transparent;
          transition: transform 100ms ease, border-color 140ms ease, background-color 140ms ease;
        }
        .device-row.attention {
          border-color: rgba(255, 152, 0, 0.36);
          background:
            linear-gradient(135deg, rgba(255, 152, 0, 0.08), transparent 58%),
            var(--ha-card-background, var(--card-background-color));
        }
        .device-row:active {
          transform: scale(0.985);
        }
        .device-row:hover,
        .device-row:focus-visible {
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.4);
          outline: none;
        }
        .device-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          --mdc-icon-size: 20px;
        }
        .device-icon.attention {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.16);
          color: var(--warning-color, #ff9800);
        }
        .device-meta {
          flex: 1 1 auto;
          min-width: 0;
        }
        .device-name {
          font-size: 14px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .device-subtitle {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 1px;
        }
        .device-badges {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 8px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 500;
          --mdc-icon-size: 14px;
        }
        .pill-neutral {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09);
          color: var(--secondary-text-color);
        }
        .pill-danger {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.16);
          color: var(--error-color, #f44336);
        }
        .pill-warning {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.16);
          color: var(--warning-color, #ff9800);
        }
        .pill-info {
          background: rgba(var(--rgb-info-color, 3, 169, 244), 0.16);
          color: var(--info-color, #03a9f4);
        }
        .chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          --mdc-icon-size: 18px;
        }
        .empty-state {
          text-align: center;
          padding: 28px 16px;
          border-radius: var(--ha-card-border-radius, 14px);
          border: 1px dashed var(--divider-color, rgba(127, 127, 127, 0.28));
          font-size: 14px;
          color: var(--secondary-text-color);
        }
      </style>
      <div class="wrapper">
        ${u?`<div class="card-title">${y(u)}</div>`:""}
        ${h}
        <div class="results-container">${p}</div>
      </div>
    `,this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let m=this.shadowRoot.querySelector(".filter-bar");m&&(e>0&&(m.scrollLeft=e),this._stripOverflowCleanup=ut(m),e>0&&window.requestAnimationFrame(()=>{m.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(b=>{b.addEventListener("click",()=>{let v=b.getAttribute("data-filter")||"all";this._activeFilter=v,this._saveFilter(v),this._lastRenderSignature=this._computeRenderSignature(),this._render()})});let g=this.shadowRoot.getElementById("toggle-search");g&&g.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let f=this.shadowRoot.getElementById("search-input");if(f){if(n&&(f.focus(),r!==null&&a!==null))try{f.setSelectionRange(r,a)}catch{}f.addEventListener("input",()=>{this._searchQuery=f.value||"",this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}),f.addEventListener("keydown",b=>{b.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let _=this.shadowRoot.getElementById("clear-search");_&&_.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let b=this.shadowRoot.getElementById("search-input");b&&(b.value="",b.focus()),this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents()}};customElements.get("mj-devices-card")||customElements.define("mj-devices-card",Gr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-devices-card")||window.customCards.push({type:"mj-devices-card",name:"MJ Devices card",description:"Human-friendly native-look device list with battery, update, and health indicators, GUI editor, and localStorage filter persistence.",preview:!0});var Kr={da:{"card.default_title":"Elpriser","status.unavailable":"Ingen elprisdata tilg\xE6ngelig","status.now":"Nu","status.today":"I dag","status.tomorrow":"I morgen","status.both_days":"48 timer","status.tomorrow_pending":"Morgendagens priser frigives ca. kl. 13:00","view.chart":"Graf","view.timeline":"Tidslinje","tier.low":"Billig","tier.medium":"Normal","tier.high":"Dyr","tier.extreme":"Ekstremt dyr","kpi.lowest":"Laveste","kpi.highest":"H\xF8jeste","kpi.remaining_lowest":"Billigst tilbage","kpi.average":"Gennemsnit","planner.label":"Bedste tidspunkt","planner.badge":"Bedste","planner.active_now":"Aktiv nu","planner.average_prefix":"snit","planner.no_window":"Ikke nok kommende timer","breakdown.title":"Prisopdeling nu","breakdown.spot":"Spotpris","breakdown.grid_tariff":"Nettarif","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Elafgift","breakdown.surcharge":"Till\xE6g","breakdown.vat_included":"Inkl. moms","breakdown.vat_excluded":"Ekskl. moms","inspect.lowest_tag":"Dagens laveste","inspect.highest_tag":"Dagens h\xF8jeste","inspect.best_window_tag":"Bedste vindue","inspect.period_tag":"Valgt periode","inspect.reset_now":"Tilbage til nu","legend.cheap":"Billig","legend.medium":"Normal","legend.expensive":"Dyr","legend.extreme":"Ekstrem spids","blocks.upcoming_title":"Prisperioder","unit.hour_short":"t","unit.currency_per_kwh":"kr./kWh"},en:{"card.default_title":"Energy prices","status.unavailable":"No electricity price data available","status.now":"Now","status.today":"Today","status.tomorrow":"Tomorrow","status.both_days":"48 hours","status.tomorrow_pending":"Tomorrow's prices are usually published around 13:00","view.chart":"Chart","view.timeline":"Timeline","tier.low":"Cheap","tier.medium":"Normal","tier.high":"Expensive","tier.extreme":"Extreme peak","kpi.lowest":"Lowest","kpi.highest":"Highest","kpi.remaining_lowest":"Lowest remaining","kpi.average":"Average","planner.label":"Best time window","planner.badge":"Best","planner.active_now":"Active now","planner.average_prefix":"avg","planner.no_window":"Not enough upcoming hours","breakdown.title":"Current price breakdown","breakdown.spot":"Spot price","breakdown.grid_tariff":"Grid tariff","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Electricity tax","breakdown.surcharge":"Surcharge","breakdown.vat_included":"Incl. VAT","breakdown.vat_excluded":"Excl. VAT","inspect.lowest_tag":"Daily lowest","inspect.highest_tag":"Daily highest","inspect.best_window_tag":"Best window","inspect.period_tag":"Selected period","inspect.reset_now":"Back to now","legend.cheap":"Cheap","legend.medium":"Normal","legend.expensive":"Expensive","legend.extreme":"Extreme peak","blocks.upcoming_title":"Price periods","unit.hour_short":"h","unit.currency_per_kwh":"DKK/kWh"}},ec={entity:"Energy price sensor",title:"Card title (optional)",default_view:"Default view",default_range:"Default time range",default_window_hours:"Default best window duration (hours)",currency_suffix:"Currency unit override (optional)",display_language:"Display language",low_ratio:"Relative low price threshold ratio",high_ratio:"Relative high price threshold ratio",absolute_low_entity:"Absolute low price helper entity (always cheap)",absolute_low_price:"Absolute low price static fallback",absolute_medium_entity:"Absolute medium price helper entity (at least medium)",absolute_medium_price:"Absolute medium price static fallback",absolute_high_entity:"Absolute high price helper entity (always expensive)",absolute_high_price:"Absolute high price static fallback",show_threshold_lines:"Show horizontal threshold lines on chart",show_extreme_labels:"Show min and max price labels on chart",show_kpis:"Show lowest and highest summary tiles",show_planner:"Show best time window planner",show_breakdown:"Show current price breakdown (when available)",show_periods:"Show price period chips",show_legend:"Show color legend"};function tc(i,e){let n=(i?.display_language&&i.display_language!=="auto"?i.display_language:i?.language)||e?.language||e?.locale?.language||"en";return String(n).split("-")[0].toLowerCase()}function ic(i,e){return e?.locale?.language?e.locale.language:i==="da"?"da-DK":"en-GB"}function se(i,e){return(Kr[e]||Kr.en)[i]||Kr.en[i]||i}function Ne(i,e,t){if(typeof i!="number"||Number.isNaN(i))return"--";let n=ic(e,t);return i.toLocaleString(n,{minimumFractionDigits:2,maximumFractionDigits:2})}function Tt(i){return String(i).padStart(2,"0")}function ji(i,e){let t=new Date(i.getTime()+e*60*1e3);return`${Tt(i.getHours())}:${Tt(i.getMinutes())} - ${Tt(t.getHours())}:${Tt(t.getMinutes())}`}function nc(i,e){return`${Tt(i.getHours())}:${Tt(i.getMinutes())} - ${Tt(e.getHours())}:${Tt(e.getMinutes())}`}function ri(i){return`${Tt(i.getHours())}:${Tt(i.getMinutes())}`}function ln(i,e){return i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate()}function Fi(i,e,t){return ln(i,e)?se("status.today",t):se("status.tomorrow",t)}var Yr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._viewMode="chart",this._rangeMode="both",this._windowHours=2,this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._hasLoadedPreferences=!1,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._lastStateSignature=null,this._renderContext=null,this._chartGeometry=null,this._refreshTimerId=null,this._hassThrottleTimerId=null,this._isScrubbing=!1,this._hasDeferredRender=!1,this._cachedSiblingsEntitiesRef=null,this._cachedSiblingsEntityId="",this._cachedSiblingsResult=null}connectedCallback(){if(this._startMinuteRefreshTimer(),this._hass&&this._config){let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())}}disconnectedCallback(){this._stopMinuteRefreshTimer(),this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._isScrubbing=!1,this._hasDeferredRender=!1}_startMinuteRefreshTimer(){this._stopMinuteRefreshTimer(),this._refreshTimerId=window.setInterval(()=>{if(!this._hass||!this.isConnected||document.hidden||this._isScrubbing)return;let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())},6e4)}_stopMinuteRefreshTimer(){this._refreshTimerId!==null&&(window.clearInterval(this._refreshTimerId),this._refreshTimerId=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:[{domain:"sensor"}]}}},{name:"title",selector:{text:{}}},{type:"expandable",title:"Defaults",icon:"mdi:tune",flatten:!0,schema:[{name:"default_view",selector:{select:{mode:"dropdown",options:[{label:"Chart",value:"chart"},{label:"Timeline",value:"timeline"}]}}},{name:"default_range",selector:{select:{mode:"dropdown",options:[{label:"Today",value:"today"},{label:"Tomorrow",value:"tomorrow"},{label:"48 hours",value:"both"}]}}},{name:"default_window_hours",selector:{number:{min:1,max:4,step:1,mode:"slider",unit_of_measurement:"h"}}},{name:"currency_suffix",selector:{text:{}}},{name:"display_language",selector:{select:{mode:"dropdown",options:[{label:"Automatic (Home Assistant language)",value:"auto"},{label:"Danish",value:"da"},{label:"English",value:"en"}]}}}]},{type:"expandable",title:"Price thresholds",icon:"mdi:cash-multiple",flatten:!0,schema:[{name:"low_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"high_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"absolute_low_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_low_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_medium_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_medium_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_high_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_high_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}}]},{type:"expandable",title:"Display options",icon:"mdi:eye-outline",flatten:!0,schema:[{name:"show_threshold_lines",selector:{boolean:{}}},{name:"show_extreme_labels",selector:{boolean:{}}},{name:"show_kpis",selector:{boolean:{}}},{name:"show_planner",selector:{boolean:{}}},{name:"show_breakdown",selector:{boolean:{}}},{name:"show_periods",selector:{boolean:{}}},{name:"show_legend",selector:{boolean:{}}}]}],computeLabel:e=>ec[e.name]||e.name}}static getStubConfig(e,t=[]){let n=e?.states||{},r=Rt(e),o={entity:r.priceEntity||t.find(d=>{if(!d.startsWith("sensor."))return!1;let u=n[d]?.attributes||{};return Array.isArray(u.raw_today)||Array.isArray(u.today)||Array.isArray(u.prices)})||t.find(d=>/^sensor\.(danish_energy_prices|energi_data_service|nordpool|tibber|epex|stromligning)/.test(d))||"sensor.danish_energy_prices_current_price",default_view:"chart",default_range:"both",default_window_hours:2,show_threshold_lines:!0,show_extreme_labels:!0,show_kpis:!0,show_planner:!0,show_breakdown:!0,show_periods:!0,show_legend:!0},s=r.thresholds.low||(n["input_number.energy_price_threshold_low"]?"input_number.energy_price_threshold_low":null),l=r.thresholds.medium||(n["input_number.energy_price_threshold_medium"]?"input_number.energy_price_threshold_medium":null),c=r.thresholds.high||(n["input_number.energy_price_threshold_high"]?"input_number.energy_price_threshold_high":null);return s&&(o.absolute_low_entity=s),l&&(o.absolute_medium_entity=l),c&&(o.absolute_high_entity=c),o}setConfig(e){if(!e||!e.entity)throw new Error("Please specify an energy price sensor entity.");let t=this._config||{},n=t.entity!==e.entity,r={entity:e.entity,title:e.title||"",display_language:e.display_language||"auto",default_view:e.default_view==="timeline"?"timeline":"chart",default_range:["today","tomorrow","both"].includes(e.default_range)?e.default_range:"both",default_window_hours:[1,2,3,4].includes(Number(e.default_window_hours))?Number(e.default_window_hours):2,has_explicit_window_hours:[1,2,3,4].includes(Number(e.default_window_hours)),low_ratio:typeof e.low_ratio=="number"?e.low_ratio:.25,high_ratio:typeof e.high_ratio=="number"?e.high_ratio:.66,absolute_low_entity:e.absolute_low_entity||"",absolute_medium_entity:e.absolute_medium_entity||"",absolute_high_entity:e.absolute_high_entity||"",price_level_entity:e.price_level_entity||"",cheapest_window_entity:e.cheapest_window_entity||"",in_cheapest_window_entity:e.in_cheapest_window_entity||"",absolute_low_price:typeof e.absolute_low_price=="number"?e.absolute_low_price:null,absolute_medium_price:typeof e.absolute_medium_price=="number"?e.absolute_medium_price:null,absolute_high_price:typeof e.absolute_high_price=="number"?e.absolute_high_price:null,currency_suffix:e.currency_suffix||"",show_threshold_lines:e.show_threshold_lines!==!1,show_extreme_labels:e.show_extreme_labels!==!1,show_kpis:e.show_kpis!==!1,show_planner:e.show_planner!==!1,show_breakdown:e.show_breakdown!==!1,show_periods:e.show_periods!==!1,show_legend:e.show_legend!==!1};this._config=r,!this._hasLoadedPreferences||n?(this._viewMode=r.default_view,this._rangeMode=r.default_range,this._windowHours=r.default_window_hours,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._loadPreferences(),this._hasLoadedPreferences=!0):(t.default_view!==r.default_view&&(this._viewMode=r.default_view),t.default_range!==r.default_range&&(this._rangeMode=r.default_range),t.default_window_hours!==r.default_window_hours&&(this._windowHours=r.default_window_hours)),this._lastStateSignature=null,this._hass&&this._render()}_storageKey(){return`mj_energy_price_card_prefs:${this._config?.entity||"default"}`}_loadPreferences(){try{let e=window.localStorage?.getItem(this._storageKey());if(!e)return;let t=JSON.parse(e);t&&typeof t=="object"&&((t.viewMode==="chart"||t.viewMode==="timeline")&&(this._viewMode=t.viewMode),["today","tomorrow","both"].includes(t.rangeMode)&&(this._rangeMode=t.rangeMode),[1,2,3,4].includes(Number(t.windowHours))&&(this._windowHours=Number(t.windowHours),this._hasStoredWindowHours=!0))}catch{}}_savePreferences(){try{window.localStorage?.setItem(this._storageKey(),JSON.stringify({viewMode:this._viewMode,rangeMode:this._rangeMode,windowHours:this._windowHours}))}catch{}}set hass(e){if(this._hass=e,!!this.isConnected){if(this._isScrubbing){this._hasDeferredRender=!0;return}if(this._lastStateSignature===null){let t=this._computeStateSignature();this._lastStateSignature=t,this._render();return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{if(this._hassThrottleTimerId=null,!this.isConnected||this._isScrubbing)return;let t=this._computeStateSignature();t!==this._lastStateSignature&&(this._lastStateSignature=t,this._render())},250))}}getCardSize(){return 7}getGridOptions(){return{columns:12,min_columns:6}}_resolveLinkedEntities(){let e=this._hass?.states||{},t=this._hass?.entities||null,n=this._config?.entity||"",r=this._cachedSiblingsResult;(!r||this._cachedSiblingsEntitiesRef!==t||this._cachedSiblingsEntityId!==n)&&(r=zr(this._hass,n),this._cachedSiblingsEntitiesRef=t,this._cachedSiblingsEntityId=n,this._cachedSiblingsResult=r);let a=(o,s)=>o&&e[o]?o:s&&e[s]?s:"";return{lowEntity:a(this._config?.absolute_low_entity,r.thresholds.low),mediumEntity:a(this._config?.absolute_medium_entity,r.thresholds.medium),highEntity:a(this._config?.absolute_high_entity,r.thresholds.high),priceLevelEntity:a(this._config?.price_level_entity,r.priceLevelEntity),cheapestWindowEntity:a(this._config?.cheapest_window_entity,r.cheapestWindowEntity),inCheapestWindowEntity:a(this._config?.in_cheapest_window_entity,r.inCheapestWindowEntity)}}_computeStateSignature(){if(!this._hass||!this._config.entity)return"";let e=this._hass.states[this._config.entity],t=e?.attributes||{},n=this._resolveLinkedEntities(),r=n.lowEntity?this._hass.states[n.lowEntity]?.state:"",a=n.mediumEntity?this._hass.states[n.mediumEntity]?.state:"",o=n.highEntity?this._hass.states[n.highEntity]?.state:"",s=n.priceLevelEntity?this._hass.states[n.priceLevelEntity]?.state:"",l=n.inCheapestWindowEntity?this._hass.states[n.inCheapestWindowEntity]?.state:"",c=n.cheapestWindowEntity?`${this._hass.states[n.cheapestWindowEntity]?.state}:${this._hass.states[n.cheapestWindowEntity]?.attributes?.time_window||""}`:"",d=Math.floor(Date.now()/6e4);return[e?.state,e?.last_updated,t.tomorrow_valid,t.spot_price,t.grid_tariff,t.system_tariff,t.transmission_tariff,t.electricity_tax,t.supplier_surcharge,r,a,o,s,l,c,this._hass.language,d].join("|")}_resolveThreshold(e,t,n,r){if(e&&this._hass?.states?.[e]){let o=Number(this._hass.states[e].state);if(!Number.isNaN(o)&&Number.isFinite(o))return o}let a=this._config[t];if(typeof a=="number"&&!Number.isNaN(a))return a;if(r&&n&&this._hass?.states?.[r]){let o=Number(this._hass.states[r].attributes?.[n]);if(this._hass.states[r].attributes?.[n]!=null&&!Number.isNaN(o)&&Number.isFinite(o))return o}return null}_parseRawEntries(e){if(!Array.isArray(e)||!e.length)return[];let t=e.map(r=>{if(!r||typeof r!="object")return null;let a=r.hour??r.start??r.startsAt??r.starts_at??r.start_time??r.time,o=r.price??r.value??r.total??r.price_per_kwh,s=new Date(a),l=Number(o);return Number.isNaN(s.getTime())||Number.isNaN(l)?null:{start:s,price:l}}).filter(Boolean).sort((r,a)=>r.start.getTime()-a.start.getTime()),n=t.length>=2?Math.max(15,Math.round((t[1].start.getTime()-t[0].start.getTime())/6e4)):60;return t.map(r=>({...r,intervalMinutes:n,key:r.start.toISOString()}))}_parseFlatPriceList(e,t){if(!Array.isArray(e)||!e.length)return[];let n=new Date,r=new Date(n.getFullYear(),n.getMonth(),n.getDate()+t,0,0,0,0),a=e.length>=92?15:60;return e.map((o,s)=>{let l=Number(o);if(Number.isNaN(l))return null;let c=new Date(r.getTime()+s*a*6e4);return{start:c,price:l,dayOffset:t,intervalMinutes:a,key:c.toISOString()}}).filter(Boolean)}_extractDayDatasets(e){let t=new Date,n=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),r=[],a=[];if(Array.isArray(e.raw_today)&&e.raw_today.length?r=this._parseRawEntries(e.raw_today).map(s=>({...s,dayOffset:0})):Array.isArray(e.today)&&e.today.length&&(r=this._parseFlatPriceList(e.today,0)),(e.tomorrow_valid===void 0?!0:!!e.tomorrow_valid)&&(Array.isArray(e.raw_tomorrow)&&e.raw_tomorrow.length?a=this._parseRawEntries(e.raw_tomorrow).map(s=>({...s,dayOffset:1})):Array.isArray(e.tomorrow)&&e.tomorrow.length&&(a=this._parseFlatPriceList(e.tomorrow,1))),!r.length){let s=Array.isArray(e.prices)?e.prices:Array.isArray(e.data)?e.data:null;if(s&&s.length){let l=this._parseRawEntries(s);r=l.filter(c=>ln(c.start,t)).map(c=>({...c,dayOffset:0})),a=l.filter(c=>ln(c.start,n)).map(c=>({...c,dayOffset:1}))}}return{todayRawSlots:r,tomorrowRawSlots:a,hasTomorrow:a.length>0}}_classifyDaySlots(e,t){if(!e.length)return{slots:[],minSlot:null,maxSlot:null,averagePrice:null,isExtremeDay:!1};let n=e[0],r=e[0],a=0;for(let d of e)a+=d.price,d.price<n.price&&(n=d),d.price>r.price&&(r=d);let o=a/e.length,s=r.price-n.price,l=t.high!==null&&n.price>=t.high&&r.price>=t.high,c=e.map(d=>{let u=d.key===n.key,p=d.key===r.key,h="medium";if(l&&p)h="extreme";else if(t.low!==null&&d.price<=t.low)h="low";else if(t.high!==null&&d.price>=t.high)h="high";else{let m=s>0?(d.price-n.price)/s:0;m<=this._config.low_ratio?h="low":m<=this._config.high_ratio?h="medium":h="high",t.medium!==null&&d.price>=t.medium&&h==="low"&&(h="medium")}return{...d,tier:h,isLowest:u,isHighest:p}});return{slots:c,minSlot:c.find(d=>d.isLowest)||c[0],maxSlot:c.find(d=>d.isHighest)||c[0],averagePrice:o,isExtremeDay:l}}_findBestUpcomingWindow(e,t,n){let r=t>0?e.filter(m=>m.start.getTime()+m.intervalMinutes*6e4>t):e;if(!r.length)return null;let a=r[0].intervalMinutes||60,o=Math.max(1,Math.round(n*60/a));if(r.length<o)return null;let s=-1,l=1/0;for(let m=0;m<=r.length-o;m+=1){let g=0,f=!0;for(let b=0;b<o;b+=1){let v=r[m+b];if(g+=v.price,b>0){let w=r[m+b-1],x=w.intervalMinutes*6e4,S=v.start.getTime()-w.start.getTime();if(Math.abs(S-x)>6e4){f=!1;break}}}if(!f)continue;let _=g/o;_<l&&(l=_,s=m)}if(s<0)return null;let c=r.slice(s,s+o),d=c[0],u=c[c.length-1],p=new Date(u.start.getTime()+u.intervalMinutes*6e4),h=c.map(m=>m.price);return{id:"best_window",kind:"best_window",tier:d.tier,dayOffset:d.dayOffset,start:d.start,end:p,averagePrice:l,minPrice:Math.min(...h),maxPrice:Math.max(...h),slots:c,keys:new Set(c.map(m=>m.key)),firstKey:d.key}}_groupUpcomingPeriods(e,t){let n=t>0?e.filter(a=>a.start.getTime()+a.intervalMinutes*6e4>t):e;if(!n.length)return[];let r=[];for(let a of n){let o=r[r.length-1];o&&o.tier===a.tier&&o.dayOffset===a.dayOffset?(o.slots.push(a),o.end=new Date(a.start.getTime()+a.intervalMinutes*6e4),o.priceSum+=a.price,o.minPrice=Math.min(o.minPrice,a.price),o.maxPrice=Math.max(o.maxPrice,a.price)):r.push({tier:a.tier,dayOffset:a.dayOffset,start:a.start,end:new Date(a.start.getTime()+a.intervalMinutes*6e4),slots:[a],priceSum:a.price,minPrice:a.price,maxPrice:a.price})}return r.slice(0,8).map(a=>({...a,id:`period:${a.start.toISOString()}:${a.end.toISOString()}`,kind:"period",averagePrice:a.priceSum/a.slots.length,keys:new Set(a.slots.map(o=>o.key))}))}_tierColorCss(e){switch(e){case"low":return"var(--energy-tier-low, var(--success-color, #43a047))";case"medium":return"var(--energy-tier-medium, var(--warning-color, #ffa600))";case"high":return"var(--energy-tier-high, var(--error-color, #db4437))";case"extreme":return"var(--energy-tier-extreme, #c026d3)";default:return"var(--primary-color)"}}_computeIndexSpanForKeys(e,t){if(!t||!t.size||!e.length)return null;let n=-1,r=-1;return e.forEach((a,o)=>{t.has(a.key)&&(n===-1&&(n=o),r=o)}),n===-1?null:{startIndex:n,endIndex:r}}_renderChartSvg(e,t,n,r,a,o,s,l){let _=e.map(I=>I.price),b=Math.min(..._,0),v=Math.max(..._,.5),w=b<0?Math.floor(b*2)/2:0,x=Math.ceil((v+.35)*2)/2,S=Math.max(.5,x-w),A=I=>216-(I-w)/S*174,k=A(0),$=4,E=[];for(let I=0;I<=$;I+=1){let B=w+S*I/$,te=A(B);E.push(`
        <line x1="42" y1="${te.toFixed(1)}" x2="600" y2="${te.toFixed(1)}" class="grid-line ${Math.abs(B)<.001?"zero-line":""}" />
        <text x="36" y="${(te+3.5).toFixed(1)}" text-anchor="end" class="axis-label">${Ne(B,s,this._hass)}</text>
      `)}let T=[];this._config.show_threshold_lines&&o&&[{value:o.low,tier:"low"},{value:o.medium,tier:"medium"},{value:o.high,tier:"high"}].forEach(B=>{if(typeof B.value=="number"&&B.value>=w&&B.value<=x){let te=A(B.value),ge=this._tierColorCss(B.tier);T.push(`
            <line
              x1="42"
              y1="${te.toFixed(1)}"
              x2="600"
              y2="${te.toFixed(1)}"
              stroke="${ge}"
              class="threshold-line"
            />
            <text
              x="604"
              y="${(te+3.2).toFixed(1)}"
              fill="${ge}"
              class="threshold-label"
            >${Ne(B.value,s,this._hass)}</text>
          `)}});let P=e.length,L=558/Math.max(1,P),R=P>96?.4:P>48?.8:P>36?1.5:P>24?2.5:4,C=Math.max(1.2,L-R);this._chartGeometry={svgWidth:640,paddingLeft:42,paddingRight:40,plotWidth:558,slotCount:P};let D="",H="",N=null;for(let I=1;I<e.length;I+=1)if(e[I].dayOffset!==e[I-1].dayOffset){N=42+I*L;let B=600-N;D=`
          <rect
            x="${N.toFixed(1)}"
            y="42"
            width="${Math.max(0,B).toFixed(1)}"
            height="174"
            class="tomorrow-shade"
          />
        `,H=`
          <line x1="${N.toFixed(1)}" y1="32" x2="${N.toFixed(1)}" y2="216" class="midnight-line" />
          <text x="${(N+6).toFixed(1)}" y="12" class="day-divider-label">${se("status.tomorrow",s)}</text>
        `;break}let F="",G=this._computeIndexSpanForKeys(e,n?.keys),W=null;if(G&&this._config.show_planner){let I=42+G.startIndex*L,B=(G.endIndex-G.startIndex+1)*L,te=Math.min(578,Math.max(64,I+B/2));N!==null&&Math.abs(te-(N+26))<36&&(te=I+B/2),W=te,F=`
        <g class="best-window-overlay">
          <rect
            x="${I.toFixed(1)}"
            y="42"
            width="${B.toFixed(1)}"
            height="174"
            rx="4"
            class="best-window-band"
          />
          <rect
            x="${I.toFixed(1)}"
            y="42"
            width="${B.toFixed(1)}"
            height="3.5"
            rx="1.5"
            class="best-window-cap"
          />
          <text
            x="${te.toFixed(1)}"
            y="${24 .toFixed(1)}"
            text-anchor="middle"
            class="best-window-label"
          >${se("planner.badge",s)}</text>
        </g>
      `}let V="",J=r?.keys||null,ae=this._computeIndexSpanForKeys(e,J);if(ae&&r){let I=42+ae.startIndex*L,B=(ae.endIndex-ae.startIndex+1)*L,te=r.kind==="best_window"?"var(--primary-color)":this._tierColorCss(r.tier);V=`
        <g class="selected-period-group">
          <rect
            x="${I.toFixed(1)}"
            y="42"
            width="${B.toFixed(1)}"
            height="174"
            rx="5"
            fill="${te}"
            stroke="${te}"
            class="selected-period-band"
          />
          <rect
            x="${I.toFixed(1)}"
            y="42"
            width="${B.toFixed(1)}"
            height="4"
            rx="2"
            fill="${te}"
            class="selected-period-cap"
          />
        </g>
      `}let U=[],j=[],Z=[],de=[],ve="",ye=null,we=e.reduce((I,B)=>I+(B.intervalMinutes||60)/60,0),xe=we>36?6:we>24?4:3,z=!!(J&&J.size);e.forEach((I,B)=>{let te=I.start.getTime(),ge=te+I.intervalMinutes*6e4,ee=ge<=t,he=te<=t&&t<ge,K=!z&&!!a&&I.key===a,X=z&&J.has(I.key),le=z&&!J.has(I.key),be=42+B*L+R/2,Se=42+(B+.5)*L;K&&(ye=Se);let $e=A(I.price),Ee=Math.min($e,k),Be=Math.max(2,Math.abs(k-$e)),Ie=Math.min(4,C/2,Be/2);if(U.push(`
        <g class="bar-group" data-slot-key="${I.key}" tabindex="0" role="button" aria-label="${ji(I.start,I.intervalMinutes)} ${Ne(I.price,s,this._hass)}">
          <title>${ji(I.start,I.intervalMinutes)} \xB7 ${Ne(I.price,s,this._hass)} ${l} (${se(`tier.${I.tier}`,s)})</title>
          <rect x="${(42+B*L).toFixed(1)}" y="42" width="${L.toFixed(1)}" height="174" fill="transparent" />
          <rect
            data-bar-key="${I.key}"
            data-center-x="${Se.toFixed(1)}"
            x="${be.toFixed(1)}"
            y="${Ee.toFixed(1)}"
            width="${C.toFixed(1)}"
            height="${Be.toFixed(1)}"
            rx="${Ie.toFixed(1)}"
            fill="${this._tierColorCss(I.tier)}"
            class="price-bar ${ee?"is-past":""} ${K?"is-selected":""} ${he?"is-current":""} ${X?"is-period-active":""} ${le?"is-period-dimmed":""}"
          />
        </g>
      `),he){let Ae=Math.min(1,Math.max(0,(t-te)/(ge-te))),je=42+(B+Ae)*L;ve=`
          <line x1="${je.toFixed(1)}" y1="36" x2="${je.toFixed(1)}" y2="216" class="now-line" />
          <circle cx="${je.toFixed(1)}" cy="${36 .toFixed(1)}" r="3.5" class="now-dot" />
        `}if(I.isLowest||I.isHighest){let Ae=Math.max(47,Ee-5),je=Ne(I.price,s,this._hass),Ve=Math.min(586,Math.max(56,Se)),He=Math.max(37,Ae-7);for(let at of de)Math.abs(at.x-Ve)<34&&Math.abs(at.y-He)<12&&(He=Math.max(12,at.y-12));W!==null&&Math.abs(W-Ve)<34&&Math.abs(24-He)<11&&(He=Math.min(38,Ae-6)),de.push({x:Ve,y:He}),Z.push(`
          <circle cx="${Se.toFixed(1)}" cy="${Ae.toFixed(1)}" r="3" fill="${this._tierColorCss(I.tier)}" class="extreme-marker" />
          ${this._config.show_extreme_labels?`<text x="${Ve.toFixed(1)}" y="${He.toFixed(1)}" text-anchor="middle" fill="${this._tierColorCss(I.tier)}" class="extreme-value-label">${je}</text>`:""}
        `)}I.start.getMinutes()===0&&I.start.getHours()%xe===0&&j.push(`
          <text x="${Se.toFixed(1)}" y="236" text-anchor="middle" class="axis-label">${Tt(I.start.getHours())}</text>
        `)});let me=!z&&!!this._selectedSlotKey&&ye!==null,ke=ye!==null?ye.toFixed(1):42,Te=`
      <line
        x1="${ke}"
        y1="36"
        x2="${ke}"
        y2="216"
        class="scrub-line ${me?"":"is-hidden"}"
      />
    `;return`
      <svg viewBox="0 0 640 244" class="price-svg" preserveAspectRatio="none">
        ${D}
        ${E.join("")}
        ${F}
        ${V}
        ${T.join("")}
        ${H}
        ${U.join("")}
        ${ve}
        ${Te}
        ${Z.join("")}
        ${j.join("")}
      </svg>
    `}_renderTimelineRow(e,t,n,r,a,o,s){if(!t||!t.slots.length)return"";let l=!!(a&&a.size),c=t.slots.map(u=>{let p=u.start.getTime(),h=p+u.intervalMinutes*6e4,m=h<=n,g=p<=n&&n<h,f=!l&&!!o&&u.key===o,_=this._config.show_planner&&r&&r.has(u.key),b=l&&a.has(u.key),v=l&&!a.has(u.key);return`
          <div
            class="timeline-segment ${m?"is-past":""} ${g?"is-current":""} ${f?"is-selected":""} ${_?"is-best-window":""} ${b?"is-period-active":""} ${v?"is-period-dimmed":""}"
            data-slot-key="${u.key}"
            style="background-color: ${this._tierColorCss(u.tier)};"
            title="${ji(u.start,u.intervalMinutes)} \xB7 ${Ne(u.price,s,this._hass)}"
            aria-label="${ji(u.start,u.intervalMinutes)} ${Ne(u.price,s,this._hass)}"
          >
            ${u.isLowest?'<span class="segment-pin pin-low"></span>':""}
            ${u.isHighest?'<span class="segment-pin pin-high"></span>':""}
          </div>
        `}).join(""),d=["00","03","06","09","12","15","18","21","24"].map(u=>`<span>${u}</span>`).join("");return`
      <div class="timeline-day">
        <div class="timeline-day-header">
          <span class="timeline-day-title">${e}</span>
          <span class="timeline-day-range">
            ${Ne(t.minSlot.price,s,this._hass)} \u2013 ${Ne(t.maxSlot.price,s,this._hass)}
          </span>
        </div>
        <div class="timeline-ribbon" data-day-offset="${t.slots[0].dayOffset}">${c}</div>
        <div class="timeline-ticks">${d}</div>
      </div>
    `}_buildInspectBarHtml(e,t=null){let n=this._renderContext;if(!n)return"";let{currentSlot:r,bestWindow:a,language:o,currencySuffix:s,nowDate:l}=n;if(t){let p=Fi(t.start,l,o),m=!ln(t.start,new Date(t.end.getTime()-1e3))?`${p} ${ri(t.start)} - ${Fi(new Date(t.end.getTime()-1e3),l,o)} ${ri(t.end)}`:`${p} ${nc(t.start,t.end)}`,g=t.kind==="best_window"?"var(--primary-color)":this._tierColorCss(t.tier),f=t.kind==="best_window"?se("inspect.best_window_tag",o):se(`tier.${t.tier}`,o),_=t.slots.length>1?`(${Ne(t.minPrice,o,this._hass)} \u2013 ${Ne(t.maxPrice,o,this._hass)})`:"";return`
        <div class="inspect-main">
          <span class="inspect-dot" style="background-color: ${g};"></span>
          <span class="inspect-time">${m}</span>
          <span class="inspect-price">${se("planner.average_prefix",o)} ${Ne(t.averagePrice,o,this._hass)} ${s}</span>
          ${_?`<span class="inspect-range">${_}</span>`:""}
          <span class="inspect-tag">${f}</span>
        </div>
        <button type="button" class="reset-btn" data-reset-now="true">${se("inspect.reset_now",o)}</button>
      `}if(!e)return"";let c=!!this._selectedSlotKey,d=Fi(e.start,l,o),u=[];return e.isLowest&&u.push(se("inspect.lowest_tag",o)),e.isHighest&&u.push(se("inspect.highest_tag",o)),this._config.show_planner&&a?.keys?.has(e.key)&&u.push(se("inspect.best_window_tag",o)),`
      <div class="inspect-main">
        <span class="inspect-dot" style="background-color: ${this._tierColorCss(e.tier)};"></span>
        <span class="inspect-time">${d} ${ji(e.start,e.intervalMinutes)}</span>
        <span class="inspect-price">${Ne(e.price,o,this._hass)} ${s}</span>
        ${u.map(p=>`<span class="inspect-tag">${p}</span>`).join("")}
      </div>
      ${c?`<button type="button" class="reset-btn" data-reset-now="true">${se("inspect.reset_now",o)}</button>`:""}
    `}_clearPeriodHighlightInDom(){let e=this.shadowRoot;if(!e)return;this._selectedPeriodId=null;let t=e.querySelector(".selected-period-group");t&&t.remove(),e.querySelectorAll(".is-period-active, .is-period-dimmed").forEach(n=>{n.classList.remove("is-period-active","is-period-dimmed")}),e.querySelectorAll(".period-chip.active, .planner-bar.active, .kpi-tile.active").forEach(n=>{n.classList.remove("active")})}_updateSelectionDom(e,{lock:t=!0}={}){let n=this.shadowRoot,r=this._renderContext;if(!n||!r)return;this._selectedPeriodId&&this._clearPeriodHighlightInDom(),this._selectedSlotKey=e,t&&(this._lockedSlotKey=e);let a=!!e,o=e&&(r.visibleSlots.find(d=>d.key===e)||r.allSlots.find(d=>d.key===e))||r.defaultSlot;if(!o)return;let s=n.querySelector("[data-inspect-bar]");if(s){s.innerHTML=this._buildInspectBarHtml(o,null);let d=s.querySelector("[data-reset-now]");d&&d.addEventListener("click",()=>{this._updateSelectionDom(null,{lock:!0})})}let l=null;n.querySelectorAll("[data-bar-key]").forEach(d=>{let u=a&&d.getAttribute("data-bar-key")===o.key;d.classList.toggle("is-selected",u),u&&(l=d.getAttribute("data-center-x"))});let c=n.querySelector(".scrub-line");c&&(a&&l!==null?(c.setAttribute("x1",l),c.setAttribute("x2",l),c.classList.remove("is-hidden")):c.classList.add("is-hidden")),n.querySelectorAll(".timeline-segment").forEach(d=>{let u=a&&d.getAttribute("data-slot-key")===o.key;d.classList.toggle("is-selected",u)}),n.querySelectorAll(".kpi-tile[data-slot-key]").forEach(d=>{let u=a&&d.getAttribute("data-slot-key")===o.key;d.classList.toggle("active",u)})}_render(){try{this._renderInternal()}catch(e){this.shadowRoot&&(this.shadowRoot.innerHTML=`
          <ha-card>
            <div style="padding: 16px; color: var(--error-color, #db4437); font-size: 13px;">
              Energy price card render error: ${String(e?.message||e)}
            </div>
          </ha-card>
        `)}}_renderPriceBreakdown(e,t,n){if(!this._config.show_breakdown||!e||typeof e!="object")return"";let r=v=>{if(v==null||v==="")return null;let w=Number(v);return Number.isNaN(w)||!Number.isFinite(w)?null:w},a=r(e.spot_price),o=r(e.grid_tariff),s=r(e.system_tariff),l=r(e.transmission_tariff),c=r(e.electricity_tax),d=r(e.supplier_surcharge),p=s!==null||l!==null?(s||0)+(l||0):null,h=String(e.charge_owner||"").trim(),m=h?`${se("breakdown.grid_tariff",t)} (${h})`:se("breakdown.grid_tariff",t),g=[];if(a!==null&&g.push({label:se("breakdown.spot",t),value:a,color:a<0?"var(--energy-tier-low, var(--success-color, #43a047))":"var(--primary-color)"}),o!==null&&Math.abs(o)>1e-4&&g.push({label:m,value:o,color:"#009688"}),p!==null&&Math.abs(p)>1e-4&&g.push({label:se("breakdown.system_transmission",t),value:p,color:"#7e57c2"}),c!==null&&Math.abs(c)>1e-4&&g.push({label:se("breakdown.electricity_tax",t),value:c,color:"#fb8c00"}),d!==null&&Math.abs(d)>1e-4&&g.push({label:se("breakdown.surcharge",t),value:d,color:"#78909c"}),g.length<2)return"";let f=g.reduce((v,w)=>v+Math.max(0,w.value),0),_=f>0?g.filter(v=>v.value>0).map(v=>`
                <div
                  class="breakdown-segment"
                  style="width: ${(v.value/f*100).toFixed(2)}%; background-color: ${v.color};"
                  title="${y(v.label)}: ${Ne(v.value,t,this._hass)} ${y(n)}"
                ></div>
              `).join(""):"",b=[];return e.price_area&&b.push(y(e.price_area)),typeof e.vat_included=="boolean"&&b.push(se(e.vat_included?"breakdown.vat_included":"breakdown.vat_excluded",t)),`
      <div class="breakdown-card">
        <div class="breakdown-header">
          <span class="breakdown-title">${se("breakdown.title",t)}</span>
          ${b.length?`<span class="breakdown-meta">${b.join(" \xB7 ")}</span>`:""}
        </div>
        ${_?`<div class="breakdown-bar">${_}</div>`:""}
        <div class="breakdown-items">
          ${g.map(v=>`
            <span class="breakdown-item">
              <span class="breakdown-dot" style="background-color: ${v.color};"></span>
              <span class="breakdown-label">${y(v.label)}</span>
              <span class="breakdown-val ${v.value<0?"is-negative":""}">${Ne(v.value,t,this._hass)}</span>
            </span>
          `).join("")}
        </div>
      </div>
    `}_renderInternal(){if(!this.shadowRoot||!this._hass)return;let e=tc(this._config,this._hass),t=this._hass.states[this._config.entity],n=this._config.title||se("card.default_title",e);if(!t||t.state==="unavailable"||t.state==="unknown"){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${se("status.unavailable",e)}</div>
          </div>
        </ha-card>
        <style>
          .empty-state {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 20px;
            color: var(--secondary-text-color);
          }
        </style>
      `;return}let r=t.attributes||{},a=this._resolveLinkedEntities(),o=this._config.currency_suffix||r.unit_of_measurement||se("unit.currency_per_kwh",e);if(!this._hasStoredWindowHours&&!this._hasAppliedEntityDefaultWindow&&!this._config.has_explicit_window_hours&&a.cheapestWindowEntity){let I=Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours));[1,2,3,4].includes(I)&&(this._windowHours=I,this._hasAppliedEntityDefaultWindow=!0)}let s={low:this._resolveThreshold(a.lowEntity,"absolute_low_price","low_threshold",a.priceLevelEntity),medium:this._resolveThreshold(a.mediumEntity,"absolute_medium_price","medium_threshold",a.priceLevelEntity),high:this._resolveThreshold(a.highEntity,"absolute_high_price","high_threshold",a.priceLevelEntity)},{todayRawSlots:l,tomorrowRawSlots:c,hasTomorrow:d}=this._extractDayDatasets(r),u=this._classifyDaySlots(l,s),p=this._classifyDaySlots(c,s),h=[...u.slots,...p.slots],m=new Date,g=m.getTime(),f=h.find(I=>I.start.getTime()<=g&&g<I.start.getTime()+I.intervalMinutes*6e4)||u.slots[0],_=this._rangeMode==="tomorrow"&&!d?"today":this._rangeMode,b=u.slots;_==="tomorrow"&&d?b=p.slots:_==="both"&&d&&(b=h);let v=new Set(b.map(I=>I.key));if(this._selectedSlotKey&&!v.has(this._selectedSlotKey)&&(this._selectedSlotKey=null,this._lockedSlotKey=null),!b.length){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${se("status.unavailable",e)}</div>
          </div>
        </ha-card>
        <style>
          .empty-state {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 20px;
            color: var(--secondary-text-color);
          }
        </style>
      `;return}let w=b.some(I=>I.tier==="extreme"),x=_==="tomorrow"?0:g,S=this._findBestUpcomingWindow(b,x,this._windowHours),A=this._groupUpcomingPeriods(b,x),k=new Map;S&&k.set(S.id,S),A.forEach(I=>{k.set(I.id,I)});let $=this._selectedPeriodId&&k.get(this._selectedPeriodId)||null;this._selectedPeriodId&&!$&&(this._selectedPeriodId=null);let E=f&&v.has(f.key)&&f||b[0],T=this._selectedSlotKey&&b.find(I=>I.key===this._selectedSlotKey)||E;this._renderContext={allSlots:h,visibleSlots:b,todaySlots:u.slots,tomorrowSlots:p.slots,currentSlot:f,defaultSlot:E,bestWindow:S,language:e,currencySuffix:o,nowDate:m};let P=Number(t.state),L=Number.isNaN(P)?f?.price:P,R=a.priceLevelEntity?String(this._hass.states[a.priceLevelEntity]?.state||"").toLowerCase():"",C=["low","medium","high","extreme"].includes(R)?R:f?f.tier:"medium",D=b.length?b.reduce((I,B)=>B.price<I.price?B:I,b[0]):null,H=b.length?b.reduce((I,B)=>B.price>I.price?B:I,b[0]):null,N=b.length?b.reduce((I,B)=>I+B.price,0)/b.length:null,F=b.filter(I=>I.start.getTime()+I.intervalMinutes*6e4>g),G=F.length?F.reduce((I,B)=>B.price<I.price?B:I,F[0]):null,W=_==="both"&&d,V=I=>{let B=ji(I.start,I.intervalMinutes);return W?`${Fi(I.start,m,e)} ${B}`:B},J=S?Fi(S.start,m,e):"",ae=S&&!ln(S.start,new Date(S.end.getTime()-1e3)),U=S?ae?`${J} ${ri(S.start)} - ${Fi(new Date(S.end.getTime()-1e3),m,e)} ${ri(S.end)}`:`${J} ${ri(S.start)} - ${ri(S.end)}`:"",j=this._viewMode==="chart"?`
          <div class="chart-wrapper">
            ${this._renderChartSvg(b,g,S,$,this._selectedSlotKey,s,e,o)}
          </div>
        `:`
          <div class="timeline-wrapper">
            ${_!=="tomorrow"?this._renderTimelineRow(se("status.today",e),u,g,S?.keys,$?.keys,this._selectedSlotKey,e):""}
            ${_!=="today"&&d?this._renderTimelineRow(se("status.tomorrow",e),p,g,S?.keys,$?.keys,this._selectedSlotKey,e):""}
          </div>
        `,Z=I=>!!(I&&!$&&this._selectedSlotKey===I.key),de=this._config.show_kpis?`
        <div class="kpi-grid">
          ${D?`
            <button type="button" class="kpi-tile ${Z(D)?"active":""}" data-slot-key="${D.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-down-bold-circle-outline" style="color: ${this._tierColorCss(D.tier)};"></ha-icon>
                <span>${se("kpi.lowest",e)}</span>
              </div>
              <div class="kpi-value">${Ne(D.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${V(D)}</div>
            </button>
          `:""}
          ${H?`
            <button type="button" class="kpi-tile ${Z(H)?"active":""}" data-slot-key="${H.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-up-bold-circle-outline" style="color: ${this._tierColorCss(H.tier)};"></ha-icon>
                <span>${se("kpi.highest",e)}</span>
              </div>
              <div class="kpi-value">${Ne(H.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${V(H)}</div>
            </button>
          `:""}
          ${_!=="tomorrow"&&G?`
            <button type="button" class="kpi-tile ${Z(G)?"active":""}" data-slot-key="${G.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:clock-check-outline" style="color: ${this._tierColorCss(G.tier)};"></ha-icon>
                <span>${se("kpi.remaining_lowest",e)}</span>
              </div>
              <div class="kpi-value">${Ne(G.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${V(G)}</div>
            </button>
          `:N!==null?`
            <div class="kpi-tile static">
              <div class="kpi-label">
                <ha-icon icon="mdi:chart-line-variant"></ha-icon>
                <span>${se("kpi.average",e)}</span>
              </div>
              <div class="kpi-value">${Ne(N,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${se(_==="tomorrow"?"status.tomorrow":"status.today",e)}</div>
            </div>
          `:""}
        </div>
      `:"",ve=a.cheapestWindowEntity?Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours)):null,ye=!!(a.inCheapestWindowEntity&&this._hass.states[a.inCheapestWindowEntity]?.state==="on")&&(!ve||ve===this._windowHours),we=!!(S&&f&&S.keys?.has(f.key)),xe=ye||we,z=this._config.show_planner?`
        <div class="planner-bar ${this._selectedPeriodId==="best_window"?"active":""} ${xe?"is-live-now":""}">
          <div class="planner-left">
            <div class="planner-title">
              <ha-icon icon="${xe?"mdi:leaf":"mdi:washing-machine"}"></ha-icon>
              <span>${se("planner.label",e)}</span>
              ${xe?`<span class="planner-active-badge">${se("planner.active_now",e)}</span>`:""}
            </div>
            <button type="button" class="planner-result" ${S?'data-period-id="best_window"':"disabled"}>
              ${S?`${U} (${se("planner.average_prefix",e)} ${Ne(S.averagePrice,e,this._hass)} ${o})`:se("planner.no_window",e)}
            </button>
          </div>
          <div class="duration-pills">
            ${[1,2,3,4].map(I=>`
              <button type="button" class="dur-btn ${this._windowHours===I?"active":""}" data-window-hours="${I}">
                ${I}${se("unit.hour_short",e)}
              </button>
            `).join("")}
          </div>
        </div>
      `:"",me=this._renderPriceBreakdown(r,e,o),ke=this._config.show_periods&&A.length?`
        <div class="periods-list">
          <div class="periods-title">${se("blocks.upcoming_title",e)}</div>
          <div class="periods-grid">
            ${A.map(I=>{let B=this._selectedPeriodId===I.id,te=_==="both"&&d?`${I.dayOffset===0?se("status.today",e):se("status.tomorrow",e)} `:"";return`
                  <button
                    type="button"
                    class="period-chip ${B?"active":""}"
                    data-period-id="${I.id}"
                  >
                    <span class="period-dot" style="background-color: ${this._tierColorCss(I.tier)};"></span>
                    <span class="period-text">
                      <span class="period-time">${te}${ri(I.start)}\u2013${ri(I.end)}</span>
                      <span class="period-meta">${se(`tier.${I.tier}`,e)} \xB7 ${se("planner.average_prefix",e)} ${Ne(I.averagePrice,e,this._hass)}</span>
                    </span>
                  </button>
                `}).join("")}
          </div>
        </div>
      `:"",Te=this._config.show_legend?`
        <div class="legend-row">
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("low")};"></span>
            ${se("legend.cheap",e)}${s.low!==null?` <= ${Ne(s.low,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("medium")};"></span>
            ${se("legend.medium",e)}${s.medium!==null?` >= ${Ne(s.medium,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("high")};"></span>
            ${se("legend.expensive",e)}${s.high!==null?` >= ${Ne(s.high,e,this._hass)}`:""}
          </span>
          ${w?`
            <span class="legend-item">
              <span class="legend-dot" style="background-color: ${this._tierColorCss("extreme")};"></span>
              ${se("legend.extreme",e)}
            </span>
          `:""}
        </div>
      `:"";this.shadowRoot.innerHTML=`
      <ha-card>
        <div class="card-content">
          <div class="header-row">
            <div class="header-left">
              <div class="title-line">
                <ha-icon icon="mdi:flash" class="title-icon" style="color: ${this._tierColorCss(C)};"></ha-icon>
                <span class="card-title">${n}</span>
              </div>
              <div class="now-price-line">
                <span class="now-price">${Ne(L,e,this._hass)}</span>
                <span class="now-unit">${o}</span>
                <span class="tier-pill" style="background-color: color-mix(in srgb, ${this._tierColorCss(C)} 18%, transparent); color: ${this._tierColorCss(C)};">
                  ${se(`tier.${C}`,e)}
                </span>
              </div>
            </div>
            <div class="segmented-control" role="tablist">
              <button type="button" class="seg-btn ${this._viewMode==="chart"?"active":""}" data-view="chart">
                <ha-icon icon="mdi:chart-bar"></ha-icon>
                <span>${se("view.chart",e)}</span>
              </button>
              <button type="button" class="seg-btn ${this._viewMode==="timeline"?"active":""}" data-view="timeline">
                <ha-icon icon="mdi:view-week-outline"></ha-icon>
                <span>${se("view.timeline",e)}</span>
              </button>
            </div>
          </div>

          <div class="controls-row">
            <div class="range-pills">
              <button type="button" class="pill-btn ${_==="today"?"active":""}" data-range="today">
                ${se("status.today",e)}
              </button>
              <button type="button" class="pill-btn ${_==="tomorrow"?"active":""} ${d?"":"disabled"}" data-range="tomorrow" ${d?"":"disabled"}>
                ${se("status.tomorrow",e)}
              </button>
              <button type="button" class="pill-btn ${_==="both"?"active":""}" data-range="both">
                ${se("status.both_days",e)}
              </button>
            </div>
            ${d?"":`<span class="pending-note">${se("status.tomorrow_pending",e)}</span>`}
          </div>

          ${T||$?`<div class="inspect-bar" data-inspect-bar>${this._buildInspectBarHtml(T,$)}</div>`:""}

          ${j}
          ${de}
          ${z}
          ${me}
          ${ke}
          ${Te}
        </div>
      </ha-card>
      <style>
        :host {
          display: block;
          --energy-tier-low: var(--success-color, #43a047);
          --energy-tier-medium: var(--warning-color, #ffa600);
          --energy-tier-high: var(--error-color, #db4437);
          --energy-tier-extreme: #c026d3;
        }
        ha-card {
          overflow: hidden;
        }
        .card-content {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          flex-wrap: wrap;
        }
        .header-left {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .title-line {
          display: flex;
          align-items: center;
          gap: 6px;
          color: var(--secondary-text-color);
          font-size: 13px;
          font-weight: 500;
        }
        .title-icon {
          --mdc-icon-size: 18px;
        }
        .now-price-line {
          display: flex;
          align-items: baseline;
          gap: 6px;
          flex-wrap: wrap;
        }
        .now-price {
          font-size: 28px;
          font-weight: 600;
          line-height: 1.1;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .now-unit {
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        .tier-pill {
          font-size: 12px;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: 999px;
          margin-left: 4px;
        }
        .segmented-control {
          display: inline-flex;
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
          padding: 3px;
          border-radius: 10px;
          gap: 2px;
        }
        .seg-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          padding: 6px 10px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .seg-btn ha-icon {
          --mdc-icon-size: 16px;
        }
        .seg-btn.active {
          background: var(--card-background-color, #fff);
          color: var(--primary-text-color);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
        }
        .controls-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .range-pills {
          display: inline-flex;
          gap: 6px;
        }
        .pill-btn,
        .dur-btn {
          appearance: none;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          padding: 5px 11px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .pill-btn.active,
        .dur-btn.active {
          background: color-mix(in srgb, var(--primary-color) 16%, transparent);
          border-color: var(--primary-color);
          color: var(--primary-color);
          font-weight: 600;
        }
        .pill-btn.disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .pending-note {
          font-size: 11.5px;
          color: var(--secondary-text-color);
        }
        .inspect-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
          padding: 8px 12px;
          border-radius: 10px;
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          font-size: 13px;
        }
        .inspect-main {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .inspect-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .inspect-time {
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .inspect-price {
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .inspect-range {
          font-size: 12px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .inspect-tag {
          font-size: 11px;
          font-weight: 500;
          padding: 2px 7px;
          border-radius: 999px;
          background: color-mix(in srgb, var(--primary-color) 14%, transparent);
          color: var(--primary-color);
        }
        .reset-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--primary-color);
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          padding: 2px 4px;
        }
        .chart-wrapper {
          width: 100%;
          user-select: none;
          touch-action: pan-y;
          -webkit-user-select: none;
        }
        .price-svg {
          width: 100%;
          height: 244px;
          display: block;
          overflow: visible;
          cursor: ew-resize;
        }
        .tomorrow-shade {
          fill: var(--secondary-text-color);
          fill-opacity: 0.045;
          pointer-events: none;
        }
        .grid-line {
          stroke: var(--divider-color, rgba(127, 127, 127, 0.2));
          stroke-width: 1;
          stroke-dasharray: 2 3;
        }
        .zero-line {
          stroke-dasharray: none;
          stroke-opacity: 0.7;
        }
        .threshold-line {
          stroke-width: 1.1;
          stroke-dasharray: 4 4;
          stroke-opacity: 0.55;
          pointer-events: none;
        }
        .threshold-label {
          font-size: 9.5px;
          font-weight: 600;
          opacity: 0.85;
          font-variant-numeric: tabular-nums;
          pointer-events: none;
        }
        .axis-label {
          fill: var(--secondary-text-color);
          font-size: 10.5px;
          font-variant-numeric: tabular-nums;
        }
        .midnight-line {
          stroke: var(--primary-text-color);
          stroke-opacity: 0.3;
          stroke-width: 1;
          stroke-dasharray: 4 3;
        }
        .day-divider-label {
          fill: var(--secondary-text-color);
          font-size: 10.5px;
          font-weight: 600;
        }
        .best-window-band {
          fill: color-mix(in srgb, var(--primary-color) 13%, transparent);
          stroke: color-mix(in srgb, var(--primary-color) 40%, transparent);
          stroke-width: 1;
          stroke-dasharray: 3 3;
        }
        .best-window-cap {
          fill: var(--primary-color);
        }
        .best-window-label {
          fill: var(--primary-color);
          font-size: 9.5px;
          font-weight: 700;
          pointer-events: none;
        }
        .selected-period-band {
          fill-opacity: 0.18;
          stroke-width: 1.5;
          stroke-opacity: 0.75;
          pointer-events: none;
        }
        .selected-period-cap {
          pointer-events: none;
        }
        .bar-group {
          cursor: pointer;
          outline: none;
        }
        .price-bar {
          transition: opacity 0.15s ease, filter 0.15s ease;
        }
        .price-bar.is-past {
          opacity: 0.36;
        }
        .price-bar.is-current {
          filter: brightness(1.06);
        }
        .price-bar.is-selected {
          opacity: 1;
          stroke: var(--primary-text-color);
          stroke-width: 1.8;
        }
        .price-bar.is-period-active {
          opacity: 1;
          filter: brightness(1.06);
        }
        .price-bar.is-period-dimmed {
          opacity: 0.28;
        }
        .now-line {
          stroke: var(--primary-text-color);
          stroke-width: 1.5;
          stroke-dasharray: 3 3;
        }
        .now-dot {
          fill: var(--primary-text-color);
        }
        .scrub-line {
          stroke: var(--primary-color);
          stroke-width: 1.6;
          pointer-events: none;
          transition: opacity 0.1s ease;
        }
        .scrub-line.is-hidden {
          opacity: 0;
        }
        .extreme-marker {
          stroke: var(--card-background-color, #fff);
          stroke-width: 1.5;
          pointer-events: none;
        }
        .extreme-value-label {
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          pointer-events: none;
          paint-order: stroke;
          stroke: var(--card-background-color, #fff);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .timeline-wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .timeline-day {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .timeline-day-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12.5px;
        }
        .timeline-day-title {
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .timeline-day-range {
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .timeline-ribbon {
          display: flex;
          width: 100%;
          height: 38px;
          border-radius: 10px;
          overflow: hidden;
          gap: 1px;
          background: var(--card-background-color, #fff);
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          cursor: ew-resize;
        }
        .timeline-segment {
          flex: 1;
          border: none;
          padding: 0;
          cursor: pointer;
          position: relative;
          transition: opacity 0.15s ease, transform 0.15s ease;
        }
        .timeline-segment.is-past {
          opacity: 0.35;
        }
        .timeline-segment.is-best-window::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 4px;
          background: var(--primary-color);
        }
        .timeline-segment.is-current {
          box-shadow: inset 0 0 0 2px var(--primary-text-color);
        }
        .timeline-segment.is-selected {
          opacity: 1;
          box-shadow: inset 0 0 0 2px var(--card-background-color, #fff),
            inset 0 0 0 4px var(--primary-text-color);
        }
        .timeline-segment.is-period-active {
          opacity: 1;
          box-shadow: inset 0 3px 0 0 var(--primary-text-color);
        }
        .timeline-segment.is-period-dimmed {
          opacity: 0.26;
        }
        .segment-pin {
          position: absolute;
          top: 5px;
          left: 50%;
          transform: translateX(-50%);
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #fff;
          box-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
        }
        .timeline-ticks {
          display: flex;
          justify-content: space-between;
          font-size: 10.5px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .periods-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .periods-title {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .periods-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(155px, 1fr));
          gap: 8px;
        }
        .period-chip {
          appearance: none;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.06));
          border-radius: 10px;
          padding: 8px 10px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          text-align: left;
          font-family: inherit;
          outline: none;
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        @media (hover: hover) and (pointer: fine) {
          .period-chip:hover {
            border-color: var(--primary-color);
          }
        }
        .period-chip.active {
          border-color: var(--primary-color);
          background: color-mix(in srgb, var(--primary-color) 12%, transparent);
        }
        .period-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .period-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .period-time {
          font-size: 12px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .period-meta {
          font-size: 11px;
          color: var(--secondary-text-color);
        }
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
        }
        @media (max-width: 480px) {
          .kpi-grid {
            grid-template-columns: 1fr;
          }
        }
        .kpi-tile {
          appearance: none;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.06));
          border-radius: 12px;
          padding: 10px 12px;
          display: flex;
          flex-direction: column;
          gap: 3px;
          text-align: left;
          font-family: inherit;
          cursor: pointer;
          outline: none;
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        .kpi-tile.static {
          cursor: default;
        }
        @media (hover: hover) and (pointer: fine) {
          .kpi-tile:not(.static):hover {
            border-color: var(--primary-color);
          }
        }
        .kpi-tile.active {
          border-color: var(--primary-color);
          background: color-mix(in srgb, var(--primary-color) 12%, transparent);
        }
        .kpi-label {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          color: var(--secondary-text-color);
        }
        .kpi-label ha-icon {
          --mdc-icon-size: 16px;
        }
        .kpi-value {
          font-size: 15px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .kpi-sub {
          font-size: 11.5px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .planner-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid color-mix(in srgb, var(--primary-color) 28%, var(--divider-color, transparent));
          background: color-mix(in srgb, var(--primary-color) 7%, transparent);
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        .planner-bar.active {
          border-color: var(--primary-color);
          background: color-mix(in srgb, var(--primary-color) 15%, transparent);
        }
        .planner-bar.is-live-now {
          border-color: color-mix(in srgb, var(--energy-tier-low) 45%, var(--divider-color, transparent));
          background: color-mix(in srgb, var(--energy-tier-low) 10%, transparent);
        }
        .planner-bar.is-live-now .planner-title {
          color: var(--energy-tier-low);
        }
        .planner-active-badge {
          display: inline-flex;
          align-items: center;
          padding: 1px 7px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 600;
          background: color-mix(in srgb, var(--energy-tier-low) 18%, transparent);
          color: var(--energy-tier-low);
        }
        .breakdown-card {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.05));
        }
        .breakdown-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .breakdown-title {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .breakdown-meta {
          font-size: 11px;
          color: var(--secondary-text-color);
        }
        .breakdown-bar {
          display: flex;
          width: 100%;
          height: 8px;
          border-radius: 999px;
          overflow: hidden;
          gap: 2px;
          background: color-mix(in srgb, var(--divider-color, rgba(127, 127, 127, 0.25)) 60%, transparent);
        }
        .breakdown-segment {
          height: 100%;
          min-width: 3px;
          border-radius: 2px;
        }
        .breakdown-items {
          display: flex;
          flex-wrap: wrap;
          gap: 6px 12px;
          font-size: 11.5px;
          color: var(--secondary-text-color);
        }
        .breakdown-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .breakdown-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .breakdown-label {
          color: var(--secondary-text-color);
        }
        .breakdown-val {
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .breakdown-val.is-negative {
          color: var(--energy-tier-low);
        }
        .planner-left {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .planner-title {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--primary-color);
        }
        .planner-title ha-icon {
          --mdc-icon-size: 16px;
        }
        .planner-result {
          appearance: none;
          border: none;
          background: transparent;
          padding: 0;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          text-align: left;
          cursor: pointer;
          font-variant-numeric: tabular-nums;
        }
        .duration-pills {
          display: inline-flex;
          gap: 4px;
        }
        .dur-btn {
          padding: 4px 9px;
        }
        .legend-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          font-size: 11.5px;
          color: var(--secondary-text-color);
          padding-top: 2px;
        }
        .legend-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-variant-numeric: tabular-nums;
        }
        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
      </style>
    `,this._bindEvents()}_attachScrubbing(e,t){let n=!1,r=!1,a=!1,o=!1,s=null,l=null,c=null,d=0,u=0,p=null;In(e),e.addEventListener("pointerdown",m=>{if(m.pointerType==="mouse"&&m.button!==0)return;let g=t(m.clientX);if(g&&(n=!0,this._isScrubbing=!0,r=!1,a=!1,s=this._lockedSlotKey,l=this._selectedPeriodId,o=!l&&s===g,c=g,d=m.clientX,u=m.clientY,p=m.pointerId,m.pointerType==="mouse")){try{e.setPointerCapture(m.pointerId)}catch{}this._updateSelectionDom(g,{lock:!0})}}),e.addEventListener("pointermove",m=>{if(n){if(p!==null&&m.pointerId!==p)return;let g=Math.abs(m.clientX-d),f=Math.abs(m.clientY-u);if(!r&&g>6&&g>=f){r=!0;try{e.setPointerCapture(m.pointerId)}catch{}c&&this._updateSelectionDom(c,{lock:!0})}if(r||m.pointerType==="mouse"){m.cancelable&&m.preventDefault();let _=t(m.clientX);_&&_!==this._selectedSlotKey&&(a=!0,this._updateSelectionDom(_,{lock:!0}))}return}if(m.pointerType==="mouse"&&!this._selectedPeriodId){let g=t(m.clientX);g&&g!==this._selectedSlotKey&&this._updateSelectionDom(g,{lock:!1})}}),e.addEventListener("pointerleave",m=>{m.pointerType==="mouse"&&!n&&!this._selectedPeriodId&&this._selectedSlotKey!==this._lockedSlotKey&&this._updateSelectionDom(this._lockedSlotKey,{lock:!1})});let h=m=>{if(!(!n||p!==null&&m.pointerId!==p)){if(p!==null)try{e.hasPointerCapture?.(p)&&e.releasePointerCapture(p)}catch{}if(m.type==="pointercancel"?l?(this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=l,this._render()):this._selectedSlotKey!==s&&this._updateSelectionDom(s,{lock:!0}):m.type==="pointerup"&&!a&&!r&&(o?this._updateSelectionDom(null,{lock:!0}):c&&this._updateSelectionDom(c,{lock:!0})),n=!1,this._isScrubbing=!1,r=!1,c=null,p=null,this._hasDeferredRender){this._hasDeferredRender=!1;let g=this._computeStateSignature();g!==this._lastStateSignature&&(this._lastStateSignature=g,this._render())}}};e.addEventListener("pointerup",h),e.addEventListener("pointercancel",h),e.addEventListener("lostpointercapture",h)}_bindEvents(){let e=this.shadowRoot,t=this._renderContext;if(!e)return;e.querySelectorAll("[data-view]").forEach(r=>{r.addEventListener("click",()=>{this._viewMode=r.getAttribute("data-view"),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-range]").forEach(r=>{r.addEventListener("click",()=>{r.disabled||(this._rangeMode=r.getAttribute("data-range"),this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._savePreferences(),this._render())})}),e.querySelectorAll("[data-window-hours]").forEach(r=>{r.addEventListener("click",()=>{this._windowHours=Number(r.getAttribute("data-window-hours")),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-reset-now]").forEach(r=>{r.addEventListener("click",()=>{this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._render()})}),e.querySelectorAll("[data-period-id]").forEach(r=>{r.addEventListener("click",()=>{if(r.disabled)return;let a=r.getAttribute("data-period-id");this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=this._selectedPeriodId===a?null:a,this._render()})}),e.querySelectorAll(".kpi-tile[data-slot-key]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-slot-key"),s=!this._selectedPeriodId&&this._lockedSlotKey===a?null:a;this._updateSelectionDom(s,{lock:!0}),s===null&&r.blur()})});let n=e.querySelector(".price-svg");if(n&&this._chartGeometry&&t?.visibleSlots?.length){let{svgWidth:r,paddingLeft:a,plotWidth:o,slotCount:s}=this._chartGeometry;this._attachScrubbing(n,l=>{let c=n.getBoundingClientRect();if(!c.width)return null;let u=((l-c.left)/c.width*r-a)/o,p=Math.min(s-1,Math.max(0,Math.floor(u*s)));return t.visibleSlots[p]?.key||null}),e.querySelectorAll(".bar-group").forEach(l=>{l.addEventListener("keydown",c=>{if(c.key==="Enter"||c.key===" "){c.preventDefault();let d=l.getAttribute("data-slot-key"),u=!this._selectedPeriodId&&this._lockedSlotKey===d;this._updateSelectionDom(u?null:d,{lock:!0})}})})}e.querySelectorAll(".timeline-ribbon").forEach(r=>{let o=Number(r.getAttribute("data-day-offset"))===1?t?.tomorrowSlots:t?.todaySlots;o?.length&&this._attachScrubbing(r,s=>{let l=r.getBoundingClientRect();if(!l.width)return null;let c=(s-l.left)/l.width,d=Math.min(o.length-1,Math.max(0,Math.floor(c*o.length)));return o[d]?.key||null})})}};customElements.get("mj-energy-price-card")||customElements.define("mj-energy-price-card",Yr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-energy-price-card")||window.customCards.push({type:"mj-energy-price-card",name:"MJ Energy price card",description:"Interactive native-look electricity price chart and timeline with GUI configuration, hybrid thresholds, live threshold lines, period highlighting, and cheapest window planner.",preview:!0});var wo="mj_navbar_paused_media_v1",xo="mj_navbar_tv_passthrough_v1",Qr=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,rc=/\b(tv|e?arc|optical|hdmi|line[- ]?in)\b/i,Xr=new Map;function ac(){let i=new Map;try{let e=window.localStorage?.getItem(wo);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a?.pausedSinceMs||0);Number.isFinite(o)&&o>0&&n-o<=864e5&&i.set(r,{pausedSinceMs:o,mediaKey:String(a?.mediaKey||"")})}}catch{}return i}function ko(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())r&&e-r.pausedSinceMs<=864e5&&(t[n]={pausedSinceMs:r.pausedSinceMs,mediaKey:r.mediaKey||""});window.localStorage?.setItem(wo,JSON.stringify(t))}catch{}}function oc(){let i=new Map;try{let e=window.localStorage?.getItem(xo);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a||0);Number.isFinite(o)&&o>0&&n-o<=144e5&&i.set(r,o)}}catch{}return i}function So(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())e-r<=144e5&&(t[n]=r);window.localStorage?.setItem(xo,JSON.stringify(t))}catch{}}var vi=ac(),wi=oc();function oi(i){if(!i||i.isTv)return!1;let e=String(i.source||"").trim(),t=String(i.mediaTitle||"").trim(),n=String(i.appName||"").trim();if(e&&Qr.test(e)||t&&Qr.test(t)||n&&Qr.test(n))return!0;if(!i.mediaArtist&&!(i.mediaDuration>0)){let r=`${e} ${t}`.trim();if(r&&rc.test(r))return!0}return!1}function At(i){return Xr.get(i)||null}function sc(i,e){Xr.set(i,e)}function Dt(i){Xr.delete(i)}function ai(i,e,t=""){let n=vi.get(i);n&&n.pausedSinceMs===e&&n.mediaKey===t||(vi.set(i,{pausedSinceMs:e,mediaKey:t}),ko(vi))}function cn(i){vi.has(i)&&(vi.delete(i),ko(vi))}function $t(i){i&&(Dt(i),cn(i))}function On(i,e){if(!Array.isArray(i)||i.length<2)return;let t=new Map;for(let n of i){if(!n||e?.has(n.entityId)||!(n.isPlaying||n.isBuffering))continue;let r=String(n.mediaTitle||"").trim().toLowerCase();r&&(t.has(r)||t.set(r,new Set),t.get(r).add(n.entityId))}if(t.size!==0)for(let n of i){if(!n||e?.has(n.entityId)||n.isPlaying||n.isBuffering||n.isTvOn||!n.isIdleState&&!n.isPaused||n.hasOwnMediaTitle)continue;let r=String(n.mediaTitle||"").trim().toLowerCase();if(!r)continue;let a=t.get(r);if(!a)continue;let o=!1;for(let s of a)if(s!==n.entityId){o=!0;break}o&&($t(n.entityId),e?.add(n.entityId))}}function Hn(i,e=Date.now()){let t=wi.get(i)||0;wi.set(i,e),(!t||e-t>=6e4)&&So(wi)}function Eo(i){wi.has(i)&&(wi.delete(i),So(wi))}function lc(i,e=Date.now()){let t=wi.get(i)||0;return t?e-t>144e5?(Eo(i),!1):!0:!1}function si({entityId:i,stateObject:e,isTv:t,isIdleState:n,isTvPassthrough:r,mediaTitle:a,mediaArtist:o,mediaDuration:s,nowMs:l=Date.now()}){let c=At(i),d=e?.attributes||{};if(!t&&!c&&(r||lc(i,l)))return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let u=vi.get(i)||null,p=!!(u&&l-u.pausedSinceMs<=18e4);if(n&&!c&&!p)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};if(!a&&!c)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let h=e?.last_changed?Date.parse(e.last_changed):0,m=Number.isFinite(h)&&h>0?h:0,g=`${a}|${o}|${Math.round(Number(d.media_position||0))}|${d.media_position_updated_at||""}`,f=u&&(!u.mediaKey||u.mediaKey===g)?u.pausedSinceMs:0;if(!f){if(c)f=m>=c.lastActiveAt-1e4?Math.min(l,m):l;else{let _=Number(d.media_position||0),b=d.media_position_updated_at?Date.parse(d.media_position_updated_at):0;if(Number.isFinite(b)&&b>0){if(s>0){let v=b+Math.max(0,s-Math.max(0,_))*1e3+3e4;if(l-v>18e4)return ai(i,v,g),Dt(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}else if(l-b>18e4&&m>b+3e4)return ai(i,b,g),Dt(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}f=m>0?Math.min(l,m):0}f>0&&ai(i,f,g)}return!f||l-f>18e4?(Dt(i),f>0&&ai(i,f,g),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}):{isActive:!0,pausedExpiresAt:f+18e4,cachedSnapshot:c}}function jn(i,e=Date.now()){i&&((i.isPlaying||i.isBuffering)&&!i.isTvPassthrough?(Eo(i.entityId),cn(i.entityId),sc(i.entityId,{mediaTitle:i.mediaTitle||"",mediaArtist:i.mediaArtist||"",pictureUrl:i.pictureUrl||"",source:i.source||"",lastActiveAt:e})):i.isTvOn&&cn(i.entityId))}function Fn(i){let e=0;if(Array.isArray(i))for(let t of i)t?.isPaused&&t.pausedExpiresAt>0&&(e===0||t.pausedExpiresAt<e)&&(e=t.pausedExpiresAt);return e}var cc=/^[a-z][a-z0-9_]*(\.[a-z0-9_]+){2,}$/i,dc=new Set(["com","org","net","tv","dk","se","no","de","uk","eu","io","app","apps","android","androidtv","atv","google","googleplay","livingroom","leanback","dtv","osat","ninja","client","mobile","player","release"]),gt={"com.netflix.ninja":{name:"Netflix",icon:"mdi:netflix"},"com.netflix.mediaclient":{name:"Netflix",icon:"mdi:netflix"},"com.google.android.youtube.tv":{name:"YouTube",icon:"mdi:youtube"},"com.google.android.youtube.tvkids":{name:"YouTube Kids",icon:"mdi:youtube"},"com.google.android.youtube.tvmusic":{name:"YouTube Music",icon:"mdi:youtube"},"com.google.android.youtube":{name:"YouTube",icon:"mdi:youtube"},"com.disney.disneyplus":{name:"Disney+",icon:"mdi:television-play"},"com.amazon.amazonvideo.livingroom":{name:"Prime Video",icon:"mdi:television-play"},"com.amazon.avod.thirdpartyclient":{name:"Prime Video",icon:"mdi:television-play"},"com.wbd.stream":{name:"Max",icon:"mdi:television-play"},"com.hbo.hbonow":{name:"Max",icon:"mdi:television-play"},"com.apple.atve.androidtv.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.apple.atve.sony.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.spotify.tv.android":{name:"Spotify",icon:"mdi:spotify"},"com.plexapp.android":{name:"Plex",icon:"mdi:plex"},"org.jellyfin.androidtv":{name:"Jellyfin",icon:"mdi:television-play"},"org.xbmc.kodi":{name:"Kodi",icon:"mdi:kodi"},"tv.twitch.android.app":{name:"Twitch",icon:"mdi:twitch"},"com.skyshowtime.skyshowtime.google":{name:"SkyShowtime",icon:"mdi:television-play"},"com.discovery.dplus":{name:"Discovery+",icon:"mdi:television-play"},"tv.pluto.android":{name:"Pluto TV",icon:"mdi:television-play"},"com.valvesoftware.steamlink":{name:"Steam Link",icon:"mdi:steam"},"com.nvidia.geforcenow":{name:"GeForce NOW",icon:"mdi:gamepad-variant"},"dk.dr.drtv":{name:"DRTV",icon:"mdi:television-classic"},"dk.dr.tv":{name:"DRTV",icon:"mdi:television-classic"},"dk.tv2.tv2play":{name:"TV 2 Play",icon:"mdi:television-play"},"dk.tv2.play":{name:"TV 2 Play",icon:"mdi:television-play"},"com.viaplay.android":{name:"Viaplay",icon:"mdi:television-play"},"dk.yousee.tv":{name:"YouSee TV",icon:"mdi:television-classic"},"dk.norlys.play":{name:"Norlys Play",icon:"mdi:television-play"},"com.allente.tv":{name:"Allente",icon:"mdi:television-classic"},"se.svt.android.svtplay":{name:"SVT Play",icon:"mdi:television-classic"},"no.nrk.tv":{name:"NRK TV",icon:"mdi:television-classic"},"com.dazn":{name:"DAZN",icon:"mdi:television-play"},"com.sony.dtv.livingdecor":{name:"Living Decor",icon:"mdi:image-frame"},"com.sony.dtv.tvx":{name:"Live TV",icon:"mdi:television-classic"},"com.sony.dtv.osat.video":{name:"Media Player",icon:"mdi:play-box-outline"},"com.sony.dtv.braviasyncmenu":{name:"BRAVIA Sync",icon:"mdi:hdmi-port"},"com.sony.dtv.settings":{name:"Settings",icon:"mdi:cog"},"com.google.android.tv":{name:"Live TV",icon:"mdi:television-classic"},"com.google.android.tvlauncher":{name:"Home",icon:"mdi:home"},"com.google.android.apps.tv.launcherx":{name:"Google TV",icon:"mdi:home"},"com.google.android.backdrop":{name:"Ambient mode",icon:"mdi:image-frame"},"com.google.android.videos":{name:"Google TV",icon:"mdi:movie-open-outline"},"com.google.android.apps.mediashell":{name:"Chromecast",icon:"mdi:cast-connected"},"com.android.vending":{name:"Google Play",icon:"mdi:google-play"},"com.android.tv.settings":{name:"Settings",icon:"mdi:cog"}};function Bn(i){let e=String(i||"").trim();return!!e&&cc.test(e)}function uc(i){let e=String(i||"").trim();if(!e)return"";let t=gt[e.toLowerCase()];if(t)return t.name;let n=e.split(".").filter(Boolean),r="";for(let o=n.length-1;o>=0;o-=1){let s=n[o];if(!dc.has(s.toLowerCase())){r=s;break}}r||(r=n[n.length-1]||e);let a=r.replace(/[_-]+/g," ").replace(/([a-z])([A-Z])/g,"$1 $2").trim();return a?a.charAt(0).toUpperCase()+a.slice(1):e}function Ao(i){let e=String(i?.entity_picture_local||i?.entity_picture||"").trim();return!e||e.toLowerCase()==="none"?"":e}function hc(i,e){if(!i?.states||!i?.entities)return{activity:"",pictureUrl:""};let t=i.entities[e],n=t?.device_id||null,r=t?.area_id||(n?i.devices?.[n]?.area_id:null)||null,a="",o="",s="",l="";for(let[c,d]of Object.entries(i.states)){if(!d||c===e)continue;let u=c.startsWith("remote."),p=c.startsWith("media_player.");if(!u&&!p)continue;let h=i.entities[c],m=h?.platform==="androidtv_remote",g=!!(n&&h?.device_id===n),f=h?.area_id||(h?.device_id?i.devices?.[h.device_id]?.area_id:null)||null,_=!!(r&&f===r&&m);if(!g&&!_)continue;let b=String(d.state||"").toLowerCase();if(["off","standby","unavailable","unknown"].includes(b))continue;let v=d.attributes||{},w=u?String(v.current_activity||"").trim():String(v.app_name||v.source||"").trim(),x=Ao(v);g?(!a&&w&&(a=w),!o&&x&&(o=x)):_&&(!s&&w&&(s=w),!l&&x&&(l=x))}return{activity:a||s,pictureUrl:o||l}}var To=new WeakMap;function pc(i,e){if(!i||!e)return{activity:"",pictureUrl:""};let t=To.get(i);if(t||(t=new Map,To.set(i,t)),t.has(e))return t.get(e);let n=hc(i,e);return t.set(e,n),n}function ft(i,e,t){let n=i?.states?.[e]?.attributes||{},r=String(t||"").trim(),a=String(n.app_id||"").trim(),o=r.toLowerCase(),s=a.toLowerCase(),l=Ao(n),c=()=>pc(i,e),d=()=>l||c().pictureUrl;if(Bn(r)){let h=c(),m=h.activity;if(m&&!Bn(m)){let g=gt[o]||gt[s]||null;return{name:m,icon:g?.icon||"mdi:television-play",pictureUrl:l||h.pictureUrl,isPackageMapped:!0}}}if(o&&gt[o])return{name:gt[o].name,icon:gt[o].icon,pictureUrl:d(),isPackageMapped:!0};if(s&&gt[s])return!r||Bn(r)?{name:gt[s].name,icon:gt[s].icon,pictureUrl:d(),isPackageMapped:!0}:{name:r,icon:gt[s].icon,pictureUrl:d(),isPackageMapped:!1};if(Bn(r)){let h=c(),m=h.activity;if(m){let g=m.toLowerCase();if(gt[g])return{name:gt[g].name,icon:gt[g].icon,pictureUrl:l||h.pictureUrl,isPackageMapped:!0}}return{name:uc(r),icon:"mdi:apps",pictureUrl:l||h.pictureUrl,isPackageMapped:!0}}let u=c(),p=u.activity?gt[u.activity.toLowerCase()]:null;return{name:r,icon:p?.icon||null,pictureUrl:l||u.pictureUrl,isPackageMapped:!1}}var Mo="mj_music_last_played_v1",mc=24,qn=new Set,Co=4,gc=8,fc=524288,$o=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i;function qi(i){return String(i||"").replace(/\s*\(Music Assistant\)\s*$/i,"").replace(/\s+Music Assistant\s*$/i,"").trim()}function zn(i,e){let t=i?.entities?.[e];return t?.area_id?t.area_id:Vt(i,t?.device_id).find(r=>r.area_id)?.area_id||null}function Vn(i,e,t){let n=i?.attributes||{};if(n.icon)return n.icon;let r=String(n.device_class||"").toLowerCase();return r==="tv"?t?"mdi:television":"mdi:television-off":r==="receiver"?"mdi:audio-video":e?.platform==="cast"?t?"mdi:cast-connected":"mdi:cast":t?"mdi:speaker":"mdi:speaker-off"}function Un(i,e){let t=zn(i,e);if(!t||!i?.states)return null;for(let[n,r]of Object.entries(i.states)){if(!n.startsWith("media_player.")||n===e||!r)continue;let a=r.attributes||{};if(a.device_class==="tv"||zn(i,n)!==t||!(Number(a.supported_features||0)&Co))continue;let s=String(a.source||"").trim(),l=String(a.media_title||a.app_name||"").trim();if(s&&$o.test(s)||l&&$o.test(l))return n}return null}function Wn(i,e,{isExcluded:t=null,stripMaSuffix:n=!0}={}){if(!i?.states||!e)return[];let r=i.entities||{},a=[];for(let[o,s]of Object.entries(i.states)){if(!o.startsWith("media_player.")||!s||s.state==="unavailable"||typeof t=="function"&&t(o))continue;let l=r[o];if(l&&(l.hidden===!0||l.hidden_by!=null||l.disabled_by!=null)||Vt(i,l?.device_id).some(m=>m.disabled_by!=null)||l?.platform!==e)continue;let d=s.attributes||{},u=Number(d.supported_features||0);if(!(u&fc))continue;let p=typeof d.volume_level=="number"?d.volume_level:null,h=d.friendly_name||o;a.push({entityId:o,friendlyName:n&&e==="music_assistant"&&qi(h)||h,supportsVolume:(u&Co)!==0,supportsMute:(u&gc)!==0,volumePercent:p!==null?Math.round(Math.max(0,Math.min(1,p))*100):50,isMuted:d.is_volume_muted===!0,state:s.state})}return a.sort((o,s)=>o.friendlyName.localeCompare(s.friendlyName))}function xi(i,e=""){let t=String(i||"").trim().toLowerCase();if(!t)return"";let n=String(e||"").trim().toLowerCase();return`${t}|${n}`}function ki(i){return!!(i&&qn.has(i))}function Si(i,e,t=null){if(!i?.entities||!i?.states)return null;let n=new Set;for(let a of[e,t]){if(!a)continue;let o=i.entities[a];o?.device_id&&n.add(o.device_id)}if(n.size===0)return null;let r=null;for(let[a,o]of Object.entries(i.entities)){if(!a.startsWith("button.")||!o||o.disabled_by!=null||!o.device_id||!n.has(o.device_id))continue;let s=i.states[a];if(!s||s.state==="unavailable")continue;let l=String(o.translation_key||"").toLowerCase(),c=a.toLowerCase();if(l.includes("favorite")||c.includes("favorite")){if(o.platform==="music_assistant")return a;r||(r=a)}}return r}async function zi(i,e,t=""){if(!i||!e)return!1;try{return await Bi(i,"button","press",{},{entity_id:e},!1),t&&(qn.size>150&&qn.clear(),qn.add(t)),!0}catch{return!1}}function Jr(){try{let i=window.localStorage.getItem(Mo);if(!i)return{};let e=JSON.parse(i);return e&&typeof e=="object"&&!Array.isArray(e)?e:{}}catch{return{}}}function _c(i){try{let e=Object.entries(i||{}).filter(([,n])=>n&&typeof n.uri=="string"&&n.uri.trim());e.sort((n,r)=>Number(r[1].updatedAt||0)-Number(n[1].updatedAt||0));let t={};for(let[n,r]of e.slice(0,mc+1))t[n]=r;window.localStorage.setItem(Mo,JSON.stringify(t))}catch{}}function Ot(i){if(!i||typeof i!="object")return null;let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=String(e.uri||i.uri||"").trim();if(!t)return null;let n=String(e.media_type||i.media_type||"track").toLowerCase(),r=String(e.name||i.name||"").trim();return{uri:t,mediaType:n,title:r}}function Ei(i,e){let t=String(e?.uri||"").trim();if(!t)return;let n=String(e?.mediaType||e?.media_type||"track").toLowerCase(),r=String(e?.title||e?.name||"").trim(),a={uri:t,mediaType:n,title:r,updatedAt:Date.now()},o=Jr();i&&(o[i]=a),o.__global=a,_c(o)}function bc(i){let e=Jr(),t=i?e[i]:null;return t&&typeof t.uri=="string"&&t.uri.trim()?t:null}function yc(){let e=Jr().__global||null;return e&&typeof e.uri=="string"&&e.uri.trim()?e:null}async function Bi(i,e,t,n={},r=null,a=!1){if(!i?.callWS)throw new Error("Home Assistant WebSocket unavailable");let o={type:"call_service",domain:e,service:t,service_data:n};r&&(o.target=r),a&&(o.return_response=!0);let s=await i.callWS(o);return a?s?.response??s:s}async function vc(i,e=null){let t=i?.entities||{},n=i?.devices||{},r=o=>{let s=o?t[o]:null;if(!s)return null;if(s.config_entry_id)return s.config_entry_id;let l=s.device_id?n[s.device_id]:null;return l?.primary_config_entry||(Array.isArray(l?.config_entries)?l.config_entries[0]:null)||null},a=r(e);if(a)return a;for(let[o,s]of Object.entries(t)){if(s?.platform!=="music_assistant")continue;let l=r(o);if(l)return l}if(i?.callWS)try{let o=await i.callWS({type:"config_entries/get",domain:"music_assistant"});if(Array.isArray(o)&&o.length>0&&o[0]?.entry_id)return o[0].entry_id}catch{}return null}async function wc(i,e=null,t=null){if(!i?.callWS||!i?.services?.music_assistant?.get_library)return null;let n=t||await vc(i,e);if(!n)return null;let a=!!(i.services.music_assistant.get_library?.fields||{}).order_by,s=["playlist","album","radio","track"].map(async d=>{let u={config_entry_id:n,media_type:d,limit:1};a&&(u.order_by="last_played_desc");let p=await Bi(i,"music_assistant","get_library",u,null,!0),m=(Array.isArray(p?.items)?p.items:Array.isArray(p)?p:[])[0];if(!m||typeof m!="object")return null;let g=String(m.uri||"").trim();if(!g)return null;let f=Number(m.last_played||m.timestamp_modified||m.timestamp_added||0);return{uri:g,mediaType:String(m.media_type||d).toLowerCase(),title:String(m.name||"").trim(),timestamp:Number.isFinite(f)?f:0}}),c=(await Promise.allSettled(s)).filter(d=>d.status==="fulfilled"&&d.value).map(d=>d.value);return c.length===0?null:(c.sort((d,u)=>u.timestamp-d.timestamp),c[0])}async function Gn(i,e,t){let n=Ot(t);if(!i||!e||!n)return{ok:!1,title:""};try{return await Bi(i,"music_assistant","play_media",{media_id:n.uri,media_type:n.mediaType,enqueue:"play"},{entity_id:e},!1),Ei(e,n),{ok:!0,title:n.title}}catch{return{ok:!1,title:n.title}}}async function Kn(i,e,{isPlaying:t=!1,supportsPause:n=!0,supportsStop:r=!1,isMusicAssistant:a=!1,configEntryId:o=null,queueData:s=null}={}){if(!i||!e)return{action:"error"};if(t){let m=n?"media_pause":r?"media_stop":"media_play_pause";try{return await Bi(i,"media_player",m,{},{entity_id:e},!1),{action:"paused"}}catch{return{action:"error"}}}try{return await Bi(i,"media_player","media_play",{},{entity_id:e},!1),{action:"resumed"}}catch{if(!a)return{action:"empty"}}let l=[s?.current_item,s?.next_item,Array.isArray(s?.queue_items)?s.queue_items[0]:null],c=[];for(let m of l){let g=Ot(m);g&&c.push({...g,enqueue:"play"})}let d=bc(e);d&&c.push({...d,enqueue:"replace"});let u=await wc(i,e,o);u&&c.push({...u,enqueue:"replace"});let p=yc();p&&c.push({...p,enqueue:"replace"});let h=new Set;for(let m of c)if(!(!m?.uri||h.has(m.uri))){h.add(m.uri);try{return await Bi(i,"music_assistant","play_media",{media_id:m.uri,media_type:m.mediaType||"track",enqueue:m.enqueue||"replace"},{entity_id:e},!1),Ei(e,m),{action:"started_fallback",title:m.title||""}}catch{}}return{action:"empty"}}var xc=1,kc=2,Sc=4,Ec=8,Tc=16,Ac=32,$c=128,Mc=256,Cc=1024,Lc=2048,Ic=4096,Pc=16384,Nc=32768,Rc=65536,Dc=262144,Oc=524288,Hc="mj_music_card_selected_player",Yn=new Set,Zr={en:{"state.off":"Off","state.standby":"Standby","state.idle":"Idle","state.on":"On","state.playing":"Playing","state.paused":"Paused","state.buffering":"Buffering...","state.loading_track":"Loading {title}...","state.unavailable":"Unavailable","state.unknown":"Unknown","action.close":"Close","action.more_options":"More options","action.device_info":"Device info","action.entity_details":"Details","action.open_media_view":"Open Media view","action.turn_on":"Turn on","action.turn_off":"Turn off","action.favorite":"Favorite current track","action.favorited":"Added to favorites","action.play":"Play","action.pause":"Pause","action.stop":"Stop","action.previous":"Previous track","action.next":"Next track","action.shuffle":"Shuffle","action.repeat":"Repeat","action.mute":"Mute","action.unmute":"Unmute","action.volume":"Volume","action.volume_down":"Volume down","action.volume_up":"Volume up","action.seek":"Playback position","action.source":"Source","action.sound_mode":"Sound mode","action.select_source":"Select source","action.select_sound_mode":"Select sound mode","action.refresh":"Refresh","volume.controlling":"Volume \xB7 {name}","group.title":"Speaker group","group.tab":"Speakers","group.main":"Main","group.move_here":"Move here","group.speakers_count":"{count} speakers","group.update_error":"Could not update speaker group for {name}.","group.transfer_ok":"Moved playback to {name}.","group.transfer_error":"Could not move playback to {name}.","queue.tab":"Queue","queue.now_playing":"Now playing","queue.up_next":"Up next","queue.items_count":"{count} tracks in queue","queue.loading":"Loading queue...","queue.empty":"The playback queue is currently empty.","queue.external_source":"Playing from an external source.","queue.error":"Could not load queue details.","toast.playing":"Starting {title}...","toast.resuming":"Resuming {title}...","toast.no_recent_music":"No recent music found to resume.","toast.play_error":"Could not start playback.","toast.favorite_error":"Could not add track to favorites."},da:{"state.off":"Slukket","state.standby":"Standby","state.idle":"Inaktiv","state.on":"T\xE6ndt","state.playing":"Afspiller","state.paused":"Sat p\xE5 pause","state.buffering":"Indl\xE6ser...","state.loading_track":"Indl\xE6ser {title}...","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","action.close":"Luk","action.more_options":"Flere muligheder","action.device_info":"Enhedsinfo","action.entity_details":"Detaljer","action.open_media_view":"\xC5bn Medie-visning","action.turn_on":"T\xE6nd","action.turn_off":"Sluk","action.favorite":"Tilf\xF8j aktuelt nummer til favoritter","action.favorited":"Tilf\xF8jet til favoritter","action.play":"Afspil","action.pause":"Pause","action.stop":"Stop","action.previous":"Forrige nummer","action.next":"N\xE6ste nummer","action.shuffle":"Bland","action.repeat":"Gentag","action.mute":"Sl\xE5 lyd fra","action.unmute":"Sl\xE5 lyd til","action.volume":"Lydstyrke","action.volume_down":"Skru ned","action.volume_up":"Skru op","action.seek":"Afspilningsposition","action.source":"Kilde","action.sound_mode":"Lydtilstand","action.select_source":"V\xE6lg kilde","action.select_sound_mode":"V\xE6lg lydtilstand","action.refresh":"Opdater","volume.controlling":"Lydstyrke \xB7 {name}","group.title":"H\xF8jttalergruppe","group.tab":"H\xF8jttalere","group.main":"Hoved","group.move_here":"Flyt hertil","group.speakers_count":"{count} h\xF8jttalere","group.update_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","group.transfer_ok":"Flyttede afspilning til {name}.","group.transfer_error":"Kunne ikke flytte afspilning til {name}.","queue.tab":"K\xF8","queue.now_playing":"Afspiller nu","queue.up_next":"N\xE6ste i k\xF8en","queue.items_count":"{count} numre i k\xF8en","queue.loading":"Indl\xE6ser k\xF8...","queue.empty":"Afspilningsk\xF8en er tom lige nu.","queue.external_source":"Afspiller fra en ekstern kilde.","queue.error":"Kunne ikke hente k\xF8detaljer.","toast.playing":"Starter {title}...","toast.resuming":"Genoptager {title}...","toast.no_recent_music":"Ingen nylig musik fundet at genoptage.","toast.play_error":"Kunne ikke starte afspilning.","toast.favorite_error":"Kunne ikke tilf\xF8je nummer til favoritter."}};function re(i,e="en",t={}){let r=(Zr[e]||Zr.en)[i]??Zr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Ht(i){return String(i??"").toLowerCase().replace(/[^a-z0-9æøå]+/g,"")}function Lo(i){if(!i||typeof i!="object")return"";let e=i.media_item?.album?.image,t=[typeof i.image=="string"?i.image:i.image?.path,i.image_url,i.media_item?.image&&(typeof i.media_item.image=="string"?i.media_item.image:i.media_item.image?.path),i.media_item?.image_url,i.media_item?.metadata?.images?.[0]?.path,i.media_item?.metadata?.images?.[0]?.url,typeof e=="string"?e:e?.path,i.media_item?.album?.image_url,i.media_item?.album?.metadata?.images?.[0]?.path,i.media_item?.album?.metadata?.images?.[0]?.url,i.metadata?.images?.[0]?.path,i.metadata?.images?.[0]?.url];for(let n of t)if(typeof n=="string"&&n.trim()&&!Yn.has(n.trim()))return n.trim();return""}function ea(i){return!i||typeof i!="object"?"":String(i.media_item?.name||i.name||"").trim()}function jc(i){if(!i||typeof i!="object")return"";let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=Array.isArray(e.artists)?e.artists.map(r=>r?.name).filter(Boolean):e.artist?[typeof e.artist=="string"?e.artist:e.artist?.name].filter(Boolean):[],n=typeof e.album=="string"?e.album:e.album?.name||"";return[t.join(", "),n].filter(Boolean).join(" \xB7 ")}function Io(i,e){if(!i||typeof i!="object"||i.active===!1)return!1;let t=String(i.state||"").toLowerCase();if(e?.isPlaying&&t&&["idle","off","standby"].includes(t))return!1;let n=Ht(e?.mediaTitle||"");if(n){let r=Ht(ea(i.current_item));if(!r||r!==n&&!r.includes(n)&&!n.includes(r))return!1}return!0}function Fc(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function Po(){let i=(window.location.pathname||"/").replace(/\/+$/,"");if(i.endsWith("/media"))return null;let e=i.split("/").filter(Boolean);return e.length===0?null:`/${e[0]}/media`}var ta=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._entityId="",this._hass=null,this._originHost=null,this._options={},this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._popoverHost=null,this._fallbackPortal=null,this._closeCleanupTimer=null,this._contentContainer=null,this._lastRenderSignature="",this._isDraggingSlider=!1,this._hasPendingRender=!1,this._closeActiveDropdown=null,this._volumeCommitTimer=null,this._peerVolumeTimers=new Map,this._pendingGroupPeers=new Map,this._progressInterval=null,this._activeProgressMeta=null,this._stateUnsubscribe=null,this._hassPollTimer=null,this._previousBodyOverflow="",this._hasHistoryEntry=!1,this._historyToken="",this._activeSideTab="group",this._clearPendingState(),this._queueData=null,this._queueEntityId="",this._queueKey="",this._queueLoading=!1,this._queueError="",this._queueRequestSeq=0,this._renderedQueueItems=[],this._pendingPlayback=null,this._pendingPlaybackTimer=null,this._pendingTransport=null,this._pendingTransportTimer=null,this._boundPopState=e=>{!this._isOpen||!this._hasHistoryEntry||window.history.state?.__mjMediaPopupToken!==this._historyToken&&(this._hasHistoryEntry=!1,this._historyToken="",e.stopImmediatePropagation(),this._closeInternal({popHistory:!1,animate:!0}))},this._boundLocationClose=()=>{this._isOpen&&(this._hasHistoryEntry=!1,this._historyToken="",this._closeInternal({popHistory:!1,animate:!1}))},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase(!1)}_renderHostBase(e=!1){let t=e?"780px":"460px";this.shadowRoot.innerHTML=`
      <style>
        :host {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 8;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        ha-adaptive-dialog,
        ha-dialog {
          pointer-events: auto;
          --ha-dialog-max-width: ${t};
          --ha-bottom-sheet-height: 92dvh;
          --ha-bottom-sheet-max-height: 92dvh;
          --dialog-content-padding: 8px 18px max(24px, calc(18px + env(safe-area-inset-bottom, 0px)));
        }
        .dialog-header-actions {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          padding-right: 6px;
        }
        .header-icon-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 21px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, color 120ms ease;
        }
        .header-icon-btn:hover,
        .header-icon-btn.is-open {
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
        }
        .mp-popup-body {
          container-type: inline-size;
          display: flex;
          flex-direction: column;
          flex: 1 1 auto;
          width: 100%;
          box-sizing: border-box;
          padding-bottom: max(10px, env(safe-area-inset-bottom, 0px));
          color: var(--primary-text-color);
        }
        .mp-layout {
          display: flex;
          flex-direction: column;
          flex: 0 0 auto;
          gap: 16px;
          width: 100%;
        }
        .mp-layout.is-single {
          flex: 1 1 auto;
          max-width: 460px;
          margin: 0 auto;
        }
        @media (max-width: 870px) {
          .mp-layout.is-single {
            min-height: calc(88dvh - 96px);
          }
        }
        .mp-player-col {
          display: flex;
          flex-direction: column;
          flex: 0 0 auto;
          justify-content: space-between;
          gap: 16px;
          min-width: 0;
        }
        .mp-layout.is-single .mp-player-col {
          flex: 1 1 auto;
        }
        .mp-stage {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 14px;
          flex: 1 1 auto;
          padding: 16px 8px 8px;
          overflow: hidden;
          border-radius: 16px;
        }
        .mp-loading-bar {
          position: absolute;
          top: 0;
          left: 16px;
          right: 16px;
          height: 3px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.2);
          overflow: hidden;
        }
        .mp-loading-bar-inner {
          width: 42%;
          height: 100%;
          border-radius: 999px;
          background: var(--green-color, #4caf50);
          animation: mpIndeterminate 1.1s ease-in-out infinite;
        }
        @keyframes mpIndeterminate {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(340%);
          }
        }
        .mp-spin {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 2.5px solid rgba(255, 255, 255, 0.35);
          border-top-color: #ffffff;
          animation: mpSpin 720ms linear infinite;
          box-sizing: border-box;
        }
        .mp-stage-power {
          position: absolute;
          top: 4px;
          right: 4px;
        }
        .mp-stage-fav {
          position: absolute;
          top: 4px;
          left: 4px;
        }
        .mp-icon-btn.is-favorited {
          background: rgba(233, 30, 99, 0.16);
          color: #e91e63;
        }
        .mp-icon-btn.fav-pop ha-icon {
          animation: mpHeartPop 320ms cubic-bezier(0.2, 1.4, 0.4, 1);
        }
        @keyframes mpHeartPop {
          0% { transform: scale(0.75); }
          50% { transform: scale(1.28); }
          100% { transform: scale(1); }
        }
        .mp-art {
          width: min(216px, 52vw);
          height: min(216px, 52vw);
          max-width: 224px;
          max-height: 224px;
          border-radius: 18px;
          object-fit: cover;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
          background: rgba(76, 175, 80, 0.14);
        }
        .mp-art-fallback {
          width: 128px;
          height: 128px;
          border-radius: 26px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 52px;
        }
        .mp-stage.is-off .mp-art-fallback {
          width: 96px;
          height: 96px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          --mdc-icon-size: 40px;
        }
        .mp-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          min-width: 0;
          width: 100%;
          max-width: 420px;
        }
        .mp-title {
          font-size: 19px;
          font-weight: 600;
          line-height: 1.26;
          color: var(--primary-text-color);
          max-width: 100%;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          word-break: break-word;
        }
        .mp-subtitle {
          font-size: 14px;
          line-height: 1.3;
          color: var(--secondary-text-color);
          max-width: 100%;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .mp-pills {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 4px;
        }
        .mp-status-pill {
          font-size: 11.5px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
        }
        .mp-status-pill.is-muted-state {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          color: var(--secondary-text-color);
        }
        .mp-group-pill {
          font-size: 11.5px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          gap: 4px;
          --mdc-icon-size: 14px;
        }
        .mp-controls-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          max-width: 440px;
          margin: 0 auto;
        }
        .mp-power-cta {
          appearance: none;
          border: none;
          height: 46px;
          padding: 0 24px;
          border-radius: 999px;
          background: var(--green-color, #4caf50);
          color: #ffffff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          margin-top: 4px;
          --mdc-icon-size: 20px;
          -webkit-tap-highlight-color: transparent;
          transition: filter 120ms ease, transform 90ms ease;
        }
        .mp-power-cta:hover {
          filter: brightness(1.08);
        }
        .mp-power-cta:active {
          transform: scale(0.96);
        }
        .mp-seek-wrap {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .mp-seek-track {
          position: relative;
          width: 100%;
          height: 24px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-seek-track.is-readonly {
          cursor: default;
        }
        .mp-seek-rail {
          position: relative;
          width: 100%;
          height: 5px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.22);
          overflow: visible;
        }
        .mp-seek-fill {
          position: relative;
          height: 100%;
          width: var(--slider-pct, 0%);
          border-radius: 999px;
          background: var(--green-color, #4caf50);
        }
        .mp-seek-knob {
          position: absolute;
          top: 50%;
          right: -6px;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: var(--green-color, #4caf50);
          border: 2px solid #ffffff;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
          transform: translateY(-50%);
          transition: transform 110ms ease;
        }
        .mp-seek-track.dragging .mp-seek-knob {
          transform: translateY(-50%) scale(1.25);
        }
        .mp-seek-times {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11.5px;
          font-weight: 500;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .mp-transport {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          width: 100%;
        }
        .mp-icon-btn {
          appearance: none;
          border: none;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 22px;
          flex-shrink: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
        }
        .mp-icon-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.18);
        }
        .mp-icon-btn:active {
          transform: scale(0.93);
        }
        .mp-icon-btn.is-subtle {
          width: 38px;
          height: 38px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          --mdc-icon-size: 19px;
        }
        .mp-icon-btn.is-active-toggle {
          background: rgba(76, 175, 80, 0.2);
          color: var(--green-color, #4caf50);
        }
        .mp-icon-btn.is-primary {
          width: 58px;
          height: 58px;
          background: var(--green-color, #4caf50);
          color: #ffffff;
          --mdc-icon-size: 28px;
          box-shadow: 0 5px 16px rgba(76, 175, 80, 0.34);
        }
        .mp-icon-btn.is-primary:hover {
          filter: brightness(1.06);
          background: var(--green-color, #4caf50);
        }
        .mp-icon-btn.is-muted,
        .mp-step-btn.is-muted {
          background: rgba(244, 67, 54, 0.18);
          color: var(--error-color, #ef5350);
        }
        .mp-volume-block {
          display: flex;
          flex-direction: column;
          gap: 6px;
          width: 100%;
        }
        .mp-volume-caption {
          font-size: 11.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
          padding-left: 2px;
        }
        .mp-vol-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .mp-vol-static {
          width: 38px;
          height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--secondary-text-color);
          --mdc-icon-size: 20px;
          flex-shrink: 0;
        }
        .mj-slider-track {
          position: relative;
          flex: 1;
          width: 100%;
          height: 38px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .mj-slider-track.is-compact {
          height: 32px;
          border-radius: 9px;
        }
        .mj-slider-rail {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: rgba(76, 175, 80, 0.2);
          overflow: hidden;
          pointer-events: none;
        }
        .mj-slider-fill {
          position: relative;
          height: 100%;
          width: calc(18px + (100% - 18px) * var(--slider-ratio, 0));
          background: var(--green-color, #4caf50);
          border-radius: 0 8px 8px 0;
        }
        .mj-slider-thumb {
          position: absolute;
          top: 50%;
          right: 7px;
          width: 4px;
          height: 50%;
          max-height: 18px;
          border-radius: 999px;
          transform: translateY(-50%);
          background: #ffffff;
          pointer-events: none;
          transition: height 110ms ease, transform 110ms ease;
        }
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }
        .mp-vol-pct {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          min-width: 36px;
          text-align: right;
          flex-shrink: 0;
        }
        .mp-step-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(60px, 1fr));
          gap: 8px;
        }
        .mp-step-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          height: 38px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, transform 90ms ease;
        }
        .mp-step-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14);
        }
        .mp-step-btn:active {
          transform: scale(0.95);
        }
        .mp-pickers-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 8px;
          width: 100%;
        }
        .mp-picker-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          color: var(--primary-text-color);
          min-height: 44px;
          padding: 6px 12px;
          border-radius: 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          cursor: pointer;
          font-family: inherit;
          text-align: left;
          min-width: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease;
        }
        .mp-picker-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.11);
        }
        .mp-picker-btn.is-open {
          border-color: rgba(76, 175, 80, 0.5);
          background: rgba(76, 175, 80, 0.12);
        }
        .mp-picker-main {
          display: flex;
          align-items: center;
          gap: 9px;
          min-width: 0;
          flex: 1;
        }
        .mp-picker-icon {
          --mdc-icon-size: 18px;
          color: var(--green-color, #4caf50);
          flex-shrink: 0;
        }
        .mp-picker-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .mp-picker-label {
          font-size: 10.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
          line-height: 1.15;
        }
        .mp-picker-value {
          font-size: 13px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.25;
        }
        .mp-picker-chevron {
          --mdc-icon-size: 18px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
          transition: transform 160ms ease;
        }
        .mp-picker-btn.is-open .mp-picker-chevron {
          transform: rotate(180deg);
        }
        .mp-side-col {
          display: flex;
          flex-direction: column;
          flex: 0 0 auto;
          gap: 10px;
          padding: 12px;
          border-radius: 16px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          min-width: 0;
          overflow: hidden;
        }
        .mp-side-tabs {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 4px;
          padding: 3px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
        }
        .mp-side-tab {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 600;
          padding: 7px 10px;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          cursor: pointer;
          --mdc-icon-size: 16px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease;
        }
        .mp-side-tab.is-active {
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.16);
        }
        .mp-side-tab.is-active ha-icon {
          color: var(--green-color, #4caf50);
        }
        .mp-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
          padding: 0 2px;
        }
        .mp-section-title {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          --mdc-icon-size: 16px;
        }
        .mp-side-scroll {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 0;
        }
        .mp-group-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .mp-peer-row {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 9px 10px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          border: 1px solid transparent;
        }
        .mp-peer-row.is-member {
          border-color: rgba(76, 175, 80, 0.28);
          background: rgba(76, 175, 80, 0.08);
        }
        .mp-peer-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .mp-peer-toggle {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 0;
          min-width: 0;
          flex: 1;
          text-align: left;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-peer-toggle:disabled {
          cursor: default;
        }
        .mp-peer-check {
          width: 24px;
          height: 24px;
          border-radius: 8px;
          background: rgba(127, 127, 127, 0.2);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          line-height: 0;
          --mdc-icon-size: 16px;
        }
        .mp-peer-check ha-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--mdc-icon-size);
          height: var(--mdc-icon-size);
          line-height: 0;
        }
        .mp-peer-check.checked {
          background: #4caf50;
          color: #0b1f0d;
        }
        .mp-peer-name {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mp-leader-tag {
          font-size: 10.5px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.2);
          color: var(--green-color, #4caf50);
          flex-shrink: 0;
        }
        .mp-transfer-btn {
          appearance: none;
          border: 1px solid rgba(76, 175, 80, 0.35);
          background: rgba(76, 175, 80, 0.12);
          color: var(--green-color, #4caf50);
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          padding: 5px 9px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 14px;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-transfer-btn:hover {
          background: rgba(76, 175, 80, 0.22);
        }
        .mp-peer-vol {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .mp-queue-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          color: var(--secondary-text-color);
          margin: 4px 2px 2px;
        }
        .mp-queue-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .mp-queue-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px 8px;
          border-radius: 11px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          border: 1px solid transparent;
          transition: background-color 120ms ease, border-color 120ms ease;
        }
        .mp-queue-row.is-clickable {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-queue-row.is-clickable:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.13);
          border-color: rgba(76, 175, 80, 0.24);
        }
        .mp-queue-row.is-now {
          border-color: rgba(76, 175, 80, 0.3);
          background: rgba(76, 175, 80, 0.1);
        }
        .mp-queue-row.is-loading {
          border-color: rgba(76, 175, 80, 0.5);
          background: rgba(76, 175, 80, 0.14);
        }
        .mp-queue-play-icon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 16px;
        }
        .mp-queue-thumb {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          object-fit: cover;
          flex-shrink: 0;
          background: rgba(76, 175, 80, 0.14);
        }
        .mp-queue-thumb-icon {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 19px;
        }
        .mp-queue-text {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .mp-queue-title {
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .mp-queue-sub {
          font-size: 11px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .mp-queue-status {
          padding: 18px 10px;
          text-align: center;
          font-size: 12.5px;
          color: var(--secondary-text-color);
        }
        .mp-refresh-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          --mdc-icon-size: 14px;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-refresh-btn:hover {
          color: var(--primary-text-color);
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
        }
        .mp-spin-sm {
          width: 13px;
          height: 13px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.3);
          border-top-color: var(--green-color, #4caf50);
          animation: mpSpin 700ms linear infinite;
          box-sizing: border-box;
        }
        @keyframes mpSpin {
          to {
            transform: rotate(360deg);
          }
        }
        @container (min-width: 600px) {
          .mp-layout.has-side {
            display: grid;
            flex: 1 1 auto;
            min-height: 0;
            grid-template-columns: minmax(0, 1fr) minmax(272px, 340px);
            gap: 20px;
            align-items: stretch;
          }
          .mp-layout.has-side .mp-player-col {
            flex: 1 1 auto;
            justify-content: center;
            gap: 18px;
          }
          .mp-layout.has-side .mp-stage {
            flex: 0 1 auto;
            padding: 12px 4px 0;
          }
          .mp-layout.has-side .mp-art {
            width: 192px;
            height: 192px;
          }
          .mp-layout.has-side .mp-side-col {
            min-height: 0;
            max-height: min(620px, calc(86dvh - 130px));
            overflow: hidden;
          }
          .mp-layout.has-side .mp-side-scroll {
            flex: 1 1 auto;
            min-height: 0;
            overflow-y: auto;
            padding-right: 2px;
          }
        }
      </style>
      <div id="dialog-mount"></div>
    `}_syncThemeVars(e){try{let t=e?window.getComputedStyle(e):null,n=document.querySelector("home-assistant"),r=n?window.getComputedStyle(n):null,a=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let o of on){let s=t?.getPropertyValue(o)?.trim()||r?.getPropertyValue(o)?.trim()||a?.getPropertyValue(o)?.trim()||"";s?this.style.setProperty(o,s):this.style.removeProperty(o)}}catch{}}_getLiveHass(){let e=document.querySelector("home-assistant")?.hass;return e&&(this._hass=e),this._hass}open(e,t,n,r={}){if(!n)return;let a=this._hasHistoryEntry;this._teardownDialogOnly(),this._originHost=e||null,this._hass=t||document.querySelector("home-assistant")?.hass||null,this._entityId=n,this._options=r||{},this._isOpen=!0,this._lastRenderSignature="",this._pendingGroupPeers.clear(),this._clearPendingState(),this._queueData=null,this._queueEntityId="",this._queueKey="",this._queueLoading=!1,this._queueError="",this._queueRequestSeq+=1;let o=++this._openToken;this._historyToken=`mj_mp_${o}`;try{let d={...window.history.state&&typeof window.history.state=="object"?window.history.state:{},__mjMediaPopupToken:this._historyToken};a?window.history.replaceState(d,"",window.location.href):window.history.pushState(d,"",window.location.href),this._hasHistoryEntry=!0}catch{this._hasHistoryEntry=!1}this._syncThemeVars(e),this._contentContainer||(this._contentContainer=document.createElement("div"),this._contentContainer.className="mp-popup-body",Pn(this._contentContainer));let s=this._collectSnapshot();this._activeSideTab=s.isMusicAssistant&&(!s.canGroup||s.groupMembers.length<=1)&&s.hasLoadedMedia?"queue":s.canGroup?"group":"queue",this._renderBody(s,!0);let l=Fc();l?this._mountNativeDialog(l,o,s):this._openFallbackDialog(s),window.addEventListener("popstate",this._boundPopState,!0),window.addEventListener("location-changed",this._boundLocationClose),window.addEventListener("keydown",this._boundKeyDown),this._subscribeLiveState(),s.isMusicAssistant&&this._loadQueueForSnapshot(s,!1)}_consumeHistoryEntryWithBack(e=null){if(!this._hasHistoryEntry){typeof e=="function"&&e();return}this._hasHistoryEntry=!1,this._historyToken="";let t=!1,n=null,r=()=>{t||(t=!0,window.removeEventListener("popstate",a,!0),n!==null&&(window.clearTimeout(n),n=null),typeof e=="function"&&e())},a=o=>{o.stopImmediatePropagation(),r()};window.addEventListener("popstate",a,!0),n=window.setTimeout(r,250);try{window.history.back()}catch{r()}}_closeInternal({popHistory:e=!0,animate:t=!0,onAfterHistoryPop:n=null}={}){if(!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal){e?this._consumeHistoryEntryWithBack(n):typeof n=="function"&&n();return}if(this._isOpen=!1,this._closeDropdown(),this._unsubscribeLiveState(),this._stopProgressTicker(),window.removeEventListener("popstate",this._boundPopState,!0),window.removeEventListener("location-changed",this._boundLocationClose),window.removeEventListener("keydown",this._boundKeyDown),t&&this._activeDialogEl){let r=this._openToken;this._closeCleanupTimer!==null&&window.clearTimeout(this._closeCleanupTimer),this._closeCleanupTimer=window.setTimeout(()=>{this._closeCleanupTimer=null,r===this._openToken&&!this._isOpen&&(this._openToken+=1,this._teardownDialogOnly())},380),this._activeDialogEl.open=!1}else this._openToken+=1,this._teardownDialogOnly();e?this._consumeHistoryEntryWithBack(n):typeof n=="function"&&n()}close(){this._closeInternal({popHistory:!0,animate:!0})}_clearPendingState(){this._pendingPlayback=null,this._pendingPlaybackTimer!==null&&(window.clearTimeout(this._pendingPlaybackTimer),this._pendingPlaybackTimer=null),this._pendingTransport=null,this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null)}_setPendingPlayback({uri:e="",title:t="",image:n="",previousTitle:r=""}){this._pendingPlaybackTimer!==null&&window.clearTimeout(this._pendingPlaybackTimer),this._pendingPlayback={uri:e,title:t,image:n,entityId:this._entityId,previousTitle:r,startedAt:Date.now()},this._pendingPlaybackTimer=window.setTimeout(()=>{this._pendingPlaybackTimer=null,this._pendingPlayback=null,this._isOpen&&this._refreshIfChanged()},9e3)}_setPendingTransport(e){this._pendingTransportTimer!==null&&window.clearTimeout(this._pendingTransportTimer),this._pendingTransport={entityId:this._entityId,targetState:e,startedAt:Date.now()},this._pendingTransportTimer=window.setTimeout(()=>{this._pendingTransportTimer=null,this._pendingTransport=null,this._isOpen&&this._refreshIfChanged()},9e3)}_teardownDialogOnly(){this._clearPendingState(),this._closeCleanupTimer!==null&&(window.clearTimeout(this._closeCleanupTimer),this._closeCleanupTimer=null),this._closeDropdown(),this._unsubscribeLiveState(),this._stopProgressTicker(),window.removeEventListener("popstate",this._boundPopState,!0),window.removeEventListener("location-changed",this._boundLocationClose),window.removeEventListener("keydown",this._boundKeyDown),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null);for(let e of this._peerVolumeTimers.values())window.clearTimeout(e);this._peerVolumeTimers.clear(),this._isDraggingSlider=!1,this._hasPendingRender=!1,this._contentContainer&&this._contentContainer.parentNode&&this._contentContainer.parentNode.removeChild(this._contentContainer),this._popoverHost&&this._popoverHost.parentNode&&this._popoverHost.parentNode.removeChild(this._popoverHost),this._popoverHost=null,this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null)}_closeDropdown(){if(typeof this._closeActiveDropdown=="function"){let e=this._closeActiveDropdown;this._closeActiveDropdown=null,e()}}_subscribeLiveState(){this._unsubscribeLiveState();let e=this._getLiveHass();if(e?.connection&&typeof e.connection.subscribeEvents=="function"){let t=this._openToken;e.connection.subscribeEvents(n=>{if(!this._isOpen||t!==this._openToken)return;let r=n?.data?.entity_id||"";!r||!r.startsWith("media_player.")||window.requestAnimationFrame(()=>{this._isOpen&&t===this._openToken&&this._refreshIfChanged()})},"state_changed").then(n=>{if(t!==this._openToken||!this._isOpen){try{n()}catch{}return}this._stateUnsubscribe=n}).catch(()=>{})}this._hassPollTimer=window.setInterval(()=>{this._isOpen&&this._refreshIfChanged()},900)}_unsubscribeLiveState(){if(typeof this._stateUnsubscribe=="function"){let e=this._stateUnsubscribe;this._stateUnsubscribe=null;try{e()}catch{}}this._hassPollTimer!==null&&(window.clearInterval(this._hassPollTimer),this._hassPollTimer=null)}_stopProgressTicker(){this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._activeProgressMeta=null}_syncProgressTicker(e){e&&e.isPlaying&&e.mediaDuration>0?(this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._isOpen||!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,n=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),r=Math.max(0,Math.min(100,n/this._activeProgressMeta.mediaDuration*100)),a=this._contentContainer?.querySelector("#mp-seek-slider");a&&(a.style.setProperty("--slider-pct",`${r.toFixed(1)}%`),a.setAttribute("aria-valuenow",String(Math.round(n))),a.setAttribute("data-value",String(Math.round(n))));let o=this._contentContainer?.querySelector("#mp-elapsed-label");o&&(o.textContent=bt(n))},1e3))):this._stopProgressTicker()}async _callMaServiceWithResponse(e,t={},n=null){let r=this._getLiveHass();if(!r?.callWS)throw new Error("Home Assistant WebSocket unavailable");let a={type:"call_service",domain:"music_assistant",service:e,service_data:t,return_response:!0};n&&(a.target=n);let o=await r.callWS(a);return o?.response??o}async _loadQueueForSnapshot(e,t=!1,n=!1){if(!e?.isMusicAssistant||!this._isOpen)return;let r=this._getLiveHass();if(!r)return;let a=e.groupLeaderId||e.entityId,o=[a,e.rawState,e.mediaTitle,e.mediaArtist,e.shuffle?1:0,e.repeat,e.mediaDuration].join("|");if(!t&&o===this._queueKey&&this._queueData)return;this._queueKey=o;let s=++this._queueRequestSeq;!n&&(!this._queueData||this._queueEntityId!==a||t)&&(this._queueLoading=!0,this._queueError="",this._refreshSidePanelOnly(e));try{let c=await this._callMaServiceWithResponse("get_queue",{},{entity_id:a});if(s!==this._queueRequestSeq||!this._isOpen)return;let d=c?.[a]||c||null,u=Io(d,e);if(d&&u){let p=Ot(d.current_item);p&&Ei(a,p);let h=r?.services?.music_assistant?.get_queue?.fields||{},m=Number(d.items||0);if(h.limit&&m>0){let g=Math.max(0,Number(d.current_index||0)),f={limit:Math.min(60,m)};h.offset&&(f.offset=g);try{let _=await this._callMaServiceWithResponse("get_queue",f,{entity_id:a});if(s!==this._queueRequestSeq||!this._isOpen)return;let b=_?.[a]||_||null;b&&Array.isArray(b.queue_items)&&(d={...d,queue_items:b.queue_items,queue_offset:h.offset?g:0})}catch{}}}this._queueData=d,this._queueEntityId=a,this._queueLoading=!1,this._queueError=""}catch{if(s!==this._queueRequestSeq||!this._isOpen)return;this._queueLoading=!1,this._queueError=re("queue.error",e.language)}if(this._isOpen){let c=this._collectSnapshot(),d=this._computeSignature(c);d!==this._lastRenderSignature?this._renderBody(c,!1,d):this._refreshSidePanelOnly(c)}}_refreshSidePanelOnly(e){if(!this._contentContainer||!e?.hasSidePanel)return;let t=this._contentContainer.querySelector("#mp-side-col");if(!t){this._renderBody(e,!0);return}let n=t.querySelector(".mp-side-scroll"),r=n?n.scrollTop:0;if(t.innerHTML=this._buildSidePanelInnerHtml(e),this._bindSidePanelEvents(t,e),r>0){let a=t.querySelector(".mp-side-scroll");a&&(a.scrollTop=r)}}_refreshIfChanged(){if(!this._isOpen)return;if(this._isDraggingSlider||this._closeActiveDropdown){this._hasPendingRender=!0;return}let e=this._collectSnapshot(),t=this._computeSignature(e);if(t===this._lastRenderSignature){this._syncProgressTicker(e);return}this._activeDialogEl&&(this._activeDialogEl.headerTitle!==e.displayName&&(this._activeDialogEl.headerTitle=e.displayName,this._activeDialogEl.setAttribute("header-title",e.displayName)),this._activeDialogEl.headerSubtitle!==e.areaName&&(this._activeDialogEl.headerSubtitle=e.areaName,e.areaName?this._activeDialogEl.setAttribute("header-subtitle",e.areaName):this._activeDialogEl.removeAttribute("header-subtitle")),this._hass&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=this._hass)),this._renderBody(e,!1,t),e.isMusicAssistant&&this._loadQueueForSnapshot(e,!1)}_openNativeMoreInfo(){let e=this._entityId,t=this._originHost;this._closeInternal({popHistory:!0,animate:!1,onAfterHistoryPop:()=>{e&&window.setTimeout(()=>{(t?.isConnected?t:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))},30)}})}_navigateFromPopup(e){if(!e)return;let t=this._hasHistoryEntry;this._hasHistoryEntry=!1,this._historyToken="",this._closeInternal({popHistory:!1,animate:!1}),t?window.history.replaceState(null,"",e):window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}_openDeviceInfo(e){e&&this._navigateFromPopup(`/config/devices/device/${encodeURIComponent(e)}`)}_openMediaViewForSpeaker(e){let t=Po();if(t){try{window.localStorage.setItem(Hc,e)}catch{}window.dispatchEvent(new CustomEvent("mj-music-select-speaker",{detail:{entityId:e}})),this._navigateFromPopup(t)}}_openHeaderOverflowMenu(e,t){if(this._closeActiveDropdown){this._closeDropdown();return}let n=[];t.deviceId&&n.push({value:"device_info",label:re("action.device_info",t.language),icon:"mdi:devices"}),n.push({value:"entity_details",label:re("action.entity_details",t.language),icon:"mdi:information-outline"}),this._closeActiveDropdown=ti({hostElement:this,mountContainer:this._popoverHost||this._contentContainer,triggerElement:e,items:n,selectedValue:"",variant:"native-menu",ariaLabel:re("action.more_options",t.language),onSelect:r=>{O("selection"),r==="device_info"?this._openDeviceInfo(t.deviceId):r==="entity_details"&&this._openNativeMoreInfo()},onClose:()=>{this._closeActiveDropdown=null,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}})}_mountNativeDialog(e,t,n){this._renderHostBase(n.hasSidePanel);let r=this.shadowRoot.getElementById("dialog-mount");if(!r)return;let a=document.createElement(e),o=n.hasSidePanel?"large":"medium";a.setAttribute("width",o),a.setAttribute("flexcontent",""),a.setAttribute("header-title",n.displayName),a.headerTitle=n.displayName,n.areaName&&(a.setAttribute("header-subtitle",n.areaName),a.headerSubtitle=n.areaName),a.width=o,a.flexcontent=!0,this._hass&&(a.hass=this._hass);let s=document.createElement("div");if(s.setAttribute("slot","headerActionItems"),s.className="dialog-header-actions",n.isMusicAssistant?Po():null){let h=document.createElement("button");h.type="button",h.className="header-icon-btn";let m=re("action.open_media_view",n.language);h.setAttribute("aria-label",m),h.title=m,h.innerHTML='<ha-icon icon="mdi:music-box-multiple-outline"></ha-icon>',h.addEventListener("click",()=>{O("selection"),this._openMediaViewForSpeaker(n.entityId)}),s.appendChild(h)}let c=document.createElement("button");c.type="button",c.className="header-icon-btn";let d=re("action.more_options",n.language);c.setAttribute("aria-label",d),c.setAttribute("aria-haspopup","listbox"),c.setAttribute("aria-expanded","false"),c.title=d,c.innerHTML='<ha-icon icon="mdi:dots-vertical"></ha-icon>',c.addEventListener("click",h=>{h.stopPropagation(),O("selection"),this._openHeaderOverflowMenu(c,this._collectSnapshot())}),s.appendChild(c),a.appendChild(s),a.appendChild(this._contentContainer);let u=document.createElement("div");u.style.cssText="display:contents;",a.appendChild(u),this._popoverHost=u;let p=()=>{t===this._openToken&&this._closeInternal({popHistory:!0,animate:!1})};a.addEventListener("closed",p),a.addEventListener("after-hide",p),r.appendChild(a),this._activeDialogEl=a,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===a&&this._isOpen&&(a.open=!0)})}_openFallbackDialog(e){this._renderHostBase(e.hasSidePanel);let t=this.shadowRoot.getElementById("dialog-mount");if(!t)return;this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let n=e.hasSidePanel?"780px":"460px",r=document.createElement("div");r.style.cssText="position:fixed;inset:0;pointer-events:auto;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0.5);",r.innerHTML=`
      <div style="width:min(${n},100vw);height:92dvh;max-height:92dvh;display:flex;flex-direction:column;background:var(--primary-background-color,var(--card-background-color));color:var(--primary-text-color);border-radius:22px 22px 0 0;overflow:hidden;padding-bottom:max(18px,env(safe-area-inset-bottom,0px));">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;border-bottom:1px solid var(--divider-color,rgba(127,127,127,0.2));">
          <div style="min-width:0;display:flex;flex-direction:column;">
            ${e.areaName?`<span style="font-size:12px;color:var(--secondary-text-color);">${y(e.areaName)}</span>`:""}
            <span style="font-size:18px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${y(e.displayName)}</span>
          </div>
          <div style="display:inline-flex;align-items:center;gap:2px;">
            <button type="button" class="header-icon-btn" id="fb-more-btn" aria-label="${y(re("action.more_options",e.language))}">
              <ha-icon icon="mdi:dots-vertical"></ha-icon>
            </button>
            <button type="button" class="header-icon-btn" id="fb-close-btn" aria-label="${y(re("action.close",e.language))}">
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
        </div>
        <div style="flex:1;display:flex;flex-direction:column;overflow-y:auto;padding:14px 16px;" id="fb-body"></div>
      </div>
    `,r.querySelector("#fb-body")?.appendChild(this._contentContainer);let a=document.createElement("div");a.style.cssText="display:contents;",r.appendChild(a),this._popoverHost=a;let o=r.querySelector("#fb-more-btn");o?.addEventListener("click",s=>{s.stopPropagation(),O("selection"),this._openHeaderOverflowMenu(o,this._collectSnapshot())}),r.querySelector("#fb-close-btn")?.addEventListener("click",()=>this.close()),r.addEventListener("click",s=>{s.target===r&&this.close()}),t.appendChild(r),this._fallbackPortal=r}_showToast(e){if(!e)return;(this._originHost?.isConnected?this._originHost:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:2800},bubbles:!0,composed:!0}))}_collectSnapshot(){let e=this._getLiveHass(),t=this._entityId,n=oe(this._options,e),r=e?.states?.[t]||null,a=e?.entities?.[t]||null,o=r?.attributes||{},s=String(r?.state||"unavailable").toLowerCase(),l=s==="unavailable"||s==="unknown",c=s==="off"||s==="standby",d=s==="idle",u=s==="playing",p=s==="paused",h=s==="buffering",m=u||p||h||s==="on",g=String(o.device_class||"").toLowerCase()==="tv",f=a?.platform||"",_=f==="music_assistant",b=a?.device_id||"",v=zn(e,t),w=v&&e?.areas?.[v]?.name?String(e.areas[v].name):"",x=Number(o.supported_features||0),S=(x&$c)!==0,A=(x&Mc)!==0,k=(x&Pc)!==0,$=(x&xc)!==0,E=(x&Ic)!==0,T=(x&kc)!==0,P=(x&Tc)!==0,L=(x&Ac)!==0,R=(x&Nc)!==0,C=(x&Dc)!==0,D=(x&Lc)!==0,H=(x&Rc)!==0,N=(x&Oc)!==0,F=t,G=r,W=x,V="";if((m||d)&&g){let Ge=Un(e,t);Ge&&e?.states?.[Ge]&&(F=Ge,G=e.states[Ge],W=Number(G.attributes?.supported_features||0),V=G.attributes?.friendly_name||Ge)}let J=G?.attributes||{},ae=(W&Sc)!==0,U=(W&Cc)!==0,j=(W&Ec)!==0,Z=Number(J.volume_level),de=J.volume_level!==void 0&&J.volume_level!==null&&!Number.isNaN(Z),ve=de?Math.max(0,Math.min(100,Math.round(Z*100))):0,ye=!!J.is_volume_muted,we=p||d?At(t):null,xe=String(o.media_title||(we?we.mediaTitle:"")||"").trim(),z=String(o.app_name||"").trim(),me=String(o.source||"").trim(),ke=g?ft(e,t,xe):{name:xe,icon:null},Te=g?ft(e,t,z):{name:z,icon:null},I=g?ft(e,t,me):{name:me,icon:null},B=o.friendly_name||t,te=_&&qi(B)||B,ge=Vn(r,a,m||d),ee=(m||d)&&!o.icon&&(ke.icon||Te.icon||I.icon)||ge,he=re(`state.${s}`,n),K=o.entity_picture_local||o.entity_picture||g&&(ke.pictureUrl||Te.pictureUrl||I.pictureUrl)||""||(we?we.pictureUrl:""),X=String(K||"").trim(),le=X&&X.toLowerCase()!=="none"&&!Yn.has(X)?X:"",be=ke.name||xe,Se=String(o.media_artist||o.media_series_title||(we?we.mediaArtist:"")||"").trim(),$e=String(o.media_album_name||"").trim(),Ee=Te.name||z,Be=I.name||me,Ie=Array.isArray(o.source_list)?o.source_list.filter(Ge=>typeof Ge=="string"&&Ge.trim()):[],Ae=String(o.sound_mode||"").trim(),je=Array.isArray(o.sound_mode_list)?o.sound_mode_list.filter(Ge=>typeof Ge=="string"&&Ge.trim()):[],Ve=Ht(be),He=Ht(Se),at=Ht($e),ot=Ht(Ee),Qe=Number(o.media_duration||0),_e=Number(o.media_position||0),ie=o.media_position_updated_at?Date.parse(o.media_position_updated_at):0,Me=u&&ie?Math.max(0,(Date.now()-ie)/1e3):0,mt=Qe>0?Math.min(Qe,Math.max(0,_e+Me)):0,it=Array.isArray(o.group_members)?o.group_members.filter(Ge=>typeof Ge=="string"&&Ge):[],Lt=it.length>0?it[0]:t,en=_&&this._queueEntityId===Lt&&this._queueData?.active!==!1&&Number(this._queueData?.items||0)>0&&!!this._queueData?.current_item,zt=!!(be||le||Qe>0||en||m&&(Be||Ee)),Mn=zt&&(be||Be||Ee)||te,Zt=[];Se&&He!==Ve&&Zt.push(Se),$e&&at!==Ve&&at!==He&&Zt.push($e),Zt.length===0&&Ee&&ot!==Ve&&ot!==Ht(Mn)&&Zt.push(Ee);let _i=zt?Zt.join(" \xB7 "):"",tn=N&&f?Wn(e,f):[],nn=N&&tn.length>1,ce=nn||_;if(this._pendingGroupPeers.size>0){let Ge=Date.now(),bi=new Set(it.length>0?it:[Lt]);for(let[yi,Ln]of Array.from(this._pendingGroupPeers.entries()))(bi.has(yi)===Ln.targetInGroup||Ge-Ln.startedAt>8e3)&&this._pendingGroupPeers.delete(yi)}if(this._pendingPlayback&&this._pendingPlayback.entityId===t){let Ge=Date.now()-this._pendingPlayback.startedAt,bi=Ht(be),yi=Ht(this._pendingPlayback.title),Ln=Ht(this._pendingPlayback.previousTitle);(!!bi&&(yi&&(bi===yi||bi.includes(yi)||yi.includes(bi))||bi!==Ln&&u)||Ge>9500)&&(this._pendingPlayback=null,this._pendingPlaybackTimer!==null&&(window.clearTimeout(this._pendingPlaybackTimer),this._pendingPlaybackTimer=null))}this._pendingTransport&&this._pendingTransport.entityId===t&&(this._pendingTransport.targetState==="playing"&&u||this._pendingTransport.targetState==="paused"&&!u&&!h||Date.now()-this._pendingTransport.startedAt>9500)&&(this._pendingTransport=null,this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null));let Pe=!!(this._pendingPlayback&&this._pendingPlayback.entityId===t),Xe=!!(this._pendingTransport&&this._pendingTransport.entityId===t),dt=h||Pe||Xe,st=k||$||E,Je=m||zt,Ni=!l&&!c&&(m||zt||dt||_&&k)&&(st||Je&&(P||L)),It=!l&&!c&&ae&&de,Mr=!l&&!It&&!c&&(U||j),rn=Si(e,Lt,t),Cn=xi(be,Se),Cr=_&&this._queueEntityId===Lt&&this._queueData?.current_item?.media_item?.favorite===!0,an=!!(rn&&!l&&!c&&(m||zt)&&!dt),Cl=!!(an&&(Cr||ki(Cn)));return{language:n,entityId:t,deviceId:b,areaName:w,platform:f,isMusicAssistant:_,isTv:g,displayName:te,icon:ee,rawState:s,stateLabel:he,isUnavailable:l,isOff:c,isIdle:d,isActive:m,isPlaying:u,isPaused:p,isBuffering:h,hasLoadedMedia:zt,pictureUrl:le,mediaTitle:be,mediaArtist:Se,heroTitle:Mn,heroSubtitle:_i,mediaDuration:Qe,mediaPosition:_e,mediaPositionUpdatedAt:ie,currentPosition:mt,shuffle:o.shuffle===!0,repeat:String(o.repeat||"off").toLowerCase(),supportsTurnOn:S,supportsTurnOff:A,supportsPlay:k,supportsPause:$,supportsStop:E,supportsSeek:T,supportsPrevious:P,supportsNext:L,supportsShuffle:R,supportsRepeat:C,canControlPlayback:st,showSecondaryTransport:Je,showTransportControls:Ni,isLoadingTrack:dt,pendingPlaybackTitle:Pe&&this._pendingPlayback?.title||"",pendingPlaybackImage:Pe&&this._pendingPlayback?.image||"",pendingPlaybackUri:Pe&&this._pendingPlayback?.uri||"",favoriteButtonId:an?rn:null,trackFavKey:Cn,isCurrentFavorited:Cl,supportsSelectSource:D&&Ie.length>0,currentSource:me,currentSourceLabel:Be,sourceList:Ie,supportsSelectSoundMode:H&&je.length>0,currentSoundMode:Ae,soundModeList:je,volumeEntityId:F,volumeTargetLabel:V,supportsVolumeSet:ae,supportsVolumeStep:U,supportsVolumeMute:j,hasNumericVolume:de,showVolumeSlider:It,showVolumeSteps:Mr,volumePercent:ve,isMuted:ye,canGroup:nn,hasSidePanel:ce,groupLeaderId:Lt,groupMembers:it,groupPeers:tn}}_computeSignature(e){let t=e.canGroup?e.groupPeers.map(r=>`${r.entityId}:${r.volumePercent}:${r.isMuted?1:0}`).join(","):"",n=Array.from(this._pendingGroupPeers.keys()).sort().join(",");return[e.language,e.entityId,e.areaName,e.displayName,e.icon,e.rawState,e.pictureUrl,e.heroTitle,e.heroSubtitle,e.mediaDuration,Math.floor(e.mediaPosition),e.shuffle?1:0,e.repeat,e.currentSource,e.sourceList.join(","),e.currentSoundMode,e.soundModeList.join(","),e.volumeEntityId,e.volumePercent,e.isMuted?1:0,e.showSecondaryTransport?1:0,e.showTransportControls?1:0,e.isLoadingTrack?1:0,e.pendingPlaybackUri,e.pendingPlaybackTitle,e.favoriteButtonId||"",e.isCurrentFavorited?1:0,e.groupMembers.join(","),t,n,this._activeSideTab].join("|")}_buildSidePanelInnerHtml(e){let t=e.language,n=e.canGroup&&e.isMusicAssistant,r=n?this._activeSideTab:e.canGroup?"group":"queue",a=new Set(e.groupMembers.length>0?e.groupMembers:[e.groupLeaderId]),o=n?`
        <div class="mp-side-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected="${r==="group"?"true":"false"}"
            class="mp-side-tab ${r==="group"?"is-active":""}"
            data-side-tab="group"
          >
            <ha-icon icon="mdi:speaker-multiple"></ha-icon>
            <span>${y(re("group.tab",t))} (${a.size}/${e.groupPeers.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected="${r==="queue"?"true":"false"}"
            class="mp-side-tab ${r==="queue"?"is-active":""}"
            data-side-tab="queue"
          >
            <ha-icon icon="mdi:playlist-play"></ha-icon>
            <span>${y(re("queue.tab",t))}</span>
          </button>
        </div>
      `:"";if(r==="group"&&e.canGroup){let h=e.groupPeers.map(m=>{let g=m.entityId===e.groupLeaderId,f=g||a.has(m.entityId),_=this._pendingGroupPeers.has(m.entityId),b=e.isMusicAssistant&&(e.isActive||e.hasLoadedMedia)&&!f&&!g&&!_;return`
            <div class="mp-peer-row ${f?"is-member":""}">
              <div class="mp-peer-top">
                <button
                  type="button"
                  class="mp-peer-toggle"
                  data-peer-id="${y(m.entityId)}"
                  data-peer-name="${y(m.friendlyName)}"
                  data-member="${f?"1":"0"}"
                  ${g||_?"disabled":""}
                >
                  <span class="mp-peer-check ${f&&!_?"checked":""}">
                    ${_?'<span class="mp-spin-sm"></span>':`<ha-icon icon="${f?"mdi:check":"mdi:plus"}"></ha-icon>`}
                  </span>
                  <span class="mp-peer-name">${y(m.friendlyName)}</span>
                  ${g?`<span class="mp-leader-tag">${y(re("group.main",t))}</span>`:""}
                </button>
                ${b?`
                      <button
                        type="button"
                        class="mp-transfer-btn"
                        data-transfer-id="${y(m.entityId)}"
                        data-transfer-name="${y(m.friendlyName)}"
                      >
                        <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                        <span>${y(re("group.move_here",t))}</span>
                      </button>
                    `:""}
              </div>
              ${f&&m.supportsVolume?`
                    <div class="mp-peer-vol">
                      <div
                        class="mj-slider-track is-compact mp-peer-vol-slider"
                        role="slider"
                        tabindex="0"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow="${m.volumePercent}"
                        aria-label="${y(m.friendlyName)}"
                        data-peer-vol-id="${y(m.entityId)}"
                        data-value="${m.volumePercent}"
                        style="--slider-pct:${m.volumePercent}%;--slider-ratio:${(m.volumePercent/100).toFixed(4)};"
                      >
                        <div class="mj-slider-rail">
                          <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                        </div>
                      </div>
                      <span class="mp-vol-pct">${m.volumePercent}%</span>
                    </div>
                  `:""}
            </div>
          `}).join("");return`
        ${o}
        ${n?"":`
              <div class="mp-section-header">
                <span class="mp-section-title">
                  <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                  <span>${y(re("group.title",t))}</span>
                </span>
                <span>${a.size}/${e.groupPeers.length}</span>
              </div>
            `}
        <div class="mp-side-scroll">
          <div class="mp-group-list">${h}</div>
        </div>
      `}let s="",l=this._queueData,c=!!l&&Io(l,e),d=c&&l?.current_item||null,u=c&&l?.next_item||null,p=c?Number(l?.items||0):0;if(this._queueLoading)s=`<div class="mp-queue-status">${y(re("queue.loading",t))}</div>`;else if(this._queueError)s=`<div class="mp-queue-status">${y(this._queueError)}</div>`;else{let h=[];if(c&&Array.isArray(l?.queue_items)&&l.queue_items.length>0){let f=d?.queue_item_id||"",_=Number(l.current_index??-1),b=Number(l.queue_offset??0),v=f?l.queue_items.findIndex(w=>w&&w.queue_item_id===f):-1;h=l.queue_items.filter((w,x)=>!w||f&&w.queue_item_id===f?!1:v>=0?x>v:_>=0?b+x>_:!0),h.length===0&&u&&(h=[u])}else u&&(h=[u]);let m=[],g=(f,_=!1,b=!0)=>{if(!f)return"";let v=Lo(f),w=ea(f),x=jc(f),S=Number(f.duration||f.media_item?.duration||0),A=[x,S>0?bt(S):""].filter(Boolean).join(" \xB7 "),k=-1,$=b?Ot(f):null;$&&(k=m.length,m.push(f));let E=k>=0,T=!!(e.pendingPlaybackUri&&$&&$.uri===e.pendingPlaybackUri);return`
          <div
            class="mp-queue-row ${_?"is-now":""} ${E?"is-clickable":""} ${T?"is-loading":""}"
            ${E?`data-queue-play-idx="${k}" role="button" tabindex="0" aria-label="${y(re("action.play",t))}: ${y(w)}"`:""}
          >
            ${v?`<img class="mp-queue-thumb" src="${y(v)}" alt="" data-fallback="1" />`:'<span class="mp-queue-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>'}
            <div class="mp-queue-text">
              <div class="mp-queue-title">${y(w)}</div>
              ${A?`<div class="mp-queue-sub">${y(A)}</div>`:""}
            </div>
            ${E?`<span class="mp-queue-play-icon" aria-hidden="true">${T?'<span class="mp-spin-sm"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}</span>`:""}
          </div>
        `};!c&&e.isActive&&e.mediaTitle?(this._renderedQueueItems=[],s=`<div class="mp-queue-status">${y(re("queue.external_source",t))}</div>`):!d&&h.length===0?(this._renderedQueueItems=[],s=`<div class="mp-queue-status">${y(re("queue.empty",t))}</div>`):(s=`
          ${d?`
                <div class="mp-queue-label">${y(re("queue.now_playing",t))}</div>
                <div class="mp-queue-list">${g(d,!0,!e.isPlaying)}</div>
              `:""}
          ${h.length>0?`
                <div class="mp-queue-label">${y(re("queue.up_next",t))}</div>
                <div class="mp-queue-list">${h.map(f=>g(f,!1,!0)).join("")}</div>
              `:""}
        `,this._renderedQueueItems=m)}return`
      ${o}
      <div class="mp-section-header">
        <span class="mp-section-title">
          <ha-icon icon="mdi:playlist-play"></ha-icon>
          <span>${p>0?y(re("queue.items_count",t,{count:p})):y(re("queue.tab",t))}</span>
        </span>
        <button type="button" class="mp-refresh-btn" id="mp-queue-refresh-btn">
          <ha-icon icon="mdi:refresh"></ha-icon>
          <span>${y(re("action.refresh",t))}</span>
        </button>
      </div>
      <div class="mp-side-scroll">${s}</div>
    `}_renderBody(e,t=!1,n=null){if(!this._contentContainer)return;let r=n||this._computeSignature(e);if(!t&&r===this._lastRenderSignature)return;let a=this._contentContainer.querySelector(".mp-side-scroll"),o=a?a.scrollTop:0;this._lastRenderSignature=r;let s=e.language,l=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",c=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",d=e.repeat==="all"||e.repeat==="one",u=e.mediaDuration>0?Math.max(0,Math.min(100,e.currentPosition/e.mediaDuration*100)):0,p=new Set(e.groupMembers.length>0?e.groupMembers:[e.groupLeaderId]),h=e.canGroup?p.size:0,m=e.isPlaying?e.supportsPause?"mdi:pause":"mdi:stop":"mdi:play",g=e.isPlaying?e.supportsPause?re("action.pause",s):re("action.stop",s):re("action.play",s),f=e.pendingPlaybackTitle||e.heroTitle,_=e.pendingPlaybackImage||e.pictureUrl,b=e.pendingPlaybackTitle?re("state.loading_track",s,{title:e.pendingPlaybackTitle}):e.isLoadingTrack?re("state.buffering",s):e.stateLabel,v=`
      <div class="mp-stage ${e.isOff?"is-off":""}">
        ${e.isLoadingTrack?'<div class="mp-loading-bar" aria-hidden="true"><div class="mp-loading-bar-inner"></div></div>':""}
        ${e.favoriteButtonId?`
              <button
                type="button"
                class="mp-icon-btn is-subtle mp-stage-fav ${e.isCurrentFavorited?"is-favorited":""}"
                id="mp-fav-btn"
                aria-label="${y(re(e.isCurrentFavorited?"action.favorited":"action.favorite",s))}"
                title="${y(re(e.isCurrentFavorited?"action.favorited":"action.favorite",s))}"
              >
                <ha-icon icon="${e.isCurrentFavorited?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
              </button>
            `:""}
        ${!e.isOff&&!e.isUnavailable&&e.supportsTurnOff?`
              <button
                type="button"
                class="mp-icon-btn is-subtle mp-stage-power"
                id="mp-power-off-btn"
                aria-label="${y(re("action.turn_off",s))}"
                title="${y(re("action.turn_off",s))}"
              >
                <ha-icon icon="mdi:power"></ha-icon>
              </button>
            `:""}
        <span id="mp-art-slot">
          ${!e.isOff&&_?`<img class="mp-art" id="mp-art-img" src="${y(_)}" alt="" />`:`<span class="mp-art-fallback"><ha-icon icon="${y(e.icon)}"></ha-icon></span>`}
        </span>
        <div class="mp-meta">
          <div class="mp-title">${y(f)}</div>
          ${e.heroSubtitle&&!e.pendingPlaybackTitle?`<div class="mp-subtitle">${y(e.heroSubtitle)}</div>`:""}
          <div class="mp-pills">
            <span class="mp-status-pill ${!e.isLoadingTrack&&(e.isOff||e.isIdle||e.isUnavailable)?"is-muted-state":""}">
              ${y(b)}
            </span>
            ${h>1?`<span class="mp-group-pill"><ha-icon icon="mdi:speaker-multiple"></ha-icon><span>${y(re("group.speakers_count",s,{count:h}))}</span></span>`:""}
          </div>
          ${e.isOff&&e.supportsTurnOn&&!e.isUnavailable?`
                <button type="button" class="mp-power-cta" id="mp-power-on-btn">
                  <ha-icon icon="mdi:power"></ha-icon>
                  <span>${y(re("action.turn_on",s))}</span>
                </button>
              `:""}
        </div>
      </div>
    `,w=!e.isOff&&e.mediaDuration>0?`
          <div class="mp-seek-wrap">
            <div
              class="mp-seek-track ${e.supportsSeek?"":"is-readonly"}"
              id="mp-seek-slider"
              role="${e.supportsSeek?"slider":"progressbar"}"
              ${e.supportsSeek?'tabindex="0"':""}
              aria-valuemin="0"
              aria-valuemax="${Math.round(e.mediaDuration)}"
              aria-valuenow="${Math.round(e.currentPosition)}"
              aria-label="${y(re("action.seek",s))}"
              data-value="${Math.round(e.currentPosition)}"
              style="--slider-pct:${u.toFixed(1)}%;"
            >
              <div class="mp-seek-rail">
                <div class="mp-seek-fill">
                  ${e.supportsSeek?'<div class="mp-seek-knob"></div>':""}
                </div>
              </div>
            </div>
            <div class="mp-seek-times">
              <span id="mp-elapsed-label">${bt(e.currentPosition)}</span>
              <span>${bt(e.mediaDuration)}</span>
            </div>
          </div>
        `:"",x=e.showTransportControls?`
        <div class="mp-transport">
          ${e.showSecondaryTransport&&e.supportsShuffle?`
                <button
                  type="button"
                  class="mp-icon-btn is-subtle ${e.shuffle?"is-active-toggle":""}"
                  id="mp-shuffle-btn"
                  aria-label="${y(re("action.shuffle",s))}"
                >
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `:""}
          ${e.showSecondaryTransport&&e.supportsPrevious?`
                <button
                  type="button"
                  class="mp-icon-btn"
                  id="mp-prev-btn"
                  aria-label="${y(re("action.previous",s))}"
                >
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `:""}
          ${e.canControlPlayback?`
                <button
                  type="button"
                  class="mp-icon-btn is-primary"
                  id="mp-play-pause-btn"
                  aria-label="${y(g)}"
                >
                  ${e.isLoadingTrack?'<span class="mp-spin"></span>':`<ha-icon icon="${m}"></ha-icon>`}
                </button>
              `:""}
          ${e.showSecondaryTransport&&e.supportsNext?`
                <button
                  type="button"
                  class="mp-icon-btn"
                  id="mp-next-btn"
                  aria-label="${y(re("action.next",s))}"
                >
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `:""}
          ${e.showSecondaryTransport&&e.supportsRepeat?`
                <button
                  type="button"
                  class="mp-icon-btn is-subtle ${d?"is-active-toggle":""}"
                  id="mp-repeat-btn"
                  aria-label="${y(re("action.repeat",s))}"
                >
                  <ha-icon icon="${c}"></ha-icon>
                </button>
              `:""}
        </div>
      `:"",S="";if(e.showVolumeSlider){let T=e.volumeTargetLabel?re("volume.controlling",s,{name:e.volumeTargetLabel}):"";S=`
        <div class="mp-volume-block">
          ${T?`<span class="mp-volume-caption">${y(T)}</span>`:""}
          <div class="mp-vol-row">
            ${e.supportsVolumeMute?`
                  <button
                    type="button"
                    class="mp-icon-btn is-subtle ${e.isMuted?"is-muted":""}"
                    id="mp-mute-btn"
                    aria-label="${y(re(e.isMuted?"action.unmute":"action.mute",s))}"
                  >
                    <ha-icon icon="${l}"></ha-icon>
                  </button>
                `:`<span class="mp-vol-static"><ha-icon icon="${l}"></ha-icon></span>`}
            <div
              class="mj-slider-track"
              id="mp-volume-slider"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${e.volumePercent}"
              aria-label="${y(T||re("action.volume",s))}"
              data-value="${e.volumePercent}"
              style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
            >
              <div class="mj-slider-rail">
                <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
              </div>
            </div>
            <span class="mp-vol-pct" id="mp-vol-pct">${e.volumePercent}%</span>
          </div>
        </div>
      `}else e.showVolumeSteps&&(S=`
        <div class="mp-step-row">
          ${e.supportsVolumeStep?`<button type="button" class="mp-step-btn" id="mp-vol-down-btn" aria-label="${y(re("action.volume_down",s))}"><ha-icon icon="mdi:volume-minus"></ha-icon></button>`:""}
          ${e.supportsVolumeMute?`<button type="button" class="mp-step-btn ${e.isMuted?"is-muted":""}" id="mp-mute-btn" aria-label="${y(re(e.isMuted?"action.unmute":"action.mute",s))}"><ha-icon icon="${e.isMuted?"mdi:volume-off":"mdi:volume-mute"}"></ha-icon></button>`:""}
          ${e.supportsVolumeStep?`<button type="button" class="mp-step-btn" id="mp-vol-up-btn" aria-label="${y(re("action.volume_up",s))}"><ha-icon icon="mdi:volume-plus"></ha-icon></button>`:""}
        </div>
      `);let A=!e.isUnavailable&&(!e.isOff||e.isTv)&&(e.supportsSelectSource||e.supportsSelectSoundMode)?`
          <div class="mp-pickers-row">
            ${e.supportsSelectSource?`
                  <button
                    type="button"
                    class="mp-picker-btn"
                    id="mp-source-btn"
                    aria-haspopup="listbox"
                    aria-expanded="false"
                  >
                    <span class="mp-picker-main">
                      <ha-icon class="mp-picker-icon" icon="mdi:import"></ha-icon>
                      <span class="mp-picker-text">
                        <span class="mp-picker-label">${y(re("action.source",s))}</span>
                        <span class="mp-picker-value">${y(e.currentSourceLabel||re("action.select_source",s))}</span>
                      </span>
                    </span>
                    <ha-icon class="mp-picker-chevron" icon="mdi:chevron-down"></ha-icon>
                  </button>
                `:""}
            ${e.supportsSelectSoundMode?`
                  <button
                    type="button"
                    class="mp-picker-btn"
                    id="mp-sound-mode-btn"
                    aria-haspopup="listbox"
                    aria-expanded="false"
                  >
                    <span class="mp-picker-main">
                      <ha-icon class="mp-picker-icon" icon="mdi:equalizer"></ha-icon>
                      <span class="mp-picker-text">
                        <span class="mp-picker-label">${y(re("action.sound_mode",s))}</span>
                        <span class="mp-picker-value">${y(e.currentSoundMode||re("action.select_sound_mode",s))}</span>
                      </span>
                    </span>
                    <ha-icon class="mp-picker-chevron" icon="mdi:chevron-down"></ha-icon>
                  </button>
                `:""}
          </div>
        `:"",k=w||x||S||A?`<div class="mp-controls-stack">${w}${x}${S}${A}</div>`:"",$=e.hasSidePanel?`<div class="mp-side-col" id="mp-side-col">${this._buildSidePanelInnerHtml(e)}</div>`:"";this._contentContainer.innerHTML=`
      <div class="mp-layout ${e.hasSidePanel?"has-side":"is-single"}">
        <div class="mp-player-col">
          ${v}
          ${k}
        </div>
        ${$}
      </div>
    `,this._bindPlayerEvents(e);let E=this._contentContainer.querySelector("#mp-side-col");if(E&&(this._bindSidePanelEvents(E,e),o>0)){let T=E.querySelector(".mp-side-scroll");T&&(T.scrollTop=o)}this._syncProgressTicker(e)}_bindPlayerEvents(e){let t=this._contentContainer;if(!t)return;let n=t.querySelector("#mp-art-img");n&&e.pictureUrl&&n.addEventListener("error",()=>{Yn.add(e.pictureUrl);let d=t.querySelector("#mp-art-slot");d&&(d.innerHTML=`<span class="mp-art-fallback"><ha-icon icon="${y(e.icon)}"></ha-icon></span>`)}),t.querySelector("#mp-fav-btn")?.addEventListener("click",async d=>{if(d.stopPropagation(),!e.favoriteButtonId)return;let u=d.currentTarget;O("selection"),u.classList.add("is-favorited","fav-pop");let p=u.querySelector("ha-icon");p&&p.setAttribute("icon","mdi:heart"),!await zi(this._getLiveHass(),e.favoriteButtonId,e.trackFavKey)&&this._isOpen&&(u.classList.remove("is-favorited","fav-pop"),p&&p.setAttribute("icon","mdi:heart-outline"),this._showToast(re("toast.favorite_error",e.language)))}),t.querySelector("#mp-power-on-btn")?.addEventListener("click",()=>{O("light"),this._getLiveHass()?.callService("media_player","turn_on",{entity_id:e.entityId})}),t.querySelector("#mp-power-off-btn")?.addEventListener("click",()=>{O("light"),this._getLiveHass()?.callService("media_player","turn_off",{entity_id:e.entityId})}),t.querySelector("#mp-prev-btn")?.addEventListener("click",()=>{O("light"),this._getLiveHass()?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),t.querySelector("#mp-play-pause-btn")?.addEventListener("click",async()=>{if(e.isLoadingTrack)return;O("light"),this._setPendingTransport(e.isPlaying?"paused":"playing"),this._renderBody(this._collectSnapshot(),!0);let d=await Kn(this._getLiveHass(),e.entityId,{isPlaying:e.isPlaying,supportsPause:e.supportsPause,supportsStop:e.supportsStop,isMusicAssistant:e.isMusicAssistant,queueData:this._queueEntityId===e.groupLeaderId?this._queueData:null});this._isOpen&&(d.action==="started_fallback"?(d.title&&(this._setPendingPlayback({title:d.title,previousTitle:e.mediaTitle}),this._renderBody(this._collectSnapshot(),!0)),window.setTimeout(()=>{this._isOpen&&this._loadQueueForSnapshot(this._collectSnapshot(),!0,!0)},900)):d.action==="empty"?(this._clearPendingState(),this._renderBody(this._collectSnapshot(),!0),this._showToast(re("toast.no_recent_music",e.language))):d.action==="error"&&(this._clearPendingState(),this._renderBody(this._collectSnapshot(),!0)))}),t.querySelector("#mp-next-btn")?.addEventListener("click",()=>{O("light"),this._getLiveHass()?.callService("media_player","media_next_track",{entity_id:e.entityId})}),t.querySelector("#mp-shuffle-btn")?.addEventListener("click",()=>{O("selection"),this._getLiveHass()?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle})}),t.querySelector("#mp-repeat-btn")?.addEventListener("click",()=>{O("selection");let d=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._getLiveHass()?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:d})});let r=t.querySelector("#mp-seek-slider"),a=t.querySelector("#mp-elapsed-label");r&&e.supportsSeek&&e.mediaDuration>0&&yt(r,{min:0,max:Math.round(e.mediaDuration),isSeekSlider:!0,onDragStart:()=>{this._isDraggingSlider=!0},onInput:d=>{a&&(a.textContent=bt(d))},onCommit:d=>{this._getLiveHass()?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number(d)})},onDragEnd:()=>{this._isDraggingSlider=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}}),t.querySelector("#mp-mute-btn")?.addEventListener("click",()=>{O("light"),this._getLiveHass()?.callService("media_player","volume_mute",{entity_id:e.volumeEntityId,is_volume_muted:!e.isMuted})}),t.querySelector("#mp-vol-down-btn")?.addEventListener("click",()=>{O("light"),this._getLiveHass()?.callService("media_player","volume_down",{entity_id:e.volumeEntityId})}),t.querySelector("#mp-vol-up-btn")?.addEventListener("click",()=>{O("light"),this._getLiveHass()?.callService("media_player","volume_up",{entity_id:e.volumeEntityId})});let o=t.querySelector("#mp-volume-slider"),s=t.querySelector("#mp-vol-pct");if(o){let d=u=>{let p=Math.max(0,Math.min(1,Number(u)/100));this._getLiveHass()?.callService("media_player","volume_set",{entity_id:e.volumeEntityId,volume_level:Number(p.toFixed(2))})};yt(o,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:u=>{s&&(s.textContent=`${u}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,d(Number(o.getAttribute("data-value")??u))},120))},onCommit:u=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),d(u)},onDragEnd:()=>{this._isDraggingSlider=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}})}let l=t.querySelector("#mp-source-btn");l?.addEventListener("click",d=>{if(d.stopPropagation(),O("selection"),this._closeActiveDropdown){this._closeDropdown();return}let u=this._getLiveHass(),p=e.sourceList.map(h=>{let m=e.isTv?ft(u,e.entityId,h):{name:h,icon:null};return{value:h,label:m.name||h,icon:m.icon||""}});this._closeActiveDropdown=ti({hostElement:this,mountContainer:this._popoverHost||this._contentContainer,triggerElement:l,items:p,selectedValue:e.currentSource,ariaLabel:re("action.source",e.language),onSelect:h=>{!h||h===e.currentSource||(O("selection"),this._getLiveHass()?.callService("media_player","select_source",{entity_id:e.entityId,source:h}))},onClose:()=>{this._closeActiveDropdown=null,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}})});let c=t.querySelector("#mp-sound-mode-btn");c?.addEventListener("click",d=>{if(d.stopPropagation(),O("selection"),this._closeActiveDropdown){this._closeDropdown();return}let u=e.soundModeList.map(p=>({value:p,label:p,icon:""}));this._closeActiveDropdown=ti({hostElement:this,mountContainer:this._popoverHost||this._contentContainer,triggerElement:c,items:u,selectedValue:e.currentSoundMode,ariaLabel:re("action.sound_mode",e.language),onSelect:p=>{!p||p===e.currentSoundMode||(O("selection"),this._getLiveHass()?.callService("media_player","select_sound_mode",{entity_id:e.entityId,sound_mode:p}))},onClose:()=>{this._closeActiveDropdown=null,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}})})}_bindSidePanelEvents(e,t){e.querySelectorAll("[data-side-tab]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-side-tab");if(!a||a===this._activeSideTab)return;O("selection"),this._activeSideTab=a;let o=this._collectSnapshot();this._refreshSidePanelOnly(o),a==="queue"&&o.isMusicAssistant&&this._loadQueueForSnapshot(o,!1)})}),e.querySelector("#mp-queue-refresh-btn")?.addEventListener("click",()=>{O("selection"),this._loadQueueForSnapshot(this._collectSnapshot(),!0)});let n=async r=>{let a=this._renderedQueueItems[Number(r)],o=Ot(a);if(!a||!o)return;O("light");let s=this._collectSnapshot();this._setPendingPlayback({uri:o.uri,title:o.title||ea(a),image:Lo(a),previousTitle:s.mediaTitle});let l=this._collectSnapshot();this._renderBody(l,!0);let c=s.groupLeaderId||s.entityId,d=await Gn(this._getLiveHass(),c,a);this._isOpen&&(d.ok?window.setTimeout(()=>{this._isOpen&&this._loadQueueForSnapshot(this._collectSnapshot(),!0,!0)},900):(this._clearPendingState(),this._renderBody(this._collectSnapshot(),!0),this._showToast(re("toast.play_error",s.language))))};e.querySelectorAll("[data-queue-play-idx]").forEach(r=>{r.addEventListener("click",()=>{n(r.getAttribute("data-queue-play-idx"))}),r.addEventListener("keydown",a=>{(a.key==="Enter"||a.key===" ")&&(a.preventDefault(),n(r.getAttribute("data-queue-play-idx")))})}),e.querySelectorAll("img[data-fallback]").forEach(r=>{r.addEventListener("error",()=>{let a=r.getAttribute("src");a&&Yn.add(a);let o=document.createElement("span");o.className="mp-queue-thumb-icon",o.innerHTML='<ha-icon icon="mdi:music-note"></ha-icon>',r.replaceWith(o)})}),e.querySelectorAll(".mp-peer-toggle").forEach(r=>{r.addEventListener("click",async()=>{let a=r.getAttribute("data-peer-id"),o=r.getAttribute("data-peer-name")||a,s=r.getAttribute("data-member")==="1";if(!(!a||a===t.groupLeaderId||this._pendingGroupPeers.has(a))){O("selection"),this._pendingGroupPeers.set(a,{targetInGroup:!s,startedAt:Date.now()}),this._refreshSidePanelOnly(this._collectSnapshot());try{s?await this._getLiveHass()?.callService("media_player","unjoin",{entity_id:a}):await this._getLiveHass()?.callService("media_player","join",{entity_id:t.groupLeaderId,group_members:[a]})}catch{this._pendingGroupPeers.delete(a),this._showToast(re("group.update_error",t.language,{name:o})),this._refreshSidePanelOnly(this._collectSnapshot())}}})}),e.querySelectorAll(".mp-transfer-btn").forEach(r=>{r.addEventListener("click",async()=>{let a=r.getAttribute("data-transfer-id"),o=r.getAttribute("data-transfer-name")||a;if(a){O("selection");try{await this._getLiveHass()?.callService("music_assistant","transfer_queue",{entity_id:a,source_player:t.groupLeaderId}),$t(t.groupLeaderId),this._showToast(re("group.transfer_ok",t.language,{name:o})),this._entityId=a,this._clearPendingState(),this._queueData=null,this._queueKey="",this._lastRenderSignature="",this._refreshIfChanged()}catch{this._showToast(re("group.transfer_error",t.language,{name:o}))}}})}),e.querySelectorAll(".mp-peer-vol-slider").forEach(r=>{let a=r.getAttribute("data-peer-vol-id"),o=r.parentElement?.querySelector(".mp-vol-pct");if(!a)return;let s=l=>{let c=Math.max(0,Math.min(1,Number(l)/100));this._getLiveHass()?.callService("media_player","volume_set",{entity_id:a,volume_level:Number(c.toFixed(2))})};yt(r,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:l=>{if(o&&(o.textContent=`${l}%`),!this._peerVolumeTimers.has(a)){let c=window.setTimeout(()=>{this._peerVolumeTimers.delete(a),s(Number(r.getAttribute("data-value")??l))},120);this._peerVolumeTimers.set(a,c)}},onCommit:l=>{let c=this._peerVolumeTimers.get(a);c!==void 0&&(window.clearTimeout(c),this._peerVolumeTimers.delete(a)),s(l)},onDragEnd:()=>{this._isDraggingSlider=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}})})}};customElements.get("mj-media-player-dialog")||customElements.define("mj-media-player-dialog",ta);var Ti=null;function Bc(){if(!Ti||!Ti.isConnected){let i=document.getElementById("mj-media-player-dialog-portal");i?Ti=i:(Ti=document.createElement("mj-media-player-dialog"),Ti.id="mj-media-player-dialog-portal",document.body.appendChild(Ti))}return Ti}function li(i,e,t,n={}){if(!t)return;Bc().open(i,e,t,n)}var ia={en:{"card.name":"MJ Media player card","card.description":"State-aware native-style card for TVs, smart displays, and standalone media players.","state.off":"Off","state.standby":"Standby","state.idle":"Idle","state.on":"On","state.playing":"Playing","state.paused":"Paused","state.buffering":"Buffering","state.unavailable":"Unavailable","state.unknown":"Unknown","action.turn_on":"Turn on","action.turn_off":"Turn off","action.favorite":"Favorite current track","action.favorited":"Added to favorites","action.play":"Play","action.pause":"Pause","action.stop":"Stop","action.previous":"Previous","action.next":"Next","action.mute":"Mute","action.unmute":"Unmute","action.volume":"Volume","action.volume_down":"Volume down","action.volume_up":"Volume up","action.source":"Source","editor.entity":"Media player entity","editor.name":"Name (optional)","editor.show_source_picker":"Show source selector"},da:{"card.name":"MJ Medieafspiller-kort","card.description":"Tilstandsbevidst kort til TV, smart displays og medieafspillere.","state.off":"Slukket","state.standby":"Standby","state.idle":"Inaktiv","state.on":"T\xE6ndt","state.playing":"Afspiller","state.paused":"Sat p\xE5 pause","state.buffering":"Indl\xE6ser","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","action.turn_on":"T\xE6nd","action.turn_off":"Sluk","action.favorite":"Tilf\xF8j aktuelt nummer til favoritter","action.favorited":"Tilf\xF8jet til favoritter","action.play":"Afspil","action.pause":"Pause","action.stop":"Stop","action.previous":"Forrige","action.next":"N\xE6ste","action.mute":"Sl\xE5 lyd fra","action.unmute":"Sl\xE5 lyd til","action.volume":"Lydstyrke","action.volume_down":"Skru ned","action.volume_up":"Skru op","action.source":"Kilde","editor.entity":"Medieafspiller-entitet","editor.name":"Navn (valgfrit)","editor.show_source_picker":"Vis kildev\xE6lger"}},qc=1,zc=4,Vc=8,Uc=16,Wc=32,Gc=128,Kc=256,Yc=1024,Qc=2048,Xc=4096,Jc=16384,un=new Map,Zc=5*60*1e3;function ed(i){let e=un.get(i);return e?Date.now()-e>Zc?(un.delete(i),!1):!0:!1}function td(i){i&&(un.size>100&&un.clear(),un.set(i,Date.now()))}function ze(i,e="en"){return(ia[e]||ia.en)[i]??ia.en[i]??i}function dn(i){return String(i??"").toLowerCase().replace(/[^a-z0-9æøå]+/g,"")}var na=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._isDraggingVolume=!1,this._hasPendingRender=!1,this._volumeCommitTimer=null,this._hassThrottleTimer=null,this._closeDropdownMenu=null}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"media_player"}}},{name:"name",selector:{text:{}}},{name:"show_source_picker",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ze(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("media_player."))||"",name:"",show_source_picker:!0}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-media-player-card");this._closeSourceMenu(),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._config={name:"",show_source_picker:!0,...e},this._lastRenderSignature="",this._hass&&this._evaluateAndRender(!0)}connectedCallback(){this._config?.entity&&this._hass&&this._evaluateAndRender(!0)}disconnectedCallback(){this._closeSourceMenu(),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._isDraggingVolume=!1,this._hasPendingRender=!1}set hass(e){if(this._hass=e,!(!this._config?.entity||!this.isConnected)){if(this._isDraggingVolume||this._closeDropdownMenu){this._hasPendingRender=!0;return}if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingVolume&&!this._closeDropdownMenu&&this._evaluateAndRender(!1)},150))}}_evaluateAndRender(e=!1){let t=this._collectSnapshot(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){let e=this._hass?.states?.[this._config?.entity]?.state||"off";return["on","playing","paused","buffering"].includes(e)?3:1}getGridOptions(){return{columns:6,min_columns:6,rows:"auto"}}_collectSnapshot(){let e=this._hass,t=this._config,n=oe(t,e),r=t.entity,a=e?.states?.[r]||null,o=e?.entities?.[r]||null,s=a?.attributes||{},l=String(a?.state||"unavailable").toLowerCase(),c=l==="unavailable"||l==="unknown",d=l==="playing",u=l==="paused",p=l==="idle",h=l==="buffering",m=String(s.device_class||"").toLowerCase()==="tv",g=t.show_grace_paused===!0&&(u||p)?At(r):null,f=!1;if(t.show_grace_paused===!0&&p){let _e=String(s.media_title||s.app_name||(g?g.mediaTitle:"")||"").trim(),ie=String(s.media_artist||s.media_series_title||(g?g.mediaArtist:"")||"").trim();f=si({entityId:r,stateObject:a,isTv:m,isIdleState:!0,isTvPassthrough:!m&&oi({isTv:m,source:s.source||"",mediaTitle:_e,appName:s.app_name||"",mediaArtist:ie,mediaDuration:Number(s.media_duration||0)}),mediaTitle:_e,mediaArtist:ie,mediaDuration:Number(s.media_duration||0)}).isActive}let _=u||f,b=d||_||h||l==="on",v=Number(s.supported_features||0),w=(v&Gc)!==0,x=(v&Kc)!==0,S=(v&Jc)!==0,A=(v&qc)!==0,k=(v&Xc)!==0,$=(v&Uc)!==0,E=(v&Wc)!==0,T=(v&Qc)!==0,P=r,L=a,R=v;if(b&&m){let _e=Un(e,r);_e&&e?.states?.[_e]&&(P=_e,L=e.states[_e],R=Number(L.attributes?.supported_features||0))}let C=L?.attributes||{},D=(R&zc)!==0,H=(R&Yc)!==0,N=(R&Vc)!==0,F=Number(C.volume_level),G=C.volume_level!==void 0&&C.volume_level!==null&&!Number.isNaN(F),W=G?Math.max(0,Math.min(100,Math.round(F*100))):0,V=!!C.is_volume_muted,J=String(s.media_title||(g?g.mediaTitle:"")||"").trim(),ae=String(s.app_name||"").trim(),U=String(s.source||"").trim(),j=m?ft(e,r,J):{name:J,icon:null},Z=m?ft(e,r,ae):{name:ae,icon:null},de=m?ft(e,r,U):{name:U,icon:null},ve=t.name||s.friendly_name||r,ye=Vn(a,o,b),we=b&&!s.icon&&(j.icon||Z.icon||de.icon)||ye,xe=ze(f?"state.paused":`state.${l}`,n),z=s.entity_picture_local||s.entity_picture||m&&(j.pictureUrl||Z.pictureUrl||de.pictureUrl)||""||(g?g.pictureUrl:""),me=String(z||"").trim(),ke=me&&me.toLowerCase()!=="none"&&!ed(me)?me:"",Te=j.name||J,I=String(s.media_artist||s.media_series_title||s.media_album_name||(g?g.mediaArtist:"")||"").trim(),B=Z.name||ae,te=U,ge=de.name||U,ee=Array.isArray(s.source_list)?s.source_list.filter(_e=>typeof _e=="string"&&_e.trim()):[],he=S||A||k,K=t.show_source_picker!==!1&&T&&ee.length>0,X=dn(Te),le=dn(I),be=dn(B),Se=dn(ge),$e=dn(ve),Ee=!X||Se&&X===Se||be&&X===be||$e&&X===$e,Be=d||_||h?xe:!K&&ge&&Se!==$e?ge:"",Ie="",Ae="";if(Ee)K?(Ie="",Ae=Be?"":xe):(Ie=ge||B||"",Ae=Ie&&Ie!==xe?xe:Ie?"":xe);else{Ie=Te;let _e=[];I&&le!==X&&_e.push(I),!K&&B&&be!==X&&be!==le?_e.push(B):!K&&ge&&Se!==X&&Se!==le&&_e.push(ge),Ae=_e.join(" \xB7 ")}let je=Array.isArray(s.group_members)?s.group_members.filter(_e=>typeof _e=="string"&&_e):[],Ve=je.length>0?je[0]:r,He=m?null:Si(e,Ve,r),at=xi(Te,I),ot=b&&He&&(Te||d||_)?He:null,Qe=!!(ot&&ki(at));return{language:n,entityId:r,isTv:m,displayName:ve,icon:we,rawState:l,stateLabel:xe,isUnavailable:c,isActive:b,isPlaying:d,isPaused:_,isBuffering:h,pictureUrl:ke,activeBadge:Be,primaryLine:Ie,secondaryLine:Ae,supportsTurnOn:w,supportsTurnOff:x,supportsPlay:S,supportsPause:A,supportsStop:k,supportsPrevious:$,supportsNext:E,canControlPlayback:he,showSourcePicker:K,currentSource:te,currentSourceLabel:ge,sourceList:ee,volumeEntityId:P,supportsVolumeSet:D,supportsVolumeStep:H,supportsVolumeMute:N,hasNumericVolume:G,volumePercent:W,isMuted:V,favoriteButtonId:ot,trackFavKey:at,isCurrentFavorited:Qe}}_computeSignature(e=null){let t=e||this._collectSnapshot();return[t.language,t.displayName,t.icon,t.rawState,t.pictureUrl,t.activeBadge,t.primaryLine,t.secondaryLine,t.supportsTurnOn?1:0,t.supportsTurnOff?1:0,t.canControlPlayback?1:0,t.supportsPrevious?1:0,t.supportsNext?1:0,t.showSourcePicker?1:0,t.currentSource,t.sourceList.join(","),t.volumeEntityId,t.supportsVolumeSet?1:0,t.supportsVolumeStep?1:0,t.supportsVolumeMute?1:0,t.hasNumericVolume?t.volumePercent:-1,t.isMuted?1:0,t.favoriteButtonId||"",t.isCurrentFavorited?1:0].join("|")}_closeSourceMenu(){if(typeof this._closeDropdownMenu=="function"){let t=this._closeDropdownMenu;this._closeDropdownMenu=null,t()}let e=this.shadowRoot?.getElementById("source-trigger-btn");e&&(e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"))}_openSourceMenu(e,t){if(this._closeSourceMenu(),!e||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;let n=t.sourceList.map(r=>{let a=t.isTv?ft(this._hass,t.entityId,r):{name:r,icon:null},o=Array.isArray(attributes.group_members)?attributes.group_members.filter(p=>typeof p=="string"&&p):[],s=o.length>0?o[0]:entityId,l=isTv?null:Si(hass,s,entityId),c=xi(mediaTitle,mediaArtist),u=!!((isActive&&l&&(mediaTitle||isPlaying||isPaused)?l:null)&&ki(c));return{value:r,label:a.name||r,icon:a.icon||""}});this._closeDropdownMenu=ti({hostElement:this,triggerElement:e,items:n,selectedValue:t.currentSource,ariaLabel:ze("action.source",t.language),onSelect:r=>{!r||r===t.currentSource||(O("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:r}))},onClose:()=>{this._closeDropdownMenu=null,this._hasPendingRender&&this.isConnected&&!this._isDraggingVolume&&(this._hasPendingRender=!1,this._evaluateAndRender(!1))}})}_openMoreInfo(){li(this,this._hass,this._config.entity,{language:this._config.language})}_render(e=null){if(!this.shadowRoot||!this._config?.entity)return;let t=e||this._collectSnapshot();this._closeSourceMenu();let n=t.isMuted?"mdi:volume-off":t.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",r=t.isPlaying?t.supportsPause?"mdi:pause":"mdi:stop":"mdi:play",a=t.isPlaying?t.supportsPause?ze("action.pause",t.language):ze("action.stop",t.language):ze("action.play",t.language),o=t.isActive?`
        <div class="active-header" id="player-header" role="button" tabindex="0" aria-label="${y(t.displayName)}">
          <span class="art-slot" id="art-slot">
            ${t.pictureUrl?`<img class="art-img" id="art-img" src="${y(t.pictureUrl)}" alt="" />`:`<span class="active-icon"><ha-icon icon="${y(t.icon)}"></ha-icon></span>`}
          </span>
          <div class="active-meta">
            <div class="active-title-row">
              <span class="player-name">${y(t.displayName)}</span>
              ${t.activeBadge?`<span class="state-chip ${t.isPlaying?"is-playing":""}">${y(t.activeBadge)}</span>`:""}
            </div>
            ${t.primaryLine?`<span class="media-primary">${y(t.primaryLine)}</span>`:""}
            ${t.secondaryLine?`<span class="media-secondary">${y(t.secondaryLine)}</span>`:""}
          </div>
          ${t.supportsTurnOff?`
                <button
                  type="button"
                  class="icon-btn power-off-btn"
                  id="power-off-btn"
                  aria-label="${y(ze("action.turn_off",t.language))}"
                  title="${y(ze("action.turn_off",t.language))}"
                >
                  <ha-icon icon="mdi:power"></ha-icon>
                </button>
              `:""}
        </div>
        ${t.canControlPlayback||t.showSourcePicker?`
              <div class="controls-row">
                ${t.canControlPlayback?`
                      <div class="transport-group">
                        ${t.supportsPrevious?`
                              <button
                                type="button"
                                class="icon-btn"
                                id="prev-btn"
                                aria-label="${y(ze("action.previous",t.language))}"
                              >
                                <ha-icon icon="mdi:skip-previous"></ha-icon>
                              </button>
                            `:""}
                        <button
                          type="button"
                          class="icon-btn play-btn"
                          id="play-pause-btn"
                          aria-label="${y(a)}"
                        >
                          <ha-icon icon="${r}"></ha-icon>
                        </button>
                        ${t.supportsNext?`
                              <button
                                type="button"
                                class="icon-btn"
                                id="next-btn"
                                aria-label="${y(ze("action.next",t.language))}"
                              >
                                <ha-icon icon="mdi:skip-next"></ha-icon>
                              </button>
                            `:""}
                        ${t.favoriteButtonId?`
                              <button
                                type="button"
                                class="icon-btn ${t.isCurrentFavorited?"is-favorited":""}"
                                id="fav-btn"
                                aria-label="${y(ze(t.isCurrentFavorited?"action.favorited":"action.favorite",t.language))}"
                                title="${y(ze(t.isCurrentFavorited?"action.favorited":"action.favorite",t.language))}"
                              >
                                <ha-icon icon="${t.isCurrentFavorited?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
                              </button>
                            `:""}
                      </div>
                    `:""}
                ${t.showSourcePicker?`
                      <button
                        type="button"
                        class="source-trigger"
                        id="source-trigger-btn"
                        aria-haspopup="listbox"
                        aria-expanded="false"
                        aria-label="${y(ze("action.source",t.language))}"
                      >
                        <ha-icon class="source-lead-icon" icon="mdi:import"></ha-icon>
                        <span class="source-trigger-label">${y(t.currentSourceLabel||ze("action.source",t.language))}</span>
                        <ha-icon class="source-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `:""}
              </div>
            `:""}
        ${t.supportsVolumeSet?`
              <div class="volume-row">
                ${t.supportsVolumeMute?`
                      <button
                        type="button"
                        class="icon-btn icon-btn-sm ${t.isMuted?"is-muted":""}"
                        id="mute-btn"
                        aria-label="${y(ze(t.isMuted?"action.unmute":"action.mute",t.language))}"
                      >
                        <ha-icon icon="${n}"></ha-icon>
                      </button>
                    `:`<span class="vol-static-icon"><ha-icon icon="${n}"></ha-icon></span>`}
                <div
                  class="mj-slider-track"
                  id="volume-slider"
                  role="slider"
                  tabindex="0"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${t.volumePercent}"
                  aria-label="${y(ze("action.volume",t.language))}"
                  data-value="${t.volumePercent}"
                  style="--slider-pct:${t.volumePercent}%;--slider-ratio:${(t.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="vol-pct" id="vol-pct">${t.volumePercent}%</span>
              </div>
            `:t.supportsVolumeStep?`
                <div class="volume-step-row">
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-down-btn"
                    aria-label="${y(ze("action.volume_down",t.language))}"
                  >
                    <ha-icon icon="mdi:volume-minus"></ha-icon>
                  </button>
                  ${t.supportsVolumeMute?`
                        <button
                          type="button"
                          class="step-btn ${t.isMuted?"is-muted":""}"
                          id="mute-btn"
                          aria-label="${y(ze(t.isMuted?"action.unmute":"action.mute",t.language))}"
                        >
                          <ha-icon icon="${t.isMuted?"mdi:volume-off":"mdi:volume-mute"}"></ha-icon>
                        </button>
                      `:""}
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-up-btn"
                    aria-label="${y(ze("action.volume_up",t.language))}"
                  >
                    <ha-icon icon="mdi:volume-plus"></ha-icon>
                  </button>
                </div>
              `:""}
      `:`
        <div class="idle-row" id="player-header" role="button" tabindex="0" aria-label="${y(t.displayName)}">
          <span class="idle-icon ${t.isUnavailable?"is-unavailable":""}">
            <ha-icon icon="${y(t.icon)}"></ha-icon>
          </span>
          <div class="idle-meta">
            <span class="player-name">${y(t.displayName)}</span>
            <span class="player-state">${y(t.stateLabel)}</span>
          </div>
          ${t.supportsTurnOn&&!t.isUnavailable?`
                <button
                  type="button"
                  class="icon-btn power-on-btn"
                  id="power-on-btn"
                  aria-label="${y(ze("action.turn_on",t.language))}"
                  title="${y(ze("action.turn_on",t.language))}"
                >
                  <ha-icon icon="mdi:power"></ha-icon>
                </button>
              `:""}
        </div>
      `;this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          container-type: inline-size;
        }
        ha-card {
          padding: 12px 14px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 12px;
          transition: border-color 180ms ease, background 180ms ease;
        }
        ha-card.is-active {
          background:
            linear-gradient(135deg, rgba(76, 175, 80, 0.11) 0%, rgba(76, 175, 80, 0.02) 55%, transparent 100%),
            var(--ha-card-background, var(--card-background-color));
          border-color: rgba(76, 175, 80, 0.28);
        }
        .idle-row,
        .active-header {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .idle-icon,
        .active-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 22px;
        }
        .idle-icon {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
        }
        .idle-icon.is-unavailable {
          opacity: 0.5;
        }
        .active-icon {
          width: 48px;
          height: 48px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
          --mdc-icon-size: 24px;
        }
        .art-slot {
          display: inline-flex;
          flex-shrink: 0;
        }
        .art-img {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          object-fit: cover;
          display: block;
          background: rgba(76, 175, 80, 0.14);
        }
        .idle-meta,
        .active-meta {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
          gap: 2px;
        }
        .active-title-row {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .player-name {
          font-size: 14px;
          font-weight: 600;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .player-state,
        .media-secondary {
          font-size: 12px;
          line-height: 1.25;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .media-primary {
          font-size: 13px;
          font-weight: 500;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .state-chip {
          font-size: 10.5px;
          font-weight: 600;
          line-height: 1;
          padding: 3px 7px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          white-space: nowrap;
          max-width: 110px;
          overflow: hidden;
          text-overflow: ellipsis;
          flex-shrink: 0;
        }
        .state-chip.is-playing {
          background: rgba(76, 175, 80, 0.18);
          color: var(--green-color, #4caf50);
        }
        .icon-btn {
          appearance: none;
          border: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, transform 90ms ease, color 140ms ease;
        }
        .icon-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.15);
        }
        .icon-btn:active {
          transform: scale(0.92);
        }
        .icon-btn-sm {
          width: 34px;
          height: 34px;
          --mdc-icon-size: 18px;
        }
        .power-on-btn {
          color: var(--primary-text-color);
        }
        .power-off-btn {
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
        }
        .power-off-btn:hover {
          background: rgba(244, 67, 54, 0.16);
          color: var(--error-color, #ef5350);
        }
        .play-btn {
          width: 40px;
          height: 40px;
          background: rgba(76, 175, 80, 0.2);
          color: var(--green-color, #4caf50);
          --mdc-icon-size: 22px;
        }
        .play-btn:hover {
          background: rgba(76, 175, 80, 0.3);
        }
        .icon-btn.is-muted,
        .step-btn.is-muted {
          background: rgba(244, 67, 54, 0.18);
          color: var(--error-color, #ef5350);
        }
        .icon-btn.is-favorited {
          background: rgba(233, 30, 99, 0.18);
          color: #e91e63;
        }
        .icon-btn.fav-pop ha-icon {
          animation: mjTileHeartPop 320ms cubic-bezier(0.2, 1.4, 0.4, 1);
        }
        @keyframes mjTileHeartPop {
          0% { transform: scale(0.75); }
          50% { transform: scale(1.28); }
          100% { transform: scale(1); }
        }
        .controls-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }
        .transport-group {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .source-trigger {
          appearance: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 36px;
          padding: 0 10px 0 11px;
          border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          max-width: 100%;
          min-width: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
        }
        .source-trigger:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
        }
        .source-trigger:active {
          transform: scale(0.96);
        }
        .source-trigger.is-open {
          border-color: rgba(76, 175, 80, 0.45);
          background: rgba(76, 175, 80, 0.14);
        }
        .source-lead-icon {
          --mdc-icon-size: 16px;
          color: var(--green-color, #4caf50);
          flex-shrink: 0;
        }
        .source-trigger-label {
          max-width: 148px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .source-chevron {
          --mdc-icon-size: 16px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
          transition: transform 160ms ease;
        }
        .source-trigger.is-open .source-chevron {
          transform: rotate(180deg);
        }
        .volume-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .vol-static-icon {
          width: 30px;
          height: 30px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--secondary-text-color);
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .mj-slider-track {
          position: relative;
          flex: 1;
          width: 100%;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .mj-slider-rail {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: rgba(76, 175, 80, 0.2);
          overflow: hidden;
          pointer-events: none;
        }
        .mj-slider-fill {
          position: relative;
          height: 100%;
          width: calc(18px + (100% - 18px) * var(--slider-ratio, 0));
          background: var(--green-color, #4caf50);
          border-radius: 0 8px 8px 0;
        }
        .mj-slider-thumb {
          position: absolute;
          top: 50%;
          right: 7px;
          width: 4px;
          height: 50%;
          max-height: 18px;
          border-radius: 999px;
          transform: translateY(-50%);
          background: #ffffff;
          pointer-events: none;
          transition: height 110ms ease, transform 110ms ease;
        }
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }
        .vol-pct {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          min-width: 34px;
          text-align: right;
          flex-shrink: 0;
        }
        .volume-step-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(54px, 1fr));
          gap: 8px;
        }
        .step-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          height: 36px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 19px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, transform 90ms ease;
        }
        .step-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.13);
        }
        .step-btn:active {
          transform: scale(0.95);
        }
      </style>
      <ha-card class="${t.isActive?"is-active":""}">
        ${o}
      </ha-card>
    `,this._bindEvents(t)}_bindEvents(e){let t=this.shadowRoot.getElementById("player-header");t?.addEventListener("click",s=>{s.target.closest("button")||(O("selection"),this._openMoreInfo())}),t?.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),O("selection"),this._openMoreInfo())});let n=this.shadowRoot.getElementById("art-img");n&&e.pictureUrl&&n.addEventListener("error",()=>{td(e.pictureUrl);let s=this.shadowRoot?.getElementById("art-slot");s&&(s.innerHTML=`<span class="active-icon"><ha-icon icon="${y(e.icon)}"></ha-icon></span>`)}),this.shadowRoot.getElementById("power-on-btn")?.addEventListener("click",s=>{s.stopPropagation(),O("light"),this._hass?.callService("media_player","turn_on",{entity_id:e.entityId})}),this.shadowRoot.getElementById("power-off-btn")?.addEventListener("click",s=>{s.stopPropagation(),O("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),this.shadowRoot.getElementById("prev-btn")?.addEventListener("click",s=>{s.stopPropagation(),O("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),this.shadowRoot.getElementById("play-pause-btn")?.addEventListener("click",s=>{s.stopPropagation(),O("light");let l=e.isPlaying?e.supportsPause?"media_pause":"media_stop":e.supportsPlay?"media_play":"media_play_pause";this._hass?.callService("media_player",l,{entity_id:e.entityId})}),this.shadowRoot.getElementById("next-btn")?.addEventListener("click",s=>{s.stopPropagation(),O("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId})}),this.shadowRoot.getElementById("fav-btn")?.addEventListener("click",async s=>{if(s.stopPropagation(),!e.favoriteButtonId)return;let l=s.currentTarget;O("selection"),l.classList.add("is-favorited","fav-pop");let c=l.querySelector("ha-icon");c&&c.setAttribute("icon","mdi:heart"),!await zi(this._hass,e.favoriteButtonId,e.trackFavKey)&&this.isConnected&&(l.classList.remove("is-favorited","fav-pop"),c&&c.setAttribute("icon","mdi:heart-outline"))});let r=this.shadowRoot.getElementById("source-trigger-btn");r?.addEventListener("click",s=>{s.stopPropagation(),O("selection"),this._closeDropdownMenu?this._closeSourceMenu():this._openSourceMenu(r,e)}),this.shadowRoot.getElementById("mute-btn")?.addEventListener("click",s=>{s.stopPropagation(),O("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.volumeEntityId,is_volume_muted:!e.isMuted})}),this.shadowRoot.getElementById("vol-down-btn")?.addEventListener("click",s=>{s.stopPropagation(),O("light"),this._hass?.callService("media_player","volume_down",{entity_id:e.volumeEntityId})}),this.shadowRoot.getElementById("vol-up-btn")?.addEventListener("click",s=>{s.stopPropagation(),O("light"),this._hass?.callService("media_player","volume_up",{entity_id:e.volumeEntityId})});let a=this.shadowRoot.getElementById("volume-slider"),o=this.shadowRoot.getElementById("vol-pct");if(a){let s=l=>{let c=Math.max(0,Math.min(1,Number(l)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.volumeEntityId,volume_level:Number(c.toFixed(2))})};yt(a,{min:0,max:100,onDragStart:()=>{this._isDraggingVolume=!0},onInput:l=>{o&&(o.textContent=`${l}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,s(Number(a.getAttribute("data-value")??l))},120))},onCommit:l=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),s(l)},onDragEnd:()=>{this._isDraggingVolume=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._lastRenderSignature=this._computeSignature(),this._render())}})}}};customElements.get("mj-media-player-card")||customElements.define("mj-media-player-card",na);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-media-player-card")||window.customCards.push({type:"mj-media-player-card",name:"MJ Media player card",description:"State-aware native-style card for TVs, smart displays, and standalone media players.",preview:!0});var id=1,nd=2,rd=4,ad=8,od=16,sd=32,ld=256,cd=2048,dd=32768,ud=262144,hd=524288,hn="mj_music_card_selected_player",ra="mj_music_card_speaker_order",aa="mj_music_card_recent_searches",No="mj_music_card_library_view",pn=new Set,oa={en:{"card.name":"MJ Music card","card.description":"First-party Music Assistant player, global search, library browser, and multi-room grouping.","editor.title":"Card title (optional)","editor.default_tab":"Default tab","editor.tab_library":"Library","editor.tab_search":"Search","editor.tab_speakers":"Speakers","editor.tab_queue":"Queue","tabs.library":"Library","tabs.search":"Search","tabs.speakers":"Speakers","tabs.queue":"Queue","player.idle":"Ready to play","player.paused":"Paused","player.playing":"Playing","player.buffering":"Buffering...","player.loading_track":"Loading {title}...","player.off":"Off","player.no_players":"No Music Assistant speakers found.","player.shuffle":"Shuffle","player.previous":"Previous track","player.play_pause":"Play or pause","player.next":"Next track","player.repeat":"Repeat","player.mute":"Toggle mute","player.volume":"Volume","player.power_off":"Turn off speaker","player.favorite":"Favorite current track","player.favorited":"Added to favorites","player.open_ma":"Open Music Assistant","player.more_info":"Open player details","player.manage_group":"Manage speaker group","player.source":"Source","player.select_source":"Select source","search.placeholder":"Search songs, artists, albums, radio, podcasts...","search.clear":"Clear search","search.button":"Search","search.library_only":"Library only","search.empty_prompt":"Search across all connected Music Assistant providers.","search.recent_title":"Recent searches","search.clear_recent":"Clear","search.no_results":"No matching results found.","search.loading":"Searching...","search.error":"Search failed. Check that Music Assistant is online.","type.all":"All","type.track":"Tracks","type.album":"Albums","type.artist":"Artists","type.playlist":"Playlists","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Track","badge.album":"Album","badge.artist":"Artist","badge.playlist":"Playlist","badge.radio":"Radio","badge.podcast":"Podcast","badge.audiobook":"Audiobook","action.play_now":"Play now","action.play_next":"Play next","action.add_queue":"Add to queue","library.favorites":"Favorites","library.refresh":"Refresh","library.view_list":"Switch to list view","library.view_grid":"Switch to grid view","library.loading":"Loading library...","library.empty":"No items in this category yet.","library.error":"Could not load library from Music Assistant.","library.retry":"Try again","speakers.group_hint":"Tap speakers to group with {name}, adjust individual volume, or move music.","speakers.reorder":"Reorder","speakers.reorder_done":"Done","speakers.reorder_reset":"Reset order","speakers.move_up":"Move up","speakers.move_down":"Move down","speakers.main":"Main","speakers.move_here":"Move here","speakers.grouped":"Grouped","speakers.group_error":"Could not update speaker group for {name}.","speakers.transfer_ok":"Moved playback to {name}.","speakers.transfer_error":"Could not move playback to {name}.","queue.now_playing":"Now playing","queue.up_next":"Up next","queue.previously_played":"Previously played ({count})","queue.load_more":"Load more ({remaining} left)","queue.loading_more":"Loading more...","queue.empty":"The playback queue is currently empty.","queue.external_source":"Playing from an external source. Upcoming queue items are only available for Music Assistant playback.","queue.loading":"Loading queue...","queue.items_count":"{count} tracks in queue","queue.error":"Could not load queue details.","toast.playing":"Starting {title} on {player}...","toast.resuming":"Resuming {title} on {player}...","toast.no_recent_music":"No recent music found to resume.","toast.queued_next":"Playing {title} next on {player}.","toast.queued_add":"Added {title} to queue on {player}.","toast.play_error":"Could not start playback on {player}.","toast.favorite_error":"Could not add track to favorites."},da:{"card.name":"MJ Musikkort","card.description":"F\xF8rsteparts Music Assistant-afspiller med global s\xF8gning, bibliotek og h\xF8jttalergruppering.","editor.title":"Korttitel (valgfri)","editor.default_tab":"Standardfane","editor.tab_library":"Bibliotek","editor.tab_search":"S\xF8g","editor.tab_speakers":"H\xF8jttalere","editor.tab_queue":"K\xF8","tabs.library":"Bibliotek","tabs.search":"S\xF8g","tabs.speakers":"H\xF8jttalere","tabs.queue":"K\xF8","player.idle":"Klar til afspilning","player.paused":"Sat p\xE5 pause","player.playing":"Afspiller","player.buffering":"Indl\xE6ser...","player.loading_track":"Indl\xE6ser {title}...","player.off":"Slukket","player.no_players":"Ingen Music Assistant-h\xF8jttalere fundet.","player.shuffle":"Bland","player.previous":"Forrige nummer","player.play_pause":"Afspil eller pause","player.next":"N\xE6ste nummer","player.repeat":"Gentag","player.mute":"Sl\xE5 lyd til eller fra","player.volume":"Lydstyrke","player.power_off":"Sluk h\xF8jttaler","player.favorite":"Tilf\xF8j aktuelt nummer til favoritter","player.favorited":"Tilf\xF8jet til favoritter","player.open_ma":"\xC5bn Music Assistant","player.more_info":"\xC5bn afspillerdetaljer","player.manage_group":"Administrer h\xF8jttalergruppe","player.source":"Kilde","player.select_source":"V\xE6lg kilde","search.placeholder":"S\xF8g efter sange, kunstnere, album, radio, podcasts...","search.clear":"Ryd s\xF8gning","search.button":"S\xF8g","search.library_only":"Kun bibliotek","search.empty_prompt":"S\xF8g p\xE5 tv\xE6rs af alle tilsluttede udbydere i Music Assistant.","search.recent_title":"Seneste s\xF8gninger","search.clear_recent":"Ryd","search.no_results":"Ingen matchende resultater fundet.","search.loading":"S\xF8ger...","search.error":"S\xF8gning fejlede. Tjek at Music Assistant k\xF8rer.","type.all":"Alle","type.track":"Numre","type.album":"Album","type.artist":"Kunstnere","type.playlist":"Playlister","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Nummer","badge.album":"Album","badge.artist":"Kunstner","badge.playlist":"Playliste","badge.radio":"Radio","badge.podcast":"Podcast","badge.audiobook":"Lydbog","action.play_now":"Afspil nu","action.play_next":"Afspil n\xE6ste","action.add_queue":"Tilf\xF8j til k\xF8","library.favorites":"Favoritter","library.refresh":"Opdater","library.view_list":"Skift til listevisning","library.view_grid":"Skift til gittervisning","library.loading":"Indl\xE6ser bibliotek...","library.empty":"Ingen elementer i denne kategori endnu.","library.error":"Kunne ikke indl\xE6se bibliotek fra Music Assistant.","library.retry":"Pr\xF8v igen","speakers.group_hint":"Tryk p\xE5 h\xF8jttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.","speakers.reorder":"Sort\xE9r","speakers.reorder_done":"F\xE6rdig","speakers.reorder_reset":"Nulstil r\xE6kkef\xF8lge","speakers.move_up":"Flyt op","speakers.move_down":"Flyt ned","speakers.main":"Hoved","speakers.move_here":"Flyt hertil","speakers.grouped":"Grupperet","speakers.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","speakers.transfer_ok":"Flyttede afspilning til {name}.","speakers.transfer_error":"Kunne ikke flytte afspilning til {name}.","queue.now_playing":"Afspiller nu","queue.up_next":"N\xE6ste i k\xF8en","queue.previously_played":"Tidligere i k\xF8en ({count})","queue.load_more":"Indl\xE6s flere ({remaining} tilbage)","queue.loading_more":"Indl\xE6ser flere...","queue.empty":"Afspilningsk\xF8en er tom lige nu.","queue.external_source":"Afspiller fra en ekstern kilde. Kommende numre i k\xF8en vises kun ved afspilning via Music Assistant.","queue.loading":"Indl\xE6ser k\xF8...","queue.items_count":"{count} numre i k\xF8en","queue.error":"Kunne ikke hente k\xF8detaljer.","toast.playing":"Starter {title} p\xE5 {player}...","toast.resuming":"Genoptager {title} p\xE5 {player}...","toast.no_recent_music":"Ingen nylig musik fundet at genoptage.","toast.queued_next":"Afspiller {title} som n\xE6ste p\xE5 {player}.","toast.queued_add":"Tilf\xF8jede {title} til k\xF8en p\xE5 {player}.","toast.play_error":"Kunne ikke starte afspilning p\xE5 {player}.","toast.favorite_error":"Kunne ikke tilf\xF8je nummer til favoritter."}};function q(i,e="en",t={}){let r=(oa[e]||oa.en)[i]??oa.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function pd(i,e){if(e?.music_assistant_path)return String(e.music_assistant_path);let t=i?.panels||{};for(let[n,r]of Object.entries(t)){let a=String(n||"").toLowerCase(),o=String(r?.url_path||n||"");if(a.includes("music_assistant")||a==="mass"||o.toLowerCase().includes("music_assistant"))return o.startsWith("/")?o:`/${o}`}return null}function Ro(i,e){try{let t=window.localStorage.getItem(i);return t?JSON.parse(t)??e:e}catch{return e}}function Qn(i,e){try{window.localStorage.setItem(i,JSON.stringify(e))}catch{}}function mn(i){if(!i||typeof i!="object")return"";let e=i.media_item?.album?.image,t=[typeof i.image=="string"?i.image:i.image?.path,i.image_url,i.media_item?.image&&(typeof i.media_item.image=="string"?i.media_item.image:i.media_item.image?.path),i.media_item?.image_url,i.media_item?.metadata?.images?.[0]?.path,i.media_item?.metadata?.images?.[0]?.url,typeof e=="string"?e:e?.path,i.media_item?.album?.image_url,i.media_item?.album?.metadata?.images?.[0]?.path,i.media_item?.album?.metadata?.images?.[0]?.url,i.metadata?.images?.[0]?.path,i.metadata?.images?.[0]?.url];for(let n of t)if(typeof n=="string"&&n.trim()&&!pn.has(n.trim()))return n.trim();return""}function Do(i){return String(i||"").trim().toLowerCase().replace(/\s+/g," ")}function ca(i){return!i||typeof i!="object"?"":String(i.media_item?.name||i.name||"").trim()}function sa(i,e){if(!i||typeof i!="object"||i.active===!1)return!1;let t=String(i.state||"").toLowerCase();if(e?.isPlaying&&t&&["idle","off","standby"].includes(t))return!1;let n=Do(e?.title);if(n){let r=Do(ca(i.current_item));if(!r||r!==n&&!r.includes(n)&&!n.includes(r))return!1}return!0}function Xn(i){if(!i||typeof i!="object")return"";let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=Array.isArray(e.artists)?e.artists.map(r=>r?.name).filter(Boolean):e.artist?[typeof e.artist=="string"?e.artist:e.artist?.name].filter(Boolean):[],n=typeof e.album=="string"?e.album:e.album?.name||"";return[t.join(", "),n].filter(Boolean).join(" \xB7 ")}function la(i){switch(String(i||"").toLowerCase()){case"album":return"mdi:album";case"artist":return"mdi:account-music";case"playlist":return"mdi:playlist-music";case"radio":return"mdi:radio";case"podcast":return"mdi:podcast";default:return"mdi:music-note"}}function md(i){if(!i||typeof i!="object")return[];let e=[["tracks","track"],["albums","album"],["artists","artist"],["playlists","playlist"],["radio","radio"],["podcasts","podcast"],["audiobooks","audiobook"]],t=[],n=new Set;for(let[r,a]of e){let o=i[r];if(Array.isArray(o))for(let s of o){if(!s||typeof s!="object")continue;let l=s.uri||s.item_id||"";!l||n.has(l)||(n.add(l),t.push({uri:l,name:s.name||l,subtitle:Xn(s),mediaType:String(s.media_type||a).toLowerCase(),image:mn(s),favorite:s.favorite===!0}))}}if(t.length===0&&Array.isArray(i.items))for(let r of i.items){let a=r?.uri||r?.item_id||"";!a||n.has(a)||(n.add(a),t.push({uri:a,name:r.name||a,subtitle:Xn(r),mediaType:String(r.media_type||"track").toLowerCase(),image:mn(r),favorite:r.favorite===!0}))}return t}var da=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._progressInterval=null,this._searchDebounceTimer=null,this._volumeCommitTimer=null,this._pendingClearTimer=null,this._pendingTransportTimer=null,this._isDraggingSlider=!1,this._shellMounted=!1,this._resolvedConfigEntryId=null,this._configEntryPromise=null,this._selectedEntityId=null;try{let r=window.localStorage.getItem(hn);r&&(this._selectedEntityId=r)}catch{}let e=Ro(ra,[]);this._customSpeakerOrder=Array.isArray(e)?e.filter(r=>typeof r=="string"):[];let t=Ro(aa,[]);this._recentSearches=Array.isArray(t)?t.filter(r=>typeof r=="string"&&r.trim()).slice(0,5):[],this._activeTab="library",this._reorderMode=!1,this._pendingPlayback=null,this._pendingTransport=null,this._pendingGroupPeers=new Map,this._searchQuery="",this._searchTypeFilter="all",this._searchLibraryOnly=!1,this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._searchRequestSeq=0,this._libraryMediaType="playlist",this._libraryFavoritesOnly=!1;let n="grid";try{let r=window.localStorage.getItem(No);(r==="list"||r==="grid")&&(n=r)}catch{}this._libraryViewMode=n,this._libraryCache=new Map,this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryRequestSeq=0,this._libraryRetryTimer=null,this._libraryAutoRetries=0,this._queueData=null,this._queueEntityId="",this._queueLoading=!1,this._queueLoadingMore=!1,this._queueShowPrevious=!1,this._queueError="",this._lastQueueKey="",this._queueRequestSeq=0,this._queueRetryTimer=null,this._queueRefreshTimer=null,this._speakerVolumeTimers=new Set,this._stripOverflowCleanups=new WeakMap,this._activeStripCleanups=new Set,this._closeSourceDropdown=null,this._lastRoomsSig="",this._lastHeroSig="",this._lastTabsSig="",this._lastSpeakersSig="",this._activeProgressMeta=null,this._shouldScrollSelectedChip=!1,this._boundExternalSelect=r=>{let a=r?.detail?.entityId;typeof a=="string"&&a&&this._applyExternalSpeakerSelection(a)}}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"library",label:"Library"},{value:"search",label:"Search"},{value:"speakers",label:"Speakers"},{value:"queue",label:"Queue"}]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return q(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{default_tab:"library"}}setConfig(e){this._config={default_tab:"library",...e||{}},["library","search","speakers","queue"].includes(this._config.default_tab)&&(this._activeTab=this._config.default_tab),this._config.config_entry_id&&(this._resolvedConfigEntryId=this._config.config_entry_id),this._renderAll(!0)}_applyExternalSpeakerSelection(e){if(!e||typeof e!="string")return;let t=e!==this._selectedEntityId;this._selectedEntityId=e;try{window.localStorage.setItem(hn,e)}catch{}t&&(this._lastQueueKey="",this._queueData=null,this._queueShowPrevious=!1),this._shouldScrollSelectedChip=!0,this.isConnected&&(this._renderAll(!0),this._scrollSelectedSpeakerChipIntoView())}_scrollSelectedSpeakerChipIntoView(){!this._shouldScrollSelectedChip||!this.shadowRoot||!this._selectedEntityId||window.requestAnimationFrame(()=>{if(!this.isConnected||!this.shadowRoot)return;let e=this.shadowRoot.querySelector("#rooms-slot .rooms-strip"),t=e?.querySelector(".room-chip.active");if(t&&e){let n=t.offsetLeft-Math.max(0,(e.clientWidth-t.offsetWidth)/2);e.scrollTo({left:Math.max(0,n),behavior:"smooth"}),this._shouldScrollSelectedChip=!1}})}connectedCallback(){window.addEventListener("mj-music-select-speaker",this._boundExternalSelect);try{let e=window.localStorage.getItem(hn);e&&e!==this._selectedEntityId&&(this._selectedEntityId=e,this._lastQueueKey="",this._queueData=null,this._queueShowPrevious=!1,this._shouldScrollSelectedChip=!0)}catch{}this._renderAll(!0),this._scrollSelectedSpeakerChipIntoView()}disconnectedCallback(){window.removeEventListener("mj-music-select-speaker",this._boundExternalSelect),this._closeSourceMenu(),this._isDraggingSlider=!1;for(let e of this._activeStripCleanups)e();this._activeStripCleanups.clear();for(let e of this._speakerVolumeTimers)window.clearTimeout(e);this._speakerVolumeTimers.clear(),this._queueRefreshTimer!==null&&(window.clearTimeout(this._queueRefreshTimer),this._queueRefreshTimer=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null)}set hass(e){let t=!this._hass;if(this._hass=e,!!this.isConnected){if(t){this._renderAll(!0),this._scrollSelectedSpeakerChipIntoView();return}this._isDraggingSlider||this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingSlider&&this._renderAll(!1)},320))}}_showToast(e){e&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}_clearPendingTransport(){this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._pendingTransport=null}_clearPendingPlayback(){this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingPlayback&&(this._pendingPlayback=null,this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel())}_recordRecentSearch(e){let t=String(e||"").trim();if(!t)return;let n=[t,...this._recentSearches.filter(r=>r.toLowerCase()!==t.toLowerCase())].slice(0,5);this._recentSearches=n,Qn(aa,n)}_discoverSpeakers(){if(!this._hass?.states)return[];let e=new Set(this._config.excluded_entities||[]),t=new Set(this._config.excluded_labels||[]),n=Array.isArray(this._config.entities)?this._config.entities.filter(p=>typeof p=="string"):null,r=this._hass.entities||{},a=this._hass.devices||{},o=this._hass.areas||{},s=this._hass.floors||{},l=n||Object.keys(this._hass.states),c=[];for(let p of l){if(!p.startsWith("media_player.")||e.has(p))continue;let h=this._hass.states[p];if(!h)continue;let m=r[p],g=[],f=m?.device_id||null,_=new Set;for(;f&&!_.has(f)&&g.length<6;){_.add(f);let C=a[f];if(!C)break;g.push(C),f=C.parent_device_id||null}if(!n&&(m?.platform!=="music_assistant"||m&&(m.hidden===!0||m.hidden_by!=null||m.disabled_by!=null)||g.some(C=>C.disabled_by!=null)||t.size>0&&[...Array.isArray(m?.labels)?m.labels:[],...g.flatMap(D=>Array.isArray(D.labels)?D.labels:[])].some(D=>t.has(D))))continue;let b=h.attributes||{},v=Number(b.supported_features||0),w=b.entity_picture_local||b.entity_picture||"",x=w&&!pn.has(w)?w:"",S=typeof b.volume_level=="number"?b.volume_level:null,A=String(b.source||"").trim(),k=Array.isArray(b.source_list)?b.source_list.filter(C=>typeof C=="string"&&C.trim()):[],$=Array.isArray(b.group_members)?b.group_members.filter(C=>typeof C=="string"):[],E=b.device_class==="tv",T=m?.area_id||g.find(C=>C.area_id)?.area_id||"",P=T?o[T]:null,L=P?.floor_id?s[P.floor_id]:null,R=typeof L?.level=="number"?L.level:Number.POSITIVE_INFINITY;c.push({entityId:p,friendlyName:qi(b.friendly_name||p),areaName:P?.name||"",floorLevel:R,state:h.state,isPlaying:h.state==="playing",isPaused:h.state==="paused",isBuffering:h.state==="buffering",isActive:h.state==="playing"||h.state==="paused"||h.state==="buffering",isUnavailable:h.state==="unavailable",title:b.media_title||"",artist:b.media_artist||b.media_series_title||"",album:b.media_album_name||"",pictureUrl:x,icon:b.icon||(E?"mdi:television":"mdi:speaker"),volumePercent:S!==null?Math.round(Math.max(0,Math.min(1,S))*100):50,isMuted:b.is_volume_muted===!0,shuffle:b.shuffle===!0,repeat:String(b.repeat||"off"),mediaDuration:Number(b.media_duration||0),mediaPosition:Number(b.media_position||0),mediaPositionUpdatedAt:b.media_position_updated_at?Date.parse(b.media_position_updated_at):0,groupMembers:$,groupLeaderId:$.length>0?$[0]:p,supportsPause:(v&id)!==0,supportsSeek:(v&nd)!==0,supportsVolume:(v&rd)!==0,supportsMute:(v&ad)!==0,supportsPrev:(v&od)!==0,supportsNext:(v&sd)!==0,supportsTurnOff:(v&ld)!==0,supportsSelectSource:(v&cd)!==0,currentSource:A,sourceList:k,supportsShuffle:(v&dd)!==0,supportsRepeat:(v&ud)!==0,supportsGrouping:(v&hd)!==0,configEntryId:m?.config_entry_id||g[0]?.primary_config_entry||(Array.isArray(g[0]?.config_entries)?g[0].config_entries[0]:null)||null})}let d=this._customSpeakerOrder.length>0?this._customSpeakerOrder:Array.isArray(this._config.speaker_order)?this._config.speaker_order:[],u=new Map(d.map((p,h)=>[p,h]));return c.sort((p,h)=>{let m=u.has(p.entityId)?u.get(p.entityId):Number.POSITIVE_INFINITY,g=u.has(h.entityId)?u.get(h.entityId):Number.POSITIVE_INFINITY;if(m!==g)return m-g;if(p.floorLevel!==h.floorLevel)return p.floorLevel-h.floorLevel;let f=(p.areaName||"zzz").localeCompare(h.areaName||"zzz");return f!==0?f:p.friendlyName.localeCompare(h.friendlyName)})}_pickSelectedSpeaker(e){if(!e.length)return null;if(this._selectedEntityId){let o=e.find(s=>s.entityId===this._selectedEntityId);if(o)return o}let t=e.find(o=>o.isPlaying&&o.groupLeaderId===o.entityId),n=e.find(o=>o.isPlaying),r=e.find(o=>o.isPaused),a=t||n||r||e[0];return this._selectedEntityId=a.entityId,a}async _resolveConfigEntryId(e){if(this._resolvedConfigEntryId)return this._resolvedConfigEntryId;for(let n of e)if(n.configEntryId)return this._resolvedConfigEntryId=n.configEntryId,this._resolvedConfigEntryId;if(this._configEntryPromise)return this._configEntryPromise;this._configEntryPromise=(async()=>{try{let n=await this._hass?.callWS({type:"config_entries/get",domain:"music_assistant"});if(Array.isArray(n)&&n[0]?.entry_id)return this._resolvedConfigEntryId=n[0].entry_id,this._resolvedConfigEntryId}catch{}if(e[0]?.entityId)try{let n=await this._hass?.callWS({type:"config/entity_registry/get",entity_id:e[0].entityId});if(n?.config_entry_id)return this._resolvedConfigEntryId=n.config_entry_id,this._resolvedConfigEntryId}catch{}return null})();let t=await this._configEntryPromise;return this._configEntryPromise=null,t}async _callMaServiceWithResponse(e,t={},n=void 0){let r={type:"call_service",domain:"music_assistant",service:e,service_data:t,return_response:!0};n&&(r.target=n);let a=await this._hass.callWS(r);return a?.response??a}async _playItem(e,t="replace"){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n),a=oe(this._config,this._hass);if(!r||!e?.uri||!this._hass)return;O("light"),(t==="replace"||t==="play")&&(this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:e.uri,title:e.name,image:e.image||"",speakerId:r.entityId,previousTitle:r.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},1e4),this._renderHero(r,n,a,!0),this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel());let o={entity_id:r.entityId,media_id:e.uri,enqueue:t};e.mediaType&&e.mediaType!=="all"&&(o.media_type=e.mediaType);try{if(await this._hass.callService("music_assistant","play_media",o),(t==="replace"||t==="play")&&Ei(r.entityId,{uri:e.uri,mediaType:e.mediaType,title:e.name}),t==="next"||t==="add"){let s=t==="next"?"toast.queued_next":"toast.queued_add";this._showToast(q(s,a,{title:e.name,player:r.friendlyName}))}this._activeTab==="queue"&&this._scheduleQueueRefresh(800)}catch{if(!this.isConnected)return;this._pendingPlayback?.uri===e.uri&&this._clearPendingPlayback(),this._renderAll(!0),this._showToast(q("toast.play_error",a,{player:r.friendlyName}))}}_scheduleQueueRefresh(e=700){this._queueRefreshTimer!==null&&window.clearTimeout(this._queueRefreshTimer),this._queueRefreshTimer=window.setTimeout(()=>{this._queueRefreshTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0,!1,!0)},e)}_closeSourceMenu(){if(typeof this._closeSourceDropdown=="function"){let e=this._closeSourceDropdown;this._closeSourceDropdown=null,e()}}_resolveSourceIcon(e){let t=String(e||"").toLowerCase();return t.includes("music assistant")||t.includes("queue")?"mdi:playlist-music":/\b(tv|hdmi|e?arc|optical|spdif)\b/.test(t)?"mdi:television":t.includes("airplay")||t.includes("cast")||t.includes("spotify")?"mdi:cast-audio":t.includes("bluetooth")?"mdi:bluetooth-audio":t.includes("line")||t.includes("aux")?"mdi:audio-input-stereo-minijack":"mdi:import"}_openSpeakerSourceMenu(e,t,n){if(this._closeSourceMenu(),!e||!t||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;let r=t.sourceList.map(a=>({value:a,label:a,icon:this._resolveSourceIcon(a)}));this._closeSourceDropdown=ti({hostElement:this,triggerElement:e,items:r,selectedValue:t.currentSource,ariaLabel:q("player.select_source",n),onSelect:a=>{!a||a===t.currentSource||(O("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:a}),this._scheduleQueueRefresh(800))},onClose:()=>{this._closeSourceDropdown=null}})}async _runSearch(e=null){let t=(e!==null?e:this._searchQuery).trim();this._searchQuery=t;let n=oe(this._config,this._hass);if(!t){this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._renderSearchResultsOnly();return}let r=++this._searchRequestSeq;this._searchLoading=!0,this._searchError="",this._renderSearchResultsOnly();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(r!==this._searchRequestSeq)return;if(!o){this._searchLoading=!1,this._searchError=q("search.error",n),this._renderSearchResultsOnly();return}let s={config_entry_id:o,name:t,limit:12,library_only:this._searchLibraryOnly};this._searchTypeFilter!=="all"&&(s.media_type=[this._searchTypeFilter]);try{let l=await this._callMaServiceWithResponse("search",s);if(r!==this._searchRequestSeq)return;this._searchResults=md(l),this._searchHasRun=!0,this._searchLoading=!1,this._searchError="",this._recordRecentSearch(t)}catch{if(r!==this._searchRequestSeq)return;this._searchLoading=!1,this._searchError=q("search.error",n)}this._renderSearchResultsOnly()}async _loadLibrary(e=!1){if(!this._hass)return;let t=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;if(!e&&this._libraryCache.has(t)){this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();return}this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),e&&(this._libraryAutoRetries=0);let n=++this._libraryRequestSeq,r=oe(this._config,this._hass);this._libraryLoading=!0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(n!==this._libraryRequestSeq)return;if(!o){if(this._libraryAutoRetries<2){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=q("library.error",r),this._libraryErrorMissingEntry=!0,this._renderActivePanel();return}let s={config_entry_id:o,media_type:this._libraryMediaType,limit:24};if(this._libraryFavoritesOnly){let l=this._hass?.services?.music_assistant?.get_library?.fields||{};"favorite"in l?s.favorite=!0:"favorites_only"in l?s.favorites_only=!0:s.favorite=!0}try{let l=await this._callMaServiceWithResponse("get_library",s);if(n!==this._libraryRequestSeq)return;let d=(Array.isArray(l?.items)?l.items:[]).map(u=>({uri:u?.uri||u?.item_id||"",name:u?.name||u?.uri||"",subtitle:Xn(u),mediaType:String(u?.media_type||this._libraryMediaType).toLowerCase(),image:mn(u),favorite:u?.favorite===!0})).filter(u=>u.uri);this._libraryCache.set(t,d),this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0}catch(l){if(n!==this._libraryRequestSeq)return;console.warn("[mj-music-card] get_library failed:",l);let c=String(l?.code||""),d=String(l?.message||"");if(!(c==="invalid_format"||c==="service_validation_error"||d.includes("extra keys"))&&this._libraryAutoRetries<1){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=q("library.error",r),this._libraryErrorMissingEntry=!1}this.isConnected&&this._activeTab==="library"&&this._renderActivePanel()}async _loadQueue(e=!1,t=!1,n=!1){let r=this._discoverSpeakers(),a=this._pickSelectedSpeaker(r);if(!a||!this._hass)return;let o=a.groupLeaderId||a.entityId,s=[o,a.state,a.title,a.artist,a.shuffle?1:0,a.repeat,a.mediaDuration].join("|");if(!e&&s===this._lastQueueKey&&this._queueData)return;this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null),this._lastQueueKey=s;let l=++this._queueRequestSeq,c=oe(this._config,this._hass);!n&&(!this._queueData||this._queueEntityId!==o||e&&!t)&&(this._queueLoading=!0,this._queueError="",this._renderActivePanel());try{let u=await this._callMaServiceWithResponse("get_queue",{},{entity_id:o});if(l!==this._queueRequestSeq)return;let p=u?.[o]||u||null,h=sa(p,a);if(p&&h){let m=Ot(p.current_item);m&&Ei(o,m);let g=this._hass?.services?.music_assistant?.get_queue?.fields||{},f=Number(p.items||0);if(g.limit&&f>0){let _=Math.max(0,Number(p.current_index||0)),b=!!g.offset,v=100,w=200,x=b&&f>w&&_>50?Math.max(0,_-20):0,S=b?Math.min(f,x+w):Math.min(f,w),A=[],k=x;try{for(;k<S;){let $=S-k,E=Math.min(v,$),T={limit:E};b&&(T.offset=k);let P=await this._callMaServiceWithResponse("get_queue",T,{entity_id:o});if(l!==this._queueRequestSeq)return;let L=P?.[o]||P||null,R=Array.isArray(L?.queue_items)?L.queue_items:[];if(R.length===0||(A.push(...R),k+=R.length,!b||R.length<E))break}A.length>0&&(p={...p,queue_items:A,queue_offset:x,queue_loaded_end:x+A.length})}catch{}}}else p&&p.active!==!1&&a.isActive&&!t&&(this._queueRetryTimer=window.setTimeout(()=>{this._queueRetryTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0,!0)},900));this._queueEntityId!==o&&(this._queueShowPrevious=!1),this._queueData=p,this._queueEntityId=o,this._queueLoading=!1,this._queueLoadingMore=!1,this._queueError=""}catch{if(l!==this._queueRequestSeq)return;this._queueLoading=!1,this._queueLoadingMore=!1,this._queueError=q("queue.error",c)}this.isConnected&&this._activeTab==="queue"&&this._renderActivePanel()}async _loadMoreQueueItems(){if(this._queueLoadingMore||!this._queueData||!this._queueEntityId||!this._hass)return;let e=this._hass?.services?.music_assistant?.get_queue?.fields||{};if(!e.limit||!e.offset)return;let t=Number(this._queueData.items||0),n=Number(this._queueData.queue_offset??0),r=Array.isArray(this._queueData.queue_items)?this._queueData.queue_items:[],a=Number(this._queueData.queue_loaded_end??n+r.length);if(a>=t)return;let o=this._queueRequestSeq;this._queueLoadingMore=!0,this._renderActivePanel();try{let s=Math.min(100,t-a),l=await this._callMaServiceWithResponse("get_queue",{limit:s,offset:a},{entity_id:this._queueEntityId});if(o!==this._queueRequestSeq)return;let c=l?.[this._queueEntityId]||l||null,d=Array.isArray(c?.queue_items)?c.queue_items:[];if(d.length>0){let u=[...r,...d];this._queueData={...this._queueData,queue_items:u,queue_loaded_end:a+d.length}}else this._queueData={...this._queueData,queue_loaded_end:t}}catch{}finally{o===this._queueRequestSeq&&(this._queueLoadingMore=!1,this.isConnected&&this._activeTab==="queue"&&this._renderActivePanel())}}_syncProgressTicker(e){if(e&&e.isPlaying&&e.mediaDuration>0){this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,n=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),r=Math.max(0,Math.min(100,n/this._activeProgressMeta.mediaDuration*100)),a=this.shadowRoot?.getElementById("hero-seek-slider"),o=this.shadowRoot?.getElementById("hero-elapsed");if(a){let s=Math.round(n);a.setAttribute("data-value",String(s)),a.setAttribute("aria-valuenow",String(s)),a.style.setProperty("--slider-pct",`${r.toFixed(1)}%`)}o&&(o.textContent=bt(n))},1e3));return}this._activeProgressMeta=null,this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null)}_bindHorizontalOverflowFade(e){if(!e)return;let t=this._stripOverflowCleanups.get(e);t&&(t(),this._activeStripCleanups.delete(t));let n=ut(e);this._stripOverflowCleanups.set(e,n),this._activeStripCleanups.add(n)}_jumpToSpeakersTab(){let e=oe(this._config,this._hass);this._activeTab!=="speakers"&&(this._activeTab="speakers",this._renderTabs(e,!0),this._renderActivePanel())}_ensureShell(){this._shellMounted||(this._shellMounted=!0,this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        ha-card.music-shell {
          container-type: inline-size;
          container-name: musiccard;
          overflow: hidden;
          border-radius: var(--ha-card-border-radius, 18px);
          background: var(--ha-card-background, var(--card-background-color));
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .music-body {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-width: 0;
        }
        .music-deck {
          min-width: 0;
        }
        .music-browser {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        .rooms-strip {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding-bottom: 2px;
        }
        .rooms-strip::-webkit-scrollbar {
          display: none;
        }
        .rooms-strip.has-more-right,
        .filter-row.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .rooms-strip.has-more-left,
        .filter-row.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .rooms-strip.has-more-left.has-more-right,
        .filter-row.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        .room-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
          background: rgba(127, 127, 127, 0.08);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 11px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          white-space: nowrap;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 15px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .room-chip.grouped-member {
          border-color: rgba(76, 175, 80, 0.34);
          background: rgba(76, 175, 80, 0.08);
          color: var(--primary-text-color);
        }
        .room-chip.selected {
          background: rgba(76, 175, 80, 0.18);
          border-color: rgba(76, 175, 80, 0.52);
          color: var(--primary-text-color);
          font-weight: 600;
        }
        .room-chip.playing .room-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4caf50;
          box-shadow: 0 0 8px rgba(76, 175, 80, 0.7);
          flex-shrink: 0;
        }
        .room-group-badge {
          font-size: 10px;
          font-weight: 700;
          padding: 1px 6px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.24);
          color: #4caf50;
        }
        .room-link-icon {
          color: #4caf50;
          --mdc-icon-size: 13px;
        }
        .hero-box {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 14px;
          border-radius: 16px;
          background:
            linear-gradient(135deg, rgba(76, 175, 80, 0.13) 0%, rgba(76, 175, 80, 0.03) 58%, transparent 100%),
            rgba(127, 127, 127, 0.06);
          border: 1px solid rgba(76, 175, 80, 0.22);
        }
        .hero-loading-bar {
          position: absolute;
          left: 0;
          right: 0;
          top: 0;
          height: 3px;
          background: rgba(76, 175, 80, 0.18);
          overflow: hidden;
        }
        .hero-loading-bar-inner {
          height: 100%;
          width: 38%;
          background: #4caf50;
          border-radius: 2px;
          animation: mjShimmer 1.15s ease-in-out infinite;
        }
        @keyframes mjShimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(360%); }
        }
        .mj-spin {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 2.2px solid rgba(11, 31, 13, 0.25);
          border-top-color: #0b1f0d;
          box-sizing: border-box;
          animation: mjSpin 720ms linear infinite;
        }
        .mj-spin-green {
          width: 15px;
          height: 15px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.28);
          border-top-color: #4caf50;
          box-sizing: border-box;
          animation: mjSpin 720ms linear infinite;
        }
        @keyframes mjSpin {
          to { transform: rotate(360deg); }
        }
        .hero-top {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }
        .hero-top-actions {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          flex-shrink: 0;
        }
        .hero-main-click {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
          cursor: pointer;
        }
        .hero-art-slot {
          flex-shrink: 0;
        }
        .hero-art {
          width: 68px;
          height: 68px;
          border-radius: 14px;
          object-fit: cover;
          display: block;
          background: rgba(76, 175, 80, 0.16);
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
        }
        .hero-art-fallback {
          width: 68px;
          height: 68px;
          border-radius: 14px;
          background: rgba(76, 175, 80, 0.18);
          color: #4caf50;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 32px;
        }
        .hero-info {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .hero-title {
          font-size: 16px;
          font-weight: 700;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hero-subtitle {
          font-size: 13px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hero-status-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 2px;
        }
        .hero-pill {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 999px;
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.16);
          color: var(--success-color, var(--green-color, #4caf50));
          display: inline-flex;
          align-items: center;
          gap: 4px;
          max-width: 100%;
          --mdc-icon-size: 13px;
        }
        .hero-pill-btn {
          appearance: none;
          border: 1px solid rgba(var(--rgb-success-color, 76, 175, 80), 0.34);
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hero-pill-btn:hover {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.25);
        }
        .hero-pill-source {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          border-color: var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.28)));
          color: var(--primary-text-color);
        }
        .hero-pill-source:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.16);
        }
        .hero-pill-source.is-open .source-chevron {
          transform: rotate(180deg);
        }
        .hero-pill-source .source-chevron {
          transition: transform 140ms ease;
        }
        .hero-pill-muted {
          background: rgba(127, 127, 127, 0.16);
          color: var(--secondary-text-color);
        }
        .seek-wrap {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .seek-times {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .transport-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .ctrl-btn {
          position: relative;
          appearance: none;
          border: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
          flex-shrink: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease, color 120ms ease;
        }
        .ctrl-btn:hover {
          background: rgba(127, 127, 127, 0.24);
        }
        .ctrl-btn:active {
          transform: scale(0.92);
        }
        .ctrl-btn.ghost {
          background: transparent;
          color: var(--secondary-text-color);
        }
        .ctrl-btn.ghost.active {
          color: #4caf50;
          background: rgba(76, 175, 80, 0.16);
        }
        .ctrl-btn.sm {
          width: 38px;
          height: 38px;
          --mdc-icon-size: 20px;
        }
        .ctrl-btn.play-primary {
          width: 48px;
          height: 48px;
          background: #4caf50;
          color: #0b1f0d;
          --mdc-icon-size: 26px;
          box-shadow: 0 4px 14px rgba(76, 175, 80, 0.35);
        }
        .ctrl-btn.play-primary:hover {
          background: #5bc05f;
        }
        .ctrl-btn.muted {
          background: rgba(244, 67, 54, 0.2);
          color: var(--error-color, #ef5350);
        }
        .ctrl-btn.fav-active {
          color: #e91e63;
          background: rgba(233, 30, 99, 0.16);
        }
        .ctrl-btn.fav-pop ha-icon {
          animation: mjHeartPop 320ms cubic-bezier(0.2, 1.4, 0.4, 1);
        }
        @keyframes mjHeartPop {
          0% { transform: scale(0.75); }
          50% { transform: scale(1.28); }
          100% { transform: scale(1); }
        }
        .btn-count-dot {
          position: absolute;
          top: -2px;
          right: -2px;
          min-width: 16px;
          height: 16px;
          padding: 0 3px;
          box-sizing: border-box;
          border-radius: 999px;
          background: #4caf50;
          color: #0b1f0d;
          font-size: 9.5px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .volume-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .volume-pct {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          min-width: 34px;
          text-align: right;
        }
        .mj-slider-track {
          position: relative;
          flex: 1;
          width: 100%;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .mj-slider-track.disabled {
          opacity: 0.55;
          cursor: default;
        }
        .mj-slider-rail {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: rgba(76, 175, 80, 0.2);
          overflow: hidden;
          pointer-events: none;
        }
        .mj-slider-fill {
          position: relative;
          height: 100%;
          width: calc(18px + (100% - 18px) * var(--slider-ratio, 0));
          background: var(--green-color, #4caf50);
          border-radius: 0 8px 8px 0;
        }
        .mj-slider-thumb {
          position: absolute;
          top: 50%;
          right: 7px;
          width: 4px;
          height: 50%;
          max-height: 20px;
          border-radius: 999px;
          transform: translateY(-50%);
          background: #ffffff;
          pointer-events: none;
          transition: height 110ms ease, transform 110ms ease;
        }
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }
        .mj-slider-track.mj-seek-slider {
          height: 24px;
          border-radius: 999px;
        }
        .mj-slider-track.mj-seek-slider .mj-slider-rail {
          height: 4px;
          border-radius: 999px;
          background: rgba(127, 127, 127, 0.28);
        }
        .mj-slider-track.mj-seek-slider .mj-slider-fill {
          width: var(--slider-pct, 0%);
          border-radius: 999px;
        }
        .mj-slider-track.mj-seek-slider .mj-slider-thumb {
          right: auto;
          left: clamp(7px, var(--slider-pct, 0%), calc(100% - 7px));
          width: 14px;
          height: 14px;
          max-height: none;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: var(--green-color, #4caf50);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
          transition: transform 100ms ease;
        }
        .mj-slider-track.mj-seek-slider.dragging .mj-slider-thumb {
          height: 14px;
          transform: translate(-50%, -50%) scale(1.22);
        }
        .tabs-bar {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 4px;
          padding: 4px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.1);
        }
        .tab-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 6px;
          border-radius: 10px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease;
        }
        .tab-btn.active {
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-weight: 600;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
        }
        .tab-btn.active ha-icon {
          color: #4caf50;
        }
        .filter-row {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 2px;
        }
        .filter-row::-webkit-scrollbar {
          display: none;
        }
        .filter-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
          background: transparent;
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 11px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          white-space: nowrap;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 15px;
          -webkit-tap-highlight-color: transparent;
        }
        .filter-chip.active {
          background: rgba(76, 175, 80, 0.18);
          border-color: rgba(76, 175, 80, 0.45);
          color: #4caf50;
          font-weight: 600;
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 8px 4px 12px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.12);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
        }
        .search-bar:focus-within {
          border-color: rgba(76, 175, 80, 0.55);
        }
        .search-bar ha-icon {
          color: var(--secondary-text-color);
          --mdc-icon-size: 19px;
          flex-shrink: 0;
        }
        .search-input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 14px;
          padding: 8px 0;
        }
        .search-input::placeholder {
          color: var(--secondary-text-color);
        }
        .recent-box {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 4px 4px;
        }
        .recent-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .recent-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .results-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 8px;
        }
        .result-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px;
          border-radius: 13px;
          background: rgba(127, 127, 127, 0.08);
          border: 1px solid transparent;
          transition: background-color 120ms ease, border-color 120ms ease;
        }
        .result-row:hover {
          background: rgba(127, 127, 127, 0.14);
          border-color: rgba(76, 175, 80, 0.22);
        }
        .result-row.is-loading {
          border-color: rgba(76, 175, 80, 0.45);
          background: rgba(76, 175, 80, 0.1);
        }
        .result-main {
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }
        .item-thumb {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          object-fit: cover;
          flex-shrink: 0;
          background: rgba(76, 175, 80, 0.14);
        }
        .item-thumb-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: rgba(76, 175, 80, 0.16);
          color: #4caf50;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 21px;
        }
        .item-text {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .item-title {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .item-sub {
          font-size: 11.5px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .type-tag {
          font-size: 10px;
          font-weight: 600;
          padding: 1px 6px;
          border-radius: 999px;
          background: rgba(127, 127, 127, 0.18);
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .row-actions {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
        }
        .mini-action-btn {
          appearance: none;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
        }
        .mini-action-btn:disabled {
          opacity: 0.35;
          cursor: default;
        }
        .mini-action-btn.play {
          background: rgba(76, 175, 80, 0.2);
          color: #4caf50;
        }
        .mini-action-btn.fav-active {
          background: rgba(233, 30, 99, 0.2);
          color: #e91e63;
        }
        .mini-action-btn:hover:not(:disabled) {
          background: rgba(127, 127, 127, 0.25);
        }
        .mini-action-btn.fav-active:hover:not(:disabled) {
          background: rgba(233, 30, 99, 0.28);
        }
        .lib-toolbar {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .lib-toolbar .filter-row {
          flex: 1;
          min-width: 0;
          padding-right: 4px;
        }
        .lib-toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
          padding-left: 8px;
          border-left: 1px solid var(--divider-color, rgba(127, 127, 127, 0.22));
        }
        .library-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
          gap: 10px;
          margin-top: 4px;
        }
        .lib-tile {
          position: relative;
          display: flex;
          flex-direction: column;
          border-radius: 14px;
          overflow: hidden;
          background: rgba(127, 127, 127, 0.08);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          cursor: pointer;
          transition: transform 120ms ease, border-color 140ms ease;
        }
        .lib-tile:hover,
        .lib-tile.is-loading {
          border-color: rgba(76, 175, 80, 0.5);
        }
        .lib-tile:active {
          transform: scale(0.97);
        }
        .lib-art-box {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          background: rgba(76, 175, 80, 0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .lib-art-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .lib-art-box > ha-icon,
        .lib-fallback ha-icon {
          color: #4caf50;
          --mdc-icon-size: 36px;
        }
        .lib-loading-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.42);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .lib-queue-btn {
          position: absolute;
          top: 6px;
          right: 6px;
          appearance: none;
          border: 1px solid rgba(255, 255, 255, 0.16);
          width: 28px;
          height: 28px;
          padding: 0;
          border-radius: 50%;
          background: rgba(18, 18, 18, 0.78);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease;
        }
        .lib-queue-btn ha-icon {
          color: #ffffff;
          --mdc-icon-size: 15px;
        }
        .lib-queue-btn:hover {
          background: rgba(76, 175, 80, 0.9);
        }
        .lib-queue-btn:active {
          transform: scale(0.9);
        }
        .lib-caption {
          padding: 8px 9px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .lib-name {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .lib-sub {
          font-size: 11px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .speakers-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 6px;
        }
        .speakers-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .speakers-toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .speaker-hint {
          font-size: 12px;
          color: var(--secondary-text-color);
          line-height: 1.35;
          flex: 1;
          min-width: 180px;
        }
        .speaker-row {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.08);
          border: 1px solid transparent;
        }
        .speaker-row.in-group {
          background: rgba(76, 175, 80, 0.1);
          border-color: rgba(76, 175, 80, 0.25);
        }
        .speaker-row.is-pending {
          border-color: rgba(76, 175, 80, 0.45);
        }
        .speaker-row-top {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .speaker-toggle {
          appearance: none;
          border: none;
          background: transparent;
          padding: 0;
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          color: var(--primary-text-color);
        }
        .speaker-toggle:disabled {
          cursor: default;
        }
        .check-box {
          width: 24px;
          height: 24px;
          border-radius: 8px;
          background: rgba(127, 127, 127, 0.2);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          line-height: 0;
          --mdc-icon-size: 16px;
        }
        .check-box ha-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--mdc-icon-size);
          height: var(--mdc-icon-size);
          line-height: 0;
        }
        .check-box.checked {
          background: #4caf50;
          color: #0b1f0d;
        }
        .transfer-btn {
          appearance: none;
          border: 1px solid rgba(76, 175, 80, 0.35);
          background: rgba(76, 175, 80, 0.12);
          color: #4caf50;
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          padding: 5px 9px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 14px;
        }
        .transfer-btn:hover {
          background: rgba(76, 175, 80, 0.24);
        }
        .queue-section-label {
          font-size: 11.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          color: var(--secondary-text-color);
          margin: 12px 0 6px;
        }
        .queue-section-label:first-child {
          margin-top: 2px;
        }
        .queue-list {
          margin-top: 0;
        }
        .queue-list.is-previous .result-row {
          opacity: 0.72;
        }
        .queue-now-row {
          border-color: rgba(76, 175, 80, 0.32);
          background: rgba(76, 175, 80, 0.1);
        }
        .queue-collapse-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          padding: 4px 0 6px;
          margin: 0;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          --mdc-icon-size: 16px;
          -webkit-tap-highlight-color: transparent;
        }
        .queue-collapse-btn:hover {
          color: var(--primary-text-color);
        }
        .queue-load-more-wrap {
          display: flex;
          justify-content: center;
          padding: 10px 0 4px;
        }
        .status-msg {
          padding: 20px 12px;
          text-align: center;
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        .panel-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .text-link-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: #4caf50;
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          padding: 2px 4px;
        }
        #panel-slot {
          position: relative;
          isolation: isolate;
          contain: layout style;
          background: var(--ha-card-background, var(--card-background-color));
        }
        .panel-flex {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 0;
          background: var(--ha-card-background, var(--card-background-color));
        }
        .panel-scroll {
          min-height: 0;
        }
        .retry-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 20px 12px;
        }
        @container musiccard (min-width: 640px) {
          ha-card.music-shell {
            padding: 16px;
            gap: 14px;
          }
          .music-body {
            display: grid;
            grid-template-columns: minmax(272px, 324px) minmax(0, 1fr);
            gap: 16px;
            align-items: stretch;
          }
          .music-deck {
            height: 468px;
          }
          .music-browser {
            height: 468px;
            overflow: hidden;
          }
          .hero-box {
            height: 100%;
            box-sizing: border-box;
            justify-content: space-between;
            padding: 18px 16px 16px;
            gap: 12px;
          }
          .hero-top {
            flex-direction: column;
            align-items: center;
            text-align: center;
          }
          .hero-top-actions {
            position: absolute;
            top: 10px;
            right: 10px;
          }
          .hero-main-click {
            flex-direction: column;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding-top: 4px;
          }
          .hero-art,
          .hero-art-fallback {
            width: 168px;
            height: 168px;
            border-radius: 18px;
          }
          .hero-art {
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.34);
          }
          .hero-art-fallback {
            --mdc-icon-size: 56px;
          }
          .hero-info {
            align-items: center;
            width: 100%;
          }
          .hero-title {
            font-size: 17px;
            max-width: 100%;
          }
          .hero-subtitle {
            max-width: 100%;
          }
          .hero-status-row {
            justify-content: center;
          }
          #panel-slot {
            flex: 1;
            min-height: 0;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }
          .panel-flex {
            flex: 1;
            height: 100%;
            min-height: 0;
            overflow: hidden;
          }
          .panel-scroll {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            padding-right: 4px;
          }
          .library-grid {
            grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
          }
        }
        @container musiccard (min-width: 960px) {
          .music-body {
            grid-template-columns: minmax(310px, 356px) minmax(0, 1fr);
            gap: 20px;
          }
          .music-deck,
          .music-browser {
            height: 520px;
          }
          .hero-art,
          .hero-art-fallback {
            width: 204px;
            height: 204px;
          }
        }
      </style>
      <ha-card class="music-shell">
        <div id="rooms-slot"></div>
        <div class="music-body">
          <div class="music-deck" id="hero-slot"></div>
          <div class="music-browser">
            <div id="tabs-slot"></div>
            <div id="panel-slot"></div>
          </div>
        </div>
      </ha-card>
    `)}_attachImgFallbacks(e){e&&e.querySelectorAll("img[data-fallback-icon]").forEach(t=>{t.addEventListener("error",()=>{let n=t.getAttribute("src");n&&(pn.size>150&&pn.clear(),pn.add(n));let r=t.getAttribute("data-fallback-icon")||"mdi:music-note",a=t.getAttribute("data-fallback-class")||"item-thumb-icon",o=document.createElement("span");o.className=a,o.innerHTML=`<ha-icon icon="${y(r)}"></ha-icon>`,t.replaceWith(o)})})}_renderAll(e=!1){this._ensureShell();let t=oe(this._config,this._hass),n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r){this._syncProgressTicker(null),this.shadowRoot.getElementById("rooms-slot").innerHTML="",this.shadowRoot.getElementById("hero-slot").innerHTML=`<div class="status-msg">${y(q("player.no_players",t))}</div>`,this.shadowRoot.getElementById("tabs-slot").innerHTML="",this.shadowRoot.getElementById("panel-slot").innerHTML="";return}if(this._pendingPlayback&&this._pendingPlayback.speakerId===r.entityId&&r.isPlaying&&r.title&&(r.title!==this._pendingPlayback.previousTitle||Date.now()-this._pendingPlayback.startedAt>1800)&&this._clearPendingPlayback(),this._pendingTransport&&this._pendingTransport.speakerId===r.entityId&&(this._pendingTransport.targetState==="playing"&&r.isPlaying||this._pendingTransport.targetState==="paused"&&!r.isPlaying&&!r.isBuffering)&&this._clearPendingTransport(),this._pendingGroupPeers.size>0){let a=Date.now(),o=new Set(r.groupMembers.length>0?r.groupMembers:[r.entityId]);for(let[s,l]of Array.from(this._pendingGroupPeers.entries()))(o.has(s)===l.targetInGroup||a-l.startedAt>8e3)&&this._pendingGroupPeers.delete(s)}if(this._renderRooms(n,r,e),this._renderHero(r,n,t,e),this._renderTabs(t,e),this._syncProgressTicker(r),e||this._activeTab==="speakers"||this._activeTab==="queue"||this._activeTab==="library"&&this._libraryError&&this._libraryErrorMissingEntry)if(this._activeTab==="library"){let a=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,o=!!(this._resolvedConfigEntryId||n.some(s=>s.configEntryId));this._libraryError&&this._libraryErrorMissingEntry&&o&&!this._libraryLoading?(this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0,this._loadLibrary(!1)):!this._libraryCache.has(a)&&!this._libraryLoading&&!this._libraryError?this._loadLibrary(!1):e&&this._renderActivePanel()}else if(this._activeTab==="queue")this._loadQueue(!1),e&&this._renderActivePanel();else if(this._activeTab==="speakers"){let a=Array.from(this._pendingGroupPeers.keys()).sort().join(","),o=`${this._reorderMode?1:0}|${a}|${n.map(s=>`${s.entityId}:${s.state}:${s.volumePercent}:${s.isMuted?1:0}:${s.groupMembers.join(",")}`).join("|")}`;(e||o!==this._lastSpeakersSig)&&(this._lastSpeakersSig=o,this._renderActivePanel())}else e&&this._renderActivePanel()}_renderRooms(e,t,n){let r=new Map,a=new Set;for(let d of e)if(d.groupMembers.length>1){let u=d.groupMembers[0];r.set(u,d.groupMembers.length);for(let p of d.groupMembers)p!==u&&a.add(p)}let o=e.map(d=>`${d.entityId}:${d.entityId===t.entityId?1:0}:${d.isPlaying?1:0}:${r.get(d.entityId)||0}:${a.has(d.entityId)?1:0}`).join("|");if(!n&&o===this._lastRoomsSig)return;this._lastRoomsSig=o;let s=this.shadowRoot.getElementById("rooms-slot"),l=s.querySelector(".rooms-strip")?.scrollLeft||0;s.innerHTML=`
      <div class="rooms-strip">
        ${e.map(d=>{let u=d.entityId===t.entityId,p=r.get(d.entityId)||0,h=a.has(d.entityId),m=p>1||h;return`
              <button
                type="button"
                class="room-chip ${u?"selected":""} ${d.isPlaying?"playing":""} ${m&&!u?"grouped-member":""}"
                data-speaker-id="${y(d.entityId)}"
              >
                ${d.isPlaying?'<span class="room-dot"></span>':`<ha-icon icon="${y(d.icon)}"></ha-icon>`}
                <span>${y(d.friendlyName)}</span>
                ${p>1?`<span class="room-group-badge">+${p-1}</span>`:h?'<ha-icon class="room-link-icon" icon="mdi:link-variant"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `;let c=s.querySelector(".rooms-strip");c&&(l>0&&(c.scrollLeft=l),this._bindHorizontalOverflowFade(c)),s.querySelectorAll(".room-chip").forEach(d=>{d.addEventListener("click",()=>{let u=d.getAttribute("data-speaker-id");if(!(!u||u===this._selectedEntityId)){O("selection"),this._selectedEntityId=u;try{window.localStorage.setItem(hn,u)}catch{}this._lastQueueKey="",this._queueData=null,this._renderAll(!0)}})})}_renderHero(e,t,n,r){let a=this._pendingPlayback&&this._pendingPlayback.speakerId===e.entityId,o=this._pendingTransport&&this._pendingTransport.speakerId===e.entityId,s=!!(a||o||e.isBuffering),l=e.isPlaying&&e.mediaPositionUpdatedAt?Math.max(0,(Date.now()-e.mediaPositionUpdatedAt)/1e3):0,c=e.mediaDuration>0?Math.min(e.mediaDuration,Math.max(0,e.mediaPosition+l)):0,d=e.mediaDuration>0?Math.max(0,Math.min(100,c/e.mediaDuration*100)):0,u=new Map(t.map(N=>[N.entityId,N.friendlyName])),p=e.groupMembers.length>1?e.groupMembers.map(N=>u.get(N)||qi(N)).filter(Boolean):[],h=Si(this._hass,e.groupLeaderId||e.entityId,e.entityId),m=!!(h&&(e.isPlaying||e.isPaused||e.title)&&!s),g=xi(e.title,e.artist),f=this._queueEntityId===(e.groupLeaderId||e.entityId)&&sa(this._queueData,e)&&this._queueData?.current_item?.media_item?.favorite===!0,_=!!(m&&(f||ki(g))),b=[e.entityId,e.state,e.title,e.artist,e.album,e.pictureUrl,e.volumePercent,e.isMuted?1:0,e.shuffle?1:0,e.repeat,e.supportsSelectSource?e.currentSource:"",e.supportsSelectSource?e.sourceList.join(","):"",p.join("+"),Math.round(e.mediaDuration),a?this._pendingPlayback.uri:"",o?this._pendingTransport.targetState:"",m?h:"",_?1:0,n].join("|");if(!r&&b===this._lastHeroSig)return;this._lastHeroSig=b;let v=a?q("player.loading_track",n,{title:this._pendingPlayback.title}):o||e.isBuffering?q("player.buffering",n):e.isPlaying?q("player.playing",n):e.isPaused?q("player.paused",n):e.state==="off"?q("player.off",n):q("player.idle",n),w=a?this._pendingPlayback.title:e.title||e.friendlyName,x=a&&this._pendingPlayback.image||e.pictureUrl,S=[e.artist,e.album].filter(Boolean).join(" \xB7 ")||e.friendlyName,A=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",k=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",$=e.supportsTurnOff&&e.state!=="off"&&!e.isUnavailable,E=pd(this._hass,this._config),T=this.shadowRoot.getElementById("hero-slot");T.innerHTML=`
      <div class="hero-box">
        ${s?'<div class="hero-loading-bar"><div class="hero-loading-bar-inner"></div></div>':""}
        <div class="hero-top">
          <div class="hero-main-click" id="hero-more-info" role="button" tabindex="0" aria-label="${y(q("player.more_info",n))}">
            <span class="hero-art-slot">
              ${x?`<img class="hero-art" src="${y(x)}" alt="" data-fallback-icon="${y(e.icon)}" data-fallback-class="hero-art-fallback" />`:`<span class="hero-art-fallback"><ha-icon icon="${y(e.icon)}"></ha-icon></span>`}
            </span>
            <div class="hero-info">
              <div class="hero-title">${y(w)}</div>
              <div class="hero-subtitle">${y(S)}</div>
              <div class="hero-status-row">
                <span class="hero-pill ${e.isPlaying||s?"":"hero-pill-muted"}">${y(v)}</span>
                ${e.supportsSelectSource&&e.sourceList.length>0?`
                      <button
                        type="button"
                        class="hero-pill hero-pill-btn hero-pill-source"
                        id="hero-source-pill"
                        aria-haspopup="listbox"
                        aria-expanded="false"
                        aria-label="${y(q("player.select_source",n))}"
                      >
                        <ha-icon icon="${y(this._resolveSourceIcon(e.currentSource))}"></ha-icon>
                        <span>${y(e.currentSource||q("player.source",n))}</span>
                        <ha-icon class="source-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `:""}
                ${p.length>1?`
                      <button type="button" class="hero-pill hero-pill-btn" id="hero-group-pill" aria-label="${y(q("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        <span>${y(p.join(" + "))}</span>
                      </button>
                    `:""}
              </div>
            </div>
          </div>
          <div class="hero-top-actions">
            ${m?`
                  <button
                    type="button"
                    class="ctrl-btn ghost sm ${_?"fav-active":""}"
                    id="hero-fav-btn"
                    aria-label="${y(q(_?"player.favorited":"player.favorite",n))}"
                    title="${y(q(_?"player.favorited":"player.favorite",n))}"
                  >
                    <ha-icon icon="${_?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
                  </button>
                `:""}
            ${E?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-open-ma-btn" aria-label="${y(q("player.open_ma",n))}" title="${y(q("player.open_ma",n))}">
                    <ha-icon icon="mdi:open-in-new"></ha-icon>
                  </button>
                `:""}
            ${$?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-power-btn" aria-label="${y(q("player.power_off",n))}" title="${y(q("player.power_off",n))}">
                    <ha-icon icon="mdi:power"></ha-icon>
                  </button>
                `:""}
          </div>
        </div>
        ${e.mediaDuration>0?`
              <div class="seek-wrap">
                <div
                  class="mj-slider-track mj-seek-slider ${e.supportsSeek?"":"disabled"}"
                  id="hero-seek-slider"
                  role="slider"
                  tabindex="${e.supportsSeek?"0":"-1"}"
                  aria-valuemin="0"
                  aria-valuemax="${Math.max(1,Math.round(e.mediaDuration))}"
                  aria-valuenow="${Math.round(c)}"
                  data-value="${Math.round(c)}"
                  style="--slider-pct:${d.toFixed(1)}%;"
                >
                  <div class="mj-slider-rail"><div class="mj-slider-fill"></div></div>
                  <div class="mj-slider-thumb"></div>
                </div>
                <div class="seek-times">
                  <span id="hero-elapsed">${bt(c)}</span>
                  <span>${bt(e.mediaDuration)}</span>
                </div>
              </div>
            `:""}
        <div class="transport-row">
          ${e.supportsShuffle?`
                <button type="button" class="ctrl-btn ghost ${e.shuffle?"active":""}" id="hero-shuffle-btn" aria-label="${y(q("player.shuffle",n))}">
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `:""}
          ${e.supportsPrev?`
                <button type="button" class="ctrl-btn" id="hero-prev-btn" aria-label="${y(q("player.previous",n))}">
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `:""}
          <button type="button" class="ctrl-btn play-primary" id="hero-play-btn" aria-label="${y(q("player.play_pause",n))}">
            ${s?'<span class="mj-spin"></span>':`<ha-icon icon="${e.isPlaying?"mdi:pause":"mdi:play"}"></ha-icon>`}
          </button>
          ${e.supportsNext?`
                <button type="button" class="ctrl-btn" id="hero-next-btn" aria-label="${y(q("player.next",n))}">
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `:""}
          ${e.supportsRepeat?`
                <button type="button" class="ctrl-btn ghost ${e.repeat!=="off"?"active":""}" id="hero-repeat-btn" aria-label="${y(q("player.repeat",n))}">
                  <ha-icon icon="${k}"></ha-icon>
                </button>
              `:""}
        </div>
        ${e.supportsVolume?`
              <div class="volume-row">
                <button type="button" class="ctrl-btn sm ${e.isMuted?"muted":"ghost"}" id="hero-mute-btn" aria-label="${y(q("player.mute",n))}">
                  <ha-icon icon="${A}"></ha-icon>
                </button>
                <div
                  class="mj-slider-track"
                  id="hero-volume-slider"
                  role="slider"
                  tabindex="0"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${e.volumePercent}"
                  aria-label="${y(q("player.volume",n))}"
                  data-value="${e.volumePercent}"
                  style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="volume-pct" id="hero-volume-pct">${e.volumePercent}%</span>
                ${e.supportsGrouping&&t.length>1?`
                      <button type="button" class="ctrl-btn sm ghost ${p.length>1?"active":""}" id="hero-group-btn" aria-label="${y(q("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${p.length>1?`<span class="btn-count-dot">${p.length}</span>`:""}
                      </button>
                    `:""}
              </div>
            `:""}
      </div>
    `,this._attachImgFallbacks(T),T.querySelector("#hero-fav-btn")?.addEventListener("click",async N=>{if(N.stopPropagation(),!h)return;let F=N.currentTarget;O("selection"),F.classList.add("fav-active","fav-pop");let G=F.querySelector("ha-icon");G&&G.setAttribute("icon","mdi:heart"),!await zi(this._hass,h,g)&&this.isConnected&&(F.classList.remove("fav-active","fav-pop"),G&&G.setAttribute("icon","mdi:heart-outline"),this._showToast(q("toast.favorite_error",n)))}),T.querySelector("#hero-open-ma-btn")?.addEventListener("click",()=>{E&&(O("selection"),window.history.pushState(null,"",E),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})))}),T.querySelector("#hero-source-pill")?.addEventListener("click",N=>{N.stopPropagation(),O("selection"),this._closeSourceDropdown?this._closeSourceMenu():this._openSpeakerSourceMenu(N.currentTarget,e,n)}),T.querySelector("#hero-group-pill")?.addEventListener("click",N=>{N.stopPropagation(),O("selection"),this._jumpToSpeakersTab()}),T.querySelector("#hero-group-btn")?.addEventListener("click",()=>{O("selection"),this._jumpToSpeakersTab()}),T.querySelector("#hero-power-btn")?.addEventListener("click",()=>{O("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),T.querySelector("#hero-more-info")?.addEventListener("click",N=>{N.target.closest("button")||(O("selection"),li(this,this._hass,e.entityId,{language:this._config.language}))}),T.querySelector("#hero-play-btn")?.addEventListener("click",async()=>{if(s)return;O("light");let N=e.isPlaying?"paused":"playing";this._pendingTransportTimer!==null&&window.clearTimeout(this._pendingTransportTimer),this._pendingTransport={speakerId:e.entityId,targetState:N,startedAt:Date.now()},this._pendingTransportTimer=window.setTimeout(()=>{this._pendingTransportTimer=null,this._clearPendingTransport(),this._renderAll(!0)},9e3),this._renderHero(e,t,n,!0);let F=e.groupLeaderId||e.entityId,G=await Kn(this._hass,e.entityId,{isPlaying:e.isPlaying,supportsPause:!0,isMusicAssistant:!0,configEntryId:this._resolvedConfigEntryId,queueData:this._queueEntityId===F?this._queueData:null});G.action==="started_fallback"?(G.title&&(this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:"",title:G.title,image:"",speakerId:e.entityId,previousTitle:e.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},9e3),this._renderHero(e,t,n,!0)),this._activeTab==="queue"&&this._scheduleQueueRefresh(900)):G.action==="empty"?(this._clearPendingTransport(),this._showToast(q("toast.no_recent_music",n)),this._renderAll(!0)):G.action==="error"&&(this._clearPendingTransport(),this._renderAll(!0))});let P=()=>{this._activeTab==="queue"&&this._scheduleQueueRefresh(700)};T.querySelector("#hero-prev-btn")?.addEventListener("click",()=>{O("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId}),P()}),T.querySelector("#hero-next-btn")?.addEventListener("click",()=>{O("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId}),P()}),T.querySelector("#hero-shuffle-btn")?.addEventListener("click",()=>{O("light"),this._hass?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle}),P()}),T.querySelector("#hero-repeat-btn")?.addEventListener("click",()=>{O("light");let N=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._hass?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:N}),P()}),T.querySelector("#hero-mute-btn")?.addEventListener("click",()=>{O("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.entityId,is_volume_muted:!e.isMuted})});let L=T.querySelector("#hero-seek-slider"),R=T.querySelector("#hero-elapsed");yt(L,{min:0,max:Math.max(1,Math.round(e.mediaDuration)),disabled:!e.supportsSeek,onDragStart:()=>{this._isDraggingSlider=!0},onInput:N=>{R&&(R.textContent=bt(N))},onCommit:N=>{this._hass?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number(N)})},onDragEnd:()=>{this._isDraggingSlider=!1}});let C=T.querySelector("#hero-volume-slider"),D=T.querySelector("#hero-volume-pct"),H=N=>{let F=Math.max(0,Math.min(1,Number(N)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.entityId,volume_level:Number(F.toFixed(2))})};yt(C,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:N=>{D&&(D.textContent=`${N}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,H(Number(C.getAttribute("data-value")??N))},120))},onCommit:N=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),H(N)},onDragEnd:()=>{this._isDraggingSlider=!1}})}_renderTabs(e,t){let n=`${this._activeTab}|${e}`;if(!t&&n===this._lastTabsSig)return;let r=this._lastTabsSig?this._lastTabsSig.split("|")[1]:"";this._lastTabsSig=n;let a=this.shadowRoot.getElementById("tabs-slot"),o=a?a.querySelectorAll(".tab-btn"):[];if(o.length===4&&r===e){o.forEach(l=>{l.classList.toggle("active",l.getAttribute("data-tab")===this._activeTab)});return}let s=[{id:"library",icon:"mdi:music-box-multiple-outline",label:q("tabs.library",e)},{id:"search",icon:"mdi:magnify",label:q("tabs.search",e)},{id:"speakers",icon:"mdi:speaker-multiple",label:q("tabs.speakers",e)},{id:"queue",icon:"mdi:playlist-play",label:q("tabs.queue",e)}];a.innerHTML=`
      <div class="tabs-bar">
        ${s.map(l=>`
              <button
                type="button"
                class="tab-btn ${this._activeTab===l.id?"active":""}"
                data-tab="${l.id}"
              >
                <ha-icon icon="${l.icon}"></ha-icon>
                <span>${y(l.label)}</span>
              </button>
            `).join("")}
      </div>
    `,a.querySelectorAll(".tab-btn").forEach(l=>{l.addEventListener("click",()=>{let c=l.getAttribute("data-tab");if(!c||c===this._activeTab)return;O("selection"),this._closeSourceMenu(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._activeTab=c,c!=="speakers"?this._reorderMode=!1:this._lastSpeakersSig="";let d=oe(this._config,this._hass);if(this._renderTabs(d,!0),c==="library"){let u=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;this._libraryCache.has(u)?(this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel()):(this._libraryLoading=!0,this._renderActivePanel(),this._loadLibrary(!1))}else c==="queue"?(this._renderActivePanel(),this._loadQueue(!0)):this._renderActivePanel()})})}_renderActivePanel(){let e=this.shadowRoot.getElementById("panel-slot");if(!e)return;let t=oe(this._config,this._hass);this._activeTab==="search"?this._renderSearchTab(e,t):this._activeTab==="library"?this._renderLibraryTab(e,t):this._activeTab==="speakers"?this._renderSpeakersTab(e,t):this._activeTab==="queue"&&this._renderQueueTab(e,t)}_renderSearchTab(e,t){let n=[{id:"all",label:q("type.all",t)},{id:"track",label:q("type.track",t)},{id:"album",label:q("type.album",t)},{id:"artist",label:q("type.artist",t)},{id:"playlist",label:q("type.playlist",t)},{id:"radio",label:q("type.radio",t)},{id:"podcast",label:q("type.podcast",t)}];e.innerHTML=`
      <div class="panel-flex">
        <div class="search-bar">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="search-input"
            id="music-search-input"
            value="${y(this._searchQuery)}"
            placeholder="${y(q("search.placeholder",t))}"
            autocomplete="off"
          />
          <button type="button" class="mini-action-btn" id="music-search-clear" style="${this._searchQuery?"":"display:none;"}" aria-label="${y(q("search.clear",t))}">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <button type="button" class="mini-action-btn play" id="music-search-submit" aria-label="${y(q("search.button",t))}">
            <ha-icon icon="mdi:arrow-right"></ha-icon>
          </button>
        </div>
        <div class="filter-row" id="search-filters">
          ${n.map(o=>`
                <button type="button" class="filter-chip ${this._searchTypeFilter===o.id?"active":""}" data-search-type="${o.id}">
                  ${y(o.label)}
                </button>
              `).join("")}
          <button type="button" class="filter-chip ${this._searchLibraryOnly?"active":""}" id="search-lib-only-btn">
            <ha-icon icon="${this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"}"></ha-icon>
            <span>${y(q("search.library_only",t))}</span>
          </button>
        </div>
        <div class="panel-scroll" id="search-results-slot"></div>
      </div>
    `;let r=e.querySelector("#music-search-input"),a=e.querySelector("#music-search-clear");this._bindHorizontalOverflowFade(e.querySelector("#search-filters")),r?.addEventListener("input",()=>{this._searchQuery=r.value,a&&(a.style.display=this._searchQuery?"":"none"),this._searchDebounceTimer!==null&&window.clearTimeout(this._searchDebounceTimer),this._searchQuery.trim().length>=2?this._searchDebounceTimer=window.setTimeout(()=>{this._searchDebounceTimer=null,this._runSearch(r.value)},450):this._searchQuery.trim()||this._runSearch("")}),r?.addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._runSearch(r.value))}),a?.addEventListener("click",()=>{O("selection"),r&&(r.value="",r.focus()),this._runSearch("")}),e.querySelector("#music-search-submit")?.addEventListener("click",()=>{O("selection"),this._runSearch(r?r.value:this._searchQuery)}),e.querySelectorAll("[data-search-type]").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-search-type");!s||s===this._searchTypeFilter||(O("selection"),this._searchTypeFilter=s,e.querySelectorAll("[data-search-type]").forEach(l=>{l.classList.toggle("active",l.getAttribute("data-search-type")===s)}),this._searchQuery.trim()&&this._runSearch(this._searchQuery))})}),e.querySelector("#search-lib-only-btn")?.addEventListener("click",o=>{O("selection"),this._searchLibraryOnly=!this._searchLibraryOnly;let s=o.currentTarget;s.classList.toggle("active",this._searchLibraryOnly);let l=s.querySelector("ha-icon");l&&l.setAttribute("icon",this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"),this._searchQuery.trim()&&this._runSearch(this._searchQuery)}),this._renderSearchResultsOnly()}_renderSearchResultsOnly(){let e=this.shadowRoot?.getElementById("search-results-slot");if(!e)return;let t=oe(this._config,this._hass);if(this._searchLoading){e.innerHTML=`<div class="status-msg">${y(q("search.loading",t))}</div>`;return}if(this._searchError){e.innerHTML=`<div class="status-msg">${y(this._searchError)}</div>`;return}if(!this._searchHasRun){this._recentSearches.length>0?(e.innerHTML=`
          <div class="recent-box">
            <div class="recent-header">
              <span>${y(q("search.recent_title",t))}</span>
              <button type="button" class="text-link-btn" id="clear-recent-btn">${y(q("search.clear_recent",t))}</button>
            </div>
            <div class="recent-chips">
              ${this._recentSearches.map(r=>`
                    <button type="button" class="filter-chip" data-recent-query="${y(r)}">
                      <ha-icon icon="mdi:history"></ha-icon>
                      <span>${y(r)}</span>
                    </button>
                  `).join("")}
            </div>
          </div>
        `,e.querySelector("#clear-recent-btn")?.addEventListener("click",()=>{O("selection"),this._recentSearches=[],Qn(aa,[]),this._renderSearchResultsOnly()}),e.querySelectorAll("[data-recent-query]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-recent-query")||"";if(!a)return;O("selection");let o=this.shadowRoot?.getElementById("music-search-input"),s=this.shadowRoot?.getElementById("music-search-clear");o&&(o.value=a),s&&(s.style.display=""),this._runSearch(a)})})):e.innerHTML=`<div class="status-msg">${y(q("search.empty_prompt",t))}</div>`;return}if(this._searchResults.length===0){e.innerHTML=`<div class="status-msg">${y(q("search.no_results",t))}</div>`;return}let n=this._pendingPlayback?.uri||"";e.innerHTML=`
      <div class="results-list">
        ${this._searchResults.map((r,a)=>{let o=q(`badge.${r.mediaType}`,t),s=la(r.mediaType),l=!!(n&&n===r.uri);return`
              <div class="result-row ${l?"is-loading":""}">
                <div class="result-main" data-play-idx="${a}">
                  ${r.image?`<img class="item-thumb" src="${y(r.image)}" alt="" data-fallback-icon="${s}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${s}"></ha-icon></span>`}
                  <div class="item-text">
                    <div class="item-title">${y(r.name)}</div>
                    <div class="item-sub">
                      <span class="type-tag">${y(o)}</span>
                      ${r.subtitle?`<span>${y(r.subtitle)}</span>`:""}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <button type="button" class="mini-action-btn play" data-action-idx="${a}" data-enqueue="replace" aria-label="${y(q("action.play_now",t))}">
                    ${l?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="next" aria-label="${y(q("action.play_next",t))}">
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="add" aria-label="${y(q("action.add_queue",t))}">
                    <ha-icon icon="mdi:playlist-plus"></ha-icon>
                  </button>
                </div>
              </div>
            `}).join("")}
      </div>
    `,this._attachImgFallbacks(e),e.querySelectorAll("[data-play-idx]").forEach(r=>{r.addEventListener("click",()=>{let a=this._searchResults[Number(r.getAttribute("data-play-idx"))];a&&this._playItem(a,"replace")})}),e.querySelectorAll("[data-action-idx]").forEach(r=>{r.addEventListener("click",a=>{a.stopPropagation();let o=this._searchResults[Number(r.getAttribute("data-action-idx"))],s=r.getAttribute("data-enqueue")||"replace";o&&this._playItem(o,s)})})}_renderLibraryTab(e,t){let n=[{id:"playlist",label:q("type.playlist",t),icon:"mdi:playlist-music"},{id:"radio",label:q("type.radio",t),icon:"mdi:radio"},{id:"album",label:q("type.album",t),icon:"mdi:album"},{id:"track",label:q("type.track",t),icon:"mdi:music-note"},{id:"artist",label:q("type.artist",t),icon:"mdi:account-music"},{id:"podcast",label:q("type.podcast",t),icon:"mdi:podcast"}],r=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,a=this._libraryCache.get(r)||[],o=this._pendingPlayback?.uri||"",s="";this._libraryLoading?s=`<div class="status-msg">${y(q("library.loading",t))}</div>`:this._libraryError?s=`
        <div class="retry-wrap">
          <div class="status-msg" style="padding:0;">${y(this._libraryError)}</div>
          <button type="button" class="filter-chip active" id="lib-retry-btn">
            <ha-icon icon="mdi:refresh"></ha-icon>
            <span>${y(q("library.retry",t))}</span>
          </button>
        </div>
      `:a.length===0?s=`<div class="status-msg">${y(q("library.empty",t))}</div>`:this._libraryViewMode==="list"?s=`
        <div class="results-list" style="margin-top:4px;">
          ${a.map((g,f)=>{let _=la(g.mediaType),b=!!(o&&o===g.uri);return`
                <div class="result-row ${b?"is-loading":""}">
                  <div class="result-main" data-lib-idx="${f}">
                    ${g.image?`<img class="item-thumb" src="${y(g.image)}" alt="" data-fallback-icon="${_}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${_}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${y(g.name)}</div>
                      ${g.subtitle?`<div class="item-sub">${y(g.subtitle)}</div>`:""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${f}" data-enqueue="replace" aria-label="${y(q("action.play_now",t))}">
                      ${b?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="next" aria-label="${y(q("action.play_next",t))}">
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="add" aria-label="${y(q("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                </div>
              `}).join("")}
        </div>
      `:s=`
        <div class="library-grid">
          ${a.map((g,f)=>{let _=la(g.mediaType),b=!!(o&&o===g.uri);return`
                <div class="lib-tile ${b?"is-loading":""}" data-lib-idx="${f}">
                  <div class="lib-art-box">
                    ${g.image?`<img src="${y(g.image)}" alt="" data-fallback-icon="${_}" data-fallback-class="lib-fallback" />`:`<ha-icon icon="${_}"></ha-icon>`}
                    ${b?'<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>':""}
                    <button type="button" class="lib-queue-btn" data-lib-queue-idx="${f}" aria-label="${y(q("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                  <div class="lib-caption">
                    <div class="lib-name">${y(g.name)}</div>
                    ${g.subtitle?`<div class="lib-sub">${y(g.subtitle)}</div>`:""}
                  </div>
                </div>
              `}).join("")}
        </div>
      `;let l=this._libraryViewMode==="grid"?q("library.view_list",t):q("library.view_grid",t),c=this._libraryViewMode==="grid"?"mdi:view-list":"mdi:view-grid",d=q("library.favorites",t),u=e.querySelector("#lib-panel-root");if(!u||u.getAttribute("data-lang")!==t){e.innerHTML=`
        <div class="panel-flex" id="lib-panel-root" data-lang="${y(t)}">
          <div class="lib-toolbar">
            <div class="filter-row" id="lib-filter-row">
              ${n.map(f=>`
                    <button type="button" class="filter-chip ${this._libraryMediaType===f.id?"active":""}" data-lib-type="${f.id}">
                      <ha-icon icon="${f.icon}"></ha-icon>
                      <span>${y(f.label)}</span>
                    </button>
                  `).join("")}
            </div>
            <div class="lib-toolbar-actions">
              <button
                type="button"
                class="mini-action-btn ${this._libraryFavoritesOnly?"fav-active":""}"
                id="lib-fav-btn"
                aria-pressed="${this._libraryFavoritesOnly?"true":"false"}"
                aria-label="${y(d)}"
                title="${y(d)}"
              >
                <ha-icon icon="${this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-view-toggle-btn" aria-label="${y(l)}" title="${y(l)}">
                <ha-icon icon="${c}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${y(q("library.refresh",t))}" title="${y(q("library.refresh",t))}">
                <ha-icon icon="mdi:refresh"></ha-icon>
              </button>
            </div>
          </div>
          <div class="panel-scroll" id="lib-body-slot"></div>
        </div>
      `,u=e.querySelector("#lib-panel-root");let g=u?.querySelector("#lib-filter-row");g&&this._bindHorizontalOverflowFade(g),u?.querySelectorAll("[data-lib-type]").forEach(f=>{f.addEventListener("click",()=>{let _=f.getAttribute("data-lib-type");!_||_===this._libraryMediaType||(O("selection"),this._libraryMediaType=_,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1))})}),u?.querySelector("#lib-fav-btn")?.addEventListener("click",()=>{O("selection"),this._libraryFavoritesOnly=!this._libraryFavoritesOnly,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1)}),u?.querySelector("#lib-view-toggle-btn")?.addEventListener("click",()=>{O("selection"),this._libraryViewMode=this._libraryViewMode==="grid"?"list":"grid";try{window.localStorage.setItem(No,this._libraryViewMode)}catch{}this._renderActivePanel()}),u?.querySelector("#lib-refresh-btn")?.addEventListener("click",()=>{O("selection"),this._loadLibrary(!0)})}else{u.querySelectorAll("[data-lib-type]").forEach(_=>{_.classList.toggle("active",_.getAttribute("data-lib-type")===this._libraryMediaType)});let g=u.querySelector("#lib-fav-btn");if(g){g.classList.toggle("fav-active",this._libraryFavoritesOnly),g.setAttribute("aria-pressed",this._libraryFavoritesOnly?"true":"false");let _=g.querySelector("ha-icon");_&&_.setAttribute("icon",this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline")}let f=u.querySelector("#lib-view-toggle-btn");if(f){f.setAttribute("aria-label",l),f.setAttribute("title",l);let _=f.querySelector("ha-icon");_&&_.setAttribute("icon",c)}}let p=u?.querySelector("#lib-body-slot");if(!p)return;let m=(p.getAttribute("data-cache-key")||"")===r?p.scrollTop:0;p.setAttribute("data-cache-key",r),p.innerHTML=s,p.scrollTop=m,this._attachImgFallbacks(p),p.querySelector("#lib-retry-btn")?.addEventListener("click",()=>{O("selection"),this._loadLibrary(!0)}),p.querySelectorAll("[data-lib-idx]").forEach(g=>{g.addEventListener("click",()=>{let f=a[Number(g.getAttribute("data-lib-idx"))];f&&this._playItem(f,"replace")})}),p.querySelectorAll("[data-lib-action-idx]").forEach(g=>{g.addEventListener("click",f=>{f.stopPropagation();let _=a[Number(g.getAttribute("data-lib-action-idx"))],b=g.getAttribute("data-enqueue")||"replace";_&&this._playItem(_,b)})}),p.querySelectorAll("[data-lib-queue-idx]").forEach(g=>{g.addEventListener("click",f=>{f.stopPropagation();let _=a[Number(g.getAttribute("data-lib-queue-idx"))];_&&this._playItem(_,"add")})})}_moveSpeakerOrder(e,t,n){let r=t+n;if(r<0||r>=e.length)return;let a=e.map(s=>s.entityId),[o]=a.splice(t,1);a.splice(r,0,o),this._customSpeakerOrder=a,Qn(ra,a),O("selection"),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}_renderSpeakersTab(e,t){let n=e.querySelector(".panel-scroll")?.scrollTop||0,r=this._discoverSpeakers(),a=this._pickSelectedSpeaker(r);if(!a){e.innerHTML="";return}for(let l of this._speakerVolumeTimers)window.clearTimeout(l);this._speakerVolumeTimers.clear();let o=a.groupLeaderId||a.entityId,s=new Set(a.groupMembers.length>0?a.groupMembers:[a.entityId]);if(e.innerHTML=`
      <div class="panel-flex">
        <div class="speakers-toolbar">
          <div class="speaker-hint">${y(q("speakers.group_hint",t,{name:a.friendlyName}))}</div>
          <div class="speakers-toolbar-actions">
            ${this._reorderMode&&this._customSpeakerOrder.length>0?`
                  <button type="button" class="filter-chip" id="speakers-reset-order-btn">
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${y(q("speakers.reorder_reset",t))}</span>
                  </button>
                `:""}
            ${r.length>1?`
                  <button type="button" class="filter-chip ${this._reorderMode?"active":""}" id="speakers-reorder-btn">
                    <ha-icon icon="${this._reorderMode?"mdi:check":"mdi:sort"}"></ha-icon>
                    <span>${y(q(this._reorderMode?"speakers.reorder_done":"speakers.reorder",t))}</span>
                  </button>
                `:""}
          </div>
        </div>
        <div class="panel-scroll">
          <div class="speakers-list" style="margin-top:0;">
        ${r.map((l,c)=>{let d=l.entityId===o,u=d||s.has(l.entityId),p=this._pendingGroupPeers.has(l.entityId),h=!this._reorderMode&&a.isActive&&l.entityId!==a.entityId&&!l.isUnavailable,m=!this._reorderMode&&!p&&a.supportsGrouping&&l.supportsGrouping&&!d&&!l.isUnavailable;return`
              <div class="speaker-row ${u?"in-group":""} ${p?"is-pending":""}">
                <div class="speaker-row-top">
                  <button
                    type="button"
                    class="speaker-toggle"
                    data-group-id="${y(l.entityId)}"
                    data-group-name="${y(l.friendlyName)}"
                    data-in-group="${u?"1":"0"}"
                    ${m?"":"disabled"}
                  >
                    ${a.supportsGrouping&&l.supportsGrouping?`<span class="check-box ${u&&!p?"checked":""}">${p?'<span class="mj-spin-green"></span>':`<ha-icon icon="${u?"mdi:check":"mdi:plus"}"></ha-icon>`}</span>`:`<span class="check-box"><ha-icon icon="${y(l.icon)}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${y(l.friendlyName)}</div>
                      <div class="item-sub">
                        ${d?`<span class="type-tag">${y(q("speakers.main",t))}</span>`:""}
                        <span>${y(l.title||(l.isPlaying?q("player.playing",t):q("player.idle",t)))}</span>
                      </div>
                    </div>
                  </button>
                  ${this._reorderMode?`
                        <div class="row-actions">
                          <button type="button" class="mini-action-btn" data-move-idx="${c}" data-move-dir="-1" ${c===0?"disabled":""} aria-label="${y(q("speakers.move_up",t))}">
                            <ha-icon icon="mdi:arrow-up"></ha-icon>
                          </button>
                          <button type="button" class="mini-action-btn" data-move-idx="${c}" data-move-dir="1" ${c===r.length-1?"disabled":""} aria-label="${y(q("speakers.move_down",t))}">
                            <ha-icon icon="mdi:arrow-down"></ha-icon>
                          </button>
                        </div>
                      `:h?`
                          <button
                            type="button"
                            class="transfer-btn"
                            data-transfer-id="${y(l.entityId)}"
                            data-transfer-name="${y(l.friendlyName)}"
                          >
                            <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                            <span>${y(q("speakers.move_here",t))}</span>
                          </button>
                        `:""}
                </div>
                ${!this._reorderMode&&l.supportsVolume&&!l.isUnavailable?`
                      <div class="volume-row">
                        <div
                          class="mj-slider-track speaker-vol-slider"
                          role="slider"
                          tabindex="0"
                          aria-valuemin="0"
                          aria-valuemax="100"
                          aria-valuenow="${l.volumePercent}"
                          aria-label="${y(l.friendlyName)}"
                          data-vol-id="${y(l.entityId)}"
                          data-value="${l.volumePercent}"
                          style="--slider-pct:${l.volumePercent}%;--slider-ratio:${(l.volumePercent/100).toFixed(4)};"
                        >
                          <div class="mj-slider-rail">
                            <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                          </div>
                        </div>
                        <span class="volume-pct">${l.volumePercent}%</span>
                      </div>
                    `:""}
              </div>
            `}).join("")}
          </div>
        </div>
      </div>
    `,e.querySelector("#speakers-reorder-btn")?.addEventListener("click",()=>{O("selection"),this._reorderMode=!this._reorderMode,this._lastSpeakersSig="",this._renderActivePanel()}),e.querySelector("#speakers-reset-order-btn")?.addEventListener("click",()=>{O("selection"),this._customSpeakerOrder=[],Qn(ra,[]),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}),e.querySelectorAll("[data-move-idx]").forEach(l=>{l.addEventListener("click",()=>{let c=Number(l.getAttribute("data-move-idx")),d=Number(l.getAttribute("data-move-dir"));this._moveSpeakerOrder(r,c,d)})}),e.querySelectorAll(".speaker-toggle:not([disabled])").forEach(l=>{l.addEventListener("click",()=>{let c=l.getAttribute("data-group-id"),d=l.getAttribute("data-group-name")||c,u=l.getAttribute("data-in-group")==="1";if(!c||!this._hass||this._pendingGroupPeers.has(c))return;O("light"),this._pendingGroupPeers.set(c,{targetInGroup:!u,startedAt:Date.now()}),this._lastSpeakersSig="",this._renderActivePanel(),u&&$t(c);let p=u?this._hass.callService("media_player","unjoin",{entity_id:c}):this._hass.callService("media_player","join",{entity_id:o,group_members:[c]});Promise.resolve(p).then(()=>{u&&$t(c)}).catch(()=>{this._pendingGroupPeers.delete(c),this._lastSpeakersSig="",this._renderActivePanel(),this._showToast(q("speakers.group_error",t,{name:d}))})})}),e.querySelectorAll(".transfer-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();let d=l.getAttribute("data-transfer-id"),u=l.getAttribute("data-transfer-name")||d;if(!(!d||!this._hass)){O("medium");try{let p=a.entityId;if($t(p),await this._hass.callService("music_assistant","transfer_queue",{entity_id:d,source_player:p,auto_play:!0}),$t(p),!this.isConnected)return;(!this._selectedEntityId||this._selectedEntityId===p)&&(this._selectedEntityId=d);try{window.localStorage.setItem(hn,d)}catch{}this._showToast(q("speakers.transfer_ok",t,{name:u})),this._renderAll(!0)}catch{this.isConnected&&this._showToast(q("speakers.transfer_error",t,{name:u}))}}})}),e.querySelectorAll(".speaker-vol-slider").forEach(l=>{let c=l.getAttribute("data-vol-id"),d=l.parentElement?.querySelector(".volume-pct"),u=null,p=h=>{if(!this.isConnected)return;let m=Math.max(0,Math.min(1,Number(h)/100));this._hass?.callService("media_player","volume_set",{entity_id:c,volume_level:Number(m.toFixed(2))})};yt(l,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:h=>{d&&(d.textContent=`${h}%`),u===null&&(u=window.setTimeout(()=>{this._speakerVolumeTimers.delete(u),u=null,p(Number(l.getAttribute("data-value")??h))},120),this._speakerVolumeTimers.add(u))},onCommit:h=>{u!==null&&(window.clearTimeout(u),this._speakerVolumeTimers.delete(u),u=null),p(h)},onDragEnd:()=>{this._isDraggingSlider=!1}})}),n>0){let l=e.querySelector(".panel-scroll");l&&(l.scrollTop=n)}}_renderQueueTab(e,t){let n=e.querySelector(".panel-scroll"),r=n?n.scrollTop:0;if(this._queueLoading){e.innerHTML=`<div class="status-msg">${y(q("queue.loading",t))}</div>`;return}if(this._queueError){e.innerHTML=`<div class="status-msg">${y(this._queueError)}</div>`;return}let a=this._pickSelectedSpeaker(this._discoverSpeakers()),o=this._queueData,s=!!o&&sa(o,a),l=s&&o?.current_item||null,c=s&&o?.next_item||null,d=s?Number(o?.items||0):0,u=[],p=[];if(s&&Array.isArray(o?.queue_items)&&o.queue_items.length>0){let x=l?.queue_item_id||"",S=Number(o.current_index??-1),A=Number(o.queue_offset??0),k=x?o.queue_items.findIndex($=>$&&$.queue_item_id===x):-1;o.queue_items.forEach(($,E)=>{if(!$||x&&$.queue_item_id===x)return;let T=A+E;if(k<0&&S>=0&&T===S)return;(k>=0?E<k:S>=0&&T<S)?u.push($):p.push($)}),p.length===0&&c&&(p=[c])}else c&&(p=[c]);let h=Number(o?.queue_loaded_end??Number(o?.queue_offset??0)+(Array.isArray(o?.queue_items)?o.queue_items.length:0)),m=this._hass?.services?.music_assistant?.get_queue?.fields||{},g=s&&m.limit&&m.offset&&d>h&&Array.isArray(o?.queue_items)&&o.queue_items.length>0?d-h:0,f=[],_=this._pendingPlayback&&a&&this._pendingPlayback.speakerId===a.entityId?this._pendingPlayback.uri:"",b=({image:x,title:S,subtitle:A,duration:k,rowClass:$="",queueIdx:E=-1,isLoadingRow:T=!1})=>{let P=E>=0;return`
      <div class="result-row ${$} ${T?"is-loading":""}">
        <div
          class="result-main"
          ${P?`data-queue-play-idx="${E}" role="button" tabindex="0" aria-label="${y(q("action.play_now",t))}: ${y(S)}"`:'style="cursor:default;"'}
        >
          ${x?`<img class="item-thumb" src="${y(x)}" alt="" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`:'<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>'}
          <div class="item-text">
            <div class="item-title">${y(S)}</div>
            <div class="item-sub">${y([A,k>0?bt(k):""].filter(Boolean).join(" \xB7 "))}</div>
          </div>
        </div>
        ${P?`
              <div class="row-actions">
                <button type="button" class="mini-action-btn play" data-queue-play-idx="${E}" aria-label="${y(q("action.play_now",t))}" ${T?"disabled":""}>
                  ${T?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                </button>
              </div>
            `:""}
      </div>
    `},v=(x,S="",A=!0)=>{if(!x)return"";let k=-1,$=A?Ot(x):null;$&&(k=f.length,f.push(x));let E=!!(_&&$&&$.uri===_);return b({image:mn(x),title:ca(x),subtitle:Xn(x),duration:Number(x.duration||x.media_item?.duration||0),rowClass:S,queueIdx:k,isLoadingRow:E})};if(!s&&a?.isActive&&a.title){let x=[a.artist,a.album].filter(Boolean).join(" \xB7 ");e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${y(q("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="queue-section-label">${y(q("queue.now_playing",t))}</div>
            <div class="results-list queue-list">
              ${b({image:a.pictureUrl,title:a.title,subtitle:x,duration:a.mediaDuration,rowClass:"queue-now-row"})}
            </div>
            <div class="status-msg">${y(q("queue.external_source",t))}</div>
          </div>
        </div>
      `}else if(!l&&p.length===0&&u.length===0)e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${y(q("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="status-msg">${y(q("queue.empty",t))}</div>
          </div>
        </div>
      `;else{let x=u.length>0?`
            <button
              type="button"
              class="queue-collapse-btn"
              id="queue-previous-toggle"
              aria-expanded="${this._queueShowPrevious?"true":"false"}"
            >
              <ha-icon icon="${this._queueShowPrevious?"mdi:chevron-down":"mdi:chevron-right"}"></ha-icon>
              <span>${y(q("queue.previously_played",t,{count:u.length}))}</span>
            </button>
            ${this._queueShowPrevious?`<div class="results-list queue-list is-previous">${u.map($=>v($)).join("")}</div>`:""}
          `:"",S=l?`
            <div class="queue-section-label">${y(q("queue.now_playing",t))}</div>
            <div class="results-list queue-list">
              ${v(l,"queue-now-row",!a?.isPlaying)}
            </div>
          `:"",A=p.length>0?`
            <div class="queue-section-label">${y(q("queue.up_next",t))}</div>
            <div class="results-list queue-list">
              ${p.map($=>v($)).join("")}
            </div>
          `:"",k=g>0?`
            <div class="queue-load-more-wrap">
              <button type="button" class="filter-chip" id="queue-load-more-btn" ${this._queueLoadingMore?"disabled":""}>
                <ha-icon icon="${this._queueLoadingMore?"mdi:loading":"mdi:playlist-plus"}"></ha-icon>
                <span>${y(this._queueLoadingMore?q("queue.loading_more",t):q("queue.load_more",t,{remaining:g}))}</span>
              </button>
            </div>
          `:"";e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint">${d>0?y(q("queue.items_count",t,{count:d})):""}</span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${y(q("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${x}
            ${S}
            ${A}
            ${k}
          </div>
        </div>
      `}this._attachImgFallbacks(e),e.querySelector("#queue-refresh-btn")?.addEventListener("click",()=>{O("selection"),this._loadQueue(!0)}),e.querySelector("#queue-previous-toggle")?.addEventListener("click",()=>{O("selection"),this._queueShowPrevious=!this._queueShowPrevious,this._renderQueueTab(e,t)}),e.querySelector("#queue-load-more-btn")?.addEventListener("click",()=>{O("selection"),this._loadMoreQueueItems()});let w=async x=>{let S=f[Number(x)],A=this._discoverSpeakers(),k=this._pickSelectedSpeaker(A);if(!S||!k||!this._hass)return;let $=Ot(S);if(!$)return;O("light"),this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:$.uri,title:$.title||ca(S),image:mn(S),speakerId:k.entityId,previousTitle:k.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},1e4),this._renderHero(k,A,t,!0),this._renderQueueTab(e,t);let E=k.groupLeaderId||k.entityId;(await Gn(this._hass,E,S)).ok?this._scheduleQueueRefresh(900):(this._pendingPlayback?.uri===$.uri&&this._clearPendingPlayback(),this._renderAll(!0),this._showToast(q("toast.play_error",t,{player:k.friendlyName})))};if(e.querySelectorAll("[data-queue-play-idx]").forEach(x=>{x.addEventListener("click",S=>{S.stopPropagation(),w(x.getAttribute("data-queue-play-idx"))}),x.getAttribute("role")==="button"&&x.addEventListener("keydown",S=>{(S.key==="Enter"||S.key===" ")&&(S.preventDefault(),w(x.getAttribute("data-queue-play-idx")))})}),r>0){let x=e.querySelector(".panel-scroll");x&&(x.scrollTop=r)}}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-music-card")||customElements.define("mj-music-card",da);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-music-card")||window.customCards.push({type:"mj-music-card",name:"MJ Music card",description:"First-party Music Assistant player, global provider search, library browser, and multi-room grouping.",preview:!1});var ua="mj_attention_seen_v1",jo=7*24*60*60*1e3,Zn=32,gd=5*60*1e3,Ai="mj-attention-seen",di=new Map,Jn=null,Oo=!1,Ho=0;function tr(){return Ho+=1,`attention_source_${Ho}`}function gn(){if(Jn!==null)return Jn;let i=Date.now(),e=Rn(ua,{}),t={},n=!1;if(e&&typeof e=="object"){let r=[];for(let[a,o]of Object.entries(e)){let s=typeof o?.fingerprint=="string"?o.fingerprint:"",l=Number(o?.seenAtMs||0);s&&Number.isFinite(l)&&l>0&&i-l<=jo?r.push([a,{fingerprint:s,seenAtMs:l}]):n=!0}r.sort((a,o)=>o[1].seenAtMs-a[1].seenAtMs),r.length>Zn&&(n=!0);for(let[a,o]of r.slice(0,Zn))t[a]=o}return Jn=t,n&&fn(t),Jn}function fn(i){let e=Object.keys(i);if(e.length===0){lo(ua);return}if(e.length>Zn){let t=e.sort((n,r)=>(i[r]?.seenAtMs||0)-(i[n]?.seenAtMs||0));for(let n of t.slice(Zn))delete i[n]}Dn(ua,i)}function fd(i,e){try{window.dispatchEvent(new CustomEvent(Ai,{detail:{key:i,fingerprint:e}}))}catch{}}function Ue(i,e,t="default"){if(!i)return;let n=String(e||"").trim();if(!n){di.delete(i),_d(i);return}let r=di.get(i);r||(r=new Map,di.set(i,r)),r.set(t,{fingerprint:n,disconnectedAtMs:0})}function ir(i){if(!i)return;let e=Date.now();for(let t of di.values()){let n=t.get(i);n&&n.disconnectedAtMs===0&&(n.disconnectedAtMs=e)}}function ha(i,e=""){if(!i)return;for(let r of Array.from(di.keys()))r.startsWith(i)&&r!==e&&di.delete(r);let t=gn(),n=!1;for(let r of Object.keys(t))r.startsWith(i)&&r!==e&&(delete t[r],n=!0);n&&fn(t)}function nr(i,e){if(!i||!e)return!1;let t=gn(),n=t[i];return n?Date.now()-n.seenAtMs>jo?(delete t[i],fn(t),!1):n.fingerprint===String(e):!1}function ui(i,e){let t=String(e||"").trim();if(!i||!t)return;let n=gn(),r=n[i];r&&r.fingerprint===t||(n[i]={fingerprint:t,seenAtMs:Date.now()},fn(n),fd(i,t))}function ci(i){if(!i)return;let e=di.get(i);if(!e||e.size===0)return;let t=Date.now(),n="",r="",a=0;for(let[s,l]of Array.from(e.entries()))l.disconnectedAtMs===0?n=l.fingerprint:t-l.disconnectedAtMs<=gd?l.disconnectedAtMs>=a&&(a=l.disconnectedAtMs,r=l.fingerprint):e.delete(s);if(e.size===0){di.delete(i);return}let o=n||r;o&&ui(i,o)}function _d(i){if(!i)return;let e=gn();i in e&&(delete e[i],fn(e))}function Vi(i){let e=Array.isArray(i?.warnings)?i.warnings:[];if(e.length===0)return"";let t=e.map(n=>`${n.id||n.event||n.headline||"alert"}:${n.level||"yellow"}`).sort();return`${i.highestLevel||"yellow"}|${t.join(",")}`}function er(i="",e=""){let t=String(e||"").toLowerCase(),n=String(i||"").toLowerCase().split("/").filter(Boolean),r=n[n.length-1]||"";if((t==="#weather"||r==="weather")&&ci("weather_alerts"),t==="#cameras"&&ci("cameras"),(t==="#security-perimeter"||r==="security")&&(ci("alerts"),ci("cameras")),(r==="system"||r==="system_batteries"||r==="system_updates"||r==="system_unavailable"||i.startsWith("/config/backup"))&&ci("system_attention"),(r==="vehicles"||r.startsWith("vehicle_"))&&ci("vehicles_attention"),r.startsWith("room_")){let a=r.slice(5);a&&ci(`indoor_air:${a}`),ci("indoor_air")}}function Fo(){if(Oo||typeof window>"u")return;Oo=!0,gn();let i=()=>{er(window.location.pathname,window.location.hash)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("hashchange",i),window.addEventListener("mj-open-popup",e=>{let t=e?.detail?.hash||"";t&&er(window.location.pathname,t)})}var bd={none:1,yellow:2,orange:3,red:4},yd=["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"],vd=new Set(["meteoalarm","dynamic_weather","dmi","dwd_weather_warnings","nws_alerts","weatheralerts","meteo_france","smhi","bom","environment_canada"]),Uo=new Set(["","0","none","off","no","clear","cleared","expired","ok","normal","green","unavailable","unknown"]),Bo={1:"wind",2:"snow-ice",3:"thunderstorm",4:"fog",5:"high-temperature",6:"low-temperature",7:"coastal-event",8:"forest-fire",9:"avalanches",10:"rain",11:"flood",12:"rain-flood",13:"flood"},qo={wind:"mdi:weather-windy","snow-ice":"mdi:weather-snowy-heavy",thunderstorm:"mdi:weather-lightning-rainy",fog:"mdi:weather-fog","high-temperature":"mdi:thermometer-alert","low-temperature":"mdi:snowflake-alert","coastal-event":"mdi:waves-arrow-up","forest-fire":"mdi:fire-alert",avalanches:"mdi:landslide",rain:"mdi:weather-pouring",flood:"mdi:waves-arrow-up","rain-flood":"mdi:weather-pouring"},zo={yellow:{fg:"#f9a825",bg:"rgba(249, 168, 37, 0.16)",border:"rgba(249, 168, 37, 0.42)",launcherColor:"amber"},orange:{fg:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",border:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",launcherColor:"orange"},red:{fg:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",border:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",launcherColor:"red"}},bn="__mjWeatherLocationHandoff";function rr(i,e={}){if(!i||typeof window>"u")return;let t=e.targetMode||"any",n=Number(e.ttlMs||5e3);window[bn]={entityId:i,targetMode:t,expiresAt:Date.now()+Math.max(500,n)}}function Wo(i="full",e=1500){if(typeof window>"u")return;let t=window[bn];!t||t.targetMode!==i||(t.expiresAt=Math.min(t.expiresAt,Date.now()+Math.max(250,e)))}function Go(i="full"){if(typeof window>"u")return null;let e=window[bn];return e?Date.now()>Number(e.expiresAt||0)?(delete window[bn],null):e.targetMode!=="any"&&e.targetMode!==i?null:(delete window[bn],e.entityId||null):null}function ar(i,e){let t=[],n=new Set,r=e||null;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function _n(i,e,t,n){if(!e||!i?.states?.[e]||t.has(e))return!1;let r=i.entities?.[e];if(r&&(r.hidden===!0||r.hidden_by!=null||r.disabled_by!=null))return!1;let a=ar(i,r?.device_id);return!(a.some(s=>s.disabled_by!=null)||[...Array.isArray(r?.labels)?r.labels:[],...a.flatMap(s=>Array.isArray(s.labels)?s.labels:[])].some(s=>n.has(s)))}function wd(i){let e=i?.user?.id;if(!e||!i?.states)return null;for(let[t,n]of Object.entries(i.states))if(t.startsWith("person.")&&n?.attributes?.user_id===e)return t;return null}function Wi(i){if(i==null)return"none";let e=String(i).trim().toLowerCase();return!e||Uo.has(e)?"none":/\b(red|rød|extreme)\b/.test(e)||/^4(?:\b|;)/.test(e)?"red":/\b(orange|severe)\b/.test(e)||/^3(?:\b|;)/.test(e)?"orange":(/\b(yellow|gul|moderate|minor|advisory)\b/.test(e)||/^2(?:\b|;)/.test(e),"yellow")}function pa(i){return bd[Wi(i)]||1}function yn(i){let e=Wi(i);return zo[e]||zo.yellow}function ma(i){if(i==null)return"";let e=String(i).trim().toLowerCase();if(!e)return"";let t=e.match(/^(\d{1,2})\b/);if(t){let n=Number(t[1]);if(Bo[n])return Bo[n]}return e.includes("thunder")||e.includes("lightning")||e.includes("torden")?"thunderstorm":e.includes("snow")||e.includes("sleet")||e.includes("sne")||e.includes("isglat")||e.includes("isslag")||/(?:^|[\s_-])(ice|is)(?:$|[\s_-])/.test(e)?"snow-ice":e.includes("wind")||e.includes("gale")||e.includes("storm")||e.includes("bl\xE6st")||e.includes("vind")?"wind":e.includes("fog")||e.includes("t\xE5ge")?"fog":e.includes("high-temp")||e.includes("high temp")||e.includes("heat")||e.includes("varme")||e.includes("hede")?"high-temperature":e.includes("low-temp")||e.includes("low temp")||e.includes("cold")||e.includes("frost")||e.includes("kulde")?"low-temperature":e.includes("coastal")||e.includes("surge")||e.includes("forh\xF8jet vandstand")?"coastal-event":e.includes("flood")||e.includes("oversv\xF8m")?"flood":e.includes("fire")||e.includes("brand")?"forest-fire":e.includes("avalanche")||e.includes("lavine")?"avalanches":e.includes("rain")||e.includes("regn")||e.includes("skybrud")||e.includes("nedb\xF8r")?"rain":""}function or(i,e="yellow"){let t=ma(i);if(t&&qo[t])return qo[t];let n=Wi(e);return n==="red"?"mdi:alert-octagon":n==="orange"?"mdi:alert":"mdi:weather-cloudy-alert"}function xd(i,e,t,n,r){if(!e.startsWith("binary_sensor.")&&!e.startsWith("sensor."))return!1;if(n.has(e))return!0;let a=i?.states?.[e];if(!a)return!1;let o=i.entities?.[e],s=ar(i,o?.device_id);if([...Array.isArray(o?.labels)?o.labels:[],...s.flatMap(b=>Array.isArray(b.labels)?b.labels:[])].some(b=>String(b).toLowerCase()===r))return!1;let c=String(o?.platform||"").toLowerCase(),d=e.toLowerCase(),u=new Set(d.split(/[._-]+/).filter(Boolean));if(yd.some(b=>c===b||c.startsWith(`${b}_`)||u.has(b)))return!1;let p=a.attributes||{},h=String(p.device_class||"").toLowerCase(),m=String(o?.translation_key||"").toLowerCase(),g=Array.isArray(p.warnings)||p.awareness_level!=null||p.highest_level!=null||p.headline!=null&&(p.severity!=null||p.expires!=null||p.onset!=null),f=m.includes("warning")||m.includes("alert")||d.includes("warning")||d.includes("alert")||d.includes("varsel")||d.includes("advarsel"),_=o?.device_id||null;return _&&t.has(_)?e.startsWith("binary_sensor.")?h==="safety"||g||f:g||f:c==="meteoalarm"&&e.startsWith("binary_sensor.")?!0:vd.has(c)?h==="safety"||g||f:!!(g||(d.includes("weather")||d.includes("vejr")||c.includes("weather"))&&f)}function kd(i,e,t={}){let n=i?.states?.[e];if(!n)return[];let r=String(n.state??"").trim(),a=r.toLowerCase();if(!r||a==="unavailable"||a==="unknown")return[];let o=e.startsWith("binary_sensor.");if(!(o?a==="on":!Uo.has(a)))return[];let l=n.attributes||{},c=String(l.region_code||t.regionCode||"").trim(),d=String(l.region_name||l.areaDesc||t.regionName||"").trim(),u=t.entityId||"",p=t.name||"";if(Array.isArray(l.warnings)&&l.warnings.length>0){let w=l.warnings.filter(x=>x&&typeof x=="object").map((x,S)=>{let A=Wi(x.level||x.severity||l.highest_level),k=Number(x.level_rank)||pa(A),$=String(x.headline||x.event||l.headline||l.friendly_name||e).trim(),E=String(x.event||$).trim(),T=ma(x.type||E||$),P=x.id||`${c||d||e}:${E||$}:${x.onset||S}`;return{id:String(P),entityId:e,locationEntityId:u,locationName:p,regionCode:c,regionName:d,level:A==="none"?"yellow":A,levelRank:Math.max(2,k),type:T,headline:$,event:E,description:String(x.description||"").trim(),impacts:String(x.impacts||"").trim(),instruction:String(x.instruction||"").trim(),onset:x.onset||null,expires:x.expires||null}});return w.sort((x,S)=>S.levelRank-x.levelRank),w}let h=l.awareness_level??l.highest_level??l.severity??(o?"yellow":r),m=Wi(h),g=m==="none"?"yellow":m,f=String(l.headline||l.event||l.friendly_name||e).trim(),_=String(l.event||f).trim(),b=ma(l.awareness_type||_||f),v=String(l.description||(!o&&r!==f?r:"")).trim();return[{id:String(l.identifier||`${c||d||e}:${_||f}:${l.onset||l.effective||""}`),entityId:e,locationEntityId:u,locationName:p,regionCode:c,regionName:d,level:g,levelRank:Math.max(2,pa(g)),type:b,headline:f,event:_,description:v,impacts:String(l.impacts||"").trim(),instruction:String(l.instruction||"").trim(),onset:l.onset||l.effective||null,expires:l.expires||null}]}function Vo(i,e,t){if(i==null||i==="")return null;let n=Number(i);return!Number.isFinite(n)||n<e||n>t?null:n}function ga(i){if(typeof i!="string")return null;let e=i.trim();if(!e)return null;try{return new Intl.DateTimeFormat("en-GB",{timeZone:e}),e}catch{return null}}function Ui(i){let e=Vo(i?.latitude,-90,90),t=Vo(i?.longitude,-180,180);return e===null||t===null?{latitude:null,longitude:null}:{latitude:e,longitude:t}}function Sd(i){if(!Array.isArray(i))return[];let e=[];for(let t of i)if(typeof t=="string"&&t.trim())e.push({entity:t.trim()});else if(t&&typeof t=="object"&&typeof t.entity=="string"&&t.entity.trim()){let n=[];if(typeof t.alert_entity=="string"&&t.alert_entity.trim()&&n.push(t.alert_entity.trim()),Array.isArray(t.alert_entities))for(let a of t.alert_entities)typeof a=="string"&&a.trim()&&n.push(a.trim());let r=Ui(t);e.push({entity:t.entity.trim(),name:typeof t.name=="string"&&t.name.trim()?t.name.trim():null,person:typeof t.person=="string"&&t.person.trim()?t.person.trim():null,isHome:t.is_home===!0,includeOutdoorSensors:t.include_outdoor_sensors===void 0?null:!!t.include_outdoor_sensors,latitude:r.latitude,longitude:r.longitude,timezone:ga(t.timezone||t.time_zone),alertEntities:n})}return e}function Ko(i,e){if(!e)return"";let t=[],n=e.trackedPersonId;if(n&&i?.states?.[n]){let o=String(i.states[n].state||"").trim();if(o&&!["not_home","unknown","unavailable"].includes(o.toLowerCase())){let s=o;o.toLowerCase()==="home"&&(s=i.states["zone.home"]?.attributes?.friendly_name||o),s&&s.toLowerCase()!==String(e.name||"").toLowerCase()&&t.push(s)}}let r=String(e.regionName||"").trim(),a=r.toLowerCase();return r&&!["outside_denmark","unknown","unavailable","none"].includes(a)&&!t.some(o=>o.toLowerCase()===a)&&a!==String(e.name||"").toLowerCase()&&t.push(r),t.join(" \xB7 ")}function Wt(i,e={}){if(!i?.states)return{locations:[],defaultLocation:null,userDynamicLocation:null,homeLocation:null,currentUserPersonId:null};let t=new Set(e?.excluded_entities||e?.exclusions?.entities||[]),n=new Set(e?.excluded_labels||e?.exclusions?.labels||[]),r=String(e?.vehicle_label||e?.vehicles?.label||"vehicle").toLowerCase(),a=e?.home_weather_entity||e?.weather?.entity||e?.entity||null,o=Sd(e?.locations||e?.weather?.locations||[]),s=wd(i),l=Object.keys(i.states).filter(E=>E.startsWith("weather.")&&_n(i,E,t,n)).sort((E,T)=>{let P=i.states[E]?.attributes?.friendly_name||E,L=i.states[T]?.attributes?.friendly_name||T;return String(P).localeCompare(String(L))}),c=new Map(o.map(E=>[E.entity,E])),d=new Set(o.flatMap(E=>E.alertEntities||[])),u=[];if(o.length>0){for(let E of o)_n(i,E.entity,t,n)&&(E.person&&s&&E.person!==s||E.person&&!s||u.push(E.entity));if(s)for(let E of l){if(u.includes(E))continue;(i.states[E]?.attributes||{}).tracked_entity===s&&u.unshift(E)}}else u=[...l];let p=[];for(let E of u){let T=i.states[E];if(!T)continue;let P=T.attributes||{},L=i.entities?.[E],R=c.get(E)||null,C=String(P.tracking_mode||"").toLowerCase(),D=typeof P.tracked_entity=="string"?P.tracked_entity:null,H=R?.person||(D&&D.startsWith("person.")?D:null),N=C==="dynamic"||!!H,F=!!(N&&s&&H===s);if(!!(N&&H&&H!==s)&&!R)continue;let W=String(P.friendly_name||E).trim(),V=String(P.region_code||"").trim(),J=String(P.region_name||"").trim(),ae=R?.latitude!=null&&R?.longitude!=null?{latitude:R.latitude,longitude:R.longitude}:{latitude:null,longitude:null},U=Ui(P),j=H?Ui(i.states?.[H]?.attributes):{latitude:null,longitude:null},Z=D?Ui(i.states?.[D]?.attributes):{latitude:null,longitude:null},de=ae.latitude!==null?ae:U.latitude!==null?U:j.latitude!==null?j:Z,ve=R?.timezone||ga(P.timezone||P.time_zone)||null;p.push({entityId:E,deviceId:L?.device_id||null,configName:R?.name||null,name:R?.name||W,friendlyName:W,isDynamic:N,isCurrentUserDynamic:F,trackedEntity:D,trackedPersonId:H,isConfiguredHome:!!R?.isHome,includeOutdoorSensors:R?R.includeOutdoorSensors:null,explicitAlertEntities:(R?.alertEntities||[]).filter(ye=>_n(i,ye,t,n)),regionCode:V,regionName:J,latitude:de.latitude,longitude:de.longitude,timezone:ve,uvEntityId:null,alertEntityIds:[],activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1})}let h=p.find(E=>E.isConfiguredHome)||p.find(E=>a&&E.entityId===a&&!E.isDynamic)||p.find(E=>E.trackedEntity==="zone.home")||p.find(E=>!E.isDynamic&&(E.entityId.toLowerCase().includes("home")||E.entityId.toLowerCase().includes("hjem")||E.name.toLowerCase()==="home"||E.name.toLowerCase()==="hjem"))||p.find(E=>!E.isDynamic)||p[0]||null,m=Ui(i.config),g=Ui(i.states?.["zone.home"]?.attributes),f=m.latitude!==null?m:g,_=ga(i.config?.time_zone);for(let E of p)if(E.isHome=!!(h&&E.entityId===h.entityId),E.isHome&&((E.latitude===null||E.longitude===null)&&(E.latitude=f.latitude,E.longitude=f.longitude),E.timezone||(E.timezone=_)),E.includeOutdoorSensors===null){let T=E.isCurrentUserDynamic&&E.trackedPersonId&&String(i.states?.[E.trackedPersonId]?.state||"").toLowerCase()==="home";E.includeOutdoorSensors=E.isHome||!!T}o.length===0&&p.sort((E,T)=>{let P=E.isCurrentUserDynamic?0:E.isHome?1:2,L=T.isCurrentUserDynamic?0:T.isHome?1:2;return P!==L?P-L:E.name.localeCompare(T.name)});let b=new Set;for(let E of l){let T=i.entities?.[E]?.device_id;T&&b.add(T)}let v=[];for(let E of Object.keys(i.states))_n(i,E,t,n)&&xd(i,E,b,d,r)&&v.push({entityId:E,deviceId:i.entities?.[E]?.device_id||null,isBinary:E.startsWith("binary_sensor.")});let w=new Set;for(let E of p)for(let T of E.explicitAlertEntities)E.alertEntityIds.includes(T)||E.alertEntityIds.push(T),w.add(T);let x=new Map;for(let E of p)E.deviceId&&!x.has(E.deviceId)&&x.set(E.deviceId,E);if(x.size>0&&i.entities)for(let[E,T]of Object.entries(i.entities)){if(!E.startsWith("sensor.")||!T?.device_id)continue;let P=x.get(T.device_id);if(!P||P.uvEntityId||!_n(i,E,t,n))continue;let L=i.states?.[E],R=String(T.translation_key||"").toLowerCase(),C=E.toLowerCase(),D=String(L?.attributes?.unit_of_measurement||"").toLowerCase();(R==="uv_index"||C.endsWith("_uv_index")||C.includes("uv_index")||D==="uv index")&&(P.uvEntityId=E)}let S=new Map;for(let E of v)E.deviceId&&(S.has(E.deviceId)||S.set(E.deviceId,[]),S.get(E.deviceId).push(E));for(let[E,T]of S.entries()){let P=x.get(E);if(!P){if(b.has(E))for(let C of T)w.add(C.entityId);continue}let L=T.filter(C=>C.isBinary),R=L.length>0?L:T;for(let C of R)P.alertEntityIds.includes(C.entityId)||P.alertEntityIds.push(C.entityId);for(let C of T)w.add(C.entityId)}let A=v.filter(E=>!w.has(E.entityId));for(let E of A){let T=i.states[E.entityId],P=[E.entityId,T?.attributes?.friendly_name||"",T?.attributes?.areaDesc||"",T?.attributes?.region_name||""].join(" ").toLowerCase(),L=p.filter(C=>[C.name,C.regionName].map(H=>String(H||"").trim().toLowerCase()).filter(H=>H.length>=3).some(H=>P.includes(H))),R=L.length===1?L[0]:h||p[0];R&&!R.alertEntityIds.includes(E.entityId)&&R.alertEntityIds.push(E.entityId)}for(let E of p){let T=[],P=new Set;for(let L of E.alertEntityIds){let R=kd(i,L,E);for(let C of R)P.has(C.id)||(P.add(C.id),T.push(C))}T.sort((L,R)=>R.levelRank-L.levelRank),E.activeAlerts=T,T.length>0&&(E.highestAlertLevel=T[0].level,E.highestAlertRank=T[0].levelRank)}let k=p.find(E=>E.isCurrentUserDynamic)||null,$=k||h||p[0]||null;return{locations:p,defaultLocation:$,userDynamicLocation:k,homeLocation:h,currentUserPersonId:s}}function Yo(i,e={}){let{defaultLocation:t}=Wt(i,e);return t?.entityId||null}function Qo(i,e={}){let{homeLocation:t,defaultLocation:n}=Wt(i,e);return t?.entityId||n?.entityId||null}function Gi(i,e={}){let t=Wi(e?.home_alert_min_level||e?.weather?.home_alert_min_level||"yellow"),n=Math.max(2,pa(t)),{userDynamicLocation:r,homeLocation:a}=Wt(i,e),o=[];r&&o.push(r),a&&(!r||a.entityId!==r.entityId)&&o.push(a);let s=[],l=new Set;for(let d of o)for(let u of d.activeAlerts||[]){if(u.levelRank<n)continue;let p=u.id||`${u.regionCode||u.regionName}:${u.event||u.headline}`;l.has(p)||(l.add(p),s.push({...u,isCurrentUserLocation:d.isCurrentUserDynamic,isHomeLocation:d.isHome}))}s.sort((d,u)=>u.levelRank!==d.levelRank?u.levelRank-d.levelRank:d.isCurrentUserLocation!==u.isCurrentUserLocation?d.isCurrentUserLocation?-1:1:String(d.onset||"").localeCompare(String(u.onset||"")));let c=s[0]||null;return{warnings:s,highestLevel:c?c.level:"none",highestRank:c?c.levelRank:1,targetLocationEntityId:c?c.locationEntityId:null,targetLocationName:c&&(c.regionName||c.locationName)||""}}var fa={en:{"card.name":"MJ Navigation tile","card.description":"Native tile-style navigation and summary card with semantic icon badge and chevron.","editor.title":"Title","editor.subtitle":"Subtitle","editor.icon":"Icon","editor.color":"Accent color","editor.navigation_path":"Navigation path","editor.show_chevron":"Show navigation chevron","live.all_healthy":"All systems healthy","live.all_good":"All clear","live.low_battery_one":"1 low battery","live.low_battery_many":"{count} low batteries","live.low_short":"{count} low","live.updates_one":"1 update","live.updates_many":"{count} updates","live.updates_available":"{count} available","live.unavailable_count":"{count} unavailable","live.backup_ok":"Healthy","live.backup_attention":"Attention needed","weather.clear-night":"Clear night","weather.cloudy":"Cloudy","weather.exceptional":"Exceptional","weather.fog":"Fog","weather.hail":"Hail","weather.lightning":"Lightning","weather.lightning-rainy":"Thunderstorm","weather.partlycloudy":"Partly cloudy","weather.pouring":"Heavy rain","weather.rainy":"Rainy","weather.snowy":"Snowy","weather.snowy-rainy":"Sleet","weather.sunny":"Sunny","weather.windy":"Windy","weather.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Navigationsflise","card.description":"Navigations- og statuskort i native Tile-stil med semantisk ikon-badge og pil.","editor.title":"Titel","editor.subtitle":"Undertitel","editor.icon":"Ikon","editor.color":"Accentfarve","editor.navigation_path":"Navigationssti","editor.show_chevron":"Vis navigationspil","live.all_healthy":"Alt k\xF8rer normalt","live.all_good":"Alt i orden","live.low_battery_one":"1 lavt batteri","live.low_battery_many":"{count} lave batterier","live.low_short":"{count} lave","live.updates_one":"1 opdatering","live.updates_many":"{count} opdateringer","live.updates_available":"{count} tilg\xE6ngelige","live.unavailable_count":"{count} utilg\xE6ngelige","live.backup_ok":"Sund","live.backup_attention":"Kr\xE6ver opm\xE6rksomhed","weather.clear-night":"Klar nat","weather.cloudy":"Overskyet","weather.exceptional":"Us\xE6dvanligt","weather.fog":"T\xE5ge","weather.hail":"Hagl","weather.lightning":"Lyn","weather.lightning-rainy":"Tordenvejr","weather.partlycloudy":"Delvist skyet","weather.pouring":"Skybrud","weather.rainy":"Regn","weather.snowy":"Sne","weather.snowy-rainy":"Slud","weather.sunny":"Solskin","weather.windy":"Bl\xE6sende","weather.windy-variant":"Bl\xE6sende & skyet"}},vn={neutral:{bg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09)",fg:"var(--secondary-text-color)"},primary:{bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",fg:"var(--primary-color, #03a9f4)"},green:{bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",fg:"var(--success-color, #4caf50)"},yellow:{bg:"rgba(249, 168, 37, 0.18)",fg:"#f9a825",onFg:"#1c1c1c"},amber:{bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.2)",fg:"var(--state-light-active-color, #ffc107)",onFg:"#1c1c1c"},orange:{bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",fg:"var(--warning-color, #ff9800)"},red:{bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",fg:"var(--error-color, #f44336)"},blue:{bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)",fg:"var(--info-color, #03a9f4)"},purple:{bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.18)",fg:"var(--purple-color, #ab47bc)"},teal:{bg:"rgba(38, 166, 154, 0.18)",fg:"#26a69a"}},Ed={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"};function nt(i,e="en",t={}){let r=(fa[e]||fa.en)[i]??fa.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Td(i,e){let t=Number(e?.low_battery_threshold??20),n=e?.show_updates!==!1,r=e?.show_unavailable!==!1,a=vt(e),o=Date.now(),s=kt(i,e),l=new Set(e?.excluded_entities||[]),c=new Set(e?.excluded_devices||[]),d=new Set(e?.excluded_areas||[]),u=new Set(e?.excluded_labels||[]),p=0,h=0,m=0,g=0,f=null,_=null;for(let[w,x]of Object.entries(i?.states||{})){if(l.has(w))continue;let S=i.entities?.[w];if(S&&(S.hidden===!0||S.hidden_by!=null||S.disabled_by!=null))continue;let A=Vt(i,S?.device_id);if(A.some(T=>T.disabled_by!=null||c.has(T.id)))continue;let k=S?.area_id||A.find(T=>T.area_id)?.area_id||null;if(k&&d.has(k)||u.size>0&&[...Array.isArray(S?.labels)?S.labels:[],...A.flatMap(P=>Array.isArray(P.labels)?P.labels:[])].some(P=>u.has(P)))continue;let $=x?.state,E=x?.attributes?.device_class;if(r&&$==="unavailable"&&!St(w,S,x,A,s)){let T=wt(x,a,o);T.isEligible?m+=1:T.expiresAtMs&&(g===0||T.expiresAtMs<g)&&(g=T.expiresAtMs)}if(n&&w.startsWith("update.")&&$==="on"&&(h+=1),w.startsWith("sensor.")&&E==="battery"){let T=Number($);!Number.isNaN(T)&&T<=t&&(p+=1)}else w.startsWith("binary_sensor.")&&E==="battery"&&$==="on"&&(p+=1);w.startsWith("sensor.")&&w.includes("backup")&&(w.includes("last_successful")&&f===null?f=$:w.includes("manager_state")&&_===null&&(_=$))}let b=_==="error";return{lowBatteryCount:p,pendingUpdatesCount:h,unavailableCount:m,soonestUnavailableExpiryMs:g,hasBackupError:b,isHealthyBackup:!!(f&&f!=="unknown"&&f!=="unavailable"&&!b),backupLastState:f}}function Ad(i){if(!i)return;if(O("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){let t=i;window.location.hash!==t&&(window.location.hash=t),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var _a=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this._currentAttentionKey="",this._currentAttentionFingerprint="",this._attentionSourceId=tr(),this._onAttentionSeen=()=>{this.isConnected&&this._config?.live_metric&&this._hass&&this._render(!1)}}static getConfigForm(){return{schema:[{name:"title",required:!0,selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"icon",selector:{icon:{}}},{name:"color",selector:{select:{mode:"dropdown",options:["neutral","primary","green","yellow","amber","orange","red","blue","purple","teal"]}}}]},{name:"navigation_path",selector:{text:{}}},{name:"show_chevron",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return nt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"Devices",subtitle:"View all devices",icon:"mdi:devices",color:"primary",navigation_path:"system_devices",show_chevron:!0}}setConfig(e){this._config={title:"",subtitle:"",icon:"mdi:chevron-right",color:"neutral",navigation_path:"",show_chevron:!0,show_badge:!1,badge_color:"",badge_icon:"",badge_count:0,live_metric:"",low_battery_threshold:20,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._render(!0)}connectedCallback(){window.addEventListener(Ai,this._onAttentionSeen),this._config?.live_metric&&this._hass&&this._render(!0)}disconnectedCallback(){ir(this._attentionSourceId),window.removeEventListener(Ai,this._onAttentionSeen),this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass&&this._render(!1)},t)}set hass(e){if(this._hass=e,!(!this._config?.live_metric||!this.isConnected)){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}_resolvePresentation(){let e=this._config.subtitle||"",t=this._config.icon||"mdi:chevron-right",n=this._config.color||"neutral",r=!!this._config.show_badge,a=this._config.badge_color||"",o=this._config.badge_icon||"",s=Math.max(0,Number(this._config.badge_count||0)),l=this._config.live_metric,c=0,d="",u="";if(l&&this._hass){let h=oe(this._config,this._hass),m=l==="weather"?null:Td(this._hass,this._config);if(m&&(l==="system_summary"||l==="unavailable")&&(c=m.soonestUnavailableExpiryMs||0),l==="system_summary"){let g=[];m.lowBatteryCount>0&&g.push(m.lowBatteryCount===1?nt("live.low_battery_one",h):nt("live.low_battery_many",h,{count:m.lowBatteryCount})),m.pendingUpdatesCount>0&&g.push(m.pendingUpdatesCount===1?nt("live.updates_one",h):nt("live.updates_many",h,{count:m.pendingUpdatesCount})),m.unavailableCount>0&&g.push(nt("live.unavailable_count",h,{count:m.unavailableCount}));let f=m.lowBatteryCount+m.pendingUpdatesCount+m.unavailableCount+(m.hasBackupError?1:0);f>0?(e=g.length>0?g.slice(0,2).join(" \xB7 "):nt("live.backup_attention",h),n=m.lowBatteryCount>0||m.hasBackupError?"red":"orange",r=!0,a=n,s=f,m.lowBatteryCount>0||m.hasBackupError||m.unavailableCount>0?(d="system_attention",u=`bat:${m.lowBatteryCount}|unavail:${m.unavailableCount}|bak:${m.hasBackupError?1:0}`,Ue(d,u,this._attentionSourceId)):Ue("system_attention","",this._attentionSourceId)):(e=nt("live.all_healthy",h),n="green",r=!1,a="",s=0,Ue("system_attention","",this._attentionSourceId))}else if(l==="low_batteries")m.lowBatteryCount>0?(e=nt("live.low_short",h,{count:m.lowBatteryCount}),t="mdi:battery-alert",n="red",r=!0,a="red",s=m.lowBatteryCount):(e=nt("live.all_good",h),t="mdi:battery-check-outline",n="green",r=!1,a="",s=0);else if(l==="pending_updates")m.pendingUpdatesCount>0?(e=nt("live.updates_available",h,{count:m.pendingUpdatesCount}),t="mdi:update",n="blue",r=!0,a="blue",s=m.pendingUpdatesCount):(e=nt("live.all_good",h),t="mdi:update",n="green",r=!1,a="",s=0);else if(l==="unavailable")m.unavailableCount>0?(e=nt("live.unavailable_count",h,{count:m.unavailableCount}),t="mdi:cloud-off-outline",n="orange",r=!0,a="orange",s=m.unavailableCount):(e=nt("live.all_good",h),t="mdi:check-circle-outline",n="green",r=!1,a="",s=0);else if(l==="weather"){let g={home_weather_entity:this._config.home_weather_entity||null,locations:this._config.locations||[],home_alert_min_level:this._config.home_alert_min_level||"yellow",excluded_entities:this._config.excluded_entities||[],excluded_labels:this._config.excluded_labels||[],vehicle_label:this._config.vehicle_label||"vehicle"},_=Wt(this._hass,g).defaultLocation?.entityId||(this._config.weather_entity&&this._hass.states?.[this._config.weather_entity]?this._config.weather_entity:Object.keys(this._hass.states||{}).find(v=>v.startsWith("weather.")))||null,b=_?this._hass.states[_]:null;if(b){let v=String(b.state||""),w=nt(`weather.${v}`,h),x=b.attributes?.temperature,S=b.attributes?.temperature_unit||"\xB0C",A=x!=null&&!Number.isNaN(Number(x))?`${Number(x).toFixed(1)} ${S}`:"";e=[w,A].filter(Boolean).join(" \xB7 "),t=Ed[v]||"mdi:weather-partly-cloudy",n=v==="sunny"?"amber":v==="clear-night"?"purple":"blue";let k=Gi(this._hass,g);if(k.warnings.length>0){let $=k.highestLevel||"yellow";r=!0,a=$==="red"?"red":$==="orange"?"orange":"yellow",o="mdi:exclamation",s=0,d="weather_alerts",u=Vi(k),Ue(d,u,this._attentionSourceId)}else r=!1,a="",o="",s=0,Ue("weather_alerts","",this._attentionSourceId)}}else if(l==="backup")if(m.isHealthyBackup){if(e=nt("live.backup_ok",h),m.backupLastState){let g=new Date(m.backupLastState);if(!Number.isNaN(g.getTime())){let f=String(g.getHours()).padStart(2,"0"),_=String(g.getMinutes()).padStart(2,"0");e=`${e} \xB7 ${f}:${_}`}}t="mdi:cloud-check-outline",n="green",r=!1,a="",s=0}else e=nt("live.backup_attention",h),t="mdi:cloud-alert-outline",n="orange",r=!0,a="red",s=0}let p=!!(d&&u&&!nr(d,u));return this._currentAttentionKey=d,this._currentAttentionFingerprint=u,this._syncUnavailableExpiryTimer(c),{subtitle:e,icon:t,color:n,showBadge:r,badgeColor:a,badgeIcon:o,badgeCount:s,hasUnseenAttention:p}}getCardSize(){return 1}getGridOptions(){return{columns:6,rows:1,min_columns:6,min_rows:1}}_render(e=!1){if(!this.shadowRoot)return;let{subtitle:t,icon:n,color:r,showBadge:a,badgeColor:o,badgeIcon:s,badgeCount:l,hasUnseenAttention:c}=this._resolvePresentation(),d=[this._config.title,t,n,r,a?1:0,o,s,l,c?1:0,this._config.navigation_path,this._config.show_chevron!==!1?1:0].join("|");if(!e&&d===this._lastSignature)return;this._lastSignature=d;let u=vn[r]||vn.neutral,p=!!this._config.navigation_path,h=a||l>0||!!s,m=vn[o]||vn[r]||vn.orange,g=m.onFg||"#ffffff",f=h?s?`<span class="icon-badge icon" style="background: ${m.fg}; color: ${g};"><ha-icon icon="${y(s)}"></ha-icon></span>`:l>0?`<span class="icon-badge count" style="background: ${m.fg}; color: ${g};">${l>99?"99+":l}</span>`:`<span class="icon-badge dot" style="background: ${m.fg};"></span>`:"",_=t?`<div class="tile-subtitle">${y(t)}</div>`:"",b=p&&this._config.show_chevron!==!1?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"";if(this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          height: 100%;
        }
        ha-card {
          height: 100%;
          min-height: 56px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          cursor: ${p?"pointer":"default"};
          transition: background-color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ha-card.clickable:hover,
        ha-card.clickable:focus-visible {
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 94%, var(--primary-text-color) 6%);
          outline: none;
        }
        .icon-circle {
          position: relative;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: ${u.bg};
          color: ${u.fg};
          --mdc-icon-size: 20px;
        }
        .icon-circle.has-attention::after {
          content: "";
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          border: 2px solid ${m.fg};
          pointer-events: none;
          animation: mjNavAttentionPulse 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes mjNavAttentionPulse {
          0%, 100% {
            opacity: 0.15;
            transform: scale(1);
          }
          45% {
            opacity: 0.72;
            transform: scale(1.16);
          }
          75% {
            opacity: 0;
            transform: scale(1.24);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .icon-circle.has-attention::after {
            animation: none;
          }
        }
        .icon-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color));
        }
        .icon-badge.dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }
        .icon-badge.icon {
          width: 17px;
          height: 17px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 13px;
        }
        .icon-badge.count {
          min-width: 17px;
          height: 17px;
          padding: 0 4px;
          box-sizing: border-box;
          border-radius: 999px;
          color: #ffffff;
          font-size: 10px;
          font-weight: 700;
          line-height: 17px;
          text-align: center;
        }
        .tile-body {
          flex: 1 1 auto;
          min-width: 0;
        }
        .tile-title {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.3;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tile-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.3;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 1px;
        }
        .chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
        }
      </style>
      <ha-card
        class="${p?"clickable":""}"
        tabindex="${p?"0":"-1"}"
        role="${p?"button":"region"}"
        aria-label="${y(this._config.title)}"
      >
        <div class="icon-circle ${c?"has-attention":""}">
          <ha-icon icon="${y(n)}"></ha-icon>
          ${f}
        </div>
        <div class="tile-body">
          <div class="tile-title">${y(this._config.title)}</div>
          ${_}
        </div>
        ${b}
      </ha-card>
    `,p){let v=this.shadowRoot.querySelector("ha-card"),w=()=>{this._currentAttentionKey&&this._currentAttentionFingerprint&&ui(this._currentAttentionKey,this._currentAttentionFingerprint),Ad(this._config.navigation_path)};v?.addEventListener("click",w),v?.addEventListener("keydown",x=>{(x.key==="Enter"||x.key===" ")&&(x.preventDefault(),w())})}}};customElements.get("mj-nav-tile-card")||customElements.define("mj-nav-tile-card",_a);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-nav-tile-card")||window.customCards.push({type:"mj-nav-tile-card",name:"MJ Navigation tile",description:"Native tile-style navigation and summary card with semantic icon badge and chevron.",preview:!0});var ba={en:{"card.name":"MJ Navbar card","card.description":"Responsive docked bottom bar and desktop side rail with live attention badges.","editor.base_path":"Dashboard base path","editor.desktop_position":"Desktop position","editor.desktop_min_width":"Desktop breakpoint (px)","editor.mobile_mode":"Mobile style","editor.mobile_show_labels":"Show labels on mobile","editor.show_media_player":"Show floating Now Playing bar","media.pause":"Pause","media.play":"Play","media.turn_off":"Turn off","media.paused_state":"Paused","media.buffering_state":"Loading...","media.next":"Next track","media.volume":"Volume","media.mute":"Toggle mute","media.switch_player":"Switch active player","media.close_volume":"Close volume controls","media.minimize":"Minimize player","media.expand":"Show Now Playing bar","media.group":"Speaker group","media.group_close":"Close speaker group","media.group_leader":"Main","media.group_error":"Could not update speaker group for {name}.","editor.position_left":"Left rail","editor.position_right":"Right rail","editor.position_bottom":"Bottom bar","editor.mode_docked":"Docked full-width","editor.mode_floating":"Floating pill"},da:{"card.name":"MJ Navigationsbar","card.description":"Responsiv bundbar p\xE5 mobil og sidebj\xE6lke p\xE5 desktop med live statusprik.","editor.base_path":"Dashboard basissti","editor.desktop_position":"Desktop-placering","editor.desktop_min_width":"Desktop-skillepunkt (px)","editor.mobile_mode":"Mobil-stil","editor.mobile_show_labels":"Vis tekst p\xE5 mobil","editor.show_media_player":"Vis sv\xE6vende Afspiller nu-bar","media.pause":"Pause","media.play":"Afspil","media.turn_off":"Sluk","media.paused_state":"Sat p\xE5 pause","media.buffering_state":"Indl\xE6ser...","media.next":"N\xE6ste nummer","media.volume":"Lydstyrke","media.mute":"Sl\xE5 lyd til eller fra","media.switch_player":"Skift aktiv afspiller","media.close_volume":"Luk lydstyrkekontrol","media.minimize":"Minim\xE9r afspiller","media.expand":"Vis Afspiller nu-bar","media.group":"H\xF8jttalergruppe","media.group_close":"Luk h\xF8jttalergruppe","media.group_leader":"Hoved","media.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","editor.position_left":"Venstre sidebj\xE6lke","editor.position_right":"H\xF8jre sidebj\xE6lke","editor.position_bottom":"Bundbar","editor.mode_docked":"Fuld bredde i bund","editor.mode_floating":"Sv\xE6vende pille"}};function Ze(i,e="en",t={}){let r=(ba[e]||ba.en)[i]??ba.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function ya(){try{return document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")||null}catch{return null}}function $d(i){try{let e=i?.getRootNode?.(),t=0;for(;e&&t<12;){let n=e.host;if(!n)break;if(n.tagName==="HUI-SECTIONS-VIEW")return n.shadowRoot?.querySelector(".wrapper, .container")||n;e=n.getRootNode?.(),t+=1}}catch{}return null}function Md(){try{window.scrollTo({top:0,behavior:"smooth"});let t=ya()?.shadowRoot?.querySelector("hui-root")?.shadowRoot?.querySelector("#view");t&&typeof t.scrollTo=="function"&&t.scrollTo({top:0,behavior:"smooth"})}catch{}}function xa(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function Cd(i,e){if(!i?.states)return{hasAttention:!1,soonestUnavailableExpiryMs:0};let t=Number(e.low_battery_threshold??20),n=e.show_updates!==!1,r=e.show_unavailable!==!1,a=vt(e),o=Date.now(),s=kt(i,e),l=new Set(e.excluded_entities||[]),c=new Set(e.excluded_devices||[]),d=new Set(e.excluded_areas||[]),u=new Set(e.excluded_labels||[]),p=i.entities||{},h=i.devices||{},m=0;for(let[g,f]of Object.entries(i.states)){if(l.has(g))continue;let _=p[g];if(_&&(_.hidden===!0||_.hidden_by!=null||_.disabled_by!=null))continue;let b=xa(h,_?.device_id);if(b.some(S=>S.disabled_by!=null||c.has(S.id)))continue;let v=_?.area_id||b.find(S=>S.area_id)?.area_id||null;if(v&&d.has(v)||u.size>0&&[...Array.isArray(_?.labels)?_.labels:[],...b.flatMap(A=>Array.isArray(A.labels)?A.labels:[])].some(A=>u.has(A)))continue;let w=f?.state,x=f?.attributes?.device_class;if(n&&g.startsWith("update.")&&w==="on")return{hasAttention:!0,soonestUnavailableExpiryMs:0};if(g.startsWith("sensor.")&&x==="battery"){let S=Number(w);if(!Number.isNaN(S)&&S<=t)return{hasAttention:!0,soonestUnavailableExpiryMs:0}}if(g.startsWith("binary_sensor.")&&x==="battery"&&w==="on")return{hasAttention:!0,soonestUnavailableExpiryMs:0};if(r&&w==="unavailable"&&!St(g,_,f,b,s)){let S=wt(f,a,o);if(S.isEligible)return{hasAttention:!0,soonestUnavailableExpiryMs:0};S.expiresAtMs&&(m===0||S.expiresAtMs<m)&&(m=S.expiresAtMs)}if(g.startsWith("sensor.")&&g.includes("backup")&&g.includes("manager_state")&&w==="error")return{hasAttention:!0,soonestUnavailableExpiryMs:0}}return{hasAttention:!1,soonestUnavailableExpiryMs:m}}var Ld=1,Xo=4,Jo=8,Id=32,Pd=256,Nd=4096,Rd=16384,Dd=524288,sr=new Set;function Od(i,e){if(e)try{(i?.isConnected?i:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}catch{}}function es(i,e){let t=i?.entities||{},n=i?.devices||{},r=i?.states||{},a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),l=new Set(e?.excluded_labels||[]),c=String(e?.vehicle_label||"vehicle").trim().toLowerCase(),d=new Set(e?.vehicle_device_ids||[]),u=new Set((e?.vehicle_device_names||[]).map(m=>String(m).trim().toLowerCase()).filter(Boolean)),p=e?.media_require_area===!0,h=new Set;for(let[m,g]of Object.entries(r)){if(!m.startsWith("device_tracker."))continue;let f=g?.attributes||{};if(!(f.source_type==="gps"||typeof f.latitude=="number"&&typeof f.longitude=="number"))continue;let b=t[m]?.device_id;b&&h.add(b)}return{entities:t,devices:n,excludedEntities:a,excludedDevices:o,excludedAreas:s,excludedLabels:l,vehicleLabel:c,vehicleDeviceIds:d,vehicleDeviceNames:u,gpsDeviceIds:h,requireArea:p}}function ts(i,e){let{entities:t,devices:n,excludedEntities:r,excludedDevices:a,excludedAreas:o,excludedLabels:s,vehicleLabel:l,vehicleDeviceIds:c,vehicleDeviceNames:d,gpsDeviceIds:u,requireArea:p}=e;if(r.has(i))return!0;let h=t[i];if(h&&(h.hidden===!0||h.hidden_by!=null||h.disabled_by!=null))return!0;let m=h?.device_id||"",g=xa(n,m);if(g.some(v=>v.disabled_by!=null)||m&&(a.has(m)||c.has(m)||g.some(v=>a.has(v.id)||c.has(v.id)))||g.length>0&&d.size>0&&g.some(w=>{let x=String(w.name||"").trim().toLowerCase(),S=String(w.name_by_user||"").trim().toLowerCase();return x&&d.has(x)||S&&d.has(S)}))return!0;let f=g.find(v=>v.area_id)?.area_id||"",_=h?.area_id||f;if(_&&o.has(_)||p&&!_||m&&(u.has(m)||g.some(v=>u.has(v.id)))&&!_)return!0;let b=[...Array.isArray(h?.labels)?h.labels:[],...g.flatMap(v=>Array.isArray(v.labels)?v.labels:[])];for(let v of b){if(s.has(v))return!0;let w=String(v||"").trim().toLowerCase();if(l&&(w===l||w.includes("vehicle")))return!0}return!1}function Hd(i,e,t){let n=es(i,e);return Wn(i,t,{isExcluded:r=>ts(r,n),stripMaSuffix:!1})}function Zo(i){if(!i||!(i.mediaDuration>0))return null;let e=i.isPlaying!==!1&&i.mediaPositionUpdatedAt?Math.max(0,(Date.now()-i.mediaPositionUpdatedAt)/1e3):0,t=Math.min(i.mediaDuration,Math.max(0,i.mediaPosition+e));return Math.max(0,Math.min(100,t/i.mediaDuration*100))}function jd(i,e){if(!i?.states||e.show_media_player===!1)return[];let t=es(i,e),n=t.entities,r=t.devices,a=[],o=new Map,s=Date.now();for(let[m,g]of Object.entries(i.states)){if(!m.startsWith("media_player.")||ts(m,t))continue;let f=g?.attributes||{},_=n[m],b=xa(r,_?.device_id),v=_?.area_id||b.find(Se=>Se.area_id)?.area_id||"",w=g?.state;f.device_class==="tv"&&v&&(o.has(v)||o.set(v,[]),o.get(v).push(String(w||"")));let x=f.device_class==="tv",S=w==="playing",A=w==="buffering",k=w==="paused",$=w==="idle",E=x&&w==="on";if(!S&&!A&&!k&&!$&&!E){Dt(m);continue}let T=At(m),P=f.media_title||f.app_name||x&&f.source||"",L=!!String(P||"").trim(),R=P||((k||$)&&T?T.mediaTitle:""),C=x?ft(i,m,R):null,D=C?.name||R,H=f.app_name||"",N=f.media_artist||f.media_series_title||"",F=Number(f.media_duration||0),G=!x&&oi({isTv:x,source:f.source||"",mediaTitle:D,appName:H,mediaArtist:N,mediaDuration:F});G&&(Dt(m),Hn(m,s));let W=k,V=0;if(k||$){let Se=si({entityId:m,stateObject:g,isTv:x,isIdleState:$,isTvPassthrough:G,mediaTitle:D,mediaArtist:N,mediaDuration:F,nowMs:s});if(!Se.isActive)continue;W=!0,V=Se.pausedExpiresAt}let J=_?.platform||"",ae=f.friendly_name||m,U=N||(W&&T?T.mediaArtist:""),j=f.entity_picture_local||f.entity_picture||x&&C?.pictureUrl||""||(W&&T?T.pictureUrl:""),Z=String(j||"").trim(),de=Z&&Z.toLowerCase()!=="none"&&!sr.has(Z)?Z:"",ve=x&&(/\bhdmi\b/i.test(String(D))||/\bhdmi\b/i.test(String(f.source||""))),ye=Number(f.supported_features||0),we=Number(f.media_position||0),xe=f.media_position_updated_at?Date.parse(f.media_position_updated_at):0,z=typeof f.volume_level=="number"?f.volume_level:null,me=z!==null?Math.round(Math.max(0,Math.min(1,z))*100):50,ke=f.is_volume_muted===!0,Te=(ye&Ld)!==0,I=(ye&Rd)!==0,B=(ye&Nd)!==0,te=(ye&Pd)!==0,ge=(ye&Dd)!==0,ee=Array.isArray(f.group_members)?f.group_members.filter(Se=>typeof Se=="string"):[],he=E&&te,K=he?"turn_off":Te?"media_pause":B?"media_stop":"media_play_pause",X=I?"media_play":"media_play_pause",le=he?"mdi:power":!Te&&B?"mdi:stop":"mdi:pause",be=(S?6:A?5:E?2:0)+(x?0:4)+(U?3:0)+(F>0?2:0)+(de?2:0)+(D&&!ve?2:0)-(ve?3:0);a.push({entityId:m,areaId:v,platform:J,isTv:x,isTvOn:E,isTvPassthrough:G,usePowerPrimary:he,appName:H,playerState:w,isPlaying:S,isPaused:W,isIdleState:$,hasOwnMediaTitle:L,pausedExpiresAt:V,isBuffering:A,friendlyName:ae,mediaTitle:D,mediaArtist:U,source:f.source||"",pictureUrl:de,icon:f.icon||C?.icon||(x?"mdi:television-play":"mdi:music-note"),supportsNext:!E&&!ve&&(ye&Id)!==0,supportsVolume:(ye&Xo)!==0,supportsMute:(ye&Jo)!==0,supportsGrouping:ge,groupMembers:ee,volumePercent:me,isMuted:ke,pauseService:K,playService:X,pauseIcon:le,mediaDuration:Number.isFinite(F)&&F>0?F:0,mediaPosition:Number.isFinite(we)&&we>=0?we:0,mediaPositionUpdatedAt:Number.isFinite(xe)?xe:0,score:be})}let l=new Map(a.map(m=>[m.entityId,m])),c=new Set;for(let m of a)if(m.groupMembers.length>1){let g=m.groupMembers[0];if(g&&l.has(g))for(let f of m.groupMembers)f!==g&&c.add(f)}let d=new Map;for(let m of a)m.isTv&&m.areaId&&!c.has(m.entityId)&&(d.has(m.areaId)||d.set(m.areaId,m));let u=new Map;for(let m of a){if(c.has(m.entityId)||m.isTv||!m.areaId||!m.isTvPassthrough)continue;let g=d.get(m.areaId);if(g){c.add(m.entityId),u.has(g.entityId)||u.set(g.entityId,m);continue}let f=o.get(m.areaId);Array.isArray(f)&&f.length>0&&c.add(m.entityId)}On(a,c);for(let m of a)c.has(m.entityId)||jn(m,s);let p=new Map,h=[];for(let m of a){if(c.has(m.entityId))continue;let g=u.get(m.entityId)||null,f=!m.supportsGrouping&&g?.supportsGrouping?g:m,_=g?.supportsVolume?g:m,b=f.groupMembers||[],v=Math.max(1,b.length),w=v>1?`${m.friendlyName} +${v-1}`:m.friendlyName,x=[];if(b.length>1)for(let P of b){let L=i.states?.[P];if(!L)continue;let R=L.attributes||{},C=Number(R.supported_features||0);if(!(C&Xo))continue;let D=typeof R.volume_level=="number"?R.volume_level:null;D!==null&&x.push({entityId:P,volumePercent:Math.round(Math.max(0,Math.min(1,D))*100),isMuted:R.is_volume_muted===!0,supportsMute:(C&Jo)!==0})}let S=x.length>1,A=S?Math.round(x.reduce((P,L)=>P+L.volumePercent,0)/x.length):_.volumePercent,k=S?x.every(P=>P.isMuted):_.isMuted,$=S||_.supportsVolume,E=S?x.some(P=>P.supportsMute):_.supportsMute,T=[];f.supportsGrouping&&f.platform&&(p.has(f.platform)||p.set(f.platform,Hd(i,e,f.platform)),T=p.get(f.platform)||[]),h.push({...m,volumeEntityId:_.entityId,volumeDisplayName:w,groupVolumeTargets:x,supportsVolume:$,supportsMute:E,volumePercent:A,isMuted:k,supportsGrouping:f.supportsGrouping,groupMembers:b,title:m.mediaTitle||w,subtitle:m.mediaTitle?[m.mediaArtist,w].filter(Boolean).join(" \xB7 "):m.source||(v>1?w:""),groupedMembersCount:v,groupLeaderId:b.length>0?b[0]:f.entityId,groupPeers:T,canGroup:f.supportsGrouping&&T.length>1})}return h.sort((m,g)=>g.score-m.score||m.friendlyName.localeCompare(g.friendlyName))}function Fd(i,e,t){let n=String(e||"").replace(/\/+$/,"")||"/",r=String(i.url||"").replace(/\/+$/,"");if(r&&n===r||i.match_root&&t&&n===t.replace(/\/+$/,""))return!0;if(Array.isArray(i.match_prefixes)){for(let a of i.match_prefixes)if(a&&n.includes(a))return!0}return!1}var va="mj_navbar_media_minimized_v1";function Bd(){try{return window.localStorage?.getItem(va)==="1"}catch{return!1}}function qd(i){try{i?window.localStorage?.setItem(va,"1"):window.localStorage?.removeItem(va)}catch{}}function zd(i){if(!i?.states||typeof i.states!="object")return!1;for(let e in i.states)return!0;return!1}var $i={portalEl:null,shadowRoot:null,styleEl:null,exitLayerEl:null,mainLayerEl:null,stylesInstalled:!1,activeHosts:new Set,currentHost:null,lastHass:null,hasRenderedWithHass:!1,resizeObserver:null,themeMutationObserver:null,colorSchemeMediaQuery:null,observedPanel:null,listenersInstalled:!1,lastRenderSignature:"",lastThemeKey:"",panelRect:{left:0,width:window.innerWidth},selectedMediaEntityId:null,mediaMinimized:Bd(),volumeOpen:!1,groupOpen:!1,isDraggingVolume:!1,isSwipingMedia:!1,pendingDeferredRender:!1,activeSwipeCleanup:null,pendingGroupPeers:new Map,lastSwipeDirection:null,lastMediaTransition:null,hadActiveMedia:!1,wasOnMediaRoute:!1,wasMediaPillVisible:!1,wasMediaFabVisible:!1,wasGroupDrawerOpen:!1,lastRenderedPathname:"",lastLayoutClearanceArgs:null,appearAnimUntil:0,appearAnimTimer:null,swipeAnimTimer:null,pausedExpiryTimer:null,pausedExpiryTargetAt:0,unavailableExpiryTimer:null,unavailableExpiryTargetAt:0,unmountHideTimer:null,volumeAutoCloseTimer:null,volumeCommitTimer:null,mediaHoldTimer:null,progressInterval:null,activeProgressMeta:null,setMediaMinimized(i){let e=!!i;this.mediaMinimized!==e&&(this.mediaMinimized=e,qd(e))},spawnExitAnimation(i,e,t=[],n=240){if(!i||!this.exitLayerEl)return;let r=i.cloneNode(!0);r.removeAttribute("id"),r.querySelectorAll("[id]").forEach(s=>s.removeAttribute("id")),Array.isArray(t)&&t.length>0&&r.classList.remove(...t),r.classList.add(e),r.setAttribute("aria-hidden","true"),r.style.pointerEvents="none",this.exitLayerEl.appendChild(r);let a=!1,o=()=>{a||(a=!0,r.remove())};r.addEventListener("animationend",o,{once:!0}),window.setTimeout(o,n+70)},clearExitLayer(i=null){if(this.exitLayerEl){if(i){this.exitLayerEl.querySelectorAll(i).forEach(e=>e.remove());return}this.exitLayerEl.replaceChildren()}},clearMediaTimers(){if(this.appearAnimTimer!==null&&(window.clearTimeout(this.appearAnimTimer),this.appearAnimTimer=null),this.appearAnimUntil=0,this.swipeAnimTimer!==null&&(window.clearTimeout(this.swipeAnimTimer),this.swipeAnimTimer=null),this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0,this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=0,this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),typeof this.activeSwipeCleanup=="function"){let i=this.activeSwipeCleanup;this.activeSwipeCleanup=null,i()}this.isSwipingMedia=!1,this.pendingDeferredRender=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null),this.activeProgressMeta=null},scheduleVolumeAutoClose(){this.volumeAutoCloseTimer!==null&&window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=window.setTimeout(()=>{this.volumeAutoCloseTimer=null,this.volumeOpen&&!this.isDraggingVolume&&(this.volumeOpen=!1,this.render(!0))},6e3)},syncUnavailableExpiryTimer(i){if(!i||i<=0){this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=0;return}if(this.unavailableExpiryTimer!==null&&this.unavailableExpiryTargetAt===i)return;this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=i;let e=Math.min(2147483e3,Math.max(250,i-Date.now()+150));this.unavailableExpiryTimer=window.setTimeout(()=>{this.unavailableExpiryTimer=null,this.unavailableExpiryTargetAt=0,this.render(!0)},e)},syncPausedExpiryTimer(i){let e=Fn(i);if(e===0){this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0;return}if(this.pausedExpiryTimer!==null&&this.pausedExpiryTargetAt===e)return;this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this.pausedExpiryTimer=window.setTimeout(()=>{this.pausedExpiryTimer=null,this.pausedExpiryTargetAt=0,this.render(!0)},t)},syncProgressTicker(i){if(i&&i.isPlaying&&i.mediaDuration>0&&!this.volumeOpen&&!this.mediaMinimized){this.activeProgressMeta={mediaDuration:i.mediaDuration,mediaPosition:i.mediaPosition,mediaPositionUpdatedAt:i.mediaPositionUpdatedAt},this.progressInterval===null&&(this.progressInterval=window.setInterval(()=>{if(!this.activeProgressMeta||!this.shadowRoot)return;let e=this.shadowRoot.getElementById("media-progress-fill");if(!e)return;let t=Zo(this.activeProgressMeta);t!==null&&(e.style.width=`${t.toFixed(1)}%`)},2e3));return}this.activeProgressMeta=null,this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null)},dismissGroupDrawerInPlace(){if(!this.groupOpen)return;this.groupOpen=!1,this.wasGroupDrawerOpen=!1;let i=this.shadowRoot?.getElementById("media-group-drawer");i&&(this.spawnExitAnimation(i,"drawer-pop-out",["drawer-pop-in"],175),i.remove());let e=this.shadowRoot?.getElementById("media-group-btn");e&&!e.querySelector(".btn-mini-badge")&&e.classList.remove("media-btn-active"),this.lastRenderSignature=""},ensurePortal(){if(this.portalEl||(this.portalEl=document.createElement("div"),this.portalEl.id="mj-navbar-portal",this.portalEl.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:5;",this.shadowRoot=this.portalEl.attachShadow({mode:"open"}),this.shadowRoot.innerHTML=`
        <style id="mj-navbar-styles"></style>
        <div id="mj-navbar-exit-layer"></div>
        <div id="mj-navbar-main-layer"></div>
      `,this.styleEl=this.shadowRoot.getElementById("mj-navbar-styles"),this.exitLayerEl=this.shadowRoot.getElementById("mj-navbar-exit-layer"),this.mainLayerEl=this.shadowRoot.getElementById("mj-navbar-main-layer"),this.stylesInstalled=!1,document.body.appendChild(this.portalEl)),!this.listenersInstalled){this.listenersInstalled=!0;let i=()=>{this.measurePanelBounds(),this.render(!1)},e=()=>{window.requestAnimationFrame(()=>{this.lastThemeKey="",this.currentHost&&(this.syncThemeVars(this.currentHost),this.render(!1))})},t=a=>{a.key==="Escape"&&(this.groupOpen?(this.groupOpen=!1,this.render(!0)):this.volumeOpen&&(this.volumeOpen=!1,this.isDraggingVolume=!1,this.render(!0)))},n=a=>{if(!this.groupOpen||this.isDraggingVolume)return;let o=typeof a.composedPath=="function"?a.composedPath():[],s=this.shadowRoot?.getElementById("media-group-drawer"),l=this.shadowRoot?.getElementById("media-pill");s&&o.includes(s)||l&&o.includes(l)||this.dismissGroupDrawerInPlace()},r=()=>{!document.hidden&&this.currentHost&&this.render(!1)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("resize",i),window.addEventListener("keydown",t),window.addEventListener("focus",r),document.addEventListener("visibilitychange",r),window.addEventListener("pointerdown",n,{capture:!0,passive:!0}),typeof window.matchMedia=="function"&&(this.colorSchemeMediaQuery=window.matchMedia("(prefers-color-scheme: dark)"),this.colorSchemeMediaQuery?.addEventListener?.("change",e)),this._onThemeEnvironmentChange=e}!this.themeMutationObserver&&typeof MutationObserver=="function"&&document.documentElement&&(this.themeMutationObserver=new MutationObserver(this._onThemeEnvironmentChange||(()=>{})),this.themeMutationObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]})),this.observePanel()},observePanel(){let i=ya();i&&i!==this.observedPanel&&(this.resizeObserver&&this.resizeObserver.disconnect(),this.observedPanel=i,typeof ResizeObserver=="function"&&(this.resizeObserver=new ResizeObserver(()=>{this.measurePanelBounds(),this.render(!1)}),this.resizeObserver.observe(i))),this.measurePanelBounds()},measurePanelBounds(){let i=ya();if(i){let e=i.getBoundingClientRect();if(e.width>0){this.panelRect={left:Math.max(0,Math.round(e.left)),width:Math.round(e.width)};return}}this.panelRect={left:0,width:window.innerWidth}},registerHost(i){this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),i?._hass&&(this.lastHass=i._hass),this.activeHosts.add(i),this.currentHost=i,this.ensurePortal(),this.syncThemeVars(i),this.render(!1)},unregisterHost(i){if(this.activeHosts.delete(i),this.currentHost===i){let e=Array.from(this.activeHosts);this.currentHost=e[e.length-1]||null}this.activeHosts.size===0&&this.portalEl?(this.unmountHideTimer!==null&&window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=window.setTimeout(()=>{this.unmountHideTimer=null,this.activeHosts.size===0&&this.portalEl&&(this.portalEl.style.display="none",this.lastRenderSignature="",this.lastHass=null,this.hasRenderedWithHass=!1,this.volumeOpen=!1,this.groupOpen=!1,this.isDraggingVolume=!1,this.hadActiveMedia=!1,this.wasOnMediaRoute=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers(),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null,this.observedPanel=null),this.themeMutationObserver&&(this.themeMutationObserver.disconnect(),this.themeMutationObserver=null))},140)):this.render(!1)},syncThemeVars(i){if(this.portalEl)try{let e=i?window.getComputedStyle(i):null,t=document.querySelector("home-assistant"),n=t?window.getComputedStyle(t):null,r=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let a of on){let o=e?.getPropertyValue(a)?.trim()||n?.getPropertyValue(a)?.trim()||r?.getPropertyValue(a)?.trim()||"";o?this.portalEl.style.setProperty(a,o):this.portalEl.style.removeProperty(a)}}catch{}},render(i=!1){if(!this.portalEl||!this.shadowRoot||!this.currentHost)return;if((this.isDraggingVolume||this.isSwipingMedia)&&!i){this.pendingDeferredRender=!0;return}if(i&&typeof this.activeSwipeCleanup=="function"){let z=this.activeSwipeCleanup;this.activeSwipeCleanup=null,z(),this.isSwipingMedia=!1}if(i&&typeof this.activeVolumeCleanup=="function"){let z=this.activeVolumeCleanup;this.activeVolumeCleanup=null,z(),this.isDraggingVolume=!1}else i&&(this.isDraggingVolume=!1);this.pendingDeferredRender=!1;let e=this.currentHost,t=e._config||{},n=e._hass||this.lastHass||null;n&&(this.lastHass=n);let r=Array.isArray(t.routes)?t.routes:[],a=String(t.base_path||"").replace(/\/+$/,""),o=window.location.pathname||"/";if(!i&&this.appearAnimUntil>Date.now()&&o===this.lastRenderedPathname){if(this.lastLayoutClearanceArgs)for(let z of this.activeHosts)z._applyLayoutClearance(...this.lastLayoutClearanceArgs);this.pendingDeferredRender=!0;return}if(!(!a||o===a||o.startsWith(`${a}/`))||r.length===0){this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers();return}this.portalEl.style.display="block";let l=Number(t.desktop_min_width??1024),c=window.innerWidth>=l,d=t.desktop_position||"left",u=t.mobile_mode||"docked",p=c?t.desktop_show_labels!==!1:t.mobile_show_labels!==!1,h=oe(t,n),m=!!window.matchMedia?.("(prefers-color-scheme: dark)")?.matches,g=`${n?.themes?.theme||""}|${n?.themes?.darkMode?1:0}|${m?1:0}`;g!==this.lastThemeKey&&(this.lastThemeKey=g,this.syncThemeVars(e));let f=0,_=r.map((z,me)=>{let ke=Fd(z,o,a),Te=!!z.badge_show;if(z.badge_kind==="system_attention"){let I=Cd(n,z);Te=I.hasAttention,I.soonestUnavailableExpiryMs>0&&(f===0||I.soonestUnavailableExpiryMs<f)&&(f=I.soonestUnavailableExpiryMs)}return{index:me,url:z.url||"",label:z.label||"",icon:ke&&z.icon_selected?z.icon_selected:z.icon||"mdi:circle",selected:ke,hasBadge:Te,badgeColor:z.badge_color||"var(--warning-color, #ff9800)"}});this.syncUnavailableExpiryTimer(f);let b=o.replace(/\/+$/,"").endsWith("/media"),v=zd(n);v&&(this.hasRenderedWithHass=!0);let w=jd(n,t),x=w.length>0,S=b?[]:w,A=0;if(this.selectedMediaEntityId&&S.length>0){let z=S.findIndex(me=>me.entityId===this.selectedMediaEntityId);z>=0?A=z:this.selectedMediaEntityId=null}let k=S[A]||null;if(v&&t.show_media_player!==!1&&!x&&this.setMediaMinimized(!1),!k)this.volumeOpen=!1,this.groupOpen=!1,this.pendingGroupPeers.clear();else if(k.supportsVolume||(this.volumeOpen=!1),k.canGroup||(this.groupOpen=!1),this.pendingGroupPeers.size>0){let z=Date.now(),me=new Set(k.groupMembers.length>0?k.groupMembers:[k.groupLeaderId||k.entityId]);for(let[ke,Te]of Array.from(this.pendingGroupPeers.entries()))(me.has(ke)===Te.targetInGroup||z-Te.startedAt>8e3)&&this.pendingGroupPeers.delete(ke)}let $=k?Zo(k):null,E=$!==null?Math.round($):-1,T=this.groupOpen&&k?.groupPeers?k.groupPeers.map(z=>`${z.entityId}:${z.volumePercent}:${z.isMuted?1:0}`).join(","):"",P=this.volumeOpen&&k?.groupVolumeTargets?.length>1?k.groupVolumeTargets.map(z=>`${z.entityId}:${z.volumePercent}:${z.isMuted?1:0}`).join(","):"",L=Array.from(this.pendingGroupPeers.keys()).sort().join(","),R=k?[k.entityId,k.playerState,k.title,k.subtitle,k.pictureUrl,k.volumePercent,k.isMuted?1:0,k.supportsNext?1:0,k.supportsVolume?1:0,k.canGroup?1:0,k.groupMembers.join(","),A,S.length,this.mediaMinimized?1:0,this.volumeOpen?1:0,this.groupOpen?1:0,T,P,L].join("|"):"",C=[h,g,o,c?"D":"M",d,u,p?1:0,this.panelRect.left,this.panelRect.width,R,_.map(z=>`${z.url}:${z.selected?1:0}:${z.hasBadge?1:0}:${z.label}`).join("|")].join("#"),D=!!k&&!this.mediaMinimized;this.lastLayoutClearanceArgs=[c,d,u,D];for(let z of this.activeHosts)z._applyLayoutClearance(c,d,u,D);if(!i&&C===this.lastRenderSignature){this.hadActiveMedia=x,this.wasOnMediaRoute=b,this.syncPausedExpiryTimer(w),this.syncProgressTicker(k);return}this.lastRenderSignature=C,this.lastRenderedPathname=o;let H=c?d==="bottom"?"desktop-bottom":d==="right"?"desktop-rail rail-right":"desktop-rail rail-left":u==="floating"?"mobile-floating":"mobile-docked",N="";c&&d==="left"?N=`left: ${this.panelRect.left+12}px;`:c&&d==="right"?N="right: 12px;":c&&d==="bottom"?N=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%);`:!c&&u==="docked"?N=`left: ${this.panelRect.left}px; width: ${this.panelRect.width}px;`:!c&&u==="floating"&&(N=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%); max-width: ${Math.max(260,this.panelRect.width-24)}px;`);let F="",G="",W="";if(k)if(c){let z=d==="bottom"?Math.min(520,Math.max(440,Math.round(this.panelRect.width*.42))):Math.min(520,Math.max(420,Math.min(Math.round(this.panelRect.width*.44),this.panelRect.width-124)));d==="right"?(F=`left: ${this.panelRect.left+20}px; bottom: 20px; width: ${z}px;`,G=`left: ${this.panelRect.left+20}px; bottom: 106px; width: ${z}px;`,W=`left: ${this.panelRect.left+20}px; bottom: 20px;`):(F=`right: 20px; bottom: 20px; width: ${z}px;`,G=`right: 20px; bottom: 106px; width: ${z}px;`,W="right: 20px; bottom: 20px;")}else if(this.panelRect.width>=600){let z=Math.min(480,Math.max(360,this.panelRect.width-32));F=`right: 16px; width: ${z}px;`,G=`right: 16px; width: ${z}px;`,W="right: 16px;"}else{let z=Math.max(240,this.panelRect.width-24);F=`left: ${this.panelRect.left+12}px; width: ${z}px;`,G=`left: ${this.panelRect.left+12}px; width: ${z}px;`,W="right: 14px;"}let V=this.hadActiveMedia,J=this.wasOnMediaRoute,ae=this.wasMediaPillVisible,U=this.wasMediaFabVisible,j=this.wasGroupDrawerOpen,Z=!k&&(V&&!x||!J&&b),de=ae&&Z,ve=U&&Z,ye=!V&&x||J&&!b&&x,we=!!(k&&!this.mediaMinimized&&this.groupOpen&&k.canGroup);if(k)this.clearExitLayer(".pill-exit-out, .fab-exit-out"),ye&&(this.appearAnimUntil=Date.now()+350,this.appearAnimTimer!==null&&window.clearTimeout(this.appearAnimTimer),this.appearAnimTimer=window.setTimeout(()=>{this.appearAnimTimer=null,this.appearAnimUntil=0,this.pendingDeferredRender&&!this.isDraggingVolume&&!this.isSwipingMedia&&(this.pendingDeferredRender=!1,this.render(!1))},360));else{if(this.appearAnimUntil=0,this.appearAnimTimer!==null&&(window.clearTimeout(this.appearAnimTimer),this.appearAnimTimer=null),de){let z=this.shadowRoot.getElementById("media-pill");z&&this.spawnExitAnimation(z,"pill-exit-out",["slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"],240)}if(ve){let z=this.shadowRoot.getElementById("media-fab");z&&this.spawnExitAnimation(z,"fab-exit-out",["fab-pop-in"],220)}}if(j&&!we){let z=this.shadowRoot.getElementById("media-group-drawer");z&&this.spawnExitAnimation(z,"drawer-pop-out",["drawer-pop-in"],175)}let xe="";if(k){let z=k.isMuted?"mdi:volume-off":k.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",me=c?"media-desktop":u==="floating"?"media-mobile-floating":"media-mobile-docked";if(this.mediaMinimized){let ke=this.lastMediaTransition==="minimize"||ye?"fab-pop-in":"";this.lastMediaTransition=null,xe=`
          <button
            type="button"
            class="media-fab ${me} ${ke}"
            style="${W}"
            id="media-fab"
            aria-label="${y(Ze("media.expand",h))}"
            title="${y(k.title)}"
          >
            <ha-icon icon="mdi:speaker-play"></ha-icon>
            ${S.length>1?`<span class="media-fab-badge">${S.length}</span>`:'<span class="media-fab-dot"></span>'}
          </button>
        `}else{let ke=new Set(k.groupMembers.length>0?k.groupMembers:[k.entityId]),Te=!j&&this.groupOpen?"drawer-pop-in":"",I=this.groupOpen&&k.canGroup?`
              <div
                class="media-group-drawer ${me} ${Te}"
                style="${G}"
                id="media-group-drawer"
              >
                <div class="group-drawer-header">
                  <div class="group-drawer-title">
                    <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                    <span>${y(Ze("media.group",h))}</span>
                    <span class="group-count-pill">${ke.size}/${k.groupPeers.length}</span>
                  </div>
                  <button
                    type="button"
                    class="media-btn media-btn-sm"
                    id="media-group-close-btn"
                    aria-label="${y(Ze("media.group_close",h))}"
                  >
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
                <div class="group-peer-list">
                  ${k.groupPeers.map(B=>{let te=B.entityId===k.groupLeaderId,ge=te||ke.has(B.entityId),ee=this.pendingGroupPeers.has(B.entityId);return`
                        <div class="group-peer-row ${ge?"is-member":""} ${ee?"is-pending":""}">
                          <button
                            type="button"
                            class="group-peer-toggle"
                            data-peer-id="${y(B.entityId)}"
                            data-peer-name="${y(B.friendlyName)}"
                            data-member="${ge?"1":"0"}"
                            data-leader="${te?"1":"0"}"
                            ${te||ee?"disabled":""}
                          >
                            <span class="group-check ${ge&&!ee?"checked":""}">
                              ${ee?'<span class="mj-spin-sm"></span>':`<ha-icon icon="${ge?"mdi:check":"mdi:plus"}"></ha-icon>`}
                            </span>
                            <span class="group-peer-name">${y(B.friendlyName)}</span>
                            ${te?`<span class="group-leader-tag">${y(Ze("media.group_leader",h))}</span>`:""}
                          </button>
                          ${ge&&B.supportsVolume?`
                                <div class="group-peer-vol">
                                  <div
                                    class="mj-slider-track group-vol-slider"
                                    role="slider"
                                    tabindex="0"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    aria-valuenow="${B.volumePercent}"
                                    aria-label="${y(B.friendlyName)}"
                                    data-peer-vol-id="${y(B.entityId)}"
                                    data-value="${B.volumePercent}"
                                    style="--slider-pct:${B.volumePercent}%;--slider-ratio:${(B.volumePercent/100).toFixed(4)};"
                                  >
                                    <div class="mj-slider-rail">
                                      <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                                    </div>
                                  </div>
                                  <span class="group-vol-pct">${B.volumePercent}%</span>
                                </div>
                              `:""}
                        </div>
                      `}).join("")}
                </div>
              </div>
            `:"";if(this.volumeOpen)xe=`
            ${I}
            <div
              class="media-pill media-volume-open ${me}"
              style="${F} --vol-pct:${k.volumePercent}%;"
              id="media-pill"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${k.volumePercent}"
              aria-label="${y(Ze("media.volume",h))}"
              data-value="${k.volumePercent}"
            >
              <div class="volume-wash-fill" id="media-volume-wash" aria-hidden="true"></div>
              <div class="volume-hairline" aria-hidden="true">
                <div class="volume-hairline-fill" id="media-volume-hairline"></div>
              </div>
              ${k.supportsMute?`
                    <button
                      type="button"
                      class="media-btn volume-pill-control ${k.isMuted?"media-btn-muted":""}"
                      id="media-mute-btn"
                      aria-label="${y(Ze("media.mute",h))}"
                    >
                      <ha-icon icon="${z}"></ha-icon>
                    </button>
                  `:`
                    <span class="media-icon media-icon-compact volume-pill-control">
                      <ha-icon icon="${z}"></ha-icon>
                    </span>
                  `}
              <div class="volume-wash-meta">
                <span class="volume-device">${y(k.volumeDisplayName||k.friendlyName)}</span>
                <span class="volume-pct-pill" id="media-volume-value">${k.volumePercent}%</span>
              </div>
              <button
                type="button"
                class="media-btn volume-pill-control"
                id="media-volume-close-btn"
                aria-label="${y(Ze("media.close_volume",h))}"
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          `;else{let B=k.isBuffering?[Ze("media.buffering_state",h),k.friendlyName].filter(Boolean).join(" \xB7 "):k.isPaused?[Ze("media.paused_state",h),k.subtitle||k.friendlyName].filter(Boolean).join(" \xB7 "):k.subtitle,te=k.usePowerPrimary?Ze("media.turn_off",h):k.isPaused?Ze("media.play",h):Ze("media.pause",h),ge=k.isBuffering?'<span class="mj-spin"></span>':`<ha-icon icon="${y(k.isPaused?"mdi:play":k.pauseIcon)}"></ha-icon>`,ee=this.lastSwipeDirection==="left"?"slide-in-right":this.lastSwipeDirection==="right"?"slide-in-left":this.lastMediaTransition==="expand"?"pill-expand-in":ye?"pill-appear-in":"";this.lastSwipeDirection=null,this.lastMediaTransition=null;let he=S.length>1?S[(A-1+S.length)%S.length]:null,K=S.length>1?S[(A+1)%S.length]:null,X=`
            <div class="media-swipe-hint ${me}" style="${F}" id="media-swipe-hint" aria-hidden="true">
              <div class="swipe-hint-side swipe-hint-left" id="swipe-hint-left">
                ${he?`<ha-icon icon="mdi:chevron-left"></ha-icon><ha-icon icon="${y(he.icon)}"></ha-icon><span>${y(he.friendlyName)}</span>`:""}
              </div>
              <div class="swipe-hint-down" id="swipe-hint-down">
                <ha-icon icon="mdi:chevron-down"></ha-icon>
                <span>${y(Ze("media.minimize",h))}</span>
              </div>
              <div class="swipe-hint-side swipe-hint-right" id="swipe-hint-right">
                ${K?`<span>${y(K.friendlyName)}</span><ha-icon icon="${y(K.icon)}"></ha-icon><ha-icon icon="mdi:chevron-right"></ha-icon>`:""}
              </div>
            </div>
          `;xe=`
            ${I}
            ${X}
            <div
              class="media-pill ${me} ${k.isPaused?"media-paused":""} ${ee}"
              style="${F}"
              id="media-pill"
              role="button"
              tabindex="0"
              aria-label="${y(k.title)}"
            >
              <span class="media-art-slot" id="media-art-slot">
                ${k.pictureUrl?`<img class="media-art" id="media-art-img" src="${y(k.pictureUrl)}" alt="" />`:`<span class="media-icon"><ha-icon icon="${y(k.icon)}"></ha-icon></span>`}
              </span>
              <div class="media-meta">
                <div class="media-title-row">
                  <span class="media-title">${y(k.title)}</span>
                  ${S.length>1?`<span class="media-switcher" aria-hidden="true">${A+1}/${S.length}</span>`:""}
                </div>
                ${B?`<span class="media-subtitle">${y(B)}</span>`:""}
              </div>
              <div class="media-controls">
                ${k.canGroup?`
                      <button
                        type="button"
                        class="media-btn ${this.groupOpen||k.groupedMembersCount>1?"media-btn-active":""}"
                        id="media-group-btn"
                        aria-label="${y(Ze("media.group",h))}"
                      >
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${k.groupedMembersCount>1?`<span class="btn-mini-badge">${k.groupedMembersCount}</span>`:""}
                      </button>
                    `:""}
                ${k.supportsVolume?`
                      <button
                        type="button"
                        class="media-btn ${k.isMuted?"media-btn-muted":""}"
                        id="media-volume-btn"
                        aria-label="${y(Ze("media.volume",h))}"
                      >
                        <ha-icon icon="${z}"></ha-icon>
                      </button>
                    `:""}
                <button
                  type="button"
                  class="media-btn media-btn-primary"
                  id="media-pause-btn"
                  aria-label="${y(te)}"
                >
                  ${ge}
                </button>
                ${k.supportsNext?`
                      <button
                        type="button"
                        class="media-btn"
                        id="media-next-btn"
                        aria-label="${y(Ze("media.next",h))}"
                      >
                        <ha-icon icon="mdi:skip-next"></ha-icon>
                      </button>
                    `:""}
              </div>
              ${k.isBuffering?'<div class="media-progress"><div class="media-progress-indeterminate"></div></div>':$!==null?`
                      <div class="media-progress">
                        <div class="media-progress-fill" id="media-progress-fill" style="width:${$.toFixed(1)}%;"></div>
                      </div>
                    `:""}
            </div>
          `}}}if(!this.stylesInstalled&&this.styleEl&&(this.styleEl.textContent=`
        :host {
          all: initial;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        .media-pill {
          position: fixed;
          pointer-events: auto;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 12px;
          height: 76px;
          padding: 12px 16px;
          border-radius: 22px;
          overflow: hidden;
          z-index: 6;
          background:
            linear-gradient(135deg, rgba(76, 175, 80, 0.14) 0%, rgba(76, 175, 80, 0.03) 52%, transparent 100%),
            color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 93%, transparent);
          -webkit-backdrop-filter: blur(20px);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(76, 175, 80, 0.28);
          box-shadow: 0 8px 28px rgba(0, 0, 0, 0.34);
          cursor: pointer;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
          will-change: transform, opacity;
          transition: transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 180ms ease, border-color 140ms ease, left 180ms ease, width 180ms ease;
        }
        .media-pill.swipe-ready {
          border-color: rgba(76, 175, 80, 0.78);
          box-shadow: 0 10px 30px rgba(76, 175, 80, 0.24);
        }
        .media-swipe-hint {
          position: fixed;
          box-sizing: border-box;
          height: 76px;
          padding: 0 16px;
          border-radius: 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          pointer-events: none;
          z-index: 4;
          opacity: 0;
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 72%, transparent);
          border: 1px dashed rgba(127, 127, 127, 0.34);
          color: var(--secondary-text-color);
          font-size: 13px;
          font-weight: 600;
          --mdc-icon-size: 18px;
          transition: opacity 140ms ease, background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .media-swipe-hint.media-mobile-docked {
          bottom: max(96px, calc(86px + env(safe-area-inset-bottom, 0px)));
        }
        .media-swipe-hint.media-mobile-floating {
          bottom: max(102px, calc(92px + env(safe-area-inset-bottom, 0px)));
        }
        .media-swipe-hint.is-active {
          opacity: 1;
        }
        .media-swipe-hint.swipe-ready {
          background: rgba(76, 175, 80, 0.18);
          border: 1px solid rgba(76, 175, 80, 0.62);
          color: #4caf50;
        }
        .swipe-hint-side,
        .swipe-hint-down {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          opacity: 0;
          max-width: 65%;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: opacity 120ms ease, transform 140ms ease;
        }
        .swipe-hint-side span,
        .swipe-hint-down span {
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .swipe-hint-down {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
        }
        .media-swipe-hint.dir-right .swipe-hint-left,
        .media-swipe-hint.dir-left .swipe-hint-right,
        .media-swipe-hint.dir-down .swipe-hint-down {
          opacity: 1;
        }
        .media-swipe-hint.swipe-ready.dir-right .swipe-hint-left,
        .media-swipe-hint.swipe-ready.dir-left .swipe-hint-right {
          transform: scale(1.04);
        }
        .media-swipe-hint.swipe-ready.dir-down .swipe-hint-down {
          transform: translateX(-50%) scale(1.05);
        }
        .media-pill.media-volume-open {
          cursor: ew-resize;
          gap: 12px;
          touch-action: none;
        }
        .media-pill.media-volume-open.is-dragging-volume {
          border-color: rgba(76, 175, 80, 0.72);
        }
        .volume-wash-fill {
          position: absolute;
          top: 0;
          left: 0;
          bottom: 0;
          width: var(--vol-pct, 0%);
          background: linear-gradient(90deg, rgba(76, 175, 80, 0.16) 0%, rgba(76, 175, 80, 0.3) 100%);
          border-right: 2px solid rgba(76, 175, 80, 0.65);
          pointer-events: none;
          z-index: 0;
          transition: width 80ms linear;
        }
        .media-pill.is-dragging-volume .volume-wash-fill {
          transition: none;
        }
        .volume-hairline {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 3px;
          background: rgba(76, 175, 80, 0.14);
          pointer-events: none;
          z-index: 1;
        }
        .volume-hairline-fill {
          height: 100%;
          width: var(--vol-pct, 0%);
          background: var(--green-color, #4caf50);
          border-radius: 0 2px 2px 0;
          transition: width 80ms linear;
        }
        .media-pill.is-dragging-volume .volume-hairline-fill {
          transition: none;
        }
        .volume-pill-control {
          position: relative;
          z-index: 2;
          touch-action: none;
        }
        .volume-wash-meta {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex: 1;
          min-width: 0;
          pointer-events: none;
        }
        .volume-pct-pill {
          font-size: 13px;
          font-weight: 700;
          line-height: 1;
          padding: 5px 10px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.22);
          color: var(--green-color, #4caf50);
          font-variant-numeric: tabular-nums;
          flex-shrink: 0;
          transition: transform 110ms ease, background-color 110ms ease;
        }
        .media-pill.is-dragging-volume .volume-pct-pill {
          transform: scale(1.08);
          background: rgba(76, 175, 80, 0.32);
        }
        .media-pill.media-paused {
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 94%, transparent);
          border-color: var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.28)));
        }
        .media-pill.media-paused .media-art,
        .media-pill.media-paused .media-icon {
          opacity: 0.78;
        }
        .mj-spin {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.28);
          border-top-color: var(--success-color, var(--green-color, #4caf50));
          box-sizing: border-box;
          animation: mjSpin 750ms linear infinite;
        }
        .mj-spin-sm {
          width: 13px;
          height: 13px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.28);
          border-top-color: var(--success-color, var(--green-color, #4caf50));
          box-sizing: border-box;
          animation: mjSpin 720ms linear infinite;
        }
        @keyframes mjSpin {
          to { transform: rotate(360deg); }
        }
        .media-pill.slide-in-right {
          animation: mjSlideInRight 240ms cubic-bezier(0.18, 0.9, 0.25, 1);
        }
        .media-pill.slide-in-left {
          animation: mjSlideInLeft 240ms cubic-bezier(0.18, 0.9, 0.25, 1);
        }
        .media-pill.pill-expand-in {
          animation: mjPillExpandIn 250ms cubic-bezier(0.18, 0.9, 0.25, 1);
        }
        .media-pill.pill-appear-in {
          animation: mjPillAppearIn 340ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .media-pill.pill-exit-out {
          pointer-events: none;
          animation: mjPillExitOut 240ms cubic-bezier(0.4, 0, 0.6, 1) forwards;
        }
        .media-group-drawer.drawer-pop-in {
          transform-origin: bottom center;
          animation: mjDrawerPopIn 230ms cubic-bezier(0.2, 0.95, 0.3, 1.04);
        }
        .media-group-drawer.drawer-pop-out {
          transform-origin: bottom center;
          pointer-events: none;
          animation: mjDrawerPopOut 175ms cubic-bezier(0.4, 0, 0.8, 0.6) forwards;
        }
        @keyframes mjSlideInRight {
          from { opacity: 0; transform: translate3d(84px, 0, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        @keyframes mjSlideInLeft {
          from { opacity: 0; transform: translate3d(-84px, 0, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        @keyframes mjPillExpandIn {
          from { opacity: 0; transform: translate3d(28px, 22px, 0) scale(0.84); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes mjPillAppearIn {
          from { opacity: 0; transform: translate3d(0, 30px, 0) scale(0.94); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes mjPillExitOut {
          from { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          to { opacity: 0; transform: translate3d(0, 22px, 0) scale(0.95); }
        }
        @keyframes mjDrawerPopIn {
          from { opacity: 0; transform: translate3d(0, 16px, 0) scale(0.94); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes mjDrawerPopOut {
          from { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          to { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.94); }
        }
        .media-fab.fab-pop-in {
          animation: mjFabPopIn 280ms cubic-bezier(0.18, 0.95, 0.3, 1.15);
        }
        .media-fab.fab-exit-out {
          pointer-events: none;
          animation: mjFabExitOut 220ms cubic-bezier(0.4, 0, 0.7, 0.2) forwards;
        }
        @keyframes mjFabPopIn {
          from { opacity: 0; transform: scale(0.45) translateY(-10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes mjFabExitOut {
          from { opacity: 1; transform: scale(1) translateY(0); }
          to { opacity: 0; transform: scale(0.45) translateY(12px); }
        }
        .group-peer-row.is-pending {
          border-color: rgba(76, 175, 80, 0.42);
        }
        .mj-slider-track {
          position: relative;
          flex: none;
          width: 100%;
          height: 34px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .volume-track-wrap .mj-slider-track {
          touch-action: none;
        }
        .mj-slider-track.group-vol-slider {
          flex: 1;
          width: auto;
          height: 36px;
        }
        .mj-slider-rail {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: rgba(76, 175, 80, 0.2);
          overflow: hidden;
          pointer-events: none;
        }
        .mj-slider-fill {
          position: relative;
          height: 100%;
          width: calc(18px + (100% - 18px) * var(--slider-ratio, 0));
          background: var(--green-color, #4caf50);
          border-radius: 0 8px 8px 0;
        }
        .mj-slider-thumb {
          position: absolute;
          top: 50%;
          right: 7px;
          width: 4px;
          height: 50%;
          max-height: 18px;
          border-radius: 999px;
          transform: translateY(-50%);
          background: #ffffff;
          pointer-events: none;
          transition: height 110ms ease, transform 110ms ease;
        }
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }
        .media-progress-indeterminate {
          height: 100%;
          width: 38%;
          background: #4caf50;
          border-radius: 2px;
          animation: mjIndeterminate 1.2s ease-in-out infinite;
        }
        @keyframes mjIndeterminate {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(360%); }
        }
        .media-pill.media-mobile-docked {
          bottom: max(96px, calc(86px + env(safe-area-inset-bottom, 0px)));
        }
        .media-pill.media-mobile-floating {
          bottom: max(102px, calc(92px + env(safe-area-inset-bottom, 0px)));
        }
        .media-art-slot {
          display: inline-flex;
          flex-shrink: 0;
        }
        .media-art {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          object-fit: cover;
          display: block;
          background: rgba(76, 175, 80, 0.14);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.24);
        }
        .media-icon {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(76, 175, 80, 0.18);
          color: #4caf50;
          --mdc-icon-size: 26px;
        }
        .media-icon-compact {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          --mdc-icon-size: 19px;
        }
        .media-meta {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
          gap: 2px;
        }
        .media-title-row {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .media-title {
          font-size: 15px;
          font-weight: 600;
          line-height: 1.24;
          color: var(--primary-text-color, #ffffff);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .media-switcher {
          border: 1px solid rgba(76, 175, 80, 0.34);
          background: rgba(76, 175, 80, 0.16);
          color: var(--success-color, var(--green-color, #4caf50));
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          line-height: 1;
          padding: 4px 8px;
          border-radius: 999px;
          flex-shrink: 0;
          pointer-events: none;
        }
        .media-subtitle {
          font-size: 13px;
          line-height: 1.22;
          color: var(--secondary-text-color, #9e9e9e);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .media-controls {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .media-btn {
          position: relative;
          appearance: none;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(127, 127, 127, 0.16);
          color: var(--primary-text-color, #ffffff);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 21px;
          flex-shrink: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease;
        }
        .media-btn-sm {
          width: 34px;
          height: 34px;
          --mdc-icon-size: 18px;
        }
        .media-btn-primary {
          width: 44px;
          height: 44px;
          background: rgba(76, 175, 80, 0.22);
          color: var(--success-color, var(--green-color, #4caf50));
          --mdc-icon-size: 24px;
        }
        .media-btn-active {
          background: rgba(76, 175, 80, 0.24);
          color: var(--success-color, var(--green-color, #4caf50));
        }
        .media-btn-muted {
          background: rgba(244, 67, 54, 0.2);
          color: var(--error-color, #ef5350);
        }
        .btn-mini-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          min-width: 15px;
          height: 15px;
          padding: 0 3px;
          box-sizing: border-box;
          border-radius: 999px;
          background: #4caf50;
          color: #0b1f0d;
          font-size: 9.5px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .media-btn:hover {
          background: rgba(127, 127, 127, 0.26);
        }
        .media-btn-primary:hover,
        .media-btn-active:hover {
          background: rgba(76, 175, 80, 0.34);
        }
        .media-btn:active,
        .media-fab:active {
          transform: scale(0.92);
        }
        .media-fab {
          position: fixed;
          pointer-events: auto;
          appearance: none;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: 1px solid rgba(76, 175, 80, 0.38);
          background:
            radial-gradient(circle at 30% 30%, rgba(76, 175, 80, 0.26), rgba(76, 175, 80, 0.08) 70%),
            color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 94%, transparent);
          -webkit-backdrop-filter: blur(18px);
          backdrop-filter: blur(18px);
          color: var(--success-color, var(--green-color, #4caf50));
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 24px;
          -webkit-tap-highlight-color: transparent;
          transition: transform 140ms ease, box-shadow 140ms ease;
        }
        .media-fab.media-mobile-docked {
          bottom: max(96px, calc(86px + env(safe-area-inset-bottom, 0px)));
        }
        .media-fab.media-mobile-floating {
          bottom: max(102px, calc(92px + env(safe-area-inset-bottom, 0px)));
        }
        .media-fab-dot {
          position: absolute;
          top: 9px;
          right: 9px;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4caf50;
          box-shadow: 0 0 6px rgba(76, 175, 80, 0.75);
          animation: mjPulse 2s ease-in-out infinite;
        }
        .media-fab-badge {
          position: absolute;
          top: -2px;
          right: -2px;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          box-sizing: border-box;
          border-radius: 999px;
          background: #4caf50;
          color: #0b1f0d;
          font-size: 10.5px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.32);
        }
        @keyframes mjPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.82); }
        }
        .media-group-drawer {
          position: fixed;
          pointer-events: auto;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 18px;
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 95%, transparent);
          -webkit-backdrop-filter: blur(22px);
          backdrop-filter: blur(22px);
          border: 1px solid rgba(76, 175, 80, 0.28);
          box-shadow: 0 10px 32px rgba(0, 0, 0, 0.38);
          z-index: 7;
        }
        .media-group-drawer.media-mobile-docked {
          bottom: max(180px, calc(170px + env(safe-area-inset-bottom, 0px)));
        }
        .media-group-drawer.media-mobile-floating {
          bottom: max(186px, calc(176px + env(safe-area-inset-bottom, 0px)));
        }
        .group-drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .group-drawer-title {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color, #ffffff);
          --mdc-icon-size: 18px;
        }
        .group-drawer-title ha-icon {
          color: var(--success-color, var(--green-color, #4caf50));
        }
        .group-count-pill {
          font-size: 10.5px;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--success-color, var(--green-color, #4caf50));
        }
        .group-peer-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-height: 230px;
          overflow-y: auto;
        }
        .group-peer-row {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 7px 9px;
          border-radius: 12px;
          background: rgba(127, 127, 127, 0.08);
          border: 1px solid transparent;
        }
        .group-peer-row.is-member {
          background: rgba(76, 175, 80, 0.1);
          border-color: rgba(76, 175, 80, 0.22);
        }
        .group-peer-toggle {
          appearance: none;
          border: none;
          background: transparent;
          padding: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          color: var(--primary-text-color, #ffffff);
          -webkit-tap-highlight-color: transparent;
        }
        .group-peer-toggle:disabled {
          cursor: default;
        }
        .group-check {
          width: 24px;
          height: 24px;
          border-radius: 8px;
          background: rgba(127, 127, 127, 0.18);
          color: var(--secondary-text-color, #9e9e9e);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          line-height: 0;
          --mdc-icon-size: 16px;
        }
        .group-check ha-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--mdc-icon-size);
          height: var(--mdc-icon-size);
          line-height: 0;
        }
        .group-check.checked {
          background: #4caf50;
          color: #0b1f0d;
        }
        .group-peer-name {
          font-size: 12.5px;
          font-weight: 500;
          flex: 1;
          min-width: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .group-leader-tag {
          font-size: 10px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.2);
          color: var(--success-color, var(--green-color, #4caf50));
          flex-shrink: 0;
        }
        .group-peer-vol {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .group-vol-pct {
          font-size: 11px;
          font-weight: 600;
          color: var(--secondary-text-color, #9e9e9e);
          font-variant-numeric: tabular-nums;
          min-width: 30px;
          text-align: right;
        }
        .media-progress {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 3px;
          background: rgba(76, 175, 80, 0.16);
          pointer-events: none;
        }
        .media-progress-fill {
          height: 100%;
          background: #4caf50;
          border-radius: 0 2px 2px 0;
          transition: width 600ms linear;
        }
        .volume-device {
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .nav-shell {
          position: fixed;
          pointer-events: auto;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: space-around;
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 90%, transparent);
          -webkit-backdrop-filter: blur(18px);
          backdrop-filter: blur(18px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.18);
          transition: left 180ms ease, width 180ms ease;
        }
        .nav-shell.mobile-docked {
          bottom: 0;
          border-left: none;
          border-right: none;
          border-bottom: none;
          border-radius: 0;
          padding: 8px 6px max(22px, calc(12px + env(safe-area-inset-bottom, 0px)));
          gap: 2px;
        }
        .nav-shell.mobile-floating {
          bottom: max(16px, calc(10px + env(safe-area-inset-bottom, 0px)));
          border-radius: 999px;
          padding: 6px 10px;
          gap: 4px;
          width: auto;
        }
        .nav-shell.desktop-bottom {
          bottom: 16px;
          border-radius: 999px;
          padding: 6px 12px;
          gap: 6px;
        }
        .nav-shell.desktop-rail {
          top: 50%;
          transform: translateY(-50%);
          flex-direction: column;
          width: 72px;
          padding: 10px 6px;
          gap: 6px;
          border-radius: 22px;
        }
        .nav-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color, #9e9e9e);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          padding: 4px 6px;
          min-width: 56px;
          flex: 1 1 0;
          border-radius: 14px;
          cursor: pointer;
          font-family: inherit;
          -webkit-tap-highlight-color: transparent;
          transition: color 140ms ease, transform 90ms ease;
        }
        .desktop-rail .nav-btn {
          flex: 0 0 auto;
          width: 60px;
          min-width: 60px;
          padding: 6px 2px;
        }
        .mobile-floating .nav-btn,
        .desktop-bottom .nav-btn {
          flex: 0 0 auto;
          min-width: 58px;
          padding: 4px 10px;
        }
        .nav-btn:active {
          transform: scale(0.94);
        }
        .nav-btn.selected {
          color: var(--primary-color, #03a9f4);
        }
        .icon-pill {
          position: relative;
          width: 48px;
          height: 30px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: background-color 160ms ease;
        }
        .desktop-rail .icon-pill {
          width: 44px;
          height: 30px;
        }
        .nav-btn.selected .icon-pill {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
        }
        .nav-btn:hover:not(.selected) .icon-pill {
          background: rgba(127, 127, 127, 0.12);
        }
        .icon-pill ha-icon {
          --mdc-icon-size: 22px;
        }
        .badge-dot {
          position: absolute;
          top: 3px;
          right: 10px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color));
        }
        .nav-label {
          font-size: 11px;
          font-weight: 500;
          line-height: 1.1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 68px;
        }
        .nav-btn.selected .nav-label {
          font-weight: 600;
        }
      `,this.stylesInstalled=!0),this.mainLayerEl&&(this.mainLayerEl.innerHTML=`
      ${xe}
      <nav class="nav-shell ${H}" style="${N}" aria-label="Dashboard navigation">
        ${_.map(z=>`
              <button
                type="button"
                class="nav-btn ${z.selected?"selected":""}"
                data-url="${y(z.url)}"
                data-selected="${z.selected?"1":"0"}"
                aria-current="${z.selected?"page":"false"}"
                aria-label="${y(z.label)}"
              >
                <span class="icon-pill">
                  <ha-icon icon="${y(z.icon)}"></ha-icon>
                  ${z.hasBadge?`<span class="badge-dot" style="background:${y(z.badgeColor)};"></span>`:""}
                </span>
                ${p&&z.label?`<span class="nav-label">${y(z.label)}</span>`:""}
              </button>
            `).join("")}
      </nav>
    `),this.hadActiveMedia=x,this.wasOnMediaRoute=b,this.wasMediaPillVisible=!!k&&!this.mediaMinimized,this.wasMediaFabVisible=!!k&&this.mediaMinimized,this.wasGroupDrawerOpen=we,this.syncPausedExpiryTimer(w),this.syncProgressTicker(k),k)if(this.mediaMinimized)this.shadowRoot.getElementById("media-fab")?.addEventListener("click",()=>{O("selection"),this.lastMediaTransition="expand",this.setMediaMinimized(!1),this.render(!0)});else{let z=()=>t.media_popup_hash?(this.groupOpen&&(this.groupOpen=!1,this.render(!0)),window.location.hash!==t.media_popup_hash&&(window.location.hash=t.media_popup_hash),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t.media_popup_hash},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})),!0):!1,me=()=>{this.groupOpen&&(this.groupOpen=!1,this.render(!0)),li(e,n,k.entityId,{language:t.language})},ke=I=>{if(S.length<=1){this.isSwipingMedia=!1;return}let B=(A+I+S.length)%S.length;this.selectedMediaEntityId=S[B].entityId,this.groupOpen=!1,this.volumeOpen=!1,this.isSwipingMedia=!1,O("selection"),this.render(!0)},Te=()=>{O("selection"),this.lastMediaTransition="minimize",this.setMediaMinimized(!0),this.groupOpen=!1,this.volumeOpen=!1,this.isDraggingVolume=!1,this.isSwipingMedia=!1,this.render(!0)};if(this.groupOpen&&k.canGroup&&(this.shadowRoot.getElementById("media-group-close-btn")?.addEventListener("click",I=>{I.stopPropagation(),O("selection"),this.groupOpen=!1,this.render(!0)}),this.shadowRoot.querySelectorAll(".group-peer-toggle").forEach(I=>{I.addEventListener("click",B=>{B.stopPropagation();let te=I.getAttribute("data-peer-id"),ge=I.getAttribute("data-peer-name")||te,ee=I.getAttribute("data-leader")==="1",he=I.getAttribute("data-member")==="1";if(!te||ee||!n||this.pendingGroupPeers.has(te))return;O("light"),this.pendingGroupPeers.set(te,{targetInGroup:!he,startedAt:Date.now()}),this.render(!0),he&&$t(te);let K=he?n.callService("media_player","unjoin",{entity_id:te}):n.callService("media_player","join",{entity_id:k.groupLeaderId||k.entityId,group_members:[te]});Promise.resolve(K).then(()=>{he&&$t(te)}).catch(()=>{this.pendingGroupPeers.delete(te),this.render(!0),Od(e,Ze("media.group_error",h,{name:ge}))})})}),this.shadowRoot.querySelectorAll(".group-vol-slider").forEach(I=>{let B=I.getAttribute("data-peer-vol-id"),te=I.parentElement?.querySelector(".group-vol-pct"),ge=null,ee=he=>{if(!B)return;let K=Math.max(0,Math.min(1,Number(he)/100));n?.callService("media_player","volume_set",{entity_id:B,volume_level:Number(K.toFixed(2))})};yt(I,{min:0,max:100,onDragStart:()=>{this.isDraggingVolume=!0},onInput:he=>{te&&(te.textContent=`${he}%`),ge===null&&(ge=window.setTimeout(()=>{ge=null,ee(Number(I.getAttribute("data-value")??he))},120))},onCommit:he=>{ge!==null&&(window.clearTimeout(ge),ge=null),ee(he)},onDragEnd:()=>{this.isDraggingVolume=!1}})})),this.volumeOpen){let I=k.volumeEntityId||k.entityId,B=Array.isArray(k.groupVolumeTargets)?k.groupVolumeTargets:[],te=B.length>1,ge=k.volumePercent,ee=te?B.map($e=>({entityId:$e.entityId,startPercent:$e.volumePercent})):[],he=this.shadowRoot.getElementById("media-mute-btn"),K=this.shadowRoot.getElementById("media-volume-close-btn"),X=this.shadowRoot.getElementById("media-pill"),le=this.shadowRoot.getElementById("media-volume-value"),be=!1;he?.addEventListener("click",$e=>{if($e.stopPropagation(),be){$e.preventDefault(),be=!1;return}O("light"),this.scheduleVolumeAutoClose();let Ee=te?B.filter(Be=>Be.supportsMute).map(Be=>Be.entityId):I;Array.isArray(Ee)&&Ee.length===0||n?.callService("media_player","volume_mute",{entity_id:Ee,is_volume_muted:!k.isMuted})}),K?.addEventListener("click",$e=>{if($e.stopPropagation(),be){$e.preventDefault(),be=!1;return}O("selection"),this.volumeOpen=!1,this.isDraggingVolume=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.render(!0)});let Se=$e=>{let Ee=Math.max(0,Math.min(100,Math.round(Number($e))));if(te){let Ie=Ee-ge;for(let Ae of ee){let je=Ee<=0?0:Ee>=100?100:Math.max(0,Math.min(100,Math.round(Ae.startPercent+Ie)));n?.callService("media_player","volume_set",{entity_id:Ae.entityId,volume_level:Number((je/100).toFixed(2))})}return}let Be=Ee/100;n?.callService("media_player","volume_set",{entity_id:I,volume_level:Number(Be.toFixed(2))})};if(X){let $e=null,Ee=null,Be=0,Ie=0,Ae=!1,je=8,Ve=ie=>{let Me=X.getBoundingClientRect();if(Me.width<=0)return 0;let mt=14,it=Math.max(1,Me.width-mt*2),Lt=Math.max(0,Math.min(1,(ie-(Me.left+mt))/it));return Math.round(Lt*100)},He=ie=>{let Me=Math.max(0,Math.min(100,Number(ie)));return X.style.setProperty("--vol-pct",`${Me}%`),X.setAttribute("aria-valuenow",String(Me)),X.setAttribute("data-value",String(Me)),le&&(le.textContent=`${Me}%`),Me},at=ie=>{this.scheduleVolumeAutoClose(),this.volumeCommitTimer===null&&(this.volumeCommitTimer=window.setTimeout(()=>{this.volumeCommitTimer=null,Se(Number(X.getAttribute("data-value")??ie))},110))},ot=(ie,Me)=>{Ae=!0,this.isDraggingVolume=!0,this.activeVolumeCleanup=()=>{Ee!==null&&(window.cancelAnimationFrame(Ee),Ee=null),$e=null,Ae=!1,this.isDraggingVolume=!1},X.classList.add("is-dragging-volume");try{X.setPointerCapture(ie)}catch{}let mt=He(Ve(Me));at(mt)},Qe=()=>{if(Ee=null,$e===null||!Ae)return;let ie=He(Ve(Be));at(ie)};X.addEventListener("pointerdown",ie=>{if(ie.pointerType==="mouse"&&ie.button!==0)return;be=!1;let Me=!!ie.target.closest("button");if($e=ie.pointerId,Ie=ie.clientX,Be=ie.clientX,Me){Ae=!1;return}ie.stopPropagation(),ot(ie.pointerId,ie.clientX)}),X.addEventListener("pointermove",ie=>{if(ie.pointerId===$e){if(Be=ie.clientX,!Ae){if(Math.abs(ie.clientX-Ie)<je)return;be=!0,ie.stopPropagation(),ot(ie.pointerId,ie.clientX);return}ie.stopPropagation(),Ee===null&&(Ee=window.requestAnimationFrame(Qe))}});let _e=(ie,Me)=>{if(ie.pointerId!==$e)return;let mt=Ae;if($e=null,Ae=!1,Ee!==null&&(window.cancelAnimationFrame(Ee),Ee=null),!!mt){if(X.classList.remove("is-dragging-volume"),this.isDraggingVolume=!1,this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),!Me){let it=He(Ve(ie.clientX));Se(it)}be&&window.setTimeout(()=>{be=!1},0),this.scheduleVolumeAutoClose()}};X.addEventListener("pointerup",ie=>_e(ie,!1)),X.addEventListener("pointercancel",ie=>_e(ie,!0)),X.addEventListener("keydown",ie=>{let Me=Number(X.getAttribute("data-value")??k.volumePercent);if(ie.key==="ArrowRight"||ie.key==="ArrowUp"){ie.preventDefault();let mt=He(Me+5);Se(mt),this.scheduleVolumeAutoClose()}else if(ie.key==="ArrowLeft"||ie.key==="ArrowDown"){ie.preventDefault();let mt=He(Me-5);Se(mt),this.scheduleVolumeAutoClose()}})}}else{let I=this.shadowRoot.getElementById("media-art-img");I&&k.pictureUrl&&I.addEventListener("error",()=>{sr.size>100&&sr.clear(),sr.add(k.pictureUrl);let ce=this.shadowRoot?.getElementById("media-art-slot");ce&&(ce.innerHTML=`<span class="media-icon"><ha-icon icon="${y(k.icon)}"></ha-icon></span>`)});let B=!1;this.shadowRoot.getElementById("media-group-btn")?.addEventListener("click",ce=>{ce.stopPropagation(),O("selection"),this.groupOpen=!this.groupOpen,this.groupOpen&&(this.volumeOpen=!1),this.render(!0)}),this.shadowRoot.getElementById("media-volume-btn")?.addEventListener("click",ce=>{ce.stopPropagation(),O("selection"),this.groupOpen=!1,this.volumeOpen=!0,this.scheduleVolumeAutoClose(),this.render(!0)}),this.shadowRoot.getElementById("media-pause-btn")?.addEventListener("click",ce=>{if(ce.stopPropagation(),O("light"),k.usePowerPrimary){n?.callService("media_player","turn_off",{entity_id:k.entityId});return}k.isPaused?(cn(k.entityId),n?.callService("media_player",k.playService,{entity_id:k.entityId})):(ai(k.entityId,Date.now(),""),n?.callService("media_player",k.pauseService,{entity_id:k.entityId}))}),this.shadowRoot.getElementById("media-next-btn")?.addEventListener("click",ce=>{ce.stopPropagation(),O("light"),n?.callService("media_player","media_next_track",{entity_id:k.entityId})});let ee=this.shadowRoot.getElementById("media-pill"),he=this.shadowRoot.getElementById("media-swipe-hint"),K=18,X=56,le=.75,be=52,Se=34,$e=.55,Ee=c&&d==="right"?-1:1,Be=()=>Math.max(72,Math.min(104,Math.round((ee?.clientWidth||340)*.25))),Ie=null,Ae=0,je=0,Ve=0,He=0,at=0,ot=[],Qe=!1,_e=null,ie=!1,Me=null,mt=()=>this.dismissGroupDrawerInPlace(),it=()=>{he?.classList.remove("is-active","dir-left","dir-right","dir-down","swipe-ready"),ee?.classList.remove("swipe-ready")},Lt=()=>{it(),ee&&(ee.style.transition="transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 200ms ease",ee.style.transform="",ee.style.opacity="")},en=(ce,Pe=130)=>{let Xe=Math.abs(ce);return Xe<=Pe?ce:Math.sign(ce)*(Pe+(Xe-Pe)*.28)},zt=(ce=0)=>{this.pendingDeferredRender&&(ce>0?window.setTimeout(()=>{!this.isSwipingMedia&&this.pendingDeferredRender&&this.render(!1)},ce):this.render(!1))},Mn=()=>{if(Me=null,!Qe||!ee)return;let ce=Ve-Ae,Pe=He-je;if(_e==="x"){let Xe=Math.abs(ce)<=K?0:ce-Math.sign(ce)*K;if(S.length>1){let dt=Be(),st=en(Xe,130),Je=Math.abs(ce)>=dt;ee.style.transition="none",ee.style.transform=`translate3d(${st.toFixed(1)}px, 0, 0)`,ee.style.opacity=String(Math.max(.45,1-Math.abs(st)/260).toFixed(2)),ee.classList.toggle("swipe-ready",Je),he&&(he.classList.add("is-active"),he.classList.toggle("dir-left",ce<-K),he.classList.toggle("dir-right",ce>K),he.classList.remove("dir-down"),he.classList.toggle("swipe-ready",Je)),Je!==ie&&(ie=Je,Je&&O("light"))}else{let dt=en(Xe*.25,28);ee.style.transition="none",ee.style.transform=`translate3d(${dt.toFixed(1)}px, 0, 0)`}}else if(_e==="y")if(Pe>K){let Xe=Pe-K,dt=en(Xe,86),st=Math.min(1,Xe/be),Je=Ee*st*22,Ni=Math.max(.84,1-dt/380),It=Pe>=be;ee.style.transition="none",ee.style.transform=`translate3d(${Je.toFixed(1)}px, ${dt.toFixed(1)}px, 0) scale(${Ni.toFixed(3)})`,ee.style.opacity=String(Math.max(.32,1-dt/135).toFixed(2)),ee.classList.toggle("swipe-ready",It),he&&(he.classList.add("is-active","dir-down"),he.classList.remove("dir-left","dir-right"),he.classList.toggle("swipe-ready",It)),It!==ie&&(ie=It,It&&O("light"))}else if(Pe<-K){let Xe=Math.max(-12,(Pe+K)*.16);ee.style.transition="none",ee.style.transform=`translate3d(0, ${Xe.toFixed(1)}px, 0)`,ee.style.opacity="1",it(),ie=!1}else ee.style.transition="none",ee.style.transform="translate3d(0, 0, 0)",ee.style.opacity="1",it(),ie=!1},Zt=ce=>{if(!Qe||ce.pointerId!==Ie||!ee)return;let Pe=performance.now();for(Ve=ce.clientX,He=ce.clientY,ot.push({x:Ve,y:He,t:Pe});ot.length>2&&Pe-ot[0].t>95;)ot.shift();let Xe=Ve-Ae,dt=He-je,st=Math.abs(Xe),Je=Math.abs(dt);if((st>12||Je>12)&&this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),!_e&&(st>K&&st>Je*1.5?_e="x":Je>K&&Je>st*1.35&&(_e="y"),_e)){mt();try{ee.setPointerCapture(ce.pointerId)}catch{}}_e&&Me===null&&(Me=window.requestAnimationFrame(Mn))},_i=()=>{Me!==null&&(window.cancelAnimationFrame(Me),Me=null),window.removeEventListener("pointermove",Zt),window.removeEventListener("pointerup",tn),window.removeEventListener("pointercancel",nn),this.activeSwipeCleanup===_i&&(this.activeSwipeCleanup=null)},tn=ce=>{if(!Qe||ce.pointerId!==Ie)return;this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),_i(),Qe=!1,Ie=null;let Pe=ce.clientX-Ae,Xe=ce.clientY-je,dt=performance.now(),st=ot[0]||{x:Ae,y:je,t:at},Je=Math.max(16,dt-st.t),Ni=(ce.clientX-st.x)/Je,It=(ce.clientY-st.y)/Je,Mr=Be();if(ot=[],_e==="y"&&(Xe>=be||Xe>=Se&&It>=$e)){B=!0,_e=null,ie=!1,it(),ee?(ee.style.transition="transform 175ms cubic-bezier(0.32, 0, 0.2, 1), opacity 165ms ease",ee.style.transform=`translate3d(${Ee*56}px, 58px, 0) scale(0.42)`,ee.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,Te()},170)):Te();return}if(_e==="x"&&S.length>1&&(Math.abs(Pe)>=Mr||Math.abs(Pe)>=X&&Math.abs(Ni)>=le&&Math.sign(Ni)===Math.sign(Pe))){B=!0,_e=null,ie=!1;let Cn=Pe<0?"left":"right",Cr=Pe<0?"-115%":"115%",an=Pe<0?1:-1;this.lastSwipeDirection=Cn,it(),ee?(ee.style.transition="transform 170ms cubic-bezier(0.2, 0, 0.2, 1), opacity 160ms ease",ee.style.transform=`translate3d(${Cr}, 0, 0)`,ee.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,ke(an)},165)):ke(an);return}let rn=!!_e&&(Math.abs(Pe)>K||Math.abs(Xe)>K);rn&&(B=!0),_e?Lt():it(),_e=null,ie=!1,this.isSwipingMedia=!1,zt(rn?250:0)},nn=ce=>{!Qe||ce.pointerId!==Ie||(this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),_i(),Qe=!1,Ie=null,_e=null,ie=!1,Lt(),this.isSwipingMedia=!1,zt(250))};ee?.addEventListener("animationend",()=>{ee.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in")}),ee?.addEventListener("pointerdown",ce=>{ce.pointerType==="mouse"&&ce.button!==0||ce.target.closest(".media-btn")||Qe||this.swipeAnimTimer!==null||(ee.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"),Ie=ce.pointerId,Ae=ce.clientX,je=ce.clientY,Ve=Ae,He=je,at=performance.now(),ot=[{x:Ae,y:je,t:at}],B=!1,Qe=!0,_e=null,ie=!1,this.isSwipingMedia=!0,window.addEventListener("pointermove",Zt,{passive:!0}),window.addEventListener("pointerup",tn),window.addEventListener("pointercancel",nn),this.activeSwipeCleanup=_i,this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),t.media_popup_hash&&(this.mediaHoldTimer=window.setTimeout(()=>{this.mediaHoldTimer=null,B=!0,Qe=!1,Ie=null,_e=null,ie=!1,_i(),it(),this.isSwipingMedia=!1,O("medium"),z()},520)))}),ee?.addEventListener("click",ce=>{if(!ce.target.closest("button")){if(B){B=!1;return}if(this.groupOpen){O("selection"),this.groupOpen=!1,this.render(!0);return}O("selection"),me()}}),ee?.addEventListener("keydown",ce=>{ce.target?.closest?.("button")||(ce.key==="Enter"||ce.key===" ")&&(ce.preventDefault(),O("selection"),me())})}}this.shadowRoot.querySelectorAll(".nav-btn").forEach(z=>{z.addEventListener("click",()=>{let me=z.getAttribute("data-url");if(!me)return;O("selection");let ke=(window.location.pathname||"").replace(/\/+$/,""),Te=me.replace(/\/+$/,"");if(ke===Te&&!window.location.hash){Md();return}typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",me),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))})})}},wa=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._styledSectionsContainer=null,this.shadowRoot.innerHTML='<style>:host{display:block;pointer-events:none;}.spacer{height:0;}</style><div class="spacer"></div>'}static getConfigForm(){return{schema:[{name:"base_path",selector:{text:{}}},{name:"desktop_position",selector:{select:{mode:"dropdown",options:[{value:"left",label:"Left rail"},{value:"right",label:"Right rail"},{value:"bottom",label:"Bottom bar"}]}}},{name:"desktop_min_width",selector:{number:{min:600,max:1600,step:16,unit_of_measurement:"px"}}},{name:"mobile_mode",selector:{select:{mode:"dropdown",options:[{value:"docked",label:"Docked full-width"},{value:"floating",label:"Floating pill"}]}}},{name:"mobile_show_labels",selector:{boolean:{}}},{name:"show_media_player",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ze(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{base_path:"/lovelace",desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0,routes:[]}}setConfig(e){this._config={base_path:"",desktop_position:"left",desktop_min_width:1024,desktop_show_labels:!0,mobile_mode:"docked",mobile_show_labels:!0,routes:[],...e||{}},this.isConnected&&$i.registerHost(this)}connectedCallback(){$i.registerHost(this)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clearDesktopPadding(),$i.unregisterHost(this)}set hass(e){let t=!this._hass&&!!e;if(this._hass=e,e&&($i.lastHass=e),!!this.isConnected){if(t&&!$i.hasRenderedWithHass){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),$i.render(!1);return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&$i.render(!1)},300))}}_clearDesktopPadding(){this._styledSectionsContainer&&(this._styledSectionsContainer.style.removeProperty("padding-left"),this._styledSectionsContainer.style.removeProperty("padding-right"),this._styledSectionsContainer=null)}_applyLayoutClearance(e,t,n,r=!1){let a=this.shadowRoot?.querySelector(".spacer");if(!e){if(this._clearDesktopPadding(),a){let s=n==="floating"?96:90;a.style.height=`${s+(r?94:0)}px`}return}if(t==="bottom"){this._clearDesktopPadding(),a&&(a.style.height="84px");return}a&&(a.style.height="0px");let o=$d(this);o&&(this._styledSectionsContainer&&this._styledSectionsContainer!==o&&this._clearDesktopPadding(),this._styledSectionsContainer=o,t==="right"?(o.style.paddingRight="96px",o.style.removeProperty("padding-left")):(o.style.paddingLeft="96px",o.style.removeProperty("padding-right")))}getCardSize(){return 0}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-navbar-card")||customElements.define("mj-navbar-card",wa);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-navbar-card")||window.customCards.push({type:"mj-navbar-card",name:"MJ Navbar card",description:"First-party responsive bottom bar and desktop rail with live badges and zero HACS dependencies.",preview:!1});var ka={en:{"card.name":"MJ Popup card","card.description":"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.","action.close":"Close","empty.all_clear":"Nothing active right now","toast.action_sent":"Done: {name}","editor.hash":"URL hash (e.g. #active-lights)","editor.name":"Title","editor.icon":"Icon","editor.width_desktop":"Desktop width (small, medium, large, full or px)"},da:{"card.name":"MJ Popup-kort","card.description":"Hash-styret popup bygget direkte p\xE5 Home Assistants native adaptive dialog og bottom-sheet.","action.close":"Luk","empty.all_clear":"Intet aktivt lige nu","toast.action_sent":"Udf\xF8rt: {name}","editor.hash":"URL-hash (fx #active-lights)","editor.name":"Titel","editor.icon":"Ikon","editor.width_desktop":"Desktop-bredde (small, medium, large, full eller px)"}},Sa=null;function Vd(){if(!Sa)if(typeof window.loadCardHelpers=="function")Sa=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return Sa}function lr(i,e="en",t={}){let r=(ka[e]||ka.en)[i]??ka.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Ud(i){let e=String(i||"").trim().toLowerCase();if(["small","medium","large","full"].includes(e))return e;let t=Number.parseInt(e,10);if(!Number.isNaN(t)){if(t<=520)return"small";if(t>=640)return"large"}return"medium"}function Wd(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function Ea(i,e){if(!e||typeof e!="object")return!0;let t=e.condition||"state";if(t==="or")return(Array.isArray(e.conditions)?e.conditions:[]).some(r=>Ea(i,r));if(t==="and")return(Array.isArray(e.conditions)?e.conditions:[]).every(r=>Ea(i,r));if(t==="state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0;return e.state!==void 0?Array.isArray(e.state)?e.state.includes(r):r===e.state:e.state_not!==void 0?Array.isArray(e.state_not)?!e.state_not.includes(r):r!==e.state_not:!0}if(t==="numeric_state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0,a=Number(r);return!(Number.isNaN(a)||e.above!==void 0&&!(a>Number(e.above))||e.below!==void 0&&!(a<Number(e.below)))}if(t==="active_media"){let n=e.entity,r=n?i?.states?.[n]:null;if(!r)return!1;let a=r.attributes||{},o=String(r.state||"").toLowerCase(),s=a.device_class==="tv",l=o==="playing",c=o==="buffering",d=o==="paused",u=o==="idle";if(!l&&!c&&!d&&!u&&!(s&&o==="on"))return!1;let h=At(n),g=a.media_title||a.app_name||s&&a.source||""||((d||u)&&h?h.mediaTitle:""),f=String(a.media_artist||a.media_series_title||""),_=Number(a.media_duration||0),b=!s&&oi({isTv:s,source:a.source||"",mediaTitle:g,appName:a.app_name||"",mediaArtist:f,mediaDuration:_});return b&&(Array.isArray(e.same_area_tvs)?e.same_area_tvs:[]).length>0?!1:d||u?si({entityId:n,stateObject:r,isTv:s,isIdleState:u,isTvPassthrough:b,mediaTitle:g,mediaArtist:f,mediaDuration:_}).isActive:!0}if(t==="not_tv_passthrough"){let n=e.entity,r=n?i?.states?.[n]:null;if(!r)return!1;let a=r.attributes||{};if(a.device_class==="tv")return!0;let o=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,s=String(a.media_title||a.app_name||"").trim(),l=String(a.source||"").trim();return s&&o.test(s)||l&&o.test(l)?(Array.isArray(e.same_area_tvs)?e.same_area_tvs:[]).length===0:!0}return!0}function Gd(i,e){return!Array.isArray(e)||e.length===0?!0:e.every(t=>Ea(i,t))}function Kd(i){let e=String(i||"").trim();if(!e)return"";if(e.startsWith("/")||e.startsWith("#"))return e;let t=(window.location.pathname||"/").split("/").filter(Boolean);return`${t[0]?`/${t[0]}`:""}/${e}`}function Yd(i){let e=i?.grid_options?.columns;if(e==="full"||e===12||e===void 0)return 12;let t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=12?t:12}var Ta=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._closeCleanupTimer=null,this._fallbackPortal=null,this._fallbackRoot=null,this._cardHelpers=null,this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._builtEntries=[],this._cardsBuilt=!1,this._previousBodyOverflow="",this._boundHashCheck=()=>this._syncWithLocationHash(),this._boundDirectOpen=e=>{let t=e?.detail?.hash;t&&t===this._config?.hash&&this.open(!0)},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase()}static getConfigForm(){return{schema:[{name:"hash",required:!0,selector:{text:{}}},{name:"name",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"width_desktop",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return lr(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{hash:"#popup",name:"Popup",icon:"mdi:window-maximize",width_desktop:"580px",cards:[]}}setConfig(e){let t=String(e?.hash||"").trim(),n=t?t.startsWith("#")?t:`#${t}`:"";this._config={hash:n,name:"",icon:"",width_desktop:"580px",sub_buttons:[],cards:[],...e||{}},this._config.hash=n,this._teardownAll(),this.isConnected&&this._syncWithLocationHash()}connectedCallback(){window.addEventListener("hashchange",this._boundHashCheck),window.addEventListener("popstate",this._boundHashCheck),window.addEventListener("location-changed",this._boundHashCheck),window.addEventListener("mj-open-popup",this._boundDirectOpen),window.addEventListener("keydown",this._boundKeyDown),this._syncWithLocationHash()}disconnectedCallback(){window.removeEventListener("hashchange",this._boundHashCheck),window.removeEventListener("popstate",this._boundHashCheck),window.removeEventListener("location-changed",this._boundHashCheck),window.removeEventListener("mj-open-popup",this._boundDirectOpen),window.removeEventListener("keydown",this._boundKeyDown),this._teardownAll()}set hass(e){this._hass=e,this._activeDialogEl&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=e),this._isOpen&&this._propagateHassAndVisibility()}getCardSize(){return 0}getGridOptions(){return{columns:12,rows:0}}_renderHostBase(){this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          height: 0;
          margin: 0;
          padding: 0;
          overflow: visible;
        }
        ha-adaptive-dialog,
        ha-dialog {
          --ha-dialog-max-width: ${y(this._config?.width_desktop||"580px")};
          --dialog-content-padding: 8px 16px max(28px, calc(18px + env(safe-area-inset-bottom, 0px)));
        }
        .dialog-header-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding-right: 12px;
        }
        .dialog-header-actions > .header-icon-btn:last-child {
          margin-right: -6px;
        }
        .header-text-btn {
          appearance: none;
          border: none;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
          height: 32px;
          padding: 0 12px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
          transition: filter 120ms ease, transform 90ms ease;
        }
        .header-text-btn:hover {
          filter: brightness(1.1);
        }
        .header-text-btn:active {
          transform: scale(0.95);
        }
        .header-icon-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 22px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, color 120ms ease;
        }
        .header-icon-btn:hover {
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
        }
        .popup-content-root {
          container-type: inline-size;
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding-bottom: max(12px, env(safe-area-inset-bottom, 0px));
        }
        .cards-grid {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 10px 8px;
          align-items: start;
        }
        .card-slot {
          min-width: 0;
        }
        .card-slot[hidden] {
          display: none !important;
        }
        .nested-grid {
          display: grid;
          grid-template-columns: repeat(var(--popup-cols-sm, 2), minmax(0, 1fr));
          gap: 8px;
          align-items: start;
        }
        @container (min-width: 520px) {
          .nested-grid {
            grid-template-columns: repeat(var(--popup-cols-md, var(--popup-cols-sm, 2)), minmax(0, 1fr));
          }
        }
        @container (min-width: 720px) {
          .nested-grid {
            grid-template-columns: repeat(var(--popup-cols-lg, var(--popup-cols-md, var(--popup-cols-sm, 2))), minmax(0, 1fr));
          }
        }
        .nested-stack {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }
        .nested-slot {
          min-width: 0;
        }
        .nested-slot[hidden] {
          display: none !important;
        }
        .empty-state {
          text-align: center;
          padding: 28px 12px;
          font-size: 14px;
          color: var(--secondary-text-color);
        }
      </style>
      <div id="dialog-mount"></div>
    `}_ensureContentContainer(){let e=oe(this._config,this._hass);this._contentWrapper||(this._contentWrapper=document.createElement("div"),this._contentWrapper.className="popup-content-root",Pn(this._contentWrapper),this._cardsGridEl=document.createElement("div"),this._cardsGridEl.className="cards-grid",this._emptyStateEl=document.createElement("div"),this._emptyStateEl.className="empty-state",this._emptyStateEl.hidden=!0,this._contentWrapper.appendChild(this._cardsGridEl),this._contentWrapper.appendChild(this._emptyStateEl)),this._emptyStateEl&&(this._emptyStateEl.textContent=lr("empty.all_clear",e))}_syncWithLocationHash(){if(!this._config?.hash)return;window.location.hash===this._config.hash?this._isOpen||this.open(!1):this._isOpen&&this._closeInternal({animate:!0})}async open(e=!1){if(this._isOpen&&!e)return;this._destroyActiveDialogOnly(),this._isOpen=!0;let t=++this._openToken;if(er(window.location.pathname,this._config?.hash||""),this._ensureContentContainer(),!this._cardsBuilt&&(await this._buildChildCards(),t!==this._openToken||!this._isOpen))return;this._propagateHassAndVisibility();let n=Wd();if(n){this._mountFreshNativeDialog(n,t);return}this._openFallbackDialog()}_mountFreshNativeDialog(e,t){this._renderHostBase();let n=this.shadowRoot.getElementById("dialog-mount");if(!n)return;let r=oe(this._config,this._hass),a=Ud(this._config.width_desktop),o=document.createElement(e);o.setAttribute("width",a),o.setAttribute("header-title",this._config.name||""),o.headerTitle=this._config.name||"",o.width=a,this._hass&&(o.hass=this._hass);let s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];if(s.length>0){let c=document.createElement("div");c.setAttribute("slot","headerActionItems"),c.className="dialog-header-actions";for(let d of s){let u=d.show_name!==!1&&!!d.name,p=d.show_icon!==!1&&!!d.icon,h=document.createElement("button");h.type="button",h.className=u?"header-text-btn":"header-icon-btn",h.setAttribute("aria-label",d.name||""),h.title=d.name||"",h.innerHTML=`${p?`<ha-icon icon="${y(d.icon)}"></ha-icon>`:""}${u?`<span>${y(d.name)}</span>`:""}`,h.addEventListener("click",()=>{d.tap_action&&this._runSubButtonAction(d.tap_action,d.name||"",r)}),c.appendChild(h)}o.appendChild(c)}o.appendChild(this._contentWrapper);let l=()=>{t===this._openToken&&(this._isOpen=!1,this._destroyActiveDialogOnly(),this._clearMatchingHash())};o.addEventListener("closed",l),o.addEventListener("after-hide",l),n.appendChild(o),this._activeDialogEl=o,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===o&&this._isOpen&&(o.open=!0)})}_openFallbackDialog(){this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let e=oe(this._config,this._hass),t={small:"440px",medium:"580px",large:"760px",full:"96vw"},n=String(this._config.width_desktop||"580px").trim().toLowerCase(),r=t[n]||n;this._fallbackPortal=document.createElement("div"),this._fallbackPortal.style.cssText="position:fixed;inset:0;z-index:7;",this._fallbackRoot=this._fallbackPortal.attachShadow({mode:"open"});for(let c of["hass-more-info","hass-notification","hass-action","show-dialog"])this._fallbackPortal.addEventListener(c,d=>{d.stopPropagation(),(this.isConnected?this:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent(c,{detail:d.detail,bubbles:!0,composed:!0}))});this._fallbackRoot.innerHTML=`
      <style>
        :host { all: initial; font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, sans-serif); }
        .backdrop { position: fixed; inset: 0; display: flex; align-items: flex-end; justify-content: center; background: rgba(0, 0, 0, 0.5); }
        .sheet { width: 100%; max-height: 92dvh; display: flex; flex-direction: column; background: var(--primary-background-color, #141414); color: var(--primary-text-color, #ffffff); border-radius: 22px 22px 0 0; overflow: hidden; padding-bottom: max(20px, env(safe-area-inset-bottom, 0px)); }
        .header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2)); }
        .header-title { font-size: 18px; font-weight: 500; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .header-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .header-text-btn, .header-icon-btn, .close-btn { appearance: none; border: none; border-radius: 999px; background: transparent; color: var(--primary-text-color, #ffffff); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-family: inherit; font-size: 13px; font-weight: 500; min-height: 36px; padding: 0 10px; }
        .close-btn, .header-icon-btn { width: 36px; padding: 0; }
        .body { overflow-y: auto; padding: 12px 16px; }
        .popup-content-root { display: block; width: 100%; box-sizing: border-box; }
        .cards-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 10px; align-items: start; }
        .card-slot, .nested-slot { min-width: 0; }
        .card-slot[hidden], .nested-slot[hidden] { display: none !important; }
        .nested-grid { display: grid; grid-template-columns: repeat(var(--popup-cols-sm, 2), minmax(0, 1fr)); gap: 8px; align-items: start; }
        .nested-stack { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
        .empty-state { text-align: center; padding: 28px 12px; font-size: 14px; color: var(--secondary-text-color); }
        @media (min-width: 640px) {
          .backdrop { align-items: center; padding: 24px; }
          .sheet { width: min(${y(r)}, calc(100vw - 48px)); max-height: 85vh; border-radius: 20px; }
          .nested-grid { grid-template-columns: repeat(var(--popup-cols-md, var(--popup-cols-sm, 2)), minmax(0, 1fr)); }
        }
      </style>
      <div class="backdrop">
        <div class="sheet">
          <div class="header">
            <span class="header-title">${y(this._config.name||"")}</span>
            <div class="header-right" id="fallback-actions">
              <button type="button" class="close-btn" id="close-btn" aria-label="${y(lr("action.close",e))}">
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          </div>
          <div class="body" id="fallback-body"></div>
        </div>
      </div>
    `;let a=this._fallbackRoot.getElementById("fallback-actions"),o=this._fallbackRoot.getElementById("close-btn"),s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];for(let c of s){let d=c.show_name!==!1&&!!c.name,u=c.show_icon!==!1&&!!c.icon,p=document.createElement("button");p.type="button",p.className=d?"header-text-btn":"header-icon-btn",p.setAttribute("aria-label",c.name||""),p.innerHTML=`${u?`<ha-icon icon="${y(c.icon)}"></ha-icon>`:""}${d?`<span>${y(c.name)}</span>`:""}`,p.addEventListener("click",()=>{c.tap_action&&this._runSubButtonAction(c.tap_action,c.name||"",e)}),a?.insertBefore(p,o)}this._fallbackRoot.getElementById("fallback-body")?.appendChild(this._contentWrapper);let l=this._fallbackRoot.querySelector(".backdrop");l?.addEventListener("click",c=>{c.target===l&&this.close()}),this._fallbackRoot.getElementById("close-btn")?.addEventListener("click",()=>this.close()),document.body.appendChild(this._fallbackPortal)}close(){this._clearMatchingHash(),this._closeInternal({animate:!0})}_clearMatchingHash(){if(this._config?.hash&&window.location.hash===this._config.hash){let e=`${window.location.pathname}${window.location.search}`;window.history.replaceState(null,"",e)}}_closeInternal({animate:e=!1}={}){if(!(!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal)){if(this._isOpen=!1,e&&this._activeDialogEl){let t=this._openToken;this._closeCleanupTimer!==null&&window.clearTimeout(this._closeCleanupTimer),this._closeCleanupTimer=window.setTimeout(()=>{this._closeCleanupTimer=null,t===this._openToken&&!this._isOpen&&(this._openToken+=1,this._destroyActiveDialogOnly())},380),this._activeDialogEl.open=!1;return}this._openToken+=1,this._activeDialogEl&&(this._activeDialogEl.open=!1),this._destroyActiveDialogOnly()}}_destroyActiveDialogOnly(){this._closeCleanupTimer!==null&&(window.clearTimeout(this._closeCleanupTimer),this._closeCleanupTimer=null),this._contentWrapper&&this._contentWrapper.parentNode&&this._contentWrapper.parentNode.removeChild(this._contentWrapper),this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null,this._fallbackRoot=null)}_teardownAll(){this._isOpen=!1,this._openToken+=1,this._destroyActiveDialogOnly(),this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._cardsBuilt=!1,this._builtEntries=[]}_runSubButtonAction(e,t,n){let r=e.action;if(r==="navigate"&&e.navigation_path){O("selection");let a=Kd(e.navigation_path);this._clearMatchingHash(),this._closeInternal(),a&&(window.history.pushState(null,"",a),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})));return}if(r==="perform-action"&&e.perform_action&&this._hass){if(e.confirmation){O("medium"),Ut(this,e);return}let[a,o]=String(e.perform_action).split(".");a&&o&&(O("medium"),this._hass.callService(a,o,e.data||{},e.target||void 0),t&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:lr("toast.action_sent",n,{name:t}),duration:2800},bubbles:!0,composed:!0})))}}_createCardEntry(e,t=!1){if(!e||typeof e!="object")return null;let n=document.createElement("div");if(n.className=t?"nested-slot":"card-slot",t||(n.style.gridColumn=`span ${Yd(e)}`),e.type==="grid"&&Array.isArray(e.cards)){let r=Math.max(1,Number(e.columns??2)),a=Math.max(1,Number(e.columns_md??r)),o=Math.max(1,Number(e.columns_lg??a)),s=document.createElement("div");s.className="nested-grid",s.style.setProperty("--popup-cols-sm",String(r)),s.style.setProperty("--popup-cols-md",String(a)),s.style.setProperty("--popup-cols-lg",String(o));let l=[];for(let c of e.cards){let d=this._createCardEntry(c,!0);d&&(s.appendChild(d.slot),l.push(d))}return n.appendChild(s),{isContainer:!0,slot:n,visibility:e.visibility||null,children:l}}if(e.type==="vertical-stack"&&Array.isArray(e.cards)){let r=document.createElement("div");r.className="nested-stack";let a=[];for(let o of e.cards){let s=this._createCardEntry(o,!0);s&&(r.appendChild(s.slot),a.push(s))}return n.appendChild(r),{isContainer:!0,slot:n,visibility:e.visibility||null,children:a}}try{let r=this._cardHelpers.createCardElement(e);return this._hass&&(r.hass=this._hass),n.appendChild(r),{isContainer:!1,element:r,slot:n,visibility:e.visibility||null}}catch{return null}}async _buildChildCards(){if(!this._cardsGridEl||(this._cardHelpers||(this._cardHelpers=await Vd()),!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function"))return;this._cardsGridEl.innerHTML="",this._builtEntries=[];let e=Array.isArray(this._config.cards)?this._config.cards:[];for(let t of e){let n=this._createCardEntry(t,!1);n&&(this._cardsGridEl.appendChild(n.slot),this._builtEntries.push(n))}this._cardsBuilt=!0}_syncEntryVisibility(e,t){let n=t&&Gd(this._hass,e.visibility);if(e.isContainer){let r=0;for(let o of e.children)this._syncEntryVisibility(o,n)&&(r+=1);let a=n&&r>0;return e.slot.hidden=!a,a}return e.slot.hidden=!n,n&&(e.element.hass=this._hass),n}_propagateHassAndVisibility(){if(!this._hass)return;let e=0;for(let t of this._builtEntries)this._syncEntryVisibility(t,!0)&&(e+=1);this._emptyStateEl&&(this._emptyStateEl.hidden=e>0)}};customElements.get("mj-popup-card")||customElements.define("mj-popup-card",Ta);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-popup-card")||window.customCards.push({type:"mj-popup-card",name:"MJ Popup card",description:"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.",preview:!1});var Aa={en:{"card.name":"MJ Quick launcher","card.description":"Native-look frameless quick launcher pills and dynamic live status grid.","empty.no_items":"No quick actions configured","editor.title":"Title (optional)","editor.layout":"Layout","editor.card_surface":"Wrap in card background","editor.wrap_on_desktop":"Wrap pills on wider screens","live.active_lights":"Lights","live.lights_on_count":"{count} on","live.all_lights_off":"All off","live.playing_now":"Media","live.media_active_count":"{count} active","live.media_playing":"Playing","live.media_paused":"Paused","live.media_on":"On","live.energy_price":"Electricity","live.cheap_now":"Cheap now","live.cheapest_window_now":"Cheapest window now","live.lowest_at":"Lowest {time}","live.cheapest_window_at":"Best {time}","live.blinds":"Blinds","live.blinds_count":"{count} blinds","live.blinds_open_count":"{count} open","live.blinds_all_closed":"All closed","live.heating":"Heating","live.heating_rooms_count":"{count} active","live.cameras":"Cameras","live.cameras_count":"{count} live","live.camera_activity":"Activity detected","live.vehicle_charging":"Charging","live.vehicle_climate_on":"Climate on","live.vehicle_unlocked":"Unlocked","live.vehicle_open":"Open","live.vehicle_eta":"ETA {time}","live.vehicle_eta_distance":"ETA {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Plug in","live.vehicle_plug_in_cheap":"{level}% \xB7 Cheap power","live.vehicles_attention_count":"{count} vehicles","live.preheat_vehicle":"Preheat vehicle","live.preheat_outside":"{temp} outside","live.preheat_before_event":"{temp} \xB7 Before {time}","live.calendar":"Calendar","live.calendar_now":"Now","live.calendar_all_day":"All day","live.calendar_tomorrow":"Tomorrow {time}","live.calendar_tomorrow_all_day":"Tomorrow \xB7 All day","live.calendar_more_today":"+{count} today","live.alert":"Alert","live.alerts_count":"{count} active","live.weather_alert":"Weather warning","live.weather_alerts_count":"{count} warnings","live.weather_level_yellow":"Yellow","live.weather_level_orange":"Orange","live.weather_level_red":"Red","live.perimeter":"Doors & safety","live.perimeter_clear":"All closed","live.perimeter_open":"{count} open","live.presence":"Indoor activity","live.presence_quiet":"Quiet","live.presence_active":"{count} active","live.indoor_air":"Indoor air","live.high_humidity":"{value}% humidity","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Appliances","live.appliances_active_count":"{count} active","live.appliance_running":"Running","live.appliance_cleaning":"Cleaning","live.appliance_mowing":"Mowing","live.appliance_returning":"Returning","live.system":"System","live.low_battery":"Low battery","live.low_battery_single":"{level}% left","live.low_battery_multi":"{count} low \xB7 {level}%","live.updates":"Updates","live.updates_ready":"{count} ready","live.unavailable":"Unavailable","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Check backup","live.system_attention_count":"{count} need attention","toast.action_sent":"Sent: {name}","toast.preheat_sent":"Preheat sent to {name}","toast.turned_on":"Started: {name}","toast.turned_off":"Stopped: {name}","confirm.preheat_vehicle":"Start preheating {name}?"},da:{"card.name":"MJ Hurtigstarter","card.description":"Rammel\xF8se hurtigknapper og dynamisk live-statusgrid i native stil.","empty.no_items":"Ingen hurtighandlinger konfigureret","editor.title":"Titel (valgfrit)","editor.layout":"Layout","editor.card_surface":"Vis kortbaggrund omkring r\xE6kke","editor.wrap_on_desktop":"Ombryd knapper p\xE5 bredere sk\xE6rme","live.active_lights":"Lys","live.lights_on_count":"{count} t\xE6ndt","live.all_lights_off":"Alt slukket","live.playing_now":"Medier","live.media_active_count":"{count} aktive","live.media_playing":"Afspiller","live.media_paused":"Sat p\xE5 pause","live.media_on":"T\xE6ndt","live.energy_price":"Elpris","live.cheap_now":"Billig nu","live.cheapest_window_now":"Billigste vindue nu","live.lowest_at":"Billigst {time}","live.cheapest_window_at":"Bedst {time}","live.blinds":"Gardiner","live.blinds_count":"{count} gardiner","live.blinds_open_count":"{count} \xE5bne","live.blinds_all_closed":"Alle lukket","live.heating":"Varme","live.heating_rooms_count":"{count} aktive","live.cameras":"Kameraer","live.cameras_count":"{count} live","live.camera_activity":"Aktivitet registreret","live.vehicle_charging":"Lader","live.vehicle_climate_on":"Klima t\xE6ndt","live.vehicle_unlocked":"Ul\xE5st","live.vehicle_open":"\xC5ben","live.vehicle_eta":"Ankomst {time}","live.vehicle_eta_distance":"Ankomst {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Tilslut oplader","live.vehicle_plug_in_cheap":"{level}% \xB7 Billig str\xF8m","live.vehicles_attention_count":"{count} biler","live.preheat_vehicle":"Forvarm bil","live.preheat_outside":"{temp} ude","live.preheat_before_event":"{temp} \xB7 F\xF8r {time}","live.calendar":"Kalender","live.calendar_now":"Nu","live.calendar_all_day":"Hele dagen","live.calendar_tomorrow":"I morgen {time}","live.calendar_tomorrow_all_day":"I morgen \xB7 Hele dagen","live.calendar_more_today":"+{count} i dag","live.alert":"Advarsel","live.alerts_count":"{count} aktive","live.weather_alert":"Vejrvarsel","live.weather_alerts_count":"{count} varsler","live.weather_level_yellow":"Gul","live.weather_level_orange":"Orange","live.weather_level_red":"R\xF8d","live.perimeter":"D\xF8re & sikkerhed","live.perimeter_clear":"Alt lukket","live.perimeter_open":"{count} \xE5bne","live.presence":"Indend\xF8rs aktivitet","live.presence_quiet":"Stille","live.presence_active":"{count} aktive","live.indoor_air":"Indeklima","live.high_humidity":"{value}% fugt","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Apparater","live.appliances_active_count":"{count} aktive","live.appliance_running":"Aktiv","live.appliance_cleaning":"Reng\xF8r","live.appliance_mowing":"Klipper","live.appliance_returning":"K\xF8rer hjem","live.system":"System","live.low_battery":"Lavt batteri","live.low_battery_single":"{level}% tilbage","live.low_battery_multi":"{count} lave \xB7 {level}%","live.updates":"Opdateringer","live.updates_ready":"{count} klar","live.unavailable":"Utilg\xE6ngelige","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Tjek backup","live.system_attention_count":"{count} kr\xE6ver fokus","toast.action_sent":"Sendt: {name}","toast.preheat_sent":"Forvarmning sendt til {name}","toast.turned_on":"Startet: {name}","toast.turned_off":"Stoppet: {name}","confirm.preheat_vehicle":"Start forvarmning af {name}?"}},is={neutral:{iconBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",activeBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14)",activeBorder:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.3)",fg:"var(--secondary-text-color)"},primary:{iconBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",activeBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)",fg:"var(--primary-color, #03a9f4)"},amber:{iconBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",activeBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",activeBorder:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.42)",fg:"var(--state-light-active-color, #ffc107)"},green:{iconBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBorder:"rgba(var(--rgb-success-color, 76, 175, 80), 0.42)",fg:"var(--success-color, #4caf50)"},red:{iconBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBorder:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",fg:"var(--error-color, #f44336)"},orange:{iconBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBorder:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",fg:"var(--warning-color, #ff9800)"},blue:{iconBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-info-color, 3, 169, 244), 0.42)",fg:"var(--info-color, #03a9f4)"},purple:{iconBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBorder:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.42)",fg:"var(--purple-color, #ab47bc)"},indigo:{iconBg:"rgba(63, 81, 181, 0.16)",activeBg:"rgba(63, 81, 181, 0.14)",activeBorder:"rgba(92, 107, 192, 0.42)",fg:"var(--indigo-color, #3f51b5)"},teal:{iconBg:"rgba(38, 166, 154, 0.18)",activeBg:"rgba(38, 166, 154, 0.16)",activeBorder:"rgba(38, 166, 154, 0.45)",fg:"#26a69a"}};function Y(i,e="en",t={}){let r=(Aa[e]||Aa.en)[i]??Aa.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Qd(i){return{scene:"mdi:palette-outline",script:"mdi:play-circle-outline",light:"mdi:lightbulb-outline",switch:"mdi:toggle-switch-outline",input_boolean:"mdi:toggle-switch-outline",input_select:"mdi:form-select",button:"mdi:gesture-tap-button",climate:"mdi:thermostat",cover:"mdi:blinds",media_player:"mdi:speaker",vacuum:"mdi:robot-vacuum",camera:"mdi:cctv",calendar:"mdi:calendar"}[i]||"mdi:lightning-bolt-outline"}function ur(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function cr(i,e){return e?.area_id?e.area_id:ur(i,e?.device_id).find(n=>n.area_id)?.area_id||null}function Re(i,e,t){if(!e||t.has(e)||!i?.states?.[e])return!1;let n=i?.entities?.[e];return!(n&&(n.hidden===!0||n.hidden_by!=null||n.disabled_by!=null||n.device_id&&ur(i,n.device_id).some(a=>a.disabled_by!=null)))}function ns(i){if(!i)return;if(typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){window.location.hash!==i&&(window.location.hash=i),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:i},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function dr(i,e,t=3500){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function Xd(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function Jd(i,e){if(e){if(e.startsWith("media_player.")){li(i,i._hass,e,{language:i._config?.language});return}i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}}function Zd(i,e){let t=Number(i);if(Number.isNaN(t))return String(i??"");let n=t.toFixed(2);return e?`${n} ${e}`:n}function wn(i){if(!i)return"";let e=new Date(i);if(Number.isNaN(e.getTime()))return"";let t=String(e.getHours()).padStart(2,"0"),n=String(e.getMinutes()).padStart(2,"0");return`${t}:${n}`}var $a=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._hassThrottleTimerId=null,this._stripOverflowCleanup=null,this._heightAnimTimerId=null,this._prevItemKeys=new Set,this._connectedAtMs=0,this._calendarEventsCache=null,this._calendarFetchInFlight=!1,this._calendarRefreshTimerId=null,this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,this._unavailableExpiryTimerId=null,this._unavailableExpiryTargetAt=0,this._attentionSourceId=tr(),this._onAppForeground=()=>{!document.hidden&&this.isConnected&&this._hass&&this._evaluateAndRender(!1)},this._onAttentionSeen=()=>{this.isConnected&&this._hass&&this._evaluateAndRender(!1)}}connectedCallback(){this._connectedAtMs=Date.now(),this._prevItemKeys=new Set,window.addEventListener("focus",this._onAppForeground),document.addEventListener("visibilitychange",this._onAppForeground),window.addEventListener(Ai,this._onAttentionSeen),this._hass&&this._config&&this._evaluateAndRender(!1)}disconnectedCallback(){this._prevItemKeys=new Set,this._connectedAtMs=0,ir(this._attentionSourceId),window.removeEventListener("focus",this._onAppForeground),document.removeEventListener("visibilitychange",this._onAppForeground),window.removeEventListener(Ai,this._onAttentionSeen),this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this._calendarRefreshTimerId!==null&&(window.clearInterval(this._calendarRefreshTimerId),this._calendarRefreshTimerId=null),this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0,this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=0,this.style.height="",this.style.transition="",this.style.overflow=""}_syncUnavailableExpiryTimer(e){if(!e||e<=0){this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimerId!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimerId=window.setTimeout(()=>{this._unavailableExpiryTimerId=null,this._unavailableExpiryTargetAt=0,!(!this.isConnected||!this._hass)&&this._evaluateAndRender(!1)},t)}_syncMediaPausedExpiryTimer(e){if(!e||e<=0){this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0;return}if(this._mediaPausedExpiryTimerId!==null&&this._mediaPausedExpiryTargetAt===e)return;this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this._mediaPausedExpiryTimerId=window.setTimeout(()=>{this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,!(!this.isConnected||!this._hass)&&this._evaluateAndRender(!1)},t)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"pills",label:"Pills"},{value:"grid",label:"Launcher grid"}]}}},{name:"card_surface",selector:{boolean:{}}},{name:"wrap_on_desktop",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Y(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){let n=t.find(r=>r.startsWith("scene.")||r.startsWith("script."))||t[0]||"";return{title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,items:n?[{entity:n,color:"primary"}]:[]}}setConfig(e){this._config={title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,excluded_entities:[],items:[],...e||{}},this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){if(this._hass=e,!(!this._config||!this.isConnected)){if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{this._hassThrottleTimerId=null,this.isConnected&&this._hass&&this._evaluateAndRender(!1)},200))}}_evaluateAndRender(e=!1){let t=this._resolveItems(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){return this._config.layout==="grid"?2:1}getGridOptions(){return this._config.layout==="grid"?{columns:"full",min_columns:6}:{columns:12,min_columns:6}}_parseCalendarBoundary(e){if(!e)return{timestampMs:Number.NaN,isAllDay:!1};let t=String(e).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t)){let[r,a,o]=t.split("-").map(Number);return{timestampMs:new Date(r,a-1,o,0,0,0,0).getTime(),isAllDay:!0}}return{timestampMs:new Date(t.includes("T")?t:t.replace(" ","T")).getTime(),isAllDay:!1}}_ensureCalendarEventsFresh(e){let t=this._hass;if(!t||typeof t.callWS!="function"||!Array.isArray(e)||e.length===0)return;let n=e.map(u=>{let p=t.states?.[u];return`${u}:${p?.state||""}:${p?.attributes?.message||""}:${p?.attributes?.start_time||""}`}).join("|"),r=Date.now(),a=this._calendarEventsCache&&this._calendarEventsCache.stateDigest===n&&r-this._calendarEventsCache.fetchedAtMs<3e5;if(this._calendarRefreshTimerId===null&&(this._calendarRefreshTimerId=window.setInterval(()=>{this.isConnected&&this._hass&&!document.hidden&&this._evaluateAndRender(!1)},6e4)),a||this._calendarFetchInFlight)return;this._calendarFetchInFlight=!0;let o=new Date(r),s=new Date(o.getFullYear(),o.getMonth(),o.getDate(),0,0,0,0),l=new Date(s.getTime()+48*60*60*1e3),c=u=>String(u).padStart(2,"0"),d=u=>`${u.getFullYear()}-${c(u.getMonth()+1)}-${c(u.getDate())}T${c(u.getHours())}:${c(u.getMinutes())}:${c(u.getSeconds())}`;t.callWS({type:"call_service",domain:"calendar",service:"get_events",service_data:{start_date_time:d(s),end_date_time:d(l)},target:{entity_id:e},return_response:!0}).then(u=>{let p=u?.response||u||{},h=[];for(let m of e){let g=p?.[m],f=Array.isArray(g?.events)?g.events:[];for(let _ of f){let b=String(_?.summary||_?.message||"").trim();if(!b)continue;let v=this._parseCalendarBoundary(_?.start),w=this._parseCalendarBoundary(_?.end);if(Number.isNaN(v.timestampMs))continue;let x=v.isAllDay||w.isAllDay,S=x?v.timestampMs+864e5:v.timestampMs+36e5;h.push({calendarId:m,summary:b,startRaw:_?.start,startMs:v.timestampMs,endMs:Number.isNaN(w.timestampMs)?S:w.timestampMs,isAllDay:x})}}this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:h},this.isConnected&&this._evaluateAndRender(!0)}).catch(()=>{this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:null}}).finally(()=>{this._calendarFetchInFlight=!1})}_resolveDynamicItem(e,t,n){let r=this._hass;if(!r?.states)return null;let a=e.kind;if(a==="active_lights"){let s=(e.entities||[]).filter(c=>Re(r,c,n)).filter(c=>r.states[c]?.state==="on");if(s.length===0)return e.always_show?{name:e.name||Y("live.active_lights",t),subtitle:Y("live.all_lights_off",t),icon:"mdi:lightbulb-outline",color:"neutral",isActive:!1,tapAction:{type:"navigate",navigationPath:e.inactive_navigation_path||"lights"},holdAction:null}:null;let l=e.master_entity&&r.states[e.master_entity]?e.master_entity:s;return{name:e.name||Y("live.active_lights",t),subtitle:Y("live.lights_on_count",t,{count:s.length}),icon:e.icon||"mdi:lightbulb-on",color:"amber",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-lights"},holdAction:{type:"service",performAction:"light.turn_off",target:{entity_id:l}}}}if(a==="active_media"){let o=(e.entities||[]).filter(b=>Re(r,b,n)),s=Date.now(),l=new Map,c=b=>cr(r,r.entities?.[b])||"",d=[];for(let b of o){let v=r.states?.[b];if(!v)continue;let w=v.attributes||{},x=c(b),S=v.state,A=w.device_class==="tv";A&&x&&(l.has(x)||l.set(x,[]),l.get(x).push(String(S||"")));let k=S==="playing",$=S==="buffering",E=S==="paused",T=S==="idle",P=A&&S==="on";if(!k&&!$&&!E&&!T&&!P){Dt(b);continue}let L=At(b),R=w.media_title||w.app_name||A&&w.source||"",C=!!String(R||"").trim(),D=R||((E||T)&&L?L.mediaTitle:""),N=(A?ft(r,b,D):null)?.name||D,F=w.app_name||"",G=w.media_artist||w.media_series_title||"",W=Number(w.media_duration||0),V=!A&&oi({isTv:A,source:w.source||"",mediaTitle:N,appName:F,mediaArtist:G,mediaDuration:W});V&&(Dt(b),Hn(b,s));let J=E,ae=0;if(E||T){let j=si({entityId:b,stateObject:v,isTv:A,isIdleState:T,isTvPassthrough:V,mediaTitle:N,mediaArtist:G,mediaDuration:W,nowMs:s});if(!j.isActive)continue;J=!0,ae=j.pausedExpiresAt}let U=Array.isArray(w.group_members)?w.group_members.filter(j=>typeof j=="string"):[];d.push({entityId:b,areaId:x,isTv:A,isTvOn:P,isPlaying:k,isBuffering:$,isPaused:J,isIdleState:T,hasOwnMediaTitle:C,pausedExpiresAt:ae,isTvPassthrough:V,groupMembers:U,friendlyName:w.friendly_name||b,mediaTitle:N,mediaArtist:G||(J&&L?L.mediaArtist:""),pictureUrl:w.entity_picture_local||w.entity_picture||(J&&L?L.pictureUrl:"")||"",source:w.source||""})}let u=new Map(d.map(b=>[b.entityId,b])),p=new Set;for(let b of d)if(b.groupMembers.length>1){let v=b.groupMembers[0];if(v&&u.has(v))for(let w of b.groupMembers)w!==v&&p.add(w)}for(let b of d){if(p.has(b.entityId)||b.isTv||!b.areaId||!b.isTvPassthrough)continue;let v=l.get(b.areaId);Array.isArray(v)&&v.length>0&&p.add(b.entityId)}On(d,p);let h=[];for(let b of d)p.has(b.entityId)||(jn(b,s),h.push(b));if(h.length===0)return null;let m=h.map(b=>b.entityId),g=Fn(h),f=e.name||Y("live.playing_now",t),_=Y("live.media_active_count",t,{count:h.length});if(h.length===1){let b=h[0];f=b.friendlyName||f,b.mediaTitle?_=b.isPaused?`${Y("live.media_paused",t)} \xB7 ${b.mediaTitle}`:String(b.mediaTitle):b.isPaused?_=Y("live.media_paused",t):b.isTvOn?_=Y("live.media_on",t):_=Y("live.media_playing",t)}return{name:f,subtitle:_,icon:e.icon||"mdi:speaker-play",color:"green",isActive:!0,pausedExpiresAt:g,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-media"},holdAction:{type:"pause_all_media",entityIds:m}}}if(a==="energy_price"){let o=e.entity;if(!o||!r.states[o])return null;let s=r.states[o],l=s.attributes?.unit_of_measurement||"",c=Zd(s.state,l),d=e.price_level_entity,u=d?String(r.states[d]?.state||"").toLowerCase():"",p=e.in_cheapest_window_entity,h=e.cheapest_window_entity,m=!!(p&&r.states[p]?.state==="on")||!!(h&&r.states[h]?.attributes?.is_active_now===!0),f=m?{color:"green",icon:"mdi:leaf",isActive:!0}:{low:{color:"green",icon:"mdi:leaf",isActive:!0},medium:{color:"amber",icon:"mdi:flash",isActive:!1},high:{color:"red",icon:"mdi:flash-alert",isActive:!0},extreme:{color:"purple",icon:"mdi:alert-octagon",isActive:!0}}[u]||{color:"primary",icon:"mdi:flash",isActive:!1},_=Y("live.energy_price",t);if(m)_=Y("live.cheapest_window_now",t);else if(u==="low")_=Y("live.cheap_now",t);else{let v=(h&&r.states[h]?String(r.states[h]?.attributes?.time_window||"").trim():"").match(/(\d{1,2}:\d{2})/);if(v)_=Y("live.cheapest_window_at",t,{time:v[1]});else if(e.remaining_lowest_entity&&r.states[e.remaining_lowest_entity]){let x=String(r.states[e.remaining_lowest_entity]?.attributes?.time_window||"").trim().match(/(\d{1,2}:\d{2})/);x&&(_=Y("live.lowest_at",t,{time:x[1]}))}}return{name:e.name||c,subtitle:_,icon:f.icon,color:f.color,isActive:f.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#energy"},holdAction:{type:"navigate",navigationPath:e.hold_navigation_path||"energy"}}}if(a==="covers"){let o=(e.entities||[]).filter(d=>Re(r,d,n));if(o.length===0)return null;if(o.every(d=>r.states[d]?.attributes?.assumed_state===!0))return{name:e.name||Y("live.blinds",t),subtitle:Y("live.blinds_count",t,{count:o.length}),icon:"mdi:blinds",color:"blue",isActive:!1,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:"cover.close_cover",target:{entity_id:o}}};let l=o.filter(d=>{let u=r.states[d]?.state;return u==="open"||u==="opening"}),c=l.length>0;return{name:e.name||Y("live.blinds",t),subtitle:c?Y("live.blinds_open_count",t,{count:l.length}):Y("live.blinds_all_closed",t),icon:c?"mdi:blinds-open":"mdi:blinds",color:c?"blue":"neutral",isActive:c,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:c?"cover.close_cover":"cover.open_cover",target:{entity_id:c?l:o}}}}if(a==="heating"){let s=(e.entities||[]).filter(l=>Re(r,l,n)).filter(l=>r.states[l]?.attributes?.hvac_action==="heating");return s.length===0?null:{name:e.name||Y("live.heating",t),subtitle:Y("live.heating_rooms_count",t,{count:s.length}),icon:"mdi:fire",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"climate"}}}if(a==="cameras"){let o=(e.entities||[]).filter(h=>Re(r,h,n));if(o.length===0)return Ue("cameras","",this._attentionSourceId),null;let l=(e.detection_entities||[]).filter(h=>Re(r,h,n)).filter(h=>r.states[h]?.state==="on"),c=l.length>0,d=c?l.slice().sort().join(","):"";Ue("cameras",d,this._attentionSourceId);let u=e.navigation_path!==void 0?e.navigation_path:"#cameras",p=e.hold_navigation_path!==void 0?e.hold_navigation_path:"security";return{name:e.name||Y("live.cameras",t),subtitle:c?Y("live.camera_activity",t):Y("live.cameras_count",t,{count:o.length}),icon:"mdi:cctv",color:c?"red":"indigo",isActive:c,attentionKey:c?"cameras":"",attentionFingerprint:d,tapAction:u?{type:"navigate",navigationPath:u}:void 0,holdAction:p?{type:"navigate",navigationPath:p}:void 0}}if(a==="vehicles_attention"){let o=Array.isArray(e.vehicles)?e.vehicles:[],s=Number(e.low_battery_threshold??35),l=e.price_level_entity?String(r.states[e.price_level_entity]?.state||"").toLowerCase():"",c=!!(e.in_cheapest_window_entity&&r.states[e.in_cheapest_window_entity]?.state==="on"),d=l==="low"||c,u=Date.now(),p=6*60*60*1e3,h=[];for(let b of o){let v=b.charging,w=b.climate,x=b.lock,S=b.doors_windows||[],A=b.location,k=b.plug,$=b.battery,E=b.charge_limit_min,T=b.time_to_arrival,P=b.distance_to_arrival,L=v&&Re(r,v,n)&&(r.states[v]?.state==="on"||String(r.states[v]?.state||"").toLowerCase()==="charging"),R=L||k&&Re(r,k,n)&&r.states[k]?.state==="on",C=w&&Re(r,w,n)&&!["off","unavailable","unknown"].includes(r.states[w]?.state),D=x&&Re(r,x,n)&&r.states[x]?.state==="unlocked",H=S.some(V=>Re(r,V,n)&&r.states[V]?.state==="on"),N=A&&r.states[A]?String(r.states[A].state):null,F=N===null||N==="home",G=null;if(!F&&T&&Re(r,T,n)){let V=r.states[T]?.state;if(V&&!["unknown","unavailable","none",""].includes(String(V).toLowerCase())){let J=new Date(V).getTime();if(!Number.isNaN(J)&&J>u&&J-u<=p){let ae=wn(V),U="";if(P&&Re(r,P,n)){let j=Number(r.states[P]?.state),Z=r.states[P]?.attributes?.unit_of_measurement||"km";!Number.isNaN(j)&&j>0&&(U=`${Math.round(j)} ${Z}`)}G=U?Y("live.vehicle_eta_distance",t,{time:ae,distance:U}):Y("live.vehicle_eta",t,{time:ae})}}}let W=null;if(F&&!R&&$&&Re(r,$,n)){let V=Number(r.states[$]?.state),J=E&&r.states[E]?Number(r.states[E].state):NaN,ae=Number.isNaN(J)?s:Math.max(s,J);!Number.isNaN(V)&&V>0&&V<ae&&(W=Math.round(V))}H?h.push({vehicleSpec:b,reason:Y("live.vehicle_open",t),color:"red",lockId:null}):D?h.push({vehicleSpec:b,reason:Y("live.vehicle_unlocked",t),color:"orange",lockId:x}):L?h.push({vehicleSpec:b,reason:Y("live.vehicle_charging",t),color:"green",lockId:null}):C?h.push({vehicleSpec:b,reason:Y("live.vehicle_climate_on",t),color:"blue",lockId:null}):G?h.push({vehicleSpec:b,reason:G,color:"indigo",lockId:null}):W!==null&&h.push({vehicleSpec:b,reason:Y(d?"live.vehicle_plug_in_cheap":"live.vehicle_plug_in",t,{level:W}),color:d?"green":"amber",lockId:null})}if(h.length===0)return Ue("vehicles_attention","",this._attentionSourceId),null;let g=h.filter(b=>b.color==="red"||b.color==="orange").map(b=>`${b.vehicleSpec.slug}:${b.color}:${b.reason}`).sort().join("|");Ue("vehicles_attention",g,this._attentionSourceId);let f=h[0],_=h.length===1;return{name:_?f.vehicleSpec.name:Y("live.vehicles_attention_count",t,{count:h.length}),subtitle:_?f.reason:h.map(b=>b.reason).join(" \xB7 "),icon:f.vehicleSpec.icon||"mdi:car-electric",color:f.color,isActive:!0,attentionKey:g?"vehicles_attention":"",attentionFingerprint:g,tapAction:{type:"navigate",navigationPath:_?`vehicle_${f.vehicleSpec.slug}`:"vehicles"},holdAction:_&&f.lockId?{type:"service",performAction:"lock.lock",target:{entity_id:f.lockId}}:void 0}}if(a==="vehicle_preheat"){let o=e.weather_entity,s=Number(e.temp_threshold??5),l=o?r.states[o]:null,c=Number(l?.attributes?.temperature);if(!l||Number.isNaN(c)||c>=s)return null;let d=(T,P)=>{let L=String(T||"").match(/^(\d{1,2}):(\d{2})$/);return L?Number(L[1])*60+Number(L[2]):P},u=new Date,p=u.getHours()*60+u.getMinutes(),h=d(e.morning_start,5*60+30),m=d(e.morning_end,9*60+30),g=p>=h&&p<=m,f=Number(e.calendar_window_minutes??90)*60*1e3,_=(e.calendar_entities||[]).filter(T=>Re(r,T,n)),b=u.getTime(),v=null,w=1/0;for(let T of _){let P=r.states[T];if(!P||P.attributes?.all_day===!0)continue;let L=String(P.attributes?.start_time||"");if(!L||L.length<=10)continue;let R=new Date(L).getTime();if(!Number.isNaN(R)&&R>=b&&R-b<=f&&R<w){w=R;let C=new Date(R);v=`${String(C.getHours()).padStart(2,"0")}:${String(C.getMinutes()).padStart(2,"0")}`}}if(!g&&!v)return null;let x=Number(e.preheat_cooldown_minutes??15),A=(Array.isArray(e.vehicles)?e.vehicles:[]).filter(T=>{if(!!!(T.climate&&Re(r,T.climate,n)||T.preheat_button&&Re(r,T.preheat_button,n)))return!1;let L=T.climate?r.states[T.climate]?.state:null;return L&&!["off","unavailable","unknown"].includes(L)||T.hvac_binary&&r.states[T.hvac_binary]?.state==="on"||T.preheat_button&&Xd(r.states[T.preheat_button]?.state,x)?!1:T.location&&r.states[T.location]?r.states[T.location].state==="home":!0});if(A.length===0)return null;let k=l.attributes?.temperature_unit||"\xB0C",$=`${Number(c.toFixed(1))} ${k}`,E;if(A.length===1){let T=A[0],P=Y("confirm.preheat_vehicle",t,{name:T.name});T.preheat_button&&r.states[T.preheat_button]?E={type:"service",performAction:"button.press",target:{entity_id:T.preheat_button},confirmationText:P,toastMessage:Y("toast.preheat_sent",t,{name:T.name})}:E={type:"service",performAction:"climate.turn_on",target:{entity_id:T.climate},confirmationText:P,toastMessage:Y("toast.preheat_sent",t,{name:T.name})}}else E={type:"navigate",navigationPath:e.navigation_path||"#vehicle-preheat"};return{name:A.length===1?`${Y("live.preheat_vehicle",t)} \xB7 ${A[0].name}`:Y("live.preheat_vehicle",t),subtitle:v?Y("live.preheat_before_event",t,{temp:$,time:v}):Y("live.preheat_outside",t,{temp:$}),icon:"mdi:car-defrost-front",color:"blue",isActive:!0,tapAction:E,holdAction:{type:"navigate",navigationPath:"vehicles"}}}if(a==="calendar"){let o=(e.entities||[]).filter(m=>Re(r,m,n));if(o.length===0)return null;this._ensureCalendarEventsFresh(o);let s=Date.now(),l=new Date(s),c=new Date(l.getFullYear(),l.getMonth(),l.getDate(),0,0,0,0).getTime(),d=c+864e5,u=18*60*60*1e3,p=Array.isArray(this._calendarEventsCache?.events)?this._calendarEventsCache.events:null,h=null;if(p!==null){let m=[],g=[],f=[],_=[];for(let w of p)if(w.isAllDay)w.startMs<=c&&w.endMs>c?f.push(w):w.startMs>=d&&w.startMs-s<=u&&_.push(w);else{if(w.endMs<=s)continue;w.startMs<=s&&w.endMs>s?m.push(w):w.startMs>s&&w.startMs<d?g.push(w):w.startMs>=d&&w.startMs-s<=u&&_.push(w)}m.sort((w,x)=>w.endMs-x.endMs||w.startMs-x.startMs),g.sort((w,x)=>w.startMs-x.startMs),_.sort((w,x)=>(w.isAllDay===x.isAllDay?0:w.isAllDay?1:-1)||w.startMs-x.startMs);let b=m.length+g.length+f.length,v=b>1?` \xB7 ${Y("live.calendar_more_today",t,{count:b-1})}`:"";if(m.length>0)h={message:m[0].summary,subtitle:`${Y("live.calendar_now",t)}${v}`,isActive:!0};else if(g.length>0){let w=g[0],x=wn(w.startRaw);h={message:w.summary,subtitle:`${x}${v}`,isActive:!1}}else if(f.length>0)h={message:f[0].summary,subtitle:`${Y("live.calendar_all_day",t)}${v}`,isActive:!0};else if(_.length>0){let w=_[0],x=w.isAllDay?Y("live.calendar_tomorrow_all_day",t):Y("live.calendar_tomorrow",t,{time:wn(w.startRaw)});h={message:w.summary,subtitle:x,isActive:!1}}}else{let m=null,g=null,f=null;for(let _ of o){let b=r.states[_];if(!b)continue;let v=b.attributes?.message,w=b.attributes?.start_time,x=b.attributes?.all_day===!0;if(b.state==="on"&&v){x?g||(g={message:v,subtitle:Y("live.calendar_all_day",t),isActive:!0}):m||(m={message:v,subtitle:Y("live.calendar_now",t),isActive:!0});continue}if(v&&w){let S=this._parseCalendarBoundary(w),A=S.timestampMs;if(!Number.isNaN(A)&&A>=s&&A-s<=u&&(!f||A<f.startMs)){let k=A>=d,$=x||S.isAllDay,E=k?$?Y("live.calendar_tomorrow_all_day",t):Y("live.calendar_tomorrow",t,{time:wn(w)}):$?Y("live.calendar_all_day",t):wn(w);f={message:v,subtitle:E,startMs:A,isActive:!1}}}}h=m||(f&&f.startMs<d?f:null)||g||f}return h?{name:h.message,subtitle:h.subtitle||Y("live.calendar",t),icon:"mdi:calendar-clock",color:"indigo",isActive:h.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"calendar"}}:null}if(a==="security_perimeter"){let o=(e.entities||[]).filter(c=>Re(r,c,n));if(o.length===0)return null;let s=o.filter(c=>{let d=r.states[c]?.state;return d==="on"||d==="unlocked"||d==="open"}),l=s.length>0;return{name:e.name||Y("live.perimeter",t),subtitle:l?Y("live.perimeter_open",t,{count:s.length}):Y("live.perimeter_clear",t),icon:l?"mdi:shield-alert":"mdi:shield-check",color:l?"red":"green",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="security_presence"){let o=(e.entities||[]).filter(c=>Re(r,c,n));if(o.length===0)return null;let s=o.filter(c=>r.states[c]?.state==="on"),l=s.length>0;return{name:e.name||Y("live.presence",t),subtitle:l?Y("live.presence_active",t,{count:s.length}):Y("live.presence_quiet",t),icon:l?"mdi:motion-sensor":"mdi:motion-sensor-off",color:l?"amber":"neutral",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="indoor_air"){let o=(e.entities||[]).filter(f=>Re(r,f,n));if(o.length===0)return null;let s=Number(e.pm25_threshold??25),l=Number(e.co2_threshold??1e3),c=Number(e.humidity_threshold??72),d=(e.fan_entities||[]).filter(f=>Re(r,f,n)),u=null;for(let f of o){let _=r.states[f],b=Number(_?.state);if(Number.isNaN(b))continue;let v=String(_.attributes?.device_class||"").toLowerCase(),w=0,x="",S="mdi:air-filter",A="orange";if(v==="pm25"&&b>=s?(w=3+b/s,x=Y("live.high_pm25",t,{value:Math.round(b)}),S="mdi:air-filter",A=b>=s*2?"red":"orange"):v==="carbon_dioxide"&&b>=l?(w=3+b/l,x=Y("live.high_co2",t,{value:Math.round(b)}),S="mdi:molecule-co2",A=b>=l*1.5?"red":"orange"):v==="aqi"&&b>=100?(w=3+b/100,x=Y("live.high_aqi",t,{value:Math.round(b)}),S="mdi:air-filter",A=b>=150?"red":"orange"):v==="humidity"&&b>=c&&(w=1+b/c,x=Y("live.high_humidity",t,{value:Math.round(b)}),S="mdi:water-percent-alert",A=b>=c+10?"orange":"blue"),w>0&&(!u||w>u.severity)){let k=r.entities?.[f],$=cr(r,k),E=$&&r.areas?.[$]?.name||"";u={sensorId:f,areaId:$,name:E||_.attributes?.friendly_name||Y("live.indoor_air",t),subtitle:x,icon:S,color:A,severity:w}}}if(!u)return Ue("indoor_air","",this._attentionSourceId),ha("indoor_air:"),null;let p=u.color==="red"||u.color==="orange",h=p?`${u.sensorId}:${u.color}`:"",m=u.areaId?`indoor_air:${u.areaId}`:"indoor_air";Ue("indoor_air",h,this._attentionSourceId),ha("indoor_air:",p&&u.areaId?m:""),u.areaId&&Ue(m,h,this._attentionSourceId);let g=null;return u.areaId&&(g=d.find(f=>cr(r,r.entities?.[f])===u.areaId&&r.states[f]?.state==="off")||null),{name:u.name,subtitle:u.subtitle,icon:u.icon,color:u.color,isActive:!0,attentionKey:p?m:"",attentionFingerprint:h,tapAction:u.areaId?{type:"navigate",navigationPath:`room_${u.areaId}`}:{type:"more-info",entityId:u.sensorId},holdAction:g?{type:"service",performAction:"fan.turn_on",target:{entity_id:g},toastMessage:Y("toast.turned_on",t,{name:r.states[g]?.attributes?.friendly_name||g})}:{type:"more-info",entityId:u.sensorId}}}if(a==="active_appliances"){let o=(e.entities||[]).filter(u=>Re(r,u,n));if(o.length===0)return null;let s=[];for(let u of o){let p=u.split(".")[0],h=r.states[u],m=String(h?.state||"").toLowerCase();if(!(p==="fan"&&m==="on"||p==="vacuum"&&["cleaning","returning"].includes(m)||p==="lawn_mower"&&["mowing","returning"].includes(m)))continue;let f=r.entities?.[u],_=cr(r,f),b="live.appliance_running";m==="cleaning"?b="live.appliance_cleaning":m==="mowing"?b="live.appliance_mowing":m==="returning"&&(b="live.appliance_returning");let v="mdi:air-purifier";p==="vacuum"?v="mdi:robot-vacuum":p==="lawn_mower"&&(v="mdi:robot-mower"),s.push({entityId:u,domain:p,areaId:_,name:h.attributes?.friendly_name||u,icon:h.attributes?.icon||v,subtitle:Y(b,t)})}if(s.length===0)return null;let l=s[0],c=s.length===1,d;return c&&(d={type:"service",performAction:l.domain==="fan"?"fan.turn_off":l.domain==="vacuum"?"vacuum.return_to_base":"lawn_mower.dock",target:{entity_id:l.entityId},toastMessage:Y("toast.turned_off",t,{name:l.name})}),{name:c?l.name:Y("live.appliances",t),subtitle:c?l.subtitle:Y("live.appliances_active_count",t,{count:s.length}),icon:l.icon,color:"teal",isActive:!0,tapAction:c&&l.areaId?{type:"navigate",navigationPath:`room_${l.areaId}`}:c?{type:"more-info",entityId:l.entityId}:{type:"navigate",navigationPath:"climate"},holdAction:d}}if(a==="system_attention"){let o=Number(e.low_battery_threshold??20),s=e.show_updates!==!1,l=e.show_unavailable!==!1,c=vt(e),d=Date.now(),u=kt(r,e),p=new Set(e.excluded_devices||[]),h=new Set(e.excluded_areas||[]),m=new Set(e.excluded_labels||[]),g=0,f=100,_=0,b=0,v=0,w=!1;for(let[$,E]of Object.entries(r.states||{})){if(n.has($))continue;let T=r.entities?.[$];if(T&&(T.hidden===!0||T.hidden_by!=null||T.disabled_by!=null))continue;let P=ur(r,T?.device_id);if(P.some(D=>D.disabled_by!=null||p.has(D.id)))continue;let L=T?.area_id||P.find(D=>D.area_id)?.area_id||null;if(L&&h.has(L)||m.size>0&&[...Array.isArray(T?.labels)?T.labels:[],...P.flatMap(H=>Array.isArray(H.labels)?H.labels:[])].some(H=>m.has(H)))continue;let R=E?.state,C=E?.attributes?.device_class;if(l&&R==="unavailable"&&!St($,T,E,P,u)){let D=wt(E,c,d);D.isEligible?b+=1:D.expiresAtMs&&(v===0||D.expiresAtMs<v)&&(v=D.expiresAtMs)}if(s&&$.startsWith("update.")&&R==="on"&&(_+=1),$.startsWith("sensor.")&&C==="battery"){let D=Number(R);!Number.isNaN(D)&&D<=o&&(g+=1,D<f&&(f=Math.round(D)))}else $.startsWith("binary_sensor.")&&C==="battery"&&R==="on"&&(g+=1,f=Math.min(f,o));$.startsWith("sensor.")&&$.includes("backup")&&$.includes("manager_state")&&R==="error"&&(w=!0)}this._syncUnavailableExpiryTimer(v);let x=(g>0?1:0)+(_>0?1:0)+(b>0?1:0)+(w?1:0);if(x===0)return Ue("system_attention","",this._attentionSourceId),null;let S=g>0||w||b>0,A=S?`bat:${g}|unavail:${b}|bak:${w?1:0}`:"";if(Ue("system_attention",A,this._attentionSourceId),x===1)return g>0?{name:Y("live.low_battery",t),subtitle:g===1?Y("live.low_battery_single",t,{level:f}):Y("live.low_battery_multi",t,{count:g,level:f}),icon:"mdi:battery-alert",color:"red",isActive:!0,attentionKey:"system_attention",attentionFingerprint:A,tapAction:{type:"navigate",navigationPath:"system_batteries"},holdAction:{type:"navigate",navigationPath:"system"}}:_>0?{name:Y("live.updates",t),subtitle:Y("live.updates_ready",t,{count:_}),icon:"mdi:update",color:"blue",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_updates"},holdAction:{type:"navigate",navigationPath:"system"}}:b>0?{name:Y("live.unavailable",t),subtitle:Y("live.unavailable_count",t,{count:b}),icon:"mdi:cloud-off-outline",color:"orange",isActive:!0,attentionKey:"system_attention",attentionFingerprint:A,tapAction:{type:"navigate",navigationPath:"system_unavailable"},holdAction:{type:"navigate",navigationPath:"system"}}:{name:Y("live.backup_issue",t),subtitle:Y("live.backup_error",t),icon:"mdi:cloud-alert-outline",color:"red",isActive:!0,attentionKey:"system_attention",attentionFingerprint:A,tapAction:{type:"navigate",navigationPath:"/config/backup"}};let k=g+_+b+(w?1:0);return{name:Y("live.system",t),subtitle:Y("live.system_attention_count",t,{count:k}),icon:"mdi:alert-circle-outline",color:g>0||w?"red":"orange",isActive:!0,attentionKey:S?"system_attention":"",attentionFingerprint:A,tapAction:{type:"navigate",navigationPath:"system"}}}if(a==="alerts"){let s=(e.entities||[]).filter(p=>Re(r,p,n)).filter(p=>r.states[p]?.state==="on");if(s.length===0)return Ue("alerts","",this._attentionSourceId),null;let l=s.slice().sort().join(",");Ue("alerts",l,this._attentionSourceId);let c=s.length===1?s[0]:null,d=Y("live.alert",t),u=Y("live.alerts_count",t,{count:s.length});if(c){let p=r.entities?.[c],h=ur(r,p?.device_id),m=p?.area_id||h.find(_=>_.area_id)?.area_id||null,g=m&&r.areas?.[m]?.name?r.areas[m].name:"",f=r.states[c]?.attributes?.friendly_name||Y("live.alert",t);d=f,g&&!f.toLowerCase().includes(g.toLowerCase())&&(u=g)}return{name:d,subtitle:u,icon:"mdi:alert-circle",color:"red",isActive:!0,attentionKey:"alerts",attentionFingerprint:l,tapAction:c?{type:"more-info",entityId:c}:{type:"navigate",navigationPath:e.navigation_path||"security"}}}if(a==="weather_alerts"){let o=Gi(r,{home_weather_entity:e.home_weather_entity||null,locations:e.locations||[],home_alert_min_level:e.min_level||"yellow",excluded_entities:e.excluded_entities||this._config.excluded_entities||[],excluded_labels:e.excluded_labels||[],vehicle_label:e.vehicle_label||"vehicle"});if(o.warnings.length===0)return Ue("weather_alerts","",this._attentionSourceId),null;let s=Vi(o);Ue("weather_alerts",s,this._attentionSourceId);let l=o.warnings[0],c=yn(o.highestLevel),d=Y(`live.weather_level_${o.highestLevel}`,t),u=l.regionName||l.locationName||"",p=Y("live.weather_alert",t),h="";if(o.warnings.length===1)p=l.event||l.headline||p,h=[u,d].filter(Boolean).join(" \xB7 ");else{let m=Y("live.weather_alerts_count",t,{count:o.warnings.length});h=[u,m].filter(Boolean).join(" \xB7 ")}return{name:p,subtitle:h,icon:or(l.type,o.highestLevel),color:c.launcherColor,isActive:!0,attentionKey:"weather_alerts",attentionFingerprint:s,tapAction:{type:"navigate_weather",navigationPath:e.navigation_path||"#weather",weatherEntityId:o.targetLocationEntityId},holdAction:{type:"navigate_weather",navigationPath:e.hold_navigation_path||"weather",weatherEntityId:o.targetLocationEntityId}}}return null}_resolveItems(){let e=Array.isArray(this._config.items)?this._config.items:[],t=this._hass,n=oe(this._config,t),r=new Set(this._config.excluded_entities||[]),a=[];for(let s=0;s<e.length;s+=1){let l=e[s];if(!l)continue;if(typeof l=="object"&&l.kind){let w=this._resolveDynamicItem(l,n,r);w&&a.push({index:a.length,itemKey:`${l.kind}:${l.entity||s}`,...w});continue}let c=typeof l=="string"?{entity:l}:{...l||{}},d=c.entity||null;if(d&&t?.states&&!Re(t,d,r))continue;let u=d?t?.states?.[d]:null,p=d?d.split(".")[0]:"",h=c.name||u?.attributes?.friendly_name||d||`Action ${s+1}`,m=c.icon||u?.attributes?.icon||Qd(p),g=!!(u&&(u.state==="on"||u.state==="playing"||u.state==="open"||c.active_state&&u.state===c.active_state)),f=p==="scene"?"purple":p==="light"?"amber":"primary",_=c.color||f,b;c.navigation_path?b={type:"navigate",navigationPath:c.navigation_path}:c.perform_action?b={type:"service",performAction:c.perform_action,target:c.target||null,data:c.data||null}:c.select_option&&d?b={type:"service",performAction:`${p}.select_option`,target:{entity_id:d},data:{option:c.select_option}}:d&&(b={type:"entity_default",entityId:d,domain:p,label:h});let v;c.hold_navigation_path?v={type:"navigate",navigationPath:c.hold_navigation_path}:c.hold_perform_action?v={type:"service",performAction:c.hold_perform_action,target:c.hold_target||null,data:c.hold_data||null}:d&&(v={type:"more-info",entityId:d}),a.push({index:a.length,itemKey:d||c.navigation_path||`static:${s}`,entityId:d,domain:p,name:h,subtitle:c.subtitle||"",icon:m,color:_,isActive:g,tapAction:b,holdAction:v})}let o=a.reduce((s,l)=>l.pausedExpiresAt>0&&(s===0||l.pausedExpiresAt<s)?l.pausedExpiresAt:s,0);this._syncMediaPausedExpiryTimer(o);for(let s of a)s.attentionKey&&s.attentionFingerprint?s.hasUnseenAttention=!nr(s.attentionKey,s.attentionFingerprint):s.hasUnseenAttention=!1;return a}_serializeActionDigest(e){if(!e)return"";let t=e.target?.entity_id?Array.isArray(e.target.entity_id)?e.target.entity_id.join(","):String(e.target.entity_id):"",n=Array.isArray(e.entityIds)?e.entityIds.join(","):"";return[e.type||"",e.navigationPath||"",e.weatherEntityId||"",e.entityId||"",e.performAction||"",t,n].join("~")}_computeSignature(e=null){let t=oe(this._config,this._hass),r=(Array.isArray(e)?e:this._resolveItems()).map(a=>`${a.index}:${a.name}:${a.subtitle||""}:${a.color}:${a.icon}:${a.isActive?1:0}:${a.hasUnseenAttention?1:0}:${this._serializeActionDigest(a.tapAction)}:${this._serializeActionDigest(a.holdAction)}`).join("|");return`${t}#${this._config.layout}#${this._config.card_surface?1:0}#${r}`}_runAction(e,t="light"){if(e){if(O(t),e.type==="navigate"){ns(e.navigationPath);return}if(e.type==="navigate_weather"){e.weatherEntityId&&rr(e.weatherEntityId,{targetMode:"any",ttlMs:5e3}),ns(e.navigationPath);return}if(e.type==="more-info"){Jd(this,e.entityId);return}if(this._hass){if(e.type==="pause_all_media"){let n=e.entityIds||[],r=[],a=[];for(let o of n){let s=this._hass.states?.[o];s?.attributes?.device_class==="tv"&&s.state==="on"?r.push(o):a.push(o)}if(a.length>0){let o=Date.now();for(let s of a)ai(s,o,"");this._hass.callService("media_player","media_pause",{entity_id:a})}r.length>0&&this._hass.callService("media_player","turn_off",{entity_id:r});return}if(e.type==="service"&&e.performAction){if(e.confirmationText){Ut(this,{action:"perform-action",perform_action:e.performAction,...e.target?{target:e.target}:{},...e.data?{data:e.data}:{},confirmation:{text:e.confirmationText}});return}let[n,r]=String(e.performAction).split(".");n&&r&&(this._hass.callService(n,r,{...e.target?e.target:{},...e.data?e.data:{}}),e.toastMessage&&dr(this,e.toastMessage,4e3));return}if(e.type==="entity_default"&&e.entityId){let n=e.domain,r=oe(this._config,this._hass),a=e.label||this._hass.states?.[e.entityId]?.attributes?.friendly_name||e.entityId;n==="scene"?(this._hass.callService("scene","turn_on",{entity_id:e.entityId}),dr(this,Y("toast.action_sent",r,{name:a}),3e3)):n==="script"?(this._hass.callService("script","turn_on",{entity_id:e.entityId}),dr(this,Y("toast.action_sent",r,{name:a}),3e3)):n==="button"?(this._hass.callService("button","press",{entity_id:e.entityId}),dr(this,Y("toast.action_sent",r,{name:a}),3e3)):this._hass.callService("homeassistant","toggle",{entity_id:e.entityId})}}}}_bindInteractionHandlers(e){this.shadowRoot.querySelectorAll("[data-item-index]").forEach(t=>{let n=Number(t.getAttribute("data-item-index")),r=e[n];if(!r)return;let a=!1,o=0,s=0,l=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};t.addEventListener("pointerdown",c=>{c.button!==0||!r.holdAction||(a=!1,o=c.clientX,s=c.clientY,l(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,a=!0,r.attentionKey&&r.attentionFingerprint&&ui(r.attentionKey,r.attentionFingerprint),this._runAction(r.holdAction,"medium")},520))}),t.addEventListener("pointermove",c=>{this._holdTimerId!==null&&(Math.abs(c.clientX-o)>10||Math.abs(c.clientY-s)>10)&&l()}),t.addEventListener("pointerup",l),t.addEventListener("pointercancel",l),t.addEventListener("pointerleave",l),t.addEventListener("contextmenu",c=>{r.holdAction&&c.preventDefault()}),t.addEventListener("click",c=>{if(a){c.preventDefault(),c.stopPropagation(),a=!1;return}r.attentionKey&&r.attentionFingerprint&&ui(r.attentionKey,r.attentionFingerprint),this._runAction(r.tapAction,"light")})})}_render(e=null){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let t=this.isConnected?this.getBoundingClientRect().height:0,n=this._prevItemKeys,r=Array.isArray(e)?e:this._resolveItems(),a=this._config.layout==="grid",o=this._config.card_surface===!0;if(this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this.style.transition="",this.style.height="",this.style.overflow="",r.length===0){this._prevItemKeys=new Set,this.style.display="none",this.shadowRoot.innerHTML="";return}this.style.display="block";let s=this._connectedAtMs>0&&Date.now()-this._connectedAtMs>1e3,l=r.map(h=>{let m=is[h.color]||is.primary,g=h.isActive?`background: ${m.activeBg}; border-color: ${m.activeBorder};`:"",f=`color: ${m.fg};`,b=s&&n.size>0&&h.itemKey&&!n.has(h.itemKey)?"tile-enter":"",v=h.hasUnseenAttention?"tile-attention":"",w=h.hasUnseenAttention?`--mj-attention-ring: ${m.activeBorder};`:"";if(a){let x=`background: ${m.iconBg}; color: ${m.fg};`,S=h.subtitle?`<span class="grid-subtitle">${y(h.subtitle)}</span>`:"";return`
            <button
              type="button"
              class="launcher-tile ${h.isActive?"active":""} ${b} ${v}"
              data-item-index="${h.index}"
              style="${g}${w}"
              aria-pressed="${h.isActive?"true":"false"}"
            >
              <span class="tile-icon-badge" style="${x}">
                <ha-icon icon="${y(h.icon)}"></ha-icon>
              </span>
              <span class="tile-text">
                <span class="grid-title">${y(h.name)}</span>
                ${S}
              </span>
            </button>
          `}return`
          <button
            type="button"
            class="launcher-pill ${h.isActive?"active":""} ${b}"
            data-item-index="${h.index}"
            style="${g}"
            aria-pressed="${h.isActive?"true":"false"}"
          >
            <ha-icon icon="${y(h.icon)}" style="${f}"></ha-icon>
            <span class="pill-label">${y(h.name)}</span>
          </button>
        `}).join("");this._prevItemKeys=new Set(r.map(h=>h.itemKey).filter(Boolean));let c=this._config.title?`<div class="launcher-title">${y(this._config.title)}</div>`:"",d=a?"launcher-grid":`pill-strip ${this._config.wrap_on_desktop!==!1?"wrap-desktop":""}`,u=`
      ${c}
      <div class="${d}">
        ${l}
      </div>
    `;this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          container-type: inline-size;
        }
        ha-card {
          padding: 10px 12px;
          box-sizing: border-box;
        }
        .frameless-wrapper {
          padding: 2px 0;
          box-sizing: border-box;
        }
        .launcher-title {
          font-size: 12px;
          font-weight: 500;
          color: var(--secondary-text-color);
          margin-bottom: 8px;
          padding-left: 2px;
        }

        /* Frameless floating pills */
        .pill-strip {
          display: flex;
          flex-wrap: nowrap;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          padding: 1px 0;
        }
        .pill-strip::-webkit-scrollbar {
          display: none;
        }
        .pill-strip.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .pill-strip.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .pill-strip.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        @container (min-width: 520px) {
          .pill-strip.wrap-desktop {
            flex-wrap: wrap;
            overflow-x: visible;
          }
        }
        .launcher-pill {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          border-radius: 999px;
          height: 36px;
          padding: 0 14px 0 11px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .launcher-pill:hover {
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 92%, var(--primary-text-color) 8%);
        }
        .launcher-pill:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .launcher-pill:active {
          transform: scale(0.96);
        }
        .launcher-pill ha-icon {
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }

        /* Responsive native launcher grid (auto-fill prevents single active tiles from stretching full-width) */
        .launcher-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        @container (min-width: 520px) {
          .launcher-grid {
            grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
          }
        }
        .launcher-tile {
          appearance: none;
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 60px;
          padding: 10px 12px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 160ms ease, border-color 160ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
          min-width: 0;
        }
        .launcher-tile:hover {
          filter: brightness(1.04);
        }
        .launcher-tile:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .launcher-tile:active {
          transform: scale(0.97);
        }
        .tile-enter {
          animation: mjLauncherTileEnter 220ms cubic-bezier(0.2, 0, 0, 1) backwards;
        }
        @keyframes mjLauncherTileEnter {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .tile-attention .tile-icon-badge {
          position: relative;
        }
        .tile-attention .tile-icon-badge::after {
          content: "";
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          border: 2px solid var(--mj-attention-ring, rgba(255, 152, 0, 0.55));
          pointer-events: none;
          animation: mjAttentionPulse 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes mjAttentionPulse {
          0%, 100% {
            opacity: 0.15;
            transform: scale(1);
          }
          45% {
            opacity: 0.78;
            transform: scale(1.16);
          }
          75% {
            opacity: 0;
            transform: scale(1.24);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .tile-attention .tile-icon-badge::after,
          .tile-enter {
            animation: none;
          }
        }
        .tile-icon-badge {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .tile-icon-badge ha-icon {
          --mdc-icon-size: 20px;
        }
        .tile-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .grid-title {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .grid-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.25;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      </style>
      ${o?`<ha-card>${u}</ha-card>`:`<div class="frameless-wrapper">${u}</div>`}
    `;let p=this.shadowRoot.querySelector(".pill-strip");if(p&&(this._stripOverflowCleanup=ut(p)),this._bindInteractionHandlers(r),s&&t>0&&this.isConnected){let h=this.getBoundingClientRect().height;h>0&&Math.abs(h-t)>4&&(this.style.height=`${t}px`,this.style.overflow="hidden",this.offsetHeight,this.style.transition="height 260ms cubic-bezier(0.2, 0, 0, 1)",this.style.height=`${h}px`,this._heightAnimTimerId=window.setTimeout(()=>{this._heightAnimTimerId=null,this.style.transition="",this.style.height="",this.style.overflow=""},280))}}};customElements.get("mj-quick-launcher-card")||customElements.define("mj-quick-launcher-card",$a);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-quick-launcher-card")||window.customCards.push({type:"mj-quick-launcher-card",name:"MJ Quick launcher",description:"Native-look frameless quick launcher pills and dynamic live status grid.",preview:!0});var Ma={en:{"card.name":"MJ Scene card","card.description":"Native scene card with live extracted light-color gradient and palette dots.","meta.lights_count":"{count} lights","meta.activated":"Activated","toast.activated":"Scene activated: {name}","editor.entity":"Scene entity","editor.name":"Name (optional)","editor.subtitle":"Subtitle (optional)","editor.icon":"Icon (optional)"},da:{"card.name":"MJ Scenekort","card.description":"Scenekort i native stil med automatisk farvegradient og farvepalet fra scenens lys.","meta.lights_count":"{count} lys","meta.activated":"Aktiveret","toast.activated":"Scene aktiveret: {name}","editor.entity":"Scene-entitet","editor.name":"Navn (valgfrit)","editor.subtitle":"Undertitel (valgfrit)","editor.icon":"Ikon (valgfrit)"}},ls="mj_scene_palettes_v2",rs=100,kn=new Map,hr=new Map,pr=null,xn=[[156,39,176],[92,107,192]];function mr(i,e="en",t={}){let r=(Ma[e]||Ma.en)[i]??Ma.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function eu(i){let e=Math.max(1500,Math.min(8e3,Number(i)||3e3))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[Math.round(Math.max(0,Math.min(255,t))),Math.round(Math.max(0,Math.min(255,n))),Math.round(Math.max(0,Math.min(255,r)))]}function tu(i,e){let t=(Number(i)%360+360)%360,n=Math.max(0,Math.min(100,Number(e)))/100,r=1,a=r*n,o=a*(1-Math.abs(t/60%2-1)),s=r-a,l=0,c=0,d=0;return t<60?[l,c,d]=[a,o,0]:t<120?[l,c,d]=[o,a,0]:t<180?[l,c,d]=[0,a,o]:t<240?[l,c,d]=[0,o,a]:t<300?[l,c,d]=[o,0,a]:[l,c,d]=[a,0,o],[Math.round((l+s)*255),Math.round((c+s)*255),Math.round((d+s)*255)]}function as(i){if(!i||i.state!=="on")return null;let e=i.rgb_color;if(Array.isArray(e)&&e.length===3)return[Number(e[0]),Number(e[1]),Number(e[2])];let t=i.hs_color;if(Array.isArray(t)&&t.length===2)return tu(t[0],t[1]);let n=i.color_temp_kelvin;return n!=null&&!Number.isNaN(Number(n))?eu(n):[255,193,7]}function os(i){return Math.max(i[0],i[1],i[2])-Math.min(i[0],i[1],i[2])}function iu(i,e){return Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2])}function ss(i,e=4){let t=[...i].sort((r,a)=>os(a)-os(r)),n=[];for(let r of t)if(!n.some(a=>iu(a,r)<46)&&(n.push(r),n.length>=e))break;return n}function ct(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function nu(i){let e=i&&i.length>0?i:xn;return e.length===1?`radial-gradient(circle at 18% 20%, ${ct(e[0],.28)} 0%, ${ct(e[0],.08)} 60%, transparent 100%)`:e.length===2?[`radial-gradient(circle at 12% 18%, ${ct(e[0],.3)} 0%, transparent 65%)`,`radial-gradient(circle at 88% 82%, ${ct(e[1],.28)} 0%, transparent 65%)`,`linear-gradient(135deg, ${ct(e[0],.14)} 0%, ${ct(e[1],.14)} 100%)`].join(", "):e.length===3?[`radial-gradient(circle at 12% 18%, ${ct(e[0],.3)} 0%, transparent 58%)`,`radial-gradient(circle at 88% 22%, ${ct(e[1],.26)} 0%, transparent 58%)`,`radial-gradient(circle at 52% 92%, ${ct(e[2],.26)} 0%, transparent 62%)`].join(", "):[`radial-gradient(circle at 10% 15%, ${ct(e[0],.3)} 0%, transparent 54%)`,`radial-gradient(circle at 90% 15%, ${ct(e[1],.28)} 0%, transparent 54%)`,`radial-gradient(circle at 88% 90%, ${ct(e[2],.26)} 0%, transparent 54%)`,`radial-gradient(circle at 12% 90%, ${ct(e[3],.26)} 0%, transparent 54%)`].join(", ")}function cs(){if(pr!==null)return pr;let i=Rn(ls,{});return pr=i&&typeof i=="object"?{...i}:{},pr}function ru(i){if(kn.has(i))return kn.get(i);let t=cs()[i];return t&&Array.isArray(t.colors)?(kn.set(i,t),t):null}function au(i,e){let t={colors:e.colors,onCount:e.onCount,savedAt:Date.now()};kn.set(i,t);let n=cs();n[i]=t;let r=Object.keys(n);if(r.length>rs){let a=r.sort((o,s)=>(n[s]?.savedAt||0)-(n[o]?.savedAt||0));for(let o of a.slice(rs))delete n[o]}Dn(ls,n)}var Ca=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._palette=null,this._onLightsCount=null,this._activatedFlash=!1,this._flashTimer=null,this._holdTimerId=null,this._lastRenderSignature="",this._loadedSceneId=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._flashTimer!==null&&(window.clearTimeout(this._flashTimer),this._flashTimer=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:["scene","script"]}}},{name:"name",selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{name:"icon",selector:{icon:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return mr(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("scene."))||"",name:"",subtitle:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-scene-card");this._config={name:"",subtitle:"",icon:"",colors:null,...e},this._palette=null,this._onLightsCount=null,this._loadedSceneId="",this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let n=e?.states?.[this._config.entity]?.attributes?.id||"";n&&n!==this._loadedSceneId&&this._ensurePaletteLoaded();let r=this._computeSignature();r!==this._lastRenderSignature&&(this._lastRenderSignature=r,this._render())}getCardSize(){return 1}getGridOptions(){return{columns:6,min_columns:4}}async _ensurePaletteLoaded(){let e=this._hass,t=this._config.entity,n=e?.states?.[t];if(!n)return;if(Array.isArray(this._config.colors)&&this._config.colors.length>0){this._palette=this._config.colors;return}let r=n.attributes?.id;if(!r||!t.startsWith("scene.")||typeof e.callApi!="function")return;let a=String(r),o=ru(a);if(o){this._loadedSceneId=a,(this._palette!==o.colors||this._onLightsCount!==o.onCount)&&(this._palette=o.colors,this._onLightsCount=o.onCount,this._lastRenderSignature="",this._render());return}if(hr.has(a)){let c=await hr.get(a);c&&this.isConnected&&this._config.entity===t&&(this._loadedSceneId=a,this._palette=c.colors,this._onLightsCount=c.onCount,this._lastRenderSignature="",this._render());return}let s=(async()=>{try{let d=(await e.callApi("GET",`config/scene/config/${r}`))?.entities||{},u=[],p=0;for(let[g,f]of Object.entries(d))if(g.startsWith("light.")&&f?.state==="on"){p+=1;let _=as(f);_&&u.push(_)}let h=ss(u,4),m={colors:h.length>0?h:xn,onCount:p};return au(a,m),m}catch{let c={colors:xn,onCount:null};return kn.set(a,c),c}finally{hr.delete(a)}})();hr.set(a,s);let l=await s;l&&this.isConnected&&this._config.entity===t&&(this._loadedSceneId=a,this._palette=l.colors,this._onLightsCount=l.onCount,this._lastRenderSignature="",this._render())}_resolvePaletteFallback(){if(this._palette&&this._palette.length>0)return this._palette;let e=this._hass?.states?.[this._config.entity],t=Array.isArray(e?.attributes?.entity_id)?e.attributes.entity_id:[],n=[];for(let a of t){if(!a.startsWith("light."))continue;let o=this._hass?.states?.[a];if(o?.state==="on"){let s=as({state:"on",rgb_color:o.attributes?.rgb_color,hs_color:o.attributes?.hs_color,color_temp_kelvin:o.attributes?.color_temp_kelvin});s&&n.push(s)}}let r=ss(n,4);return r.length>0?r:xn}_computeSignature(){let e=oe(this._config,this._hass),t=this._hass?.states?.[this._config.entity],n=(this._palette||[]).map(r=>r.join(",")).join("|");return`${e}|${t?.attributes?.friendly_name||""}|${t?.attributes?.icon||""}|${n}|${this._onLightsCount}|${this._activatedFlash?1:0}`}_activateScene(){if(!this._hass||!this._config.entity)return;O("light");let e=this._config.entity.split(".")[0];this._hass.callService(e==="script"?"script":"scene","turn_on",{entity_id:this._config.entity});let t=oe(this._config,this._hass),n=this._config.name||this._hass.states?.[this._config.entity]?.attributes?.friendly_name||this._config.entity;this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:mr("toast.activated",t,{name:n}),duration:3e3},bubbles:!0,composed:!0})),this._activatedFlash=!0,this._lastRenderSignature="",this._render(),this._flashTimer!==null&&window.clearTimeout(this._flashTimer),this._flashTimer=window.setTimeout(()=>{this._flashTimer=null,this._activatedFlash=!1,this._lastRenderSignature="",this._render()},1400)}_openMoreInfo(){O("medium"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let e=oe(this._config,this._hass),t=this._hass?.states?.[this._config.entity]||null,n=this._config.name||t?.attributes?.friendly_name||this._config.entity,r=this._config.icon||t?.attributes?.icon||(this._config.entity.startsWith("script.")?"mdi:play-circle-outline":"mdi:palette-outline"),a=this._resolvePaletteFallback(),o=a[0]||xn[0],s=nu(a),l=ct(o,this._activatedFlash?.65:.34),c=this._config.subtitle||"";this._activatedFlash?c=mr("meta.activated",e):!c&&this._onLightsCount!==null&&this._onLightsCount>0&&(c=mr("meta.lights_count",e,{count:this._onLightsCount}));let d=a.slice(0,4).map(f=>`<span class="swatch-dot" style="background: rgb(${f[0]}, ${f[1]}, ${f[2]}); box-shadow: 0 0 6px ${ct(f,.55)};"></span>`).join("");this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
        }
        ha-card {
          position: relative;
          overflow: hidden;
          padding: 12px 14px;
          min-height: 76px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 10px;
          cursor: pointer;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
          border-color: ${l};
          background-image: ${s};
          transition: transform 110ms ease, border-color 180ms ease, filter 140ms ease;
        }
        ha-card:hover {
          filter: brightness(1.04);
        }
        ha-card:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        ha-card:active {
          transform: scale(0.97);
        }
        .top-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .icon-badge {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: ${ct(o,.24)};
          color: rgb(${o[0]}, ${o[1]}, ${o[2]});
          flex-shrink: 0;
        }
        .icon-badge ha-icon {
          --mdc-icon-size: 19px;
        }
        .swatch-row {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 7px;
          border-radius: 999px;
          background: rgba(0, 0, 0, 0.2);
          backdrop-filter: blur(4px);
        }
        .swatch-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.35);
        }
        .text-block {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .scene-name {
          font-size: 14px;
          font-weight: 600;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .scene-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.2;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      </style>
      <ha-card id="scene-surface" role="button" tabindex="0">
        <div class="top-row">
          <span class="icon-badge">
            <ha-icon icon="${y(r)}"></ha-icon>
          </span>
          <span class="swatch-row" aria-hidden="true">${d}</span>
        </div>
        <div class="text-block">
          <span class="scene-name">${y(n)}</span>
          ${c?`<span class="scene-subtitle">${y(c)}</span>`:""}
        </div>
      </ha-card>
    `;let u=this.shadowRoot.getElementById("scene-surface");if(!u)return;let p=!1,h=0,m=0,g=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};u.addEventListener("pointerdown",f=>{f.button===0&&(p=!1,h=f.clientX,m=f.clientY,g(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,p=!0,this._openMoreInfo()},520))}),u.addEventListener("pointermove",f=>{this._holdTimerId!==null&&(Math.abs(f.clientX-h)>10||Math.abs(f.clientY-m)>10)&&g()}),u.addEventListener("pointerup",g),u.addEventListener("pointercancel",g),u.addEventListener("pointerleave",g),u.addEventListener("contextmenu",f=>f.preventDefault()),u.addEventListener("keydown",f=>{(f.key==="Enter"||f.key===" ")&&(f.preventDefault(),this._activateScene())}),u.addEventListener("click",f=>{if(p){f.preventDefault(),f.stopPropagation(),p=!1;return}this._activateScene()})}};customElements.get("mj-scene-card")||customElements.define("mj-scene-card",Ca);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-scene-card")||window.customCards.push({type:"mj-scene-card",name:"MJ Scene card",description:"Native scene card with live extracted light-color gradient background and palette dots.",preview:!0});var La={en:{"card.name":"MJ Sensors card","card.description":"Filterable sensor directory embedding native HA tile cards with trend graphs and device names.","filter.all":"All","filter.temperature":"Temperature","filter.illuminance":"Illuminance","filter.humidity":"Humidity","filter.air_quality":"Air quality","filter.power_energy":"Power & energy","filter.battery":"Battery","filter.other":"Other","sort.by_area":"By area","sort.by_value":"Highest first","group.other_areas":"Other sensors","empty.no_sensors":"No sensors match this filter","search.placeholder":"Search sensors...","search.toggle":"Search sensors","search.clear":"Clear search","editor.show_filters":"Show device class filters","editor.include_vehicles":"Include vehicle sensors"},da:{"card.name":"MJ Sensorkort","card.description":"Filtrerbar sensoroversigt med \xE6gte HA tile-kort, trend-grafer og enhedsnavne.","filter.all":"Alle","filter.temperature":"Temperatur","filter.illuminance":"Lysniveau","filter.humidity":"Fugtighed","filter.air_quality":"Luftkvalitet","filter.power_energy":"Str\xF8m & energi","filter.battery":"Batteri","filter.other":"\xD8vrige","sort.by_area":"Efter rum","sort.by_value":"H\xF8jest f\xF8rst","group.other_areas":"\xD8vrige sensorer","empty.no_sensors":"Ingen sensorer matcher dette filter","search.placeholder":"S\xF8g i sensorer...","search.toggle":"S\xF8g i sensorer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis device class-filtre","editor.include_vehicles":"Medtag bilsensorer"}},ds=["all","temperature","illuminance","humidity","air_quality","power_energy","battery","other"],ou=new Set(["aqi","pm25","pm10","carbon_dioxide","carbon_monoxide","volatile_organic_compounds","volatile_organic_compounds_parts","nitrogen_dioxide","ozone"]),su=new Set(["power","energy","current","voltage","apparent_power","reactive_power","monetary"]),Pa={temperature:{haColor:"red",icon:"mdi:thermometer",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.14)"},illuminance:{haColor:"purple",icon:"mdi:brightness-6",color:"var(--purple-color, #ab47bc)",bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)"},humidity:{haColor:"light-blue",icon:"mdi:water-percent",color:"var(--info-color, #03a9f4)",bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.14)"},air_quality:{haColor:"teal",icon:"mdi:air-filter",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"},power_energy:{haColor:"amber",icon:"mdi:flash",color:"var(--state-light-active-color, #ffc107)",bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)"},battery:{haColor:"green",icon:"mdi:battery",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"},other:{haColor:"primary",icon:"mdi:eye-outline",color:"var(--primary-color, #03a9f4)",bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)"}},us="mj_sensors_filter_v1",hs="mj_sensors_sort_v1",lu=new Set(["area","value"]),gr=null;function ps(){if(!gr)if(typeof window.loadCardHelpers=="function")gr=window.loadCardHelpers().catch(()=>(gr=null,null));else return Promise.resolve(null);return gr}function Gt(i,e="en"){return(La[e]||La.en)[i]??La.en[i]??i}function Ia(i,e){let t=String(i||"").trim();if(!e||!t)return t;if(t.toLowerCase().startsWith(e.toLowerCase())){let n=t.slice(e.length).replace(/^[\s\-–:]+/,"").trim();if(n)return n.charAt(0).toUpperCase()+n.slice(1)}return t}function cu(i){let e=String(i||"").toLowerCase();return e==="temperature"?"temperature":e==="illuminance"?"illuminance":e==="humidity"?"humidity":ou.has(e)?"air_quality":su.has(e)?"power_energy":e==="battery"?"battery":"other"}function du(i){return i===null?Pa.battery:i<=20?{haColor:"red",icon:"mdi:battery-alert",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"}:i<=45?{haColor:"amber",icon:"mdi:battery-medium",color:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"}:{haColor:"green",icon:"mdi:battery-high",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"}}function uu(i,e="en"){let t=new Date(i);if(Number.isNaN(t.getTime()))return i;let n=String(t.getHours()).padStart(2,"0"),r=String(t.getMinutes()).padStart(2,"0"),a=`${n}:${r}`,o=new Date,s=new Date(o.getFullYear(),o.getMonth(),o.getDate()).getTime(),l=new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),c=Math.round((l-s)/864e5);if(c===0)return a;if(c===-1)return e==="da"?`I g\xE5r ${a}`:`Yesterday ${a}`;if(c===1)return e==="da"?`I morgen ${a}`:`Tomorrow ${a}`;try{let d=e==="da"?"da-DK":"en-GB";return`${new Intl.DateTimeFormat(d,{day:"numeric",month:"short"}).format(t)} ${a}`}catch{return`${t.getDate()}/${t.getMonth()+1} ${a}`}}function ms(i,e="en"){let t=i?.state,n=i?.attributes?.unit_of_measurement||"",r=String(i?.attributes?.device_class||"").toLowerCase();if(t==null||t==="unknown"||t==="unavailable")return{display:String(t||"\u2014"),numeric:null};let a=String(t).trim();if(r==="timestamp"||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a))return{display:uu(a,e),numeric:null};let o=Number(a);if(!Number.isNaN(o)&&a!==""){let c;return n==="%"||n==="lx"||Math.abs(o)>=100?c=String(Math.round(o)):c=String(Number(o.toFixed(1))),{display:n==="%"?`${c}%`:`${c} ${n}`.trim(),numeric:o}}let s=a.replace(/_/g," ");return{display:s.length>0&&s===s.toLowerCase()?s.charAt(0).toUpperCase()+s.slice(1):s,numeric:null}}var Na=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._cardHelpers=null,this._tileCache=new Map,this._activeFilter=ii(us,ds,"all"),this._sortMode=ii(hs,lu,"area"),this._searchOpen=!1,this._searchQuery="",this._lastLayoutSignature="",this._hassThrottleTimer=null,this._stripOverflowCleanup=null,this._cachedSiblingsEntitiesRef=null,this._cachedSiblingsDevicesRef=null,this._cachedSiblingsByDeviceId=new Map}connectedCallback(){this._cardHelpers||ps().then(e=>{e&&!this._cardHelpers&&(this._cardHelpers=e,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))})}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._tileCache.clear()}_writeStorage(e,t){Ri(e,t)}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}},{name:"include_vehicles",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Gt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0,include_vehicles:!1}}setConfig(e){this._config={show_filters:!0,include_vehicles:!1,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastLayoutSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(this.shadowRoot){this.shadowRoot.querySelectorAll(".tile-slot").forEach(n=>{let r=n.firstElementChild;r&&"hass"in r&&(r.hass=e)});let t=oe(this._config,e);this.shadowRoot.querySelectorAll(".metric-row-val[data-entity-id]").forEach(n=>{let r=n.getAttribute("data-entity-id"),a=r?e.states?.[r]:null;if(a){let{display:o}=ms(a,t);n.textContent!==o&&(n.textContent=o)}})}if(!this._lastLayoutSignature){this._lastLayoutSignature=this._computeLayoutSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeLayoutSignature();t!==this._lastLayoutSignature&&(this._lastLayoutSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectSensors(){let e=this._hass;if(!e?.states||!e?.entities)return[];let t=new Set(this._config.excluded_entities||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=new Map;Object.values(e.areas||{}).forEach((l,c)=>{l?.area_id&&a.set(l.area_id,c)});let o=new Map;Object.values(e.floors||{}).forEach((l,c)=>{l?.floor_id&&o.set(l.floor_id,c)});let s=[];for(let[l,c]of Object.entries(e.entities)){if(!l.startsWith("sensor.")||t.has(l)||c?.hidden===!0||c?.hidden_by!=null||c?.disabled_by!=null||c?.entity_category==="diagnostic"||c?.entity_category==="config")continue;let d=[],u=c?.device_id||null,p=new Set;for(;u&&!p.has(u)&&d.length<6;){p.add(u);let N=e.devices?.[u];if(!N)break;d.push(N),u=N.parent_device_id||null}let h=d[0]||null,m=d[d.length-1]||h;if(d.some(N=>N.disabled_by!=null))continue;let g=[...Array.isArray(c?.labels)?c.labels:[],...d.flatMap(N=>Array.isArray(N.labels)?N.labels:[])];if(g.some(N=>r.has(N))||this._config.include_vehicles!==!0&&g.some(N=>String(N).toLowerCase().includes("vehicle")))continue;let f=d.find(N=>N.area_id)?.area_id||null,_=c?.area_id||f;if(_&&n.has(_))continue;let b=e.states[l];if(!b||b.state==="unknown"||b.state==="unavailable")continue;let v=b.attributes?.device_class||"",w=cu(v),{display:x,numeric:S}=ms(b,oe(this._config,e)),A=S!==null&&!!(b.attributes?.unit_of_measurement||b.attributes?.state_class),k=_?e.areas?.[_]:null,$=k?.name||"",E=k?.floor_id&&o.has(k.floor_id)?o.get(k.floor_id):999,T=_&&a.has(_)?a.get(_):999,P=b.attributes?.friendly_name||l,L=c?.name||c?.original_name||P,R=Ia(L,$),C=m?.name_by_user||m?.name||h?.name_by_user||h?.name||"",D=Ia(C,$),H=w==="battery"?du(S):Pa[w]||Pa.other;s.push({entityId:l,deviceId:m?.id||c?.device_id||"",name:R,deviceName:D,friendlyName:P,areaId:_,areaName:$,floorRank:E,areaRank:T,category:w,display:x,numeric:S,hasGraph:A,icon:b.attributes?.icon||H.icon,haColor:H.haColor,color:H.color,bg:H.bg})}return s}_resolveTileTitle(e,t){let n=e.deviceName&&e.deviceName.length<=28?e.deviceName:e.name;return this._activeFilter!=="all"&&this._activeFilter!=="other"?t&&e.areaName?`${e.areaName} \xB7 ${n}`:n:t&&e.areaName?`${e.areaName} \xB7 ${n}`:n}_getDeviceSiblingsIndex(e){let t=e?.entities||null,n=e?.devices||null;if(this._cachedSiblingsEntitiesRef===t&&this._cachedSiblingsDevicesRef===n)return this._cachedSiblingsByDeviceId;let r=new Map;if(t)for(let[a,o]of Object.entries(t)){if(!o||o.disabled_by!=null||!o.device_id)continue;let s=Vt(e,o.device_id);for(let l of s)r.has(l.id)||r.set(l.id,[]),r.get(l.id).push({entityId:a,entry:o})}return this._cachedSiblingsEntitiesRef=t,this._cachedSiblingsDevicesRef=n,this._cachedSiblingsByDeviceId=r,r}_resolveDeviceHeaderAppearance(e,t,n){let r=this._hass,a=String(t||"").toLowerCase(),o=n[0]?.entityId?r?.entities?.[n[0].entityId]:null,s=String(o?.platform||"").toLowerCase();if(e&&r?.entities){let c=new Set,d=new Set,u="",p=this._getDeviceSiblingsIndex(r).get(e)||[];for(let{entityId:h,entry:m}of p){let g=h.split(".")[0];c.add(g);let f=r.states?.[h];if(g==="fan"&&(f?.attributes?.icon||m.icon)&&(u=f?.attributes?.icon||m.icon),g==="binary_sensor"){let _=f?.attributes?.device_class||"";_&&d.add(_)}}if(c.has("fan")){let h=a.includes("purifier")||a.includes("luftrenser")||a.includes("air");return{icon:u||(h?"mdi:air-purifier":"mdi:fan"),color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"}}if(c.has("climate"))return{icon:"mdi:thermostat",color:"#ef5350",bg:"rgba(239, 83, 80, 0.16)"};if(c.has("camera"))return{icon:"mdi:cctv",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("media_player"))return{icon:"mdi:speaker",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(c.has("light"))return{icon:"mdi:lightbulb",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(c.has("lock"))return{icon:"mdi:lock",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("cover"))return{icon:"mdi:window-shutter",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("vacuum"))return{icon:"mdi:robot-vacuum",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(c.has("lawn_mower"))return{icon:"mdi:robot-mower",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(d.has("presence")||d.has("occupancy")||d.has("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(d.has("door")||d.has("window")||d.has("opening"))return{icon:"mdi:door",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("device_tracker"))return{icon:"mdi:cellphone",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"}}if(s==="backup"||a.includes("backup"))return{icon:"mdi:cloud-check-outline",color:"#29b6f6",bg:"rgba(41, 182, 246, 0.16)"};if(a.includes("energi")||a.includes("energy")||a.includes("power")||a.includes("tariff")||n.every(c=>c.category==="power_energy"))return{icon:"mdi:lightning-bolt",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(a.includes("presence")||a.includes("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(a.includes("purifier")||a.includes("air quality"))return{icon:"mdi:air-purifier",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(a.includes("weather")||a.includes("vejr"))return{icon:"mdi:weather-partly-cloudy",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};let l=n[0];return{icon:l?.icon||"mdi:chip",color:l?.color||"var(--secondary-text-color)",bg:l?.bg||"rgba(127, 127, 127, 0.14)"}}_buildDeviceSensorCard(e,t){let n=document.createElement("div");n.className="device-sensor-card";let r={temperature:1,humidity:2,air_quality:3,illuminance:4,power_energy:5,other:6,battery:7},a=[...t].sort((c,d)=>(r[c.category]||9)-(r[d.category]||9)||c.name.localeCompare(d.name)),o=a.find(c=>c.deviceId)?.deviceId||null,s=this._resolveDeviceHeaderAppearance(o,e,a),l=a.map(c=>{let d=Ia(c.name,e)||c.name;return`
          <button
            type="button"
            class="metric-row"
            data-entity-id="${y(c.entityId)}"
            title="${y(c.friendlyName)}"
          >
            <span class="metric-row-icon" style="color:${c.color};">
              <ha-icon icon="${y(c.icon)}"></ha-icon>
            </span>
            <span class="metric-row-label">${y(d)}</span>
            <span class="metric-row-val" data-entity-id="${y(c.entityId)}">${y(c.display)}</span>
          </button>
        `}).join("");return n.innerHTML=`
      <div class="device-card-head">
        <span class="device-card-badge" style="background:${s.bg}; color:${s.color};">
          <ha-icon icon="${y(s.icon)}"></ha-icon>
        </span>
        <span class="device-card-title">${y(e)}</span>
        <span class="device-card-count">${a.length}</span>
      </div>
      <div class="metric-list">${l}</div>
    `,n.querySelectorAll(".metric-row").forEach(c=>{c.addEventListener("click",()=>{let d=c.getAttribute("data-entity-id");d&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:d},bubbles:!0,composed:!0}))})}),n}_computeLayoutSignature(){let e=oe(this._config,this._hass),t=this._collectSensors(),n=this._sortMode==="value"?[...t].sort((r,a)=>(a.numeric??-1/0)-(r.numeric??-1/0)).map(r=>`${r.entityId}:${r.haColor}`).join("|"):t.map(r=>`${r.entityId}:${r.haColor}`).sort().join("|");return`${e}#${this._cardHelpers?1:0}#${this._activeFilter}#${this._sortMode}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_getOrCreateNativeTile(e,t){if(!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function")return null;let n=this._resolveTileTitle(e,t),r=`${e.entityId}|${n}|${e.haColor}|${e.hasGraph?1:0}`,a=this._tileCache.get(r);if(!a){let o={type:"tile",entity:e.entityId,name:n,color:e.haColor};e.hasGraph&&(o.features_position="bottom",o.features=[{type:"trend-graph"}]);try{a=this._cardHelpers.createCardElement(o),this._tileCache.set(r,a)}catch{return null}}return this._hass&&(a.hass=this._hass),a}_createFallbackTile(e,t){let n=document.createElement("button");n.type="button",n.className="fallback-tile";let r=this._resolveTileTitle(e,t);return n.innerHTML=`
      <span class="fallback-icon" style="background: ${e.bg}; color: ${e.color};">
        <ha-icon icon="${y(e.icon)}"></ha-icon>
      </span>
      <div class="fallback-info">
        <span class="fallback-name">${y(r)}</span>
        <span class="fallback-value">${y(e.display)}</span>
      </div>
    `,n.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0}))}),n}_buildTileSlot(e,t){let n=document.createElement("div");n.className="tile-slot";let r=this._getOrCreateNativeTile(e,t)||this._createFallbackTile(e,t);return n.appendChild(r),n}_renderResultsInto(e,t,n){e.innerHTML="";let r=this._searchQuery.trim().toLowerCase(),a=t.filter(d=>this._activeFilter!=="all"&&d.category!==this._activeFilter?!1:r?d.name.toLowerCase().includes(r)||d.deviceName.toLowerCase().includes(r)||d.areaName.toLowerCase().includes(r)||d.friendlyName.toLowerCase().includes(r):!0);if(a.length===0){let d=document.createElement("div");d.className="empty-state",d.textContent=Gt("empty.no_sensors",n),e.appendChild(d);return}if(this._sortMode==="value"){let d=[...a].sort((p,h)=>p.numeric!==null&&h.numeric!==null?h.numeric-p.numeric:p.numeric!==null?-1:h.numeric!==null?1:p.friendlyName.localeCompare(h.friendlyName)),u=document.createElement("div");u.className="sensor-grid";for(let p of d)u.appendChild(this._buildTileSlot(p,!0));e.appendChild(u);return}let o=[...a].sort((d,u)=>d.floorRank-u.floorRank||d.areaRank-u.areaRank||d.name.localeCompare(u.name)),s=new Map,l=!1;for(let d of o){let u=d.areaId?this._hass?.areas?.[d.areaId]:null,p=u?.floor_id?this._hass?.floors?.[u.floor_id]:null;p&&(l=!0);let h=p?.floor_id||"__other_floor__";s.has(h)||s.set(h,{floorId:p?.floor_id||null,floorTitle:p?.name||Gt("group.other_areas",n),floorIcon:p?ei(p):"mdi:home-group",areas:new Map});let m=s.get(h),g=d.areaId||"__other__";if(!m.areas.has(g)){let f=u?.icon||"mdi:home-outline";m.areas.set(g,{title:d.areaName||Gt("group.other_areas",n),icon:d.areaId?f:"mdi:home-group",isUnassigned:!d.areaId,items:[]})}m.areas.get(g).items.push(d)}let c=this._activeFilter==="all"&&this._sortMode==="area";for(let d of s.values()){let u=document.createElement("div");if(u.className="floor-section",l){let p=document.createElement("div");p.className="floor-heading",p.innerHTML=`<ha-icon icon="${y(d.floorIcon)}"></ha-icon><span>${y(d.floorTitle)}</span>`,u.appendChild(p)}for(let p of d.areas.values()){let h=document.createElement("div");if(h.className="area-group",!(l&&!d.floorId&&p.isUnassigned&&d.areas.size===1)){let f=document.createElement("div");f.className="group-heading",f.innerHTML=`<ha-icon icon="${y(p.icon)}"></ha-icon><span>${y(p.title)}</span>`,h.appendChild(f)}let g=document.createElement("div");if(g.className="sensor-grid",c){let f=new Map,_=[];for(let v of p.items)v.deviceId&&v.deviceName?(f.has(v.deviceId)||f.set(v.deviceId,{name:v.deviceName,items:[]}),f.get(v.deviceId).items.push(v)):_.push(v);let b=[];for(let v of f.values())v.items.length>=2?b.push(v):_.push(...v.items);b.sort((v,w)=>v.name.localeCompare(w.name));for(let v of b)g.appendChild(this._buildDeviceSensorCard(v.name,v.items));for(let v of _)g.appendChild(this._buildTileSlot(v,!1))}else for(let f of p.items)g.appendChild(this._buildTileSlot(f,!1));h.appendChild(g),u.appendChild(h)}e.appendChild(u)}}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=oe(this._config,this._hass),n=this._collectSensors();this._renderResultsInto(e,n,t)}_render(){if(!this.shadowRoot)return;this._cardHelpers||ps().then(_=>{_&&!this._cardHelpers&&(this._cardHelpers=_,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))});let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=oe(this._config,this._hass),s=this._collectSensors(),l=new Map;for(let _ of s)l.set(_.category,(l.get(_.category)||0)+1);let c=ds.filter(_=>_==="all"||(l.get(_)||0)>0);this._hass?.states&&!c.includes(this._activeFilter)&&(this._activeFilter="all");let d=this._config.show_filters!==!1?`
          <div class="toolbar">
            <div class="filter-strip">
              ${c.map(_=>{let b=_==="all"?s.length:l.get(_)||0;return`
                    <button type="button" class="filter-chip ${this._activeFilter===_?"active":""}" data-filter="${_}">
                      <span>${y(Gt(`filter.${_}`,o))}</span>
                      <span class="chip-count">${b}</span>
                    </button>
                  `}).join("")}
            </div>
            <div class="toolbar-actions">
              <button type="button" class="sort-btn" id="toggle-sort">
                <ha-icon icon="${this._sortMode==="value"?"mdi:sort-numeric-descending":"mdi:floor-plan"}"></ha-icon>
                <span>${y(Gt(this._sortMode==="value"?"sort.by_value":"sort.by_area",o))}</span>
              </button>
              <button
                type="button"
                class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                id="toggle-search"
                aria-label="${y(Gt("search.toggle",o))}"
              >
                <ha-icon icon="mdi:magnify"></ha-icon>
              </button>
            </div>
          </div>
          ${this._searchOpen?`
                <div class="search-bar">
                  <ha-icon icon="mdi:magnify"></ha-icon>
                  <input
                    type="search"
                    class="search-input"
                    id="search-input"
                    value="${y(this._searchQuery)}"
                    placeholder="${y(Gt("search.placeholder",o))}"
                  />
                  <button type="button" class="search-clear" id="clear-search" aria-label="${y(Gt("search.clear",o))}">
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
              `:""}
        `:"";this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          container-type: inline-size;
        }
        .wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .filter-strip {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          flex: 1;
          min-width: 0;
          padding-bottom: 2px;
        }
        .filter-strip::-webkit-scrollbar {
          display: none;
        }
        .filter-strip.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .filter-strip.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .filter-strip.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        .search-toggle {
          appearance: none;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .search-toggle.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
        .search-toggle ha-icon {
          --mdc-icon-size: 18px;
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 38px;
          padding: 0 12px;
          border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.25)));
          background: var(--ha-card-background, var(--card-background-color));
        }
        .search-bar ha-icon {
          --mdc-icon-size: 18px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .search-input {
          flex: 1;
          min-width: 0;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 14px;
          outline: none;
        }
        .search-clear {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          padding: 2px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .filter-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          border-radius: 999px;
          height: 34px;
          padding: 0 12px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          transition: background-color 140ms ease, border-color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .filter-chip.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
        .chip-count {
          font-size: 11px;
          opacity: 0.78;
        }
        .sort-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          border-radius: 999px;
          height: 34px;
          padding: 0 12px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          flex-shrink: 0;
        }
        .sort-btn ha-icon {
          --mdc-icon-size: 16px;
        }
        .results-container {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .floor-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .floor-section + .floor-section {
          margin-top: 8px;
        }
        .floor-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: 0.1px;
          color: var(--primary-text-color);
          padding: 4px 2px 0;
          --mdc-icon-size: 20px;
        }
        .floor-heading ha-icon {
          flex-shrink: 0;
          color: var(--primary-text-color);
        }
        .area-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .group-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: 0.1px;
          color: var(--secondary-text-color);
          padding: 4px 2px 2px;
          --mdc-icon-size: 18px;
        }
        .group-heading ha-icon {
          flex-shrink: 0;
          color: var(--secondary-text-color);
        }
        .sensor-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          align-items: start;
        }
        @container (min-width: 640px) {
          .sensor-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        @container (min-width: 1000px) {
          .sensor-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
        .tile-slot {
          min-width: 0;
        }
        .tile-slot > * {
          display: block;
        }
        .fallback-tile {
          appearance: none;
          width: 100%;
          min-height: 58px;
          padding: 10px 12px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 10px;
          border-radius: var(--ha-card-border-radius, 12px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          text-align: left;
          cursor: pointer;
          font-family: inherit;
        }
        .fallback-icon {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
        }
        .fallback-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .fallback-name {
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .fallback-value {
          font-size: 12px;
          color: var(--secondary-text-color);
        }
        .device-sensor-card {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 11px 12px 6px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 14px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          min-width: 0;
        }
        .device-card-head {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-bottom: 4px;
        }
        .device-card-badge {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 15px;
        }
        .device-card-title {
          flex: 1;
          min-width: 0;
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .device-card-count {
          font-size: 11px;
          font-weight: 600;
          color: var(--secondary-text-color);
          opacity: 0.8;
          font-variant-numeric: tabular-nums;
          flex-shrink: 0;
        }
        .metric-list {
          display: flex;
          flex-direction: column;
        }
        .metric-row {
          appearance: none;
          border: none;
          border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          background: transparent;
          color: var(--primary-text-color);
          width: 100%;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 2px;
          font-family: inherit;
          text-align: left;
          cursor: pointer;
          min-width: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease;
        }
        .metric-row:hover,
        .metric-row:focus-visible {
          background: rgba(127, 127, 127, 0.08);
          border-radius: 8px;
          outline: none;
        }
        .metric-row-icon {
          display: inline-flex;
          align-items: center;
          --mdc-icon-size: 15px;
          flex-shrink: 0;
        }
        .metric-row-label {
          flex: 1;
          min-width: 0;
          font-size: 12px;
          font-weight: 400;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .metric-row-val {
          flex-shrink: 0;
          max-width: 56%;
          font-size: 12px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-align: right;
        }
        .empty-state {
          font-size: 14px;
          color: var(--secondary-text-color);
          padding: 20px 8px;
          text-align: center;
        }
      </style>
      <div class="wrapper">
        ${d}
        <div class="results-container"></div>
      </div>
    `;let u=this.shadowRoot.querySelector(".results-container");u&&this._renderResultsInto(u,s,o),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let p=this.shadowRoot.querySelector(".filter-strip");p&&(e>0&&(p.scrollLeft=e),this._stripOverflowCleanup=ut(p),e>0&&window.requestAnimationFrame(()=>{p.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(_=>{_.addEventListener("click",()=>{let b=_.getAttribute("data-filter")||"all";this._activeFilter=b,this._writeStorage(us,b),this._lastLayoutSignature="",this._render()})});let h=this.shadowRoot.getElementById("toggle-sort");h&&h.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"value":"area",this._writeStorage(hs,this._sortMode),this._lastLayoutSignature="",this._render()});let m=this.shadowRoot.getElementById("toggle-search");m&&m.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastLayoutSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let g=this.shadowRoot.getElementById("search-input");if(g){if(n&&(g.focus(),r!==null&&a!==null))try{g.setSelectionRange(r,a)}catch{}g.addEventListener("input",()=>{this._searchQuery=g.value||"",this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}),g.addEventListener("keydown",_=>{_.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastLayoutSignature="",this._render())})}let f=this.shadowRoot.getElementById("clear-search");f&&f.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let _=this.shadowRoot.getElementById("search-input");_&&(_.value="",_.focus()),this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastLayoutSignature="",this._render()})}};customElements.get("mj-sensors-card")||customElements.define("mj-sensors-card",Na);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-sensors-card")||window.customCards.push({type:"mj-sensors-card",name:"MJ Sensors card",description:"Native filterable sensor directory embedding HA tile cards with trend graphs, device names, and 2-4 col grid.",preview:!0});var Ra={en:{"card.name":"MJ System health","card.description":"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.","editor.mode":"Display mode","editor.low_battery_threshold":"Low battery threshold (%)","editor.max_items_per_group":"Max items per group (attention mode)","editor.show_heading":"Show section heading","editor.unavailable_min_minutes":"Unavailable cooldown (minutes)","editor.ignore_vehicle_unavailable":"Ignore unavailable vehicle entities","editor.ignore_expected_unavailable":"Ignore expected unavailable sensors","heading.attention":"Needs attention","heading.updates":"Updates","heading.unavailable":"Unavailable","heading.other_area":"Other","status.all_healthy":"All systems healthy","status.all_healthy_sub":"No pending updates, low batteries, or unavailable entities.","status.no_updates":"No pending updates","status.no_updates_sub":"Everything is up to date.","status.no_unavailable":"No unavailable entities","status.no_unavailable_sub":"All monitored devices are responding.","status.unavailable":"Unavailable","status.low_battery":"Low battery","status.update_available":"Update available","status.installing":"Installing...","status.backup_error":"Backup error","status.backup_attention":"Attention needed","action.more_batteries":"+{count} more low batteries","action.more_updates":"+{count} more updates","action.more_unavailable":"+{count} more unavailable","action.view_all":"View all"},da:{"card.name":"MJ Systemstatus","card.description":"Live overblik over ventende opdateringer, lave batterier, utilg\xE6ngelige enheder og backupstatus.","editor.mode":"Visningstilstand","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.max_items_per_group":"Maks elementer pr. gruppe","editor.show_heading":"Vis sektionsoverskrift","editor.unavailable_min_minutes":"Ventetid f\xF8r utilg\xE6ngelig (minutter)","editor.ignore_vehicle_unavailable":"Ignorer utilg\xE6ngelige bil-entiteter","editor.ignore_expected_unavailable":"Ignorer forventet utilg\xE6ngelige sensorer","heading.attention":"Kr\xE6ver opm\xE6rksomhed","heading.updates":"Opdateringer","heading.unavailable":"Utilg\xE6ngelige","heading.other_area":"\xD8vrige","status.all_healthy":"Alt k\xF8rer normalt","status.all_healthy_sub":"Ingen ventende opdateringer, lave batterier eller utilg\xE6ngelige enheder.","status.no_updates":"Ingen ventende opdateringer","status.no_updates_sub":"Alt er opdateret.","status.no_unavailable":"Ingen utilg\xE6ngelige enheder","status.no_unavailable_sub":"Alle overv\xE5gede enheder svarer.","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","status.update_available":"Opdatering klar","status.installing":"Installerer...","status.backup_error":"Backup-fejl","status.backup_attention":"Kr\xE6ver opm\xE6rksomhed","action.more_batteries":"+{count} flere lave batterier","action.more_updates":"+{count} flere opdateringer","action.more_unavailable":"+{count} flere utilg\xE6ngelige","action.view_all":"Vis alle"}};function Ce(i,e="en",t={}){let r=(Ra[e]||Ra.en)[i]??Ra.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function hu(i){if(!i)return;O("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function gs(i,e=""){let t=String(i||"").trim();if(!t)return"";if(e){let n=e.trim().toLowerCase();if(t.toLowerCase().startsWith(n)&&t.length>n.length){let a=t.slice(n.length).replace(/^[\s\-–—·:]+/,"").trim();a.length>=2&&(t=a.charAt(0).toUpperCase()+a.slice(1))}}return t}function fs(i){if(!Array.isArray(i)||i.length===0)return"";let e=i[0],t=i[i.length-1];return(t?.name_by_user||t?.name||e?.name_by_user||e?.name||"").trim()}function pu(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=fs(n),s=a;return o&&!a.toLowerCase().includes(o.toLowerCase())&&a.toLowerCase()!==t.toLowerCase()&&(s=`${o} ${a}`),gs(s,t)||a}function mu(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=fs(n),s=gs(o||a,t);return s.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||s||a}function gu(i,e=!1){if(i===null||Number.isNaN(i))return"mdi:battery-alert";if(i<=10)return e?"mdi:battery-charging-10":"mdi:battery-alert-variant-outline";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return e?`mdi:battery-charging-${t}`:t===100?"mdi:battery":`mdi:battery-${t}`}function fu(i,e,t="mdi:alert-circle-outline"){let n=i?.states?.[e],r=i?.entities?.[e];if(n?.attributes?.icon)return n.attributes.icon;if(r?.icon)return r.icon;let a=e.split(".")[0],o=n?.attributes?.device_class;return a==="update"?"mdi:package-up":a==="light"?"mdi:lightbulb":a==="switch"?"mdi:toggle-switch":a==="climate"?"mdi:thermostat":a==="media_player"?"mdi:speaker":a==="camera"?"mdi:cctv":a==="cover"?"mdi:window-shutter":a==="lock"?"mdi:lock":a==="binary_sensor"?o==="motion"||o==="occupancy"?"mdi:motion-sensor":o==="door"||o==="window"?"mdi:door":o==="battery"?"mdi:battery-alert":"mdi:radiobox-marked":a==="sensor"?o==="battery"?"mdi:battery-alert":o==="temperature"?"mdi:thermometer":o==="humidity"?"mdi:water-percent":o==="power"||o==="energy"?"mdi:flash":o==="timestamp"||o==="duration"?"mdi:clock-outline":"mdi:eye-outline":t}var Da=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0}static getConfigForm(){return{schema:[{name:"mode",selector:{select:{mode:"dropdown",options:["attention","updates","unavailable"]}}},{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:1,mode:"slider"}}},{name:"max_items_per_group",selector:{number:{min:2,max:20,step:1,mode:"box"}}},{name:"unavailable_min_minutes",selector:{number:{min:0,max:120,step:1,mode:"box"}}},{name:"show_heading",selector:{boolean:{}}},{name:"ignore_vehicle_unavailable",selector:{boolean:{}}},{name:"ignore_expected_unavailable",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ce(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0}}setConfig(e){this._config={mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render(!0)}connectedCallback(){this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass&&this._render(!1)},t)}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}getCardSize(){return 3}getGridOptions(){return{columns:"full"}}_collectHealthData(){let e=this._hass,t=this._config,n=t.mode||"attention",r=n==="attention"||n==="updates",a=n==="attention",o=n==="attention"||n==="unavailable",s=Number(t.low_battery_threshold??20),l=r&&t.show_updates!==!1,c=o&&t.show_unavailable!==!1,d=vt(t),u=Date.now(),p=c?kt(e,t):null,h=a?Vr(t):null,m=new Set(t.excluded_entities||[]),g=new Set(t.excluded_devices||[]),f=new Set(t.excluded_areas||[]),_=new Set(t.excluded_labels||[]),b=[],v=[],w=[],x=0,S=null;for(let[A,k]of Object.entries(e?.states||{})){if(m.has(A))continue;let $=k?.state,E=k?.attributes?.device_class,T=l&&A.startsWith("update.")&&$==="on",P=a&&E==="battery"&&(A.startsWith("sensor.")||A.startsWith("binary_sensor.")),L=c&&$==="unavailable",R=n==="attention"&&A.startsWith("sensor.")&&A.includes("backup")&&A.includes("manager_state")&&$==="error";if(!T&&!P&&!L&&!R)continue;let C=e.entities?.[A];if(C&&(C.hidden===!0||C.hidden_by!=null||C.disabled_by!=null))continue;let D=Vt(e,C?.device_id);if(D.some(V=>V.disabled_by!=null||g.has(V.id)))continue;let H=C?.area_id||D.find(V=>V.area_id)?.area_id||null;if(H&&f.has(H)||_.size>0&&[...Array.isArray(C?.labels)?C.labels:[],...D.flatMap(J=>Array.isArray(J.labels)?J.labels:[])].some(J=>_.has(J)))continue;let N=H&&e?.areas?.[H]?.name?e.areas[H].name:"",F=H&&e?.areas?.[H]?.icon?e.areas[H].icon:"",G=pu(e,A,N,D),W=P?mu(e,A,N,D):G;if(T){let V=k?.attributes?.installed_version||"",J=k?.attributes?.latest_version||"",ae=!!k?.attributes?.in_progress;b.push({entityId:A,displayName:G,areaId:H,areaName:N,installedVersion:V,latestVersion:J,inProgress:ae,picture:k?.attributes?.entity_picture||""})}if(P&&!Ur(A,C,D,h))if(A.startsWith("sensor.")){let V=String($??"").trim(),J=V!==""?Number(V):Number.NaN;!Number.isNaN(J)&&J<=s&&v.push({entityId:A,displayName:W,areaId:H,areaName:N,level:Math.round(J),icon:gu(J,!1)})}else A.startsWith("binary_sensor.")&&$==="on"&&v.push({entityId:A,displayName:W,areaId:H,areaName:N,level:null,icon:"mdi:battery-alert"});if(L&&!St(A,C,k,D,p)){let V=wt(k,d,u);V.isEligible?w.push({entityId:A,displayName:G,areaId:H,areaName:N,areaIcon:F,icon:fu(e,A,"mdi:cloud-off-outline")}):V.expiresAtMs&&(x===0||V.expiresAtMs<x)&&(x=V.expiresAtMs)}A.startsWith("sensor.")&&A.includes("backup")&&A.includes("manager_state")&&$==="error"&&(S={entityId:A,displayName:G})}return b.sort((A,k)=>A.displayName.localeCompare(k.displayName)),v.sort((A,k)=>{let $=A.level===null?-1:A.level,E=k.level===null?-1:k.level;return $!==E?$-E:A.displayName.localeCompare(k.displayName)}),w.sort((A,k)=>A.displayName.localeCompare(k.displayName)),{updates:b,lowBatteries:v,unavailable:w,backupErrorEntity:S,soonestUnavailableExpiryMs:x}}_openMoreInfo(e){e&&(O("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=oe(this._config,this._hass),n=this._config.mode||"attention",r=Math.max(2,Number(this._config.max_items_per_group??6)),a=this._config.show_heading!==!1,{updates:o,lowBatteries:s,unavailable:l,backupErrorEntity:c,soonestUnavailableExpiryMs:d}=this._collectHealthData();this._syncUnavailableExpiryTimer(d);let u=[t,n,r,a?1:0,o.map(v=>`${v.entityId}:${v.latestVersion}:${v.inProgress?1:0}`).join(","),s.map(v=>`${v.entityId}:${v.level}`).join(","),l.map(v=>v.entityId).join(","),c?c.entityId:""].join("|");if(!e&&u===this._lastSignature)return;this._lastSignature=u;let p=({entityId:v="",navPath:w="",title:x,subtitle:S,icon:A,tone:k="neutral",showAlertDot:$=!1,fullWidth:E=!1})=>`
      <ha-card
        class="health-tile tone-${k} ${E?"full-span":""}"
        tabindex="0"
        role="button"
        ${v?`data-entity-id="${y(v)}"`:""}
        ${w?`data-nav-path="${y(w)}"`:""}
        aria-label="${y(x)}"
      >
        <div class="tile-icon">
          <ha-icon icon="${y(A)}"></ha-icon>
          ${$?'<span class="alert-badge"><ha-icon icon="mdi:exclamation"></ha-icon></span>':""}
        </div>
        <div class="tile-body">
          <div class="tile-title">${y(x)}</div>
          ${S?`<div class="tile-subtitle">${y(S)}</div>`:""}
        </div>
        ${w?'<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>':""}
      </ha-card>
    `,h=(v,w)=>`
      <ha-card class="healthy-card">
        <div class="tile-icon tone-green-icon">
          <ha-icon icon="mdi:shield-check-outline"></ha-icon>
        </div>
        <div class="tile-body">
          <div class="tile-title">${y(v)}</div>
          <div class="tile-subtitle">${y(w)}</div>
        </div>
      </ha-card>
    `,m="",g="mdi:alert-circle-outline",f=0,_="";if(n==="updates")m=Ce("heading.updates",t),g="mdi:update",f=o.length,o.length===0?_=h(Ce("status.no_updates",t),Ce("status.no_updates_sub",t)):_=`
          <div class="health-grid single-col-mobile">
            ${o.map(v=>{let w=v.inProgress?Ce("status.installing",t):v.installedVersion&&v.latestVersion?`${v.installedVersion} \u2192 ${v.latestVersion}`:Ce("status.update_available",t);return p({entityId:v.entityId,title:v.displayName,subtitle:w,icon:"mdi:update",tone:"blue"})}).join("")}
          </div>
        `;else if(n==="unavailable")if(m=Ce("heading.unavailable",t),g="mdi:cloud-off-outline",f=l.length,l.length===0)_=h(Ce("status.no_unavailable",t),Ce("status.no_unavailable_sub",t));else{let v=new Map,w=[];for(let A of l)A.areaId&&A.areaName?(v.has(A.areaId)||v.set(A.areaId,{areaName:A.areaName,areaIcon:A.areaIcon||"mdi:home-outline",items:[]}),v.get(A.areaId).items.push(A)):w.push(A);let x=Array.from(v.values()).sort((A,k)=>A.areaName.localeCompare(k.areaName)),S=[];for(let A of x)S.push(`
            <div class="area-group">
              <div class="area-subheading">
                <ha-icon icon="${y(A.areaIcon)}"></ha-icon>
                <span>${y(A.areaName)}</span>
              </div>
              <div class="health-grid">
                ${A.items.map(k=>p({entityId:k.entityId,title:k.displayName,subtitle:Ce("status.unavailable",t),icon:k.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `);w.length>0&&S.push(`
            <div class="area-group">
              ${x.length>0?`
                    <div class="area-subheading">
                      <ha-icon icon="mdi:dots-horizontal-circle-outline"></ha-icon>
                      <span>${y(Ce("heading.other_area",t))}</span>
                    </div>
                  `:""}
              <div class="health-grid">
                ${w.map(A=>p({entityId:A.entityId,title:A.displayName,subtitle:Ce("status.unavailable",t),icon:A.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `),_=S.join("")}else{let v=o.length+s.length+l.length+(c?1:0);if(m=Ce("heading.attention",t),g="mdi:alert-circle-outline",f=v,v===0)_=h(Ce("status.all_healthy",t),Ce("status.all_healthy_sub",t));else{let w=[];c&&w.push(p({navPath:"/config/backup",title:Ce("status.backup_error",t),subtitle:Ce("status.backup_attention",t),icon:"mdi:cloud-alert-outline",tone:"red",fullWidth:!0}));let x=o.slice(0,r);for(let k of x){let $=k.inProgress?Ce("status.installing",t):k.installedVersion&&k.latestVersion?`${k.installedVersion} \u2192 ${k.latestVersion}`:Ce("status.update_available",t);w.push(p({entityId:k.entityId,title:k.displayName,subtitle:$,icon:"mdi:update",tone:"blue",fullWidth:!0}))}o.length>r&&w.push(p({navPath:"system_updates",title:Ce("action.more_updates",t,{count:o.length-r}),subtitle:Ce("action.view_all",t),icon:"mdi:update",tone:"blue"}));let S=s.slice(0,r);for(let k of S){let $=k.level!==null?`${k.level}%`:Ce("status.low_battery",t),E=k.areaName?`${$} \xB7 ${k.areaName}`:$;w.push(p({entityId:k.entityId,title:k.displayName,subtitle:E,icon:k.icon,tone:"red"}))}s.length>r&&w.push(p({navPath:"system_batteries",title:Ce("action.more_batteries",t,{count:s.length-r}),subtitle:Ce("action.view_all",t),icon:"mdi:battery-alert",tone:"red"}));let A=l.slice(0,r);for(let k of A){let $=k.areaName?`${Ce("status.unavailable",t)} \xB7 ${k.areaName}`:Ce("status.unavailable",t);w.push(p({entityId:k.entityId,title:k.displayName,subtitle:$,icon:k.icon,tone:"orange",showAlertDot:!0}))}l.length>r&&w.push(p({navPath:"system_unavailable",title:Ce("action.more_unavailable",t,{count:l.length-r}),subtitle:Ce("action.view_all",t),icon:"mdi:cloud-off-outline",tone:"orange"})),_=`<div class="health-grid">${w.join("")}</div>`}}let b=a&&(n!=="attention"||f>0)?`
          <div class="section-heading">
            <ha-icon icon="${y(g)}"></ha-icon>
            <span>${y(m)}</span>
            ${f>0?`<span class="heading-count">${f}</span>`:""}
          </div>
        `:"";this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
        }
        .wrap {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .section-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 2px 2px;
          color: var(--primary-text-color);
          font-size: var(--ha-heading-card-title-font-size, 16px);
          font-weight: var(--ha-heading-card-title-font-weight, 500);
          line-height: 24px;
          --mdc-icon-size: 20px;
        }
        .section-heading ha-icon {
          color: var(--secondary-text-color);
        }
        .heading-count {
          margin-left: 2px;
          padding: 1px 8px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          color: var(--secondary-text-color);
          font-size: 12px;
          font-weight: 600;
          line-height: 18px;
          font-variant-numeric: tabular-nums;
        }
        .area-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .area-subheading {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 4px 2px 0;
          color: var(--secondary-text-color);
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          --mdc-icon-size: 18px;
        }
        .health-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          align-items: start;
        }
        .health-grid.single-col-mobile {
          grid-template-columns: minmax(0, 1fr);
        }
        @media (min-width: 720px) {
          .health-grid.single-col-mobile {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        .full-span {
          grid-column: 1 / -1;
        }
        ha-card.health-tile,
        ha-card.healthy-card {
          min-height: 56px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          transition: background-color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ha-card.health-tile {
          cursor: pointer;
        }
        ha-card.health-tile:hover,
        ha-card.health-tile:focus-visible {
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 94%, var(--primary-text-color) 6%);
          outline: none;
        }
        .tile-icon {
          position: relative;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .tone-red .tile-icon {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.18);
          color: var(--error-color, #f44336);
        }
        .tone-orange .tile-icon {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          color: var(--warning-color, #ff9800);
        }
        .tone-blue .tile-icon {
          background: rgba(var(--rgb-info-color, 3, 169, 244), 0.18);
          color: var(--info-color, #03a9f4);
        }
        .tone-green-icon {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
        }
        .alert-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--warning-color, #ff9800);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 12px;
          box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color));
        }
        .tile-body {
          flex: 1 1 auto;
          min-width: 0;
        }
        .tile-title {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.3;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tile-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.3;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 1px;
        }
        .tile-chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
        }
      </style>
      <div class="wrap">
        ${b}
        ${_}
      </div>
    `,this.shadowRoot.querySelectorAll("ha-card.health-tile").forEach(v=>{let w=v.getAttribute("data-entity-id"),x=v.getAttribute("data-nav-path"),S=()=>{x?hu(x):w&&this._openMoreInfo(w)};v.addEventListener("click",S),v.addEventListener("keydown",A=>{(A.key==="Enter"||A.key===" ")&&(A.preventDefault(),S())})})}};customElements.get("mj-system-health-card")||customElements.define("mj-system-health-card",Da);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-system-health-card")||window.customCards.push({type:"mj-system-health-card",name:"MJ System health",description:"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health."});var Oa={en:{"card.name":"MJ Vehicle card","card.description":"Native-look vehicle card with battery bar, status badges, and quick controls.","status.home":"Home","status.away":"Away","status.charging":"Charging","status.plugged_in":"Plugged in","status.unplugged":"Unplugged","status.locked":"Locked","status.unlocked":"Unlocked","status.limit":"Limit {percent}%","status.target_range":"Target {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inside","status.outside":"{temp} outside","status.all_closed":"All closed","status.open_count":"{count} open","status.eta":"ETA {time}","status.eta_distance":"ETA {time} \xB7 {distance}","action.lock":"Lock","action.unlock":"Unlock","action.climate":"Climate","action.preheat":"Preheat","action.preheating":"Preheating","action.charge":"Charge","action.stop_charge":"Stop","action.trunk":"Trunk","action.wake":"Wake","toast.preheat_sent":"Preheat sent to {name}","toast.preheat_already_active":"{name} is already preheating","toast.charge_sent":"Charge command sent to {name}","toast.wake_sent":"Wake sent to {name}","toast.action_failed":"Could not run action for {name}","confirm.unlock":"Unlock {name}?","confirm.preheat":"Start preheating {name}?","confirm.trunk_open":"Open trunk on {name}?","confirm.trunk_close":"Close trunk on {name}?","default.vehicle_name":"Vehicle","unit.hour_short":"h","unit.minute_short":"m","editor.name":"Vehicle name","editor.battery_entity":"Battery sensor","editor.range_entity":"Range sensor","editor.lock_entity":"Lock entity","editor.climate_entity":"Climate entity","editor.navigation_path":"Navigation path (optional)"},da:{"card.name":"MJ Bilkort","card.description":"Bilkort i native stil med batteribj\xE6lke, statusm\xE6rker og hurtigknapper.","status.home":"Hjemme","status.away":"Ude","status.charging":"Lader","status.plugged_in":"Tilsluttet","status.unplugged":"Frakoblet","status.locked":"L\xE5st","status.unlocked":"Ul\xE5st","status.limit":"Gr\xE6nse {percent}%","status.target_range":"M\xE5l {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inde","status.outside":"{temp} ude","status.all_closed":"Alt lukket","status.open_count":"{count} \xE5bne","status.eta":"Ankomst {time}","status.eta_distance":"Ankomst {time} \xB7 {distance}","action.lock":"L\xE5s","action.unlock":"L\xE5s op","action.climate":"Klima","action.preheat":"Forvarm","action.preheating":"Forvarmer","action.charge":"Lad","action.stop_charge":"Stop","action.trunk":"Bagagerum","action.wake":"V\xE6k","toast.preheat_sent":"Forvarmning sendt til {name}","toast.preheat_already_active":"{name} forvarmer allerede","toast.charge_sent":"Opladning sendt til {name}","toast.wake_sent":"V\xE6k-kommando sendt til {name}","toast.action_failed":"Kunne ikke udf\xF8re handling for {name}","confirm.unlock":"L\xE5s {name} op?","confirm.preheat":"Start forvarmning af {name}?","confirm.trunk_open":"\xC5bn bagagerum p\xE5 {name}?","confirm.trunk_close":"Luk bagagerum p\xE5 {name}?","default.vehicle_name":"Bil","unit.hour_short":"t","unit.minute_short":"min","editor.name":"Bilnavn","editor.battery_entity":"Batterisensor","editor.range_entity":"R\xE6kkeviddesensor","editor.lock_entity":"L\xE5s-entitet","editor.climate_entity":"Klima-entitet","editor.navigation_path":"Navigationssti (valgfrit)"}};function fe(i,e="en",t={}){let r=(Oa[e]||Oa.en)[i]??Oa.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function hi(i,e,t=4e3){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function _s(i,e){e&&(O("light"),i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}function _u(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Kt(i,e){if(!e||!i?.states?.[e])return null;let t=i.states[e].state;if(t==="unknown"||t==="unavailable"||t===""||t===null)return null;let n=Number(t);return Number.isNaN(n)?null:n}function bu(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function yu(i,e="en"){let t=Math.round(i);if(t<=0)return"";let n=fe("unit.hour_short",e),r=fe("unit.minute_short",e),a=Math.floor(t/60),o=t%60;return a>0&&o>0?`${a}${n} ${o}${r}`:a>0?`${a}${n}`:`${o}${r}`}var Ha=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._localPreheatUntilMs=0,this._preheatExpiryTimerId=null,this._holdTimerId=null,this._lastRenderSignature=""}connectedCallback(){this._hass&&this._config&&this._evaluateAndRender(!1)}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._preheatExpiryTimerId!==null&&(window.clearTimeout(this._preheatExpiryTimerId),this._preheatExpiryTimerId=null)}static getConfigForm(){return{schema:[{name:"name",selector:{text:{}}},{name:"battery_entity",selector:{entity:{domain:"sensor"}}},{name:"range_entity",selector:{entity:{domain:"sensor"}}},{name:"lock_entity",selector:{entity:{domain:"lock"}}},{name:"climate_entity",selector:{entity:{domain:"climate"}}},{name:"navigation_path",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return fe(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{name:"Vehicle",icon:"mdi:car-electric"}}setConfig(e){this._config={name:"",icon:"mdi:car-electric",navigation_path:"",preheat_cooldown_minutes:15,...e||{}},this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){this._hass=e,!(!this._config||!this.isConnected)&&this._evaluateAndRender(!1)}_evaluateAndRender(e=!1){let t=this._collectSnapshot(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){return 3}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=oe(t,e),r=t.name||fe("default.vehicle_name",n),a=Number(t.preheat_cooldown_minutes??15),o=Kt(e,t.battery_entity),s=o!==null?Math.max(0,Math.min(100,Math.round(o))):null,l=Kt(e,t.range_entity),c=e?.states?.[t.range_entity]?.attributes?.unit_of_measurement||"km",d=l!==null?`${Math.round(l)} ${c}`:"",u=Kt(e,t.charge_limit_entity),p=u!==null?Math.max(0,Math.min(100,Math.round(u))):null,h=Kt(e,t.charge_limit_min_entity),m=h!==null?Math.max(0,Math.min(100,Math.round(h))):null,g=t.charging_entity?e?.states?.[t.charging_entity]?.state:null,f=g==="on"||String(g||"").toLowerCase()==="charging",_=t.plug_entity?e?.states?.[t.plug_entity]?.state:null,b=f||_==="on"||String(_||"").toLowerCase()==="plugged"||String(_||"").toLowerCase()==="connected",v=Kt(e,t.charge_power_entity),w=e?.states?.[t.charge_power_entity]?.attributes?.unit_of_measurement||"kW",x=Kt(e,t.charge_time_entity),S=t.location_entity?e?.states?.[t.location_entity]?.state:null,A="";S&&S!=="unknown"&&S!=="unavailable"&&(S==="home"?A=fe("status.home",n):S==="not_home"?A=fe("status.away",n):A=S);let k=t.lock_entity?e?.states?.[t.lock_entity]?.state:null,$=k==="unlocked",E=k==="locked",T=t.climate_entity?e?.states?.[t.climate_entity]?.state:null,P=!!(T&&!["off","unavailable","unknown"].includes(T)),L=!!(t.hvac_entity&&e?.states?.[t.hvac_entity]?.state==="on"),R=t.preheat_button_entity?e?.states?.[t.preheat_button_entity]?.state:null,C=L||Date.now()<this._localPreheatUntilMs||bu(R,a),D=Kt(e,t.inside_temp_entity),H=e?.states?.[t.inside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",N=D!==null?`${Number(D.toFixed(1))} ${H}`:"",F=Kt(e,t.outside_temp_entity),G=e?.states?.[t.outside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",W=F!==null?`${Number(F.toFixed(1))} ${G}`:"",V=Kt(e,t.mileage_entity),J=e?.states?.[t.mileage_entity]?.attributes?.unit_of_measurement||"km",ae=V!==null?`${Math.round(V).toLocaleString(n==="da"?"da-DK":"en-US")} ${J}`:"",U=[];if(t.show_details){N&&U.push({icon:"mdi:thermometer",text:fe("status.inside",n,{temp:N}),tone:"neutral",entityId:t.inside_temp_entity}),W&&U.push({icon:"mdi:weather-partly-cloudy",text:fe("status.outside",n,{temp:W}),tone:"neutral",entityId:t.outside_temp_entity}),ae&&U.push({icon:"mdi:counter",text:ae,tone:"neutral",entityId:t.mileage_entity});let I=Array.isArray(t.doors_windows_entities)?t.doors_windows_entities.filter(B=>!!e?.states?.[B]):[];if(I.length>0){let B=I.filter(te=>e.states[te]?.state==="on");U.push({icon:B.length>0?"mdi:car-door-lock-open":"mdi:car-door-lock",text:B.length>0?fe("status.open_count",n,{count:B.length}):fe("status.all_closed",n),tone:B.length>0?"red":"green",entityId:B[0]||I[0]})}}let j=t.charge_switch_entity?e?.states?.[t.charge_switch_entity]?.state:null,Z=t.trunk_entity?e?.states?.[t.trunk_entity]?.state:null,de=Z==="open"||Z==="opening",ve="var(--primary-color, #03a9f4)",ye="rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";f?(ve="var(--success-color, #4caf50)",ye="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"):s!==null&&(s<=20?(ve="var(--error-color, #f44336)",ye="rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"):s<=45?(ve="var(--warning-color, #ff9800)",ye="rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"):(ve="var(--success-color, #4caf50)",ye="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"));let we=[];if(t.lock_entity&&e?.states?.[t.lock_entity]&&we.push({id:"lock",entityId:t.lock_entity,label:fe($?"action.lock":"action.unlock",n),icon:$?"mdi:lock-open-variant-outline":"mdi:lock-outline",active:$,tone:$?"orange":"neutral",run:()=>{if(!$){Ut(this,{action:"perform-action",perform_action:"lock.unlock",target:{entity_id:t.lock_entity},confirmation:{text:fe("confirm.unlock",n,{name:r})}});return}Promise.resolve(this._hass?.callService("lock","lock",{entity_id:t.lock_entity})).catch(()=>{hi(this,fe("toast.action_failed",n,{name:r}),3500)})}}),t.climate_entity&&e?.states?.[t.climate_entity]?we.push({id:"climate",entityId:t.climate_entity,label:fe("action.climate",n),icon:P?"mdi:fan":"mdi:air-conditioner",active:P,tone:"blue",run:()=>{if(!P){Ut(this,{action:"perform-action",perform_action:"climate.turn_on",target:{entity_id:t.climate_entity},confirmation:{text:fe("confirm.preheat",n,{name:r})}});return}Promise.resolve(this._hass?.callService("climate","turn_off",{entity_id:t.climate_entity})).catch(()=>{hi(this,fe("toast.action_failed",n,{name:r}),3500)})}}):t.preheat_button_entity&&e?.states?.[t.preheat_button_entity]&&we.push({id:"preheat",entityId:t.hvac_entity||t.preheat_button_entity,label:fe(C?"action.preheating":"action.preheat",n),icon:C?"mdi:fan":"mdi:air-conditioner",active:C,tone:"blue",run:()=>{if(C){hi(this,fe("toast.preheat_already_active",n,{name:r}),3e3);return}Ut(this,{action:"perform-action",perform_action:"button.press",target:{entity_id:t.preheat_button_entity},confirmation:{text:fe("confirm.preheat",n,{name:r})}})}}),t.charge_switch_entity&&e?.states?.[t.charge_switch_entity]){let I=j==="on"||f;we.push({id:"charge",entityId:t.charge_switch_entity,label:fe(I?"action.stop_charge":"action.charge",n),icon:I?"mdi:ev-station":"mdi:lightning-bolt-outline",active:I,tone:"green",run:()=>{Promise.resolve(this._hass?.callService("switch",I?"turn_off":"turn_on",{entity_id:t.charge_switch_entity})).catch(()=>{hi(this,fe("toast.action_failed",n,{name:r}),3500)})}})}else t.charge_button_entity&&e?.states?.[t.charge_button_entity]&&we.push({id:"charge_btn",entityId:t.charging_entity||t.charge_button_entity,label:fe("action.charge",n),icon:"mdi:lightning-bolt-outline",active:f,tone:"green",run:()=>{Promise.resolve(this._hass?.callService("button","press",{entity_id:t.charge_button_entity})).then(()=>{hi(this,fe("toast.charge_sent",n,{name:r}),3500)}).catch(()=>{hi(this,fe("toast.action_failed",n,{name:r}),3500)})}});we.length<4&&t.trunk_entity&&e?.states?.[t.trunk_entity]?we.push({id:"trunk",entityId:t.trunk_entity,label:fe("action.trunk",n),icon:"mdi:car-back",active:de,tone:"primary",run:()=>{Ut(this,{action:"perform-action",perform_action:de?"cover.close_cover":"cover.open_cover",target:{entity_id:t.trunk_entity},confirmation:{text:fe(de?"confirm.trunk_close":"confirm.trunk_open",n,{name:r})}})}}):we.length<4&&t.wake_button_entity&&e?.states?.[t.wake_button_entity]&&we.push({id:"wake",entityId:t.wake_button_entity,label:fe("action.wake",n),icon:"mdi:power-standby",active:!1,tone:"primary",run:()=>{Promise.resolve(this._hass?.callService("button","press",{entity_id:t.wake_button_entity})).then(()=>{hi(this,fe("toast.wake_sent",n,{name:r}),3e3)}).catch(()=>{hi(this,fe("toast.action_failed",n,{name:r}),3500)})}});let xe=[];if(A&&xe.push(A),f){let I=v!==null&&v>0?` ${Number(v.toFixed(1))} ${w}`:"";xe.push(`${fe("status.charging",n)}${I}`)}else b?xe.push(fe("status.plugged_in",n)):t.plug_entity&&xe.push(fe("status.unplugged",n));let z="",me=null;f&&x!==null&&x>0?(z=yu(x,n),me=t.charge_time_entity):m!==null&&p!==null?(z=fe("status.target_range",n,{min:m,max:p}),me=t.charge_limit_entity):p!==null?(z=fe("status.limit",n,{percent:p}),me=t.charge_limit_entity):m!==null&&(z=fe("status.min_limit",n,{percent:m}),me=t.charge_limit_min_entity);let ke="";if(t.location_entity&&e?.states?.[t.location_entity]&&e.states[t.location_entity].state!=="home"&&t.time_to_arrival_entity&&e?.states?.[t.time_to_arrival_entity]){let I=e.states[t.time_to_arrival_entity].state;if(I&&!["unknown","unavailable","none",""].includes(String(I).toLowerCase())){let B=new Date(I),te=B.getTime(),ge=Date.now();if(!Number.isNaN(te)&&te>ge&&te-ge<=6*60*60*1e3){let ee=`${String(B.getHours()).padStart(2,"0")}:${String(B.getMinutes()).padStart(2,"0")}`,he="";if(t.distance_to_arrival_entity&&e?.states?.[t.distance_to_arrival_entity]){let K=Number(e.states[t.distance_to_arrival_entity].state),X=e.states[t.distance_to_arrival_entity].attributes?.unit_of_measurement||"km";!Number.isNaN(K)&&K>0&&(he=`${Math.round(K)} ${X}`)}ke=he?fe("status.eta_distance",n,{time:ee,distance:he}):fe("status.eta",n,{time:ee})}}}return{language:n,name:r,icon:t.icon||"mdi:car-electric",navigationPath:t.navigation_path||"",subtitle:xe.join(" \xB7 "),subtitleEntity:t.location_entity||t.plug_entity||null,etaText:ke,etaEntity:t.time_to_arrival_entity||null,clampedBattery:s,batteryEntity:t.battery_entity||null,rangeText:d,rangeEntity:t.range_entity||null,chargeLimit:p,chargeLimitMin:m,rightMetricText:z,rightMetricEntity:me,isCharging:f,chargingEntity:t.charging_entity||t.charge_power_entity||null,isLocked:E,isUnlocked:$,lockEntity:t.lock_entity||null,batteryColor:ve,batteryAccentBg:ye,detailChips:U,actions:we.slice(0,4)}}_computeSignature(e=null){let t=e||this._collectSnapshot(),n=t.actions.map(a=>`${a.id}:${a.label}:${a.active?1:0}`).join(","),r=t.detailChips.map(a=>`${a.text}:${a.tone}`).join(",");return`${t.language}|${t.name}|${t.subtitle}|${t.etaText}|${t.clampedBattery}|${t.rangeText}|${t.chargeLimitMin}|${t.chargeLimit}|${t.rightMetricText}|${t.isLocked}|${t.isUnlocked}|${r}|${n}`}_render(e=null){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let t=e||this._collectSnapshot(),n=!t.navigationPath,r="";t.etaText?r=`<button type="button" class="status-pill indigo" data-more-info="${y(t.etaEntity||"")}"><ha-icon icon="mdi:navigation-variant"></ha-icon>${y(t.etaText)}</button>`:t.isCharging?r=`<button type="button" class="status-pill green" data-more-info="${y(t.chargingEntity||"")}"><ha-icon icon="mdi:lightning-bolt"></ha-icon>${y(fe("status.charging",t.language))}</button>`:t.isUnlocked?r=`<button type="button" class="status-pill orange" data-more-info="${y(t.lockEntity||"")}"><ha-icon icon="mdi:lock-open-variant"></ha-icon>${y(fe("status.unlocked",t.language))}</button>`:t.isLocked&&(r=`<button type="button" class="status-pill neutral" data-more-info="${y(t.lockEntity||"")}"><ha-icon icon="mdi:lock"></ha-icon>${y(fe("status.locked",t.language))}</button>`);let a=t.navigationPath?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"",o=t.clampedBattery!==null||t.rangeText?`
          <div class="battery-block ${t.navigationPath?"clickable":""}">
            <div class="battery-metrics">
              <div class="battery-primary">
                ${t.clampedBattery!==null?`<span class="battery-pct ${n&&t.batteryEntity?"tappable-metric":""}" ${n&&t.batteryEntity?`data-more-info="${y(t.batteryEntity)}"`:""}>${t.clampedBattery}%</span>`:""}
                ${t.rangeText?`<span class="battery-range ${n&&t.rangeEntity?"tappable-metric":""}" ${n&&t.rangeEntity?`data-more-info="${y(t.rangeEntity)}"`:""}>${y(t.rangeText)}</span>`:""}
              </div>
              ${t.rightMetricText?`<span class="battery-meta ${n&&t.rightMetricEntity?"tappable-metric":""}" ${n&&t.rightMetricEntity?`data-more-info="${y(t.rightMetricEntity)}"`:""}>${y(t.rightMetricText)}</span>`:""}
            </div>
            ${t.clampedBattery!==null?`
                  <div class="battery-track ${n&&t.batteryEntity?"tappable-metric":""}" ${n&&t.batteryEntity?`data-more-info="${y(t.batteryEntity)}"`:""}>
                    <div class="battery-fill" style="width: ${t.clampedBattery}%; background: ${t.batteryColor};"></div>
                    ${t.chargeLimitMin!==null?`<div class="limit-tick limit-tick-min" style="left: ${t.chargeLimitMin}%;"></div>`:""}
                    ${t.chargeLimit!==null?`<div class="limit-tick" style="left: ${t.chargeLimit}%;"></div>`:""}
                  </div>
                `:""}
          </div>
        `:"",s=t.detailChips.length>0?`
          <div class="detail-strip">
            ${t.detailChips.map(c=>`
                  <button
                    type="button"
                    class="detail-chip tone-${c.tone}"
                    data-more-info="${y(c.entityId||"")}"
                  >
                    <ha-icon icon="${y(c.icon)}"></ha-icon>
                    <span>${y(c.text)}</span>
                  </button>
                `).join("")}
          </div>
        `:"",l=t.actions.length>0?`
          <div class="actions-grid" style="grid-template-columns: repeat(${t.actions.length}, minmax(0, 1fr));">
            ${t.actions.map((c,d)=>`
                  <button
                    type="button"
                    class="action-btn tone-${c.tone} ${c.active?"active":""}"
                    data-action-index="${d}"
                  >
                    <ha-icon icon="${y(c.icon)}"></ha-icon>
                    <span>${y(c.label)}</span>
                  </button>
                `).join("")}
          </div>
        `:"";if(this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
        }
        ha-card {
          padding: 14px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          min-width: 0;
        }
        .header-row.clickable {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .identity {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .vehicle-badge {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .vehicle-badge ha-icon {
          --mdc-icon-size: 22px;
        }
        .title-stack {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .vehicle-name {
          font-size: 16px;
          font-weight: 600;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .vehicle-subtitle {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tappable-metric {
          cursor: pointer;
          border-radius: 6px;
          transition: opacity 120ms ease;
        }
        .tappable-metric:hover {
          opacity: 0.8;
        }
        .header-right {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .status-pill {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          height: 24px;
          padding: 0 9px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .status-pill ha-icon {
          --mdc-icon-size: 13px;
        }
        .status-pill.green {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
        }
        .status-pill.indigo {
          background: rgba(63, 81, 181, 0.16);
          color: var(--indigo-color, #3f51b5);
        }
        .status-pill.orange {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          color: var(--warning-color, #ff9800);
        }
        .status-pill.neutral {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .chevron {
          --mdc-icon-size: 20px;
          color: var(--secondary-text-color);
        }

        .battery-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .battery-block.clickable {
          cursor: pointer;
        }
        .battery-metrics {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 8px;
        }
        .battery-primary {
          display: flex;
          align-items: baseline;
          gap: 8px;
        }
        .battery-pct {
          font-size: 24px;
          font-weight: 600;
          line-height: 1;
          letter-spacing: -0.02em;
          color: var(--primary-text-color);
        }
        .battery-range {
          font-size: 14px;
          font-weight: 500;
          color: var(--secondary-text-color);
        }
        .battery-meta {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
        }
        .battery-track {
          position: relative;
          height: 8px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          overflow: visible;
        }
        .battery-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 260ms ease, background-color 260ms ease;
        }
        .limit-tick {
          position: absolute;
          top: -2px;
          bottom: -2px;
          width: 2px;
          border-radius: 2px;
          background: var(--primary-text-color);
          opacity: 0.72;
          transform: translateX(-50%);
        }
        .limit-tick-min {
          background: var(--warning-color, #ff9800);
          opacity: 0.85;
        }

        .detail-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .detail-chip {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 28px;
          padding: 0 10px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          cursor: pointer;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .detail-chip:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14);
        }
        .detail-chip:active {
          transform: scale(0.96);
        }
        .detail-chip ha-icon {
          --mdc-icon-size: 14px;
        }
        .detail-chip.tone-green {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.14);
          color: var(--success-color, #4caf50);
        }
        .detail-chip.tone-red {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.16);
          color: var(--error-color, #f44336);
        }

        .actions-grid {
          display: grid;
          gap: 8px;
        }
        .action-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          color: var(--primary-text-color);
          border-radius: 10px;
          height: 46px;
          padding: 0 8px;
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          cursor: pointer;
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          min-width: 0;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .action-btn ha-icon {
          --mdc-icon-size: 18px;
        }
        .action-btn span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
        }
        .action-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
        }
        .action-btn:active {
          transform: scale(0.96);
        }
        .action-btn.tone-orange.active {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          border-color: rgba(var(--rgb-warning-color, 255, 152, 0), 0.45);
          color: var(--warning-color, #ff9800);
        }
        .action-btn.tone-blue.active {
          background: rgba(var(--rgb-info-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-info-color, 3, 169, 244), 0.45);
          color: var(--info-color, #03a9f4);
        }
        .action-btn.tone-green.active {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.45);
          color: var(--success-color, #4caf50);
        }
        .action-btn.tone-primary.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
      </style>
      <ha-card>
        <div
          class="header-row ${t.navigationPath?"clickable":""}"
          id="vehicle-header"
          ${t.navigationPath?'role="button" tabindex="0"':""}
        >
          <div class="identity">
            <span class="vehicle-badge" style="background: ${t.batteryAccentBg}; color: ${t.batteryColor};">
              <ha-icon icon="${y(t.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${y(t.name)}</span>
              ${t.subtitle?`<span class="vehicle-subtitle ${n&&t.subtitleEntity?"tappable-metric":""}" ${n&&t.subtitleEntity?`data-more-info="${y(t.subtitleEntity)}"`:""}>${y(t.subtitle)}</span>`:""}
            </div>
          </div>
          <div class="header-right">
            ${r}
            ${a}
          </div>
        </div>
        ${o}
        ${s}
        ${l}
      </ha-card>
    `,this.shadowRoot.querySelectorAll("[data-more-info]").forEach(c=>{let d=c.getAttribute("data-more-info");d&&c.addEventListener("click",u=>{u.stopPropagation(),_s(this,d)})}),t.navigationPath){let c=this.shadowRoot.getElementById("vehicle-header"),d=this.shadowRoot.querySelector(".battery-block"),u=()=>{O("light"),_u(t.navigationPath)};c&&(c.addEventListener("click",u),c.addEventListener("keydown",p=>{p.target?.closest?.("button")||(p.key==="Enter"||p.key===" ")&&(p.preventDefault(),u())})),d&&d.addEventListener("click",u)}this.shadowRoot.querySelectorAll(".action-btn").forEach(c=>{let d=Number(c.getAttribute("data-action-index")),u=t.actions[d];if(!u)return;let p=!1,h=0,m=0,g=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};c.addEventListener("pointerdown",f=>{f.button!==0||!u.entityId||(p=!1,h=f.clientX,m=f.clientY,g(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,p=!0,O("medium"),_s(this,u.entityId)},520))}),c.addEventListener("pointermove",f=>{this._holdTimerId!==null&&(Math.abs(f.clientX-h)>10||Math.abs(f.clientY-m)>10)&&g()}),c.addEventListener("pointerup",g),c.addEventListener("pointercancel",g),c.addEventListener("pointerleave",g),c.addEventListener("contextmenu",f=>f.preventDefault()),c.addEventListener("click",f=>{if(f.stopPropagation(),p){p=!1;return}typeof u.run=="function"&&(O("light"),u.run())})})}};customElements.get("mj-vehicle-card")||customElements.define("mj-vehicle-card",Ha);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-vehicle-card")||window.customCards.push({type:"mj-vehicle-card",name:"MJ Vehicle card",description:"Native-look vehicle card with battery bar, status badges, clickable more-info, and quick controls.",preview:!0});var _r={en:{"card.name":"MJ Weather","card.description":"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.","editor.entity":"Weather entity (optional, auto-discovered)","editor.mode":"Display mode","weather.empty":"No weather entity found.","weather.feels_like":"Feels like {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Now","weather.today":"Today","weather.hourly":"Hourly forecast","weather.daily":"7-day forecast","weather.loading_forecast":"Loading forecast...","weather.no_forecast":"Forecast unavailable","weather.details":"Conditions","weather.wind":"Wind","weather.gust":"Gusts {value}","weather.humidity":"Humidity","weather.dew_point":"Dew point {value}","weather.pressure":"Pressure","weather.clouds":"Cloud cover","weather.uv":"UV index","weather.visibility":"Visibility","weather.precipitation":"Precipitation","weather.feels_like_label":"Feels like","weather.measured_outside":"Measured outside","weather.alert_title":"Weather alert","weather.my_location":"My location","weather.alert_level_yellow":"Yellow warning","weather.alert_level_orange":"Orange warning","weather.alert_level_red":"Red warning","weather.alert_impacts":"Possible impacts","weather.alert_instruction":"Recommended action","weather.alert_details":"Sensor details","weather.alert_until":"Until {time}","weather.tomorrow":"Tomorrow","scale.uv_low":"Low","scale.uv_moderate":"Moderate","scale.uv_high":"High","scale.uv_very_high":"Very high","scale.uv_extreme":"Extreme","scale.pressure_low":"Low","scale.pressure_normal":"Normal","scale.pressure_high":"High","scale.clouds_clear":"Clear","scale.clouds_few":"Mostly clear","scale.clouds_partly":"Partly cloudy","scale.clouds_overcast":"Overcast","scale.wind_calm":"Calm","scale.wind_light":"Light breeze","scale.wind_gentle":"Gentle breeze","scale.wind_moderate":"Moderate wind","scale.wind_fresh":"Fresh wind","scale.wind_strong":"Strong wind","scale.wind_gale":"Gale","scale.rain_chance":"{percent}% chance","sun.title":"Sun","sun.daylight":"Daylight","sun.elevation":"Elevation","sun.azimuth":"Azimuth","sun.dawn":"Dawn","sun.sunrise":"Sunrise","sun.noon":"Solar noon","sun.sunset":"Sunset","sun.dusk":"Dusk","sun.until_sunset":"Sunset in {duration}","sun.until_sunrise":"Sunrise in {duration}","sun.above_horizon":"Above horizon","sun.below_horizon":"Below horizon","sun.midnight_sun":"Midnight sun","sun.polar_night":"Polar night","moon.title":"Moon","moon.illumination":"{percent}% lit","moon.age":"Day {days} of 29.5","moon.next_full":"Next full moon","moon.next_new":"Next new moon","moon.in_days":"in {days} d","moon.tomorrow":"tomorrow","moon.today":"today","moon.phase.new_moon":"New moon","moon.phase.waxing_crescent":"Waxing crescent","moon.phase.first_quarter":"First quarter","moon.phase.waxing_gibbous":"Waxing gibbous","moon.phase.full_moon":"Full moon","moon.phase.waning_gibbous":"Waning gibbous","moon.phase.last_quarter":"Last quarter","moon.phase.waning_crescent":"Waning crescent","cond.clear-night":"Clear night","cond.cloudy":"Cloudy","cond.exceptional":"Exceptional","cond.fog":"Fog","cond.hail":"Hail","cond.lightning":"Lightning","cond.lightning-rainy":"Thunderstorm","cond.partlycloudy":"Partly cloudy","cond.pouring":"Heavy rain","cond.rainy":"Rainy","cond.snowy":"Snowy","cond.snowy-rainy":"Sleet","cond.sunny":"Sunny","cond.windy":"Windy","cond.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Vejr","card.description":"Vejroversigt i native stil med timekurve, 7-dages temperatur-bars, solbue og pr\xE6cise m\xE5nefaser.","editor.entity":"Vejrentitet (valgfri, findes automatisk)","editor.mode":"Visningstilstand","weather.empty":"Ingen vejrentitet fundet.","weather.feels_like":"F\xF8les som {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Nu","weather.today":"I dag","weather.hourly":"Time for time","weather.daily":"7-dages prognose","weather.loading_forecast":"Henter prognose...","weather.no_forecast":"Prognose ikke tilg\xE6ngelig","weather.details":"Vejrforhold","weather.wind":"Vind","weather.gust":"Vindst\xF8d {value}","weather.humidity":"Luftfugtighed","weather.dew_point":"Dugpunkt {value}","weather.pressure":"Lufttryk","weather.clouds":"Skyd\xE6kke","weather.uv":"UV-indeks","weather.visibility":"Sigtbarhed","weather.precipitation":"Nedb\xF8r","weather.feels_like_label":"F\xF8les som","weather.measured_outside":"M\xE5lt udend\xF8rs","weather.alert_title":"Vejrvarsel","weather.my_location":"Min position","weather.alert_level_yellow":"Gult varsel","weather.alert_level_orange":"Orange varsel","weather.alert_level_red":"R\xF8dt varsel","weather.alert_impacts":"Mulige konsekvenser","weather.alert_instruction":"Anbefalet handling","weather.alert_details":"Sensordetaljer","weather.alert_until":"Indtil {time}","weather.tomorrow":"I morgen","scale.uv_low":"Lav","scale.uv_moderate":"Moderat","scale.uv_high":"H\xF8j","scale.uv_very_high":"Meget h\xF8j","scale.uv_extreme":"Ekstrem","scale.pressure_low":"Lavt","scale.pressure_normal":"Normalt","scale.pressure_high":"H\xF8jt","scale.clouds_clear":"Klart","scale.clouds_few":"Let skyet","scale.clouds_partly":"Delvist skyet","scale.clouds_overcast":"Overskyet","scale.wind_calm":"Stille","scale.wind_light":"Svag vind","scale.wind_gentle":"Let vind","scale.wind_moderate":"J\xE6vn vind","scale.wind_fresh":"Frisk vind","scale.wind_strong":"H\xE5rd vind","scale.wind_gale":"Kuling","scale.rain_chance":"{percent}% risiko","sun.title":"Sol","sun.daylight":"Dagslys","sun.elevation":"Solh\xF8jde","sun.azimuth":"Retning","sun.dawn":"Daggry","sun.sunrise":"Solopgang","sun.noon":"Middag","sun.sunset":"Solnedgang","sun.dusk":"Skumring","sun.until_sunset":"Solnedgang om {duration}","sun.until_sunrise":"Solopgang om {duration}","sun.above_horizon":"Over horisonten","sun.below_horizon":"Under horisonten","sun.midnight_sun":"Midnatssol","sun.polar_night":"Polarnat","moon.title":"M\xE5ne","moon.illumination":"{percent}% belyst","moon.age":"Dag {days} af 29,5","moon.next_full":"N\xE6ste fuldm\xE5ne","moon.next_new":"N\xE6ste nym\xE5ne","moon.in_days":"om {days} d","moon.tomorrow":"i morgen","moon.today":"i dag","moon.phase.new_moon":"Nym\xE5ne","moon.phase.waxing_crescent":"Tiltagende m\xE5ne","moon.phase.first_quarter":"F\xF8rste kvarter","moon.phase.waxing_gibbous":"Tiltagende gibb\xF8s","moon.phase.full_moon":"Fuldm\xE5ne","moon.phase.waning_gibbous":"Aftagende gibb\xF8s","moon.phase.last_quarter":"Sidste kvarter","moon.phase.waning_crescent":"Aftagende m\xE5ne","cond.clear-night":"Klar nat","cond.cloudy":"Overskyet","cond.exceptional":"Us\xE6dvanligt","cond.fog":"T\xE5ge","cond.hail":"Hagl","cond.lightning":"Lyn","cond.lightning-rainy":"Tordenvejr","cond.partlycloudy":"Delvist skyet","cond.pouring":"Skybrud","cond.rainy":"Regn","cond.snowy":"Sne","cond.snowy-rainy":"Slud","cond.sunny":"Solskin","cond.windy":"Bl\xE6sende","cond.windy-variant":"Bl\xE6sende & skyet"}},ja={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"},bs={sunny:{fg:"#ffb300",tint:"rgba(255, 179, 0, 0.16)",border:"rgba(255, 179, 0, 0.28)"},partlycloudy:{fg:"#42a5f5",tint:"rgba(66, 165, 245, 0.14)",border:"rgba(66, 165, 245, 0.26)"},cloudy:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},fog:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},rainy:{fg:"#29b6f6",tint:"rgba(41, 182, 246, 0.16)",border:"rgba(41, 182, 246, 0.28)"},pouring:{fg:"#1e88e5",tint:"rgba(30, 136, 229, 0.18)",border:"rgba(30, 136, 229, 0.3)"},"lightning-rainy":{fg:"#7e57c2",tint:"rgba(126, 87, 194, 0.18)",border:"rgba(126, 87, 194, 0.3)"},lightning:{fg:"#ab47bc",tint:"rgba(171, 71, 188, 0.16)",border:"rgba(171, 71, 188, 0.28)"},snowy:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"snowy-rainy":{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},hail:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"clear-night":{fg:"#5c6bc0",tint:"rgba(92, 107, 192, 0.18)",border:"rgba(92, 107, 192, 0.3)"},windy:{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"},"windy-variant":{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"}},vu=["N","NE","E","SE","S","SW","W","NW"],wu=["N","N\xD8","\xD8","S\xD8","S","SV","V","NV"],xu=["outside","outdoor","garden","yard","backyard","patio","balcony","terrace","driveway","exterior","ude","udend\xF8rs","have","terrasse","altan","indk\xF8rsel"],ku=new Set(["wind_speed","wind_direction","precipitation","precipitation_intensity","atmospheric_pressure","irradiance"]),Su=29.530588861,Ki=new Map,Eu=10*60*1e3,Tu=45*1e3,Au=20;function Q(i,e="en",t={}){let r=(_r[e]||_r.en)[i]??_r.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Yt(i,e="\xB0C",t=0){let n=Number(i);return Number.isNaN(n)?"":`${t>0?n.toFixed(t):String(Math.round(n))}${e==="\xB0C"||e==="\xB0F"?"\xB0":` ${e}`}`}function $u(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||null}catch{return null}}function Mu(i,e,t){if(!e||!i||Number.isNaN(i.getTime()))return"";let n=$u();if(n&&n===e)return"";try{let r=t==="da"?"da-DK":"en-GB";return new Intl.DateTimeFormat(r,{timeZone:e,timeZoneName:"short"}).formatToParts(i).find(o=>o.type==="timeZoneName")?.value||""}catch{return""}}function jt(i,e=null){if(!i||Number.isNaN(i.getTime()))return"--:--";if(e)try{let r=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e}).formatToParts(i),a=r.find(s=>s.type==="hour")?.value,o=r.find(s=>s.type==="minute")?.value;if(a&&o)return`${a.padStart(2,"0")}:${o.padStart(2,"0")}`}catch{}let t=String(i.getHours()).padStart(2,"0"),n=String(i.getMinutes()).padStart(2,"0");return`${t}:${n}`}function Fa(i,e){let t=Math.max(0,Math.round(i)),n=Math.floor(t/60),r=t%60,a=e==="da"?"t":"h";return n<=0?`${r}m`:`${n}${a} ${String(r).padStart(2,"0")}m`}function fr(i,e){let t=Number(i);if(Number.isNaN(t))return"";let n=(t%360+360)%360,r=Math.round(n/45)%8;return(e==="da"?wu:vu)[r]}function Cu(i,e){let t=Number(i);if(Number.isNaN(t))return 0;let n=String(e||"km/h").toLowerCase();return n==="m/s"?t*3.6:n==="mph"?t*1.60934:n==="kn"||n==="kt"?t*1.852:t}function Lu(i,e,t){let n=Cu(i,e);return n<2?Q("scale.wind_calm",t):n<12?Q("scale.wind_light",t):n<20?Q("scale.wind_gentle",t):n<29?Q("scale.wind_moderate",t):n<39?Q("scale.wind_fresh",t):n<50?Q("scale.wind_strong",t):Q("scale.wind_gale",t)}function Iu(i,e){let t=Number(i);return Number.isNaN(t)||t<3?{label:Q("scale.uv_low",e),color:"#66bb6a"}:t<6?{label:Q("scale.uv_moderate",e),color:"#ffb300"}:t<8?{label:Q("scale.uv_high",e),color:"#ff9800"}:t<11?{label:Q("scale.uv_very_high",e),color:"#f44336"}:{label:Q("scale.uv_extreme",e),color:"#ab47bc"}}function Pu(i,e,t){let n=Number(i);if(Number.isNaN(n))return"";let r=String(e||"hPa").toLowerCase().includes("inhg")?n*33.8639:n;return r<1005?Q("scale.pressure_low",t):r>1022?Q("scale.pressure_high",t):Q("scale.pressure_normal",t)}function Nu(i,e){let t=Number(i);return Number.isNaN(t)?"":t<15?Q("scale.clouds_clear",e):t<45?Q("scale.clouds_few",e):t<80?Q("scale.clouds_partly",e):Q("scale.clouds_overcast",e)}function Ba(i,e="\xB0C"){let t=Number(i);return Number.isNaN(t)?"#42a5f5":(String(e).includes("F")&&(t=(t-32)/1.8),t<=-2?"#4fc3f7":t<=3?"#29b6f6":t<=8?"#26c6da":t<=13?"#4db6ac":t<=18?"#66bb6a":t<=23?"#ffb300":t<=28?"#ff7043":"#ef5350")}function Ru(i,e,t,n){if(Number.isNaN(i))return null;let r=0;if(!Number.isNaN(e)){let a=String(t||"km/h").toLowerCase();a==="m/s"?r=e*3.6:a==="mph"?r=e*1.60934:a==="kn"||a==="kt"?r=e*1.852:r=e}if(i<=10&&r>4.8){let a=Math.pow(r,.16);return 13.12+.6215*i-11.37*a+.3965*i*a}if(i>=27&&!Number.isNaN(n)&&n>=40){let a=i*1.8+32,o=n;return(-42.379+2.04901523*a+10.14333127*o-.22475541*a*o-.00683783*a*a-.05481717*o*o+.00122874*a*a*o+85282e-8*a*o*o-199e-8*a*a*o*o-32)/1.8}return i}function Sn(i,e){let t=i+e,n=t/1236.85,r=n*n,a=r*n,o=a*n,s=245155009766e-5+Su*t+15437e-8*r-15e-8*a+73e-11*o,l=Math.PI/180,c=1-.002516*n-74e-7*r,d=(2.5534+29.1053567*t-14e-7*r-11e-8*a)*l,u=(201.5643+385.81693528*t+.0107582*r+1238e-8*a-58e-9*o)*l,p=(160.7108+390.67050284*t-.0016118*r-227e-8*a+11e-9*o)*l,h=(124.7746-1.56375588*t+.0020672*r+215e-8*a)*l,m=0;if(e===0)m=-.4072*Math.sin(u)+.17241*c*Math.sin(d)+.01608*Math.sin(2*u)+.01039*Math.sin(2*p)+.00739*c*Math.sin(u-d)-.00514*c*Math.sin(u+d)+.00208*c*c*Math.sin(2*d)-.00111*Math.sin(u-2*p)-57e-5*Math.sin(u+2*p)+56e-5*c*Math.sin(2*u+d)-42e-5*Math.sin(3*u)+42e-5*c*Math.sin(d+2*p)+38e-5*c*Math.sin(d-2*p)-24e-5*c*Math.sin(2*u-d)-17e-5*Math.sin(h);else if(e===.5)m=-.40614*Math.sin(u)+.17302*c*Math.sin(d)+.01614*Math.sin(2*u)+.01043*Math.sin(2*p)+.00734*c*Math.sin(u-d)-.00515*c*Math.sin(u+d)+.00209*c*c*Math.sin(2*d)-.00111*Math.sin(u-2*p)-57e-5*Math.sin(u+2*p)+56e-5*c*Math.sin(2*u+d)-42e-5*Math.sin(3*u)+42e-5*c*Math.sin(d+2*p)+38e-5*c*Math.sin(d-2*p)-24e-5*c*Math.sin(2*u-d)-17e-5*Math.sin(h);else{m=-.62801*Math.sin(u)+.17172*c*Math.sin(d)-.01183*c*Math.sin(u+d)+.00862*Math.sin(2*u)+.00804*Math.sin(2*p)+.00454*c*Math.sin(u-d)+.00204*c*c*Math.sin(2*d)-.0018*Math.sin(u-2*p)-7e-4*Math.sin(u+2*p)-4e-4*Math.sin(3*u);let f=.00306-38e-5*c*Math.cos(d)+26e-5*Math.cos(u)-2e-5*Math.cos(u-d)+2e-5*Math.cos(u+d)+2e-5*Math.cos(2*p);m+=e===.25?f:-f}s+=m;let g=(s-24405875e-1)*864e5-69e3;return new Date(g)}function Du(i=new Date){let e=i.getTime(),t=i.getUTCFullYear()+(i.getUTCMonth()+i.getUTCDate()/31)/12,n=Math.floor((t-2e3)*12.3685),r=h=>{for(let m=n-2;m<=n+3;m+=1){let g=Sn(m,h);if(g.getTime()>e)return g}return Sn(n+1,h)},a=Sn(n-2,0),o=Sn(n+2,0);for(let h=n-2;h<=n+3;h+=1){let m=Sn(h,0);if(m.getTime()<=e)a=m;else{o=m;break}}let s=r(.5),l=Math.max(1,o.getTime()-a.getTime()),c=Math.max(0,Math.min(1,(e-a.getTime())/l)),d=(e-a.getTime())/864e5,u=Math.round((1-Math.cos(c*2*Math.PI))/2*100),p="new_moon";return c<.03||c>=.97?p="new_moon":c<.22?p="waxing_crescent":c<.28?p="first_quarter":c<.47?p="waxing_gibbous":c<.53?p="full_moon":c<.72?p="waning_gibbous":c<.78?p="last_quarter":p="waning_crescent",{phaseFraction:c,ageDays:d,illuminationPercent:u,computedPhaseKey:p,nextFullMoon:s,nextNewMoon:o}}function Ou(i,e=48,t=!1){let o=i*2*Math.PI,s=Math.cos(o),l=Math.abs(s)*20,c=i<=.5,d="";if(i<=.01||i>=.99)d="";else if(i>=.49&&i<=.51)d='<circle cx="24" cy="24" r="20" fill="url(#mjMoonLit)" />';else if(c){let p=s>0?0:1;d=`<path d="M 24 4 A 20 20 0 0 1 24 44 A ${l.toFixed(2)} 20 0 0 ${p} 24 4 Z" fill="url(#mjMoonLit)" />`}else{let p=s>0?1:0;d=`<path d="M 24 4 A 20 20 0 0 0 24 44 A ${l.toFixed(2)} 20 0 0 ${p} 24 4 Z" fill="url(#mjMoonLit)" />`}let u=`
    ${d}
    <circle cx="19" cy="18" r="2.2" fill="rgba(120, 100, 50, 0.14)" />
    <circle cx="29" cy="28" r="3" fill="rgba(120, 100, 50, 0.12)" />
    <circle cx="26" cy="16" r="1.4" fill="rgba(120, 100, 50, 0.12)" />
  `;return`
    <svg viewBox="0 0 48 48" width="${e}" height="${e}" class="moon-svg" aria-hidden="true">
      <defs>
        <radialGradient id="mjMoonLit" cx="38%" cy="34%" r="72%">
          <stop offset="0%" stop-color="#fff8dc" />
          <stop offset="68%" stop-color="#f3d98b" />
          <stop offset="100%" stop-color="#d4b15d" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="rgba(127, 138, 165, 0.22)" stroke="rgba(243, 217, 139, 0.35)" stroke-width="1" />
      ${t?`<g transform="translate(48, 0) scale(-1, 1)">${u}</g>`:u}
    </svg>
  `}function ys(i,e,t,n=null){if(!i||Number.isNaN(i.getTime()))return{dateTime:"--",relative:""};let r=t==="da"?"da-DK":"en-GB",a="";try{a=i.toLocaleDateString(r,n?{day:"numeric",month:"short",timeZone:n}:{day:"numeric",month:"short"})}catch{a=i.toLocaleDateString(r,{day:"numeric",month:"short"})}let o=jt(i,n),s=Math.round((i.getTime()-e.getTime())/864e5),l="";return s<=0?l=Q("moon.today",t):s===1?l=Q("moon.tomorrow",t):l=Q("moon.in_days",t,{days:s}),{dateTime:`${a} \xB7 ${o}`,relative:l}}var Hu=15,ht=Math.PI/180,Yi=180/Math.PI;function ju(i,e,t,n){let r=(t-i)*ht,a=(n-e)*ht,o=Math.sin(r/2),s=Math.sin(a/2),l=o*o+Math.cos(i*ht)*Math.cos(t*ht)*s*s;return 2*6371*Math.asin(Math.min(1,Math.sqrt(Math.max(0,l))))}function Tn(i){let t=(i/864e5+24405875e-1-2451545)/36525,n=((280.46646+t*(36000.76983+3032e-7*t))%360+360)%360,a=(357.52911+t*(35999.05029-1537e-7*t))*ht,o=.016708634-t*(42037e-9+1267e-10*t),s=Math.sin(a)*(1.914602-t*(.004817+14e-6*t))+Math.sin(2*a)*(.019993-101e-6*t)+Math.sin(3*a)*289e-6,l=n+s,c=(125.04-1934.136*t)*ht,d=(l-.00569-.00478*Math.sin(c))*ht,p=(23+(26+(21.448-t*(46.815+t*(59e-5-.001813*t)))/60)/60+.00256*Math.cos(c))*ht,h=Math.asin(Math.max(-1,Math.min(1,Math.sin(p)*Math.sin(d)))),m=Math.tan(p/2),g=m*m,f=n*ht,_=4*Yi*(g*Math.sin(2*f)-2*o*Math.sin(a)+4*o*g*Math.sin(a)*Math.cos(2*f)-.5*g*g*Math.sin(4*f)-1.25*o*o*Math.sin(2*a));return{declinationRad:h,equationOfTimeMinutes:_}}function Fu(i,e,t){let{declinationRad:n,equationOfTimeMinutes:r}=Tn(i),a=new Date(i),l=((a.getUTCHours()*60+a.getUTCMinutes()+a.getUTCSeconds()/60+r+4*t)%1440+1440)%1440/4-180,c=l*ht,d=e*ht,u=Math.max(-1,Math.min(1,Math.sin(d)*Math.sin(n)+Math.cos(d)*Math.cos(n)*Math.cos(c))),p=Math.acos(u),h=90-p*Yi,m=0;if(h>85)m=0;else if(h>5){let b=Math.tan(h*ht);m=(58.1/b-.07/b**3+86e-6/b**5)/3600}else if(h>-.575)m=(1735+h*(-518.2+h*(103.4+h*(-12.79+h*.711))))/3600;else{let b=Math.tan(h*ht);m=b!==0?-20.774/b/3600:0}let g=h+m,f=Math.sin(p),_=180;if(f>1e-6&&Math.abs(Math.cos(d))>1e-6){let b=Math.max(-1,Math.min(1,(Math.sin(d)*u-Math.sin(n))/(Math.cos(d)*f))),v=Math.acos(b)*Yi;_=l>0?(v+180)%360:(540-v)%360}return{rawElevationDeg:h,elevationDeg:g,azimuthDeg:_,isAboveHorizon:h>=-.833}}function vs(i,e,t){let r=e*ht,a=i;for(let c=0;c<2;c+=1){let{equationOfTimeMinutes:d}=Tn(a),p=Math.floor(a/864e5)*864e5+(720-4*t-d)*6e4;for(;p-i>864e5/2;)p-=864e5;for(;p-i<-864e5/2;)p+=864e5;a=p}let o=c=>{let d=c*ht,u=f=>{let{declinationRad:_}=Tn(f),b=Math.cos(r)*Math.cos(_);return Math.abs(b)<1e-10?Math.sin(r)*Math.sin(_)>=Math.cos(d)?-2:2:(Math.cos(d)-Math.sin(r)*Math.sin(_))/b},p=u(a);if(p<-1)return{riseMs:null,setMs:null,polarState:"midnight_sun"};if(p>1)return{riseMs:null,setMs:null,polarState:"polar_night"};let h=Math.acos(p)*Yi*4*6e4,m=a-h,g=a+h;for(let f=0;f<2;f+=1){let _=u(m);if(_>=-1&&_<=1){let{equationOfTimeMinutes:v}=Tn(m),x=Math.floor(a/864e5)*864e5+(720-4*t-v)*6e4;for(;x-a>864e5/2;)x-=864e5;for(;x-a<-864e5/2;)x+=864e5;m=x-Math.acos(_)*Yi*4*6e4}let b=u(g);if(b>=-1&&b<=1){let{equationOfTimeMinutes:v}=Tn(g),x=Math.floor(a/864e5)*864e5+(720-4*t-v)*6e4;for(;x-a>864e5/2;)x-=864e5;for(;x-a<-864e5/2;)x+=864e5;g=x+Math.acos(b)*Yi*4*6e4}}return{riseMs:m,setMs:g,polarState:"normal"}},s=o(90.833),l=o(96);return{solarNoonMs:a,riseMs:s.riseMs,setMs:s.setMs,dawnMs:l.riseMs,duskMs:l.setMs,polarState:s.polarState}}function ws(i,e,t=new Date){let n=t.getTime(),r=864e5,a=e/15*36e5,s=Math.floor((n+a)/r)*r-a+r/2,l=vs(s,i,e),c=vs(s+r,i,e),d=Fu(n,i,e);if(l.polarState==="midnight_sun"){let w=Math.max(0,Math.min(1,((n-(l.solarNoonMs-r/2))%r+r)%r/r));return{entityId:null,isComputed:!0,polarState:"midnight_sun",isAboveHorizon:!0,isPreDawn:!1,elevation:d.elevationDeg,azimuth:d.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:null,nextDusk:null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:1440,dayProgress:w,minutesToTransition:null}}if(l.polarState==="polar_night")return{entityId:null,isComputed:!0,polarState:"polar_night",isAboveHorizon:!1,isPreDawn:n<l.solarNoonMs,elevation:d.elevationDeg,azimuth:d.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:0,dayProgress:0,minutesToTransition:null};let u=l.riseMs!==null?new Date(l.riseMs):null,p=l.setMs!==null?new Date(l.setMs):null,h=u&&p?n>=u.getTime()&&n<p.getTime():d.isAboveHorizon,m=!!(u&&n<u.getTime()),g=u&&n<u.getTime()?u:c.riseMs!==null?new Date(c.riseMs):u,f=p&&n<p.getTime()?p:c.setMs!==null?new Date(c.setMs):p,_=null,b=h?.5:0;if(u&&p&&p.getTime()>u.getTime()){let w=p.getTime()-u.getTime();_=Math.round(w/6e4),h?b=Math.max(0,Math.min(1,(n-u.getTime())/w)):b=m?0:1}let v=h?f?f.getTime()-n:null:g?g.getTime()-n:null;return{entityId:null,isComputed:!0,polarState:"normal",isAboveHorizon:h,isPreDawn:m,elevation:d.elevationDeg,azimuth:d.azimuthDeg,todayRise:u,todaySet:p,nextRising:g,nextSetting:f,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:_,dayProgress:b,minutesToTransition:v!==null?Math.max(0,Math.round(v/6e4)):null}}function xs(i,e=new Date){let t=i?.states?.["sun.sun"];if(!t)return null;let n=t.attributes||{},r=t.state==="above_horizon",a=Number(n.elevation),o=Number(n.azimuth),s=x=>{if(!x)return null;let S=new Date(x);return Number.isNaN(S.getTime())?null:S},l=s(n.next_rising),c=s(n.next_setting),d=s(n.next_dawn),u=s(n.next_dusk),p=s(n.next_noon),h=e.getTime(),m=l,g=c,f=864e5;l&&c&&(r?(g=c,m=new Date(l.getTime()-f)):l.getTime()<c.getTime()?(m=l,g=c):(m=new Date(l.getTime()-f),g=c));let _=null,b=r?.5:0;if(m&&g&&g.getTime()>m.getTime()){let x=g.getTime()-m.getTime();_=Math.round(x/6e4),r?b=Math.max(0,Math.min(1,(h-m.getTime())/x)):b=h<m.getTime()?0:1}let v=r?c?c.getTime()-h:null:l?l.getTime()-h:null,w=!!(!r&&(p?p.getTime()-h<12*36e5:m&&h<m.getTime()));return{entityId:"sun.sun",isComputed:!1,polarState:"normal",isAboveHorizon:r,isPreDawn:w,elevation:Number.isNaN(a)?null:a,azimuth:Number.isNaN(o)?null:o,todayRise:m,todaySet:g,nextRising:l,nextSetting:c,nextDawn:d,nextDusk:u,nextNoon:p,daylightMinutes:_,dayProgress:b,minutesToTransition:v!==null?Math.max(0,Math.round(v/6e4)):null}}function Bu(i,e,t=new Date){let n=e?.latitude!=null&&e?.longitude!=null;if(e?.isHome){let o=xs(i,t);return o||(n?ws(e.latitude,e.longitude,t):null)}if(!n)return null;let r=i?.config?.latitude!=null?Number(i.config.latitude):i?.states?.["zone.home"]?.attributes?.latitude!=null?Number(i.states["zone.home"].attributes.latitude):null,a=i?.config?.longitude!=null?Number(i.config.longitude):i?.states?.["zone.home"]?.attributes?.longitude!=null?Number(i.states["zone.home"].attributes.longitude):null;if(r!==null&&a!==null&&Number.isFinite(r)&&Number.isFinite(a)&&ju(e.latitude,e.longitude,r,a)<=Hu){let o=xs(i,t);if(o)return o}return ws(e.latitude,e.longitude,t)}function qu(i,e=!1,t=null){let r=e?76:94,a=e?54:66,o=22,s=238,l=s-o,c=e?40:50,d=w=>{let x=o+w*l,S=a-Math.sin(w*Math.PI)*c;return{x,y:S}},u=36,p=[];for(let w=0;w<=u;w+=1)p.push(d(w/u));let h=p.map((w,x)=>`${x===0?"M":"L"} ${w.x.toFixed(1)} ${w.y.toFixed(1)}`).join(" "),m=`${h} L ${s} ${a} L ${o} ${a} Z`,g="",f=o,_=a+8;if(i.isAboveHorizon){let w=Math.max(.02,Math.min(.98,i.dayProgress)),x=d(w);f=x.x,_=x.y;let S=Math.max(2,Math.round(w*u)),A=[];for(let k=0;k<=S;k+=1)A.push(d(k/S*w));g=A.map((k,$)=>`${$===0?"M":"L"} ${k.x.toFixed(1)} ${k.y.toFixed(1)}`).join(" ")}else f=!!i.isPreDawn?o-6:s+6,_=a+10;let b=i.polarState==="midnight_sun"?"00:00":jt(i.todayRise||i.nextRising,t),v=i.polarState==="midnight_sun"?"24:00":jt(i.todaySet||i.nextSetting,t);return`
    <svg viewBox="0 0 260 ${r}" class="sun-arc-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mjSunArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(255, 179, 0, 0.28)" />
          <stop offset="100%" stop-color="rgba(255, 179, 0, 0.02)" />
        </linearGradient>
      </defs>
      <path d="${m}" fill="url(#mjSunArea)" />
      <line x1="8" y1="${a}" x2="252" y2="${a}" stroke="rgba(127, 127, 127, 0.3)" stroke-width="1" stroke-dasharray="3 3" />
      <path d="${h}" fill="none" stroke="rgba(255, 179, 0, 0.32)" stroke-width="2" stroke-linecap="round" />
      ${g?`<path d="${g}" fill="none" stroke="#ffb300" stroke-width="2.6" stroke-linecap="round" />`:""}
      <circle cx="${o}" cy="${a}" r="2.6" fill="rgba(255, 179, 0, 0.7)" />
      <circle cx="${s}" cy="${a}" r="2.6" fill="rgba(255, 138, 101, 0.7)" />
      ${i.isAboveHorizon?`
            <circle cx="${f.toFixed(1)}" cy="${_.toFixed(1)}" r="8.5" fill="rgba(255, 179, 0, 0.26)" />
            <circle cx="${f.toFixed(1)}" cy="${_.toFixed(1)}" r="4.5" fill="#ffb300" stroke="#ffffff" stroke-width="1.4" />
          `:`
            <circle cx="${f.toFixed(1)}" cy="${_.toFixed(1)}" r="4" fill="#7986cb" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" />
          `}
      <text x="${o}" y="${r-2}" text-anchor="start" class="sun-svg-label">${y(b)}</text>
      <text x="${s}" y="${r-2}" text-anchor="end" class="sun-svg-label">${y(v)}</text>
    </svg>
  `}function En(i,e,t){if(!i||Number.isNaN(i.getTime()))return"";let n=i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate(),r=jt(i);if(n)return r;let a=new Date(e.getFullYear(),e.getMonth(),e.getDate()+1);if(i.getFullYear()===a.getFullYear()&&i.getMonth()===a.getMonth()&&i.getDate()===a.getDate())return`${Q("weather.tomorrow",t)} ${r}`;let s=t==="da"?"da-DK":"en-GB",l=i.toLocaleDateString(s,{weekday:"short"});return l=l.charAt(0).toUpperCase()+l.slice(1).replace(/\.$/,""),`${l} ${r}`}function zu(i,e,t){let n=new Date,r=i?new Date(i):null,a=e?new Date(e):null,o=r&&!Number.isNaN(r.getTime()),s=a&&!Number.isNaN(a.getTime());return o&&s?r.getTime()<=n.getTime()?Q("weather.alert_until",t,{time:En(a,n,t)}):`${En(r,n,t)} \u2013 ${En(a,n,t)}`:s?Q("weather.alert_until",t,{time:En(a,n,t)}):o?En(r,n,t):""}function Vu(i,e){if(!e)return!1;let t=i?.areas?.[e],n=t?.floor_id?i?.floors?.[t.floor_id]:null;return[t?.name||"",n?.name||""].map(a=>a.toLowerCase()).filter(Boolean).some(a=>xu.some(o=>a.includes(o)))}function ks(i){for(let[e,t]of Object.entries(i?.entities||{}))if(t?.platform==="moon"&&!t.disabled_by&&!t.hidden_by&&i?.states?.[e])return e;for(let e of Object.keys(i?.states||{}))if(e.startsWith("sensor.")&&e.includes("moon_phase"))return e;return null}function Uu(i,e){let t=new Set(e?.excluded_entities||[]),n=new Set(e?.excluded_labels||[]),r=new Set(e?.outdoor_entities||[]),a=new Set(e?.outdoor_area_ids||[]),o=String(e?.vehicle_label||"vehicle").toLowerCase(),s=[];for(let[l,c]of Object.entries(i?.states||{})){if(!l.startsWith("sensor.")||t.has(l))continue;let d=c?.state;if(!d||d==="unavailable"||d==="unknown")continue;let u=i.entities?.[l];if(u&&(u.hidden===!0||u.hidden_by!=null||u.disabled_by!=null))continue;let p=ar(i,u?.device_id);if(p.some(x=>x.disabled_by!=null)||[...Array.isArray(u?.labels)?u.labels:[],...p.flatMap(x=>Array.isArray(x.labels)?x.labels:[])].some(x=>n.has(x)||String(x).toLowerCase()===o))continue;let m=String(u?.platform||"").toLowerCase(),g=l.toLowerCase();if(["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"].some(x=>m.includes(x)||g.includes(x))||m==="sun"||m==="moon"||m==="dynamic_weather")continue;let f=c?.attributes?.device_class||"",_=u?.area_id||p.find(x=>x.area_id)?.area_id||null,b=r.has(l)||_&&a.has(_),v=ku.has(f),w=(f==="temperature"||f==="humidity")&&(Vu(i,_)||g.includes("outdoor")||g.includes("outside"));if(b||v||w){let x=c?.attributes?.unit_of_measurement||"",S=_&&i?.areas?.[_]?.name?i.areas[_].name:"",A=c?.attributes?.friendly_name||l;s.push({entityId:l,name:S&&!A.toLowerCase().includes(S.toLowerCase())?`${S} \xB7 ${A}`:A,value:x?`${d} ${x}`:d,deviceClass:f})}}return s.slice(0,6)}var qa=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hourlyForecast=[],this._dailyForecast=[],this._forecastLoading=!1,this._loadingCacheKey=null,this._selectedEntityId=null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds=new Set,this._lastSignature="",this._throttleTimer=null,this._overflowObservers=[]}static getConfigForm(){return{schema:[{name:"entity",selector:{entity:{domain:"weather"}}},{name:"mode",selector:{select:{mode:"dropdown",options:["full","compact"]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Q(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"full"}}setConfig(e){this._config={entity:"",home_weather_entity:null,locations:[],mode:"full",outdoor_entities:[],outdoor_area_ids:[],excluded_entities:[],excluded_labels:[],vehicle_label:"vehicle",...e||{}},this._lastSignature="",this._hass&&this.isConnected&&(this._ensureForecasts(),this._render(!0))}connectedCallback(){let e=this._config.mode==="compact"?"compact":"full",t=Go(e);this._selectedEntityId=t||null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._lastSignature="",this._hass&&(this._ensureForecasts(),this._render(!1))}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._config.mode==="compact"&&Wo("full",1500),this._cleanupOverflowObservers()}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._ensureForecasts(),this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&(this._ensureForecasts(),this._render(!1))},350))}}getCardSize(){return this._config.mode==="compact"?6:10}getGridOptions(){return{columns:"full"}}_cleanupOverflowObservers(){for(let e of this._overflowObservers)typeof e=="function"?e():e?.disconnect?.();this._overflowObservers=[]}_bindHorizontalOverflowFade(e){e&&this._overflowObservers.push(ut(e))}_resolveLocationsModel(){if(!this._hass)return{locations:[],activeLocation:null};let e=Wt(this._hass,this._config),t=e.locations,n=null;if(this._selectedEntityId&&(n=t.find(r=>r.entityId===this._selectedEntityId)||null),!n&&this._config.entity&&(n=t.find(r=>r.entityId===this._config.entity)||null),n||(n=e.defaultLocation||t[0]||null),!n&&this._config.entity&&this._hass.states?.[this._config.entity]){let a=this._hass.states[this._config.entity].attributes||{};n={entityId:this._config.entity,name:a.friendly_name||this._config.entity,configName:null,isDynamic:!1,isCurrentUserDynamic:!1,isHome:!0,includeOutdoorSensors:!0,regionCode:String(a.region_code||""),regionName:String(a.region_name||""),latitude:a.latitude!=null?Number(a.latitude):null,longitude:a.longitude!=null?Number(a.longitude):null,activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1}}return{locations:t,activeLocation:n}}_getForecastCacheKey(e){if(!e?.entityId)return null;let t=this._hass?.states?.[e.entityId]?.attributes||{},n=t.latitude,r=t.longitude;return n!=null&&r!=null&&!Number.isNaN(Number(n))&&!Number.isNaN(Number(r))?`${e.entityId}@${Number(n).toFixed(2)},${Number(r).toFixed(2)}`:e.entityId}async _ensureForecasts(){let{activeLocation:e}=this._resolveLocationsModel(),t=e?.entityId||null,n=this._getForecastCacheKey(e);if(!t||!n||!this._hass)return;let r=Date.now(),a=Ki.get(n),o=a&&(a.hourly.length>0||a.daily.length>0)?Eu:Tu;if(a&&r-a.fetchedAt<o){(a.hourly!==this._hourlyForecast||a.daily!==this._dailyForecast||this._forecastLoading)&&(this._hourlyForecast=a.hourly,this._dailyForecast=a.daily,this._forecastLoading=!1,this._loadingCacheKey=null,this._render(!0));return}if(this._loadingCacheKey===n)return;this._loadingCacheKey=n,this._forecastLoading=!0;let s=async m=>{try{let g=await this._hass.callWS({type:"call_service",domain:"weather",service:"get_forecasts",service_data:{type:m},target:{entity_id:t},return_response:!0}),_=(g?.response??g)?.[t]?.forecast;return Array.isArray(_)?_:[]}catch{return[]}},[l,c]=await Promise.all([s("hourly"),s("daily")]),d=Array.isArray(this._hass?.states?.[t]?.attributes?.forecast)?this._hass.states[t].attributes.forecast:[],u=l.length>0?l:[],p=c.length>0?c:d;if(Ki.size>=Au&&!Ki.has(n)){let m=Ki.keys().next().value;m!==void 0&&Ki.delete(m)}if(Ki.set(n,{hourly:u,daily:p,fetchedAt:Date.now()}),this._getForecastCacheKey(this._resolveLocationsModel().activeLocation)!==n){this._loadingCacheKey===n&&(this._loadingCacheKey=null);return}this._hourlyForecast=u,this._dailyForecast=p,this._forecastLoading=!1,this._loadingCacheKey=null,this.isConnected&&this._render(!0)}_openMoreInfo(e){e&&(O("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_buildHourlySection(e,t,n,r,a,o,s=null){if(e.length===0)return`
        <ha-card class="section-card">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${y(Q("weather.hourly",a))}</span>
          </div>
          <div class="empty-msg">
            ${y(this._forecastLoading?Q("weather.loading_forecast",a):Q("weather.no_forecast",a))}
          </div>
        </ha-card>
      `;let l=e.slice(0,24),c=l.map(L=>Number(L.temperature)).filter(L=>!Number.isNaN(L)),d=c.length?Math.min(...c):0,u=c.length?Math.max(...c):10,p=Math.max(2,u-d),h=l.map(L=>Math.max(0,Number(L.precipitation||0))),m=Math.max(1,...h),g=h.some(L=>L>0),f=58,_=l.length*f,b=56,v=10,x=b-v-10,S=l.map((L,R)=>{let C=Number(L.temperature),D=Number.isNaN(C)?.5:(C-d)/p;return{x:R*f+f/2,y:v+(1-D)*x}}),A="";for(let L=0;L<S.length;L+=1){let R=S[L];if(L===0)A=`M ${R.x.toFixed(1)} ${R.y.toFixed(1)}`;else{let C=S[L-1],D=(C.x+R.x)/2;A+=` C ${D.toFixed(1)} ${C.y.toFixed(1)}, ${D.toFixed(1)} ${R.y.toFixed(1)}, ${R.x.toFixed(1)} ${R.y.toFixed(1)}`}}let k=`${A} L ${S[S.length-1].x.toFixed(1)} ${b} L ${S[0].x.toFixed(1)} ${b} Z`,$=g?l.map((L,R)=>{let C=Math.max(0,Number(L.precipitation||0));if(C<=0)return"";let D=Math.max(4,C/m*20);return`<rect x="${(R*f+f/2-8).toFixed(1)}" y="${(b-D).toFixed(1)}" width="16" height="${D.toFixed(1)}" rx="3" fill="rgba(41, 182, 246, 0.35)" />`}).join(""):"",E=L=>{let R=Q(`cond.${L?.condition||""}`,a),C=L?.wind_speed!=null?`${Number(L.wind_speed).toFixed(1)} ${r}${L.wind_bearing!=null?` ${fr(L.wind_bearing,a)}`:""}`:"",D=Number(L?.precipitation||0)>=.1?`${Number(L.precipitation).toFixed(1)} ${n}`:L?.precipitation_probability>=40?`${Math.round(L.precipitation_probability)}%`:"";return[R,D,C].filter(Boolean).join(" \xB7 ")},T=Math.max(0,Math.min(l.length-1,this._selectedHourIndex)),P=E(l[T]);return`
      <ha-card class="section-card">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${y(Q("weather.hourly",a))}</span>
          </div>
          <span class="header-meta" id="hourly-meta">${y(P)}</span>
        </div>
        <div class="hourly-scroll" id="hourly-scroll">
          <div class="hourly-inner" style="width:${_}px;">
            <svg viewBox="0 0 ${_} ${b}" width="${_}" height="${b}" class="hourly-curve-svg" aria-hidden="true">
              <defs>
                <linearGradient id="mjTempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="rgba(66, 165, 245, 0.28)" />
                  <stop offset="100%" stop-color="rgba(66, 165, 245, 0.01)" />
                </linearGradient>
              </defs>
              ${$}
              <path d="${k}" fill="url(#mjTempGrad)" />
              <path d="${A}" fill="none" stroke="#42a5f5" stroke-width="2.2" stroke-linecap="round" />
              ${S.map((L,R)=>`
                    <circle
                      data-hour-dot-idx="${R}"
                      cx="${L.x.toFixed(1)}"
                      cy="${L.y.toFixed(1)}"
                      r="${R===T?"4.4":"2.4"}"
                      fill="${R===T?"#42a5f5":"var(--ha-card-background, var(--card-background-color))"}"
                      stroke="#42a5f5"
                      stroke-width="2"
                    />
                  `).join("")}
            </svg>
            <div class="hourly-strip">
              ${l.map((L,R)=>{let C=new Date(L.datetime),D=R===0?Q("weather.now",a):jt(C,s),H=ja[L.condition]||"mdi:weather-cloudy",N=Number(L.precipitation||0),F=Number(L.precipitation_probability||0),G=N>=.1?`${N.toFixed(1)} ${n}`:F>=40?`${Math.round(F)}%`:"";return`
                    <button
                      type="button"
                      class="hour-pill ${R===T?"selected":""}"
                      data-hour-idx="${R}"
                      data-hour-meta="${y(E(L))}"
                    >
                      <span class="hour-time">${y(D)}</span>
                      <ha-icon class="hour-icon" icon="${H}"></ha-icon>
                      <span class="hour-temp">${y(Yt(L.temperature,t))}</span>
                      <span class="hour-precip">${y(G)}</span>
                    </button>
                  `}).join("")}
            </div>
          </div>
        </div>
      </ha-card>
    `}_buildDailySection(e,t,n,r,a,o){if(e.length===0)return"";let s=e.slice(0,7),l=s.map(g=>Number(g.templow??g.temperature)).filter(g=>!Number.isNaN(g)),c=s.map(g=>Number(g.temperature)).filter(g=>!Number.isNaN(g)),d=l.length?Math.min(...l):0,u=c.length?Math.max(...c):15,p=Math.max(1,u-d),h=o==="da"?"da-DK":"en-GB",m=s.map((g,f)=>{let _=new Date(g.datetime),b=f===0?Q("weather.today",o):_.toLocaleDateString(h,{weekday:"short"});b=b.charAt(0).toUpperCase()+b.slice(1).replace(/\.$/,"");let v=ja[g.condition]||"mdi:weather-cloudy",w=Q(`cond.${g.condition||""}`,o),x=Number(g.temperature),S=Number(g.templow??g.temperature),A=Math.max(0,Math.min(100,(S-d)/p*100)),k=Math.max(A+6,Math.min(100,(x-d)/p*100)),$=Math.max(6,k-A),E=Ba(S,n),T=Ba(x,n),P=Number(g.precipitation||0),L=Number(g.precipitation_probability||0),R=P>=.1?`${P.toFixed(1)} ${r}`:L>=40?`${Math.round(L)}%`:"",C="";f===0&&!Number.isNaN(t)&&(C=`<span class="range-now-dot" style="left:${Math.max(A,Math.min(k,(t-d)/p*100)).toFixed(1)}%;"></span>`);let D=[`<span class="daily-detail-chip"><ha-icon icon="${v}"></ha-icon><span>${y(w)}</span></span>`];if(P>=.1||L>=15){let N=[];P>=.1&&N.push(`${P.toFixed(1)} ${r}`),L>=15&&N.push(Q("scale.rain_chance",o,{percent:Math.round(L)})),D.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-rainy"></ha-icon><span>${y(N.join(" \xB7 "))}</span></span>`)}if(g.wind_speed!=null){let N=g.wind_bearing!=null?` ${fr(g.wind_bearing,o)}`:"";D.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-windy"></ha-icon><span>${y(`${Number(g.wind_speed).toFixed(1)} ${a}${N}`)}</span></span>`)}g.humidity!=null&&D.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:water-percent"></ha-icon><span>${Math.round(Number(g.humidity))}%</span></span>`);let H=this._expandedDayIndex===f;return`
          <div class="daily-item ${H?"expanded":""}" data-day-item="${f}">
            <button type="button" class="daily-row" data-day-idx="${f}" aria-expanded="${H?"true":"false"}">
              <span class="daily-day">${y(b)}</span>
              <div class="daily-icon-col">
                <ha-icon icon="${v}"></ha-icon>
                <span class="daily-precip">${y(R)}</span>
              </div>
              <span class="daily-low">${y(Yt(S,n))}</span>
              <div class="daily-range-track">
                <div
                  class="daily-range-fill"
                  style="left:${A.toFixed(1)}%;width:${$.toFixed(1)}%;background:linear-gradient(90deg, ${E} 0%, ${T} 100%);"
                ></div>
                ${C}
              </div>
              <span class="daily-high">${y(Yt(x,n))}</span>
              <ha-icon class="daily-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
            <div class="daily-details">${D.join("")}</div>
          </div>
        `}).join("");return`
      <ha-card class="section-card">
        <div class="card-header">
          <ha-icon icon="mdi:calendar-week"></ha-icon>
          <span>${y(Q("weather.daily",o))}</span>
        </div>
        <div class="daily-list">${m}</div>
      </ha-card>
    `}_buildSunCard(e,t,n,r=null){if(!e)return"";let a=e.polarState==="midnight_sun"?Q("sun.midnight_sun",t):e.polarState==="polar_night"?Q("sun.polar_night",t):e.minutesToTransition!==null?e.isAboveHorizon?Q("sun.until_sunset",t,{duration:Fa(e.minutesToTransition,t)}):Q("sun.until_sunrise",t,{duration:Fa(e.minutesToTransition,t)}):e.isAboveHorizon?Q("sun.above_horizon",t):Q("sun.below_horizon",t),o=Mu(new Date,r,t),s=e.daylightMinutes!==null?Fa(e.daylightMinutes,t):"--",l=n?`
        <div class="astro-foot-row">
          <span>${y(Q("sun.daylight",t))}: <strong>${y(s)}</strong></span>
          ${e.elevation!==null?`<span>${e.elevation.toFixed(1)}\xB0</span>`:""}
        </div>
      `:`
        <div class="sun-schedule">
          <div class="sun-step">
            <span class="sun-step-label">${y(Q("sun.dawn",t))}</span>
            <span class="sun-step-time">${y(jt(e.nextDawn,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${y(Q("sun.sunrise",t))}</span>
            <span class="sun-step-time">${y(jt(e.todayRise||e.nextRising,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${y(Q("sun.noon",t))}</span>
            <span class="sun-step-time">${y(jt(e.nextNoon,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${y(Q("sun.sunset",t))}</span>
            <span class="sun-step-time">${y(jt(e.todaySet||e.nextSetting,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${y(Q("sun.dusk",t))}</span>
            <span class="sun-step-time">${y(jt(e.nextDusk,r))}</span>
          </div>
        </div>
        <div class="astro-foot-row">
          <span>${y(Q("sun.daylight",t))}: <strong>${y(s)}</strong></span>
          ${e.elevation!==null?`<span>${y(Q("sun.elevation",t))}: <strong>${e.elevation.toFixed(1)}\xB0</strong></span>`:""}
          ${e.azimuth!==null?`<span>${y(Q("sun.azimuth",t))}: <strong>${Math.round(e.azimuth)}\xB0 ${y(fr(e.azimuth,t))}</strong></span>`:""}
        </div>
      `,c=!!e.entityId,d=o?`${Q("sun.title",t)} \xB7 ${o}`:Q("sun.title",t);return`
      <ha-card
        class="section-card astro-card ${c?"clickable":""}"
        ${c?`data-more-info="${y(e.entityId)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:weather-sunny" style="color:#ffb300;"></ha-icon>
            <span>${y(d)}</span>
          </div>
          <span class="header-meta">${y(a)}</span>
        </div>
        ${qu(e,n,r)}
        ${l}
      </ha-card>
    `}_buildMoonCard(e,t,n,r){let a=new Date,o=ks(e),s=Du(a),l=o?e?.states?.[o]?.state:null,c=l&&_r.en[`moon.phase.${l}`]?l:s.computedPhaseKey,d=Q(`moon.phase.${c}`,n),u=t?.timezone||null,p=t?.latitude!=null&&Number(t.latitude)<0,h=ys(s.nextFullMoon,a,n,u),m=ys(s.nextNewMoon,a,n,u),g=n==="da"?s.ageDays.toFixed(1).replace(".",","):s.ageDays.toFixed(1);return`
      <ha-card
        class="section-card astro-card ${o?"clickable":""}"
        ${o?`data-more-info="${y(o)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:moon-waning-crescent" style="color:#f3d98b;"></ha-icon>
            <span>${y(Q("moon.title",n))}</span>
          </div>
          <span class="header-meta">${y(Q("moon.illumination",n,{percent:s.illuminationPercent}))}</span>
        </div>
        <div class="moon-main">
          ${Ou(s.phaseFraction,r?46:56,p)}
          <div class="moon-info">
            <div class="moon-phase-name">${y(d)}</div>
            <div class="moon-age">${y(Q("moon.age",n,{days:g}))}</div>
          </div>
        </div>
        <div class="moon-events ${r?"compact":""}">
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-full" style="color:#f3d98b;"></ha-icon>
              <span>${y(Q("moon.next_full",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${y(h.dateTime)}</strong>
              <span class="moon-rel">${y(h.relative)}</span>
            </span>
          </div>
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-new" style="color:var(--secondary-text-color);"></ha-icon>
              <span>${y(Q("moon.next_new",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${y(m.dateTime)}</strong>
              <span class="moon-rel">${y(m.relative)}</span>
            </span>
          </div>
        </div>
      </ha-card>
    `}_buildLocationSwitcherHtml(e,t,n){return!Array.isArray(e)||e.length<=1?"":`
      <div class="location-switcher-scroll" id="location-switcher-scroll" role="tablist">
        <div class="location-switcher-strip">${e.map(a=>{let o=a.entityId===t,s=a.isCurrentUserDynamic&&!a.configName?Q("weather.my_location",n):a.name,l=a.highestAlertRank>=2,c=l?yn(a.highestAlertLevel):null;return`
          <button
            type="button"
            class="loc-chip ${o?"selected":""}"
            data-location-entity="${y(a.entityId)}"
            aria-pressed="${o?"true":"false"}"
          >
            ${a.isCurrentUserDynamic?'<ha-icon class="loc-chip-icon" icon="mdi:crosshairs-gps"></ha-icon>':""}
            <span class="loc-chip-label">${y(s)}</span>
            ${l&&c?`<span class="loc-alert-dot" style="background:${c.fg};" aria-hidden="true"></span>`:""}
          </button>
        `}).join("")}</div>
      </div>
    `}_buildAlertsHtml(e,t){return!Array.isArray(e)||e.length===0?"":`
      <div class="alerts-stack">
        ${e.map((n,r)=>{let a=String(n.id||`${n.entityId}:${r}`),o=yn(n.level),s=or(n.type,n.level),l=Q(`weather.alert_level_${n.level}`,t),c=zu(n.onset,n.expires,t),d=!!(n.description||n.impacts||n.instruction),u=this._expandedAlertIds.has(a),p=[l,c].filter(Boolean).join(" \xB7 ");return d?`
              <ha-card
                class="alert-banner expandable ${u?"expanded":""}"
                data-alert-card="${y(a)}"
                style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
              >
                <button
                  type="button"
                  class="alert-toggle-btn"
                  data-alert-toggle="${y(a)}"
                  aria-expanded="${u?"true":"false"}"
                >
                  <div class="alert-icon"><ha-icon icon="${y(s)}"></ha-icon></div>
                  <div class="alert-body">
                    <div class="alert-meta">${y(p)}</div>
                    <div class="alert-title">${y(n.headline||n.event)}</div>
                    ${n.description?`<div class="alert-preview">${y(n.description)}</div>`:""}
                  </div>
                  <ha-icon class="alert-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
                <div class="alert-expanded-body">
                  ${n.description?`<p class="alert-paragraph">${y(n.description)}</p>`:""}
                  ${n.impacts?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${y(Q("weather.alert_impacts",t))}</div>
                          <p class="alert-paragraph">${y(n.impacts)}</p>
                        </div>
                      `:""}
                  ${n.instruction?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${y(Q("weather.alert_instruction",t))}</div>
                          <p class="alert-paragraph">${y(n.instruction)}</p>
                        </div>
                      `:""}
                  <div class="alert-footer-actions">
                    <button
                      type="button"
                      class="alert-more-btn"
                      data-more-info="${y(n.entityId)}"
                    >
                      <ha-icon icon="mdi:information-outline"></ha-icon>
                      <span>${y(Q("weather.alert_details",t))}</span>
                    </button>
                  </div>
                </div>
              </ha-card>
            `:`
                <ha-card
                  class="alert-banner clickable"
                  data-more-info="${y(n.entityId)}"
                  tabindex="0"
                  role="button"
                  style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
                >
                  <div class="alert-main-row">
                    <div class="alert-icon"><ha-icon icon="${y(s)}"></ha-icon></div>
                    <div class="alert-body">
                      <div class="alert-meta">${y(p)}</div>
                      <div class="alert-title">${y(n.headline||n.event)}</div>
                    </div>
                  </div>
                </ha-card>
              `}).join("")}
      </div>
    `}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=oe(this._config,this._hass),{locations:n,activeLocation:r}=this._resolveLocationsModel(),a=r?.entityId||null,o=a?this._hass.states?.[a]:null;if(this.isConnected&&!document.hidden){let K=Gi(this._hass,this._config);K.warnings.length>0&&ui("weather_alerts",Vi(K))}if(!o||!r){this.shadowRoot.innerHTML=`
        <ha-card style="padding:20px;text-align:center;color:var(--secondary-text-color);">
          ${y(Q("weather.empty",t))}
        </ha-card>
      `;return}let s=this._config.mode==="compact",l=o.attributes||{},c=String(o.state||"cloudy"),d=Number(l.temperature),u=l.temperature_unit||"\xB0C",p=l.wind_speed_unit||"km/h",h=l.precipitation_unit||"mm",m=l.pressure_unit||"hPa",g=l.visibility_unit||"km",f=r.timezone||null,_=Bu(this._hass,r),b=ks(this._hass),v=b?this._hass.states?.[b]?.state:"",w=r.includeOutdoorSensors?Uu(this._hass,this._config):[],x=r.activeAlerts||[],S=Ko(this._hass,r),A=null;if(l.uv_index!=null&&!Number.isNaN(Number(l.uv_index)))A=Number(l.uv_index);else if(r.uvEntityId&&this._hass.states?.[r.uvEntityId]){let K=this._hass.states[r.uvEntityId].state,X=Number(K);K!=="unavailable"&&K!=="unknown"&&K!==""&&!Number.isNaN(X)&&Number.isFinite(X)&&(A=X)}let k=_?`${_.isComputed?"C":"E"}:${_.polarState}:${_.isAboveHorizon?1:0}:${_.elevation!=null?Math.round(_.elevation*2):""}:${_.minutesToTransition??""}`:"none",$=r.latitude!=null&&r.longitude!=null?`${r.latitude.toFixed(3)},${r.longitude.toFixed(3)}`:"",E=[t,this._config.mode,a,S,$,f||"",n.map(K=>`${K.entityId}:${K.name}:${K.highestAlertLevel}`).join(","),c,l.temperature,l.humidity,l.wind_speed,l.wind_bearing,l.pressure,l.cloud_coverage,A,k,v,this._hourlyForecast.length,this._dailyForecast.length,this._forecastLoading?1:0,w.map(K=>`${K.entityId}:${K.value}`).join(","),x.map(K=>`${K.id}:${K.level}:${K.headline}:${K.expires||""}`).join(",")].join("|");if(!e&&E===this._lastSignature)return;this._lastSignature=E;let T=this.shadowRoot.getElementById("hourly-scroll")?.scrollLeft||0,P=this.shadowRoot.getElementById("location-switcher-scroll")?.scrollLeft||0;this._cleanupOverflowObservers();let L=bs[c]||bs.partlycloudy,R=ja[c]||"mdi:weather-partly-cloudy",C=Q(`cond.${c}`,t),D=l.apparent_temperature!=null?Number(l.apparent_temperature):u==="\xB0C"?Ru(d,Number(l.wind_speed),p,Number(l.humidity)):null,H=D!==null&&!Number.isNaN(D)&&Math.abs(D-d)>=.8,N=this._dailyForecast[0]||null,F=N?.temperature!=null?Yt(N.temperature,u):"",G=N?.templow!=null?Yt(N.templow,u):"",W=N?.precipitation!=null&&Number(N.precipitation)>0?`${Number(N.precipitation).toFixed(1)} ${h}`:"",V=l.wind_bearing!=null?Number(l.wind_bearing):null,J=V!==null?fr(V,t):"",ae=l.wind_speed!=null?`${Number(l.wind_speed).toFixed(1)} ${p}${J?` \xB7 ${J}`:""}`:"",U=s?`
        <div class="hero-pills">
          ${ae?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-windy"></ha-icon>
                  <span>${y(ae)}</span>
                </span>
              `:""}
          ${l.humidity!=null?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:water-percent"></ha-icon>
                  <span>${Math.round(Number(l.humidity))}%</span>
                </span>
              `:""}
          ${W?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-rainy"></ha-icon>
                  <span>${y(W)}</span>
                </span>
              `:l.pressure!=null?`
                  <span class="hero-pill">
                    <ha-icon icon="mdi:gauge"></ha-icon>
                    <span>${Math.round(Number(l.pressure))} ${y(m)}</span>
                  </span>
                `:""}
        </div>
      `:"",j=S?`
        <div class="hero-location">
          <ha-icon icon="${r.isCurrentUserDynamic?"mdi:crosshairs-gps":"mdi:map-marker-outline"}"></ha-icon>
          <span>${y(S)}</span>
        </div>
      `:"",Z=`
      <ha-card
        class="hero-card clickable"
        data-more-info="${y(a)}"
        tabindex="0"
        role="button"
        style="--hero-fg:${L.fg};--hero-tint:${L.tint};--hero-border:${L.border};"
      >
        <div class="hero-top">
          <div class="hero-icon-box">
            <ha-icon icon="${R}"></ha-icon>
          </div>
          <div class="hero-temp-block">
            <div class="hero-temp">${y(Yt(d,u,1))}</div>
            <div class="hero-cond">${y(C)}</div>
            ${j}
          </div>
          <div class="hero-right">
            ${F&&G?`<div class="hero-hl">${y(Q("weather.high_low",t,{high:F,low:G}))}</div>`:""}
            ${H?`<div class="hero-feels">${y(Q("weather.feels_like",t,{temp:Yt(D,u)}))}</div>`:""}
          </div>
        </div>
        ${U}
      </ha-card>
    `,de="";if(!s){let K=le=>w.find(be=>be.deviceClass===le)?.entityId||a,X=[];if(l.wind_speed!=null){let le=V!==null?(V+180)%360:0,be=Lu(l.wind_speed,p,t),Se=[J?`${J} \xB7 ${be}`:be,l.wind_gust_speed!=null?Q("weather.gust",t,{value:`${Number(l.wind_gust_speed).toFixed(1)} ${p}`}):""].filter(Boolean);X.push({label:Q("weather.wind",t),value:`${Number(l.wind_speed).toFixed(1)} ${p}`,sub:Se.join(" \xB7 "),icon:V!==null?"mdi:navigation":"mdi:weather-windy",iconRotate:V!==null?le:null,color:"#26a69a",targetEntityId:K("wind_speed")})}if(l.humidity!=null&&X.push({label:Q("weather.humidity",t),value:`${Math.round(Number(l.humidity))}%`,sub:l.dew_point!=null?Q("weather.dew_point",t,{value:Yt(l.dew_point,u,1)}):"",icon:"mdi:water-percent",color:"#29b6f6",targetEntityId:K("humidity")}),l.pressure!=null&&X.push({label:Q("weather.pressure",t),value:`${Math.round(Number(l.pressure))} ${m}`,sub:Pu(l.pressure,m,t),icon:"mdi:gauge",color:"#7e57c2",targetEntityId:K("atmospheric_pressure")}),l.cloud_coverage!=null&&X.push({label:Q("weather.clouds",t),value:`${Math.round(Number(l.cloud_coverage))}%`,sub:Nu(l.cloud_coverage,t),icon:"mdi:cloud-outline",color:"#90a4ae",targetEntityId:a}),A!=null){let le=Iu(A,t);X.push({label:Q("weather.uv",t),value:A.toFixed(1),sub:le.label,icon:"mdi:sun-wireless-outline",color:le.color,targetEntityId:r.uvEntityId||K("uv_index")||a})}l.visibility!=null&&X.push({label:Q("weather.visibility",t),value:`${Number(l.visibility).toFixed(1)} ${g}`,sub:"",icon:"mdi:eye-outline",color:"#42a5f5",targetEntityId:a}),H&&X.push({label:Q("weather.feels_like_label",t),value:Yt(D,u,1),sub:"",icon:"mdi:thermometer",color:Ba(D,u),targetEntityId:a}),W&&X.push({label:Q("weather.precipitation",t),value:W,sub:Q("weather.today",t),icon:"mdi:weather-rainy",color:"#29b6f6",targetEntityId:K("precipitation")}),X.length>0&&(de=`
          <div class="metrics-grid">
            ${X.map(le=>`
                  <ha-card
                    class="metric-tile clickable"
                    data-more-info="${y(le.targetEntityId||a)}"
                    tabindex="0"
                    role="button"
                  >
                    <div class="metric-icon" style="color:${le.color};background:color-mix(in srgb, ${le.color} 16%, transparent);">
                      <ha-icon icon="${le.icon}" ${le.iconRotate!==null&&le.iconRotate!==void 0?`style="transform:rotate(${le.iconRotate}deg);"`:""}></ha-icon>
                    </div>
                    <div class="metric-body">
                      <div class="metric-label">${y(le.label)}</div>
                      <div class="metric-value">${y(le.value)}</div>
                      ${le.sub?`<div class="metric-sub">${y(le.sub)}</div>`:""}
                    </div>
                  </ha-card>
                `).join("")}
          </div>
        `)}let ve=this._buildLocationSwitcherHtml(n,a,t),ye=this._buildAlertsHtml(x,t),we=!s&&w.length>0?`
          <ha-card class="section-card">
            <div class="card-header">
              <ha-icon icon="mdi:thermometer-lines"></ha-icon>
              <span>${y(Q("weather.measured_outside",t))}</span>
            </div>
            <div class="outdoor-list">
              ${w.map(K=>`
                    <button type="button" class="outdoor-row" data-more-info="${y(K.entityId)}">
                      <span class="outdoor-name">${y(K.name)}</span>
                      <span class="outdoor-val">${y(K.value)}</span>
                    </button>
                  `).join("")}
            </div>
          </ha-card>
        `:"",xe=this._buildHourlySection(this._hourlyForecast,u,h,p,t,s,f),z=s?"":this._buildDailySection(this._dailyForecast,d,u,h,p,t),me=this._buildSunCard(_,t,s,f),ke=this._buildMoonCard(this._hass,r,t,s),Te=s?`
        <div class="weather-stack compact">
          ${ve}
          ${ye}
          <div class="compact-top-grid">
            ${Z}
            ${xe}
          </div>
          <div class="astro-pair ${me?"":"single"}">
            ${me}
            ${ke}
          </div>
        </div>
      `:`
        <div class="weather-full-root">
          ${ve}
          ${ye}
          <div class="weather-columns">
            <div class="weather-col">
              ${Z}
              ${de}
              ${we}
              ${me}
              ${ke}
            </div>
            <div class="weather-col">
              ${xe}
              ${z}
            </div>
          </div>
        </div>
      `;this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        .weather-root {
          width: 100%;
          container-type: inline-size;
          container-name: weather-root;
        }
        .weather-stack,
        .weather-full-root {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .compact-top-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 10px;
          align-items: start;
        }
        .weather-columns {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 10px;
          align-items: start;
        }
        @container weather-root (min-width: 660px) {
          .weather-columns {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
            gap: 12px;
          }
        }
        .weather-col {
          container-type: inline-size;
          container-name: weather-col;
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        ha-card.clickable {
          cursor: pointer;
          transition: background-color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ha-card.clickable:hover {
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 95%, var(--primary-text-color) 5%);
        }
        ha-card.hero-card {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background:
            linear-gradient(135deg, var(--hero-tint) 0%, transparent 68%),
            var(--ha-card-background, var(--card-background-color));
          border-color: var(--hero-border);
        }
        .hero-top {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .hero-icon-box {
          width: 56px;
          height: 56px;
          border-radius: 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--hero-tint);
          color: var(--hero-fg);
          --mdc-icon-size: 34px;
          flex-shrink: 0;
        }
        .hero-temp-block {
          flex: 1;
          min-width: 0;
        }
        .hero-temp {
          font-size: 32px;
          font-weight: 600;
          line-height: 1.08;
          letter-spacing: -0.02em;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .hero-cond {
          font-size: 14px;
          font-weight: 500;
          color: var(--secondary-text-color);
          margin-top: 2px;
        }
        .hero-location {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          margin-top: 3px;
          font-size: 12px;
          font-weight: 500;
          color: var(--secondary-text-color);
          --mdc-icon-size: 13px;
          max-width: 100%;
        }
        .hero-location span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .location-switcher-scroll {
          overflow-x: auto;
          overflow-y: hidden;
          overscroll-behavior-x: contain;
          touch-action: pan-x pan-y;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          margin: 0 -2px;
          padding: 2px;
        }
        .location-switcher-scroll::-webkit-scrollbar {
          display: none;
        }
        .location-switcher-scroll.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 24px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 24px), transparent 100%);
        }
        .location-switcher-scroll.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .location-switcher-scroll.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 24px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 24px), transparent 100%);
        }
        .location-switcher-strip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .loc-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          border-radius: 999px;
          padding: 7px 13px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.2;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .loc-chip:hover {
          color: var(--primary-text-color);
        }
        .loc-chip.selected {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.48);
          color: var(--primary-text-color);
          font-weight: 600;
        }
        .loc-chip-icon {
          --mdc-icon-size: 15px;
          color: var(--primary-color, #03a9f4);
          flex-shrink: 0;
        }
        .loc-alert-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .hero-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 3px;
          flex-shrink: 0;
          text-align: right;
        }
        .hero-hl {
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .hero-feels {
          font-size: 12px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .hero-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .hero-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 10px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--primary-text-color);
          font-size: 12px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          --mdc-icon-size: 15px;
        }
        .hero-pill ha-icon {
          color: var(--secondary-text-color);
        }
        ha-card.section-card {
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        .card-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          min-width: 0;
        }
        .card-header {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-text-color);
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .card-header ha-icon {
          color: var(--secondary-text-color);
        }
        .header-meta {
          font-size: 12px;
          font-weight: 500;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-align: right;
          min-width: 0;
        }
        .empty-msg {
          padding: 16px 8px;
          text-align: center;
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        @container weather-col (min-width: 420px) {
          .metrics-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        ha-card.metric-tile {
          padding: 11px 12px;
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .metric-icon {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
        }
        .metric-body {
          min-width: 0;
          flex: 1;
        }
        .metric-label {
          font-size: 11.5px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .metric-value {
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .metric-sub {
          font-size: 11px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hourly-scroll {
          overflow-x: auto;
          overflow-y: hidden;
          overscroll-behavior-x: contain;
          touch-action: pan-x pan-y;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          margin: 0 -4px;
          padding: 0 4px;
        }
        .hourly-scroll::-webkit-scrollbar {
          display: none;
        }
        .hourly-scroll.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 26px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 26px), transparent 100%);
        }
        .hourly-scroll.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 26px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 26px, #000 100%);
        }
        .hourly-scroll.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 26px, #000 calc(100% - 26px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 26px, #000 calc(100% - 26px), transparent 100%);
        }
        .hourly-inner {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 100%;
        }
        .hourly-curve-svg {
          display: block;
        }
        .hourly-strip {
          display: flex;
        }
        .hour-pill {
          appearance: none;
          border: 1px solid transparent;
          background: transparent;
          width: 58px;
          padding: 6px 2px;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          font-family: inherit;
          color: var(--primary-text-color);
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, border-color 120ms ease;
        }
        .hour-pill.selected {
          background: rgba(66, 165, 245, 0.14);
          border-color: rgba(66, 165, 245, 0.32);
        }
        .hour-time {
          font-size: 11px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .hour-icon {
          --mdc-icon-size: 20px;
          color: var(--primary-text-color);
        }
        .hour-temp {
          font-size: 13px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }
        .hour-precip {
          font-size: 10px;
          font-weight: 600;
          color: #29b6f6;
          min-height: 12px;
          font-variant-numeric: tabular-nums;
        }
        .daily-list {
          display: flex;
          flex-direction: column;
        }
        .daily-item {
          border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        }
        .daily-item:last-child {
          border-bottom: none;
        }
        .daily-row {
          appearance: none;
          border: none;
          background: transparent;
          width: 100%;
          font-family: inherit;
          text-align: left;
          cursor: pointer;
          display: grid;
          grid-template-columns: 48px 76px 32px minmax(56px, 1fr) 32px 16px;
          align-items: center;
          gap: 6px;
          padding: 9px 2px;
          -webkit-tap-highlight-color: transparent;
        }
        .daily-day {
          font-size: 13.5px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
        }
        .daily-icon-col {
          display: flex;
          align-items: center;
          gap: 5px;
          --mdc-icon-size: 20px;
          color: var(--primary-text-color);
          min-width: 0;
        }
        .daily-precip {
          font-size: 11px;
          font-weight: 600;
          color: #29b6f6;
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
        }
        .daily-low,
        .daily-high {
          font-size: 13px;
          font-variant-numeric: tabular-nums;
          text-align: right;
        }
        .daily-low {
          color: var(--secondary-text-color);
        }
        .daily-high {
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .daily-range-track {
          position: relative;
          height: 6px;
          border-radius: 999px;
          background: rgba(127, 127, 127, 0.2);
          overflow: visible;
        }
        .daily-range-fill {
          position: absolute;
          top: 0;
          bottom: 0;
          border-radius: 999px;
        }
        .daily-chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          --mdc-icon-size: 16px;
          transition: transform 160ms ease;
        }
        .daily-item.expanded .daily-chevron {
          transform: rotate(180deg);
          opacity: 0.9;
        }
        .daily-details {
          display: none;
          flex-wrap: wrap;
          gap: 6px;
          padding: 0 2px 10px;
        }
        .daily-item.expanded .daily-details {
          display: flex;
        }
        .daily-detail-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 9px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--primary-text-color);
          font-size: 11.5px;
          font-weight: 500;
          --mdc-icon-size: 14px;
          font-variant-numeric: tabular-nums;
        }
        .daily-detail-chip ha-icon {
          color: var(--secondary-text-color);
        }
        .range-now-dot {
          position: absolute;
          top: 50%;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: #ffffff;
          border: 2px solid var(--ha-card-background, var(--card-background-color));
          box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
        }
        .astro-pair {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 10px;
        }
        .astro-pair > ha-card.astro-card {
          height: 100%;
          box-sizing: border-box;
        }
        @container weather-root (min-width: 500px) {
          .astro-pair {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .astro-pair.single {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        @container weather-root (min-width: 640px) {
          .weather-stack.compact {
            gap: 12px;
          }
          .compact-top-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            align-items: stretch;
          }
          .compact-top-grid > ha-card {
            height: 100%;
            box-sizing: border-box;
          }
          .compact-top-grid > ha-card.hero-card {
            justify-content: space-between;
          }
          .compact-top-grid .hero-top {
            flex: 1;
            gap: 12px;
          }
          .compact-top-grid .hero-icon-box {
            width: 52px;
            height: 52px;
            border-radius: 16px;
            --mdc-icon-size: 30px;
          }
          .compact-top-grid .hero-temp {
            font-size: 30px;
          }
          .compact-top-grid .hero-pills {
            padding-top: 10px;
            border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          }
          .compact-top-grid .empty-msg {
            margin: auto 0;
          }
          .weather-stack.compact .astro-pair {
            gap: 12px;
          }
        }
        @container weather-root (min-width: 740px) {
          .compact-top-grid .hero-top {
            gap: 14px;
          }
          .compact-top-grid .hero-icon-box {
            width: 56px;
            height: 56px;
            border-radius: 18px;
            --mdc-icon-size: 34px;
          }
          .compact-top-grid .hero-temp {
            font-size: 32px;
          }
        }
        .sun-arc-svg {
          width: 100%;
          max-width: 360px;
          max-height: 112px;
          height: auto;
          display: block;
          margin: 0 auto;
        }
        .weather-stack.compact .sun-arc-svg {
          max-width: 300px;
          max-height: 86px;
        }
        .weather-stack.compact .astro-foot-row,
        .weather-stack.compact .moon-events {
          margin-top: auto;
        }
        .sun-svg-label {
          fill: var(--secondary-text-color);
          font-size: 11px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }
        .sun-schedule {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 4px;
          padding-top: 4px;
          border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        }
        .sun-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }
        .sun-step-label {
          font-size: 10.5px;
          color: var(--secondary-text-color);
        }
        .sun-step-time {
          font-size: 12px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .astro-foot-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 6px 10px;
          font-size: 12px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .astro-foot-row strong {
          color: var(--primary-text-color);
          font-weight: 600;
        }
        .moon-main {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .moon-svg {
          flex-shrink: 0;
          display: block;
        }
        .moon-info {
          min-width: 0;
          flex: 1;
        }
        .moon-phase-name {
          font-size: 15px;
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .moon-age {
          font-size: 12px;
          color: var(--secondary-text-color);
          margin-top: 2px;
          font-variant-numeric: tabular-nums;
        }
        .moon-events {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding-top: 6px;
          border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        }
        .moon-event-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12.5px;
        }
        .moon-event-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--secondary-text-color);
          --mdc-icon-size: 15px;
        }
        .moon-event-val {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
          text-align: right;
        }
        .moon-rel {
          font-size: 11px;
          padding: 1px 6px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .outdoor-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .outdoor-row {
          appearance: none;
          border: none;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          padding: 8px 10px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          width: 100%;
          cursor: pointer;
          font-family: inherit;
          text-align: left;
        }
        .outdoor-name {
          font-size: 13px;
          color: var(--primary-text-color);
        }
        .outdoor-val {
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .alerts-stack {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        ha-card.alert-banner {
          padding: 0;
          display: flex;
          flex-direction: column;
          background: var(--alert-bg, rgba(var(--rgb-error-color, 244, 67, 54), 0.14));
          border-color: var(--alert-border, rgba(var(--rgb-error-color, 244, 67, 54), 0.35));
          overflow: hidden;
        }
        .alert-main-row,
        .alert-toggle-btn {
          appearance: none;
          border: none;
          background: transparent;
          width: 100%;
          padding: 12px 14px;
          display: flex;
          align-items: center;
          gap: 12px;
          text-align: left;
          font-family: inherit;
          color: inherit;
          box-sizing: border-box;
        }
        .alert-toggle-btn {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .alert-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: color-mix(in srgb, var(--alert-fg, #f44336) 20%, transparent);
          color: var(--alert-fg, var(--error-color, #f44336));
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
        }
        .alert-body {
          min-width: 0;
          flex: 1;
        }
        .alert-meta {
          font-size: 11px;
          font-weight: 600;
          color: var(--alert-fg, var(--error-color, #f44336));
          line-height: 1.25;
        }
        .alert-title {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          margin-top: 1px;
        }
        .alert-preview {
          font-size: 12px;
          color: var(--secondary-text-color);
          margin-top: 2px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        ha-card.alert-banner.expanded .alert-preview {
          display: none;
        }
        .alert-chevron {
          color: var(--secondary-text-color);
          --mdc-icon-size: 18px;
          flex-shrink: 0;
          transition: transform 160ms ease;
        }
        ha-card.alert-banner.expanded .alert-chevron {
          transform: rotate(180deg);
        }
        .alert-expanded-body {
          display: none;
          padding: 0 14px 12px 62px;
          flex-direction: column;
          gap: 8px;
        }
        ha-card.alert-banner.expanded .alert-expanded-body {
          display: flex;
        }
        .alert-paragraph {
          margin: 0;
          font-size: 12.5px;
          line-height: 1.45;
          color: var(--primary-text-color);
          white-space: pre-line;
        }
        .alert-subblock {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .alert-sublabel {
          font-size: 11px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .alert-footer-actions {
          display: flex;
          justify-content: flex-start;
          padding-top: 2px;
        }
        .alert-more-btn {
          appearance: none;
          border: 1px solid var(--alert-border, rgba(127, 127, 127, 0.3));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          border-radius: 999px;
          padding: 5px 10px;
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          --mdc-icon-size: 14px;
        }
      </style>
      <div class="weather-root">${Te}</div>
    `;let I=this.shadowRoot.getElementById("location-switcher-scroll");I&&(P>0&&window.requestAnimationFrame(()=>{I.scrollLeft=P}),this._bindHorizontalOverflowFade(I)),this.shadowRoot.querySelectorAll("[data-location-entity]").forEach(K=>{K.addEventListener("click",()=>{let X=K.getAttribute("data-location-entity");!X||X===a||(O("selection"),this._selectedEntityId=X,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._hourlyForecast=[],this._dailyForecast=[],this._lastSignature="",this._config.mode==="compact"&&rr(X,{targetMode:"full",ttlMs:6e4}),this._ensureForecasts(),this._render(!1))})}),this.shadowRoot.querySelectorAll("[data-alert-toggle]").forEach(K=>{K.addEventListener("click",()=>{let X=K.getAttribute("data-alert-toggle");if(!X)return;O("selection");let le=!this._expandedAlertIds.has(X);le?this._expandedAlertIds.add(X):this._expandedAlertIds.delete(X),K.closest("[data-alert-card]")?.classList.toggle("expanded",le),K.setAttribute("aria-expanded",le?"true":"false")})});let B=this.shadowRoot.getElementById("hourly-scroll");B&&(T>0&&window.requestAnimationFrame(()=>{B.scrollLeft=T}),this._bindHorizontalOverflowFade(B));let te=this.shadowRoot.querySelectorAll("[data-hour-idx]"),ge=this.shadowRoot.querySelectorAll("[data-hour-dot-idx]"),ee=this.shadowRoot.getElementById("hourly-meta");te.forEach(K=>{K.addEventListener("click",()=>{let X=Number(K.getAttribute("data-hour-idx"));Number.isNaN(X)||X===this._selectedHourIndex||(O("selection"),this._selectedHourIndex=X,te.forEach(le=>{le.classList.toggle("selected",Number(le.getAttribute("data-hour-idx"))===X)}),ge.forEach(le=>{let be=Number(le.getAttribute("data-hour-dot-idx"))===X;le.setAttribute("r",be?"4.4":"2.4"),le.setAttribute("fill",be?"#42a5f5":"var(--ha-card-background, var(--card-background-color))")}),ee&&(ee.textContent=K.getAttribute("data-hour-meta")||""))})});let he=this.shadowRoot.querySelectorAll("[data-day-item]");this.shadowRoot.querySelectorAll("[data-day-idx]").forEach(K=>{K.addEventListener("click",()=>{let X=Number(K.getAttribute("data-day-idx"));Number.isNaN(X)||(O("selection"),this._expandedDayIndex=this._expandedDayIndex===X?null:X,he.forEach(le=>{let be=Number(le.getAttribute("data-day-item"))===this._expandedDayIndex;le.classList.toggle("expanded",be),le.querySelector("[data-day-idx]")?.setAttribute("aria-expanded",be?"true":"false")}))})}),this.shadowRoot.querySelectorAll("[data-more-info]").forEach(K=>{let X=K.getAttribute("data-more-info");X&&(K.addEventListener("click",()=>this._openMoreInfo(X)),K.addEventListener("keydown",le=>{(le.key==="Enter"||le.key===" ")&&(le.preventDefault(),this._openMoreInfo(X))}))})}};customElements.get("mj-weather-card")||customElements.define("mj-weather-card",qa);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-weather-card")||window.customCards.push({type:"mj-weather-card",name:"MJ Weather",description:"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases."});var Wu={dashboard_path:null,title:null,language:null,navigation:{use_navbar:!0,use_popups:!0,show_media_player:!0,media_require_area:!1,desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0},home:{house_mode_entity:null,quick_scenes:[],quick_launcher:[],preheat_temp_threshold:5,preheat_morning_start:"05:30",preheat_morning_end:"09:30",preheat_calendar_window_minutes:90,ev_low_battery_threshold:35,air_quality_pm25_threshold:25,air_quality_co2_threshold:1e3,high_humidity_threshold:72,show_attention_section:!0},lighting:{all_lights_entity:null,priority_labels:[]},weather:{entity:null,locations:[],outdoor_entities:[],outdoor_area_ids:[],home_alert_min_level:"yellow"},energy:{price_entity:null,price_level_entity:null,remaining_lowest_entity:null,today_lowest_entity:null,today_highest_entity:null,tomorrow_lowest_entity:null,tomorrow_highest_entity:null,cheapest_window_entity:null,in_cheapest_window_entity:null,threshold_entities:[],related_entities:[],chart_card:null},vehicles:{label:"vehicle",items:[]},rooms:{floor_order:[],show_device_shortcut:!0},system:{low_battery_threshold:20,show_repairs:!0,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[]},exclusions:{floors:[],areas:[],devices:[],entities:[],labels:[]}};function Ss(i,e){let t={...i};if(!e||typeof e!="object"||Array.isArray(e))return t;for(let[n,r]of Object.entries(e)){if(r===void 0)continue;let a=t[n],o=a!==null&&typeof a=="object"&&!Array.isArray(a)&&r!==null&&typeof r=="object"&&!Array.isArray(r);t[n]=o?Ss(a,r):r}return t}function et(i){let e=i&&typeof i.options=="object"&&i.options!==null?i.options:i||{},t=Ss(Wu,e),n="";if(!t.dashboard_path&&typeof window<"u"&&window.location?.pathname){let a=window.location.pathname.split("/").filter(Boolean)[0]||"";a&&!["config","profile","developer-tools","auth"].includes(a)&&(n=a)}let r=String(t.dashboard_path||n||"lovelace").replace(/^\/+|\/+$/g,"");return t.dashboard_path=r||"lovelace",t}var Ms="mj_home_scroll:";var Va=new Map,Es=!1,Ts=window.location.pathname,br=null,za=null;function As(i){return/\/(room_|vehicle_|system_)/.test(String(i||""))}function Gu(i,e,t){return t?!0:!i||i===e?!1:!!(As(i)&&!As(e)||/\/(lights|climate|media|security|sensors|calendar|weather|automations|system)$/.test(i)&&/\/more$/.test(e))}function Cs(){let i=[],e=document.querySelector("home-assistant");if(!e)return i;let t=[{node:e,depth:0}],n=new Set;for(;t.length>0;){let{node:r,depth:a}=t.shift();if(!r||n.has(r)||a>7)continue;n.add(r);let o=r.shadowRoot;if(o){let s=o.querySelector("#view, hui-view-container");s&&i.push(s);let l=o.querySelectorAll("home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root, hui-view-container");for(let c of l)t.push({node:c,depth:a+1})}if(r.children)for(let s of r.children){let l=s.tagName;(l==="HA-PANEL-LOVELACE"||l==="PARTIAL-PANEL-RESOLVER"||l==="HUI-ROOT"||l==="HUI-VIEW-CONTAINER")&&t.push({node:s,depth:a+1})}}return i}function Ku(){let i=Math.max(window.scrollY||0,document.documentElement?.scrollTop||0,document.body?.scrollTop||0);for(let e of Cs())typeof e.scrollTop=="number"&&e.scrollTop>i&&(i=e.scrollTop);return Math.round(i)}function Yu(i){let e=!1,t=Cs();for(let a of t){let o=(a.scrollHeight||0)-(a.clientHeight||0);if(o>20){let s=Math.min(i,o);a.scrollTop=s,o>=i-8&&Math.abs(a.scrollTop-s)<=6&&(e=!0)}}let r=((document.scrollingElement||document.documentElement)?.scrollHeight||0)-window.innerHeight;if(r>20){let a=Math.min(i,r);window.scrollTo({top:a,behavior:"instant"}),r>=i-8&&Math.abs((window.scrollY||0)-a)<=6&&(e=!0)}return e}function $s(i=window.location.pathname){if(!i)return;let e=Ku();Va.set(i,e);try{window.sessionStorage?.setItem(`${Ms}${i}`,String(e))}catch{}}function Qu(i){if(Va.has(i))return Va.get(i);try{let e=window.sessionStorage?.getItem(`${Ms}${i}`);if(e!=null){let t=Number(e);if(!Number.isNaN(t)&&t>0)return t}}catch{}return 0}function Xu(i){br&&(br(),br=null);let e=Qu(i);if(!e||e<10)return;let t=!1,n=Date.now(),r=null,a=null,o=()=>{t=!0,r!==null&&(window.cancelAnimationFrame(r),r=null),a!==null&&(window.clearTimeout(a),a=null),window.removeEventListener("touchstart",o,{capture:!0}),window.removeEventListener("wheel",o,{capture:!0})};window.addEventListener("touchstart",o,{passive:!0,capture:!0}),window.addEventListener("wheel",o,{passive:!0,capture:!0}),br=o;let s=()=>{if(t||window.location.pathname!==i){o();return}let l=Yu(e),c=Date.now()-n;if(l&&c>180){o();return}if(c>=1e3){o();return}a=window.setTimeout(()=>{r=window.requestAnimationFrame(s)},45)};r=window.requestAnimationFrame(s)}function Ls(){if(Es)return;Es=!0,window.__mjHomeSaveScroll=()=>$s(window.location.pathname);let i=()=>{za===null&&(za=window.setTimeout(()=>{za=null,$s(window.location.pathname)},100))};window.addEventListener("scroll",t=>{let n=t?.target;n&&n!==document&&n!==window&&n!==document.documentElement&&n.id!=="view"&&n.tagName!=="HUI-VIEW-CONTAINER"||i()},{passive:!0,capture:!0});let e=t=>{let n=window.location.pathname,r=Ts;n!==r&&(Ts=n,Gu(r,n,t)&&Xu(n))};window.addEventListener("popstate",()=>e(!0)),window.addEventListener("location-changed",()=>e(!1))}var yr={en:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalist, registry-driven dynamic dashboard with responsive navigation and popups.","views.home":"Home","views.rooms":"Rooms","views.energy":"Energy","views.vehicles":"Vehicles","views.more":"More","views.climate":"Climate","views.lights":"Lights","views.media":"Media","views.security":"Security","views.sensors":"Sensors","views.calendar":"Calendar","views.weather":"Weather","views.automations":"Automations","views.system":"System","views.devices":"Devices","views.batteries":"Batteries","views.updates":"Updates","views.unavailable":"Unavailable","views.repairs":"Repairs","sections.electricity_prices":"Electricity prices","sections.active_now":"Active now","sections.active_lights":"Active lights","sections.playing_now":"Playing now","sections.home_overview":"Overview","sections.attention":"Attention","sections.floors":"Floors","sections.quick_scenes":"Quick scenes","sections.quick_launcher":"Quick actions","sections.house_mode":"House mode","sections.blinds":"Blinds","sections.cameras":"Cameras","sections.preheat_vehicles":"Preheat vehicle","home.indoor_climate":"Indoor climate","home.security_overview":"Security & cameras","home.calendar_overview":"Calendar","home.media_overview":"Media","lights.manage_active":"All lights","lights.unassigned":"Other lights","lights.scenes":"Scenes","lights.all_off":"All lights are off","lights.no_lights":"No lights found","energy.current_price":"Current price","energy.cheapest_window":"Cheapest window","energy.cheapest_window_now":"Cheapest window now","energy.lowest_remaining_today":"Lowest remaining today","energy.lowest_remaining_short":"Lowest left","energy.lowest_today":"Lowest today","energy.highest_today":"Highest today","energy.lowest_tomorrow":"Lowest tomorrow","energy.highest_tomorrow":"Highest tomorrow","energy.daily_highlights":"Daily highlights","energy.price_thresholds":"Price thresholds","energy.threshold_low":"Low threshold","energy.threshold_medium":"Medium threshold","energy.threshold_high":"High threshold","energy.managed_devices":"Related devices","energy.power_and_energy":"Power & energy","energy.open_full_view":"Full view","energy.high_price_alert":"High electricity price","energy.cheap_now_title":"Cheap electricity now","energy.cheap_now_subtitle":"Good time for appliances or charging","rooms.other_areas":"Other areas","rooms.no_areas":"No areas configured in Home Assistant","rooms.lights":"Lights","rooms.climate_and_comfort":"Climate & comfort","rooms.media":"Media","rooms.cameras_and_sensors":"Cameras & environment","rooms.environment":"Environment","rooms.switches_and_controls":"Controls","rooms.devices":"Devices","rooms.open_devices":"View all devices","rooms.devices_in_area":"Devices in {area}","rooms.no_entities":"No visible entities in this area","rooms.no_devices":"No devices assigned to this area","rooms.turn_off_area_lights":"All off","vehicles.fleet_map":"Fleet map","vehicles.battery_and_range":"Battery & range","vehicles.charging_control":"Charging control","vehicles.climate_and_comfort":"Climate & comfort","vehicles.security_and_access":"Security & access","vehicles.remote_and_tracking":"Remote & tracking","vehicles.remote_controls":"Remote controls","vehicles.location_and_tracking":"Location & tracking","vehicles.no_vehicles":"No vehicles configured or labeled","vehicles.charging_now":"Charging","climate.thermostats":"Thermostats","climate.blinds_and_covers":"Blinds & covers","climate.air_quality_and_fans":"Air quality & fans","climate.no_devices":"No climate devices found","media.by_area":"Media players","media.music_center":"Music","media.other_players":"TV & other players","media.unassigned":"Other media players","media.no_players":"No media players found","security.cameras":"Cameras","security.overview":"Security overview","security.locks":"Locks","security.doors_and_windows":"Doors & windows","security.doors_and_safety":"Doors, locks & safety","security.safety_and_motion":"Safety & motion","security.indoor_activity":"Indoor activity","security.all_secured":"All doors, locks & safety sensors are clear","security.all_quiet":"No active motion or presence right now","security.no_devices":"No security devices found","security.siren":"Siren","confirm.siren":"Trigger {name}?","confirm.open_all_blinds":"Open all blinds?","confirm.close_all_blinds":"Close all blinds?","confirm.preheat_vehicle":"Start preheating {name}?","calendar.schedule":"Schedule","calendar.todo_lists":"To-do lists","calendar.no_calendars":"No calendars or to-do lists found","system.overview":"System overview","system.health":"System health","system.attention_needed":"Needs attention","system.all_healthy":"All systems healthy","system.quick_access":"Maintenance & tools","system.devices_count":"{count} devices","system.low_batteries_count":"{count} low","system.updates_count":"{count} pending","system.unavailable_count":"{count} unavailable","system.short_batteries":"{count} low batteries","system.short_updates":"{count} updates","system.short_unavailable":"{count} unavailable","system.repairs_count":"{count} issues","system.all_good":"All clear","system.no_low_batteries":"All batteries are healthy","system.no_updates":"Everything is up to date","system.no_unavailable":"All entities are available","system.no_repairs":"No active repair issues","system.unassigned_devices":"Unassigned devices","system.open_settings":"Settings","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"Healthy","system.backup_attention":"Check backup","actions.turn_off_all":"All off","actions.pause_all":"Pause","actions.open_all":"Open all","actions.close_all":"Close all","actions.open_devices":"Devices","badges.lights_on":"Lights on","badges.media_playing":"Playing","badges.system_attention":"System","more.lights_summary":"{count} lights","more.climate_summary":"{count} climate controls","more.security_summary":"{count} cameras & sensors","more.sensors_summary":"{count} sensors","more.calendar_summary":"Schedule & to-do","more.weather_summary":"Forecast, sun & moon","more.automations_summary":"{count} automations","more.sections_title":"Explore"},da:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalistisk, registerdrevet dynamisk dashboard med responsiv navigation og popups.","views.home":"Hjem","views.rooms":"Rum","views.energy":"Energi","views.vehicles":"Biler","views.more":"Mere","views.climate":"Klima","views.lights":"Lys","views.media":"Medier","views.security":"Sikkerhed","views.sensors":"Sensorer","views.calendar":"Kalender","views.weather":"Vejr","views.automations":"Automatiseringer","views.system":"System","views.devices":"Enheder","views.batteries":"Batterier","views.updates":"Opdateringer","views.unavailable":"Utilg\xE6ngelige","views.repairs":"Reparationer","sections.electricity_prices":"Elpriser","sections.active_now":"Aktivt lige nu","sections.active_lights":"T\xE6ndte lys","sections.playing_now":"Spiller nu","sections.home_overview":"Overblik","sections.attention":"Opm\xE6rksomhed","sections.floors":"Etager","sections.quick_scenes":"Hurtige scener","sections.quick_launcher":"Hurtighandlinger","sections.house_mode":"Hustilstand","sections.blinds":"Gardiner","sections.cameras":"Kameraer","sections.preheat_vehicles":"Forvarm bil","home.indoor_climate":"Indeklima","home.security_overview":"Sikkerhed & kameraer","home.calendar_overview":"Kalender","home.media_overview":"Medier","lights.manage_active":"Alle lys","lights.unassigned":"\xD8vrige lys","lights.scenes":"Scener","lights.all_off":"Alt lys er slukket","lights.no_lights":"Ingen lys fundet","energy.current_price":"Aktuel pris","energy.cheapest_window":"Billigste vindue","energy.cheapest_window_now":"Billigste vindue nu","energy.lowest_remaining_today":"Laveste tilbage i dag","energy.lowest_remaining_short":"Billigst","energy.lowest_today":"Laveste i dag","energy.highest_today":"H\xF8jeste i dag","energy.lowest_tomorrow":"Laveste i morgen","energy.highest_tomorrow":"H\xF8jeste i morgen","energy.daily_highlights":"Dagens h\xF8jdepunkter","energy.price_thresholds":"Prisgr\xE6nser","energy.threshold_low":"Lav gr\xE6nse","energy.threshold_medium":"Mellem gr\xE6nse","energy.threshold_high":"H\xF8j gr\xE6nse","energy.managed_devices":"Tilknyttede enheder","energy.power_and_energy":"Str\xF8m & energi","energy.open_full_view":"Fuld oversigt","energy.high_price_alert":"H\xF8j elpris","energy.cheap_now_title":"Billig str\xF8m lige nu","energy.cheap_now_subtitle":"Godt tidspunkt til vask eller opladning","rooms.other_areas":"\xD8vrige omr\xE5der","rooms.no_areas":"Ingen omr\xE5der konfigureret i Home Assistant","rooms.lights":"Lys","rooms.climate_and_comfort":"Klima & komfort","rooms.media":"Medier","rooms.cameras_and_sensors":"Kameraer & milj\xF8","rooms.environment":"Milj\xF8","rooms.switches_and_controls":"Styring","rooms.devices":"Enheder","rooms.open_devices":"Vis alle enheder","rooms.devices_in_area":"Enheder i {area}","rooms.no_entities":"Ingen synlige entiteter i dette omr\xE5de","rooms.no_devices":"Ingen enheder tilknyttet dette omr\xE5de","rooms.turn_off_area_lights":"Sluk alt","vehicles.fleet_map":"Kort over biler","vehicles.battery_and_range":"Batteri & r\xE6kkevidde","vehicles.charging_control":"Opladning","vehicles.climate_and_comfort":"Klima & komfort","vehicles.security_and_access":"Sikkerhed & adgang","vehicles.remote_and_tracking":"Fjernstyring & sporing","vehicles.remote_controls":"Fjernstyring","vehicles.location_and_tracking":"Placering & sporing","vehicles.no_vehicles":"Ingen biler konfigureret eller m\xE6rket","vehicles.charging_now":"Lader","climate.thermostats":"Termostater","climate.blinds_and_covers":"Gardiner & afsk\xE6rmning","climate.air_quality_and_fans":"Luftkvalitet & bl\xE6sere","climate.no_devices":"Ingen klimaenheder fundet","media.by_area":"Medieafspillere","media.music_center":"Musik","media.other_players":"TV & \xF8vrige afspillere","media.unassigned":"\xD8vrige medieafspillere","media.no_players":"Ingen medieafspillere fundet","security.cameras":"Kameraer","security.overview":"Sikkerhedsoverblik","security.locks":"L\xE5se","security.doors_and_windows":"D\xF8re & vinduer","security.doors_and_safety":"D\xF8re, l\xE5se & sikkerhed","security.safety_and_motion":"Sikkerhed & bev\xE6gelse","security.indoor_activity":"Indend\xF8rs aktivitet","security.all_secured":"Alle d\xF8re, l\xE5se og sikkerhedssensorer er sikrede","security.all_quiet":"Ingen aktiv bev\xE6gelse eller tilstedev\xE6relse lige nu","security.no_devices":"Ingen sikkerhedsenheder fundet","security.siren":"Sirene","confirm.siren":"Udl\xF8s {name}?","confirm.open_all_blinds":"\xC5bn alle gardiner?","confirm.close_all_blinds":"Luk alle gardiner?","confirm.preheat_vehicle":"Start forvarmning af {name}?","calendar.schedule":"Kalender","calendar.todo_lists":"Opgavelister","calendar.no_calendars":"Ingen kalendere eller opgavelister fundet","system.overview":"Systemoversigt","system.health":"Systemstatus","system.attention_needed":"Kr\xE6ver opm\xE6rksomhed","system.all_healthy":"Alt k\xF8rer som det skal","system.quick_access":"Vedligeholdelse & v\xE6rkt\xF8jer","system.devices_count":"{count} enheder","system.low_batteries_count":"{count} lave","system.updates_count":"{count} tilg\xE6ngelige","system.unavailable_count":"{count} utilg\xE6ngelige","system.short_batteries":"{count} lave batterier","system.short_updates":"{count} opdateringer","system.short_unavailable":"{count} utilg\xE6ngelige","system.repairs_count":"{count} problemer","system.all_good":"Alt i orden","system.no_low_batteries":"Alle batterier har det godt","system.no_updates":"Alt er opdateret","system.no_unavailable":"Alle entiteter er tilg\xE6ngelige","system.no_repairs":"Ingen aktive reparationsproblemer","system.unassigned_devices":"Enheder uden omr\xE5de","system.open_settings":"Indstillinger","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"I orden","system.backup_attention":"Tjek backup","actions.turn_off_all":"Sluk alt","actions.pause_all":"Pause","actions.open_all":"\xC5bn alle","actions.close_all":"Luk alle","actions.open_devices":"Enheder","badges.lights_on":"T\xE6ndte lys","badges.media_playing":"Afspiller","badges.system_attention":"System","more.lights_summary":"{count} lys","more.climate_summary":"{count} klimaenheder","more.security_summary":"{count} kameraer & sensorer","more.sensors_summary":"{count} sensorer","more.calendar_summary":"Kalender & opgaver","more.weather_summary":"Prognose, sol & m\xE5ne","more.automations_summary":"{count} automatiseringer","more.sections_title":"Udforsk"}};function De(i,e){let t=i?.language||i?.display_language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function M(i,e="en",t={}){let r=(yr[e]||yr.en||{})[i]??yr.en?.[i]??yr.da?.[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),()=>String(o));return r}var Ju=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","problem"]),Zu=new Set(["motion","occupancy","presence","moisture","smoke","gas","carbon_monoxide","tamper","vibration","sound","problem"]),eh=new Set(["door","window","garage_door","opening"]);function pt(i){return Array.isArray(i)?new Set(i.map(e=>String(e))):new Set}function Mt(i){return String(i||"").split(".")[0]}function Le(i,e){return i?.entities?.[e]||null}function th(i,e){return e&&i?.devices?.[e]||null}function Mi(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=th(i,r);if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function An(i,e){for(let t of Mi(i,e))if(t.area_id)return t.area_id;return null}function Qi(i,e){return Mi(i,e).some(t=>t.disabled_by!=null)}function Ua(i,e,t){return!t||t.size===0||!e?!1:t.has(e)?!0:Mi(i,e).some(n=>t.has(n.id))}function Wa(i,e){let t=[];for(let n of Mi(i,e))Array.isArray(n.labels)&&t.push(...n.labels);return t}function _t(i,e){let t=Le(i,e);return t?.area_id?t.area_id:An(i,t?.device_id)}function Is(i,e,t=!1){let n=new Set,r=Le(i,e);if(Array.isArray(r?.labels)&&r.labels.forEach(a=>n.add(a)),t){for(let s of Wa(i,r?.device_id))n.add(s);let a=_t(i,e),o=a?i?.areas?.[a]:null;Array.isArray(o?.labels)&&o.labels.forEach(s=>n.add(s))}return n}function Et(i,e){return i?.states?.[e]?.attributes?.friendly_name||e}function Qt(i){return i?.name_by_user||i?.name||i?.id||"Device"}var ih=new Set(["temperature","humidity","illuminance","power","energy","carbon_dioxide","pm25","aqi"]),nh=new Set(["motion","occupancy","presence","door","window","garage_door","opening","moisture","smoke","carbon_monoxide","gas","tamper"]);function Ps(i,e){if(Mt(e)!=="sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return ih.has(t)}function Ns(i,e){if(Mt(e)!=="binary_sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return nh.has(t)}function $n(i,e,t,n={}){let{allowDiagnostic:r=!1,allowConfig:a=!1,excludedVehicleEntitySet:o=null,ignoreAreaExclusions:s=!1}=n;if(!e||!i?.states?.[e])return!0;let l=Le(i,e);if(l?.hidden===!0||l?.hidden_by!=null||l?.disabled_by!=null||Qi(i,l?.device_id))return!0;let c=l?.entity_category;if(c==="diagnostic"&&!r||c==="config"&&!a||o&&o.has(e))return!0;let d=t?.exclusions||{};if(pt(d.entities).has(e))return!0;let p=pt(d.devices);if(Ua(i,l?.device_id,p))return!0;if(!s){let m=_t(i,e),g=pt(d.areas);if(m&&g.has(m))return!0;let f=m?i?.areas?.[m]?.floor_id:null,_=pt(d.floors);if(f&&_.has(f))return!0}let h=pt(d.labels);if(h.size>0){let m=Is(i,e,!0);for(let g of h)if(m.has(g))return!0}return!1}function Xt(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function rh(i,e){let t=pt(e?.exclusions?.floors),n=Array.isArray(e?.rooms?.floor_order)?e.rooms.floor_order:[],r=Object.values(i?.floors||{}).filter(a=>a&&!t.has(a.floor_id));return n.length===0?r:[...r].sort((a,o)=>{let s=n.indexOf(a.floor_id),l=n.indexOf(o.floor_id);return s===-1&&l===-1?0:s===-1?1:l===-1?-1:s-l})}function Ga(i,e){let t=pt(e?.exclusions?.areas),n=pt(e?.exclusions?.floors),r=pt(e?.exclusions?.labels);return Object.values(i?.areas||{}).filter(a=>!(!a||t.has(a.area_id)||a.floor_id&&n.has(a.floor_id)||r.size>0&&Array.isArray(a.labels)&&a.labels.some(o=>r.has(o))))}function Ci(i,e,t){let{floorGroups:n,unassignedAreas:r}=Ka(i,t),a=new Set;for(let d of n)for(let u of d.areas)a.add(u.area_id);for(let d of r)a.add(d.area_id);let o=new Map,s=[];for(let d of e){let u=_t(i,d);u&&a.has(u)?(o.has(u)||o.set(u,[]),o.get(u).push(d)):s.push(d)}let l=n.map(d=>({floor:d.floor,areaGroups:d.areas.map(u=>({area:u,entities:o.get(u.area_id)||[]})).filter(u=>u.entities.length>0)})).filter(d=>d.areaGroups.length>0),c=r.map(d=>({area:d,entities:o.get(d.area_id)||[]})).filter(d=>d.entities.length>0);return{floorSections:l,unassignedAreaGroups:c,unassignedEntities:s}}function Ka(i,e){let t=rh(i,e),n=Ga(i,e),r=new Set(t.map(s=>s.floor_id)),a=t.map(s=>({floor:s,areas:n.filter(l=>l.floor_id===s.floor_id)})).filter(s=>s.areas.length>0),o=n.filter(s=>!s.floor_id||!r.has(s.floor_id));return{floorGroups:a,unassignedAreas:o}}function pe(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>Mt(r)===e&&!$n(i,r,t,n)).sort((r,a)=>Et(i,r).localeCompare(Et(i,a)))}function Rs(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>_t(i,r)===e&&!$n(i,r,t,n)).sort((r,a)=>Et(i,r).localeCompare(Et(i,a)))}function Ds(i,e){if(!e?.parent_device_id)return!1;let t=An(i,e.parent_device_id);return!e.area_id||e.area_id===t}function Os(i,e,t){let n=pt(t?.exclusions?.devices),r=pt(t?.exclusions?.labels);return Object.values(i?.devices||{}).filter(a=>!a||Qi(i,a.id)||Ds(i,a)||Ua(i,a.id,n)||r.size>0&&Wa(i,a.id).some(l=>r.has(l))?!1:An(i,a.id)===e).sort((a,o)=>Qt(a).localeCompare(Qt(o)))}function vr(i,e){let t=pt(e?.exclusions?.devices),n=pt(e?.exclusions?.labels),r=pt(e?.exclusions?.areas),a=pt(e?.exclusions?.floors);return Object.values(i?.devices||{}).filter(o=>{if(!o||Qi(i,o.id)||Ds(i,o)||Ua(i,o.id,t))return!1;if(r.size>0||a.size>0){let s=An(i,o.id);if(s){if(r.has(s))return!1;let l=i?.areas?.[s]?.floor_id;if(l&&a.has(l))return!1}}return!(n.size>0&&Wa(i,o.id).some(l=>n.has(l)))}).sort((o,s)=>Qt(o).localeCompare(Qt(s)))}function Ya(i,e,t=[]){let n=Array.isArray(t)?t:[],r=n.length,a=o=>{let s=Is(i,o,!1);for(let l=0;l<n.length;l+=1)if(s.has(n[l]))return l;return r};return[...e].sort((o,s)=>{let l=a(o)-a(s);return l!==0?l:Et(i,o).localeCompare(Et(i,s))})}function Ft(i,e){let t=Yo(i,e);if(t)return t;let n=e?.weather?.entity;return n&&i?.states?.[n]?n:pe(i,"weather",e)[0]||null}function Hs(i,e){return pe(i,"person",e)}function Xi(i,e,t=null){let n=e?.lighting?.all_lights_entity||null,r=pe(i,"light",e,{excludedVehicleEntitySet:t}).filter(a=>a!==n);return Ya(i,r,e?.lighting?.priority_labels)}function wr(i,e,t=null){return pe(i,"media_player",e,{excludedVehicleEntitySet:t})}function xr(i,e,t=null){return pe(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Ju.has(r)})}function js(i,e,t=null){return pe(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return eh.has(r)})}function kr(i,e,t=null){return pe(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Zu.has(r)})}function Sr(i,e,t=null){let n=Number(e?.system?.low_battery_threshold??20),r=xt(e,t),a=kt(i,r),o=vt(r),s=Date.now(),l=Object.keys(i?.states||{}),c=[],d=[],u=[],p=[],h=[];for(let g of l){if($n(i,g,e,{allowDiagnostic:!0}))continue;let f=Mt(g),_=i.states[g],b=_?.state,v=_?.attributes?.device_class;if(b==="unavailable"){let w=i?.entities?.[g]||null,x=Mi(i,w?.device_id);!St(g,w,_,x,a)&&wt(_,o,s).isEligible&&h.push(g)}if(f==="sensor"&&v==="battery"){c.push(g);let w=String(b??"").trim(),x=w!==""?Number(w):Number.NaN;!Number.isNaN(x)&&x<=n&&d.push(g)}f==="binary_sensor"&&v==="battery"&&(c.push(g),b==="on"&&d.push(g)),f==="update"&&(u.push(g),b==="on"&&p.push(g))}let m=g=>g.sort((f,_)=>Et(i,f).localeCompare(Et(i,_)));return{batteryEntities:m(c),lowBatteryEntities:m(d),allUpdateEntities:m(u),pendingUpdateEntities:m(p),unavailableEntities:m(h)}}var ah=new Set(["power","energy","apparent_power","reactive_power","current","voltage"]);function Qa(i,e,t=null){return pe(i,"sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return ah.has(r)})}function rt(i,e,t=null){return Rt(i,e).priceEntity?!0:Qa(i,e,t).length>0}function oh(i){return String(i||"vehicle").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"vehicle"}function sh(i,e){if(!e)return null;if(e.device_id&&i?.devices?.[e.device_id])return i.devices[e.device_id];if(e.device_name){let t=String(e.device_name).trim().toLowerCase();for(let n of Object.values(i?.devices||{})){let r=Qt(n).trim().toLowerCase(),a=String(n?.name||"").trim().toLowerCase();if(r===t||a===t)return n}}return null}function lh(i,e,t={}){let n={battery:t.battery||null,range:t.range||null,location:t.location||null,plug:t.plug||null,charging:t.charging||null,climate:t.climate||null,primaryLock:t.lock||null,chargePower:null,chargeTimeRemaining:null,chargeState:null,chargeLimitMin:null,chargeLimitMax:null,timeToArrival:null,distanceToArrival:null,batteryTemperature:null,insideTemperature:null,outsideTemperature:null,hvacBinary:null,statusBinary:null,batterySectionEntities:[],chargingSwitches:[],chargingNumbers:[],chargingSensors:[],chargingButtons:[],chargingCoversAndLocks:[],climateControls:[],securityLocks:[],securityCovers:[],securityDoorsAndWindows:[],remoteButtons:[],otherControls:[]};for(let r of e){let a=Mt(r),o=i?.states?.[r],s=String(o?.attributes?.device_class||"").toLowerCase(),l=r.toLowerCase(),c=Et(i,r).toLowerCase(),d=`${l} ${c}`;if(a==="device_tracker"){!t.location&&(!n.location||l.includes("location")&&!n.location.toLowerCase().includes("location"))&&(n.location=r);continue}if(a==="climate"&&!n.climate){n.climate=r;continue}if(a==="sensor"&&s==="battery"&&!n.battery){n.battery=r;continue}if(a==="sensor"&&!n.range&&(s==="distance"||d.includes("autonomy")||d.includes("range"))&&!d.includes("mileage")&&!d.includes("odometer")){n.range=r;continue}if(a==="binary_sensor"&&!n.plug&&(s==="plug"||d.includes("plug")||d.includes("charge_cable"))){n.plug=r;continue}if(!n.charging&&(a==="binary_sensor"&&(s==="battery_charging"||d.includes("charging"))||a==="sensor"&&l.endsWith("_charging"))){n.charging=r;continue}if(a==="sensor"&&d.includes("battery_temp")&&!n.batteryTemperature){n.batteryTemperature=r;continue}if(a==="sensor"&&d.includes("inside_temp")&&!n.insideTemperature){n.insideTemperature=r;continue}if(a==="sensor"&&d.includes("outside_temp")&&!n.outsideTemperature){n.outsideTemperature=r;continue}if(a==="binary_sensor"&&d.includes("hvac")&&!n.hvacBinary){n.hvacBinary=r;continue}if(a==="binary_sensor"&&(l.endsWith("_status")||l.endsWith("_online"))&&!n.statusBinary){n.statusBinary=r;continue}if(a==="sensor"&&(d.includes("charging_power")||d.includes("charger_power"))&&!n.chargePower){n.chargePower=r;continue}if(a==="sensor"&&(d.includes("remaining_time")||d.includes("time_to_full"))&&!n.chargeTimeRemaining){n.chargeTimeRemaining=r;continue}if(a==="sensor"&&d.includes("charge_state")&&!n.chargeState){n.chargeState=r;continue}if(a==="sensor"&&(d.includes("time_to_arrival")||d.includes("arrival_time"))&&!n.timeToArrival){n.timeToArrival=r;continue}if(a==="sensor"&&(d.includes("distance_to_arrival")||d.includes("arrival_distance"))&&!n.distanceToArrival){n.distanceToArrival=r;continue}if(a==="lock"){d.includes("charge")||d.includes("cable")?n.chargingCoversAndLocks.push(r):(n.primaryLock||(n.primaryLock=r),n.securityLocks.push(r));continue}if(a==="cover"){d.includes("charge_port")?n.chargingCoversAndLocks.push(r):n.securityCovers.push(r);continue}if(a==="binary_sensor"){d.includes("door")||d.includes("window")||s==="door"||s==="window"?n.securityDoorsAndWindows.push(r):(d.includes("user_present")||d.includes("presence"))&&n.securityLocks.push(r);continue}if(a==="number"){d.includes("charge")||d.includes("soc")?(n.chargingNumbers.push(r),!n.chargeLimitMin&&(d.includes("minimum_charge")||d.includes("min_charge")||d.includes("minimum charge")||d.includes("charge_min"))?n.chargeLimitMin=r:!n.chargeLimitMax&&(d.includes("target_charge")||d.includes("charge_limit")||d.includes("maximum_charge")||d.includes("max_charge")||d.includes("target charge")||d.includes("charge limit")||d.includes("charge_target"))&&(n.chargeLimitMax=r)):n.otherControls.push(r);continue}if(a==="switch"){d.includes("charge")?n.chargingSwitches.push(r):d.includes("defrost")||d.includes("climate")||d.includes("heater")||d.includes("hvac")?n.climateControls.push(r):d.includes("sentry")||d.includes("valet")?n.securityLocks.push(r):n.otherControls.push(r);continue}if(a==="select"){d.includes("seat")||d.includes("steering")||d.includes("cabin")||d.includes("climate")?n.climateControls.push(r):n.otherControls.push(r);continue}if(a==="button"){d.includes("charge")?n.chargingButtons.push(r):d.includes("air_conditioner")||d.includes("climate")||d.includes("hvac")?n.climateControls.push(r):n.remoteButtons.push(r);continue}a==="sensor"&&(d.includes("mileage")||d.includes("odometer")||d.includes("available_energy")||d.includes("battery")?n.batterySectionEntities.push(r):d.includes("charg")&&n.chargingSensors.push(r))}return n}function Oe(i,e){let t=e?.vehicles||{},n=t.label||null,r=Array.isArray(t.items)?t.items:[],a=new Set(e?.exclusions?.devices||[]),o=new Set(e?.exclusions?.labels||[]),s=new Set,l=g=>{let f=oh(g);if(!s.has(f))return s.add(f),f;let _=2;for(;s.has(`${f}_${_}`);)_+=1;let b=`${f}_${_}`;return s.add(b),b},c=new Map,d=[];for(let g of r){let f=sh(i,g),_=f?.id||g.device_id||null;if(_&&(a.has(_)||Qi(i,_)))continue;let b=g.name||(f?Qt(f):g.device_name)||"Vehicle",v={slug:l(g.slug||b),name:b,icon:g.icon||"mdi:car-electric",deviceId:_,deviceEntry:f,entityOverrides:g.entities||{}};_&&c.set(_,v),d.push(v)}if(n){for(let g of Object.values(i?.devices||{}))if(!(!g||Qi(i,g.id)||a.has(g.id))&&!(o.size>0&&Array.isArray(g.labels)&&g.labels.some(f=>o.has(f)))&&Array.isArray(g.labels)&&g.labels.includes(n)&&!c.has(g.id)){let f=Qt(g),_={slug:l(f),name:f,icon:"mdi:car-electric",deviceId:g.id,deviceEntry:g,entityOverrides:{}};c.set(g.id,_),d.push(_)}}let u=new Set(d.map(g=>g.deviceId).filter(Boolean)),p=new Set,h=new Map;for(let[g,f]of Object.entries(i?.entities||{})){if(!f?.device_id)continue;let v=Mi(i,f.device_id).find(x=>u.has(x.id))?.id||null;if(!v)continue;p.add(g);let w=g.startsWith("number.")&&/(charge|limit|target|soc)/i.test(g);$n(i,g,e,{allowDiagnostic:!0,allowConfig:w,ignoreAreaExclusions:!0})||(h.has(v)||h.set(v,[]),h.get(v).push(g))}return{vehicles:d.map(g=>{let f=g.deviceId?h.get(g.deviceId)||[]:[];for(let b of Object.values(g.entityOverrides||{}))typeof b=="string"&&b.includes(".")&&p.add(b);let _=[...f].sort((b,v)=>Et(i,b).localeCompare(Et(i,v)));return{...g,entityIds:_,slots:lh(i,_,g.entityOverrides)}}),vehicleEntityIdSet:p,vehicleDeviceIdSet:u}}function Fs(i,e){let t=De(i,e),n=Ga(e,i),{vehicles:r,vehicleEntityIdSet:a}=Oe(e,i),o=rt(e,i,a),s=i?.navigation?.use_navbar!==!1,l=[{title:i.title||M("views.home",t),path:"home",icon:"mdi:home",strategy:{type:"custom:mj-home-home",options:i}},{title:M("views.media",t),path:"media",icon:"mdi:speaker-multiple",subview:s,strategy:{type:"custom:mj-home-media",options:i}}];if(o&&l.push({title:M("views.energy",t),path:"energy",icon:"mdi:flash",subview:s,strategy:{type:"custom:mj-home-energy",options:i}}),r.length>0){l.push({title:M("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",subview:s,strategy:{type:"custom:mj-home-vehicles",options:i}});for(let d of r)l.push({title:d.name,path:`vehicle_${d.slug}`,icon:d.icon,subview:!0,strategy:{type:"custom:mj-home-vehicle",options:i,vehicle_slug:d.slug}})}for(let d of n)l.push({title:d.name,path:`room_${d.area_id}`,icon:d.icon||"mdi:home-outline",subview:!0,strategy:{type:"custom:mj-home-room",options:i,area_id:d.area_id}});let c=[{path:"more",titleKey:"views.more",icon:"mdi:dots-horizontal-circle-outline",strategyType:"custom:mj-home-more"},{path:"lights",titleKey:"views.lights",icon:"mdi:lightbulb-group-outline",strategyType:"custom:mj-home-lights"},{path:"climate",titleKey:"views.climate",icon:"mdi:thermostat",strategyType:"custom:mj-home-climate"},{path:"security",titleKey:"views.security",icon:"mdi:shield-home-outline",strategyType:"custom:mj-home-security"},{path:"sensors",titleKey:"views.sensors",icon:"mdi:chart-box-outline",strategyType:"custom:mj-home-sensors"},{path:"calendar",titleKey:"views.calendar",icon:"mdi:calendar-month-outline",strategyType:"custom:mj-home-calendar"},{path:"automations",titleKey:"views.automations",icon:"mdi:robot-outline",strategyType:"custom:mj-home-automations"},...Ft(e,i)?[{path:"weather",titleKey:"views.weather",icon:"mdi:weather-partly-cloudy",strategyType:"custom:mj-home-weather"}]:[],{path:"system",titleKey:"views.system",icon:"mdi:cog-outline",strategyType:"custom:mj-home-system"}];for(let d of c)l.push({title:M(d.titleKey,t),path:d.path,icon:d.icon,subview:s,strategy:{type:d.strategyType,options:i}});for(let d of["devices","batteries","updates","unavailable"])l.push({title:M(`views.${d}`,t),path:`system_${d}`,subview:!0,strategy:{type:"custom:mj-home-system-detail",options:i,detail_mode:d}});return{title:i.title||M("views.home",t),views:l}}var ch=new Set(["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"]),dh=1,uh=2,hh=4,ph=1,mh=4,gh=16384,fh=1,_h=1;function pi(i,e){return i?.states?.[e]||null}function Bs(i,e){let t=pi(i,e)?.attributes;return t?Array.isArray(t.supported_color_modes)?t.supported_color_modes.some(n=>ch.has(n)):t.brightness!==void 0:!1}function qs(i,e){return(Number(pi(i,e)?.attributes?.supported_features||0)&hh)!==0}function zs(i,e){return(Number(pi(i,e)?.attributes?.supported_features||0)&(dh|uh))!==0}function Vs(i,e){return(Number(pi(i,e)?.attributes?.supported_features||0)&mh)!==0}function Us(i,e){return(Number(pi(i,e)?.attributes?.supported_features||0)&(ph|gh))!==0}function Ws(i,e){return(Number(pi(i,e)?.attributes?.supported_features||0)&fh)!==0}function Gs(i,e){let t=pi(i,e)?.attributes?.preset_modes;return Array.isArray(t)&&t.length>0}function Ks(i,e){return(Number(pi(i,e)?.attributes?.supported_features||0)&_h)!==0}var bh={temperature:"red",humidity:"light-blue",illuminance:"purple",power:"amber",energy:"amber",current:"amber",voltage:"amber",apparent_power:"amber",reactive_power:"amber",aqi:"teal",pm25:"teal",pm10:"teal",carbon_dioxide:"teal",volatile_organic_compounds:"teal",signal_strength:"indigo",distance:"blue",duration:"blue"};function Xa(i,e){let t=Mt(e);if(t==="media_player")return"green";if(t!=="sensor")return;let n=i?.states?.[e],r=n?.attributes?.device_class;if(r){if(r==="battery"){let a=Number(n?.state);return Number.isNaN(a)?"primary":a<=20?"red":a<=45?"amber":"green"}return bh[r]}}function ue(i,e,t={}){let{useEntityNameOnly:n=!1,compact:r=!1,inlineControl:a=!0,name:o=void 0,icon:s=void 0,color:l=void 0,stateContent:c=void 0,tapAction:d=void 0,holdAction:u=void 0,visibility:p=void 0,gridOptions:h=void 0,featuresPosition:m=void 0,extraFeatures:g=void 0,numericStyle:f="buttons"}=t,_=Mt(e),b=[],v=m,w=h;_==="light"?(Bs(i,e)&&b.push({type:"light-brightness"}),r||(v=v||"bottom",w=w||{columns:6})):_==="media_player"?(Us(i,e)&&b.push({type:"media-player-playback"}),!r&&Vs(i,e)&&b.push({type:"media-player-volume-slider"}),r||(w=w||{columns:12},v=v||(b.length===1?"inline":"bottom"))):_==="climate"?(Ws(i,e)&&b.push({type:"target-temperature"}),!r&&a&&(v=v||"inline",w=w||{columns:12})):_==="cover"?(qs(i,e)?b.push({type:"cover-position"}):zs(i,e)&&b.push({type:"cover-open-close"}),!r&&a&&(v=v||"inline",w=w||{columns:12})):_==="lock"?r||(b.push({type:"lock-commands"}),a&&(v=v||"inline",w=w||{columns:12})):_==="fan"?(Gs(i,e)?b.push({type:"fan-preset-modes"}):Ks(i,e)&&b.push({type:"fan-speed"}),!r&&a&&(v=v||"inline",w=w||{columns:12})):_==="number"||_==="input_number"?r||(b.push({type:"numeric-input",style:f}),a&&(v=v||"inline",w=w||{columns:12})):_==="select"||_==="input_select"?r||(b.push({type:"select-options"}),a&&(v=v||"inline",w=w||{columns:12})):_==="vacuum"?r||(b.push({type:"vacuum-commands",commands:["start_pause","return_home"]}),a&&(v=v||"inline",w=w||{columns:12})):_==="lawn_mower"?r||(b.push({type:"lawn-mower-commands",commands:["start_pause","dock"]}),a&&(v=v||"inline",w=w||{columns:12})):_==="valve"?r||(b.push({type:"valve-open-close"}),a&&(v=v||"inline",w=w||{columns:12})):_==="water_heater"?r||(b.push({type:"water-heater-operation-modes"}),a&&(v=v||"inline",w=w||{columns:12})):_==="humidifier"&&(r||(b.push({type:"target-humidity"}),a&&(v=v||"inline",w=w||{columns:12}))),Array.isArray(g)&&g.length>0&&b.push(...g);let x={type:"tile",entity:e};_==="media_player"&&(x.show_entity_picture=!0),o!==void 0?x.name=o:n&&(x.name={type:"entity"});let S=l!==void 0?l:Xa(i,e);return s!==void 0&&(x.icon=s),S!==void 0&&(x.color=S),c!==void 0?x.state_content=c:_==="automation"&&(x.state_content="last_triggered"),b.length>0&&(x.features=b,v&&(x.features_position=v)),d!==void 0&&(x.tap_action=d),u!==void 0&&(x.hold_action=u),Array.isArray(p)&&p.length>0&&(x.visibility=p),w!==void 0&&(x.grid_options=w),x}function Er(i,e,t={}){let{useEntityNameOnly:n=!1,name:r=void 0,icon:a=void 0,color:o=void 0,tapAction:s=void 0,hoursToShow:l=24,gridOptions:c={columns:6}}=t,d={type:"tile",entity:e,features_position:"bottom",features:[{type:"trend-graph",hours_to_show:l,detail:!0}],grid_options:c};r!==void 0?d.name=r:n&&(d.name={type:"entity"});let u=o!==void 0?o:Xa(i,e);return a!==void 0&&(d.icon=a),u!==void 0&&(d.color=u),s!==void 0&&(d.tap_action=s),d}function Ja(i,e={}){return{type:"custom:mj-area-card",area_id:i.area_id,navigation_path:`room_${i.area_id}`,show_light_toggle:!0,show_alerts:!0,excluded_entities:e?.exclusions?.entities||[],grid_options:{columns:6,rows:2}}}function Ji(i){return{type:"picture-entity",entity:i,camera_view:"auto",show_state:!1,show_name:!0,tap_action:{action:"more-info"},grid_options:{columns:12}}}function Tr(i,e,t={}){let n=e?.energy||{},r=Rt(i,e),a=r.priceEntity;if(!a)return null;let o={};r.thresholds.low&&(o.absolute_low_entity=r.thresholds.low),r.thresholds.medium&&(o.absolute_medium_entity=r.thresholds.medium),r.thresholds.high&&(o.absolute_high_entity=r.thresholds.high),r.priceLevelEntity&&(o.price_level_entity=r.priceLevelEntity),r.cheapestWindowEntity&&(o.cheapest_window_entity=r.cheapestWindowEntity),r.inCheapestWindowEntity&&(o.in_cheapest_window_entity=r.inCheapestWindowEntity);let s=n.chart_card;if(s&&s.type){let c=s.type==="custom:mj-energy-price-card",d={type:s.type,entity:a,...c?o:{},...s.options||{}};return t.fullWidth&&(d.grid_options={columns:"full"}),d}if(r.hasPriceSeries){let c={type:"custom:mj-energy-price-card",entity:a,...o};return t.fullWidth&&(c.grid_options={columns:"full"}),c}let l={type:"sensor",entity:a,graph:"line",detail:2,hours_to_show:24};return t.fullWidth&&(l.grid_options={columns:"full"}),l}function Za(i,e){let n=Le(i,e)?.device_id;if(!n||!i?.entities||!i?.states)return null;for(let[r,a]of Object.entries(i.entities)){if(!r.startsWith("button.")||a?.device_id!==n||a?.hidden===!0||a?.hidden_by!=null||a?.disabled_by!=null||!i.states[r])continue;let o=r.toLowerCase();if(o.includes("my_position")||o.includes("favorite"))return r}return null}function Li(i,e,t={}){let r=i?.states?.[e]?.attributes?.assumed_state===!0,a=Za(i,e);if(r||a){let o={type:"custom:mj-cover-card",entity:e,grid_options:t.gridOptions||{columns:12}};return a&&(o.my_position_entity=a),t.name&&(o.name=t.name),o}return ue(i,e,{useEntityNameOnly:t.useEntityNameOnly!==!1,inlineControl:!0,gridOptions:t.gridOptions||{columns:12}})}function mi(i,e,t={}){let n={type:"custom:mj-media-player-card",entity:e,grid_options:t.gridOptions||{columns:12}};if(t.name)n.name=t.name;else if(t.useEntityNameOnly){let r=Le(i,e),a=r?.name||r?.original_name;a&&String(a).trim()&&(n.name=String(a).trim())}return t.showGracePaused===!0&&(n.show_grace_paused=!0),Array.isArray(t.visibility)&&t.visibility.length>0&&(n.visibility=t.visibility),n}function We(i,e="mdi:check-circle-outline"){return{type:"heading",heading:i,heading_style:"subtitle",icon:e}}function ne(i,e=void 0,t={}){let{headingStyle:n="title",navigationPath:r=void 0,tapAction:a=void 0,badges:o=void 0,visibility:s=void 0}=t,l={type:"heading",heading:i,heading_style:n};return e&&(l.icon=e),a?l.tap_action=a:r&&(l.tap_action={action:"navigate",navigation_path:r}),Array.isArray(o)&&o.length>0&&(l.badges=o),Array.isArray(s)&&s.length>0&&(l.visibility=s),l}function gi(i,e={}){return ne(i.name,i.icon||"mdi:home-outline",{headingStyle:e.headingStyle||"subtitle",navigationPath:`room_${i.area_id}`,badges:e.badges,visibility:e.visibility})}function Ii(i,e,t={}){let n=i?.navigation||{};if(n.use_navbar===!1)return null;let{hasEnergy:r=!1,hasVehicles:a=!1}=t,o=`/${i.dashboard_path}`,s=[{icon:"mdi:home-outline",icon_selected:"mdi:home",label:M("views.home",e),url:`${o}/home`,match_root:!0,match_prefixes:["/room_"]},{icon:"mdi:speaker-multiple",icon_selected:"mdi:speaker-multiple",label:M("views.media",e),url:`${o}/media`}];r&&s.push({icon:"mdi:flash-outline",icon_selected:"mdi:flash",label:M("views.energy",e),url:`${o}/energy`}),a&&s.push({icon:"mdi:car-electric-outline",icon_selected:"mdi:car-electric",label:M("views.vehicles",e),url:`${o}/vehicles`,match_prefixes:["/vehicle_"]});let l=xt(i);s.push({icon:"mdi:dots-horizontal-circle-outline",icon_selected:"mdi:dots-horizontal-circle",label:M("views.more",e),url:`${o}/more`,match_prefixes:["/lights","/climate","/security","/sensors","/calendar","/automations","/weather","/system"],badge_kind:"system_attention",badge_color:"var(--warning-color, #ff9800)",...l});let c=i?.vehicles||{},d=Array.isArray(c.items)?c.items:[],u=d.map(h=>h?.device_id).filter(h=>typeof h=="string"&&h.trim().length>0),p=d.map(h=>h?.device_name).filter(h=>typeof h=="string"&&h.trim().length>0);return{type:"custom:mj-navbar-card",base_path:o,desktop_position:n.desktop_position||"left",desktop_min_width:Number(n.desktop_min_width??1024),desktop_show_labels:!0,mobile_mode:n.mobile_mode||"docked",mobile_show_labels:n.mobile_show_labels!==!1,show_media_player:n.show_media_player!==!1,media_require_area:n.media_require_area===!0,media_popup_hash:n.use_popups!==!1?"#active-media":"",excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:c.label||"vehicle",vehicle_device_ids:u,vehicle_device_names:p,routes:s}}function qe(i,e,t={},n=3){let r=Ii(i,e,t);return r?{type:"grid",column_span:n,cards:[r]}:null}function Ye(i,e){return{condition:"state",entity:i,state:e}}function Ys(i,e){return{condition:"state",entity:i,state_not:e}}function Bt(i){return{condition:"or",conditions:i}}function Ar(i){return[Ys(i,"unavailable"),Ys(i,"unknown")]}function Jt(i,e=["on"]){if(!Array.isArray(i)||i.length===0)return[];let t=[];for(let n of i)for(let r of e)t.push(Ye(n,r));return t.length===1?t:[Bt(t)]}var yh={low:"energy.threshold_low",medium:"energy.threshold_medium",high:"energy.threshold_high"};function vh(i,e,t,n){if(typeof t=="object"&&t?.name)return t.name;let r=typeof t=="object"?yh[t?.tier]:null;if(r)return M(r,n);let a=i?.entities?.[e],o=a?.device_id?i?.devices?.[a.device_id]:null,s=String(o?.name_by_user||o?.name||"").trim(),l=String(i?.states?.[e]?.attributes?.friendly_name||"").trim();if(s&&l.toLowerCase().startsWith(s.toLowerCase())){let c=l.slice(s.length).replace(/^[\s\-–:]+/,"").trim();if(c)return c.charAt(0).toUpperCase()+c.slice(1)}}function Qs(i,e){let t=De(i,e),n=Rt(e,i),{vehicles:r,vehicleEntityIdSet:a}=Oe(e,i),o=r.length>0,s=rt(e,i,a),l=[],c=Tr(e,i,{fullWidth:!0}),d=!!(c&&(c.type==="custom:mj-energy-price-card"||c.type!=="sensor"));c&&l.push({type:"grid",column_span:2,cards:d?[c]:[ne(M("sections.electricity_prices",t),"mdi:flash"),c]});let u=[];if(!d&&n.priceEntity&&e?.states?.[n.priceEntity]&&u.push(ue(e,n.priceEntity,{compact:!0,name:M("energy.current_price",t),icon:"mdi:flash",color:"primary",gridOptions:{columns:6}})),n.cheapestWindowEntity&&e?.states?.[n.cheapestWindowEntity]){let f=!!(n.inCheapestWindowEntity&&e?.states?.[n.inCheapestWindowEntity]?.state==="on")||!!e?.states?.[n.cheapestWindowEntity]?.attributes?.is_active_now;u.push(ue(e,n.cheapestWindowEntity,{compact:!0,name:f?M("energy.cheapest_window_now",t):M("energy.cheapest_window",t),icon:f?"mdi:leaf":"mdi:clock-fast",color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:Ar(n.cheapestWindowEntity)}))}n.remainingLowestEntity&&e?.states?.[n.remainingLowestEntity]&&u.push(ue(e,n.remainingLowestEntity,{compact:!0,name:M("energy.lowest_remaining_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayLowestEntity&&e?.states?.[n.todayLowestEntity]&&u.push(ue(e,n.todayLowestEntity,{compact:!0,name:M("energy.lowest_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayHighestEntity&&e?.states?.[n.todayHighestEntity]&&u.push(ue(e,n.todayHighestEntity,{compact:!0,name:M("energy.highest_today",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.tomorrowLowestEntity&&e?.states?.[n.tomorrowLowestEntity]&&u.push(ue(e,n.tomorrowLowestEntity,{compact:!0,name:M("energy.lowest_tomorrow",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:Ar(n.tomorrowLowestEntity)})),n.tomorrowHighestEntity&&e?.states?.[n.tomorrowHighestEntity]&&u.push(ue(e,n.tomorrowHighestEntity,{compact:!0,name:M("energy.highest_tomorrow",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:Ar(n.tomorrowHighestEntity)})),u.length>0&&l.push({type:"grid",cards:[ne(M("energy.daily_highlights",t),"mdi:calendar-today"),...u]});let p=n.thresholdItems,h=n.relatedEntities,m=[];for(let f of p){let _=typeof f=="string"?f:f?.entity;if(!_||!e?.states?.[_])continue;let b=vh(e,_,f,t);m.push(ue(e,_,{name:b,useEntityNameOnly:b===void 0,color:typeof f=="object"?f.color:void 0}))}for(let f of h)!f||!e?.states?.[f]||m.push(ue(e,f));if(m.length>0&&l.push({type:"grid",cards:[ne(M("energy.price_thresholds",t),"mdi:tune-vertical"),...m]}),l.length===0){let f=Qa(e,i,a);f.length>0?l.push({type:"grid",column_span:2,cards:[ne(M("energy.power_and_energy",t),"mdi:flash"),...f.map(_=>Er(e,_,{gridOptions:{columns:6}}))]}):l.push({type:"grid",cards:[We(M("sections.electricity_prices",t),"mdi:flash-off")]})}let g=qe(i,t,{hasEnergy:s,hasVehicles:o},2);return g&&l.push(g),{title:M("views.energy",t),path:"energy",icon:"mdi:flash",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function Xs(i,e,t){let n=[],r=e?.navigation?.use_popups!==!1,a=Hs(i,e);for(let c of a)n.push({type:"entity",entity:c,show_name:!0,show_state:!0,show_entity_picture:!0,tap_action:{action:"more-info"}});let o=Ft(i,e);o&&n.push({type:"entity",entity:o,color:"blue",show_name:!1,show_state:!0,state_content:["state","temperature"],tap_action:r?{action:"navigate",navigation_path:"#weather"}:{action:"navigate",navigation_path:"weather"},hold_action:{action:"navigate",navigation_path:"weather"}});let s=e?.home?.house_mode_entity,l=Array.isArray(e?.home?.quick_scenes)&&e.home.quick_scenes.length>0;return s&&i?.states?.[s]&&n.push({type:"entity",entity:s,color:"purple",show_name:!1,show_state:!0,tap_action:r&&l?{action:"navigate",navigation_path:"#house-mode"}:{action:"more-info"}}),n}function tt(i){return i?.navigation?.use_popups!==!1}function Ct(i,e,t,n,r={}){let a={type:"custom:mj-popup-card",hash:i,name:e,icon:t,width_desktop:r.widthDesktop||"580px",cards:n};return Array.isArray(r.subButtons)&&r.subButtons.length>0&&(a.sub_buttons=r.subButtons),a}function Zi(i,e=3){let t=(i||[]).filter(Boolean);return t.length===0?null:{type:"grid",column_span:e,cards:t}}function Js(i,e,t){if(!tt(e))return null;let n=Tr(i,e,{fullWidth:!0});return n?Ct("#energy",M("sections.electricity_prices",t),"mdi:flash",[n],{widthDesktop:"680px",subButtons:[{name:M("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"energy"}}]}):null}function $r(i,e,t,n,r={}){if(!tt(e)||!Array.isArray(n)||n.length===0)return null;let a=r.includeFullViewButton!==!1,o=e?.lighting?.all_lights_entity,s=o&&i?.states?.[o]?o:n,l=[{...We(M("lights.all_off",t),"mdi:lightbulb-off-outline"),visibility:[{condition:"and",conditions:n.map(g=>({condition:"state",entity:g,state_not:"on"}))}]}],{floorSections:c,unassignedAreaGroups:d,unassignedEntities:u}=Ci(i,n,e),p=g=>{let f=Jt(g.entities,["on"]);l.push(gi(g.area,{headingStyle:"subtitle",visibility:f})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:f,cards:g.entities.map(_=>ue(i,_,{useEntityNameOnly:!0,featuresPosition:"bottom",visibility:[Ye(_,"on")]}))})},h=c.length>0;for(let g of c){let f=g.areaGroups.flatMap(b=>b.entities),_=Jt(f,["on"]);l.push(ne(g.floor.name,Xt(g.floor),{headingStyle:"title",visibility:_}));for(let b of g.areaGroups)p(b)}if(d.length>0){if(h){let g=d.flatMap(f=>f.entities);l.push(ne(M("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Jt(g,["on"])}))}for(let g of d)p(g)}if(u.length>0){let g=Jt(u,["on"]);l.push(ne(M("lights.unassigned",t),"mdi:lightbulb-group-outline",{headingStyle:h?"title":"subtitle",visibility:g})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:g,cards:u.map(f=>ue(i,f,{featuresPosition:"bottom",visibility:[Ye(f,"on")]}))})}let m=[{name:M("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:s}}}];return a&&m.push({name:M("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"lights"}}),Ct("#active-lights",M("sections.active_lights",t),"mdi:lightbulb-on",l,{widthDesktop:"820px",subButtons:m})}function Zs(i,e,t,n){if(!tt(e)||!Array.isArray(n)||n.length===0)return null;let r=new Map;for(let o of n){let s=i?.states?.[o]?.attributes?.device_class==="tv",l=_t(i,o);s&&l&&(r.has(l)||r.set(l,[]),r.get(l).push(o))}let a=n.map(o=>{let l=i?.states?.[o]?.attributes?.device_class==="tv"?null:_t(i,o),c=l?r.get(l)||[]:[],d=[{condition:"active_media",entity:o,...c.length>0?{same_area_tvs:c}:{}}];return mi(i,o,{gridOptions:{columns:12},showGracePaused:!0,visibility:d})});return Ct("#active-media",M("sections.playing_now",t),"mdi:speaker-play",a,{widthDesktop:"580px",subButtons:[{name:M("actions.pause_all",t),icon:"mdi:pause",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:n}}},{name:M("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"media"}}]})}function el(i,e,t,n){if(!tt(e)||!Array.isArray(n)||n.length===0)return null;let r=[],{floorSections:a,unassignedAreaGroups:o,unassignedEntities:s}=Ci(i,n,e),l=d=>{r.push(gi(d.area,{headingStyle:"subtitle"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:d.entities.map(u=>Li(i,u,{useEntityNameOnly:!0}))})},c=a.length>0;for(let d of a){r.push(ne(d.floor.name,Xt(d.floor),{headingStyle:"title"}));for(let u of d.areaGroups)l(u)}if(o.length>0){c&&r.push(ne(M("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title"}));for(let d of o)l(d)}return s.length>0&&(c&&r.push(ne(M("sections.blinds",t),"mdi:blinds",{headingStyle:"title"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:s.map(d=>Li(i,d,{useEntityNameOnly:!1}))})),Ct("#covers",M("sections.blinds",t),"mdi:blinds",r,{widthDesktop:"640px",subButtons:[{name:M("actions.open_all",t),icon:"mdi:blinds-open",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.open_cover",target:{entity_id:n},confirmation:{text:M("confirm.open_all_blinds",t)}}},{name:M("actions.close_all",t),icon:"mdi:blinds",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.close_cover",target:{entity_id:n},confirmation:{text:M("confirm.close_all_blinds",t)}}}]})}function tl(i,e,t,n){if(!tt(e)||!Array.isArray(n)||n.length===0)return null;let r=new Set(n.map(d=>Le(i,d)?.device_id).filter(Boolean)),a=new Map,o=new Map;if(i&&r.size>0){let d=kr(i,e);for(let p of d){let h=Le(i,p)?.device_id;h&&r.has(h)&&(a.has(h)||a.set(h,[]),a.get(h).push(p))}let u=pe(i,"button",e);for(let p of u){let h=Le(i,p)?.device_id;h&&r.has(h)&&p.toLowerCase().includes("siren")&&o.set(h,p)}}let s=[];for(let d of n){let p=Le(i,d)?.device_id,h=_t(i,d),m=h?i?.areas?.[h]:null,g=m?.name||i?.states?.[d]?.attributes?.friendly_name||d,_=((p?a.get(p):null)||[]).slice(0,4).map(v=>({type:"entity",entity:v,show_state:!1,tap_action:{action:"more-info"}})),b=p?o.get(p):null;if(b){let v=i?.states?.[b]?.attributes?.friendly_name||M("security.siren",t);_.push({type:"button",icon:"mdi:bullhorn-outline",text:v,tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:b},confirmation:{text:M("confirm.siren",t,{name:v})}}})}s.push({type:"vertical-stack",cards:[ne(g,"mdi:cctv",{headingStyle:"subtitle",navigationPath:m?`room_${m.area_id}`:void 0,badges:_}),Ji(d)]})}let l=s.length>1,c=[{type:"grid",columns:1,columns_md:l?2:1,columns_lg:l?2:1,square:!1,cards:s}];return Ct("#cameras",M("sections.cameras",t),"mdi:cctv",c,{widthDesktop:l?"860px":"680px",subButtons:[{name:M("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"security"}}]})}function il(i,e,t,n){if(!tt(e)||!Array.isArray(n))return null;let r=n.filter(o=>{let s=o?.slots||{},l=(s.climateControls||[]).find(c=>c.startsWith("button.")&&i?.states?.[c]);return!!(s.climate&&i?.states?.[s.climate]||l)});if(r.length<2)return null;let a=[];for(let o of r){let s=o.slots;if(a.push(ne(o.name,o.icon,{headingStyle:"subtitle",navigationPath:`vehicle_${o.slug}`})),s.climate&&i?.states?.[s.climate])a.push(ue(i,s.climate,{useEntityNameOnly:!0,inlineControl:!0}));else{let l=(s.climateControls||[]).find(c=>c.startsWith("button.")&&i?.states?.[c]);if(l){let c=M("confirm.preheat_vehicle",t,{name:o.name});a.push({...ue(i,l,{useEntityNameOnly:!0,compact:!0}),tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:l},confirmation:{text:c}},icon_tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:l},confirmation:{text:c}}})}}}return Ct("#vehicle-preheat",M("sections.preheat_vehicles",t),"mdi:car-defrost-front",a,{widthDesktop:"540px",subButtons:[{name:M("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"vehicles"}}]})}function nl(i,e,t){if(!tt(e))return null;let n=e?.home?.house_mode_entity,r=Array.isArray(e?.home?.quick_scenes)?e.home.quick_scenes.filter(o=>!!i?.states?.[o]):[];if(!n||!i?.states?.[n]||r.length===0)return null;let a=[ue(i,n,{inlineControl:!0,gridOptions:{columns:12}}),ne(M("sections.quick_scenes",t),"mdi:palette-outline",{headingStyle:"subtitle"}),{type:"grid",columns:2,columns_md:3,columns_lg:3,square:!1,cards:r.map(o=>ue(i,o,{compact:!0}))}];return Ct("#house-mode",M("sections.house_mode",t),"mdi:home-switch-outline",a,{widthDesktop:"520px"})}function rl(i,e,t,n,r){if(!tt(n))return null;let a=t.length>0?[{type:"custom:mj-devices-card",area_id:e.area_id,low_battery_threshold:Number(n?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,...Hi(n),excluded_devices:n?.exclusions?.devices||[],excluded_labels:n?.exclusions?.labels||[],grid_options:{columns:12}}]:[We(M("rooms.no_devices",r),"mdi:devices")];return Ct("#room-devices",M("rooms.devices_in_area",r,{area:e.name}),"mdi:devices",a,{widthDesktop:"600px"})}function al(i,e,t,n,r,a){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=Ci(i,n,e),c=[],d=(h,m)=>ue(i,h,{useEntityNameOnly:m,compact:!0,color:a,visibility:[r.length===1?Ye(h,r[0]):{condition:"state",entity:h,state:r}]}),u=h=>{let m=Jt(h.entities,r);c.push(gi(h.area,{headingStyle:"subtitle",visibility:m})),c.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:m,cards:h.entities.map(g=>d(g,!0))})},p=o.length>0;for(let h of o){let m=h.areaGroups.flatMap(f=>f.entities),g=Jt(m,r);c.push(ne(h.floor.name,Xt(h.floor),{headingStyle:"title",visibility:g}));for(let f of h.areaGroups)u(f)}if(s.length>0){if(p){let h=s.flatMap(m=>m.entities);c.push(ne(M("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Jt(h,r)}))}for(let h of s)u(h)}if(l.length>0){let h=Jt(l,r);c.push(ne(M("rooms.other_areas",t),"mdi:home-outline",{headingStyle:p?"title":"subtitle",visibility:h})),c.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:h,cards:l.map(m=>d(m,!1))})}return c}function ol(i,e,t,n){if(!tt(e)||!Array.isArray(n)||n.length===0)return null;let r=["on","open","unlocked"],a=al(i,e,t,n,r,"red"),o={...We(M("security.all_secured",t),"mdi:shield-check"),visibility:[{condition:"and",conditions:n.map(s=>({condition:"state",entity:s,state_not:r}))}]};return Ct("#security-perimeter",M("security.doors_and_safety",t),"mdi:shield-home-outline",[o,...a],{widthDesktop:"680px"})}function sl(i,e,t,n){if(!tt(e)||!Array.isArray(n)||n.length===0)return null;let r=al(i,e,t,n,["on"],"amber"),a={...We(M("security.all_quiet",t),"mdi:motion-sensor-off"),visibility:[{condition:"and",conditions:n.map(o=>({condition:"state",entity:o,state_not:"on"}))}]};return Ct("#security-activity",M("security.indoor_activity",t),"mdi:motion-sensor",[a,...r],{widthDesktop:"680px"})}function ll(i,e,t){return!tt(e)||!Ft(i,e)?null:Ct("#weather",M("views.weather",t),"mdi:weather-partly-cloudy",[{type:"custom:mj-weather-card",entity:"",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],mode:"compact",outdoor_entities:e?.weather?.outdoor_entities||[],outdoor_area_ids:e?.weather?.outdoor_area_ids||[],excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",grid_options:{columns:12}}],{widthDesktop:"780px",subButtons:[{name:M("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"weather"}}]})}var wh=new Set(["garage","gate","door"]);function xh(i,e,t,n){if(!t.length)return[];let r=new Set(t.map(o=>Le(i,o)?.device_id).filter(Boolean));return r.size===0?[]:pe(i,"binary_sensor",e,{excludedVehicleEntitySet:n}).filter(o=>{let s=Le(i,o);if(!s?.device_id||!r.has(s.device_id))return!1;let l=o.toLowerCase(),c=i?.states?.[o]?.attributes?.device_class||"";return l.includes("sleep")||l.includes("online")||l.includes("connectivity")?!1:["motion","occupancy","presence","moving","sound"].includes(c)||l.endsWith("_person")||l.endsWith("_vehicle")||l.endsWith("_animal")||l.endsWith("_motion")})}function kh(i,e,t){let{houseLightEntities:n,houseMediaEntities:r,houseCoverEntities:a,houseClimateEntities:o,houseCameraEntities:s,cameraDetectionEntities:l,houseCalendarEntities:c,houseAlertEntities:d,vehicles:u,vehicleDiscovery:p}=t,h=Rt(i,e),m=tt(e),g=[];if(n.length>0&&g.push({kind:"active_lights",entities:n,master_entity:e?.lighting?.all_lights_entity||null,always_show:!0,navigation_path:m?"#active-lights":"lights",inactive_navigation_path:"lights"}),r.length>0&&g.push({kind:"active_media",entities:r,navigation_path:m?"#active-media":"media"}),e?.home?.show_attention_section!==!1&&(d.length>0&&g.push({kind:"alerts",entities:d,navigation_path:"security"}),Ft(i,e)&&g.push({kind:"weather_alerts",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],min_level:e?.weather?.home_alert_min_level||"yellow",excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",navigation_path:m?"#weather":"weather",hold_navigation_path:"weather"}),g.push({kind:"system_attention",...xt(e,p)})),u.length>0){let k=u.map(T=>({name:T.name,slug:T.slug,icon:T.icon,battery:T.slots?.battery||null,location:T.slots?.location||null,plug:T.slots?.plug||null,charging:T.slots?.charging||null,charge_limit_min:T.slots?.chargeLimitMin||null,time_to_arrival:T.slots?.timeToArrival||null,distance_to_arrival:T.slots?.distanceToArrival||null,climate:T.slots?.climate||null,lock:T.slots?.primaryLock||null,doors_windows:T.slots?.securityDoorsAndWindows||[]}));g.push({kind:"vehicles_attention",vehicles:k,low_battery_threshold:Number(e?.home?.ev_low_battery_threshold??35),price_level_entity:h.priceLevelEntity||null,in_cheapest_window_entity:h.inCheapestWindowEntity||null});let $=Qo(i,e),E=u.map(T=>{let P=T.slots||{},L=(P.climateControls||[]).find(R=>R.startsWith("button.")&&i?.states?.[R]);return{name:T.name,slug:T.slug,location:P.location||null,climate:P.climate||null,hvac_binary:P.hvacBinary||null,preheat_button:L||null}});$&&E.some(T=>T.climate||T.preheat_button)&&g.push({kind:"vehicle_preheat",weather_entity:$,temp_threshold:Number(e?.home?.preheat_temp_threshold??5),morning_start:e?.home?.preheat_morning_start||"05:30",morning_end:e?.home?.preheat_morning_end||"09:30",calendar_window_minutes:Number(e?.home?.preheat_calendar_window_minutes??90),calendar_entities:c,vehicles:E,navigation_path:m?"#vehicle-preheat":"vehicles"})}c.length>0&&g.push({kind:"calendar",entities:c,navigation_path:"calendar"}),o.length>0&&g.push({kind:"heating",entities:o,navigation_path:"climate"}),h.priceEntity&&i?.states?.[h.priceEntity]&&g.push({kind:"energy_price",entity:h.priceEntity,price_level_entity:h.priceLevelEntity||null,remaining_lowest_entity:h.remainingLowestEntity||null,cheapest_window_entity:h.cheapestWindowEntity||null,in_cheapest_window_entity:h.inCheapestWindowEntity||null,navigation_path:m?"#energy":"energy",hold_navigation_path:"energy"});let f=new Set(e?.weather?.outdoor_entities||[]),_=new Set(e?.weather?.outdoor_area_ids||[]),b=Wt(i,e),v=new Set((b?.locations||[]).map(k=>Le(i,k.entityId)?.device_id).filter(Boolean)),w=pe(i,"sensor",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}).filter(k=>{if(f.has(k))return!1;let $=Le(i,k);if($?.device_id&&v.has($.device_id))return!1;let E=_t(i,k);if(E&&_.has(E))return!1;let T=String(i?.states?.[k]?.attributes?.device_class||"").toLowerCase();return["pm25","aqi","carbon_dioxide","humidity"].includes(T)}),x=pe(i,"fan",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet});w.length>0&&g.push({kind:"indoor_air",entities:w,fan_entities:x,pm25_threshold:Number(e?.home?.air_quality_pm25_threshold??25),co2_threshold:Number(e?.home?.air_quality_co2_threshold??1e3),humidity_threshold:Number(e?.home?.high_humidity_threshold??72)});let S=[...x,...pe(i,"vacuum",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}),...pe(i,"lawn_mower",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet})];S.length>0&&g.push({kind:"active_appliances",entities:S}),a.length>0&&g.push({kind:"covers",entities:a,navigation_path:m?"#covers":"climate"}),s.length>0&&g.push({kind:"cameras",entities:s,detection_entities:l,navigation_path:m?"#cameras":"security",hold_navigation_path:"security"});let A=Array.isArray(e?.home?.quick_launcher)?e.home.quick_launcher:[];return A.length>0&&g.push(...A),g.length===0?null:{type:"grid",column_span:3,cards:[{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:e?.exclusions?.entities||[],items:g,grid_options:{columns:"full"}}]}}function Sh(i,e,t){let{floorGroups:n,unassignedAreas:r}=Ka(i,e),a=[];for(let o of n){let s=o.floor;a.push({type:"grid",column_span:3,cards:[ne(s.name,Xt(s)),...o.areas.map(l=>Ja(l,e))]})}return r.length>0&&a.push({type:"grid",column_span:3,cards:[ne(M("rooms.other_areas",t),"mdi:home-group"),...r.map(o=>Ja(o,e))]}),a.length===0&&a.push({type:"grid",column_span:3,cards:[We(M("rooms.no_areas",t),"mdi:floor-plan")]}),a}function cl(i,e){let t=De(i,e),n=Oe(e,i),{vehicles:r,vehicleEntityIdSet:a}=n,o={excludedVehicleEntitySet:a},s=Xi(e,i,a),l=wr(e,i,a),c=pe(e,"cover",i,o).filter(w=>{let x=String(e?.states?.[w]?.attributes?.device_class||"").toLowerCase();return!wh.has(x)}),d=pe(e,"climate",i,o),u=pe(e,"camera",i,o),p=xh(e,i,u,a),h=pe(e,"calendar",i,o),m=xr(e,i,a),g=rt(e,i,a),f=r.length>0,_=kh(e,i,{houseLightEntities:s,houseMediaEntities:l,houseCoverEntities:c,houseClimateEntities:d,houseCameraEntities:u,cameraDetectionEntities:p,houseCalendarEntities:h,houseAlertEntities:m,vehicles:r,vehicleDiscovery:n,vehicleEntityIdSet:a}),b=Sh(e,i,t),v=Zi([Ii(i,t,{hasEnergy:g,hasVehicles:f}),Js(e,i,t),$r(e,i,t,s),Zs(e,i,t,l),el(e,i,t,c),tl(e,i,t,u),il(e,i,t,r),nl(e,i,t),ll(e,i,t)],3);return{title:i.title||M("views.home",t),path:"home",icon:"mdi:home",type:"sections",max_columns:3,header:{layout:"start",badges_position:"bottom",badges_wrap:"scroll"},badges:Xs(e,i,t),sections:[_,...b,v].filter(Boolean)}}function qt(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function dl(i,e){let t=De(i,e),n=Oe(e,i),{vehicles:r,vehicleEntityIdSet:a}=n,o={excludedVehicleEntitySet:a},s=rt(e,i,a),l=r.length>0,c=Xi(e,i,a).length,d=pe(e,"climate",i,o).length+pe(e,"cover",i,o).length+pe(e,"fan",i,o).length+pe(e,"humidifier",i,o).length+pe(e,"water_heater",i,o).length,u=pe(e,"camera",i,o).length+pe(e,"lock",i,o).length+pe(e,"valve",i,o).length+xr(e,i,a).length,p=pe(e,"sensor",i,o).length,h=pe(e,"automation",i).length,m=vr(e,i),g=Sr(e,i,n),f=xt(i,n),_=[];g.lowBatteryEntities.length>0&&_.push(M("system.short_batteries",t,{count:g.lowBatteryEntities.length})),g.pendingUpdateEntities.length>0&&_.push(M("system.short_updates",t,{count:g.pendingUpdateEntities.length})),g.unavailableEntities.length>0&&_.push(M("system.short_unavailable",t,{count:g.unavailableEntities.length}));let b=Object.keys(e?.states||{}).find(T=>T.startsWith("sensor.")&&T.includes("backup")&&T.includes("manager_state")),v=!!(b&&e?.states?.[b]?.state==="error"),w=g.lowBatteryEntities.length+g.pendingUpdateEntities.length+g.unavailableEntities.length+(v?1:0),x=w>0,S=[ne(M("more.sections_title",t),"mdi:view-grid-outline"),qt(M("views.lights",t),M("more.lights_summary",t,{count:c}),"mdi:lightbulb-group-outline","amber","lights"),qt(M("views.climate",t),M("more.climate_summary",t,{count:d}),"mdi:thermostat","red","climate"),qt(M("views.security",t),M("more.security_summary",t,{count:u}),"mdi:shield-home-outline","blue","security"),qt(M("views.sensors",t),M("more.sensors_summary",t,{count:p}),"mdi:chart-box-outline","teal","sensors"),qt(M("views.calendar",t),M("more.calendar_summary",t),"mdi:calendar-month-outline","purple","calendar"),qt(M("views.automations",t),M("more.automations_summary",t,{count:h}),"mdi:robot-outline","primary","automations")],A=Ft(e,i);A&&S.push(qt(M("views.weather",t),M("more.weather_summary",t),"mdi:weather-partly-cloudy","blue","weather",12,{liveMetric:"weather",liveConfig:{weather_entity:A,home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],home_alert_min_level:i?.weather?.home_alert_min_level||"yellow",excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle"}}));let k=[ne(M("system.quick_access",t),"mdi:wrench-outline"),qt(M("views.system",t),x?_.length>0?_.slice(0,2).join(" \xB7 "):M("system.backup_attention",t):M("system.all_healthy",t),"mdi:cog-outline",x?g.lowBatteryEntities.length>0||v?"red":"orange":"green","system",12,{...x?{showBadge:!0,badgeColor:g.lowBatteryEntities.length>0||v?"red":"orange",badgeCount:w}:{},liveMetric:"system_summary",liveConfig:f}),qt(M("views.devices",t),M("system.devices_count",t,{count:m.length}),"mdi:devices","primary","system_devices",12),qt(M("system.open_settings",t),M("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard",12)],$=[{type:"grid",column_span:1,cards:S},{type:"grid",column_span:1,cards:k}],E=qe(i,t,{hasEnergy:s,hasVehicles:l},2);return E&&$.push(E),{title:M("views.more",t),path:"more",icon:"mdi:dots-horizontal-circle-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:$}}function ul(i,e){return e.map(t=>t.startsWith("scene.")||t.startsWith("script.")?{type:"custom:mj-scene-card",entity:t,grid_options:{columns:6}}:ue(i,t,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))}function hl(i,e,t){let n=De(i,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},{vehicles:a,vehicleEntityIdSet:o}=Oe(e,i),s=rt(e,i,o),l=a.length>0,c=i?.lighting?.all_lights_entity||null,d=Rs(e,t,i,{excludedVehicleEntitySet:o}).filter(U=>U!==c),u=[],p=[],h=[],m=[],g=[],f=[],_=[],b=[],v=[],w=[],x=[];for(let U of d){let j=Mt(U),Z=U.toLowerCase();j==="light"?u.push(U):j==="scene"||j==="script"||j==="input_boolean"||j==="switch"&&Z.includes("adaptive_lighting")?p.push(U):j==="climate"||j==="humidifier"||j==="water_heater"?h.push(U):j==="cover"?m.push(U):j==="fan"?g.push(U):j==="media_player"?f.push(U):j==="camera"?_.push(U):j==="button"?w.push(U):Ps(e,U)?b.push(U):Ns(e,U)?v.push(U):(j==="switch"||j==="lock"||j==="valve"||j==="vacuum"||j==="lawn_mower"||j==="select"||j==="number")&&x.push(U)}let S=new Set;for(let U of m){let j=Za(e,U);j&&S.add(j)}let A=U=>new Set(U.map(j=>Le(e,j)?.device_id).filter(Boolean)),k=A([...h,...m,...g]),$=A(f),E=A(_),T=new Set;for(let U of w){let j=Le(e,U);if(!j?.device_id||!$.has(j.device_id))continue;let Z=String(j.translation_key||"").toLowerCase(),de=U.toLowerCase();(j.platform==="music_assistant"||de.includes("song"))&&(Z.includes("favorite")||de.includes("favorite"))&&T.add(U)}let P=[],L=[],R=[],C=[];for(let U of w){if(S.has(U)||T.has(U))continue;let j=Le(e,U)?.device_id,Z=U.toLowerCase();j&&k.has(j)||Z.includes("blind")||Z.includes("cover")?P.push(U):j&&$.has(j)||Z.includes("song")||Z.includes("media")?L.push(U):j&&E.has(j)||Z.includes("siren")||Z.includes("camera")?R.push(U):C.push(U)}let D=[],H=[];for(let U of x){let j=Le(e,U)?.device_id;j&&k.has(j)?D.push(U):H.push(U)}let N=new Set(p.filter(U=>U.startsWith("scene.")).map(U=>U.split(".")[1])),F=p.filter(U=>U.startsWith("script.")?!N.has(U.split(".")[1]):!0),G=Ya(e,u,i?.lighting?.priority_labels),W=[];if(G.length>0){let U=G.length>1?[{type:"button",text:M("rooms.turn_off_area_lights",n),icon:"mdi:lightbulb-off-outline",visibility:[Bt(G.map(Z=>Ye(Z,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:G}}}]:void 0,j=[ne(M("rooms.lights",n),"mdi:lightbulb-group-outline",{badges:U}),...G.map(Z=>ue(e,Z,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))];F.length>0&&j.push(...ul(e,F)),W.push({type:"grid",cards:j})}else F.length>0&&W.push({type:"grid",cards:[ne(M("lights.scenes",n),"mdi:palette-outline"),...ul(e,F)]});if(h.length+m.length+g.length+D.length+P.length>0){let j=h.length+g.length>=2?{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}:{useEntityNameOnly:!0,inlineControl:!0},Z=[ne(M("rooms.climate_and_comfort",n),"mdi:thermostat"),...h.map(de=>ue(e,de,j)),...m.map(de=>Li(e,de,{useEntityNameOnly:!0})),...g.map(de=>ue(e,de,j)),...D.map(de=>{let ve=de.startsWith("select.");return ue(e,de,{useEntityNameOnly:!0,compact:!ve,featuresPosition:ve?"bottom":void 0,gridOptions:{columns:6}})}),...P.map(de=>ue(e,de,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];W.push({type:"grid",cards:Z})}if(f.length+L.length>0){let U=[ne(M("rooms.media",n),"mdi:speaker"),...f.map(j=>mi(e,j,{useEntityNameOnly:!0,gridOptions:{columns:12}})),...L.map(j=>ue(e,j,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];W.push({type:"grid",cards:U})}if(_.length>0||R.length>0||b.length>0||v.length>0){let U=_.length>0?M("rooms.cameras_and_sensors",n):M("rooms.environment",n),j=[ne(U,_.length>0?"mdi:cctv":"mdi:chart-line"),..._.map(Z=>Ji(Z)),...R.map(Z=>ue(e,Z,{useEntityNameOnly:!0,compact:!0,color:"orange",gridOptions:{columns:6}})),...b.map(Z=>Er(e,Z,{useEntityNameOnly:!0})),...v.map(Z=>ue(e,Z,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];W.push({type:"grid",cards:j})}if(H.length>0||C.length>0){let U=[ne(M("rooms.switches_and_controls",n),"mdi:toggle-switch-outline"),...H.map(j=>ue(e,j,{useEntityNameOnly:!0,inlineControl:!0})),...C.map(j=>ue(e,j,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];W.push({type:"grid",cards:U})}let V=Os(e,t,i),J=tt(i);i?.rooms?.show_device_shortcut!==!1&&V.length>0&&(J?W.push({type:"grid",cards:[ne(M("rooms.devices",n),"mdi:devices"),{type:"custom:mj-nav-tile-card",title:M("rooms.devices_in_area",n,{area:r.name}),subtitle:M("system.devices_count",n,{count:V.length}),icon:"mdi:devices",color:"primary",navigation_path:"#room-devices",grid_options:{columns:12}}]}):W.push({type:"grid",cards:[ne(M("rooms.devices",n),"mdi:devices"),{type:"custom:mj-devices-card",area_id:r.area_id,low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,...Hi(i),excluded_devices:i?.exclusions?.devices||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:12}}]})),W.length===0&&W.push({type:"grid",cards:[We(M("rooms.no_entities",n),r.icon||"mdi:home-outline")]});let ae=Zi([Ii(i,n,{hasEnergy:s,hasVehicles:l}),J&&i?.rooms?.show_device_shortcut!==!1&&V.length>0?rl(e,r,V,i,n):null],3);return ae&&W.push(ae),{title:r.name,path:`room_${t}`,icon:r.icon||"mdi:home-outline",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:W}}function fi(i,e,t,n=null){return{hasEnergy:rt(i,e,n),hasVehicles:t.length>0}}function eo(i,e,t,n,r,a={}){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=Ci(i,e,t),c=Number(a.columnSpan??3),d=[];for(let u of o){let p=[ne(u.floor.name,Xt(u.floor))];for(let h of u.areaGroups){p.push(gi(h.area,{headingStyle:"subtitle"}));for(let m of h.entities)p.push(r(m,!0))}d.push({type:"grid",column_span:c,cards:p})}if(s.length>0){let u=[ne(M("rooms.other_areas",n),"mdi:home-group")];for(let p of s){u.push(gi(p.area,{headingStyle:"subtitle"}));for(let h of p.entities)u.push(r(h,!0))}d.push({type:"grid",column_span:c,cards:u})}return l.length>0&&d.push({type:"grid",column_span:c,cards:[ne(a.title||M("rooms.other_areas",n),a.icon||"mdi:home-outline"),...l.map(u=>r(u,!1))]}),d}function pl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a={excludedVehicleEntitySet:r},o=Xi(e,i,r),s=pe(e,"scene",i,a),l=i?.lighting?.all_lights_entity,c=l&&e?.states?.[l]?l:o,d=[];if(o.length>0){let _=o.map(b=>Ye(b,"on"));d.push({type:"grid",column_span:3,visibility:[Bt(_)],cards:[ne(M("sections.active_lights",t),"mdi:lightbulb-on-outline",{badges:[{type:"button",text:M("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:c}}}]}),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:[{kind:"active_lights",entities:o,master_entity:l||"",navigation_path:tt(i)?"#active-lights":"lights"}],grid_options:{columns:"full"}}]})}if(s.length>0){let _=s.map(b=>{let v=_t(e,b),w=v&&e?.areas?.[v]?.name?e.areas[v].name:"",x={type:"custom:mj-scene-card",entity:b,grid_options:{columns:6}};return w&&(x.subtitle=w),x});d.push({type:"grid",column_span:3,cards:[ne(M("lights.scenes",t),"mdi:palette-outline"),..._]})}let{floorSections:u,unassignedAreaGroups:p,unassignedEntities:h}=Ci(e,o,i),m=_=>{let b=_.entities.length>1?[{type:"button",text:M("rooms.turn_off_area_lights",t),icon:"mdi:lightbulb-off-outline",visibility:[Bt(_.entities.map(v=>Ye(v,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:_.entities}}}]:void 0;return[gi(_.area,{headingStyle:"subtitle",badges:b}),..._.entities.map(v=>ue(e,v,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))]};for(let _ of u){let b=[ne(_.floor.name,Xt(_.floor)),..._.areaGroups.flatMap(m)];d.push({type:"grid",column_span:3,cards:b})}p.length>0&&d.push({type:"grid",column_span:3,cards:[ne(M("rooms.other_areas",t),"mdi:home-group"),...p.flatMap(m)]}),h.length>0&&d.push({type:"grid",column_span:3,cards:[ne(M("lights.unassigned",t),"mdi:lightbulb-group-outline"),...h.map(_=>ue(e,_,{featuresPosition:"bottom",gridOptions:{columns:6}}))]}),d.length===0&&d.push({type:"grid",column_span:3,cards:[We(M("lights.no_lights",t),"mdi:lightbulb-off-outline")]});let g=$r(e,i,t,o,{includeFullViewButton:!1}),f=Zi([Ii(i,t,fi(e,i,n,r)),g],3);return f&&d.push(f),{title:M("views.lights",t),path:"lights",icon:"mdi:lightbulb-group-outline",type:"sections",max_columns:3,dense_section_placement:!0,sections:d}}function ml(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a={excludedVehicleEntitySet:r},o=[...pe(e,"climate",i,a),...pe(e,"cover",i,a),...pe(e,"fan",i,a),...pe(e,"humidifier",i,a),...pe(e,"water_heater",i,a)],s=eo(e,o,i,t,(c,d)=>c.startsWith("cover.")?Li(e,c,{useEntityNameOnly:d,gridOptions:{columns:6}}):ue(e,c,{useEntityNameOnly:d,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}),{title:M("climate.thermostats",t),icon:"mdi:thermostat"});s.length===0&&s.push({type:"grid",cards:[We(M("climate.no_devices",t),"mdi:thermostat-off")]});let l=qe(i,t,fi(e,i,n,r),3);return l&&s.push(l),{title:M("views.climate",t),path:"climate",icon:"mdi:thermostat",type:"sections",max_columns:3,dense_section_placement:!0,sections:s}}function gl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=wr(e,i,r),o=e?.entities||{},s=a.filter(u=>o[u]?.platform==="music_assistant"),l=a.filter(u=>o[u]?.platform!=="music_assistant"),c=[];if(s.length>0){let u=e?.devices||{},p=null;for(let h of s){let m=o[h],g=m?.device_id?u[m.device_id]:null,f=m?.config_entry_id||g?.primary_config_entry||(Array.isArray(g?.config_entries)?g.config_entries[0]:null)||null;if(f){p=f;break}}c.push({type:"grid",column_span:3,cards:[{type:"custom:mj-music-card",language:t,default_tab:"library",entities:s,...p?{config_entry_id:p}:{},excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full",rows:"auto"}}]}),l.length>0&&c.push({type:"grid",column_span:3,cards:[ne(M("media.other_players",t),"mdi:television-speaker"),...l.map(h=>mi(e,h,{gridOptions:{columns:12}}))]})}else{if(a.length>0){let u=[],p=[];for(let h of a){let f=(e?.states?.[h]?.attributes?.device_class==="tv"?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(_=>Ye(h,_));u.push(...f),p.push(mi(e,h,{gridOptions:{columns:12},visibility:[Bt(f)]}))}c.push({type:"grid",column_span:3,visibility:[Bt(u)],cards:[ne(M("sections.playing_now",t),"mdi:speaker-play",{badges:[{type:"button",text:M("actions.pause_all",t),icon:"mdi:pause",tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:a}}}]}),...p]})}c.push(...eo(e,a,i,t,(u,p)=>mi(e,u,{useEntityNameOnly:p,gridOptions:{columns:12}}),{title:M("media.unassigned",t),icon:"mdi:speaker-multiple"}))}c.length===0&&c.push({type:"grid",cards:[We(M("media.no_players",t),"mdi:speaker-off")]});let d=qe(i,t,fi(e,i,n,r),3);return d&&c.push(d),{title:M("views.media",t),path:"media",icon:"mdi:speaker-multiple",type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}var Eh=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","vibration","problem"]);function Th(i,e){let t=i?.states?.[e],n=String(t?.attributes?.friendly_name||e).trim(),r=_t(i,e),a=r&&i?.areas?.[r]?.name?String(i.areas[r].name).trim():"",o=Le(i,e),s="";if(o?.device_id){let u=o.device_id,p=new Set;for(;u&&!p.has(u);){p.add(u);let h=i?.devices?.[u];if(!h)break;let m=String(h.name_by_user||h.name||"").trim();m&&(s=m),u=h.parent_device_id||h.via_device_id_parent||null}}let l=n;if(s&&!l.toLowerCase().includes(s.toLowerCase())&&l.toLowerCase()!==a.toLowerCase()&&(l=`${s} ${l}`),!a)return l;if(l.toLowerCase().startsWith(a.toLowerCase())){let u=l.slice(a.length).replace(/^[\s\-–—·:]+/,"").trim();if(u.length>=2)l=u.charAt(0).toUpperCase()+u.slice(1);else return a}let c=l.replace(/\s+sensor$/i,"").trim(),d=c.length>=2?c:l;return`${a} \xB7 ${d}`}function fl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a={excludedVehicleEntitySet:r},o=pe(e,"camera",i,a),s=pe(e,"lock",i,a),l=pe(e,"alarm_control_panel",i,a),c=js(e,i,r),d=kr(e,i,r),u=pe(e,"button",i,a),p=new Map,h=new Map,m=new Set,g=new Set(o.map(E=>Le(e,E)?.device_id).filter(Boolean));for(let E of d){let T=Le(e,E)?.device_id;T&&g.has(T)&&(m.add(E),p.has(T)||p.set(T,[]),p.get(T).push(E))}for(let E of u){let T=Le(e,E)?.device_id;T&&g.has(T)&&E.toLowerCase().includes("siren")&&h.set(T,E)}let f=pe(e,"valve",i,a),_=Array.from(new Set([...s,...f,...c,...d.filter(E=>{if(m.has(E))return!1;let T=e?.states?.[E]?.attributes?.device_class||"";return Eh.has(T)})])),b=d.filter(E=>!m.has(E)&&!_.includes(E)),v=Array.from(m),w=[],x=tt(i),S=[];_.length>0&&S.push({kind:"security_perimeter",entities:_,...x?{navigation_path:"#security-perimeter"}:{}});let A=Array.from(new Set([...b,...v]));if(A.length>0&&S.push({kind:"security_presence",entities:A,...x?{navigation_path:"#security-activity"}:{}}),S.length>0||l.length>0){let E=[ne(M("security.overview",t),"mdi:shield-home-outline"),...l.map(T=>({type:"alarm-panel",entity:T,grid_options:{columns:12}}))];S.length>0&&E.push({type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:S,grid_options:{columns:"full"}}),w.push({type:"grid",column_span:2,cards:E})}for(let E of o){let P=Le(e,E)?.device_id,L=_t(e,E),R=L?e?.areas?.[L]:null,C=R?.name||e?.states?.[E]?.attributes?.friendly_name||E,H=((P?p.get(P):null)||[]).slice(0,4).map(F=>({type:"entity",entity:F,show_state:!1,tap_action:{action:"more-info"}})),N=P?h.get(P):null;if(N){let F=e?.states?.[N]?.attributes?.friendly_name||M("security.siren",t);H.push({type:"button",icon:"mdi:bullhorn-outline",text:F,tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:N},confirmation:{text:M("confirm.siren",t,{name:F})}}})}w.push({type:"grid",column_span:o.length===1?2:1,cards:[ne(C,"mdi:cctv",{navigationPath:R?`room_${R.area_id}`:void 0,badges:H}),Ji(E)]})}_.length>0&&w.push({type:"grid",column_span:2,cards:[ne(M("security.doors_and_safety",t),"mdi:shield-lock-outline"),..._.map(E=>{let T=E.startsWith("lock.")||E.startsWith("valve.");return ue(e,E,{name:Th(e,E),compact:!T,inlineControl:T,gridOptions:T?{columns:12}:{columns:6}})})]}),b.length>0&&w.push(...eo(e,b,i,t,(E,T)=>ue(e,E,{useEntityNameOnly:T,compact:!0,gridOptions:{columns:6}}),{title:M("security.indoor_activity",t),icon:"mdi:motion-sensor",columnSpan:2})),w.length===0&&w.push({type:"grid",column_span:2,cards:[We(M("security.no_devices",t),"mdi:shield-check-outline")]});let k=[ol(e,i,t,_),sl(e,i,t,A)].filter(Boolean);k.length>0&&w.push({type:"grid",column_span:2,cards:k});let $=qe(i,t,fi(e,i,n,r),2);return $&&w.push($),{title:M("views.security",t),path:"security",icon:"mdi:shield-home-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:w}}function _l(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=pe(e,"calendar",i),o=pe(e,"todo",i),s=[];a.length>0&&s.push({type:"grid",column_span:o.length>0?1:2,cards:[ne(M("calendar.schedule",t),"mdi:calendar-month-outline"),{type:"calendar",initial_view:"listWeek",entities:a,grid_options:{columns:"full"}}]}),o.length>0&&s.push({type:"grid",column_span:a.length>0?1:2,cards:[ne(M("calendar.todo_lists",t),"mdi:checkbox-marked-outline"),...o.map(c=>({type:"todo-list",entity:c,hide_completed:!0}))]}),s.length===0&&s.push({type:"grid",column_span:2,cards:[We(M("calendar.no_calendars",t),"mdi:calendar-blank-outline")]});let l=qe(i,t,fi(e,i,n,r),2);return l&&s.push(l),{title:M("views.calendar",t),path:"calendar",icon:"mdi:calendar-month-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:s}}function bl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),o=[{type:"grid",column_span:3,cards:[{type:"custom:mj-sensors-card",show_filters:!0,excluded_entities:Array.from(new Set([...i?.exclusions?.entities||[],...Array.from(r)])),excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}],s=qe(i,t,fi(e,i,n,r),3);return s&&o.push(s),{title:M("views.sensors",t),path:"sensors",icon:"mdi:chart-box-outline",type:"sections",max_columns:3,sections:o}}function yl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=[{type:"grid",column_span:3,cards:[{type:"custom:mj-automations-card",show_filters:!0,excluded_entities:i?.exclusions?.entities||[],grid_options:{columns:"full"}}]}],o=qe(i,t,fi(e,i,n,r),3);return o&&a.push(o),{title:M("views.automations",t),path:"automations",icon:"mdi:robot-outline",type:"sections",max_columns:3,sections:a}}function vl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=[{type:"grid",column_span:2,cards:[{type:"custom:mj-weather-card",entity:"",home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],mode:"full",outdoor_entities:i?.weather?.outdoor_entities||[],outdoor_area_ids:i?.weather?.outdoor_area_ids||[],excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle",grid_options:{columns:"full"}}]}],o=qe(i,t,fi(e,i,n,r),2);return o&&a.push(o),{title:M("views.weather",t),path:"weather",icon:"mdi:weather-partly-cloudy",type:"sections",max_columns:2,sections:a}}function wl(i,e,t,n=null){return{hasEnergy:rt(i,e,n),hasVehicles:t.length>0}}function Pi(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function xl(i,e){let t=De(i,e),n=Oe(e,i),{vehicles:r}=n,a=vr(e,i),o=Sr(e,i,n),s=xt(i,n),l=[];l.push({type:"grid",column_span:1,cards:[{type:"custom:mj-system-health-card",mode:"attention",max_items_per_group:6,show_heading:!0,...s,grid_options:{columns:"full"}}]});let c=[ne(M("system.quick_access",t),"mdi:wrench-outline"),Pi(M("views.devices",t),M("system.devices_count",t,{count:a.length}),"mdi:devices","primary","system_devices"),Pi(M("views.batteries",t),o.lowBatteryEntities.length>0?M("system.low_batteries_count",t,{count:o.lowBatteryEntities.length}):M("system.all_good",t),o.lowBatteryEntities.length>0?"mdi:battery-alert":"mdi:battery-check-outline",o.lowBatteryEntities.length>0?"red":"green","system_batteries",6,{...o.lowBatteryEntities.length>0?{badgeColor:"red",badgeCount:o.lowBatteryEntities.length}:{},liveMetric:"low_batteries",liveConfig:s})];i?.system?.show_updates!==!1&&c.push(Pi(M("views.updates",t),o.pendingUpdateEntities.length>0?M("system.updates_count",t,{count:o.pendingUpdateEntities.length}):M("system.all_good",t),"mdi:update",o.pendingUpdateEntities.length>0?"blue":"green","system_updates",6,{...o.pendingUpdateEntities.length>0?{badgeColor:"blue",badgeCount:o.pendingUpdateEntities.length}:{},liveMetric:"pending_updates",liveConfig:s})),i?.system?.show_unavailable!==!1&&c.push(Pi(M("views.unavailable",t),o.unavailableEntities.length>0?M("system.unavailable_count",t,{count:o.unavailableEntities.length}):M("system.all_good",t),o.unavailableEntities.length>0?"mdi:cloud-off-outline":"mdi:check-circle-outline",o.unavailableEntities.length>0?"orange":"green","system_unavailable",6,{...o.unavailableEntities.length>0?{badgeColor:"orange",badgeCount:o.unavailableEntities.length}:{},liveMetric:"unavailable",liveConfig:s})),i?.system?.show_repairs!==!1&&c.push(Pi(M("views.repairs",t),M("system.ha_admin",t),"mdi:wrench-check-outline","neutral","/config/repairs"));let d=Object.keys(e?.states||{}).find(h=>h.startsWith("sensor.")&&h.includes("backup")&&h.includes("last_successful")),u=Object.keys(e?.states||{}).find(h=>h.startsWith("sensor.")&&h.includes("backup")&&h.includes("manager_state"));if(d||u){let h=d?e.states[d]?.state:null,m=u?e.states[u]?.state:null,g=d?!!(h&&h!=="unknown"&&h!=="unavailable"&&m!=="error"):!!(m&&m!=="unknown"&&m!=="unavailable"&&m!=="error"),f=g?M("system.backup_ok",t):M("system.backup_attention",t);if(g&&h){let _=new Date(h);if(!Number.isNaN(_.getTime())){let b=String(_.getHours()).padStart(2,"0"),v=String(_.getMinutes()).padStart(2,"0");f=`${M("system.backup_ok",t)} \xB7 ${b}:${v}`}}c.push(Pi(M("system.backup_title",t),f,g?"mdi:cloud-check-outline":"mdi:cloud-alert-outline",g?"green":"orange","/config/backup",6,{...g?{}:{showBadge:!0,badgeColor:"red"},liveMetric:"backup",liveConfig:s}))}c.push(Pi(M("system.open_settings",t),M("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard")),l.push({type:"grid",column_span:1,cards:c});let p=qe(i,t,wl(e,i,r,n.vehicleEntityIdSet),2);return p&&l.push(p),{title:M("views.system",t),path:"system",icon:"mdi:cog-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function kl(i,e,t){let n=De(i,e),r=Oe(e,i),{vehicles:a,vehicleEntityIdSet:o}=r,s=xt(i,r),l=wl(e,i,a,o),c=[];if(t==="devices"){c.push({type:"grid",column_span:3,cards:[{type:"custom:mj-devices-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,show_unassigned:!0,...Hi(i,r),excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]});let u=qe(i,n,l,3);return u&&c.push(u),{title:M("views.devices",n),path:"system_devices",icon:"mdi:devices",subview:!0,type:"sections",max_columns:3,sections:c}}if(t==="batteries"){c.push({type:"grid",column_span:3,cards:[{type:"custom:mj-batteries-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,excluded_entities:i?.exclusions?.entities||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]});let u=qe(i,n,l,3);return u&&c.push(u),{title:M("views.batteries",n),path:"system_batteries",icon:"mdi:battery",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}if(t==="updates"){c.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"updates",show_heading:!0,...s,grid_options:{columns:"full"}}]});let u=qe(i,n,l,2);return u&&c.push(u),{title:M("views.updates",n),path:"system_updates",icon:"mdi:update",subview:!0,type:"sections",max_columns:2,sections:c}}c.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"unavailable",show_heading:!0,...s,grid_options:{columns:"full"}}]});let d=qe(i,n,l,2);return d&&c.push(d),{title:M("views.unavailable",n),path:"system_unavailable",icon:"mdi:alert-circle-outline",subview:!0,type:"sections",max_columns:2,sections:c}}function Sl(i,e){if(!e||!i?.states?.[e])return!1;let t=i.states[e].state;return t!=="unknown"&&t!=="unavailable"&&t!==""}function El(i,e,t){let n=i?.entities?.[e],r=n?.name||n?.original_name;if(r&&String(r).trim())return String(r).trim();let a=i?.states?.[e]?.attributes?.friendly_name||e;if(t&&a.toLowerCase().startsWith(t.toLowerCase())){let o=a.slice(t.length).replace(/^[\s\-–:]+/,"").trim();if(o)return o.charAt(0).toUpperCase()+o.slice(1)}return a}function Tl(i){return(i.batterySectionEntities||[]).find(e=>{let t=e.toLowerCase();return t.includes("mileage")||t.includes("odometer")})}function Ah(i,e){let t=[];if(e.plug&&i?.states?.[e.plug]&&(e.plug.startsWith("binary_sensor.")?t.push(Ye(e.plug,"on")):(t.push(Ye(e.plug,"plugged")),t.push(Ye(e.plug,"connected")))),e.charging&&i?.states?.[e.charging]&&(e.charging.startsWith("binary_sensor.")?t.push(Ye(e.charging,"on")):(t.push(Ye(e.charging,"charging")),t.push(Ye(e.charging,"Charging")))),t.length!==0)return t.length===1?t:[Bt(t)]}function $h(i,e,t){return El(i,e,t).replace(/^Auto seat climate\s+/i,"Auto seat ").replace(/^Auto steering wheel heater$/i,"Auto wheel heat").replace(/^Steering wheel heater$/i,"Wheel heater").replace(/^Seat heater\s+/i,"Seat ").trim()}function Al(i,e,t={}){let{navigationPath:n="",showDetails:r=!1}=t,a=e.slots||{},o=a.chargeLimitMax||(a.chargingNumbers||[]).find(h=>/(limit|target)/i.test(h)&&!/min/i.test(h)),s=a.chargeLimitMin||null,l=(a.climateControls||[]).find(h=>h.startsWith("button.")&&i?.states?.[h]),c=(a.securityCovers||[]).find(h=>h.toLowerCase().includes("trunk")),d=(a.remoteButtons||[]).find(h=>h.toLowerCase().includes("wake")),u=Tl(a),p={type:"custom:mj-vehicle-card",name:e.name,icon:e.icon||"mdi:car-electric",show_details:r,grid_options:{columns:"full"}};return n&&(p.navigation_path=n),a.battery&&(p.battery_entity=a.battery),a.range&&(p.range_entity=a.range),o&&(p.charge_limit_entity=o),s&&(p.charge_limit_min_entity=s),a.charging&&(p.charging_entity=a.charging),a.plug&&(p.plug_entity=a.plug),a.chargePower&&(p.charge_power_entity=a.chargePower),a.chargeTimeRemaining&&(p.charge_time_entity=a.chargeTimeRemaining),a.location&&(p.location_entity=a.location),a.timeToArrival&&(p.time_to_arrival_entity=a.timeToArrival),a.distanceToArrival&&(p.distance_to_arrival_entity=a.distanceToArrival),a.primaryLock&&(p.lock_entity=a.primaryLock),a.climate&&(p.climate_entity=a.climate),a.hvacBinary&&(p.hvac_entity=a.hvacBinary),l&&(p.preheat_button_entity=l),a.insideTemperature&&(p.inside_temp_entity=a.insideTemperature),a.outsideTemperature&&(p.outside_temp_entity=a.outsideTemperature),u&&(p.mileage_entity=u),a.securityDoorsAndWindows?.length>0&&(p.doors_windows_entities=a.securityDoorsAndWindows),a.chargingSwitches?.[0]&&(p.charge_switch_entity=a.chargingSwitches[0]),a.chargingButtons?.[0]&&(p.charge_button_entity=a.chargingButtons[0]),c&&(p.trunk_entity=c),d&&(p.wake_button_entity=d),p}function $l(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=rt(e,i,r),o=n.length>0,s=[],l=[];for(let u of n){let p=u.slots;p.location&&e?.states?.[p.location]&&l.push(p.location),s.push({type:"grid",cards:[Al(e,u,{navigationPath:`vehicle_${u.slug}`,showDetails:!1})]})}let c=n.length===2?2:3;l.length>0&&s.push({type:"grid",column_span:c,cards:[ne(M("vehicles.fleet_map",t),"mdi:map-marker-radius"),{type:"map",entities:l,aspect_ratio:"16:9",default_zoom:12,hours_to_show:24,grid_options:{columns:"full"}}]}),s.length===0&&s.push({type:"grid",cards:[We(M("vehicles.no_vehicles",t),"mdi:car-off")]});let d=qe(i,t,{hasEnergy:a,hasVehicles:o},c);return d&&s.push(d),{title:M("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",type:"sections",max_columns:c,sections:s}}function Ml(i,e,t){let n=De(i,e),{vehicles:r,vehicleEntityIdSet:a}=Oe(e,i),o=rt(e,i,a),s=r.length>0,l=r.find(x=>x.slug===t)||r[0];if(!l)return{title:M("views.vehicles",n),path:`vehicle_${t}`,subview:!0,type:"sections",max_columns:3,sections:[{type:"grid",cards:[We(M("vehicles.no_vehicles",n),"mdi:car-off")]},qe(i,n,{hasEnergy:o,hasVehicles:s},3)].filter(Boolean)};let c=l.slots,d=[],u=!!(c.location&&e?.states?.[c.location]);d.push({type:"grid",column_span:u?1:2,cards:[Al(e,l,{showDetails:!0})]}),u&&d.push({type:"grid",column_span:1,cards:[{type:"map",entities:[c.location],aspect_ratio:"16:11",default_zoom:15,hours_to_show:24,grid_options:{columns:"full"}}]});let p=Ah(e,c),h=(c.chargingSensors||[]).filter(x=>Sl(e,x)),m=Tl(c),g=(c.batterySectionEntities||[]).filter(x=>x!==m&&Sl(e,x)),f=[ne(M("vehicles.charging_control",n),"mdi:ev-station"),...c.chargingNumbers.map(x=>ue(e,x,{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",numericStyle:"slider",gridOptions:{columns:12}})),...c.chargingCoversAndLocks.map(x=>ue(e,x,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...h.map(x=>ue(e,x,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6},visibility:p})),...g.map(x=>ue(e,x,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];f.length>1&&d.push({type:"grid",cards:f});let _=(c.climateControls||[]).filter(x=>!x.startsWith("button."));if(c.climate||_.length>0){let x=[ne(M("vehicles.climate_and_comfort",n),"mdi:air-conditioner")];c.climate&&x.push(ue(e,c.climate,{useEntityNameOnly:!0,inlineControl:!0}));for(let S of _){let A=S.startsWith("select."),k=$h(e,S,l.name);x.push(ue(e,S,{name:k,compact:!A,featuresPosition:A?"bottom":void 0,gridOptions:{columns:6}}))}d.push({type:"grid",cards:x})}let b=[...c.securityLocks.filter(x=>x!==c.primaryLock),...c.securityCovers],v=(c.securityDoorsAndWindows||[]).map(x=>ue(e,x,{useEntityNameOnly:!0,compact:!0,color:"red",gridOptions:{columns:6},visibility:[Ye(x,"on")]}));(b.length>0||v.length>0)&&d.push({type:"grid",cards:[ne(M("vehicles.security_and_access",n),"mdi:car-door"),...b.map(x=>ue(e,x,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...v]}),c.remoteButtons.length>0&&d.push({type:"grid",cards:[ne(M("vehicles.remote_controls",n),"mdi:remote"),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:c.remoteButtons.map(x=>({entity:x,name:El(e,x,l.name),color:"primary"})),grid_options:{columns:12}}]});let w=qe(i,n,{hasEnergy:o,hasVehicles:s},2);return w&&d.push(w),{title:l.name,path:`vehicle_${l.slug}`,icon:l.icon,subview:!0,type:"sections",max_columns:2,dense_section_placement:!0,sections:d}}function Mh(i,e){if(customElements.get(i))return;class t extends HTMLElement{static async generate(r,a){return e(r,a)}}customElements.define(i,t)}var Ch=[["ll-strategy-dashboard-mj-home",(i,e)=>Fs(et(i),e)],["ll-strategy-view-mj-home-home",(i,e)=>cl(et(i),e)],["ll-strategy-view-mj-home-room",(i,e)=>hl(et(i),e,i.area_id)],["ll-strategy-view-mj-home-energy",(i,e)=>Qs(et(i),e)],["ll-strategy-view-mj-home-vehicles",(i,e)=>$l(et(i),e)],["ll-strategy-view-mj-home-vehicle",(i,e)=>Ml(et(i),e,i.vehicle_slug)],["ll-strategy-view-mj-home-more",(i,e)=>dl(et(i),e)],["ll-strategy-view-mj-home-lights",(i,e)=>pl(et(i),e)],["ll-strategy-view-mj-home-climate",(i,e)=>ml(et(i),e)],["ll-strategy-view-mj-home-media",(i,e)=>gl(et(i),e)],["ll-strategy-view-mj-home-security",(i,e)=>fl(et(i),e)],["ll-strategy-view-mj-home-sensors",(i,e)=>bl(et(i),e)],["ll-strategy-view-mj-home-calendar",(i,e)=>_l(et(i),e)],["ll-strategy-view-mj-home-automations",(i,e)=>yl(et(i),e)],["ll-strategy-view-mj-home-weather",(i,e)=>vl(et(i),e)],["ll-strategy-view-mj-home-system",(i,e)=>xl(et(i),e)],["ll-strategy-view-mj-home-system-detail",(i,e)=>kl(et(i),e,i.detail_mode)]];for(let[i,e]of Ch)Mh(i,e);uo();Fo();Ls();window.customStrategies=window.customStrategies||[];window.customStrategies.some(i=>i.type==="mj-home"&&i.strategyType==="dashboard")||window.customStrategies.push({type:"mj-home",strategyType:"dashboard",name:"MJ Home dashboard",description:"Unified, minimalist, registry-driven dashboard with native Tile-style cards and HA popups."});
