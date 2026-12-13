var Mn={en:{"card.name":"MJ Area card","card.description":"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, climate, and 1-tap light control.","status.lights_on":"{count} on","status.light_on":"1 on","status.lights_off":"All off","status.motion":"Motion","status.open":"Open","status.alert":"Alert","status.playing":"Playing","status.heating":"Heating","status.fan":"Fan active","action.toggle_lights":"Toggle lights","editor.area_id":"Area","editor.navigation_path":"Navigation path","editor.show_light_toggle":"Show light toggle button","editor.show_alerts":"Show active status tags","editor.show_color_glow":"Dynamic light color background","editor.show_brightness_bar":"Show subtle brightness bar","editor.enable_brightness_slide":"Horizontal slide to adjust brightness","editor.enable_hold_action":"Hold to turn off room lights & media"},da:{"card.name":"MJ Omr\xE5dekort","card.description":"Dynamisk omr\xE5dekort i native Tile-stil med lysfarve-/scene-gradient, lysstyrkeskalering, klima og 1-tryk lysstyring.","status.lights_on":"{count} t\xE6ndt","status.light_on":"1 t\xE6ndt","status.lights_off":"Slukket","status.motion":"Bev\xE6gelse","status.open":"\xC5ben","status.alert":"Alarm","status.playing":"Afspiller","status.heating":"Opvarmer","status.fan":"Bl\xE6ser aktiv","action.toggle_lights":"Skift lys","editor.area_id":"Omr\xE5de","editor.navigation_path":"Navigationssti","editor.show_light_toggle":"Vis lysknap","editor.show_alerts":"Vis aktive statusm\xE6rker","editor.show_color_glow":"Dynamisk baggrundsfarve fra lys","editor.show_brightness_bar":"Vis diskret lysstyrkelinje","editor.enable_brightness_slide":"Tr\xE6k vandret for at justere lysstyrke","editor.enable_hold_action":"Hold inde for at slukke lys & medier i rummet"}},la=[255,193,7],na=[{key:"alert",deviceClasses:["moisture","smoke","gas","carbon_monoxide","tamper","problem"],labelKey:"status.alert",icon:"mdi:alert-circle",tone:"danger",pulse:!0},{key:"open",deviceClasses:["door","window","garage_door","opening"],labelKey:"status.open",icon:"mdi:door-open",tone:"orange",pulse:!1},{key:"motion",deviceClasses:["motion","occupancy","presence"],labelKey:"status.motion",icon:"mdi:motion-sensor",tone:"warning",pulse:!1}];function Ms(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function xt(i,e="en",t={}){let r=(Mn[e]||Mn.en)[i]??Mn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Ot(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ni(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Di(i){return Math.max(0,Math.min(255,Math.round(i)))}function ra(i){let e=Math.max(1500,Math.min(8e3,Number(i)||2700))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[Di(t),Di(n),Di(r)]}function As(i){let e=i?.attributes||{};return Array.isArray(e.rgb_color)&&e.rgb_color.length===3?{rgb:e.rgb_color.map(t=>Di(t)),hasExplicitColor:!0}:e.color_temp_kelvin?{rgb:ra(e.color_temp_kelvin),hasExplicitColor:!0}:e.color_temp?{rgb:ra(Math.round(1e6/Number(e.color_temp))),hasExplicitColor:!0}:{rgb:la,hasExplicitColor:!1}}function Cs(i,e){let t=i[0]-e[0],n=i[1]-e[1],r=i[2]-e[2];return Math.sqrt(t*t+n*n+r*r)}function aa(i){let e=Math.max(i[0],i[1],i[2]),t=Math.min(i[0],i[1],i[2]);return e===0?0:(e-t)/e}function Ls(i){if(!i.length)return[];let e=i.filter(a=>a.hasExplicitColor),n=[...e.length>0?e:i].sort((a,o)=>{let s=aa(a.rgb)*.7+a.brightnessRatio*.3;return aa(o.rgb)*.7+o.brightnessRatio*.3-s}),r=[];for(let a of n)if(!r.some(s=>Cs(s,a.rgb)<52)&&(r.push(a.rgb),r.length===3))break;return r}function Is(i){let e=i?.attributes||{};if(e.brightness!==void 0&&e.brightness!==null)return!0;let t=Array.isArray(e.supported_color_modes)?e.supported_color_modes:[];return t.length===0?!1:t.some(n=>n&&n!=="onoff"&&n!=="unknown")}function Ve(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function oa(i,e=""){if(!i||i.state==="unavailable"||i.state==="unknown")return null;let t=Number(i.state);if(Number.isNaN(t))return null;let n=i.attributes?.unit_of_measurement||e,r=n==="%"?Math.round(t):Number(t.toFixed(1));return n==="%"?`${r}%`:`${r} ${n}`.trim()}function sa(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var An=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._isDraggingBrightness=!1,this._dragThrottleTimerId=null,this._dragPostSettleTimerId=null,this._suppressNextClick=!1}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),this._dragPostSettleTimerId!==null&&(window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=null),this._isDraggingBrightness=!1}static getConfigForm(){return{schema:[{name:"area_id",required:!0,selector:{area:{}}},{name:"navigation_path",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"show_light_toggle",selector:{boolean:{}}},{name:"show_alerts",selector:{boolean:{}}},{name:"show_color_glow",selector:{boolean:{}}},{name:"show_brightness_bar",selector:{boolean:{}}},{name:"enable_brightness_slide",selector:{boolean:{}}},{name:"enable_hold_action",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return xt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e){let t=Object.keys(e?.areas||{})[0]||"";return{area_id:t,navigation_path:t?`room_${t}`:"",show_light_toggle:!0,show_alerts:!0,show_color_glow:!0,show_brightness_bar:!0}}setConfig(e){if(!e?.area_id&&!e?.area)throw new Error("area_id is required");let t=e.area_id||e.area;this._config={area_id:t,navigation_path:e.navigation_path||`room_${t}`,show_light_toggle:e.show_light_toggle!==!1,show_alerts:e.show_alerts!==!1,show_color_glow:e.show_color_glow!==!1,show_brightness_bar:e.show_brightness_bar!==!1,enable_brightness_slide:e.enable_brightness_slide!==!1,enable_hold_action:e.enable_hold_action!==!1,excluded_entities:e.excluded_entities||[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.area_id||this._isDraggingBrightness)return;let t=this._computeSnapshot().signature;t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:6,min_rows:2}}_computeSnapshot(){let e=this._hass,t=this._config.area_id,n=Ms(this._config,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},a=new Set(this._config.excluded_entities||[]),o=[],s=[],l=[],d=[],c=[],h=[],u=0,p=0,m=!1,g=!1,f=!1,b=!1,y=new Set,_=e?.devices||{},w=U=>{let K=null,ue=!1,B=U||null,C=0,X=new Set;for(;B&&!X.has(B)&&C<6;){X.add(B);let te=_[B];if(!te)break;te.disabled_by!=null&&(ue=!0),!K&&te.area_id&&(K=te.area_id),B=te.parent_device_id||null,C+=1}return{area:K,disabled:ue}};if(e?.entities&&e?.states)for(let[U,K]of Object.entries(e.entities)){if(a.has(U)||K?.hidden===!0||K?.hidden_by!=null||K?.disabled_by!=null)continue;let ue=K?.device_id?w(K.device_id):{area:null,disabled:!1};if(ue.disabled||(K?.area_id||ue.area||null)!==t||K?.entity_category==="diagnostic"||K?.entity_category==="config")continue;let C=e.states[U];if(!C)continue;let X=U.split(".")[0];if(X==="light"){if(o.push(U),C.state==="on"){let te=C.attributes?.brightness,le=te!=null?Math.max(.01,Math.min(1,Number(te)/255)):1;u+=le,Is(C)&&(s.push(U),p+=le);let ke=As(C);h.push({rgb:ke.rgb,hasExplicitColor:ke.hasExplicitColor,brightnessRatio:le})}}else if(X==="climate"&&C.attributes?.hvac_action==="heating")f=!0;else if(X==="fan"&&C.state==="on")b=!0;else if(X==="media_player"){let te=C.attributes?.device_class==="tv";te&&c.push(String(C.state||"")),(C.state==="playing"||te&&C.state==="on")&&d.push({entityId:U,isTv:te,title:String(C.attributes?.media_title||C.attributes?.app_name||"").trim(),source:String(C.attributes?.source||"").trim()})}else if(X==="binary_sensor"&&C.state==="on"&&this._config.show_alerts){let te=C.attributes?.device_class;for(let le of na)le.deviceClasses.includes(te)&&y.add(le.key)}}let v=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,S=new Set(["on","playing","paused","buffering","idle"]),x=c.length>0&&!c.some(U=>S.has(U));for(let U of d)!U.isTv&&x&&(U.title&&v.test(U.title)||U.source&&v.test(U.source))||(m=!0,U.isTv&&(g=!0),l.push(U.entityId));let L=h.length,T=L>0?u/L:0,k=Math.round(T*100),M=s.length>0?Math.max(1,Math.min(100,Math.round(p/s.length*100))):k,P=Ls(h),E=r.temperature_entity_id?oa(e?.states?.[r.temperature_entity_id],"\xB0C"):null,I=r.humidity_entity_id?oa(e?.states?.[r.humidity_entity_id],"%"):null,O=[];if(E&&O.push(E),I&&O.push(I),O.length===0)if(L>0){let U=L===1?xt("status.light_on",n):xt("status.lights_on",n,{count:L});O.push(k<100?`${U} \xB7 ${k}%`:U)}else m?O.push(xt("status.playing",n)):o.length>0&&O.push(xt("status.lights_off",n));let R=[];if(this._config.show_alerts){for(let U of na)y.has(U.key)&&R.push({key:U.key,icon:U.icon,label:xt(U.labelKey,n),tone:U.tone,pulse:U.pulse});m&&R.push({key:"playing",icon:g?"mdi:television-play":"mdi:music-note",label:xt("status.playing",n),tone:"success",pulse:!1}),f&&R.push({key:"heating",icon:"mdi:fire",label:xt("status.heating",n),tone:"danger",pulse:!1}),b&&R.push({key:"fan",icon:"mdi:fan",label:xt("status.fan",n),tone:"teal",pulse:!1})}let q=R.slice(0,4),H=q.map(U=>`${U.key}:${U.icon}`).join(","),J=P.map(U=>U.join(",")).join(";"),Q=`${n}|${r.name}|${r.icon}|${O.join("\xB7")}|${o.length}|${L}|${s.length}|${k}|${M}|${J}|${f?1:0}|${H}`;return{language:n,areaEntry:r,lightEntityIds:o,activeDimmableLightIds:s,activeMediaEntityIds:l,activeLightsCount:L,isAnyLightOn:L>0,averageBrightnessRatio:T,averageBrightnessPercent:k,dimmableAverageBrightnessPercent:M,sceneColors:P,isHeating:f,tempText:E,humidityText:I,metricText:O.join(" \xB7 "),statusBadges:q,signature:Q}}_buildLightingStyles(e){if(!e.isAnyLightOn||!this._config.show_color_glow)return{cardBackground:"",cardBorder:"",iconBackground:"",iconForeground:"",barGradient:"",slideFill:"",slideEdge:""};let t=e.sceneColors.length>0?e.sceneColors:[la],n=t[0],r=Math.max(.15,Math.min(1,e.averageBrightnessRatio)),a=.06+r*.14,o=.03+r*.07,s=.16+r*.24,l=.14+r*.16,d,c;t.length===1?(d=`linear-gradient(135deg, ${Ve(n,a)} 0%, ${Ve(n,o)} 100%), var(--ha-card-background, var(--card-background-color))`,c=`linear-gradient(90deg, ${Ve(n,.55)}, ${Ve(n,.92)})`):t.length===2?(d=`linear-gradient(125deg, ${Ve(t[0],a)} 0%, ${Ve(t[1],a)} 100%), var(--ha-card-background, var(--card-background-color))`,c=`linear-gradient(90deg, ${Ve(t[0],.85)}, ${Ve(t[1],.85)})`):(d=`linear-gradient(120deg, ${Ve(t[0],a)} 0%, ${Ve(t[1],a*.9)} 50%, ${Ve(t[2],a)} 100%), var(--ha-card-background, var(--card-background-color))`,c=`linear-gradient(90deg, ${Ve(t[0],.85)} 0%, ${Ve(t[1],.85)} 50%, ${Ve(t[2],.85)} 100%)`);let h=Ve(n,s),u=Ve(n,l),p=`rgb(${n[0]}, ${n[1]}, ${n[2]})`,m=`linear-gradient(90deg, ${Ve(n,.18)} 0%, ${Ve(n,.34)} 100%)`,g=Ve(n,.82);return{cardBackground:d,cardBorder:h,iconBackground:u,iconForeground:p,barGradient:c,slideFill:m,slideEdge:g}}_turnOffRoomLightsAndMedia(e){this._hass&&(ni("medium"),e.isAnyLightOn&&e.lightEntityIds.length>0&&this._hass.callService("light","turn_off",{entity_id:e.lightEntityIds}),e.activeMediaEntityIds.length>0&&this._hass.callService("media_player","media_pause",{entity_id:e.activeMediaEntityIds}))}_toggleAreaLights(e,t){if(e.stopPropagation(),!this._hass||t.lightEntityIds.length===0)return;ni("light");let n=t.isAnyLightOn?"turn_off":"turn_on";this._hass.callService("light",n,{entity_id:t.lightEntityIds})}_render(){if(!this.shadowRoot||!this._config?.area_id)return;let e=this._computeSnapshot(),{areaEntry:t,isAnyLightOn:n,activeLightsCount:r,lightEntityIds:a,activeDimmableLightIds:o,averageBrightnessPercent:s,dimmableAverageBrightnessPercent:l,isHeating:d,metricText:c,statusBadges:h,language:u}=e,p=this._buildLightingStyles(e),m=this._config.show_light_toggle&&a.length>0,g=this._config.enable_brightness_slide!==!1&&o.length>0,f=n&&this._config.show_brightness_bar&&s>0,b=r>1?`<span class="light-count-dot">${r}</span>`:"",y=m?`
        <button
          type="button"
          class="action-circle ${n?"on":""}"
          aria-label="${Ot(xt("action.toggle_lights",u))}"
          aria-pressed="${n?"true":"false"}"
        >
          <ha-icon icon="${n?"mdi:lightbulb":"mdi:lightbulb-outline"}"></ha-icon>
          ${b}
        </button>
      `:"",_=h.length>0?`
          <div class="status-cluster">
            ${h.map(k=>`
                  <span
                    class="status-dot tone-${k.tone} ${k.pulse?"is-pulse":""}"
                    title="${Ot(k.label)}"
                    aria-label="${Ot(k.label)}"
                  >
                    <ha-icon icon="${Ot(k.icon)}"></ha-icon>
                  </span>
                `).join("")}
          </div>
        `:"",w=n&&p.cardBackground?`background: ${p.cardBackground}; border-color: ${p.cardBorder};`:"",v=n&&p.iconBackground?`background: ${p.iconBackground}; color: ${p.iconForeground};`:"",S=g?`
        <div
          class="slide-fill"
          id="brightness-slide-fill"
          aria-hidden="true"
          style="width: ${l}%; background: ${p.slideFill||"rgba(255, 193, 7, 0.24)"}; box-shadow: inset -2px 0 0 ${p.slideEdge||"rgba(255, 193, 7, 0.85)"};"
        ></div>
        <div
          class="slide-pill"
          id="brightness-slide-pill"
          aria-hidden="true"
          style="${v}"
        >${l}%</div>
      `:"",x=f?`
        <div class="brightness-track" aria-hidden="true">
          <div class="brightness-fill" id="brightness-bar-fill" style="width: ${s}%; background: ${p.barGradient||"var(--state-light-active-color, #ffc107)"};"></div>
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
        style="${w}"
        tabindex="0"
        role="button"
        aria-label="${Ot(t.name)}"
      >
        ${S}
        <div class="top-row">
          <div class="room-icon" style="${v}">
            <ha-icon icon="${Ot(t.icon||"mdi:home-outline")}"></ha-icon>
          </div>
          <div class="top-right">
            ${_}
            ${y}
          </div>
        </div>
        <div class="bottom-block">
          <div class="room-name">${Ot(t.name)}</div>
          <div class="meta-line">
            ${c?`<span class="metrics ${d?"heating":""}">${Ot(c)}</span>`:""}
          </div>
        </div>
        ${x}
      </ha-card>
    `;let L=this.shadowRoot.querySelector("ha-card");if(L){let k=!1,M=0,P=0,E=null,I="idle",O=l,R=l,q=null,H=this.shadowRoot.getElementById("brightness-slide-fill"),J=this.shadowRoot.getElementById("brightness-slide-pill"),Q=this.shadowRoot.getElementById("brightness-bar-fill"),U=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)},K=C=>{if(!this._hass||o.length===0)return;let X=Math.max(1,Math.min(100,Math.round(C)));X!==q&&(q=X,this._hass.callService("light","turn_on",{entity_id:o,brightness_pct:X}))},ue=C=>{let X=Math.max(1,Math.min(100,Math.round(C)));R=X,H&&(H.style.width=`${X}%`),Q&&(Q.style.width=`${X}%`),J&&(J.textContent=`${X}%`)},B=(C,X)=>{if(U(),E!==null&&C.pointerId!==E)return;let te=I;I="idle",E=null,te==="sliding"&&(L.classList.remove("is-sliding"),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),X||(K(R),ni("light")),this._dragPostSettleTimerId!==null&&window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=window.setTimeout(()=>{if(this._dragPostSettleTimerId=null,this._isDraggingBrightness=!1,this.isConnected&&this._hass){let le=this._computeSnapshot().signature;le!==this._lastRenderSignature&&(this._lastRenderSignature=le,this._render())}},320),window.setTimeout(()=>{this._suppressNextClick=!1},60))};L.addEventListener("pointerdown",C=>{C.button>0||C.target?.closest?.(".action-circle")||(k=!1,this._suppressNextClick=!1,M=C.clientX,P=C.clientY,E=C.pointerId,O=l,R=O,q=null,I=g?"pending":"idle",U(),this._config.enable_hold_action!==!1&&(this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,I!=="sliding"&&(I="cancelled",k=!0,this._turnOffRoomLightsAndMedia(e))},520)))}),L.addEventListener("pointermove",C=>{if(E===null||C.pointerId!==E)return;let X=C.clientX-M,te=C.clientY-P;if((Math.abs(X)>10||Math.abs(te)>10)&&U(),I==="pending"){if(Math.abs(te)>=10&&Math.abs(te)>=Math.abs(X)){I="cancelled";return}if(Math.abs(X)>=10&&Math.abs(X)>Math.abs(te)*1.2){I="sliding",this._isDraggingBrightness=!0,this._suppressNextClick=!0,L.classList.add("is-sliding"),ni("selection");try{L.setPointerCapture(C.pointerId)}catch{}}else return}if(I==="sliding"){C.stopPropagation();let le=Math.max(120,L.getBoundingClientRect().width),ke=X-Math.sign(X)*10,ve=Math.round(ke/(le*.85)*100),z=Math.max(1,Math.min(100,O+ve));ue(z),this._dragThrottleTimerId===null&&(this._dragThrottleTimerId=window.setTimeout(()=>{this._dragThrottleTimerId=null,this._isDraggingBrightness&&K(R)},140))}}),L.addEventListener("pointerup",C=>B(C,!1)),L.addEventListener("pointercancel",C=>B(C,!0)),L.addEventListener("contextmenu",C=>{(k||I==="sliding")&&C.preventDefault()}),L.addEventListener("click",()=>{if(k||this._suppressNextClick){k=!1,this._suppressNextClick=!1;return}ni("selection"),sa(this._config.navigation_path)}),L.addEventListener("keydown",C=>{(C.key==="Enter"||C.key===" ")&&(C.preventDefault(),ni("selection"),sa(this._config.navigation_path))})}let T=this.shadowRoot.querySelector(".action-circle");T?.addEventListener("click",k=>this._toggleAreaLights(k,e)),T&&n&&v&&T.setAttribute("style",v)}};customElements.get("mj-area-card")||customElements.define("mj-area-card",An);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-area-card")||window.customCards.push({type:"mj-area-card",name:"MJ Area card",description:"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, heating indicator, and 1-tap light control.",preview:!0});var Cn={en:{"card.name":"MJ Automations card","card.description":"Filterable automations directory with area grouping, active running count, and last-run times.","filter.recent":"Recent","filter.by_area":"By area","filter.running":"Running","filter.disabled":"Off","group.house_and_system":"House & system","group.other_areas":"Other areas","status.running":"Running","status.running_multi":"{count} running","time.just_now":"Just now","time.minutes_ago":"{count}m ago","time.hours_ago":"{count}h ago","time.days_ago":"{count}d ago","time.never":"Never triggered","state.off":"Off","toast.turned_on":"Enabled: {name}","toast.turned_off":"Disabled: {name}","empty.none":"No automations match this filter","empty.none_running":"No automations are currently running","search.placeholder":"Search automations...","search.toggle":"Search automations","search.clear":"Clear search","editor.show_filters":"Show filters"},da:{"card.name":"MJ Automatiseringskort","card.description":"Filtrerbar automatiseringsoversigt med rumopdeling, aktivt k\xF8rende t\xE6ller og seneste k\xF8rsel.","filter.recent":"Seneste","filter.by_area":"Efter rum","filter.running":"K\xF8rer","filter.disabled":"Sl\xE5et fra","group.house_and_system":"Hus & system","group.other_areas":"\xD8vrige omr\xE5der","status.running":"K\xF8rer","status.running_multi":"{count} k\xF8rer","time.just_now":"Lige nu","time.minutes_ago":"{count} min. siden","time.hours_ago":"{count} t. siden","time.days_ago":"{count} d. siden","time.never":"Aldrig k\xF8rt","state.off":"Sl\xE5et fra","toast.turned_on":"Sl\xE5et til: {name}","toast.turned_off":"Sl\xE5et fra: {name}","empty.none":"Ingen automatiseringer matcher dette filter","empty.none_running":"Ingen automatiseringer k\xF8rer aktivt lige nu","search.placeholder":"S\xF8g i automatiseringer...","search.toggle":"S\xF8g i automatiseringer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis filtre"}},ca="mj_automations_filter_v3";function Ns(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Ln(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Pe(i,e="en",t={}){let r=(Cn[e]||Cn.en)[i]??Cn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Ue(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ps(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Rs(i,e){if(!i)return Pe("time.never",e);let t=new Date(i),n=t.getTime();if(Number.isNaN(n))return Pe("time.never",e);let r=String(t.getHours()).padStart(2,"0"),a=String(t.getMinutes()).padStart(2,"0"),o=`${r}:${a}`,s=Math.max(0,Math.floor((Date.now()-n)/1e3));if(s<60)return`${o} \xB7 ${Pe("time.just_now",e)}`;let l=Math.floor(s/60);if(l<60)return`${o} \xB7 ${Pe("time.minutes_ago",e,{count:l})}`;let d=Math.floor(l/60);if(d<24)return`${o} \xB7 ${Pe("time.hours_ago",e,{count:d})}`;let c=String(t.getDate()).padStart(2,"0"),h=String(t.getMonth()+1).padStart(2,"0"),u=Math.floor(d/24);return`${c}.${h} ${o} \xB7 ${Pe("time.days_ago",e,{count:u})}`}var In=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter=this._readStorage(ca,"by_area"),this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._clockTimer=null}connectedCallback(){this._clockTimer===null&&(this._clockTimer=window.setInterval(()=>{this._hass&&this.isConnected&&this._renderResultsOnly()},3e4))}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clockTimer!==null&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Pe(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0}}setConfig(e){this._config={show_filters:!0,excluded_entities:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectAutomations(){let e=this._hass;if(!e?.states)return[];let t=new Set(this._config.excluded_entities||[]),n=new Map;Object.values(e.areas||{}).forEach((o,s)=>{o?.area_id&&n.set(o.area_id,s)});let r=new Map;Object.values(e.floors||{}).forEach((o,s)=>{o?.floor_id&&r.set(o.floor_id,s)});let a=[];for(let[o,s]of Object.entries(e.states)){if(!o.startsWith("automation.")||t.has(o))continue;let l=e.entities?.[o];if(l&&(l.hidden===!0||l.hidden_by!=null||l.disabled_by!=null))continue;let d=l?.area_id||null,c=d?e.areas?.[d]:null,h=c?.name||"",u=c?.floor_id&&r.has(c.floor_id)?r.get(c.floor_id):999,p=d&&n.has(d)?n.get(d):999,m=s.attributes?.friendly_name||o,g=m;if(h&&m.toLowerCase().startsWith(h.toLowerCase())){let w=m.slice(h.length).replace(/^[\s\-–:]+/,"").trim();w&&(g=w.charAt(0).toUpperCase()+w.slice(1))}let f=s.state==="on",b=Math.max(0,Number(s.attributes?.current||0)),y=s.attributes?.last_triggered||null,_=y&&new Date(y).getTime()||0;a.push({entityId:o,name:m,shortName:g,areaId:d,areaName:h,floorRank:u,areaRank:p,icon:s.attributes?.icon||"mdi:robot-outline",isOn:f,runningCount:b,lastTriggeredRaw:y,lastTriggeredMs:_})}return a}_computeSignature(){let e=Ln(this._config,this._hass),n=this._collectAutomations().map(r=>`${r.entityId}:${r.isOn?1:0}:${r.runningCount}:${r.lastTriggeredMs}`).sort().join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=n?e.filter(l=>l.name.toLowerCase().includes(n)||l.areaName.toLowerCase().includes(n)):e,a=r.filter(l=>l.runningCount>0),o=(l,d)=>{let c=d?l.shortName:l.name,h=Rs(l.lastTriggeredRaw,t),u=[];!d&&l.areaName&&u.push(l.areaName),l.isOn||u.push(Pe("state.off",t)),u.push(h);let p=l.runningCount>0?`<span class="running-badge">${Ue(l.runningCount>1?Pe("status.running_multi",t,{count:l.runningCount}):Pe("status.running",t))}</span>`:"";return`
        <div class="auto-row ${l.isOn?"is-on":"is-off"} ${l.runningCount>0?"is-running":""}" data-entity-id="${Ue(l.entityId)}">
          <span class="auto-icon">
            <ha-icon icon="${Ue(l.runningCount>0?"mdi:play-circle-outline":l.icon)}"></ha-icon>
          </span>
          <div class="auto-info">
            <div class="auto-title-line">
              <span class="auto-name">${Ue(c)}</span>
              ${p}
            </div>
            <span class="auto-meta">${Ue(u.join(" \xB7 "))}</span>
          </div>
          <button
            type="button"
            class="toggle-pill ${l.isOn?"on":"off"}"
            data-toggle-id="${Ue(l.entityId)}"
            aria-pressed="${l.isOn?"true":"false"}"
            aria-label="${Ue(l.name)}"
          >
            <span class="toggle-knob"></span>
          </button>
        </div>
      `};if(this._activeFilter==="by_area"){if(r.length===0)return`<div class="empty-state">${Ue(Pe("empty.none",t))}</div>`;let l=[...r].sort((h,u)=>h.floorRank-u.floorRank||h.areaRank-u.areaRank||u.runningCount-h.runningCount||h.shortName.localeCompare(u.shortName)),d=new Map,c=!1;for(let h of l){let u=h.areaId?this._hass?.areas?.[h.areaId]:null,p=u?.floor_id?this._hass?.floors?.[u.floor_id]:null;p&&(c=!0);let m=p?.floor_id||(h.areaId?"__other_floor__":"__house_floor__");d.has(m)||d.set(m,{floorId:p?.floor_id||null,isHouseBucket:!h.areaId,floorTitle:p?p.name:h.areaId?Pe("group.other_areas",t):Pe("group.house_and_system",t),floorIcon:p?Ns(p):h.areaId?"mdi:home-group":"mdi:robot-outline",areas:new Map});let g=d.get(m),f=h.areaId||"__house__";if(!g.areas.has(f)){let b=u?.icon||"mdi:home-outline";g.areas.set(f,{title:h.areaName||Pe("group.house_and_system",t),icon:h.areaId?b:"mdi:home-group",isHouse:!h.areaId,items:[]})}g.areas.get(f).items.push(h)}return Array.from(d.values()).map(h=>{let u=c?`<div class="floor-heading"><ha-icon icon="${Ue(h.floorIcon)}"></ha-icon><span>${Ue(h.floorTitle)}</span></div>`:"",p=Array.from(h.areas.values()).map(m=>`
                <div class="area-group">
                  ${!(c&&h.isHouseBucket&&m.isHouse)?`<div class="group-heading"><ha-icon icon="${Ue(m.icon)}"></ha-icon><span>${Ue(m.title)}</span></div>`:""}
                  <div class="auto-grid">
                    ${m.items.map(f=>o(f,!0)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${u}${p}</div>`}).join("")}let s=r;if(this._activeFilter==="running"?s=a.sort((l,d)=>d.runningCount-l.runningCount||d.lastTriggeredMs-l.lastTriggeredMs):this._activeFilter==="disabled"?s=r.filter(l=>!l.isOn).sort((l,d)=>l.name.localeCompare(d.name)):s=[...r].sort((l,d)=>d.runningCount-l.runningCount||d.lastTriggeredMs-l.lastTriggeredMs||l.name.localeCompare(d.name)),s.length===0){let l=this._activeFilter==="running"?"empty.none_running":"empty.none";return`<div class="empty-state">${Ue(Pe(l,t))}</div>`}return`<div class="auto-grid">${s.map(l=>o(l,!1)).join("")}</div>`}_bindResultEvents(e){this.shadowRoot&&(this.shadowRoot.querySelectorAll(".toggle-pill").forEach(t=>{t.addEventListener("click",n=>{if(n.stopPropagation(),!this._hass)return;let r=t.getAttribute("data-toggle-id"),a=this._hass.states?.[r];if(!r||!a)return;let o=a.state==="on",s=a.attributes?.friendly_name||r;Ps("light"),this._hass.callService("automation",o?"turn_off":"turn_on",{entity_id:r}),this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Pe(o?"toast.turned_off":"toast.turned_on",e,{name:s}),duration:3e3},bubbles:!0,composed:!0}))})}),this.shadowRoot.querySelectorAll(".auto-row").forEach(t=>{t.addEventListener("click",()=>{let n=t.getAttribute("data-entity-id");n&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:n},bubbles:!0,composed:!0}))})}))}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=Ln(this._config,this._hass),n=this._collectAutomations();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents(t)}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=Ln(this._config,this._hass),s=this._collectAutomations(),l=s.reduce((f,b)=>f+b.runningCount,0),d=s.filter(f=>!f.isOn).length,c=this._buildResultsHtml(s,o),h=[{key:"by_area",label:Pe("filter.by_area",o),count:s.length,tone:""},{key:"recent",label:Pe("filter.recent",o),count:s.length,tone:""},{key:"running",label:Pe("filter.running",o),count:l,tone:l>0?"running-active":""},{key:"disabled",label:Pe("filter.disabled",o),count:d,tone:""}];this.shadowRoot.innerHTML=`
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
          filter: brightness(1.06);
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
                  ${h.map(f=>`
                        <button type="button" class="filter-chip ${f.tone} ${this._activeFilter===f.key?"active":""}" data-filter="${f.key}">
                          <span>${Ue(f.label)}</span>
                          <span class="chip-count">${f.count}</span>
                        </button>
                      `).join("")}
                </div>
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                  id="toggle-search"
                  aria-label="${Ue(Pe("search.toggle",o))}"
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
                        value="${Ue(this._searchQuery)}"
                        placeholder="${Ue(Pe("search.placeholder",o))}"
                      />
                      <button type="button" class="search-clear" id="clear-search" aria-label="${Ue(Pe("search.clear",o))}">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `:""}
            `:""}
        <div class="results-container">${c}</div>
      </div>
    `;let u=this.shadowRoot.querySelector(".filter-strip");if(u){e>0&&(u.scrollLeft=e);let f=()=>{let b=u.scrollLeft>4,y=u.scrollLeft+u.clientWidth<u.scrollWidth-4;u.classList.toggle("has-more-left",b),u.classList.toggle("has-more-right",y)};u.addEventListener("scroll",f,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(f).observe(u),window.requestAnimationFrame(()=>{e>0&&(u.scrollLeft=e),f()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-filter")||"recent";this._activeFilter=b,this._writeStorage(ca,b),this._lastRenderSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-search");p&&p.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let m=this.shadowRoot.getElementById("search-input");if(m){if(n&&(m.focus(),r!==null&&a!==null))try{m.setSelectionRange(r,a)}catch{}m.addEventListener("input",()=>{this._searchQuery=m.value||"",this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}),m.addEventListener("keydown",f=>{f.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let g=this.shadowRoot.getElementById("clear-search");g&&g.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let f=this.shadowRoot.getElementById("search-input");f&&(f.value="",f.focus()),this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents(o)}};customElements.get("mj-automations-card")||customElements.define("mj-automations-card",In);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-automations-card")||window.customCards.push({type:"mj-automations-card",name:"MJ Automations card",description:"Native filterable automations directory with area grouping, active running counter, and last-run times.",preview:!0});var da="mj_batteries_card_filter",ua="mj_batteries_card_sort",Nn={en:{"card.name":"MJ Batteries card","card.description":"Visual battery monitor with health filters, level bars, and lowest-first sorting.","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter bar","filter.all":"All","filter.low":"Low","filter.medium":"Medium","filter.healthy":"Healthy","sort.lowest":"Lowest first","sort.area":"By area","search.toggle":"Search batteries","search.placeholder":"Filter by device or area...","search.clear":"Clear search","state.low":"Low","state.ok":"OK","group.other_areas":"House & system","empty.no_batteries":"No matching batteries found."},da:{"card.name":"MJ Batterikort","card.description":"Visuel batterioversigt med statusfiltre, niveau-bj\xE6lker og laveste-f\xF8rst sortering.","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterlinje","filter.all":"Alle","filter.low":"Lavt","filter.medium":"Mellem","filter.healthy":"OK","sort.lowest":"Laveste f\xF8rst","sort.area":"Efter rum","search.toggle":"S\xF8g i batterier","search.placeholder":"Filtrer efter enhed eller rum...","search.clear":"Ryd s\xF8gning","state.low":"Lavt","state.ok":"OK","group.other_areas":"Hus & system","empty.no_batteries":"Ingen matchende batterier fundet."}};function Ds(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Os(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function kt(i,e="en"){return(Nn[e]||Nn.en)[i]??Nn.en[i]??i}function St(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function js(i,e){let t=String(i||"").trim();if(!t)return"";if(e){let r=e.trim().toLowerCase();if(t.toLowerCase().startsWith(r)&&t.length>r.length){let o=t.slice(r.length).replace(/^[\s\-–—·:]+/,"").trim();o&&(t=o.charAt(0).toUpperCase()+o.slice(1))}}return t.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||t}function Hs(i,e){return e?"mdi:battery-alert":i===null?"mdi:battery-check":i<=10?"mdi:battery-alert":i<=20?"mdi:battery-20":i<=30?"mdi:battery-30":i<=40?"mdi:battery-40":i<=50?"mdi:battery-50":i<=60?"mdi:battery-60":i<=70?"mdi:battery-70":i<=80?"mdi:battery-80":i<=90?"mdi:battery-90":"mdi:battery"}var Pn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._activeFilter=this._readStorage(da,"all"),this._sortMode=this._readStorage(ua,"lowest"),this._searchOpen=!1,this._searchQuery="",this._lastSignature="",this._shellMounted=!1,this._stripResizeObserver=null}connectedCallback(){this._hass&&this._render()}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._stripResizeObserver&&(this._stripResizeObserver.disconnect(),this._stripResizeObserver=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return kt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{low_battery_threshold:20,show_filters:!0}}setConfig(e){this._config={low_battery_threshold:20,show_filters:!0,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastSignature){this._render();return}this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&this._hass&&this._render()},350))}}_collectBatteries(){let e=this._hass;if(!e?.states)return[];let t=Number(this._config.low_battery_threshold??20),n=new Set(this._config.excluded_entities||[]),r=new Set(this._config.excluded_areas||[]),a=new Set(this._config.excluded_labels||[]),o=e.entities||{},s=e.devices||{},l=e.areas||{},d=e.floors||{},c=new Map(Object.values(d).map((p,m)=>[p.floor_id,m])),h=new Map(Object.values(l).sort((p,m)=>String(p.name||"").localeCompare(String(m.name||""))).map((p,m)=>[p.area_id,m])),u=[];for(let[p,m]of Object.entries(e.states)){let g=p.startsWith("sensor."),f=p.startsWith("binary_sensor.");if(!g&&!f||m?.attributes?.device_class!=="battery"||n.has(p)||!m||m.state==="unknown"||m.state==="unavailable")continue;let b=o[p];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let y=[],_=b?.device_id||null,w=new Set;for(;_&&!w.has(_)&&y.length<6;){w.add(_);let K=s[_];if(!K)break;y.push(K),_=K.parent_device_id||null}let v=y[0]||null,S=y[y.length-1]||v;if(y.some(K=>K.disabled_by!=null))continue;let x=[...Array.isArray(b?.labels)?b.labels:[],...y.flatMap(K=>Array.isArray(K.labels)?K.labels:[])];if(x.some(K=>a.has(K))||x.some(K=>String(K).toLowerCase().includes("vehicle")))continue;let L=y.find(K=>K.area_id)?.area_id||"",T=b?.area_id||L;if(T&&r.has(T))continue;let k=T?l[T]:null,M=k?.name||"",P=k?.floor_id&&c.has(k.floor_id)?c.get(k.floor_id):999,E=T&&h.has(T)?h.get(T):999,I=S?.name_by_user||S?.name||v?.name_by_user||v?.name||"",O=m.attributes?.friendly_name||p,R=js(I||O,M),q=null,H=!1,J="healthy",Q=100,U=100;if(g){let K=Number(m.state);if(Number.isNaN(K))continue;q=Math.max(0,Math.min(100,Math.round(K))),Q=q,U=q,q<=t?J="low":q<=Math.max(t+20,40)?J="medium":J="healthy"}else H=m.state==="on",J=H?"low":"healthy",Q=H?0:101,U=H?10:100;u.push({entityId:p,name:R,friendlyName:O,areaId:T,areaName:M,floorRank:P,areaRank:E,numericLevel:q,isBinaryLow:H,bucket:J,sortValue:Q,barPercent:U,icon:Hs(q,H)})}return u}_renderBatteryCardHtml(e,t){let n=e.numericLevel!==null?`${e.numericLevel}%`:kt(e.isBinaryLow?"state.low":"state.ok",t);return`
      <button type="button" class="batt-card bucket-${e.bucket}" data-entity-id="${St(e.entityId)}">
        <div class="batt-top">
          <span class="batt-icon">
            <ha-icon icon="${St(e.icon)}"></ha-icon>
          </span>
          <div class="batt-meta">
            <span class="batt-name">${St(e.name)}</span>
            ${e.areaName?`<span class="batt-area">${St(e.areaName)}</span>`:""}
          </div>
          <span class="batt-pct">${St(n)}</span>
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
    `;let t=this.shadowRoot.getElementById("batt-filter-strip");t&&(t.addEventListener("scroll",()=>this._syncStripOverflowFade(),{passive:!0}),typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(t))),this.shadowRoot.querySelectorAll(".filter-chip").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-filter")||"all";a!==this._activeFilter&&(this._activeFilter=a,this._writeStorage(da,a),this._lastSignature="",this._render())})}),this.shadowRoot.getElementById("batt-sort-btn")?.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"lowest":"area",this._writeStorage(ua,this._sortMode),this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-search-toggle")?.addEventListener("click",()=>{this._searchOpen=!this._searchOpen;let r=this.shadowRoot.getElementById("batt-search-input");!this._searchOpen&&this._searchQuery&&(this._searchQuery="",r&&(r.value="")),this._lastSignature="",this._render(),this._searchOpen&&r&&r.focus()});let n=this.shadowRoot.getElementById("batt-search-input");n&&(n.addEventListener("input",()=>{this._searchQuery=n.value,this._lastSignature="",this._render()}),n.addEventListener("keydown",r=>{r.key==="Escape"&&(this._searchQuery="",n.value="",this._searchOpen=!1,this._lastSignature="",this._render())})),this.shadowRoot.getElementById("batt-search-clear")?.addEventListener("click",()=>{let r=this.shadowRoot.getElementById("batt-search-input");this._searchQuery?(this._searchQuery="",r&&(r.value="",r.focus())):this._searchOpen=!1,this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-results")?.addEventListener("click",r=>{let o=r.target?.closest?.(".batt-card")?.getAttribute("data-entity-id");o&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:o},bubbles:!0,composed:!0}))})}_render(){if(!this.shadowRoot||!this._hass)return;this._ensureShell();let e=Os(this._config,this._hass),t=this._collectBatteries(),n=[e,this._config.show_filters!==!1?1:0,this._activeFilter,this._sortMode,this._searchOpen?1:0,this._searchQuery,t.map(u=>`${u.entityId}:${u.sortValue}:${u.bucket}`).join("|")].join("#");if(n===this._lastSignature)return;this._lastSignature=n;let r={all:t.length,low:t.filter(u=>u.bucket==="low").length,medium:t.filter(u=>u.bucket==="medium").length,healthy:t.filter(u=>u.bucket==="healthy").length},a=this._config.show_filters!==!1,o=this.shadowRoot.getElementById("batt-toolbar");if(o&&(o.hidden=!a),a){this.shadowRoot.querySelectorAll(".filter-chip").forEach(g=>{let f=g.getAttribute("data-filter")||"all";g.classList.toggle("active",this._activeFilter===f);let b=g.querySelector(".chip-label"),y=g.querySelector(".chip-count");b&&(b.textContent=kt(`filter.${f}`,e)),y&&(y.textContent=String(r[f]??0))});let u=this.shadowRoot.getElementById("batt-sort-icon"),p=this.shadowRoot.getElementById("batt-sort-label");u&&u.setAttribute("icon",this._sortMode==="area"?"mdi:floor-plan":"mdi:sort-ascending"),p&&(p.textContent=kt(this._sortMode==="area"?"sort.area":"sort.lowest",e));let m=this.shadowRoot.getElementById("batt-search-toggle");m&&(m.classList.toggle("active",!!(this._searchOpen||this._searchQuery)),m.setAttribute("aria-label",kt("search.toggle",e)))}let s=this.shadowRoot.getElementById("batt-search-bar");if(s){s.hidden=!(a&&this._searchOpen);let u=this.shadowRoot.getElementById("batt-search-input");u&&(u.setAttribute("placeholder",kt("search.placeholder",e)),u.value!==this._searchQuery&&(u.value=this._searchQuery));let p=this.shadowRoot.getElementById("batt-search-clear");p&&p.setAttribute("aria-label",kt("search.clear",e))}let l=this._searchQuery.trim().toLowerCase(),d=t.filter(u=>this._activeFilter!=="all"&&u.bucket!==this._activeFilter?!1:l?u.name.toLowerCase().includes(l)||u.areaName.toLowerCase().includes(l)||u.friendlyName.toLowerCase().includes(l):!0),c="";if(d.length===0)c=`<div class="empty-state">${St(kt("empty.no_batteries",e))}</div>`;else if(this._sortMode==="area"){let u=[...d].sort((g,f)=>g.floorRank-f.floorRank||g.areaRank-f.areaRank||g.sortValue-f.sortValue||g.name.localeCompare(f.name)),p=new Map,m=!1;for(let g of u){let f=g.areaId?this._hass?.areas?.[g.areaId]:null,b=f?.floor_id?this._hass?.floors?.[f.floor_id]:null;b&&(m=!0);let y=b?.floor_id||"__other_floor__";p.has(y)||p.set(y,{floorId:b?.floor_id||null,floorTitle:b?.name||kt("group.other_areas",e),floorIcon:b?Ds(b):"mdi:home-group",areas:new Map});let _=p.get(y),w=g.areaId||"__other__";if(!_.areas.has(w)){let v=f?.icon||"mdi:home-outline";_.areas.set(w,{title:g.areaName||kt("group.other_areas",e),icon:g.areaId?v:"mdi:home-group",isUnassigned:!g.areaId,items:[]})}_.areas.get(w).items.push(g)}c=Array.from(p.values()).map(g=>{let f=m?`<div class="floor-heading"><ha-icon icon="${St(g.floorIcon)}"></ha-icon><span>${St(g.floorTitle)}</span></div>`:"",b=Array.from(g.areas.values()).map(y=>`
                <div class="area-group">
                  ${!(m&&!g.floorId&&y.isUnassigned&&g.areas.size===1)?`<div class="group-heading"><ha-icon icon="${St(y.icon)}"></ha-icon><span>${St(y.title)}</span></div>`:""}
                  <div class="batt-grid">
                    ${y.items.map(w=>this._renderBatteryCardHtml(w,e)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${f}${b}</div>`}).join("")}else c=`
        <div class="batt-grid">
          ${[...d].sort((p,m)=>p.sortValue-m.sortValue||p.name.localeCompare(m.name)).map(p=>this._renderBatteryCardHtml(p,e)).join("")}
        </div>
      `;let h=this.shadowRoot.getElementById("batt-results");h&&(h.innerHTML=c),window.requestAnimationFrame(()=>this._syncStripOverflowFade())}getCardSize(){return 6}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-batteries-card")||customElements.define("mj-batteries-card",Pn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-batteries-card")||window.customCards.push({type:"mj-batteries-card",name:"MJ Batteries card",description:"Visual battery monitor with health filters, level bars, and lowest-first sorting.",preview:!1});var Rn={en:{"card.name":"MJ Cover card","card.description":"Native tile-style cover card with stateless (RTS) and My position support.","action.open":"Open","action.my":"My","action.stop":"Stop","action.close":"Close","state.open":"Open","state.closed":"Closed","state.opening":"Opening","state.closing":"Closing","editor.entity":"Cover entity","editor.name":"Name (optional)","editor.my_position_entity":"Favorite position button (optional)"},da:{"card.name":"MJ Gardinkort","card.description":"Gardinkort i native tile-stil med underst\xF8ttelse for RTS og favoritposition.","action.open":"Op","action.my":"My","action.stop":"Stop","action.close":"Ned","state.open":"\xC5ben","state.closed":"Lukket","state.opening":"\xC5bner","state.closing":"Lukker","editor.entity":"Gardin-entitet","editor.name":"Navn (valgfrit)","editor.my_position_entity":"Favoritposition-knap (valgfrit)"}};function Bs(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function ri(i,e="en"){return(Rn[e]||Rn.en)[i]??Rn.en[i]??i}function ai(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Fs(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}var Dn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature=""}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"cover"}}},{name:"name",selector:{text:{}}},{name:"my_position_entity",selector:{entity:{domain:"button"}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ri(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("cover."))||"",name:"",my_position_entity:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-cover-card");this._config={name:"",my_position_entity:"",...e},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 2}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=Bs(t,e),r=e?.states?.[t.entity]||null,a=r?.attributes||{},o=a.assumed_state===!0,l=!!(Number(a.supported_features||0)&8),d=!!(t.my_position_entity&&e?.states?.[t.my_position_entity]&&e?.entities?.[t.my_position_entity]?.hidden_by==null&&e?.entities?.[t.my_position_entity]?.disabled_by==null),c=t.name||a.friendly_name||t.entity,h=a.icon||(!o&&r?.state==="open"?"mdi:blinds-open":"mdi:blinds"),u="";if(!o&&r){let m=`state.${r.state}`,g=ri(m,n),f=a.current_position;f!=null&&!Number.isNaN(Number(f))?u=`${g} \xB7 ${Math.round(Number(f))}%`:u=g}let p=!o&&r?.state==="open";return{language:n,displayName:c,icon:h,subtitle:u,isAssumedState:o,isVisuallyOpen:p,supportsStop:l,hasMyButton:d}}_computeSignature(){let e=this._collectSnapshot();return`${e.language}|${e.displayName}|${e.subtitle}|${e.isAssumedState}|${e.isVisuallyOpen}|${e.supportsStop}|${e.hasMyButton}`}_render(){if(!this.shadowRoot)return;let e=this._collectSnapshot(),t=[{action:"open",icon:"mdi:arrow-up",label:ri("action.open",e.language)}];e.hasMyButton&&t.push({action:"my",icon:"mdi:star-outline",label:ri("action.my",e.language)}),e.supportsStop&&t.push({action:"stop",icon:"mdi:stop",label:ri("action.stop",e.language)}),t.push({action:"close",icon:"mdi:arrow-down",label:ri("action.close",e.language)});let n=e.isVisuallyOpen?"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)":"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",r=e.isVisuallyOpen?"var(--info-color, #03a9f4)":"var(--primary-text-color)";this.shadowRoot.innerHTML=`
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
        <div class="top-row" id="cover-header">
          <span class="icon-badge" style="background: ${n}; color: ${r};">
            <ha-icon icon="${ai(e.icon)}"></ha-icon>
          </span>
          <div class="text-col">
            <span class="cover-name">${ai(e.displayName)}</span>
            ${e.subtitle?`<span class="cover-state">${ai(e.subtitle)}</span>`:""}
          </div>
        </div>
        <div class="controls-bar" style="--cover-control-count: ${t.length};">
          ${t.map(o=>`
                <button type="button" class="ctrl-btn" data-cover-action="${o.action}" aria-label="${ai(o.label)}" title="${ai(o.label)}">
                  <ha-icon icon="${o.icon}"></ha-icon>
                  <span class="ctrl-label">${ai(o.label)}</span>
                </button>
              `).join("")}
        </div>
      </ha-card>
    `;let a=this.shadowRoot.getElementById("cover-header");a&&a.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}),this.shadowRoot.querySelectorAll(".ctrl-btn").forEach(o=>{o.addEventListener("click",s=>{if(s.stopPropagation(),!this._hass)return;let l=o.getAttribute("data-cover-action");Fs("light"),l==="open"?this._hass.callService("cover","open_cover",{entity_id:this._config.entity}):l==="close"?this._hass.callService("cover","close_cover",{entity_id:this._config.entity}):l==="stop"?this._hass.callService("cover","stop_cover",{entity_id:this._config.entity}):l==="my"&&this._config.my_position_entity&&this._hass.callService("button","press",{entity_id:this._config.my_position_entity})})})}};customElements.get("mj-cover-card")||customElements.define("mj-cover-card",Dn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-cover-card")||window.customCards.push({type:"mj-cover-card",name:"MJ Cover card",description:"Native tile-style cover card with stateless (RTS) and optional My position button support.",preview:!0});var On={en:{"card.default_title":"Devices","card.description":"Human-friendly native-look device list with battery, update, and health indicators.","filter.all":"All","filter.battery":"Battery","filter.attention":"Attention","status.update_available":"Update","status.offline":"Offline","status.unavailable":"Unavailable","status.low_battery":"Low battery","empty.no_devices":"No devices found","empty.no_matches":"No devices match this filter","section.unassigned":"Other devices","section.other_areas":"Other areas","search.placeholder":"Search devices...","search.toggle":"Search devices","search.clear":"Clear search","editor.title":"Title","editor.area_id":"Area (optional)","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter pills","editor.show_manufacturer":"Show model subtitle","editor.show_unassigned":"Show unassigned devices","editor.compact":"Compact rows"},da:{"card.default_title":"Enheder","card.description":"Overskuelig enhedsliste i native stil med batteri-, opdaterings- og statusindikatorer.","filter.all":"Alle","filter.battery":"Batteri","filter.attention":"Opm\xE6rksomhed","status.update_available":"Opdatering","status.offline":"Offline","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","empty.no_devices":"Ingen enheder fundet","empty.no_matches":"Ingen enheder matcher filteret","section.unassigned":"\xD8vrige enheder","section.other_areas":"\xD8vrige omr\xE5der","search.placeholder":"S\xF8g i enheder...","search.toggle":"S\xF8g i enheder","search.clear":"Ryd s\xF8gning","editor.title":"Titel","editor.area_id":"Omr\xE5de (valgfrit)","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterknapper","editor.show_manufacturer":"Vis model som undertitel","editor.show_unassigned":"Vis enheder uden omr\xE5de","editor.compact":"Kompakte r\xE6kker"}},zs=[["light","mdi:lightbulb-outline"],["climate","mdi:thermostat"],["cover","mdi:blinds-horizontal"],["fan","mdi:air-purifier"],["media_player","mdi:speaker"],["camera","mdi:cctv"],["lock","mdi:lock-outline"],["siren","mdi:bullhorn-outline"],["switch","mdi:toggle-switch-outline"],["binary_sensor","mdi:motion-sensor"],["sensor","mdi:gauge"],["button","mdi:gesture-tap-button"],["update","mdi:package-up"]];function qs(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function jn(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ze(i,e="en"){return(On[e]||On.en)[i]??On.en[i]??i}function De(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Vs(i,e){if(e)return"mdi:battery-alert";if(i===null||Number.isNaN(i))return"mdi:battery";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return t===100?"mdi:battery":`mdi:battery-${t}`}function Ws(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Us(i){Ws("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",i);let e=new Event("location-changed",{bubbles:!0,composed:!0});window.dispatchEvent(e)}var Hn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter="all",this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"area_id",selector:{area:{}}},{type:"grid",name:"",schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}},{name:"show_manufacturer",selector:{boolean:{}}},{name:"show_unassigned",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ze(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"",low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1}}setConfig(e){this._config={title:"",area_id:null,low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1,excluded_devices:[],excluded_areas:[],excluded_labels:[],compact:!1,...e||{}},this._activeFilter=this._loadSavedFilter(),this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeRenderSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeRenderSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 4}getGridOptions(){return{columns:12,min_columns:6}}_storageKey(){return`mj_devices_card:${this._config?.area_id||"all_areas"}:filter`}_loadSavedFilter(){try{let e=window.localStorage?.getItem(this._storageKey());if(e==="all"||e==="battery"||e==="attention")return e}catch{}return"all"}_saveFilter(e){try{window.localStorage?.setItem(this._storageKey(),e)}catch{}}_collectDeviceRecords(){let e=this._hass;if(!e?.devices)return[];let t=new Set(this._config.excluded_devices||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=this._config.area_id||null,o=Number(this._config.low_battery_threshold??20),s=e.devices||{},l=p=>{let m=[],g=new Set,f=p||null,b=0;for(;f&&!g.has(f)&&b<6;){g.add(f);let y=s[f];if(!y)break;m.push(y),f=y.parent_device_id||null,b+=1}return m},d=p=>{for(let m of l(p))if(m.area_id)return m.area_id;return null},c=p=>{let m=s[p];if(!m?.parent_device_id)return p;let g=d(m.parent_device_id);return!m.area_id||m.area_id===g?c(m.parent_device_id):p},h=new Map;for(let[p,m]of Object.entries(e.entities||{})){let g=m?.device_id;if(!g||m.hidden===!0||m.hidden_by!=null||m.disabled_by!=null||!e.states?.[p])continue;let f=c(g);h.has(f)||h.set(f,[]),h.get(f).push({entityId:p,entityEntry:m,stateObj:e.states[p]})}let u=[];for(let p of Object.values(s)){if(!p)continue;if(p.parent_device_id){let E=d(p.parent_device_id);if(!p.area_id||p.area_id===E)continue}let m=l(p.id);if(m.some(E=>E.disabled_by!=null||t.has(E.id))||r.size>0&&m.flatMap(I=>Array.isArray(I.labels)?I.labels:[]).some(I=>r.has(I)))continue;let g=d(p.id);if(a){if(g!==a)continue}else if(g&&n.has(g)||!g&&!this._config.show_unassigned)continue;let f=h.get(p.id)||[];if(f.length===0)continue;let b=null,y=null,_=!1,w=!1,v=!1,S=!1,x=!1,L=new Set;for(let{entityId:E,stateObj:I}of f){let O=E.split(".")[0];L.add(O);let R=I?.state,q=I?.attributes?.device_class,H=E.toLowerCase();if(R==="unavailable"&&(x=!0),O==="sensor"&&q==="battery"){w=!0;let J=Number(R);Number.isNaN(J)||(b=Math.round(J),y=`${b}%`,J<=o&&(_=!0))}else O==="binary_sensor"&&q==="battery"&&(w=!0,R==="on"&&(_=!0));O==="update"&&R==="on"&&(v=!0),(O==="binary_sensor"&&(q==="connectivity"||H.endsWith("_online"))&&R==="off"||O==="sensor"&&H.endsWith("_node_status")&&(R==="dead"||R==="unavailable"))&&(S=!0)}let T="mdi:devices";for(let[E,I]of zs)if(L.has(E)){T=I;break}let k=p.name_by_user||p.name||p.id,M=[];if(this._config.show_manufacturer){let E=p.model||p.manufacturer||"";E&&E.toLowerCase()!==k.toLowerCase()&&M.push(E)}let P=_||v||S||x;u.push({id:p.id,name:k,subtitle:M.join(" \xB7 "),areaId:g,areaName:g&&e.areas?.[g]?.name||"",icon:T,hasBattery:w,batteryPercentage:b,batteryText:y,isLowBattery:_,hasPendingUpdate:v,isOffline:S,hasUnavailable:x,needsAttention:P})}return u.sort((p,m)=>p.needsAttention!==m.needsAttention?p.needsAttention?-1:1:p.name.localeCompare(m.name))}_computeRenderSignature(){let e=jn(this._config,this._hass),n=this._collectDeviceRecords().map(r=>`${r.id}:${r.batteryText||""}:${r.isLowBattery?1:0}:${r.hasPendingUpdate?1:0}:${r.isOffline?1:0}:${r.hasUnavailable?1:0}`).join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_groupRecordsByFloorAndArea(e,t){if(this._config.area_id)return[{floorTitle:null,floorIcon:null,areaGroups:[{groupTitle:null,areaId:this._config.area_id,items:e}]}];let n=Object.values(this._hass?.areas||{}),r=Object.values(this._hass?.floors||{}),a=new Map,o=[];for(let h of e)h.areaId&&this._hass?.areas?.[h.areaId]?(a.has(h.areaId)||a.set(h.areaId,[]),a.get(h.areaId).push(h)):o.push(h);let s=new Set,l=[];for(let h of r){let u=[];for(let p of n)if(p.floor_id===h.floor_id&&!s.has(p.area_id)){s.add(p.area_id);let m=a.get(p.area_id);m&&m.length>0&&u.push({groupTitle:p.name,groupIcon:p.icon||"mdi:home-outline",areaId:p.area_id,items:m})}u.length>0&&l.push({floorTitle:h.name,floorIcon:qs(h),areaGroups:u})}let d=[];for(let h of n)if(!s.has(h.area_id)){s.add(h.area_id);let u=a.get(h.area_id);u&&u.length>0&&d.push({groupTitle:h.name,groupIcon:h.icon||"mdi:home-outline",areaId:h.area_id,items:u})}let c=l.length>0;return d.length>0&&l.push({floorTitle:c?Ze("section.other_areas",t):null,floorIcon:c?"mdi:home-group":null,areaGroups:d}),o.length>0&&l.push({floorTitle:c?Ze("section.unassigned",t):null,floorIcon:c?"mdi:devices":null,areaGroups:[{groupTitle:c?null:Ze("section.unassigned",t),groupIcon:"mdi:home-group",areaId:null,items:o}]}),l}_renderDeviceRow(e,t){let n=[];if(e.isOffline||e.hasUnavailable){let s=e.isOffline?Ze("status.offline",t):Ze("status.unavailable",t);n.push(`<span class="pill pill-warning"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${De(s)}</span>`)}if(e.hasPendingUpdate&&n.push(`<span class="pill pill-info"><ha-icon icon="mdi:update"></ha-icon>${De(Ze("status.update_available",t))}</span>`),e.hasBattery){let s=Vs(e.batteryPercentage,e.isLowBattery),l=e.batteryText||Ze("status.low_battery",t),d=e.isLowBattery?"pill pill-danger":"pill pill-neutral";n.push(`<span class="${d}"><ha-icon icon="${s}"></ha-icon>${De(l)}</span>`)}let r=e.needsAttention?"device-row attention":"device-row",a=e.needsAttention?"device-icon attention":"device-icon",o=e.subtitle?`<div class="device-subtitle">${De(e.subtitle)}</div>`:"";return`
      <button
        type="button"
        class="${r}"
        data-device-id="${De(e.id)}"
        aria-label="${De(e.name)}"
      >
        <div class="${a}">
          <ha-icon icon="${De(e.icon)}"></ha-icon>
        </div>
        <div class="device-meta">
          <div class="device-name">${De(e.name)}</div>
          ${o}
        </div>
        <div class="device-badges">
          ${n.join("")}
          <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </div>
      </button>
    `}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=e.filter(o=>this._activeFilter==="battery"&&!o.hasBattery||this._activeFilter==="attention"&&!o.needsAttention?!1:n?o.name.toLowerCase().includes(n)||(o.subtitle||"").toLowerCase().includes(n)||(o.areaName||"").toLowerCase().includes(n):!0);return e.length===0?`<div class="empty-state">${De(Ze("empty.no_devices",t))}</div>`:r.length===0?`<div class="empty-state">${De(Ze("empty.no_matches",t))}</div>`:this._groupRecordsByFloorAndArea(r,t).map(o=>{let s=o.floorTitle?`<div class="floor-heading"><ha-icon icon="${De(o.floorIcon||"mdi:home-floor-a")}"></ha-icon><span>${De(o.floorTitle)}</span></div>`:"",l=o.areaGroups.map(d=>{let c=d.groupTitle?`<div class="group-header"><ha-icon icon="${De(d.groupIcon||"mdi:home-outline")}"></ha-icon><span>${De(d.groupTitle)}</span></div>`:"",h=d.items.map(u=>this._renderDeviceRow(u,t)).join("");return`<div class="device-group">${c}<div class="device-list">${h}</div></div>`}).join("");return`<div class="floor-section">${s}${l}</div>`}).join("")}_bindResultEvents(){this.shadowRoot&&this.shadowRoot.querySelectorAll(".device-row").forEach(e=>{e.addEventListener("click",()=>{let t=e.getAttribute("data-device-id");t&&Us(`/config/devices/device/${t}`)})})}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=jn(this._config,this._hass),n=this._collectDeviceRecords();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents()}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-bar")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=jn(this._config,this._hass),s=this._collectDeviceRecords(),l=s.filter(y=>y.hasBattery).length,d=s.filter(y=>y.needsAttention).length,c=this._config.show_filters!==!1&&s.length>3,h=this._config.title||"",u=this._buildResultsHtml(s,o),p=c?`
        <div class="toolbar-row">
          <div class="filter-bar" role="tablist">
            <button type="button" class="filter-chip ${this._activeFilter==="all"?"active":""}" data-filter="all">
              ${De(Ze("filter.all",o))} <span class="chip-count">${s.length}</span>
            </button>
            ${l>0?`<button type="button" class="filter-chip ${this._activeFilter==="battery"?"active":""}" data-filter="battery">
                    ${De(Ze("filter.battery",o))} <span class="chip-count">${l}</span>
                  </button>`:""}
            ${d>0?`<button type="button" class="filter-chip ${this._activeFilter==="attention"?"active":""}" data-filter="attention">
                    ${De(Ze("filter.attention",o))} <span class="chip-count chip-alert">${d}</span>
                  </button>`:""}
          </div>
          <button
            type="button"
            class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
            id="toggle-search"
            aria-label="${De(Ze("search.toggle",o))}"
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
                  value="${De(this._searchQuery)}"
                  placeholder="${De(Ze("search.placeholder",o))}"
                />
                <button type="button" class="search-clear" id="clear-search" aria-label="${De(Ze("search.clear",o))}">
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
        ${h?`<div class="card-title">${De(h)}</div>`:""}
        ${p}
        <div class="results-container">${u}</div>
      </div>
    `;let m=this.shadowRoot.querySelector(".filter-bar");if(m){e>0&&(m.scrollLeft=e);let y=()=>{let _=m.scrollLeft>4,w=m.scrollLeft+m.clientWidth<m.scrollWidth-4;m.classList.toggle("has-more-left",_),m.classList.toggle("has-more-right",w)};m.addEventListener("scroll",y,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(y).observe(m),window.requestAnimationFrame(()=>{e>0&&(m.scrollLeft=e),y()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(y=>{y.addEventListener("click",()=>{let _=y.getAttribute("data-filter")||"all";this._activeFilter=_,this._saveFilter(_),this._lastRenderSignature=this._computeRenderSignature(),this._render()})});let g=this.shadowRoot.getElementById("toggle-search");g&&g.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let f=this.shadowRoot.getElementById("search-input");if(f){if(n&&(f.focus(),r!==null&&a!==null))try{f.setSelectionRange(r,a)}catch{}f.addEventListener("input",()=>{this._searchQuery=f.value||"",this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}),f.addEventListener("keydown",y=>{y.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let b=this.shadowRoot.getElementById("clear-search");b&&b.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let y=this.shadowRoot.getElementById("search-input");y&&(y.value="",y.focus()),this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents()}};customElements.get("mj-devices-card")||customElements.define("mj-devices-card",Hn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-devices-card")||window.customCards.push({type:"mj-devices-card",name:"MJ Devices card",description:"Human-friendly native-look device list with battery, update, and health indicators, GUI editor, and localStorage filter persistence.",preview:!0});var Gs=new Set(["danish_energy_prices","energidataservice","nordpool","tibber","stromligning","epex_spot","entsoe","frank_energie","amber_electric"]),Ks=new Set(["low","medium","high","extreme"]);function pa(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function ha(i,e){if(!e)return null;let t=pa(i,e);return t.length>0?t[t.length-1].id:e}function ma(i,e,t={},n=!1){if(!e||!i?.states?.[e])return!1;let r=new Set(t?.exclusions?.entities||t?.excluded_entities||[]),a=new Set(t?.exclusions?.devices||t?.excluded_devices||[]),o=new Set(t?.exclusions?.labels||t?.excluded_labels||[]);if(r.has(e))return!1;let s=i.entities?.[e];if(s&&(s.hidden===!0||s.hidden_by!=null||s.disabled_by!=null||!n&&(s.entity_category==="diagnostic"||s.entity_category==="config")))return!1;let l=pa(i,s?.device_id);return!(l.some(d=>d.disabled_by!=null)||l.some(d=>a.has(d.id))||o.size>0&&[...Array.isArray(s?.labels)?s.labels:[],...l.flatMap(c=>Array.isArray(c.labels)?c.labels:[])].some(c=>o.has(c)))}function oi(i){if(!Array.isArray(i)||i.length===0)return!1;let e=i.find(r=>r&&typeof r=="object");if(!e)return!1;let t=e.hour!==void 0||e.start!==void 0||e.startsAt!==void 0||e.starts_at!==void 0||e.start_time!==void 0||e.time!==void 0,n=e.price!==void 0||e.value!==void 0||e.total!==void 0||e.price_per_kwh!==void 0;return t&&n}function ga(i){return!Array.isArray(i)||i.length<12?!1:i.slice(0,6).every(e=>{let t=Number(e);return e!==null&&e!==""&&!Number.isNaN(t)&&Number.isFinite(t)})}function Ys(i){let e=i?.attributes;return!e||typeof e!="object"?!1:Array.isArray(e.raw_today)?e.raw_today.length===0||oi(e.raw_today):Array.isArray(e.today)?e.today.length===0||ga(e.today):!!(oi(e.prices)||oi(e.data))}function Xs(i,e){if(!e.startsWith("sensor."))return 0;let t=i?.states?.[e];if(!t)return 0;let n=t.attributes||{},r=i.entities?.[e],a=String(r?.platform||"").toLowerCase(),o=String(r?.translation_key||"").toLowerCase(),s=e.toLowerCase(),l=String(n.unit_of_measurement||"").toLowerCase();if(String(n.device_class||"").toLowerCase()==="enum")return 0;let c=`${o} ${s}`;if(/(lowest|highest|remaining_min|today_min|today_max|tomorrow_min|tomorrow_max|cheapest_window|best_window|price_level|average_price|mean_price|tomorrow_)/.test(c))return 0;let h=0;oi(n.raw_today)?h+=55:ga(n.today)?h+=45:oi(n.prices)||oi(n.data)?h+=40:(Array.isArray(n.raw_today)||Array.isArray(n.today))&&(h+=25),Gs.has(a)&&(h+=30),(l.includes("/kwh")||l.includes("/mwh"))&&(h+=15),/(current_price|electricity_price|energy_price|spot_price|elpris|energi_data_service|nordpool|stromligning|tibber|epex)/.test(c)&&(h+=15);let u=Number(t.state);return t.state!=="unavailable"&&t.state!=="unknown"&&t.state!==""&&!Number.isNaN(u)&&Number.isFinite(u)&&(h+=10),r?.device_id&&(h+=5),h}function Bn(i,e,t={}){let n={deviceId:null,priceLevelEntity:null,todayLowestEntity:null,todayHighestEntity:null,remainingLowestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null}};if(!i?.states||!i?.entities||!e)return n;let a=i.entities[e]?.device_id||null;if(!a)return n;let o=ha(i,a),s={...n,deviceId:a,thresholds:{low:null,medium:null,high:null}};for(let[l,d]of Object.entries(i.entities)){if(l===e||!d?.device_id||!(d.device_id===a||ha(i,d.device_id)===o))continue;let h=l.startsWith("number.")||l.startsWith("input_number.");if(!ma(i,l,t,h))continue;let u=i.states[l],p=u?.attributes||{},m=String(u?.state||"").toLowerCase(),g=String(p.device_class||"").toLowerCase(),f=String(d.translation_key||"").toLowerCase(),b=l.toLowerCase(),y=String(p.friendly_name||"").toLowerCase(),_=`${f} ${b} ${y}`;if(h){if(!(/(threshold|limit|grænse|tærskel|price|pris)/.test(_)||String(p.unit_of_measurement||"").toLowerCase().includes("/kwh")))continue;!s.thresholds.low&&/(^|[^a-z])(low|cheap|lav|billig)([^a-z]|$)/.test(_)?s.thresholds.low=l:!s.thresholds.medium&&/(^|[^a-z])(medium|mid|normal|mellem)([^a-z]|$)/.test(_)?s.thresholds.medium=l:!s.thresholds.high&&/(^|[^a-z])(high|expensive|høj|dyr)([^a-z]|$)/.test(_)&&(s.thresholds.high=l);continue}if(l.startsWith("binary_sensor.")){(p.is_active_now!==void 0||p.duration_hours!==void 0||/(in_cheapest_window|cheapest_window|best_window|billigste_vindue)/.test(_))&&!s.inCheapestWindowEntity&&(s.inCheapestWindowEntity=l);continue}if(!l.startsWith("sensor."))continue;if(!s.priceLevelEntity&&(g==="enum"&&/(price_level|level|niveau|tier)/.test(_)||p.low_threshold!==void 0&&p.high_threshold!==void 0||g==="enum"&&Ks.has(m))){s.priceLevelEntity=l;continue}if(!s.cheapestWindowEntity&&(p.average_price!==void 0&&p.duration_hours!==void 0||/(cheapest_window|best_window|billigste_vindue)/.test(_))){s.cheapestWindowEntity=l;continue}let S=/(remaining|rest|tilbage)/.test(_),x=/(tomorrow|i_morgen|imorgen)/.test(_),L=/(today|i_dag|idag)/.test(_),T=/(lowest|min|lavest|billigst)/.test(_),k=/(highest|max|højest|dyrest)/.test(_);S&&T&&!x&&!s.remainingLowestEntity?s.remainingLowestEntity=l:x&&T&&!s.tomorrowLowestEntity?s.tomorrowLowestEntity=l:x&&k&&!s.tomorrowHighestEntity?s.tomorrowHighestEntity=l:L&&T&&!S&&!x&&!s.todayLowestEntity?s.todayLowestEntity=l:L&&k&&!x&&!s.todayHighestEntity&&(s.todayHighestEntity=l)}return s}function jt(i,e,t){return e&&i?.states?.[e]?e:t&&i?.states?.[t]?t:null}function Et(i,e={}){let t=e?.energy||{},n=Array.isArray(t.related_entities)?t.related_entities.filter(y=>!!(y&&i?.states?.[y])):[];if(!i?.states)return{priceEntity:null,deviceId:null,hasPriceSeries:!1,priceLevelEntity:null,remainingLowestEntity:null,todayLowestEntity:null,todayHighestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null},thresholdItems:[],relatedEntities:n};let r=null;if(t.price_entity&&i.states[t.price_entity])r=t.price_entity;else{let y=0,_=null;for(let w of Object.keys(i.states)){if(!w.startsWith("sensor.")||!ma(i,w,e,!1))continue;let v=Xs(i,w);(v>y||v===y&&v>0&&_&&w.localeCompare(_)<0)&&(y=v,_=w)}y>=35&&(r=_)}let a=Bn(i,r,e),o=r?i.states[r]:null,s=Ys(o),l=jt(i,t.price_level_entity,a.priceLevelEntity),d=jt(i,t.remaining_lowest_entity,a.remainingLowestEntity),c=jt(i,t.today_lowest_entity,a.todayLowestEntity),h=jt(i,t.today_highest_entity,a.todayHighestEntity),u=jt(i,t.tomorrow_lowest_entity,a.tomorrowLowestEntity),p=jt(i,t.tomorrow_highest_entity,a.tomorrowHighestEntity),m=jt(i,t.cheapest_window_entity,a.cheapestWindowEntity),g=jt(i,t.in_cheapest_window_entity,a.inCheapestWindowEntity),b=Array.isArray(t.threshold_entities)?t.threshold_entities.filter(y=>{let _=typeof y=="string"?y:y?.entity;return!!(_&&i.states[_])}):[];return b.length===0&&(b=[],a.thresholds.low&&i.states[a.thresholds.low]&&b.push({entity:a.thresholds.low,tier:"low",color:"green"}),a.thresholds.medium&&i.states[a.thresholds.medium]&&b.push({entity:a.thresholds.medium,tier:"medium",color:"amber"}),a.thresholds.high&&i.states[a.thresholds.high]&&b.push({entity:a.thresholds.high,tier:"high",color:"red"})),{priceEntity:r,deviceId:a.deviceId,hasPriceSeries:s,priceLevelEntity:l,remainingLowestEntity:d,todayLowestEntity:c,todayHighestEntity:h,tomorrowLowestEntity:u,tomorrowHighestEntity:p,cheapestWindowEntity:m,inCheapestWindowEntity:g,thresholds:a.thresholds,thresholdItems:b,relatedEntities:n}}var Fn={da:{"card.default_title":"Elpriser","status.unavailable":"Ingen elprisdata tilg\xE6ngelig","status.now":"Nu","status.today":"I dag","status.tomorrow":"I morgen","status.both_days":"48 timer","status.tomorrow_pending":"Morgendagens priser frigives ca. kl. 13:00","view.chart":"Graf","view.timeline":"Tidslinje","tier.low":"Billig","tier.medium":"Normal","tier.high":"Dyr","tier.extreme":"Ekstremt dyr","kpi.lowest":"Laveste","kpi.highest":"H\xF8jeste","kpi.remaining_lowest":"Billigst tilbage","kpi.average":"Gennemsnit","planner.label":"Bedste tidspunkt","planner.badge":"Bedste","planner.active_now":"Aktiv nu","planner.average_prefix":"snit","planner.no_window":"Ikke nok kommende timer","breakdown.title":"Prisopdeling nu","breakdown.spot":"Spotpris","breakdown.grid_tariff":"Nettarif","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Elafgift","breakdown.surcharge":"Till\xE6g","breakdown.vat_included":"Inkl. moms","breakdown.vat_excluded":"Ekskl. moms","inspect.lowest_tag":"Dagens laveste","inspect.highest_tag":"Dagens h\xF8jeste","inspect.best_window_tag":"Bedste vindue","inspect.period_tag":"Valgt periode","inspect.reset_now":"Tilbage til nu","legend.cheap":"Billig","legend.medium":"Normal","legend.expensive":"Dyr","legend.extreme":"Ekstrem spids","blocks.upcoming_title":"Prisperioder","unit.hour_short":"t","unit.currency_per_kwh":"kr./kWh"},en:{"card.default_title":"Energy prices","status.unavailable":"No electricity price data available","status.now":"Now","status.today":"Today","status.tomorrow":"Tomorrow","status.both_days":"48 hours","status.tomorrow_pending":"Tomorrow's prices are usually published around 13:00","view.chart":"Chart","view.timeline":"Timeline","tier.low":"Cheap","tier.medium":"Normal","tier.high":"Expensive","tier.extreme":"Extreme peak","kpi.lowest":"Lowest","kpi.highest":"Highest","kpi.remaining_lowest":"Lowest remaining","kpi.average":"Average","planner.label":"Best time window","planner.badge":"Best","planner.active_now":"Active now","planner.average_prefix":"avg","planner.no_window":"Not enough upcoming hours","breakdown.title":"Current price breakdown","breakdown.spot":"Spot price","breakdown.grid_tariff":"Grid tariff","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Electricity tax","breakdown.surcharge":"Surcharge","breakdown.vat_included":"Incl. VAT","breakdown.vat_excluded":"Excl. VAT","inspect.lowest_tag":"Daily lowest","inspect.highest_tag":"Daily highest","inspect.best_window_tag":"Best window","inspect.period_tag":"Selected period","inspect.reset_now":"Back to now","legend.cheap":"Cheap","legend.medium":"Normal","legend.expensive":"Expensive","legend.extreme":"Extreme peak","blocks.upcoming_title":"Price periods","unit.hour_short":"h","unit.currency_per_kwh":"DKK/kWh"}},Qs={entity:"Energy price sensor",title:"Card title (optional)",default_view:"Default view",default_range:"Default time range",default_window_hours:"Default best window duration (hours)",currency_suffix:"Currency unit override (optional)",display_language:"Display language",low_ratio:"Relative low price threshold ratio",high_ratio:"Relative high price threshold ratio",absolute_low_entity:"Absolute low price helper entity (always cheap)",absolute_low_price:"Absolute low price static fallback",absolute_medium_entity:"Absolute medium price helper entity (at least medium)",absolute_medium_price:"Absolute medium price static fallback",absolute_high_entity:"Absolute high price helper entity (always expensive)",absolute_high_price:"Absolute high price static fallback",show_threshold_lines:"Show horizontal threshold lines on chart",show_extreme_labels:"Show min and max price labels on chart",show_kpis:"Show lowest and highest summary tiles",show_planner:"Show best time window planner",show_breakdown:"Show current price breakdown (when available)",show_periods:"Show price period chips",show_legend:"Show color legend"};function Oi(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Js(i,e){let n=(i?.display_language&&i.display_language!=="auto"?i.display_language:i?.language)||e?.language||e?.locale?.language||"en";return String(n).split("-")[0].toLowerCase()}function Zs(i,e){return e?.locale?.language?e.locale.language:i==="da"?"da-DK":"en-GB"}function ne(i,e){return(Fn[e]||Fn.en)[i]||Fn.en[i]||i}function Me(i,e,t){if(typeof i!="number"||Number.isNaN(i))return"--";let n=Zs(e,t);return i.toLocaleString(n,{minimumFractionDigits:2,maximumFractionDigits:2})}function _t(i){return String(i).padStart(2,"0")}function si(i,e){let t=new Date(i.getTime()+e*60*1e3);return`${_t(i.getHours())}:${_t(i.getMinutes())} - ${_t(t.getHours())}:${_t(t.getMinutes())}`}function el(i,e){return`${_t(i.getHours())}:${_t(i.getMinutes())} - ${_t(e.getHours())}:${_t(e.getMinutes())}`}function Ht(i){return`${_t(i.getHours())}:${_t(i.getMinutes())}`}function yi(i,e){return i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate()}function li(i,e,t){return yi(i,e)?ne("status.today",t):ne("status.tomorrow",t)}var zn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._viewMode="chart",this._rangeMode="both",this._windowHours=2,this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._hasLoadedPreferences=!1,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._lastStateSignature=null,this._renderContext=null,this._chartGeometry=null,this._refreshTimerId=null}connectedCallback(){this._startMinuteRefreshTimer()}disconnectedCallback(){this._stopMinuteRefreshTimer()}_startMinuteRefreshTimer(){this._stopMinuteRefreshTimer(),this._refreshTimerId=window.setInterval(()=>{if(!this._hass)return;let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())},6e4)}_stopMinuteRefreshTimer(){this._refreshTimerId!==null&&(window.clearInterval(this._refreshTimerId),this._refreshTimerId=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:[{domain:"sensor"}]}}},{name:"title",selector:{text:{}}},{type:"expandable",title:"Defaults",icon:"mdi:tune",flatten:!0,schema:[{name:"default_view",selector:{select:{mode:"dropdown",options:[{label:"Chart",value:"chart"},{label:"Timeline",value:"timeline"}]}}},{name:"default_range",selector:{select:{mode:"dropdown",options:[{label:"Today",value:"today"},{label:"Tomorrow",value:"tomorrow"},{label:"48 hours",value:"both"}]}}},{name:"default_window_hours",selector:{number:{min:1,max:4,step:1,mode:"slider",unit_of_measurement:"h"}}},{name:"currency_suffix",selector:{text:{}}},{name:"display_language",selector:{select:{mode:"dropdown",options:[{label:"Automatic (Home Assistant language)",value:"auto"},{label:"Danish",value:"da"},{label:"English",value:"en"}]}}}]},{type:"expandable",title:"Price thresholds",icon:"mdi:cash-multiple",flatten:!0,schema:[{name:"low_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"high_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"absolute_low_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_low_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_medium_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_medium_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_high_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_high_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}}]},{type:"expandable",title:"Display options",icon:"mdi:eye-outline",flatten:!0,schema:[{name:"show_threshold_lines",selector:{boolean:{}}},{name:"show_extreme_labels",selector:{boolean:{}}},{name:"show_kpis",selector:{boolean:{}}},{name:"show_planner",selector:{boolean:{}}},{name:"show_breakdown",selector:{boolean:{}}},{name:"show_periods",selector:{boolean:{}}},{name:"show_legend",selector:{boolean:{}}}]}],computeLabel:e=>Qs[e.name]||e.name}}static getStubConfig(e,t=[]){let n=e?.states||{},r=Et(e),o={entity:r.priceEntity||t.find(c=>{if(!c.startsWith("sensor."))return!1;let h=n[c]?.attributes||{};return Array.isArray(h.raw_today)||Array.isArray(h.today)||Array.isArray(h.prices)})||t.find(c=>/^sensor\.(danish_energy_prices|energi_data_service|nordpool|tibber|epex|stromligning)/.test(c))||"sensor.danish_energy_prices_current_price",default_view:"chart",default_range:"both",default_window_hours:2,show_threshold_lines:!0,show_extreme_labels:!0,show_kpis:!0,show_planner:!0,show_breakdown:!0,show_periods:!0,show_legend:!0},s=r.thresholds.low||(n["input_number.energy_price_threshold_low"]?"input_number.energy_price_threshold_low":null),l=r.thresholds.medium||(n["input_number.energy_price_threshold_medium"]?"input_number.energy_price_threshold_medium":null),d=r.thresholds.high||(n["input_number.energy_price_threshold_high"]?"input_number.energy_price_threshold_high":null);return s&&(o.absolute_low_entity=s),l&&(o.absolute_medium_entity=l),d&&(o.absolute_high_entity=d),o}setConfig(e){if(!e||!e.entity)throw new Error("Please specify an energy price sensor entity.");let t=this._config||{},n=t.entity!==e.entity,r={entity:e.entity,title:e.title||"",display_language:e.display_language||"auto",default_view:e.default_view==="timeline"?"timeline":"chart",default_range:["today","tomorrow","both"].includes(e.default_range)?e.default_range:"both",default_window_hours:[1,2,3,4].includes(Number(e.default_window_hours))?Number(e.default_window_hours):2,has_explicit_window_hours:[1,2,3,4].includes(Number(e.default_window_hours)),low_ratio:typeof e.low_ratio=="number"?e.low_ratio:.25,high_ratio:typeof e.high_ratio=="number"?e.high_ratio:.66,absolute_low_entity:e.absolute_low_entity||"",absolute_medium_entity:e.absolute_medium_entity||"",absolute_high_entity:e.absolute_high_entity||"",price_level_entity:e.price_level_entity||"",cheapest_window_entity:e.cheapest_window_entity||"",in_cheapest_window_entity:e.in_cheapest_window_entity||"",absolute_low_price:typeof e.absolute_low_price=="number"?e.absolute_low_price:null,absolute_medium_price:typeof e.absolute_medium_price=="number"?e.absolute_medium_price:null,absolute_high_price:typeof e.absolute_high_price=="number"?e.absolute_high_price:null,currency_suffix:e.currency_suffix||"",show_threshold_lines:e.show_threshold_lines!==!1,show_extreme_labels:e.show_extreme_labels!==!1,show_kpis:e.show_kpis!==!1,show_planner:e.show_planner!==!1,show_breakdown:e.show_breakdown!==!1,show_periods:e.show_periods!==!1,show_legend:e.show_legend!==!1};this._config=r,!this._hasLoadedPreferences||n?(this._viewMode=r.default_view,this._rangeMode=r.default_range,this._windowHours=r.default_window_hours,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._loadPreferences(),this._hasLoadedPreferences=!0):(t.default_view!==r.default_view&&(this._viewMode=r.default_view),t.default_range!==r.default_range&&(this._rangeMode=r.default_range),t.default_window_hours!==r.default_window_hours&&(this._windowHours=r.default_window_hours)),this._lastStateSignature=null,this._hass&&this._render()}_storageKey(){return`mj_energy_price_card_prefs:${this._config?.entity||"default"}`}_loadPreferences(){try{let e=window.localStorage?.getItem(this._storageKey());if(!e)return;let t=JSON.parse(e);t&&typeof t=="object"&&((t.viewMode==="chart"||t.viewMode==="timeline")&&(this._viewMode=t.viewMode),["today","tomorrow","both"].includes(t.rangeMode)&&(this._rangeMode=t.rangeMode),[1,2,3,4].includes(Number(t.windowHours))&&(this._windowHours=Number(t.windowHours),this._hasStoredWindowHours=!0))}catch{}}_savePreferences(){try{window.localStorage?.setItem(this._storageKey(),JSON.stringify({viewMode:this._viewMode,rangeMode:this._rangeMode,windowHours:this._windowHours}))}catch{}}set hass(e){this._hass=e;let t=this._computeStateSignature();t!==this._lastStateSignature&&(this._lastStateSignature=t,this._render())}getCardSize(){return 7}getGridOptions(){return{columns:12,min_columns:6}}_resolveLinkedEntities(){let e=this._hass?.states||{},t=Bn(this._hass,this._config?.entity),n=(r,a)=>r&&e[r]?r:a&&e[a]?a:"";return{lowEntity:n(this._config?.absolute_low_entity,t.thresholds.low),mediumEntity:n(this._config?.absolute_medium_entity,t.thresholds.medium),highEntity:n(this._config?.absolute_high_entity,t.thresholds.high),priceLevelEntity:n(this._config?.price_level_entity,t.priceLevelEntity),cheapestWindowEntity:n(this._config?.cheapest_window_entity,t.cheapestWindowEntity),inCheapestWindowEntity:n(this._config?.in_cheapest_window_entity,t.inCheapestWindowEntity)}}_computeStateSignature(){if(!this._hass||!this._config.entity)return"";let e=this._hass.states[this._config.entity],t=e?.attributes||{},n=this._resolveLinkedEntities(),r=n.lowEntity?this._hass.states[n.lowEntity]?.state:"",a=n.mediumEntity?this._hass.states[n.mediumEntity]?.state:"",o=n.highEntity?this._hass.states[n.highEntity]?.state:"",s=n.priceLevelEntity?this._hass.states[n.priceLevelEntity]?.state:"",l=n.inCheapestWindowEntity?this._hass.states[n.inCheapestWindowEntity]?.state:"",d=n.cheapestWindowEntity?`${this._hass.states[n.cheapestWindowEntity]?.state}:${this._hass.states[n.cheapestWindowEntity]?.attributes?.time_window||""}`:"",c=Math.floor(Date.now()/6e4);return[e?.state,e?.last_updated,t.tomorrow_valid,t.spot_price,t.grid_tariff,t.system_tariff,t.transmission_tariff,t.electricity_tax,t.supplier_surcharge,r,a,o,s,l,d,this._hass.language,c].join("|")}_resolveThreshold(e,t,n,r){if(e&&this._hass?.states?.[e]){let o=Number(this._hass.states[e].state);if(!Number.isNaN(o)&&Number.isFinite(o))return o}let a=this._config[t];if(typeof a=="number"&&!Number.isNaN(a))return a;if(r&&n&&this._hass?.states?.[r]){let o=Number(this._hass.states[r].attributes?.[n]);if(this._hass.states[r].attributes?.[n]!=null&&!Number.isNaN(o)&&Number.isFinite(o))return o}return null}_parseRawEntries(e){if(!Array.isArray(e)||!e.length)return[];let t=e.map(r=>{if(!r||typeof r!="object")return null;let a=r.hour??r.start??r.startsAt??r.starts_at??r.start_time??r.time,o=r.price??r.value??r.total??r.price_per_kwh,s=new Date(a),l=Number(o);return Number.isNaN(s.getTime())||Number.isNaN(l)?null:{start:s,price:l}}).filter(Boolean).sort((r,a)=>r.start.getTime()-a.start.getTime()),n=t.length>=2?Math.max(15,Math.round((t[1].start.getTime()-t[0].start.getTime())/6e4)):60;return t.map(r=>({...r,intervalMinutes:n,key:r.start.toISOString()}))}_parseFlatPriceList(e,t){if(!Array.isArray(e)||!e.length)return[];let n=new Date,r=new Date(n.getFullYear(),n.getMonth(),n.getDate()+t,0,0,0,0),a=e.length>=92?15:60;return e.map((o,s)=>{let l=Number(o);if(Number.isNaN(l))return null;let d=new Date(r.getTime()+s*a*6e4);return{start:d,price:l,dayOffset:t,intervalMinutes:a,key:d.toISOString()}}).filter(Boolean)}_extractDayDatasets(e){let t=new Date,n=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),r=[],a=[];if(Array.isArray(e.raw_today)&&e.raw_today.length?r=this._parseRawEntries(e.raw_today).map(s=>({...s,dayOffset:0})):Array.isArray(e.today)&&e.today.length&&(r=this._parseFlatPriceList(e.today,0)),(e.tomorrow_valid===void 0?!0:!!e.tomorrow_valid)&&(Array.isArray(e.raw_tomorrow)&&e.raw_tomorrow.length?a=this._parseRawEntries(e.raw_tomorrow).map(s=>({...s,dayOffset:1})):Array.isArray(e.tomorrow)&&e.tomorrow.length&&(a=this._parseFlatPriceList(e.tomorrow,1))),!r.length){let s=Array.isArray(e.prices)?e.prices:Array.isArray(e.data)?e.data:null;if(s&&s.length){let l=this._parseRawEntries(s);r=l.filter(d=>yi(d.start,t)).map(d=>({...d,dayOffset:0})),a=l.filter(d=>yi(d.start,n)).map(d=>({...d,dayOffset:1}))}}return{todayRawSlots:r,tomorrowRawSlots:a,hasTomorrow:a.length>0}}_classifyDaySlots(e,t){if(!e.length)return{slots:[],minSlot:null,maxSlot:null,averagePrice:null,isExtremeDay:!1};let n=e[0],r=e[0],a=0;for(let c of e)a+=c.price,c.price<n.price&&(n=c),c.price>r.price&&(r=c);let o=a/e.length,s=r.price-n.price,l=t.high!==null&&n.price>=t.high&&r.price>=t.high,d=e.map(c=>{let h=c.key===n.key,u=c.key===r.key,p="medium";if(l&&u)p="extreme";else if(t.low!==null&&c.price<=t.low)p="low";else if(t.high!==null&&c.price>=t.high)p="high";else{let m=s>0?(c.price-n.price)/s:0;m<=this._config.low_ratio?p="low":m<=this._config.high_ratio?p="medium":p="high",t.medium!==null&&c.price>=t.medium&&p==="low"&&(p="medium")}return{...c,tier:p,isLowest:h,isHighest:u}});return{slots:d,minSlot:d.find(c=>c.isLowest)||d[0],maxSlot:d.find(c=>c.isHighest)||d[0],averagePrice:o,isExtremeDay:l}}_findBestUpcomingWindow(e,t,n){let r=t>0?e.filter(m=>m.start.getTime()+m.intervalMinutes*6e4>t):e;if(!r.length)return null;let a=r[0].intervalMinutes||60,o=Math.max(1,Math.round(n*60/a));if(r.length<o)return null;let s=-1,l=1/0;for(let m=0;m<=r.length-o;m+=1){let g=0,f=!0;for(let y=0;y<o;y+=1){let _=r[m+y];if(g+=_.price,y>0){let w=r[m+y-1],v=w.intervalMinutes*6e4,S=_.start.getTime()-w.start.getTime();if(Math.abs(S-v)>6e4){f=!1;break}}}if(!f)continue;let b=g/o;b<l&&(l=b,s=m)}if(s<0)return null;let d=r.slice(s,s+o),c=d[0],h=d[d.length-1],u=new Date(h.start.getTime()+h.intervalMinutes*6e4),p=d.map(m=>m.price);return{id:"best_window",kind:"best_window",tier:c.tier,dayOffset:c.dayOffset,start:c.start,end:u,averagePrice:l,minPrice:Math.min(...p),maxPrice:Math.max(...p),slots:d,keys:new Set(d.map(m=>m.key)),firstKey:c.key}}_groupUpcomingPeriods(e,t){let n=t>0?e.filter(a=>a.start.getTime()+a.intervalMinutes*6e4>t):e;if(!n.length)return[];let r=[];for(let a of n){let o=r[r.length-1];o&&o.tier===a.tier&&o.dayOffset===a.dayOffset?(o.slots.push(a),o.end=new Date(a.start.getTime()+a.intervalMinutes*6e4),o.priceSum+=a.price,o.minPrice=Math.min(o.minPrice,a.price),o.maxPrice=Math.max(o.maxPrice,a.price)):r.push({tier:a.tier,dayOffset:a.dayOffset,start:a.start,end:new Date(a.start.getTime()+a.intervalMinutes*6e4),slots:[a],priceSum:a.price,minPrice:a.price,maxPrice:a.price})}return r.slice(0,8).map(a=>({...a,id:`period:${a.start.toISOString()}:${a.end.toISOString()}`,kind:"period",averagePrice:a.priceSum/a.slots.length,keys:new Set(a.slots.map(o=>o.key))}))}_tierColorCss(e){switch(e){case"low":return"var(--energy-tier-low, var(--success-color, #43a047))";case"medium":return"var(--energy-tier-medium, var(--warning-color, #ffa600))";case"high":return"var(--energy-tier-high, var(--error-color, #db4437))";case"extreme":return"var(--energy-tier-extreme, #c026d3)";default:return"var(--primary-color)"}}_computeIndexSpanForKeys(e,t){if(!t||!t.size||!e.length)return null;let n=-1,r=-1;return e.forEach((a,o)=>{t.has(a.key)&&(n===-1&&(n=o),r=o)}),n===-1?null:{startIndex:n,endIndex:r}}_renderChartSvg(e,t,n,r,a,o,s,l){let b=e.map(A=>A.price),y=Math.min(...b,0),_=Math.max(...b,.5),w=y<0?Math.floor(y*2)/2:0,v=Math.ceil((_+.35)*2)/2,S=Math.max(.5,v-w),x=A=>216-(A-w)/S*174,L=x(0),T=4,k=[];for(let A=0;A<=T;A+=1){let D=w+S*A/T,j=x(D);k.push(`
        <line x1="42" y1="${j.toFixed(1)}" x2="600" y2="${j.toFixed(1)}" class="grid-line ${Math.abs(D)<.001?"zero-line":""}" />
        <text x="36" y="${(j+3.5).toFixed(1)}" text-anchor="end" class="axis-label">${Me(D,s,this._hass)}</text>
      `)}let M=[];this._config.show_threshold_lines&&o&&[{value:o.low,tier:"low"},{value:o.medium,tier:"medium"},{value:o.high,tier:"high"}].forEach(D=>{if(typeof D.value=="number"&&D.value>=w&&D.value<=v){let j=x(D.value),Z=this._tierColorCss(D.tier);M.push(`
            <line
              x1="42"
              y1="${j.toFixed(1)}"
              x2="600"
              y2="${j.toFixed(1)}"
              stroke="${Z}"
              class="threshold-line"
            />
            <text
              x="604"
              y="${(j+3.2).toFixed(1)}"
              fill="${Z}"
              class="threshold-label"
            >${Me(D.value,s,this._hass)}</text>
          `)}});let P=e.length,E=558/Math.max(1,P),I=P>96?.4:P>48?.8:P>36?1.5:P>24?2.5:4,O=Math.max(1.2,E-I);this._chartGeometry={svgWidth:640,paddingLeft:42,paddingRight:40,plotWidth:558,slotCount:P};let R="",q="",H=null;for(let A=1;A<e.length;A+=1)if(e[A].dayOffset!==e[A-1].dayOffset){H=42+A*E;let D=600-H;R=`
          <rect
            x="${H.toFixed(1)}"
            y="42"
            width="${Math.max(0,D).toFixed(1)}"
            height="174"
            class="tomorrow-shade"
          />
        `,q=`
          <line x1="${H.toFixed(1)}" y1="32" x2="${H.toFixed(1)}" y2="216" class="midnight-line" />
          <text x="${(H+6).toFixed(1)}" y="12" class="day-divider-label">${ne("status.tomorrow",s)}</text>
        `;break}let J="",Q=this._computeIndexSpanForKeys(e,n?.keys),U=null;if(Q&&this._config.show_planner){let A=42+Q.startIndex*E,D=(Q.endIndex-Q.startIndex+1)*E,j=Math.min(578,Math.max(64,A+D/2));H!==null&&Math.abs(j-(H+26))<36&&(j=A+D/2),U=j,J=`
        <g class="best-window-overlay">
          <rect
            x="${A.toFixed(1)}"
            y="42"
            width="${D.toFixed(1)}"
            height="174"
            rx="4"
            class="best-window-band"
          />
          <rect
            x="${A.toFixed(1)}"
            y="42"
            width="${D.toFixed(1)}"
            height="3.5"
            rx="1.5"
            class="best-window-cap"
          />
          <text
            x="${j.toFixed(1)}"
            y="${24 .toFixed(1)}"
            text-anchor="middle"
            class="best-window-label"
          >${ne("planner.badge",s)}</text>
        </g>
      `}let K="",ue=r?.keys||null,B=this._computeIndexSpanForKeys(e,ue);if(B&&r){let A=42+B.startIndex*E,D=(B.endIndex-B.startIndex+1)*E,j=r.kind==="best_window"?"var(--primary-color)":this._tierColorCss(r.tier);K=`
        <g class="selected-period-group">
          <rect
            x="${A.toFixed(1)}"
            y="42"
            width="${D.toFixed(1)}"
            height="174"
            rx="5"
            fill="${j}"
            stroke="${j}"
            class="selected-period-band"
          />
          <rect
            x="${A.toFixed(1)}"
            y="42"
            width="${D.toFixed(1)}"
            height="4"
            rx="2"
            fill="${j}"
            class="selected-period-cap"
          />
        </g>
      `}let C=[],X=[],te=[],le=[],ke="",ve=null,z=e.reduce((A,D)=>A+(D.intervalMinutes||60)/60,0),me=z>36?6:z>24?4:3,ge=!!(ue&&ue.size);e.forEach((A,D)=>{let j=A.start.getTime(),Z=j+A.intervalMinutes*6e4,pe=Z<=t,be=j<=t&&t<Z,Y=!ge&&!!a&&A.key===a,ie=ge&&ue.has(A.key),re=ge&&!ue.has(A.key),Te=42+D*E+I/2,Be=42+(D+.5)*E;Y&&(ve=Be);let rt=x(A.price),Se=Math.min(rt,L),lt=Math.max(2,Math.abs(L-rt)),pt=Math.min(4,O/2,lt/2);if(C.push(`
        <g class="bar-group" data-slot-key="${A.key}" tabindex="0" role="button" aria-label="${si(A.start,A.intervalMinutes)} ${Me(A.price,s,this._hass)}">
          <title>${si(A.start,A.intervalMinutes)} \xB7 ${Me(A.price,s,this._hass)} ${l} (${ne(`tier.${A.tier}`,s)})</title>
          <rect x="${(42+D*E).toFixed(1)}" y="42" width="${E.toFixed(1)}" height="174" fill="transparent" />
          <rect
            data-bar-key="${A.key}"
            data-center-x="${Be.toFixed(1)}"
            x="${Te.toFixed(1)}"
            y="${Se.toFixed(1)}"
            width="${O.toFixed(1)}"
            height="${lt.toFixed(1)}"
            rx="${pt.toFixed(1)}"
            fill="${this._tierColorCss(A.tier)}"
            class="price-bar ${pe?"is-past":""} ${Y?"is-selected":""} ${be?"is-current":""} ${ie?"is-period-active":""} ${re?"is-period-dimmed":""}"
          />
        </g>
      `),be){let ct=Math.min(1,Math.max(0,(t-j)/(Z-j))),at=42+(D+ct)*E;ke=`
          <line x1="${at.toFixed(1)}" y1="36" x2="${at.toFixed(1)}" y2="216" class="now-line" />
          <circle cx="${at.toFixed(1)}" cy="${36 .toFixed(1)}" r="3.5" class="now-dot" />
        `}if(A.isLowest||A.isHighest){let ct=Math.max(47,Se-5),at=Me(A.price,s,this._hass),oe=Math.min(586,Math.max(56,Be)),_e=Math.max(37,ct-7);for(let Ie of le)Math.abs(Ie.x-oe)<34&&Math.abs(Ie.y-_e)<12&&(_e=Math.max(12,Ie.y-12));U!==null&&Math.abs(U-oe)<34&&Math.abs(24-_e)<11&&(_e=Math.min(38,ct-6)),le.push({x:oe,y:_e}),te.push(`
          <circle cx="${Be.toFixed(1)}" cy="${ct.toFixed(1)}" r="3" fill="${this._tierColorCss(A.tier)}" class="extreme-marker" />
          ${this._config.show_extreme_labels?`<text x="${oe.toFixed(1)}" y="${_e.toFixed(1)}" text-anchor="middle" fill="${this._tierColorCss(A.tier)}" class="extreme-value-label">${at}</text>`:""}
        `)}A.start.getMinutes()===0&&A.start.getHours()%me===0&&X.push(`
          <text x="${Be.toFixed(1)}" y="236" text-anchor="middle" class="axis-label">${_t(A.start.getHours())}</text>
        `)});let ye=!ge&&!!this._selectedSlotKey&&ve!==null,he=ve!==null?ve.toFixed(1):42,ae=`
      <line
        x1="${he}"
        y1="36"
        x2="${he}"
        y2="216"
        class="scrub-line ${ye?"":"is-hidden"}"
      />
    `;return`
      <svg viewBox="0 0 640 244" class="price-svg" preserveAspectRatio="none">
        ${R}
        ${k.join("")}
        ${J}
        ${K}
        ${M.join("")}
        ${q}
        ${C.join("")}
        ${ke}
        ${ae}
        ${te.join("")}
        ${X.join("")}
      </svg>
    `}_renderTimelineRow(e,t,n,r,a,o,s){if(!t||!t.slots.length)return"";let l=!!(a&&a.size),d=t.slots.map(h=>{let u=h.start.getTime(),p=u+h.intervalMinutes*6e4,m=p<=n,g=u<=n&&n<p,f=!l&&!!o&&h.key===o,b=this._config.show_planner&&r&&r.has(h.key),y=l&&a.has(h.key),_=l&&!a.has(h.key);return`
          <div
            class="timeline-segment ${m?"is-past":""} ${g?"is-current":""} ${f?"is-selected":""} ${b?"is-best-window":""} ${y?"is-period-active":""} ${_?"is-period-dimmed":""}"
            data-slot-key="${h.key}"
            style="background-color: ${this._tierColorCss(h.tier)};"
            title="${si(h.start,h.intervalMinutes)} \xB7 ${Me(h.price,s,this._hass)}"
            aria-label="${si(h.start,h.intervalMinutes)} ${Me(h.price,s,this._hass)}"
          >
            ${h.isLowest?'<span class="segment-pin pin-low"></span>':""}
            ${h.isHighest?'<span class="segment-pin pin-high"></span>':""}
          </div>
        `}).join(""),c=["00","03","06","09","12","15","18","21","24"].map(h=>`<span>${h}</span>`).join("");return`
      <div class="timeline-day">
        <div class="timeline-day-header">
          <span class="timeline-day-title">${e}</span>
          <span class="timeline-day-range">
            ${Me(t.minSlot.price,s,this._hass)} \u2013 ${Me(t.maxSlot.price,s,this._hass)}
          </span>
        </div>
        <div class="timeline-ribbon" data-day-offset="${t.slots[0].dayOffset}">${d}</div>
        <div class="timeline-ticks">${c}</div>
      </div>
    `}_buildInspectBarHtml(e,t=null){let n=this._renderContext;if(!n)return"";let{currentSlot:r,bestWindow:a,language:o,currencySuffix:s,nowDate:l}=n;if(t){let u=li(t.start,l,o),m=!yi(t.start,new Date(t.end.getTime()-1e3))?`${u} ${Ht(t.start)} - ${li(new Date(t.end.getTime()-1e3),l,o)} ${Ht(t.end)}`:`${u} ${el(t.start,t.end)}`,g=t.kind==="best_window"?"var(--primary-color)":this._tierColorCss(t.tier),f=t.kind==="best_window"?ne("inspect.best_window_tag",o):ne(`tier.${t.tier}`,o),b=t.slots.length>1?`(${Me(t.minPrice,o,this._hass)} \u2013 ${Me(t.maxPrice,o,this._hass)})`:"";return`
        <div class="inspect-main">
          <span class="inspect-dot" style="background-color: ${g};"></span>
          <span class="inspect-time">${m}</span>
          <span class="inspect-price">${ne("planner.average_prefix",o)} ${Me(t.averagePrice,o,this._hass)} ${s}</span>
          ${b?`<span class="inspect-range">${b}</span>`:""}
          <span class="inspect-tag">${f}</span>
        </div>
        <button type="button" class="reset-btn" data-reset-now="true">${ne("inspect.reset_now",o)}</button>
      `}if(!e)return"";let d=!!this._selectedSlotKey,c=li(e.start,l,o),h=[];return e.isLowest&&h.push(ne("inspect.lowest_tag",o)),e.isHighest&&h.push(ne("inspect.highest_tag",o)),this._config.show_planner&&a?.keys?.has(e.key)&&h.push(ne("inspect.best_window_tag",o)),`
      <div class="inspect-main">
        <span class="inspect-dot" style="background-color: ${this._tierColorCss(e.tier)};"></span>
        <span class="inspect-time">${c} ${si(e.start,e.intervalMinutes)}</span>
        <span class="inspect-price">${Me(e.price,o,this._hass)} ${s}</span>
        ${h.map(u=>`<span class="inspect-tag">${u}</span>`).join("")}
      </div>
      ${d?`<button type="button" class="reset-btn" data-reset-now="true">${ne("inspect.reset_now",o)}</button>`:""}
    `}_clearPeriodHighlightInDom(){let e=this.shadowRoot;if(!e)return;this._selectedPeriodId=null;let t=e.querySelector(".selected-period-group");t&&t.remove(),e.querySelectorAll(".is-period-active, .is-period-dimmed").forEach(n=>{n.classList.remove("is-period-active","is-period-dimmed")}),e.querySelectorAll(".period-chip.active, .planner-bar.active, .kpi-tile.active").forEach(n=>{n.classList.remove("active")})}_updateSelectionDom(e,{lock:t=!0}={}){let n=this.shadowRoot,r=this._renderContext;if(!n||!r)return;this._selectedPeriodId&&this._clearPeriodHighlightInDom(),this._selectedSlotKey=e,t&&(this._lockedSlotKey=e);let a=!!e,o=e&&(r.visibleSlots.find(c=>c.key===e)||r.allSlots.find(c=>c.key===e))||r.defaultSlot;if(!o)return;let s=n.querySelector("[data-inspect-bar]");if(s){s.innerHTML=this._buildInspectBarHtml(o,null);let c=s.querySelector("[data-reset-now]");c&&c.addEventListener("click",()=>{this._updateSelectionDom(null,{lock:!0})})}let l=null;n.querySelectorAll("[data-bar-key]").forEach(c=>{let h=a&&c.getAttribute("data-bar-key")===o.key;c.classList.toggle("is-selected",h),h&&(l=c.getAttribute("data-center-x"))});let d=n.querySelector(".scrub-line");d&&(a&&l!==null?(d.setAttribute("x1",l),d.setAttribute("x2",l),d.classList.remove("is-hidden")):d.classList.add("is-hidden")),n.querySelectorAll(".timeline-segment").forEach(c=>{let h=a&&c.getAttribute("data-slot-key")===o.key;c.classList.toggle("is-selected",h)}),n.querySelectorAll(".kpi-tile[data-slot-key]").forEach(c=>{let h=a&&c.getAttribute("data-slot-key")===o.key;c.classList.toggle("active",h)})}_render(){try{this._renderInternal()}catch(e){this.shadowRoot&&(this.shadowRoot.innerHTML=`
          <ha-card>
            <div style="padding: 16px; color: var(--error-color, #db4437); font-size: 13px;">
              Energy price card render error: ${String(e?.message||e)}
            </div>
          </ha-card>
        `)}}_renderPriceBreakdown(e,t,n){if(!this._config.show_breakdown||!e||typeof e!="object")return"";let r=_=>{if(_==null||_==="")return null;let w=Number(_);return Number.isNaN(w)||!Number.isFinite(w)?null:w},a=r(e.spot_price),o=r(e.grid_tariff),s=r(e.system_tariff),l=r(e.transmission_tariff),d=r(e.electricity_tax),c=r(e.supplier_surcharge),u=s!==null||l!==null?(s||0)+(l||0):null,p=String(e.charge_owner||"").trim(),m=p?`${ne("breakdown.grid_tariff",t)} (${p})`:ne("breakdown.grid_tariff",t),g=[];if(a!==null&&g.push({label:ne("breakdown.spot",t),value:a,color:a<0?"var(--energy-tier-low, var(--success-color, #43a047))":"var(--primary-color)"}),o!==null&&Math.abs(o)>1e-4&&g.push({label:m,value:o,color:"#009688"}),u!==null&&Math.abs(u)>1e-4&&g.push({label:ne("breakdown.system_transmission",t),value:u,color:"#7e57c2"}),d!==null&&Math.abs(d)>1e-4&&g.push({label:ne("breakdown.electricity_tax",t),value:d,color:"#fb8c00"}),c!==null&&Math.abs(c)>1e-4&&g.push({label:ne("breakdown.surcharge",t),value:c,color:"#78909c"}),g.length<2)return"";let f=g.reduce((_,w)=>_+Math.max(0,w.value),0),b=f>0?g.filter(_=>_.value>0).map(_=>`
                <div
                  class="breakdown-segment"
                  style="width: ${(_.value/f*100).toFixed(2)}%; background-color: ${_.color};"
                  title="${Oi(_.label)}: ${Me(_.value,t,this._hass)} ${Oi(n)}"
                ></div>
              `).join(""):"",y=[];return e.price_area&&y.push(Oi(e.price_area)),typeof e.vat_included=="boolean"&&y.push(ne(e.vat_included?"breakdown.vat_included":"breakdown.vat_excluded",t)),`
      <div class="breakdown-card">
        <div class="breakdown-header">
          <span class="breakdown-title">${ne("breakdown.title",t)}</span>
          ${y.length?`<span class="breakdown-meta">${y.join(" \xB7 ")}</span>`:""}
        </div>
        ${b?`<div class="breakdown-bar">${b}</div>`:""}
        <div class="breakdown-items">
          ${g.map(_=>`
            <span class="breakdown-item">
              <span class="breakdown-dot" style="background-color: ${_.color};"></span>
              <span class="breakdown-label">${Oi(_.label)}</span>
              <span class="breakdown-val ${_.value<0?"is-negative":""}">${Me(_.value,t,this._hass)}</span>
            </span>
          `).join("")}
        </div>
      </div>
    `}_renderInternal(){if(!this.shadowRoot||!this._hass)return;let e=Js(this._config,this._hass),t=this._hass.states[this._config.entity],n=this._config.title||ne("card.default_title",e);if(!t||t.state==="unavailable"||t.state==="unknown"){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${ne("status.unavailable",e)}</div>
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
      `;return}let r=t.attributes||{},a=this._resolveLinkedEntities(),o=this._config.currency_suffix||r.unit_of_measurement||ne("unit.currency_per_kwh",e);if(!this._hasStoredWindowHours&&!this._hasAppliedEntityDefaultWindow&&!this._config.has_explicit_window_hours&&a.cheapestWindowEntity){let A=Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours));[1,2,3,4].includes(A)&&(this._windowHours=A,this._hasAppliedEntityDefaultWindow=!0)}let s={low:this._resolveThreshold(a.lowEntity,"absolute_low_price","low_threshold",a.priceLevelEntity),medium:this._resolveThreshold(a.mediumEntity,"absolute_medium_price","medium_threshold",a.priceLevelEntity),high:this._resolveThreshold(a.highEntity,"absolute_high_price","high_threshold",a.priceLevelEntity)},{todayRawSlots:l,tomorrowRawSlots:d,hasTomorrow:c}=this._extractDayDatasets(r),h=this._classifyDaySlots(l,s),u=this._classifyDaySlots(d,s),p=[...h.slots,...u.slots],m=new Date,g=m.getTime(),f=p.find(A=>A.start.getTime()<=g&&g<A.start.getTime()+A.intervalMinutes*6e4)||h.slots[0],b=this._rangeMode==="tomorrow"&&!c?"today":this._rangeMode,y=h.slots;b==="tomorrow"&&c?y=u.slots:b==="both"&&c&&(y=p);let _=new Set(y.map(A=>A.key));if(this._selectedSlotKey&&!_.has(this._selectedSlotKey)&&(this._selectedSlotKey=null,this._lockedSlotKey=null),!y.length){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${ne("status.unavailable",e)}</div>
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
      `;return}let w=y.some(A=>A.tier==="extreme"),v=b==="tomorrow"?0:g,S=this._findBestUpcomingWindow(y,v,this._windowHours),x=this._groupUpcomingPeriods(y,v),L=new Map;S&&L.set(S.id,S),x.forEach(A=>{L.set(A.id,A)});let T=this._selectedPeriodId&&L.get(this._selectedPeriodId)||null;this._selectedPeriodId&&!T&&(this._selectedPeriodId=null);let k=f&&_.has(f.key)&&f||y[0],M=this._selectedSlotKey&&y.find(A=>A.key===this._selectedSlotKey)||k;this._renderContext={allSlots:p,visibleSlots:y,todaySlots:h.slots,tomorrowSlots:u.slots,currentSlot:f,defaultSlot:k,bestWindow:S,language:e,currencySuffix:o,nowDate:m};let P=Number(t.state),E=Number.isNaN(P)?f?.price:P,I=a.priceLevelEntity?String(this._hass.states[a.priceLevelEntity]?.state||"").toLowerCase():"",O=["low","medium","high","extreme"].includes(I)?I:f?f.tier:"medium",R=y.length?y.reduce((A,D)=>D.price<A.price?D:A,y[0]):null,q=y.length?y.reduce((A,D)=>D.price>A.price?D:A,y[0]):null,H=y.length?y.reduce((A,D)=>A+D.price,0)/y.length:null,J=y.filter(A=>A.start.getTime()+A.intervalMinutes*6e4>g),Q=J.length?J.reduce((A,D)=>D.price<A.price?D:A,J[0]):null,U=b==="both"&&c,K=A=>{let D=si(A.start,A.intervalMinutes);return U?`${li(A.start,m,e)} ${D}`:D},ue=S?li(S.start,m,e):"",B=S&&!yi(S.start,new Date(S.end.getTime()-1e3)),C=S?B?`${ue} ${Ht(S.start)} - ${li(new Date(S.end.getTime()-1e3),m,e)} ${Ht(S.end)}`:`${ue} ${Ht(S.start)} - ${Ht(S.end)}`:"",X=this._viewMode==="chart"?`
          <div class="chart-wrapper">
            ${this._renderChartSvg(y,g,S,T,this._selectedSlotKey,s,e,o)}
          </div>
        `:`
          <div class="timeline-wrapper">
            ${b!=="tomorrow"?this._renderTimelineRow(ne("status.today",e),h,g,S?.keys,T?.keys,this._selectedSlotKey,e):""}
            ${b!=="today"&&c?this._renderTimelineRow(ne("status.tomorrow",e),u,g,S?.keys,T?.keys,this._selectedSlotKey,e):""}
          </div>
        `,te=A=>!!(A&&!T&&this._selectedSlotKey===A.key),le=this._config.show_kpis?`
        <div class="kpi-grid">
          ${R?`
            <button type="button" class="kpi-tile ${te(R)?"active":""}" data-slot-key="${R.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-down-bold-circle-outline" style="color: ${this._tierColorCss(R.tier)};"></ha-icon>
                <span>${ne("kpi.lowest",e)}</span>
              </div>
              <div class="kpi-value">${Me(R.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${K(R)}</div>
            </button>
          `:""}
          ${q?`
            <button type="button" class="kpi-tile ${te(q)?"active":""}" data-slot-key="${q.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-up-bold-circle-outline" style="color: ${this._tierColorCss(q.tier)};"></ha-icon>
                <span>${ne("kpi.highest",e)}</span>
              </div>
              <div class="kpi-value">${Me(q.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${K(q)}</div>
            </button>
          `:""}
          ${b!=="tomorrow"&&Q?`
            <button type="button" class="kpi-tile ${te(Q)?"active":""}" data-slot-key="${Q.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:clock-check-outline" style="color: ${this._tierColorCss(Q.tier)};"></ha-icon>
                <span>${ne("kpi.remaining_lowest",e)}</span>
              </div>
              <div class="kpi-value">${Me(Q.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${K(Q)}</div>
            </button>
          `:H!==null?`
            <div class="kpi-tile static">
              <div class="kpi-label">
                <ha-icon icon="mdi:chart-line-variant"></ha-icon>
                <span>${ne("kpi.average",e)}</span>
              </div>
              <div class="kpi-value">${Me(H,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${ne(b==="tomorrow"?"status.tomorrow":"status.today",e)}</div>
            </div>
          `:""}
        </div>
      `:"",ke=a.cheapestWindowEntity?Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours)):null,ve=!!(a.inCheapestWindowEntity&&this._hass.states[a.inCheapestWindowEntity]?.state==="on")&&(!ke||ke===this._windowHours),z=!!(S&&f&&S.keys?.has(f.key)),me=ve||z,ge=this._config.show_planner?`
        <div class="planner-bar ${this._selectedPeriodId==="best_window"?"active":""} ${me?"is-live-now":""}">
          <div class="planner-left">
            <div class="planner-title">
              <ha-icon icon="${me?"mdi:leaf":"mdi:washing-machine"}"></ha-icon>
              <span>${ne("planner.label",e)}</span>
              ${me?`<span class="planner-active-badge">${ne("planner.active_now",e)}</span>`:""}
            </div>
            <button type="button" class="planner-result" ${S?'data-period-id="best_window"':"disabled"}>
              ${S?`${C} (${ne("planner.average_prefix",e)} ${Me(S.averagePrice,e,this._hass)} ${o})`:ne("planner.no_window",e)}
            </button>
          </div>
          <div class="duration-pills">
            ${[1,2,3,4].map(A=>`
              <button type="button" class="dur-btn ${this._windowHours===A?"active":""}" data-window-hours="${A}">
                ${A}${ne("unit.hour_short",e)}
              </button>
            `).join("")}
          </div>
        </div>
      `:"",ye=this._renderPriceBreakdown(r,e,o),he=this._config.show_periods&&x.length?`
        <div class="periods-list">
          <div class="periods-title">${ne("blocks.upcoming_title",e)}</div>
          <div class="periods-grid">
            ${x.map(A=>{let D=this._selectedPeriodId===A.id,j=b==="both"&&c?`${A.dayOffset===0?ne("status.today",e):ne("status.tomorrow",e)} `:"";return`
                  <button
                    type="button"
                    class="period-chip ${D?"active":""}"
                    data-period-id="${A.id}"
                  >
                    <span class="period-dot" style="background-color: ${this._tierColorCss(A.tier)};"></span>
                    <span class="period-text">
                      <span class="period-time">${j}${Ht(A.start)}\u2013${Ht(A.end)}</span>
                      <span class="period-meta">${ne(`tier.${A.tier}`,e)} \xB7 ${ne("planner.average_prefix",e)} ${Me(A.averagePrice,e,this._hass)}</span>
                    </span>
                  </button>
                `}).join("")}
          </div>
        </div>
      `:"",ae=this._config.show_legend?`
        <div class="legend-row">
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("low")};"></span>
            ${ne("legend.cheap",e)}${s.low!==null?` <= ${Me(s.low,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("medium")};"></span>
            ${ne("legend.medium",e)}${s.medium!==null?` >= ${Me(s.medium,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("high")};"></span>
            ${ne("legend.expensive",e)}${s.high!==null?` >= ${Me(s.high,e,this._hass)}`:""}
          </span>
          ${w?`
            <span class="legend-item">
              <span class="legend-dot" style="background-color: ${this._tierColorCss("extreme")};"></span>
              ${ne("legend.extreme",e)}
            </span>
          `:""}
        </div>
      `:"";this.shadowRoot.innerHTML=`
      <ha-card>
        <div class="card-content">
          <div class="header-row">
            <div class="header-left">
              <div class="title-line">
                <ha-icon icon="mdi:flash" class="title-icon" style="color: ${this._tierColorCss(O)};"></ha-icon>
                <span class="card-title">${n}</span>
              </div>
              <div class="now-price-line">
                <span class="now-price">${Me(E,e,this._hass)}</span>
                <span class="now-unit">${o}</span>
                <span class="tier-pill" style="background-color: color-mix(in srgb, ${this._tierColorCss(O)} 18%, transparent); color: ${this._tierColorCss(O)};">
                  ${ne(`tier.${O}`,e)}
                </span>
              </div>
            </div>
            <div class="segmented-control" role="tablist">
              <button type="button" class="seg-btn ${this._viewMode==="chart"?"active":""}" data-view="chart">
                <ha-icon icon="mdi:chart-bar"></ha-icon>
                <span>${ne("view.chart",e)}</span>
              </button>
              <button type="button" class="seg-btn ${this._viewMode==="timeline"?"active":""}" data-view="timeline">
                <ha-icon icon="mdi:view-week-outline"></ha-icon>
                <span>${ne("view.timeline",e)}</span>
              </button>
            </div>
          </div>

          <div class="controls-row">
            <div class="range-pills">
              <button type="button" class="pill-btn ${b==="today"?"active":""}" data-range="today">
                ${ne("status.today",e)}
              </button>
              <button type="button" class="pill-btn ${b==="tomorrow"?"active":""} ${c?"":"disabled"}" data-range="tomorrow" ${c?"":"disabled"}>
                ${ne("status.tomorrow",e)}
              </button>
              <button type="button" class="pill-btn ${b==="both"?"active":""}" data-range="both">
                ${ne("status.both_days",e)}
              </button>
            </div>
            ${c?"":`<span class="pending-note">${ne("status.tomorrow_pending",e)}</span>`}
          </div>

          ${M||T?`<div class="inspect-bar" data-inspect-bar>${this._buildInspectBarHtml(M,T)}</div>`:""}

          ${X}
          ${le}
          ${ge}
          ${ye}
          ${he}
          ${ae}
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
    `,this._bindEvents()}_attachScrubbing(e,t){let n=!1,r=!1,a=!1,o=!1,s=null,l=null,d=null,c=0,h=0,u=null;e.addEventListener("pointerdown",m=>{if(m.pointerType==="mouse"&&m.button!==0)return;let g=t(m.clientX);g&&(n=!0,r=!1,a=!1,s=this._lockedSlotKey,l=this._selectedPeriodId,o=!l&&s===g,d=g,c=m.clientX,h=m.clientY,u=m.pointerId,m.pointerType==="mouse"&&this._updateSelectionDom(g,{lock:!0}))}),e.addEventListener("pointermove",m=>{if(n){let g=Math.abs(m.clientX-c),f=Math.abs(m.clientY-h);if(!r&&g>6&&g>=f){r=!0;try{e.setPointerCapture(m.pointerId)}catch{}d&&this._updateSelectionDom(d,{lock:!0})}if(r||m.pointerType==="mouse"){m.cancelable&&m.preventDefault();let b=t(m.clientX);b&&b!==this._selectedSlotKey&&(a=!0,this._updateSelectionDom(b,{lock:!0}))}return}if(m.pointerType==="mouse"&&!this._selectedPeriodId){let g=t(m.clientX);g&&g!==this._selectedSlotKey&&this._updateSelectionDom(g,{lock:!1})}}),e.addEventListener("pointerleave",m=>{m.pointerType==="mouse"&&!n&&!this._selectedPeriodId&&this._selectedSlotKey!==this._lockedSlotKey&&this._updateSelectionDom(this._lockedSlotKey,{lock:!1})});let p=m=>{if(n){if(u!==null)try{e.hasPointerCapture?.(u)&&e.releasePointerCapture(u)}catch{}m.type==="pointercancel"?l?(this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=l,this._render()):this._selectedSlotKey!==s&&this._updateSelectionDom(s,{lock:!0}):m.type==="pointerup"&&!a&&!r&&(o?this._updateSelectionDom(null,{lock:!0}):d&&this._updateSelectionDom(d,{lock:!0})),n=!1,r=!1,d=null,u=null}};e.addEventListener("pointerup",p),e.addEventListener("pointercancel",p)}_bindEvents(){let e=this.shadowRoot,t=this._renderContext;if(!e)return;e.querySelectorAll("[data-view]").forEach(r=>{r.addEventListener("click",()=>{this._viewMode=r.getAttribute("data-view"),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-range]").forEach(r=>{r.addEventListener("click",()=>{r.disabled||(this._rangeMode=r.getAttribute("data-range"),this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._savePreferences(),this._render())})}),e.querySelectorAll("[data-window-hours]").forEach(r=>{r.addEventListener("click",()=>{this._windowHours=Number(r.getAttribute("data-window-hours")),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-reset-now]").forEach(r=>{r.addEventListener("click",()=>{this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._render()})}),e.querySelectorAll("[data-period-id]").forEach(r=>{r.addEventListener("click",()=>{if(r.disabled)return;let a=r.getAttribute("data-period-id");this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=this._selectedPeriodId===a?null:a,this._render()})}),e.querySelectorAll(".kpi-tile[data-slot-key]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-slot-key"),s=!this._selectedPeriodId&&this._lockedSlotKey===a?null:a;this._updateSelectionDom(s,{lock:!0}),s===null&&r.blur()})});let n=e.querySelector(".price-svg");if(n&&this._chartGeometry&&t?.visibleSlots?.length){let{svgWidth:r,paddingLeft:a,plotWidth:o,slotCount:s}=this._chartGeometry;this._attachScrubbing(n,l=>{let d=n.getBoundingClientRect();if(!d.width)return null;let h=((l-d.left)/d.width*r-a)/o,u=Math.min(s-1,Math.max(0,Math.floor(h*s)));return t.visibleSlots[u]?.key||null}),e.querySelectorAll(".bar-group").forEach(l=>{l.addEventListener("keydown",d=>{if(d.key==="Enter"||d.key===" "){d.preventDefault();let c=l.getAttribute("data-slot-key"),h=!this._selectedPeriodId&&this._lockedSlotKey===c;this._updateSelectionDom(h?null:c,{lock:!0})}})})}e.querySelectorAll(".timeline-ribbon").forEach(r=>{let o=Number(r.getAttribute("data-day-offset"))===1?t?.tomorrowSlots:t?.todaySlots;o?.length&&this._attachScrubbing(r,s=>{let l=r.getBoundingClientRect();if(!l.width)return null;let d=(s-l.left)/l.width,c=Math.min(o.length-1,Math.max(0,Math.floor(d*o.length)));return o[c]?.key||null})})}};customElements.get("mj-energy-price-card")||customElements.define("mj-energy-price-card",zn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-energy-price-card")||window.customCards.push({type:"mj-energy-price-card",name:"MJ Energy price card",description:"Interactive native-look electricity price chart and timeline with GUI configuration, hybrid thresholds, live threshold lines, period highlighting, and cheapest window planner.",preview:!0});var tl=/^[a-z][a-z0-9_]*(\.[a-z0-9_]+){2,}$/i,il=new Set(["com","org","net","tv","dk","se","no","de","uk","eu","io","app","apps","android","androidtv","atv","google","googleplay","livingroom","leanback","dtv","osat","ninja","client","mobile","player","release"]),st={"com.netflix.ninja":{name:"Netflix",icon:"mdi:netflix"},"com.netflix.mediaclient":{name:"Netflix",icon:"mdi:netflix"},"com.google.android.youtube.tv":{name:"YouTube",icon:"mdi:youtube"},"com.google.android.youtube.tvkids":{name:"YouTube Kids",icon:"mdi:youtube"},"com.google.android.youtube.tvmusic":{name:"YouTube Music",icon:"mdi:youtube"},"com.google.android.youtube":{name:"YouTube",icon:"mdi:youtube"},"com.disney.disneyplus":{name:"Disney+",icon:"mdi:television-play"},"com.amazon.amazonvideo.livingroom":{name:"Prime Video",icon:"mdi:television-play"},"com.amazon.avod.thirdpartyclient":{name:"Prime Video",icon:"mdi:television-play"},"com.wbd.stream":{name:"Max",icon:"mdi:television-play"},"com.hbo.hbonow":{name:"Max",icon:"mdi:television-play"},"com.apple.atve.androidtv.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.apple.atve.sony.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.spotify.tv.android":{name:"Spotify",icon:"mdi:spotify"},"com.plexapp.android":{name:"Plex",icon:"mdi:plex"},"org.jellyfin.androidtv":{name:"Jellyfin",icon:"mdi:television-play"},"org.xbmc.kodi":{name:"Kodi",icon:"mdi:kodi"},"tv.twitch.android.app":{name:"Twitch",icon:"mdi:twitch"},"com.skyshowtime.skyshowtime.google":{name:"SkyShowtime",icon:"mdi:television-play"},"com.discovery.dplus":{name:"Discovery+",icon:"mdi:television-play"},"tv.pluto.android":{name:"Pluto TV",icon:"mdi:television-play"},"com.valvesoftware.steamlink":{name:"Steam Link",icon:"mdi:steam"},"com.nvidia.geforcenow":{name:"GeForce NOW",icon:"mdi:gamepad-variant"},"dk.dr.drtv":{name:"DRTV",icon:"mdi:television-classic"},"dk.dr.tv":{name:"DRTV",icon:"mdi:television-classic"},"dk.tv2.tv2play":{name:"TV 2 Play",icon:"mdi:television-play"},"dk.tv2.play":{name:"TV 2 Play",icon:"mdi:television-play"},"com.viaplay.android":{name:"Viaplay",icon:"mdi:television-play"},"dk.yousee.tv":{name:"YouSee TV",icon:"mdi:television-classic"},"dk.norlys.play":{name:"Norlys Play",icon:"mdi:television-play"},"com.allente.tv":{name:"Allente",icon:"mdi:television-classic"},"se.svt.android.svtplay":{name:"SVT Play",icon:"mdi:television-classic"},"no.nrk.tv":{name:"NRK TV",icon:"mdi:television-classic"},"com.dazn":{name:"DAZN",icon:"mdi:television-play"},"com.sony.dtv.livingdecor":{name:"Living Decor",icon:"mdi:image-frame"},"com.sony.dtv.tvx":{name:"Live TV",icon:"mdi:television-classic"},"com.sony.dtv.osat.video":{name:"Media Player",icon:"mdi:play-box-outline"},"com.sony.dtv.braviasyncmenu":{name:"BRAVIA Sync",icon:"mdi:hdmi-port"},"com.sony.dtv.settings":{name:"Settings",icon:"mdi:cog"},"com.google.android.tv":{name:"Live TV",icon:"mdi:television-classic"},"com.google.android.tvlauncher":{name:"Home",icon:"mdi:home"},"com.google.android.apps.tv.launcherx":{name:"Google TV",icon:"mdi:home"},"com.google.android.backdrop":{name:"Ambient mode",icon:"mdi:image-frame"},"com.google.android.videos":{name:"Google TV",icon:"mdi:movie-open-outline"},"com.google.android.apps.mediashell":{name:"Chromecast",icon:"mdi:cast-connected"},"com.android.vending":{name:"Google Play",icon:"mdi:google-play"},"com.android.tv.settings":{name:"Settings",icon:"mdi:cog"}};function ji(i){let e=String(i||"").trim();return!!e&&tl.test(e)}function nl(i){let e=String(i||"").trim();if(!e)return"";let t=st[e.toLowerCase()];if(t)return t.name;let n=e.split(".").filter(Boolean),r="";for(let o=n.length-1;o>=0;o-=1){let s=n[o];if(!il.has(s.toLowerCase())){r=s;break}}r||(r=n[n.length-1]||e);let a=r.replace(/[_-]+/g," ").replace(/([a-z])([A-Z])/g,"$1 $2").trim();return a?a.charAt(0).toUpperCase()+a.slice(1):e}function fa(i){let e=String(i?.entity_picture_local||i?.entity_picture||"").trim();return!e||e.toLowerCase()==="none"?"":e}function rl(i,e){if(!i?.states||!i?.entities)return{activity:"",pictureUrl:""};let t=i.entities[e],n=t?.device_id||null,r=t?.area_id||(n?i.devices?.[n]?.area_id:null)||null,a="",o="",s="",l="";for(let[d,c]of Object.entries(i.states)){if(!c||d===e)continue;let h=d.startsWith("remote."),u=d.startsWith("media_player.");if(!h&&!u)continue;let p=i.entities[d],m=p?.platform==="androidtv_remote",g=!!(n&&p?.device_id===n),f=p?.area_id||(p?.device_id?i.devices?.[p.device_id]?.area_id:null)||null,b=!!(r&&f===r&&m);if(!g&&!b)continue;let y=String(c.state||"").toLowerCase();if(["off","standby","unavailable","unknown"].includes(y))continue;let _=c.attributes||{},w=h?String(_.current_activity||"").trim():String(_.app_name||_.source||"").trim(),v=fa(_);g?(!a&&w&&(a=w),!o&&v&&(o=v)):b&&(!s&&w&&(s=w),!l&&v&&(l=v))}return{activity:a||s,pictureUrl:o||l}}function At(i,e,t){let n=i?.states?.[e]?.attributes||{},r=String(t||"").trim(),a=String(n.app_id||"").trim(),o=r.toLowerCase(),s=a.toLowerCase(),l=fa(n),d=rl(i,e),c=l||d.pictureUrl,h=d.activity;if(ji(r)&&h&&!ji(h)){let p=st[o]||st[s]||null;return{name:h,icon:p?.icon||"mdi:television-play",pictureUrl:c,isPackageMapped:!0}}if(o&&st[o])return{name:st[o].name,icon:st[o].icon,pictureUrl:c,isPackageMapped:!0};if(s&&st[s])return!r||ji(r)?{name:st[s].name,icon:st[s].icon,pictureUrl:c,isPackageMapped:!0}:{name:r,icon:st[s].icon,pictureUrl:c,isPackageMapped:!1};if(ji(r)){if(h){let p=h.toLowerCase();if(st[p])return{name:st[p].name,icon:st[p].icon,pictureUrl:c,isPackageMapped:!0}}return{name:nl(r),icon:"mdi:apps",pictureUrl:c,isPackageMapped:!0}}let u=h?st[h.toLowerCase()]:null;return{name:r,icon:u?.icon||null,pictureUrl:c,isPackageMapped:!1}}var qn={en:{"card.name":"MJ Media player card","card.description":"State-aware native-style card for TVs, smart displays, and standalone media players.","state.off":"Off","state.standby":"Standby","state.idle":"Idle","state.on":"On","state.playing":"Playing","state.paused":"Paused","state.buffering":"Buffering","state.unavailable":"Unavailable","state.unknown":"Unknown","action.turn_on":"Turn on","action.turn_off":"Turn off","action.play":"Play","action.pause":"Pause","action.stop":"Stop","action.previous":"Previous","action.next":"Next","action.mute":"Mute","action.unmute":"Unmute","action.volume":"Volume","action.volume_down":"Volume down","action.volume_up":"Volume up","action.source":"Source","editor.entity":"Media player entity","editor.name":"Name (optional)","editor.show_source_picker":"Show source selector"},da:{"card.name":"MJ Medieafspiller-kort","card.description":"Tilstandsbevidst kort til TV, smart displays og medieafspillere.","state.off":"Slukket","state.standby":"Standby","state.idle":"Inaktiv","state.on":"T\xE6ndt","state.playing":"Afspiller","state.paused":"Sat p\xE5 pause","state.buffering":"Indl\xE6ser","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","action.turn_on":"T\xE6nd","action.turn_off":"Sluk","action.play":"Afspil","action.pause":"Pause","action.stop":"Stop","action.previous":"Forrige","action.next":"N\xE6ste","action.mute":"Sl\xE5 lyd fra","action.unmute":"Sl\xE5 lyd til","action.volume":"Lydstyrke","action.volume_down":"Skru ned","action.volume_up":"Skru op","action.source":"Kilde","editor.entity":"Medieafspiller-entitet","editor.name":"Navn (valgfrit)","editor.show_source_picker":"Vis kildev\xE6lger"}},al=1,_a=4,ol=8,sl=16,ll=32,cl=128,dl=256,ul=1024,hl=2048,pl=4096,ml=16384,ya=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,Hi=new Set;function gl(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function We(i,e="en"){return(qn[e]||qn.en)[i]??qn.en[i]??i}var fl=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--primary-text-color","--secondary-text-color","--primary-color","--divider-color","--ha-card-border-color","--green-color","--rgb-primary-text-color"];function bi(i){return String(i??"").toLowerCase().replace(/[^a-z0-9æøå]+/g,"")}function Ee(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function mt(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function ba(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let n=t?.device_id||null,r=new Set;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;if(a.area_id)return a.area_id;n=a.parent_device_id||a.via_device_id||null}return null}function yl(i,e,t){let n=i?.attributes||{};if(n.icon)return n.icon;let r=String(n.device_class||"").toLowerCase();return r==="tv"?t?"mdi:television":"mdi:television-off":r==="receiver"?"mdi:audio-video":e?.platform==="cast"?t?"mdi:cast-connected":"mdi:cast":t?"mdi:speaker":"mdi:speaker-off"}function bl(i,e){let t=ba(i,e);if(!t||!i?.states)return null;for(let[n,r]of Object.entries(i.states)){if(!n.startsWith("media_player.")||n===e||!r)continue;let a=r.attributes||{};if(a.device_class==="tv"||ba(i,n)!==t||!(Number(a.supported_features||0)&_a))continue;let s=String(a.source||"").trim(),l=String(a.media_title||a.app_name||"").trim();if(s&&ya.test(s)||l&&ya.test(l))return n}return null}function _l(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,d=u=>{let p=i.getBoundingClientRect(),m=p.width>0?Math.max(0,Math.min(1,(u-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+m*(n-t))},c=u=>{let p=Math.max(t,Math.min(n,Number(u))),m=n>t?(p-t)/(n-t):0,g=m*100;return i.style.setProperty("--slider-pct",`${g.toFixed(1)}%`),i.style.setProperty("--slider-ratio",m.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",u=>{if(!(r||u.button>0))if(u.stopPropagation(),o=u.pointerId,s=u.clientX,l=u.clientY,u.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(u.pointerId)}catch{}e.onDragStart?.();let p=c(d(u.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",u=>{if(u.pointerId!==o||a==="idle"||a==="cancelled")return;let p=u.clientX-s,m=u.clientY-l;if(a==="pending"){if(Math.abs(m)>=8&&Math.abs(m)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(m)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(u.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){u.stopPropagation();let g=c(d(u.clientX));e.onInput?.(g)}});let h=(u,p)=>{if(u.pointerId!==o)return;let m=a;if(a="idle",o=null,i.classList.remove("dragging"),m==="dragging"){if(!p){let g=c(d(u.clientX));e.onCommit?.(g)}e.onDragEnd?.()}else if(m==="pending"&&!p){let g=c(d(u.clientX));e.onInput?.(g),e.onCommit?.(g)}};i.addEventListener("pointerup",u=>h(u,!1)),i.addEventListener("pointercancel",u=>h(u,!0)),i.addEventListener("click",u=>u.stopPropagation()),i.addEventListener("keydown",u=>{if(r)return;let p=Number(i.getAttribute("data-value")??t),m=Math.max(1,Math.round((n-t)/20));if(u.key==="ArrowRight"||u.key==="ArrowUp"){u.preventDefault();let g=c(p+m);e.onInput?.(g),e.onCommit?.(g)}else if(u.key==="ArrowLeft"||u.key==="ArrowDown"){u.preventDefault();let g=c(p-m);e.onInput?.(g),e.onCommit?.(g)}})}var Vn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._isDraggingVolume=!1,this._hasPendingRender=!1,this._volumeCommitTimer=null,this._sourceMenuPortal=null,this._boundMenuKeyDown=e=>{e.key==="Escape"&&this._closeSourceMenu()},this._boundMenuResize=()=>this._closeSourceMenu()}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"media_player"}}},{name:"name",selector:{text:{}}},{name:"show_source_picker",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return We(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("media_player."))||"",name:"",show_source_picker:!0}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-media-player-card");this._config={name:"",show_source_picker:!0,...e},this._lastRenderSignature="",this._render()}connectedCallback(){this._config?.entity&&this._hass&&this._render()}disconnectedCallback(){this._closeSourceMenu(),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._isDraggingVolume=!1,this._hasPendingRender=!1}set hass(e){if(this._hass=e,!this._config?.entity)return;if(this._isDraggingVolume){this._hasPendingRender=!0;return}let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){let e=this._hass?.states?.[this._config?.entity]?.state||"off";return["on","playing","paused","buffering"].includes(e)?3:1}getGridOptions(){return{columns:6,min_columns:6,rows:"auto"}}_collectSnapshot(){let e=this._hass,t=this._config,n=gl(t,e),r=t.entity,a=e?.states?.[r]||null,o=e?.entities?.[r]||null,s=a?.attributes||{},l=String(a?.state||"unavailable").toLowerCase(),d=l==="unavailable"||l==="unknown",c=l==="playing",h=l==="paused",u=l==="buffering",p=c||h||u||l==="on",m=String(s.device_class||"").toLowerCase()==="tv",g=Number(s.supported_features||0),f=(g&cl)!==0,b=(g&dl)!==0,y=(g&ml)!==0,_=(g&al)!==0,w=(g&pl)!==0,v=(g&sl)!==0,S=(g&ll)!==0,x=(g&hl)!==0,L=r,T=a,k=g;if(p&&m){let Se=bl(e,r);Se&&e?.states?.[Se]&&(L=Se,T=e.states[Se],k=Number(T.attributes?.supported_features||0))}let M=T?.attributes||{},P=(k&_a)!==0,E=(k&ul)!==0,I=(k&ol)!==0,O=Number(M.volume_level),R=M.volume_level!==void 0&&M.volume_level!==null&&!Number.isNaN(O),q=R?Math.max(0,Math.min(100,Math.round(O*100))):0,H=!!M.is_volume_muted,J=String(s.media_title||"").trim(),Q=String(s.app_name||"").trim(),U=String(s.source||"").trim(),K=m?At(e,r,J):{name:J,icon:null},ue=m?At(e,r,Q):{name:Q,icon:null},B=m?At(e,r,U):{name:U,icon:null},C=t.name||s.friendly_name||r,X=yl(a,o,p),te=p&&!s.icon&&(K.icon||ue.icon||B.icon)||X,le=We(`state.${l}`,n),ke=s.entity_picture_local||s.entity_picture||m&&(K.pictureUrl||ue.pictureUrl||B.pictureUrl)||"",ve=String(ke||"").trim(),z=ve&&ve.toLowerCase()!=="none"&&!Hi.has(ve)?ve:"",me=K.name||J,ge=String(s.media_artist||s.media_series_title||s.media_album_name||"").trim(),ye=ue.name||Q,he=U,ae=B.name||U,A=Array.isArray(s.source_list)?s.source_list.filter(Se=>typeof Se=="string"&&Se.trim()):[],D=y||_||w,j=t.show_source_picker!==!1&&x&&A.length>0,Z=bi(me),pe=bi(ge),be=bi(ye),Y=bi(ae),ie=bi(C),re=!Z||Y&&Z===Y||be&&Z===be||ie&&Z===ie,Te=c||h||u?le:!j&&ae&&Y!==ie?ae:"",Be="",rt="";if(re)j?(Be="",rt=Te?"":le):(Be=ae||ye||"",rt=Be&&Be!==le?le:Be?"":le);else{Be=me;let Se=[];ge&&pe!==Z&&Se.push(ge),!j&&ye&&be!==Z&&be!==pe?Se.push(ye):!j&&ae&&Y!==Z&&Y!==pe&&Se.push(ae),rt=Se.join(" \xB7 ")}return{language:n,entityId:r,isTv:m,displayName:C,icon:te,rawState:l,stateLabel:le,isUnavailable:d,isActive:p,isPlaying:c,isPaused:h,isBuffering:u,pictureUrl:z,activeBadge:Te,primaryLine:Be,secondaryLine:rt,supportsTurnOn:f,supportsTurnOff:b,supportsPlay:y,supportsPause:_,supportsStop:w,supportsPrevious:v,supportsNext:S,canControlPlayback:D,showSourcePicker:j,currentSource:he,currentSourceLabel:ae,sourceList:A,volumeEntityId:L,supportsVolumeSet:P,supportsVolumeStep:E,supportsVolumeMute:I,hasNumericVolume:R,volumePercent:q,isMuted:H}}_computeSignature(){let e=this._collectSnapshot();return[e.language,e.displayName,e.icon,e.rawState,e.pictureUrl,e.activeBadge,e.primaryLine,e.secondaryLine,e.supportsTurnOn?1:0,e.supportsTurnOff?1:0,e.canControlPlayback?1:0,e.supportsPrevious?1:0,e.supportsNext?1:0,e.showSourcePicker?1:0,e.currentSource,e.sourceList.join(","),e.volumeEntityId,e.supportsVolumeSet?1:0,e.supportsVolumeStep?1:0,e.supportsVolumeMute?1:0,e.hasNumericVolume?e.volumePercent:-1,e.isMuted?1:0].join("|")}_closeSourceMenu(){window.removeEventListener("keydown",this._boundMenuKeyDown),window.removeEventListener("resize",this._boundMenuResize),window.removeEventListener("location-changed",this._boundMenuResize),this._sourceMenuPortal&&(this._sourceMenuPortal.parentNode&&this._sourceMenuPortal.parentNode.removeChild(this._sourceMenuPortal),this._sourceMenuPortal=null);let e=this.shadowRoot?.getElementById("source-trigger-btn");e&&(e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"))}_openSourceMenu(e,t){if(this._closeSourceMenu(),!e||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;e.classList.add("is-open"),e.setAttribute("aria-expanded","true");let n=document.createElement("div");n.style.cssText="position:fixed;inset:0;z-index:20;pointer-events:auto;";try{let p=window.getComputedStyle(this),m=document.querySelector("home-assistant"),g=m?window.getComputedStyle(m):null,f=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let b of fl){let y=p?.getPropertyValue(b)?.trim()||g?.getPropertyValue(b)?.trim()||f?.getPropertyValue(b)?.trim()||"";y&&n.style.setProperty(b,y)}}catch{}let r=e.getBoundingClientRect(),a=Math.max(200,Math.min(270,Math.round(r.width+48))),o=Math.min(288,t.sourceList.length*42+16),s=window.innerHeight-r.bottom-16,l=r.top-16,d=s<o&&l>s,c=Math.max(12,Math.min(window.innerWidth-a-12,Math.round(r.right-a))),h=d?`left:${c}px;bottom:${Math.max(12,Math.round(window.innerHeight-r.top+6))}px;width:${a}px;`:`left:${c}px;top:${Math.max(12,Math.round(r.bottom+6))}px;width:${a}px;`,u=n.attachShadow({mode:"open"});u.innerHTML=`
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
        .source-menu {
          position: fixed;
          box-sizing: border-box;
          max-height: 288px;
          overflow-y: auto;
          padding: 6px;
          border-radius: 16px;
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 96%, transparent);
          -webkit-backdrop-filter: blur(20px);
          backdrop-filter: blur(20px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.28);
          display: flex;
          flex-direction: column;
          gap: 3px;
          transform-origin: ${d?"bottom right":"top right"};
          animation: mjSourceMenuIn 160ms cubic-bezier(0.2, 0.9, 0.3, 1);
        }
        @keyframes mjSourceMenuIn {
          from {
            opacity: 0;
            transform: scale(0.94) translateY(${d?"6px":"-6px"});
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .source-option {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.25;
          text-align: left;
          width: 100%;
          min-height: 38px;
          padding: 8px 10px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease;
        }
        .source-option:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
        }
        .source-option.is-selected {
          background: rgba(76, 175, 80, 0.15);
          color: var(--green-color, #4caf50);
          font-weight: 600;
        }
        .source-option-label {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .source-option ha-icon {
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
      </style>
      <div class="menu-backdrop" id="menu-backdrop" aria-hidden="true"></div>
      <div class="source-menu" role="listbox" style="${h}" aria-label="${Ee(We("action.source",t.language))}">
        ${t.sourceList.map(p=>{let m=p===t.currentSource,f=(t.isTv?At(this._hass,t.entityId,p):{name:p,icon:null}).name||p;return`
              <button
                type="button"
                role="option"
                aria-selected="${m?"true":"false"}"
                class="source-option ${m?"is-selected":""}"
                data-source="${Ee(p)}"
              >
                <span class="source-option-label">${Ee(f)}</span>
                ${m?'<ha-icon icon="mdi:check"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `,u.getElementById("menu-backdrop")?.addEventListener("click",p=>{p.stopPropagation(),this._closeSourceMenu()}),u.querySelectorAll(".source-option").forEach(p=>{p.addEventListener("click",m=>{m.stopPropagation();let g=p.getAttribute("data-source");this._closeSourceMenu(),!(!g||g===t.currentSource)&&(mt("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:g}))})}),document.body.appendChild(n),this._sourceMenuPortal=n,window.addEventListener("keydown",this._boundMenuKeyDown),window.addEventListener("resize",this._boundMenuResize),window.addEventListener("location-changed",this._boundMenuResize)}_openMoreInfo(){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot||!this._config?.entity)return;let e=this._collectSnapshot(),t=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",n=e.isPlaying?e.supportsPause?"mdi:pause":"mdi:stop":"mdi:play",r=e.isPlaying?e.supportsPause?We("action.pause",e.language):We("action.stop",e.language):We("action.play",e.language),a=e.isActive?`
        <div class="active-header" id="player-header" role="button" tabindex="0" aria-label="${Ee(e.displayName)}">
          <span class="art-slot" id="art-slot">
            ${e.pictureUrl?`<img class="art-img" id="art-img" src="${Ee(e.pictureUrl)}" alt="" />`:`<span class="active-icon"><ha-icon icon="${Ee(e.icon)}"></ha-icon></span>`}
          </span>
          <div class="active-meta">
            <div class="active-title-row">
              <span class="player-name">${Ee(e.displayName)}</span>
              ${e.activeBadge?`<span class="state-chip ${e.isPlaying?"is-playing":""}">${Ee(e.activeBadge)}</span>`:""}
            </div>
            ${e.primaryLine?`<span class="media-primary">${Ee(e.primaryLine)}</span>`:""}
            ${e.secondaryLine?`<span class="media-secondary">${Ee(e.secondaryLine)}</span>`:""}
          </div>
          ${e.supportsTurnOff?`
                <button
                  type="button"
                  class="icon-btn power-off-btn"
                  id="power-off-btn"
                  aria-label="${Ee(We("action.turn_off",e.language))}"
                  title="${Ee(We("action.turn_off",e.language))}"
                >
                  <ha-icon icon="mdi:power"></ha-icon>
                </button>
              `:""}
        </div>
        ${e.canControlPlayback||e.showSourcePicker?`
              <div class="controls-row">
                ${e.canControlPlayback?`
                      <div class="transport-group">
                        ${e.supportsPrevious?`
                              <button
                                type="button"
                                class="icon-btn"
                                id="prev-btn"
                                aria-label="${Ee(We("action.previous",e.language))}"
                              >
                                <ha-icon icon="mdi:skip-previous"></ha-icon>
                              </button>
                            `:""}
                        <button
                          type="button"
                          class="icon-btn play-btn"
                          id="play-pause-btn"
                          aria-label="${Ee(r)}"
                        >
                          <ha-icon icon="${n}"></ha-icon>
                        </button>
                        ${e.supportsNext?`
                              <button
                                type="button"
                                class="icon-btn"
                                id="next-btn"
                                aria-label="${Ee(We("action.next",e.language))}"
                              >
                                <ha-icon icon="mdi:skip-next"></ha-icon>
                              </button>
                            `:""}
                      </div>
                    `:""}
                ${e.showSourcePicker?`
                      <button
                        type="button"
                        class="source-trigger"
                        id="source-trigger-btn"
                        aria-haspopup="listbox"
                        aria-expanded="false"
                        aria-label="${Ee(We("action.source",e.language))}"
                      >
                        <ha-icon class="source-lead-icon" icon="mdi:import"></ha-icon>
                        <span class="source-trigger-label">${Ee(e.currentSourceLabel||We("action.source",e.language))}</span>
                        <ha-icon class="source-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `:""}
              </div>
            `:""}
        ${e.supportsVolumeSet?`
              <div class="volume-row">
                ${e.supportsVolumeMute?`
                      <button
                        type="button"
                        class="icon-btn icon-btn-sm ${e.isMuted?"is-muted":""}"
                        id="mute-btn"
                        aria-label="${Ee(We(e.isMuted?"action.unmute":"action.mute",e.language))}"
                      >
                        <ha-icon icon="${t}"></ha-icon>
                      </button>
                    `:`<span class="vol-static-icon"><ha-icon icon="${t}"></ha-icon></span>`}
                <div
                  class="mj-slider-track"
                  id="volume-slider"
                  role="slider"
                  tabindex="0"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${e.volumePercent}"
                  aria-label="${Ee(We("action.volume",e.language))}"
                  data-value="${e.volumePercent}"
                  style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="vol-pct" id="vol-pct">${e.volumePercent}%</span>
              </div>
            `:e.supportsVolumeStep?`
                <div class="volume-step-row">
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-down-btn"
                    aria-label="${Ee(We("action.volume_down",e.language))}"
                  >
                    <ha-icon icon="mdi:volume-minus"></ha-icon>
                  </button>
                  ${e.supportsVolumeMute?`
                        <button
                          type="button"
                          class="step-btn ${e.isMuted?"is-muted":""}"
                          id="mute-btn"
                          aria-label="${Ee(We(e.isMuted?"action.unmute":"action.mute",e.language))}"
                        >
                          <ha-icon icon="${e.isMuted?"mdi:volume-off":"mdi:volume-mute"}"></ha-icon>
                        </button>
                      `:""}
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-up-btn"
                    aria-label="${Ee(We("action.volume_up",e.language))}"
                  >
                    <ha-icon icon="mdi:volume-plus"></ha-icon>
                  </button>
                </div>
              `:""}
      `:`
        <div class="idle-row" id="player-header" role="button" tabindex="0" aria-label="${Ee(e.displayName)}">
          <span class="idle-icon ${e.isUnavailable?"is-unavailable":""}">
            <ha-icon icon="${Ee(e.icon)}"></ha-icon>
          </span>
          <div class="idle-meta">
            <span class="player-name">${Ee(e.displayName)}</span>
            <span class="player-state">${Ee(e.stateLabel)}</span>
          </div>
          ${e.supportsTurnOn&&!e.isUnavailable?`
                <button
                  type="button"
                  class="icon-btn power-on-btn"
                  id="power-on-btn"
                  aria-label="${Ee(We("action.turn_on",e.language))}"
                  title="${Ee(We("action.turn_on",e.language))}"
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
      <ha-card class="${e.isActive?"is-active":""}">
        ${a}
      </ha-card>
    `,this._bindEvents(e)}_bindEvents(e){let t=this.shadowRoot.getElementById("player-header");t?.addEventListener("click",s=>{s.target.closest("button")||(mt("selection"),this._openMoreInfo())}),t?.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),mt("selection"),this._openMoreInfo())});let n=this.shadowRoot.getElementById("art-img");n&&e.pictureUrl&&n.addEventListener("error",()=>{Hi.size>100&&Hi.clear(),Hi.add(e.pictureUrl);let s=this.shadowRoot?.getElementById("art-slot");s&&(s.innerHTML=`<span class="active-icon"><ha-icon icon="${Ee(e.icon)}"></ha-icon></span>`)}),this.shadowRoot.getElementById("power-on-btn")?.addEventListener("click",s=>{s.stopPropagation(),mt("light"),this._hass?.callService("media_player","turn_on",{entity_id:e.entityId})}),this.shadowRoot.getElementById("power-off-btn")?.addEventListener("click",s=>{s.stopPropagation(),mt("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),this.shadowRoot.getElementById("prev-btn")?.addEventListener("click",s=>{s.stopPropagation(),mt("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),this.shadowRoot.getElementById("play-pause-btn")?.addEventListener("click",s=>{s.stopPropagation(),mt("light");let l=e.isPlaying?e.supportsPause?"media_pause":"media_stop":e.supportsPlay?"media_play":"media_play_pause";this._hass?.callService("media_player",l,{entity_id:e.entityId})}),this.shadowRoot.getElementById("next-btn")?.addEventListener("click",s=>{s.stopPropagation(),mt("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId})});let r=this.shadowRoot.getElementById("source-trigger-btn");r?.addEventListener("click",s=>{s.stopPropagation(),mt("selection"),this._sourceMenuPortal?this._closeSourceMenu():this._openSourceMenu(r,e)}),this.shadowRoot.getElementById("mute-btn")?.addEventListener("click",s=>{s.stopPropagation(),mt("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.volumeEntityId,is_volume_muted:!e.isMuted})}),this.shadowRoot.getElementById("vol-down-btn")?.addEventListener("click",s=>{s.stopPropagation(),mt("light"),this._hass?.callService("media_player","volume_down",{entity_id:e.volumeEntityId})}),this.shadowRoot.getElementById("vol-up-btn")?.addEventListener("click",s=>{s.stopPropagation(),mt("light"),this._hass?.callService("media_player","volume_up",{entity_id:e.volumeEntityId})});let a=this.shadowRoot.getElementById("volume-slider"),o=this.shadowRoot.getElementById("vol-pct");if(a){let s=l=>{let d=Math.max(0,Math.min(1,Number(l)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.volumeEntityId,volume_level:Number(d.toFixed(2))})};_l(a,{min:0,max:100,onDragStart:()=>{this._isDraggingVolume=!0},onInput:l=>{o&&(o.textContent=`${l}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,s(Number(a.getAttribute("data-value")??l))},120))},onCommit:l=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),s(l)},onDragEnd:()=>{this._isDraggingVolume=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._lastRenderSignature=this._computeSignature(),this._render())}})}}};customElements.get("mj-media-player-card")||customElements.define("mj-media-player-card",Vn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-media-player-card")||window.customCards.push({type:"mj-media-player-card",name:"MJ Media player card",description:"State-aware native-style card for TVs, smart displays, and standalone media players.",preview:!0});var Wn="mj_music_card_selected_player",Un="mj_music_card_speaker_order",Gn="mj_music_card_recent_searches",va="mj_music_card_library_view",vi=new Set,Kn={en:{"card.name":"MJ Music card","card.description":"First-party Music Assistant player, global search, library browser, and multi-room grouping.","editor.title":"Card title (optional)","editor.default_tab":"Default tab","editor.tab_library":"Library","editor.tab_search":"Search","editor.tab_speakers":"Speakers","editor.tab_queue":"Queue","tabs.library":"Library","tabs.search":"Search","tabs.speakers":"Speakers","tabs.queue":"Queue","player.idle":"Ready to play","player.paused":"Paused","player.playing":"Playing","player.buffering":"Buffering...","player.loading_track":"Loading {title}...","player.off":"Off","player.no_players":"No Music Assistant speakers found.","player.shuffle":"Shuffle","player.previous":"Previous track","player.play_pause":"Play or pause","player.next":"Next track","player.repeat":"Repeat","player.mute":"Toggle mute","player.volume":"Volume","player.power_off":"Turn off speaker","player.open_ma":"Open Music Assistant","player.more_info":"Open player details","player.manage_group":"Manage speaker group","search.placeholder":"Search songs, artists, albums, radio, podcasts...","search.clear":"Clear search","search.button":"Search","search.library_only":"Library only","search.empty_prompt":"Search across all connected Music Assistant providers.","search.recent_title":"Recent searches","search.clear_recent":"Clear","search.no_results":"No matching results found.","search.loading":"Searching...","search.error":"Search failed. Check that Music Assistant is online.","type.all":"All","type.track":"Tracks","type.album":"Albums","type.artist":"Artists","type.playlist":"Playlists","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Track","badge.album":"Album","badge.artist":"Artist","badge.playlist":"Playlist","badge.radio":"Radio","badge.podcast":"Podcast","action.play_now":"Play now","action.play_next":"Play next","action.add_queue":"Add to queue","library.favorites":"Favorites","library.refresh":"Refresh","library.view_list":"Switch to list view","library.view_grid":"Switch to grid view","library.loading":"Loading library...","library.empty":"No items in this category yet.","library.error":"Could not load library from Music Assistant.","library.retry":"Try again","speakers.group_hint":"Tap speakers to group with {name}, adjust individual volume, or move music.","speakers.reorder":"Reorder","speakers.reorder_done":"Done","speakers.reorder_reset":"Reset order","speakers.move_up":"Move up","speakers.move_down":"Move down","speakers.main":"Main","speakers.move_here":"Move here","speakers.grouped":"Grouped","speakers.group_error":"Could not update speaker group for {name}.","speakers.transfer_ok":"Moved playback to {name}.","speakers.transfer_error":"Could not move playback to {name}.","queue.now_playing":"Now playing","queue.up_next":"Up next","queue.empty":"The playback queue is currently empty.","queue.external_source":"Playing from an external source. Upcoming queue items are only available for Music Assistant playback.","queue.loading":"Loading queue...","queue.items_count":"{count} tracks in queue","queue.error":"Could not load queue details.","toast.playing":"Starting {title} on {player}...","toast.queued_next":"Playing {title} next on {player}.","toast.queued_add":"Added {title} to queue on {player}.","toast.play_error":"Could not start playback on {player}."},da:{"card.name":"MJ Musikkort","card.description":"F\xF8rsteparts Music Assistant-afspiller med global s\xF8gning, bibliotek og h\xF8jttalergruppering.","editor.title":"Korttitel (valgfri)","editor.default_tab":"Standardfane","editor.tab_library":"Bibliotek","editor.tab_search":"S\xF8g","editor.tab_speakers":"H\xF8jttalere","editor.tab_queue":"K\xF8","tabs.library":"Bibliotek","tabs.search":"S\xF8g","tabs.speakers":"H\xF8jttalere","tabs.queue":"K\xF8","player.idle":"Klar til afspilning","player.paused":"Sat p\xE5 pause","player.playing":"Afspiller","player.buffering":"Indl\xE6ser...","player.loading_track":"Indl\xE6ser {title}...","player.off":"Slukket","player.no_players":"Ingen Music Assistant-h\xF8jttalere fundet.","player.shuffle":"Bland","player.previous":"Forrige nummer","player.play_pause":"Afspil eller pause","player.next":"N\xE6ste nummer","player.repeat":"Gentag","player.mute":"Sl\xE5 lyd til eller fra","player.volume":"Lydstyrke","player.power_off":"Sluk h\xF8jttaler","player.open_ma":"\xC5bn Music Assistant","player.more_info":"\xC5bn afspillerdetaljer","player.manage_group":"Administrer h\xF8jttalergruppe","search.placeholder":"S\xF8g efter sange, kunstnere, album, radio, podcasts...","search.clear":"Ryd s\xF8gning","search.button":"S\xF8g","search.library_only":"Kun bibliotek","search.empty_prompt":"S\xF8g p\xE5 tv\xE6rs af alle tilsluttede udbydere i Music Assistant.","search.recent_title":"Seneste s\xF8gninger","search.clear_recent":"Ryd","search.no_results":"Ingen matchende resultater fundet.","search.loading":"S\xF8ger...","search.error":"S\xF8gning fejlede. Tjek at Music Assistant k\xF8rer.","type.all":"Alle","type.track":"Numre","type.album":"Album","type.artist":"Kunstnere","type.playlist":"Playlister","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Nummer","badge.album":"Album","badge.artist":"Kunstner","badge.playlist":"Playliste","badge.radio":"Radio","badge.podcast":"Podcast","action.play_now":"Afspil nu","action.play_next":"Afspil n\xE6ste","action.add_queue":"Tilf\xF8j til k\xF8","library.favorites":"Favoritter","library.refresh":"Opdater","library.view_list":"Skift til listevisning","library.view_grid":"Skift til gittervisning","library.loading":"Indl\xE6ser bibliotek...","library.empty":"Ingen elementer i denne kategori endnu.","library.error":"Kunne ikke indl\xE6se bibliotek fra Music Assistant.","library.retry":"Pr\xF8v igen","speakers.group_hint":"Tryk p\xE5 h\xF8jttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.","speakers.reorder":"Sort\xE9r","speakers.reorder_done":"F\xE6rdig","speakers.reorder_reset":"Nulstil r\xE6kkef\xF8lge","speakers.move_up":"Flyt op","speakers.move_down":"Flyt ned","speakers.main":"Hoved","speakers.move_here":"Flyt hertil","speakers.grouped":"Grupperet","speakers.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","speakers.transfer_ok":"Flyttede afspilning til {name}.","speakers.transfer_error":"Kunne ikke flytte afspilning til {name}.","queue.now_playing":"Afspiller nu","queue.up_next":"N\xE6ste i k\xF8en","queue.empty":"Afspilningsk\xF8en er tom lige nu.","queue.external_source":"Afspiller fra en ekstern kilde. Kommende numre i k\xF8en vises kun ved afspilning via Music Assistant.","queue.loading":"Indl\xE6ser k\xF8...","queue.items_count":"{count} numre i k\xF8en","queue.error":"Kunne ikke hente k\xF8detaljer.","toast.playing":"Starter {title} p\xE5 {player}...","toast.queued_next":"Afspiller {title} som n\xE6ste p\xE5 {player}.","toast.queued_add":"Tilf\xF8jede {title} til k\xF8en p\xE5 {player}.","toast.play_error":"Kunne ikke starte afspilning p\xE5 {player}."}};function Bt(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function F(i,e="en",t={}){let r=(Kn[e]||Kn.en)[i]??Kn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function N(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function xe(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function vl(i,e){if(e?.music_assistant_path)return String(e.music_assistant_path);let t=i?.panels||{};for(let[n,r]of Object.entries(t)){let a=String(n||"").toLowerCase(),o=String(r?.url_path||n||"");if(a.includes("music_assistant")||a==="mass"||o.toLowerCase().includes("music_assistant"))return o.startsWith("/")?o:`/${o}`}return null}function Yn(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,d=i.classList.contains("mj-seek-slider"),c=p=>{let m=i.getBoundingClientRect();if(m.width<=0)return t;let g=d?Math.max(0,Math.min(1,(p-m.left)/m.width)):Math.max(0,Math.min(1,(p-(m.left+9))/Math.max(1,m.width-18)));return Math.round(t+g*(n-t))},h=p=>{let m=Math.max(t,Math.min(n,Number(p))),g=n>t?(m-t)/(n-t):0,f=g*100;return i.style.setProperty("--slider-pct",`${f.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(m)),i.setAttribute("data-value",String(m)),m};i.addEventListener("pointerdown",p=>{if(!(r||p.button>0))if(p.stopPropagation(),o=p.pointerId,s=p.clientX,l=p.clientY,p.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.();let m=h(c(p.clientX));e.onInput?.(m)}else a="pending"}),i.addEventListener("pointermove",p=>{if(p.pointerId!==o||a==="idle"||a==="cancelled")return;let m=p.clientX-s,g=p.clientY-l;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(m)){a="cancelled";return}if(Math.abs(m)>=8&&Math.abs(m)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){p.stopPropagation();let f=h(c(p.clientX));e.onInput?.(f)}});let u=(p,m)=>{if(p.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!m){let f=h(c(p.clientX));e.onCommit?.(f)}e.onDragEnd?.()}else if(g==="pending"&&!m){let f=h(c(p.clientX));e.onInput?.(f),e.onCommit?.(f)}};i.addEventListener("pointerup",p=>u(p,!1)),i.addEventListener("pointercancel",p=>u(p,!0)),i.addEventListener("click",p=>p.stopPropagation()),i.addEventListener("keydown",p=>{if(r)return;let m=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(p.key==="ArrowRight"||p.key==="ArrowUp"){p.preventDefault();let f=h(m+g);e.onInput?.(f),e.onCommit?.(f)}else if(p.key==="ArrowLeft"||p.key==="ArrowDown"){p.preventDefault();let f=h(m-g);e.onInput?.(f),e.onCommit?.(f)}})}function wa(i,e){try{let t=window.localStorage.getItem(i);return t?JSON.parse(t)??e:e}catch{return e}}function Bi(i,e){try{window.localStorage.setItem(i,JSON.stringify(e))}catch{}}function _i(i){if(!Number.isFinite(i)||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),r=e%60;return t>0?`${t}:${String(n).padStart(2,"0")}:${String(r).padStart(2,"0")}`:`${n}:${String(r).padStart(2,"0")}`}function xa(i){return String(i||"").replace(/\s*\(Music Assistant\)\s*$/i,"").replace(/\s+Music Assistant\s*$/i,"").trim()}function Fi(i){if(!i||typeof i!="object")return"";let e=i.media_item?.album?.image,t=[typeof i.image=="string"?i.image:i.image?.path,i.image_url,i.media_item?.image&&(typeof i.media_item.image=="string"?i.media_item.image:i.media_item.image?.path),i.media_item?.metadata?.images?.[0]?.path,typeof e=="string"?e:e?.path,i.media_item?.album?.metadata?.images?.[0]?.path,i.metadata?.images?.[0]?.path];for(let n of t)if(typeof n=="string"&&n.trim()&&!vi.has(n.trim()))return n.trim();return""}function ka(i){return String(i||"").trim().toLowerCase().replace(/\s+/g," ")}function Ea(i){return!i||typeof i!="object"?"":String(i.media_item?.name||i.name||"").trim()}function Sa(i,e){if(!i||typeof i!="object"||i.active===!1)return!1;let t=String(i.state||"").toLowerCase();if(e?.isPlaying&&t&&["idle","off","standby"].includes(t))return!1;let n=ka(e?.title);if(n){let r=ka(Ea(i.current_item));if(!r||r!==n&&!r.includes(n)&&!n.includes(r))return!1}return!0}function zi(i){if(!i||typeof i!="object")return"";let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=Array.isArray(e.artists)?e.artists.map(r=>r?.name).filter(Boolean):e.artist?[typeof e.artist=="string"?e.artist:e.artist?.name].filter(Boolean):[],n=typeof e.album=="string"?e.album:e.album?.name||"";return[t.join(", "),n].filter(Boolean).join(" \xB7 ")}function Xn(i){switch(String(i||"").toLowerCase()){case"album":return"mdi:album";case"artist":return"mdi:account-music";case"playlist":return"mdi:playlist-music";case"radio":return"mdi:radio";case"podcast":return"mdi:podcast";default:return"mdi:music-note"}}function wl(i){if(!i||typeof i!="object")return[];let e=[["tracks","track"],["albums","album"],["artists","artist"],["playlists","playlist"],["radio","radio"],["podcasts","podcast"],["audiobooks","audiobook"]],t=[],n=new Set;for(let[r,a]of e){let o=i[r];if(Array.isArray(o))for(let s of o){if(!s||typeof s!="object")continue;let l=s.uri||s.item_id||"";!l||n.has(l)||(n.add(l),t.push({uri:l,name:s.name||l,subtitle:zi(s),mediaType:String(s.media_type||a).toLowerCase(),image:Fi(s),favorite:s.favorite===!0}))}}if(t.length===0&&Array.isArray(i.items))for(let r of i.items){let a=r?.uri||r?.item_id||"";!a||n.has(a)||(n.add(a),t.push({uri:a,name:r.name||a,subtitle:zi(r),mediaType:String(r.media_type||"track").toLowerCase(),image:Fi(r),favorite:r.favorite===!0}))}return t}var Qn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._progressInterval=null,this._searchDebounceTimer=null,this._volumeCommitTimer=null,this._pendingClearTimer=null,this._pendingTransportTimer=null,this._isDraggingSlider=!1,this._shellMounted=!1,this._resolvedConfigEntryId=null,this._configEntryPromise=null,this._selectedEntityId=null;try{let r=window.localStorage.getItem(Wn);r&&(this._selectedEntityId=r)}catch{}let e=wa(Un,[]);this._customSpeakerOrder=Array.isArray(e)?e.filter(r=>typeof r=="string"):[];let t=wa(Gn,[]);this._recentSearches=Array.isArray(t)?t.filter(r=>typeof r=="string"&&r.trim()).slice(0,5):[],this._activeTab="library",this._reorderMode=!1,this._pendingPlayback=null,this._pendingTransport=null,this._pendingGroupPeers=new Map,this._searchQuery="",this._searchTypeFilter="all",this._searchLibraryOnly=!1,this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._searchRequestSeq=0,this._libraryMediaType="playlist",this._libraryFavoritesOnly=!1;let n="grid";try{let r=window.localStorage.getItem(va);(r==="list"||r==="grid")&&(n=r)}catch{}this._libraryViewMode=n,this._libraryCache=new Map,this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryRequestSeq=0,this._libraryRetryTimer=null,this._libraryAutoRetries=0,this._queueData=null,this._queueEntityId="",this._queueLoading=!1,this._queueError="",this._lastQueueKey="",this._queueRequestSeq=0,this._queueRetryTimer=null,this._lastRoomsSig="",this._lastHeroSig="",this._lastTabsSig="",this._lastSpeakersSig="",this._activeProgressMeta=null}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"library",label:"Library"},{value:"search",label:"Search"},{value:"speakers",label:"Speakers"},{value:"queue",label:"Queue"}]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return F(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{default_tab:"library"}}setConfig(e){this._config={default_tab:"library",...e||{}},["library","search","speakers","queue"].includes(this._config.default_tab)&&(this._activeTab=this._config.default_tab),this._config.config_entry_id&&(this._resolvedConfigEntryId=this._config.config_entry_id),this._renderAll(!0)}connectedCallback(){this._renderAll(!0)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null)}set hass(e){let t=!this._hass;if(this._hass=e,!!this.isConnected){if(t){this._renderAll(!0);return}this._isDraggingSlider||this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingSlider&&this._renderAll(!1)},320))}}_showToast(e){e&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}_clearPendingTransport(){this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._pendingTransport=null}_clearPendingPlayback(){this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingPlayback&&(this._pendingPlayback=null,this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel())}_recordRecentSearch(e){let t=String(e||"").trim();if(!t)return;let n=[t,...this._recentSearches.filter(r=>r.toLowerCase()!==t.toLowerCase())].slice(0,5);this._recentSearches=n,Bi(Gn,n)}_discoverSpeakers(){if(!this._hass?.states)return[];let e=new Set(this._config.excluded_entities||[]),t=new Set(this._config.excluded_labels||[]),n=Array.isArray(this._config.entities)?this._config.entities.filter(u=>typeof u=="string"):null,r=this._hass.entities||{},a=this._hass.devices||{},o=this._hass.areas||{},s=this._hass.floors||{},l=n||Object.keys(this._hass.states),d=[];for(let u of l){if(!u.startsWith("media_player.")||e.has(u))continue;let p=this._hass.states[u];if(!p)continue;let m=r[u],g=[],f=m?.device_id||null,b=new Set;for(;f&&!b.has(f)&&g.length<6;){b.add(f);let E=a[f];if(!E)break;g.push(E),f=E.parent_device_id||null}if(!n&&(m?.platform!=="music_assistant"||m&&(m.hidden===!0||m.hidden_by!=null||m.disabled_by!=null)||g.some(E=>E.disabled_by!=null)||t.size>0&&[...Array.isArray(m?.labels)?m.labels:[],...g.flatMap(I=>Array.isArray(I.labels)?I.labels:[])].some(I=>t.has(I))))continue;let y=p.attributes||{},_=Number(y.supported_features||0),w=y.entity_picture_local||y.entity_picture||"",v=w&&!vi.has(w)?w:"",S=typeof y.volume_level=="number"?y.volume_level:null,x=Array.isArray(y.group_members)?y.group_members.filter(E=>typeof E=="string"):[],L=y.device_class==="tv",T=m?.area_id||g.find(E=>E.area_id)?.area_id||"",k=T?o[T]:null,M=k?.floor_id?s[k.floor_id]:null,P=typeof M?.level=="number"?M.level:Number.POSITIVE_INFINITY;d.push({entityId:u,friendlyName:xa(y.friendly_name||u),areaName:k?.name||"",floorLevel:P,state:p.state,isPlaying:p.state==="playing",isPaused:p.state==="paused",isBuffering:p.state==="buffering",isActive:p.state==="playing"||p.state==="paused"||p.state==="buffering",isUnavailable:p.state==="unavailable",title:y.media_title||"",artist:y.media_artist||y.media_series_title||"",album:y.media_album_name||"",pictureUrl:v,icon:y.icon||(L?"mdi:television":"mdi:speaker"),volumePercent:S!==null?Math.round(Math.max(0,Math.min(1,S))*100):50,isMuted:y.is_volume_muted===!0,shuffle:y.shuffle===!0,repeat:String(y.repeat||"off"),mediaDuration:Number(y.media_duration||0),mediaPosition:Number(y.media_position||0),mediaPositionUpdatedAt:y.media_position_updated_at?Date.parse(y.media_position_updated_at):0,groupMembers:x,groupLeaderId:x.length>0?x[0]:u,supportsPause:(_&1)!==0,supportsSeek:(_&2)!==0,supportsVolume:(_&4)!==0,supportsMute:(_&8)!==0,supportsPrev:(_&16)!==0,supportsNext:(_&32)!==0,supportsTurnOff:(_&256)!==0,supportsShuffle:(_&32768)!==0,supportsRepeat:(_&262144)!==0,supportsGrouping:(_&524288)!==0,configEntryId:m?.config_entry_id||g[0]?.primary_config_entry||(Array.isArray(g[0]?.config_entries)?g[0].config_entries[0]:null)||null})}let c=this._customSpeakerOrder.length>0?this._customSpeakerOrder:Array.isArray(this._config.speaker_order)?this._config.speaker_order:[],h=new Map(c.map((u,p)=>[u,p]));return d.sort((u,p)=>{let m=h.has(u.entityId)?h.get(u.entityId):Number.POSITIVE_INFINITY,g=h.has(p.entityId)?h.get(p.entityId):Number.POSITIVE_INFINITY;if(m!==g)return m-g;if(u.floorLevel!==p.floorLevel)return u.floorLevel-p.floorLevel;let f=(u.areaName||"zzz").localeCompare(p.areaName||"zzz");return f!==0?f:u.friendlyName.localeCompare(p.friendlyName)})}_pickSelectedSpeaker(e){if(!e.length)return null;if(this._selectedEntityId){let o=e.find(s=>s.entityId===this._selectedEntityId);if(o)return o}let t=e.find(o=>o.isPlaying&&o.groupLeaderId===o.entityId),n=e.find(o=>o.isPlaying),r=e.find(o=>o.isPaused),a=t||n||r||e[0];return this._selectedEntityId=a.entityId,a}async _resolveConfigEntryId(e){if(this._resolvedConfigEntryId)return this._resolvedConfigEntryId;for(let n of e)if(n.configEntryId)return this._resolvedConfigEntryId=n.configEntryId,this._resolvedConfigEntryId;if(this._configEntryPromise)return this._configEntryPromise;this._configEntryPromise=(async()=>{try{let n=await this._hass?.callWS({type:"config_entries/get",domain:"music_assistant"});if(Array.isArray(n)&&n[0]?.entry_id)return this._resolvedConfigEntryId=n[0].entry_id,this._resolvedConfigEntryId}catch{}if(e[0]?.entityId)try{let n=await this._hass?.callWS({type:"config/entity_registry/get",entity_id:e[0].entityId});if(n?.config_entry_id)return this._resolvedConfigEntryId=n.config_entry_id,this._resolvedConfigEntryId}catch{}return null})();let t=await this._configEntryPromise;return this._configEntryPromise=null,t}async _callMaServiceWithResponse(e,t={},n=void 0){let r={type:"call_service",domain:"music_assistant",service:e,service_data:t,return_response:!0};n&&(r.target=n);let a=await this._hass.callWS(r);return a?.response??a}async _playItem(e,t="replace"){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n),a=Bt(this._config,this._hass);if(!r||!e?.uri||!this._hass)return;xe("light"),(t==="replace"||t==="play")&&(this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:e.uri,title:e.name,image:e.image||"",speakerId:r.entityId,previousTitle:r.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},1e4),this._renderHero(r,n,a,!0),this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel());let o={entity_id:r.entityId,media_id:e.uri,enqueue:t};e.mediaType&&e.mediaType!=="all"&&(o.media_type=e.mediaType);try{await this._hass.callService("music_assistant","play_media",o);let s=t==="next"?"toast.queued_next":t==="add"?"toast.queued_add":"toast.playing";this._showToast(F(s,a,{title:e.name,player:r.friendlyName})),this._activeTab==="queue"&&window.setTimeout(()=>this._loadQueue(!0),800)}catch{this._clearPendingPlayback(),this._renderHero(r,n,a,!0),this._showToast(F("toast.play_error",a,{player:r.friendlyName}))}}async _runSearch(e=null){let t=(e!==null?e:this._searchQuery).trim();this._searchQuery=t;let n=Bt(this._config,this._hass);if(!t){this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._renderSearchResultsOnly();return}let r=++this._searchRequestSeq;this._searchLoading=!0,this._searchError="",this._renderSearchResultsOnly();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(r!==this._searchRequestSeq)return;if(!o){this._searchLoading=!1,this._searchError=F("search.error",n),this._renderSearchResultsOnly();return}let s={config_entry_id:o,name:t,limit:12,library_only:this._searchLibraryOnly};this._searchTypeFilter!=="all"&&(s.media_type=[this._searchTypeFilter]);try{let l=await this._callMaServiceWithResponse("search",s);if(r!==this._searchRequestSeq)return;this._searchResults=wl(l),this._searchHasRun=!0,this._searchLoading=!1,this._searchError="",this._recordRecentSearch(t)}catch{if(r!==this._searchRequestSeq)return;this._searchLoading=!1,this._searchError=F("search.error",n)}this._renderSearchResultsOnly()}async _loadLibrary(e=!1){if(!this._hass)return;let t=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;if(!e&&this._libraryCache.has(t)){this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();return}this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),e&&(this._libraryAutoRetries=0);let n=++this._libraryRequestSeq,r=Bt(this._config,this._hass);this._libraryLoading=!0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(n!==this._libraryRequestSeq)return;if(!o){if(this._libraryAutoRetries<2){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=F("library.error",r),this._libraryErrorMissingEntry=!0,this._renderActivePanel();return}let s={config_entry_id:o,media_type:this._libraryMediaType,limit:24};if(this._libraryFavoritesOnly){let l=this._hass?.services?.music_assistant?.get_library?.fields||{};"favorite"in l?s.favorite=!0:"favorites_only"in l?s.favorites_only=!0:s.favorite=!0}try{let l=await this._callMaServiceWithResponse("get_library",s);if(n!==this._libraryRequestSeq)return;let c=(Array.isArray(l?.items)?l.items:[]).map(h=>({uri:h?.uri||h?.item_id||"",name:h?.name||h?.uri||"",subtitle:zi(h),mediaType:String(h?.media_type||this._libraryMediaType).toLowerCase(),image:Fi(h),favorite:h?.favorite===!0})).filter(h=>h.uri);this._libraryCache.set(t,c),this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0}catch(l){if(n!==this._libraryRequestSeq)return;console.warn("[mj-music-card] get_library failed:",l);let d=String(l?.code||""),c=String(l?.message||"");if(!(d==="invalid_format"||d==="service_validation_error"||c.includes("extra keys"))&&this._libraryAutoRetries<1){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=F("library.error",r),this._libraryErrorMissingEntry=!1}this._renderActivePanel()}async _loadQueue(e=!1,t=!1){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r||!this._hass)return;let a=r.groupLeaderId||r.entityId,o=[a,r.state,r.title,r.artist,r.shuffle?1:0,r.repeat,r.mediaDuration].join("|");if(!e&&o===this._lastQueueKey&&this._queueData)return;this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null),this._lastQueueKey=o;let s=++this._queueRequestSeq,l=Bt(this._config,this._hass);(!this._queueData||this._queueEntityId!==a||e&&!t)&&(this._queueLoading=!0,this._queueError="",this._renderActivePanel());try{let c=await this._callMaServiceWithResponse("get_queue",{},{entity_id:a});if(s!==this._queueRequestSeq)return;let h=c?.[a]||c||null,u=Sa(h,r);if(h&&u){let p=this._hass?.services?.music_assistant?.get_queue?.fields||{},m=Number(h.items||0);if(p.limit&&m>2){let g=Math.max(0,Number(h.current_index||0)),f={limit:25};p.offset&&(f.offset=g);try{let b=await this._callMaServiceWithResponse("get_queue",f,{entity_id:a});if(s!==this._queueRequestSeq)return;let y=b?.[a]||b||null;y&&Array.isArray(y.queue_items)&&(h={...h,queue_items:y.queue_items,queue_offset:p.offset?g:0})}catch{}}}else h&&h.active!==!1&&r.isActive&&!t&&(this._queueRetryTimer=window.setTimeout(()=>{this._queueRetryTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0,!0)},900));this._queueData=h,this._queueEntityId=a,this._queueLoading=!1,this._queueError=""}catch{if(s!==this._queueRequestSeq)return;this._queueLoading=!1,this._queueError=F("queue.error",l)}this._renderActivePanel()}_syncProgressTicker(e){if(e&&e.isPlaying&&e.mediaDuration>0){this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,n=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),r=Math.max(0,Math.min(100,n/this._activeProgressMeta.mediaDuration*100)),a=this.shadowRoot?.getElementById("hero-seek-slider"),o=this.shadowRoot?.getElementById("hero-elapsed");if(a){let s=Math.round(n);a.setAttribute("data-value",String(s)),a.setAttribute("aria-valuenow",String(s)),a.style.setProperty("--slider-pct",`${r.toFixed(1)}%`)}o&&(o.textContent=_i(n))},1e3));return}this._activeProgressMeta=null,this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null)}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let n=e.scrollLeft>4,r=e.scrollLeft+e.clientWidth<e.scrollWidth-4;e.classList.toggle("has-more-left",n),e.classList.toggle("has-more-right",r)};e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(t).observe(e),window.requestAnimationFrame(t)}_jumpToSpeakersTab(){let e=Bt(this._config,this._hass);this._activeTab!=="speakers"&&(this._activeTab="speakers",this._renderTabs(e,!0),this._renderActivePanel())}_ensureShell(){this._shellMounted||(this._shellMounted=!0,this.shadowRoot.innerHTML=`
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
          background: rgba(76, 175, 80, 0.16);
          color: #4caf50;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          max-width: 100%;
          --mdc-icon-size: 13px;
        }
        .hero-pill-btn {
          appearance: none;
          border: 1px solid rgba(76, 175, 80, 0.34);
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hero-pill-btn:hover {
          background: rgba(76, 175, 80, 0.25);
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
          background: rgba(18, 18, 18, 0.68);
          -webkit-backdrop-filter: blur(8px);
          backdrop-filter: blur(8px);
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
          margin: 8px 0 4px;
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
        .panel-flex {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 0;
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
    `)}_attachImgFallbacks(e){e&&e.querySelectorAll("img[data-fallback-icon]").forEach(t=>{t.addEventListener("error",()=>{let n=t.getAttribute("src");n&&(vi.size>150&&vi.clear(),vi.add(n));let r=t.getAttribute("data-fallback-icon")||"mdi:music-note",a=t.getAttribute("data-fallback-class")||"item-thumb-icon",o=document.createElement("span");o.className=a,o.innerHTML=`<ha-icon icon="${N(r)}"></ha-icon>`,t.replaceWith(o)})})}_renderAll(e=!1){this._ensureShell();let t=Bt(this._config,this._hass),n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r){this._syncProgressTicker(null),this.shadowRoot.getElementById("rooms-slot").innerHTML="",this.shadowRoot.getElementById("hero-slot").innerHTML=`<div class="status-msg">${N(F("player.no_players",t))}</div>`,this.shadowRoot.getElementById("tabs-slot").innerHTML="",this.shadowRoot.getElementById("panel-slot").innerHTML="";return}if(this._pendingPlayback&&this._pendingPlayback.speakerId===r.entityId&&r.isPlaying&&r.title&&(r.title!==this._pendingPlayback.previousTitle||Date.now()-this._pendingPlayback.startedAt>1800)&&this._clearPendingPlayback(),this._pendingTransport&&this._pendingTransport.speakerId===r.entityId&&(this._pendingTransport.targetState==="playing"&&r.isPlaying||this._pendingTransport.targetState==="paused"&&!r.isPlaying&&!r.isBuffering)&&this._clearPendingTransport(),this._pendingGroupPeers.size>0){let a=Date.now(),o=new Set(r.groupMembers.length>0?r.groupMembers:[r.entityId]);for(let[s,l]of Array.from(this._pendingGroupPeers.entries()))(o.has(s)===l.targetInGroup||a-l.startedAt>8e3)&&this._pendingGroupPeers.delete(s)}if(this._renderRooms(n,r,e),this._renderHero(r,n,t,e),this._renderTabs(t,e),this._syncProgressTicker(r),e||this._activeTab==="speakers"||this._activeTab==="library"&&this._libraryError&&this._libraryErrorMissingEntry)if(this._activeTab==="library"){let a=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,o=!!(this._resolvedConfigEntryId||n.some(s=>s.configEntryId));this._libraryError&&this._libraryErrorMissingEntry&&o&&!this._libraryLoading?(this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0,this._loadLibrary(!1)):!this._libraryCache.has(a)&&!this._libraryLoading&&!this._libraryError?this._loadLibrary(!1):e&&this._renderActivePanel()}else if(this._activeTab==="queue")this._loadQueue(!1),this._renderActivePanel();else if(this._activeTab==="speakers"){let a=Array.from(this._pendingGroupPeers.keys()).sort().join(","),o=`${this._reorderMode?1:0}|${a}|${n.map(s=>`${s.entityId}:${s.state}:${s.volumePercent}:${s.isMuted?1:0}:${s.groupMembers.join(",")}`).join("|")}`;(e||o!==this._lastSpeakersSig)&&(this._lastSpeakersSig=o,this._renderActivePanel())}else e&&this._renderActivePanel()}_renderRooms(e,t,n){let r=new Map,a=new Set;for(let c of e)if(c.groupMembers.length>1){let h=c.groupMembers[0];r.set(h,c.groupMembers.length);for(let u of c.groupMembers)u!==h&&a.add(u)}let o=e.map(c=>`${c.entityId}:${c.entityId===t.entityId?1:0}:${c.isPlaying?1:0}:${r.get(c.entityId)||0}:${a.has(c.entityId)?1:0}`).join("|");if(!n&&o===this._lastRoomsSig)return;this._lastRoomsSig=o;let s=this.shadowRoot.getElementById("rooms-slot"),l=s.querySelector(".rooms-strip")?.scrollLeft||0;s.innerHTML=`
      <div class="rooms-strip">
        ${e.map(c=>{let h=c.entityId===t.entityId,u=r.get(c.entityId)||0,p=a.has(c.entityId),m=u>1||p;return`
              <button
                type="button"
                class="room-chip ${h?"selected":""} ${c.isPlaying?"playing":""} ${m&&!h?"grouped-member":""}"
                data-speaker-id="${N(c.entityId)}"
              >
                ${c.isPlaying?'<span class="room-dot"></span>':`<ha-icon icon="${N(c.icon)}"></ha-icon>`}
                <span>${N(c.friendlyName)}</span>
                ${u>1?`<span class="room-group-badge">+${u-1}</span>`:p?'<ha-icon class="room-link-icon" icon="mdi:link-variant"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `;let d=s.querySelector(".rooms-strip");d&&(l>0&&(d.scrollLeft=l),this._bindHorizontalOverflowFade(d)),s.querySelectorAll(".room-chip").forEach(c=>{c.addEventListener("click",()=>{let h=c.getAttribute("data-speaker-id");if(!(!h||h===this._selectedEntityId)){xe("selection"),this._selectedEntityId=h;try{window.localStorage.setItem(Wn,h)}catch{}this._lastQueueKey="",this._queueData=null,this._renderAll(!0)}})})}_renderHero(e,t,n,r){let a=this._pendingPlayback&&this._pendingPlayback.speakerId===e.entityId,o=this._pendingTransport&&this._pendingTransport.speakerId===e.entityId,s=!!(a||o||e.isBuffering),l=e.isPlaying&&e.mediaPositionUpdatedAt?Math.max(0,(Date.now()-e.mediaPositionUpdatedAt)/1e3):0,d=e.mediaDuration>0?Math.min(e.mediaDuration,Math.max(0,e.mediaPosition+l)):0,c=e.mediaDuration>0?Math.max(0,Math.min(100,d/e.mediaDuration*100)):0,h=new Map(t.map(E=>[E.entityId,E.friendlyName])),u=e.groupMembers.length>1?e.groupMembers.map(E=>h.get(E)||xa(E)).filter(Boolean):[],p=[e.entityId,e.state,e.title,e.artist,e.album,e.pictureUrl,e.volumePercent,e.isMuted?1:0,e.shuffle?1:0,e.repeat,u.join("+"),Math.round(e.mediaDuration),Math.floor(d/5),a?this._pendingPlayback.uri:"",o?this._pendingTransport.targetState:"",n].join("|");if(!r&&p===this._lastHeroSig)return;this._lastHeroSig=p;let m=a?F("player.loading_track",n,{title:this._pendingPlayback.title}):o||e.isBuffering?F("player.buffering",n):e.isPlaying?F("player.playing",n):e.isPaused?F("player.paused",n):e.state==="off"?F("player.off",n):F("player.idle",n),g=a?this._pendingPlayback.title:e.title||e.friendlyName,f=a&&this._pendingPlayback.image||e.pictureUrl,b=[e.artist,e.album].filter(Boolean).join(" \xB7 ")||e.friendlyName,y=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",_=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",w=e.supportsTurnOff&&e.state!=="off"&&!e.isUnavailable,v=vl(this._hass,this._config),S=this.shadowRoot.getElementById("hero-slot");S.innerHTML=`
      <div class="hero-box">
        ${s?'<div class="hero-loading-bar"><div class="hero-loading-bar-inner"></div></div>':""}
        <div class="hero-top">
          <div class="hero-main-click" id="hero-more-info" role="button" tabindex="0" aria-label="${N(F("player.more_info",n))}">
            <span class="hero-art-slot">
              ${f?`<img class="hero-art" src="${N(f)}" alt="" data-fallback-icon="${N(e.icon)}" data-fallback-class="hero-art-fallback" />`:`<span class="hero-art-fallback"><ha-icon icon="${N(e.icon)}"></ha-icon></span>`}
            </span>
            <div class="hero-info">
              <div class="hero-title">${N(g)}</div>
              <div class="hero-subtitle">${N(b)}</div>
              <div class="hero-status-row">
                <span class="hero-pill ${e.isPlaying||s?"":"hero-pill-muted"}">${N(m)}</span>
                ${u.length>1?`
                      <button type="button" class="hero-pill hero-pill-btn" id="hero-group-pill" aria-label="${N(F("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        <span>${N(u.join(" + "))}</span>
                      </button>
                    `:""}
              </div>
            </div>
          </div>
          <div class="hero-top-actions">
            ${v?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-open-ma-btn" aria-label="${N(F("player.open_ma",n))}" title="${N(F("player.open_ma",n))}">
                    <ha-icon icon="mdi:open-in-new"></ha-icon>
                  </button>
                `:""}
            ${w?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-power-btn" aria-label="${N(F("player.power_off",n))}" title="${N(F("player.power_off",n))}">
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
                  aria-valuenow="${Math.round(d)}"
                  data-value="${Math.round(d)}"
                  style="--slider-pct:${c.toFixed(1)}%;"
                >
                  <div class="mj-slider-rail"><div class="mj-slider-fill"></div></div>
                  <div class="mj-slider-thumb"></div>
                </div>
                <div class="seek-times">
                  <span id="hero-elapsed">${_i(d)}</span>
                  <span>${_i(e.mediaDuration)}</span>
                </div>
              </div>
            `:""}
        <div class="transport-row">
          ${e.supportsShuffle?`
                <button type="button" class="ctrl-btn ghost ${e.shuffle?"active":""}" id="hero-shuffle-btn" aria-label="${N(F("player.shuffle",n))}">
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `:""}
          ${e.supportsPrev?`
                <button type="button" class="ctrl-btn" id="hero-prev-btn" aria-label="${N(F("player.previous",n))}">
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `:""}
          <button type="button" class="ctrl-btn play-primary" id="hero-play-btn" aria-label="${N(F("player.play_pause",n))}">
            ${s?'<span class="mj-spin"></span>':`<ha-icon icon="${e.isPlaying?"mdi:pause":"mdi:play"}"></ha-icon>`}
          </button>
          ${e.supportsNext?`
                <button type="button" class="ctrl-btn" id="hero-next-btn" aria-label="${N(F("player.next",n))}">
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `:""}
          ${e.supportsRepeat?`
                <button type="button" class="ctrl-btn ghost ${e.repeat!=="off"?"active":""}" id="hero-repeat-btn" aria-label="${N(F("player.repeat",n))}">
                  <ha-icon icon="${_}"></ha-icon>
                </button>
              `:""}
        </div>
        ${e.supportsVolume?`
              <div class="volume-row">
                <button type="button" class="ctrl-btn sm ${e.isMuted?"muted":"ghost"}" id="hero-mute-btn" aria-label="${N(F("player.mute",n))}">
                  <ha-icon icon="${y}"></ha-icon>
                </button>
                <div
                  class="mj-slider-track"
                  id="hero-volume-slider"
                  role="slider"
                  tabindex="0"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${e.volumePercent}"
                  aria-label="${N(F("player.volume",n))}"
                  data-value="${e.volumePercent}"
                  style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="volume-pct" id="hero-volume-pct">${e.volumePercent}%</span>
                ${e.supportsGrouping&&t.length>1?`
                      <button type="button" class="ctrl-btn sm ghost ${u.length>1?"active":""}" id="hero-group-btn" aria-label="${N(F("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${u.length>1?`<span class="btn-count-dot">${u.length}</span>`:""}
                      </button>
                    `:""}
              </div>
            `:""}
      </div>
    `,this._attachImgFallbacks(S),S.querySelector("#hero-open-ma-btn")?.addEventListener("click",()=>{v&&(xe("selection"),window.history.pushState(null,"",v),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})))}),S.querySelector("#hero-group-pill")?.addEventListener("click",E=>{E.stopPropagation(),xe("selection"),this._jumpToSpeakersTab()}),S.querySelector("#hero-group-btn")?.addEventListener("click",()=>{xe("selection"),this._jumpToSpeakersTab()}),S.querySelector("#hero-power-btn")?.addEventListener("click",()=>{xe("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),S.querySelector("#hero-more-info")?.addEventListener("click",E=>{E.target.closest("button")||(xe("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0})))}),S.querySelector("#hero-play-btn")?.addEventListener("click",()=>{if(s)return;xe("light");let E=e.isPlaying?"paused":"playing";this._pendingTransportTimer!==null&&window.clearTimeout(this._pendingTransportTimer),this._pendingTransport={speakerId:e.entityId,targetState:E,startedAt:Date.now()},this._pendingTransportTimer=window.setTimeout(()=>{this._pendingTransportTimer=null,this._clearPendingTransport(),this._renderAll(!0)},9e3),this._renderHero(e,t,n,!0),Promise.resolve(this._hass?.callService("media_player","media_play_pause",{entity_id:e.entityId})).catch(()=>{this._clearPendingTransport(),this._renderAll(!0)})});let x=()=>{this._activeTab==="queue"&&window.setTimeout(()=>{this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0)},700)};S.querySelector("#hero-prev-btn")?.addEventListener("click",()=>{xe("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId}),x()}),S.querySelector("#hero-next-btn")?.addEventListener("click",()=>{xe("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId}),x()}),S.querySelector("#hero-shuffle-btn")?.addEventListener("click",()=>{xe("light"),this._hass?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle}),x()}),S.querySelector("#hero-repeat-btn")?.addEventListener("click",()=>{xe("light");let E=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._hass?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:E}),x()}),S.querySelector("#hero-mute-btn")?.addEventListener("click",()=>{xe("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.entityId,is_volume_muted:!e.isMuted})});let L=S.querySelector("#hero-seek-slider"),T=S.querySelector("#hero-elapsed");Yn(L,{min:0,max:Math.max(1,Math.round(e.mediaDuration)),disabled:!e.supportsSeek,onDragStart:()=>{this._isDraggingSlider=!0},onInput:E=>{T&&(T.textContent=_i(E))},onCommit:E=>{this._hass?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number(E)})},onDragEnd:()=>{this._isDraggingSlider=!1}});let k=S.querySelector("#hero-volume-slider"),M=S.querySelector("#hero-volume-pct"),P=E=>{let I=Math.max(0,Math.min(1,Number(E)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.entityId,volume_level:Number(I.toFixed(2))})};Yn(k,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:E=>{M&&(M.textContent=`${E}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,P(Number(k.getAttribute("data-value")??E))},120))},onCommit:E=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),P(E)},onDragEnd:()=>{this._isDraggingSlider=!1}})}_renderTabs(e,t){let n=`${this._activeTab}|${e}`;if(!t&&n===this._lastTabsSig)return;this._lastTabsSig=n;let r=[{id:"library",icon:"mdi:music-box-multiple-outline",label:F("tabs.library",e)},{id:"search",icon:"mdi:magnify",label:F("tabs.search",e)},{id:"speakers",icon:"mdi:speaker-multiple",label:F("tabs.speakers",e)},{id:"queue",icon:"mdi:playlist-play",label:F("tabs.queue",e)}],a=this.shadowRoot.getElementById("tabs-slot");a.innerHTML=`
      <div class="tabs-bar">
        ${r.map(o=>`
              <button
                type="button"
                class="tab-btn ${this._activeTab===o.id?"active":""}"
                data-tab="${o.id}"
              >
                <ha-icon icon="${o.icon}"></ha-icon>
                <span>${N(o.label)}</span>
              </button>
            `).join("")}
      </div>
    `,a.querySelectorAll(".tab-btn").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-tab");!s||s===this._activeTab||(xe("selection"),this._activeTab=s,s!=="speakers"&&(this._reorderMode=!1),this._renderTabs(e,!0),s==="library"?this._loadLibrary(!1):s==="queue"?this._loadQueue(!0):this._renderActivePanel())})})}_renderActivePanel(){let e=this.shadowRoot.getElementById("panel-slot");if(!e)return;let t=Bt(this._config,this._hass);this._activeTab==="search"?this._renderSearchTab(e,t):this._activeTab==="library"?this._renderLibraryTab(e,t):this._activeTab==="speakers"?this._renderSpeakersTab(e,t):this._activeTab==="queue"&&this._renderQueueTab(e,t)}_renderSearchTab(e,t){let n=[{id:"all",label:F("type.all",t)},{id:"track",label:F("type.track",t)},{id:"album",label:F("type.album",t)},{id:"artist",label:F("type.artist",t)},{id:"playlist",label:F("type.playlist",t)},{id:"radio",label:F("type.radio",t)},{id:"podcast",label:F("type.podcast",t)}];e.innerHTML=`
      <div class="panel-flex">
        <div class="search-bar">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="search-input"
            id="music-search-input"
            value="${N(this._searchQuery)}"
            placeholder="${N(F("search.placeholder",t))}"
            autocomplete="off"
          />
          <button type="button" class="mini-action-btn" id="music-search-clear" style="${this._searchQuery?"":"display:none;"}" aria-label="${N(F("search.clear",t))}">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <button type="button" class="mini-action-btn play" id="music-search-submit" aria-label="${N(F("search.button",t))}">
            <ha-icon icon="mdi:arrow-right"></ha-icon>
          </button>
        </div>
        <div class="filter-row" id="search-filters">
          ${n.map(o=>`
                <button type="button" class="filter-chip ${this._searchTypeFilter===o.id?"active":""}" data-search-type="${o.id}">
                  ${N(o.label)}
                </button>
              `).join("")}
          <button type="button" class="filter-chip ${this._searchLibraryOnly?"active":""}" id="search-lib-only-btn">
            <ha-icon icon="${this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"}"></ha-icon>
            <span>${N(F("search.library_only",t))}</span>
          </button>
        </div>
        <div class="panel-scroll" id="search-results-slot"></div>
      </div>
    `;let r=e.querySelector("#music-search-input"),a=e.querySelector("#music-search-clear");this._bindHorizontalOverflowFade(e.querySelector("#search-filters")),r?.addEventListener("input",()=>{this._searchQuery=r.value,a&&(a.style.display=this._searchQuery?"":"none"),this._searchDebounceTimer!==null&&window.clearTimeout(this._searchDebounceTimer),this._searchQuery.trim().length>=2?this._searchDebounceTimer=window.setTimeout(()=>{this._searchDebounceTimer=null,this._runSearch(r.value)},450):this._searchQuery.trim()||this._runSearch("")}),r?.addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._runSearch(r.value))}),a?.addEventListener("click",()=>{xe("selection"),r&&(r.value="",r.focus()),this._runSearch("")}),e.querySelector("#music-search-submit")?.addEventListener("click",()=>{xe("selection"),this._runSearch(r?r.value:this._searchQuery)}),e.querySelectorAll("[data-search-type]").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-search-type");!s||s===this._searchTypeFilter||(xe("selection"),this._searchTypeFilter=s,e.querySelectorAll("[data-search-type]").forEach(l=>{l.classList.toggle("active",l.getAttribute("data-search-type")===s)}),this._searchQuery.trim()&&this._runSearch(this._searchQuery))})}),e.querySelector("#search-lib-only-btn")?.addEventListener("click",o=>{xe("selection"),this._searchLibraryOnly=!this._searchLibraryOnly;let s=o.currentTarget;s.classList.toggle("active",this._searchLibraryOnly);let l=s.querySelector("ha-icon");l&&l.setAttribute("icon",this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"),this._searchQuery.trim()&&this._runSearch(this._searchQuery)}),this._renderSearchResultsOnly()}_renderSearchResultsOnly(){let e=this.shadowRoot?.getElementById("search-results-slot");if(!e)return;let t=Bt(this._config,this._hass);if(this._searchLoading){e.innerHTML=`<div class="status-msg">${N(F("search.loading",t))}</div>`;return}if(this._searchError){e.innerHTML=`<div class="status-msg">${N(this._searchError)}</div>`;return}if(!this._searchHasRun){this._recentSearches.length>0?(e.innerHTML=`
          <div class="recent-box">
            <div class="recent-header">
              <span>${N(F("search.recent_title",t))}</span>
              <button type="button" class="text-link-btn" id="clear-recent-btn">${N(F("search.clear_recent",t))}</button>
            </div>
            <div class="recent-chips">
              ${this._recentSearches.map(r=>`
                    <button type="button" class="filter-chip" data-recent-query="${N(r)}">
                      <ha-icon icon="mdi:history"></ha-icon>
                      <span>${N(r)}</span>
                    </button>
                  `).join("")}
            </div>
          </div>
        `,e.querySelector("#clear-recent-btn")?.addEventListener("click",()=>{xe("selection"),this._recentSearches=[],Bi(Gn,[]),this._renderSearchResultsOnly()}),e.querySelectorAll("[data-recent-query]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-recent-query")||"";if(!a)return;xe("selection");let o=this.shadowRoot?.getElementById("music-search-input"),s=this.shadowRoot?.getElementById("music-search-clear");o&&(o.value=a),s&&(s.style.display=""),this._runSearch(a)})})):e.innerHTML=`<div class="status-msg">${N(F("search.empty_prompt",t))}</div>`;return}if(this._searchResults.length===0){e.innerHTML=`<div class="status-msg">${N(F("search.no_results",t))}</div>`;return}let n=this._pendingPlayback?.uri||"";e.innerHTML=`
      <div class="results-list">
        ${this._searchResults.map((r,a)=>{let o=F(`badge.${r.mediaType}`,t),s=Xn(r.mediaType),l=!!(n&&n===r.uri);return`
              <div class="result-row ${l?"is-loading":""}">
                <div class="result-main" data-play-idx="${a}">
                  ${r.image?`<img class="item-thumb" src="${N(r.image)}" alt="" data-fallback-icon="${s}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${s}"></ha-icon></span>`}
                  <div class="item-text">
                    <div class="item-title">${N(r.name)}</div>
                    <div class="item-sub">
                      <span class="type-tag">${N(o)}</span>
                      ${r.subtitle?`<span>${N(r.subtitle)}</span>`:""}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <button type="button" class="mini-action-btn play" data-action-idx="${a}" data-enqueue="replace" aria-label="${N(F("action.play_now",t))}">
                    ${l?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="next" aria-label="${N(F("action.play_next",t))}">
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="add" aria-label="${N(F("action.add_queue",t))}">
                    <ha-icon icon="mdi:playlist-plus"></ha-icon>
                  </button>
                </div>
              </div>
            `}).join("")}
      </div>
    `,this._attachImgFallbacks(e),e.querySelectorAll("[data-play-idx]").forEach(r=>{r.addEventListener("click",()=>{let a=this._searchResults[Number(r.getAttribute("data-play-idx"))];a&&this._playItem(a,"replace")})}),e.querySelectorAll("[data-action-idx]").forEach(r=>{r.addEventListener("click",a=>{a.stopPropagation();let o=this._searchResults[Number(r.getAttribute("data-action-idx"))],s=r.getAttribute("data-enqueue")||"replace";o&&this._playItem(o,s)})})}_renderLibraryTab(e,t){let n=[{id:"playlist",label:F("type.playlist",t),icon:"mdi:playlist-music"},{id:"radio",label:F("type.radio",t),icon:"mdi:radio"},{id:"album",label:F("type.album",t),icon:"mdi:album"},{id:"track",label:F("type.track",t),icon:"mdi:music-note"},{id:"artist",label:F("type.artist",t),icon:"mdi:account-music"},{id:"podcast",label:F("type.podcast",t),icon:"mdi:podcast"}],r=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,a=this._libraryCache.get(r)||[],o=this._pendingPlayback?.uri||"",s="";this._libraryLoading?s=`<div class="status-msg">${N(F("library.loading",t))}</div>`:this._libraryError?s=`
        <div class="retry-wrap">
          <div class="status-msg" style="padding:0;">${N(this._libraryError)}</div>
          <button type="button" class="filter-chip active" id="lib-retry-btn">
            <ha-icon icon="mdi:refresh"></ha-icon>
            <span>${N(F("library.retry",t))}</span>
          </button>
        </div>
      `:a.length===0?s=`<div class="status-msg">${N(F("library.empty",t))}</div>`:this._libraryViewMode==="list"?s=`
        <div class="results-list" style="margin-top:4px;">
          ${a.map((g,f)=>{let b=Xn(g.mediaType),y=!!(o&&o===g.uri);return`
                <div class="result-row ${y?"is-loading":""}">
                  <div class="result-main" data-lib-idx="${f}">
                    ${g.image?`<img class="item-thumb" src="${N(g.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${b}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${N(g.name)}</div>
                      ${g.subtitle?`<div class="item-sub">${N(g.subtitle)}</div>`:""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${f}" data-enqueue="replace" aria-label="${N(F("action.play_now",t))}">
                      ${y?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="next" aria-label="${N(F("action.play_next",t))}">
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="add" aria-label="${N(F("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                </div>
              `}).join("")}
        </div>
      `:s=`
        <div class="library-grid">
          ${a.map((g,f)=>{let b=Xn(g.mediaType),y=!!(o&&o===g.uri);return`
                <div class="lib-tile ${y?"is-loading":""}" data-lib-idx="${f}">
                  <div class="lib-art-box">
                    ${g.image?`<img src="${N(g.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="lib-fallback" />`:`<ha-icon icon="${b}"></ha-icon>`}
                    ${y?'<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>':""}
                    <button type="button" class="lib-queue-btn" data-lib-queue-idx="${f}" aria-label="${N(F("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                  <div class="lib-caption">
                    <div class="lib-name">${N(g.name)}</div>
                    ${g.subtitle?`<div class="lib-sub">${N(g.subtitle)}</div>`:""}
                  </div>
                </div>
              `}).join("")}
        </div>
      `;let l=this._libraryViewMode==="grid"?F("library.view_list",t):F("library.view_grid",t),d=this._libraryViewMode==="grid"?"mdi:view-list":"mdi:view-grid",c=F("library.favorites",t),h=e.querySelector("#lib-panel-root");if(!h||h.getAttribute("data-lang")!==t){e.innerHTML=`
        <div class="panel-flex" id="lib-panel-root" data-lang="${N(t)}">
          <div class="lib-toolbar">
            <div class="filter-row" id="lib-filter-row">
              ${n.map(f=>`
                    <button type="button" class="filter-chip ${this._libraryMediaType===f.id?"active":""}" data-lib-type="${f.id}">
                      <ha-icon icon="${f.icon}"></ha-icon>
                      <span>${N(f.label)}</span>
                    </button>
                  `).join("")}
            </div>
            <div class="lib-toolbar-actions">
              <button
                type="button"
                class="mini-action-btn ${this._libraryFavoritesOnly?"fav-active":""}"
                id="lib-fav-btn"
                aria-pressed="${this._libraryFavoritesOnly?"true":"false"}"
                aria-label="${N(c)}"
                title="${N(c)}"
              >
                <ha-icon icon="${this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-view-toggle-btn" aria-label="${N(l)}" title="${N(l)}">
                <ha-icon icon="${d}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${N(F("library.refresh",t))}" title="${N(F("library.refresh",t))}">
                <ha-icon icon="mdi:refresh"></ha-icon>
              </button>
            </div>
          </div>
          <div class="panel-scroll" id="lib-body-slot"></div>
        </div>
      `,h=e.querySelector("#lib-panel-root");let g=h?.querySelector("#lib-filter-row");g&&this._bindHorizontalOverflowFade(g),h?.querySelectorAll("[data-lib-type]").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-lib-type");!b||b===this._libraryMediaType||(xe("selection"),this._libraryMediaType=b,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1))})}),h?.querySelector("#lib-fav-btn")?.addEventListener("click",()=>{xe("selection"),this._libraryFavoritesOnly=!this._libraryFavoritesOnly,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1)}),h?.querySelector("#lib-view-toggle-btn")?.addEventListener("click",()=>{xe("selection"),this._libraryViewMode=this._libraryViewMode==="grid"?"list":"grid";try{window.localStorage.setItem(va,this._libraryViewMode)}catch{}this._renderActivePanel()}),h?.querySelector("#lib-refresh-btn")?.addEventListener("click",()=>{xe("selection"),this._loadLibrary(!0)})}else{h.querySelectorAll("[data-lib-type]").forEach(b=>{b.classList.toggle("active",b.getAttribute("data-lib-type")===this._libraryMediaType)});let g=h.querySelector("#lib-fav-btn");if(g){g.classList.toggle("fav-active",this._libraryFavoritesOnly),g.setAttribute("aria-pressed",this._libraryFavoritesOnly?"true":"false");let b=g.querySelector("ha-icon");b&&b.setAttribute("icon",this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline")}let f=h.querySelector("#lib-view-toggle-btn");if(f){f.setAttribute("aria-label",l),f.setAttribute("title",l);let b=f.querySelector("ha-icon");b&&b.setAttribute("icon",d)}}let u=h?.querySelector("#lib-body-slot");if(!u)return;let m=(u.getAttribute("data-cache-key")||"")===r?u.scrollTop:0;u.setAttribute("data-cache-key",r),u.innerHTML=s,u.scrollTop=m,this._attachImgFallbacks(u),u.querySelector("#lib-retry-btn")?.addEventListener("click",()=>{xe("selection"),this._loadLibrary(!0)}),u.querySelectorAll("[data-lib-idx]").forEach(g=>{g.addEventListener("click",()=>{let f=a[Number(g.getAttribute("data-lib-idx"))];f&&this._playItem(f,"replace")})}),u.querySelectorAll("[data-lib-action-idx]").forEach(g=>{g.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(g.getAttribute("data-lib-action-idx"))],y=g.getAttribute("data-enqueue")||"replace";b&&this._playItem(b,y)})}),u.querySelectorAll("[data-lib-queue-idx]").forEach(g=>{g.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(g.getAttribute("data-lib-queue-idx"))];b&&this._playItem(b,"add")})})}_moveSpeakerOrder(e,t,n){let r=t+n;if(r<0||r>=e.length)return;let a=e.map(s=>s.entityId),[o]=a.splice(t,1);a.splice(r,0,o),this._customSpeakerOrder=a,Bi(Un,a),xe("selection"),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}_renderSpeakersTab(e,t){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r){e.innerHTML="";return}let a=r.groupLeaderId||r.entityId,o=new Set(r.groupMembers.length>0?r.groupMembers:[r.entityId]);e.innerHTML=`
      <div class="panel-flex">
        <div class="speakers-toolbar">
          <div class="speaker-hint">${N(F("speakers.group_hint",t,{name:r.friendlyName}))}</div>
          <div class="speakers-toolbar-actions">
            ${this._reorderMode&&this._customSpeakerOrder.length>0?`
                  <button type="button" class="filter-chip" id="speakers-reset-order-btn">
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${N(F("speakers.reorder_reset",t))}</span>
                  </button>
                `:""}
            ${n.length>1?`
                  <button type="button" class="filter-chip ${this._reorderMode?"active":""}" id="speakers-reorder-btn">
                    <ha-icon icon="${this._reorderMode?"mdi:check":"mdi:sort"}"></ha-icon>
                    <span>${N(F(this._reorderMode?"speakers.reorder_done":"speakers.reorder",t))}</span>
                  </button>
                `:""}
          </div>
        </div>
        <div class="panel-scroll">
          <div class="speakers-list" style="margin-top:0;">
        ${n.map((s,l)=>{let d=s.entityId===a,c=d||o.has(s.entityId),h=this._pendingGroupPeers.has(s.entityId),u=!this._reorderMode&&r.isActive&&s.entityId!==r.entityId&&!s.isUnavailable,p=!this._reorderMode&&!h&&r.supportsGrouping&&s.supportsGrouping&&!d&&!s.isUnavailable;return`
              <div class="speaker-row ${c?"in-group":""} ${h?"is-pending":""}">
                <div class="speaker-row-top">
                  <button
                    type="button"
                    class="speaker-toggle"
                    data-group-id="${N(s.entityId)}"
                    data-group-name="${N(s.friendlyName)}"
                    data-in-group="${c?"1":"0"}"
                    ${p?"":"disabled"}
                  >
                    ${r.supportsGrouping&&s.supportsGrouping?`<span class="check-box ${c&&!h?"checked":""}">${h?'<span class="mj-spin-green"></span>':`<ha-icon icon="${c?"mdi:check":"mdi:plus"}"></ha-icon>`}</span>`:`<span class="check-box"><ha-icon icon="${N(s.icon)}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${N(s.friendlyName)}</div>
                      <div class="item-sub">
                        ${d?`<span class="type-tag">${N(F("speakers.main",t))}</span>`:""}
                        <span>${N(s.title||(s.isPlaying?F("player.playing",t):F("player.idle",t)))}</span>
                      </div>
                    </div>
                  </button>
                  ${this._reorderMode?`
                        <div class="row-actions">
                          <button type="button" class="mini-action-btn" data-move-idx="${l}" data-move-dir="-1" ${l===0?"disabled":""} aria-label="${N(F("speakers.move_up",t))}">
                            <ha-icon icon="mdi:arrow-up"></ha-icon>
                          </button>
                          <button type="button" class="mini-action-btn" data-move-idx="${l}" data-move-dir="1" ${l===n.length-1?"disabled":""} aria-label="${N(F("speakers.move_down",t))}">
                            <ha-icon icon="mdi:arrow-down"></ha-icon>
                          </button>
                        </div>
                      `:u?`
                          <button
                            type="button"
                            class="transfer-btn"
                            data-transfer-id="${N(s.entityId)}"
                            data-transfer-name="${N(s.friendlyName)}"
                          >
                            <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                            <span>${N(F("speakers.move_here",t))}</span>
                          </button>
                        `:""}
                </div>
                ${!this._reorderMode&&s.supportsVolume&&!s.isUnavailable?`
                      <div class="volume-row">
                        <div
                          class="mj-slider-track speaker-vol-slider"
                          role="slider"
                          tabindex="0"
                          aria-valuemin="0"
                          aria-valuemax="100"
                          aria-valuenow="${s.volumePercent}"
                          aria-label="${N(s.friendlyName)}"
                          data-vol-id="${N(s.entityId)}"
                          data-value="${s.volumePercent}"
                          style="--slider-pct:${s.volumePercent}%;--slider-ratio:${(s.volumePercent/100).toFixed(4)};"
                        >
                          <div class="mj-slider-rail">
                            <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                          </div>
                        </div>
                        <span class="volume-pct">${s.volumePercent}%</span>
                      </div>
                    `:""}
              </div>
            `}).join("")}
          </div>
        </div>
      </div>
    `,e.querySelector("#speakers-reorder-btn")?.addEventListener("click",()=>{xe("selection"),this._reorderMode=!this._reorderMode,this._lastSpeakersSig="",this._renderActivePanel()}),e.querySelector("#speakers-reset-order-btn")?.addEventListener("click",()=>{xe("selection"),this._customSpeakerOrder=[],Bi(Un,[]),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}),e.querySelectorAll("[data-move-idx]").forEach(s=>{s.addEventListener("click",()=>{let l=Number(s.getAttribute("data-move-idx")),d=Number(s.getAttribute("data-move-dir"));this._moveSpeakerOrder(n,l,d)})}),e.querySelectorAll(".speaker-toggle:not([disabled])").forEach(s=>{s.addEventListener("click",()=>{let l=s.getAttribute("data-group-id"),d=s.getAttribute("data-group-name")||l,c=s.getAttribute("data-in-group")==="1";if(!l||!this._hass||this._pendingGroupPeers.has(l))return;xe("light"),this._pendingGroupPeers.set(l,{targetInGroup:!c,startedAt:Date.now()}),this._lastSpeakersSig="",this._renderActivePanel();let h=c?this._hass.callService("media_player","unjoin",{entity_id:l}):this._hass.callService("media_player","join",{entity_id:a,group_members:[l]});Promise.resolve(h).catch(()=>{this._pendingGroupPeers.delete(l),this._lastSpeakersSig="",this._renderActivePanel(),this._showToast(F("speakers.group_error",t,{name:d}))})})}),e.querySelectorAll(".transfer-btn").forEach(s=>{s.addEventListener("click",async l=>{l.stopPropagation();let d=s.getAttribute("data-transfer-id"),c=s.getAttribute("data-transfer-name")||d;if(!(!d||!this._hass)){xe("medium");try{await this._hass.callService("music_assistant","transfer_queue",{entity_id:d,source_player:r.entityId,auto_play:!0}),this._selectedEntityId=d;try{window.localStorage.setItem(Wn,d)}catch{}this._showToast(F("speakers.transfer_ok",t,{name:c})),this._renderAll(!0)}catch{this._showToast(F("speakers.transfer_error",t,{name:c}))}}})}),e.querySelectorAll(".speaker-vol-slider").forEach(s=>{let l=s.getAttribute("data-vol-id"),d=s.parentElement?.querySelector(".volume-pct"),c=null,h=u=>{let p=Math.max(0,Math.min(1,Number(u)/100));this._hass?.callService("media_player","volume_set",{entity_id:l,volume_level:Number(p.toFixed(2))})};Yn(s,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:u=>{d&&(d.textContent=`${u}%`),c===null&&(c=window.setTimeout(()=>{c=null,h(Number(s.getAttribute("data-value")??u))},120))},onCommit:u=>{c!==null&&(window.clearTimeout(c),c=null),h(u)},onDragEnd:()=>{this._isDraggingSlider=!1}})})}_renderQueueTab(e,t){if(this._queueLoading){e.innerHTML=`<div class="status-msg">${N(F("queue.loading",t))}</div>`;return}if(this._queueError){e.innerHTML=`<div class="status-msg">${N(this._queueError)}</div>`;return}let n=this._pickSelectedSpeaker(this._discoverSpeakers()),r=this._queueData,a=!!r&&Sa(r,n),o=a&&r?.current_item||null,s=a&&r?.next_item||null,l=a?Number(r?.items||0):0,d=[];if(a&&Array.isArray(r?.queue_items)&&r.queue_items.length>0){let u=o?.queue_item_id||"",p=Number(r.current_index??-1),m=Number(r.queue_offset??0);d=r.queue_items.filter((g,f)=>!(!g||u&&g.queue_item_id===u||p>=0&&m+f<=p)).slice(0,20),d.length===0&&s&&(d=[s])}else s&&(d=[s]);let c=({image:u,title:p,subtitle:m,duration:g})=>`
      <div class="result-row">
        <div class="result-main" style="cursor:default;">
          ${u?`<img class="item-thumb" src="${N(u)}" alt="" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`:'<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>'}
          <div class="item-text">
            <div class="item-title">${N(p)}</div>
            <div class="item-sub">${N([m,g>0?_i(g):""].filter(Boolean).join(" \xB7 "))}</div>
          </div>
        </div>
      </div>
    `,h=u=>u?c({image:Fi(u),title:Ea(u),subtitle:zi(u),duration:Number(u.duration||u.media_item?.duration||0)}):"";if(!a&&n?.isActive&&n.title){let u=[n.artist,n.album].filter(Boolean).join(" \xB7 ");e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${N(F("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="queue-section-label">${N(F("queue.now_playing",t))}</div>
            ${c({image:n.pictureUrl,title:n.title,subtitle:u,duration:n.mediaDuration})}
            <div class="status-msg">${N(F("queue.external_source",t))}</div>
          </div>
        </div>
      `}else!o&&d.length===0?e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${N(F("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="status-msg">${N(F("queue.empty",t))}</div>
          </div>
        </div>
      `:e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint">${l>0?N(F("queue.items_count",t,{count:l})):""}</span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${N(F("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${o?`<div class="queue-section-label">${N(F("queue.now_playing",t))}</div>${h(o)}`:""}
            ${d.length>0?`<div class="queue-section-label">${N(F("queue.up_next",t))}</div>${d.map(h).join("")}`:""}
          </div>
        </div>
      `;this._attachImgFallbacks(e),e.querySelector("#queue-refresh-btn")?.addEventListener("click",()=>{xe("selection"),this._loadQueue(!0)})}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-music-card")||customElements.define("mj-music-card",Qn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-music-card")||window.customCards.push({type:"mj-music-card",name:"MJ Music card",description:"First-party Music Assistant player, global provider search, library browser, and multi-room grouping.",preview:!1});var xl={none:1,yellow:2,orange:3,red:4},kl=["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"],Sl=new Set(["meteoalarm","dynamic_weather","dmi","dwd_weather_warnings","nws_alerts","weatheralerts","meteo_france","smhi","bom","environment_canada"]),Ca=new Set(["","0","none","off","no","clear","ok","normal","green","unavailable","unknown"]),$a={1:"wind",2:"snow-ice",3:"thunderstorm",4:"fog",5:"high-temperature",6:"low-temperature",7:"coastal-event",8:"forest-fire",9:"avalanches",10:"rain",11:"flood",12:"rain-flood",13:"flood"},Ta={wind:"mdi:weather-windy","snow-ice":"mdi:weather-snowy-heavy",thunderstorm:"mdi:weather-lightning-rainy",fog:"mdi:weather-fog","high-temperature":"mdi:thermometer-alert","low-temperature":"mdi:snowflake-alert","coastal-event":"mdi:waves-arrow-up","forest-fire":"mdi:fire-alert",avalanches:"mdi:landslide",rain:"mdi:weather-pouring",flood:"mdi:waves-arrow-up","rain-flood":"mdi:weather-pouring"},Ma={yellow:{fg:"#f9a825",bg:"rgba(249, 168, 37, 0.16)",border:"rgba(249, 168, 37, 0.42)",launcherColor:"amber"},orange:{fg:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",border:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",launcherColor:"orange"},red:{fg:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",border:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",launcherColor:"red"}},xi="__mjWeatherLocationHandoff";function qi(i,e={}){if(!i||typeof window>"u")return;let t=e.targetMode||"any",n=Number(e.ttlMs||5e3);window[xi]={entityId:i,targetMode:t,expiresAt:Date.now()+Math.max(500,n)}}function La(i="full",e=1500){if(typeof window>"u")return;let t=window[xi];!t||t.targetMode!==i||(t.expiresAt=Math.min(t.expiresAt,Date.now()+Math.max(250,e)))}function Ia(i="full"){if(typeof window>"u")return null;let e=window[xi];return e?Date.now()>Number(e.expiresAt||0)?(delete window[xi],null):e.targetMode!=="any"&&e.targetMode!==i?null:(delete window[xi],e.entityId||null):null}function Vi(i,e){let t=[],n=new Set,r=e||null;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function wi(i,e,t,n){if(!e||!i?.states?.[e]||t.has(e))return!1;let r=i.entities?.[e];if(r&&(r.hidden===!0||r.hidden_by!=null||r.disabled_by!=null))return!1;let a=Vi(i,r?.device_id);return!(a.some(s=>s.disabled_by!=null)||[...Array.isArray(r?.labels)?r.labels:[],...a.flatMap(s=>Array.isArray(s.labels)?s.labels:[])].some(s=>n.has(s)))}function El(i){let e=i?.user?.id;if(!e||!i?.states)return null;for(let[t,n]of Object.entries(i.states))if(t.startsWith("person.")&&n?.attributes?.user_id===e)return t;return null}function di(i){if(i==null)return"none";let e=String(i).trim().toLowerCase();return!e||Ca.has(e)?"none":e.includes("red")||e.includes("extreme")||e.startsWith("4")||e==="4"?"red":e.includes("orange")||e.includes("severe")||e.startsWith("3")||e==="3"?"orange":(e.includes("yellow")||e.includes("moderate")||e.includes("minor")||e.includes("advisory")||e.startsWith("2")||e==="2","yellow")}function Jn(i){return xl[di(i)]||1}function Kt(i){let e=di(i);return Ma[e]||Ma.yellow}function Zn(i){if(i==null)return"";let e=String(i).trim().toLowerCase();if(!e)return"";let t=e.match(/^(\d{1,2})\b/);if(t){let n=Number(t[1]);if($a[n])return $a[n]}return e.includes("thunder")||e.includes("lightning")||e.includes("torden")?"thunderstorm":e.includes("snow")||e.includes("ice")||e.includes("sleet")||e.includes("sne")||e.includes("is")?"snow-ice":e.includes("wind")||e.includes("gale")||e.includes("storm")||e.includes("bl\xE6st")||e.includes("vind")?"wind":e.includes("fog")||e.includes("t\xE5ge")?"fog":e.includes("high-temp")||e.includes("high temp")||e.includes("heat")||e.includes("varme")||e.includes("hede")?"high-temperature":e.includes("low-temp")||e.includes("low temp")||e.includes("cold")||e.includes("frost")||e.includes("kulde")?"low-temperature":e.includes("coastal")||e.includes("surge")||e.includes("forh\xF8jet vandstand")?"coastal-event":e.includes("flood")||e.includes("oversv\xF8m")?"flood":e.includes("fire")||e.includes("brand")?"forest-fire":e.includes("avalanche")||e.includes("lavine")?"avalanches":e.includes("rain")||e.includes("regn")||e.includes("skybrud")||e.includes("nedb\xF8r")?"rain":""}function Wi(i,e="yellow"){let t=Zn(i);if(t&&Ta[t])return Ta[t];let n=di(e);return n==="red"?"mdi:alert-octagon":n==="orange"?"mdi:alert":"mdi:weather-cloudy-alert"}function $l(i,e,t,n,r){if(!e.startsWith("binary_sensor.")&&!e.startsWith("sensor."))return!1;if(n.has(e))return!0;let a=i?.states?.[e];if(!a)return!1;let o=i.entities?.[e],s=Vi(i,o?.device_id);if([...Array.isArray(o?.labels)?o.labels:[],...s.flatMap(b=>Array.isArray(b.labels)?b.labels:[])].some(b=>String(b).toLowerCase()===r))return!1;let d=String(o?.platform||"").toLowerCase(),c=e.toLowerCase();if(kl.some(b=>d.includes(b)||c.includes(b)))return!1;let h=a.attributes||{},u=String(h.device_class||"").toLowerCase(),p=String(o?.translation_key||"").toLowerCase(),m=Array.isArray(h.warnings)||h.awareness_level!=null||h.highest_level!=null||h.headline!=null&&(h.severity!=null||h.expires!=null||h.onset!=null),g=p.includes("warning")||p.includes("alert")||c.includes("warning")||c.includes("alert")||c.includes("varsel")||c.includes("advarsel"),f=o?.device_id||null;return f&&t.has(f)?e.startsWith("binary_sensor.")?u==="safety"||m||g:m||g:d==="meteoalarm"&&e.startsWith("binary_sensor.")?!0:Sl.has(d)?u==="safety"||m||g:!!(m||(c.includes("weather")||c.includes("vejr")||d.includes("weather"))&&g)}function Tl(i,e,t={}){let n=i?.states?.[e];if(!n)return[];let r=String(n.state??"").trim(),a=r.toLowerCase();if(!r||a==="unavailable"||a==="unknown")return[];let o=e.startsWith("binary_sensor.");if(!(o?a==="on":!Ca.has(a)))return[];let l=n.attributes||{},d=String(l.region_code||t.regionCode||"").trim(),c=String(l.region_name||l.areaDesc||t.regionName||"").trim(),h=t.entityId||"",u=t.name||"";if(Array.isArray(l.warnings)&&l.warnings.length>0){let w=l.warnings.filter(v=>v&&typeof v=="object").map((v,S)=>{let x=di(v.level||v.severity||l.highest_level),L=Number(v.level_rank)||Jn(x),T=String(v.headline||v.event||l.headline||l.friendly_name||e).trim(),k=String(v.event||T).trim(),M=Zn(v.type||k||T),P=v.id||`${d||c||e}:${k||T}:${v.onset||S}`;return{id:String(P),entityId:e,locationEntityId:h,locationName:u,regionCode:d,regionName:c,level:x==="none"?"yellow":x,levelRank:Math.max(2,L),type:M,headline:T,event:k,description:String(v.description||"").trim(),impacts:String(v.impacts||"").trim(),instruction:String(v.instruction||"").trim(),onset:v.onset||null,expires:v.expires||null}});return w.sort((v,S)=>S.levelRank-v.levelRank),w}let p=l.awareness_level??l.highest_level??l.severity??(o?"yellow":r),m=di(p),g=m==="none"?"yellow":m,f=String(l.headline||l.event||l.friendly_name||e).trim(),b=String(l.event||f).trim(),y=Zn(l.awareness_type||b||f),_=String(l.description||(!o&&r!==f?r:"")).trim();return[{id:String(l.identifier||`${d||c||e}:${b||f}:${l.onset||l.effective||""}`),entityId:e,locationEntityId:h,locationName:u,regionCode:d,regionName:c,level:g,levelRank:Math.max(2,Jn(g)),type:y,headline:f,event:b,description:_,impacts:String(l.impacts||"").trim(),instruction:String(l.instruction||"").trim(),onset:l.onset||l.effective||null,expires:l.expires||null}]}function Aa(i,e,t){if(i==null||i==="")return null;let n=Number(i);return!Number.isFinite(n)||n<e||n>t?null:n}function er(i){if(typeof i!="string")return null;let e=i.trim();if(!e)return null;try{return new Intl.DateTimeFormat("en-GB",{timeZone:e}),e}catch{return null}}function ci(i){let e=Aa(i?.latitude,-90,90),t=Aa(i?.longitude,-180,180);return e===null||t===null?{latitude:null,longitude:null}:{latitude:e,longitude:t}}function Ml(i){if(!Array.isArray(i))return[];let e=[];for(let t of i)if(typeof t=="string"&&t.trim())e.push({entity:t.trim()});else if(t&&typeof t=="object"&&typeof t.entity=="string"&&t.entity.trim()){let n=[];if(typeof t.alert_entity=="string"&&t.alert_entity.trim()&&n.push(t.alert_entity.trim()),Array.isArray(t.alert_entities))for(let a of t.alert_entities)typeof a=="string"&&a.trim()&&n.push(a.trim());let r=ci(t);e.push({entity:t.entity.trim(),name:typeof t.name=="string"&&t.name.trim()?t.name.trim():null,person:typeof t.person=="string"&&t.person.trim()?t.person.trim():null,isHome:t.is_home===!0,includeOutdoorSensors:t.include_outdoor_sensors===void 0?null:!!t.include_outdoor_sensors,latitude:r.latitude,longitude:r.longitude,timezone:er(t.timezone||t.time_zone),alertEntities:n})}return e}function Na(i,e){if(!e)return"";let t=[],n=e.trackedPersonId;if(n&&i?.states?.[n]){let o=String(i.states[n].state||"").trim();if(o&&!["not_home","unknown","unavailable"].includes(o.toLowerCase())){let s=o;o.toLowerCase()==="home"&&(s=i.states["zone.home"]?.attributes?.friendly_name||o),s&&s.toLowerCase()!==String(e.name||"").toLowerCase()&&t.push(s)}}let r=String(e.regionName||"").trim(),a=r.toLowerCase();return r&&!["outside_denmark","unknown","unavailable","none"].includes(a)&&!t.some(o=>o.toLowerCase()===a)&&a!==String(e.name||"").toLowerCase()&&t.push(r),t.join(" \xB7 ")}function Yt(i,e={}){if(!i?.states)return{locations:[],defaultLocation:null,userDynamicLocation:null,homeLocation:null,currentUserPersonId:null};let t=new Set(e?.excluded_entities||e?.exclusions?.entities||[]),n=new Set(e?.excluded_labels||e?.exclusions?.labels||[]),r=String(e?.vehicle_label||e?.vehicles?.label||"vehicle").toLowerCase(),a=e?.home_weather_entity||e?.weather?.entity||e?.entity||null,o=Ml(e?.locations||e?.weather?.locations||[]),s=El(i),l=Object.keys(i.states).filter(k=>k.startsWith("weather.")&&wi(i,k,t,n)).sort((k,M)=>{let P=i.states[k]?.attributes?.friendly_name||k,E=i.states[M]?.attributes?.friendly_name||M;return String(P).localeCompare(String(E))}),d=new Map(o.map(k=>[k.entity,k])),c=new Set(o.flatMap(k=>k.alertEntities||[])),h=[];if(o.length>0){for(let k of o)wi(i,k.entity,t,n)&&(k.person&&s&&k.person!==s||k.person&&!s||h.push(k.entity));if(s)for(let k of l){if(h.includes(k))continue;(i.states[k]?.attributes||{}).tracked_entity===s&&h.unshift(k)}}else h=[...l];let u=[];for(let k of h){let M=i.states[k];if(!M)continue;let P=M.attributes||{},E=i.entities?.[k],I=d.get(k)||null,O=String(P.tracking_mode||"").toLowerCase(),R=typeof P.tracked_entity=="string"?P.tracked_entity:null,q=I?.person||(R&&R.startsWith("person.")?R:null),H=O==="dynamic"||!!q,J=!!(H&&s&&q===s);if(!!(H&&q&&q!==s)&&!I)continue;let U=String(P.friendly_name||k).trim(),K=String(P.region_code||"").trim(),ue=String(P.region_name||"").trim(),B=I?.latitude!=null&&I?.longitude!=null?{latitude:I.latitude,longitude:I.longitude}:{latitude:null,longitude:null},C=ci(P),X=q?ci(i.states?.[q]?.attributes):{latitude:null,longitude:null},te=R?ci(i.states?.[R]?.attributes):{latitude:null,longitude:null},le=B.latitude!==null?B:C.latitude!==null?C:X.latitude!==null?X:te,ke=I?.timezone||er(P.timezone||P.time_zone)||null;u.push({entityId:k,deviceId:E?.device_id||null,configName:I?.name||null,name:I?.name||U,friendlyName:U,isDynamic:H,isCurrentUserDynamic:J,trackedEntity:R,trackedPersonId:q,isConfiguredHome:!!I?.isHome,includeOutdoorSensors:I?I.includeOutdoorSensors:null,explicitAlertEntities:(I?.alertEntities||[]).filter(ve=>wi(i,ve,t,n)),regionCode:K,regionName:ue,latitude:le.latitude,longitude:le.longitude,timezone:ke,uvEntityId:null,alertEntityIds:[],activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1})}let p=u.find(k=>k.isConfiguredHome)||u.find(k=>a&&k.entityId===a&&!k.isDynamic)||u.find(k=>k.trackedEntity==="zone.home")||u.find(k=>!k.isDynamic&&(k.entityId.toLowerCase().includes("home")||k.entityId.toLowerCase().includes("hjem")||k.name.toLowerCase()==="home"||k.name.toLowerCase()==="hjem"))||u.find(k=>!k.isDynamic)||u[0]||null,m=ci(i.config),g=ci(i.states?.["zone.home"]?.attributes),f=m.latitude!==null?m:g,b=er(i.config?.time_zone);for(let k of u)if(k.isHome=!!(p&&k.entityId===p.entityId),k.isHome&&((k.latitude===null||k.longitude===null)&&(k.latitude=f.latitude,k.longitude=f.longitude),k.timezone||(k.timezone=b)),k.includeOutdoorSensors===null){let M=k.isCurrentUserDynamic&&k.trackedPersonId&&String(i.states?.[k.trackedPersonId]?.state||"").toLowerCase()==="home";k.includeOutdoorSensors=k.isHome||!!M}o.length===0&&u.sort((k,M)=>{let P=k.isCurrentUserDynamic?0:k.isHome?1:2,E=M.isCurrentUserDynamic?0:M.isHome?1:2;return P!==E?P-E:k.name.localeCompare(M.name)});let y=new Set;for(let k of l){let M=i.entities?.[k]?.device_id;M&&y.add(M)}let _=[];for(let k of Object.keys(i.states))wi(i,k,t,n)&&$l(i,k,y,c,r)&&_.push({entityId:k,deviceId:i.entities?.[k]?.device_id||null,isBinary:k.startsWith("binary_sensor.")});let w=new Set;for(let k of u)for(let M of k.explicitAlertEntities)k.alertEntityIds.includes(M)||k.alertEntityIds.push(M),w.add(M);let v=new Map;for(let k of u)k.deviceId&&!v.has(k.deviceId)&&v.set(k.deviceId,k);if(v.size>0&&i.entities)for(let[k,M]of Object.entries(i.entities)){if(!k.startsWith("sensor.")||!M?.device_id)continue;let P=v.get(M.device_id);if(!P||P.uvEntityId||!wi(i,k,t,n))continue;let E=i.states?.[k],I=String(M.translation_key||"").toLowerCase(),O=k.toLowerCase(),R=String(E?.attributes?.unit_of_measurement||"").toLowerCase();(I==="uv_index"||O.endsWith("_uv_index")||O.includes("uv_index")||R==="uv index")&&(P.uvEntityId=k)}let S=new Map;for(let k of _)k.deviceId&&(S.has(k.deviceId)||S.set(k.deviceId,[]),S.get(k.deviceId).push(k));for(let[k,M]of S.entries()){let P=v.get(k);if(!P){if(y.has(k))for(let O of M)w.add(O.entityId);continue}let E=M.filter(O=>O.isBinary),I=E.length>0?E:M;for(let O of I)P.alertEntityIds.includes(O.entityId)||P.alertEntityIds.push(O.entityId);for(let O of M)w.add(O.entityId)}let x=_.filter(k=>!w.has(k.entityId));for(let k of x){let M=i.states[k.entityId],P=[k.entityId,M?.attributes?.friendly_name||"",M?.attributes?.areaDesc||"",M?.attributes?.region_name||""].join(" ").toLowerCase(),E=u.filter(O=>[O.name,O.regionName].map(q=>String(q||"").trim().toLowerCase()).filter(q=>q.length>=3).some(q=>P.includes(q))),I=E.length===1?E[0]:p||u[0];I&&!I.alertEntityIds.includes(k.entityId)&&I.alertEntityIds.push(k.entityId)}for(let k of u){let M=[],P=new Set;for(let E of k.alertEntityIds){let I=Tl(i,E,k);for(let O of I)P.has(O.id)||(P.add(O.id),M.push(O))}M.sort((E,I)=>I.levelRank-E.levelRank),k.activeAlerts=M,M.length>0&&(k.highestAlertLevel=M[0].level,k.highestAlertRank=M[0].levelRank)}let L=u.find(k=>k.isCurrentUserDynamic)||null,T=L||p||u[0]||null;return{locations:u,defaultLocation:T,userDynamicLocation:L,homeLocation:p,currentUserPersonId:s}}function Pa(i,e={}){let{defaultLocation:t}=Yt(i,e);return t?.entityId||null}function Ra(i,e={}){let{homeLocation:t,defaultLocation:n}=Yt(i,e);return t?.entityId||n?.entityId||null}function Ui(i,e={}){let t=di(e?.home_alert_min_level||e?.weather?.home_alert_min_level||"yellow"),n=Math.max(2,Jn(t)),{userDynamicLocation:r,homeLocation:a}=Yt(i,e),o=[];r&&o.push(r),a&&(!r||a.entityId!==r.entityId)&&o.push(a);let s=[],l=new Set;for(let c of o)for(let h of c.activeAlerts||[]){if(h.levelRank<n)continue;let u=h.id||`${h.regionCode||h.regionName}:${h.event||h.headline}`;l.has(u)||(l.add(u),s.push({...h,isCurrentUserLocation:c.isCurrentUserDynamic,isHomeLocation:c.isHome}))}s.sort((c,h)=>h.levelRank!==c.levelRank?h.levelRank-c.levelRank:c.isCurrentUserLocation!==h.isCurrentUserLocation?c.isCurrentUserLocation?-1:1:String(c.onset||"").localeCompare(String(h.onset||"")));let d=s[0]||null;return{warnings:s,highestLevel:d?d.level:"none",highestRank:d?d.levelRank:1,targetLocationEntityId:d?d.locationEntityId:null,targetLocationName:d&&(d.regionName||d.locationName)||""}}var tr={en:{"card.name":"MJ Navigation tile","card.description":"Native tile-style navigation and summary card with semantic icon badge and chevron.","editor.title":"Title","editor.subtitle":"Subtitle","editor.icon":"Icon","editor.color":"Accent color","editor.navigation_path":"Navigation path","editor.show_chevron":"Show navigation chevron","live.all_healthy":"All systems healthy","live.all_good":"All clear","live.low_battery_one":"1 low battery","live.low_battery_many":"{count} low batteries","live.low_short":"{count} low","live.updates_one":"1 update","live.updates_many":"{count} updates","live.updates_available":"{count} available","live.unavailable_count":"{count} unavailable","live.backup_ok":"Healthy","live.backup_attention":"Attention needed","weather.clear-night":"Clear night","weather.cloudy":"Cloudy","weather.exceptional":"Exceptional","weather.fog":"Fog","weather.hail":"Hail","weather.lightning":"Lightning","weather.lightning-rainy":"Thunderstorm","weather.partlycloudy":"Partly cloudy","weather.pouring":"Heavy rain","weather.rainy":"Rainy","weather.snowy":"Snowy","weather.snowy-rainy":"Sleet","weather.sunny":"Sunny","weather.windy":"Windy","weather.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Navigationsflise","card.description":"Navigations- og statuskort i native Tile-stil med semantisk ikon-badge og pil.","editor.title":"Titel","editor.subtitle":"Undertitel","editor.icon":"Ikon","editor.color":"Accentfarve","editor.navigation_path":"Navigationssti","editor.show_chevron":"Vis navigationspil","live.all_healthy":"Alt k\xF8rer normalt","live.all_good":"Alt i orden","live.low_battery_one":"1 lavt batteri","live.low_battery_many":"{count} lave batterier","live.low_short":"{count} lave","live.updates_one":"1 opdatering","live.updates_many":"{count} opdateringer","live.updates_available":"{count} tilg\xE6ngelige","live.unavailable_count":"{count} utilg\xE6ngelige","live.backup_ok":"Sund","live.backup_attention":"Kr\xE6ver opm\xE6rksomhed","weather.clear-night":"Klar nat","weather.cloudy":"Overskyet","weather.exceptional":"Us\xE6dvanligt","weather.fog":"T\xE5ge","weather.hail":"Hagl","weather.lightning":"Lyn","weather.lightning-rainy":"Tordenvejr","weather.partlycloudy":"Delvist skyet","weather.pouring":"Skybrud","weather.rainy":"Regn","weather.snowy":"Sne","weather.snowy-rainy":"Slud","weather.sunny":"Solskin","weather.windy":"Bl\xE6sende","weather.windy-variant":"Bl\xE6sende & skyet"}},ki={neutral:{bg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09)",fg:"var(--secondary-text-color)"},primary:{bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",fg:"var(--primary-color, #03a9f4)"},green:{bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",fg:"var(--success-color, #4caf50)"},amber:{bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.2)",fg:"var(--state-light-active-color, #ffc107)"},orange:{bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",fg:"var(--warning-color, #ff9800)"},red:{bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",fg:"var(--error-color, #f44336)"},blue:{bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)",fg:"var(--info-color, #03a9f4)"},purple:{bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.18)",fg:"var(--purple-color, #ab47bc)"},teal:{bg:"rgba(38, 166, 154, 0.18)",fg:"#26a69a"}},Al={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"};function Cl(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function Xe(i,e="en",t={}){let r=(tr[e]||tr.en)[i]??tr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Ll(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Il(i,e){let t=Number(e?.low_battery_threshold??20),n=e?.show_updates!==!1,r=e?.show_unavailable!==!1,a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),l=new Set(e?.excluded_labels||[]),d=0,c=0,h=0,u=null,p=null;for(let[f,b]of Object.entries(i?.states||{})){if(a.has(f))continue;let y=i.entities?.[f];if(y&&(y.hidden===!0||y.hidden_by!=null||y.disabled_by!=null))continue;let _=Ll(i,y?.device_id);if(_.some(x=>x.disabled_by!=null||o.has(x.id)))continue;let w=y?.area_id||_.find(x=>x.area_id)?.area_id||null;if(w&&s.has(w)||l.size>0&&[...Array.isArray(y?.labels)?y.labels:[],..._.flatMap(L=>Array.isArray(L.labels)?L.labels:[])].some(L=>l.has(L)))continue;let v=b?.state,S=b?.attributes?.device_class;if(r&&v==="unavailable"&&(h+=1),n&&f.startsWith("update.")&&v==="on"&&(c+=1),f.startsWith("sensor.")&&S==="battery"){let x=Number(v);!Number.isNaN(x)&&x<=t&&(d+=1)}else f.startsWith("binary_sensor.")&&S==="battery"&&v==="on"&&(d+=1);f.startsWith("sensor.")&&f.includes("backup")&&(f.includes("last_successful")&&u===null?u=v:f.includes("manager_state")&&p===null&&(p=v))}let m=p==="error";return{lowBatteryCount:d,pendingUpdatesCount:c,unavailableCount:h,hasBackupError:m,isHealthyBackup:!!(u&&u!=="unknown"&&u!=="unavailable"&&!m),backupLastState:u}}function Gi(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Nl(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Da(i){if(!i)return;if(Nl("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){let t=i;window.location.hash!==t&&(window.location.hash=t),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var ir=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null}static getConfigForm(){return{schema:[{name:"title",required:!0,selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"icon",selector:{icon:{}}},{name:"color",selector:{select:{mode:"dropdown",options:["neutral","primary","green","amber","orange","red","blue","purple"]}}}]},{name:"navigation_path",selector:{text:{}}},{name:"show_chevron",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Xe(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"Devices",subtitle:"View all devices",icon:"mdi:devices",color:"primary",navigation_path:"system_devices",show_chevron:!0}}setConfig(e){this._config={title:"",subtitle:"",icon:"mdi:chevron-right",color:"neutral",navigation_path:"",show_chevron:!0,show_badge:!1,badge_color:"",badge_count:0,live_metric:"",low_battery_threshold:20,show_updates:!0,show_unavailable:!0,excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._render(!0)}connectedCallback(){this._config?.live_metric&&this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null)}set hass(e){if(this._hass=e,!(!this._config?.live_metric||!this.isConnected)){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}_resolvePresentation(){let e=this._config.subtitle||"",t=this._config.icon||"mdi:chevron-right",n=this._config.color||"neutral",r=!!this._config.show_badge,a=this._config.badge_color||"",o=Math.max(0,Number(this._config.badge_count||0)),s=this._config.live_metric;if(s&&this._hass){let l=Cl(this._hass),d=Il(this._hass,this._config);if(s==="system_summary"){let c=[];d.lowBatteryCount>0&&c.push(d.lowBatteryCount===1?Xe("live.low_battery_one",l):Xe("live.low_battery_many",l,{count:d.lowBatteryCount})),d.pendingUpdatesCount>0&&c.push(d.pendingUpdatesCount===1?Xe("live.updates_one",l):Xe("live.updates_many",l,{count:d.pendingUpdatesCount})),d.unavailableCount>0&&c.push(Xe("live.unavailable_count",l,{count:d.unavailableCount}));let h=d.lowBatteryCount+d.pendingUpdatesCount+d.unavailableCount+(d.hasBackupError?1:0);h>0?(e=c.length>0?c.slice(0,2).join(" \xB7 "):Xe("live.backup_attention",l),n=d.lowBatteryCount>0||d.hasBackupError?"red":"orange",r=!0,a=n,o=h):(e=Xe("live.all_healthy",l),n="green",r=!1,a="",o=0)}else if(s==="low_batteries")d.lowBatteryCount>0?(e=Xe("live.low_short",l,{count:d.lowBatteryCount}),t="mdi:battery-alert",n="red",r=!0,a="red",o=d.lowBatteryCount):(e=Xe("live.all_good",l),t="mdi:battery-check-outline",n="green",r=!1,a="",o=0);else if(s==="pending_updates")d.pendingUpdatesCount>0?(e=Xe("live.updates_available",l,{count:d.pendingUpdatesCount}),t="mdi:update",n="blue",r=!0,a="blue",o=d.pendingUpdatesCount):(e=Xe("live.all_good",l),t="mdi:update",n="green",r=!1,a="",o=0);else if(s==="unavailable")d.unavailableCount>0?(e=Xe("live.unavailable_count",l,{count:d.unavailableCount}),t="mdi:cloud-off-outline",n="orange",r=!0,a="orange",o=d.unavailableCount):(e=Xe("live.all_good",l),t="mdi:check-circle-outline",n="green",r=!1,a="",o=0);else if(s==="weather"){let h=Yt(this._hass,{home_weather_entity:this._config.home_weather_entity||null,locations:this._config.locations||[],excluded_entities:this._config.excluded_entities||[],excluded_labels:this._config.excluded_labels||[],vehicle_label:this._config.vehicle_label||"vehicle"}).defaultLocation?.entityId||(this._config.weather_entity&&this._hass.states?.[this._config.weather_entity]?this._config.weather_entity:Object.keys(this._hass.states||{}).find(p=>p.startsWith("weather.")))||null,u=h?this._hass.states[h]:null;if(u){let p=String(u.state||""),m=Xe(`weather.${p}`,l),g=u.attributes?.temperature,f=u.attributes?.temperature_unit||"\xB0C",b=g!=null&&!Number.isNaN(Number(g))?`${Number(g).toFixed(1)} ${f}`:"";e=[m,b].filter(Boolean).join(" \xB7 "),t=Al[p]||"mdi:weather-partly-cloudy",n=p==="sunny"?"amber":p==="clear-night"?"purple":"blue";let y=Ui(this._hass,{home_weather_entity:this._config.home_weather_entity||null,locations:this._config.locations||[],home_alert_min_level:this._config.home_alert_min_level||"yellow",excluded_entities:this._config.excluded_entities||[],excluded_labels:this._config.excluded_labels||[],vehicle_label:this._config.vehicle_label||"vehicle"});if(y.warnings.length>0){let _=Kt(y.highestLevel);r=!0,a=_.launcherColor==="amber"?"orange":_.launcherColor,o=y.warnings.length}else r=!1,a="",o=0}}else if(s==="backup")if(d.isHealthyBackup){if(e=Xe("live.backup_ok",l),d.backupLastState){let c=new Date(d.backupLastState);if(!Number.isNaN(c.getTime())){let h=String(c.getHours()).padStart(2,"0"),u=String(c.getMinutes()).padStart(2,"0");e=`${e} \xB7 ${h}:${u}`}}t="mdi:cloud-check-outline",n="green",r=!1,a="",o=0}else e=Xe("live.backup_attention",l),t="mdi:cloud-alert-outline",n="orange",r=!0,a="red",o=0}return{subtitle:e,icon:t,color:n,showBadge:r,badgeColor:a,badgeCount:o}}getCardSize(){return 1}getGridOptions(){return{columns:6,rows:1,min_columns:6,min_rows:1}}_render(e=!1){if(!this.shadowRoot)return;let{subtitle:t,icon:n,color:r,showBadge:a,badgeColor:o,badgeCount:s}=this._resolvePresentation(),l=[this._config.title,t,n,r,a?1:0,o,s,this._config.navigation_path,this._config.show_chevron!==!1?1:0].join("|");if(!e&&l===this._lastSignature)return;this._lastSignature=l;let d=ki[r]||ki.neutral,c=!!this._config.navigation_path,h=a||s>0,u=ki[o]||ki[r]||ki.orange,p=h?s>0?`<span class="icon-badge count" style="background: ${u.fg};">${s>99?"99+":s}</span>`:`<span class="icon-badge dot" style="background: ${u.fg};"></span>`:"",m=t?`<div class="tile-subtitle">${Gi(t)}</div>`:"",g=c&&this._config.show_chevron!==!1?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"";if(this.shadowRoot.innerHTML=`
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
          cursor: ${c?"pointer":"default"};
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
          background: ${d.bg};
          color: ${d.fg};
          --mdc-icon-size: 20px;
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
        class="${c?"clickable":""}"
        tabindex="${c?"0":"-1"}"
        role="${c?"button":"region"}"
        aria-label="${Gi(this._config.title)}"
      >
        <div class="icon-circle">
          <ha-icon icon="${Gi(n)}"></ha-icon>
          ${p}
        </div>
        <div class="tile-body">
          <div class="tile-title">${Gi(this._config.title)}</div>
          ${m}
        </div>
        ${g}
      </ha-card>
    `,c){let f=this.shadowRoot.querySelector("ha-card");f?.addEventListener("click",()=>{Da(this._config.navigation_path)}),f?.addEventListener("keydown",b=>{(b.key==="Enter"||b.key===" ")&&(b.preventDefault(),Da(this._config.navigation_path))})}}};customElements.get("mj-nav-tile-card")||customElements.define("mj-nav-tile-card",ir);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-nav-tile-card")||window.customCards.push({type:"mj-nav-tile-card",name:"MJ Navigation tile",description:"Native tile-style navigation and summary card with semantic icon badge and chevron.",preview:!0});var Oa="mj_navbar_paused_media_v1",ja="mj_navbar_tv_passthrough_v1",nr=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,Pl=/\b(tv|e?arc|optical|hdmi|line[- ]?in)\b/i,rr=new Map;function Rl(){let i=new Map;try{let e=window.localStorage?.getItem(Oa);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a?.pausedSinceMs||0);Number.isFinite(o)&&o>0&&n-o<=864e5&&i.set(r,{pausedSinceMs:o,mediaKey:String(a?.mediaKey||"")})}}catch{}return i}function Ha(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())r&&e-r.pausedSinceMs<=864e5&&(t[n]={pausedSinceMs:r.pausedSinceMs,mediaKey:r.mediaKey||""});window.localStorage?.setItem(Oa,JSON.stringify(t))}catch{}}function Dl(){let i=new Map;try{let e=window.localStorage?.getItem(ja);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a||0);Number.isFinite(o)&&o>0&&n-o<=144e5&&i.set(r,o)}}catch{}return i}function Ba(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())e-r<=144e5&&(t[n]=r);window.localStorage?.setItem(ja,JSON.stringify(t))}catch{}}var Xt=Rl(),Qt=Dl();function Yi(i){if(!i||i.isTv)return!1;let e=String(i.source||"").trim(),t=String(i.mediaTitle||"").trim(),n=String(i.appName||"").trim();return!!(e&&nr.test(e)||t&&nr.test(t)||n&&nr.test(n)||!i.mediaArtist&&!(i.mediaDuration>0)&&(!t||Pl.test(`${e} ${t}`)))}function Si(i){return rr.get(i)||null}function Ol(i,e){rr.set(i,e)}function Ct(i){rr.delete(i)}function Ft(i,e,t=""){let n=Xt.get(i);n&&n.pausedSinceMs===e&&n.mediaKey===t||(Xt.set(i,{pausedSinceMs:e,mediaKey:t}),Ha(Xt))}function Ki(i){Xt.has(i)&&(Xt.delete(i),Ha(Xt))}function Xi(i,e=Date.now()){let t=Qt.get(i)||0;Qt.set(i,e),(!t||e-t>=6e4)&&Ba(Qt)}function Fa(i){Qt.has(i)&&(Qt.delete(i),Ba(Qt))}function jl(i,e=Date.now()){let t=Qt.get(i)||0;return t?e-t>144e5?(Fa(i),!1):!0:!1}function Qi({entityId:i,stateObject:e,isTv:t,isIdleState:n,isTvPassthrough:r,mediaTitle:a,mediaArtist:o,mediaDuration:s,nowMs:l=Date.now()}){let d=Si(i),c=e?.attributes||{};if(!t&&!d&&(r||jl(i,l)))return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let h=Xt.get(i)||null,u=!!(h&&l-h.pausedSinceMs<=18e4);if(n&&!d&&!u)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};if(!a&&!d)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let p=e?.last_changed?Date.parse(e.last_changed):0,m=Number.isFinite(p)&&p>0?p:0,g=`${a}|${o}|${Math.round(Number(c.media_position||0))}|${c.media_position_updated_at||""}`,f=h?.pausedSinceMs||0;if(!f){if(d)f=m>=d.lastActiveAt-1e4?Math.min(l,m):l;else{let b=Number(c.media_position||0),y=c.media_position_updated_at?Date.parse(c.media_position_updated_at):0;if(Number.isFinite(y)&&y>0){if(s>0){let _=y+Math.max(0,s-Math.max(0,b))*1e3+3e4;if(l-_>18e4)return Ft(i,_,g),Ct(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}else if(l-y>18e4&&m>y+3e4)return Ft(i,y,g),Ct(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}f=m>0?Math.min(l,m):0}f>0&&Ft(i,f,g)}return!f||l-f>18e4?(Ct(i),f>0&&Ft(i,f,g),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}):{isActive:!0,pausedExpiresAt:f+18e4,cachedSnapshot:d}}function Ji(i,e=Date.now()){i&&((i.isPlaying||i.isBuffering)&&!i.isTvPassthrough?(Fa(i.entityId),Ki(i.entityId),Ol(i.entityId,{mediaTitle:i.mediaTitle||"",mediaArtist:i.mediaArtist||"",pictureUrl:i.pictureUrl||"",source:i.source||"",lastActiveAt:e})):i.isTvOn&&Ki(i.entityId))}function Zi(i){let e=0;if(Array.isArray(i))for(let t of i)t?.isPaused&&t.pausedExpiresAt>0&&(e===0||t.pausedExpiresAt<e)&&(e=t.pausedExpiresAt);return e}var ar={en:{"card.name":"MJ Navbar card","card.description":"Responsive docked bottom bar and desktop side rail with live attention badges.","editor.base_path":"Dashboard base path","editor.desktop_position":"Desktop position","editor.desktop_min_width":"Desktop breakpoint (px)","editor.mobile_mode":"Mobile style","editor.mobile_show_labels":"Show labels on mobile","editor.show_media_player":"Show floating Now Playing bar","media.pause":"Pause","media.play":"Play","media.turn_off":"Turn off","media.paused_state":"Paused","media.buffering_state":"Loading...","media.next":"Next track","media.volume":"Volume","media.mute":"Toggle mute","media.switch_player":"Switch active player","media.close_volume":"Close volume controls","media.minimize":"Minimize player","media.expand":"Show Now Playing bar","media.group":"Speaker group","media.group_close":"Close speaker group","media.group_leader":"Main","media.group_error":"Could not update speaker group for {name}.","editor.position_left":"Left rail","editor.position_right":"Right rail","editor.position_bottom":"Bottom bar","editor.mode_docked":"Docked full-width","editor.mode_floating":"Floating pill"},da:{"card.name":"MJ Navigationsbar","card.description":"Responsiv bundbar p\xE5 mobil og sidebj\xE6lke p\xE5 desktop med live statusprik.","editor.base_path":"Dashboard basissti","editor.desktop_position":"Desktop-placering","editor.desktop_min_width":"Desktop-skillepunkt (px)","editor.mobile_mode":"Mobil-stil","editor.mobile_show_labels":"Vis tekst p\xE5 mobil","editor.show_media_player":"Vis sv\xE6vende Afspiller nu-bar","media.pause":"Pause","media.play":"Afspil","media.turn_off":"Sluk","media.paused_state":"Sat p\xE5 pause","media.buffering_state":"Indl\xE6ser...","media.next":"N\xE6ste nummer","media.volume":"Lydstyrke","media.mute":"Sl\xE5 lyd til eller fra","media.switch_player":"Skift aktiv afspiller","media.close_volume":"Luk lydstyrkekontrol","media.minimize":"Minim\xE9r afspiller","media.expand":"Vis Afspiller nu-bar","media.group":"H\xF8jttalergruppe","media.group_close":"Luk h\xF8jttalergruppe","media.group_leader":"Hoved","media.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","editor.position_left":"Venstre sidebj\xE6lke","editor.position_right":"H\xF8jre sidebj\xE6lke","editor.position_bottom":"Bundbar","editor.mode_docked":"Fuld bredde i bund","editor.mode_floating":"Sv\xE6vende pille"}},Hl=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--mdc-theme-surface","--rgb-card-background-color","--primary-color","--rgb-primary-color","--primary-text-color","--secondary-text-color","--divider-color","--ha-card-border-color","--warning-color","--error-color","--app-header-background-color"];function Bl(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ke(i,e="en",t={}){let r=(ar[e]||ar.en)[i]??ar.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function fe(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ge(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function or(){try{return document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")||null}catch{return null}}function Fl(i){try{let e=i?.getRootNode?.(),t=0;for(;e&&t<12;){let n=e.host;if(!n)break;if(n.tagName==="HUI-SECTIONS-VIEW")return n.shadowRoot?.querySelector(".wrapper, .container")||n;e=n.getRootNode?.(),t+=1}}catch{}return null}function zl(){try{window.scrollTo({top:0,behavior:"smooth"});let t=or()?.shadowRoot?.querySelector("hui-root")?.shadowRoot?.querySelector("#view");t&&typeof t.scrollTo=="function"&&t.scrollTo({top:0,behavior:"smooth"})}catch{}}function cr(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function ql(i,e){if(!i?.states)return!1;let t=Number(e.low_battery_threshold??20),n=e.show_updates!==!1,r=e.show_unavailable!==!1,a=new Set(e.excluded_entities||[]),o=new Set(e.excluded_labels||[]),s=i.entities||{},l=i.devices||{};for(let[d,c]of Object.entries(i.states)){if(a.has(d))continue;let h=s[d];if(h&&(h.hidden===!0||h.hidden_by!=null||h.disabled_by!=null))continue;let u=cr(l,h?.device_id);if(u.some(g=>g.disabled_by!=null)||o.size>0&&[...Array.isArray(h?.labels)?h.labels:[],...u.flatMap(f=>Array.isArray(f.labels)?f.labels:[])].some(f=>o.has(f)))continue;let p=c?.state,m=c?.attributes?.device_class;if(n&&d.startsWith("update.")&&p==="on")return!0;if(d.startsWith("sensor.")&&m==="battery"){let g=Number(p);if(!Number.isNaN(g)&&g<=t)return!0}if(d.startsWith("binary_sensor.")&&m==="battery"&&p==="on"||r&&p==="unavailable"||d.startsWith("sensor.")&&d.includes("backup")&&d.includes("manager_state")&&p==="error")return!0}return!1}var Vl=1,qa=4,Va=8,Wl=32,Ul=256,Gl=4096,Kl=16384,Wa=524288,en=new Set;function Yl(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,d=u=>{let p=i.getBoundingClientRect(),m=p.width>0?Math.max(0,Math.min(1,(u-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+m*(n-t))},c=u=>{let p=Math.max(t,Math.min(n,Number(u))),m=n>t?(p-t)/(n-t):0,g=m*100;return i.style.setProperty("--slider-pct",`${g.toFixed(1)}%`),i.style.setProperty("--slider-ratio",m.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",u=>{if(!(r||u.button>0))if(u.stopPropagation(),o=u.pointerId,s=u.clientX,l=u.clientY,u.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(u.pointerId)}catch{}e.onDragStart?.();let p=c(d(u.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",u=>{if(u.pointerId!==o||a==="idle"||a==="cancelled")return;let p=u.clientX-s,m=u.clientY-l;if(a==="pending"){if(Math.abs(m)>=8&&Math.abs(m)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(m)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(u.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){u.stopPropagation();let g=c(d(u.clientX));e.onInput?.(g)}});let h=(u,p)=>{if(u.pointerId!==o)return;let m=a;if(a="idle",o=null,i.classList.remove("dragging"),m==="dragging"){if(!p){let g=c(d(u.clientX));e.onCommit?.(g)}e.onDragEnd?.()}else if(m==="pending"&&!p){let g=c(d(u.clientX));e.onInput?.(g),e.onCommit?.(g)}};i.addEventListener("pointerup",u=>h(u,!1)),i.addEventListener("pointercancel",u=>h(u,!0)),i.addEventListener("click",u=>u.stopPropagation()),i.addEventListener("keydown",u=>{if(r)return;let p=Number(i.getAttribute("data-value")??t),m=Math.max(1,Math.round((n-t)/20));if(u.key==="ArrowRight"||u.key==="ArrowUp"){u.preventDefault();let g=c(p+m);e.onInput?.(g),e.onCommit?.(g)}else if(u.key==="ArrowLeft"||u.key==="ArrowDown"){u.preventDefault();let g=c(p-m);e.onInput?.(g),e.onCommit?.(g)}})}function Xl(i,e){if(e)try{(i?.isConnected?i:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}catch{}}function Ua(i,e){let t=i?.entities||{},n=i?.devices||{},r=i?.states||{},a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),l=new Set(e?.excluded_labels||[]),d=String(e?.vehicle_label||"vehicle").trim().toLowerCase(),c=new Set(e?.vehicle_device_ids||[]),h=new Set((e?.vehicle_device_names||[]).map(m=>String(m).trim().toLowerCase()).filter(Boolean)),u=e?.media_require_area===!0,p=new Set;for(let[m,g]of Object.entries(r)){if(!m.startsWith("device_tracker."))continue;let f=g?.attributes||{};if(!(f.source_type==="gps"||typeof f.latitude=="number"&&typeof f.longitude=="number"))continue;let y=t[m]?.device_id;y&&p.add(y)}return{entities:t,devices:n,excludedEntities:a,excludedDevices:o,excludedAreas:s,excludedLabels:l,vehicleLabel:d,vehicleDeviceIds:c,vehicleDeviceNames:h,gpsDeviceIds:p,requireArea:u}}function Ga(i,e){let{entities:t,devices:n,excludedEntities:r,excludedDevices:a,excludedAreas:o,excludedLabels:s,vehicleLabel:l,vehicleDeviceIds:d,vehicleDeviceNames:c,gpsDeviceIds:h,requireArea:u}=e;if(r.has(i))return!0;let p=t[i];if(p&&(p.hidden===!0||p.hidden_by!=null||p.disabled_by!=null))return!0;let m=p?.device_id||"",g=cr(n,m);if(g.some(_=>_.disabled_by!=null)||m&&(a.has(m)||d.has(m)||g.some(_=>a.has(_.id)||d.has(_.id)))||g.length>0&&c.size>0&&g.some(w=>{let v=String(w.name||"").trim().toLowerCase(),S=String(w.name_by_user||"").trim().toLowerCase();return v&&c.has(v)||S&&c.has(S)}))return!0;let f=g.find(_=>_.area_id)?.area_id||"",b=p?.area_id||f;if(b&&o.has(b)||u&&!b||m&&(h.has(m)||g.some(_=>h.has(_.id)))&&!b)return!0;let y=[...Array.isArray(p?.labels)?p.labels:[],...g.flatMap(_=>Array.isArray(_.labels)?_.labels:[])];for(let _ of y){if(s.has(_))return!0;let w=String(_||"").trim().toLowerCase();if(l&&(w===l||w.includes("vehicle")))return!0}return!1}function Ql(i,e,t){if(!i?.states||!t)return[];let n=Ua(i,e),r=n.entities,a=[];for(let[o,s]of Object.entries(i.states)){if(!o.startsWith("media_player.")||s?.state==="unavailable"||Ga(o,n)||r[o]?.platform!==t)continue;let d=s.attributes||{},c=Number(d.supported_features||0);if(!(c&Wa))continue;let h=typeof d.volume_level=="number"?d.volume_level:null;a.push({entityId:o,friendlyName:d.friendly_name||o,supportsVolume:(c&qa)!==0,supportsMute:(c&Va)!==0,volumePercent:h!==null?Math.round(Math.max(0,Math.min(1,h))*100):50,isMuted:d.is_volume_muted===!0,state:s.state})}return a.sort((o,s)=>o.friendlyName.localeCompare(s.friendlyName))}function za(i){if(!i||!(i.mediaDuration>0))return null;let e=i.isPlaying!==!1&&i.mediaPositionUpdatedAt?Math.max(0,(Date.now()-i.mediaPositionUpdatedAt)/1e3):0,t=Math.min(i.mediaDuration,Math.max(0,i.mediaPosition+e));return Math.max(0,Math.min(100,t/i.mediaDuration*100))}function Jl(i,e){if(!i?.states||e.show_media_player===!1)return[];let t=Ua(i,e),n=t.entities,r=t.devices,a=[],o=new Map,s=Date.now();for(let[m,g]of Object.entries(i.states)){if(!m.startsWith("media_player.")||Ga(m,t))continue;let f=g?.attributes||{},b=n[m],y=cr(r,b?.device_id),_=b?.area_id||y.find(re=>re.area_id)?.area_id||"",w=g?.state;f.device_class==="tv"&&_&&(o.has(_)||o.set(_,[]),o.get(_).push(String(w||"")));let v=f.device_class==="tv",S=w==="playing",x=w==="buffering",L=w==="paused",T=w==="idle",k=v&&w==="on";if(!S&&!x&&!L&&!T&&!k){Ct(m);continue}let M=Si(m),P=f.media_title||f.app_name||v&&f.source||""||((L||T)&&M?M.mediaTitle:""),E=v?At(i,m,P):null,I=E?.name||P,O=f.app_name||"",R=f.media_artist||f.media_series_title||"",q=Number(f.media_duration||0),H=!v&&Yi({isTv:v,source:f.source||"",mediaTitle:I,appName:O,mediaArtist:R,mediaDuration:q});H&&(Ct(m),Xi(m,s));let J=L,Q=0;if(L||T){let re=Qi({entityId:m,stateObject:g,isTv:v,isIdleState:T,isTvPassthrough:H,mediaTitle:I,mediaArtist:R,mediaDuration:q,nowMs:s});if(!re.isActive)continue;J=!0,Q=re.pausedExpiresAt}let U=b?.platform||"",K=f.friendly_name||m,ue=R||(J&&M?M.mediaArtist:""),B=f.entity_picture_local||f.entity_picture||v&&E?.pictureUrl||""||(J&&M?M.pictureUrl:""),C=String(B||"").trim(),X=C&&C.toLowerCase()!=="none"&&!en.has(C)?C:"",te=v&&(/\bhdmi\b/i.test(String(I))||/\bhdmi\b/i.test(String(f.source||""))),le=Number(f.supported_features||0),ke=Number(f.media_position||0),ve=f.media_position_updated_at?Date.parse(f.media_position_updated_at):0,z=typeof f.volume_level=="number"?f.volume_level:null,me=z!==null?Math.round(Math.max(0,Math.min(1,z))*100):50,ge=f.is_volume_muted===!0,ye=(le&Vl)!==0,he=(le&Kl)!==0,ae=(le&Gl)!==0,A=(le&Ul)!==0,D=(le&Wa)!==0,j=Array.isArray(f.group_members)?f.group_members.filter(re=>typeof re=="string"):[],Z=k&&A,pe=Z?"turn_off":ye?"media_pause":ae?"media_stop":"media_play_pause",be=he?"media_play":"media_play_pause",Y=Z?"mdi:power":!ye&&ae?"mdi:stop":"mdi:pause",ie=(S?6:x?5:k?2:0)+(v?0:4)+(ue?3:0)+(q>0?2:0)+(X?2:0)+(I&&!te?2:0)-(te?3:0);a.push({entityId:m,areaId:_,platform:U,isTv:v,isTvOn:k,isTvPassthrough:H,usePowerPrimary:Z,appName:O,playerState:w,isPlaying:S,isPaused:J,pausedExpiresAt:Q,isBuffering:x,friendlyName:K,mediaTitle:I,mediaArtist:ue,source:f.source||"",pictureUrl:X,icon:f.icon||E?.icon||(v?"mdi:television-play":"mdi:music-note"),supportsNext:!k&&!te&&(le&Wl)!==0,supportsVolume:(le&qa)!==0,supportsMute:(le&Va)!==0,supportsGrouping:D,groupMembers:j,volumePercent:me,isMuted:ge,pauseService:pe,playService:be,pauseIcon:Y,mediaDuration:Number.isFinite(q)&&q>0?q:0,mediaPosition:Number.isFinite(ke)&&ke>=0?ke:0,mediaPositionUpdatedAt:Number.isFinite(ve)?ve:0,score:ie})}let l=new Map(a.map(m=>[m.entityId,m])),d=new Set;for(let m of a)if(m.groupMembers.length>1){let g=m.groupMembers[0];if(g&&l.has(g))for(let f of m.groupMembers)f!==g&&d.add(f)}let c=new Map;for(let m of a)m.isTv&&m.areaId&&!d.has(m.entityId)&&(c.has(m.areaId)||c.set(m.areaId,m));let h=new Map;for(let m of a){if(d.has(m.entityId)||m.isTv||!m.areaId||!m.isTvPassthrough)continue;let g=c.get(m.areaId);if(g){d.add(m.entityId),h.has(g.entityId)||h.set(g.entityId,m);continue}let f=o.get(m.areaId);Array.isArray(f)&&f.length>0&&d.add(m.entityId)}for(let m of a)d.has(m.entityId)||Ji(m,s);let u=new Map,p=[];for(let m of a){if(d.has(m.entityId))continue;let g=h.get(m.entityId)||null,f=!m.supportsGrouping&&g?.supportsGrouping?g:m,b=g?.supportsVolume?g:m,y=f.groupMembers||[],_=Math.max(1,y.length),w=_>1?`${m.friendlyName} +${_-1}`:m.friendlyName,v=[];f.supportsGrouping&&f.platform&&(u.has(f.platform)||u.set(f.platform,Ql(i,e,f.platform)),v=u.get(f.platform)||[]),p.push({...m,volumeEntityId:b.entityId,supportsVolume:b.supportsVolume,supportsMute:b.supportsMute,volumePercent:b.volumePercent,isMuted:b.isMuted,supportsGrouping:f.supportsGrouping,groupMembers:y,title:m.mediaTitle||w,subtitle:m.mediaTitle?[m.mediaArtist,w].filter(Boolean).join(" \xB7 "):m.source||(_>1?w:""),groupedMembersCount:_,groupLeaderId:y.length>0?y[0]:f.entityId,groupPeers:v,canGroup:f.supportsGrouping&&v.length>1})}return p.sort((m,g)=>g.score-m.score||m.friendlyName.localeCompare(g.friendlyName))}function Zl(i,e,t){let n=String(e||"").replace(/\/+$/,"")||"/",r=String(i.url||"").replace(/\/+$/,"");if(r&&n===r||i.match_root&&t&&n===t.replace(/\/+$/,""))return!0;if(Array.isArray(i.match_prefixes)){for(let a of i.match_prefixes)if(a&&n.includes(a))return!0}return!1}var sr="mj_navbar_media_minimized_v1";function ec(){try{return window.localStorage?.getItem(sr)==="1"}catch{return!1}}function tc(i){try{i?window.localStorage?.setItem(sr,"1"):window.localStorage?.removeItem(sr)}catch{}}function ic(i){if(!i?.states||typeof i.states!="object")return!1;for(let e in i.states)return!0;return!1}var Jt={portalEl:null,shadowRoot:null,styleEl:null,exitLayerEl:null,mainLayerEl:null,stylesInstalled:!1,activeHosts:new Set,currentHost:null,lastHass:null,hasRenderedWithHass:!1,resizeObserver:null,themeMutationObserver:null,colorSchemeMediaQuery:null,observedPanel:null,listenersInstalled:!1,lastRenderSignature:"",lastThemeKey:"",panelRect:{left:0,width:window.innerWidth},selectedMediaEntityId:null,mediaMinimized:ec(),volumeOpen:!1,groupOpen:!1,isDraggingVolume:!1,isSwipingMedia:!1,pendingDeferredRender:!1,activeSwipeCleanup:null,pendingGroupPeers:new Map,lastSwipeDirection:null,lastMediaTransition:null,hadActiveMedia:!1,wasOnMediaRoute:!1,wasMediaPillVisible:!1,wasMediaFabVisible:!1,wasGroupDrawerOpen:!1,swipeAnimTimer:null,pausedExpiryTimer:null,pausedExpiryTargetAt:0,unmountHideTimer:null,volumeAutoCloseTimer:null,volumeCommitTimer:null,mediaHoldTimer:null,progressInterval:null,activeProgressMeta:null,setMediaMinimized(i){let e=!!i;this.mediaMinimized!==e&&(this.mediaMinimized=e,tc(e))},spawnExitAnimation(i,e,t=[],n=240){if(!i||!this.exitLayerEl)return;let r=i.cloneNode(!0);r.removeAttribute("id"),r.querySelectorAll("[id]").forEach(s=>s.removeAttribute("id")),Array.isArray(t)&&t.length>0&&r.classList.remove(...t),r.classList.add(e),r.setAttribute("aria-hidden","true"),r.style.pointerEvents="none",this.exitLayerEl.appendChild(r);let a=!1,o=()=>{a||(a=!0,r.remove())};r.addEventListener("animationend",o,{once:!0}),window.setTimeout(o,n+70)},clearExitLayer(i=null){if(this.exitLayerEl){if(i){this.exitLayerEl.querySelectorAll(i).forEach(e=>e.remove());return}this.exitLayerEl.replaceChildren()}},clearMediaTimers(){if(this.swipeAnimTimer!==null&&(window.clearTimeout(this.swipeAnimTimer),this.swipeAnimTimer=null),this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0,this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),typeof this.activeSwipeCleanup=="function"){let i=this.activeSwipeCleanup;this.activeSwipeCleanup=null,i()}this.isSwipingMedia=!1,this.pendingDeferredRender=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null),this.activeProgressMeta=null},scheduleVolumeAutoClose(){this.volumeAutoCloseTimer!==null&&window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=window.setTimeout(()=>{this.volumeAutoCloseTimer=null,this.volumeOpen&&!this.isDraggingVolume&&(this.volumeOpen=!1,this.render(!0))},6e3)},syncPausedExpiryTimer(i){let e=Zi(i);if(e===0){this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0;return}if(this.pausedExpiryTimer!==null&&this.pausedExpiryTargetAt===e)return;this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this.pausedExpiryTimer=window.setTimeout(()=>{this.pausedExpiryTimer=null,this.pausedExpiryTargetAt=0,this.render(!0)},t)},syncProgressTicker(i){if(i&&i.isPlaying&&i.mediaDuration>0&&!this.volumeOpen&&!this.mediaMinimized){this.activeProgressMeta={mediaDuration:i.mediaDuration,mediaPosition:i.mediaPosition,mediaPositionUpdatedAt:i.mediaPositionUpdatedAt},this.progressInterval===null&&(this.progressInterval=window.setInterval(()=>{if(!this.activeProgressMeta||!this.shadowRoot)return;let e=this.shadowRoot.getElementById("media-progress-fill");if(!e)return;let t=za(this.activeProgressMeta);t!==null&&(e.style.width=`${t.toFixed(1)}%`)},2e3));return}this.activeProgressMeta=null,this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null)},dismissGroupDrawerInPlace(){if(!this.groupOpen)return;this.groupOpen=!1,this.wasGroupDrawerOpen=!1;let i=this.shadowRoot?.getElementById("media-group-drawer");i&&(this.spawnExitAnimation(i,"drawer-pop-out",["drawer-pop-in"],175),i.remove());let e=this.shadowRoot?.getElementById("media-group-btn");e&&!e.querySelector(".btn-mini-badge")&&e.classList.remove("media-btn-active"),this.lastRenderSignature=""},ensurePortal(){if(this.portalEl||(this.portalEl=document.createElement("div"),this.portalEl.id="mj-navbar-portal",this.portalEl.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:5;",this.shadowRoot=this.portalEl.attachShadow({mode:"open"}),this.shadowRoot.innerHTML=`
        <style id="mj-navbar-styles"></style>
        <div id="mj-navbar-exit-layer"></div>
        <div id="mj-navbar-main-layer"></div>
      `,this.styleEl=this.shadowRoot.getElementById("mj-navbar-styles"),this.exitLayerEl=this.shadowRoot.getElementById("mj-navbar-exit-layer"),this.mainLayerEl=this.shadowRoot.getElementById("mj-navbar-main-layer"),this.stylesInstalled=!1,document.body.appendChild(this.portalEl)),!this.listenersInstalled){this.listenersInstalled=!0;let i=()=>{this.measurePanelBounds(),this.render(!0)},e=()=>{window.requestAnimationFrame(()=>{this.lastThemeKey="",this.currentHost&&(this.syncThemeVars(this.currentHost),this.render(!0))})},t=a=>{a.key==="Escape"&&(this.groupOpen?(this.groupOpen=!1,this.render(!0)):this.volumeOpen&&(this.volumeOpen=!1,this.isDraggingVolume=!1,this.render(!0)))},n=a=>{if(!this.groupOpen||this.isDraggingVolume)return;let o=typeof a.composedPath=="function"?a.composedPath():[],s=this.shadowRoot?.getElementById("media-group-drawer"),l=this.shadowRoot?.getElementById("media-pill");s&&o.includes(s)||l&&o.includes(l)||this.dismissGroupDrawerInPlace()},r=()=>{!document.hidden&&this.currentHost&&this.render(!0)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("resize",i),window.addEventListener("keydown",t),window.addEventListener("focus",r),document.addEventListener("visibilitychange",r),window.addEventListener("pointerdown",n,{capture:!0,passive:!0}),typeof window.matchMedia=="function"&&(this.colorSchemeMediaQuery=window.matchMedia("(prefers-color-scheme: dark)"),this.colorSchemeMediaQuery?.addEventListener?.("change",e)),typeof MutationObserver=="function"&&document.documentElement&&(this.themeMutationObserver=new MutationObserver(e),this.themeMutationObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]}))}this.observePanel()},observePanel(){let i=or();i&&i!==this.observedPanel&&(this.resizeObserver&&this.resizeObserver.disconnect(),this.observedPanel=i,typeof ResizeObserver=="function"&&(this.resizeObserver=new ResizeObserver(()=>{this.measurePanelBounds(),this.render(!0)}),this.resizeObserver.observe(i))),this.measurePanelBounds()},measurePanelBounds(){let i=or();if(i){let e=i.getBoundingClientRect();if(e.width>0){this.panelRect={left:Math.max(0,Math.round(e.left)),width:Math.round(e.width)};return}}this.panelRect={left:0,width:window.innerWidth}},registerHost(i){this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),i?._hass&&(this.lastHass=i._hass),this.activeHosts.add(i),this.currentHost=i,this.ensurePortal(),this.syncThemeVars(i),this.render(!0)},unregisterHost(i){if(this.activeHosts.delete(i),this.currentHost===i){let e=Array.from(this.activeHosts);this.currentHost=e[e.length-1]||null}this.activeHosts.size===0&&this.portalEl?(this.unmountHideTimer!==null&&window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=window.setTimeout(()=>{this.unmountHideTimer=null,this.activeHosts.size===0&&this.portalEl&&(this.portalEl.style.display="none",this.lastRenderSignature="",this.lastHass=null,this.hasRenderedWithHass=!1,this.volumeOpen=!1,this.groupOpen=!1,this.isDraggingVolume=!1,this.hadActiveMedia=!1,this.wasOnMediaRoute=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers())},140)):this.render(!0)},syncThemeVars(i){if(this.portalEl)try{let e=i?window.getComputedStyle(i):null,t=document.querySelector("home-assistant"),n=t?window.getComputedStyle(t):null,r=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let a of Hl){let o=e?.getPropertyValue(a)?.trim()||n?.getPropertyValue(a)?.trim()||r?.getPropertyValue(a)?.trim()||"";o?this.portalEl.style.setProperty(a,o):this.portalEl.style.removeProperty(a)}}catch{}},render(i=!1){if(!this.portalEl||!this.shadowRoot||!this.currentHost)return;if((this.isDraggingVolume||this.isSwipingMedia)&&!i){this.pendingDeferredRender=!0;return}if(i&&typeof this.activeSwipeCleanup=="function"){let z=this.activeSwipeCleanup;this.activeSwipeCleanup=null,z(),this.isSwipingMedia=!1}this.pendingDeferredRender=!1;let e=this.currentHost,t=e._config||{},n=e._hass||this.lastHass||null;n&&(this.lastHass=n);let r=Array.isArray(t.routes)?t.routes:[],a=String(t.base_path||"").replace(/\/+$/,""),o=window.location.pathname||"/";if(!(!a||o===a||o.startsWith(`${a}/`))||r.length===0){this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers();return}this.portalEl.style.display="block";let l=Number(t.desktop_min_width??1024),d=window.innerWidth>=l,c=t.desktop_position||"left",h=t.mobile_mode||"docked",u=d?t.desktop_show_labels!==!1:t.mobile_show_labels!==!1,p=Bl(t,n),m=!!window.matchMedia?.("(prefers-color-scheme: dark)")?.matches,g=`${n?.themes?.theme||""}|${n?.themes?.darkMode?1:0}|${m?1:0}`;g!==this.lastThemeKey&&(this.lastThemeKey=g,this.syncThemeVars(e));let f=r.map((z,me)=>{let ge=Zl(z,o,a),ye=z.badge_kind==="system_attention"?ql(n,z):!!z.badge_show;return{index:me,url:z.url||"",label:z.label||"",icon:ge&&z.icon_selected?z.icon_selected:z.icon||"mdi:circle",selected:ge,hasBadge:ye,badgeColor:z.badge_color||"var(--warning-color, #ff9800)"}}),b=o.replace(/\/+$/,"").endsWith("/media"),y=ic(n);y&&(this.hasRenderedWithHass=!0);let _=Jl(n,t),w=_.length>0,v=b?[]:_,S=0;if(this.selectedMediaEntityId&&v.length>0){let z=v.findIndex(me=>me.entityId===this.selectedMediaEntityId);z>=0?S=z:this.selectedMediaEntityId=null}let x=v[S]||null;if(y&&t.show_media_player!==!1&&!w&&this.setMediaMinimized(!1),!x)this.volumeOpen=!1,this.groupOpen=!1,this.pendingGroupPeers.clear();else if(x.supportsVolume||(this.volumeOpen=!1),x.canGroup||(this.groupOpen=!1),this.pendingGroupPeers.size>0){let z=Date.now(),me=new Set(x.groupMembers.length>0?x.groupMembers:[x.groupLeaderId||x.entityId]);for(let[ge,ye]of Array.from(this.pendingGroupPeers.entries()))(me.has(ge)===ye.targetInGroup||z-ye.startedAt>8e3)&&this.pendingGroupPeers.delete(ge)}let L=x?za(x):null,T=L!==null?Math.round(L):-1,k=this.groupOpen&&x?.groupPeers?x.groupPeers.map(z=>`${z.entityId}:${z.volumePercent}:${z.isMuted?1:0}`).join(","):"",M=Array.from(this.pendingGroupPeers.keys()).sort().join(","),P=x?[x.entityId,x.playerState,x.title,x.subtitle,x.pictureUrl,x.volumePercent,x.isMuted?1:0,x.supportsNext?1:0,x.supportsVolume?1:0,x.canGroup?1:0,x.groupMembers.join(","),S,v.length,this.mediaMinimized?1:0,this.volumeOpen?1:0,this.groupOpen?1:0,k,M,T].join("|"):"",E=[p,g,o,d?"D":"M",c,h,u?1:0,this.panelRect.left,this.panelRect.width,P,f.map(z=>`${z.url}:${z.selected?1:0}:${z.hasBadge?1:0}:${z.label}`).join("|")].join("#");if(!i&&E===this.lastRenderSignature){this.hadActiveMedia=w,this.wasOnMediaRoute=b,this.syncPausedExpiryTimer(_),this.syncProgressTicker(x);return}this.lastRenderSignature=E;let I=!!x&&!this.mediaMinimized;for(let z of this.activeHosts)z._applyLayoutClearance(d,c,h,I);let O=d?c==="bottom"?"desktop-bottom":c==="right"?"desktop-rail rail-right":"desktop-rail rail-left":h==="floating"?"mobile-floating":"mobile-docked",R="";d&&c==="left"?R=`left: ${this.panelRect.left+12}px;`:d&&c==="right"?R="right: 12px;":d&&c==="bottom"?R=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%);`:!d&&h==="docked"?R=`left: ${this.panelRect.left}px; width: ${this.panelRect.width}px;`:!d&&h==="floating"&&(R=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%); max-width: ${Math.max(260,this.panelRect.width-24)}px;`);let q="",H="",J="";if(x)if(d)c==="right"?(q=`left: ${this.panelRect.left+20}px; bottom: 20px; width: 388px;`,H=`left: ${this.panelRect.left+20}px; bottom: 106px; width: 388px;`,J=`left: ${this.panelRect.left+20}px; bottom: 20px;`):(q="right: 20px; bottom: 20px; width: 388px;",H="right: 20px; bottom: 106px; width: 388px;",J="right: 20px; bottom: 20px;");else if(this.panelRect.width>=600){let z=Math.min(388,Math.max(320,this.panelRect.width-32));q=`right: 16px; width: ${z}px;`,H=`right: 16px; width: ${z}px;`,J="right: 16px;"}else{let z=Math.max(240,this.panelRect.width-24);q=`left: ${this.panelRect.left+12}px; width: ${z}px;`,H=`left: ${this.panelRect.left+12}px; width: ${z}px;`,J="right: 14px;"}let Q=this.hadActiveMedia,U=this.wasOnMediaRoute,K=this.wasMediaPillVisible,ue=this.wasMediaFabVisible,B=this.wasGroupDrawerOpen,C=!x&&(Q&&!w||!U&&b),X=K&&C,te=ue&&C,le=!Q&&w||U&&!b&&w,ke=!!(x&&!this.mediaMinimized&&this.groupOpen&&x.canGroup);if(x)this.clearExitLayer(".pill-exit-out, .fab-exit-out");else{if(X){let z=this.shadowRoot.getElementById("media-pill");z&&this.spawnExitAnimation(z,"pill-exit-out",["slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"],240)}if(te){let z=this.shadowRoot.getElementById("media-fab");z&&this.spawnExitAnimation(z,"fab-exit-out",["fab-pop-in"],220)}}if(B&&!ke){let z=this.shadowRoot.getElementById("media-group-drawer");z&&this.spawnExitAnimation(z,"drawer-pop-out",["drawer-pop-in"],175)}let ve="";if(x){let z=x.isMuted?"mdi:volume-off":x.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",me=d?"media-desktop":h==="floating"?"media-mobile-floating":"media-mobile-docked";if(this.mediaMinimized){let ge=this.lastMediaTransition==="minimize"||le?"fab-pop-in":"";this.lastMediaTransition=null,ve=`
          <button
            type="button"
            class="media-fab ${me} ${ge}"
            style="${J}"
            id="media-fab"
            aria-label="${fe(Ke("media.expand",p))}"
            title="${fe(x.title)}"
          >
            <ha-icon icon="mdi:speaker-play"></ha-icon>
            ${v.length>1?`<span class="media-fab-badge">${v.length}</span>`:'<span class="media-fab-dot"></span>'}
          </button>
        `}else{let ge=new Set(x.groupMembers.length>0?x.groupMembers:[x.entityId]),ye=!B&&this.groupOpen?"drawer-pop-in":"",he=this.groupOpen&&x.canGroup?`
              <div
                class="media-group-drawer ${me} ${ye}"
                style="${H}"
                id="media-group-drawer"
              >
                <div class="group-drawer-header">
                  <div class="group-drawer-title">
                    <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                    <span>${fe(Ke("media.group",p))}</span>
                    <span class="group-count-pill">${ge.size}/${x.groupPeers.length}</span>
                  </div>
                  <button
                    type="button"
                    class="media-btn media-btn-sm"
                    id="media-group-close-btn"
                    aria-label="${fe(Ke("media.group_close",p))}"
                  >
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
                <div class="group-peer-list">
                  ${x.groupPeers.map(ae=>{let A=ae.entityId===x.groupLeaderId,D=A||ge.has(ae.entityId),j=this.pendingGroupPeers.has(ae.entityId);return`
                        <div class="group-peer-row ${D?"is-member":""} ${j?"is-pending":""}">
                          <button
                            type="button"
                            class="group-peer-toggle"
                            data-peer-id="${fe(ae.entityId)}"
                            data-peer-name="${fe(ae.friendlyName)}"
                            data-member="${D?"1":"0"}"
                            data-leader="${A?"1":"0"}"
                            ${A||j?"disabled":""}
                          >
                            <span class="group-check ${D&&!j?"checked":""}">
                              ${j?'<span class="mj-spin-sm"></span>':`<ha-icon icon="${D?"mdi:check":"mdi:plus"}"></ha-icon>`}
                            </span>
                            <span class="group-peer-name">${fe(ae.friendlyName)}</span>
                            ${A?`<span class="group-leader-tag">${fe(Ke("media.group_leader",p))}</span>`:""}
                          </button>
                          ${D&&ae.supportsVolume?`
                                <div class="group-peer-vol">
                                  <div
                                    class="mj-slider-track group-vol-slider"
                                    role="slider"
                                    tabindex="0"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    aria-valuenow="${ae.volumePercent}"
                                    aria-label="${fe(ae.friendlyName)}"
                                    data-peer-vol-id="${fe(ae.entityId)}"
                                    data-value="${ae.volumePercent}"
                                    style="--slider-pct:${ae.volumePercent}%;--slider-ratio:${(ae.volumePercent/100).toFixed(4)};"
                                  >
                                    <div class="mj-slider-rail">
                                      <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                                    </div>
                                  </div>
                                  <span class="group-vol-pct">${ae.volumePercent}%</span>
                                </div>
                              `:""}
                        </div>
                      `}).join("")}
                </div>
              </div>
            `:"";if(this.volumeOpen)ve=`
            ${he}
            <div
              class="media-pill media-volume-open ${me}"
              style="${q} --vol-pct:${x.volumePercent}%;"
              id="media-pill"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${x.volumePercent}"
              aria-label="${fe(Ke("media.volume",p))}"
              data-value="${x.volumePercent}"
            >
              <div class="volume-wash-fill" id="media-volume-wash" aria-hidden="true"></div>
              <div class="volume-hairline" aria-hidden="true">
                <div class="volume-hairline-fill" id="media-volume-hairline"></div>
              </div>
              ${x.supportsMute?`
                    <button
                      type="button"
                      class="media-btn volume-pill-control ${x.isMuted?"media-btn-muted":""}"
                      id="media-mute-btn"
                      aria-label="${fe(Ke("media.mute",p))}"
                    >
                      <ha-icon icon="${z}"></ha-icon>
                    </button>
                  `:`
                    <span class="media-icon media-icon-compact volume-pill-control">
                      <ha-icon icon="${z}"></ha-icon>
                    </span>
                  `}
              <div class="volume-wash-meta">
                <span class="volume-device">${fe(x.friendlyName)}</span>
                <span class="volume-pct-pill" id="media-volume-value">${x.volumePercent}%</span>
              </div>
              <button
                type="button"
                class="media-btn volume-pill-control"
                id="media-volume-close-btn"
                aria-label="${fe(Ke("media.close_volume",p))}"
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          `;else{let ae=x.isBuffering?[Ke("media.buffering_state",p),x.friendlyName].filter(Boolean).join(" \xB7 "):x.isPaused?[Ke("media.paused_state",p),x.subtitle||x.friendlyName].filter(Boolean).join(" \xB7 "):x.subtitle,A=x.usePowerPrimary?Ke("media.turn_off",p):x.isPaused?Ke("media.play",p):Ke("media.pause",p),D=x.isBuffering?'<span class="mj-spin"></span>':`<ha-icon icon="${fe(x.isPaused?"mdi:play":x.pauseIcon)}"></ha-icon>`,j=this.lastSwipeDirection==="left"?"slide-in-right":this.lastSwipeDirection==="right"?"slide-in-left":this.lastMediaTransition==="expand"?"pill-expand-in":le?"pill-appear-in":"";this.lastSwipeDirection=null,this.lastMediaTransition=null;let Z=v.length>1?v[(S-1+v.length)%v.length]:null,pe=v.length>1?v[(S+1)%v.length]:null,be=`
            <div class="media-swipe-hint ${me}" style="${q}" id="media-swipe-hint" aria-hidden="true">
              <div class="swipe-hint-side swipe-hint-left" id="swipe-hint-left">
                ${Z?`<ha-icon icon="mdi:chevron-left"></ha-icon><ha-icon icon="${fe(Z.icon)}"></ha-icon><span>${fe(Z.friendlyName)}</span>`:""}
              </div>
              <div class="swipe-hint-down" id="swipe-hint-down">
                <ha-icon icon="mdi:chevron-down"></ha-icon>
                <span>${fe(Ke("media.minimize",p))}</span>
              </div>
              <div class="swipe-hint-side swipe-hint-right" id="swipe-hint-right">
                ${pe?`<span>${fe(pe.friendlyName)}</span><ha-icon icon="${fe(pe.icon)}"></ha-icon><ha-icon icon="mdi:chevron-right"></ha-icon>`:""}
              </div>
            </div>
          `;ve=`
            ${he}
            ${be}
            <div
              class="media-pill ${me} ${x.isPaused?"media-paused":""} ${j}"
              style="${q}"
              id="media-pill"
              role="button"
              tabindex="0"
              aria-label="${fe(x.title)}"
            >
              <span class="media-art-slot" id="media-art-slot">
                ${x.pictureUrl?`<img class="media-art" id="media-art-img" src="${fe(x.pictureUrl)}" alt="" />`:`<span class="media-icon"><ha-icon icon="${fe(x.icon)}"></ha-icon></span>`}
              </span>
              <div class="media-meta">
                <div class="media-title-row">
                  <span class="media-title">${fe(x.title)}</span>
                  ${v.length>1?`<span class="media-switcher" aria-hidden="true">${S+1}/${v.length}</span>`:""}
                </div>
                ${ae?`<span class="media-subtitle">${fe(ae)}</span>`:""}
              </div>
              <div class="media-controls">
                ${x.canGroup?`
                      <button
                        type="button"
                        class="media-btn ${this.groupOpen||x.groupedMembersCount>1?"media-btn-active":""}"
                        id="media-group-btn"
                        aria-label="${fe(Ke("media.group",p))}"
                      >
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${x.groupedMembersCount>1?`<span class="btn-mini-badge">${x.groupedMembersCount}</span>`:""}
                      </button>
                    `:""}
                ${x.supportsVolume?`
                      <button
                        type="button"
                        class="media-btn ${x.isMuted?"media-btn-muted":""}"
                        id="media-volume-btn"
                        aria-label="${fe(Ke("media.volume",p))}"
                      >
                        <ha-icon icon="${z}"></ha-icon>
                      </button>
                    `:""}
                <button
                  type="button"
                  class="media-btn media-btn-primary"
                  id="media-pause-btn"
                  aria-label="${fe(A)}"
                >
                  ${D}
                </button>
                ${x.supportsNext?`
                      <button
                        type="button"
                        class="media-btn"
                        id="media-next-btn"
                        aria-label="${fe(Ke("media.next",p))}"
                      >
                        <ha-icon icon="mdi:skip-next"></ha-icon>
                      </button>
                    `:""}
              </div>
              ${x.isBuffering?'<div class="media-progress"><div class="media-progress-indeterminate"></div></div>':L!==null?`
                      <div class="media-progress">
                        <div class="media-progress-fill" id="media-progress-fill" style="width:${L.toFixed(1)}%;"></div>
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
          border-top-color: #66bb6a;
          box-sizing: border-box;
          animation: mjSpin 750ms linear infinite;
        }
        .mj-spin-sm {
          width: 13px;
          height: 13px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.28);
          border-top-color: #66bb6a;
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
          animation: mjPillAppearIn 260ms cubic-bezier(0.2, 0.9, 0.3, 1);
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
          from { opacity: 0; transform: translate3d(0, 22px, 0) scale(0.95); }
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
          color: #66bb6a;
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
          color: #66bb6a;
          --mdc-icon-size: 24px;
        }
        .media-btn-active {
          background: rgba(76, 175, 80, 0.24);
          color: #66bb6a;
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
          color: #66bb6a;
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
          color: #66bb6a;
        }
        .group-count-pill {
          font-size: 10.5px;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.16);
          color: #66bb6a;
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
          color: #66bb6a;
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
      ${ve}
      <nav class="nav-shell ${O}" style="${R}" aria-label="Dashboard navigation">
        ${f.map(z=>`
              <button
                type="button"
                class="nav-btn ${z.selected?"selected":""}"
                data-url="${fe(z.url)}"
                data-selected="${z.selected?"1":"0"}"
                aria-current="${z.selected?"page":"false"}"
                aria-label="${fe(z.label)}"
              >
                <span class="icon-pill">
                  <ha-icon icon="${fe(z.icon)}"></ha-icon>
                  ${z.hasBadge?`<span class="badge-dot" style="background:${fe(z.badgeColor)};"></span>`:""}
                </span>
                ${u&&z.label?`<span class="nav-label">${fe(z.label)}</span>`:""}
              </button>
            `).join("")}
      </nav>
    `),this.hadActiveMedia=w,this.wasOnMediaRoute=b,this.wasMediaPillVisible=!!x&&!this.mediaMinimized,this.wasMediaFabVisible=!!x&&this.mediaMinimized,this.wasGroupDrawerOpen=ke,this.syncPausedExpiryTimer(_),this.syncProgressTicker(x),x)if(this.mediaMinimized)this.shadowRoot.getElementById("media-fab")?.addEventListener("click",()=>{Ge("selection"),this.lastMediaTransition="expand",this.setMediaMinimized(!1),this.render(!0)});else{let z=()=>t.media_popup_hash?(this.groupOpen&&(this.groupOpen=!1,this.render(!0)),window.location.hash!==t.media_popup_hash&&(window.location.hash=t.media_popup_hash),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t.media_popup_hash},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})),!0):!1,me=()=>{this.groupOpen&&(this.groupOpen=!1,this.render(!0)),(e.isConnected?e:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:x.entityId},bubbles:!0,composed:!0}))},ge=he=>{if(v.length<=1){this.isSwipingMedia=!1;return}let ae=(S+he+v.length)%v.length;this.selectedMediaEntityId=v[ae].entityId,this.groupOpen=!1,this.volumeOpen=!1,this.isSwipingMedia=!1,Ge("selection"),this.render(!0)},ye=()=>{Ge("selection"),this.lastMediaTransition="minimize",this.setMediaMinimized(!0),this.groupOpen=!1,this.volumeOpen=!1,this.isDraggingVolume=!1,this.isSwipingMedia=!1,this.render(!0)};if(this.groupOpen&&x.canGroup&&(this.shadowRoot.getElementById("media-group-close-btn")?.addEventListener("click",he=>{he.stopPropagation(),Ge("selection"),this.groupOpen=!1,this.render(!0)}),this.shadowRoot.querySelectorAll(".group-peer-toggle").forEach(he=>{he.addEventListener("click",ae=>{ae.stopPropagation();let A=he.getAttribute("data-peer-id"),D=he.getAttribute("data-peer-name")||A,j=he.getAttribute("data-leader")==="1",Z=he.getAttribute("data-member")==="1";if(!A||j||!n||this.pendingGroupPeers.has(A))return;Ge("light"),this.pendingGroupPeers.set(A,{targetInGroup:!Z,startedAt:Date.now()}),this.render(!0);let pe=Z?n.callService("media_player","unjoin",{entity_id:A}):n.callService("media_player","join",{entity_id:x.groupLeaderId||x.entityId,group_members:[A]});Promise.resolve(pe).catch(()=>{this.pendingGroupPeers.delete(A),this.render(!0),Xl(e,Ke("media.group_error",p,{name:D}))})})}),this.shadowRoot.querySelectorAll(".group-vol-slider").forEach(he=>{let ae=he.getAttribute("data-peer-vol-id"),A=he.parentElement?.querySelector(".group-vol-pct"),D=null,j=Z=>{if(!ae)return;let pe=Math.max(0,Math.min(1,Number(Z)/100));n?.callService("media_player","volume_set",{entity_id:ae,volume_level:Number(pe.toFixed(2))})};Yl(he,{min:0,max:100,onDragStart:()=>{this.isDraggingVolume=!0},onInput:Z=>{A&&(A.textContent=`${Z}%`),D===null&&(D=window.setTimeout(()=>{D=null,j(Number(he.getAttribute("data-value")??Z))},120))},onCommit:Z=>{D!==null&&(window.clearTimeout(D),D=null),j(Z)},onDragEnd:()=>{this.isDraggingVolume=!1}})})),this.volumeOpen){let he=x.volumeEntityId||x.entityId,ae=this.shadowRoot.getElementById("media-mute-btn"),A=this.shadowRoot.getElementById("media-volume-close-btn"),D=this.shadowRoot.getElementById("media-pill"),j=this.shadowRoot.getElementById("media-volume-value"),Z=!1;ae?.addEventListener("click",be=>{if(be.stopPropagation(),Z){be.preventDefault(),Z=!1;return}Ge("light"),this.scheduleVolumeAutoClose(),n?.callService("media_player","volume_mute",{entity_id:he,is_volume_muted:!x.isMuted})}),A?.addEventListener("click",be=>{if(be.stopPropagation(),Z){be.preventDefault(),Z=!1;return}Ge("selection"),this.volumeOpen=!1,this.isDraggingVolume=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.render(!0)});let pe=be=>{let Y=Math.max(0,Math.min(1,Number(be)/100));n?.callService("media_player","volume_set",{entity_id:he,volume_level:Number(Y.toFixed(2))})};if(D){let be=null,Y=null,ie=0,re=0,Te=!1,Be=8,rt=oe=>{let _e=D.getBoundingClientRect();if(_e.width<=0)return 0;let Ie=14,je=Math.max(1,_e.width-Ie*2),ot=Math.max(0,Math.min(1,(oe-(_e.left+Ie))/je));return Math.round(ot*100)},Se=oe=>{let _e=Math.max(0,Math.min(100,Number(oe)));return D.style.setProperty("--vol-pct",`${_e}%`),D.setAttribute("aria-valuenow",String(_e)),D.setAttribute("data-value",String(_e)),j&&(j.textContent=`${_e}%`),_e},lt=oe=>{this.scheduleVolumeAutoClose(),this.volumeCommitTimer===null&&(this.volumeCommitTimer=window.setTimeout(()=>{this.volumeCommitTimer=null,pe(Number(D.getAttribute("data-value")??oe))},110))},pt=(oe,_e)=>{Te=!0,this.isDraggingVolume=!0,D.classList.add("is-dragging-volume");try{D.setPointerCapture(oe)}catch{}let Ie=Se(rt(_e));lt(Ie)},ct=()=>{if(Y=null,be===null||!Te)return;let oe=Se(rt(ie));lt(oe)};D.addEventListener("pointerdown",oe=>{if(oe.pointerType==="mouse"&&oe.button!==0)return;Z=!1;let _e=!!oe.target.closest("button");if(be=oe.pointerId,re=oe.clientX,ie=oe.clientX,_e){Te=!1;return}oe.stopPropagation(),pt(oe.pointerId,oe.clientX)}),D.addEventListener("pointermove",oe=>{if(oe.pointerId===be){if(ie=oe.clientX,!Te){if(Math.abs(oe.clientX-re)<Be)return;Z=!0,oe.stopPropagation(),pt(oe.pointerId,oe.clientX);return}oe.stopPropagation(),Y===null&&(Y=window.requestAnimationFrame(ct))}});let at=(oe,_e)=>{if(oe.pointerId!==be)return;let Ie=Te;if(be=null,Te=!1,Y!==null&&(window.cancelAnimationFrame(Y),Y=null),!!Ie){if(D.classList.remove("is-dragging-volume"),this.isDraggingVolume=!1,this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),!_e){let je=Se(rt(oe.clientX));pe(je)}Z&&window.setTimeout(()=>{Z=!1},0),this.scheduleVolumeAutoClose()}};D.addEventListener("pointerup",oe=>at(oe,!1)),D.addEventListener("pointercancel",oe=>at(oe,!0)),D.addEventListener("keydown",oe=>{let _e=Number(D.getAttribute("data-value")??x.volumePercent);if(oe.key==="ArrowRight"||oe.key==="ArrowUp"){oe.preventDefault();let Ie=Se(_e+5);pe(Ie),this.scheduleVolumeAutoClose()}else if(oe.key==="ArrowLeft"||oe.key==="ArrowDown"){oe.preventDefault();let Ie=Se(_e-5);pe(Ie),this.scheduleVolumeAutoClose()}})}}else{let he=this.shadowRoot.getElementById("media-art-img");he&&x.pictureUrl&&he.addEventListener("error",()=>{en.size>100&&en.clear(),en.add(x.pictureUrl);let se=this.shadowRoot?.getElementById("media-art-slot");se&&(se.innerHTML=`<span class="media-icon"><ha-icon icon="${fe(x.icon)}"></ha-icon></span>`)});let ae=!1;this.shadowRoot.getElementById("media-group-btn")?.addEventListener("click",se=>{se.stopPropagation(),Ge("selection"),this.groupOpen=!this.groupOpen,this.groupOpen&&(this.volumeOpen=!1),this.render(!0)}),this.shadowRoot.getElementById("media-volume-btn")?.addEventListener("click",se=>{se.stopPropagation(),Ge("selection"),this.groupOpen=!1,this.volumeOpen=!0,this.scheduleVolumeAutoClose(),this.render(!0)}),this.shadowRoot.getElementById("media-pause-btn")?.addEventListener("click",se=>{if(se.stopPropagation(),Ge("light"),x.usePowerPrimary){n?.callService("media_player","turn_off",{entity_id:x.entityId});return}x.isPaused?(Ki(x.entityId),n?.callService("media_player",x.playService,{entity_id:x.entityId})):(Ft(x.entityId,Date.now(),""),n?.callService("media_player",x.pauseService,{entity_id:x.entityId}))}),this.shadowRoot.getElementById("media-next-btn")?.addEventListener("click",se=>{se.stopPropagation(),Ge("light"),n?.callService("media_player","media_next_track",{entity_id:x.entityId})});let j=this.shadowRoot.getElementById("media-pill"),Z=this.shadowRoot.getElementById("media-swipe-hint"),pe=18,be=56,Y=.75,ie=52,re=34,Te=.55,Be=d&&c==="right"?-1:1,rt=()=>Math.max(72,Math.min(104,Math.round((j?.clientWidth||340)*.25))),Se=null,lt=0,pt=0,ct=0,at=0,oe=0,_e=[],Ie=!1,je=null,ot=!1,ii=null,ks=()=>this.dismissGroupDrawerInPlace(),Ut=()=>{Z?.classList.remove("is-active","dir-left","dir-right","dir-down","swipe-ready"),j?.classList.remove("swipe-ready")},Xr=()=>{Ut(),j&&(j.style.transition="transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 200ms ease",j.style.transform="",j.style.opacity="")},Tn=(se,Fe=130)=>{let Je=Math.abs(se);return Je<=Fe?se:Math.sign(se)*(Fe+(Je-Fe)*.28)},Qr=(se=0)=>{this.pendingDeferredRender&&(se>0?window.setTimeout(()=>{!this.isSwipingMedia&&this.pendingDeferredRender&&this.render(!1)},se):this.render(!1))},Ss=()=>{if(ii=null,!Ie||!j)return;let se=ct-lt,Fe=at-pt;if(je==="x"){let Je=Math.abs(se)<=pe?0:se-Math.sign(se)*pe;if(v.length>1){let bt=rt(),dt=Tn(Je,130),tt=Math.abs(se)>=bt;j.style.transition="none",j.style.transform=`translate3d(${dt.toFixed(1)}px, 0, 0)`,j.style.opacity=String(Math.max(.45,1-Math.abs(dt)/260).toFixed(2)),j.classList.toggle("swipe-ready",tt),Z&&(Z.classList.add("is-active"),Z.classList.toggle("dir-left",se<-pe),Z.classList.toggle("dir-right",se>pe),Z.classList.remove("dir-down"),Z.classList.toggle("swipe-ready",tt)),tt!==ot&&(ot=tt,tt&&Ge("light"))}else{let bt=Tn(Je*.25,28);j.style.transition="none",j.style.transform=`translate3d(${bt.toFixed(1)}px, 0, 0)`}}else if(je==="y")if(Fe>pe){let Je=Fe-pe,bt=Tn(Je,86),dt=Math.min(1,Je/ie),tt=Be*dt*22,Ri=Math.max(.84,1-bt/380),Gt=Fe>=ie;j.style.transition="none",j.style.transform=`translate3d(${tt.toFixed(1)}px, ${bt.toFixed(1)}px, 0) scale(${Ri.toFixed(3)})`,j.style.opacity=String(Math.max(.32,1-bt/135).toFixed(2)),j.classList.toggle("swipe-ready",Gt),Z&&(Z.classList.add("is-active","dir-down"),Z.classList.remove("dir-left","dir-right"),Z.classList.toggle("swipe-ready",Gt)),Gt!==ot&&(ot=Gt,Gt&&Ge("light"))}else if(Fe<-pe){let Je=Math.max(-12,(Fe+pe)*.16);j.style.transition="none",j.style.transform=`translate3d(0, ${Je.toFixed(1)}px, 0)`,j.style.opacity="1",Ut(),ot=!1}else j.style.transition="none",j.style.transform="translate3d(0, 0, 0)",j.style.opacity="1",Ut(),ot=!1},Jr=se=>{if(!Ie||se.pointerId!==Se||!j)return;let Fe=performance.now();for(ct=se.clientX,at=se.clientY,_e.push({x:ct,y:at,t:Fe});_e.length>2&&Fe-_e[0].t>95;)_e.shift();let Je=ct-lt,bt=at-pt,dt=Math.abs(Je),tt=Math.abs(bt);if((dt>12||tt>12)&&this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),!je&&(dt>pe&&dt>tt*1.5?je="x":tt>pe&&tt>dt*1.35&&(je="y"),je)){ks();try{j.setPointerCapture(se.pointerId)}catch{}}je&&ii===null&&(ii=window.requestAnimationFrame(Ss))},fi=()=>{ii!==null&&(window.cancelAnimationFrame(ii),ii=null),window.removeEventListener("pointermove",Jr),window.removeEventListener("pointerup",Zr),window.removeEventListener("pointercancel",ea),this.activeSwipeCleanup===fi&&(this.activeSwipeCleanup=null)},Zr=se=>{if(!Ie||se.pointerId!==Se)return;this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),fi(),Ie=!1,Se=null;let Fe=se.clientX-lt,Je=se.clientY-pt,bt=performance.now(),dt=_e[0]||{x:lt,y:pt,t:oe},tt=Math.max(16,bt-dt.t),Ri=(se.clientX-dt.x)/tt,Gt=(se.clientY-dt.y)/tt,Es=rt();if(_e=[],je==="y"&&(Je>=ie||Je>=re&&Gt>=Te)){ae=!0,je=null,ot=!1,Ut(),j?(j.style.transition="transform 175ms cubic-bezier(0.32, 0, 0.2, 1), opacity 165ms ease",j.style.transform=`translate3d(${Be*56}px, 58px, 0) scale(0.42)`,j.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,ye()},170)):ye();return}if(je==="x"&&v.length>1&&(Math.abs(Fe)>=Es||Math.abs(Fe)>=be&&Math.abs(Ri)>=Y&&Math.sign(Ri)===Math.sign(Fe))){ae=!0,je=null,ot=!1;let $s=Fe<0?"left":"right",Ts=Fe<0?"-115%":"115%",ia=Fe<0?1:-1;this.lastSwipeDirection=$s,Ut(),j?(j.style.transition="transform 170ms cubic-bezier(0.2, 0, 0.2, 1), opacity 160ms ease",j.style.transform=`translate3d(${Ts}, 0, 0)`,j.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,ge(ia)},165)):ge(ia);return}let ta=!!je&&(Math.abs(Fe)>pe||Math.abs(Je)>pe);ta&&(ae=!0),je?Xr():Ut(),je=null,ot=!1,this.isSwipingMedia=!1,Qr(ta?250:0)},ea=se=>{!Ie||se.pointerId!==Se||(this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),fi(),Ie=!1,Se=null,je=null,ot=!1,Xr(),this.isSwipingMedia=!1,Qr(250))};j?.addEventListener("animationend",()=>{j.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in")}),j?.addEventListener("pointerdown",se=>{se.pointerType==="mouse"&&se.button!==0||se.target.closest(".media-btn")||Ie||this.swipeAnimTimer!==null||(j.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"),Se=se.pointerId,lt=se.clientX,pt=se.clientY,ct=lt,at=pt,oe=performance.now(),_e=[{x:lt,y:pt,t:oe}],ae=!1,Ie=!0,je=null,ot=!1,this.isSwipingMedia=!0,window.addEventListener("pointermove",Jr,{passive:!0}),window.addEventListener("pointerup",Zr),window.addEventListener("pointercancel",ea),this.activeSwipeCleanup=fi,this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),t.media_popup_hash&&(this.mediaHoldTimer=window.setTimeout(()=>{this.mediaHoldTimer=null,ae=!0,Ie=!1,Se=null,je=null,ot=!1,fi(),Ut(),this.isSwipingMedia=!1,Ge("medium"),z()},520)))}),j?.addEventListener("click",se=>{if(!se.target.closest("button")){if(ae){ae=!1;return}if(this.groupOpen){Ge("selection"),this.groupOpen=!1,this.render(!0);return}Ge("selection"),me()}}),j?.addEventListener("keydown",se=>{(se.key==="Enter"||se.key===" ")&&(se.preventDefault(),Ge("selection"),me())})}}this.shadowRoot.querySelectorAll(".nav-btn").forEach(z=>{z.addEventListener("click",()=>{let me=z.getAttribute("data-url");if(!me)return;Ge("selection");let ge=(window.location.pathname||"").replace(/\/+$/,""),ye=me.replace(/\/+$/,"");if(ge===ye&&!window.location.hash){zl();return}typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",me),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))})})}},lr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._styledSectionsContainer=null,this.shadowRoot.innerHTML='<style>:host{display:block;pointer-events:none;}.spacer{height:0;}</style><div class="spacer"></div>'}static getConfigForm(){return{schema:[{name:"base_path",selector:{text:{}}},{name:"desktop_position",selector:{select:{mode:"dropdown",options:[{value:"left",label:"Left rail"},{value:"right",label:"Right rail"},{value:"bottom",label:"Bottom bar"}]}}},{name:"desktop_min_width",selector:{number:{min:600,max:1600,step:16,unit_of_measurement:"px"}}},{name:"mobile_mode",selector:{select:{mode:"dropdown",options:[{value:"docked",label:"Docked full-width"},{value:"floating",label:"Floating pill"}]}}},{name:"mobile_show_labels",selector:{boolean:{}}},{name:"show_media_player",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ke(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{base_path:"/lovelace",desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0,routes:[]}}setConfig(e){this._config={base_path:"",desktop_position:"left",desktop_min_width:1024,desktop_show_labels:!0,mobile_mode:"docked",mobile_show_labels:!0,routes:[],...e||{}},this.isConnected&&Jt.registerHost(this)}connectedCallback(){Jt.registerHost(this)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clearDesktopPadding(),Jt.unregisterHost(this)}set hass(e){let t=!this._hass&&!!e;if(this._hass=e,e&&(Jt.lastHass=e),!!this.isConnected){if(t&&!Jt.hasRenderedWithHass){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),Jt.render(!1);return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&Jt.render(!1)},300))}}_clearDesktopPadding(){this._styledSectionsContainer&&(this._styledSectionsContainer.style.removeProperty("padding-left"),this._styledSectionsContainer.style.removeProperty("padding-right"),this._styledSectionsContainer=null)}_applyLayoutClearance(e,t,n,r=!1){let a=this.shadowRoot?.querySelector(".spacer");if(!e){if(this._clearDesktopPadding(),a){let s=n==="floating"?96:90;a.style.height=`${s+(r?94:0)}px`}return}if(t==="bottom"){this._clearDesktopPadding(),a&&(a.style.height="84px");return}a&&(a.style.height="0px");let o=Fl(this);o&&(this._styledSectionsContainer&&this._styledSectionsContainer!==o&&this._clearDesktopPadding(),this._styledSectionsContainer=o,t==="right"?(o.style.paddingRight="96px",o.style.removeProperty("padding-left")):(o.style.paddingLeft="96px",o.style.removeProperty("padding-right")))}getCardSize(){return 0}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-navbar-card")||customElements.define("mj-navbar-card",lr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-navbar-card")||window.customCards.push({type:"mj-navbar-card",name:"MJ Navbar card",description:"First-party responsive bottom bar and desktop rail with live badges and zero HACS dependencies.",preview:!1});var dr={en:{"card.name":"MJ Popup card","card.description":"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.","action.close":"Close","empty.all_clear":"Nothing active right now","toast.action_sent":"Done: {name}","editor.hash":"URL hash (e.g. #active-lights)","editor.name":"Title","editor.icon":"Icon","editor.width_desktop":"Desktop width (small, medium, large, full or px)"},da:{"card.name":"MJ Popup-kort","card.description":"Hash-styret popup bygget direkte p\xE5 Home Assistants native adaptive dialog og bottom-sheet.","action.close":"Luk","empty.all_clear":"Intet aktivt lige nu","toast.action_sent":"Udf\xF8rt: {name}","editor.hash":"URL-hash (fx #active-lights)","editor.name":"Titel","editor.icon":"Ikon","editor.width_desktop":"Desktop-bredde (small, medium, large, full eller px)"}},ur=null;function nc(){if(!ur)if(typeof window.loadCardHelpers=="function")ur=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return ur}function hr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function tn(i,e="en",t={}){let r=(dr[e]||dr.en)[i]??dr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function ui(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ka(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function rc(i){let e=String(i||"").trim().toLowerCase();if(["small","medium","large","full"].includes(e))return e;let t=Number.parseInt(e,10);if(!Number.isNaN(t)){if(t<=520)return"small";if(t>=640)return"large"}return"medium"}function ac(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function pr(i,e){if(!e||typeof e!="object")return!0;let t=e.condition||"state";if(t==="or")return(Array.isArray(e.conditions)?e.conditions:[]).some(r=>pr(i,r));if(t==="and")return(Array.isArray(e.conditions)?e.conditions:[]).every(r=>pr(i,r));if(t==="state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0;return e.state!==void 0?Array.isArray(e.state)?e.state.includes(r):r===e.state:e.state_not!==void 0?Array.isArray(e.state_not)?!e.state_not.includes(r):r!==e.state_not:!0}if(t==="numeric_state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0,a=Number(r);return!(Number.isNaN(a)||e.above!==void 0&&!(a>Number(e.above))||e.below!==void 0&&!(a<Number(e.below)))}if(t==="not_tv_passthrough"){let n=e.entity,r=n?i?.states?.[n]:null;if(!r)return!1;let a=r.attributes||{};if(a.device_class==="tv")return!0;let o=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,s=String(a.media_title||a.app_name||"").trim(),l=String(a.source||"").trim();return s&&o.test(s)||l&&o.test(l)?(Array.isArray(e.same_area_tvs)?e.same_area_tvs:[]).length===0:!0}return!0}function oc(i,e){return!Array.isArray(e)||e.length===0?!0:e.every(t=>pr(i,t))}function sc(i){let e=String(i||"").trim();if(!e)return"";if(e.startsWith("/")||e.startsWith("#"))return e;let t=(window.location.pathname||"/").split("/").filter(Boolean);return`${t[0]?`/${t[0]}`:""}/${e}`}function lc(i){let e=i?.grid_options?.columns;if(e==="full"||e===12||e===void 0)return 12;let t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=12?t:12}var mr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._fallbackPortal=null,this._fallbackRoot=null,this._cardHelpers=null,this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._builtEntries=[],this._cardsBuilt=!1,this._previousBodyOverflow="",this._boundHashCheck=()=>this._syncWithLocationHash(),this._boundDirectOpen=e=>{let t=e?.detail?.hash;t&&t===this._config?.hash&&this.open(!0)},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase()}static getConfigForm(){return{schema:[{name:"hash",required:!0,selector:{text:{}}},{name:"name",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"width_desktop",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return tn(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{hash:"#popup",name:"Popup",icon:"mdi:window-maximize",width_desktop:"580px",cards:[]}}setConfig(e){let t=String(e?.hash||"").trim(),n=t?t.startsWith("#")?t:`#${t}`:"";this._config={hash:n,name:"",icon:"",width_desktop:"580px",sub_buttons:[],cards:[],...e||{}},this._config.hash=n,this._teardownAll(),this.isConnected&&this._syncWithLocationHash()}connectedCallback(){window.addEventListener("hashchange",this._boundHashCheck),window.addEventListener("popstate",this._boundHashCheck),window.addEventListener("location-changed",this._boundHashCheck),window.addEventListener("mj-open-popup",this._boundDirectOpen),window.addEventListener("keydown",this._boundKeyDown),this._syncWithLocationHash()}disconnectedCallback(){window.removeEventListener("hashchange",this._boundHashCheck),window.removeEventListener("popstate",this._boundHashCheck),window.removeEventListener("location-changed",this._boundHashCheck),window.removeEventListener("mj-open-popup",this._boundDirectOpen),window.removeEventListener("keydown",this._boundKeyDown),this._teardownAll()}set hass(e){this._hass=e,this._activeDialogEl&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=e),this._isOpen&&this._propagateHassAndVisibility()}getCardSize(){return 0}getGridOptions(){return{columns:12,rows:0}}_renderHostBase(){this.shadowRoot.innerHTML=`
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
          --ha-dialog-max-width: ${ui(this._config?.width_desktop||"580px")};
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
    `}_ensureContentContainer(){if(!this._contentWrapper){let e=hr(this._config,this._hass);this._contentWrapper=document.createElement("div"),this._contentWrapper.className="popup-content-root",this._cardsGridEl=document.createElement("div"),this._cardsGridEl.className="cards-grid",this._emptyStateEl=document.createElement("div"),this._emptyStateEl.className="empty-state",this._emptyStateEl.hidden=!0,this._emptyStateEl.textContent=tn("empty.all_clear",e),this._contentWrapper.appendChild(this._cardsGridEl),this._contentWrapper.appendChild(this._emptyStateEl)}}_syncWithLocationHash(){if(!this._config?.hash)return;window.location.hash===this._config.hash?this._isOpen||this.open(!1):this._isOpen&&this._closeInternal()}async open(e=!1){if(this._isOpen&&!e)return;this._destroyActiveDialogOnly(),this._isOpen=!0;let t=++this._openToken;if(this._ensureContentContainer(),!this._cardsBuilt&&(await this._buildChildCards(),t!==this._openToken||!this._isOpen))return;this._propagateHassAndVisibility();let n=ac();if(n){this._mountFreshNativeDialog(n,t);return}this._openFallbackDialog()}_mountFreshNativeDialog(e,t){this._renderHostBase();let n=this.shadowRoot.getElementById("dialog-mount");if(!n)return;let r=hr(this._config,this._hass),a=rc(this._config.width_desktop),o=document.createElement(e);o.setAttribute("width",a),o.setAttribute("header-title",this._config.name||""),o.headerTitle=this._config.name||"",o.width=a,this._hass&&(o.hass=this._hass);let s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];if(s.length>0){let d=document.createElement("div");d.setAttribute("slot","headerActionItems"),d.className="dialog-header-actions";for(let c of s){let h=c.show_name!==!1&&!!c.name,u=c.show_icon!==!1&&!!c.icon,p=document.createElement("button");p.type="button",p.className=h?"header-text-btn":"header-icon-btn",p.setAttribute("aria-label",c.name||""),p.title=c.name||"",p.innerHTML=`${u?`<ha-icon icon="${ui(c.icon)}"></ha-icon>`:""}${h?`<span>${ui(c.name)}</span>`:""}`,p.addEventListener("click",()=>{c.tap_action&&this._runSubButtonAction(c.tap_action,c.name||"",r)}),d.appendChild(p)}o.appendChild(d)}o.appendChild(this._contentWrapper);let l=()=>{t===this._openToken&&(this._isOpen=!1,this._destroyActiveDialogOnly(),this._clearMatchingHash())};o.addEventListener("closed",l),o.addEventListener("after-hide",l),n.appendChild(o),this._activeDialogEl=o,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===o&&this._isOpen&&(o.open=!0)})}_openFallbackDialog(){this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let e=hr(this._config,this._hass),t=this._config.width_desktop||"580px";this._fallbackPortal=document.createElement("div"),this._fallbackPortal.style.cssText="position:fixed;inset:0;z-index:7;",this._fallbackRoot=this._fallbackPortal.attachShadow({mode:"open"});for(let r of["hass-more-info","hass-notification","hass-action","show-dialog"])this._fallbackPortal.addEventListener(r,a=>{a.stopPropagation(),(this.isConnected?this:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent(r,{detail:a.detail,bubbles:!0,composed:!0}))});this._fallbackRoot.innerHTML=`
      <style>
        :host { all: initial; font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, sans-serif); }
        .backdrop { position: fixed; inset: 0; display: flex; align-items: flex-end; justify-content: center; background: rgba(0, 0, 0, 0.5); }
        .sheet { width: 100%; max-height: 92dvh; display: flex; flex-direction: column; background: var(--primary-background-color, #141414); color: var(--primary-text-color, #ffffff); border-radius: 22px 22px 0 0; overflow: hidden; padding-bottom: max(20px, env(safe-area-inset-bottom, 0px)); }
        .header { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2)); }
        .header-title { font-size: 18px; font-weight: 500; }
        .close-btn { appearance: none; border: none; width: 36px; height: 36px; border-radius: 50%; background: transparent; color: var(--primary-text-color, #ffffff); cursor: pointer; }
        .body { overflow-y: auto; padding: 12px 16px; }
        @media (min-width: 640px) {
          .backdrop { align-items: center; padding: 24px; }
          .sheet { width: min(${ui(t)}, calc(100vw - 48px)); max-height: 85vh; border-radius: 20px; }
        }
      </style>
      <div class="backdrop">
        <div class="sheet">
          <div class="header">
            <span class="header-title">${ui(this._config.name||"")}</span>
            <button type="button" class="close-btn" id="close-btn" aria-label="${ui(tn("action.close",e))}">
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
          <div class="body" id="fallback-body"></div>
        </div>
      </div>
    `,this._fallbackRoot.getElementById("fallback-body")?.appendChild(this._contentWrapper);let n=this._fallbackRoot.querySelector(".backdrop");n?.addEventListener("click",r=>{r.target===n&&this.close()}),this._fallbackRoot.getElementById("close-btn")?.addEventListener("click",()=>this.close()),document.body.appendChild(this._fallbackPortal)}close(){this._clearMatchingHash(),this._closeInternal()}_clearMatchingHash(){if(this._config?.hash&&window.location.hash===this._config.hash){let e=`${window.location.pathname}${window.location.search}`;window.history.replaceState(null,"",e)}}_closeInternal(){!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal||(this._isOpen=!1,this._openToken+=1,this._activeDialogEl&&(this._activeDialogEl.open=!1),this._destroyActiveDialogOnly())}_destroyActiveDialogOnly(){this._contentWrapper&&this._contentWrapper.parentNode&&this._contentWrapper.parentNode.removeChild(this._contentWrapper),this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null,this._fallbackRoot=null)}_teardownAll(){this._isOpen=!1,this._openToken+=1,this._destroyActiveDialogOnly(),this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._cardsBuilt=!1,this._builtEntries=[]}_runSubButtonAction(e,t,n){let r=e.action;if(r==="navigate"&&e.navigation_path){Ka("selection");let a=sc(e.navigation_path);this._clearMatchingHash(),this._closeInternal(),a&&(window.history.pushState(null,"",a),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})));return}if(r==="perform-action"&&e.perform_action&&this._hass){let[a,o]=String(e.perform_action).split(".");a&&o&&(Ka("medium"),this._hass.callService(a,o,e.data||{},e.target||void 0),t&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:tn("toast.action_sent",n,{name:t}),duration:2800},bubbles:!0,composed:!0})))}}_createCardEntry(e,t=!1){if(!e||typeof e!="object")return null;let n=document.createElement("div");if(n.className=t?"nested-slot":"card-slot",t||(n.style.gridColumn=`span ${lc(e)}`),e.type==="grid"&&Array.isArray(e.cards)){let r=Math.max(1,Number(e.columns??2)),a=Math.max(1,Number(e.columns_md??r)),o=Math.max(1,Number(e.columns_lg??a)),s=document.createElement("div");s.className="nested-grid",s.style.setProperty("--popup-cols-sm",String(r)),s.style.setProperty("--popup-cols-md",String(a)),s.style.setProperty("--popup-cols-lg",String(o));let l=[];for(let d of e.cards){let c=this._createCardEntry(d,!0);c&&(s.appendChild(c.slot),l.push(c))}return n.appendChild(s),{isContainer:!0,slot:n,visibility:e.visibility||null,children:l}}if(e.type==="vertical-stack"&&Array.isArray(e.cards)){let r=document.createElement("div");r.className="nested-stack";let a=[];for(let o of e.cards){let s=this._createCardEntry(o,!0);s&&(r.appendChild(s.slot),a.push(s))}return n.appendChild(r),{isContainer:!0,slot:n,visibility:e.visibility||null,children:a}}try{let r=this._cardHelpers.createCardElement(e);return this._hass&&(r.hass=this._hass),n.appendChild(r),{isContainer:!1,element:r,slot:n,visibility:e.visibility||null}}catch{return null}}async _buildChildCards(){if(!this._cardsGridEl||(this._cardHelpers||(this._cardHelpers=await nc()),!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function"))return;this._cardsGridEl.innerHTML="",this._builtEntries=[];let e=Array.isArray(this._config.cards)?this._config.cards:[];for(let t of e){let n=this._createCardEntry(t,!1);n&&(this._cardsGridEl.appendChild(n.slot),this._builtEntries.push(n))}this._cardsBuilt=!0}_syncEntryVisibility(e,t){let n=t&&oc(this._hass,e.visibility);if(e.isContainer){let r=0;for(let o of e.children)this._syncEntryVisibility(o,n)&&(r+=1);let a=n&&r>0;return e.slot.hidden=!a,a}return e.slot.hidden=!n,n&&"hass"in e.element&&(e.element.hass=this._hass),n}_propagateHassAndVisibility(){if(!this._hass)return;let e=0;for(let t of this._builtEntries)this._syncEntryVisibility(t,!0)&&(e+=1);this._emptyStateEl&&(this._emptyStateEl.hidden=e>0)}};customElements.get("mj-popup-card")||customElements.define("mj-popup-card",mr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-popup-card")||window.customCards.push({type:"mj-popup-card",name:"MJ Popup card",description:"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.",preview:!1});var gr={en:{"card.name":"MJ Quick launcher","card.description":"Native-look frameless quick launcher pills and dynamic live status grid.","empty.no_items":"No quick actions configured","editor.title":"Title (optional)","editor.layout":"Layout","editor.card_surface":"Wrap in card background","editor.wrap_on_desktop":"Wrap pills on wider screens","live.active_lights":"Lights","live.lights_on_count":"{count} on","live.all_lights_off":"All off","live.playing_now":"Media","live.media_active_count":"{count} active","live.media_playing":"Playing","live.media_paused":"Paused","live.media_on":"On","live.energy_price":"Electricity","live.cheap_now":"Cheap now","live.cheapest_window_now":"Cheapest window now","live.lowest_at":"Lowest {time}","live.cheapest_window_at":"Best {time}","live.blinds":"Blinds","live.blinds_count":"{count} blinds","live.blinds_open_count":"{count} open","live.blinds_all_closed":"All closed","live.heating":"Heating","live.heating_rooms_count":"{count} active","live.cameras":"Cameras","live.cameras_count":"{count} live","live.camera_activity":"Activity detected","live.vehicle_charging":"Charging","live.vehicle_climate_on":"Climate on","live.vehicle_unlocked":"Unlocked","live.vehicle_open":"Open","live.vehicle_eta":"ETA {time}","live.vehicle_eta_distance":"ETA {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Plug in","live.vehicle_plug_in_cheap":"{level}% \xB7 Cheap power","live.vehicles_attention_count":"{count} vehicles","live.preheat_vehicle":"Preheat vehicle","live.preheat_outside":"{temp} outside","live.preheat_before_event":"{temp} \xB7 Before {time}","live.calendar":"Calendar","live.calendar_now":"Now","live.calendar_all_day":"All day","live.calendar_tomorrow":"Tomorrow {time}","live.calendar_tomorrow_all_day":"Tomorrow \xB7 All day","live.calendar_more_today":"+{count} today","live.alert":"Alert","live.alerts_count":"{count} active","live.weather_alert":"Weather warning","live.weather_alerts_count":"{count} warnings","live.weather_level_yellow":"Yellow","live.weather_level_orange":"Orange","live.weather_level_red":"Red","live.perimeter":"Doors & safety","live.perimeter_clear":"All closed","live.perimeter_open":"{count} open","live.presence":"Indoor activity","live.presence_quiet":"Quiet","live.presence_active":"{count} active","live.indoor_air":"Indoor air","live.high_humidity":"{value}% humidity","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Appliances","live.appliances_active_count":"{count} active","live.appliance_running":"Running","live.appliance_cleaning":"Cleaning","live.appliance_mowing":"Mowing","live.appliance_returning":"Returning","live.system":"System","live.low_battery":"Low battery","live.low_battery_single":"{level}% left","live.low_battery_multi":"{count} low \xB7 {level}%","live.updates":"Updates","live.updates_ready":"{count} ready","live.unavailable":"Unavailable","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Check backup","live.system_attention_count":"{count} need attention","toast.action_sent":"Sent: {name}","toast.preheat_sent":"Preheat sent to {name}","toast.turned_on":"Started: {name}","toast.turned_off":"Stopped: {name}"},da:{"card.name":"MJ Hurtigstarter","card.description":"Rammel\xF8se hurtigknapper og dynamisk live-statusgrid i native stil.","empty.no_items":"Ingen hurtighandlinger konfigureret","editor.title":"Titel (valgfrit)","editor.layout":"Layout","editor.card_surface":"Vis kortbaggrund omkring r\xE6kke","editor.wrap_on_desktop":"Ombryd knapper p\xE5 bredere sk\xE6rme","live.active_lights":"Lys","live.lights_on_count":"{count} t\xE6ndt","live.all_lights_off":"Alt slukket","live.playing_now":"Medier","live.media_active_count":"{count} aktive","live.media_playing":"Afspiller","live.media_paused":"Sat p\xE5 pause","live.media_on":"T\xE6ndt","live.energy_price":"Elpris","live.cheap_now":"Billig nu","live.cheapest_window_now":"Billigste vindue nu","live.lowest_at":"Billigst {time}","live.cheapest_window_at":"Bedst {time}","live.blinds":"Gardiner","live.blinds_count":"{count} gardiner","live.blinds_open_count":"{count} \xE5bne","live.blinds_all_closed":"Alle lukket","live.heating":"Varme","live.heating_rooms_count":"{count} aktive","live.cameras":"Kameraer","live.cameras_count":"{count} live","live.camera_activity":"Aktivitet registreret","live.vehicle_charging":"Lader","live.vehicle_climate_on":"Klima t\xE6ndt","live.vehicle_unlocked":"Ul\xE5st","live.vehicle_open":"\xC5ben","live.vehicle_eta":"Ankomst {time}","live.vehicle_eta_distance":"Ankomst {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Tilslut oplader","live.vehicle_plug_in_cheap":"{level}% \xB7 Billig str\xF8m","live.vehicles_attention_count":"{count} biler","live.preheat_vehicle":"Forvarm bil","live.preheat_outside":"{temp} ude","live.preheat_before_event":"{temp} \xB7 F\xF8r {time}","live.calendar":"Kalender","live.calendar_now":"Nu","live.calendar_all_day":"Hele dagen","live.calendar_tomorrow":"I morgen {time}","live.calendar_tomorrow_all_day":"I morgen \xB7 Hele dagen","live.calendar_more_today":"+{count} i dag","live.alert":"Advarsel","live.alerts_count":"{count} aktive","live.weather_alert":"Vejrvarsel","live.weather_alerts_count":"{count} varsler","live.weather_level_yellow":"Gul","live.weather_level_orange":"Orange","live.weather_level_red":"R\xF8d","live.perimeter":"D\xF8re & sikkerhed","live.perimeter_clear":"Alt lukket","live.perimeter_open":"{count} \xE5bne","live.presence":"Indend\xF8rs aktivitet","live.presence_quiet":"Stille","live.presence_active":"{count} aktive","live.indoor_air":"Indeklima","live.high_humidity":"{value}% fugt","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Apparater","live.appliances_active_count":"{count} aktive","live.appliance_running":"Aktiv","live.appliance_cleaning":"Reng\xF8r","live.appliance_mowing":"Klipper","live.appliance_returning":"K\xF8rer hjem","live.system":"System","live.low_battery":"Lavt batteri","live.low_battery_single":"{level}% tilbage","live.low_battery_multi":"{count} lave \xB7 {level}%","live.updates":"Opdateringer","live.updates_ready":"{count} klar","live.unavailable":"Utilg\xE6ngelige","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Tjek backup","live.system_attention_count":"{count} kr\xE6ver fokus","toast.action_sent":"Sendt: {name}","toast.preheat_sent":"Forvarmning sendt til {name}","toast.turned_on":"Startet: {name}","toast.turned_off":"Stoppet: {name}"}},Ya={neutral:{iconBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",activeBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14)",activeBorder:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.3)",fg:"var(--secondary-text-color)"},primary:{iconBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",activeBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)",fg:"var(--primary-color, #03a9f4)"},amber:{iconBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",activeBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",activeBorder:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.42)",fg:"var(--state-light-active-color, #ffc107)"},green:{iconBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBorder:"rgba(var(--rgb-success-color, 76, 175, 80), 0.42)",fg:"var(--success-color, #4caf50)"},red:{iconBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBorder:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",fg:"var(--error-color, #f44336)"},orange:{iconBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBorder:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",fg:"var(--warning-color, #ff9800)"},blue:{iconBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-info-color, 3, 169, 244), 0.42)",fg:"var(--info-color, #03a9f4)"},purple:{iconBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBorder:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.42)",fg:"var(--purple-color, #ab47bc)"},indigo:{iconBg:"rgba(63, 81, 181, 0.18)",activeBg:"rgba(63, 81, 181, 0.16)",activeBorder:"rgba(92, 107, 192, 0.42)",fg:"#7986cb"},teal:{iconBg:"rgba(38, 166, 154, 0.18)",activeBg:"rgba(38, 166, 154, 0.16)",activeBorder:"rgba(38, 166, 154, 0.45)",fg:"#26a69a"}};function fr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function V(i,e="en",t={}){let r=(gr[e]||gr.en)[i]??gr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function hi(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function cc(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function dc(i){return{scene:"mdi:palette-outline",script:"mdi:play-circle-outline",light:"mdi:lightbulb-outline",switch:"mdi:toggle-switch-outline",input_boolean:"mdi:toggle-switch-outline",input_select:"mdi:form-select",button:"mdi:gesture-tap-button",climate:"mdi:thermostat",cover:"mdi:blinds",media_player:"mdi:speaker",vacuum:"mdi:robot-vacuum",camera:"mdi:cctv",calendar:"mdi:calendar"}[i]||"mdi:lightning-bolt-outline"}function an(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function nn(i,e){return e?.area_id?e.area_id:an(i,e?.device_id).find(n=>n.area_id)?.area_id||null}function Ae(i,e,t){if(!e||t.has(e)||!i?.states?.[e])return!1;let n=i?.entities?.[e];return!(n&&(n.hidden===!0||n.hidden_by!=null||n.disabled_by!=null||n.device_id&&an(i,n.device_id).some(a=>a.disabled_by!=null)))}function Xa(i){if(!i)return;if(typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){window.location.hash!==i&&(window.location.hash=i),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:i},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function rn(i,e,t=3500){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function uc(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function hc(i,e){e&&i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}function pc(i,e){let t=Number(i);if(Number.isNaN(t))return String(i??"");let n=t.toFixed(2);return e?`${n} ${e}`:n}function Ei(i){if(!i)return"";let e=new Date(i);if(Number.isNaN(e.getTime()))return"";let t=String(e.getHours()).padStart(2,"0"),n=String(e.getMinutes()).padStart(2,"0");return`${t}:${n}`}var yr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._heightAnimTimerId=null,this._prevItemKeys=new Set,this._connectedAtMs=0,this._calendarEventsCache=null,this._calendarFetchInFlight=!1,this._calendarRefreshTimerId=null,this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,this._onAppForeground=()=>{if(!document.hidden&&this.isConnected&&this._hass){let e=this._computeSignature();e!==this._lastRenderSignature&&(this._lastRenderSignature=e,this._render())}}}connectedCallback(){this._connectedAtMs=Date.now(),this._prevItemKeys=new Set,window.addEventListener("focus",this._onAppForeground),document.addEventListener("visibilitychange",this._onAppForeground)}disconnectedCallback(){this._prevItemKeys=new Set,this._connectedAtMs=0,window.removeEventListener("focus",this._onAppForeground),document.removeEventListener("visibilitychange",this._onAppForeground),this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this._calendarRefreshTimerId!==null&&(window.clearInterval(this._calendarRefreshTimerId),this._calendarRefreshTimerId=null),this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0,this.style.height="",this.style.transition="",this.style.overflow=""}_syncMediaPausedExpiryTimer(e){if(!e||e<=0){this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0;return}if(this._mediaPausedExpiryTimerId!==null&&this._mediaPausedExpiryTargetAt===e)return;this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this._mediaPausedExpiryTimerId=window.setTimeout(()=>{if(this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,!this.isConnected||!this._hass)return;let n=this._computeSignature();n!==this._lastRenderSignature&&(this._lastRenderSignature=n,this._render())},t)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"pills",label:"Pills"},{value:"grid",label:"Launcher grid"}]}}},{name:"card_surface",selector:{boolean:{}}},{name:"wrap_on_desktop",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return V(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){let n=t.find(r=>r.startsWith("scene.")||r.startsWith("script."))||t[0]||"";return{title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,items:n?[{entity:n,color:"primary"}]:[]}}setConfig(e){this._config={title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,excluded_entities:[],items:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return this._config.layout==="grid"?2:1}getGridOptions(){return this._config.layout==="grid"?{columns:"full",min_columns:6}:{columns:12,min_columns:6}}_parseCalendarBoundary(e){if(!e)return{timestampMs:Number.NaN,isAllDay:!1};let t=String(e).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t)){let[r,a,o]=t.split("-").map(Number);return{timestampMs:new Date(r,a-1,o,0,0,0,0).getTime(),isAllDay:!0}}return{timestampMs:new Date(t.includes("T")?t:t.replace(" ","T")).getTime(),isAllDay:!1}}_ensureCalendarEventsFresh(e){let t=this._hass;if(!t||typeof t.callWS!="function"||!Array.isArray(e)||e.length===0)return;let n=e.map(h=>{let u=t.states?.[h];return`${h}:${u?.state||""}:${u?.attributes?.message||""}:${u?.attributes?.start_time||""}`}).join("|"),r=Date.now();if(this._calendarEventsCache&&this._calendarEventsCache.stateDigest===n&&r-this._calendarEventsCache.fetchedAtMs<3e5||this._calendarFetchInFlight)return;this._calendarFetchInFlight=!0;let o=new Date(r),s=new Date(o.getFullYear(),o.getMonth(),o.getDate(),0,0,0,0),l=new Date(s.getTime()+48*60*60*1e3),d=h=>String(h).padStart(2,"0"),c=h=>`${h.getFullYear()}-${d(h.getMonth()+1)}-${d(h.getDate())}T${d(h.getHours())}:${d(h.getMinutes())}:${d(h.getSeconds())}`;t.callWS({type:"call_service",domain:"calendar",service:"get_events",service_data:{start_date_time:c(s),end_date_time:c(l)},target:{entity_id:e},return_response:!0}).then(h=>{let u=h?.response||h||{},p=[];for(let m of e){let g=u?.[m],f=Array.isArray(g?.events)?g.events:[];for(let b of f){let y=String(b?.summary||b?.message||"").trim();if(!y)continue;let _=this._parseCalendarBoundary(b?.start),w=this._parseCalendarBoundary(b?.end);if(Number.isNaN(_.timestampMs))continue;let v=_.isAllDay||w.isAllDay,S=v?_.timestampMs+864e5:_.timestampMs+36e5;p.push({calendarId:m,summary:y,startRaw:b?.start,startMs:_.timestampMs,endMs:Number.isNaN(w.timestampMs)?S:w.timestampMs,isAllDay:v})}}this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:p},this.isConnected&&(this._lastRenderSignature="",this._render())}).catch(()=>{this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:null}}).finally(()=>{this._calendarFetchInFlight=!1}),this._calendarRefreshTimerId===null&&(this._calendarRefreshTimerId=window.setInterval(()=>{this.isConnected&&this._hass&&(this._lastRenderSignature="",this._render())},6e4))}_resolveDynamicItem(e,t,n){let r=this._hass;if(!r?.states)return null;let a=e.kind;if(a==="active_lights"){let s=(e.entities||[]).filter(d=>Ae(r,d,n)).filter(d=>r.states[d]?.state==="on");if(s.length===0)return e.always_show?{name:e.name||V("live.active_lights",t),subtitle:V("live.all_lights_off",t),icon:"mdi:lightbulb-outline",color:"neutral",isActive:!1,tapAction:{type:"navigate",navigationPath:e.inactive_navigation_path||"lights"},holdAction:null}:null;let l=e.master_entity&&r.states[e.master_entity]?e.master_entity:s;return{name:e.name||V("live.active_lights",t),subtitle:V("live.lights_on_count",t,{count:s.length}),icon:e.icon||"mdi:lightbulb-on",color:"amber",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-lights"},holdAction:{type:"service",performAction:"light.turn_off",target:{entity_id:l}}}}if(a==="active_media"){let o=(e.entities||[]).filter(y=>Ae(r,y,n)),s=Date.now(),l=new Map,d=y=>nn(r,r.entities?.[y])||"",c=[];for(let y of o){let _=r.states?.[y];if(!_)continue;let w=_.attributes||{},v=d(y),S=_.state,x=w.device_class==="tv";x&&v&&(l.has(v)||l.set(v,[]),l.get(v).push(String(S||"")));let L=S==="playing",T=S==="buffering",k=S==="paused",M=S==="idle",P=x&&S==="on";if(!L&&!T&&!k&&!M&&!P){Ct(y);continue}let E=Si(y),I=w.media_title||w.app_name||x&&w.source||""||((k||M)&&E?E.mediaTitle:""),R=(x?At(r,y,I):null)?.name||I,q=w.app_name||"",H=w.media_artist||w.media_series_title||"",J=Number(w.media_duration||0),Q=!x&&Yi({isTv:x,source:w.source||"",mediaTitle:R,appName:q,mediaArtist:H,mediaDuration:J});Q&&(Ct(y),Xi(y,s));let U=k,K=0;if(k||M){let B=Qi({entityId:y,stateObject:_,isTv:x,isIdleState:M,isTvPassthrough:Q,mediaTitle:R,mediaArtist:H,mediaDuration:J,nowMs:s});if(!B.isActive)continue;U=!0,K=B.pausedExpiresAt}let ue=Array.isArray(w.group_members)?w.group_members.filter(B=>typeof B=="string"):[];c.push({entityId:y,areaId:v,isTv:x,isTvOn:P,isPlaying:L,isBuffering:T,isPaused:U,pausedExpiresAt:K,isTvPassthrough:Q,groupMembers:ue,friendlyName:w.friendly_name||y,mediaTitle:R,mediaArtist:H||(U&&E?E.mediaArtist:""),pictureUrl:w.entity_picture_local||w.entity_picture||(U&&E?E.pictureUrl:"")||"",source:w.source||""})}let h=new Map(c.map(y=>[y.entityId,y])),u=new Set;for(let y of c)if(y.groupMembers.length>1){let _=y.groupMembers[0];if(_&&h.has(_))for(let w of y.groupMembers)w!==_&&u.add(w)}for(let y of c){if(u.has(y.entityId)||y.isTv||!y.areaId||!y.isTvPassthrough)continue;let _=l.get(y.areaId);Array.isArray(_)&&_.length>0&&u.add(y.entityId)}let p=[];for(let y of c)u.has(y.entityId)||(Ji(y,s),p.push(y));if(p.length===0)return null;let m=p.map(y=>y.entityId),g=Zi(p),f=e.name||V("live.playing_now",t),b=V("live.media_active_count",t,{count:p.length});if(p.length===1){let y=p[0];f=y.friendlyName||f,y.mediaTitle?b=y.isPaused?`${V("live.media_paused",t)} \xB7 ${y.mediaTitle}`:String(y.mediaTitle):y.isPaused?b=V("live.media_paused",t):y.isTvOn?b=V("live.media_on",t):b=V("live.media_playing",t)}return{name:f,subtitle:b,icon:e.icon||"mdi:speaker-play",color:"green",isActive:!0,pausedExpiresAt:g,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-media"},holdAction:{type:"pause_all_media",entityIds:m}}}if(a==="energy_price"){let o=e.entity;if(!o||!r.states[o])return null;let s=r.states[o],l=s.attributes?.unit_of_measurement||"",d=pc(s.state,l),c=e.price_level_entity,h=c?String(r.states[c]?.state||"").toLowerCase():"",u=e.in_cheapest_window_entity,p=e.cheapest_window_entity,m=!!(u&&r.states[u]?.state==="on")||!!(p&&r.states[p]?.attributes?.is_active_now===!0),f=m?{color:"green",icon:"mdi:leaf",isActive:!0}:{low:{color:"green",icon:"mdi:leaf",isActive:!0},medium:{color:"amber",icon:"mdi:flash",isActive:!1},high:{color:"red",icon:"mdi:flash-alert",isActive:!0},extreme:{color:"purple",icon:"mdi:alert-octagon",isActive:!0}}[h]||{color:"primary",icon:"mdi:flash",isActive:!1},b=V("live.energy_price",t);if(m)b=V("live.cheapest_window_now",t);else if(h==="low")b=V("live.cheap_now",t);else{let _=(p&&r.states[p]?String(r.states[p]?.attributes?.time_window||"").trim():"").match(/(\d{1,2}:\d{2})/);if(_)b=V("live.cheapest_window_at",t,{time:_[1]});else if(e.remaining_lowest_entity&&r.states[e.remaining_lowest_entity]){let v=String(r.states[e.remaining_lowest_entity]?.attributes?.time_window||"").trim().match(/(\d{1,2}:\d{2})/);v&&(b=V("live.lowest_at",t,{time:v[1]}))}}return{name:e.name||d,subtitle:b,icon:f.icon,color:f.color,isActive:f.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#energy"},holdAction:{type:"navigate",navigationPath:e.hold_navigation_path||"energy"}}}if(a==="covers"){let o=(e.entities||[]).filter(c=>Ae(r,c,n));if(o.length===0)return null;if(o.every(c=>r.states[c]?.attributes?.assumed_state===!0))return{name:e.name||V("live.blinds",t),subtitle:V("live.blinds_count",t,{count:o.length}),icon:"mdi:blinds",color:"blue",isActive:!1,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:"cover.close_cover",target:{entity_id:o}}};let l=o.filter(c=>{let h=r.states[c]?.state;return h==="open"||h==="opening"}),d=l.length>0;return{name:e.name||V("live.blinds",t),subtitle:d?V("live.blinds_open_count",t,{count:l.length}):V("live.blinds_all_closed",t),icon:d?"mdi:blinds-open":"mdi:blinds",color:d?"blue":"neutral",isActive:d,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:d?"cover.close_cover":"cover.open_cover",target:{entity_id:d?l:o}}}}if(a==="heating"){let s=(e.entities||[]).filter(l=>Ae(r,l,n)).filter(l=>r.states[l]?.attributes?.hvac_action==="heating");return s.length===0?null:{name:e.name||V("live.heating",t),subtitle:V("live.heating_rooms_count",t,{count:s.length}),icon:"mdi:fire",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"climate"}}}if(a==="cameras"){let o=(e.entities||[]).filter(h=>Ae(r,h,n));if(o.length===0)return null;let l=(e.detection_entities||[]).filter(h=>Ae(r,h,n)).some(h=>r.states[h]?.state==="on"),d=e.navigation_path!==void 0?e.navigation_path:"#cameras",c=e.hold_navigation_path!==void 0?e.hold_navigation_path:"security";return{name:e.name||V("live.cameras",t),subtitle:l?V("live.camera_activity",t):V("live.cameras_count",t,{count:o.length}),icon:"mdi:cctv",color:l?"red":"indigo",isActive:l,tapAction:d?{type:"navigate",navigationPath:d}:void 0,holdAction:c?{type:"navigate",navigationPath:c}:void 0}}if(a==="vehicles_attention"){let o=Array.isArray(e.vehicles)?e.vehicles:[],s=Number(e.low_battery_threshold??35),l=e.price_level_entity?String(r.states[e.price_level_entity]?.state||"").toLowerCase():"",d=!!(e.in_cheapest_window_entity&&r.states[e.in_cheapest_window_entity]?.state==="on"),c=l==="low"||d,h=Date.now(),u=6*60*60*1e3,p=[];for(let f of o){let b=f.charging,y=f.climate,_=f.lock,w=f.doors_windows||[],v=f.location,S=f.plug,x=f.battery,L=f.charge_limit_min,T=f.time_to_arrival,k=f.distance_to_arrival,M=b&&Ae(r,b,n)&&(r.states[b]?.state==="on"||String(r.states[b]?.state||"").toLowerCase()==="charging"),P=M||S&&Ae(r,S,n)&&r.states[S]?.state==="on",E=y&&Ae(r,y,n)&&!["off","unavailable","unknown"].includes(r.states[y]?.state),I=_&&Ae(r,_,n)&&r.states[_]?.state==="unlocked",O=w.some(Q=>Ae(r,Q,n)&&r.states[Q]?.state==="on"),R=v&&r.states[v]?String(r.states[v].state):null,q=R===null||R==="home",H=null;if(!q&&T&&Ae(r,T,n)){let Q=r.states[T]?.state;if(Q&&!["unknown","unavailable","none",""].includes(String(Q).toLowerCase())){let U=new Date(Q).getTime();if(!Number.isNaN(U)&&U>h&&U-h<=u){let K=Ei(Q),ue="";if(k&&Ae(r,k,n)){let B=Number(r.states[k]?.state),C=r.states[k]?.attributes?.unit_of_measurement||"km";!Number.isNaN(B)&&B>0&&(ue=`${Math.round(B)} ${C}`)}H=ue?V("live.vehicle_eta_distance",t,{time:K,distance:ue}):V("live.vehicle_eta",t,{time:K})}}}let J=null;if(q&&!P&&x&&Ae(r,x,n)){let Q=Number(r.states[x]?.state),U=L&&r.states[L]?Number(r.states[L].state):NaN,K=Number.isNaN(U)?s:Math.max(s,U);!Number.isNaN(Q)&&Q>0&&Q<K&&(J=Math.round(Q))}O?p.push({vehicleSpec:f,reason:V("live.vehicle_open",t),color:"red",lockId:null}):I?p.push({vehicleSpec:f,reason:V("live.vehicle_unlocked",t),color:"orange",lockId:_}):M?p.push({vehicleSpec:f,reason:V("live.vehicle_charging",t),color:"green",lockId:null}):E?p.push({vehicleSpec:f,reason:V("live.vehicle_climate_on",t),color:"blue",lockId:null}):H?p.push({vehicleSpec:f,reason:H,color:"indigo",lockId:null}):J!==null&&p.push({vehicleSpec:f,reason:V(c?"live.vehicle_plug_in_cheap":"live.vehicle_plug_in",t,{level:J}),color:c?"green":"amber",lockId:null})}if(p.length===0)return null;let m=p[0],g=p.length===1;return{name:g?m.vehicleSpec.name:V("live.vehicles_attention_count",t,{count:p.length}),subtitle:g?m.reason:p.map(f=>f.reason).join(" \xB7 "),icon:m.vehicleSpec.icon||"mdi:car-electric",color:m.color,isActive:!0,tapAction:{type:"navigate",navigationPath:g?`vehicle_${m.vehicleSpec.slug}`:"vehicles"},holdAction:g&&m.lockId?{type:"service",performAction:"lock.lock",target:{entity_id:m.lockId}}:void 0}}if(a==="vehicle_preheat"){let o=e.weather_entity,s=Number(e.temp_threshold??5),l=o?r.states[o]:null,d=Number(l?.attributes?.temperature);if(!l||Number.isNaN(d)||d>=s)return null;let c=(M,P)=>{let E=String(M||"").match(/^(\d{1,2}):(\d{2})$/);return E?Number(E[1])*60+Number(E[2]):P},h=new Date,u=h.getHours()*60+h.getMinutes(),p=c(e.morning_start,5*60+30),m=c(e.morning_end,9*60+30),g=u>=p&&u<=m,f=Number(e.calendar_window_minutes??90)*60*1e3,b=(e.calendar_entities||[]).filter(M=>Ae(r,M,n)),y=h.getTime(),_=null,w=1/0;for(let M of b){let P=r.states[M];if(!P||P.attributes?.all_day===!0)continue;let E=String(P.attributes?.start_time||"");if(!E||E.length<=10)continue;let I=new Date(E).getTime();if(!Number.isNaN(I)&&I>=y&&I-y<=f&&I<w){w=I;let O=new Date(I);_=`${String(O.getHours()).padStart(2,"0")}:${String(O.getMinutes()).padStart(2,"0")}`}}if(!g&&!_)return null;let v=Number(e.preheat_cooldown_minutes??15),x=(Array.isArray(e.vehicles)?e.vehicles:[]).filter(M=>{if(!!!(M.climate&&Ae(r,M.climate,n)||M.preheat_button&&Ae(r,M.preheat_button,n)))return!1;let E=M.climate?r.states[M.climate]?.state:null;return E&&!["off","unavailable","unknown"].includes(E)||M.hvac_binary&&r.states[M.hvac_binary]?.state==="on"||M.preheat_button&&uc(r.states[M.preheat_button]?.state,v)?!1:M.location&&r.states[M.location]?r.states[M.location].state==="home":!0});if(x.length===0)return null;let L=l.attributes?.temperature_unit||"\xB0C",T=`${Number(d.toFixed(1))} ${L}`,k;if(x.length===1){let M=x[0];M.preheat_button&&r.states[M.preheat_button]?k={type:"service",performAction:"button.press",target:{entity_id:M.preheat_button},toastMessage:V("toast.preheat_sent",t,{name:M.name})}:k={type:"service",performAction:"climate.turn_on",target:{entity_id:M.climate},toastMessage:V("toast.preheat_sent",t,{name:M.name})}}else k={type:"navigate",navigationPath:e.navigation_path||"#vehicle-preheat"};return{name:x.length===1?`${V("live.preheat_vehicle",t)} \xB7 ${x[0].name}`:V("live.preheat_vehicle",t),subtitle:_?V("live.preheat_before_event",t,{temp:T,time:_}):V("live.preheat_outside",t,{temp:T}),icon:"mdi:car-defrost-front",color:"blue",isActive:!0,tapAction:k,holdAction:{type:"navigate",navigationPath:"vehicles"}}}if(a==="calendar"){let o=(e.entities||[]).filter(m=>Ae(r,m,n));if(o.length===0)return null;this._ensureCalendarEventsFresh(o);let s=Date.now(),l=new Date(s),d=new Date(l.getFullYear(),l.getMonth(),l.getDate(),0,0,0,0).getTime(),c=d+864e5,h=18*60*60*1e3,u=Array.isArray(this._calendarEventsCache?.events)?this._calendarEventsCache.events:null,p=null;if(u!==null){let m=[],g=[],f=[],b=[];for(let w of u)if(w.isAllDay)w.startMs<=d&&w.endMs>d?f.push(w):w.startMs>=c&&w.startMs-s<=h&&b.push(w);else{if(w.endMs<=s)continue;w.startMs<=s&&w.endMs>s?m.push(w):w.startMs>s&&w.startMs<c?g.push(w):w.startMs>=c&&w.startMs-s<=h&&b.push(w)}m.sort((w,v)=>w.endMs-v.endMs||w.startMs-v.startMs),g.sort((w,v)=>w.startMs-v.startMs),b.sort((w,v)=>(w.isAllDay===v.isAllDay?0:w.isAllDay?1:-1)||w.startMs-v.startMs);let y=m.length+g.length+f.length,_=y>1?` \xB7 ${V("live.calendar_more_today",t,{count:y-1})}`:"";if(m.length>0)p={message:m[0].summary,subtitle:`${V("live.calendar_now",t)}${_}`,isActive:!0};else if(g.length>0){let w=g[0],v=Ei(w.startRaw);p={message:w.summary,subtitle:`${v}${_}`,isActive:!1}}else if(f.length>0)p={message:f[0].summary,subtitle:`${V("live.calendar_all_day",t)}${_}`,isActive:!0};else if(b.length>0){let w=b[0],v=w.isAllDay?V("live.calendar_tomorrow_all_day",t):V("live.calendar_tomorrow",t,{time:Ei(w.startRaw)});p={message:w.summary,subtitle:v,isActive:!1}}}else{let m=null,g=null,f=null;for(let b of o){let y=r.states[b];if(!y)continue;let _=y.attributes?.message,w=y.attributes?.start_time,v=y.attributes?.all_day===!0;if(y.state==="on"&&_){v?g||(g={message:_,subtitle:V("live.calendar_all_day",t),isActive:!0}):m||(m={message:_,subtitle:V("live.calendar_now",t),isActive:!0});continue}if(_&&w){let S=this._parseCalendarBoundary(w),x=S.timestampMs;if(!Number.isNaN(x)&&x>=s&&x-s<=h&&(!f||x<f.startMs)){let L=x>=c,T=v||S.isAllDay,k=L?T?V("live.calendar_tomorrow_all_day",t):V("live.calendar_tomorrow",t,{time:Ei(w)}):T?V("live.calendar_all_day",t):Ei(w);f={message:_,subtitle:k,startMs:x,isActive:!1}}}}p=m||(f&&f.startMs<c?f:null)||g||f}return p?{name:p.message,subtitle:p.subtitle||V("live.calendar",t),icon:"mdi:calendar-clock",color:"indigo",isActive:p.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"calendar"}}:null}if(a==="security_perimeter"){let o=(e.entities||[]).filter(d=>Ae(r,d,n));if(o.length===0)return null;let s=o.filter(d=>{let c=r.states[d]?.state;return c==="on"||c==="unlocked"||c==="open"}),l=s.length>0;return{name:e.name||V("live.perimeter",t),subtitle:l?V("live.perimeter_open",t,{count:s.length}):V("live.perimeter_clear",t),icon:l?"mdi:shield-alert":"mdi:shield-check",color:l?"red":"green",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="security_presence"){let o=(e.entities||[]).filter(d=>Ae(r,d,n));if(o.length===0)return null;let s=o.filter(d=>r.states[d]?.state==="on"),l=s.length>0;return{name:e.name||V("live.presence",t),subtitle:l?V("live.presence_active",t,{count:s.length}):V("live.presence_quiet",t),icon:l?"mdi:motion-sensor":"mdi:motion-sensor-off",color:l?"amber":"neutral",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="indoor_air"){let o=(e.entities||[]).filter(p=>Ae(r,p,n));if(o.length===0)return null;let s=Number(e.pm25_threshold??25),l=Number(e.co2_threshold??1e3),d=Number(e.humidity_threshold??72),c=(e.fan_entities||[]).filter(p=>Ae(r,p,n)),h=null;for(let p of o){let m=r.states[p],g=Number(m?.state);if(Number.isNaN(g))continue;let f=String(m.attributes?.device_class||"").toLowerCase(),b=0,y="",_="mdi:air-filter",w="orange";if(f==="pm25"&&g>=s?(b=3+g/s,y=V("live.high_pm25",t,{value:Math.round(g)}),_="mdi:air-filter",w=g>=s*2?"red":"orange"):f==="carbon_dioxide"&&g>=l?(b=3+g/l,y=V("live.high_co2",t,{value:Math.round(g)}),_="mdi:molecule-co2",w=g>=l*1.5?"red":"orange"):f==="aqi"&&g>=100?(b=3+g/100,y=V("live.high_aqi",t,{value:Math.round(g)}),_="mdi:air-filter",w=g>=150?"red":"orange"):f==="humidity"&&g>=d&&(b=1+g/d,y=V("live.high_humidity",t,{value:Math.round(g)}),_="mdi:water-percent-alert",w=g>=d+10?"orange":"blue"),b>0&&(!h||b>h.severity)){let v=r.entities?.[p],S=nn(r,v),x=S&&r.areas?.[S]?.name||"";h={sensorId:p,areaId:S,name:x||m.attributes?.friendly_name||V("live.indoor_air",t),subtitle:y,icon:_,color:w,severity:b}}}if(!h)return null;let u=null;return h.areaId&&(u=c.find(p=>nn(r,r.entities?.[p])===h.areaId&&r.states[p]?.state==="off")||null),{name:h.name,subtitle:h.subtitle,icon:h.icon,color:h.color,isActive:!0,tapAction:h.areaId?{type:"navigate",navigationPath:`room_${h.areaId}`}:{type:"more-info",entityId:h.sensorId},holdAction:u?{type:"service",performAction:"fan.turn_on",target:{entity_id:u},toastMessage:V("toast.turned_on",t,{name:r.states[u]?.attributes?.friendly_name||u})}:{type:"more-info",entityId:h.sensorId}}}if(a==="active_appliances"){let o=(e.entities||[]).filter(h=>Ae(r,h,n));if(o.length===0)return null;let s=[];for(let h of o){let u=h.split(".")[0],p=r.states[h],m=String(p?.state||"").toLowerCase();if(!(u==="fan"&&m==="on"||u==="vacuum"&&["cleaning","returning"].includes(m)||u==="lawn_mower"&&["mowing","returning"].includes(m)))continue;let f=r.entities?.[h],b=nn(r,f),y="live.appliance_running";m==="cleaning"?y="live.appliance_cleaning":m==="mowing"?y="live.appliance_mowing":m==="returning"&&(y="live.appliance_returning");let _="mdi:air-purifier";u==="vacuum"?_="mdi:robot-vacuum":u==="lawn_mower"&&(_="mdi:robot-mower"),s.push({entityId:h,domain:u,areaId:b,name:p.attributes?.friendly_name||h,icon:p.attributes?.icon||_,subtitle:V(y,t)})}if(s.length===0)return null;let l=s[0],d=s.length===1,c;return d&&(c={type:"service",performAction:l.domain==="fan"?"fan.turn_off":l.domain==="vacuum"?"vacuum.return_to_base":"lawn_mower.dock",target:{entity_id:l.entityId},toastMessage:V("toast.turned_off",t,{name:l.name})}),{name:d?l.name:V("live.appliances",t),subtitle:d?l.subtitle:V("live.appliances_active_count",t,{count:s.length}),icon:l.icon,color:"teal",isActive:!0,tapAction:d&&l.areaId?{type:"navigate",navigationPath:`room_${l.areaId}`}:d?{type:"more-info",entityId:l.entityId}:{type:"navigate",navigationPath:"climate"},holdAction:c}}if(a==="system_attention"){let o=Number(e.low_battery_threshold??20),s=e.show_updates!==!1,l=e.show_unavailable!==!1,d=new Set(e.excluded_devices||[]),c=new Set(e.excluded_areas||[]),h=new Set(e.excluded_labels||[]),u=0,p=100,m=0,g=0,f=!1;for(let[_,w]of Object.entries(r.states||{})){if(n.has(_))continue;let v=r.entities?.[_];if(v&&(v.hidden===!0||v.hidden_by!=null||v.disabled_by!=null))continue;let S=an(r,v?.device_id);if(S.some(k=>k.disabled_by!=null||d.has(k.id)))continue;let x=v?.area_id||S.find(k=>k.area_id)?.area_id||null;if(x&&c.has(x)||h.size>0&&[...Array.isArray(v?.labels)?v.labels:[],...S.flatMap(M=>Array.isArray(M.labels)?M.labels:[])].some(M=>h.has(M)))continue;let L=w?.state,T=w?.attributes?.device_class;if(l&&L==="unavailable"&&(g+=1),s&&_.startsWith("update.")&&L==="on"&&(m+=1),_.startsWith("sensor.")&&T==="battery"){let k=Number(L);!Number.isNaN(k)&&k<=o&&(u+=1,k<p&&(p=Math.round(k)))}else _.startsWith("binary_sensor.")&&T==="battery"&&L==="on"&&(u+=1,p=Math.min(p,o));_.startsWith("sensor.")&&_.includes("backup")&&_.includes("manager_state")&&L==="error"&&(f=!0)}let b=(u>0?1:0)+(m>0?1:0)+(g>0?1:0)+(f?1:0);if(b===0)return null;if(b===1)return u>0?{name:V("live.low_battery",t),subtitle:u===1?V("live.low_battery_single",t,{level:p}):V("live.low_battery_multi",t,{count:u,level:p}),icon:"mdi:battery-alert",color:"red",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_batteries"},holdAction:{type:"navigate",navigationPath:"system"}}:m>0?{name:V("live.updates",t),subtitle:V("live.updates_ready",t,{count:m}),icon:"mdi:update",color:"blue",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_updates"},holdAction:{type:"navigate",navigationPath:"system"}}:g>0?{name:V("live.unavailable",t),subtitle:V("live.unavailable_count",t,{count:g}),icon:"mdi:cloud-off-outline",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_unavailable"},holdAction:{type:"navigate",navigationPath:"system"}}:{name:V("live.backup_issue",t),subtitle:V("live.backup_error",t),icon:"mdi:cloud-alert-outline",color:"red",isActive:!0,tapAction:{type:"navigate",navigationPath:"/config/backup"}};let y=u+m+g+(f?1:0);return{name:V("live.system",t),subtitle:V("live.system_attention_count",t,{count:y}),icon:"mdi:alert-circle-outline",color:u>0||f?"red":"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:"system"}}}if(a==="alerts"){let s=(e.entities||[]).filter(h=>Ae(r,h,n)).filter(h=>r.states[h]?.state==="on");if(s.length===0)return null;let l=s.length===1?s[0]:null,d=V("live.alert",t),c=V("live.alerts_count",t,{count:s.length});if(l){let h=r.entities?.[l],u=an(r,h?.device_id),p=h?.area_id||u.find(f=>f.area_id)?.area_id||null,m=p&&r.areas?.[p]?.name?r.areas[p].name:"",g=r.states[l]?.attributes?.friendly_name||V("live.alert",t);d=g,m&&!g.toLowerCase().includes(m.toLowerCase())&&(c=m)}return{name:d,subtitle:c,icon:"mdi:alert-circle",color:"red",isActive:!0,tapAction:l?{type:"more-info",entityId:l}:{type:"navigate",navigationPath:e.navigation_path||"security"}}}if(a==="weather_alerts"){let o=Ui(r,{home_weather_entity:e.home_weather_entity||null,locations:e.locations||[],home_alert_min_level:e.min_level||"yellow",excluded_entities:e.excluded_entities||this._config.excluded_entities||[],excluded_labels:e.excluded_labels||[],vehicle_label:e.vehicle_label||"vehicle"});if(o.warnings.length===0)return null;let s=o.warnings[0],l=Kt(o.highestLevel),d=V(`live.weather_level_${o.highestLevel}`,t),c=s.regionName||s.locationName||"",h=V("live.weather_alert",t),u="";if(o.warnings.length===1)h=s.event||s.headline||h,u=[c,d].filter(Boolean).join(" \xB7 ");else{let p=V("live.weather_alerts_count",t,{count:o.warnings.length});u=[c,p].filter(Boolean).join(" \xB7 ")}return{name:h,subtitle:u,icon:Wi(s.type,o.highestLevel),color:l.launcherColor,isActive:!0,tapAction:{type:"navigate_weather",navigationPath:e.navigation_path||"#weather",weatherEntityId:o.targetLocationEntityId},holdAction:{type:"navigate_weather",navigationPath:e.hold_navigation_path||"weather",weatherEntityId:o.targetLocationEntityId}}}return null}_resolveItems(){let e=Array.isArray(this._config.items)?this._config.items:[],t=this._hass,n=fr(this._config,t),r=new Set(this._config.excluded_entities||[]),a=[];for(let s=0;s<e.length;s+=1){let l=e[s];if(!l)continue;if(typeof l=="object"&&l.kind){let w=this._resolveDynamicItem(l,n,r);w&&a.push({index:a.length,itemKey:`${l.kind}:${l.entity||s}`,...w});continue}let d=typeof l=="string"?{entity:l}:{...l||{}},c=d.entity||null;if(c&&t?.states&&!Ae(t,c,r))continue;let h=c?t?.states?.[c]:null,u=c?c.split(".")[0]:"",p=d.name||h?.attributes?.friendly_name||c||`Action ${s+1}`,m=d.icon||h?.attributes?.icon||dc(u),g=!!(h&&(h.state==="on"||h.state==="playing"||h.state==="open"||d.active_state&&h.state===d.active_state)),f=u==="scene"?"purple":u==="light"?"amber":"primary",b=d.color||f,y;d.navigation_path?y={type:"navigate",navigationPath:d.navigation_path}:d.perform_action?y={type:"service",performAction:d.perform_action,target:d.target||null,data:d.data||null}:d.select_option&&c?y={type:"service",performAction:`${u}.select_option`,target:{entity_id:c},data:{option:d.select_option}}:c&&(y={type:"entity_default",entityId:c,domain:u,label:p});let _;d.hold_navigation_path?_={type:"navigate",navigationPath:d.hold_navigation_path}:d.hold_perform_action?_={type:"service",performAction:d.hold_perform_action,target:d.hold_target||null,data:d.hold_data||null}:c&&(_={type:"more-info",entityId:c}),a.push({index:a.length,itemKey:c||d.navigation_path||`static:${s}`,entityId:c,domain:u,name:p,subtitle:d.subtitle||"",icon:m,color:b,isActive:g,tapAction:y,holdAction:_})}let o=a.reduce((s,l)=>l.pausedExpiresAt>0&&(s===0||l.pausedExpiresAt<s)?l.pausedExpiresAt:s,0);return this._syncMediaPausedExpiryTimer(o),a}_computeSignature(){let e=fr(this._config,this._hass),n=this._resolveItems().map(r=>`${r.index}:${r.name}:${r.subtitle||""}:${r.color}:${r.icon}:${r.isActive?1:0}`).join("|");return`${e}#${this._config.layout}#${this._config.card_surface?1:0}#${n}`}_runAction(e,t="light"){if(e){if(cc(t),e.type==="navigate"){Xa(e.navigationPath);return}if(e.type==="navigate_weather"){e.weatherEntityId&&qi(e.weatherEntityId,{targetMode:"any",ttlMs:5e3}),Xa(e.navigationPath);return}if(e.type==="more-info"){hc(this,e.entityId);return}if(this._hass){if(e.type==="pause_all_media"){let n=e.entityIds||[],r=[],a=[];for(let o of n){let s=this._hass.states?.[o];s?.attributes?.device_class==="tv"&&s.state==="on"?r.push(o):a.push(o)}if(a.length>0){let o=Date.now();for(let s of a)Ft(s,o,"");this._hass.callService("media_player","media_pause",{entity_id:a})}r.length>0&&this._hass.callService("media_player","turn_off",{entity_id:r});return}if(e.type==="service"&&e.performAction){let[n,r]=String(e.performAction).split(".");n&&r&&(this._hass.callService(n,r,{...e.target?e.target:{},...e.data?e.data:{}}),e.toastMessage&&rn(this,e.toastMessage,4e3));return}if(e.type==="entity_default"&&e.entityId){let n=e.domain,r=fr(this._config,this._hass),a=e.label||this._hass.states?.[e.entityId]?.attributes?.friendly_name||e.entityId;n==="scene"?(this._hass.callService("scene","turn_on",{entity_id:e.entityId}),rn(this,V("toast.action_sent",r,{name:a}),3e3)):n==="script"?(this._hass.callService("script","turn_on",{entity_id:e.entityId}),rn(this,V("toast.action_sent",r,{name:a}),3e3)):n==="button"?(this._hass.callService("button","press",{entity_id:e.entityId}),rn(this,V("toast.action_sent",r,{name:a}),3e3)):this._hass.callService("homeassistant","toggle",{entity_id:e.entityId})}}}}_bindInteractionHandlers(e){this.shadowRoot.querySelectorAll("[data-item-index]").forEach(t=>{let n=Number(t.getAttribute("data-item-index")),r=e[n];if(!r)return;let a=null,o=!1,s=0,l=0,d=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};t.addEventListener("pointerdown",c=>{c.button!==0||!r.holdAction||(o=!1,s=c.clientX,l=c.clientY,d(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,o=!0,this._runAction(r.holdAction,"medium")},520))}),t.addEventListener("pointermove",c=>{this._holdTimerId!==null&&(Math.abs(c.clientX-s)>10||Math.abs(c.clientY-l)>10)&&d()}),t.addEventListener("pointerup",d),t.addEventListener("pointercancel",d),t.addEventListener("pointerleave",d),t.addEventListener("contextmenu",c=>{r.holdAction&&c.preventDefault()}),t.addEventListener("click",c=>{if(o){c.preventDefault(),c.stopPropagation(),o=!1;return}this._runAction(r.tapAction,"light")})})}_render(){if(!this.shadowRoot)return;let e=this.isConnected?this.getBoundingClientRect().height:0,t=this._prevItemKeys,n=this._resolveItems(),r=this._config.layout==="grid",a=this._config.card_surface===!0;if(this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this.style.transition="",this.style.height="",this.style.overflow="",n.length===0){this._prevItemKeys=new Set,this.style.display="none",this.shadowRoot.innerHTML="";return}this.style.display="block";let o=this._connectedAtMs>0&&Date.now()-this._connectedAtMs>1e3,s=n.map(u=>{let p=Ya[u.color]||Ya.primary,m=u.isActive?`background: ${p.activeBg}; border-color: ${p.activeBorder};`:"",g=`color: ${p.fg};`,b=o&&t.size>0&&u.itemKey&&!t.has(u.itemKey)?"tile-enter":"";if(r){let y=`background: ${p.iconBg}; color: ${p.fg};`,_=u.subtitle?`<span class="grid-subtitle">${hi(u.subtitle)}</span>`:"";return`
            <button
              type="button"
              class="launcher-tile ${u.isActive?"active":""} ${b}"
              data-item-index="${u.index}"
              style="${m}"
              aria-pressed="${u.isActive?"true":"false"}"
            >
              <span class="tile-icon-badge" style="${y}">
                <ha-icon icon="${hi(u.icon)}"></ha-icon>
              </span>
              <span class="tile-text">
                <span class="grid-title">${hi(u.name)}</span>
                ${_}
              </span>
            </button>
          `}return`
          <button
            type="button"
            class="launcher-pill ${u.isActive?"active":""} ${b}"
            data-item-index="${u.index}"
            style="${m}"
            aria-pressed="${u.isActive?"true":"false"}"
          >
            <ha-icon icon="${hi(u.icon)}" style="${g}"></ha-icon>
            <span class="pill-label">${hi(u.name)}</span>
          </button>
        `}).join("");this._prevItemKeys=new Set(n.map(u=>u.itemKey).filter(Boolean));let l=this._config.title?`<div class="launcher-title">${hi(this._config.title)}</div>`:"",d=r?"launcher-grid":`pill-strip ${this._config.wrap_on_desktop!==!1?"wrap-desktop":""}`,c=`
      ${l}
      <div class="${d}">
        ${s}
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
        .launcher-pill:hover,
        .launcher-pill:focus-visible {
          filter: brightness(1.08);
          outline: none;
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
        .launcher-tile:hover,
        .launcher-tile:focus-visible {
          filter: brightness(1.07);
          outline: none;
        }
        .launcher-tile:active {
          transform: scale(0.97);
        }
        .tile-enter {
          animation: mjLauncherTileEnter 220ms cubic-bezier(0.2, 0, 0, 1) both;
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
      ${a?`<ha-card>${c}</ha-card>`:`<div class="frameless-wrapper">${c}</div>`}
    `;let h=this.shadowRoot.querySelector(".pill-strip");if(h){let u=()=>{let p=h.scrollLeft>4,m=h.scrollLeft+h.clientWidth<h.scrollWidth-4;h.classList.toggle("has-more-left",p),h.classList.toggle("has-more-right",m)};h.addEventListener("scroll",u,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(u).observe(h),window.requestAnimationFrame(u)}if(this._bindInteractionHandlers(n),o&&e>0&&this.isConnected){let u=this.getBoundingClientRect().height;u>0&&Math.abs(u-e)>4&&(this.style.height=`${e}px`,this.style.overflow="hidden",this.offsetHeight,this.style.transition="height 260ms cubic-bezier(0.2, 0, 0, 1)",this.style.height=`${u}px`,this._heightAnimTimerId=window.setTimeout(()=>{this._heightAnimTimerId=null,this.style.transition="",this.style.height="",this.style.overflow=""},280))}}};customElements.get("mj-quick-launcher-card")||customElements.define("mj-quick-launcher-card",yr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-quick-launcher-card")||window.customCards.push({type:"mj-quick-launcher-card",name:"MJ Quick launcher",description:"Native-look frameless quick launcher pills and dynamic live status grid.",preview:!0});var br={en:{"card.name":"MJ Scene card","card.description":"Native scene card with live extracted light-color gradient and palette dots.","meta.lights_count":"{count} lights","meta.activated":"Activated","toast.activated":"Scene activated: {name}","editor.entity":"Scene entity","editor.name":"Name (optional)","editor.subtitle":"Subtitle (optional)","editor.icon":"Icon (optional)"},da:{"card.name":"MJ Scenekort","card.description":"Scenekort i native stil med automatisk farvegradient og farvepalet fra scenens lys.","meta.lights_count":"{count} lys","meta.activated":"Aktiveret","toast.activated":"Scene aktiveret: {name}","editor.entity":"Scene-entitet","editor.name":"Navn (valgfrit)","editor.subtitle":"Undertitel (valgfrit)","editor.icon":"Ikon (valgfrit)"}},Ti=new Map,on=new Map,$i=[[156,39,176],[92,107,192]];function _r(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function sn(i,e="en",t={}){let r=(br[e]||br.en)[i]??br.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function vr(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Qa(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function mc(i){let e=Math.max(1500,Math.min(8e3,Number(i)||3e3))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[Math.round(Math.max(0,Math.min(255,t))),Math.round(Math.max(0,Math.min(255,n))),Math.round(Math.max(0,Math.min(255,r)))]}function gc(i,e){let t=(Number(i)%360+360)%360,n=Math.max(0,Math.min(100,Number(e)))/100,r=1,a=r*n,o=a*(1-Math.abs(t/60%2-1)),s=r-a,l=0,d=0,c=0;return t<60?[l,d,c]=[a,o,0]:t<120?[l,d,c]=[o,a,0]:t<180?[l,d,c]=[0,a,o]:t<240?[l,d,c]=[0,o,a]:t<300?[l,d,c]=[o,0,a]:[l,d,c]=[a,0,o],[Math.round((l+s)*255),Math.round((d+s)*255),Math.round((c+s)*255)]}function Ja(i){if(!i||i.state!=="on")return null;let e=i.rgb_color;if(Array.isArray(e)&&e.length===3)return[Number(e[0]),Number(e[1]),Number(e[2])];let t=i.hs_color;if(Array.isArray(t)&&t.length===2)return gc(t[0],t[1]);let n=i.color_temp_kelvin;return n!=null&&!Number.isNaN(Number(n))?mc(n):[255,193,7]}function Za(i){return Math.max(i[0],i[1],i[2])-Math.min(i[0],i[1],i[2])}function fc(i,e){return Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2])}function eo(i,e=4){let t=[...i].sort((r,a)=>Za(a)-Za(r)),n=[];for(let r of t)if(!n.some(a=>fc(a,r)<46)&&(n.push(r),n.length>=e))break;return n}function et(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function yc(i){let e=i&&i.length>0?i:$i;return e.length===1?`radial-gradient(circle at 18% 20%, ${et(e[0],.28)} 0%, ${et(e[0],.08)} 60%, transparent 100%)`:e.length===2?[`radial-gradient(circle at 12% 18%, ${et(e[0],.3)} 0%, transparent 65%)`,`radial-gradient(circle at 88% 82%, ${et(e[1],.28)} 0%, transparent 65%)`,`linear-gradient(135deg, ${et(e[0],.14)} 0%, ${et(e[1],.14)} 100%)`].join(", "):e.length===3?[`radial-gradient(circle at 12% 18%, ${et(e[0],.3)} 0%, transparent 58%)`,`radial-gradient(circle at 88% 22%, ${et(e[1],.26)} 0%, transparent 58%)`,`radial-gradient(circle at 52% 92%, ${et(e[2],.26)} 0%, transparent 62%)`].join(", "):[`radial-gradient(circle at 10% 15%, ${et(e[0],.3)} 0%, transparent 54%)`,`radial-gradient(circle at 90% 15%, ${et(e[1],.28)} 0%, transparent 54%)`,`radial-gradient(circle at 88% 90%, ${et(e[2],.26)} 0%, transparent 54%)`,`radial-gradient(circle at 12% 90%, ${et(e[3],.26)} 0%, transparent 54%)`].join(", ")}function bc(i){if(Ti.has(i))return Ti.get(i);try{let e=window.localStorage.getItem(`mj_scene_palette_v1:${i}`);if(e){let t=JSON.parse(e);if(t&&Array.isArray(t.colors))return Ti.set(i,t),t}}catch{}return null}function _c(i,e){Ti.set(i,e);try{window.localStorage.setItem(`mj_scene_palette_v1:${i}`,JSON.stringify(e))}catch{}}var wr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._palette=null,this._onLightsCount=null,this._activatedFlash=!1,this._flashTimer=null,this._holdTimerId=null,this._lastRenderSignature=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._flashTimer!==null&&(window.clearTimeout(this._flashTimer),this._flashTimer=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:["scene","script"]}}},{name:"name",selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{name:"icon",selector:{icon:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return sn(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("scene."))||"",name:"",subtitle:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-scene-card");this._config={name:"",subtitle:"",icon:"",colors:null,...e},this._palette=null,this._onLightsCount=null,this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;this._ensurePaletteLoaded();let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 1}getGridOptions(){return{columns:6,min_columns:4}}async _ensurePaletteLoaded(){let e=this._hass,t=this._config.entity,n=e?.states?.[t];if(!n)return;if(Array.isArray(this._config.colors)&&this._config.colors.length>0){this._palette=this._config.colors;return}let r=n.attributes?.id;if(!r||!t.startsWith("scene.")||typeof e.callApi!="function")return;let a=n.last_updated||n.state||"0",o=`${r}:${a}`,s=bc(o);if(s){(this._palette!==s.colors||this._onLightsCount!==s.onCount)&&(this._palette=s.colors,this._onLightsCount=s.onCount,this._lastRenderSignature="",this._render());return}if(on.has(o)){let c=await on.get(o);c&&(this._palette=c.colors,this._onLightsCount=c.onCount,this._lastRenderSignature="",this._render());return}let l=(async()=>{try{let h=(await e.callApi("GET",`config/scene/config/${r}`))?.entities||{},u=[],p=0;for(let[f,b]of Object.entries(h))if(f.startsWith("light.")&&b?.state==="on"){p+=1;let y=Ja(b);y&&u.push(y)}let m=eo(u,4),g={colors:m.length>0?m:$i,onCount:p};return _c(o,g),g}catch{let c={colors:$i,onCount:null};return Ti.set(o,c),c}finally{on.delete(o)}})();on.set(o,l);let d=await l;d&&(this._palette=d.colors,this._onLightsCount=d.onCount,this._lastRenderSignature="",this._render())}_resolvePaletteFallback(){if(this._palette&&this._palette.length>0)return this._palette;let e=this._hass?.states?.[this._config.entity],t=Array.isArray(e?.attributes?.entity_id)?e.attributes.entity_id:[],n=[];for(let a of t){if(!a.startsWith("light."))continue;let o=this._hass?.states?.[a];if(o?.state==="on"){let s=Ja({state:"on",rgb_color:o.attributes?.rgb_color,hs_color:o.attributes?.hs_color,color_temp_kelvin:o.attributes?.color_temp_kelvin});s&&n.push(s)}}let r=eo(n,4);return r.length>0?r:$i}_computeSignature(){let e=_r(this._config,this._hass),t=this._hass?.states?.[this._config.entity],n=(this._palette||[]).map(r=>r.join(",")).join("|");return`${e}|${t?.attributes?.friendly_name||""}|${t?.attributes?.icon||""}|${n}|${this._onLightsCount}|${this._activatedFlash?1:0}`}_activateScene(){if(!this._hass||!this._config.entity)return;Qa("light");let e=this._config.entity.split(".")[0];this._hass.callService(e==="script"?"script":"scene","turn_on",{entity_id:this._config.entity});let t=_r(this._config,this._hass),n=this._config.name||this._hass.states?.[this._config.entity]?.attributes?.friendly_name||this._config.entity;this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:sn("toast.activated",t,{name:n}),duration:3e3},bubbles:!0,composed:!0})),this._activatedFlash=!0,this._lastRenderSignature="",this._render(),this._flashTimer!==null&&window.clearTimeout(this._flashTimer),this._flashTimer=window.setTimeout(()=>{this._flashTimer=null,this._activatedFlash=!1,this._lastRenderSignature="",this._render()},1400)}_openMoreInfo(){Qa("medium"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot)return;let e=_r(this._config,this._hass),t=this._hass?.states?.[this._config.entity]||null,n=this._config.name||t?.attributes?.friendly_name||this._config.entity,r=this._config.icon||t?.attributes?.icon||(this._config.entity.startsWith("script.")?"mdi:play-circle-outline":"mdi:palette-outline"),a=this._resolvePaletteFallback(),o=a[0]||$i[0],s=yc(a),l=et(o,this._activatedFlash?.65:.34),d=this._config.subtitle||"";this._activatedFlash?d=sn("meta.activated",e):!d&&this._onLightsCount!==null&&this._onLightsCount>0&&(d=sn("meta.lights_count",e,{count:this._onLightsCount}));let c=a.slice(0,4).map(b=>`<span class="swatch-dot" style="background: rgb(${b[0]}, ${b[1]}, ${b[2]}); box-shadow: 0 0 6px ${et(b,.55)};"></span>`).join("");this.shadowRoot.innerHTML=`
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
          filter: brightness(1.06);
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
          background: ${et(o,.24)};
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
            <ha-icon icon="${vr(r)}"></ha-icon>
          </span>
          <span class="swatch-row" aria-hidden="true">${c}</span>
        </div>
        <div class="text-block">
          <span class="scene-name">${vr(n)}</span>
          ${d?`<span class="scene-subtitle">${vr(d)}</span>`:""}
        </div>
      </ha-card>
    `;let h=this.shadowRoot.getElementById("scene-surface");if(!h)return;let u=null,p=!1,m=0,g=0,f=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};h.addEventListener("pointerdown",b=>{b.button===0&&(p=!1,m=b.clientX,g=b.clientY,f(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,p=!0,this._openMoreInfo()},520))}),h.addEventListener("pointermove",b=>{u!==null&&(Math.abs(b.clientX-m)>10||Math.abs(b.clientY-g)>10)&&f()}),h.addEventListener("pointerup",f),h.addEventListener("pointercancel",f),h.addEventListener("pointerleave",f),h.addEventListener("contextmenu",b=>b.preventDefault()),h.addEventListener("click",b=>{if(p){b.preventDefault(),b.stopPropagation(),p=!1;return}this._activateScene()})}};customElements.get("mj-scene-card")||customElements.define("mj-scene-card",wr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-scene-card")||window.customCards.push({type:"mj-scene-card",name:"MJ Scene card",description:"Native scene card with live extracted light-color gradient background and palette dots.",preview:!0});var xr={en:{"card.name":"MJ Sensors card","card.description":"Filterable sensor directory embedding native HA tile cards with trend graphs and device names.","filter.all":"All","filter.temperature":"Temperature","filter.illuminance":"Illuminance","filter.humidity":"Humidity","filter.air_quality":"Air quality","filter.power_energy":"Power & energy","filter.battery":"Battery","filter.other":"Other","sort.by_area":"By area","sort.by_value":"Highest first","group.other_areas":"Other sensors","empty.no_sensors":"No sensors match this filter","search.placeholder":"Search sensors...","search.toggle":"Search sensors","search.clear":"Clear search","editor.show_filters":"Show device class filters","editor.include_vehicles":"Include vehicle sensors"},da:{"card.name":"MJ Sensorkort","card.description":"Filtrerbar sensoroversigt med \xE6gte HA tile-kort, trend-grafer og enhedsnavne.","filter.all":"Alle","filter.temperature":"Temperatur","filter.illuminance":"Lysniveau","filter.humidity":"Fugtighed","filter.air_quality":"Luftkvalitet","filter.power_energy":"Str\xF8m & energi","filter.battery":"Batteri","filter.other":"\xD8vrige","sort.by_area":"Efter rum","sort.by_value":"H\xF8jest f\xF8rst","group.other_areas":"\xD8vrige sensorer","empty.no_sensors":"Ingen sensorer matcher dette filter","search.placeholder":"S\xF8g i sensorer...","search.toggle":"S\xF8g i sensorer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis device class-filtre","editor.include_vehicles":"Medtag bilsensorer"}},vc=["all","temperature","illuminance","humidity","air_quality","power_energy","battery","other"],wc=new Set(["aqi","pm25","pm10","carbon_dioxide","carbon_monoxide","volatile_organic_compounds","volatile_organic_compounds_parts","nitrogen_dioxide","ozone"]),xc=new Set(["power","energy","current","voltage","apparent_power","reactive_power","monetary"]),Er={temperature:{haColor:"red",icon:"mdi:thermometer",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.14)"},illuminance:{haColor:"purple",icon:"mdi:brightness-6",color:"var(--purple-color, #ab47bc)",bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)"},humidity:{haColor:"light-blue",icon:"mdi:water-percent",color:"var(--info-color, #03a9f4)",bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.14)"},air_quality:{haColor:"teal",icon:"mdi:air-filter",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"},power_energy:{haColor:"amber",icon:"mdi:flash",color:"var(--state-light-active-color, #ffc107)",bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)"},battery:{haColor:"green",icon:"mdi:battery",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"},other:{haColor:"primary",icon:"mdi:eye-outline",color:"var(--primary-color, #03a9f4)",bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)"}},to="mj_sensors_filter_v1",io="mj_sensors_sort_v1",kr=null;function no(){if(!kr)if(typeof window.loadCardHelpers=="function")kr=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return kr}function kc(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Mi(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Lt(i,e="en"){return(xr[e]||xr.en)[i]??xr.en[i]??i}function He(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Sr(i,e){let t=String(i||"").trim();if(!e||!t)return t;if(t.toLowerCase().startsWith(e.toLowerCase())){let n=t.slice(e.length).replace(/^[\s\-–:]+/,"").trim();if(n)return n.charAt(0).toUpperCase()+n.slice(1)}return t}function Sc(i){let e=String(i||"").toLowerCase();return e==="temperature"?"temperature":e==="illuminance"?"illuminance":e==="humidity"?"humidity":wc.has(e)?"air_quality":xc.has(e)?"power_energy":e==="battery"?"battery":"other"}function Ec(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function $c(i){return i===null?Er.battery:i<=20?{haColor:"red",icon:"mdi:battery-alert",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"}:i<=45?{haColor:"amber",icon:"mdi:battery-medium",color:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"}:{haColor:"green",icon:"mdi:battery-high",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"}}function Tc(i,e="en"){let t=new Date(i);if(Number.isNaN(t.getTime()))return i;let n=String(t.getHours()).padStart(2,"0"),r=String(t.getMinutes()).padStart(2,"0"),a=`${n}:${r}`,o=new Date,s=new Date(o.getFullYear(),o.getMonth(),o.getDate()).getTime(),l=new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),d=Math.round((l-s)/864e5);if(d===0)return a;if(d===-1)return e==="da"?`I g\xE5r ${a}`:`Yesterday ${a}`;if(d===1)return e==="da"?`I morgen ${a}`:`Tomorrow ${a}`;try{let c=e==="da"?"da-DK":"en-GB";return`${new Intl.DateTimeFormat(c,{day:"numeric",month:"short"}).format(t)} ${a}`}catch{return`${t.getDate()}/${t.getMonth()+1} ${a}`}}function ro(i,e="en"){let t=i?.state,n=i?.attributes?.unit_of_measurement||"",r=String(i?.attributes?.device_class||"").toLowerCase();if(t==null||t==="unknown"||t==="unavailable")return{display:String(t||"\u2014"),numeric:null};let a=String(t).trim();if(r==="timestamp"||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a))return{display:Tc(a,e),numeric:null};let o=Number(a);if(!Number.isNaN(o)&&a!==""){let d;return n==="%"||n==="lx"||Math.abs(o)>=100?d=String(Math.round(o)):d=String(Number(o.toFixed(1))),{display:n==="%"?`${d}%`:`${d} ${n}`.trim(),numeric:o}}let s=a.replace(/_/g," ");return{display:s.length>0&&s===s.toLowerCase()?s.charAt(0).toUpperCase()+s.slice(1):s,numeric:null}}var $r=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._cardHelpers=null,this._tileCache=new Map,this._activeFilter=this._readStorage(to,"all"),this._sortMode=this._readStorage(io,"area"),this._searchOpen=!1,this._searchQuery="",this._lastLayoutSignature="",this._hassThrottleTimer=null}connectedCallback(){this._cardHelpers||no().then(e=>{e&&!this._cardHelpers&&(this._cardHelpers=e,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))})}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}},{name:"include_vehicles",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Lt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0,include_vehicles:!1}}setConfig(e){this._config={show_filters:!0,include_vehicles:!1,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastLayoutSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(this.shadowRoot){this.shadowRoot.querySelectorAll(".tile-slot").forEach(n=>{let r=n.firstElementChild;r&&"hass"in r&&(r.hass=e)});let t=Mi(this._config,e);this.shadowRoot.querySelectorAll(".metric-row-val[data-entity-id]").forEach(n=>{let r=n.getAttribute("data-entity-id"),a=r?e.states?.[r]:null;if(a){let{display:o}=ro(a,t);n.textContent!==o&&(n.textContent=o)}})}if(!this._lastLayoutSignature){this._lastLayoutSignature=this._computeLayoutSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeLayoutSignature();t!==this._lastLayoutSignature&&(this._lastLayoutSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectSensors(){let e=this._hass;if(!e?.states||!e?.entities)return[];let t=new Set(this._config.excluded_entities||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=new Map;Object.values(e.areas||{}).forEach((l,d)=>{l?.area_id&&a.set(l.area_id,d)});let o=new Map;Object.values(e.floors||{}).forEach((l,d)=>{l?.floor_id&&o.set(l.floor_id,d)});let s=[];for(let[l,d]of Object.entries(e.entities)){if(!l.startsWith("sensor.")||t.has(l)||d?.hidden===!0||d?.hidden_by!=null||d?.disabled_by!=null||d?.entity_category==="diagnostic"||d?.entity_category==="config")continue;let c=[],h=d?.device_id||null,u=new Set;for(;h&&!u.has(h)&&c.length<6;){u.add(h);let H=e.devices?.[h];if(!H)break;c.push(H),h=H.parent_device_id||null}let p=c[0]||null,m=c[c.length-1]||p;if(c.some(H=>H.disabled_by!=null))continue;let g=[...Array.isArray(d?.labels)?d.labels:[],...c.flatMap(H=>Array.isArray(H.labels)?H.labels:[])];if(g.some(H=>r.has(H))||this._config.include_vehicles!==!0&&g.some(H=>String(H).toLowerCase().includes("vehicle")))continue;let f=c.find(H=>H.area_id)?.area_id||null,b=d?.area_id||f;if(b&&n.has(b))continue;let y=e.states[l];if(!y||y.state==="unknown"||y.state==="unavailable")continue;let _=y.attributes?.device_class||"",w=Sc(_),{display:v,numeric:S}=ro(y,Mi(this._config,e)),x=S!==null&&!!(y.attributes?.unit_of_measurement||y.attributes?.state_class),L=b?e.areas?.[b]:null,T=L?.name||"",k=L?.floor_id&&o.has(L.floor_id)?o.get(L.floor_id):999,M=b&&a.has(b)?a.get(b):999,P=y.attributes?.friendly_name||l,E=d?.name||d?.original_name||P,I=Sr(E,T),O=m?.name_by_user||m?.name||p?.name_by_user||p?.name||"",R=Sr(O,T),q=w==="battery"?$c(S):Er[w]||Er.other;s.push({entityId:l,deviceId:m?.id||d?.device_id||"",name:I,deviceName:R,friendlyName:P,areaId:b,areaName:T,floorRank:k,areaRank:M,category:w,display:v,numeric:S,hasGraph:x,icon:y.attributes?.icon||q.icon,haColor:q.haColor,color:q.color,bg:q.bg})}return s}_resolveTileTitle(e,t){let n=e.deviceName&&e.deviceName.length<=28?e.deviceName:e.name;return this._activeFilter!=="all"&&this._activeFilter!=="other"?t&&e.areaName?`${e.areaName} \xB7 ${n}`:n:t&&e.areaName?`${e.areaName} \xB7 ${n}`:n}_resolveDeviceHeaderAppearance(e,t,n){let r=this._hass,a=String(t||"").toLowerCase(),o=n[0]?.entityId?r?.entities?.[n[0].entityId]:null,s=String(o?.platform||"").toLowerCase();if(e&&r?.entities){let d=new Set,c=new Set,h="";for(let[u,p]of Object.entries(r.entities)){if(!p||p.disabled_by!=null||!Ec(r,p.device_id).some(b=>b.id===e))continue;let g=u.split(".")[0];d.add(g);let f=r.states?.[u];if(g==="fan"&&(f?.attributes?.icon||p.icon)&&(h=f?.attributes?.icon||p.icon),g==="binary_sensor"){let b=f?.attributes?.device_class||"";b&&c.add(b)}}if(d.has("fan")){let u=a.includes("purifier")||a.includes("luftrenser")||a.includes("air");return{icon:h||(u?"mdi:air-purifier":"mdi:fan"),color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"}}if(d.has("climate"))return{icon:"mdi:thermostat",color:"#ef5350",bg:"rgba(239, 83, 80, 0.16)"};if(d.has("camera"))return{icon:"mdi:cctv",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("media_player"))return{icon:"mdi:speaker",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(d.has("light"))return{icon:"mdi:lightbulb",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(d.has("lock"))return{icon:"mdi:lock",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("cover"))return{icon:"mdi:window-shutter",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("vacuum"))return{icon:"mdi:robot-vacuum",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(d.has("lawn_mower"))return{icon:"mdi:robot-mower",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(c.has("presence")||c.has("occupancy")||c.has("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(c.has("door")||c.has("window")||c.has("opening"))return{icon:"mdi:door",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("device_tracker"))return{icon:"mdi:cellphone",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"}}if(s==="backup"||a.includes("backup"))return{icon:"mdi:cloud-check-outline",color:"#29b6f6",bg:"rgba(41, 182, 246, 0.16)"};if(a.includes("energi")||a.includes("energy")||a.includes("power")||a.includes("tariff")||n.every(d=>d.category==="power_energy"))return{icon:"mdi:lightning-bolt",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(a.includes("presence")||a.includes("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(a.includes("purifier")||a.includes("air quality"))return{icon:"mdi:air-purifier",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(a.includes("weather")||a.includes("vejr"))return{icon:"mdi:weather-partly-cloudy",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};let l=n[0];return{icon:l?.icon||"mdi:chip",color:l?.color||"var(--secondary-text-color)",bg:l?.bg||"rgba(127, 127, 127, 0.14)"}}_buildDeviceSensorCard(e,t){let n=document.createElement("div");n.className="device-sensor-card";let r={temperature:1,humidity:2,air_quality:3,illuminance:4,power_energy:5,other:6,battery:7},a=[...t].sort((d,c)=>(r[d.category]||9)-(r[c.category]||9)||d.name.localeCompare(c.name)),o=a.find(d=>d.deviceId)?.deviceId||null,s=this._resolveDeviceHeaderAppearance(o,e,a),l=a.map(d=>{let c=Sr(d.name,e)||d.name;return`
          <button
            type="button"
            class="metric-row"
            data-entity-id="${He(d.entityId)}"
            title="${He(d.friendlyName)}"
          >
            <span class="metric-row-icon" style="color:${d.color};">
              <ha-icon icon="${He(d.icon)}"></ha-icon>
            </span>
            <span class="metric-row-label">${He(c)}</span>
            <span class="metric-row-val" data-entity-id="${He(d.entityId)}">${He(d.display)}</span>
          </button>
        `}).join("");return n.innerHTML=`
      <div class="device-card-head">
        <span class="device-card-badge" style="background:${s.bg}; color:${s.color};">
          <ha-icon icon="${He(s.icon)}"></ha-icon>
        </span>
        <span class="device-card-title">${He(e)}</span>
        <span class="device-card-count">${a.length}</span>
      </div>
      <div class="metric-list">${l}</div>
    `,n.querySelectorAll(".metric-row").forEach(d=>{d.addEventListener("click",()=>{let c=d.getAttribute("data-entity-id");c&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:c},bubbles:!0,composed:!0}))})}),n}_computeLayoutSignature(){let e=Mi(this._config,this._hass),t=this._collectSensors(),n=this._sortMode==="value"?[...t].sort((r,a)=>(a.numeric??-1/0)-(r.numeric??-1/0)).map(r=>`${r.entityId}:${r.haColor}`).join("|"):t.map(r=>`${r.entityId}:${r.haColor}`).sort().join("|");return`${e}#${this._cardHelpers?1:0}#${this._activeFilter}#${this._sortMode}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_getOrCreateNativeTile(e,t){if(!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function")return null;let n=this._resolveTileTitle(e,t),r=`${e.entityId}|${n}|${e.haColor}|${e.hasGraph?1:0}`,a=this._tileCache.get(r);if(!a){let o={type:"tile",entity:e.entityId,name:n,color:e.haColor};e.hasGraph&&(o.features_position="bottom",o.features=[{type:"trend-graph"}]);try{a=this._cardHelpers.createCardElement(o),this._tileCache.set(r,a)}catch{return null}}return this._hass&&(a.hass=this._hass),a}_createFallbackTile(e,t){let n=document.createElement("button");n.type="button",n.className="fallback-tile";let r=this._resolveTileTitle(e,t);return n.innerHTML=`
      <span class="fallback-icon" style="background: ${e.bg}; color: ${e.color};">
        <ha-icon icon="${He(e.icon)}"></ha-icon>
      </span>
      <div class="fallback-info">
        <span class="fallback-name">${He(r)}</span>
        <span class="fallback-value">${He(e.display)}</span>
      </div>
    `,n.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0}))}),n}_buildTileSlot(e,t){let n=document.createElement("div");n.className="tile-slot";let r=this._getOrCreateNativeTile(e,t)||this._createFallbackTile(e,t);return n.appendChild(r),n}_renderResultsInto(e,t,n){e.innerHTML="";let r=this._searchQuery.trim().toLowerCase(),a=t.filter(c=>this._activeFilter!=="all"&&c.category!==this._activeFilter?!1:r?c.name.toLowerCase().includes(r)||c.deviceName.toLowerCase().includes(r)||c.areaName.toLowerCase().includes(r)||c.friendlyName.toLowerCase().includes(r):!0);if(a.length===0){let c=document.createElement("div");c.className="empty-state",c.textContent=Lt("empty.no_sensors",n),e.appendChild(c);return}if(this._sortMode==="value"){let c=[...a].sort((u,p)=>u.numeric!==null&&p.numeric!==null?p.numeric-u.numeric:u.numeric!==null?-1:p.numeric!==null?1:u.friendlyName.localeCompare(p.friendlyName)),h=document.createElement("div");h.className="sensor-grid";for(let u of c)h.appendChild(this._buildTileSlot(u,!0));e.appendChild(h);return}let o=[...a].sort((c,h)=>c.floorRank-h.floorRank||c.areaRank-h.areaRank||c.name.localeCompare(h.name)),s=new Map,l=!1;for(let c of o){let h=c.areaId?this._hass?.areas?.[c.areaId]:null,u=h?.floor_id?this._hass?.floors?.[h.floor_id]:null;u&&(l=!0);let p=u?.floor_id||"__other_floor__";s.has(p)||s.set(p,{floorId:u?.floor_id||null,floorTitle:u?.name||Lt("group.other_areas",n),floorIcon:u?kc(u):"mdi:home-group",areas:new Map});let m=s.get(p),g=c.areaId||"__other__";if(!m.areas.has(g)){let f=h?.icon||"mdi:home-outline";m.areas.set(g,{title:c.areaName||Lt("group.other_areas",n),icon:c.areaId?f:"mdi:home-group",isUnassigned:!c.areaId,items:[]})}m.areas.get(g).items.push(c)}let d=this._activeFilter==="all"&&this._sortMode==="area";for(let c of s.values()){let h=document.createElement("div");if(h.className="floor-section",l){let u=document.createElement("div");u.className="floor-heading",u.innerHTML=`<ha-icon icon="${He(c.floorIcon)}"></ha-icon><span>${He(c.floorTitle)}</span>`,h.appendChild(u)}for(let u of c.areas.values()){let p=document.createElement("div");if(p.className="area-group",!(l&&!c.floorId&&u.isUnassigned&&c.areas.size===1)){let f=document.createElement("div");f.className="group-heading",f.innerHTML=`<ha-icon icon="${He(u.icon)}"></ha-icon><span>${He(u.title)}</span>`,p.appendChild(f)}let g=document.createElement("div");if(g.className="sensor-grid",d){let f=new Map,b=[];for(let _ of u.items)_.deviceId&&_.deviceName?(f.has(_.deviceId)||f.set(_.deviceId,{name:_.deviceName,items:[]}),f.get(_.deviceId).items.push(_)):b.push(_);let y=[];for(let _ of f.values())_.items.length>=2?y.push(_):b.push(..._.items);y.sort((_,w)=>_.name.localeCompare(w.name));for(let _ of y)g.appendChild(this._buildDeviceSensorCard(_.name,_.items));for(let _ of b)g.appendChild(this._buildTileSlot(_,!1))}else for(let f of u.items)g.appendChild(this._buildTileSlot(f,!1));p.appendChild(g),h.appendChild(p)}e.appendChild(h)}}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=Mi(this._config,this._hass),n=this._collectSensors();this._renderResultsInto(e,n,t)}_render(){if(!this.shadowRoot)return;this._cardHelpers||no().then(b=>{b&&!this._cardHelpers&&(this._cardHelpers=b,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))});let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=Mi(this._config,this._hass),s=this._collectSensors(),l=new Map;for(let b of s)l.set(b.category,(l.get(b.category)||0)+1);let d=vc.filter(b=>b==="all"||(l.get(b)||0)>0);d.includes(this._activeFilter)||(this._activeFilter="all");let c=this._config.show_filters!==!1?`
          <div class="toolbar">
            <div class="filter-strip">
              ${d.map(b=>{let y=b==="all"?s.length:l.get(b)||0;return`
                    <button type="button" class="filter-chip ${this._activeFilter===b?"active":""}" data-filter="${b}">
                      <span>${He(Lt(`filter.${b}`,o))}</span>
                      <span class="chip-count">${y}</span>
                    </button>
                  `}).join("")}
            </div>
            <div class="toolbar-actions">
              <button type="button" class="sort-btn" id="toggle-sort">
                <ha-icon icon="${this._sortMode==="value"?"mdi:sort-numeric-descending":"mdi:floor-plan"}"></ha-icon>
                <span>${He(Lt(this._sortMode==="value"?"sort.by_value":"sort.by_area",o))}</span>
              </button>
              <button
                type="button"
                class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                id="toggle-search"
                aria-label="${He(Lt("search.toggle",o))}"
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
                    value="${He(this._searchQuery)}"
                    placeholder="${He(Lt("search.placeholder",o))}"
                  />
                  <button type="button" class="search-clear" id="clear-search" aria-label="${He(Lt("search.clear",o))}">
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
        ${c}
        <div class="results-container"></div>
      </div>
    `;let h=this.shadowRoot.querySelector(".results-container");h&&this._renderResultsInto(h,s,o);let u=this.shadowRoot.querySelector(".filter-strip");if(u){e>0&&(u.scrollLeft=e);let b=()=>{let y=u.scrollLeft>4,_=u.scrollLeft+u.clientWidth<u.scrollWidth-4;u.classList.toggle("has-more-left",y),u.classList.toggle("has-more-right",_)};u.addEventListener("scroll",b,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(b).observe(u),window.requestAnimationFrame(()=>{e>0&&(u.scrollLeft=e),b()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(b=>{b.addEventListener("click",()=>{let y=b.getAttribute("data-filter")||"all";this._activeFilter=y,this._writeStorage(to,y),this._lastLayoutSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-sort");p&&p.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"value":"area",this._writeStorage(io,this._sortMode),this._lastLayoutSignature="",this._render()});let m=this.shadowRoot.getElementById("toggle-search");m&&m.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastLayoutSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let g=this.shadowRoot.getElementById("search-input");if(g){if(n&&(g.focus(),r!==null&&a!==null))try{g.setSelectionRange(r,a)}catch{}g.addEventListener("input",()=>{this._searchQuery=g.value||"",this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}),g.addEventListener("keydown",b=>{b.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastLayoutSignature="",this._render())})}let f=this.shadowRoot.getElementById("clear-search");f&&f.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let b=this.shadowRoot.getElementById("search-input");b&&(b.value="",b.focus()),this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastLayoutSignature="",this._render()})}};customElements.get("mj-sensors-card")||customElements.define("mj-sensors-card",$r);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-sensors-card")||window.customCards.push({type:"mj-sensors-card",name:"MJ Sensors card",description:"Native filterable sensor directory embedding HA tile cards with trend graphs, device names, and 2-4 col grid.",preview:!0});var Tr={en:{"card.name":"MJ System health","card.description":"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.","editor.mode":"Display mode","editor.low_battery_threshold":"Low battery threshold (%)","editor.max_items_per_group":"Max items per group (attention mode)","editor.show_heading":"Show section heading","heading.attention":"Needs attention","heading.updates":"Updates","heading.unavailable":"Unavailable","heading.other_area":"Other","status.all_healthy":"All systems healthy","status.all_healthy_sub":"No pending updates, low batteries, or unavailable entities.","status.no_updates":"No pending updates","status.no_updates_sub":"Everything is up to date.","status.no_unavailable":"No unavailable entities","status.no_unavailable_sub":"All monitored devices are responding.","status.unavailable":"Unavailable","status.low_battery":"Low battery","status.update_available":"Update available","status.installing":"Installing...","status.backup_error":"Backup error","status.backup_attention":"Attention needed","action.more_batteries":"+{count} more low batteries","action.more_updates":"+{count} more updates","action.more_unavailable":"+{count} more unavailable","action.view_all":"View all"},da:{"card.name":"MJ Systemstatus","card.description":"Live overblik over ventende opdateringer, lave batterier, utilg\xE6ngelige enheder og backupstatus.","editor.mode":"Visningstilstand","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.max_items_per_group":"Maks elementer pr. gruppe","editor.show_heading":"Vis sektionsoverskrift","heading.attention":"Kr\xE6ver opm\xE6rksomhed","heading.updates":"Opdateringer","heading.unavailable":"Utilg\xE6ngelige","heading.other_area":"\xD8vrige","status.all_healthy":"Alt k\xF8rer normalt","status.all_healthy_sub":"Ingen ventende opdateringer, lave batterier eller utilg\xE6ngelige enheder.","status.no_updates":"Ingen ventende opdateringer","status.no_updates_sub":"Alt er opdateret.","status.no_unavailable":"Ingen utilg\xE6ngelige enheder","status.no_unavailable_sub":"Alle overv\xE5gede enheder svarer.","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","status.update_available":"Opdatering klar","status.installing":"Installerer...","status.backup_error":"Backup-fejl","status.backup_attention":"Kr\xE6ver opm\xE6rksomhed","action.more_batteries":"+{count} flere lave batterier","action.more_updates":"+{count} flere opdateringer","action.more_unavailable":"+{count} flere utilg\xE6ngelige","action.view_all":"Vis alle"}};function Mc(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function $e(i,e="en",t={}){let r=(Tr[e]||Tr.en)[i]??Tr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function ut(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ao(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Ac(i){if(!i)return;ao("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function oo(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Cc(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let n=oo(i,t?.device_id);for(let r of n)if(r.area_id)return r.area_id;return null}function so(i,e=""){let t=String(i||"").trim();if(!t)return"";if(e){let n=e.trim().toLowerCase();if(t.toLowerCase().startsWith(n)&&t.length>n.length){let a=t.slice(n.length).replace(/^[\s\-–—·:]+/,"").trim();a.length>=2&&(t=a.charAt(0).toUpperCase()+a.slice(1))}}return t}function lo(i){if(!Array.isArray(i)||i.length===0)return"";let e=i[0],t=i[i.length-1];return(t?.name_by_user||t?.name||e?.name_by_user||e?.name||"").trim()}function Lc(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=lo(n),s=a;return o&&!a.toLowerCase().includes(o.toLowerCase())&&a.toLowerCase()!==t.toLowerCase()&&(s=`${o} ${a}`),so(s,t)||a}function Ic(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=lo(n),s=so(o||a,t);return s.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||s||a}function Nc(i,e=!1){if(i===null||Number.isNaN(i))return"mdi:battery-alert";if(i<=10)return e?"mdi:battery-charging-10":"mdi:battery-alert-variant-outline";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return e?`mdi:battery-charging-${t}`:t===100?"mdi:battery":`mdi:battery-${t}`}function Pc(i,e,t="mdi:alert-circle-outline"){let n=i?.states?.[e],r=i?.entities?.[e];if(n?.attributes?.icon)return n.attributes.icon;if(r?.icon)return r.icon;let a=e.split(".")[0],o=n?.attributes?.device_class;return a==="update"?"mdi:package-up":a==="light"?"mdi:lightbulb":a==="switch"?"mdi:toggle-switch":a==="climate"?"mdi:thermostat":a==="media_player"?"mdi:speaker":a==="camera"?"mdi:cctv":a==="cover"?"mdi:window-shutter":a==="lock"?"mdi:lock":a==="binary_sensor"?o==="motion"||o==="occupancy"?"mdi:motion-sensor":o==="door"||o==="window"?"mdi:door":o==="battery"?"mdi:battery-alert":"mdi:radiobox-marked":a==="sensor"?o==="battery"?"mdi:battery-alert":o==="temperature"?"mdi:thermometer":o==="humidity"?"mdi:water-percent":o==="power"||o==="energy"?"mdi:flash":o==="timestamp"||o==="duration"?"mdi:clock-outline":"mdi:eye-outline":t}var Mr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null}static getConfigForm(){return{schema:[{name:"mode",selector:{select:{mode:"dropdown",options:["attention","updates","unavailable"]}}},{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:1,mode:"slider"}}},{name:"max_items_per_group",selector:{number:{min:2,max:20,step:1,mode:"box"}}},{name:"show_heading",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return $e(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0}}setConfig(e){this._config={mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,show_updates:!0,show_unavailable:!0,excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render(!0)}connectedCallback(){this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null)}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}getCardSize(){return 3}getGridOptions(){return{columns:"full"}}_collectHealthData(){let e=this._hass,t=this._config,n=Number(t.low_battery_threshold??20),r=t.show_updates!==!1,a=t.show_unavailable!==!1,o=new Set(t.excluded_entities||[]),s=new Set(t.excluded_devices||[]),l=new Set(t.excluded_areas||[]),d=new Set(t.excluded_labels||[]),c=[],h=[],u=[],p=null;for(let[m,g]of Object.entries(e?.states||{})){if(o.has(m))continue;let f=e.entities?.[m];if(f&&(f.hidden===!0||f.hidden_by!=null||f.disabled_by!=null))continue;let b=oo(e,f?.device_id);if(b.some(T=>T.disabled_by!=null||s.has(T.id)))continue;let y=Cc(e,m);if(y&&l.has(y)||d.size>0&&[...Array.isArray(f?.labels)?f.labels:[],...b.flatMap(k=>Array.isArray(k.labels)?k.labels:[])].some(k=>d.has(k)))continue;let _=g?.state,w=g?.attributes?.device_class,v=y&&e?.areas?.[y]?.name?e.areas[y].name:"",S=y&&e?.areas?.[y]?.icon?e.areas[y].icon:"",x=Lc(e,m,v,b),L=w==="battery"?Ic(e,m,v,b):x;if(r&&m.startsWith("update.")&&_==="on"){let T=g?.attributes?.installed_version||"",k=g?.attributes?.latest_version||"",M=!!g?.attributes?.in_progress;c.push({entityId:m,displayName:x,areaId:y,areaName:v,installedVersion:T,latestVersion:k,inProgress:M,picture:g?.attributes?.entity_picture||""})}if(m.startsWith("sensor.")&&w==="battery"){let T=Number(_);!Number.isNaN(T)&&T<=n&&h.push({entityId:m,displayName:L,areaId:y,areaName:v,level:Math.round(T),icon:Nc(T,!1)})}else m.startsWith("binary_sensor.")&&w==="battery"&&_==="on"&&h.push({entityId:m,displayName:L,areaId:y,areaName:v,level:null,icon:"mdi:battery-alert"});a&&_==="unavailable"&&u.push({entityId:m,displayName:x,areaId:y,areaName:v,areaIcon:S,icon:Pc(e,m,"mdi:cloud-off-outline")}),m.startsWith("sensor.")&&m.includes("backup")&&m.includes("manager_state")&&_==="error"&&(p={entityId:m,displayName:x})}return c.sort((m,g)=>m.displayName.localeCompare(g.displayName)),h.sort((m,g)=>{let f=m.level===null?-1:m.level,b=g.level===null?-1:g.level;return f!==b?f-b:m.displayName.localeCompare(g.displayName)}),u.sort((m,g)=>m.displayName.localeCompare(g.displayName)),{updates:c,lowBatteries:h,unavailable:u,backupErrorEntity:p}}_openMoreInfo(e){e&&(ao("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=Mc(this._hass),n=this._config.mode||"attention",r=Math.max(2,Number(this._config.max_items_per_group??6)),a=this._config.show_heading!==!1,{updates:o,lowBatteries:s,unavailable:l,backupErrorEntity:d}=this._collectHealthData(),c=[t,n,r,a?1:0,o.map(y=>`${y.entityId}:${y.latestVersion}:${y.inProgress?1:0}`).join(","),s.map(y=>`${y.entityId}:${y.level}`).join(","),l.map(y=>y.entityId).join(","),d?d.entityId:""].join("|");if(!e&&c===this._lastSignature)return;this._lastSignature=c;let h=({entityId:y="",navPath:_="",title:w,subtitle:v,icon:S,tone:x="neutral",showAlertDot:L=!1,fullWidth:T=!1})=>`
      <ha-card
        class="health-tile tone-${x} ${T?"full-span":""}"
        tabindex="0"
        role="button"
        ${y?`data-entity-id="${ut(y)}"`:""}
        ${_?`data-nav-path="${ut(_)}"`:""}
        aria-label="${ut(w)}"
      >
        <div class="tile-icon">
          <ha-icon icon="${ut(S)}"></ha-icon>
          ${L?'<span class="alert-badge"><ha-icon icon="mdi:exclamation"></ha-icon></span>':""}
        </div>
        <div class="tile-body">
          <div class="tile-title">${ut(w)}</div>
          ${v?`<div class="tile-subtitle">${ut(v)}</div>`:""}
        </div>
        ${_?'<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>':""}
      </ha-card>
    `,u=(y,_)=>`
      <ha-card class="healthy-card">
        <div class="tile-icon tone-green-icon">
          <ha-icon icon="mdi:shield-check-outline"></ha-icon>
        </div>
        <div class="tile-body">
          <div class="tile-title">${ut(y)}</div>
          <div class="tile-subtitle">${ut(_)}</div>
        </div>
      </ha-card>
    `,p="",m="mdi:alert-circle-outline",g=0,f="";if(n==="updates")p=$e("heading.updates",t),m="mdi:update",g=o.length,o.length===0?f=u($e("status.no_updates",t),$e("status.no_updates_sub",t)):f=`
          <div class="health-grid single-col-mobile">
            ${o.map(y=>{let _=y.inProgress?$e("status.installing",t):y.installedVersion&&y.latestVersion?`${y.installedVersion} -> ${y.latestVersion}`:$e("status.update_available",t);return h({entityId:y.entityId,title:y.displayName,subtitle:_,icon:"mdi:update",tone:"blue"})}).join("")}
          </div>
        `;else if(n==="unavailable")if(p=$e("heading.unavailable",t),m="mdi:cloud-off-outline",g=l.length,l.length===0)f=u($e("status.no_unavailable",t),$e("status.no_unavailable_sub",t));else{let y=new Map,_=[];for(let S of l)S.areaId&&S.areaName?(y.has(S.areaId)||y.set(S.areaId,{areaName:S.areaName,areaIcon:S.areaIcon||"mdi:home-outline",items:[]}),y.get(S.areaId).items.push(S)):_.push(S);let w=Array.from(y.values()).sort((S,x)=>S.areaName.localeCompare(x.areaName)),v=[];for(let S of w)v.push(`
            <div class="area-group">
              <div class="area-subheading">
                <ha-icon icon="${ut(S.areaIcon)}"></ha-icon>
                <span>${ut(S.areaName)}</span>
              </div>
              <div class="health-grid">
                ${S.items.map(x=>h({entityId:x.entityId,title:x.displayName,subtitle:$e("status.unavailable",t),icon:x.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `);_.length>0&&v.push(`
            <div class="area-group">
              ${w.length>0?`
                    <div class="area-subheading">
                      <ha-icon icon="mdi:dots-horizontal-circle-outline"></ha-icon>
                      <span>${ut($e("heading.other_area",t))}</span>
                    </div>
                  `:""}
              <div class="health-grid">
                ${_.map(S=>h({entityId:S.entityId,title:S.displayName,subtitle:$e("status.unavailable",t),icon:S.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `),f=v.join("")}else{let y=o.length+s.length+l.length+(d?1:0);if(p=$e("heading.attention",t),m="mdi:alert-circle-outline",g=y,y===0)f=u($e("status.all_healthy",t),$e("status.all_healthy_sub",t));else{let _=[];d&&_.push(h({navPath:"/config/backup",title:$e("status.backup_error",t),subtitle:$e("status.backup_attention",t),icon:"mdi:cloud-alert-outline",tone:"red",fullWidth:!0}));let w=o.slice(0,r);for(let x of w){let L=x.inProgress?$e("status.installing",t):x.installedVersion&&x.latestVersion?`${x.installedVersion} -> ${x.latestVersion}`:$e("status.update_available",t);_.push(h({entityId:x.entityId,title:x.displayName,subtitle:L,icon:"mdi:update",tone:"blue",fullWidth:!0}))}o.length>r&&_.push(h({navPath:"system_updates",title:$e("action.more_updates",t,{count:o.length-r}),subtitle:$e("action.view_all",t),icon:"mdi:update",tone:"blue"}));let v=s.slice(0,r);for(let x of v){let L=x.level!==null?`${x.level}%`:$e("status.low_battery",t),T=x.areaName?`${L} \xB7 ${x.areaName}`:L;_.push(h({entityId:x.entityId,title:x.displayName,subtitle:T,icon:x.icon,tone:"red"}))}s.length>r&&_.push(h({navPath:"system_batteries",title:$e("action.more_batteries",t,{count:s.length-r}),subtitle:$e("action.view_all",t),icon:"mdi:battery-alert",tone:"red"}));let S=l.slice(0,r);for(let x of S){let L=x.areaName?`${$e("status.unavailable",t)} \xB7 ${x.areaName}`:$e("status.unavailable",t);_.push(h({entityId:x.entityId,title:x.displayName,subtitle:L,icon:x.icon,tone:"orange",showAlertDot:!0}))}l.length>r&&_.push(h({navPath:"system_unavailable",title:$e("action.more_unavailable",t,{count:l.length-r}),subtitle:$e("action.view_all",t),icon:"mdi:cloud-off-outline",tone:"orange"})),f=`<div class="health-grid">${_.join("")}</div>`}}let b=a&&(n!=="attention"||g>0)?`
          <div class="section-heading">
            <ha-icon icon="${ut(m)}"></ha-icon>
            <span>${ut(p)}</span>
            ${g>0?`<span class="heading-count">${g}</span>`:""}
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
        ${f}
      </div>
    `,this.shadowRoot.querySelectorAll("ha-card.health-tile").forEach(y=>{let _=y.getAttribute("data-entity-id"),w=y.getAttribute("data-nav-path"),v=()=>{w?Ac(w):_&&this._openMoreInfo(_)};y.addEventListener("click",v),y.addEventListener("keydown",S=>{(S.key==="Enter"||S.key===" ")&&(S.preventDefault(),v())})})}};customElements.get("mj-system-health-card")||customElements.define("mj-system-health-card",Mr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-system-health-card")||window.customCards.push({type:"mj-system-health-card",name:"MJ System health",description:"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health."});var Ar={en:{"card.name":"MJ Vehicle card","card.description":"Native-look vehicle card with battery bar, status badges, and quick controls.","status.home":"Home","status.away":"Away","status.charging":"Charging","status.plugged_in":"Plugged in","status.unplugged":"Unplugged","status.locked":"Locked","status.unlocked":"Unlocked","status.limit":"Limit {percent}%","status.target_range":"Target {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inside","status.outside":"{temp} outside","status.all_closed":"All closed","status.open_count":"{count} open","status.eta":"ETA {time}","status.eta_distance":"ETA {time} \xB7 {distance}","action.lock":"Lock","action.unlock":"Unlock","action.climate":"Climate","action.preheat":"Preheat","action.preheating":"Preheating","action.charge":"Charge","action.stop_charge":"Stop","action.trunk":"Trunk","action.wake":"Wake","toast.preheat_sent":"Preheat sent to {name}","toast.preheat_already_active":"{name} is already preheating","toast.charge_sent":"Charge command sent to {name}","toast.wake_sent":"Wake sent to {name}","editor.name":"Vehicle name","editor.battery_entity":"Battery sensor","editor.range_entity":"Range sensor","editor.lock_entity":"Lock entity","editor.climate_entity":"Climate entity","editor.navigation_path":"Navigation path (optional)"},da:{"card.name":"MJ Bilkort","card.description":"Bilkort i native stil med batteribj\xE6lke, statusm\xE6rker og hurtigknapper.","status.home":"Hjemme","status.away":"Ude","status.charging":"Lader","status.plugged_in":"Tilsluttet","status.unplugged":"Frakoblet","status.locked":"L\xE5st","status.unlocked":"Ul\xE5st","status.limit":"Gr\xE6nse {percent}%","status.target_range":"M\xE5l {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inde","status.outside":"{temp} ude","status.all_closed":"Alt lukket","status.open_count":"{count} \xE5bne","status.eta":"Ankomst {time}","status.eta_distance":"Ankomst {time} \xB7 {distance}","action.lock":"L\xE5s","action.unlock":"L\xE5s op","action.climate":"Klima","action.preheat":"Forvarm","action.preheating":"Forvarmer","action.charge":"Lad","action.stop_charge":"Stop","action.trunk":"Bagagerum","action.wake":"V\xE6k","toast.preheat_sent":"Forvarmning sendt til {name}","toast.preheat_already_active":"{name} forvarmer allerede","toast.charge_sent":"Opladning sendt til {name}","toast.wake_sent":"V\xE6k-kommando sendt til {name}","editor.name":"Bilnavn","editor.battery_entity":"Batterisensor","editor.range_entity":"R\xE6kkeviddesensor","editor.lock_entity":"L\xE5s-entitet","editor.climate_entity":"Klima-entitet","editor.navigation_path":"Navigationssti (valgfrit)"}};function Rc(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function we(i,e="en",t={}){let r=(Ar[e]||Ar.en)[i]??Ar.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Re(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function cn(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function ln(i,e,t=4e3){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function co(i,e){e&&(cn("light"),i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}function Dc(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function It(i,e){if(!e||!i?.states?.[e])return null;let t=i.states[e].state;if(t==="unknown"||t==="unavailable"||t===""||t===null)return null;let n=Number(t);return Number.isNaN(n)?null:n}function Oc(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function jc(i){let e=Math.round(i);if(e<=0)return"";let t=Math.floor(e/60),n=e%60;return t>0&&n>0?`${t}h ${n}m`:t>0?`${t}h`:`${n}m`}var Cr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._localPreheatUntilMs=0,this._holdTimerId=null,this._lastRenderSignature=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)}static getConfigForm(){return{schema:[{name:"name",selector:{text:{}}},{name:"battery_entity",selector:{entity:{domain:"sensor"}}},{name:"range_entity",selector:{entity:{domain:"sensor"}}},{name:"lock_entity",selector:{entity:{domain:"lock"}}},{name:"climate_entity",selector:{entity:{domain:"climate"}}},{name:"navigation_path",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return we(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{name:"Vehicle",icon:"mdi:car-electric"}}setConfig(e){this._config={name:"",icon:"mdi:car-electric",navigation_path:"",preheat_cooldown_minutes:15,...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 3}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=Rc(t,e),r=t.name||"Vehicle",a=Number(t.preheat_cooldown_minutes??15),o=It(e,t.battery_entity),s=o!==null?Math.max(0,Math.min(100,Math.round(o))):null,l=It(e,t.range_entity),d=e?.states?.[t.range_entity]?.attributes?.unit_of_measurement||"km",c=l!==null?`${Math.round(l)} ${d}`:"",h=It(e,t.charge_limit_entity),u=h!==null?Math.max(0,Math.min(100,Math.round(h))):null,p=It(e,t.charge_limit_min_entity),m=p!==null?Math.max(0,Math.min(100,Math.round(p))):null,g=t.charging_entity?e?.states?.[t.charging_entity]?.state:null,f=g==="on"||String(g||"").toLowerCase()==="charging",b=t.plug_entity?e?.states?.[t.plug_entity]?.state:null,y=f||b==="on"||String(b||"").toLowerCase()==="plugged"||String(b||"").toLowerCase()==="connected",_=It(e,t.charge_power_entity),w=e?.states?.[t.charge_power_entity]?.attributes?.unit_of_measurement||"kW",v=It(e,t.charge_time_entity),S=t.location_entity?e?.states?.[t.location_entity]?.state:null,x="";S&&S!=="unknown"&&S!=="unavailable"&&(S==="home"?x=we("status.home",n):S==="not_home"?x=we("status.away",n):x=S);let L=t.lock_entity?e?.states?.[t.lock_entity]?.state:null,T=L==="unlocked",k=L==="locked",M=t.climate_entity?e?.states?.[t.climate_entity]?.state:null,P=!!(M&&!["off","unavailable","unknown"].includes(M)),E=!!(t.hvac_entity&&e?.states?.[t.hvac_entity]?.state==="on"),I=t.preheat_button_entity?e?.states?.[t.preheat_button_entity]?.state:null,O=E||Date.now()<this._localPreheatUntilMs||Oc(I,a),R=It(e,t.inside_temp_entity),q=e?.states?.[t.inside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",H=R!==null?`${Number(R.toFixed(1))} ${q}`:"",J=It(e,t.outside_temp_entity),Q=e?.states?.[t.outside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",U=J!==null?`${Number(J.toFixed(1))} ${Q}`:"",K=It(e,t.mileage_entity),ue=e?.states?.[t.mileage_entity]?.attributes?.unit_of_measurement||"km",B=K!==null?`${Math.round(K).toLocaleString()} ${ue}`:"",C=[];if(t.show_details){H&&C.push({icon:"mdi:thermometer",text:we("status.inside",n,{temp:H}),tone:"neutral",entityId:t.inside_temp_entity}),U&&C.push({icon:"mdi:weather-partly-cloudy",text:we("status.outside",n,{temp:U}),tone:"neutral",entityId:t.outside_temp_entity}),B&&C.push({icon:"mdi:counter",text:B,tone:"neutral",entityId:t.mileage_entity});let A=Array.isArray(t.doors_windows_entities)?t.doors_windows_entities.filter(D=>!!e?.states?.[D]):[];if(A.length>0){let D=A.filter(j=>e.states[j]?.state==="on");C.push({icon:D.length>0?"mdi:car-door-lock-open":"mdi:car-door-lock",text:D.length>0?we("status.open_count",n,{count:D.length}):we("status.all_closed",n),tone:D.length>0?"red":"green",entityId:D[0]||A[0]})}}let X=t.charge_switch_entity?e?.states?.[t.charge_switch_entity]?.state:null,te=t.trunk_entity?e?.states?.[t.trunk_entity]?.state:null,le=te==="open"||te==="opening",ke="var(--primary-color, #03a9f4)",ve="rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";f?(ke="var(--success-color, #4caf50)",ve="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"):s!==null&&(s<=20?(ke="var(--error-color, #f44336)",ve="rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"):s<=45?(ke="var(--warning-color, #ff9800)",ve="rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"):(ke="var(--success-color, #4caf50)",ve="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"));let z=[];if(t.lock_entity&&e?.states?.[t.lock_entity]&&z.push({id:"lock",entityId:t.lock_entity,label:we(T?"action.lock":"action.unlock",n),icon:T?"mdi:lock-open-variant-outline":"mdi:lock-outline",active:T,tone:T?"orange":"neutral",run:()=>{e.callService("lock",T?"lock":"unlock",{entity_id:t.lock_entity})}}),t.climate_entity&&e?.states?.[t.climate_entity]?z.push({id:"climate",entityId:t.climate_entity,label:we("action.climate",n),icon:P?"mdi:fan":"mdi:air-conditioner",active:P,tone:"blue",run:()=>{e.callService("climate",P?"turn_off":"turn_on",{entity_id:t.climate_entity})}}):t.preheat_button_entity&&e?.states?.[t.preheat_button_entity]&&z.push({id:"preheat",entityId:t.hvac_entity||t.preheat_button_entity,label:we(O?"action.preheating":"action.preheat",n),icon:O?"mdi:fan":"mdi:air-conditioner",active:O,tone:"blue",run:()=>{if(O){ln(this,we("toast.preheat_already_active",n,{name:r}),3e3);return}this._localPreheatUntilMs=Date.now()+a*60*1e3,e.callService("button","press",{entity_id:t.preheat_button_entity}),ln(this,we("toast.preheat_sent",n,{name:r}),4e3),this._lastRenderSignature="",this._render()}}),t.charge_switch_entity&&e?.states?.[t.charge_switch_entity]){let A=X==="on"||f;z.push({id:"charge",entityId:t.charge_switch_entity,label:we(A?"action.stop_charge":"action.charge",n),icon:A?"mdi:ev-station":"mdi:lightning-bolt-outline",active:A,tone:"green",run:()=>{e.callService("switch",A?"turn_off":"turn_on",{entity_id:t.charge_switch_entity})}})}else t.charge_button_entity&&e?.states?.[t.charge_button_entity]&&z.push({id:"charge_btn",entityId:t.charging_entity||t.charge_button_entity,label:we("action.charge",n),icon:"mdi:lightning-bolt-outline",active:f,tone:"green",run:()=>{e.callService("button","press",{entity_id:t.charge_button_entity}),ln(this,we("toast.charge_sent",n,{name:r}),3500)}});z.length<4&&t.trunk_entity&&e?.states?.[t.trunk_entity]?z.push({id:"trunk",entityId:t.trunk_entity,label:we("action.trunk",n),icon:"mdi:car-back",active:le,tone:"primary",run:()=>{e.callService("cover",le?"close_cover":"open_cover",{entity_id:t.trunk_entity})}}):z.length<4&&t.wake_button_entity&&e?.states?.[t.wake_button_entity]&&z.push({id:"wake",entityId:t.wake_button_entity,label:we("action.wake",n),icon:"mdi:power-standby",active:!1,tone:"primary",run:()=>{e.callService("button","press",{entity_id:t.wake_button_entity}),ln(this,we("toast.wake_sent",n,{name:r}),3e3)}});let me=[];if(x&&me.push(x),f){let A=_!==null&&_>0?` ${Number(_.toFixed(1))} ${w}`:"";me.push(`${we("status.charging",n)}${A}`)}else y?me.push(we("status.plugged_in",n)):t.plug_entity&&me.push(we("status.unplugged",n));let ge="",ye=null;f&&v!==null&&v>0?(ge=jc(v),ye=t.charge_time_entity):m!==null&&u!==null?(ge=we("status.target_range",n,{min:m,max:u}),ye=t.charge_limit_entity):u!==null?(ge=we("status.limit",n,{percent:u}),ye=t.charge_limit_entity):m!==null&&(ge=we("status.min_limit",n,{percent:m}),ye=t.charge_limit_min_entity);let he="";if(t.location_entity&&e?.states?.[t.location_entity]&&e.states[t.location_entity].state!=="home"&&t.time_to_arrival_entity&&e?.states?.[t.time_to_arrival_entity]){let A=e.states[t.time_to_arrival_entity].state;if(A&&!["unknown","unavailable","none",""].includes(String(A).toLowerCase())){let D=new Date(A),j=D.getTime(),Z=Date.now();if(!Number.isNaN(j)&&j>Z&&j-Z<=6*60*60*1e3){let pe=`${String(D.getHours()).padStart(2,"0")}:${String(D.getMinutes()).padStart(2,"0")}`,be="";if(t.distance_to_arrival_entity&&e?.states?.[t.distance_to_arrival_entity]){let Y=Number(e.states[t.distance_to_arrival_entity].state),ie=e.states[t.distance_to_arrival_entity].attributes?.unit_of_measurement||"km";!Number.isNaN(Y)&&Y>0&&(be=`${Math.round(Y)} ${ie}`)}he=be?we("status.eta_distance",n,{time:pe,distance:be}):we("status.eta",n,{time:pe})}}}return{language:n,name:r,icon:t.icon||"mdi:car-electric",navigationPath:t.navigation_path||"",subtitle:me.join(" \xB7 "),subtitleEntity:t.location_entity||t.plug_entity||null,etaText:he,etaEntity:t.time_to_arrival_entity||null,clampedBattery:s,batteryEntity:t.battery_entity||null,rangeText:c,rangeEntity:t.range_entity||null,chargeLimit:u,chargeLimitMin:m,rightMetricText:ge,rightMetricEntity:ye,isCharging:f,chargingEntity:t.charging_entity||t.charge_power_entity||null,isLocked:k,isUnlocked:T,lockEntity:t.lock_entity||null,batteryColor:ke,batteryAccentBg:ve,detailChips:C,actions:z.slice(0,4)}}_computeSignature(){let e=this._collectSnapshot(),t=e.actions.map(r=>`${r.id}:${r.label}:${r.active?1:0}`).join(","),n=e.detailChips.map(r=>`${r.text}:${r.tone}`).join(",");return`${e.language}|${e.name}|${e.subtitle}|${e.etaText}|${e.clampedBattery}|${e.rangeText}|${e.chargeLimitMin}|${e.chargeLimit}|${e.rightMetricText}|${e.isLocked}|${e.isUnlocked}|${n}|${t}`}_render(){if(!this.shadowRoot)return;let e=this._collectSnapshot(),t=!e.navigationPath,n="";e.etaText?n=`<button type="button" class="status-pill indigo" data-more-info="${Re(e.etaEntity||"")}"><ha-icon icon="mdi:navigation-variant"></ha-icon>${Re(e.etaText)}</button>`:e.isCharging?n=`<button type="button" class="status-pill green" data-more-info="${Re(e.chargingEntity||"")}"><ha-icon icon="mdi:lightning-bolt"></ha-icon>${Re(we("status.charging",e.language))}</button>`:e.isUnlocked?n=`<button type="button" class="status-pill orange" data-more-info="${Re(e.lockEntity||"")}"><ha-icon icon="mdi:lock-open-variant"></ha-icon>${Re(we("status.unlocked",e.language))}</button>`:e.isLocked&&(n=`<button type="button" class="status-pill neutral" data-more-info="${Re(e.lockEntity||"")}"><ha-icon icon="mdi:lock"></ha-icon>${Re(we("status.locked",e.language))}</button>`);let r=e.navigationPath?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"",a=e.clampedBattery!==null||e.rangeText?`
          <div class="battery-block ${e.navigationPath?"clickable":""}">
            <div class="battery-metrics">
              <div class="battery-primary">
                ${e.clampedBattery!==null?`<span class="battery-pct ${t&&e.batteryEntity?"tappable-metric":""}" ${t&&e.batteryEntity?`data-more-info="${Re(e.batteryEntity)}"`:""}>${e.clampedBattery}%</span>`:""}
                ${e.rangeText?`<span class="battery-range ${t&&e.rangeEntity?"tappable-metric":""}" ${t&&e.rangeEntity?`data-more-info="${Re(e.rangeEntity)}"`:""}>${Re(e.rangeText)}</span>`:""}
              </div>
              ${e.rightMetricText?`<span class="battery-meta ${t&&e.rightMetricEntity?"tappable-metric":""}" ${t&&e.rightMetricEntity?`data-more-info="${Re(e.rightMetricEntity)}"`:""}>${Re(e.rightMetricText)}</span>`:""}
            </div>
            ${e.clampedBattery!==null?`
                  <div class="battery-track ${t&&e.batteryEntity?"tappable-metric":""}" ${t&&e.batteryEntity?`data-more-info="${Re(e.batteryEntity)}"`:""}>
                    <div class="battery-fill" style="width: ${e.clampedBattery}%; background: ${e.batteryColor};"></div>
                    ${e.chargeLimitMin!==null?`<div class="limit-tick limit-tick-min" style="left: ${e.chargeLimitMin}%;"></div>`:""}
                    ${e.chargeLimit!==null?`<div class="limit-tick" style="left: ${e.chargeLimit}%;"></div>`:""}
                  </div>
                `:""}
          </div>
        `:"",o=e.detailChips.length>0?`
          <div class="detail-strip">
            ${e.detailChips.map(l=>`
                  <button
                    type="button"
                    class="detail-chip tone-${l.tone}"
                    data-more-info="${Re(l.entityId||"")}"
                  >
                    <ha-icon icon="${Re(l.icon)}"></ha-icon>
                    <span>${Re(l.text)}</span>
                  </button>
                `).join("")}
          </div>
        `:"",s=e.actions.length>0?`
          <div class="actions-grid" style="grid-template-columns: repeat(${e.actions.length}, minmax(0, 1fr));">
            ${e.actions.map((l,d)=>`
                  <button
                    type="button"
                    class="action-btn tone-${l.tone} ${l.active?"active":""}"
                    data-action-index="${d}"
                  >
                    <ha-icon icon="${Re(l.icon)}"></ha-icon>
                    <span>${Re(l.label)}</span>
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
          background: rgba(63, 81, 181, 0.2);
          color: #7986cb;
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
        <div class="header-row ${e.navigationPath?"clickable":""}" id="vehicle-header">
          <div class="identity">
            <span class="vehicle-badge" style="background: ${e.batteryAccentBg}; color: ${e.batteryColor};">
              <ha-icon icon="${Re(e.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${Re(e.name)}</span>
              ${e.subtitle?`<span class="vehicle-subtitle ${t&&e.subtitleEntity?"tappable-metric":""}" ${t&&e.subtitleEntity?`data-more-info="${Re(e.subtitleEntity)}"`:""}>${Re(e.subtitle)}</span>`:""}
            </div>
          </div>
          <div class="header-right">
            ${n}
            ${r}
          </div>
        </div>
        ${a}
        ${o}
        ${s}
      </ha-card>
    `,this.shadowRoot.querySelectorAll("[data-more-info]").forEach(l=>{let d=l.getAttribute("data-more-info");d&&l.addEventListener("click",c=>{c.stopPropagation(),co(this,d)})}),e.navigationPath){let l=this.shadowRoot.getElementById("vehicle-header"),d=this.shadowRoot.querySelector(".battery-block"),c=()=>{cn("light"),Dc(e.navigationPath)};l&&l.addEventListener("click",c),d&&d.addEventListener("click",c)}this.shadowRoot.querySelectorAll(".action-btn").forEach(l=>{let d=Number(l.getAttribute("data-action-index")),c=e.actions[d];if(!c)return;let h=!1,u=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};l.addEventListener("pointerdown",p=>{p.button!==0||!c.entityId||(h=!1,u(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,h=!0,cn("medium"),co(this,c.entityId)},520))}),l.addEventListener("pointerup",u),l.addEventListener("pointercancel",u),l.addEventListener("pointerleave",u),l.addEventListener("contextmenu",p=>p.preventDefault()),l.addEventListener("click",p=>{if(p.stopPropagation(),h){h=!1;return}typeof c.run=="function"&&(cn("light"),c.run())})})}};customElements.get("mj-vehicle-card")||customElements.define("mj-vehicle-card",Cr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-vehicle-card")||window.customCards.push({type:"mj-vehicle-card",name:"MJ Vehicle card",description:"Native-look vehicle card with battery bar, status badges, clickable more-info, and quick controls.",preview:!0});var un={en:{"card.name":"MJ Weather","card.description":"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.","editor.entity":"Weather entity (optional, auto-discovered)","editor.mode":"Display mode","weather.empty":"No weather entity found.","weather.feels_like":"Feels like {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Now","weather.today":"Today","weather.hourly":"Hourly forecast","weather.daily":"7-day forecast","weather.loading_forecast":"Loading forecast...","weather.no_forecast":"Forecast unavailable","weather.details":"Conditions","weather.wind":"Wind","weather.gust":"Gusts {value}","weather.humidity":"Humidity","weather.dew_point":"Dew point {value}","weather.pressure":"Pressure","weather.clouds":"Cloud cover","weather.uv":"UV index","weather.visibility":"Visibility","weather.precipitation":"Precipitation","weather.feels_like_label":"Feels like","weather.measured_outside":"Measured outside","weather.alert_title":"Weather alert","weather.my_location":"My location","weather.alert_level_yellow":"Yellow warning","weather.alert_level_orange":"Orange warning","weather.alert_level_red":"Red warning","weather.alert_impacts":"Possible impacts","weather.alert_instruction":"Recommended action","weather.alert_details":"Sensor details","weather.alert_until":"Until {time}","weather.tomorrow":"Tomorrow","scale.uv_low":"Low","scale.uv_moderate":"Moderate","scale.uv_high":"High","scale.uv_very_high":"Very high","scale.uv_extreme":"Extreme","scale.pressure_low":"Low","scale.pressure_normal":"Normal","scale.pressure_high":"High","scale.clouds_clear":"Clear","scale.clouds_few":"Mostly clear","scale.clouds_partly":"Partly cloudy","scale.clouds_overcast":"Overcast","scale.wind_calm":"Calm","scale.wind_light":"Light breeze","scale.wind_gentle":"Gentle breeze","scale.wind_moderate":"Moderate wind","scale.wind_fresh":"Fresh wind","scale.wind_strong":"Strong wind","scale.wind_gale":"Gale","scale.rain_chance":"{percent}% chance","sun.title":"Sun","sun.daylight":"Daylight","sun.elevation":"Elevation","sun.azimuth":"Azimuth","sun.dawn":"Dawn","sun.sunrise":"Sunrise","sun.noon":"Solar noon","sun.sunset":"Sunset","sun.dusk":"Dusk","sun.until_sunset":"Sunset in {duration}","sun.until_sunrise":"Sunrise in {duration}","sun.above_horizon":"Above horizon","sun.below_horizon":"Below horizon","sun.midnight_sun":"Midnight sun","sun.polar_night":"Polar night","moon.title":"Moon","moon.illumination":"{percent}% lit","moon.age":"Day {days} of 29.5","moon.next_full":"Next full moon","moon.next_new":"Next new moon","moon.in_days":"in {days} d","moon.tomorrow":"tomorrow","moon.today":"today","moon.phase.new_moon":"New moon","moon.phase.waxing_crescent":"Waxing crescent","moon.phase.first_quarter":"First quarter","moon.phase.waxing_gibbous":"Waxing gibbous","moon.phase.full_moon":"Full moon","moon.phase.waning_gibbous":"Waning gibbous","moon.phase.last_quarter":"Last quarter","moon.phase.waning_crescent":"Waning crescent","cond.clear-night":"Clear night","cond.cloudy":"Cloudy","cond.exceptional":"Exceptional","cond.fog":"Fog","cond.hail":"Hail","cond.lightning":"Lightning","cond.lightning-rainy":"Thunderstorm","cond.partlycloudy":"Partly cloudy","cond.pouring":"Heavy rain","cond.rainy":"Rainy","cond.snowy":"Snowy","cond.snowy-rainy":"Sleet","cond.sunny":"Sunny","cond.windy":"Windy","cond.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Vejr","card.description":"Vejroversigt i native stil med timekurve, 7-dages temperatur-bars, solbue og pr\xE6cise m\xE5nefaser.","editor.entity":"Vejrentitet (valgfri, findes automatisk)","editor.mode":"Visningstilstand","weather.empty":"Ingen vejrentitet fundet.","weather.feels_like":"F\xF8les som {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Nu","weather.today":"I dag","weather.hourly":"Time for time","weather.daily":"7-dages prognose","weather.loading_forecast":"Henter prognose...","weather.no_forecast":"Prognose ikke tilg\xE6ngelig","weather.details":"Vejrforhold","weather.wind":"Vind","weather.gust":"Vindst\xF8d {value}","weather.humidity":"Luftfugtighed","weather.dew_point":"Dugpunkt {value}","weather.pressure":"Lufttryk","weather.clouds":"Skyd\xE6kke","weather.uv":"UV-indeks","weather.visibility":"Sigtbarhed","weather.precipitation":"Nedb\xF8r","weather.feels_like_label":"F\xF8les som","weather.measured_outside":"M\xE5lt udend\xF8rs","weather.alert_title":"Vejrvarsel","weather.my_location":"Min position","weather.alert_level_yellow":"Gult varsel","weather.alert_level_orange":"Orange varsel","weather.alert_level_red":"R\xF8dt varsel","weather.alert_impacts":"Mulige konsekvenser","weather.alert_instruction":"Anbefalet handling","weather.alert_details":"Sensordetaljer","weather.alert_until":"Indtil {time}","weather.tomorrow":"I morgen","scale.uv_low":"Lav","scale.uv_moderate":"Moderat","scale.uv_high":"H\xF8j","scale.uv_very_high":"Meget h\xF8j","scale.uv_extreme":"Ekstrem","scale.pressure_low":"Lavt","scale.pressure_normal":"Normalt","scale.pressure_high":"H\xF8jt","scale.clouds_clear":"Klart","scale.clouds_few":"Let skyet","scale.clouds_partly":"Delvist skyet","scale.clouds_overcast":"Overskyet","scale.wind_calm":"Stille","scale.wind_light":"Svag vind","scale.wind_gentle":"Let vind","scale.wind_moderate":"J\xE6vn vind","scale.wind_fresh":"Frisk vind","scale.wind_strong":"H\xE5rd vind","scale.wind_gale":"Kuling","scale.rain_chance":"{percent}% risiko","sun.title":"Sol","sun.daylight":"Dagslys","sun.elevation":"Solh\xF8jde","sun.azimuth":"Retning","sun.dawn":"Daggry","sun.sunrise":"Solopgang","sun.noon":"Middag","sun.sunset":"Solnedgang","sun.dusk":"Skumring","sun.until_sunset":"Solnedgang om {duration}","sun.until_sunrise":"Solopgang om {duration}","sun.above_horizon":"Over horisonten","sun.below_horizon":"Under horisonten","sun.midnight_sun":"Midnatssol","sun.polar_night":"Polarnat","moon.title":"M\xE5ne","moon.illumination":"{percent}% belyst","moon.age":"Dag {days} af 29,5","moon.next_full":"N\xE6ste fuldm\xE5ne","moon.next_new":"N\xE6ste nym\xE5ne","moon.in_days":"om {days} d","moon.tomorrow":"i morgen","moon.today":"i dag","moon.phase.new_moon":"Nym\xE5ne","moon.phase.waxing_crescent":"Tiltagende m\xE5ne","moon.phase.first_quarter":"F\xF8rste kvarter","moon.phase.waxing_gibbous":"Tiltagende gibb\xF8s","moon.phase.full_moon":"Fuldm\xE5ne","moon.phase.waning_gibbous":"Aftagende gibb\xF8s","moon.phase.last_quarter":"Sidste kvarter","moon.phase.waning_crescent":"Aftagende m\xE5ne","cond.clear-night":"Klar nat","cond.cloudy":"Overskyet","cond.exceptional":"Us\xE6dvanligt","cond.fog":"T\xE5ge","cond.hail":"Hagl","cond.lightning":"Lyn","cond.lightning-rainy":"Tordenvejr","cond.partlycloudy":"Delvist skyet","cond.pouring":"Skybrud","cond.rainy":"Regn","cond.snowy":"Sne","cond.snowy-rainy":"Slud","cond.sunny":"Solskin","cond.windy":"Bl\xE6sende","cond.windy-variant":"Bl\xE6sende & skyet"}},Lr={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"},uo={sunny:{fg:"#ffb300",tint:"rgba(255, 179, 0, 0.16)",border:"rgba(255, 179, 0, 0.28)"},partlycloudy:{fg:"#42a5f5",tint:"rgba(66, 165, 245, 0.14)",border:"rgba(66, 165, 245, 0.26)"},cloudy:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},fog:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},rainy:{fg:"#29b6f6",tint:"rgba(41, 182, 246, 0.16)",border:"rgba(41, 182, 246, 0.28)"},pouring:{fg:"#1e88e5",tint:"rgba(30, 136, 229, 0.18)",border:"rgba(30, 136, 229, 0.3)"},"lightning-rainy":{fg:"#7e57c2",tint:"rgba(126, 87, 194, 0.18)",border:"rgba(126, 87, 194, 0.3)"},lightning:{fg:"#ab47bc",tint:"rgba(171, 71, 188, 0.16)",border:"rgba(171, 71, 188, 0.28)"},snowy:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"snowy-rainy":{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},hail:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"clear-night":{fg:"#5c6bc0",tint:"rgba(92, 107, 192, 0.18)",border:"rgba(92, 107, 192, 0.3)"},windy:{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"},"windy-variant":{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"}},Hc=["N","NE","E","SE","S","SW","W","NW"],Bc=["N","N\xD8","\xD8","S\xD8","S","SV","V","NV"],Fc=["outside","outdoor","garden","yard","backyard","patio","balcony","terrace","driveway","exterior","ude","udend\xF8rs","have","terrasse","altan","indk\xF8rsel"],zc=new Set(["wind_speed","wind_direction","precipitation","precipitation_intensity","atmospheric_pressure","irradiance"]),qc=29.530588861,ho=new Map,Vc=10*60*1e3;function Wc(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function G(i,e="en",t={}){let r=(un[e]||un.en)[i]??un.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function W(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ai(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Nt(i,e="\xB0C",t=0){let n=Number(i);return Number.isNaN(n)?"":`${t>0?n.toFixed(t):String(Math.round(n))}${e==="\xB0C"||e==="\xB0F"?"\xB0":` ${e}`}`}function Uc(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||null}catch{return null}}function Gc(i,e,t){if(!e||!i||Number.isNaN(i.getTime()))return"";let n=Uc();if(n&&n===e)return"";try{let r=t==="da"?"da-DK":"en-GB";return new Intl.DateTimeFormat(r,{timeZone:e,timeZoneName:"short"}).formatToParts(i).find(o=>o.type==="timeZoneName")?.value||""}catch{return""}}function $t(i,e=null){if(!i||Number.isNaN(i.getTime()))return"--:--";if(e)try{let r=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e}).formatToParts(i),a=r.find(s=>s.type==="hour")?.value,o=r.find(s=>s.type==="minute")?.value;if(a&&o)return`${a.padStart(2,"0")}:${o.padStart(2,"0")}`}catch{}let t=String(i.getHours()).padStart(2,"0"),n=String(i.getMinutes()).padStart(2,"0");return`${t}:${n}`}function Ir(i,e){let t=Math.max(0,Math.round(i)),n=Math.floor(t/60),r=t%60,a=e==="da"?"t":"h";return n<=0?`${r}m`:`${n}${a} ${String(r).padStart(2,"0")}m`}function dn(i,e){let t=Number(i);if(Number.isNaN(t))return"";let n=(t%360+360)%360,r=Math.round(n/45)%8;return(e==="da"?Bc:Hc)[r]}function Kc(i,e){let t=Number(i);if(Number.isNaN(t))return 0;let n=String(e||"km/h").toLowerCase();return n==="m/s"?t*3.6:n==="mph"?t*1.60934:n==="kn"||n==="kt"?t*1.852:t}function Yc(i,e,t){let n=Kc(i,e);return n<2?G("scale.wind_calm",t):n<12?G("scale.wind_light",t):n<20?G("scale.wind_gentle",t):n<29?G("scale.wind_moderate",t):n<39?G("scale.wind_fresh",t):n<50?G("scale.wind_strong",t):G("scale.wind_gale",t)}function Xc(i,e){let t=Number(i);return Number.isNaN(t)||t<3?{label:G("scale.uv_low",e),color:"#66bb6a"}:t<6?{label:G("scale.uv_moderate",e),color:"#ffb300"}:t<8?{label:G("scale.uv_high",e),color:"#ff9800"}:t<11?{label:G("scale.uv_very_high",e),color:"#f44336"}:{label:G("scale.uv_extreme",e),color:"#ab47bc"}}function Qc(i,e,t){let n=Number(i);if(Number.isNaN(n))return"";let r=String(e||"hPa").toLowerCase().includes("inhg")?n*33.8639:n;return r<1005?G("scale.pressure_low",t):r>1022?G("scale.pressure_high",t):G("scale.pressure_normal",t)}function Jc(i,e){let t=Number(i);return Number.isNaN(t)?"":t<15?G("scale.clouds_clear",e):t<45?G("scale.clouds_few",e):t<80?G("scale.clouds_partly",e):G("scale.clouds_overcast",e)}function Nr(i,e="\xB0C"){let t=Number(i);return Number.isNaN(t)?"#42a5f5":(String(e).includes("F")&&(t=(t-32)/1.8),t<=-2?"#4fc3f7":t<=3?"#29b6f6":t<=8?"#26c6da":t<=13?"#4db6ac":t<=18?"#66bb6a":t<=23?"#ffb300":t<=28?"#ff7043":"#ef5350")}function Zc(i,e,t,n){if(Number.isNaN(i))return null;let r=0;if(!Number.isNaN(e)){let a=String(t||"km/h").toLowerCase();a==="m/s"?r=e*3.6:a==="mph"?r=e*1.60934:a==="kn"||a==="kt"?r=e*1.852:r=e}if(i<=10&&r>4.8){let a=Math.pow(r,.16);return 13.12+.6215*i-11.37*a+.3965*i*a}if(i>=27&&!Number.isNaN(n)&&n>=40){let a=i*1.8+32,o=n;return(-42.379+2.04901523*a+10.14333127*o-.22475541*a*o-.00683783*a*a-.05481717*o*o+.00122874*a*a*o+85282e-8*a*o*o-199e-8*a*a*o*o-32)/1.8}return i}function Ci(i,e){let t=i+e,n=t/1236.85,r=n*n,a=r*n,o=a*n,s=245155009766e-5+qc*t+15437e-8*r-15e-8*a+73e-11*o,l=Math.PI/180,d=1-.002516*n-74e-7*r,c=(2.5534+29.1053567*t-14e-7*r-11e-8*a)*l,h=(201.5643+385.81693528*t+.0107582*r+1238e-8*a-58e-9*o)*l,u=(160.7108+390.67050284*t-.0016118*r-227e-8*a+11e-9*o)*l,p=(124.7746-1.56375588*t+.0020672*r+215e-8*a)*l,m=0;if(e===0)m=-.4072*Math.sin(h)+.17241*d*Math.sin(c)+.01608*Math.sin(2*h)+.01039*Math.sin(2*u)+.00739*d*Math.sin(h-c)-.00514*d*Math.sin(h+c)+.00208*d*d*Math.sin(2*c)-.00111*Math.sin(h-2*u)-57e-5*Math.sin(h+2*u)+56e-5*d*Math.sin(2*h+c)-42e-5*Math.sin(3*h)+42e-5*d*Math.sin(c+2*u)+38e-5*d*Math.sin(c-2*u)-24e-5*d*Math.sin(2*h-c)-17e-5*Math.sin(p);else if(e===.5)m=-.40614*Math.sin(h)+.17302*d*Math.sin(c)+.01614*Math.sin(2*h)+.01043*Math.sin(2*u)+.00734*d*Math.sin(h-c)-.00515*d*Math.sin(h+c)+.00209*d*d*Math.sin(2*c)-.00111*Math.sin(h-2*u)-57e-5*Math.sin(h+2*u)+56e-5*d*Math.sin(2*h+c)-42e-5*Math.sin(3*h)+42e-5*d*Math.sin(c+2*u)+38e-5*d*Math.sin(c-2*u)-24e-5*d*Math.sin(2*h-c)-17e-5*Math.sin(p);else{m=-.62801*Math.sin(h)+.17172*d*Math.sin(c)-.01183*d*Math.sin(h+c)+.00862*Math.sin(2*h)+.00804*Math.sin(2*u)+.00454*d*Math.sin(h-c)+.00204*d*d*Math.sin(2*c)-.0018*Math.sin(h-2*u)-7e-4*Math.sin(h+2*u)-4e-4*Math.sin(3*h);let f=.00306-38e-5*d*Math.cos(c)+26e-5*Math.cos(h)-2e-5*Math.cos(h-c)+2e-5*Math.cos(h+c)+2e-5*Math.cos(2*u);m+=e===.25?f:-f}s+=m;let g=(s-24405875e-1)*864e5-69e3;return new Date(g)}function ed(i=new Date){let e=i.getTime(),t=i.getUTCFullYear()+(i.getUTCMonth()+i.getUTCDate()/31)/12,n=Math.floor((t-2e3)*12.3685),r=p=>{for(let m=n-2;m<=n+3;m+=1){let g=Ci(m,p);if(g.getTime()>e)return g}return Ci(n+1,p)},a=Ci(n-2,0),o=Ci(n+2,0);for(let p=n-2;p<=n+3;p+=1){let m=Ci(p,0);if(m.getTime()<=e)a=m;else{o=m;break}}let s=r(.5),l=Math.max(1,o.getTime()-a.getTime()),d=Math.max(0,Math.min(1,(e-a.getTime())/l)),c=(e-a.getTime())/864e5,h=Math.round((1-Math.cos(d*2*Math.PI))/2*100),u="new_moon";return d<.03||d>=.97?u="new_moon":d<.22?u="waxing_crescent":d<.28?u="first_quarter":d<.47?u="waxing_gibbous":d<.53?u="full_moon":d<.72?u="waning_gibbous":d<.78?u="last_quarter":u="waning_crescent",{phaseFraction:d,ageDays:c,illuminationPercent:h,computedPhaseKey:u,nextFullMoon:s,nextNewMoon:o}}function td(i,e=48,t=!1){let o=i*2*Math.PI,s=Math.cos(o),l=Math.abs(s)*20,d=i<=.5,c="";if(i<=.01||i>=.99)c="";else if(i>=.49&&i<=.51)c='<circle cx="24" cy="24" r="20" fill="url(#mjMoonLit)" />';else if(d){let u=s>0?0:1;c=`<path d="M 24 4 A 20 20 0 0 1 24 44 A ${l.toFixed(2)} 20 0 0 ${u} 24 4 Z" fill="url(#mjMoonLit)" />`}else{let u=s>0?1:0;c=`<path d="M 24 4 A 20 20 0 0 0 24 44 A ${l.toFixed(2)} 20 0 0 ${u} 24 4 Z" fill="url(#mjMoonLit)" />`}let h=`
    ${c}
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
      ${t?`<g transform="translate(48, 0) scale(-1, 1)">${h}</g>`:h}
    </svg>
  `}function po(i,e,t,n=null){if(!i||Number.isNaN(i.getTime()))return{dateTime:"--",relative:""};let r=t==="da"?"da-DK":"en-GB",a="";try{a=i.toLocaleDateString(r,n?{day:"numeric",month:"short",timeZone:n}:{day:"numeric",month:"short"})}catch{a=i.toLocaleDateString(r,{day:"numeric",month:"short"})}let o=$t(i,n),s=Math.round((i.getTime()-e.getTime())/864e5),l="";return s<=0?l=G("moon.today",t):s===1?l=G("moon.tomorrow",t):l=G("moon.in_days",t,{days:s}),{dateTime:`${a} \xB7 ${o}`,relative:l}}var id=15,it=Math.PI/180,pi=180/Math.PI;function nd(i,e,t,n){let r=(t-i)*it,a=(n-e)*it,o=Math.sin(r/2),s=Math.sin(a/2),l=o*o+Math.cos(i*it)*Math.cos(t*it)*s*s;return 2*6371*Math.asin(Math.min(1,Math.sqrt(Math.max(0,l))))}function Ii(i){let t=(i/864e5+24405875e-1-2451545)/36525,n=((280.46646+t*(36000.76983+3032e-7*t))%360+360)%360,a=(357.52911+t*(35999.05029-1537e-7*t))*it,o=.016708634-t*(42037e-9+1267e-10*t),s=Math.sin(a)*(1.914602-t*(.004817+14e-6*t))+Math.sin(2*a)*(.019993-101e-6*t)+Math.sin(3*a)*289e-6,l=n+s,d=(125.04-1934.136*t)*it,c=(l-.00569-.00478*Math.sin(d))*it,u=(23+(26+(21.448-t*(46.815+t*(59e-5-.001813*t)))/60)/60+.00256*Math.cos(d))*it,p=Math.asin(Math.max(-1,Math.min(1,Math.sin(u)*Math.sin(c)))),m=Math.tan(u/2),g=m*m,f=n*it,b=4*pi*(g*Math.sin(2*f)-2*o*Math.sin(a)+4*o*g*Math.sin(a)*Math.cos(2*f)-.5*g*g*Math.sin(4*f)-1.25*o*o*Math.sin(2*a));return{declinationRad:p,equationOfTimeMinutes:b}}function rd(i,e,t){let{declinationRad:n,equationOfTimeMinutes:r}=Ii(i),a=new Date(i),l=((a.getUTCHours()*60+a.getUTCMinutes()+a.getUTCSeconds()/60+r+4*t)%1440+1440)%1440/4-180,d=l*it,c=e*it,h=Math.max(-1,Math.min(1,Math.sin(c)*Math.sin(n)+Math.cos(c)*Math.cos(n)*Math.cos(d))),u=Math.acos(h),p=90-u*pi,m=0;if(p>85)m=0;else if(p>5){let y=Math.tan(p*it);m=(58.1/y-.07/y**3+86e-6/y**5)/3600}else if(p>-.575)m=(1735+p*(-518.2+p*(103.4+p*(-12.79+p*.711))))/3600;else{let y=Math.tan(p*it);m=y!==0?-20.774/y/3600:0}let g=p+m,f=Math.sin(u),b=180;if(f>1e-6&&Math.abs(Math.cos(c))>1e-6){let y=Math.max(-1,Math.min(1,(Math.sin(c)*h-Math.sin(n))/(Math.cos(c)*f))),_=Math.acos(y)*pi;b=l>0?(_+180)%360:(540-_)%360}return{rawElevationDeg:p,elevationDeg:g,azimuthDeg:b,isAboveHorizon:p>=-.833}}function mo(i,e,t){let r=e*it,a=i;for(let d=0;d<2;d+=1){let{equationOfTimeMinutes:c}=Ii(a),u=Math.floor(a/864e5)*864e5+(720-4*t-c)*6e4;for(;u-i>864e5/2;)u-=864e5;for(;u-i<-864e5/2;)u+=864e5;a=u}let o=d=>{let c=d*it,h=f=>{let{declinationRad:b}=Ii(f),y=Math.cos(r)*Math.cos(b);return Math.abs(y)<1e-10?Math.sin(r)*Math.sin(b)>=Math.cos(c)?-2:2:(Math.cos(c)-Math.sin(r)*Math.sin(b))/y},u=h(a);if(u<-1)return{riseMs:null,setMs:null,polarState:"midnight_sun"};if(u>1)return{riseMs:null,setMs:null,polarState:"polar_night"};let p=Math.acos(u)*pi*4*6e4,m=a-p,g=a+p;for(let f=0;f<2;f+=1){let b=h(m);if(b>=-1&&b<=1){let{equationOfTimeMinutes:_}=Ii(m),v=Math.floor(a/864e5)*864e5+(720-4*t-_)*6e4;for(;v-a>864e5/2;)v-=864e5;for(;v-a<-864e5/2;)v+=864e5;m=v-Math.acos(b)*pi*4*6e4}let y=h(g);if(y>=-1&&y<=1){let{equationOfTimeMinutes:_}=Ii(g),v=Math.floor(a/864e5)*864e5+(720-4*t-_)*6e4;for(;v-a>864e5/2;)v-=864e5;for(;v-a<-864e5/2;)v+=864e5;g=v+Math.acos(y)*pi*4*6e4}}return{riseMs:m,setMs:g,polarState:"normal"}},s=o(90.833),l=o(96);return{solarNoonMs:a,riseMs:s.riseMs,setMs:s.setMs,dawnMs:l.riseMs,duskMs:l.setMs,polarState:s.polarState}}function go(i,e,t=new Date){let n=t.getTime(),r=864e5,a=e/15*36e5,s=Math.floor((n+a)/r)*r-a+r/2,l=mo(s,i,e),d=mo(s+r,i,e),c=rd(n,i,e);if(l.polarState==="midnight_sun"){let w=Math.max(0,Math.min(1,((n-(l.solarNoonMs-r/2))%r+r)%r/r));return{entityId:null,isComputed:!0,polarState:"midnight_sun",isAboveHorizon:!0,isPreDawn:!1,elevation:c.elevationDeg,azimuth:c.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:null,nextDusk:null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:1440,dayProgress:w,minutesToTransition:null}}if(l.polarState==="polar_night")return{entityId:null,isComputed:!0,polarState:"polar_night",isAboveHorizon:!1,isPreDawn:n<l.solarNoonMs,elevation:c.elevationDeg,azimuth:c.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:0,dayProgress:0,minutesToTransition:null};let h=l.riseMs!==null?new Date(l.riseMs):null,u=l.setMs!==null?new Date(l.setMs):null,p=h&&u?n>=h.getTime()&&n<u.getTime():c.isAboveHorizon,m=!!(h&&n<h.getTime()),g=h&&n<h.getTime()?h:d.riseMs!==null?new Date(d.riseMs):h,f=u&&n<u.getTime()?u:d.setMs!==null?new Date(d.setMs):u,b=null,y=p?.5:0;if(h&&u&&u.getTime()>h.getTime()){let w=u.getTime()-h.getTime();b=Math.round(w/6e4),p?y=Math.max(0,Math.min(1,(n-h.getTime())/w)):y=m?0:1}let _=p?f?f.getTime()-n:null:g?g.getTime()-n:null;return{entityId:null,isComputed:!0,polarState:"normal",isAboveHorizon:p,isPreDawn:m,elevation:c.elevationDeg,azimuth:c.azimuthDeg,todayRise:h,todaySet:u,nextRising:g,nextSetting:f,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:b,dayProgress:y,minutesToTransition:_!==null?Math.max(0,Math.round(_/6e4)):null}}function fo(i,e=new Date){let t=i?.states?.["sun.sun"];if(!t)return null;let n=t.attributes||{},r=t.state==="above_horizon",a=Number(n.elevation),o=Number(n.azimuth),s=v=>{if(!v)return null;let S=new Date(v);return Number.isNaN(S.getTime())?null:S},l=s(n.next_rising),d=s(n.next_setting),c=s(n.next_dawn),h=s(n.next_dusk),u=s(n.next_noon),p=e.getTime(),m=l,g=d,f=864e5;l&&d&&(r?(g=d,m=new Date(l.getTime()-f)):l.getTime()<d.getTime()?(m=l,g=d):(m=new Date(l.getTime()-f),g=d));let b=null,y=r?.5:0;if(m&&g&&g.getTime()>m.getTime()){let v=g.getTime()-m.getTime();b=Math.round(v/6e4),r?y=Math.max(0,Math.min(1,(p-m.getTime())/v)):y=p<m.getTime()?0:1}let _=r?d?d.getTime()-p:null:l?l.getTime()-p:null,w=!!(!r&&(u?u.getTime()-p<12*36e5:m&&p<m.getTime()));return{entityId:"sun.sun",isComputed:!1,polarState:"normal",isAboveHorizon:r,isPreDawn:w,elevation:Number.isNaN(a)?null:a,azimuth:Number.isNaN(o)?null:o,todayRise:m,todaySet:g,nextRising:l,nextSetting:d,nextDawn:c,nextDusk:h,nextNoon:u,daylightMinutes:b,dayProgress:y,minutesToTransition:_!==null?Math.max(0,Math.round(_/6e4)):null}}function ad(i,e,t=new Date){let n=e?.latitude!=null&&e?.longitude!=null;if(e?.isHome){let o=fo(i,t);return o||(n?go(e.latitude,e.longitude,t):null)}if(!n)return null;let r=i?.config?.latitude!=null?Number(i.config.latitude):i?.states?.["zone.home"]?.attributes?.latitude!=null?Number(i.states["zone.home"].attributes.latitude):null,a=i?.config?.longitude!=null?Number(i.config.longitude):i?.states?.["zone.home"]?.attributes?.longitude!=null?Number(i.states["zone.home"].attributes.longitude):null;if(r!==null&&a!==null&&Number.isFinite(r)&&Number.isFinite(a)&&nd(e.latitude,e.longitude,r,a)<=id){let o=fo(i,t);if(o)return o}return go(e.latitude,e.longitude,t)}function od(i,e=!1,t=null){let r=e?76:94,a=e?54:66,o=22,s=238,l=s-o,d=e?40:50,c=w=>{let v=o+w*l,S=a-Math.sin(w*Math.PI)*d;return{x:v,y:S}},h=36,u=[];for(let w=0;w<=h;w+=1)u.push(c(w/h));let p=u.map((w,v)=>`${v===0?"M":"L"} ${w.x.toFixed(1)} ${w.y.toFixed(1)}`).join(" "),m=`${p} L ${s} ${a} L ${o} ${a} Z`,g="",f=o,b=a+8;if(i.isAboveHorizon){let w=Math.max(.02,Math.min(.98,i.dayProgress)),v=c(w);f=v.x,b=v.y;let S=Math.max(2,Math.round(w*h)),x=[];for(let L=0;L<=S;L+=1)x.push(c(L/S*w));g=x.map((L,T)=>`${T===0?"M":"L"} ${L.x.toFixed(1)} ${L.y.toFixed(1)}`).join(" ")}else f=!!i.isPreDawn?o-6:s+6,b=a+10;let y=i.polarState==="midnight_sun"?"00:00":$t(i.todayRise||i.nextRising,t),_=i.polarState==="midnight_sun"?"24:00":$t(i.todaySet||i.nextSetting,t);return`
    <svg viewBox="0 0 260 ${r}" class="sun-arc-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mjSunArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(255, 179, 0, 0.28)" />
          <stop offset="100%" stop-color="rgba(255, 179, 0, 0.02)" />
        </linearGradient>
      </defs>
      <path d="${m}" fill="url(#mjSunArea)" />
      <line x1="8" y1="${a}" x2="252" y2="${a}" stroke="rgba(127, 127, 127, 0.3)" stroke-width="1" stroke-dasharray="3 3" />
      <path d="${p}" fill="none" stroke="rgba(255, 179, 0, 0.32)" stroke-width="2" stroke-linecap="round" />
      ${g?`<path d="${g}" fill="none" stroke="#ffb300" stroke-width="2.6" stroke-linecap="round" />`:""}
      <circle cx="${o}" cy="${a}" r="2.6" fill="rgba(255, 179, 0, 0.7)" />
      <circle cx="${s}" cy="${a}" r="2.6" fill="rgba(255, 138, 101, 0.7)" />
      ${i.isAboveHorizon?`
            <circle cx="${f.toFixed(1)}" cy="${b.toFixed(1)}" r="8.5" fill="rgba(255, 179, 0, 0.26)" />
            <circle cx="${f.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5" fill="#ffb300" stroke="#ffffff" stroke-width="1.4" />
          `:`
            <circle cx="${f.toFixed(1)}" cy="${b.toFixed(1)}" r="4" fill="#7986cb" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" />
          `}
      <text x="${o}" y="${r-2}" text-anchor="start" class="sun-svg-label">${W(y)}</text>
      <text x="${s}" y="${r-2}" text-anchor="end" class="sun-svg-label">${W(_)}</text>
    </svg>
  `}function Li(i,e,t){if(!i||Number.isNaN(i.getTime()))return"";let n=i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate(),r=$t(i);if(n)return r;let a=new Date(e.getFullYear(),e.getMonth(),e.getDate()+1);if(i.getFullYear()===a.getFullYear()&&i.getMonth()===a.getMonth()&&i.getDate()===a.getDate())return`${G("weather.tomorrow",t)} ${r}`;let s=t==="da"?"da-DK":"en-GB",l=i.toLocaleDateString(s,{weekday:"short"});return l=l.charAt(0).toUpperCase()+l.slice(1).replace(/\.$/,""),`${l} ${r}`}function sd(i,e,t){let n=new Date,r=i?new Date(i):null,a=e?new Date(e):null,o=r&&!Number.isNaN(r.getTime()),s=a&&!Number.isNaN(a.getTime());return o&&s?r.getTime()<=n.getTime()?G("weather.alert_until",t,{time:Li(a,n,t)}):`${Li(r,n,t)} \u2013 ${Li(a,n,t)}`:s?G("weather.alert_until",t,{time:Li(a,n,t)}):o?Li(r,n,t):""}function ld(i,e){if(!e)return!1;let t=i?.areas?.[e],n=t?.floor_id?i?.floors?.[t.floor_id]:null;return[t?.name||"",n?.name||""].map(a=>a.toLowerCase()).filter(Boolean).some(a=>Fc.some(o=>a.includes(o)))}function yo(i){for(let[e,t]of Object.entries(i?.entities||{}))if(t?.platform==="moon"&&!t.disabled_by&&!t.hidden_by&&i?.states?.[e])return e;for(let e of Object.keys(i?.states||{}))if(e.startsWith("sensor.")&&e.includes("moon_phase"))return e;return null}function cd(i,e){let t=new Set(e?.excluded_entities||[]),n=new Set(e?.excluded_labels||[]),r=new Set(e?.outdoor_entities||[]),a=new Set(e?.outdoor_area_ids||[]),o=String(e?.vehicle_label||"vehicle").toLowerCase(),s=[];for(let[l,d]of Object.entries(i?.states||{})){if(!l.startsWith("sensor.")||t.has(l))continue;let c=d?.state;if(!c||c==="unavailable"||c==="unknown")continue;let h=i.entities?.[l];if(h&&(h.hidden===!0||h.hidden_by!=null||h.disabled_by!=null))continue;let u=Vi(i,h?.device_id);if(u.some(v=>v.disabled_by!=null)||[...Array.isArray(h?.labels)?h.labels:[],...u.flatMap(v=>Array.isArray(v.labels)?v.labels:[])].some(v=>n.has(v)||String(v).toLowerCase()===o))continue;let m=String(h?.platform||"").toLowerCase(),g=l.toLowerCase();if(["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"].some(v=>m.includes(v)||g.includes(v))||m==="sun"||m==="moon"||m==="dynamic_weather")continue;let f=d?.attributes?.device_class||"",b=h?.area_id||u.find(v=>v.area_id)?.area_id||null,y=r.has(l)||b&&a.has(b),_=zc.has(f),w=(f==="temperature"||f==="humidity")&&(ld(i,b)||g.includes("outdoor")||g.includes("outside"));if(y||_||w){let v=d?.attributes?.unit_of_measurement||"",S=b&&i?.areas?.[b]?.name?i.areas[b].name:"",x=d?.attributes?.friendly_name||l;s.push({entityId:l,name:S&&!x.toLowerCase().includes(S.toLowerCase())?`${S} \xB7 ${x}`:x,value:v?`${c} ${v}`:c,deviceClass:f})}}return s.slice(0,6)}var Pr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hourlyForecast=[],this._dailyForecast=[],this._forecastLoading=!1,this._loadingCacheKey=null,this._selectedEntityId=null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds=new Set,this._lastSignature="",this._throttleTimer=null,this._overflowObservers=[]}static getConfigForm(){return{schema:[{name:"entity",selector:{entity:{domain:"weather"}}},{name:"mode",selector:{select:{mode:"dropdown",options:["full","compact"]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return G(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"full"}}setConfig(e){this._config={entity:"",home_weather_entity:null,locations:[],mode:"full",outdoor_entities:[],outdoor_area_ids:[],excluded_entities:[],excluded_labels:[],vehicle_label:"vehicle",...e||{}},this._lastSignature="",this._hass&&this.isConnected&&(this._ensureForecasts(),this._render(!0))}connectedCallback(){let e=this._config.mode==="compact"?"compact":"full",t=Ia(e);this._selectedEntityId=t||null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._lastSignature="",this._hass&&(this._ensureForecasts(),this._render(!1))}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._config.mode==="compact"&&La("full",1500),this._cleanupOverflowObservers()}set hass(e){if(this._hass=e,!!this.isConnected){if(this._ensureForecasts(),!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},350))}}getCardSize(){return this._config.mode==="compact"?6:10}getGridOptions(){return{columns:"full"}}_cleanupOverflowObservers(){for(let e of this._overflowObservers)e.disconnect();this._overflowObservers=[]}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let n=Math.max(0,e.scrollWidth-e.clientWidth),r=n>4;e.classList.toggle("has-more-left",r&&e.scrollLeft>4),e.classList.toggle("has-more-right",r&&e.scrollLeft<n-4)};if(e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"){let n=new ResizeObserver(t);n.observe(e),this._overflowObservers.push(n)}window.requestAnimationFrame(t)}_resolveLocationsModel(){if(!this._hass)return{locations:[],activeLocation:null};let e=Yt(this._hass,this._config),t=e.locations,n=null;if(this._selectedEntityId&&(n=t.find(r=>r.entityId===this._selectedEntityId)||null),!n&&this._config.entity&&(n=t.find(r=>r.entityId===this._config.entity)||null),n||(n=e.defaultLocation||t[0]||null),!n&&this._config.entity&&this._hass.states?.[this._config.entity]){let a=this._hass.states[this._config.entity].attributes||{};n={entityId:this._config.entity,name:a.friendly_name||this._config.entity,configName:null,isDynamic:!1,isCurrentUserDynamic:!1,isHome:!0,includeOutdoorSensors:!0,regionCode:String(a.region_code||""),regionName:String(a.region_name||""),latitude:a.latitude!=null?Number(a.latitude):null,longitude:a.longitude!=null?Number(a.longitude):null,activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1}}return{locations:t,activeLocation:n}}_getForecastCacheKey(e){if(!e?.entityId)return null;let t=this._hass?.states?.[e.entityId]?.attributes||{},n=t.latitude,r=t.longitude;return n!=null&&r!=null&&!Number.isNaN(Number(n))&&!Number.isNaN(Number(r))?`${e.entityId}@${Number(n).toFixed(2)},${Number(r).toFixed(2)}`:e.entityId}async _ensureForecasts(){let{activeLocation:e}=this._resolveLocationsModel(),t=e?.entityId||null,n=this._getForecastCacheKey(e);if(!t||!n||!this._hass)return;let r=Date.now(),a=ho.get(n);if(a&&r-a.fetchedAt<Vc){(a.hourly!==this._hourlyForecast||a.daily!==this._dailyForecast||this._forecastLoading)&&(this._hourlyForecast=a.hourly,this._dailyForecast=a.daily,this._forecastLoading=!1,this._loadingCacheKey=null,this._render(!0));return}if(this._loadingCacheKey===n)return;this._loadingCacheKey=n,this._forecastLoading=!0;let o=async p=>{try{let m=await this._hass.callWS({type:"call_service",domain:"weather",service:"get_forecasts",service_data:{type:p},target:{entity_id:t},return_response:!0}),f=(m?.response??m)?.[t]?.forecast;return Array.isArray(f)?f:[]}catch{return[]}},[s,l]=await Promise.all([o("hourly"),o("daily")]),d=Array.isArray(this._hass?.states?.[t]?.attributes?.forecast)?this._hass.states[t].attributes.forecast:[],c=s.length>0?s:[],h=l.length>0?l:d;if(ho.set(n,{hourly:c,daily:h,fetchedAt:Date.now()}),this._getForecastCacheKey(this._resolveLocationsModel().activeLocation)!==n){this._loadingCacheKey===n&&(this._loadingCacheKey=null);return}this._hourlyForecast=c,this._dailyForecast=h,this._forecastLoading=!1,this._loadingCacheKey=null,this.isConnected&&this._render(!0)}_openMoreInfo(e){e&&(Ai("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_buildHourlySection(e,t,n,r,a,o,s=null){if(e.length===0)return`
        <ha-card class="section-card">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${W(G("weather.hourly",a))}</span>
          </div>
          <div class="empty-msg">
            ${W(this._forecastLoading?G("weather.loading_forecast",a):G("weather.no_forecast",a))}
          </div>
        </ha-card>
      `;let l=e.slice(0,24),d=l.map(E=>Number(E.temperature)).filter(E=>!Number.isNaN(E)),c=d.length?Math.min(...d):0,h=d.length?Math.max(...d):10,u=Math.max(2,h-c),p=l.map(E=>Math.max(0,Number(E.precipitation||0))),m=Math.max(1,...p),g=p.some(E=>E>0),f=58,b=l.length*f,y=56,_=10,v=y-_-10,S=l.map((E,I)=>{let O=Number(E.temperature),R=Number.isNaN(O)?.5:(O-c)/u;return{x:I*f+f/2,y:_+(1-R)*v}}),x="";for(let E=0;E<S.length;E+=1){let I=S[E];if(E===0)x=`M ${I.x.toFixed(1)} ${I.y.toFixed(1)}`;else{let O=S[E-1],R=(O.x+I.x)/2;x+=` C ${R.toFixed(1)} ${O.y.toFixed(1)}, ${R.toFixed(1)} ${I.y.toFixed(1)}, ${I.x.toFixed(1)} ${I.y.toFixed(1)}`}}let L=`${x} L ${S[S.length-1].x.toFixed(1)} ${y} L ${S[0].x.toFixed(1)} ${y} Z`,T=g?l.map((E,I)=>{let O=Math.max(0,Number(E.precipitation||0));if(O<=0)return"";let R=Math.max(4,O/m*20);return`<rect x="${(I*f+f/2-8).toFixed(1)}" y="${(y-R).toFixed(1)}" width="16" height="${R.toFixed(1)}" rx="3" fill="rgba(41, 182, 246, 0.35)" />`}).join(""):"",k=E=>{let I=G(`cond.${E?.condition||""}`,a),O=E?.wind_speed!=null?`${Number(E.wind_speed).toFixed(1)} ${r}${E.wind_bearing!=null?` ${dn(E.wind_bearing,a)}`:""}`:"",R=Number(E?.precipitation||0)>=.1?`${Number(E.precipitation).toFixed(1)} ${n}`:E?.precipitation_probability>=40?`${Math.round(E.precipitation_probability)}%`:"";return[I,R,O].filter(Boolean).join(" \xB7 ")},M=Math.max(0,Math.min(l.length-1,this._selectedHourIndex)),P=k(l[M]);return`
      <ha-card class="section-card">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${W(G("weather.hourly",a))}</span>
          </div>
          <span class="header-meta" id="hourly-meta">${W(P)}</span>
        </div>
        <div class="hourly-scroll" id="hourly-scroll">
          <div class="hourly-inner" style="width:${b}px;">
            <svg viewBox="0 0 ${b} ${y}" width="${b}" height="${y}" class="hourly-curve-svg" aria-hidden="true">
              <defs>
                <linearGradient id="mjTempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="rgba(66, 165, 245, 0.28)" />
                  <stop offset="100%" stop-color="rgba(66, 165, 245, 0.01)" />
                </linearGradient>
              </defs>
              ${T}
              <path d="${L}" fill="url(#mjTempGrad)" />
              <path d="${x}" fill="none" stroke="#42a5f5" stroke-width="2.2" stroke-linecap="round" />
              ${S.map((E,I)=>`
                    <circle
                      data-hour-dot-idx="${I}"
                      cx="${E.x.toFixed(1)}"
                      cy="${E.y.toFixed(1)}"
                      r="${I===M?"4.4":"2.4"}"
                      fill="${I===M?"#42a5f5":"var(--ha-card-background, var(--card-background-color))"}"
                      stroke="#42a5f5"
                      stroke-width="2"
                    />
                  `).join("")}
            </svg>
            <div class="hourly-strip">
              ${l.map((E,I)=>{let O=new Date(E.datetime),R=I===0?G("weather.now",a):$t(O,s),q=Lr[E.condition]||"mdi:weather-cloudy",H=Number(E.precipitation||0),J=Number(E.precipitation_probability||0),Q=H>=.1?`${H.toFixed(1)} ${n}`:J>=40?`${Math.round(J)}%`:"";return`
                    <button
                      type="button"
                      class="hour-pill ${I===M?"selected":""}"
                      data-hour-idx="${I}"
                      data-hour-meta="${W(k(E))}"
                    >
                      <span class="hour-time">${W(R)}</span>
                      <ha-icon class="hour-icon" icon="${q}"></ha-icon>
                      <span class="hour-temp">${W(Nt(E.temperature,t))}</span>
                      <span class="hour-precip">${W(Q)}</span>
                    </button>
                  `}).join("")}
            </div>
          </div>
        </div>
      </ha-card>
    `}_buildDailySection(e,t,n,r,a,o){if(e.length===0)return"";let s=e.slice(0,7),l=s.map(g=>Number(g.templow??g.temperature)).filter(g=>!Number.isNaN(g)),d=s.map(g=>Number(g.temperature)).filter(g=>!Number.isNaN(g)),c=l.length?Math.min(...l):0,h=d.length?Math.max(...d):15,u=Math.max(1,h-c),p=o==="da"?"da-DK":"en-GB",m=s.map((g,f)=>{let b=new Date(g.datetime),y=f===0?G("weather.today",o):b.toLocaleDateString(p,{weekday:"short"});y=y.charAt(0).toUpperCase()+y.slice(1).replace(/\.$/,"");let _=Lr[g.condition]||"mdi:weather-cloudy",w=G(`cond.${g.condition||""}`,o),v=Number(g.temperature),S=Number(g.templow??g.temperature),x=Math.max(0,Math.min(100,(S-c)/u*100)),L=Math.max(x+6,Math.min(100,(v-c)/u*100)),T=Math.max(6,L-x),k=Nr(S,n),M=Nr(v,n),P=Number(g.precipitation||0),E=Number(g.precipitation_probability||0),I=P>=.1?`${P.toFixed(1)} ${r}`:E>=40?`${Math.round(E)}%`:"",O="";f===0&&!Number.isNaN(t)&&(O=`<span class="range-now-dot" style="left:${Math.max(x,Math.min(L,(t-c)/u*100)).toFixed(1)}%;"></span>`);let R=[`<span class="daily-detail-chip"><ha-icon icon="${_}"></ha-icon><span>${W(w)}</span></span>`];if(P>=.1||E>=15){let H=[];P>=.1&&H.push(`${P.toFixed(1)} ${r}`),E>=15&&H.push(G("scale.rain_chance",o,{percent:Math.round(E)})),R.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-rainy"></ha-icon><span>${W(H.join(" \xB7 "))}</span></span>`)}if(g.wind_speed!=null){let H=g.wind_bearing!=null?` ${dn(g.wind_bearing,o)}`:"";R.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-windy"></ha-icon><span>${W(`${Number(g.wind_speed).toFixed(1)} ${a}${H}`)}</span></span>`)}g.humidity!=null&&R.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:water-percent"></ha-icon><span>${Math.round(Number(g.humidity))}%</span></span>`);let q=this._expandedDayIndex===f;return`
          <div class="daily-item ${q?"expanded":""}" data-day-item="${f}">
            <button type="button" class="daily-row" data-day-idx="${f}" aria-expanded="${q?"true":"false"}">
              <span class="daily-day">${W(y)}</span>
              <div class="daily-icon-col">
                <ha-icon icon="${_}"></ha-icon>
                <span class="daily-precip">${W(I)}</span>
              </div>
              <span class="daily-low">${W(Nt(S,n))}</span>
              <div class="daily-range-track">
                <div
                  class="daily-range-fill"
                  style="left:${x.toFixed(1)}%;width:${T.toFixed(1)}%;background:linear-gradient(90deg, ${k} 0%, ${M} 100%);"
                ></div>
                ${O}
              </div>
              <span class="daily-high">${W(Nt(v,n))}</span>
              <ha-icon class="daily-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
            <div class="daily-details">${R.join("")}</div>
          </div>
        `}).join("");return`
      <ha-card class="section-card">
        <div class="card-header">
          <ha-icon icon="mdi:calendar-week"></ha-icon>
          <span>${W(G("weather.daily",o))}</span>
        </div>
        <div class="daily-list">${m}</div>
      </ha-card>
    `}_buildSunCard(e,t,n,r=null){if(!e)return"";let a=e.polarState==="midnight_sun"?G("sun.midnight_sun",t):e.polarState==="polar_night"?G("sun.polar_night",t):e.minutesToTransition!==null?e.isAboveHorizon?G("sun.until_sunset",t,{duration:Ir(e.minutesToTransition,t)}):G("sun.until_sunrise",t,{duration:Ir(e.minutesToTransition,t)}):e.isAboveHorizon?G("sun.above_horizon",t):G("sun.below_horizon",t),o=Gc(new Date,r,t),s=e.daylightMinutes!==null?Ir(e.daylightMinutes,t):"--",l=n?`
        <div class="astro-foot-row">
          <span>${W(G("sun.daylight",t))}: <strong>${W(s)}</strong></span>
          ${e.elevation!==null?`<span>${e.elevation.toFixed(1)}\xB0</span>`:""}
        </div>
      `:`
        <div class="sun-schedule">
          <div class="sun-step">
            <span class="sun-step-label">${W(G("sun.dawn",t))}</span>
            <span class="sun-step-time">${W($t(e.nextDawn,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${W(G("sun.sunrise",t))}</span>
            <span class="sun-step-time">${W($t(e.todayRise||e.nextRising,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${W(G("sun.noon",t))}</span>
            <span class="sun-step-time">${W($t(e.nextNoon,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${W(G("sun.sunset",t))}</span>
            <span class="sun-step-time">${W($t(e.todaySet||e.nextSetting,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${W(G("sun.dusk",t))}</span>
            <span class="sun-step-time">${W($t(e.nextDusk,r))}</span>
          </div>
        </div>
        <div class="astro-foot-row">
          <span>${W(G("sun.daylight",t))}: <strong>${W(s)}</strong></span>
          ${e.elevation!==null?`<span>${W(G("sun.elevation",t))}: <strong>${e.elevation.toFixed(1)}\xB0</strong></span>`:""}
          ${e.azimuth!==null?`<span>${W(G("sun.azimuth",t))}: <strong>${Math.round(e.azimuth)}\xB0 ${W(dn(e.azimuth,t))}</strong></span>`:""}
        </div>
      `,d=!!e.entityId,c=o?`${G("sun.title",t)} \xB7 ${o}`:G("sun.title",t);return`
      <ha-card
        class="section-card astro-card ${d?"clickable":""}"
        ${d?`data-more-info="${W(e.entityId)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:weather-sunny" style="color:#ffb300;"></ha-icon>
            <span>${W(c)}</span>
          </div>
          <span class="header-meta">${W(a)}</span>
        </div>
        ${od(e,n,r)}
        ${l}
      </ha-card>
    `}_buildMoonCard(e,t,n,r){let a=new Date,o=yo(e),s=ed(a),l=o?e?.states?.[o]?.state:null,d=l&&un.en[`moon.phase.${l}`]?l:s.computedPhaseKey,c=G(`moon.phase.${d}`,n),h=t?.timezone||null,u=t?.latitude!=null&&Number(t.latitude)<0,p=po(s.nextFullMoon,a,n,h),m=po(s.nextNewMoon,a,n,h),g=n==="da"?s.ageDays.toFixed(1).replace(".",","):s.ageDays.toFixed(1);return`
      <ha-card
        class="section-card astro-card ${o?"clickable":""}"
        ${o?`data-more-info="${W(o)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:moon-waning-crescent" style="color:#f3d98b;"></ha-icon>
            <span>${W(G("moon.title",n))}</span>
          </div>
          <span class="header-meta">${W(G("moon.illumination",n,{percent:s.illuminationPercent}))}</span>
        </div>
        <div class="moon-main">
          ${td(s.phaseFraction,r?46:56,u)}
          <div class="moon-info">
            <div class="moon-phase-name">${W(c)}</div>
            <div class="moon-age">${W(G("moon.age",n,{days:g}))}</div>
          </div>
        </div>
        <div class="moon-events ${r?"compact":""}">
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-full" style="color:#f3d98b;"></ha-icon>
              <span>${W(G("moon.next_full",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${W(p.dateTime)}</strong>
              <span class="moon-rel">${W(p.relative)}</span>
            </span>
          </div>
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-new" style="color:var(--secondary-text-color);"></ha-icon>
              <span>${W(G("moon.next_new",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${W(m.dateTime)}</strong>
              <span class="moon-rel">${W(m.relative)}</span>
            </span>
          </div>
        </div>
      </ha-card>
    `}_buildLocationSwitcherHtml(e,t,n){return!Array.isArray(e)||e.length<=1?"":`
      <div class="location-switcher-scroll" id="location-switcher-scroll" role="tablist">
        <div class="location-switcher-strip">${e.map(a=>{let o=a.entityId===t,s=a.isCurrentUserDynamic&&!a.configName?G("weather.my_location",n):a.name,l=a.highestAlertRank>=2,d=l?Kt(a.highestAlertLevel):null;return`
          <button
            type="button"
            class="loc-chip ${o?"selected":""}"
            data-location-entity="${W(a.entityId)}"
            aria-pressed="${o?"true":"false"}"
          >
            ${a.isCurrentUserDynamic?'<ha-icon class="loc-chip-icon" icon="mdi:crosshairs-gps"></ha-icon>':""}
            <span class="loc-chip-label">${W(s)}</span>
            ${l&&d?`<span class="loc-alert-dot" style="background:${d.fg};" aria-hidden="true"></span>`:""}
          </button>
        `}).join("")}</div>
      </div>
    `}_buildAlertsHtml(e,t){return!Array.isArray(e)||e.length===0?"":`
      <div class="alerts-stack">
        ${e.map((n,r)=>{let a=String(n.id||`${n.entityId}:${r}`),o=Kt(n.level),s=Wi(n.type,n.level),l=G(`weather.alert_level_${n.level}`,t),d=sd(n.onset,n.expires,t),c=!!(n.description||n.impacts||n.instruction),h=this._expandedAlertIds.has(a),u=[l,d].filter(Boolean).join(" \xB7 ");return c?`
              <ha-card
                class="alert-banner expandable ${h?"expanded":""}"
                data-alert-card="${W(a)}"
                style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
              >
                <button
                  type="button"
                  class="alert-toggle-btn"
                  data-alert-toggle="${W(a)}"
                  aria-expanded="${h?"true":"false"}"
                >
                  <div class="alert-icon"><ha-icon icon="${W(s)}"></ha-icon></div>
                  <div class="alert-body">
                    <div class="alert-meta">${W(u)}</div>
                    <div class="alert-title">${W(n.headline||n.event)}</div>
                    ${n.description?`<div class="alert-preview">${W(n.description)}</div>`:""}
                  </div>
                  <ha-icon class="alert-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
                <div class="alert-expanded-body">
                  ${n.description?`<p class="alert-paragraph">${W(n.description)}</p>`:""}
                  ${n.impacts?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${W(G("weather.alert_impacts",t))}</div>
                          <p class="alert-paragraph">${W(n.impacts)}</p>
                        </div>
                      `:""}
                  ${n.instruction?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${W(G("weather.alert_instruction",t))}</div>
                          <p class="alert-paragraph">${W(n.instruction)}</p>
                        </div>
                      `:""}
                  <div class="alert-footer-actions">
                    <button
                      type="button"
                      class="alert-more-btn"
                      data-more-info="${W(n.entityId)}"
                    >
                      <ha-icon icon="mdi:information-outline"></ha-icon>
                      <span>${W(G("weather.alert_details",t))}</span>
                    </button>
                  </div>
                </div>
              </ha-card>
            `:`
                <ha-card
                  class="alert-banner clickable"
                  data-more-info="${W(n.entityId)}"
                  tabindex="0"
                  role="button"
                  style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
                >
                  <div class="alert-main-row">
                    <div class="alert-icon"><ha-icon icon="${W(s)}"></ha-icon></div>
                    <div class="alert-body">
                      <div class="alert-meta">${W(u)}</div>
                      <div class="alert-title">${W(n.headline||n.event)}</div>
                    </div>
                  </div>
                </ha-card>
              `}).join("")}
      </div>
    `}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=Wc(this._hass),{locations:n,activeLocation:r}=this._resolveLocationsModel(),a=r?.entityId||null,o=a?this._hass.states?.[a]:null;if(!o||!r){this.shadowRoot.innerHTML=`
        <ha-card style="padding:20px;text-align:center;color:var(--secondary-text-color);">
          ${W(G("weather.empty",t))}
        </ha-card>
      `;return}let s=this._config.mode==="compact",l=o.attributes||{},d=String(o.state||"cloudy"),c=Number(l.temperature),h=l.temperature_unit||"\xB0C",u=l.wind_speed_unit||"km/h",p=l.precipitation_unit||"mm",m=l.pressure_unit||"hPa",g=l.visibility_unit||"km",f=r.timezone||null,b=ad(this._hass,r),y=yo(this._hass),_=y?this._hass.states?.[y]?.state:"",w=r.includeOutdoorSensors?cd(this._hass,this._config):[],v=r.activeAlerts||[],S=Na(this._hass,r),x=null;if(l.uv_index!=null&&!Number.isNaN(Number(l.uv_index)))x=Number(l.uv_index);else if(r.uvEntityId&&this._hass.states?.[r.uvEntityId]){let Y=this._hass.states[r.uvEntityId].state,ie=Number(Y);Y!=="unavailable"&&Y!=="unknown"&&Y!==""&&!Number.isNaN(ie)&&Number.isFinite(ie)&&(x=ie)}let L=b?`${b.isComputed?"C":"E"}:${b.polarState}:${b.isAboveHorizon?1:0}:${b.elevation!=null?Math.round(b.elevation*2):""}:${b.minutesToTransition??""}`:"none",T=r.latitude!=null&&r.longitude!=null?`${r.latitude.toFixed(3)},${r.longitude.toFixed(3)}`:"",k=[t,this._config.mode,a,S,T,f||"",n.map(Y=>`${Y.entityId}:${Y.name}:${Y.highestAlertLevel}`).join(","),d,l.temperature,l.humidity,l.wind_speed,l.wind_bearing,l.pressure,l.cloud_coverage,x,L,_,this._hourlyForecast.length,this._dailyForecast.length,this._forecastLoading?1:0,w.map(Y=>`${Y.entityId}:${Y.value}`).join(","),v.map(Y=>`${Y.id}:${Y.level}:${Y.headline}:${Y.expires||""}`).join(",")].join("|");if(!e&&k===this._lastSignature)return;this._lastSignature=k;let M=this.shadowRoot.getElementById("hourly-scroll")?.scrollLeft||0,P=this.shadowRoot.getElementById("location-switcher-scroll")?.scrollLeft||0;this._cleanupOverflowObservers();let E=uo[d]||uo.partlycloudy,I=Lr[d]||"mdi:weather-partly-cloudy",O=G(`cond.${d}`,t),R=l.apparent_temperature!=null?Number(l.apparent_temperature):h==="\xB0C"?Zc(c,Number(l.wind_speed),u,Number(l.humidity)):null,q=R!==null&&!Number.isNaN(R)&&Math.abs(R-c)>=.8,H=this._dailyForecast[0]||null,J=H?.temperature!=null?Nt(H.temperature,h):"",Q=H?.templow!=null?Nt(H.templow,h):"",U=H?.precipitation!=null&&Number(H.precipitation)>0?`${Number(H.precipitation).toFixed(1)} ${p}`:"",K=l.wind_bearing!=null?Number(l.wind_bearing):null,ue=K!==null?dn(K,t):"",B=l.wind_speed!=null?`${Number(l.wind_speed).toFixed(1)} ${u}${ue?` \xB7 ${ue}`:""}`:"",C=s?`
        <div class="hero-pills">
          ${B?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-windy"></ha-icon>
                  <span>${W(B)}</span>
                </span>
              `:""}
          ${l.humidity!=null?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:water-percent"></ha-icon>
                  <span>${Math.round(Number(l.humidity))}%</span>
                </span>
              `:""}
          ${U?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-rainy"></ha-icon>
                  <span>${W(U)}</span>
                </span>
              `:l.pressure!=null?`
                  <span class="hero-pill">
                    <ha-icon icon="mdi:gauge"></ha-icon>
                    <span>${Math.round(Number(l.pressure))} ${W(m)}</span>
                  </span>
                `:""}
        </div>
      `:"",X=S?`
        <div class="hero-location">
          <ha-icon icon="${r.isCurrentUserDynamic?"mdi:crosshairs-gps":"mdi:map-marker-outline"}"></ha-icon>
          <span>${W(S)}</span>
        </div>
      `:"",te=`
      <ha-card
        class="hero-card clickable"
        data-more-info="${W(a)}"
        tabindex="0"
        role="button"
        style="--hero-fg:${E.fg};--hero-tint:${E.tint};--hero-border:${E.border};"
      >
        <div class="hero-top">
          <div class="hero-icon-box">
            <ha-icon icon="${I}"></ha-icon>
          </div>
          <div class="hero-temp-block">
            <div class="hero-temp">${W(Nt(c,h,1))}</div>
            <div class="hero-cond">${W(O)}</div>
            ${X}
          </div>
          <div class="hero-right">
            ${J&&Q?`<div class="hero-hl">${W(G("weather.high_low",t,{high:J,low:Q}))}</div>`:""}
            ${q?`<div class="hero-feels">${W(G("weather.feels_like",t,{temp:Nt(R,h)}))}</div>`:""}
          </div>
        </div>
        ${C}
      </ha-card>
    `,le="";if(!s){let Y=re=>w.find(Te=>Te.deviceClass===re)?.entityId||a,ie=[];if(l.wind_speed!=null){let re=K!==null?(K+180)%360:0,Te=Yc(l.wind_speed,u,t),Be=[ue?`${ue} \xB7 ${Te}`:Te,l.wind_gust_speed!=null?G("weather.gust",t,{value:`${Number(l.wind_gust_speed).toFixed(1)} ${u}`}):""].filter(Boolean);ie.push({label:G("weather.wind",t),value:`${Number(l.wind_speed).toFixed(1)} ${u}`,sub:Be[0]||"",icon:K!==null?"mdi:navigation":"mdi:weather-windy",iconRotate:K!==null?re:null,color:"#26a69a",targetEntityId:Y("wind_speed")})}if(l.humidity!=null&&ie.push({label:G("weather.humidity",t),value:`${Math.round(Number(l.humidity))}%`,sub:l.dew_point!=null?G("weather.dew_point",t,{value:Nt(l.dew_point,h,1)}):"",icon:"mdi:water-percent",color:"#29b6f6",targetEntityId:Y("humidity")}),l.pressure!=null&&ie.push({label:G("weather.pressure",t),value:`${Math.round(Number(l.pressure))} ${m}`,sub:Qc(l.pressure,m,t),icon:"mdi:gauge",color:"#7e57c2",targetEntityId:Y("atmospheric_pressure")}),l.cloud_coverage!=null&&ie.push({label:G("weather.clouds",t),value:`${Math.round(Number(l.cloud_coverage))}%`,sub:Jc(l.cloud_coverage,t),icon:"mdi:cloud-outline",color:"#90a4ae",targetEntityId:a}),x!=null){let re=Xc(x,t);ie.push({label:G("weather.uv",t),value:x.toFixed(1),sub:re.label,icon:"mdi:sun-wireless-outline",color:re.color,targetEntityId:r.uvEntityId||Y("uv_index")||a})}l.visibility!=null&&ie.push({label:G("weather.visibility",t),value:`${Number(l.visibility).toFixed(1)} ${g}`,sub:"",icon:"mdi:eye-outline",color:"#42a5f5",targetEntityId:a}),q&&ie.push({label:G("weather.feels_like_label",t),value:Nt(R,h,1),sub:"",icon:"mdi:thermometer",color:Nr(R,h),targetEntityId:a}),U&&ie.push({label:G("weather.precipitation",t),value:U,sub:G("weather.today",t),icon:"mdi:weather-rainy",color:"#29b6f6",targetEntityId:Y("precipitation")}),ie.length>0&&(le=`
          <div class="metrics-grid">
            ${ie.map(re=>`
                  <ha-card
                    class="metric-tile clickable"
                    data-more-info="${W(re.targetEntityId||a)}"
                    tabindex="0"
                    role="button"
                  >
                    <div class="metric-icon" style="color:${re.color};background:color-mix(in srgb, ${re.color} 16%, transparent);">
                      <ha-icon icon="${re.icon}" ${re.iconRotate!==null&&re.iconRotate!==void 0?`style="transform:rotate(${re.iconRotate}deg);"`:""}></ha-icon>
                    </div>
                    <div class="metric-body">
                      <div class="metric-label">${W(re.label)}</div>
                      <div class="metric-value">${W(re.value)}</div>
                      ${re.sub?`<div class="metric-sub">${W(re.sub)}</div>`:""}
                    </div>
                  </ha-card>
                `).join("")}
          </div>
        `)}let ke=this._buildLocationSwitcherHtml(n,a,t),ve=this._buildAlertsHtml(v,t),z=!s&&w.length>0?`
          <ha-card class="section-card">
            <div class="card-header">
              <ha-icon icon="mdi:thermometer-lines"></ha-icon>
              <span>${W(G("weather.measured_outside",t))}</span>
            </div>
            <div class="outdoor-list">
              ${w.map(Y=>`
                    <button type="button" class="outdoor-row" data-more-info="${W(Y.entityId)}">
                      <span class="outdoor-name">${W(Y.name)}</span>
                      <span class="outdoor-val">${W(Y.value)}</span>
                    </button>
                  `).join("")}
            </div>
          </ha-card>
        `:"",me=this._buildHourlySection(this._hourlyForecast,h,p,u,t,s,f),ge=s?"":this._buildDailySection(this._dailyForecast,c,h,p,u,t),ye=this._buildSunCard(b,t,s,f),he=this._buildMoonCard(this._hass,r,t,s),ae=s?`
        <div class="weather-stack compact">
          ${ke}
          ${ve}
          <div class="compact-top-grid">
            ${te}
            ${me}
          </div>
          <div class="astro-pair ${ye?"":"single"}">
            ${ye}
            ${he}
          </div>
        </div>
      `:`
        <div class="weather-full-root">
          ${ke}
          ${ve}
          <div class="weather-columns">
            <div class="weather-col">
              ${te}
              ${le}
              ${z}
              ${ye}
              ${he}
            </div>
            <div class="weather-col">
              ${me}
              ${ge}
            </div>
          </div>
        </div>
      `;this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          container-type: inline-size;
          container-name: weather-root;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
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
        @container weather-root (min-width: 800px) {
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
      ${ae}
    `;let A=this.shadowRoot.getElementById("location-switcher-scroll");A&&(P>0&&window.requestAnimationFrame(()=>{A.scrollLeft=P}),this._bindHorizontalOverflowFade(A)),this.shadowRoot.querySelectorAll("[data-location-entity]").forEach(Y=>{Y.addEventListener("click",()=>{let ie=Y.getAttribute("data-location-entity");!ie||ie===a||(Ai("selection"),this._selectedEntityId=ie,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._hourlyForecast=[],this._dailyForecast=[],this._lastSignature="",this._config.mode==="compact"&&qi(ie,{targetMode:"full",ttlMs:6e4}),this._ensureForecasts(),this._render(!1))})}),this.shadowRoot.querySelectorAll("[data-alert-toggle]").forEach(Y=>{Y.addEventListener("click",()=>{let ie=Y.getAttribute("data-alert-toggle");if(!ie)return;Ai("selection");let re=!this._expandedAlertIds.has(ie);re?this._expandedAlertIds.add(ie):this._expandedAlertIds.delete(ie),Y.closest("[data-alert-card]")?.classList.toggle("expanded",re),Y.setAttribute("aria-expanded",re?"true":"false")})});let D=this.shadowRoot.getElementById("hourly-scroll");D&&(M>0&&window.requestAnimationFrame(()=>{D.scrollLeft=M}),this._bindHorizontalOverflowFade(D));let j=this.shadowRoot.querySelectorAll("[data-hour-idx]"),Z=this.shadowRoot.querySelectorAll("[data-hour-dot-idx]"),pe=this.shadowRoot.getElementById("hourly-meta");j.forEach(Y=>{Y.addEventListener("click",()=>{let ie=Number(Y.getAttribute("data-hour-idx"));Number.isNaN(ie)||ie===this._selectedHourIndex||(Ai("selection"),this._selectedHourIndex=ie,j.forEach(re=>{re.classList.toggle("selected",Number(re.getAttribute("data-hour-idx"))===ie)}),Z.forEach(re=>{let Te=Number(re.getAttribute("data-hour-dot-idx"))===ie;re.setAttribute("r",Te?"4.4":"2.4"),re.setAttribute("fill",Te?"#42a5f5":"var(--ha-card-background, var(--card-background-color))")}),pe&&(pe.textContent=Y.getAttribute("data-hour-meta")||""))})});let be=this.shadowRoot.querySelectorAll("[data-day-item]");this.shadowRoot.querySelectorAll("[data-day-idx]").forEach(Y=>{Y.addEventListener("click",()=>{let ie=Number(Y.getAttribute("data-day-idx"));Number.isNaN(ie)||(Ai("selection"),this._expandedDayIndex=this._expandedDayIndex===ie?null:ie,be.forEach(re=>{let Te=Number(re.getAttribute("data-day-item"))===this._expandedDayIndex;re.classList.toggle("expanded",Te),re.querySelector("[data-day-idx]")?.setAttribute("aria-expanded",Te?"true":"false")}))})}),this.shadowRoot.querySelectorAll("[data-more-info]").forEach(Y=>{let ie=Y.getAttribute("data-more-info");ie&&(Y.addEventListener("click",()=>this._openMoreInfo(ie)),Y.addEventListener("keydown",re=>{(re.key==="Enter"||re.key===" ")&&(re.preventDefault(),this._openMoreInfo(ie))}))})}};customElements.get("mj-weather-card")||customElements.define("mj-weather-card",Pr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-weather-card")||window.customCards.push({type:"mj-weather-card",name:"MJ Weather",description:"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases."});var dd={dashboard_path:null,title:null,language:null,navigation:{use_navbar:!0,use_popups:!0,show_media_player:!0,media_require_area:!1,desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0},home:{house_mode_entity:null,quick_scenes:[],quick_launcher:[],preheat_temp_threshold:5,preheat_morning_start:"05:30",preheat_morning_end:"09:30",preheat_calendar_window_minutes:90,ev_low_battery_threshold:35,air_quality_pm25_threshold:25,air_quality_co2_threshold:1e3,high_humidity_threshold:72,show_attention_section:!0},lighting:{all_lights_entity:null,priority_labels:[]},weather:{entity:null,locations:[],outdoor_entities:[],outdoor_area_ids:[],home_alert_min_level:"yellow"},energy:{price_entity:null,price_level_entity:null,remaining_lowest_entity:null,today_lowest_entity:null,today_highest_entity:null,tomorrow_lowest_entity:null,tomorrow_highest_entity:null,cheapest_window_entity:null,in_cheapest_window_entity:null,threshold_entities:[],related_entities:[],chart_card:null},vehicles:{label:"vehicle",items:[]},rooms:{floor_order:[],show_device_shortcut:!0},system:{low_battery_threshold:20,show_repairs:!0,show_updates:!0,show_unavailable:!0},exclusions:{floors:[],areas:[],devices:[],entities:[],labels:[]}};function bo(i,e){let t={...i};if(!e||typeof e!="object"||Array.isArray(e))return t;for(let[n,r]of Object.entries(e)){if(r===void 0)continue;let a=t[n],o=a!==null&&typeof a=="object"&&!Array.isArray(a)&&r!==null&&typeof r=="object"&&!Array.isArray(r);t[n]=o?bo(a,r):r}return t}function Ye(i){let e=i&&typeof i.options=="object"&&i.options!==null?i.options:i||{},t=bo(dd,e),n="";if(!t.dashboard_path&&typeof window<"u"&&window.location?.pathname){let a=window.location.pathname.split("/").filter(Boolean)[0]||"";a&&!["config","profile","developer-tools","auth"].includes(a)&&(n=a)}let r=String(t.dashboard_path||n||"lovelace").replace(/^\/+|\/+$/g,"");return t.dashboard_path=r||"lovelace",t}var xo="mj_home_scroll:";var Or=new Map,_o=!1,vo=window.location.pathname,hn=null,Rr=null;function wo(i){return/\/(room_|vehicle_|system_)/.test(String(i||""))}function ud(i,e,t){return t?!0:!i||i===e?!1:!!(wo(i)&&!wo(e)||/\/(climate|security|calendar|system)$/.test(i)&&/\/more$/.test(e))}function ko(){let i=[],e=document.querySelector("home-assistant");if(!e)return i;let t=[{node:e,depth:0}],n=new Set;for(;t.length>0;){let{node:r,depth:a}=t.shift();if(!r||n.has(r)||a>7)continue;n.add(r);let o=r.shadowRoot;if(o){let s=o.querySelector("#view, hui-view-container");s&&i.push(s);let l=o.querySelectorAll("home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root, hui-view-container");for(let d of l)t.push({node:d,depth:a+1})}if(r.children)for(let s of r.children){let l=s.tagName;(l==="HA-PANEL-LOVELACE"||l==="PARTIAL-PANEL-RESOLVER"||l==="HUI-ROOT"||l==="HUI-VIEW-CONTAINER")&&t.push({node:s,depth:a+1})}}return i}function hd(){let i=Math.max(window.scrollY||0,document.documentElement?.scrollTop||0,document.body?.scrollTop||0);for(let e of ko())typeof e.scrollTop=="number"&&e.scrollTop>i&&(i=e.scrollTop);return Math.round(i)}function pd(i){let e=!1,t=ko();for(let a of t){let o=(a.scrollHeight||0)-(a.clientHeight||0);if(o>20){let s=Math.min(i,o);a.scrollTop=s,o>=i-8&&Math.abs(a.scrollTop-s)<=6&&(e=!0)}}let r=((document.scrollingElement||document.documentElement)?.scrollHeight||0)-window.innerHeight;if(r>20){let a=Math.min(i,r);window.scrollTo({top:a,behavior:"instant"}),r>=i-8&&Math.abs((window.scrollY||0)-a)<=6&&(e=!0)}return e}function Dr(i=window.location.pathname){if(!i)return;let e=hd();Or.set(i,e);try{window.sessionStorage?.setItem(`${xo}${i}`,String(e))}catch{}}function md(i){if(Or.has(i))return Or.get(i);try{let e=window.sessionStorage?.getItem(`${xo}${i}`);if(e!=null){let t=Number(e);if(!Number.isNaN(t)&&t>0)return t}}catch{}return 0}function gd(i){hn&&(hn(),hn=null);let e=md(i);if(!e||e<10)return;let t=!1,n=Date.now(),r=null,a=null,o=()=>{t=!0,r!==null&&(window.cancelAnimationFrame(r),r=null),a!==null&&(window.clearTimeout(a),a=null),window.removeEventListener("touchstart",o,{capture:!0}),window.removeEventListener("wheel",o,{capture:!0})};window.addEventListener("touchstart",o,{passive:!0,capture:!0}),window.addEventListener("wheel",o,{passive:!0,capture:!0}),hn=o;let s=()=>{if(t||window.location.pathname!==i){o();return}let l=pd(e),d=Date.now()-n;if(l&&d>180){o();return}if(d>=1e3){o();return}a=window.setTimeout(()=>{r=window.requestAnimationFrame(s)},45)};r=window.requestAnimationFrame(s)}function So(){if(_o)return;_o=!0,window.__mjHomeSaveScroll=()=>Dr(window.location.pathname);let i=()=>{Rr===null&&(Rr=window.setTimeout(()=>{Rr=null,Dr(window.location.pathname)},100))};window.addEventListener("scroll",i,{passive:!0,capture:!0}),window.addEventListener("pointerdown",()=>{Dr(window.location.pathname)},{passive:!0,capture:!0});let e=t=>{let n=window.location.pathname,r=vo;n!==r&&(vo=n,ud(r,n,t)&&gd(n))};window.addEventListener("popstate",()=>e(!0)),window.addEventListener("location-changed",()=>e(!1))}var pn={en:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalist, registry-driven dynamic dashboard with responsive navigation and popups.","views.home":"Home","views.rooms":"Rooms","views.energy":"Energy","views.vehicles":"Vehicles","views.more":"More","views.climate":"Climate","views.lights":"Lights","views.media":"Media","views.security":"Security","views.sensors":"Sensors","views.calendar":"Calendar","views.weather":"Weather","views.automations":"Automations","views.system":"System","views.devices":"Devices","views.batteries":"Batteries","views.updates":"Updates","views.unavailable":"Unavailable","views.repairs":"Repairs","sections.electricity_prices":"Electricity prices","sections.active_now":"Active now","sections.active_lights":"Active lights","sections.playing_now":"Playing now","sections.home_overview":"Overview","sections.attention":"Attention","sections.floors":"Floors","sections.quick_scenes":"Quick scenes","sections.quick_launcher":"Quick actions","sections.house_mode":"House mode","sections.blinds":"Blinds","sections.cameras":"Cameras","sections.preheat_vehicles":"Preheat vehicle","home.indoor_climate":"Indoor climate","home.security_overview":"Security & cameras","home.calendar_overview":"Calendar","home.media_overview":"Media","lights.manage_active":"All lights","lights.unassigned":"Other lights","lights.scenes":"Scenes","lights.all_off":"All lights are off","lights.no_lights":"No lights found","energy.current_price":"Current price","energy.cheapest_window":"Cheapest window","energy.cheapest_window_now":"Cheapest window now","energy.lowest_remaining_today":"Lowest remaining today","energy.lowest_remaining_short":"Lowest left","energy.lowest_today":"Lowest today","energy.highest_today":"Highest today","energy.lowest_tomorrow":"Lowest tomorrow","energy.highest_tomorrow":"Highest tomorrow","energy.daily_highlights":"Daily highlights","energy.price_thresholds":"Price thresholds","energy.threshold_low":"Low threshold","energy.threshold_medium":"Medium threshold","energy.threshold_high":"High threshold","energy.managed_devices":"Related devices","energy.power_and_energy":"Power & energy","energy.open_full_view":"Full view","energy.high_price_alert":"High electricity price","energy.cheap_now_title":"Cheap electricity now","energy.cheap_now_subtitle":"Good time for appliances or charging","rooms.other_areas":"Other areas","rooms.no_areas":"No areas configured in Home Assistant","rooms.lights":"Lights","rooms.climate_and_comfort":"Climate & comfort","rooms.media":"Media","rooms.cameras_and_sensors":"Cameras & environment","rooms.environment":"Environment","rooms.switches_and_controls":"Controls","rooms.devices":"Devices","rooms.open_devices":"View all devices","rooms.devices_in_area":"Devices in {area}","rooms.no_entities":"No visible entities in this area","rooms.no_devices":"No devices assigned to this area","rooms.turn_off_area_lights":"All off","vehicles.fleet_map":"Fleet map","vehicles.battery_and_range":"Battery & range","vehicles.charging_control":"Charging control","vehicles.climate_and_comfort":"Climate & comfort","vehicles.security_and_access":"Security & access","vehicles.remote_and_tracking":"Remote & tracking","vehicles.remote_controls":"Remote controls","vehicles.location_and_tracking":"Location & tracking","vehicles.no_vehicles":"No vehicles configured or labeled","vehicles.charging_now":"Charging","climate.thermostats":"Thermostats","climate.blinds_and_covers":"Blinds & covers","climate.air_quality_and_fans":"Air quality & fans","climate.no_devices":"No climate devices found","media.by_area":"Media players","media.music_center":"Music","media.other_players":"TV & other players","media.unassigned":"Other media players","media.no_players":"No media players found","security.cameras":"Cameras","security.overview":"Security overview","security.locks":"Locks","security.doors_and_windows":"Doors & windows","security.doors_and_safety":"Doors, locks & safety","security.safety_and_motion":"Safety & motion","security.indoor_activity":"Indoor activity","security.all_secured":"All doors, locks & safety sensors are clear","security.all_quiet":"No active motion or presence right now","security.no_devices":"No security devices found","calendar.schedule":"Schedule","calendar.todo_lists":"To-do lists","calendar.no_calendars":"No calendars or to-do lists found","system.overview":"System overview","system.health":"System health","system.attention_needed":"Needs attention","system.all_healthy":"All systems healthy","system.quick_access":"Maintenance & tools","system.devices_count":"{count} devices","system.low_batteries_count":"{count} low","system.updates_count":"{count} pending","system.unavailable_count":"{count} unavailable","system.short_batteries":"{count} low batteries","system.short_updates":"{count} updates","system.short_unavailable":"{count} unavailable","system.repairs_count":"{count} issues","system.all_good":"All clear","system.no_low_batteries":"All batteries are healthy","system.no_updates":"Everything is up to date","system.no_unavailable":"All entities are available","system.no_repairs":"No active repair issues","system.unassigned_devices":"Unassigned devices","system.open_settings":"Settings","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"Healthy","system.backup_attention":"Check backup","actions.turn_off_all":"All off","actions.pause_all":"Pause","actions.open_all":"Open all","actions.close_all":"Close all","actions.open_devices":"Devices","badges.lights_on":"Lights on","badges.media_playing":"Playing","badges.system_attention":"System","more.lights_summary":"{count} lights","more.climate_summary":"{count} climate controls","more.security_summary":"{count} cameras & sensors","more.sensors_summary":"{count} sensors","more.calendar_summary":"Schedule & to-do","more.weather_summary":"Forecast, sun & moon","more.automations_summary":"{count} automations","more.sections_title":"Explore"},da:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalistisk, registerdrevet dynamisk dashboard med responsiv navigation og popups.","views.home":"Hjem","views.rooms":"Rum","views.energy":"Energi","views.vehicles":"Biler","views.more":"Mere","views.climate":"Klima","views.lights":"Lys","views.media":"Medier","views.security":"Sikkerhed","views.sensors":"Sensorer","views.calendar":"Kalender","views.weather":"Vejr","views.automations":"Automatiseringer","views.system":"System","views.devices":"Enheder","views.batteries":"Batterier","views.updates":"Opdateringer","views.unavailable":"Utilg\xE6ngelige","views.repairs":"Reparationer","sections.electricity_prices":"Elpriser","sections.active_now":"Aktivt lige nu","sections.active_lights":"T\xE6ndte lys","sections.playing_now":"Spiller nu","sections.home_overview":"Overblik","sections.attention":"Opm\xE6rksomhed","sections.floors":"Etager","sections.quick_scenes":"Hurtige scener","sections.quick_launcher":"Hurtighandlinger","sections.house_mode":"Hustilstand","sections.blinds":"Gardiner","sections.cameras":"Kameraer","sections.preheat_vehicles":"Forvarm bil","home.indoor_climate":"Indeklima","home.security_overview":"Sikkerhed & kameraer","home.calendar_overview":"Kalender","home.media_overview":"Medier","lights.manage_active":"Alle lys","lights.unassigned":"\xD8vrige lys","lights.scenes":"Scener","lights.all_off":"Alt lys er slukket","lights.no_lights":"Ingen lys fundet","energy.current_price":"Aktuel pris","energy.cheapest_window":"Billigste vindue","energy.cheapest_window_now":"Billigste vindue nu","energy.lowest_remaining_today":"Laveste tilbage i dag","energy.lowest_remaining_short":"Billigst","energy.lowest_today":"Laveste i dag","energy.highest_today":"H\xF8jeste i dag","energy.lowest_tomorrow":"Laveste i morgen","energy.highest_tomorrow":"H\xF8jeste i morgen","energy.daily_highlights":"Dagens h\xF8jdepunkter","energy.price_thresholds":"Prisgr\xE6nser","energy.threshold_low":"Lav gr\xE6nse","energy.threshold_medium":"Mellem gr\xE6nse","energy.threshold_high":"H\xF8j gr\xE6nse","energy.managed_devices":"Tilknyttede enheder","energy.power_and_energy":"Str\xF8m & energi","energy.open_full_view":"Fuld oversigt","energy.high_price_alert":"H\xF8j elpris","energy.cheap_now_title":"Billig str\xF8m lige nu","energy.cheap_now_subtitle":"Godt tidspunkt til vask eller opladning","rooms.other_areas":"\xD8vrige omr\xE5der","rooms.no_areas":"Ingen omr\xE5der konfigureret i Home Assistant","rooms.lights":"Lys","rooms.climate_and_comfort":"Klima & komfort","rooms.media":"Medier","rooms.cameras_and_sensors":"Kameraer & milj\xF8","rooms.environment":"Milj\xF8","rooms.switches_and_controls":"Styring","rooms.devices":"Enheder","rooms.open_devices":"Vis alle enheder","rooms.devices_in_area":"Enheder i {area}","rooms.no_entities":"Ingen synlige entiteter i dette omr\xE5de","rooms.no_devices":"Ingen enheder tilknyttet dette omr\xE5de","rooms.turn_off_area_lights":"Sluk alt","vehicles.fleet_map":"Kort over biler","vehicles.battery_and_range":"Batteri & r\xE6kkevidde","vehicles.charging_control":"Opladning","vehicles.climate_and_comfort":"Klima & komfort","vehicles.security_and_access":"Sikkerhed & adgang","vehicles.remote_and_tracking":"Fjernstyring & sporing","vehicles.remote_controls":"Fjernstyring","vehicles.location_and_tracking":"Placering & sporing","vehicles.no_vehicles":"Ingen biler konfigureret eller m\xE6rket","vehicles.charging_now":"Lader","climate.thermostats":"Termostater","climate.blinds_and_covers":"Gardiner & afsk\xE6rmning","climate.air_quality_and_fans":"Luftkvalitet & bl\xE6sere","climate.no_devices":"Ingen klimaenheder fundet","media.by_area":"Medieafspillere","media.music_center":"Musik","media.other_players":"TV & \xF8vrige afspillere","media.unassigned":"\xD8vrige medieafspillere","media.no_players":"Ingen medieafspillere fundet","security.cameras":"Kameraer","security.overview":"Sikkerhedsoverblik","security.locks":"L\xE5se","security.doors_and_windows":"D\xF8re & vinduer","security.doors_and_safety":"D\xF8re, l\xE5se & sikkerhed","security.safety_and_motion":"Sikkerhed & bev\xE6gelse","security.indoor_activity":"Indend\xF8rs aktivitet","security.all_secured":"Alle d\xF8re, l\xE5se og sikkerhedssensorer er sikrede","security.all_quiet":"Ingen aktiv bev\xE6gelse eller tilstedev\xE6relse lige nu","security.no_devices":"Ingen sikkerhedsenheder fundet","calendar.schedule":"Kalender","calendar.todo_lists":"Opgavelister","calendar.no_calendars":"Ingen kalendere eller opgavelister fundet","system.overview":"Systemoversigt","system.health":"Systemstatus","system.attention_needed":"Kr\xE6ver opm\xE6rksomhed","system.all_healthy":"Alt k\xF8rer som det skal","system.quick_access":"Vedligeholdelse & v\xE6rkt\xF8jer","system.devices_count":"{count} enheder","system.low_batteries_count":"{count} lave","system.updates_count":"{count} tilg\xE6ngelige","system.unavailable_count":"{count} utilg\xE6ngelige","system.short_batteries":"{count} lave batterier","system.short_updates":"{count} opdateringer","system.short_unavailable":"{count} utilg\xE6ngelige","system.repairs_count":"{count} problemer","system.all_good":"Alt i orden","system.no_low_batteries":"Alle batterier har det godt","system.no_updates":"Alt er opdateret","system.no_unavailable":"Alle entiteter er tilg\xE6ngelige","system.no_repairs":"Ingen aktive reparationsproblemer","system.unassigned_devices":"Enheder uden omr\xE5de","system.open_settings":"Indstillinger","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"I orden","system.backup_attention":"Tjek backup","actions.turn_off_all":"Sluk alt","actions.pause_all":"Pause","actions.open_all":"\xC5bn alle","actions.close_all":"Luk alle","actions.open_devices":"Enheder","badges.lights_on":"T\xE6ndte lys","badges.media_playing":"Afspiller","badges.system_attention":"System","more.lights_summary":"{count} lys","more.climate_summary":"{count} klimaenheder","more.security_summary":"{count} kameraer & sensorer","more.sensors_summary":"{count} sensorer","more.calendar_summary":"Kalender & opgaver","more.weather_summary":"Prognose, sol & m\xE5ne","more.automations_summary":"{count} automatiseringer","more.sections_title":"Udforsk"}};function Ce(i,e){let t=i?.language||i?.display_language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function $(i,e="en",t={}){let r=(pn[e]||pn.en||{})[i]??pn.en?.[i]??pn.da?.[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}var fd=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","problem"]),yd=new Set(["motion","occupancy","presence","moisture","smoke","gas","carbon_monoxide","tamper","vibration","sound"]),bd=new Set(["door","window","garage_door","opening"]);function ht(i){return Array.isArray(i)?new Set(i.map(e=>String(e))):new Set}function vt(i){return String(i||"").split(".")[0]}function Ne(i,e){return i?.entities?.[e]||null}function _d(i,e){return e&&i?.devices?.[e]||null}function mn(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=_d(i,r);if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function gn(i,e){for(let t of mn(i,e))if(t.area_id)return t.area_id;return null}function jr(i,e){return mn(i,e).some(t=>t.disabled_by!=null)}function Hr(i,e,t){return!t||t.size===0||!e?!1:t.has(e)?!0:mn(i,e).some(n=>t.has(n.id))}function Br(i,e){let t=[];for(let n of mn(i,e))Array.isArray(n.labels)&&t.push(...n.labels);return t}function ft(i,e){let t=Ne(i,e);return t?.area_id?t.area_id:gn(i,t?.device_id)}function Eo(i,e,t=!1){let n=new Set,r=Ne(i,e);if(Array.isArray(r?.labels)&&r.labels.forEach(a=>n.add(a)),t){for(let s of Br(i,r?.device_id))n.add(s);let a=ft(i,e),o=a?i?.areas?.[a]:null;Array.isArray(o?.labels)&&o.labels.forEach(s=>n.add(s))}return n}function gt(i,e){return i?.states?.[e]?.attributes?.friendly_name||e}function Pt(i){return i?.name_by_user||i?.name||i?.id||"Device"}var vd=new Set(["temperature","humidity","illuminance","power","energy","carbon_dioxide","pm25","aqi"]),wd=new Set(["motion","occupancy","presence","door","window","garage_door","opening","moisture","smoke","carbon_monoxide","gas","tamper"]);function $o(i,e){if(vt(e)!=="sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return vd.has(t)}function To(i,e){if(vt(e)!=="binary_sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return wd.has(t)}function Ni(i,e,t,n={}){let{allowDiagnostic:r=!1,allowConfig:a=!1,excludedVehicleEntitySet:o=null,ignoreAreaExclusions:s=!1}=n;if(!e||!i?.states?.[e])return!0;let l=Ne(i,e);if(l?.hidden===!0||l?.hidden_by!=null||l?.disabled_by!=null||jr(i,l?.device_id))return!0;let d=l?.entity_category;if(d==="diagnostic"&&!r||d==="config"&&!a||o&&o.has(e))return!0;let c=t?.exclusions||{};if(ht(c.entities).has(e))return!0;let u=ht(c.devices);if(Hr(i,l?.device_id,u))return!0;if(!s){let m=ft(i,e),g=ht(c.areas);if(m&&g.has(m))return!0;let f=m?i?.areas?.[m]?.floor_id:null,b=ht(c.floors);if(f&&b.has(f))return!0}let p=ht(c.labels);if(p.size>0){let m=Eo(i,e,!0);for(let g of p)if(m.has(g))return!0}return!1}function Rt(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function xd(i,e){let t=ht(e?.exclusions?.floors),n=Array.isArray(e?.rooms?.floor_order)?e.rooms.floor_order:[],r=Object.values(i?.floors||{}).filter(a=>a&&!t.has(a.floor_id));return n.length===0?r:[...r].sort((a,o)=>{let s=n.indexOf(a.floor_id),l=n.indexOf(o.floor_id);return s===-1&&l===-1?0:s===-1?1:l===-1?-1:s-l})}function Fr(i,e){let t=ht(e?.exclusions?.areas),n=ht(e?.exclusions?.floors),r=ht(e?.exclusions?.labels);return Object.values(i?.areas||{}).filter(a=>!(!a||t.has(a.area_id)||a.floor_id&&n.has(a.floor_id)||r.size>0&&Array.isArray(a.labels)&&a.labels.some(o=>r.has(o))))}function Zt(i,e,t){let{floorGroups:n,unassignedAreas:r}=zr(i,t),a=new Set;for(let c of n)for(let h of c.areas)a.add(h.area_id);for(let c of r)a.add(c.area_id);let o=new Map,s=[];for(let c of e){let h=ft(i,c);h&&a.has(h)?(o.has(h)||o.set(h,[]),o.get(h).push(c)):s.push(c)}let l=n.map(c=>({floor:c.floor,areaGroups:c.areas.map(h=>({area:h,entities:o.get(h.area_id)||[]})).filter(h=>h.entities.length>0)})).filter(c=>c.areaGroups.length>0),d=r.map(c=>({area:c,entities:o.get(c.area_id)||[]})).filter(c=>c.entities.length>0);return{floorSections:l,unassignedAreaGroups:d,unassignedEntities:s}}function zr(i,e){let t=xd(i,e),n=Fr(i,e),r=new Set(t.map(s=>s.floor_id)),a=t.map(s=>({floor:s,areas:n.filter(l=>l.floor_id===s.floor_id)})).filter(s=>s.areas.length>0),o=n.filter(s=>!s.floor_id||!r.has(s.floor_id));return{floorGroups:a,unassignedAreas:o}}function de(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>vt(r)===e&&!Ni(i,r,t,n)).sort((r,a)=>gt(i,r).localeCompare(gt(i,a)))}function Mo(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>ft(i,r)===e&&!Ni(i,r,t,n)).sort((r,a)=>gt(i,r).localeCompare(gt(i,a)))}function Ao(i,e){if(!e?.parent_device_id)return!1;let t=gn(i,e.parent_device_id);return!e.area_id||e.area_id===t}function Co(i,e,t){let n=ht(t?.exclusions?.devices),r=ht(t?.exclusions?.labels);return Object.values(i?.devices||{}).filter(a=>!a||jr(i,a.id)||Ao(i,a)||Hr(i,a.id,n)||r.size>0&&Br(i,a.id).some(l=>r.has(l))?!1:gn(i,a.id)===e).sort((a,o)=>Pt(a).localeCompare(Pt(o)))}function fn(i,e){let t=ht(e?.exclusions?.devices),n=ht(e?.exclusions?.labels);return Object.values(i?.devices||{}).filter(r=>!(!r||jr(i,r.id)||Ao(i,r)||Hr(i,r.id,t)||n.size>0&&Br(i,r.id).some(o=>n.has(o)))).sort((r,a)=>Pt(r).localeCompare(Pt(a)))}function qr(i,e,t=[]){let n=Array.isArray(t)?t:[],r=n.length,a=o=>{let s=Eo(i,o,!1);for(let l=0;l<n.length;l+=1)if(s.has(n[l]))return l;return r};return[...e].sort((o,s)=>{let l=a(o)-a(s);return l!==0?l:gt(i,o).localeCompare(gt(i,s))})}function Tt(i,e){let t=Pa(i,e);if(t)return t;let n=e?.weather?.entity;return n&&i?.states?.[n]?n:de(i,"weather",e)[0]||null}function Lo(i,e){return de(i,"person",e)}function mi(i,e,t=null){let n=e?.lighting?.all_lights_entity||null,r=de(i,"light",e,{excludedVehicleEntitySet:t}).filter(a=>a!==n);return qr(i,r,e?.lighting?.priority_labels)}function yn(i,e,t=null){return de(i,"media_player",e,{excludedVehicleEntitySet:t})}function bn(i,e,t=null){return de(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return fd.has(r)})}function Io(i,e,t=null){return de(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return bd.has(r)})}function _n(i,e,t=null){return de(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return yd.has(r)})}function vn(i,e){let t=Number(e?.system?.low_battery_threshold??20),n=Object.keys(i?.states||{}),r=[],a=[],o=[],s=[],l=[];for(let c of n){if(Ni(i,c,e,{allowDiagnostic:!0}))continue;let h=vt(c),u=i.states[c],p=u?.state,m=u?.attributes?.device_class;if(p==="unavailable"&&l.push(c),h==="sensor"&&m==="battery"){r.push(c);let g=Number(p);!Number.isNaN(g)&&g<=t&&a.push(c)}h==="binary_sensor"&&m==="battery"&&(r.push(c),p==="on"&&a.push(c)),h==="update"&&(o.push(c),p==="on"&&s.push(c))}let d=c=>c.sort((h,u)=>gt(i,h).localeCompare(gt(i,u)));return{batteryEntities:d(r),lowBatteryEntities:d(a),allUpdateEntities:d(o),pendingUpdateEntities:d(s),unavailableEntities:d(l)}}var kd=new Set(["power","energy","apparent_power","reactive_power","current","voltage"]);function Vr(i,e,t=null){return de(i,"sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return kd.has(r)})}function Qe(i,e,t=null){return Et(i,e).priceEntity?!0:Vr(i,e,t).length>0}function No(i){return String(i||"vehicle").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"vehicle"}function Sd(i,e){if(!e)return null;if(e.device_id&&i?.devices?.[e.device_id])return i.devices[e.device_id];if(e.device_name){let t=String(e.device_name).trim().toLowerCase();for(let n of Object.values(i?.devices||{})){let r=Pt(n).trim().toLowerCase(),a=String(n?.name||"").trim().toLowerCase();if(r===t||a===t)return n}}return null}function Ed(i,e,t={}){let n={battery:t.battery||null,range:t.range||null,location:t.location||null,plug:t.plug||null,charging:t.charging||null,climate:t.climate||null,primaryLock:t.lock||null,chargePower:null,chargeTimeRemaining:null,chargeState:null,chargeLimitMin:null,chargeLimitMax:null,timeToArrival:null,distanceToArrival:null,batteryTemperature:null,insideTemperature:null,outsideTemperature:null,hvacBinary:null,statusBinary:null,batterySectionEntities:[],chargingSwitches:[],chargingNumbers:[],chargingSensors:[],chargingButtons:[],chargingCoversAndLocks:[],climateControls:[],securityLocks:[],securityCovers:[],securityDoorsAndWindows:[],remoteButtons:[],otherControls:[]};for(let r of e){let a=vt(r),o=i?.states?.[r],s=String(o?.attributes?.device_class||"").toLowerCase(),l=r.toLowerCase(),d=gt(i,r).toLowerCase(),c=`${l} ${d}`;if(a==="device_tracker"){(!n.location||l.includes("location")&&!n.location.toLowerCase().includes("location"))&&(n.location=r);continue}if(a==="climate"&&!n.climate){n.climate=r;continue}if(a==="sensor"&&s==="battery"&&!n.battery){n.battery=r;continue}if(a==="sensor"&&!n.range&&(s==="distance"||c.includes("autonomy")||c.includes("range"))&&!c.includes("mileage")&&!c.includes("odometer")){n.range=r;continue}if(a==="binary_sensor"&&!n.plug&&(s==="plug"||c.includes("plug")||c.includes("charge_cable"))){n.plug=r;continue}if(!n.charging&&(a==="binary_sensor"&&(s==="battery_charging"||c.includes("charging"))||a==="sensor"&&l.endsWith("_charging"))){n.charging=r;continue}if(a==="sensor"&&c.includes("battery_temp")&&!n.batteryTemperature){n.batteryTemperature=r;continue}if(a==="sensor"&&c.includes("inside_temp")&&!n.insideTemperature){n.insideTemperature=r;continue}if(a==="sensor"&&c.includes("outside_temp")&&!n.outsideTemperature){n.outsideTemperature=r;continue}if(a==="binary_sensor"&&c.includes("hvac")&&!n.hvacBinary){n.hvacBinary=r;continue}if(a==="binary_sensor"&&(l.endsWith("_status")||l.endsWith("_online"))&&!n.statusBinary){n.statusBinary=r;continue}if(a==="sensor"&&(c.includes("charging_power")||c.includes("charger_power"))&&!n.chargePower){n.chargePower=r;continue}if(a==="sensor"&&(c.includes("remaining_time")||c.includes("time_to_full"))&&!n.chargeTimeRemaining){n.chargeTimeRemaining=r;continue}if(a==="sensor"&&c.includes("charge_state")&&!n.chargeState){n.chargeState=r;continue}if(a==="sensor"&&(c.includes("time_to_arrival")||c.includes("arrival_time"))&&!n.timeToArrival){n.timeToArrival=r;continue}if(a==="sensor"&&(c.includes("distance_to_arrival")||c.includes("arrival_distance"))&&!n.distanceToArrival){n.distanceToArrival=r;continue}if(a==="lock"){c.includes("charge")||c.includes("cable")?n.chargingCoversAndLocks.push(r):(n.primaryLock||(n.primaryLock=r),n.securityLocks.push(r));continue}if(a==="cover"){c.includes("charge_port")?n.chargingCoversAndLocks.push(r):n.securityCovers.push(r);continue}if(a==="binary_sensor"){c.includes("door")||c.includes("window")||s==="door"||s==="window"?n.securityDoorsAndWindows.push(r):(c.includes("user_present")||c.includes("presence"))&&n.securityLocks.push(r);continue}if(a==="number"){c.includes("charge")||c.includes("soc")?(n.chargingNumbers.push(r),!n.chargeLimitMin&&(c.includes("minimum_charge")||c.includes("min_charge")||c.includes("minimum charge")||c.includes("charge_min"))?n.chargeLimitMin=r:!n.chargeLimitMax&&(c.includes("target_charge")||c.includes("charge_limit")||c.includes("maximum_charge")||c.includes("max_charge")||c.includes("target charge")||c.includes("charge limit")||c.includes("charge_target"))&&(n.chargeLimitMax=r)):n.otherControls.push(r);continue}if(a==="switch"){c.includes("charge")?n.chargingSwitches.push(r):c.includes("defrost")||c.includes("climate")||c.includes("heater")||c.includes("hvac")?n.climateControls.push(r):c.includes("sentry")||c.includes("valet")?n.securityLocks.push(r):n.otherControls.push(r);continue}if(a==="select"){c.includes("seat")||c.includes("steering")||c.includes("cabin")||c.includes("climate")?n.climateControls.push(r):n.otherControls.push(r);continue}if(a==="button"){c.includes("charge")?n.chargingButtons.push(r):c.includes("air_conditioner")||c.includes("climate")||c.includes("hvac")?n.climateControls.push(r):n.remoteButtons.push(r);continue}a==="sensor"&&(c.includes("mileage")||c.includes("odometer")||c.includes("available_energy")||c.includes("battery")?n.batterySectionEntities.push(r):c.includes("charg")&&n.chargingSensors.push(r))}return n}function Le(i,e){let t=e?.vehicles||{},n=t.label||null,r=Array.isArray(t.items)?t.items:[],a=new Map,o=[];for(let h of r){let u=Sd(i,h),p=u?.id||h.device_id||null,m=h.name||(u?Pt(u):h.device_name)||"Vehicle",g={slug:h.slug||No(m),name:m,icon:h.icon||"mdi:car-electric",deviceId:p,deviceEntry:u,entityOverrides:h.entities||{}};p&&a.set(p,g),o.push(g)}if(n){for(let h of Object.values(i?.devices||{}))if(!(!h||h.disabled_by!=null)&&Array.isArray(h.labels)&&h.labels.includes(n)&&!a.has(h.id)){let u=Pt(h),p={slug:No(u),name:u,icon:"mdi:car-electric",deviceId:h.id,deviceEntry:h,entityOverrides:{}};a.set(h.id,p),o.push(p)}}let s=new Set(o.map(h=>h.deviceId).filter(Boolean)),l=new Set,d=new Map;for(let[h,u]of Object.entries(i?.entities||{})){let p=u?.device_id;if(!p||!s.has(p))continue;l.add(h);let m=h.startsWith("number.")&&/(charge|limit|target|soc)/i.test(h);Ni(i,h,e,{allowDiagnostic:!0,allowConfig:m,ignoreAreaExclusions:!0})||(d.has(p)||d.set(p,[]),d.get(p).push(h))}return{vehicles:o.map(h=>{let u=h.deviceId?d.get(h.deviceId)||[]:[];for(let m of Object.values(h.entityOverrides||{}))typeof m=="string"&&m.includes(".")&&l.add(m);let p=[...u].sort((m,g)=>gt(i,m).localeCompare(gt(i,g)));return{...h,entityIds:p,slots:Ed(i,p,h.entityOverrides)}}),vehicleEntityIdSet:l,vehicleDeviceIdSet:s}}function Po(i,e){let t=Ce(i,e),n=Fr(e,i),{vehicles:r,vehicleEntityIdSet:a}=Le(e,i),o=Qe(e,i,a),s=i?.navigation?.use_navbar!==!1,l=[{title:i.title||$("views.home",t),path:"home",icon:"mdi:home",strategy:{type:"custom:mj-home-home",options:i}},{title:$("views.media",t),path:"media",icon:"mdi:speaker-multiple",subview:s,strategy:{type:"custom:mj-home-media",options:i}}];if(o&&l.push({title:$("views.energy",t),path:"energy",icon:"mdi:flash",subview:s,strategy:{type:"custom:mj-home-energy",options:i}}),r.length>0){l.push({title:$("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",subview:s,strategy:{type:"custom:mj-home-vehicles",options:i}});for(let c of r)l.push({title:c.name,path:`vehicle_${c.slug}`,icon:c.icon,subview:!0,strategy:{type:"custom:mj-home-vehicle",options:i,vehicle_slug:c.slug}})}for(let c of n)l.push({title:c.name,path:`room_${c.area_id}`,icon:c.icon||"mdi:home-outline",subview:!0,strategy:{type:"custom:mj-home-room",options:i,area_id:c.area_id}});let d=[{path:"more",titleKey:"views.more",icon:"mdi:dots-horizontal-circle-outline",strategyType:"custom:mj-home-more"},{path:"lights",titleKey:"views.lights",icon:"mdi:lightbulb-group-outline",strategyType:"custom:mj-home-lights"},{path:"climate",titleKey:"views.climate",icon:"mdi:thermostat",strategyType:"custom:mj-home-climate"},{path:"security",titleKey:"views.security",icon:"mdi:shield-home-outline",strategyType:"custom:mj-home-security"},{path:"sensors",titleKey:"views.sensors",icon:"mdi:chart-box-outline",strategyType:"custom:mj-home-sensors"},{path:"calendar",titleKey:"views.calendar",icon:"mdi:calendar-month-outline",strategyType:"custom:mj-home-calendar"},{path:"automations",titleKey:"views.automations",icon:"mdi:robot-outline",strategyType:"custom:mj-home-automations"},...Tt(e,i)?[{path:"weather",titleKey:"views.weather",icon:"mdi:weather-partly-cloudy",strategyType:"custom:mj-home-weather"}]:[],{path:"system",titleKey:"views.system",icon:"mdi:cog-outline",strategyType:"custom:mj-home-system"}];for(let c of d)l.push({title:$(c.titleKey,t),path:c.path,icon:c.icon,subview:s,strategy:{type:c.strategyType,options:i}});for(let c of["devices","batteries","updates","unavailable"])l.push({title:$(`views.${c}`,t),path:`system_${c}`,subview:!0,strategy:{type:"custom:mj-home-system-detail",options:i,detail_mode:c}});return{title:i.title||$("views.home",t),views:l}}var $d=new Set(["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"]),Td=1,Md=2,Ad=4,Cd=1,Ld=4,Id=16384,Nd=1,Pd=1;function zt(i,e){return i?.states?.[e]||null}function Ro(i,e){let t=zt(i,e)?.attributes;return t?Array.isArray(t.supported_color_modes)?t.supported_color_modes.some(n=>$d.has(n)):t.brightness!==void 0:!1}function Do(i,e){return(Number(zt(i,e)?.attributes?.supported_features||0)&Ad)!==0}function Oo(i,e){return(Number(zt(i,e)?.attributes?.supported_features||0)&(Td|Md))!==0}function jo(i,e){return(Number(zt(i,e)?.attributes?.supported_features||0)&Ld)!==0}function Ho(i,e){return(Number(zt(i,e)?.attributes?.supported_features||0)&(Cd|Id))!==0}function Bo(i,e){return(Number(zt(i,e)?.attributes?.supported_features||0)&Nd)!==0}function Fo(i,e){let t=zt(i,e)?.attributes?.preset_modes;return Array.isArray(t)&&t.length>0}function zo(i,e){return(Number(zt(i,e)?.attributes?.supported_features||0)&Pd)!==0}var Rd={temperature:"red",humidity:"light-blue",illuminance:"purple",power:"amber",energy:"amber",current:"amber",voltage:"amber",apparent_power:"amber",reactive_power:"amber",aqi:"teal",pm25:"teal",pm10:"teal",carbon_dioxide:"teal",volatile_organic_compounds:"teal",signal_strength:"indigo",distance:"blue",duration:"blue"};function Wr(i,e){let t=vt(e);if(t==="media_player")return"green";if(t!=="sensor")return;let n=i?.states?.[e],r=n?.attributes?.device_class;if(r){if(r==="battery"){let a=Number(n?.state);return Number.isNaN(a)?"primary":a<=20?"red":a<=45?"amber":"green"}return Rd[r]}}function ce(i,e,t={}){let{useEntityNameOnly:n=!1,compact:r=!1,inlineControl:a=!0,name:o=void 0,icon:s=void 0,color:l=void 0,stateContent:d=void 0,tapAction:c=void 0,holdAction:h=void 0,visibility:u=void 0,gridOptions:p=void 0,featuresPosition:m=void 0,extraFeatures:g=void 0,numericStyle:f="buttons"}=t,b=vt(e),y=[],_=m,w=p;b==="light"?(Ro(i,e)&&y.push({type:"light-brightness"}),r||(_=_||"bottom",w=w||{columns:6})):b==="media_player"?(Ho(i,e)&&y.push({type:"media-player-playback"}),!r&&jo(i,e)&&y.push({type:"media-player-volume-slider"}),r||(w=w||{columns:12},_=_||(y.length===1?"inline":"bottom"))):b==="climate"?(Bo(i,e)&&y.push({type:"target-temperature"}),!r&&a&&(_=_||"inline",w=w||{columns:12})):b==="cover"?(Do(i,e)?y.push({type:"cover-position"}):Oo(i,e)&&y.push({type:"cover-open-close"}),!r&&a&&(_=_||"inline",w=w||{columns:12})):b==="lock"?r||(y.push({type:"lock-commands"}),a&&(_=_||"inline",w=w||{columns:12})):b==="fan"?(Fo(i,e)?y.push({type:"fan-preset-modes"}):zo(i,e)&&y.push({type:"fan-speed"}),!r&&a&&(_=_||"inline",w=w||{columns:12})):b==="number"||b==="input_number"?r||(y.push({type:"numeric-input",style:f}),a&&(_=_||"inline",w=w||{columns:12})):b==="select"||b==="input_select"?r||(y.push({type:"select-options"}),a&&(_=_||"inline",w=w||{columns:12})):b==="vacuum"?r||(y.push({type:"vacuum-commands",commands:["start_pause","return_home"]}),a&&(_=_||"inline",w=w||{columns:12})):b==="lawn_mower"?r||(y.push({type:"lawn-mower-commands",commands:["start_pause","dock"]}),a&&(_=_||"inline",w=w||{columns:12})):b==="valve"?r||(y.push({type:"valve-open-close"}),a&&(_=_||"inline",w=w||{columns:12})):b==="water_heater"?r||(y.push({type:"water-heater-operation-modes"}),a&&(_=_||"inline",w=w||{columns:12})):b==="humidifier"&&(r||(y.push({type:"target-humidity"}),a&&(_=_||"inline",w=w||{columns:12}))),Array.isArray(g)&&g.length>0&&y.push(...g);let v={type:"tile",entity:e};b==="media_player"&&(v.show_entity_picture=!0),o!==void 0?v.name=o:n&&(v.name={type:"entity"});let S=l!==void 0?l:Wr(i,e);return s!==void 0&&(v.icon=s),S!==void 0&&(v.color=S),d!==void 0?v.state_content=d:b==="automation"&&(v.state_content="last_triggered"),y.length>0&&(v.features=y,_&&(v.features_position=_)),c!==void 0&&(v.tap_action=c),h!==void 0&&(v.hold_action=h),Array.isArray(u)&&u.length>0&&(v.visibility=u),w!==void 0&&(v.grid_options=w),v}function wn(i,e,t={}){let{useEntityNameOnly:n=!1,name:r=void 0,icon:a=void 0,color:o=void 0,tapAction:s=void 0,hoursToShow:l=24,gridOptions:d={columns:6}}=t,c={type:"tile",entity:e,features_position:"bottom",features:[{type:"trend-graph",hours_to_show:l,detail:!0}],grid_options:d};r!==void 0?c.name=r:n&&(c.name={type:"entity"});let h=o!==void 0?o:Wr(i,e);return a!==void 0&&(c.icon=a),h!==void 0&&(c.color=h),s!==void 0&&(c.tap_action=s),c}function Ur(i,e={}){return{type:"custom:mj-area-card",area_id:i.area_id,navigation_path:`room_${i.area_id}`,show_light_toggle:!0,show_alerts:!0,excluded_entities:e?.exclusions?.entities||[],grid_options:{columns:6,rows:2}}}function gi(i){return{type:"picture-entity",entity:i,camera_view:"auto",show_state:!1,show_name:!0,tap_action:{action:"more-info"},grid_options:{columns:12}}}function xn(i,e,t={}){let n=e?.energy||{},r=Et(i,e),a=r.priceEntity;if(!a)return null;let o={};r.thresholds.low&&(o.absolute_low_entity=r.thresholds.low),r.thresholds.medium&&(o.absolute_medium_entity=r.thresholds.medium),r.thresholds.high&&(o.absolute_high_entity=r.thresholds.high),r.priceLevelEntity&&(o.price_level_entity=r.priceLevelEntity),r.cheapestWindowEntity&&(o.cheapest_window_entity=r.cheapestWindowEntity),r.inCheapestWindowEntity&&(o.in_cheapest_window_entity=r.inCheapestWindowEntity);let s=n.chart_card;if(s&&s.type){let d=s.type==="custom:mj-energy-price-card",c={type:s.type,entity:a,...d?o:{},...s.options||{}};return t.fullWidth&&(c.grid_options={columns:"full"}),c}if(r.hasPriceSeries){let d={type:"custom:mj-energy-price-card",entity:a,...o};return t.fullWidth&&(d.grid_options={columns:"full"}),d}let l={type:"sensor",entity:a,graph:"line",detail:2,hours_to_show:24};return t.fullWidth&&(l.grid_options={columns:"full"}),l}function Gr(i,e){let n=Ne(i,e)?.device_id;if(!n||!i?.entities||!i?.states)return null;for(let[r,a]of Object.entries(i.entities)){if(!r.startsWith("button.")||a?.device_id!==n||a?.hidden===!0||a?.hidden_by!=null||a?.disabled_by!=null||!i.states[r])continue;let o=r.toLowerCase();if(o.includes("my_position")||o.includes("favorite"))return r}return null}function ei(i,e,t={}){let r=i?.states?.[e]?.attributes?.assumed_state===!0,a=Gr(i,e);if(r||a){let o={type:"custom:mj-cover-card",entity:e,grid_options:t.gridOptions||{columns:12}};return a&&(o.my_position_entity=a),t.name&&(o.name=t.name),o}return ce(i,e,{useEntityNameOnly:t.useEntityNameOnly!==!1,inlineControl:!0,gridOptions:t.gridOptions||{columns:12}})}function qt(i,e,t={}){let n={type:"custom:mj-media-player-card",entity:e,grid_options:t.gridOptions||{columns:12}};if(t.name)n.name=t.name;else if(t.useEntityNameOnly){let r=Ne(i,e),a=r?.name||r?.original_name;a&&String(a).trim()&&(n.name=String(a).trim())}return Array.isArray(t.visibility)&&t.visibility.length>0&&(n.visibility=t.visibility),n}function ze(i,e="mdi:check-circle-outline"){return{type:"heading",heading:i,heading_style:"subtitle",icon:e}}function ee(i,e=void 0,t={}){let{headingStyle:n="title",navigationPath:r=void 0,tapAction:a=void 0,badges:o=void 0,visibility:s=void 0}=t,l={type:"heading",heading:i,heading_style:n};return e&&(l.icon=e),a?l.tap_action=a:r&&(l.tap_action={action:"navigate",navigation_path:r}),Array.isArray(o)&&o.length>0&&(l.badges=o),Array.isArray(s)&&s.length>0&&(l.visibility=s),l}function Vt(i,e={}){return ee(i.name,i.icon||"mdi:home-outline",{headingStyle:e.headingStyle||"subtitle",navigationPath:`room_${i.area_id}`,badges:e.badges,visibility:e.visibility})}function Pi(i,e,t={}){let n=i?.navigation||{};if(n.use_navbar===!1)return null;let{hasEnergy:r=!1,hasVehicles:a=!1}=t,o=`/${i.dashboard_path}`,s=[{icon:"mdi:home-outline",icon_selected:"mdi:home",label:$("views.home",e),url:`${o}/home`,match_root:!0,match_prefixes:["/room_"]},{icon:"mdi:speaker-multiple",icon_selected:"mdi:speaker-multiple",label:$("views.media",e),url:`${o}/media`}];r&&s.push({icon:"mdi:flash-outline",icon_selected:"mdi:flash",label:$("views.energy",e),url:`${o}/energy`}),a&&s.push({icon:"mdi:car-electric-outline",icon_selected:"mdi:car-electric",label:$("views.vehicles",e),url:`${o}/vehicles`,match_prefixes:["/vehicle_"]}),s.push({icon:"mdi:dots-horizontal-circle-outline",icon_selected:"mdi:dots-horizontal-circle",label:$("views.more",e),url:`${o}/more`,match_prefixes:["/lights","/climate","/security","/sensors","/calendar","/automations","/weather","/system"],badge_kind:"system_attention",badge_color:"var(--warning-color, #ff9800)",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[]});let l=i?.vehicles||{},d=Array.isArray(l.items)?l.items:[],c=d.map(u=>u?.device_id).filter(u=>typeof u=="string"&&u.trim().length>0),h=d.map(u=>u?.device_name).filter(u=>typeof u=="string"&&u.trim().length>0);return{type:"custom:mj-navbar-card",base_path:o,desktop_position:n.desktop_position||"left",desktop_min_width:Number(n.desktop_min_width??1024),desktop_show_labels:!0,mobile_mode:n.mobile_mode||"docked",mobile_show_labels:n.mobile_show_labels!==!1,show_media_player:n.show_media_player!==!1,media_require_area:n.media_require_area===!0,media_popup_hash:n.use_popups!==!1?"#active-media":"",excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:l.label||"vehicle",vehicle_device_ids:c,vehicle_device_names:h,routes:s}}function Oe(i,e,t={},n=3){let r=Pi(i,e,t);return r?{type:"grid",column_span:n,cards:[r]}:null}function qe(i,e){return{condition:"state",entity:i,state:e}}function qo(i,e){return{condition:"state",entity:i,state_not:e}}function yt(i){return{condition:"or",conditions:i}}function kn(i){return[qo(i,"unavailable"),qo(i,"unknown")]}function Dt(i,e=["on"]){if(!Array.isArray(i)||i.length===0)return[];let t=[];for(let n of i)for(let r of e)t.push(qe(n,r));return t.length===1?t:[yt(t)]}var Dd={low:"energy.threshold_low",medium:"energy.threshold_medium",high:"energy.threshold_high"};function Od(i,e,t,n){if(typeof t=="object"&&t?.name)return t.name;let r=typeof t=="object"?Dd[t?.tier]:null;if(r)return $(r,n);let a=i?.entities?.[e],o=a?.device_id?i?.devices?.[a.device_id]:null,s=String(o?.name_by_user||o?.name||"").trim(),l=String(i?.states?.[e]?.attributes?.friendly_name||"").trim();if(s&&l.toLowerCase().startsWith(s.toLowerCase())){let d=l.slice(s.length).replace(/^[\s\-–:]+/,"").trim();if(d)return d.charAt(0).toUpperCase()+d.slice(1)}}function Vo(i,e){let t=Ce(i,e),n=Et(e,i),{vehicles:r,vehicleEntityIdSet:a}=Le(e,i),o=r.length>0,s=Qe(e,i,a),l=[],d=xn(e,i,{fullWidth:!0}),c=!!(d&&(d.type==="custom:mj-energy-price-card"||d.type!=="sensor"));d&&l.push({type:"grid",column_span:2,cards:c?[d]:[ee($("sections.electricity_prices",t),"mdi:flash"),d]});let h=[];if(!c&&n.priceEntity&&e?.states?.[n.priceEntity]&&h.push(ce(e,n.priceEntity,{compact:!0,name:$("energy.current_price",t),icon:"mdi:flash",color:"primary",gridOptions:{columns:6}})),n.cheapestWindowEntity&&e?.states?.[n.cheapestWindowEntity]){let f=!!(n.inCheapestWindowEntity&&e?.states?.[n.inCheapestWindowEntity]?.state==="on")||!!e?.states?.[n.cheapestWindowEntity]?.attributes?.is_active_now;h.push(ce(e,n.cheapestWindowEntity,{compact:!0,name:f?$("energy.cheapest_window_now",t):$("energy.cheapest_window",t),icon:f?"mdi:leaf":"mdi:clock-fast",color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:kn(n.cheapestWindowEntity)}))}n.remainingLowestEntity&&e?.states?.[n.remainingLowestEntity]&&h.push(ce(e,n.remainingLowestEntity,{compact:!0,name:$("energy.lowest_remaining_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayLowestEntity&&e?.states?.[n.todayLowestEntity]&&h.push(ce(e,n.todayLowestEntity,{compact:!0,name:$("energy.lowest_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayHighestEntity&&e?.states?.[n.todayHighestEntity]&&h.push(ce(e,n.todayHighestEntity,{compact:!0,name:$("energy.highest_today",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.tomorrowLowestEntity&&e?.states?.[n.tomorrowLowestEntity]&&h.push(ce(e,n.tomorrowLowestEntity,{compact:!0,name:$("energy.lowest_tomorrow",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:kn(n.tomorrowLowestEntity)})),n.tomorrowHighestEntity&&e?.states?.[n.tomorrowHighestEntity]&&h.push(ce(e,n.tomorrowHighestEntity,{compact:!0,name:$("energy.highest_tomorrow",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:kn(n.tomorrowHighestEntity)})),h.length>0&&l.push({type:"grid",cards:[ee($("energy.daily_highlights",t),"mdi:calendar-today"),...h]});let u=n.thresholdItems,p=n.relatedEntities,m=[];for(let f of u){let b=typeof f=="string"?f:f?.entity;if(!b||!e?.states?.[b])continue;let y=Od(e,b,f,t);m.push(ce(e,b,{name:y,useEntityNameOnly:y===void 0,color:typeof f=="object"?f.color:void 0}))}for(let f of p)!f||!e?.states?.[f]||m.push(ce(e,f));if(m.length>0&&l.push({type:"grid",cards:[ee($("energy.price_thresholds",t),"mdi:tune-vertical"),...m]}),l.length===0){let f=Vr(e,i,a);f.length>0?l.push({type:"grid",column_span:2,cards:[ee($("energy.power_and_energy",t),"mdi:flash"),...f.map(b=>wn(e,b,{gridOptions:{columns:6}}))]}):l.push({type:"grid",cards:[ze($("sections.electricity_prices",t),"mdi:flash-off")]})}let g=Oe(i,t,{hasEnergy:s,hasVehicles:o},2);return g&&l.push(g),{title:$("views.energy",t),path:"energy",icon:"mdi:flash",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function Wo(i,e,t){let n=[],r=e?.navigation?.use_popups!==!1,a=Lo(i,e);for(let d of a)n.push({type:"entity",entity:d,show_name:!0,show_state:!0,show_entity_picture:!0,tap_action:{action:"more-info"}});let o=Tt(i,e);o&&n.push({type:"entity",entity:o,color:"blue",show_name:!1,show_state:!0,state_content:["state","temperature"],tap_action:r?{action:"navigate",navigation_path:"#weather"}:{action:"navigate",navigation_path:"weather"},hold_action:{action:"navigate",navigation_path:"weather"}});let s=e?.home?.house_mode_entity,l=Array.isArray(e?.home?.quick_scenes)&&e.home.quick_scenes.length>0;return s&&i?.states?.[s]&&n.push({type:"entity",entity:s,color:"purple",show_name:!1,show_state:!0,tap_action:r&&l?{action:"navigate",navigation_path:"#house-mode"}:{action:"more-info"}}),n}function nt(i){return i?.navigation?.use_popups!==!1}function wt(i,e,t,n,r={}){let a={type:"custom:mj-popup-card",hash:i,name:e,icon:t,width_desktop:r.widthDesktop||"580px",cards:n};return Array.isArray(r.subButtons)&&r.subButtons.length>0&&(a.sub_buttons=r.subButtons),a}function Sn(i,e=3){let t=(i||[]).filter(Boolean);return t.length===0?null:{type:"grid",column_span:e,cards:t}}function Uo(i,e,t){if(!nt(e))return null;let n=xn(i,e,{fullWidth:!0});return n?wt("#energy",$("sections.electricity_prices",t),"mdi:flash",[n],{widthDesktop:"680px",subButtons:[{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"energy"}}]}):null}function En(i,e,t,n,r={}){if(!nt(e)||!Array.isArray(n)||n.length===0)return null;let a=r.includeFullViewButton!==!1,o=e?.lighting?.all_lights_entity,s=o&&i?.states?.[o]?o:n,l=[{...ze($("lights.all_off",t),"mdi:lightbulb-off-outline"),visibility:[{condition:"and",conditions:n.map(g=>({condition:"state",entity:g,state_not:"on"}))}]}],{floorSections:d,unassignedAreaGroups:c,unassignedEntities:h}=Zt(i,n,e),u=g=>{let f=Dt(g.entities,["on"]);l.push(Vt(g.area,{headingStyle:"subtitle",visibility:f})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:f,cards:g.entities.map(b=>ce(i,b,{useEntityNameOnly:!0,featuresPosition:"bottom",visibility:[qe(b,"on")]}))})},p=d.length>0;for(let g of d){let f=g.areaGroups.flatMap(y=>y.entities),b=Dt(f,["on"]);l.push(ee(g.floor.name,Rt(g.floor),{headingStyle:"title",visibility:b}));for(let y of g.areaGroups)u(y)}if(c.length>0){if(p){let g=c.flatMap(f=>f.entities);l.push(ee($("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Dt(g,["on"])}))}for(let g of c)u(g)}if(h.length>0){let g=Dt(h,["on"]);l.push(ee($("lights.unassigned",t),"mdi:lightbulb-group-outline",{headingStyle:p?"title":"subtitle",visibility:g})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:g,cards:h.map(f=>ce(i,f,{featuresPosition:"bottom",visibility:[qe(f,"on")]}))})}let m=[{name:$("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:s}}}];return a&&m.push({name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"lights"}}),wt("#active-lights",$("sections.active_lights",t),"mdi:lightbulb-on",l,{widthDesktop:"820px",subButtons:m})}function Go(i,e,t,n){if(!nt(e)||!Array.isArray(n)||n.length===0)return null;let r=new Map;for(let o of n){let s=i?.states?.[o]?.attributes?.device_class==="tv",l=ft(i,o);s&&l&&(r.has(l)||r.set(l,[]),r.get(l).push(o))}let a=n.map(o=>{let s=i?.states?.[o]?.attributes?.device_class==="tv",d=(s?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(h=>qe(o,h)),c=[yt(d)];if(!s){let h=ft(i,o),u=h?r.get(h)||[]:[];u.length>0&&c.push({condition:"not_tv_passthrough",entity:o,same_area_tvs:u})}return qt(i,o,{gridOptions:{columns:12},visibility:c})});return wt("#active-media",$("sections.playing_now",t),"mdi:speaker-play",a,{widthDesktop:"580px",subButtons:[{name:$("actions.pause_all",t),icon:"mdi:pause",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:n}}},{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"media"}}]})}function Ko(i,e,t,n){if(!nt(e)||!Array.isArray(n)||n.length===0)return null;let r=[],{floorSections:a,unassignedAreaGroups:o,unassignedEntities:s}=Zt(i,n,e),l=c=>{r.push(Vt(c.area,{headingStyle:"subtitle"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:c.entities.map(h=>ei(i,h,{useEntityNameOnly:!0}))})},d=a.length>0;for(let c of a){r.push(ee(c.floor.name,Rt(c.floor),{headingStyle:"title"}));for(let h of c.areaGroups)l(h)}if(o.length>0){d&&r.push(ee($("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title"}));for(let c of o)l(c)}return s.length>0&&(d&&r.push(ee($("sections.blinds",t),"mdi:blinds",{headingStyle:"title"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:s.map(c=>ei(i,c,{useEntityNameOnly:!1}))})),wt("#covers",$("sections.blinds",t),"mdi:blinds",r,{widthDesktop:"640px",subButtons:[{name:$("actions.open_all",t),icon:"mdi:blinds-open",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.open_cover",target:{entity_id:n}}},{name:$("actions.close_all",t),icon:"mdi:blinds",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.close_cover",target:{entity_id:n}}}]})}function Yo(i,e,t,n){if(!nt(e)||!Array.isArray(n)||n.length===0)return null;let r=new Set(n.map(c=>Ne(i,c)?.device_id).filter(Boolean)),a=new Map,o=new Map;if(i&&r.size>0){let c=_n(i,e);for(let u of c){let p=Ne(i,u)?.device_id;p&&r.has(p)&&(a.has(p)||a.set(p,[]),a.get(p).push(u))}let h=de(i,"button",e);for(let u of h){let p=Ne(i,u)?.device_id;p&&r.has(p)&&u.toLowerCase().includes("siren")&&o.set(p,u)}}let s=[];for(let c of n){let u=Ne(i,c)?.device_id,p=ft(i,c),m=p?i?.areas?.[p]:null,g=m?.name||i?.states?.[c]?.attributes?.friendly_name||c,b=((u?a.get(u):null)||[]).slice(0,4).map(_=>({type:"entity",entity:_,show_state:!1,tap_action:{action:"more-info"}})),y=u?o.get(u):null;y&&b.push({type:"button",icon:"mdi:bullhorn-outline",text:i?.states?.[y]?.attributes?.friendly_name||"Siren",tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:y}}}),s.push({type:"vertical-stack",cards:[ee(g,"mdi:cctv",{headingStyle:"subtitle",navigationPath:m?`room_${m.area_id}`:void 0,badges:b}),gi(c)]})}let l=s.length>1,d=[{type:"grid",columns:1,columns_md:l?2:1,columns_lg:l?2:1,square:!1,cards:s}];return wt("#cameras",$("sections.cameras",t),"mdi:cctv",d,{widthDesktop:l?"860px":"680px",subButtons:[{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"security"}}]})}function Xo(i,e,t,n){if(!nt(e)||!Array.isArray(n))return null;let r=n.filter(o=>{let s=o?.slots||{},l=(s.climateControls||[]).find(d=>d.startsWith("button.")&&i?.states?.[d]);return!!(s.climate&&i?.states?.[s.climate]||l)});if(r.length<2)return null;let a=[];for(let o of r){let s=o.slots;if(a.push(ee(o.name,o.icon,{headingStyle:"subtitle",navigationPath:`vehicle_${o.slug}`})),s.climate&&i?.states?.[s.climate])a.push(ce(i,s.climate,{useEntityNameOnly:!0,inlineControl:!0}));else{let l=(s.climateControls||[]).find(d=>d.startsWith("button.")&&i?.states?.[d]);l&&a.push(ce(i,l,{useEntityNameOnly:!0,compact:!0}))}}return wt("#vehicle-preheat",$("sections.preheat_vehicles",t),"mdi:car-defrost-front",a,{widthDesktop:"540px",subButtons:[{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"vehicles"}}]})}function Qo(i,e,t){if(!nt(e))return null;let n=e?.home?.house_mode_entity,r=Array.isArray(e?.home?.quick_scenes)?e.home.quick_scenes.filter(o=>!!i?.states?.[o]):[];if(!n||!i?.states?.[n]||r.length===0)return null;let a=[ce(i,n,{inlineControl:!0,gridOptions:{columns:12}}),ee($("sections.quick_scenes",t),"mdi:palette-outline",{headingStyle:"subtitle"}),{type:"grid",columns:2,columns_md:3,columns_lg:3,square:!1,cards:r.map(o=>ce(i,o,{compact:!0}))}];return wt("#house-mode",$("sections.house_mode",t),"mdi:home-switch-outline",a,{widthDesktop:"520px"})}function Jo(i,e,t,n,r){if(!nt(n))return null;let a=t.length>0?[{type:"custom:mj-devices-card",area_id:e.area_id,low_battery_threshold:Number(n?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,excluded_devices:n?.exclusions?.devices||[],excluded_labels:n?.exclusions?.labels||[],grid_options:{columns:12}}]:[ze($("rooms.no_devices",r),"mdi:devices")];return wt("#room-devices",$("rooms.devices_in_area",r,{area:e.name}),"mdi:devices",a,{widthDesktop:"600px"})}function Zo(i,e,t,n,r,a){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=Zt(i,n,e),d=[],c=(p,m)=>ce(i,p,{useEntityNameOnly:m,compact:!0,color:a,visibility:[r.length===1?qe(p,r[0]):{condition:"state",entity:p,state:r}]}),h=p=>{let m=Dt(p.entities,r);d.push(Vt(p.area,{headingStyle:"subtitle",visibility:m})),d.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:m,cards:p.entities.map(g=>c(g,!0))})},u=o.length>0;for(let p of o){let m=p.areaGroups.flatMap(f=>f.entities),g=Dt(m,r);d.push(ee(p.floor.name,Rt(p.floor),{headingStyle:"title",visibility:g}));for(let f of p.areaGroups)h(f)}if(s.length>0){if(u){let p=s.flatMap(m=>m.entities);d.push(ee($("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Dt(p,r)}))}for(let p of s)h(p)}if(l.length>0){let p=Dt(l,r);d.push(ee($("rooms.other_areas",t),"mdi:home-outline",{headingStyle:u?"title":"subtitle",visibility:p})),d.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:p,cards:l.map(m=>c(m,!1))})}return d}function es(i,e,t,n){if(!nt(e)||!Array.isArray(n)||n.length===0)return null;let r=["on","open","unlocked"],a=Zo(i,e,t,n,r,"red"),o={...ze($("security.all_secured",t),"mdi:shield-check"),visibility:[{condition:"and",conditions:n.map(s=>({condition:"state",entity:s,state_not:r}))}]};return wt("#security-perimeter",$("security.doors_and_safety",t),"mdi:shield-home-outline",[o,...a],{widthDesktop:"680px"})}function ts(i,e,t,n){if(!nt(e)||!Array.isArray(n)||n.length===0)return null;let r=Zo(i,e,t,n,["on"],"amber"),a={...ze($("security.all_quiet",t),"mdi:motion-sensor-off"),visibility:[{condition:"and",conditions:n.map(o=>({condition:"state",entity:o,state_not:"on"}))}]};return wt("#security-activity",$("security.indoor_activity",t),"mdi:motion-sensor",[a,...r],{widthDesktop:"680px"})}function is(i,e,t){return!nt(e)||!Tt(i,e)?null:wt("#weather",$("views.weather",t),"mdi:weather-partly-cloudy",[{type:"custom:mj-weather-card",entity:"",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],mode:"compact",outdoor_entities:e?.weather?.outdoor_entities||[],outdoor_area_ids:e?.weather?.outdoor_area_ids||[],excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",grid_options:{columns:12}}],{widthDesktop:"780px",subButtons:[{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"weather"}}]})}function jd(i,e,t,n){if(!t.length)return[];let r=new Set(t.map(o=>Ne(i,o)?.device_id).filter(Boolean));return r.size===0?[]:de(i,"binary_sensor",e,{excludedVehicleEntitySet:n}).filter(o=>{let s=Ne(i,o);if(!s?.device_id||!r.has(s.device_id))return!1;let l=o.toLowerCase(),d=i?.states?.[o]?.attributes?.device_class||"";return l.includes("sleep")||l.includes("online")||l.includes("connectivity")?!1:["motion","occupancy","presence","moving","sound"].includes(d)||l.endsWith("_person")||l.endsWith("_vehicle")||l.endsWith("_animal")||l.endsWith("_motion")})}function Hd(i,e,t){let{houseLightEntities:n,houseMediaEntities:r,houseCoverEntities:a,houseClimateEntities:o,houseCameraEntities:s,cameraDetectionEntities:l,houseCalendarEntities:d,houseAlertEntities:c,vehicles:h}=t,u=Et(i,e),p=nt(e),m=[];if(n.length>0&&m.push({kind:"active_lights",entities:n,master_entity:e?.lighting?.all_lights_entity||null,always_show:!0,navigation_path:p?"#active-lights":"lights",inactive_navigation_path:"lights"}),r.length>0&&m.push({kind:"active_media",entities:r,navigation_path:p?"#active-media":"media"}),e?.home?.show_attention_section!==!1&&(c.length>0&&m.push({kind:"alerts",entities:c,navigation_path:"security"}),Tt(i,e)&&m.push({kind:"weather_alerts",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],min_level:e?.weather?.home_alert_min_level||"yellow",excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",navigation_path:p?"#weather":"weather",hold_navigation_path:"weather"}),m.push({kind:"system_attention",low_battery_threshold:Number(e?.system?.low_battery_threshold??20),show_updates:e?.system?.show_updates!==!1,show_unavailable:e?.system?.show_unavailable!==!1,excluded_devices:e?.exclusions?.devices||[],excluded_areas:e?.exclusions?.areas||[],excluded_labels:e?.exclusions?.labels||[]})),h.length>0){let _=h.map(S=>({name:S.name,slug:S.slug,icon:S.icon,battery:S.slots?.battery||null,location:S.slots?.location||null,plug:S.slots?.plug||null,charging:S.slots?.charging||null,charge_limit_min:S.slots?.chargeLimitMin||null,time_to_arrival:S.slots?.timeToArrival||null,distance_to_arrival:S.slots?.distanceToArrival||null,climate:S.slots?.climate||null,lock:S.slots?.primaryLock||null,doors_windows:S.slots?.securityDoorsAndWindows||[]}));m.push({kind:"vehicles_attention",vehicles:_,low_battery_threshold:Number(e?.home?.ev_low_battery_threshold??35),price_level_entity:u.priceLevelEntity||null,in_cheapest_window_entity:u.inCheapestWindowEntity||null});let w=Ra(i,e),v=h.map(S=>{let x=S.slots||{},L=(x.climateControls||[]).find(T=>T.startsWith("button.")&&i?.states?.[T]);return{name:S.name,slug:S.slug,location:x.location||null,climate:x.climate||null,hvac_binary:x.hvacBinary||null,preheat_button:L||null}});w&&v.some(S=>S.climate||S.preheat_button)&&m.push({kind:"vehicle_preheat",weather_entity:w,temp_threshold:Number(e?.home?.preheat_temp_threshold??5),morning_start:e?.home?.preheat_morning_start||"05:30",morning_end:e?.home?.preheat_morning_end||"09:30",calendar_window_minutes:Number(e?.home?.preheat_calendar_window_minutes??90),calendar_entities:d,vehicles:v,navigation_path:p?"#vehicle-preheat":"vehicles"})}d.length>0&&m.push({kind:"calendar",entities:d,navigation_path:"calendar"}),o.length>0&&m.push({kind:"heating",entities:o,navigation_path:"climate"}),u.priceEntity&&i?.states?.[u.priceEntity]&&m.push({kind:"energy_price",entity:u.priceEntity,price_level_entity:u.priceLevelEntity||null,remaining_lowest_entity:u.remainingLowestEntity||null,cheapest_window_entity:u.cheapestWindowEntity||null,in_cheapest_window_entity:u.inCheapestWindowEntity||null,navigation_path:p?"#energy":"energy",hold_navigation_path:"energy"});let g=de(i,"sensor",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}).filter(_=>{let w=String(i?.states?.[_]?.attributes?.device_class||"").toLowerCase();return["pm25","aqi","carbon_dioxide","humidity"].includes(w)}),f=de(i,"fan",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet});g.length>0&&m.push({kind:"indoor_air",entities:g,fan_entities:f,pm25_threshold:Number(e?.home?.air_quality_pm25_threshold??25),co2_threshold:Number(e?.home?.air_quality_co2_threshold??1e3),humidity_threshold:Number(e?.home?.high_humidity_threshold??72)});let b=[...f,...de(i,"vacuum",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}),...de(i,"lawn_mower",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet})];b.length>0&&m.push({kind:"active_appliances",entities:b}),a.length>0&&m.push({kind:"covers",entities:a,navigation_path:p?"#covers":"climate"}),s.length>0&&m.push({kind:"cameras",entities:s,detection_entities:l,navigation_path:p?"#cameras":"security",hold_navigation_path:"security"});let y=Array.isArray(e?.home?.quick_launcher)?e.home.quick_launcher:[];return y.length>0&&m.push(...y),m.length===0?null:{type:"grid",column_span:3,cards:[{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:e?.exclusions?.entities||[],items:m,grid_options:{columns:"full"}}]}}function Bd(i,e,t){let{floorGroups:n,unassignedAreas:r}=zr(i,e),a=[];for(let o of n){let s=o.floor;a.push({type:"grid",column_span:3,cards:[ee(s.name,Rt(s)),...o.areas.map(l=>Ur(l,e))]})}return r.length>0&&a.push({type:"grid",column_span:3,cards:[ee($("rooms.other_areas",t),"mdi:home-group"),...r.map(o=>Ur(o,e))]}),a.length===0&&a.push({type:"grid",column_span:3,cards:[ze($("rooms.no_areas",t),"mdi:floor-plan")]}),a}function ns(i,e){let t=Ce(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a={excludedVehicleEntitySet:r},o=mi(e,i,r),s=yn(e,i,r),l=de(e,"cover",i,a),d=de(e,"climate",i,a),c=de(e,"camera",i,a),h=jd(e,i,c,r),u=de(e,"calendar",i,a),p=bn(e,i,r),m=Qe(e,i,r),g=n.length>0,f=Hd(e,i,{houseLightEntities:o,houseMediaEntities:s,houseCoverEntities:l,houseClimateEntities:d,houseCameraEntities:c,cameraDetectionEntities:h,houseCalendarEntities:u,houseAlertEntities:p,vehicles:n,vehicleEntityIdSet:r}),b=Bd(e,i,t),y=Sn([Pi(i,t,{hasEnergy:m,hasVehicles:g}),Uo(e,i,t),En(e,i,t,o),Go(e,i,t,s),Ko(e,i,t,l),Yo(e,i,t,c),Xo(e,i,t,n),Qo(e,i,t),is(e,i,t)],3);return{title:i.title||$("views.home",t),path:"home",icon:"mdi:home",type:"sections",max_columns:3,header:{layout:"start",badges_position:"bottom",badges_wrap:"scroll"},badges:Wo(e,i,t),sections:[f,...b,y].filter(Boolean)}}function Mt(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function rs(i,e){let t=Ce(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a={excludedVehicleEntitySet:r},o=Qe(e,i,r),s=n.length>0,l=mi(e,i,r).length,d=de(e,"climate",i,a).length+de(e,"cover",i,a).length+de(e,"fan",i,a).length+de(e,"humidifier",i,a).length+de(e,"water_heater",i,a).length,c=de(e,"camera",i,a).length+de(e,"lock",i,a).length+de(e,"valve",i,a).length+bn(e,i,r).length,h=de(e,"sensor",i,a).length,u=de(e,"automation",i).length,p=fn(e,i),m=vn(e,i),g=[];m.lowBatteryEntities.length>0&&g.push($("system.short_batteries",t,{count:m.lowBatteryEntities.length})),m.pendingUpdateEntities.length>0&&g.push($("system.short_updates",t,{count:m.pendingUpdateEntities.length})),m.unavailableEntities.length>0&&g.push($("system.short_unavailable",t,{count:m.unavailableEntities.length}));let f=Object.keys(e?.states||{}).find(T=>T.startsWith("sensor.")&&T.includes("backup")&&T.includes("manager_state")),b=!!(f&&e?.states?.[f]?.state==="error"),y=m.lowBatteryEntities.length+m.pendingUpdateEntities.length+m.unavailableEntities.length+(b?1:0),_=y>0,w=[ee($("more.sections_title",t),"mdi:view-grid-outline"),Mt($("views.lights",t),$("more.lights_summary",t,{count:l}),"mdi:lightbulb-group-outline","amber","lights"),Mt($("views.climate",t),$("more.climate_summary",t,{count:d}),"mdi:thermostat","red","climate"),Mt($("views.security",t),$("more.security_summary",t,{count:c}),"mdi:shield-home-outline","blue","security"),Mt($("views.sensors",t),$("more.sensors_summary",t,{count:h}),"mdi:chart-box-outline","teal","sensors"),Mt($("views.calendar",t),$("more.calendar_summary",t),"mdi:calendar-month-outline","purple","calendar"),Mt($("views.automations",t),$("more.automations_summary",t,{count:u}),"mdi:robot-outline","primary","automations")],v=Tt(e,i);v&&w.push(Mt($("views.weather",t),$("more.weather_summary",t),"mdi:weather-partly-cloudy","blue","weather",12,{liveMetric:"weather",liveConfig:{weather_entity:v,home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],home_alert_min_level:i?.weather?.home_alert_min_level||"yellow",excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle"}}));let S=[ee($("system.quick_access",t),"mdi:wrench-outline"),Mt($("views.system",t),_?g.length>0?g.slice(0,2).join(" \xB7 "):$("system.backup_attention",t):$("system.all_healthy",t),"mdi:cog-outline",_?m.lowBatteryEntities.length>0||b?"red":"orange":"green","system",12,{..._?{showBadge:!0,badgeColor:m.lowBatteryEntities.length>0||b?"red":"orange",badgeCount:y}:{},liveMetric:"system_summary",liveConfig:{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}),Mt($("views.devices",t),$("system.devices_count",t,{count:p.length}),"mdi:devices","primary","system_devices",12),Mt($("system.open_settings",t),$("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard",12)],x=[{type:"grid",column_span:1,cards:w},{type:"grid",column_span:1,cards:S}],L=Oe(i,t,{hasEnergy:o,hasVehicles:s},2);return L&&x.push(L),{title:$("views.more",t),path:"more",icon:"mdi:dots-horizontal-circle-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:x}}function as(i,e){return e.map(t=>t.startsWith("scene.")||t.startsWith("script.")?{type:"custom:mj-scene-card",entity:t,grid_options:{columns:6}}:ce(i,t,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))}function os(i,e,t){let n=Ce(i,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},{vehicles:a,vehicleEntityIdSet:o}=Le(e,i),s=Qe(e,i,o),l=a.length>0,d=i?.lighting?.all_lights_entity||null,c=Mo(e,t,i,{excludedVehicleEntitySet:o}).filter(B=>B!==d),h=[],u=[],p=[],m=[],g=[],f=[],b=[],y=[],_=[],w=[],v=[];for(let B of c){let C=vt(B),X=B.toLowerCase();C==="light"?h.push(B):C==="scene"||C==="script"||C==="input_boolean"||C==="switch"&&X.includes("adaptive_lighting")?u.push(B):C==="climate"||C==="humidifier"||C==="water_heater"?p.push(B):C==="cover"?m.push(B):C==="fan"?g.push(B):C==="media_player"?f.push(B):C==="camera"?b.push(B):C==="button"?w.push(B):$o(e,B)?y.push(B):To(e,B)?_.push(B):(C==="switch"||C==="lock"||C==="valve"||C==="vacuum"||C==="lawn_mower"||C==="select"||C==="number")&&v.push(B)}let S=new Set;for(let B of m){let C=Gr(e,B);C&&S.add(C)}let x=B=>new Set(B.map(C=>Ne(e,C)?.device_id).filter(Boolean)),L=x([...p,...m,...g]),T=x(f),k=x(b),M=[],P=[],E=[],I=[];for(let B of w){if(S.has(B))continue;let C=Ne(e,B)?.device_id,X=B.toLowerCase();C&&L.has(C)||X.includes("blind")||X.includes("cover")?M.push(B):C&&T.has(C)||X.includes("song")||X.includes("media")?P.push(B):C&&k.has(C)||X.includes("siren")||X.includes("camera")?E.push(B):I.push(B)}let O=[],R=[];for(let B of v){let C=Ne(e,B)?.device_id;C&&L.has(C)?O.push(B):R.push(B)}let q=new Set(u.filter(B=>B.startsWith("scene.")).map(B=>B.split(".")[1])),H=u.filter(B=>B.startsWith("script.")?!q.has(B.split(".")[1]):!0),J=qr(e,h,i?.lighting?.priority_labels),Q=[];if(J.length>0){let B=J.length>1?[{type:"button",text:$("rooms.turn_off_area_lights",n),icon:"mdi:lightbulb-off-outline",visibility:[yt(J.map(X=>qe(X,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:J}}}]:void 0,C=[ee($("rooms.lights",n),"mdi:lightbulb-group-outline",{badges:B}),...J.map(X=>ce(e,X,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))];H.length>0&&C.push(...as(e,H)),Q.push({type:"grid",cards:C})}else H.length>0&&Q.push({type:"grid",cards:[ee($("lights.scenes",n),"mdi:palette-outline"),...as(e,H)]});if(p.length+m.length+g.length+O.length+M.length>0){let C=p.length+g.length>=2?{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}:{useEntityNameOnly:!0,inlineControl:!0},X=[ee($("rooms.climate_and_comfort",n),"mdi:thermostat"),...p.map(te=>ce(e,te,C)),...m.map(te=>ei(e,te,{useEntityNameOnly:!0})),...g.map(te=>ce(e,te,C)),...O.map(te=>{let le=te.startsWith("select.");return ce(e,te,{useEntityNameOnly:!0,compact:!le,featuresPosition:le?"bottom":void 0,gridOptions:{columns:6}})}),...M.map(te=>ce(e,te,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Q.push({type:"grid",cards:X})}if(f.length+P.length>0){let B=[ee($("rooms.media",n),"mdi:speaker"),...f.map(C=>qt(e,C,{useEntityNameOnly:!0,gridOptions:{columns:12}})),...P.map(C=>ce(e,C,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Q.push({type:"grid",cards:B})}if(b.length>0||E.length>0||y.length>0||_.length>0){let B=b.length>0?$("rooms.cameras_and_sensors",n):$("rooms.environment",n),C=[ee(B,b.length>0?"mdi:cctv":"mdi:chart-line"),...b.map(X=>gi(X)),...E.map(X=>ce(e,X,{useEntityNameOnly:!0,compact:!0,color:"orange",gridOptions:{columns:6}})),...y.map(X=>wn(e,X,{useEntityNameOnly:!0})),..._.map(X=>ce(e,X,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Q.push({type:"grid",cards:C})}if(R.length>0||I.length>0){let B=[ee($("rooms.switches_and_controls",n),"mdi:toggle-switch-outline"),...R.map(C=>ce(e,C,{useEntityNameOnly:!0,inlineControl:!0})),...I.map(C=>ce(e,C,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Q.push({type:"grid",cards:B})}let U=Co(e,t,i),K=nt(i);i?.rooms?.show_device_shortcut!==!1&&U.length>0&&(K?Q.push({type:"grid",cards:[ee($("rooms.devices",n),"mdi:devices"),{type:"custom:mj-nav-tile-card",title:$("rooms.devices_in_area",n,{area:r.name}),subtitle:$("system.devices_count",n,{count:U.length}),icon:"mdi:devices",color:"primary",navigation_path:"#room-devices",grid_options:{columns:12}}]}):Q.push({type:"grid",cards:[ee($("rooms.devices",n),"mdi:devices"),{type:"custom:mj-devices-card",area_id:r.area_id,low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,excluded_devices:i?.exclusions?.devices||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:12}}]})),Q.length===0&&Q.push({type:"grid",cards:[ze($("rooms.no_entities",n),r.icon||"mdi:home-outline")]});let ue=Sn([Pi(i,n,{hasEnergy:s,hasVehicles:l}),K&&i?.rooms?.show_device_shortcut!==!1&&U.length>0?Jo(e,r,U,i,n):null],3);return ue&&Q.push(ue),{title:r.name,path:`room_${t}`,icon:r.icon||"mdi:home-outline",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:Q}}function Wt(i,e,t,n=null){return{hasEnergy:Qe(i,e,n),hasVehicles:t.length>0}}function Kr(i,e,t,n,r,a={}){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=Zt(i,e,t),d=Number(a.columnSpan??3),c=[];for(let h of o){let u=[ee(h.floor.name,Rt(h.floor))];for(let p of h.areaGroups){u.push(Vt(p.area,{headingStyle:"subtitle"}));for(let m of p.entities)u.push(r(m,!0))}c.push({type:"grid",column_span:d,cards:u})}if(s.length>0){let h=[ee($("rooms.other_areas",n),"mdi:home-group")];for(let u of s){h.push(Vt(u.area,{headingStyle:"subtitle"}));for(let p of u.entities)h.push(r(p,!0))}c.push({type:"grid",column_span:d,cards:h})}return l.length>0&&c.push({type:"grid",column_span:d,cards:[ee(a.title||$("rooms.other_areas",n),a.icon||"mdi:home-outline"),...l.map(h=>r(h,!1))]}),c}function ss(i,e){let t=Ce(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a={excludedVehicleEntitySet:r},o=mi(e,i,r),s=de(e,"scene",i,a),l=i?.lighting?.all_lights_entity,d=l&&e?.states?.[l]?l:o,c=[];if(o.length>0){let b=o.map(y=>qe(y,"on"));c.push({type:"grid",column_span:3,visibility:[yt(b)],cards:[ee($("sections.active_lights",t),"mdi:lightbulb-on-outline",{badges:[{type:"button",text:$("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:d}}}]}),{type:"custom:mj-quick-launcher-card",layout:"grid",wrap_desktop:!0,show_card_surface:!1,items:[{kind:"active_lights",entities:o,master_entity:l||"",navigation_path:"#active-lights"}],grid_options:{columns:"full"}}]})}if(s.length>0){let b=s.map(y=>{let _=ft(e,y),w=_&&e?.areas?.[_]?.name?e.areas[_].name:"",v={type:"custom:mj-scene-card",entity:y,grid_options:{columns:6}};return w&&(v.subtitle=w),v});c.push({type:"grid",column_span:3,cards:[ee($("lights.scenes",t),"mdi:palette-outline"),...b]})}let{floorSections:h,unassignedAreaGroups:u,unassignedEntities:p}=Zt(e,o,i),m=b=>{let y=b.entities.length>1?[{type:"button",text:$("rooms.turn_off_area_lights",t),icon:"mdi:lightbulb-off-outline",visibility:[yt(b.entities.map(_=>qe(_,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:b.entities}}}]:void 0;return[Vt(b.area,{headingStyle:"subtitle",badges:y}),...b.entities.map(_=>ce(e,_,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))]};for(let b of h){let y=[ee(b.floor.name,Rt(b.floor)),...b.areaGroups.flatMap(m)];c.push({type:"grid",column_span:3,cards:y})}u.length>0&&c.push({type:"grid",column_span:3,cards:[ee($("rooms.other_areas",t),"mdi:home-group"),...u.flatMap(m)]}),p.length>0&&c.push({type:"grid",column_span:3,cards:[ee($("lights.unassigned",t),"mdi:lightbulb-group-outline"),...p.map(b=>ce(e,b,{featuresPosition:"bottom",gridOptions:{columns:6}}))]}),c.length===0&&c.push({type:"grid",column_span:3,cards:[ze($("lights.no_lights",t),"mdi:lightbulb-off-outline")]});let g=En(e,i,t,o,{includeFullViewButton:!1});g&&c.push(g);let f=Oe(i,t,Wt(e,i,n),3);return f&&c.push(f),{title:$("views.lights",t),path:"lights",icon:"mdi:lightbulb-group-outline",type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}function ls(i,e){let t=Ce(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a={excludedVehicleEntitySet:r},o=[...de(e,"climate",i,a),...de(e,"cover",i,a),...de(e,"fan",i,a),...de(e,"humidifier",i,a),...de(e,"water_heater",i,a)],s=Kr(e,o,i,t,(d,c)=>d.startsWith("cover.")?ei(e,d,{useEntityNameOnly:c,gridOptions:{columns:6}}):ce(e,d,{useEntityNameOnly:c,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}),{title:$("climate.thermostats",t),icon:"mdi:thermostat"});s.length===0&&s.push({type:"grid",cards:[ze($("climate.no_devices",t),"mdi:thermostat-off")]});let l=Oe(i,t,Wt(e,i,n),3);return l&&s.push(l),{title:$("views.climate",t),path:"climate",icon:"mdi:thermostat",type:"sections",max_columns:3,dense_section_placement:!0,sections:s}}function cs(i,e){let t=Ce(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a=yn(e,i,r),o=e?.entities||{},s=a.filter(h=>o[h]?.platform==="music_assistant"),l=a.filter(h=>o[h]?.platform!=="music_assistant"),d=[];if(s.length>0){let h=e?.devices||{},u=null;for(let p of s){let m=o[p],g=m?.device_id?h[m.device_id]:null,f=m?.config_entry_id||g?.primary_config_entry||(Array.isArray(g?.config_entries)?g.config_entries[0]:null)||null;if(f){u=f;break}}d.push({type:"grid",column_span:3,cards:[{type:"custom:mj-music-card",language:t,default_tab:"library",entities:s,...u?{config_entry_id:u}:{},excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full",rows:"auto"}}]}),l.length>0&&d.push({type:"grid",column_span:3,cards:[ee($("media.other_players",t),"mdi:television-speaker"),...l.map(p=>qt(e,p,{gridOptions:{columns:12}}))]})}else{if(a.length>0){let h=[],u=[];for(let p of a){let f=(e?.states?.[p]?.attributes?.device_class==="tv"?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(b=>qe(p,b));h.push(...f),u.push(qt(e,p,{gridOptions:{columns:12},visibility:[yt(f)]}))}d.push({type:"grid",column_span:3,visibility:[yt(h)],cards:[ee($("sections.playing_now",t),"mdi:speaker-play",{badges:[{type:"button",text:$("actions.pause_all",t),icon:"mdi:pause",tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:a}}}]}),...u]})}d.push(...Kr(e,a,i,t,(h,u)=>qt(e,h,{useEntityNameOnly:u,gridOptions:{columns:12}}),{title:$("media.unassigned",t),icon:"mdi:speaker-multiple"}))}d.length===0&&d.push({type:"grid",cards:[ze($("media.no_players",t),"mdi:speaker-off")]});let c=Oe(i,t,Wt(e,i,n),3);return c&&d.push(c),{title:$("views.media",t),path:"media",icon:"mdi:speaker-multiple",type:"sections",max_columns:3,dense_section_placement:!0,sections:d}}var Fd=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","vibration","problem"]);function zd(i,e){let t=i?.states?.[e],n=String(t?.attributes?.friendly_name||e).trim(),r=ft(i,e),a=r&&i?.areas?.[r]?.name?String(i.areas[r].name).trim():"",o=Ne(i,e),s="";if(o?.device_id){let h=o.device_id,u=new Set;for(;h&&!u.has(h);){u.add(h);let p=i?.devices?.[h];if(!p)break;let m=String(p.name_by_user||p.name||"").trim();m&&(s=m),h=p.parent_device_id||p.via_device_id_parent||null}}let l=n;if(s&&!l.toLowerCase().includes(s.toLowerCase())&&l.toLowerCase()!==a.toLowerCase()&&(l=`${s} ${l}`),!a)return l;if(l.toLowerCase().startsWith(a.toLowerCase())){let h=l.slice(a.length).replace(/^[\s\-–—·:]+/,"").trim();if(h.length>=2)l=h.charAt(0).toUpperCase()+h.slice(1);else return a}let d=l.replace(/\s+sensor$/i,"").trim(),c=d.length>=2?d:l;return`${a} \xB7 ${c}`}function ds(i,e){let t=Ce(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a={excludedVehicleEntitySet:r},o=de(e,"camera",i,a),s=de(e,"lock",i,a),l=de(e,"alarm_control_panel",i,a),d=Io(e,i,r),c=_n(e,i,r),h=de(e,"button",i,a),u=new Map,p=new Map,m=new Set,g=new Set(o.map(T=>Ne(e,T)?.device_id).filter(Boolean));for(let T of c){let k=Ne(e,T)?.device_id;k&&g.has(k)&&(m.add(T),u.has(k)||u.set(k,[]),u.get(k).push(T))}for(let T of h){let k=Ne(e,T)?.device_id;k&&g.has(k)&&T.toLowerCase().includes("siren")&&p.set(k,T)}let f=de(e,"valve",i,a),b=Array.from(new Set([...s,...f,...d,...c.filter(T=>{if(m.has(T))return!1;let k=e?.states?.[T]?.attributes?.device_class||"";return Fd.has(k)})])),y=c.filter(T=>!m.has(T)&&!b.includes(T)),_=Array.from(m),w=[],v=[];b.length>0&&v.push({kind:"security_perimeter",entities:b,navigation_path:"#security-perimeter"});let S=Array.from(new Set([...y,..._]));if(S.length>0&&v.push({kind:"security_presence",entities:S,navigation_path:"#security-activity"}),v.length>0||l.length>0){let T=[ee($("security.overview",t),"mdi:shield-home-outline"),...l.map(k=>({type:"alarm-panel",entity:k,grid_options:{columns:12}}))];v.length>0&&T.push({type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:v,grid_options:{columns:"full"}}),w.push({type:"grid",column_span:2,cards:T})}for(let T of o){let M=Ne(e,T)?.device_id,P=ft(e,T),E=P?e?.areas?.[P]:null,I=E?.name||e?.states?.[T]?.attributes?.friendly_name||T,R=((M?u.get(M):null)||[]).slice(0,4).map(H=>({type:"entity",entity:H,show_state:!1,tap_action:{action:"more-info"}})),q=M?p.get(M):null;q&&R.push({type:"button",icon:"mdi:bullhorn-outline",text:e?.states?.[q]?.attributes?.friendly_name||"Siren",tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:q}}}),w.push({type:"grid",column_span:o.length===1?2:1,cards:[ee(I,"mdi:cctv",{navigationPath:E?`room_${E.area_id}`:void 0,badges:R}),gi(T)]})}b.length>0&&w.push({type:"grid",column_span:2,cards:[ee($("security.doors_and_safety",t),"mdi:shield-lock-outline"),...b.map(T=>{let k=T.startsWith("lock.")||T.startsWith("valve.");return ce(e,T,{name:zd(e,T),compact:!k,inlineControl:k,gridOptions:k?{columns:12}:{columns:6}})})]}),y.length>0&&w.push(...Kr(e,y,i,t,(T,k)=>ce(e,T,{useEntityNameOnly:k,compact:!0,gridOptions:{columns:6}}),{title:$("security.indoor_activity",t),icon:"mdi:motion-sensor",columnSpan:2})),w.length===0&&w.push({type:"grid",column_span:2,cards:[ze($("security.no_devices",t),"mdi:shield-check-outline")]});let x=[es(e,i,t,b),ts(e,i,t,S)].filter(Boolean);x.length>0&&w.push({type:"grid",column_span:2,cards:x});let L=Oe(i,t,Wt(e,i,n),2);return L&&w.push(L),{title:$("views.security",t),path:"security",icon:"mdi:shield-home-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:w}}function us(i,e){let t=Ce(i,e),{vehicles:n}=Le(e,i),r=de(e,"calendar",i),a=de(e,"todo",i),o=[];r.length>0&&o.push({type:"grid",column_span:a.length>0?1:2,cards:[ee($("calendar.schedule",t),"mdi:calendar-month-outline"),{type:"calendar",initial_view:"listWeek",entities:r,grid_options:{columns:"full"}}]}),a.length>0&&o.push({type:"grid",column_span:r.length>0?1:2,cards:[ee($("calendar.todo_lists",t),"mdi:checkbox-marked-outline"),...a.map(l=>({type:"todo-list",entity:l,hide_completed:!0}))]}),o.length===0&&o.push({type:"grid",column_span:2,cards:[ze($("calendar.no_calendars",t),"mdi:calendar-blank-outline")]});let s=Oe(i,t,Wt(e,i,n),2);return s&&o.push(s),{title:$("views.calendar",t),path:"calendar",icon:"mdi:calendar-month-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:o}}function hs(i,e){let t=Ce(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),o=[{type:"grid",column_span:3,cards:[{type:"custom:mj-sensors-card",show_filters:!0,excluded_entities:Array.from(new Set([...i?.exclusions?.entities||[],...Array.from(r)])),excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}],s=Oe(i,t,Wt(e,i,n),3);return s&&o.push(s),{title:$("views.sensors",t),path:"sensors",icon:"mdi:chart-box-outline",type:"sections",max_columns:3,sections:o}}function ps(i,e){let t=Ce(i,e),{vehicles:n}=Le(e,i),r=[{type:"grid",column_span:3,cards:[{type:"custom:mj-automations-card",show_filters:!0,excluded_entities:i?.exclusions?.entities||[],grid_options:{columns:"full"}}]}],a=Oe(i,t,Wt(e,i,n),3);return a&&r.push(a),{title:$("views.automations",t),path:"automations",icon:"mdi:robot-outline",type:"sections",max_columns:3,sections:r}}function ms(i,e){let t=Ce(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a=[{type:"grid",column_span:2,cards:[{type:"custom:mj-weather-card",entity:"",home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],mode:"full",outdoor_entities:i?.weather?.outdoor_entities||[],outdoor_area_ids:i?.weather?.outdoor_area_ids||[],excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle",grid_options:{columns:"full"}}]}],o=Oe(i,t,Wt(e,i,n,r),2);return o&&a.push(o),{title:$("views.weather",t),path:"weather",icon:"mdi:weather-partly-cloudy",type:"sections",max_columns:2,sections:a}}function $n(i,e,t,n=null){return{hasEnergy:Qe(i,e,n),hasVehicles:t.length>0}}function Yr(i){return{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}function ti(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function gs(i,e){let t=Ce(i,e),{vehicles:n}=Le(e,i),r=fn(e,i),a=vn(e,i),o=Yr(i),s=[];s.push({type:"grid",column_span:1,cards:[{type:"custom:mj-system-health-card",mode:"attention",max_items_per_group:6,show_heading:!0,...o,grid_options:{columns:"full"}}]});let l=[ee($("system.quick_access",t),"mdi:wrench-outline"),ti($("views.devices",t),$("system.devices_count",t,{count:r.length}),"mdi:devices","primary","system_devices"),ti($("views.batteries",t),a.lowBatteryEntities.length>0?$("system.low_batteries_count",t,{count:a.lowBatteryEntities.length}):$("system.all_good",t),a.lowBatteryEntities.length>0?"mdi:battery-alert":"mdi:battery-check-outline",a.lowBatteryEntities.length>0?"red":"green","system_batteries",6,{...a.lowBatteryEntities.length>0?{badgeColor:"red",badgeCount:a.lowBatteryEntities.length}:{},liveMetric:"low_batteries",liveConfig:o})];i?.system?.show_updates!==!1&&l.push(ti($("views.updates",t),a.pendingUpdateEntities.length>0?$("system.updates_count",t,{count:a.pendingUpdateEntities.length}):$("system.all_good",t),"mdi:update",a.pendingUpdateEntities.length>0?"blue":"green","system_updates",6,{...a.pendingUpdateEntities.length>0?{badgeColor:"blue",badgeCount:a.pendingUpdateEntities.length}:{},liveMetric:"pending_updates",liveConfig:o})),i?.system?.show_unavailable!==!1&&l.push(ti($("views.unavailable",t),a.unavailableEntities.length>0?$("system.unavailable_count",t,{count:a.unavailableEntities.length}):$("system.all_good",t),a.unavailableEntities.length>0?"mdi:cloud-off-outline":"mdi:check-circle-outline",a.unavailableEntities.length>0?"orange":"green","system_unavailable",6,{...a.unavailableEntities.length>0?{badgeColor:"orange",badgeCount:a.unavailableEntities.length}:{},liveMetric:"unavailable",liveConfig:o})),i?.system?.show_repairs!==!1&&l.push(ti($("views.repairs",t),$("system.ha_admin",t),"mdi:wrench-check-outline","neutral","/config/repairs"));let d=Object.keys(e?.states||{}).find(u=>u.startsWith("sensor.")&&u.includes("backup")&&u.includes("last_successful")),c=Object.keys(e?.states||{}).find(u=>u.startsWith("sensor.")&&u.includes("backup")&&u.includes("manager_state"));if(d||c){let u=d?e.states[d]?.state:null,p=c?e.states[c]?.state:null,m=u&&u!=="unknown"&&u!=="unavailable"&&p!=="error",g=m?$("system.backup_ok",t):$("system.backup_attention",t);if(m&&u){let f=new Date(u);if(!Number.isNaN(f.getTime())){let b=String(f.getHours()).padStart(2,"0"),y=String(f.getMinutes()).padStart(2,"0");g=`${$("system.backup_ok",t)} \xB7 ${b}:${y}`}}l.push(ti($("system.backup_title",t),g,m?"mdi:cloud-check-outline":"mdi:cloud-alert-outline",m?"green":"orange","/config/backup",6,{...m?{}:{showBadge:!0,badgeColor:"red"},liveMetric:"backup",liveConfig:o}))}l.push(ti($("system.open_settings",t),$("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard")),s.push({type:"grid",column_span:1,cards:l});let h=Oe(i,t,$n(e,i,n),2);return h&&s.push(h),{title:$("views.system",t),path:"system",icon:"mdi:cog-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:s}}function fs(i,e,t){let n=Ce(i,e),{vehicles:r}=Le(e,i),a=Oe(i,n,$n(e,i,r),3),o=[];if(t==="devices")return o.push({type:"grid",column_span:3,cards:[{type:"custom:mj-devices-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,show_unassigned:!0,excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}),a&&o.push(a),{title:$("views.devices",n),path:"system_devices",icon:"mdi:devices",subview:!0,type:"sections",max_columns:3,sections:o};if(t==="batteries")return o.push({type:"grid",column_span:3,cards:[{type:"custom:mj-batteries-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,excluded_entities:i?.exclusions?.entities||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}),a&&o.push(a),{title:$("views.batteries",n),path:"system_batteries",icon:"mdi:battery",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:o};if(t==="updates"){o.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"updates",show_heading:!0,...Yr(i),grid_options:{columns:"full"}}]});let l=Oe(i,n,$n(e,i,r),2);return l&&o.push(l),{title:$("views.updates",n),path:"system_updates",icon:"mdi:update",subview:!0,type:"sections",max_columns:2,sections:o}}o.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"unavailable",show_heading:!0,...Yr(i),grid_options:{columns:"full"}}]});let s=Oe(i,n,$n(e,i,r),2);return s&&o.push(s),{title:$("views.unavailable",n),path:"system_unavailable",icon:"mdi:alert-circle-outline",subview:!0,type:"sections",max_columns:2,sections:o}}function ys(i,e){if(!e||!i?.states?.[e])return!1;let t=i.states[e].state;return t!=="unknown"&&t!=="unavailable"&&t!==""}function bs(i,e,t){let n=i?.entities?.[e],r=n?.name||n?.original_name;if(r&&String(r).trim())return String(r).trim();let a=i?.states?.[e]?.attributes?.friendly_name||e;if(t&&a.toLowerCase().startsWith(t.toLowerCase())){let o=a.slice(t.length).replace(/^[\s\-–:]+/,"").trim();if(o)return o.charAt(0).toUpperCase()+o.slice(1)}return a}function _s(i){return(i.batterySectionEntities||[]).find(e=>{let t=e.toLowerCase();return t.includes("mileage")||t.includes("odometer")})}function qd(i,e){let t=[];if(e.plug&&i?.states?.[e.plug]&&(e.plug.startsWith("binary_sensor.")?t.push(qe(e.plug,"on")):(t.push(qe(e.plug,"plugged")),t.push(qe(e.plug,"connected")))),e.charging&&i?.states?.[e.charging]&&(e.charging.startsWith("binary_sensor.")?t.push(qe(e.charging,"on")):(t.push(qe(e.charging,"charging")),t.push(qe(e.charging,"Charging")))),t.length!==0)return t.length===1?t:[yt(t)]}function Vd(i,e,t){return bs(i,e,t).replace(/^Auto seat climate\s+/i,"Auto seat ").replace(/^Auto steering wheel heater$/i,"Auto wheel heat").replace(/^Steering wheel heater$/i,"Wheel heater").replace(/^Seat heater\s+/i,"Seat ").trim()}function vs(i,e,t={}){let{navigationPath:n="",showDetails:r=!1}=t,a=e.slots||{},o=a.chargeLimitMax||(a.chargingNumbers||[]).find(p=>/(limit|target)/i.test(p)&&!/min/i.test(p)),s=a.chargeLimitMin||null,l=(a.climateControls||[]).find(p=>p.startsWith("button.")&&i?.states?.[p]),d=(a.securityCovers||[]).find(p=>p.toLowerCase().includes("trunk")),c=(a.remoteButtons||[]).find(p=>p.toLowerCase().includes("wake")),h=_s(a),u={type:"custom:mj-vehicle-card",name:e.name,icon:e.icon||"mdi:car-electric",show_details:r,grid_options:{columns:"full"}};return n&&(u.navigation_path=n),a.battery&&(u.battery_entity=a.battery),a.range&&(u.range_entity=a.range),o&&(u.charge_limit_entity=o),s&&(u.charge_limit_min_entity=s),a.charging&&(u.charging_entity=a.charging),a.plug&&(u.plug_entity=a.plug),a.chargePower&&(u.charge_power_entity=a.chargePower),a.chargeTimeRemaining&&(u.charge_time_entity=a.chargeTimeRemaining),a.location&&(u.location_entity=a.location),a.timeToArrival&&(u.time_to_arrival_entity=a.timeToArrival),a.distanceToArrival&&(u.distance_to_arrival_entity=a.distanceToArrival),a.primaryLock&&(u.lock_entity=a.primaryLock),a.climate&&(u.climate_entity=a.climate),a.hvacBinary&&(u.hvac_entity=a.hvacBinary),l&&(u.preheat_button_entity=l),a.insideTemperature&&(u.inside_temp_entity=a.insideTemperature),a.outsideTemperature&&(u.outside_temp_entity=a.outsideTemperature),h&&(u.mileage_entity=h),a.securityDoorsAndWindows?.length>0&&(u.doors_windows_entities=a.securityDoorsAndWindows),a.chargingSwitches?.[0]&&(u.charge_switch_entity=a.chargingSwitches[0]),a.chargingButtons?.[0]&&(u.charge_button_entity=a.chargingButtons[0]),d&&(u.trunk_entity=d),c&&(u.wake_button_entity=c),u}function ws(i,e){let t=Ce(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a=Qe(e,i,r),o=n.length>0,s=[],l=[];for(let h of n){let u=h.slots;u.location&&e?.states?.[u.location]&&l.push(u.location),s.push({type:"grid",cards:[vs(e,h,{navigationPath:`vehicle_${h.slug}`,showDetails:!1})]})}let d=n.length===2?2:3;l.length>0&&s.push({type:"grid",column_span:d,cards:[ee($("vehicles.fleet_map",t),"mdi:map-marker-radius"),{type:"map",entities:l,aspect_ratio:"16:9",default_zoom:12,hours_to_show:24,grid_options:{columns:"full"}}]}),s.length===0&&s.push({type:"grid",cards:[ze($("vehicles.no_vehicles",t),"mdi:car-off")]});let c=Oe(i,t,{hasEnergy:a,hasVehicles:o},d);return c&&s.push(c),{title:$("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",type:"sections",max_columns:d,sections:s}}function xs(i,e,t){let n=Ce(i,e),{vehicles:r,vehicleEntityIdSet:a}=Le(e,i),o=Qe(e,i,a),s=r.length>0,l=r.find(v=>v.slug===t)||r[0];if(!l)return{title:$("views.vehicles",n),path:`vehicle_${t}`,subview:!0,type:"sections",max_columns:3,sections:[{type:"grid",cards:[ze($("vehicles.no_vehicles",n),"mdi:car-off")]},Oe(i,n,{hasEnergy:o,hasVehicles:s},3)].filter(Boolean)};let d=l.slots,c=[],h=!!(d.location&&e?.states?.[d.location]);c.push({type:"grid",column_span:h?1:2,cards:[vs(e,l,{showDetails:!0})]}),h&&c.push({type:"grid",column_span:1,cards:[{type:"map",entities:[d.location],aspect_ratio:"16:11",default_zoom:15,hours_to_show:24,grid_options:{columns:"full"}}]});let u=qd(e,d),p=(d.chargingSensors||[]).filter(v=>ys(e,v)),m=_s(d),g=(d.batterySectionEntities||[]).filter(v=>v!==m&&ys(e,v)),f=[ee($("vehicles.charging_control",n),"mdi:ev-station"),...d.chargingNumbers.map(v=>ce(e,v,{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",numericStyle:"slider",gridOptions:{columns:12}})),...d.chargingCoversAndLocks.map(v=>ce(e,v,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...p.map(v=>ce(e,v,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6},visibility:u})),...g.map(v=>ce(e,v,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];f.length>1&&c.push({type:"grid",cards:f});let b=(d.climateControls||[]).filter(v=>!v.startsWith("button."));if(d.climate||b.length>0){let v=[ee($("vehicles.climate_and_comfort",n),"mdi:air-conditioner")];d.climate&&v.push(ce(e,d.climate,{useEntityNameOnly:!0,inlineControl:!0}));for(let S of b){let x=S.startsWith("select."),L=Vd(e,S,l.name);v.push(ce(e,S,{name:L,compact:!x,featuresPosition:x?"bottom":void 0,gridOptions:{columns:6}}))}c.push({type:"grid",cards:v})}let y=[...d.securityLocks.filter(v=>v!==d.primaryLock),...d.securityCovers],_=(d.securityDoorsAndWindows||[]).map(v=>ce(e,v,{useEntityNameOnly:!0,compact:!0,color:"red",gridOptions:{columns:6},visibility:[qe(v,"on")]}));(y.length>0||_.length>0)&&c.push({type:"grid",cards:[ee($("vehicles.security_and_access",n),"mdi:car-door"),...y.map(v=>ce(e,v,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),..._]}),d.remoteButtons.length>0&&c.push({type:"grid",cards:[ee($("vehicles.remote_controls",n),"mdi:remote"),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:d.remoteButtons.map(v=>({entity:v,name:bs(e,v,l.name),color:"primary"})),grid_options:{columns:12}}]});let w=Oe(i,n,{hasEnergy:o,hasVehicles:s},2);return w&&c.push(w),{title:l.name,path:`vehicle_${l.slug}`,icon:l.icon,subview:!0,type:"sections",max_columns:2,dense_section_placement:!0,sections:c}}function Wd(i,e){if(customElements.get(i))return;class t extends HTMLElement{static async generate(r,a){return e(r,a)}}customElements.define(i,t)}var Ud=[["ll-strategy-dashboard-mj-home",(i,e)=>Po(Ye(i),e)],["ll-strategy-view-mj-home-home",(i,e)=>ns(Ye(i),e)],["ll-strategy-view-mj-home-room",(i,e)=>os(Ye(i),e,i.area_id)],["ll-strategy-view-mj-home-energy",(i,e)=>Vo(Ye(i),e)],["ll-strategy-view-mj-home-vehicles",(i,e)=>ws(Ye(i),e)],["ll-strategy-view-mj-home-vehicle",(i,e)=>xs(Ye(i),e,i.vehicle_slug)],["ll-strategy-view-mj-home-more",(i,e)=>rs(Ye(i),e)],["ll-strategy-view-mj-home-lights",(i,e)=>ss(Ye(i),e)],["ll-strategy-view-mj-home-climate",(i,e)=>ls(Ye(i),e)],["ll-strategy-view-mj-home-media",(i,e)=>cs(Ye(i),e)],["ll-strategy-view-mj-home-security",(i,e)=>ds(Ye(i),e)],["ll-strategy-view-mj-home-sensors",(i,e)=>hs(Ye(i),e)],["ll-strategy-view-mj-home-calendar",(i,e)=>us(Ye(i),e)],["ll-strategy-view-mj-home-automations",(i,e)=>ps(Ye(i),e)],["ll-strategy-view-mj-home-weather",(i,e)=>ms(Ye(i),e)],["ll-strategy-view-mj-home-system",(i,e)=>gs(Ye(i),e)],["ll-strategy-view-mj-home-system-detail",(i,e)=>fs(Ye(i),e,i.detail_mode)]];for(let[i,e]of Ud)Wd(i,e);So();window.customStrategies=window.customStrategies||[];window.customStrategies.some(i=>i.type==="mj-home"&&i.strategyType==="dashboard")||window.customStrategies.push({type:"mj-home",strategyType:"dashboard",name:"MJ Home dashboard",description:"Unified, minimalist, registry-driven dashboard with native Tile-style cards and HA popups."});
