var ir={en:{"card.name":"MJ Area card","card.description":"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, climate, and 1-tap light control.","status.lights_on":"{count} on","status.light_on":"1 on","status.lights_off":"All off","status.motion":"Motion","status.open":"Open","status.alert":"Alert","status.playing":"Playing","status.heating":"Heating","status.fan":"Fan active","action.toggle_lights":"Toggle lights","editor.area_id":"Area","editor.navigation_path":"Navigation path","editor.show_light_toggle":"Show light toggle button","editor.show_alerts":"Show active status tags","editor.show_color_glow":"Dynamic light color background","editor.show_brightness_bar":"Show subtle brightness bar","editor.enable_brightness_slide":"Horizontal slide to adjust brightness","editor.enable_hold_action":"Hold to turn off room lights & media"},da:{"card.name":"MJ Omr\xE5dekort","card.description":"Dynamisk omr\xE5dekort i native Tile-stil med lysfarve-/scene-gradient, lysstyrkeskalering, klima og 1-tryk lysstyring.","status.lights_on":"{count} t\xE6ndt","status.light_on":"1 t\xE6ndt","status.lights_off":"Slukket","status.motion":"Bev\xE6gelse","status.open":"\xC5ben","status.alert":"Alarm","status.playing":"Afspiller","status.heating":"Opvarmer","status.fan":"Bl\xE6ser aktiv","action.toggle_lights":"Skift lys","editor.area_id":"Omr\xE5de","editor.navigation_path":"Navigationssti","editor.show_light_toggle":"Vis lysknap","editor.show_alerts":"Vis aktive statusm\xE6rker","editor.show_color_glow":"Dynamisk baggrundsfarve fra lys","editor.show_brightness_bar":"Vis diskret lysstyrkelinje","editor.enable_brightness_slide":"Tr\xE6k vandret for at justere lysstyrke","editor.enable_hold_action":"Hold inde for at slukke lys & medier i rummet"}},Va=[255,193,7],ja=[{key:"alert",deviceClasses:["moisture","smoke","gas","carbon_monoxide","tamper","problem"],labelKey:"status.alert",icon:"mdi:alert-circle",tone:"danger",pulse:!0},{key:"open",deviceClasses:["door","window","garage_door","opening"],labelKey:"status.open",icon:"mdi:door-open",tone:"orange",pulse:!1},{key:"motion",deviceClasses:["motion","occupancy","presence"],labelKey:"status.motion",icon:"mdi:motion-sensor",tone:"warning",pulse:!1}];function vl(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ct(i,e="en",t={}){let r=(ir[e]||ir.en)[i]??ir.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Gt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function yi(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function cn(i){return Math.max(0,Math.min(255,Math.round(i)))}function Ha(i){let e=Math.max(1500,Math.min(8e3,Number(i)||2700))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[cn(t),cn(n),cn(r)]}function wl(i){let e=i?.attributes||{};return Array.isArray(e.rgb_color)&&e.rgb_color.length===3?{rgb:e.rgb_color.map(t=>cn(t)),hasExplicitColor:!0}:e.color_temp_kelvin?{rgb:Ha(e.color_temp_kelvin),hasExplicitColor:!0}:e.color_temp?{rgb:Ha(Math.round(1e6/Number(e.color_temp))),hasExplicitColor:!0}:{rgb:Va,hasExplicitColor:!1}}function xl(i,e){let t=i[0]-e[0],n=i[1]-e[1],r=i[2]-e[2];return Math.sqrt(t*t+n*n+r*r)}function Fa(i){let e=Math.max(i[0],i[1],i[2]),t=Math.min(i[0],i[1],i[2]);return e===0?0:(e-t)/e}function kl(i){if(!i.length)return[];let e=i.filter(a=>a.hasExplicitColor),n=[...e.length>0?e:i].sort((a,o)=>{let s=Fa(a.rgb)*.7+a.brightnessRatio*.3;return Fa(o.rgb)*.7+o.brightnessRatio*.3-s}),r=[];for(let a of n)if(!r.some(s=>xl(s,a.rgb)<52)&&(r.push(a.rgb),r.length===3))break;return r}function Sl(i){let e=i?.attributes||{};if(e.brightness!==void 0&&e.brightness!==null)return!0;let t=Array.isArray(e.supported_color_modes)?e.supported_color_modes:[];return t.length===0?!1:t.some(n=>n&&n!=="onoff"&&n!=="unknown")}function qe(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function Ba(i,e=""){if(!i||i.state==="unavailable"||i.state==="unknown")return null;let t=Number(i.state);if(Number.isNaN(t))return null;let n=i.attributes?.unit_of_measurement||e,r=n==="%"?Math.round(t):Number(t.toFixed(1));return n==="%"?`${r}%`:`${r} ${n}`.trim()}function za(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var nr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._hassThrottleTimerId=null,this._isDraggingBrightness=!1,this._dragThrottleTimerId=null,this._dragPostSettleTimerId=null,this._suppressNextClick=!1,this._cachedEntitiesRef=null,this._cachedDevicesRef=null,this._cachedExcludedKey="",this._cachedAreaId="",this._cachedAreaEntityIds=[]}connectedCallback(){this._config?.area_id&&this._hass&&this._evaluateAndRender(!1)}disconnectedCallback(){this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),this._dragPostSettleTimerId!==null&&(window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=null),this._isDraggingBrightness=!1}static getConfigForm(){return{schema:[{name:"area_id",required:!0,selector:{area:{}}},{name:"navigation_path",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"show_light_toggle",selector:{boolean:{}}},{name:"show_alerts",selector:{boolean:{}}},{name:"show_color_glow",selector:{boolean:{}}},{name:"show_brightness_bar",selector:{boolean:{}}},{name:"enable_brightness_slide",selector:{boolean:{}}},{name:"enable_hold_action",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ct(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e){let t=Object.keys(e?.areas||{})[0]||"";return{area_id:t,navigation_path:t?`room_${t}`:"",show_light_toggle:!0,show_alerts:!0,show_color_glow:!0,show_brightness_bar:!0}}setConfig(e){if(!e?.area_id&&!e?.area)throw new Error("area_id is required");let t=e.area_id||e.area;this._config={...e||{},area_id:t,navigation_path:e.navigation_path||`room_${t}`,show_light_toggle:e.show_light_toggle!==!1,show_alerts:e.show_alerts!==!1,show_color_glow:e.show_color_glow!==!1,show_brightness_bar:e.show_brightness_bar!==!1,enable_brightness_slide:e.enable_brightness_slide!==!1,enable_hold_action:e.enable_hold_action!==!1,excluded_entities:e.excluded_entities||[]},this._cachedAreaId="",this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){if(this._hass=e,!(!this._config?.area_id||this._isDraggingBrightness||!this.isConnected)){if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{this._hassThrottleTimerId=null,this.isConnected&&!this._isDraggingBrightness&&this._evaluateAndRender(!1)},150))}}_evaluateAndRender(e=!1){let t=this._computeSnapshot();!e&&t.signature===this._lastRenderSignature||(this._lastRenderSignature=t.signature,this._render(t))}_getAreaCandidateEntityIds(e,t){let n=e?.entities||null,r=e?.devices||null,a=this._config.excluded_entities||[],o=a.join(",");if(this._cachedEntitiesRef===n&&this._cachedDevicesRef===r&&this._cachedAreaId===t&&this._cachedExcludedKey===o)return this._cachedAreaEntityIds;let s=new Set(a),l=r||{},c=u=>{let h=null,p=!1,g=u||null,m=0,f=new Set;for(;g&&!f.has(g)&&m<6;){f.add(g);let b=l[g];if(!b)break;b.disabled_by!=null&&(p=!0),!h&&b.area_id&&(h=b.area_id),g=b.parent_device_id||null,m+=1}return{area:h,disabled:p}},d=[];if(n)for(let[u,h]of Object.entries(n)){if(s.has(u)||h?.hidden===!0||h?.hidden_by!=null||h?.disabled_by!=null||h?.entity_category==="diagnostic"||h?.entity_category==="config")continue;let p=h?.device_id?c(h.device_id):{area:null,disabled:!1};if(p.disabled)continue;(h?.area_id||p.area||null)===t&&d.push(u)}return this._cachedEntitiesRef=n,this._cachedDevicesRef=r,this._cachedAreaId=t,this._cachedExcludedKey=o,this._cachedAreaEntityIds=d,d}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:6,min_rows:2}}_computeSnapshot(){let e=this._hass,t=this._config.area_id,n=vl(this._config,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},a=new Set(this._config.excluded_entities||[]),o=[],s=[],l=[],c=[],d=[],u=[],h=0,p=0,g=!1,m=!1,f=!1,b=!1,_=new Set;if(e?.entities&&e?.states){let B=this._getAreaCandidateEntityIds(e,t);for(let X of B){let J=e.states[X];if(!J)continue;let F=X.split(".")[0];if(F==="light"){if(o.push(X),J.state==="on"){let ee=J.attributes?.brightness,j=ee!=null?Math.max(.01,Math.min(1,Number(ee)/255)):1;h+=j,Sl(J)&&(s.push(X),p+=j);let z=wl(J);u.push({rgb:z.rgb,hasExplicitColor:z.hasExplicitColor,brightnessRatio:j})}}else if(F==="climate"&&J.attributes?.hvac_action==="heating")f=!0;else if(F==="fan"&&J.state==="on")b=!0;else if(F==="media_player"){let ee=J.attributes?.device_class==="tv";ee&&d.push(String(J.state||"")),(J.state==="playing"||ee&&J.state==="on")&&c.push({entityId:X,isTv:ee,title:String(J.attributes?.media_title||J.attributes?.app_name||"").trim(),source:String(J.attributes?.source||"").trim()})}else if(F==="binary_sensor"&&J.state==="on"&&this._config.show_alerts){let ee=J.attributes?.device_class;for(let j of ja)j.deviceClasses.includes(ee)&&_.add(j.key)}}}let y=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,v=new Set(["on","playing","paused","buffering","idle"]),w=d.length>0&&!d.some(B=>v.has(B));for(let B of c)!B.isTv&&w&&(B.title&&y.test(B.title)||B.source&&y.test(B.source))||(g=!0,B.isTv&&(m=!0),l.push(B.entityId));let k=u.length,E=k>0?h/k:0,x=Math.round(E*100),C=s.length>0?Math.max(1,Math.min(100,Math.round(p/s.length*100))):x,S=kl(u),T=r.temperature_entity_id?Ba(e?.states?.[r.temperature_entity_id],"\xB0C"):null,L=r.humidity_entity_id?Ba(e?.states?.[r.humidity_entity_id],"%"):null,A=[];if(T&&A.push(T),L&&A.push(L),A.length===0)if(k>0){let B=k===1?Ct("status.light_on",n):Ct("status.lights_on",n,{count:k});A.push(x<100?`${B} \xB7 ${x}%`:B)}else g?A.push(Ct("status.playing",n)):o.length>0&&A.push(Ct("status.lights_off",n));let I=[];if(this._config.show_alerts){for(let B of ja)_.has(B.key)&&I.push({key:B.key,icon:B.icon,label:Ct(B.labelKey,n),tone:B.tone,pulse:B.pulse});g&&I.push({key:"playing",icon:m?"mdi:television-play":"mdi:music-note",label:Ct("status.playing",n),tone:"success",pulse:!1}),f&&I.push({key:"heating",icon:"mdi:fire",label:Ct("status.heating",n),tone:"danger",pulse:!1}),b&&I.push({key:"fan",icon:"mdi:fan",label:Ct("status.fan",n),tone:"teal",pulse:!1})}let N=I.slice(0,4),D=N.map(B=>`${B.key}:${B.icon}`).join(","),R=S.map(B=>B.join(",")).join(";"),P=`${n}|${r.name}|${r.icon}|${A.join("\xB7")}|${o.length}|${k}|${s.length}|${x}|${C}|${R}|${f?1:0}|${D}`;return{language:n,areaEntry:r,lightEntityIds:o,activeDimmableLightIds:s,activeMediaEntityIds:l,activeLightsCount:k,isAnyLightOn:k>0,averageBrightnessRatio:E,averageBrightnessPercent:x,dimmableAverageBrightnessPercent:C,sceneColors:S,isHeating:f,tempText:T,humidityText:L,metricText:A.join(" \xB7 "),statusBadges:N,signature:P}}_buildLightingStyles(e){if(!e.isAnyLightOn||!this._config.show_color_glow)return{cardBackground:"",cardBorder:"",iconBackground:"",iconForeground:"",barGradient:"",slideFill:"",slideEdge:""};let t=e.sceneColors.length>0?e.sceneColors:[Va],n=t[0],r=Math.max(.15,Math.min(1,e.averageBrightnessRatio)),a=.06+r*.14,o=.03+r*.07,s=.16+r*.24,l=.14+r*.16,c,d;t.length===1?(c=`linear-gradient(135deg, ${qe(n,a)} 0%, ${qe(n,o)} 100%), var(--ha-card-background, var(--card-background-color))`,d=`linear-gradient(90deg, ${qe(n,.55)}, ${qe(n,.92)})`):t.length===2?(c=`linear-gradient(125deg, ${qe(t[0],a)} 0%, ${qe(t[1],a)} 100%), var(--ha-card-background, var(--card-background-color))`,d=`linear-gradient(90deg, ${qe(t[0],.85)}, ${qe(t[1],.85)})`):(c=`linear-gradient(120deg, ${qe(t[0],a)} 0%, ${qe(t[1],a*.9)} 50%, ${qe(t[2],a)} 100%), var(--ha-card-background, var(--card-background-color))`,d=`linear-gradient(90deg, ${qe(t[0],.85)} 0%, ${qe(t[1],.85)} 50%, ${qe(t[2],.85)} 100%)`);let u=qe(n,s),h=qe(n,l),p=`rgb(${n[0]}, ${n[1]}, ${n[2]})`,g=`linear-gradient(90deg, ${qe(n,.18)} 0%, ${qe(n,.34)} 100%)`,m=qe(n,.82);return{cardBackground:c,cardBorder:u,iconBackground:h,iconForeground:p,barGradient:d,slideFill:g,slideEdge:m}}_turnOffRoomLightsAndMedia(e){this._hass&&(yi("medium"),e.isAnyLightOn&&e.lightEntityIds.length>0&&this._hass.callService("light","turn_off",{entity_id:e.lightEntityIds}),e.activeMediaEntityIds.length>0&&this._hass.callService("media_player","media_pause",{entity_id:e.activeMediaEntityIds}))}_toggleAreaLights(e,t){if(e.stopPropagation(),!this._hass||t.lightEntityIds.length===0)return;yi("light");let n=t.isAnyLightOn?"turn_off":"turn_on";this._hass.callService("light",n,{entity_id:t.lightEntityIds})}_render(e=null){if(!this.shadowRoot||!this._config?.area_id)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let t=e||this._computeSnapshot(),{areaEntry:n,isAnyLightOn:r,activeLightsCount:a,lightEntityIds:o,activeDimmableLightIds:s,averageBrightnessPercent:l,dimmableAverageBrightnessPercent:c,isHeating:d,metricText:u,statusBadges:h,language:p}=t,g=this._buildLightingStyles(t),m=this._config.show_light_toggle&&o.length>0,f=this._config.enable_brightness_slide!==!1&&s.length>0,b=r&&this._config.show_brightness_bar&&l>0,_=a>1?`<span class="light-count-dot">${a}</span>`:"",y=m?`
        <button
          type="button"
          class="action-circle ${r?"on":""}"
          aria-label="${Gt(Ct("action.toggle_lights",p))}"
          aria-pressed="${r?"true":"false"}"
        >
          <ha-icon icon="${r?"mdi:lightbulb":"mdi:lightbulb-outline"}"></ha-icon>
          ${_}
        </button>
      `:"",v=h.length>0?`
          <div class="status-cluster">
            ${h.map(T=>`
                  <span
                    class="status-dot tone-${T.tone} ${T.pulse?"is-pulse":""}"
                    title="${Gt(T.label)}"
                    aria-label="${Gt(T.label)}"
                  >
                    <ha-icon icon="${Gt(T.icon)}"></ha-icon>
                  </span>
                `).join("")}
          </div>
        `:"",w=r&&g.cardBackground?`background: ${g.cardBackground}; border-color: ${g.cardBorder};`:"",k=r&&g.iconBackground?`background: ${g.iconBackground}; color: ${g.iconForeground};`:"",E=f?`
        <div
          class="slide-fill"
          id="brightness-slide-fill"
          aria-hidden="true"
          style="width: ${c}%; background: ${g.slideFill||"rgba(255, 193, 7, 0.24)"}; box-shadow: inset -2px 0 0 ${g.slideEdge||"rgba(255, 193, 7, 0.85)"};"
        ></div>
        <div
          class="slide-pill"
          id="brightness-slide-pill"
          aria-hidden="true"
          style="${k}"
        >${c}%</div>
      `:"",x=b?`
        <div class="brightness-track" aria-hidden="true">
          <div class="brightness-fill" id="brightness-bar-fill" style="width: ${l}%; background: ${g.barGradient||"var(--state-light-active-color, #ffc107)"};"></div>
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
        aria-label="${Gt(n.name)}"
      >
        ${E}
        <div class="top-row">
          <div class="room-icon" style="${k}">
            <ha-icon icon="${Gt(n.icon||"mdi:home-outline")}"></ha-icon>
          </div>
          <div class="top-right">
            ${v}
            ${y}
          </div>
        </div>
        <div class="bottom-block">
          <div class="room-name">${Gt(n.name)}</div>
          <div class="meta-line">
            ${u?`<span class="metrics ${d?"heating":""}">${Gt(u)}</span>`:""}
          </div>
        </div>
        ${x}
      </ha-card>
    `;let C=this.shadowRoot.querySelector("ha-card");if(C){let T=!1,L=0,A=0,I=null,N="idle",D=c,R=c,P=null,B=this.shadowRoot.getElementById("brightness-slide-fill"),X=this.shadowRoot.getElementById("brightness-slide-pill"),J=this.shadowRoot.getElementById("brightness-bar-fill"),F=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)},ee=Y=>{if(!this._hass||s.length===0)return;let ae=Math.max(1,Math.min(100,Math.round(Y)));ae!==P&&(P=ae,this._hass.callService("light","turn_on",{entity_id:s,brightness_pct:ae}))},j=Y=>{let ae=Math.max(1,Math.min(100,Math.round(Y)));R=ae,B&&(B.style.width=`${ae}%`),J&&(J.style.width=`${ae}%`),X&&(X.textContent=`${ae}%`)},z=(Y,ae)=>{if(F(),I!==null&&Y.pointerId!==I)return;let pe=N;N="idle",I=null,pe==="sliding"&&(C.classList.remove("is-sliding"),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),ae||(ee(R),yi("light")),this._dragPostSettleTimerId!==null&&window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=window.setTimeout(()=>{if(this._dragPostSettleTimerId=null,this._isDraggingBrightness=!1,this.isConnected&&this._hass){let ye=this._computeSnapshot().signature;ye!==this._lastRenderSignature&&(this._lastRenderSignature=ye,this._render())}},320),window.setTimeout(()=>{this._suppressNextClick=!1},60))};C.addEventListener("pointerdown",Y=>{Y.button>0||Y.target?.closest?.(".action-circle")||(T=!1,this._suppressNextClick=!1,L=Y.clientX,A=Y.clientY,I=Y.pointerId,D=c,R=D,P=null,N=f?"pending":"idle",F(),this._config.enable_hold_action!==!1&&(this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,N!=="sliding"&&(N="cancelled",T=!0,this._turnOffRoomLightsAndMedia(t))},520)))}),C.addEventListener("pointermove",Y=>{if(I===null||Y.pointerId!==I)return;let ae=Y.clientX-L,pe=Y.clientY-A;if((Math.abs(ae)>10||Math.abs(pe)>10)&&F(),N==="pending"){if(Math.abs(pe)>=10&&Math.abs(pe)>=Math.abs(ae)){N="cancelled";return}if(Math.abs(ae)>=10&&Math.abs(ae)>Math.abs(pe)*1.2){N="sliding",this._isDraggingBrightness=!0,this._suppressNextClick=!0,C.classList.add("is-sliding"),yi("selection");try{C.setPointerCapture(Y.pointerId)}catch{}}else return}if(N==="sliding"){Y.stopPropagation();let ye=Math.max(120,C.getBoundingClientRect().width),ve=ae-Math.sign(ae)*10,xe=Math.round(ve/(ye*.85)*100),q=Math.max(1,Math.min(100,D+xe));j(q),this._dragThrottleTimerId===null&&(this._dragThrottleTimerId=window.setTimeout(()=>{this._dragThrottleTimerId=null,this._isDraggingBrightness&&ee(R)},140))}}),C.addEventListener("pointerup",Y=>z(Y,!1)),C.addEventListener("pointercancel",Y=>z(Y,!0)),C.addEventListener("contextmenu",Y=>{(T||N==="sliding")&&Y.preventDefault()}),C.addEventListener("click",()=>{if(T||this._suppressNextClick){T=!1,this._suppressNextClick=!1;return}yi("selection"),za(this._config.navigation_path)}),C.addEventListener("keydown",Y=>{Y.target?.closest?.(".action-circle")||(Y.key==="Enter"||Y.key===" ")&&(Y.preventDefault(),yi("selection"),za(this._config.navigation_path))})}let S=this.shadowRoot.querySelector(".action-circle");S?.addEventListener("click",T=>this._toggleAreaLights(T,t)),S&&r&&k&&S.setAttribute("style",k)}};customElements.get("mj-area-card")||customElements.define("mj-area-card",nr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-area-card")||window.customCards.push({type:"mj-area-card",name:"MJ Area card",description:"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, heating indicator, and 1-tap light control.",preview:!0});var El="mj_scene_palette_v1:",Tl="mj_home_scroll:",ar="mj_devices_card:",or=":filter",$l="mj_energy_price_card_prefs:";var qa=!1;function Al(i,e=""){try{let t=window.localStorage?.getItem(i);return t??e}catch{return e}}function Yt(i,e,t=""){let n=Al(i,t);return e instanceof Set?e.has(n)?n:t:Array.isArray(e)?e.includes(n)?n:t:n}function vi(i,e){try{window.localStorage?.setItem(i,String(e))}catch{}}function Ua(i){try{window.localStorage?.removeItem(i)}catch{}}function dn(i,e=null){try{let t=window.localStorage?.getItem(i);if(!t)return e;let n=JSON.parse(t);return n??e}catch{return e}}function un(i,e){try{window.localStorage?.setItem(i,JSON.stringify(e))}catch{}}function rr(i,e,t,n){if(!i||typeof i.length!="number")return;let r=[];for(let o=0;o<i.length;o+=1){let s=i.key(o);s&&s.startsWith(e)&&(!t||s.endsWith(t))&&r.push(s)}if(r.length<=n)return;let a=r.length-n;for(let o=0;o<a;o+=1)i.removeItem(r[o])}function Wa(i){let e=i?.areas;if(!(!e||typeof e!="object"))try{let t=window.localStorage;if(!t)return;let n=[];for(let r=0;r<t.length;r+=1){let a=t.key(r);if(!a||!a.startsWith(ar)||!a.endsWith(or))continue;let o=a.slice(ar.length,a.length-or.length);o!=="all_areas"&&!e[o]&&n.push(a)}for(let r of n)t.removeItem(r)}catch{}}function Ka(){if(!qa){qa=!0;try{let i=window.localStorage;if(i){let e=[];for(let t=0;t<i.length;t+=1){let n=i.key(t);n&&n.startsWith(El)&&e.push(n)}for(let t of e)i.removeItem(t);rr(i,ar,or,40),rr(i,$l,"",16)}}catch{}try{rr(window.sessionStorage,Tl,"",24)}catch{}}}var Cl=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--primary-text-color","--secondary-text-color","--primary-color","--accent-color","--divider-color","--ha-card-border-color","--ha-card-border-radius","--green-color","--success-color","--warning-color","--error-color","--info-color","--rgb-primary-text-color","--rgb-primary-color","--paper-font-body1_-_font-family"];function sr(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ot(i,e,t=void 0){if(!i||!e)return!1;let n={...t?{entity:t}:{},tap_action:e},r=new Event("hass-action",{bubbles:!0,composed:!0});return r.detail={config:n,action:"tap"},i.dispatchEvent(r)}function hn({hostElement:i,triggerElement:e,items:t=[],selectedValue:n="",ariaLabel:r="Select option",onSelect:a,onClose:o}){if(!e||!Array.isArray(t)||t.length===0)return()=>{};e.classList.add("is-open"),e.setAttribute("aria-expanded","true");let s=document.createElement("div"),l=typeof s.showPopover=="function";l?(s.setAttribute("popover","manual"),s.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:none;background:transparent;overflow:visible;pointer-events:auto;"):s.style.cssText="position:fixed;inset:0;z-index:10000;margin:0;padding:0;pointer-events:auto;";try{let E=i?window.getComputedStyle(i):null,x=document.querySelector("home-assistant"),C=x?window.getComputedStyle(x):null,S=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let T of Cl){let L=E?.getPropertyValue(T)?.trim()||C?.getPropertyValue(T)?.trim()||S?.getPropertyValue(T)?.trim()||"";L&&s.style.setProperty(T,L)}}catch{}let c=e.getBoundingClientRect(),d=Math.max(200,Math.min(280,Math.round(c.width+56))),u=Math.min(300,t.length*42+16),h=window.innerHeight-c.bottom-16,p=c.top-16,g=h<u&&p>h,m=Math.max(12,Math.min(window.innerWidth-d-12,Math.round(c.right-d))),f=g?`left:${m}px;bottom:${Math.max(12,Math.round(window.innerHeight-c.top+6))}px;width:${d}px;`:`left:${m}px;top:${Math.max(12,Math.round(c.bottom+6))}px;width:${d}px;`,b=s.attachShadow({mode:"open"});b.innerHTML=`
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
        transform-origin: ${g?"bottom right":"top right"};
        animation: mjDropdownMenuIn 160ms cubic-bezier(0.2, 0.9, 0.3, 1);
      }
      @keyframes mjDropdownMenuIn {
        from {
          opacity: 0;
          transform: scale(0.94) translateY(${g?"6px":"-6px"});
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
      .dropdown-option:hover,
      .dropdown-option:focus-visible {
        background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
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
        gap: 8px;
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
        --mdc-icon-size: 18px;
        flex-shrink: 0;
      }
    </style>
    <div class="menu-backdrop" id="menu-backdrop" aria-hidden="true"></div>
    <div class="dropdown-menu" id="dropdown-menu" role="listbox" style="${f}" aria-label="${sr(r)}">
      ${t.map((E,x)=>{let C=E.value===n,S=E.icon?`<ha-icon icon="${sr(E.icon)}"></ha-icon>`:"";return`
            <button
              type="button"
              role="option"
              aria-selected="${C?"true":"false"}"
              class="dropdown-option ${C?"is-selected":""}"
              data-option-index="${x}"
            >
              <span class="dropdown-option-main">
                ${S}
                <span class="dropdown-option-label">${sr(E.label)}</span>
              </span>
              ${C?'<ha-icon icon="mdi:check"></ha-icon>':""}
            </button>
          `}).join("")}
    </div>
  `;let _=l&&i?.shadowRoot?i.shadowRoot:document.body,y=!1,v=()=>{if(!y){if(y=!0,window.removeEventListener("keydown",w,!0),window.removeEventListener("resize",v),window.removeEventListener("location-changed",v),window.removeEventListener("hashchange",v),window.removeEventListener("scroll",k,!0),l)try{s.hidePopover()}catch{}s.parentNode&&s.parentNode.removeChild(s),e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"),typeof o=="function"&&o()}},w=E=>{E.key==="Escape"&&(E.preventDefault(),E.stopPropagation(),v())},k=E=>{let x=b.getElementById("dropdown-menu");x&&E.composedPath&&E.composedPath().includes(x)||v()};if(b.getElementById("menu-backdrop")?.addEventListener("click",E=>{E.stopPropagation(),v()}),b.querySelectorAll(".dropdown-option").forEach(E=>{E.addEventListener("click",x=>{x.stopPropagation();let C=Number(E.getAttribute("data-option-index")),S=t[C];v(),S&&typeof a=="function"&&a(S.value,S)})}),_.appendChild(s),l)try{s.showPopover()}catch{s.removeAttribute("popover"),s.style.zIndex="10000"}return window.addEventListener("keydown",w,!0),window.addEventListener("resize",v),window.addEventListener("location-changed",v),window.addEventListener("hashchange",v),window.addEventListener("scroll",k,{passive:!0,capture:!0}),v}function Mt(i){if(!i)return()=>{};let e=()=>{let r=i.scrollLeft>4,a=i.scrollLeft+i.clientWidth<i.scrollWidth-4;i.classList.toggle("has-more-left",r),i.classList.toggle("has-more-right",a)};i.addEventListener("scroll",e,{passive:!0});let t=null;typeof ResizeObserver=="function"&&(t=new ResizeObserver(e),t.observe(i));let n=window.requestAnimationFrame(e);return()=>{window.cancelAnimationFrame(n),i.removeEventListener("scroll",e),t&&(t.disconnect(),t=null)}}var Ml=new Set(["by_area","recent","enabled","disabled"]),lr={en:{"card.name":"MJ Automations card","card.description":"Filterable automations directory with area grouping, active running count, and last-run times.","filter.recent":"Recent","filter.by_area":"By area","filter.running":"Running","filter.disabled":"Off","group.house_and_system":"House & system","group.other_areas":"Other areas","status.running":"Running","status.running_multi":"{count} running","time.just_now":"Just now","time.minutes_ago":"{count}m ago","time.hours_ago":"{count}h ago","time.days_ago":"{count}d ago","time.never":"Never triggered","state.off":"Off","toast.turned_on":"Enabled: {name}","toast.turned_off":"Disabled: {name}","empty.none":"No automations match this filter","empty.none_running":"No automations are currently running","search.placeholder":"Search automations...","search.toggle":"Search automations","search.clear":"Clear search","editor.show_filters":"Show filters"},da:{"card.name":"MJ Automatiseringskort","card.description":"Filtrerbar automatiseringsoversigt med rumopdeling, aktivt k\xF8rende t\xE6ller og seneste k\xF8rsel.","filter.recent":"Seneste","filter.by_area":"Efter rum","filter.running":"K\xF8rer","filter.disabled":"Sl\xE5et fra","group.house_and_system":"Hus & system","group.other_areas":"\xD8vrige omr\xE5der","status.running":"K\xF8rer","status.running_multi":"{count} k\xF8rer","time.just_now":"Lige nu","time.minutes_ago":"{count} min. siden","time.hours_ago":"{count} t. siden","time.days_ago":"{count} d. siden","time.never":"Aldrig k\xF8rt","state.off":"Sl\xE5et fra","toast.turned_on":"Sl\xE5et til: {name}","toast.turned_off":"Sl\xE5et fra: {name}","empty.none":"Ingen automatiseringer matcher dette filter","empty.none_running":"Ingen automatiseringer k\xF8rer aktivt lige nu","search.placeholder":"S\xF8g i automatiseringer...","search.toggle":"S\xF8g i automatiseringer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis filtre"}},Ga="mj_automations_filter_v3";function Ll(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function cr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ie(i,e="en",t={}){let r=(lr[e]||lr.en)[i]??lr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function We(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Il(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Nl(i,e){if(!i)return Ie("time.never",e);let t=new Date(i),n=t.getTime();if(Number.isNaN(n))return Ie("time.never",e);let r=String(t.getHours()).padStart(2,"0"),a=String(t.getMinutes()).padStart(2,"0"),o=`${r}:${a}`,s=Math.max(0,Math.floor((Date.now()-n)/1e3));if(s<60)return`${o} \xB7 ${Ie("time.just_now",e)}`;let l=Math.floor(s/60);if(l<60)return`${o} \xB7 ${Ie("time.minutes_ago",e,{count:l})}`;let c=Math.floor(l/60);if(c<24)return`${o} \xB7 ${Ie("time.hours_ago",e,{count:c})}`;let d=String(t.getDate()).padStart(2,"0"),u=String(t.getMonth()+1).padStart(2,"0"),h=Math.floor(c/24);return`${d}.${u} ${o} \xB7 ${Ie("time.days_ago",e,{count:h})}`}var dr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter=Yt(Ga,Ml,"by_area"),this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._clockTimer=null,this._stripOverflowCleanup=null}connectedCallback(){this._clockTimer===null&&(this._clockTimer=window.setInterval(()=>{this._hass&&this.isConnected&&!document.hidden&&this._renderResultsOnly()},3e4))}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clockTimer!==null&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}_writeStorage(e,t){vi(e,t)}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ie(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0}}setConfig(e){this._config={show_filters:!0,excluded_entities:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectAutomations(){let e=this._hass;if(!e?.states)return[];let t=new Set(this._config.excluded_entities||[]),n=new Map;Object.values(e.areas||{}).forEach((o,s)=>{o?.area_id&&n.set(o.area_id,s)});let r=new Map;Object.values(e.floors||{}).forEach((o,s)=>{o?.floor_id&&r.set(o.floor_id,s)});let a=[];for(let[o,s]of Object.entries(e.states)){if(!o.startsWith("automation.")||t.has(o))continue;let l=e.entities?.[o];if(l&&(l.hidden===!0||l.hidden_by!=null||l.disabled_by!=null))continue;let c=l?.area_id||null,d=c?e.areas?.[c]:null,u=d?.name||"",h=d?.floor_id&&r.has(d.floor_id)?r.get(d.floor_id):999,p=c&&n.has(c)?n.get(c):999,g=s.attributes?.friendly_name||o,m=g;if(u&&g.toLowerCase().startsWith(u.toLowerCase())){let v=g.slice(u.length).replace(/^[\s\-–:]+/,"").trim();v&&(m=v.charAt(0).toUpperCase()+v.slice(1))}let f=s.state==="on",b=Math.max(0,Number(s.attributes?.current||0)),_=s.attributes?.last_triggered||null,y=_&&new Date(_).getTime()||0;a.push({entityId:o,name:g,shortName:m,areaId:c,areaName:u,floorRank:h,areaRank:p,icon:s.attributes?.icon||"mdi:robot-outline",isOn:f,runningCount:b,lastTriggeredRaw:_,lastTriggeredMs:y})}return a}_computeSignature(){let e=cr(this._config,this._hass),n=this._collectAutomations().map(r=>`${r.entityId}:${r.isOn?1:0}:${r.runningCount}:${r.lastTriggeredMs}`).sort().join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=n?e.filter(l=>l.name.toLowerCase().includes(n)||l.areaName.toLowerCase().includes(n)):e,a=r.filter(l=>l.runningCount>0),o=(l,c)=>{let d=c?l.shortName:l.name,u=Nl(l.lastTriggeredRaw,t),h=[];!c&&l.areaName&&h.push(l.areaName),l.isOn||h.push(Ie("state.off",t)),h.push(u);let p=l.runningCount>0?`<span class="running-badge">${We(l.runningCount>1?Ie("status.running_multi",t,{count:l.runningCount}):Ie("status.running",t))}</span>`:"";return`
        <div class="auto-row ${l.isOn?"is-on":"is-off"} ${l.runningCount>0?"is-running":""}" data-entity-id="${We(l.entityId)}">
          <span class="auto-icon">
            <ha-icon icon="${We(l.runningCount>0?"mdi:play-circle-outline":l.icon)}"></ha-icon>
          </span>
          <div class="auto-info">
            <div class="auto-title-line">
              <span class="auto-name">${We(d)}</span>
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
      `};if(this._activeFilter==="by_area"){if(r.length===0)return`<div class="empty-state">${We(Ie("empty.none",t))}</div>`;let l=[...r].sort((u,h)=>u.floorRank-h.floorRank||u.areaRank-h.areaRank||h.runningCount-u.runningCount||u.shortName.localeCompare(h.shortName)),c=new Map,d=!1;for(let u of l){let h=u.areaId?this._hass?.areas?.[u.areaId]:null,p=h?.floor_id?this._hass?.floors?.[h.floor_id]:null;p&&(d=!0);let g=p?.floor_id||(u.areaId?"__other_floor__":"__house_floor__");c.has(g)||c.set(g,{floorId:p?.floor_id||null,isHouseBucket:!u.areaId,floorTitle:p?p.name:u.areaId?Ie("group.other_areas",t):Ie("group.house_and_system",t),floorIcon:p?Ll(p):u.areaId?"mdi:home-group":"mdi:robot-outline",areas:new Map});let m=c.get(g),f=u.areaId||"__house__";if(!m.areas.has(f)){let b=h?.icon||"mdi:home-outline";m.areas.set(f,{title:u.areaName||Ie("group.house_and_system",t),icon:u.areaId?b:"mdi:home-group",isHouse:!u.areaId,items:[]})}m.areas.get(f).items.push(u)}return Array.from(c.values()).map(u=>{let h=d?`<div class="floor-heading"><ha-icon icon="${We(u.floorIcon)}"></ha-icon><span>${We(u.floorTitle)}</span></div>`:"",p=Array.from(u.areas.values()).map(g=>`
                <div class="area-group">
                  ${!(d&&u.isHouseBucket&&g.isHouse)?`<div class="group-heading"><ha-icon icon="${We(g.icon)}"></ha-icon><span>${We(g.title)}</span></div>`:""}
                  <div class="auto-grid">
                    ${g.items.map(f=>o(f,!0)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${h}${p}</div>`}).join("")}let s=r;if(this._activeFilter==="running"?s=a.sort((l,c)=>c.runningCount-l.runningCount||c.lastTriggeredMs-l.lastTriggeredMs):this._activeFilter==="disabled"?s=r.filter(l=>!l.isOn).sort((l,c)=>l.name.localeCompare(c.name)):s=[...r].sort((l,c)=>c.runningCount-l.runningCount||c.lastTriggeredMs-l.lastTriggeredMs||l.name.localeCompare(c.name)),s.length===0){let l=this._activeFilter==="running"?"empty.none_running":"empty.none";return`<div class="empty-state">${We(Ie(l,t))}</div>`}return`<div class="auto-grid">${s.map(l=>o(l,!1)).join("")}</div>`}_bindResultEvents(e){this.shadowRoot&&(this.shadowRoot.querySelectorAll(".toggle-pill").forEach(t=>{t.addEventListener("click",n=>{if(n.stopPropagation(),!this._hass)return;let r=t.getAttribute("data-toggle-id"),a=this._hass.states?.[r];if(!r||!a)return;let o=a.state==="on",s=a.attributes?.friendly_name||r;Il("light"),this._hass.callService("automation",o?"turn_off":"turn_on",{entity_id:r}),this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Ie(o?"toast.turned_off":"toast.turned_on",e,{name:s}),duration:3e3},bubbles:!0,composed:!0}))})}),this.shadowRoot.querySelectorAll(".auto-row").forEach(t=>{t.addEventListener("click",()=>{let n=t.getAttribute("data-entity-id");n&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:n},bubbles:!0,composed:!0}))})}))}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=cr(this._config,this._hass),n=this._collectAutomations();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents(t)}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=cr(this._config,this._hass),s=this._collectAutomations(),l=s.reduce((f,b)=>f+b.runningCount,0),c=s.filter(f=>!f.isOn).length,d=this._buildResultsHtml(s,o),u=[{key:"by_area",label:Ie("filter.by_area",o),count:s.length,tone:""},{key:"recent",label:Ie("filter.recent",o),count:s.length,tone:""},{key:"running",label:Ie("filter.running",o),count:l,tone:l>0?"running-active":""},{key:"disabled",label:Ie("filter.disabled",o),count:c,tone:""}];this.shadowRoot.innerHTML=`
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
                          <span>${We(f.label)}</span>
                          <span class="chip-count">${f.count}</span>
                        </button>
                      `).join("")}
                </div>
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                  id="toggle-search"
                  aria-label="${We(Ie("search.toggle",o))}"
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
                        placeholder="${We(Ie("search.placeholder",o))}"
                      />
                      <button type="button" class="search-clear" id="clear-search" aria-label="${We(Ie("search.clear",o))}">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `:""}
            `:""}
        <div class="results-container">${d}</div>
      </div>
    `,this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let h=this.shadowRoot.querySelector(".filter-strip");h&&(e>0&&(h.scrollLeft=e),this._stripOverflowCleanup=Mt(h),e>0&&window.requestAnimationFrame(()=>{h.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-filter")||"recent";this._activeFilter=b,this._writeStorage(Ga,b),this._lastRenderSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-search");p&&p.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let g=this.shadowRoot.getElementById("search-input");if(g){if(n&&(g.focus(),r!==null&&a!==null))try{g.setSelectionRange(r,a)}catch{}g.addEventListener("input",()=>{this._searchQuery=g.value||"",this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}),g.addEventListener("keydown",f=>{f.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let m=this.shadowRoot.getElementById("clear-search");m&&m.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let f=this.shadowRoot.getElementById("search-input");f&&(f.value="",f.focus()),this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents(o)}};customElements.get("mj-automations-card")||customElements.define("mj-automations-card",dr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-automations-card")||window.customCards.push({type:"mj-automations-card",name:"MJ Automations card",description:"Native filterable automations directory with area grouping, active running counter, and last-run times.",preview:!0});var Ya="mj_batteries_card_filter",Xa="mj_batteries_card_sort",Rl=new Set(["all","low","medium","good"]),Pl=new Set(["lowest","area"]),ur={en:{"card.name":"MJ Batteries card","card.description":"Visual battery monitor with health filters, level bars, and lowest-first sorting.","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter bar","filter.all":"All","filter.low":"Low","filter.medium":"Medium","filter.healthy":"Healthy","sort.lowest":"Lowest first","sort.area":"By area","search.toggle":"Search batteries","search.placeholder":"Filter by device or area...","search.clear":"Clear search","state.low":"Low","state.ok":"OK","group.other_areas":"House & system","empty.no_batteries":"No matching batteries found."},da:{"card.name":"MJ Batterikort","card.description":"Visuel batterioversigt med statusfiltre, niveau-bj\xE6lker og laveste-f\xF8rst sortering.","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterlinje","filter.all":"Alle","filter.low":"Lavt","filter.medium":"Mellem","filter.healthy":"OK","sort.lowest":"Laveste f\xF8rst","sort.area":"Efter rum","search.toggle":"S\xF8g i batterier","search.placeholder":"Filtrer efter enhed eller rum...","search.clear":"Ryd s\xF8gning","state.low":"Lavt","state.ok":"OK","group.other_areas":"Hus & system","empty.no_batteries":"Ingen matchende batterier fundet."}};function Dl(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Ol(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Lt(i,e="en"){return(ur[e]||ur.en)[i]??ur.en[i]??i}function It(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function jl(i,e){let t=String(i||"").trim();if(!t)return"";if(e){let r=e.trim().toLowerCase();if(t.toLowerCase().startsWith(r)&&t.length>r.length){let o=t.slice(r.length).replace(/^[\s\-–—·:]+/,"").trim();o&&(t=o.charAt(0).toUpperCase()+o.slice(1))}}return t.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||t}function Hl(i,e){return e?"mdi:battery-alert":i===null?"mdi:battery-check":i<=10?"mdi:battery-alert":i<=20?"mdi:battery-20":i<=30?"mdi:battery-30":i<=40?"mdi:battery-40":i<=50?"mdi:battery-50":i<=60?"mdi:battery-60":i<=70?"mdi:battery-70":i<=80?"mdi:battery-80":i<=90?"mdi:battery-90":"mdi:battery"}var hr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._activeFilter=Yt(Ya,Rl,"all"),this._sortMode=Yt(Xa,Pl,"lowest"),this._searchOpen=!1,this._searchQuery="",this._lastSignature="",this._shellMounted=!1,this._stripResizeObserver=null}connectedCallback(){if(this._shellMounted&&!this._stripResizeObserver){let e=this.shadowRoot?.getElementById("batt-filter-strip");e&&typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(e))}this._hass&&this._render()}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._stripResizeObserver&&(this._stripResizeObserver.disconnect(),this._stripResizeObserver=null)}_writeStorage(e,t){vi(e,t)}static getConfigForm(){return{schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Lt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{low_battery_threshold:20,show_filters:!0}}setConfig(e){this._config={low_battery_threshold:20,show_filters:!0,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastSignature){this._render();return}this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&this._hass&&this._render()},350))}}_collectBatteries(){let e=this._hass;if(!e?.states)return[];let t=Number(this._config.low_battery_threshold??20),n=new Set(this._config.excluded_entities||[]),r=new Set(this._config.excluded_areas||[]),a=new Set(this._config.excluded_labels||[]),o=e.entities||{},s=e.devices||{},l=e.areas||{},c=e.floors||{},d=new Map(Object.values(c).map((p,g)=>[p.floor_id,g])),u=new Map(Object.values(l).map((p,g)=>[p.area_id,g])),h=[];for(let[p,g]of Object.entries(e.states)){let m=p.startsWith("sensor."),f=p.startsWith("binary_sensor.");if(!m&&!f||g?.attributes?.device_class!=="battery"||n.has(p)||!g||g.state==="unknown"||g.state==="unavailable")continue;let b=o[p];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let _=[],y=b?.device_id||null,v=new Set;for(;y&&!v.has(y)&&_.length<6;){v.add(y);let F=s[y];if(!F)break;_.push(F),y=F.parent_device_id||null}let w=_[0]||null,k=_[_.length-1]||w;if(_.some(F=>F.disabled_by!=null))continue;let E=[...Array.isArray(b?.labels)?b.labels:[],..._.flatMap(F=>Array.isArray(F.labels)?F.labels:[])];if(E.some(F=>a.has(F))||E.some(F=>String(F).toLowerCase().includes("vehicle")))continue;let x=_.find(F=>F.area_id)?.area_id||"",C=b?.area_id||x;if(C&&r.has(C))continue;let S=C?l[C]:null,T=S?.name||"",L=S?.floor_id&&d.has(S.floor_id)?d.get(S.floor_id):999,A=C&&u.has(C)?u.get(C):999,I=k?.name_by_user||k?.name||w?.name_by_user||w?.name||"",N=g.attributes?.friendly_name||p,D=jl(I||N,T),R=null,P=!1,B="healthy",X=100,J=100;if(m){let F=Number(g.state);if(Number.isNaN(F))continue;R=Math.max(0,Math.min(100,Math.round(F))),X=R,J=R,R<=t?B="low":R<=Math.max(t+20,40)?B="medium":B="healthy"}else P=g.state==="on",B=P?"low":"healthy",X=P?0:101,J=P?10:100;h.push({entityId:p,name:D,friendlyName:N,areaId:C,areaName:T,floorRank:L,areaRank:A,numericLevel:R,isBinaryLow:P,bucket:B,sortValue:X,barPercent:J,icon:Hl(R,P)})}return h}_renderBatteryCardHtml(e,t){let n=e.numericLevel!==null?`${e.numericLevel}%`:Lt(e.isBinaryLow?"state.low":"state.ok",t);return`
      <button type="button" class="batt-card bucket-${e.bucket}" data-entity-id="${It(e.entityId)}">
        <div class="batt-top">
          <span class="batt-icon">
            <ha-icon icon="${It(e.icon)}"></ha-icon>
          </span>
          <div class="batt-meta">
            <span class="batt-name">${It(e.name)}</span>
            ${e.areaName?`<span class="batt-area">${It(e.areaName)}</span>`:""}
          </div>
          <span class="batt-pct">${It(n)}</span>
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
    `;let t=this.shadowRoot.getElementById("batt-filter-strip");t&&(t.addEventListener("scroll",()=>this._syncStripOverflowFade(),{passive:!0}),typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(t))),this.shadowRoot.querySelectorAll(".filter-chip").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-filter")||"all";a!==this._activeFilter&&(this._activeFilter=a,this._writeStorage(Ya,a),this._lastSignature="",this._render())})}),this.shadowRoot.getElementById("batt-sort-btn")?.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"lowest":"area",this._writeStorage(Xa,this._sortMode),this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-search-toggle")?.addEventListener("click",()=>{this._searchOpen=!this._searchOpen;let r=this.shadowRoot.getElementById("batt-search-input");!this._searchOpen&&this._searchQuery&&(this._searchQuery="",r&&(r.value="")),this._lastSignature="",this._render(),this._searchOpen&&r&&r.focus()});let n=this.shadowRoot.getElementById("batt-search-input");n&&(n.addEventListener("input",()=>{this._searchQuery=n.value,this._lastSignature="",this._render()}),n.addEventListener("keydown",r=>{r.key==="Escape"&&(this._searchQuery="",n.value="",this._searchOpen=!1,this._lastSignature="",this._render())})),this.shadowRoot.getElementById("batt-search-clear")?.addEventListener("click",()=>{let r=this.shadowRoot.getElementById("batt-search-input");this._searchQuery?(this._searchQuery="",r&&(r.value="",r.focus())):this._searchOpen=!1,this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-results")?.addEventListener("click",r=>{let o=r.target?.closest?.(".batt-card")?.getAttribute("data-entity-id");o&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:o},bubbles:!0,composed:!0}))})}_render(){if(!this.shadowRoot||!this._hass)return;this._ensureShell();let e=Ol(this._config,this._hass),t=this._collectBatteries(),n=[e,this._config.show_filters!==!1?1:0,this._activeFilter,this._sortMode,this._searchOpen?1:0,this._searchQuery,t.map(h=>`${h.entityId}:${h.sortValue}:${h.bucket}`).join("|")].join("#");if(n===this._lastSignature)return;this._lastSignature=n;let r={all:t.length,low:t.filter(h=>h.bucket==="low").length,medium:t.filter(h=>h.bucket==="medium").length,healthy:t.filter(h=>h.bucket==="healthy").length},a=this._config.show_filters!==!1,o=this.shadowRoot.getElementById("batt-toolbar");if(o&&(o.hidden=!a),a){this.shadowRoot.querySelectorAll(".filter-chip").forEach(m=>{let f=m.getAttribute("data-filter")||"all";m.classList.toggle("active",this._activeFilter===f);let b=m.querySelector(".chip-label"),_=m.querySelector(".chip-count");b&&(b.textContent=Lt(`filter.${f}`,e)),_&&(_.textContent=String(r[f]??0))});let h=this.shadowRoot.getElementById("batt-sort-icon"),p=this.shadowRoot.getElementById("batt-sort-label");h&&h.setAttribute("icon",this._sortMode==="area"?"mdi:floor-plan":"mdi:sort-ascending"),p&&(p.textContent=Lt(this._sortMode==="area"?"sort.area":"sort.lowest",e));let g=this.shadowRoot.getElementById("batt-search-toggle");g&&(g.classList.toggle("active",!!(this._searchOpen||this._searchQuery)),g.setAttribute("aria-label",Lt("search.toggle",e)))}let s=this.shadowRoot.getElementById("batt-search-bar");if(s){s.hidden=!(a&&this._searchOpen);let h=this.shadowRoot.getElementById("batt-search-input");h&&(h.setAttribute("placeholder",Lt("search.placeholder",e)),h.value!==this._searchQuery&&(h.value=this._searchQuery));let p=this.shadowRoot.getElementById("batt-search-clear");p&&p.setAttribute("aria-label",Lt("search.clear",e))}let l=this._searchQuery.trim().toLowerCase(),c=t.filter(h=>this._activeFilter!=="all"&&h.bucket!==this._activeFilter?!1:l?h.name.toLowerCase().includes(l)||h.areaName.toLowerCase().includes(l)||h.friendlyName.toLowerCase().includes(l):!0),d="";if(c.length===0)d=`<div class="empty-state">${It(Lt("empty.no_batteries",e))}</div>`;else if(this._sortMode==="area"){let h=[...c].sort((m,f)=>m.floorRank-f.floorRank||m.areaRank-f.areaRank||m.sortValue-f.sortValue||m.name.localeCompare(f.name)),p=new Map,g=!1;for(let m of h){let f=m.areaId?this._hass?.areas?.[m.areaId]:null,b=f?.floor_id?this._hass?.floors?.[f.floor_id]:null;b&&(g=!0);let _=b?.floor_id||"__other_floor__";p.has(_)||p.set(_,{floorId:b?.floor_id||null,floorTitle:b?.name||Lt("group.other_areas",e),floorIcon:b?Dl(b):"mdi:home-group",areas:new Map});let y=p.get(_),v=m.areaId||"__other__";if(!y.areas.has(v)){let w=f?.icon||"mdi:home-outline";y.areas.set(v,{title:m.areaName||Lt("group.other_areas",e),icon:m.areaId?w:"mdi:home-group",isUnassigned:!m.areaId,items:[]})}y.areas.get(v).items.push(m)}d=Array.from(p.values()).map(m=>{let f=g?`<div class="floor-heading"><ha-icon icon="${It(m.floorIcon)}"></ha-icon><span>${It(m.floorTitle)}</span></div>`:"",b=Array.from(m.areas.values()).map(_=>`
                <div class="area-group">
                  ${!(g&&!m.floorId&&_.isUnassigned&&m.areas.size===1)?`<div class="group-heading"><ha-icon icon="${It(_.icon)}"></ha-icon><span>${It(_.title)}</span></div>`:""}
                  <div class="batt-grid">
                    ${_.items.map(v=>this._renderBatteryCardHtml(v,e)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${f}${b}</div>`}).join("")}else d=`
        <div class="batt-grid">
          ${[...c].sort((p,g)=>p.sortValue-g.sortValue||p.name.localeCompare(g.name)).map(p=>this._renderBatteryCardHtml(p,e)).join("")}
        </div>
      `;let u=this.shadowRoot.getElementById("batt-results");u&&(u.innerHTML=d),window.requestAnimationFrame(()=>this._syncStripOverflowFade())}getCardSize(){return 6}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-batteries-card")||customElements.define("mj-batteries-card",hr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-batteries-card")||window.customCards.push({type:"mj-batteries-card",name:"MJ Batteries card",description:"Visual battery monitor with health filters, level bars, and lowest-first sorting.",preview:!1});var pr={en:{"card.name":"MJ Cover card","card.description":"Native tile-style cover card with stateless (RTS) and My position support.","action.open":"Open","action.my":"My","action.stop":"Stop","action.close":"Close","state.open":"Open","state.closed":"Closed","state.opening":"Opening","state.closing":"Closing","state.unavailable":"Unavailable","state.unknown":"Unknown","editor.entity":"Cover entity","editor.name":"Name (optional)","editor.my_position_entity":"Favorite position button (optional)"},da:{"card.name":"MJ Gardinkort","card.description":"Gardinkort i native tile-stil med underst\xF8ttelse for RTS og favoritposition.","action.open":"Op","action.my":"My","action.stop":"Stop","action.close":"Ned","state.open":"\xC5ben","state.closed":"Lukket","state.opening":"\xC5bner","state.closing":"Lukker","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","editor.entity":"Gardin-entitet","editor.name":"Navn (valgfrit)","editor.my_position_entity":"Favoritposition-knap (valgfrit)"}};function Fl(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function wi(i,e="en"){return(pr[e]||pr.en)[i]??pr.en[i]??i}function xi(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Bl(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}var mr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature=""}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"cover"}}},{name:"name",selector:{text:{}}},{name:"my_position_entity",selector:{entity:{domain:"button"}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return wi(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("cover."))||"",name:"",my_position_entity:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-cover-card");this._config={name:"",my_position_entity:"",...e},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let t=this._collectSnapshot(),n=this._computeSignature(t);n!==this._lastRenderSignature&&(this._lastRenderSignature=n,this._render(t))}getCardSize(){return 2}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=Fl(t,e),r=e?.states?.[t.entity]||null,a=r?.attributes||{},o=a.assumed_state===!0,l=!!(Number(a.supported_features||0)&8),c=!!(t.my_position_entity&&e?.states?.[t.my_position_entity]&&e?.entities?.[t.my_position_entity]?.hidden_by==null&&e?.entities?.[t.my_position_entity]?.disabled_by==null),d=t.name||a.friendly_name||t.entity,u=a.icon||(!o&&r?.state==="open"?"mdi:blinds-open":"mdi:blinds"),h="";if(!o&&r){let g=`state.${r.state}`,m=wi(g,n),f=a.current_position;f!=null&&!Number.isNaN(Number(f))?h=`${m} \xB7 ${Math.round(Number(f))}%`:h=m}let p=!o&&r?.state==="open";return{language:n,displayName:d,icon:u,subtitle:h,isAssumedState:o,isVisuallyOpen:p,supportsStop:l,hasMyButton:c}}_computeSignature(e=null){let t=e||this._collectSnapshot();return`${t.language}|${t.displayName}|${t.icon}|${t.subtitle}|${t.isAssumedState}|${t.isVisuallyOpen}|${t.supportsStop}|${t.hasMyButton}`}_render(e=null){if(!this.shadowRoot)return;let t=e||this._collectSnapshot(),n=[{action:"open",icon:"mdi:arrow-up",label:wi("action.open",t.language)}];t.hasMyButton&&n.push({action:"my",icon:"mdi:star-outline",label:wi("action.my",t.language)}),t.supportsStop&&n.push({action:"stop",icon:"mdi:stop",label:wi("action.stop",t.language)}),n.push({action:"close",icon:"mdi:arrow-down",label:wi("action.close",t.language)});let r=t.isVisuallyOpen?"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)":"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",a=t.isVisuallyOpen?"var(--info-color, #03a9f4)":"var(--primary-text-color)";this.shadowRoot.innerHTML=`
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
            <ha-icon icon="${xi(t.icon)}"></ha-icon>
          </span>
          <div class="text-col">
            <span class="cover-name">${xi(t.displayName)}</span>
            ${t.subtitle?`<span class="cover-state">${xi(t.subtitle)}</span>`:""}
          </div>
        </div>
        <div class="controls-bar" style="--cover-control-count: ${n.length};">
          ${n.map(s=>`
                <button type="button" class="ctrl-btn" data-cover-action="${s.action}" aria-label="${xi(s.label)}" title="${xi(s.label)}">
                  <ha-icon icon="${s.icon}"></ha-icon>
                  <span class="ctrl-label">${xi(s.label)}</span>
                </button>
              `).join("")}
        </div>
      </ha-card>
    `;let o=this.shadowRoot.getElementById("cover-header");if(o){let s=()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))};o.addEventListener("click",s),o.addEventListener("keydown",l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),s())})}this.shadowRoot.querySelectorAll(".ctrl-btn").forEach(s=>{s.addEventListener("click",l=>{if(l.stopPropagation(),!this._hass)return;let c=s.getAttribute("data-cover-action");Bl("light"),c==="open"?this._hass.callService("cover","open_cover",{entity_id:this._config.entity}):c==="close"?this._hass.callService("cover","close_cover",{entity_id:this._config.entity}):c==="stop"?this._hass.callService("cover","stop_cover",{entity_id:this._config.entity}):c==="my"&&this._config.my_position_entity&&this._hass.callService("button","press",{entity_id:this._config.my_position_entity})})})}};customElements.get("mj-cover-card")||customElements.define("mj-cover-card",mr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-cover-card")||window.customCards.push({type:"mj-cover-card",name:"MJ Cover card",description:"Native tile-style cover card with stateless (RTS) and optional My position button support.",preview:!0});var Hi=new Set(["danish_energy_prices","energidataservice","nordpool","tibber","stromligning","epex_spot","entsoe","frank_energie","amber_electric"]),zl=new Set(["low","medium","high","extreme"]);function Ja(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function Qa(i,e){if(!e)return null;let t=Ja(i,e);return t.length>0?t[t.length-1].id:e}function Za(i,e,t={},n=!1){if(!e||!i?.states?.[e])return!1;let r=new Set(t?.exclusions?.entities||t?.excluded_entities||[]),a=new Set(t?.exclusions?.devices||t?.excluded_devices||[]),o=new Set(t?.exclusions?.labels||t?.excluded_labels||[]);if(r.has(e))return!1;let s=i.entities?.[e];if(s&&(s.hidden===!0||s.hidden_by!=null||s.disabled_by!=null||!n&&(s.entity_category==="diagnostic"||s.entity_category==="config")))return!1;let l=Ja(i,s?.device_id);return!(l.some(c=>c.disabled_by!=null)||l.some(c=>a.has(c.id))||o.size>0&&[...Array.isArray(s?.labels)?s.labels:[],...l.flatMap(d=>Array.isArray(d.labels)?d.labels:[])].some(d=>o.has(d)))}function ki(i){if(!Array.isArray(i)||i.length===0)return!1;let e=i.find(r=>r&&typeof r=="object");if(!e)return!1;let t=e.hour!==void 0||e.start!==void 0||e.startsAt!==void 0||e.starts_at!==void 0||e.start_time!==void 0||e.time!==void 0,n=e.price!==void 0||e.value!==void 0||e.total!==void 0||e.price_per_kwh!==void 0;return t&&n}function eo(i){return!Array.isArray(i)||i.length<12?!1:i.slice(0,6).every(e=>{let t=Number(e);return e!==null&&e!==""&&!Number.isNaN(t)&&Number.isFinite(t)})}function gr(i){let e=i?.attributes;if(!e||typeof e!="object")return!1;if(ki(e.raw_today)||eo(e.today)||ki(e.prices)||ki(e.data))return!0;if(Array.isArray(e.raw_today)||Array.isArray(e.today)){let t=String(e.unit_of_measurement||"").toLowerCase();return t.includes("/kwh")||t.includes("/mwh")}return!1}function Vl(i,e){if(!e.startsWith("sensor."))return 0;let t=i?.states?.[e];if(!t)return 0;let n=t.attributes||{},r=i.entities?.[e],a=String(r?.platform||"").toLowerCase(),o=String(r?.translation_key||"").toLowerCase(),s=e.toLowerCase(),l=String(n.unit_of_measurement||"").toLowerCase();if(String(n.device_class||"").toLowerCase()==="enum")return 0;let d=`${o} ${s}`;if(/(lowest|highest|remaining_min|today_min|today_max|tomorrow_min|tomorrow_max|cheapest_window|best_window|price_level|average_price|mean_price|tomorrow_)/.test(d))return 0;let u=0;ki(n.raw_today)?u+=55:eo(n.today)?u+=45:ki(n.prices)||ki(n.data)?u+=40:(Array.isArray(n.raw_today)||Array.isArray(n.today))&&(Hi.has(a)||l.includes("/kwh")||l.includes("/mwh"))&&(u+=25),Hi.has(a)&&(u+=30),(l.includes("/kwh")||l.includes("/mwh"))&&(u+=15),/(current_price|electricity_price|energy_price|spot_price|elpris|energi_data_service|nordpool|stromligning|tibber|epex)/.test(d)&&(u+=15);let h=Number(t.state);return t.state!=="unavailable"&&t.state!=="unknown"&&t.state!==""&&!Number.isNaN(h)&&Number.isFinite(h)&&(u+=10),r?.device_id&&(u+=5),u}function fr(i,e,t={}){let n={deviceId:null,priceLevelEntity:null,todayLowestEntity:null,todayHighestEntity:null,remainingLowestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null}};if(!i?.states||!i?.entities||!e)return n;let a=i.entities[e]?.device_id||null;if(!a)return n;let o=Qa(i,a),s={...n,deviceId:a,thresholds:{low:null,medium:null,high:null}};for(let[l,c]of Object.entries(i.entities)){if(l===e||!c?.device_id||!(c.device_id===a||Qa(i,c.device_id)===o))continue;let u=l.startsWith("number.")||l.startsWith("input_number.");if(!Za(i,l,t,u))continue;let h=i.states[l],p=h?.attributes||{},g=String(h?.state||"").toLowerCase(),m=String(p.device_class||"").toLowerCase(),f=String(c.translation_key||"").toLowerCase(),b=l.toLowerCase(),_=String(p.friendly_name||"").toLowerCase(),y=`${f} ${b} ${_}`;if(u){if(!(/(threshold|limit|grænse|tærskel|price|pris)/.test(y)||String(p.unit_of_measurement||"").toLowerCase().includes("/kwh")))continue;!s.thresholds.low&&/(^|[^a-z])(low|cheap|lav|billig)([^a-z]|$)/.test(y)?s.thresholds.low=l:!s.thresholds.medium&&/(^|[^a-z])(medium|mid|normal|mellem)([^a-z]|$)/.test(y)?s.thresholds.medium=l:!s.thresholds.high&&/(^|[^a-z])(high|expensive|høj|dyr)([^a-z]|$)/.test(y)&&(s.thresholds.high=l);continue}if(l.startsWith("binary_sensor.")){(p.is_active_now!==void 0||p.duration_hours!==void 0||/(in_cheapest_window|cheapest_window|best_window|billigste_vindue)/.test(y))&&!s.inCheapestWindowEntity&&(s.inCheapestWindowEntity=l);continue}if(!l.startsWith("sensor."))continue;if(!s.priceLevelEntity&&(m==="enum"&&/(price_level|level|niveau|tier)/.test(y)||p.low_threshold!==void 0&&p.high_threshold!==void 0||m==="enum"&&zl.has(g))){s.priceLevelEntity=l;continue}if(!s.cheapestWindowEntity&&(p.average_price!==void 0&&p.duration_hours!==void 0||/(cheapest_window|best_window|billigste_vindue)/.test(y))){s.cheapestWindowEntity=l;continue}let k=/(remaining|rest|tilbage)/.test(y),E=/(tomorrow|i_morgen|imorgen)/.test(y),x=/(today|i_dag|idag)/.test(y),C=/(?:^|[\s_-])(lowest|min|lavest|billigst)(?:$|[\s_-])/.test(y),S=/(?:^|[\s_-])(highest|max|højest|dyrest)(?:$|[\s_-])/.test(y);k&&C&&!E&&!s.remainingLowestEntity?s.remainingLowestEntity=l:E&&C&&!s.tomorrowLowestEntity?s.tomorrowLowestEntity=l:E&&S&&!s.tomorrowHighestEntity?s.tomorrowHighestEntity=l:x&&C&&!k&&!E&&!s.todayLowestEntity?s.todayLowestEntity=l:x&&S&&!E&&!s.todayHighestEntity&&(s.todayHighestEntity=l)}return s}function Xt(i,e,t){return e&&i?.states?.[e]?e:t&&i?.states?.[t]?t:null}function Nt(i,e={}){let t=e?.energy||{},n=Array.isArray(t.related_entities)?t.related_entities.filter(y=>!!(y&&i?.states?.[y])):[];if(!i?.states)return{priceEntity:null,deviceId:null,hasPriceSeries:!1,priceLevelEntity:null,remainingLowestEntity:null,todayLowestEntity:null,todayHighestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null},thresholdItems:[],relatedEntities:n};let r=null;if(t.price_entity&&i.states[t.price_entity])r=t.price_entity;else{let y=0,v=null;for(let w of Object.keys(i.states)){if(!w.startsWith("sensor.")||!Za(i,w,e,!1))continue;let k=Vl(i,w);(k>y||k===y&&k>0&&v&&w.localeCompare(v)<0)&&(y=k,v=w)}y>=35&&(r=v)}let a=fr(i,r,e),o=r?i.states[r]:null,s=gr(o),l=Xt(i,t.price_level_entity,a.priceLevelEntity),c=Xt(i,t.remaining_lowest_entity,a.remainingLowestEntity),d=Xt(i,t.today_lowest_entity,a.todayLowestEntity),u=Xt(i,t.today_highest_entity,a.todayHighestEntity),h=Xt(i,t.tomorrow_lowest_entity,a.tomorrowLowestEntity),p=Xt(i,t.tomorrow_highest_entity,a.tomorrowHighestEntity),g=Xt(i,t.cheapest_window_entity,a.cheapestWindowEntity),m=Xt(i,t.in_cheapest_window_entity,a.inCheapestWindowEntity),f=Array.isArray(t.threshold_entities)?t.threshold_entities.filter(y=>{let v=typeof y=="string"?y:y?.entity;return!!(v&&i.states[v])}):[],b=f;b.length===0&&(b=[],a.thresholds.low&&i.states[a.thresholds.low]&&b.push({entity:a.thresholds.low,tier:"low",color:"green"}),a.thresholds.medium&&i.states[a.thresholds.medium]&&b.push({entity:a.thresholds.medium,tier:"medium",color:"amber"}),a.thresholds.high&&i.states[a.thresholds.high]&&b.push({entity:a.thresholds.high,tier:"high",color:"red"}));let _={...a.thresholds};if(f.length>0)for(let y of f)y&&typeof y=="object"&&y.entity&&(y.tier==="low"?_.low=y.entity:y.tier==="medium"?_.medium=y.entity:y.tier==="high"&&(_.high=y.entity));return{priceEntity:r,deviceId:a.deviceId,hasPriceSeries:s,priceLevelEntity:l,remainingLowestEntity:c,todayLowestEntity:d,todayHighestEntity:u,tomorrowLowestEntity:h,tomorrowHighestEntity:p,cheapestWindowEntity:g,inCheapestWindowEntity:m,thresholds:_,thresholdItems:b,relatedEntities:n}}var to=15,io="ignore_unavailable",ql=/(?:^|[\s_.-])(tomorrow|next[\s_-]?day|i[\s_-]?morgen|imorgen|morgendag\w*|morgenens)(?:$|[\s_.-])/i;function Ul(i,e){if(!e||!i)return null;let t=new Set,n=e,r=e,a=0;for(;n&&!t.has(n)&&a<6;){t.add(n);let o=i[n];if(!o)break;r=o.id||n,n=o.parent_device_id||null,a+=1}return r}function _t(i={}){let e=i?.unavailable_min_minutes;if(e==null||e==="")return to*60*1e3;let t=Number(e);return!Number.isFinite(t)||t<=0?0:Math.round(t*60*1e3)}function bt(i,e,t=Date.now()){if(!e||e<=0)return{isEligible:!0,expiresAtMs:null};let n=i?.last_changed;if(!n)return{isEligible:!0,expiresAtMs:null};let r=Date.parse(n);if(Number.isNaN(r))return{isEligible:!0,expiresAtMs:null};let a=r+e;return t>=a?{isEligible:!0,expiresAtMs:null}:{isEligible:!1,expiresAtMs:a}}function yt(i,e=null){let t=i?.vehicles||{},n=Array.isArray(t.items)?t.items:[],r=new Set,a=new Set,o=new Set;if(e?.vehicleDeviceIdSet)for(let p of e.vehicleDeviceIdSet)typeof p=="string"&&p.trim()&&r.add(p.trim());for(let p of n){typeof p?.device_id=="string"&&p.device_id.trim()&&r.add(p.device_id.trim()),typeof p?.device_name=="string"&&p.device_name.trim()&&a.add(p.device_name.trim());for(let g of Object.values(p?.entities||{}))typeof g=="string"&&g.includes(".")&&o.add(g)}let s=t.label,l=s===null||s===""?"":String(s||"vehicle").trim(),c=i?.system?.ignore_unavailable_label,d=c===null||c===""?"":String(c||io).trim(),u=i?.system?.unavailable_min_minutes,h=u==null||u===""?to:Math.max(0,Number(u)||0);return{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,unavailable_min_minutes:h,ignore_vehicle_unavailable:i?.system?.ignore_vehicle_unavailable!==!1,ignore_expected_unavailable:i?.system?.ignore_expected_unavailable!==!1,ignore_unavailable_label:d,unavailable_excluded_entities:i?.system?.unavailable_excluded_entities||[],unavailable_excluded_devices:i?.system?.unavailable_excluded_devices||[],unavailable_excluded_labels:i?.system?.unavailable_excluded_labels||[],vehicle_label:l,vehicle_device_ids:Array.from(r),vehicle_device_names:Array.from(a),vehicle_entities:Array.from(o),excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}function Si(i,e=null){let t=yt(i,e);return{unavailable_min_minutes:t.unavailable_min_minutes,ignore_vehicle_unavailable:t.ignore_vehicle_unavailable,ignore_expected_unavailable:t.ignore_expected_unavailable,ignore_unavailable_label:t.ignore_unavailable_label,unavailable_excluded_entities:t.unavailable_excluded_entities,unavailable_excluded_devices:t.unavailable_excluded_devices,unavailable_excluded_labels:t.unavailable_excluded_labels,vehicle_label:t.vehicle_label,vehicle_device_ids:t.vehicle_device_ids,vehicle_device_names:t.vehicle_device_names,vehicle_entities:t.vehicle_entities}}function _r(i={}){let e=i?.ignore_vehicle_unavailable!==!1,t=i?.vehicle_label!==void 0?i.vehicle_label:"vehicle",n=String(t||"").trim().toLowerCase(),r=new Set((Array.isArray(i?.vehicle_device_ids)?i.vehicle_device_ids:[]).map(s=>String(s||"").trim()).filter(Boolean)),a=new Set((Array.isArray(i?.vehicle_device_names)?i.vehicle_device_names:[]).map(s=>String(s||"").trim().toLowerCase()).filter(Boolean)),o=new Set((Array.isArray(i?.vehicle_entities)?i.vehicle_entities:[]).map(s=>String(s||"").trim()).filter(Boolean));return{shouldIgnoreVehicleUnavailable:e,normalizedVehicleLabel:n,vehicleDeviceIds:r,vehicleDeviceNames:a,vehicleEntities:o}}function Wl(i,e){if(!e?.shouldIgnoreVehicleUnavailable||!Array.isArray(i))return!1;for(let t of i)if(t){if(t.id&&e.vehicleDeviceIds.has(t.id))return!0;if(e.vehicleDeviceNames.size>0){let n=String(t.name||"").trim().toLowerCase(),r=String(t.name_by_user||"").trim().toLowerCase();if(n&&e.vehicleDeviceNames.has(n)||r&&e.vehicleDeviceNames.has(r))return!0}if(e.normalizedVehicleLabel&&Array.isArray(t.labels)){for(let n of t.labels)if(String(n||"").trim().toLowerCase()===e.normalizedVehicleLabel)return!0}}return!1}function br(i,e,t,n){if(!n?.shouldIgnoreVehicleUnavailable)return!1;if(i&&n.vehicleEntities.has(i))return!0;if(n.normalizedVehicleLabel&&Array.isArray(e?.labels)){for(let r of e.labels)if(String(r||"").trim().toLowerCase()===n.normalizedVehicleLabel)return!0}return Wl(t,n)}function vt(i,e={}){let t=_r(e),n=e?.ignore_expected_unavailable!==!1,r=new Set((Array.isArray(e?.unavailable_excluded_entities)?e.unavailable_excluded_entities:[]).map(d=>String(d||"").trim()).filter(Boolean)),a=new Set((Array.isArray(e?.unavailable_excluded_devices)?e.unavailable_excluded_devices:[]).map(d=>String(d||"").trim()).filter(Boolean)),o=new Set((Array.isArray(e?.unavailable_excluded_labels)?e.unavailable_excluded_labels:[]).map(d=>String(d||"").trim().toLowerCase()).filter(Boolean)),s=e?.ignore_unavailable_label!==void 0?e.ignore_unavailable_label:io,l=String(s||"").trim().toLowerCase();l&&o.add(l);let c=new Set;if(n&&i?.states){let d=i.entities||{},u=i.devices||{};for(let[h,p]of Object.entries(i.states)){if(!h.startsWith("sensor."))continue;let g=d[h],m=g?.device_id;if(!m)continue;let f=String(g?.platform||"").toLowerCase();if(Hi.has(f)||gr(p)){let b=Ul(u,m);b&&c.add(b)}}}return{vehicleMatcher:t,shouldIgnoreExpectedUnavailable:n,unavailableExcludedEntities:r,unavailableExcludedDevices:a,unavailableExcludedLabels:o,energyPriceRootDeviceIds:c}}function Kl(i,e,t,n,r){if(!r?.shouldIgnoreExpectedUnavailable||!i||!i.startsWith("sensor.")&&!i.startsWith("binary_sensor."))return!1;let a=t?.attributes||{},o=String(e?.translation_key||""),s=String(a.friendly_name||""),l=`${o} ${i} ${s}`;if(!ql.test(l))return!1;let c=String(e?.platform||"").toLowerCase();if(Hi.has(c)||r.energyPriceRootDeviceIds.size>0&&Array.isArray(n)&&n.some(u=>u?.id&&r.energyPriceRootDeviceIds.has(u.id)))return!0;let d=String(a.unit_of_measurement||"").toLowerCase();return!!(d.includes("/kwh")||d.includes("/mwh"))}function wt(i,e,t,n,r){if(!r)return!1;if(i&&r.unavailableExcludedEntities.has(i)||r.unavailableExcludedDevices.size>0&&Array.isArray(n)&&n.some(a=>a?.id&&r.unavailableExcludedDevices.has(a.id)))return!0;if(r.unavailableExcludedLabels.size>0){let a=[...Array.isArray(e?.labels)?e.labels:[],...Array.isArray(n)?n.flatMap(o=>Array.isArray(o?.labels)?o.labels:[]):[]];for(let o of a)if(r.unavailableExcludedLabels.has(String(o||"").trim().toLowerCase()))return!0}return br(i,e,n,r.vehicleMatcher)?!0:Kl(i,e,t,n,r)}var yr={en:{"card.default_title":"Devices","card.description":"Human-friendly native-look device list with battery, update, and health indicators.","filter.all":"All","filter.battery":"Battery","filter.attention":"Attention","status.update_available":"Update","status.offline":"Offline","status.unavailable":"Unavailable","status.low_battery":"Low battery","empty.no_devices":"No devices found","empty.no_matches":"No devices match this filter","section.unassigned":"Other devices","section.other_areas":"Other areas","search.placeholder":"Search devices...","search.toggle":"Search devices","search.clear":"Clear search","editor.title":"Title","editor.area_id":"Area (optional)","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter pills","editor.show_manufacturer":"Show model subtitle","editor.show_unassigned":"Show unassigned devices","editor.compact":"Compact rows"},da:{"card.default_title":"Enheder","card.description":"Overskuelig enhedsliste i native stil med batteri-, opdaterings- og statusindikatorer.","filter.all":"Alle","filter.battery":"Batteri","filter.attention":"Opm\xE6rksomhed","status.update_available":"Opdatering","status.offline":"Offline","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","empty.no_devices":"Ingen enheder fundet","empty.no_matches":"Ingen enheder matcher filteret","section.unassigned":"\xD8vrige enheder","section.other_areas":"\xD8vrige omr\xE5der","search.placeholder":"S\xF8g i enheder...","search.toggle":"S\xF8g i enheder","search.clear":"Ryd s\xF8gning","editor.title":"Titel","editor.area_id":"Omr\xE5de (valgfrit)","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterknapper","editor.show_manufacturer":"Vis model som undertitel","editor.show_unassigned":"Vis enheder uden omr\xE5de","editor.compact":"Kompakte r\xE6kker"}},Gl=[["light","mdi:lightbulb-outline"],["climate","mdi:thermostat"],["cover","mdi:blinds-horizontal"],["fan","mdi:air-purifier"],["media_player","mdi:speaker"],["camera","mdi:cctv"],["lock","mdi:lock-outline"],["siren","mdi:bullhorn-outline"],["switch","mdi:toggle-switch-outline"],["binary_sensor","mdi:motion-sensor"],["sensor","mdi:gauge"],["button","mdi:gesture-tap-button"],["update","mdi:package-up"]];function Yl(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function vr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function nt(i,e="en"){return(yr[e]||yr.en)[i]??yr.en[i]??i}function Pe(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Xl(i,e){if(e)return"mdi:battery-alert";if(i===null||Number.isNaN(i))return"mdi:battery";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return t===100?"mdi:battery":`mdi:battery-${t}`}function Ql(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Jl(i){Ql("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",i);let e=new Event("location-changed",{bubbles:!0,composed:!0});window.dispatchEvent(e)}var wr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter="all",this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this._stripOverflowCleanup=null,this._hasPrunedAreaStorage=!1}connectedCallback(){this._hass&&this._config&&(this._lastRenderSignature="",this._render())}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{if(this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass){let n=this._computeRenderSignature();n!==this._lastRenderSignature&&(this._lastRenderSignature=n,this._render())}},t)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"area_id",selector:{area:{}}},{type:"grid",name:"",schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}},{name:"show_manufacturer",selector:{boolean:{}}},{name:"show_unassigned",selector:{boolean:{}}},{name:"compact",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return nt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"",low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1}}setConfig(e){this._config={title:"",area_id:null,low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],compact:!1,...e||{}},this._activeFilter=this._loadSavedFilter(),this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeRenderSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeRenderSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 4}getGridOptions(){return{columns:12,min_columns:6}}_storageKey(){return`mj_devices_card:${this._config?.area_id||"all_areas"}:filter`}_loadSavedFilter(){try{let e=window.localStorage?.getItem(this._storageKey());if(e==="all"||e==="battery"||e==="attention")return e}catch{}return"all"}_saveFilter(e){try{window.localStorage?.setItem(this._storageKey(),e)}catch{}}_collectDeviceRecords(){let e=this._hass;if(!e?.devices)return[];let t=new Set(this._config.excluded_devices||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=this._config.area_id||null,o=Number(this._config.low_battery_threshold??20),s=_t(this._config),l=Date.now(),c=vt(e,this._config),d=0,u=e.devices||{},h=b=>{let _=[],y=new Set,v=b||null,w=0;for(;v&&!y.has(v)&&w<6;){y.add(v);let k=u[v];if(!k)break;_.push(k),v=k.parent_device_id||null,w+=1}return _},p=b=>{for(let _ of h(b))if(_.area_id)return _.area_id;return null},g=(b,_=new Set,y=0)=>{if(!b||_.has(b)||y>=6)return b;_.add(b);let v=u[b];if(!v?.parent_device_id)return b;let w=p(v.parent_device_id);return!v.area_id||v.area_id===w?g(v.parent_device_id,_,y+1):b},m=new Map;for(let[b,_]of Object.entries(e.entities||{})){let y=_?.device_id;if(!y||_.hidden===!0||_.hidden_by!=null||_.disabled_by!=null||!e.states?.[b])continue;let v=g(y);m.has(v)||m.set(v,[]),m.get(v).push({entityId:b,entityEntry:_,stateObj:e.states[b]})}let f=[];for(let b of Object.values(u)){if(!b)continue;if(b.parent_device_id){let R=p(b.parent_device_id);if(!b.area_id||b.area_id===R)continue}let _=h(b.id);if(_.some(R=>R.disabled_by!=null||t.has(R.id))||r.size>0&&_.flatMap(P=>Array.isArray(P.labels)?P.labels:[]).some(P=>r.has(P)))continue;let y=p(b.id);if(a){if(y!==a)continue}else if(y&&n.has(y)||!y&&!this._config.show_unassigned)continue;let v=m.get(b.id)||[];if(v.length===0)continue;let w=null,k=null,E=!1,x=!1,C=!1,S=!1,T=!1,L=new Set;for(let{entityId:R,entityEntry:P,stateObj:B}of v){let X=R.split(".")[0];L.add(X);let J=B?.state,F=B?.attributes?.device_class,ee=R.toLowerCase();if(J==="unavailable"&&!wt(R,P,B,_,c)){let j=bt(B,s,l);j.isEligible?T=!0:j.expiresAtMs&&(d===0||j.expiresAtMs<d)&&(d=j.expiresAtMs)}if(X==="sensor"&&F==="battery"){x=!0;let j=String(J??"").trim(),z=j!==""?Number(j):Number.NaN;if(!Number.isNaN(z)){let Y=Math.round(z);(w===null||Y<w)&&(w=Y,k=`${w}%`),z<=o&&(E=!0)}}else X==="binary_sensor"&&F==="battery"&&(x=!0,J==="on"&&(E=!0));X==="update"&&J==="on"&&(C=!0),(X==="binary_sensor"&&(F==="connectivity"||ee.endsWith("_online"))&&J==="off"||X==="sensor"&&ee.endsWith("_node_status")&&(J==="dead"||J==="unavailable"))&&(S=!0)}let A="mdi:devices";for(let[R,P]of Gl)if(L.has(R)){A=P;break}let I=b.name_by_user||b.name||b.id,N=[];if(this._config.show_manufacturer){let R=b.model||b.manufacturer||"";R&&R.toLowerCase()!==I.toLowerCase()&&N.push(R)}let D=E||C||S||T;f.push({id:b.id,name:I,subtitle:N.join(" \xB7 "),areaId:y,areaName:y&&e.areas?.[y]?.name||"",icon:A,hasBattery:x,batteryPercentage:w,batteryText:k,isLowBattery:E,hasPendingUpdate:C,isOffline:S,hasUnavailable:T,needsAttention:D})}return this._syncUnavailableExpiryTimer(d),f.sort((b,_)=>b.needsAttention!==_.needsAttention?b.needsAttention?-1:1:b.name.localeCompare(_.name))}_computeRenderSignature(){let e=vr(this._config,this._hass),n=this._collectDeviceRecords().map(r=>`${r.id}:${r.batteryText||""}:${r.isLowBattery?1:0}:${r.hasPendingUpdate?1:0}:${r.isOffline?1:0}:${r.hasUnavailable?1:0}`).join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_groupRecordsByFloorAndArea(e,t){if(this._config.area_id)return[{floorTitle:null,floorIcon:null,areaGroups:[{groupTitle:null,areaId:this._config.area_id,items:e}]}];let n=Object.values(this._hass?.areas||{}),r=Object.values(this._hass?.floors||{}),a=new Map,o=[];for(let u of e)u.areaId&&this._hass?.areas?.[u.areaId]?(a.has(u.areaId)||a.set(u.areaId,[]),a.get(u.areaId).push(u)):o.push(u);let s=new Set,l=[];for(let u of r){let h=[];for(let p of n)if(p.floor_id===u.floor_id&&!s.has(p.area_id)){s.add(p.area_id);let g=a.get(p.area_id);g&&g.length>0&&h.push({groupTitle:p.name,groupIcon:p.icon||"mdi:home-outline",areaId:p.area_id,items:g})}h.length>0&&l.push({floorTitle:u.name,floorIcon:Yl(u),areaGroups:h})}let c=[];for(let u of n)if(!s.has(u.area_id)){s.add(u.area_id);let h=a.get(u.area_id);h&&h.length>0&&c.push({groupTitle:u.name,groupIcon:u.icon||"mdi:home-outline",areaId:u.area_id,items:h})}let d=l.length>0;return c.length>0&&l.push({floorTitle:d?nt("section.other_areas",t):null,floorIcon:d?"mdi:home-group":null,areaGroups:c}),o.length>0&&l.push({floorTitle:d?nt("section.unassigned",t):null,floorIcon:d?"mdi:devices":null,areaGroups:[{groupTitle:d?null:nt("section.unassigned",t),groupIcon:"mdi:home-group",areaId:null,items:o}]}),l}_renderDeviceRow(e,t){let n=[];if(e.isOffline||e.hasUnavailable){let s=e.isOffline?nt("status.offline",t):nt("status.unavailable",t);n.push(`<span class="pill pill-warning"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${Pe(s)}</span>`)}if(e.hasPendingUpdate&&n.push(`<span class="pill pill-info"><ha-icon icon="mdi:update"></ha-icon>${Pe(nt("status.update_available",t))}</span>`),e.hasBattery){let s=Xl(e.batteryPercentage,e.isLowBattery),l=e.batteryText||(e.isLowBattery?nt("status.low_battery",t):"OK"),c=e.isLowBattery?"pill pill-danger":"pill pill-neutral";n.push(`<span class="${c}"><ha-icon icon="${s}"></ha-icon>${Pe(l)}</span>`)}let r=e.needsAttention?"device-row attention":"device-row",a=e.needsAttention?"device-icon attention":"device-icon",o=e.subtitle?`<div class="device-subtitle">${Pe(e.subtitle)}</div>`:"";return`
      <button
        type="button"
        class="${r}"
        data-device-id="${Pe(e.id)}"
        aria-label="${Pe(e.name)}"
      >
        <div class="${a}">
          <ha-icon icon="${Pe(e.icon)}"></ha-icon>
        </div>
        <div class="device-meta">
          <div class="device-name">${Pe(e.name)}</div>
          ${o}
        </div>
        <div class="device-badges">
          ${n.join("")}
          <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </div>
      </button>
    `}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=e.filter(o=>this._activeFilter==="battery"&&!o.hasBattery||this._activeFilter==="attention"&&!o.needsAttention?!1:n?o.name.toLowerCase().includes(n)||(o.subtitle||"").toLowerCase().includes(n)||(o.areaName||"").toLowerCase().includes(n):!0);return e.length===0?`<div class="empty-state">${Pe(nt("empty.no_devices",t))}</div>`:r.length===0?`<div class="empty-state">${Pe(nt("empty.no_matches",t))}</div>`:this._groupRecordsByFloorAndArea(r,t).map(o=>{let s=o.floorTitle?`<div class="floor-heading"><ha-icon icon="${Pe(o.floorIcon||"mdi:home-floor-a")}"></ha-icon><span>${Pe(o.floorTitle)}</span></div>`:"",l=o.areaGroups.map(c=>{let d=c.groupTitle?`<div class="group-header"><ha-icon icon="${Pe(c.groupIcon||"mdi:home-outline")}"></ha-icon><span>${Pe(c.groupTitle)}</span></div>`:"",u=c.items.map(h=>this._renderDeviceRow(h,t)).join("");return`<div class="device-group">${d}<div class="device-list">${u}</div></div>`}).join("");return`<div class="floor-section">${s}${l}</div>`}).join("")}_bindResultEvents(){this.shadowRoot&&this.shadowRoot.querySelectorAll(".device-row").forEach(e=>{e.addEventListener("click",()=>{let t=e.getAttribute("data-device-id");t&&Jl(`/config/devices/device/${t}`)})})}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=vr(this._config,this._hass),n=this._collectDeviceRecords();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents()}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-bar")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null;!this._hasPrunedAreaStorage&&this._hass?.areas&&(this._hasPrunedAreaStorage=!0,Wa(this._hass));let o=vr(this._config,this._hass),s=this._collectDeviceRecords(),l=s.filter(_=>_.hasBattery).length,c=s.filter(_=>_.needsAttention).length,d=this._config.show_filters!==!1&&s.length>3;(!d||this._activeFilter==="battery"&&l===0||this._activeFilter==="attention"&&c===0)&&(this._activeFilter="all");let u=this._config.title||"",h=this._buildResultsHtml(s,o),p=d?`
        <div class="toolbar-row">
          <div class="filter-bar" role="tablist">
            <button type="button" class="filter-chip ${this._activeFilter==="all"?"active":""}" data-filter="all">
              ${Pe(nt("filter.all",o))} <span class="chip-count">${s.length}</span>
            </button>
            ${l>0?`<button type="button" class="filter-chip ${this._activeFilter==="battery"?"active":""}" data-filter="battery">
                    ${Pe(nt("filter.battery",o))} <span class="chip-count">${l}</span>
                  </button>`:""}
            ${c>0?`<button type="button" class="filter-chip ${this._activeFilter==="attention"?"active":""}" data-filter="attention">
                    ${Pe(nt("filter.attention",o))} <span class="chip-count chip-alert">${c}</span>
                  </button>`:""}
          </div>
          <button
            type="button"
            class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
            id="toggle-search"
            aria-label="${Pe(nt("search.toggle",o))}"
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
                  value="${Pe(this._searchQuery)}"
                  placeholder="${Pe(nt("search.placeholder",o))}"
                />
                <button type="button" class="search-clear" id="clear-search" aria-label="${Pe(nt("search.clear",o))}">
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
        ${u?`<div class="card-title">${Pe(u)}</div>`:""}
        ${p}
        <div class="results-container">${h}</div>
      </div>
    `,this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let g=this.shadowRoot.querySelector(".filter-bar");g&&(e>0&&(g.scrollLeft=e),this._stripOverflowCleanup=Mt(g),e>0&&window.requestAnimationFrame(()=>{g.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(_=>{_.addEventListener("click",()=>{let y=_.getAttribute("data-filter")||"all";this._activeFilter=y,this._saveFilter(y),this._lastRenderSignature=this._computeRenderSignature(),this._render()})});let m=this.shadowRoot.getElementById("toggle-search");m&&m.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let f=this.shadowRoot.getElementById("search-input");if(f){if(n&&(f.focus(),r!==null&&a!==null))try{f.setSelectionRange(r,a)}catch{}f.addEventListener("input",()=>{this._searchQuery=f.value||"",this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}),f.addEventListener("keydown",_=>{_.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let b=this.shadowRoot.getElementById("clear-search");b&&b.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let _=this.shadowRoot.getElementById("search-input");_&&(_.value="",_.focus()),this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents()}};customElements.get("mj-devices-card")||customElements.define("mj-devices-card",wr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-devices-card")||window.customCards.push({type:"mj-devices-card",name:"MJ Devices card",description:"Human-friendly native-look device list with battery, update, and health indicators, GUI editor, and localStorage filter persistence.",preview:!0});var xr={da:{"card.default_title":"Elpriser","status.unavailable":"Ingen elprisdata tilg\xE6ngelig","status.now":"Nu","status.today":"I dag","status.tomorrow":"I morgen","status.both_days":"48 timer","status.tomorrow_pending":"Morgendagens priser frigives ca. kl. 13:00","view.chart":"Graf","view.timeline":"Tidslinje","tier.low":"Billig","tier.medium":"Normal","tier.high":"Dyr","tier.extreme":"Ekstremt dyr","kpi.lowest":"Laveste","kpi.highest":"H\xF8jeste","kpi.remaining_lowest":"Billigst tilbage","kpi.average":"Gennemsnit","planner.label":"Bedste tidspunkt","planner.badge":"Bedste","planner.active_now":"Aktiv nu","planner.average_prefix":"snit","planner.no_window":"Ikke nok kommende timer","breakdown.title":"Prisopdeling nu","breakdown.spot":"Spotpris","breakdown.grid_tariff":"Nettarif","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Elafgift","breakdown.surcharge":"Till\xE6g","breakdown.vat_included":"Inkl. moms","breakdown.vat_excluded":"Ekskl. moms","inspect.lowest_tag":"Dagens laveste","inspect.highest_tag":"Dagens h\xF8jeste","inspect.best_window_tag":"Bedste vindue","inspect.period_tag":"Valgt periode","inspect.reset_now":"Tilbage til nu","legend.cheap":"Billig","legend.medium":"Normal","legend.expensive":"Dyr","legend.extreme":"Ekstrem spids","blocks.upcoming_title":"Prisperioder","unit.hour_short":"t","unit.currency_per_kwh":"kr./kWh"},en:{"card.default_title":"Energy prices","status.unavailable":"No electricity price data available","status.now":"Now","status.today":"Today","status.tomorrow":"Tomorrow","status.both_days":"48 hours","status.tomorrow_pending":"Tomorrow's prices are usually published around 13:00","view.chart":"Chart","view.timeline":"Timeline","tier.low":"Cheap","tier.medium":"Normal","tier.high":"Expensive","tier.extreme":"Extreme peak","kpi.lowest":"Lowest","kpi.highest":"Highest","kpi.remaining_lowest":"Lowest remaining","kpi.average":"Average","planner.label":"Best time window","planner.badge":"Best","planner.active_now":"Active now","planner.average_prefix":"avg","planner.no_window":"Not enough upcoming hours","breakdown.title":"Current price breakdown","breakdown.spot":"Spot price","breakdown.grid_tariff":"Grid tariff","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Electricity tax","breakdown.surcharge":"Surcharge","breakdown.vat_included":"Incl. VAT","breakdown.vat_excluded":"Excl. VAT","inspect.lowest_tag":"Daily lowest","inspect.highest_tag":"Daily highest","inspect.best_window_tag":"Best window","inspect.period_tag":"Selected period","inspect.reset_now":"Back to now","legend.cheap":"Cheap","legend.medium":"Normal","legend.expensive":"Expensive","legend.extreme":"Extreme peak","blocks.upcoming_title":"Price periods","unit.hour_short":"h","unit.currency_per_kwh":"DKK/kWh"}},Zl={entity:"Energy price sensor",title:"Card title (optional)",default_view:"Default view",default_range:"Default time range",default_window_hours:"Default best window duration (hours)",currency_suffix:"Currency unit override (optional)",display_language:"Display language",low_ratio:"Relative low price threshold ratio",high_ratio:"Relative high price threshold ratio",absolute_low_entity:"Absolute low price helper entity (always cheap)",absolute_low_price:"Absolute low price static fallback",absolute_medium_entity:"Absolute medium price helper entity (at least medium)",absolute_medium_price:"Absolute medium price static fallback",absolute_high_entity:"Absolute high price helper entity (always expensive)",absolute_high_price:"Absolute high price static fallback",show_threshold_lines:"Show horizontal threshold lines on chart",show_extreme_labels:"Show min and max price labels on chart",show_kpis:"Show lowest and highest summary tiles",show_planner:"Show best time window planner",show_breakdown:"Show current price breakdown (when available)",show_periods:"Show price period chips",show_legend:"Show color legend"};function pn(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ec(i,e){let n=(i?.display_language&&i.display_language!=="auto"?i.display_language:i?.language)||e?.language||e?.locale?.language||"en";return String(n).split("-")[0].toLowerCase()}function tc(i,e){return e?.locale?.language?e.locale.language:i==="da"?"da-DK":"en-GB"}function re(i,e){return(xr[e]||xr.en)[i]||xr.en[i]||i}function Ae(i,e,t){if(typeof i!="number"||Number.isNaN(i))return"--";let n=tc(e,t);return i.toLocaleString(n,{minimumFractionDigits:2,maximumFractionDigits:2})}function Tt(i){return String(i).padStart(2,"0")}function Ei(i,e){let t=new Date(i.getTime()+e*60*1e3);return`${Tt(i.getHours())}:${Tt(i.getMinutes())} - ${Tt(t.getHours())}:${Tt(t.getMinutes())}`}function ic(i,e){return`${Tt(i.getHours())}:${Tt(i.getMinutes())} - ${Tt(e.getHours())}:${Tt(e.getMinutes())}`}function Qt(i){return`${Tt(i.getHours())}:${Tt(i.getMinutes())}`}function Fi(i,e){return i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate()}function Ti(i,e,t){return Fi(i,e)?re("status.today",t):re("status.tomorrow",t)}var kr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._viewMode="chart",this._rangeMode="both",this._windowHours=2,this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._hasLoadedPreferences=!1,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._lastStateSignature=null,this._renderContext=null,this._chartGeometry=null,this._refreshTimerId=null,this._hassThrottleTimerId=null,this._isScrubbing=!1,this._hasDeferredRender=!1,this._cachedSiblingsEntitiesRef=null,this._cachedSiblingsEntityId="",this._cachedSiblingsResult=null}connectedCallback(){if(this._startMinuteRefreshTimer(),this._hass&&this._config){let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())}}disconnectedCallback(){this._stopMinuteRefreshTimer(),this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._isScrubbing=!1,this._hasDeferredRender=!1}_startMinuteRefreshTimer(){this._stopMinuteRefreshTimer(),this._refreshTimerId=window.setInterval(()=>{if(!this._hass||!this.isConnected||document.hidden||this._isScrubbing)return;let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())},6e4)}_stopMinuteRefreshTimer(){this._refreshTimerId!==null&&(window.clearInterval(this._refreshTimerId),this._refreshTimerId=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:[{domain:"sensor"}]}}},{name:"title",selector:{text:{}}},{type:"expandable",title:"Defaults",icon:"mdi:tune",flatten:!0,schema:[{name:"default_view",selector:{select:{mode:"dropdown",options:[{label:"Chart",value:"chart"},{label:"Timeline",value:"timeline"}]}}},{name:"default_range",selector:{select:{mode:"dropdown",options:[{label:"Today",value:"today"},{label:"Tomorrow",value:"tomorrow"},{label:"48 hours",value:"both"}]}}},{name:"default_window_hours",selector:{number:{min:1,max:4,step:1,mode:"slider",unit_of_measurement:"h"}}},{name:"currency_suffix",selector:{text:{}}},{name:"display_language",selector:{select:{mode:"dropdown",options:[{label:"Automatic (Home Assistant language)",value:"auto"},{label:"Danish",value:"da"},{label:"English",value:"en"}]}}}]},{type:"expandable",title:"Price thresholds",icon:"mdi:cash-multiple",flatten:!0,schema:[{name:"low_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"high_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"absolute_low_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_low_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_medium_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_medium_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_high_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_high_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}}]},{type:"expandable",title:"Display options",icon:"mdi:eye-outline",flatten:!0,schema:[{name:"show_threshold_lines",selector:{boolean:{}}},{name:"show_extreme_labels",selector:{boolean:{}}},{name:"show_kpis",selector:{boolean:{}}},{name:"show_planner",selector:{boolean:{}}},{name:"show_breakdown",selector:{boolean:{}}},{name:"show_periods",selector:{boolean:{}}},{name:"show_legend",selector:{boolean:{}}}]}],computeLabel:e=>Zl[e.name]||e.name}}static getStubConfig(e,t=[]){let n=e?.states||{},r=Nt(e),o={entity:r.priceEntity||t.find(d=>{if(!d.startsWith("sensor."))return!1;let u=n[d]?.attributes||{};return Array.isArray(u.raw_today)||Array.isArray(u.today)||Array.isArray(u.prices)})||t.find(d=>/^sensor\.(danish_energy_prices|energi_data_service|nordpool|tibber|epex|stromligning)/.test(d))||"sensor.danish_energy_prices_current_price",default_view:"chart",default_range:"both",default_window_hours:2,show_threshold_lines:!0,show_extreme_labels:!0,show_kpis:!0,show_planner:!0,show_breakdown:!0,show_periods:!0,show_legend:!0},s=r.thresholds.low||(n["input_number.energy_price_threshold_low"]?"input_number.energy_price_threshold_low":null),l=r.thresholds.medium||(n["input_number.energy_price_threshold_medium"]?"input_number.energy_price_threshold_medium":null),c=r.thresholds.high||(n["input_number.energy_price_threshold_high"]?"input_number.energy_price_threshold_high":null);return s&&(o.absolute_low_entity=s),l&&(o.absolute_medium_entity=l),c&&(o.absolute_high_entity=c),o}setConfig(e){if(!e||!e.entity)throw new Error("Please specify an energy price sensor entity.");let t=this._config||{},n=t.entity!==e.entity,r={entity:e.entity,title:e.title||"",display_language:e.display_language||"auto",default_view:e.default_view==="timeline"?"timeline":"chart",default_range:["today","tomorrow","both"].includes(e.default_range)?e.default_range:"both",default_window_hours:[1,2,3,4].includes(Number(e.default_window_hours))?Number(e.default_window_hours):2,has_explicit_window_hours:[1,2,3,4].includes(Number(e.default_window_hours)),low_ratio:typeof e.low_ratio=="number"?e.low_ratio:.25,high_ratio:typeof e.high_ratio=="number"?e.high_ratio:.66,absolute_low_entity:e.absolute_low_entity||"",absolute_medium_entity:e.absolute_medium_entity||"",absolute_high_entity:e.absolute_high_entity||"",price_level_entity:e.price_level_entity||"",cheapest_window_entity:e.cheapest_window_entity||"",in_cheapest_window_entity:e.in_cheapest_window_entity||"",absolute_low_price:typeof e.absolute_low_price=="number"?e.absolute_low_price:null,absolute_medium_price:typeof e.absolute_medium_price=="number"?e.absolute_medium_price:null,absolute_high_price:typeof e.absolute_high_price=="number"?e.absolute_high_price:null,currency_suffix:e.currency_suffix||"",show_threshold_lines:e.show_threshold_lines!==!1,show_extreme_labels:e.show_extreme_labels!==!1,show_kpis:e.show_kpis!==!1,show_planner:e.show_planner!==!1,show_breakdown:e.show_breakdown!==!1,show_periods:e.show_periods!==!1,show_legend:e.show_legend!==!1};this._config=r,!this._hasLoadedPreferences||n?(this._viewMode=r.default_view,this._rangeMode=r.default_range,this._windowHours=r.default_window_hours,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._loadPreferences(),this._hasLoadedPreferences=!0):(t.default_view!==r.default_view&&(this._viewMode=r.default_view),t.default_range!==r.default_range&&(this._rangeMode=r.default_range),t.default_window_hours!==r.default_window_hours&&(this._windowHours=r.default_window_hours)),this._lastStateSignature=null,this._hass&&this._render()}_storageKey(){return`mj_energy_price_card_prefs:${this._config?.entity||"default"}`}_loadPreferences(){try{let e=window.localStorage?.getItem(this._storageKey());if(!e)return;let t=JSON.parse(e);t&&typeof t=="object"&&((t.viewMode==="chart"||t.viewMode==="timeline")&&(this._viewMode=t.viewMode),["today","tomorrow","both"].includes(t.rangeMode)&&(this._rangeMode=t.rangeMode),[1,2,3,4].includes(Number(t.windowHours))&&(this._windowHours=Number(t.windowHours),this._hasStoredWindowHours=!0))}catch{}}_savePreferences(){try{window.localStorage?.setItem(this._storageKey(),JSON.stringify({viewMode:this._viewMode,rangeMode:this._rangeMode,windowHours:this._windowHours}))}catch{}}set hass(e){if(this._hass=e,!!this.isConnected){if(this._isScrubbing){this._hasDeferredRender=!0;return}if(this._lastStateSignature===null){let t=this._computeStateSignature();this._lastStateSignature=t,this._render();return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{if(this._hassThrottleTimerId=null,!this.isConnected||this._isScrubbing)return;let t=this._computeStateSignature();t!==this._lastStateSignature&&(this._lastStateSignature=t,this._render())},250))}}getCardSize(){return 7}getGridOptions(){return{columns:12,min_columns:6}}_resolveLinkedEntities(){let e=this._hass?.states||{},t=this._hass?.entities||null,n=this._config?.entity||"",r=this._cachedSiblingsResult;(!r||this._cachedSiblingsEntitiesRef!==t||this._cachedSiblingsEntityId!==n)&&(r=fr(this._hass,n),this._cachedSiblingsEntitiesRef=t,this._cachedSiblingsEntityId=n,this._cachedSiblingsResult=r);let a=(o,s)=>o&&e[o]?o:s&&e[s]?s:"";return{lowEntity:a(this._config?.absolute_low_entity,r.thresholds.low),mediumEntity:a(this._config?.absolute_medium_entity,r.thresholds.medium),highEntity:a(this._config?.absolute_high_entity,r.thresholds.high),priceLevelEntity:a(this._config?.price_level_entity,r.priceLevelEntity),cheapestWindowEntity:a(this._config?.cheapest_window_entity,r.cheapestWindowEntity),inCheapestWindowEntity:a(this._config?.in_cheapest_window_entity,r.inCheapestWindowEntity)}}_computeStateSignature(){if(!this._hass||!this._config.entity)return"";let e=this._hass.states[this._config.entity],t=e?.attributes||{},n=this._resolveLinkedEntities(),r=n.lowEntity?this._hass.states[n.lowEntity]?.state:"",a=n.mediumEntity?this._hass.states[n.mediumEntity]?.state:"",o=n.highEntity?this._hass.states[n.highEntity]?.state:"",s=n.priceLevelEntity?this._hass.states[n.priceLevelEntity]?.state:"",l=n.inCheapestWindowEntity?this._hass.states[n.inCheapestWindowEntity]?.state:"",c=n.cheapestWindowEntity?`${this._hass.states[n.cheapestWindowEntity]?.state}:${this._hass.states[n.cheapestWindowEntity]?.attributes?.time_window||""}`:"",d=Math.floor(Date.now()/6e4);return[e?.state,e?.last_updated,t.tomorrow_valid,t.spot_price,t.grid_tariff,t.system_tariff,t.transmission_tariff,t.electricity_tax,t.supplier_surcharge,r,a,o,s,l,c,this._hass.language,d].join("|")}_resolveThreshold(e,t,n,r){if(e&&this._hass?.states?.[e]){let o=Number(this._hass.states[e].state);if(!Number.isNaN(o)&&Number.isFinite(o))return o}let a=this._config[t];if(typeof a=="number"&&!Number.isNaN(a))return a;if(r&&n&&this._hass?.states?.[r]){let o=Number(this._hass.states[r].attributes?.[n]);if(this._hass.states[r].attributes?.[n]!=null&&!Number.isNaN(o)&&Number.isFinite(o))return o}return null}_parseRawEntries(e){if(!Array.isArray(e)||!e.length)return[];let t=e.map(r=>{if(!r||typeof r!="object")return null;let a=r.hour??r.start??r.startsAt??r.starts_at??r.start_time??r.time,o=r.price??r.value??r.total??r.price_per_kwh,s=new Date(a),l=Number(o);return Number.isNaN(s.getTime())||Number.isNaN(l)?null:{start:s,price:l}}).filter(Boolean).sort((r,a)=>r.start.getTime()-a.start.getTime()),n=t.length>=2?Math.max(15,Math.round((t[1].start.getTime()-t[0].start.getTime())/6e4)):60;return t.map(r=>({...r,intervalMinutes:n,key:r.start.toISOString()}))}_parseFlatPriceList(e,t){if(!Array.isArray(e)||!e.length)return[];let n=new Date,r=new Date(n.getFullYear(),n.getMonth(),n.getDate()+t,0,0,0,0),a=e.length>=92?15:60;return e.map((o,s)=>{let l=Number(o);if(Number.isNaN(l))return null;let c=new Date(r.getTime()+s*a*6e4);return{start:c,price:l,dayOffset:t,intervalMinutes:a,key:c.toISOString()}}).filter(Boolean)}_extractDayDatasets(e){let t=new Date,n=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),r=[],a=[];if(Array.isArray(e.raw_today)&&e.raw_today.length?r=this._parseRawEntries(e.raw_today).map(s=>({...s,dayOffset:0})):Array.isArray(e.today)&&e.today.length&&(r=this._parseFlatPriceList(e.today,0)),(e.tomorrow_valid===void 0?!0:!!e.tomorrow_valid)&&(Array.isArray(e.raw_tomorrow)&&e.raw_tomorrow.length?a=this._parseRawEntries(e.raw_tomorrow).map(s=>({...s,dayOffset:1})):Array.isArray(e.tomorrow)&&e.tomorrow.length&&(a=this._parseFlatPriceList(e.tomorrow,1))),!r.length){let s=Array.isArray(e.prices)?e.prices:Array.isArray(e.data)?e.data:null;if(s&&s.length){let l=this._parseRawEntries(s);r=l.filter(c=>Fi(c.start,t)).map(c=>({...c,dayOffset:0})),a=l.filter(c=>Fi(c.start,n)).map(c=>({...c,dayOffset:1}))}}return{todayRawSlots:r,tomorrowRawSlots:a,hasTomorrow:a.length>0}}_classifyDaySlots(e,t){if(!e.length)return{slots:[],minSlot:null,maxSlot:null,averagePrice:null,isExtremeDay:!1};let n=e[0],r=e[0],a=0;for(let d of e)a+=d.price,d.price<n.price&&(n=d),d.price>r.price&&(r=d);let o=a/e.length,s=r.price-n.price,l=t.high!==null&&n.price>=t.high&&r.price>=t.high,c=e.map(d=>{let u=d.key===n.key,h=d.key===r.key,p="medium";if(l&&h)p="extreme";else if(t.low!==null&&d.price<=t.low)p="low";else if(t.high!==null&&d.price>=t.high)p="high";else{let g=s>0?(d.price-n.price)/s:0;g<=this._config.low_ratio?p="low":g<=this._config.high_ratio?p="medium":p="high",t.medium!==null&&d.price>=t.medium&&p==="low"&&(p="medium")}return{...d,tier:p,isLowest:u,isHighest:h}});return{slots:c,minSlot:c.find(d=>d.isLowest)||c[0],maxSlot:c.find(d=>d.isHighest)||c[0],averagePrice:o,isExtremeDay:l}}_findBestUpcomingWindow(e,t,n){let r=t>0?e.filter(g=>g.start.getTime()+g.intervalMinutes*6e4>t):e;if(!r.length)return null;let a=r[0].intervalMinutes||60,o=Math.max(1,Math.round(n*60/a));if(r.length<o)return null;let s=-1,l=1/0;for(let g=0;g<=r.length-o;g+=1){let m=0,f=!0;for(let _=0;_<o;_+=1){let y=r[g+_];if(m+=y.price,_>0){let v=r[g+_-1],w=v.intervalMinutes*6e4,k=y.start.getTime()-v.start.getTime();if(Math.abs(k-w)>6e4){f=!1;break}}}if(!f)continue;let b=m/o;b<l&&(l=b,s=g)}if(s<0)return null;let c=r.slice(s,s+o),d=c[0],u=c[c.length-1],h=new Date(u.start.getTime()+u.intervalMinutes*6e4),p=c.map(g=>g.price);return{id:"best_window",kind:"best_window",tier:d.tier,dayOffset:d.dayOffset,start:d.start,end:h,averagePrice:l,minPrice:Math.min(...p),maxPrice:Math.max(...p),slots:c,keys:new Set(c.map(g=>g.key)),firstKey:d.key}}_groupUpcomingPeriods(e,t){let n=t>0?e.filter(a=>a.start.getTime()+a.intervalMinutes*6e4>t):e;if(!n.length)return[];let r=[];for(let a of n){let o=r[r.length-1];o&&o.tier===a.tier&&o.dayOffset===a.dayOffset?(o.slots.push(a),o.end=new Date(a.start.getTime()+a.intervalMinutes*6e4),o.priceSum+=a.price,o.minPrice=Math.min(o.minPrice,a.price),o.maxPrice=Math.max(o.maxPrice,a.price)):r.push({tier:a.tier,dayOffset:a.dayOffset,start:a.start,end:new Date(a.start.getTime()+a.intervalMinutes*6e4),slots:[a],priceSum:a.price,minPrice:a.price,maxPrice:a.price})}return r.slice(0,8).map(a=>({...a,id:`period:${a.start.toISOString()}:${a.end.toISOString()}`,kind:"period",averagePrice:a.priceSum/a.slots.length,keys:new Set(a.slots.map(o=>o.key))}))}_tierColorCss(e){switch(e){case"low":return"var(--energy-tier-low, var(--success-color, #43a047))";case"medium":return"var(--energy-tier-medium, var(--warning-color, #ffa600))";case"high":return"var(--energy-tier-high, var(--error-color, #db4437))";case"extreme":return"var(--energy-tier-extreme, #c026d3)";default:return"var(--primary-color)"}}_computeIndexSpanForKeys(e,t){if(!t||!t.size||!e.length)return null;let n=-1,r=-1;return e.forEach((a,o)=>{t.has(a.key)&&(n===-1&&(n=o),r=o)}),n===-1?null:{startIndex:n,endIndex:r}}_renderChartSvg(e,t,n,r,a,o,s,l){let b=e.map(M=>M.price),_=Math.min(...b,0),y=Math.max(...b,.5),v=_<0?Math.floor(_*2)/2:0,w=Math.ceil((y+.35)*2)/2,k=Math.max(.5,w-v),E=M=>216-(M-v)/k*174,x=E(0),C=4,S=[];for(let M=0;M<=C;M+=1){let W=v+k*M/C,Z=E(W);S.push(`
        <line x1="42" y1="${Z.toFixed(1)}" x2="600" y2="${Z.toFixed(1)}" class="grid-line ${Math.abs(W)<.001?"zero-line":""}" />
        <text x="36" y="${(Z+3.5).toFixed(1)}" text-anchor="end" class="axis-label">${Ae(W,s,this._hass)}</text>
      `)}let T=[];this._config.show_threshold_lines&&o&&[{value:o.low,tier:"low"},{value:o.medium,tier:"medium"},{value:o.high,tier:"high"}].forEach(W=>{if(typeof W.value=="number"&&W.value>=v&&W.value<=w){let Z=E(W.value),Q=this._tierColorCss(W.tier);T.push(`
            <line
              x1="42"
              y1="${Z.toFixed(1)}"
              x2="600"
              y2="${Z.toFixed(1)}"
              stroke="${Q}"
              class="threshold-line"
            />
            <text
              x="604"
              y="${(Z+3.2).toFixed(1)}"
              fill="${Q}"
              class="threshold-label"
            >${Ae(W.value,s,this._hass)}</text>
          `)}});let L=e.length,A=558/Math.max(1,L),I=L>96?.4:L>48?.8:L>36?1.5:L>24?2.5:4,N=Math.max(1.2,A-I);this._chartGeometry={svgWidth:640,paddingLeft:42,paddingRight:40,plotWidth:558,slotCount:L};let D="",R="",P=null;for(let M=1;M<e.length;M+=1)if(e[M].dayOffset!==e[M-1].dayOffset){P=42+M*A;let W=600-P;D=`
          <rect
            x="${P.toFixed(1)}"
            y="42"
            width="${Math.max(0,W).toFixed(1)}"
            height="174"
            class="tomorrow-shade"
          />
        `,R=`
          <line x1="${P.toFixed(1)}" y1="32" x2="${P.toFixed(1)}" y2="216" class="midnight-line" />
          <text x="${(P+6).toFixed(1)}" y="12" class="day-divider-label">${re("status.tomorrow",s)}</text>
        `;break}let B="",X=this._computeIndexSpanForKeys(e,n?.keys),J=null;if(X&&this._config.show_planner){let M=42+X.startIndex*A,W=(X.endIndex-X.startIndex+1)*A,Z=Math.min(578,Math.max(64,M+W/2));P!==null&&Math.abs(Z-(P+26))<36&&(Z=M+W/2),J=Z,B=`
        <g class="best-window-overlay">
          <rect
            x="${M.toFixed(1)}"
            y="42"
            width="${W.toFixed(1)}"
            height="174"
            rx="4"
            class="best-window-band"
          />
          <rect
            x="${M.toFixed(1)}"
            y="42"
            width="${W.toFixed(1)}"
            height="3.5"
            rx="1.5"
            class="best-window-cap"
          />
          <text
            x="${Z.toFixed(1)}"
            y="${24 .toFixed(1)}"
            text-anchor="middle"
            class="best-window-label"
          >${re("planner.badge",s)}</text>
        </g>
      `}let F="",ee=r?.keys||null,j=this._computeIndexSpanForKeys(e,ee);if(j&&r){let M=42+j.startIndex*A,W=(j.endIndex-j.startIndex+1)*A,Z=r.kind==="best_window"?"var(--primary-color)":this._tierColorCss(r.tier);F=`
        <g class="selected-period-group">
          <rect
            x="${M.toFixed(1)}"
            y="42"
            width="${W.toFixed(1)}"
            height="174"
            rx="5"
            fill="${Z}"
            stroke="${Z}"
            class="selected-period-band"
          />
          <rect
            x="${M.toFixed(1)}"
            y="42"
            width="${W.toFixed(1)}"
            height="4"
            rx="2"
            fill="${Z}"
            class="selected-period-cap"
          />
        </g>
      `}let z=[],Y=[],ae=[],pe=[],ye="",ve=null,xe=e.reduce((M,W)=>M+(W.intervalMinutes||60)/60,0),q=xe>36?6:xe>24?4:3,ge=!!(ee&&ee.size);e.forEach((M,W)=>{let Z=M.start.getTime(),Q=Z+M.intervalMinutes*6e4,ce=Q<=t,me=Z<=t&&t<Q,K=!ge&&!!a&&M.key===a,te=ge&&ee.has(M.key),ne=ge&&!ee.has(M.key),Oe=42+W*A+I/2,$e=42+(W+.5)*A;K&&(ve=$e);let gt=E(M.price),Re=Math.min(gt,x),et=Math.max(2,Math.abs(x-gt)),ft=Math.min(4,N/2,et/2);if(z.push(`
        <g class="bar-group" data-slot-key="${M.key}" tabindex="0" role="button" aria-label="${Ei(M.start,M.intervalMinutes)} ${Ae(M.price,s,this._hass)}">
          <title>${Ei(M.start,M.intervalMinutes)} \xB7 ${Ae(M.price,s,this._hass)} ${l} (${re(`tier.${M.tier}`,s)})</title>
          <rect x="${(42+W*A).toFixed(1)}" y="42" width="${A.toFixed(1)}" height="174" fill="transparent" />
          <rect
            data-bar-key="${M.key}"
            data-center-x="${$e.toFixed(1)}"
            x="${Oe.toFixed(1)}"
            y="${Re.toFixed(1)}"
            width="${N.toFixed(1)}"
            height="${et.toFixed(1)}"
            rx="${ft.toFixed(1)}"
            fill="${this._tierColorCss(M.tier)}"
            class="price-bar ${ce?"is-past":""} ${K?"is-selected":""} ${me?"is-current":""} ${te?"is-period-active":""} ${ne?"is-period-dimmed":""}"
          />
        </g>
      `),me){let tt=Math.min(1,Math.max(0,(t-Z)/(Q-Z))),ut=42+(W+tt)*A;ye=`
          <line x1="${ut.toFixed(1)}" y1="36" x2="${ut.toFixed(1)}" y2="216" class="now-line" />
          <circle cx="${ut.toFixed(1)}" cy="${36 .toFixed(1)}" r="3.5" class="now-dot" />
        `}if(M.isLowest||M.isHighest){let tt=Math.max(47,Re-5),ut=Ae(M.price,s,this._hass),ht=Math.min(586,Math.max(56,$e)),oe=Math.max(37,tt-7);for(let we of pe)Math.abs(we.x-ht)<34&&Math.abs(we.y-oe)<12&&(oe=Math.max(12,we.y-12));J!==null&&Math.abs(J-ht)<34&&Math.abs(24-oe)<11&&(oe=Math.min(38,tt-6)),pe.push({x:ht,y:oe}),ae.push(`
          <circle cx="${$e.toFixed(1)}" cy="${tt.toFixed(1)}" r="3" fill="${this._tierColorCss(M.tier)}" class="extreme-marker" />
          ${this._config.show_extreme_labels?`<text x="${ht.toFixed(1)}" y="${oe.toFixed(1)}" text-anchor="middle" fill="${this._tierColorCss(M.tier)}" class="extreme-value-label">${ut}</text>`:""}
        `)}M.start.getMinutes()===0&&M.start.getHours()%q===0&&Y.push(`
          <text x="${$e.toFixed(1)}" y="236" text-anchor="middle" class="axis-label">${Tt(M.start.getHours())}</text>
        `)});let fe=!ge&&!!this._selectedSlotKey&&ve!==null,Se=ve!==null?ve.toFixed(1):42,le=`
      <line
        x1="${Se}"
        y1="36"
        x2="${Se}"
        y2="216"
        class="scrub-line ${fe?"":"is-hidden"}"
      />
    `;return`
      <svg viewBox="0 0 640 244" class="price-svg" preserveAspectRatio="none">
        ${D}
        ${S.join("")}
        ${B}
        ${F}
        ${T.join("")}
        ${R}
        ${z.join("")}
        ${ye}
        ${le}
        ${ae.join("")}
        ${Y.join("")}
      </svg>
    `}_renderTimelineRow(e,t,n,r,a,o,s){if(!t||!t.slots.length)return"";let l=!!(a&&a.size),c=t.slots.map(u=>{let h=u.start.getTime(),p=h+u.intervalMinutes*6e4,g=p<=n,m=h<=n&&n<p,f=!l&&!!o&&u.key===o,b=this._config.show_planner&&r&&r.has(u.key),_=l&&a.has(u.key),y=l&&!a.has(u.key);return`
          <div
            class="timeline-segment ${g?"is-past":""} ${m?"is-current":""} ${f?"is-selected":""} ${b?"is-best-window":""} ${_?"is-period-active":""} ${y?"is-period-dimmed":""}"
            data-slot-key="${u.key}"
            style="background-color: ${this._tierColorCss(u.tier)};"
            title="${Ei(u.start,u.intervalMinutes)} \xB7 ${Ae(u.price,s,this._hass)}"
            aria-label="${Ei(u.start,u.intervalMinutes)} ${Ae(u.price,s,this._hass)}"
          >
            ${u.isLowest?'<span class="segment-pin pin-low"></span>':""}
            ${u.isHighest?'<span class="segment-pin pin-high"></span>':""}
          </div>
        `}).join(""),d=["00","03","06","09","12","15","18","21","24"].map(u=>`<span>${u}</span>`).join("");return`
      <div class="timeline-day">
        <div class="timeline-day-header">
          <span class="timeline-day-title">${e}</span>
          <span class="timeline-day-range">
            ${Ae(t.minSlot.price,s,this._hass)} \u2013 ${Ae(t.maxSlot.price,s,this._hass)}
          </span>
        </div>
        <div class="timeline-ribbon" data-day-offset="${t.slots[0].dayOffset}">${c}</div>
        <div class="timeline-ticks">${d}</div>
      </div>
    `}_buildInspectBarHtml(e,t=null){let n=this._renderContext;if(!n)return"";let{currentSlot:r,bestWindow:a,language:o,currencySuffix:s,nowDate:l}=n;if(t){let h=Ti(t.start,l,o),g=!Fi(t.start,new Date(t.end.getTime()-1e3))?`${h} ${Qt(t.start)} - ${Ti(new Date(t.end.getTime()-1e3),l,o)} ${Qt(t.end)}`:`${h} ${ic(t.start,t.end)}`,m=t.kind==="best_window"?"var(--primary-color)":this._tierColorCss(t.tier),f=t.kind==="best_window"?re("inspect.best_window_tag",o):re(`tier.${t.tier}`,o),b=t.slots.length>1?`(${Ae(t.minPrice,o,this._hass)} \u2013 ${Ae(t.maxPrice,o,this._hass)})`:"";return`
        <div class="inspect-main">
          <span class="inspect-dot" style="background-color: ${m};"></span>
          <span class="inspect-time">${g}</span>
          <span class="inspect-price">${re("planner.average_prefix",o)} ${Ae(t.averagePrice,o,this._hass)} ${s}</span>
          ${b?`<span class="inspect-range">${b}</span>`:""}
          <span class="inspect-tag">${f}</span>
        </div>
        <button type="button" class="reset-btn" data-reset-now="true">${re("inspect.reset_now",o)}</button>
      `}if(!e)return"";let c=!!this._selectedSlotKey,d=Ti(e.start,l,o),u=[];return e.isLowest&&u.push(re("inspect.lowest_tag",o)),e.isHighest&&u.push(re("inspect.highest_tag",o)),this._config.show_planner&&a?.keys?.has(e.key)&&u.push(re("inspect.best_window_tag",o)),`
      <div class="inspect-main">
        <span class="inspect-dot" style="background-color: ${this._tierColorCss(e.tier)};"></span>
        <span class="inspect-time">${d} ${Ei(e.start,e.intervalMinutes)}</span>
        <span class="inspect-price">${Ae(e.price,o,this._hass)} ${s}</span>
        ${u.map(h=>`<span class="inspect-tag">${h}</span>`).join("")}
      </div>
      ${c?`<button type="button" class="reset-btn" data-reset-now="true">${re("inspect.reset_now",o)}</button>`:""}
    `}_clearPeriodHighlightInDom(){let e=this.shadowRoot;if(!e)return;this._selectedPeriodId=null;let t=e.querySelector(".selected-period-group");t&&t.remove(),e.querySelectorAll(".is-period-active, .is-period-dimmed").forEach(n=>{n.classList.remove("is-period-active","is-period-dimmed")}),e.querySelectorAll(".period-chip.active, .planner-bar.active, .kpi-tile.active").forEach(n=>{n.classList.remove("active")})}_updateSelectionDom(e,{lock:t=!0}={}){let n=this.shadowRoot,r=this._renderContext;if(!n||!r)return;this._selectedPeriodId&&this._clearPeriodHighlightInDom(),this._selectedSlotKey=e,t&&(this._lockedSlotKey=e);let a=!!e,o=e&&(r.visibleSlots.find(d=>d.key===e)||r.allSlots.find(d=>d.key===e))||r.defaultSlot;if(!o)return;let s=n.querySelector("[data-inspect-bar]");if(s){s.innerHTML=this._buildInspectBarHtml(o,null);let d=s.querySelector("[data-reset-now]");d&&d.addEventListener("click",()=>{this._updateSelectionDom(null,{lock:!0})})}let l=null;n.querySelectorAll("[data-bar-key]").forEach(d=>{let u=a&&d.getAttribute("data-bar-key")===o.key;d.classList.toggle("is-selected",u),u&&(l=d.getAttribute("data-center-x"))});let c=n.querySelector(".scrub-line");c&&(a&&l!==null?(c.setAttribute("x1",l),c.setAttribute("x2",l),c.classList.remove("is-hidden")):c.classList.add("is-hidden")),n.querySelectorAll(".timeline-segment").forEach(d=>{let u=a&&d.getAttribute("data-slot-key")===o.key;d.classList.toggle("is-selected",u)}),n.querySelectorAll(".kpi-tile[data-slot-key]").forEach(d=>{let u=a&&d.getAttribute("data-slot-key")===o.key;d.classList.toggle("active",u)})}_render(){try{this._renderInternal()}catch(e){this.shadowRoot&&(this.shadowRoot.innerHTML=`
          <ha-card>
            <div style="padding: 16px; color: var(--error-color, #db4437); font-size: 13px;">
              Energy price card render error: ${String(e?.message||e)}
            </div>
          </ha-card>
        `)}}_renderPriceBreakdown(e,t,n){if(!this._config.show_breakdown||!e||typeof e!="object")return"";let r=y=>{if(y==null||y==="")return null;let v=Number(y);return Number.isNaN(v)||!Number.isFinite(v)?null:v},a=r(e.spot_price),o=r(e.grid_tariff),s=r(e.system_tariff),l=r(e.transmission_tariff),c=r(e.electricity_tax),d=r(e.supplier_surcharge),h=s!==null||l!==null?(s||0)+(l||0):null,p=String(e.charge_owner||"").trim(),g=p?`${re("breakdown.grid_tariff",t)} (${p})`:re("breakdown.grid_tariff",t),m=[];if(a!==null&&m.push({label:re("breakdown.spot",t),value:a,color:a<0?"var(--energy-tier-low, var(--success-color, #43a047))":"var(--primary-color)"}),o!==null&&Math.abs(o)>1e-4&&m.push({label:g,value:o,color:"#009688"}),h!==null&&Math.abs(h)>1e-4&&m.push({label:re("breakdown.system_transmission",t),value:h,color:"#7e57c2"}),c!==null&&Math.abs(c)>1e-4&&m.push({label:re("breakdown.electricity_tax",t),value:c,color:"#fb8c00"}),d!==null&&Math.abs(d)>1e-4&&m.push({label:re("breakdown.surcharge",t),value:d,color:"#78909c"}),m.length<2)return"";let f=m.reduce((y,v)=>y+Math.max(0,v.value),0),b=f>0?m.filter(y=>y.value>0).map(y=>`
                <div
                  class="breakdown-segment"
                  style="width: ${(y.value/f*100).toFixed(2)}%; background-color: ${y.color};"
                  title="${pn(y.label)}: ${Ae(y.value,t,this._hass)} ${pn(n)}"
                ></div>
              `).join(""):"",_=[];return e.price_area&&_.push(pn(e.price_area)),typeof e.vat_included=="boolean"&&_.push(re(e.vat_included?"breakdown.vat_included":"breakdown.vat_excluded",t)),`
      <div class="breakdown-card">
        <div class="breakdown-header">
          <span class="breakdown-title">${re("breakdown.title",t)}</span>
          ${_.length?`<span class="breakdown-meta">${_.join(" \xB7 ")}</span>`:""}
        </div>
        ${b?`<div class="breakdown-bar">${b}</div>`:""}
        <div class="breakdown-items">
          ${m.map(y=>`
            <span class="breakdown-item">
              <span class="breakdown-dot" style="background-color: ${y.color};"></span>
              <span class="breakdown-label">${pn(y.label)}</span>
              <span class="breakdown-val ${y.value<0?"is-negative":""}">${Ae(y.value,t,this._hass)}</span>
            </span>
          `).join("")}
        </div>
      </div>
    `}_renderInternal(){if(!this.shadowRoot||!this._hass)return;let e=ec(this._config,this._hass),t=this._hass.states[this._config.entity],n=this._config.title||re("card.default_title",e);if(!t||t.state==="unavailable"||t.state==="unknown"){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${re("status.unavailable",e)}</div>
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
      `;return}let r=t.attributes||{},a=this._resolveLinkedEntities(),o=this._config.currency_suffix||r.unit_of_measurement||re("unit.currency_per_kwh",e);if(!this._hasStoredWindowHours&&!this._hasAppliedEntityDefaultWindow&&!this._config.has_explicit_window_hours&&a.cheapestWindowEntity){let M=Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours));[1,2,3,4].includes(M)&&(this._windowHours=M,this._hasAppliedEntityDefaultWindow=!0)}let s={low:this._resolveThreshold(a.lowEntity,"absolute_low_price","low_threshold",a.priceLevelEntity),medium:this._resolveThreshold(a.mediumEntity,"absolute_medium_price","medium_threshold",a.priceLevelEntity),high:this._resolveThreshold(a.highEntity,"absolute_high_price","high_threshold",a.priceLevelEntity)},{todayRawSlots:l,tomorrowRawSlots:c,hasTomorrow:d}=this._extractDayDatasets(r),u=this._classifyDaySlots(l,s),h=this._classifyDaySlots(c,s),p=[...u.slots,...h.slots],g=new Date,m=g.getTime(),f=p.find(M=>M.start.getTime()<=m&&m<M.start.getTime()+M.intervalMinutes*6e4)||u.slots[0],b=this._rangeMode==="tomorrow"&&!d?"today":this._rangeMode,_=u.slots;b==="tomorrow"&&d?_=h.slots:b==="both"&&d&&(_=p);let y=new Set(_.map(M=>M.key));if(this._selectedSlotKey&&!y.has(this._selectedSlotKey)&&(this._selectedSlotKey=null,this._lockedSlotKey=null),!_.length){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${re("status.unavailable",e)}</div>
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
      `;return}let v=_.some(M=>M.tier==="extreme"),w=b==="tomorrow"?0:m,k=this._findBestUpcomingWindow(_,w,this._windowHours),E=this._groupUpcomingPeriods(_,w),x=new Map;k&&x.set(k.id,k),E.forEach(M=>{x.set(M.id,M)});let C=this._selectedPeriodId&&x.get(this._selectedPeriodId)||null;this._selectedPeriodId&&!C&&(this._selectedPeriodId=null);let S=f&&y.has(f.key)&&f||_[0],T=this._selectedSlotKey&&_.find(M=>M.key===this._selectedSlotKey)||S;this._renderContext={allSlots:p,visibleSlots:_,todaySlots:u.slots,tomorrowSlots:h.slots,currentSlot:f,defaultSlot:S,bestWindow:k,language:e,currencySuffix:o,nowDate:g};let L=Number(t.state),A=Number.isNaN(L)?f?.price:L,I=a.priceLevelEntity?String(this._hass.states[a.priceLevelEntity]?.state||"").toLowerCase():"",N=["low","medium","high","extreme"].includes(I)?I:f?f.tier:"medium",D=_.length?_.reduce((M,W)=>W.price<M.price?W:M,_[0]):null,R=_.length?_.reduce((M,W)=>W.price>M.price?W:M,_[0]):null,P=_.length?_.reduce((M,W)=>M+W.price,0)/_.length:null,B=_.filter(M=>M.start.getTime()+M.intervalMinutes*6e4>m),X=B.length?B.reduce((M,W)=>W.price<M.price?W:M,B[0]):null,J=b==="both"&&d,F=M=>{let W=Ei(M.start,M.intervalMinutes);return J?`${Ti(M.start,g,e)} ${W}`:W},ee=k?Ti(k.start,g,e):"",j=k&&!Fi(k.start,new Date(k.end.getTime()-1e3)),z=k?j?`${ee} ${Qt(k.start)} - ${Ti(new Date(k.end.getTime()-1e3),g,e)} ${Qt(k.end)}`:`${ee} ${Qt(k.start)} - ${Qt(k.end)}`:"",Y=this._viewMode==="chart"?`
          <div class="chart-wrapper">
            ${this._renderChartSvg(_,m,k,C,this._selectedSlotKey,s,e,o)}
          </div>
        `:`
          <div class="timeline-wrapper">
            ${b!=="tomorrow"?this._renderTimelineRow(re("status.today",e),u,m,k?.keys,C?.keys,this._selectedSlotKey,e):""}
            ${b!=="today"&&d?this._renderTimelineRow(re("status.tomorrow",e),h,m,k?.keys,C?.keys,this._selectedSlotKey,e):""}
          </div>
        `,ae=M=>!!(M&&!C&&this._selectedSlotKey===M.key),pe=this._config.show_kpis?`
        <div class="kpi-grid">
          ${D?`
            <button type="button" class="kpi-tile ${ae(D)?"active":""}" data-slot-key="${D.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-down-bold-circle-outline" style="color: ${this._tierColorCss(D.tier)};"></ha-icon>
                <span>${re("kpi.lowest",e)}</span>
              </div>
              <div class="kpi-value">${Ae(D.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${F(D)}</div>
            </button>
          `:""}
          ${R?`
            <button type="button" class="kpi-tile ${ae(R)?"active":""}" data-slot-key="${R.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-up-bold-circle-outline" style="color: ${this._tierColorCss(R.tier)};"></ha-icon>
                <span>${re("kpi.highest",e)}</span>
              </div>
              <div class="kpi-value">${Ae(R.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${F(R)}</div>
            </button>
          `:""}
          ${b!=="tomorrow"&&X?`
            <button type="button" class="kpi-tile ${ae(X)?"active":""}" data-slot-key="${X.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:clock-check-outline" style="color: ${this._tierColorCss(X.tier)};"></ha-icon>
                <span>${re("kpi.remaining_lowest",e)}</span>
              </div>
              <div class="kpi-value">${Ae(X.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${F(X)}</div>
            </button>
          `:P!==null?`
            <div class="kpi-tile static">
              <div class="kpi-label">
                <ha-icon icon="mdi:chart-line-variant"></ha-icon>
                <span>${re("kpi.average",e)}</span>
              </div>
              <div class="kpi-value">${Ae(P,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${re(b==="tomorrow"?"status.tomorrow":"status.today",e)}</div>
            </div>
          `:""}
        </div>
      `:"",ye=a.cheapestWindowEntity?Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours)):null,ve=!!(a.inCheapestWindowEntity&&this._hass.states[a.inCheapestWindowEntity]?.state==="on")&&(!ye||ye===this._windowHours),xe=!!(k&&f&&k.keys?.has(f.key)),q=ve||xe,ge=this._config.show_planner?`
        <div class="planner-bar ${this._selectedPeriodId==="best_window"?"active":""} ${q?"is-live-now":""}">
          <div class="planner-left">
            <div class="planner-title">
              <ha-icon icon="${q?"mdi:leaf":"mdi:washing-machine"}"></ha-icon>
              <span>${re("planner.label",e)}</span>
              ${q?`<span class="planner-active-badge">${re("planner.active_now",e)}</span>`:""}
            </div>
            <button type="button" class="planner-result" ${k?'data-period-id="best_window"':"disabled"}>
              ${k?`${z} (${re("planner.average_prefix",e)} ${Ae(k.averagePrice,e,this._hass)} ${o})`:re("planner.no_window",e)}
            </button>
          </div>
          <div class="duration-pills">
            ${[1,2,3,4].map(M=>`
              <button type="button" class="dur-btn ${this._windowHours===M?"active":""}" data-window-hours="${M}">
                ${M}${re("unit.hour_short",e)}
              </button>
            `).join("")}
          </div>
        </div>
      `:"",fe=this._renderPriceBreakdown(r,e,o),Se=this._config.show_periods&&E.length?`
        <div class="periods-list">
          <div class="periods-title">${re("blocks.upcoming_title",e)}</div>
          <div class="periods-grid">
            ${E.map(M=>{let W=this._selectedPeriodId===M.id,Z=b==="both"&&d?`${M.dayOffset===0?re("status.today",e):re("status.tomorrow",e)} `:"";return`
                  <button
                    type="button"
                    class="period-chip ${W?"active":""}"
                    data-period-id="${M.id}"
                  >
                    <span class="period-dot" style="background-color: ${this._tierColorCss(M.tier)};"></span>
                    <span class="period-text">
                      <span class="period-time">${Z}${Qt(M.start)}\u2013${Qt(M.end)}</span>
                      <span class="period-meta">${re(`tier.${M.tier}`,e)} \xB7 ${re("planner.average_prefix",e)} ${Ae(M.averagePrice,e,this._hass)}</span>
                    </span>
                  </button>
                `}).join("")}
          </div>
        </div>
      `:"",le=this._config.show_legend?`
        <div class="legend-row">
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("low")};"></span>
            ${re("legend.cheap",e)}${s.low!==null?` <= ${Ae(s.low,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("medium")};"></span>
            ${re("legend.medium",e)}${s.medium!==null?` >= ${Ae(s.medium,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("high")};"></span>
            ${re("legend.expensive",e)}${s.high!==null?` >= ${Ae(s.high,e,this._hass)}`:""}
          </span>
          ${v?`
            <span class="legend-item">
              <span class="legend-dot" style="background-color: ${this._tierColorCss("extreme")};"></span>
              ${re("legend.extreme",e)}
            </span>
          `:""}
        </div>
      `:"";this.shadowRoot.innerHTML=`
      <ha-card>
        <div class="card-content">
          <div class="header-row">
            <div class="header-left">
              <div class="title-line">
                <ha-icon icon="mdi:flash" class="title-icon" style="color: ${this._tierColorCss(N)};"></ha-icon>
                <span class="card-title">${n}</span>
              </div>
              <div class="now-price-line">
                <span class="now-price">${Ae(A,e,this._hass)}</span>
                <span class="now-unit">${o}</span>
                <span class="tier-pill" style="background-color: color-mix(in srgb, ${this._tierColorCss(N)} 18%, transparent); color: ${this._tierColorCss(N)};">
                  ${re(`tier.${N}`,e)}
                </span>
              </div>
            </div>
            <div class="segmented-control" role="tablist">
              <button type="button" class="seg-btn ${this._viewMode==="chart"?"active":""}" data-view="chart">
                <ha-icon icon="mdi:chart-bar"></ha-icon>
                <span>${re("view.chart",e)}</span>
              </button>
              <button type="button" class="seg-btn ${this._viewMode==="timeline"?"active":""}" data-view="timeline">
                <ha-icon icon="mdi:view-week-outline"></ha-icon>
                <span>${re("view.timeline",e)}</span>
              </button>
            </div>
          </div>

          <div class="controls-row">
            <div class="range-pills">
              <button type="button" class="pill-btn ${b==="today"?"active":""}" data-range="today">
                ${re("status.today",e)}
              </button>
              <button type="button" class="pill-btn ${b==="tomorrow"?"active":""} ${d?"":"disabled"}" data-range="tomorrow" ${d?"":"disabled"}>
                ${re("status.tomorrow",e)}
              </button>
              <button type="button" class="pill-btn ${b==="both"?"active":""}" data-range="both">
                ${re("status.both_days",e)}
              </button>
            </div>
            ${d?"":`<span class="pending-note">${re("status.tomorrow_pending",e)}</span>`}
          </div>

          ${T||C?`<div class="inspect-bar" data-inspect-bar>${this._buildInspectBarHtml(T,C)}</div>`:""}

          ${Y}
          ${pe}
          ${ge}
          ${fe}
          ${Se}
          ${le}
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
    `,this._bindEvents()}_attachScrubbing(e,t){let n=!1,r=!1,a=!1,o=!1,s=null,l=null,c=null,d=0,u=0,h=null;e.addEventListener("pointerdown",g=>{if(g.pointerType==="mouse"&&g.button!==0)return;let m=t(g.clientX);if(m&&(n=!0,this._isScrubbing=!0,r=!1,a=!1,s=this._lockedSlotKey,l=this._selectedPeriodId,o=!l&&s===m,c=m,d=g.clientX,u=g.clientY,h=g.pointerId,g.pointerType==="mouse")){try{e.setPointerCapture(g.pointerId)}catch{}this._updateSelectionDom(m,{lock:!0})}}),e.addEventListener("pointermove",g=>{if(n){if(h!==null&&g.pointerId!==h)return;let m=Math.abs(g.clientX-d),f=Math.abs(g.clientY-u);if(!r&&m>6&&m>=f){r=!0;try{e.setPointerCapture(g.pointerId)}catch{}c&&this._updateSelectionDom(c,{lock:!0})}if(r||g.pointerType==="mouse"){g.cancelable&&g.preventDefault();let b=t(g.clientX);b&&b!==this._selectedSlotKey&&(a=!0,this._updateSelectionDom(b,{lock:!0}))}return}if(g.pointerType==="mouse"&&!this._selectedPeriodId){let m=t(g.clientX);m&&m!==this._selectedSlotKey&&this._updateSelectionDom(m,{lock:!1})}}),e.addEventListener("pointerleave",g=>{g.pointerType==="mouse"&&!n&&!this._selectedPeriodId&&this._selectedSlotKey!==this._lockedSlotKey&&this._updateSelectionDom(this._lockedSlotKey,{lock:!1})});let p=g=>{if(!(!n||h!==null&&g.pointerId!==h)){if(h!==null)try{e.hasPointerCapture?.(h)&&e.releasePointerCapture(h)}catch{}if(g.type==="pointercancel"?l?(this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=l,this._render()):this._selectedSlotKey!==s&&this._updateSelectionDom(s,{lock:!0}):g.type==="pointerup"&&!a&&!r&&(o?this._updateSelectionDom(null,{lock:!0}):c&&this._updateSelectionDom(c,{lock:!0})),n=!1,this._isScrubbing=!1,r=!1,c=null,h=null,this._hasDeferredRender){this._hasDeferredRender=!1;let m=this._computeStateSignature();m!==this._lastStateSignature&&(this._lastStateSignature=m,this._render())}}};e.addEventListener("pointerup",p),e.addEventListener("pointercancel",p),e.addEventListener("lostpointercapture",p)}_bindEvents(){let e=this.shadowRoot,t=this._renderContext;if(!e)return;e.querySelectorAll("[data-view]").forEach(r=>{r.addEventListener("click",()=>{this._viewMode=r.getAttribute("data-view"),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-range]").forEach(r=>{r.addEventListener("click",()=>{r.disabled||(this._rangeMode=r.getAttribute("data-range"),this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._savePreferences(),this._render())})}),e.querySelectorAll("[data-window-hours]").forEach(r=>{r.addEventListener("click",()=>{this._windowHours=Number(r.getAttribute("data-window-hours")),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-reset-now]").forEach(r=>{r.addEventListener("click",()=>{this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._render()})}),e.querySelectorAll("[data-period-id]").forEach(r=>{r.addEventListener("click",()=>{if(r.disabled)return;let a=r.getAttribute("data-period-id");this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=this._selectedPeriodId===a?null:a,this._render()})}),e.querySelectorAll(".kpi-tile[data-slot-key]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-slot-key"),s=!this._selectedPeriodId&&this._lockedSlotKey===a?null:a;this._updateSelectionDom(s,{lock:!0}),s===null&&r.blur()})});let n=e.querySelector(".price-svg");if(n&&this._chartGeometry&&t?.visibleSlots?.length){let{svgWidth:r,paddingLeft:a,plotWidth:o,slotCount:s}=this._chartGeometry;this._attachScrubbing(n,l=>{let c=n.getBoundingClientRect();if(!c.width)return null;let u=((l-c.left)/c.width*r-a)/o,h=Math.min(s-1,Math.max(0,Math.floor(u*s)));return t.visibleSlots[h]?.key||null}),e.querySelectorAll(".bar-group").forEach(l=>{l.addEventListener("keydown",c=>{if(c.key==="Enter"||c.key===" "){c.preventDefault();let d=l.getAttribute("data-slot-key"),u=!this._selectedPeriodId&&this._lockedSlotKey===d;this._updateSelectionDom(u?null:d,{lock:!0})}})})}e.querySelectorAll(".timeline-ribbon").forEach(r=>{let o=Number(r.getAttribute("data-day-offset"))===1?t?.tomorrowSlots:t?.todaySlots;o?.length&&this._attachScrubbing(r,s=>{let l=r.getBoundingClientRect();if(!l.width)return null;let c=(s-l.left)/l.width,d=Math.min(o.length-1,Math.max(0,Math.floor(c*o.length)));return o[d]?.key||null})})}};customElements.get("mj-energy-price-card")||customElements.define("mj-energy-price-card",kr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-energy-price-card")||window.customCards.push({type:"mj-energy-price-card",name:"MJ Energy price card",description:"Interactive native-look electricity price chart and timeline with GUI configuration, hybrid thresholds, live threshold lines, period highlighting, and cheapest window planner.",preview:!0});var nc=/^[a-z][a-z0-9_]*(\.[a-z0-9_]+){2,}$/i,rc=new Set(["com","org","net","tv","dk","se","no","de","uk","eu","io","app","apps","android","androidtv","atv","google","googleplay","livingroom","leanback","dtv","osat","ninja","client","mobile","player","release"]),ct={"com.netflix.ninja":{name:"Netflix",icon:"mdi:netflix"},"com.netflix.mediaclient":{name:"Netflix",icon:"mdi:netflix"},"com.google.android.youtube.tv":{name:"YouTube",icon:"mdi:youtube"},"com.google.android.youtube.tvkids":{name:"YouTube Kids",icon:"mdi:youtube"},"com.google.android.youtube.tvmusic":{name:"YouTube Music",icon:"mdi:youtube"},"com.google.android.youtube":{name:"YouTube",icon:"mdi:youtube"},"com.disney.disneyplus":{name:"Disney+",icon:"mdi:television-play"},"com.amazon.amazonvideo.livingroom":{name:"Prime Video",icon:"mdi:television-play"},"com.amazon.avod.thirdpartyclient":{name:"Prime Video",icon:"mdi:television-play"},"com.wbd.stream":{name:"Max",icon:"mdi:television-play"},"com.hbo.hbonow":{name:"Max",icon:"mdi:television-play"},"com.apple.atve.androidtv.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.apple.atve.sony.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.spotify.tv.android":{name:"Spotify",icon:"mdi:spotify"},"com.plexapp.android":{name:"Plex",icon:"mdi:plex"},"org.jellyfin.androidtv":{name:"Jellyfin",icon:"mdi:television-play"},"org.xbmc.kodi":{name:"Kodi",icon:"mdi:kodi"},"tv.twitch.android.app":{name:"Twitch",icon:"mdi:twitch"},"com.skyshowtime.skyshowtime.google":{name:"SkyShowtime",icon:"mdi:television-play"},"com.discovery.dplus":{name:"Discovery+",icon:"mdi:television-play"},"tv.pluto.android":{name:"Pluto TV",icon:"mdi:television-play"},"com.valvesoftware.steamlink":{name:"Steam Link",icon:"mdi:steam"},"com.nvidia.geforcenow":{name:"GeForce NOW",icon:"mdi:gamepad-variant"},"dk.dr.drtv":{name:"DRTV",icon:"mdi:television-classic"},"dk.dr.tv":{name:"DRTV",icon:"mdi:television-classic"},"dk.tv2.tv2play":{name:"TV 2 Play",icon:"mdi:television-play"},"dk.tv2.play":{name:"TV 2 Play",icon:"mdi:television-play"},"com.viaplay.android":{name:"Viaplay",icon:"mdi:television-play"},"dk.yousee.tv":{name:"YouSee TV",icon:"mdi:television-classic"},"dk.norlys.play":{name:"Norlys Play",icon:"mdi:television-play"},"com.allente.tv":{name:"Allente",icon:"mdi:television-classic"},"se.svt.android.svtplay":{name:"SVT Play",icon:"mdi:television-classic"},"no.nrk.tv":{name:"NRK TV",icon:"mdi:television-classic"},"com.dazn":{name:"DAZN",icon:"mdi:television-play"},"com.sony.dtv.livingdecor":{name:"Living Decor",icon:"mdi:image-frame"},"com.sony.dtv.tvx":{name:"Live TV",icon:"mdi:television-classic"},"com.sony.dtv.osat.video":{name:"Media Player",icon:"mdi:play-box-outline"},"com.sony.dtv.braviasyncmenu":{name:"BRAVIA Sync",icon:"mdi:hdmi-port"},"com.sony.dtv.settings":{name:"Settings",icon:"mdi:cog"},"com.google.android.tv":{name:"Live TV",icon:"mdi:television-classic"},"com.google.android.tvlauncher":{name:"Home",icon:"mdi:home"},"com.google.android.apps.tv.launcherx":{name:"Google TV",icon:"mdi:home"},"com.google.android.backdrop":{name:"Ambient mode",icon:"mdi:image-frame"},"com.google.android.videos":{name:"Google TV",icon:"mdi:movie-open-outline"},"com.google.android.apps.mediashell":{name:"Chromecast",icon:"mdi:cast-connected"},"com.android.vending":{name:"Google Play",icon:"mdi:google-play"},"com.android.tv.settings":{name:"Settings",icon:"mdi:cog"}};function mn(i){let e=String(i||"").trim();return!!e&&nc.test(e)}function ac(i){let e=String(i||"").trim();if(!e)return"";let t=ct[e.toLowerCase()];if(t)return t.name;let n=e.split(".").filter(Boolean),r="";for(let o=n.length-1;o>=0;o-=1){let s=n[o];if(!rc.has(s.toLowerCase())){r=s;break}}r||(r=n[n.length-1]||e);let a=r.replace(/[_-]+/g," ").replace(/([a-z])([A-Z])/g,"$1 $2").trim();return a?a.charAt(0).toUpperCase()+a.slice(1):e}function ro(i){let e=String(i?.entity_picture_local||i?.entity_picture||"").trim();return!e||e.toLowerCase()==="none"?"":e}function oc(i,e){if(!i?.states||!i?.entities)return{activity:"",pictureUrl:""};let t=i.entities[e],n=t?.device_id||null,r=t?.area_id||(n?i.devices?.[n]?.area_id:null)||null,a="",o="",s="",l="";for(let[c,d]of Object.entries(i.states)){if(!d||c===e)continue;let u=c.startsWith("remote."),h=c.startsWith("media_player.");if(!u&&!h)continue;let p=i.entities[c],g=p?.platform==="androidtv_remote",m=!!(n&&p?.device_id===n),f=p?.area_id||(p?.device_id?i.devices?.[p.device_id]?.area_id:null)||null,b=!!(r&&f===r&&g);if(!m&&!b)continue;let _=String(d.state||"").toLowerCase();if(["off","standby","unavailable","unknown"].includes(_))continue;let y=d.attributes||{},v=u?String(y.current_activity||"").trim():String(y.app_name||y.source||"").trim(),w=ro(y);m?(!a&&v&&(a=v),!o&&w&&(o=w)):b&&(!s&&v&&(s=v),!l&&w&&(l=w))}return{activity:a||s,pictureUrl:o||l}}var no=new WeakMap;function sc(i,e){if(!i||!e)return{activity:"",pictureUrl:""};let t=no.get(i);if(t||(t=new Map,no.set(i,t)),t.has(e))return t.get(e);let n=oc(i,e);return t.set(e,n),n}function jt(i,e,t){let n=i?.states?.[e]?.attributes||{},r=String(t||"").trim(),a=String(n.app_id||"").trim(),o=r.toLowerCase(),s=a.toLowerCase(),l=ro(n),c=()=>sc(i,e),d=()=>l||c().pictureUrl;if(mn(r)){let p=c(),g=p.activity;if(g&&!mn(g)){let m=ct[o]||ct[s]||null;return{name:g,icon:m?.icon||"mdi:television-play",pictureUrl:l||p.pictureUrl,isPackageMapped:!0}}}if(o&&ct[o])return{name:ct[o].name,icon:ct[o].icon,pictureUrl:d(),isPackageMapped:!0};if(s&&ct[s])return!r||mn(r)?{name:ct[s].name,icon:ct[s].icon,pictureUrl:d(),isPackageMapped:!0}:{name:r,icon:ct[s].icon,pictureUrl:d(),isPackageMapped:!1};if(mn(r)){let p=c(),g=p.activity;if(g){let m=g.toLowerCase();if(ct[m])return{name:ct[m].name,icon:ct[m].icon,pictureUrl:l||p.pictureUrl,isPackageMapped:!0}}return{name:ac(r),icon:"mdi:apps",pictureUrl:l||p.pictureUrl,isPackageMapped:!0}}let u=c(),h=u.activity?ct[u.activity.toLowerCase()]:null;return{name:r,icon:h?.icon||null,pictureUrl:l||u.pictureUrl,isPackageMapped:!1}}var Sr={en:{"card.name":"MJ Media player card","card.description":"State-aware native-style card for TVs, smart displays, and standalone media players.","state.off":"Off","state.standby":"Standby","state.idle":"Idle","state.on":"On","state.playing":"Playing","state.paused":"Paused","state.buffering":"Buffering","state.unavailable":"Unavailable","state.unknown":"Unknown","action.turn_on":"Turn on","action.turn_off":"Turn off","action.play":"Play","action.pause":"Pause","action.stop":"Stop","action.previous":"Previous","action.next":"Next","action.mute":"Mute","action.unmute":"Unmute","action.volume":"Volume","action.volume_down":"Volume down","action.volume_up":"Volume up","action.source":"Source","editor.entity":"Media player entity","editor.name":"Name (optional)","editor.show_source_picker":"Show source selector"},da:{"card.name":"MJ Medieafspiller-kort","card.description":"Tilstandsbevidst kort til TV, smart displays og medieafspillere.","state.off":"Slukket","state.standby":"Standby","state.idle":"Inaktiv","state.on":"T\xE6ndt","state.playing":"Afspiller","state.paused":"Sat p\xE5 pause","state.buffering":"Indl\xE6ser","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","action.turn_on":"T\xE6nd","action.turn_off":"Sluk","action.play":"Afspil","action.pause":"Pause","action.stop":"Stop","action.previous":"Forrige","action.next":"N\xE6ste","action.mute":"Sl\xE5 lyd fra","action.unmute":"Sl\xE5 lyd til","action.volume":"Lydstyrke","action.volume_down":"Skru ned","action.volume_up":"Skru op","action.source":"Kilde","editor.entity":"Medieafspiller-entitet","editor.name":"Navn (valgfrit)","editor.show_source_picker":"Vis kildev\xE6lger"}},lc=1,so=4,cc=8,dc=16,uc=32,hc=128,pc=256,mc=1024,gc=2048,fc=4096,_c=16384,ao=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,zi=new Map,bc=5*60*1e3;function yc(i){let e=zi.get(i);return e?Date.now()-e>bc?(zi.delete(i),!1):!0:!1}function vc(i){i&&(zi.size>100&&zi.clear(),zi.set(i,Date.now()))}function wc(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ue(i,e="en"){return(Sr[e]||Sr.en)[i]??Sr.en[i]??i}function Bi(i){return String(i??"").toLowerCase().replace(/[^a-z0-9æøå]+/g,"")}function Ee(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function xt(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function oo(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let n=t?.device_id||null,r=new Set;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;if(a.area_id)return a.area_id;n=a.parent_device_id||a.via_device_id||null}return null}function xc(i,e,t){let n=i?.attributes||{};if(n.icon)return n.icon;let r=String(n.device_class||"").toLowerCase();return r==="tv"?t?"mdi:television":"mdi:television-off":r==="receiver"?"mdi:audio-video":e?.platform==="cast"?t?"mdi:cast-connected":"mdi:cast":t?"mdi:speaker":"mdi:speaker-off"}function kc(i,e){let t=oo(i,e);if(!t||!i?.states)return null;for(let[n,r]of Object.entries(i.states)){if(!n.startsWith("media_player.")||n===e||!r)continue;let a=r.attributes||{};if(a.device_class==="tv"||oo(i,n)!==t||!(Number(a.supported_features||0)&so))continue;let s=String(a.source||"").trim(),l=String(a.media_title||a.app_name||"").trim();if(s&&ao.test(s)||l&&ao.test(l))return n}return null}function Sc(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,c=h=>{let p=i.getBoundingClientRect(),g=p.width>0?Math.max(0,Math.min(1,(h-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+g*(n-t))},d=h=>{let p=Math.max(t,Math.min(n,Number(h))),g=n>t?(p-t)/(n-t):0,m=g*100;return i.style.setProperty("--slider-pct",`${m.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",h=>{if(!(r||h.button>0))if(h.stopPropagation(),o=h.pointerId,s=h.clientX,l=h.clientY,h.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let p=d(c(h.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==o||a==="idle"||a==="cancelled")return;let p=h.clientX-s,g=h.clientY-l;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){h.stopPropagation();let m=d(c(h.clientX));e.onInput?.(m)}});let u=(h,p)=>{if(h.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!p){let m=d(c(h.clientX));e.onCommit?.(m)}e.onDragEnd?.()}else if(g==="pending"&&!p){let m=d(c(h.clientX));e.onInput?.(m),e.onCommit?.(m)}};i.addEventListener("pointerup",h=>u(h,!1)),i.addEventListener("pointercancel",h=>u(h,!0)),i.addEventListener("lostpointercapture",h=>{a==="dragging"&&h.pointerId===o&&u(h,!0)}),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(r)return;let p=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let m=d(p+g);e.onInput?.(m),e.onCommit?.(m)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let m=d(p-g);e.onInput?.(m),e.onCommit?.(m)}})}var Er=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._isDraggingVolume=!1,this._hasPendingRender=!1,this._volumeCommitTimer=null,this._hassThrottleTimer=null,this._closeDropdownMenu=null}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"media_player"}}},{name:"name",selector:{text:{}}},{name:"show_source_picker",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ue(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("media_player."))||"",name:"",show_source_picker:!0}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-media-player-card");this._closeSourceMenu(),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._config={name:"",show_source_picker:!0,...e},this._lastRenderSignature="",this._hass&&this._evaluateAndRender(!0)}connectedCallback(){this._config?.entity&&this._hass&&this._evaluateAndRender(!0)}disconnectedCallback(){this._closeSourceMenu(),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._isDraggingVolume=!1,this._hasPendingRender=!1}set hass(e){if(this._hass=e,!(!this._config?.entity||!this.isConnected)){if(this._isDraggingVolume||this._closeDropdownMenu){this._hasPendingRender=!0;return}if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingVolume&&!this._closeDropdownMenu&&this._evaluateAndRender(!1)},150))}}_evaluateAndRender(e=!1){let t=this._collectSnapshot(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){let e=this._hass?.states?.[this._config?.entity]?.state||"off";return["on","playing","paused","buffering"].includes(e)?3:1}getGridOptions(){return{columns:6,min_columns:6,rows:"auto"}}_collectSnapshot(){let e=this._hass,t=this._config,n=wc(t,e),r=t.entity,a=e?.states?.[r]||null,o=e?.entities?.[r]||null,s=a?.attributes||{},l=String(a?.state||"unavailable").toLowerCase(),c=l==="unavailable"||l==="unknown",d=l==="playing",u=l==="paused",h=l==="buffering",p=d||u||h||l==="on",g=String(s.device_class||"").toLowerCase()==="tv",m=Number(s.supported_features||0),f=(m&hc)!==0,b=(m&pc)!==0,_=(m&_c)!==0,y=(m&lc)!==0,v=(m&fc)!==0,w=(m&dc)!==0,k=(m&uc)!==0,E=(m&gc)!==0,x=r,C=a,S=m;if(p&&g){let Re=kc(e,r);Re&&e?.states?.[Re]&&(x=Re,C=e.states[Re],S=Number(C.attributes?.supported_features||0))}let T=C?.attributes||{},L=(S&so)!==0,A=(S&mc)!==0,I=(S&cc)!==0,N=Number(T.volume_level),D=T.volume_level!==void 0&&T.volume_level!==null&&!Number.isNaN(N),R=D?Math.max(0,Math.min(100,Math.round(N*100))):0,P=!!T.is_volume_muted,B=String(s.media_title||"").trim(),X=String(s.app_name||"").trim(),J=String(s.source||"").trim(),F=g?jt(e,r,B):{name:B,icon:null},ee=g?jt(e,r,X):{name:X,icon:null},j=g?jt(e,r,J):{name:J,icon:null},z=t.name||s.friendly_name||r,Y=xc(a,o,p),ae=p&&!s.icon&&(F.icon||ee.icon||j.icon)||Y,pe=Ue(`state.${l}`,n),ye=s.entity_picture_local||s.entity_picture||g&&(F.pictureUrl||ee.pictureUrl||j.pictureUrl)||"",ve=String(ye||"").trim(),xe=ve&&ve.toLowerCase()!=="none"&&!yc(ve)?ve:"",q=F.name||B,ge=String(s.media_artist||s.media_series_title||s.media_album_name||"").trim(),fe=ee.name||X,Se=J,le=j.name||J,M=Array.isArray(s.source_list)?s.source_list.filter(Re=>typeof Re=="string"&&Re.trim()):[],W=_||y||v,Z=t.show_source_picker!==!1&&E&&M.length>0,Q=Bi(q),ce=Bi(ge),me=Bi(fe),K=Bi(le),te=Bi(z),ne=!Q||K&&Q===K||me&&Q===me||te&&Q===te,Oe=d||u||h?pe:!Z&&le&&K!==te?le:"",$e="",gt="";if(ne)Z?($e="",gt=Oe?"":pe):($e=le||fe||"",gt=$e&&$e!==pe?pe:$e?"":pe);else{$e=q;let Re=[];ge&&ce!==Q&&Re.push(ge),!Z&&fe&&me!==Q&&me!==ce?Re.push(fe):!Z&&le&&K!==Q&&K!==ce&&Re.push(le),gt=Re.join(" \xB7 ")}return{language:n,entityId:r,isTv:g,displayName:z,icon:ae,rawState:l,stateLabel:pe,isUnavailable:c,isActive:p,isPlaying:d,isPaused:u,isBuffering:h,pictureUrl:xe,activeBadge:Oe,primaryLine:$e,secondaryLine:gt,supportsTurnOn:f,supportsTurnOff:b,supportsPlay:_,supportsPause:y,supportsStop:v,supportsPrevious:w,supportsNext:k,canControlPlayback:W,showSourcePicker:Z,currentSource:Se,currentSourceLabel:le,sourceList:M,volumeEntityId:x,supportsVolumeSet:L,supportsVolumeStep:A,supportsVolumeMute:I,hasNumericVolume:D,volumePercent:R,isMuted:P}}_computeSignature(e=null){let t=e||this._collectSnapshot();return[t.language,t.displayName,t.icon,t.rawState,t.pictureUrl,t.activeBadge,t.primaryLine,t.secondaryLine,t.supportsTurnOn?1:0,t.supportsTurnOff?1:0,t.canControlPlayback?1:0,t.supportsPrevious?1:0,t.supportsNext?1:0,t.showSourcePicker?1:0,t.currentSource,t.sourceList.join(","),t.volumeEntityId,t.supportsVolumeSet?1:0,t.supportsVolumeStep?1:0,t.supportsVolumeMute?1:0,t.hasNumericVolume?t.volumePercent:-1,t.isMuted?1:0].join("|")}_closeSourceMenu(){if(typeof this._closeDropdownMenu=="function"){let t=this._closeDropdownMenu;this._closeDropdownMenu=null,t()}let e=this.shadowRoot?.getElementById("source-trigger-btn");e&&(e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"))}_openSourceMenu(e,t){if(this._closeSourceMenu(),!e||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;let n=t.sourceList.map(r=>{let a=t.isTv?jt(this._hass,t.entityId,r):{name:r,icon:null};return{value:r,label:a.name||r,icon:a.icon||""}});this._closeDropdownMenu=hn({hostElement:this,triggerElement:e,items:n,selectedValue:t.currentSource,ariaLabel:Ue("action.source",t.language),onSelect:r=>{!r||r===t.currentSource||(xt("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:r}))},onClose:()=>{this._closeDropdownMenu=null,this._hasPendingRender&&this.isConnected&&!this._isDraggingVolume&&(this._hasPendingRender=!1,this._evaluateAndRender(!1))}})}_openMoreInfo(){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(e=null){if(!this.shadowRoot||!this._config?.entity)return;let t=e||this._collectSnapshot();this._closeSourceMenu();let n=t.isMuted?"mdi:volume-off":t.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",r=t.isPlaying?t.supportsPause?"mdi:pause":"mdi:stop":"mdi:play",a=t.isPlaying?t.supportsPause?Ue("action.pause",t.language):Ue("action.stop",t.language):Ue("action.play",t.language),o=t.isActive?`
        <div class="active-header" id="player-header" role="button" tabindex="0" aria-label="${Ee(t.displayName)}">
          <span class="art-slot" id="art-slot">
            ${t.pictureUrl?`<img class="art-img" id="art-img" src="${Ee(t.pictureUrl)}" alt="" />`:`<span class="active-icon"><ha-icon icon="${Ee(t.icon)}"></ha-icon></span>`}
          </span>
          <div class="active-meta">
            <div class="active-title-row">
              <span class="player-name">${Ee(t.displayName)}</span>
              ${t.activeBadge?`<span class="state-chip ${t.isPlaying?"is-playing":""}">${Ee(t.activeBadge)}</span>`:""}
            </div>
            ${t.primaryLine?`<span class="media-primary">${Ee(t.primaryLine)}</span>`:""}
            ${t.secondaryLine?`<span class="media-secondary">${Ee(t.secondaryLine)}</span>`:""}
          </div>
          ${t.supportsTurnOff?`
                <button
                  type="button"
                  class="icon-btn power-off-btn"
                  id="power-off-btn"
                  aria-label="${Ee(Ue("action.turn_off",t.language))}"
                  title="${Ee(Ue("action.turn_off",t.language))}"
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
                                aria-label="${Ee(Ue("action.previous",t.language))}"
                              >
                                <ha-icon icon="mdi:skip-previous"></ha-icon>
                              </button>
                            `:""}
                        <button
                          type="button"
                          class="icon-btn play-btn"
                          id="play-pause-btn"
                          aria-label="${Ee(a)}"
                        >
                          <ha-icon icon="${r}"></ha-icon>
                        </button>
                        ${t.supportsNext?`
                              <button
                                type="button"
                                class="icon-btn"
                                id="next-btn"
                                aria-label="${Ee(Ue("action.next",t.language))}"
                              >
                                <ha-icon icon="mdi:skip-next"></ha-icon>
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
                        aria-label="${Ee(Ue("action.source",t.language))}"
                      >
                        <ha-icon class="source-lead-icon" icon="mdi:import"></ha-icon>
                        <span class="source-trigger-label">${Ee(t.currentSourceLabel||Ue("action.source",t.language))}</span>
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
                        aria-label="${Ee(Ue(t.isMuted?"action.unmute":"action.mute",t.language))}"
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
                  aria-label="${Ee(Ue("action.volume",t.language))}"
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
                    aria-label="${Ee(Ue("action.volume_down",t.language))}"
                  >
                    <ha-icon icon="mdi:volume-minus"></ha-icon>
                  </button>
                  ${t.supportsVolumeMute?`
                        <button
                          type="button"
                          class="step-btn ${t.isMuted?"is-muted":""}"
                          id="mute-btn"
                          aria-label="${Ee(Ue(t.isMuted?"action.unmute":"action.mute",t.language))}"
                        >
                          <ha-icon icon="${t.isMuted?"mdi:volume-off":"mdi:volume-mute"}"></ha-icon>
                        </button>
                      `:""}
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-up-btn"
                    aria-label="${Ee(Ue("action.volume_up",t.language))}"
                  >
                    <ha-icon icon="mdi:volume-plus"></ha-icon>
                  </button>
                </div>
              `:""}
      `:`
        <div class="idle-row" id="player-header" role="button" tabindex="0" aria-label="${Ee(t.displayName)}">
          <span class="idle-icon ${t.isUnavailable?"is-unavailable":""}">
            <ha-icon icon="${Ee(t.icon)}"></ha-icon>
          </span>
          <div class="idle-meta">
            <span class="player-name">${Ee(t.displayName)}</span>
            <span class="player-state">${Ee(t.stateLabel)}</span>
          </div>
          ${t.supportsTurnOn&&!t.isUnavailable?`
                <button
                  type="button"
                  class="icon-btn power-on-btn"
                  id="power-on-btn"
                  aria-label="${Ee(Ue("action.turn_on",t.language))}"
                  title="${Ee(Ue("action.turn_on",t.language))}"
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
      <ha-card class="${t.isActive?"is-active":""}">
        ${o}
      </ha-card>
    `,this._bindEvents(t)}_bindEvents(e){let t=this.shadowRoot.getElementById("player-header");t?.addEventListener("click",s=>{s.target.closest("button")||(xt("selection"),this._openMoreInfo())}),t?.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),xt("selection"),this._openMoreInfo())});let n=this.shadowRoot.getElementById("art-img");n&&e.pictureUrl&&n.addEventListener("error",()=>{vc(e.pictureUrl);let s=this.shadowRoot?.getElementById("art-slot");s&&(s.innerHTML=`<span class="active-icon"><ha-icon icon="${Ee(e.icon)}"></ha-icon></span>`)}),this.shadowRoot.getElementById("power-on-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","turn_on",{entity_id:e.entityId})}),this.shadowRoot.getElementById("power-off-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),this.shadowRoot.getElementById("prev-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),this.shadowRoot.getElementById("play-pause-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light");let l=e.isPlaying?e.supportsPause?"media_pause":"media_stop":e.supportsPlay?"media_play":"media_play_pause";this._hass?.callService("media_player",l,{entity_id:e.entityId})}),this.shadowRoot.getElementById("next-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId})});let r=this.shadowRoot.getElementById("source-trigger-btn");r?.addEventListener("click",s=>{s.stopPropagation(),xt("selection"),this._closeDropdownMenu?this._closeSourceMenu():this._openSourceMenu(r,e)}),this.shadowRoot.getElementById("mute-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.volumeEntityId,is_volume_muted:!e.isMuted})}),this.shadowRoot.getElementById("vol-down-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","volume_down",{entity_id:e.volumeEntityId})}),this.shadowRoot.getElementById("vol-up-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","volume_up",{entity_id:e.volumeEntityId})});let a=this.shadowRoot.getElementById("volume-slider"),o=this.shadowRoot.getElementById("vol-pct");if(a){let s=l=>{let c=Math.max(0,Math.min(1,Number(l)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.volumeEntityId,volume_level:Number(c.toFixed(2))})};Sc(a,{min:0,max:100,onDragStart:()=>{this._isDraggingVolume=!0},onInput:l=>{o&&(o.textContent=`${l}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,s(Number(a.getAttribute("data-value")??l))},120))},onCommit:l=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),s(l)},onDragEnd:()=>{this._isDraggingVolume=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._lastRenderSignature=this._computeSignature(),this._render())}})}}};customElements.get("mj-media-player-card")||customElements.define("mj-media-player-card",Er);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-media-player-card")||window.customCards.push({type:"mj-media-player-card",name:"MJ Media player card",description:"State-aware native-style card for TVs, smart displays, and standalone media players.",preview:!0});var Ec=1,Tc=2,$c=4,Ac=8,Cc=16,Mc=32,Lc=256,Ic=2048,Nc=32768,Rc=262144,Pc=524288,Tr="mj_music_card_selected_player",$r="mj_music_card_speaker_order",Ar="mj_music_card_recent_searches",lo="mj_music_card_library_view",qi=new Set,Cr={en:{"card.name":"MJ Music card","card.description":"First-party Music Assistant player, global search, library browser, and multi-room grouping.","editor.title":"Card title (optional)","editor.default_tab":"Default tab","editor.tab_library":"Library","editor.tab_search":"Search","editor.tab_speakers":"Speakers","editor.tab_queue":"Queue","tabs.library":"Library","tabs.search":"Search","tabs.speakers":"Speakers","tabs.queue":"Queue","player.idle":"Ready to play","player.paused":"Paused","player.playing":"Playing","player.buffering":"Buffering...","player.loading_track":"Loading {title}...","player.off":"Off","player.no_players":"No Music Assistant speakers found.","player.shuffle":"Shuffle","player.previous":"Previous track","player.play_pause":"Play or pause","player.next":"Next track","player.repeat":"Repeat","player.mute":"Toggle mute","player.volume":"Volume","player.power_off":"Turn off speaker","player.open_ma":"Open Music Assistant","player.more_info":"Open player details","player.manage_group":"Manage speaker group","player.source":"Source","player.select_source":"Select source","search.placeholder":"Search songs, artists, albums, radio, podcasts...","search.clear":"Clear search","search.button":"Search","search.library_only":"Library only","search.empty_prompt":"Search across all connected Music Assistant providers.","search.recent_title":"Recent searches","search.clear_recent":"Clear","search.no_results":"No matching results found.","search.loading":"Searching...","search.error":"Search failed. Check that Music Assistant is online.","type.all":"All","type.track":"Tracks","type.album":"Albums","type.artist":"Artists","type.playlist":"Playlists","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Track","badge.album":"Album","badge.artist":"Artist","badge.playlist":"Playlist","badge.radio":"Radio","badge.podcast":"Podcast","badge.audiobook":"Audiobook","action.play_now":"Play now","action.play_next":"Play next","action.add_queue":"Add to queue","library.favorites":"Favorites","library.refresh":"Refresh","library.view_list":"Switch to list view","library.view_grid":"Switch to grid view","library.loading":"Loading library...","library.empty":"No items in this category yet.","library.error":"Could not load library from Music Assistant.","library.retry":"Try again","speakers.group_hint":"Tap speakers to group with {name}, adjust individual volume, or move music.","speakers.reorder":"Reorder","speakers.reorder_done":"Done","speakers.reorder_reset":"Reset order","speakers.move_up":"Move up","speakers.move_down":"Move down","speakers.main":"Main","speakers.move_here":"Move here","speakers.grouped":"Grouped","speakers.group_error":"Could not update speaker group for {name}.","speakers.transfer_ok":"Moved playback to {name}.","speakers.transfer_error":"Could not move playback to {name}.","queue.now_playing":"Now playing","queue.up_next":"Up next","queue.empty":"The playback queue is currently empty.","queue.external_source":"Playing from an external source. Upcoming queue items are only available for Music Assistant playback.","queue.loading":"Loading queue...","queue.items_count":"{count} tracks in queue","queue.error":"Could not load queue details.","toast.playing":"Starting {title} on {player}...","toast.queued_next":"Playing {title} next on {player}.","toast.queued_add":"Added {title} to queue on {player}.","toast.play_error":"Could not start playback on {player}."},da:{"card.name":"MJ Musikkort","card.description":"F\xF8rsteparts Music Assistant-afspiller med global s\xF8gning, bibliotek og h\xF8jttalergruppering.","editor.title":"Korttitel (valgfri)","editor.default_tab":"Standardfane","editor.tab_library":"Bibliotek","editor.tab_search":"S\xF8g","editor.tab_speakers":"H\xF8jttalere","editor.tab_queue":"K\xF8","tabs.library":"Bibliotek","tabs.search":"S\xF8g","tabs.speakers":"H\xF8jttalere","tabs.queue":"K\xF8","player.idle":"Klar til afspilning","player.paused":"Sat p\xE5 pause","player.playing":"Afspiller","player.buffering":"Indl\xE6ser...","player.loading_track":"Indl\xE6ser {title}...","player.off":"Slukket","player.no_players":"Ingen Music Assistant-h\xF8jttalere fundet.","player.shuffle":"Bland","player.previous":"Forrige nummer","player.play_pause":"Afspil eller pause","player.next":"N\xE6ste nummer","player.repeat":"Gentag","player.mute":"Sl\xE5 lyd til eller fra","player.volume":"Lydstyrke","player.power_off":"Sluk h\xF8jttaler","player.open_ma":"\xC5bn Music Assistant","player.more_info":"\xC5bn afspillerdetaljer","player.manage_group":"Administrer h\xF8jttalergruppe","player.source":"Kilde","player.select_source":"V\xE6lg kilde","search.placeholder":"S\xF8g efter sange, kunstnere, album, radio, podcasts...","search.clear":"Ryd s\xF8gning","search.button":"S\xF8g","search.library_only":"Kun bibliotek","search.empty_prompt":"S\xF8g p\xE5 tv\xE6rs af alle tilsluttede udbydere i Music Assistant.","search.recent_title":"Seneste s\xF8gninger","search.clear_recent":"Ryd","search.no_results":"Ingen matchende resultater fundet.","search.loading":"S\xF8ger...","search.error":"S\xF8gning fejlede. Tjek at Music Assistant k\xF8rer.","type.all":"Alle","type.track":"Numre","type.album":"Album","type.artist":"Kunstnere","type.playlist":"Playlister","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Nummer","badge.album":"Album","badge.artist":"Kunstner","badge.playlist":"Playliste","badge.radio":"Radio","badge.podcast":"Podcast","badge.audiobook":"Lydbog","action.play_now":"Afspil nu","action.play_next":"Afspil n\xE6ste","action.add_queue":"Tilf\xF8j til k\xF8","library.favorites":"Favoritter","library.refresh":"Opdater","library.view_list":"Skift til listevisning","library.view_grid":"Skift til gittervisning","library.loading":"Indl\xE6ser bibliotek...","library.empty":"Ingen elementer i denne kategori endnu.","library.error":"Kunne ikke indl\xE6se bibliotek fra Music Assistant.","library.retry":"Pr\xF8v igen","speakers.group_hint":"Tryk p\xE5 h\xF8jttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.","speakers.reorder":"Sort\xE9r","speakers.reorder_done":"F\xE6rdig","speakers.reorder_reset":"Nulstil r\xE6kkef\xF8lge","speakers.move_up":"Flyt op","speakers.move_down":"Flyt ned","speakers.main":"Hoved","speakers.move_here":"Flyt hertil","speakers.grouped":"Grupperet","speakers.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","speakers.transfer_ok":"Flyttede afspilning til {name}.","speakers.transfer_error":"Kunne ikke flytte afspilning til {name}.","queue.now_playing":"Afspiller nu","queue.up_next":"N\xE6ste i k\xF8en","queue.empty":"Afspilningsk\xF8en er tom lige nu.","queue.external_source":"Afspiller fra en ekstern kilde. Kommende numre i k\xF8en vises kun ved afspilning via Music Assistant.","queue.loading":"Indl\xE6ser k\xF8...","queue.items_count":"{count} numre i k\xF8en","queue.error":"Kunne ikke hente k\xF8detaljer.","toast.playing":"Starter {title} p\xE5 {player}...","toast.queued_next":"Afspiller {title} som n\xE6ste p\xE5 {player}.","toast.queued_add":"Tilf\xF8jede {title} til k\xF8en p\xE5 {player}.","toast.play_error":"Kunne ikke starte afspilning p\xE5 {player}."}};function Ht(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function H(i,e="en",t={}){let r=(Cr[e]||Cr.en)[i]??Cr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function O(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function be(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Dc(i,e){if(e?.music_assistant_path)return String(e.music_assistant_path);let t=i?.panels||{};for(let[n,r]of Object.entries(t)){let a=String(n||"").toLowerCase(),o=String(r?.url_path||n||"");if(a.includes("music_assistant")||a==="mass"||o.toLowerCase().includes("music_assistant"))return o.startsWith("/")?o:`/${o}`}return null}function Mr(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,c=i.classList.contains("mj-seek-slider"),d=p=>{let g=i.getBoundingClientRect();if(g.width<=0)return t;let m=c?Math.max(0,Math.min(1,(p-g.left)/g.width)):Math.max(0,Math.min(1,(p-(g.left+9))/Math.max(1,g.width-18)));return Math.round(t+m*(n-t))},u=p=>{let g=Math.max(t,Math.min(n,Number(p))),m=n>t?(g-t)/(n-t):0,f=m*100;return i.style.setProperty("--slider-pct",`${f.toFixed(1)}%`),i.style.setProperty("--slider-ratio",m.toFixed(4)),i.setAttribute("aria-valuenow",String(g)),i.setAttribute("data-value",String(g)),g};i.addEventListener("pointerdown",p=>{if(!(r||p.button>0))if(p.stopPropagation(),o=p.pointerId,s=p.clientX,l=p.clientY,p.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.();let g=u(d(p.clientX));e.onInput?.(g)}else a="pending"}),i.addEventListener("pointermove",p=>{if(p.pointerId!==o||a==="idle"||a==="cancelled")return;let g=p.clientX-s,m=p.clientY-l;if(a==="pending"){if(Math.abs(m)>=8&&Math.abs(m)>Math.abs(g)){a="cancelled";return}if(Math.abs(g)>=8&&Math.abs(g)>=Math.abs(m)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){p.stopPropagation();let f=u(d(p.clientX));e.onInput?.(f)}});let h=(p,g)=>{if(p.pointerId!==o)return;let m=a;if(a="idle",o=null,i.classList.remove("dragging"),m==="dragging"){if(!g){let f=u(d(p.clientX));e.onCommit?.(f)}e.onDragEnd?.()}else if(m==="pending"&&!g){let f=u(d(p.clientX));e.onInput?.(f),e.onCommit?.(f)}};i.addEventListener("pointerup",p=>h(p,!1)),i.addEventListener("pointercancel",p=>h(p,!0)),i.addEventListener("click",p=>p.stopPropagation()),i.addEventListener("keydown",p=>{if(r)return;let g=Number(i.getAttribute("data-value")??t),m=Math.max(1,Math.round((n-t)/20));if(p.key==="ArrowRight"||p.key==="ArrowUp"){p.preventDefault();let f=u(g+m);e.onInput?.(f),e.onCommit?.(f)}else if(p.key==="ArrowLeft"||p.key==="ArrowDown"){p.preventDefault();let f=u(g-m);e.onInput?.(f),e.onCommit?.(f)}})}function co(i,e){try{let t=window.localStorage.getItem(i);return t?JSON.parse(t)??e:e}catch{return e}}function gn(i,e){try{window.localStorage.setItem(i,JSON.stringify(e))}catch{}}function Vi(i){if(!Number.isFinite(i)||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),r=e%60;return t>0?`${t}:${String(n).padStart(2,"0")}:${String(r).padStart(2,"0")}`:`${n}:${String(r).padStart(2,"0")}`}function uo(i){return String(i||"").replace(/\s*\(Music Assistant\)\s*$/i,"").replace(/\s+Music Assistant\s*$/i,"").trim()}function fn(i){if(!i||typeof i!="object")return"";let e=i.media_item?.album?.image,t=[typeof i.image=="string"?i.image:i.image?.path,i.image_url,i.media_item?.image&&(typeof i.media_item.image=="string"?i.media_item.image:i.media_item.image?.path),i.media_item?.metadata?.images?.[0]?.path,typeof e=="string"?e:e?.path,i.media_item?.album?.metadata?.images?.[0]?.path,i.metadata?.images?.[0]?.path];for(let n of t)if(typeof n=="string"&&n.trim()&&!qi.has(n.trim()))return n.trim();return""}function ho(i){return String(i||"").trim().toLowerCase().replace(/\s+/g," ")}function mo(i){return!i||typeof i!="object"?"":String(i.media_item?.name||i.name||"").trim()}function po(i,e){if(!i||typeof i!="object"||i.active===!1)return!1;let t=String(i.state||"").toLowerCase();if(e?.isPlaying&&t&&["idle","off","standby"].includes(t))return!1;let n=ho(e?.title);if(n){let r=ho(mo(i.current_item));if(!r||r!==n&&!r.includes(n)&&!n.includes(r))return!1}return!0}function _n(i){if(!i||typeof i!="object")return"";let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=Array.isArray(e.artists)?e.artists.map(r=>r?.name).filter(Boolean):e.artist?[typeof e.artist=="string"?e.artist:e.artist?.name].filter(Boolean):[],n=typeof e.album=="string"?e.album:e.album?.name||"";return[t.join(", "),n].filter(Boolean).join(" \xB7 ")}function Lr(i){switch(String(i||"").toLowerCase()){case"album":return"mdi:album";case"artist":return"mdi:account-music";case"playlist":return"mdi:playlist-music";case"radio":return"mdi:radio";case"podcast":return"mdi:podcast";default:return"mdi:music-note"}}function Oc(i){if(!i||typeof i!="object")return[];let e=[["tracks","track"],["albums","album"],["artists","artist"],["playlists","playlist"],["radio","radio"],["podcasts","podcast"],["audiobooks","audiobook"]],t=[],n=new Set;for(let[r,a]of e){let o=i[r];if(Array.isArray(o))for(let s of o){if(!s||typeof s!="object")continue;let l=s.uri||s.item_id||"";!l||n.has(l)||(n.add(l),t.push({uri:l,name:s.name||l,subtitle:_n(s),mediaType:String(s.media_type||a).toLowerCase(),image:fn(s),favorite:s.favorite===!0}))}}if(t.length===0&&Array.isArray(i.items))for(let r of i.items){let a=r?.uri||r?.item_id||"";!a||n.has(a)||(n.add(a),t.push({uri:a,name:r.name||a,subtitle:_n(r),mediaType:String(r.media_type||"track").toLowerCase(),image:fn(r),favorite:r.favorite===!0}))}return t}var Ir=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._progressInterval=null,this._searchDebounceTimer=null,this._volumeCommitTimer=null,this._pendingClearTimer=null,this._pendingTransportTimer=null,this._isDraggingSlider=!1,this._shellMounted=!1,this._resolvedConfigEntryId=null,this._configEntryPromise=null,this._selectedEntityId=null;try{let r=window.localStorage.getItem(Tr);r&&(this._selectedEntityId=r)}catch{}let e=co($r,[]);this._customSpeakerOrder=Array.isArray(e)?e.filter(r=>typeof r=="string"):[];let t=co(Ar,[]);this._recentSearches=Array.isArray(t)?t.filter(r=>typeof r=="string"&&r.trim()).slice(0,5):[],this._activeTab="library",this._reorderMode=!1,this._pendingPlayback=null,this._pendingTransport=null,this._pendingGroupPeers=new Map,this._searchQuery="",this._searchTypeFilter="all",this._searchLibraryOnly=!1,this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._searchRequestSeq=0,this._libraryMediaType="playlist",this._libraryFavoritesOnly=!1;let n="grid";try{let r=window.localStorage.getItem(lo);(r==="list"||r==="grid")&&(n=r)}catch{}this._libraryViewMode=n,this._libraryCache=new Map,this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryRequestSeq=0,this._libraryRetryTimer=null,this._libraryAutoRetries=0,this._queueData=null,this._queueEntityId="",this._queueLoading=!1,this._queueError="",this._lastQueueKey="",this._queueRequestSeq=0,this._queueRetryTimer=null,this._queueRefreshTimer=null,this._speakerVolumeTimers=new Set,this._stripOverflowCleanups=new WeakMap,this._activeStripCleanups=new Set,this._closeSourceDropdown=null,this._lastRoomsSig="",this._lastHeroSig="",this._lastTabsSig="",this._lastSpeakersSig="",this._activeProgressMeta=null}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"library",label:"Library"},{value:"search",label:"Search"},{value:"speakers",label:"Speakers"},{value:"queue",label:"Queue"}]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return H(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{default_tab:"library"}}setConfig(e){this._config={default_tab:"library",...e||{}},["library","search","speakers","queue"].includes(this._config.default_tab)&&(this._activeTab=this._config.default_tab),this._config.config_entry_id&&(this._resolvedConfigEntryId=this._config.config_entry_id),this._renderAll(!0)}connectedCallback(){this._renderAll(!0)}disconnectedCallback(){this._closeSourceMenu(),this._isDraggingSlider=!1;for(let e of this._activeStripCleanups)e();this._activeStripCleanups.clear();for(let e of this._speakerVolumeTimers)window.clearTimeout(e);this._speakerVolumeTimers.clear(),this._queueRefreshTimer!==null&&(window.clearTimeout(this._queueRefreshTimer),this._queueRefreshTimer=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null)}set hass(e){let t=!this._hass;if(this._hass=e,!!this.isConnected){if(t){this._renderAll(!0);return}this._isDraggingSlider||this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingSlider&&this._renderAll(!1)},320))}}_showToast(e){e&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}_clearPendingTransport(){this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._pendingTransport=null}_clearPendingPlayback(){this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingPlayback&&(this._pendingPlayback=null,this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel())}_recordRecentSearch(e){let t=String(e||"").trim();if(!t)return;let n=[t,...this._recentSearches.filter(r=>r.toLowerCase()!==t.toLowerCase())].slice(0,5);this._recentSearches=n,gn(Ar,n)}_discoverSpeakers(){if(!this._hass?.states)return[];let e=new Set(this._config.excluded_entities||[]),t=new Set(this._config.excluded_labels||[]),n=Array.isArray(this._config.entities)?this._config.entities.filter(h=>typeof h=="string"):null,r=this._hass.entities||{},a=this._hass.devices||{},o=this._hass.areas||{},s=this._hass.floors||{},l=n||Object.keys(this._hass.states),c=[];for(let h of l){if(!h.startsWith("media_player.")||e.has(h))continue;let p=this._hass.states[h];if(!p)continue;let g=r[h],m=[],f=g?.device_id||null,b=new Set;for(;f&&!b.has(f)&&m.length<6;){b.add(f);let N=a[f];if(!N)break;m.push(N),f=N.parent_device_id||null}if(!n&&(g?.platform!=="music_assistant"||g&&(g.hidden===!0||g.hidden_by!=null||g.disabled_by!=null)||m.some(N=>N.disabled_by!=null)||t.size>0&&[...Array.isArray(g?.labels)?g.labels:[],...m.flatMap(D=>Array.isArray(D.labels)?D.labels:[])].some(D=>t.has(D))))continue;let _=p.attributes||{},y=Number(_.supported_features||0),v=_.entity_picture_local||_.entity_picture||"",w=v&&!qi.has(v)?v:"",k=typeof _.volume_level=="number"?_.volume_level:null,E=String(_.source||"").trim(),x=Array.isArray(_.source_list)?_.source_list.filter(N=>typeof N=="string"&&N.trim()):[],C=Array.isArray(_.group_members)?_.group_members.filter(N=>typeof N=="string"):[],S=_.device_class==="tv",T=g?.area_id||m.find(N=>N.area_id)?.area_id||"",L=T?o[T]:null,A=L?.floor_id?s[L.floor_id]:null,I=typeof A?.level=="number"?A.level:Number.POSITIVE_INFINITY;c.push({entityId:h,friendlyName:uo(_.friendly_name||h),areaName:L?.name||"",floorLevel:I,state:p.state,isPlaying:p.state==="playing",isPaused:p.state==="paused",isBuffering:p.state==="buffering",isActive:p.state==="playing"||p.state==="paused"||p.state==="buffering",isUnavailable:p.state==="unavailable",title:_.media_title||"",artist:_.media_artist||_.media_series_title||"",album:_.media_album_name||"",pictureUrl:w,icon:_.icon||(S?"mdi:television":"mdi:speaker"),volumePercent:k!==null?Math.round(Math.max(0,Math.min(1,k))*100):50,isMuted:_.is_volume_muted===!0,shuffle:_.shuffle===!0,repeat:String(_.repeat||"off"),mediaDuration:Number(_.media_duration||0),mediaPosition:Number(_.media_position||0),mediaPositionUpdatedAt:_.media_position_updated_at?Date.parse(_.media_position_updated_at):0,groupMembers:C,groupLeaderId:C.length>0?C[0]:h,supportsPause:(y&Ec)!==0,supportsSeek:(y&Tc)!==0,supportsVolume:(y&$c)!==0,supportsMute:(y&Ac)!==0,supportsPrev:(y&Cc)!==0,supportsNext:(y&Mc)!==0,supportsTurnOff:(y&Lc)!==0,supportsSelectSource:(y&Ic)!==0,currentSource:E,sourceList:x,supportsShuffle:(y&Nc)!==0,supportsRepeat:(y&Rc)!==0,supportsGrouping:(y&Pc)!==0,configEntryId:g?.config_entry_id||m[0]?.primary_config_entry||(Array.isArray(m[0]?.config_entries)?m[0].config_entries[0]:null)||null})}let d=this._customSpeakerOrder.length>0?this._customSpeakerOrder:Array.isArray(this._config.speaker_order)?this._config.speaker_order:[],u=new Map(d.map((h,p)=>[h,p]));return c.sort((h,p)=>{let g=u.has(h.entityId)?u.get(h.entityId):Number.POSITIVE_INFINITY,m=u.has(p.entityId)?u.get(p.entityId):Number.POSITIVE_INFINITY;if(g!==m)return g-m;if(h.floorLevel!==p.floorLevel)return h.floorLevel-p.floorLevel;let f=(h.areaName||"zzz").localeCompare(p.areaName||"zzz");return f!==0?f:h.friendlyName.localeCompare(p.friendlyName)})}_pickSelectedSpeaker(e){if(!e.length)return null;if(this._selectedEntityId){let o=e.find(s=>s.entityId===this._selectedEntityId);if(o)return o}let t=e.find(o=>o.isPlaying&&o.groupLeaderId===o.entityId),n=e.find(o=>o.isPlaying),r=e.find(o=>o.isPaused),a=t||n||r||e[0];return this._selectedEntityId=a.entityId,a}async _resolveConfigEntryId(e){if(this._resolvedConfigEntryId)return this._resolvedConfigEntryId;for(let n of e)if(n.configEntryId)return this._resolvedConfigEntryId=n.configEntryId,this._resolvedConfigEntryId;if(this._configEntryPromise)return this._configEntryPromise;this._configEntryPromise=(async()=>{try{let n=await this._hass?.callWS({type:"config_entries/get",domain:"music_assistant"});if(Array.isArray(n)&&n[0]?.entry_id)return this._resolvedConfigEntryId=n[0].entry_id,this._resolvedConfigEntryId}catch{}if(e[0]?.entityId)try{let n=await this._hass?.callWS({type:"config/entity_registry/get",entity_id:e[0].entityId});if(n?.config_entry_id)return this._resolvedConfigEntryId=n.config_entry_id,this._resolvedConfigEntryId}catch{}return null})();let t=await this._configEntryPromise;return this._configEntryPromise=null,t}async _callMaServiceWithResponse(e,t={},n=void 0){let r={type:"call_service",domain:"music_assistant",service:e,service_data:t,return_response:!0};n&&(r.target=n);let a=await this._hass.callWS(r);return a?.response??a}async _playItem(e,t="replace"){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n),a=Ht(this._config,this._hass);if(!r||!e?.uri||!this._hass)return;be("light"),(t==="replace"||t==="play")&&(this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:e.uri,title:e.name,image:e.image||"",speakerId:r.entityId,previousTitle:r.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},1e4),this._renderHero(r,n,a,!0),this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel());let o={entity_id:r.entityId,media_id:e.uri,enqueue:t};e.mediaType&&e.mediaType!=="all"&&(o.media_type=e.mediaType);try{await this._hass.callService("music_assistant","play_media",o);let s=t==="next"?"toast.queued_next":t==="add"?"toast.queued_add":"toast.playing";this._showToast(H(s,a,{title:e.name,player:r.friendlyName})),this._activeTab==="queue"&&this._scheduleQueueRefresh(800)}catch{if(!this.isConnected)return;this._pendingPlayback?.uri===e.uri&&this._clearPendingPlayback(),this._renderAll(!0),this._showToast(H("toast.play_error",a,{player:r.friendlyName}))}}_scheduleQueueRefresh(e=700){this._queueRefreshTimer!==null&&window.clearTimeout(this._queueRefreshTimer),this._queueRefreshTimer=window.setTimeout(()=>{this._queueRefreshTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0)},e)}_closeSourceMenu(){if(typeof this._closeSourceDropdown=="function"){let e=this._closeSourceDropdown;this._closeSourceDropdown=null,e()}}_resolveSourceIcon(e){let t=String(e||"").toLowerCase();return t.includes("music assistant")||t.includes("queue")?"mdi:playlist-music":/\b(tv|hdmi|e?arc|optical|spdif)\b/.test(t)?"mdi:television":t.includes("airplay")||t.includes("cast")||t.includes("spotify")?"mdi:cast-audio":t.includes("bluetooth")?"mdi:bluetooth-audio":t.includes("line")||t.includes("aux")?"mdi:audio-input-stereo-minijack":"mdi:import"}_openSpeakerSourceMenu(e,t,n){if(this._closeSourceMenu(),!e||!t||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;let r=t.sourceList.map(a=>({value:a,label:a,icon:this._resolveSourceIcon(a)}));this._closeSourceDropdown=hn({hostElement:this,triggerElement:e,items:r,selectedValue:t.currentSource,ariaLabel:H("player.select_source",n),onSelect:a=>{!a||a===t.currentSource||(be("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:a}),this._scheduleQueueRefresh(800))},onClose:()=>{this._closeSourceDropdown=null}})}async _runSearch(e=null){let t=(e!==null?e:this._searchQuery).trim();this._searchQuery=t;let n=Ht(this._config,this._hass);if(!t){this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._renderSearchResultsOnly();return}let r=++this._searchRequestSeq;this._searchLoading=!0,this._searchError="",this._renderSearchResultsOnly();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(r!==this._searchRequestSeq)return;if(!o){this._searchLoading=!1,this._searchError=H("search.error",n),this._renderSearchResultsOnly();return}let s={config_entry_id:o,name:t,limit:12,library_only:this._searchLibraryOnly};this._searchTypeFilter!=="all"&&(s.media_type=[this._searchTypeFilter]);try{let l=await this._callMaServiceWithResponse("search",s);if(r!==this._searchRequestSeq)return;this._searchResults=Oc(l),this._searchHasRun=!0,this._searchLoading=!1,this._searchError="",this._recordRecentSearch(t)}catch{if(r!==this._searchRequestSeq)return;this._searchLoading=!1,this._searchError=H("search.error",n)}this._renderSearchResultsOnly()}async _loadLibrary(e=!1){if(!this._hass)return;let t=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;if(!e&&this._libraryCache.has(t)){this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();return}this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),e&&(this._libraryAutoRetries=0);let n=++this._libraryRequestSeq,r=Ht(this._config,this._hass);this._libraryLoading=!0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(n!==this._libraryRequestSeq)return;if(!o){if(this._libraryAutoRetries<2){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=H("library.error",r),this._libraryErrorMissingEntry=!0,this._renderActivePanel();return}let s={config_entry_id:o,media_type:this._libraryMediaType,limit:24};if(this._libraryFavoritesOnly){let l=this._hass?.services?.music_assistant?.get_library?.fields||{};"favorite"in l?s.favorite=!0:"favorites_only"in l?s.favorites_only=!0:s.favorite=!0}try{let l=await this._callMaServiceWithResponse("get_library",s);if(n!==this._libraryRequestSeq)return;let d=(Array.isArray(l?.items)?l.items:[]).map(u=>({uri:u?.uri||u?.item_id||"",name:u?.name||u?.uri||"",subtitle:_n(u),mediaType:String(u?.media_type||this._libraryMediaType).toLowerCase(),image:fn(u),favorite:u?.favorite===!0})).filter(u=>u.uri);this._libraryCache.set(t,d),this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0}catch(l){if(n!==this._libraryRequestSeq)return;console.warn("[mj-music-card] get_library failed:",l);let c=String(l?.code||""),d=String(l?.message||"");if(!(c==="invalid_format"||c==="service_validation_error"||d.includes("extra keys"))&&this._libraryAutoRetries<1){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=H("library.error",r),this._libraryErrorMissingEntry=!1}this.isConnected&&this._activeTab==="library"&&this._renderActivePanel()}async _loadQueue(e=!1,t=!1){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r||!this._hass)return;let a=r.groupLeaderId||r.entityId,o=[a,r.state,r.title,r.artist,r.shuffle?1:0,r.repeat,r.mediaDuration].join("|");if(!e&&o===this._lastQueueKey&&this._queueData)return;this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null),this._lastQueueKey=o;let s=++this._queueRequestSeq,l=Ht(this._config,this._hass);(!this._queueData||this._queueEntityId!==a||e&&!t)&&(this._queueLoading=!0,this._queueError="",this._renderActivePanel());try{let d=await this._callMaServiceWithResponse("get_queue",{},{entity_id:a});if(s!==this._queueRequestSeq)return;let u=d?.[a]||d||null,h=po(u,r);if(u&&h){let p=this._hass?.services?.music_assistant?.get_queue?.fields||{},g=Number(u.items||0);if(p.limit&&g>2){let m=Math.max(0,Number(u.current_index||0)),f={limit:25};p.offset&&(f.offset=m);try{let b=await this._callMaServiceWithResponse("get_queue",f,{entity_id:a});if(s!==this._queueRequestSeq)return;let _=b?.[a]||b||null;_&&Array.isArray(_.queue_items)&&(u={...u,queue_items:_.queue_items,queue_offset:p.offset?m:0})}catch{}}}else u&&u.active!==!1&&r.isActive&&!t&&(this._queueRetryTimer=window.setTimeout(()=>{this._queueRetryTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0,!0)},900));this._queueData=u,this._queueEntityId=a,this._queueLoading=!1,this._queueError=""}catch{if(s!==this._queueRequestSeq)return;this._queueLoading=!1,this._queueError=H("queue.error",l)}this.isConnected&&this._activeTab==="queue"&&this._renderActivePanel()}_syncProgressTicker(e){if(e&&e.isPlaying&&e.mediaDuration>0){this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,n=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),r=Math.max(0,Math.min(100,n/this._activeProgressMeta.mediaDuration*100)),a=this.shadowRoot?.getElementById("hero-seek-slider"),o=this.shadowRoot?.getElementById("hero-elapsed");if(a){let s=Math.round(n);a.setAttribute("data-value",String(s)),a.setAttribute("aria-valuenow",String(s)),a.style.setProperty("--slider-pct",`${r.toFixed(1)}%`)}o&&(o.textContent=Vi(n))},1e3));return}this._activeProgressMeta=null,this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null)}_bindHorizontalOverflowFade(e){if(!e)return;let t=this._stripOverflowCleanups.get(e);t&&(t(),this._activeStripCleanups.delete(t));let n=Mt(e);this._stripOverflowCleanups.set(e,n),this._activeStripCleanups.add(n)}_jumpToSpeakersTab(){let e=Ht(this._config,this._hass);this._activeTab!=="speakers"&&(this._activeTab="speakers",this._renderTabs(e,!0),this._renderActivePanel())}_ensureShell(){this._shellMounted||(this._shellMounted=!0,this.shadowRoot.innerHTML=`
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
    `)}_attachImgFallbacks(e){e&&e.querySelectorAll("img[data-fallback-icon]").forEach(t=>{t.addEventListener("error",()=>{let n=t.getAttribute("src");n&&(qi.size>150&&qi.clear(),qi.add(n));let r=t.getAttribute("data-fallback-icon")||"mdi:music-note",a=t.getAttribute("data-fallback-class")||"item-thumb-icon",o=document.createElement("span");o.className=a,o.innerHTML=`<ha-icon icon="${O(r)}"></ha-icon>`,t.replaceWith(o)})})}_renderAll(e=!1){this._ensureShell();let t=Ht(this._config,this._hass),n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r){this._syncProgressTicker(null),this.shadowRoot.getElementById("rooms-slot").innerHTML="",this.shadowRoot.getElementById("hero-slot").innerHTML=`<div class="status-msg">${O(H("player.no_players",t))}</div>`,this.shadowRoot.getElementById("tabs-slot").innerHTML="",this.shadowRoot.getElementById("panel-slot").innerHTML="";return}if(this._pendingPlayback&&this._pendingPlayback.speakerId===r.entityId&&r.isPlaying&&r.title&&(r.title!==this._pendingPlayback.previousTitle||Date.now()-this._pendingPlayback.startedAt>1800)&&this._clearPendingPlayback(),this._pendingTransport&&this._pendingTransport.speakerId===r.entityId&&(this._pendingTransport.targetState==="playing"&&r.isPlaying||this._pendingTransport.targetState==="paused"&&!r.isPlaying&&!r.isBuffering)&&this._clearPendingTransport(),this._pendingGroupPeers.size>0){let a=Date.now(),o=new Set(r.groupMembers.length>0?r.groupMembers:[r.entityId]);for(let[s,l]of Array.from(this._pendingGroupPeers.entries()))(o.has(s)===l.targetInGroup||a-l.startedAt>8e3)&&this._pendingGroupPeers.delete(s)}if(this._renderRooms(n,r,e),this._renderHero(r,n,t,e),this._renderTabs(t,e),this._syncProgressTicker(r),e||this._activeTab==="speakers"||this._activeTab==="queue"||this._activeTab==="library"&&this._libraryError&&this._libraryErrorMissingEntry)if(this._activeTab==="library"){let a=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,o=!!(this._resolvedConfigEntryId||n.some(s=>s.configEntryId));this._libraryError&&this._libraryErrorMissingEntry&&o&&!this._libraryLoading?(this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0,this._loadLibrary(!1)):!this._libraryCache.has(a)&&!this._libraryLoading&&!this._libraryError?this._loadLibrary(!1):e&&this._renderActivePanel()}else if(this._activeTab==="queue")this._loadQueue(!1),e&&this._renderActivePanel();else if(this._activeTab==="speakers"){let a=Array.from(this._pendingGroupPeers.keys()).sort().join(","),o=`${this._reorderMode?1:0}|${a}|${n.map(s=>`${s.entityId}:${s.state}:${s.volumePercent}:${s.isMuted?1:0}:${s.groupMembers.join(",")}`).join("|")}`;(e||o!==this._lastSpeakersSig)&&(this._lastSpeakersSig=o,this._renderActivePanel())}else e&&this._renderActivePanel()}_renderRooms(e,t,n){let r=new Map,a=new Set;for(let d of e)if(d.groupMembers.length>1){let u=d.groupMembers[0];r.set(u,d.groupMembers.length);for(let h of d.groupMembers)h!==u&&a.add(h)}let o=e.map(d=>`${d.entityId}:${d.entityId===t.entityId?1:0}:${d.isPlaying?1:0}:${r.get(d.entityId)||0}:${a.has(d.entityId)?1:0}`).join("|");if(!n&&o===this._lastRoomsSig)return;this._lastRoomsSig=o;let s=this.shadowRoot.getElementById("rooms-slot"),l=s.querySelector(".rooms-strip")?.scrollLeft||0;s.innerHTML=`
      <div class="rooms-strip">
        ${e.map(d=>{let u=d.entityId===t.entityId,h=r.get(d.entityId)||0,p=a.has(d.entityId),g=h>1||p;return`
              <button
                type="button"
                class="room-chip ${u?"selected":""} ${d.isPlaying?"playing":""} ${g&&!u?"grouped-member":""}"
                data-speaker-id="${O(d.entityId)}"
              >
                ${d.isPlaying?'<span class="room-dot"></span>':`<ha-icon icon="${O(d.icon)}"></ha-icon>`}
                <span>${O(d.friendlyName)}</span>
                ${h>1?`<span class="room-group-badge">+${h-1}</span>`:p?'<ha-icon class="room-link-icon" icon="mdi:link-variant"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `;let c=s.querySelector(".rooms-strip");c&&(l>0&&(c.scrollLeft=l),this._bindHorizontalOverflowFade(c)),s.querySelectorAll(".room-chip").forEach(d=>{d.addEventListener("click",()=>{let u=d.getAttribute("data-speaker-id");if(!(!u||u===this._selectedEntityId)){be("selection"),this._selectedEntityId=u;try{window.localStorage.setItem(Tr,u)}catch{}this._lastQueueKey="",this._queueData=null,this._renderAll(!0)}})})}_renderHero(e,t,n,r){let a=this._pendingPlayback&&this._pendingPlayback.speakerId===e.entityId,o=this._pendingTransport&&this._pendingTransport.speakerId===e.entityId,s=!!(a||o||e.isBuffering),l=e.isPlaying&&e.mediaPositionUpdatedAt?Math.max(0,(Date.now()-e.mediaPositionUpdatedAt)/1e3):0,c=e.mediaDuration>0?Math.min(e.mediaDuration,Math.max(0,e.mediaPosition+l)):0,d=e.mediaDuration>0?Math.max(0,Math.min(100,c/e.mediaDuration*100)):0,u=new Map(t.map(A=>[A.entityId,A.friendlyName])),h=e.groupMembers.length>1?e.groupMembers.map(A=>u.get(A)||uo(A)).filter(Boolean):[],p=[e.entityId,e.state,e.title,e.artist,e.album,e.pictureUrl,e.volumePercent,e.isMuted?1:0,e.shuffle?1:0,e.repeat,e.supportsSelectSource?e.currentSource:"",e.supportsSelectSource?e.sourceList.join(","):"",h.join("+"),Math.round(e.mediaDuration),a?this._pendingPlayback.uri:"",o?this._pendingTransport.targetState:"",n].join("|");if(!r&&p===this._lastHeroSig)return;this._lastHeroSig=p;let g=a?H("player.loading_track",n,{title:this._pendingPlayback.title}):o||e.isBuffering?H("player.buffering",n):e.isPlaying?H("player.playing",n):e.isPaused?H("player.paused",n):e.state==="off"?H("player.off",n):H("player.idle",n),m=a?this._pendingPlayback.title:e.title||e.friendlyName,f=a&&this._pendingPlayback.image||e.pictureUrl,b=[e.artist,e.album].filter(Boolean).join(" \xB7 ")||e.friendlyName,_=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",y=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",v=e.supportsTurnOff&&e.state!=="off"&&!e.isUnavailable,w=Dc(this._hass,this._config),k=this.shadowRoot.getElementById("hero-slot");k.innerHTML=`
      <div class="hero-box">
        ${s?'<div class="hero-loading-bar"><div class="hero-loading-bar-inner"></div></div>':""}
        <div class="hero-top">
          <div class="hero-main-click" id="hero-more-info" role="button" tabindex="0" aria-label="${O(H("player.more_info",n))}">
            <span class="hero-art-slot">
              ${f?`<img class="hero-art" src="${O(f)}" alt="" data-fallback-icon="${O(e.icon)}" data-fallback-class="hero-art-fallback" />`:`<span class="hero-art-fallback"><ha-icon icon="${O(e.icon)}"></ha-icon></span>`}
            </span>
            <div class="hero-info">
              <div class="hero-title">${O(m)}</div>
              <div class="hero-subtitle">${O(b)}</div>
              <div class="hero-status-row">
                <span class="hero-pill ${e.isPlaying||s?"":"hero-pill-muted"}">${O(g)}</span>
                ${e.supportsSelectSource&&e.sourceList.length>0?`
                      <button
                        type="button"
                        class="hero-pill hero-pill-btn hero-pill-source"
                        id="hero-source-pill"
                        aria-haspopup="listbox"
                        aria-expanded="false"
                        aria-label="${O(H("player.select_source",n))}"
                      >
                        <ha-icon icon="${O(this._resolveSourceIcon(e.currentSource))}"></ha-icon>
                        <span>${O(e.currentSource||H("player.source",n))}</span>
                        <ha-icon class="source-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `:""}
                ${h.length>1?`
                      <button type="button" class="hero-pill hero-pill-btn" id="hero-group-pill" aria-label="${O(H("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        <span>${O(h.join(" + "))}</span>
                      </button>
                    `:""}
              </div>
            </div>
          </div>
          <div class="hero-top-actions">
            ${w?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-open-ma-btn" aria-label="${O(H("player.open_ma",n))}" title="${O(H("player.open_ma",n))}">
                    <ha-icon icon="mdi:open-in-new"></ha-icon>
                  </button>
                `:""}
            ${v?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-power-btn" aria-label="${O(H("player.power_off",n))}" title="${O(H("player.power_off",n))}">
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
                  <span id="hero-elapsed">${Vi(c)}</span>
                  <span>${Vi(e.mediaDuration)}</span>
                </div>
              </div>
            `:""}
        <div class="transport-row">
          ${e.supportsShuffle?`
                <button type="button" class="ctrl-btn ghost ${e.shuffle?"active":""}" id="hero-shuffle-btn" aria-label="${O(H("player.shuffle",n))}">
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `:""}
          ${e.supportsPrev?`
                <button type="button" class="ctrl-btn" id="hero-prev-btn" aria-label="${O(H("player.previous",n))}">
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `:""}
          <button type="button" class="ctrl-btn play-primary" id="hero-play-btn" aria-label="${O(H("player.play_pause",n))}">
            ${s?'<span class="mj-spin"></span>':`<ha-icon icon="${e.isPlaying?"mdi:pause":"mdi:play"}"></ha-icon>`}
          </button>
          ${e.supportsNext?`
                <button type="button" class="ctrl-btn" id="hero-next-btn" aria-label="${O(H("player.next",n))}">
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `:""}
          ${e.supportsRepeat?`
                <button type="button" class="ctrl-btn ghost ${e.repeat!=="off"?"active":""}" id="hero-repeat-btn" aria-label="${O(H("player.repeat",n))}">
                  <ha-icon icon="${y}"></ha-icon>
                </button>
              `:""}
        </div>
        ${e.supportsVolume?`
              <div class="volume-row">
                <button type="button" class="ctrl-btn sm ${e.isMuted?"muted":"ghost"}" id="hero-mute-btn" aria-label="${O(H("player.mute",n))}">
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
                  aria-label="${O(H("player.volume",n))}"
                  data-value="${e.volumePercent}"
                  style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="volume-pct" id="hero-volume-pct">${e.volumePercent}%</span>
                ${e.supportsGrouping&&t.length>1?`
                      <button type="button" class="ctrl-btn sm ghost ${h.length>1?"active":""}" id="hero-group-btn" aria-label="${O(H("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${h.length>1?`<span class="btn-count-dot">${h.length}</span>`:""}
                      </button>
                    `:""}
              </div>
            `:""}
      </div>
    `,this._attachImgFallbacks(k),k.querySelector("#hero-open-ma-btn")?.addEventListener("click",()=>{w&&(be("selection"),window.history.pushState(null,"",w),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})))}),k.querySelector("#hero-source-pill")?.addEventListener("click",A=>{A.stopPropagation(),be("selection"),this._closeSourceDropdown?this._closeSourceMenu():this._openSpeakerSourceMenu(A.currentTarget,e,n)}),k.querySelector("#hero-group-pill")?.addEventListener("click",A=>{A.stopPropagation(),be("selection"),this._jumpToSpeakersTab()}),k.querySelector("#hero-group-btn")?.addEventListener("click",()=>{be("selection"),this._jumpToSpeakersTab()}),k.querySelector("#hero-power-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),k.querySelector("#hero-more-info")?.addEventListener("click",A=>{A.target.closest("button")||(be("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0})))}),k.querySelector("#hero-play-btn")?.addEventListener("click",()=>{if(s)return;be("light");let A=e.isPlaying?"paused":"playing";this._pendingTransportTimer!==null&&window.clearTimeout(this._pendingTransportTimer),this._pendingTransport={speakerId:e.entityId,targetState:A,startedAt:Date.now()},this._pendingTransportTimer=window.setTimeout(()=>{this._pendingTransportTimer=null,this._clearPendingTransport(),this._renderAll(!0)},9e3),this._renderHero(e,t,n,!0),Promise.resolve(this._hass?.callService("media_player","media_play_pause",{entity_id:e.entityId})).catch(()=>{this._clearPendingTransport(),this._renderAll(!0)})});let E=()=>{this._activeTab==="queue"&&this._scheduleQueueRefresh(700)};k.querySelector("#hero-prev-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId}),E()}),k.querySelector("#hero-next-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId}),E()}),k.querySelector("#hero-shuffle-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle}),E()}),k.querySelector("#hero-repeat-btn")?.addEventListener("click",()=>{be("light");let A=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._hass?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:A}),E()}),k.querySelector("#hero-mute-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.entityId,is_volume_muted:!e.isMuted})});let x=k.querySelector("#hero-seek-slider"),C=k.querySelector("#hero-elapsed");Mr(x,{min:0,max:Math.max(1,Math.round(e.mediaDuration)),disabled:!e.supportsSeek,onDragStart:()=>{this._isDraggingSlider=!0},onInput:A=>{C&&(C.textContent=Vi(A))},onCommit:A=>{this._hass?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number(A)})},onDragEnd:()=>{this._isDraggingSlider=!1}});let S=k.querySelector("#hero-volume-slider"),T=k.querySelector("#hero-volume-pct"),L=A=>{let I=Math.max(0,Math.min(1,Number(A)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.entityId,volume_level:Number(I.toFixed(2))})};Mr(S,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:A=>{T&&(T.textContent=`${A}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,L(Number(S.getAttribute("data-value")??A))},120))},onCommit:A=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),L(A)},onDragEnd:()=>{this._isDraggingSlider=!1}})}_renderTabs(e,t){let n=`${this._activeTab}|${e}`;if(!t&&n===this._lastTabsSig)return;let r=this._lastTabsSig?this._lastTabsSig.split("|")[1]:"";this._lastTabsSig=n;let a=this.shadowRoot.getElementById("tabs-slot"),o=a?a.querySelectorAll(".tab-btn"):[];if(o.length===4&&r===e){o.forEach(l=>{l.classList.toggle("active",l.getAttribute("data-tab")===this._activeTab)});return}let s=[{id:"library",icon:"mdi:music-box-multiple-outline",label:H("tabs.library",e)},{id:"search",icon:"mdi:magnify",label:H("tabs.search",e)},{id:"speakers",icon:"mdi:speaker-multiple",label:H("tabs.speakers",e)},{id:"queue",icon:"mdi:playlist-play",label:H("tabs.queue",e)}];a.innerHTML=`
      <div class="tabs-bar">
        ${s.map(l=>`
              <button
                type="button"
                class="tab-btn ${this._activeTab===l.id?"active":""}"
                data-tab="${l.id}"
              >
                <ha-icon icon="${l.icon}"></ha-icon>
                <span>${O(l.label)}</span>
              </button>
            `).join("")}
      </div>
    `,a.querySelectorAll(".tab-btn").forEach(l=>{l.addEventListener("click",()=>{let c=l.getAttribute("data-tab");if(!c||c===this._activeTab)return;be("selection"),this._closeSourceMenu(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._activeTab=c,c!=="speakers"?this._reorderMode=!1:this._lastSpeakersSig="";let d=Ht(this._config,this._hass);if(this._renderTabs(d,!0),c==="library"){let u=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;this._libraryCache.has(u)?(this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel()):(this._libraryLoading=!0,this._renderActivePanel(),this._loadLibrary(!1))}else c==="queue"?(this._renderActivePanel(),this._loadQueue(!0)):this._renderActivePanel()})})}_renderActivePanel(){let e=this.shadowRoot.getElementById("panel-slot");if(!e)return;let t=Ht(this._config,this._hass);this._activeTab==="search"?this._renderSearchTab(e,t):this._activeTab==="library"?this._renderLibraryTab(e,t):this._activeTab==="speakers"?this._renderSpeakersTab(e,t):this._activeTab==="queue"&&this._renderQueueTab(e,t)}_renderSearchTab(e,t){let n=[{id:"all",label:H("type.all",t)},{id:"track",label:H("type.track",t)},{id:"album",label:H("type.album",t)},{id:"artist",label:H("type.artist",t)},{id:"playlist",label:H("type.playlist",t)},{id:"radio",label:H("type.radio",t)},{id:"podcast",label:H("type.podcast",t)}];e.innerHTML=`
      <div class="panel-flex">
        <div class="search-bar">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="search-input"
            id="music-search-input"
            value="${O(this._searchQuery)}"
            placeholder="${O(H("search.placeholder",t))}"
            autocomplete="off"
          />
          <button type="button" class="mini-action-btn" id="music-search-clear" style="${this._searchQuery?"":"display:none;"}" aria-label="${O(H("search.clear",t))}">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <button type="button" class="mini-action-btn play" id="music-search-submit" aria-label="${O(H("search.button",t))}">
            <ha-icon icon="mdi:arrow-right"></ha-icon>
          </button>
        </div>
        <div class="filter-row" id="search-filters">
          ${n.map(o=>`
                <button type="button" class="filter-chip ${this._searchTypeFilter===o.id?"active":""}" data-search-type="${o.id}">
                  ${O(o.label)}
                </button>
              `).join("")}
          <button type="button" class="filter-chip ${this._searchLibraryOnly?"active":""}" id="search-lib-only-btn">
            <ha-icon icon="${this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"}"></ha-icon>
            <span>${O(H("search.library_only",t))}</span>
          </button>
        </div>
        <div class="panel-scroll" id="search-results-slot"></div>
      </div>
    `;let r=e.querySelector("#music-search-input"),a=e.querySelector("#music-search-clear");this._bindHorizontalOverflowFade(e.querySelector("#search-filters")),r?.addEventListener("input",()=>{this._searchQuery=r.value,a&&(a.style.display=this._searchQuery?"":"none"),this._searchDebounceTimer!==null&&window.clearTimeout(this._searchDebounceTimer),this._searchQuery.trim().length>=2?this._searchDebounceTimer=window.setTimeout(()=>{this._searchDebounceTimer=null,this._runSearch(r.value)},450):this._searchQuery.trim()||this._runSearch("")}),r?.addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._runSearch(r.value))}),a?.addEventListener("click",()=>{be("selection"),r&&(r.value="",r.focus()),this._runSearch("")}),e.querySelector("#music-search-submit")?.addEventListener("click",()=>{be("selection"),this._runSearch(r?r.value:this._searchQuery)}),e.querySelectorAll("[data-search-type]").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-search-type");!s||s===this._searchTypeFilter||(be("selection"),this._searchTypeFilter=s,e.querySelectorAll("[data-search-type]").forEach(l=>{l.classList.toggle("active",l.getAttribute("data-search-type")===s)}),this._searchQuery.trim()&&this._runSearch(this._searchQuery))})}),e.querySelector("#search-lib-only-btn")?.addEventListener("click",o=>{be("selection"),this._searchLibraryOnly=!this._searchLibraryOnly;let s=o.currentTarget;s.classList.toggle("active",this._searchLibraryOnly);let l=s.querySelector("ha-icon");l&&l.setAttribute("icon",this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"),this._searchQuery.trim()&&this._runSearch(this._searchQuery)}),this._renderSearchResultsOnly()}_renderSearchResultsOnly(){let e=this.shadowRoot?.getElementById("search-results-slot");if(!e)return;let t=Ht(this._config,this._hass);if(this._searchLoading){e.innerHTML=`<div class="status-msg">${O(H("search.loading",t))}</div>`;return}if(this._searchError){e.innerHTML=`<div class="status-msg">${O(this._searchError)}</div>`;return}if(!this._searchHasRun){this._recentSearches.length>0?(e.innerHTML=`
          <div class="recent-box">
            <div class="recent-header">
              <span>${O(H("search.recent_title",t))}</span>
              <button type="button" class="text-link-btn" id="clear-recent-btn">${O(H("search.clear_recent",t))}</button>
            </div>
            <div class="recent-chips">
              ${this._recentSearches.map(r=>`
                    <button type="button" class="filter-chip" data-recent-query="${O(r)}">
                      <ha-icon icon="mdi:history"></ha-icon>
                      <span>${O(r)}</span>
                    </button>
                  `).join("")}
            </div>
          </div>
        `,e.querySelector("#clear-recent-btn")?.addEventListener("click",()=>{be("selection"),this._recentSearches=[],gn(Ar,[]),this._renderSearchResultsOnly()}),e.querySelectorAll("[data-recent-query]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-recent-query")||"";if(!a)return;be("selection");let o=this.shadowRoot?.getElementById("music-search-input"),s=this.shadowRoot?.getElementById("music-search-clear");o&&(o.value=a),s&&(s.style.display=""),this._runSearch(a)})})):e.innerHTML=`<div class="status-msg">${O(H("search.empty_prompt",t))}</div>`;return}if(this._searchResults.length===0){e.innerHTML=`<div class="status-msg">${O(H("search.no_results",t))}</div>`;return}let n=this._pendingPlayback?.uri||"";e.innerHTML=`
      <div class="results-list">
        ${this._searchResults.map((r,a)=>{let o=H(`badge.${r.mediaType}`,t),s=Lr(r.mediaType),l=!!(n&&n===r.uri);return`
              <div class="result-row ${l?"is-loading":""}">
                <div class="result-main" data-play-idx="${a}">
                  ${r.image?`<img class="item-thumb" src="${O(r.image)}" alt="" data-fallback-icon="${s}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${s}"></ha-icon></span>`}
                  <div class="item-text">
                    <div class="item-title">${O(r.name)}</div>
                    <div class="item-sub">
                      <span class="type-tag">${O(o)}</span>
                      ${r.subtitle?`<span>${O(r.subtitle)}</span>`:""}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <button type="button" class="mini-action-btn play" data-action-idx="${a}" data-enqueue="replace" aria-label="${O(H("action.play_now",t))}">
                    ${l?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="next" aria-label="${O(H("action.play_next",t))}">
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="add" aria-label="${O(H("action.add_queue",t))}">
                    <ha-icon icon="mdi:playlist-plus"></ha-icon>
                  </button>
                </div>
              </div>
            `}).join("")}
      </div>
    `,this._attachImgFallbacks(e),e.querySelectorAll("[data-play-idx]").forEach(r=>{r.addEventListener("click",()=>{let a=this._searchResults[Number(r.getAttribute("data-play-idx"))];a&&this._playItem(a,"replace")})}),e.querySelectorAll("[data-action-idx]").forEach(r=>{r.addEventListener("click",a=>{a.stopPropagation();let o=this._searchResults[Number(r.getAttribute("data-action-idx"))],s=r.getAttribute("data-enqueue")||"replace";o&&this._playItem(o,s)})})}_renderLibraryTab(e,t){let n=[{id:"playlist",label:H("type.playlist",t),icon:"mdi:playlist-music"},{id:"radio",label:H("type.radio",t),icon:"mdi:radio"},{id:"album",label:H("type.album",t),icon:"mdi:album"},{id:"track",label:H("type.track",t),icon:"mdi:music-note"},{id:"artist",label:H("type.artist",t),icon:"mdi:account-music"},{id:"podcast",label:H("type.podcast",t),icon:"mdi:podcast"}],r=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,a=this._libraryCache.get(r)||[],o=this._pendingPlayback?.uri||"",s="";this._libraryLoading?s=`<div class="status-msg">${O(H("library.loading",t))}</div>`:this._libraryError?s=`
        <div class="retry-wrap">
          <div class="status-msg" style="padding:0;">${O(this._libraryError)}</div>
          <button type="button" class="filter-chip active" id="lib-retry-btn">
            <ha-icon icon="mdi:refresh"></ha-icon>
            <span>${O(H("library.retry",t))}</span>
          </button>
        </div>
      `:a.length===0?s=`<div class="status-msg">${O(H("library.empty",t))}</div>`:this._libraryViewMode==="list"?s=`
        <div class="results-list" style="margin-top:4px;">
          ${a.map((m,f)=>{let b=Lr(m.mediaType),_=!!(o&&o===m.uri);return`
                <div class="result-row ${_?"is-loading":""}">
                  <div class="result-main" data-lib-idx="${f}">
                    ${m.image?`<img class="item-thumb" src="${O(m.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${b}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${O(m.name)}</div>
                      ${m.subtitle?`<div class="item-sub">${O(m.subtitle)}</div>`:""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${f}" data-enqueue="replace" aria-label="${O(H("action.play_now",t))}">
                      ${_?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="next" aria-label="${O(H("action.play_next",t))}">
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="add" aria-label="${O(H("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                </div>
              `}).join("")}
        </div>
      `:s=`
        <div class="library-grid">
          ${a.map((m,f)=>{let b=Lr(m.mediaType),_=!!(o&&o===m.uri);return`
                <div class="lib-tile ${_?"is-loading":""}" data-lib-idx="${f}">
                  <div class="lib-art-box">
                    ${m.image?`<img src="${O(m.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="lib-fallback" />`:`<ha-icon icon="${b}"></ha-icon>`}
                    ${_?'<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>':""}
                    <button type="button" class="lib-queue-btn" data-lib-queue-idx="${f}" aria-label="${O(H("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                  <div class="lib-caption">
                    <div class="lib-name">${O(m.name)}</div>
                    ${m.subtitle?`<div class="lib-sub">${O(m.subtitle)}</div>`:""}
                  </div>
                </div>
              `}).join("")}
        </div>
      `;let l=this._libraryViewMode==="grid"?H("library.view_list",t):H("library.view_grid",t),c=this._libraryViewMode==="grid"?"mdi:view-list":"mdi:view-grid",d=H("library.favorites",t),u=e.querySelector("#lib-panel-root");if(!u||u.getAttribute("data-lang")!==t){e.innerHTML=`
        <div class="panel-flex" id="lib-panel-root" data-lang="${O(t)}">
          <div class="lib-toolbar">
            <div class="filter-row" id="lib-filter-row">
              ${n.map(f=>`
                    <button type="button" class="filter-chip ${this._libraryMediaType===f.id?"active":""}" data-lib-type="${f.id}">
                      <ha-icon icon="${f.icon}"></ha-icon>
                      <span>${O(f.label)}</span>
                    </button>
                  `).join("")}
            </div>
            <div class="lib-toolbar-actions">
              <button
                type="button"
                class="mini-action-btn ${this._libraryFavoritesOnly?"fav-active":""}"
                id="lib-fav-btn"
                aria-pressed="${this._libraryFavoritesOnly?"true":"false"}"
                aria-label="${O(d)}"
                title="${O(d)}"
              >
                <ha-icon icon="${this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-view-toggle-btn" aria-label="${O(l)}" title="${O(l)}">
                <ha-icon icon="${c}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${O(H("library.refresh",t))}" title="${O(H("library.refresh",t))}">
                <ha-icon icon="mdi:refresh"></ha-icon>
              </button>
            </div>
          </div>
          <div class="panel-scroll" id="lib-body-slot"></div>
        </div>
      `,u=e.querySelector("#lib-panel-root");let m=u?.querySelector("#lib-filter-row");m&&this._bindHorizontalOverflowFade(m),u?.querySelectorAll("[data-lib-type]").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-lib-type");!b||b===this._libraryMediaType||(be("selection"),this._libraryMediaType=b,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1))})}),u?.querySelector("#lib-fav-btn")?.addEventListener("click",()=>{be("selection"),this._libraryFavoritesOnly=!this._libraryFavoritesOnly,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1)}),u?.querySelector("#lib-view-toggle-btn")?.addEventListener("click",()=>{be("selection"),this._libraryViewMode=this._libraryViewMode==="grid"?"list":"grid";try{window.localStorage.setItem(lo,this._libraryViewMode)}catch{}this._renderActivePanel()}),u?.querySelector("#lib-refresh-btn")?.addEventListener("click",()=>{be("selection"),this._loadLibrary(!0)})}else{u.querySelectorAll("[data-lib-type]").forEach(b=>{b.classList.toggle("active",b.getAttribute("data-lib-type")===this._libraryMediaType)});let m=u.querySelector("#lib-fav-btn");if(m){m.classList.toggle("fav-active",this._libraryFavoritesOnly),m.setAttribute("aria-pressed",this._libraryFavoritesOnly?"true":"false");let b=m.querySelector("ha-icon");b&&b.setAttribute("icon",this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline")}let f=u.querySelector("#lib-view-toggle-btn");if(f){f.setAttribute("aria-label",l),f.setAttribute("title",l);let b=f.querySelector("ha-icon");b&&b.setAttribute("icon",c)}}let h=u?.querySelector("#lib-body-slot");if(!h)return;let g=(h.getAttribute("data-cache-key")||"")===r?h.scrollTop:0;h.setAttribute("data-cache-key",r),h.innerHTML=s,h.scrollTop=g,this._attachImgFallbacks(h),h.querySelector("#lib-retry-btn")?.addEventListener("click",()=>{be("selection"),this._loadLibrary(!0)}),h.querySelectorAll("[data-lib-idx]").forEach(m=>{m.addEventListener("click",()=>{let f=a[Number(m.getAttribute("data-lib-idx"))];f&&this._playItem(f,"replace")})}),h.querySelectorAll("[data-lib-action-idx]").forEach(m=>{m.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(m.getAttribute("data-lib-action-idx"))],_=m.getAttribute("data-enqueue")||"replace";b&&this._playItem(b,_)})}),h.querySelectorAll("[data-lib-queue-idx]").forEach(m=>{m.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(m.getAttribute("data-lib-queue-idx"))];b&&this._playItem(b,"add")})})}_moveSpeakerOrder(e,t,n){let r=t+n;if(r<0||r>=e.length)return;let a=e.map(s=>s.entityId),[o]=a.splice(t,1);a.splice(r,0,o),this._customSpeakerOrder=a,gn($r,a),be("selection"),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}_renderSpeakersTab(e,t){let n=e.querySelector(".panel-scroll")?.scrollTop||0,r=this._discoverSpeakers(),a=this._pickSelectedSpeaker(r);if(!a){e.innerHTML="";return}for(let l of this._speakerVolumeTimers)window.clearTimeout(l);this._speakerVolumeTimers.clear();let o=a.groupLeaderId||a.entityId,s=new Set(a.groupMembers.length>0?a.groupMembers:[a.entityId]);if(e.innerHTML=`
      <div class="panel-flex">
        <div class="speakers-toolbar">
          <div class="speaker-hint">${O(H("speakers.group_hint",t,{name:a.friendlyName}))}</div>
          <div class="speakers-toolbar-actions">
            ${this._reorderMode&&this._customSpeakerOrder.length>0?`
                  <button type="button" class="filter-chip" id="speakers-reset-order-btn">
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${O(H("speakers.reorder_reset",t))}</span>
                  </button>
                `:""}
            ${r.length>1?`
                  <button type="button" class="filter-chip ${this._reorderMode?"active":""}" id="speakers-reorder-btn">
                    <ha-icon icon="${this._reorderMode?"mdi:check":"mdi:sort"}"></ha-icon>
                    <span>${O(H(this._reorderMode?"speakers.reorder_done":"speakers.reorder",t))}</span>
                  </button>
                `:""}
          </div>
        </div>
        <div class="panel-scroll">
          <div class="speakers-list" style="margin-top:0;">
        ${r.map((l,c)=>{let d=l.entityId===o,u=d||s.has(l.entityId),h=this._pendingGroupPeers.has(l.entityId),p=!this._reorderMode&&a.isActive&&l.entityId!==a.entityId&&!l.isUnavailable,g=!this._reorderMode&&!h&&a.supportsGrouping&&l.supportsGrouping&&!d&&!l.isUnavailable;return`
              <div class="speaker-row ${u?"in-group":""} ${h?"is-pending":""}">
                <div class="speaker-row-top">
                  <button
                    type="button"
                    class="speaker-toggle"
                    data-group-id="${O(l.entityId)}"
                    data-group-name="${O(l.friendlyName)}"
                    data-in-group="${u?"1":"0"}"
                    ${g?"":"disabled"}
                  >
                    ${a.supportsGrouping&&l.supportsGrouping?`<span class="check-box ${u&&!h?"checked":""}">${h?'<span class="mj-spin-green"></span>':`<ha-icon icon="${u?"mdi:check":"mdi:plus"}"></ha-icon>`}</span>`:`<span class="check-box"><ha-icon icon="${O(l.icon)}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${O(l.friendlyName)}</div>
                      <div class="item-sub">
                        ${d?`<span class="type-tag">${O(H("speakers.main",t))}</span>`:""}
                        <span>${O(l.title||(l.isPlaying?H("player.playing",t):H("player.idle",t)))}</span>
                      </div>
                    </div>
                  </button>
                  ${this._reorderMode?`
                        <div class="row-actions">
                          <button type="button" class="mini-action-btn" data-move-idx="${c}" data-move-dir="-1" ${c===0?"disabled":""} aria-label="${O(H("speakers.move_up",t))}">
                            <ha-icon icon="mdi:arrow-up"></ha-icon>
                          </button>
                          <button type="button" class="mini-action-btn" data-move-idx="${c}" data-move-dir="1" ${c===r.length-1?"disabled":""} aria-label="${O(H("speakers.move_down",t))}">
                            <ha-icon icon="mdi:arrow-down"></ha-icon>
                          </button>
                        </div>
                      `:p?`
                          <button
                            type="button"
                            class="transfer-btn"
                            data-transfer-id="${O(l.entityId)}"
                            data-transfer-name="${O(l.friendlyName)}"
                          >
                            <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                            <span>${O(H("speakers.move_here",t))}</span>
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
                          aria-label="${O(l.friendlyName)}"
                          data-vol-id="${O(l.entityId)}"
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
    `,e.querySelector("#speakers-reorder-btn")?.addEventListener("click",()=>{be("selection"),this._reorderMode=!this._reorderMode,this._lastSpeakersSig="",this._renderActivePanel()}),e.querySelector("#speakers-reset-order-btn")?.addEventListener("click",()=>{be("selection"),this._customSpeakerOrder=[],gn($r,[]),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}),e.querySelectorAll("[data-move-idx]").forEach(l=>{l.addEventListener("click",()=>{let c=Number(l.getAttribute("data-move-idx")),d=Number(l.getAttribute("data-move-dir"));this._moveSpeakerOrder(r,c,d)})}),e.querySelectorAll(".speaker-toggle:not([disabled])").forEach(l=>{l.addEventListener("click",()=>{let c=l.getAttribute("data-group-id"),d=l.getAttribute("data-group-name")||c,u=l.getAttribute("data-in-group")==="1";if(!c||!this._hass||this._pendingGroupPeers.has(c))return;be("light"),this._pendingGroupPeers.set(c,{targetInGroup:!u,startedAt:Date.now()}),this._lastSpeakersSig="",this._renderActivePanel();let h=u?this._hass.callService("media_player","unjoin",{entity_id:c}):this._hass.callService("media_player","join",{entity_id:o,group_members:[c]});Promise.resolve(h).catch(()=>{this._pendingGroupPeers.delete(c),this._lastSpeakersSig="",this._renderActivePanel(),this._showToast(H("speakers.group_error",t,{name:d}))})})}),e.querySelectorAll(".transfer-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();let d=l.getAttribute("data-transfer-id"),u=l.getAttribute("data-transfer-name")||d;if(!(!d||!this._hass)){be("medium");try{let h=a.entityId;if(await this._hass.callService("music_assistant","transfer_queue",{entity_id:d,source_player:h,auto_play:!0}),!this.isConnected)return;(!this._selectedEntityId||this._selectedEntityId===h)&&(this._selectedEntityId=d);try{window.localStorage.setItem(Tr,d)}catch{}this._showToast(H("speakers.transfer_ok",t,{name:u})),this._renderAll(!0)}catch{this.isConnected&&this._showToast(H("speakers.transfer_error",t,{name:u}))}}})}),e.querySelectorAll(".speaker-vol-slider").forEach(l=>{let c=l.getAttribute("data-vol-id"),d=l.parentElement?.querySelector(".volume-pct"),u=null,h=p=>{if(!this.isConnected)return;let g=Math.max(0,Math.min(1,Number(p)/100));this._hass?.callService("media_player","volume_set",{entity_id:c,volume_level:Number(g.toFixed(2))})};Mr(l,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:p=>{d&&(d.textContent=`${p}%`),u===null&&(u=window.setTimeout(()=>{this._speakerVolumeTimers.delete(u),u=null,h(Number(l.getAttribute("data-value")??p))},120),this._speakerVolumeTimers.add(u))},onCommit:p=>{u!==null&&(window.clearTimeout(u),this._speakerVolumeTimers.delete(u),u=null),h(p)},onDragEnd:()=>{this._isDraggingSlider=!1}})}),n>0){let l=e.querySelector(".panel-scroll");l&&(l.scrollTop=n)}}_renderQueueTab(e,t){if(this._queueLoading){e.innerHTML=`<div class="status-msg">${O(H("queue.loading",t))}</div>`;return}if(this._queueError){e.innerHTML=`<div class="status-msg">${O(this._queueError)}</div>`;return}let n=this._pickSelectedSpeaker(this._discoverSpeakers()),r=this._queueData,a=!!r&&po(r,n),o=a&&r?.current_item||null,s=a&&r?.next_item||null,l=a?Number(r?.items||0):0,c=[];if(a&&Array.isArray(r?.queue_items)&&r.queue_items.length>0){let h=o?.queue_item_id||"",p=Number(r.current_index??-1),g=Number(r.queue_offset??0);c=r.queue_items.filter((m,f)=>!(!m||h&&m.queue_item_id===h||p>=0&&g+f<=p)).slice(0,20),c.length===0&&s&&(c=[s])}else s&&(c=[s]);let d=({image:h,title:p,subtitle:g,duration:m})=>`
      <div class="result-row">
        <div class="result-main" style="cursor:default;">
          ${h?`<img class="item-thumb" src="${O(h)}" alt="" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`:'<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>'}
          <div class="item-text">
            <div class="item-title">${O(p)}</div>
            <div class="item-sub">${O([g,m>0?Vi(m):""].filter(Boolean).join(" \xB7 "))}</div>
          </div>
        </div>
      </div>
    `,u=h=>h?d({image:fn(h),title:mo(h),subtitle:_n(h),duration:Number(h.duration||h.media_item?.duration||0)}):"";if(!a&&n?.isActive&&n.title){let h=[n.artist,n.album].filter(Boolean).join(" \xB7 ");e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${O(H("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="queue-section-label">${O(H("queue.now_playing",t))}</div>
            ${d({image:n.pictureUrl,title:n.title,subtitle:h,duration:n.mediaDuration})}
            <div class="status-msg">${O(H("queue.external_source",t))}</div>
          </div>
        </div>
      `}else!o&&c.length===0?e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${O(H("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="status-msg">${O(H("queue.empty",t))}</div>
          </div>
        </div>
      `:e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint">${l>0?O(H("queue.items_count",t,{count:l})):""}</span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${O(H("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${o?`<div class="queue-section-label">${O(H("queue.now_playing",t))}</div>${u(o)}`:""}
            ${c.length>0?`<div class="queue-section-label">${O(H("queue.up_next",t))}</div>${c.map(u).join("")}`:""}
          </div>
        </div>
      `;this._attachImgFallbacks(e),e.querySelector("#queue-refresh-btn")?.addEventListener("click",()=>{be("selection"),this._loadQueue(!0)})}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-music-card")||customElements.define("mj-music-card",Ir);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-music-card")||window.customCards.push({type:"mj-music-card",name:"MJ Music card",description:"First-party Music Assistant player, global provider search, library browser, and multi-room grouping.",preview:!1});var Nr="mj_attention_seen_v1",fo=7*24*60*60*1e3,yn=32,ci="mj-attention-seen",Rr=new Map,bn=null,go=!1;function Pr(){if(bn!==null)return bn;let i=Date.now(),e=dn(Nr,{}),t={},n=!1;if(e&&typeof e=="object"){let r=[];for(let[a,o]of Object.entries(e)){let s=typeof o?.fingerprint=="string"?o.fingerprint:"",l=Number(o?.seenAtMs||0);s&&Number.isFinite(l)&&l>0&&i-l<=fo?r.push([a,{fingerprint:s,seenAtMs:l}]):n=!0}r.sort((a,o)=>o[1].seenAtMs-a[1].seenAtMs),r.length>yn&&(n=!0);for(let[a,o]of r.slice(0,yn))t[a]=o}return bn=t,n&&wn(t),bn}function wn(i){let e=Object.keys(i);if(e.length===0){Ua(Nr);return}if(e.length>yn){let t=e.sort((n,r)=>(i[r]?.seenAtMs||0)-(i[n]?.seenAtMs||0));for(let n of t.slice(yn))delete i[n]}un(Nr,i)}function jc(i,e){try{window.dispatchEvent(new CustomEvent(ci,{detail:{key:i,fingerprint:e}}))}catch{}}function Ke(i,e){if(!i)return;let t=String(e||"").trim();if(!t){Rr.delete(i),Hc(i);return}Rr.set(i,t)}function xn(i,e){if(!i||!e)return!1;let t=Pr(),n=t[i];return n?Date.now()-n.seenAtMs>fo?(delete t[i],wn(t),!1):n.fingerprint===String(e):!1}function Zt(i,e){let t=String(e||"").trim();if(!i||!t)return;let n=Pr(),r=n[i];r&&r.fingerprint===t||(n[i]={fingerprint:t,seenAtMs:Date.now()},wn(n),jc(i,t))}function Jt(i){if(!i)return;let e=Rr.get(i);e&&Zt(i,e)}function Hc(i){if(!i)return;let e=Pr();i in e&&(delete e[i],wn(e))}function $i(i){let e=Array.isArray(i?.warnings)?i.warnings:[];if(e.length===0)return"";let t=e.map(n=>`${n.id||n.event||n.headline||"alert"}:${n.level||"yellow"}`).sort();return`${i.highestLevel||"yellow"}|${t.join(",")}`}function vn(i="",e=""){let t=String(e||"").toLowerCase(),n=String(i||"").toLowerCase().split("/").filter(Boolean),r=n[n.length-1]||"";if((t==="#weather"||r==="weather")&&Jt("weather_alerts"),t==="#cameras"&&Jt("cameras"),(t==="#security-perimeter"||r==="security")&&(Jt("alerts"),Jt("cameras")),(r==="system"||r==="system_batteries"||r==="system_updates"||r==="system_unavailable"||i.startsWith("/config/backup"))&&Jt("system_attention"),(r==="vehicles"||r.startsWith("vehicle_"))&&Jt("vehicles_attention"),r.startsWith("room_")){let a=r.slice(5);a&&Jt(`indoor_air:${a}`),Jt("indoor_air")}}function _o(){if(go||typeof window>"u")return;go=!0;let i=()=>{vn(window.location.pathname,window.location.hash)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("hashchange",i),window.addEventListener("mj-open-popup",e=>{let t=e?.detail?.hash||"";t&&vn(window.location.pathname,t)})}var Fc={none:1,yellow:2,orange:3,red:4},Bc=["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"],zc=new Set(["meteoalarm","dynamic_weather","dmi","dwd_weather_warnings","nws_alerts","weatheralerts","meteo_france","smhi","bom","environment_canada"]),xo=new Set(["","0","none","off","no","clear","cleared","expired","ok","normal","green","unavailable","unknown"]),bo={1:"wind",2:"snow-ice",3:"thunderstorm",4:"fog",5:"high-temperature",6:"low-temperature",7:"coastal-event",8:"forest-fire",9:"avalanches",10:"rain",11:"flood",12:"rain-flood",13:"flood"},yo={wind:"mdi:weather-windy","snow-ice":"mdi:weather-snowy-heavy",thunderstorm:"mdi:weather-lightning-rainy",fog:"mdi:weather-fog","high-temperature":"mdi:thermometer-alert","low-temperature":"mdi:snowflake-alert","coastal-event":"mdi:waves-arrow-up","forest-fire":"mdi:fire-alert",avalanches:"mdi:landslide",rain:"mdi:weather-pouring",flood:"mdi:waves-arrow-up","rain-flood":"mdi:weather-pouring"},vo={yellow:{fg:"#f9a825",bg:"rgba(249, 168, 37, 0.16)",border:"rgba(249, 168, 37, 0.42)",launcherColor:"amber"},orange:{fg:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",border:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",launcherColor:"orange"},red:{fg:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",border:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",launcherColor:"red"}},Wi="__mjWeatherLocationHandoff";function kn(i,e={}){if(!i||typeof window>"u")return;let t=e.targetMode||"any",n=Number(e.ttlMs||5e3);window[Wi]={entityId:i,targetMode:t,expiresAt:Date.now()+Math.max(500,n)}}function ko(i="full",e=1500){if(typeof window>"u")return;let t=window[Wi];!t||t.targetMode!==i||(t.expiresAt=Math.min(t.expiresAt,Date.now()+Math.max(250,e)))}function So(i="full"){if(typeof window>"u")return null;let e=window[Wi];return e?Date.now()>Number(e.expiresAt||0)?(delete window[Wi],null):e.targetMode!=="any"&&e.targetMode!==i?null:(delete window[Wi],e.entityId||null):null}function Sn(i,e){let t=[],n=new Set,r=e||null;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Ui(i,e,t,n){if(!e||!i?.states?.[e]||t.has(e))return!1;let r=i.entities?.[e];if(r&&(r.hidden===!0||r.hidden_by!=null||r.disabled_by!=null))return!1;let a=Sn(i,r?.device_id);return!(a.some(s=>s.disabled_by!=null)||[...Array.isArray(r?.labels)?r.labels:[],...a.flatMap(s=>Array.isArray(s.labels)?s.labels:[])].some(s=>n.has(s)))}function Vc(i){let e=i?.user?.id;if(!e||!i?.states)return null;for(let[t,n]of Object.entries(i.states))if(t.startsWith("person.")&&n?.attributes?.user_id===e)return t;return null}function Ci(i){if(i==null)return"none";let e=String(i).trim().toLowerCase();return!e||xo.has(e)?"none":/\b(red|rød|extreme)\b/.test(e)||/^4(?:\b|;)/.test(e)?"red":/\b(orange|severe)\b/.test(e)||/^3(?:\b|;)/.test(e)?"orange":(/\b(yellow|gul|moderate|minor|advisory)\b/.test(e)||/^2(?:\b|;)/.test(e),"yellow")}function Dr(i){return Fc[Ci(i)]||1}function Ki(i){let e=Ci(i);return vo[e]||vo.yellow}function Or(i){if(i==null)return"";let e=String(i).trim().toLowerCase();if(!e)return"";let t=e.match(/^(\d{1,2})\b/);if(t){let n=Number(t[1]);if(bo[n])return bo[n]}return e.includes("thunder")||e.includes("lightning")||e.includes("torden")?"thunderstorm":e.includes("snow")||e.includes("sleet")||e.includes("sne")||e.includes("isglat")||e.includes("isslag")||/(?:^|[\s_-])(ice|is)(?:$|[\s_-])/.test(e)?"snow-ice":e.includes("wind")||e.includes("gale")||e.includes("storm")||e.includes("bl\xE6st")||e.includes("vind")?"wind":e.includes("fog")||e.includes("t\xE5ge")?"fog":e.includes("high-temp")||e.includes("high temp")||e.includes("heat")||e.includes("varme")||e.includes("hede")?"high-temperature":e.includes("low-temp")||e.includes("low temp")||e.includes("cold")||e.includes("frost")||e.includes("kulde")?"low-temperature":e.includes("coastal")||e.includes("surge")||e.includes("forh\xF8jet vandstand")?"coastal-event":e.includes("flood")||e.includes("oversv\xF8m")?"flood":e.includes("fire")||e.includes("brand")?"forest-fire":e.includes("avalanche")||e.includes("lavine")?"avalanches":e.includes("rain")||e.includes("regn")||e.includes("skybrud")||e.includes("nedb\xF8r")?"rain":""}function En(i,e="yellow"){let t=Or(i);if(t&&yo[t])return yo[t];let n=Ci(e);return n==="red"?"mdi:alert-octagon":n==="orange"?"mdi:alert":"mdi:weather-cloudy-alert"}function qc(i,e,t,n,r){if(!e.startsWith("binary_sensor.")&&!e.startsWith("sensor."))return!1;if(n.has(e))return!0;let a=i?.states?.[e];if(!a)return!1;let o=i.entities?.[e],s=Sn(i,o?.device_id);if([...Array.isArray(o?.labels)?o.labels:[],...s.flatMap(_=>Array.isArray(_.labels)?_.labels:[])].some(_=>String(_).toLowerCase()===r))return!1;let c=String(o?.platform||"").toLowerCase(),d=e.toLowerCase(),u=new Set(d.split(/[._-]+/).filter(Boolean));if(Bc.some(_=>c===_||c.startsWith(`${_}_`)||u.has(_)))return!1;let h=a.attributes||{},p=String(h.device_class||"").toLowerCase(),g=String(o?.translation_key||"").toLowerCase(),m=Array.isArray(h.warnings)||h.awareness_level!=null||h.highest_level!=null||h.headline!=null&&(h.severity!=null||h.expires!=null||h.onset!=null),f=g.includes("warning")||g.includes("alert")||d.includes("warning")||d.includes("alert")||d.includes("varsel")||d.includes("advarsel"),b=o?.device_id||null;return b&&t.has(b)?e.startsWith("binary_sensor.")?p==="safety"||m||f:m||f:c==="meteoalarm"&&e.startsWith("binary_sensor.")?!0:zc.has(c)?p==="safety"||m||f:!!(m||(d.includes("weather")||d.includes("vejr")||c.includes("weather"))&&f)}function Uc(i,e,t={}){let n=i?.states?.[e];if(!n)return[];let r=String(n.state??"").trim(),a=r.toLowerCase();if(!r||a==="unavailable"||a==="unknown")return[];let o=e.startsWith("binary_sensor.");if(!(o?a==="on":!xo.has(a)))return[];let l=n.attributes||{},c=String(l.region_code||t.regionCode||"").trim(),d=String(l.region_name||l.areaDesc||t.regionName||"").trim(),u=t.entityId||"",h=t.name||"";if(Array.isArray(l.warnings)&&l.warnings.length>0){let v=l.warnings.filter(w=>w&&typeof w=="object").map((w,k)=>{let E=Ci(w.level||w.severity||l.highest_level),x=Number(w.level_rank)||Dr(E),C=String(w.headline||w.event||l.headline||l.friendly_name||e).trim(),S=String(w.event||C).trim(),T=Or(w.type||S||C),L=w.id||`${c||d||e}:${S||C}:${w.onset||k}`;return{id:String(L),entityId:e,locationEntityId:u,locationName:h,regionCode:c,regionName:d,level:E==="none"?"yellow":E,levelRank:Math.max(2,x),type:T,headline:C,event:S,description:String(w.description||"").trim(),impacts:String(w.impacts||"").trim(),instruction:String(w.instruction||"").trim(),onset:w.onset||null,expires:w.expires||null}});return v.sort((w,k)=>k.levelRank-w.levelRank),v}let p=l.awareness_level??l.highest_level??l.severity??(o?"yellow":r),g=Ci(p),m=g==="none"?"yellow":g,f=String(l.headline||l.event||l.friendly_name||e).trim(),b=String(l.event||f).trim(),_=Or(l.awareness_type||b||f),y=String(l.description||(!o&&r!==f?r:"")).trim();return[{id:String(l.identifier||`${c||d||e}:${b||f}:${l.onset||l.effective||""}`),entityId:e,locationEntityId:u,locationName:h,regionCode:c,regionName:d,level:m,levelRank:Math.max(2,Dr(m)),type:_,headline:f,event:b,description:y,impacts:String(l.impacts||"").trim(),instruction:String(l.instruction||"").trim(),onset:l.onset||l.effective||null,expires:l.expires||null}]}function wo(i,e,t){if(i==null||i==="")return null;let n=Number(i);return!Number.isFinite(n)||n<e||n>t?null:n}function jr(i){if(typeof i!="string")return null;let e=i.trim();if(!e)return null;try{return new Intl.DateTimeFormat("en-GB",{timeZone:e}),e}catch{return null}}function Ai(i){let e=wo(i?.latitude,-90,90),t=wo(i?.longitude,-180,180);return e===null||t===null?{latitude:null,longitude:null}:{latitude:e,longitude:t}}function Wc(i){if(!Array.isArray(i))return[];let e=[];for(let t of i)if(typeof t=="string"&&t.trim())e.push({entity:t.trim()});else if(t&&typeof t=="object"&&typeof t.entity=="string"&&t.entity.trim()){let n=[];if(typeof t.alert_entity=="string"&&t.alert_entity.trim()&&n.push(t.alert_entity.trim()),Array.isArray(t.alert_entities))for(let a of t.alert_entities)typeof a=="string"&&a.trim()&&n.push(a.trim());let r=Ai(t);e.push({entity:t.entity.trim(),name:typeof t.name=="string"&&t.name.trim()?t.name.trim():null,person:typeof t.person=="string"&&t.person.trim()?t.person.trim():null,isHome:t.is_home===!0,includeOutdoorSensors:t.include_outdoor_sensors===void 0?null:!!t.include_outdoor_sensors,latitude:r.latitude,longitude:r.longitude,timezone:jr(t.timezone||t.time_zone),alertEntities:n})}return e}function Eo(i,e){if(!e)return"";let t=[],n=e.trackedPersonId;if(n&&i?.states?.[n]){let o=String(i.states[n].state||"").trim();if(o&&!["not_home","unknown","unavailable"].includes(o.toLowerCase())){let s=o;o.toLowerCase()==="home"&&(s=i.states["zone.home"]?.attributes?.friendly_name||o),s&&s.toLowerCase()!==String(e.name||"").toLowerCase()&&t.push(s)}}let r=String(e.regionName||"").trim(),a=r.toLowerCase();return r&&!["outside_denmark","unknown","unavailable","none"].includes(a)&&!t.some(o=>o.toLowerCase()===a)&&a!==String(e.name||"").toLowerCase()&&t.push(r),t.join(" \xB7 ")}function Ft(i,e={}){if(!i?.states)return{locations:[],defaultLocation:null,userDynamicLocation:null,homeLocation:null,currentUserPersonId:null};let t=new Set(e?.excluded_entities||e?.exclusions?.entities||[]),n=new Set(e?.excluded_labels||e?.exclusions?.labels||[]),r=String(e?.vehicle_label||e?.vehicles?.label||"vehicle").toLowerCase(),a=e?.home_weather_entity||e?.weather?.entity||e?.entity||null,o=Wc(e?.locations||e?.weather?.locations||[]),s=Vc(i),l=Object.keys(i.states).filter(S=>S.startsWith("weather.")&&Ui(i,S,t,n)).sort((S,T)=>{let L=i.states[S]?.attributes?.friendly_name||S,A=i.states[T]?.attributes?.friendly_name||T;return String(L).localeCompare(String(A))}),c=new Map(o.map(S=>[S.entity,S])),d=new Set(o.flatMap(S=>S.alertEntities||[])),u=[];if(o.length>0){for(let S of o)Ui(i,S.entity,t,n)&&(S.person&&s&&S.person!==s||S.person&&!s||u.push(S.entity));if(s)for(let S of l){if(u.includes(S))continue;(i.states[S]?.attributes||{}).tracked_entity===s&&u.unshift(S)}}else u=[...l];let h=[];for(let S of u){let T=i.states[S];if(!T)continue;let L=T.attributes||{},A=i.entities?.[S],I=c.get(S)||null,N=String(L.tracking_mode||"").toLowerCase(),D=typeof L.tracked_entity=="string"?L.tracked_entity:null,R=I?.person||(D&&D.startsWith("person.")?D:null),P=N==="dynamic"||!!R,B=!!(P&&s&&R===s);if(!!(P&&R&&R!==s)&&!I)continue;let J=String(L.friendly_name||S).trim(),F=String(L.region_code||"").trim(),ee=String(L.region_name||"").trim(),j=I?.latitude!=null&&I?.longitude!=null?{latitude:I.latitude,longitude:I.longitude}:{latitude:null,longitude:null},z=Ai(L),Y=R?Ai(i.states?.[R]?.attributes):{latitude:null,longitude:null},ae=D?Ai(i.states?.[D]?.attributes):{latitude:null,longitude:null},pe=j.latitude!==null?j:z.latitude!==null?z:Y.latitude!==null?Y:ae,ye=I?.timezone||jr(L.timezone||L.time_zone)||null;h.push({entityId:S,deviceId:A?.device_id||null,configName:I?.name||null,name:I?.name||J,friendlyName:J,isDynamic:P,isCurrentUserDynamic:B,trackedEntity:D,trackedPersonId:R,isConfiguredHome:!!I?.isHome,includeOutdoorSensors:I?I.includeOutdoorSensors:null,explicitAlertEntities:(I?.alertEntities||[]).filter(ve=>Ui(i,ve,t,n)),regionCode:F,regionName:ee,latitude:pe.latitude,longitude:pe.longitude,timezone:ye,uvEntityId:null,alertEntityIds:[],activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1})}let p=h.find(S=>S.isConfiguredHome)||h.find(S=>a&&S.entityId===a&&!S.isDynamic)||h.find(S=>S.trackedEntity==="zone.home")||h.find(S=>!S.isDynamic&&(S.entityId.toLowerCase().includes("home")||S.entityId.toLowerCase().includes("hjem")||S.name.toLowerCase()==="home"||S.name.toLowerCase()==="hjem"))||h.find(S=>!S.isDynamic)||h[0]||null,g=Ai(i.config),m=Ai(i.states?.["zone.home"]?.attributes),f=g.latitude!==null?g:m,b=jr(i.config?.time_zone);for(let S of h)if(S.isHome=!!(p&&S.entityId===p.entityId),S.isHome&&((S.latitude===null||S.longitude===null)&&(S.latitude=f.latitude,S.longitude=f.longitude),S.timezone||(S.timezone=b)),S.includeOutdoorSensors===null){let T=S.isCurrentUserDynamic&&S.trackedPersonId&&String(i.states?.[S.trackedPersonId]?.state||"").toLowerCase()==="home";S.includeOutdoorSensors=S.isHome||!!T}o.length===0&&h.sort((S,T)=>{let L=S.isCurrentUserDynamic?0:S.isHome?1:2,A=T.isCurrentUserDynamic?0:T.isHome?1:2;return L!==A?L-A:S.name.localeCompare(T.name)});let _=new Set;for(let S of l){let T=i.entities?.[S]?.device_id;T&&_.add(T)}let y=[];for(let S of Object.keys(i.states))Ui(i,S,t,n)&&qc(i,S,_,d,r)&&y.push({entityId:S,deviceId:i.entities?.[S]?.device_id||null,isBinary:S.startsWith("binary_sensor.")});let v=new Set;for(let S of h)for(let T of S.explicitAlertEntities)S.alertEntityIds.includes(T)||S.alertEntityIds.push(T),v.add(T);let w=new Map;for(let S of h)S.deviceId&&!w.has(S.deviceId)&&w.set(S.deviceId,S);if(w.size>0&&i.entities)for(let[S,T]of Object.entries(i.entities)){if(!S.startsWith("sensor.")||!T?.device_id)continue;let L=w.get(T.device_id);if(!L||L.uvEntityId||!Ui(i,S,t,n))continue;let A=i.states?.[S],I=String(T.translation_key||"").toLowerCase(),N=S.toLowerCase(),D=String(A?.attributes?.unit_of_measurement||"").toLowerCase();(I==="uv_index"||N.endsWith("_uv_index")||N.includes("uv_index")||D==="uv index")&&(L.uvEntityId=S)}let k=new Map;for(let S of y)S.deviceId&&(k.has(S.deviceId)||k.set(S.deviceId,[]),k.get(S.deviceId).push(S));for(let[S,T]of k.entries()){let L=w.get(S);if(!L){if(_.has(S))for(let N of T)v.add(N.entityId);continue}let A=T.filter(N=>N.isBinary),I=A.length>0?A:T;for(let N of I)L.alertEntityIds.includes(N.entityId)||L.alertEntityIds.push(N.entityId);for(let N of T)v.add(N.entityId)}let E=y.filter(S=>!v.has(S.entityId));for(let S of E){let T=i.states[S.entityId],L=[S.entityId,T?.attributes?.friendly_name||"",T?.attributes?.areaDesc||"",T?.attributes?.region_name||""].join(" ").toLowerCase(),A=h.filter(N=>[N.name,N.regionName].map(R=>String(R||"").trim().toLowerCase()).filter(R=>R.length>=3).some(R=>L.includes(R))),I=A.length===1?A[0]:p||h[0];I&&!I.alertEntityIds.includes(S.entityId)&&I.alertEntityIds.push(S.entityId)}for(let S of h){let T=[],L=new Set;for(let A of S.alertEntityIds){let I=Uc(i,A,S);for(let N of I)L.has(N.id)||(L.add(N.id),T.push(N))}T.sort((A,I)=>I.levelRank-A.levelRank),S.activeAlerts=T,T.length>0&&(S.highestAlertLevel=T[0].level,S.highestAlertRank=T[0].levelRank)}let x=h.find(S=>S.isCurrentUserDynamic)||null,C=x||p||h[0]||null;return{locations:h,defaultLocation:C,userDynamicLocation:x,homeLocation:p,currentUserPersonId:s}}function To(i,e={}){let{defaultLocation:t}=Ft(i,e);return t?.entityId||null}function $o(i,e={}){let{homeLocation:t,defaultLocation:n}=Ft(i,e);return t?.entityId||n?.entityId||null}function Mi(i,e={}){let t=Ci(e?.home_alert_min_level||e?.weather?.home_alert_min_level||"yellow"),n=Math.max(2,Dr(t)),{userDynamicLocation:r,homeLocation:a}=Ft(i,e),o=[];r&&o.push(r),a&&(!r||a.entityId!==r.entityId)&&o.push(a);let s=[],l=new Set;for(let d of o)for(let u of d.activeAlerts||[]){if(u.levelRank<n)continue;let h=u.id||`${u.regionCode||u.regionName}:${u.event||u.headline}`;l.has(h)||(l.add(h),s.push({...u,isCurrentUserLocation:d.isCurrentUserDynamic,isHomeLocation:d.isHome}))}s.sort((d,u)=>u.levelRank!==d.levelRank?u.levelRank-d.levelRank:d.isCurrentUserLocation!==u.isCurrentUserLocation?d.isCurrentUserLocation?-1:1:String(d.onset||"").localeCompare(String(u.onset||"")));let c=s[0]||null;return{warnings:s,highestLevel:c?c.level:"none",highestRank:c?c.levelRank:1,targetLocationEntityId:c?c.locationEntityId:null,targetLocationName:c&&(c.regionName||c.locationName)||""}}var Hr={en:{"card.name":"MJ Navigation tile","card.description":"Native tile-style navigation and summary card with semantic icon badge and chevron.","editor.title":"Title","editor.subtitle":"Subtitle","editor.icon":"Icon","editor.color":"Accent color","editor.navigation_path":"Navigation path","editor.show_chevron":"Show navigation chevron","live.all_healthy":"All systems healthy","live.all_good":"All clear","live.low_battery_one":"1 low battery","live.low_battery_many":"{count} low batteries","live.low_short":"{count} low","live.updates_one":"1 update","live.updates_many":"{count} updates","live.updates_available":"{count} available","live.unavailable_count":"{count} unavailable","live.backup_ok":"Healthy","live.backup_attention":"Attention needed","weather.clear-night":"Clear night","weather.cloudy":"Cloudy","weather.exceptional":"Exceptional","weather.fog":"Fog","weather.hail":"Hail","weather.lightning":"Lightning","weather.lightning-rainy":"Thunderstorm","weather.partlycloudy":"Partly cloudy","weather.pouring":"Heavy rain","weather.rainy":"Rainy","weather.snowy":"Snowy","weather.snowy-rainy":"Sleet","weather.sunny":"Sunny","weather.windy":"Windy","weather.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Navigationsflise","card.description":"Navigations- og statuskort i native Tile-stil med semantisk ikon-badge og pil.","editor.title":"Titel","editor.subtitle":"Undertitel","editor.icon":"Ikon","editor.color":"Accentfarve","editor.navigation_path":"Navigationssti","editor.show_chevron":"Vis navigationspil","live.all_healthy":"Alt k\xF8rer normalt","live.all_good":"Alt i orden","live.low_battery_one":"1 lavt batteri","live.low_battery_many":"{count} lave batterier","live.low_short":"{count} lave","live.updates_one":"1 opdatering","live.updates_many":"{count} opdateringer","live.updates_available":"{count} tilg\xE6ngelige","live.unavailable_count":"{count} utilg\xE6ngelige","live.backup_ok":"Sund","live.backup_attention":"Kr\xE6ver opm\xE6rksomhed","weather.clear-night":"Klar nat","weather.cloudy":"Overskyet","weather.exceptional":"Us\xE6dvanligt","weather.fog":"T\xE5ge","weather.hail":"Hagl","weather.lightning":"Lyn","weather.lightning-rainy":"Tordenvejr","weather.partlycloudy":"Delvist skyet","weather.pouring":"Skybrud","weather.rainy":"Regn","weather.snowy":"Sne","weather.snowy-rainy":"Slud","weather.sunny":"Solskin","weather.windy":"Bl\xE6sende","weather.windy-variant":"Bl\xE6sende & skyet"}},Gi={neutral:{bg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09)",fg:"var(--secondary-text-color)"},primary:{bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",fg:"var(--primary-color, #03a9f4)"},green:{bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",fg:"var(--success-color, #4caf50)"},yellow:{bg:"rgba(249, 168, 37, 0.18)",fg:"#f9a825",onFg:"#1c1c1c"},amber:{bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.2)",fg:"var(--state-light-active-color, #ffc107)",onFg:"#1c1c1c"},orange:{bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",fg:"var(--warning-color, #ff9800)"},red:{bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",fg:"var(--error-color, #f44336)"},blue:{bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)",fg:"var(--info-color, #03a9f4)"},purple:{bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.18)",fg:"var(--purple-color, #ab47bc)"},teal:{bg:"rgba(38, 166, 154, 0.18)",fg:"#26a69a"}},Kc={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"};function Gc(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase().startsWith("da")?"da":"en"}function Je(i,e="en",t={}){let r=(Hr[e]||Hr.en)[i]??Hr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Yc(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Xc(i,e){let t=Number(e?.low_battery_threshold??20),n=e?.show_updates!==!1,r=e?.show_unavailable!==!1,a=_t(e),o=Date.now(),s=vt(i,e),l=new Set(e?.excluded_entities||[]),c=new Set(e?.excluded_devices||[]),d=new Set(e?.excluded_areas||[]),u=new Set(e?.excluded_labels||[]),h=0,p=0,g=0,m=0,f=null,b=null;for(let[v,w]of Object.entries(i?.states||{})){if(l.has(v))continue;let k=i.entities?.[v];if(k&&(k.hidden===!0||k.hidden_by!=null||k.disabled_by!=null))continue;let E=Yc(i,k?.device_id);if(E.some(T=>T.disabled_by!=null||c.has(T.id)))continue;let x=k?.area_id||E.find(T=>T.area_id)?.area_id||null;if(x&&d.has(x)||u.size>0&&[...Array.isArray(k?.labels)?k.labels:[],...E.flatMap(L=>Array.isArray(L.labels)?L.labels:[])].some(L=>u.has(L)))continue;let C=w?.state,S=w?.attributes?.device_class;if(r&&C==="unavailable"&&!wt(v,k,w,E,s)){let T=bt(w,a,o);T.isEligible?g+=1:T.expiresAtMs&&(m===0||T.expiresAtMs<m)&&(m=T.expiresAtMs)}if(n&&v.startsWith("update.")&&C==="on"&&(p+=1),v.startsWith("sensor.")&&S==="battery"){let T=Number(C);!Number.isNaN(T)&&T<=t&&(h+=1)}else v.startsWith("binary_sensor.")&&S==="battery"&&C==="on"&&(h+=1);v.startsWith("sensor.")&&v.includes("backup")&&(v.includes("last_successful")&&f===null?f=C:v.includes("manager_state")&&b===null&&(b=C))}let _=b==="error";return{lowBatteryCount:h,pendingUpdatesCount:p,unavailableCount:g,soonestUnavailableExpiryMs:m,hasBackupError:_,isHealthyBackup:!!(f&&f!=="unknown"&&f!=="unavailable"&&!_),backupLastState:f}}function Yi(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Qc(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Jc(i){if(!i)return;if(Qc("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){let t=i;window.location.hash!==t&&(window.location.hash=t),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var Fr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this._currentAttentionKey="",this._currentAttentionFingerprint="",this._onAttentionSeen=()=>{this.isConnected&&this._config?.live_metric&&this._hass&&this._render(!1)}}static getConfigForm(){return{schema:[{name:"title",required:!0,selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"icon",selector:{icon:{}}},{name:"color",selector:{select:{mode:"dropdown",options:["neutral","primary","green","yellow","amber","orange","red","blue","purple","teal"]}}}]},{name:"navigation_path",selector:{text:{}}},{name:"show_chevron",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Je(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"Devices",subtitle:"View all devices",icon:"mdi:devices",color:"primary",navigation_path:"system_devices",show_chevron:!0}}setConfig(e){this._config={title:"",subtitle:"",icon:"mdi:chevron-right",color:"neutral",navigation_path:"",show_chevron:!0,show_badge:!1,badge_color:"",badge_icon:"",badge_count:0,live_metric:"",low_battery_threshold:20,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._render(!0)}connectedCallback(){window.addEventListener(ci,this._onAttentionSeen),this._config?.live_metric&&this._hass&&this._render(!0)}disconnectedCallback(){window.removeEventListener(ci,this._onAttentionSeen),this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass&&this._render(!1)},t)}set hass(e){if(this._hass=e,!(!this._config?.live_metric||!this.isConnected)){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}_resolvePresentation(){let e=this._config.subtitle||"",t=this._config.icon||"mdi:chevron-right",n=this._config.color||"neutral",r=!!this._config.show_badge,a=this._config.badge_color||"",o=this._config.badge_icon||"",s=Math.max(0,Number(this._config.badge_count||0)),l=this._config.live_metric,c=0,d="",u="";if(l&&this._hass){let p=Gc(this._config,this._hass),g=l==="weather"?null:Xc(this._hass,this._config);if(g&&(l==="system_summary"||l==="unavailable")&&(c=g.soonestUnavailableExpiryMs||0),l==="system_summary"){let m=[];g.lowBatteryCount>0&&m.push(g.lowBatteryCount===1?Je("live.low_battery_one",p):Je("live.low_battery_many",p,{count:g.lowBatteryCount})),g.pendingUpdatesCount>0&&m.push(g.pendingUpdatesCount===1?Je("live.updates_one",p):Je("live.updates_many",p,{count:g.pendingUpdatesCount})),g.unavailableCount>0&&m.push(Je("live.unavailable_count",p,{count:g.unavailableCount}));let f=g.lowBatteryCount+g.pendingUpdatesCount+g.unavailableCount+(g.hasBackupError?1:0);f>0?(e=m.length>0?m.slice(0,2).join(" \xB7 "):Je("live.backup_attention",p),n=g.lowBatteryCount>0||g.hasBackupError?"red":"orange",r=!0,a=n,s=f,(g.lowBatteryCount>0||g.hasBackupError||g.unavailableCount>0)&&(d="system_attention",u=`bat:${g.lowBatteryCount}|unavail:${g.unavailableCount}|bak:${g.hasBackupError?1:0}`,Ke(d,u))):(e=Je("live.all_healthy",p),n="green",r=!1,a="",s=0,Ke("system_attention",""))}else if(l==="low_batteries")g.lowBatteryCount>0?(e=Je("live.low_short",p,{count:g.lowBatteryCount}),t="mdi:battery-alert",n="red",r=!0,a="red",s=g.lowBatteryCount):(e=Je("live.all_good",p),t="mdi:battery-check-outline",n="green",r=!1,a="",s=0);else if(l==="pending_updates")g.pendingUpdatesCount>0?(e=Je("live.updates_available",p,{count:g.pendingUpdatesCount}),t="mdi:update",n="blue",r=!0,a="blue",s=g.pendingUpdatesCount):(e=Je("live.all_good",p),t="mdi:update",n="green",r=!1,a="",s=0);else if(l==="unavailable")g.unavailableCount>0?(e=Je("live.unavailable_count",p,{count:g.unavailableCount}),t="mdi:cloud-off-outline",n="orange",r=!0,a="orange",s=g.unavailableCount):(e=Je("live.all_good",p),t="mdi:check-circle-outline",n="green",r=!1,a="",s=0);else if(l==="weather"){let m={home_weather_entity:this._config.home_weather_entity||null,locations:this._config.locations||[],home_alert_min_level:this._config.home_alert_min_level||"yellow",excluded_entities:this._config.excluded_entities||[],excluded_labels:this._config.excluded_labels||[],vehicle_label:this._config.vehicle_label||"vehicle"},b=Ft(this._hass,m).defaultLocation?.entityId||(this._config.weather_entity&&this._hass.states?.[this._config.weather_entity]?this._config.weather_entity:Object.keys(this._hass.states||{}).find(y=>y.startsWith("weather.")))||null,_=b?this._hass.states[b]:null;if(_){let y=String(_.state||""),v=Je(`weather.${y}`,p),w=_.attributes?.temperature,k=_.attributes?.temperature_unit||"\xB0C",E=w!=null&&!Number.isNaN(Number(w))?`${Number(w).toFixed(1)} ${k}`:"";e=[v,E].filter(Boolean).join(" \xB7 "),t=Kc[y]||"mdi:weather-partly-cloudy",n=y==="sunny"?"amber":y==="clear-night"?"purple":"blue";let x=Mi(this._hass,m);if(x.warnings.length>0){let C=x.highestLevel||"yellow";r=!0,a=C==="red"?"red":C==="orange"?"orange":"yellow",o="mdi:exclamation",s=0,d="weather_alerts",u=$i(x),Ke(d,u)}else r=!1,a="",o="",s=0,Ke("weather_alerts","")}}else if(l==="backup")if(g.isHealthyBackup){if(e=Je("live.backup_ok",p),g.backupLastState){let m=new Date(g.backupLastState);if(!Number.isNaN(m.getTime())){let f=String(m.getHours()).padStart(2,"0"),b=String(m.getMinutes()).padStart(2,"0");e=`${e} \xB7 ${f}:${b}`}}t="mdi:cloud-check-outline",n="green",r=!1,a="",s=0}else e=Je("live.backup_attention",p),t="mdi:cloud-alert-outline",n="orange",r=!0,a="red",s=0}let h=!!(d&&u&&!xn(d,u));return this._currentAttentionKey=d,this._currentAttentionFingerprint=u,this._syncUnavailableExpiryTimer(c),{subtitle:e,icon:t,color:n,showBadge:r,badgeColor:a,badgeIcon:o,badgeCount:s,hasUnseenAttention:h}}getCardSize(){return 1}getGridOptions(){return{columns:6,rows:1,min_columns:6,min_rows:1}}_render(e=!1){if(!this.shadowRoot)return;let{subtitle:t,icon:n,color:r,showBadge:a,badgeColor:o,badgeIcon:s,badgeCount:l,hasUnseenAttention:c}=this._resolvePresentation(),d=[this._config.title,t,n,r,a?1:0,o,s,l,c?1:0,this._config.navigation_path,this._config.show_chevron!==!1?1:0].join("|");if(!e&&d===this._lastSignature)return;this._lastSignature=d;let u=Gi[r]||Gi.neutral,h=!!this._config.navigation_path,p=a||l>0||!!s,g=Gi[o]||Gi[r]||Gi.orange,m=g.onFg||"#ffffff",f=p?s?`<span class="icon-badge icon" style="background: ${g.fg}; color: ${m};"><ha-icon icon="${Yi(s)}"></ha-icon></span>`:l>0?`<span class="icon-badge count" style="background: ${g.fg}; color: ${m};">${l>99?"99+":l}</span>`:`<span class="icon-badge dot" style="background: ${g.fg};"></span>`:"",b=t?`<div class="tile-subtitle">${Yi(t)}</div>`:"",_=h&&this._config.show_chevron!==!1?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"";if(this.shadowRoot.innerHTML=`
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
          cursor: ${h?"pointer":"default"};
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
          border: 2px solid ${g.fg};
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
        class="${h?"clickable":""}"
        tabindex="${h?"0":"-1"}"
        role="${h?"button":"region"}"
        aria-label="${Yi(this._config.title)}"
      >
        <div class="icon-circle ${c?"has-attention":""}">
          <ha-icon icon="${Yi(n)}"></ha-icon>
          ${f}
        </div>
        <div class="tile-body">
          <div class="tile-title">${Yi(this._config.title)}</div>
          ${b}
        </div>
        ${_}
      </ha-card>
    `,h){let y=this.shadowRoot.querySelector("ha-card"),v=()=>{this._currentAttentionKey&&this._currentAttentionFingerprint&&Zt(this._currentAttentionKey,this._currentAttentionFingerprint),Jc(this._config.navigation_path)};y?.addEventListener("click",v),y?.addEventListener("keydown",w=>{(w.key==="Enter"||w.key===" ")&&(w.preventDefault(),v())})}}};customElements.get("mj-nav-tile-card")||customElements.define("mj-nav-tile-card",Fr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-nav-tile-card")||window.customCards.push({type:"mj-nav-tile-card",name:"MJ Navigation tile",description:"Native tile-style navigation and summary card with semantic icon badge and chevron.",preview:!0});var Ao="mj_navbar_paused_media_v1",Co="mj_navbar_tv_passthrough_v1",Br=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,Zc=/\b(tv|e?arc|optical|hdmi|line[- ]?in)\b/i,zr=new Map;function ed(){let i=new Map;try{let e=window.localStorage?.getItem(Ao);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a?.pausedSinceMs||0);Number.isFinite(o)&&o>0&&n-o<=864e5&&i.set(r,{pausedSinceMs:o,mediaKey:String(a?.mediaKey||"")})}}catch{}return i}function Mo(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())r&&e-r.pausedSinceMs<=864e5&&(t[n]={pausedSinceMs:r.pausedSinceMs,mediaKey:r.mediaKey||""});window.localStorage?.setItem(Ao,JSON.stringify(t))}catch{}}function td(){let i=new Map;try{let e=window.localStorage?.getItem(Co);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a||0);Number.isFinite(o)&&o>0&&n-o<=144e5&&i.set(r,o)}}catch{}return i}function Lo(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())e-r<=144e5&&(t[n]=r);window.localStorage?.setItem(Co,JSON.stringify(t))}catch{}}var di=ed(),ui=td();function $n(i){if(!i||i.isTv)return!1;let e=String(i.source||"").trim(),t=String(i.mediaTitle||"").trim(),n=String(i.appName||"").trim();if(e&&Br.test(e)||t&&Br.test(t)||n&&Br.test(n))return!0;if(!i.mediaArtist&&!(i.mediaDuration>0)){let r=`${e} ${t}`.trim();if(r&&Zc.test(r))return!0}return!1}function Xi(i){return zr.get(i)||null}function id(i,e){zr.set(i,e)}function Bt(i){zr.delete(i)}function ei(i,e,t=""){let n=di.get(i);n&&n.pausedSinceMs===e&&n.mediaKey===t||(di.set(i,{pausedSinceMs:e,mediaKey:t}),Mo(di))}function Tn(i){di.has(i)&&(di.delete(i),Mo(di))}function An(i,e=Date.now()){let t=ui.get(i)||0;ui.set(i,e),(!t||e-t>=6e4)&&Lo(ui)}function Io(i){ui.has(i)&&(ui.delete(i),Lo(ui))}function nd(i,e=Date.now()){let t=ui.get(i)||0;return t?e-t>144e5?(Io(i),!1):!0:!1}function Cn({entityId:i,stateObject:e,isTv:t,isIdleState:n,isTvPassthrough:r,mediaTitle:a,mediaArtist:o,mediaDuration:s,nowMs:l=Date.now()}){let c=Xi(i),d=e?.attributes||{};if(!t&&!c&&(r||nd(i,l)))return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let u=di.get(i)||null,h=!!(u&&l-u.pausedSinceMs<=18e4);if(n&&!c&&!h)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};if(!a&&!c)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let p=e?.last_changed?Date.parse(e.last_changed):0,g=Number.isFinite(p)&&p>0?p:0,m=`${a}|${o}|${Math.round(Number(d.media_position||0))}|${d.media_position_updated_at||""}`,f=u&&(!u.mediaKey||u.mediaKey===m)?u.pausedSinceMs:0;if(!f){if(c)f=g>=c.lastActiveAt-1e4?Math.min(l,g):l;else{let b=Number(d.media_position||0),_=d.media_position_updated_at?Date.parse(d.media_position_updated_at):0;if(Number.isFinite(_)&&_>0){if(s>0){let y=_+Math.max(0,s-Math.max(0,b))*1e3+3e4;if(l-y>18e4)return ei(i,y,m),Bt(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}else if(l-_>18e4&&g>_+3e4)return ei(i,_,m),Bt(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}f=g>0?Math.min(l,g):0}f>0&&ei(i,f,m)}return!f||l-f>18e4?(Bt(i),f>0&&ei(i,f,m),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}):{isActive:!0,pausedExpiresAt:f+18e4,cachedSnapshot:c}}function Mn(i,e=Date.now()){i&&((i.isPlaying||i.isBuffering)&&!i.isTvPassthrough?(Io(i.entityId),Tn(i.entityId),id(i.entityId,{mediaTitle:i.mediaTitle||"",mediaArtist:i.mediaArtist||"",pictureUrl:i.pictureUrl||"",source:i.source||"",lastActiveAt:e})):i.isTvOn&&Tn(i.entityId))}function Ln(i){let e=0;if(Array.isArray(i))for(let t of i)t?.isPaused&&t.pausedExpiresAt>0&&(e===0||t.pausedExpiresAt<e)&&(e=t.pausedExpiresAt);return e}var Vr={en:{"card.name":"MJ Navbar card","card.description":"Responsive docked bottom bar and desktop side rail with live attention badges.","editor.base_path":"Dashboard base path","editor.desktop_position":"Desktop position","editor.desktop_min_width":"Desktop breakpoint (px)","editor.mobile_mode":"Mobile style","editor.mobile_show_labels":"Show labels on mobile","editor.show_media_player":"Show floating Now Playing bar","media.pause":"Pause","media.play":"Play","media.turn_off":"Turn off","media.paused_state":"Paused","media.buffering_state":"Loading...","media.next":"Next track","media.volume":"Volume","media.mute":"Toggle mute","media.switch_player":"Switch active player","media.close_volume":"Close volume controls","media.minimize":"Minimize player","media.expand":"Show Now Playing bar","media.group":"Speaker group","media.group_close":"Close speaker group","media.group_leader":"Main","media.group_error":"Could not update speaker group for {name}.","editor.position_left":"Left rail","editor.position_right":"Right rail","editor.position_bottom":"Bottom bar","editor.mode_docked":"Docked full-width","editor.mode_floating":"Floating pill"},da:{"card.name":"MJ Navigationsbar","card.description":"Responsiv bundbar p\xE5 mobil og sidebj\xE6lke p\xE5 desktop med live statusprik.","editor.base_path":"Dashboard basissti","editor.desktop_position":"Desktop-placering","editor.desktop_min_width":"Desktop-skillepunkt (px)","editor.mobile_mode":"Mobil-stil","editor.mobile_show_labels":"Vis tekst p\xE5 mobil","editor.show_media_player":"Vis sv\xE6vende Afspiller nu-bar","media.pause":"Pause","media.play":"Afspil","media.turn_off":"Sluk","media.paused_state":"Sat p\xE5 pause","media.buffering_state":"Indl\xE6ser...","media.next":"N\xE6ste nummer","media.volume":"Lydstyrke","media.mute":"Sl\xE5 lyd til eller fra","media.switch_player":"Skift aktiv afspiller","media.close_volume":"Luk lydstyrkekontrol","media.minimize":"Minim\xE9r afspiller","media.expand":"Vis Afspiller nu-bar","media.group":"H\xF8jttalergruppe","media.group_close":"Luk h\xF8jttalergruppe","media.group_leader":"Hoved","media.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","editor.position_left":"Venstre sidebj\xE6lke","editor.position_right":"H\xF8jre sidebj\xE6lke","editor.position_bottom":"Bundbar","editor.mode_docked":"Fuld bredde i bund","editor.mode_floating":"Sv\xE6vende pille"}},rd=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--mdc-theme-surface","--rgb-card-background-color","--primary-color","--rgb-primary-color","--primary-text-color","--secondary-text-color","--divider-color","--ha-card-border-color","--warning-color","--error-color","--app-header-background-color"];function ad(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ye(i,e="en",t={}){let r=(Vr[e]||Vr.en)[i]??Vr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function _e(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ge(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function qr(){try{return document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")||null}catch{return null}}function od(i){try{let e=i?.getRootNode?.(),t=0;for(;e&&t<12;){let n=e.host;if(!n)break;if(n.tagName==="HUI-SECTIONS-VIEW")return n.shadowRoot?.querySelector(".wrapper, .container")||n;e=n.getRootNode?.(),t+=1}}catch{}return null}function sd(){try{window.scrollTo({top:0,behavior:"smooth"});let t=qr()?.shadowRoot?.querySelector("hui-root")?.shadowRoot?.querySelector("#view");t&&typeof t.scrollTo=="function"&&t.scrollTo({top:0,behavior:"smooth"})}catch{}}function Kr(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function ld(i,e){if(!i?.states)return{hasAttention:!1,soonestUnavailableExpiryMs:0};let t=Number(e.low_battery_threshold??20),n=e.show_updates!==!1,r=e.show_unavailable!==!1,a=_t(e),o=Date.now(),s=vt(i,e),l=new Set(e.excluded_entities||[]),c=new Set(e.excluded_devices||[]),d=new Set(e.excluded_areas||[]),u=new Set(e.excluded_labels||[]),h=i.entities||{},p=i.devices||{},g=0;for(let[m,f]of Object.entries(i.states)){if(l.has(m))continue;let b=h[m];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let _=Kr(p,b?.device_id);if(_.some(k=>k.disabled_by!=null||c.has(k.id)))continue;let y=b?.area_id||_.find(k=>k.area_id)?.area_id||null;if(y&&d.has(y)||u.size>0&&[...Array.isArray(b?.labels)?b.labels:[],..._.flatMap(E=>Array.isArray(E.labels)?E.labels:[])].some(E=>u.has(E)))continue;let v=f?.state,w=f?.attributes?.device_class;if(n&&m.startsWith("update.")&&v==="on")return{hasAttention:!0,soonestUnavailableExpiryMs:0};if(m.startsWith("sensor.")&&w==="battery"){let k=Number(v);if(!Number.isNaN(k)&&k<=t)return{hasAttention:!0,soonestUnavailableExpiryMs:0}}if(m.startsWith("binary_sensor.")&&w==="battery"&&v==="on")return{hasAttention:!0,soonestUnavailableExpiryMs:0};if(r&&v==="unavailable"&&!wt(m,b,f,_,s)){let k=bt(f,a,o);if(k.isEligible)return{hasAttention:!0,soonestUnavailableExpiryMs:0};k.expiresAtMs&&(g===0||k.expiresAtMs<g)&&(g=k.expiresAtMs)}if(m.startsWith("sensor.")&&m.includes("backup")&&m.includes("manager_state")&&v==="error")return{hasAttention:!0,soonestUnavailableExpiryMs:0}}return{hasAttention:!1,soonestUnavailableExpiryMs:g}}var cd=1,Ro=4,Po=8,dd=32,ud=256,hd=4096,pd=16384,Do=524288,In=new Set;function md(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,c=h=>{let p=i.getBoundingClientRect(),g=p.width>0?Math.max(0,Math.min(1,(h-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+g*(n-t))},d=h=>{let p=Math.max(t,Math.min(n,Number(h))),g=n>t?(p-t)/(n-t):0,m=g*100;return i.style.setProperty("--slider-pct",`${m.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",h=>{if(!(r||h.button>0))if(h.stopPropagation(),o=h.pointerId,s=h.clientX,l=h.clientY,h.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let p=d(c(h.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==o||a==="idle"||a==="cancelled")return;let p=h.clientX-s,g=h.clientY-l;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){h.stopPropagation();let m=d(c(h.clientX));e.onInput?.(m)}});let u=(h,p)=>{if(h.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!p){let m=d(c(h.clientX));e.onCommit?.(m)}e.onDragEnd?.()}else if(g==="pending"&&!p){let m=d(c(h.clientX));e.onInput?.(m),e.onCommit?.(m)}};i.addEventListener("pointerup",h=>u(h,!1)),i.addEventListener("pointercancel",h=>u(h,!0)),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(r)return;let p=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let m=d(p+g);e.onInput?.(m),e.onCommit?.(m)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let m=d(p-g);e.onInput?.(m),e.onCommit?.(m)}})}function gd(i,e){if(e)try{(i?.isConnected?i:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}catch{}}function Oo(i,e){let t=i?.entities||{},n=i?.devices||{},r=i?.states||{},a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),l=new Set(e?.excluded_labels||[]),c=String(e?.vehicle_label||"vehicle").trim().toLowerCase(),d=new Set(e?.vehicle_device_ids||[]),u=new Set((e?.vehicle_device_names||[]).map(g=>String(g).trim().toLowerCase()).filter(Boolean)),h=e?.media_require_area===!0,p=new Set;for(let[g,m]of Object.entries(r)){if(!g.startsWith("device_tracker."))continue;let f=m?.attributes||{};if(!(f.source_type==="gps"||typeof f.latitude=="number"&&typeof f.longitude=="number"))continue;let _=t[g]?.device_id;_&&p.add(_)}return{entities:t,devices:n,excludedEntities:a,excludedDevices:o,excludedAreas:s,excludedLabels:l,vehicleLabel:c,vehicleDeviceIds:d,vehicleDeviceNames:u,gpsDeviceIds:p,requireArea:h}}function jo(i,e){let{entities:t,devices:n,excludedEntities:r,excludedDevices:a,excludedAreas:o,excludedLabels:s,vehicleLabel:l,vehicleDeviceIds:c,vehicleDeviceNames:d,gpsDeviceIds:u,requireArea:h}=e;if(r.has(i))return!0;let p=t[i];if(p&&(p.hidden===!0||p.hidden_by!=null||p.disabled_by!=null))return!0;let g=p?.device_id||"",m=Kr(n,g);if(m.some(y=>y.disabled_by!=null)||g&&(a.has(g)||c.has(g)||m.some(y=>a.has(y.id)||c.has(y.id)))||m.length>0&&d.size>0&&m.some(v=>{let w=String(v.name||"").trim().toLowerCase(),k=String(v.name_by_user||"").trim().toLowerCase();return w&&d.has(w)||k&&d.has(k)}))return!0;let f=m.find(y=>y.area_id)?.area_id||"",b=p?.area_id||f;if(b&&o.has(b)||h&&!b||g&&(u.has(g)||m.some(y=>u.has(y.id)))&&!b)return!0;let _=[...Array.isArray(p?.labels)?p.labels:[],...m.flatMap(y=>Array.isArray(y.labels)?y.labels:[])];for(let y of _){if(s.has(y))return!0;let v=String(y||"").trim().toLowerCase();if(l&&(v===l||v.includes("vehicle")))return!0}return!1}function fd(i,e,t){if(!i?.states||!t)return[];let n=Oo(i,e),r=n.entities,a=[];for(let[o,s]of Object.entries(i.states)){if(!o.startsWith("media_player.")||s?.state==="unavailable"||jo(o,n)||r[o]?.platform!==t)continue;let c=s.attributes||{},d=Number(c.supported_features||0);if(!(d&Do))continue;let u=typeof c.volume_level=="number"?c.volume_level:null;a.push({entityId:o,friendlyName:c.friendly_name||o,supportsVolume:(d&Ro)!==0,supportsMute:(d&Po)!==0,volumePercent:u!==null?Math.round(Math.max(0,Math.min(1,u))*100):50,isMuted:c.is_volume_muted===!0,state:s.state})}return a.sort((o,s)=>o.friendlyName.localeCompare(s.friendlyName))}function No(i){if(!i||!(i.mediaDuration>0))return null;let e=i.isPlaying!==!1&&i.mediaPositionUpdatedAt?Math.max(0,(Date.now()-i.mediaPositionUpdatedAt)/1e3):0,t=Math.min(i.mediaDuration,Math.max(0,i.mediaPosition+e));return Math.max(0,Math.min(100,t/i.mediaDuration*100))}function _d(i,e){if(!i?.states||e.show_media_player===!1)return[];let t=Oo(i,e),n=t.entities,r=t.devices,a=[],o=new Map,s=Date.now();for(let[g,m]of Object.entries(i.states)){if(!g.startsWith("media_player.")||jo(g,t))continue;let f=m?.attributes||{},b=n[g],_=Kr(r,b?.device_id),y=b?.area_id||_.find(ne=>ne.area_id)?.area_id||"",v=m?.state;f.device_class==="tv"&&y&&(o.has(y)||o.set(y,[]),o.get(y).push(String(v||"")));let w=f.device_class==="tv",k=v==="playing",E=v==="buffering",x=v==="paused",C=v==="idle",S=w&&v==="on";if(!k&&!E&&!x&&!C&&!S){Bt(g);continue}let T=Xi(g),L=f.media_title||f.app_name||w&&f.source||""||((x||C)&&T?T.mediaTitle:""),A=w?jt(i,g,L):null,I=A?.name||L,N=f.app_name||"",D=f.media_artist||f.media_series_title||"",R=Number(f.media_duration||0),P=!w&&$n({isTv:w,source:f.source||"",mediaTitle:I,appName:N,mediaArtist:D,mediaDuration:R});P&&(Bt(g),An(g,s));let B=x,X=0;if(x||C){let ne=Cn({entityId:g,stateObject:m,isTv:w,isIdleState:C,isTvPassthrough:P,mediaTitle:I,mediaArtist:D,mediaDuration:R,nowMs:s});if(!ne.isActive)continue;B=!0,X=ne.pausedExpiresAt}let J=b?.platform||"",F=f.friendly_name||g,ee=D||(B&&T?T.mediaArtist:""),j=f.entity_picture_local||f.entity_picture||w&&A?.pictureUrl||""||(B&&T?T.pictureUrl:""),z=String(j||"").trim(),Y=z&&z.toLowerCase()!=="none"&&!In.has(z)?z:"",ae=w&&(/\bhdmi\b/i.test(String(I))||/\bhdmi\b/i.test(String(f.source||""))),pe=Number(f.supported_features||0),ye=Number(f.media_position||0),ve=f.media_position_updated_at?Date.parse(f.media_position_updated_at):0,xe=typeof f.volume_level=="number"?f.volume_level:null,q=xe!==null?Math.round(Math.max(0,Math.min(1,xe))*100):50,ge=f.is_volume_muted===!0,fe=(pe&cd)!==0,Se=(pe&pd)!==0,le=(pe&hd)!==0,M=(pe&ud)!==0,W=(pe&Do)!==0,Z=Array.isArray(f.group_members)?f.group_members.filter(ne=>typeof ne=="string"):[],Q=S&&M,ce=Q?"turn_off":fe?"media_pause":le?"media_stop":"media_play_pause",me=Se?"media_play":"media_play_pause",K=Q?"mdi:power":!fe&&le?"mdi:stop":"mdi:pause",te=(k?6:E?5:S?2:0)+(w?0:4)+(ee?3:0)+(R>0?2:0)+(Y?2:0)+(I&&!ae?2:0)-(ae?3:0);a.push({entityId:g,areaId:y,platform:J,isTv:w,isTvOn:S,isTvPassthrough:P,usePowerPrimary:Q,appName:N,playerState:v,isPlaying:k,isPaused:B,pausedExpiresAt:X,isBuffering:E,friendlyName:F,mediaTitle:I,mediaArtist:ee,source:f.source||"",pictureUrl:Y,icon:f.icon||A?.icon||(w?"mdi:television-play":"mdi:music-note"),supportsNext:!S&&!ae&&(pe&dd)!==0,supportsVolume:(pe&Ro)!==0,supportsMute:(pe&Po)!==0,supportsGrouping:W,groupMembers:Z,volumePercent:q,isMuted:ge,pauseService:ce,playService:me,pauseIcon:K,mediaDuration:Number.isFinite(R)&&R>0?R:0,mediaPosition:Number.isFinite(ye)&&ye>=0?ye:0,mediaPositionUpdatedAt:Number.isFinite(ve)?ve:0,score:te})}let l=new Map(a.map(g=>[g.entityId,g])),c=new Set;for(let g of a)if(g.groupMembers.length>1){let m=g.groupMembers[0];if(m&&l.has(m))for(let f of g.groupMembers)f!==m&&c.add(f)}let d=new Map;for(let g of a)g.isTv&&g.areaId&&!c.has(g.entityId)&&(d.has(g.areaId)||d.set(g.areaId,g));let u=new Map;for(let g of a){if(c.has(g.entityId)||g.isTv||!g.areaId||!g.isTvPassthrough)continue;let m=d.get(g.areaId);if(m){c.add(g.entityId),u.has(m.entityId)||u.set(m.entityId,g);continue}let f=o.get(g.areaId);Array.isArray(f)&&f.length>0&&c.add(g.entityId)}for(let g of a)c.has(g.entityId)||Mn(g,s);let h=new Map,p=[];for(let g of a){if(c.has(g.entityId))continue;let m=u.get(g.entityId)||null,f=!g.supportsGrouping&&m?.supportsGrouping?m:g,b=m?.supportsVolume?m:g,_=f.groupMembers||[],y=Math.max(1,_.length),v=y>1?`${g.friendlyName} +${y-1}`:g.friendlyName,w=[];f.supportsGrouping&&f.platform&&(h.has(f.platform)||h.set(f.platform,fd(i,e,f.platform)),w=h.get(f.platform)||[]),p.push({...g,volumeEntityId:b.entityId,supportsVolume:b.supportsVolume,supportsMute:b.supportsMute,volumePercent:b.volumePercent,isMuted:b.isMuted,supportsGrouping:f.supportsGrouping,groupMembers:_,title:g.mediaTitle||v,subtitle:g.mediaTitle?[g.mediaArtist,v].filter(Boolean).join(" \xB7 "):g.source||(y>1?v:""),groupedMembersCount:y,groupLeaderId:_.length>0?_[0]:f.entityId,groupPeers:w,canGroup:f.supportsGrouping&&w.length>1})}return p.sort((g,m)=>m.score-g.score||g.friendlyName.localeCompare(m.friendlyName))}function bd(i,e,t){let n=String(e||"").replace(/\/+$/,"")||"/",r=String(i.url||"").replace(/\/+$/,"");if(r&&n===r||i.match_root&&t&&n===t.replace(/\/+$/,""))return!0;if(Array.isArray(i.match_prefixes)){for(let a of i.match_prefixes)if(a&&n.includes(a))return!0}return!1}var Ur="mj_navbar_media_minimized_v1";function yd(){try{return window.localStorage?.getItem(Ur)==="1"}catch{return!1}}function vd(i){try{i?window.localStorage?.setItem(Ur,"1"):window.localStorage?.removeItem(Ur)}catch{}}function wd(i){if(!i?.states||typeof i.states!="object")return!1;for(let e in i.states)return!0;return!1}var hi={portalEl:null,shadowRoot:null,styleEl:null,exitLayerEl:null,mainLayerEl:null,stylesInstalled:!1,activeHosts:new Set,currentHost:null,lastHass:null,hasRenderedWithHass:!1,resizeObserver:null,themeMutationObserver:null,colorSchemeMediaQuery:null,observedPanel:null,listenersInstalled:!1,lastRenderSignature:"",lastThemeKey:"",panelRect:{left:0,width:window.innerWidth},selectedMediaEntityId:null,mediaMinimized:yd(),volumeOpen:!1,groupOpen:!1,isDraggingVolume:!1,isSwipingMedia:!1,pendingDeferredRender:!1,activeSwipeCleanup:null,pendingGroupPeers:new Map,lastSwipeDirection:null,lastMediaTransition:null,hadActiveMedia:!1,wasOnMediaRoute:!1,wasMediaPillVisible:!1,wasMediaFabVisible:!1,wasGroupDrawerOpen:!1,swipeAnimTimer:null,pausedExpiryTimer:null,pausedExpiryTargetAt:0,unavailableExpiryTimer:null,unavailableExpiryTargetAt:0,unmountHideTimer:null,volumeAutoCloseTimer:null,volumeCommitTimer:null,mediaHoldTimer:null,progressInterval:null,activeProgressMeta:null,setMediaMinimized(i){let e=!!i;this.mediaMinimized!==e&&(this.mediaMinimized=e,vd(e))},spawnExitAnimation(i,e,t=[],n=240){if(!i||!this.exitLayerEl)return;let r=i.cloneNode(!0);r.removeAttribute("id"),r.querySelectorAll("[id]").forEach(s=>s.removeAttribute("id")),Array.isArray(t)&&t.length>0&&r.classList.remove(...t),r.classList.add(e),r.setAttribute("aria-hidden","true"),r.style.pointerEvents="none",this.exitLayerEl.appendChild(r);let a=!1,o=()=>{a||(a=!0,r.remove())};r.addEventListener("animationend",o,{once:!0}),window.setTimeout(o,n+70)},clearExitLayer(i=null){if(this.exitLayerEl){if(i){this.exitLayerEl.querySelectorAll(i).forEach(e=>e.remove());return}this.exitLayerEl.replaceChildren()}},clearMediaTimers(){if(this.swipeAnimTimer!==null&&(window.clearTimeout(this.swipeAnimTimer),this.swipeAnimTimer=null),this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0,this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=0,this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),typeof this.activeSwipeCleanup=="function"){let i=this.activeSwipeCleanup;this.activeSwipeCleanup=null,i()}this.isSwipingMedia=!1,this.pendingDeferredRender=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null),this.activeProgressMeta=null},scheduleVolumeAutoClose(){this.volumeAutoCloseTimer!==null&&window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=window.setTimeout(()=>{this.volumeAutoCloseTimer=null,this.volumeOpen&&!this.isDraggingVolume&&(this.volumeOpen=!1,this.render(!0))},6e3)},syncUnavailableExpiryTimer(i){if(!i||i<=0){this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=0;return}if(this.unavailableExpiryTimer!==null&&this.unavailableExpiryTargetAt===i)return;this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=i;let e=Math.min(2147483e3,Math.max(250,i-Date.now()+150));this.unavailableExpiryTimer=window.setTimeout(()=>{this.unavailableExpiryTimer=null,this.unavailableExpiryTargetAt=0,this.render(!0)},e)},syncPausedExpiryTimer(i){let e=Ln(i);if(e===0){this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0;return}if(this.pausedExpiryTimer!==null&&this.pausedExpiryTargetAt===e)return;this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this.pausedExpiryTimer=window.setTimeout(()=>{this.pausedExpiryTimer=null,this.pausedExpiryTargetAt=0,this.render(!0)},t)},syncProgressTicker(i){if(i&&i.isPlaying&&i.mediaDuration>0&&!this.volumeOpen&&!this.mediaMinimized){this.activeProgressMeta={mediaDuration:i.mediaDuration,mediaPosition:i.mediaPosition,mediaPositionUpdatedAt:i.mediaPositionUpdatedAt},this.progressInterval===null&&(this.progressInterval=window.setInterval(()=>{if(!this.activeProgressMeta||!this.shadowRoot)return;let e=this.shadowRoot.getElementById("media-progress-fill");if(!e)return;let t=No(this.activeProgressMeta);t!==null&&(e.style.width=`${t.toFixed(1)}%`)},2e3));return}this.activeProgressMeta=null,this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null)},dismissGroupDrawerInPlace(){if(!this.groupOpen)return;this.groupOpen=!1,this.wasGroupDrawerOpen=!1;let i=this.shadowRoot?.getElementById("media-group-drawer");i&&(this.spawnExitAnimation(i,"drawer-pop-out",["drawer-pop-in"],175),i.remove());let e=this.shadowRoot?.getElementById("media-group-btn");e&&!e.querySelector(".btn-mini-badge")&&e.classList.remove("media-btn-active"),this.lastRenderSignature=""},ensurePortal(){if(this.portalEl||(this.portalEl=document.createElement("div"),this.portalEl.id="mj-navbar-portal",this.portalEl.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:5;",this.shadowRoot=this.portalEl.attachShadow({mode:"open"}),this.shadowRoot.innerHTML=`
        <style id="mj-navbar-styles"></style>
        <div id="mj-navbar-exit-layer"></div>
        <div id="mj-navbar-main-layer"></div>
      `,this.styleEl=this.shadowRoot.getElementById("mj-navbar-styles"),this.exitLayerEl=this.shadowRoot.getElementById("mj-navbar-exit-layer"),this.mainLayerEl=this.shadowRoot.getElementById("mj-navbar-main-layer"),this.stylesInstalled=!1,document.body.appendChild(this.portalEl)),!this.listenersInstalled){this.listenersInstalled=!0;let i=()=>{this.measurePanelBounds(),this.render(!0)},e=()=>{window.requestAnimationFrame(()=>{this.lastThemeKey="",this.currentHost&&(this.syncThemeVars(this.currentHost),this.render(!0))})},t=a=>{a.key==="Escape"&&(this.groupOpen?(this.groupOpen=!1,this.render(!0)):this.volumeOpen&&(this.volumeOpen=!1,this.isDraggingVolume=!1,this.render(!0)))},n=a=>{if(!this.groupOpen||this.isDraggingVolume)return;let o=typeof a.composedPath=="function"?a.composedPath():[],s=this.shadowRoot?.getElementById("media-group-drawer"),l=this.shadowRoot?.getElementById("media-pill");s&&o.includes(s)||l&&o.includes(l)||this.dismissGroupDrawerInPlace()},r=()=>{!document.hidden&&this.currentHost&&this.render(!0)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("resize",i),window.addEventListener("keydown",t),window.addEventListener("focus",r),document.addEventListener("visibilitychange",r),window.addEventListener("pointerdown",n,{capture:!0,passive:!0}),typeof window.matchMedia=="function"&&(this.colorSchemeMediaQuery=window.matchMedia("(prefers-color-scheme: dark)"),this.colorSchemeMediaQuery?.addEventListener?.("change",e)),this._onThemeEnvironmentChange=e}!this.themeMutationObserver&&typeof MutationObserver=="function"&&document.documentElement&&(this.themeMutationObserver=new MutationObserver(this._onThemeEnvironmentChange||(()=>{})),this.themeMutationObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]})),this.observePanel()},observePanel(){let i=qr();i&&i!==this.observedPanel&&(this.resizeObserver&&this.resizeObserver.disconnect(),this.observedPanel=i,typeof ResizeObserver=="function"&&(this.resizeObserver=new ResizeObserver(()=>{this.measurePanelBounds(),this.render(!0)}),this.resizeObserver.observe(i))),this.measurePanelBounds()},measurePanelBounds(){let i=qr();if(i){let e=i.getBoundingClientRect();if(e.width>0){this.panelRect={left:Math.max(0,Math.round(e.left)),width:Math.round(e.width)};return}}this.panelRect={left:0,width:window.innerWidth}},registerHost(i){this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),i?._hass&&(this.lastHass=i._hass),this.activeHosts.add(i),this.currentHost=i,this.ensurePortal(),this.syncThemeVars(i),this.render(!0)},unregisterHost(i){if(this.activeHosts.delete(i),this.currentHost===i){let e=Array.from(this.activeHosts);this.currentHost=e[e.length-1]||null}this.activeHosts.size===0&&this.portalEl?(this.unmountHideTimer!==null&&window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=window.setTimeout(()=>{this.unmountHideTimer=null,this.activeHosts.size===0&&this.portalEl&&(this.portalEl.style.display="none",this.lastRenderSignature="",this.lastHass=null,this.hasRenderedWithHass=!1,this.volumeOpen=!1,this.groupOpen=!1,this.isDraggingVolume=!1,this.hadActiveMedia=!1,this.wasOnMediaRoute=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers(),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null,this.observedPanel=null),this.themeMutationObserver&&(this.themeMutationObserver.disconnect(),this.themeMutationObserver=null))},140)):this.render(!0)},syncThemeVars(i){if(this.portalEl)try{let e=i?window.getComputedStyle(i):null,t=document.querySelector("home-assistant"),n=t?window.getComputedStyle(t):null,r=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let a of rd){let o=e?.getPropertyValue(a)?.trim()||n?.getPropertyValue(a)?.trim()||r?.getPropertyValue(a)?.trim()||"";o?this.portalEl.style.setProperty(a,o):this.portalEl.style.removeProperty(a)}}catch{}},render(i=!1){if(!this.portalEl||!this.shadowRoot||!this.currentHost)return;if((this.isDraggingVolume||this.isSwipingMedia)&&!i){this.pendingDeferredRender=!0;return}if(i&&typeof this.activeSwipeCleanup=="function"){let q=this.activeSwipeCleanup;this.activeSwipeCleanup=null,q(),this.isSwipingMedia=!1}if(i&&typeof this.activeVolumeCleanup=="function"){let q=this.activeVolumeCleanup;this.activeVolumeCleanup=null,q(),this.isDraggingVolume=!1}else i&&(this.isDraggingVolume=!1);this.pendingDeferredRender=!1;let e=this.currentHost,t=e._config||{},n=e._hass||this.lastHass||null;n&&(this.lastHass=n);let r=Array.isArray(t.routes)?t.routes:[],a=String(t.base_path||"").replace(/\/+$/,""),o=window.location.pathname||"/";if(!(!a||o===a||o.startsWith(`${a}/`))||r.length===0){this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers();return}this.portalEl.style.display="block";let l=Number(t.desktop_min_width??1024),c=window.innerWidth>=l,d=t.desktop_position||"left",u=t.mobile_mode||"docked",h=c?t.desktop_show_labels!==!1:t.mobile_show_labels!==!1,p=ad(t,n),g=!!window.matchMedia?.("(prefers-color-scheme: dark)")?.matches,m=`${n?.themes?.theme||""}|${n?.themes?.darkMode?1:0}|${g?1:0}`;m!==this.lastThemeKey&&(this.lastThemeKey=m,this.syncThemeVars(e));let f=0,b=r.map((q,ge)=>{let fe=bd(q,o,a),Se=!!q.badge_show;if(q.badge_kind==="system_attention"){let le=ld(n,q);Se=le.hasAttention,le.soonestUnavailableExpiryMs>0&&(f===0||le.soonestUnavailableExpiryMs<f)&&(f=le.soonestUnavailableExpiryMs)}return{index:ge,url:q.url||"",label:q.label||"",icon:fe&&q.icon_selected?q.icon_selected:q.icon||"mdi:circle",selected:fe,hasBadge:Se,badgeColor:q.badge_color||"var(--warning-color, #ff9800)"}});this.syncUnavailableExpiryTimer(f);let _=o.replace(/\/+$/,"").endsWith("/media"),y=wd(n);y&&(this.hasRenderedWithHass=!0);let v=_d(n,t),w=v.length>0,k=_?[]:v,E=0;if(this.selectedMediaEntityId&&k.length>0){let q=k.findIndex(ge=>ge.entityId===this.selectedMediaEntityId);q>=0?E=q:this.selectedMediaEntityId=null}let x=k[E]||null;if(y&&t.show_media_player!==!1&&!w&&this.setMediaMinimized(!1),!x)this.volumeOpen=!1,this.groupOpen=!1,this.pendingGroupPeers.clear();else if(x.supportsVolume||(this.volumeOpen=!1),x.canGroup||(this.groupOpen=!1),this.pendingGroupPeers.size>0){let q=Date.now(),ge=new Set(x.groupMembers.length>0?x.groupMembers:[x.groupLeaderId||x.entityId]);for(let[fe,Se]of Array.from(this.pendingGroupPeers.entries()))(ge.has(fe)===Se.targetInGroup||q-Se.startedAt>8e3)&&this.pendingGroupPeers.delete(fe)}let C=x?No(x):null,S=C!==null?Math.round(C):-1,T=this.groupOpen&&x?.groupPeers?x.groupPeers.map(q=>`${q.entityId}:${q.volumePercent}:${q.isMuted?1:0}`).join(","):"",L=Array.from(this.pendingGroupPeers.keys()).sort().join(","),A=x?[x.entityId,x.playerState,x.title,x.subtitle,x.pictureUrl,x.volumePercent,x.isMuted?1:0,x.supportsNext?1:0,x.supportsVolume?1:0,x.canGroup?1:0,x.groupMembers.join(","),E,k.length,this.mediaMinimized?1:0,this.volumeOpen?1:0,this.groupOpen?1:0,T,L].join("|"):"",I=[p,m,o,c?"D":"M",d,u,h?1:0,this.panelRect.left,this.panelRect.width,A,b.map(q=>`${q.url}:${q.selected?1:0}:${q.hasBadge?1:0}:${q.label}`).join("|")].join("#");if(!i&&I===this.lastRenderSignature){this.hadActiveMedia=w,this.wasOnMediaRoute=_,this.syncPausedExpiryTimer(v),this.syncProgressTicker(x);return}this.lastRenderSignature=I;let N=!!x&&!this.mediaMinimized;for(let q of this.activeHosts)q._applyLayoutClearance(c,d,u,N);let D=c?d==="bottom"?"desktop-bottom":d==="right"?"desktop-rail rail-right":"desktop-rail rail-left":u==="floating"?"mobile-floating":"mobile-docked",R="";c&&d==="left"?R=`left: ${this.panelRect.left+12}px;`:c&&d==="right"?R="right: 12px;":c&&d==="bottom"?R=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%);`:!c&&u==="docked"?R=`left: ${this.panelRect.left}px; width: ${this.panelRect.width}px;`:!c&&u==="floating"&&(R=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%); max-width: ${Math.max(260,this.panelRect.width-24)}px;`);let P="",B="",X="";if(x)if(c)d==="right"?(P=`left: ${this.panelRect.left+20}px; bottom: 20px; width: 388px;`,B=`left: ${this.panelRect.left+20}px; bottom: 106px; width: 388px;`,X=`left: ${this.panelRect.left+20}px; bottom: 20px;`):(P="right: 20px; bottom: 20px; width: 388px;",B="right: 20px; bottom: 106px; width: 388px;",X="right: 20px; bottom: 20px;");else if(this.panelRect.width>=600){let q=Math.min(388,Math.max(320,this.panelRect.width-32));P=`right: 16px; width: ${q}px;`,B=`right: 16px; width: ${q}px;`,X="right: 16px;"}else{let q=Math.max(240,this.panelRect.width-24);P=`left: ${this.panelRect.left+12}px; width: ${q}px;`,B=`left: ${this.panelRect.left+12}px; width: ${q}px;`,X="right: 14px;"}let J=this.hadActiveMedia,F=this.wasOnMediaRoute,ee=this.wasMediaPillVisible,j=this.wasMediaFabVisible,z=this.wasGroupDrawerOpen,Y=!x&&(J&&!w||!F&&_),ae=ee&&Y,pe=j&&Y,ye=!J&&w||F&&!_&&w,ve=!!(x&&!this.mediaMinimized&&this.groupOpen&&x.canGroup);if(x)this.clearExitLayer(".pill-exit-out, .fab-exit-out");else{if(ae){let q=this.shadowRoot.getElementById("media-pill");q&&this.spawnExitAnimation(q,"pill-exit-out",["slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"],240)}if(pe){let q=this.shadowRoot.getElementById("media-fab");q&&this.spawnExitAnimation(q,"fab-exit-out",["fab-pop-in"],220)}}if(z&&!ve){let q=this.shadowRoot.getElementById("media-group-drawer");q&&this.spawnExitAnimation(q,"drawer-pop-out",["drawer-pop-in"],175)}let xe="";if(x){let q=x.isMuted?"mdi:volume-off":x.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",ge=c?"media-desktop":u==="floating"?"media-mobile-floating":"media-mobile-docked";if(this.mediaMinimized){let fe=this.lastMediaTransition==="minimize"||ye?"fab-pop-in":"";this.lastMediaTransition=null,xe=`
          <button
            type="button"
            class="media-fab ${ge} ${fe}"
            style="${X}"
            id="media-fab"
            aria-label="${_e(Ye("media.expand",p))}"
            title="${_e(x.title)}"
          >
            <ha-icon icon="mdi:speaker-play"></ha-icon>
            ${k.length>1?`<span class="media-fab-badge">${k.length}</span>`:'<span class="media-fab-dot"></span>'}
          </button>
        `}else{let fe=new Set(x.groupMembers.length>0?x.groupMembers:[x.entityId]),Se=!z&&this.groupOpen?"drawer-pop-in":"",le=this.groupOpen&&x.canGroup?`
              <div
                class="media-group-drawer ${ge} ${Se}"
                style="${B}"
                id="media-group-drawer"
              >
                <div class="group-drawer-header">
                  <div class="group-drawer-title">
                    <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                    <span>${_e(Ye("media.group",p))}</span>
                    <span class="group-count-pill">${fe.size}/${x.groupPeers.length}</span>
                  </div>
                  <button
                    type="button"
                    class="media-btn media-btn-sm"
                    id="media-group-close-btn"
                    aria-label="${_e(Ye("media.group_close",p))}"
                  >
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
                <div class="group-peer-list">
                  ${x.groupPeers.map(M=>{let W=M.entityId===x.groupLeaderId,Z=W||fe.has(M.entityId),Q=this.pendingGroupPeers.has(M.entityId);return`
                        <div class="group-peer-row ${Z?"is-member":""} ${Q?"is-pending":""}">
                          <button
                            type="button"
                            class="group-peer-toggle"
                            data-peer-id="${_e(M.entityId)}"
                            data-peer-name="${_e(M.friendlyName)}"
                            data-member="${Z?"1":"0"}"
                            data-leader="${W?"1":"0"}"
                            ${W||Q?"disabled":""}
                          >
                            <span class="group-check ${Z&&!Q?"checked":""}">
                              ${Q?'<span class="mj-spin-sm"></span>':`<ha-icon icon="${Z?"mdi:check":"mdi:plus"}"></ha-icon>`}
                            </span>
                            <span class="group-peer-name">${_e(M.friendlyName)}</span>
                            ${W?`<span class="group-leader-tag">${_e(Ye("media.group_leader",p))}</span>`:""}
                          </button>
                          ${Z&&M.supportsVolume?`
                                <div class="group-peer-vol">
                                  <div
                                    class="mj-slider-track group-vol-slider"
                                    role="slider"
                                    tabindex="0"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    aria-valuenow="${M.volumePercent}"
                                    aria-label="${_e(M.friendlyName)}"
                                    data-peer-vol-id="${_e(M.entityId)}"
                                    data-value="${M.volumePercent}"
                                    style="--slider-pct:${M.volumePercent}%;--slider-ratio:${(M.volumePercent/100).toFixed(4)};"
                                  >
                                    <div class="mj-slider-rail">
                                      <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                                    </div>
                                  </div>
                                  <span class="group-vol-pct">${M.volumePercent}%</span>
                                </div>
                              `:""}
                        </div>
                      `}).join("")}
                </div>
              </div>
            `:"";if(this.volumeOpen)xe=`
            ${le}
            <div
              class="media-pill media-volume-open ${ge}"
              style="${P} --vol-pct:${x.volumePercent}%;"
              id="media-pill"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${x.volumePercent}"
              aria-label="${_e(Ye("media.volume",p))}"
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
                      aria-label="${_e(Ye("media.mute",p))}"
                    >
                      <ha-icon icon="${q}"></ha-icon>
                    </button>
                  `:`
                    <span class="media-icon media-icon-compact volume-pill-control">
                      <ha-icon icon="${q}"></ha-icon>
                    </span>
                  `}
              <div class="volume-wash-meta">
                <span class="volume-device">${_e(x.friendlyName)}</span>
                <span class="volume-pct-pill" id="media-volume-value">${x.volumePercent}%</span>
              </div>
              <button
                type="button"
                class="media-btn volume-pill-control"
                id="media-volume-close-btn"
                aria-label="${_e(Ye("media.close_volume",p))}"
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          `;else{let M=x.isBuffering?[Ye("media.buffering_state",p),x.friendlyName].filter(Boolean).join(" \xB7 "):x.isPaused?[Ye("media.paused_state",p),x.subtitle||x.friendlyName].filter(Boolean).join(" \xB7 "):x.subtitle,W=x.usePowerPrimary?Ye("media.turn_off",p):x.isPaused?Ye("media.play",p):Ye("media.pause",p),Z=x.isBuffering?'<span class="mj-spin"></span>':`<ha-icon icon="${_e(x.isPaused?"mdi:play":x.pauseIcon)}"></ha-icon>`,Q=this.lastSwipeDirection==="left"?"slide-in-right":this.lastSwipeDirection==="right"?"slide-in-left":this.lastMediaTransition==="expand"?"pill-expand-in":ye?"pill-appear-in":"";this.lastSwipeDirection=null,this.lastMediaTransition=null;let ce=k.length>1?k[(E-1+k.length)%k.length]:null,me=k.length>1?k[(E+1)%k.length]:null,K=`
            <div class="media-swipe-hint ${ge}" style="${P}" id="media-swipe-hint" aria-hidden="true">
              <div class="swipe-hint-side swipe-hint-left" id="swipe-hint-left">
                ${ce?`<ha-icon icon="mdi:chevron-left"></ha-icon><ha-icon icon="${_e(ce.icon)}"></ha-icon><span>${_e(ce.friendlyName)}</span>`:""}
              </div>
              <div class="swipe-hint-down" id="swipe-hint-down">
                <ha-icon icon="mdi:chevron-down"></ha-icon>
                <span>${_e(Ye("media.minimize",p))}</span>
              </div>
              <div class="swipe-hint-side swipe-hint-right" id="swipe-hint-right">
                ${me?`<span>${_e(me.friendlyName)}</span><ha-icon icon="${_e(me.icon)}"></ha-icon><ha-icon icon="mdi:chevron-right"></ha-icon>`:""}
              </div>
            </div>
          `;xe=`
            ${le}
            ${K}
            <div
              class="media-pill ${ge} ${x.isPaused?"media-paused":""} ${Q}"
              style="${P}"
              id="media-pill"
              role="button"
              tabindex="0"
              aria-label="${_e(x.title)}"
            >
              <span class="media-art-slot" id="media-art-slot">
                ${x.pictureUrl?`<img class="media-art" id="media-art-img" src="${_e(x.pictureUrl)}" alt="" />`:`<span class="media-icon"><ha-icon icon="${_e(x.icon)}"></ha-icon></span>`}
              </span>
              <div class="media-meta">
                <div class="media-title-row">
                  <span class="media-title">${_e(x.title)}</span>
                  ${k.length>1?`<span class="media-switcher" aria-hidden="true">${E+1}/${k.length}</span>`:""}
                </div>
                ${M?`<span class="media-subtitle">${_e(M)}</span>`:""}
              </div>
              <div class="media-controls">
                ${x.canGroup?`
                      <button
                        type="button"
                        class="media-btn ${this.groupOpen||x.groupedMembersCount>1?"media-btn-active":""}"
                        id="media-group-btn"
                        aria-label="${_e(Ye("media.group",p))}"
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
                        aria-label="${_e(Ye("media.volume",p))}"
                      >
                        <ha-icon icon="${q}"></ha-icon>
                      </button>
                    `:""}
                <button
                  type="button"
                  class="media-btn media-btn-primary"
                  id="media-pause-btn"
                  aria-label="${_e(W)}"
                >
                  ${Z}
                </button>
                ${x.supportsNext?`
                      <button
                        type="button"
                        class="media-btn"
                        id="media-next-btn"
                        aria-label="${_e(Ye("media.next",p))}"
                      >
                        <ha-icon icon="mdi:skip-next"></ha-icon>
                      </button>
                    `:""}
              </div>
              ${x.isBuffering?'<div class="media-progress"><div class="media-progress-indeterminate"></div></div>':C!==null?`
                      <div class="media-progress">
                        <div class="media-progress-fill" id="media-progress-fill" style="width:${C.toFixed(1)}%;"></div>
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
      <nav class="nav-shell ${D}" style="${R}" aria-label="Dashboard navigation">
        ${b.map(q=>`
              <button
                type="button"
                class="nav-btn ${q.selected?"selected":""}"
                data-url="${_e(q.url)}"
                data-selected="${q.selected?"1":"0"}"
                aria-current="${q.selected?"page":"false"}"
                aria-label="${_e(q.label)}"
              >
                <span class="icon-pill">
                  <ha-icon icon="${_e(q.icon)}"></ha-icon>
                  ${q.hasBadge?`<span class="badge-dot" style="background:${_e(q.badgeColor)};"></span>`:""}
                </span>
                ${h&&q.label?`<span class="nav-label">${_e(q.label)}</span>`:""}
              </button>
            `).join("")}
      </nav>
    `),this.hadActiveMedia=w,this.wasOnMediaRoute=_,this.wasMediaPillVisible=!!x&&!this.mediaMinimized,this.wasMediaFabVisible=!!x&&this.mediaMinimized,this.wasGroupDrawerOpen=ve,this.syncPausedExpiryTimer(v),this.syncProgressTicker(x),x)if(this.mediaMinimized)this.shadowRoot.getElementById("media-fab")?.addEventListener("click",()=>{Ge("selection"),this.lastMediaTransition="expand",this.setMediaMinimized(!1),this.render(!0)});else{let q=()=>t.media_popup_hash?(this.groupOpen&&(this.groupOpen=!1,this.render(!0)),window.location.hash!==t.media_popup_hash&&(window.location.hash=t.media_popup_hash),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t.media_popup_hash},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})),!0):!1,ge=()=>{this.groupOpen&&(this.groupOpen=!1,this.render(!0)),(e.isConnected?e:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:x.entityId},bubbles:!0,composed:!0}))},fe=le=>{if(k.length<=1){this.isSwipingMedia=!1;return}let M=(E+le+k.length)%k.length;this.selectedMediaEntityId=k[M].entityId,this.groupOpen=!1,this.volumeOpen=!1,this.isSwipingMedia=!1,Ge("selection"),this.render(!0)},Se=()=>{Ge("selection"),this.lastMediaTransition="minimize",this.setMediaMinimized(!0),this.groupOpen=!1,this.volumeOpen=!1,this.isDraggingVolume=!1,this.isSwipingMedia=!1,this.render(!0)};if(this.groupOpen&&x.canGroup&&(this.shadowRoot.getElementById("media-group-close-btn")?.addEventListener("click",le=>{le.stopPropagation(),Ge("selection"),this.groupOpen=!1,this.render(!0)}),this.shadowRoot.querySelectorAll(".group-peer-toggle").forEach(le=>{le.addEventListener("click",M=>{M.stopPropagation();let W=le.getAttribute("data-peer-id"),Z=le.getAttribute("data-peer-name")||W,Q=le.getAttribute("data-leader")==="1",ce=le.getAttribute("data-member")==="1";if(!W||Q||!n||this.pendingGroupPeers.has(W))return;Ge("light"),this.pendingGroupPeers.set(W,{targetInGroup:!ce,startedAt:Date.now()}),this.render(!0);let me=ce?n.callService("media_player","unjoin",{entity_id:W}):n.callService("media_player","join",{entity_id:x.groupLeaderId||x.entityId,group_members:[W]});Promise.resolve(me).catch(()=>{this.pendingGroupPeers.delete(W),this.render(!0),gd(e,Ye("media.group_error",p,{name:Z}))})})}),this.shadowRoot.querySelectorAll(".group-vol-slider").forEach(le=>{let M=le.getAttribute("data-peer-vol-id"),W=le.parentElement?.querySelector(".group-vol-pct"),Z=null,Q=ce=>{if(!M)return;let me=Math.max(0,Math.min(1,Number(ce)/100));n?.callService("media_player","volume_set",{entity_id:M,volume_level:Number(me.toFixed(2))})};md(le,{min:0,max:100,onDragStart:()=>{this.isDraggingVolume=!0},onInput:ce=>{W&&(W.textContent=`${ce}%`),Z===null&&(Z=window.setTimeout(()=>{Z=null,Q(Number(le.getAttribute("data-value")??ce))},120))},onCommit:ce=>{Z!==null&&(window.clearTimeout(Z),Z=null),Q(ce)},onDragEnd:()=>{this.isDraggingVolume=!1}})})),this.volumeOpen){let le=x.volumeEntityId||x.entityId,M=this.shadowRoot.getElementById("media-mute-btn"),W=this.shadowRoot.getElementById("media-volume-close-btn"),Z=this.shadowRoot.getElementById("media-pill"),Q=this.shadowRoot.getElementById("media-volume-value"),ce=!1;M?.addEventListener("click",K=>{if(K.stopPropagation(),ce){K.preventDefault(),ce=!1;return}Ge("light"),this.scheduleVolumeAutoClose(),n?.callService("media_player","volume_mute",{entity_id:le,is_volume_muted:!x.isMuted})}),W?.addEventListener("click",K=>{if(K.stopPropagation(),ce){K.preventDefault(),ce=!1;return}Ge("selection"),this.volumeOpen=!1,this.isDraggingVolume=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.render(!0)});let me=K=>{let te=Math.max(0,Math.min(1,Number(K)/100));n?.callService("media_player","volume_set",{entity_id:le,volume_level:Number(te.toFixed(2))})};if(Z){let K=null,te=null,ne=0,Oe=0,$e=!1,gt=8,Re=oe=>{let we=Z.getBoundingClientRect();if(we.width<=0)return 0;let Fe=14,je=Math.max(1,we.width-Fe*2),lt=Math.max(0,Math.min(1,(oe-(we.left+Fe))/je));return Math.round(lt*100)},et=oe=>{let we=Math.max(0,Math.min(100,Number(oe)));return Z.style.setProperty("--vol-pct",`${we}%`),Z.setAttribute("aria-valuenow",String(we)),Z.setAttribute("data-value",String(we)),Q&&(Q.textContent=`${we}%`),we},ft=oe=>{this.scheduleVolumeAutoClose(),this.volumeCommitTimer===null&&(this.volumeCommitTimer=window.setTimeout(()=>{this.volumeCommitTimer=null,me(Number(Z.getAttribute("data-value")??oe))},110))},tt=(oe,we)=>{$e=!0,this.isDraggingVolume=!0,this.activeVolumeCleanup=()=>{te!==null&&(window.cancelAnimationFrame(te),te=null),K=null,$e=!1,this.isDraggingVolume=!1},Z.classList.add("is-dragging-volume");try{Z.setPointerCapture(oe)}catch{}let Fe=et(Re(we));ft(Fe)},ut=()=>{if(te=null,K===null||!$e)return;let oe=et(Re(ne));ft(oe)};Z.addEventListener("pointerdown",oe=>{if(oe.pointerType==="mouse"&&oe.button!==0)return;ce=!1;let we=!!oe.target.closest("button");if(K=oe.pointerId,Oe=oe.clientX,ne=oe.clientX,we){$e=!1;return}oe.stopPropagation(),tt(oe.pointerId,oe.clientX)}),Z.addEventListener("pointermove",oe=>{if(oe.pointerId===K){if(ne=oe.clientX,!$e){if(Math.abs(oe.clientX-Oe)<gt)return;ce=!0,oe.stopPropagation(),tt(oe.pointerId,oe.clientX);return}oe.stopPropagation(),te===null&&(te=window.requestAnimationFrame(ut))}});let ht=(oe,we)=>{if(oe.pointerId!==K)return;let Fe=$e;if(K=null,$e=!1,te!==null&&(window.cancelAnimationFrame(te),te=null),!!Fe){if(Z.classList.remove("is-dragging-volume"),this.isDraggingVolume=!1,this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),!we){let je=et(Re(oe.clientX));me(je)}ce&&window.setTimeout(()=>{ce=!1},0),this.scheduleVolumeAutoClose()}};Z.addEventListener("pointerup",oe=>ht(oe,!1)),Z.addEventListener("pointercancel",oe=>ht(oe,!0)),Z.addEventListener("keydown",oe=>{let we=Number(Z.getAttribute("data-value")??x.volumePercent);if(oe.key==="ArrowRight"||oe.key==="ArrowUp"){oe.preventDefault();let Fe=et(we+5);me(Fe),this.scheduleVolumeAutoClose()}else if(oe.key==="ArrowLeft"||oe.key==="ArrowDown"){oe.preventDefault();let Fe=et(we-5);me(Fe),this.scheduleVolumeAutoClose()}})}}else{let le=this.shadowRoot.getElementById("media-art-img");le&&x.pictureUrl&&le.addEventListener("error",()=>{In.size>100&&In.clear(),In.add(x.pictureUrl);let se=this.shadowRoot?.getElementById("media-art-slot");se&&(se.innerHTML=`<span class="media-icon"><ha-icon icon="${_e(x.icon)}"></ha-icon></span>`)});let M=!1;this.shadowRoot.getElementById("media-group-btn")?.addEventListener("click",se=>{se.stopPropagation(),Ge("selection"),this.groupOpen=!this.groupOpen,this.groupOpen&&(this.volumeOpen=!1),this.render(!0)}),this.shadowRoot.getElementById("media-volume-btn")?.addEventListener("click",se=>{se.stopPropagation(),Ge("selection"),this.groupOpen=!1,this.volumeOpen=!0,this.scheduleVolumeAutoClose(),this.render(!0)}),this.shadowRoot.getElementById("media-pause-btn")?.addEventListener("click",se=>{if(se.stopPropagation(),Ge("light"),x.usePowerPrimary){n?.callService("media_player","turn_off",{entity_id:x.entityId});return}x.isPaused?(Tn(x.entityId),n?.callService("media_player",x.playService,{entity_id:x.entityId})):(ei(x.entityId,Date.now(),""),n?.callService("media_player",x.pauseService,{entity_id:x.entityId}))}),this.shadowRoot.getElementById("media-next-btn")?.addEventListener("click",se=>{se.stopPropagation(),Ge("light"),n?.callService("media_player","media_next_track",{entity_id:x.entityId})});let Q=this.shadowRoot.getElementById("media-pill"),ce=this.shadowRoot.getElementById("media-swipe-hint"),me=18,K=56,te=.75,ne=52,Oe=34,$e=.55,gt=c&&d==="right"?-1:1,Re=()=>Math.max(72,Math.min(104,Math.round((Q?.clientWidth||340)*.25))),et=null,ft=0,tt=0,ut=0,ht=0,oe=0,we=[],Fe=!1,je=null,lt=!1,bi=null,gl=()=>this.dismissGroupDrawerInPlace(),si=()=>{ce?.classList.remove("is-active","dir-left","dir-right","dir-down","swipe-ready"),Q?.classList.remove("swipe-ready")},La=()=>{si(),Q&&(Q.style.transition="transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 200ms ease",Q.style.transform="",Q.style.opacity="")},tr=(se,Be=130)=>{let it=Math.abs(se);return it<=Be?se:Math.sign(se)*(Be+(it-Be)*.28)},Ia=(se=0)=>{this.pendingDeferredRender&&(se>0?window.setTimeout(()=>{!this.isSwipingMedia&&this.pendingDeferredRender&&this.render(!1)},se):this.render(!1))},fl=()=>{if(bi=null,!Fe||!Q)return;let se=ut-ft,Be=ht-tt;if(je==="x"){let it=Math.abs(se)<=me?0:se-Math.sign(se)*me;if(k.length>1){let Et=Re(),pt=tr(it,130),at=Math.abs(se)>=Et;Q.style.transition="none",Q.style.transform=`translate3d(${pt.toFixed(1)}px, 0, 0)`,Q.style.opacity=String(Math.max(.45,1-Math.abs(pt)/260).toFixed(2)),Q.classList.toggle("swipe-ready",at),ce&&(ce.classList.add("is-active"),ce.classList.toggle("dir-left",se<-me),ce.classList.toggle("dir-right",se>me),ce.classList.remove("dir-down"),ce.classList.toggle("swipe-ready",at)),at!==lt&&(lt=at,at&&Ge("light"))}else{let Et=tr(it*.25,28);Q.style.transition="none",Q.style.transform=`translate3d(${Et.toFixed(1)}px, 0, 0)`}}else if(je==="y")if(Be>me){let it=Be-me,Et=tr(it,86),pt=Math.min(1,it/ne),at=gt*pt*22,ln=Math.max(.84,1-Et/380),li=Be>=ne;Q.style.transition="none",Q.style.transform=`translate3d(${at.toFixed(1)}px, ${Et.toFixed(1)}px, 0) scale(${ln.toFixed(3)})`,Q.style.opacity=String(Math.max(.32,1-Et/135).toFixed(2)),Q.classList.toggle("swipe-ready",li),ce&&(ce.classList.add("is-active","dir-down"),ce.classList.remove("dir-left","dir-right"),ce.classList.toggle("swipe-ready",li)),li!==lt&&(lt=li,li&&Ge("light"))}else if(Be<-me){let it=Math.max(-12,(Be+me)*.16);Q.style.transition="none",Q.style.transform=`translate3d(0, ${it.toFixed(1)}px, 0)`,Q.style.opacity="1",si(),lt=!1}else Q.style.transition="none",Q.style.transform="translate3d(0, 0, 0)",Q.style.opacity="1",si(),lt=!1},Na=se=>{if(!Fe||se.pointerId!==et||!Q)return;let Be=performance.now();for(ut=se.clientX,ht=se.clientY,we.push({x:ut,y:ht,t:Be});we.length>2&&Be-we[0].t>95;)we.shift();let it=ut-ft,Et=ht-tt,pt=Math.abs(it),at=Math.abs(Et);if((pt>12||at>12)&&this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),!je&&(pt>me&&pt>at*1.5?je="x":at>me&&at>pt*1.35&&(je="y"),je)){gl();try{Q.setPointerCapture(se.pointerId)}catch{}}je&&bi===null&&(bi=window.requestAnimationFrame(fl))},ji=()=>{bi!==null&&(window.cancelAnimationFrame(bi),bi=null),window.removeEventListener("pointermove",Na),window.removeEventListener("pointerup",Ra),window.removeEventListener("pointercancel",Pa),this.activeSwipeCleanup===ji&&(this.activeSwipeCleanup=null)},Ra=se=>{if(!Fe||se.pointerId!==et)return;this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),ji(),Fe=!1,et=null;let Be=se.clientX-ft,it=se.clientY-tt,Et=performance.now(),pt=we[0]||{x:ft,y:tt,t:oe},at=Math.max(16,Et-pt.t),ln=(se.clientX-pt.x)/at,li=(se.clientY-pt.y)/at,_l=Re();if(we=[],je==="y"&&(it>=ne||it>=Oe&&li>=$e)){M=!0,je=null,lt=!1,si(),Q?(Q.style.transition="transform 175ms cubic-bezier(0.32, 0, 0.2, 1), opacity 165ms ease",Q.style.transform=`translate3d(${gt*56}px, 58px, 0) scale(0.42)`,Q.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,Se()},170)):Se();return}if(je==="x"&&k.length>1&&(Math.abs(Be)>=_l||Math.abs(Be)>=K&&Math.abs(ln)>=te&&Math.sign(ln)===Math.sign(Be))){M=!0,je=null,lt=!1;let bl=Be<0?"left":"right",yl=Be<0?"-115%":"115%",Oa=Be<0?1:-1;this.lastSwipeDirection=bl,si(),Q?(Q.style.transition="transform 170ms cubic-bezier(0.2, 0, 0.2, 1), opacity 160ms ease",Q.style.transform=`translate3d(${yl}, 0, 0)`,Q.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,fe(Oa)},165)):fe(Oa);return}let Da=!!je&&(Math.abs(Be)>me||Math.abs(it)>me);Da&&(M=!0),je?La():si(),je=null,lt=!1,this.isSwipingMedia=!1,Ia(Da?250:0)},Pa=se=>{!Fe||se.pointerId!==et||(this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),ji(),Fe=!1,et=null,je=null,lt=!1,La(),this.isSwipingMedia=!1,Ia(250))};Q?.addEventListener("animationend",()=>{Q.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in")}),Q?.addEventListener("pointerdown",se=>{se.pointerType==="mouse"&&se.button!==0||se.target.closest(".media-btn")||Fe||this.swipeAnimTimer!==null||(Q.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"),et=se.pointerId,ft=se.clientX,tt=se.clientY,ut=ft,ht=tt,oe=performance.now(),we=[{x:ft,y:tt,t:oe}],M=!1,Fe=!0,je=null,lt=!1,this.isSwipingMedia=!0,window.addEventListener("pointermove",Na,{passive:!0}),window.addEventListener("pointerup",Ra),window.addEventListener("pointercancel",Pa),this.activeSwipeCleanup=ji,this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),t.media_popup_hash&&(this.mediaHoldTimer=window.setTimeout(()=>{this.mediaHoldTimer=null,M=!0,Fe=!1,et=null,je=null,lt=!1,ji(),si(),this.isSwipingMedia=!1,Ge("medium"),q()},520)))}),Q?.addEventListener("click",se=>{if(!se.target.closest("button")){if(M){M=!1;return}if(this.groupOpen){Ge("selection"),this.groupOpen=!1,this.render(!0);return}Ge("selection"),ge()}}),Q?.addEventListener("keydown",se=>{se.target?.closest?.("button")||(se.key==="Enter"||se.key===" ")&&(se.preventDefault(),Ge("selection"),ge())})}}this.shadowRoot.querySelectorAll(".nav-btn").forEach(q=>{q.addEventListener("click",()=>{let ge=q.getAttribute("data-url");if(!ge)return;Ge("selection");let fe=(window.location.pathname||"").replace(/\/+$/,""),Se=ge.replace(/\/+$/,"");if(fe===Se&&!window.location.hash){sd();return}typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",ge),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))})})}},Wr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._styledSectionsContainer=null,this.shadowRoot.innerHTML='<style>:host{display:block;pointer-events:none;}.spacer{height:0;}</style><div class="spacer"></div>'}static getConfigForm(){return{schema:[{name:"base_path",selector:{text:{}}},{name:"desktop_position",selector:{select:{mode:"dropdown",options:[{value:"left",label:"Left rail"},{value:"right",label:"Right rail"},{value:"bottom",label:"Bottom bar"}]}}},{name:"desktop_min_width",selector:{number:{min:600,max:1600,step:16,unit_of_measurement:"px"}}},{name:"mobile_mode",selector:{select:{mode:"dropdown",options:[{value:"docked",label:"Docked full-width"},{value:"floating",label:"Floating pill"}]}}},{name:"mobile_show_labels",selector:{boolean:{}}},{name:"show_media_player",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ye(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{base_path:"/lovelace",desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0,routes:[]}}setConfig(e){this._config={base_path:"",desktop_position:"left",desktop_min_width:1024,desktop_show_labels:!0,mobile_mode:"docked",mobile_show_labels:!0,routes:[],...e||{}},this.isConnected&&hi.registerHost(this)}connectedCallback(){hi.registerHost(this)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clearDesktopPadding(),hi.unregisterHost(this)}set hass(e){let t=!this._hass&&!!e;if(this._hass=e,e&&(hi.lastHass=e),!!this.isConnected){if(t&&!hi.hasRenderedWithHass){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),hi.render(!1);return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&hi.render(!1)},300))}}_clearDesktopPadding(){this._styledSectionsContainer&&(this._styledSectionsContainer.style.removeProperty("padding-left"),this._styledSectionsContainer.style.removeProperty("padding-right"),this._styledSectionsContainer=null)}_applyLayoutClearance(e,t,n,r=!1){let a=this.shadowRoot?.querySelector(".spacer");if(!e){if(this._clearDesktopPadding(),a){let s=n==="floating"?96:90;a.style.height=`${s+(r?94:0)}px`}return}if(t==="bottom"){this._clearDesktopPadding(),a&&(a.style.height="84px");return}a&&(a.style.height="0px");let o=od(this);o&&(this._styledSectionsContainer&&this._styledSectionsContainer!==o&&this._clearDesktopPadding(),this._styledSectionsContainer=o,t==="right"?(o.style.paddingRight="96px",o.style.removeProperty("padding-left")):(o.style.paddingLeft="96px",o.style.removeProperty("padding-right")))}getCardSize(){return 0}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-navbar-card")||customElements.define("mj-navbar-card",Wr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-navbar-card")||window.customCards.push({type:"mj-navbar-card",name:"MJ Navbar card",description:"First-party responsive bottom bar and desktop rail with live badges and zero HACS dependencies.",preview:!1});var Gr={en:{"card.name":"MJ Popup card","card.description":"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.","action.close":"Close","empty.all_clear":"Nothing active right now","toast.action_sent":"Done: {name}","editor.hash":"URL hash (e.g. #active-lights)","editor.name":"Title","editor.icon":"Icon","editor.width_desktop":"Desktop width (small, medium, large, full or px)"},da:{"card.name":"MJ Popup-kort","card.description":"Hash-styret popup bygget direkte p\xE5 Home Assistants native adaptive dialog og bottom-sheet.","action.close":"Luk","empty.all_clear":"Intet aktivt lige nu","toast.action_sent":"Udf\xF8rt: {name}","editor.hash":"URL-hash (fx #active-lights)","editor.name":"Titel","editor.icon":"Ikon","editor.width_desktop":"Desktop-bredde (small, medium, large, full eller px)"}},Yr=null;function xd(){if(!Yr)if(typeof window.loadCardHelpers=="function")Yr=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return Yr}function Xr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Nn(i,e="en",t={}){let r=(Gr[e]||Gr.en)[i]??Gr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function ti(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Qr(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function kd(i){let e=String(i||"").trim().toLowerCase();if(["small","medium","large","full"].includes(e))return e;let t=Number.parseInt(e,10);if(!Number.isNaN(t)){if(t<=520)return"small";if(t>=640)return"large"}return"medium"}function Sd(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function Jr(i,e){if(!e||typeof e!="object")return!0;let t=e.condition||"state";if(t==="or")return(Array.isArray(e.conditions)?e.conditions:[]).some(r=>Jr(i,r));if(t==="and")return(Array.isArray(e.conditions)?e.conditions:[]).every(r=>Jr(i,r));if(t==="state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0;return e.state!==void 0?Array.isArray(e.state)?e.state.includes(r):r===e.state:e.state_not!==void 0?Array.isArray(e.state_not)?!e.state_not.includes(r):r!==e.state_not:!0}if(t==="numeric_state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0,a=Number(r);return!(Number.isNaN(a)||e.above!==void 0&&!(a>Number(e.above))||e.below!==void 0&&!(a<Number(e.below)))}if(t==="not_tv_passthrough"){let n=e.entity,r=n?i?.states?.[n]:null;if(!r)return!1;let a=r.attributes||{};if(a.device_class==="tv")return!0;let o=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,s=String(a.media_title||a.app_name||"").trim(),l=String(a.source||"").trim();return s&&o.test(s)||l&&o.test(l)?(Array.isArray(e.same_area_tvs)?e.same_area_tvs:[]).length===0:!0}return!0}function Ed(i,e){return!Array.isArray(e)||e.length===0?!0:e.every(t=>Jr(i,t))}function Td(i){let e=String(i||"").trim();if(!e)return"";if(e.startsWith("/")||e.startsWith("#"))return e;let t=(window.location.pathname||"/").split("/").filter(Boolean);return`${t[0]?`/${t[0]}`:""}/${e}`}function $d(i){let e=i?.grid_options?.columns;if(e==="full"||e===12||e===void 0)return 12;let t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=12?t:12}var Zr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._fallbackPortal=null,this._fallbackRoot=null,this._cardHelpers=null,this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._builtEntries=[],this._cardsBuilt=!1,this._previousBodyOverflow="",this._boundHashCheck=()=>this._syncWithLocationHash(),this._boundDirectOpen=e=>{let t=e?.detail?.hash;t&&t===this._config?.hash&&this.open(!0)},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase()}static getConfigForm(){return{schema:[{name:"hash",required:!0,selector:{text:{}}},{name:"name",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"width_desktop",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Nn(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{hash:"#popup",name:"Popup",icon:"mdi:window-maximize",width_desktop:"580px",cards:[]}}setConfig(e){let t=String(e?.hash||"").trim(),n=t?t.startsWith("#")?t:`#${t}`:"";this._config={hash:n,name:"",icon:"",width_desktop:"580px",sub_buttons:[],cards:[],...e||{}},this._config.hash=n,this._teardownAll(),this.isConnected&&this._syncWithLocationHash()}connectedCallback(){window.addEventListener("hashchange",this._boundHashCheck),window.addEventListener("popstate",this._boundHashCheck),window.addEventListener("location-changed",this._boundHashCheck),window.addEventListener("mj-open-popup",this._boundDirectOpen),window.addEventListener("keydown",this._boundKeyDown),this._syncWithLocationHash()}disconnectedCallback(){window.removeEventListener("hashchange",this._boundHashCheck),window.removeEventListener("popstate",this._boundHashCheck),window.removeEventListener("location-changed",this._boundHashCheck),window.removeEventListener("mj-open-popup",this._boundDirectOpen),window.removeEventListener("keydown",this._boundKeyDown),this._teardownAll()}set hass(e){this._hass=e,this._activeDialogEl&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=e),this._isOpen&&this._propagateHassAndVisibility()}getCardSize(){return 0}getGridOptions(){return{columns:12,rows:0}}_renderHostBase(){this.shadowRoot.innerHTML=`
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
          --ha-dialog-max-width: ${ti(this._config?.width_desktop||"580px")};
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
    `}_ensureContentContainer(){let e=Xr(this._config,this._hass);this._contentWrapper||(this._contentWrapper=document.createElement("div"),this._contentWrapper.className="popup-content-root",this._cardsGridEl=document.createElement("div"),this._cardsGridEl.className="cards-grid",this._emptyStateEl=document.createElement("div"),this._emptyStateEl.className="empty-state",this._emptyStateEl.hidden=!0,this._contentWrapper.appendChild(this._cardsGridEl),this._contentWrapper.appendChild(this._emptyStateEl)),this._emptyStateEl&&(this._emptyStateEl.textContent=Nn("empty.all_clear",e))}_syncWithLocationHash(){if(!this._config?.hash)return;window.location.hash===this._config.hash?this._isOpen||this.open(!1):this._isOpen&&this._closeInternal()}async open(e=!1){if(this._isOpen&&!e)return;this._destroyActiveDialogOnly(),this._isOpen=!0;let t=++this._openToken;if(vn(window.location.pathname,this._config?.hash||""),this._ensureContentContainer(),!this._cardsBuilt&&(await this._buildChildCards(),t!==this._openToken||!this._isOpen))return;this._propagateHassAndVisibility();let n=Sd();if(n){this._mountFreshNativeDialog(n,t);return}this._openFallbackDialog()}_mountFreshNativeDialog(e,t){this._renderHostBase();let n=this.shadowRoot.getElementById("dialog-mount");if(!n)return;let r=Xr(this._config,this._hass),a=kd(this._config.width_desktop),o=document.createElement(e);o.setAttribute("width",a),o.setAttribute("header-title",this._config.name||""),o.headerTitle=this._config.name||"",o.width=a,this._hass&&(o.hass=this._hass);let s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];if(s.length>0){let c=document.createElement("div");c.setAttribute("slot","headerActionItems"),c.className="dialog-header-actions";for(let d of s){let u=d.show_name!==!1&&!!d.name,h=d.show_icon!==!1&&!!d.icon,p=document.createElement("button");p.type="button",p.className=u?"header-text-btn":"header-icon-btn",p.setAttribute("aria-label",d.name||""),p.title=d.name||"",p.innerHTML=`${h?`<ha-icon icon="${ti(d.icon)}"></ha-icon>`:""}${u?`<span>${ti(d.name)}</span>`:""}`,p.addEventListener("click",()=>{d.tap_action&&this._runSubButtonAction(d.tap_action,d.name||"",r)}),c.appendChild(p)}o.appendChild(c)}o.appendChild(this._contentWrapper);let l=()=>{t===this._openToken&&(this._isOpen=!1,this._destroyActiveDialogOnly(),this._clearMatchingHash())};o.addEventListener("closed",l),o.addEventListener("after-hide",l),n.appendChild(o),this._activeDialogEl=o,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===o&&this._isOpen&&(o.open=!0)})}_openFallbackDialog(){this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let e=Xr(this._config,this._hass),t={small:"440px",medium:"580px",large:"760px",full:"96vw"},n=String(this._config.width_desktop||"580px").trim().toLowerCase(),r=t[n]||n;this._fallbackPortal=document.createElement("div"),this._fallbackPortal.style.cssText="position:fixed;inset:0;z-index:7;",this._fallbackRoot=this._fallbackPortal.attachShadow({mode:"open"});for(let c of["hass-more-info","hass-notification","hass-action","show-dialog"])this._fallbackPortal.addEventListener(c,d=>{d.stopPropagation(),(this.isConnected?this:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent(c,{detail:d.detail,bubbles:!0,composed:!0}))});this._fallbackRoot.innerHTML=`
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
          .sheet { width: min(${ti(r)}, calc(100vw - 48px)); max-height: 85vh; border-radius: 20px; }
          .nested-grid { grid-template-columns: repeat(var(--popup-cols-md, var(--popup-cols-sm, 2)), minmax(0, 1fr)); }
        }
      </style>
      <div class="backdrop">
        <div class="sheet">
          <div class="header">
            <span class="header-title">${ti(this._config.name||"")}</span>
            <div class="header-right" id="fallback-actions">
              <button type="button" class="close-btn" id="close-btn" aria-label="${ti(Nn("action.close",e))}">
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          </div>
          <div class="body" id="fallback-body"></div>
        </div>
      </div>
    `;let a=this._fallbackRoot.getElementById("fallback-actions"),o=this._fallbackRoot.getElementById("close-btn"),s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];for(let c of s){let d=c.show_name!==!1&&!!c.name,u=c.show_icon!==!1&&!!c.icon,h=document.createElement("button");h.type="button",h.className=d?"header-text-btn":"header-icon-btn",h.setAttribute("aria-label",c.name||""),h.innerHTML=`${u?`<ha-icon icon="${ti(c.icon)}"></ha-icon>`:""}${d?`<span>${ti(c.name)}</span>`:""}`,h.addEventListener("click",()=>{c.tap_action&&this._runSubButtonAction(c.tap_action,c.name||"",e)}),a?.insertBefore(h,o)}this._fallbackRoot.getElementById("fallback-body")?.appendChild(this._contentWrapper);let l=this._fallbackRoot.querySelector(".backdrop");l?.addEventListener("click",c=>{c.target===l&&this.close()}),this._fallbackRoot.getElementById("close-btn")?.addEventListener("click",()=>this.close()),document.body.appendChild(this._fallbackPortal)}close(){this._clearMatchingHash(),this._closeInternal()}_clearMatchingHash(){if(this._config?.hash&&window.location.hash===this._config.hash){let e=`${window.location.pathname}${window.location.search}`;window.history.replaceState(null,"",e)}}_closeInternal(){!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal||(this._isOpen=!1,this._openToken+=1,this._activeDialogEl&&(this._activeDialogEl.open=!1),this._destroyActiveDialogOnly())}_destroyActiveDialogOnly(){this._contentWrapper&&this._contentWrapper.parentNode&&this._contentWrapper.parentNode.removeChild(this._contentWrapper),this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null,this._fallbackRoot=null)}_teardownAll(){this._isOpen=!1,this._openToken+=1,this._destroyActiveDialogOnly(),this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._cardsBuilt=!1,this._builtEntries=[]}_runSubButtonAction(e,t,n){let r=e.action;if(r==="navigate"&&e.navigation_path){Qr("selection");let a=Td(e.navigation_path);this._clearMatchingHash(),this._closeInternal(),a&&(window.history.pushState(null,"",a),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})));return}if(r==="perform-action"&&e.perform_action&&this._hass){if(e.confirmation){Qr("medium"),Ot(this,e);return}let[a,o]=String(e.perform_action).split(".");a&&o&&(Qr("medium"),this._hass.callService(a,o,e.data||{},e.target||void 0),t&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Nn("toast.action_sent",n,{name:t}),duration:2800},bubbles:!0,composed:!0})))}}_createCardEntry(e,t=!1){if(!e||typeof e!="object")return null;let n=document.createElement("div");if(n.className=t?"nested-slot":"card-slot",t||(n.style.gridColumn=`span ${$d(e)}`),e.type==="grid"&&Array.isArray(e.cards)){let r=Math.max(1,Number(e.columns??2)),a=Math.max(1,Number(e.columns_md??r)),o=Math.max(1,Number(e.columns_lg??a)),s=document.createElement("div");s.className="nested-grid",s.style.setProperty("--popup-cols-sm",String(r)),s.style.setProperty("--popup-cols-md",String(a)),s.style.setProperty("--popup-cols-lg",String(o));let l=[];for(let c of e.cards){let d=this._createCardEntry(c,!0);d&&(s.appendChild(d.slot),l.push(d))}return n.appendChild(s),{isContainer:!0,slot:n,visibility:e.visibility||null,children:l}}if(e.type==="vertical-stack"&&Array.isArray(e.cards)){let r=document.createElement("div");r.className="nested-stack";let a=[];for(let o of e.cards){let s=this._createCardEntry(o,!0);s&&(r.appendChild(s.slot),a.push(s))}return n.appendChild(r),{isContainer:!0,slot:n,visibility:e.visibility||null,children:a}}try{let r=this._cardHelpers.createCardElement(e);return this._hass&&(r.hass=this._hass),n.appendChild(r),{isContainer:!1,element:r,slot:n,visibility:e.visibility||null}}catch{return null}}async _buildChildCards(){if(!this._cardsGridEl||(this._cardHelpers||(this._cardHelpers=await xd()),!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function"))return;this._cardsGridEl.innerHTML="",this._builtEntries=[];let e=Array.isArray(this._config.cards)?this._config.cards:[];for(let t of e){let n=this._createCardEntry(t,!1);n&&(this._cardsGridEl.appendChild(n.slot),this._builtEntries.push(n))}this._cardsBuilt=!0}_syncEntryVisibility(e,t){let n=t&&Ed(this._hass,e.visibility);if(e.isContainer){let r=0;for(let o of e.children)this._syncEntryVisibility(o,n)&&(r+=1);let a=n&&r>0;return e.slot.hidden=!a,a}return e.slot.hidden=!n,n&&(e.element.hass=this._hass),n}_propagateHassAndVisibility(){if(!this._hass)return;let e=0;for(let t of this._builtEntries)this._syncEntryVisibility(t,!0)&&(e+=1);this._emptyStateEl&&(this._emptyStateEl.hidden=e>0)}};customElements.get("mj-popup-card")||customElements.define("mj-popup-card",Zr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-popup-card")||window.customCards.push({type:"mj-popup-card",name:"MJ Popup card",description:"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.",preview:!1});var ea={en:{"card.name":"MJ Quick launcher","card.description":"Native-look frameless quick launcher pills and dynamic live status grid.","empty.no_items":"No quick actions configured","editor.title":"Title (optional)","editor.layout":"Layout","editor.card_surface":"Wrap in card background","editor.wrap_on_desktop":"Wrap pills on wider screens","live.active_lights":"Lights","live.lights_on_count":"{count} on","live.all_lights_off":"All off","live.playing_now":"Media","live.media_active_count":"{count} active","live.media_playing":"Playing","live.media_paused":"Paused","live.media_on":"On","live.energy_price":"Electricity","live.cheap_now":"Cheap now","live.cheapest_window_now":"Cheapest window now","live.lowest_at":"Lowest {time}","live.cheapest_window_at":"Best {time}","live.blinds":"Blinds","live.blinds_count":"{count} blinds","live.blinds_open_count":"{count} open","live.blinds_all_closed":"All closed","live.heating":"Heating","live.heating_rooms_count":"{count} active","live.cameras":"Cameras","live.cameras_count":"{count} live","live.camera_activity":"Activity detected","live.vehicle_charging":"Charging","live.vehicle_climate_on":"Climate on","live.vehicle_unlocked":"Unlocked","live.vehicle_open":"Open","live.vehicle_eta":"ETA {time}","live.vehicle_eta_distance":"ETA {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Plug in","live.vehicle_plug_in_cheap":"{level}% \xB7 Cheap power","live.vehicles_attention_count":"{count} vehicles","live.preheat_vehicle":"Preheat vehicle","live.preheat_outside":"{temp} outside","live.preheat_before_event":"{temp} \xB7 Before {time}","live.calendar":"Calendar","live.calendar_now":"Now","live.calendar_all_day":"All day","live.calendar_tomorrow":"Tomorrow {time}","live.calendar_tomorrow_all_day":"Tomorrow \xB7 All day","live.calendar_more_today":"+{count} today","live.alert":"Alert","live.alerts_count":"{count} active","live.weather_alert":"Weather warning","live.weather_alerts_count":"{count} warnings","live.weather_level_yellow":"Yellow","live.weather_level_orange":"Orange","live.weather_level_red":"Red","live.perimeter":"Doors & safety","live.perimeter_clear":"All closed","live.perimeter_open":"{count} open","live.presence":"Indoor activity","live.presence_quiet":"Quiet","live.presence_active":"{count} active","live.indoor_air":"Indoor air","live.high_humidity":"{value}% humidity","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Appliances","live.appliances_active_count":"{count} active","live.appliance_running":"Running","live.appliance_cleaning":"Cleaning","live.appliance_mowing":"Mowing","live.appliance_returning":"Returning","live.system":"System","live.low_battery":"Low battery","live.low_battery_single":"{level}% left","live.low_battery_multi":"{count} low \xB7 {level}%","live.updates":"Updates","live.updates_ready":"{count} ready","live.unavailable":"Unavailable","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Check backup","live.system_attention_count":"{count} need attention","toast.action_sent":"Sent: {name}","toast.preheat_sent":"Preheat sent to {name}","toast.turned_on":"Started: {name}","toast.turned_off":"Stopped: {name}","confirm.preheat_vehicle":"Start preheating {name}?"},da:{"card.name":"MJ Hurtigstarter","card.description":"Rammel\xF8se hurtigknapper og dynamisk live-statusgrid i native stil.","empty.no_items":"Ingen hurtighandlinger konfigureret","editor.title":"Titel (valgfrit)","editor.layout":"Layout","editor.card_surface":"Vis kortbaggrund omkring r\xE6kke","editor.wrap_on_desktop":"Ombryd knapper p\xE5 bredere sk\xE6rme","live.active_lights":"Lys","live.lights_on_count":"{count} t\xE6ndt","live.all_lights_off":"Alt slukket","live.playing_now":"Medier","live.media_active_count":"{count} aktive","live.media_playing":"Afspiller","live.media_paused":"Sat p\xE5 pause","live.media_on":"T\xE6ndt","live.energy_price":"Elpris","live.cheap_now":"Billig nu","live.cheapest_window_now":"Billigste vindue nu","live.lowest_at":"Billigst {time}","live.cheapest_window_at":"Bedst {time}","live.blinds":"Gardiner","live.blinds_count":"{count} gardiner","live.blinds_open_count":"{count} \xE5bne","live.blinds_all_closed":"Alle lukket","live.heating":"Varme","live.heating_rooms_count":"{count} aktive","live.cameras":"Kameraer","live.cameras_count":"{count} live","live.camera_activity":"Aktivitet registreret","live.vehicle_charging":"Lader","live.vehicle_climate_on":"Klima t\xE6ndt","live.vehicle_unlocked":"Ul\xE5st","live.vehicle_open":"\xC5ben","live.vehicle_eta":"Ankomst {time}","live.vehicle_eta_distance":"Ankomst {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Tilslut oplader","live.vehicle_plug_in_cheap":"{level}% \xB7 Billig str\xF8m","live.vehicles_attention_count":"{count} biler","live.preheat_vehicle":"Forvarm bil","live.preheat_outside":"{temp} ude","live.preheat_before_event":"{temp} \xB7 F\xF8r {time}","live.calendar":"Kalender","live.calendar_now":"Nu","live.calendar_all_day":"Hele dagen","live.calendar_tomorrow":"I morgen {time}","live.calendar_tomorrow_all_day":"I morgen \xB7 Hele dagen","live.calendar_more_today":"+{count} i dag","live.alert":"Advarsel","live.alerts_count":"{count} aktive","live.weather_alert":"Vejrvarsel","live.weather_alerts_count":"{count} varsler","live.weather_level_yellow":"Gul","live.weather_level_orange":"Orange","live.weather_level_red":"R\xF8d","live.perimeter":"D\xF8re & sikkerhed","live.perimeter_clear":"Alt lukket","live.perimeter_open":"{count} \xE5bne","live.presence":"Indend\xF8rs aktivitet","live.presence_quiet":"Stille","live.presence_active":"{count} aktive","live.indoor_air":"Indeklima","live.high_humidity":"{value}% fugt","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Apparater","live.appliances_active_count":"{count} aktive","live.appliance_running":"Aktiv","live.appliance_cleaning":"Reng\xF8r","live.appliance_mowing":"Klipper","live.appliance_returning":"K\xF8rer hjem","live.system":"System","live.low_battery":"Lavt batteri","live.low_battery_single":"{level}% tilbage","live.low_battery_multi":"{count} lave \xB7 {level}%","live.updates":"Opdateringer","live.updates_ready":"{count} klar","live.unavailable":"Utilg\xE6ngelige","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Tjek backup","live.system_attention_count":"{count} kr\xE6ver fokus","toast.action_sent":"Sendt: {name}","toast.preheat_sent":"Forvarmning sendt til {name}","toast.turned_on":"Startet: {name}","toast.turned_off":"Stoppet: {name}","confirm.preheat_vehicle":"Start forvarmning af {name}?"}},Ho={neutral:{iconBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",activeBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14)",activeBorder:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.3)",fg:"var(--secondary-text-color)"},primary:{iconBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",activeBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)",fg:"var(--primary-color, #03a9f4)"},amber:{iconBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",activeBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",activeBorder:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.42)",fg:"var(--state-light-active-color, #ffc107)"},green:{iconBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBorder:"rgba(var(--rgb-success-color, 76, 175, 80), 0.42)",fg:"var(--success-color, #4caf50)"},red:{iconBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBorder:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",fg:"var(--error-color, #f44336)"},orange:{iconBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBorder:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",fg:"var(--warning-color, #ff9800)"},blue:{iconBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-info-color, 3, 169, 244), 0.42)",fg:"var(--info-color, #03a9f4)"},purple:{iconBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBorder:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.42)",fg:"var(--purple-color, #ab47bc)"},indigo:{iconBg:"rgba(63, 81, 181, 0.16)",activeBg:"rgba(63, 81, 181, 0.14)",activeBorder:"rgba(92, 107, 192, 0.42)",fg:"var(--indigo-color, #3f51b5)"},teal:{iconBg:"rgba(38, 166, 154, 0.18)",activeBg:"rgba(38, 166, 154, 0.16)",activeBorder:"rgba(38, 166, 154, 0.45)",fg:"#26a69a"}};function ta(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function V(i,e="en",t={}){let r=(ea[e]||ea.en)[i]??ea.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Li(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ad(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Cd(i){return{scene:"mdi:palette-outline",script:"mdi:play-circle-outline",light:"mdi:lightbulb-outline",switch:"mdi:toggle-switch-outline",input_boolean:"mdi:toggle-switch-outline",input_select:"mdi:form-select",button:"mdi:gesture-tap-button",climate:"mdi:thermostat",cover:"mdi:blinds",media_player:"mdi:speaker",vacuum:"mdi:robot-vacuum",camera:"mdi:cctv",calendar:"mdi:calendar"}[i]||"mdi:lightning-bolt-outline"}function Dn(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function Rn(i,e){return e?.area_id?e.area_id:Dn(i,e?.device_id).find(n=>n.area_id)?.area_id||null}function Ce(i,e,t){if(!e||t.has(e)||!i?.states?.[e])return!1;let n=i?.entities?.[e];return!(n&&(n.hidden===!0||n.hidden_by!=null||n.disabled_by!=null||n.device_id&&Dn(i,n.device_id).some(a=>a.disabled_by!=null)))}function Fo(i){if(!i)return;if(typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){window.location.hash!==i&&(window.location.hash=i),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:i},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Pn(i,e,t=3500){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function Md(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function Ld(i,e){e&&i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}function Id(i,e){let t=Number(i);if(Number.isNaN(t))return String(i??"");let n=t.toFixed(2);return e?`${n} ${e}`:n}function Qi(i){if(!i)return"";let e=new Date(i);if(Number.isNaN(e.getTime()))return"";let t=String(e.getHours()).padStart(2,"0"),n=String(e.getMinutes()).padStart(2,"0");return`${t}:${n}`}var ia=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._hassThrottleTimerId=null,this._stripOverflowCleanup=null,this._heightAnimTimerId=null,this._prevItemKeys=new Set,this._connectedAtMs=0,this._calendarEventsCache=null,this._calendarFetchInFlight=!1,this._calendarRefreshTimerId=null,this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,this._unavailableExpiryTimerId=null,this._unavailableExpiryTargetAt=0,this._onAppForeground=()=>{!document.hidden&&this.isConnected&&this._hass&&this._evaluateAndRender(!1)},this._onAttentionSeen=()=>{this.isConnected&&this._hass&&this._evaluateAndRender(!1)}}connectedCallback(){this._connectedAtMs=Date.now(),this._prevItemKeys=new Set,window.addEventListener("focus",this._onAppForeground),document.addEventListener("visibilitychange",this._onAppForeground),window.addEventListener(ci,this._onAttentionSeen),this._hass&&this._config&&this._evaluateAndRender(!1)}disconnectedCallback(){this._prevItemKeys=new Set,this._connectedAtMs=0,window.removeEventListener("focus",this._onAppForeground),document.removeEventListener("visibilitychange",this._onAppForeground),window.removeEventListener(ci,this._onAttentionSeen),this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this._calendarRefreshTimerId!==null&&(window.clearInterval(this._calendarRefreshTimerId),this._calendarRefreshTimerId=null),this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0,this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=0,this.style.height="",this.style.transition="",this.style.overflow=""}_syncUnavailableExpiryTimer(e){if(!e||e<=0){this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimerId!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimerId=window.setTimeout(()=>{this._unavailableExpiryTimerId=null,this._unavailableExpiryTargetAt=0,!(!this.isConnected||!this._hass)&&this._evaluateAndRender(!1)},t)}_syncMediaPausedExpiryTimer(e){if(!e||e<=0){this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0;return}if(this._mediaPausedExpiryTimerId!==null&&this._mediaPausedExpiryTargetAt===e)return;this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this._mediaPausedExpiryTimerId=window.setTimeout(()=>{this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,!(!this.isConnected||!this._hass)&&this._evaluateAndRender(!1)},t)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"pills",label:"Pills"},{value:"grid",label:"Launcher grid"}]}}},{name:"card_surface",selector:{boolean:{}}},{name:"wrap_on_desktop",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return V(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){let n=t.find(r=>r.startsWith("scene.")||r.startsWith("script."))||t[0]||"";return{title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,items:n?[{entity:n,color:"primary"}]:[]}}setConfig(e){this._config={title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,excluded_entities:[],items:[],...e||{}},this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){if(this._hass=e,!(!this._config||!this.isConnected)){if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{this._hassThrottleTimerId=null,this.isConnected&&this._hass&&this._evaluateAndRender(!1)},200))}}_evaluateAndRender(e=!1){let t=this._resolveItems(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){return this._config.layout==="grid"?2:1}getGridOptions(){return this._config.layout==="grid"?{columns:"full",min_columns:6}:{columns:12,min_columns:6}}_parseCalendarBoundary(e){if(!e)return{timestampMs:Number.NaN,isAllDay:!1};let t=String(e).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t)){let[r,a,o]=t.split("-").map(Number);return{timestampMs:new Date(r,a-1,o,0,0,0,0).getTime(),isAllDay:!0}}return{timestampMs:new Date(t.includes("T")?t:t.replace(" ","T")).getTime(),isAllDay:!1}}_ensureCalendarEventsFresh(e){let t=this._hass;if(!t||typeof t.callWS!="function"||!Array.isArray(e)||e.length===0)return;let n=e.map(u=>{let h=t.states?.[u];return`${u}:${h?.state||""}:${h?.attributes?.message||""}:${h?.attributes?.start_time||""}`}).join("|"),r=Date.now(),a=this._calendarEventsCache&&this._calendarEventsCache.stateDigest===n&&r-this._calendarEventsCache.fetchedAtMs<3e5;if(this._calendarRefreshTimerId===null&&(this._calendarRefreshTimerId=window.setInterval(()=>{this.isConnected&&this._hass&&!document.hidden&&this._evaluateAndRender(!1)},6e4)),a||this._calendarFetchInFlight)return;this._calendarFetchInFlight=!0;let o=new Date(r),s=new Date(o.getFullYear(),o.getMonth(),o.getDate(),0,0,0,0),l=new Date(s.getTime()+48*60*60*1e3),c=u=>String(u).padStart(2,"0"),d=u=>`${u.getFullYear()}-${c(u.getMonth()+1)}-${c(u.getDate())}T${c(u.getHours())}:${c(u.getMinutes())}:${c(u.getSeconds())}`;t.callWS({type:"call_service",domain:"calendar",service:"get_events",service_data:{start_date_time:d(s),end_date_time:d(l)},target:{entity_id:e},return_response:!0}).then(u=>{let h=u?.response||u||{},p=[];for(let g of e){let m=h?.[g],f=Array.isArray(m?.events)?m.events:[];for(let b of f){let _=String(b?.summary||b?.message||"").trim();if(!_)continue;let y=this._parseCalendarBoundary(b?.start),v=this._parseCalendarBoundary(b?.end);if(Number.isNaN(y.timestampMs))continue;let w=y.isAllDay||v.isAllDay,k=w?y.timestampMs+864e5:y.timestampMs+36e5;p.push({calendarId:g,summary:_,startRaw:b?.start,startMs:y.timestampMs,endMs:Number.isNaN(v.timestampMs)?k:v.timestampMs,isAllDay:w})}}this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:p},this.isConnected&&this._evaluateAndRender(!0)}).catch(()=>{this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:null}}).finally(()=>{this._calendarFetchInFlight=!1})}_resolveDynamicItem(e,t,n){let r=this._hass;if(!r?.states)return null;let a=e.kind;if(a==="active_lights"){let s=(e.entities||[]).filter(c=>Ce(r,c,n)).filter(c=>r.states[c]?.state==="on");if(s.length===0)return e.always_show?{name:e.name||V("live.active_lights",t),subtitle:V("live.all_lights_off",t),icon:"mdi:lightbulb-outline",color:"neutral",isActive:!1,tapAction:{type:"navigate",navigationPath:e.inactive_navigation_path||"lights"},holdAction:null}:null;let l=e.master_entity&&r.states[e.master_entity]?e.master_entity:s;return{name:e.name||V("live.active_lights",t),subtitle:V("live.lights_on_count",t,{count:s.length}),icon:e.icon||"mdi:lightbulb-on",color:"amber",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-lights"},holdAction:{type:"service",performAction:"light.turn_off",target:{entity_id:l}}}}if(a==="active_media"){let o=(e.entities||[]).filter(_=>Ce(r,_,n)),s=Date.now(),l=new Map,c=_=>Rn(r,r.entities?.[_])||"",d=[];for(let _ of o){let y=r.states?.[_];if(!y)continue;let v=y.attributes||{},w=c(_),k=y.state,E=v.device_class==="tv";E&&w&&(l.has(w)||l.set(w,[]),l.get(w).push(String(k||"")));let x=k==="playing",C=k==="buffering",S=k==="paused",T=k==="idle",L=E&&k==="on";if(!x&&!C&&!S&&!T&&!L){Bt(_);continue}let A=Xi(_),I=v.media_title||v.app_name||E&&v.source||""||((S||T)&&A?A.mediaTitle:""),D=(E?jt(r,_,I):null)?.name||I,R=v.app_name||"",P=v.media_artist||v.media_series_title||"",B=Number(v.media_duration||0),X=!E&&$n({isTv:E,source:v.source||"",mediaTitle:D,appName:R,mediaArtist:P,mediaDuration:B});X&&(Bt(_),An(_,s));let J=S,F=0;if(S||T){let j=Cn({entityId:_,stateObject:y,isTv:E,isIdleState:T,isTvPassthrough:X,mediaTitle:D,mediaArtist:P,mediaDuration:B,nowMs:s});if(!j.isActive)continue;J=!0,F=j.pausedExpiresAt}let ee=Array.isArray(v.group_members)?v.group_members.filter(j=>typeof j=="string"):[];d.push({entityId:_,areaId:w,isTv:E,isTvOn:L,isPlaying:x,isBuffering:C,isPaused:J,pausedExpiresAt:F,isTvPassthrough:X,groupMembers:ee,friendlyName:v.friendly_name||_,mediaTitle:D,mediaArtist:P||(J&&A?A.mediaArtist:""),pictureUrl:v.entity_picture_local||v.entity_picture||(J&&A?A.pictureUrl:"")||"",source:v.source||""})}let u=new Map(d.map(_=>[_.entityId,_])),h=new Set;for(let _ of d)if(_.groupMembers.length>1){let y=_.groupMembers[0];if(y&&u.has(y))for(let v of _.groupMembers)v!==y&&h.add(v)}for(let _ of d){if(h.has(_.entityId)||_.isTv||!_.areaId||!_.isTvPassthrough)continue;let y=l.get(_.areaId);Array.isArray(y)&&y.length>0&&h.add(_.entityId)}let p=[];for(let _ of d)h.has(_.entityId)||(Mn(_,s),p.push(_));if(p.length===0)return null;let g=p.map(_=>_.entityId),m=Ln(p),f=e.name||V("live.playing_now",t),b=V("live.media_active_count",t,{count:p.length});if(p.length===1){let _=p[0];f=_.friendlyName||f,_.mediaTitle?b=_.isPaused?`${V("live.media_paused",t)} \xB7 ${_.mediaTitle}`:String(_.mediaTitle):_.isPaused?b=V("live.media_paused",t):_.isTvOn?b=V("live.media_on",t):b=V("live.media_playing",t)}return{name:f,subtitle:b,icon:e.icon||"mdi:speaker-play",color:"green",isActive:!0,pausedExpiresAt:m,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-media"},holdAction:{type:"pause_all_media",entityIds:g}}}if(a==="energy_price"){let o=e.entity;if(!o||!r.states[o])return null;let s=r.states[o],l=s.attributes?.unit_of_measurement||"",c=Id(s.state,l),d=e.price_level_entity,u=d?String(r.states[d]?.state||"").toLowerCase():"",h=e.in_cheapest_window_entity,p=e.cheapest_window_entity,g=!!(h&&r.states[h]?.state==="on")||!!(p&&r.states[p]?.attributes?.is_active_now===!0),f=g?{color:"green",icon:"mdi:leaf",isActive:!0}:{low:{color:"green",icon:"mdi:leaf",isActive:!0},medium:{color:"amber",icon:"mdi:flash",isActive:!1},high:{color:"red",icon:"mdi:flash-alert",isActive:!0},extreme:{color:"purple",icon:"mdi:alert-octagon",isActive:!0}}[u]||{color:"primary",icon:"mdi:flash",isActive:!1},b=V("live.energy_price",t);if(g)b=V("live.cheapest_window_now",t);else if(u==="low")b=V("live.cheap_now",t);else{let y=(p&&r.states[p]?String(r.states[p]?.attributes?.time_window||"").trim():"").match(/(\d{1,2}:\d{2})/);if(y)b=V("live.cheapest_window_at",t,{time:y[1]});else if(e.remaining_lowest_entity&&r.states[e.remaining_lowest_entity]){let w=String(r.states[e.remaining_lowest_entity]?.attributes?.time_window||"").trim().match(/(\d{1,2}:\d{2})/);w&&(b=V("live.lowest_at",t,{time:w[1]}))}}return{name:e.name||c,subtitle:b,icon:f.icon,color:f.color,isActive:f.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#energy"},holdAction:{type:"navigate",navigationPath:e.hold_navigation_path||"energy"}}}if(a==="covers"){let o=(e.entities||[]).filter(d=>Ce(r,d,n));if(o.length===0)return null;if(o.every(d=>r.states[d]?.attributes?.assumed_state===!0))return{name:e.name||V("live.blinds",t),subtitle:V("live.blinds_count",t,{count:o.length}),icon:"mdi:blinds",color:"blue",isActive:!1,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:"cover.close_cover",target:{entity_id:o}}};let l=o.filter(d=>{let u=r.states[d]?.state;return u==="open"||u==="opening"}),c=l.length>0;return{name:e.name||V("live.blinds",t),subtitle:c?V("live.blinds_open_count",t,{count:l.length}):V("live.blinds_all_closed",t),icon:c?"mdi:blinds-open":"mdi:blinds",color:c?"blue":"neutral",isActive:c,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:c?"cover.close_cover":"cover.open_cover",target:{entity_id:c?l:o}}}}if(a==="heating"){let s=(e.entities||[]).filter(l=>Ce(r,l,n)).filter(l=>r.states[l]?.attributes?.hvac_action==="heating");return s.length===0?null:{name:e.name||V("live.heating",t),subtitle:V("live.heating_rooms_count",t,{count:s.length}),icon:"mdi:fire",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"climate"}}}if(a==="cameras"){let o=(e.entities||[]).filter(p=>Ce(r,p,n));if(o.length===0)return null;let l=(e.detection_entities||[]).filter(p=>Ce(r,p,n)).filter(p=>r.states[p]?.state==="on"),c=l.length>0,d=c?l.slice().sort().join(","):"";Ke("cameras",d);let u=e.navigation_path!==void 0?e.navigation_path:"#cameras",h=e.hold_navigation_path!==void 0?e.hold_navigation_path:"security";return{name:e.name||V("live.cameras",t),subtitle:c?V("live.camera_activity",t):V("live.cameras_count",t,{count:o.length}),icon:"mdi:cctv",color:c?"red":"indigo",isActive:c,attentionKey:c?"cameras":"",attentionFingerprint:d,tapAction:u?{type:"navigate",navigationPath:u}:void 0,holdAction:h?{type:"navigate",navigationPath:h}:void 0}}if(a==="vehicles_attention"){let o=Array.isArray(e.vehicles)?e.vehicles:[],s=Number(e.low_battery_threshold??35),l=e.price_level_entity?String(r.states[e.price_level_entity]?.state||"").toLowerCase():"",c=!!(e.in_cheapest_window_entity&&r.states[e.in_cheapest_window_entity]?.state==="on"),d=l==="low"||c,u=Date.now(),h=6*60*60*1e3,p=[];for(let _ of o){let y=_.charging,v=_.climate,w=_.lock,k=_.doors_windows||[],E=_.location,x=_.plug,C=_.battery,S=_.charge_limit_min,T=_.time_to_arrival,L=_.distance_to_arrival,A=y&&Ce(r,y,n)&&(r.states[y]?.state==="on"||String(r.states[y]?.state||"").toLowerCase()==="charging"),I=A||x&&Ce(r,x,n)&&r.states[x]?.state==="on",N=v&&Ce(r,v,n)&&!["off","unavailable","unknown"].includes(r.states[v]?.state),D=w&&Ce(r,w,n)&&r.states[w]?.state==="unlocked",R=k.some(F=>Ce(r,F,n)&&r.states[F]?.state==="on"),P=E&&r.states[E]?String(r.states[E].state):null,B=P===null||P==="home",X=null;if(!B&&T&&Ce(r,T,n)){let F=r.states[T]?.state;if(F&&!["unknown","unavailable","none",""].includes(String(F).toLowerCase())){let ee=new Date(F).getTime();if(!Number.isNaN(ee)&&ee>u&&ee-u<=h){let j=Qi(F),z="";if(L&&Ce(r,L,n)){let Y=Number(r.states[L]?.state),ae=r.states[L]?.attributes?.unit_of_measurement||"km";!Number.isNaN(Y)&&Y>0&&(z=`${Math.round(Y)} ${ae}`)}X=z?V("live.vehicle_eta_distance",t,{time:j,distance:z}):V("live.vehicle_eta",t,{time:j})}}}let J=null;if(B&&!I&&C&&Ce(r,C,n)){let F=Number(r.states[C]?.state),ee=S&&r.states[S]?Number(r.states[S].state):NaN,j=Number.isNaN(ee)?s:Math.max(s,ee);!Number.isNaN(F)&&F>0&&F<j&&(J=Math.round(F))}R?p.push({vehicleSpec:_,reason:V("live.vehicle_open",t),color:"red",lockId:null}):D?p.push({vehicleSpec:_,reason:V("live.vehicle_unlocked",t),color:"orange",lockId:w}):A?p.push({vehicleSpec:_,reason:V("live.vehicle_charging",t),color:"green",lockId:null}):N?p.push({vehicleSpec:_,reason:V("live.vehicle_climate_on",t),color:"blue",lockId:null}):X?p.push({vehicleSpec:_,reason:X,color:"indigo",lockId:null}):J!==null&&p.push({vehicleSpec:_,reason:V(d?"live.vehicle_plug_in_cheap":"live.vehicle_plug_in",t,{level:J}),color:d?"green":"amber",lockId:null})}if(p.length===0)return Ke("vehicles_attention",""),null;let m=p.filter(_=>_.color==="red"||_.color==="orange").map(_=>`${_.vehicleSpec.slug}:${_.color}:${_.reason}`).sort().join("|");Ke("vehicles_attention",m);let f=p[0],b=p.length===1;return{name:b?f.vehicleSpec.name:V("live.vehicles_attention_count",t,{count:p.length}),subtitle:b?f.reason:p.map(_=>_.reason).join(" \xB7 "),icon:f.vehicleSpec.icon||"mdi:car-electric",color:f.color,isActive:!0,attentionKey:m?"vehicles_attention":"",attentionFingerprint:m,tapAction:{type:"navigate",navigationPath:b?`vehicle_${f.vehicleSpec.slug}`:"vehicles"},holdAction:b&&f.lockId?{type:"service",performAction:"lock.lock",target:{entity_id:f.lockId}}:void 0}}if(a==="vehicle_preheat"){let o=e.weather_entity,s=Number(e.temp_threshold??5),l=o?r.states[o]:null,c=Number(l?.attributes?.temperature);if(!l||Number.isNaN(c)||c>=s)return null;let d=(T,L)=>{let A=String(T||"").match(/^(\d{1,2}):(\d{2})$/);return A?Number(A[1])*60+Number(A[2]):L},u=new Date,h=u.getHours()*60+u.getMinutes(),p=d(e.morning_start,5*60+30),g=d(e.morning_end,9*60+30),m=h>=p&&h<=g,f=Number(e.calendar_window_minutes??90)*60*1e3,b=(e.calendar_entities||[]).filter(T=>Ce(r,T,n)),_=u.getTime(),y=null,v=1/0;for(let T of b){let L=r.states[T];if(!L||L.attributes?.all_day===!0)continue;let A=String(L.attributes?.start_time||"");if(!A||A.length<=10)continue;let I=new Date(A).getTime();if(!Number.isNaN(I)&&I>=_&&I-_<=f&&I<v){v=I;let N=new Date(I);y=`${String(N.getHours()).padStart(2,"0")}:${String(N.getMinutes()).padStart(2,"0")}`}}if(!m&&!y)return null;let w=Number(e.preheat_cooldown_minutes??15),E=(Array.isArray(e.vehicles)?e.vehicles:[]).filter(T=>{if(!!!(T.climate&&Ce(r,T.climate,n)||T.preheat_button&&Ce(r,T.preheat_button,n)))return!1;let A=T.climate?r.states[T.climate]?.state:null;return A&&!["off","unavailable","unknown"].includes(A)||T.hvac_binary&&r.states[T.hvac_binary]?.state==="on"||T.preheat_button&&Md(r.states[T.preheat_button]?.state,w)?!1:T.location&&r.states[T.location]?r.states[T.location].state==="home":!0});if(E.length===0)return null;let x=l.attributes?.temperature_unit||"\xB0C",C=`${Number(c.toFixed(1))} ${x}`,S;if(E.length===1){let T=E[0],L=V("confirm.preheat_vehicle",t,{name:T.name});T.preheat_button&&r.states[T.preheat_button]?S={type:"service",performAction:"button.press",target:{entity_id:T.preheat_button},confirmationText:L,toastMessage:V("toast.preheat_sent",t,{name:T.name})}:S={type:"service",performAction:"climate.turn_on",target:{entity_id:T.climate},confirmationText:L,toastMessage:V("toast.preheat_sent",t,{name:T.name})}}else S={type:"navigate",navigationPath:e.navigation_path||"#vehicle-preheat"};return{name:E.length===1?`${V("live.preheat_vehicle",t)} \xB7 ${E[0].name}`:V("live.preheat_vehicle",t),subtitle:y?V("live.preheat_before_event",t,{temp:C,time:y}):V("live.preheat_outside",t,{temp:C}),icon:"mdi:car-defrost-front",color:"blue",isActive:!0,tapAction:S,holdAction:{type:"navigate",navigationPath:"vehicles"}}}if(a==="calendar"){let o=(e.entities||[]).filter(g=>Ce(r,g,n));if(o.length===0)return null;this._ensureCalendarEventsFresh(o);let s=Date.now(),l=new Date(s),c=new Date(l.getFullYear(),l.getMonth(),l.getDate(),0,0,0,0).getTime(),d=c+864e5,u=18*60*60*1e3,h=Array.isArray(this._calendarEventsCache?.events)?this._calendarEventsCache.events:null,p=null;if(h!==null){let g=[],m=[],f=[],b=[];for(let v of h)if(v.isAllDay)v.startMs<=c&&v.endMs>c?f.push(v):v.startMs>=d&&v.startMs-s<=u&&b.push(v);else{if(v.endMs<=s)continue;v.startMs<=s&&v.endMs>s?g.push(v):v.startMs>s&&v.startMs<d?m.push(v):v.startMs>=d&&v.startMs-s<=u&&b.push(v)}g.sort((v,w)=>v.endMs-w.endMs||v.startMs-w.startMs),m.sort((v,w)=>v.startMs-w.startMs),b.sort((v,w)=>(v.isAllDay===w.isAllDay?0:v.isAllDay?1:-1)||v.startMs-w.startMs);let _=g.length+m.length+f.length,y=_>1?` \xB7 ${V("live.calendar_more_today",t,{count:_-1})}`:"";if(g.length>0)p={message:g[0].summary,subtitle:`${V("live.calendar_now",t)}${y}`,isActive:!0};else if(m.length>0){let v=m[0],w=Qi(v.startRaw);p={message:v.summary,subtitle:`${w}${y}`,isActive:!1}}else if(f.length>0)p={message:f[0].summary,subtitle:`${V("live.calendar_all_day",t)}${y}`,isActive:!0};else if(b.length>0){let v=b[0],w=v.isAllDay?V("live.calendar_tomorrow_all_day",t):V("live.calendar_tomorrow",t,{time:Qi(v.startRaw)});p={message:v.summary,subtitle:w,isActive:!1}}}else{let g=null,m=null,f=null;for(let b of o){let _=r.states[b];if(!_)continue;let y=_.attributes?.message,v=_.attributes?.start_time,w=_.attributes?.all_day===!0;if(_.state==="on"&&y){w?m||(m={message:y,subtitle:V("live.calendar_all_day",t),isActive:!0}):g||(g={message:y,subtitle:V("live.calendar_now",t),isActive:!0});continue}if(y&&v){let k=this._parseCalendarBoundary(v),E=k.timestampMs;if(!Number.isNaN(E)&&E>=s&&E-s<=u&&(!f||E<f.startMs)){let x=E>=d,C=w||k.isAllDay,S=x?C?V("live.calendar_tomorrow_all_day",t):V("live.calendar_tomorrow",t,{time:Qi(v)}):C?V("live.calendar_all_day",t):Qi(v);f={message:y,subtitle:S,startMs:E,isActive:!1}}}}p=g||(f&&f.startMs<d?f:null)||m||f}return p?{name:p.message,subtitle:p.subtitle||V("live.calendar",t),icon:"mdi:calendar-clock",color:"indigo",isActive:p.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"calendar"}}:null}if(a==="security_perimeter"){let o=(e.entities||[]).filter(c=>Ce(r,c,n));if(o.length===0)return null;let s=o.filter(c=>{let d=r.states[c]?.state;return d==="on"||d==="unlocked"||d==="open"}),l=s.length>0;return{name:e.name||V("live.perimeter",t),subtitle:l?V("live.perimeter_open",t,{count:s.length}):V("live.perimeter_clear",t),icon:l?"mdi:shield-alert":"mdi:shield-check",color:l?"red":"green",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="security_presence"){let o=(e.entities||[]).filter(c=>Ce(r,c,n));if(o.length===0)return null;let s=o.filter(c=>r.states[c]?.state==="on"),l=s.length>0;return{name:e.name||V("live.presence",t),subtitle:l?V("live.presence_active",t,{count:s.length}):V("live.presence_quiet",t),icon:l?"mdi:motion-sensor":"mdi:motion-sensor-off",color:l?"amber":"neutral",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="indoor_air"){let o=(e.entities||[]).filter(f=>Ce(r,f,n));if(o.length===0)return null;let s=Number(e.pm25_threshold??25),l=Number(e.co2_threshold??1e3),c=Number(e.humidity_threshold??72),d=(e.fan_entities||[]).filter(f=>Ce(r,f,n)),u=null;for(let f of o){let b=r.states[f],_=Number(b?.state);if(Number.isNaN(_))continue;let y=String(b.attributes?.device_class||"").toLowerCase(),v=0,w="",k="mdi:air-filter",E="orange";if(y==="pm25"&&_>=s?(v=3+_/s,w=V("live.high_pm25",t,{value:Math.round(_)}),k="mdi:air-filter",E=_>=s*2?"red":"orange"):y==="carbon_dioxide"&&_>=l?(v=3+_/l,w=V("live.high_co2",t,{value:Math.round(_)}),k="mdi:molecule-co2",E=_>=l*1.5?"red":"orange"):y==="aqi"&&_>=100?(v=3+_/100,w=V("live.high_aqi",t,{value:Math.round(_)}),k="mdi:air-filter",E=_>=150?"red":"orange"):y==="humidity"&&_>=c&&(v=1+_/c,w=V("live.high_humidity",t,{value:Math.round(_)}),k="mdi:water-percent-alert",E=_>=c+10?"orange":"blue"),v>0&&(!u||v>u.severity)){let x=r.entities?.[f],C=Rn(r,x),S=C&&r.areas?.[C]?.name||"";u={sensorId:f,areaId:C,name:S||b.attributes?.friendly_name||V("live.indoor_air",t),subtitle:w,icon:k,color:E,severity:v}}}if(!u)return Ke("indoor_air",""),null;let h=u.color==="red"||u.color==="orange",p=h?`${u.sensorId}:${u.color}`:"",g=u.areaId?`indoor_air:${u.areaId}`:"indoor_air";Ke("indoor_air",p),u.areaId&&Ke(g,p);let m=null;return u.areaId&&(m=d.find(f=>Rn(r,r.entities?.[f])===u.areaId&&r.states[f]?.state==="off")||null),{name:u.name,subtitle:u.subtitle,icon:u.icon,color:u.color,isActive:!0,attentionKey:h?g:"",attentionFingerprint:p,tapAction:u.areaId?{type:"navigate",navigationPath:`room_${u.areaId}`}:{type:"more-info",entityId:u.sensorId},holdAction:m?{type:"service",performAction:"fan.turn_on",target:{entity_id:m},toastMessage:V("toast.turned_on",t,{name:r.states[m]?.attributes?.friendly_name||m})}:{type:"more-info",entityId:u.sensorId}}}if(a==="active_appliances"){let o=(e.entities||[]).filter(u=>Ce(r,u,n));if(o.length===0)return null;let s=[];for(let u of o){let h=u.split(".")[0],p=r.states[u],g=String(p?.state||"").toLowerCase();if(!(h==="fan"&&g==="on"||h==="vacuum"&&["cleaning","returning"].includes(g)||h==="lawn_mower"&&["mowing","returning"].includes(g)))continue;let f=r.entities?.[u],b=Rn(r,f),_="live.appliance_running";g==="cleaning"?_="live.appliance_cleaning":g==="mowing"?_="live.appliance_mowing":g==="returning"&&(_="live.appliance_returning");let y="mdi:air-purifier";h==="vacuum"?y="mdi:robot-vacuum":h==="lawn_mower"&&(y="mdi:robot-mower"),s.push({entityId:u,domain:h,areaId:b,name:p.attributes?.friendly_name||u,icon:p.attributes?.icon||y,subtitle:V(_,t)})}if(s.length===0)return null;let l=s[0],c=s.length===1,d;return c&&(d={type:"service",performAction:l.domain==="fan"?"fan.turn_off":l.domain==="vacuum"?"vacuum.return_to_base":"lawn_mower.dock",target:{entity_id:l.entityId},toastMessage:V("toast.turned_off",t,{name:l.name})}),{name:c?l.name:V("live.appliances",t),subtitle:c?l.subtitle:V("live.appliances_active_count",t,{count:s.length}),icon:l.icon,color:"teal",isActive:!0,tapAction:c&&l.areaId?{type:"navigate",navigationPath:`room_${l.areaId}`}:c?{type:"more-info",entityId:l.entityId}:{type:"navigate",navigationPath:"climate"},holdAction:d}}if(a==="system_attention"){let o=Number(e.low_battery_threshold??20),s=e.show_updates!==!1,l=e.show_unavailable!==!1,c=_t(e),d=Date.now(),u=vt(r,e),h=new Set(e.excluded_devices||[]),p=new Set(e.excluded_areas||[]),g=new Set(e.excluded_labels||[]),m=0,f=100,b=0,_=0,y=0,v=!1;for(let[C,S]of Object.entries(r.states||{})){if(n.has(C))continue;let T=r.entities?.[C];if(T&&(T.hidden===!0||T.hidden_by!=null||T.disabled_by!=null))continue;let L=Dn(r,T?.device_id);if(L.some(D=>D.disabled_by!=null||h.has(D.id)))continue;let A=T?.area_id||L.find(D=>D.area_id)?.area_id||null;if(A&&p.has(A)||g.size>0&&[...Array.isArray(T?.labels)?T.labels:[],...L.flatMap(R=>Array.isArray(R.labels)?R.labels:[])].some(R=>g.has(R)))continue;let I=S?.state,N=S?.attributes?.device_class;if(l&&I==="unavailable"&&!wt(C,T,S,L,u)){let D=bt(S,c,d);D.isEligible?_+=1:D.expiresAtMs&&(y===0||D.expiresAtMs<y)&&(y=D.expiresAtMs)}if(s&&C.startsWith("update.")&&I==="on"&&(b+=1),C.startsWith("sensor.")&&N==="battery"){let D=Number(I);!Number.isNaN(D)&&D<=o&&(m+=1,D<f&&(f=Math.round(D)))}else C.startsWith("binary_sensor.")&&N==="battery"&&I==="on"&&(m+=1,f=Math.min(f,o));C.startsWith("sensor.")&&C.includes("backup")&&C.includes("manager_state")&&I==="error"&&(v=!0)}this._syncUnavailableExpiryTimer(y);let w=(m>0?1:0)+(b>0?1:0)+(_>0?1:0)+(v?1:0);if(w===0)return Ke("system_attention",""),null;let k=m>0||v||_>0,E=k?`bat:${m}|unavail:${_}|bak:${v?1:0}`:"";if(Ke("system_attention",E),w===1)return m>0?{name:V("live.low_battery",t),subtitle:m===1?V("live.low_battery_single",t,{level:f}):V("live.low_battery_multi",t,{count:m,level:f}),icon:"mdi:battery-alert",color:"red",isActive:!0,attentionKey:"system_attention",attentionFingerprint:E,tapAction:{type:"navigate",navigationPath:"system_batteries"},holdAction:{type:"navigate",navigationPath:"system"}}:b>0?{name:V("live.updates",t),subtitle:V("live.updates_ready",t,{count:b}),icon:"mdi:update",color:"blue",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_updates"},holdAction:{type:"navigate",navigationPath:"system"}}:_>0?{name:V("live.unavailable",t),subtitle:V("live.unavailable_count",t,{count:_}),icon:"mdi:cloud-off-outline",color:"orange",isActive:!0,attentionKey:"system_attention",attentionFingerprint:E,tapAction:{type:"navigate",navigationPath:"system_unavailable"},holdAction:{type:"navigate",navigationPath:"system"}}:{name:V("live.backup_issue",t),subtitle:V("live.backup_error",t),icon:"mdi:cloud-alert-outline",color:"red",isActive:!0,attentionKey:"system_attention",attentionFingerprint:E,tapAction:{type:"navigate",navigationPath:"/config/backup"}};let x=m+b+_+(v?1:0);return{name:V("live.system",t),subtitle:V("live.system_attention_count",t,{count:x}),icon:"mdi:alert-circle-outline",color:m>0||v?"red":"orange",isActive:!0,attentionKey:k?"system_attention":"",attentionFingerprint:E,tapAction:{type:"navigate",navigationPath:"system"}}}if(a==="alerts"){let s=(e.entities||[]).filter(h=>Ce(r,h,n)).filter(h=>r.states[h]?.state==="on");if(s.length===0)return Ke("alerts",""),null;let l=s.slice().sort().join(",");Ke("alerts",l);let c=s.length===1?s[0]:null,d=V("live.alert",t),u=V("live.alerts_count",t,{count:s.length});if(c){let h=r.entities?.[c],p=Dn(r,h?.device_id),g=h?.area_id||p.find(b=>b.area_id)?.area_id||null,m=g&&r.areas?.[g]?.name?r.areas[g].name:"",f=r.states[c]?.attributes?.friendly_name||V("live.alert",t);d=f,m&&!f.toLowerCase().includes(m.toLowerCase())&&(u=m)}return{name:d,subtitle:u,icon:"mdi:alert-circle",color:"red",isActive:!0,attentionKey:"alerts",attentionFingerprint:l,tapAction:c?{type:"more-info",entityId:c}:{type:"navigate",navigationPath:e.navigation_path||"security"}}}if(a==="weather_alerts"){let o=Mi(r,{home_weather_entity:e.home_weather_entity||null,locations:e.locations||[],home_alert_min_level:e.min_level||"yellow",excluded_entities:e.excluded_entities||this._config.excluded_entities||[],excluded_labels:e.excluded_labels||[],vehicle_label:e.vehicle_label||"vehicle"});if(o.warnings.length===0)return Ke("weather_alerts",""),null;let s=$i(o);Ke("weather_alerts",s);let l=o.warnings[0],c=Ki(o.highestLevel),d=V(`live.weather_level_${o.highestLevel}`,t),u=l.regionName||l.locationName||"",h=V("live.weather_alert",t),p="";if(o.warnings.length===1)h=l.event||l.headline||h,p=[u,d].filter(Boolean).join(" \xB7 ");else{let g=V("live.weather_alerts_count",t,{count:o.warnings.length});p=[u,g].filter(Boolean).join(" \xB7 ")}return{name:h,subtitle:p,icon:En(l.type,o.highestLevel),color:c.launcherColor,isActive:!0,attentionKey:"weather_alerts",attentionFingerprint:s,tapAction:{type:"navigate_weather",navigationPath:e.navigation_path||"#weather",weatherEntityId:o.targetLocationEntityId},holdAction:{type:"navigate_weather",navigationPath:e.hold_navigation_path||"weather",weatherEntityId:o.targetLocationEntityId}}}return null}_resolveItems(){let e=Array.isArray(this._config.items)?this._config.items:[],t=this._hass,n=ta(this._config,t),r=new Set(this._config.excluded_entities||[]),a=[];for(let s=0;s<e.length;s+=1){let l=e[s];if(!l)continue;if(typeof l=="object"&&l.kind){let v=this._resolveDynamicItem(l,n,r);v&&a.push({index:a.length,itemKey:`${l.kind}:${l.entity||s}`,...v});continue}let c=typeof l=="string"?{entity:l}:{...l||{}},d=c.entity||null;if(d&&t?.states&&!Ce(t,d,r))continue;let u=d?t?.states?.[d]:null,h=d?d.split(".")[0]:"",p=c.name||u?.attributes?.friendly_name||d||`Action ${s+1}`,g=c.icon||u?.attributes?.icon||Cd(h),m=!!(u&&(u.state==="on"||u.state==="playing"||u.state==="open"||c.active_state&&u.state===c.active_state)),f=h==="scene"?"purple":h==="light"?"amber":"primary",b=c.color||f,_;c.navigation_path?_={type:"navigate",navigationPath:c.navigation_path}:c.perform_action?_={type:"service",performAction:c.perform_action,target:c.target||null,data:c.data||null}:c.select_option&&d?_={type:"service",performAction:`${h}.select_option`,target:{entity_id:d},data:{option:c.select_option}}:d&&(_={type:"entity_default",entityId:d,domain:h,label:p});let y;c.hold_navigation_path?y={type:"navigate",navigationPath:c.hold_navigation_path}:c.hold_perform_action?y={type:"service",performAction:c.hold_perform_action,target:c.hold_target||null,data:c.hold_data||null}:d&&(y={type:"more-info",entityId:d}),a.push({index:a.length,itemKey:d||c.navigation_path||`static:${s}`,entityId:d,domain:h,name:p,subtitle:c.subtitle||"",icon:g,color:b,isActive:m,tapAction:_,holdAction:y})}let o=a.reduce((s,l)=>l.pausedExpiresAt>0&&(s===0||l.pausedExpiresAt<s)?l.pausedExpiresAt:s,0);this._syncMediaPausedExpiryTimer(o);for(let s of a)s.attentionKey&&s.attentionFingerprint?s.hasUnseenAttention=!xn(s.attentionKey,s.attentionFingerprint):s.hasUnseenAttention=!1;return a}_serializeActionDigest(e){if(!e)return"";let t=e.target?.entity_id?Array.isArray(e.target.entity_id)?e.target.entity_id.join(","):String(e.target.entity_id):"",n=Array.isArray(e.entityIds)?e.entityIds.join(","):"";return[e.type||"",e.navigationPath||"",e.weatherEntityId||"",e.entityId||"",e.performAction||"",t,n].join("~")}_computeSignature(e=null){let t=ta(this._config,this._hass),r=(Array.isArray(e)?e:this._resolveItems()).map(a=>`${a.index}:${a.name}:${a.subtitle||""}:${a.color}:${a.icon}:${a.isActive?1:0}:${a.hasUnseenAttention?1:0}:${this._serializeActionDigest(a.tapAction)}:${this._serializeActionDigest(a.holdAction)}`).join("|");return`${t}#${this._config.layout}#${this._config.card_surface?1:0}#${r}`}_runAction(e,t="light"){if(e){if(Ad(t),e.type==="navigate"){Fo(e.navigationPath);return}if(e.type==="navigate_weather"){e.weatherEntityId&&kn(e.weatherEntityId,{targetMode:"any",ttlMs:5e3}),Fo(e.navigationPath);return}if(e.type==="more-info"){Ld(this,e.entityId);return}if(this._hass){if(e.type==="pause_all_media"){let n=e.entityIds||[],r=[],a=[];for(let o of n){let s=this._hass.states?.[o];s?.attributes?.device_class==="tv"&&s.state==="on"?r.push(o):a.push(o)}if(a.length>0){let o=Date.now();for(let s of a)ei(s,o,"");this._hass.callService("media_player","media_pause",{entity_id:a})}r.length>0&&this._hass.callService("media_player","turn_off",{entity_id:r});return}if(e.type==="service"&&e.performAction){if(e.confirmationText){Ot(this,{action:"perform-action",perform_action:e.performAction,...e.target?{target:e.target}:{},...e.data?{data:e.data}:{},confirmation:{text:e.confirmationText}});return}let[n,r]=String(e.performAction).split(".");n&&r&&(this._hass.callService(n,r,{...e.target?e.target:{},...e.data?e.data:{}}),e.toastMessage&&Pn(this,e.toastMessage,4e3));return}if(e.type==="entity_default"&&e.entityId){let n=e.domain,r=ta(this._config,this._hass),a=e.label||this._hass.states?.[e.entityId]?.attributes?.friendly_name||e.entityId;n==="scene"?(this._hass.callService("scene","turn_on",{entity_id:e.entityId}),Pn(this,V("toast.action_sent",r,{name:a}),3e3)):n==="script"?(this._hass.callService("script","turn_on",{entity_id:e.entityId}),Pn(this,V("toast.action_sent",r,{name:a}),3e3)):n==="button"?(this._hass.callService("button","press",{entity_id:e.entityId}),Pn(this,V("toast.action_sent",r,{name:a}),3e3)):this._hass.callService("homeassistant","toggle",{entity_id:e.entityId})}}}}_bindInteractionHandlers(e){this.shadowRoot.querySelectorAll("[data-item-index]").forEach(t=>{let n=Number(t.getAttribute("data-item-index")),r=e[n];if(!r)return;let a=!1,o=0,s=0,l=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};t.addEventListener("pointerdown",c=>{c.button!==0||!r.holdAction||(a=!1,o=c.clientX,s=c.clientY,l(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,a=!0,r.attentionKey&&r.attentionFingerprint&&Zt(r.attentionKey,r.attentionFingerprint),this._runAction(r.holdAction,"medium")},520))}),t.addEventListener("pointermove",c=>{this._holdTimerId!==null&&(Math.abs(c.clientX-o)>10||Math.abs(c.clientY-s)>10)&&l()}),t.addEventListener("pointerup",l),t.addEventListener("pointercancel",l),t.addEventListener("pointerleave",l),t.addEventListener("contextmenu",c=>{r.holdAction&&c.preventDefault()}),t.addEventListener("click",c=>{if(a){c.preventDefault(),c.stopPropagation(),a=!1;return}r.attentionKey&&r.attentionFingerprint&&Zt(r.attentionKey,r.attentionFingerprint),this._runAction(r.tapAction,"light")})})}_render(e=null){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let t=this.isConnected?this.getBoundingClientRect().height:0,n=this._prevItemKeys,r=Array.isArray(e)?e:this._resolveItems(),a=this._config.layout==="grid",o=this._config.card_surface===!0;if(this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this.style.transition="",this.style.height="",this.style.overflow="",r.length===0){this._prevItemKeys=new Set,this.style.display="none",this.shadowRoot.innerHTML="";return}this.style.display="block";let s=this._connectedAtMs>0&&Date.now()-this._connectedAtMs>1e3,l=r.map(p=>{let g=Ho[p.color]||Ho.primary,m=p.isActive?`background: ${g.activeBg}; border-color: ${g.activeBorder};`:"",f=`color: ${g.fg};`,_=s&&n.size>0&&p.itemKey&&!n.has(p.itemKey)?"tile-enter":"",y=p.hasUnseenAttention?"tile-attention":"",v=p.hasUnseenAttention?`--mj-attention-ring: ${g.activeBorder};`:"";if(a){let w=`background: ${g.iconBg}; color: ${g.fg};`,k=p.subtitle?`<span class="grid-subtitle">${Li(p.subtitle)}</span>`:"";return`
            <button
              type="button"
              class="launcher-tile ${p.isActive?"active":""} ${_} ${y}"
              data-item-index="${p.index}"
              style="${m}${v}"
              aria-pressed="${p.isActive?"true":"false"}"
            >
              <span class="tile-icon-badge" style="${w}">
                <ha-icon icon="${Li(p.icon)}"></ha-icon>
              </span>
              <span class="tile-text">
                <span class="grid-title">${Li(p.name)}</span>
                ${k}
              </span>
            </button>
          `}return`
          <button
            type="button"
            class="launcher-pill ${p.isActive?"active":""} ${_}"
            data-item-index="${p.index}"
            style="${m}"
            aria-pressed="${p.isActive?"true":"false"}"
          >
            <ha-icon icon="${Li(p.icon)}" style="${f}"></ha-icon>
            <span class="pill-label">${Li(p.name)}</span>
          </button>
        `}).join("");this._prevItemKeys=new Set(r.map(p=>p.itemKey).filter(Boolean));let c=this._config.title?`<div class="launcher-title">${Li(this._config.title)}</div>`:"",d=a?"launcher-grid":`pill-strip ${this._config.wrap_on_desktop!==!1?"wrap-desktop":""}`,u=`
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
    `;let h=this.shadowRoot.querySelector(".pill-strip");if(h&&(this._stripOverflowCleanup=Mt(h)),this._bindInteractionHandlers(r),s&&t>0&&this.isConnected){let p=this.getBoundingClientRect().height;p>0&&Math.abs(p-t)>4&&(this.style.height=`${t}px`,this.style.overflow="hidden",this.offsetHeight,this.style.transition="height 260ms cubic-bezier(0.2, 0, 0, 1)",this.style.height=`${p}px`,this._heightAnimTimerId=window.setTimeout(()=>{this._heightAnimTimerId=null,this.style.transition="",this.style.height="",this.style.overflow=""},280))}}};customElements.get("mj-quick-launcher-card")||customElements.define("mj-quick-launcher-card",ia);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-quick-launcher-card")||window.customCards.push({type:"mj-quick-launcher-card",name:"MJ Quick launcher",description:"Native-look frameless quick launcher pills and dynamic live status grid.",preview:!0});var na={en:{"card.name":"MJ Scene card","card.description":"Native scene card with live extracted light-color gradient and palette dots.","meta.lights_count":"{count} lights","meta.activated":"Activated","toast.activated":"Scene activated: {name}","editor.entity":"Scene entity","editor.name":"Name (optional)","editor.subtitle":"Subtitle (optional)","editor.icon":"Icon (optional)"},da:{"card.name":"MJ Scenekort","card.description":"Scenekort i native stil med automatisk farvegradient og farvepalet fra scenens lys.","meta.lights_count":"{count} lys","meta.activated":"Aktiveret","toast.activated":"Scene aktiveret: {name}","editor.entity":"Scene-entitet","editor.name":"Navn (valgfrit)","editor.subtitle":"Undertitel (valgfrit)","editor.icon":"Ikon (valgfrit)"}},Wo="mj_scene_palettes_v2",Bo=100,Zi=new Map,On=new Map,jn=null,Ji=[[156,39,176],[92,107,192]];function ra(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Hn(i,e="en",t={}){let r=(na[e]||na.en)[i]??na.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function aa(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function zo(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Nd(i){let e=Math.max(1500,Math.min(8e3,Number(i)||3e3))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[Math.round(Math.max(0,Math.min(255,t))),Math.round(Math.max(0,Math.min(255,n))),Math.round(Math.max(0,Math.min(255,r)))]}function Rd(i,e){let t=(Number(i)%360+360)%360,n=Math.max(0,Math.min(100,Number(e)))/100,r=1,a=r*n,o=a*(1-Math.abs(t/60%2-1)),s=r-a,l=0,c=0,d=0;return t<60?[l,c,d]=[a,o,0]:t<120?[l,c,d]=[o,a,0]:t<180?[l,c,d]=[0,a,o]:t<240?[l,c,d]=[0,o,a]:t<300?[l,c,d]=[o,0,a]:[l,c,d]=[a,0,o],[Math.round((l+s)*255),Math.round((c+s)*255),Math.round((d+s)*255)]}function Vo(i){if(!i||i.state!=="on")return null;let e=i.rgb_color;if(Array.isArray(e)&&e.length===3)return[Number(e[0]),Number(e[1]),Number(e[2])];let t=i.hs_color;if(Array.isArray(t)&&t.length===2)return Rd(t[0],t[1]);let n=i.color_temp_kelvin;return n!=null&&!Number.isNaN(Number(n))?Nd(n):[255,193,7]}function qo(i){return Math.max(i[0],i[1],i[2])-Math.min(i[0],i[1],i[2])}function Pd(i,e){return Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2])}function Uo(i,e=4){let t=[...i].sort((r,a)=>qo(a)-qo(r)),n=[];for(let r of t)if(!n.some(a=>Pd(a,r)<46)&&(n.push(r),n.length>=e))break;return n}function rt(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function Dd(i){let e=i&&i.length>0?i:Ji;return e.length===1?`radial-gradient(circle at 18% 20%, ${rt(e[0],.28)} 0%, ${rt(e[0],.08)} 60%, transparent 100%)`:e.length===2?[`radial-gradient(circle at 12% 18%, ${rt(e[0],.3)} 0%, transparent 65%)`,`radial-gradient(circle at 88% 82%, ${rt(e[1],.28)} 0%, transparent 65%)`,`linear-gradient(135deg, ${rt(e[0],.14)} 0%, ${rt(e[1],.14)} 100%)`].join(", "):e.length===3?[`radial-gradient(circle at 12% 18%, ${rt(e[0],.3)} 0%, transparent 58%)`,`radial-gradient(circle at 88% 22%, ${rt(e[1],.26)} 0%, transparent 58%)`,`radial-gradient(circle at 52% 92%, ${rt(e[2],.26)} 0%, transparent 62%)`].join(", "):[`radial-gradient(circle at 10% 15%, ${rt(e[0],.3)} 0%, transparent 54%)`,`radial-gradient(circle at 90% 15%, ${rt(e[1],.28)} 0%, transparent 54%)`,`radial-gradient(circle at 88% 90%, ${rt(e[2],.26)} 0%, transparent 54%)`,`radial-gradient(circle at 12% 90%, ${rt(e[3],.26)} 0%, transparent 54%)`].join(", ")}function Ko(){if(jn!==null)return jn;let i=dn(Wo,{});return jn=i&&typeof i=="object"?{...i}:{},jn}function Od(i){if(Zi.has(i))return Zi.get(i);let t=Ko()[i];return t&&Array.isArray(t.colors)?(Zi.set(i,t),t):null}function jd(i,e){let t={colors:e.colors,onCount:e.onCount,savedAt:Date.now()};Zi.set(i,t);let n=Ko();n[i]=t;let r=Object.keys(n);if(r.length>Bo){let a=r.sort((o,s)=>(n[s]?.savedAt||0)-(n[o]?.savedAt||0));for(let o of a.slice(Bo))delete n[o]}un(Wo,n)}var oa=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._palette=null,this._onLightsCount=null,this._activatedFlash=!1,this._flashTimer=null,this._holdTimerId=null,this._lastRenderSignature="",this._loadedSceneId=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._flashTimer!==null&&(window.clearTimeout(this._flashTimer),this._flashTimer=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:["scene","script"]}}},{name:"name",selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{name:"icon",selector:{icon:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Hn(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("scene."))||"",name:"",subtitle:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-scene-card");this._config={name:"",subtitle:"",icon:"",colors:null,...e},this._palette=null,this._onLightsCount=null,this._loadedSceneId="",this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let n=e?.states?.[this._config.entity]?.attributes?.id||"";n&&n!==this._loadedSceneId&&this._ensurePaletteLoaded();let r=this._computeSignature();r!==this._lastRenderSignature&&(this._lastRenderSignature=r,this._render())}getCardSize(){return 1}getGridOptions(){return{columns:6,min_columns:4}}async _ensurePaletteLoaded(){let e=this._hass,t=this._config.entity,n=e?.states?.[t];if(!n)return;if(Array.isArray(this._config.colors)&&this._config.colors.length>0){this._palette=this._config.colors;return}let r=n.attributes?.id;if(!r||!t.startsWith("scene.")||typeof e.callApi!="function")return;let a=String(r),o=Od(a);if(o){this._loadedSceneId=a,(this._palette!==o.colors||this._onLightsCount!==o.onCount)&&(this._palette=o.colors,this._onLightsCount=o.onCount,this._lastRenderSignature="",this._render());return}if(On.has(a)){let c=await On.get(a);c&&this.isConnected&&this._config.entity===t&&(this._loadedSceneId=a,this._palette=c.colors,this._onLightsCount=c.onCount,this._lastRenderSignature="",this._render());return}let s=(async()=>{try{let d=(await e.callApi("GET",`config/scene/config/${r}`))?.entities||{},u=[],h=0;for(let[m,f]of Object.entries(d))if(m.startsWith("light.")&&f?.state==="on"){h+=1;let b=Vo(f);b&&u.push(b)}let p=Uo(u,4),g={colors:p.length>0?p:Ji,onCount:h};return jd(a,g),g}catch{let c={colors:Ji,onCount:null};return Zi.set(a,c),c}finally{On.delete(a)}})();On.set(a,s);let l=await s;l&&this.isConnected&&this._config.entity===t&&(this._loadedSceneId=a,this._palette=l.colors,this._onLightsCount=l.onCount,this._lastRenderSignature="",this._render())}_resolvePaletteFallback(){if(this._palette&&this._palette.length>0)return this._palette;let e=this._hass?.states?.[this._config.entity],t=Array.isArray(e?.attributes?.entity_id)?e.attributes.entity_id:[],n=[];for(let a of t){if(!a.startsWith("light."))continue;let o=this._hass?.states?.[a];if(o?.state==="on"){let s=Vo({state:"on",rgb_color:o.attributes?.rgb_color,hs_color:o.attributes?.hs_color,color_temp_kelvin:o.attributes?.color_temp_kelvin});s&&n.push(s)}}let r=Uo(n,4);return r.length>0?r:Ji}_computeSignature(){let e=ra(this._config,this._hass),t=this._hass?.states?.[this._config.entity],n=(this._palette||[]).map(r=>r.join(",")).join("|");return`${e}|${t?.attributes?.friendly_name||""}|${t?.attributes?.icon||""}|${n}|${this._onLightsCount}|${this._activatedFlash?1:0}`}_activateScene(){if(!this._hass||!this._config.entity)return;zo("light");let e=this._config.entity.split(".")[0];this._hass.callService(e==="script"?"script":"scene","turn_on",{entity_id:this._config.entity});let t=ra(this._config,this._hass),n=this._config.name||this._hass.states?.[this._config.entity]?.attributes?.friendly_name||this._config.entity;this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Hn("toast.activated",t,{name:n}),duration:3e3},bubbles:!0,composed:!0})),this._activatedFlash=!0,this._lastRenderSignature="",this._render(),this._flashTimer!==null&&window.clearTimeout(this._flashTimer),this._flashTimer=window.setTimeout(()=>{this._flashTimer=null,this._activatedFlash=!1,this._lastRenderSignature="",this._render()},1400)}_openMoreInfo(){zo("medium"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let e=ra(this._config,this._hass),t=this._hass?.states?.[this._config.entity]||null,n=this._config.name||t?.attributes?.friendly_name||this._config.entity,r=this._config.icon||t?.attributes?.icon||(this._config.entity.startsWith("script.")?"mdi:play-circle-outline":"mdi:palette-outline"),a=this._resolvePaletteFallback(),o=a[0]||Ji[0],s=Dd(a),l=rt(o,this._activatedFlash?.65:.34),c=this._config.subtitle||"";this._activatedFlash?c=Hn("meta.activated",e):!c&&this._onLightsCount!==null&&this._onLightsCount>0&&(c=Hn("meta.lights_count",e,{count:this._onLightsCount}));let d=a.slice(0,4).map(f=>`<span class="swatch-dot" style="background: rgb(${f[0]}, ${f[1]}, ${f[2]}); box-shadow: 0 0 6px ${rt(f,.55)};"></span>`).join("");this.shadowRoot.innerHTML=`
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
          background: ${rt(o,.24)};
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
            <ha-icon icon="${aa(r)}"></ha-icon>
          </span>
          <span class="swatch-row" aria-hidden="true">${d}</span>
        </div>
        <div class="text-block">
          <span class="scene-name">${aa(n)}</span>
          ${c?`<span class="scene-subtitle">${aa(c)}</span>`:""}
        </div>
      </ha-card>
    `;let u=this.shadowRoot.getElementById("scene-surface");if(!u)return;let h=!1,p=0,g=0,m=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};u.addEventListener("pointerdown",f=>{f.button===0&&(h=!1,p=f.clientX,g=f.clientY,m(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,h=!0,this._openMoreInfo()},520))}),u.addEventListener("pointermove",f=>{this._holdTimerId!==null&&(Math.abs(f.clientX-p)>10||Math.abs(f.clientY-g)>10)&&m()}),u.addEventListener("pointerup",m),u.addEventListener("pointercancel",m),u.addEventListener("pointerleave",m),u.addEventListener("contextmenu",f=>f.preventDefault()),u.addEventListener("keydown",f=>{(f.key==="Enter"||f.key===" ")&&(f.preventDefault(),this._activateScene())}),u.addEventListener("click",f=>{if(h){f.preventDefault(),f.stopPropagation(),h=!1;return}this._activateScene()})}};customElements.get("mj-scene-card")||customElements.define("mj-scene-card",oa);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-scene-card")||window.customCards.push({type:"mj-scene-card",name:"MJ Scene card",description:"Native scene card with live extracted light-color gradient background and palette dots.",preview:!0});var sa={en:{"card.name":"MJ Sensors card","card.description":"Filterable sensor directory embedding native HA tile cards with trend graphs and device names.","filter.all":"All","filter.temperature":"Temperature","filter.illuminance":"Illuminance","filter.humidity":"Humidity","filter.air_quality":"Air quality","filter.power_energy":"Power & energy","filter.battery":"Battery","filter.other":"Other","sort.by_area":"By area","sort.by_value":"Highest first","group.other_areas":"Other sensors","empty.no_sensors":"No sensors match this filter","search.placeholder":"Search sensors...","search.toggle":"Search sensors","search.clear":"Clear search","editor.show_filters":"Show device class filters","editor.include_vehicles":"Include vehicle sensors"},da:{"card.name":"MJ Sensorkort","card.description":"Filtrerbar sensoroversigt med \xE6gte HA tile-kort, trend-grafer og enhedsnavne.","filter.all":"Alle","filter.temperature":"Temperatur","filter.illuminance":"Lysniveau","filter.humidity":"Fugtighed","filter.air_quality":"Luftkvalitet","filter.power_energy":"Str\xF8m & energi","filter.battery":"Batteri","filter.other":"\xD8vrige","sort.by_area":"Efter rum","sort.by_value":"H\xF8jest f\xF8rst","group.other_areas":"\xD8vrige sensorer","empty.no_sensors":"Ingen sensorer matcher dette filter","search.placeholder":"S\xF8g i sensorer...","search.toggle":"S\xF8g i sensorer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis device class-filtre","editor.include_vehicles":"Medtag bilsensorer"}},Go=["all","temperature","illuminance","humidity","air_quality","power_energy","battery","other"],Hd=new Set(["aqi","pm25","pm10","carbon_dioxide","carbon_monoxide","volatile_organic_compounds","volatile_organic_compounds_parts","nitrogen_dioxide","ozone"]),Fd=new Set(["power","energy","current","voltage","apparent_power","reactive_power","monetary"]),ca={temperature:{haColor:"red",icon:"mdi:thermometer",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.14)"},illuminance:{haColor:"purple",icon:"mdi:brightness-6",color:"var(--purple-color, #ab47bc)",bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)"},humidity:{haColor:"light-blue",icon:"mdi:water-percent",color:"var(--info-color, #03a9f4)",bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.14)"},air_quality:{haColor:"teal",icon:"mdi:air-filter",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"},power_energy:{haColor:"amber",icon:"mdi:flash",color:"var(--state-light-active-color, #ffc107)",bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)"},battery:{haColor:"green",icon:"mdi:battery",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"},other:{haColor:"primary",icon:"mdi:eye-outline",color:"var(--primary-color, #03a9f4)",bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)"}},Yo="mj_sensors_filter_v1",Xo="mj_sensors_sort_v1",Bd=new Set(["area","value"]),Fn=null;function Qo(){if(!Fn)if(typeof window.loadCardHelpers=="function")Fn=window.loadCardHelpers().catch(()=>(Fn=null,null));else return Promise.resolve(null);return Fn}function zd(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function en(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function zt(i,e="en"){return(sa[e]||sa.en)[i]??sa.en[i]??i}function He(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function la(i,e){let t=String(i||"").trim();if(!e||!t)return t;if(t.toLowerCase().startsWith(e.toLowerCase())){let n=t.slice(e.length).replace(/^[\s\-–:]+/,"").trim();if(n)return n.charAt(0).toUpperCase()+n.slice(1)}return t}function Vd(i){let e=String(i||"").toLowerCase();return e==="temperature"?"temperature":e==="illuminance"?"illuminance":e==="humidity"?"humidity":Hd.has(e)?"air_quality":Fd.has(e)?"power_energy":e==="battery"?"battery":"other"}function qd(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Ud(i){return i===null?ca.battery:i<=20?{haColor:"red",icon:"mdi:battery-alert",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"}:i<=45?{haColor:"amber",icon:"mdi:battery-medium",color:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"}:{haColor:"green",icon:"mdi:battery-high",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"}}function Wd(i,e="en"){let t=new Date(i);if(Number.isNaN(t.getTime()))return i;let n=String(t.getHours()).padStart(2,"0"),r=String(t.getMinutes()).padStart(2,"0"),a=`${n}:${r}`,o=new Date,s=new Date(o.getFullYear(),o.getMonth(),o.getDate()).getTime(),l=new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),c=Math.round((l-s)/864e5);if(c===0)return a;if(c===-1)return e==="da"?`I g\xE5r ${a}`:`Yesterday ${a}`;if(c===1)return e==="da"?`I morgen ${a}`:`Tomorrow ${a}`;try{let d=e==="da"?"da-DK":"en-GB";return`${new Intl.DateTimeFormat(d,{day:"numeric",month:"short"}).format(t)} ${a}`}catch{return`${t.getDate()}/${t.getMonth()+1} ${a}`}}function Jo(i,e="en"){let t=i?.state,n=i?.attributes?.unit_of_measurement||"",r=String(i?.attributes?.device_class||"").toLowerCase();if(t==null||t==="unknown"||t==="unavailable")return{display:String(t||"\u2014"),numeric:null};let a=String(t).trim();if(r==="timestamp"||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a))return{display:Wd(a,e),numeric:null};let o=Number(a);if(!Number.isNaN(o)&&a!==""){let c;return n==="%"||n==="lx"||Math.abs(o)>=100?c=String(Math.round(o)):c=String(Number(o.toFixed(1))),{display:n==="%"?`${c}%`:`${c} ${n}`.trim(),numeric:o}}let s=a.replace(/_/g," ");return{display:s.length>0&&s===s.toLowerCase()?s.charAt(0).toUpperCase()+s.slice(1):s,numeric:null}}var da=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._cardHelpers=null,this._tileCache=new Map,this._activeFilter=Yt(Yo,Go,"all"),this._sortMode=Yt(Xo,Bd,"area"),this._searchOpen=!1,this._searchQuery="",this._lastLayoutSignature="",this._hassThrottleTimer=null,this._stripOverflowCleanup=null,this._cachedSiblingsEntitiesRef=null,this._cachedSiblingsDevicesRef=null,this._cachedSiblingsByDeviceId=new Map}connectedCallback(){this._cardHelpers||Qo().then(e=>{e&&!this._cardHelpers&&(this._cardHelpers=e,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))})}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._tileCache.clear()}_writeStorage(e,t){vi(e,t)}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}},{name:"include_vehicles",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return zt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0,include_vehicles:!1}}setConfig(e){this._config={show_filters:!0,include_vehicles:!1,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastLayoutSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(this.shadowRoot){this.shadowRoot.querySelectorAll(".tile-slot").forEach(n=>{let r=n.firstElementChild;r&&"hass"in r&&(r.hass=e)});let t=en(this._config,e);this.shadowRoot.querySelectorAll(".metric-row-val[data-entity-id]").forEach(n=>{let r=n.getAttribute("data-entity-id"),a=r?e.states?.[r]:null;if(a){let{display:o}=Jo(a,t);n.textContent!==o&&(n.textContent=o)}})}if(!this._lastLayoutSignature){this._lastLayoutSignature=this._computeLayoutSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeLayoutSignature();t!==this._lastLayoutSignature&&(this._lastLayoutSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectSensors(){let e=this._hass;if(!e?.states||!e?.entities)return[];let t=new Set(this._config.excluded_entities||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=new Map;Object.values(e.areas||{}).forEach((l,c)=>{l?.area_id&&a.set(l.area_id,c)});let o=new Map;Object.values(e.floors||{}).forEach((l,c)=>{l?.floor_id&&o.set(l.floor_id,c)});let s=[];for(let[l,c]of Object.entries(e.entities)){if(!l.startsWith("sensor.")||t.has(l)||c?.hidden===!0||c?.hidden_by!=null||c?.disabled_by!=null||c?.entity_category==="diagnostic"||c?.entity_category==="config")continue;let d=[],u=c?.device_id||null,h=new Set;for(;u&&!h.has(u)&&d.length<6;){h.add(u);let P=e.devices?.[u];if(!P)break;d.push(P),u=P.parent_device_id||null}let p=d[0]||null,g=d[d.length-1]||p;if(d.some(P=>P.disabled_by!=null))continue;let m=[...Array.isArray(c?.labels)?c.labels:[],...d.flatMap(P=>Array.isArray(P.labels)?P.labels:[])];if(m.some(P=>r.has(P))||this._config.include_vehicles!==!0&&m.some(P=>String(P).toLowerCase().includes("vehicle")))continue;let f=d.find(P=>P.area_id)?.area_id||null,b=c?.area_id||f;if(b&&n.has(b))continue;let _=e.states[l];if(!_||_.state==="unknown"||_.state==="unavailable")continue;let y=_.attributes?.device_class||"",v=Vd(y),{display:w,numeric:k}=Jo(_,en(this._config,e)),E=k!==null&&!!(_.attributes?.unit_of_measurement||_.attributes?.state_class),x=b?e.areas?.[b]:null,C=x?.name||"",S=x?.floor_id&&o.has(x.floor_id)?o.get(x.floor_id):999,T=b&&a.has(b)?a.get(b):999,L=_.attributes?.friendly_name||l,A=c?.name||c?.original_name||L,I=la(A,C),N=g?.name_by_user||g?.name||p?.name_by_user||p?.name||"",D=la(N,C),R=v==="battery"?Ud(k):ca[v]||ca.other;s.push({entityId:l,deviceId:g?.id||c?.device_id||"",name:I,deviceName:D,friendlyName:L,areaId:b,areaName:C,floorRank:S,areaRank:T,category:v,display:w,numeric:k,hasGraph:E,icon:_.attributes?.icon||R.icon,haColor:R.haColor,color:R.color,bg:R.bg})}return s}_resolveTileTitle(e,t){let n=e.deviceName&&e.deviceName.length<=28?e.deviceName:e.name;return this._activeFilter!=="all"&&this._activeFilter!=="other"?t&&e.areaName?`${e.areaName} \xB7 ${n}`:n:t&&e.areaName?`${e.areaName} \xB7 ${n}`:n}_getDeviceSiblingsIndex(e){let t=e?.entities||null,n=e?.devices||null;if(this._cachedSiblingsEntitiesRef===t&&this._cachedSiblingsDevicesRef===n)return this._cachedSiblingsByDeviceId;let r=new Map;if(t)for(let[a,o]of Object.entries(t)){if(!o||o.disabled_by!=null||!o.device_id)continue;let s=qd(e,o.device_id);for(let l of s)r.has(l.id)||r.set(l.id,[]),r.get(l.id).push({entityId:a,entry:o})}return this._cachedSiblingsEntitiesRef=t,this._cachedSiblingsDevicesRef=n,this._cachedSiblingsByDeviceId=r,r}_resolveDeviceHeaderAppearance(e,t,n){let r=this._hass,a=String(t||"").toLowerCase(),o=n[0]?.entityId?r?.entities?.[n[0].entityId]:null,s=String(o?.platform||"").toLowerCase();if(e&&r?.entities){let c=new Set,d=new Set,u="",h=this._getDeviceSiblingsIndex(r).get(e)||[];for(let{entityId:p,entry:g}of h){let m=p.split(".")[0];c.add(m);let f=r.states?.[p];if(m==="fan"&&(f?.attributes?.icon||g.icon)&&(u=f?.attributes?.icon||g.icon),m==="binary_sensor"){let b=f?.attributes?.device_class||"";b&&d.add(b)}}if(c.has("fan")){let p=a.includes("purifier")||a.includes("luftrenser")||a.includes("air");return{icon:u||(p?"mdi:air-purifier":"mdi:fan"),color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"}}if(c.has("climate"))return{icon:"mdi:thermostat",color:"#ef5350",bg:"rgba(239, 83, 80, 0.16)"};if(c.has("camera"))return{icon:"mdi:cctv",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("media_player"))return{icon:"mdi:speaker",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(c.has("light"))return{icon:"mdi:lightbulb",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(c.has("lock"))return{icon:"mdi:lock",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("cover"))return{icon:"mdi:window-shutter",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("vacuum"))return{icon:"mdi:robot-vacuum",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(c.has("lawn_mower"))return{icon:"mdi:robot-mower",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(d.has("presence")||d.has("occupancy")||d.has("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(d.has("door")||d.has("window")||d.has("opening"))return{icon:"mdi:door",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("device_tracker"))return{icon:"mdi:cellphone",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"}}if(s==="backup"||a.includes("backup"))return{icon:"mdi:cloud-check-outline",color:"#29b6f6",bg:"rgba(41, 182, 246, 0.16)"};if(a.includes("energi")||a.includes("energy")||a.includes("power")||a.includes("tariff")||n.every(c=>c.category==="power_energy"))return{icon:"mdi:lightning-bolt",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(a.includes("presence")||a.includes("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(a.includes("purifier")||a.includes("air quality"))return{icon:"mdi:air-purifier",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(a.includes("weather")||a.includes("vejr"))return{icon:"mdi:weather-partly-cloudy",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};let l=n[0];return{icon:l?.icon||"mdi:chip",color:l?.color||"var(--secondary-text-color)",bg:l?.bg||"rgba(127, 127, 127, 0.14)"}}_buildDeviceSensorCard(e,t){let n=document.createElement("div");n.className="device-sensor-card";let r={temperature:1,humidity:2,air_quality:3,illuminance:4,power_energy:5,other:6,battery:7},a=[...t].sort((c,d)=>(r[c.category]||9)-(r[d.category]||9)||c.name.localeCompare(d.name)),o=a.find(c=>c.deviceId)?.deviceId||null,s=this._resolveDeviceHeaderAppearance(o,e,a),l=a.map(c=>{let d=la(c.name,e)||c.name;return`
          <button
            type="button"
            class="metric-row"
            data-entity-id="${He(c.entityId)}"
            title="${He(c.friendlyName)}"
          >
            <span class="metric-row-icon" style="color:${c.color};">
              <ha-icon icon="${He(c.icon)}"></ha-icon>
            </span>
            <span class="metric-row-label">${He(d)}</span>
            <span class="metric-row-val" data-entity-id="${He(c.entityId)}">${He(c.display)}</span>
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
    `,n.querySelectorAll(".metric-row").forEach(c=>{c.addEventListener("click",()=>{let d=c.getAttribute("data-entity-id");d&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:d},bubbles:!0,composed:!0}))})}),n}_computeLayoutSignature(){let e=en(this._config,this._hass),t=this._collectSensors(),n=this._sortMode==="value"?[...t].sort((r,a)=>(a.numeric??-1/0)-(r.numeric??-1/0)).map(r=>`${r.entityId}:${r.haColor}`).join("|"):t.map(r=>`${r.entityId}:${r.haColor}`).sort().join("|");return`${e}#${this._cardHelpers?1:0}#${this._activeFilter}#${this._sortMode}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_getOrCreateNativeTile(e,t){if(!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function")return null;let n=this._resolveTileTitle(e,t),r=`${e.entityId}|${n}|${e.haColor}|${e.hasGraph?1:0}`,a=this._tileCache.get(r);if(!a){let o={type:"tile",entity:e.entityId,name:n,color:e.haColor};e.hasGraph&&(o.features_position="bottom",o.features=[{type:"trend-graph"}]);try{a=this._cardHelpers.createCardElement(o),this._tileCache.set(r,a)}catch{return null}}return this._hass&&(a.hass=this._hass),a}_createFallbackTile(e,t){let n=document.createElement("button");n.type="button",n.className="fallback-tile";let r=this._resolveTileTitle(e,t);return n.innerHTML=`
      <span class="fallback-icon" style="background: ${e.bg}; color: ${e.color};">
        <ha-icon icon="${He(e.icon)}"></ha-icon>
      </span>
      <div class="fallback-info">
        <span class="fallback-name">${He(r)}</span>
        <span class="fallback-value">${He(e.display)}</span>
      </div>
    `,n.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0}))}),n}_buildTileSlot(e,t){let n=document.createElement("div");n.className="tile-slot";let r=this._getOrCreateNativeTile(e,t)||this._createFallbackTile(e,t);return n.appendChild(r),n}_renderResultsInto(e,t,n){e.innerHTML="";let r=this._searchQuery.trim().toLowerCase(),a=t.filter(d=>this._activeFilter!=="all"&&d.category!==this._activeFilter?!1:r?d.name.toLowerCase().includes(r)||d.deviceName.toLowerCase().includes(r)||d.areaName.toLowerCase().includes(r)||d.friendlyName.toLowerCase().includes(r):!0);if(a.length===0){let d=document.createElement("div");d.className="empty-state",d.textContent=zt("empty.no_sensors",n),e.appendChild(d);return}if(this._sortMode==="value"){let d=[...a].sort((h,p)=>h.numeric!==null&&p.numeric!==null?p.numeric-h.numeric:h.numeric!==null?-1:p.numeric!==null?1:h.friendlyName.localeCompare(p.friendlyName)),u=document.createElement("div");u.className="sensor-grid";for(let h of d)u.appendChild(this._buildTileSlot(h,!0));e.appendChild(u);return}let o=[...a].sort((d,u)=>d.floorRank-u.floorRank||d.areaRank-u.areaRank||d.name.localeCompare(u.name)),s=new Map,l=!1;for(let d of o){let u=d.areaId?this._hass?.areas?.[d.areaId]:null,h=u?.floor_id?this._hass?.floors?.[u.floor_id]:null;h&&(l=!0);let p=h?.floor_id||"__other_floor__";s.has(p)||s.set(p,{floorId:h?.floor_id||null,floorTitle:h?.name||zt("group.other_areas",n),floorIcon:h?zd(h):"mdi:home-group",areas:new Map});let g=s.get(p),m=d.areaId||"__other__";if(!g.areas.has(m)){let f=u?.icon||"mdi:home-outline";g.areas.set(m,{title:d.areaName||zt("group.other_areas",n),icon:d.areaId?f:"mdi:home-group",isUnassigned:!d.areaId,items:[]})}g.areas.get(m).items.push(d)}let c=this._activeFilter==="all"&&this._sortMode==="area";for(let d of s.values()){let u=document.createElement("div");if(u.className="floor-section",l){let h=document.createElement("div");h.className="floor-heading",h.innerHTML=`<ha-icon icon="${He(d.floorIcon)}"></ha-icon><span>${He(d.floorTitle)}</span>`,u.appendChild(h)}for(let h of d.areas.values()){let p=document.createElement("div");if(p.className="area-group",!(l&&!d.floorId&&h.isUnassigned&&d.areas.size===1)){let f=document.createElement("div");f.className="group-heading",f.innerHTML=`<ha-icon icon="${He(h.icon)}"></ha-icon><span>${He(h.title)}</span>`,p.appendChild(f)}let m=document.createElement("div");if(m.className="sensor-grid",c){let f=new Map,b=[];for(let y of h.items)y.deviceId&&y.deviceName?(f.has(y.deviceId)||f.set(y.deviceId,{name:y.deviceName,items:[]}),f.get(y.deviceId).items.push(y)):b.push(y);let _=[];for(let y of f.values())y.items.length>=2?_.push(y):b.push(...y.items);_.sort((y,v)=>y.name.localeCompare(v.name));for(let y of _)m.appendChild(this._buildDeviceSensorCard(y.name,y.items));for(let y of b)m.appendChild(this._buildTileSlot(y,!1))}else for(let f of h.items)m.appendChild(this._buildTileSlot(f,!1));p.appendChild(m),u.appendChild(p)}e.appendChild(u)}}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=en(this._config,this._hass),n=this._collectSensors();this._renderResultsInto(e,n,t)}_render(){if(!this.shadowRoot)return;this._cardHelpers||Qo().then(b=>{b&&!this._cardHelpers&&(this._cardHelpers=b,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))});let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=en(this._config,this._hass),s=this._collectSensors(),l=new Map;for(let b of s)l.set(b.category,(l.get(b.category)||0)+1);let c=Go.filter(b=>b==="all"||(l.get(b)||0)>0);this._hass?.states&&!c.includes(this._activeFilter)&&(this._activeFilter="all");let d=this._config.show_filters!==!1?`
          <div class="toolbar">
            <div class="filter-strip">
              ${c.map(b=>{let _=b==="all"?s.length:l.get(b)||0;return`
                    <button type="button" class="filter-chip ${this._activeFilter===b?"active":""}" data-filter="${b}">
                      <span>${He(zt(`filter.${b}`,o))}</span>
                      <span class="chip-count">${_}</span>
                    </button>
                  `}).join("")}
            </div>
            <div class="toolbar-actions">
              <button type="button" class="sort-btn" id="toggle-sort">
                <ha-icon icon="${this._sortMode==="value"?"mdi:sort-numeric-descending":"mdi:floor-plan"}"></ha-icon>
                <span>${He(zt(this._sortMode==="value"?"sort.by_value":"sort.by_area",o))}</span>
              </button>
              <button
                type="button"
                class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                id="toggle-search"
                aria-label="${He(zt("search.toggle",o))}"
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
                    placeholder="${He(zt("search.placeholder",o))}"
                  />
                  <button type="button" class="search-clear" id="clear-search" aria-label="${He(zt("search.clear",o))}">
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
    `;let u=this.shadowRoot.querySelector(".results-container");u&&this._renderResultsInto(u,s,o),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let h=this.shadowRoot.querySelector(".filter-strip");h&&(e>0&&(h.scrollLeft=e),this._stripOverflowCleanup=Mt(h),e>0&&window.requestAnimationFrame(()=>{h.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(b=>{b.addEventListener("click",()=>{let _=b.getAttribute("data-filter")||"all";this._activeFilter=_,this._writeStorage(Yo,_),this._lastLayoutSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-sort");p&&p.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"value":"area",this._writeStorage(Xo,this._sortMode),this._lastLayoutSignature="",this._render()});let g=this.shadowRoot.getElementById("toggle-search");g&&g.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastLayoutSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let m=this.shadowRoot.getElementById("search-input");if(m){if(n&&(m.focus(),r!==null&&a!==null))try{m.setSelectionRange(r,a)}catch{}m.addEventListener("input",()=>{this._searchQuery=m.value||"",this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}),m.addEventListener("keydown",b=>{b.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastLayoutSignature="",this._render())})}let f=this.shadowRoot.getElementById("clear-search");f&&f.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let b=this.shadowRoot.getElementById("search-input");b&&(b.value="",b.focus()),this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastLayoutSignature="",this._render()})}};customElements.get("mj-sensors-card")||customElements.define("mj-sensors-card",da);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-sensors-card")||window.customCards.push({type:"mj-sensors-card",name:"MJ Sensors card",description:"Native filterable sensor directory embedding HA tile cards with trend graphs, device names, and 2-4 col grid.",preview:!0});var ua={en:{"card.name":"MJ System health","card.description":"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.","editor.mode":"Display mode","editor.low_battery_threshold":"Low battery threshold (%)","editor.max_items_per_group":"Max items per group (attention mode)","editor.show_heading":"Show section heading","editor.unavailable_min_minutes":"Unavailable cooldown (minutes)","editor.ignore_vehicle_unavailable":"Ignore unavailable vehicle entities","editor.ignore_expected_unavailable":"Ignore expected unavailable sensors","heading.attention":"Needs attention","heading.updates":"Updates","heading.unavailable":"Unavailable","heading.other_area":"Other","status.all_healthy":"All systems healthy","status.all_healthy_sub":"No pending updates, low batteries, or unavailable entities.","status.no_updates":"No pending updates","status.no_updates_sub":"Everything is up to date.","status.no_unavailable":"No unavailable entities","status.no_unavailable_sub":"All monitored devices are responding.","status.unavailable":"Unavailable","status.low_battery":"Low battery","status.update_available":"Update available","status.installing":"Installing...","status.backup_error":"Backup error","status.backup_attention":"Attention needed","action.more_batteries":"+{count} more low batteries","action.more_updates":"+{count} more updates","action.more_unavailable":"+{count} more unavailable","action.view_all":"View all"},da:{"card.name":"MJ Systemstatus","card.description":"Live overblik over ventende opdateringer, lave batterier, utilg\xE6ngelige enheder og backupstatus.","editor.mode":"Visningstilstand","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.max_items_per_group":"Maks elementer pr. gruppe","editor.show_heading":"Vis sektionsoverskrift","editor.unavailable_min_minutes":"Ventetid f\xF8r utilg\xE6ngelig (minutter)","editor.ignore_vehicle_unavailable":"Ignorer utilg\xE6ngelige bil-entiteter","editor.ignore_expected_unavailable":"Ignorer forventet utilg\xE6ngelige sensorer","heading.attention":"Kr\xE6ver opm\xE6rksomhed","heading.updates":"Opdateringer","heading.unavailable":"Utilg\xE6ngelige","heading.other_area":"\xD8vrige","status.all_healthy":"Alt k\xF8rer normalt","status.all_healthy_sub":"Ingen ventende opdateringer, lave batterier eller utilg\xE6ngelige enheder.","status.no_updates":"Ingen ventende opdateringer","status.no_updates_sub":"Alt er opdateret.","status.no_unavailable":"Ingen utilg\xE6ngelige enheder","status.no_unavailable_sub":"Alle overv\xE5gede enheder svarer.","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","status.update_available":"Opdatering klar","status.installing":"Installerer...","status.backup_error":"Backup-fejl","status.backup_attention":"Kr\xE6ver opm\xE6rksomhed","action.more_batteries":"+{count} flere lave batterier","action.more_updates":"+{count} flere opdateringer","action.more_unavailable":"+{count} flere utilg\xE6ngelige","action.view_all":"Vis alle"}};function Kd(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase().startsWith("da")?"da":"en"}function ke(i,e="en",t={}){let r=(ua[e]||ua.en)[i]??ua.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function mt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Zo(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Gd(i){if(!i)return;Zo("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Yd(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function es(i,e=""){let t=String(i||"").trim();if(!t)return"";if(e){let n=e.trim().toLowerCase();if(t.toLowerCase().startsWith(n)&&t.length>n.length){let a=t.slice(n.length).replace(/^[\s\-–—·:]+/,"").trim();a.length>=2&&(t=a.charAt(0).toUpperCase()+a.slice(1))}}return t}function ts(i){if(!Array.isArray(i)||i.length===0)return"";let e=i[0],t=i[i.length-1];return(t?.name_by_user||t?.name||e?.name_by_user||e?.name||"").trim()}function Xd(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=ts(n),s=a;return o&&!a.toLowerCase().includes(o.toLowerCase())&&a.toLowerCase()!==t.toLowerCase()&&(s=`${o} ${a}`),es(s,t)||a}function Qd(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=ts(n),s=es(o||a,t);return s.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||s||a}function Jd(i,e=!1){if(i===null||Number.isNaN(i))return"mdi:battery-alert";if(i<=10)return e?"mdi:battery-charging-10":"mdi:battery-alert-variant-outline";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return e?`mdi:battery-charging-${t}`:t===100?"mdi:battery":`mdi:battery-${t}`}function Zd(i,e,t="mdi:alert-circle-outline"){let n=i?.states?.[e],r=i?.entities?.[e];if(n?.attributes?.icon)return n.attributes.icon;if(r?.icon)return r.icon;let a=e.split(".")[0],o=n?.attributes?.device_class;return a==="update"?"mdi:package-up":a==="light"?"mdi:lightbulb":a==="switch"?"mdi:toggle-switch":a==="climate"?"mdi:thermostat":a==="media_player"?"mdi:speaker":a==="camera"?"mdi:cctv":a==="cover"?"mdi:window-shutter":a==="lock"?"mdi:lock":a==="binary_sensor"?o==="motion"||o==="occupancy"?"mdi:motion-sensor":o==="door"||o==="window"?"mdi:door":o==="battery"?"mdi:battery-alert":"mdi:radiobox-marked":a==="sensor"?o==="battery"?"mdi:battery-alert":o==="temperature"?"mdi:thermometer":o==="humidity"?"mdi:water-percent":o==="power"||o==="energy"?"mdi:flash":o==="timestamp"||o==="duration"?"mdi:clock-outline":"mdi:eye-outline":t}var ha=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0}static getConfigForm(){return{schema:[{name:"mode",selector:{select:{mode:"dropdown",options:["attention","updates","unavailable"]}}},{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:1,mode:"slider"}}},{name:"max_items_per_group",selector:{number:{min:2,max:20,step:1,mode:"box"}}},{name:"unavailable_min_minutes",selector:{number:{min:0,max:120,step:1,mode:"box"}}},{name:"show_heading",selector:{boolean:{}}},{name:"ignore_vehicle_unavailable",selector:{boolean:{}}},{name:"ignore_expected_unavailable",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ke(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0}}setConfig(e){this._config={mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render(!0)}connectedCallback(){this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass&&this._render(!1)},t)}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}getCardSize(){return 3}getGridOptions(){return{columns:"full"}}_collectHealthData(){let e=this._hass,t=this._config,n=t.mode||"attention",r=n==="attention"||n==="updates",a=n==="attention",o=n==="attention"||n==="unavailable",s=Number(t.low_battery_threshold??20),l=r&&t.show_updates!==!1,c=o&&t.show_unavailable!==!1,d=_t(t),u=Date.now(),h=c?vt(e,t):null,p=a?_r(t):null,g=new Set(t.excluded_entities||[]),m=new Set(t.excluded_devices||[]),f=new Set(t.excluded_areas||[]),b=new Set(t.excluded_labels||[]),_=[],y=[],v=[],w=0,k=null;for(let[E,x]of Object.entries(e?.states||{})){if(g.has(E))continue;let C=x?.state,S=x?.attributes?.device_class,T=l&&E.startsWith("update.")&&C==="on",L=a&&S==="battery"&&(E.startsWith("sensor.")||E.startsWith("binary_sensor.")),A=c&&C==="unavailable",I=n==="attention"&&E.startsWith("sensor.")&&E.includes("backup")&&E.includes("manager_state")&&C==="error";if(!T&&!L&&!A&&!I)continue;let N=e.entities?.[E];if(N&&(N.hidden===!0||N.hidden_by!=null||N.disabled_by!=null))continue;let D=Yd(e,N?.device_id);if(D.some(F=>F.disabled_by!=null||m.has(F.id)))continue;let R=N?.area_id||D.find(F=>F.area_id)?.area_id||null;if(R&&f.has(R)||b.size>0&&[...Array.isArray(N?.labels)?N.labels:[],...D.flatMap(ee=>Array.isArray(ee.labels)?ee.labels:[])].some(ee=>b.has(ee)))continue;let P=R&&e?.areas?.[R]?.name?e.areas[R].name:"",B=R&&e?.areas?.[R]?.icon?e.areas[R].icon:"",X=Xd(e,E,P,D),J=L?Qd(e,E,P,D):X;if(T){let F=x?.attributes?.installed_version||"",ee=x?.attributes?.latest_version||"",j=!!x?.attributes?.in_progress;_.push({entityId:E,displayName:X,areaId:R,areaName:P,installedVersion:F,latestVersion:ee,inProgress:j,picture:x?.attributes?.entity_picture||""})}if(L&&!br(E,N,D,p))if(E.startsWith("sensor.")){let F=String(C??"").trim(),ee=F!==""?Number(F):Number.NaN;!Number.isNaN(ee)&&ee<=s&&y.push({entityId:E,displayName:J,areaId:R,areaName:P,level:Math.round(ee),icon:Jd(ee,!1)})}else E.startsWith("binary_sensor.")&&C==="on"&&y.push({entityId:E,displayName:J,areaId:R,areaName:P,level:null,icon:"mdi:battery-alert"});if(A&&!wt(E,N,x,D,h)){let F=bt(x,d,u);F.isEligible?v.push({entityId:E,displayName:X,areaId:R,areaName:P,areaIcon:B,icon:Zd(e,E,"mdi:cloud-off-outline")}):F.expiresAtMs&&(w===0||F.expiresAtMs<w)&&(w=F.expiresAtMs)}E.startsWith("sensor.")&&E.includes("backup")&&E.includes("manager_state")&&C==="error"&&(k={entityId:E,displayName:X})}return _.sort((E,x)=>E.displayName.localeCompare(x.displayName)),y.sort((E,x)=>{let C=E.level===null?-1:E.level,S=x.level===null?-1:x.level;return C!==S?C-S:E.displayName.localeCompare(x.displayName)}),v.sort((E,x)=>E.displayName.localeCompare(x.displayName)),{updates:_,lowBatteries:y,unavailable:v,backupErrorEntity:k,soonestUnavailableExpiryMs:w}}_openMoreInfo(e){e&&(Zo("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=Kd(this._config,this._hass),n=this._config.mode||"attention",r=Math.max(2,Number(this._config.max_items_per_group??6)),a=this._config.show_heading!==!1,{updates:o,lowBatteries:s,unavailable:l,backupErrorEntity:c,soonestUnavailableExpiryMs:d}=this._collectHealthData();this._syncUnavailableExpiryTimer(d);let u=[t,n,r,a?1:0,o.map(y=>`${y.entityId}:${y.latestVersion}:${y.inProgress?1:0}`).join(","),s.map(y=>`${y.entityId}:${y.level}`).join(","),l.map(y=>y.entityId).join(","),c?c.entityId:""].join("|");if(!e&&u===this._lastSignature)return;this._lastSignature=u;let h=({entityId:y="",navPath:v="",title:w,subtitle:k,icon:E,tone:x="neutral",showAlertDot:C=!1,fullWidth:S=!1})=>`
      <ha-card
        class="health-tile tone-${x} ${S?"full-span":""}"
        tabindex="0"
        role="button"
        ${y?`data-entity-id="${mt(y)}"`:""}
        ${v?`data-nav-path="${mt(v)}"`:""}
        aria-label="${mt(w)}"
      >
        <div class="tile-icon">
          <ha-icon icon="${mt(E)}"></ha-icon>
          ${C?'<span class="alert-badge"><ha-icon icon="mdi:exclamation"></ha-icon></span>':""}
        </div>
        <div class="tile-body">
          <div class="tile-title">${mt(w)}</div>
          ${k?`<div class="tile-subtitle">${mt(k)}</div>`:""}
        </div>
        ${v?'<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>':""}
      </ha-card>
    `,p=(y,v)=>`
      <ha-card class="healthy-card">
        <div class="tile-icon tone-green-icon">
          <ha-icon icon="mdi:shield-check-outline"></ha-icon>
        </div>
        <div class="tile-body">
          <div class="tile-title">${mt(y)}</div>
          <div class="tile-subtitle">${mt(v)}</div>
        </div>
      </ha-card>
    `,g="",m="mdi:alert-circle-outline",f=0,b="";if(n==="updates")g=ke("heading.updates",t),m="mdi:update",f=o.length,o.length===0?b=p(ke("status.no_updates",t),ke("status.no_updates_sub",t)):b=`
          <div class="health-grid single-col-mobile">
            ${o.map(y=>{let v=y.inProgress?ke("status.installing",t):y.installedVersion&&y.latestVersion?`${y.installedVersion} -> ${y.latestVersion}`:ke("status.update_available",t);return h({entityId:y.entityId,title:y.displayName,subtitle:v,icon:"mdi:update",tone:"blue"})}).join("")}
          </div>
        `;else if(n==="unavailable")if(g=ke("heading.unavailable",t),m="mdi:cloud-off-outline",f=l.length,l.length===0)b=p(ke("status.no_unavailable",t),ke("status.no_unavailable_sub",t));else{let y=new Map,v=[];for(let E of l)E.areaId&&E.areaName?(y.has(E.areaId)||y.set(E.areaId,{areaName:E.areaName,areaIcon:E.areaIcon||"mdi:home-outline",items:[]}),y.get(E.areaId).items.push(E)):v.push(E);let w=Array.from(y.values()).sort((E,x)=>E.areaName.localeCompare(x.areaName)),k=[];for(let E of w)k.push(`
            <div class="area-group">
              <div class="area-subheading">
                <ha-icon icon="${mt(E.areaIcon)}"></ha-icon>
                <span>${mt(E.areaName)}</span>
              </div>
              <div class="health-grid">
                ${E.items.map(x=>h({entityId:x.entityId,title:x.displayName,subtitle:ke("status.unavailable",t),icon:x.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `);v.length>0&&k.push(`
            <div class="area-group">
              ${w.length>0?`
                    <div class="area-subheading">
                      <ha-icon icon="mdi:dots-horizontal-circle-outline"></ha-icon>
                      <span>${mt(ke("heading.other_area",t))}</span>
                    </div>
                  `:""}
              <div class="health-grid">
                ${v.map(E=>h({entityId:E.entityId,title:E.displayName,subtitle:ke("status.unavailable",t),icon:E.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `),b=k.join("")}else{let y=o.length+s.length+l.length+(c?1:0);if(g=ke("heading.attention",t),m="mdi:alert-circle-outline",f=y,y===0)b=p(ke("status.all_healthy",t),ke("status.all_healthy_sub",t));else{let v=[];c&&v.push(h({navPath:"/config/backup",title:ke("status.backup_error",t),subtitle:ke("status.backup_attention",t),icon:"mdi:cloud-alert-outline",tone:"red",fullWidth:!0}));let w=o.slice(0,r);for(let x of w){let C=x.inProgress?ke("status.installing",t):x.installedVersion&&x.latestVersion?`${x.installedVersion} -> ${x.latestVersion}`:ke("status.update_available",t);v.push(h({entityId:x.entityId,title:x.displayName,subtitle:C,icon:"mdi:update",tone:"blue",fullWidth:!0}))}o.length>r&&v.push(h({navPath:"system_updates",title:ke("action.more_updates",t,{count:o.length-r}),subtitle:ke("action.view_all",t),icon:"mdi:update",tone:"blue"}));let k=s.slice(0,r);for(let x of k){let C=x.level!==null?`${x.level}%`:ke("status.low_battery",t),S=x.areaName?`${C} \xB7 ${x.areaName}`:C;v.push(h({entityId:x.entityId,title:x.displayName,subtitle:S,icon:x.icon,tone:"red"}))}s.length>r&&v.push(h({navPath:"system_batteries",title:ke("action.more_batteries",t,{count:s.length-r}),subtitle:ke("action.view_all",t),icon:"mdi:battery-alert",tone:"red"}));let E=l.slice(0,r);for(let x of E){let C=x.areaName?`${ke("status.unavailable",t)} \xB7 ${x.areaName}`:ke("status.unavailable",t);v.push(h({entityId:x.entityId,title:x.displayName,subtitle:C,icon:x.icon,tone:"orange",showAlertDot:!0}))}l.length>r&&v.push(h({navPath:"system_unavailable",title:ke("action.more_unavailable",t,{count:l.length-r}),subtitle:ke("action.view_all",t),icon:"mdi:cloud-off-outline",tone:"orange"})),b=`<div class="health-grid">${v.join("")}</div>`}}let _=a&&(n!=="attention"||f>0)?`
          <div class="section-heading">
            <ha-icon icon="${mt(m)}"></ha-icon>
            <span>${mt(g)}</span>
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
        ${_}
        ${b}
      </div>
    `,this.shadowRoot.querySelectorAll("ha-card.health-tile").forEach(y=>{let v=y.getAttribute("data-entity-id"),w=y.getAttribute("data-nav-path"),k=()=>{w?Gd(w):v&&this._openMoreInfo(v)};y.addEventListener("click",k),y.addEventListener("keydown",E=>{(E.key==="Enter"||E.key===" ")&&(E.preventDefault(),k())})})}};customElements.get("mj-system-health-card")||customElements.define("mj-system-health-card",ha);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-system-health-card")||window.customCards.push({type:"mj-system-health-card",name:"MJ System health",description:"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health."});var pa={en:{"card.name":"MJ Vehicle card","card.description":"Native-look vehicle card with battery bar, status badges, and quick controls.","status.home":"Home","status.away":"Away","status.charging":"Charging","status.plugged_in":"Plugged in","status.unplugged":"Unplugged","status.locked":"Locked","status.unlocked":"Unlocked","status.limit":"Limit {percent}%","status.target_range":"Target {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inside","status.outside":"{temp} outside","status.all_closed":"All closed","status.open_count":"{count} open","status.eta":"ETA {time}","status.eta_distance":"ETA {time} \xB7 {distance}","action.lock":"Lock","action.unlock":"Unlock","action.climate":"Climate","action.preheat":"Preheat","action.preheating":"Preheating","action.charge":"Charge","action.stop_charge":"Stop","action.trunk":"Trunk","action.wake":"Wake","toast.preheat_sent":"Preheat sent to {name}","toast.preheat_already_active":"{name} is already preheating","toast.charge_sent":"Charge command sent to {name}","toast.wake_sent":"Wake sent to {name}","toast.action_failed":"Could not run action for {name}","confirm.unlock":"Unlock {name}?","confirm.preheat":"Start preheating {name}?","confirm.trunk_open":"Open trunk on {name}?","confirm.trunk_close":"Close trunk on {name}?","default.vehicle_name":"Vehicle","unit.hour_short":"h","unit.minute_short":"m","editor.name":"Vehicle name","editor.battery_entity":"Battery sensor","editor.range_entity":"Range sensor","editor.lock_entity":"Lock entity","editor.climate_entity":"Climate entity","editor.navigation_path":"Navigation path (optional)"},da:{"card.name":"MJ Bilkort","card.description":"Bilkort i native stil med batteribj\xE6lke, statusm\xE6rker og hurtigknapper.","status.home":"Hjemme","status.away":"Ude","status.charging":"Lader","status.plugged_in":"Tilsluttet","status.unplugged":"Frakoblet","status.locked":"L\xE5st","status.unlocked":"Ul\xE5st","status.limit":"Gr\xE6nse {percent}%","status.target_range":"M\xE5l {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inde","status.outside":"{temp} ude","status.all_closed":"Alt lukket","status.open_count":"{count} \xE5bne","status.eta":"Ankomst {time}","status.eta_distance":"Ankomst {time} \xB7 {distance}","action.lock":"L\xE5s","action.unlock":"L\xE5s op","action.climate":"Klima","action.preheat":"Forvarm","action.preheating":"Forvarmer","action.charge":"Lad","action.stop_charge":"Stop","action.trunk":"Bagagerum","action.wake":"V\xE6k","toast.preheat_sent":"Forvarmning sendt til {name}","toast.preheat_already_active":"{name} forvarmer allerede","toast.charge_sent":"Opladning sendt til {name}","toast.wake_sent":"V\xE6k-kommando sendt til {name}","toast.action_failed":"Kunne ikke udf\xF8re handling for {name}","confirm.unlock":"L\xE5s {name} op?","confirm.preheat":"Start forvarmning af {name}?","confirm.trunk_open":"\xC5bn bagagerum p\xE5 {name}?","confirm.trunk_close":"Luk bagagerum p\xE5 {name}?","default.vehicle_name":"Bil","unit.hour_short":"t","unit.minute_short":"min","editor.name":"Bilnavn","editor.battery_entity":"Batterisensor","editor.range_entity":"R\xE6kkeviddesensor","editor.lock_entity":"L\xE5s-entitet","editor.climate_entity":"Klima-entitet","editor.navigation_path":"Navigationssti (valgfrit)"}};function eu(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function he(i,e="en",t={}){let r=(pa[e]||pa.en)[i]??pa.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Ne(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Bn(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function ii(i,e,t=4e3){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function is(i,e){e&&(Bn("light"),i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}function tu(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Vt(i,e){if(!e||!i?.states?.[e])return null;let t=i.states[e].state;if(t==="unknown"||t==="unavailable"||t===""||t===null)return null;let n=Number(t);return Number.isNaN(n)?null:n}function iu(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function nu(i,e="en"){let t=Math.round(i);if(t<=0)return"";let n=he("unit.hour_short",e),r=he("unit.minute_short",e),a=Math.floor(t/60),o=t%60;return a>0&&o>0?`${a}${n} ${o}${r}`:a>0?`${a}${n}`:`${o}${r}`}var ma=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._localPreheatUntilMs=0,this._preheatExpiryTimerId=null,this._holdTimerId=null,this._lastRenderSignature=""}connectedCallback(){this._hass&&this._config&&this._evaluateAndRender(!1)}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._preheatExpiryTimerId!==null&&(window.clearTimeout(this._preheatExpiryTimerId),this._preheatExpiryTimerId=null)}static getConfigForm(){return{schema:[{name:"name",selector:{text:{}}},{name:"battery_entity",selector:{entity:{domain:"sensor"}}},{name:"range_entity",selector:{entity:{domain:"sensor"}}},{name:"lock_entity",selector:{entity:{domain:"lock"}}},{name:"climate_entity",selector:{entity:{domain:"climate"}}},{name:"navigation_path",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return he(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{name:"Vehicle",icon:"mdi:car-electric"}}setConfig(e){this._config={name:"",icon:"mdi:car-electric",navigation_path:"",preheat_cooldown_minutes:15,...e||{}},this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){this._hass=e,!(!this._config||!this.isConnected)&&this._evaluateAndRender(!1)}_evaluateAndRender(e=!1){let t=this._collectSnapshot(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){return 3}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=eu(t,e),r=t.name||he("default.vehicle_name",n),a=Number(t.preheat_cooldown_minutes??15),o=Vt(e,t.battery_entity),s=o!==null?Math.max(0,Math.min(100,Math.round(o))):null,l=Vt(e,t.range_entity),c=e?.states?.[t.range_entity]?.attributes?.unit_of_measurement||"km",d=l!==null?`${Math.round(l)} ${c}`:"",u=Vt(e,t.charge_limit_entity),h=u!==null?Math.max(0,Math.min(100,Math.round(u))):null,p=Vt(e,t.charge_limit_min_entity),g=p!==null?Math.max(0,Math.min(100,Math.round(p))):null,m=t.charging_entity?e?.states?.[t.charging_entity]?.state:null,f=m==="on"||String(m||"").toLowerCase()==="charging",b=t.plug_entity?e?.states?.[t.plug_entity]?.state:null,_=f||b==="on"||String(b||"").toLowerCase()==="plugged"||String(b||"").toLowerCase()==="connected",y=Vt(e,t.charge_power_entity),v=e?.states?.[t.charge_power_entity]?.attributes?.unit_of_measurement||"kW",w=Vt(e,t.charge_time_entity),k=t.location_entity?e?.states?.[t.location_entity]?.state:null,E="";k&&k!=="unknown"&&k!=="unavailable"&&(k==="home"?E=he("status.home",n):k==="not_home"?E=he("status.away",n):E=k);let x=t.lock_entity?e?.states?.[t.lock_entity]?.state:null,C=x==="unlocked",S=x==="locked",T=t.climate_entity?e?.states?.[t.climate_entity]?.state:null,L=!!(T&&!["off","unavailable","unknown"].includes(T)),A=!!(t.hvac_entity&&e?.states?.[t.hvac_entity]?.state==="on"),I=t.preheat_button_entity?e?.states?.[t.preheat_button_entity]?.state:null,N=A||Date.now()<this._localPreheatUntilMs||iu(I,a),D=Vt(e,t.inside_temp_entity),R=e?.states?.[t.inside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",P=D!==null?`${Number(D.toFixed(1))} ${R}`:"",B=Vt(e,t.outside_temp_entity),X=e?.states?.[t.outside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",J=B!==null?`${Number(B.toFixed(1))} ${X}`:"",F=Vt(e,t.mileage_entity),ee=e?.states?.[t.mileage_entity]?.attributes?.unit_of_measurement||"km",j=F!==null?`${Math.round(F).toLocaleString(n==="da"?"da-DK":"en-US")} ${ee}`:"",z=[];if(t.show_details){P&&z.push({icon:"mdi:thermometer",text:he("status.inside",n,{temp:P}),tone:"neutral",entityId:t.inside_temp_entity}),J&&z.push({icon:"mdi:weather-partly-cloudy",text:he("status.outside",n,{temp:J}),tone:"neutral",entityId:t.outside_temp_entity}),j&&z.push({icon:"mdi:counter",text:j,tone:"neutral",entityId:t.mileage_entity});let M=Array.isArray(t.doors_windows_entities)?t.doors_windows_entities.filter(W=>!!e?.states?.[W]):[];if(M.length>0){let W=M.filter(Z=>e.states[Z]?.state==="on");z.push({icon:W.length>0?"mdi:car-door-lock-open":"mdi:car-door-lock",text:W.length>0?he("status.open_count",n,{count:W.length}):he("status.all_closed",n),tone:W.length>0?"red":"green",entityId:W[0]||M[0]})}}let Y=t.charge_switch_entity?e?.states?.[t.charge_switch_entity]?.state:null,ae=t.trunk_entity?e?.states?.[t.trunk_entity]?.state:null,pe=ae==="open"||ae==="opening",ye="var(--primary-color, #03a9f4)",ve="rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";f?(ye="var(--success-color, #4caf50)",ve="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"):s!==null&&(s<=20?(ye="var(--error-color, #f44336)",ve="rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"):s<=45?(ye="var(--warning-color, #ff9800)",ve="rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"):(ye="var(--success-color, #4caf50)",ve="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"));let xe=[];if(t.lock_entity&&e?.states?.[t.lock_entity]&&xe.push({id:"lock",entityId:t.lock_entity,label:he(C?"action.lock":"action.unlock",n),icon:C?"mdi:lock-open-variant-outline":"mdi:lock-outline",active:C,tone:C?"orange":"neutral",run:()=>{if(!C){Ot(this,{action:"perform-action",perform_action:"lock.unlock",target:{entity_id:t.lock_entity},confirmation:{text:he("confirm.unlock",n,{name:r})}});return}Promise.resolve(this._hass?.callService("lock","lock",{entity_id:t.lock_entity})).catch(()=>{ii(this,he("toast.action_failed",n,{name:r}),3500)})}}),t.climate_entity&&e?.states?.[t.climate_entity]?xe.push({id:"climate",entityId:t.climate_entity,label:he("action.climate",n),icon:L?"mdi:fan":"mdi:air-conditioner",active:L,tone:"blue",run:()=>{if(!L){Ot(this,{action:"perform-action",perform_action:"climate.turn_on",target:{entity_id:t.climate_entity},confirmation:{text:he("confirm.preheat",n,{name:r})}});return}Promise.resolve(this._hass?.callService("climate","turn_off",{entity_id:t.climate_entity})).catch(()=>{ii(this,he("toast.action_failed",n,{name:r}),3500)})}}):t.preheat_button_entity&&e?.states?.[t.preheat_button_entity]&&xe.push({id:"preheat",entityId:t.hvac_entity||t.preheat_button_entity,label:he(N?"action.preheating":"action.preheat",n),icon:N?"mdi:fan":"mdi:air-conditioner",active:N,tone:"blue",run:()=>{if(N){ii(this,he("toast.preheat_already_active",n,{name:r}),3e3);return}Ot(this,{action:"perform-action",perform_action:"button.press",target:{entity_id:t.preheat_button_entity},confirmation:{text:he("confirm.preheat",n,{name:r})}})}}),t.charge_switch_entity&&e?.states?.[t.charge_switch_entity]){let M=Y==="on"||f;xe.push({id:"charge",entityId:t.charge_switch_entity,label:he(M?"action.stop_charge":"action.charge",n),icon:M?"mdi:ev-station":"mdi:lightning-bolt-outline",active:M,tone:"green",run:()=>{Promise.resolve(this._hass?.callService("switch",M?"turn_off":"turn_on",{entity_id:t.charge_switch_entity})).catch(()=>{ii(this,he("toast.action_failed",n,{name:r}),3500)})}})}else t.charge_button_entity&&e?.states?.[t.charge_button_entity]&&xe.push({id:"charge_btn",entityId:t.charging_entity||t.charge_button_entity,label:he("action.charge",n),icon:"mdi:lightning-bolt-outline",active:f,tone:"green",run:()=>{Promise.resolve(this._hass?.callService("button","press",{entity_id:t.charge_button_entity})).then(()=>{ii(this,he("toast.charge_sent",n,{name:r}),3500)}).catch(()=>{ii(this,he("toast.action_failed",n,{name:r}),3500)})}});xe.length<4&&t.trunk_entity&&e?.states?.[t.trunk_entity]?xe.push({id:"trunk",entityId:t.trunk_entity,label:he("action.trunk",n),icon:"mdi:car-back",active:pe,tone:"primary",run:()=>{Ot(this,{action:"perform-action",perform_action:pe?"cover.close_cover":"cover.open_cover",target:{entity_id:t.trunk_entity},confirmation:{text:he(pe?"confirm.trunk_close":"confirm.trunk_open",n,{name:r})}})}}):xe.length<4&&t.wake_button_entity&&e?.states?.[t.wake_button_entity]&&xe.push({id:"wake",entityId:t.wake_button_entity,label:he("action.wake",n),icon:"mdi:power-standby",active:!1,tone:"primary",run:()=>{Promise.resolve(this._hass?.callService("button","press",{entity_id:t.wake_button_entity})).then(()=>{ii(this,he("toast.wake_sent",n,{name:r}),3e3)}).catch(()=>{ii(this,he("toast.action_failed",n,{name:r}),3500)})}});let q=[];if(E&&q.push(E),f){let M=y!==null&&y>0?` ${Number(y.toFixed(1))} ${v}`:"";q.push(`${he("status.charging",n)}${M}`)}else _?q.push(he("status.plugged_in",n)):t.plug_entity&&q.push(he("status.unplugged",n));let ge="",fe=null;f&&w!==null&&w>0?(ge=nu(w,n),fe=t.charge_time_entity):g!==null&&h!==null?(ge=he("status.target_range",n,{min:g,max:h}),fe=t.charge_limit_entity):h!==null?(ge=he("status.limit",n,{percent:h}),fe=t.charge_limit_entity):g!==null&&(ge=he("status.min_limit",n,{percent:g}),fe=t.charge_limit_min_entity);let Se="";if(t.location_entity&&e?.states?.[t.location_entity]&&e.states[t.location_entity].state!=="home"&&t.time_to_arrival_entity&&e?.states?.[t.time_to_arrival_entity]){let M=e.states[t.time_to_arrival_entity].state;if(M&&!["unknown","unavailable","none",""].includes(String(M).toLowerCase())){let W=new Date(M),Z=W.getTime(),Q=Date.now();if(!Number.isNaN(Z)&&Z>Q&&Z-Q<=6*60*60*1e3){let ce=`${String(W.getHours()).padStart(2,"0")}:${String(W.getMinutes()).padStart(2,"0")}`,me="";if(t.distance_to_arrival_entity&&e?.states?.[t.distance_to_arrival_entity]){let K=Number(e.states[t.distance_to_arrival_entity].state),te=e.states[t.distance_to_arrival_entity].attributes?.unit_of_measurement||"km";!Number.isNaN(K)&&K>0&&(me=`${Math.round(K)} ${te}`)}Se=me?he("status.eta_distance",n,{time:ce,distance:me}):he("status.eta",n,{time:ce})}}}return{language:n,name:r,icon:t.icon||"mdi:car-electric",navigationPath:t.navigation_path||"",subtitle:q.join(" \xB7 "),subtitleEntity:t.location_entity||t.plug_entity||null,etaText:Se,etaEntity:t.time_to_arrival_entity||null,clampedBattery:s,batteryEntity:t.battery_entity||null,rangeText:d,rangeEntity:t.range_entity||null,chargeLimit:h,chargeLimitMin:g,rightMetricText:ge,rightMetricEntity:fe,isCharging:f,chargingEntity:t.charging_entity||t.charge_power_entity||null,isLocked:S,isUnlocked:C,lockEntity:t.lock_entity||null,batteryColor:ye,batteryAccentBg:ve,detailChips:z,actions:xe.slice(0,4)}}_computeSignature(e=null){let t=e||this._collectSnapshot(),n=t.actions.map(a=>`${a.id}:${a.label}:${a.active?1:0}`).join(","),r=t.detailChips.map(a=>`${a.text}:${a.tone}`).join(",");return`${t.language}|${t.name}|${t.subtitle}|${t.etaText}|${t.clampedBattery}|${t.rangeText}|${t.chargeLimitMin}|${t.chargeLimit}|${t.rightMetricText}|${t.isLocked}|${t.isUnlocked}|${r}|${n}`}_render(e=null){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let t=e||this._collectSnapshot(),n=!t.navigationPath,r="";t.etaText?r=`<button type="button" class="status-pill indigo" data-more-info="${Ne(t.etaEntity||"")}"><ha-icon icon="mdi:navigation-variant"></ha-icon>${Ne(t.etaText)}</button>`:t.isCharging?r=`<button type="button" class="status-pill green" data-more-info="${Ne(t.chargingEntity||"")}"><ha-icon icon="mdi:lightning-bolt"></ha-icon>${Ne(he("status.charging",t.language))}</button>`:t.isUnlocked?r=`<button type="button" class="status-pill orange" data-more-info="${Ne(t.lockEntity||"")}"><ha-icon icon="mdi:lock-open-variant"></ha-icon>${Ne(he("status.unlocked",t.language))}</button>`:t.isLocked&&(r=`<button type="button" class="status-pill neutral" data-more-info="${Ne(t.lockEntity||"")}"><ha-icon icon="mdi:lock"></ha-icon>${Ne(he("status.locked",t.language))}</button>`);let a=t.navigationPath?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"",o=t.clampedBattery!==null||t.rangeText?`
          <div class="battery-block ${t.navigationPath?"clickable":""}">
            <div class="battery-metrics">
              <div class="battery-primary">
                ${t.clampedBattery!==null?`<span class="battery-pct ${n&&t.batteryEntity?"tappable-metric":""}" ${n&&t.batteryEntity?`data-more-info="${Ne(t.batteryEntity)}"`:""}>${t.clampedBattery}%</span>`:""}
                ${t.rangeText?`<span class="battery-range ${n&&t.rangeEntity?"tappable-metric":""}" ${n&&t.rangeEntity?`data-more-info="${Ne(t.rangeEntity)}"`:""}>${Ne(t.rangeText)}</span>`:""}
              </div>
              ${t.rightMetricText?`<span class="battery-meta ${n&&t.rightMetricEntity?"tappable-metric":""}" ${n&&t.rightMetricEntity?`data-more-info="${Ne(t.rightMetricEntity)}"`:""}>${Ne(t.rightMetricText)}</span>`:""}
            </div>
            ${t.clampedBattery!==null?`
                  <div class="battery-track ${n&&t.batteryEntity?"tappable-metric":""}" ${n&&t.batteryEntity?`data-more-info="${Ne(t.batteryEntity)}"`:""}>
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
                    data-more-info="${Ne(c.entityId||"")}"
                  >
                    <ha-icon icon="${Ne(c.icon)}"></ha-icon>
                    <span>${Ne(c.text)}</span>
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
                    <ha-icon icon="${Ne(c.icon)}"></ha-icon>
                    <span>${Ne(c.label)}</span>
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
              <ha-icon icon="${Ne(t.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${Ne(t.name)}</span>
              ${t.subtitle?`<span class="vehicle-subtitle ${n&&t.subtitleEntity?"tappable-metric":""}" ${n&&t.subtitleEntity?`data-more-info="${Ne(t.subtitleEntity)}"`:""}>${Ne(t.subtitle)}</span>`:""}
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
    `,this.shadowRoot.querySelectorAll("[data-more-info]").forEach(c=>{let d=c.getAttribute("data-more-info");d&&c.addEventListener("click",u=>{u.stopPropagation(),is(this,d)})}),t.navigationPath){let c=this.shadowRoot.getElementById("vehicle-header"),d=this.shadowRoot.querySelector(".battery-block"),u=()=>{Bn("light"),tu(t.navigationPath)};c&&(c.addEventListener("click",u),c.addEventListener("keydown",h=>{h.target?.closest?.("button")||(h.key==="Enter"||h.key===" ")&&(h.preventDefault(),u())})),d&&d.addEventListener("click",u)}this.shadowRoot.querySelectorAll(".action-btn").forEach(c=>{let d=Number(c.getAttribute("data-action-index")),u=t.actions[d];if(!u)return;let h=!1,p=0,g=0,m=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};c.addEventListener("pointerdown",f=>{f.button!==0||!u.entityId||(h=!1,p=f.clientX,g=f.clientY,m(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,h=!0,Bn("medium"),is(this,u.entityId)},520))}),c.addEventListener("pointermove",f=>{this._holdTimerId!==null&&(Math.abs(f.clientX-p)>10||Math.abs(f.clientY-g)>10)&&m()}),c.addEventListener("pointerup",m),c.addEventListener("pointercancel",m),c.addEventListener("pointerleave",m),c.addEventListener("contextmenu",f=>f.preventDefault()),c.addEventListener("click",f=>{if(f.stopPropagation(),h){h=!1;return}typeof u.run=="function"&&(Bn("light"),u.run())})})}};customElements.get("mj-vehicle-card")||customElements.define("mj-vehicle-card",ma);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-vehicle-card")||window.customCards.push({type:"mj-vehicle-card",name:"MJ Vehicle card",description:"Native-look vehicle card with battery bar, status badges, clickable more-info, and quick controls.",preview:!0});var Vn={en:{"card.name":"MJ Weather","card.description":"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.","editor.entity":"Weather entity (optional, auto-discovered)","editor.mode":"Display mode","weather.empty":"No weather entity found.","weather.feels_like":"Feels like {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Now","weather.today":"Today","weather.hourly":"Hourly forecast","weather.daily":"7-day forecast","weather.loading_forecast":"Loading forecast...","weather.no_forecast":"Forecast unavailable","weather.details":"Conditions","weather.wind":"Wind","weather.gust":"Gusts {value}","weather.humidity":"Humidity","weather.dew_point":"Dew point {value}","weather.pressure":"Pressure","weather.clouds":"Cloud cover","weather.uv":"UV index","weather.visibility":"Visibility","weather.precipitation":"Precipitation","weather.feels_like_label":"Feels like","weather.measured_outside":"Measured outside","weather.alert_title":"Weather alert","weather.my_location":"My location","weather.alert_level_yellow":"Yellow warning","weather.alert_level_orange":"Orange warning","weather.alert_level_red":"Red warning","weather.alert_impacts":"Possible impacts","weather.alert_instruction":"Recommended action","weather.alert_details":"Sensor details","weather.alert_until":"Until {time}","weather.tomorrow":"Tomorrow","scale.uv_low":"Low","scale.uv_moderate":"Moderate","scale.uv_high":"High","scale.uv_very_high":"Very high","scale.uv_extreme":"Extreme","scale.pressure_low":"Low","scale.pressure_normal":"Normal","scale.pressure_high":"High","scale.clouds_clear":"Clear","scale.clouds_few":"Mostly clear","scale.clouds_partly":"Partly cloudy","scale.clouds_overcast":"Overcast","scale.wind_calm":"Calm","scale.wind_light":"Light breeze","scale.wind_gentle":"Gentle breeze","scale.wind_moderate":"Moderate wind","scale.wind_fresh":"Fresh wind","scale.wind_strong":"Strong wind","scale.wind_gale":"Gale","scale.rain_chance":"{percent}% chance","sun.title":"Sun","sun.daylight":"Daylight","sun.elevation":"Elevation","sun.azimuth":"Azimuth","sun.dawn":"Dawn","sun.sunrise":"Sunrise","sun.noon":"Solar noon","sun.sunset":"Sunset","sun.dusk":"Dusk","sun.until_sunset":"Sunset in {duration}","sun.until_sunrise":"Sunrise in {duration}","sun.above_horizon":"Above horizon","sun.below_horizon":"Below horizon","sun.midnight_sun":"Midnight sun","sun.polar_night":"Polar night","moon.title":"Moon","moon.illumination":"{percent}% lit","moon.age":"Day {days} of 29.5","moon.next_full":"Next full moon","moon.next_new":"Next new moon","moon.in_days":"in {days} d","moon.tomorrow":"tomorrow","moon.today":"today","moon.phase.new_moon":"New moon","moon.phase.waxing_crescent":"Waxing crescent","moon.phase.first_quarter":"First quarter","moon.phase.waxing_gibbous":"Waxing gibbous","moon.phase.full_moon":"Full moon","moon.phase.waning_gibbous":"Waning gibbous","moon.phase.last_quarter":"Last quarter","moon.phase.waning_crescent":"Waning crescent","cond.clear-night":"Clear night","cond.cloudy":"Cloudy","cond.exceptional":"Exceptional","cond.fog":"Fog","cond.hail":"Hail","cond.lightning":"Lightning","cond.lightning-rainy":"Thunderstorm","cond.partlycloudy":"Partly cloudy","cond.pouring":"Heavy rain","cond.rainy":"Rainy","cond.snowy":"Snowy","cond.snowy-rainy":"Sleet","cond.sunny":"Sunny","cond.windy":"Windy","cond.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Vejr","card.description":"Vejroversigt i native stil med timekurve, 7-dages temperatur-bars, solbue og pr\xE6cise m\xE5nefaser.","editor.entity":"Vejrentitet (valgfri, findes automatisk)","editor.mode":"Visningstilstand","weather.empty":"Ingen vejrentitet fundet.","weather.feels_like":"F\xF8les som {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Nu","weather.today":"I dag","weather.hourly":"Time for time","weather.daily":"7-dages prognose","weather.loading_forecast":"Henter prognose...","weather.no_forecast":"Prognose ikke tilg\xE6ngelig","weather.details":"Vejrforhold","weather.wind":"Vind","weather.gust":"Vindst\xF8d {value}","weather.humidity":"Luftfugtighed","weather.dew_point":"Dugpunkt {value}","weather.pressure":"Lufttryk","weather.clouds":"Skyd\xE6kke","weather.uv":"UV-indeks","weather.visibility":"Sigtbarhed","weather.precipitation":"Nedb\xF8r","weather.feels_like_label":"F\xF8les som","weather.measured_outside":"M\xE5lt udend\xF8rs","weather.alert_title":"Vejrvarsel","weather.my_location":"Min position","weather.alert_level_yellow":"Gult varsel","weather.alert_level_orange":"Orange varsel","weather.alert_level_red":"R\xF8dt varsel","weather.alert_impacts":"Mulige konsekvenser","weather.alert_instruction":"Anbefalet handling","weather.alert_details":"Sensordetaljer","weather.alert_until":"Indtil {time}","weather.tomorrow":"I morgen","scale.uv_low":"Lav","scale.uv_moderate":"Moderat","scale.uv_high":"H\xF8j","scale.uv_very_high":"Meget h\xF8j","scale.uv_extreme":"Ekstrem","scale.pressure_low":"Lavt","scale.pressure_normal":"Normalt","scale.pressure_high":"H\xF8jt","scale.clouds_clear":"Klart","scale.clouds_few":"Let skyet","scale.clouds_partly":"Delvist skyet","scale.clouds_overcast":"Overskyet","scale.wind_calm":"Stille","scale.wind_light":"Svag vind","scale.wind_gentle":"Let vind","scale.wind_moderate":"J\xE6vn vind","scale.wind_fresh":"Frisk vind","scale.wind_strong":"H\xE5rd vind","scale.wind_gale":"Kuling","scale.rain_chance":"{percent}% risiko","sun.title":"Sol","sun.daylight":"Dagslys","sun.elevation":"Solh\xF8jde","sun.azimuth":"Retning","sun.dawn":"Daggry","sun.sunrise":"Solopgang","sun.noon":"Middag","sun.sunset":"Solnedgang","sun.dusk":"Skumring","sun.until_sunset":"Solnedgang om {duration}","sun.until_sunrise":"Solopgang om {duration}","sun.above_horizon":"Over horisonten","sun.below_horizon":"Under horisonten","sun.midnight_sun":"Midnatssol","sun.polar_night":"Polarnat","moon.title":"M\xE5ne","moon.illumination":"{percent}% belyst","moon.age":"Dag {days} af 29,5","moon.next_full":"N\xE6ste fuldm\xE5ne","moon.next_new":"N\xE6ste nym\xE5ne","moon.in_days":"om {days} d","moon.tomorrow":"i morgen","moon.today":"i dag","moon.phase.new_moon":"Nym\xE5ne","moon.phase.waxing_crescent":"Tiltagende m\xE5ne","moon.phase.first_quarter":"F\xF8rste kvarter","moon.phase.waxing_gibbous":"Tiltagende gibb\xF8s","moon.phase.full_moon":"Fuldm\xE5ne","moon.phase.waning_gibbous":"Aftagende gibb\xF8s","moon.phase.last_quarter":"Sidste kvarter","moon.phase.waning_crescent":"Aftagende m\xE5ne","cond.clear-night":"Klar nat","cond.cloudy":"Overskyet","cond.exceptional":"Us\xE6dvanligt","cond.fog":"T\xE5ge","cond.hail":"Hagl","cond.lightning":"Lyn","cond.lightning-rainy":"Tordenvejr","cond.partlycloudy":"Delvist skyet","cond.pouring":"Skybrud","cond.rainy":"Regn","cond.snowy":"Sne","cond.snowy-rainy":"Slud","cond.sunny":"Solskin","cond.windy":"Bl\xE6sende","cond.windy-variant":"Bl\xE6sende & skyet"}},ga={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"},ns={sunny:{fg:"#ffb300",tint:"rgba(255, 179, 0, 0.16)",border:"rgba(255, 179, 0, 0.28)"},partlycloudy:{fg:"#42a5f5",tint:"rgba(66, 165, 245, 0.14)",border:"rgba(66, 165, 245, 0.26)"},cloudy:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},fog:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},rainy:{fg:"#29b6f6",tint:"rgba(41, 182, 246, 0.16)",border:"rgba(41, 182, 246, 0.28)"},pouring:{fg:"#1e88e5",tint:"rgba(30, 136, 229, 0.18)",border:"rgba(30, 136, 229, 0.3)"},"lightning-rainy":{fg:"#7e57c2",tint:"rgba(126, 87, 194, 0.18)",border:"rgba(126, 87, 194, 0.3)"},lightning:{fg:"#ab47bc",tint:"rgba(171, 71, 188, 0.16)",border:"rgba(171, 71, 188, 0.28)"},snowy:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"snowy-rainy":{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},hail:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"clear-night":{fg:"#5c6bc0",tint:"rgba(92, 107, 192, 0.18)",border:"rgba(92, 107, 192, 0.3)"},windy:{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"},"windy-variant":{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"}},ru=["N","NE","E","SE","S","SW","W","NW"],au=["N","N\xD8","\xD8","S\xD8","S","SV","V","NV"],ou=["outside","outdoor","garden","yard","backyard","patio","balcony","terrace","driveway","exterior","ude","udend\xF8rs","have","terrasse","altan","indk\xF8rsel"],su=new Set(["wind_speed","wind_direction","precipitation","precipitation_intensity","atmospheric_pressure","irradiance"]),lu=29.530588861,Ii=new Map,cu=10*60*1e3,du=45*1e3,uu=20;function hu(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase().startsWith("da")?"da":"en"}function G(i,e="en",t={}){let r=(Vn[e]||Vn.en)[i]??Vn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function U(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function tn(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function qt(i,e="\xB0C",t=0){let n=Number(i);return Number.isNaN(n)?"":`${t>0?n.toFixed(t):String(Math.round(n))}${e==="\xB0C"||e==="\xB0F"?"\xB0":` ${e}`}`}function pu(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||null}catch{return null}}function mu(i,e,t){if(!e||!i||Number.isNaN(i.getTime()))return"";let n=pu();if(n&&n===e)return"";try{let r=t==="da"?"da-DK":"en-GB";return new Intl.DateTimeFormat(r,{timeZone:e,timeZoneName:"short"}).formatToParts(i).find(o=>o.type==="timeZoneName")?.value||""}catch{return""}}function Rt(i,e=null){if(!i||Number.isNaN(i.getTime()))return"--:--";if(e)try{let r=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e}).formatToParts(i),a=r.find(s=>s.type==="hour")?.value,o=r.find(s=>s.type==="minute")?.value;if(a&&o)return`${a.padStart(2,"0")}:${o.padStart(2,"0")}`}catch{}let t=String(i.getHours()).padStart(2,"0"),n=String(i.getMinutes()).padStart(2,"0");return`${t}:${n}`}function fa(i,e){let t=Math.max(0,Math.round(i)),n=Math.floor(t/60),r=t%60,a=e==="da"?"t":"h";return n<=0?`${r}m`:`${n}${a} ${String(r).padStart(2,"0")}m`}function zn(i,e){let t=Number(i);if(Number.isNaN(t))return"";let n=(t%360+360)%360,r=Math.round(n/45)%8;return(e==="da"?au:ru)[r]}function gu(i,e){let t=Number(i);if(Number.isNaN(t))return 0;let n=String(e||"km/h").toLowerCase();return n==="m/s"?t*3.6:n==="mph"?t*1.60934:n==="kn"||n==="kt"?t*1.852:t}function fu(i,e,t){let n=gu(i,e);return n<2?G("scale.wind_calm",t):n<12?G("scale.wind_light",t):n<20?G("scale.wind_gentle",t):n<29?G("scale.wind_moderate",t):n<39?G("scale.wind_fresh",t):n<50?G("scale.wind_strong",t):G("scale.wind_gale",t)}function _u(i,e){let t=Number(i);return Number.isNaN(t)||t<3?{label:G("scale.uv_low",e),color:"#66bb6a"}:t<6?{label:G("scale.uv_moderate",e),color:"#ffb300"}:t<8?{label:G("scale.uv_high",e),color:"#ff9800"}:t<11?{label:G("scale.uv_very_high",e),color:"#f44336"}:{label:G("scale.uv_extreme",e),color:"#ab47bc"}}function bu(i,e,t){let n=Number(i);if(Number.isNaN(n))return"";let r=String(e||"hPa").toLowerCase().includes("inhg")?n*33.8639:n;return r<1005?G("scale.pressure_low",t):r>1022?G("scale.pressure_high",t):G("scale.pressure_normal",t)}function yu(i,e){let t=Number(i);return Number.isNaN(t)?"":t<15?G("scale.clouds_clear",e):t<45?G("scale.clouds_few",e):t<80?G("scale.clouds_partly",e):G("scale.clouds_overcast",e)}function _a(i,e="\xB0C"){let t=Number(i);return Number.isNaN(t)?"#42a5f5":(String(e).includes("F")&&(t=(t-32)/1.8),t<=-2?"#4fc3f7":t<=3?"#29b6f6":t<=8?"#26c6da":t<=13?"#4db6ac":t<=18?"#66bb6a":t<=23?"#ffb300":t<=28?"#ff7043":"#ef5350")}function vu(i,e,t,n){if(Number.isNaN(i))return null;let r=0;if(!Number.isNaN(e)){let a=String(t||"km/h").toLowerCase();a==="m/s"?r=e*3.6:a==="mph"?r=e*1.60934:a==="kn"||a==="kt"?r=e*1.852:r=e}if(i<=10&&r>4.8){let a=Math.pow(r,.16);return 13.12+.6215*i-11.37*a+.3965*i*a}if(i>=27&&!Number.isNaN(n)&&n>=40){let a=i*1.8+32,o=n;return(-42.379+2.04901523*a+10.14333127*o-.22475541*a*o-.00683783*a*a-.05481717*o*o+.00122874*a*a*o+85282e-8*a*o*o-199e-8*a*a*o*o-32)/1.8}return i}function nn(i,e){let t=i+e,n=t/1236.85,r=n*n,a=r*n,o=a*n,s=245155009766e-5+lu*t+15437e-8*r-15e-8*a+73e-11*o,l=Math.PI/180,c=1-.002516*n-74e-7*r,d=(2.5534+29.1053567*t-14e-7*r-11e-8*a)*l,u=(201.5643+385.81693528*t+.0107582*r+1238e-8*a-58e-9*o)*l,h=(160.7108+390.67050284*t-.0016118*r-227e-8*a+11e-9*o)*l,p=(124.7746-1.56375588*t+.0020672*r+215e-8*a)*l,g=0;if(e===0)g=-.4072*Math.sin(u)+.17241*c*Math.sin(d)+.01608*Math.sin(2*u)+.01039*Math.sin(2*h)+.00739*c*Math.sin(u-d)-.00514*c*Math.sin(u+d)+.00208*c*c*Math.sin(2*d)-.00111*Math.sin(u-2*h)-57e-5*Math.sin(u+2*h)+56e-5*c*Math.sin(2*u+d)-42e-5*Math.sin(3*u)+42e-5*c*Math.sin(d+2*h)+38e-5*c*Math.sin(d-2*h)-24e-5*c*Math.sin(2*u-d)-17e-5*Math.sin(p);else if(e===.5)g=-.40614*Math.sin(u)+.17302*c*Math.sin(d)+.01614*Math.sin(2*u)+.01043*Math.sin(2*h)+.00734*c*Math.sin(u-d)-.00515*c*Math.sin(u+d)+.00209*c*c*Math.sin(2*d)-.00111*Math.sin(u-2*h)-57e-5*Math.sin(u+2*h)+56e-5*c*Math.sin(2*u+d)-42e-5*Math.sin(3*u)+42e-5*c*Math.sin(d+2*h)+38e-5*c*Math.sin(d-2*h)-24e-5*c*Math.sin(2*u-d)-17e-5*Math.sin(p);else{g=-.62801*Math.sin(u)+.17172*c*Math.sin(d)-.01183*c*Math.sin(u+d)+.00862*Math.sin(2*u)+.00804*Math.sin(2*h)+.00454*c*Math.sin(u-d)+.00204*c*c*Math.sin(2*d)-.0018*Math.sin(u-2*h)-7e-4*Math.sin(u+2*h)-4e-4*Math.sin(3*u);let f=.00306-38e-5*c*Math.cos(d)+26e-5*Math.cos(u)-2e-5*Math.cos(u-d)+2e-5*Math.cos(u+d)+2e-5*Math.cos(2*h);g+=e===.25?f:-f}s+=g;let m=(s-24405875e-1)*864e5-69e3;return new Date(m)}function wu(i=new Date){let e=i.getTime(),t=i.getUTCFullYear()+(i.getUTCMonth()+i.getUTCDate()/31)/12,n=Math.floor((t-2e3)*12.3685),r=p=>{for(let g=n-2;g<=n+3;g+=1){let m=nn(g,p);if(m.getTime()>e)return m}return nn(n+1,p)},a=nn(n-2,0),o=nn(n+2,0);for(let p=n-2;p<=n+3;p+=1){let g=nn(p,0);if(g.getTime()<=e)a=g;else{o=g;break}}let s=r(.5),l=Math.max(1,o.getTime()-a.getTime()),c=Math.max(0,Math.min(1,(e-a.getTime())/l)),d=(e-a.getTime())/864e5,u=Math.round((1-Math.cos(c*2*Math.PI))/2*100),h="new_moon";return c<.03||c>=.97?h="new_moon":c<.22?h="waxing_crescent":c<.28?h="first_quarter":c<.47?h="waxing_gibbous":c<.53?h="full_moon":c<.72?h="waning_gibbous":c<.78?h="last_quarter":h="waning_crescent",{phaseFraction:c,ageDays:d,illuminationPercent:u,computedPhaseKey:h,nextFullMoon:s,nextNewMoon:o}}function xu(i,e=48,t=!1){let o=i*2*Math.PI,s=Math.cos(o),l=Math.abs(s)*20,c=i<=.5,d="";if(i<=.01||i>=.99)d="";else if(i>=.49&&i<=.51)d='<circle cx="24" cy="24" r="20" fill="url(#mjMoonLit)" />';else if(c){let h=s>0?0:1;d=`<path d="M 24 4 A 20 20 0 0 1 24 44 A ${l.toFixed(2)} 20 0 0 ${h} 24 4 Z" fill="url(#mjMoonLit)" />`}else{let h=s>0?1:0;d=`<path d="M 24 4 A 20 20 0 0 0 24 44 A ${l.toFixed(2)} 20 0 0 ${h} 24 4 Z" fill="url(#mjMoonLit)" />`}let u=`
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
  `}function rs(i,e,t,n=null){if(!i||Number.isNaN(i.getTime()))return{dateTime:"--",relative:""};let r=t==="da"?"da-DK":"en-GB",a="";try{a=i.toLocaleDateString(r,n?{day:"numeric",month:"short",timeZone:n}:{day:"numeric",month:"short"})}catch{a=i.toLocaleDateString(r,{day:"numeric",month:"short"})}let o=Rt(i,n),s=Math.round((i.getTime()-e.getTime())/864e5),l="";return s<=0?l=G("moon.today",t):s===1?l=G("moon.tomorrow",t):l=G("moon.in_days",t,{days:s}),{dateTime:`${a} \xB7 ${o}`,relative:l}}var ku=15,ot=Math.PI/180,Ni=180/Math.PI;function Su(i,e,t,n){let r=(t-i)*ot,a=(n-e)*ot,o=Math.sin(r/2),s=Math.sin(a/2),l=o*o+Math.cos(i*ot)*Math.cos(t*ot)*s*s;return 2*6371*Math.asin(Math.min(1,Math.sqrt(Math.max(0,l))))}function an(i){let t=(i/864e5+24405875e-1-2451545)/36525,n=((280.46646+t*(36000.76983+3032e-7*t))%360+360)%360,a=(357.52911+t*(35999.05029-1537e-7*t))*ot,o=.016708634-t*(42037e-9+1267e-10*t),s=Math.sin(a)*(1.914602-t*(.004817+14e-6*t))+Math.sin(2*a)*(.019993-101e-6*t)+Math.sin(3*a)*289e-6,l=n+s,c=(125.04-1934.136*t)*ot,d=(l-.00569-.00478*Math.sin(c))*ot,h=(23+(26+(21.448-t*(46.815+t*(59e-5-.001813*t)))/60)/60+.00256*Math.cos(c))*ot,p=Math.asin(Math.max(-1,Math.min(1,Math.sin(h)*Math.sin(d)))),g=Math.tan(h/2),m=g*g,f=n*ot,b=4*Ni*(m*Math.sin(2*f)-2*o*Math.sin(a)+4*o*m*Math.sin(a)*Math.cos(2*f)-.5*m*m*Math.sin(4*f)-1.25*o*o*Math.sin(2*a));return{declinationRad:p,equationOfTimeMinutes:b}}function Eu(i,e,t){let{declinationRad:n,equationOfTimeMinutes:r}=an(i),a=new Date(i),l=((a.getUTCHours()*60+a.getUTCMinutes()+a.getUTCSeconds()/60+r+4*t)%1440+1440)%1440/4-180,c=l*ot,d=e*ot,u=Math.max(-1,Math.min(1,Math.sin(d)*Math.sin(n)+Math.cos(d)*Math.cos(n)*Math.cos(c))),h=Math.acos(u),p=90-h*Ni,g=0;if(p>85)g=0;else if(p>5){let _=Math.tan(p*ot);g=(58.1/_-.07/_**3+86e-6/_**5)/3600}else if(p>-.575)g=(1735+p*(-518.2+p*(103.4+p*(-12.79+p*.711))))/3600;else{let _=Math.tan(p*ot);g=_!==0?-20.774/_/3600:0}let m=p+g,f=Math.sin(h),b=180;if(f>1e-6&&Math.abs(Math.cos(d))>1e-6){let _=Math.max(-1,Math.min(1,(Math.sin(d)*u-Math.sin(n))/(Math.cos(d)*f))),y=Math.acos(_)*Ni;b=l>0?(y+180)%360:(540-y)%360}return{rawElevationDeg:p,elevationDeg:m,azimuthDeg:b,isAboveHorizon:p>=-.833}}function as(i,e,t){let r=e*ot,a=i;for(let c=0;c<2;c+=1){let{equationOfTimeMinutes:d}=an(a),h=Math.floor(a/864e5)*864e5+(720-4*t-d)*6e4;for(;h-i>864e5/2;)h-=864e5;for(;h-i<-864e5/2;)h+=864e5;a=h}let o=c=>{let d=c*ot,u=f=>{let{declinationRad:b}=an(f),_=Math.cos(r)*Math.cos(b);return Math.abs(_)<1e-10?Math.sin(r)*Math.sin(b)>=Math.cos(d)?-2:2:(Math.cos(d)-Math.sin(r)*Math.sin(b))/_},h=u(a);if(h<-1)return{riseMs:null,setMs:null,polarState:"midnight_sun"};if(h>1)return{riseMs:null,setMs:null,polarState:"polar_night"};let p=Math.acos(h)*Ni*4*6e4,g=a-p,m=a+p;for(let f=0;f<2;f+=1){let b=u(g);if(b>=-1&&b<=1){let{equationOfTimeMinutes:y}=an(g),w=Math.floor(a/864e5)*864e5+(720-4*t-y)*6e4;for(;w-a>864e5/2;)w-=864e5;for(;w-a<-864e5/2;)w+=864e5;g=w-Math.acos(b)*Ni*4*6e4}let _=u(m);if(_>=-1&&_<=1){let{equationOfTimeMinutes:y}=an(m),w=Math.floor(a/864e5)*864e5+(720-4*t-y)*6e4;for(;w-a>864e5/2;)w-=864e5;for(;w-a<-864e5/2;)w+=864e5;m=w+Math.acos(_)*Ni*4*6e4}}return{riseMs:g,setMs:m,polarState:"normal"}},s=o(90.833),l=o(96);return{solarNoonMs:a,riseMs:s.riseMs,setMs:s.setMs,dawnMs:l.riseMs,duskMs:l.setMs,polarState:s.polarState}}function os(i,e,t=new Date){let n=t.getTime(),r=864e5,a=e/15*36e5,s=Math.floor((n+a)/r)*r-a+r/2,l=as(s,i,e),c=as(s+r,i,e),d=Eu(n,i,e);if(l.polarState==="midnight_sun"){let v=Math.max(0,Math.min(1,((n-(l.solarNoonMs-r/2))%r+r)%r/r));return{entityId:null,isComputed:!0,polarState:"midnight_sun",isAboveHorizon:!0,isPreDawn:!1,elevation:d.elevationDeg,azimuth:d.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:null,nextDusk:null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:1440,dayProgress:v,minutesToTransition:null}}if(l.polarState==="polar_night")return{entityId:null,isComputed:!0,polarState:"polar_night",isAboveHorizon:!1,isPreDawn:n<l.solarNoonMs,elevation:d.elevationDeg,azimuth:d.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:0,dayProgress:0,minutesToTransition:null};let u=l.riseMs!==null?new Date(l.riseMs):null,h=l.setMs!==null?new Date(l.setMs):null,p=u&&h?n>=u.getTime()&&n<h.getTime():d.isAboveHorizon,g=!!(u&&n<u.getTime()),m=u&&n<u.getTime()?u:c.riseMs!==null?new Date(c.riseMs):u,f=h&&n<h.getTime()?h:c.setMs!==null?new Date(c.setMs):h,b=null,_=p?.5:0;if(u&&h&&h.getTime()>u.getTime()){let v=h.getTime()-u.getTime();b=Math.round(v/6e4),p?_=Math.max(0,Math.min(1,(n-u.getTime())/v)):_=g?0:1}let y=p?f?f.getTime()-n:null:m?m.getTime()-n:null;return{entityId:null,isComputed:!0,polarState:"normal",isAboveHorizon:p,isPreDawn:g,elevation:d.elevationDeg,azimuth:d.azimuthDeg,todayRise:u,todaySet:h,nextRising:m,nextSetting:f,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:b,dayProgress:_,minutesToTransition:y!==null?Math.max(0,Math.round(y/6e4)):null}}function ss(i,e=new Date){let t=i?.states?.["sun.sun"];if(!t)return null;let n=t.attributes||{},r=t.state==="above_horizon",a=Number(n.elevation),o=Number(n.azimuth),s=w=>{if(!w)return null;let k=new Date(w);return Number.isNaN(k.getTime())?null:k},l=s(n.next_rising),c=s(n.next_setting),d=s(n.next_dawn),u=s(n.next_dusk),h=s(n.next_noon),p=e.getTime(),g=l,m=c,f=864e5;l&&c&&(r?(m=c,g=new Date(l.getTime()-f)):l.getTime()<c.getTime()?(g=l,m=c):(g=new Date(l.getTime()-f),m=c));let b=null,_=r?.5:0;if(g&&m&&m.getTime()>g.getTime()){let w=m.getTime()-g.getTime();b=Math.round(w/6e4),r?_=Math.max(0,Math.min(1,(p-g.getTime())/w)):_=p<g.getTime()?0:1}let y=r?c?c.getTime()-p:null:l?l.getTime()-p:null,v=!!(!r&&(h?h.getTime()-p<12*36e5:g&&p<g.getTime()));return{entityId:"sun.sun",isComputed:!1,polarState:"normal",isAboveHorizon:r,isPreDawn:v,elevation:Number.isNaN(a)?null:a,azimuth:Number.isNaN(o)?null:o,todayRise:g,todaySet:m,nextRising:l,nextSetting:c,nextDawn:d,nextDusk:u,nextNoon:h,daylightMinutes:b,dayProgress:_,minutesToTransition:y!==null?Math.max(0,Math.round(y/6e4)):null}}function Tu(i,e,t=new Date){let n=e?.latitude!=null&&e?.longitude!=null;if(e?.isHome){let o=ss(i,t);return o||(n?os(e.latitude,e.longitude,t):null)}if(!n)return null;let r=i?.config?.latitude!=null?Number(i.config.latitude):i?.states?.["zone.home"]?.attributes?.latitude!=null?Number(i.states["zone.home"].attributes.latitude):null,a=i?.config?.longitude!=null?Number(i.config.longitude):i?.states?.["zone.home"]?.attributes?.longitude!=null?Number(i.states["zone.home"].attributes.longitude):null;if(r!==null&&a!==null&&Number.isFinite(r)&&Number.isFinite(a)&&Su(e.latitude,e.longitude,r,a)<=ku){let o=ss(i,t);if(o)return o}return os(e.latitude,e.longitude,t)}function $u(i,e=!1,t=null){let r=e?76:94,a=e?54:66,o=22,s=238,l=s-o,c=e?40:50,d=v=>{let w=o+v*l,k=a-Math.sin(v*Math.PI)*c;return{x:w,y:k}},u=36,h=[];for(let v=0;v<=u;v+=1)h.push(d(v/u));let p=h.map((v,w)=>`${w===0?"M":"L"} ${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join(" "),g=`${p} L ${s} ${a} L ${o} ${a} Z`,m="",f=o,b=a+8;if(i.isAboveHorizon){let v=Math.max(.02,Math.min(.98,i.dayProgress)),w=d(v);f=w.x,b=w.y;let k=Math.max(2,Math.round(v*u)),E=[];for(let x=0;x<=k;x+=1)E.push(d(x/k*v));m=E.map((x,C)=>`${C===0?"M":"L"} ${x.x.toFixed(1)} ${x.y.toFixed(1)}`).join(" ")}else f=!!i.isPreDawn?o-6:s+6,b=a+10;let _=i.polarState==="midnight_sun"?"00:00":Rt(i.todayRise||i.nextRising,t),y=i.polarState==="midnight_sun"?"24:00":Rt(i.todaySet||i.nextSetting,t);return`
    <svg viewBox="0 0 260 ${r}" class="sun-arc-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mjSunArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(255, 179, 0, 0.28)" />
          <stop offset="100%" stop-color="rgba(255, 179, 0, 0.02)" />
        </linearGradient>
      </defs>
      <path d="${g}" fill="url(#mjSunArea)" />
      <line x1="8" y1="${a}" x2="252" y2="${a}" stroke="rgba(127, 127, 127, 0.3)" stroke-width="1" stroke-dasharray="3 3" />
      <path d="${p}" fill="none" stroke="rgba(255, 179, 0, 0.32)" stroke-width="2" stroke-linecap="round" />
      ${m?`<path d="${m}" fill="none" stroke="#ffb300" stroke-width="2.6" stroke-linecap="round" />`:""}
      <circle cx="${o}" cy="${a}" r="2.6" fill="rgba(255, 179, 0, 0.7)" />
      <circle cx="${s}" cy="${a}" r="2.6" fill="rgba(255, 138, 101, 0.7)" />
      ${i.isAboveHorizon?`
            <circle cx="${f.toFixed(1)}" cy="${b.toFixed(1)}" r="8.5" fill="rgba(255, 179, 0, 0.26)" />
            <circle cx="${f.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5" fill="#ffb300" stroke="#ffffff" stroke-width="1.4" />
          `:`
            <circle cx="${f.toFixed(1)}" cy="${b.toFixed(1)}" r="4" fill="#7986cb" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" />
          `}
      <text x="${o}" y="${r-2}" text-anchor="start" class="sun-svg-label">${U(_)}</text>
      <text x="${s}" y="${r-2}" text-anchor="end" class="sun-svg-label">${U(y)}</text>
    </svg>
  `}function rn(i,e,t){if(!i||Number.isNaN(i.getTime()))return"";let n=i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate(),r=Rt(i);if(n)return r;let a=new Date(e.getFullYear(),e.getMonth(),e.getDate()+1);if(i.getFullYear()===a.getFullYear()&&i.getMonth()===a.getMonth()&&i.getDate()===a.getDate())return`${G("weather.tomorrow",t)} ${r}`;let s=t==="da"?"da-DK":"en-GB",l=i.toLocaleDateString(s,{weekday:"short"});return l=l.charAt(0).toUpperCase()+l.slice(1).replace(/\.$/,""),`${l} ${r}`}function Au(i,e,t){let n=new Date,r=i?new Date(i):null,a=e?new Date(e):null,o=r&&!Number.isNaN(r.getTime()),s=a&&!Number.isNaN(a.getTime());return o&&s?r.getTime()<=n.getTime()?G("weather.alert_until",t,{time:rn(a,n,t)}):`${rn(r,n,t)} \u2013 ${rn(a,n,t)}`:s?G("weather.alert_until",t,{time:rn(a,n,t)}):o?rn(r,n,t):""}function Cu(i,e){if(!e)return!1;let t=i?.areas?.[e],n=t?.floor_id?i?.floors?.[t.floor_id]:null;return[t?.name||"",n?.name||""].map(a=>a.toLowerCase()).filter(Boolean).some(a=>ou.some(o=>a.includes(o)))}function ls(i){for(let[e,t]of Object.entries(i?.entities||{}))if(t?.platform==="moon"&&!t.disabled_by&&!t.hidden_by&&i?.states?.[e])return e;for(let e of Object.keys(i?.states||{}))if(e.startsWith("sensor.")&&e.includes("moon_phase"))return e;return null}function Mu(i,e){let t=new Set(e?.excluded_entities||[]),n=new Set(e?.excluded_labels||[]),r=new Set(e?.outdoor_entities||[]),a=new Set(e?.outdoor_area_ids||[]),o=String(e?.vehicle_label||"vehicle").toLowerCase(),s=[];for(let[l,c]of Object.entries(i?.states||{})){if(!l.startsWith("sensor.")||t.has(l))continue;let d=c?.state;if(!d||d==="unavailable"||d==="unknown")continue;let u=i.entities?.[l];if(u&&(u.hidden===!0||u.hidden_by!=null||u.disabled_by!=null))continue;let h=Sn(i,u?.device_id);if(h.some(w=>w.disabled_by!=null)||[...Array.isArray(u?.labels)?u.labels:[],...h.flatMap(w=>Array.isArray(w.labels)?w.labels:[])].some(w=>n.has(w)||String(w).toLowerCase()===o))continue;let g=String(u?.platform||"").toLowerCase(),m=l.toLowerCase();if(["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"].some(w=>g.includes(w)||m.includes(w))||g==="sun"||g==="moon"||g==="dynamic_weather")continue;let f=c?.attributes?.device_class||"",b=u?.area_id||h.find(w=>w.area_id)?.area_id||null,_=r.has(l)||b&&a.has(b),y=su.has(f),v=(f==="temperature"||f==="humidity")&&(Cu(i,b)||m.includes("outdoor")||m.includes("outside"));if(_||y||v){let w=c?.attributes?.unit_of_measurement||"",k=b&&i?.areas?.[b]?.name?i.areas[b].name:"",E=c?.attributes?.friendly_name||l;s.push({entityId:l,name:k&&!E.toLowerCase().includes(k.toLowerCase())?`${k} \xB7 ${E}`:E,value:w?`${d} ${w}`:d,deviceClass:f})}}return s.slice(0,6)}var ba=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hourlyForecast=[],this._dailyForecast=[],this._forecastLoading=!1,this._loadingCacheKey=null,this._selectedEntityId=null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds=new Set,this._lastSignature="",this._throttleTimer=null,this._overflowObservers=[]}static getConfigForm(){return{schema:[{name:"entity",selector:{entity:{domain:"weather"}}},{name:"mode",selector:{select:{mode:"dropdown",options:["full","compact"]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return G(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"full"}}setConfig(e){this._config={entity:"",home_weather_entity:null,locations:[],mode:"full",outdoor_entities:[],outdoor_area_ids:[],excluded_entities:[],excluded_labels:[],vehicle_label:"vehicle",...e||{}},this._lastSignature="",this._hass&&this.isConnected&&(this._ensureForecasts(),this._render(!0))}connectedCallback(){let e=this._config.mode==="compact"?"compact":"full",t=So(e);this._selectedEntityId=t||null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._lastSignature="",this._hass&&(this._ensureForecasts(),this._render(!1))}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._config.mode==="compact"&&ko("full",1500),this._cleanupOverflowObservers()}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._ensureForecasts(),this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&(this._ensureForecasts(),this._render(!1))},350))}}getCardSize(){return this._config.mode==="compact"?6:10}getGridOptions(){return{columns:"full"}}_cleanupOverflowObservers(){for(let e of this._overflowObservers)e.disconnect();this._overflowObservers=[]}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let n=Math.max(0,e.scrollWidth-e.clientWidth),r=n>4;e.classList.toggle("has-more-left",r&&e.scrollLeft>4),e.classList.toggle("has-more-right",r&&e.scrollLeft<n-4)};if(e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"){let n=new ResizeObserver(t);n.observe(e),this._overflowObservers.push(n)}window.requestAnimationFrame(t)}_resolveLocationsModel(){if(!this._hass)return{locations:[],activeLocation:null};let e=Ft(this._hass,this._config),t=e.locations,n=null;if(this._selectedEntityId&&(n=t.find(r=>r.entityId===this._selectedEntityId)||null),!n&&this._config.entity&&(n=t.find(r=>r.entityId===this._config.entity)||null),n||(n=e.defaultLocation||t[0]||null),!n&&this._config.entity&&this._hass.states?.[this._config.entity]){let a=this._hass.states[this._config.entity].attributes||{};n={entityId:this._config.entity,name:a.friendly_name||this._config.entity,configName:null,isDynamic:!1,isCurrentUserDynamic:!1,isHome:!0,includeOutdoorSensors:!0,regionCode:String(a.region_code||""),regionName:String(a.region_name||""),latitude:a.latitude!=null?Number(a.latitude):null,longitude:a.longitude!=null?Number(a.longitude):null,activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1}}return{locations:t,activeLocation:n}}_getForecastCacheKey(e){if(!e?.entityId)return null;let t=this._hass?.states?.[e.entityId]?.attributes||{},n=t.latitude,r=t.longitude;return n!=null&&r!=null&&!Number.isNaN(Number(n))&&!Number.isNaN(Number(r))?`${e.entityId}@${Number(n).toFixed(2)},${Number(r).toFixed(2)}`:e.entityId}async _ensureForecasts(){let{activeLocation:e}=this._resolveLocationsModel(),t=e?.entityId||null,n=this._getForecastCacheKey(e);if(!t||!n||!this._hass)return;let r=Date.now(),a=Ii.get(n),o=a&&(a.hourly.length>0||a.daily.length>0)?cu:du;if(a&&r-a.fetchedAt<o){(a.hourly!==this._hourlyForecast||a.daily!==this._dailyForecast||this._forecastLoading)&&(this._hourlyForecast=a.hourly,this._dailyForecast=a.daily,this._forecastLoading=!1,this._loadingCacheKey=null,this._render(!0));return}if(this._loadingCacheKey===n)return;this._loadingCacheKey=n,this._forecastLoading=!0;let s=async g=>{try{let m=await this._hass.callWS({type:"call_service",domain:"weather",service:"get_forecasts",service_data:{type:g},target:{entity_id:t},return_response:!0}),b=(m?.response??m)?.[t]?.forecast;return Array.isArray(b)?b:[]}catch{return[]}},[l,c]=await Promise.all([s("hourly"),s("daily")]),d=Array.isArray(this._hass?.states?.[t]?.attributes?.forecast)?this._hass.states[t].attributes.forecast:[],u=l.length>0?l:[],h=c.length>0?c:d;if(Ii.size>=uu&&!Ii.has(n)){let g=Ii.keys().next().value;g!==void 0&&Ii.delete(g)}if(Ii.set(n,{hourly:u,daily:h,fetchedAt:Date.now()}),this._getForecastCacheKey(this._resolveLocationsModel().activeLocation)!==n){this._loadingCacheKey===n&&(this._loadingCacheKey=null);return}this._hourlyForecast=u,this._dailyForecast=h,this._forecastLoading=!1,this._loadingCacheKey=null,this.isConnected&&this._render(!0)}_openMoreInfo(e){e&&(tn("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_buildHourlySection(e,t,n,r,a,o,s=null){if(e.length===0)return`
        <ha-card class="section-card">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${U(G("weather.hourly",a))}</span>
          </div>
          <div class="empty-msg">
            ${U(this._forecastLoading?G("weather.loading_forecast",a):G("weather.no_forecast",a))}
          </div>
        </ha-card>
      `;let l=e.slice(0,24),c=l.map(A=>Number(A.temperature)).filter(A=>!Number.isNaN(A)),d=c.length?Math.min(...c):0,u=c.length?Math.max(...c):10,h=Math.max(2,u-d),p=l.map(A=>Math.max(0,Number(A.precipitation||0))),g=Math.max(1,...p),m=p.some(A=>A>0),f=58,b=l.length*f,_=56,y=10,w=_-y-10,k=l.map((A,I)=>{let N=Number(A.temperature),D=Number.isNaN(N)?.5:(N-d)/h;return{x:I*f+f/2,y:y+(1-D)*w}}),E="";for(let A=0;A<k.length;A+=1){let I=k[A];if(A===0)E=`M ${I.x.toFixed(1)} ${I.y.toFixed(1)}`;else{let N=k[A-1],D=(N.x+I.x)/2;E+=` C ${D.toFixed(1)} ${N.y.toFixed(1)}, ${D.toFixed(1)} ${I.y.toFixed(1)}, ${I.x.toFixed(1)} ${I.y.toFixed(1)}`}}let x=`${E} L ${k[k.length-1].x.toFixed(1)} ${_} L ${k[0].x.toFixed(1)} ${_} Z`,C=m?l.map((A,I)=>{let N=Math.max(0,Number(A.precipitation||0));if(N<=0)return"";let D=Math.max(4,N/g*20);return`<rect x="${(I*f+f/2-8).toFixed(1)}" y="${(_-D).toFixed(1)}" width="16" height="${D.toFixed(1)}" rx="3" fill="rgba(41, 182, 246, 0.35)" />`}).join(""):"",S=A=>{let I=G(`cond.${A?.condition||""}`,a),N=A?.wind_speed!=null?`${Number(A.wind_speed).toFixed(1)} ${r}${A.wind_bearing!=null?` ${zn(A.wind_bearing,a)}`:""}`:"",D=Number(A?.precipitation||0)>=.1?`${Number(A.precipitation).toFixed(1)} ${n}`:A?.precipitation_probability>=40?`${Math.round(A.precipitation_probability)}%`:"";return[I,D,N].filter(Boolean).join(" \xB7 ")},T=Math.max(0,Math.min(l.length-1,this._selectedHourIndex)),L=S(l[T]);return`
      <ha-card class="section-card">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${U(G("weather.hourly",a))}</span>
          </div>
          <span class="header-meta" id="hourly-meta">${U(L)}</span>
        </div>
        <div class="hourly-scroll" id="hourly-scroll">
          <div class="hourly-inner" style="width:${b}px;">
            <svg viewBox="0 0 ${b} ${_}" width="${b}" height="${_}" class="hourly-curve-svg" aria-hidden="true">
              <defs>
                <linearGradient id="mjTempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="rgba(66, 165, 245, 0.28)" />
                  <stop offset="100%" stop-color="rgba(66, 165, 245, 0.01)" />
                </linearGradient>
              </defs>
              ${C}
              <path d="${x}" fill="url(#mjTempGrad)" />
              <path d="${E}" fill="none" stroke="#42a5f5" stroke-width="2.2" stroke-linecap="round" />
              ${k.map((A,I)=>`
                    <circle
                      data-hour-dot-idx="${I}"
                      cx="${A.x.toFixed(1)}"
                      cy="${A.y.toFixed(1)}"
                      r="${I===T?"4.4":"2.4"}"
                      fill="${I===T?"#42a5f5":"var(--ha-card-background, var(--card-background-color))"}"
                      stroke="#42a5f5"
                      stroke-width="2"
                    />
                  `).join("")}
            </svg>
            <div class="hourly-strip">
              ${l.map((A,I)=>{let N=new Date(A.datetime),D=I===0?G("weather.now",a):Rt(N,s),R=ga[A.condition]||"mdi:weather-cloudy",P=Number(A.precipitation||0),B=Number(A.precipitation_probability||0),X=P>=.1?`${P.toFixed(1)} ${n}`:B>=40?`${Math.round(B)}%`:"";return`
                    <button
                      type="button"
                      class="hour-pill ${I===T?"selected":""}"
                      data-hour-idx="${I}"
                      data-hour-meta="${U(S(A))}"
                    >
                      <span class="hour-time">${U(D)}</span>
                      <ha-icon class="hour-icon" icon="${R}"></ha-icon>
                      <span class="hour-temp">${U(qt(A.temperature,t))}</span>
                      <span class="hour-precip">${U(X)}</span>
                    </button>
                  `}).join("")}
            </div>
          </div>
        </div>
      </ha-card>
    `}_buildDailySection(e,t,n,r,a,o){if(e.length===0)return"";let s=e.slice(0,7),l=s.map(m=>Number(m.templow??m.temperature)).filter(m=>!Number.isNaN(m)),c=s.map(m=>Number(m.temperature)).filter(m=>!Number.isNaN(m)),d=l.length?Math.min(...l):0,u=c.length?Math.max(...c):15,h=Math.max(1,u-d),p=o==="da"?"da-DK":"en-GB",g=s.map((m,f)=>{let b=new Date(m.datetime),_=f===0?G("weather.today",o):b.toLocaleDateString(p,{weekday:"short"});_=_.charAt(0).toUpperCase()+_.slice(1).replace(/\.$/,"");let y=ga[m.condition]||"mdi:weather-cloudy",v=G(`cond.${m.condition||""}`,o),w=Number(m.temperature),k=Number(m.templow??m.temperature),E=Math.max(0,Math.min(100,(k-d)/h*100)),x=Math.max(E+6,Math.min(100,(w-d)/h*100)),C=Math.max(6,x-E),S=_a(k,n),T=_a(w,n),L=Number(m.precipitation||0),A=Number(m.precipitation_probability||0),I=L>=.1?`${L.toFixed(1)} ${r}`:A>=40?`${Math.round(A)}%`:"",N="";f===0&&!Number.isNaN(t)&&(N=`<span class="range-now-dot" style="left:${Math.max(E,Math.min(x,(t-d)/h*100)).toFixed(1)}%;"></span>`);let D=[`<span class="daily-detail-chip"><ha-icon icon="${y}"></ha-icon><span>${U(v)}</span></span>`];if(L>=.1||A>=15){let P=[];L>=.1&&P.push(`${L.toFixed(1)} ${r}`),A>=15&&P.push(G("scale.rain_chance",o,{percent:Math.round(A)})),D.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-rainy"></ha-icon><span>${U(P.join(" \xB7 "))}</span></span>`)}if(m.wind_speed!=null){let P=m.wind_bearing!=null?` ${zn(m.wind_bearing,o)}`:"";D.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-windy"></ha-icon><span>${U(`${Number(m.wind_speed).toFixed(1)} ${a}${P}`)}</span></span>`)}m.humidity!=null&&D.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:water-percent"></ha-icon><span>${Math.round(Number(m.humidity))}%</span></span>`);let R=this._expandedDayIndex===f;return`
          <div class="daily-item ${R?"expanded":""}" data-day-item="${f}">
            <button type="button" class="daily-row" data-day-idx="${f}" aria-expanded="${R?"true":"false"}">
              <span class="daily-day">${U(_)}</span>
              <div class="daily-icon-col">
                <ha-icon icon="${y}"></ha-icon>
                <span class="daily-precip">${U(I)}</span>
              </div>
              <span class="daily-low">${U(qt(k,n))}</span>
              <div class="daily-range-track">
                <div
                  class="daily-range-fill"
                  style="left:${E.toFixed(1)}%;width:${C.toFixed(1)}%;background:linear-gradient(90deg, ${S} 0%, ${T} 100%);"
                ></div>
                ${N}
              </div>
              <span class="daily-high">${U(qt(w,n))}</span>
              <ha-icon class="daily-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
            <div class="daily-details">${D.join("")}</div>
          </div>
        `}).join("");return`
      <ha-card class="section-card">
        <div class="card-header">
          <ha-icon icon="mdi:calendar-week"></ha-icon>
          <span>${U(G("weather.daily",o))}</span>
        </div>
        <div class="daily-list">${g}</div>
      </ha-card>
    `}_buildSunCard(e,t,n,r=null){if(!e)return"";let a=e.polarState==="midnight_sun"?G("sun.midnight_sun",t):e.polarState==="polar_night"?G("sun.polar_night",t):e.minutesToTransition!==null?e.isAboveHorizon?G("sun.until_sunset",t,{duration:fa(e.minutesToTransition,t)}):G("sun.until_sunrise",t,{duration:fa(e.minutesToTransition,t)}):e.isAboveHorizon?G("sun.above_horizon",t):G("sun.below_horizon",t),o=mu(new Date,r,t),s=e.daylightMinutes!==null?fa(e.daylightMinutes,t):"--",l=n?`
        <div class="astro-foot-row">
          <span>${U(G("sun.daylight",t))}: <strong>${U(s)}</strong></span>
          ${e.elevation!==null?`<span>${e.elevation.toFixed(1)}\xB0</span>`:""}
        </div>
      `:`
        <div class="sun-schedule">
          <div class="sun-step">
            <span class="sun-step-label">${U(G("sun.dawn",t))}</span>
            <span class="sun-step-time">${U(Rt(e.nextDawn,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${U(G("sun.sunrise",t))}</span>
            <span class="sun-step-time">${U(Rt(e.todayRise||e.nextRising,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${U(G("sun.noon",t))}</span>
            <span class="sun-step-time">${U(Rt(e.nextNoon,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${U(G("sun.sunset",t))}</span>
            <span class="sun-step-time">${U(Rt(e.todaySet||e.nextSetting,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${U(G("sun.dusk",t))}</span>
            <span class="sun-step-time">${U(Rt(e.nextDusk,r))}</span>
          </div>
        </div>
        <div class="astro-foot-row">
          <span>${U(G("sun.daylight",t))}: <strong>${U(s)}</strong></span>
          ${e.elevation!==null?`<span>${U(G("sun.elevation",t))}: <strong>${e.elevation.toFixed(1)}\xB0</strong></span>`:""}
          ${e.azimuth!==null?`<span>${U(G("sun.azimuth",t))}: <strong>${Math.round(e.azimuth)}\xB0 ${U(zn(e.azimuth,t))}</strong></span>`:""}
        </div>
      `,c=!!e.entityId,d=o?`${G("sun.title",t)} \xB7 ${o}`:G("sun.title",t);return`
      <ha-card
        class="section-card astro-card ${c?"clickable":""}"
        ${c?`data-more-info="${U(e.entityId)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:weather-sunny" style="color:#ffb300;"></ha-icon>
            <span>${U(d)}</span>
          </div>
          <span class="header-meta">${U(a)}</span>
        </div>
        ${$u(e,n,r)}
        ${l}
      </ha-card>
    `}_buildMoonCard(e,t,n,r){let a=new Date,o=ls(e),s=wu(a),l=o?e?.states?.[o]?.state:null,c=l&&Vn.en[`moon.phase.${l}`]?l:s.computedPhaseKey,d=G(`moon.phase.${c}`,n),u=t?.timezone||null,h=t?.latitude!=null&&Number(t.latitude)<0,p=rs(s.nextFullMoon,a,n,u),g=rs(s.nextNewMoon,a,n,u),m=n==="da"?s.ageDays.toFixed(1).replace(".",","):s.ageDays.toFixed(1);return`
      <ha-card
        class="section-card astro-card ${o?"clickable":""}"
        ${o?`data-more-info="${U(o)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:moon-waning-crescent" style="color:#f3d98b;"></ha-icon>
            <span>${U(G("moon.title",n))}</span>
          </div>
          <span class="header-meta">${U(G("moon.illumination",n,{percent:s.illuminationPercent}))}</span>
        </div>
        <div class="moon-main">
          ${xu(s.phaseFraction,r?46:56,h)}
          <div class="moon-info">
            <div class="moon-phase-name">${U(d)}</div>
            <div class="moon-age">${U(G("moon.age",n,{days:m}))}</div>
          </div>
        </div>
        <div class="moon-events ${r?"compact":""}">
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-full" style="color:#f3d98b;"></ha-icon>
              <span>${U(G("moon.next_full",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${U(p.dateTime)}</strong>
              <span class="moon-rel">${U(p.relative)}</span>
            </span>
          </div>
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-new" style="color:var(--secondary-text-color);"></ha-icon>
              <span>${U(G("moon.next_new",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${U(g.dateTime)}</strong>
              <span class="moon-rel">${U(g.relative)}</span>
            </span>
          </div>
        </div>
      </ha-card>
    `}_buildLocationSwitcherHtml(e,t,n){return!Array.isArray(e)||e.length<=1?"":`
      <div class="location-switcher-scroll" id="location-switcher-scroll" role="tablist">
        <div class="location-switcher-strip">${e.map(a=>{let o=a.entityId===t,s=a.isCurrentUserDynamic&&!a.configName?G("weather.my_location",n):a.name,l=a.highestAlertRank>=2,c=l?Ki(a.highestAlertLevel):null;return`
          <button
            type="button"
            class="loc-chip ${o?"selected":""}"
            data-location-entity="${U(a.entityId)}"
            aria-pressed="${o?"true":"false"}"
          >
            ${a.isCurrentUserDynamic?'<ha-icon class="loc-chip-icon" icon="mdi:crosshairs-gps"></ha-icon>':""}
            <span class="loc-chip-label">${U(s)}</span>
            ${l&&c?`<span class="loc-alert-dot" style="background:${c.fg};" aria-hidden="true"></span>`:""}
          </button>
        `}).join("")}</div>
      </div>
    `}_buildAlertsHtml(e,t){return!Array.isArray(e)||e.length===0?"":`
      <div class="alerts-stack">
        ${e.map((n,r)=>{let a=String(n.id||`${n.entityId}:${r}`),o=Ki(n.level),s=En(n.type,n.level),l=G(`weather.alert_level_${n.level}`,t),c=Au(n.onset,n.expires,t),d=!!(n.description||n.impacts||n.instruction),u=this._expandedAlertIds.has(a),h=[l,c].filter(Boolean).join(" \xB7 ");return d?`
              <ha-card
                class="alert-banner expandable ${u?"expanded":""}"
                data-alert-card="${U(a)}"
                style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
              >
                <button
                  type="button"
                  class="alert-toggle-btn"
                  data-alert-toggle="${U(a)}"
                  aria-expanded="${u?"true":"false"}"
                >
                  <div class="alert-icon"><ha-icon icon="${U(s)}"></ha-icon></div>
                  <div class="alert-body">
                    <div class="alert-meta">${U(h)}</div>
                    <div class="alert-title">${U(n.headline||n.event)}</div>
                    ${n.description?`<div class="alert-preview">${U(n.description)}</div>`:""}
                  </div>
                  <ha-icon class="alert-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
                <div class="alert-expanded-body">
                  ${n.description?`<p class="alert-paragraph">${U(n.description)}</p>`:""}
                  ${n.impacts?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${U(G("weather.alert_impacts",t))}</div>
                          <p class="alert-paragraph">${U(n.impacts)}</p>
                        </div>
                      `:""}
                  ${n.instruction?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${U(G("weather.alert_instruction",t))}</div>
                          <p class="alert-paragraph">${U(n.instruction)}</p>
                        </div>
                      `:""}
                  <div class="alert-footer-actions">
                    <button
                      type="button"
                      class="alert-more-btn"
                      data-more-info="${U(n.entityId)}"
                    >
                      <ha-icon icon="mdi:information-outline"></ha-icon>
                      <span>${U(G("weather.alert_details",t))}</span>
                    </button>
                  </div>
                </div>
              </ha-card>
            `:`
                <ha-card
                  class="alert-banner clickable"
                  data-more-info="${U(n.entityId)}"
                  tabindex="0"
                  role="button"
                  style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
                >
                  <div class="alert-main-row">
                    <div class="alert-icon"><ha-icon icon="${U(s)}"></ha-icon></div>
                    <div class="alert-body">
                      <div class="alert-meta">${U(h)}</div>
                      <div class="alert-title">${U(n.headline||n.event)}</div>
                    </div>
                  </div>
                </ha-card>
              `}).join("")}
      </div>
    `}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=hu(this._config,this._hass),{locations:n,activeLocation:r}=this._resolveLocationsModel(),a=r?.entityId||null,o=a?this._hass.states?.[a]:null;if(this.isConnected&&!document.hidden){let K=Mi(this._hass,this._config);K.warnings.length>0&&Zt("weather_alerts",$i(K))}if(!o||!r){this.shadowRoot.innerHTML=`
        <ha-card style="padding:20px;text-align:center;color:var(--secondary-text-color);">
          ${U(G("weather.empty",t))}
        </ha-card>
      `;return}let s=this._config.mode==="compact",l=o.attributes||{},c=String(o.state||"cloudy"),d=Number(l.temperature),u=l.temperature_unit||"\xB0C",h=l.wind_speed_unit||"km/h",p=l.precipitation_unit||"mm",g=l.pressure_unit||"hPa",m=l.visibility_unit||"km",f=r.timezone||null,b=Tu(this._hass,r),_=ls(this._hass),y=_?this._hass.states?.[_]?.state:"",v=r.includeOutdoorSensors?Mu(this._hass,this._config):[],w=r.activeAlerts||[],k=Eo(this._hass,r),E=null;if(l.uv_index!=null&&!Number.isNaN(Number(l.uv_index)))E=Number(l.uv_index);else if(r.uvEntityId&&this._hass.states?.[r.uvEntityId]){let K=this._hass.states[r.uvEntityId].state,te=Number(K);K!=="unavailable"&&K!=="unknown"&&K!==""&&!Number.isNaN(te)&&Number.isFinite(te)&&(E=te)}let x=b?`${b.isComputed?"C":"E"}:${b.polarState}:${b.isAboveHorizon?1:0}:${b.elevation!=null?Math.round(b.elevation*2):""}:${b.minutesToTransition??""}`:"none",C=r.latitude!=null&&r.longitude!=null?`${r.latitude.toFixed(3)},${r.longitude.toFixed(3)}`:"",S=[t,this._config.mode,a,k,C,f||"",n.map(K=>`${K.entityId}:${K.name}:${K.highestAlertLevel}`).join(","),c,l.temperature,l.humidity,l.wind_speed,l.wind_bearing,l.pressure,l.cloud_coverage,E,x,y,this._hourlyForecast.length,this._dailyForecast.length,this._forecastLoading?1:0,v.map(K=>`${K.entityId}:${K.value}`).join(","),w.map(K=>`${K.id}:${K.level}:${K.headline}:${K.expires||""}`).join(",")].join("|");if(!e&&S===this._lastSignature)return;this._lastSignature=S;let T=this.shadowRoot.getElementById("hourly-scroll")?.scrollLeft||0,L=this.shadowRoot.getElementById("location-switcher-scroll")?.scrollLeft||0;this._cleanupOverflowObservers();let A=ns[c]||ns.partlycloudy,I=ga[c]||"mdi:weather-partly-cloudy",N=G(`cond.${c}`,t),D=l.apparent_temperature!=null?Number(l.apparent_temperature):u==="\xB0C"?vu(d,Number(l.wind_speed),h,Number(l.humidity)):null,R=D!==null&&!Number.isNaN(D)&&Math.abs(D-d)>=.8,P=this._dailyForecast[0]||null,B=P?.temperature!=null?qt(P.temperature,u):"",X=P?.templow!=null?qt(P.templow,u):"",J=P?.precipitation!=null&&Number(P.precipitation)>0?`${Number(P.precipitation).toFixed(1)} ${p}`:"",F=l.wind_bearing!=null?Number(l.wind_bearing):null,ee=F!==null?zn(F,t):"",j=l.wind_speed!=null?`${Number(l.wind_speed).toFixed(1)} ${h}${ee?` \xB7 ${ee}`:""}`:"",z=s?`
        <div class="hero-pills">
          ${j?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-windy"></ha-icon>
                  <span>${U(j)}</span>
                </span>
              `:""}
          ${l.humidity!=null?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:water-percent"></ha-icon>
                  <span>${Math.round(Number(l.humidity))}%</span>
                </span>
              `:""}
          ${J?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-rainy"></ha-icon>
                  <span>${U(J)}</span>
                </span>
              `:l.pressure!=null?`
                  <span class="hero-pill">
                    <ha-icon icon="mdi:gauge"></ha-icon>
                    <span>${Math.round(Number(l.pressure))} ${U(g)}</span>
                  </span>
                `:""}
        </div>
      `:"",Y=k?`
        <div class="hero-location">
          <ha-icon icon="${r.isCurrentUserDynamic?"mdi:crosshairs-gps":"mdi:map-marker-outline"}"></ha-icon>
          <span>${U(k)}</span>
        </div>
      `:"",ae=`
      <ha-card
        class="hero-card clickable"
        data-more-info="${U(a)}"
        tabindex="0"
        role="button"
        style="--hero-fg:${A.fg};--hero-tint:${A.tint};--hero-border:${A.border};"
      >
        <div class="hero-top">
          <div class="hero-icon-box">
            <ha-icon icon="${I}"></ha-icon>
          </div>
          <div class="hero-temp-block">
            <div class="hero-temp">${U(qt(d,u,1))}</div>
            <div class="hero-cond">${U(N)}</div>
            ${Y}
          </div>
          <div class="hero-right">
            ${B&&X?`<div class="hero-hl">${U(G("weather.high_low",t,{high:B,low:X}))}</div>`:""}
            ${R?`<div class="hero-feels">${U(G("weather.feels_like",t,{temp:qt(D,u)}))}</div>`:""}
          </div>
        </div>
        ${z}
      </ha-card>
    `,pe="";if(!s){let K=ne=>v.find(Oe=>Oe.deviceClass===ne)?.entityId||a,te=[];if(l.wind_speed!=null){let ne=F!==null?(F+180)%360:0,Oe=fu(l.wind_speed,h,t),$e=[ee?`${ee} \xB7 ${Oe}`:Oe,l.wind_gust_speed!=null?G("weather.gust",t,{value:`${Number(l.wind_gust_speed).toFixed(1)} ${h}`}):""].filter(Boolean);te.push({label:G("weather.wind",t),value:`${Number(l.wind_speed).toFixed(1)} ${h}`,sub:$e.join(" \xB7 "),icon:F!==null?"mdi:navigation":"mdi:weather-windy",iconRotate:F!==null?ne:null,color:"#26a69a",targetEntityId:K("wind_speed")})}if(l.humidity!=null&&te.push({label:G("weather.humidity",t),value:`${Math.round(Number(l.humidity))}%`,sub:l.dew_point!=null?G("weather.dew_point",t,{value:qt(l.dew_point,u,1)}):"",icon:"mdi:water-percent",color:"#29b6f6",targetEntityId:K("humidity")}),l.pressure!=null&&te.push({label:G("weather.pressure",t),value:`${Math.round(Number(l.pressure))} ${g}`,sub:bu(l.pressure,g,t),icon:"mdi:gauge",color:"#7e57c2",targetEntityId:K("atmospheric_pressure")}),l.cloud_coverage!=null&&te.push({label:G("weather.clouds",t),value:`${Math.round(Number(l.cloud_coverage))}%`,sub:yu(l.cloud_coverage,t),icon:"mdi:cloud-outline",color:"#90a4ae",targetEntityId:a}),E!=null){let ne=_u(E,t);te.push({label:G("weather.uv",t),value:E.toFixed(1),sub:ne.label,icon:"mdi:sun-wireless-outline",color:ne.color,targetEntityId:r.uvEntityId||K("uv_index")||a})}l.visibility!=null&&te.push({label:G("weather.visibility",t),value:`${Number(l.visibility).toFixed(1)} ${m}`,sub:"",icon:"mdi:eye-outline",color:"#42a5f5",targetEntityId:a}),R&&te.push({label:G("weather.feels_like_label",t),value:qt(D,u,1),sub:"",icon:"mdi:thermometer",color:_a(D,u),targetEntityId:a}),J&&te.push({label:G("weather.precipitation",t),value:J,sub:G("weather.today",t),icon:"mdi:weather-rainy",color:"#29b6f6",targetEntityId:K("precipitation")}),te.length>0&&(pe=`
          <div class="metrics-grid">
            ${te.map(ne=>`
                  <ha-card
                    class="metric-tile clickable"
                    data-more-info="${U(ne.targetEntityId||a)}"
                    tabindex="0"
                    role="button"
                  >
                    <div class="metric-icon" style="color:${ne.color};background:color-mix(in srgb, ${ne.color} 16%, transparent);">
                      <ha-icon icon="${ne.icon}" ${ne.iconRotate!==null&&ne.iconRotate!==void 0?`style="transform:rotate(${ne.iconRotate}deg);"`:""}></ha-icon>
                    </div>
                    <div class="metric-body">
                      <div class="metric-label">${U(ne.label)}</div>
                      <div class="metric-value">${U(ne.value)}</div>
                      ${ne.sub?`<div class="metric-sub">${U(ne.sub)}</div>`:""}
                    </div>
                  </ha-card>
                `).join("")}
          </div>
        `)}let ye=this._buildLocationSwitcherHtml(n,a,t),ve=this._buildAlertsHtml(w,t),xe=!s&&v.length>0?`
          <ha-card class="section-card">
            <div class="card-header">
              <ha-icon icon="mdi:thermometer-lines"></ha-icon>
              <span>${U(G("weather.measured_outside",t))}</span>
            </div>
            <div class="outdoor-list">
              ${v.map(K=>`
                    <button type="button" class="outdoor-row" data-more-info="${U(K.entityId)}">
                      <span class="outdoor-name">${U(K.name)}</span>
                      <span class="outdoor-val">${U(K.value)}</span>
                    </button>
                  `).join("")}
            </div>
          </ha-card>
        `:"",q=this._buildHourlySection(this._hourlyForecast,u,p,h,t,s,f),ge=s?"":this._buildDailySection(this._dailyForecast,d,u,p,h,t),fe=this._buildSunCard(b,t,s,f),Se=this._buildMoonCard(this._hass,r,t,s),le=s?`
        <div class="weather-stack compact">
          ${ye}
          ${ve}
          <div class="compact-top-grid">
            ${ae}
            ${q}
          </div>
          <div class="astro-pair ${fe?"":"single"}">
            ${fe}
            ${Se}
          </div>
        </div>
      `:`
        <div class="weather-full-root">
          ${ye}
          ${ve}
          <div class="weather-columns">
            <div class="weather-col">
              ${ae}
              ${pe}
              ${xe}
              ${fe}
              ${Se}
            </div>
            <div class="weather-col">
              ${q}
              ${ge}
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
      <div class="weather-root">${le}</div>
    `;let M=this.shadowRoot.getElementById("location-switcher-scroll");M&&(L>0&&window.requestAnimationFrame(()=>{M.scrollLeft=L}),this._bindHorizontalOverflowFade(M)),this.shadowRoot.querySelectorAll("[data-location-entity]").forEach(K=>{K.addEventListener("click",()=>{let te=K.getAttribute("data-location-entity");!te||te===a||(tn("selection"),this._selectedEntityId=te,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._hourlyForecast=[],this._dailyForecast=[],this._lastSignature="",this._config.mode==="compact"&&kn(te,{targetMode:"full",ttlMs:6e4}),this._ensureForecasts(),this._render(!1))})}),this.shadowRoot.querySelectorAll("[data-alert-toggle]").forEach(K=>{K.addEventListener("click",()=>{let te=K.getAttribute("data-alert-toggle");if(!te)return;tn("selection");let ne=!this._expandedAlertIds.has(te);ne?this._expandedAlertIds.add(te):this._expandedAlertIds.delete(te),K.closest("[data-alert-card]")?.classList.toggle("expanded",ne),K.setAttribute("aria-expanded",ne?"true":"false")})});let W=this.shadowRoot.getElementById("hourly-scroll");W&&(T>0&&window.requestAnimationFrame(()=>{W.scrollLeft=T}),this._bindHorizontalOverflowFade(W));let Z=this.shadowRoot.querySelectorAll("[data-hour-idx]"),Q=this.shadowRoot.querySelectorAll("[data-hour-dot-idx]"),ce=this.shadowRoot.getElementById("hourly-meta");Z.forEach(K=>{K.addEventListener("click",()=>{let te=Number(K.getAttribute("data-hour-idx"));Number.isNaN(te)||te===this._selectedHourIndex||(tn("selection"),this._selectedHourIndex=te,Z.forEach(ne=>{ne.classList.toggle("selected",Number(ne.getAttribute("data-hour-idx"))===te)}),Q.forEach(ne=>{let Oe=Number(ne.getAttribute("data-hour-dot-idx"))===te;ne.setAttribute("r",Oe?"4.4":"2.4"),ne.setAttribute("fill",Oe?"#42a5f5":"var(--ha-card-background, var(--card-background-color))")}),ce&&(ce.textContent=K.getAttribute("data-hour-meta")||""))})});let me=this.shadowRoot.querySelectorAll("[data-day-item]");this.shadowRoot.querySelectorAll("[data-day-idx]").forEach(K=>{K.addEventListener("click",()=>{let te=Number(K.getAttribute("data-day-idx"));Number.isNaN(te)||(tn("selection"),this._expandedDayIndex=this._expandedDayIndex===te?null:te,me.forEach(ne=>{let Oe=Number(ne.getAttribute("data-day-item"))===this._expandedDayIndex;ne.classList.toggle("expanded",Oe),ne.querySelector("[data-day-idx]")?.setAttribute("aria-expanded",Oe?"true":"false")}))})}),this.shadowRoot.querySelectorAll("[data-more-info]").forEach(K=>{let te=K.getAttribute("data-more-info");te&&(K.addEventListener("click",()=>this._openMoreInfo(te)),K.addEventListener("keydown",ne=>{(ne.key==="Enter"||ne.key===" ")&&(ne.preventDefault(),this._openMoreInfo(te))}))})}};customElements.get("mj-weather-card")||customElements.define("mj-weather-card",ba);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-weather-card")||window.customCards.push({type:"mj-weather-card",name:"MJ Weather",description:"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases."});var Lu={dashboard_path:null,title:null,language:null,navigation:{use_navbar:!0,use_popups:!0,show_media_player:!0,media_require_area:!1,desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0},home:{house_mode_entity:null,quick_scenes:[],quick_launcher:[],preheat_temp_threshold:5,preheat_morning_start:"05:30",preheat_morning_end:"09:30",preheat_calendar_window_minutes:90,ev_low_battery_threshold:35,air_quality_pm25_threshold:25,air_quality_co2_threshold:1e3,high_humidity_threshold:72,show_attention_section:!0},lighting:{all_lights_entity:null,priority_labels:[]},weather:{entity:null,locations:[],outdoor_entities:[],outdoor_area_ids:[],home_alert_min_level:"yellow"},energy:{price_entity:null,price_level_entity:null,remaining_lowest_entity:null,today_lowest_entity:null,today_highest_entity:null,tomorrow_lowest_entity:null,tomorrow_highest_entity:null,cheapest_window_entity:null,in_cheapest_window_entity:null,threshold_entities:[],related_entities:[],chart_card:null},vehicles:{label:"vehicle",items:[]},rooms:{floor_order:[],show_device_shortcut:!0},system:{low_battery_threshold:20,show_repairs:!0,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[]},exclusions:{floors:[],areas:[],devices:[],entities:[],labels:[]}};function cs(i,e){let t={...i};if(!e||typeof e!="object"||Array.isArray(e))return t;for(let[n,r]of Object.entries(e)){if(r===void 0)continue;let a=t[n],o=a!==null&&typeof a=="object"&&!Array.isArray(a)&&r!==null&&typeof r=="object"&&!Array.isArray(r);t[n]=o?cs(a,r):r}return t}function Xe(i){let e=i&&typeof i.options=="object"&&i.options!==null?i.options:i||{},t=cs(Lu,e),n="";if(!t.dashboard_path&&typeof window<"u"&&window.location?.pathname){let a=window.location.pathname.split("/").filter(Boolean)[0]||"";a&&!["config","profile","developer-tools","auth"].includes(a)&&(n=a)}let r=String(t.dashboard_path||n||"lovelace").replace(/^\/+|\/+$/g,"");return t.dashboard_path=r||"lovelace",t}var ms="mj_home_scroll:";var va=new Map,ds=!1,us=window.location.pathname,qn=null,ya=null;function hs(i){return/\/(room_|vehicle_|system_)/.test(String(i||""))}function Iu(i,e,t){return t?!0:!i||i===e?!1:!!(hs(i)&&!hs(e)||/\/(lights|climate|media|security|sensors|calendar|weather|automations|system)$/.test(i)&&/\/more$/.test(e))}function gs(){let i=[],e=document.querySelector("home-assistant");if(!e)return i;let t=[{node:e,depth:0}],n=new Set;for(;t.length>0;){let{node:r,depth:a}=t.shift();if(!r||n.has(r)||a>7)continue;n.add(r);let o=r.shadowRoot;if(o){let s=o.querySelector("#view, hui-view-container");s&&i.push(s);let l=o.querySelectorAll("home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root, hui-view-container");for(let c of l)t.push({node:c,depth:a+1})}if(r.children)for(let s of r.children){let l=s.tagName;(l==="HA-PANEL-LOVELACE"||l==="PARTIAL-PANEL-RESOLVER"||l==="HUI-ROOT"||l==="HUI-VIEW-CONTAINER")&&t.push({node:s,depth:a+1})}}return i}function Nu(){let i=Math.max(window.scrollY||0,document.documentElement?.scrollTop||0,document.body?.scrollTop||0);for(let e of gs())typeof e.scrollTop=="number"&&e.scrollTop>i&&(i=e.scrollTop);return Math.round(i)}function Ru(i){let e=!1,t=gs();for(let a of t){let o=(a.scrollHeight||0)-(a.clientHeight||0);if(o>20){let s=Math.min(i,o);a.scrollTop=s,o>=i-8&&Math.abs(a.scrollTop-s)<=6&&(e=!0)}}let r=((document.scrollingElement||document.documentElement)?.scrollHeight||0)-window.innerHeight;if(r>20){let a=Math.min(i,r);window.scrollTo({top:a,behavior:"instant"}),r>=i-8&&Math.abs((window.scrollY||0)-a)<=6&&(e=!0)}return e}function ps(i=window.location.pathname){if(!i)return;let e=Nu();va.set(i,e);try{window.sessionStorage?.setItem(`${ms}${i}`,String(e))}catch{}}function Pu(i){if(va.has(i))return va.get(i);try{let e=window.sessionStorage?.getItem(`${ms}${i}`);if(e!=null){let t=Number(e);if(!Number.isNaN(t)&&t>0)return t}}catch{}return 0}function Du(i){qn&&(qn(),qn=null);let e=Pu(i);if(!e||e<10)return;let t=!1,n=Date.now(),r=null,a=null,o=()=>{t=!0,r!==null&&(window.cancelAnimationFrame(r),r=null),a!==null&&(window.clearTimeout(a),a=null),window.removeEventListener("touchstart",o,{capture:!0}),window.removeEventListener("wheel",o,{capture:!0})};window.addEventListener("touchstart",o,{passive:!0,capture:!0}),window.addEventListener("wheel",o,{passive:!0,capture:!0}),qn=o;let s=()=>{if(t||window.location.pathname!==i){o();return}let l=Ru(e),c=Date.now()-n;if(l&&c>180){o();return}if(c>=1e3){o();return}a=window.setTimeout(()=>{r=window.requestAnimationFrame(s)},45)};r=window.requestAnimationFrame(s)}function fs(){if(ds)return;ds=!0,window.__mjHomeSaveScroll=()=>ps(window.location.pathname);let i=()=>{ya===null&&(ya=window.setTimeout(()=>{ya=null,ps(window.location.pathname)},100))};window.addEventListener("scroll",t=>{let n=t?.target;n&&n!==document&&n!==window&&n!==document.documentElement&&n.id!=="view"&&n.tagName!=="HUI-VIEW-CONTAINER"||i()},{passive:!0,capture:!0});let e=t=>{let n=window.location.pathname,r=us;n!==r&&(us=n,Iu(r,n,t)&&Du(n))};window.addEventListener("popstate",()=>e(!0)),window.addEventListener("location-changed",()=>e(!1))}var Un={en:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalist, registry-driven dynamic dashboard with responsive navigation and popups.","views.home":"Home","views.rooms":"Rooms","views.energy":"Energy","views.vehicles":"Vehicles","views.more":"More","views.climate":"Climate","views.lights":"Lights","views.media":"Media","views.security":"Security","views.sensors":"Sensors","views.calendar":"Calendar","views.weather":"Weather","views.automations":"Automations","views.system":"System","views.devices":"Devices","views.batteries":"Batteries","views.updates":"Updates","views.unavailable":"Unavailable","views.repairs":"Repairs","sections.electricity_prices":"Electricity prices","sections.active_now":"Active now","sections.active_lights":"Active lights","sections.playing_now":"Playing now","sections.home_overview":"Overview","sections.attention":"Attention","sections.floors":"Floors","sections.quick_scenes":"Quick scenes","sections.quick_launcher":"Quick actions","sections.house_mode":"House mode","sections.blinds":"Blinds","sections.cameras":"Cameras","sections.preheat_vehicles":"Preheat vehicle","home.indoor_climate":"Indoor climate","home.security_overview":"Security & cameras","home.calendar_overview":"Calendar","home.media_overview":"Media","lights.manage_active":"All lights","lights.unassigned":"Other lights","lights.scenes":"Scenes","lights.all_off":"All lights are off","lights.no_lights":"No lights found","energy.current_price":"Current price","energy.cheapest_window":"Cheapest window","energy.cheapest_window_now":"Cheapest window now","energy.lowest_remaining_today":"Lowest remaining today","energy.lowest_remaining_short":"Lowest left","energy.lowest_today":"Lowest today","energy.highest_today":"Highest today","energy.lowest_tomorrow":"Lowest tomorrow","energy.highest_tomorrow":"Highest tomorrow","energy.daily_highlights":"Daily highlights","energy.price_thresholds":"Price thresholds","energy.threshold_low":"Low threshold","energy.threshold_medium":"Medium threshold","energy.threshold_high":"High threshold","energy.managed_devices":"Related devices","energy.power_and_energy":"Power & energy","energy.open_full_view":"Full view","energy.high_price_alert":"High electricity price","energy.cheap_now_title":"Cheap electricity now","energy.cheap_now_subtitle":"Good time for appliances or charging","rooms.other_areas":"Other areas","rooms.no_areas":"No areas configured in Home Assistant","rooms.lights":"Lights","rooms.climate_and_comfort":"Climate & comfort","rooms.media":"Media","rooms.cameras_and_sensors":"Cameras & environment","rooms.environment":"Environment","rooms.switches_and_controls":"Controls","rooms.devices":"Devices","rooms.open_devices":"View all devices","rooms.devices_in_area":"Devices in {area}","rooms.no_entities":"No visible entities in this area","rooms.no_devices":"No devices assigned to this area","rooms.turn_off_area_lights":"All off","vehicles.fleet_map":"Fleet map","vehicles.battery_and_range":"Battery & range","vehicles.charging_control":"Charging control","vehicles.climate_and_comfort":"Climate & comfort","vehicles.security_and_access":"Security & access","vehicles.remote_and_tracking":"Remote & tracking","vehicles.remote_controls":"Remote controls","vehicles.location_and_tracking":"Location & tracking","vehicles.no_vehicles":"No vehicles configured or labeled","vehicles.charging_now":"Charging","climate.thermostats":"Thermostats","climate.blinds_and_covers":"Blinds & covers","climate.air_quality_and_fans":"Air quality & fans","climate.no_devices":"No climate devices found","media.by_area":"Media players","media.music_center":"Music","media.other_players":"TV & other players","media.unassigned":"Other media players","media.no_players":"No media players found","security.cameras":"Cameras","security.overview":"Security overview","security.locks":"Locks","security.doors_and_windows":"Doors & windows","security.doors_and_safety":"Doors, locks & safety","security.safety_and_motion":"Safety & motion","security.indoor_activity":"Indoor activity","security.all_secured":"All doors, locks & safety sensors are clear","security.all_quiet":"No active motion or presence right now","security.no_devices":"No security devices found","security.siren":"Siren","confirm.siren":"Trigger {name}?","confirm.open_all_blinds":"Open all blinds?","confirm.close_all_blinds":"Close all blinds?","confirm.preheat_vehicle":"Start preheating {name}?","calendar.schedule":"Schedule","calendar.todo_lists":"To-do lists","calendar.no_calendars":"No calendars or to-do lists found","system.overview":"System overview","system.health":"System health","system.attention_needed":"Needs attention","system.all_healthy":"All systems healthy","system.quick_access":"Maintenance & tools","system.devices_count":"{count} devices","system.low_batteries_count":"{count} low","system.updates_count":"{count} pending","system.unavailable_count":"{count} unavailable","system.short_batteries":"{count} low batteries","system.short_updates":"{count} updates","system.short_unavailable":"{count} unavailable","system.repairs_count":"{count} issues","system.all_good":"All clear","system.no_low_batteries":"All batteries are healthy","system.no_updates":"Everything is up to date","system.no_unavailable":"All entities are available","system.no_repairs":"No active repair issues","system.unassigned_devices":"Unassigned devices","system.open_settings":"Settings","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"Healthy","system.backup_attention":"Check backup","actions.turn_off_all":"All off","actions.pause_all":"Pause","actions.open_all":"Open all","actions.close_all":"Close all","actions.open_devices":"Devices","badges.lights_on":"Lights on","badges.media_playing":"Playing","badges.system_attention":"System","more.lights_summary":"{count} lights","more.climate_summary":"{count} climate controls","more.security_summary":"{count} cameras & sensors","more.sensors_summary":"{count} sensors","more.calendar_summary":"Schedule & to-do","more.weather_summary":"Forecast, sun & moon","more.automations_summary":"{count} automations","more.sections_title":"Explore"},da:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalistisk, registerdrevet dynamisk dashboard med responsiv navigation og popups.","views.home":"Hjem","views.rooms":"Rum","views.energy":"Energi","views.vehicles":"Biler","views.more":"Mere","views.climate":"Klima","views.lights":"Lys","views.media":"Medier","views.security":"Sikkerhed","views.sensors":"Sensorer","views.calendar":"Kalender","views.weather":"Vejr","views.automations":"Automatiseringer","views.system":"System","views.devices":"Enheder","views.batteries":"Batterier","views.updates":"Opdateringer","views.unavailable":"Utilg\xE6ngelige","views.repairs":"Reparationer","sections.electricity_prices":"Elpriser","sections.active_now":"Aktivt lige nu","sections.active_lights":"T\xE6ndte lys","sections.playing_now":"Spiller nu","sections.home_overview":"Overblik","sections.attention":"Opm\xE6rksomhed","sections.floors":"Etager","sections.quick_scenes":"Hurtige scener","sections.quick_launcher":"Hurtighandlinger","sections.house_mode":"Hustilstand","sections.blinds":"Gardiner","sections.cameras":"Kameraer","sections.preheat_vehicles":"Forvarm bil","home.indoor_climate":"Indeklima","home.security_overview":"Sikkerhed & kameraer","home.calendar_overview":"Kalender","home.media_overview":"Medier","lights.manage_active":"Alle lys","lights.unassigned":"\xD8vrige lys","lights.scenes":"Scener","lights.all_off":"Alt lys er slukket","lights.no_lights":"Ingen lys fundet","energy.current_price":"Aktuel pris","energy.cheapest_window":"Billigste vindue","energy.cheapest_window_now":"Billigste vindue nu","energy.lowest_remaining_today":"Laveste tilbage i dag","energy.lowest_remaining_short":"Billigst","energy.lowest_today":"Laveste i dag","energy.highest_today":"H\xF8jeste i dag","energy.lowest_tomorrow":"Laveste i morgen","energy.highest_tomorrow":"H\xF8jeste i morgen","energy.daily_highlights":"Dagens h\xF8jdepunkter","energy.price_thresholds":"Prisgr\xE6nser","energy.threshold_low":"Lav gr\xE6nse","energy.threshold_medium":"Mellem gr\xE6nse","energy.threshold_high":"H\xF8j gr\xE6nse","energy.managed_devices":"Tilknyttede enheder","energy.power_and_energy":"Str\xF8m & energi","energy.open_full_view":"Fuld oversigt","energy.high_price_alert":"H\xF8j elpris","energy.cheap_now_title":"Billig str\xF8m lige nu","energy.cheap_now_subtitle":"Godt tidspunkt til vask eller opladning","rooms.other_areas":"\xD8vrige omr\xE5der","rooms.no_areas":"Ingen omr\xE5der konfigureret i Home Assistant","rooms.lights":"Lys","rooms.climate_and_comfort":"Klima & komfort","rooms.media":"Medier","rooms.cameras_and_sensors":"Kameraer & milj\xF8","rooms.environment":"Milj\xF8","rooms.switches_and_controls":"Styring","rooms.devices":"Enheder","rooms.open_devices":"Vis alle enheder","rooms.devices_in_area":"Enheder i {area}","rooms.no_entities":"Ingen synlige entiteter i dette omr\xE5de","rooms.no_devices":"Ingen enheder tilknyttet dette omr\xE5de","rooms.turn_off_area_lights":"Sluk alt","vehicles.fleet_map":"Kort over biler","vehicles.battery_and_range":"Batteri & r\xE6kkevidde","vehicles.charging_control":"Opladning","vehicles.climate_and_comfort":"Klima & komfort","vehicles.security_and_access":"Sikkerhed & adgang","vehicles.remote_and_tracking":"Fjernstyring & sporing","vehicles.remote_controls":"Fjernstyring","vehicles.location_and_tracking":"Placering & sporing","vehicles.no_vehicles":"Ingen biler konfigureret eller m\xE6rket","vehicles.charging_now":"Lader","climate.thermostats":"Termostater","climate.blinds_and_covers":"Gardiner & afsk\xE6rmning","climate.air_quality_and_fans":"Luftkvalitet & bl\xE6sere","climate.no_devices":"Ingen klimaenheder fundet","media.by_area":"Medieafspillere","media.music_center":"Musik","media.other_players":"TV & \xF8vrige afspillere","media.unassigned":"\xD8vrige medieafspillere","media.no_players":"Ingen medieafspillere fundet","security.cameras":"Kameraer","security.overview":"Sikkerhedsoverblik","security.locks":"L\xE5se","security.doors_and_windows":"D\xF8re & vinduer","security.doors_and_safety":"D\xF8re, l\xE5se & sikkerhed","security.safety_and_motion":"Sikkerhed & bev\xE6gelse","security.indoor_activity":"Indend\xF8rs aktivitet","security.all_secured":"Alle d\xF8re, l\xE5se og sikkerhedssensorer er sikrede","security.all_quiet":"Ingen aktiv bev\xE6gelse eller tilstedev\xE6relse lige nu","security.no_devices":"Ingen sikkerhedsenheder fundet","security.siren":"Sirene","confirm.siren":"Udl\xF8s {name}?","confirm.open_all_blinds":"\xC5bn alle gardiner?","confirm.close_all_blinds":"Luk alle gardiner?","confirm.preheat_vehicle":"Start forvarmning af {name}?","calendar.schedule":"Kalender","calendar.todo_lists":"Opgavelister","calendar.no_calendars":"Ingen kalendere eller opgavelister fundet","system.overview":"Systemoversigt","system.health":"Systemstatus","system.attention_needed":"Kr\xE6ver opm\xE6rksomhed","system.all_healthy":"Alt k\xF8rer som det skal","system.quick_access":"Vedligeholdelse & v\xE6rkt\xF8jer","system.devices_count":"{count} enheder","system.low_batteries_count":"{count} lave","system.updates_count":"{count} tilg\xE6ngelige","system.unavailable_count":"{count} utilg\xE6ngelige","system.short_batteries":"{count} lave batterier","system.short_updates":"{count} opdateringer","system.short_unavailable":"{count} utilg\xE6ngelige","system.repairs_count":"{count} problemer","system.all_good":"Alt i orden","system.no_low_batteries":"Alle batterier har det godt","system.no_updates":"Alt er opdateret","system.no_unavailable":"Alle entiteter er tilg\xE6ngelige","system.no_repairs":"Ingen aktive reparationsproblemer","system.unassigned_devices":"Enheder uden omr\xE5de","system.open_settings":"Indstillinger","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"I orden","system.backup_attention":"Tjek backup","actions.turn_off_all":"Sluk alt","actions.pause_all":"Pause","actions.open_all":"\xC5bn alle","actions.close_all":"Luk alle","actions.open_devices":"Enheder","badges.lights_on":"T\xE6ndte lys","badges.media_playing":"Afspiller","badges.system_attention":"System","more.lights_summary":"{count} lys","more.climate_summary":"{count} klimaenheder","more.security_summary":"{count} kameraer & sensorer","more.sensors_summary":"{count} sensorer","more.calendar_summary":"Kalender & opgaver","more.weather_summary":"Prognose, sol & m\xE5ne","more.automations_summary":"{count} automatiseringer","more.sections_title":"Udforsk"}};function Me(i,e){let t=i?.language||i?.display_language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function $(i,e="en",t={}){let r=(Un[e]||Un.en||{})[i]??Un.en?.[i]??Un.da?.[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),()=>String(o));return r}var Ou=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","problem"]),ju=new Set(["motion","occupancy","presence","moisture","smoke","gas","carbon_monoxide","tamper","vibration","sound","problem"]),Hu=new Set(["door","window","garage_door","opening"]);function st(i){return Array.isArray(i)?new Set(i.map(e=>String(e))):new Set}function $t(i){return String(i||"").split(".")[0]}function Te(i,e){return i?.entities?.[e]||null}function Fu(i,e){return e&&i?.devices?.[e]||null}function pi(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=Fu(i,r);if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function on(i,e){for(let t of pi(i,e))if(t.area_id)return t.area_id;return null}function Ri(i,e){return pi(i,e).some(t=>t.disabled_by!=null)}function wa(i,e,t){return!t||t.size===0||!e?!1:t.has(e)?!0:pi(i,e).some(n=>t.has(n.id))}function xa(i,e){let t=[];for(let n of pi(i,e))Array.isArray(n.labels)&&t.push(...n.labels);return t}function dt(i,e){let t=Te(i,e);return t?.area_id?t.area_id:on(i,t?.device_id)}function _s(i,e,t=!1){let n=new Set,r=Te(i,e);if(Array.isArray(r?.labels)&&r.labels.forEach(a=>n.add(a)),t){for(let s of xa(i,r?.device_id))n.add(s);let a=dt(i,e),o=a?i?.areas?.[a]:null;Array.isArray(o?.labels)&&o.labels.forEach(s=>n.add(s))}return n}function kt(i,e){return i?.states?.[e]?.attributes?.friendly_name||e}function Ut(i){return i?.name_by_user||i?.name||i?.id||"Device"}var Bu=new Set(["temperature","humidity","illuminance","power","energy","carbon_dioxide","pm25","aqi"]),zu=new Set(["motion","occupancy","presence","door","window","garage_door","opening","moisture","smoke","carbon_monoxide","gas","tamper"]);function bs(i,e){if($t(e)!=="sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return Bu.has(t)}function ys(i,e){if($t(e)!=="binary_sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return zu.has(t)}function sn(i,e,t,n={}){let{allowDiagnostic:r=!1,allowConfig:a=!1,excludedVehicleEntitySet:o=null,ignoreAreaExclusions:s=!1}=n;if(!e||!i?.states?.[e])return!0;let l=Te(i,e);if(l?.hidden===!0||l?.hidden_by!=null||l?.disabled_by!=null||Ri(i,l?.device_id))return!0;let c=l?.entity_category;if(c==="diagnostic"&&!r||c==="config"&&!a||o&&o.has(e))return!0;let d=t?.exclusions||{};if(st(d.entities).has(e))return!0;let h=st(d.devices);if(wa(i,l?.device_id,h))return!0;if(!s){let g=dt(i,e),m=st(d.areas);if(g&&m.has(g))return!0;let f=g?i?.areas?.[g]?.floor_id:null,b=st(d.floors);if(f&&b.has(f))return!0}let p=st(d.labels);if(p.size>0){let g=_s(i,e,!0);for(let m of p)if(g.has(m))return!0}return!1}function Wt(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Vu(i,e){let t=st(e?.exclusions?.floors),n=Array.isArray(e?.rooms?.floor_order)?e.rooms.floor_order:[],r=Object.values(i?.floors||{}).filter(a=>a&&!t.has(a.floor_id));return n.length===0?r:[...r].sort((a,o)=>{let s=n.indexOf(a.floor_id),l=n.indexOf(o.floor_id);return s===-1&&l===-1?0:s===-1?1:l===-1?-1:s-l})}function ka(i,e){let t=st(e?.exclusions?.areas),n=st(e?.exclusions?.floors),r=st(e?.exclusions?.labels);return Object.values(i?.areas||{}).filter(a=>!(!a||t.has(a.area_id)||a.floor_id&&n.has(a.floor_id)||r.size>0&&Array.isArray(a.labels)&&a.labels.some(o=>r.has(o))))}function mi(i,e,t){let{floorGroups:n,unassignedAreas:r}=Sa(i,t),a=new Set;for(let d of n)for(let u of d.areas)a.add(u.area_id);for(let d of r)a.add(d.area_id);let o=new Map,s=[];for(let d of e){let u=dt(i,d);u&&a.has(u)?(o.has(u)||o.set(u,[]),o.get(u).push(d)):s.push(d)}let l=n.map(d=>({floor:d.floor,areaGroups:d.areas.map(u=>({area:u,entities:o.get(u.area_id)||[]})).filter(u=>u.entities.length>0)})).filter(d=>d.areaGroups.length>0),c=r.map(d=>({area:d,entities:o.get(d.area_id)||[]})).filter(d=>d.entities.length>0);return{floorSections:l,unassignedAreaGroups:c,unassignedEntities:s}}function Sa(i,e){let t=Vu(i,e),n=ka(i,e),r=new Set(t.map(s=>s.floor_id)),a=t.map(s=>({floor:s,areas:n.filter(l=>l.floor_id===s.floor_id)})).filter(s=>s.areas.length>0),o=n.filter(s=>!s.floor_id||!r.has(s.floor_id));return{floorGroups:a,unassignedAreas:o}}function ue(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>$t(r)===e&&!sn(i,r,t,n)).sort((r,a)=>kt(i,r).localeCompare(kt(i,a)))}function vs(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>dt(i,r)===e&&!sn(i,r,t,n)).sort((r,a)=>kt(i,r).localeCompare(kt(i,a)))}function ws(i,e){if(!e?.parent_device_id)return!1;let t=on(i,e.parent_device_id);return!e.area_id||e.area_id===t}function xs(i,e,t){let n=st(t?.exclusions?.devices),r=st(t?.exclusions?.labels);return Object.values(i?.devices||{}).filter(a=>!a||Ri(i,a.id)||ws(i,a)||wa(i,a.id,n)||r.size>0&&xa(i,a.id).some(l=>r.has(l))?!1:on(i,a.id)===e).sort((a,o)=>Ut(a).localeCompare(Ut(o)))}function Wn(i,e){let t=st(e?.exclusions?.devices),n=st(e?.exclusions?.labels),r=st(e?.exclusions?.areas),a=st(e?.exclusions?.floors);return Object.values(i?.devices||{}).filter(o=>{if(!o||Ri(i,o.id)||ws(i,o)||wa(i,o.id,t))return!1;if(r.size>0||a.size>0){let s=on(i,o.id);if(s){if(r.has(s))return!1;let l=i?.areas?.[s]?.floor_id;if(l&&a.has(l))return!1}}return!(n.size>0&&xa(i,o.id).some(l=>n.has(l)))}).sort((o,s)=>Ut(o).localeCompare(Ut(s)))}function Ea(i,e,t=[]){let n=Array.isArray(t)?t:[],r=n.length,a=o=>{let s=_s(i,o,!1);for(let l=0;l<n.length;l+=1)if(s.has(n[l]))return l;return r};return[...e].sort((o,s)=>{let l=a(o)-a(s);return l!==0?l:kt(i,o).localeCompare(kt(i,s))})}function Pt(i,e){let t=To(i,e);if(t)return t;let n=e?.weather?.entity;return n&&i?.states?.[n]?n:ue(i,"weather",e)[0]||null}function ks(i,e){return ue(i,"person",e)}function Pi(i,e,t=null){let n=e?.lighting?.all_lights_entity||null,r=ue(i,"light",e,{excludedVehicleEntitySet:t}).filter(a=>a!==n);return Ea(i,r,e?.lighting?.priority_labels)}function Kn(i,e,t=null){return ue(i,"media_player",e,{excludedVehicleEntitySet:t})}function Gn(i,e,t=null){return ue(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Ou.has(r)})}function Ss(i,e,t=null){return ue(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Hu.has(r)})}function Yn(i,e,t=null){return ue(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return ju.has(r)})}function Xn(i,e,t=null){let n=Number(e?.system?.low_battery_threshold??20),r=yt(e,t),a=vt(i,r),o=_t(r),s=Date.now(),l=Object.keys(i?.states||{}),c=[],d=[],u=[],h=[],p=[];for(let m of l){if(sn(i,m,e,{allowDiagnostic:!0}))continue;let f=$t(m),b=i.states[m],_=b?.state,y=b?.attributes?.device_class;if(_==="unavailable"){let v=i?.entities?.[m]||null,w=pi(i,v?.device_id);!wt(m,v,b,w,a)&&bt(b,o,s).isEligible&&p.push(m)}if(f==="sensor"&&y==="battery"){c.push(m);let v=String(_??"").trim(),w=v!==""?Number(v):Number.NaN;!Number.isNaN(w)&&w<=n&&d.push(m)}f==="binary_sensor"&&y==="battery"&&(c.push(m),_==="on"&&d.push(m)),f==="update"&&(u.push(m),_==="on"&&h.push(m))}let g=m=>m.sort((f,b)=>kt(i,f).localeCompare(kt(i,b)));return{batteryEntities:g(c),lowBatteryEntities:g(d),allUpdateEntities:g(u),pendingUpdateEntities:g(h),unavailableEntities:g(p)}}var qu=new Set(["power","energy","apparent_power","reactive_power","current","voltage"]);function Ta(i,e,t=null){return ue(i,"sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return qu.has(r)})}function Ze(i,e,t=null){return Nt(i,e).priceEntity?!0:Ta(i,e,t).length>0}function Uu(i){return String(i||"vehicle").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"vehicle"}function Wu(i,e){if(!e)return null;if(e.device_id&&i?.devices?.[e.device_id])return i.devices[e.device_id];if(e.device_name){let t=String(e.device_name).trim().toLowerCase();for(let n of Object.values(i?.devices||{})){let r=Ut(n).trim().toLowerCase(),a=String(n?.name||"").trim().toLowerCase();if(r===t||a===t)return n}}return null}function Ku(i,e,t={}){let n={battery:t.battery||null,range:t.range||null,location:t.location||null,plug:t.plug||null,charging:t.charging||null,climate:t.climate||null,primaryLock:t.lock||null,chargePower:null,chargeTimeRemaining:null,chargeState:null,chargeLimitMin:null,chargeLimitMax:null,timeToArrival:null,distanceToArrival:null,batteryTemperature:null,insideTemperature:null,outsideTemperature:null,hvacBinary:null,statusBinary:null,batterySectionEntities:[],chargingSwitches:[],chargingNumbers:[],chargingSensors:[],chargingButtons:[],chargingCoversAndLocks:[],climateControls:[],securityLocks:[],securityCovers:[],securityDoorsAndWindows:[],remoteButtons:[],otherControls:[]};for(let r of e){let a=$t(r),o=i?.states?.[r],s=String(o?.attributes?.device_class||"").toLowerCase(),l=r.toLowerCase(),c=kt(i,r).toLowerCase(),d=`${l} ${c}`;if(a==="device_tracker"){!t.location&&(!n.location||l.includes("location")&&!n.location.toLowerCase().includes("location"))&&(n.location=r);continue}if(a==="climate"&&!n.climate){n.climate=r;continue}if(a==="sensor"&&s==="battery"&&!n.battery){n.battery=r;continue}if(a==="sensor"&&!n.range&&(s==="distance"||d.includes("autonomy")||d.includes("range"))&&!d.includes("mileage")&&!d.includes("odometer")){n.range=r;continue}if(a==="binary_sensor"&&!n.plug&&(s==="plug"||d.includes("plug")||d.includes("charge_cable"))){n.plug=r;continue}if(!n.charging&&(a==="binary_sensor"&&(s==="battery_charging"||d.includes("charging"))||a==="sensor"&&l.endsWith("_charging"))){n.charging=r;continue}if(a==="sensor"&&d.includes("battery_temp")&&!n.batteryTemperature){n.batteryTemperature=r;continue}if(a==="sensor"&&d.includes("inside_temp")&&!n.insideTemperature){n.insideTemperature=r;continue}if(a==="sensor"&&d.includes("outside_temp")&&!n.outsideTemperature){n.outsideTemperature=r;continue}if(a==="binary_sensor"&&d.includes("hvac")&&!n.hvacBinary){n.hvacBinary=r;continue}if(a==="binary_sensor"&&(l.endsWith("_status")||l.endsWith("_online"))&&!n.statusBinary){n.statusBinary=r;continue}if(a==="sensor"&&(d.includes("charging_power")||d.includes("charger_power"))&&!n.chargePower){n.chargePower=r;continue}if(a==="sensor"&&(d.includes("remaining_time")||d.includes("time_to_full"))&&!n.chargeTimeRemaining){n.chargeTimeRemaining=r;continue}if(a==="sensor"&&d.includes("charge_state")&&!n.chargeState){n.chargeState=r;continue}if(a==="sensor"&&(d.includes("time_to_arrival")||d.includes("arrival_time"))&&!n.timeToArrival){n.timeToArrival=r;continue}if(a==="sensor"&&(d.includes("distance_to_arrival")||d.includes("arrival_distance"))&&!n.distanceToArrival){n.distanceToArrival=r;continue}if(a==="lock"){d.includes("charge")||d.includes("cable")?n.chargingCoversAndLocks.push(r):(n.primaryLock||(n.primaryLock=r),n.securityLocks.push(r));continue}if(a==="cover"){d.includes("charge_port")?n.chargingCoversAndLocks.push(r):n.securityCovers.push(r);continue}if(a==="binary_sensor"){d.includes("door")||d.includes("window")||s==="door"||s==="window"?n.securityDoorsAndWindows.push(r):(d.includes("user_present")||d.includes("presence"))&&n.securityLocks.push(r);continue}if(a==="number"){d.includes("charge")||d.includes("soc")?(n.chargingNumbers.push(r),!n.chargeLimitMin&&(d.includes("minimum_charge")||d.includes("min_charge")||d.includes("minimum charge")||d.includes("charge_min"))?n.chargeLimitMin=r:!n.chargeLimitMax&&(d.includes("target_charge")||d.includes("charge_limit")||d.includes("maximum_charge")||d.includes("max_charge")||d.includes("target charge")||d.includes("charge limit")||d.includes("charge_target"))&&(n.chargeLimitMax=r)):n.otherControls.push(r);continue}if(a==="switch"){d.includes("charge")?n.chargingSwitches.push(r):d.includes("defrost")||d.includes("climate")||d.includes("heater")||d.includes("hvac")?n.climateControls.push(r):d.includes("sentry")||d.includes("valet")?n.securityLocks.push(r):n.otherControls.push(r);continue}if(a==="select"){d.includes("seat")||d.includes("steering")||d.includes("cabin")||d.includes("climate")?n.climateControls.push(r):n.otherControls.push(r);continue}if(a==="button"){d.includes("charge")?n.chargingButtons.push(r):d.includes("air_conditioner")||d.includes("climate")||d.includes("hvac")?n.climateControls.push(r):n.remoteButtons.push(r);continue}a==="sensor"&&(d.includes("mileage")||d.includes("odometer")||d.includes("available_energy")||d.includes("battery")?n.batterySectionEntities.push(r):d.includes("charg")&&n.chargingSensors.push(r))}return n}function Le(i,e){let t=e?.vehicles||{},n=t.label||null,r=Array.isArray(t.items)?t.items:[],a=new Set(e?.exclusions?.devices||[]),o=new Set(e?.exclusions?.labels||[]),s=new Set,l=m=>{let f=Uu(m);if(!s.has(f))return s.add(f),f;let b=2;for(;s.has(`${f}_${b}`);)b+=1;let _=`${f}_${b}`;return s.add(_),_},c=new Map,d=[];for(let m of r){let f=Wu(i,m),b=f?.id||m.device_id||null;if(b&&(a.has(b)||Ri(i,b)))continue;let _=m.name||(f?Ut(f):m.device_name)||"Vehicle",y={slug:l(m.slug||_),name:_,icon:m.icon||"mdi:car-electric",deviceId:b,deviceEntry:f,entityOverrides:m.entities||{}};b&&c.set(b,y),d.push(y)}if(n){for(let m of Object.values(i?.devices||{}))if(!(!m||Ri(i,m.id)||a.has(m.id))&&!(o.size>0&&Array.isArray(m.labels)&&m.labels.some(f=>o.has(f)))&&Array.isArray(m.labels)&&m.labels.includes(n)&&!c.has(m.id)){let f=Ut(m),b={slug:l(f),name:f,icon:"mdi:car-electric",deviceId:m.id,deviceEntry:m,entityOverrides:{}};c.set(m.id,b),d.push(b)}}let u=new Set(d.map(m=>m.deviceId).filter(Boolean)),h=new Set,p=new Map;for(let[m,f]of Object.entries(i?.entities||{})){if(!f?.device_id)continue;let y=pi(i,f.device_id).find(w=>u.has(w.id))?.id||null;if(!y)continue;h.add(m);let v=m.startsWith("number.")&&/(charge|limit|target|soc)/i.test(m);sn(i,m,e,{allowDiagnostic:!0,allowConfig:v,ignoreAreaExclusions:!0})||(p.has(y)||p.set(y,[]),p.get(y).push(m))}return{vehicles:d.map(m=>{let f=m.deviceId?p.get(m.deviceId)||[]:[];for(let _ of Object.values(m.entityOverrides||{}))typeof _=="string"&&_.includes(".")&&h.add(_);let b=[...f].sort((_,y)=>kt(i,_).localeCompare(kt(i,y)));return{...m,entityIds:b,slots:Ku(i,b,m.entityOverrides)}}),vehicleEntityIdSet:h,vehicleDeviceIdSet:u}}function Es(i,e){let t=Me(i,e),n=ka(e,i),{vehicles:r,vehicleEntityIdSet:a}=Le(e,i),o=Ze(e,i,a),s=i?.navigation?.use_navbar!==!1,l=[{title:i.title||$("views.home",t),path:"home",icon:"mdi:home",strategy:{type:"custom:mj-home-home",options:i}},{title:$("views.media",t),path:"media",icon:"mdi:speaker-multiple",subview:s,strategy:{type:"custom:mj-home-media",options:i}}];if(o&&l.push({title:$("views.energy",t),path:"energy",icon:"mdi:flash",subview:s,strategy:{type:"custom:mj-home-energy",options:i}}),r.length>0){l.push({title:$("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",subview:s,strategy:{type:"custom:mj-home-vehicles",options:i}});for(let d of r)l.push({title:d.name,path:`vehicle_${d.slug}`,icon:d.icon,subview:!0,strategy:{type:"custom:mj-home-vehicle",options:i,vehicle_slug:d.slug}})}for(let d of n)l.push({title:d.name,path:`room_${d.area_id}`,icon:d.icon||"mdi:home-outline",subview:!0,strategy:{type:"custom:mj-home-room",options:i,area_id:d.area_id}});let c=[{path:"more",titleKey:"views.more",icon:"mdi:dots-horizontal-circle-outline",strategyType:"custom:mj-home-more"},{path:"lights",titleKey:"views.lights",icon:"mdi:lightbulb-group-outline",strategyType:"custom:mj-home-lights"},{path:"climate",titleKey:"views.climate",icon:"mdi:thermostat",strategyType:"custom:mj-home-climate"},{path:"security",titleKey:"views.security",icon:"mdi:shield-home-outline",strategyType:"custom:mj-home-security"},{path:"sensors",titleKey:"views.sensors",icon:"mdi:chart-box-outline",strategyType:"custom:mj-home-sensors"},{path:"calendar",titleKey:"views.calendar",icon:"mdi:calendar-month-outline",strategyType:"custom:mj-home-calendar"},{path:"automations",titleKey:"views.automations",icon:"mdi:robot-outline",strategyType:"custom:mj-home-automations"},...Pt(e,i)?[{path:"weather",titleKey:"views.weather",icon:"mdi:weather-partly-cloudy",strategyType:"custom:mj-home-weather"}]:[],{path:"system",titleKey:"views.system",icon:"mdi:cog-outline",strategyType:"custom:mj-home-system"}];for(let d of c)l.push({title:$(d.titleKey,t),path:d.path,icon:d.icon,subview:s,strategy:{type:d.strategyType,options:i}});for(let d of["devices","batteries","updates","unavailable"])l.push({title:$(`views.${d}`,t),path:`system_${d}`,subview:!0,strategy:{type:"custom:mj-home-system-detail",options:i,detail_mode:d}});return{title:i.title||$("views.home",t),views:l}}var Gu=new Set(["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"]),Yu=1,Xu=2,Qu=4,Ju=1,Zu=4,eh=16384,th=1,ih=1;function ni(i,e){return i?.states?.[e]||null}function Ts(i,e){let t=ni(i,e)?.attributes;return t?Array.isArray(t.supported_color_modes)?t.supported_color_modes.some(n=>Gu.has(n)):t.brightness!==void 0:!1}function $s(i,e){return(Number(ni(i,e)?.attributes?.supported_features||0)&Qu)!==0}function As(i,e){return(Number(ni(i,e)?.attributes?.supported_features||0)&(Yu|Xu))!==0}function Cs(i,e){return(Number(ni(i,e)?.attributes?.supported_features||0)&Zu)!==0}function Ms(i,e){return(Number(ni(i,e)?.attributes?.supported_features||0)&(Ju|eh))!==0}function Ls(i,e){return(Number(ni(i,e)?.attributes?.supported_features||0)&th)!==0}function Is(i,e){let t=ni(i,e)?.attributes?.preset_modes;return Array.isArray(t)&&t.length>0}function Ns(i,e){return(Number(ni(i,e)?.attributes?.supported_features||0)&ih)!==0}var nh={temperature:"red",humidity:"light-blue",illuminance:"purple",power:"amber",energy:"amber",current:"amber",voltage:"amber",apparent_power:"amber",reactive_power:"amber",aqi:"teal",pm25:"teal",pm10:"teal",carbon_dioxide:"teal",volatile_organic_compounds:"teal",signal_strength:"indigo",distance:"blue",duration:"blue"};function $a(i,e){let t=$t(e);if(t==="media_player")return"green";if(t!=="sensor")return;let n=i?.states?.[e],r=n?.attributes?.device_class;if(r){if(r==="battery"){let a=Number(n?.state);return Number.isNaN(a)?"primary":a<=20?"red":a<=45?"amber":"green"}return nh[r]}}function de(i,e,t={}){let{useEntityNameOnly:n=!1,compact:r=!1,inlineControl:a=!0,name:o=void 0,icon:s=void 0,color:l=void 0,stateContent:c=void 0,tapAction:d=void 0,holdAction:u=void 0,visibility:h=void 0,gridOptions:p=void 0,featuresPosition:g=void 0,extraFeatures:m=void 0,numericStyle:f="buttons"}=t,b=$t(e),_=[],y=g,v=p;b==="light"?(Ts(i,e)&&_.push({type:"light-brightness"}),r||(y=y||"bottom",v=v||{columns:6})):b==="media_player"?(Ms(i,e)&&_.push({type:"media-player-playback"}),!r&&Cs(i,e)&&_.push({type:"media-player-volume-slider"}),r||(v=v||{columns:12},y=y||(_.length===1?"inline":"bottom"))):b==="climate"?(Ls(i,e)&&_.push({type:"target-temperature"}),!r&&a&&(y=y||"inline",v=v||{columns:12})):b==="cover"?($s(i,e)?_.push({type:"cover-position"}):As(i,e)&&_.push({type:"cover-open-close"}),!r&&a&&(y=y||"inline",v=v||{columns:12})):b==="lock"?r||(_.push({type:"lock-commands"}),a&&(y=y||"inline",v=v||{columns:12})):b==="fan"?(Is(i,e)?_.push({type:"fan-preset-modes"}):Ns(i,e)&&_.push({type:"fan-speed"}),!r&&a&&(y=y||"inline",v=v||{columns:12})):b==="number"||b==="input_number"?r||(_.push({type:"numeric-input",style:f}),a&&(y=y||"inline",v=v||{columns:12})):b==="select"||b==="input_select"?r||(_.push({type:"select-options"}),a&&(y=y||"inline",v=v||{columns:12})):b==="vacuum"?r||(_.push({type:"vacuum-commands",commands:["start_pause","return_home"]}),a&&(y=y||"inline",v=v||{columns:12})):b==="lawn_mower"?r||(_.push({type:"lawn-mower-commands",commands:["start_pause","dock"]}),a&&(y=y||"inline",v=v||{columns:12})):b==="valve"?r||(_.push({type:"valve-open-close"}),a&&(y=y||"inline",v=v||{columns:12})):b==="water_heater"?r||(_.push({type:"water-heater-operation-modes"}),a&&(y=y||"inline",v=v||{columns:12})):b==="humidifier"&&(r||(_.push({type:"target-humidity"}),a&&(y=y||"inline",v=v||{columns:12}))),Array.isArray(m)&&m.length>0&&_.push(...m);let w={type:"tile",entity:e};b==="media_player"&&(w.show_entity_picture=!0),o!==void 0?w.name=o:n&&(w.name={type:"entity"});let k=l!==void 0?l:$a(i,e);return s!==void 0&&(w.icon=s),k!==void 0&&(w.color=k),c!==void 0?w.state_content=c:b==="automation"&&(w.state_content="last_triggered"),_.length>0&&(w.features=_,y&&(w.features_position=y)),d!==void 0&&(w.tap_action=d),u!==void 0&&(w.hold_action=u),Array.isArray(h)&&h.length>0&&(w.visibility=h),v!==void 0&&(w.grid_options=v),w}function Qn(i,e,t={}){let{useEntityNameOnly:n=!1,name:r=void 0,icon:a=void 0,color:o=void 0,tapAction:s=void 0,hoursToShow:l=24,gridOptions:c={columns:6}}=t,d={type:"tile",entity:e,features_position:"bottom",features:[{type:"trend-graph",hours_to_show:l,detail:!0}],grid_options:c};r!==void 0?d.name=r:n&&(d.name={type:"entity"});let u=o!==void 0?o:$a(i,e);return a!==void 0&&(d.icon=a),u!==void 0&&(d.color=u),s!==void 0&&(d.tap_action=s),d}function Aa(i,e={}){return{type:"custom:mj-area-card",area_id:i.area_id,navigation_path:`room_${i.area_id}`,show_light_toggle:!0,show_alerts:!0,excluded_entities:e?.exclusions?.entities||[],grid_options:{columns:6,rows:2}}}function Di(i){return{type:"picture-entity",entity:i,camera_view:"auto",show_state:!1,show_name:!0,tap_action:{action:"more-info"},grid_options:{columns:12}}}function Jn(i,e,t={}){let n=e?.energy||{},r=Nt(i,e),a=r.priceEntity;if(!a)return null;let o={};r.thresholds.low&&(o.absolute_low_entity=r.thresholds.low),r.thresholds.medium&&(o.absolute_medium_entity=r.thresholds.medium),r.thresholds.high&&(o.absolute_high_entity=r.thresholds.high),r.priceLevelEntity&&(o.price_level_entity=r.priceLevelEntity),r.cheapestWindowEntity&&(o.cheapest_window_entity=r.cheapestWindowEntity),r.inCheapestWindowEntity&&(o.in_cheapest_window_entity=r.inCheapestWindowEntity);let s=n.chart_card;if(s&&s.type){let c=s.type==="custom:mj-energy-price-card",d={type:s.type,entity:a,...c?o:{},...s.options||{}};return t.fullWidth&&(d.grid_options={columns:"full"}),d}if(r.hasPriceSeries){let c={type:"custom:mj-energy-price-card",entity:a,...o};return t.fullWidth&&(c.grid_options={columns:"full"}),c}let l={type:"sensor",entity:a,graph:"line",detail:2,hours_to_show:24};return t.fullWidth&&(l.grid_options={columns:"full"}),l}function Ca(i,e){let n=Te(i,e)?.device_id;if(!n||!i?.entities||!i?.states)return null;for(let[r,a]of Object.entries(i.entities)){if(!r.startsWith("button.")||a?.device_id!==n||a?.hidden===!0||a?.hidden_by!=null||a?.disabled_by!=null||!i.states[r])continue;let o=r.toLowerCase();if(o.includes("my_position")||o.includes("favorite"))return r}return null}function gi(i,e,t={}){let r=i?.states?.[e]?.attributes?.assumed_state===!0,a=Ca(i,e);if(r||a){let o={type:"custom:mj-cover-card",entity:e,grid_options:t.gridOptions||{columns:12}};return a&&(o.my_position_entity=a),t.name&&(o.name=t.name),o}return de(i,e,{useEntityNameOnly:t.useEntityNameOnly!==!1,inlineControl:!0,gridOptions:t.gridOptions||{columns:12}})}function ri(i,e,t={}){let n={type:"custom:mj-media-player-card",entity:e,grid_options:t.gridOptions||{columns:12}};if(t.name)n.name=t.name;else if(t.useEntityNameOnly){let r=Te(i,e),a=r?.name||r?.original_name;a&&String(a).trim()&&(n.name=String(a).trim())}return Array.isArray(t.visibility)&&t.visibility.length>0&&(n.visibility=t.visibility),n}function ze(i,e="mdi:check-circle-outline"){return{type:"heading",heading:i,heading_style:"subtitle",icon:e}}function ie(i,e=void 0,t={}){let{headingStyle:n="title",navigationPath:r=void 0,tapAction:a=void 0,badges:o=void 0,visibility:s=void 0}=t,l={type:"heading",heading:i,heading_style:n};return e&&(l.icon=e),a?l.tap_action=a:r&&(l.tap_action={action:"navigate",navigation_path:r}),Array.isArray(o)&&o.length>0&&(l.badges=o),Array.isArray(s)&&s.length>0&&(l.visibility=s),l}function ai(i,e={}){return ie(i.name,i.icon||"mdi:home-outline",{headingStyle:e.headingStyle||"subtitle",navigationPath:`room_${i.area_id}`,badges:e.badges,visibility:e.visibility})}function fi(i,e,t={}){let n=i?.navigation||{};if(n.use_navbar===!1)return null;let{hasEnergy:r=!1,hasVehicles:a=!1}=t,o=`/${i.dashboard_path}`,s=[{icon:"mdi:home-outline",icon_selected:"mdi:home",label:$("views.home",e),url:`${o}/home`,match_root:!0,match_prefixes:["/room_"]},{icon:"mdi:speaker-multiple",icon_selected:"mdi:speaker-multiple",label:$("views.media",e),url:`${o}/media`}];r&&s.push({icon:"mdi:flash-outline",icon_selected:"mdi:flash",label:$("views.energy",e),url:`${o}/energy`}),a&&s.push({icon:"mdi:car-electric-outline",icon_selected:"mdi:car-electric",label:$("views.vehicles",e),url:`${o}/vehicles`,match_prefixes:["/vehicle_"]});let l=yt(i);s.push({icon:"mdi:dots-horizontal-circle-outline",icon_selected:"mdi:dots-horizontal-circle",label:$("views.more",e),url:`${o}/more`,match_prefixes:["/lights","/climate","/security","/sensors","/calendar","/automations","/weather","/system"],badge_kind:"system_attention",badge_color:"var(--warning-color, #ff9800)",...l});let c=i?.vehicles||{},d=Array.isArray(c.items)?c.items:[],u=d.map(p=>p?.device_id).filter(p=>typeof p=="string"&&p.trim().length>0),h=d.map(p=>p?.device_name).filter(p=>typeof p=="string"&&p.trim().length>0);return{type:"custom:mj-navbar-card",base_path:o,desktop_position:n.desktop_position||"left",desktop_min_width:Number(n.desktop_min_width??1024),desktop_show_labels:!0,mobile_mode:n.mobile_mode||"docked",mobile_show_labels:n.mobile_show_labels!==!1,show_media_player:n.show_media_player!==!1,media_require_area:n.media_require_area===!0,media_popup_hash:n.use_popups!==!1?"#active-media":"",excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:c.label||"vehicle",vehicle_device_ids:u,vehicle_device_names:h,routes:s}}function De(i,e,t={},n=3){let r=fi(i,e,t);return r?{type:"grid",column_span:n,cards:[r]}:null}function Ve(i,e){return{condition:"state",entity:i,state:e}}function Rs(i,e){return{condition:"state",entity:i,state_not:e}}function St(i){return{condition:"or",conditions:i}}function Zn(i){return[Rs(i,"unavailable"),Rs(i,"unknown")]}function Kt(i,e=["on"]){if(!Array.isArray(i)||i.length===0)return[];let t=[];for(let n of i)for(let r of e)t.push(Ve(n,r));return t.length===1?t:[St(t)]}var rh={low:"energy.threshold_low",medium:"energy.threshold_medium",high:"energy.threshold_high"};function ah(i,e,t,n){if(typeof t=="object"&&t?.name)return t.name;let r=typeof t=="object"?rh[t?.tier]:null;if(r)return $(r,n);let a=i?.entities?.[e],o=a?.device_id?i?.devices?.[a.device_id]:null,s=String(o?.name_by_user||o?.name||"").trim(),l=String(i?.states?.[e]?.attributes?.friendly_name||"").trim();if(s&&l.toLowerCase().startsWith(s.toLowerCase())){let c=l.slice(s.length).replace(/^[\s\-–:]+/,"").trim();if(c)return c.charAt(0).toUpperCase()+c.slice(1)}}function Ps(i,e){let t=Me(i,e),n=Nt(e,i),{vehicles:r,vehicleEntityIdSet:a}=Le(e,i),o=r.length>0,s=Ze(e,i,a),l=[],c=Jn(e,i,{fullWidth:!0}),d=!!(c&&(c.type==="custom:mj-energy-price-card"||c.type!=="sensor"));c&&l.push({type:"grid",column_span:2,cards:d?[c]:[ie($("sections.electricity_prices",t),"mdi:flash"),c]});let u=[];if(!d&&n.priceEntity&&e?.states?.[n.priceEntity]&&u.push(de(e,n.priceEntity,{compact:!0,name:$("energy.current_price",t),icon:"mdi:flash",color:"primary",gridOptions:{columns:6}})),n.cheapestWindowEntity&&e?.states?.[n.cheapestWindowEntity]){let f=!!(n.inCheapestWindowEntity&&e?.states?.[n.inCheapestWindowEntity]?.state==="on")||!!e?.states?.[n.cheapestWindowEntity]?.attributes?.is_active_now;u.push(de(e,n.cheapestWindowEntity,{compact:!0,name:f?$("energy.cheapest_window_now",t):$("energy.cheapest_window",t),icon:f?"mdi:leaf":"mdi:clock-fast",color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:Zn(n.cheapestWindowEntity)}))}n.remainingLowestEntity&&e?.states?.[n.remainingLowestEntity]&&u.push(de(e,n.remainingLowestEntity,{compact:!0,name:$("energy.lowest_remaining_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayLowestEntity&&e?.states?.[n.todayLowestEntity]&&u.push(de(e,n.todayLowestEntity,{compact:!0,name:$("energy.lowest_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayHighestEntity&&e?.states?.[n.todayHighestEntity]&&u.push(de(e,n.todayHighestEntity,{compact:!0,name:$("energy.highest_today",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.tomorrowLowestEntity&&e?.states?.[n.tomorrowLowestEntity]&&u.push(de(e,n.tomorrowLowestEntity,{compact:!0,name:$("energy.lowest_tomorrow",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:Zn(n.tomorrowLowestEntity)})),n.tomorrowHighestEntity&&e?.states?.[n.tomorrowHighestEntity]&&u.push(de(e,n.tomorrowHighestEntity,{compact:!0,name:$("energy.highest_tomorrow",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:Zn(n.tomorrowHighestEntity)})),u.length>0&&l.push({type:"grid",cards:[ie($("energy.daily_highlights",t),"mdi:calendar-today"),...u]});let h=n.thresholdItems,p=n.relatedEntities,g=[];for(let f of h){let b=typeof f=="string"?f:f?.entity;if(!b||!e?.states?.[b])continue;let _=ah(e,b,f,t);g.push(de(e,b,{name:_,useEntityNameOnly:_===void 0,color:typeof f=="object"?f.color:void 0}))}for(let f of p)!f||!e?.states?.[f]||g.push(de(e,f));if(g.length>0&&l.push({type:"grid",cards:[ie($("energy.price_thresholds",t),"mdi:tune-vertical"),...g]}),l.length===0){let f=Ta(e,i,a);f.length>0?l.push({type:"grid",column_span:2,cards:[ie($("energy.power_and_energy",t),"mdi:flash"),...f.map(b=>Qn(e,b,{gridOptions:{columns:6}}))]}):l.push({type:"grid",cards:[ze($("sections.electricity_prices",t),"mdi:flash-off")]})}let m=De(i,t,{hasEnergy:s,hasVehicles:o},2);return m&&l.push(m),{title:$("views.energy",t),path:"energy",icon:"mdi:flash",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function Ds(i,e,t){let n=[],r=e?.navigation?.use_popups!==!1,a=ks(i,e);for(let c of a)n.push({type:"entity",entity:c,show_name:!0,show_state:!0,show_entity_picture:!0,tap_action:{action:"more-info"}});let o=Pt(i,e);o&&n.push({type:"entity",entity:o,color:"blue",show_name:!1,show_state:!0,state_content:["state","temperature"],tap_action:r?{action:"navigate",navigation_path:"#weather"}:{action:"navigate",navigation_path:"weather"},hold_action:{action:"navigate",navigation_path:"weather"}});let s=e?.home?.house_mode_entity,l=Array.isArray(e?.home?.quick_scenes)&&e.home.quick_scenes.length>0;return s&&i?.states?.[s]&&n.push({type:"entity",entity:s,color:"purple",show_name:!1,show_state:!0,tap_action:r&&l?{action:"navigate",navigation_path:"#house-mode"}:{action:"more-info"}}),n}function Qe(i){return i?.navigation?.use_popups!==!1}function At(i,e,t,n,r={}){let a={type:"custom:mj-popup-card",hash:i,name:e,icon:t,width_desktop:r.widthDesktop||"580px",cards:n};return Array.isArray(r.subButtons)&&r.subButtons.length>0&&(a.sub_buttons=r.subButtons),a}function Oi(i,e=3){let t=(i||[]).filter(Boolean);return t.length===0?null:{type:"grid",column_span:e,cards:t}}function Os(i,e,t){if(!Qe(e))return null;let n=Jn(i,e,{fullWidth:!0});return n?At("#energy",$("sections.electricity_prices",t),"mdi:flash",[n],{widthDesktop:"680px",subButtons:[{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"energy"}}]}):null}function er(i,e,t,n,r={}){if(!Qe(e)||!Array.isArray(n)||n.length===0)return null;let a=r.includeFullViewButton!==!1,o=e?.lighting?.all_lights_entity,s=o&&i?.states?.[o]?o:n,l=[{...ze($("lights.all_off",t),"mdi:lightbulb-off-outline"),visibility:[{condition:"and",conditions:n.map(m=>({condition:"state",entity:m,state_not:"on"}))}]}],{floorSections:c,unassignedAreaGroups:d,unassignedEntities:u}=mi(i,n,e),h=m=>{let f=Kt(m.entities,["on"]);l.push(ai(m.area,{headingStyle:"subtitle",visibility:f})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:f,cards:m.entities.map(b=>de(i,b,{useEntityNameOnly:!0,featuresPosition:"bottom",visibility:[Ve(b,"on")]}))})},p=c.length>0;for(let m of c){let f=m.areaGroups.flatMap(_=>_.entities),b=Kt(f,["on"]);l.push(ie(m.floor.name,Wt(m.floor),{headingStyle:"title",visibility:b}));for(let _ of m.areaGroups)h(_)}if(d.length>0){if(p){let m=d.flatMap(f=>f.entities);l.push(ie($("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Kt(m,["on"])}))}for(let m of d)h(m)}if(u.length>0){let m=Kt(u,["on"]);l.push(ie($("lights.unassigned",t),"mdi:lightbulb-group-outline",{headingStyle:p?"title":"subtitle",visibility:m})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:m,cards:u.map(f=>de(i,f,{featuresPosition:"bottom",visibility:[Ve(f,"on")]}))})}let g=[{name:$("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:s}}}];return a&&g.push({name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"lights"}}),At("#active-lights",$("sections.active_lights",t),"mdi:lightbulb-on",l,{widthDesktop:"820px",subButtons:g})}function js(i,e,t,n){if(!Qe(e)||!Array.isArray(n)||n.length===0)return null;let r=new Map;for(let o of n){let s=i?.states?.[o]?.attributes?.device_class==="tv",l=dt(i,o);s&&l&&(r.has(l)||r.set(l,[]),r.get(l).push(o))}let a=n.map(o=>{let s=i?.states?.[o]?.attributes?.device_class==="tv",c=(s?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(u=>Ve(o,u)),d=[St(c)];if(!s){let u=dt(i,o),h=u?r.get(u)||[]:[];h.length>0&&d.push({condition:"not_tv_passthrough",entity:o,same_area_tvs:h})}return ri(i,o,{gridOptions:{columns:12},visibility:d})});return At("#active-media",$("sections.playing_now",t),"mdi:speaker-play",a,{widthDesktop:"580px",subButtons:[{name:$("actions.pause_all",t),icon:"mdi:pause",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:n}}},{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"media"}}]})}function Hs(i,e,t,n){if(!Qe(e)||!Array.isArray(n)||n.length===0)return null;let r=[],{floorSections:a,unassignedAreaGroups:o,unassignedEntities:s}=mi(i,n,e),l=d=>{r.push(ai(d.area,{headingStyle:"subtitle"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:d.entities.map(u=>gi(i,u,{useEntityNameOnly:!0}))})},c=a.length>0;for(let d of a){r.push(ie(d.floor.name,Wt(d.floor),{headingStyle:"title"}));for(let u of d.areaGroups)l(u)}if(o.length>0){c&&r.push(ie($("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title"}));for(let d of o)l(d)}return s.length>0&&(c&&r.push(ie($("sections.blinds",t),"mdi:blinds",{headingStyle:"title"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:s.map(d=>gi(i,d,{useEntityNameOnly:!1}))})),At("#covers",$("sections.blinds",t),"mdi:blinds",r,{widthDesktop:"640px",subButtons:[{name:$("actions.open_all",t),icon:"mdi:blinds-open",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.open_cover",target:{entity_id:n},confirmation:{text:$("confirm.open_all_blinds",t)}}},{name:$("actions.close_all",t),icon:"mdi:blinds",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.close_cover",target:{entity_id:n},confirmation:{text:$("confirm.close_all_blinds",t)}}}]})}function Fs(i,e,t,n){if(!Qe(e)||!Array.isArray(n)||n.length===0)return null;let r=new Set(n.map(d=>Te(i,d)?.device_id).filter(Boolean)),a=new Map,o=new Map;if(i&&r.size>0){let d=Yn(i,e);for(let h of d){let p=Te(i,h)?.device_id;p&&r.has(p)&&(a.has(p)||a.set(p,[]),a.get(p).push(h))}let u=ue(i,"button",e);for(let h of u){let p=Te(i,h)?.device_id;p&&r.has(p)&&h.toLowerCase().includes("siren")&&o.set(p,h)}}let s=[];for(let d of n){let h=Te(i,d)?.device_id,p=dt(i,d),g=p?i?.areas?.[p]:null,m=g?.name||i?.states?.[d]?.attributes?.friendly_name||d,b=((h?a.get(h):null)||[]).slice(0,4).map(y=>({type:"entity",entity:y,show_state:!1,tap_action:{action:"more-info"}})),_=h?o.get(h):null;if(_){let y=i?.states?.[_]?.attributes?.friendly_name||$("security.siren",t);b.push({type:"button",icon:"mdi:bullhorn-outline",text:y,tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:_},confirmation:{text:$("confirm.siren",t,{name:y})}}})}s.push({type:"vertical-stack",cards:[ie(m,"mdi:cctv",{headingStyle:"subtitle",navigationPath:g?`room_${g.area_id}`:void 0,badges:b}),Di(d)]})}let l=s.length>1,c=[{type:"grid",columns:1,columns_md:l?2:1,columns_lg:l?2:1,square:!1,cards:s}];return At("#cameras",$("sections.cameras",t),"mdi:cctv",c,{widthDesktop:l?"860px":"680px",subButtons:[{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"security"}}]})}function Bs(i,e,t,n){if(!Qe(e)||!Array.isArray(n))return null;let r=n.filter(o=>{let s=o?.slots||{},l=(s.climateControls||[]).find(c=>c.startsWith("button.")&&i?.states?.[c]);return!!(s.climate&&i?.states?.[s.climate]||l)});if(r.length<2)return null;let a=[];for(let o of r){let s=o.slots;if(a.push(ie(o.name,o.icon,{headingStyle:"subtitle",navigationPath:`vehicle_${o.slug}`})),s.climate&&i?.states?.[s.climate])a.push(de(i,s.climate,{useEntityNameOnly:!0,inlineControl:!0}));else{let l=(s.climateControls||[]).find(c=>c.startsWith("button.")&&i?.states?.[c]);if(l){let c=$("confirm.preheat_vehicle",t,{name:o.name});a.push({...de(i,l,{useEntityNameOnly:!0,compact:!0}),tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:l},confirmation:{text:c}},icon_tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:l},confirmation:{text:c}}})}}}return At("#vehicle-preheat",$("sections.preheat_vehicles",t),"mdi:car-defrost-front",a,{widthDesktop:"540px",subButtons:[{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"vehicles"}}]})}function zs(i,e,t){if(!Qe(e))return null;let n=e?.home?.house_mode_entity,r=Array.isArray(e?.home?.quick_scenes)?e.home.quick_scenes.filter(o=>!!i?.states?.[o]):[];if(!n||!i?.states?.[n]||r.length===0)return null;let a=[de(i,n,{inlineControl:!0,gridOptions:{columns:12}}),ie($("sections.quick_scenes",t),"mdi:palette-outline",{headingStyle:"subtitle"}),{type:"grid",columns:2,columns_md:3,columns_lg:3,square:!1,cards:r.map(o=>de(i,o,{compact:!0}))}];return At("#house-mode",$("sections.house_mode",t),"mdi:home-switch-outline",a,{widthDesktop:"520px"})}function Vs(i,e,t,n,r){if(!Qe(n))return null;let a=t.length>0?[{type:"custom:mj-devices-card",area_id:e.area_id,low_battery_threshold:Number(n?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,...Si(n),excluded_devices:n?.exclusions?.devices||[],excluded_labels:n?.exclusions?.labels||[],grid_options:{columns:12}}]:[ze($("rooms.no_devices",r),"mdi:devices")];return At("#room-devices",$("rooms.devices_in_area",r,{area:e.name}),"mdi:devices",a,{widthDesktop:"600px"})}function qs(i,e,t,n,r,a){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=mi(i,n,e),c=[],d=(p,g)=>de(i,p,{useEntityNameOnly:g,compact:!0,color:a,visibility:[r.length===1?Ve(p,r[0]):{condition:"state",entity:p,state:r}]}),u=p=>{let g=Kt(p.entities,r);c.push(ai(p.area,{headingStyle:"subtitle",visibility:g})),c.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:g,cards:p.entities.map(m=>d(m,!0))})},h=o.length>0;for(let p of o){let g=p.areaGroups.flatMap(f=>f.entities),m=Kt(g,r);c.push(ie(p.floor.name,Wt(p.floor),{headingStyle:"title",visibility:m}));for(let f of p.areaGroups)u(f)}if(s.length>0){if(h){let p=s.flatMap(g=>g.entities);c.push(ie($("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Kt(p,r)}))}for(let p of s)u(p)}if(l.length>0){let p=Kt(l,r);c.push(ie($("rooms.other_areas",t),"mdi:home-outline",{headingStyle:h?"title":"subtitle",visibility:p})),c.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:p,cards:l.map(g=>d(g,!1))})}return c}function Us(i,e,t,n){if(!Qe(e)||!Array.isArray(n)||n.length===0)return null;let r=["on","open","unlocked"],a=qs(i,e,t,n,r,"red"),o={...ze($("security.all_secured",t),"mdi:shield-check"),visibility:[{condition:"and",conditions:n.map(s=>({condition:"state",entity:s,state_not:r}))}]};return At("#security-perimeter",$("security.doors_and_safety",t),"mdi:shield-home-outline",[o,...a],{widthDesktop:"680px"})}function Ws(i,e,t,n){if(!Qe(e)||!Array.isArray(n)||n.length===0)return null;let r=qs(i,e,t,n,["on"],"amber"),a={...ze($("security.all_quiet",t),"mdi:motion-sensor-off"),visibility:[{condition:"and",conditions:n.map(o=>({condition:"state",entity:o,state_not:"on"}))}]};return At("#security-activity",$("security.indoor_activity",t),"mdi:motion-sensor",[a,...r],{widthDesktop:"680px"})}function Ks(i,e,t){return!Qe(e)||!Pt(i,e)?null:At("#weather",$("views.weather",t),"mdi:weather-partly-cloudy",[{type:"custom:mj-weather-card",entity:"",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],mode:"compact",outdoor_entities:e?.weather?.outdoor_entities||[],outdoor_area_ids:e?.weather?.outdoor_area_ids||[],excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",grid_options:{columns:12}}],{widthDesktop:"780px",subButtons:[{name:$("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"weather"}}]})}var oh=new Set(["garage","gate","door"]);function sh(i,e,t,n){if(!t.length)return[];let r=new Set(t.map(o=>Te(i,o)?.device_id).filter(Boolean));return r.size===0?[]:ue(i,"binary_sensor",e,{excludedVehicleEntitySet:n}).filter(o=>{let s=Te(i,o);if(!s?.device_id||!r.has(s.device_id))return!1;let l=o.toLowerCase(),c=i?.states?.[o]?.attributes?.device_class||"";return l.includes("sleep")||l.includes("online")||l.includes("connectivity")?!1:["motion","occupancy","presence","moving","sound"].includes(c)||l.endsWith("_person")||l.endsWith("_vehicle")||l.endsWith("_animal")||l.endsWith("_motion")})}function lh(i,e,t){let{houseLightEntities:n,houseMediaEntities:r,houseCoverEntities:a,houseClimateEntities:o,houseCameraEntities:s,cameraDetectionEntities:l,houseCalendarEntities:c,houseAlertEntities:d,vehicles:u,vehicleDiscovery:h}=t,p=Nt(i,e),g=Qe(e),m=[];if(n.length>0&&m.push({kind:"active_lights",entities:n,master_entity:e?.lighting?.all_lights_entity||null,always_show:!0,navigation_path:g?"#active-lights":"lights",inactive_navigation_path:"lights"}),r.length>0&&m.push({kind:"active_media",entities:r,navigation_path:g?"#active-media":"media"}),e?.home?.show_attention_section!==!1&&(d.length>0&&m.push({kind:"alerts",entities:d,navigation_path:"security"}),Pt(i,e)&&m.push({kind:"weather_alerts",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],min_level:e?.weather?.home_alert_min_level||"yellow",excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",navigation_path:g?"#weather":"weather",hold_navigation_path:"weather"}),m.push({kind:"system_attention",...yt(e,h)})),u.length>0){let x=u.map(T=>({name:T.name,slug:T.slug,icon:T.icon,battery:T.slots?.battery||null,location:T.slots?.location||null,plug:T.slots?.plug||null,charging:T.slots?.charging||null,charge_limit_min:T.slots?.chargeLimitMin||null,time_to_arrival:T.slots?.timeToArrival||null,distance_to_arrival:T.slots?.distanceToArrival||null,climate:T.slots?.climate||null,lock:T.slots?.primaryLock||null,doors_windows:T.slots?.securityDoorsAndWindows||[]}));m.push({kind:"vehicles_attention",vehicles:x,low_battery_threshold:Number(e?.home?.ev_low_battery_threshold??35),price_level_entity:p.priceLevelEntity||null,in_cheapest_window_entity:p.inCheapestWindowEntity||null});let C=$o(i,e),S=u.map(T=>{let L=T.slots||{},A=(L.climateControls||[]).find(I=>I.startsWith("button.")&&i?.states?.[I]);return{name:T.name,slug:T.slug,location:L.location||null,climate:L.climate||null,hvac_binary:L.hvacBinary||null,preheat_button:A||null}});C&&S.some(T=>T.climate||T.preheat_button)&&m.push({kind:"vehicle_preheat",weather_entity:C,temp_threshold:Number(e?.home?.preheat_temp_threshold??5),morning_start:e?.home?.preheat_morning_start||"05:30",morning_end:e?.home?.preheat_morning_end||"09:30",calendar_window_minutes:Number(e?.home?.preheat_calendar_window_minutes??90),calendar_entities:c,vehicles:S,navigation_path:g?"#vehicle-preheat":"vehicles"})}c.length>0&&m.push({kind:"calendar",entities:c,navigation_path:"calendar"}),o.length>0&&m.push({kind:"heating",entities:o,navigation_path:"climate"}),p.priceEntity&&i?.states?.[p.priceEntity]&&m.push({kind:"energy_price",entity:p.priceEntity,price_level_entity:p.priceLevelEntity||null,remaining_lowest_entity:p.remainingLowestEntity||null,cheapest_window_entity:p.cheapestWindowEntity||null,in_cheapest_window_entity:p.inCheapestWindowEntity||null,navigation_path:g?"#energy":"energy",hold_navigation_path:"energy"});let f=new Set(e?.weather?.outdoor_entities||[]),b=new Set(e?.weather?.outdoor_area_ids||[]),_=Ft(i,e),y=new Set((_?.locations||[]).map(x=>Te(i,x.entityId)?.device_id).filter(Boolean)),v=ue(i,"sensor",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}).filter(x=>{if(f.has(x))return!1;let C=Te(i,x);if(C?.device_id&&y.has(C.device_id))return!1;let S=dt(i,x);if(S&&b.has(S))return!1;let T=String(i?.states?.[x]?.attributes?.device_class||"").toLowerCase();return["pm25","aqi","carbon_dioxide","humidity"].includes(T)}),w=ue(i,"fan",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet});v.length>0&&m.push({kind:"indoor_air",entities:v,fan_entities:w,pm25_threshold:Number(e?.home?.air_quality_pm25_threshold??25),co2_threshold:Number(e?.home?.air_quality_co2_threshold??1e3),humidity_threshold:Number(e?.home?.high_humidity_threshold??72)});let k=[...w,...ue(i,"vacuum",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}),...ue(i,"lawn_mower",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet})];k.length>0&&m.push({kind:"active_appliances",entities:k}),a.length>0&&m.push({kind:"covers",entities:a,navigation_path:g?"#covers":"climate"}),s.length>0&&m.push({kind:"cameras",entities:s,detection_entities:l,navigation_path:g?"#cameras":"security",hold_navigation_path:"security"});let E=Array.isArray(e?.home?.quick_launcher)?e.home.quick_launcher:[];return E.length>0&&m.push(...E),m.length===0?null:{type:"grid",column_span:3,cards:[{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:e?.exclusions?.entities||[],items:m,grid_options:{columns:"full"}}]}}function ch(i,e,t){let{floorGroups:n,unassignedAreas:r}=Sa(i,e),a=[];for(let o of n){let s=o.floor;a.push({type:"grid",column_span:3,cards:[ie(s.name,Wt(s)),...o.areas.map(l=>Aa(l,e))]})}return r.length>0&&a.push({type:"grid",column_span:3,cards:[ie($("rooms.other_areas",t),"mdi:home-group"),...r.map(o=>Aa(o,e))]}),a.length===0&&a.push({type:"grid",column_span:3,cards:[ze($("rooms.no_areas",t),"mdi:floor-plan")]}),a}function Gs(i,e){let t=Me(i,e),n=Le(e,i),{vehicles:r,vehicleEntityIdSet:a}=n,o={excludedVehicleEntitySet:a},s=Pi(e,i,a),l=Kn(e,i,a),c=ue(e,"cover",i,o).filter(v=>{let w=String(e?.states?.[v]?.attributes?.device_class||"").toLowerCase();return!oh.has(w)}),d=ue(e,"climate",i,o),u=ue(e,"camera",i,o),h=sh(e,i,u,a),p=ue(e,"calendar",i,o),g=Gn(e,i,a),m=Ze(e,i,a),f=r.length>0,b=lh(e,i,{houseLightEntities:s,houseMediaEntities:l,houseCoverEntities:c,houseClimateEntities:d,houseCameraEntities:u,cameraDetectionEntities:h,houseCalendarEntities:p,houseAlertEntities:g,vehicles:r,vehicleDiscovery:n,vehicleEntityIdSet:a}),_=ch(e,i,t),y=Oi([fi(i,t,{hasEnergy:m,hasVehicles:f}),Os(e,i,t),er(e,i,t,s),js(e,i,t,l),Hs(e,i,t,c),Fs(e,i,t,u),Bs(e,i,t,r),zs(e,i,t),Ks(e,i,t)],3);return{title:i.title||$("views.home",t),path:"home",icon:"mdi:home",type:"sections",max_columns:3,header:{layout:"start",badges_position:"bottom",badges_wrap:"scroll"},badges:Ds(e,i,t),sections:[b,..._,y].filter(Boolean)}}function Dt(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function Ys(i,e){let t=Me(i,e),n=Le(e,i),{vehicles:r,vehicleEntityIdSet:a}=n,o={excludedVehicleEntitySet:a},s=Ze(e,i,a),l=r.length>0,c=Pi(e,i,a).length,d=ue(e,"climate",i,o).length+ue(e,"cover",i,o).length+ue(e,"fan",i,o).length+ue(e,"humidifier",i,o).length+ue(e,"water_heater",i,o).length,u=ue(e,"camera",i,o).length+ue(e,"lock",i,o).length+ue(e,"valve",i,o).length+Gn(e,i,a).length,h=ue(e,"sensor",i,o).length,p=ue(e,"automation",i).length,g=Wn(e,i),m=Xn(e,i,n),f=yt(i,n),b=[];m.lowBatteryEntities.length>0&&b.push($("system.short_batteries",t,{count:m.lowBatteryEntities.length})),m.pendingUpdateEntities.length>0&&b.push($("system.short_updates",t,{count:m.pendingUpdateEntities.length})),m.unavailableEntities.length>0&&b.push($("system.short_unavailable",t,{count:m.unavailableEntities.length}));let _=Object.keys(e?.states||{}).find(T=>T.startsWith("sensor.")&&T.includes("backup")&&T.includes("manager_state")),y=!!(_&&e?.states?.[_]?.state==="error"),v=m.lowBatteryEntities.length+m.pendingUpdateEntities.length+m.unavailableEntities.length+(y?1:0),w=v>0,k=[ie($("more.sections_title",t),"mdi:view-grid-outline"),Dt($("views.lights",t),$("more.lights_summary",t,{count:c}),"mdi:lightbulb-group-outline","amber","lights"),Dt($("views.climate",t),$("more.climate_summary",t,{count:d}),"mdi:thermostat","red","climate"),Dt($("views.security",t),$("more.security_summary",t,{count:u}),"mdi:shield-home-outline","blue","security"),Dt($("views.sensors",t),$("more.sensors_summary",t,{count:h}),"mdi:chart-box-outline","teal","sensors"),Dt($("views.calendar",t),$("more.calendar_summary",t),"mdi:calendar-month-outline","purple","calendar"),Dt($("views.automations",t),$("more.automations_summary",t,{count:p}),"mdi:robot-outline","primary","automations")],E=Pt(e,i);E&&k.push(Dt($("views.weather",t),$("more.weather_summary",t),"mdi:weather-partly-cloudy","blue","weather",12,{liveMetric:"weather",liveConfig:{weather_entity:E,home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],home_alert_min_level:i?.weather?.home_alert_min_level||"yellow",excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle"}}));let x=[ie($("system.quick_access",t),"mdi:wrench-outline"),Dt($("views.system",t),w?b.length>0?b.slice(0,2).join(" \xB7 "):$("system.backup_attention",t):$("system.all_healthy",t),"mdi:cog-outline",w?m.lowBatteryEntities.length>0||y?"red":"orange":"green","system",12,{...w?{showBadge:!0,badgeColor:m.lowBatteryEntities.length>0||y?"red":"orange",badgeCount:v}:{},liveMetric:"system_summary",liveConfig:f}),Dt($("views.devices",t),$("system.devices_count",t,{count:g.length}),"mdi:devices","primary","system_devices",12),Dt($("system.open_settings",t),$("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard",12)],C=[{type:"grid",column_span:1,cards:k},{type:"grid",column_span:1,cards:x}],S=De(i,t,{hasEnergy:s,hasVehicles:l},2);return S&&C.push(S),{title:$("views.more",t),path:"more",icon:"mdi:dots-horizontal-circle-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:C}}function Xs(i,e){return e.map(t=>t.startsWith("scene.")||t.startsWith("script.")?{type:"custom:mj-scene-card",entity:t,grid_options:{columns:6}}:de(i,t,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))}function Qs(i,e,t){let n=Me(i,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},{vehicles:a,vehicleEntityIdSet:o}=Le(e,i),s=Ze(e,i,o),l=a.length>0,c=i?.lighting?.all_lights_entity||null,d=vs(e,t,i,{excludedVehicleEntitySet:o}).filter(j=>j!==c),u=[],h=[],p=[],g=[],m=[],f=[],b=[],_=[],y=[],v=[],w=[];for(let j of d){let z=$t(j),Y=j.toLowerCase();z==="light"?u.push(j):z==="scene"||z==="script"||z==="input_boolean"||z==="switch"&&Y.includes("adaptive_lighting")?h.push(j):z==="climate"||z==="humidifier"||z==="water_heater"?p.push(j):z==="cover"?g.push(j):z==="fan"?m.push(j):z==="media_player"?f.push(j):z==="camera"?b.push(j):z==="button"?v.push(j):bs(e,j)?_.push(j):ys(e,j)?y.push(j):(z==="switch"||z==="lock"||z==="valve"||z==="vacuum"||z==="lawn_mower"||z==="select"||z==="number")&&w.push(j)}let k=new Set;for(let j of g){let z=Ca(e,j);z&&k.add(z)}let E=j=>new Set(j.map(z=>Te(e,z)?.device_id).filter(Boolean)),x=E([...p,...g,...m]),C=E(f),S=E(b),T=[],L=[],A=[],I=[];for(let j of v){if(k.has(j))continue;let z=Te(e,j)?.device_id,Y=j.toLowerCase();z&&x.has(z)||Y.includes("blind")||Y.includes("cover")?T.push(j):z&&C.has(z)||Y.includes("song")||Y.includes("media")?L.push(j):z&&S.has(z)||Y.includes("siren")||Y.includes("camera")?A.push(j):I.push(j)}let N=[],D=[];for(let j of w){let z=Te(e,j)?.device_id;z&&x.has(z)?N.push(j):D.push(j)}let R=new Set(h.filter(j=>j.startsWith("scene.")).map(j=>j.split(".")[1])),P=h.filter(j=>j.startsWith("script.")?!R.has(j.split(".")[1]):!0),B=Ea(e,u,i?.lighting?.priority_labels),X=[];if(B.length>0){let j=B.length>1?[{type:"button",text:$("rooms.turn_off_area_lights",n),icon:"mdi:lightbulb-off-outline",visibility:[St(B.map(Y=>Ve(Y,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:B}}}]:void 0,z=[ie($("rooms.lights",n),"mdi:lightbulb-group-outline",{badges:j}),...B.map(Y=>de(e,Y,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))];P.length>0&&z.push(...Xs(e,P)),X.push({type:"grid",cards:z})}else P.length>0&&X.push({type:"grid",cards:[ie($("lights.scenes",n),"mdi:palette-outline"),...Xs(e,P)]});if(p.length+g.length+m.length+N.length+T.length>0){let z=p.length+m.length>=2?{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}:{useEntityNameOnly:!0,inlineControl:!0},Y=[ie($("rooms.climate_and_comfort",n),"mdi:thermostat"),...p.map(ae=>de(e,ae,z)),...g.map(ae=>gi(e,ae,{useEntityNameOnly:!0})),...m.map(ae=>de(e,ae,z)),...N.map(ae=>{let pe=ae.startsWith("select.");return de(e,ae,{useEntityNameOnly:!0,compact:!pe,featuresPosition:pe?"bottom":void 0,gridOptions:{columns:6}})}),...T.map(ae=>de(e,ae,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];X.push({type:"grid",cards:Y})}if(f.length+L.length>0){let j=[ie($("rooms.media",n),"mdi:speaker"),...f.map(z=>ri(e,z,{useEntityNameOnly:!0,gridOptions:{columns:12}})),...L.map(z=>de(e,z,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];X.push({type:"grid",cards:j})}if(b.length>0||A.length>0||_.length>0||y.length>0){let j=b.length>0?$("rooms.cameras_and_sensors",n):$("rooms.environment",n),z=[ie(j,b.length>0?"mdi:cctv":"mdi:chart-line"),...b.map(Y=>Di(Y)),...A.map(Y=>de(e,Y,{useEntityNameOnly:!0,compact:!0,color:"orange",gridOptions:{columns:6}})),..._.map(Y=>Qn(e,Y,{useEntityNameOnly:!0})),...y.map(Y=>de(e,Y,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];X.push({type:"grid",cards:z})}if(D.length>0||I.length>0){let j=[ie($("rooms.switches_and_controls",n),"mdi:toggle-switch-outline"),...D.map(z=>de(e,z,{useEntityNameOnly:!0,inlineControl:!0})),...I.map(z=>de(e,z,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];X.push({type:"grid",cards:j})}let J=xs(e,t,i),F=Qe(i);i?.rooms?.show_device_shortcut!==!1&&J.length>0&&(F?X.push({type:"grid",cards:[ie($("rooms.devices",n),"mdi:devices"),{type:"custom:mj-nav-tile-card",title:$("rooms.devices_in_area",n,{area:r.name}),subtitle:$("system.devices_count",n,{count:J.length}),icon:"mdi:devices",color:"primary",navigation_path:"#room-devices",grid_options:{columns:12}}]}):X.push({type:"grid",cards:[ie($("rooms.devices",n),"mdi:devices"),{type:"custom:mj-devices-card",area_id:r.area_id,low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,...Si(i),excluded_devices:i?.exclusions?.devices||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:12}}]})),X.length===0&&X.push({type:"grid",cards:[ze($("rooms.no_entities",n),r.icon||"mdi:home-outline")]});let ee=Oi([fi(i,n,{hasEnergy:s,hasVehicles:l}),F&&i?.rooms?.show_device_shortcut!==!1&&J.length>0?Vs(e,r,J,i,n):null],3);return ee&&X.push(ee),{title:r.name,path:`room_${t}`,icon:r.icon||"mdi:home-outline",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:X}}function oi(i,e,t,n=null){return{hasEnergy:Ze(i,e,n),hasVehicles:t.length>0}}function Ma(i,e,t,n,r,a={}){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=mi(i,e,t),c=Number(a.columnSpan??3),d=[];for(let u of o){let h=[ie(u.floor.name,Wt(u.floor))];for(let p of u.areaGroups){h.push(ai(p.area,{headingStyle:"subtitle"}));for(let g of p.entities)h.push(r(g,!0))}d.push({type:"grid",column_span:c,cards:h})}if(s.length>0){let u=[ie($("rooms.other_areas",n),"mdi:home-group")];for(let h of s){u.push(ai(h.area,{headingStyle:"subtitle"}));for(let p of h.entities)u.push(r(p,!0))}d.push({type:"grid",column_span:c,cards:u})}return l.length>0&&d.push({type:"grid",column_span:c,cards:[ie(a.title||$("rooms.other_areas",n),a.icon||"mdi:home-outline"),...l.map(u=>r(u,!1))]}),d}function Js(i,e){let t=Me(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a={excludedVehicleEntitySet:r},o=Pi(e,i,r),s=ue(e,"scene",i,a),l=i?.lighting?.all_lights_entity,c=l&&e?.states?.[l]?l:o,d=[];if(o.length>0){let b=o.map(_=>Ve(_,"on"));d.push({type:"grid",column_span:3,visibility:[St(b)],cards:[ie($("sections.active_lights",t),"mdi:lightbulb-on-outline",{badges:[{type:"button",text:$("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:c}}}]}),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:[{kind:"active_lights",entities:o,master_entity:l||"",navigation_path:Qe(i)?"#active-lights":"lights"}],grid_options:{columns:"full"}}]})}if(s.length>0){let b=s.map(_=>{let y=dt(e,_),v=y&&e?.areas?.[y]?.name?e.areas[y].name:"",w={type:"custom:mj-scene-card",entity:_,grid_options:{columns:6}};return v&&(w.subtitle=v),w});d.push({type:"grid",column_span:3,cards:[ie($("lights.scenes",t),"mdi:palette-outline"),...b]})}let{floorSections:u,unassignedAreaGroups:h,unassignedEntities:p}=mi(e,o,i),g=b=>{let _=b.entities.length>1?[{type:"button",text:$("rooms.turn_off_area_lights",t),icon:"mdi:lightbulb-off-outline",visibility:[St(b.entities.map(y=>Ve(y,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:b.entities}}}]:void 0;return[ai(b.area,{headingStyle:"subtitle",badges:_}),...b.entities.map(y=>de(e,y,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))]};for(let b of u){let _=[ie(b.floor.name,Wt(b.floor)),...b.areaGroups.flatMap(g)];d.push({type:"grid",column_span:3,cards:_})}h.length>0&&d.push({type:"grid",column_span:3,cards:[ie($("rooms.other_areas",t),"mdi:home-group"),...h.flatMap(g)]}),p.length>0&&d.push({type:"grid",column_span:3,cards:[ie($("lights.unassigned",t),"mdi:lightbulb-group-outline"),...p.map(b=>de(e,b,{featuresPosition:"bottom",gridOptions:{columns:6}}))]}),d.length===0&&d.push({type:"grid",column_span:3,cards:[ze($("lights.no_lights",t),"mdi:lightbulb-off-outline")]});let m=er(e,i,t,o,{includeFullViewButton:!1}),f=Oi([fi(i,t,oi(e,i,n,r)),m],3);return f&&d.push(f),{title:$("views.lights",t),path:"lights",icon:"mdi:lightbulb-group-outline",type:"sections",max_columns:3,dense_section_placement:!0,sections:d}}function Zs(i,e){let t=Me(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a={excludedVehicleEntitySet:r},o=[...ue(e,"climate",i,a),...ue(e,"cover",i,a),...ue(e,"fan",i,a),...ue(e,"humidifier",i,a),...ue(e,"water_heater",i,a)],s=Ma(e,o,i,t,(c,d)=>c.startsWith("cover.")?gi(e,c,{useEntityNameOnly:d,gridOptions:{columns:6}}):de(e,c,{useEntityNameOnly:d,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}),{title:$("climate.thermostats",t),icon:"mdi:thermostat"});s.length===0&&s.push({type:"grid",cards:[ze($("climate.no_devices",t),"mdi:thermostat-off")]});let l=De(i,t,oi(e,i,n,r),3);return l&&s.push(l),{title:$("views.climate",t),path:"climate",icon:"mdi:thermostat",type:"sections",max_columns:3,dense_section_placement:!0,sections:s}}function el(i,e){let t=Me(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a=Kn(e,i,r),o=e?.entities||{},s=a.filter(u=>o[u]?.platform==="music_assistant"),l=a.filter(u=>o[u]?.platform!=="music_assistant"),c=[];if(s.length>0){let u=e?.devices||{},h=null;for(let p of s){let g=o[p],m=g?.device_id?u[g.device_id]:null,f=g?.config_entry_id||m?.primary_config_entry||(Array.isArray(m?.config_entries)?m.config_entries[0]:null)||null;if(f){h=f;break}}c.push({type:"grid",column_span:3,cards:[{type:"custom:mj-music-card",language:t,default_tab:"library",entities:s,...h?{config_entry_id:h}:{},excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full",rows:"auto"}}]}),l.length>0&&c.push({type:"grid",column_span:3,cards:[ie($("media.other_players",t),"mdi:television-speaker"),...l.map(p=>ri(e,p,{gridOptions:{columns:12}}))]})}else{if(a.length>0){let u=[],h=[];for(let p of a){let f=(e?.states?.[p]?.attributes?.device_class==="tv"?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(b=>Ve(p,b));u.push(...f),h.push(ri(e,p,{gridOptions:{columns:12},visibility:[St(f)]}))}c.push({type:"grid",column_span:3,visibility:[St(u)],cards:[ie($("sections.playing_now",t),"mdi:speaker-play",{badges:[{type:"button",text:$("actions.pause_all",t),icon:"mdi:pause",tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:a}}}]}),...h]})}c.push(...Ma(e,a,i,t,(u,h)=>ri(e,u,{useEntityNameOnly:h,gridOptions:{columns:12}}),{title:$("media.unassigned",t),icon:"mdi:speaker-multiple"}))}c.length===0&&c.push({type:"grid",cards:[ze($("media.no_players",t),"mdi:speaker-off")]});let d=De(i,t,oi(e,i,n,r),3);return d&&c.push(d),{title:$("views.media",t),path:"media",icon:"mdi:speaker-multiple",type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}var dh=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","vibration","problem"]);function uh(i,e){let t=i?.states?.[e],n=String(t?.attributes?.friendly_name||e).trim(),r=dt(i,e),a=r&&i?.areas?.[r]?.name?String(i.areas[r].name).trim():"",o=Te(i,e),s="";if(o?.device_id){let u=o.device_id,h=new Set;for(;u&&!h.has(u);){h.add(u);let p=i?.devices?.[u];if(!p)break;let g=String(p.name_by_user||p.name||"").trim();g&&(s=g),u=p.parent_device_id||p.via_device_id_parent||null}}let l=n;if(s&&!l.toLowerCase().includes(s.toLowerCase())&&l.toLowerCase()!==a.toLowerCase()&&(l=`${s} ${l}`),!a)return l;if(l.toLowerCase().startsWith(a.toLowerCase())){let u=l.slice(a.length).replace(/^[\s\-–—·:]+/,"").trim();if(u.length>=2)l=u.charAt(0).toUpperCase()+u.slice(1);else return a}let c=l.replace(/\s+sensor$/i,"").trim(),d=c.length>=2?c:l;return`${a} \xB7 ${d}`}function tl(i,e){let t=Me(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a={excludedVehicleEntitySet:r},o=ue(e,"camera",i,a),s=ue(e,"lock",i,a),l=ue(e,"alarm_control_panel",i,a),c=Ss(e,i,r),d=Yn(e,i,r),u=ue(e,"button",i,a),h=new Map,p=new Map,g=new Set,m=new Set(o.map(S=>Te(e,S)?.device_id).filter(Boolean));for(let S of d){let T=Te(e,S)?.device_id;T&&m.has(T)&&(g.add(S),h.has(T)||h.set(T,[]),h.get(T).push(S))}for(let S of u){let T=Te(e,S)?.device_id;T&&m.has(T)&&S.toLowerCase().includes("siren")&&p.set(T,S)}let f=ue(e,"valve",i,a),b=Array.from(new Set([...s,...f,...c,...d.filter(S=>{if(g.has(S))return!1;let T=e?.states?.[S]?.attributes?.device_class||"";return dh.has(T)})])),_=d.filter(S=>!g.has(S)&&!b.includes(S)),y=Array.from(g),v=[],w=Qe(i),k=[];b.length>0&&k.push({kind:"security_perimeter",entities:b,...w?{navigation_path:"#security-perimeter"}:{}});let E=Array.from(new Set([..._,...y]));if(E.length>0&&k.push({kind:"security_presence",entities:E,...w?{navigation_path:"#security-activity"}:{}}),k.length>0||l.length>0){let S=[ie($("security.overview",t),"mdi:shield-home-outline"),...l.map(T=>({type:"alarm-panel",entity:T,grid_options:{columns:12}}))];k.length>0&&S.push({type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:k,grid_options:{columns:"full"}}),v.push({type:"grid",column_span:2,cards:S})}for(let S of o){let L=Te(e,S)?.device_id,A=dt(e,S),I=A?e?.areas?.[A]:null,N=I?.name||e?.states?.[S]?.attributes?.friendly_name||S,R=((L?h.get(L):null)||[]).slice(0,4).map(B=>({type:"entity",entity:B,show_state:!1,tap_action:{action:"more-info"}})),P=L?p.get(L):null;if(P){let B=e?.states?.[P]?.attributes?.friendly_name||$("security.siren",t);R.push({type:"button",icon:"mdi:bullhorn-outline",text:B,tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:P},confirmation:{text:$("confirm.siren",t,{name:B})}}})}v.push({type:"grid",column_span:o.length===1?2:1,cards:[ie(N,"mdi:cctv",{navigationPath:I?`room_${I.area_id}`:void 0,badges:R}),Di(S)]})}b.length>0&&v.push({type:"grid",column_span:2,cards:[ie($("security.doors_and_safety",t),"mdi:shield-lock-outline"),...b.map(S=>{let T=S.startsWith("lock.")||S.startsWith("valve.");return de(e,S,{name:uh(e,S),compact:!T,inlineControl:T,gridOptions:T?{columns:12}:{columns:6}})})]}),_.length>0&&v.push(...Ma(e,_,i,t,(S,T)=>de(e,S,{useEntityNameOnly:T,compact:!0,gridOptions:{columns:6}}),{title:$("security.indoor_activity",t),icon:"mdi:motion-sensor",columnSpan:2})),v.length===0&&v.push({type:"grid",column_span:2,cards:[ze($("security.no_devices",t),"mdi:shield-check-outline")]});let x=[Us(e,i,t,b),Ws(e,i,t,E)].filter(Boolean);x.length>0&&v.push({type:"grid",column_span:2,cards:x});let C=De(i,t,oi(e,i,n,r),2);return C&&v.push(C),{title:$("views.security",t),path:"security",icon:"mdi:shield-home-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:v}}function il(i,e){let t=Me(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a=ue(e,"calendar",i),o=ue(e,"todo",i),s=[];a.length>0&&s.push({type:"grid",column_span:o.length>0?1:2,cards:[ie($("calendar.schedule",t),"mdi:calendar-month-outline"),{type:"calendar",initial_view:"listWeek",entities:a,grid_options:{columns:"full"}}]}),o.length>0&&s.push({type:"grid",column_span:a.length>0?1:2,cards:[ie($("calendar.todo_lists",t),"mdi:checkbox-marked-outline"),...o.map(c=>({type:"todo-list",entity:c,hide_completed:!0}))]}),s.length===0&&s.push({type:"grid",column_span:2,cards:[ze($("calendar.no_calendars",t),"mdi:calendar-blank-outline")]});let l=De(i,t,oi(e,i,n,r),2);return l&&s.push(l),{title:$("views.calendar",t),path:"calendar",icon:"mdi:calendar-month-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:s}}function nl(i,e){let t=Me(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),o=[{type:"grid",column_span:3,cards:[{type:"custom:mj-sensors-card",show_filters:!0,excluded_entities:Array.from(new Set([...i?.exclusions?.entities||[],...Array.from(r)])),excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}],s=De(i,t,oi(e,i,n,r),3);return s&&o.push(s),{title:$("views.sensors",t),path:"sensors",icon:"mdi:chart-box-outline",type:"sections",max_columns:3,sections:o}}function rl(i,e){let t=Me(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a=[{type:"grid",column_span:3,cards:[{type:"custom:mj-automations-card",show_filters:!0,excluded_entities:i?.exclusions?.entities||[],grid_options:{columns:"full"}}]}],o=De(i,t,oi(e,i,n,r),3);return o&&a.push(o),{title:$("views.automations",t),path:"automations",icon:"mdi:robot-outline",type:"sections",max_columns:3,sections:a}}function al(i,e){let t=Me(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a=[{type:"grid",column_span:2,cards:[{type:"custom:mj-weather-card",entity:"",home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],mode:"full",outdoor_entities:i?.weather?.outdoor_entities||[],outdoor_area_ids:i?.weather?.outdoor_area_ids||[],excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle",grid_options:{columns:"full"}}]}],o=De(i,t,oi(e,i,n,r),2);return o&&a.push(o),{title:$("views.weather",t),path:"weather",icon:"mdi:weather-partly-cloudy",type:"sections",max_columns:2,sections:a}}function ol(i,e,t,n=null){return{hasEnergy:Ze(i,e,n),hasVehicles:t.length>0}}function _i(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function sl(i,e){let t=Me(i,e),n=Le(e,i),{vehicles:r}=n,a=Wn(e,i),o=Xn(e,i,n),s=yt(i,n),l=[];l.push({type:"grid",column_span:1,cards:[{type:"custom:mj-system-health-card",mode:"attention",max_items_per_group:6,show_heading:!0,...s,grid_options:{columns:"full"}}]});let c=[ie($("system.quick_access",t),"mdi:wrench-outline"),_i($("views.devices",t),$("system.devices_count",t,{count:a.length}),"mdi:devices","primary","system_devices"),_i($("views.batteries",t),o.lowBatteryEntities.length>0?$("system.low_batteries_count",t,{count:o.lowBatteryEntities.length}):$("system.all_good",t),o.lowBatteryEntities.length>0?"mdi:battery-alert":"mdi:battery-check-outline",o.lowBatteryEntities.length>0?"red":"green","system_batteries",6,{...o.lowBatteryEntities.length>0?{badgeColor:"red",badgeCount:o.lowBatteryEntities.length}:{},liveMetric:"low_batteries",liveConfig:s})];i?.system?.show_updates!==!1&&c.push(_i($("views.updates",t),o.pendingUpdateEntities.length>0?$("system.updates_count",t,{count:o.pendingUpdateEntities.length}):$("system.all_good",t),"mdi:update",o.pendingUpdateEntities.length>0?"blue":"green","system_updates",6,{...o.pendingUpdateEntities.length>0?{badgeColor:"blue",badgeCount:o.pendingUpdateEntities.length}:{},liveMetric:"pending_updates",liveConfig:s})),i?.system?.show_unavailable!==!1&&c.push(_i($("views.unavailable",t),o.unavailableEntities.length>0?$("system.unavailable_count",t,{count:o.unavailableEntities.length}):$("system.all_good",t),o.unavailableEntities.length>0?"mdi:cloud-off-outline":"mdi:check-circle-outline",o.unavailableEntities.length>0?"orange":"green","system_unavailable",6,{...o.unavailableEntities.length>0?{badgeColor:"orange",badgeCount:o.unavailableEntities.length}:{},liveMetric:"unavailable",liveConfig:s})),i?.system?.show_repairs!==!1&&c.push(_i($("views.repairs",t),$("system.ha_admin",t),"mdi:wrench-check-outline","neutral","/config/repairs"));let d=Object.keys(e?.states||{}).find(p=>p.startsWith("sensor.")&&p.includes("backup")&&p.includes("last_successful")),u=Object.keys(e?.states||{}).find(p=>p.startsWith("sensor.")&&p.includes("backup")&&p.includes("manager_state"));if(d||u){let p=d?e.states[d]?.state:null,g=u?e.states[u]?.state:null,m=d?!!(p&&p!=="unknown"&&p!=="unavailable"&&g!=="error"):!!(g&&g!=="unknown"&&g!=="unavailable"&&g!=="error"),f=m?$("system.backup_ok",t):$("system.backup_attention",t);if(m&&p){let b=new Date(p);if(!Number.isNaN(b.getTime())){let _=String(b.getHours()).padStart(2,"0"),y=String(b.getMinutes()).padStart(2,"0");f=`${$("system.backup_ok",t)} \xB7 ${_}:${y}`}}c.push(_i($("system.backup_title",t),f,m?"mdi:cloud-check-outline":"mdi:cloud-alert-outline",m?"green":"orange","/config/backup",6,{...m?{}:{showBadge:!0,badgeColor:"red"},liveMetric:"backup",liveConfig:s}))}c.push(_i($("system.open_settings",t),$("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard")),l.push({type:"grid",column_span:1,cards:c});let h=De(i,t,ol(e,i,r,n.vehicleEntityIdSet),2);return h&&l.push(h),{title:$("views.system",t),path:"system",icon:"mdi:cog-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function ll(i,e,t){let n=Me(i,e),r=Le(e,i),{vehicles:a,vehicleEntityIdSet:o}=r,s=yt(i,r),l=ol(e,i,a,o),c=[];if(t==="devices"){c.push({type:"grid",column_span:3,cards:[{type:"custom:mj-devices-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,show_unassigned:!0,...Si(i,r),excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]});let u=De(i,n,l,3);return u&&c.push(u),{title:$("views.devices",n),path:"system_devices",icon:"mdi:devices",subview:!0,type:"sections",max_columns:3,sections:c}}if(t==="batteries"){c.push({type:"grid",column_span:3,cards:[{type:"custom:mj-batteries-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,excluded_entities:i?.exclusions?.entities||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]});let u=De(i,n,l,3);return u&&c.push(u),{title:$("views.batteries",n),path:"system_batteries",icon:"mdi:battery",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}if(t==="updates"){c.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"updates",show_heading:!0,...s,grid_options:{columns:"full"}}]});let u=De(i,n,l,2);return u&&c.push(u),{title:$("views.updates",n),path:"system_updates",icon:"mdi:update",subview:!0,type:"sections",max_columns:2,sections:c}}c.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"unavailable",show_heading:!0,...s,grid_options:{columns:"full"}}]});let d=De(i,n,l,2);return d&&c.push(d),{title:$("views.unavailable",n),path:"system_unavailable",icon:"mdi:alert-circle-outline",subview:!0,type:"sections",max_columns:2,sections:c}}function cl(i,e){if(!e||!i?.states?.[e])return!1;let t=i.states[e].state;return t!=="unknown"&&t!=="unavailable"&&t!==""}function dl(i,e,t){let n=i?.entities?.[e],r=n?.name||n?.original_name;if(r&&String(r).trim())return String(r).trim();let a=i?.states?.[e]?.attributes?.friendly_name||e;if(t&&a.toLowerCase().startsWith(t.toLowerCase())){let o=a.slice(t.length).replace(/^[\s\-–:]+/,"").trim();if(o)return o.charAt(0).toUpperCase()+o.slice(1)}return a}function ul(i){return(i.batterySectionEntities||[]).find(e=>{let t=e.toLowerCase();return t.includes("mileage")||t.includes("odometer")})}function hh(i,e){let t=[];if(e.plug&&i?.states?.[e.plug]&&(e.plug.startsWith("binary_sensor.")?t.push(Ve(e.plug,"on")):(t.push(Ve(e.plug,"plugged")),t.push(Ve(e.plug,"connected")))),e.charging&&i?.states?.[e.charging]&&(e.charging.startsWith("binary_sensor.")?t.push(Ve(e.charging,"on")):(t.push(Ve(e.charging,"charging")),t.push(Ve(e.charging,"Charging")))),t.length!==0)return t.length===1?t:[St(t)]}function ph(i,e,t){return dl(i,e,t).replace(/^Auto seat climate\s+/i,"Auto seat ").replace(/^Auto steering wheel heater$/i,"Auto wheel heat").replace(/^Steering wheel heater$/i,"Wheel heater").replace(/^Seat heater\s+/i,"Seat ").trim()}function hl(i,e,t={}){let{navigationPath:n="",showDetails:r=!1}=t,a=e.slots||{},o=a.chargeLimitMax||(a.chargingNumbers||[]).find(p=>/(limit|target)/i.test(p)&&!/min/i.test(p)),s=a.chargeLimitMin||null,l=(a.climateControls||[]).find(p=>p.startsWith("button.")&&i?.states?.[p]),c=(a.securityCovers||[]).find(p=>p.toLowerCase().includes("trunk")),d=(a.remoteButtons||[]).find(p=>p.toLowerCase().includes("wake")),u=ul(a),h={type:"custom:mj-vehicle-card",name:e.name,icon:e.icon||"mdi:car-electric",show_details:r,grid_options:{columns:"full"}};return n&&(h.navigation_path=n),a.battery&&(h.battery_entity=a.battery),a.range&&(h.range_entity=a.range),o&&(h.charge_limit_entity=o),s&&(h.charge_limit_min_entity=s),a.charging&&(h.charging_entity=a.charging),a.plug&&(h.plug_entity=a.plug),a.chargePower&&(h.charge_power_entity=a.chargePower),a.chargeTimeRemaining&&(h.charge_time_entity=a.chargeTimeRemaining),a.location&&(h.location_entity=a.location),a.timeToArrival&&(h.time_to_arrival_entity=a.timeToArrival),a.distanceToArrival&&(h.distance_to_arrival_entity=a.distanceToArrival),a.primaryLock&&(h.lock_entity=a.primaryLock),a.climate&&(h.climate_entity=a.climate),a.hvacBinary&&(h.hvac_entity=a.hvacBinary),l&&(h.preheat_button_entity=l),a.insideTemperature&&(h.inside_temp_entity=a.insideTemperature),a.outsideTemperature&&(h.outside_temp_entity=a.outsideTemperature),u&&(h.mileage_entity=u),a.securityDoorsAndWindows?.length>0&&(h.doors_windows_entities=a.securityDoorsAndWindows),a.chargingSwitches?.[0]&&(h.charge_switch_entity=a.chargingSwitches[0]),a.chargingButtons?.[0]&&(h.charge_button_entity=a.chargingButtons[0]),c&&(h.trunk_entity=c),d&&(h.wake_button_entity=d),h}function pl(i,e){let t=Me(i,e),{vehicles:n,vehicleEntityIdSet:r}=Le(e,i),a=Ze(e,i,r),o=n.length>0,s=[],l=[];for(let u of n){let h=u.slots;h.location&&e?.states?.[h.location]&&l.push(h.location),s.push({type:"grid",cards:[hl(e,u,{navigationPath:`vehicle_${u.slug}`,showDetails:!1})]})}let c=n.length===2?2:3;l.length>0&&s.push({type:"grid",column_span:c,cards:[ie($("vehicles.fleet_map",t),"mdi:map-marker-radius"),{type:"map",entities:l,aspect_ratio:"16:9",default_zoom:12,hours_to_show:24,grid_options:{columns:"full"}}]}),s.length===0&&s.push({type:"grid",cards:[ze($("vehicles.no_vehicles",t),"mdi:car-off")]});let d=De(i,t,{hasEnergy:a,hasVehicles:o},c);return d&&s.push(d),{title:$("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",type:"sections",max_columns:c,sections:s}}function ml(i,e,t){let n=Me(i,e),{vehicles:r,vehicleEntityIdSet:a}=Le(e,i),o=Ze(e,i,a),s=r.length>0,l=r.find(w=>w.slug===t)||r[0];if(!l)return{title:$("views.vehicles",n),path:`vehicle_${t}`,subview:!0,type:"sections",max_columns:3,sections:[{type:"grid",cards:[ze($("vehicles.no_vehicles",n),"mdi:car-off")]},De(i,n,{hasEnergy:o,hasVehicles:s},3)].filter(Boolean)};let c=l.slots,d=[],u=!!(c.location&&e?.states?.[c.location]);d.push({type:"grid",column_span:u?1:2,cards:[hl(e,l,{showDetails:!0})]}),u&&d.push({type:"grid",column_span:1,cards:[{type:"map",entities:[c.location],aspect_ratio:"16:11",default_zoom:15,hours_to_show:24,grid_options:{columns:"full"}}]});let h=hh(e,c),p=(c.chargingSensors||[]).filter(w=>cl(e,w)),g=ul(c),m=(c.batterySectionEntities||[]).filter(w=>w!==g&&cl(e,w)),f=[ie($("vehicles.charging_control",n),"mdi:ev-station"),...c.chargingNumbers.map(w=>de(e,w,{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",numericStyle:"slider",gridOptions:{columns:12}})),...c.chargingCoversAndLocks.map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...p.map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6},visibility:h})),...m.map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];f.length>1&&d.push({type:"grid",cards:f});let b=(c.climateControls||[]).filter(w=>!w.startsWith("button."));if(c.climate||b.length>0){let w=[ie($("vehicles.climate_and_comfort",n),"mdi:air-conditioner")];c.climate&&w.push(de(e,c.climate,{useEntityNameOnly:!0,inlineControl:!0}));for(let k of b){let E=k.startsWith("select."),x=ph(e,k,l.name);w.push(de(e,k,{name:x,compact:!E,featuresPosition:E?"bottom":void 0,gridOptions:{columns:6}}))}d.push({type:"grid",cards:w})}let _=[...c.securityLocks.filter(w=>w!==c.primaryLock),...c.securityCovers],y=(c.securityDoorsAndWindows||[]).map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,color:"red",gridOptions:{columns:6},visibility:[Ve(w,"on")]}));(_.length>0||y.length>0)&&d.push({type:"grid",cards:[ie($("vehicles.security_and_access",n),"mdi:car-door"),..._.map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...y]}),c.remoteButtons.length>0&&d.push({type:"grid",cards:[ie($("vehicles.remote_controls",n),"mdi:remote"),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:c.remoteButtons.map(w=>({entity:w,name:dl(e,w,l.name),color:"primary"})),grid_options:{columns:12}}]});let v=De(i,n,{hasEnergy:o,hasVehicles:s},2);return v&&d.push(v),{title:l.name,path:`vehicle_${l.slug}`,icon:l.icon,subview:!0,type:"sections",max_columns:2,dense_section_placement:!0,sections:d}}function mh(i,e){if(customElements.get(i))return;class t extends HTMLElement{static async generate(r,a){return e(r,a)}}customElements.define(i,t)}var gh=[["ll-strategy-dashboard-mj-home",(i,e)=>Es(Xe(i),e)],["ll-strategy-view-mj-home-home",(i,e)=>Gs(Xe(i),e)],["ll-strategy-view-mj-home-room",(i,e)=>Qs(Xe(i),e,i.area_id)],["ll-strategy-view-mj-home-energy",(i,e)=>Ps(Xe(i),e)],["ll-strategy-view-mj-home-vehicles",(i,e)=>pl(Xe(i),e)],["ll-strategy-view-mj-home-vehicle",(i,e)=>ml(Xe(i),e,i.vehicle_slug)],["ll-strategy-view-mj-home-more",(i,e)=>Ys(Xe(i),e)],["ll-strategy-view-mj-home-lights",(i,e)=>Js(Xe(i),e)],["ll-strategy-view-mj-home-climate",(i,e)=>Zs(Xe(i),e)],["ll-strategy-view-mj-home-media",(i,e)=>el(Xe(i),e)],["ll-strategy-view-mj-home-security",(i,e)=>tl(Xe(i),e)],["ll-strategy-view-mj-home-sensors",(i,e)=>nl(Xe(i),e)],["ll-strategy-view-mj-home-calendar",(i,e)=>il(Xe(i),e)],["ll-strategy-view-mj-home-automations",(i,e)=>rl(Xe(i),e)],["ll-strategy-view-mj-home-weather",(i,e)=>al(Xe(i),e)],["ll-strategy-view-mj-home-system",(i,e)=>sl(Xe(i),e)],["ll-strategy-view-mj-home-system-detail",(i,e)=>ll(Xe(i),e,i.detail_mode)]];for(let[i,e]of gh)mh(i,e);Ka();_o();fs();window.customStrategies=window.customStrategies||[];window.customStrategies.some(i=>i.type==="mj-home"&&i.strategyType==="dashboard")||window.customStrategies.push({type:"mj-home",strategyType:"dashboard",name:"MJ Home dashboard",description:"Unified, minimalist, registry-driven dashboard with native Tile-style cards and HA popups."});
