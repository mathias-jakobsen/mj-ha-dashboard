var ln={en:{"card.name":"MJ Area card","card.description":"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, climate, and 1-tap light control.","status.lights_on":"{count} on","status.light_on":"1 on","status.lights_off":"All off","status.motion":"Motion","status.open":"Open","status.alert":"Alert","status.playing":"Playing","status.heating":"Heating","status.fan":"Fan active","action.toggle_lights":"Toggle lights","editor.area_id":"Area","editor.navigation_path":"Navigation path","editor.show_light_toggle":"Show light toggle button","editor.show_alerts":"Show active status tags","editor.show_color_glow":"Dynamic light color background","editor.show_brightness_bar":"Show subtle brightness bar","editor.enable_brightness_slide":"Horizontal slide to adjust brightness","editor.enable_hold_action":"Hold to turn off room lights & media"},da:{"card.name":"MJ Omr\xE5dekort","card.description":"Dynamisk omr\xE5dekort i native Tile-stil med lysfarve-/scene-gradient, lysstyrkeskalering, klima og 1-tryk lysstyring.","status.lights_on":"{count} t\xE6ndt","status.light_on":"1 t\xE6ndt","status.lights_off":"Slukket","status.motion":"Bev\xE6gelse","status.open":"\xC5ben","status.alert":"Alarm","status.playing":"Afspiller","status.heating":"Opvarmer","status.fan":"Bl\xE6ser aktiv","action.toggle_lights":"Skift lys","editor.area_id":"Omr\xE5de","editor.navigation_path":"Navigationssti","editor.show_light_toggle":"Vis lysknap","editor.show_alerts":"Vis aktive statusm\xE6rker","editor.show_color_glow":"Dynamisk baggrundsfarve fra lys","editor.show_brightness_bar":"Vis diskret lysstyrkelinje","editor.enable_brightness_slide":"Tr\xE6k vandret for at justere lysstyrke","editor.enable_hold_action":"Hold inde for at slukke lys & medier i rummet"}},Br=[255,193,7],Pr=[{key:"alert",deviceClasses:["moisture","smoke","gas","carbon_monoxide","tamper","problem"],labelKey:"status.alert",icon:"mdi:alert-circle",tone:"danger",pulse:!0},{key:"open",deviceClasses:["door","window","garage_door","opening"],labelKey:"status.open",icon:"mdi:door-open",tone:"orange",pulse:!1},{key:"motion",deviceClasses:["motion","occupancy","presence"],labelKey:"status.motion",icon:"mdi:motion-sensor",tone:"warning",pulse:!1}];function Go(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function _t(i,e="en",t={}){let r=(ln[e]||ln.en)[i]??ln.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function It(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Kt(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function xi(i){return Math.max(0,Math.min(255,Math.round(i)))}function Dr(i){let e=Math.max(1500,Math.min(8e3,Number(i)||2700))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[xi(t),xi(n),xi(r)]}function Ko(i){let e=i?.attributes||{};return Array.isArray(e.rgb_color)&&e.rgb_color.length===3?{rgb:e.rgb_color.map(t=>xi(t)),hasExplicitColor:!0}:e.color_temp_kelvin?{rgb:Dr(e.color_temp_kelvin),hasExplicitColor:!0}:e.color_temp?{rgb:Dr(Math.round(1e6/Number(e.color_temp))),hasExplicitColor:!0}:{rgb:Br,hasExplicitColor:!1}}function Yo(i,e){let t=i[0]-e[0],n=i[1]-e[1],r=i[2]-e[2];return Math.sqrt(t*t+n*n+r*r)}function Or(i){let e=Math.max(i[0],i[1],i[2]),t=Math.min(i[0],i[1],i[2]);return e===0?0:(e-t)/e}function Xo(i){if(!i.length)return[];let e=i.filter(a=>a.hasExplicitColor),n=[...e.length>0?e:i].sort((a,o)=>{let s=Or(a.rgb)*.7+a.brightnessRatio*.3;return Or(o.rgb)*.7+o.brightnessRatio*.3-s}),r=[];for(let a of n)if(!r.some(s=>Yo(s,a.rgb)<52)&&(r.push(a.rgb),r.length===3))break;return r}function Qo(i){let e=i?.attributes||{};if(e.brightness!==void 0&&e.brightness!==null)return!0;let t=Array.isArray(e.supported_color_modes)?e.supported_color_modes:[];return t.length===0?!1:t.some(n=>n&&n!=="onoff"&&n!=="unknown")}function Ve(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function jr(i,e=""){if(!i||i.state==="unavailable"||i.state==="unknown")return null;let t=Number(i.state);if(Number.isNaN(t))return null;let n=i.attributes?.unit_of_measurement||e,r=n==="%"?Math.round(t):Number(t.toFixed(1));return n==="%"?`${r}%`:`${r} ${n}`.trim()}function Hr(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var cn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._isDraggingBrightness=!1,this._dragThrottleTimerId=null,this._dragPostSettleTimerId=null,this._suppressNextClick=!1}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),this._dragPostSettleTimerId!==null&&(window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=null),this._isDraggingBrightness=!1}static getConfigForm(){return{schema:[{name:"area_id",required:!0,selector:{area:{}}},{name:"navigation_path",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"show_light_toggle",selector:{boolean:{}}},{name:"show_alerts",selector:{boolean:{}}},{name:"show_color_glow",selector:{boolean:{}}},{name:"show_brightness_bar",selector:{boolean:{}}},{name:"enable_brightness_slide",selector:{boolean:{}}},{name:"enable_hold_action",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return _t(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e){let t=Object.keys(e?.areas||{})[0]||"";return{area_id:t,navigation_path:t?`room_${t}`:"",show_light_toggle:!0,show_alerts:!0,show_color_glow:!0,show_brightness_bar:!0}}setConfig(e){if(!e?.area_id&&!e?.area)throw new Error("area_id is required");let t=e.area_id||e.area;this._config={area_id:t,navigation_path:e.navigation_path||`room_${t}`,show_light_toggle:e.show_light_toggle!==!1,show_alerts:e.show_alerts!==!1,show_color_glow:e.show_color_glow!==!1,show_brightness_bar:e.show_brightness_bar!==!1,enable_brightness_slide:e.enable_brightness_slide!==!1,enable_hold_action:e.enable_hold_action!==!1,excluded_entities:e.excluded_entities||[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.area_id||this._isDraggingBrightness)return;let t=this._computeSnapshot().signature;t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:6,min_rows:2}}_computeSnapshot(){let e=this._hass,t=this._config.area_id,n=Go(this._config,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},a=new Set(this._config.excluded_entities||[]),o=[],s=[],l=[],d=[],c=[],u=[],h=0,p=0,g=!1,m=!1,b=!1,f=!1,_=new Set,v=e?.devices||{},x=U=>{let Q=null,me=!1,z=U||null,C=0,W=new Set;for(;z&&!W.has(z)&&C<6;){W.add(z);let ie=v[z];if(!ie)break;ie.disabled_by!=null&&(me=!0),!Q&&ie.area_id&&(Q=ie.area_id),z=ie.parent_device_id||null,C+=1}return{area:Q,disabled:me}};if(e?.entities&&e?.states)for(let[U,Q]of Object.entries(e.entities)){if(a.has(U)||Q?.hidden===!0||Q?.hidden_by!=null||Q?.disabled_by!=null)continue;let me=Q?.device_id?x(Q.device_id):{area:null,disabled:!1};if(me.disabled||(Q?.area_id||me.area||null)!==t||Q?.entity_category==="diagnostic"||Q?.entity_category==="config")continue;let C=e.states[U];if(!C)continue;let W=U.split(".")[0];if(W==="light"){if(o.push(U),C.state==="on"){let ie=C.attributes?.brightness,pe=ie!=null?Math.max(.01,Math.min(1,Number(ie)/255)):1;h+=pe,Qo(C)&&(s.push(U),p+=pe);let H=Ko(C);u.push({rgb:H.rgb,hasExplicitColor:H.hasExplicitColor,brightnessRatio:pe})}}else if(W==="climate"&&C.attributes?.hvac_action==="heating")b=!0;else if(W==="fan"&&C.state==="on")f=!0;else if(W==="media_player"){let ie=C.attributes?.device_class==="tv";ie&&c.push(String(C.state||"")),(C.state==="playing"||ie&&C.state==="on")&&d.push({entityId:U,isTv:ie,title:String(C.attributes?.media_title||C.attributes?.app_name||"").trim(),source:String(C.attributes?.source||"").trim()})}else if(W==="binary_sensor"&&C.state==="on"&&this._config.show_alerts){let ie=C.attributes?.device_class;for(let pe of Pr)pe.deviceClasses.includes(ie)&&_.add(pe.key)}}let w=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,y=new Set(["on","playing","paused","buffering","idle"]),k=c.length>0&&!c.some(U=>y.has(U));for(let U of d)!U.isTv&&k&&(U.title&&w.test(U.title)||U.source&&w.test(U.source))||(g=!0,U.isTv&&(m=!0),l.push(U.entityId));let T=u.length,E=T>0?h/T:0,A=Math.round(E*100),L=s.length>0?Math.max(1,Math.min(100,Math.round(p/s.length*100))):A,M=Xo(u),$=r.temperature_entity_id?jr(e?.states?.[r.temperature_entity_id],"\xB0C"):null,P=r.humidity_entity_id?jr(e?.states?.[r.humidity_entity_id],"%"):null,B=[];if($&&B.push($),P&&B.push(P),B.length===0)if(T>0){let U=T===1?_t("status.light_on",n):_t("status.lights_on",n,{count:T});B.push(A<100?`${U} \xB7 ${A}%`:U)}else g?B.push(_t("status.playing",n)):o.length>0&&B.push(_t("status.lights_off",n));let Y=[];if(this._config.show_alerts){for(let U of Pr)_.has(U.key)&&Y.push({key:U.key,icon:U.icon,label:_t(U.labelKey,n),tone:U.tone,pulse:U.pulse});g&&Y.push({key:"playing",icon:m?"mdi:television-play":"mdi:music-note",label:_t("status.playing",n),tone:"success",pulse:!1}),b&&Y.push({key:"heating",icon:"mdi:fire",label:_t("status.heating",n),tone:"danger",pulse:!1}),f&&Y.push({key:"fan",icon:"mdi:fan",label:_t("status.fan",n),tone:"teal",pulse:!1})}let X=Y.slice(0,4),j=X.map(U=>`${U.key}:${U.icon}`).join(","),J=M.map(U=>U.join(",")).join(";"),re=`${n}|${r.name}|${r.icon}|${B.join("\xB7")}|${o.length}|${T}|${s.length}|${A}|${L}|${J}|${b?1:0}|${j}`;return{language:n,areaEntry:r,lightEntityIds:o,activeDimmableLightIds:s,activeMediaEntityIds:l,activeLightsCount:T,isAnyLightOn:T>0,averageBrightnessRatio:E,averageBrightnessPercent:A,dimmableAverageBrightnessPercent:L,sceneColors:M,isHeating:b,tempText:$,humidityText:P,metricText:B.join(" \xB7 "),statusBadges:X,signature:re}}_buildLightingStyles(e){if(!e.isAnyLightOn||!this._config.show_color_glow)return{cardBackground:"",cardBorder:"",iconBackground:"",iconForeground:"",barGradient:"",slideFill:"",slideEdge:""};let t=e.sceneColors.length>0?e.sceneColors:[Br],n=t[0],r=Math.max(.15,Math.min(1,e.averageBrightnessRatio)),a=.06+r*.14,o=.03+r*.07,s=.16+r*.24,l=.14+r*.16,d,c;t.length===1?(d=`linear-gradient(135deg, ${Ve(n,a)} 0%, ${Ve(n,o)} 100%), var(--ha-card-background, var(--card-background-color))`,c=`linear-gradient(90deg, ${Ve(n,.55)}, ${Ve(n,.92)})`):t.length===2?(d=`linear-gradient(125deg, ${Ve(t[0],a)} 0%, ${Ve(t[1],a)} 100%), var(--ha-card-background, var(--card-background-color))`,c=`linear-gradient(90deg, ${Ve(t[0],.85)}, ${Ve(t[1],.85)})`):(d=`linear-gradient(120deg, ${Ve(t[0],a)} 0%, ${Ve(t[1],a*.9)} 50%, ${Ve(t[2],a)} 100%), var(--ha-card-background, var(--card-background-color))`,c=`linear-gradient(90deg, ${Ve(t[0],.85)} 0%, ${Ve(t[1],.85)} 50%, ${Ve(t[2],.85)} 100%)`);let u=Ve(n,s),h=Ve(n,l),p=`rgb(${n[0]}, ${n[1]}, ${n[2]})`,g=`linear-gradient(90deg, ${Ve(n,.18)} 0%, ${Ve(n,.34)} 100%)`,m=Ve(n,.82);return{cardBackground:d,cardBorder:u,iconBackground:h,iconForeground:p,barGradient:c,slideFill:g,slideEdge:m}}_turnOffRoomLightsAndMedia(e){this._hass&&(Kt("medium"),e.isAnyLightOn&&e.lightEntityIds.length>0&&this._hass.callService("light","turn_off",{entity_id:e.lightEntityIds}),e.activeMediaEntityIds.length>0&&this._hass.callService("media_player","media_pause",{entity_id:e.activeMediaEntityIds}))}_toggleAreaLights(e,t){if(e.stopPropagation(),!this._hass||t.lightEntityIds.length===0)return;Kt("light");let n=t.isAnyLightOn?"turn_off":"turn_on";this._hass.callService("light",n,{entity_id:t.lightEntityIds})}_render(){if(!this.shadowRoot||!this._config?.area_id)return;let e=this._computeSnapshot(),{areaEntry:t,isAnyLightOn:n,activeLightsCount:r,lightEntityIds:a,activeDimmableLightIds:o,averageBrightnessPercent:s,dimmableAverageBrightnessPercent:l,isHeating:d,metricText:c,statusBadges:u,language:h}=e,p=this._buildLightingStyles(e),g=this._config.show_light_toggle&&a.length>0,m=this._config.enable_brightness_slide!==!1&&o.length>0,b=n&&this._config.show_brightness_bar&&s>0,f=r>1?`<span class="light-count-dot">${r}</span>`:"",_=g?`
        <button
          type="button"
          class="action-circle ${n?"on":""}"
          aria-label="${It(_t("action.toggle_lights",h))}"
          aria-pressed="${n?"true":"false"}"
        >
          <ha-icon icon="${n?"mdi:lightbulb":"mdi:lightbulb-outline"}"></ha-icon>
          ${f}
        </button>
      `:"",v=u.length>0?`
          <div class="status-cluster">
            ${u.map(A=>`
                  <span
                    class="status-dot tone-${A.tone} ${A.pulse?"is-pulse":""}"
                    title="${It(A.label)}"
                    aria-label="${It(A.label)}"
                  >
                    <ha-icon icon="${It(A.icon)}"></ha-icon>
                  </span>
                `).join("")}
          </div>
        `:"",x=n&&p.cardBackground?`background: ${p.cardBackground}; border-color: ${p.cardBorder};`:"",w=n&&p.iconBackground?`background: ${p.iconBackground}; color: ${p.iconForeground};`:"",y=m?`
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
          style="${w}"
        >${l}%</div>
      `:"",k=b?`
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
        style="${x}"
        tabindex="0"
        role="button"
        aria-label="${It(t.name)}"
      >
        ${y}
        <div class="top-row">
          <div class="room-icon" style="${w}">
            <ha-icon icon="${It(t.icon||"mdi:home-outline")}"></ha-icon>
          </div>
          <div class="top-right">
            ${v}
            ${_}
          </div>
        </div>
        <div class="bottom-block">
          <div class="room-name">${It(t.name)}</div>
          <div class="meta-line">
            ${c?`<span class="metrics ${d?"heating":""}">${It(c)}</span>`:""}
          </div>
        </div>
        ${k}
      </ha-card>
    `;let T=this.shadowRoot.querySelector("ha-card");if(T){let A=!1,L=0,M=0,$=null,P="idle",B=l,Y=l,X=null,j=this.shadowRoot.getElementById("brightness-slide-fill"),J=this.shadowRoot.getElementById("brightness-slide-pill"),re=this.shadowRoot.getElementById("brightness-bar-fill"),U=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)},Q=C=>{if(!this._hass||o.length===0)return;let W=Math.max(1,Math.min(100,Math.round(C)));W!==X&&(X=W,this._hass.callService("light","turn_on",{entity_id:o,brightness_pct:W}))},me=C=>{let W=Math.max(1,Math.min(100,Math.round(C)));Y=W,j&&(j.style.width=`${W}%`),re&&(re.style.width=`${W}%`),J&&(J.textContent=`${W}%`)},z=(C,W)=>{if(U(),$!==null&&C.pointerId!==$)return;let ie=P;P="idle",$=null,ie==="sliding"&&(T.classList.remove("is-sliding"),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),W||(Q(Y),Kt("light")),this._dragPostSettleTimerId!==null&&window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=window.setTimeout(()=>{if(this._dragPostSettleTimerId=null,this._isDraggingBrightness=!1,this.isConnected&&this._hass){let pe=this._computeSnapshot().signature;pe!==this._lastRenderSignature&&(this._lastRenderSignature=pe,this._render())}},320),window.setTimeout(()=>{this._suppressNextClick=!1},60))};T.addEventListener("pointerdown",C=>{C.button>0||C.target?.closest?.(".action-circle")||(A=!1,this._suppressNextClick=!1,L=C.clientX,M=C.clientY,$=C.pointerId,B=l,Y=B,X=null,P=m?"pending":"idle",U(),this._config.enable_hold_action!==!1&&(this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,P!=="sliding"&&(P="cancelled",A=!0,this._turnOffRoomLightsAndMedia(e))},520)))}),T.addEventListener("pointermove",C=>{if($===null||C.pointerId!==$)return;let W=C.clientX-L,ie=C.clientY-M;if((Math.abs(W)>10||Math.abs(ie)>10)&&U(),P==="pending"){if(Math.abs(ie)>=10&&Math.abs(ie)>=Math.abs(W)){P="cancelled";return}if(Math.abs(W)>=10&&Math.abs(W)>Math.abs(ie)*1.2){P="sliding",this._isDraggingBrightness=!0,this._suppressNextClick=!0,T.classList.add("is-sliding"),Kt("selection");try{T.setPointerCapture(C.pointerId)}catch{}}else return}if(P==="sliding"){C.stopPropagation();let pe=Math.max(120,T.getBoundingClientRect().width),H=W-Math.sign(W)*10,N=Math.round(H/(pe*.85)*100),ae=Math.max(1,Math.min(100,B+N));me(ae),this._dragThrottleTimerId===null&&(this._dragThrottleTimerId=window.setTimeout(()=>{this._dragThrottleTimerId=null,this._isDraggingBrightness&&Q(Y)},140))}}),T.addEventListener("pointerup",C=>z(C,!1)),T.addEventListener("pointercancel",C=>z(C,!0)),T.addEventListener("contextmenu",C=>{(A||P==="sliding")&&C.preventDefault()}),T.addEventListener("click",()=>{if(A||this._suppressNextClick){A=!1,this._suppressNextClick=!1;return}Kt("selection"),Hr(this._config.navigation_path)}),T.addEventListener("keydown",C=>{(C.key==="Enter"||C.key===" ")&&(C.preventDefault(),Kt("selection"),Hr(this._config.navigation_path))})}let E=this.shadowRoot.querySelector(".action-circle");E?.addEventListener("click",A=>this._toggleAreaLights(A,e)),E&&n&&w&&E.setAttribute("style",w)}};customElements.get("mj-area-card")||customElements.define("mj-area-card",cn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-area-card")||window.customCards.push({type:"mj-area-card",name:"MJ Area card",description:"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, heating indicator, and 1-tap light control.",preview:!0});var dn={en:{"card.name":"MJ Automations card","card.description":"Filterable automations directory with area grouping, active running count, and last-run times.","filter.recent":"Recent","filter.by_area":"By area","filter.running":"Running","filter.disabled":"Off","group.house_and_system":"House & system","group.other_areas":"Other areas","status.running":"Running","status.running_multi":"{count} running","time.just_now":"Just now","time.minutes_ago":"{count}m ago","time.hours_ago":"{count}h ago","time.days_ago":"{count}d ago","time.never":"Never triggered","state.off":"Off","toast.turned_on":"Enabled: {name}","toast.turned_off":"Disabled: {name}","empty.none":"No automations match this filter","empty.none_running":"No automations are currently running","search.placeholder":"Search automations...","search.toggle":"Search automations","search.clear":"Clear search","editor.show_filters":"Show filters"},da:{"card.name":"MJ Automatiseringskort","card.description":"Filtrerbar automatiseringsoversigt med rumopdeling, aktivt k\xF8rende t\xE6ller og seneste k\xF8rsel.","filter.recent":"Seneste","filter.by_area":"Efter rum","filter.running":"K\xF8rer","filter.disabled":"Sl\xE5et fra","group.house_and_system":"Hus & system","group.other_areas":"\xD8vrige omr\xE5der","status.running":"K\xF8rer","status.running_multi":"{count} k\xF8rer","time.just_now":"Lige nu","time.minutes_ago":"{count} min. siden","time.hours_ago":"{count} t. siden","time.days_ago":"{count} d. siden","time.never":"Aldrig k\xF8rt","state.off":"Sl\xE5et fra","toast.turned_on":"Sl\xE5et til: {name}","toast.turned_off":"Sl\xE5et fra: {name}","empty.none":"Ingen automatiseringer matcher dette filter","empty.none_running":"Ingen automatiseringer k\xF8rer aktivt lige nu","search.placeholder":"S\xF8g i automatiseringer...","search.toggle":"S\xF8g i automatiseringer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis filtre"}},Fr="mj_automations_filter_v3";function Jo(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function un(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Re(i,e="en",t={}){let r=(dn[e]||dn.en)[i]??dn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function We(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Zo(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function es(i,e){if(!i)return Re("time.never",e);let t=new Date(i),n=t.getTime();if(Number.isNaN(n))return Re("time.never",e);let r=String(t.getHours()).padStart(2,"0"),a=String(t.getMinutes()).padStart(2,"0"),o=`${r}:${a}`,s=Math.max(0,Math.floor((Date.now()-n)/1e3));if(s<60)return`${o} \xB7 ${Re("time.just_now",e)}`;let l=Math.floor(s/60);if(l<60)return`${o} \xB7 ${Re("time.minutes_ago",e,{count:l})}`;let d=Math.floor(l/60);if(d<24)return`${o} \xB7 ${Re("time.hours_ago",e,{count:d})}`;let c=String(t.getDate()).padStart(2,"0"),u=String(t.getMonth()+1).padStart(2,"0"),h=Math.floor(d/24);return`${c}.${u} ${o} \xB7 ${Re("time.days_ago",e,{count:h})}`}var hn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter=this._readStorage(Fr,"by_area"),this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._clockTimer=null}connectedCallback(){this._clockTimer===null&&(this._clockTimer=window.setInterval(()=>{this._hass&&this.isConnected&&this._renderResultsOnly()},3e4))}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clockTimer!==null&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Re(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0}}setConfig(e){this._config={show_filters:!0,excluded_entities:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectAutomations(){let e=this._hass;if(!e?.states)return[];let t=new Set(this._config.excluded_entities||[]),n=new Map;Object.values(e.areas||{}).forEach((o,s)=>{o?.area_id&&n.set(o.area_id,s)});let r=new Map;Object.values(e.floors||{}).forEach((o,s)=>{o?.floor_id&&r.set(o.floor_id,s)});let a=[];for(let[o,s]of Object.entries(e.states)){if(!o.startsWith("automation.")||t.has(o))continue;let l=e.entities?.[o];if(l&&(l.hidden===!0||l.hidden_by!=null||l.disabled_by!=null))continue;let d=l?.area_id||null,c=d?e.areas?.[d]:null,u=c?.name||"",h=c?.floor_id&&r.has(c.floor_id)?r.get(c.floor_id):999,p=d&&n.has(d)?n.get(d):999,g=s.attributes?.friendly_name||o,m=g;if(u&&g.toLowerCase().startsWith(u.toLowerCase())){let x=g.slice(u.length).replace(/^[\s\-–:]+/,"").trim();x&&(m=x.charAt(0).toUpperCase()+x.slice(1))}let b=s.state==="on",f=Math.max(0,Number(s.attributes?.current||0)),_=s.attributes?.last_triggered||null,v=_&&new Date(_).getTime()||0;a.push({entityId:o,name:g,shortName:m,areaId:d,areaName:u,floorRank:h,areaRank:p,icon:s.attributes?.icon||"mdi:robot-outline",isOn:b,runningCount:f,lastTriggeredRaw:_,lastTriggeredMs:v})}return a}_computeSignature(){let e=un(this._config,this._hass),n=this._collectAutomations().map(r=>`${r.entityId}:${r.isOn?1:0}:${r.runningCount}:${r.lastTriggeredMs}`).sort().join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=n?e.filter(l=>l.name.toLowerCase().includes(n)||l.areaName.toLowerCase().includes(n)):e,a=r.filter(l=>l.runningCount>0),o=(l,d)=>{let c=d?l.shortName:l.name,u=es(l.lastTriggeredRaw,t),h=[];!d&&l.areaName&&h.push(l.areaName),l.isOn||h.push(Re("state.off",t)),h.push(u);let p=l.runningCount>0?`<span class="running-badge">${We(l.runningCount>1?Re("status.running_multi",t,{count:l.runningCount}):Re("status.running",t))}</span>`:"";return`
        <div class="auto-row ${l.isOn?"is-on":"is-off"} ${l.runningCount>0?"is-running":""}" data-entity-id="${We(l.entityId)}">
          <span class="auto-icon">
            <ha-icon icon="${We(l.runningCount>0?"mdi:play-circle-outline":l.icon)}"></ha-icon>
          </span>
          <div class="auto-info">
            <div class="auto-title-line">
              <span class="auto-name">${We(c)}</span>
              ${p}
            </div>
            <span class="auto-meta">${We(h.join(" \xB7 "))}</span>
          </div>
          <button
            type="button"
            class="toggle-pill ${l.isOn?"on":"off"}"
            data-toggle-id="${We(l.entityId)}"
            aria-pressed="${l.isOn?"true":"false"}"
            aria-label="${We(l.name)}"
          >
            <span class="toggle-knob"></span>
          </button>
        </div>
      `};if(this._activeFilter==="by_area"){if(r.length===0)return`<div class="empty-state">${We(Re("empty.none",t))}</div>`;let l=[...r].sort((u,h)=>u.floorRank-h.floorRank||u.areaRank-h.areaRank||h.runningCount-u.runningCount||u.shortName.localeCompare(h.shortName)),d=new Map,c=!1;for(let u of l){let h=u.areaId?this._hass?.areas?.[u.areaId]:null,p=h?.floor_id?this._hass?.floors?.[h.floor_id]:null;p&&(c=!0);let g=p?.floor_id||(u.areaId?"__other_floor__":"__house_floor__");d.has(g)||d.set(g,{floorId:p?.floor_id||null,isHouseBucket:!u.areaId,floorTitle:p?p.name:u.areaId?Re("group.other_areas",t):Re("group.house_and_system",t),floorIcon:p?Jo(p):u.areaId?"mdi:home-group":"mdi:robot-outline",areas:new Map});let m=d.get(g),b=u.areaId||"__house__";if(!m.areas.has(b)){let f=h?.icon||"mdi:home-outline";m.areas.set(b,{title:u.areaName||Re("group.house_and_system",t),icon:u.areaId?f:"mdi:home-group",isHouse:!u.areaId,items:[]})}m.areas.get(b).items.push(u)}return Array.from(d.values()).map(u=>{let h=c?`<div class="floor-heading"><ha-icon icon="${We(u.floorIcon)}"></ha-icon><span>${We(u.floorTitle)}</span></div>`:"",p=Array.from(u.areas.values()).map(g=>`
                <div class="area-group">
                  ${!(c&&u.isHouseBucket&&g.isHouse)?`<div class="group-heading"><ha-icon icon="${We(g.icon)}"></ha-icon><span>${We(g.title)}</span></div>`:""}
                  <div class="auto-grid">
                    ${g.items.map(b=>o(b,!0)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${h}${p}</div>`}).join("")}let s=r;if(this._activeFilter==="running"?s=a.sort((l,d)=>d.runningCount-l.runningCount||d.lastTriggeredMs-l.lastTriggeredMs):this._activeFilter==="disabled"?s=r.filter(l=>!l.isOn).sort((l,d)=>l.name.localeCompare(d.name)):s=[...r].sort((l,d)=>d.runningCount-l.runningCount||d.lastTriggeredMs-l.lastTriggeredMs||l.name.localeCompare(d.name)),s.length===0){let l=this._activeFilter==="running"?"empty.none_running":"empty.none";return`<div class="empty-state">${We(Re(l,t))}</div>`}return`<div class="auto-grid">${s.map(l=>o(l,!1)).join("")}</div>`}_bindResultEvents(e){this.shadowRoot&&(this.shadowRoot.querySelectorAll(".toggle-pill").forEach(t=>{t.addEventListener("click",n=>{if(n.stopPropagation(),!this._hass)return;let r=t.getAttribute("data-toggle-id"),a=this._hass.states?.[r];if(!r||!a)return;let o=a.state==="on",s=a.attributes?.friendly_name||r;Zo("light"),this._hass.callService("automation",o?"turn_off":"turn_on",{entity_id:r}),this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Re(o?"toast.turned_off":"toast.turned_on",e,{name:s}),duration:3e3},bubbles:!0,composed:!0}))})}),this.shadowRoot.querySelectorAll(".auto-row").forEach(t=>{t.addEventListener("click",()=>{let n=t.getAttribute("data-entity-id");n&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:n},bubbles:!0,composed:!0}))})}))}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=un(this._config,this._hass),n=this._collectAutomations();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents(t)}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=un(this._config,this._hass),s=this._collectAutomations(),l=s.reduce((b,f)=>b+f.runningCount,0),d=s.filter(b=>!b.isOn).length,c=this._buildResultsHtml(s,o),u=[{key:"by_area",label:Re("filter.by_area",o),count:s.length,tone:""},{key:"recent",label:Re("filter.recent",o),count:s.length,tone:""},{key:"running",label:Re("filter.running",o),count:l,tone:l>0?"running-active":""},{key:"disabled",label:Re("filter.disabled",o),count:d,tone:""}];this.shadowRoot.innerHTML=`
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
                  ${u.map(b=>`
                        <button type="button" class="filter-chip ${b.tone} ${this._activeFilter===b.key?"active":""}" data-filter="${b.key}">
                          <span>${We(b.label)}</span>
                          <span class="chip-count">${b.count}</span>
                        </button>
                      `).join("")}
                </div>
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                  id="toggle-search"
                  aria-label="${We(Re("search.toggle",o))}"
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
                        value="${We(this._searchQuery)}"
                        placeholder="${We(Re("search.placeholder",o))}"
                      />
                      <button type="button" class="search-clear" id="clear-search" aria-label="${We(Re("search.clear",o))}">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `:""}
            `:""}
        <div class="results-container">${c}</div>
      </div>
    `;let h=this.shadowRoot.querySelector(".filter-strip");if(h){e>0&&(h.scrollLeft=e);let b=()=>{let f=h.scrollLeft>4,_=h.scrollLeft+h.clientWidth<h.scrollWidth-4;h.classList.toggle("has-more-left",f),h.classList.toggle("has-more-right",_)};h.addEventListener("scroll",b,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(b).observe(h),window.requestAnimationFrame(()=>{e>0&&(h.scrollLeft=e),b()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(b=>{b.addEventListener("click",()=>{let f=b.getAttribute("data-filter")||"recent";this._activeFilter=f,this._writeStorage(Fr,f),this._lastRenderSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-search");p&&p.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let g=this.shadowRoot.getElementById("search-input");if(g){if(n&&(g.focus(),r!==null&&a!==null))try{g.setSelectionRange(r,a)}catch{}g.addEventListener("input",()=>{this._searchQuery=g.value||"",this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}),g.addEventListener("keydown",b=>{b.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let m=this.shadowRoot.getElementById("clear-search");m&&m.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let b=this.shadowRoot.getElementById("search-input");b&&(b.value="",b.focus()),this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents(o)}};customElements.get("mj-automations-card")||customElements.define("mj-automations-card",hn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-automations-card")||window.customCards.push({type:"mj-automations-card",name:"MJ Automations card",description:"Native filterable automations directory with area grouping, active running counter, and last-run times.",preview:!0});var zr="mj_batteries_card_filter",qr="mj_batteries_card_sort",pn={en:{"card.name":"MJ Batteries card","card.description":"Visual battery monitor with health filters, level bars, and lowest-first sorting.","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter bar","filter.all":"All","filter.low":"Low","filter.medium":"Medium","filter.healthy":"Healthy","sort.lowest":"Lowest first","sort.area":"By area","search.toggle":"Search batteries","search.placeholder":"Filter by device or area...","search.clear":"Clear search","state.low":"Low","state.ok":"OK","group.other_areas":"House & system","empty.no_batteries":"No matching batteries found."},da:{"card.name":"MJ Batterikort","card.description":"Visuel batterioversigt med statusfiltre, niveau-bj\xE6lker og laveste-f\xF8rst sortering.","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterlinje","filter.all":"Alle","filter.low":"Lavt","filter.medium":"Mellem","filter.healthy":"OK","sort.lowest":"Laveste f\xF8rst","sort.area":"Efter rum","search.toggle":"S\xF8g i batterier","search.placeholder":"Filtrer efter enhed eller rum...","search.clear":"Ryd s\xF8gning","state.low":"Lavt","state.ok":"OK","group.other_areas":"Hus & system","empty.no_batteries":"Ingen matchende batterier fundet."}};function ts(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function is(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function vt(i,e="en"){return(pn[e]||pn.en)[i]??pn.en[i]??i}function wt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ns(i,e){let t=String(i||"").trim();if(!t)return"";if(e){let r=e.trim().toLowerCase();if(t.toLowerCase().startsWith(r)&&t.length>r.length){let o=t.slice(r.length).replace(/^[\s\-–—·:]+/,"").trim();o&&(t=o.charAt(0).toUpperCase()+o.slice(1))}}return t.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||t}function rs(i,e){return e?"mdi:battery-alert":i===null?"mdi:battery-check":i<=10?"mdi:battery-alert":i<=20?"mdi:battery-20":i<=30?"mdi:battery-30":i<=40?"mdi:battery-40":i<=50?"mdi:battery-50":i<=60?"mdi:battery-60":i<=70?"mdi:battery-70":i<=80?"mdi:battery-80":i<=90?"mdi:battery-90":"mdi:battery"}var mn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._activeFilter=this._readStorage(zr,"all"),this._sortMode=this._readStorage(qr,"lowest"),this._searchOpen=!1,this._searchQuery="",this._lastSignature="",this._shellMounted=!1,this._stripResizeObserver=null}connectedCallback(){this._hass&&this._render()}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._stripResizeObserver&&(this._stripResizeObserver.disconnect(),this._stripResizeObserver=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return vt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{low_battery_threshold:20,show_filters:!0}}setConfig(e){this._config={low_battery_threshold:20,show_filters:!0,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastSignature){this._render();return}this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&this._hass&&this._render()},350))}}_collectBatteries(){let e=this._hass;if(!e?.states)return[];let t=Number(this._config.low_battery_threshold??20),n=new Set(this._config.excluded_entities||[]),r=new Set(this._config.excluded_areas||[]),a=new Set(this._config.excluded_labels||[]),o=e.entities||{},s=e.devices||{},l=e.areas||{},d=e.floors||{},c=new Map(Object.values(d).map((p,g)=>[p.floor_id,g])),u=new Map(Object.values(l).sort((p,g)=>String(p.name||"").localeCompare(String(g.name||""))).map((p,g)=>[p.area_id,g])),h=[];for(let[p,g]of Object.entries(e.states)){let m=p.startsWith("sensor."),b=p.startsWith("binary_sensor.");if(!m&&!b||g?.attributes?.device_class!=="battery"||n.has(p)||!g||g.state==="unknown"||g.state==="unavailable")continue;let f=o[p];if(f&&(f.hidden===!0||f.hidden_by!=null||f.disabled_by!=null))continue;let _=[],v=f?.device_id||null,x=new Set;for(;v&&!x.has(v)&&_.length<6;){x.add(v);let Q=s[v];if(!Q)break;_.push(Q),v=Q.parent_device_id||null}let w=_[0]||null,y=_[_.length-1]||w;if(_.some(Q=>Q.disabled_by!=null))continue;let k=[...Array.isArray(f?.labels)?f.labels:[],..._.flatMap(Q=>Array.isArray(Q.labels)?Q.labels:[])];if(k.some(Q=>a.has(Q))||k.some(Q=>String(Q).toLowerCase().includes("vehicle")))continue;let T=_.find(Q=>Q.area_id)?.area_id||"",E=f?.area_id||T;if(E&&r.has(E))continue;let A=E?l[E]:null,L=A?.name||"",M=A?.floor_id&&c.has(A.floor_id)?c.get(A.floor_id):999,$=E&&u.has(E)?u.get(E):999,P=y?.name_by_user||y?.name||w?.name_by_user||w?.name||"",B=g.attributes?.friendly_name||p,Y=ns(P||B,L),X=null,j=!1,J="healthy",re=100,U=100;if(m){let Q=Number(g.state);if(Number.isNaN(Q))continue;X=Math.max(0,Math.min(100,Math.round(Q))),re=X,U=X,X<=t?J="low":X<=Math.max(t+20,40)?J="medium":J="healthy"}else j=g.state==="on",J=j?"low":"healthy",re=j?0:101,U=j?10:100;h.push({entityId:p,name:Y,friendlyName:B,areaId:E,areaName:L,floorRank:M,areaRank:$,numericLevel:X,isBinaryLow:j,bucket:J,sortValue:re,barPercent:U,icon:rs(X,j)})}return h}_renderBatteryCardHtml(e,t){let n=e.numericLevel!==null?`${e.numericLevel}%`:vt(e.isBinaryLow?"state.low":"state.ok",t);return`
      <button type="button" class="batt-card bucket-${e.bucket}" data-entity-id="${wt(e.entityId)}">
        <div class="batt-top">
          <span class="batt-icon">
            <ha-icon icon="${wt(e.icon)}"></ha-icon>
          </span>
          <div class="batt-meta">
            <span class="batt-name">${wt(e.name)}</span>
            ${e.areaName?`<span class="batt-area">${wt(e.areaName)}</span>`:""}
          </div>
          <span class="batt-pct">${wt(n)}</span>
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
    `;let t=this.shadowRoot.getElementById("batt-filter-strip");t&&(t.addEventListener("scroll",()=>this._syncStripOverflowFade(),{passive:!0}),typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(t))),this.shadowRoot.querySelectorAll(".filter-chip").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-filter")||"all";a!==this._activeFilter&&(this._activeFilter=a,this._writeStorage(zr,a),this._lastSignature="",this._render())})}),this.shadowRoot.getElementById("batt-sort-btn")?.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"lowest":"area",this._writeStorage(qr,this._sortMode),this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-search-toggle")?.addEventListener("click",()=>{this._searchOpen=!this._searchOpen;let r=this.shadowRoot.getElementById("batt-search-input");!this._searchOpen&&this._searchQuery&&(this._searchQuery="",r&&(r.value="")),this._lastSignature="",this._render(),this._searchOpen&&r&&r.focus()});let n=this.shadowRoot.getElementById("batt-search-input");n&&(n.addEventListener("input",()=>{this._searchQuery=n.value,this._lastSignature="",this._render()}),n.addEventListener("keydown",r=>{r.key==="Escape"&&(this._searchQuery="",n.value="",this._searchOpen=!1,this._lastSignature="",this._render())})),this.shadowRoot.getElementById("batt-search-clear")?.addEventListener("click",()=>{let r=this.shadowRoot.getElementById("batt-search-input");this._searchQuery?(this._searchQuery="",r&&(r.value="",r.focus())):this._searchOpen=!1,this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-results")?.addEventListener("click",r=>{let o=r.target?.closest?.(".batt-card")?.getAttribute("data-entity-id");o&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:o},bubbles:!0,composed:!0}))})}_render(){if(!this.shadowRoot||!this._hass)return;this._ensureShell();let e=is(this._config,this._hass),t=this._collectBatteries(),n=[e,this._config.show_filters!==!1?1:0,this._activeFilter,this._sortMode,this._searchOpen?1:0,this._searchQuery,t.map(h=>`${h.entityId}:${h.sortValue}:${h.bucket}`).join("|")].join("#");if(n===this._lastSignature)return;this._lastSignature=n;let r={all:t.length,low:t.filter(h=>h.bucket==="low").length,medium:t.filter(h=>h.bucket==="medium").length,healthy:t.filter(h=>h.bucket==="healthy").length},a=this._config.show_filters!==!1,o=this.shadowRoot.getElementById("batt-toolbar");if(o&&(o.hidden=!a),a){this.shadowRoot.querySelectorAll(".filter-chip").forEach(m=>{let b=m.getAttribute("data-filter")||"all";m.classList.toggle("active",this._activeFilter===b);let f=m.querySelector(".chip-label"),_=m.querySelector(".chip-count");f&&(f.textContent=vt(`filter.${b}`,e)),_&&(_.textContent=String(r[b]??0))});let h=this.shadowRoot.getElementById("batt-sort-icon"),p=this.shadowRoot.getElementById("batt-sort-label");h&&h.setAttribute("icon",this._sortMode==="area"?"mdi:floor-plan":"mdi:sort-ascending"),p&&(p.textContent=vt(this._sortMode==="area"?"sort.area":"sort.lowest",e));let g=this.shadowRoot.getElementById("batt-search-toggle");g&&(g.classList.toggle("active",!!(this._searchOpen||this._searchQuery)),g.setAttribute("aria-label",vt("search.toggle",e)))}let s=this.shadowRoot.getElementById("batt-search-bar");if(s){s.hidden=!(a&&this._searchOpen);let h=this.shadowRoot.getElementById("batt-search-input");h&&(h.setAttribute("placeholder",vt("search.placeholder",e)),h.value!==this._searchQuery&&(h.value=this._searchQuery));let p=this.shadowRoot.getElementById("batt-search-clear");p&&p.setAttribute("aria-label",vt("search.clear",e))}let l=this._searchQuery.trim().toLowerCase(),d=t.filter(h=>this._activeFilter!=="all"&&h.bucket!==this._activeFilter?!1:l?h.name.toLowerCase().includes(l)||h.areaName.toLowerCase().includes(l)||h.friendlyName.toLowerCase().includes(l):!0),c="";if(d.length===0)c=`<div class="empty-state">${wt(vt("empty.no_batteries",e))}</div>`;else if(this._sortMode==="area"){let h=[...d].sort((m,b)=>m.floorRank-b.floorRank||m.areaRank-b.areaRank||m.sortValue-b.sortValue||m.name.localeCompare(b.name)),p=new Map,g=!1;for(let m of h){let b=m.areaId?this._hass?.areas?.[m.areaId]:null,f=b?.floor_id?this._hass?.floors?.[b.floor_id]:null;f&&(g=!0);let _=f?.floor_id||"__other_floor__";p.has(_)||p.set(_,{floorId:f?.floor_id||null,floorTitle:f?.name||vt("group.other_areas",e),floorIcon:f?ts(f):"mdi:home-group",areas:new Map});let v=p.get(_),x=m.areaId||"__other__";if(!v.areas.has(x)){let w=b?.icon||"mdi:home-outline";v.areas.set(x,{title:m.areaName||vt("group.other_areas",e),icon:m.areaId?w:"mdi:home-group",isUnassigned:!m.areaId,items:[]})}v.areas.get(x).items.push(m)}c=Array.from(p.values()).map(m=>{let b=g?`<div class="floor-heading"><ha-icon icon="${wt(m.floorIcon)}"></ha-icon><span>${wt(m.floorTitle)}</span></div>`:"",f=Array.from(m.areas.values()).map(_=>`
                <div class="area-group">
                  ${!(g&&!m.floorId&&_.isUnassigned&&m.areas.size===1)?`<div class="group-heading"><ha-icon icon="${wt(_.icon)}"></ha-icon><span>${wt(_.title)}</span></div>`:""}
                  <div class="batt-grid">
                    ${_.items.map(x=>this._renderBatteryCardHtml(x,e)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${b}${f}</div>`}).join("")}else c=`
        <div class="batt-grid">
          ${[...d].sort((p,g)=>p.sortValue-g.sortValue||p.name.localeCompare(g.name)).map(p=>this._renderBatteryCardHtml(p,e)).join("")}
        </div>
      `;let u=this.shadowRoot.getElementById("batt-results");u&&(u.innerHTML=c),window.requestAnimationFrame(()=>this._syncStripOverflowFade())}getCardSize(){return 6}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-batteries-card")||customElements.define("mj-batteries-card",mn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-batteries-card")||window.customCards.push({type:"mj-batteries-card",name:"MJ Batteries card",description:"Visual battery monitor with health filters, level bars, and lowest-first sorting.",preview:!1});var gn={en:{"card.name":"MJ Cover card","card.description":"Native tile-style cover card with stateless (RTS) and My position support.","action.open":"Open","action.my":"My","action.stop":"Stop","action.close":"Close","state.open":"Open","state.closed":"Closed","state.opening":"Opening","state.closing":"Closing","editor.entity":"Cover entity","editor.name":"Name (optional)","editor.my_position_entity":"Favorite position button (optional)"},da:{"card.name":"MJ Gardinkort","card.description":"Gardinkort i native tile-stil med underst\xF8ttelse for RTS og favoritposition.","action.open":"Op","action.my":"My","action.stop":"Stop","action.close":"Ned","state.open":"\xC5ben","state.closed":"Lukket","state.opening":"\xC5bner","state.closing":"Lukker","editor.entity":"Gardin-entitet","editor.name":"Navn (valgfrit)","editor.my_position_entity":"Favoritposition-knap (valgfrit)"}};function as(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Yt(i,e="en"){return(gn[e]||gn.en)[i]??gn.en[i]??i}function Xt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function os(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}var fn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature=""}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"cover"}}},{name:"name",selector:{text:{}}},{name:"my_position_entity",selector:{entity:{domain:"button"}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Yt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("cover."))||"",name:"",my_position_entity:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-cover-card");this._config={name:"",my_position_entity:"",...e},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 2}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=as(t,e),r=e?.states?.[t.entity]||null,a=r?.attributes||{},o=a.assumed_state===!0,l=!!(Number(a.supported_features||0)&8),d=!!(t.my_position_entity&&e?.states?.[t.my_position_entity]&&e?.entities?.[t.my_position_entity]?.hidden_by==null&&e?.entities?.[t.my_position_entity]?.disabled_by==null),c=t.name||a.friendly_name||t.entity,u=a.icon||(!o&&r?.state==="open"?"mdi:blinds-open":"mdi:blinds"),h="";if(!o&&r){let g=`state.${r.state}`,m=Yt(g,n),b=a.current_position;b!=null&&!Number.isNaN(Number(b))?h=`${m} \xB7 ${Math.round(Number(b))}%`:h=m}let p=!o&&r?.state==="open";return{language:n,displayName:c,icon:u,subtitle:h,isAssumedState:o,isVisuallyOpen:p,supportsStop:l,hasMyButton:d}}_computeSignature(){let e=this._collectSnapshot();return`${e.language}|${e.displayName}|${e.subtitle}|${e.isAssumedState}|${e.isVisuallyOpen}|${e.supportsStop}|${e.hasMyButton}`}_render(){if(!this.shadowRoot)return;let e=this._collectSnapshot(),t=[{action:"open",icon:"mdi:arrow-up",label:Yt("action.open",e.language)}];e.hasMyButton&&t.push({action:"my",icon:"mdi:star-outline",label:Yt("action.my",e.language)}),e.supportsStop&&t.push({action:"stop",icon:"mdi:stop",label:Yt("action.stop",e.language)}),t.push({action:"close",icon:"mdi:arrow-down",label:Yt("action.close",e.language)});let n=e.isVisuallyOpen?"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)":"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",r=e.isVisuallyOpen?"var(--info-color, #03a9f4)":"var(--primary-text-color)";this.shadowRoot.innerHTML=`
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
            <ha-icon icon="${Xt(e.icon)}"></ha-icon>
          </span>
          <div class="text-col">
            <span class="cover-name">${Xt(e.displayName)}</span>
            ${e.subtitle?`<span class="cover-state">${Xt(e.subtitle)}</span>`:""}
          </div>
        </div>
        <div class="controls-bar" style="--cover-control-count: ${t.length};">
          ${t.map(o=>`
                <button type="button" class="ctrl-btn" data-cover-action="${o.action}" aria-label="${Xt(o.label)}" title="${Xt(o.label)}">
                  <ha-icon icon="${o.icon}"></ha-icon>
                  <span class="ctrl-label">${Xt(o.label)}</span>
                </button>
              `).join("")}
        </div>
      </ha-card>
    `;let a=this.shadowRoot.getElementById("cover-header");a&&a.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}),this.shadowRoot.querySelectorAll(".ctrl-btn").forEach(o=>{o.addEventListener("click",s=>{if(s.stopPropagation(),!this._hass)return;let l=o.getAttribute("data-cover-action");os("light"),l==="open"?this._hass.callService("cover","open_cover",{entity_id:this._config.entity}):l==="close"?this._hass.callService("cover","close_cover",{entity_id:this._config.entity}):l==="stop"?this._hass.callService("cover","stop_cover",{entity_id:this._config.entity}):l==="my"&&this._config.my_position_entity&&this._hass.callService("button","press",{entity_id:this._config.my_position_entity})})})}};customElements.get("mj-cover-card")||customElements.define("mj-cover-card",fn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-cover-card")||window.customCards.push({type:"mj-cover-card",name:"MJ Cover card",description:"Native tile-style cover card with stateless (RTS) and optional My position button support.",preview:!0});var bn={en:{"card.default_title":"Devices","card.description":"Human-friendly native-look device list with battery, update, and health indicators.","filter.all":"All","filter.battery":"Battery","filter.attention":"Attention","status.update_available":"Update","status.offline":"Offline","status.unavailable":"Unavailable","status.low_battery":"Low battery","empty.no_devices":"No devices found","empty.no_matches":"No devices match this filter","section.unassigned":"Other devices","section.other_areas":"Other areas","search.placeholder":"Search devices...","search.toggle":"Search devices","search.clear":"Clear search","editor.title":"Title","editor.area_id":"Area (optional)","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter pills","editor.show_manufacturer":"Show model subtitle","editor.show_unassigned":"Show unassigned devices","editor.compact":"Compact rows"},da:{"card.default_title":"Enheder","card.description":"Overskuelig enhedsliste i native stil med batteri-, opdaterings- og statusindikatorer.","filter.all":"Alle","filter.battery":"Batteri","filter.attention":"Opm\xE6rksomhed","status.update_available":"Opdatering","status.offline":"Offline","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","empty.no_devices":"Ingen enheder fundet","empty.no_matches":"Ingen enheder matcher filteret","section.unassigned":"\xD8vrige enheder","section.other_areas":"\xD8vrige omr\xE5der","search.placeholder":"S\xF8g i enheder...","search.toggle":"S\xF8g i enheder","search.clear":"Ryd s\xF8gning","editor.title":"Titel","editor.area_id":"Omr\xE5de (valgfrit)","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterknapper","editor.show_manufacturer":"Vis model som undertitel","editor.show_unassigned":"Vis enheder uden omr\xE5de","editor.compact":"Kompakte r\xE6kker"}},ss=[["light","mdi:lightbulb-outline"],["climate","mdi:thermostat"],["cover","mdi:blinds-horizontal"],["fan","mdi:air-purifier"],["media_player","mdi:speaker"],["camera","mdi:cctv"],["lock","mdi:lock-outline"],["siren","mdi:bullhorn-outline"],["switch","mdi:toggle-switch-outline"],["binary_sensor","mdi:motion-sensor"],["sensor","mdi:gauge"],["button","mdi:gesture-tap-button"],["update","mdi:package-up"]];function ls(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function yn(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ze(i,e="en"){return(bn[e]||bn.en)[i]??bn.en[i]??i}function Oe(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function cs(i,e){if(e)return"mdi:battery-alert";if(i===null||Number.isNaN(i))return"mdi:battery";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return t===100?"mdi:battery":`mdi:battery-${t}`}function ds(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function us(i){ds("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",i);let e=new Event("location-changed",{bubbles:!0,composed:!0});window.dispatchEvent(e)}var _n=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter="all",this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"area_id",selector:{area:{}}},{type:"grid",name:"",schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}},{name:"show_manufacturer",selector:{boolean:{}}},{name:"show_unassigned",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ze(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"",low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1}}setConfig(e){this._config={title:"",area_id:null,low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1,excluded_devices:[],excluded_areas:[],excluded_labels:[],compact:!1,...e||{}},this._activeFilter=this._loadSavedFilter(),this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeRenderSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeRenderSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 4}getGridOptions(){return{columns:12,min_columns:6}}_storageKey(){return`mj_devices_card:${this._config?.area_id||"all_areas"}:filter`}_loadSavedFilter(){try{let e=window.localStorage?.getItem(this._storageKey());if(e==="all"||e==="battery"||e==="attention")return e}catch{}return"all"}_saveFilter(e){try{window.localStorage?.setItem(this._storageKey(),e)}catch{}}_collectDeviceRecords(){let e=this._hass;if(!e?.devices)return[];let t=new Set(this._config.excluded_devices||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=this._config.area_id||null,o=Number(this._config.low_battery_threshold??20),s=e.devices||{},l=p=>{let g=[],m=new Set,b=p||null,f=0;for(;b&&!m.has(b)&&f<6;){m.add(b);let _=s[b];if(!_)break;g.push(_),b=_.parent_device_id||null,f+=1}return g},d=p=>{for(let g of l(p))if(g.area_id)return g.area_id;return null},c=p=>{let g=s[p];if(!g?.parent_device_id)return p;let m=d(g.parent_device_id);return!g.area_id||g.area_id===m?c(g.parent_device_id):p},u=new Map;for(let[p,g]of Object.entries(e.entities||{})){let m=g?.device_id;if(!m||g.hidden===!0||g.hidden_by!=null||g.disabled_by!=null||!e.states?.[p])continue;let b=c(m);u.has(b)||u.set(b,[]),u.get(b).push({entityId:p,entityEntry:g,stateObj:e.states[p]})}let h=[];for(let p of Object.values(s)){if(!p)continue;if(p.parent_device_id){let $=d(p.parent_device_id);if(!p.area_id||p.area_id===$)continue}let g=l(p.id);if(g.some($=>$.disabled_by!=null||t.has($.id))||r.size>0&&g.flatMap(P=>Array.isArray(P.labels)?P.labels:[]).some(P=>r.has(P)))continue;let m=d(p.id);if(a){if(m!==a)continue}else if(m&&n.has(m)||!m&&!this._config.show_unassigned)continue;let b=u.get(p.id)||[];if(b.length===0)continue;let f=null,_=null,v=!1,x=!1,w=!1,y=!1,k=!1,T=new Set;for(let{entityId:$,stateObj:P}of b){let B=$.split(".")[0];T.add(B);let Y=P?.state,X=P?.attributes?.device_class,j=$.toLowerCase();if(Y==="unavailable"&&(k=!0),B==="sensor"&&X==="battery"){x=!0;let J=Number(Y);Number.isNaN(J)||(f=Math.round(J),_=`${f}%`,J<=o&&(v=!0))}else B==="binary_sensor"&&X==="battery"&&(x=!0,Y==="on"&&(v=!0));B==="update"&&Y==="on"&&(w=!0),(B==="binary_sensor"&&(X==="connectivity"||j.endsWith("_online"))&&Y==="off"||B==="sensor"&&j.endsWith("_node_status")&&(Y==="dead"||Y==="unavailable"))&&(y=!0)}let E="mdi:devices";for(let[$,P]of ss)if(T.has($)){E=P;break}let A=p.name_by_user||p.name||p.id,L=[];if(this._config.show_manufacturer){let $=p.model||p.manufacturer||"";$&&$.toLowerCase()!==A.toLowerCase()&&L.push($)}let M=v||w||y||k;h.push({id:p.id,name:A,subtitle:L.join(" \xB7 "),areaId:m,areaName:m&&e.areas?.[m]?.name||"",icon:E,hasBattery:x,batteryPercentage:f,batteryText:_,isLowBattery:v,hasPendingUpdate:w,isOffline:y,hasUnavailable:k,needsAttention:M})}return h.sort((p,g)=>p.needsAttention!==g.needsAttention?p.needsAttention?-1:1:p.name.localeCompare(g.name))}_computeRenderSignature(){let e=yn(this._config,this._hass),n=this._collectDeviceRecords().map(r=>`${r.id}:${r.batteryText||""}:${r.isLowBattery?1:0}:${r.hasPendingUpdate?1:0}:${r.isOffline?1:0}:${r.hasUnavailable?1:0}`).join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_groupRecordsByFloorAndArea(e,t){if(this._config.area_id)return[{floorTitle:null,floorIcon:null,areaGroups:[{groupTitle:null,areaId:this._config.area_id,items:e}]}];let n=Object.values(this._hass?.areas||{}),r=Object.values(this._hass?.floors||{}),a=new Map,o=[];for(let u of e)u.areaId&&this._hass?.areas?.[u.areaId]?(a.has(u.areaId)||a.set(u.areaId,[]),a.get(u.areaId).push(u)):o.push(u);let s=new Set,l=[];for(let u of r){let h=[];for(let p of n)if(p.floor_id===u.floor_id&&!s.has(p.area_id)){s.add(p.area_id);let g=a.get(p.area_id);g&&g.length>0&&h.push({groupTitle:p.name,groupIcon:p.icon||"mdi:home-outline",areaId:p.area_id,items:g})}h.length>0&&l.push({floorTitle:u.name,floorIcon:ls(u),areaGroups:h})}let d=[];for(let u of n)if(!s.has(u.area_id)){s.add(u.area_id);let h=a.get(u.area_id);h&&h.length>0&&d.push({groupTitle:u.name,groupIcon:u.icon||"mdi:home-outline",areaId:u.area_id,items:h})}let c=l.length>0;return d.length>0&&l.push({floorTitle:c?Ze("section.other_areas",t):null,floorIcon:c?"mdi:home-group":null,areaGroups:d}),o.length>0&&l.push({floorTitle:c?Ze("section.unassigned",t):null,floorIcon:c?"mdi:devices":null,areaGroups:[{groupTitle:c?null:Ze("section.unassigned",t),groupIcon:"mdi:home-group",areaId:null,items:o}]}),l}_renderDeviceRow(e,t){let n=[];if(e.isOffline||e.hasUnavailable){let s=e.isOffline?Ze("status.offline",t):Ze("status.unavailable",t);n.push(`<span class="pill pill-warning"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${Oe(s)}</span>`)}if(e.hasPendingUpdate&&n.push(`<span class="pill pill-info"><ha-icon icon="mdi:update"></ha-icon>${Oe(Ze("status.update_available",t))}</span>`),e.hasBattery){let s=cs(e.batteryPercentage,e.isLowBattery),l=e.batteryText||Ze("status.low_battery",t),d=e.isLowBattery?"pill pill-danger":"pill pill-neutral";n.push(`<span class="${d}"><ha-icon icon="${s}"></ha-icon>${Oe(l)}</span>`)}let r=e.needsAttention?"device-row attention":"device-row",a=e.needsAttention?"device-icon attention":"device-icon",o=e.subtitle?`<div class="device-subtitle">${Oe(e.subtitle)}</div>`:"";return`
      <button
        type="button"
        class="${r}"
        data-device-id="${Oe(e.id)}"
        aria-label="${Oe(e.name)}"
      >
        <div class="${a}">
          <ha-icon icon="${Oe(e.icon)}"></ha-icon>
        </div>
        <div class="device-meta">
          <div class="device-name">${Oe(e.name)}</div>
          ${o}
        </div>
        <div class="device-badges">
          ${n.join("")}
          <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </div>
      </button>
    `}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=e.filter(o=>this._activeFilter==="battery"&&!o.hasBattery||this._activeFilter==="attention"&&!o.needsAttention?!1:n?o.name.toLowerCase().includes(n)||(o.subtitle||"").toLowerCase().includes(n)||(o.areaName||"").toLowerCase().includes(n):!0);return e.length===0?`<div class="empty-state">${Oe(Ze("empty.no_devices",t))}</div>`:r.length===0?`<div class="empty-state">${Oe(Ze("empty.no_matches",t))}</div>`:this._groupRecordsByFloorAndArea(r,t).map(o=>{let s=o.floorTitle?`<div class="floor-heading"><ha-icon icon="${Oe(o.floorIcon||"mdi:home-floor-a")}"></ha-icon><span>${Oe(o.floorTitle)}</span></div>`:"",l=o.areaGroups.map(d=>{let c=d.groupTitle?`<div class="group-header"><ha-icon icon="${Oe(d.groupIcon||"mdi:home-outline")}"></ha-icon><span>${Oe(d.groupTitle)}</span></div>`:"",u=d.items.map(h=>this._renderDeviceRow(h,t)).join("");return`<div class="device-group">${c}<div class="device-list">${u}</div></div>`}).join("");return`<div class="floor-section">${s}${l}</div>`}).join("")}_bindResultEvents(){this.shadowRoot&&this.shadowRoot.querySelectorAll(".device-row").forEach(e=>{e.addEventListener("click",()=>{let t=e.getAttribute("data-device-id");t&&us(`/config/devices/device/${t}`)})})}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=yn(this._config,this._hass),n=this._collectDeviceRecords();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents()}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-bar")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=yn(this._config,this._hass),s=this._collectDeviceRecords(),l=s.filter(_=>_.hasBattery).length,d=s.filter(_=>_.needsAttention).length,c=this._config.show_filters!==!1&&s.length>3,u=this._config.title||"",h=this._buildResultsHtml(s,o),p=c?`
        <div class="toolbar-row">
          <div class="filter-bar" role="tablist">
            <button type="button" class="filter-chip ${this._activeFilter==="all"?"active":""}" data-filter="all">
              ${Oe(Ze("filter.all",o))} <span class="chip-count">${s.length}</span>
            </button>
            ${l>0?`<button type="button" class="filter-chip ${this._activeFilter==="battery"?"active":""}" data-filter="battery">
                    ${Oe(Ze("filter.battery",o))} <span class="chip-count">${l}</span>
                  </button>`:""}
            ${d>0?`<button type="button" class="filter-chip ${this._activeFilter==="attention"?"active":""}" data-filter="attention">
                    ${Oe(Ze("filter.attention",o))} <span class="chip-count chip-alert">${d}</span>
                  </button>`:""}
          </div>
          <button
            type="button"
            class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
            id="toggle-search"
            aria-label="${Oe(Ze("search.toggle",o))}"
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
                  value="${Oe(this._searchQuery)}"
                  placeholder="${Oe(Ze("search.placeholder",o))}"
                />
                <button type="button" class="search-clear" id="clear-search" aria-label="${Oe(Ze("search.clear",o))}">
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
        ${u?`<div class="card-title">${Oe(u)}</div>`:""}
        ${p}
        <div class="results-container">${h}</div>
      </div>
    `;let g=this.shadowRoot.querySelector(".filter-bar");if(g){e>0&&(g.scrollLeft=e);let _=()=>{let v=g.scrollLeft>4,x=g.scrollLeft+g.clientWidth<g.scrollWidth-4;g.classList.toggle("has-more-left",v),g.classList.toggle("has-more-right",x)};g.addEventListener("scroll",_,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(_).observe(g),window.requestAnimationFrame(()=>{e>0&&(g.scrollLeft=e),_()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(_=>{_.addEventListener("click",()=>{let v=_.getAttribute("data-filter")||"all";this._activeFilter=v,this._saveFilter(v),this._lastRenderSignature=this._computeRenderSignature(),this._render()})});let m=this.shadowRoot.getElementById("toggle-search");m&&m.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let b=this.shadowRoot.getElementById("search-input");if(b){if(n&&(b.focus(),r!==null&&a!==null))try{b.setSelectionRange(r,a)}catch{}b.addEventListener("input",()=>{this._searchQuery=b.value||"",this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}),b.addEventListener("keydown",_=>{_.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let f=this.shadowRoot.getElementById("clear-search");f&&f.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let _=this.shadowRoot.getElementById("search-input");_&&(_.value="",_.focus()),this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents()}};customElements.get("mj-devices-card")||customElements.define("mj-devices-card",_n);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-devices-card")||window.customCards.push({type:"mj-devices-card",name:"MJ Devices card",description:"Human-friendly native-look device list with battery, update, and health indicators, GUI editor, and localStorage filter persistence.",preview:!0});var vn={da:{"card.default_title":"Elpriser","status.unavailable":"Ingen elprisdata tilg\xE6ngelig","status.now":"Nu","status.today":"I dag","status.tomorrow":"I morgen","status.both_days":"48 timer","status.tomorrow_pending":"Morgendagens priser frigives ca. kl. 13:00","view.chart":"Graf","view.timeline":"Tidslinje","tier.low":"Billig","tier.medium":"Normal","tier.high":"Dyr","tier.extreme":"Ekstremt dyr","kpi.lowest":"Laveste","kpi.highest":"H\xF8jeste","kpi.remaining_lowest":"Billigst tilbage","kpi.average":"Gennemsnit","planner.label":"Bedste tidspunkt","planner.badge":"Bedste","planner.average_prefix":"snit","planner.no_window":"Ikke nok kommende timer","inspect.lowest_tag":"Dagens laveste","inspect.highest_tag":"Dagens h\xF8jeste","inspect.best_window_tag":"Bedste vindue","inspect.period_tag":"Valgt periode","inspect.reset_now":"Tilbage til nu","legend.cheap":"Billig","legend.medium":"Normal","legend.expensive":"Dyr","legend.extreme":"Ekstrem spids","blocks.upcoming_title":"Prisperioder","unit.hour_short":"t","unit.currency_per_kwh":"kr./kWh"},en:{"card.default_title":"Energy prices","status.unavailable":"No electricity price data available","status.now":"Now","status.today":"Today","status.tomorrow":"Tomorrow","status.both_days":"48 hours","status.tomorrow_pending":"Tomorrow's prices are usually published around 13:00","view.chart":"Chart","view.timeline":"Timeline","tier.low":"Cheap","tier.medium":"Normal","tier.high":"Expensive","tier.extreme":"Extreme peak","kpi.lowest":"Lowest","kpi.highest":"Highest","kpi.remaining_lowest":"Lowest remaining","kpi.average":"Average","planner.label":"Best time window","planner.badge":"Best","planner.average_prefix":"avg","planner.no_window":"Not enough upcoming hours","inspect.lowest_tag":"Daily lowest","inspect.highest_tag":"Daily highest","inspect.best_window_tag":"Best window","inspect.period_tag":"Selected period","inspect.reset_now":"Back to now","legend.cheap":"Cheap","legend.medium":"Normal","legend.expensive":"Expensive","legend.extreme":"Extreme peak","blocks.upcoming_title":"Price periods","unit.hour_short":"h","unit.currency_per_kwh":"DKK/kWh"}},hs={entity:"Energy price sensor",title:"Card title (optional)",default_view:"Default view",default_range:"Default time range",default_window_hours:"Default best window duration (hours)",currency_suffix:"Currency unit override (optional)",display_language:"Display language",low_ratio:"Relative low price threshold ratio",high_ratio:"Relative high price threshold ratio",absolute_low_entity:"Absolute low price helper entity (always cheap)",absolute_low_price:"Absolute low price static fallback",absolute_medium_entity:"Absolute medium price helper entity (at least medium)",absolute_medium_price:"Absolute medium price static fallback",absolute_high_entity:"Absolute high price helper entity (always expensive)",absolute_high_price:"Absolute high price static fallback",show_threshold_lines:"Show horizontal threshold lines on chart",show_extreme_labels:"Show min and max price labels on chart",show_kpis:"Show lowest and highest summary tiles",show_planner:"Show best time window planner",show_periods:"Show price period chips",show_legend:"Show color legend"};function ps(i,e){let n=(i?.display_language&&i.display_language!=="auto"?i.display_language:i?.language)||e?.language||e?.locale?.language||"en";return String(n).split("-")[0].toLowerCase()}function ms(i,e){return e?.locale?.language?e.locale.language:i==="da"?"da-DK":"en-GB"}function de(i,e){return(vn[e]||vn.en)[i]||vn.en[i]||i}function Pe(i,e,t){if(typeof i!="number"||Number.isNaN(i))return"--";let n=ms(e,t);return i.toLocaleString(n,{minimumFractionDigits:2,maximumFractionDigits:2})}function ft(i){return String(i).padStart(2,"0")}function Qt(i,e){let t=new Date(i.getTime()+e*60*1e3);return`${ft(i.getHours())}:${ft(i.getMinutes())} - ${ft(t.getHours())}:${ft(t.getMinutes())}`}function gs(i,e){return`${ft(i.getHours())}:${ft(i.getMinutes())} - ${ft(e.getHours())}:${ft(e.getMinutes())}`}function Nt(i){return`${ft(i.getHours())}:${ft(i.getMinutes())}`}function ai(i,e){return i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate()}function Jt(i,e,t){return ai(i,e)?de("status.today",t):de("status.tomorrow",t)}var wn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._viewMode="chart",this._rangeMode="both",this._windowHours=2,this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._hasLoadedPreferences=!1,this._lastStateSignature=null,this._renderContext=null,this._chartGeometry=null,this._refreshTimerId=null}connectedCallback(){this._startMinuteRefreshTimer()}disconnectedCallback(){this._stopMinuteRefreshTimer()}_startMinuteRefreshTimer(){this._stopMinuteRefreshTimer(),this._refreshTimerId=window.setInterval(()=>{if(!this._hass)return;let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())},6e4)}_stopMinuteRefreshTimer(){this._refreshTimerId!==null&&(window.clearInterval(this._refreshTimerId),this._refreshTimerId=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:[{domain:"sensor"}]}}},{name:"title",selector:{text:{}}},{type:"expandable",title:"Defaults",icon:"mdi:tune",flatten:!0,schema:[{name:"default_view",selector:{select:{mode:"dropdown",options:[{label:"Chart",value:"chart"},{label:"Timeline",value:"timeline"}]}}},{name:"default_range",selector:{select:{mode:"dropdown",options:[{label:"Today",value:"today"},{label:"Tomorrow",value:"tomorrow"},{label:"48 hours",value:"both"}]}}},{name:"default_window_hours",selector:{number:{min:1,max:4,step:1,mode:"slider",unit_of_measurement:"h"}}},{name:"currency_suffix",selector:{text:{}}},{name:"display_language",selector:{select:{mode:"dropdown",options:[{label:"Automatic (Home Assistant language)",value:"auto"},{label:"Danish",value:"da"},{label:"English",value:"en"}]}}}]},{type:"expandable",title:"Price thresholds",icon:"mdi:cash-multiple",flatten:!0,schema:[{name:"low_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"high_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"absolute_low_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_low_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_medium_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_medium_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_high_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_high_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}}]},{type:"expandable",title:"Display options",icon:"mdi:eye-outline",flatten:!0,schema:[{name:"show_threshold_lines",selector:{boolean:{}}},{name:"show_extreme_labels",selector:{boolean:{}}},{name:"show_kpis",selector:{boolean:{}}},{name:"show_planner",selector:{boolean:{}}},{name:"show_periods",selector:{boolean:{}}},{name:"show_legend",selector:{boolean:{}}}]}],computeLabel:e=>hs[e.name]||e.name}}static getStubConfig(e,t=[]){let n=e?.states||{},a={entity:t.find(o=>{if(!o.startsWith("sensor."))return!1;let s=n[o]?.attributes||{};return Array.isArray(s.raw_today)||Array.isArray(s.today)||Array.isArray(s.prices)})||t.find(o=>/^sensor\.(energi_data_service|nordpool|tibber|epex|stromligning)/.test(o))||"sensor.energi_data_service",default_view:"chart",default_range:"both",default_window_hours:2,show_threshold_lines:!0,show_extreme_labels:!0,show_kpis:!0,show_planner:!0,show_periods:!0,show_legend:!0};return n["input_number.energy_price_threshold_low"]&&(a.absolute_low_entity="input_number.energy_price_threshold_low"),n["input_number.energy_price_threshold_medium"]&&(a.absolute_medium_entity="input_number.energy_price_threshold_medium"),n["input_number.energy_price_threshold_high"]&&(a.absolute_high_entity="input_number.energy_price_threshold_high"),a}setConfig(e){if(!e||!e.entity)throw new Error("Please specify an energy price sensor entity.");let t=this._config||{},n=t.entity!==e.entity,r={entity:e.entity,title:e.title||"",display_language:e.display_language||"auto",default_view:e.default_view==="timeline"?"timeline":"chart",default_range:["today","tomorrow","both"].includes(e.default_range)?e.default_range:"both",default_window_hours:[1,2,3,4].includes(Number(e.default_window_hours))?Number(e.default_window_hours):2,low_ratio:typeof e.low_ratio=="number"?e.low_ratio:.25,high_ratio:typeof e.high_ratio=="number"?e.high_ratio:.66,absolute_low_entity:e.absolute_low_entity||"",absolute_medium_entity:e.absolute_medium_entity||"",absolute_high_entity:e.absolute_high_entity||"",absolute_low_price:typeof e.absolute_low_price=="number"?e.absolute_low_price:null,absolute_medium_price:typeof e.absolute_medium_price=="number"?e.absolute_medium_price:null,absolute_high_price:typeof e.absolute_high_price=="number"?e.absolute_high_price:null,currency_suffix:e.currency_suffix||"",show_threshold_lines:e.show_threshold_lines!==!1,show_extreme_labels:e.show_extreme_labels!==!1,show_kpis:e.show_kpis!==!1,show_planner:e.show_planner!==!1,show_periods:e.show_periods!==!1,show_legend:e.show_legend!==!1};this._config=r,!this._hasLoadedPreferences||n?(this._viewMode=r.default_view,this._rangeMode=r.default_range,this._windowHours=r.default_window_hours,this._loadPreferences(),this._hasLoadedPreferences=!0):(t.default_view!==r.default_view&&(this._viewMode=r.default_view),t.default_range!==r.default_range&&(this._rangeMode=r.default_range),t.default_window_hours!==r.default_window_hours&&(this._windowHours=r.default_window_hours)),this._lastStateSignature=null,this._hass&&this._render()}_storageKey(){return`mj_energy_price_card_prefs:${this._config?.entity||"default"}`}_loadPreferences(){try{let e=window.localStorage?.getItem(this._storageKey());if(!e)return;let t=JSON.parse(e);t&&typeof t=="object"&&((t.viewMode==="chart"||t.viewMode==="timeline")&&(this._viewMode=t.viewMode),["today","tomorrow","both"].includes(t.rangeMode)&&(this._rangeMode=t.rangeMode),[1,2,3,4].includes(Number(t.windowHours))&&(this._windowHours=Number(t.windowHours)))}catch{}}_savePreferences(){try{window.localStorage?.setItem(this._storageKey(),JSON.stringify({viewMode:this._viewMode,rangeMode:this._rangeMode,windowHours:this._windowHours}))}catch{}}set hass(e){this._hass=e;let t=this._computeStateSignature();t!==this._lastStateSignature&&(this._lastStateSignature=t,this._render())}getCardSize(){return 7}getGridOptions(){return{columns:12,min_columns:6}}_computeStateSignature(){if(!this._hass||!this._config.entity)return"";let e=this._hass.states[this._config.entity],t=this._config.absolute_low_entity?this._hass.states[this._config.absolute_low_entity]?.state:"",n=this._config.absolute_medium_entity?this._hass.states[this._config.absolute_medium_entity]?.state:"",r=this._config.absolute_high_entity?this._hass.states[this._config.absolute_high_entity]?.state:"",a=Math.floor(Date.now()/6e4);return[e?.state,e?.last_updated,e?.attributes?.tomorrow_valid,t,n,r,this._hass.language,a].join("|")}_resolveThreshold(e,t){let n=this._config[e];if(n&&this._hass?.states?.[n]){let a=Number(this._hass.states[n].state);if(!Number.isNaN(a)&&Number.isFinite(a))return a}let r=this._config[t];return typeof r=="number"&&!Number.isNaN(r)?r:null}_parseRawEntries(e){if(!Array.isArray(e)||!e.length)return[];let t=e.map(r=>{if(!r||typeof r!="object")return null;let a=r.hour??r.start??r.startsAt??r.starts_at??r.start_time??r.time,o=r.price??r.value??r.total??r.price_per_kwh,s=new Date(a),l=Number(o);return Number.isNaN(s.getTime())||Number.isNaN(l)?null:{start:s,price:l}}).filter(Boolean).sort((r,a)=>r.start.getTime()-a.start.getTime()),n=t.length>=2?Math.max(15,Math.round((t[1].start.getTime()-t[0].start.getTime())/6e4)):60;return t.map(r=>({...r,intervalMinutes:n,key:r.start.toISOString()}))}_parseFlatPriceList(e,t){if(!Array.isArray(e)||!e.length)return[];let n=new Date,r=new Date(n.getFullYear(),n.getMonth(),n.getDate()+t,0,0,0,0),a=e.length>=92?15:60;return e.map((o,s)=>{let l=Number(o);if(Number.isNaN(l))return null;let d=new Date(r.getTime()+s*a*6e4);return{start:d,price:l,dayOffset:t,intervalMinutes:a,key:d.toISOString()}}).filter(Boolean)}_extractDayDatasets(e){let t=new Date,n=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),r=[],a=[];if(Array.isArray(e.raw_today)&&e.raw_today.length?r=this._parseRawEntries(e.raw_today).map(s=>({...s,dayOffset:0})):Array.isArray(e.today)&&e.today.length&&(r=this._parseFlatPriceList(e.today,0)),(e.tomorrow_valid===void 0?!0:!!e.tomorrow_valid)&&(Array.isArray(e.raw_tomorrow)&&e.raw_tomorrow.length?a=this._parseRawEntries(e.raw_tomorrow).map(s=>({...s,dayOffset:1})):Array.isArray(e.tomorrow)&&e.tomorrow.length&&(a=this._parseFlatPriceList(e.tomorrow,1))),!r.length){let s=Array.isArray(e.prices)?e.prices:Array.isArray(e.data)?e.data:null;if(s&&s.length){let l=this._parseRawEntries(s);r=l.filter(d=>ai(d.start,t)).map(d=>({...d,dayOffset:0})),a=l.filter(d=>ai(d.start,n)).map(d=>({...d,dayOffset:1}))}}return{todayRawSlots:r,tomorrowRawSlots:a,hasTomorrow:a.length>0}}_classifyDaySlots(e,t){if(!e.length)return{slots:[],minSlot:null,maxSlot:null,averagePrice:null,isExtremeDay:!1};let n=e[0],r=e[0],a=0;for(let c of e)a+=c.price,c.price<n.price&&(n=c),c.price>r.price&&(r=c);let o=a/e.length,s=r.price-n.price,l=t.high!==null&&n.price>=t.high&&r.price>=t.high,d=e.map(c=>{let u=c.key===n.key,h=c.key===r.key,p="medium";if(l&&h)p="extreme";else if(t.low!==null&&c.price<=t.low)p="low";else if(t.high!==null&&c.price>=t.high)p="high";else{let g=s>0?(c.price-n.price)/s:0;g<=this._config.low_ratio?p="low":g<=this._config.high_ratio?p="medium":p="high",t.medium!==null&&c.price>=t.medium&&p==="low"&&(p="medium")}return{...c,tier:p,isLowest:u,isHighest:h}});return{slots:d,minSlot:d.find(c=>c.isLowest)||d[0],maxSlot:d.find(c=>c.isHighest)||d[0],averagePrice:o,isExtremeDay:l}}_findBestUpcomingWindow(e,t,n){let r=t>0?e.filter(g=>g.start.getTime()+g.intervalMinutes*6e4>t):e;if(!r.length)return null;let a=r[0].intervalMinutes||60,o=Math.max(1,Math.round(n*60/a));if(r.length<o)return null;let s=-1,l=1/0;for(let g=0;g<=r.length-o;g+=1){let m=0,b=!0;for(let _=0;_<o;_+=1){let v=r[g+_];if(m+=v.price,_>0){let x=r[g+_-1],w=x.intervalMinutes*6e4,y=v.start.getTime()-x.start.getTime();if(Math.abs(y-w)>6e4){b=!1;break}}}if(!b)continue;let f=m/o;f<l&&(l=f,s=g)}if(s<0)return null;let d=r.slice(s,s+o),c=d[0],u=d[d.length-1],h=new Date(u.start.getTime()+u.intervalMinutes*6e4),p=d.map(g=>g.price);return{id:"best_window",kind:"best_window",tier:c.tier,dayOffset:c.dayOffset,start:c.start,end:h,averagePrice:l,minPrice:Math.min(...p),maxPrice:Math.max(...p),slots:d,keys:new Set(d.map(g=>g.key)),firstKey:c.key}}_groupUpcomingPeriods(e,t){let n=t>0?e.filter(a=>a.start.getTime()+a.intervalMinutes*6e4>t):e;if(!n.length)return[];let r=[];for(let a of n){let o=r[r.length-1];o&&o.tier===a.tier&&o.dayOffset===a.dayOffset?(o.slots.push(a),o.end=new Date(a.start.getTime()+a.intervalMinutes*6e4),o.priceSum+=a.price,o.minPrice=Math.min(o.minPrice,a.price),o.maxPrice=Math.max(o.maxPrice,a.price)):r.push({tier:a.tier,dayOffset:a.dayOffset,start:a.start,end:new Date(a.start.getTime()+a.intervalMinutes*6e4),slots:[a],priceSum:a.price,minPrice:a.price,maxPrice:a.price})}return r.slice(0,8).map(a=>({...a,id:`period:${a.start.toISOString()}:${a.end.toISOString()}`,kind:"period",averagePrice:a.priceSum/a.slots.length,keys:new Set(a.slots.map(o=>o.key))}))}_tierColorCss(e){switch(e){case"low":return"var(--energy-tier-low, var(--success-color, #43a047))";case"medium":return"var(--energy-tier-medium, var(--warning-color, #ffa600))";case"high":return"var(--energy-tier-high, var(--error-color, #db4437))";case"extreme":return"var(--energy-tier-extreme, #c026d3)";default:return"var(--primary-color)"}}_computeIndexSpanForKeys(e,t){if(!t||!t.size||!e.length)return null;let n=-1,r=-1;return e.forEach((a,o)=>{t.has(a.key)&&(n===-1&&(n=o),r=o)}),n===-1?null:{startIndex:n,endIndex:r}}_renderChartSvg(e,t,n,r,a,o,s,l){let f=e.map(D=>D.price),_=Math.min(...f,0),v=Math.max(...f,.5),x=_<0?Math.floor(_*2)/2:0,w=Math.ceil((v+.35)*2)/2,y=Math.max(.5,w-x),k=D=>216-(D-x)/y*174,T=k(0),E=4,A=[];for(let D=0;D<=E;D+=1){let I=x+y*D/E,G=k(I);A.push(`
        <line x1="42" y1="${G.toFixed(1)}" x2="600" y2="${G.toFixed(1)}" class="grid-line ${Math.abs(I)<.001?"zero-line":""}" />
        <text x="36" y="${(G+3.5).toFixed(1)}" text-anchor="end" class="axis-label">${Pe(I,s,this._hass)}</text>
      `)}let L=[];this._config.show_threshold_lines&&o&&[{value:o.low,tier:"low"},{value:o.medium,tier:"medium"},{value:o.high,tier:"high"}].forEach(I=>{if(typeof I.value=="number"&&I.value>=x&&I.value<=w){let G=k(I.value),se=this._tierColorCss(I.tier);L.push(`
            <line
              x1="42"
              y1="${G.toFixed(1)}"
              x2="600"
              y2="${G.toFixed(1)}"
              stroke="${se}"
              class="threshold-line"
            />
            <text
              x="604"
              y="${(G+3.2).toFixed(1)}"
              fill="${se}"
              class="threshold-label"
            >${Pe(I.value,s,this._hass)}</text>
          `)}});let M=e.length,$=558/Math.max(1,M),P=M>36?1.5:M>24?2.5:4,B=Math.max(2,$-P);this._chartGeometry={svgWidth:640,paddingLeft:42,paddingRight:40,plotWidth:558,slotCount:M};let Y="",X="",j=null;for(let D=1;D<e.length;D+=1)if(e[D].dayOffset!==e[D-1].dayOffset){j=42+D*$;let I=600-j;Y=`
          <rect
            x="${j.toFixed(1)}"
            y="42"
            width="${Math.max(0,I).toFixed(1)}"
            height="174"
            class="tomorrow-shade"
          />
        `,X=`
          <line x1="${j.toFixed(1)}" y1="32" x2="${j.toFixed(1)}" y2="216" class="midnight-line" />
          <text x="${(j+6).toFixed(1)}" y="12" class="day-divider-label">${de("status.tomorrow",s)}</text>
        `;break}let J="",re=this._computeIndexSpanForKeys(e,n?.keys),U=null;if(re&&this._config.show_planner){let D=42+re.startIndex*$,I=(re.endIndex-re.startIndex+1)*$,G=Math.min(578,Math.max(64,D+I/2));j!==null&&Math.abs(G-(j+26))<36&&(G=D+I/2),U=G,J=`
        <g class="best-window-overlay">
          <rect
            x="${D.toFixed(1)}"
            y="42"
            width="${I.toFixed(1)}"
            height="174"
            rx="4"
            class="best-window-band"
          />
          <rect
            x="${D.toFixed(1)}"
            y="42"
            width="${I.toFixed(1)}"
            height="3.5"
            rx="1.5"
            class="best-window-cap"
          />
          <text
            x="${G.toFixed(1)}"
            y="${24 .toFixed(1)}"
            text-anchor="middle"
            class="best-window-label"
          >${de("planner.badge",s)}</text>
        </g>
      `}let Q="",me=r?.keys||null,z=this._computeIndexSpanForKeys(e,me);if(z&&r){let D=42+z.startIndex*$,I=(z.endIndex-z.startIndex+1)*$,G=r.kind==="best_window"?"var(--primary-color)":this._tierColorCss(r.tier);Q=`
        <g class="selected-period-group">
          <rect
            x="${D.toFixed(1)}"
            y="42"
            width="${I.toFixed(1)}"
            height="174"
            rx="5"
            fill="${G}"
            stroke="${G}"
            class="selected-period-band"
          />
          <rect
            x="${D.toFixed(1)}"
            y="42"
            width="${I.toFixed(1)}"
            height="4"
            rx="2"
            fill="${G}"
            class="selected-period-cap"
          />
        </g>
      `}let C=[],W=[],ie=[],pe=[],H="",N=null,ae=M>40?6:M>24?4:3,be=!!(me&&me.size);e.forEach((D,I)=>{let G=D.start.getTime(),se=G+D.intervalMinutes*6e4,K=se<=t,te=G<=t&&t<se,Z=!be&&!!a&&D.key===a,we=be&&me.has(D.key),Te=be&&!me.has(D.key),ot=42+I*$+P/2,Ae=42+(I+.5)*$;Z&&(N=Ae);let $e=k(D.price),Be=Math.min($e,T),xe=Math.max(2,Math.abs(T-$e)),dt=Math.min(4,B/2,xe/2);if(C.push(`
        <g class="bar-group" data-slot-key="${D.key}" tabindex="0" role="button" aria-label="${Qt(D.start,D.intervalMinutes)} ${Pe(D.price,s,this._hass)}">
          <title>${Qt(D.start,D.intervalMinutes)} \xB7 ${Pe(D.price,s,this._hass)} ${l} (${de(`tier.${D.tier}`,s)})</title>
          <rect x="${(42+I*$).toFixed(1)}" y="42" width="${$.toFixed(1)}" height="174" fill="transparent" />
          <rect
            data-bar-key="${D.key}"
            data-center-x="${Ae.toFixed(1)}"
            x="${ot.toFixed(1)}"
            y="${Be.toFixed(1)}"
            width="${B.toFixed(1)}"
            height="${xe.toFixed(1)}"
            rx="${dt.toFixed(1)}"
            fill="${this._tierColorCss(D.tier)}"
            class="price-bar ${K?"is-past":""} ${Z?"is-selected":""} ${te?"is-current":""} ${we?"is-period-active":""} ${Te?"is-period-dimmed":""}"
          />
        </g>
      `),te){let it=Math.min(1,Math.max(0,(t-G)/(se-G))),oe=42+(I+it)*$;H=`
          <line x1="${oe.toFixed(1)}" y1="36" x2="${oe.toFixed(1)}" y2="216" class="now-line" />
          <circle cx="${oe.toFixed(1)}" cy="${36 .toFixed(1)}" r="3.5" class="now-dot" />
        `}if(D.isLowest||D.isHighest){let it=Math.max(47,Be-5),oe=Pe(D.price,s,this._hass),_e=Math.min(586,Math.max(56,Ae)),Ee=Math.max(37,it-7);for(let Ce of pe)Math.abs(Ce.x-_e)<34&&Math.abs(Ce.y-Ee)<12&&(Ee=Math.max(12,Ce.y-12));U!==null&&Math.abs(U-_e)<34&&Math.abs(24-Ee)<11&&(Ee=Math.min(38,it-6)),pe.push({x:_e,y:Ee}),ie.push(`
          <circle cx="${Ae.toFixed(1)}" cy="${it.toFixed(1)}" r="3" fill="${this._tierColorCss(D.tier)}" class="extreme-marker" />
          ${this._config.show_extreme_labels?`<text x="${_e.toFixed(1)}" y="${Ee.toFixed(1)}" text-anchor="middle" fill="${this._tierColorCss(D.tier)}" class="extreme-value-label">${oe}</text>`:""}
        `)}D.start.getMinutes()===0&&D.start.getHours()%ae===0&&W.push(`
          <text x="${Ae.toFixed(1)}" y="236" text-anchor="middle" class="axis-label">${ft(D.start.getHours())}</text>
        `)});let he=!be&&!!this._selectedSlotKey&&N!==null,ne=N!==null?N.toFixed(1):42,fe=`
      <line
        x1="${ne}"
        y1="36"
        x2="${ne}"
        y2="216"
        class="scrub-line ${he?"":"is-hidden"}"
      />
    `;return`
      <svg viewBox="0 0 640 244" class="price-svg" preserveAspectRatio="none">
        ${Y}
        ${A.join("")}
        ${J}
        ${Q}
        ${L.join("")}
        ${X}
        ${C.join("")}
        ${H}
        ${fe}
        ${ie.join("")}
        ${W.join("")}
      </svg>
    `}_renderTimelineRow(e,t,n,r,a,o,s){if(!t||!t.slots.length)return"";let l=!!(a&&a.size),d=t.slots.map(u=>{let h=u.start.getTime(),p=h+u.intervalMinutes*6e4,g=p<=n,m=h<=n&&n<p,b=!l&&!!o&&u.key===o,f=this._config.show_planner&&r&&r.has(u.key),_=l&&a.has(u.key),v=l&&!a.has(u.key);return`
          <div
            class="timeline-segment ${g?"is-past":""} ${m?"is-current":""} ${b?"is-selected":""} ${f?"is-best-window":""} ${_?"is-period-active":""} ${v?"is-period-dimmed":""}"
            data-slot-key="${u.key}"
            style="background-color: ${this._tierColorCss(u.tier)};"
            title="${Qt(u.start,u.intervalMinutes)} \xB7 ${Pe(u.price,s,this._hass)}"
            aria-label="${Qt(u.start,u.intervalMinutes)} ${Pe(u.price,s,this._hass)}"
          >
            ${u.isLowest?'<span class="segment-pin pin-low"></span>':""}
            ${u.isHighest?'<span class="segment-pin pin-high"></span>':""}
          </div>
        `}).join(""),c=["00","03","06","09","12","15","18","21","24"].map(u=>`<span>${u}</span>`).join("");return`
      <div class="timeline-day">
        <div class="timeline-day-header">
          <span class="timeline-day-title">${e}</span>
          <span class="timeline-day-range">
            ${Pe(t.minSlot.price,s,this._hass)} \u2013 ${Pe(t.maxSlot.price,s,this._hass)}
          </span>
        </div>
        <div class="timeline-ribbon" data-day-offset="${t.slots[0].dayOffset}">${d}</div>
        <div class="timeline-ticks">${c}</div>
      </div>
    `}_buildInspectBarHtml(e,t=null){let n=this._renderContext;if(!n)return"";let{currentSlot:r,bestWindow:a,language:o,currencySuffix:s,nowDate:l}=n;if(t){let h=Jt(t.start,l,o),g=!ai(t.start,new Date(t.end.getTime()-1e3))?`${h} ${Nt(t.start)} - ${Jt(new Date(t.end.getTime()-1e3),l,o)} ${Nt(t.end)}`:`${h} ${gs(t.start,t.end)}`,m=t.kind==="best_window"?"var(--primary-color)":this._tierColorCss(t.tier),b=t.kind==="best_window"?de("inspect.best_window_tag",o):de(`tier.${t.tier}`,o),f=t.slots.length>1?`(${Pe(t.minPrice,o,this._hass)} \u2013 ${Pe(t.maxPrice,o,this._hass)})`:"";return`
        <div class="inspect-main">
          <span class="inspect-dot" style="background-color: ${m};"></span>
          <span class="inspect-time">${g}</span>
          <span class="inspect-price">${de("planner.average_prefix",o)} ${Pe(t.averagePrice,o,this._hass)} ${s}</span>
          ${f?`<span class="inspect-range">${f}</span>`:""}
          <span class="inspect-tag">${b}</span>
        </div>
        <button type="button" class="reset-btn" data-reset-now="true">${de("inspect.reset_now",o)}</button>
      `}if(!e)return"";let d=!!this._selectedSlotKey,c=Jt(e.start,l,o),u=[];return e.isLowest&&u.push(de("inspect.lowest_tag",o)),e.isHighest&&u.push(de("inspect.highest_tag",o)),this._config.show_planner&&a?.keys?.has(e.key)&&u.push(de("inspect.best_window_tag",o)),`
      <div class="inspect-main">
        <span class="inspect-dot" style="background-color: ${this._tierColorCss(e.tier)};"></span>
        <span class="inspect-time">${c} ${Qt(e.start,e.intervalMinutes)}</span>
        <span class="inspect-price">${Pe(e.price,o,this._hass)} ${s}</span>
        ${u.map(h=>`<span class="inspect-tag">${h}</span>`).join("")}
      </div>
      ${d?`<button type="button" class="reset-btn" data-reset-now="true">${de("inspect.reset_now",o)}</button>`:""}
    `}_clearPeriodHighlightInDom(){let e=this.shadowRoot;if(!e)return;this._selectedPeriodId=null;let t=e.querySelector(".selected-period-group");t&&t.remove(),e.querySelectorAll(".is-period-active, .is-period-dimmed").forEach(n=>{n.classList.remove("is-period-active","is-period-dimmed")}),e.querySelectorAll(".period-chip.active, .planner-bar.active, .kpi-tile.active").forEach(n=>{n.classList.remove("active")})}_updateSelectionDom(e,{lock:t=!0}={}){let n=this.shadowRoot,r=this._renderContext;if(!n||!r)return;this._selectedPeriodId&&this._clearPeriodHighlightInDom(),this._selectedSlotKey=e,t&&(this._lockedSlotKey=e);let a=!!e,o=e&&(r.visibleSlots.find(c=>c.key===e)||r.allSlots.find(c=>c.key===e))||r.defaultSlot;if(!o)return;let s=n.querySelector("[data-inspect-bar]");if(s){s.innerHTML=this._buildInspectBarHtml(o,null);let c=s.querySelector("[data-reset-now]");c&&c.addEventListener("click",()=>{this._updateSelectionDom(null,{lock:!0})})}let l=null;n.querySelectorAll("[data-bar-key]").forEach(c=>{let u=a&&c.getAttribute("data-bar-key")===o.key;c.classList.toggle("is-selected",u),u&&(l=c.getAttribute("data-center-x"))});let d=n.querySelector(".scrub-line");d&&(a&&l!==null?(d.setAttribute("x1",l),d.setAttribute("x2",l),d.classList.remove("is-hidden")):d.classList.add("is-hidden")),n.querySelectorAll(".timeline-segment").forEach(c=>{let u=a&&c.getAttribute("data-slot-key")===o.key;c.classList.toggle("is-selected",u)}),n.querySelectorAll(".kpi-tile[data-slot-key]").forEach(c=>{let u=a&&c.getAttribute("data-slot-key")===o.key;c.classList.toggle("active",u)})}_render(){try{this._renderInternal()}catch(e){this.shadowRoot&&(this.shadowRoot.innerHTML=`
          <ha-card>
            <div style="padding: 16px; color: var(--error-color, #db4437); font-size: 13px;">
              Energy price card render error: ${String(e?.message||e)}
            </div>
          </ha-card>
        `)}}_renderInternal(){if(!this.shadowRoot||!this._hass)return;let e=ps(this._config,this._hass),t=this._hass.states[this._config.entity],n=this._config.title||de("card.default_title",e);if(!t||t.state==="unavailable"||t.state==="unknown"){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${de("status.unavailable",e)}</div>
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
      `;return}let r=t.attributes||{},a=this._config.currency_suffix||r.unit_of_measurement||de("unit.currency_per_kwh",e),o={low:this._resolveThreshold("absolute_low_entity","absolute_low_price"),medium:this._resolveThreshold("absolute_medium_entity","absolute_medium_price"),high:this._resolveThreshold("absolute_high_entity","absolute_high_price")},{todayRawSlots:s,tomorrowRawSlots:l,hasTomorrow:d}=this._extractDayDatasets(r),c=this._classifyDaySlots(s,o),u=this._classifyDaySlots(l,o),h=[...c.slots,...u.slots],p=new Date,g=p.getTime(),m=h.find(N=>N.start.getTime()<=g&&g<N.start.getTime()+N.intervalMinutes*6e4)||c.slots[0],b=this._rangeMode==="tomorrow"&&!d?"today":this._rangeMode,f=c.slots;b==="tomorrow"&&d?f=u.slots:b==="both"&&d&&(f=h);let _=new Set(f.map(N=>N.key));if(this._selectedSlotKey&&!_.has(this._selectedSlotKey)&&(this._selectedSlotKey=null,this._lockedSlotKey=null),!f.length){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${de("status.unavailable",e)}</div>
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
      `;return}let v=f.some(N=>N.tier==="extreme"),x=b==="tomorrow"?0:g,w=this._findBestUpcomingWindow(f,x,this._windowHours),y=this._groupUpcomingPeriods(f,x),k=new Map;w&&k.set(w.id,w),y.forEach(N=>{k.set(N.id,N)});let T=this._selectedPeriodId&&k.get(this._selectedPeriodId)||null;this._selectedPeriodId&&!T&&(this._selectedPeriodId=null);let E=m&&_.has(m.key)&&m||f[0],A=this._selectedSlotKey&&f.find(N=>N.key===this._selectedSlotKey)||E;this._renderContext={allSlots:h,visibleSlots:f,todaySlots:c.slots,tomorrowSlots:u.slots,currentSlot:m,defaultSlot:E,bestWindow:w,language:e,currencySuffix:a,nowDate:p};let L=Number(t.state),M=Number.isNaN(L)?m?.price:L,$=m?m.tier:"medium",P=f.length?f.reduce((N,ae)=>ae.price<N.price?ae:N,f[0]):null,B=f.length?f.reduce((N,ae)=>ae.price>N.price?ae:N,f[0]):null,Y=f.length?f.reduce((N,ae)=>N+ae.price,0)/f.length:null,X=f.filter(N=>N.start.getTime()+N.intervalMinutes*6e4>g),j=X.length?X.reduce((N,ae)=>ae.price<N.price?ae:N,X[0]):null,J=b==="both"&&d,re=N=>{let ae=Qt(N.start,N.intervalMinutes);return J?`${Jt(N.start,p,e)} ${ae}`:ae},U=w?Jt(w.start,p,e):"",Q=w&&!ai(w.start,new Date(w.end.getTime()-1e3)),me=w?Q?`${U} ${Nt(w.start)} - ${Jt(new Date(w.end.getTime()-1e3),p,e)} ${Nt(w.end)}`:`${U} ${Nt(w.start)} - ${Nt(w.end)}`:"",z=this._viewMode==="chart"?`
          <div class="chart-wrapper">
            ${this._renderChartSvg(f,g,w,T,this._selectedSlotKey,o,e,a)}
          </div>
        `:`
          <div class="timeline-wrapper">
            ${b!=="tomorrow"?this._renderTimelineRow(de("status.today",e),c,g,w?.keys,T?.keys,this._selectedSlotKey,e):""}
            ${b!=="today"&&d?this._renderTimelineRow(de("status.tomorrow",e),u,g,w?.keys,T?.keys,this._selectedSlotKey,e):""}
          </div>
        `,C=N=>!!(N&&!T&&this._selectedSlotKey===N.key),W=this._config.show_kpis?`
        <div class="kpi-grid">
          ${P?`
            <button type="button" class="kpi-tile ${C(P)?"active":""}" data-slot-key="${P.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-down-bold-circle-outline" style="color: ${this._tierColorCss(P.tier)};"></ha-icon>
                <span>${de("kpi.lowest",e)}</span>
              </div>
              <div class="kpi-value">${Pe(P.price,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${re(P)}</div>
            </button>
          `:""}
          ${B?`
            <button type="button" class="kpi-tile ${C(B)?"active":""}" data-slot-key="${B.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-up-bold-circle-outline" style="color: ${this._tierColorCss(B.tier)};"></ha-icon>
                <span>${de("kpi.highest",e)}</span>
              </div>
              <div class="kpi-value">${Pe(B.price,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${re(B)}</div>
            </button>
          `:""}
          ${b!=="tomorrow"&&j?`
            <button type="button" class="kpi-tile ${C(j)?"active":""}" data-slot-key="${j.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:clock-check-outline" style="color: ${this._tierColorCss(j.tier)};"></ha-icon>
                <span>${de("kpi.remaining_lowest",e)}</span>
              </div>
              <div class="kpi-value">${Pe(j.price,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${re(j)}</div>
            </button>
          `:Y!==null?`
            <div class="kpi-tile static">
              <div class="kpi-label">
                <ha-icon icon="mdi:chart-line-variant"></ha-icon>
                <span>${de("kpi.average",e)}</span>
              </div>
              <div class="kpi-value">${Pe(Y,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${de(b==="tomorrow"?"status.tomorrow":"status.today",e)}</div>
            </div>
          `:""}
        </div>
      `:"",ie=this._config.show_planner?`
        <div class="planner-bar ${this._selectedPeriodId==="best_window"?"active":""}">
          <div class="planner-left">
            <div class="planner-title">
              <ha-icon icon="mdi:washing-machine"></ha-icon>
              <span>${de("planner.label",e)}</span>
            </div>
            <button type="button" class="planner-result" ${w?'data-period-id="best_window"':"disabled"}>
              ${w?`${me} (${de("planner.average_prefix",e)} ${Pe(w.averagePrice,e,this._hass)} ${a})`:de("planner.no_window",e)}
            </button>
          </div>
          <div class="duration-pills">
            ${[1,2,3,4].map(N=>`
              <button type="button" class="dur-btn ${this._windowHours===N?"active":""}" data-window-hours="${N}">
                ${N}${de("unit.hour_short",e)}
              </button>
            `).join("")}
          </div>
        </div>
      `:"",pe=this._config.show_periods&&y.length?`
        <div class="periods-list">
          <div class="periods-title">${de("blocks.upcoming_title",e)}</div>
          <div class="periods-grid">
            ${y.map(N=>{let ae=this._selectedPeriodId===N.id,be=b==="both"&&d?`${N.dayOffset===0?de("status.today",e):de("status.tomorrow",e)} `:"";return`
                  <button
                    type="button"
                    class="period-chip ${ae?"active":""}"
                    data-period-id="${N.id}"
                  >
                    <span class="period-dot" style="background-color: ${this._tierColorCss(N.tier)};"></span>
                    <span class="period-text">
                      <span class="period-time">${be}${Nt(N.start)}\u2013${Nt(N.end)}</span>
                      <span class="period-meta">${de(`tier.${N.tier}`,e)} \xB7 ${de("planner.average_prefix",e)} ${Pe(N.averagePrice,e,this._hass)}</span>
                    </span>
                  </button>
                `}).join("")}
          </div>
        </div>
      `:"",H=this._config.show_legend?`
        <div class="legend-row">
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("low")};"></span>
            ${de("legend.cheap",e)}${o.low!==null?` <= ${Pe(o.low,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("medium")};"></span>
            ${de("legend.medium",e)}${o.medium!==null?` >= ${Pe(o.medium,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("high")};"></span>
            ${de("legend.expensive",e)}${o.high!==null?` >= ${Pe(o.high,e,this._hass)}`:""}
          </span>
          ${v?`
            <span class="legend-item">
              <span class="legend-dot" style="background-color: ${this._tierColorCss("extreme")};"></span>
              ${de("legend.extreme",e)}
            </span>
          `:""}
        </div>
      `:"";this.shadowRoot.innerHTML=`
      <ha-card>
        <div class="card-content">
          <div class="header-row">
            <div class="header-left">
              <div class="title-line">
                <ha-icon icon="mdi:flash" class="title-icon" style="color: ${this._tierColorCss($)};"></ha-icon>
                <span class="card-title">${n}</span>
              </div>
              <div class="now-price-line">
                <span class="now-price">${Pe(M,e,this._hass)}</span>
                <span class="now-unit">${a}</span>
                <span class="tier-pill" style="background-color: color-mix(in srgb, ${this._tierColorCss($)} 18%, transparent); color: ${this._tierColorCss($)};">
                  ${de(`tier.${$}`,e)}
                </span>
              </div>
            </div>
            <div class="segmented-control" role="tablist">
              <button type="button" class="seg-btn ${this._viewMode==="chart"?"active":""}" data-view="chart">
                <ha-icon icon="mdi:chart-bar"></ha-icon>
                <span>${de("view.chart",e)}</span>
              </button>
              <button type="button" class="seg-btn ${this._viewMode==="timeline"?"active":""}" data-view="timeline">
                <ha-icon icon="mdi:view-week-outline"></ha-icon>
                <span>${de("view.timeline",e)}</span>
              </button>
            </div>
          </div>

          <div class="controls-row">
            <div class="range-pills">
              <button type="button" class="pill-btn ${b==="today"?"active":""}" data-range="today">
                ${de("status.today",e)}
              </button>
              <button type="button" class="pill-btn ${b==="tomorrow"?"active":""} ${d?"":"disabled"}" data-range="tomorrow" ${d?"":"disabled"}>
                ${de("status.tomorrow",e)}
              </button>
              <button type="button" class="pill-btn ${b==="both"?"active":""}" data-range="both">
                ${de("status.both_days",e)}
              </button>
            </div>
            ${d?"":`<span class="pending-note">${de("status.tomorrow_pending",e)}</span>`}
          </div>

          ${A||T?`<div class="inspect-bar" data-inspect-bar>${this._buildInspectBarHtml(A,T)}</div>`:""}

          ${z}
          ${W}
          ${ie}
          ${pe}
          ${H}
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
    `,this._bindEvents()}_attachScrubbing(e,t){let n=!1,r=!1,a=!1,o=!1,s=null,l=null,d=null,c=0,u=0,h=null;e.addEventListener("pointerdown",g=>{if(g.pointerType==="mouse"&&g.button!==0)return;let m=t(g.clientX);m&&(n=!0,r=!1,a=!1,s=this._lockedSlotKey,l=this._selectedPeriodId,o=!l&&s===m,d=m,c=g.clientX,u=g.clientY,h=g.pointerId,g.pointerType==="mouse"&&this._updateSelectionDom(m,{lock:!0}))}),e.addEventListener("pointermove",g=>{if(n){let m=Math.abs(g.clientX-c),b=Math.abs(g.clientY-u);if(!r&&m>6&&m>=b){r=!0;try{e.setPointerCapture(g.pointerId)}catch{}d&&this._updateSelectionDom(d,{lock:!0})}if(r||g.pointerType==="mouse"){g.cancelable&&g.preventDefault();let f=t(g.clientX);f&&f!==this._selectedSlotKey&&(a=!0,this._updateSelectionDom(f,{lock:!0}))}return}if(g.pointerType==="mouse"&&!this._selectedPeriodId){let m=t(g.clientX);m&&m!==this._selectedSlotKey&&this._updateSelectionDom(m,{lock:!1})}}),e.addEventListener("pointerleave",g=>{g.pointerType==="mouse"&&!n&&!this._selectedPeriodId&&this._selectedSlotKey!==this._lockedSlotKey&&this._updateSelectionDom(this._lockedSlotKey,{lock:!1})});let p=g=>{if(n){if(h!==null)try{e.hasPointerCapture?.(h)&&e.releasePointerCapture(h)}catch{}g.type==="pointercancel"?l?(this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=l,this._render()):this._selectedSlotKey!==s&&this._updateSelectionDom(s,{lock:!0}):g.type==="pointerup"&&!a&&!r&&(o?this._updateSelectionDom(null,{lock:!0}):d&&this._updateSelectionDom(d,{lock:!0})),n=!1,r=!1,d=null,h=null}};e.addEventListener("pointerup",p),e.addEventListener("pointercancel",p)}_bindEvents(){let e=this.shadowRoot,t=this._renderContext;if(!e)return;e.querySelectorAll("[data-view]").forEach(r=>{r.addEventListener("click",()=>{this._viewMode=r.getAttribute("data-view"),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-range]").forEach(r=>{r.addEventListener("click",()=>{r.disabled||(this._rangeMode=r.getAttribute("data-range"),this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._savePreferences(),this._render())})}),e.querySelectorAll("[data-window-hours]").forEach(r=>{r.addEventListener("click",()=>{this._windowHours=Number(r.getAttribute("data-window-hours")),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-reset-now]").forEach(r=>{r.addEventListener("click",()=>{this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._render()})}),e.querySelectorAll("[data-period-id]").forEach(r=>{r.addEventListener("click",()=>{if(r.disabled)return;let a=r.getAttribute("data-period-id");this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=this._selectedPeriodId===a?null:a,this._render()})}),e.querySelectorAll(".kpi-tile[data-slot-key]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-slot-key"),s=!this._selectedPeriodId&&this._lockedSlotKey===a?null:a;this._updateSelectionDom(s,{lock:!0}),s===null&&r.blur()})});let n=e.querySelector(".price-svg");if(n&&this._chartGeometry&&t?.visibleSlots?.length){let{svgWidth:r,paddingLeft:a,plotWidth:o,slotCount:s}=this._chartGeometry;this._attachScrubbing(n,l=>{let d=n.getBoundingClientRect();if(!d.width)return null;let u=((l-d.left)/d.width*r-a)/o,h=Math.min(s-1,Math.max(0,Math.floor(u*s)));return t.visibleSlots[h]?.key||null}),e.querySelectorAll(".bar-group").forEach(l=>{l.addEventListener("keydown",d=>{if(d.key==="Enter"||d.key===" "){d.preventDefault();let c=l.getAttribute("data-slot-key"),u=!this._selectedPeriodId&&this._lockedSlotKey===c;this._updateSelectionDom(u?null:c,{lock:!0})}})})}e.querySelectorAll(".timeline-ribbon").forEach(r=>{let o=Number(r.getAttribute("data-day-offset"))===1?t?.tomorrowSlots:t?.todaySlots;o?.length&&this._attachScrubbing(r,s=>{let l=r.getBoundingClientRect();if(!l.width)return null;let d=(s-l.left)/l.width,c=Math.min(o.length-1,Math.max(0,Math.floor(d*o.length)));return o[c]?.key||null})})}};customElements.get("mj-energy-price-card")||customElements.define("mj-energy-price-card",wn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-energy-price-card")||window.customCards.push({type:"mj-energy-price-card",name:"MJ Energy price card",description:"Interactive native-look electricity price chart and timeline with GUI configuration, hybrid thresholds, live threshold lines, period highlighting, and cheapest window planner.",preview:!0});var fs=/^[a-z][a-z0-9_]*(\.[a-z0-9_]+){2,}$/i,bs=new Set(["com","org","net","tv","dk","se","no","de","uk","eu","io","app","apps","android","androidtv","atv","google","googleplay","livingroom","leanback","dtv","osat","ninja","client","mobile","player","release"]),rt={"com.netflix.ninja":{name:"Netflix",icon:"mdi:netflix"},"com.netflix.mediaclient":{name:"Netflix",icon:"mdi:netflix"},"com.google.android.youtube.tv":{name:"YouTube",icon:"mdi:youtube"},"com.google.android.youtube.tvkids":{name:"YouTube Kids",icon:"mdi:youtube"},"com.google.android.youtube.tvmusic":{name:"YouTube Music",icon:"mdi:youtube"},"com.google.android.youtube":{name:"YouTube",icon:"mdi:youtube"},"com.disney.disneyplus":{name:"Disney+",icon:"mdi:television-play"},"com.amazon.amazonvideo.livingroom":{name:"Prime Video",icon:"mdi:television-play"},"com.amazon.avod.thirdpartyclient":{name:"Prime Video",icon:"mdi:television-play"},"com.wbd.stream":{name:"Max",icon:"mdi:television-play"},"com.hbo.hbonow":{name:"Max",icon:"mdi:television-play"},"com.apple.atve.androidtv.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.apple.atve.sony.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.spotify.tv.android":{name:"Spotify",icon:"mdi:spotify"},"com.plexapp.android":{name:"Plex",icon:"mdi:plex"},"org.jellyfin.androidtv":{name:"Jellyfin",icon:"mdi:television-play"},"org.xbmc.kodi":{name:"Kodi",icon:"mdi:kodi"},"tv.twitch.android.app":{name:"Twitch",icon:"mdi:twitch"},"com.skyshowtime.skyshowtime.google":{name:"SkyShowtime",icon:"mdi:television-play"},"com.discovery.dplus":{name:"Discovery+",icon:"mdi:television-play"},"tv.pluto.android":{name:"Pluto TV",icon:"mdi:television-play"},"com.valvesoftware.steamlink":{name:"Steam Link",icon:"mdi:steam"},"com.nvidia.geforcenow":{name:"GeForce NOW",icon:"mdi:gamepad-variant"},"dk.dr.drtv":{name:"DRTV",icon:"mdi:television-classic"},"dk.dr.tv":{name:"DRTV",icon:"mdi:television-classic"},"dk.tv2.tv2play":{name:"TV 2 Play",icon:"mdi:television-play"},"dk.tv2.play":{name:"TV 2 Play",icon:"mdi:television-play"},"com.viaplay.android":{name:"Viaplay",icon:"mdi:television-play"},"dk.yousee.tv":{name:"YouSee TV",icon:"mdi:television-classic"},"dk.norlys.play":{name:"Norlys Play",icon:"mdi:television-play"},"com.allente.tv":{name:"Allente",icon:"mdi:television-classic"},"se.svt.android.svtplay":{name:"SVT Play",icon:"mdi:television-classic"},"no.nrk.tv":{name:"NRK TV",icon:"mdi:television-classic"},"com.dazn":{name:"DAZN",icon:"mdi:television-play"},"com.sony.dtv.livingdecor":{name:"Living Decor",icon:"mdi:image-frame"},"com.sony.dtv.tvx":{name:"Live TV",icon:"mdi:television-classic"},"com.sony.dtv.osat.video":{name:"Media Player",icon:"mdi:play-box-outline"},"com.sony.dtv.braviasyncmenu":{name:"BRAVIA Sync",icon:"mdi:hdmi-port"},"com.sony.dtv.settings":{name:"Settings",icon:"mdi:cog"},"com.google.android.tv":{name:"Live TV",icon:"mdi:television-classic"},"com.google.android.tvlauncher":{name:"Home",icon:"mdi:home"},"com.google.android.apps.tv.launcherx":{name:"Google TV",icon:"mdi:home"},"com.google.android.backdrop":{name:"Ambient mode",icon:"mdi:image-frame"},"com.google.android.videos":{name:"Google TV",icon:"mdi:movie-open-outline"},"com.google.android.apps.mediashell":{name:"Chromecast",icon:"mdi:cast-connected"},"com.android.vending":{name:"Google Play",icon:"mdi:google-play"},"com.android.tv.settings":{name:"Settings",icon:"mdi:cog"}};function ki(i){let e=String(i||"").trim();return!!e&&fs.test(e)}function ys(i){let e=String(i||"").trim();if(!e)return"";let t=rt[e.toLowerCase()];if(t)return t.name;let n=e.split(".").filter(Boolean),r="";for(let o=n.length-1;o>=0;o-=1){let s=n[o];if(!bs.has(s.toLowerCase())){r=s;break}}r||(r=n[n.length-1]||e);let a=r.replace(/[_-]+/g," ").replace(/([a-z])([A-Z])/g,"$1 $2").trim();return a?a.charAt(0).toUpperCase()+a.slice(1):e}function Vr(i){let e=String(i?.entity_picture_local||i?.entity_picture||"").trim();return!e||e.toLowerCase()==="none"?"":e}function _s(i,e){if(!i?.states||!i?.entities)return{activity:"",pictureUrl:""};let t=i.entities[e],n=t?.device_id||null,r=t?.area_id||(n?i.devices?.[n]?.area_id:null)||null,a="",o="",s="",l="";for(let[d,c]of Object.entries(i.states)){if(!c||d===e)continue;let u=d.startsWith("remote."),h=d.startsWith("media_player.");if(!u&&!h)continue;let p=i.entities[d],g=p?.platform==="androidtv_remote",m=!!(n&&p?.device_id===n),b=p?.area_id||(p?.device_id?i.devices?.[p.device_id]?.area_id:null)||null,f=!!(r&&b===r&&g);if(!m&&!f)continue;let _=String(c.state||"").toLowerCase();if(["off","standby","unavailable","unknown"].includes(_))continue;let v=c.attributes||{},x=u?String(v.current_activity||"").trim():String(v.app_name||v.source||"").trim(),w=Vr(v);m?(!a&&x&&(a=x),!o&&w&&(o=w)):f&&(!s&&x&&(s=x),!l&&w&&(l=w))}return{activity:a||s,pictureUrl:o||l}}function Ft(i,e,t){let n=i?.states?.[e]?.attributes||{},r=String(t||"").trim(),a=String(n.app_id||"").trim(),o=r.toLowerCase(),s=a.toLowerCase(),l=Vr(n),d=_s(i,e),c=l||d.pictureUrl,u=d.activity;if(ki(r)&&u&&!ki(u)){let p=rt[o]||rt[s]||null;return{name:u,icon:p?.icon||"mdi:television-play",pictureUrl:c,isPackageMapped:!0}}if(o&&rt[o])return{name:rt[o].name,icon:rt[o].icon,pictureUrl:c,isPackageMapped:!0};if(s&&rt[s])return!r||ki(r)?{name:rt[s].name,icon:rt[s].icon,pictureUrl:c,isPackageMapped:!0}:{name:r,icon:rt[s].icon,pictureUrl:c,isPackageMapped:!1};if(ki(r)){if(u){let p=u.toLowerCase();if(rt[p])return{name:rt[p].name,icon:rt[p].icon,pictureUrl:c,isPackageMapped:!0}}return{name:ys(r),icon:"mdi:apps",pictureUrl:c,isPackageMapped:!0}}let h=u?rt[u.toLowerCase()]:null;return{name:r,icon:h?.icon||null,pictureUrl:c,isPackageMapped:!1}}var xn={en:{"card.name":"MJ Media player card","card.description":"State-aware native-style card for TVs, smart displays, and standalone media players.","state.off":"Off","state.standby":"Standby","state.idle":"Idle","state.on":"On","state.playing":"Playing","state.paused":"Paused","state.buffering":"Buffering","state.unavailable":"Unavailable","state.unknown":"Unknown","action.turn_on":"Turn on","action.turn_off":"Turn off","action.play":"Play","action.pause":"Pause","action.stop":"Stop","action.previous":"Previous","action.next":"Next","action.mute":"Mute","action.unmute":"Unmute","action.volume":"Volume","action.volume_down":"Volume down","action.volume_up":"Volume up","action.source":"Source","editor.entity":"Media player entity","editor.name":"Name (optional)","editor.show_source_picker":"Show source selector"},da:{"card.name":"MJ Medieafspiller-kort","card.description":"Tilstandsbevidst kort til TV, smart displays og medieafspillere.","state.off":"Slukket","state.standby":"Standby","state.idle":"Inaktiv","state.on":"T\xE6ndt","state.playing":"Afspiller","state.paused":"Sat p\xE5 pause","state.buffering":"Indl\xE6ser","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","action.turn_on":"T\xE6nd","action.turn_off":"Sluk","action.play":"Afspil","action.pause":"Pause","action.stop":"Stop","action.previous":"Forrige","action.next":"N\xE6ste","action.mute":"Sl\xE5 lyd fra","action.unmute":"Sl\xE5 lyd til","action.volume":"Lydstyrke","action.volume_down":"Skru ned","action.volume_up":"Skru op","action.source":"Kilde","editor.entity":"Medieafspiller-entitet","editor.name":"Navn (valgfrit)","editor.show_source_picker":"Vis kildev\xE6lger"}},vs=1,Gr=4,ws=8,xs=16,ks=32,Ss=128,$s=256,Es=1024,Ts=2048,As=4096,Cs=16384,Ur=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,Si=new Set;function Ms(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ue(i,e="en"){return(xn[e]||xn.en)[i]??xn.en[i]??i}var Ls=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--primary-text-color","--secondary-text-color","--primary-color","--divider-color","--ha-card-border-color","--green-color","--rgb-primary-text-color"];function oi(i){return String(i??"").toLowerCase().replace(/[^a-z0-9æøå]+/g,"")}function ke(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ut(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Wr(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let n=t?.device_id||null,r=new Set;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;if(a.area_id)return a.area_id;n=a.parent_device_id||a.via_device_id||null}return null}function Is(i,e,t){let n=i?.attributes||{};if(n.icon)return n.icon;let r=String(n.device_class||"").toLowerCase();return r==="tv"?t?"mdi:television":"mdi:television-off":r==="receiver"?"mdi:audio-video":e?.platform==="cast"?t?"mdi:cast-connected":"mdi:cast":t?"mdi:speaker":"mdi:speaker-off"}function Ns(i,e){let t=Wr(i,e);if(!t||!i?.states)return null;for(let[n,r]of Object.entries(i.states)){if(!n.startsWith("media_player.")||n===e||!r)continue;let a=r.attributes||{};if(a.device_class==="tv"||Wr(i,n)!==t||!(Number(a.supported_features||0)&Gr))continue;let s=String(a.source||"").trim(),l=String(a.media_title||a.app_name||"").trim();if(s&&Ur.test(s)||l&&Ur.test(l))return n}return null}function Rs(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,d=h=>{let p=i.getBoundingClientRect(),g=p.width>0?Math.max(0,Math.min(1,(h-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+g*(n-t))},c=h=>{let p=Math.max(t,Math.min(n,Number(h))),g=n>t?(p-t)/(n-t):0,m=g*100;return i.style.setProperty("--slider-pct",`${m.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",h=>{if(!(r||h.button>0))if(h.stopPropagation(),o=h.pointerId,s=h.clientX,l=h.clientY,h.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let p=c(d(h.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==o||a==="idle"||a==="cancelled")return;let p=h.clientX-s,g=h.clientY-l;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){h.stopPropagation();let m=c(d(h.clientX));e.onInput?.(m)}});let u=(h,p)=>{if(h.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!p){let m=c(d(h.clientX));e.onCommit?.(m)}e.onDragEnd?.()}else if(g==="pending"&&!p){let m=c(d(h.clientX));e.onInput?.(m),e.onCommit?.(m)}};i.addEventListener("pointerup",h=>u(h,!1)),i.addEventListener("pointercancel",h=>u(h,!0)),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(r)return;let p=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let m=c(p+g);e.onInput?.(m),e.onCommit?.(m)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let m=c(p-g);e.onInput?.(m),e.onCommit?.(m)}})}var kn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._isDraggingVolume=!1,this._hasPendingRender=!1,this._volumeCommitTimer=null,this._sourceMenuPortal=null,this._boundMenuKeyDown=e=>{e.key==="Escape"&&this._closeSourceMenu()},this._boundMenuResize=()=>this._closeSourceMenu()}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"media_player"}}},{name:"name",selector:{text:{}}},{name:"show_source_picker",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ue(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("media_player."))||"",name:"",show_source_picker:!0}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-media-player-card");this._config={name:"",show_source_picker:!0,...e},this._lastRenderSignature="",this._render()}connectedCallback(){this._config?.entity&&this._hass&&this._render()}disconnectedCallback(){this._closeSourceMenu(),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._isDraggingVolume=!1,this._hasPendingRender=!1}set hass(e){if(this._hass=e,!this._config?.entity)return;if(this._isDraggingVolume){this._hasPendingRender=!0;return}let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){let e=this._hass?.states?.[this._config?.entity]?.state||"off";return["on","playing","paused","buffering"].includes(e)?3:1}getGridOptions(){return{columns:6,min_columns:6,rows:"auto"}}_collectSnapshot(){let e=this._hass,t=this._config,n=Ms(t,e),r=t.entity,a=e?.states?.[r]||null,o=e?.entities?.[r]||null,s=a?.attributes||{},l=String(a?.state||"unavailable").toLowerCase(),d=l==="unavailable"||l==="unknown",c=l==="playing",u=l==="paused",h=l==="buffering",p=c||u||h||l==="on",g=String(s.device_class||"").toLowerCase()==="tv",m=Number(s.supported_features||0),b=(m&Ss)!==0,f=(m&$s)!==0,_=(m&Cs)!==0,v=(m&vs)!==0,x=(m&As)!==0,w=(m&xs)!==0,y=(m&ks)!==0,k=(m&Ts)!==0,T=r,E=a,A=m;if(p&&g){let xe=Ns(e,r);xe&&e?.states?.[xe]&&(T=xe,E=e.states[xe],A=Number(E.attributes?.supported_features||0))}let L=E?.attributes||{},M=(A&Gr)!==0,$=(A&Es)!==0,P=(A&ws)!==0,B=Number(L.volume_level),Y=L.volume_level!==void 0&&L.volume_level!==null&&!Number.isNaN(B),X=Y?Math.max(0,Math.min(100,Math.round(B*100))):0,j=!!L.is_volume_muted,J=String(s.media_title||"").trim(),re=String(s.app_name||"").trim(),U=String(s.source||"").trim(),Q=g?Ft(e,r,J):{name:J,icon:null},me=g?Ft(e,r,re):{name:re,icon:null},z=g?Ft(e,r,U):{name:U,icon:null},C=t.name||s.friendly_name||r,W=Is(a,o,p),ie=p&&!s.icon&&(Q.icon||me.icon||z.icon)||W,pe=Ue(`state.${l}`,n),H=s.entity_picture_local||s.entity_picture||g&&(Q.pictureUrl||me.pictureUrl||z.pictureUrl)||"",N=String(H||"").trim(),ae=N&&N.toLowerCase()!=="none"&&!Si.has(N)?N:"",be=Q.name||J,he=String(s.media_artist||s.media_series_title||s.media_album_name||"").trim(),ne=me.name||re,fe=U,D=z.name||U,I=Array.isArray(s.source_list)?s.source_list.filter(xe=>typeof xe=="string"&&xe.trim()):[],G=_||v||x,se=t.show_source_picker!==!1&&k&&I.length>0,K=oi(be),te=oi(he),Z=oi(ne),we=oi(D),Te=oi(C),ot=!K||we&&K===we||Z&&K===Z||Te&&K===Te,Ae=c||u||h?pe:!se&&D&&we!==Te?D:"",$e="",Be="";if(ot)se?($e="",Be=Ae?"":pe):($e=D||ne||"",Be=$e&&$e!==pe?pe:$e?"":pe);else{$e=be;let xe=[];he&&te!==K&&xe.push(he),!se&&ne&&Z!==K&&Z!==te?xe.push(ne):!se&&D&&we!==K&&we!==te&&xe.push(D),Be=xe.join(" \xB7 ")}return{language:n,entityId:r,isTv:g,displayName:C,icon:ie,rawState:l,stateLabel:pe,isUnavailable:d,isActive:p,isPlaying:c,isPaused:u,isBuffering:h,pictureUrl:ae,activeBadge:Ae,primaryLine:$e,secondaryLine:Be,supportsTurnOn:b,supportsTurnOff:f,supportsPlay:_,supportsPause:v,supportsStop:x,supportsPrevious:w,supportsNext:y,canControlPlayback:G,showSourcePicker:se,currentSource:fe,currentSourceLabel:D,sourceList:I,volumeEntityId:T,supportsVolumeSet:M,supportsVolumeStep:$,supportsVolumeMute:P,hasNumericVolume:Y,volumePercent:X,isMuted:j}}_computeSignature(){let e=this._collectSnapshot();return[e.language,e.displayName,e.icon,e.rawState,e.pictureUrl,e.activeBadge,e.primaryLine,e.secondaryLine,e.supportsTurnOn?1:0,e.supportsTurnOff?1:0,e.canControlPlayback?1:0,e.supportsPrevious?1:0,e.supportsNext?1:0,e.showSourcePicker?1:0,e.currentSource,e.sourceList.join(","),e.volumeEntityId,e.supportsVolumeSet?1:0,e.supportsVolumeStep?1:0,e.supportsVolumeMute?1:0,e.hasNumericVolume?e.volumePercent:-1,e.isMuted?1:0].join("|")}_closeSourceMenu(){window.removeEventListener("keydown",this._boundMenuKeyDown),window.removeEventListener("resize",this._boundMenuResize),window.removeEventListener("location-changed",this._boundMenuResize),this._sourceMenuPortal&&(this._sourceMenuPortal.parentNode&&this._sourceMenuPortal.parentNode.removeChild(this._sourceMenuPortal),this._sourceMenuPortal=null);let e=this.shadowRoot?.getElementById("source-trigger-btn");e&&(e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"))}_openSourceMenu(e,t){if(this._closeSourceMenu(),!e||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;e.classList.add("is-open"),e.setAttribute("aria-expanded","true");let n=document.createElement("div");n.style.cssText="position:fixed;inset:0;z-index:20;pointer-events:auto;";try{let p=window.getComputedStyle(this),g=document.querySelector("home-assistant"),m=g?window.getComputedStyle(g):null,b=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let f of Ls){let _=p?.getPropertyValue(f)?.trim()||m?.getPropertyValue(f)?.trim()||b?.getPropertyValue(f)?.trim()||"";_&&n.style.setProperty(f,_)}}catch{}let r=e.getBoundingClientRect(),a=Math.max(200,Math.min(270,Math.round(r.width+48))),o=Math.min(288,t.sourceList.length*42+16),s=window.innerHeight-r.bottom-16,l=r.top-16,d=s<o&&l>s,c=Math.max(12,Math.min(window.innerWidth-a-12,Math.round(r.right-a))),u=d?`left:${c}px;bottom:${Math.max(12,Math.round(window.innerHeight-r.top+6))}px;width:${a}px;`:`left:${c}px;top:${Math.max(12,Math.round(r.bottom+6))}px;width:${a}px;`,h=n.attachShadow({mode:"open"});h.innerHTML=`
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
      <div class="source-menu" role="listbox" style="${u}" aria-label="${ke(Ue("action.source",t.language))}">
        ${t.sourceList.map(p=>{let g=p===t.currentSource,b=(t.isTv?Ft(this._hass,t.entityId,p):{name:p,icon:null}).name||p;return`
              <button
                type="button"
                role="option"
                aria-selected="${g?"true":"false"}"
                class="source-option ${g?"is-selected":""}"
                data-source="${ke(p)}"
              >
                <span class="source-option-label">${ke(b)}</span>
                ${g?'<ha-icon icon="mdi:check"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `,h.getElementById("menu-backdrop")?.addEventListener("click",p=>{p.stopPropagation(),this._closeSourceMenu()}),h.querySelectorAll(".source-option").forEach(p=>{p.addEventListener("click",g=>{g.stopPropagation();let m=p.getAttribute("data-source");this._closeSourceMenu(),!(!m||m===t.currentSource)&&(ut("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:m}))})}),document.body.appendChild(n),this._sourceMenuPortal=n,window.addEventListener("keydown",this._boundMenuKeyDown),window.addEventListener("resize",this._boundMenuResize),window.addEventListener("location-changed",this._boundMenuResize)}_openMoreInfo(){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot||!this._config?.entity)return;let e=this._collectSnapshot(),t=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",n=e.isPlaying?e.supportsPause?"mdi:pause":"mdi:stop":"mdi:play",r=e.isPlaying?e.supportsPause?Ue("action.pause",e.language):Ue("action.stop",e.language):Ue("action.play",e.language),a=e.isActive?`
        <div class="active-header" id="player-header" role="button" tabindex="0" aria-label="${ke(e.displayName)}">
          <span class="art-slot" id="art-slot">
            ${e.pictureUrl?`<img class="art-img" id="art-img" src="${ke(e.pictureUrl)}" alt="" />`:`<span class="active-icon"><ha-icon icon="${ke(e.icon)}"></ha-icon></span>`}
          </span>
          <div class="active-meta">
            <div class="active-title-row">
              <span class="player-name">${ke(e.displayName)}</span>
              ${e.activeBadge?`<span class="state-chip ${e.isPlaying?"is-playing":""}">${ke(e.activeBadge)}</span>`:""}
            </div>
            ${e.primaryLine?`<span class="media-primary">${ke(e.primaryLine)}</span>`:""}
            ${e.secondaryLine?`<span class="media-secondary">${ke(e.secondaryLine)}</span>`:""}
          </div>
          ${e.supportsTurnOff?`
                <button
                  type="button"
                  class="icon-btn power-off-btn"
                  id="power-off-btn"
                  aria-label="${ke(Ue("action.turn_off",e.language))}"
                  title="${ke(Ue("action.turn_off",e.language))}"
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
                                aria-label="${ke(Ue("action.previous",e.language))}"
                              >
                                <ha-icon icon="mdi:skip-previous"></ha-icon>
                              </button>
                            `:""}
                        <button
                          type="button"
                          class="icon-btn play-btn"
                          id="play-pause-btn"
                          aria-label="${ke(r)}"
                        >
                          <ha-icon icon="${n}"></ha-icon>
                        </button>
                        ${e.supportsNext?`
                              <button
                                type="button"
                                class="icon-btn"
                                id="next-btn"
                                aria-label="${ke(Ue("action.next",e.language))}"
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
                        aria-label="${ke(Ue("action.source",e.language))}"
                      >
                        <ha-icon class="source-lead-icon" icon="mdi:import"></ha-icon>
                        <span class="source-trigger-label">${ke(e.currentSourceLabel||Ue("action.source",e.language))}</span>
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
                        aria-label="${ke(Ue(e.isMuted?"action.unmute":"action.mute",e.language))}"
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
                  aria-label="${ke(Ue("action.volume",e.language))}"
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
                    aria-label="${ke(Ue("action.volume_down",e.language))}"
                  >
                    <ha-icon icon="mdi:volume-minus"></ha-icon>
                  </button>
                  ${e.supportsVolumeMute?`
                        <button
                          type="button"
                          class="step-btn ${e.isMuted?"is-muted":""}"
                          id="mute-btn"
                          aria-label="${ke(Ue(e.isMuted?"action.unmute":"action.mute",e.language))}"
                        >
                          <ha-icon icon="${e.isMuted?"mdi:volume-off":"mdi:volume-mute"}"></ha-icon>
                        </button>
                      `:""}
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-up-btn"
                    aria-label="${ke(Ue("action.volume_up",e.language))}"
                  >
                    <ha-icon icon="mdi:volume-plus"></ha-icon>
                  </button>
                </div>
              `:""}
      `:`
        <div class="idle-row" id="player-header" role="button" tabindex="0" aria-label="${ke(e.displayName)}">
          <span class="idle-icon ${e.isUnavailable?"is-unavailable":""}">
            <ha-icon icon="${ke(e.icon)}"></ha-icon>
          </span>
          <div class="idle-meta">
            <span class="player-name">${ke(e.displayName)}</span>
            <span class="player-state">${ke(e.stateLabel)}</span>
          </div>
          ${e.supportsTurnOn&&!e.isUnavailable?`
                <button
                  type="button"
                  class="icon-btn power-on-btn"
                  id="power-on-btn"
                  aria-label="${ke(Ue("action.turn_on",e.language))}"
                  title="${ke(Ue("action.turn_on",e.language))}"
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
    `,this._bindEvents(e)}_bindEvents(e){let t=this.shadowRoot.getElementById("player-header");t?.addEventListener("click",s=>{s.target.closest("button")||(ut("selection"),this._openMoreInfo())}),t?.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),ut("selection"),this._openMoreInfo())});let n=this.shadowRoot.getElementById("art-img");n&&e.pictureUrl&&n.addEventListener("error",()=>{Si.size>100&&Si.clear(),Si.add(e.pictureUrl);let s=this.shadowRoot?.getElementById("art-slot");s&&(s.innerHTML=`<span class="active-icon"><ha-icon icon="${ke(e.icon)}"></ha-icon></span>`)}),this.shadowRoot.getElementById("power-on-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","turn_on",{entity_id:e.entityId})}),this.shadowRoot.getElementById("power-off-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),this.shadowRoot.getElementById("prev-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),this.shadowRoot.getElementById("play-pause-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light");let l=e.isPlaying?e.supportsPause?"media_pause":"media_stop":e.supportsPlay?"media_play":"media_play_pause";this._hass?.callService("media_player",l,{entity_id:e.entityId})}),this.shadowRoot.getElementById("next-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId})});let r=this.shadowRoot.getElementById("source-trigger-btn");r?.addEventListener("click",s=>{s.stopPropagation(),ut("selection"),this._sourceMenuPortal?this._closeSourceMenu():this._openSourceMenu(r,e)}),this.shadowRoot.getElementById("mute-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.volumeEntityId,is_volume_muted:!e.isMuted})}),this.shadowRoot.getElementById("vol-down-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","volume_down",{entity_id:e.volumeEntityId})}),this.shadowRoot.getElementById("vol-up-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","volume_up",{entity_id:e.volumeEntityId})});let a=this.shadowRoot.getElementById("volume-slider"),o=this.shadowRoot.getElementById("vol-pct");if(a){let s=l=>{let d=Math.max(0,Math.min(1,Number(l)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.volumeEntityId,volume_level:Number(d.toFixed(2))})};Rs(a,{min:0,max:100,onDragStart:()=>{this._isDraggingVolume=!0},onInput:l=>{o&&(o.textContent=`${l}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,s(Number(a.getAttribute("data-value")??l))},120))},onCommit:l=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),s(l)},onDragEnd:()=>{this._isDraggingVolume=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._lastRenderSignature=this._computeSignature(),this._render())}})}}};customElements.get("mj-media-player-card")||customElements.define("mj-media-player-card",kn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-media-player-card")||window.customCards.push({type:"mj-media-player-card",name:"MJ Media player card",description:"State-aware native-style card for TVs, smart displays, and standalone media players.",preview:!0});var Sn="mj_music_card_selected_player",$n="mj_music_card_speaker_order",En="mj_music_card_recent_searches",Kr="mj_music_card_library_view",li=new Set,Tn={en:{"card.name":"MJ Music card","card.description":"First-party Music Assistant player, global search, library browser, and multi-room grouping.","editor.title":"Card title (optional)","editor.default_tab":"Default tab","editor.tab_library":"Library","editor.tab_search":"Search","editor.tab_speakers":"Speakers","editor.tab_queue":"Queue","tabs.library":"Library","tabs.search":"Search","tabs.speakers":"Speakers","tabs.queue":"Queue","player.idle":"Ready to play","player.paused":"Paused","player.playing":"Playing","player.buffering":"Buffering...","player.loading_track":"Loading {title}...","player.off":"Off","player.no_players":"No Music Assistant speakers found.","player.shuffle":"Shuffle","player.previous":"Previous track","player.play_pause":"Play or pause","player.next":"Next track","player.repeat":"Repeat","player.mute":"Toggle mute","player.volume":"Volume","player.power_off":"Turn off speaker","player.open_ma":"Open Music Assistant","player.more_info":"Open player details","player.manage_group":"Manage speaker group","search.placeholder":"Search songs, artists, albums, radio, podcasts...","search.clear":"Clear search","search.button":"Search","search.library_only":"Library only","search.empty_prompt":"Search across all connected Music Assistant providers.","search.recent_title":"Recent searches","search.clear_recent":"Clear","search.no_results":"No matching results found.","search.loading":"Searching...","search.error":"Search failed. Check that Music Assistant is online.","type.all":"All","type.track":"Tracks","type.album":"Albums","type.artist":"Artists","type.playlist":"Playlists","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Track","badge.album":"Album","badge.artist":"Artist","badge.playlist":"Playlist","badge.radio":"Radio","badge.podcast":"Podcast","action.play_now":"Play now","action.play_next":"Play next","action.add_queue":"Add to queue","library.favorites":"Favorites","library.refresh":"Refresh","library.view_list":"Switch to list view","library.view_grid":"Switch to grid view","library.loading":"Loading library...","library.empty":"No items in this category yet.","library.error":"Could not load library from Music Assistant.","library.retry":"Try again","speakers.group_hint":"Tap speakers to group with {name}, adjust individual volume, or move music.","speakers.reorder":"Reorder","speakers.reorder_done":"Done","speakers.reorder_reset":"Reset order","speakers.move_up":"Move up","speakers.move_down":"Move down","speakers.main":"Main","speakers.move_here":"Move here","speakers.grouped":"Grouped","speakers.group_error":"Could not update speaker group for {name}.","speakers.transfer_ok":"Moved playback to {name}.","speakers.transfer_error":"Could not move playback to {name}.","queue.now_playing":"Now playing","queue.up_next":"Up next","queue.empty":"The playback queue is currently empty.","queue.external_source":"Playing from an external source. Upcoming queue items are only available for Music Assistant playback.","queue.loading":"Loading queue...","queue.items_count":"{count} tracks in queue","queue.error":"Could not load queue details.","toast.playing":"Starting {title} on {player}...","toast.queued_next":"Playing {title} next on {player}.","toast.queued_add":"Added {title} to queue on {player}.","toast.play_error":"Could not start playback on {player}."},da:{"card.name":"MJ Musikkort","card.description":"F\xF8rsteparts Music Assistant-afspiller med global s\xF8gning, bibliotek og h\xF8jttalergruppering.","editor.title":"Korttitel (valgfri)","editor.default_tab":"Standardfane","editor.tab_library":"Bibliotek","editor.tab_search":"S\xF8g","editor.tab_speakers":"H\xF8jttalere","editor.tab_queue":"K\xF8","tabs.library":"Bibliotek","tabs.search":"S\xF8g","tabs.speakers":"H\xF8jttalere","tabs.queue":"K\xF8","player.idle":"Klar til afspilning","player.paused":"Sat p\xE5 pause","player.playing":"Afspiller","player.buffering":"Indl\xE6ser...","player.loading_track":"Indl\xE6ser {title}...","player.off":"Slukket","player.no_players":"Ingen Music Assistant-h\xF8jttalere fundet.","player.shuffle":"Bland","player.previous":"Forrige nummer","player.play_pause":"Afspil eller pause","player.next":"N\xE6ste nummer","player.repeat":"Gentag","player.mute":"Sl\xE5 lyd til eller fra","player.volume":"Lydstyrke","player.power_off":"Sluk h\xF8jttaler","player.open_ma":"\xC5bn Music Assistant","player.more_info":"\xC5bn afspillerdetaljer","player.manage_group":"Administrer h\xF8jttalergruppe","search.placeholder":"S\xF8g efter sange, kunstnere, album, radio, podcasts...","search.clear":"Ryd s\xF8gning","search.button":"S\xF8g","search.library_only":"Kun bibliotek","search.empty_prompt":"S\xF8g p\xE5 tv\xE6rs af alle tilsluttede udbydere i Music Assistant.","search.recent_title":"Seneste s\xF8gninger","search.clear_recent":"Ryd","search.no_results":"Ingen matchende resultater fundet.","search.loading":"S\xF8ger...","search.error":"S\xF8gning fejlede. Tjek at Music Assistant k\xF8rer.","type.all":"Alle","type.track":"Numre","type.album":"Album","type.artist":"Kunstnere","type.playlist":"Playlister","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Nummer","badge.album":"Album","badge.artist":"Kunstner","badge.playlist":"Playliste","badge.radio":"Radio","badge.podcast":"Podcast","action.play_now":"Afspil nu","action.play_next":"Afspil n\xE6ste","action.add_queue":"Tilf\xF8j til k\xF8","library.favorites":"Favoritter","library.refresh":"Opdater","library.view_list":"Skift til listevisning","library.view_grid":"Skift til gittervisning","library.loading":"Indl\xE6ser bibliotek...","library.empty":"Ingen elementer i denne kategori endnu.","library.error":"Kunne ikke indl\xE6se bibliotek fra Music Assistant.","library.retry":"Pr\xF8v igen","speakers.group_hint":"Tryk p\xE5 h\xF8jttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.","speakers.reorder":"Sort\xE9r","speakers.reorder_done":"F\xE6rdig","speakers.reorder_reset":"Nulstil r\xE6kkef\xF8lge","speakers.move_up":"Flyt op","speakers.move_down":"Flyt ned","speakers.main":"Hoved","speakers.move_here":"Flyt hertil","speakers.grouped":"Grupperet","speakers.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","speakers.transfer_ok":"Flyttede afspilning til {name}.","speakers.transfer_error":"Kunne ikke flytte afspilning til {name}.","queue.now_playing":"Afspiller nu","queue.up_next":"N\xE6ste i k\xF8en","queue.empty":"Afspilningsk\xF8en er tom lige nu.","queue.external_source":"Afspiller fra en ekstern kilde. Kommende numre i k\xF8en vises kun ved afspilning via Music Assistant.","queue.loading":"Indl\xE6ser k\xF8...","queue.items_count":"{count} numre i k\xF8en","queue.error":"Kunne ikke hente k\xF8detaljer.","toast.playing":"Starter {title} p\xE5 {player}...","toast.queued_next":"Afspiller {title} som n\xE6ste p\xE5 {player}.","toast.queued_add":"Tilf\xF8jede {title} til k\xF8en p\xE5 {player}.","toast.play_error":"Kunne ikke starte afspilning p\xE5 {player}."}};function Rt(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function O(i,e="en",t={}){let r=(Tn[e]||Tn.en)[i]??Tn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function R(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ve(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Ps(i,e){if(e?.music_assistant_path)return String(e.music_assistant_path);let t=i?.panels||{};for(let[n,r]of Object.entries(t)){let a=String(n||"").toLowerCase(),o=String(r?.url_path||n||"");if(a.includes("music_assistant")||a==="mass"||o.toLowerCase().includes("music_assistant"))return o.startsWith("/")?o:`/${o}`}return null}function An(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,d=i.classList.contains("mj-seek-slider"),c=p=>{let g=i.getBoundingClientRect();if(g.width<=0)return t;let m=d?Math.max(0,Math.min(1,(p-g.left)/g.width)):Math.max(0,Math.min(1,(p-(g.left+9))/Math.max(1,g.width-18)));return Math.round(t+m*(n-t))},u=p=>{let g=Math.max(t,Math.min(n,Number(p))),m=n>t?(g-t)/(n-t):0,b=m*100;return i.style.setProperty("--slider-pct",`${b.toFixed(1)}%`),i.style.setProperty("--slider-ratio",m.toFixed(4)),i.setAttribute("aria-valuenow",String(g)),i.setAttribute("data-value",String(g)),g};i.addEventListener("pointerdown",p=>{if(!(r||p.button>0))if(p.stopPropagation(),o=p.pointerId,s=p.clientX,l=p.clientY,p.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.();let g=u(c(p.clientX));e.onInput?.(g)}else a="pending"}),i.addEventListener("pointermove",p=>{if(p.pointerId!==o||a==="idle"||a==="cancelled")return;let g=p.clientX-s,m=p.clientY-l;if(a==="pending"){if(Math.abs(m)>=8&&Math.abs(m)>Math.abs(g)){a="cancelled";return}if(Math.abs(g)>=8&&Math.abs(g)>=Math.abs(m)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){p.stopPropagation();let b=u(c(p.clientX));e.onInput?.(b)}});let h=(p,g)=>{if(p.pointerId!==o)return;let m=a;if(a="idle",o=null,i.classList.remove("dragging"),m==="dragging"){if(!g){let b=u(c(p.clientX));e.onCommit?.(b)}e.onDragEnd?.()}else if(m==="pending"&&!g){let b=u(c(p.clientX));e.onInput?.(b),e.onCommit?.(b)}};i.addEventListener("pointerup",p=>h(p,!1)),i.addEventListener("pointercancel",p=>h(p,!0)),i.addEventListener("click",p=>p.stopPropagation()),i.addEventListener("keydown",p=>{if(r)return;let g=Number(i.getAttribute("data-value")??t),m=Math.max(1,Math.round((n-t)/20));if(p.key==="ArrowRight"||p.key==="ArrowUp"){p.preventDefault();let b=u(g+m);e.onInput?.(b),e.onCommit?.(b)}else if(p.key==="ArrowLeft"||p.key==="ArrowDown"){p.preventDefault();let b=u(g-m);e.onInput?.(b),e.onCommit?.(b)}})}function Yr(i,e){try{let t=window.localStorage.getItem(i);return t?JSON.parse(t)??e:e}catch{return e}}function $i(i,e){try{window.localStorage.setItem(i,JSON.stringify(e))}catch{}}function si(i){if(!Number.isFinite(i)||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),r=e%60;return t>0?`${t}:${String(n).padStart(2,"0")}:${String(r).padStart(2,"0")}`:`${n}:${String(r).padStart(2,"0")}`}function Xr(i){return String(i||"").replace(/\s*\(Music Assistant\)\s*$/i,"").replace(/\s+Music Assistant\s*$/i,"").trim()}function Ei(i){if(!i||typeof i!="object")return"";let e=i.media_item?.album?.image,t=[typeof i.image=="string"?i.image:i.image?.path,i.image_url,i.media_item?.image&&(typeof i.media_item.image=="string"?i.media_item.image:i.media_item.image?.path),i.media_item?.metadata?.images?.[0]?.path,typeof e=="string"?e:e?.path,i.media_item?.album?.metadata?.images?.[0]?.path,i.metadata?.images?.[0]?.path];for(let n of t)if(typeof n=="string"&&n.trim()&&!li.has(n.trim()))return n.trim();return""}function Qr(i){return String(i||"").trim().toLowerCase().replace(/\s+/g," ")}function Zr(i){return!i||typeof i!="object"?"":String(i.media_item?.name||i.name||"").trim()}function Jr(i,e){if(!i||typeof i!="object"||i.active===!1)return!1;let t=String(i.state||"").toLowerCase();if(e?.isPlaying&&t&&["idle","off","standby"].includes(t))return!1;let n=Qr(e?.title);if(n){let r=Qr(Zr(i.current_item));if(!r||r!==n&&!r.includes(n)&&!n.includes(r))return!1}return!0}function Ti(i){if(!i||typeof i!="object")return"";let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=Array.isArray(e.artists)?e.artists.map(r=>r?.name).filter(Boolean):e.artist?[typeof e.artist=="string"?e.artist:e.artist?.name].filter(Boolean):[],n=typeof e.album=="string"?e.album:e.album?.name||"";return[t.join(", "),n].filter(Boolean).join(" \xB7 ")}function Cn(i){switch(String(i||"").toLowerCase()){case"album":return"mdi:album";case"artist":return"mdi:account-music";case"playlist":return"mdi:playlist-music";case"radio":return"mdi:radio";case"podcast":return"mdi:podcast";default:return"mdi:music-note"}}function Ds(i){if(!i||typeof i!="object")return[];let e=[["tracks","track"],["albums","album"],["artists","artist"],["playlists","playlist"],["radio","radio"],["podcasts","podcast"],["audiobooks","audiobook"]],t=[],n=new Set;for(let[r,a]of e){let o=i[r];if(Array.isArray(o))for(let s of o){if(!s||typeof s!="object")continue;let l=s.uri||s.item_id||"";!l||n.has(l)||(n.add(l),t.push({uri:l,name:s.name||l,subtitle:Ti(s),mediaType:String(s.media_type||a).toLowerCase(),image:Ei(s),favorite:s.favorite===!0}))}}if(t.length===0&&Array.isArray(i.items))for(let r of i.items){let a=r?.uri||r?.item_id||"";!a||n.has(a)||(n.add(a),t.push({uri:a,name:r.name||a,subtitle:Ti(r),mediaType:String(r.media_type||"track").toLowerCase(),image:Ei(r),favorite:r.favorite===!0}))}return t}var Mn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._progressInterval=null,this._searchDebounceTimer=null,this._volumeCommitTimer=null,this._pendingClearTimer=null,this._pendingTransportTimer=null,this._isDraggingSlider=!1,this._shellMounted=!1,this._resolvedConfigEntryId=null,this._configEntryPromise=null,this._selectedEntityId=null;try{let r=window.localStorage.getItem(Sn);r&&(this._selectedEntityId=r)}catch{}let e=Yr($n,[]);this._customSpeakerOrder=Array.isArray(e)?e.filter(r=>typeof r=="string"):[];let t=Yr(En,[]);this._recentSearches=Array.isArray(t)?t.filter(r=>typeof r=="string"&&r.trim()).slice(0,5):[],this._activeTab="library",this._reorderMode=!1,this._pendingPlayback=null,this._pendingTransport=null,this._pendingGroupPeers=new Map,this._searchQuery="",this._searchTypeFilter="all",this._searchLibraryOnly=!1,this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._searchRequestSeq=0,this._libraryMediaType="playlist",this._libraryFavoritesOnly=!1;let n="grid";try{let r=window.localStorage.getItem(Kr);(r==="list"||r==="grid")&&(n=r)}catch{}this._libraryViewMode=n,this._libraryCache=new Map,this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryRequestSeq=0,this._libraryRetryTimer=null,this._libraryAutoRetries=0,this._queueData=null,this._queueEntityId="",this._queueLoading=!1,this._queueError="",this._lastQueueKey="",this._queueRequestSeq=0,this._queueRetryTimer=null,this._lastRoomsSig="",this._lastHeroSig="",this._lastTabsSig="",this._lastSpeakersSig="",this._activeProgressMeta=null}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"library",label:"Library"},{value:"search",label:"Search"},{value:"speakers",label:"Speakers"},{value:"queue",label:"Queue"}]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return O(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{default_tab:"library"}}setConfig(e){this._config={default_tab:"library",...e||{}},["library","search","speakers","queue"].includes(this._config.default_tab)&&(this._activeTab=this._config.default_tab),this._config.config_entry_id&&(this._resolvedConfigEntryId=this._config.config_entry_id),this._renderAll(!0)}connectedCallback(){this._renderAll(!0)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null)}set hass(e){let t=!this._hass;if(this._hass=e,!!this.isConnected){if(t){this._renderAll(!0);return}this._isDraggingSlider||this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingSlider&&this._renderAll(!1)},320))}}_showToast(e){e&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}_clearPendingTransport(){this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._pendingTransport=null}_clearPendingPlayback(){this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingPlayback&&(this._pendingPlayback=null,this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel())}_recordRecentSearch(e){let t=String(e||"").trim();if(!t)return;let n=[t,...this._recentSearches.filter(r=>r.toLowerCase()!==t.toLowerCase())].slice(0,5);this._recentSearches=n,$i(En,n)}_discoverSpeakers(){if(!this._hass?.states)return[];let e=new Set(this._config.excluded_entities||[]),t=new Set(this._config.excluded_labels||[]),n=Array.isArray(this._config.entities)?this._config.entities.filter(h=>typeof h=="string"):null,r=this._hass.entities||{},a=this._hass.devices||{},o=this._hass.areas||{},s=this._hass.floors||{},l=n||Object.keys(this._hass.states),d=[];for(let h of l){if(!h.startsWith("media_player.")||e.has(h))continue;let p=this._hass.states[h];if(!p)continue;let g=r[h],m=[],b=g?.device_id||null,f=new Set;for(;b&&!f.has(b)&&m.length<6;){f.add(b);let $=a[b];if(!$)break;m.push($),b=$.parent_device_id||null}if(!n&&(g?.platform!=="music_assistant"||g&&(g.hidden===!0||g.hidden_by!=null||g.disabled_by!=null)||m.some($=>$.disabled_by!=null)||t.size>0&&[...Array.isArray(g?.labels)?g.labels:[],...m.flatMap(P=>Array.isArray(P.labels)?P.labels:[])].some(P=>t.has(P))))continue;let _=p.attributes||{},v=Number(_.supported_features||0),x=_.entity_picture_local||_.entity_picture||"",w=x&&!li.has(x)?x:"",y=typeof _.volume_level=="number"?_.volume_level:null,k=Array.isArray(_.group_members)?_.group_members.filter($=>typeof $=="string"):[],T=_.device_class==="tv",E=g?.area_id||m.find($=>$.area_id)?.area_id||"",A=E?o[E]:null,L=A?.floor_id?s[A.floor_id]:null,M=typeof L?.level=="number"?L.level:Number.POSITIVE_INFINITY;d.push({entityId:h,friendlyName:Xr(_.friendly_name||h),areaName:A?.name||"",floorLevel:M,state:p.state,isPlaying:p.state==="playing",isPaused:p.state==="paused",isBuffering:p.state==="buffering",isActive:p.state==="playing"||p.state==="paused"||p.state==="buffering",isUnavailable:p.state==="unavailable",title:_.media_title||"",artist:_.media_artist||_.media_series_title||"",album:_.media_album_name||"",pictureUrl:w,icon:_.icon||(T?"mdi:television":"mdi:speaker"),volumePercent:y!==null?Math.round(Math.max(0,Math.min(1,y))*100):50,isMuted:_.is_volume_muted===!0,shuffle:_.shuffle===!0,repeat:String(_.repeat||"off"),mediaDuration:Number(_.media_duration||0),mediaPosition:Number(_.media_position||0),mediaPositionUpdatedAt:_.media_position_updated_at?Date.parse(_.media_position_updated_at):0,groupMembers:k,groupLeaderId:k.length>0?k[0]:h,supportsPause:(v&1)!==0,supportsSeek:(v&2)!==0,supportsVolume:(v&4)!==0,supportsMute:(v&8)!==0,supportsPrev:(v&16)!==0,supportsNext:(v&32)!==0,supportsTurnOff:(v&256)!==0,supportsShuffle:(v&32768)!==0,supportsRepeat:(v&262144)!==0,supportsGrouping:(v&524288)!==0,configEntryId:g?.config_entry_id||m[0]?.primary_config_entry||(Array.isArray(m[0]?.config_entries)?m[0].config_entries[0]:null)||null})}let c=this._customSpeakerOrder.length>0?this._customSpeakerOrder:Array.isArray(this._config.speaker_order)?this._config.speaker_order:[],u=new Map(c.map((h,p)=>[h,p]));return d.sort((h,p)=>{let g=u.has(h.entityId)?u.get(h.entityId):Number.POSITIVE_INFINITY,m=u.has(p.entityId)?u.get(p.entityId):Number.POSITIVE_INFINITY;if(g!==m)return g-m;if(h.floorLevel!==p.floorLevel)return h.floorLevel-p.floorLevel;let b=(h.areaName||"zzz").localeCompare(p.areaName||"zzz");return b!==0?b:h.friendlyName.localeCompare(p.friendlyName)})}_pickSelectedSpeaker(e){if(!e.length)return null;if(this._selectedEntityId){let o=e.find(s=>s.entityId===this._selectedEntityId);if(o)return o}let t=e.find(o=>o.isPlaying&&o.groupLeaderId===o.entityId),n=e.find(o=>o.isPlaying),r=e.find(o=>o.isPaused),a=t||n||r||e[0];return this._selectedEntityId=a.entityId,a}async _resolveConfigEntryId(e){if(this._resolvedConfigEntryId)return this._resolvedConfigEntryId;for(let n of e)if(n.configEntryId)return this._resolvedConfigEntryId=n.configEntryId,this._resolvedConfigEntryId;if(this._configEntryPromise)return this._configEntryPromise;this._configEntryPromise=(async()=>{try{let n=await this._hass?.callWS({type:"config_entries/get",domain:"music_assistant"});if(Array.isArray(n)&&n[0]?.entry_id)return this._resolvedConfigEntryId=n[0].entry_id,this._resolvedConfigEntryId}catch{}if(e[0]?.entityId)try{let n=await this._hass?.callWS({type:"config/entity_registry/get",entity_id:e[0].entityId});if(n?.config_entry_id)return this._resolvedConfigEntryId=n.config_entry_id,this._resolvedConfigEntryId}catch{}return null})();let t=await this._configEntryPromise;return this._configEntryPromise=null,t}async _callMaServiceWithResponse(e,t={},n=void 0){let r={type:"call_service",domain:"music_assistant",service:e,service_data:t,return_response:!0};n&&(r.target=n);let a=await this._hass.callWS(r);return a?.response??a}async _playItem(e,t="replace"){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n),a=Rt(this._config,this._hass);if(!r||!e?.uri||!this._hass)return;ve("light"),(t==="replace"||t==="play")&&(this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:e.uri,title:e.name,image:e.image||"",speakerId:r.entityId,previousTitle:r.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},1e4),this._renderHero(r,n,a,!0),this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel());let o={entity_id:r.entityId,media_id:e.uri,enqueue:t};e.mediaType&&e.mediaType!=="all"&&(o.media_type=e.mediaType);try{await this._hass.callService("music_assistant","play_media",o);let s=t==="next"?"toast.queued_next":t==="add"?"toast.queued_add":"toast.playing";this._showToast(O(s,a,{title:e.name,player:r.friendlyName})),this._activeTab==="queue"&&window.setTimeout(()=>this._loadQueue(!0),800)}catch{this._clearPendingPlayback(),this._renderHero(r,n,a,!0),this._showToast(O("toast.play_error",a,{player:r.friendlyName}))}}async _runSearch(e=null){let t=(e!==null?e:this._searchQuery).trim();this._searchQuery=t;let n=Rt(this._config,this._hass);if(!t){this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._renderSearchResultsOnly();return}let r=++this._searchRequestSeq;this._searchLoading=!0,this._searchError="",this._renderSearchResultsOnly();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(r!==this._searchRequestSeq)return;if(!o){this._searchLoading=!1,this._searchError=O("search.error",n),this._renderSearchResultsOnly();return}let s={config_entry_id:o,name:t,limit:12,library_only:this._searchLibraryOnly};this._searchTypeFilter!=="all"&&(s.media_type=[this._searchTypeFilter]);try{let l=await this._callMaServiceWithResponse("search",s);if(r!==this._searchRequestSeq)return;this._searchResults=Ds(l),this._searchHasRun=!0,this._searchLoading=!1,this._searchError="",this._recordRecentSearch(t)}catch{if(r!==this._searchRequestSeq)return;this._searchLoading=!1,this._searchError=O("search.error",n)}this._renderSearchResultsOnly()}async _loadLibrary(e=!1){if(!this._hass)return;let t=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;if(!e&&this._libraryCache.has(t)){this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();return}this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),e&&(this._libraryAutoRetries=0);let n=++this._libraryRequestSeq,r=Rt(this._config,this._hass);this._libraryLoading=!0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(n!==this._libraryRequestSeq)return;if(!o){if(this._libraryAutoRetries<2){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=O("library.error",r),this._libraryErrorMissingEntry=!0,this._renderActivePanel();return}let s={config_entry_id:o,media_type:this._libraryMediaType,limit:24};if(this._libraryFavoritesOnly){let l=this._hass?.services?.music_assistant?.get_library?.fields||{};"favorite"in l?s.favorite=!0:"favorites_only"in l?s.favorites_only=!0:s.favorite=!0}try{let l=await this._callMaServiceWithResponse("get_library",s);if(n!==this._libraryRequestSeq)return;let c=(Array.isArray(l?.items)?l.items:[]).map(u=>({uri:u?.uri||u?.item_id||"",name:u?.name||u?.uri||"",subtitle:Ti(u),mediaType:String(u?.media_type||this._libraryMediaType).toLowerCase(),image:Ei(u),favorite:u?.favorite===!0})).filter(u=>u.uri);this._libraryCache.set(t,c),this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0}catch(l){if(n!==this._libraryRequestSeq)return;console.warn("[mj-music-card] get_library failed:",l);let d=String(l?.code||""),c=String(l?.message||"");if(!(d==="invalid_format"||d==="service_validation_error"||c.includes("extra keys"))&&this._libraryAutoRetries<1){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=O("library.error",r),this._libraryErrorMissingEntry=!1}this._renderActivePanel()}async _loadQueue(e=!1,t=!1){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r||!this._hass)return;let a=r.groupLeaderId||r.entityId,o=[a,r.state,r.title,r.artist,r.shuffle?1:0,r.repeat,r.mediaDuration].join("|");if(!e&&o===this._lastQueueKey&&this._queueData)return;this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null),this._lastQueueKey=o;let s=++this._queueRequestSeq,l=Rt(this._config,this._hass);(!this._queueData||this._queueEntityId!==a||e&&!t)&&(this._queueLoading=!0,this._queueError="",this._renderActivePanel());try{let c=await this._callMaServiceWithResponse("get_queue",{},{entity_id:a});if(s!==this._queueRequestSeq)return;let u=c?.[a]||c||null,h=Jr(u,r);if(u&&h){let p=this._hass?.services?.music_assistant?.get_queue?.fields||{},g=Number(u.items||0);if(p.limit&&g>2){let m=Math.max(0,Number(u.current_index||0)),b={limit:25};p.offset&&(b.offset=m);try{let f=await this._callMaServiceWithResponse("get_queue",b,{entity_id:a});if(s!==this._queueRequestSeq)return;let _=f?.[a]||f||null;_&&Array.isArray(_.queue_items)&&(u={...u,queue_items:_.queue_items,queue_offset:p.offset?m:0})}catch{}}}else u&&u.active!==!1&&r.isActive&&!t&&(this._queueRetryTimer=window.setTimeout(()=>{this._queueRetryTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0,!0)},900));this._queueData=u,this._queueEntityId=a,this._queueLoading=!1,this._queueError=""}catch{if(s!==this._queueRequestSeq)return;this._queueLoading=!1,this._queueError=O("queue.error",l)}this._renderActivePanel()}_syncProgressTicker(e){if(e&&e.isPlaying&&e.mediaDuration>0){this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,n=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),r=Math.max(0,Math.min(100,n/this._activeProgressMeta.mediaDuration*100)),a=this.shadowRoot?.getElementById("hero-seek-slider"),o=this.shadowRoot?.getElementById("hero-elapsed");if(a){let s=Math.round(n);a.setAttribute("data-value",String(s)),a.setAttribute("aria-valuenow",String(s)),a.style.setProperty("--slider-pct",`${r.toFixed(1)}%`)}o&&(o.textContent=si(n))},1e3));return}this._activeProgressMeta=null,this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null)}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let n=e.scrollLeft>4,r=e.scrollLeft+e.clientWidth<e.scrollWidth-4;e.classList.toggle("has-more-left",n),e.classList.toggle("has-more-right",r)};e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(t).observe(e),window.requestAnimationFrame(t)}_jumpToSpeakersTab(){let e=Rt(this._config,this._hass);this._activeTab!=="speakers"&&(this._activeTab="speakers",this._renderTabs(e,!0),this._renderActivePanel())}_ensureShell(){this._shellMounted||(this._shellMounted=!0,this.shadowRoot.innerHTML=`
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
    `)}_attachImgFallbacks(e){e&&e.querySelectorAll("img[data-fallback-icon]").forEach(t=>{t.addEventListener("error",()=>{let n=t.getAttribute("src");n&&(li.size>150&&li.clear(),li.add(n));let r=t.getAttribute("data-fallback-icon")||"mdi:music-note",a=t.getAttribute("data-fallback-class")||"item-thumb-icon",o=document.createElement("span");o.className=a,o.innerHTML=`<ha-icon icon="${R(r)}"></ha-icon>`,t.replaceWith(o)})})}_renderAll(e=!1){this._ensureShell();let t=Rt(this._config,this._hass),n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r){this._syncProgressTicker(null),this.shadowRoot.getElementById("rooms-slot").innerHTML="",this.shadowRoot.getElementById("hero-slot").innerHTML=`<div class="status-msg">${R(O("player.no_players",t))}</div>`,this.shadowRoot.getElementById("tabs-slot").innerHTML="",this.shadowRoot.getElementById("panel-slot").innerHTML="";return}if(this._pendingPlayback&&this._pendingPlayback.speakerId===r.entityId&&r.isPlaying&&r.title&&(r.title!==this._pendingPlayback.previousTitle||Date.now()-this._pendingPlayback.startedAt>1800)&&this._clearPendingPlayback(),this._pendingTransport&&this._pendingTransport.speakerId===r.entityId&&(this._pendingTransport.targetState==="playing"&&r.isPlaying||this._pendingTransport.targetState==="paused"&&!r.isPlaying&&!r.isBuffering)&&this._clearPendingTransport(),this._pendingGroupPeers.size>0){let a=Date.now(),o=new Set(r.groupMembers.length>0?r.groupMembers:[r.entityId]);for(let[s,l]of Array.from(this._pendingGroupPeers.entries()))(o.has(s)===l.targetInGroup||a-l.startedAt>8e3)&&this._pendingGroupPeers.delete(s)}if(this._renderRooms(n,r,e),this._renderHero(r,n,t,e),this._renderTabs(t,e),this._syncProgressTicker(r),e||this._activeTab==="speakers"||this._activeTab==="library"&&this._libraryError&&this._libraryErrorMissingEntry)if(this._activeTab==="library"){let a=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,o=!!(this._resolvedConfigEntryId||n.some(s=>s.configEntryId));this._libraryError&&this._libraryErrorMissingEntry&&o&&!this._libraryLoading?(this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0,this._loadLibrary(!1)):!this._libraryCache.has(a)&&!this._libraryLoading&&!this._libraryError?this._loadLibrary(!1):e&&this._renderActivePanel()}else if(this._activeTab==="queue")this._loadQueue(!1),this._renderActivePanel();else if(this._activeTab==="speakers"){let a=Array.from(this._pendingGroupPeers.keys()).sort().join(","),o=`${this._reorderMode?1:0}|${a}|${n.map(s=>`${s.entityId}:${s.state}:${s.volumePercent}:${s.isMuted?1:0}:${s.groupMembers.join(",")}`).join("|")}`;(e||o!==this._lastSpeakersSig)&&(this._lastSpeakersSig=o,this._renderActivePanel())}else e&&this._renderActivePanel()}_renderRooms(e,t,n){let r=new Map,a=new Set;for(let c of e)if(c.groupMembers.length>1){let u=c.groupMembers[0];r.set(u,c.groupMembers.length);for(let h of c.groupMembers)h!==u&&a.add(h)}let o=e.map(c=>`${c.entityId}:${c.entityId===t.entityId?1:0}:${c.isPlaying?1:0}:${r.get(c.entityId)||0}:${a.has(c.entityId)?1:0}`).join("|");if(!n&&o===this._lastRoomsSig)return;this._lastRoomsSig=o;let s=this.shadowRoot.getElementById("rooms-slot"),l=s.querySelector(".rooms-strip")?.scrollLeft||0;s.innerHTML=`
      <div class="rooms-strip">
        ${e.map(c=>{let u=c.entityId===t.entityId,h=r.get(c.entityId)||0,p=a.has(c.entityId),g=h>1||p;return`
              <button
                type="button"
                class="room-chip ${u?"selected":""} ${c.isPlaying?"playing":""} ${g&&!u?"grouped-member":""}"
                data-speaker-id="${R(c.entityId)}"
              >
                ${c.isPlaying?'<span class="room-dot"></span>':`<ha-icon icon="${R(c.icon)}"></ha-icon>`}
                <span>${R(c.friendlyName)}</span>
                ${h>1?`<span class="room-group-badge">+${h-1}</span>`:p?'<ha-icon class="room-link-icon" icon="mdi:link-variant"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `;let d=s.querySelector(".rooms-strip");d&&(l>0&&(d.scrollLeft=l),this._bindHorizontalOverflowFade(d)),s.querySelectorAll(".room-chip").forEach(c=>{c.addEventListener("click",()=>{let u=c.getAttribute("data-speaker-id");if(!(!u||u===this._selectedEntityId)){ve("selection"),this._selectedEntityId=u;try{window.localStorage.setItem(Sn,u)}catch{}this._lastQueueKey="",this._queueData=null,this._renderAll(!0)}})})}_renderHero(e,t,n,r){let a=this._pendingPlayback&&this._pendingPlayback.speakerId===e.entityId,o=this._pendingTransport&&this._pendingTransport.speakerId===e.entityId,s=!!(a||o||e.isBuffering),l=e.isPlaying&&e.mediaPositionUpdatedAt?Math.max(0,(Date.now()-e.mediaPositionUpdatedAt)/1e3):0,d=e.mediaDuration>0?Math.min(e.mediaDuration,Math.max(0,e.mediaPosition+l)):0,c=e.mediaDuration>0?Math.max(0,Math.min(100,d/e.mediaDuration*100)):0,u=new Map(t.map($=>[$.entityId,$.friendlyName])),h=e.groupMembers.length>1?e.groupMembers.map($=>u.get($)||Xr($)).filter(Boolean):[],p=[e.entityId,e.state,e.title,e.artist,e.album,e.pictureUrl,e.volumePercent,e.isMuted?1:0,e.shuffle?1:0,e.repeat,h.join("+"),Math.round(e.mediaDuration),Math.floor(d/5),a?this._pendingPlayback.uri:"",o?this._pendingTransport.targetState:"",n].join("|");if(!r&&p===this._lastHeroSig)return;this._lastHeroSig=p;let g=a?O("player.loading_track",n,{title:this._pendingPlayback.title}):o||e.isBuffering?O("player.buffering",n):e.isPlaying?O("player.playing",n):e.isPaused?O("player.paused",n):e.state==="off"?O("player.off",n):O("player.idle",n),m=a?this._pendingPlayback.title:e.title||e.friendlyName,b=a&&this._pendingPlayback.image||e.pictureUrl,f=[e.artist,e.album].filter(Boolean).join(" \xB7 ")||e.friendlyName,_=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",v=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",x=e.supportsTurnOff&&e.state!=="off"&&!e.isUnavailable,w=Ps(this._hass,this._config),y=this.shadowRoot.getElementById("hero-slot");y.innerHTML=`
      <div class="hero-box">
        ${s?'<div class="hero-loading-bar"><div class="hero-loading-bar-inner"></div></div>':""}
        <div class="hero-top">
          <div class="hero-main-click" id="hero-more-info" role="button" tabindex="0" aria-label="${R(O("player.more_info",n))}">
            <span class="hero-art-slot">
              ${b?`<img class="hero-art" src="${R(b)}" alt="" data-fallback-icon="${R(e.icon)}" data-fallback-class="hero-art-fallback" />`:`<span class="hero-art-fallback"><ha-icon icon="${R(e.icon)}"></ha-icon></span>`}
            </span>
            <div class="hero-info">
              <div class="hero-title">${R(m)}</div>
              <div class="hero-subtitle">${R(f)}</div>
              <div class="hero-status-row">
                <span class="hero-pill ${e.isPlaying||s?"":"hero-pill-muted"}">${R(g)}</span>
                ${h.length>1?`
                      <button type="button" class="hero-pill hero-pill-btn" id="hero-group-pill" aria-label="${R(O("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        <span>${R(h.join(" + "))}</span>
                      </button>
                    `:""}
              </div>
            </div>
          </div>
          <div class="hero-top-actions">
            ${w?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-open-ma-btn" aria-label="${R(O("player.open_ma",n))}" title="${R(O("player.open_ma",n))}">
                    <ha-icon icon="mdi:open-in-new"></ha-icon>
                  </button>
                `:""}
            ${x?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-power-btn" aria-label="${R(O("player.power_off",n))}" title="${R(O("player.power_off",n))}">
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
                  <span id="hero-elapsed">${si(d)}</span>
                  <span>${si(e.mediaDuration)}</span>
                </div>
              </div>
            `:""}
        <div class="transport-row">
          ${e.supportsShuffle?`
                <button type="button" class="ctrl-btn ghost ${e.shuffle?"active":""}" id="hero-shuffle-btn" aria-label="${R(O("player.shuffle",n))}">
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `:""}
          ${e.supportsPrev?`
                <button type="button" class="ctrl-btn" id="hero-prev-btn" aria-label="${R(O("player.previous",n))}">
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `:""}
          <button type="button" class="ctrl-btn play-primary" id="hero-play-btn" aria-label="${R(O("player.play_pause",n))}">
            ${s?'<span class="mj-spin"></span>':`<ha-icon icon="${e.isPlaying?"mdi:pause":"mdi:play"}"></ha-icon>`}
          </button>
          ${e.supportsNext?`
                <button type="button" class="ctrl-btn" id="hero-next-btn" aria-label="${R(O("player.next",n))}">
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `:""}
          ${e.supportsRepeat?`
                <button type="button" class="ctrl-btn ghost ${e.repeat!=="off"?"active":""}" id="hero-repeat-btn" aria-label="${R(O("player.repeat",n))}">
                  <ha-icon icon="${v}"></ha-icon>
                </button>
              `:""}
        </div>
        ${e.supportsVolume?`
              <div class="volume-row">
                <button type="button" class="ctrl-btn sm ${e.isMuted?"muted":"ghost"}" id="hero-mute-btn" aria-label="${R(O("player.mute",n))}">
                  <ha-icon icon="${_}"></ha-icon>
                </button>
                <div
                  class="mj-slider-track"
                  id="hero-volume-slider"
                  role="slider"
                  tabindex="0"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${e.volumePercent}"
                  aria-label="${R(O("player.volume",n))}"
                  data-value="${e.volumePercent}"
                  style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="volume-pct" id="hero-volume-pct">${e.volumePercent}%</span>
                ${e.supportsGrouping&&t.length>1?`
                      <button type="button" class="ctrl-btn sm ghost ${h.length>1?"active":""}" id="hero-group-btn" aria-label="${R(O("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${h.length>1?`<span class="btn-count-dot">${h.length}</span>`:""}
                      </button>
                    `:""}
              </div>
            `:""}
      </div>
    `,this._attachImgFallbacks(y),y.querySelector("#hero-open-ma-btn")?.addEventListener("click",()=>{w&&(ve("selection"),window.history.pushState(null,"",w),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})))}),y.querySelector("#hero-group-pill")?.addEventListener("click",$=>{$.stopPropagation(),ve("selection"),this._jumpToSpeakersTab()}),y.querySelector("#hero-group-btn")?.addEventListener("click",()=>{ve("selection"),this._jumpToSpeakersTab()}),y.querySelector("#hero-power-btn")?.addEventListener("click",()=>{ve("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),y.querySelector("#hero-more-info")?.addEventListener("click",$=>{$.target.closest("button")||(ve("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0})))}),y.querySelector("#hero-play-btn")?.addEventListener("click",()=>{if(s)return;ve("light");let $=e.isPlaying?"paused":"playing";this._pendingTransportTimer!==null&&window.clearTimeout(this._pendingTransportTimer),this._pendingTransport={speakerId:e.entityId,targetState:$,startedAt:Date.now()},this._pendingTransportTimer=window.setTimeout(()=>{this._pendingTransportTimer=null,this._clearPendingTransport(),this._renderAll(!0)},9e3),this._renderHero(e,t,n,!0),Promise.resolve(this._hass?.callService("media_player","media_play_pause",{entity_id:e.entityId})).catch(()=>{this._clearPendingTransport(),this._renderAll(!0)})});let k=()=>{this._activeTab==="queue"&&window.setTimeout(()=>{this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0)},700)};y.querySelector("#hero-prev-btn")?.addEventListener("click",()=>{ve("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId}),k()}),y.querySelector("#hero-next-btn")?.addEventListener("click",()=>{ve("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId}),k()}),y.querySelector("#hero-shuffle-btn")?.addEventListener("click",()=>{ve("light"),this._hass?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle}),k()}),y.querySelector("#hero-repeat-btn")?.addEventListener("click",()=>{ve("light");let $=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._hass?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:$}),k()}),y.querySelector("#hero-mute-btn")?.addEventListener("click",()=>{ve("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.entityId,is_volume_muted:!e.isMuted})});let T=y.querySelector("#hero-seek-slider"),E=y.querySelector("#hero-elapsed");An(T,{min:0,max:Math.max(1,Math.round(e.mediaDuration)),disabled:!e.supportsSeek,onDragStart:()=>{this._isDraggingSlider=!0},onInput:$=>{E&&(E.textContent=si($))},onCommit:$=>{this._hass?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number($)})},onDragEnd:()=>{this._isDraggingSlider=!1}});let A=y.querySelector("#hero-volume-slider"),L=y.querySelector("#hero-volume-pct"),M=$=>{let P=Math.max(0,Math.min(1,Number($)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.entityId,volume_level:Number(P.toFixed(2))})};An(A,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:$=>{L&&(L.textContent=`${$}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,M(Number(A.getAttribute("data-value")??$))},120))},onCommit:$=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),M($)},onDragEnd:()=>{this._isDraggingSlider=!1}})}_renderTabs(e,t){let n=`${this._activeTab}|${e}`;if(!t&&n===this._lastTabsSig)return;this._lastTabsSig=n;let r=[{id:"library",icon:"mdi:music-box-multiple-outline",label:O("tabs.library",e)},{id:"search",icon:"mdi:magnify",label:O("tabs.search",e)},{id:"speakers",icon:"mdi:speaker-multiple",label:O("tabs.speakers",e)},{id:"queue",icon:"mdi:playlist-play",label:O("tabs.queue",e)}],a=this.shadowRoot.getElementById("tabs-slot");a.innerHTML=`
      <div class="tabs-bar">
        ${r.map(o=>`
              <button
                type="button"
                class="tab-btn ${this._activeTab===o.id?"active":""}"
                data-tab="${o.id}"
              >
                <ha-icon icon="${o.icon}"></ha-icon>
                <span>${R(o.label)}</span>
              </button>
            `).join("")}
      </div>
    `,a.querySelectorAll(".tab-btn").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-tab");!s||s===this._activeTab||(ve("selection"),this._activeTab=s,s!=="speakers"&&(this._reorderMode=!1),this._renderTabs(e,!0),s==="library"?this._loadLibrary(!1):s==="queue"?this._loadQueue(!0):this._renderActivePanel())})})}_renderActivePanel(){let e=this.shadowRoot.getElementById("panel-slot");if(!e)return;let t=Rt(this._config,this._hass);this._activeTab==="search"?this._renderSearchTab(e,t):this._activeTab==="library"?this._renderLibraryTab(e,t):this._activeTab==="speakers"?this._renderSpeakersTab(e,t):this._activeTab==="queue"&&this._renderQueueTab(e,t)}_renderSearchTab(e,t){let n=[{id:"all",label:O("type.all",t)},{id:"track",label:O("type.track",t)},{id:"album",label:O("type.album",t)},{id:"artist",label:O("type.artist",t)},{id:"playlist",label:O("type.playlist",t)},{id:"radio",label:O("type.radio",t)},{id:"podcast",label:O("type.podcast",t)}];e.innerHTML=`
      <div class="panel-flex">
        <div class="search-bar">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="search-input"
            id="music-search-input"
            value="${R(this._searchQuery)}"
            placeholder="${R(O("search.placeholder",t))}"
            autocomplete="off"
          />
          <button type="button" class="mini-action-btn" id="music-search-clear" style="${this._searchQuery?"":"display:none;"}" aria-label="${R(O("search.clear",t))}">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <button type="button" class="mini-action-btn play" id="music-search-submit" aria-label="${R(O("search.button",t))}">
            <ha-icon icon="mdi:arrow-right"></ha-icon>
          </button>
        </div>
        <div class="filter-row" id="search-filters">
          ${n.map(o=>`
                <button type="button" class="filter-chip ${this._searchTypeFilter===o.id?"active":""}" data-search-type="${o.id}">
                  ${R(o.label)}
                </button>
              `).join("")}
          <button type="button" class="filter-chip ${this._searchLibraryOnly?"active":""}" id="search-lib-only-btn">
            <ha-icon icon="${this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"}"></ha-icon>
            <span>${R(O("search.library_only",t))}</span>
          </button>
        </div>
        <div class="panel-scroll" id="search-results-slot"></div>
      </div>
    `;let r=e.querySelector("#music-search-input"),a=e.querySelector("#music-search-clear");this._bindHorizontalOverflowFade(e.querySelector("#search-filters")),r?.addEventListener("input",()=>{this._searchQuery=r.value,a&&(a.style.display=this._searchQuery?"":"none"),this._searchDebounceTimer!==null&&window.clearTimeout(this._searchDebounceTimer),this._searchQuery.trim().length>=2?this._searchDebounceTimer=window.setTimeout(()=>{this._searchDebounceTimer=null,this._runSearch(r.value)},450):this._searchQuery.trim()||this._runSearch("")}),r?.addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._runSearch(r.value))}),a?.addEventListener("click",()=>{ve("selection"),r&&(r.value="",r.focus()),this._runSearch("")}),e.querySelector("#music-search-submit")?.addEventListener("click",()=>{ve("selection"),this._runSearch(r?r.value:this._searchQuery)}),e.querySelectorAll("[data-search-type]").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-search-type");!s||s===this._searchTypeFilter||(ve("selection"),this._searchTypeFilter=s,e.querySelectorAll("[data-search-type]").forEach(l=>{l.classList.toggle("active",l.getAttribute("data-search-type")===s)}),this._searchQuery.trim()&&this._runSearch(this._searchQuery))})}),e.querySelector("#search-lib-only-btn")?.addEventListener("click",o=>{ve("selection"),this._searchLibraryOnly=!this._searchLibraryOnly;let s=o.currentTarget;s.classList.toggle("active",this._searchLibraryOnly);let l=s.querySelector("ha-icon");l&&l.setAttribute("icon",this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"),this._searchQuery.trim()&&this._runSearch(this._searchQuery)}),this._renderSearchResultsOnly()}_renderSearchResultsOnly(){let e=this.shadowRoot?.getElementById("search-results-slot");if(!e)return;let t=Rt(this._config,this._hass);if(this._searchLoading){e.innerHTML=`<div class="status-msg">${R(O("search.loading",t))}</div>`;return}if(this._searchError){e.innerHTML=`<div class="status-msg">${R(this._searchError)}</div>`;return}if(!this._searchHasRun){this._recentSearches.length>0?(e.innerHTML=`
          <div class="recent-box">
            <div class="recent-header">
              <span>${R(O("search.recent_title",t))}</span>
              <button type="button" class="text-link-btn" id="clear-recent-btn">${R(O("search.clear_recent",t))}</button>
            </div>
            <div class="recent-chips">
              ${this._recentSearches.map(r=>`
                    <button type="button" class="filter-chip" data-recent-query="${R(r)}">
                      <ha-icon icon="mdi:history"></ha-icon>
                      <span>${R(r)}</span>
                    </button>
                  `).join("")}
            </div>
          </div>
        `,e.querySelector("#clear-recent-btn")?.addEventListener("click",()=>{ve("selection"),this._recentSearches=[],$i(En,[]),this._renderSearchResultsOnly()}),e.querySelectorAll("[data-recent-query]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-recent-query")||"";if(!a)return;ve("selection");let o=this.shadowRoot?.getElementById("music-search-input"),s=this.shadowRoot?.getElementById("music-search-clear");o&&(o.value=a),s&&(s.style.display=""),this._runSearch(a)})})):e.innerHTML=`<div class="status-msg">${R(O("search.empty_prompt",t))}</div>`;return}if(this._searchResults.length===0){e.innerHTML=`<div class="status-msg">${R(O("search.no_results",t))}</div>`;return}let n=this._pendingPlayback?.uri||"";e.innerHTML=`
      <div class="results-list">
        ${this._searchResults.map((r,a)=>{let o=O(`badge.${r.mediaType}`,t),s=Cn(r.mediaType),l=!!(n&&n===r.uri);return`
              <div class="result-row ${l?"is-loading":""}">
                <div class="result-main" data-play-idx="${a}">
                  ${r.image?`<img class="item-thumb" src="${R(r.image)}" alt="" data-fallback-icon="${s}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${s}"></ha-icon></span>`}
                  <div class="item-text">
                    <div class="item-title">${R(r.name)}</div>
                    <div class="item-sub">
                      <span class="type-tag">${R(o)}</span>
                      ${r.subtitle?`<span>${R(r.subtitle)}</span>`:""}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <button type="button" class="mini-action-btn play" data-action-idx="${a}" data-enqueue="replace" aria-label="${R(O("action.play_now",t))}">
                    ${l?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="next" aria-label="${R(O("action.play_next",t))}">
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="add" aria-label="${R(O("action.add_queue",t))}">
                    <ha-icon icon="mdi:playlist-plus"></ha-icon>
                  </button>
                </div>
              </div>
            `}).join("")}
      </div>
    `,this._attachImgFallbacks(e),e.querySelectorAll("[data-play-idx]").forEach(r=>{r.addEventListener("click",()=>{let a=this._searchResults[Number(r.getAttribute("data-play-idx"))];a&&this._playItem(a,"replace")})}),e.querySelectorAll("[data-action-idx]").forEach(r=>{r.addEventListener("click",a=>{a.stopPropagation();let o=this._searchResults[Number(r.getAttribute("data-action-idx"))],s=r.getAttribute("data-enqueue")||"replace";o&&this._playItem(o,s)})})}_renderLibraryTab(e,t){let n=[{id:"playlist",label:O("type.playlist",t),icon:"mdi:playlist-music"},{id:"radio",label:O("type.radio",t),icon:"mdi:radio"},{id:"album",label:O("type.album",t),icon:"mdi:album"},{id:"track",label:O("type.track",t),icon:"mdi:music-note"},{id:"artist",label:O("type.artist",t),icon:"mdi:account-music"},{id:"podcast",label:O("type.podcast",t),icon:"mdi:podcast"}],r=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,a=this._libraryCache.get(r)||[],o=this._pendingPlayback?.uri||"",s="";this._libraryLoading?s=`<div class="status-msg">${R(O("library.loading",t))}</div>`:this._libraryError?s=`
        <div class="retry-wrap">
          <div class="status-msg" style="padding:0;">${R(this._libraryError)}</div>
          <button type="button" class="filter-chip active" id="lib-retry-btn">
            <ha-icon icon="mdi:refresh"></ha-icon>
            <span>${R(O("library.retry",t))}</span>
          </button>
        </div>
      `:a.length===0?s=`<div class="status-msg">${R(O("library.empty",t))}</div>`:this._libraryViewMode==="list"?s=`
        <div class="results-list" style="margin-top:4px;">
          ${a.map((m,b)=>{let f=Cn(m.mediaType),_=!!(o&&o===m.uri);return`
                <div class="result-row ${_?"is-loading":""}">
                  <div class="result-main" data-lib-idx="${b}">
                    ${m.image?`<img class="item-thumb" src="${R(m.image)}" alt="" data-fallback-icon="${f}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${f}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${R(m.name)}</div>
                      ${m.subtitle?`<div class="item-sub">${R(m.subtitle)}</div>`:""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${b}" data-enqueue="replace" aria-label="${R(O("action.play_now",t))}">
                      ${_?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${b}" data-enqueue="next" aria-label="${R(O("action.play_next",t))}">
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${b}" data-enqueue="add" aria-label="${R(O("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                </div>
              `}).join("")}
        </div>
      `:s=`
        <div class="library-grid">
          ${a.map((m,b)=>{let f=Cn(m.mediaType),_=!!(o&&o===m.uri);return`
                <div class="lib-tile ${_?"is-loading":""}" data-lib-idx="${b}">
                  <div class="lib-art-box">
                    ${m.image?`<img src="${R(m.image)}" alt="" data-fallback-icon="${f}" data-fallback-class="lib-fallback" />`:`<ha-icon icon="${f}"></ha-icon>`}
                    ${_?'<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>':""}
                    <button type="button" class="lib-queue-btn" data-lib-queue-idx="${b}" aria-label="${R(O("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                  <div class="lib-caption">
                    <div class="lib-name">${R(m.name)}</div>
                    ${m.subtitle?`<div class="lib-sub">${R(m.subtitle)}</div>`:""}
                  </div>
                </div>
              `}).join("")}
        </div>
      `;let l=this._libraryViewMode==="grid"?O("library.view_list",t):O("library.view_grid",t),d=this._libraryViewMode==="grid"?"mdi:view-list":"mdi:view-grid",c=O("library.favorites",t),u=e.querySelector("#lib-panel-root");if(!u||u.getAttribute("data-lang")!==t){e.innerHTML=`
        <div class="panel-flex" id="lib-panel-root" data-lang="${R(t)}">
          <div class="lib-toolbar">
            <div class="filter-row" id="lib-filter-row">
              ${n.map(b=>`
                    <button type="button" class="filter-chip ${this._libraryMediaType===b.id?"active":""}" data-lib-type="${b.id}">
                      <ha-icon icon="${b.icon}"></ha-icon>
                      <span>${R(b.label)}</span>
                    </button>
                  `).join("")}
            </div>
            <div class="lib-toolbar-actions">
              <button
                type="button"
                class="mini-action-btn ${this._libraryFavoritesOnly?"fav-active":""}"
                id="lib-fav-btn"
                aria-pressed="${this._libraryFavoritesOnly?"true":"false"}"
                aria-label="${R(c)}"
                title="${R(c)}"
              >
                <ha-icon icon="${this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-view-toggle-btn" aria-label="${R(l)}" title="${R(l)}">
                <ha-icon icon="${d}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${R(O("library.refresh",t))}" title="${R(O("library.refresh",t))}">
                <ha-icon icon="mdi:refresh"></ha-icon>
              </button>
            </div>
          </div>
          <div class="panel-scroll" id="lib-body-slot"></div>
        </div>
      `,u=e.querySelector("#lib-panel-root");let m=u?.querySelector("#lib-filter-row");m&&this._bindHorizontalOverflowFade(m),u?.querySelectorAll("[data-lib-type]").forEach(b=>{b.addEventListener("click",()=>{let f=b.getAttribute("data-lib-type");!f||f===this._libraryMediaType||(ve("selection"),this._libraryMediaType=f,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1))})}),u?.querySelector("#lib-fav-btn")?.addEventListener("click",()=>{ve("selection"),this._libraryFavoritesOnly=!this._libraryFavoritesOnly,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1)}),u?.querySelector("#lib-view-toggle-btn")?.addEventListener("click",()=>{ve("selection"),this._libraryViewMode=this._libraryViewMode==="grid"?"list":"grid";try{window.localStorage.setItem(Kr,this._libraryViewMode)}catch{}this._renderActivePanel()}),u?.querySelector("#lib-refresh-btn")?.addEventListener("click",()=>{ve("selection"),this._loadLibrary(!0)})}else{u.querySelectorAll("[data-lib-type]").forEach(f=>{f.classList.toggle("active",f.getAttribute("data-lib-type")===this._libraryMediaType)});let m=u.querySelector("#lib-fav-btn");if(m){m.classList.toggle("fav-active",this._libraryFavoritesOnly),m.setAttribute("aria-pressed",this._libraryFavoritesOnly?"true":"false");let f=m.querySelector("ha-icon");f&&f.setAttribute("icon",this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline")}let b=u.querySelector("#lib-view-toggle-btn");if(b){b.setAttribute("aria-label",l),b.setAttribute("title",l);let f=b.querySelector("ha-icon");f&&f.setAttribute("icon",d)}}let h=u?.querySelector("#lib-body-slot");if(!h)return;let g=(h.getAttribute("data-cache-key")||"")===r?h.scrollTop:0;h.setAttribute("data-cache-key",r),h.innerHTML=s,h.scrollTop=g,this._attachImgFallbacks(h),h.querySelector("#lib-retry-btn")?.addEventListener("click",()=>{ve("selection"),this._loadLibrary(!0)}),h.querySelectorAll("[data-lib-idx]").forEach(m=>{m.addEventListener("click",()=>{let b=a[Number(m.getAttribute("data-lib-idx"))];b&&this._playItem(b,"replace")})}),h.querySelectorAll("[data-lib-action-idx]").forEach(m=>{m.addEventListener("click",b=>{b.stopPropagation();let f=a[Number(m.getAttribute("data-lib-action-idx"))],_=m.getAttribute("data-enqueue")||"replace";f&&this._playItem(f,_)})}),h.querySelectorAll("[data-lib-queue-idx]").forEach(m=>{m.addEventListener("click",b=>{b.stopPropagation();let f=a[Number(m.getAttribute("data-lib-queue-idx"))];f&&this._playItem(f,"add")})})}_moveSpeakerOrder(e,t,n){let r=t+n;if(r<0||r>=e.length)return;let a=e.map(s=>s.entityId),[o]=a.splice(t,1);a.splice(r,0,o),this._customSpeakerOrder=a,$i($n,a),ve("selection"),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}_renderSpeakersTab(e,t){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r){e.innerHTML="";return}let a=r.groupLeaderId||r.entityId,o=new Set(r.groupMembers.length>0?r.groupMembers:[r.entityId]);e.innerHTML=`
      <div class="panel-flex">
        <div class="speakers-toolbar">
          <div class="speaker-hint">${R(O("speakers.group_hint",t,{name:r.friendlyName}))}</div>
          <div class="speakers-toolbar-actions">
            ${this._reorderMode&&this._customSpeakerOrder.length>0?`
                  <button type="button" class="filter-chip" id="speakers-reset-order-btn">
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${R(O("speakers.reorder_reset",t))}</span>
                  </button>
                `:""}
            ${n.length>1?`
                  <button type="button" class="filter-chip ${this._reorderMode?"active":""}" id="speakers-reorder-btn">
                    <ha-icon icon="${this._reorderMode?"mdi:check":"mdi:sort"}"></ha-icon>
                    <span>${R(O(this._reorderMode?"speakers.reorder_done":"speakers.reorder",t))}</span>
                  </button>
                `:""}
          </div>
        </div>
        <div class="panel-scroll">
          <div class="speakers-list" style="margin-top:0;">
        ${n.map((s,l)=>{let d=s.entityId===a,c=d||o.has(s.entityId),u=this._pendingGroupPeers.has(s.entityId),h=!this._reorderMode&&r.isActive&&s.entityId!==r.entityId&&!s.isUnavailable,p=!this._reorderMode&&!u&&r.supportsGrouping&&s.supportsGrouping&&!d&&!s.isUnavailable;return`
              <div class="speaker-row ${c?"in-group":""} ${u?"is-pending":""}">
                <div class="speaker-row-top">
                  <button
                    type="button"
                    class="speaker-toggle"
                    data-group-id="${R(s.entityId)}"
                    data-group-name="${R(s.friendlyName)}"
                    data-in-group="${c?"1":"0"}"
                    ${p?"":"disabled"}
                  >
                    ${r.supportsGrouping&&s.supportsGrouping?`<span class="check-box ${c&&!u?"checked":""}">${u?'<span class="mj-spin-green"></span>':`<ha-icon icon="${c?"mdi:check":"mdi:plus"}"></ha-icon>`}</span>`:`<span class="check-box"><ha-icon icon="${R(s.icon)}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${R(s.friendlyName)}</div>
                      <div class="item-sub">
                        ${d?`<span class="type-tag">${R(O("speakers.main",t))}</span>`:""}
                        <span>${R(s.title||(s.isPlaying?O("player.playing",t):O("player.idle",t)))}</span>
                      </div>
                    </div>
                  </button>
                  ${this._reorderMode?`
                        <div class="row-actions">
                          <button type="button" class="mini-action-btn" data-move-idx="${l}" data-move-dir="-1" ${l===0?"disabled":""} aria-label="${R(O("speakers.move_up",t))}">
                            <ha-icon icon="mdi:arrow-up"></ha-icon>
                          </button>
                          <button type="button" class="mini-action-btn" data-move-idx="${l}" data-move-dir="1" ${l===n.length-1?"disabled":""} aria-label="${R(O("speakers.move_down",t))}">
                            <ha-icon icon="mdi:arrow-down"></ha-icon>
                          </button>
                        </div>
                      `:h?`
                          <button
                            type="button"
                            class="transfer-btn"
                            data-transfer-id="${R(s.entityId)}"
                            data-transfer-name="${R(s.friendlyName)}"
                          >
                            <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                            <span>${R(O("speakers.move_here",t))}</span>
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
                          aria-label="${R(s.friendlyName)}"
                          data-vol-id="${R(s.entityId)}"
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
    `,e.querySelector("#speakers-reorder-btn")?.addEventListener("click",()=>{ve("selection"),this._reorderMode=!this._reorderMode,this._lastSpeakersSig="",this._renderActivePanel()}),e.querySelector("#speakers-reset-order-btn")?.addEventListener("click",()=>{ve("selection"),this._customSpeakerOrder=[],$i($n,[]),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}),e.querySelectorAll("[data-move-idx]").forEach(s=>{s.addEventListener("click",()=>{let l=Number(s.getAttribute("data-move-idx")),d=Number(s.getAttribute("data-move-dir"));this._moveSpeakerOrder(n,l,d)})}),e.querySelectorAll(".speaker-toggle:not([disabled])").forEach(s=>{s.addEventListener("click",()=>{let l=s.getAttribute("data-group-id"),d=s.getAttribute("data-group-name")||l,c=s.getAttribute("data-in-group")==="1";if(!l||!this._hass||this._pendingGroupPeers.has(l))return;ve("light"),this._pendingGroupPeers.set(l,{targetInGroup:!c,startedAt:Date.now()}),this._lastSpeakersSig="",this._renderActivePanel();let u=c?this._hass.callService("media_player","unjoin",{entity_id:l}):this._hass.callService("media_player","join",{entity_id:a,group_members:[l]});Promise.resolve(u).catch(()=>{this._pendingGroupPeers.delete(l),this._lastSpeakersSig="",this._renderActivePanel(),this._showToast(O("speakers.group_error",t,{name:d}))})})}),e.querySelectorAll(".transfer-btn").forEach(s=>{s.addEventListener("click",async l=>{l.stopPropagation();let d=s.getAttribute("data-transfer-id"),c=s.getAttribute("data-transfer-name")||d;if(!(!d||!this._hass)){ve("medium");try{await this._hass.callService("music_assistant","transfer_queue",{entity_id:d,source_player:r.entityId,auto_play:!0}),this._selectedEntityId=d;try{window.localStorage.setItem(Sn,d)}catch{}this._showToast(O("speakers.transfer_ok",t,{name:c})),this._renderAll(!0)}catch{this._showToast(O("speakers.transfer_error",t,{name:c}))}}})}),e.querySelectorAll(".speaker-vol-slider").forEach(s=>{let l=s.getAttribute("data-vol-id"),d=s.parentElement?.querySelector(".volume-pct"),c=null,u=h=>{let p=Math.max(0,Math.min(1,Number(h)/100));this._hass?.callService("media_player","volume_set",{entity_id:l,volume_level:Number(p.toFixed(2))})};An(s,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:h=>{d&&(d.textContent=`${h}%`),c===null&&(c=window.setTimeout(()=>{c=null,u(Number(s.getAttribute("data-value")??h))},120))},onCommit:h=>{c!==null&&(window.clearTimeout(c),c=null),u(h)},onDragEnd:()=>{this._isDraggingSlider=!1}})})}_renderQueueTab(e,t){if(this._queueLoading){e.innerHTML=`<div class="status-msg">${R(O("queue.loading",t))}</div>`;return}if(this._queueError){e.innerHTML=`<div class="status-msg">${R(this._queueError)}</div>`;return}let n=this._pickSelectedSpeaker(this._discoverSpeakers()),r=this._queueData,a=!!r&&Jr(r,n),o=a&&r?.current_item||null,s=a&&r?.next_item||null,l=a?Number(r?.items||0):0,d=[];if(a&&Array.isArray(r?.queue_items)&&r.queue_items.length>0){let h=o?.queue_item_id||"",p=Number(r.current_index??-1),g=Number(r.queue_offset??0);d=r.queue_items.filter((m,b)=>!(!m||h&&m.queue_item_id===h||p>=0&&g+b<=p)).slice(0,20),d.length===0&&s&&(d=[s])}else s&&(d=[s]);let c=({image:h,title:p,subtitle:g,duration:m})=>`
      <div class="result-row">
        <div class="result-main" style="cursor:default;">
          ${h?`<img class="item-thumb" src="${R(h)}" alt="" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`:'<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>'}
          <div class="item-text">
            <div class="item-title">${R(p)}</div>
            <div class="item-sub">${R([g,m>0?si(m):""].filter(Boolean).join(" \xB7 "))}</div>
          </div>
        </div>
      </div>
    `,u=h=>h?c({image:Ei(h),title:Zr(h),subtitle:Ti(h),duration:Number(h.duration||h.media_item?.duration||0)}):"";if(!a&&n?.isActive&&n.title){let h=[n.artist,n.album].filter(Boolean).join(" \xB7 ");e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${R(O("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="queue-section-label">${R(O("queue.now_playing",t))}</div>
            ${c({image:n.pictureUrl,title:n.title,subtitle:h,duration:n.mediaDuration})}
            <div class="status-msg">${R(O("queue.external_source",t))}</div>
          </div>
        </div>
      `}else!o&&d.length===0?e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${R(O("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="status-msg">${R(O("queue.empty",t))}</div>
          </div>
        </div>
      `:e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint">${l>0?R(O("queue.items_count",t,{count:l})):""}</span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${R(O("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${o?`<div class="queue-section-label">${R(O("queue.now_playing",t))}</div>${u(o)}`:""}
            ${d.length>0?`<div class="queue-section-label">${R(O("queue.up_next",t))}</div>${d.map(u).join("")}`:""}
          </div>
        </div>
      `;this._attachImgFallbacks(e),e.querySelector("#queue-refresh-btn")?.addEventListener("click",()=>{ve("selection"),this._loadQueue(!0)})}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-music-card")||customElements.define("mj-music-card",Mn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-music-card")||window.customCards.push({type:"mj-music-card",name:"MJ Music card",description:"First-party Music Assistant player, global provider search, library browser, and multi-room grouping.",preview:!1});var Os={none:1,yellow:2,orange:3,red:4},js=["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"],Hs=new Set(["meteoalarm","dynamic_weather","dmi","dwd_weather_warnings","nws_alerts","weatheralerts","meteo_france","smhi","bom","environment_canada"]),na=new Set(["","0","none","off","no","clear","ok","normal","green","unavailable","unknown"]),ea={1:"wind",2:"snow-ice",3:"thunderstorm",4:"fog",5:"high-temperature",6:"low-temperature",7:"coastal-event",8:"forest-fire",9:"avalanches",10:"rain",11:"flood",12:"rain-flood",13:"flood"},ta={wind:"mdi:weather-windy","snow-ice":"mdi:weather-snowy-heavy",thunderstorm:"mdi:weather-lightning-rainy",fog:"mdi:weather-fog","high-temperature":"mdi:thermometer-alert","low-temperature":"mdi:snowflake-alert","coastal-event":"mdi:waves-arrow-up","forest-fire":"mdi:fire-alert",avalanches:"mdi:landslide",rain:"mdi:weather-pouring",flood:"mdi:waves-arrow-up","rain-flood":"mdi:weather-pouring"},ia={yellow:{fg:"#f9a825",bg:"rgba(249, 168, 37, 0.16)",border:"rgba(249, 168, 37, 0.42)",launcherColor:"amber"},orange:{fg:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",border:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",launcherColor:"orange"},red:{fg:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",border:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",launcherColor:"red"}},ci="__mjWeatherLocationHandoff";function Ci(i,e={}){if(!i||typeof window>"u")return;let t=e.targetMode||"any",n=Number(e.ttlMs||5e3);window[ci]={entityId:i,targetMode:t,expiresAt:Date.now()+Math.max(500,n)}}function ra(i="full",e=1500){if(typeof window>"u")return;let t=window[ci];!t||t.targetMode!==i||(t.expiresAt=Math.min(t.expiresAt,Date.now()+Math.max(250,e)))}function aa(i="full"){if(typeof window>"u")return null;let e=window[ci];return e?Date.now()>Number(e.expiresAt||0)?(delete window[ci],null):e.targetMode!=="any"&&e.targetMode!==i?null:(delete window[ci],e.entityId||null):null}function Mi(i,e){let t=[],n=new Set,r=e||null;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Ai(i,e,t,n){if(!e||!i?.states?.[e]||t.has(e))return!1;let r=i.entities?.[e];if(r&&(r.hidden===!0||r.hidden_by!=null||r.disabled_by!=null))return!1;let a=Mi(i,r?.device_id);return!(a.some(s=>s.disabled_by!=null)||[...Array.isArray(r?.labels)?r.labels:[],...a.flatMap(s=>Array.isArray(s.labels)?s.labels:[])].some(s=>n.has(s)))}function Bs(i){let e=i?.user?.id;if(!e||!i?.states)return null;for(let[t,n]of Object.entries(i.states))if(t.startsWith("person.")&&n?.attributes?.user_id===e)return t;return null}function Zt(i){if(i==null)return"none";let e=String(i).trim().toLowerCase();return!e||na.has(e)?"none":e.includes("red")||e.includes("extreme")||e.startsWith("4")||e==="4"?"red":e.includes("orange")||e.includes("severe")||e.startsWith("3")||e==="3"?"orange":(e.includes("yellow")||e.includes("moderate")||e.includes("minor")||e.includes("advisory")||e.startsWith("2")||e==="2","yellow")}function Ln(i){return Os[Zt(i)]||1}function zt(i){let e=Zt(i);return ia[e]||ia.yellow}function In(i){if(i==null)return"";let e=String(i).trim().toLowerCase();if(!e)return"";let t=e.match(/^(\d{1,2})\b/);if(t){let n=Number(t[1]);if(ea[n])return ea[n]}return e.includes("thunder")||e.includes("lightning")||e.includes("torden")?"thunderstorm":e.includes("snow")||e.includes("ice")||e.includes("sleet")||e.includes("sne")||e.includes("is")?"snow-ice":e.includes("wind")||e.includes("gale")||e.includes("storm")||e.includes("bl\xE6st")||e.includes("vind")?"wind":e.includes("fog")||e.includes("t\xE5ge")?"fog":e.includes("high-temp")||e.includes("high temp")||e.includes("heat")||e.includes("varme")||e.includes("hede")?"high-temperature":e.includes("low-temp")||e.includes("low temp")||e.includes("cold")||e.includes("frost")||e.includes("kulde")?"low-temperature":e.includes("coastal")||e.includes("surge")||e.includes("forh\xF8jet vandstand")?"coastal-event":e.includes("flood")||e.includes("oversv\xF8m")?"flood":e.includes("fire")||e.includes("brand")?"forest-fire":e.includes("avalanche")||e.includes("lavine")?"avalanches":e.includes("rain")||e.includes("regn")||e.includes("skybrud")||e.includes("nedb\xF8r")?"rain":""}function Li(i,e="yellow"){let t=In(i);if(t&&ta[t])return ta[t];let n=Zt(e);return n==="red"?"mdi:alert-octagon":n==="orange"?"mdi:alert":"mdi:weather-cloudy-alert"}function Fs(i,e,t,n,r){if(!e.startsWith("binary_sensor.")&&!e.startsWith("sensor."))return!1;if(n.has(e))return!0;let a=i?.states?.[e];if(!a)return!1;let o=i.entities?.[e],s=Mi(i,o?.device_id);if([...Array.isArray(o?.labels)?o.labels:[],...s.flatMap(f=>Array.isArray(f.labels)?f.labels:[])].some(f=>String(f).toLowerCase()===r))return!1;let d=String(o?.platform||"").toLowerCase(),c=e.toLowerCase();if(js.some(f=>d.includes(f)||c.includes(f)))return!1;let u=a.attributes||{},h=String(u.device_class||"").toLowerCase(),p=String(o?.translation_key||"").toLowerCase(),g=Array.isArray(u.warnings)||u.awareness_level!=null||u.highest_level!=null||u.headline!=null&&(u.severity!=null||u.expires!=null||u.onset!=null),m=p.includes("warning")||p.includes("alert")||c.includes("warning")||c.includes("alert")||c.includes("varsel")||c.includes("advarsel"),b=o?.device_id||null;return b&&t.has(b)?e.startsWith("binary_sensor.")?h==="safety"||g||m:g||m:d==="meteoalarm"&&e.startsWith("binary_sensor.")?!0:Hs.has(d)?h==="safety"||g||m:!!(g||(c.includes("weather")||c.includes("vejr")||d.includes("weather"))&&m)}function zs(i,e,t={}){let n=i?.states?.[e];if(!n)return[];let r=String(n.state??"").trim(),a=r.toLowerCase();if(!r||a==="unavailable"||a==="unknown")return[];let o=e.startsWith("binary_sensor.");if(!(o?a==="on":!na.has(a)))return[];let l=n.attributes||{},d=String(l.region_code||t.regionCode||"").trim(),c=String(l.region_name||l.areaDesc||t.regionName||"").trim(),u=t.entityId||"",h=t.name||"";if(Array.isArray(l.warnings)&&l.warnings.length>0){let x=l.warnings.filter(w=>w&&typeof w=="object").map((w,y)=>{let k=Zt(w.level||w.severity||l.highest_level),T=Number(w.level_rank)||Ln(k),E=String(w.headline||w.event||l.headline||l.friendly_name||e).trim(),A=String(w.event||E).trim(),L=In(w.type||A||E),M=w.id||`${d||c||e}:${A||E}:${w.onset||y}`;return{id:String(M),entityId:e,locationEntityId:u,locationName:h,regionCode:d,regionName:c,level:k==="none"?"yellow":k,levelRank:Math.max(2,T),type:L,headline:E,event:A,description:String(w.description||"").trim(),impacts:String(w.impacts||"").trim(),instruction:String(w.instruction||"").trim(),onset:w.onset||null,expires:w.expires||null}});return x.sort((w,y)=>y.levelRank-w.levelRank),x}let p=l.awareness_level??l.highest_level??l.severity??(o?"yellow":r),g=Zt(p),m=g==="none"?"yellow":g,b=String(l.headline||l.event||l.friendly_name||e).trim(),f=String(l.event||b).trim(),_=In(l.awareness_type||f||b),v=String(l.description||(!o&&r!==b?r:"")).trim();return[{id:String(l.identifier||`${d||c||e}:${f||b}:${l.onset||l.effective||""}`),entityId:e,locationEntityId:u,locationName:h,regionCode:d,regionName:c,level:m,levelRank:Math.max(2,Ln(m)),type:_,headline:b,event:f,description:v,impacts:String(l.impacts||"").trim(),instruction:String(l.instruction||"").trim(),onset:l.onset||l.effective||null,expires:l.expires||null}]}function qs(i){if(!Array.isArray(i))return[];let e=[];for(let t of i)if(typeof t=="string"&&t.trim())e.push({entity:t.trim()});else if(t&&typeof t=="object"&&typeof t.entity=="string"&&t.entity.trim()){let n=[];if(typeof t.alert_entity=="string"&&t.alert_entity.trim()&&n.push(t.alert_entity.trim()),Array.isArray(t.alert_entities))for(let r of t.alert_entities)typeof r=="string"&&r.trim()&&n.push(r.trim());e.push({entity:t.entity.trim(),name:typeof t.name=="string"&&t.name.trim()?t.name.trim():null,person:typeof t.person=="string"&&t.person.trim()?t.person.trim():null,isHome:t.is_home===!0,includeOutdoorSensors:t.include_outdoor_sensors===void 0?null:!!t.include_outdoor_sensors,alertEntities:n})}return e}function oa(i,e){if(!e)return"";let t=[],n=e.trackedPersonId;if(n&&i?.states?.[n]){let a=String(i.states[n].state||"").trim();if(a&&!["not_home","unknown","unavailable"].includes(a.toLowerCase())){let o=a;a.toLowerCase()==="home"&&(o=i.states["zone.home"]?.attributes?.friendly_name||a),o&&o.toLowerCase()!==String(e.name||"").toLowerCase()&&t.push(o)}}let r=String(e.regionName||"").trim();return r&&!t.some(a=>a.toLowerCase()===r.toLowerCase())&&r.toLowerCase()!==String(e.name||"").toLowerCase()&&t.push(r),t.join(" \xB7 ")}function qt(i,e={}){if(!i?.states)return{locations:[],defaultLocation:null,userDynamicLocation:null,homeLocation:null,currentUserPersonId:null};let t=new Set(e?.excluded_entities||e?.exclusions?.entities||[]),n=new Set(e?.excluded_labels||e?.exclusions?.labels||[]),r=String(e?.vehicle_label||e?.vehicles?.label||"vehicle").toLowerCase(),a=e?.home_weather_entity||e?.home?.weather_entity||e?.entity||null,o=qs(e?.locations||e?.weather?.locations||[]),s=Bs(i),l=Object.keys(i.states).filter(y=>y.startsWith("weather.")&&Ai(i,y,t,n)).sort((y,k)=>{let T=i.states[y]?.attributes?.friendly_name||y,E=i.states[k]?.attributes?.friendly_name||k;return String(T).localeCompare(String(E))}),d=new Map(o.map(y=>[y.entity,y])),c=new Set(o.flatMap(y=>y.alertEntities||[])),u=[];if(o.length>0){for(let y of o)Ai(i,y.entity,t,n)&&(y.person&&s&&y.person!==s||y.person&&!s||u.push(y.entity));if(s)for(let y of l){if(u.includes(y))continue;(i.states[y]?.attributes||{}).tracked_entity===s&&u.unshift(y)}}else u=[...l];let h=[];for(let y of u){let k=i.states[y];if(!k)continue;let T=k.attributes||{},E=i.entities?.[y],A=d.get(y)||null,L=String(T.tracking_mode||"").toLowerCase(),M=typeof T.tracked_entity=="string"?T.tracked_entity:null,$=A?.person||(M&&M.startsWith("person.")?M:null),P=L==="dynamic"||!!$,B=!!(P&&s&&$===s);if(!!(P&&$&&$!==s)&&!A)continue;let X=String(T.friendly_name||y).trim(),j=String(T.region_code||"").trim(),J=String(T.region_name||"").trim(),re=T.latitude!=null&&!Number.isNaN(Number(T.latitude))?Number(T.latitude):null,U=T.longitude!=null&&!Number.isNaN(Number(T.longitude))?Number(T.longitude):null;h.push({entityId:y,deviceId:E?.device_id||null,configName:A?.name||null,name:A?.name||X,friendlyName:X,isDynamic:P,isCurrentUserDynamic:B,trackedEntity:M,trackedPersonId:$,isConfiguredHome:!!A?.isHome,includeOutdoorSensors:A?A.includeOutdoorSensors:null,explicitAlertEntities:(A?.alertEntities||[]).filter(Q=>Ai(i,Q,t,n)),regionCode:j,regionName:J,latitude:re,longitude:U,alertEntityIds:[],activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1})}let p=h.find(y=>y.isConfiguredHome)||h.find(y=>a&&y.entityId===a&&!y.isDynamic)||h.find(y=>y.trackedEntity==="zone.home")||h.find(y=>!y.isDynamic&&(y.entityId.toLowerCase().includes("home")||y.entityId.toLowerCase().includes("hjem")||y.name.toLowerCase()==="home"||y.name.toLowerCase()==="hjem"))||h.find(y=>!y.isDynamic)||h[0]||null;for(let y of h)if(y.isHome=!!(p&&y.entityId===p.entityId),y.includeOutdoorSensors===null){let k=y.isCurrentUserDynamic&&y.trackedPersonId&&String(i.states?.[y.trackedPersonId]?.state||"").toLowerCase()==="home";y.includeOutdoorSensors=y.isHome||!!k}o.length===0&&h.sort((y,k)=>{let T=y.isCurrentUserDynamic?0:y.isHome?1:2,E=k.isCurrentUserDynamic?0:k.isHome?1:2;return T!==E?T-E:y.name.localeCompare(k.name)});let g=new Set;for(let y of l){let k=i.entities?.[y]?.device_id;k&&g.add(k)}let m=[];for(let y of Object.keys(i.states))Ai(i,y,t,n)&&Fs(i,y,g,c,r)&&m.push({entityId:y,deviceId:i.entities?.[y]?.device_id||null,isBinary:y.startsWith("binary_sensor.")});let b=new Set;for(let y of h)for(let k of y.explicitAlertEntities)y.alertEntityIds.includes(k)||y.alertEntityIds.push(k),b.add(k);let f=new Map;for(let y of h)y.deviceId&&!f.has(y.deviceId)&&f.set(y.deviceId,y);let _=new Map;for(let y of m)y.deviceId&&(_.has(y.deviceId)||_.set(y.deviceId,[]),_.get(y.deviceId).push(y));for(let[y,k]of _.entries()){let T=f.get(y);if(!T){if(g.has(y))for(let L of k)b.add(L.entityId);continue}let E=k.filter(L=>L.isBinary),A=E.length>0?E:k;for(let L of A)T.alertEntityIds.includes(L.entityId)||T.alertEntityIds.push(L.entityId);for(let L of k)b.add(L.entityId)}let v=m.filter(y=>!b.has(y.entityId));for(let y of v){let k=i.states[y.entityId],T=[y.entityId,k?.attributes?.friendly_name||"",k?.attributes?.areaDesc||"",k?.attributes?.region_name||""].join(" ").toLowerCase(),E=h.filter(L=>[L.name,L.regionName].map($=>String($||"").trim().toLowerCase()).filter($=>$.length>=3).some($=>T.includes($))),A=E.length===1?E[0]:p||h[0];A&&!A.alertEntityIds.includes(y.entityId)&&A.alertEntityIds.push(y.entityId)}for(let y of h){let k=[],T=new Set;for(let E of y.alertEntityIds){let A=zs(i,E,y);for(let L of A)T.has(L.id)||(T.add(L.id),k.push(L))}k.sort((E,A)=>A.levelRank-E.levelRank),y.activeAlerts=k,k.length>0&&(y.highestAlertLevel=k[0].level,y.highestAlertRank=k[0].levelRank)}let x=h.find(y=>y.isCurrentUserDynamic)||null,w=x||p||h[0]||null;return{locations:h,defaultLocation:w,userDynamicLocation:x,homeLocation:p,currentUserPersonId:s}}function sa(i,e={}){let{defaultLocation:t}=qt(i,e);return t?.entityId||null}function la(i,e={}){let{homeLocation:t,defaultLocation:n}=qt(i,e);return t?.entityId||n?.entityId||null}function Ii(i,e={}){let t=Zt(e?.home_alert_min_level||e?.weather?.home_alert_min_level||"yellow"),n=Math.max(2,Ln(t)),{userDynamicLocation:r,homeLocation:a}=qt(i,e),o=[];r&&o.push(r),a&&(!r||a.entityId!==r.entityId)&&o.push(a);let s=[],l=new Set;for(let c of o)for(let u of c.activeAlerts||[]){if(u.levelRank<n)continue;let h=u.id||`${u.regionCode||u.regionName}:${u.event||u.headline}`;l.has(h)||(l.add(h),s.push({...u,isCurrentUserLocation:c.isCurrentUserDynamic,isHomeLocation:c.isHome}))}s.sort((c,u)=>u.levelRank!==c.levelRank?u.levelRank-c.levelRank:c.isCurrentUserLocation!==u.isCurrentUserLocation?c.isCurrentUserLocation?-1:1:String(c.onset||"").localeCompare(String(u.onset||"")));let d=s[0]||null;return{warnings:s,highestLevel:d?d.level:"none",highestRank:d?d.levelRank:1,targetLocationEntityId:d?d.locationEntityId:null,targetLocationName:d&&(d.regionName||d.locationName)||""}}var Nn={en:{"card.name":"MJ Navigation tile","card.description":"Native tile-style navigation and summary card with semantic icon badge and chevron.","editor.title":"Title","editor.subtitle":"Subtitle","editor.icon":"Icon","editor.color":"Accent color","editor.navigation_path":"Navigation path","editor.show_chevron":"Show navigation chevron","live.all_healthy":"All systems healthy","live.all_good":"All clear","live.low_battery_one":"1 low battery","live.low_battery_many":"{count} low batteries","live.low_short":"{count} low","live.updates_one":"1 update","live.updates_many":"{count} updates","live.updates_available":"{count} available","live.unavailable_count":"{count} unavailable","live.backup_ok":"Healthy","live.backup_attention":"Attention needed","weather.clear-night":"Clear night","weather.cloudy":"Cloudy","weather.exceptional":"Exceptional","weather.fog":"Fog","weather.hail":"Hail","weather.lightning":"Lightning","weather.lightning-rainy":"Thunderstorm","weather.partlycloudy":"Partly cloudy","weather.pouring":"Heavy rain","weather.rainy":"Rainy","weather.snowy":"Snowy","weather.snowy-rainy":"Sleet","weather.sunny":"Sunny","weather.windy":"Windy","weather.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Navigationsflise","card.description":"Navigations- og statuskort i native Tile-stil med semantisk ikon-badge og pil.","editor.title":"Titel","editor.subtitle":"Undertitel","editor.icon":"Ikon","editor.color":"Accentfarve","editor.navigation_path":"Navigationssti","editor.show_chevron":"Vis navigationspil","live.all_healthy":"Alt k\xF8rer normalt","live.all_good":"Alt i orden","live.low_battery_one":"1 lavt batteri","live.low_battery_many":"{count} lave batterier","live.low_short":"{count} lave","live.updates_one":"1 opdatering","live.updates_many":"{count} opdateringer","live.updates_available":"{count} tilg\xE6ngelige","live.unavailable_count":"{count} utilg\xE6ngelige","live.backup_ok":"Sund","live.backup_attention":"Kr\xE6ver opm\xE6rksomhed","weather.clear-night":"Klar nat","weather.cloudy":"Overskyet","weather.exceptional":"Us\xE6dvanligt","weather.fog":"T\xE5ge","weather.hail":"Hagl","weather.lightning":"Lyn","weather.lightning-rainy":"Tordenvejr","weather.partlycloudy":"Delvist skyet","weather.pouring":"Skybrud","weather.rainy":"Regn","weather.snowy":"Sne","weather.snowy-rainy":"Slud","weather.sunny":"Solskin","weather.windy":"Bl\xE6sende","weather.windy-variant":"Bl\xE6sende & skyet"}},di={neutral:{bg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09)",fg:"var(--secondary-text-color)"},primary:{bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",fg:"var(--primary-color, #03a9f4)"},green:{bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",fg:"var(--success-color, #4caf50)"},amber:{bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.2)",fg:"var(--state-light-active-color, #ffc107)"},orange:{bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",fg:"var(--warning-color, #ff9800)"},red:{bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",fg:"var(--error-color, #f44336)"},blue:{bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)",fg:"var(--info-color, #03a9f4)"},purple:{bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.18)",fg:"var(--purple-color, #ab47bc)"},teal:{bg:"rgba(38, 166, 154, 0.18)",fg:"#26a69a"}},Vs={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"};function Us(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function Xe(i,e="en",t={}){let r=(Nn[e]||Nn.en)[i]??Nn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Ws(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Gs(i,e){let t=Number(e?.low_battery_threshold??20),n=e?.show_updates!==!1,r=e?.show_unavailable!==!1,a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),l=new Set(e?.excluded_labels||[]),d=0,c=0,u=0,h=null,p=null;for(let[b,f]of Object.entries(i?.states||{})){if(a.has(b))continue;let _=i.entities?.[b];if(_&&(_.hidden===!0||_.hidden_by!=null||_.disabled_by!=null))continue;let v=Ws(i,_?.device_id);if(v.some(k=>k.disabled_by!=null||o.has(k.id)))continue;let x=_?.area_id||v.find(k=>k.area_id)?.area_id||null;if(x&&s.has(x)||l.size>0&&[...Array.isArray(_?.labels)?_.labels:[],...v.flatMap(T=>Array.isArray(T.labels)?T.labels:[])].some(T=>l.has(T)))continue;let w=f?.state,y=f?.attributes?.device_class;if(r&&w==="unavailable"&&(u+=1),n&&b.startsWith("update.")&&w==="on"&&(c+=1),b.startsWith("sensor.")&&y==="battery"){let k=Number(w);!Number.isNaN(k)&&k<=t&&(d+=1)}else b.startsWith("binary_sensor.")&&y==="battery"&&w==="on"&&(d+=1);b.startsWith("sensor.")&&b.includes("backup")&&(b.includes("last_successful")&&h===null?h=w:b.includes("manager_state")&&p===null&&(p=w))}let g=p==="error";return{lowBatteryCount:d,pendingUpdatesCount:c,unavailableCount:u,hasBackupError:g,isHealthyBackup:!!(h&&h!=="unknown"&&h!=="unavailable"&&!g),backupLastState:h}}function Ni(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ks(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function ca(i){if(!i)return;if(Ks("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){let t=i;window.location.hash!==t&&(window.location.hash=t),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var Rn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null}static getConfigForm(){return{schema:[{name:"title",required:!0,selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"icon",selector:{icon:{}}},{name:"color",selector:{select:{mode:"dropdown",options:["neutral","primary","green","amber","orange","red","blue","purple"]}}}]},{name:"navigation_path",selector:{text:{}}},{name:"show_chevron",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Xe(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"Devices",subtitle:"View all devices",icon:"mdi:devices",color:"primary",navigation_path:"system_devices",show_chevron:!0}}setConfig(e){this._config={title:"",subtitle:"",icon:"mdi:chevron-right",color:"neutral",navigation_path:"",show_chevron:!0,show_badge:!1,badge_color:"",badge_count:0,live_metric:"",low_battery_threshold:20,show_updates:!0,show_unavailable:!0,excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._render(!0)}connectedCallback(){this._config?.live_metric&&this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null)}set hass(e){if(this._hass=e,!(!this._config?.live_metric||!this.isConnected)){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}_resolvePresentation(){let e=this._config.subtitle||"",t=this._config.icon||"mdi:chevron-right",n=this._config.color||"neutral",r=!!this._config.show_badge,a=this._config.badge_color||"",o=Math.max(0,Number(this._config.badge_count||0)),s=this._config.live_metric;if(s&&this._hass){let l=Us(this._hass),d=Gs(this._hass,this._config);if(s==="system_summary"){let c=[];d.lowBatteryCount>0&&c.push(d.lowBatteryCount===1?Xe("live.low_battery_one",l):Xe("live.low_battery_many",l,{count:d.lowBatteryCount})),d.pendingUpdatesCount>0&&c.push(d.pendingUpdatesCount===1?Xe("live.updates_one",l):Xe("live.updates_many",l,{count:d.pendingUpdatesCount})),d.unavailableCount>0&&c.push(Xe("live.unavailable_count",l,{count:d.unavailableCount}));let u=d.lowBatteryCount+d.pendingUpdatesCount+d.unavailableCount+(d.hasBackupError?1:0);u>0?(e=c.length>0?c.slice(0,2).join(" \xB7 "):Xe("live.backup_attention",l),n=d.lowBatteryCount>0||d.hasBackupError?"red":"orange",r=!0,a=n,o=u):(e=Xe("live.all_healthy",l),n="green",r=!1,a="",o=0)}else if(s==="low_batteries")d.lowBatteryCount>0?(e=Xe("live.low_short",l,{count:d.lowBatteryCount}),t="mdi:battery-alert",n="red",r=!0,a="red",o=d.lowBatteryCount):(e=Xe("live.all_good",l),t="mdi:battery-check-outline",n="green",r=!1,a="",o=0);else if(s==="pending_updates")d.pendingUpdatesCount>0?(e=Xe("live.updates_available",l,{count:d.pendingUpdatesCount}),t="mdi:update",n="blue",r=!0,a="blue",o=d.pendingUpdatesCount):(e=Xe("live.all_good",l),t="mdi:update",n="green",r=!1,a="",o=0);else if(s==="unavailable")d.unavailableCount>0?(e=Xe("live.unavailable_count",l,{count:d.unavailableCount}),t="mdi:cloud-off-outline",n="orange",r=!0,a="orange",o=d.unavailableCount):(e=Xe("live.all_good",l),t="mdi:check-circle-outline",n="green",r=!1,a="",o=0);else if(s==="weather"){let u=qt(this._hass,{home_weather_entity:this._config.home_weather_entity||null,locations:this._config.locations||[],excluded_entities:this._config.excluded_entities||[],excluded_labels:this._config.excluded_labels||[],vehicle_label:this._config.vehicle_label||"vehicle"}).defaultLocation?.entityId||(this._config.weather_entity&&this._hass.states?.[this._config.weather_entity]?this._config.weather_entity:Object.keys(this._hass.states||{}).find(p=>p.startsWith("weather.")))||null,h=u?this._hass.states[u]:null;if(h){let p=String(h.state||""),g=Xe(`weather.${p}`,l),m=h.attributes?.temperature,b=h.attributes?.temperature_unit||"\xB0C",f=m!=null&&!Number.isNaN(Number(m))?`${Number(m).toFixed(1)} ${b}`:"";e=[g,f].filter(Boolean).join(" \xB7 "),t=Vs[p]||"mdi:weather-partly-cloudy",n=p==="sunny"?"amber":p==="clear-night"?"purple":"blue";let _=Ii(this._hass,{home_weather_entity:this._config.home_weather_entity||null,locations:this._config.locations||[],home_alert_min_level:this._config.home_alert_min_level||"yellow",excluded_entities:this._config.excluded_entities||[],excluded_labels:this._config.excluded_labels||[],vehicle_label:this._config.vehicle_label||"vehicle"});if(_.warnings.length>0){let v=zt(_.highestLevel);r=!0,a=v.launcherColor==="amber"?"orange":v.launcherColor,o=_.warnings.length}else r=!1,a="",o=0}}else if(s==="backup")if(d.isHealthyBackup){if(e=Xe("live.backup_ok",l),d.backupLastState){let c=new Date(d.backupLastState);if(!Number.isNaN(c.getTime())){let u=String(c.getHours()).padStart(2,"0"),h=String(c.getMinutes()).padStart(2,"0");e=`${e} \xB7 ${u}:${h}`}}t="mdi:cloud-check-outline",n="green",r=!1,a="",o=0}else e=Xe("live.backup_attention",l),t="mdi:cloud-alert-outline",n="orange",r=!0,a="red",o=0}return{subtitle:e,icon:t,color:n,showBadge:r,badgeColor:a,badgeCount:o}}getCardSize(){return 1}getGridOptions(){return{columns:6,rows:1,min_columns:6,min_rows:1}}_render(e=!1){if(!this.shadowRoot)return;let{subtitle:t,icon:n,color:r,showBadge:a,badgeColor:o,badgeCount:s}=this._resolvePresentation(),l=[this._config.title,t,n,r,a?1:0,o,s,this._config.navigation_path,this._config.show_chevron!==!1?1:0].join("|");if(!e&&l===this._lastSignature)return;this._lastSignature=l;let d=di[r]||di.neutral,c=!!this._config.navigation_path,u=a||s>0,h=di[o]||di[r]||di.orange,p=u?s>0?`<span class="icon-badge count" style="background: ${h.fg};">${s>99?"99+":s}</span>`:`<span class="icon-badge dot" style="background: ${h.fg};"></span>`:"",g=t?`<div class="tile-subtitle">${Ni(t)}</div>`:"",m=c&&this._config.show_chevron!==!1?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"";if(this.shadowRoot.innerHTML=`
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
        aria-label="${Ni(this._config.title)}"
      >
        <div class="icon-circle">
          <ha-icon icon="${Ni(n)}"></ha-icon>
          ${p}
        </div>
        <div class="tile-body">
          <div class="tile-title">${Ni(this._config.title)}</div>
          ${g}
        </div>
        ${m}
      </ha-card>
    `,c){let b=this.shadowRoot.querySelector("ha-card");b?.addEventListener("click",()=>{ca(this._config.navigation_path)}),b?.addEventListener("keydown",f=>{(f.key==="Enter"||f.key===" ")&&(f.preventDefault(),ca(this._config.navigation_path))})}}};customElements.get("mj-nav-tile-card")||customElements.define("mj-nav-tile-card",Rn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-nav-tile-card")||window.customCards.push({type:"mj-nav-tile-card",name:"MJ Navigation tile",description:"Native tile-style navigation and summary card with semantic icon badge and chevron.",preview:!0});var Pn={en:{"card.name":"MJ Navbar card","card.description":"Responsive docked bottom bar and desktop side rail with live attention badges.","editor.base_path":"Dashboard base path","editor.desktop_position":"Desktop position","editor.desktop_min_width":"Desktop breakpoint (px)","editor.mobile_mode":"Mobile style","editor.mobile_show_labels":"Show labels on mobile","editor.show_media_player":"Show floating Now Playing bar","media.pause":"Pause","media.play":"Play","media.turn_off":"Turn off","media.paused_state":"Paused","media.buffering_state":"Loading...","media.next":"Next track","media.volume":"Volume","media.mute":"Toggle mute","media.switch_player":"Switch active player","media.close_volume":"Close volume controls","media.minimize":"Minimize player","media.expand":"Show Now Playing bar","media.group":"Speaker group","media.group_close":"Close speaker group","media.group_leader":"Main","media.group_error":"Could not update speaker group for {name}.","editor.position_left":"Left rail","editor.position_right":"Right rail","editor.position_bottom":"Bottom bar","editor.mode_docked":"Docked full-width","editor.mode_floating":"Floating pill"},da:{"card.name":"MJ Navigationsbar","card.description":"Responsiv bundbar p\xE5 mobil og sidebj\xE6lke p\xE5 desktop med live statusprik.","editor.base_path":"Dashboard basissti","editor.desktop_position":"Desktop-placering","editor.desktop_min_width":"Desktop-skillepunkt (px)","editor.mobile_mode":"Mobil-stil","editor.mobile_show_labels":"Vis tekst p\xE5 mobil","editor.show_media_player":"Vis sv\xE6vende Afspiller nu-bar","media.pause":"Pause","media.play":"Afspil","media.turn_off":"Sluk","media.paused_state":"Sat p\xE5 pause","media.buffering_state":"Indl\xE6ser...","media.next":"N\xE6ste nummer","media.volume":"Lydstyrke","media.mute":"Sl\xE5 lyd til eller fra","media.switch_player":"Skift aktiv afspiller","media.close_volume":"Luk lydstyrkekontrol","media.minimize":"Minim\xE9r afspiller","media.expand":"Vis Afspiller nu-bar","media.group":"H\xF8jttalergruppe","media.group_close":"Luk h\xF8jttalergruppe","media.group_leader":"Hoved","media.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","editor.position_left":"Venstre sidebj\xE6lke","editor.position_right":"H\xF8jre sidebj\xE6lke","editor.position_bottom":"Bundbar","editor.mode_docked":"Fuld bredde i bund","editor.mode_floating":"Sv\xE6vende pille"}},Ys=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--mdc-theme-surface","--rgb-card-background-color","--primary-color","--rgb-primary-color","--primary-text-color","--secondary-text-color","--divider-color","--ha-card-border-color","--warning-color","--error-color","--app-header-background-color"];function Xs(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ke(i,e="en",t={}){let r=(Pn[e]||Pn.en)[i]??Pn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function ge(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ge(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function jn(){try{return document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")||null}catch{return null}}function Qs(i){try{let e=i?.getRootNode?.(),t=0;for(;e&&t<12;){let n=e.host;if(!n)break;if(n.tagName==="HUI-SECTIONS-VIEW")return n.shadowRoot?.querySelector(".wrapper, .container")||n;e=n.getRootNode?.(),t+=1}}catch{}return null}function Js(){try{window.scrollTo({top:0,behavior:"smooth"});let t=jn()?.shadowRoot?.querySelector("hui-root")?.shadowRoot?.querySelector("#view");t&&typeof t.scrollTo=="function"&&t.scrollTo({top:0,behavior:"smooth"})}catch{}}function Bn(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function Zs(i,e){if(!i?.states)return!1;let t=Number(e.low_battery_threshold??20),n=e.show_updates!==!1,r=e.show_unavailable!==!1,a=new Set(e.excluded_entities||[]),o=new Set(e.excluded_labels||[]),s=i.entities||{},l=i.devices||{};for(let[d,c]of Object.entries(i.states)){if(a.has(d))continue;let u=s[d];if(u&&(u.hidden===!0||u.hidden_by!=null||u.disabled_by!=null))continue;let h=Bn(l,u?.device_id);if(h.some(m=>m.disabled_by!=null)||o.size>0&&[...Array.isArray(u?.labels)?u.labels:[],...h.flatMap(b=>Array.isArray(b.labels)?b.labels:[])].some(b=>o.has(b)))continue;let p=c?.state,g=c?.attributes?.device_class;if(n&&d.startsWith("update.")&&p==="on")return!0;if(d.startsWith("sensor.")&&g==="battery"){let m=Number(p);if(!Number.isNaN(m)&&m<=t)return!0}if(d.startsWith("binary_sensor.")&&g==="battery"&&p==="on"||r&&p==="unavailable"||d.startsWith("sensor.")&&d.includes("backup")&&d.includes("manager_state")&&p==="error")return!0}return!1}var el=1,ua=4,ha=8,tl=32,il=256,nl=4096,rl=16384,pa=524288,Dn=3*60*1e3,Pi=new Set,$t=new Map,ui=new Map,On=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,al=/\b(tv|e?arc|optical|hdmi|line[- ]?in)\b/i;function ol(i){if(!i||i.isTv)return!1;let e=String(i.source||"").trim(),t=String(i.mediaTitle||"").trim(),n=String(i.appName||"").trim();return!!(e&&On.test(e)||t&&On.test(t)||n&&On.test(n)||!i.mediaArtist&&!(i.mediaDuration>0)&&(!t||al.test(`${e} ${t}`)))}function sl(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,d=h=>{let p=i.getBoundingClientRect(),g=p.width>0?Math.max(0,Math.min(1,(h-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+g*(n-t))},c=h=>{let p=Math.max(t,Math.min(n,Number(h))),g=n>t?(p-t)/(n-t):0,m=g*100;return i.style.setProperty("--slider-pct",`${m.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",h=>{if(!(r||h.button>0))if(h.stopPropagation(),o=h.pointerId,s=h.clientX,l=h.clientY,h.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let p=c(d(h.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==o||a==="idle"||a==="cancelled")return;let p=h.clientX-s,g=h.clientY-l;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){h.stopPropagation();let m=c(d(h.clientX));e.onInput?.(m)}});let u=(h,p)=>{if(h.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!p){let m=c(d(h.clientX));e.onCommit?.(m)}e.onDragEnd?.()}else if(g==="pending"&&!p){let m=c(d(h.clientX));e.onInput?.(m),e.onCommit?.(m)}};i.addEventListener("pointerup",h=>u(h,!1)),i.addEventListener("pointercancel",h=>u(h,!0)),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(r)return;let p=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let m=c(p+g);e.onInput?.(m),e.onCommit?.(m)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let m=c(p-g);e.onInput?.(m),e.onCommit?.(m)}})}function ll(i,e){if(e)try{(i?.isConnected?i:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}catch{}}function ma(i,e){let t=i?.entities||{},n=i?.devices||{},r=i?.states||{},a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),l=new Set(e?.excluded_labels||[]),d=String(e?.vehicle_label||"vehicle").trim().toLowerCase(),c=new Set(e?.vehicle_device_ids||[]),u=new Set((e?.vehicle_device_names||[]).map(g=>String(g).trim().toLowerCase()).filter(Boolean)),h=e?.media_require_area===!0,p=new Set;for(let[g,m]of Object.entries(r)){if(!g.startsWith("device_tracker."))continue;let b=m?.attributes||{};if(!(b.source_type==="gps"||typeof b.latitude=="number"&&typeof b.longitude=="number"))continue;let _=t[g]?.device_id;_&&p.add(_)}return{entities:t,devices:n,excludedEntities:a,excludedDevices:o,excludedAreas:s,excludedLabels:l,vehicleLabel:d,vehicleDeviceIds:c,vehicleDeviceNames:u,gpsDeviceIds:p,requireArea:h}}function ga(i,e){let{entities:t,devices:n,excludedEntities:r,excludedDevices:a,excludedAreas:o,excludedLabels:s,vehicleLabel:l,vehicleDeviceIds:d,vehicleDeviceNames:c,gpsDeviceIds:u,requireArea:h}=e;if(r.has(i))return!0;let p=t[i];if(p&&(p.hidden===!0||p.hidden_by!=null||p.disabled_by!=null))return!0;let g=p?.device_id||"",m=Bn(n,g);if(m.some(v=>v.disabled_by!=null)||g&&(a.has(g)||d.has(g)||m.some(v=>a.has(v.id)||d.has(v.id)))||m.length>0&&c.size>0&&m.some(x=>{let w=String(x.name||"").trim().toLowerCase(),y=String(x.name_by_user||"").trim().toLowerCase();return w&&c.has(w)||y&&c.has(y)}))return!0;let b=m.find(v=>v.area_id)?.area_id||"",f=p?.area_id||b;if(f&&o.has(f)||h&&!f||g&&(u.has(g)||m.some(v=>u.has(v.id)))&&!f)return!0;let _=[...Array.isArray(p?.labels)?p.labels:[],...m.flatMap(v=>Array.isArray(v.labels)?v.labels:[])];for(let v of _){if(s.has(v))return!0;let x=String(v||"").trim().toLowerCase();if(l&&(x===l||x.includes("vehicle")))return!0}return!1}function cl(i,e,t){if(!i?.states||!t)return[];let n=ma(i,e),r=n.entities,a=[];for(let[o,s]of Object.entries(i.states)){if(!o.startsWith("media_player.")||s?.state==="unavailable"||ga(o,n)||r[o]?.platform!==t)continue;let d=s.attributes||{},c=Number(d.supported_features||0);if(!(c&pa))continue;let u=typeof d.volume_level=="number"?d.volume_level:null;a.push({entityId:o,friendlyName:d.friendly_name||o,supportsVolume:(c&ua)!==0,supportsMute:(c&ha)!==0,volumePercent:u!==null?Math.round(Math.max(0,Math.min(1,u))*100):50,isMuted:d.is_volume_muted===!0,state:s.state})}return a.sort((o,s)=>o.friendlyName.localeCompare(s.friendlyName))}function da(i){if(!i||!(i.mediaDuration>0))return null;let e=i.isPlaying!==!1&&i.mediaPositionUpdatedAt?Math.max(0,(Date.now()-i.mediaPositionUpdatedAt)/1e3):0,t=Math.min(i.mediaDuration,Math.max(0,i.mediaPosition+e));return Math.max(0,Math.min(100,t/i.mediaDuration*100))}function dl(i,e){if(!i?.states||e.show_media_player===!1)return[];let t=ma(i,e),n=t.entities,r=t.devices,a=[],o=new Map,s=Date.now();for(let[m,b]of Object.entries(i.states)){if(!m.startsWith("media_player.")||ga(m,t))continue;let f=b?.attributes||{},_=n[m],v=Bn(r,_?.device_id),x=_?.area_id||v.find(Te=>Te.area_id)?.area_id||"",w=b?.state;f.device_class==="tv"&&x&&(o.has(x)||o.set(x,[]),o.get(x).push(String(w||"")));let y=f.device_class==="tv",k=w==="playing",T=w==="buffering",E=w==="paused",A=w==="idle",L=y&&w==="on";if(!k&&!T&&!E&&!A&&!L){ui.delete(m),(w==="off"||w==="standby")&&$t.delete(m);continue}let M=ui.get(m)||null,$=f.media_title||f.app_name||y&&f.source||""||((E||A)&&M?M.mediaTitle:""),P=y?Ft(i,m,$):null,B=P?.name||$,Y=E,X=0;if(E||A){if(A&&!M&&!$t.has(m)||!B&&!M)continue;let Te=b.last_changed?Date.parse(b.last_changed):0,ot=Number.isFinite(Te)&&Te>0?Te:0,Ae=$t.get(m)||0;if(!Ae){if(M)Ae=ot>=M.lastActiveAt-1e4?Math.min(s,ot):s;else{let $e=Number(f.media_duration||0),Be=Number(f.media_position||0),xe=f.media_position_updated_at?Date.parse(f.media_position_updated_at):0;if($e>0&&Number.isFinite(xe)&&xe>0){let dt=xe+Math.max(0,$e-Math.max(0,Be))*1e3+3e4;if(s-dt>Dn){$t.set(m,dt),ui.delete(m);continue}}Ae=ot>0?Math.min(s,ot):0}Ae>0&&$t.set(m,Ae)}if(!Ae||s-Ae>Dn){ui.delete(m),Ae>0&&$t.set(m,Ae);continue}Y=!0,X=Ae+Dn}else(k||T||L)&&$t.delete(m);let j=_?.platform||"",J=f.friendly_name||m,re=f.app_name||"",U=f.media_artist||f.media_series_title||(Y&&M?M.mediaArtist:""),Q=f.entity_picture_local||f.entity_picture||y&&P?.pictureUrl||""||(Y&&M?M.pictureUrl:""),me=String(Q||"").trim(),z=me&&me.toLowerCase()!=="none"&&!Pi.has(me)?me:"";(k||T)&&ui.set(m,{mediaTitle:B,mediaArtist:U,pictureUrl:z,source:f.source||"",lastActiveAt:s});let C=y&&(/\bhdmi\b/i.test(String(B))||/\bhdmi\b/i.test(String(f.source||""))),W=Number(f.supported_features||0),ie=Number(f.media_duration||0),pe=Number(f.media_position||0),H=f.media_position_updated_at?Date.parse(f.media_position_updated_at):0,N=typeof f.volume_level=="number"?f.volume_level:null,ae=N!==null?Math.round(Math.max(0,Math.min(1,N))*100):50,be=f.is_volume_muted===!0,he=(W&el)!==0,ne=(W&rl)!==0,fe=(W&nl)!==0,D=(W&il)!==0,I=(W&pa)!==0,G=Array.isArray(f.group_members)?f.group_members.filter(Te=>typeof Te=="string"):[],se=L&&D,K=se?"turn_off":he?"media_pause":fe?"media_stop":"media_play_pause",te=ne?"media_play":"media_play_pause",Z=se?"mdi:power":!he&&fe?"mdi:stop":"mdi:pause",we=(k?6:T?5:L?2:0)+(y?0:4)+(U?3:0)+(ie>0?2:0)+(z?2:0)+(B&&!C?2:0)-(C?3:0);a.push({entityId:m,areaId:x,platform:j,isTv:y,isTvOn:L,usePowerPrimary:se,appName:re,playerState:w,isPlaying:k,isPaused:Y,pausedExpiresAt:X,isBuffering:T,friendlyName:J,mediaTitle:B,mediaArtist:U,source:f.source||"",pictureUrl:z,icon:f.icon||P?.icon||(y?"mdi:television-play":"mdi:music-note"),supportsNext:!L&&!C&&(W&tl)!==0,supportsVolume:(W&ua)!==0,supportsMute:(W&ha)!==0,supportsGrouping:I,groupMembers:G,volumePercent:ae,isMuted:be,pauseService:K,playService:te,pauseIcon:Z,mediaDuration:Number.isFinite(ie)&&ie>0?ie:0,mediaPosition:Number.isFinite(pe)&&pe>=0?pe:0,mediaPositionUpdatedAt:Number.isFinite(H)?H:0,score:we})}let l=new Map(a.map(m=>[m.entityId,m])),d=new Set;for(let m of a)if(m.groupMembers.length>1){let b=m.groupMembers[0];if(b&&l.has(b))for(let f of m.groupMembers)f!==b&&d.add(f)}let c=new Map;for(let m of a)m.isTv&&m.areaId&&!d.has(m.entityId)&&(c.has(m.areaId)||c.set(m.areaId,m));let u=new Set(["on","playing","paused","buffering"]),h=new Map;for(let m of a){if(d.has(m.entityId)||m.isTv||!m.areaId||!ol(m))continue;let b=c.get(m.areaId);if(b){d.add(m.entityId),h.has(b.entityId)||h.set(b.entityId,m);continue}let f=o.get(m.areaId);Array.isArray(f)&&f.length>0&&!f.some(_=>u.has(_))&&d.add(m.entityId)}let p=new Map,g=[];for(let m of a){if(d.has(m.entityId))continue;let b=h.get(m.entityId)||null,f=!m.supportsGrouping&&b?.supportsGrouping?b:m,_=b?.supportsVolume?b:m,v=f.groupMembers||[],x=Math.max(1,v.length),w=x>1?`${m.friendlyName} +${x-1}`:m.friendlyName,y=[];f.supportsGrouping&&f.platform&&(p.has(f.platform)||p.set(f.platform,cl(i,e,f.platform)),y=p.get(f.platform)||[]),g.push({...m,volumeEntityId:_.entityId,supportsVolume:_.supportsVolume,supportsMute:_.supportsMute,volumePercent:_.volumePercent,isMuted:_.isMuted,supportsGrouping:f.supportsGrouping,groupMembers:v,title:m.mediaTitle||w,subtitle:m.mediaTitle?[m.mediaArtist,w].filter(Boolean).join(" \xB7 "):m.source||(x>1?w:""),groupedMembersCount:x,groupLeaderId:v.length>0?v[0]:f.entityId,groupPeers:y,canGroup:f.supportsGrouping&&y.length>1})}return g.sort((m,b)=>b.score-m.score||m.friendlyName.localeCompare(b.friendlyName))}function ul(i,e,t){let n=String(e||"").replace(/\/+$/,"")||"/",r=String(i.url||"").replace(/\/+$/,"");if(r&&n===r||i.match_root&&t&&n===t.replace(/\/+$/,""))return!0;if(Array.isArray(i.match_prefixes)){for(let a of i.match_prefixes)if(a&&n.includes(a))return!0}return!1}var Ri={portalEl:null,shadowRoot:null,activeHosts:new Set,currentHost:null,resizeObserver:null,themeMutationObserver:null,colorSchemeMediaQuery:null,observedPanel:null,listenersInstalled:!1,lastRenderSignature:"",lastThemeKey:"",panelRect:{left:0,width:window.innerWidth},selectedMediaEntityId:null,mediaMinimized:!1,volumeOpen:!1,groupOpen:!1,isDraggingVolume:!1,isSwipingMedia:!1,pendingDeferredRender:!1,activeSwipeCleanup:null,pendingGroupPeers:new Map,lastSwipeDirection:null,lastMediaTransition:null,hadActiveMedia:!1,wasOnMediaRoute:!1,wasMediaPillVisible:!1,wasGroupDrawerOpen:!1,swipeAnimTimer:null,exitAnimTimer:null,drawerExitTimer:null,pausedExpiryTimer:null,pausedExpiryTargetAt:0,unmountHideTimer:null,volumeAutoCloseTimer:null,volumeCommitTimer:null,mediaHoldTimer:null,progressInterval:null,activeProgressMeta:null,clearMediaTimers(){if(this.swipeAnimTimer!==null&&(window.clearTimeout(this.swipeAnimTimer),this.swipeAnimTimer=null),this.exitAnimTimer!==null&&(window.clearTimeout(this.exitAnimTimer),this.exitAnimTimer=null),this.drawerExitTimer!==null&&(window.clearTimeout(this.drawerExitTimer),this.drawerExitTimer=null),this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0,this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),typeof this.activeSwipeCleanup=="function"){let i=this.activeSwipeCleanup;this.activeSwipeCleanup=null,i()}this.isSwipingMedia=!1,this.pendingDeferredRender=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null),this.activeProgressMeta=null},scheduleVolumeAutoClose(){this.volumeAutoCloseTimer!==null&&window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=window.setTimeout(()=>{this.volumeAutoCloseTimer=null,this.volumeOpen&&!this.isDraggingVolume&&(this.volumeOpen=!1,this.render(!0))},6e3)},syncPausedExpiryTimer(i){let e=0;if(Array.isArray(i))for(let n of i)n.isPaused&&n.pausedExpiresAt>0&&(e===0||n.pausedExpiresAt<e)&&(e=n.pausedExpiresAt);if(e===0){this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0;return}if(this.pausedExpiryTimer!==null&&this.pausedExpiryTargetAt===e)return;this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this.pausedExpiryTimer=window.setTimeout(()=>{this.pausedExpiryTimer=null,this.pausedExpiryTargetAt=0,this.render(!0)},t)},syncProgressTicker(i){if(i&&i.isPlaying&&i.mediaDuration>0&&!this.volumeOpen&&!this.mediaMinimized){this.activeProgressMeta={mediaDuration:i.mediaDuration,mediaPosition:i.mediaPosition,mediaPositionUpdatedAt:i.mediaPositionUpdatedAt},this.progressInterval===null&&(this.progressInterval=window.setInterval(()=>{if(!this.activeProgressMeta||!this.shadowRoot)return;let e=this.shadowRoot.getElementById("media-progress-fill");if(!e)return;let t=da(this.activeProgressMeta);t!==null&&(e.style.width=`${t.toFixed(1)}%`)},2e3));return}this.activeProgressMeta=null,this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null)},dismissGroupDrawerInPlace(){if(!this.groupOpen)return;this.groupOpen=!1,this.wasGroupDrawerOpen=!1;let i=this.shadowRoot?.getElementById("media-group-drawer");i&&(i.removeAttribute("id"),i.classList.remove("drawer-pop-in"),i.classList.add("drawer-pop-out"),this.drawerExitTimer!==null&&window.clearTimeout(this.drawerExitTimer),this.drawerExitTimer=window.setTimeout(()=>{this.drawerExitTimer=null,i.remove()},195));let e=this.shadowRoot?.getElementById("media-group-btn");e&&!e.querySelector(".btn-mini-badge")&&e.classList.remove("media-btn-active"),this.lastRenderSignature=""},ensurePortal(){if(this.portalEl||(this.portalEl=document.createElement("div"),this.portalEl.id="mj-navbar-portal",this.portalEl.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:5;",this.shadowRoot=this.portalEl.attachShadow({mode:"open"}),document.body.appendChild(this.portalEl)),!this.listenersInstalled){this.listenersInstalled=!0;let i=()=>{this.measurePanelBounds(),this.render(!0)},e=()=>{window.requestAnimationFrame(()=>{this.lastThemeKey="",this.currentHost&&(this.syncThemeVars(this.currentHost),this.render(!0))})},t=a=>{a.key==="Escape"&&(this.groupOpen?(this.groupOpen=!1,this.render(!0)):this.volumeOpen&&(this.volumeOpen=!1,this.isDraggingVolume=!1,this.render(!0)))},n=a=>{if(!this.groupOpen||this.isDraggingVolume)return;let o=typeof a.composedPath=="function"?a.composedPath():[],s=this.shadowRoot?.getElementById("media-group-drawer"),l=this.shadowRoot?.getElementById("media-pill");s&&o.includes(s)||l&&o.includes(l)||this.dismissGroupDrawerInPlace()},r=()=>{!document.hidden&&this.currentHost&&this.render(!0)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("resize",i),window.addEventListener("keydown",t),window.addEventListener("focus",r),document.addEventListener("visibilitychange",r),window.addEventListener("pointerdown",n,{capture:!0,passive:!0}),typeof window.matchMedia=="function"&&(this.colorSchemeMediaQuery=window.matchMedia("(prefers-color-scheme: dark)"),this.colorSchemeMediaQuery?.addEventListener?.("change",e)),typeof MutationObserver=="function"&&document.documentElement&&(this.themeMutationObserver=new MutationObserver(e),this.themeMutationObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]}))}this.observePanel()},observePanel(){let i=jn();i&&i!==this.observedPanel&&(this.resizeObserver&&this.resizeObserver.disconnect(),this.observedPanel=i,typeof ResizeObserver=="function"&&(this.resizeObserver=new ResizeObserver(()=>{this.measurePanelBounds(),this.render(!0)}),this.resizeObserver.observe(i))),this.measurePanelBounds()},measurePanelBounds(){let i=jn();if(i){let e=i.getBoundingClientRect();if(e.width>0){this.panelRect={left:Math.max(0,Math.round(e.left)),width:Math.round(e.width)};return}}this.panelRect={left:0,width:window.innerWidth}},registerHost(i){this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),this.activeHosts.add(i),this.currentHost=i,this.ensurePortal(),this.syncThemeVars(i),this.render(!0)},unregisterHost(i){if(this.activeHosts.delete(i),this.currentHost===i){let e=Array.from(this.activeHosts);this.currentHost=e[e.length-1]||null}this.activeHosts.size===0&&this.portalEl?(this.unmountHideTimer!==null&&window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=window.setTimeout(()=>{this.unmountHideTimer=null,this.activeHosts.size===0&&this.portalEl&&(this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.isDraggingVolume=!1,this.hadActiveMedia=!1,this.wasOnMediaRoute=!1,this.wasMediaPillVisible=!1,this.wasGroupDrawerOpen=!1,this.clearMediaTimers())},140)):this.render(!0)},syncThemeVars(i){if(this.portalEl)try{let e=i?window.getComputedStyle(i):null,t=document.querySelector("home-assistant"),n=t?window.getComputedStyle(t):null,r=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let a of Ys){let o=e?.getPropertyValue(a)?.trim()||n?.getPropertyValue(a)?.trim()||r?.getPropertyValue(a)?.trim()||"";o?this.portalEl.style.setProperty(a,o):this.portalEl.style.removeProperty(a)}}catch{}},render(i=!1){if(!this.portalEl||!this.shadowRoot||!this.currentHost)return;if((this.isDraggingVolume||this.isSwipingMedia)&&!i){this.pendingDeferredRender=!0;return}if(i&&typeof this.activeSwipeCleanup=="function"){let H=this.activeSwipeCleanup;this.activeSwipeCleanup=null,H(),this.isSwipingMedia=!1}this.pendingDeferredRender=!1;let e=this.currentHost,t=e._config||{},n=e._hass||null,r=Array.isArray(t.routes)?t.routes:[],a=String(t.base_path||"").replace(/\/+$/,""),o=window.location.pathname||"/";if(!(!a||o===a||o.startsWith(`${a}/`))||r.length===0){this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.clearMediaTimers();return}this.portalEl.style.display="block";let l=Number(t.desktop_min_width??1024),d=window.innerWidth>=l,c=t.desktop_position||"left",u=t.mobile_mode||"docked",h=d?t.desktop_show_labels!==!1:t.mobile_show_labels!==!1,p=Xs(t,n),g=!!window.matchMedia?.("(prefers-color-scheme: dark)")?.matches,m=`${n?.themes?.theme||""}|${n?.themes?.darkMode?1:0}|${g?1:0}`;m!==this.lastThemeKey&&(this.lastThemeKey=m,this.syncThemeVars(e));let b=r.map((H,N)=>{let ae=ul(H,o,a),be=H.badge_kind==="system_attention"?Zs(n,H):!!H.badge_show;return{index:N,url:H.url||"",label:H.label||"",icon:ae&&H.icon_selected?H.icon_selected:H.icon||"mdi:circle",selected:ae,hasBadge:be,badgeColor:H.badge_color||"var(--warning-color, #ff9800)"}}),f=o.replace(/\/+$/,"").endsWith("/media"),_=dl(n,t),v=_.length>0,x=f?[]:_,w=0;if(this.selectedMediaEntityId&&x.length>0){let H=x.findIndex(N=>N.entityId===this.selectedMediaEntityId);H>=0?w=H:this.selectedMediaEntityId=null}let y=x[w]||null;if(!y)this.volumeOpen=!1,this.groupOpen=!1,this.mediaMinimized=!1,this.pendingGroupPeers.clear();else if(y.supportsVolume||(this.volumeOpen=!1),y.canGroup||(this.groupOpen=!1),this.pendingGroupPeers.size>0){let H=Date.now(),N=new Set(y.groupMembers.length>0?y.groupMembers:[y.groupLeaderId||y.entityId]);for(let[ae,be]of Array.from(this.pendingGroupPeers.entries()))(N.has(ae)===be.targetInGroup||H-be.startedAt>8e3)&&this.pendingGroupPeers.delete(ae)}let k=y?da(y):null,T=k!==null?Math.round(k):-1,E=this.groupOpen&&y?.groupPeers?y.groupPeers.map(H=>`${H.entityId}:${H.volumePercent}:${H.isMuted?1:0}`).join(","):"",A=Array.from(this.pendingGroupPeers.keys()).sort().join(","),L=y?[y.entityId,y.playerState,y.title,y.subtitle,y.pictureUrl,y.volumePercent,y.isMuted?1:0,y.supportsNext?1:0,y.supportsVolume?1:0,y.canGroup?1:0,y.groupMembers.join(","),w,x.length,this.mediaMinimized?1:0,this.volumeOpen?1:0,this.groupOpen?1:0,E,A,T].join("|"):"",M=[p,m,o,d?"D":"M",c,u,h?1:0,this.panelRect.left,this.panelRect.width,L,b.map(H=>`${H.url}:${H.selected?1:0}:${H.hasBadge?1:0}:${H.label}`).join("|")].join("#");if(!i&&M===this.lastRenderSignature){this.hadActiveMedia=v,this.wasOnMediaRoute=f,this.syncPausedExpiryTimer(_),this.syncProgressTicker(y);return}this.lastRenderSignature=M;let $=!!y&&!this.mediaMinimized;for(let H of this.activeHosts)H._applyLayoutClearance(d,c,u,$);let P=d?c==="bottom"?"desktop-bottom":c==="right"?"desktop-rail rail-right":"desktop-rail rail-left":u==="floating"?"mobile-floating":"mobile-docked",B="";d&&c==="left"?B=`left: ${this.panelRect.left+12}px;`:d&&c==="right"?B="right: 12px;":d&&c==="bottom"?B=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%);`:!d&&u==="docked"?B=`left: ${this.panelRect.left}px; width: ${this.panelRect.width}px;`:!d&&u==="floating"&&(B=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%); max-width: ${Math.max(260,this.panelRect.width-24)}px;`);let Y="",X="",j="";if(y)if(d)c==="right"?(Y=`left: ${this.panelRect.left+20}px; bottom: 20px; width: 388px;`,X=`left: ${this.panelRect.left+20}px; bottom: 106px; width: 388px;`,j=`left: ${this.panelRect.left+20}px; bottom: 20px;`):(Y="right: 20px; bottom: 20px; width: 388px;",X="right: 20px; bottom: 106px; width: 388px;",j="right: 20px; bottom: 20px;");else if(this.panelRect.width>=600){let H=Math.min(388,Math.max(320,this.panelRect.width-32));Y=`right: 16px; width: ${H}px;`,X=`right: 16px; width: ${H}px;`,j="right: 16px;"}else{let H=Math.max(240,this.panelRect.width-24);Y=`left: ${this.panelRect.left+12}px; width: ${H}px;`,X=`left: ${this.panelRect.left+12}px; width: ${H}px;`,j="right: 14px;"}let J=this.hadActiveMedia,re=this.wasOnMediaRoute,U=this.wasMediaPillVisible,Q=this.wasGroupDrawerOpen,me=U&&!y&&!this.mediaMinimized&&(J&&!v||!re&&f),z=!J&&v||re&&!f&&v,C=!!(y&&!this.mediaMinimized&&this.groupOpen&&y.canGroup),W="";if(me){let H=this.shadowRoot.getElementById("media-pill");if(H){let N=H.cloneNode(!0);N.removeAttribute("id"),N.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"),N.classList.add("pill-exit-out"),N.setAttribute("aria-hidden","true"),W=N.outerHTML}}let ie="";if(Q&&!C){let H=this.shadowRoot.getElementById("media-group-drawer");if(H){let N=H.cloneNode(!0);N.removeAttribute("id"),N.classList.remove("drawer-pop-in"),N.classList.add("drawer-pop-out"),N.setAttribute("aria-hidden","true"),ie=N.outerHTML}}this.exitAnimTimer!==null&&(window.clearTimeout(this.exitAnimTimer),this.exitAnimTimer=null),this.drawerExitTimer!==null&&(window.clearTimeout(this.drawerExitTimer),this.drawerExitTimer=null);let pe=`${ie}${W}`;if(y){let H=y.isMuted?"mdi:volume-off":y.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",N=d?"media-desktop":u==="floating"?"media-mobile-floating":"media-mobile-docked";if(this.mediaMinimized){let ae=this.lastMediaTransition==="minimize"?"fab-pop-in":"";this.lastMediaTransition=null,pe=`
          <button
            type="button"
            class="media-fab ${N} ${ae}"
            style="${j}"
            id="media-fab"
            aria-label="${ge(Ke("media.expand",p))}"
            title="${ge(y.title)}"
          >
            <ha-icon icon="mdi:speaker-play"></ha-icon>
            ${x.length>1?`<span class="media-fab-badge">${x.length}</span>`:'<span class="media-fab-dot"></span>'}
          </button>
        `}else{let ae=new Set(y.groupMembers.length>0?y.groupMembers:[y.entityId]),be=!Q&&this.groupOpen?"drawer-pop-in":"",he=this.groupOpen&&y.canGroup?`
              <div
                class="media-group-drawer ${N} ${be}"
                style="${X}"
                id="media-group-drawer"
              >
                <div class="group-drawer-header">
                  <div class="group-drawer-title">
                    <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                    <span>${ge(Ke("media.group",p))}</span>
                    <span class="group-count-pill">${ae.size}/${y.groupPeers.length}</span>
                  </div>
                  <button
                    type="button"
                    class="media-btn media-btn-sm"
                    id="media-group-close-btn"
                    aria-label="${ge(Ke("media.group_close",p))}"
                  >
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
                <div class="group-peer-list">
                  ${y.groupPeers.map(ne=>{let fe=ne.entityId===y.groupLeaderId,D=fe||ae.has(ne.entityId),I=this.pendingGroupPeers.has(ne.entityId);return`
                        <div class="group-peer-row ${D?"is-member":""} ${I?"is-pending":""}">
                          <button
                            type="button"
                            class="group-peer-toggle"
                            data-peer-id="${ge(ne.entityId)}"
                            data-peer-name="${ge(ne.friendlyName)}"
                            data-member="${D?"1":"0"}"
                            data-leader="${fe?"1":"0"}"
                            ${fe||I?"disabled":""}
                          >
                            <span class="group-check ${D&&!I?"checked":""}">
                              ${I?'<span class="mj-spin-sm"></span>':`<ha-icon icon="${D?"mdi:check":"mdi:plus"}"></ha-icon>`}
                            </span>
                            <span class="group-peer-name">${ge(ne.friendlyName)}</span>
                            ${fe?`<span class="group-leader-tag">${ge(Ke("media.group_leader",p))}</span>`:""}
                          </button>
                          ${D&&ne.supportsVolume?`
                                <div class="group-peer-vol">
                                  <div
                                    class="mj-slider-track group-vol-slider"
                                    role="slider"
                                    tabindex="0"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    aria-valuenow="${ne.volumePercent}"
                                    aria-label="${ge(ne.friendlyName)}"
                                    data-peer-vol-id="${ge(ne.entityId)}"
                                    data-value="${ne.volumePercent}"
                                    style="--slider-pct:${ne.volumePercent}%;--slider-ratio:${(ne.volumePercent/100).toFixed(4)};"
                                  >
                                    <div class="mj-slider-rail">
                                      <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                                    </div>
                                  </div>
                                  <span class="group-vol-pct">${ne.volumePercent}%</span>
                                </div>
                              `:""}
                        </div>
                      `}).join("")}
                </div>
              </div>
            `:"";if(this.volumeOpen)pe=`
            ${ie}
            ${he}
            <div
              class="media-pill media-volume-open ${N}"
              style="${Y} --vol-pct:${y.volumePercent}%;"
              id="media-pill"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${y.volumePercent}"
              aria-label="${ge(Ke("media.volume",p))}"
              data-value="${y.volumePercent}"
            >
              <div class="volume-wash-fill" id="media-volume-wash" aria-hidden="true"></div>
              <div class="volume-hairline" aria-hidden="true">
                <div class="volume-hairline-fill" id="media-volume-hairline"></div>
              </div>
              ${y.supportsMute?`
                    <button
                      type="button"
                      class="media-btn volume-pill-control ${y.isMuted?"media-btn-muted":""}"
                      id="media-mute-btn"
                      aria-label="${ge(Ke("media.mute",p))}"
                    >
                      <ha-icon icon="${H}"></ha-icon>
                    </button>
                  `:`
                    <span class="media-icon media-icon-compact volume-pill-control">
                      <ha-icon icon="${H}"></ha-icon>
                    </span>
                  `}
              <div class="volume-wash-meta">
                <span class="volume-device">${ge(y.friendlyName)}</span>
                <span class="volume-pct-pill" id="media-volume-value">${y.volumePercent}%</span>
              </div>
              <button
                type="button"
                class="media-btn volume-pill-control"
                id="media-volume-close-btn"
                aria-label="${ge(Ke("media.close_volume",p))}"
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          `;else{let ne=y.isBuffering?[Ke("media.buffering_state",p),y.friendlyName].filter(Boolean).join(" \xB7 "):y.isPaused?[Ke("media.paused_state",p),y.subtitle||y.friendlyName].filter(Boolean).join(" \xB7 "):y.subtitle,fe=y.usePowerPrimary?Ke("media.turn_off",p):y.isPaused?Ke("media.play",p):Ke("media.pause",p),D=y.isBuffering?'<span class="mj-spin"></span>':`<ha-icon icon="${ge(y.isPaused?"mdi:play":y.pauseIcon)}"></ha-icon>`,I=this.lastSwipeDirection==="left"?"slide-in-right":this.lastSwipeDirection==="right"?"slide-in-left":this.lastMediaTransition==="expand"?"pill-expand-in":z?"pill-appear-in":"";this.lastSwipeDirection=null,this.lastMediaTransition=null;let G=x.length>1?x[(w-1+x.length)%x.length]:null,se=x.length>1?x[(w+1)%x.length]:null,K=`
            <div class="media-swipe-hint ${N}" style="${Y}" id="media-swipe-hint" aria-hidden="true">
              <div class="swipe-hint-side swipe-hint-left" id="swipe-hint-left">
                ${G?`<ha-icon icon="mdi:chevron-left"></ha-icon><ha-icon icon="${ge(G.icon)}"></ha-icon><span>${ge(G.friendlyName)}</span>`:""}
              </div>
              <div class="swipe-hint-down" id="swipe-hint-down">
                <ha-icon icon="mdi:chevron-down"></ha-icon>
                <span>${ge(Ke("media.minimize",p))}</span>
              </div>
              <div class="swipe-hint-side swipe-hint-right" id="swipe-hint-right">
                ${se?`<span>${ge(se.friendlyName)}</span><ha-icon icon="${ge(se.icon)}"></ha-icon><ha-icon icon="mdi:chevron-right"></ha-icon>`:""}
              </div>
            </div>
          `;pe=`
            ${ie}
            ${he}
            ${K}
            <div
              class="media-pill ${N} ${y.isPaused?"media-paused":""} ${I}"
              style="${Y}"
              id="media-pill"
              role="button"
              tabindex="0"
              aria-label="${ge(y.title)}"
            >
              <span class="media-art-slot" id="media-art-slot">
                ${y.pictureUrl?`<img class="media-art" id="media-art-img" src="${ge(y.pictureUrl)}" alt="" />`:`<span class="media-icon"><ha-icon icon="${ge(y.icon)}"></ha-icon></span>`}
              </span>
              <div class="media-meta">
                <div class="media-title-row">
                  <span class="media-title">${ge(y.title)}</span>
                  ${x.length>1?`<span class="media-switcher" aria-hidden="true">${w+1}/${x.length}</span>`:""}
                </div>
                ${ne?`<span class="media-subtitle">${ge(ne)}</span>`:""}
              </div>
              <div class="media-controls">
                ${y.canGroup?`
                      <button
                        type="button"
                        class="media-btn ${this.groupOpen||y.groupedMembersCount>1?"media-btn-active":""}"
                        id="media-group-btn"
                        aria-label="${ge(Ke("media.group",p))}"
                      >
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${y.groupedMembersCount>1?`<span class="btn-mini-badge">${y.groupedMembersCount}</span>`:""}
                      </button>
                    `:""}
                ${y.supportsVolume?`
                      <button
                        type="button"
                        class="media-btn ${y.isMuted?"media-btn-muted":""}"
                        id="media-volume-btn"
                        aria-label="${ge(Ke("media.volume",p))}"
                      >
                        <ha-icon icon="${H}"></ha-icon>
                      </button>
                    `:""}
                <button
                  type="button"
                  class="media-btn media-btn-primary"
                  id="media-pause-btn"
                  aria-label="${ge(fe)}"
                >
                  ${D}
                </button>
                ${y.supportsNext?`
                      <button
                        type="button"
                        class="media-btn"
                        id="media-next-btn"
                        aria-label="${ge(Ke("media.next",p))}"
                      >
                        <ha-icon icon="mdi:skip-next"></ha-icon>
                      </button>
                    `:""}
              </div>
              ${y.isBuffering?'<div class="media-progress"><div class="media-progress-indeterminate"></div></div>':k!==null?`
                      <div class="media-progress">
                        <div class="media-progress-fill" id="media-progress-fill" style="width:${k.toFixed(1)}%;"></div>
                      </div>
                    `:""}
            </div>
          `}}}if(this.shadowRoot.innerHTML=`
      <style>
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
          animation: mjPillExitOut 185ms cubic-bezier(0.4, 0, 0.8, 0.6) forwards;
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
          from { opacity: 0; transform: translate3d(0, 18px, 0) scale(0.95); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes mjPillExitOut {
          from { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          to { opacity: 0; transform: translate3d(0, 16px, 0) scale(0.95); }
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
        @keyframes mjFabPopIn {
          from { opacity: 0; transform: scale(0.45) translateY(-10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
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
      </style>
      ${pe}
      <nav class="nav-shell ${P}" style="${B}" aria-label="Dashboard navigation">
        ${b.map(H=>`
              <button
                type="button"
                class="nav-btn ${H.selected?"selected":""}"
                data-url="${ge(H.url)}"
                data-selected="${H.selected?"1":"0"}"
                aria-current="${H.selected?"page":"false"}"
                aria-label="${ge(H.label)}"
              >
                <span class="icon-pill">
                  <ha-icon icon="${ge(H.icon)}"></ha-icon>
                  ${H.hasBadge?`<span class="badge-dot" style="background:${ge(H.badgeColor)};"></span>`:""}
                </span>
                ${h&&H.label?`<span class="nav-label">${ge(H.label)}</span>`:""}
              </button>
            `).join("")}
      </nav>
    `,this.hadActiveMedia=v,this.wasOnMediaRoute=f,this.wasMediaPillVisible=!!y&&!this.mediaMinimized,this.wasGroupDrawerOpen=C,W&&(this.exitAnimTimer=window.setTimeout(()=>{this.exitAnimTimer=null,this.shadowRoot?.querySelectorAll(".pill-exit-out").forEach(H=>H.remove())},210)),ie&&(this.drawerExitTimer=window.setTimeout(()=>{this.drawerExitTimer=null,this.shadowRoot?.querySelectorAll(".drawer-pop-out").forEach(H=>H.remove())},195)),this.syncPausedExpiryTimer(_),this.syncProgressTicker(y),y)if(this.mediaMinimized)this.shadowRoot.getElementById("media-fab")?.addEventListener("click",()=>{Ge("selection"),this.lastMediaTransition="expand",this.mediaMinimized=!1,this.render(!0)});else{let H=()=>t.media_popup_hash?(this.groupOpen&&(this.groupOpen=!1,this.render(!0)),window.location.hash!==t.media_popup_hash&&(window.location.hash=t.media_popup_hash),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t.media_popup_hash},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})),!0):!1,N=()=>{this.groupOpen&&(this.groupOpen=!1,this.render(!0)),(e.isConnected?e:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:y.entityId},bubbles:!0,composed:!0}))},ae=he=>{if(x.length<=1){this.isSwipingMedia=!1;return}let ne=(w+he+x.length)%x.length;this.selectedMediaEntityId=x[ne].entityId,this.groupOpen=!1,this.volumeOpen=!1,this.isSwipingMedia=!1,Ge("selection"),this.render(!0)},be=()=>{Ge("selection"),this.lastMediaTransition="minimize",this.mediaMinimized=!0,this.groupOpen=!1,this.volumeOpen=!1,this.isDraggingVolume=!1,this.isSwipingMedia=!1,this.render(!0)};if(this.groupOpen&&y.canGroup&&(this.shadowRoot.getElementById("media-group-close-btn")?.addEventListener("click",he=>{he.stopPropagation(),Ge("selection"),this.groupOpen=!1,this.render(!0)}),this.shadowRoot.querySelectorAll(".group-peer-toggle").forEach(he=>{he.addEventListener("click",ne=>{ne.stopPropagation();let fe=he.getAttribute("data-peer-id"),D=he.getAttribute("data-peer-name")||fe,I=he.getAttribute("data-leader")==="1",G=he.getAttribute("data-member")==="1";if(!fe||I||!n||this.pendingGroupPeers.has(fe))return;Ge("light"),this.pendingGroupPeers.set(fe,{targetInGroup:!G,startedAt:Date.now()}),this.render(!0);let se=G?n.callService("media_player","unjoin",{entity_id:fe}):n.callService("media_player","join",{entity_id:y.groupLeaderId||y.entityId,group_members:[fe]});Promise.resolve(se).catch(()=>{this.pendingGroupPeers.delete(fe),this.render(!0),ll(e,Ke("media.group_error",p,{name:D}))})})}),this.shadowRoot.querySelectorAll(".group-vol-slider").forEach(he=>{let ne=he.getAttribute("data-peer-vol-id"),fe=he.parentElement?.querySelector(".group-vol-pct"),D=null,I=G=>{if(!ne)return;let se=Math.max(0,Math.min(1,Number(G)/100));n?.callService("media_player","volume_set",{entity_id:ne,volume_level:Number(se.toFixed(2))})};sl(he,{min:0,max:100,onDragStart:()=>{this.isDraggingVolume=!0},onInput:G=>{fe&&(fe.textContent=`${G}%`),D===null&&(D=window.setTimeout(()=>{D=null,I(Number(he.getAttribute("data-value")??G))},120))},onCommit:G=>{D!==null&&(window.clearTimeout(D),D=null),I(G)},onDragEnd:()=>{this.isDraggingVolume=!1}})})),this.volumeOpen){let he=y.volumeEntityId||y.entityId,ne=this.shadowRoot.getElementById("media-mute-btn"),fe=this.shadowRoot.getElementById("media-volume-close-btn"),D=this.shadowRoot.getElementById("media-pill"),I=this.shadowRoot.getElementById("media-volume-value"),G=!1;ne?.addEventListener("click",K=>{if(K.stopPropagation(),G){K.preventDefault(),G=!1;return}Ge("light"),this.scheduleVolumeAutoClose(),n?.callService("media_player","volume_mute",{entity_id:he,is_volume_muted:!y.isMuted})}),fe?.addEventListener("click",K=>{if(K.stopPropagation(),G){K.preventDefault(),G=!1;return}Ge("selection"),this.volumeOpen=!1,this.isDraggingVolume=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.render(!0)});let se=K=>{let te=Math.max(0,Math.min(1,Number(K)/100));n?.callService("media_player","volume_set",{entity_id:he,volume_level:Number(te.toFixed(2))})};if(D){let K=null,te=null,Z=0,we=0,Te=!1,ot=8,Ae=oe=>{let _e=D.getBoundingClientRect();if(_e.width<=0)return 0;let Ee=14,Ce=Math.max(1,_e.width-Ee*2),nt=Math.max(0,Math.min(1,(oe-(_e.left+Ee))/Ce));return Math.round(nt*100)},$e=oe=>{let _e=Math.max(0,Math.min(100,Number(oe)));return D.style.setProperty("--vol-pct",`${_e}%`),D.setAttribute("aria-valuenow",String(_e)),D.setAttribute("data-value",String(_e)),I&&(I.textContent=`${_e}%`),_e},Be=oe=>{this.scheduleVolumeAutoClose(),this.volumeCommitTimer===null&&(this.volumeCommitTimer=window.setTimeout(()=>{this.volumeCommitTimer=null,se(Number(D.getAttribute("data-value")??oe))},110))},xe=(oe,_e)=>{Te=!0,this.isDraggingVolume=!0,D.classList.add("is-dragging-volume");try{D.setPointerCapture(oe)}catch{}let Ee=$e(Ae(_e));Be(Ee)},dt=()=>{if(te=null,K===null||!Te)return;let oe=$e(Ae(Z));Be(oe)};D.addEventListener("pointerdown",oe=>{if(oe.pointerType==="mouse"&&oe.button!==0)return;G=!1;let _e=!!oe.target.closest("button");if(K=oe.pointerId,we=oe.clientX,Z=oe.clientX,_e){Te=!1;return}oe.stopPropagation(),xe(oe.pointerId,oe.clientX)}),D.addEventListener("pointermove",oe=>{if(oe.pointerId===K){if(Z=oe.clientX,!Te){if(Math.abs(oe.clientX-we)<ot)return;G=!0,oe.stopPropagation(),xe(oe.pointerId,oe.clientX);return}oe.stopPropagation(),te===null&&(te=window.requestAnimationFrame(dt))}});let it=(oe,_e)=>{if(oe.pointerId!==K)return;let Ee=Te;if(K=null,Te=!1,te!==null&&(window.cancelAnimationFrame(te),te=null),!!Ee){if(D.classList.remove("is-dragging-volume"),this.isDraggingVolume=!1,this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),!_e){let Ce=$e(Ae(oe.clientX));se(Ce)}G&&window.setTimeout(()=>{G=!1},0),this.scheduleVolumeAutoClose()}};D.addEventListener("pointerup",oe=>it(oe,!1)),D.addEventListener("pointercancel",oe=>it(oe,!0)),D.addEventListener("keydown",oe=>{let _e=Number(D.getAttribute("data-value")??y.volumePercent);if(oe.key==="ArrowRight"||oe.key==="ArrowUp"){oe.preventDefault();let Ee=$e(_e+5);se(Ee),this.scheduleVolumeAutoClose()}else if(oe.key==="ArrowLeft"||oe.key==="ArrowDown"){oe.preventDefault();let Ee=$e(_e-5);se(Ee),this.scheduleVolumeAutoClose()}})}}else{let he=this.shadowRoot.getElementById("media-art-img");he&&y.pictureUrl&&he.addEventListener("error",()=>{Pi.size>100&&Pi.clear(),Pi.add(y.pictureUrl);let le=this.shadowRoot?.getElementById("media-art-slot");le&&(le.innerHTML=`<span class="media-icon"><ha-icon icon="${ge(y.icon)}"></ha-icon></span>`)});let ne=!1;this.shadowRoot.getElementById("media-group-btn")?.addEventListener("click",le=>{le.stopPropagation(),Ge("selection"),this.groupOpen=!this.groupOpen,this.groupOpen&&(this.volumeOpen=!1),this.render(!0)}),this.shadowRoot.getElementById("media-volume-btn")?.addEventListener("click",le=>{le.stopPropagation(),Ge("selection"),this.groupOpen=!1,this.volumeOpen=!0,this.scheduleVolumeAutoClose(),this.render(!0)}),this.shadowRoot.getElementById("media-pause-btn")?.addEventListener("click",le=>{if(le.stopPropagation(),Ge("light"),y.usePowerPrimary){n?.callService("media_player","turn_off",{entity_id:y.entityId});return}y.isPaused?($t.delete(y.entityId),n?.callService("media_player",y.playService,{entity_id:y.entityId})):($t.set(y.entityId,Date.now()),n?.callService("media_player",y.pauseService,{entity_id:y.entityId}))}),this.shadowRoot.getElementById("media-next-btn")?.addEventListener("click",le=>{le.stopPropagation(),Ge("light"),n?.callService("media_player","media_next_track",{entity_id:y.entityId})});let I=this.shadowRoot.getElementById("media-pill"),G=this.shadowRoot.getElementById("media-swipe-hint"),se=18,K=56,te=.75,Z=52,we=34,Te=.55,ot=d&&c==="right"?-1:1,Ae=()=>Math.max(72,Math.min(104,Math.round((I?.clientWidth||340)*.25))),$e=null,Be=0,xe=0,dt=0,it=0,oe=0,_e=[],Ee=!1,Ce=null,nt=!1,Gt=null,zo=()=>this.dismissGroupDrawerInPlace(),Ht=()=>{G?.classList.remove("is-active","dir-left","dir-right","dir-down","swipe-ready"),I?.classList.remove("swipe-ready")},Ar=()=>{Ht(),I&&(I.style.transition="transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 200ms ease",I.style.transform="",I.style.opacity="")},sn=(le,Fe=130)=>{let Je=Math.abs(le);return Je<=Fe?le:Math.sign(le)*(Fe+(Je-Fe)*.28)},Cr=(le=0)=>{this.pendingDeferredRender&&(le>0?window.setTimeout(()=>{!this.isSwipingMedia&&this.pendingDeferredRender&&this.render(!1)},le):this.render(!1))},qo=()=>{if(Gt=null,!Ee||!I)return;let le=dt-Be,Fe=it-xe;if(Ce==="x"){let Je=Math.abs(le)<=se?0:le-Math.sign(le)*se;if(x.length>1){let gt=Ae(),st=sn(Je,130),tt=Math.abs(le)>=gt;I.style.transition="none",I.style.transform=`translate3d(${st.toFixed(1)}px, 0, 0)`,I.style.opacity=String(Math.max(.45,1-Math.abs(st)/260).toFixed(2)),I.classList.toggle("swipe-ready",tt),G&&(G.classList.add("is-active"),G.classList.toggle("dir-left",le<-se),G.classList.toggle("dir-right",le>se),G.classList.remove("dir-down"),G.classList.toggle("swipe-ready",tt)),tt!==nt&&(nt=tt,tt&&Ge("light"))}else{let gt=sn(Je*.25,28);I.style.transition="none",I.style.transform=`translate3d(${gt.toFixed(1)}px, 0, 0)`}}else if(Ce==="y")if(Fe>se){let Je=Fe-se,gt=sn(Je,86),st=Math.min(1,Je/Z),tt=ot*st*22,wi=Math.max(.84,1-gt/380),Bt=Fe>=Z;I.style.transition="none",I.style.transform=`translate3d(${tt.toFixed(1)}px, ${gt.toFixed(1)}px, 0) scale(${wi.toFixed(3)})`,I.style.opacity=String(Math.max(.32,1-gt/135).toFixed(2)),I.classList.toggle("swipe-ready",Bt),G&&(G.classList.add("is-active","dir-down"),G.classList.remove("dir-left","dir-right"),G.classList.toggle("swipe-ready",Bt)),Bt!==nt&&(nt=Bt,Bt&&Ge("light"))}else if(Fe<-se){let Je=Math.max(-12,(Fe+se)*.16);I.style.transition="none",I.style.transform=`translate3d(0, ${Je.toFixed(1)}px, 0)`,I.style.opacity="1",Ht(),nt=!1}else I.style.transition="none",I.style.transform="translate3d(0, 0, 0)",I.style.opacity="1",Ht(),nt=!1},Mr=le=>{if(!Ee||le.pointerId!==$e||!I)return;let Fe=performance.now();for(dt=le.clientX,it=le.clientY,_e.push({x:dt,y:it,t:Fe});_e.length>2&&Fe-_e[0].t>95;)_e.shift();let Je=dt-Be,gt=it-xe,st=Math.abs(Je),tt=Math.abs(gt);if((st>12||tt>12)&&this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),!Ce&&(st>se&&st>tt*1.5?Ce="x":tt>se&&tt>st*1.35&&(Ce="y"),Ce)){zo();try{I.setPointerCapture(le.pointerId)}catch{}}Ce&&Gt===null&&(Gt=window.requestAnimationFrame(qo))},ri=()=>{Gt!==null&&(window.cancelAnimationFrame(Gt),Gt=null),window.removeEventListener("pointermove",Mr),window.removeEventListener("pointerup",Lr),window.removeEventListener("pointercancel",Ir),this.activeSwipeCleanup===ri&&(this.activeSwipeCleanup=null)},Lr=le=>{if(!Ee||le.pointerId!==$e)return;this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),ri(),Ee=!1,$e=null;let Fe=le.clientX-Be,Je=le.clientY-xe,gt=performance.now(),st=_e[0]||{x:Be,y:xe,t:oe},tt=Math.max(16,gt-st.t),wi=(le.clientX-st.x)/tt,Bt=(le.clientY-st.y)/tt,Vo=Ae();if(_e=[],Ce==="y"&&(Je>=Z||Je>=we&&Bt>=Te)){ne=!0,Ce=null,nt=!1,Ht(),I?(I.style.transition="transform 175ms cubic-bezier(0.32, 0, 0.2, 1), opacity 165ms ease",I.style.transform=`translate3d(${ot*56}px, 58px, 0) scale(0.42)`,I.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,be()},170)):be();return}if(Ce==="x"&&x.length>1&&(Math.abs(Fe)>=Vo||Math.abs(Fe)>=K&&Math.abs(wi)>=te&&Math.sign(wi)===Math.sign(Fe))){ne=!0,Ce=null,nt=!1;let Uo=Fe<0?"left":"right",Wo=Fe<0?"-115%":"115%",Rr=Fe<0?1:-1;this.lastSwipeDirection=Uo,Ht(),I?(I.style.transition="transform 170ms cubic-bezier(0.2, 0, 0.2, 1), opacity 160ms ease",I.style.transform=`translate3d(${Wo}, 0, 0)`,I.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,ae(Rr)},165)):ae(Rr);return}let Nr=!!Ce&&(Math.abs(Fe)>se||Math.abs(Je)>se);Nr&&(ne=!0),Ce?Ar():Ht(),Ce=null,nt=!1,this.isSwipingMedia=!1,Cr(Nr?250:0)},Ir=le=>{!Ee||le.pointerId!==$e||(this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),ri(),Ee=!1,$e=null,Ce=null,nt=!1,Ar(),this.isSwipingMedia=!1,Cr(250))};I?.addEventListener("animationend",()=>{I.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in")}),I?.addEventListener("pointerdown",le=>{le.pointerType==="mouse"&&le.button!==0||le.target.closest(".media-btn")||Ee||this.swipeAnimTimer!==null||(I.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"),$e=le.pointerId,Be=le.clientX,xe=le.clientY,dt=Be,it=xe,oe=performance.now(),_e=[{x:Be,y:xe,t:oe}],ne=!1,Ee=!0,Ce=null,nt=!1,this.isSwipingMedia=!0,window.addEventListener("pointermove",Mr,{passive:!0}),window.addEventListener("pointerup",Lr),window.addEventListener("pointercancel",Ir),this.activeSwipeCleanup=ri,this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),t.media_popup_hash&&(this.mediaHoldTimer=window.setTimeout(()=>{this.mediaHoldTimer=null,ne=!0,Ee=!1,$e=null,Ce=null,nt=!1,ri(),Ht(),this.isSwipingMedia=!1,Ge("medium"),H()},520)))}),I?.addEventListener("click",le=>{if(!le.target.closest("button")){if(ne){ne=!1;return}if(this.groupOpen){Ge("selection"),this.groupOpen=!1,this.render(!0);return}Ge("selection"),N()}}),I?.addEventListener("keydown",le=>{(le.key==="Enter"||le.key===" ")&&(le.preventDefault(),Ge("selection"),N())})}}this.shadowRoot.querySelectorAll(".nav-btn").forEach(H=>{H.addEventListener("click",()=>{let N=H.getAttribute("data-url");if(!N)return;Ge("selection");let ae=(window.location.pathname||"").replace(/\/+$/,""),be=N.replace(/\/+$/,"");if(ae===be&&!window.location.hash){Js();return}typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",N),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))})})}},Hn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._styledSectionsContainer=null,this.shadowRoot.innerHTML='<style>:host{display:block;pointer-events:none;}.spacer{height:0;}</style><div class="spacer"></div>'}static getConfigForm(){return{schema:[{name:"base_path",selector:{text:{}}},{name:"desktop_position",selector:{select:{mode:"dropdown",options:[{value:"left",label:"Left rail"},{value:"right",label:"Right rail"},{value:"bottom",label:"Bottom bar"}]}}},{name:"desktop_min_width",selector:{number:{min:600,max:1600,step:16,unit_of_measurement:"px"}}},{name:"mobile_mode",selector:{select:{mode:"dropdown",options:[{value:"docked",label:"Docked full-width"},{value:"floating",label:"Floating pill"}]}}},{name:"mobile_show_labels",selector:{boolean:{}}},{name:"show_media_player",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ke(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{base_path:"/lovelace",desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0,routes:[]}}setConfig(e){this._config={base_path:"",desktop_position:"left",desktop_min_width:1024,desktop_show_labels:!0,mobile_mode:"docked",mobile_show_labels:!0,routes:[],...e||{}},this.isConnected&&Ri.registerHost(this)}connectedCallback(){Ri.registerHost(this)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clearDesktopPadding(),Ri.unregisterHost(this)}set hass(e){this._hass=e,this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&Ri.render(!1)},300))}_clearDesktopPadding(){this._styledSectionsContainer&&(this._styledSectionsContainer.style.removeProperty("padding-left"),this._styledSectionsContainer.style.removeProperty("padding-right"),this._styledSectionsContainer=null)}_applyLayoutClearance(e,t,n,r=!1){let a=this.shadowRoot?.querySelector(".spacer");if(!e){if(this._clearDesktopPadding(),a){let s=n==="floating"?96:90;a.style.height=`${s+(r?94:0)}px`}return}if(t==="bottom"){this._clearDesktopPadding(),a&&(a.style.height="84px");return}a&&(a.style.height="0px");let o=Qs(this);o&&(this._styledSectionsContainer&&this._styledSectionsContainer!==o&&this._clearDesktopPadding(),this._styledSectionsContainer=o,t==="right"?(o.style.paddingRight="96px",o.style.removeProperty("padding-left")):(o.style.paddingLeft="96px",o.style.removeProperty("padding-right")))}getCardSize(){return 0}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-navbar-card")||customElements.define("mj-navbar-card",Hn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-navbar-card")||window.customCards.push({type:"mj-navbar-card",name:"MJ Navbar card",description:"First-party responsive bottom bar and desktop rail with live badges and zero HACS dependencies.",preview:!1});var Fn={en:{"card.name":"MJ Popup card","card.description":"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.","action.close":"Close","empty.all_clear":"Nothing active right now","toast.action_sent":"Done: {name}","editor.hash":"URL hash (e.g. #active-lights)","editor.name":"Title","editor.icon":"Icon","editor.width_desktop":"Desktop width (small, medium, large, full or px)"},da:{"card.name":"MJ Popup-kort","card.description":"Hash-styret popup bygget direkte p\xE5 Home Assistants native adaptive dialog og bottom-sheet.","action.close":"Luk","empty.all_clear":"Intet aktivt lige nu","toast.action_sent":"Udf\xF8rt: {name}","editor.hash":"URL-hash (fx #active-lights)","editor.name":"Titel","editor.icon":"Ikon","editor.width_desktop":"Desktop-bredde (small, medium, large, full eller px)"}},zn=null;function hl(){if(!zn)if(typeof window.loadCardHelpers=="function")zn=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return zn}function qn(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Di(i,e="en",t={}){let r=(Fn[e]||Fn.en)[i]??Fn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function ei(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function fa(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function pl(i){let e=String(i||"").trim().toLowerCase();if(["small","medium","large","full"].includes(e))return e;let t=Number.parseInt(e,10);if(!Number.isNaN(t)){if(t<=520)return"small";if(t>=640)return"large"}return"medium"}function ml(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function Vn(i,e){if(!e||typeof e!="object")return!0;let t=e.condition||"state";if(t==="or")return(Array.isArray(e.conditions)?e.conditions:[]).some(r=>Vn(i,r));if(t==="and")return(Array.isArray(e.conditions)?e.conditions:[]).every(r=>Vn(i,r));if(t==="state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0;return e.state!==void 0?Array.isArray(e.state)?e.state.includes(r):r===e.state:e.state_not!==void 0?Array.isArray(e.state_not)?!e.state_not.includes(r):r!==e.state_not:!0}if(t==="numeric_state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0,a=Number(r);return!(Number.isNaN(a)||e.above!==void 0&&!(a>Number(e.above))||e.below!==void 0&&!(a<Number(e.below)))}if(t==="not_tv_passthrough"){let n=e.entity,r=n?i?.states?.[n]:null;if(!r)return!1;let a=r.attributes||{};if(a.device_class==="tv")return!0;let o=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,s=String(a.media_title||a.app_name||"").trim(),l=String(a.source||"").trim();return s&&o.test(s)||l&&o.test(l)?(Array.isArray(e.same_area_tvs)?e.same_area_tvs:[]).length===0:!0}return!0}function gl(i,e){return!Array.isArray(e)||e.length===0?!0:e.every(t=>Vn(i,t))}function fl(i){let e=String(i||"").trim();if(!e)return"";if(e.startsWith("/")||e.startsWith("#"))return e;let t=(window.location.pathname||"/").split("/").filter(Boolean);return`${t[0]?`/${t[0]}`:""}/${e}`}function bl(i){let e=i?.grid_options?.columns;if(e==="full"||e===12||e===void 0)return 12;let t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=12?t:12}var Un=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._fallbackPortal=null,this._fallbackRoot=null,this._cardHelpers=null,this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._builtEntries=[],this._cardsBuilt=!1,this._previousBodyOverflow="",this._boundHashCheck=()=>this._syncWithLocationHash(),this._boundDirectOpen=e=>{let t=e?.detail?.hash;t&&t===this._config?.hash&&this.open(!0)},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase()}static getConfigForm(){return{schema:[{name:"hash",required:!0,selector:{text:{}}},{name:"name",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"width_desktop",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Di(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{hash:"#popup",name:"Popup",icon:"mdi:window-maximize",width_desktop:"580px",cards:[]}}setConfig(e){let t=String(e?.hash||"").trim(),n=t?t.startsWith("#")?t:`#${t}`:"";this._config={hash:n,name:"",icon:"",width_desktop:"580px",sub_buttons:[],cards:[],...e||{}},this._config.hash=n,this._teardownAll(),this.isConnected&&this._syncWithLocationHash()}connectedCallback(){window.addEventListener("hashchange",this._boundHashCheck),window.addEventListener("popstate",this._boundHashCheck),window.addEventListener("location-changed",this._boundHashCheck),window.addEventListener("mj-open-popup",this._boundDirectOpen),window.addEventListener("keydown",this._boundKeyDown),this._syncWithLocationHash()}disconnectedCallback(){window.removeEventListener("hashchange",this._boundHashCheck),window.removeEventListener("popstate",this._boundHashCheck),window.removeEventListener("location-changed",this._boundHashCheck),window.removeEventListener("mj-open-popup",this._boundDirectOpen),window.removeEventListener("keydown",this._boundKeyDown),this._teardownAll()}set hass(e){this._hass=e,this._activeDialogEl&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=e),this._isOpen&&this._propagateHassAndVisibility()}getCardSize(){return 0}getGridOptions(){return{columns:12,rows:0}}_renderHostBase(){this.shadowRoot.innerHTML=`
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
          --ha-dialog-max-width: ${ei(this._config?.width_desktop||"580px")};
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
    `}_ensureContentContainer(){if(!this._contentWrapper){let e=qn(this._config,this._hass);this._contentWrapper=document.createElement("div"),this._contentWrapper.className="popup-content-root",this._cardsGridEl=document.createElement("div"),this._cardsGridEl.className="cards-grid",this._emptyStateEl=document.createElement("div"),this._emptyStateEl.className="empty-state",this._emptyStateEl.hidden=!0,this._emptyStateEl.textContent=Di("empty.all_clear",e),this._contentWrapper.appendChild(this._cardsGridEl),this._contentWrapper.appendChild(this._emptyStateEl)}}_syncWithLocationHash(){if(!this._config?.hash)return;window.location.hash===this._config.hash?this._isOpen||this.open(!1):this._isOpen&&this._closeInternal()}async open(e=!1){if(this._isOpen&&!e)return;this._destroyActiveDialogOnly(),this._isOpen=!0;let t=++this._openToken;if(this._ensureContentContainer(),!this._cardsBuilt&&(await this._buildChildCards(),t!==this._openToken||!this._isOpen))return;this._propagateHassAndVisibility();let n=ml();if(n){this._mountFreshNativeDialog(n,t);return}this._openFallbackDialog()}_mountFreshNativeDialog(e,t){this._renderHostBase();let n=this.shadowRoot.getElementById("dialog-mount");if(!n)return;let r=qn(this._config,this._hass),a=pl(this._config.width_desktop),o=document.createElement(e);o.setAttribute("width",a),o.setAttribute("header-title",this._config.name||""),o.headerTitle=this._config.name||"",o.width=a,this._hass&&(o.hass=this._hass);let s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];if(s.length>0){let d=document.createElement("div");d.setAttribute("slot","headerActionItems"),d.className="dialog-header-actions";for(let c of s){let u=c.show_name!==!1&&!!c.name,h=c.show_icon!==!1&&!!c.icon,p=document.createElement("button");p.type="button",p.className=u?"header-text-btn":"header-icon-btn",p.setAttribute("aria-label",c.name||""),p.title=c.name||"",p.innerHTML=`${h?`<ha-icon icon="${ei(c.icon)}"></ha-icon>`:""}${u?`<span>${ei(c.name)}</span>`:""}`,p.addEventListener("click",()=>{c.tap_action&&this._runSubButtonAction(c.tap_action,c.name||"",r)}),d.appendChild(p)}o.appendChild(d)}o.appendChild(this._contentWrapper);let l=()=>{t===this._openToken&&(this._isOpen=!1,this._destroyActiveDialogOnly(),this._clearMatchingHash())};o.addEventListener("closed",l),o.addEventListener("after-hide",l),n.appendChild(o),this._activeDialogEl=o,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===o&&this._isOpen&&(o.open=!0)})}_openFallbackDialog(){this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let e=qn(this._config,this._hass),t=this._config.width_desktop||"580px";this._fallbackPortal=document.createElement("div"),this._fallbackPortal.style.cssText="position:fixed;inset:0;z-index:7;",this._fallbackRoot=this._fallbackPortal.attachShadow({mode:"open"});for(let r of["hass-more-info","hass-notification","hass-action","show-dialog"])this._fallbackPortal.addEventListener(r,a=>{a.stopPropagation(),(this.isConnected?this:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent(r,{detail:a.detail,bubbles:!0,composed:!0}))});this._fallbackRoot.innerHTML=`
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
          .sheet { width: min(${ei(t)}, calc(100vw - 48px)); max-height: 85vh; border-radius: 20px; }
        }
      </style>
      <div class="backdrop">
        <div class="sheet">
          <div class="header">
            <span class="header-title">${ei(this._config.name||"")}</span>
            <button type="button" class="close-btn" id="close-btn" aria-label="${ei(Di("action.close",e))}">
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
          <div class="body" id="fallback-body"></div>
        </div>
      </div>
    `,this._fallbackRoot.getElementById("fallback-body")?.appendChild(this._contentWrapper);let n=this._fallbackRoot.querySelector(".backdrop");n?.addEventListener("click",r=>{r.target===n&&this.close()}),this._fallbackRoot.getElementById("close-btn")?.addEventListener("click",()=>this.close()),document.body.appendChild(this._fallbackPortal)}close(){this._clearMatchingHash(),this._closeInternal()}_clearMatchingHash(){if(this._config?.hash&&window.location.hash===this._config.hash){let e=`${window.location.pathname}${window.location.search}`;window.history.replaceState(null,"",e)}}_closeInternal(){!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal||(this._isOpen=!1,this._openToken+=1,this._activeDialogEl&&(this._activeDialogEl.open=!1),this._destroyActiveDialogOnly())}_destroyActiveDialogOnly(){this._contentWrapper&&this._contentWrapper.parentNode&&this._contentWrapper.parentNode.removeChild(this._contentWrapper),this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null,this._fallbackRoot=null)}_teardownAll(){this._isOpen=!1,this._openToken+=1,this._destroyActiveDialogOnly(),this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._cardsBuilt=!1,this._builtEntries=[]}_runSubButtonAction(e,t,n){let r=e.action;if(r==="navigate"&&e.navigation_path){fa("selection");let a=fl(e.navigation_path);this._closeInternal(),a&&(window.history.pushState(null,"",a),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})));return}if(r==="perform-action"&&e.perform_action&&this._hass){let[a,o]=String(e.perform_action).split(".");a&&o&&(fa("medium"),this._hass.callService(a,o,e.data||{},e.target||void 0),t&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Di("toast.action_sent",n,{name:t}),duration:2800},bubbles:!0,composed:!0})))}}_createCardEntry(e,t=!1){if(!e||typeof e!="object")return null;let n=document.createElement("div");if(n.className=t?"nested-slot":"card-slot",t||(n.style.gridColumn=`span ${bl(e)}`),e.type==="grid"&&Array.isArray(e.cards)){let r=Math.max(1,Number(e.columns??2)),a=Math.max(1,Number(e.columns_md??r)),o=Math.max(1,Number(e.columns_lg??a)),s=document.createElement("div");s.className="nested-grid",s.style.setProperty("--popup-cols-sm",String(r)),s.style.setProperty("--popup-cols-md",String(a)),s.style.setProperty("--popup-cols-lg",String(o));let l=[];for(let d of e.cards){let c=this._createCardEntry(d,!0);c&&(s.appendChild(c.slot),l.push(c))}return n.appendChild(s),{isContainer:!0,slot:n,visibility:e.visibility||null,children:l}}if(e.type==="vertical-stack"&&Array.isArray(e.cards)){let r=document.createElement("div");r.className="nested-stack";let a=[];for(let o of e.cards){let s=this._createCardEntry(o,!0);s&&(r.appendChild(s.slot),a.push(s))}return n.appendChild(r),{isContainer:!0,slot:n,visibility:e.visibility||null,children:a}}try{let r=this._cardHelpers.createCardElement(e);return this._hass&&(r.hass=this._hass),n.appendChild(r),{isContainer:!1,element:r,slot:n,visibility:e.visibility||null}}catch{return null}}async _buildChildCards(){if(!this._cardsGridEl||(this._cardHelpers||(this._cardHelpers=await hl()),!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function"))return;this._cardsGridEl.innerHTML="",this._builtEntries=[];let e=Array.isArray(this._config.cards)?this._config.cards:[];for(let t of e){let n=this._createCardEntry(t,!1);n&&(this._cardsGridEl.appendChild(n.slot),this._builtEntries.push(n))}this._cardsBuilt=!0}_syncEntryVisibility(e,t){let n=t&&gl(this._hass,e.visibility);if(e.isContainer){let r=0;for(let o of e.children)this._syncEntryVisibility(o,n)&&(r+=1);let a=n&&r>0;return e.slot.hidden=!a,a}return e.slot.hidden=!n,n&&"hass"in e.element&&(e.element.hass=this._hass),n}_propagateHassAndVisibility(){if(!this._hass)return;let e=0;for(let t of this._builtEntries)this._syncEntryVisibility(t,!0)&&(e+=1);this._emptyStateEl&&(this._emptyStateEl.hidden=e>0)}};customElements.get("mj-popup-card")||customElements.define("mj-popup-card",Un);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-popup-card")||window.customCards.push({type:"mj-popup-card",name:"MJ Popup card",description:"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.",preview:!1});var Wn={en:{"card.name":"MJ Quick launcher","card.description":"Native-look frameless quick launcher pills and dynamic live status grid.","empty.no_items":"No quick actions configured","editor.title":"Title (optional)","editor.layout":"Layout","editor.card_surface":"Wrap in card background","editor.wrap_on_desktop":"Wrap pills on wider screens","live.active_lights":"Lights","live.lights_on_count":"{count} on","live.all_lights_off":"All off","live.playing_now":"Media","live.media_active_count":"{count} active","live.media_playing":"Playing","live.media_paused":"Paused","live.media_on":"On","live.energy_price":"Electricity","live.cheap_now":"Cheap now","live.lowest_at":"Lowest {time}","live.blinds":"Blinds","live.blinds_count":"{count} blinds","live.blinds_open_count":"{count} open","live.blinds_all_closed":"All closed","live.heating":"Heating","live.heating_rooms_count":"{count} active","live.cameras":"Cameras","live.cameras_count":"{count} live","live.camera_activity":"Activity detected","live.vehicle_charging":"Charging","live.vehicle_climate_on":"Climate on","live.vehicle_unlocked":"Unlocked","live.vehicle_open":"Open","live.vehicle_eta":"ETA {time}","live.vehicle_eta_distance":"ETA {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Plug in","live.vehicle_plug_in_cheap":"{level}% \xB7 Cheap power","live.vehicles_attention_count":"{count} vehicles","live.preheat_vehicle":"Preheat vehicle","live.preheat_outside":"{temp} outside","live.preheat_before_event":"{temp} \xB7 Before {time}","live.calendar":"Calendar","live.calendar_now":"Now","live.calendar_all_day":"All day","live.calendar_tomorrow":"Tomorrow {time}","live.calendar_tomorrow_all_day":"Tomorrow \xB7 All day","live.calendar_more_today":"+{count} today","live.alert":"Alert","live.alerts_count":"{count} active","live.weather_alert":"Weather warning","live.weather_alerts_count":"{count} warnings","live.weather_level_yellow":"Yellow","live.weather_level_orange":"Orange","live.weather_level_red":"Red","live.perimeter":"Doors & safety","live.perimeter_clear":"All closed","live.perimeter_open":"{count} open","live.presence":"Indoor activity","live.presence_quiet":"Quiet","live.presence_active":"{count} active","live.indoor_air":"Indoor air","live.high_humidity":"{value}% humidity","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Appliances","live.appliances_active_count":"{count} active","live.appliance_running":"Running","live.appliance_cleaning":"Cleaning","live.appliance_mowing":"Mowing","live.appliance_returning":"Returning","live.system":"System","live.low_battery":"Low battery","live.low_battery_single":"{level}% left","live.low_battery_multi":"{count} low \xB7 {level}%","live.updates":"Updates","live.updates_ready":"{count} ready","live.unavailable":"Unavailable","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Check backup","live.system_attention_count":"{count} need attention","toast.action_sent":"Sent: {name}","toast.preheat_sent":"Preheat sent to {name}","toast.turned_on":"Started: {name}","toast.turned_off":"Stopped: {name}"},da:{"card.name":"MJ Hurtigstarter","card.description":"Rammel\xF8se hurtigknapper og dynamisk live-statusgrid i native stil.","empty.no_items":"Ingen hurtighandlinger konfigureret","editor.title":"Titel (valgfrit)","editor.layout":"Layout","editor.card_surface":"Vis kortbaggrund omkring r\xE6kke","editor.wrap_on_desktop":"Ombryd knapper p\xE5 bredere sk\xE6rme","live.active_lights":"Lys","live.lights_on_count":"{count} t\xE6ndt","live.all_lights_off":"Alt slukket","live.playing_now":"Medier","live.media_active_count":"{count} aktive","live.media_playing":"Afspiller","live.media_paused":"Sat p\xE5 pause","live.media_on":"T\xE6ndt","live.energy_price":"Elpris","live.cheap_now":"Billig nu","live.lowest_at":"Billigst {time}","live.blinds":"Gardiner","live.blinds_count":"{count} gardiner","live.blinds_open_count":"{count} \xE5bne","live.blinds_all_closed":"Alle lukket","live.heating":"Varme","live.heating_rooms_count":"{count} aktive","live.cameras":"Kameraer","live.cameras_count":"{count} live","live.camera_activity":"Aktivitet registreret","live.vehicle_charging":"Lader","live.vehicle_climate_on":"Klima t\xE6ndt","live.vehicle_unlocked":"Ul\xE5st","live.vehicle_open":"\xC5ben","live.vehicle_eta":"Ankomst {time}","live.vehicle_eta_distance":"Ankomst {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Tilslut oplader","live.vehicle_plug_in_cheap":"{level}% \xB7 Billig str\xF8m","live.vehicles_attention_count":"{count} biler","live.preheat_vehicle":"Forvarm bil","live.preheat_outside":"{temp} ude","live.preheat_before_event":"{temp} \xB7 F\xF8r {time}","live.calendar":"Kalender","live.calendar_now":"Nu","live.calendar_all_day":"Hele dagen","live.calendar_tomorrow":"I morgen {time}","live.calendar_tomorrow_all_day":"I morgen \xB7 Hele dagen","live.calendar_more_today":"+{count} i dag","live.alert":"Advarsel","live.alerts_count":"{count} aktive","live.weather_alert":"Vejrvarsel","live.weather_alerts_count":"{count} varsler","live.weather_level_yellow":"Gul","live.weather_level_orange":"Orange","live.weather_level_red":"R\xF8d","live.perimeter":"D\xF8re & sikkerhed","live.perimeter_clear":"Alt lukket","live.perimeter_open":"{count} \xE5bne","live.presence":"Indend\xF8rs aktivitet","live.presence_quiet":"Stille","live.presence_active":"{count} aktive","live.indoor_air":"Indeklima","live.high_humidity":"{value}% fugt","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Apparater","live.appliances_active_count":"{count} aktive","live.appliance_running":"Aktiv","live.appliance_cleaning":"Reng\xF8r","live.appliance_mowing":"Klipper","live.appliance_returning":"K\xF8rer hjem","live.system":"System","live.low_battery":"Lavt batteri","live.low_battery_single":"{level}% tilbage","live.low_battery_multi":"{count} lave \xB7 {level}%","live.updates":"Opdateringer","live.updates_ready":"{count} klar","live.unavailable":"Utilg\xE6ngelige","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Tjek backup","live.system_attention_count":"{count} kr\xE6ver fokus","toast.action_sent":"Sendt: {name}","toast.preheat_sent":"Forvarmning sendt til {name}","toast.turned_on":"Startet: {name}","toast.turned_off":"Stoppet: {name}"}},ba={neutral:{iconBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",activeBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14)",activeBorder:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.3)",fg:"var(--secondary-text-color)"},primary:{iconBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",activeBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)",fg:"var(--primary-color, #03a9f4)"},amber:{iconBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",activeBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",activeBorder:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.42)",fg:"var(--state-light-active-color, #ffc107)"},green:{iconBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBorder:"rgba(var(--rgb-success-color, 76, 175, 80), 0.42)",fg:"var(--success-color, #4caf50)"},red:{iconBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBorder:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",fg:"var(--error-color, #f44336)"},orange:{iconBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBorder:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",fg:"var(--warning-color, #ff9800)"},blue:{iconBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-info-color, 3, 169, 244), 0.42)",fg:"var(--info-color, #03a9f4)"},purple:{iconBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBorder:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.42)",fg:"var(--purple-color, #ab47bc)"},indigo:{iconBg:"rgba(63, 81, 181, 0.18)",activeBg:"rgba(63, 81, 181, 0.16)",activeBorder:"rgba(92, 107, 192, 0.42)",fg:"#7986cb"},teal:{iconBg:"rgba(38, 166, 154, 0.18)",activeBg:"rgba(38, 166, 154, 0.16)",activeBorder:"rgba(38, 166, 154, 0.45)",fg:"#26a69a"}};function Gn(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function q(i,e="en",t={}){let r=(Wn[e]||Wn.en)[i]??Wn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function ti(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function yl(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function _l(i){return{scene:"mdi:palette-outline",script:"mdi:play-circle-outline",light:"mdi:lightbulb-outline",switch:"mdi:toggle-switch-outline",input_boolean:"mdi:toggle-switch-outline",input_select:"mdi:form-select",button:"mdi:gesture-tap-button",climate:"mdi:thermostat",cover:"mdi:blinds",media_player:"mdi:speaker",vacuum:"mdi:robot-vacuum",camera:"mdi:cctv",calendar:"mdi:calendar"}[i]||"mdi:lightning-bolt-outline"}function Hi(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function Oi(i,e){return e?.area_id?e.area_id:Hi(i,e?.device_id).find(n=>n.area_id)?.area_id||null}function Me(i,e,t){if(!e||t.has(e)||!i?.states?.[e])return!1;let n=i?.entities?.[e];return!(n&&(n.hidden===!0||n.hidden_by!=null||n.disabled_by!=null||n.device_id&&Hi(i,n.device_id).some(a=>a.disabled_by!=null)))}function ya(i){if(!i)return;if(typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){window.location.hash!==i&&(window.location.hash=i),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:i},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function ji(i,e,t=3500){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function vl(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function wl(i,e){e&&i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}function xl(i,e){let t=Number(i);if(Number.isNaN(t))return String(i??"");let n=t.toFixed(2);return e?`${n} ${e}`:n}function hi(i){if(!i)return"";let e=new Date(i);if(Number.isNaN(e.getTime()))return"";let t=String(e.getHours()).padStart(2,"0"),n=String(e.getMinutes()).padStart(2,"0");return`${t}:${n}`}var Kn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._heightAnimTimerId=null,this._prevItemKeys=new Set,this._connectedAtMs=0,this._calendarEventsCache=null,this._calendarFetchInFlight=!1,this._calendarRefreshTimerId=null}connectedCallback(){this._connectedAtMs=Date.now(),this._prevItemKeys=new Set}disconnectedCallback(){this._prevItemKeys=new Set,this._connectedAtMs=0,this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this._calendarRefreshTimerId!==null&&(window.clearInterval(this._calendarRefreshTimerId),this._calendarRefreshTimerId=null),this.style.height="",this.style.transition="",this.style.overflow=""}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"pills",label:"Pills"},{value:"grid",label:"Launcher grid"}]}}},{name:"card_surface",selector:{boolean:{}}},{name:"wrap_on_desktop",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return q(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){let n=t.find(r=>r.startsWith("scene.")||r.startsWith("script."))||t[0]||"";return{title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,items:n?[{entity:n,color:"primary"}]:[]}}setConfig(e){this._config={title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,excluded_entities:[],items:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return this._config.layout==="grid"?2:1}getGridOptions(){return this._config.layout==="grid"?{columns:"full",min_columns:6}:{columns:12,min_columns:6}}_parseCalendarBoundary(e){if(!e)return{timestampMs:Number.NaN,isAllDay:!1};let t=String(e).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t)){let[r,a,o]=t.split("-").map(Number);return{timestampMs:new Date(r,a-1,o,0,0,0,0).getTime(),isAllDay:!0}}return{timestampMs:new Date(t.includes("T")?t:t.replace(" ","T")).getTime(),isAllDay:!1}}_ensureCalendarEventsFresh(e){let t=this._hass;if(!t||typeof t.callWS!="function"||!Array.isArray(e)||e.length===0)return;let n=e.map(u=>{let h=t.states?.[u];return`${u}:${h?.state||""}:${h?.attributes?.message||""}:${h?.attributes?.start_time||""}`}).join("|"),r=Date.now();if(this._calendarEventsCache&&this._calendarEventsCache.stateDigest===n&&r-this._calendarEventsCache.fetchedAtMs<3e5||this._calendarFetchInFlight)return;this._calendarFetchInFlight=!0;let o=new Date(r),s=new Date(o.getFullYear(),o.getMonth(),o.getDate(),0,0,0,0),l=new Date(s.getTime()+48*60*60*1e3),d=u=>String(u).padStart(2,"0"),c=u=>`${u.getFullYear()}-${d(u.getMonth()+1)}-${d(u.getDate())}T${d(u.getHours())}:${d(u.getMinutes())}:${d(u.getSeconds())}`;t.callWS({type:"call_service",domain:"calendar",service:"get_events",service_data:{start_date_time:c(s),end_date_time:c(l)},target:{entity_id:e},return_response:!0}).then(u=>{let h=u?.response||u||{},p=[];for(let g of e){let m=h?.[g],b=Array.isArray(m?.events)?m.events:[];for(let f of b){let _=String(f?.summary||f?.message||"").trim();if(!_)continue;let v=this._parseCalendarBoundary(f?.start),x=this._parseCalendarBoundary(f?.end);if(Number.isNaN(v.timestampMs))continue;let w=v.isAllDay||x.isAllDay,y=w?v.timestampMs+864e5:v.timestampMs+36e5;p.push({calendarId:g,summary:_,startRaw:f?.start,startMs:v.timestampMs,endMs:Number.isNaN(x.timestampMs)?y:x.timestampMs,isAllDay:w})}}this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:p},this.isConnected&&(this._lastRenderSignature="",this._render())}).catch(()=>{this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:null}}).finally(()=>{this._calendarFetchInFlight=!1}),this._calendarRefreshTimerId===null&&(this._calendarRefreshTimerId=window.setInterval(()=>{this.isConnected&&this._hass&&(this._lastRenderSignature="",this._render())},6e4))}_resolveDynamicItem(e,t,n){let r=this._hass;if(!r?.states)return null;let a=e.kind;if(a==="active_lights"){let s=(e.entities||[]).filter(d=>Me(r,d,n)).filter(d=>r.states[d]?.state==="on");if(s.length===0)return e.always_show?{name:e.name||q("live.active_lights",t),subtitle:q("live.all_lights_off",t),icon:"mdi:lightbulb-outline",color:"neutral",isActive:!1,tapAction:{type:"navigate",navigationPath:e.inactive_navigation_path||"lights"},holdAction:null}:null;let l=e.master_entity&&r.states[e.master_entity]?e.master_entity:s;return{name:e.name||q("live.active_lights",t),subtitle:q("live.lights_on_count",t,{count:s.length}),icon:e.icon||"mdi:lightbulb-on",color:"amber",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-lights"},holdAction:{type:"service",performAction:"light.turn_off",target:{entity_id:l}}}}if(a==="active_media"){let o=(e.entities||[]).filter(p=>Me(r,p,n)),s=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,l=new Map,d=p=>Oi(r,r.entities?.[p])||"";for(let p of o){let g=r.states?.[p],m=d(p);g?.attributes?.device_class==="tv"&&m&&(l.has(m)||l.set(m,[]),l.get(m).push(String(g.state||"")))}let c=o.filter(p=>{let g=r.states[p];if(!g)return!1;let m=g.state,b=g.attributes||{};if(b.device_class==="tv")return["on","playing","paused","buffering"].includes(m);if(!["playing","paused","buffering"].includes(m))return!1;let _=d(p),v=_?l.get(_):null;if(Array.isArray(v)&&v.length>0){let x=String(b.media_title||b.app_name||"").trim(),w=String(b.source||"").trim();if(x&&s.test(x)||w&&s.test(w))return!1}return!0});if(c.length===0)return null;let u=e.name||q("live.playing_now",t),h=q("live.media_active_count",t,{count:c.length});if(c.length===1){let p=r.states[c[0]];u=p?.attributes?.friendly_name||u;let g=p?.attributes?.media_title;g?h=String(g):p.state==="paused"?h=q("live.media_paused",t):p.state==="on"?h=q("live.media_on",t):h=q("live.media_playing",t)}return{name:u,subtitle:h,icon:e.icon||"mdi:speaker-play",color:"green",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-media"},holdAction:{type:"pause_all_media",entityIds:c}}}if(a==="energy_price"){let o=e.entity;if(!o||!r.states[o])return null;let s=r.states[o],l=s.attributes?.unit_of_measurement||"",d=xl(s.state,l),c=e.price_level_entity,u=c?String(r.states[c]?.state||"").toLowerCase():"",p={low:{color:"green",icon:"mdi:leaf",isActive:!0},medium:{color:"amber",icon:"mdi:flash",isActive:!1},high:{color:"red",icon:"mdi:flash-alert",isActive:!0},extreme:{color:"purple",icon:"mdi:alert-octagon",isActive:!0}}[u]||{color:"primary",icon:"mdi:flash",isActive:!1},g=q("live.energy_price",t);if(u==="low")g=q("live.cheap_now",t);else if(e.remaining_lowest_entity&&r.states[e.remaining_lowest_entity]){let b=String(r.states[e.remaining_lowest_entity]?.attributes?.time_window||"").trim().match(/(\d{1,2}:\d{2})/);b&&(g=q("live.lowest_at",t,{time:b[1]}))}return{name:e.name||d,subtitle:g,icon:p.icon,color:p.color,isActive:p.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#energy"},holdAction:{type:"navigate",navigationPath:e.hold_navigation_path||"energy"}}}if(a==="covers"){let o=(e.entities||[]).filter(c=>Me(r,c,n));if(o.length===0)return null;if(o.every(c=>r.states[c]?.attributes?.assumed_state===!0))return{name:e.name||q("live.blinds",t),subtitle:q("live.blinds_count",t,{count:o.length}),icon:"mdi:blinds",color:"blue",isActive:!1,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:"cover.close_cover",target:{entity_id:o}}};let l=o.filter(c=>{let u=r.states[c]?.state;return u==="open"||u==="opening"}),d=l.length>0;return{name:e.name||q("live.blinds",t),subtitle:d?q("live.blinds_open_count",t,{count:l.length}):q("live.blinds_all_closed",t),icon:d?"mdi:blinds-open":"mdi:blinds",color:d?"blue":"neutral",isActive:d,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:d?"cover.close_cover":"cover.open_cover",target:{entity_id:d?l:o}}}}if(a==="heating"){let s=(e.entities||[]).filter(l=>Me(r,l,n)).filter(l=>r.states[l]?.attributes?.hvac_action==="heating");return s.length===0?null:{name:e.name||q("live.heating",t),subtitle:q("live.heating_rooms_count",t,{count:s.length}),icon:"mdi:fire",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"climate"}}}if(a==="cameras"){let o=(e.entities||[]).filter(u=>Me(r,u,n));if(o.length===0)return null;let l=(e.detection_entities||[]).filter(u=>Me(r,u,n)).some(u=>r.states[u]?.state==="on"),d=e.navigation_path!==void 0?e.navigation_path:"#cameras",c=e.hold_navigation_path!==void 0?e.hold_navigation_path:"security";return{name:e.name||q("live.cameras",t),subtitle:l?q("live.camera_activity",t):q("live.cameras_count",t,{count:o.length}),icon:"mdi:cctv",color:l?"red":"indigo",isActive:l,tapAction:d?{type:"navigate",navigationPath:d}:void 0,holdAction:c?{type:"navigate",navigationPath:c}:void 0}}if(a==="vehicles_attention"){let o=Array.isArray(e.vehicles)?e.vehicles:[],s=Number(e.low_battery_threshold??35),d=(e.price_level_entity?String(r.states[e.price_level_entity]?.state||"").toLowerCase():"")==="low",c=Date.now(),u=6*60*60*1e3,h=[];for(let m of o){let b=m.charging,f=m.climate,_=m.lock,v=m.doors_windows||[],x=m.location,w=m.plug,y=m.battery,k=m.charge_limit_min,T=m.time_to_arrival,E=m.distance_to_arrival,A=b&&Me(r,b,n)&&(r.states[b]?.state==="on"||String(r.states[b]?.state||"").toLowerCase()==="charging"),L=A||w&&Me(r,w,n)&&r.states[w]?.state==="on",M=f&&Me(r,f,n)&&!["off","unavailable","unknown"].includes(r.states[f]?.state),$=_&&Me(r,_,n)&&r.states[_]?.state==="unlocked",P=v.some(J=>Me(r,J,n)&&r.states[J]?.state==="on"),B=x&&r.states[x]?String(r.states[x].state):null,Y=B===null||B==="home",X=null;if(!Y&&T&&Me(r,T,n)){let J=r.states[T]?.state;if(J&&!["unknown","unavailable","none",""].includes(String(J).toLowerCase())){let re=new Date(J).getTime();if(!Number.isNaN(re)&&re>c&&re-c<=u){let U=hi(J),Q="";if(E&&Me(r,E,n)){let me=Number(r.states[E]?.state),z=r.states[E]?.attributes?.unit_of_measurement||"km";!Number.isNaN(me)&&me>0&&(Q=`${Math.round(me)} ${z}`)}X=Q?q("live.vehicle_eta_distance",t,{time:U,distance:Q}):q("live.vehicle_eta",t,{time:U})}}}let j=null;if(Y&&!L&&y&&Me(r,y,n)){let J=Number(r.states[y]?.state),re=k&&r.states[k]?Number(r.states[k].state):NaN,U=Number.isNaN(re)?s:Math.max(s,re);!Number.isNaN(J)&&J>0&&J<U&&(j=Math.round(J))}P?h.push({vehicleSpec:m,reason:q("live.vehicle_open",t),color:"red",lockId:null}):$?h.push({vehicleSpec:m,reason:q("live.vehicle_unlocked",t),color:"orange",lockId:_}):A?h.push({vehicleSpec:m,reason:q("live.vehicle_charging",t),color:"green",lockId:null}):M?h.push({vehicleSpec:m,reason:q("live.vehicle_climate_on",t),color:"blue",lockId:null}):X?h.push({vehicleSpec:m,reason:X,color:"indigo",lockId:null}):j!==null&&h.push({vehicleSpec:m,reason:q(d?"live.vehicle_plug_in_cheap":"live.vehicle_plug_in",t,{level:j}),color:d?"green":"amber",lockId:null})}if(h.length===0)return null;let p=h[0],g=h.length===1;return{name:g?p.vehicleSpec.name:q("live.vehicles_attention_count",t,{count:h.length}),subtitle:g?p.reason:h.map(m=>m.reason).join(" \xB7 "),icon:p.vehicleSpec.icon||"mdi:car-electric",color:p.color,isActive:!0,tapAction:{type:"navigate",navigationPath:g?`vehicle_${p.vehicleSpec.slug}`:"vehicles"},holdAction:g&&p.lockId?{type:"service",performAction:"lock.lock",target:{entity_id:p.lockId}}:void 0}}if(a==="vehicle_preheat"){let o=e.weather_entity,s=Number(e.temp_threshold??5),l=o?r.states[o]:null,d=Number(l?.attributes?.temperature);if(!l||Number.isNaN(d)||d>=s)return null;let c=(L,M)=>{let $=String(L||"").match(/^(\d{1,2}):(\d{2})$/);return $?Number($[1])*60+Number($[2]):M},u=new Date,h=u.getHours()*60+u.getMinutes(),p=c(e.morning_start,5*60+30),g=c(e.morning_end,9*60+30),m=h>=p&&h<=g,b=Number(e.calendar_window_minutes??90)*60*1e3,f=(e.calendar_entities||[]).filter(L=>Me(r,L,n)),_=u.getTime(),v=null,x=1/0;for(let L of f){let M=r.states[L];if(!M||M.attributes?.all_day===!0)continue;let $=String(M.attributes?.start_time||"");if(!$||$.length<=10)continue;let P=new Date($).getTime();if(!Number.isNaN(P)&&P>=_&&P-_<=b&&P<x){x=P;let B=new Date(P);v=`${String(B.getHours()).padStart(2,"0")}:${String(B.getMinutes()).padStart(2,"0")}`}}if(!m&&!v)return null;let w=Number(e.preheat_cooldown_minutes??15),k=(Array.isArray(e.vehicles)?e.vehicles:[]).filter(L=>{if(!!!(L.climate&&Me(r,L.climate,n)||L.preheat_button&&Me(r,L.preheat_button,n)))return!1;let $=L.climate?r.states[L.climate]?.state:null;return $&&!["off","unavailable","unknown"].includes($)||L.hvac_binary&&r.states[L.hvac_binary]?.state==="on"||L.preheat_button&&vl(r.states[L.preheat_button]?.state,w)?!1:L.location&&r.states[L.location]?r.states[L.location].state==="home":!0});if(k.length===0)return null;let T=l.attributes?.temperature_unit||"\xB0C",E=`${Number(d.toFixed(1))} ${T}`,A;if(k.length===1){let L=k[0];L.preheat_button&&r.states[L.preheat_button]?A={type:"service",performAction:"button.press",target:{entity_id:L.preheat_button},toastMessage:q("toast.preheat_sent",t,{name:L.name})}:A={type:"service",performAction:"climate.turn_on",target:{entity_id:L.climate},toastMessage:q("toast.preheat_sent",t,{name:L.name})}}else A={type:"navigate",navigationPath:e.navigation_path||"#vehicle-preheat"};return{name:k.length===1?`${q("live.preheat_vehicle",t)} \xB7 ${k[0].name}`:q("live.preheat_vehicle",t),subtitle:v?q("live.preheat_before_event",t,{temp:E,time:v}):q("live.preheat_outside",t,{temp:E}),icon:"mdi:car-defrost-front",color:"blue",isActive:!0,tapAction:A,holdAction:{type:"navigate",navigationPath:"vehicles"}}}if(a==="calendar"){let o=(e.entities||[]).filter(g=>Me(r,g,n));if(o.length===0)return null;this._ensureCalendarEventsFresh(o);let s=Date.now(),l=new Date(s),d=new Date(l.getFullYear(),l.getMonth(),l.getDate(),0,0,0,0).getTime(),c=d+864e5,u=18*60*60*1e3,h=Array.isArray(this._calendarEventsCache?.events)?this._calendarEventsCache.events:null,p=null;if(h!==null){let g=[],m=[],b=[],f=[];for(let x of h)if(x.isAllDay)x.startMs<=d&&x.endMs>d?b.push(x):x.startMs>=c&&x.startMs-s<=u&&f.push(x);else{if(x.endMs<=s)continue;x.startMs<=s&&x.endMs>s?g.push(x):x.startMs>s&&x.startMs<c?m.push(x):x.startMs>=c&&x.startMs-s<=u&&f.push(x)}g.sort((x,w)=>x.endMs-w.endMs||x.startMs-w.startMs),m.sort((x,w)=>x.startMs-w.startMs),f.sort((x,w)=>(x.isAllDay===w.isAllDay?0:x.isAllDay?1:-1)||x.startMs-w.startMs);let _=g.length+m.length+b.length,v=_>1?` \xB7 ${q("live.calendar_more_today",t,{count:_-1})}`:"";if(g.length>0)p={message:g[0].summary,subtitle:`${q("live.calendar_now",t)}${v}`,isActive:!0};else if(m.length>0){let x=m[0],w=hi(x.startRaw);p={message:x.summary,subtitle:`${w}${v}`,isActive:!1}}else if(b.length>0)p={message:b[0].summary,subtitle:`${q("live.calendar_all_day",t)}${v}`,isActive:!0};else if(f.length>0){let x=f[0],w=x.isAllDay?q("live.calendar_tomorrow_all_day",t):q("live.calendar_tomorrow",t,{time:hi(x.startRaw)});p={message:x.summary,subtitle:w,isActive:!1}}}else{let g=null,m=null,b=null;for(let f of o){let _=r.states[f];if(!_)continue;let v=_.attributes?.message,x=_.attributes?.start_time,w=_.attributes?.all_day===!0;if(_.state==="on"&&v){w?m||(m={message:v,subtitle:q("live.calendar_all_day",t),isActive:!0}):g||(g={message:v,subtitle:q("live.calendar_now",t),isActive:!0});continue}if(v&&x){let y=this._parseCalendarBoundary(x),k=y.timestampMs;if(!Number.isNaN(k)&&k>=s&&k-s<=u&&(!b||k<b.startMs)){let T=k>=c,E=w||y.isAllDay,A=T?E?q("live.calendar_tomorrow_all_day",t):q("live.calendar_tomorrow",t,{time:hi(x)}):E?q("live.calendar_all_day",t):hi(x);b={message:v,subtitle:A,startMs:k,isActive:!1}}}}p=g||(b&&b.startMs<c?b:null)||m||b}return p?{name:p.message,subtitle:p.subtitle||q("live.calendar",t),icon:"mdi:calendar-clock",color:"indigo",isActive:p.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"calendar"}}:null}if(a==="security_perimeter"){let o=(e.entities||[]).filter(d=>Me(r,d,n));if(o.length===0)return null;let s=o.filter(d=>{let c=r.states[d]?.state;return c==="on"||c==="unlocked"||c==="open"}),l=s.length>0;return{name:e.name||q("live.perimeter",t),subtitle:l?q("live.perimeter_open",t,{count:s.length}):q("live.perimeter_clear",t),icon:l?"mdi:shield-alert":"mdi:shield-check",color:l?"red":"green",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="security_presence"){let o=(e.entities||[]).filter(d=>Me(r,d,n));if(o.length===0)return null;let s=o.filter(d=>r.states[d]?.state==="on"),l=s.length>0;return{name:e.name||q("live.presence",t),subtitle:l?q("live.presence_active",t,{count:s.length}):q("live.presence_quiet",t),icon:l?"mdi:motion-sensor":"mdi:motion-sensor-off",color:l?"amber":"neutral",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="indoor_air"){let o=(e.entities||[]).filter(p=>Me(r,p,n));if(o.length===0)return null;let s=Number(e.pm25_threshold??25),l=Number(e.co2_threshold??1e3),d=Number(e.humidity_threshold??72),c=(e.fan_entities||[]).filter(p=>Me(r,p,n)),u=null;for(let p of o){let g=r.states[p],m=Number(g?.state);if(Number.isNaN(m))continue;let b=String(g.attributes?.device_class||"").toLowerCase(),f=0,_="",v="mdi:air-filter",x="orange";if(b==="pm25"&&m>=s?(f=3+m/s,_=q("live.high_pm25",t,{value:Math.round(m)}),v="mdi:air-filter",x=m>=s*2?"red":"orange"):b==="carbon_dioxide"&&m>=l?(f=3+m/l,_=q("live.high_co2",t,{value:Math.round(m)}),v="mdi:molecule-co2",x=m>=l*1.5?"red":"orange"):b==="aqi"&&m>=100?(f=3+m/100,_=q("live.high_aqi",t,{value:Math.round(m)}),v="mdi:air-filter",x=m>=150?"red":"orange"):b==="humidity"&&m>=d&&(f=1+m/d,_=q("live.high_humidity",t,{value:Math.round(m)}),v="mdi:water-percent-alert",x=m>=d+10?"orange":"blue"),f>0&&(!u||f>u.severity)){let w=r.entities?.[p],y=Oi(r,w),k=y&&r.areas?.[y]?.name||"";u={sensorId:p,areaId:y,name:k||g.attributes?.friendly_name||q("live.indoor_air",t),subtitle:_,icon:v,color:x,severity:f}}}if(!u)return null;let h=null;return u.areaId&&(h=c.find(p=>Oi(r,r.entities?.[p])===u.areaId&&r.states[p]?.state==="off")||null),{name:u.name,subtitle:u.subtitle,icon:u.icon,color:u.color,isActive:!0,tapAction:u.areaId?{type:"navigate",navigationPath:`room_${u.areaId}`}:{type:"more-info",entityId:u.sensorId},holdAction:h?{type:"service",performAction:"fan.turn_on",target:{entity_id:h},toastMessage:q("toast.turned_on",t,{name:r.states[h]?.attributes?.friendly_name||h})}:{type:"more-info",entityId:u.sensorId}}}if(a==="active_appliances"){let o=(e.entities||[]).filter(u=>Me(r,u,n));if(o.length===0)return null;let s=[];for(let u of o){let h=u.split(".")[0],p=r.states[u],g=String(p?.state||"").toLowerCase();if(!(h==="fan"&&g==="on"||h==="vacuum"&&["cleaning","returning"].includes(g)||h==="lawn_mower"&&["mowing","returning"].includes(g)))continue;let b=r.entities?.[u],f=Oi(r,b),_="live.appliance_running";g==="cleaning"?_="live.appliance_cleaning":g==="mowing"?_="live.appliance_mowing":g==="returning"&&(_="live.appliance_returning");let v="mdi:air-purifier";h==="vacuum"?v="mdi:robot-vacuum":h==="lawn_mower"&&(v="mdi:robot-mower"),s.push({entityId:u,domain:h,areaId:f,name:p.attributes?.friendly_name||u,icon:p.attributes?.icon||v,subtitle:q(_,t)})}if(s.length===0)return null;let l=s[0],d=s.length===1,c;return d&&(c={type:"service",performAction:l.domain==="fan"?"fan.turn_off":l.domain==="vacuum"?"vacuum.return_to_base":"lawn_mower.dock",target:{entity_id:l.entityId},toastMessage:q("toast.turned_off",t,{name:l.name})}),{name:d?l.name:q("live.appliances",t),subtitle:d?l.subtitle:q("live.appliances_active_count",t,{count:s.length}),icon:l.icon,color:"teal",isActive:!0,tapAction:d&&l.areaId?{type:"navigate",navigationPath:`room_${l.areaId}`}:d?{type:"more-info",entityId:l.entityId}:{type:"navigate",navigationPath:"climate"},holdAction:c}}if(a==="system_attention"){let o=Number(e.low_battery_threshold??20),s=e.show_updates!==!1,l=e.show_unavailable!==!1,d=new Set(e.excluded_devices||[]),c=new Set(e.excluded_areas||[]),u=new Set(e.excluded_labels||[]),h=0,p=100,g=0,m=0,b=!1;for(let[v,x]of Object.entries(r.states||{})){if(n.has(v))continue;let w=r.entities?.[v];if(w&&(w.hidden===!0||w.hidden_by!=null||w.disabled_by!=null))continue;let y=Hi(r,w?.device_id);if(y.some(A=>A.disabled_by!=null||d.has(A.id)))continue;let k=w?.area_id||y.find(A=>A.area_id)?.area_id||null;if(k&&c.has(k)||u.size>0&&[...Array.isArray(w?.labels)?w.labels:[],...y.flatMap(L=>Array.isArray(L.labels)?L.labels:[])].some(L=>u.has(L)))continue;let T=x?.state,E=x?.attributes?.device_class;if(l&&T==="unavailable"&&(m+=1),s&&v.startsWith("update.")&&T==="on"&&(g+=1),v.startsWith("sensor.")&&E==="battery"){let A=Number(T);!Number.isNaN(A)&&A<=o&&(h+=1,A<p&&(p=Math.round(A)))}else v.startsWith("binary_sensor.")&&E==="battery"&&T==="on"&&(h+=1,p=Math.min(p,o));v.startsWith("sensor.")&&v.includes("backup")&&v.includes("manager_state")&&T==="error"&&(b=!0)}let f=(h>0?1:0)+(g>0?1:0)+(m>0?1:0)+(b?1:0);if(f===0)return null;if(f===1)return h>0?{name:q("live.low_battery",t),subtitle:h===1?q("live.low_battery_single",t,{level:p}):q("live.low_battery_multi",t,{count:h,level:p}),icon:"mdi:battery-alert",color:"red",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_batteries"},holdAction:{type:"navigate",navigationPath:"system"}}:g>0?{name:q("live.updates",t),subtitle:q("live.updates_ready",t,{count:g}),icon:"mdi:update",color:"blue",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_updates"},holdAction:{type:"navigate",navigationPath:"system"}}:m>0?{name:q("live.unavailable",t),subtitle:q("live.unavailable_count",t,{count:m}),icon:"mdi:cloud-off-outline",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_unavailable"},holdAction:{type:"navigate",navigationPath:"system"}}:{name:q("live.backup_issue",t),subtitle:q("live.backup_error",t),icon:"mdi:cloud-alert-outline",color:"red",isActive:!0,tapAction:{type:"navigate",navigationPath:"/config/backup"}};let _=h+g+m+(b?1:0);return{name:q("live.system",t),subtitle:q("live.system_attention_count",t,{count:_}),icon:"mdi:alert-circle-outline",color:h>0||b?"red":"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:"system"}}}if(a==="alerts"){let s=(e.entities||[]).filter(u=>Me(r,u,n)).filter(u=>r.states[u]?.state==="on");if(s.length===0)return null;let l=s.length===1?s[0]:null,d=q("live.alert",t),c=q("live.alerts_count",t,{count:s.length});if(l){let u=r.entities?.[l],h=Hi(r,u?.device_id),p=u?.area_id||h.find(b=>b.area_id)?.area_id||null,g=p&&r.areas?.[p]?.name?r.areas[p].name:"",m=r.states[l]?.attributes?.friendly_name||q("live.alert",t);d=m,g&&!m.toLowerCase().includes(g.toLowerCase())&&(c=g)}return{name:d,subtitle:c,icon:"mdi:alert-circle",color:"red",isActive:!0,tapAction:l?{type:"more-info",entityId:l}:{type:"navigate",navigationPath:e.navigation_path||"security"}}}if(a==="weather_alerts"){let o=Ii(r,{home_weather_entity:e.home_weather_entity||null,locations:e.locations||[],home_alert_min_level:e.min_level||"yellow",excluded_entities:e.excluded_entities||this._config.excluded_entities||[],excluded_labels:e.excluded_labels||[],vehicle_label:e.vehicle_label||"vehicle"});if(o.warnings.length===0)return null;let s=o.warnings[0],l=zt(o.highestLevel),d=q(`live.weather_level_${o.highestLevel}`,t),c=s.regionName||s.locationName||"",u=q("live.weather_alert",t),h="";if(o.warnings.length===1)u=s.event||s.headline||u,h=[c,d].filter(Boolean).join(" \xB7 ");else{let p=q("live.weather_alerts_count",t,{count:o.warnings.length});h=[c,p].filter(Boolean).join(" \xB7 ")}return{name:u,subtitle:h,icon:Li(s.type,o.highestLevel),color:l.launcherColor,isActive:!0,tapAction:{type:"navigate_weather",navigationPath:e.navigation_path||"#weather",weatherEntityId:o.targetLocationEntityId},holdAction:{type:"navigate_weather",navigationPath:e.hold_navigation_path||"weather",weatherEntityId:o.targetLocationEntityId}}}return null}_resolveItems(){let e=Array.isArray(this._config.items)?this._config.items:[],t=this._hass,n=Gn(this._config,t),r=new Set(this._config.excluded_entities||[]),a=[];for(let o=0;o<e.length;o+=1){let s=e[o];if(!s)continue;if(typeof s=="object"&&s.kind){let v=this._resolveDynamicItem(s,n,r);v&&a.push({index:a.length,itemKey:`${s.kind}:${s.entity||o}`,...v});continue}let l=typeof s=="string"?{entity:s}:{...s||{}},d=l.entity||null;if(d&&t?.states&&!Me(t,d,r))continue;let c=d?t?.states?.[d]:null,u=d?d.split(".")[0]:"",h=l.name||c?.attributes?.friendly_name||d||`Action ${o+1}`,p=l.icon||c?.attributes?.icon||_l(u),g=!!(c&&(c.state==="on"||c.state==="playing"||c.state==="open"||l.active_state&&c.state===l.active_state)),m=u==="scene"?"purple":u==="light"?"amber":"primary",b=l.color||m,f;l.navigation_path?f={type:"navigate",navigationPath:l.navigation_path}:l.perform_action?f={type:"service",performAction:l.perform_action,target:l.target||null,data:l.data||null}:l.select_option&&d?f={type:"service",performAction:`${u}.select_option`,target:{entity_id:d},data:{option:l.select_option}}:d&&(f={type:"entity_default",entityId:d,domain:u,label:h});let _;l.hold_navigation_path?_={type:"navigate",navigationPath:l.hold_navigation_path}:l.hold_perform_action?_={type:"service",performAction:l.hold_perform_action,target:l.hold_target||null,data:l.hold_data||null}:d&&(_={type:"more-info",entityId:d}),a.push({index:a.length,itemKey:d||l.navigation_path||`static:${o}`,entityId:d,domain:u,name:h,subtitle:l.subtitle||"",icon:p,color:b,isActive:g,tapAction:f,holdAction:_})}return a}_computeSignature(){let e=Gn(this._config,this._hass),n=this._resolveItems().map(r=>`${r.index}:${r.name}:${r.subtitle||""}:${r.color}:${r.icon}:${r.isActive?1:0}`).join("|");return`${e}#${this._config.layout}#${this._config.card_surface?1:0}#${n}`}_runAction(e,t="light"){if(e){if(yl(t),e.type==="navigate"){ya(e.navigationPath);return}if(e.type==="navigate_weather"){e.weatherEntityId&&Ci(e.weatherEntityId,{targetMode:"any",ttlMs:5e3}),ya(e.navigationPath);return}if(e.type==="more-info"){wl(this,e.entityId);return}if(this._hass){if(e.type==="pause_all_media"){let n=e.entityIds||[],r=[],a=[];for(let o of n){let s=this._hass.states?.[o];s?.attributes?.device_class==="tv"&&s.state==="on"?r.push(o):a.push(o)}a.length>0&&this._hass.callService("media_player","media_pause",{entity_id:a}),r.length>0&&this._hass.callService("media_player","turn_off",{entity_id:r});return}if(e.type==="service"&&e.performAction){let[n,r]=String(e.performAction).split(".");n&&r&&(this._hass.callService(n,r,{...e.target?e.target:{},...e.data?e.data:{}}),e.toastMessage&&ji(this,e.toastMessage,4e3));return}if(e.type==="entity_default"&&e.entityId){let n=e.domain,r=Gn(this._config,this._hass),a=e.label||this._hass.states?.[e.entityId]?.attributes?.friendly_name||e.entityId;n==="scene"?(this._hass.callService("scene","turn_on",{entity_id:e.entityId}),ji(this,q("toast.action_sent",r,{name:a}),3e3)):n==="script"?(this._hass.callService("script","turn_on",{entity_id:e.entityId}),ji(this,q("toast.action_sent",r,{name:a}),3e3)):n==="button"?(this._hass.callService("button","press",{entity_id:e.entityId}),ji(this,q("toast.action_sent",r,{name:a}),3e3)):this._hass.callService("homeassistant","toggle",{entity_id:e.entityId})}}}}_bindInteractionHandlers(e){this.shadowRoot.querySelectorAll("[data-item-index]").forEach(t=>{let n=Number(t.getAttribute("data-item-index")),r=e[n];if(!r)return;let a=null,o=!1,s=0,l=0,d=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};t.addEventListener("pointerdown",c=>{c.button!==0||!r.holdAction||(o=!1,s=c.clientX,l=c.clientY,d(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,o=!0,this._runAction(r.holdAction,"medium")},520))}),t.addEventListener("pointermove",c=>{this._holdTimerId!==null&&(Math.abs(c.clientX-s)>10||Math.abs(c.clientY-l)>10)&&d()}),t.addEventListener("pointerup",d),t.addEventListener("pointercancel",d),t.addEventListener("pointerleave",d),t.addEventListener("contextmenu",c=>{r.holdAction&&c.preventDefault()}),t.addEventListener("click",c=>{if(o){c.preventDefault(),c.stopPropagation(),o=!1;return}this._runAction(r.tapAction,"light")})})}_render(){if(!this.shadowRoot)return;let e=this.isConnected?this.getBoundingClientRect().height:0,t=this._prevItemKeys,n=this._resolveItems(),r=this._config.layout==="grid",a=this._config.card_surface===!0;if(this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this.style.transition="",this.style.height="",this.style.overflow="",n.length===0){this._prevItemKeys=new Set,this.style.display="none",this.shadowRoot.innerHTML="";return}this.style.display="block";let o=this._connectedAtMs>0&&Date.now()-this._connectedAtMs>1e3,s=n.map(h=>{let p=ba[h.color]||ba.primary,g=h.isActive?`background: ${p.activeBg}; border-color: ${p.activeBorder};`:"",m=`color: ${p.fg};`,f=o&&t.size>0&&h.itemKey&&!t.has(h.itemKey)?"tile-enter":"";if(r){let _=`background: ${p.iconBg}; color: ${p.fg};`,v=h.subtitle?`<span class="grid-subtitle">${ti(h.subtitle)}</span>`:"";return`
            <button
              type="button"
              class="launcher-tile ${h.isActive?"active":""} ${f}"
              data-item-index="${h.index}"
              style="${g}"
              aria-pressed="${h.isActive?"true":"false"}"
            >
              <span class="tile-icon-badge" style="${_}">
                <ha-icon icon="${ti(h.icon)}"></ha-icon>
              </span>
              <span class="tile-text">
                <span class="grid-title">${ti(h.name)}</span>
                ${v}
              </span>
            </button>
          `}return`
          <button
            type="button"
            class="launcher-pill ${h.isActive?"active":""} ${f}"
            data-item-index="${h.index}"
            style="${g}"
            aria-pressed="${h.isActive?"true":"false"}"
          >
            <ha-icon icon="${ti(h.icon)}" style="${m}"></ha-icon>
            <span class="pill-label">${ti(h.name)}</span>
          </button>
        `}).join("");this._prevItemKeys=new Set(n.map(h=>h.itemKey).filter(Boolean));let l=this._config.title?`<div class="launcher-title">${ti(this._config.title)}</div>`:"",d=r?"launcher-grid":`pill-strip ${this._config.wrap_on_desktop!==!1?"wrap-desktop":""}`,c=`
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
    `;let u=this.shadowRoot.querySelector(".pill-strip");if(u){let h=()=>{let p=u.scrollLeft>4,g=u.scrollLeft+u.clientWidth<u.scrollWidth-4;u.classList.toggle("has-more-left",p),u.classList.toggle("has-more-right",g)};u.addEventListener("scroll",h,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(h).observe(u),window.requestAnimationFrame(h)}if(this._bindInteractionHandlers(n),o&&e>0&&this.isConnected){let h=this.getBoundingClientRect().height;h>0&&Math.abs(h-e)>4&&(this.style.height=`${e}px`,this.style.overflow="hidden",this.offsetHeight,this.style.transition="height 260ms cubic-bezier(0.2, 0, 0, 1)",this.style.height=`${h}px`,this._heightAnimTimerId=window.setTimeout(()=>{this._heightAnimTimerId=null,this.style.transition="",this.style.height="",this.style.overflow=""},280))}}};customElements.get("mj-quick-launcher-card")||customElements.define("mj-quick-launcher-card",Kn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-quick-launcher-card")||window.customCards.push({type:"mj-quick-launcher-card",name:"MJ Quick launcher",description:"Native-look frameless quick launcher pills and dynamic live status grid.",preview:!0});var Yn={en:{"card.name":"MJ Scene card","card.description":"Native scene card with live extracted light-color gradient and palette dots.","meta.lights_count":"{count} lights","meta.activated":"Activated","toast.activated":"Scene activated: {name}","editor.entity":"Scene entity","editor.name":"Name (optional)","editor.subtitle":"Subtitle (optional)","editor.icon":"Icon (optional)"},da:{"card.name":"MJ Scenekort","card.description":"Scenekort i native stil med automatisk farvegradient og farvepalet fra scenens lys.","meta.lights_count":"{count} lys","meta.activated":"Aktiveret","toast.activated":"Scene aktiveret: {name}","editor.entity":"Scene-entitet","editor.name":"Navn (valgfrit)","editor.subtitle":"Undertitel (valgfrit)","editor.icon":"Ikon (valgfrit)"}},mi=new Map,Bi=new Map,pi=[[156,39,176],[92,107,192]];function Xn(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Fi(i,e="en",t={}){let r=(Yn[e]||Yn.en)[i]??Yn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Qn(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function _a(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function kl(i){let e=Math.max(1500,Math.min(8e3,Number(i)||3e3))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[Math.round(Math.max(0,Math.min(255,t))),Math.round(Math.max(0,Math.min(255,n))),Math.round(Math.max(0,Math.min(255,r)))]}function Sl(i,e){let t=(Number(i)%360+360)%360,n=Math.max(0,Math.min(100,Number(e)))/100,r=1,a=r*n,o=a*(1-Math.abs(t/60%2-1)),s=r-a,l=0,d=0,c=0;return t<60?[l,d,c]=[a,o,0]:t<120?[l,d,c]=[o,a,0]:t<180?[l,d,c]=[0,a,o]:t<240?[l,d,c]=[0,o,a]:t<300?[l,d,c]=[o,0,a]:[l,d,c]=[a,0,o],[Math.round((l+s)*255),Math.round((d+s)*255),Math.round((c+s)*255)]}function va(i){if(!i||i.state!=="on")return null;let e=i.rgb_color;if(Array.isArray(e)&&e.length===3)return[Number(e[0]),Number(e[1]),Number(e[2])];let t=i.hs_color;if(Array.isArray(t)&&t.length===2)return Sl(t[0],t[1]);let n=i.color_temp_kelvin;return n!=null&&!Number.isNaN(Number(n))?kl(n):[255,193,7]}function wa(i){return Math.max(i[0],i[1],i[2])-Math.min(i[0],i[1],i[2])}function $l(i,e){return Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2])}function xa(i,e=4){let t=[...i].sort((r,a)=>wa(a)-wa(r)),n=[];for(let r of t)if(!n.some(a=>$l(a,r)<46)&&(n.push(r),n.length>=e))break;return n}function et(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function El(i){let e=i&&i.length>0?i:pi;return e.length===1?`radial-gradient(circle at 18% 20%, ${et(e[0],.28)} 0%, ${et(e[0],.08)} 60%, transparent 100%)`:e.length===2?[`radial-gradient(circle at 12% 18%, ${et(e[0],.3)} 0%, transparent 65%)`,`radial-gradient(circle at 88% 82%, ${et(e[1],.28)} 0%, transparent 65%)`,`linear-gradient(135deg, ${et(e[0],.14)} 0%, ${et(e[1],.14)} 100%)`].join(", "):e.length===3?[`radial-gradient(circle at 12% 18%, ${et(e[0],.3)} 0%, transparent 58%)`,`radial-gradient(circle at 88% 22%, ${et(e[1],.26)} 0%, transparent 58%)`,`radial-gradient(circle at 52% 92%, ${et(e[2],.26)} 0%, transparent 62%)`].join(", "):[`radial-gradient(circle at 10% 15%, ${et(e[0],.3)} 0%, transparent 54%)`,`radial-gradient(circle at 90% 15%, ${et(e[1],.28)} 0%, transparent 54%)`,`radial-gradient(circle at 88% 90%, ${et(e[2],.26)} 0%, transparent 54%)`,`radial-gradient(circle at 12% 90%, ${et(e[3],.26)} 0%, transparent 54%)`].join(", ")}function Tl(i){if(mi.has(i))return mi.get(i);try{let e=window.localStorage.getItem(`mj_scene_palette_v1:${i}`);if(e){let t=JSON.parse(e);if(t&&Array.isArray(t.colors))return mi.set(i,t),t}}catch{}return null}function Al(i,e){mi.set(i,e);try{window.localStorage.setItem(`mj_scene_palette_v1:${i}`,JSON.stringify(e))}catch{}}var Jn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._palette=null,this._onLightsCount=null,this._activatedFlash=!1,this._flashTimer=null,this._holdTimerId=null,this._lastRenderSignature=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._flashTimer!==null&&(window.clearTimeout(this._flashTimer),this._flashTimer=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:["scene","script"]}}},{name:"name",selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{name:"icon",selector:{icon:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Fi(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("scene."))||"",name:"",subtitle:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-scene-card");this._config={name:"",subtitle:"",icon:"",colors:null,...e},this._palette=null,this._onLightsCount=null,this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;this._ensurePaletteLoaded();let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 1}getGridOptions(){return{columns:6,min_columns:4}}async _ensurePaletteLoaded(){let e=this._hass,t=this._config.entity,n=e?.states?.[t];if(!n)return;if(Array.isArray(this._config.colors)&&this._config.colors.length>0){this._palette=this._config.colors;return}let r=n.attributes?.id;if(!r||!t.startsWith("scene.")||typeof e.callApi!="function")return;let a=n.last_updated||n.state||"0",o=`${r}:${a}`,s=Tl(o);if(s){(this._palette!==s.colors||this._onLightsCount!==s.onCount)&&(this._palette=s.colors,this._onLightsCount=s.onCount,this._lastRenderSignature="",this._render());return}if(Bi.has(o)){let c=await Bi.get(o);c&&(this._palette=c.colors,this._onLightsCount=c.onCount,this._lastRenderSignature="",this._render());return}let l=(async()=>{try{let u=(await e.callApi("GET",`config/scene/config/${r}`))?.entities||{},h=[],p=0;for(let[b,f]of Object.entries(u))if(b.startsWith("light.")&&f?.state==="on"){p+=1;let _=va(f);_&&h.push(_)}let g=xa(h,4),m={colors:g.length>0?g:pi,onCount:p};return Al(o,m),m}catch{let c={colors:pi,onCount:null};return mi.set(o,c),c}finally{Bi.delete(o)}})();Bi.set(o,l);let d=await l;d&&(this._palette=d.colors,this._onLightsCount=d.onCount,this._lastRenderSignature="",this._render())}_resolvePaletteFallback(){if(this._palette&&this._palette.length>0)return this._palette;let e=this._hass?.states?.[this._config.entity],t=Array.isArray(e?.attributes?.entity_id)?e.attributes.entity_id:[],n=[];for(let a of t){if(!a.startsWith("light."))continue;let o=this._hass?.states?.[a];if(o?.state==="on"){let s=va({state:"on",rgb_color:o.attributes?.rgb_color,hs_color:o.attributes?.hs_color,color_temp_kelvin:o.attributes?.color_temp_kelvin});s&&n.push(s)}}let r=xa(n,4);return r.length>0?r:pi}_computeSignature(){let e=Xn(this._config,this._hass),t=this._hass?.states?.[this._config.entity],n=(this._palette||[]).map(r=>r.join(",")).join("|");return`${e}|${t?.attributes?.friendly_name||""}|${t?.attributes?.icon||""}|${n}|${this._onLightsCount}|${this._activatedFlash?1:0}`}_activateScene(){if(!this._hass||!this._config.entity)return;_a("light");let e=this._config.entity.split(".")[0];this._hass.callService(e==="script"?"script":"scene","turn_on",{entity_id:this._config.entity});let t=Xn(this._config,this._hass),n=this._config.name||this._hass.states?.[this._config.entity]?.attributes?.friendly_name||this._config.entity;this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Fi("toast.activated",t,{name:n}),duration:3e3},bubbles:!0,composed:!0})),this._activatedFlash=!0,this._lastRenderSignature="",this._render(),this._flashTimer!==null&&window.clearTimeout(this._flashTimer),this._flashTimer=window.setTimeout(()=>{this._flashTimer=null,this._activatedFlash=!1,this._lastRenderSignature="",this._render()},1400)}_openMoreInfo(){_a("medium"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot)return;let e=Xn(this._config,this._hass),t=this._hass?.states?.[this._config.entity]||null,n=this._config.name||t?.attributes?.friendly_name||this._config.entity,r=this._config.icon||t?.attributes?.icon||(this._config.entity.startsWith("script.")?"mdi:play-circle-outline":"mdi:palette-outline"),a=this._resolvePaletteFallback(),o=a[0]||pi[0],s=El(a),l=et(o,this._activatedFlash?.65:.34),d=this._config.subtitle||"";this._activatedFlash?d=Fi("meta.activated",e):!d&&this._onLightsCount!==null&&this._onLightsCount>0&&(d=Fi("meta.lights_count",e,{count:this._onLightsCount}));let c=a.slice(0,4).map(f=>`<span class="swatch-dot" style="background: rgb(${f[0]}, ${f[1]}, ${f[2]}); box-shadow: 0 0 6px ${et(f,.55)};"></span>`).join("");this.shadowRoot.innerHTML=`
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
            <ha-icon icon="${Qn(r)}"></ha-icon>
          </span>
          <span class="swatch-row" aria-hidden="true">${c}</span>
        </div>
        <div class="text-block">
          <span class="scene-name">${Qn(n)}</span>
          ${d?`<span class="scene-subtitle">${Qn(d)}</span>`:""}
        </div>
      </ha-card>
    `;let u=this.shadowRoot.getElementById("scene-surface");if(!u)return;let h=null,p=!1,g=0,m=0,b=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};u.addEventListener("pointerdown",f=>{f.button===0&&(p=!1,g=f.clientX,m=f.clientY,b(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,p=!0,this._openMoreInfo()},520))}),u.addEventListener("pointermove",f=>{h!==null&&(Math.abs(f.clientX-g)>10||Math.abs(f.clientY-m)>10)&&b()}),u.addEventListener("pointerup",b),u.addEventListener("pointercancel",b),u.addEventListener("pointerleave",b),u.addEventListener("contextmenu",f=>f.preventDefault()),u.addEventListener("click",f=>{if(p){f.preventDefault(),f.stopPropagation(),p=!1;return}this._activateScene()})}};customElements.get("mj-scene-card")||customElements.define("mj-scene-card",Jn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-scene-card")||window.customCards.push({type:"mj-scene-card",name:"MJ Scene card",description:"Native scene card with live extracted light-color gradient background and palette dots.",preview:!0});var Zn={en:{"card.name":"MJ Sensors card","card.description":"Filterable sensor directory embedding native HA tile cards with trend graphs and device names.","filter.all":"All","filter.temperature":"Temperature","filter.illuminance":"Illuminance","filter.humidity":"Humidity","filter.air_quality":"Air quality","filter.power_energy":"Power & energy","filter.battery":"Battery","filter.other":"Other","sort.by_area":"By area","sort.by_value":"Highest first","group.other_areas":"Other sensors","empty.no_sensors":"No sensors match this filter","search.placeholder":"Search sensors...","search.toggle":"Search sensors","search.clear":"Clear search","editor.show_filters":"Show device class filters","editor.include_vehicles":"Include vehicle sensors"},da:{"card.name":"MJ Sensorkort","card.description":"Filtrerbar sensoroversigt med \xE6gte HA tile-kort, trend-grafer og enhedsnavne.","filter.all":"Alle","filter.temperature":"Temperatur","filter.illuminance":"Lysniveau","filter.humidity":"Fugtighed","filter.air_quality":"Luftkvalitet","filter.power_energy":"Str\xF8m & energi","filter.battery":"Batteri","filter.other":"\xD8vrige","sort.by_area":"Efter rum","sort.by_value":"H\xF8jest f\xF8rst","group.other_areas":"\xD8vrige sensorer","empty.no_sensors":"Ingen sensorer matcher dette filter","search.placeholder":"S\xF8g i sensorer...","search.toggle":"S\xF8g i sensorer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis device class-filtre","editor.include_vehicles":"Medtag bilsensorer"}},Cl=["all","temperature","illuminance","humidity","air_quality","power_energy","battery","other"],Ml=new Set(["aqi","pm25","pm10","carbon_dioxide","carbon_monoxide","volatile_organic_compounds","volatile_organic_compounds_parts","nitrogen_dioxide","ozone"]),Ll=new Set(["power","energy","current","voltage","apparent_power","reactive_power","monetary"]),ir={temperature:{haColor:"red",icon:"mdi:thermometer",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.14)"},illuminance:{haColor:"purple",icon:"mdi:brightness-6",color:"var(--purple-color, #ab47bc)",bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)"},humidity:{haColor:"light-blue",icon:"mdi:water-percent",color:"var(--info-color, #03a9f4)",bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.14)"},air_quality:{haColor:"teal",icon:"mdi:air-filter",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"},power_energy:{haColor:"amber",icon:"mdi:flash",color:"var(--state-light-active-color, #ffc107)",bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)"},battery:{haColor:"green",icon:"mdi:battery",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"},other:{haColor:"primary",icon:"mdi:eye-outline",color:"var(--primary-color, #03a9f4)",bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)"}},ka="mj_sensors_filter_v1",Sa="mj_sensors_sort_v1",er=null;function $a(){if(!er)if(typeof window.loadCardHelpers=="function")er=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return er}function Il(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function gi(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Et(i,e="en"){return(Zn[e]||Zn.en)[i]??Zn.en[i]??i}function He(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function tr(i,e){let t=String(i||"").trim();if(!e||!t)return t;if(t.toLowerCase().startsWith(e.toLowerCase())){let n=t.slice(e.length).replace(/^[\s\-–:]+/,"").trim();if(n)return n.charAt(0).toUpperCase()+n.slice(1)}return t}function Nl(i){let e=String(i||"").toLowerCase();return e==="temperature"?"temperature":e==="illuminance"?"illuminance":e==="humidity"?"humidity":Ml.has(e)?"air_quality":Ll.has(e)?"power_energy":e==="battery"?"battery":"other"}function Rl(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Pl(i){return i===null?ir.battery:i<=20?{haColor:"red",icon:"mdi:battery-alert",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"}:i<=45?{haColor:"amber",icon:"mdi:battery-medium",color:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"}:{haColor:"green",icon:"mdi:battery-high",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"}}function Dl(i,e="en"){let t=new Date(i);if(Number.isNaN(t.getTime()))return i;let n=String(t.getHours()).padStart(2,"0"),r=String(t.getMinutes()).padStart(2,"0"),a=`${n}:${r}`,o=new Date,s=new Date(o.getFullYear(),o.getMonth(),o.getDate()).getTime(),l=new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),d=Math.round((l-s)/864e5);if(d===0)return a;if(d===-1)return e==="da"?`I g\xE5r ${a}`:`Yesterday ${a}`;if(d===1)return e==="da"?`I morgen ${a}`:`Tomorrow ${a}`;try{let c=e==="da"?"da-DK":"en-GB";return`${new Intl.DateTimeFormat(c,{day:"numeric",month:"short"}).format(t)} ${a}`}catch{return`${t.getDate()}/${t.getMonth()+1} ${a}`}}function Ea(i,e="en"){let t=i?.state,n=i?.attributes?.unit_of_measurement||"",r=String(i?.attributes?.device_class||"").toLowerCase();if(t==null||t==="unknown"||t==="unavailable")return{display:String(t||"\u2014"),numeric:null};let a=String(t).trim();if(r==="timestamp"||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a))return{display:Dl(a,e),numeric:null};let o=Number(a);if(!Number.isNaN(o)&&a!==""){let d;return n==="%"||n==="lx"||Math.abs(o)>=100?d=String(Math.round(o)):d=String(Number(o.toFixed(1))),{display:n==="%"?`${d}%`:`${d} ${n}`.trim(),numeric:o}}let s=a.replace(/_/g," ");return{display:s.length>0&&s===s.toLowerCase()?s.charAt(0).toUpperCase()+s.slice(1):s,numeric:null}}var nr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._cardHelpers=null,this._tileCache=new Map,this._activeFilter=this._readStorage(ka,"all"),this._sortMode=this._readStorage(Sa,"area"),this._searchOpen=!1,this._searchQuery="",this._lastLayoutSignature="",this._hassThrottleTimer=null}connectedCallback(){this._cardHelpers||$a().then(e=>{e&&!this._cardHelpers&&(this._cardHelpers=e,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))})}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}},{name:"include_vehicles",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Et(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0,include_vehicles:!1}}setConfig(e){this._config={show_filters:!0,include_vehicles:!1,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastLayoutSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(this.shadowRoot){this.shadowRoot.querySelectorAll(".tile-slot").forEach(n=>{let r=n.firstElementChild;r&&"hass"in r&&(r.hass=e)});let t=gi(this._config,e);this.shadowRoot.querySelectorAll(".metric-row-val[data-entity-id]").forEach(n=>{let r=n.getAttribute("data-entity-id"),a=r?e.states?.[r]:null;if(a){let{display:o}=Ea(a,t);n.textContent!==o&&(n.textContent=o)}})}if(!this._lastLayoutSignature){this._lastLayoutSignature=this._computeLayoutSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeLayoutSignature();t!==this._lastLayoutSignature&&(this._lastLayoutSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectSensors(){let e=this._hass;if(!e?.states||!e?.entities)return[];let t=new Set(this._config.excluded_entities||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=new Map;Object.values(e.areas||{}).forEach((l,d)=>{l?.area_id&&a.set(l.area_id,d)});let o=new Map;Object.values(e.floors||{}).forEach((l,d)=>{l?.floor_id&&o.set(l.floor_id,d)});let s=[];for(let[l,d]of Object.entries(e.entities)){if(!l.startsWith("sensor.")||t.has(l)||d?.hidden===!0||d?.hidden_by!=null||d?.disabled_by!=null||d?.entity_category==="diagnostic"||d?.entity_category==="config")continue;let c=[],u=d?.device_id||null,h=new Set;for(;u&&!h.has(u)&&c.length<6;){h.add(u);let j=e.devices?.[u];if(!j)break;c.push(j),u=j.parent_device_id||null}let p=c[0]||null,g=c[c.length-1]||p;if(c.some(j=>j.disabled_by!=null))continue;let m=[...Array.isArray(d?.labels)?d.labels:[],...c.flatMap(j=>Array.isArray(j.labels)?j.labels:[])];if(m.some(j=>r.has(j))||this._config.include_vehicles!==!0&&m.some(j=>String(j).toLowerCase().includes("vehicle")))continue;let b=c.find(j=>j.area_id)?.area_id||null,f=d?.area_id||b;if(f&&n.has(f))continue;let _=e.states[l];if(!_||_.state==="unknown"||_.state==="unavailable")continue;let v=_.attributes?.device_class||"",x=Nl(v),{display:w,numeric:y}=Ea(_,gi(this._config,e)),k=y!==null&&!!(_.attributes?.unit_of_measurement||_.attributes?.state_class),T=f?e.areas?.[f]:null,E=T?.name||"",A=T?.floor_id&&o.has(T.floor_id)?o.get(T.floor_id):999,L=f&&a.has(f)?a.get(f):999,M=_.attributes?.friendly_name||l,$=d?.name||d?.original_name||M,P=tr($,E),B=g?.name_by_user||g?.name||p?.name_by_user||p?.name||"",Y=tr(B,E),X=x==="battery"?Pl(y):ir[x]||ir.other;s.push({entityId:l,deviceId:g?.id||d?.device_id||"",name:P,deviceName:Y,friendlyName:M,areaId:f,areaName:E,floorRank:A,areaRank:L,category:x,display:w,numeric:y,hasGraph:k,icon:_.attributes?.icon||X.icon,haColor:X.haColor,color:X.color,bg:X.bg})}return s}_resolveTileTitle(e,t){let n=e.deviceName&&e.deviceName.length<=28?e.deviceName:e.name;return this._activeFilter!=="all"&&this._activeFilter!=="other"?t&&e.areaName?`${e.areaName} \xB7 ${n}`:n:t&&e.areaName?`${e.areaName} \xB7 ${n}`:n}_resolveDeviceHeaderAppearance(e,t,n){let r=this._hass,a=String(t||"").toLowerCase(),o=n[0]?.entityId?r?.entities?.[n[0].entityId]:null,s=String(o?.platform||"").toLowerCase();if(e&&r?.entities){let d=new Set,c=new Set,u="";for(let[h,p]of Object.entries(r.entities)){if(!p||p.disabled_by!=null||!Rl(r,p.device_id).some(f=>f.id===e))continue;let m=h.split(".")[0];d.add(m);let b=r.states?.[h];if(m==="fan"&&(b?.attributes?.icon||p.icon)&&(u=b?.attributes?.icon||p.icon),m==="binary_sensor"){let f=b?.attributes?.device_class||"";f&&c.add(f)}}if(d.has("fan")){let h=a.includes("purifier")||a.includes("luftrenser")||a.includes("air");return{icon:u||(h?"mdi:air-purifier":"mdi:fan"),color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"}}if(d.has("climate"))return{icon:"mdi:thermostat",color:"#ef5350",bg:"rgba(239, 83, 80, 0.16)"};if(d.has("camera"))return{icon:"mdi:cctv",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("media_player"))return{icon:"mdi:speaker",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(d.has("light"))return{icon:"mdi:lightbulb",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(d.has("lock"))return{icon:"mdi:lock",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("cover"))return{icon:"mdi:window-shutter",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("vacuum"))return{icon:"mdi:robot-vacuum",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(d.has("lawn_mower"))return{icon:"mdi:robot-mower",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(c.has("presence")||c.has("occupancy")||c.has("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(c.has("door")||c.has("window")||c.has("opening"))return{icon:"mdi:door",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("device_tracker"))return{icon:"mdi:cellphone",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"}}if(s==="backup"||a.includes("backup"))return{icon:"mdi:cloud-check-outline",color:"#29b6f6",bg:"rgba(41, 182, 246, 0.16)"};if(a.includes("energi")||a.includes("energy")||a.includes("power")||a.includes("tariff")||n.every(d=>d.category==="power_energy"))return{icon:"mdi:lightning-bolt",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(a.includes("presence")||a.includes("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(a.includes("purifier")||a.includes("air quality"))return{icon:"mdi:air-purifier",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(a.includes("weather")||a.includes("vejr"))return{icon:"mdi:weather-partly-cloudy",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};let l=n[0];return{icon:l?.icon||"mdi:chip",color:l?.color||"var(--secondary-text-color)",bg:l?.bg||"rgba(127, 127, 127, 0.14)"}}_buildDeviceSensorCard(e,t){let n=document.createElement("div");n.className="device-sensor-card";let r={temperature:1,humidity:2,air_quality:3,illuminance:4,power_energy:5,other:6,battery:7},a=[...t].sort((d,c)=>(r[d.category]||9)-(r[c.category]||9)||d.name.localeCompare(c.name)),o=a.find(d=>d.deviceId)?.deviceId||null,s=this._resolveDeviceHeaderAppearance(o,e,a),l=a.map(d=>{let c=tr(d.name,e)||d.name;return`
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
    `,n.querySelectorAll(".metric-row").forEach(d=>{d.addEventListener("click",()=>{let c=d.getAttribute("data-entity-id");c&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:c},bubbles:!0,composed:!0}))})}),n}_computeLayoutSignature(){let e=gi(this._config,this._hass),t=this._collectSensors(),n=this._sortMode==="value"?[...t].sort((r,a)=>(a.numeric??-1/0)-(r.numeric??-1/0)).map(r=>`${r.entityId}:${r.haColor}`).join("|"):t.map(r=>`${r.entityId}:${r.haColor}`).sort().join("|");return`${e}#${this._cardHelpers?1:0}#${this._activeFilter}#${this._sortMode}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_getOrCreateNativeTile(e,t){if(!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function")return null;let n=this._resolveTileTitle(e,t),r=`${e.entityId}|${n}|${e.haColor}|${e.hasGraph?1:0}`,a=this._tileCache.get(r);if(!a){let o={type:"tile",entity:e.entityId,name:n,color:e.haColor};e.hasGraph&&(o.features_position="bottom",o.features=[{type:"trend-graph"}]);try{a=this._cardHelpers.createCardElement(o),this._tileCache.set(r,a)}catch{return null}}return this._hass&&(a.hass=this._hass),a}_createFallbackTile(e,t){let n=document.createElement("button");n.type="button",n.className="fallback-tile";let r=this._resolveTileTitle(e,t);return n.innerHTML=`
      <span class="fallback-icon" style="background: ${e.bg}; color: ${e.color};">
        <ha-icon icon="${He(e.icon)}"></ha-icon>
      </span>
      <div class="fallback-info">
        <span class="fallback-name">${He(r)}</span>
        <span class="fallback-value">${He(e.display)}</span>
      </div>
    `,n.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0}))}),n}_buildTileSlot(e,t){let n=document.createElement("div");n.className="tile-slot";let r=this._getOrCreateNativeTile(e,t)||this._createFallbackTile(e,t);return n.appendChild(r),n}_renderResultsInto(e,t,n){e.innerHTML="";let r=this._searchQuery.trim().toLowerCase(),a=t.filter(c=>this._activeFilter!=="all"&&c.category!==this._activeFilter?!1:r?c.name.toLowerCase().includes(r)||c.deviceName.toLowerCase().includes(r)||c.areaName.toLowerCase().includes(r)||c.friendlyName.toLowerCase().includes(r):!0);if(a.length===0){let c=document.createElement("div");c.className="empty-state",c.textContent=Et("empty.no_sensors",n),e.appendChild(c);return}if(this._sortMode==="value"){let c=[...a].sort((h,p)=>h.numeric!==null&&p.numeric!==null?p.numeric-h.numeric:h.numeric!==null?-1:p.numeric!==null?1:h.friendlyName.localeCompare(p.friendlyName)),u=document.createElement("div");u.className="sensor-grid";for(let h of c)u.appendChild(this._buildTileSlot(h,!0));e.appendChild(u);return}let o=[...a].sort((c,u)=>c.floorRank-u.floorRank||c.areaRank-u.areaRank||c.name.localeCompare(u.name)),s=new Map,l=!1;for(let c of o){let u=c.areaId?this._hass?.areas?.[c.areaId]:null,h=u?.floor_id?this._hass?.floors?.[u.floor_id]:null;h&&(l=!0);let p=h?.floor_id||"__other_floor__";s.has(p)||s.set(p,{floorId:h?.floor_id||null,floorTitle:h?.name||Et("group.other_areas",n),floorIcon:h?Il(h):"mdi:home-group",areas:new Map});let g=s.get(p),m=c.areaId||"__other__";if(!g.areas.has(m)){let b=u?.icon||"mdi:home-outline";g.areas.set(m,{title:c.areaName||Et("group.other_areas",n),icon:c.areaId?b:"mdi:home-group",isUnassigned:!c.areaId,items:[]})}g.areas.get(m).items.push(c)}let d=this._activeFilter==="all"&&this._sortMode==="area";for(let c of s.values()){let u=document.createElement("div");if(u.className="floor-section",l){let h=document.createElement("div");h.className="floor-heading",h.innerHTML=`<ha-icon icon="${He(c.floorIcon)}"></ha-icon><span>${He(c.floorTitle)}</span>`,u.appendChild(h)}for(let h of c.areas.values()){let p=document.createElement("div");if(p.className="area-group",!(l&&!c.floorId&&h.isUnassigned&&c.areas.size===1)){let b=document.createElement("div");b.className="group-heading",b.innerHTML=`<ha-icon icon="${He(h.icon)}"></ha-icon><span>${He(h.title)}</span>`,p.appendChild(b)}let m=document.createElement("div");if(m.className="sensor-grid",d){let b=new Map,f=[];for(let v of h.items)v.deviceId&&v.deviceName?(b.has(v.deviceId)||b.set(v.deviceId,{name:v.deviceName,items:[]}),b.get(v.deviceId).items.push(v)):f.push(v);let _=[];for(let v of b.values())v.items.length>=2?_.push(v):f.push(...v.items);_.sort((v,x)=>v.name.localeCompare(x.name));for(let v of _)m.appendChild(this._buildDeviceSensorCard(v.name,v.items));for(let v of f)m.appendChild(this._buildTileSlot(v,!1))}else for(let b of h.items)m.appendChild(this._buildTileSlot(b,!1));p.appendChild(m),u.appendChild(p)}e.appendChild(u)}}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=gi(this._config,this._hass),n=this._collectSensors();this._renderResultsInto(e,n,t)}_render(){if(!this.shadowRoot)return;this._cardHelpers||$a().then(f=>{f&&!this._cardHelpers&&(this._cardHelpers=f,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))});let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=gi(this._config,this._hass),s=this._collectSensors(),l=new Map;for(let f of s)l.set(f.category,(l.get(f.category)||0)+1);let d=Cl.filter(f=>f==="all"||(l.get(f)||0)>0);d.includes(this._activeFilter)||(this._activeFilter="all");let c=this._config.show_filters!==!1?`
          <div class="toolbar">
            <div class="filter-strip">
              ${d.map(f=>{let _=f==="all"?s.length:l.get(f)||0;return`
                    <button type="button" class="filter-chip ${this._activeFilter===f?"active":""}" data-filter="${f}">
                      <span>${He(Et(`filter.${f}`,o))}</span>
                      <span class="chip-count">${_}</span>
                    </button>
                  `}).join("")}
            </div>
            <div class="toolbar-actions">
              <button type="button" class="sort-btn" id="toggle-sort">
                <ha-icon icon="${this._sortMode==="value"?"mdi:sort-numeric-descending":"mdi:floor-plan"}"></ha-icon>
                <span>${He(Et(this._sortMode==="value"?"sort.by_value":"sort.by_area",o))}</span>
              </button>
              <button
                type="button"
                class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                id="toggle-search"
                aria-label="${He(Et("search.toggle",o))}"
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
                    placeholder="${He(Et("search.placeholder",o))}"
                  />
                  <button type="button" class="search-clear" id="clear-search" aria-label="${He(Et("search.clear",o))}">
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
    `;let u=this.shadowRoot.querySelector(".results-container");u&&this._renderResultsInto(u,s,o);let h=this.shadowRoot.querySelector(".filter-strip");if(h){e>0&&(h.scrollLeft=e);let f=()=>{let _=h.scrollLeft>4,v=h.scrollLeft+h.clientWidth<h.scrollWidth-4;h.classList.toggle("has-more-left",_),h.classList.toggle("has-more-right",v)};h.addEventListener("scroll",f,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(f).observe(h),window.requestAnimationFrame(()=>{e>0&&(h.scrollLeft=e),f()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(f=>{f.addEventListener("click",()=>{let _=f.getAttribute("data-filter")||"all";this._activeFilter=_,this._writeStorage(ka,_),this._lastLayoutSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-sort");p&&p.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"value":"area",this._writeStorage(Sa,this._sortMode),this._lastLayoutSignature="",this._render()});let g=this.shadowRoot.getElementById("toggle-search");g&&g.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastLayoutSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let m=this.shadowRoot.getElementById("search-input");if(m){if(n&&(m.focus(),r!==null&&a!==null))try{m.setSelectionRange(r,a)}catch{}m.addEventListener("input",()=>{this._searchQuery=m.value||"",this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}),m.addEventListener("keydown",f=>{f.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastLayoutSignature="",this._render())})}let b=this.shadowRoot.getElementById("clear-search");b&&b.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let f=this.shadowRoot.getElementById("search-input");f&&(f.value="",f.focus()),this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastLayoutSignature="",this._render()})}};customElements.get("mj-sensors-card")||customElements.define("mj-sensors-card",nr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-sensors-card")||window.customCards.push({type:"mj-sensors-card",name:"MJ Sensors card",description:"Native filterable sensor directory embedding HA tile cards with trend graphs, device names, and 2-4 col grid.",preview:!0});var rr={en:{"card.name":"MJ System health","card.description":"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.","editor.mode":"Display mode","editor.low_battery_threshold":"Low battery threshold (%)","editor.max_items_per_group":"Max items per group (attention mode)","editor.show_heading":"Show section heading","heading.attention":"Needs attention","heading.updates":"Updates","heading.unavailable":"Unavailable","heading.other_area":"Other","status.all_healthy":"All systems healthy","status.all_healthy_sub":"No pending updates, low batteries, or unavailable entities.","status.no_updates":"No pending updates","status.no_updates_sub":"Everything is up to date.","status.no_unavailable":"No unavailable entities","status.no_unavailable_sub":"All monitored devices are responding.","status.unavailable":"Unavailable","status.low_battery":"Low battery","status.update_available":"Update available","status.installing":"Installing...","status.backup_error":"Backup error","status.backup_attention":"Attention needed","action.more_batteries":"+{count} more low batteries","action.more_updates":"+{count} more updates","action.more_unavailable":"+{count} more unavailable","action.view_all":"View all"},da:{"card.name":"MJ Systemstatus","card.description":"Live overblik over ventende opdateringer, lave batterier, utilg\xE6ngelige enheder og backupstatus.","editor.mode":"Visningstilstand","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.max_items_per_group":"Maks elementer pr. gruppe","editor.show_heading":"Vis sektionsoverskrift","heading.attention":"Kr\xE6ver opm\xE6rksomhed","heading.updates":"Opdateringer","heading.unavailable":"Utilg\xE6ngelige","heading.other_area":"\xD8vrige","status.all_healthy":"Alt k\xF8rer normalt","status.all_healthy_sub":"Ingen ventende opdateringer, lave batterier eller utilg\xE6ngelige enheder.","status.no_updates":"Ingen ventende opdateringer","status.no_updates_sub":"Alt er opdateret.","status.no_unavailable":"Ingen utilg\xE6ngelige enheder","status.no_unavailable_sub":"Alle overv\xE5gede enheder svarer.","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","status.update_available":"Opdatering klar","status.installing":"Installerer...","status.backup_error":"Backup-fejl","status.backup_attention":"Kr\xE6ver opm\xE6rksomhed","action.more_batteries":"+{count} flere lave batterier","action.more_updates":"+{count} flere opdateringer","action.more_unavailable":"+{count} flere utilg\xE6ngelige","action.view_all":"Vis alle"}};function Ol(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function Se(i,e="en",t={}){let r=(rr[e]||rr.en)[i]??rr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function lt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ta(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function jl(i){if(!i)return;Ta("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Aa(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Hl(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let n=Aa(i,t?.device_id);for(let r of n)if(r.area_id)return r.area_id;return null}function Ca(i,e=""){let t=String(i||"").trim();if(!t)return"";if(e){let n=e.trim().toLowerCase();if(t.toLowerCase().startsWith(n)&&t.length>n.length){let a=t.slice(n.length).replace(/^[\s\-–—·:]+/,"").trim();a.length>=2&&(t=a.charAt(0).toUpperCase()+a.slice(1))}}return t}function Ma(i){if(!Array.isArray(i)||i.length===0)return"";let e=i[0],t=i[i.length-1];return(t?.name_by_user||t?.name||e?.name_by_user||e?.name||"").trim()}function Bl(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=Ma(n),s=a;return o&&!a.toLowerCase().includes(o.toLowerCase())&&a.toLowerCase()!==t.toLowerCase()&&(s=`${o} ${a}`),Ca(s,t)||a}function Fl(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=Ma(n),s=Ca(o||a,t);return s.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||s||a}function zl(i,e=!1){if(i===null||Number.isNaN(i))return"mdi:battery-alert";if(i<=10)return e?"mdi:battery-charging-10":"mdi:battery-alert-variant-outline";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return e?`mdi:battery-charging-${t}`:t===100?"mdi:battery":`mdi:battery-${t}`}function ql(i,e,t="mdi:alert-circle-outline"){let n=i?.states?.[e],r=i?.entities?.[e];if(n?.attributes?.icon)return n.attributes.icon;if(r?.icon)return r.icon;let a=e.split(".")[0],o=n?.attributes?.device_class;return a==="update"?"mdi:package-up":a==="light"?"mdi:lightbulb":a==="switch"?"mdi:toggle-switch":a==="climate"?"mdi:thermostat":a==="media_player"?"mdi:speaker":a==="camera"?"mdi:cctv":a==="cover"?"mdi:window-shutter":a==="lock"?"mdi:lock":a==="binary_sensor"?o==="motion"||o==="occupancy"?"mdi:motion-sensor":o==="door"||o==="window"?"mdi:door":o==="battery"?"mdi:battery-alert":"mdi:radiobox-marked":a==="sensor"?o==="battery"?"mdi:battery-alert":o==="temperature"?"mdi:thermometer":o==="humidity"?"mdi:water-percent":o==="power"||o==="energy"?"mdi:flash":o==="timestamp"||o==="duration"?"mdi:clock-outline":"mdi:eye-outline":t}var ar=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null}static getConfigForm(){return{schema:[{name:"mode",selector:{select:{mode:"dropdown",options:["attention","updates","unavailable"]}}},{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:1,mode:"slider"}}},{name:"max_items_per_group",selector:{number:{min:2,max:20,step:1,mode:"box"}}},{name:"show_heading",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Se(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0}}setConfig(e){this._config={mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,show_updates:!0,show_unavailable:!0,excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render(!0)}connectedCallback(){this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null)}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}getCardSize(){return 3}getGridOptions(){return{columns:"full"}}_collectHealthData(){let e=this._hass,t=this._config,n=Number(t.low_battery_threshold??20),r=t.show_updates!==!1,a=t.show_unavailable!==!1,o=new Set(t.excluded_entities||[]),s=new Set(t.excluded_devices||[]),l=new Set(t.excluded_areas||[]),d=new Set(t.excluded_labels||[]),c=[],u=[],h=[],p=null;for(let[g,m]of Object.entries(e?.states||{})){if(o.has(g))continue;let b=e.entities?.[g];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let f=Aa(e,b?.device_id);if(f.some(E=>E.disabled_by!=null||s.has(E.id)))continue;let _=Hl(e,g);if(_&&l.has(_)||d.size>0&&[...Array.isArray(b?.labels)?b.labels:[],...f.flatMap(A=>Array.isArray(A.labels)?A.labels:[])].some(A=>d.has(A)))continue;let v=m?.state,x=m?.attributes?.device_class,w=_&&e?.areas?.[_]?.name?e.areas[_].name:"",y=_&&e?.areas?.[_]?.icon?e.areas[_].icon:"",k=Bl(e,g,w,f),T=x==="battery"?Fl(e,g,w,f):k;if(r&&g.startsWith("update.")&&v==="on"){let E=m?.attributes?.installed_version||"",A=m?.attributes?.latest_version||"",L=!!m?.attributes?.in_progress;c.push({entityId:g,displayName:k,areaId:_,areaName:w,installedVersion:E,latestVersion:A,inProgress:L,picture:m?.attributes?.entity_picture||""})}if(g.startsWith("sensor.")&&x==="battery"){let E=Number(v);!Number.isNaN(E)&&E<=n&&u.push({entityId:g,displayName:T,areaId:_,areaName:w,level:Math.round(E),icon:zl(E,!1)})}else g.startsWith("binary_sensor.")&&x==="battery"&&v==="on"&&u.push({entityId:g,displayName:T,areaId:_,areaName:w,level:null,icon:"mdi:battery-alert"});a&&v==="unavailable"&&h.push({entityId:g,displayName:k,areaId:_,areaName:w,areaIcon:y,icon:ql(e,g,"mdi:cloud-off-outline")}),g.startsWith("sensor.")&&g.includes("backup")&&g.includes("manager_state")&&v==="error"&&(p={entityId:g,displayName:k})}return c.sort((g,m)=>g.displayName.localeCompare(m.displayName)),u.sort((g,m)=>{let b=g.level===null?-1:g.level,f=m.level===null?-1:m.level;return b!==f?b-f:g.displayName.localeCompare(m.displayName)}),h.sort((g,m)=>g.displayName.localeCompare(m.displayName)),{updates:c,lowBatteries:u,unavailable:h,backupErrorEntity:p}}_openMoreInfo(e){e&&(Ta("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=Ol(this._hass),n=this._config.mode||"attention",r=Math.max(2,Number(this._config.max_items_per_group??6)),a=this._config.show_heading!==!1,{updates:o,lowBatteries:s,unavailable:l,backupErrorEntity:d}=this._collectHealthData(),c=[t,n,r,a?1:0,o.map(_=>`${_.entityId}:${_.latestVersion}:${_.inProgress?1:0}`).join(","),s.map(_=>`${_.entityId}:${_.level}`).join(","),l.map(_=>_.entityId).join(","),d?d.entityId:""].join("|");if(!e&&c===this._lastSignature)return;this._lastSignature=c;let u=({entityId:_="",navPath:v="",title:x,subtitle:w,icon:y,tone:k="neutral",showAlertDot:T=!1,fullWidth:E=!1})=>`
      <ha-card
        class="health-tile tone-${k} ${E?"full-span":""}"
        tabindex="0"
        role="button"
        ${_?`data-entity-id="${lt(_)}"`:""}
        ${v?`data-nav-path="${lt(v)}"`:""}
        aria-label="${lt(x)}"
      >
        <div class="tile-icon">
          <ha-icon icon="${lt(y)}"></ha-icon>
          ${T?'<span class="alert-badge"><ha-icon icon="mdi:exclamation"></ha-icon></span>':""}
        </div>
        <div class="tile-body">
          <div class="tile-title">${lt(x)}</div>
          ${w?`<div class="tile-subtitle">${lt(w)}</div>`:""}
        </div>
        ${v?'<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>':""}
      </ha-card>
    `,h=(_,v)=>`
      <ha-card class="healthy-card">
        <div class="tile-icon tone-green-icon">
          <ha-icon icon="mdi:shield-check-outline"></ha-icon>
        </div>
        <div class="tile-body">
          <div class="tile-title">${lt(_)}</div>
          <div class="tile-subtitle">${lt(v)}</div>
        </div>
      </ha-card>
    `,p="",g="mdi:alert-circle-outline",m=0,b="";if(n==="updates")p=Se("heading.updates",t),g="mdi:update",m=o.length,o.length===0?b=h(Se("status.no_updates",t),Se("status.no_updates_sub",t)):b=`
          <div class="health-grid single-col-mobile">
            ${o.map(_=>{let v=_.inProgress?Se("status.installing",t):_.installedVersion&&_.latestVersion?`${_.installedVersion} -> ${_.latestVersion}`:Se("status.update_available",t);return u({entityId:_.entityId,title:_.displayName,subtitle:v,icon:"mdi:update",tone:"blue"})}).join("")}
          </div>
        `;else if(n==="unavailable")if(p=Se("heading.unavailable",t),g="mdi:cloud-off-outline",m=l.length,l.length===0)b=h(Se("status.no_unavailable",t),Se("status.no_unavailable_sub",t));else{let _=new Map,v=[];for(let y of l)y.areaId&&y.areaName?(_.has(y.areaId)||_.set(y.areaId,{areaName:y.areaName,areaIcon:y.areaIcon||"mdi:home-outline",items:[]}),_.get(y.areaId).items.push(y)):v.push(y);let x=Array.from(_.values()).sort((y,k)=>y.areaName.localeCompare(k.areaName)),w=[];for(let y of x)w.push(`
            <div class="area-group">
              <div class="area-subheading">
                <ha-icon icon="${lt(y.areaIcon)}"></ha-icon>
                <span>${lt(y.areaName)}</span>
              </div>
              <div class="health-grid">
                ${y.items.map(k=>u({entityId:k.entityId,title:k.displayName,subtitle:Se("status.unavailable",t),icon:k.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `);v.length>0&&w.push(`
            <div class="area-group">
              ${x.length>0?`
                    <div class="area-subheading">
                      <ha-icon icon="mdi:dots-horizontal-circle-outline"></ha-icon>
                      <span>${lt(Se("heading.other_area",t))}</span>
                    </div>
                  `:""}
              <div class="health-grid">
                ${v.map(y=>u({entityId:y.entityId,title:y.displayName,subtitle:Se("status.unavailable",t),icon:y.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `),b=w.join("")}else{let _=o.length+s.length+l.length+(d?1:0);if(p=Se("heading.attention",t),g="mdi:alert-circle-outline",m=_,_===0)b=h(Se("status.all_healthy",t),Se("status.all_healthy_sub",t));else{let v=[];d&&v.push(u({navPath:"/config/backup",title:Se("status.backup_error",t),subtitle:Se("status.backup_attention",t),icon:"mdi:cloud-alert-outline",tone:"red",fullWidth:!0}));let x=o.slice(0,r);for(let k of x){let T=k.inProgress?Se("status.installing",t):k.installedVersion&&k.latestVersion?`${k.installedVersion} -> ${k.latestVersion}`:Se("status.update_available",t);v.push(u({entityId:k.entityId,title:k.displayName,subtitle:T,icon:"mdi:update",tone:"blue",fullWidth:!0}))}o.length>r&&v.push(u({navPath:"system_updates",title:Se("action.more_updates",t,{count:o.length-r}),subtitle:Se("action.view_all",t),icon:"mdi:update",tone:"blue"}));let w=s.slice(0,r);for(let k of w){let T=k.level!==null?`${k.level}%`:Se("status.low_battery",t),E=k.areaName?`${T} \xB7 ${k.areaName}`:T;v.push(u({entityId:k.entityId,title:k.displayName,subtitle:E,icon:k.icon,tone:"red"}))}s.length>r&&v.push(u({navPath:"system_batteries",title:Se("action.more_batteries",t,{count:s.length-r}),subtitle:Se("action.view_all",t),icon:"mdi:battery-alert",tone:"red"}));let y=l.slice(0,r);for(let k of y){let T=k.areaName?`${Se("status.unavailable",t)} \xB7 ${k.areaName}`:Se("status.unavailable",t);v.push(u({entityId:k.entityId,title:k.displayName,subtitle:T,icon:k.icon,tone:"orange",showAlertDot:!0}))}l.length>r&&v.push(u({navPath:"system_unavailable",title:Se("action.more_unavailable",t,{count:l.length-r}),subtitle:Se("action.view_all",t),icon:"mdi:cloud-off-outline",tone:"orange"})),b=`<div class="health-grid">${v.join("")}</div>`}}let f=a&&(n!=="attention"||m>0)?`
          <div class="section-heading">
            <ha-icon icon="${lt(g)}"></ha-icon>
            <span>${lt(p)}</span>
            ${m>0?`<span class="heading-count">${m}</span>`:""}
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
        ${f}
        ${b}
      </div>
    `,this.shadowRoot.querySelectorAll("ha-card.health-tile").forEach(_=>{let v=_.getAttribute("data-entity-id"),x=_.getAttribute("data-nav-path"),w=()=>{x?jl(x):v&&this._openMoreInfo(v)};_.addEventListener("click",w),_.addEventListener("keydown",y=>{(y.key==="Enter"||y.key===" ")&&(y.preventDefault(),w())})})}};customElements.get("mj-system-health-card")||customElements.define("mj-system-health-card",ar);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-system-health-card")||window.customCards.push({type:"mj-system-health-card",name:"MJ System health",description:"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health."});var or={en:{"card.name":"MJ Vehicle card","card.description":"Native-look vehicle card with battery bar, status badges, and quick controls.","status.home":"Home","status.away":"Away","status.charging":"Charging","status.plugged_in":"Plugged in","status.unplugged":"Unplugged","status.locked":"Locked","status.unlocked":"Unlocked","status.limit":"Limit {percent}%","status.target_range":"Target {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inside","status.outside":"{temp} outside","status.all_closed":"All closed","status.open_count":"{count} open","status.eta":"ETA {time}","status.eta_distance":"ETA {time} \xB7 {distance}","action.lock":"Lock","action.unlock":"Unlock","action.climate":"Climate","action.preheat":"Preheat","action.preheating":"Preheating","action.charge":"Charge","action.stop_charge":"Stop","action.trunk":"Trunk","action.wake":"Wake","toast.preheat_sent":"Preheat sent to {name}","toast.preheat_already_active":"{name} is already preheating","toast.charge_sent":"Charge command sent to {name}","toast.wake_sent":"Wake sent to {name}","editor.name":"Vehicle name","editor.battery_entity":"Battery sensor","editor.range_entity":"Range sensor","editor.lock_entity":"Lock entity","editor.climate_entity":"Climate entity","editor.navigation_path":"Navigation path (optional)"},da:{"card.name":"MJ Bilkort","card.description":"Bilkort i native stil med batteribj\xE6lke, statusm\xE6rker og hurtigknapper.","status.home":"Hjemme","status.away":"Ude","status.charging":"Lader","status.plugged_in":"Tilsluttet","status.unplugged":"Frakoblet","status.locked":"L\xE5st","status.unlocked":"Ul\xE5st","status.limit":"Gr\xE6nse {percent}%","status.target_range":"M\xE5l {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inde","status.outside":"{temp} ude","status.all_closed":"Alt lukket","status.open_count":"{count} \xE5bne","status.eta":"Ankomst {time}","status.eta_distance":"Ankomst {time} \xB7 {distance}","action.lock":"L\xE5s","action.unlock":"L\xE5s op","action.climate":"Klima","action.preheat":"Forvarm","action.preheating":"Forvarmer","action.charge":"Lad","action.stop_charge":"Stop","action.trunk":"Bagagerum","action.wake":"V\xE6k","toast.preheat_sent":"Forvarmning sendt til {name}","toast.preheat_already_active":"{name} forvarmer allerede","toast.charge_sent":"Opladning sendt til {name}","toast.wake_sent":"V\xE6k-kommando sendt til {name}","editor.name":"Bilnavn","editor.battery_entity":"Batterisensor","editor.range_entity":"R\xE6kkeviddesensor","editor.lock_entity":"L\xE5s-entitet","editor.climate_entity":"Klima-entitet","editor.navigation_path":"Navigationssti (valgfrit)"}};function Vl(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function ye(i,e="en",t={}){let r=(or[e]||or.en)[i]??or.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function De(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function qi(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function zi(i,e,t=4e3){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function La(i,e){e&&(qi("light"),i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}function Ul(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Tt(i,e){if(!e||!i?.states?.[e])return null;let t=i.states[e].state;if(t==="unknown"||t==="unavailable"||t===""||t===null)return null;let n=Number(t);return Number.isNaN(n)?null:n}function Wl(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function Gl(i){let e=Math.round(i);if(e<=0)return"";let t=Math.floor(e/60),n=e%60;return t>0&&n>0?`${t}h ${n}m`:t>0?`${t}h`:`${n}m`}var sr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._localPreheatUntilMs=0,this._holdTimerId=null,this._lastRenderSignature=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)}static getConfigForm(){return{schema:[{name:"name",selector:{text:{}}},{name:"battery_entity",selector:{entity:{domain:"sensor"}}},{name:"range_entity",selector:{entity:{domain:"sensor"}}},{name:"lock_entity",selector:{entity:{domain:"lock"}}},{name:"climate_entity",selector:{entity:{domain:"climate"}}},{name:"navigation_path",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ye(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{name:"Vehicle",icon:"mdi:car-electric"}}setConfig(e){this._config={name:"",icon:"mdi:car-electric",navigation_path:"",preheat_cooldown_minutes:15,...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 3}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=Vl(t,e),r=t.name||"Vehicle",a=Number(t.preheat_cooldown_minutes??15),o=Tt(e,t.battery_entity),s=o!==null?Math.max(0,Math.min(100,Math.round(o))):null,l=Tt(e,t.range_entity),d=e?.states?.[t.range_entity]?.attributes?.unit_of_measurement||"km",c=l!==null?`${Math.round(l)} ${d}`:"",u=Tt(e,t.charge_limit_entity),h=u!==null?Math.max(0,Math.min(100,Math.round(u))):null,p=Tt(e,t.charge_limit_min_entity),g=p!==null?Math.max(0,Math.min(100,Math.round(p))):null,m=t.charging_entity?e?.states?.[t.charging_entity]?.state:null,b=m==="on"||String(m||"").toLowerCase()==="charging",f=t.plug_entity?e?.states?.[t.plug_entity]?.state:null,_=b||f==="on"||String(f||"").toLowerCase()==="plugged"||String(f||"").toLowerCase()==="connected",v=Tt(e,t.charge_power_entity),x=e?.states?.[t.charge_power_entity]?.attributes?.unit_of_measurement||"kW",w=Tt(e,t.charge_time_entity),y=t.location_entity?e?.states?.[t.location_entity]?.state:null,k="";y&&y!=="unknown"&&y!=="unavailable"&&(y==="home"?k=ye("status.home",n):y==="not_home"?k=ye("status.away",n):k=y);let T=t.lock_entity?e?.states?.[t.lock_entity]?.state:null,E=T==="unlocked",A=T==="locked",L=t.climate_entity?e?.states?.[t.climate_entity]?.state:null,M=!!(L&&!["off","unavailable","unknown"].includes(L)),$=!!(t.hvac_entity&&e?.states?.[t.hvac_entity]?.state==="on"),P=t.preheat_button_entity?e?.states?.[t.preheat_button_entity]?.state:null,B=$||Date.now()<this._localPreheatUntilMs||Wl(P,a),Y=Tt(e,t.inside_temp_entity),X=e?.states?.[t.inside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",j=Y!==null?`${Number(Y.toFixed(1))} ${X}`:"",J=Tt(e,t.outside_temp_entity),re=e?.states?.[t.outside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",U=J!==null?`${Number(J.toFixed(1))} ${re}`:"",Q=Tt(e,t.mileage_entity),me=e?.states?.[t.mileage_entity]?.attributes?.unit_of_measurement||"km",z=Q!==null?`${Math.round(Q).toLocaleString()} ${me}`:"",C=[];if(t.show_details){j&&C.push({icon:"mdi:thermometer",text:ye("status.inside",n,{temp:j}),tone:"neutral",entityId:t.inside_temp_entity}),U&&C.push({icon:"mdi:weather-partly-cloudy",text:ye("status.outside",n,{temp:U}),tone:"neutral",entityId:t.outside_temp_entity}),z&&C.push({icon:"mdi:counter",text:z,tone:"neutral",entityId:t.mileage_entity});let I=Array.isArray(t.doors_windows_entities)?t.doors_windows_entities.filter(G=>!!e?.states?.[G]):[];if(I.length>0){let G=I.filter(se=>e.states[se]?.state==="on");C.push({icon:G.length>0?"mdi:car-door-lock-open":"mdi:car-door-lock",text:G.length>0?ye("status.open_count",n,{count:G.length}):ye("status.all_closed",n),tone:G.length>0?"red":"green",entityId:G[0]||I[0]})}}let W=t.charge_switch_entity?e?.states?.[t.charge_switch_entity]?.state:null,ie=t.trunk_entity?e?.states?.[t.trunk_entity]?.state:null,pe=ie==="open"||ie==="opening",H="var(--primary-color, #03a9f4)",N="rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";b?(H="var(--success-color, #4caf50)",N="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"):s!==null&&(s<=20?(H="var(--error-color, #f44336)",N="rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"):s<=45?(H="var(--warning-color, #ff9800)",N="rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"):(H="var(--success-color, #4caf50)",N="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"));let ae=[];if(t.lock_entity&&e?.states?.[t.lock_entity]&&ae.push({id:"lock",entityId:t.lock_entity,label:ye(E?"action.lock":"action.unlock",n),icon:E?"mdi:lock-open-variant-outline":"mdi:lock-outline",active:E,tone:E?"orange":"neutral",run:()=>{e.callService("lock",E?"lock":"unlock",{entity_id:t.lock_entity})}}),t.climate_entity&&e?.states?.[t.climate_entity]?ae.push({id:"climate",entityId:t.climate_entity,label:ye("action.climate",n),icon:M?"mdi:fan":"mdi:air-conditioner",active:M,tone:"blue",run:()=>{e.callService("climate",M?"turn_off":"turn_on",{entity_id:t.climate_entity})}}):t.preheat_button_entity&&e?.states?.[t.preheat_button_entity]&&ae.push({id:"preheat",entityId:t.hvac_entity||t.preheat_button_entity,label:ye(B?"action.preheating":"action.preheat",n),icon:B?"mdi:fan":"mdi:air-conditioner",active:B,tone:"blue",run:()=>{if(B){zi(this,ye("toast.preheat_already_active",n,{name:r}),3e3);return}this._localPreheatUntilMs=Date.now()+a*60*1e3,e.callService("button","press",{entity_id:t.preheat_button_entity}),zi(this,ye("toast.preheat_sent",n,{name:r}),4e3),this._lastRenderSignature="",this._render()}}),t.charge_switch_entity&&e?.states?.[t.charge_switch_entity]){let I=W==="on"||b;ae.push({id:"charge",entityId:t.charge_switch_entity,label:ye(I?"action.stop_charge":"action.charge",n),icon:I?"mdi:ev-station":"mdi:lightning-bolt-outline",active:I,tone:"green",run:()=>{e.callService("switch",I?"turn_off":"turn_on",{entity_id:t.charge_switch_entity})}})}else t.charge_button_entity&&e?.states?.[t.charge_button_entity]&&ae.push({id:"charge_btn",entityId:t.charging_entity||t.charge_button_entity,label:ye("action.charge",n),icon:"mdi:lightning-bolt-outline",active:b,tone:"green",run:()=>{e.callService("button","press",{entity_id:t.charge_button_entity}),zi(this,ye("toast.charge_sent",n,{name:r}),3500)}});ae.length<4&&t.trunk_entity&&e?.states?.[t.trunk_entity]?ae.push({id:"trunk",entityId:t.trunk_entity,label:ye("action.trunk",n),icon:"mdi:car-back",active:pe,tone:"primary",run:()=>{e.callService("cover",pe?"close_cover":"open_cover",{entity_id:t.trunk_entity})}}):ae.length<4&&t.wake_button_entity&&e?.states?.[t.wake_button_entity]&&ae.push({id:"wake",entityId:t.wake_button_entity,label:ye("action.wake",n),icon:"mdi:power-standby",active:!1,tone:"primary",run:()=>{e.callService("button","press",{entity_id:t.wake_button_entity}),zi(this,ye("toast.wake_sent",n,{name:r}),3e3)}});let be=[];if(k&&be.push(k),b){let I=v!==null&&v>0?` ${Number(v.toFixed(1))} ${x}`:"";be.push(`${ye("status.charging",n)}${I}`)}else _?be.push(ye("status.plugged_in",n)):t.plug_entity&&be.push(ye("status.unplugged",n));let he="",ne=null;b&&w!==null&&w>0?(he=Gl(w),ne=t.charge_time_entity):g!==null&&h!==null?(he=ye("status.target_range",n,{min:g,max:h}),ne=t.charge_limit_entity):h!==null?(he=ye("status.limit",n,{percent:h}),ne=t.charge_limit_entity):g!==null&&(he=ye("status.min_limit",n,{percent:g}),ne=t.charge_limit_min_entity);let fe="";if(t.location_entity&&e?.states?.[t.location_entity]&&e.states[t.location_entity].state!=="home"&&t.time_to_arrival_entity&&e?.states?.[t.time_to_arrival_entity]){let I=e.states[t.time_to_arrival_entity].state;if(I&&!["unknown","unavailable","none",""].includes(String(I).toLowerCase())){let G=new Date(I),se=G.getTime(),K=Date.now();if(!Number.isNaN(se)&&se>K&&se-K<=6*60*60*1e3){let te=`${String(G.getHours()).padStart(2,"0")}:${String(G.getMinutes()).padStart(2,"0")}`,Z="";if(t.distance_to_arrival_entity&&e?.states?.[t.distance_to_arrival_entity]){let we=Number(e.states[t.distance_to_arrival_entity].state),Te=e.states[t.distance_to_arrival_entity].attributes?.unit_of_measurement||"km";!Number.isNaN(we)&&we>0&&(Z=`${Math.round(we)} ${Te}`)}fe=Z?ye("status.eta_distance",n,{time:te,distance:Z}):ye("status.eta",n,{time:te})}}}return{language:n,name:r,icon:t.icon||"mdi:car-electric",navigationPath:t.navigation_path||"",subtitle:be.join(" \xB7 "),subtitleEntity:t.location_entity||t.plug_entity||null,etaText:fe,etaEntity:t.time_to_arrival_entity||null,clampedBattery:s,batteryEntity:t.battery_entity||null,rangeText:c,rangeEntity:t.range_entity||null,chargeLimit:h,chargeLimitMin:g,rightMetricText:he,rightMetricEntity:ne,isCharging:b,chargingEntity:t.charging_entity||t.charge_power_entity||null,isLocked:A,isUnlocked:E,lockEntity:t.lock_entity||null,batteryColor:H,batteryAccentBg:N,detailChips:C,actions:ae.slice(0,4)}}_computeSignature(){let e=this._collectSnapshot(),t=e.actions.map(r=>`${r.id}:${r.label}:${r.active?1:0}`).join(","),n=e.detailChips.map(r=>`${r.text}:${r.tone}`).join(",");return`${e.language}|${e.name}|${e.subtitle}|${e.etaText}|${e.clampedBattery}|${e.rangeText}|${e.chargeLimitMin}|${e.chargeLimit}|${e.rightMetricText}|${e.isLocked}|${e.isUnlocked}|${n}|${t}`}_render(){if(!this.shadowRoot)return;let e=this._collectSnapshot(),t=!e.navigationPath,n="";e.etaText?n=`<button type="button" class="status-pill indigo" data-more-info="${De(e.etaEntity||"")}"><ha-icon icon="mdi:navigation-variant"></ha-icon>${De(e.etaText)}</button>`:e.isCharging?n=`<button type="button" class="status-pill green" data-more-info="${De(e.chargingEntity||"")}"><ha-icon icon="mdi:lightning-bolt"></ha-icon>${De(ye("status.charging",e.language))}</button>`:e.isUnlocked?n=`<button type="button" class="status-pill orange" data-more-info="${De(e.lockEntity||"")}"><ha-icon icon="mdi:lock-open-variant"></ha-icon>${De(ye("status.unlocked",e.language))}</button>`:e.isLocked&&(n=`<button type="button" class="status-pill neutral" data-more-info="${De(e.lockEntity||"")}"><ha-icon icon="mdi:lock"></ha-icon>${De(ye("status.locked",e.language))}</button>`);let r=e.navigationPath?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"",a=e.clampedBattery!==null||e.rangeText?`
          <div class="battery-block ${e.navigationPath?"clickable":""}">
            <div class="battery-metrics">
              <div class="battery-primary">
                ${e.clampedBattery!==null?`<span class="battery-pct ${t&&e.batteryEntity?"tappable-metric":""}" ${t&&e.batteryEntity?`data-more-info="${De(e.batteryEntity)}"`:""}>${e.clampedBattery}%</span>`:""}
                ${e.rangeText?`<span class="battery-range ${t&&e.rangeEntity?"tappable-metric":""}" ${t&&e.rangeEntity?`data-more-info="${De(e.rangeEntity)}"`:""}>${De(e.rangeText)}</span>`:""}
              </div>
              ${e.rightMetricText?`<span class="battery-meta ${t&&e.rightMetricEntity?"tappable-metric":""}" ${t&&e.rightMetricEntity?`data-more-info="${De(e.rightMetricEntity)}"`:""}>${De(e.rightMetricText)}</span>`:""}
            </div>
            ${e.clampedBattery!==null?`
                  <div class="battery-track ${t&&e.batteryEntity?"tappable-metric":""}" ${t&&e.batteryEntity?`data-more-info="${De(e.batteryEntity)}"`:""}>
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
                    data-more-info="${De(l.entityId||"")}"
                  >
                    <ha-icon icon="${De(l.icon)}"></ha-icon>
                    <span>${De(l.text)}</span>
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
                    <ha-icon icon="${De(l.icon)}"></ha-icon>
                    <span>${De(l.label)}</span>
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
              <ha-icon icon="${De(e.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${De(e.name)}</span>
              ${e.subtitle?`<span class="vehicle-subtitle ${t&&e.subtitleEntity?"tappable-metric":""}" ${t&&e.subtitleEntity?`data-more-info="${De(e.subtitleEntity)}"`:""}>${De(e.subtitle)}</span>`:""}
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
    `,this.shadowRoot.querySelectorAll("[data-more-info]").forEach(l=>{let d=l.getAttribute("data-more-info");d&&l.addEventListener("click",c=>{c.stopPropagation(),La(this,d)})}),e.navigationPath){let l=this.shadowRoot.getElementById("vehicle-header"),d=this.shadowRoot.querySelector(".battery-block"),c=()=>{qi("light"),Ul(e.navigationPath)};l&&l.addEventListener("click",c),d&&d.addEventListener("click",c)}this.shadowRoot.querySelectorAll(".action-btn").forEach(l=>{let d=Number(l.getAttribute("data-action-index")),c=e.actions[d];if(!c)return;let u=!1,h=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};l.addEventListener("pointerdown",p=>{p.button!==0||!c.entityId||(u=!1,h(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,u=!0,qi("medium"),La(this,c.entityId)},520))}),l.addEventListener("pointerup",h),l.addEventListener("pointercancel",h),l.addEventListener("pointerleave",h),l.addEventListener("contextmenu",p=>p.preventDefault()),l.addEventListener("click",p=>{if(p.stopPropagation(),u){u=!1;return}typeof c.run=="function"&&(qi("light"),c.run())})})}};customElements.get("mj-vehicle-card")||customElements.define("mj-vehicle-card",sr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-vehicle-card")||window.customCards.push({type:"mj-vehicle-card",name:"MJ Vehicle card",description:"Native-look vehicle card with battery bar, status badges, clickable more-info, and quick controls.",preview:!0});var Ui={en:{"card.name":"MJ Weather","card.description":"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.","editor.entity":"Weather entity (optional, auto-discovered)","editor.mode":"Display mode","weather.empty":"No weather entity found.","weather.feels_like":"Feels like {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Now","weather.today":"Today","weather.hourly":"Hourly forecast","weather.daily":"7-day forecast","weather.loading_forecast":"Loading forecast...","weather.no_forecast":"Forecast unavailable","weather.details":"Conditions","weather.wind":"Wind","weather.gust":"Gusts {value}","weather.humidity":"Humidity","weather.dew_point":"Dew point {value}","weather.pressure":"Pressure","weather.clouds":"Cloud cover","weather.uv":"UV index","weather.visibility":"Visibility","weather.precipitation":"Precipitation","weather.feels_like_label":"Feels like","weather.measured_outside":"Measured outside","weather.alert_title":"Weather alert","weather.my_location":"My location","weather.alert_level_yellow":"Yellow warning","weather.alert_level_orange":"Orange warning","weather.alert_level_red":"Red warning","weather.alert_impacts":"Possible impacts","weather.alert_instruction":"Recommended action","weather.alert_details":"Sensor details","weather.alert_until":"Until {time}","weather.tomorrow":"Tomorrow","scale.uv_low":"Low","scale.uv_moderate":"Moderate","scale.uv_high":"High","scale.uv_very_high":"Very high","scale.uv_extreme":"Extreme","scale.pressure_low":"Low","scale.pressure_normal":"Normal","scale.pressure_high":"High","scale.clouds_clear":"Clear","scale.clouds_few":"Mostly clear","scale.clouds_partly":"Partly cloudy","scale.clouds_overcast":"Overcast","scale.wind_calm":"Calm","scale.wind_light":"Light breeze","scale.wind_gentle":"Gentle breeze","scale.wind_moderate":"Moderate wind","scale.wind_fresh":"Fresh wind","scale.wind_strong":"Strong wind","scale.wind_gale":"Gale","scale.rain_chance":"{percent}% chance","sun.title":"Sun","sun.daylight":"Daylight","sun.elevation":"Elevation","sun.azimuth":"Azimuth","sun.dawn":"Dawn","sun.sunrise":"Sunrise","sun.noon":"Solar noon","sun.sunset":"Sunset","sun.dusk":"Dusk","sun.until_sunset":"Sunset in {duration}","sun.until_sunrise":"Sunrise in {duration}","sun.above_horizon":"Above horizon","sun.below_horizon":"Below horizon","moon.title":"Moon","moon.illumination":"{percent}% lit","moon.age":"Day {days} of 29.5","moon.next_full":"Next full moon","moon.next_new":"Next new moon","moon.in_days":"in {days} d","moon.tomorrow":"tomorrow","moon.today":"today","moon.phase.new_moon":"New moon","moon.phase.waxing_crescent":"Waxing crescent","moon.phase.first_quarter":"First quarter","moon.phase.waxing_gibbous":"Waxing gibbous","moon.phase.full_moon":"Full moon","moon.phase.waning_gibbous":"Waning gibbous","moon.phase.last_quarter":"Last quarter","moon.phase.waning_crescent":"Waning crescent","cond.clear-night":"Clear night","cond.cloudy":"Cloudy","cond.exceptional":"Exceptional","cond.fog":"Fog","cond.hail":"Hail","cond.lightning":"Lightning","cond.lightning-rainy":"Thunderstorm","cond.partlycloudy":"Partly cloudy","cond.pouring":"Heavy rain","cond.rainy":"Rainy","cond.snowy":"Snowy","cond.snowy-rainy":"Sleet","cond.sunny":"Sunny","cond.windy":"Windy","cond.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Vejr","card.description":"Vejroversigt i native stil med timekurve, 7-dages temperatur-bars, solbue og pr\xE6cise m\xE5nefaser.","editor.entity":"Vejrentitet (valgfri, findes automatisk)","editor.mode":"Visningstilstand","weather.empty":"Ingen vejrentitet fundet.","weather.feels_like":"F\xF8les som {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Nu","weather.today":"I dag","weather.hourly":"Time for time","weather.daily":"7-dages prognose","weather.loading_forecast":"Henter prognose...","weather.no_forecast":"Prognose ikke tilg\xE6ngelig","weather.details":"Vejrforhold","weather.wind":"Vind","weather.gust":"Vindst\xF8d {value}","weather.humidity":"Luftfugtighed","weather.dew_point":"Dugpunkt {value}","weather.pressure":"Lufttryk","weather.clouds":"Skyd\xE6kke","weather.uv":"UV-indeks","weather.visibility":"Sigtbarhed","weather.precipitation":"Nedb\xF8r","weather.feels_like_label":"F\xF8les som","weather.measured_outside":"M\xE5lt udend\xF8rs","weather.alert_title":"Vejrvarsel","weather.my_location":"Min position","weather.alert_level_yellow":"Gult varsel","weather.alert_level_orange":"Orange varsel","weather.alert_level_red":"R\xF8dt varsel","weather.alert_impacts":"Mulige konsekvenser","weather.alert_instruction":"Anbefalet handling","weather.alert_details":"Sensordetaljer","weather.alert_until":"Indtil {time}","weather.tomorrow":"I morgen","scale.uv_low":"Lav","scale.uv_moderate":"Moderat","scale.uv_high":"H\xF8j","scale.uv_very_high":"Meget h\xF8j","scale.uv_extreme":"Ekstrem","scale.pressure_low":"Lavt","scale.pressure_normal":"Normalt","scale.pressure_high":"H\xF8jt","scale.clouds_clear":"Klart","scale.clouds_few":"Let skyet","scale.clouds_partly":"Delvist skyet","scale.clouds_overcast":"Overskyet","scale.wind_calm":"Stille","scale.wind_light":"Svag vind","scale.wind_gentle":"Let vind","scale.wind_moderate":"J\xE6vn vind","scale.wind_fresh":"Frisk vind","scale.wind_strong":"H\xE5rd vind","scale.wind_gale":"Kuling","scale.rain_chance":"{percent}% risiko","sun.title":"Sol","sun.daylight":"Dagslys","sun.elevation":"Solh\xF8jde","sun.azimuth":"Retning","sun.dawn":"Daggry","sun.sunrise":"Solopgang","sun.noon":"Middag","sun.sunset":"Solnedgang","sun.dusk":"Skumring","sun.until_sunset":"Solnedgang om {duration}","sun.until_sunrise":"Solopgang om {duration}","sun.above_horizon":"Over horisonten","sun.below_horizon":"Under horisonten","moon.title":"M\xE5ne","moon.illumination":"{percent}% belyst","moon.age":"Dag {days} af 29,5","moon.next_full":"N\xE6ste fuldm\xE5ne","moon.next_new":"N\xE6ste nym\xE5ne","moon.in_days":"om {days} d","moon.tomorrow":"i morgen","moon.today":"i dag","moon.phase.new_moon":"Nym\xE5ne","moon.phase.waxing_crescent":"Tiltagende m\xE5ne","moon.phase.first_quarter":"F\xF8rste kvarter","moon.phase.waxing_gibbous":"Tiltagende gibb\xF8s","moon.phase.full_moon":"Fuldm\xE5ne","moon.phase.waning_gibbous":"Aftagende gibb\xF8s","moon.phase.last_quarter":"Sidste kvarter","moon.phase.waning_crescent":"Aftagende m\xE5ne","cond.clear-night":"Klar nat","cond.cloudy":"Overskyet","cond.exceptional":"Us\xE6dvanligt","cond.fog":"T\xE5ge","cond.hail":"Hagl","cond.lightning":"Lyn","cond.lightning-rainy":"Tordenvejr","cond.partlycloudy":"Delvist skyet","cond.pouring":"Skybrud","cond.rainy":"Regn","cond.snowy":"Sne","cond.snowy-rainy":"Slud","cond.sunny":"Solskin","cond.windy":"Bl\xE6sende","cond.windy-variant":"Bl\xE6sende & skyet"}},lr={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"},Ia={sunny:{fg:"#ffb300",tint:"rgba(255, 179, 0, 0.16)",border:"rgba(255, 179, 0, 0.28)"},partlycloudy:{fg:"#42a5f5",tint:"rgba(66, 165, 245, 0.14)",border:"rgba(66, 165, 245, 0.26)"},cloudy:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},fog:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},rainy:{fg:"#29b6f6",tint:"rgba(41, 182, 246, 0.16)",border:"rgba(41, 182, 246, 0.28)"},pouring:{fg:"#1e88e5",tint:"rgba(30, 136, 229, 0.18)",border:"rgba(30, 136, 229, 0.3)"},"lightning-rainy":{fg:"#7e57c2",tint:"rgba(126, 87, 194, 0.18)",border:"rgba(126, 87, 194, 0.3)"},lightning:{fg:"#ab47bc",tint:"rgba(171, 71, 188, 0.16)",border:"rgba(171, 71, 188, 0.28)"},snowy:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"snowy-rainy":{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},hail:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"clear-night":{fg:"#5c6bc0",tint:"rgba(92, 107, 192, 0.18)",border:"rgba(92, 107, 192, 0.3)"},windy:{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"},"windy-variant":{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"}},Kl=["N","NE","E","SE","S","SW","W","NW"],Yl=["N","N\xD8","\xD8","S\xD8","S","SV","V","NV"],Xl=["outside","outdoor","garden","yard","backyard","patio","balcony","terrace","driveway","exterior","ude","udend\xF8rs","have","terrasse","altan","indk\xF8rsel"],Ql=new Set(["wind_speed","wind_direction","precipitation","precipitation_intensity","atmospheric_pressure","irradiance"]),Jl=29.530588861,Na=new Map,Zl=10*60*1e3;function ec(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function V(i,e="en",t={}){let r=(Ui[e]||Ui.en)[i]??Ui.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function F(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function fi(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function At(i,e="\xB0C",t=0){let n=Number(i);return Number.isNaN(n)?"":`${t>0?n.toFixed(t):String(Math.round(n))}${e==="\xB0C"||e==="\xB0F"?"\xB0":` ${e}`}`}function xt(i){if(!i||Number.isNaN(i.getTime()))return"--:--";let e=String(i.getHours()).padStart(2,"0"),t=String(i.getMinutes()).padStart(2,"0");return`${e}:${t}`}function cr(i,e){let t=Math.max(0,Math.round(i)),n=Math.floor(t/60),r=t%60,a=e==="da"?"t":"h";return n<=0?`${r}m`:`${n}${a} ${String(r).padStart(2,"0")}m`}function Vi(i,e){let t=Number(i);if(Number.isNaN(t))return"";let n=(t%360+360)%360,r=Math.round(n/45)%8;return(e==="da"?Yl:Kl)[r]}function tc(i,e){let t=Number(i);if(Number.isNaN(t))return 0;let n=String(e||"km/h").toLowerCase();return n==="m/s"?t*3.6:n==="mph"?t*1.60934:n==="kn"||n==="kt"?t*1.852:t}function ic(i,e,t){let n=tc(i,e);return n<2?V("scale.wind_calm",t):n<12?V("scale.wind_light",t):n<20?V("scale.wind_gentle",t):n<29?V("scale.wind_moderate",t):n<39?V("scale.wind_fresh",t):n<50?V("scale.wind_strong",t):V("scale.wind_gale",t)}function nc(i,e){let t=Number(i);return Number.isNaN(t)||t<3?{label:V("scale.uv_low",e),color:"#66bb6a"}:t<6?{label:V("scale.uv_moderate",e),color:"#ffb300"}:t<8?{label:V("scale.uv_high",e),color:"#ff9800"}:t<11?{label:V("scale.uv_very_high",e),color:"#f44336"}:{label:V("scale.uv_extreme",e),color:"#ab47bc"}}function rc(i,e,t){let n=Number(i);if(Number.isNaN(n))return"";let r=String(e||"hPa").toLowerCase().includes("inhg")?n*33.8639:n;return r<1005?V("scale.pressure_low",t):r>1022?V("scale.pressure_high",t):V("scale.pressure_normal",t)}function ac(i,e){let t=Number(i);return Number.isNaN(t)?"":t<15?V("scale.clouds_clear",e):t<45?V("scale.clouds_few",e):t<80?V("scale.clouds_partly",e):V("scale.clouds_overcast",e)}function dr(i,e="\xB0C"){let t=Number(i);return Number.isNaN(t)?"#42a5f5":(String(e).includes("F")&&(t=(t-32)/1.8),t<=-2?"#4fc3f7":t<=3?"#29b6f6":t<=8?"#26c6da":t<=13?"#4db6ac":t<=18?"#66bb6a":t<=23?"#ffb300":t<=28?"#ff7043":"#ef5350")}function oc(i,e,t,n){if(Number.isNaN(i))return null;let r=0;if(!Number.isNaN(e)){let a=String(t||"km/h").toLowerCase();a==="m/s"?r=e*3.6:a==="mph"?r=e*1.60934:a==="kn"||a==="kt"?r=e*1.852:r=e}if(i<=10&&r>4.8){let a=Math.pow(r,.16);return 13.12+.6215*i-11.37*a+.3965*i*a}if(i>=27&&!Number.isNaN(n)&&n>=40){let a=i*1.8+32,o=n;return(-42.379+2.04901523*a+10.14333127*o-.22475541*a*o-.00683783*a*a-.05481717*o*o+.00122874*a*a*o+85282e-8*a*o*o-199e-8*a*a*o*o-32)/1.8}return i}function bi(i,e){let t=i+e,n=t/1236.85,r=n*n,a=r*n,o=a*n,s=245155009766e-5+Jl*t+15437e-8*r-15e-8*a+73e-11*o,l=Math.PI/180,d=1-.002516*n-74e-7*r,c=(2.5534+29.1053567*t-14e-7*r-11e-8*a)*l,u=(201.5643+385.81693528*t+.0107582*r+1238e-8*a-58e-9*o)*l,h=(160.7108+390.67050284*t-.0016118*r-227e-8*a+11e-9*o)*l,p=(124.7746-1.56375588*t+.0020672*r+215e-8*a)*l,g=0;if(e===0)g=-.4072*Math.sin(u)+.17241*d*Math.sin(c)+.01608*Math.sin(2*u)+.01039*Math.sin(2*h)+.00739*d*Math.sin(u-c)-.00514*d*Math.sin(u+c)+.00208*d*d*Math.sin(2*c)-.00111*Math.sin(u-2*h)-57e-5*Math.sin(u+2*h)+56e-5*d*Math.sin(2*u+c)-42e-5*Math.sin(3*u)+42e-5*d*Math.sin(c+2*h)+38e-5*d*Math.sin(c-2*h)-24e-5*d*Math.sin(2*u-c)-17e-5*Math.sin(p);else if(e===.5)g=-.40614*Math.sin(u)+.17302*d*Math.sin(c)+.01614*Math.sin(2*u)+.01043*Math.sin(2*h)+.00734*d*Math.sin(u-c)-.00515*d*Math.sin(u+c)+.00209*d*d*Math.sin(2*c)-.00111*Math.sin(u-2*h)-57e-5*Math.sin(u+2*h)+56e-5*d*Math.sin(2*u+c)-42e-5*Math.sin(3*u)+42e-5*d*Math.sin(c+2*h)+38e-5*d*Math.sin(c-2*h)-24e-5*d*Math.sin(2*u-c)-17e-5*Math.sin(p);else{g=-.62801*Math.sin(u)+.17172*d*Math.sin(c)-.01183*d*Math.sin(u+c)+.00862*Math.sin(2*u)+.00804*Math.sin(2*h)+.00454*d*Math.sin(u-c)+.00204*d*d*Math.sin(2*c)-.0018*Math.sin(u-2*h)-7e-4*Math.sin(u+2*h)-4e-4*Math.sin(3*u);let b=.00306-38e-5*d*Math.cos(c)+26e-5*Math.cos(u)-2e-5*Math.cos(u-c)+2e-5*Math.cos(u+c)+2e-5*Math.cos(2*h);g+=e===.25?b:-b}s+=g;let m=(s-24405875e-1)*864e5-69e3;return new Date(m)}function sc(i=new Date){let e=i.getTime(),t=i.getUTCFullYear()+(i.getUTCMonth()+i.getUTCDate()/31)/12,n=Math.floor((t-2e3)*12.3685),r=p=>{for(let g=n-2;g<=n+3;g+=1){let m=bi(g,p);if(m.getTime()>e)return m}return bi(n+1,p)},a=bi(n-2,0),o=bi(n+2,0);for(let p=n-2;p<=n+3;p+=1){let g=bi(p,0);if(g.getTime()<=e)a=g;else{o=g;break}}let s=r(.5),l=Math.max(1,o.getTime()-a.getTime()),d=Math.max(0,Math.min(1,(e-a.getTime())/l)),c=(e-a.getTime())/864e5,u=Math.round((1-Math.cos(d*2*Math.PI))/2*100),h="new_moon";return d<.03||d>=.97?h="new_moon":d<.22?h="waxing_crescent":d<.28?h="first_quarter":d<.47?h="waxing_gibbous":d<.53?h="full_moon":d<.72?h="waning_gibbous":d<.78?h="last_quarter":h="waning_crescent",{phaseFraction:d,ageDays:c,illuminationPercent:u,computedPhaseKey:h,nextFullMoon:s,nextNewMoon:o}}function lc(i,e=48){let a=i*2*Math.PI,o=Math.cos(a),s=Math.abs(o)*20,l=i<=.5,d="";if(i<=.01||i>=.99)d="";else if(i>=.49&&i<=.51)d='<circle cx="24" cy="24" r="20" fill="url(#mjMoonLit)" />';else if(l){let c=o>0?0:1;d=`<path d="M 24 4 A 20 20 0 0 1 24 44 A ${s.toFixed(2)} 20 0 0 ${c} 24 4 Z" fill="url(#mjMoonLit)" />`}else{let c=o>0?1:0;d=`<path d="M 24 4 A 20 20 0 0 0 24 44 A ${s.toFixed(2)} 20 0 0 ${c} 24 4 Z" fill="url(#mjMoonLit)" />`}return`
    <svg viewBox="0 0 48 48" width="${e}" height="${e}" class="moon-svg" aria-hidden="true">
      <defs>
        <radialGradient id="mjMoonLit" cx="38%" cy="34%" r="72%">
          <stop offset="0%" stop-color="#fff8dc" />
          <stop offset="68%" stop-color="#f3d98b" />
          <stop offset="100%" stop-color="#d4b15d" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="rgba(127, 138, 165, 0.22)" stroke="rgba(243, 217, 139, 0.35)" stroke-width="1" />
      ${d}
      <circle cx="19" cy="18" r="2.2" fill="rgba(120, 100, 50, 0.14)" />
      <circle cx="29" cy="28" r="3" fill="rgba(120, 100, 50, 0.12)" />
      <circle cx="26" cy="16" r="1.4" fill="rgba(120, 100, 50, 0.12)" />
    </svg>
  `}function Ra(i,e,t){if(!i||Number.isNaN(i.getTime()))return"--";let n=t==="da"?"da-DK":"en-GB",r=i.toLocaleDateString(n,{day:"numeric",month:"short"}),a=xt(i),o=Math.round((i.getTime()-e.getTime())/864e5),s="";return o<=0?s=V("moon.today",t):o===1?s=V("moon.tomorrow",t):s=V("moon.in_days",t,{days:o}),{dateTime:`${r} \xB7 ${a}`,relative:s}}function cc(i,e=new Date){let t=i?.states?.["sun.sun"];if(!t)return null;let n=t.attributes||{},r=t.state==="above_horizon",a=Number(n.elevation),o=Number(n.azimuth),s=x=>{if(!x)return null;let w=new Date(x);return Number.isNaN(w.getTime())?null:w},l=s(n.next_rising),d=s(n.next_setting),c=s(n.next_dawn),u=s(n.next_dusk),h=s(n.next_noon),p=e.getTime(),g=l,m=d,b=864e5;l&&d&&(r?(m=d,g=new Date(l.getTime()-b)):l.getTime()<d.getTime()?(g=l,m=d):(g=new Date(l.getTime()-b),m=d));let f=null,_=r?.5:0;if(g&&m&&m.getTime()>g.getTime()){let x=m.getTime()-g.getTime();f=Math.round(x/6e4),r?_=Math.max(0,Math.min(1,(p-g.getTime())/x)):_=p<g.getTime()?0:1}let v=r?d?d.getTime()-p:null:l?l.getTime()-p:null;return{entityId:"sun.sun",isAboveHorizon:r,elevation:Number.isNaN(a)?null:a,azimuth:Number.isNaN(o)?null:o,todayRise:g,todaySet:m,nextRising:l,nextSetting:d,nextDawn:c,nextDusk:u,nextNoon:h,daylightMinutes:f,dayProgress:_,minutesToTransition:v!==null?Math.max(0,Math.round(v/6e4)):null}}function dc(i,e=!1){let n=e?76:94,r=e?54:66,a=22,o=238,s=o-a,l=e?40:50,d=v=>{let x=a+v*s,w=r-Math.sin(v*Math.PI)*l;return{x,y:w}},c=36,u=[];for(let v=0;v<=c;v+=1)u.push(d(v/c));let h=u.map((v,x)=>`${x===0?"M":"L"} ${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join(" "),p=`${h} L ${o} ${r} L ${a} ${r} Z`,g="",m=a,b=r+8;if(i.isAboveHorizon){let v=Math.max(.02,Math.min(.98,i.dayProgress)),x=d(v);m=x.x,b=x.y;let w=Math.max(2,Math.round(v*c)),y=[];for(let k=0;k<=w;k+=1)y.push(d(k/w*v));g=y.map((k,T)=>`${T===0?"M":"L"} ${k.x.toFixed(1)} ${k.y.toFixed(1)}`).join(" ")}else m=i.nextRising&&i.nextRising.getHours()>=3&&new Date().getHours()<12?a-6:o+6,b=r+10;let f=xt(i.todayRise||i.nextRising),_=xt(i.todaySet||i.nextSetting);return`
    <svg viewBox="0 0 260 ${n}" class="sun-arc-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mjSunArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(255, 179, 0, 0.28)" />
          <stop offset="100%" stop-color="rgba(255, 179, 0, 0.02)" />
        </linearGradient>
      </defs>
      <path d="${p}" fill="url(#mjSunArea)" />
      <line x1="8" y1="${r}" x2="252" y2="${r}" stroke="rgba(127, 127, 127, 0.3)" stroke-width="1" stroke-dasharray="3 3" />
      <path d="${h}" fill="none" stroke="rgba(255, 179, 0, 0.32)" stroke-width="2" stroke-linecap="round" />
      ${g?`<path d="${g}" fill="none" stroke="#ffb300" stroke-width="2.6" stroke-linecap="round" />`:""}
      <circle cx="${a}" cy="${r}" r="2.6" fill="rgba(255, 179, 0, 0.7)" />
      <circle cx="${o}" cy="${r}" r="2.6" fill="rgba(255, 138, 101, 0.7)" />
      ${i.isAboveHorizon?`
            <circle cx="${m.toFixed(1)}" cy="${b.toFixed(1)}" r="8.5" fill="rgba(255, 179, 0, 0.26)" />
            <circle cx="${m.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5" fill="#ffb300" stroke="#ffffff" stroke-width="1.4" />
          `:`
            <circle cx="${m.toFixed(1)}" cy="${b.toFixed(1)}" r="4" fill="#7986cb" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" />
          `}
      <text x="${a}" y="${n-2}" text-anchor="start" class="sun-svg-label">${F(f)}</text>
      <text x="${o}" y="${n-2}" text-anchor="end" class="sun-svg-label">${F(_)}</text>
    </svg>
  `}function yi(i,e,t){if(!i||Number.isNaN(i.getTime()))return"";let n=i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate(),r=xt(i);if(n)return r;let a=new Date(e.getFullYear(),e.getMonth(),e.getDate()+1);if(i.getFullYear()===a.getFullYear()&&i.getMonth()===a.getMonth()&&i.getDate()===a.getDate())return`${V("weather.tomorrow",t)} ${r}`;let s=t==="da"?"da-DK":"en-GB",l=i.toLocaleDateString(s,{weekday:"short"});return l=l.charAt(0).toUpperCase()+l.slice(1).replace(/\.$/,""),`${l} ${r}`}function uc(i,e,t){let n=new Date,r=i?new Date(i):null,a=e?new Date(e):null,o=r&&!Number.isNaN(r.getTime()),s=a&&!Number.isNaN(a.getTime());return o&&s?r.getTime()<=n.getTime()?V("weather.alert_until",t,{time:yi(a,n,t)}):`${yi(r,n,t)} \u2013 ${yi(a,n,t)}`:s?V("weather.alert_until",t,{time:yi(a,n,t)}):o?yi(r,n,t):""}function hc(i,e){if(!e)return!1;let t=i?.areas?.[e],n=t?.floor_id?i?.floors?.[t.floor_id]:null;return[t?.name||"",n?.name||""].map(a=>a.toLowerCase()).filter(Boolean).some(a=>Xl.some(o=>a.includes(o)))}function Pa(i){for(let[e,t]of Object.entries(i?.entities||{}))if(t?.platform==="moon"&&!t.disabled_by&&!t.hidden_by&&i?.states?.[e])return e;for(let e of Object.keys(i?.states||{}))if(e.startsWith("sensor.")&&e.includes("moon_phase"))return e;return null}function pc(i,e){let t=new Set(e?.excluded_entities||[]),n=new Set(e?.excluded_labels||[]),r=new Set(e?.outdoor_entities||[]),a=new Set(e?.outdoor_area_ids||[]),o=String(e?.vehicle_label||"vehicle").toLowerCase(),s=[];for(let[l,d]of Object.entries(i?.states||{})){if(!l.startsWith("sensor.")||t.has(l))continue;let c=d?.state;if(!c||c==="unavailable"||c==="unknown")continue;let u=i.entities?.[l];if(u&&(u.hidden===!0||u.hidden_by!=null||u.disabled_by!=null))continue;let h=Mi(i,u?.device_id);if(h.some(w=>w.disabled_by!=null)||[...Array.isArray(u?.labels)?u.labels:[],...h.flatMap(w=>Array.isArray(w.labels)?w.labels:[])].some(w=>n.has(w)||String(w).toLowerCase()===o))continue;let g=String(u?.platform||"").toLowerCase(),m=l.toLowerCase();if(["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"].some(w=>g.includes(w)||m.includes(w))||g==="sun"||g==="moon"||g==="dynamic_weather")continue;let b=d?.attributes?.device_class||"",f=u?.area_id||h.find(w=>w.area_id)?.area_id||null,_=r.has(l)||f&&a.has(f),v=Ql.has(b),x=(b==="temperature"||b==="humidity")&&(hc(i,f)||m.includes("outdoor")||m.includes("outside"));if(_||v||x){let w=d?.attributes?.unit_of_measurement||"",y=f&&i?.areas?.[f]?.name?i.areas[f].name:"",k=d?.attributes?.friendly_name||l;s.push({entityId:l,name:y&&!k.toLowerCase().includes(y.toLowerCase())?`${y} \xB7 ${k}`:k,value:w?`${c} ${w}`:c,deviceClass:b})}}return s.slice(0,6)}var ur=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hourlyForecast=[],this._dailyForecast=[],this._forecastLoading=!1,this._loadingCacheKey=null,this._selectedEntityId=null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds=new Set,this._lastSignature="",this._throttleTimer=null,this._overflowObservers=[]}static getConfigForm(){return{schema:[{name:"entity",selector:{entity:{domain:"weather"}}},{name:"mode",selector:{select:{mode:"dropdown",options:["full","compact"]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return V(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"full"}}setConfig(e){this._config={entity:"",home_weather_entity:null,locations:[],mode:"full",outdoor_entities:[],outdoor_area_ids:[],excluded_entities:[],excluded_labels:[],vehicle_label:"vehicle",...e||{}},this._lastSignature="",this._hass&&this.isConnected&&(this._ensureForecasts(),this._render(!0))}connectedCallback(){let e=this._config.mode==="compact"?"compact":"full",t=aa(e);this._selectedEntityId=t||null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._lastSignature="",this._hass&&(this._ensureForecasts(),this._render(!1))}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._config.mode==="compact"&&ra("full",1500),this._cleanupOverflowObservers()}set hass(e){if(this._hass=e,!!this.isConnected){if(this._ensureForecasts(),!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},350))}}getCardSize(){return this._config.mode==="compact"?6:10}getGridOptions(){return{columns:"full"}}_cleanupOverflowObservers(){for(let e of this._overflowObservers)e.disconnect();this._overflowObservers=[]}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let n=Math.max(0,e.scrollWidth-e.clientWidth),r=n>4;e.classList.toggle("has-more-left",r&&e.scrollLeft>4),e.classList.toggle("has-more-right",r&&e.scrollLeft<n-4)};if(e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"){let n=new ResizeObserver(t);n.observe(e),this._overflowObservers.push(n)}window.requestAnimationFrame(t)}_resolveLocationsModel(){if(!this._hass)return{locations:[],activeLocation:null};let e=qt(this._hass,this._config),t=e.locations,n=null;if(this._selectedEntityId&&(n=t.find(r=>r.entityId===this._selectedEntityId)||null),!n&&this._config.entity&&(n=t.find(r=>r.entityId===this._config.entity)||null),n||(n=e.defaultLocation||t[0]||null),!n&&this._config.entity&&this._hass.states?.[this._config.entity]){let a=this._hass.states[this._config.entity].attributes||{};n={entityId:this._config.entity,name:a.friendly_name||this._config.entity,configName:null,isDynamic:!1,isCurrentUserDynamic:!1,isHome:!0,includeOutdoorSensors:!0,regionCode:String(a.region_code||""),regionName:String(a.region_name||""),latitude:a.latitude!=null?Number(a.latitude):null,longitude:a.longitude!=null?Number(a.longitude):null,activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1}}return{locations:t,activeLocation:n}}_getForecastCacheKey(e){if(!e?.entityId)return null;let t=this._hass?.states?.[e.entityId]?.attributes||{},n=t.latitude,r=t.longitude;return n!=null&&r!=null&&!Number.isNaN(Number(n))&&!Number.isNaN(Number(r))?`${e.entityId}@${Number(n).toFixed(2)},${Number(r).toFixed(2)}`:e.entityId}async _ensureForecasts(){let{activeLocation:e}=this._resolveLocationsModel(),t=e?.entityId||null,n=this._getForecastCacheKey(e);if(!t||!n||!this._hass)return;let r=Date.now(),a=Na.get(n);if(a&&r-a.fetchedAt<Zl){(a.hourly!==this._hourlyForecast||a.daily!==this._dailyForecast||this._forecastLoading)&&(this._hourlyForecast=a.hourly,this._dailyForecast=a.daily,this._forecastLoading=!1,this._loadingCacheKey=null,this._render(!0));return}if(this._loadingCacheKey===n)return;this._loadingCacheKey=n,this._forecastLoading=!0;let o=async p=>{try{let g=await this._hass.callWS({type:"call_service",domain:"weather",service:"get_forecasts",service_data:{type:p},target:{entity_id:t},return_response:!0}),b=(g?.response??g)?.[t]?.forecast;return Array.isArray(b)?b:[]}catch{return[]}},[s,l]=await Promise.all([o("hourly"),o("daily")]),d=Array.isArray(this._hass?.states?.[t]?.attributes?.forecast)?this._hass.states[t].attributes.forecast:[],c=s.length>0?s:[],u=l.length>0?l:d;if(Na.set(n,{hourly:c,daily:u,fetchedAt:Date.now()}),this._getForecastCacheKey(this._resolveLocationsModel().activeLocation)!==n){this._loadingCacheKey===n&&(this._loadingCacheKey=null);return}this._hourlyForecast=c,this._dailyForecast=u,this._forecastLoading=!1,this._loadingCacheKey=null,this.isConnected&&this._render(!0)}_openMoreInfo(e){e&&(fi("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_buildHourlySection(e,t,n,r,a,o){if(e.length===0)return`
        <ha-card class="section-card">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${F(V("weather.hourly",a))}</span>
          </div>
          <div class="empty-msg">
            ${F(this._forecastLoading?V("weather.loading_forecast",a):V("weather.no_forecast",a))}
          </div>
        </ha-card>
      `;let s=e.slice(0,24),l=s.map(M=>Number(M.temperature)).filter(M=>!Number.isNaN(M)),d=l.length?Math.min(...l):0,c=l.length?Math.max(...l):10,u=Math.max(2,c-d),h=s.map(M=>Math.max(0,Number(M.precipitation||0))),p=Math.max(1,...h),g=h.some(M=>M>0),m=58,b=s.length*m,f=56,_=10,x=f-_-10,w=s.map((M,$)=>{let P=Number(M.temperature),B=Number.isNaN(P)?.5:(P-d)/u;return{x:$*m+m/2,y:_+(1-B)*x}}),y="";for(let M=0;M<w.length;M+=1){let $=w[M];if(M===0)y=`M ${$.x.toFixed(1)} ${$.y.toFixed(1)}`;else{let P=w[M-1],B=(P.x+$.x)/2;y+=` C ${B.toFixed(1)} ${P.y.toFixed(1)}, ${B.toFixed(1)} ${$.y.toFixed(1)}, ${$.x.toFixed(1)} ${$.y.toFixed(1)}`}}let k=`${y} L ${w[w.length-1].x.toFixed(1)} ${f} L ${w[0].x.toFixed(1)} ${f} Z`,T=g?s.map((M,$)=>{let P=Math.max(0,Number(M.precipitation||0));if(P<=0)return"";let B=Math.max(4,P/p*20);return`<rect x="${($*m+m/2-8).toFixed(1)}" y="${(f-B).toFixed(1)}" width="16" height="${B.toFixed(1)}" rx="3" fill="rgba(41, 182, 246, 0.35)" />`}).join(""):"",E=M=>{let $=V(`cond.${M?.condition||""}`,a),P=M?.wind_speed!=null?`${Number(M.wind_speed).toFixed(1)} ${r}${M.wind_bearing!=null?` ${Vi(M.wind_bearing,a)}`:""}`:"",B=Number(M?.precipitation||0)>=.1?`${Number(M.precipitation).toFixed(1)} ${n}`:M?.precipitation_probability>=40?`${Math.round(M.precipitation_probability)}%`:"";return[$,B,P].filter(Boolean).join(" \xB7 ")},A=Math.max(0,Math.min(s.length-1,this._selectedHourIndex)),L=E(s[A]);return`
      <ha-card class="section-card">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${F(V("weather.hourly",a))}</span>
          </div>
          <span class="header-meta" id="hourly-meta">${F(L)}</span>
        </div>
        <div class="hourly-scroll" id="hourly-scroll">
          <div class="hourly-inner" style="width:${b}px;">
            <svg viewBox="0 0 ${b} ${f}" width="${b}" height="${f}" class="hourly-curve-svg" aria-hidden="true">
              <defs>
                <linearGradient id="mjTempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="rgba(66, 165, 245, 0.28)" />
                  <stop offset="100%" stop-color="rgba(66, 165, 245, 0.01)" />
                </linearGradient>
              </defs>
              ${T}
              <path d="${k}" fill="url(#mjTempGrad)" />
              <path d="${y}" fill="none" stroke="#42a5f5" stroke-width="2.2" stroke-linecap="round" />
              ${w.map((M,$)=>`
                    <circle
                      data-hour-dot-idx="${$}"
                      cx="${M.x.toFixed(1)}"
                      cy="${M.y.toFixed(1)}"
                      r="${$===A?"4.4":"2.4"}"
                      fill="${$===A?"#42a5f5":"var(--ha-card-background, var(--card-background-color))"}"
                      stroke="#42a5f5"
                      stroke-width="2"
                    />
                  `).join("")}
            </svg>
            <div class="hourly-strip">
              ${s.map((M,$)=>{let P=new Date(M.datetime),B=$===0?V("weather.now",a):xt(P),Y=lr[M.condition]||"mdi:weather-cloudy",X=Number(M.precipitation||0),j=Number(M.precipitation_probability||0),J=X>=.1?`${X.toFixed(1)} ${n}`:j>=40?`${Math.round(j)}%`:"";return`
                    <button
                      type="button"
                      class="hour-pill ${$===A?"selected":""}"
                      data-hour-idx="${$}"
                      data-hour-meta="${F(E(M))}"
                    >
                      <span class="hour-time">${F(B)}</span>
                      <ha-icon class="hour-icon" icon="${Y}"></ha-icon>
                      <span class="hour-temp">${F(At(M.temperature,t))}</span>
                      <span class="hour-precip">${F(J)}</span>
                    </button>
                  `}).join("")}
            </div>
          </div>
        </div>
      </ha-card>
    `}_buildDailySection(e,t,n,r,a,o){if(e.length===0)return"";let s=e.slice(0,7),l=s.map(m=>Number(m.templow??m.temperature)).filter(m=>!Number.isNaN(m)),d=s.map(m=>Number(m.temperature)).filter(m=>!Number.isNaN(m)),c=l.length?Math.min(...l):0,u=d.length?Math.max(...d):15,h=Math.max(1,u-c),p=o==="da"?"da-DK":"en-GB",g=s.map((m,b)=>{let f=new Date(m.datetime),_=b===0?V("weather.today",o):f.toLocaleDateString(p,{weekday:"short"});_=_.charAt(0).toUpperCase()+_.slice(1).replace(/\.$/,"");let v=lr[m.condition]||"mdi:weather-cloudy",x=V(`cond.${m.condition||""}`,o),w=Number(m.temperature),y=Number(m.templow??m.temperature),k=Math.max(0,Math.min(100,(y-c)/h*100)),T=Math.max(k+6,Math.min(100,(w-c)/h*100)),E=Math.max(6,T-k),A=dr(y,n),L=dr(w,n),M=Number(m.precipitation||0),$=Number(m.precipitation_probability||0),P=M>=.1?`${M.toFixed(1)} ${r}`:$>=40?`${Math.round($)}%`:"",B="";b===0&&!Number.isNaN(t)&&(B=`<span class="range-now-dot" style="left:${Math.max(k,Math.min(T,(t-c)/h*100)).toFixed(1)}%;"></span>`);let Y=[`<span class="daily-detail-chip"><ha-icon icon="${v}"></ha-icon><span>${F(x)}</span></span>`];if(M>=.1||$>=15){let j=[];M>=.1&&j.push(`${M.toFixed(1)} ${r}`),$>=15&&j.push(V("scale.rain_chance",o,{percent:Math.round($)})),Y.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-rainy"></ha-icon><span>${F(j.join(" \xB7 "))}</span></span>`)}if(m.wind_speed!=null){let j=m.wind_bearing!=null?` ${Vi(m.wind_bearing,o)}`:"";Y.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-windy"></ha-icon><span>${F(`${Number(m.wind_speed).toFixed(1)} ${a}${j}`)}</span></span>`)}m.humidity!=null&&Y.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:water-percent"></ha-icon><span>${Math.round(Number(m.humidity))}%</span></span>`);let X=this._expandedDayIndex===b;return`
          <div class="daily-item ${X?"expanded":""}" data-day-item="${b}">
            <button type="button" class="daily-row" data-day-idx="${b}" aria-expanded="${X?"true":"false"}">
              <span class="daily-day">${F(_)}</span>
              <div class="daily-icon-col">
                <ha-icon icon="${v}"></ha-icon>
                <span class="daily-precip">${F(P)}</span>
              </div>
              <span class="daily-low">${F(At(y,n))}</span>
              <div class="daily-range-track">
                <div
                  class="daily-range-fill"
                  style="left:${k.toFixed(1)}%;width:${E.toFixed(1)}%;background:linear-gradient(90deg, ${A} 0%, ${L} 100%);"
                ></div>
                ${B}
              </div>
              <span class="daily-high">${F(At(w,n))}</span>
              <ha-icon class="daily-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
            <div class="daily-details">${Y.join("")}</div>
          </div>
        `}).join("");return`
      <ha-card class="section-card">
        <div class="card-header">
          <ha-icon icon="mdi:calendar-week"></ha-icon>
          <span>${F(V("weather.daily",o))}</span>
        </div>
        <div class="daily-list">${g}</div>
      </ha-card>
    `}_buildSunCard(e,t,n){if(!e)return"";let r=e.minutesToTransition!==null?e.isAboveHorizon?V("sun.until_sunset",t,{duration:cr(e.minutesToTransition,t)}):V("sun.until_sunrise",t,{duration:cr(e.minutesToTransition,t)}):e.isAboveHorizon?V("sun.above_horizon",t):V("sun.below_horizon",t),a=e.daylightMinutes!==null?cr(e.daylightMinutes,t):"--",o=n?`
        <div class="astro-foot-row">
          <span>${F(V("sun.daylight",t))}: <strong>${F(a)}</strong></span>
          ${e.elevation!==null?`<span>${e.elevation.toFixed(1)}\xB0</span>`:""}
        </div>
      `:`
        <div class="sun-schedule">
          <div class="sun-step">
            <span class="sun-step-label">${F(V("sun.dawn",t))}</span>
            <span class="sun-step-time">${F(xt(e.nextDawn))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${F(V("sun.sunrise",t))}</span>
            <span class="sun-step-time">${F(xt(e.todayRise||e.nextRising))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${F(V("sun.noon",t))}</span>
            <span class="sun-step-time">${F(xt(e.nextNoon))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${F(V("sun.sunset",t))}</span>
            <span class="sun-step-time">${F(xt(e.todaySet||e.nextSetting))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${F(V("sun.dusk",t))}</span>
            <span class="sun-step-time">${F(xt(e.nextDusk))}</span>
          </div>
        </div>
        <div class="astro-foot-row">
          <span>${F(V("sun.daylight",t))}: <strong>${F(a)}</strong></span>
          ${e.elevation!==null?`<span>${F(V("sun.elevation",t))}: <strong>${e.elevation.toFixed(1)}\xB0</strong></span>`:""}
          ${e.azimuth!==null?`<span>${F(V("sun.azimuth",t))}: <strong>${Math.round(e.azimuth)}\xB0 ${F(Vi(e.azimuth,t))}</strong></span>`:""}
        </div>
      `;return`
      <ha-card class="section-card astro-card clickable" data-more-info="sun.sun" tabindex="0" role="button">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:weather-sunny" style="color:#ffb300;"></ha-icon>
            <span>${F(V("sun.title",t))}</span>
          </div>
          <span class="header-meta">${F(r)}</span>
        </div>
        ${dc(e,n)}
        ${o}
      </ha-card>
    `}_buildMoonCard(e,t,n){let r=new Date,a=Pa(e),o=sc(r),s=a?e?.states?.[a]?.state:null,l=s&&Ui.en[`moon.phase.${s}`]?s:o.computedPhaseKey,d=V(`moon.phase.${l}`,t),c=Ra(o.nextFullMoon,r,t),u=Ra(o.nextNewMoon,r,t),h=t==="da"?o.ageDays.toFixed(1).replace(".",","):o.ageDays.toFixed(1);return`
      <ha-card
        class="section-card astro-card ${a?"clickable":""}"
        ${a?`data-more-info="${F(a)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:moon-waning-crescent" style="color:#f3d98b;"></ha-icon>
            <span>${F(V("moon.title",t))}</span>
          </div>
          <span class="header-meta">${F(V("moon.illumination",t,{percent:o.illuminationPercent}))}</span>
        </div>
        <div class="moon-main">
          ${lc(o.phaseFraction,n?46:56)}
          <div class="moon-info">
            <div class="moon-phase-name">${F(d)}</div>
            <div class="moon-age">${F(V("moon.age",t,{days:h}))}</div>
          </div>
        </div>
        <div class="moon-events ${n?"compact":""}">
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-full" style="color:#f3d98b;"></ha-icon>
              <span>${F(V("moon.next_full",t))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${F(c.dateTime)}</strong>
              <span class="moon-rel">${F(c.relative)}</span>
            </span>
          </div>
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-new" style="color:var(--secondary-text-color);"></ha-icon>
              <span>${F(V("moon.next_new",t))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${F(u.dateTime)}</strong>
              <span class="moon-rel">${F(u.relative)}</span>
            </span>
          </div>
        </div>
      </ha-card>
    `}_buildLocationSwitcherHtml(e,t,n){return!Array.isArray(e)||e.length<=1?"":`
      <div class="location-switcher-scroll" id="location-switcher-scroll" role="tablist">
        <div class="location-switcher-strip">${e.map(a=>{let o=a.entityId===t,s=a.isCurrentUserDynamic&&!a.configName?V("weather.my_location",n):a.name,l=a.highestAlertRank>=2,d=l?zt(a.highestAlertLevel):null;return`
          <button
            type="button"
            class="loc-chip ${o?"selected":""}"
            data-location-entity="${F(a.entityId)}"
            aria-pressed="${o?"true":"false"}"
          >
            ${a.isCurrentUserDynamic?'<ha-icon class="loc-chip-icon" icon="mdi:crosshairs-gps"></ha-icon>':""}
            <span class="loc-chip-label">${F(s)}</span>
            ${l&&d?`<span class="loc-alert-dot" style="background:${d.fg};" aria-hidden="true"></span>`:""}
          </button>
        `}).join("")}</div>
      </div>
    `}_buildAlertsHtml(e,t){return!Array.isArray(e)||e.length===0?"":`
      <div class="alerts-stack">
        ${e.map((n,r)=>{let a=String(n.id||`${n.entityId}:${r}`),o=zt(n.level),s=Li(n.type,n.level),l=V(`weather.alert_level_${n.level}`,t),d=uc(n.onset,n.expires,t),c=!!(n.description||n.impacts||n.instruction),u=this._expandedAlertIds.has(a),h=[l,d].filter(Boolean).join(" \xB7 ");return c?`
              <ha-card
                class="alert-banner expandable ${u?"expanded":""}"
                data-alert-card="${F(a)}"
                style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
              >
                <button
                  type="button"
                  class="alert-toggle-btn"
                  data-alert-toggle="${F(a)}"
                  aria-expanded="${u?"true":"false"}"
                >
                  <div class="alert-icon"><ha-icon icon="${F(s)}"></ha-icon></div>
                  <div class="alert-body">
                    <div class="alert-meta">${F(h)}</div>
                    <div class="alert-title">${F(n.headline||n.event)}</div>
                    ${n.description?`<div class="alert-preview">${F(n.description)}</div>`:""}
                  </div>
                  <ha-icon class="alert-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
                <div class="alert-expanded-body">
                  ${n.description?`<p class="alert-paragraph">${F(n.description)}</p>`:""}
                  ${n.impacts?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${F(V("weather.alert_impacts",t))}</div>
                          <p class="alert-paragraph">${F(n.impacts)}</p>
                        </div>
                      `:""}
                  ${n.instruction?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${F(V("weather.alert_instruction",t))}</div>
                          <p class="alert-paragraph">${F(n.instruction)}</p>
                        </div>
                      `:""}
                  <div class="alert-footer-actions">
                    <button
                      type="button"
                      class="alert-more-btn"
                      data-more-info="${F(n.entityId)}"
                    >
                      <ha-icon icon="mdi:information-outline"></ha-icon>
                      <span>${F(V("weather.alert_details",t))}</span>
                    </button>
                  </div>
                </div>
              </ha-card>
            `:`
                <ha-card
                  class="alert-banner clickable"
                  data-more-info="${F(n.entityId)}"
                  tabindex="0"
                  role="button"
                  style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
                >
                  <div class="alert-main-row">
                    <div class="alert-icon"><ha-icon icon="${F(s)}"></ha-icon></div>
                    <div class="alert-body">
                      <div class="alert-meta">${F(h)}</div>
                      <div class="alert-title">${F(n.headline||n.event)}</div>
                    </div>
                  </div>
                </ha-card>
              `}).join("")}
      </div>
    `}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=ec(this._hass),{locations:n,activeLocation:r}=this._resolveLocationsModel(),a=r?.entityId||null,o=a?this._hass.states?.[a]:null;if(!o||!r){this.shadowRoot.innerHTML=`
        <ha-card style="padding:20px;text-align:center;color:var(--secondary-text-color);">
          ${F(V("weather.empty",t))}
        </ha-card>
      `;return}let s=this._config.mode==="compact",l=o.attributes||{},d=String(o.state||"cloudy"),c=Number(l.temperature),u=l.temperature_unit||"\xB0C",h=l.wind_speed_unit||"km/h",p=l.precipitation_unit||"mm",g=l.pressure_unit||"hPa",m=l.visibility_unit||"km",b=this._hass.states?.["sun.sun"],f=Pa(this._hass),_=f?this._hass.states?.[f]?.state:"",v=r.includeOutdoorSensors?pc(this._hass,this._config):[],x=r.activeAlerts||[],w=oa(this._hass,r),y=[t,this._config.mode,a,w,n.map(K=>`${K.entityId}:${K.name}:${K.highestAlertLevel}`).join(","),d,l.temperature,l.humidity,l.wind_speed,l.wind_bearing,l.pressure,l.cloud_coverage,l.uv_index,b?.state,Math.round(Number(b?.attributes?.elevation||0)*2),_,this._hourlyForecast.length,this._dailyForecast.length,this._forecastLoading?1:0,v.map(K=>`${K.entityId}:${K.value}`).join(","),x.map(K=>`${K.id}:${K.level}:${K.headline}:${K.expires||""}`).join(",")].join("|");if(!e&&y===this._lastSignature)return;this._lastSignature=y;let k=this.shadowRoot.getElementById("hourly-scroll")?.scrollLeft||0,T=this.shadowRoot.getElementById("location-switcher-scroll")?.scrollLeft||0;this._cleanupOverflowObservers();let E=Ia[d]||Ia.partlycloudy,A=lr[d]||"mdi:weather-partly-cloudy",L=V(`cond.${d}`,t),M=l.apparent_temperature!=null?Number(l.apparent_temperature):u==="\xB0C"?oc(c,Number(l.wind_speed),h,Number(l.humidity)):null,$=M!==null&&!Number.isNaN(M)&&Math.abs(M-c)>=.8,P=this._dailyForecast[0]||null,B=P?.temperature!=null?At(P.temperature,u):"",Y=P?.templow!=null?At(P.templow,u):"",X=P?.precipitation!=null&&Number(P.precipitation)>0?`${Number(P.precipitation).toFixed(1)} ${p}`:"",j=l.wind_bearing!=null?Number(l.wind_bearing):null,J=j!==null?Vi(j,t):"",re=l.wind_speed!=null?`${Number(l.wind_speed).toFixed(1)} ${h}${J?` \xB7 ${J}`:""}`:"",U=s?`
        <div class="hero-pills">
          ${re?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-windy"></ha-icon>
                  <span>${F(re)}</span>
                </span>
              `:""}
          ${l.humidity!=null?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:water-percent"></ha-icon>
                  <span>${Math.round(Number(l.humidity))}%</span>
                </span>
              `:""}
          ${X?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-rainy"></ha-icon>
                  <span>${F(X)}</span>
                </span>
              `:l.pressure!=null?`
                  <span class="hero-pill">
                    <ha-icon icon="mdi:gauge"></ha-icon>
                    <span>${Math.round(Number(l.pressure))} ${F(g)}</span>
                  </span>
                `:""}
        </div>
      `:"",Q=w?`
        <div class="hero-location">
          <ha-icon icon="${r.isCurrentUserDynamic?"mdi:crosshairs-gps":"mdi:map-marker-outline"}"></ha-icon>
          <span>${F(w)}</span>
        </div>
      `:"",me=`
      <ha-card
        class="hero-card clickable"
        data-more-info="${F(a)}"
        tabindex="0"
        role="button"
        style="--hero-fg:${E.fg};--hero-tint:${E.tint};--hero-border:${E.border};"
      >
        <div class="hero-top">
          <div class="hero-icon-box">
            <ha-icon icon="${A}"></ha-icon>
          </div>
          <div class="hero-temp-block">
            <div class="hero-temp">${F(At(c,u,1))}</div>
            <div class="hero-cond">${F(L)}</div>
            ${Q}
          </div>
          <div class="hero-right">
            ${B&&Y?`<div class="hero-hl">${F(V("weather.high_low",t,{high:B,low:Y}))}</div>`:""}
            ${$?`<div class="hero-feels">${F(V("weather.feels_like",t,{temp:At(M,u)}))}</div>`:""}
          </div>
        </div>
        ${U}
      </ha-card>
    `,z="";if(!s){let K=Z=>v.find(we=>we.deviceClass===Z)?.entityId||a,te=[];if(l.wind_speed!=null){let Z=j!==null?(j+180)%360:0,we=ic(l.wind_speed,h,t),Te=[J?`${J} \xB7 ${we}`:we,l.wind_gust_speed!=null?V("weather.gust",t,{value:`${Number(l.wind_gust_speed).toFixed(1)} ${h}`}):""].filter(Boolean);te.push({label:V("weather.wind",t),value:`${Number(l.wind_speed).toFixed(1)} ${h}`,sub:Te[0]||"",icon:j!==null?"mdi:navigation":"mdi:weather-windy",iconRotate:j!==null?Z:null,color:"#26a69a",targetEntityId:K("wind_speed")})}if(l.humidity!=null&&te.push({label:V("weather.humidity",t),value:`${Math.round(Number(l.humidity))}%`,sub:l.dew_point!=null?V("weather.dew_point",t,{value:At(l.dew_point,u,1)}):"",icon:"mdi:water-percent",color:"#29b6f6",targetEntityId:K("humidity")}),l.pressure!=null&&te.push({label:V("weather.pressure",t),value:`${Math.round(Number(l.pressure))} ${g}`,sub:rc(l.pressure,g,t),icon:"mdi:gauge",color:"#7e57c2",targetEntityId:K("atmospheric_pressure")}),l.cloud_coverage!=null&&te.push({label:V("weather.clouds",t),value:`${Math.round(Number(l.cloud_coverage))}%`,sub:ac(l.cloud_coverage,t),icon:"mdi:cloud-outline",color:"#90a4ae",targetEntityId:a}),l.uv_index!=null){let Z=nc(l.uv_index,t);te.push({label:V("weather.uv",t),value:Number(l.uv_index).toFixed(1),sub:Z.label,icon:"mdi:sun-wireless-outline",color:Z.color,targetEntityId:K("uv_index")})}l.visibility!=null&&te.push({label:V("weather.visibility",t),value:`${Number(l.visibility).toFixed(1)} ${m}`,sub:"",icon:"mdi:eye-outline",color:"#42a5f5",targetEntityId:a}),$&&te.push({label:V("weather.feels_like_label",t),value:At(M,u,1),sub:"",icon:"mdi:thermometer",color:dr(M,u),targetEntityId:a}),X&&te.push({label:V("weather.precipitation",t),value:X,sub:V("weather.today",t),icon:"mdi:weather-rainy",color:"#29b6f6",targetEntityId:K("precipitation")}),te.length>0&&(z=`
          <div class="metrics-grid">
            ${te.map(Z=>`
                  <ha-card
                    class="metric-tile clickable"
                    data-more-info="${F(Z.targetEntityId||a)}"
                    tabindex="0"
                    role="button"
                  >
                    <div class="metric-icon" style="color:${Z.color};background:color-mix(in srgb, ${Z.color} 16%, transparent);">
                      <ha-icon icon="${Z.icon}" ${Z.iconRotate!==null&&Z.iconRotate!==void 0?`style="transform:rotate(${Z.iconRotate}deg);"`:""}></ha-icon>
                    </div>
                    <div class="metric-body">
                      <div class="metric-label">${F(Z.label)}</div>
                      <div class="metric-value">${F(Z.value)}</div>
                      ${Z.sub?`<div class="metric-sub">${F(Z.sub)}</div>`:""}
                    </div>
                  </ha-card>
                `).join("")}
          </div>
        `)}let C=this._buildLocationSwitcherHtml(n,a,t),W=this._buildAlertsHtml(x,t),ie=!s&&v.length>0?`
          <ha-card class="section-card">
            <div class="card-header">
              <ha-icon icon="mdi:thermometer-lines"></ha-icon>
              <span>${F(V("weather.measured_outside",t))}</span>
            </div>
            <div class="outdoor-list">
              ${v.map(K=>`
                    <button type="button" class="outdoor-row" data-more-info="${F(K.entityId)}">
                      <span class="outdoor-name">${F(K.name)}</span>
                      <span class="outdoor-val">${F(K.value)}</span>
                    </button>
                  `).join("")}
            </div>
          </ha-card>
        `:"",pe=this._buildHourlySection(this._hourlyForecast,u,p,h,t,s),H=s?"":this._buildDailySection(this._dailyForecast,c,u,p,h,t),N=cc(this._hass),ae=this._buildSunCard(N,t,s),be=this._buildMoonCard(this._hass,t,s),he=s?`
        <div class="weather-stack compact">
          ${C}
          ${W}
          ${me}
          ${pe}
          <div class="astro-pair">
            ${ae}
            ${be}
          </div>
        </div>
      `:`
        <div class="weather-full-root">
          ${C}
          ${W}
          <div class="weather-columns">
            <div class="weather-col">
              ${me}
              ${z}
              ${ie}
              ${ae}
              ${be}
            </div>
            <div class="weather-col">
              ${pe}
              ${H}
            </div>
          </div>
        </div>
      `;this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        .weather-stack,
        .weather-full-root {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .weather-columns {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 10px;
          align-items: start;
        }
        @media (min-width: 840px) {
          .weather-columns {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
            gap: 12px;
          }
        }
        .weather-col {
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
        }
        .hero-feels {
          font-size: 12px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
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
        @media (min-width: 520px) {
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
        @media (min-width: 520px) {
          .astro-pair {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        .sun-arc-svg {
          width: 100%;
          height: auto;
          display: block;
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
      ${he}
    `;let ne=this.shadowRoot.getElementById("location-switcher-scroll");ne&&(T>0&&window.requestAnimationFrame(()=>{ne.scrollLeft=T}),this._bindHorizontalOverflowFade(ne)),this.shadowRoot.querySelectorAll("[data-location-entity]").forEach(K=>{K.addEventListener("click",()=>{let te=K.getAttribute("data-location-entity");!te||te===a||(fi("selection"),this._selectedEntityId=te,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._hourlyForecast=[],this._dailyForecast=[],this._lastSignature="",this._config.mode==="compact"&&Ci(te,{targetMode:"full",ttlMs:6e4}),this._ensureForecasts(),this._render(!1))})}),this.shadowRoot.querySelectorAll("[data-alert-toggle]").forEach(K=>{K.addEventListener("click",()=>{let te=K.getAttribute("data-alert-toggle");if(!te)return;fi("selection");let Z=!this._expandedAlertIds.has(te);Z?this._expandedAlertIds.add(te):this._expandedAlertIds.delete(te),K.closest("[data-alert-card]")?.classList.toggle("expanded",Z),K.setAttribute("aria-expanded",Z?"true":"false")})});let fe=this.shadowRoot.getElementById("hourly-scroll");fe&&(k>0&&window.requestAnimationFrame(()=>{fe.scrollLeft=k}),this._bindHorizontalOverflowFade(fe));let D=this.shadowRoot.querySelectorAll("[data-hour-idx]"),I=this.shadowRoot.querySelectorAll("[data-hour-dot-idx]"),G=this.shadowRoot.getElementById("hourly-meta");D.forEach(K=>{K.addEventListener("click",()=>{let te=Number(K.getAttribute("data-hour-idx"));Number.isNaN(te)||te===this._selectedHourIndex||(fi("selection"),this._selectedHourIndex=te,D.forEach(Z=>{Z.classList.toggle("selected",Number(Z.getAttribute("data-hour-idx"))===te)}),I.forEach(Z=>{let we=Number(Z.getAttribute("data-hour-dot-idx"))===te;Z.setAttribute("r",we?"4.4":"2.4"),Z.setAttribute("fill",we?"#42a5f5":"var(--ha-card-background, var(--card-background-color))")}),G&&(G.textContent=K.getAttribute("data-hour-meta")||""))})});let se=this.shadowRoot.querySelectorAll("[data-day-item]");this.shadowRoot.querySelectorAll("[data-day-idx]").forEach(K=>{K.addEventListener("click",()=>{let te=Number(K.getAttribute("data-day-idx"));Number.isNaN(te)||(fi("selection"),this._expandedDayIndex=this._expandedDayIndex===te?null:te,se.forEach(Z=>{let we=Number(Z.getAttribute("data-day-item"))===this._expandedDayIndex;Z.classList.toggle("expanded",we),Z.querySelector("[data-day-idx]")?.setAttribute("aria-expanded",we?"true":"false")}))})}),this.shadowRoot.querySelectorAll("[data-more-info]").forEach(K=>{let te=K.getAttribute("data-more-info");te&&(K.addEventListener("click",()=>this._openMoreInfo(te)),K.addEventListener("keydown",Z=>{(Z.key==="Enter"||Z.key===" ")&&(Z.preventDefault(),this._openMoreInfo(te))}))})}};customElements.get("mj-weather-card")||customElements.define("mj-weather-card",ur);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-weather-card")||window.customCards.push({type:"mj-weather-card",name:"MJ Weather",description:"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases."});var mc={dashboard_path:null,title:null,language:null,navigation:{use_navbar_card:!0,use_bubble_popups:!0,show_media_player:!0,desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0},home:{weather_entity:null,house_mode_entity:null,all_lights_entity:null,quick_scenes:[],quick_launcher:[],preheat_temp_threshold:5,preheat_morning_start:"05:30",preheat_morning_end:"09:30",preheat_calendar_window_minutes:90,ev_low_battery_threshold:35,air_quality_pm25_threshold:25,air_quality_co2_threshold:1e3,high_humidity_threshold:72,show_attention_section:!0},lighting:{priority_labels:[]},weather:{locations:[],outdoor_entities:[],outdoor_area_ids:[],home_alert_min_level:"yellow"},energy:{price_entity:null,price_level_entity:null,remaining_lowest_entity:null,today_lowest_entity:null,today_highest_entity:null,tomorrow_lowest_entity:null,tomorrow_highest_entity:null,threshold_entities:[],related_entities:[],chart_card:null},vehicles:{label:"vehicle",items:[]},rooms:{floor_order:[],show_device_shortcut:!0},system:{low_battery_threshold:20,show_repairs:!0,show_updates:!0,show_unavailable:!0},exclusions:{floors:[],areas:[],devices:[],entities:[],labels:[]}};function Da(i,e){let t={...i};if(!e||typeof e!="object"||Array.isArray(e))return t;for(let[n,r]of Object.entries(e)){if(r===void 0)continue;let a=t[n],o=a!==null&&typeof a=="object"&&!Array.isArray(a)&&r!==null&&typeof r=="object"&&!Array.isArray(r);t[n]=o?Da(a,r):r}return t}function Ye(i){let e=i&&typeof i.options=="object"&&i.options!==null?i.options:i||{},t=Da(mc,e),n="";if(!t.dashboard_path&&typeof window<"u"&&window.location?.pathname){let a=window.location.pathname.split("/").filter(Boolean)[0]||"";a&&!["config","profile","developer-tools","auth"].includes(a)&&(n=a)}let r=String(t.dashboard_path||n||"lovelace").replace(/^\/+|\/+$/g,"");return t.dashboard_path=r||"lovelace",t}var Ba="mj_home_scroll:";var mr=new Map,Oa=!1,ja=window.location.pathname,Wi=null,hr=null;function Ha(i){return/\/(room_|vehicle_|system_)/.test(String(i||""))}function gc(i,e,t){return t?!0:!i||i===e?!1:!!(Ha(i)&&!Ha(e)||/\/(climate|security|calendar|system)$/.test(i)&&/\/more$/.test(e))}function Fa(){let i=[],e=document.querySelector("home-assistant");if(!e)return i;let t=[{node:e,depth:0}],n=new Set;for(;t.length>0;){let{node:r,depth:a}=t.shift();if(!r||n.has(r)||a>7)continue;n.add(r);let o=r.shadowRoot;if(o){let s=o.querySelector("#view, hui-view-container");s&&i.push(s);let l=o.querySelectorAll("home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root, hui-view-container");for(let d of l)t.push({node:d,depth:a+1})}if(r.children)for(let s of r.children){let l=s.tagName;(l==="HA-PANEL-LOVELACE"||l==="PARTIAL-PANEL-RESOLVER"||l==="HUI-ROOT"||l==="HUI-VIEW-CONTAINER")&&t.push({node:s,depth:a+1})}}return i}function fc(){let i=Math.max(window.scrollY||0,document.documentElement?.scrollTop||0,document.body?.scrollTop||0);for(let e of Fa())typeof e.scrollTop=="number"&&e.scrollTop>i&&(i=e.scrollTop);return Math.round(i)}function bc(i){let e=!1,t=Fa();for(let a of t){let o=(a.scrollHeight||0)-(a.clientHeight||0);if(o>20){let s=Math.min(i,o);a.scrollTop=s,o>=i-8&&Math.abs(a.scrollTop-s)<=6&&(e=!0)}}let r=((document.scrollingElement||document.documentElement)?.scrollHeight||0)-window.innerHeight;if(r>20){let a=Math.min(i,r);window.scrollTo({top:a,behavior:"instant"}),r>=i-8&&Math.abs((window.scrollY||0)-a)<=6&&(e=!0)}return e}function pr(i=window.location.pathname){if(!i)return;let e=fc();mr.set(i,e);try{window.sessionStorage?.setItem(`${Ba}${i}`,String(e))}catch{}}function yc(i){if(mr.has(i))return mr.get(i);try{let e=window.sessionStorage?.getItem(`${Ba}${i}`);if(e!=null){let t=Number(e);if(!Number.isNaN(t)&&t>0)return t}}catch{}return 0}function _c(i){Wi&&(Wi(),Wi=null);let e=yc(i);if(!e||e<10)return;let t=!1,n=Date.now(),r=null,a=null,o=()=>{t=!0,r!==null&&(window.cancelAnimationFrame(r),r=null),a!==null&&(window.clearTimeout(a),a=null),window.removeEventListener("touchstart",o,{capture:!0}),window.removeEventListener("wheel",o,{capture:!0})};window.addEventListener("touchstart",o,{passive:!0,capture:!0}),window.addEventListener("wheel",o,{passive:!0,capture:!0}),Wi=o;let s=()=>{if(t||window.location.pathname!==i){o();return}let l=bc(e),d=Date.now()-n;if(l&&d>180){o();return}if(d>=1e3){o();return}a=window.setTimeout(()=>{r=window.requestAnimationFrame(s)},45)};r=window.requestAnimationFrame(s)}function za(){if(Oa)return;Oa=!0,window.__mjHomeSaveScroll=()=>pr(window.location.pathname);let i=()=>{hr===null&&(hr=window.setTimeout(()=>{hr=null,pr(window.location.pathname)},100))};window.addEventListener("scroll",i,{passive:!0,capture:!0}),window.addEventListener("pointerdown",()=>{pr(window.location.pathname)},{passive:!0,capture:!0});let e=t=>{let n=window.location.pathname,r=ja;n!==r&&(ja=n,gc(r,n,t)&&_c(n))};window.addEventListener("popstate",()=>e(!0)),window.addEventListener("location-changed",()=>e(!1))}var Gi={en:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalist, registry-driven dynamic dashboard with responsive navigation and popups.","views.home":"Home","views.rooms":"Rooms","views.energy":"Energy","views.vehicles":"Vehicles","views.more":"More","views.climate":"Climate","views.lights":"Lights","views.media":"Media","views.security":"Security","views.sensors":"Sensors","views.calendar":"Calendar","views.weather":"Weather","views.automations":"Automations","views.system":"System","views.devices":"Devices","views.batteries":"Batteries","views.updates":"Updates","views.unavailable":"Unavailable","views.repairs":"Repairs","sections.electricity_prices":"Electricity prices","sections.active_now":"Active now","sections.active_lights":"Active lights","sections.playing_now":"Playing now","sections.home_overview":"Overview","sections.attention":"Attention","sections.floors":"Floors","sections.quick_scenes":"Quick scenes","sections.quick_launcher":"Quick actions","sections.house_mode":"House mode","sections.blinds":"Blinds","sections.cameras":"Cameras","sections.preheat_vehicles":"Preheat vehicle","home.indoor_climate":"Indoor climate","home.security_overview":"Security & cameras","home.calendar_overview":"Calendar","home.media_overview":"Media","lights.manage_active":"All lights","lights.unassigned":"Other lights","lights.scenes":"Scenes","lights.all_off":"All lights are off","lights.no_lights":"No lights found","energy.current_price":"Current price","energy.lowest_remaining_today":"Lowest remaining today","energy.lowest_remaining_short":"Lowest left","energy.lowest_today":"Lowest today","energy.highest_today":"Highest today","energy.lowest_tomorrow":"Lowest tomorrow","energy.highest_tomorrow":"Highest tomorrow","energy.daily_highlights":"Daily highlights","energy.price_thresholds":"Price thresholds","energy.managed_devices":"Related devices","energy.power_and_energy":"Power & energy","energy.open_full_view":"Full view","energy.high_price_alert":"High electricity price","energy.cheap_now_title":"Cheap electricity now","energy.cheap_now_subtitle":"Good time for appliances or charging","rooms.other_areas":"Other areas","rooms.no_areas":"No areas configured in Home Assistant","rooms.lights":"Lights","rooms.climate_and_comfort":"Climate & comfort","rooms.media":"Media","rooms.cameras_and_sensors":"Cameras & environment","rooms.environment":"Environment","rooms.switches_and_controls":"Controls","rooms.devices":"Devices","rooms.open_devices":"View all devices","rooms.devices_in_area":"Devices in {area}","rooms.no_entities":"No visible entities in this area","rooms.no_devices":"No devices assigned to this area","rooms.turn_off_area_lights":"All off","vehicles.fleet_map":"Fleet map","vehicles.battery_and_range":"Battery & range","vehicles.charging_control":"Charging control","vehicles.climate_and_comfort":"Climate & comfort","vehicles.security_and_access":"Security & access","vehicles.remote_and_tracking":"Remote & tracking","vehicles.remote_controls":"Remote controls","vehicles.location_and_tracking":"Location & tracking","vehicles.no_vehicles":"No vehicles configured or labeled","vehicles.charging_now":"Charging","climate.thermostats":"Thermostats","climate.blinds_and_covers":"Blinds & covers","climate.air_quality_and_fans":"Air quality & fans","climate.no_devices":"No climate devices found","media.by_area":"Media players","media.music_center":"Music","media.other_players":"TV & other players","media.unassigned":"Other media players","media.no_players":"No media players found","security.cameras":"Cameras","security.overview":"Security overview","security.locks":"Locks","security.doors_and_windows":"Doors & windows","security.doors_and_safety":"Doors, locks & safety","security.safety_and_motion":"Safety & motion","security.indoor_activity":"Indoor activity","security.all_secured":"All doors, locks & safety sensors are clear","security.all_quiet":"No active motion or presence right now","security.no_devices":"No security devices found","calendar.schedule":"Schedule","calendar.todo_lists":"To-do lists","calendar.no_calendars":"No calendars or to-do lists found","system.overview":"System overview","system.health":"System health","system.attention_needed":"Needs attention","system.all_healthy":"All systems healthy","system.quick_access":"Maintenance & tools","system.devices_count":"{count} devices","system.low_batteries_count":"{count} low","system.updates_count":"{count} pending","system.unavailable_count":"{count} unavailable","system.short_batteries":"{count} low batteries","system.short_updates":"{count} updates","system.short_unavailable":"{count} unavailable","system.repairs_count":"{count} issues","system.all_good":"All clear","system.no_low_batteries":"All batteries are healthy","system.no_updates":"Everything is up to date","system.no_unavailable":"All entities are available","system.no_repairs":"No active repair issues","system.unassigned_devices":"Unassigned devices","system.open_settings":"Settings","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"Healthy","system.backup_attention":"Check backup","actions.turn_off_all":"All off","actions.pause_all":"Pause","actions.open_all":"Open all","actions.close_all":"Close all","actions.open_devices":"Devices","badges.lights_on":"Lights on","badges.media_playing":"Playing","badges.system_attention":"System","more.lights_summary":"{count} lights","more.climate_summary":"{count} climate controls","more.security_summary":"{count} cameras & sensors","more.sensors_summary":"{count} sensors","more.calendar_summary":"Schedule & to-do","more.weather_summary":"Forecast, sun & moon","more.automations_summary":"{count} automations","more.sections_title":"Explore"},da:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalistisk, registerdrevet dynamisk dashboard med responsiv navigation og popups.","views.home":"Hjem","views.rooms":"Rum","views.energy":"Energi","views.vehicles":"Biler","views.more":"Mere","views.climate":"Klima","views.lights":"Lys","views.media":"Medier","views.security":"Sikkerhed","views.sensors":"Sensorer","views.calendar":"Kalender","views.weather":"Vejr","views.automations":"Automatiseringer","views.system":"System","views.devices":"Enheder","views.batteries":"Batterier","views.updates":"Opdateringer","views.unavailable":"Utilg\xE6ngelige","views.repairs":"Reparationer","sections.electricity_prices":"Elpriser","sections.active_now":"Aktivt lige nu","sections.active_lights":"T\xE6ndte lys","sections.playing_now":"Spiller nu","sections.home_overview":"Overblik","sections.attention":"Opm\xE6rksomhed","sections.floors":"Etager","sections.quick_scenes":"Hurtige scener","sections.quick_launcher":"Hurtighandlinger","sections.house_mode":"Hustilstand","sections.blinds":"Gardiner","sections.cameras":"Kameraer","sections.preheat_vehicles":"Forvarm bil","home.indoor_climate":"Indeklima","home.security_overview":"Sikkerhed & kameraer","home.calendar_overview":"Kalender","home.media_overview":"Medier","lights.manage_active":"Alle lys","lights.unassigned":"\xD8vrige lys","lights.scenes":"Scener","lights.all_off":"Alt lys er slukket","lights.no_lights":"Ingen lys fundet","energy.current_price":"Aktuel pris","energy.lowest_remaining_today":"Laveste tilbage i dag","energy.lowest_remaining_short":"Billigst","energy.lowest_today":"Laveste i dag","energy.highest_today":"H\xF8jeste i dag","energy.lowest_tomorrow":"Laveste i morgen","energy.highest_tomorrow":"H\xF8jeste i morgen","energy.daily_highlights":"Dagens h\xF8jdepunkter","energy.price_thresholds":"Prisgr\xE6nser","energy.managed_devices":"Tilknyttede enheder","energy.power_and_energy":"Str\xF8m & energi","energy.open_full_view":"Fuld oversigt","energy.high_price_alert":"H\xF8j elpris","energy.cheap_now_title":"Billig str\xF8m lige nu","energy.cheap_now_subtitle":"Godt tidspunkt til vask eller opladning","rooms.other_areas":"\xD8vrige omr\xE5der","rooms.no_areas":"Ingen omr\xE5der konfigureret i Home Assistant","rooms.lights":"Lys","rooms.climate_and_comfort":"Klima & komfort","rooms.media":"Medier","rooms.cameras_and_sensors":"Kameraer & milj\xF8","rooms.environment":"Milj\xF8","rooms.switches_and_controls":"Styring","rooms.devices":"Enheder","rooms.open_devices":"Vis alle enheder","rooms.devices_in_area":"Enheder i {area}","rooms.no_entities":"Ingen synlige entiteter i dette omr\xE5de","rooms.no_devices":"Ingen enheder tilknyttet dette omr\xE5de","rooms.turn_off_area_lights":"Sluk alt","vehicles.fleet_map":"Kort over biler","vehicles.battery_and_range":"Batteri & r\xE6kkevidde","vehicles.charging_control":"Opladning","vehicles.climate_and_comfort":"Klima & komfort","vehicles.security_and_access":"Sikkerhed & adgang","vehicles.remote_and_tracking":"Fjernstyring & sporing","vehicles.remote_controls":"Fjernstyring","vehicles.location_and_tracking":"Placering & sporing","vehicles.no_vehicles":"Ingen biler konfigureret eller m\xE6rket","vehicles.charging_now":"Lader","climate.thermostats":"Termostater","climate.blinds_and_covers":"Gardiner & afsk\xE6rmning","climate.air_quality_and_fans":"Luftkvalitet & bl\xE6sere","climate.no_devices":"Ingen klimaenheder fundet","media.by_area":"Medieafspillere","media.music_center":"Musik","media.other_players":"TV & \xF8vrige afspillere","media.unassigned":"\xD8vrige medieafspillere","media.no_players":"Ingen medieafspillere fundet","security.cameras":"Kameraer","security.overview":"Sikkerhedsoverblik","security.locks":"L\xE5se","security.doors_and_windows":"D\xF8re & vinduer","security.doors_and_safety":"D\xF8re, l\xE5se & sikkerhed","security.safety_and_motion":"Sikkerhed & bev\xE6gelse","security.indoor_activity":"Indend\xF8rs aktivitet","security.all_secured":"Alle d\xF8re, l\xE5se og sikkerhedssensorer er sikrede","security.all_quiet":"Ingen aktiv bev\xE6gelse eller tilstedev\xE6relse lige nu","security.no_devices":"Ingen sikkerhedsenheder fundet","calendar.schedule":"Kalender","calendar.todo_lists":"Opgavelister","calendar.no_calendars":"Ingen kalendere eller opgavelister fundet","system.overview":"Systemoversigt","system.health":"Systemstatus","system.attention_needed":"Kr\xE6ver opm\xE6rksomhed","system.all_healthy":"Alt k\xF8rer som det skal","system.quick_access":"Vedligeholdelse & v\xE6rkt\xF8jer","system.devices_count":"{count} enheder","system.low_batteries_count":"{count} lave","system.updates_count":"{count} tilg\xE6ngelige","system.unavailable_count":"{count} utilg\xE6ngelige","system.short_batteries":"{count} lave batterier","system.short_updates":"{count} opdateringer","system.short_unavailable":"{count} utilg\xE6ngelige","system.repairs_count":"{count} problemer","system.all_good":"Alt i orden","system.no_low_batteries":"Alle batterier har det godt","system.no_updates":"Alt er opdateret","system.no_unavailable":"Alle entiteter er tilg\xE6ngelige","system.no_repairs":"Ingen aktive reparationsproblemer","system.unassigned_devices":"Enheder uden omr\xE5de","system.open_settings":"Indstillinger","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"I orden","system.backup_attention":"Tjek backup","actions.turn_off_all":"Sluk alt","actions.pause_all":"Pause","actions.open_all":"\xC5bn alle","actions.close_all":"Luk alle","actions.open_devices":"Enheder","badges.lights_on":"T\xE6ndte lys","badges.media_playing":"Afspiller","badges.system_attention":"System","more.lights_summary":"{count} lys","more.climate_summary":"{count} klimaenheder","more.security_summary":"{count} kameraer & sensorer","more.sensors_summary":"{count} sensorer","more.calendar_summary":"Kalender & opgaver","more.weather_summary":"Prognose, sol & m\xE5ne","more.automations_summary":"{count} automatiseringer","more.sections_title":"Udforsk"}};function Le(i,e){let t=i?.language||i?.display_language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function S(i,e="en",t={}){let r=(Gi[e]||Gi.en||{})[i]??Gi.en?.[i]??Gi.da?.[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}var vc=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","problem"]),wc=new Set(["motion","occupancy","presence","moisture","smoke","gas","carbon_monoxide","tamper","vibration","sound"]),xc=new Set(["door","window","garage_door","opening"]);function ct(i){return Array.isArray(i)?new Set(i.map(e=>String(e))):new Set}function bt(i){return String(i||"").split(".")[0]}function Ne(i,e){return i?.entities?.[e]||null}function kc(i,e){return e&&i?.devices?.[e]||null}function Ki(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=kc(i,r);if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function Yi(i,e){for(let t of Ki(i,e))if(t.area_id)return t.area_id;return null}function gr(i,e){return Ki(i,e).some(t=>t.disabled_by!=null)}function fr(i,e,t){return!t||t.size===0||!e?!1:t.has(e)?!0:Ki(i,e).some(n=>t.has(n.id))}function br(i,e){let t=[];for(let n of Ki(i,e))Array.isArray(n.labels)&&t.push(...n.labels);return t}function pt(i,e){let t=Ne(i,e);return t?.area_id?t.area_id:Yi(i,t?.device_id)}function qa(i,e,t=!1){let n=new Set,r=Ne(i,e);if(Array.isArray(r?.labels)&&r.labels.forEach(a=>n.add(a)),t){for(let s of br(i,r?.device_id))n.add(s);let a=pt(i,e),o=a?i?.areas?.[a]:null;Array.isArray(o?.labels)&&o.labels.forEach(s=>n.add(s))}return n}function ht(i,e){return i?.states?.[e]?.attributes?.friendly_name||e}function Ct(i){return i?.name_by_user||i?.name||i?.id||"Device"}var Sc=new Set(["temperature","humidity","illuminance","power","energy","carbon_dioxide","pm25","aqi"]),$c=new Set(["motion","occupancy","presence","door","window","garage_door","opening","moisture","smoke","carbon_monoxide","gas","tamper"]);function Va(i,e){if(bt(e)!=="sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return Sc.has(t)}function Ua(i,e){if(bt(e)!=="binary_sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return $c.has(t)}function _i(i,e,t,n={}){let{allowDiagnostic:r=!1,allowConfig:a=!1,excludedVehicleEntitySet:o=null,ignoreAreaExclusions:s=!1}=n;if(!e||!i?.states?.[e])return!0;let l=Ne(i,e);if(l?.hidden===!0||l?.hidden_by!=null||l?.disabled_by!=null||gr(i,l?.device_id))return!0;let d=l?.entity_category;if(d==="diagnostic"&&!r||d==="config"&&!a||o&&o.has(e))return!0;let c=t?.exclusions||{};if(ct(c.entities).has(e))return!0;let h=ct(c.devices);if(fr(i,l?.device_id,h))return!0;if(!s){let g=pt(i,e),m=ct(c.areas);if(g&&m.has(g))return!0;let b=g?i?.areas?.[g]?.floor_id:null,f=ct(c.floors);if(b&&f.has(b))return!0}let p=ct(c.labels);if(p.size>0){let g=qa(i,e,!0);for(let m of p)if(g.has(m))return!0}return!1}function Mt(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Ec(i,e){let t=ct(e?.exclusions?.floors),n=Array.isArray(e?.rooms?.floor_order)?e.rooms.floor_order:[],r=Object.values(i?.floors||{}).filter(a=>a&&!t.has(a.floor_id));return n.length===0?r:[...r].sort((a,o)=>{let s=n.indexOf(a.floor_id),l=n.indexOf(o.floor_id);return s===-1&&l===-1?0:s===-1?1:l===-1?-1:s-l})}function yr(i,e){let t=ct(e?.exclusions?.areas),n=ct(e?.exclusions?.floors),r=ct(e?.exclusions?.labels);return Object.values(i?.areas||{}).filter(a=>!(!a||t.has(a.area_id)||a.floor_id&&n.has(a.floor_id)||r.size>0&&Array.isArray(a.labels)&&a.labels.some(o=>r.has(o))))}function Vt(i,e,t){let{floorGroups:n,unassignedAreas:r}=_r(i,t),a=new Set;for(let c of n)for(let u of c.areas)a.add(u.area_id);for(let c of r)a.add(c.area_id);let o=new Map,s=[];for(let c of e){let u=pt(i,c);u&&a.has(u)?(o.has(u)||o.set(u,[]),o.get(u).push(c)):s.push(c)}let l=n.map(c=>({floor:c.floor,areaGroups:c.areas.map(u=>({area:u,entities:o.get(u.area_id)||[]})).filter(u=>u.entities.length>0)})).filter(c=>c.areaGroups.length>0),d=r.map(c=>({area:c,entities:o.get(c.area_id)||[]})).filter(c=>c.entities.length>0);return{floorSections:l,unassignedAreaGroups:d,unassignedEntities:s}}function _r(i,e){let t=Ec(i,e),n=yr(i,e),r=new Set(t.map(s=>s.floor_id)),a=t.map(s=>({floor:s,areas:n.filter(l=>l.floor_id===s.floor_id)})).filter(s=>s.areas.length>0),o=n.filter(s=>!s.floor_id||!r.has(s.floor_id));return{floorGroups:a,unassignedAreas:o}}function ue(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>bt(r)===e&&!_i(i,r,t,n)).sort((r,a)=>ht(i,r).localeCompare(ht(i,a)))}function Wa(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>pt(i,r)===e&&!_i(i,r,t,n)).sort((r,a)=>ht(i,r).localeCompare(ht(i,a)))}function Ga(i,e){if(!e?.parent_device_id)return!1;let t=Yi(i,e.parent_device_id);return!e.area_id||e.area_id===t}function Ka(i,e,t){let n=ct(t?.exclusions?.devices),r=ct(t?.exclusions?.labels);return Object.values(i?.devices||{}).filter(a=>!a||gr(i,a.id)||Ga(i,a)||fr(i,a.id,n)||r.size>0&&br(i,a.id).some(l=>r.has(l))?!1:Yi(i,a.id)===e).sort((a,o)=>Ct(a).localeCompare(Ct(o)))}function Xi(i,e){let t=ct(e?.exclusions?.devices),n=ct(e?.exclusions?.labels);return Object.values(i?.devices||{}).filter(r=>!(!r||gr(i,r.id)||Ga(i,r)||fr(i,r.id,t)||n.size>0&&br(i,r.id).some(o=>n.has(o)))).sort((r,a)=>Ct(r).localeCompare(Ct(a)))}function vr(i,e,t=[]){let n=Array.isArray(t)?t:[],r=n.length,a=o=>{let s=qa(i,o,!1);for(let l=0;l<n.length;l+=1)if(s.has(n[l]))return l;return r};return[...e].sort((o,s)=>{let l=a(o)-a(s);return l!==0?l:ht(i,o).localeCompare(ht(i,s))})}function kt(i,e){let t=sa(i,e);if(t)return t;let n=e?.home?.weather_entity;return n&&i?.states?.[n]?n:ue(i,"weather",e)[0]||null}function Ya(i,e){return ue(i,"person",e)}function ii(i,e,t=null){let n=e?.home?.all_lights_entity||null,r=ue(i,"light",e,{excludedVehicleEntitySet:t}).filter(a=>a!==n);return vr(i,r,e?.lighting?.priority_labels)}function Qi(i,e,t=null){return ue(i,"media_player",e,{excludedVehicleEntitySet:t})}function Ji(i,e,t=null){return ue(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return vc.has(r)})}function Xa(i,e,t=null){return ue(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return xc.has(r)})}function Zi(i,e,t=null){return ue(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return wc.has(r)})}function en(i,e){let t=Number(e?.system?.low_battery_threshold??20),n=Object.keys(i?.states||{}),r=[],a=[],o=[],s=[],l=[];for(let c of n){if(_i(i,c,e,{allowDiagnostic:!0}))continue;let u=bt(c),h=i.states[c],p=h?.state,g=h?.attributes?.device_class;if(p==="unavailable"&&l.push(c),u==="sensor"&&g==="battery"){r.push(c);let m=Number(p);!Number.isNaN(m)&&m<=t&&a.push(c)}u==="binary_sensor"&&g==="battery"&&(r.push(c),p==="on"&&a.push(c)),u==="update"&&(o.push(c),p==="on"&&s.push(c))}let d=c=>c.sort((u,h)=>ht(i,u).localeCompare(ht(i,h)));return{batteryEntities:d(r),lowBatteryEntities:d(a),allUpdateEntities:d(o),pendingUpdateEntities:d(s),unavailableEntities:d(l)}}var Tc=new Set(["power","energy","apparent_power","reactive_power","current","voltage"]);function wr(i,e,t=null){return ue(i,"sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Tc.has(r)})}function Qe(i,e,t=null){let n=e?.energy?.price_entity;return n&&i?.states?.[n]?!0:wr(i,e,t).length>0}function Qa(i){return String(i||"vehicle").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"vehicle"}function Ac(i,e){if(!e)return null;if(e.device_id&&i?.devices?.[e.device_id])return i.devices[e.device_id];if(e.device_name){let t=String(e.device_name).trim().toLowerCase();for(let n of Object.values(i?.devices||{})){let r=Ct(n).trim().toLowerCase(),a=String(n?.name||"").trim().toLowerCase();if(r===t||a===t)return n}}return null}function Cc(i,e,t={}){let n={battery:t.battery||null,range:t.range||null,location:t.location||null,plug:t.plug||null,charging:t.charging||null,climate:t.climate||null,primaryLock:t.lock||null,chargePower:null,chargeTimeRemaining:null,chargeState:null,chargeLimitMin:null,chargeLimitMax:null,timeToArrival:null,distanceToArrival:null,batteryTemperature:null,insideTemperature:null,outsideTemperature:null,hvacBinary:null,statusBinary:null,batterySectionEntities:[],chargingSwitches:[],chargingNumbers:[],chargingSensors:[],chargingButtons:[],chargingCoversAndLocks:[],climateControls:[],securityLocks:[],securityCovers:[],securityDoorsAndWindows:[],remoteButtons:[],otherControls:[]};for(let r of e){let a=bt(r),o=i?.states?.[r],s=String(o?.attributes?.device_class||"").toLowerCase(),l=r.toLowerCase(),d=ht(i,r).toLowerCase(),c=`${l} ${d}`;if(a==="device_tracker"){(!n.location||l.includes("location")&&!n.location.toLowerCase().includes("location"))&&(n.location=r);continue}if(a==="climate"&&!n.climate){n.climate=r;continue}if(a==="sensor"&&s==="battery"&&!n.battery){n.battery=r;continue}if(a==="sensor"&&!n.range&&(s==="distance"||c.includes("autonomy")||c.includes("range"))&&!c.includes("mileage")&&!c.includes("odometer")){n.range=r;continue}if(a==="binary_sensor"&&!n.plug&&(s==="plug"||c.includes("plug")||c.includes("charge_cable"))){n.plug=r;continue}if(!n.charging&&(a==="binary_sensor"&&(s==="battery_charging"||c.includes("charging"))||a==="sensor"&&l.endsWith("_charging"))){n.charging=r;continue}if(a==="sensor"&&c.includes("battery_temp")&&!n.batteryTemperature){n.batteryTemperature=r;continue}if(a==="sensor"&&c.includes("inside_temp")&&!n.insideTemperature){n.insideTemperature=r;continue}if(a==="sensor"&&c.includes("outside_temp")&&!n.outsideTemperature){n.outsideTemperature=r;continue}if(a==="binary_sensor"&&c.includes("hvac")&&!n.hvacBinary){n.hvacBinary=r;continue}if(a==="binary_sensor"&&(l.endsWith("_status")||l.endsWith("_online"))&&!n.statusBinary){n.statusBinary=r;continue}if(a==="sensor"&&(c.includes("charging_power")||c.includes("charger_power"))&&!n.chargePower){n.chargePower=r;continue}if(a==="sensor"&&(c.includes("remaining_time")||c.includes("time_to_full"))&&!n.chargeTimeRemaining){n.chargeTimeRemaining=r;continue}if(a==="sensor"&&c.includes("charge_state")&&!n.chargeState){n.chargeState=r;continue}if(a==="sensor"&&(c.includes("time_to_arrival")||c.includes("arrival_time"))&&!n.timeToArrival){n.timeToArrival=r;continue}if(a==="sensor"&&(c.includes("distance_to_arrival")||c.includes("arrival_distance"))&&!n.distanceToArrival){n.distanceToArrival=r;continue}if(a==="lock"){c.includes("charge")||c.includes("cable")?n.chargingCoversAndLocks.push(r):(n.primaryLock||(n.primaryLock=r),n.securityLocks.push(r));continue}if(a==="cover"){c.includes("charge_port")?n.chargingCoversAndLocks.push(r):n.securityCovers.push(r);continue}if(a==="binary_sensor"){c.includes("door")||c.includes("window")||s==="door"||s==="window"?n.securityDoorsAndWindows.push(r):(c.includes("user_present")||c.includes("presence"))&&n.securityLocks.push(r);continue}if(a==="number"){c.includes("charge")||c.includes("soc")?(n.chargingNumbers.push(r),!n.chargeLimitMin&&(c.includes("minimum_charge")||c.includes("min_charge")||c.includes("minimum charge")||c.includes("charge_min"))?n.chargeLimitMin=r:!n.chargeLimitMax&&(c.includes("target_charge")||c.includes("charge_limit")||c.includes("maximum_charge")||c.includes("max_charge")||c.includes("target charge")||c.includes("charge limit")||c.includes("charge_target"))&&(n.chargeLimitMax=r)):n.otherControls.push(r);continue}if(a==="switch"){c.includes("charge")?n.chargingSwitches.push(r):c.includes("defrost")||c.includes("climate")||c.includes("heater")||c.includes("hvac")?n.climateControls.push(r):c.includes("sentry")||c.includes("valet")?n.securityLocks.push(r):n.otherControls.push(r);continue}if(a==="select"){c.includes("seat")||c.includes("steering")||c.includes("cabin")||c.includes("climate")?n.climateControls.push(r):n.otherControls.push(r);continue}if(a==="button"){c.includes("charge")?n.chargingButtons.push(r):c.includes("air_conditioner")||c.includes("climate")||c.includes("hvac")?n.climateControls.push(r):n.remoteButtons.push(r);continue}a==="sensor"&&(c.includes("mileage")||c.includes("odometer")||c.includes("available_energy")||c.includes("battery")?n.batterySectionEntities.push(r):c.includes("charg")&&n.chargingSensors.push(r))}return n}function Ie(i,e){let t=e?.vehicles||{},n=t.label||null,r=Array.isArray(t.items)?t.items:[],a=new Map,o=[];for(let u of r){let h=Ac(i,u),p=h?.id||u.device_id||null,g=u.name||(h?Ct(h):u.device_name)||"Vehicle",m={slug:u.slug||Qa(g),name:g,icon:u.icon||"mdi:car-electric",deviceId:p,deviceEntry:h,entityOverrides:u.entities||{}};p&&a.set(p,m),o.push(m)}if(n){for(let u of Object.values(i?.devices||{}))if(!(!u||u.disabled_by!=null)&&Array.isArray(u.labels)&&u.labels.includes(n)&&!a.has(u.id)){let h=Ct(u),p={slug:Qa(h),name:h,icon:"mdi:car-electric",deviceId:u.id,deviceEntry:u,entityOverrides:{}};a.set(u.id,p),o.push(p)}}let s=new Set(o.map(u=>u.deviceId).filter(Boolean)),l=new Set,d=new Map;for(let[u,h]of Object.entries(i?.entities||{})){let p=h?.device_id;if(!p||!s.has(p))continue;l.add(u);let g=u.startsWith("number.")&&/(charge|limit|target|soc)/i.test(u);_i(i,u,e,{allowDiagnostic:!0,allowConfig:g,ignoreAreaExclusions:!0})||(d.has(p)||d.set(p,[]),d.get(p).push(u))}return{vehicles:o.map(u=>{let h=u.deviceId?d.get(u.deviceId)||[]:[];for(let g of Object.values(u.entityOverrides||{}))typeof g=="string"&&g.includes(".")&&l.add(g);let p=[...h].sort((g,m)=>ht(i,g).localeCompare(ht(i,m)));return{...u,entityIds:p,slots:Cc(i,p,u.entityOverrides)}}),vehicleEntityIdSet:l,vehicleDeviceIdSet:s}}function Ja(i,e){let t=Le(i,e),n=yr(e,i),{vehicles:r,vehicleEntityIdSet:a}=Ie(e,i),o=Qe(e,i,a),s=i?.navigation?.use_navbar_card!==!1,l=`/${i.dashboard_path}`,d=[{title:i.title||S("views.home",t),path:"home",icon:"mdi:home",strategy:{type:"custom:mj-home-home",options:i}},{title:S("views.media",t),path:"media",icon:"mdi:speaker-multiple",subview:s,strategy:{type:"custom:mj-home-media",options:i}}];if(o&&d.push({title:S("views.energy",t),path:"energy",icon:"mdi:flash",subview:s,strategy:{type:"custom:mj-home-energy",options:i}}),r.length>0){d.push({title:S("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",subview:s,strategy:{type:"custom:mj-home-vehicles",options:i}});for(let u of r)d.push({title:u.name,path:`vehicle_${u.slug}`,icon:u.icon,subview:!0,back_path:`${l}/vehicles`,strategy:{type:"custom:mj-home-vehicle",options:i,vehicle_slug:u.slug}})}for(let u of n)d.push({title:u.name,path:`room_${u.area_id}`,icon:u.icon||"mdi:home-outline",subview:!0,back_path:`${l}/home`,strategy:{type:"custom:mj-home-room",options:i,area_id:u.area_id}});let c=[{path:"more",titleKey:"views.more",icon:"mdi:dots-horizontal-circle-outline",strategyType:"custom:mj-home-more"},{path:"lights",titleKey:"views.lights",icon:"mdi:lightbulb-group-outline",strategyType:"custom:mj-home-lights"},{path:"climate",titleKey:"views.climate",icon:"mdi:thermostat",strategyType:"custom:mj-home-climate"},{path:"security",titleKey:"views.security",icon:"mdi:shield-home-outline",strategyType:"custom:mj-home-security"},{path:"sensors",titleKey:"views.sensors",icon:"mdi:chart-box-outline",strategyType:"custom:mj-home-sensors"},{path:"calendar",titleKey:"views.calendar",icon:"mdi:calendar-month-outline",strategyType:"custom:mj-home-calendar"},{path:"automations",titleKey:"views.automations",icon:"mdi:robot-outline",strategyType:"custom:mj-home-automations"},...kt(e,i)?[{path:"weather",titleKey:"views.weather",icon:"mdi:weather-partly-cloudy",strategyType:"custom:mj-home-weather"}]:[],{path:"system",titleKey:"views.system",icon:"mdi:cog-outline",strategyType:"custom:mj-home-system"}];for(let u of c){let h={title:S(u.titleKey,t),path:u.path,icon:u.icon,subview:s,strategy:{type:u.strategyType,options:i}};s&&u.path!=="more"&&(h.back_path=`${l}/more`),d.push(h)}for(let u of["devices","batteries","updates","unavailable"])d.push({title:S(`views.${u}`,t),path:`system_${u}`,subview:!0,back_path:u==="devices"?`${l}/more`:`${l}/system`,strategy:{type:"custom:mj-home-system-detail",options:i,detail_mode:u}});return{title:i.title||S("views.home",t),views:d}}var Mc=new Set(["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"]),Lc=1,Ic=2,Nc=4,Rc=1,Pc=4,Dc=16384,Oc=1,jc=1;function Pt(i,e){return i?.states?.[e]||null}function Za(i,e){let t=Pt(i,e)?.attributes;return t?Array.isArray(t.supported_color_modes)?t.supported_color_modes.some(n=>Mc.has(n)):t.brightness!==void 0:!1}function eo(i,e){return(Number(Pt(i,e)?.attributes?.supported_features||0)&Nc)!==0}function to(i,e){return(Number(Pt(i,e)?.attributes?.supported_features||0)&(Lc|Ic))!==0}function io(i,e){return(Number(Pt(i,e)?.attributes?.supported_features||0)&Pc)!==0}function no(i,e){return(Number(Pt(i,e)?.attributes?.supported_features||0)&(Rc|Dc))!==0}function ro(i,e){return(Number(Pt(i,e)?.attributes?.supported_features||0)&Oc)!==0}function ao(i,e){let t=Pt(i,e)?.attributes?.preset_modes;return Array.isArray(t)&&t.length>0}function oo(i,e){return(Number(Pt(i,e)?.attributes?.supported_features||0)&jc)!==0}var Hc={temperature:"red",humidity:"light-blue",illuminance:"purple",power:"amber",energy:"amber",current:"amber",voltage:"amber",apparent_power:"amber",reactive_power:"amber",aqi:"teal",pm25:"teal",pm10:"teal",carbon_dioxide:"teal",volatile_organic_compounds:"teal",signal_strength:"indigo",distance:"blue",duration:"blue"};function xr(i,e){let t=bt(e);if(t==="media_player")return"green";if(t!=="sensor")return;let n=i?.states?.[e],r=n?.attributes?.device_class;if(r){if(r==="battery"){let a=Number(n?.state);return Number.isNaN(a)?"primary":a<=20?"red":a<=45?"amber":"green"}return Hc[r]}}function ce(i,e,t={}){let{useEntityNameOnly:n=!1,compact:r=!1,inlineControl:a=!0,name:o=void 0,icon:s=void 0,color:l=void 0,stateContent:d=void 0,tapAction:c=void 0,holdAction:u=void 0,visibility:h=void 0,gridOptions:p=void 0,featuresPosition:g=void 0,extraFeatures:m=void 0,numericStyle:b="buttons"}=t,f=bt(e),_=[],v=g,x=p;f==="light"?(Za(i,e)&&_.push({type:"light-brightness"}),r||(v=v||"bottom",x=x||{columns:6})):f==="media_player"?(no(i,e)&&_.push({type:"media-player-playback"}),!r&&io(i,e)&&_.push({type:"media-player-volume-slider"}),r||(x=x||{columns:12},v=v||(_.length===1?"inline":"bottom"))):f==="climate"?(ro(i,e)&&_.push({type:"target-temperature"}),!r&&a&&(v=v||"inline",x=x||{columns:12})):f==="cover"?(eo(i,e)?_.push({type:"cover-position"}):to(i,e)&&_.push({type:"cover-open-close"}),!r&&a&&(v=v||"inline",x=x||{columns:12})):f==="lock"?r||(_.push({type:"lock-commands"}),a&&(v=v||"inline",x=x||{columns:12})):f==="fan"?(ao(i,e)?_.push({type:"fan-preset-modes"}):oo(i,e)&&_.push({type:"fan-speed"}),!r&&a&&(v=v||"inline",x=x||{columns:12})):f==="number"||f==="input_number"?r||(_.push({type:"numeric-input",style:b}),a&&(v=v||"inline",x=x||{columns:12})):f==="select"||f==="input_select"?r||(_.push({type:"select-options"}),a&&(v=v||"inline",x=x||{columns:12})):f==="vacuum"?r||(_.push({type:"vacuum-commands",commands:["start_pause","return_home"]}),a&&(v=v||"inline",x=x||{columns:12})):f==="lawn_mower"?r||(_.push({type:"lawn-mower-commands",commands:["start_pause","dock"]}),a&&(v=v||"inline",x=x||{columns:12})):f==="valve"?r||(_.push({type:"valve-open-close"}),a&&(v=v||"inline",x=x||{columns:12})):f==="water_heater"?r||(_.push({type:"water-heater-operation-modes"}),a&&(v=v||"inline",x=x||{columns:12})):f==="humidifier"&&(r||(_.push({type:"target-humidity"}),a&&(v=v||"inline",x=x||{columns:12}))),Array.isArray(m)&&m.length>0&&_.push(...m);let w={type:"tile",entity:e};f==="media_player"&&(w.show_entity_picture=!0),o!==void 0?w.name=o:n&&(w.name={type:"entity"});let y=l!==void 0?l:xr(i,e);return s!==void 0&&(w.icon=s),y!==void 0&&(w.color=y),d!==void 0?w.state_content=d:f==="automation"&&(w.state_content="last_triggered"),_.length>0&&(w.features=_,v&&(w.features_position=v)),c!==void 0&&(w.tap_action=c),u!==void 0&&(w.hold_action=u),Array.isArray(h)&&h.length>0&&(w.visibility=h),x!==void 0&&(w.grid_options=x),w}function tn(i,e,t={}){let{useEntityNameOnly:n=!1,name:r=void 0,icon:a=void 0,color:o=void 0,tapAction:s=void 0,hoursToShow:l=24,gridOptions:d={columns:6}}=t,c={type:"tile",entity:e,features_position:"bottom",features:[{type:"trend-graph",hours_to_show:l,detail:!0}],grid_options:d};r!==void 0?c.name=r:n&&(c.name={type:"entity"});let u=o!==void 0?o:xr(i,e);return a!==void 0&&(c.icon=a),u!==void 0&&(c.color=u),s!==void 0&&(c.tap_action=s),c}function kr(i,e={}){return{type:"custom:mj-area-card",area_id:i.area_id,navigation_path:`room_${i.area_id}`,show_light_toggle:!0,show_alerts:!0,excluded_entities:e?.exclusions?.entities||[],grid_options:{columns:6,rows:2}}}function ni(i){return{type:"picture-entity",entity:i,camera_view:"auto",show_state:!1,show_name:!0,tap_action:{action:"more-info"},grid_options:{columns:12}}}function nn(i,e={}){let t=i?.energy||{},n=t.price_entity;if(!n)return null;let r=t.chart_card;if(r&&r.type){let o={type:r.type,entity:n,...r.options||{}};return e.fullWidth&&(o.grid_options={columns:"full"}),o}let a={type:"sensor",entity:n,graph:"line",detail:2,hours_to_show:24};return e.fullWidth&&(a.grid_options={columns:"full"}),a}function Sr(i,e){let n=Ne(i,e)?.device_id;if(!n||!i?.entities||!i?.states)return null;for(let[r,a]of Object.entries(i.entities)){if(!r.startsWith("button.")||a?.device_id!==n||a?.hidden===!0||a?.hidden_by!=null||a?.disabled_by!=null||!i.states[r])continue;let o=r.toLowerCase();if(o.includes("my_position")||o.includes("favorite"))return r}return null}function Ut(i,e,t={}){let r=i?.states?.[e]?.attributes?.assumed_state===!0,a=Sr(i,e);if(r||a){let o={type:"custom:mj-cover-card",entity:e,grid_options:t.gridOptions||{columns:12}};return a&&(o.my_position_entity=a),t.name&&(o.name=t.name),o}return ce(i,e,{useEntityNameOnly:t.useEntityNameOnly!==!1,inlineControl:!0,gridOptions:t.gridOptions||{columns:12}})}function Dt(i,e,t={}){let n={type:"custom:mj-media-player-card",entity:e,grid_options:t.gridOptions||{columns:12}};if(t.name)n.name=t.name;else if(t.useEntityNameOnly){let r=Ne(i,e),a=r?.name||r?.original_name;a&&String(a).trim()&&(n.name=String(a).trim())}return Array.isArray(t.visibility)&&t.visibility.length>0&&(n.visibility=t.visibility),n}function ze(i,e="mdi:check-circle-outline"){return{type:"heading",heading:i,heading_style:"subtitle",icon:e}}function ee(i,e=void 0,t={}){let{headingStyle:n="title",navigationPath:r=void 0,tapAction:a=void 0,badges:o=void 0,visibility:s=void 0}=t,l={type:"heading",heading:i,heading_style:n};return e&&(l.icon=e),a?l.tap_action=a:r&&(l.tap_action={action:"navigate",navigation_path:r}),Array.isArray(o)&&o.length>0&&(l.badges=o),Array.isArray(s)&&s.length>0&&(l.visibility=s),l}function Ot(i,e={}){return ee(i.name,i.icon||"mdi:home-outline",{headingStyle:e.headingStyle||"subtitle",navigationPath:`room_${i.area_id}`,badges:e.badges,visibility:e.visibility})}function vi(i,e,t={}){let n=i?.navigation||{};if(n.use_navbar_card===!1)return null;let{hasEnergy:r=!1,hasVehicles:a=!1}=t,o=`/${i.dashboard_path}`,s=[{icon:"mdi:home-outline",icon_selected:"mdi:home",label:S("views.home",e),url:`${o}/home`,match_root:!0,match_prefixes:["/room_"]},{icon:"mdi:speaker-multiple",icon_selected:"mdi:speaker-multiple",label:S("views.media",e),url:`${o}/media`}];r&&s.push({icon:"mdi:flash-outline",icon_selected:"mdi:flash",label:S("views.energy",e),url:`${o}/energy`}),a&&s.push({icon:"mdi:car-electric-outline",icon_selected:"mdi:car-electric",label:S("views.vehicles",e),url:`${o}/vehicles`,match_prefixes:["/vehicle_"]}),s.push({icon:"mdi:dots-horizontal-circle-outline",icon_selected:"mdi:dots-horizontal-circle",label:S("views.more",e),url:`${o}/more`,match_prefixes:["/lights","/climate","/security","/sensors","/calendar","/automations","/weather","/system"],badge_kind:"system_attention",badge_color:"var(--warning-color, #ff9800)",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[]});let l=i?.vehicles||{},d=Array.isArray(l.items)?l.items:[],c=d.map(h=>h?.device_id).filter(h=>typeof h=="string"&&h.trim().length>0),u=d.map(h=>h?.device_name).filter(h=>typeof h=="string"&&h.trim().length>0);return{type:"custom:mj-navbar-card",base_path:o,desktop_position:n.desktop_position||"left",desktop_min_width:Number(n.desktop_min_width??1024),desktop_show_labels:!0,mobile_mode:n.mobile_mode||"docked",mobile_show_labels:n.mobile_show_labels!==!1,show_media_player:n.show_media_player!==!1,media_require_area:n.media_require_area===!0,media_popup_hash:n.use_bubble_popups!==!1?"#active-media":"",excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:l.label||"vehicle",vehicle_device_ids:c,vehicle_device_names:u,routes:s}}function je(i,e,t={},n=3){let r=vi(i,e,t);return r?{type:"grid",column_span:n,cards:[r]}:null}function qe(i,e){return{condition:"state",entity:i,state:e}}function so(i,e){return{condition:"state",entity:i,state_not:e}}function mt(i){return{condition:"or",conditions:i}}function $r(i){return[so(i,"unavailable"),so(i,"unknown")]}function Lt(i,e=["on"]){if(!Array.isArray(i)||i.length===0)return[];let t=[];for(let n of i)for(let r of e)t.push(qe(n,r));return t.length===1?t:[mt(t)]}function lo(i,e){let t=Le(i,e),n=i?.energy||{},{vehicles:r,vehicleEntityIdSet:a}=Ie(e,i),o=r.length>0,s=Qe(e,i,a),l=[],d=nn(i,{fullWidth:!0}),c=!!(n.chart_card&&n.chart_card.type);d&&l.push({type:"grid",column_span:2,cards:c?[d]:[ee(S("sections.electricity_prices",t),"mdi:flash"),d]});let u=[];!c&&n.price_entity&&e?.states?.[n.price_entity]&&u.push(ce(e,n.price_entity,{compact:!0,name:S("energy.current_price",t),icon:"mdi:flash",color:"primary",gridOptions:{columns:6}})),n.remaining_lowest_entity&&e?.states?.[n.remaining_lowest_entity]&&u.push(ce(e,n.remaining_lowest_entity,{compact:!0,name:S("energy.lowest_remaining_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.today_lowest_entity&&e?.states?.[n.today_lowest_entity]&&u.push(ce(e,n.today_lowest_entity,{compact:!0,name:S("energy.lowest_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.today_highest_entity&&e?.states?.[n.today_highest_entity]&&u.push(ce(e,n.today_highest_entity,{compact:!0,name:S("energy.highest_today",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.tomorrow_lowest_entity&&e?.states?.[n.tomorrow_lowest_entity]&&u.push(ce(e,n.tomorrow_lowest_entity,{compact:!0,name:S("energy.lowest_tomorrow",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:$r(n.tomorrow_lowest_entity)})),n.tomorrow_highest_entity&&e?.states?.[n.tomorrow_highest_entity]&&u.push(ce(e,n.tomorrow_highest_entity,{compact:!0,name:S("energy.highest_tomorrow",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:$r(n.tomorrow_highest_entity)})),u.length>0&&l.push({type:"grid",cards:[ee(S("energy.daily_highlights",t),"mdi:calendar-today"),...u]});let h=Array.isArray(n.threshold_entities)?n.threshold_entities:[],p=Array.isArray(n.related_entities)?n.related_entities:[],g=[];for(let b of h){let f=typeof b=="string"?b:b?.entity;!f||!e?.states?.[f]||g.push(ce(e,f,{name:typeof b=="object"?b.name:void 0,color:typeof b=="object"?b.color:void 0}))}for(let b of p)!b||!e?.states?.[b]||g.push(ce(e,b));if(g.length>0&&l.push({type:"grid",cards:[ee(S("energy.price_thresholds",t),"mdi:tune-vertical"),...g]}),l.length===0){let b=wr(e,i,a);b.length>0?l.push({type:"grid",column_span:2,cards:[ee(S("energy.power_and_energy",t),"mdi:flash"),...b.map(f=>tn(e,f,{gridOptions:{columns:6}}))]}):l.push({type:"grid",cards:[ze(S("sections.electricity_prices",t),"mdi:flash-off")]})}let m=je(i,t,{hasEnergy:s,hasVehicles:o},2);return m&&l.push(m),{title:S("views.energy",t),path:"energy",icon:"mdi:flash",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function co(i,e,t){let n=[],r=e?.navigation?.use_bubble_popups!==!1,a=Ya(i,e);for(let d of a)n.push({type:"entity",entity:d,show_name:!0,show_state:!0,show_entity_picture:!0,tap_action:{action:"more-info"}});let o=kt(i,e);o&&n.push({type:"entity",entity:o,color:"blue",show_name:!1,show_state:!0,state_content:["state","temperature"],tap_action:r?{action:"navigate",navigation_path:"#weather"}:{action:"navigate",navigation_path:"weather"},hold_action:{action:"navigate",navigation_path:"weather"}});let s=e?.home?.house_mode_entity,l=Array.isArray(e?.home?.quick_scenes)&&e.home.quick_scenes.length>0;return s&&i?.states?.[s]&&n.push({type:"entity",entity:s,color:"purple",show_name:!1,show_state:!0,tap_action:r&&l?{action:"navigate",navigation_path:"#house-mode"}:{action:"more-info"}}),n}function at(i){return i?.navigation?.use_bubble_popups!==!1}function yt(i,e,t,n,r={}){let a={type:"custom:mj-popup-card",hash:i,name:e,icon:t,width_desktop:r.widthDesktop||"580px",cards:n};return Array.isArray(r.subButtons)&&r.subButtons.length>0&&(a.sub_buttons=r.subButtons),a}function rn(i,e=3){let t=(i||[]).filter(Boolean);return t.length===0?null:{type:"grid",column_span:e,cards:t}}function uo(i,e){if(!at(i))return null;let t=nn(i,{fullWidth:!0});return t?yt("#energy",S("sections.electricity_prices",e),"mdi:flash",[t],{widthDesktop:"680px",subButtons:[{name:S("energy.open_full_view",e),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"energy"}}]}):null}function an(i,e,t,n,r={}){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let a=r.includeFullViewButton!==!1,o=e?.home?.all_lights_entity,s=o&&i?.states?.[o]?o:n,l=[{...ze(S("lights.all_off",t),"mdi:lightbulb-off-outline"),visibility:[{condition:"and",conditions:n.map(m=>({condition:"state",entity:m,state_not:"on"}))}]}],{floorSections:d,unassignedAreaGroups:c,unassignedEntities:u}=Vt(i,n,e),h=m=>{let b=Lt(m.entities,["on"]);l.push(Ot(m.area,{headingStyle:"subtitle",visibility:b})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:b,cards:m.entities.map(f=>ce(i,f,{useEntityNameOnly:!0,featuresPosition:"bottom",visibility:[qe(f,"on")]}))})},p=d.length>0;for(let m of d){let b=m.areaGroups.flatMap(_=>_.entities),f=Lt(b,["on"]);l.push(ee(m.floor.name,Mt(m.floor),{headingStyle:"title",visibility:f}));for(let _ of m.areaGroups)h(_)}if(c.length>0){if(p){let m=c.flatMap(b=>b.entities);l.push(ee(S("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Lt(m,["on"])}))}for(let m of c)h(m)}if(u.length>0){let m=Lt(u,["on"]);l.push(ee(S("lights.unassigned",t),"mdi:lightbulb-group-outline",{headingStyle:p?"title":"subtitle",visibility:m})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:m,cards:u.map(b=>ce(i,b,{featuresPosition:"bottom",visibility:[qe(b,"on")]}))})}let g=[{name:S("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:s}}}];return a&&g.push({name:S("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"lights"}}),yt("#active-lights",S("sections.active_lights",t),"mdi:lightbulb-on",l,{widthDesktop:"820px",subButtons:g})}function ho(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=new Map;for(let o of n){let s=i?.states?.[o]?.attributes?.device_class==="tv",l=pt(i,o);s&&l&&(r.has(l)||r.set(l,[]),r.get(l).push(o))}let a=n.map(o=>{let s=i?.states?.[o]?.attributes?.device_class==="tv",d=(s?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(u=>qe(o,u)),c=[mt(d)];if(!s){let u=pt(i,o),h=u?r.get(u)||[]:[];h.length>0&&c.push({condition:"not_tv_passthrough",entity:o,same_area_tvs:h})}return Dt(i,o,{gridOptions:{columns:12},visibility:c})});return yt("#active-media",S("sections.playing_now",t),"mdi:speaker-play",a,{widthDesktop:"580px",subButtons:[{name:S("actions.pause_all",t),icon:"mdi:pause",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:n}}},{name:S("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"media"}}]})}function po(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=[],{floorSections:a,unassignedAreaGroups:o,unassignedEntities:s}=Vt(i,n,e),l=c=>{r.push(Ot(c.area,{headingStyle:"subtitle"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:c.entities.map(u=>Ut(i,u,{useEntityNameOnly:!0}))})},d=a.length>0;for(let c of a){r.push(ee(c.floor.name,Mt(c.floor),{headingStyle:"title"}));for(let u of c.areaGroups)l(u)}if(o.length>0){d&&r.push(ee(S("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title"}));for(let c of o)l(c)}return s.length>0&&(d&&r.push(ee(S("sections.blinds",t),"mdi:blinds",{headingStyle:"title"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:s.map(c=>Ut(i,c,{useEntityNameOnly:!1}))})),yt("#covers",S("sections.blinds",t),"mdi:blinds",r,{widthDesktop:"640px",subButtons:[{name:S("actions.open_all",t),icon:"mdi:blinds-open",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.open_cover",target:{entity_id:n}}},{name:S("actions.close_all",t),icon:"mdi:blinds",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.close_cover",target:{entity_id:n}}}]})}function mo(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=new Set(n.map(c=>Ne(i,c)?.device_id).filter(Boolean)),a=new Map,o=new Map;if(i&&r.size>0){let c=Zi(i,e);for(let h of c){let p=Ne(i,h)?.device_id;p&&r.has(p)&&(a.has(p)||a.set(p,[]),a.get(p).push(h))}let u=ue(i,"button",e);for(let h of u){let p=Ne(i,h)?.device_id;p&&r.has(p)&&h.toLowerCase().includes("siren")&&o.set(p,h)}}let s=[];for(let c of n){let h=Ne(i,c)?.device_id,p=pt(i,c),g=p?i?.areas?.[p]:null,m=g?.name||i?.states?.[c]?.attributes?.friendly_name||c,f=((h?a.get(h):null)||[]).slice(0,4).map(v=>({type:"entity",entity:v,show_state:!1,tap_action:{action:"more-info"}})),_=h?o.get(h):null;_&&f.push({type:"button",icon:"mdi:bullhorn-outline",text:i?.states?.[_]?.attributes?.friendly_name||"Siren",tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:_}}}),s.push({type:"vertical-stack",cards:[ee(m,"mdi:cctv",{headingStyle:"subtitle",navigationPath:g?`room_${g.area_id}`:void 0,badges:f}),ni(c)]})}let l=s.length>1,d=[{type:"grid",columns:1,columns_md:l?2:1,columns_lg:l?2:1,square:!1,cards:s}];return yt("#cameras",S("sections.cameras",t),"mdi:cctv",d,{widthDesktop:l?"860px":"680px",subButtons:[{name:S("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"security"}}]})}function go(i,e,t,n){if(e?.navigation?.use_bubble_popups===!1||!Array.isArray(n))return null;let r=n.filter(o=>{let s=o?.slots||{},l=(s.climateControls||[]).find(d=>d.startsWith("button.")&&i?.states?.[d]);return!!(s.climate&&i?.states?.[s.climate]||l)});if(r.length<2)return null;let a=[];for(let o of r){let s=o.slots;if(a.push(ee(o.name,o.icon,{headingStyle:"subtitle",navigationPath:`vehicle_${o.slug}`})),s.climate&&i?.states?.[s.climate])a.push(ce(i,s.climate,{useEntityNameOnly:!0,inlineControl:!0}));else{let l=(s.climateControls||[]).find(d=>d.startsWith("button.")&&i?.states?.[d]);l&&a.push(ce(i,l,{useEntityNameOnly:!0,compact:!0}))}}return yt("#vehicle-preheat",S("sections.preheat_vehicles",t),"mdi:car-defrost-front",a,{widthDesktop:"540px",subButtons:[{name:S("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"vehicles"}}]})}function fo(i,e,t){if(!at(e))return null;let n=e?.home?.house_mode_entity,r=Array.isArray(e?.home?.quick_scenes)?e.home.quick_scenes.filter(o=>!!i?.states?.[o]):[];if(!n||!i?.states?.[n]||r.length===0)return null;let a=[ce(i,n,{inlineControl:!0,gridOptions:{columns:12}}),ee(S("sections.quick_scenes",t),"mdi:palette-outline",{headingStyle:"subtitle"}),{type:"grid",columns:2,columns_md:3,columns_lg:3,square:!1,cards:r.map(o=>ce(i,o,{compact:!0}))}];return yt("#house-mode",S("sections.house_mode",t),"mdi:home-switch-outline",a,{widthDesktop:"520px"})}function bo(i,e,t,n,r){if(!at(n))return null;let a=t.length>0?[{type:"custom:mj-devices-card",area_id:e.area_id,low_battery_threshold:Number(n?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,excluded_devices:n?.exclusions?.devices||[],excluded_labels:n?.exclusions?.labels||[],grid_options:{columns:12}}]:[ze(S("rooms.no_devices",r),"mdi:devices")];return yt("#room-devices",S("rooms.devices_in_area",r,{area:e.name}),"mdi:devices",a,{widthDesktop:"600px"})}function yo(i,e,t,n,r,a){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=Vt(i,n,e),d=[],c=(p,g)=>ce(i,p,{useEntityNameOnly:g,compact:!0,color:a,visibility:[r.length===1?qe(p,r[0]):{condition:"state",entity:p,state:r}]}),u=p=>{let g=Lt(p.entities,r);d.push(Ot(p.area,{headingStyle:"subtitle",visibility:g})),d.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:g,cards:p.entities.map(m=>c(m,!0))})},h=o.length>0;for(let p of o){let g=p.areaGroups.flatMap(b=>b.entities),m=Lt(g,r);d.push(ee(p.floor.name,Mt(p.floor),{headingStyle:"title",visibility:m}));for(let b of p.areaGroups)u(b)}if(s.length>0){if(h){let p=s.flatMap(g=>g.entities);d.push(ee(S("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Lt(p,r)}))}for(let p of s)u(p)}if(l.length>0){let p=Lt(l,r);d.push(ee(S("rooms.other_areas",t),"mdi:home-outline",{headingStyle:h?"title":"subtitle",visibility:p})),d.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:p,cards:l.map(g=>c(g,!1))})}return d}function _o(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=["on","open","unlocked"],a=yo(i,e,t,n,r,"red"),o={...ze(S("security.all_secured",t),"mdi:shield-check"),visibility:[{condition:"and",conditions:n.map(s=>({condition:"state",entity:s,state_not:r}))}]};return yt("#security-perimeter",S("security.doors_and_safety",t),"mdi:shield-home-outline",[o,...a],{widthDesktop:"680px"})}function vo(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=yo(i,e,t,n,["on"],"amber"),a={...ze(S("security.all_quiet",t),"mdi:motion-sensor-off"),visibility:[{condition:"and",conditions:n.map(o=>({condition:"state",entity:o,state_not:"on"}))}]};return yt("#security-activity",S("security.indoor_activity",t),"mdi:motion-sensor",[a,...r],{widthDesktop:"680px"})}function wo(i,e,t){return!at(e)||!kt(i,e)?null:yt("#weather",S("views.weather",t),"mdi:weather-partly-cloudy",[{type:"custom:mj-weather-card",entity:"",home_weather_entity:e?.home?.weather_entity||null,locations:e?.weather?.locations||[],mode:"compact",outdoor_entities:e?.weather?.outdoor_entities||[],outdoor_area_ids:e?.weather?.outdoor_area_ids||[],excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",grid_options:{columns:12}}],{widthDesktop:"600px",subButtons:[{name:S("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"weather"}}]})}function Bc(i,e,t,n){if(!t.length)return[];let r=new Set(t.map(o=>Ne(i,o)?.device_id).filter(Boolean));return r.size===0?[]:ue(i,"binary_sensor",e,{excludedVehicleEntitySet:n}).filter(o=>{let s=Ne(i,o);if(!s?.device_id||!r.has(s.device_id))return!1;let l=o.toLowerCase(),d=i?.states?.[o]?.attributes?.device_class||"";return l.includes("sleep")||l.includes("online")||l.includes("connectivity")?!1:["motion","occupancy","presence","moving","sound"].includes(d)||l.endsWith("_person")||l.endsWith("_vehicle")||l.endsWith("_animal")||l.endsWith("_motion")})}function Fc(i,e,t){let{houseLightEntities:n,houseMediaEntities:r,houseCoverEntities:a,houseClimateEntities:o,houseCameraEntities:s,cameraDetectionEntities:l,houseCalendarEntities:d,houseAlertEntities:c,vehicles:u}=t,h=at(e),p=[];if(n.length>0&&p.push({kind:"active_lights",entities:n,master_entity:e?.home?.all_lights_entity||null,always_show:!0,navigation_path:h?"#active-lights":"lights",inactive_navigation_path:"lights"}),r.length>0&&p.push({kind:"active_media",entities:r,navigation_path:h?"#active-media":"media"}),e?.home?.show_attention_section!==!1&&(c.length>0&&p.push({kind:"alerts",entities:c,navigation_path:"security"}),kt(i,e)&&p.push({kind:"weather_alerts",home_weather_entity:e?.home?.weather_entity||null,locations:e?.weather?.locations||[],min_level:e?.weather?.home_alert_min_level||"yellow",excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",navigation_path:h?"#weather":"weather",hold_navigation_path:"weather"}),p.push({kind:"system_attention",low_battery_threshold:Number(e?.system?.low_battery_threshold??20),show_updates:e?.system?.show_updates!==!1,show_unavailable:e?.system?.show_unavailable!==!1,excluded_devices:e?.exclusions?.devices||[],excluded_areas:e?.exclusions?.areas||[],excluded_labels:e?.exclusions?.labels||[]})),u.length>0){let v=u.map(y=>({name:y.name,slug:y.slug,icon:y.icon,battery:y.slots?.battery||null,location:y.slots?.location||null,plug:y.slots?.plug||null,charging:y.slots?.charging||null,charge_limit_min:y.slots?.chargeLimitMin||null,time_to_arrival:y.slots?.timeToArrival||null,distance_to_arrival:y.slots?.distanceToArrival||null,climate:y.slots?.climate||null,lock:y.slots?.primaryLock||null,doors_windows:y.slots?.securityDoorsAndWindows||[]}));p.push({kind:"vehicles_attention",vehicles:v,low_battery_threshold:Number(e?.home?.ev_low_battery_threshold??35),price_level_entity:e?.energy?.price_level_entity||null});let x=la(i,e),w=u.map(y=>{let k=y.slots||{},T=(k.climateControls||[]).find(E=>E.startsWith("button.")&&i?.states?.[E]);return{name:y.name,slug:y.slug,location:k.location||null,climate:k.climate||null,hvac_binary:k.hvacBinary||null,preheat_button:T||null}});x&&w.some(y=>y.climate||y.preheat_button)&&p.push({kind:"vehicle_preheat",weather_entity:x,temp_threshold:Number(e?.home?.preheat_temp_threshold??5),morning_start:e?.home?.preheat_morning_start||"05:30",morning_end:e?.home?.preheat_morning_end||"09:30",calendar_window_minutes:Number(e?.home?.preheat_calendar_window_minutes??90),calendar_entities:d,vehicles:w,navigation_path:h?"#vehicle-preheat":"vehicles"})}d.length>0&&p.push({kind:"calendar",entities:d,navigation_path:"calendar"}),o.length>0&&p.push({kind:"heating",entities:o,navigation_path:"climate"});let g=e?.energy?.price_entity;g&&i?.states?.[g]&&p.push({kind:"energy_price",entity:g,price_level_entity:e?.energy?.price_level_entity||null,remaining_lowest_entity:e?.energy?.remaining_lowest_entity||null,navigation_path:h?"#energy":"energy",hold_navigation_path:"energy"});let m=ue(i,"sensor",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}).filter(v=>{let x=String(i?.states?.[v]?.attributes?.device_class||"").toLowerCase();return["pm25","aqi","carbon_dioxide","humidity"].includes(x)}),b=ue(i,"fan",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet});m.length>0&&p.push({kind:"indoor_air",entities:m,fan_entities:b,pm25_threshold:Number(e?.home?.air_quality_pm25_threshold??25),co2_threshold:Number(e?.home?.air_quality_co2_threshold??1e3),humidity_threshold:Number(e?.home?.high_humidity_threshold??72)});let f=[...b,...ue(i,"vacuum",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}),...ue(i,"lawn_mower",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet})];f.length>0&&p.push({kind:"active_appliances",entities:f}),a.length>0&&p.push({kind:"covers",entities:a,navigation_path:h?"#covers":"climate"}),s.length>0&&p.push({kind:"cameras",entities:s,detection_entities:l,navigation_path:h?"#cameras":"security",hold_navigation_path:"security"});let _=Array.isArray(e?.home?.quick_launcher)?e.home.quick_launcher:[];return _.length>0&&p.push(..._),p.length===0?null:{type:"grid",column_span:3,cards:[{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:e?.exclusions?.entities||[],items:p,grid_options:{columns:"full"}}]}}function zc(i,e,t){let{floorGroups:n,unassignedAreas:r}=_r(i,e),a=[];for(let o of n){let s=o.floor;a.push({type:"grid",column_span:3,cards:[ee(s.name,Mt(s)),...o.areas.map(l=>kr(l,e))]})}return r.length>0&&a.push({type:"grid",column_span:3,cards:[ee(S("rooms.other_areas",t),"mdi:home-group"),...r.map(o=>kr(o,e))]}),a.length===0&&a.push({type:"grid",column_span:3,cards:[ze(S("rooms.no_areas",t),"mdi:floor-plan")]}),a}function xo(i,e){let t=Le(i,e),{vehicles:n,vehicleEntityIdSet:r}=Ie(e,i),a={excludedVehicleEntitySet:r},o=ii(e,i,r),s=Qi(e,i,r),l=ue(e,"cover",i,a),d=ue(e,"climate",i,a),c=ue(e,"camera",i,a),u=Bc(e,i,c,r),h=ue(e,"calendar",i,a),p=Ji(e,i,r),g=Qe(e,i,r),m=n.length>0,b=Fc(e,i,{houseLightEntities:o,houseMediaEntities:s,houseCoverEntities:l,houseClimateEntities:d,houseCameraEntities:c,cameraDetectionEntities:u,houseCalendarEntities:h,houseAlertEntities:p,vehicles:n,vehicleEntityIdSet:r}),f=zc(e,i,t),_=rn([vi(i,t,{hasEnergy:g,hasVehicles:m}),uo(i,t),an(e,i,t,o),ho(e,i,t,s),po(e,i,t,l),mo(e,i,t,c),go(e,i,t,n),fo(e,i,t),wo(e,i,t)],3);return{title:i.title||S("views.home",t),path:"home",icon:"mdi:home",type:"sections",max_columns:3,header:{layout:"start",badges_position:"bottom",badges_wrap:"scroll"},badges:co(e,i,t),sections:[b,...f,_].filter(Boolean)}}function St(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function ko(i,e){let t=Le(i,e),{vehicles:n,vehicleEntityIdSet:r}=Ie(e,i),a={excludedVehicleEntitySet:r},o=Qe(e,i,r),s=n.length>0,l=ii(e,i,r).length,d=ue(e,"climate",i,a).length+ue(e,"cover",i,a).length+ue(e,"fan",i,a).length+ue(e,"humidifier",i,a).length+ue(e,"water_heater",i,a).length,c=ue(e,"camera",i,a).length+ue(e,"lock",i,a).length+ue(e,"valve",i,a).length+Ji(e,i,r).length,u=ue(e,"sensor",i,a).length,h=ue(e,"automation",i).length,p=Xi(e,i),g=en(e,i),m=[];g.lowBatteryEntities.length>0&&m.push(S("system.short_batteries",t,{count:g.lowBatteryEntities.length})),g.pendingUpdateEntities.length>0&&m.push(S("system.short_updates",t,{count:g.pendingUpdateEntities.length})),g.unavailableEntities.length>0&&m.push(S("system.short_unavailable",t,{count:g.unavailableEntities.length}));let b=Object.keys(e?.states||{}).find(E=>E.startsWith("sensor.")&&E.includes("backup")&&E.includes("manager_state")),f=!!(b&&e?.states?.[b]?.state==="error"),_=g.lowBatteryEntities.length+g.pendingUpdateEntities.length+g.unavailableEntities.length+(f?1:0),v=_>0,x=[ee(S("more.sections_title",t),"mdi:view-grid-outline"),St(S("views.lights",t),S("more.lights_summary",t,{count:l}),"mdi:lightbulb-group-outline","amber","lights"),St(S("views.climate",t),S("more.climate_summary",t,{count:d}),"mdi:thermostat","red","climate"),St(S("views.security",t),S("more.security_summary",t,{count:c}),"mdi:shield-home-outline","blue","security"),St(S("views.sensors",t),S("more.sensors_summary",t,{count:u}),"mdi:chart-box-outline","teal","sensors"),St(S("views.calendar",t),S("more.calendar_summary",t),"mdi:calendar-month-outline","purple","calendar"),St(S("views.automations",t),S("more.automations_summary",t,{count:h}),"mdi:robot-outline","primary","automations")],w=kt(e,i);w&&x.push(St(S("views.weather",t),S("more.weather_summary",t),"mdi:weather-partly-cloudy","blue","weather",12,{liveMetric:"weather",liveConfig:{weather_entity:w,home_weather_entity:i?.home?.weather_entity||null,locations:i?.weather?.locations||[],home_alert_min_level:i?.weather?.home_alert_min_level||"yellow",excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle"}}));let y=[ee(S("system.quick_access",t),"mdi:wrench-outline"),St(S("views.system",t),v?m.length>0?m.slice(0,2).join(" \xB7 "):S("system.backup_attention",t):S("system.all_healthy",t),"mdi:cog-outline",v?g.lowBatteryEntities.length>0||f?"red":"orange":"green","system",12,{...v?{showBadge:!0,badgeColor:g.lowBatteryEntities.length>0||f?"red":"orange",badgeCount:_}:{},liveMetric:"system_summary",liveConfig:{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}),St(S("views.devices",t),S("system.devices_count",t,{count:p.length}),"mdi:devices","primary","system_devices",12),St(S("system.open_settings",t),S("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard",12)],k=[{type:"grid",column_span:1,cards:x},{type:"grid",column_span:1,cards:y}],T=je(i,t,{hasEnergy:o,hasVehicles:s},2);return T&&k.push(T),{title:S("views.more",t),path:"more",icon:"mdi:dots-horizontal-circle-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:k}}function So(i,e){return e.map(t=>t.startsWith("scene.")||t.startsWith("script.")?{type:"custom:mj-scene-card",entity:t,grid_options:{columns:6}}:ce(i,t,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))}function $o(i,e,t){let n=Le(i,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},{vehicles:a,vehicleEntityIdSet:o}=Ie(e,i),s=Qe(e,i,o),l=a.length>0,d=i?.home?.all_lights_entity||null,c=Wa(e,t,i,{excludedVehicleEntitySet:o}).filter(z=>z!==d),u=[],h=[],p=[],g=[],m=[],b=[],f=[],_=[],v=[],x=[],w=[];for(let z of c){let C=bt(z),W=z.toLowerCase();C==="light"?u.push(z):C==="scene"||C==="script"||C==="input_boolean"||C==="switch"&&W.includes("adaptive_lighting")?h.push(z):C==="climate"||C==="humidifier"||C==="water_heater"?p.push(z):C==="cover"?g.push(z):C==="fan"?m.push(z):C==="media_player"?b.push(z):C==="camera"?f.push(z):C==="button"?x.push(z):Va(e,z)?_.push(z):Ua(e,z)?v.push(z):(C==="switch"||C==="lock"||C==="valve"||C==="vacuum"||C==="lawn_mower"||C==="select"||C==="number")&&w.push(z)}let y=new Set;for(let z of g){let C=Sr(e,z);C&&y.add(C)}let k=z=>new Set(z.map(C=>Ne(e,C)?.device_id).filter(Boolean)),T=k([...p,...g,...m]),E=k(b),A=k(f),L=[],M=[],$=[],P=[];for(let z of x){if(y.has(z))continue;let C=Ne(e,z)?.device_id,W=z.toLowerCase();C&&T.has(C)||W.includes("blind")||W.includes("cover")?L.push(z):C&&E.has(C)||W.includes("song")||W.includes("media")?M.push(z):C&&A.has(C)||W.includes("siren")||W.includes("camera")?$.push(z):P.push(z)}let B=[],Y=[];for(let z of w){let C=Ne(e,z)?.device_id;C&&T.has(C)?B.push(z):Y.push(z)}let X=new Set(h.filter(z=>z.startsWith("scene.")).map(z=>z.split(".")[1])),j=h.filter(z=>z.startsWith("script.")?!X.has(z.split(".")[1]):!0),J=vr(e,u,i?.lighting?.priority_labels),re=[];if(J.length>0){let z=J.length>1?[{type:"button",text:S("rooms.turn_off_area_lights",n),icon:"mdi:lightbulb-off-outline",visibility:[mt(J.map(W=>qe(W,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:J}}}]:void 0,C=[ee(S("rooms.lights",n),"mdi:lightbulb-group-outline",{badges:z}),...J.map(W=>ce(e,W,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))];j.length>0&&C.push(...So(e,j)),re.push({type:"grid",cards:C})}else j.length>0&&re.push({type:"grid",cards:[ee(S("lights.scenes",n),"mdi:palette-outline"),...So(e,j)]});if(p.length+g.length+m.length+B.length+L.length>0){let C=p.length+m.length>=2?{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}:{useEntityNameOnly:!0,inlineControl:!0},W=[ee(S("rooms.climate_and_comfort",n),"mdi:thermostat"),...p.map(ie=>ce(e,ie,C)),...g.map(ie=>Ut(e,ie,{useEntityNameOnly:!0})),...m.map(ie=>ce(e,ie,C)),...B.map(ie=>{let pe=ie.startsWith("select.");return ce(e,ie,{useEntityNameOnly:!0,compact:!pe,featuresPosition:pe?"bottom":void 0,gridOptions:{columns:6}})}),...L.map(ie=>ce(e,ie,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];re.push({type:"grid",cards:W})}if(b.length+M.length>0){let z=[ee(S("rooms.media",n),"mdi:speaker"),...b.map(C=>Dt(e,C,{useEntityNameOnly:!0,gridOptions:{columns:12}})),...M.map(C=>ce(e,C,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];re.push({type:"grid",cards:z})}if(f.length>0||$.length>0||_.length>0||v.length>0){let z=f.length>0?S("rooms.cameras_and_sensors",n):S("rooms.environment",n),C=[ee(z,f.length>0?"mdi:cctv":"mdi:chart-line"),...f.map(W=>ni(W)),...$.map(W=>ce(e,W,{useEntityNameOnly:!0,compact:!0,color:"orange",gridOptions:{columns:6}})),..._.map(W=>tn(e,W,{useEntityNameOnly:!0})),...v.map(W=>ce(e,W,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];re.push({type:"grid",cards:C})}if(Y.length>0||P.length>0){let z=[ee(S("rooms.switches_and_controls",n),"mdi:toggle-switch-outline"),...Y.map(C=>ce(e,C,{useEntityNameOnly:!0,inlineControl:!0})),...P.map(C=>ce(e,C,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];re.push({type:"grid",cards:z})}let U=Ka(e,t,i),Q=at(i);i?.rooms?.show_device_shortcut!==!1&&U.length>0&&(Q?re.push({type:"grid",cards:[ee(S("rooms.devices",n),"mdi:devices"),{type:"custom:mj-nav-tile-card",title:S("rooms.devices_in_area",n,{area:r.name}),subtitle:S("system.devices_count",n,{count:U.length}),icon:"mdi:devices",color:"primary",navigation_path:"#room-devices",grid_options:{columns:12}}]}):re.push({type:"grid",cards:[ee(S("rooms.devices",n),"mdi:devices"),{type:"custom:mj-devices-card",area_id:r.area_id,low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,excluded_devices:i?.exclusions?.devices||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:12}}]})),re.length===0&&re.push({type:"grid",cards:[ze(S("rooms.no_entities",n),r.icon||"mdi:home-outline")]});let me=rn([vi(i,n,{hasEnergy:s,hasVehicles:l}),Q&&i?.rooms?.show_device_shortcut!==!1&&U.length>0?bo(e,r,U,i,n):null],3);return me&&re.push(me),{title:r.name,path:`room_${t}`,icon:r.icon||"mdi:home-outline",subview:!0,back_path:`/${i.dashboard_path}/home`,type:"sections",max_columns:3,dense_section_placement:!0,sections:re}}function jt(i,e,t,n=null){return{hasEnergy:Qe(i,e,n),hasVehicles:t.length>0}}function Er(i,e,t,n,r,a={}){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=Vt(i,e,t),d=Number(a.columnSpan??3),c=[];for(let u of o){let h=[ee(u.floor.name,Mt(u.floor))];for(let p of u.areaGroups){h.push(Ot(p.area,{headingStyle:"subtitle"}));for(let g of p.entities)h.push(r(g,!0))}c.push({type:"grid",column_span:d,cards:h})}if(s.length>0){let u=[ee(S("rooms.other_areas",n),"mdi:home-group")];for(let h of s){u.push(Ot(h.area,{headingStyle:"subtitle"}));for(let p of h.entities)u.push(r(p,!0))}c.push({type:"grid",column_span:d,cards:u})}return l.length>0&&c.push({type:"grid",column_span:d,cards:[ee(a.title||S("rooms.other_areas",n),a.icon||"mdi:home-outline"),...l.map(u=>r(u,!1))]}),c}function Eo(i,e){let t=Le(i,e),{vehicles:n,vehicleEntityIdSet:r}=Ie(e,i),a={excludedVehicleEntitySet:r},o=ii(e,i,r),s=ue(e,"scene",i,a),l=i?.home?.all_lights_entity,d=l&&e?.states?.[l]?l:o,c=[];if(o.length>0){let f=o.map(_=>qe(_,"on"));c.push({type:"grid",column_span:3,visibility:[mt(f)],cards:[ee(S("sections.active_lights",t),"mdi:lightbulb-on-outline",{badges:[{type:"button",text:S("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:d}}}]}),{type:"custom:mj-quick-launcher-card",layout:"grid",wrap_desktop:!0,show_card_surface:!1,items:[{kind:"active_lights",entities:o,master_entity:l||"",navigation_path:"#active-lights"}],grid_options:{columns:"full"}}]})}if(s.length>0){let f=s.map(_=>{let v=pt(e,_),x=v&&e?.areas?.[v]?.name?e.areas[v].name:"",w={type:"custom:mj-scene-card",entity:_,grid_options:{columns:6}};return x&&(w.subtitle=x),w});c.push({type:"grid",column_span:3,cards:[ee(S("lights.scenes",t),"mdi:palette-outline"),...f]})}let{floorSections:u,unassignedAreaGroups:h,unassignedEntities:p}=Vt(e,o,i),g=f=>{let _=f.entities.length>1?[{type:"button",text:S("rooms.turn_off_area_lights",t),icon:"mdi:lightbulb-off-outline",visibility:[mt(f.entities.map(v=>qe(v,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:f.entities}}}]:void 0;return[Ot(f.area,{headingStyle:"subtitle",badges:_}),...f.entities.map(v=>ce(e,v,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))]};for(let f of u){let _=[ee(f.floor.name,Mt(f.floor)),...f.areaGroups.flatMap(g)];c.push({type:"grid",column_span:3,cards:_})}h.length>0&&c.push({type:"grid",column_span:3,cards:[ee(S("rooms.other_areas",t),"mdi:home-group"),...h.flatMap(g)]}),p.length>0&&c.push({type:"grid",column_span:3,cards:[ee(S("lights.unassigned",t),"mdi:lightbulb-group-outline"),...p.map(f=>ce(e,f,{featuresPosition:"bottom",gridOptions:{columns:6}}))]}),c.length===0&&c.push({type:"grid",column_span:3,cards:[ze(S("lights.no_lights",t),"mdi:lightbulb-off-outline")]});let m=an(e,i,t,o,{includeFullViewButton:!1});m&&c.push(m);let b=je(i,t,jt(e,i,n),3);return b&&c.push(b),{title:S("views.lights",t),path:"lights",back_path:`/${i.dashboard_path}/more`,icon:"mdi:lightbulb-group-outline",type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}function To(i,e){let t=Le(i,e),{vehicles:n,vehicleEntityIdSet:r}=Ie(e,i),a={excludedVehicleEntitySet:r},o=[...ue(e,"climate",i,a),...ue(e,"cover",i,a),...ue(e,"fan",i,a),...ue(e,"humidifier",i,a),...ue(e,"water_heater",i,a)],s=Er(e,o,i,t,(d,c)=>d.startsWith("cover.")?Ut(e,d,{useEntityNameOnly:c,gridOptions:{columns:6}}):ce(e,d,{useEntityNameOnly:c,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}),{title:S("climate.thermostats",t),icon:"mdi:thermostat"});s.length===0&&s.push({type:"grid",cards:[ze(S("climate.no_devices",t),"mdi:thermostat-off")]});let l=je(i,t,jt(e,i,n),3);return l&&s.push(l),{title:S("views.climate",t),path:"climate",back_path:`/${i.dashboard_path}/more`,icon:"mdi:thermostat",type:"sections",max_columns:3,dense_section_placement:!0,sections:s}}function Ao(i,e){let t=Le(i,e),{vehicles:n,vehicleEntityIdSet:r}=Ie(e,i),a=Qi(e,i,r),o=e?.entities||{},s=a.filter(u=>o[u]?.platform==="music_assistant"),l=a.filter(u=>o[u]?.platform!=="music_assistant"),d=[];if(s.length>0){let u=e?.devices||{},h=null;for(let p of s){let g=o[p],m=g?.device_id?u[g.device_id]:null,b=g?.config_entry_id||m?.primary_config_entry||(Array.isArray(m?.config_entries)?m.config_entries[0]:null)||null;if(b){h=b;break}}d.push({type:"grid",column_span:3,cards:[{type:"custom:mj-music-card",language:t,default_tab:"library",entities:s,...h?{config_entry_id:h}:{},excluded_entities:i.excluded_entities,excluded_labels:i.excluded_labels,grid_options:{columns:"full",rows:"auto"}}]}),l.length>0&&d.push({type:"grid",column_span:3,cards:[ee(S("media.other_players",t),"mdi:television-speaker"),...l.map(p=>Dt(e,p,{gridOptions:{columns:12}}))]})}else{if(a.length>0){let u=[],h=[];for(let p of a){let b=(e?.states?.[p]?.attributes?.device_class==="tv"?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(f=>qe(p,f));u.push(...b),h.push(Dt(e,p,{gridOptions:{columns:12},visibility:[mt(b)]}))}d.push({type:"grid",column_span:3,visibility:[mt(u)],cards:[ee(S("sections.playing_now",t),"mdi:speaker-play",{badges:[{type:"button",text:S("actions.pause_all",t),icon:"mdi:pause",tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:a}}}]}),...h]})}d.push(...Er(e,a,i,t,(u,h)=>Dt(e,u,{useEntityNameOnly:h,gridOptions:{columns:12}}),{title:S("media.unassigned",t),icon:"mdi:speaker-multiple"}))}d.length===0&&d.push({type:"grid",cards:[ze(S("media.no_players",t),"mdi:speaker-off")]});let c=je(i,t,jt(e,i,n),3);return c&&d.push(c),{title:S("views.media",t),path:"media",icon:"mdi:speaker-multiple",type:"sections",max_columns:3,dense_section_placement:!0,sections:d}}var qc=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","vibration","problem"]);function Vc(i,e){let t=i?.states?.[e],n=String(t?.attributes?.friendly_name||e).trim(),r=pt(i,e),a=r&&i?.areas?.[r]?.name?String(i.areas[r].name).trim():"",o=Ne(i,e),s="";if(o?.device_id){let u=o.device_id,h=new Set;for(;u&&!h.has(u);){h.add(u);let p=i?.devices?.[u];if(!p)break;let g=String(p.name_by_user||p.name||"").trim();g&&(s=g),u=p.parent_device_id||p.via_device_id_parent||null}}let l=n;if(s&&!l.toLowerCase().includes(s.toLowerCase())&&l.toLowerCase()!==a.toLowerCase()&&(l=`${s} ${l}`),!a)return l;if(l.toLowerCase().startsWith(a.toLowerCase())){let u=l.slice(a.length).replace(/^[\s\-–—·:]+/,"").trim();if(u.length>=2)l=u.charAt(0).toUpperCase()+u.slice(1);else return a}let d=l.replace(/\s+sensor$/i,"").trim(),c=d.length>=2?d:l;return`${a} \xB7 ${c}`}function Co(i,e){let t=Le(i,e),{vehicles:n,vehicleEntityIdSet:r}=Ie(e,i),a={excludedVehicleEntitySet:r},o=ue(e,"camera",i,a),s=ue(e,"lock",i,a),l=ue(e,"alarm_control_panel",i,a),d=Xa(e,i,r),c=Zi(e,i,r),u=ue(e,"button",i,a),h=new Map,p=new Map,g=new Set,m=new Set(o.map(E=>Ne(e,E)?.device_id).filter(Boolean));for(let E of c){let A=Ne(e,E)?.device_id;A&&m.has(A)&&(g.add(E),h.has(A)||h.set(A,[]),h.get(A).push(E))}for(let E of u){let A=Ne(e,E)?.device_id;A&&m.has(A)&&E.toLowerCase().includes("siren")&&p.set(A,E)}let b=ue(e,"valve",i,a),f=Array.from(new Set([...s,...b,...d,...c.filter(E=>{if(g.has(E))return!1;let A=e?.states?.[E]?.attributes?.device_class||"";return qc.has(A)})])),_=c.filter(E=>!g.has(E)&&!f.includes(E)),v=Array.from(g),x=[],w=[];f.length>0&&w.push({kind:"security_perimeter",entities:f,navigation_path:"#security-perimeter"});let y=Array.from(new Set([..._,...v]));if(y.length>0&&w.push({kind:"security_presence",entities:y,navigation_path:"#security-activity"}),w.length>0||l.length>0){let E=[ee(S("security.overview",t),"mdi:shield-home-outline"),...l.map(A=>({type:"alarm-panel",entity:A,grid_options:{columns:12}}))];w.length>0&&E.push({type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:w,grid_options:{columns:"full"}}),x.push({type:"grid",column_span:2,cards:E})}for(let E of o){let L=Ne(e,E)?.device_id,M=pt(e,E),$=M?e?.areas?.[M]:null,P=$?.name||e?.states?.[E]?.attributes?.friendly_name||E,Y=((L?h.get(L):null)||[]).slice(0,4).map(j=>({type:"entity",entity:j,show_state:!1,tap_action:{action:"more-info"}})),X=L?p.get(L):null;X&&Y.push({type:"button",icon:"mdi:bullhorn-outline",text:e?.states?.[X]?.attributes?.friendly_name||"Siren",tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:X}}}),x.push({type:"grid",column_span:o.length===1?2:1,cards:[ee(P,"mdi:cctv",{navigationPath:$?`room_${$.area_id}`:void 0,badges:Y}),ni(E)]})}f.length>0&&x.push({type:"grid",column_span:2,cards:[ee(S("security.doors_and_safety",t),"mdi:shield-lock-outline"),...f.map(E=>{let A=E.startsWith("lock.")||E.startsWith("valve.");return ce(e,E,{name:Vc(e,E),compact:!A,inlineControl:A,gridOptions:A?{columns:12}:{columns:6}})})]}),_.length>0&&x.push(...Er(e,_,i,t,(E,A)=>ce(e,E,{useEntityNameOnly:A,compact:!0,gridOptions:{columns:6}}),{title:S("security.indoor_activity",t),icon:"mdi:motion-sensor",columnSpan:2})),x.length===0&&x.push({type:"grid",column_span:2,cards:[ze(S("security.no_devices",t),"mdi:shield-check-outline")]});let k=[_o(e,i,t,f),vo(e,i,t,y)].filter(Boolean);k.length>0&&x.push({type:"grid",column_span:2,cards:k});let T=je(i,t,jt(e,i,n),2);return T&&x.push(T),{title:S("views.security",t),path:"security",back_path:`/${i.dashboard_path}/more`,icon:"mdi:shield-home-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:x}}function Mo(i,e){let t=Le(i,e),{vehicles:n}=Ie(e,i),r=ue(e,"calendar",i),a=ue(e,"todo",i),o=[];r.length>0&&o.push({type:"grid",column_span:a.length>0?1:2,cards:[ee(S("calendar.schedule",t),"mdi:calendar-month-outline"),{type:"calendar",initial_view:"listWeek",entities:r,grid_options:{columns:"full"}}]}),a.length>0&&o.push({type:"grid",column_span:r.length>0?1:2,cards:[ee(S("calendar.todo_lists",t),"mdi:checkbox-marked-outline"),...a.map(l=>({type:"todo-list",entity:l,hide_completed:!0}))]}),o.length===0&&o.push({type:"grid",column_span:2,cards:[ze(S("calendar.no_calendars",t),"mdi:calendar-blank-outline")]});let s=je(i,t,jt(e,i,n),2);return s&&o.push(s),{title:S("views.calendar",t),path:"calendar",back_path:`/${i.dashboard_path}/more`,icon:"mdi:calendar-month-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:o}}function Lo(i,e){let t=Le(i,e),{vehicles:n,vehicleEntityIdSet:r}=Ie(e,i),o=[{type:"grid",column_span:3,cards:[{type:"custom:mj-sensors-card",show_filters:!0,excluded_entities:Array.from(new Set([...i?.exclusions?.entities||[],...Array.from(r)])),excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}],s=je(i,t,jt(e,i,n),3);return s&&o.push(s),{title:S("views.sensors",t),path:"sensors",back_path:`/${i.dashboard_path}/more`,icon:"mdi:chart-box-outline",type:"sections",max_columns:3,sections:o}}function Io(i,e){let t=Le(i,e),{vehicles:n}=Ie(e,i),r=[{type:"grid",column_span:3,cards:[{type:"custom:mj-automations-card",show_filters:!0,excluded_entities:i?.exclusions?.entities||[],grid_options:{columns:"full"}}]}],a=je(i,t,jt(e,i,n),3);return a&&r.push(a),{title:S("views.automations",t),path:"automations",back_path:`/${i.dashboard_path}/more`,icon:"mdi:robot-outline",type:"sections",max_columns:3,sections:r}}function No(i,e){let t=Le(i,e),{vehicles:n,vehicleEntityIdSet:r}=Ie(e,i),a=[{type:"grid",column_span:2,cards:[{type:"custom:mj-weather-card",entity:"",home_weather_entity:i?.home?.weather_entity||null,locations:i?.weather?.locations||[],mode:"full",outdoor_entities:i?.weather?.outdoor_entities||[],outdoor_area_ids:i?.weather?.outdoor_area_ids||[],excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle",grid_options:{columns:"full"}}]}],o=je(i,t,jt(e,i,n,r),2);return o&&a.push(o),{title:S("views.weather",t),path:"weather",back_path:`/${i.dashboard_path}/more`,icon:"mdi:weather-partly-cloudy",type:"sections",max_columns:2,sections:a}}function on(i,e,t,n=null){return{hasEnergy:Qe(i,e,n),hasVehicles:t.length>0}}function Tr(i){return{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}function Wt(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function Ro(i,e){let t=Le(i,e),{vehicles:n}=Ie(e,i),r=Xi(e,i),a=en(e,i),o=Tr(i),s=[];s.push({type:"grid",column_span:1,cards:[{type:"custom:mj-system-health-card",mode:"attention",max_items_per_group:6,show_heading:!0,...o,grid_options:{columns:"full"}}]});let l=[ee(S("system.quick_access",t),"mdi:wrench-outline"),Wt(S("views.devices",t),S("system.devices_count",t,{count:r.length}),"mdi:devices","primary","system_devices"),Wt(S("views.batteries",t),a.lowBatteryEntities.length>0?S("system.low_batteries_count",t,{count:a.lowBatteryEntities.length}):S("system.all_good",t),a.lowBatteryEntities.length>0?"mdi:battery-alert":"mdi:battery-check-outline",a.lowBatteryEntities.length>0?"red":"green","system_batteries",6,{...a.lowBatteryEntities.length>0?{badgeColor:"red",badgeCount:a.lowBatteryEntities.length}:{},liveMetric:"low_batteries",liveConfig:o})];i?.system?.show_updates!==!1&&l.push(Wt(S("views.updates",t),a.pendingUpdateEntities.length>0?S("system.updates_count",t,{count:a.pendingUpdateEntities.length}):S("system.all_good",t),"mdi:update",a.pendingUpdateEntities.length>0?"blue":"green","system_updates",6,{...a.pendingUpdateEntities.length>0?{badgeColor:"blue",badgeCount:a.pendingUpdateEntities.length}:{},liveMetric:"pending_updates",liveConfig:o})),i?.system?.show_unavailable!==!1&&l.push(Wt(S("views.unavailable",t),a.unavailableEntities.length>0?S("system.unavailable_count",t,{count:a.unavailableEntities.length}):S("system.all_good",t),a.unavailableEntities.length>0?"mdi:cloud-off-outline":"mdi:check-circle-outline",a.unavailableEntities.length>0?"orange":"green","system_unavailable",6,{...a.unavailableEntities.length>0?{badgeColor:"orange",badgeCount:a.unavailableEntities.length}:{},liveMetric:"unavailable",liveConfig:o})),i?.system?.show_repairs!==!1&&l.push(Wt(S("views.repairs",t),S("system.ha_admin",t),"mdi:wrench-check-outline","neutral","/config/repairs"));let d=Object.keys(e?.states||{}).find(h=>h.startsWith("sensor.")&&h.includes("backup")&&h.includes("last_successful")),c=Object.keys(e?.states||{}).find(h=>h.startsWith("sensor.")&&h.includes("backup")&&h.includes("manager_state"));if(d||c){let h=d?e.states[d]?.state:null,p=c?e.states[c]?.state:null,g=h&&h!=="unknown"&&h!=="unavailable"&&p!=="error",m=g?S("system.backup_ok",t):S("system.backup_attention",t);if(g&&h){let b=new Date(h);if(!Number.isNaN(b.getTime())){let f=String(b.getHours()).padStart(2,"0"),_=String(b.getMinutes()).padStart(2,"0");m=`${S("system.backup_ok",t)} \xB7 ${f}:${_}`}}l.push(Wt(S("system.backup_title",t),m,g?"mdi:cloud-check-outline":"mdi:cloud-alert-outline",g?"green":"orange","/config/backup",6,{...g?{}:{showBadge:!0,badgeColor:"red"},liveMetric:"backup",liveConfig:o}))}l.push(Wt(S("system.open_settings",t),S("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard")),s.push({type:"grid",column_span:1,cards:l});let u=je(i,t,on(e,i,n),2);return u&&s.push(u),{title:S("views.system",t),path:"system",back_path:`/${i.dashboard_path}/more`,icon:"mdi:cog-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:s}}function Po(i,e,t){let n=Le(i,e),{vehicles:r}=Ie(e,i),a=je(i,n,on(e,i,r),3),o=[];if(t==="devices")return o.push({type:"grid",column_span:3,cards:[{type:"custom:mj-devices-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,show_unassigned:!0,excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}),a&&o.push(a),{title:S("views.devices",n),path:"system_devices",icon:"mdi:devices",subview:!0,back_path:`/${i.dashboard_path}/more`,type:"sections",max_columns:3,sections:o};if(t==="batteries")return o.push({type:"grid",column_span:3,cards:[{type:"custom:mj-batteries-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,excluded_entities:i?.exclusions?.entities||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}),a&&o.push(a),{title:S("views.batteries",n),path:"system_batteries",icon:"mdi:battery",subview:!0,back_path:`/${i.dashboard_path}/system`,type:"sections",max_columns:3,dense_section_placement:!0,sections:o};if(t==="updates"){o.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"updates",show_heading:!0,...Tr(i),grid_options:{columns:"full"}}]});let l=je(i,n,on(e,i,r),2);return l&&o.push(l),{title:S("views.updates",n),path:"system_updates",icon:"mdi:update",subview:!0,back_path:`/${i.dashboard_path}/system`,type:"sections",max_columns:2,sections:o}}o.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"unavailable",show_heading:!0,...Tr(i),grid_options:{columns:"full"}}]});let s=je(i,n,on(e,i,r),2);return s&&o.push(s),{title:S("views.unavailable",n),path:"system_unavailable",icon:"mdi:alert-circle-outline",subview:!0,back_path:`/${i.dashboard_path}/system`,type:"sections",max_columns:2,sections:o}}function Do(i,e){if(!e||!i?.states?.[e])return!1;let t=i.states[e].state;return t!=="unknown"&&t!=="unavailable"&&t!==""}function Oo(i,e,t){let n=i?.entities?.[e],r=n?.name||n?.original_name;if(r&&String(r).trim())return String(r).trim();let a=i?.states?.[e]?.attributes?.friendly_name||e;if(t&&a.toLowerCase().startsWith(t.toLowerCase())){let o=a.slice(t.length).replace(/^[\s\-–:]+/,"").trim();if(o)return o.charAt(0).toUpperCase()+o.slice(1)}return a}function jo(i){return(i.batterySectionEntities||[]).find(e=>{let t=e.toLowerCase();return t.includes("mileage")||t.includes("odometer")})}function Uc(i,e){let t=[];if(e.plug&&i?.states?.[e.plug]&&(e.plug.startsWith("binary_sensor.")?t.push(qe(e.plug,"on")):(t.push(qe(e.plug,"plugged")),t.push(qe(e.plug,"connected")))),e.charging&&i?.states?.[e.charging]&&(e.charging.startsWith("binary_sensor.")?t.push(qe(e.charging,"on")):(t.push(qe(e.charging,"charging")),t.push(qe(e.charging,"Charging")))),t.length!==0)return t.length===1?t:[mt(t)]}function Wc(i,e,t){return Oo(i,e,t).replace(/^Auto seat climate\s+/i,"Auto seat ").replace(/^Auto steering wheel heater$/i,"Auto wheel heat").replace(/^Steering wheel heater$/i,"Wheel heater").replace(/^Seat heater\s+/i,"Seat ").trim()}function Ho(i,e,t={}){let{navigationPath:n="",showDetails:r=!1}=t,a=e.slots||{},o=a.chargeLimitMax||(a.chargingNumbers||[]).find(p=>/(limit|target)/i.test(p)&&!/min/i.test(p)),s=a.chargeLimitMin||null,l=(a.climateControls||[]).find(p=>p.startsWith("button.")&&i?.states?.[p]),d=(a.securityCovers||[]).find(p=>p.toLowerCase().includes("trunk")),c=(a.remoteButtons||[]).find(p=>p.toLowerCase().includes("wake")),u=jo(a),h={type:"custom:mj-vehicle-card",name:e.name,icon:e.icon||"mdi:car-electric",show_details:r,grid_options:{columns:"full"}};return n&&(h.navigation_path=n),a.battery&&(h.battery_entity=a.battery),a.range&&(h.range_entity=a.range),o&&(h.charge_limit_entity=o),s&&(h.charge_limit_min_entity=s),a.charging&&(h.charging_entity=a.charging),a.plug&&(h.plug_entity=a.plug),a.chargePower&&(h.charge_power_entity=a.chargePower),a.chargeTimeRemaining&&(h.charge_time_entity=a.chargeTimeRemaining),a.location&&(h.location_entity=a.location),a.timeToArrival&&(h.time_to_arrival_entity=a.timeToArrival),a.distanceToArrival&&(h.distance_to_arrival_entity=a.distanceToArrival),a.primaryLock&&(h.lock_entity=a.primaryLock),a.climate&&(h.climate_entity=a.climate),a.hvacBinary&&(h.hvac_entity=a.hvacBinary),l&&(h.preheat_button_entity=l),a.insideTemperature&&(h.inside_temp_entity=a.insideTemperature),a.outsideTemperature&&(h.outside_temp_entity=a.outsideTemperature),u&&(h.mileage_entity=u),a.securityDoorsAndWindows?.length>0&&(h.doors_windows_entities=a.securityDoorsAndWindows),a.chargingSwitches?.[0]&&(h.charge_switch_entity=a.chargingSwitches[0]),a.chargingButtons?.[0]&&(h.charge_button_entity=a.chargingButtons[0]),d&&(h.trunk_entity=d),c&&(h.wake_button_entity=c),h}function Bo(i,e){let t=Le(i,e),{vehicles:n,vehicleEntityIdSet:r}=Ie(e,i),a=Qe(e,i,r),o=n.length>0,s=[],l=[];for(let u of n){let h=u.slots;h.location&&e?.states?.[h.location]&&l.push(h.location),s.push({type:"grid",cards:[Ho(e,u,{navigationPath:`vehicle_${u.slug}`,showDetails:!1})]})}let d=n.length===2?2:3;l.length>0&&s.push({type:"grid",column_span:d,cards:[ee(S("vehicles.fleet_map",t),"mdi:map-marker-radius"),{type:"map",entities:l,aspect_ratio:"16:9",default_zoom:12,hours_to_show:24,grid_options:{columns:"full"}}]}),s.length===0&&s.push({type:"grid",cards:[ze(S("vehicles.no_vehicles",t),"mdi:car-off")]});let c=je(i,t,{hasEnergy:a,hasVehicles:o},d);return c&&s.push(c),{title:S("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",type:"sections",max_columns:d,sections:s}}function Fo(i,e,t){let n=Le(i,e),{vehicles:r,vehicleEntityIdSet:a}=Ie(e,i),o=Qe(e,i,a),s=r.length>0,l=r.find(w=>w.slug===t)||r[0];if(!l)return{title:S("views.vehicles",n),path:`vehicle_${t}`,subview:!0,back_path:`/${i.dashboard_path}/vehicles`,type:"sections",max_columns:3,sections:[{type:"grid",cards:[ze(S("vehicles.no_vehicles",n),"mdi:car-off")]},je(i,n,{hasEnergy:o,hasVehicles:s},3)].filter(Boolean)};let d=l.slots,c=[],u=!!(d.location&&e?.states?.[d.location]);c.push({type:"grid",column_span:u?1:2,cards:[Ho(e,l,{showDetails:!0})]}),u&&c.push({type:"grid",column_span:1,cards:[{type:"map",entities:[d.location],aspect_ratio:"16:11",default_zoom:15,hours_to_show:24,grid_options:{columns:"full"}}]});let h=Uc(e,d),p=(d.chargingSensors||[]).filter(w=>Do(e,w)),g=jo(d),m=(d.batterySectionEntities||[]).filter(w=>w!==g&&Do(e,w)),b=[ee(S("vehicles.charging_control",n),"mdi:ev-station"),...d.chargingNumbers.map(w=>ce(e,w,{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",numericStyle:"slider",gridOptions:{columns:12}})),...d.chargingCoversAndLocks.map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...p.map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6},visibility:h})),...m.map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];b.length>1&&c.push({type:"grid",cards:b});let f=(d.climateControls||[]).filter(w=>!w.startsWith("button."));if(d.climate||f.length>0){let w=[ee(S("vehicles.climate_and_comfort",n),"mdi:air-conditioner")];d.climate&&w.push(ce(e,d.climate,{useEntityNameOnly:!0,inlineControl:!0}));for(let y of f){let k=y.startsWith("select."),T=Wc(e,y,l.name);w.push(ce(e,y,{name:T,compact:!k,featuresPosition:k?"bottom":void 0,gridOptions:{columns:6}}))}c.push({type:"grid",cards:w})}let _=[...d.securityLocks.filter(w=>w!==d.primaryLock),...d.securityCovers],v=(d.securityDoorsAndWindows||[]).map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,color:"red",gridOptions:{columns:6},visibility:[qe(w,"on")]}));(_.length>0||v.length>0)&&c.push({type:"grid",cards:[ee(S("vehicles.security_and_access",n),"mdi:car-door"),..._.map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...v]}),d.remoteButtons.length>0&&c.push({type:"grid",cards:[ee(S("vehicles.remote_controls",n),"mdi:remote"),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:d.remoteButtons.map(w=>({entity:w,name:Oo(e,w,l.name),color:"primary"})),grid_options:{columns:12}}]});let x=je(i,n,{hasEnergy:o,hasVehicles:s},2);return x&&c.push(x),{title:l.name,path:`vehicle_${l.slug}`,icon:l.icon,subview:!0,back_path:`/${i.dashboard_path}/vehicles`,type:"sections",max_columns:2,dense_section_placement:!0,sections:c}}function Gc(i,e){if(customElements.get(i))return;class t extends HTMLElement{static async generate(r,a){return e(r,a)}}customElements.define(i,t)}var Kc=[["ll-strategy-dashboard-mj-home",(i,e)=>Ja(Ye(i),e)],["ll-strategy-view-mj-home-home",(i,e)=>xo(Ye(i),e)],["ll-strategy-view-mj-home-room",(i,e)=>$o(Ye(i),e,i.area_id)],["ll-strategy-view-mj-home-energy",(i,e)=>lo(Ye(i),e)],["ll-strategy-view-mj-home-vehicles",(i,e)=>Bo(Ye(i),e)],["ll-strategy-view-mj-home-vehicle",(i,e)=>Fo(Ye(i),e,i.vehicle_slug)],["ll-strategy-view-mj-home-more",(i,e)=>ko(Ye(i),e)],["ll-strategy-view-mj-home-lights",(i,e)=>Eo(Ye(i),e)],["ll-strategy-view-mj-home-climate",(i,e)=>To(Ye(i),e)],["ll-strategy-view-mj-home-media",(i,e)=>Ao(Ye(i),e)],["ll-strategy-view-mj-home-security",(i,e)=>Co(Ye(i),e)],["ll-strategy-view-mj-home-sensors",(i,e)=>Lo(Ye(i),e)],["ll-strategy-view-mj-home-calendar",(i,e)=>Mo(Ye(i),e)],["ll-strategy-view-mj-home-automations",(i,e)=>Io(Ye(i),e)],["ll-strategy-view-mj-home-weather",(i,e)=>No(Ye(i),e)],["ll-strategy-view-mj-home-system",(i,e)=>Ro(Ye(i),e)],["ll-strategy-view-mj-home-system-detail",(i,e)=>Po(Ye(i),e,i.detail_mode)]];for(let[i,e]of Kc)Gc(i,e);za();window.customStrategies=window.customStrategies||[];window.customStrategies.some(i=>i.type==="mj-home"&&i.strategyType==="dashboard")||window.customStrategies.push({type:"mj-home",strategyType:"dashboard",name:"MJ Home dashboard",description:"Unified, minimalist, registry-driven dashboard with native Tile-style cards and HA popups."});
