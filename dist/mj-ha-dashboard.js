var wr={en:{"card.name":"MJ Area card","card.description":"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, climate, and 1-tap light control.","status.lights_on":"{count} on","status.light_on":"1 on","status.lights_off":"All off","status.motion":"Motion","status.open":"Open","status.alert":"Alert","status.playing":"Playing","status.heating":"Heating","status.fan":"Fan active","action.toggle_lights":"Toggle lights","editor.area_id":"Area","editor.navigation_path":"Navigation path","editor.show_light_toggle":"Show light toggle button","editor.show_alerts":"Show active status tags","editor.show_color_glow":"Dynamic light color background","editor.show_brightness_bar":"Show subtle brightness bar","editor.enable_brightness_slide":"Horizontal slide to adjust brightness","editor.enable_hold_action":"Hold to turn off room lights & media"},da:{"card.name":"MJ Omr\xE5dekort","card.description":"Dynamisk omr\xE5dekort i native Tile-stil med lysfarve-/scene-gradient, lysstyrkeskalering, klima og 1-tryk lysstyring.","status.lights_on":"{count} t\xE6ndt","status.light_on":"1 t\xE6ndt","status.lights_off":"Slukket","status.motion":"Bev\xE6gelse","status.open":"\xC5ben","status.alert":"Alarm","status.playing":"Afspiller","status.heating":"Opvarmer","status.fan":"Bl\xE6ser aktiv","action.toggle_lights":"Skift lys","editor.area_id":"Omr\xE5de","editor.navigation_path":"Navigationssti","editor.show_light_toggle":"Vis lysknap","editor.show_alerts":"Vis aktive statusm\xE6rker","editor.show_color_glow":"Dynamisk baggrundsfarve fra lys","editor.show_brightness_bar":"Vis diskret lysstyrkelinje","editor.enable_brightness_slide":"Tr\xE6k vandret for at justere lysstyrke","editor.enable_hold_action":"Hold inde for at slukke lys & medier i rummet"}},ho=[255,193,7],oo=[{key:"alert",deviceClasses:["moisture","smoke","gas","carbon_monoxide","tamper","problem"],labelKey:"status.alert",icon:"mdi:alert-circle",tone:"danger",pulse:!0},{key:"open",deviceClasses:["door","window","garage_door","opening"],labelKey:"status.open",icon:"mdi:door-open",tone:"orange",pulse:!1},{key:"motion",deviceClasses:["motion","occupancy","presence"],labelKey:"status.motion",icon:"mdi:motion-sensor",tone:"warning",pulse:!1}];function Wl(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ht(i,e="en",t={}){let r=(wr[e]||wr.en)[i]??wr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function ni(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Li(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function $n(i){return Math.max(0,Math.min(255,Math.round(i)))}function so(i){let e=Math.max(1500,Math.min(8e3,Number(i)||2700))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[$n(t),$n(n),$n(r)]}function Gl(i){let e=i?.attributes||{};return Array.isArray(e.rgb_color)&&e.rgb_color.length===3?{rgb:e.rgb_color.map(t=>$n(t)),hasExplicitColor:!0}:e.color_temp_kelvin?{rgb:so(e.color_temp_kelvin),hasExplicitColor:!0}:e.color_temp?{rgb:so(Math.round(1e6/Number(e.color_temp))),hasExplicitColor:!0}:{rgb:ho,hasExplicitColor:!1}}function Kl(i,e){let t=i[0]-e[0],n=i[1]-e[1],r=i[2]-e[2];return Math.sqrt(t*t+n*n+r*r)}function lo(i){let e=Math.max(i[0],i[1],i[2]),t=Math.min(i[0],i[1],i[2]);return e===0?0:(e-t)/e}function Yl(i){if(!i.length)return[];let e=i.filter(a=>a.hasExplicitColor),n=[...e.length>0?e:i].sort((a,o)=>{let s=lo(a.rgb)*.7+a.brightnessRatio*.3;return lo(o.rgb)*.7+o.brightnessRatio*.3-s}),r=[];for(let a of n)if(!r.some(s=>Kl(s,a.rgb)<52)&&(r.push(a.rgb),r.length===3))break;return r}function Xl(i){let e=i?.attributes||{};if(e.brightness!==void 0&&e.brightness!==null)return!0;let t=Array.isArray(e.supported_color_modes)?e.supported_color_modes:[];return t.length===0?!1:t.some(n=>n&&n!=="onoff"&&n!=="unknown")}function Je(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function co(i,e=""){if(!i||i.state==="unavailable"||i.state==="unknown")return null;let t=Number(i.state);if(Number.isNaN(t))return null;let n=i.attributes?.unit_of_measurement||e,r=n==="%"?Math.round(t):Number(t.toFixed(1));return n==="%"?`${r}%`:`${r} ${n}`.trim()}function uo(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var xr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._hassThrottleTimerId=null,this._isDraggingBrightness=!1,this._dragThrottleTimerId=null,this._dragPostSettleTimerId=null,this._suppressNextClick=!1,this._cachedEntitiesRef=null,this._cachedDevicesRef=null,this._cachedExcludedKey="",this._cachedAreaId="",this._cachedAreaEntityIds=[]}connectedCallback(){this._config?.area_id&&this._hass&&this._evaluateAndRender(!1)}disconnectedCallback(){this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),this._dragPostSettleTimerId!==null&&(window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=null),this._isDraggingBrightness=!1}static getConfigForm(){return{schema:[{name:"area_id",required:!0,selector:{area:{}}},{name:"navigation_path",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"show_light_toggle",selector:{boolean:{}}},{name:"show_alerts",selector:{boolean:{}}},{name:"show_color_glow",selector:{boolean:{}}},{name:"show_brightness_bar",selector:{boolean:{}}},{name:"enable_brightness_slide",selector:{boolean:{}}},{name:"enable_hold_action",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ht(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e){let t=Object.keys(e?.areas||{})[0]||"";return{area_id:t,navigation_path:t?`room_${t}`:"",show_light_toggle:!0,show_alerts:!0,show_color_glow:!0,show_brightness_bar:!0}}setConfig(e){if(!e?.area_id&&!e?.area)throw new Error("area_id is required");let t=e.area_id||e.area;this._config={...e||{},area_id:t,navigation_path:e.navigation_path||`room_${t}`,show_light_toggle:e.show_light_toggle!==!1,show_alerts:e.show_alerts!==!1,show_color_glow:e.show_color_glow!==!1,show_brightness_bar:e.show_brightness_bar!==!1,enable_brightness_slide:e.enable_brightness_slide!==!1,enable_hold_action:e.enable_hold_action!==!1,excluded_entities:e.excluded_entities||[]},this._cachedAreaId="",this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){if(this._hass=e,!(!this._config?.area_id||this._isDraggingBrightness||!this.isConnected)){if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{this._hassThrottleTimerId=null,this.isConnected&&!this._isDraggingBrightness&&this._evaluateAndRender(!1)},150))}}_evaluateAndRender(e=!1){let t=this._computeSnapshot();!e&&t.signature===this._lastRenderSignature||(this._lastRenderSignature=t.signature,this._render(t))}_getAreaCandidateEntityIds(e,t){let n=e?.entities||null,r=e?.devices||null,a=this._config.excluded_entities||[],o=a.join(",");if(this._cachedEntitiesRef===n&&this._cachedDevicesRef===r&&this._cachedAreaId===t&&this._cachedExcludedKey===o)return this._cachedAreaEntityIds;let s=new Set(a),l=r||{},d=u=>{let p=null,h=!1,m=u||null,g=0,f=new Set;for(;m&&!f.has(m)&&g<6;){f.add(m);let b=l[m];if(!b)break;b.disabled_by!=null&&(h=!0),!p&&b.area_id&&(p=b.area_id),m=b.parent_device_id||null,g+=1}return{area:p,disabled:h}},c=[];if(n)for(let[u,p]of Object.entries(n)){if(s.has(u)||p?.hidden===!0||p?.hidden_by!=null||p?.disabled_by!=null||p?.entity_category==="diagnostic"||p?.entity_category==="config")continue;let h=p?.device_id?d(p.device_id):{area:null,disabled:!1};if(h.disabled)continue;(p?.area_id||h.area||null)===t&&c.push(u)}return this._cachedEntitiesRef=n,this._cachedDevicesRef=r,this._cachedAreaId=t,this._cachedExcludedKey=o,this._cachedAreaEntityIds=c,c}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:6,min_rows:2}}_computeSnapshot(){let e=this._hass,t=this._config.area_id,n=Wl(this._config,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},a=new Set(this._config.excluded_entities||[]),o=[],s=[],l=[],d=[],c=[],u=[],p=0,h=0,m=!1,g=!1,f=!1,b=!1,_=new Set;if(e?.entities&&e?.states){let q=this._getAreaCandidateEntityIds(e,t);for(let Y of q){let X=e.states[Y];if(!X)continue;let B=Y.split(".")[0];if(B==="light"){if(o.push(Y),X.state==="on"){let J=X.attributes?.brightness,H=J!=null?Math.max(.01,Math.min(1,Number(J)/255)):1;p+=H,Xl(X)&&(s.push(Y),h+=H);let V=Gl(X);u.push({rgb:V.rgb,hasExplicitColor:V.hasExplicitColor,brightnessRatio:H})}}else if(B==="climate"&&X.attributes?.hvac_action==="heating")f=!0;else if(B==="fan"&&X.state==="on")b=!0;else if(B==="media_player"){let J=X.attributes?.device_class==="tv";J&&c.push(String(X.state||"")),(X.state==="playing"||J&&X.state==="on")&&d.push({entityId:Y,isTv:J,title:String(X.attributes?.media_title||X.attributes?.app_name||"").trim(),source:String(X.attributes?.source||"").trim()})}else if(B==="binary_sensor"&&X.state==="on"&&this._config.show_alerts){let J=X.attributes?.device_class;for(let H of oo)H.deviceClasses.includes(J)&&_.add(H.key)}}}let y=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,v=new Set(["on","playing","paused","buffering","idle"]),w=c.length>0&&!c.some(q=>v.has(q));for(let q of d)!q.isTv&&w&&(q.title&&y.test(q.title)||q.source&&y.test(q.source))||(m=!0,q.isTv&&(g=!0),l.push(q.entityId));let x=u.length,E=x>0?p/x:0,S=Math.round(E*100),M=s.length>0?Math.max(1,Math.min(100,Math.round(h/s.length*100))):S,k=Yl(u),T=r.temperature_entity_id?co(e?.states?.[r.temperature_entity_id],"\xB0C"):null,L=r.humidity_entity_id?co(e?.states?.[r.humidity_entity_id],"%"):null,$=[];if(T&&$.push(T),L&&$.push(L),$.length===0)if(x>0){let q=x===1?Ht("status.light_on",n):Ht("status.lights_on",n,{count:x});$.push(S<100?`${q} \xB7 ${S}%`:q)}else m?$.push(Ht("status.playing",n)):o.length>0&&$.push(Ht("status.lights_off",n));let N=[];if(this._config.show_alerts){for(let q of oo)_.has(q.key)&&N.push({key:q.key,icon:q.icon,label:Ht(q.labelKey,n),tone:q.tone,pulse:q.pulse});m&&N.push({key:"playing",icon:g?"mdi:television-play":"mdi:music-note",label:Ht("status.playing",n),tone:"success",pulse:!1}),f&&N.push({key:"heating",icon:"mdi:fire",label:Ht("status.heating",n),tone:"danger",pulse:!1}),b&&N.push({key:"fan",icon:"mdi:fan",label:Ht("status.fan",n),tone:"teal",pulse:!1})}let I=N.slice(0,4),P=I.map(q=>`${q.key}:${q.icon}`).join(","),D=k.map(q=>q.join(",")).join(";"),R=`${n}|${r.name}|${r.icon}|${$.join("\xB7")}|${o.length}|${x}|${s.length}|${S}|${M}|${D}|${f?1:0}|${P}`;return{language:n,areaEntry:r,lightEntityIds:o,activeDimmableLightIds:s,activeMediaEntityIds:l,activeLightsCount:x,isAnyLightOn:x>0,averageBrightnessRatio:E,averageBrightnessPercent:S,dimmableAverageBrightnessPercent:M,sceneColors:k,isHeating:f,tempText:T,humidityText:L,metricText:$.join(" \xB7 "),statusBadges:I,signature:R}}_buildLightingStyles(e){if(!e.isAnyLightOn||!this._config.show_color_glow)return{cardBackground:"",cardBorder:"",iconBackground:"",iconForeground:"",barGradient:"",slideFill:"",slideEdge:""};let t=e.sceneColors.length>0?e.sceneColors:[ho],n=t[0],r=Math.max(.15,Math.min(1,e.averageBrightnessRatio)),a=.06+r*.14,o=.03+r*.07,s=.16+r*.24,l=.14+r*.16,d,c;t.length===1?(d=`linear-gradient(135deg, ${Je(n,a)} 0%, ${Je(n,o)} 100%), var(--ha-card-background, var(--card-background-color))`,c=`linear-gradient(90deg, ${Je(n,.55)}, ${Je(n,.92)})`):t.length===2?(d=`linear-gradient(125deg, ${Je(t[0],a)} 0%, ${Je(t[1],a)} 100%), var(--ha-card-background, var(--card-background-color))`,c=`linear-gradient(90deg, ${Je(t[0],.85)}, ${Je(t[1],.85)})`):(d=`linear-gradient(120deg, ${Je(t[0],a)} 0%, ${Je(t[1],a*.9)} 50%, ${Je(t[2],a)} 100%), var(--ha-card-background, var(--card-background-color))`,c=`linear-gradient(90deg, ${Je(t[0],.85)} 0%, ${Je(t[1],.85)} 50%, ${Je(t[2],.85)} 100%)`);let u=Je(n,s),p=Je(n,l),h=`rgb(${n[0]}, ${n[1]}, ${n[2]})`,m=`linear-gradient(90deg, ${Je(n,.18)} 0%, ${Je(n,.34)} 100%)`,g=Je(n,.82);return{cardBackground:d,cardBorder:u,iconBackground:p,iconForeground:h,barGradient:c,slideFill:m,slideEdge:g}}_turnOffRoomLightsAndMedia(e){this._hass&&(Li("medium"),e.isAnyLightOn&&e.lightEntityIds.length>0&&this._hass.callService("light","turn_off",{entity_id:e.lightEntityIds}),e.activeMediaEntityIds.length>0&&this._hass.callService("media_player","media_pause",{entity_id:e.activeMediaEntityIds}))}_toggleAreaLights(e,t){if(e.stopPropagation(),!this._hass||t.lightEntityIds.length===0)return;Li("light");let n=t.isAnyLightOn?"turn_off":"turn_on";this._hass.callService("light",n,{entity_id:t.lightEntityIds})}_render(e=null){if(!this.shadowRoot||!this._config?.area_id)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let t=e||this._computeSnapshot(),{areaEntry:n,isAnyLightOn:r,activeLightsCount:a,lightEntityIds:o,activeDimmableLightIds:s,averageBrightnessPercent:l,dimmableAverageBrightnessPercent:d,isHeating:c,metricText:u,statusBadges:p,language:h}=t,m=this._buildLightingStyles(t),g=this._config.show_light_toggle&&o.length>0,f=this._config.enable_brightness_slide!==!1&&s.length>0,b=r&&this._config.show_brightness_bar&&l>0,_=a>1?`<span class="light-count-dot">${a}</span>`:"",y=g?`
        <button
          type="button"
          class="action-circle ${r?"on":""}"
          aria-label="${ni(Ht("action.toggle_lights",h))}"
          aria-pressed="${r?"true":"false"}"
        >
          <ha-icon icon="${r?"mdi:lightbulb":"mdi:lightbulb-outline"}"></ha-icon>
          ${_}
        </button>
      `:"",v=p.length>0?`
          <div class="status-cluster">
            ${p.map(T=>`
                  <span
                    class="status-dot tone-${T.tone} ${T.pulse?"is-pulse":""}"
                    title="${ni(T.label)}"
                    aria-label="${ni(T.label)}"
                  >
                    <ha-icon icon="${ni(T.icon)}"></ha-icon>
                  </span>
                `).join("")}
          </div>
        `:"",w=r&&m.cardBackground?`background: ${m.cardBackground}; border-color: ${m.cardBorder};`:"",x=r&&m.iconBackground?`background: ${m.iconBackground}; color: ${m.iconForeground};`:"",E=f?`
        <div
          class="slide-fill"
          id="brightness-slide-fill"
          aria-hidden="true"
          style="width: ${d}%; background: ${m.slideFill||"rgba(255, 193, 7, 0.24)"}; box-shadow: inset -2px 0 0 ${m.slideEdge||"rgba(255, 193, 7, 0.85)"};"
        ></div>
        <div
          class="slide-pill"
          id="brightness-slide-pill"
          aria-hidden="true"
          style="${x}"
        >${d}%</div>
      `:"",S=b?`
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
        style="${w}"
        tabindex="0"
        role="button"
        aria-label="${ni(n.name)}"
      >
        ${E}
        <div class="top-row">
          <div class="room-icon" style="${x}">
            <ha-icon icon="${ni(n.icon||"mdi:home-outline")}"></ha-icon>
          </div>
          <div class="top-right">
            ${v}
            ${y}
          </div>
        </div>
        <div class="bottom-block">
          <div class="room-name">${ni(n.name)}</div>
          <div class="meta-line">
            ${u?`<span class="metrics ${c?"heating":""}">${ni(u)}</span>`:""}
          </div>
        </div>
        ${S}
      </ha-card>
    `;let M=this.shadowRoot.querySelector("ha-card");if(M){let T=!1,L=0,$=0,N=null,I="idle",P=d,D=d,R=null,q=this.shadowRoot.getElementById("brightness-slide-fill"),Y=this.shadowRoot.getElementById("brightness-slide-pill"),X=this.shadowRoot.getElementById("brightness-bar-fill"),B=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)},J=G=>{if(!this._hass||s.length===0)return;let ne=Math.max(1,Math.min(100,Math.round(G)));ne!==R&&(R=ne,this._hass.callService("light","turn_on",{entity_id:s,brightness_pct:ne}))},H=G=>{let ne=Math.max(1,Math.min(100,Math.round(G)));D=ne,q&&(q.style.width=`${ne}%`),X&&(X.style.width=`${ne}%`),Y&&(Y.textContent=`${ne}%`)},V=(G,ne)=>{if(B(),N!==null&&G.pointerId!==N)return;let ge=I;I="idle",N=null,ge==="sliding"&&(M.classList.remove("is-sliding"),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),ne||(J(D),Li("light")),this._dragPostSettleTimerId!==null&&window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=window.setTimeout(()=>{if(this._dragPostSettleTimerId=null,this._isDraggingBrightness=!1,this.isConnected&&this._hass){let we=this._computeSnapshot().signature;we!==this._lastRenderSignature&&(this._lastRenderSignature=we,this._render())}},320),window.setTimeout(()=>{this._suppressNextClick=!1},60))};M.addEventListener("pointerdown",G=>{G.button>0||G.target?.closest?.(".action-circle")||(T=!1,this._suppressNextClick=!1,L=G.clientX,$=G.clientY,N=G.pointerId,P=d,D=P,R=null,I=f?"pending":"idle",B(),this._config.enable_hold_action!==!1&&(this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,I!=="sliding"&&(I="cancelled",T=!0,this._turnOffRoomLightsAndMedia(t))},520)))}),M.addEventListener("pointermove",G=>{if(N===null||G.pointerId!==N)return;let ne=G.clientX-L,ge=G.clientY-$;if((Math.abs(ne)>10||Math.abs(ge)>10)&&B(),I==="pending"){if(Math.abs(ge)>=10&&Math.abs(ge)>=Math.abs(ne)){I="cancelled";return}if(Math.abs(ne)>=10&&Math.abs(ne)>Math.abs(ge)*1.2){I="sliding",this._isDraggingBrightness=!0,this._suppressNextClick=!0,M.classList.add("is-sliding"),Li("selection");try{M.setPointerCapture(G.pointerId)}catch{}}else return}if(I==="sliding"){G.stopPropagation();let we=Math.max(120,M.getBoundingClientRect().width),fe=ne-Math.sign(ne)*10,Se=Math.round(fe/(we*.85)*100),Ae=Math.max(1,Math.min(100,P+Se));H(Ae),this._dragThrottleTimerId===null&&(this._dragThrottleTimerId=window.setTimeout(()=>{this._dragThrottleTimerId=null,this._isDraggingBrightness&&J(D)},140))}}),M.addEventListener("pointerup",G=>V(G,!1)),M.addEventListener("pointercancel",G=>V(G,!0)),M.addEventListener("contextmenu",G=>{(T||I==="sliding")&&G.preventDefault()}),M.addEventListener("click",()=>{if(T||this._suppressNextClick){T=!1,this._suppressNextClick=!1;return}Li("selection"),uo(this._config.navigation_path)}),M.addEventListener("keydown",G=>{G.target?.closest?.(".action-circle")||(G.key==="Enter"||G.key===" ")&&(G.preventDefault(),Li("selection"),uo(this._config.navigation_path))})}let k=this.shadowRoot.querySelector(".action-circle");k?.addEventListener("click",T=>this._toggleAreaLights(T,t)),k&&r&&x&&k.setAttribute("style",x)}};customElements.get("mj-area-card")||customElements.define("mj-area-card",xr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-area-card")||window.customCards.push({type:"mj-area-card",name:"MJ Area card",description:"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, heating indicator, and 1-tap light control.",preview:!0});var Ql="mj_scene_palette_v1:",Jl="mj_home_scroll:",kr="mj_devices_card:",Er=":filter",Zl="mj_energy_price_card_prefs:";var po=!1;function ec(i,e=""){try{let t=window.localStorage?.getItem(i);return t??e}catch{return e}}function ri(i,e,t=""){let n=ec(i,t);return e instanceof Set?e.has(n)?n:t:Array.isArray(e)?e.includes(n)?n:t:n}function Ii(i,e){try{window.localStorage?.setItem(i,String(e))}catch{}}function mo(i){try{window.localStorage?.removeItem(i)}catch{}}function Mn(i,e=null){try{let t=window.localStorage?.getItem(i);if(!t)return e;let n=JSON.parse(t);return n??e}catch{return e}}function Cn(i,e){try{window.localStorage?.setItem(i,JSON.stringify(e))}catch{}}function Sr(i,e,t,n){if(!i||typeof i.length!="number")return;let r=[];for(let o=0;o<i.length;o+=1){let s=i.key(o);s&&s.startsWith(e)&&(!t||s.endsWith(t))&&r.push(s)}if(r.length<=n)return;let a=r.length-n;for(let o=0;o<a;o+=1)i.removeItem(r[o])}function go(i){let e=i?.areas;if(!(!e||typeof e!="object"))try{let t=window.localStorage;if(!t)return;let n=[];for(let r=0;r<t.length;r+=1){let a=t.key(r);if(!a||!a.startsWith(kr)||!a.endsWith(Er))continue;let o=a.slice(kr.length,a.length-Er.length);o!=="all_areas"&&!e[o]&&n.push(a)}for(let r of n)t.removeItem(r)}catch{}}function fo(){if(!po){po=!0;try{let i=window.localStorage;if(i){let e=[];for(let t=0;t<i.length;t+=1){let n=i.key(t);n&&n.startsWith(Ql)&&e.push(n)}for(let t of e)i.removeItem(t);Sr(i,kr,Er,40),Sr(i,Zl,"",16)}}catch{}try{Sr(window.sessionStorage,Jl,"",24)}catch{}}}var Tr=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--primary-text-color","--secondary-text-color","--primary-color","--accent-color","--divider-color","--ha-card-border-color","--ha-card-border-radius","--green-color","--success-color","--warning-color","--error-color","--info-color","--rgb-primary-text-color","--rgb-primary-color","--paper-font-body1_-_font-family"];function _o(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase()}function ce(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ke(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Ar(i,e,t=6){let n=[],r=new Set,a=e||null,o=0;for(;a&&!r.has(a)&&o<t;){r.add(a);let s=i?.devices?.[a];if(!s)break;n.push(s),a=s.parent_device_id||null,o+=1}return n}function Kt(i,e,t=void 0){if(!i||!e)return!1;let n={...t?{entity:t}:{},tap_action:e},r=new Event("hass-action",{bubbles:!0,composed:!0});return r.detail={config:n,action:"tap"},i.dispatchEvent(r)}function yi({hostElement:i,triggerElement:e,items:t=[],selectedValue:n="",ariaLabel:r="Select option",onSelect:a,onClose:o}){if(!e||!Array.isArray(t)||t.length===0)return()=>{};e.classList.add("is-open"),e.setAttribute("aria-expanded","true");let s=document.createElement("div"),l=typeof s.showPopover=="function";l?(s.setAttribute("popover","manual"),s.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:none;background:transparent;overflow:visible;pointer-events:auto;"):s.style.cssText="position:fixed;inset:0;z-index:10000;margin:0;padding:0;pointer-events:auto;";try{let E=i?window.getComputedStyle(i):null,S=document.querySelector("home-assistant"),M=S?window.getComputedStyle(S):null,k=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let T of Tr){let L=E?.getPropertyValue(T)?.trim()||M?.getPropertyValue(T)?.trim()||k?.getPropertyValue(T)?.trim()||"";L&&s.style.setProperty(T,L)}}catch{}let d=e.getBoundingClientRect(),c=Math.max(200,Math.min(280,Math.round(d.width+56))),u=Math.min(300,t.length*42+16),p=window.innerHeight-d.bottom-16,h=d.top-16,m=p<u&&h>p,g=Math.max(12,Math.min(window.innerWidth-c-12,Math.round(d.right-c))),f=m?`left:${g}px;bottom:${Math.max(12,Math.round(window.innerHeight-d.top+6))}px;width:${c}px;`:`left:${g}px;top:${Math.max(12,Math.round(d.bottom+6))}px;width:${c}px;`,b=s.attachShadow({mode:"open"});b.innerHTML=`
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
        transform-origin: ${m?"bottom right":"top right"};
        animation: mjDropdownMenuIn 160ms cubic-bezier(0.2, 0.9, 0.3, 1);
      }
      @keyframes mjDropdownMenuIn {
        from {
          opacity: 0;
          transform: scale(0.94) translateY(${m?"6px":"-6px"});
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
    <div class="dropdown-menu" id="dropdown-menu" role="listbox" style="${f}" aria-label="${ce(r)}">
      ${t.map((E,S)=>{let M=E.value===n,k=E.icon?`<ha-icon icon="${ce(E.icon)}"></ha-icon>`:"";return`
            <button
              type="button"
              role="option"
              aria-selected="${M?"true":"false"}"
              class="dropdown-option ${M?"is-selected":""}"
              data-option-index="${S}"
            >
              <span class="dropdown-option-main">
                ${k}
                <span class="dropdown-option-label">${ce(E.label)}</span>
              </span>
              ${M?'<ha-icon icon="mdi:check"></ha-icon>':""}
            </button>
          `}).join("")}
    </div>
  `;let _=l&&i?.shadowRoot?i.shadowRoot:document.body,y=!1,v=()=>{if(!y){if(y=!0,window.removeEventListener("keydown",w,!0),window.removeEventListener("resize",v),window.removeEventListener("location-changed",v),window.removeEventListener("hashchange",v),window.removeEventListener("scroll",x,!0),l)try{s.hidePopover()}catch{}s.parentNode&&s.parentNode.removeChild(s),e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"),typeof o=="function"&&o()}},w=E=>{E.key==="Escape"&&(E.preventDefault(),E.stopPropagation(),v())},x=E=>{let S=b.getElementById("dropdown-menu");S&&E.composedPath&&E.composedPath().includes(S)||v()};if(b.getElementById("menu-backdrop")?.addEventListener("click",E=>{E.stopPropagation(),v()}),b.querySelectorAll(".dropdown-option").forEach(E=>{E.addEventListener("click",S=>{S.stopPropagation();let M=Number(E.getAttribute("data-option-index")),k=t[M];v(),k&&typeof a=="function"&&a(k.value,k)})}),_.appendChild(s),l)try{s.showPopover()}catch{s.removeAttribute("popover"),s.style.zIndex="10000"}return window.addEventListener("keydown",w,!0),window.addEventListener("resize",v),window.addEventListener("location-changed",v),window.addEventListener("hashchange",v),window.addEventListener("scroll",x,{passive:!0,capture:!0}),v}function Ft(i){if(!i)return()=>{};let e=()=>{let r=i.scrollLeft>4,a=i.scrollLeft+i.clientWidth<i.scrollWidth-4;i.classList.toggle("has-more-left",r),i.classList.toggle("has-more-right",a)};i.addEventListener("scroll",e,{passive:!0});let t=null;typeof ResizeObserver=="function"&&(t=new ResizeObserver(e),t.observe(i));let n=window.requestAnimationFrame(e);return()=>{window.cancelAnimationFrame(n),i.removeEventListener("scroll",e),t&&(t.disconnect(),t=null)}}var tc=new Set(["by_area","recent","enabled","disabled"]),$r={en:{"card.name":"MJ Automations card","card.description":"Filterable automations directory with area grouping, active running count, and last-run times.","filter.recent":"Recent","filter.by_area":"By area","filter.running":"Running","filter.disabled":"Off","group.house_and_system":"House & system","group.other_areas":"Other areas","status.running":"Running","status.running_multi":"{count} running","time.just_now":"Just now","time.minutes_ago":"{count}m ago","time.hours_ago":"{count}h ago","time.days_ago":"{count}d ago","time.never":"Never triggered","state.off":"Off","toast.turned_on":"Enabled: {name}","toast.turned_off":"Disabled: {name}","empty.none":"No automations match this filter","empty.none_running":"No automations are currently running","search.placeholder":"Search automations...","search.toggle":"Search automations","search.clear":"Clear search","editor.show_filters":"Show filters"},da:{"card.name":"MJ Automatiseringskort","card.description":"Filtrerbar automatiseringsoversigt med rumopdeling, aktivt k\xF8rende t\xE6ller og seneste k\xF8rsel.","filter.recent":"Seneste","filter.by_area":"Efter rum","filter.running":"K\xF8rer","filter.disabled":"Sl\xE5et fra","group.house_and_system":"Hus & system","group.other_areas":"\xD8vrige omr\xE5der","status.running":"K\xF8rer","status.running_multi":"{count} k\xF8rer","time.just_now":"Lige nu","time.minutes_ago":"{count} min. siden","time.hours_ago":"{count} t. siden","time.days_ago":"{count} d. siden","time.never":"Aldrig k\xF8rt","state.off":"Sl\xE5et fra","toast.turned_on":"Sl\xE5et til: {name}","toast.turned_off":"Sl\xE5et fra: {name}","empty.none":"Ingen automatiseringer matcher dette filter","empty.none_running":"Ingen automatiseringer k\xF8rer aktivt lige nu","search.placeholder":"S\xF8g i automatiseringer...","search.toggle":"S\xF8g i automatiseringer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis filtre"}},bo="mj_automations_filter_v3";function ic(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Mr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function He(i,e="en",t={}){let r=($r[e]||$r.en)[i]??$r.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function tt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function nc(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function rc(i,e){if(!i)return He("time.never",e);let t=new Date(i),n=t.getTime();if(Number.isNaN(n))return He("time.never",e);let r=String(t.getHours()).padStart(2,"0"),a=String(t.getMinutes()).padStart(2,"0"),o=`${r}:${a}`,s=Math.max(0,Math.floor((Date.now()-n)/1e3));if(s<60)return`${o} \xB7 ${He("time.just_now",e)}`;let l=Math.floor(s/60);if(l<60)return`${o} \xB7 ${He("time.minutes_ago",e,{count:l})}`;let d=Math.floor(l/60);if(d<24)return`${o} \xB7 ${He("time.hours_ago",e,{count:d})}`;let c=String(t.getDate()).padStart(2,"0"),u=String(t.getMonth()+1).padStart(2,"0"),p=Math.floor(d/24);return`${c}.${u} ${o} \xB7 ${He("time.days_ago",e,{count:p})}`}var Cr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter=ri(bo,tc,"by_area"),this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._clockTimer=null,this._stripOverflowCleanup=null}connectedCallback(){this._clockTimer===null&&(this._clockTimer=window.setInterval(()=>{this._hass&&this.isConnected&&!document.hidden&&this._renderResultsOnly()},3e4))}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clockTimer!==null&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}_writeStorage(e,t){Ii(e,t)}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return He(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0}}setConfig(e){this._config={show_filters:!0,excluded_entities:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectAutomations(){let e=this._hass;if(!e?.states)return[];let t=new Set(this._config.excluded_entities||[]),n=new Map;Object.values(e.areas||{}).forEach((o,s)=>{o?.area_id&&n.set(o.area_id,s)});let r=new Map;Object.values(e.floors||{}).forEach((o,s)=>{o?.floor_id&&r.set(o.floor_id,s)});let a=[];for(let[o,s]of Object.entries(e.states)){if(!o.startsWith("automation.")||t.has(o))continue;let l=e.entities?.[o];if(l&&(l.hidden===!0||l.hidden_by!=null||l.disabled_by!=null))continue;let d=l?.area_id||null,c=d?e.areas?.[d]:null,u=c?.name||"",p=c?.floor_id&&r.has(c.floor_id)?r.get(c.floor_id):999,h=d&&n.has(d)?n.get(d):999,m=s.attributes?.friendly_name||o,g=m;if(u&&m.toLowerCase().startsWith(u.toLowerCase())){let v=m.slice(u.length).replace(/^[\s\-–:]+/,"").trim();v&&(g=v.charAt(0).toUpperCase()+v.slice(1))}let f=s.state==="on",b=Math.max(0,Number(s.attributes?.current||0)),_=s.attributes?.last_triggered||null,y=_&&new Date(_).getTime()||0;a.push({entityId:o,name:m,shortName:g,areaId:d,areaName:u,floorRank:p,areaRank:h,icon:s.attributes?.icon||"mdi:robot-outline",isOn:f,runningCount:b,lastTriggeredRaw:_,lastTriggeredMs:y})}return a}_computeSignature(){let e=Mr(this._config,this._hass),n=this._collectAutomations().map(r=>`${r.entityId}:${r.isOn?1:0}:${r.runningCount}:${r.lastTriggeredMs}`).sort().join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=n?e.filter(l=>l.name.toLowerCase().includes(n)||l.areaName.toLowerCase().includes(n)):e,a=r.filter(l=>l.runningCount>0),o=(l,d)=>{let c=d?l.shortName:l.name,u=rc(l.lastTriggeredRaw,t),p=[];!d&&l.areaName&&p.push(l.areaName),l.isOn||p.push(He("state.off",t)),p.push(u);let h=l.runningCount>0?`<span class="running-badge">${tt(l.runningCount>1?He("status.running_multi",t,{count:l.runningCount}):He("status.running",t))}</span>`:"";return`
        <div class="auto-row ${l.isOn?"is-on":"is-off"} ${l.runningCount>0?"is-running":""}" data-entity-id="${tt(l.entityId)}">
          <span class="auto-icon">
            <ha-icon icon="${tt(l.runningCount>0?"mdi:play-circle-outline":l.icon)}"></ha-icon>
          </span>
          <div class="auto-info">
            <div class="auto-title-line">
              <span class="auto-name">${tt(c)}</span>
              ${h}
            </div>
            <span class="auto-meta">${tt(p.join(" \xB7 "))}</span>
          </div>
          <button
            type="button"
            class="toggle-pill ${l.isOn?"on":"off"}"
            data-toggle-id="${tt(l.entityId)}"
            aria-pressed="${l.isOn?"true":"false"}"
            aria-label="${tt(l.name)}"
          >
            <span class="toggle-knob"></span>
          </button>
        </div>
      `};if(this._activeFilter==="by_area"){if(r.length===0)return`<div class="empty-state">${tt(He("empty.none",t))}</div>`;let l=[...r].sort((u,p)=>u.floorRank-p.floorRank||u.areaRank-p.areaRank||p.runningCount-u.runningCount||u.shortName.localeCompare(p.shortName)),d=new Map,c=!1;for(let u of l){let p=u.areaId?this._hass?.areas?.[u.areaId]:null,h=p?.floor_id?this._hass?.floors?.[p.floor_id]:null;h&&(c=!0);let m=h?.floor_id||(u.areaId?"__other_floor__":"__house_floor__");d.has(m)||d.set(m,{floorId:h?.floor_id||null,isHouseBucket:!u.areaId,floorTitle:h?h.name:u.areaId?He("group.other_areas",t):He("group.house_and_system",t),floorIcon:h?ic(h):u.areaId?"mdi:home-group":"mdi:robot-outline",areas:new Map});let g=d.get(m),f=u.areaId||"__house__";if(!g.areas.has(f)){let b=p?.icon||"mdi:home-outline";g.areas.set(f,{title:u.areaName||He("group.house_and_system",t),icon:u.areaId?b:"mdi:home-group",isHouse:!u.areaId,items:[]})}g.areas.get(f).items.push(u)}return Array.from(d.values()).map(u=>{let p=c?`<div class="floor-heading"><ha-icon icon="${tt(u.floorIcon)}"></ha-icon><span>${tt(u.floorTitle)}</span></div>`:"",h=Array.from(u.areas.values()).map(m=>`
                <div class="area-group">
                  ${!(c&&u.isHouseBucket&&m.isHouse)?`<div class="group-heading"><ha-icon icon="${tt(m.icon)}"></ha-icon><span>${tt(m.title)}</span></div>`:""}
                  <div class="auto-grid">
                    ${m.items.map(f=>o(f,!0)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${p}${h}</div>`}).join("")}let s=r;if(this._activeFilter==="running"?s=a.sort((l,d)=>d.runningCount-l.runningCount||d.lastTriggeredMs-l.lastTriggeredMs):this._activeFilter==="disabled"?s=r.filter(l=>!l.isOn).sort((l,d)=>l.name.localeCompare(d.name)):s=[...r].sort((l,d)=>d.runningCount-l.runningCount||d.lastTriggeredMs-l.lastTriggeredMs||l.name.localeCompare(d.name)),s.length===0){let l=this._activeFilter==="running"?"empty.none_running":"empty.none";return`<div class="empty-state">${tt(He(l,t))}</div>`}return`<div class="auto-grid">${s.map(l=>o(l,!1)).join("")}</div>`}_bindResultEvents(e){this.shadowRoot&&(this.shadowRoot.querySelectorAll(".toggle-pill").forEach(t=>{t.addEventListener("click",n=>{if(n.stopPropagation(),!this._hass)return;let r=t.getAttribute("data-toggle-id"),a=this._hass.states?.[r];if(!r||!a)return;let o=a.state==="on",s=a.attributes?.friendly_name||r;nc("light"),this._hass.callService("automation",o?"turn_off":"turn_on",{entity_id:r}),this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:He(o?"toast.turned_off":"toast.turned_on",e,{name:s}),duration:3e3},bubbles:!0,composed:!0}))})}),this.shadowRoot.querySelectorAll(".auto-row").forEach(t=>{t.addEventListener("click",()=>{let n=t.getAttribute("data-entity-id");n&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:n},bubbles:!0,composed:!0}))})}))}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=Mr(this._config,this._hass),n=this._collectAutomations();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents(t)}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=Mr(this._config,this._hass),s=this._collectAutomations(),l=s.reduce((f,b)=>f+b.runningCount,0),d=s.filter(f=>!f.isOn).length,c=this._buildResultsHtml(s,o),u=[{key:"by_area",label:He("filter.by_area",o),count:s.length,tone:""},{key:"recent",label:He("filter.recent",o),count:s.length,tone:""},{key:"running",label:He("filter.running",o),count:l,tone:l>0?"running-active":""},{key:"disabled",label:He("filter.disabled",o),count:d,tone:""}];this.shadowRoot.innerHTML=`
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
                          <span>${tt(f.label)}</span>
                          <span class="chip-count">${f.count}</span>
                        </button>
                      `).join("")}
                </div>
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                  id="toggle-search"
                  aria-label="${tt(He("search.toggle",o))}"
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
                        value="${tt(this._searchQuery)}"
                        placeholder="${tt(He("search.placeholder",o))}"
                      />
                      <button type="button" class="search-clear" id="clear-search" aria-label="${tt(He("search.clear",o))}">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `:""}
            `:""}
        <div class="results-container">${c}</div>
      </div>
    `,this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let p=this.shadowRoot.querySelector(".filter-strip");p&&(e>0&&(p.scrollLeft=e),this._stripOverflowCleanup=Ft(p),e>0&&window.requestAnimationFrame(()=>{p.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-filter")||"recent";this._activeFilter=b,this._writeStorage(bo,b),this._lastRenderSignature="",this._render()})});let h=this.shadowRoot.getElementById("toggle-search");h&&h.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let m=this.shadowRoot.getElementById("search-input");if(m){if(n&&(m.focus(),r!==null&&a!==null))try{m.setSelectionRange(r,a)}catch{}m.addEventListener("input",()=>{this._searchQuery=m.value||"",this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}),m.addEventListener("keydown",f=>{f.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let g=this.shadowRoot.getElementById("clear-search");g&&g.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let f=this.shadowRoot.getElementById("search-input");f&&(f.value="",f.focus()),this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents(o)}};customElements.get("mj-automations-card")||customElements.define("mj-automations-card",Cr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-automations-card")||window.customCards.push({type:"mj-automations-card",name:"MJ Automations card",description:"Native filterable automations directory with area grouping, active running counter, and last-run times.",preview:!0});var yo="mj_batteries_card_filter",vo="mj_batteries_card_sort",ac=new Set(["all","low","medium","good"]),oc=new Set(["lowest","area"]),Lr={en:{"card.name":"MJ Batteries card","card.description":"Visual battery monitor with health filters, level bars, and lowest-first sorting.","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter bar","filter.all":"All","filter.low":"Low","filter.medium":"Medium","filter.healthy":"Healthy","sort.lowest":"Lowest first","sort.area":"By area","search.toggle":"Search batteries","search.placeholder":"Filter by device or area...","search.clear":"Clear search","state.low":"Low","state.ok":"OK","group.other_areas":"House & system","empty.no_batteries":"No matching batteries found."},da:{"card.name":"MJ Batterikort","card.description":"Visuel batterioversigt med statusfiltre, niveau-bj\xE6lker og laveste-f\xF8rst sortering.","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterlinje","filter.all":"Alle","filter.low":"Lavt","filter.medium":"Mellem","filter.healthy":"OK","sort.lowest":"Laveste f\xF8rst","sort.area":"Efter rum","search.toggle":"S\xF8g i batterier","search.placeholder":"Filtrer efter enhed eller rum...","search.clear":"Ryd s\xF8gning","state.low":"Lavt","state.ok":"OK","group.other_areas":"Hus & system","empty.no_batteries":"Ingen matchende batterier fundet."}};function sc(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function lc(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Bt(i,e="en"){return(Lr[e]||Lr.en)[i]??Lr.en[i]??i}function zt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function cc(i,e){let t=String(i||"").trim();if(!t)return"";if(e){let r=e.trim().toLowerCase();if(t.toLowerCase().startsWith(r)&&t.length>r.length){let o=t.slice(r.length).replace(/^[\s\-–—·:]+/,"").trim();o&&(t=o.charAt(0).toUpperCase()+o.slice(1))}}return t.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||t}function dc(i,e){return e?"mdi:battery-alert":i===null?"mdi:battery-check":i<=10?"mdi:battery-alert":i<=20?"mdi:battery-20":i<=30?"mdi:battery-30":i<=40?"mdi:battery-40":i<=50?"mdi:battery-50":i<=60?"mdi:battery-60":i<=70?"mdi:battery-70":i<=80?"mdi:battery-80":i<=90?"mdi:battery-90":"mdi:battery"}var Ir=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._activeFilter=ri(yo,ac,"all"),this._sortMode=ri(vo,oc,"lowest"),this._searchOpen=!1,this._searchQuery="",this._lastSignature="",this._shellMounted=!1,this._stripResizeObserver=null}connectedCallback(){if(this._shellMounted&&!this._stripResizeObserver){let e=this.shadowRoot?.getElementById("batt-filter-strip");e&&typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(e))}this._hass&&this._render()}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._stripResizeObserver&&(this._stripResizeObserver.disconnect(),this._stripResizeObserver=null)}_writeStorage(e,t){Ii(e,t)}static getConfigForm(){return{schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Bt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{low_battery_threshold:20,show_filters:!0}}setConfig(e){this._config={low_battery_threshold:20,show_filters:!0,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastSignature){this._render();return}this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&this._hass&&this._render()},350))}}_collectBatteries(){let e=this._hass;if(!e?.states)return[];let t=Number(this._config.low_battery_threshold??20),n=new Set(this._config.excluded_entities||[]),r=new Set(this._config.excluded_areas||[]),a=new Set(this._config.excluded_labels||[]),o=e.entities||{},s=e.devices||{},l=e.areas||{},d=e.floors||{},c=new Map(Object.values(d).map((h,m)=>[h.floor_id,m])),u=new Map(Object.values(l).map((h,m)=>[h.area_id,m])),p=[];for(let[h,m]of Object.entries(e.states)){let g=h.startsWith("sensor."),f=h.startsWith("binary_sensor.");if(!g&&!f||m?.attributes?.device_class!=="battery"||n.has(h)||!m||m.state==="unknown"||m.state==="unavailable")continue;let b=o[h];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let _=[],y=b?.device_id||null,v=new Set;for(;y&&!v.has(y)&&_.length<6;){v.add(y);let B=s[y];if(!B)break;_.push(B),y=B.parent_device_id||null}let w=_[0]||null,x=_[_.length-1]||w;if(_.some(B=>B.disabled_by!=null))continue;let E=[...Array.isArray(b?.labels)?b.labels:[],..._.flatMap(B=>Array.isArray(B.labels)?B.labels:[])];if(E.some(B=>a.has(B))||E.some(B=>String(B).toLowerCase().includes("vehicle")))continue;let S=_.find(B=>B.area_id)?.area_id||"",M=b?.area_id||S;if(M&&r.has(M))continue;let k=M?l[M]:null,T=k?.name||"",L=k?.floor_id&&c.has(k.floor_id)?c.get(k.floor_id):999,$=M&&u.has(M)?u.get(M):999,N=x?.name_by_user||x?.name||w?.name_by_user||w?.name||"",I=m.attributes?.friendly_name||h,P=cc(N||I,T),D=null,R=!1,q="healthy",Y=100,X=100;if(g){let B=Number(m.state);if(Number.isNaN(B))continue;D=Math.max(0,Math.min(100,Math.round(B))),Y=D,X=D,D<=t?q="low":D<=Math.max(t+20,40)?q="medium":q="healthy"}else R=m.state==="on",q=R?"low":"healthy",Y=R?0:101,X=R?10:100;p.push({entityId:h,name:P,friendlyName:I,areaId:M,areaName:T,floorRank:L,areaRank:$,numericLevel:D,isBinaryLow:R,bucket:q,sortValue:Y,barPercent:X,icon:dc(D,R)})}return p}_renderBatteryCardHtml(e,t){let n=e.numericLevel!==null?`${e.numericLevel}%`:Bt(e.isBinaryLow?"state.low":"state.ok",t);return`
      <button type="button" class="batt-card bucket-${e.bucket}" data-entity-id="${zt(e.entityId)}">
        <div class="batt-top">
          <span class="batt-icon">
            <ha-icon icon="${zt(e.icon)}"></ha-icon>
          </span>
          <div class="batt-meta">
            <span class="batt-name">${zt(e.name)}</span>
            ${e.areaName?`<span class="batt-area">${zt(e.areaName)}</span>`:""}
          </div>
          <span class="batt-pct">${zt(n)}</span>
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
    `;let t=this.shadowRoot.getElementById("batt-filter-strip");t&&(t.addEventListener("scroll",()=>this._syncStripOverflowFade(),{passive:!0}),typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(t))),this.shadowRoot.querySelectorAll(".filter-chip").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-filter")||"all";a!==this._activeFilter&&(this._activeFilter=a,this._writeStorage(yo,a),this._lastSignature="",this._render())})}),this.shadowRoot.getElementById("batt-sort-btn")?.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"lowest":"area",this._writeStorage(vo,this._sortMode),this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-search-toggle")?.addEventListener("click",()=>{this._searchOpen=!this._searchOpen;let r=this.shadowRoot.getElementById("batt-search-input");!this._searchOpen&&this._searchQuery&&(this._searchQuery="",r&&(r.value="")),this._lastSignature="",this._render(),this._searchOpen&&r&&r.focus()});let n=this.shadowRoot.getElementById("batt-search-input");n&&(n.addEventListener("input",()=>{this._searchQuery=n.value,this._lastSignature="",this._render()}),n.addEventListener("keydown",r=>{r.key==="Escape"&&(this._searchQuery="",n.value="",this._searchOpen=!1,this._lastSignature="",this._render())})),this.shadowRoot.getElementById("batt-search-clear")?.addEventListener("click",()=>{let r=this.shadowRoot.getElementById("batt-search-input");this._searchQuery?(this._searchQuery="",r&&(r.value="",r.focus())):this._searchOpen=!1,this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-results")?.addEventListener("click",r=>{let o=r.target?.closest?.(".batt-card")?.getAttribute("data-entity-id");o&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:o},bubbles:!0,composed:!0}))})}_render(){if(!this.shadowRoot||!this._hass)return;this._ensureShell();let e=lc(this._config,this._hass),t=this._collectBatteries(),n=[e,this._config.show_filters!==!1?1:0,this._activeFilter,this._sortMode,this._searchOpen?1:0,this._searchQuery,t.map(p=>`${p.entityId}:${p.sortValue}:${p.bucket}`).join("|")].join("#");if(n===this._lastSignature)return;this._lastSignature=n;let r={all:t.length,low:t.filter(p=>p.bucket==="low").length,medium:t.filter(p=>p.bucket==="medium").length,healthy:t.filter(p=>p.bucket==="healthy").length},a=this._config.show_filters!==!1,o=this.shadowRoot.getElementById("batt-toolbar");if(o&&(o.hidden=!a),a){this.shadowRoot.querySelectorAll(".filter-chip").forEach(g=>{let f=g.getAttribute("data-filter")||"all";g.classList.toggle("active",this._activeFilter===f);let b=g.querySelector(".chip-label"),_=g.querySelector(".chip-count");b&&(b.textContent=Bt(`filter.${f}`,e)),_&&(_.textContent=String(r[f]??0))});let p=this.shadowRoot.getElementById("batt-sort-icon"),h=this.shadowRoot.getElementById("batt-sort-label");p&&p.setAttribute("icon",this._sortMode==="area"?"mdi:floor-plan":"mdi:sort-ascending"),h&&(h.textContent=Bt(this._sortMode==="area"?"sort.area":"sort.lowest",e));let m=this.shadowRoot.getElementById("batt-search-toggle");m&&(m.classList.toggle("active",!!(this._searchOpen||this._searchQuery)),m.setAttribute("aria-label",Bt("search.toggle",e)))}let s=this.shadowRoot.getElementById("batt-search-bar");if(s){s.hidden=!(a&&this._searchOpen);let p=this.shadowRoot.getElementById("batt-search-input");p&&(p.setAttribute("placeholder",Bt("search.placeholder",e)),p.value!==this._searchQuery&&(p.value=this._searchQuery));let h=this.shadowRoot.getElementById("batt-search-clear");h&&h.setAttribute("aria-label",Bt("search.clear",e))}let l=this._searchQuery.trim().toLowerCase(),d=t.filter(p=>this._activeFilter!=="all"&&p.bucket!==this._activeFilter?!1:l?p.name.toLowerCase().includes(l)||p.areaName.toLowerCase().includes(l)||p.friendlyName.toLowerCase().includes(l):!0),c="";if(d.length===0)c=`<div class="empty-state">${zt(Bt("empty.no_batteries",e))}</div>`;else if(this._sortMode==="area"){let p=[...d].sort((g,f)=>g.floorRank-f.floorRank||g.areaRank-f.areaRank||g.sortValue-f.sortValue||g.name.localeCompare(f.name)),h=new Map,m=!1;for(let g of p){let f=g.areaId?this._hass?.areas?.[g.areaId]:null,b=f?.floor_id?this._hass?.floors?.[f.floor_id]:null;b&&(m=!0);let _=b?.floor_id||"__other_floor__";h.has(_)||h.set(_,{floorId:b?.floor_id||null,floorTitle:b?.name||Bt("group.other_areas",e),floorIcon:b?sc(b):"mdi:home-group",areas:new Map});let y=h.get(_),v=g.areaId||"__other__";if(!y.areas.has(v)){let w=f?.icon||"mdi:home-outline";y.areas.set(v,{title:g.areaName||Bt("group.other_areas",e),icon:g.areaId?w:"mdi:home-group",isUnassigned:!g.areaId,items:[]})}y.areas.get(v).items.push(g)}c=Array.from(h.values()).map(g=>{let f=m?`<div class="floor-heading"><ha-icon icon="${zt(g.floorIcon)}"></ha-icon><span>${zt(g.floorTitle)}</span></div>`:"",b=Array.from(g.areas.values()).map(_=>`
                <div class="area-group">
                  ${!(m&&!g.floorId&&_.isUnassigned&&g.areas.size===1)?`<div class="group-heading"><ha-icon icon="${zt(_.icon)}"></ha-icon><span>${zt(_.title)}</span></div>`:""}
                  <div class="batt-grid">
                    ${_.items.map(v=>this._renderBatteryCardHtml(v,e)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${f}${b}</div>`}).join("")}else c=`
        <div class="batt-grid">
          ${[...d].sort((h,m)=>h.sortValue-m.sortValue||h.name.localeCompare(m.name)).map(h=>this._renderBatteryCardHtml(h,e)).join("")}
        </div>
      `;let u=this.shadowRoot.getElementById("batt-results");u&&(u.innerHTML=c),window.requestAnimationFrame(()=>this._syncStripOverflowFade())}getCardSize(){return 6}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-batteries-card")||customElements.define("mj-batteries-card",Ir);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-batteries-card")||window.customCards.push({type:"mj-batteries-card",name:"MJ Batteries card",description:"Visual battery monitor with health filters, level bars, and lowest-first sorting.",preview:!1});var Nr={en:{"card.name":"MJ Cover card","card.description":"Native tile-style cover card with stateless (RTS) and My position support.","action.open":"Open","action.my":"My","action.stop":"Stop","action.close":"Close","state.open":"Open","state.closed":"Closed","state.opening":"Opening","state.closing":"Closing","state.unavailable":"Unavailable","state.unknown":"Unknown","editor.entity":"Cover entity","editor.name":"Name (optional)","editor.my_position_entity":"Favorite position button (optional)"},da:{"card.name":"MJ Gardinkort","card.description":"Gardinkort i native tile-stil med underst\xF8ttelse for RTS og favoritposition.","action.open":"Op","action.my":"My","action.stop":"Stop","action.close":"Ned","state.open":"\xC5ben","state.closed":"Lukket","state.opening":"\xC5bner","state.closing":"Lukker","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","editor.entity":"Gardin-entitet","editor.name":"Navn (valgfrit)","editor.my_position_entity":"Favoritposition-knap (valgfrit)"}};function uc(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ni(i,e="en"){return(Nr[e]||Nr.en)[i]??Nr.en[i]??i}function Pi(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function hc(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}var Pr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature=""}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"cover"}}},{name:"name",selector:{text:{}}},{name:"my_position_entity",selector:{entity:{domain:"button"}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ni(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("cover."))||"",name:"",my_position_entity:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-cover-card");this._config={name:"",my_position_entity:"",...e},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let t=this._collectSnapshot(),n=this._computeSignature(t);n!==this._lastRenderSignature&&(this._lastRenderSignature=n,this._render(t))}getCardSize(){return 2}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=uc(t,e),r=e?.states?.[t.entity]||null,a=r?.attributes||{},o=a.assumed_state===!0,l=!!(Number(a.supported_features||0)&8),d=!!(t.my_position_entity&&e?.states?.[t.my_position_entity]&&e?.entities?.[t.my_position_entity]?.hidden_by==null&&e?.entities?.[t.my_position_entity]?.disabled_by==null),c=t.name||a.friendly_name||t.entity,u=a.icon||(!o&&r?.state==="open"?"mdi:blinds-open":"mdi:blinds"),p="";if(!o&&r){let m=`state.${r.state}`,g=Ni(m,n),f=a.current_position;f!=null&&!Number.isNaN(Number(f))?p=`${g} \xB7 ${Math.round(Number(f))}%`:p=g}let h=!o&&r?.state==="open";return{language:n,displayName:c,icon:u,subtitle:p,isAssumedState:o,isVisuallyOpen:h,supportsStop:l,hasMyButton:d}}_computeSignature(e=null){let t=e||this._collectSnapshot();return`${t.language}|${t.displayName}|${t.icon}|${t.subtitle}|${t.isAssumedState}|${t.isVisuallyOpen}|${t.supportsStop}|${t.hasMyButton}`}_render(e=null){if(!this.shadowRoot)return;let t=e||this._collectSnapshot(),n=[{action:"open",icon:"mdi:arrow-up",label:Ni("action.open",t.language)}];t.hasMyButton&&n.push({action:"my",icon:"mdi:star-outline",label:Ni("action.my",t.language)}),t.supportsStop&&n.push({action:"stop",icon:"mdi:stop",label:Ni("action.stop",t.language)}),n.push({action:"close",icon:"mdi:arrow-down",label:Ni("action.close",t.language)});let r=t.isVisuallyOpen?"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)":"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",a=t.isVisuallyOpen?"var(--info-color, #03a9f4)":"var(--primary-text-color)";this.shadowRoot.innerHTML=`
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
            <ha-icon icon="${Pi(t.icon)}"></ha-icon>
          </span>
          <div class="text-col">
            <span class="cover-name">${Pi(t.displayName)}</span>
            ${t.subtitle?`<span class="cover-state">${Pi(t.subtitle)}</span>`:""}
          </div>
        </div>
        <div class="controls-bar" style="--cover-control-count: ${n.length};">
          ${n.map(s=>`
                <button type="button" class="ctrl-btn" data-cover-action="${s.action}" aria-label="${Pi(s.label)}" title="${Pi(s.label)}">
                  <ha-icon icon="${s.icon}"></ha-icon>
                  <span class="ctrl-label">${Pi(s.label)}</span>
                </button>
              `).join("")}
        </div>
      </ha-card>
    `;let o=this.shadowRoot.getElementById("cover-header");if(o){let s=()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))};o.addEventListener("click",s),o.addEventListener("keydown",l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),s())})}this.shadowRoot.querySelectorAll(".ctrl-btn").forEach(s=>{s.addEventListener("click",l=>{if(l.stopPropagation(),!this._hass)return;let d=s.getAttribute("data-cover-action");hc("light"),d==="open"?this._hass.callService("cover","open_cover",{entity_id:this._config.entity}):d==="close"?this._hass.callService("cover","close_cover",{entity_id:this._config.entity}):d==="stop"?this._hass.callService("cover","stop_cover",{entity_id:this._config.entity}):d==="my"&&this._config.my_position_entity&&this._hass.callService("button","press",{entity_id:this._config.my_position_entity})})})}};customElements.get("mj-cover-card")||customElements.define("mj-cover-card",Pr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-cover-card")||window.customCards.push({type:"mj-cover-card",name:"MJ Cover card",description:"Native tile-style cover card with stateless (RTS) and optional My position button support.",preview:!0});var Ji=new Set(["danish_energy_prices","energidataservice","nordpool","tibber","stromligning","epex_spot","entsoe","frank_energie","amber_electric"]),pc=new Set(["low","medium","high","extreme"]);function xo(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function wo(i,e){if(!e)return null;let t=xo(i,e);return t.length>0?t[t.length-1].id:e}function So(i,e,t={},n=!1){if(!e||!i?.states?.[e])return!1;let r=new Set(t?.exclusions?.entities||t?.excluded_entities||[]),a=new Set(t?.exclusions?.devices||t?.excluded_devices||[]),o=new Set(t?.exclusions?.labels||t?.excluded_labels||[]);if(r.has(e))return!1;let s=i.entities?.[e];if(s&&(s.hidden===!0||s.hidden_by!=null||s.disabled_by!=null||!n&&(s.entity_category==="diagnostic"||s.entity_category==="config")))return!1;let l=xo(i,s?.device_id);return!(l.some(d=>d.disabled_by!=null)||l.some(d=>a.has(d.id))||o.size>0&&[...Array.isArray(s?.labels)?s.labels:[],...l.flatMap(c=>Array.isArray(c.labels)?c.labels:[])].some(c=>o.has(c)))}function Ri(i){if(!Array.isArray(i)||i.length===0)return!1;let e=i.find(r=>r&&typeof r=="object");if(!e)return!1;let t=e.hour!==void 0||e.start!==void 0||e.startsAt!==void 0||e.starts_at!==void 0||e.start_time!==void 0||e.time!==void 0,n=e.price!==void 0||e.value!==void 0||e.total!==void 0||e.price_per_kwh!==void 0;return t&&n}function ko(i){return!Array.isArray(i)||i.length<12?!1:i.slice(0,6).every(e=>{let t=Number(e);return e!==null&&e!==""&&!Number.isNaN(t)&&Number.isFinite(t)})}function Rr(i){let e=i?.attributes;if(!e||typeof e!="object")return!1;if(Ri(e.raw_today)||ko(e.today)||Ri(e.prices)||Ri(e.data))return!0;if(Array.isArray(e.raw_today)||Array.isArray(e.today)){let t=String(e.unit_of_measurement||"").toLowerCase();return t.includes("/kwh")||t.includes("/mwh")}return!1}function mc(i,e){if(!e.startsWith("sensor."))return 0;let t=i?.states?.[e];if(!t)return 0;let n=t.attributes||{},r=i.entities?.[e],a=String(r?.platform||"").toLowerCase(),o=String(r?.translation_key||"").toLowerCase(),s=e.toLowerCase(),l=String(n.unit_of_measurement||"").toLowerCase();if(String(n.device_class||"").toLowerCase()==="enum")return 0;let c=`${o} ${s}`;if(/(lowest|highest|remaining_min|today_min|today_max|tomorrow_min|tomorrow_max|cheapest_window|best_window|price_level|average_price|mean_price|tomorrow_)/.test(c))return 0;let u=0;Ri(n.raw_today)?u+=55:ko(n.today)?u+=45:Ri(n.prices)||Ri(n.data)?u+=40:(Array.isArray(n.raw_today)||Array.isArray(n.today))&&(Ji.has(a)||l.includes("/kwh")||l.includes("/mwh"))&&(u+=25),Ji.has(a)&&(u+=30),(l.includes("/kwh")||l.includes("/mwh"))&&(u+=15),/(current_price|electricity_price|energy_price|spot_price|elpris|energi_data_service|nordpool|stromligning|tibber|epex)/.test(c)&&(u+=15);let p=Number(t.state);return t.state!=="unavailable"&&t.state!=="unknown"&&t.state!==""&&!Number.isNaN(p)&&Number.isFinite(p)&&(u+=10),r?.device_id&&(u+=5),u}function Dr(i,e,t={}){let n={deviceId:null,priceLevelEntity:null,todayLowestEntity:null,todayHighestEntity:null,remainingLowestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null}};if(!i?.states||!i?.entities||!e)return n;let a=i.entities[e]?.device_id||null;if(!a)return n;let o=wo(i,a),s={...n,deviceId:a,thresholds:{low:null,medium:null,high:null}};for(let[l,d]of Object.entries(i.entities)){if(l===e||!d?.device_id||!(d.device_id===a||wo(i,d.device_id)===o))continue;let u=l.startsWith("number.")||l.startsWith("input_number.");if(!So(i,l,t,u))continue;let p=i.states[l],h=p?.attributes||{},m=String(p?.state||"").toLowerCase(),g=String(h.device_class||"").toLowerCase(),f=String(d.translation_key||"").toLowerCase(),b=l.toLowerCase(),_=String(h.friendly_name||"").toLowerCase(),y=`${f} ${b} ${_}`;if(u){if(!(/(threshold|limit|grænse|tærskel|price|pris)/.test(y)||String(h.unit_of_measurement||"").toLowerCase().includes("/kwh")))continue;!s.thresholds.low&&/(^|[^a-z])(low|cheap|lav|billig)([^a-z]|$)/.test(y)?s.thresholds.low=l:!s.thresholds.medium&&/(^|[^a-z])(medium|mid|normal|mellem)([^a-z]|$)/.test(y)?s.thresholds.medium=l:!s.thresholds.high&&/(^|[^a-z])(high|expensive|høj|dyr)([^a-z]|$)/.test(y)&&(s.thresholds.high=l);continue}if(l.startsWith("binary_sensor.")){(h.is_active_now!==void 0||h.duration_hours!==void 0||/(in_cheapest_window|cheapest_window|best_window|billigste_vindue)/.test(y))&&!s.inCheapestWindowEntity&&(s.inCheapestWindowEntity=l);continue}if(!l.startsWith("sensor."))continue;if(!s.priceLevelEntity&&(g==="enum"&&/(price_level|level|niveau|tier)/.test(y)||h.low_threshold!==void 0&&h.high_threshold!==void 0||g==="enum"&&pc.has(m))){s.priceLevelEntity=l;continue}if(!s.cheapestWindowEntity&&(h.average_price!==void 0&&h.duration_hours!==void 0||/(cheapest_window|best_window|billigste_vindue)/.test(y))){s.cheapestWindowEntity=l;continue}let x=/(remaining|rest|tilbage)/.test(y),E=/(tomorrow|i_morgen|imorgen)/.test(y),S=/(today|i_dag|idag)/.test(y),M=/(?:^|[\s_-])(lowest|min|lavest|billigst)(?:$|[\s_-])/.test(y),k=/(?:^|[\s_-])(highest|max|højest|dyrest)(?:$|[\s_-])/.test(y);x&&M&&!E&&!s.remainingLowestEntity?s.remainingLowestEntity=l:E&&M&&!s.tomorrowLowestEntity?s.tomorrowLowestEntity=l:E&&k&&!s.tomorrowHighestEntity?s.tomorrowHighestEntity=l:S&&M&&!x&&!E&&!s.todayLowestEntity?s.todayLowestEntity=l:S&&k&&!E&&!s.todayHighestEntity&&(s.todayHighestEntity=l)}return s}function ai(i,e,t){return e&&i?.states?.[e]?e:t&&i?.states?.[t]?t:null}function qt(i,e={}){let t=e?.energy||{},n=Array.isArray(t.related_entities)?t.related_entities.filter(y=>!!(y&&i?.states?.[y])):[];if(!i?.states)return{priceEntity:null,deviceId:null,hasPriceSeries:!1,priceLevelEntity:null,remainingLowestEntity:null,todayLowestEntity:null,todayHighestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null},thresholdItems:[],relatedEntities:n};let r=null;if(t.price_entity&&i.states[t.price_entity])r=t.price_entity;else{let y=0,v=null;for(let w of Object.keys(i.states)){if(!w.startsWith("sensor.")||!So(i,w,e,!1))continue;let x=mc(i,w);(x>y||x===y&&x>0&&v&&w.localeCompare(v)<0)&&(y=x,v=w)}y>=35&&(r=v)}let a=Dr(i,r,e),o=r?i.states[r]:null,s=Rr(o),l=ai(i,t.price_level_entity,a.priceLevelEntity),d=ai(i,t.remaining_lowest_entity,a.remainingLowestEntity),c=ai(i,t.today_lowest_entity,a.todayLowestEntity),u=ai(i,t.today_highest_entity,a.todayHighestEntity),p=ai(i,t.tomorrow_lowest_entity,a.tomorrowLowestEntity),h=ai(i,t.tomorrow_highest_entity,a.tomorrowHighestEntity),m=ai(i,t.cheapest_window_entity,a.cheapestWindowEntity),g=ai(i,t.in_cheapest_window_entity,a.inCheapestWindowEntity),f=Array.isArray(t.threshold_entities)?t.threshold_entities.filter(y=>{let v=typeof y=="string"?y:y?.entity;return!!(v&&i.states[v])}):[],b=f;b.length===0&&(b=[],a.thresholds.low&&i.states[a.thresholds.low]&&b.push({entity:a.thresholds.low,tier:"low",color:"green"}),a.thresholds.medium&&i.states[a.thresholds.medium]&&b.push({entity:a.thresholds.medium,tier:"medium",color:"amber"}),a.thresholds.high&&i.states[a.thresholds.high]&&b.push({entity:a.thresholds.high,tier:"high",color:"red"}));let _={...a.thresholds};if(f.length>0)for(let y of f)y&&typeof y=="object"&&y.entity&&(y.tier==="low"?_.low=y.entity:y.tier==="medium"?_.medium=y.entity:y.tier==="high"&&(_.high=y.entity));return{priceEntity:r,deviceId:a.deviceId,hasPriceSeries:s,priceLevelEntity:l,remainingLowestEntity:d,todayLowestEntity:c,todayHighestEntity:u,tomorrowLowestEntity:p,tomorrowHighestEntity:h,cheapestWindowEntity:m,inCheapestWindowEntity:g,thresholds:_,thresholdItems:b,relatedEntities:n}}var Eo=15,To="ignore_unavailable",gc=/(?:^|[\s_.-])(tomorrow|next[\s_-]?day|i[\s_-]?morgen|imorgen|morgendag\w*|morgenens)(?:$|[\s_.-])/i;function fc(i,e){if(!e||!i)return null;let t=new Set,n=e,r=e,a=0;for(;n&&!t.has(n)&&a<6;){t.add(n);let o=i[n];if(!o)break;r=o.id||n,n=o.parent_device_id||null,a+=1}return r}function Tt(i={}){let e=i?.unavailable_min_minutes;if(e==null||e==="")return Eo*60*1e3;let t=Number(e);return!Number.isFinite(t)||t<=0?0:Math.round(t*60*1e3)}function At(i,e,t=Date.now()){if(!e||e<=0)return{isEligible:!0,expiresAtMs:null};let n=i?.last_changed;if(!n)return{isEligible:!0,expiresAtMs:null};let r=Date.parse(n);if(Number.isNaN(r))return{isEligible:!0,expiresAtMs:null};let a=r+e;return t>=a?{isEligible:!0,expiresAtMs:null}:{isEligible:!1,expiresAtMs:a}}function $t(i,e=null){let t=i?.vehicles||{},n=Array.isArray(t.items)?t.items:[],r=new Set,a=new Set,o=new Set;if(e?.vehicleDeviceIdSet)for(let h of e.vehicleDeviceIdSet)typeof h=="string"&&h.trim()&&r.add(h.trim());for(let h of n){typeof h?.device_id=="string"&&h.device_id.trim()&&r.add(h.device_id.trim()),typeof h?.device_name=="string"&&h.device_name.trim()&&a.add(h.device_name.trim());for(let m of Object.values(h?.entities||{}))typeof m=="string"&&m.includes(".")&&o.add(m)}let s=t.label,l=s===null||s===""?"":String(s||"vehicle").trim(),d=i?.system?.ignore_unavailable_label,c=d===null||d===""?"":String(d||To).trim(),u=i?.system?.unavailable_min_minutes,p=u==null||u===""?Eo:Math.max(0,Number(u)||0);return{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,unavailable_min_minutes:p,ignore_vehicle_unavailable:i?.system?.ignore_vehicle_unavailable!==!1,ignore_expected_unavailable:i?.system?.ignore_expected_unavailable!==!1,ignore_unavailable_label:c,unavailable_excluded_entities:i?.system?.unavailable_excluded_entities||[],unavailable_excluded_devices:i?.system?.unavailable_excluded_devices||[],unavailable_excluded_labels:i?.system?.unavailable_excluded_labels||[],vehicle_label:l,vehicle_device_ids:Array.from(r),vehicle_device_names:Array.from(a),vehicle_entities:Array.from(o),excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}function Di(i,e=null){let t=$t(i,e);return{unavailable_min_minutes:t.unavailable_min_minutes,ignore_vehicle_unavailable:t.ignore_vehicle_unavailable,ignore_expected_unavailable:t.ignore_expected_unavailable,ignore_unavailable_label:t.ignore_unavailable_label,unavailable_excluded_entities:t.unavailable_excluded_entities,unavailable_excluded_devices:t.unavailable_excluded_devices,unavailable_excluded_labels:t.unavailable_excluded_labels,vehicle_label:t.vehicle_label,vehicle_device_ids:t.vehicle_device_ids,vehicle_device_names:t.vehicle_device_names,vehicle_entities:t.vehicle_entities}}function Or(i={}){let e=i?.ignore_vehicle_unavailable!==!1,t=i?.vehicle_label!==void 0?i.vehicle_label:"vehicle",n=String(t||"").trim().toLowerCase(),r=new Set((Array.isArray(i?.vehicle_device_ids)?i.vehicle_device_ids:[]).map(s=>String(s||"").trim()).filter(Boolean)),a=new Set((Array.isArray(i?.vehicle_device_names)?i.vehicle_device_names:[]).map(s=>String(s||"").trim().toLowerCase()).filter(Boolean)),o=new Set((Array.isArray(i?.vehicle_entities)?i.vehicle_entities:[]).map(s=>String(s||"").trim()).filter(Boolean));return{shouldIgnoreVehicleUnavailable:e,normalizedVehicleLabel:n,vehicleDeviceIds:r,vehicleDeviceNames:a,vehicleEntities:o}}function _c(i,e){if(!e?.shouldIgnoreVehicleUnavailable||!Array.isArray(i))return!1;for(let t of i)if(t){if(t.id&&e.vehicleDeviceIds.has(t.id))return!0;if(e.vehicleDeviceNames.size>0){let n=String(t.name||"").trim().toLowerCase(),r=String(t.name_by_user||"").trim().toLowerCase();if(n&&e.vehicleDeviceNames.has(n)||r&&e.vehicleDeviceNames.has(r))return!0}if(e.normalizedVehicleLabel&&Array.isArray(t.labels)){for(let n of t.labels)if(String(n||"").trim().toLowerCase()===e.normalizedVehicleLabel)return!0}}return!1}function jr(i,e,t,n){if(!n?.shouldIgnoreVehicleUnavailable)return!1;if(i&&n.vehicleEntities.has(i))return!0;if(n.normalizedVehicleLabel&&Array.isArray(e?.labels)){for(let r of e.labels)if(String(r||"").trim().toLowerCase()===n.normalizedVehicleLabel)return!0}return _c(t,n)}function Mt(i,e={}){let t=Or(e),n=e?.ignore_expected_unavailable!==!1,r=new Set((Array.isArray(e?.unavailable_excluded_entities)?e.unavailable_excluded_entities:[]).map(c=>String(c||"").trim()).filter(Boolean)),a=new Set((Array.isArray(e?.unavailable_excluded_devices)?e.unavailable_excluded_devices:[]).map(c=>String(c||"").trim()).filter(Boolean)),o=new Set((Array.isArray(e?.unavailable_excluded_labels)?e.unavailable_excluded_labels:[]).map(c=>String(c||"").trim().toLowerCase()).filter(Boolean)),s=e?.ignore_unavailable_label!==void 0?e.ignore_unavailable_label:To,l=String(s||"").trim().toLowerCase();l&&o.add(l);let d=new Set;if(n&&i?.states){let c=i.entities||{},u=i.devices||{};for(let[p,h]of Object.entries(i.states)){if(!p.startsWith("sensor."))continue;let m=c[p],g=m?.device_id;if(!g)continue;let f=String(m?.platform||"").toLowerCase();if(Ji.has(f)||Rr(h)){let b=fc(u,g);b&&d.add(b)}}}return{vehicleMatcher:t,shouldIgnoreExpectedUnavailable:n,unavailableExcludedEntities:r,unavailableExcludedDevices:a,unavailableExcludedLabels:o,energyPriceRootDeviceIds:d}}function bc(i,e,t,n,r){if(!r?.shouldIgnoreExpectedUnavailable||!i||!i.startsWith("sensor.")&&!i.startsWith("binary_sensor."))return!1;let a=t?.attributes||{},o=String(e?.translation_key||""),s=String(a.friendly_name||""),l=`${o} ${i} ${s}`;if(!gc.test(l))return!1;let d=String(e?.platform||"").toLowerCase();if(Ji.has(d)||r.energyPriceRootDeviceIds.size>0&&Array.isArray(n)&&n.some(u=>u?.id&&r.energyPriceRootDeviceIds.has(u.id)))return!0;let c=String(a.unit_of_measurement||"").toLowerCase();return!!(c.includes("/kwh")||c.includes("/mwh"))}function Ct(i,e,t,n,r){if(!r)return!1;if(i&&r.unavailableExcludedEntities.has(i)||r.unavailableExcludedDevices.size>0&&Array.isArray(n)&&n.some(a=>a?.id&&r.unavailableExcludedDevices.has(a.id)))return!0;if(r.unavailableExcludedLabels.size>0){let a=[...Array.isArray(e?.labels)?e.labels:[],...Array.isArray(n)?n.flatMap(o=>Array.isArray(o?.labels)?o.labels:[]):[]];for(let o of a)if(r.unavailableExcludedLabels.has(String(o||"").trim().toLowerCase()))return!0}return jr(i,e,n,r.vehicleMatcher)?!0:bc(i,e,t,n,r)}var Hr={en:{"card.default_title":"Devices","card.description":"Human-friendly native-look device list with battery, update, and health indicators.","filter.all":"All","filter.battery":"Battery","filter.attention":"Attention","status.update_available":"Update","status.offline":"Offline","status.unavailable":"Unavailable","status.low_battery":"Low battery","empty.no_devices":"No devices found","empty.no_matches":"No devices match this filter","section.unassigned":"Other devices","section.other_areas":"Other areas","search.placeholder":"Search devices...","search.toggle":"Search devices","search.clear":"Clear search","editor.title":"Title","editor.area_id":"Area (optional)","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter pills","editor.show_manufacturer":"Show model subtitle","editor.show_unassigned":"Show unassigned devices","editor.compact":"Compact rows"},da:{"card.default_title":"Enheder","card.description":"Overskuelig enhedsliste i native stil med batteri-, opdaterings- og statusindikatorer.","filter.all":"Alle","filter.battery":"Batteri","filter.attention":"Opm\xE6rksomhed","status.update_available":"Opdatering","status.offline":"Offline","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","empty.no_devices":"Ingen enheder fundet","empty.no_matches":"Ingen enheder matcher filteret","section.unassigned":"\xD8vrige enheder","section.other_areas":"\xD8vrige omr\xE5der","search.placeholder":"S\xF8g i enheder...","search.toggle":"S\xF8g i enheder","search.clear":"Ryd s\xF8gning","editor.title":"Titel","editor.area_id":"Omr\xE5de (valgfrit)","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterknapper","editor.show_manufacturer":"Vis model som undertitel","editor.show_unassigned":"Vis enheder uden omr\xE5de","editor.compact":"Kompakte r\xE6kker"}},yc=[["light","mdi:lightbulb-outline"],["climate","mdi:thermostat"],["cover","mdi:blinds-horizontal"],["fan","mdi:air-purifier"],["media_player","mdi:speaker"],["camera","mdi:cctv"],["lock","mdi:lock-outline"],["siren","mdi:bullhorn-outline"],["switch","mdi:toggle-switch-outline"],["binary_sensor","mdi:motion-sensor"],["sensor","mdi:gauge"],["button","mdi:gesture-tap-button"],["update","mdi:package-up"]];function vc(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Fr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function ut(i,e="en"){return(Hr[e]||Hr.en)[i]??Hr.en[i]??i}function qe(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function wc(i,e){if(e)return"mdi:battery-alert";if(i===null||Number.isNaN(i))return"mdi:battery";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return t===100?"mdi:battery":`mdi:battery-${t}`}function xc(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Sc(i){xc("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",i);let e=new Event("location-changed",{bubbles:!0,composed:!0});window.dispatchEvent(e)}var Br=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter="all",this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this._stripOverflowCleanup=null,this._hasPrunedAreaStorage=!1}connectedCallback(){this._hass&&this._config&&(this._lastRenderSignature="",this._render())}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{if(this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass){let n=this._computeRenderSignature();n!==this._lastRenderSignature&&(this._lastRenderSignature=n,this._render())}},t)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"area_id",selector:{area:{}}},{type:"grid",name:"",schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}},{name:"show_manufacturer",selector:{boolean:{}}},{name:"show_unassigned",selector:{boolean:{}}},{name:"compact",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ut(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"",low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1}}setConfig(e){this._config={title:"",area_id:null,low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],compact:!1,...e||{}},this._activeFilter=this._loadSavedFilter(),this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeRenderSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeRenderSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 4}getGridOptions(){return{columns:12,min_columns:6}}_storageKey(){return`mj_devices_card:${this._config?.area_id||"all_areas"}:filter`}_loadSavedFilter(){try{let e=window.localStorage?.getItem(this._storageKey());if(e==="all"||e==="battery"||e==="attention")return e}catch{}return"all"}_saveFilter(e){try{window.localStorage?.setItem(this._storageKey(),e)}catch{}}_collectDeviceRecords(){let e=this._hass;if(!e?.devices)return[];let t=new Set(this._config.excluded_devices||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=this._config.area_id||null,o=Number(this._config.low_battery_threshold??20),s=Tt(this._config),l=Date.now(),d=Mt(e,this._config),c=0,u=e.devices||{},p=b=>{let _=[],y=new Set,v=b||null,w=0;for(;v&&!y.has(v)&&w<6;){y.add(v);let x=u[v];if(!x)break;_.push(x),v=x.parent_device_id||null,w+=1}return _},h=b=>{for(let _ of p(b))if(_.area_id)return _.area_id;return null},m=(b,_=new Set,y=0)=>{if(!b||_.has(b)||y>=6)return b;_.add(b);let v=u[b];if(!v?.parent_device_id)return b;let w=h(v.parent_device_id);return!v.area_id||v.area_id===w?m(v.parent_device_id,_,y+1):b},g=new Map;for(let[b,_]of Object.entries(e.entities||{})){let y=_?.device_id;if(!y||_.hidden===!0||_.hidden_by!=null||_.disabled_by!=null||!e.states?.[b])continue;let v=m(y);g.has(v)||g.set(v,[]),g.get(v).push({entityId:b,entityEntry:_,stateObj:e.states[b]})}let f=[];for(let b of Object.values(u)){if(!b)continue;if(b.parent_device_id){let D=h(b.parent_device_id);if(!b.area_id||b.area_id===D)continue}let _=p(b.id);if(_.some(D=>D.disabled_by!=null||t.has(D.id))||r.size>0&&_.flatMap(R=>Array.isArray(R.labels)?R.labels:[]).some(R=>r.has(R)))continue;let y=h(b.id);if(a){if(y!==a)continue}else if(y&&n.has(y)||!y&&!this._config.show_unassigned)continue;let v=g.get(b.id)||[];if(v.length===0)continue;let w=null,x=null,E=!1,S=!1,M=!1,k=!1,T=!1,L=new Set;for(let{entityId:D,entityEntry:R,stateObj:q}of v){let Y=D.split(".")[0];L.add(Y);let X=q?.state,B=q?.attributes?.device_class,J=D.toLowerCase();if(X==="unavailable"&&!Ct(D,R,q,_,d)){let H=At(q,s,l);H.isEligible?T=!0:H.expiresAtMs&&(c===0||H.expiresAtMs<c)&&(c=H.expiresAtMs)}if(Y==="sensor"&&B==="battery"){S=!0;let H=String(X??"").trim(),V=H!==""?Number(H):Number.NaN;if(!Number.isNaN(V)){let G=Math.round(V);(w===null||G<w)&&(w=G,x=`${w}%`),V<=o&&(E=!0)}}else Y==="binary_sensor"&&B==="battery"&&(S=!0,X==="on"&&(E=!0));Y==="update"&&X==="on"&&(M=!0),(Y==="binary_sensor"&&(B==="connectivity"||J.endsWith("_online"))&&X==="off"||Y==="sensor"&&J.endsWith("_node_status")&&(X==="dead"||X==="unavailable"))&&(k=!0)}let $="mdi:devices";for(let[D,R]of yc)if(L.has(D)){$=R;break}let N=b.name_by_user||b.name||b.id,I=[];if(this._config.show_manufacturer){let D=b.model||b.manufacturer||"";D&&D.toLowerCase()!==N.toLowerCase()&&I.push(D)}let P=E||M||k||T;f.push({id:b.id,name:N,subtitle:I.join(" \xB7 "),areaId:y,areaName:y&&e.areas?.[y]?.name||"",icon:$,hasBattery:S,batteryPercentage:w,batteryText:x,isLowBattery:E,hasPendingUpdate:M,isOffline:k,hasUnavailable:T,needsAttention:P})}return this._syncUnavailableExpiryTimer(c),f.sort((b,_)=>b.needsAttention!==_.needsAttention?b.needsAttention?-1:1:b.name.localeCompare(_.name))}_computeRenderSignature(){let e=Fr(this._config,this._hass),n=this._collectDeviceRecords().map(r=>`${r.id}:${r.batteryText||""}:${r.isLowBattery?1:0}:${r.hasPendingUpdate?1:0}:${r.isOffline?1:0}:${r.hasUnavailable?1:0}`).join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_groupRecordsByFloorAndArea(e,t){if(this._config.area_id)return[{floorTitle:null,floorIcon:null,areaGroups:[{groupTitle:null,areaId:this._config.area_id,items:e}]}];let n=Object.values(this._hass?.areas||{}),r=Object.values(this._hass?.floors||{}),a=new Map,o=[];for(let u of e)u.areaId&&this._hass?.areas?.[u.areaId]?(a.has(u.areaId)||a.set(u.areaId,[]),a.get(u.areaId).push(u)):o.push(u);let s=new Set,l=[];for(let u of r){let p=[];for(let h of n)if(h.floor_id===u.floor_id&&!s.has(h.area_id)){s.add(h.area_id);let m=a.get(h.area_id);m&&m.length>0&&p.push({groupTitle:h.name,groupIcon:h.icon||"mdi:home-outline",areaId:h.area_id,items:m})}p.length>0&&l.push({floorTitle:u.name,floorIcon:vc(u),areaGroups:p})}let d=[];for(let u of n)if(!s.has(u.area_id)){s.add(u.area_id);let p=a.get(u.area_id);p&&p.length>0&&d.push({groupTitle:u.name,groupIcon:u.icon||"mdi:home-outline",areaId:u.area_id,items:p})}let c=l.length>0;return d.length>0&&l.push({floorTitle:c?ut("section.other_areas",t):null,floorIcon:c?"mdi:home-group":null,areaGroups:d}),o.length>0&&l.push({floorTitle:c?ut("section.unassigned",t):null,floorIcon:c?"mdi:devices":null,areaGroups:[{groupTitle:c?null:ut("section.unassigned",t),groupIcon:"mdi:home-group",areaId:null,items:o}]}),l}_renderDeviceRow(e,t){let n=[];if(e.isOffline||e.hasUnavailable){let s=e.isOffline?ut("status.offline",t):ut("status.unavailable",t);n.push(`<span class="pill pill-warning"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${qe(s)}</span>`)}if(e.hasPendingUpdate&&n.push(`<span class="pill pill-info"><ha-icon icon="mdi:update"></ha-icon>${qe(ut("status.update_available",t))}</span>`),e.hasBattery){let s=wc(e.batteryPercentage,e.isLowBattery),l=e.batteryText||(e.isLowBattery?ut("status.low_battery",t):"OK"),d=e.isLowBattery?"pill pill-danger":"pill pill-neutral";n.push(`<span class="${d}"><ha-icon icon="${s}"></ha-icon>${qe(l)}</span>`)}let r=e.needsAttention?"device-row attention":"device-row",a=e.needsAttention?"device-icon attention":"device-icon",o=e.subtitle?`<div class="device-subtitle">${qe(e.subtitle)}</div>`:"";return`
      <button
        type="button"
        class="${r}"
        data-device-id="${qe(e.id)}"
        aria-label="${qe(e.name)}"
      >
        <div class="${a}">
          <ha-icon icon="${qe(e.icon)}"></ha-icon>
        </div>
        <div class="device-meta">
          <div class="device-name">${qe(e.name)}</div>
          ${o}
        </div>
        <div class="device-badges">
          ${n.join("")}
          <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </div>
      </button>
    `}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=e.filter(o=>this._activeFilter==="battery"&&!o.hasBattery||this._activeFilter==="attention"&&!o.needsAttention?!1:n?o.name.toLowerCase().includes(n)||(o.subtitle||"").toLowerCase().includes(n)||(o.areaName||"").toLowerCase().includes(n):!0);return e.length===0?`<div class="empty-state">${qe(ut("empty.no_devices",t))}</div>`:r.length===0?`<div class="empty-state">${qe(ut("empty.no_matches",t))}</div>`:this._groupRecordsByFloorAndArea(r,t).map(o=>{let s=o.floorTitle?`<div class="floor-heading"><ha-icon icon="${qe(o.floorIcon||"mdi:home-floor-a")}"></ha-icon><span>${qe(o.floorTitle)}</span></div>`:"",l=o.areaGroups.map(d=>{let c=d.groupTitle?`<div class="group-header"><ha-icon icon="${qe(d.groupIcon||"mdi:home-outline")}"></ha-icon><span>${qe(d.groupTitle)}</span></div>`:"",u=d.items.map(p=>this._renderDeviceRow(p,t)).join("");return`<div class="device-group">${c}<div class="device-list">${u}</div></div>`}).join("");return`<div class="floor-section">${s}${l}</div>`}).join("")}_bindResultEvents(){this.shadowRoot&&this.shadowRoot.querySelectorAll(".device-row").forEach(e=>{e.addEventListener("click",()=>{let t=e.getAttribute("data-device-id");t&&Sc(`/config/devices/device/${t}`)})})}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=Fr(this._config,this._hass),n=this._collectDeviceRecords();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents()}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-bar")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null;!this._hasPrunedAreaStorage&&this._hass?.areas&&(this._hasPrunedAreaStorage=!0,go(this._hass));let o=Fr(this._config,this._hass),s=this._collectDeviceRecords(),l=s.filter(_=>_.hasBattery).length,d=s.filter(_=>_.needsAttention).length,c=this._config.show_filters!==!1&&s.length>3;(!c||this._activeFilter==="battery"&&l===0||this._activeFilter==="attention"&&d===0)&&(this._activeFilter="all");let u=this._config.title||"",p=this._buildResultsHtml(s,o),h=c?`
        <div class="toolbar-row">
          <div class="filter-bar" role="tablist">
            <button type="button" class="filter-chip ${this._activeFilter==="all"?"active":""}" data-filter="all">
              ${qe(ut("filter.all",o))} <span class="chip-count">${s.length}</span>
            </button>
            ${l>0?`<button type="button" class="filter-chip ${this._activeFilter==="battery"?"active":""}" data-filter="battery">
                    ${qe(ut("filter.battery",o))} <span class="chip-count">${l}</span>
                  </button>`:""}
            ${d>0?`<button type="button" class="filter-chip ${this._activeFilter==="attention"?"active":""}" data-filter="attention">
                    ${qe(ut("filter.attention",o))} <span class="chip-count chip-alert">${d}</span>
                  </button>`:""}
          </div>
          <button
            type="button"
            class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
            id="toggle-search"
            aria-label="${qe(ut("search.toggle",o))}"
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
                  value="${qe(this._searchQuery)}"
                  placeholder="${qe(ut("search.placeholder",o))}"
                />
                <button type="button" class="search-clear" id="clear-search" aria-label="${qe(ut("search.clear",o))}">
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
        ${u?`<div class="card-title">${qe(u)}</div>`:""}
        ${h}
        <div class="results-container">${p}</div>
      </div>
    `,this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let m=this.shadowRoot.querySelector(".filter-bar");m&&(e>0&&(m.scrollLeft=e),this._stripOverflowCleanup=Ft(m),e>0&&window.requestAnimationFrame(()=>{m.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(_=>{_.addEventListener("click",()=>{let y=_.getAttribute("data-filter")||"all";this._activeFilter=y,this._saveFilter(y),this._lastRenderSignature=this._computeRenderSignature(),this._render()})});let g=this.shadowRoot.getElementById("toggle-search");g&&g.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let f=this.shadowRoot.getElementById("search-input");if(f){if(n&&(f.focus(),r!==null&&a!==null))try{f.setSelectionRange(r,a)}catch{}f.addEventListener("input",()=>{this._searchQuery=f.value||"",this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}),f.addEventListener("keydown",_=>{_.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let b=this.shadowRoot.getElementById("clear-search");b&&b.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let _=this.shadowRoot.getElementById("search-input");_&&(_.value="",_.focus()),this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents()}};customElements.get("mj-devices-card")||customElements.define("mj-devices-card",Br);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-devices-card")||window.customCards.push({type:"mj-devices-card",name:"MJ Devices card",description:"Human-friendly native-look device list with battery, update, and health indicators, GUI editor, and localStorage filter persistence.",preview:!0});var zr={da:{"card.default_title":"Elpriser","status.unavailable":"Ingen elprisdata tilg\xE6ngelig","status.now":"Nu","status.today":"I dag","status.tomorrow":"I morgen","status.both_days":"48 timer","status.tomorrow_pending":"Morgendagens priser frigives ca. kl. 13:00","view.chart":"Graf","view.timeline":"Tidslinje","tier.low":"Billig","tier.medium":"Normal","tier.high":"Dyr","tier.extreme":"Ekstremt dyr","kpi.lowest":"Laveste","kpi.highest":"H\xF8jeste","kpi.remaining_lowest":"Billigst tilbage","kpi.average":"Gennemsnit","planner.label":"Bedste tidspunkt","planner.badge":"Bedste","planner.active_now":"Aktiv nu","planner.average_prefix":"snit","planner.no_window":"Ikke nok kommende timer","breakdown.title":"Prisopdeling nu","breakdown.spot":"Spotpris","breakdown.grid_tariff":"Nettarif","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Elafgift","breakdown.surcharge":"Till\xE6g","breakdown.vat_included":"Inkl. moms","breakdown.vat_excluded":"Ekskl. moms","inspect.lowest_tag":"Dagens laveste","inspect.highest_tag":"Dagens h\xF8jeste","inspect.best_window_tag":"Bedste vindue","inspect.period_tag":"Valgt periode","inspect.reset_now":"Tilbage til nu","legend.cheap":"Billig","legend.medium":"Normal","legend.expensive":"Dyr","legend.extreme":"Ekstrem spids","blocks.upcoming_title":"Prisperioder","unit.hour_short":"t","unit.currency_per_kwh":"kr./kWh"},en:{"card.default_title":"Energy prices","status.unavailable":"No electricity price data available","status.now":"Now","status.today":"Today","status.tomorrow":"Tomorrow","status.both_days":"48 hours","status.tomorrow_pending":"Tomorrow's prices are usually published around 13:00","view.chart":"Chart","view.timeline":"Timeline","tier.low":"Cheap","tier.medium":"Normal","tier.high":"Expensive","tier.extreme":"Extreme peak","kpi.lowest":"Lowest","kpi.highest":"Highest","kpi.remaining_lowest":"Lowest remaining","kpi.average":"Average","planner.label":"Best time window","planner.badge":"Best","planner.active_now":"Active now","planner.average_prefix":"avg","planner.no_window":"Not enough upcoming hours","breakdown.title":"Current price breakdown","breakdown.spot":"Spot price","breakdown.grid_tariff":"Grid tariff","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Electricity tax","breakdown.surcharge":"Surcharge","breakdown.vat_included":"Incl. VAT","breakdown.vat_excluded":"Excl. VAT","inspect.lowest_tag":"Daily lowest","inspect.highest_tag":"Daily highest","inspect.best_window_tag":"Best window","inspect.period_tag":"Selected period","inspect.reset_now":"Back to now","legend.cheap":"Cheap","legend.medium":"Normal","legend.expensive":"Expensive","legend.extreme":"Extreme peak","blocks.upcoming_title":"Price periods","unit.hour_short":"h","unit.currency_per_kwh":"DKK/kWh"}},kc={entity:"Energy price sensor",title:"Card title (optional)",default_view:"Default view",default_range:"Default time range",default_window_hours:"Default best window duration (hours)",currency_suffix:"Currency unit override (optional)",display_language:"Display language",low_ratio:"Relative low price threshold ratio",high_ratio:"Relative high price threshold ratio",absolute_low_entity:"Absolute low price helper entity (always cheap)",absolute_low_price:"Absolute low price static fallback",absolute_medium_entity:"Absolute medium price helper entity (at least medium)",absolute_medium_price:"Absolute medium price static fallback",absolute_high_entity:"Absolute high price helper entity (always expensive)",absolute_high_price:"Absolute high price static fallback",show_threshold_lines:"Show horizontal threshold lines on chart",show_extreme_labels:"Show min and max price labels on chart",show_kpis:"Show lowest and highest summary tiles",show_planner:"Show best time window planner",show_breakdown:"Show current price breakdown (when available)",show_periods:"Show price period chips",show_legend:"Show color legend"};function Ln(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ec(i,e){let n=(i?.display_language&&i.display_language!=="auto"?i.display_language:i?.language)||e?.language||e?.locale?.language||"en";return String(n).split("-")[0].toLowerCase()}function Tc(i,e){return e?.locale?.language?e.locale.language:i==="da"?"da-DK":"en-GB"}function ae(i,e){return(zr[e]||zr.en)[i]||zr.en[i]||i}function Pe(i,e,t){if(typeof i!="number"||Number.isNaN(i))return"--";let n=Tc(e,t);return i.toLocaleString(n,{minimumFractionDigits:2,maximumFractionDigits:2})}function Rt(i){return String(i).padStart(2,"0")}function Oi(i,e){let t=new Date(i.getTime()+e*60*1e3);return`${Rt(i.getHours())}:${Rt(i.getMinutes())} - ${Rt(t.getHours())}:${Rt(t.getMinutes())}`}function Ac(i,e){return`${Rt(i.getHours())}:${Rt(i.getMinutes())} - ${Rt(e.getHours())}:${Rt(e.getMinutes())}`}function oi(i){return`${Rt(i.getHours())}:${Rt(i.getMinutes())}`}function Zi(i,e){return i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate()}function ji(i,e,t){return Zi(i,e)?ae("status.today",t):ae("status.tomorrow",t)}var qr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._viewMode="chart",this._rangeMode="both",this._windowHours=2,this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._hasLoadedPreferences=!1,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._lastStateSignature=null,this._renderContext=null,this._chartGeometry=null,this._refreshTimerId=null,this._hassThrottleTimerId=null,this._isScrubbing=!1,this._hasDeferredRender=!1,this._cachedSiblingsEntitiesRef=null,this._cachedSiblingsEntityId="",this._cachedSiblingsResult=null}connectedCallback(){if(this._startMinuteRefreshTimer(),this._hass&&this._config){let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())}}disconnectedCallback(){this._stopMinuteRefreshTimer(),this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._isScrubbing=!1,this._hasDeferredRender=!1}_startMinuteRefreshTimer(){this._stopMinuteRefreshTimer(),this._refreshTimerId=window.setInterval(()=>{if(!this._hass||!this.isConnected||document.hidden||this._isScrubbing)return;let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())},6e4)}_stopMinuteRefreshTimer(){this._refreshTimerId!==null&&(window.clearInterval(this._refreshTimerId),this._refreshTimerId=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:[{domain:"sensor"}]}}},{name:"title",selector:{text:{}}},{type:"expandable",title:"Defaults",icon:"mdi:tune",flatten:!0,schema:[{name:"default_view",selector:{select:{mode:"dropdown",options:[{label:"Chart",value:"chart"},{label:"Timeline",value:"timeline"}]}}},{name:"default_range",selector:{select:{mode:"dropdown",options:[{label:"Today",value:"today"},{label:"Tomorrow",value:"tomorrow"},{label:"48 hours",value:"both"}]}}},{name:"default_window_hours",selector:{number:{min:1,max:4,step:1,mode:"slider",unit_of_measurement:"h"}}},{name:"currency_suffix",selector:{text:{}}},{name:"display_language",selector:{select:{mode:"dropdown",options:[{label:"Automatic (Home Assistant language)",value:"auto"},{label:"Danish",value:"da"},{label:"English",value:"en"}]}}}]},{type:"expandable",title:"Price thresholds",icon:"mdi:cash-multiple",flatten:!0,schema:[{name:"low_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"high_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"absolute_low_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_low_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_medium_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_medium_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_high_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_high_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}}]},{type:"expandable",title:"Display options",icon:"mdi:eye-outline",flatten:!0,schema:[{name:"show_threshold_lines",selector:{boolean:{}}},{name:"show_extreme_labels",selector:{boolean:{}}},{name:"show_kpis",selector:{boolean:{}}},{name:"show_planner",selector:{boolean:{}}},{name:"show_breakdown",selector:{boolean:{}}},{name:"show_periods",selector:{boolean:{}}},{name:"show_legend",selector:{boolean:{}}}]}],computeLabel:e=>kc[e.name]||e.name}}static getStubConfig(e,t=[]){let n=e?.states||{},r=qt(e),o={entity:r.priceEntity||t.find(c=>{if(!c.startsWith("sensor."))return!1;let u=n[c]?.attributes||{};return Array.isArray(u.raw_today)||Array.isArray(u.today)||Array.isArray(u.prices)})||t.find(c=>/^sensor\.(danish_energy_prices|energi_data_service|nordpool|tibber|epex|stromligning)/.test(c))||"sensor.danish_energy_prices_current_price",default_view:"chart",default_range:"both",default_window_hours:2,show_threshold_lines:!0,show_extreme_labels:!0,show_kpis:!0,show_planner:!0,show_breakdown:!0,show_periods:!0,show_legend:!0},s=r.thresholds.low||(n["input_number.energy_price_threshold_low"]?"input_number.energy_price_threshold_low":null),l=r.thresholds.medium||(n["input_number.energy_price_threshold_medium"]?"input_number.energy_price_threshold_medium":null),d=r.thresholds.high||(n["input_number.energy_price_threshold_high"]?"input_number.energy_price_threshold_high":null);return s&&(o.absolute_low_entity=s),l&&(o.absolute_medium_entity=l),d&&(o.absolute_high_entity=d),o}setConfig(e){if(!e||!e.entity)throw new Error("Please specify an energy price sensor entity.");let t=this._config||{},n=t.entity!==e.entity,r={entity:e.entity,title:e.title||"",display_language:e.display_language||"auto",default_view:e.default_view==="timeline"?"timeline":"chart",default_range:["today","tomorrow","both"].includes(e.default_range)?e.default_range:"both",default_window_hours:[1,2,3,4].includes(Number(e.default_window_hours))?Number(e.default_window_hours):2,has_explicit_window_hours:[1,2,3,4].includes(Number(e.default_window_hours)),low_ratio:typeof e.low_ratio=="number"?e.low_ratio:.25,high_ratio:typeof e.high_ratio=="number"?e.high_ratio:.66,absolute_low_entity:e.absolute_low_entity||"",absolute_medium_entity:e.absolute_medium_entity||"",absolute_high_entity:e.absolute_high_entity||"",price_level_entity:e.price_level_entity||"",cheapest_window_entity:e.cheapest_window_entity||"",in_cheapest_window_entity:e.in_cheapest_window_entity||"",absolute_low_price:typeof e.absolute_low_price=="number"?e.absolute_low_price:null,absolute_medium_price:typeof e.absolute_medium_price=="number"?e.absolute_medium_price:null,absolute_high_price:typeof e.absolute_high_price=="number"?e.absolute_high_price:null,currency_suffix:e.currency_suffix||"",show_threshold_lines:e.show_threshold_lines!==!1,show_extreme_labels:e.show_extreme_labels!==!1,show_kpis:e.show_kpis!==!1,show_planner:e.show_planner!==!1,show_breakdown:e.show_breakdown!==!1,show_periods:e.show_periods!==!1,show_legend:e.show_legend!==!1};this._config=r,!this._hasLoadedPreferences||n?(this._viewMode=r.default_view,this._rangeMode=r.default_range,this._windowHours=r.default_window_hours,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._loadPreferences(),this._hasLoadedPreferences=!0):(t.default_view!==r.default_view&&(this._viewMode=r.default_view),t.default_range!==r.default_range&&(this._rangeMode=r.default_range),t.default_window_hours!==r.default_window_hours&&(this._windowHours=r.default_window_hours)),this._lastStateSignature=null,this._hass&&this._render()}_storageKey(){return`mj_energy_price_card_prefs:${this._config?.entity||"default"}`}_loadPreferences(){try{let e=window.localStorage?.getItem(this._storageKey());if(!e)return;let t=JSON.parse(e);t&&typeof t=="object"&&((t.viewMode==="chart"||t.viewMode==="timeline")&&(this._viewMode=t.viewMode),["today","tomorrow","both"].includes(t.rangeMode)&&(this._rangeMode=t.rangeMode),[1,2,3,4].includes(Number(t.windowHours))&&(this._windowHours=Number(t.windowHours),this._hasStoredWindowHours=!0))}catch{}}_savePreferences(){try{window.localStorage?.setItem(this._storageKey(),JSON.stringify({viewMode:this._viewMode,rangeMode:this._rangeMode,windowHours:this._windowHours}))}catch{}}set hass(e){if(this._hass=e,!!this.isConnected){if(this._isScrubbing){this._hasDeferredRender=!0;return}if(this._lastStateSignature===null){let t=this._computeStateSignature();this._lastStateSignature=t,this._render();return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{if(this._hassThrottleTimerId=null,!this.isConnected||this._isScrubbing)return;let t=this._computeStateSignature();t!==this._lastStateSignature&&(this._lastStateSignature=t,this._render())},250))}}getCardSize(){return 7}getGridOptions(){return{columns:12,min_columns:6}}_resolveLinkedEntities(){let e=this._hass?.states||{},t=this._hass?.entities||null,n=this._config?.entity||"",r=this._cachedSiblingsResult;(!r||this._cachedSiblingsEntitiesRef!==t||this._cachedSiblingsEntityId!==n)&&(r=Dr(this._hass,n),this._cachedSiblingsEntitiesRef=t,this._cachedSiblingsEntityId=n,this._cachedSiblingsResult=r);let a=(o,s)=>o&&e[o]?o:s&&e[s]?s:"";return{lowEntity:a(this._config?.absolute_low_entity,r.thresholds.low),mediumEntity:a(this._config?.absolute_medium_entity,r.thresholds.medium),highEntity:a(this._config?.absolute_high_entity,r.thresholds.high),priceLevelEntity:a(this._config?.price_level_entity,r.priceLevelEntity),cheapestWindowEntity:a(this._config?.cheapest_window_entity,r.cheapestWindowEntity),inCheapestWindowEntity:a(this._config?.in_cheapest_window_entity,r.inCheapestWindowEntity)}}_computeStateSignature(){if(!this._hass||!this._config.entity)return"";let e=this._hass.states[this._config.entity],t=e?.attributes||{},n=this._resolveLinkedEntities(),r=n.lowEntity?this._hass.states[n.lowEntity]?.state:"",a=n.mediumEntity?this._hass.states[n.mediumEntity]?.state:"",o=n.highEntity?this._hass.states[n.highEntity]?.state:"",s=n.priceLevelEntity?this._hass.states[n.priceLevelEntity]?.state:"",l=n.inCheapestWindowEntity?this._hass.states[n.inCheapestWindowEntity]?.state:"",d=n.cheapestWindowEntity?`${this._hass.states[n.cheapestWindowEntity]?.state}:${this._hass.states[n.cheapestWindowEntity]?.attributes?.time_window||""}`:"",c=Math.floor(Date.now()/6e4);return[e?.state,e?.last_updated,t.tomorrow_valid,t.spot_price,t.grid_tariff,t.system_tariff,t.transmission_tariff,t.electricity_tax,t.supplier_surcharge,r,a,o,s,l,d,this._hass.language,c].join("|")}_resolveThreshold(e,t,n,r){if(e&&this._hass?.states?.[e]){let o=Number(this._hass.states[e].state);if(!Number.isNaN(o)&&Number.isFinite(o))return o}let a=this._config[t];if(typeof a=="number"&&!Number.isNaN(a))return a;if(r&&n&&this._hass?.states?.[r]){let o=Number(this._hass.states[r].attributes?.[n]);if(this._hass.states[r].attributes?.[n]!=null&&!Number.isNaN(o)&&Number.isFinite(o))return o}return null}_parseRawEntries(e){if(!Array.isArray(e)||!e.length)return[];let t=e.map(r=>{if(!r||typeof r!="object")return null;let a=r.hour??r.start??r.startsAt??r.starts_at??r.start_time??r.time,o=r.price??r.value??r.total??r.price_per_kwh,s=new Date(a),l=Number(o);return Number.isNaN(s.getTime())||Number.isNaN(l)?null:{start:s,price:l}}).filter(Boolean).sort((r,a)=>r.start.getTime()-a.start.getTime()),n=t.length>=2?Math.max(15,Math.round((t[1].start.getTime()-t[0].start.getTime())/6e4)):60;return t.map(r=>({...r,intervalMinutes:n,key:r.start.toISOString()}))}_parseFlatPriceList(e,t){if(!Array.isArray(e)||!e.length)return[];let n=new Date,r=new Date(n.getFullYear(),n.getMonth(),n.getDate()+t,0,0,0,0),a=e.length>=92?15:60;return e.map((o,s)=>{let l=Number(o);if(Number.isNaN(l))return null;let d=new Date(r.getTime()+s*a*6e4);return{start:d,price:l,dayOffset:t,intervalMinutes:a,key:d.toISOString()}}).filter(Boolean)}_extractDayDatasets(e){let t=new Date,n=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),r=[],a=[];if(Array.isArray(e.raw_today)&&e.raw_today.length?r=this._parseRawEntries(e.raw_today).map(s=>({...s,dayOffset:0})):Array.isArray(e.today)&&e.today.length&&(r=this._parseFlatPriceList(e.today,0)),(e.tomorrow_valid===void 0?!0:!!e.tomorrow_valid)&&(Array.isArray(e.raw_tomorrow)&&e.raw_tomorrow.length?a=this._parseRawEntries(e.raw_tomorrow).map(s=>({...s,dayOffset:1})):Array.isArray(e.tomorrow)&&e.tomorrow.length&&(a=this._parseFlatPriceList(e.tomorrow,1))),!r.length){let s=Array.isArray(e.prices)?e.prices:Array.isArray(e.data)?e.data:null;if(s&&s.length){let l=this._parseRawEntries(s);r=l.filter(d=>Zi(d.start,t)).map(d=>({...d,dayOffset:0})),a=l.filter(d=>Zi(d.start,n)).map(d=>({...d,dayOffset:1}))}}return{todayRawSlots:r,tomorrowRawSlots:a,hasTomorrow:a.length>0}}_classifyDaySlots(e,t){if(!e.length)return{slots:[],minSlot:null,maxSlot:null,averagePrice:null,isExtremeDay:!1};let n=e[0],r=e[0],a=0;for(let c of e)a+=c.price,c.price<n.price&&(n=c),c.price>r.price&&(r=c);let o=a/e.length,s=r.price-n.price,l=t.high!==null&&n.price>=t.high&&r.price>=t.high,d=e.map(c=>{let u=c.key===n.key,p=c.key===r.key,h="medium";if(l&&p)h="extreme";else if(t.low!==null&&c.price<=t.low)h="low";else if(t.high!==null&&c.price>=t.high)h="high";else{let m=s>0?(c.price-n.price)/s:0;m<=this._config.low_ratio?h="low":m<=this._config.high_ratio?h="medium":h="high",t.medium!==null&&c.price>=t.medium&&h==="low"&&(h="medium")}return{...c,tier:h,isLowest:u,isHighest:p}});return{slots:d,minSlot:d.find(c=>c.isLowest)||d[0],maxSlot:d.find(c=>c.isHighest)||d[0],averagePrice:o,isExtremeDay:l}}_findBestUpcomingWindow(e,t,n){let r=t>0?e.filter(m=>m.start.getTime()+m.intervalMinutes*6e4>t):e;if(!r.length)return null;let a=r[0].intervalMinutes||60,o=Math.max(1,Math.round(n*60/a));if(r.length<o)return null;let s=-1,l=1/0;for(let m=0;m<=r.length-o;m+=1){let g=0,f=!0;for(let _=0;_<o;_+=1){let y=r[m+_];if(g+=y.price,_>0){let v=r[m+_-1],w=v.intervalMinutes*6e4,x=y.start.getTime()-v.start.getTime();if(Math.abs(x-w)>6e4){f=!1;break}}}if(!f)continue;let b=g/o;b<l&&(l=b,s=m)}if(s<0)return null;let d=r.slice(s,s+o),c=d[0],u=d[d.length-1],p=new Date(u.start.getTime()+u.intervalMinutes*6e4),h=d.map(m=>m.price);return{id:"best_window",kind:"best_window",tier:c.tier,dayOffset:c.dayOffset,start:c.start,end:p,averagePrice:l,minPrice:Math.min(...h),maxPrice:Math.max(...h),slots:d,keys:new Set(d.map(m=>m.key)),firstKey:c.key}}_groupUpcomingPeriods(e,t){let n=t>0?e.filter(a=>a.start.getTime()+a.intervalMinutes*6e4>t):e;if(!n.length)return[];let r=[];for(let a of n){let o=r[r.length-1];o&&o.tier===a.tier&&o.dayOffset===a.dayOffset?(o.slots.push(a),o.end=new Date(a.start.getTime()+a.intervalMinutes*6e4),o.priceSum+=a.price,o.minPrice=Math.min(o.minPrice,a.price),o.maxPrice=Math.max(o.maxPrice,a.price)):r.push({tier:a.tier,dayOffset:a.dayOffset,start:a.start,end:new Date(a.start.getTime()+a.intervalMinutes*6e4),slots:[a],priceSum:a.price,minPrice:a.price,maxPrice:a.price})}return r.slice(0,8).map(a=>({...a,id:`period:${a.start.toISOString()}:${a.end.toISOString()}`,kind:"period",averagePrice:a.priceSum/a.slots.length,keys:new Set(a.slots.map(o=>o.key))}))}_tierColorCss(e){switch(e){case"low":return"var(--energy-tier-low, var(--success-color, #43a047))";case"medium":return"var(--energy-tier-medium, var(--warning-color, #ffa600))";case"high":return"var(--energy-tier-high, var(--error-color, #db4437))";case"extreme":return"var(--energy-tier-extreme, #c026d3)";default:return"var(--primary-color)"}}_computeIndexSpanForKeys(e,t){if(!t||!t.size||!e.length)return null;let n=-1,r=-1;return e.forEach((a,o)=>{t.has(a.key)&&(n===-1&&(n=o),r=o)}),n===-1?null:{startIndex:n,endIndex:r}}_renderChartSvg(e,t,n,r,a,o,s,l){let b=e.map(C=>C.price),_=Math.min(...b,0),y=Math.max(...b,.5),v=_<0?Math.floor(_*2)/2:0,w=Math.ceil((y+.35)*2)/2,x=Math.max(.5,w-v),E=C=>216-(C-v)/x*174,S=E(0),M=4,k=[];for(let C=0;C<=M;C+=1){let O=v+x*C/M,te=E(O);k.push(`
        <line x1="42" y1="${te.toFixed(1)}" x2="600" y2="${te.toFixed(1)}" class="grid-line ${Math.abs(O)<.001?"zero-line":""}" />
        <text x="36" y="${(te+3.5).toFixed(1)}" text-anchor="end" class="axis-label">${Pe(O,s,this._hass)}</text>
      `)}let T=[];this._config.show_threshold_lines&&o&&[{value:o.low,tier:"low"},{value:o.medium,tier:"medium"},{value:o.high,tier:"high"}].forEach(O=>{if(typeof O.value=="number"&&O.value>=v&&O.value<=w){let te=E(O.value),he=this._tierColorCss(O.tier);T.push(`
            <line
              x1="42"
              y1="${te.toFixed(1)}"
              x2="600"
              y2="${te.toFixed(1)}"
              stroke="${he}"
              class="threshold-line"
            />
            <text
              x="604"
              y="${(te+3.2).toFixed(1)}"
              fill="${he}"
              class="threshold-label"
            >${Pe(O.value,s,this._hass)}</text>
          `)}});let L=e.length,$=558/Math.max(1,L),N=L>96?.4:L>48?.8:L>36?1.5:L>24?2.5:4,I=Math.max(1.2,$-N);this._chartGeometry={svgWidth:640,paddingLeft:42,paddingRight:40,plotWidth:558,slotCount:L};let P="",D="",R=null;for(let C=1;C<e.length;C+=1)if(e[C].dayOffset!==e[C-1].dayOffset){R=42+C*$;let O=600-R;P=`
          <rect
            x="${R.toFixed(1)}"
            y="42"
            width="${Math.max(0,O).toFixed(1)}"
            height="174"
            class="tomorrow-shade"
          />
        `,D=`
          <line x1="${R.toFixed(1)}" y1="32" x2="${R.toFixed(1)}" y2="216" class="midnight-line" />
          <text x="${(R+6).toFixed(1)}" y="12" class="day-divider-label">${ae("status.tomorrow",s)}</text>
        `;break}let q="",Y=this._computeIndexSpanForKeys(e,n?.keys),X=null;if(Y&&this._config.show_planner){let C=42+Y.startIndex*$,O=(Y.endIndex-Y.startIndex+1)*$,te=Math.min(578,Math.max(64,C+O/2));R!==null&&Math.abs(te-(R+26))<36&&(te=C+O/2),X=te,q=`
        <g class="best-window-overlay">
          <rect
            x="${C.toFixed(1)}"
            y="42"
            width="${O.toFixed(1)}"
            height="174"
            rx="4"
            class="best-window-band"
          />
          <rect
            x="${C.toFixed(1)}"
            y="42"
            width="${O.toFixed(1)}"
            height="3.5"
            rx="1.5"
            class="best-window-cap"
          />
          <text
            x="${te.toFixed(1)}"
            y="${24 .toFixed(1)}"
            text-anchor="middle"
            class="best-window-label"
          >${ae("planner.badge",s)}</text>
        </g>
      `}let B="",J=r?.keys||null,H=this._computeIndexSpanForKeys(e,J);if(H&&r){let C=42+H.startIndex*$,O=(H.endIndex-H.startIndex+1)*$,te=r.kind==="best_window"?"var(--primary-color)":this._tierColorCss(r.tier);B=`
        <g class="selected-period-group">
          <rect
            x="${C.toFixed(1)}"
            y="42"
            width="${O.toFixed(1)}"
            height="174"
            rx="5"
            fill="${te}"
            stroke="${te}"
            class="selected-period-band"
          />
          <rect
            x="${C.toFixed(1)}"
            y="42"
            width="${O.toFixed(1)}"
            height="4"
            rx="2"
            fill="${te}"
            class="selected-period-cap"
          />
        </g>
      `}let V=[],G=[],ne=[],ge=[],we="",fe=null,Se=e.reduce((C,O)=>C+(O.intervalMinutes||60)/60,0),Ae=Se>36?6:Se>24?4:3,F=!!(J&&J.size);e.forEach((C,O)=>{let te=C.start.getTime(),he=te+C.intervalMinutes*6e4,Z=he<=t,oe=te<=t&&t<he,U=!F&&!!a&&C.key===a,ee=F&&J.has(C.key),se=F&&!J.has(C.key),xe=42+O*$+N/2,Te=42+(O+.5)*$;U&&(fe=Te);let $e=E(C.price),_e=Math.min($e,S),et=Math.max(2,Math.abs(S-$e)),ot=Math.min(4,I/2,et/2);if(V.push(`
        <g class="bar-group" data-slot-key="${C.key}" tabindex="0" role="button" aria-label="${Oi(C.start,C.intervalMinutes)} ${Pe(C.price,s,this._hass)}">
          <title>${Oi(C.start,C.intervalMinutes)} \xB7 ${Pe(C.price,s,this._hass)} ${l} (${ae(`tier.${C.tier}`,s)})</title>
          <rect x="${(42+O*$).toFixed(1)}" y="42" width="${$.toFixed(1)}" height="174" fill="transparent" />
          <rect
            data-bar-key="${C.key}"
            data-center-x="${Te.toFixed(1)}"
            x="${xe.toFixed(1)}"
            y="${_e.toFixed(1)}"
            width="${I.toFixed(1)}"
            height="${et.toFixed(1)}"
            rx="${ot.toFixed(1)}"
            fill="${this._tierColorCss(C.tier)}"
            class="price-bar ${Z?"is-past":""} ${U?"is-selected":""} ${oe?"is-current":""} ${ee?"is-period-active":""} ${se?"is-period-dimmed":""}"
          />
        </g>
      `),oe){let Le=Math.min(1,Math.max(0,(t-te)/(he-te))),je=42+(O+Le)*$;we=`
          <line x1="${je.toFixed(1)}" y1="36" x2="${je.toFixed(1)}" y2="216" class="now-line" />
          <circle cx="${je.toFixed(1)}" cy="${36 .toFixed(1)}" r="3.5" class="now-dot" />
        `}if(C.isLowest||C.isHighest){let Le=Math.max(47,_e-5),je=Pe(C.price,s,this._hass),ct=Math.min(586,Math.max(56,Te)),Be=Math.max(37,Le-7);for(let xt of ge)Math.abs(xt.x-ct)<34&&Math.abs(xt.y-Be)<12&&(Be=Math.max(12,xt.y-12));X!==null&&Math.abs(X-ct)<34&&Math.abs(24-Be)<11&&(Be=Math.min(38,Le-6)),ge.push({x:ct,y:Be}),ne.push(`
          <circle cx="${Te.toFixed(1)}" cy="${Le.toFixed(1)}" r="3" fill="${this._tierColorCss(C.tier)}" class="extreme-marker" />
          ${this._config.show_extreme_labels?`<text x="${ct.toFixed(1)}" y="${Be.toFixed(1)}" text-anchor="middle" fill="${this._tierColorCss(C.tier)}" class="extreme-value-label">${je}</text>`:""}
        `)}C.start.getMinutes()===0&&C.start.getHours()%Ae===0&&G.push(`
          <text x="${Te.toFixed(1)}" y="236" text-anchor="middle" class="axis-label">${Rt(C.start.getHours())}</text>
        `)});let me=!F&&!!this._selectedSlotKey&&fe!==null,ke=fe!==null?fe.toFixed(1):42,Ee=`
      <line
        x1="${ke}"
        y1="36"
        x2="${ke}"
        y2="216"
        class="scrub-line ${me?"":"is-hidden"}"
      />
    `;return`
      <svg viewBox="0 0 640 244" class="price-svg" preserveAspectRatio="none">
        ${P}
        ${k.join("")}
        ${q}
        ${B}
        ${T.join("")}
        ${D}
        ${V.join("")}
        ${we}
        ${Ee}
        ${ne.join("")}
        ${G.join("")}
      </svg>
    `}_renderTimelineRow(e,t,n,r,a,o,s){if(!t||!t.slots.length)return"";let l=!!(a&&a.size),d=t.slots.map(u=>{let p=u.start.getTime(),h=p+u.intervalMinutes*6e4,m=h<=n,g=p<=n&&n<h,f=!l&&!!o&&u.key===o,b=this._config.show_planner&&r&&r.has(u.key),_=l&&a.has(u.key),y=l&&!a.has(u.key);return`
          <div
            class="timeline-segment ${m?"is-past":""} ${g?"is-current":""} ${f?"is-selected":""} ${b?"is-best-window":""} ${_?"is-period-active":""} ${y?"is-period-dimmed":""}"
            data-slot-key="${u.key}"
            style="background-color: ${this._tierColorCss(u.tier)};"
            title="${Oi(u.start,u.intervalMinutes)} \xB7 ${Pe(u.price,s,this._hass)}"
            aria-label="${Oi(u.start,u.intervalMinutes)} ${Pe(u.price,s,this._hass)}"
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
    `}_buildInspectBarHtml(e,t=null){let n=this._renderContext;if(!n)return"";let{currentSlot:r,bestWindow:a,language:o,currencySuffix:s,nowDate:l}=n;if(t){let p=ji(t.start,l,o),m=!Zi(t.start,new Date(t.end.getTime()-1e3))?`${p} ${oi(t.start)} - ${ji(new Date(t.end.getTime()-1e3),l,o)} ${oi(t.end)}`:`${p} ${Ac(t.start,t.end)}`,g=t.kind==="best_window"?"var(--primary-color)":this._tierColorCss(t.tier),f=t.kind==="best_window"?ae("inspect.best_window_tag",o):ae(`tier.${t.tier}`,o),b=t.slots.length>1?`(${Pe(t.minPrice,o,this._hass)} \u2013 ${Pe(t.maxPrice,o,this._hass)})`:"";return`
        <div class="inspect-main">
          <span class="inspect-dot" style="background-color: ${g};"></span>
          <span class="inspect-time">${m}</span>
          <span class="inspect-price">${ae("planner.average_prefix",o)} ${Pe(t.averagePrice,o,this._hass)} ${s}</span>
          ${b?`<span class="inspect-range">${b}</span>`:""}
          <span class="inspect-tag">${f}</span>
        </div>
        <button type="button" class="reset-btn" data-reset-now="true">${ae("inspect.reset_now",o)}</button>
      `}if(!e)return"";let d=!!this._selectedSlotKey,c=ji(e.start,l,o),u=[];return e.isLowest&&u.push(ae("inspect.lowest_tag",o)),e.isHighest&&u.push(ae("inspect.highest_tag",o)),this._config.show_planner&&a?.keys?.has(e.key)&&u.push(ae("inspect.best_window_tag",o)),`
      <div class="inspect-main">
        <span class="inspect-dot" style="background-color: ${this._tierColorCss(e.tier)};"></span>
        <span class="inspect-time">${c} ${Oi(e.start,e.intervalMinutes)}</span>
        <span class="inspect-price">${Pe(e.price,o,this._hass)} ${s}</span>
        ${u.map(p=>`<span class="inspect-tag">${p}</span>`).join("")}
      </div>
      ${d?`<button type="button" class="reset-btn" data-reset-now="true">${ae("inspect.reset_now",o)}</button>`:""}
    `}_clearPeriodHighlightInDom(){let e=this.shadowRoot;if(!e)return;this._selectedPeriodId=null;let t=e.querySelector(".selected-period-group");t&&t.remove(),e.querySelectorAll(".is-period-active, .is-period-dimmed").forEach(n=>{n.classList.remove("is-period-active","is-period-dimmed")}),e.querySelectorAll(".period-chip.active, .planner-bar.active, .kpi-tile.active").forEach(n=>{n.classList.remove("active")})}_updateSelectionDom(e,{lock:t=!0}={}){let n=this.shadowRoot,r=this._renderContext;if(!n||!r)return;this._selectedPeriodId&&this._clearPeriodHighlightInDom(),this._selectedSlotKey=e,t&&(this._lockedSlotKey=e);let a=!!e,o=e&&(r.visibleSlots.find(c=>c.key===e)||r.allSlots.find(c=>c.key===e))||r.defaultSlot;if(!o)return;let s=n.querySelector("[data-inspect-bar]");if(s){s.innerHTML=this._buildInspectBarHtml(o,null);let c=s.querySelector("[data-reset-now]");c&&c.addEventListener("click",()=>{this._updateSelectionDom(null,{lock:!0})})}let l=null;n.querySelectorAll("[data-bar-key]").forEach(c=>{let u=a&&c.getAttribute("data-bar-key")===o.key;c.classList.toggle("is-selected",u),u&&(l=c.getAttribute("data-center-x"))});let d=n.querySelector(".scrub-line");d&&(a&&l!==null?(d.setAttribute("x1",l),d.setAttribute("x2",l),d.classList.remove("is-hidden")):d.classList.add("is-hidden")),n.querySelectorAll(".timeline-segment").forEach(c=>{let u=a&&c.getAttribute("data-slot-key")===o.key;c.classList.toggle("is-selected",u)}),n.querySelectorAll(".kpi-tile[data-slot-key]").forEach(c=>{let u=a&&c.getAttribute("data-slot-key")===o.key;c.classList.toggle("active",u)})}_render(){try{this._renderInternal()}catch(e){this.shadowRoot&&(this.shadowRoot.innerHTML=`
          <ha-card>
            <div style="padding: 16px; color: var(--error-color, #db4437); font-size: 13px;">
              Energy price card render error: ${String(e?.message||e)}
            </div>
          </ha-card>
        `)}}_renderPriceBreakdown(e,t,n){if(!this._config.show_breakdown||!e||typeof e!="object")return"";let r=y=>{if(y==null||y==="")return null;let v=Number(y);return Number.isNaN(v)||!Number.isFinite(v)?null:v},a=r(e.spot_price),o=r(e.grid_tariff),s=r(e.system_tariff),l=r(e.transmission_tariff),d=r(e.electricity_tax),c=r(e.supplier_surcharge),p=s!==null||l!==null?(s||0)+(l||0):null,h=String(e.charge_owner||"").trim(),m=h?`${ae("breakdown.grid_tariff",t)} (${h})`:ae("breakdown.grid_tariff",t),g=[];if(a!==null&&g.push({label:ae("breakdown.spot",t),value:a,color:a<0?"var(--energy-tier-low, var(--success-color, #43a047))":"var(--primary-color)"}),o!==null&&Math.abs(o)>1e-4&&g.push({label:m,value:o,color:"#009688"}),p!==null&&Math.abs(p)>1e-4&&g.push({label:ae("breakdown.system_transmission",t),value:p,color:"#7e57c2"}),d!==null&&Math.abs(d)>1e-4&&g.push({label:ae("breakdown.electricity_tax",t),value:d,color:"#fb8c00"}),c!==null&&Math.abs(c)>1e-4&&g.push({label:ae("breakdown.surcharge",t),value:c,color:"#78909c"}),g.length<2)return"";let f=g.reduce((y,v)=>y+Math.max(0,v.value),0),b=f>0?g.filter(y=>y.value>0).map(y=>`
                <div
                  class="breakdown-segment"
                  style="width: ${(y.value/f*100).toFixed(2)}%; background-color: ${y.color};"
                  title="${Ln(y.label)}: ${Pe(y.value,t,this._hass)} ${Ln(n)}"
                ></div>
              `).join(""):"",_=[];return e.price_area&&_.push(Ln(e.price_area)),typeof e.vat_included=="boolean"&&_.push(ae(e.vat_included?"breakdown.vat_included":"breakdown.vat_excluded",t)),`
      <div class="breakdown-card">
        <div class="breakdown-header">
          <span class="breakdown-title">${ae("breakdown.title",t)}</span>
          ${_.length?`<span class="breakdown-meta">${_.join(" \xB7 ")}</span>`:""}
        </div>
        ${b?`<div class="breakdown-bar">${b}</div>`:""}
        <div class="breakdown-items">
          ${g.map(y=>`
            <span class="breakdown-item">
              <span class="breakdown-dot" style="background-color: ${y.color};"></span>
              <span class="breakdown-label">${Ln(y.label)}</span>
              <span class="breakdown-val ${y.value<0?"is-negative":""}">${Pe(y.value,t,this._hass)}</span>
            </span>
          `).join("")}
        </div>
      </div>
    `}_renderInternal(){if(!this.shadowRoot||!this._hass)return;let e=Ec(this._config,this._hass),t=this._hass.states[this._config.entity],n=this._config.title||ae("card.default_title",e);if(!t||t.state==="unavailable"||t.state==="unknown"){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${ae("status.unavailable",e)}</div>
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
      `;return}let r=t.attributes||{},a=this._resolveLinkedEntities(),o=this._config.currency_suffix||r.unit_of_measurement||ae("unit.currency_per_kwh",e);if(!this._hasStoredWindowHours&&!this._hasAppliedEntityDefaultWindow&&!this._config.has_explicit_window_hours&&a.cheapestWindowEntity){let C=Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours));[1,2,3,4].includes(C)&&(this._windowHours=C,this._hasAppliedEntityDefaultWindow=!0)}let s={low:this._resolveThreshold(a.lowEntity,"absolute_low_price","low_threshold",a.priceLevelEntity),medium:this._resolveThreshold(a.mediumEntity,"absolute_medium_price","medium_threshold",a.priceLevelEntity),high:this._resolveThreshold(a.highEntity,"absolute_high_price","high_threshold",a.priceLevelEntity)},{todayRawSlots:l,tomorrowRawSlots:d,hasTomorrow:c}=this._extractDayDatasets(r),u=this._classifyDaySlots(l,s),p=this._classifyDaySlots(d,s),h=[...u.slots,...p.slots],m=new Date,g=m.getTime(),f=h.find(C=>C.start.getTime()<=g&&g<C.start.getTime()+C.intervalMinutes*6e4)||u.slots[0],b=this._rangeMode==="tomorrow"&&!c?"today":this._rangeMode,_=u.slots;b==="tomorrow"&&c?_=p.slots:b==="both"&&c&&(_=h);let y=new Set(_.map(C=>C.key));if(this._selectedSlotKey&&!y.has(this._selectedSlotKey)&&(this._selectedSlotKey=null,this._lockedSlotKey=null),!_.length){this.shadowRoot.innerHTML=`
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${ae("status.unavailable",e)}</div>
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
      `;return}let v=_.some(C=>C.tier==="extreme"),w=b==="tomorrow"?0:g,x=this._findBestUpcomingWindow(_,w,this._windowHours),E=this._groupUpcomingPeriods(_,w),S=new Map;x&&S.set(x.id,x),E.forEach(C=>{S.set(C.id,C)});let M=this._selectedPeriodId&&S.get(this._selectedPeriodId)||null;this._selectedPeriodId&&!M&&(this._selectedPeriodId=null);let k=f&&y.has(f.key)&&f||_[0],T=this._selectedSlotKey&&_.find(C=>C.key===this._selectedSlotKey)||k;this._renderContext={allSlots:h,visibleSlots:_,todaySlots:u.slots,tomorrowSlots:p.slots,currentSlot:f,defaultSlot:k,bestWindow:x,language:e,currencySuffix:o,nowDate:m};let L=Number(t.state),$=Number.isNaN(L)?f?.price:L,N=a.priceLevelEntity?String(this._hass.states[a.priceLevelEntity]?.state||"").toLowerCase():"",I=["low","medium","high","extreme"].includes(N)?N:f?f.tier:"medium",P=_.length?_.reduce((C,O)=>O.price<C.price?O:C,_[0]):null,D=_.length?_.reduce((C,O)=>O.price>C.price?O:C,_[0]):null,R=_.length?_.reduce((C,O)=>C+O.price,0)/_.length:null,q=_.filter(C=>C.start.getTime()+C.intervalMinutes*6e4>g),Y=q.length?q.reduce((C,O)=>O.price<C.price?O:C,q[0]):null,X=b==="both"&&c,B=C=>{let O=Oi(C.start,C.intervalMinutes);return X?`${ji(C.start,m,e)} ${O}`:O},J=x?ji(x.start,m,e):"",H=x&&!Zi(x.start,new Date(x.end.getTime()-1e3)),V=x?H?`${J} ${oi(x.start)} - ${ji(new Date(x.end.getTime()-1e3),m,e)} ${oi(x.end)}`:`${J} ${oi(x.start)} - ${oi(x.end)}`:"",G=this._viewMode==="chart"?`
          <div class="chart-wrapper">
            ${this._renderChartSvg(_,g,x,M,this._selectedSlotKey,s,e,o)}
          </div>
        `:`
          <div class="timeline-wrapper">
            ${b!=="tomorrow"?this._renderTimelineRow(ae("status.today",e),u,g,x?.keys,M?.keys,this._selectedSlotKey,e):""}
            ${b!=="today"&&c?this._renderTimelineRow(ae("status.tomorrow",e),p,g,x?.keys,M?.keys,this._selectedSlotKey,e):""}
          </div>
        `,ne=C=>!!(C&&!M&&this._selectedSlotKey===C.key),ge=this._config.show_kpis?`
        <div class="kpi-grid">
          ${P?`
            <button type="button" class="kpi-tile ${ne(P)?"active":""}" data-slot-key="${P.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-down-bold-circle-outline" style="color: ${this._tierColorCss(P.tier)};"></ha-icon>
                <span>${ae("kpi.lowest",e)}</span>
              </div>
              <div class="kpi-value">${Pe(P.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${B(P)}</div>
            </button>
          `:""}
          ${D?`
            <button type="button" class="kpi-tile ${ne(D)?"active":""}" data-slot-key="${D.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-up-bold-circle-outline" style="color: ${this._tierColorCss(D.tier)};"></ha-icon>
                <span>${ae("kpi.highest",e)}</span>
              </div>
              <div class="kpi-value">${Pe(D.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${B(D)}</div>
            </button>
          `:""}
          ${b!=="tomorrow"&&Y?`
            <button type="button" class="kpi-tile ${ne(Y)?"active":""}" data-slot-key="${Y.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:clock-check-outline" style="color: ${this._tierColorCss(Y.tier)};"></ha-icon>
                <span>${ae("kpi.remaining_lowest",e)}</span>
              </div>
              <div class="kpi-value">${Pe(Y.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${B(Y)}</div>
            </button>
          `:R!==null?`
            <div class="kpi-tile static">
              <div class="kpi-label">
                <ha-icon icon="mdi:chart-line-variant"></ha-icon>
                <span>${ae("kpi.average",e)}</span>
              </div>
              <div class="kpi-value">${Pe(R,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${ae(b==="tomorrow"?"status.tomorrow":"status.today",e)}</div>
            </div>
          `:""}
        </div>
      `:"",we=a.cheapestWindowEntity?Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours)):null,fe=!!(a.inCheapestWindowEntity&&this._hass.states[a.inCheapestWindowEntity]?.state==="on")&&(!we||we===this._windowHours),Se=!!(x&&f&&x.keys?.has(f.key)),Ae=fe||Se,F=this._config.show_planner?`
        <div class="planner-bar ${this._selectedPeriodId==="best_window"?"active":""} ${Ae?"is-live-now":""}">
          <div class="planner-left">
            <div class="planner-title">
              <ha-icon icon="${Ae?"mdi:leaf":"mdi:washing-machine"}"></ha-icon>
              <span>${ae("planner.label",e)}</span>
              ${Ae?`<span class="planner-active-badge">${ae("planner.active_now",e)}</span>`:""}
            </div>
            <button type="button" class="planner-result" ${x?'data-period-id="best_window"':"disabled"}>
              ${x?`${V} (${ae("planner.average_prefix",e)} ${Pe(x.averagePrice,e,this._hass)} ${o})`:ae("planner.no_window",e)}
            </button>
          </div>
          <div class="duration-pills">
            ${[1,2,3,4].map(C=>`
              <button type="button" class="dur-btn ${this._windowHours===C?"active":""}" data-window-hours="${C}">
                ${C}${ae("unit.hour_short",e)}
              </button>
            `).join("")}
          </div>
        </div>
      `:"",me=this._renderPriceBreakdown(r,e,o),ke=this._config.show_periods&&E.length?`
        <div class="periods-list">
          <div class="periods-title">${ae("blocks.upcoming_title",e)}</div>
          <div class="periods-grid">
            ${E.map(C=>{let O=this._selectedPeriodId===C.id,te=b==="both"&&c?`${C.dayOffset===0?ae("status.today",e):ae("status.tomorrow",e)} `:"";return`
                  <button
                    type="button"
                    class="period-chip ${O?"active":""}"
                    data-period-id="${C.id}"
                  >
                    <span class="period-dot" style="background-color: ${this._tierColorCss(C.tier)};"></span>
                    <span class="period-text">
                      <span class="period-time">${te}${oi(C.start)}\u2013${oi(C.end)}</span>
                      <span class="period-meta">${ae(`tier.${C.tier}`,e)} \xB7 ${ae("planner.average_prefix",e)} ${Pe(C.averagePrice,e,this._hass)}</span>
                    </span>
                  </button>
                `}).join("")}
          </div>
        </div>
      `:"",Ee=this._config.show_legend?`
        <div class="legend-row">
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("low")};"></span>
            ${ae("legend.cheap",e)}${s.low!==null?` <= ${Pe(s.low,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("medium")};"></span>
            ${ae("legend.medium",e)}${s.medium!==null?` >= ${Pe(s.medium,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("high")};"></span>
            ${ae("legend.expensive",e)}${s.high!==null?` >= ${Pe(s.high,e,this._hass)}`:""}
          </span>
          ${v?`
            <span class="legend-item">
              <span class="legend-dot" style="background-color: ${this._tierColorCss("extreme")};"></span>
              ${ae("legend.extreme",e)}
            </span>
          `:""}
        </div>
      `:"";this.shadowRoot.innerHTML=`
      <ha-card>
        <div class="card-content">
          <div class="header-row">
            <div class="header-left">
              <div class="title-line">
                <ha-icon icon="mdi:flash" class="title-icon" style="color: ${this._tierColorCss(I)};"></ha-icon>
                <span class="card-title">${n}</span>
              </div>
              <div class="now-price-line">
                <span class="now-price">${Pe($,e,this._hass)}</span>
                <span class="now-unit">${o}</span>
                <span class="tier-pill" style="background-color: color-mix(in srgb, ${this._tierColorCss(I)} 18%, transparent); color: ${this._tierColorCss(I)};">
                  ${ae(`tier.${I}`,e)}
                </span>
              </div>
            </div>
            <div class="segmented-control" role="tablist">
              <button type="button" class="seg-btn ${this._viewMode==="chart"?"active":""}" data-view="chart">
                <ha-icon icon="mdi:chart-bar"></ha-icon>
                <span>${ae("view.chart",e)}</span>
              </button>
              <button type="button" class="seg-btn ${this._viewMode==="timeline"?"active":""}" data-view="timeline">
                <ha-icon icon="mdi:view-week-outline"></ha-icon>
                <span>${ae("view.timeline",e)}</span>
              </button>
            </div>
          </div>

          <div class="controls-row">
            <div class="range-pills">
              <button type="button" class="pill-btn ${b==="today"?"active":""}" data-range="today">
                ${ae("status.today",e)}
              </button>
              <button type="button" class="pill-btn ${b==="tomorrow"?"active":""} ${c?"":"disabled"}" data-range="tomorrow" ${c?"":"disabled"}>
                ${ae("status.tomorrow",e)}
              </button>
              <button type="button" class="pill-btn ${b==="both"?"active":""}" data-range="both">
                ${ae("status.both_days",e)}
              </button>
            </div>
            ${c?"":`<span class="pending-note">${ae("status.tomorrow_pending",e)}</span>`}
          </div>

          ${T||M?`<div class="inspect-bar" data-inspect-bar>${this._buildInspectBarHtml(T,M)}</div>`:""}

          ${G}
          ${ge}
          ${F}
          ${me}
          ${ke}
          ${Ee}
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
    `,this._bindEvents()}_attachScrubbing(e,t){let n=!1,r=!1,a=!1,o=!1,s=null,l=null,d=null,c=0,u=0,p=null;e.addEventListener("pointerdown",m=>{if(m.pointerType==="mouse"&&m.button!==0)return;let g=t(m.clientX);if(g&&(n=!0,this._isScrubbing=!0,r=!1,a=!1,s=this._lockedSlotKey,l=this._selectedPeriodId,o=!l&&s===g,d=g,c=m.clientX,u=m.clientY,p=m.pointerId,m.pointerType==="mouse")){try{e.setPointerCapture(m.pointerId)}catch{}this._updateSelectionDom(g,{lock:!0})}}),e.addEventListener("pointermove",m=>{if(n){if(p!==null&&m.pointerId!==p)return;let g=Math.abs(m.clientX-c),f=Math.abs(m.clientY-u);if(!r&&g>6&&g>=f){r=!0;try{e.setPointerCapture(m.pointerId)}catch{}d&&this._updateSelectionDom(d,{lock:!0})}if(r||m.pointerType==="mouse"){m.cancelable&&m.preventDefault();let b=t(m.clientX);b&&b!==this._selectedSlotKey&&(a=!0,this._updateSelectionDom(b,{lock:!0}))}return}if(m.pointerType==="mouse"&&!this._selectedPeriodId){let g=t(m.clientX);g&&g!==this._selectedSlotKey&&this._updateSelectionDom(g,{lock:!1})}}),e.addEventListener("pointerleave",m=>{m.pointerType==="mouse"&&!n&&!this._selectedPeriodId&&this._selectedSlotKey!==this._lockedSlotKey&&this._updateSelectionDom(this._lockedSlotKey,{lock:!1})});let h=m=>{if(!(!n||p!==null&&m.pointerId!==p)){if(p!==null)try{e.hasPointerCapture?.(p)&&e.releasePointerCapture(p)}catch{}if(m.type==="pointercancel"?l?(this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=l,this._render()):this._selectedSlotKey!==s&&this._updateSelectionDom(s,{lock:!0}):m.type==="pointerup"&&!a&&!r&&(o?this._updateSelectionDom(null,{lock:!0}):d&&this._updateSelectionDom(d,{lock:!0})),n=!1,this._isScrubbing=!1,r=!1,d=null,p=null,this._hasDeferredRender){this._hasDeferredRender=!1;let g=this._computeStateSignature();g!==this._lastStateSignature&&(this._lastStateSignature=g,this._render())}}};e.addEventListener("pointerup",h),e.addEventListener("pointercancel",h),e.addEventListener("lostpointercapture",h)}_bindEvents(){let e=this.shadowRoot,t=this._renderContext;if(!e)return;e.querySelectorAll("[data-view]").forEach(r=>{r.addEventListener("click",()=>{this._viewMode=r.getAttribute("data-view"),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-range]").forEach(r=>{r.addEventListener("click",()=>{r.disabled||(this._rangeMode=r.getAttribute("data-range"),this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._savePreferences(),this._render())})}),e.querySelectorAll("[data-window-hours]").forEach(r=>{r.addEventListener("click",()=>{this._windowHours=Number(r.getAttribute("data-window-hours")),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-reset-now]").forEach(r=>{r.addEventListener("click",()=>{this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._render()})}),e.querySelectorAll("[data-period-id]").forEach(r=>{r.addEventListener("click",()=>{if(r.disabled)return;let a=r.getAttribute("data-period-id");this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=this._selectedPeriodId===a?null:a,this._render()})}),e.querySelectorAll(".kpi-tile[data-slot-key]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-slot-key"),s=!this._selectedPeriodId&&this._lockedSlotKey===a?null:a;this._updateSelectionDom(s,{lock:!0}),s===null&&r.blur()})});let n=e.querySelector(".price-svg");if(n&&this._chartGeometry&&t?.visibleSlots?.length){let{svgWidth:r,paddingLeft:a,plotWidth:o,slotCount:s}=this._chartGeometry;this._attachScrubbing(n,l=>{let d=n.getBoundingClientRect();if(!d.width)return null;let u=((l-d.left)/d.width*r-a)/o,p=Math.min(s-1,Math.max(0,Math.floor(u*s)));return t.visibleSlots[p]?.key||null}),e.querySelectorAll(".bar-group").forEach(l=>{l.addEventListener("keydown",d=>{if(d.key==="Enter"||d.key===" "){d.preventDefault();let c=l.getAttribute("data-slot-key"),u=!this._selectedPeriodId&&this._lockedSlotKey===c;this._updateSelectionDom(u?null:c,{lock:!0})}})})}e.querySelectorAll(".timeline-ribbon").forEach(r=>{let o=Number(r.getAttribute("data-day-offset"))===1?t?.tomorrowSlots:t?.todaySlots;o?.length&&this._attachScrubbing(r,s=>{let l=r.getBoundingClientRect();if(!l.width)return null;let d=(s-l.left)/l.width,c=Math.min(o.length-1,Math.max(0,Math.floor(d*o.length)));return o[c]?.key||null})})}};customElements.get("mj-energy-price-card")||customElements.define("mj-energy-price-card",qr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-energy-price-card")||window.customCards.push({type:"mj-energy-price-card",name:"MJ Energy price card",description:"Interactive native-look electricity price chart and timeline with GUI configuration, hybrid thresholds, live threshold lines, period highlighting, and cheapest window planner.",preview:!0});var $c=/^[a-z][a-z0-9_]*(\.[a-z0-9_]+){2,}$/i,Mc=new Set(["com","org","net","tv","dk","se","no","de","uk","eu","io","app","apps","android","androidtv","atv","google","googleplay","livingroom","leanback","dtv","osat","ninja","client","mobile","player","release"]),yt={"com.netflix.ninja":{name:"Netflix",icon:"mdi:netflix"},"com.netflix.mediaclient":{name:"Netflix",icon:"mdi:netflix"},"com.google.android.youtube.tv":{name:"YouTube",icon:"mdi:youtube"},"com.google.android.youtube.tvkids":{name:"YouTube Kids",icon:"mdi:youtube"},"com.google.android.youtube.tvmusic":{name:"YouTube Music",icon:"mdi:youtube"},"com.google.android.youtube":{name:"YouTube",icon:"mdi:youtube"},"com.disney.disneyplus":{name:"Disney+",icon:"mdi:television-play"},"com.amazon.amazonvideo.livingroom":{name:"Prime Video",icon:"mdi:television-play"},"com.amazon.avod.thirdpartyclient":{name:"Prime Video",icon:"mdi:television-play"},"com.wbd.stream":{name:"Max",icon:"mdi:television-play"},"com.hbo.hbonow":{name:"Max",icon:"mdi:television-play"},"com.apple.atve.androidtv.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.apple.atve.sony.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.spotify.tv.android":{name:"Spotify",icon:"mdi:spotify"},"com.plexapp.android":{name:"Plex",icon:"mdi:plex"},"org.jellyfin.androidtv":{name:"Jellyfin",icon:"mdi:television-play"},"org.xbmc.kodi":{name:"Kodi",icon:"mdi:kodi"},"tv.twitch.android.app":{name:"Twitch",icon:"mdi:twitch"},"com.skyshowtime.skyshowtime.google":{name:"SkyShowtime",icon:"mdi:television-play"},"com.discovery.dplus":{name:"Discovery+",icon:"mdi:television-play"},"tv.pluto.android":{name:"Pluto TV",icon:"mdi:television-play"},"com.valvesoftware.steamlink":{name:"Steam Link",icon:"mdi:steam"},"com.nvidia.geforcenow":{name:"GeForce NOW",icon:"mdi:gamepad-variant"},"dk.dr.drtv":{name:"DRTV",icon:"mdi:television-classic"},"dk.dr.tv":{name:"DRTV",icon:"mdi:television-classic"},"dk.tv2.tv2play":{name:"TV 2 Play",icon:"mdi:television-play"},"dk.tv2.play":{name:"TV 2 Play",icon:"mdi:television-play"},"com.viaplay.android":{name:"Viaplay",icon:"mdi:television-play"},"dk.yousee.tv":{name:"YouSee TV",icon:"mdi:television-classic"},"dk.norlys.play":{name:"Norlys Play",icon:"mdi:television-play"},"com.allente.tv":{name:"Allente",icon:"mdi:television-classic"},"se.svt.android.svtplay":{name:"SVT Play",icon:"mdi:television-classic"},"no.nrk.tv":{name:"NRK TV",icon:"mdi:television-classic"},"com.dazn":{name:"DAZN",icon:"mdi:television-play"},"com.sony.dtv.livingdecor":{name:"Living Decor",icon:"mdi:image-frame"},"com.sony.dtv.tvx":{name:"Live TV",icon:"mdi:television-classic"},"com.sony.dtv.osat.video":{name:"Media Player",icon:"mdi:play-box-outline"},"com.sony.dtv.braviasyncmenu":{name:"BRAVIA Sync",icon:"mdi:hdmi-port"},"com.sony.dtv.settings":{name:"Settings",icon:"mdi:cog"},"com.google.android.tv":{name:"Live TV",icon:"mdi:television-classic"},"com.google.android.tvlauncher":{name:"Home",icon:"mdi:home"},"com.google.android.apps.tv.launcherx":{name:"Google TV",icon:"mdi:home"},"com.google.android.backdrop":{name:"Ambient mode",icon:"mdi:image-frame"},"com.google.android.videos":{name:"Google TV",icon:"mdi:movie-open-outline"},"com.google.android.apps.mediashell":{name:"Chromecast",icon:"mdi:cast-connected"},"com.android.vending":{name:"Google Play",icon:"mdi:google-play"},"com.android.tv.settings":{name:"Settings",icon:"mdi:cog"}};function In(i){let e=String(i||"").trim();return!!e&&$c.test(e)}function Cc(i){let e=String(i||"").trim();if(!e)return"";let t=yt[e.toLowerCase()];if(t)return t.name;let n=e.split(".").filter(Boolean),r="";for(let o=n.length-1;o>=0;o-=1){let s=n[o];if(!Mc.has(s.toLowerCase())){r=s;break}}r||(r=n[n.length-1]||e);let a=r.replace(/[_-]+/g," ").replace(/([a-z])([A-Z])/g,"$1 $2").trim();return a?a.charAt(0).toUpperCase()+a.slice(1):e}function $o(i){let e=String(i?.entity_picture_local||i?.entity_picture||"").trim();return!e||e.toLowerCase()==="none"?"":e}function Lc(i,e){if(!i?.states||!i?.entities)return{activity:"",pictureUrl:""};let t=i.entities[e],n=t?.device_id||null,r=t?.area_id||(n?i.devices?.[n]?.area_id:null)||null,a="",o="",s="",l="";for(let[d,c]of Object.entries(i.states)){if(!c||d===e)continue;let u=d.startsWith("remote."),p=d.startsWith("media_player.");if(!u&&!p)continue;let h=i.entities[d],m=h?.platform==="androidtv_remote",g=!!(n&&h?.device_id===n),f=h?.area_id||(h?.device_id?i.devices?.[h.device_id]?.area_id:null)||null,b=!!(r&&f===r&&m);if(!g&&!b)continue;let _=String(c.state||"").toLowerCase();if(["off","standby","unavailable","unknown"].includes(_))continue;let y=c.attributes||{},v=u?String(y.current_activity||"").trim():String(y.app_name||y.source||"").trim(),w=$o(y);g?(!a&&v&&(a=v),!o&&w&&(o=w)):b&&(!s&&v&&(s=v),!l&&w&&(l=w))}return{activity:a||s,pictureUrl:o||l}}var Ao=new WeakMap;function Ic(i,e){if(!i||!e)return{activity:"",pictureUrl:""};let t=Ao.get(i);if(t||(t=new Map,Ao.set(i,t)),t.has(e))return t.get(e);let n=Lc(i,e);return t.set(e,n),n}function vt(i,e,t){let n=i?.states?.[e]?.attributes||{},r=String(t||"").trim(),a=String(n.app_id||"").trim(),o=r.toLowerCase(),s=a.toLowerCase(),l=$o(n),d=()=>Ic(i,e),c=()=>l||d().pictureUrl;if(In(r)){let h=d(),m=h.activity;if(m&&!In(m)){let g=yt[o]||yt[s]||null;return{name:m,icon:g?.icon||"mdi:television-play",pictureUrl:l||h.pictureUrl,isPackageMapped:!0}}}if(o&&yt[o])return{name:yt[o].name,icon:yt[o].icon,pictureUrl:c(),isPackageMapped:!0};if(s&&yt[s])return!r||In(r)?{name:yt[s].name,icon:yt[s].icon,pictureUrl:c(),isPackageMapped:!0}:{name:r,icon:yt[s].icon,pictureUrl:c(),isPackageMapped:!1};if(In(r)){let h=d(),m=h.activity;if(m){let g=m.toLowerCase();if(yt[g])return{name:yt[g].name,icon:yt[g].icon,pictureUrl:l||h.pictureUrl,isPackageMapped:!0}}return{name:Cc(r),icon:"mdi:apps",pictureUrl:l||h.pictureUrl,isPackageMapped:!0}}let u=d(),p=u.activity?yt[u.activity.toLowerCase()]:null;return{name:r,icon:p?.icon||null,pictureUrl:l||u.pictureUrl,isPackageMapped:!1}}var Mo="mj_navbar_paused_media_v1",Co="mj_navbar_tv_passthrough_v1",Vr=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,Nc=/\b(tv|e?arc|optical|hdmi|line[- ]?in)\b/i,Ur=new Map;function Pc(){let i=new Map;try{let e=window.localStorage?.getItem(Mo);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a?.pausedSinceMs||0);Number.isFinite(o)&&o>0&&n-o<=864e5&&i.set(r,{pausedSinceMs:o,mediaKey:String(a?.mediaKey||"")})}}catch{}return i}function Lo(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())r&&e-r.pausedSinceMs<=864e5&&(t[n]={pausedSinceMs:r.pausedSinceMs,mediaKey:r.mediaKey||""});window.localStorage?.setItem(Mo,JSON.stringify(t))}catch{}}function Rc(){let i=new Map;try{let e=window.localStorage?.getItem(Co);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a||0);Number.isFinite(o)&&o>0&&n-o<=144e5&&i.set(r,o)}}catch{}return i}function Io(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())e-r<=144e5&&(t[n]=r);window.localStorage?.setItem(Co,JSON.stringify(t))}catch{}}var vi=Pc(),wi=Rc();function Nn(i){if(!i||i.isTv)return!1;let e=String(i.source||"").trim(),t=String(i.mediaTitle||"").trim(),n=String(i.appName||"").trim();if(e&&Vr.test(e)||t&&Vr.test(t)||n&&Vr.test(n))return!0;if(!i.mediaArtist&&!(i.mediaDuration>0)){let r=`${e} ${t}`.trim();if(r&&Nc.test(r))return!0}return!1}function tn(i){return Ur.get(i)||null}function Dc(i,e){Ur.set(i,e)}function Vt(i){Ur.delete(i)}function si(i,e,t=""){let n=vi.get(i);n&&n.pausedSinceMs===e&&n.mediaKey===t||(vi.set(i,{pausedSinceMs:e,mediaKey:t}),Lo(vi))}function en(i){vi.has(i)&&(vi.delete(i),Lo(vi))}function Dt(i){i&&(Vt(i),en(i))}function Pn(i,e){if(!Array.isArray(i)||i.length<2)return;let t=new Map;for(let n of i){if(!n||e?.has(n.entityId)||!(n.isPlaying||n.isBuffering))continue;let r=String(n.mediaTitle||"").trim().toLowerCase();r&&(t.has(r)||t.set(r,new Set),t.get(r).add(n.entityId))}if(t.size!==0)for(let n of i){if(!n||e?.has(n.entityId)||n.isPlaying||n.isBuffering||n.isTvOn||!n.isIdleState&&!n.isPaused||n.hasOwnMediaTitle)continue;let r=String(n.mediaTitle||"").trim().toLowerCase();if(!r)continue;let a=t.get(r);if(!a)continue;let o=!1;for(let s of a)if(s!==n.entityId){o=!0;break}o&&(Dt(n.entityId),e?.add(n.entityId))}}function Rn(i,e=Date.now()){let t=wi.get(i)||0;wi.set(i,e),(!t||e-t>=6e4)&&Io(wi)}function No(i){wi.has(i)&&(wi.delete(i),Io(wi))}function Oc(i,e=Date.now()){let t=wi.get(i)||0;return t?e-t>144e5?(No(i),!1):!0:!1}function Dn({entityId:i,stateObject:e,isTv:t,isIdleState:n,isTvPassthrough:r,mediaTitle:a,mediaArtist:o,mediaDuration:s,nowMs:l=Date.now()}){let d=tn(i),c=e?.attributes||{};if(!t&&!d&&(r||Oc(i,l)))return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let u=vi.get(i)||null,p=!!(u&&l-u.pausedSinceMs<=18e4);if(n&&!d&&!p)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};if(!a&&!d)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let h=e?.last_changed?Date.parse(e.last_changed):0,m=Number.isFinite(h)&&h>0?h:0,g=`${a}|${o}|${Math.round(Number(c.media_position||0))}|${c.media_position_updated_at||""}`,f=u&&(!u.mediaKey||u.mediaKey===g)?u.pausedSinceMs:0;if(!f){if(d)f=m>=d.lastActiveAt-1e4?Math.min(l,m):l;else{let b=Number(c.media_position||0),_=c.media_position_updated_at?Date.parse(c.media_position_updated_at):0;if(Number.isFinite(_)&&_>0){if(s>0){let y=_+Math.max(0,s-Math.max(0,b))*1e3+3e4;if(l-y>18e4)return si(i,y,g),Vt(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}else if(l-_>18e4&&m>_+3e4)return si(i,_,g),Vt(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}f=m>0?Math.min(l,m):0}f>0&&si(i,f,g)}return!f||l-f>18e4?(Vt(i),f>0&&si(i,f,g),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}):{isActive:!0,pausedExpiresAt:f+18e4,cachedSnapshot:d}}function On(i,e=Date.now()){i&&((i.isPlaying||i.isBuffering)&&!i.isTvPassthrough?(No(i.entityId),en(i.entityId),Dc(i.entityId,{mediaTitle:i.mediaTitle||"",mediaArtist:i.mediaArtist||"",pictureUrl:i.pictureUrl||"",source:i.source||"",lastActiveAt:e})):i.isTvOn&&en(i.entityId))}function jn(i){let e=0;if(Array.isArray(i))for(let t of i)t?.isPaused&&t.pausedExpiresAt>0&&(e===0||t.pausedExpiresAt<e)&&(e=t.pausedExpiresAt);return e}var jc=1,Hc=2,Yr=4,Fc=8,Bc=16,zc=32,qc=128,Vc=256,Uc=1024,Wc=2048,Gc=4096,Kc=16384,Yc=32768,Xc=65536,Qc=262144,jo=524288,Po=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,Jc="mj_music_card_selected_player",Ro=new Set,Wr={en:{"state.off":"Off","state.standby":"Standby","state.idle":"Idle","state.on":"On","state.playing":"Playing","state.paused":"Paused","state.buffering":"Buffering...","state.unavailable":"Unavailable","state.unknown":"Unknown","action.close":"Close","action.entity_details":"Entity details","action.open_media_view":"Open Media view","action.turn_on":"Turn on","action.turn_off":"Turn off","action.play":"Play","action.pause":"Pause","action.stop":"Stop","action.previous":"Previous track","action.next":"Next track","action.shuffle":"Shuffle","action.repeat":"Repeat","action.mute":"Mute","action.unmute":"Unmute","action.volume":"Volume","action.volume_down":"Volume down","action.volume_up":"Volume up","action.seek":"Playback position","action.source":"Source","action.sound_mode":"Sound mode","action.select_source":"Select source","action.select_sound_mode":"Select sound mode","volume.controlling":"Volume \xB7 {name}","group.title":"Speaker group","group.main":"Main","group.move_here":"Move here","group.speakers_count":"{count} speakers","group.update_error":"Could not update speaker group for {name}.","group.transfer_ok":"Moved playback to {name}.","group.transfer_error":"Could not move playback to {name}."},da:{"state.off":"Slukket","state.standby":"Standby","state.idle":"Inaktiv","state.on":"T\xE6ndt","state.playing":"Afspiller","state.paused":"Sat p\xE5 pause","state.buffering":"Indl\xE6ser...","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","action.close":"Luk","action.entity_details":"Entitetsdetaljer","action.open_media_view":"\xC5bn Medie-visning","action.turn_on":"T\xE6nd","action.turn_off":"Sluk","action.play":"Afspil","action.pause":"Pause","action.stop":"Stop","action.previous":"Forrige nummer","action.next":"N\xE6ste nummer","action.shuffle":"Bland","action.repeat":"Gentag","action.mute":"Sl\xE5 lyd fra","action.unmute":"Sl\xE5 lyd til","action.volume":"Lydstyrke","action.volume_down":"Skru ned","action.volume_up":"Skru op","action.seek":"Afspilningsposition","action.source":"Kilde","action.sound_mode":"Lydtilstand","action.select_source":"V\xE6lg kilde","action.select_sound_mode":"V\xE6lg lydtilstand","volume.controlling":"Lydstyrke \xB7 {name}","group.title":"H\xF8jttalergruppe","group.main":"Hoved","group.move_here":"Flyt hertil","group.speakers_count":"{count} h\xF8jttalere","group.update_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","group.transfer_ok":"Flyttede afspilning til {name}.","group.transfer_error":"Kunne ikke flytte afspilning til {name}."}};function be(i,e="en",t={}){let r=(Wr[e]||Wr.en)[i]??Wr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Hn(i){if(!Number.isFinite(i)||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),r=e%60;return t>0?`${t}:${String(n).padStart(2,"0")}:${String(r).padStart(2,"0")}`:`${n}:${String(r).padStart(2,"0")}`}function nn(i){return String(i??"").toLowerCase().replace(/[^a-z0-9æøå]+/g,"")}function Ho(i){return String(i||"").replace(/\s*\(Music Assistant\)\s*$/i,"").replace(/\s+Music Assistant\s*$/i,"").trim()}function Do(i,e){let t=i?.entities?.[e];return t?.area_id?t.area_id:Ar(i,t?.device_id).find(r=>r.area_id)?.area_id||null}function Zc(i,e,t){let n=i?.attributes||{};if(n.icon)return n.icon;let r=String(n.device_class||"").toLowerCase();return r==="tv"?t?"mdi:television":"mdi:television-off":r==="receiver"?"mdi:audio-video":e?.platform==="cast"?t?"mdi:cast-connected":"mdi:cast":t?"mdi:speaker":"mdi:speaker-off"}function ed(i,e){let t=Do(i,e);if(!t||!i?.states)return null;for(let[n,r]of Object.entries(i.states)){if(!n.startsWith("media_player.")||n===e||!r)continue;let a=r.attributes||{};if(a.device_class==="tv"||Do(i,n)!==t||!(Number(a.supported_features||0)&Yr))continue;let s=String(a.source||"").trim(),l=String(a.media_title||a.app_name||"").trim();if(s&&Po.test(s)||l&&Po.test(l))return n}return null}function td(i,e){if(!i?.states||!e)return[];let t=i.entities||{},n=[];for(let[r,a]of Object.entries(i.states)){if(!r.startsWith("media_player.")||!a||a.state==="unavailable")continue;let o=t[r];if(o&&(o.hidden===!0||o.hidden_by!=null||o.disabled_by!=null)||Ar(i,o?.device_id).some(p=>p.disabled_by!=null)||o?.platform!==e)continue;let l=a.attributes||{},d=Number(l.supported_features||0);if(!(d&jo))continue;let c=typeof l.volume_level=="number"?l.volume_level:null,u=l.friendly_name||r;n.push({entityId:r,friendlyName:e==="music_assistant"&&Ho(u)||u,supportsVolume:(d&Yr)!==0,volumePercent:c!==null?Math.round(Math.max(0,Math.min(1,c))*100):50,isMuted:l.is_volume_muted===!0,state:a.state})}return n.sort((r,a)=>r.friendlyName.localeCompare(a.friendlyName))}function id(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function Oo(){let i=(window.location.pathname||"/").replace(/\/+$/,"");if(i.endsWith("/media"))return null;let e=i.split("/").filter(Boolean);return e.length===0?null:`/${e[0]}/media`}function Gr(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a=!!e.isSeekSlider,o="idle",s=null,l=0,d=0,c=h=>{let m=i.getBoundingClientRect();if(m.width<=0)return t;let g=a?Math.max(0,Math.min(1,(h-m.left)/m.width)):Math.max(0,Math.min(1,(h-(m.left+9))/Math.max(1,m.width-18)));return Math.round(t+g*(n-t))},u=h=>{let m=Math.max(t,Math.min(n,Number(h))),g=n>t?(m-t)/(n-t):0,f=g*100;return i.style.setProperty("--slider-pct",`${f.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(m)),i.setAttribute("data-value",String(m)),m};i.addEventListener("pointerdown",h=>{if(!(r||h.button>0))if(h.stopPropagation(),s=h.pointerId,l=h.clientX,d=h.clientY,h.pointerType==="mouse"){o="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let m=u(c(h.clientX));e.onInput?.(m)}else o="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==s||o==="idle"||o==="cancelled")return;let m=h.clientX-l,g=h.clientY-d;if(o==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(m)){o="cancelled";return}if(Math.abs(m)>=8&&Math.abs(m)>=Math.abs(g)){o="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(o==="dragging"){h.stopPropagation();let f=u(c(h.clientX));e.onInput?.(f)}});let p=(h,m)=>{if(h.pointerId!==s)return;let g=o;if(o="idle",s=null,i.classList.remove("dragging"),g==="dragging"){if(!m){let f=u(c(h.clientX));e.onCommit?.(f)}e.onDragEnd?.()}else if(g==="pending"&&!m){let f=u(c(h.clientX));e.onInput?.(f),e.onCommit?.(f)}};i.addEventListener("pointerup",h=>p(h,!1)),i.addEventListener("pointercancel",h=>p(h,!0)),i.addEventListener("lostpointercapture",h=>{o==="dragging"&&h.pointerId===s&&p(h,!0)}),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(r)return;let m=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let f=u(m+g);e.onInput?.(f),e.onCommit?.(f)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let f=u(m-g);e.onInput?.(f),e.onCommit?.(f)}})}var Kr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._entityId="",this._hass=null,this._originHost=null,this._options={},this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._fallbackPortal=null,this._contentContainer=null,this._lastRenderSignature="",this._isDraggingSlider=!1,this._hasPendingRender=!1,this._closeActiveDropdown=null,this._volumeCommitTimer=null,this._peerVolumeTimers=new Map,this._pendingGroupPeers=new Map,this._progressInterval=null,this._activeProgressMeta=null,this._stateUnsubscribe=null,this._hassPollTimer=null,this._previousBodyOverflow="",this._boundLocationClose=()=>{this._isOpen&&this.close()},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase()}_renderHostBase(){this.shadowRoot.innerHTML=`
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
          --ha-dialog-max-width: 460px;
          --dialog-content-padding: 6px 16px max(26px, calc(18px + env(safe-area-inset-bottom, 0px)));
        }
        .dialog-header-actions {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          padding-right: 8px;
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
        .header-icon-btn:hover {
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
        }
        .mp-popup-body {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding-bottom: max(8px, env(safe-area-inset-bottom, 0px));
          color: var(--primary-text-color);
        }
        .mp-hero {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 12px;
          padding: 18px 16px 16px;
          border-radius: 18px;
          background: linear-gradient(
            180deg,
            rgba(76, 175, 80, 0.14) 0%,
            rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.04) 100%
          );
          border: 1px solid rgba(76, 175, 80, 0.24);
        }
        .mp-hero.is-idle {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          border-color: var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          padding: 24px 16px;
        }
        .mp-hero-power {
          position: absolute;
          top: 10px;
          right: 10px;
        }
        .mp-art {
          width: 144px;
          height: 144px;
          border-radius: 18px;
          object-fit: cover;
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.28);
          background: rgba(76, 175, 80, 0.16);
        }
        .mp-art-fallback {
          width: 112px;
          height: 112px;
          border-radius: 22px;
          background: rgba(76, 175, 80, 0.18);
          color: var(--green-color, #4caf50);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 46px;
        }
        .mp-hero.is-idle .mp-art-fallback {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          --mdc-icon-size: 32px;
        }
        .mp-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          min-width: 0;
          width: 100%;
        }
        .mp-title {
          font-size: 17px;
          font-weight: 600;
          line-height: 1.28;
          color: var(--primary-text-color);
          max-width: 100%;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          word-break: break-word;
        }
        .mp-subtitle {
          font-size: 13px;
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
          margin-top: 2px;
        }
        .mp-status-pill {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 9px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.18);
          color: var(--green-color, #4caf50);
        }
        .mp-hero.is-idle .mp-status-pill {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          color: var(--secondary-text-color);
        }
        .mp-group-pill {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 9px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          gap: 4px;
          --mdc-icon-size: 13px;
        }
        .mp-power-cta {
          appearance: none;
          border: none;
          height: 44px;
          padding: 0 22px;
          border-radius: 999px;
          background: var(--green-color, #4caf50);
          color: #ffffff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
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
          margin-top: 2px;
        }
        .mp-seek-track {
          position: relative;
          width: 100%;
          height: 22px;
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
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.2);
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
          width: 12px;
          height: 12px;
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
          font-size: 11px;
          font-weight: 500;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .mp-transport {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding-top: 2px;
        }
        .mp-icon-btn {
          appearance: none;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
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
          width: 34px;
          height: 34px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          --mdc-icon-size: 18px;
        }
        .mp-icon-btn.is-active-toggle {
          background: rgba(76, 175, 80, 0.2);
          color: var(--green-color, #4caf50);
        }
        .mp-icon-btn.is-primary {
          width: 52px;
          height: 52px;
          background: var(--green-color, #4caf50);
          color: #ffffff;
          --mdc-icon-size: 26px;
          box-shadow: 0 4px 14px rgba(76, 175, 80, 0.34);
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
        .mp-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 12px 14px;
          border-radius: 16px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .mp-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .mp-section-title {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          --mdc-icon-size: 16px;
        }
        .mp-vol-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .mp-vol-static {
          width: 34px;
          height: 34px;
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
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 15px;
        }
        .mp-peer-check.checked {
          background: var(--green-color, #4caf50);
          color: #ffffff;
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
          padding-left: 34px;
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
      </style>
      <div id="dialog-mount"></div>
    `}_syncThemeVars(e){try{let t=e?window.getComputedStyle(e):null,n=document.querySelector("home-assistant"),r=n?window.getComputedStyle(n):null,a=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let o of Tr){let s=t?.getPropertyValue(o)?.trim()||r?.getPropertyValue(o)?.trim()||a?.getPropertyValue(o)?.trim()||"";s?this.style.setProperty(o,s):this.style.removeProperty(o)}}catch{}}_getLiveHass(){let e=document.querySelector("home-assistant")?.hass;return e&&(this._hass=e),this._hass}open(e,t,n,r={}){if(!n)return;this._teardownDialogOnly(),this._originHost=e||null,this._hass=t||document.querySelector("home-assistant")?.hass||null,this._entityId=n,this._options=r||{},this._isOpen=!0,this._lastRenderSignature="",this._pendingGroupPeers.clear();let a=++this._openToken;this._syncThemeVars(e),this._contentContainer||(this._contentContainer=document.createElement("div"),this._contentContainer.className="mp-popup-body");let o=this._collectSnapshot();this._renderBody(o,!0);let s=id();s?this._mountNativeDialog(s,a,o):this._openFallbackDialog(o),window.addEventListener("location-changed",this._boundLocationClose),window.addEventListener("keydown",this._boundKeyDown),this._subscribeLiveState()}close(){!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal||(this._isOpen=!1,this._openToken+=1,this._teardownDialogOnly())}_teardownDialogOnly(){this._closeDropdown(),this._unsubscribeLiveState(),this._stopProgressTicker(),window.removeEventListener("location-changed",this._boundLocationClose),window.removeEventListener("keydown",this._boundKeyDown),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null);for(let e of this._peerVolumeTimers.values())window.clearTimeout(e);this._peerVolumeTimers.clear(),this._isDraggingSlider=!1,this._hasPendingRender=!1,this._contentContainer&&this._contentContainer.parentNode&&this._contentContainer.parentNode.removeChild(this._contentContainer),this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null)}_closeDropdown(){if(typeof this._closeActiveDropdown=="function"){let e=this._closeActiveDropdown;this._closeActiveDropdown=null,e()}}_subscribeLiveState(){this._unsubscribeLiveState();let e=this._getLiveHass();if(e?.connection&&typeof e.connection.subscribeEvents=="function"){let t=this._openToken;e.connection.subscribeEvents(n=>{if(!this._isOpen||t!==this._openToken)return;let r=n?.data?.entity_id||"";!r||!r.startsWith("media_player.")||window.requestAnimationFrame(()=>{this._isOpen&&t===this._openToken&&this._refreshIfChanged()})},"state_changed").then(n=>{if(t!==this._openToken||!this._isOpen){try{n()}catch{}return}this._stateUnsubscribe=n}).catch(()=>{})}this._hassPollTimer=window.setInterval(()=>{this._isOpen&&this._refreshIfChanged()},900)}_unsubscribeLiveState(){if(typeof this._stateUnsubscribe=="function"){let e=this._stateUnsubscribe;this._stateUnsubscribe=null;try{e()}catch{}}this._hassPollTimer!==null&&(window.clearInterval(this._hassPollTimer),this._hassPollTimer=null)}_stopProgressTicker(){this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._activeProgressMeta=null}_syncProgressTicker(e){e&&e.isPlaying&&e.mediaDuration>0?(this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._isOpen||!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,n=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),r=Math.max(0,Math.min(100,n/this._activeProgressMeta.mediaDuration*100)),a=this._contentContainer?.querySelector("#mp-seek-slider");a&&(a.style.setProperty("--slider-pct",`${r.toFixed(1)}%`),a.setAttribute("aria-valuenow",String(Math.round(n))),a.setAttribute("data-value",String(Math.round(n))));let o=this._contentContainer?.querySelector("#mp-elapsed-label");o&&(o.textContent=Hn(n))},1e3))):this._stopProgressTicker()}_refreshIfChanged(){if(!this._isOpen)return;if(this._isDraggingSlider||this._closeActiveDropdown){this._hasPendingRender=!0;return}let e=this._collectSnapshot(),t=this._computeSignature(e);if(t===this._lastRenderSignature){this._syncProgressTicker(e);return}this._activeDialogEl&&(this._activeDialogEl.headerTitle!==e.displayName&&(this._activeDialogEl.headerTitle=e.displayName,this._activeDialogEl.setAttribute("header-title",e.displayName)),this._hass&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=this._hass)),this._renderBody(e,!1,t)}_openNativeMoreInfo(){let e=this._entityId,t=this._originHost;this.close(),e&&window.setTimeout(()=>{(t?.isConnected?t:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))},40)}_openMediaViewForSpeaker(e){let t=Oo();if(t){try{window.localStorage.setItem(Jc,e)}catch{}this.close(),window.history.pushState(null,"",t),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}}_mountNativeDialog(e,t,n){this._renderHostBase();let r=this.shadowRoot.getElementById("dialog-mount");if(!r)return;let a=document.createElement(e);a.setAttribute("width","medium"),a.setAttribute("header-title",n.displayName),a.headerTitle=n.displayName,a.width="medium",this._hass&&(a.hass=this._hass);let o=document.createElement("div");if(o.setAttribute("slot","headerActionItems"),o.className="dialog-header-actions",n.isMusicAssistant?Oo():null){let u=document.createElement("button");u.type="button",u.className="header-icon-btn";let p=be("action.open_media_view",n.language);u.setAttribute("aria-label",p),u.title=p,u.innerHTML='<ha-icon icon="mdi:music-box-multiple-outline"></ha-icon>',u.addEventListener("click",()=>{Ke("selection"),this._openMediaViewForSpeaker(n.entityId)}),o.appendChild(u)}let l=document.createElement("button");l.type="button",l.className="header-icon-btn";let d=be("action.entity_details",n.language);l.setAttribute("aria-label",d),l.title=d,l.innerHTML='<ha-icon icon="mdi:information-outline"></ha-icon>',l.addEventListener("click",()=>{Ke("selection"),this._openNativeMoreInfo()}),o.appendChild(l),a.appendChild(o),a.appendChild(this._contentContainer);let c=()=>{t===this._openToken&&(this._isOpen=!1,this._teardownDialogOnly())};a.addEventListener("closed",c),a.addEventListener("after-hide",c),r.appendChild(a),this._activeDialogEl=a,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===a&&this._isOpen&&(a.open=!0)})}_openFallbackDialog(e){this._renderHostBase();let t=this.shadowRoot.getElementById("dialog-mount");if(!t)return;this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let n=document.createElement("div");n.style.cssText="position:fixed;inset:0;pointer-events:auto;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0.5);",n.innerHTML=`
      <div style="width:min(460px,100vw);max-height:92dvh;display:flex;flex-direction:column;background:var(--primary-background-color,var(--card-background-color));color:var(--primary-text-color);border-radius:22px 22px 0 0;overflow:hidden;padding-bottom:max(18px,env(safe-area-inset-bottom,0px));">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;border-bottom:1px solid var(--divider-color,rgba(127,127,127,0.2));">
          <span style="font-size:18px;font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ce(e.displayName)}</span>
          <div style="display:inline-flex;align-items:center;gap:2px;">
            <button type="button" class="header-icon-btn" id="fb-details-btn" aria-label="${ce(be("action.entity_details",e.language))}">
              <ha-icon icon="mdi:information-outline"></ha-icon>
            </button>
            <button type="button" class="header-icon-btn" id="fb-close-btn" aria-label="${ce(be("action.close",e.language))}">
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
        </div>
        <div style="overflow-y:auto;padding:14px 16px;" id="fb-body"></div>
      </div>
    `,n.querySelector("#fb-body")?.appendChild(this._contentContainer),n.querySelector("#fb-details-btn")?.addEventListener("click",()=>{Ke("selection"),this._openNativeMoreInfo()}),n.querySelector("#fb-close-btn")?.addEventListener("click",()=>this.close()),n.addEventListener("click",r=>{r.target===n&&this.close()}),t.appendChild(n),this._fallbackPortal=n}_showToast(e){if(!e)return;(this._originHost?.isConnected?this._originHost:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:2800},bubbles:!0,composed:!0}))}_collectSnapshot(){let e=this._getLiveHass(),t=this._entityId,n=_o(this._options,e),r=e?.states?.[t]||null,a=e?.entities?.[t]||null,o=r?.attributes||{},s=String(r?.state||"unavailable").toLowerCase(),l=s==="unavailable"||s==="unknown",d=s==="playing",c=s==="paused",u=s==="buffering",p=d||c||u||s==="on",h=String(o.device_class||"").toLowerCase()==="tv",m=a?.platform||"",g=m==="music_assistant",f=Number(o.supported_features||0),b=(f&qc)!==0,_=(f&Vc)!==0,y=(f&Kc)!==0,v=(f&jc)!==0,w=(f&Gc)!==0,x=(f&Hc)!==0,E=(f&Bc)!==0,S=(f&zc)!==0,M=(f&Yc)!==0,k=(f&Qc)!==0,T=(f&Wc)!==0,L=(f&Xc)!==0,$=(f&jo)!==0,N=t,I=r,P=f,D="";if(p&&h){let We=ed(e,t);We&&e?.states?.[We]&&(N=We,I=e.states[We],P=Number(I.attributes?.supported_features||0),D=I.attributes?.friendly_name||We)}let R=I?.attributes||{},q=(P&Yr)!==0,Y=(P&Uc)!==0,X=(P&Fc)!==0,B=Number(R.volume_level),J=R.volume_level!==void 0&&R.volume_level!==null&&!Number.isNaN(B),H=J?Math.max(0,Math.min(100,Math.round(B*100))):0,V=!!R.is_volume_muted,G=String(o.media_title||"").trim(),ne=String(o.app_name||"").trim(),ge=String(o.source||"").trim(),we=h?vt(e,t,G):{name:G,icon:null},fe=h?vt(e,t,ne):{name:ne,icon:null},Se=h?vt(e,t,ge):{name:ge,icon:null},Ae=o.friendly_name||t,F=g&&Ho(Ae)||Ae,me=Zc(r,a,p),ke=p&&!o.icon&&(we.icon||fe.icon||Se.icon)||me,Ee=be(`state.${s}`,n),C=o.entity_picture_local||o.entity_picture||h&&(we.pictureUrl||fe.pictureUrl||Se.pictureUrl)||"",O=String(C||"").trim(),te=O&&O.toLowerCase()!=="none"&&!Ro.has(O)?O:"",he=we.name||G,Z=String(o.media_artist||o.media_series_title||"").trim(),oe=String(o.media_album_name||"").trim(),U=fe.name||ne,ee=Se.name||ge,se=Array.isArray(o.source_list)?o.source_list.filter(We=>typeof We=="string"&&We.trim()):[],xe=String(o.sound_mode||"").trim(),Te=Array.isArray(o.sound_mode_list)?o.sound_mode_list.filter(We=>typeof We=="string"&&We.trim()):[],$e=nn(he),_e=nn(Z),et=nn(oe),ot=nn(U),Le=he||ee||U||F,je=[];Z&&_e!==$e&&je.push(Z),oe&&et!==$e&&et!==_e&&je.push(oe),je.length===0&&U&&ot!==$e&&ot!==nn(Le)&&je.push(U);let ct=je.join(" \xB7 "),Be=Number(o.media_duration||0),xt=Number(o.media_position||0),ft=o.media_position_updated_at?Date.parse(o.media_position_updated_at):0,St=d&&ft?Math.max(0,(Date.now()-ft)/1e3):0,ze=Be>0?Math.min(Be,Math.max(0,xt+St)):0,ie=Array.isArray(o.group_members)?o.group_members.filter(We=>typeof We=="string"&&We):[],Me=$&&m?td(e,m):[],_t=$&&Me.length>1,bt=ie.length>0?ie[0]:t;if(this._pendingGroupPeers.size>0){let We=Date.now(),En=new Set(ie.length>0?ie:[bt]);for(let[Tn,Xi]of Array.from(this._pendingGroupPeers.entries()))(En.has(Tn)===Xi.targetInGroup||We-Xi.startedAt>8e3)&&this._pendingGroupPeers.delete(Tn)}let Ci=y||v||w;return{language:n,entityId:t,platform:m,isMusicAssistant:g,isTv:h,displayName:F,icon:ke,rawState:s,stateLabel:Ee,isUnavailable:l,isActive:p,isPlaying:d,isPaused:c,isBuffering:u,pictureUrl:te,heroTitle:Le,heroSubtitle:ct,mediaDuration:Be,mediaPosition:xt,mediaPositionUpdatedAt:ft,currentPosition:ze,shuffle:o.shuffle===!0,repeat:String(o.repeat||"off").toLowerCase(),supportsTurnOn:b,supportsTurnOff:_,supportsPlay:y,supportsPause:v,supportsStop:w,supportsSeek:x,supportsPrevious:E,supportsNext:S,supportsShuffle:M,supportsRepeat:k,canControlPlayback:Ci,supportsSelectSource:T&&se.length>0,currentSource:ge,currentSourceLabel:ee,sourceList:se,supportsSelectSoundMode:L&&Te.length>0,currentSoundMode:xe,soundModeList:Te,volumeEntityId:N,volumeTargetLabel:D,supportsVolumeSet:q,supportsVolumeStep:Y,supportsVolumeMute:X,hasNumericVolume:J,volumePercent:H,isMuted:V,canGroup:_t,groupLeaderId:bt,groupMembers:ie,groupPeers:Me}}_computeSignature(e){let t=e.canGroup?e.groupPeers.map(r=>`${r.entityId}:${r.volumePercent}:${r.isMuted?1:0}`).join(","):"",n=Array.from(this._pendingGroupPeers.keys()).sort().join(",");return[e.language,e.entityId,e.displayName,e.icon,e.rawState,e.pictureUrl,e.heroTitle,e.heroSubtitle,e.mediaDuration,Math.floor(e.mediaPosition),e.shuffle?1:0,e.repeat,e.currentSource,e.sourceList.join(","),e.currentSoundMode,e.soundModeList.join(","),e.volumeEntityId,e.volumePercent,e.isMuted?1:0,e.groupMembers.join(","),t,n].join("|")}_renderBody(e,t=!1,n=null){if(!this._contentContainer)return;let r=n||this._computeSignature(e);if(!t&&r===this._lastRenderSignature)return;this._lastRenderSignature=r;let a=e.language,o=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",s=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",l=e.repeat==="all"||e.repeat==="one",d=e.mediaDuration>0?Math.max(0,Math.min(100,e.currentPosition/e.mediaDuration*100)):0,c=new Set(e.groupMembers.length>0?e.groupMembers:[e.groupLeaderId]),u=e.canGroup?c.size:0,p="";if(!e.isActive)p=`
        <div class="mp-hero is-idle">
          <span class="mp-art-fallback"><ha-icon icon="${ce(e.icon)}"></ha-icon></span>
          <div class="mp-meta">
            <div class="mp-title">${ce(e.displayName)}</div>
            <div class="mp-pills">
              <span class="mp-status-pill">${ce(e.stateLabel)}</span>
            </div>
          </div>
          ${e.supportsTurnOn&&!e.isUnavailable?`
                <button type="button" class="mp-power-cta" id="mp-power-on-btn">
                  <ha-icon icon="mdi:power"></ha-icon>
                  <span>${ce(be("action.turn_on",a))}</span>
                </button>
              `:""}
        </div>
      `;else{let f=e.isPlaying?e.supportsPause?"mdi:pause":"mdi:stop":"mdi:play",b=e.isPlaying?e.supportsPause?be("action.pause",a):be("action.stop",a):be("action.play",a);p=`
        <div class="mp-hero">
          ${e.supportsTurnOff?`
                <button
                  type="button"
                  class="mp-icon-btn is-subtle mp-hero-power"
                  id="mp-power-off-btn"
                  aria-label="${ce(be("action.turn_off",a))}"
                  title="${ce(be("action.turn_off",a))}"
                >
                  <ha-icon icon="mdi:power"></ha-icon>
                </button>
              `:""}
          <span id="mp-art-slot">
            ${e.pictureUrl?`<img class="mp-art" id="mp-art-img" src="${ce(e.pictureUrl)}" alt="" />`:`<span class="mp-art-fallback"><ha-icon icon="${ce(e.icon)}"></ha-icon></span>`}
          </span>
          <div class="mp-meta">
            <div class="mp-title">${ce(e.heroTitle)}</div>
            ${e.heroSubtitle?`<div class="mp-subtitle">${ce(e.heroSubtitle)}</div>`:""}
            <div class="mp-pills">
              <span class="mp-status-pill">${ce(e.stateLabel)}</span>
              ${u>1?`<span class="mp-group-pill"><ha-icon icon="mdi:speaker-multiple"></ha-icon><span>${ce(be("group.speakers_count",a,{count:u}))}</span></span>`:""}
            </div>
          </div>
          ${e.mediaDuration>0?`
                <div class="mp-seek-wrap">
                  <div
                    class="mp-seek-track ${e.supportsSeek?"":"is-readonly"}"
                    id="mp-seek-slider"
                    role="${e.supportsSeek?"slider":"progressbar"}"
                    ${e.supportsSeek?'tabindex="0"':""}
                    aria-valuemin="0"
                    aria-valuemax="${Math.round(e.mediaDuration)}"
                    aria-valuenow="${Math.round(e.currentPosition)}"
                    aria-label="${ce(be("action.seek",a))}"
                    data-value="${Math.round(e.currentPosition)}"
                    style="--slider-pct:${d.toFixed(1)}%;"
                  >
                    <div class="mp-seek-rail">
                      <div class="mp-seek-fill">
                        ${e.supportsSeek?'<div class="mp-seek-knob"></div>':""}
                      </div>
                    </div>
                  </div>
                  <div class="mp-seek-times">
                    <span id="mp-elapsed-label">${Hn(e.currentPosition)}</span>
                    <span>${Hn(e.mediaDuration)}</span>
                  </div>
                </div>
              `:""}
          ${e.canControlPlayback||e.supportsPrevious||e.supportsNext?`
                <div class="mp-transport">
                  ${e.supportsShuffle?`
                        <button
                          type="button"
                          class="mp-icon-btn is-subtle ${e.shuffle?"is-active-toggle":""}"
                          id="mp-shuffle-btn"
                          aria-label="${ce(be("action.shuffle",a))}"
                        >
                          <ha-icon icon="mdi:shuffle"></ha-icon>
                        </button>
                      `:""}
                  ${e.supportsPrevious?`
                        <button
                          type="button"
                          class="mp-icon-btn"
                          id="mp-prev-btn"
                          aria-label="${ce(be("action.previous",a))}"
                        >
                          <ha-icon icon="mdi:skip-previous"></ha-icon>
                        </button>
                      `:""}
                  ${e.canControlPlayback?`
                        <button
                          type="button"
                          class="mp-icon-btn is-primary"
                          id="mp-play-pause-btn"
                          aria-label="${ce(b)}"
                        >
                          <ha-icon icon="${f}"></ha-icon>
                        </button>
                      `:""}
                  ${e.supportsNext?`
                        <button
                          type="button"
                          class="mp-icon-btn"
                          id="mp-next-btn"
                          aria-label="${ce(be("action.next",a))}"
                        >
                          <ha-icon icon="mdi:skip-next"></ha-icon>
                        </button>
                      `:""}
                  ${e.supportsRepeat?`
                        <button
                          type="button"
                          class="mp-icon-btn is-subtle ${l?"is-active-toggle":""}"
                          id="mp-repeat-btn"
                          aria-label="${ce(be("action.repeat",a))}"
                        >
                          <ha-icon icon="${s}"></ha-icon>
                        </button>
                      `:""}
                </div>
              `:""}
        </div>
      `}let h="";if(e.isActive&&e.supportsVolumeSet&&e.hasNumericVolume){let f=e.volumeTargetLabel?be("volume.controlling",a,{name:e.volumeTargetLabel}):be("action.volume",a);h=`
        <div class="mp-section">
          <div class="mp-section-header">
            <span class="mp-section-title">
              <ha-icon icon="mdi:volume-high"></ha-icon>
              <span>${ce(f)}</span>
            </span>
            <span class="mp-vol-pct" id="mp-vol-pct">${e.volumePercent}%</span>
          </div>
          <div class="mp-vol-row">
            ${e.supportsVolumeMute?`
                  <button
                    type="button"
                    class="mp-icon-btn is-subtle ${e.isMuted?"is-muted":""}"
                    id="mp-mute-btn"
                    aria-label="${ce(be(e.isMuted?"action.unmute":"action.mute",a))}"
                  >
                    <ha-icon icon="${o}"></ha-icon>
                  </button>
                `:`<span class="mp-vol-static"><ha-icon icon="${o}"></ha-icon></span>`}
            <div
              class="mj-slider-track"
              id="mp-volume-slider"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${e.volumePercent}"
              aria-label="${ce(f)}"
              data-value="${e.volumePercent}"
              style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
            >
              <div class="mj-slider-rail">
                <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
              </div>
            </div>
          </div>
        </div>
      `}else e.isActive&&(e.supportsVolumeStep||e.supportsVolumeMute)&&(h=`
        <div class="mp-section">
          <div class="mp-section-header">
            <span class="mp-section-title">
              <ha-icon icon="mdi:volume-high"></ha-icon>
              <span>${ce(be("action.volume",a))}</span>
            </span>
          </div>
          <div class="mp-step-row">
            ${e.supportsVolumeStep?`<button type="button" class="mp-step-btn" id="mp-vol-down-btn" aria-label="${ce(be("action.volume_down",a))}"><ha-icon icon="mdi:volume-minus"></ha-icon></button>`:""}
            ${e.supportsVolumeMute?`<button type="button" class="mp-step-btn ${e.isMuted?"is-muted":""}" id="mp-mute-btn" aria-label="${ce(be(e.isMuted?"action.unmute":"action.mute",a))}"><ha-icon icon="${e.isMuted?"mdi:volume-off":"mdi:volume-mute"}"></ha-icon></button>`:""}
            ${e.supportsVolumeStep?`<button type="button" class="mp-step-btn" id="mp-vol-up-btn" aria-label="${ce(be("action.volume_up",a))}"><ha-icon icon="mdi:volume-plus"></ha-icon></button>`:""}
          </div>
        </div>
      `);let m="";(e.isActive||e.isTv)&&(e.supportsSelectSource||e.supportsSelectSoundMode)&&(m=`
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
                      <span class="mp-picker-label">${ce(be("action.source",a))}</span>
                      <span class="mp-picker-value">${ce(e.currentSourceLabel||be("action.select_source",a))}</span>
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
                      <span class="mp-picker-label">${ce(be("action.sound_mode",a))}</span>
                      <span class="mp-picker-value">${ce(e.currentSoundMode||be("action.select_sound_mode",a))}</span>
                    </span>
                  </span>
                  <ha-icon class="mp-picker-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
              `:""}
        </div>
      `);let g="";if(e.canGroup){let f=e.groupPeers.map(b=>{let _=b.entityId===e.groupLeaderId,y=_||c.has(b.entityId),v=this._pendingGroupPeers.has(b.entityId),w=e.isMusicAssistant&&e.isActive&&!y&&!_&&!v;return`
            <div class="mp-peer-row ${y?"is-member":""}">
              <div class="mp-peer-top">
                <button
                  type="button"
                  class="mp-peer-toggle"
                  data-peer-id="${ce(b.entityId)}"
                  data-peer-name="${ce(b.friendlyName)}"
                  data-member="${y?"1":"0"}"
                  ${_||v?"disabled":""}
                >
                  <span class="mp-peer-check ${y&&!v?"checked":""}">
                    ${v?'<span class="mp-spin-sm"></span>':`<ha-icon icon="${y?"mdi:check":"mdi:plus"}"></ha-icon>`}
                  </span>
                  <span class="mp-peer-name">${ce(b.friendlyName)}</span>
                  ${_?`<span class="mp-leader-tag">${ce(be("group.main",a))}</span>`:""}
                </button>
                ${w?`
                      <button
                        type="button"
                        class="mp-transfer-btn"
                        data-transfer-id="${ce(b.entityId)}"
                        data-transfer-name="${ce(b.friendlyName)}"
                      >
                        <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                        <span>${ce(be("group.move_here",a))}</span>
                      </button>
                    `:""}
              </div>
              ${y&&b.supportsVolume?`
                    <div class="mp-peer-vol">
                      <div
                        class="mj-slider-track is-compact mp-peer-vol-slider"
                        role="slider"
                        tabindex="0"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow="${b.volumePercent}"
                        aria-label="${ce(b.friendlyName)}"
                        data-peer-vol-id="${ce(b.entityId)}"
                        data-value="${b.volumePercent}"
                        style="--slider-pct:${b.volumePercent}%;--slider-ratio:${(b.volumePercent/100).toFixed(4)};"
                      >
                        <div class="mj-slider-rail">
                          <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                        </div>
                      </div>
                      <span class="mp-vol-pct">${b.volumePercent}%</span>
                    </div>
                  `:""}
            </div>
          `}).join("");g=`
        <div class="mp-section">
          <div class="mp-section-header">
            <span class="mp-section-title">
              <ha-icon icon="mdi:speaker-multiple"></ha-icon>
              <span>${ce(be("group.title",a))}</span>
            </span>
            <span>${c.size}/${e.groupPeers.length}</span>
          </div>
          <div class="mp-group-list">${f}</div>
        </div>
      `}this._contentContainer.innerHTML=`${p}${h}${m}${g}`,this._bindBodyEvents(e),this._syncProgressTicker(e)}_bindBodyEvents(e){let t=this._contentContainer;if(!t)return;let n=t.querySelector("#mp-art-img");n&&e.pictureUrl&&n.addEventListener("error",()=>{Ro.add(e.pictureUrl);let c=t.querySelector("#mp-art-slot");c&&(c.innerHTML=`<span class="mp-art-fallback"><ha-icon icon="${ce(e.icon)}"></ha-icon></span>`)}),t.querySelector("#mp-power-on-btn")?.addEventListener("click",()=>{Ke("light"),this._getLiveHass()?.callService("media_player","turn_on",{entity_id:e.entityId})}),t.querySelector("#mp-power-off-btn")?.addEventListener("click",()=>{Ke("light"),this._getLiveHass()?.callService("media_player","turn_off",{entity_id:e.entityId})}),t.querySelector("#mp-prev-btn")?.addEventListener("click",()=>{Ke("light"),this._getLiveHass()?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),t.querySelector("#mp-play-pause-btn")?.addEventListener("click",()=>{Ke("light");let c=e.isPlaying?e.supportsPause?"media_pause":"media_stop":e.supportsPlay?"media_play":"media_play_pause";this._getLiveHass()?.callService("media_player",c,{entity_id:e.entityId})}),t.querySelector("#mp-next-btn")?.addEventListener("click",()=>{Ke("light"),this._getLiveHass()?.callService("media_player","media_next_track",{entity_id:e.entityId})}),t.querySelector("#mp-shuffle-btn")?.addEventListener("click",()=>{Ke("selection"),this._getLiveHass()?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle})}),t.querySelector("#mp-repeat-btn")?.addEventListener("click",()=>{Ke("selection");let c=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._getLiveHass()?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:c})});let r=t.querySelector("#mp-seek-slider"),a=t.querySelector("#mp-elapsed-label");r&&e.supportsSeek&&e.mediaDuration>0&&Gr(r,{min:0,max:Math.round(e.mediaDuration),isSeekSlider:!0,onDragStart:()=>{this._isDraggingSlider=!0},onInput:c=>{a&&(a.textContent=Hn(c))},onCommit:c=>{this._getLiveHass()?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number(c)})},onDragEnd:()=>{this._isDraggingSlider=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}}),t.querySelector("#mp-mute-btn")?.addEventListener("click",()=>{Ke("light"),this._getLiveHass()?.callService("media_player","volume_mute",{entity_id:e.volumeEntityId,is_volume_muted:!e.isMuted})}),t.querySelector("#mp-vol-down-btn")?.addEventListener("click",()=>{Ke("light"),this._getLiveHass()?.callService("media_player","volume_down",{entity_id:e.volumeEntityId})}),t.querySelector("#mp-vol-up-btn")?.addEventListener("click",()=>{Ke("light"),this._getLiveHass()?.callService("media_player","volume_up",{entity_id:e.volumeEntityId})});let o=t.querySelector("#mp-volume-slider"),s=t.querySelector("#mp-vol-pct");if(o){let c=u=>{let p=Math.max(0,Math.min(1,Number(u)/100));this._getLiveHass()?.callService("media_player","volume_set",{entity_id:e.volumeEntityId,volume_level:Number(p.toFixed(2))})};Gr(o,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:u=>{s&&(s.textContent=`${u}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,c(Number(o.getAttribute("data-value")??u))},120))},onCommit:u=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),c(u)},onDragEnd:()=>{this._isDraggingSlider=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}})}let l=t.querySelector("#mp-source-btn");l?.addEventListener("click",c=>{if(c.stopPropagation(),Ke("selection"),this._closeActiveDropdown){this._closeDropdown();return}let u=this._getLiveHass(),p=e.sourceList.map(h=>{let m=e.isTv?vt(u,e.entityId,h):{name:h,icon:null};return{value:h,label:m.name||h,icon:m.icon||""}});this._closeActiveDropdown=yi({hostElement:this,triggerElement:l,items:p,selectedValue:e.currentSource,ariaLabel:be("action.source",e.language),onSelect:h=>{!h||h===e.currentSource||(Ke("selection"),this._getLiveHass()?.callService("media_player","select_source",{entity_id:e.entityId,source:h}))},onClose:()=>{this._closeActiveDropdown=null,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}})});let d=t.querySelector("#mp-sound-mode-btn");d?.addEventListener("click",c=>{if(c.stopPropagation(),Ke("selection"),this._closeActiveDropdown){this._closeDropdown();return}let u=e.soundModeList.map(p=>({value:p,label:p,icon:""}));this._closeActiveDropdown=yi({hostElement:this,triggerElement:d,items:u,selectedValue:e.currentSoundMode,ariaLabel:be("action.sound_mode",e.language),onSelect:p=>{!p||p===e.currentSoundMode||(Ke("selection"),this._getLiveHass()?.callService("media_player","select_sound_mode",{entity_id:e.entityId,sound_mode:p}))},onClose:()=>{this._closeActiveDropdown=null,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}})}),t.querySelectorAll(".mp-peer-toggle").forEach(c=>{c.addEventListener("click",async()=>{let u=c.getAttribute("data-peer-id"),p=c.getAttribute("data-peer-name")||u,h=c.getAttribute("data-member")==="1";if(!(!u||u===e.groupLeaderId||this._pendingGroupPeers.has(u))){Ke("selection"),this._pendingGroupPeers.set(u,{targetInGroup:!h,startedAt:Date.now()}),this._refreshIfChanged();try{h?await this._getLiveHass()?.callService("media_player","unjoin",{entity_id:u}):await this._getLiveHass()?.callService("media_player","join",{entity_id:e.groupLeaderId,group_members:[u]})}catch{this._pendingGroupPeers.delete(u),this._showToast(be("group.update_error",e.language,{name:p})),this._refreshIfChanged()}}})}),t.querySelectorAll(".mp-transfer-btn").forEach(c=>{c.addEventListener("click",async()=>{let u=c.getAttribute("data-transfer-id"),p=c.getAttribute("data-transfer-name")||u;if(u){Ke("selection");try{await this._getLiveHass()?.callService("music_assistant","transfer_queue",{entity_id:u,source_player:e.groupLeaderId}),Dt(e.groupLeaderId),this._showToast(be("group.transfer_ok",e.language,{name:p})),this._entityId=u,this._lastRenderSignature="",this._refreshIfChanged()}catch{this._showToast(be("group.transfer_error",e.language,{name:p}))}}})}),t.querySelectorAll(".mp-peer-vol-slider").forEach(c=>{let u=c.getAttribute("data-peer-vol-id"),p=c.parentElement?.querySelector(".mp-vol-pct");if(!u)return;let h=m=>{let g=Math.max(0,Math.min(1,Number(m)/100));this._getLiveHass()?.callService("media_player","volume_set",{entity_id:u,volume_level:Number(g.toFixed(2))})};Gr(c,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:m=>{if(p&&(p.textContent=`${m}%`),!this._peerVolumeTimers.has(u)){let g=window.setTimeout(()=>{this._peerVolumeTimers.delete(u),h(Number(c.getAttribute("data-value")??m))},120);this._peerVolumeTimers.set(u,g)}},onCommit:m=>{let g=this._peerVolumeTimers.get(u);g!==void 0&&(window.clearTimeout(g),this._peerVolumeTimers.delete(u)),h(m)},onDragEnd:()=>{this._isDraggingSlider=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._refreshIfChanged())}})})}};customElements.get("mj-media-player-dialog")||customElements.define("mj-media-player-dialog",Kr);var xi=null;function nd(){if(!xi||!xi.isConnected){let i=document.getElementById("mj-media-player-dialog-portal");i?xi=i:(xi=document.createElement("mj-media-player-dialog"),xi.id="mj-media-player-dialog-portal",document.body.appendChild(xi))}return xi}function li(i,e,t,n={}){if(!t)return;nd().open(i,e,t,n)}var Xr={en:{"card.name":"MJ Media player card","card.description":"State-aware native-style card for TVs, smart displays, and standalone media players.","state.off":"Off","state.standby":"Standby","state.idle":"Idle","state.on":"On","state.playing":"Playing","state.paused":"Paused","state.buffering":"Buffering","state.unavailable":"Unavailable","state.unknown":"Unknown","action.turn_on":"Turn on","action.turn_off":"Turn off","action.play":"Play","action.pause":"Pause","action.stop":"Stop","action.previous":"Previous","action.next":"Next","action.mute":"Mute","action.unmute":"Unmute","action.volume":"Volume","action.volume_down":"Volume down","action.volume_up":"Volume up","action.source":"Source","editor.entity":"Media player entity","editor.name":"Name (optional)","editor.show_source_picker":"Show source selector"},da:{"card.name":"MJ Medieafspiller-kort","card.description":"Tilstandsbevidst kort til TV, smart displays og medieafspillere.","state.off":"Slukket","state.standby":"Standby","state.idle":"Inaktiv","state.on":"T\xE6ndt","state.playing":"Afspiller","state.paused":"Sat p\xE5 pause","state.buffering":"Indl\xE6ser","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","action.turn_on":"T\xE6nd","action.turn_off":"Sluk","action.play":"Afspil","action.pause":"Pause","action.stop":"Stop","action.previous":"Forrige","action.next":"N\xE6ste","action.mute":"Sl\xE5 lyd fra","action.unmute":"Sl\xE5 lyd til","action.volume":"Lydstyrke","action.volume_down":"Skru ned","action.volume_up":"Skru op","action.source":"Kilde","editor.entity":"Medieafspiller-entitet","editor.name":"Navn (valgfrit)","editor.show_source_picker":"Vis kildev\xE6lger"}},rd=1,zo=4,ad=8,od=16,sd=32,ld=128,cd=256,dd=1024,ud=2048,hd=4096,pd=16384,Fo=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,an=new Map,md=5*60*1e3;function gd(i){let e=an.get(i);return e?Date.now()-e>md?(an.delete(i),!1):!0:!1}function fd(i){i&&(an.size>100&&an.clear(),an.set(i,Date.now()))}function _d(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ze(i,e="en"){return(Xr[e]||Xr.en)[i]??Xr.en[i]??i}function rn(i){return String(i??"").toLowerCase().replace(/[^a-z0-9æøå]+/g,"")}function Ie(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Lt(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Bo(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let n=t?.device_id||null,r=new Set;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;if(a.area_id)return a.area_id;n=a.parent_device_id||a.via_device_id||null}return null}function bd(i,e,t){let n=i?.attributes||{};if(n.icon)return n.icon;let r=String(n.device_class||"").toLowerCase();return r==="tv"?t?"mdi:television":"mdi:television-off":r==="receiver"?"mdi:audio-video":e?.platform==="cast"?t?"mdi:cast-connected":"mdi:cast":t?"mdi:speaker":"mdi:speaker-off"}function yd(i,e){let t=Bo(i,e);if(!t||!i?.states)return null;for(let[n,r]of Object.entries(i.states)){if(!n.startsWith("media_player.")||n===e||!r)continue;let a=r.attributes||{};if(a.device_class==="tv"||Bo(i,n)!==t||!(Number(a.supported_features||0)&zo))continue;let s=String(a.source||"").trim(),l=String(a.media_title||a.app_name||"").trim();if(s&&Fo.test(s)||l&&Fo.test(l))return n}return null}function vd(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,d=p=>{let h=i.getBoundingClientRect(),m=h.width>0?Math.max(0,Math.min(1,(p-(h.left+9))/Math.max(1,h.width-18))):0;return Math.round(t+m*(n-t))},c=p=>{let h=Math.max(t,Math.min(n,Number(p))),m=n>t?(h-t)/(n-t):0,g=m*100;return i.style.setProperty("--slider-pct",`${g.toFixed(1)}%`),i.style.setProperty("--slider-ratio",m.toFixed(4)),i.setAttribute("aria-valuenow",String(h)),i.setAttribute("data-value",String(h)),h};i.addEventListener("pointerdown",p=>{if(!(r||p.button>0))if(p.stopPropagation(),o=p.pointerId,s=p.clientX,l=p.clientY,p.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.();let h=c(d(p.clientX));e.onInput?.(h)}else a="pending"}),i.addEventListener("pointermove",p=>{if(p.pointerId!==o||a==="idle"||a==="cancelled")return;let h=p.clientX-s,m=p.clientY-l;if(a==="pending"){if(Math.abs(m)>=8&&Math.abs(m)>Math.abs(h)){a="cancelled";return}if(Math.abs(h)>=8&&Math.abs(h)>=Math.abs(m)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){p.stopPropagation();let g=c(d(p.clientX));e.onInput?.(g)}});let u=(p,h)=>{if(p.pointerId!==o)return;let m=a;if(a="idle",o=null,i.classList.remove("dragging"),m==="dragging"){if(!h){let g=c(d(p.clientX));e.onCommit?.(g)}e.onDragEnd?.()}else if(m==="pending"&&!h){let g=c(d(p.clientX));e.onInput?.(g),e.onCommit?.(g)}};i.addEventListener("pointerup",p=>u(p,!1)),i.addEventListener("pointercancel",p=>u(p,!0)),i.addEventListener("lostpointercapture",p=>{a==="dragging"&&p.pointerId===o&&u(p,!0)}),i.addEventListener("click",p=>p.stopPropagation()),i.addEventListener("keydown",p=>{if(r)return;let h=Number(i.getAttribute("data-value")??t),m=Math.max(1,Math.round((n-t)/20));if(p.key==="ArrowRight"||p.key==="ArrowUp"){p.preventDefault();let g=c(h+m);e.onInput?.(g),e.onCommit?.(g)}else if(p.key==="ArrowLeft"||p.key==="ArrowDown"){p.preventDefault();let g=c(h-m);e.onInput?.(g),e.onCommit?.(g)}})}var Qr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._isDraggingVolume=!1,this._hasPendingRender=!1,this._volumeCommitTimer=null,this._hassThrottleTimer=null,this._closeDropdownMenu=null}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"media_player"}}},{name:"name",selector:{text:{}}},{name:"show_source_picker",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ze(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("media_player."))||"",name:"",show_source_picker:!0}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-media-player-card");this._closeSourceMenu(),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._config={name:"",show_source_picker:!0,...e},this._lastRenderSignature="",this._hass&&this._evaluateAndRender(!0)}connectedCallback(){this._config?.entity&&this._hass&&this._evaluateAndRender(!0)}disconnectedCallback(){this._closeSourceMenu(),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._isDraggingVolume=!1,this._hasPendingRender=!1}set hass(e){if(this._hass=e,!(!this._config?.entity||!this.isConnected)){if(this._isDraggingVolume||this._closeDropdownMenu){this._hasPendingRender=!0;return}if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingVolume&&!this._closeDropdownMenu&&this._evaluateAndRender(!1)},150))}}_evaluateAndRender(e=!1){let t=this._collectSnapshot(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){let e=this._hass?.states?.[this._config?.entity]?.state||"off";return["on","playing","paused","buffering"].includes(e)?3:1}getGridOptions(){return{columns:6,min_columns:6,rows:"auto"}}_collectSnapshot(){let e=this._hass,t=this._config,n=_d(t,e),r=t.entity,a=e?.states?.[r]||null,o=e?.entities?.[r]||null,s=a?.attributes||{},l=String(a?.state||"unavailable").toLowerCase(),d=l==="unavailable"||l==="unknown",c=l==="playing",u=l==="paused",p=l==="buffering",h=c||u||p||l==="on",m=String(s.device_class||"").toLowerCase()==="tv",g=Number(s.supported_features||0),f=(g&ld)!==0,b=(g&cd)!==0,_=(g&pd)!==0,y=(g&rd)!==0,v=(g&hd)!==0,w=(g&od)!==0,x=(g&sd)!==0,E=(g&ud)!==0,S=r,M=a,k=g;if(h&&m){let _e=yd(e,r);_e&&e?.states?.[_e]&&(S=_e,M=e.states[_e],k=Number(M.attributes?.supported_features||0))}let T=M?.attributes||{},L=(k&zo)!==0,$=(k&dd)!==0,N=(k&ad)!==0,I=Number(T.volume_level),P=T.volume_level!==void 0&&T.volume_level!==null&&!Number.isNaN(I),D=P?Math.max(0,Math.min(100,Math.round(I*100))):0,R=!!T.is_volume_muted,q=String(s.media_title||"").trim(),Y=String(s.app_name||"").trim(),X=String(s.source||"").trim(),B=m?vt(e,r,q):{name:q,icon:null},J=m?vt(e,r,Y):{name:Y,icon:null},H=m?vt(e,r,X):{name:X,icon:null},V=t.name||s.friendly_name||r,G=bd(a,o,h),ne=h&&!s.icon&&(B.icon||J.icon||H.icon)||G,ge=Ze(`state.${l}`,n),we=s.entity_picture_local||s.entity_picture||m&&(B.pictureUrl||J.pictureUrl||H.pictureUrl)||"",fe=String(we||"").trim(),Se=fe&&fe.toLowerCase()!=="none"&&!gd(fe)?fe:"",Ae=B.name||q,F=String(s.media_artist||s.media_series_title||s.media_album_name||"").trim(),me=J.name||Y,ke=X,Ee=H.name||X,C=Array.isArray(s.source_list)?s.source_list.filter(_e=>typeof _e=="string"&&_e.trim()):[],O=_||y||v,te=t.show_source_picker!==!1&&E&&C.length>0,he=rn(Ae),Z=rn(F),oe=rn(me),U=rn(Ee),ee=rn(V),se=!he||U&&he===U||oe&&he===oe||ee&&he===ee,xe=c||u||p?ge:!te&&Ee&&U!==ee?Ee:"",Te="",$e="";if(se)te?(Te="",$e=xe?"":ge):(Te=Ee||me||"",$e=Te&&Te!==ge?ge:Te?"":ge);else{Te=Ae;let _e=[];F&&Z!==he&&_e.push(F),!te&&me&&oe!==he&&oe!==Z?_e.push(me):!te&&Ee&&U!==he&&U!==Z&&_e.push(Ee),$e=_e.join(" \xB7 ")}return{language:n,entityId:r,isTv:m,displayName:V,icon:ne,rawState:l,stateLabel:ge,isUnavailable:d,isActive:h,isPlaying:c,isPaused:u,isBuffering:p,pictureUrl:Se,activeBadge:xe,primaryLine:Te,secondaryLine:$e,supportsTurnOn:f,supportsTurnOff:b,supportsPlay:_,supportsPause:y,supportsStop:v,supportsPrevious:w,supportsNext:x,canControlPlayback:O,showSourcePicker:te,currentSource:ke,currentSourceLabel:Ee,sourceList:C,volumeEntityId:S,supportsVolumeSet:L,supportsVolumeStep:$,supportsVolumeMute:N,hasNumericVolume:P,volumePercent:D,isMuted:R}}_computeSignature(e=null){let t=e||this._collectSnapshot();return[t.language,t.displayName,t.icon,t.rawState,t.pictureUrl,t.activeBadge,t.primaryLine,t.secondaryLine,t.supportsTurnOn?1:0,t.supportsTurnOff?1:0,t.canControlPlayback?1:0,t.supportsPrevious?1:0,t.supportsNext?1:0,t.showSourcePicker?1:0,t.currentSource,t.sourceList.join(","),t.volumeEntityId,t.supportsVolumeSet?1:0,t.supportsVolumeStep?1:0,t.supportsVolumeMute?1:0,t.hasNumericVolume?t.volumePercent:-1,t.isMuted?1:0].join("|")}_closeSourceMenu(){if(typeof this._closeDropdownMenu=="function"){let t=this._closeDropdownMenu;this._closeDropdownMenu=null,t()}let e=this.shadowRoot?.getElementById("source-trigger-btn");e&&(e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"))}_openSourceMenu(e,t){if(this._closeSourceMenu(),!e||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;let n=t.sourceList.map(r=>{let a=t.isTv?vt(this._hass,t.entityId,r):{name:r,icon:null};return{value:r,label:a.name||r,icon:a.icon||""}});this._closeDropdownMenu=yi({hostElement:this,triggerElement:e,items:n,selectedValue:t.currentSource,ariaLabel:Ze("action.source",t.language),onSelect:r=>{!r||r===t.currentSource||(Lt("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:r}))},onClose:()=>{this._closeDropdownMenu=null,this._hasPendingRender&&this.isConnected&&!this._isDraggingVolume&&(this._hasPendingRender=!1,this._evaluateAndRender(!1))}})}_openMoreInfo(){li(this,this._hass,this._config.entity,{language:this._config.language})}_render(e=null){if(!this.shadowRoot||!this._config?.entity)return;let t=e||this._collectSnapshot();this._closeSourceMenu();let n=t.isMuted?"mdi:volume-off":t.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",r=t.isPlaying?t.supportsPause?"mdi:pause":"mdi:stop":"mdi:play",a=t.isPlaying?t.supportsPause?Ze("action.pause",t.language):Ze("action.stop",t.language):Ze("action.play",t.language),o=t.isActive?`
        <div class="active-header" id="player-header" role="button" tabindex="0" aria-label="${Ie(t.displayName)}">
          <span class="art-slot" id="art-slot">
            ${t.pictureUrl?`<img class="art-img" id="art-img" src="${Ie(t.pictureUrl)}" alt="" />`:`<span class="active-icon"><ha-icon icon="${Ie(t.icon)}"></ha-icon></span>`}
          </span>
          <div class="active-meta">
            <div class="active-title-row">
              <span class="player-name">${Ie(t.displayName)}</span>
              ${t.activeBadge?`<span class="state-chip ${t.isPlaying?"is-playing":""}">${Ie(t.activeBadge)}</span>`:""}
            </div>
            ${t.primaryLine?`<span class="media-primary">${Ie(t.primaryLine)}</span>`:""}
            ${t.secondaryLine?`<span class="media-secondary">${Ie(t.secondaryLine)}</span>`:""}
          </div>
          ${t.supportsTurnOff?`
                <button
                  type="button"
                  class="icon-btn power-off-btn"
                  id="power-off-btn"
                  aria-label="${Ie(Ze("action.turn_off",t.language))}"
                  title="${Ie(Ze("action.turn_off",t.language))}"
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
                                aria-label="${Ie(Ze("action.previous",t.language))}"
                              >
                                <ha-icon icon="mdi:skip-previous"></ha-icon>
                              </button>
                            `:""}
                        <button
                          type="button"
                          class="icon-btn play-btn"
                          id="play-pause-btn"
                          aria-label="${Ie(a)}"
                        >
                          <ha-icon icon="${r}"></ha-icon>
                        </button>
                        ${t.supportsNext?`
                              <button
                                type="button"
                                class="icon-btn"
                                id="next-btn"
                                aria-label="${Ie(Ze("action.next",t.language))}"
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
                        aria-label="${Ie(Ze("action.source",t.language))}"
                      >
                        <ha-icon class="source-lead-icon" icon="mdi:import"></ha-icon>
                        <span class="source-trigger-label">${Ie(t.currentSourceLabel||Ze("action.source",t.language))}</span>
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
                        aria-label="${Ie(Ze(t.isMuted?"action.unmute":"action.mute",t.language))}"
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
                  aria-label="${Ie(Ze("action.volume",t.language))}"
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
                    aria-label="${Ie(Ze("action.volume_down",t.language))}"
                  >
                    <ha-icon icon="mdi:volume-minus"></ha-icon>
                  </button>
                  ${t.supportsVolumeMute?`
                        <button
                          type="button"
                          class="step-btn ${t.isMuted?"is-muted":""}"
                          id="mute-btn"
                          aria-label="${Ie(Ze(t.isMuted?"action.unmute":"action.mute",t.language))}"
                        >
                          <ha-icon icon="${t.isMuted?"mdi:volume-off":"mdi:volume-mute"}"></ha-icon>
                        </button>
                      `:""}
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-up-btn"
                    aria-label="${Ie(Ze("action.volume_up",t.language))}"
                  >
                    <ha-icon icon="mdi:volume-plus"></ha-icon>
                  </button>
                </div>
              `:""}
      `:`
        <div class="idle-row" id="player-header" role="button" tabindex="0" aria-label="${Ie(t.displayName)}">
          <span class="idle-icon ${t.isUnavailable?"is-unavailable":""}">
            <ha-icon icon="${Ie(t.icon)}"></ha-icon>
          </span>
          <div class="idle-meta">
            <span class="player-name">${Ie(t.displayName)}</span>
            <span class="player-state">${Ie(t.stateLabel)}</span>
          </div>
          ${t.supportsTurnOn&&!t.isUnavailable?`
                <button
                  type="button"
                  class="icon-btn power-on-btn"
                  id="power-on-btn"
                  aria-label="${Ie(Ze("action.turn_on",t.language))}"
                  title="${Ie(Ze("action.turn_on",t.language))}"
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
    `,this._bindEvents(t)}_bindEvents(e){let t=this.shadowRoot.getElementById("player-header");t?.addEventListener("click",s=>{s.target.closest("button")||(Lt("selection"),this._openMoreInfo())}),t?.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),Lt("selection"),this._openMoreInfo())});let n=this.shadowRoot.getElementById("art-img");n&&e.pictureUrl&&n.addEventListener("error",()=>{fd(e.pictureUrl);let s=this.shadowRoot?.getElementById("art-slot");s&&(s.innerHTML=`<span class="active-icon"><ha-icon icon="${Ie(e.icon)}"></ha-icon></span>`)}),this.shadowRoot.getElementById("power-on-btn")?.addEventListener("click",s=>{s.stopPropagation(),Lt("light"),this._hass?.callService("media_player","turn_on",{entity_id:e.entityId})}),this.shadowRoot.getElementById("power-off-btn")?.addEventListener("click",s=>{s.stopPropagation(),Lt("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),this.shadowRoot.getElementById("prev-btn")?.addEventListener("click",s=>{s.stopPropagation(),Lt("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),this.shadowRoot.getElementById("play-pause-btn")?.addEventListener("click",s=>{s.stopPropagation(),Lt("light");let l=e.isPlaying?e.supportsPause?"media_pause":"media_stop":e.supportsPlay?"media_play":"media_play_pause";this._hass?.callService("media_player",l,{entity_id:e.entityId})}),this.shadowRoot.getElementById("next-btn")?.addEventListener("click",s=>{s.stopPropagation(),Lt("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId})});let r=this.shadowRoot.getElementById("source-trigger-btn");r?.addEventListener("click",s=>{s.stopPropagation(),Lt("selection"),this._closeDropdownMenu?this._closeSourceMenu():this._openSourceMenu(r,e)}),this.shadowRoot.getElementById("mute-btn")?.addEventListener("click",s=>{s.stopPropagation(),Lt("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.volumeEntityId,is_volume_muted:!e.isMuted})}),this.shadowRoot.getElementById("vol-down-btn")?.addEventListener("click",s=>{s.stopPropagation(),Lt("light"),this._hass?.callService("media_player","volume_down",{entity_id:e.volumeEntityId})}),this.shadowRoot.getElementById("vol-up-btn")?.addEventListener("click",s=>{s.stopPropagation(),Lt("light"),this._hass?.callService("media_player","volume_up",{entity_id:e.volumeEntityId})});let a=this.shadowRoot.getElementById("volume-slider"),o=this.shadowRoot.getElementById("vol-pct");if(a){let s=l=>{let d=Math.max(0,Math.min(1,Number(l)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.volumeEntityId,volume_level:Number(d.toFixed(2))})};vd(a,{min:0,max:100,onDragStart:()=>{this._isDraggingVolume=!0},onInput:l=>{o&&(o.textContent=`${l}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,s(Number(a.getAttribute("data-value")??l))},120))},onCommit:l=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),s(l)},onDragEnd:()=>{this._isDraggingVolume=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._lastRenderSignature=this._computeSignature(),this._render())}})}}};customElements.get("mj-media-player-card")||customElements.define("mj-media-player-card",Qr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-media-player-card")||window.customCards.push({type:"mj-media-player-card",name:"MJ Media player card",description:"State-aware native-style card for TVs, smart displays, and standalone media players.",preview:!0});var wd=1,xd=2,Sd=4,kd=8,Ed=16,Td=32,Ad=256,$d=2048,Md=32768,Cd=262144,Ld=524288,Jr="mj_music_card_selected_player",Zr="mj_music_card_speaker_order",ea="mj_music_card_recent_searches",qo="mj_music_card_library_view",sn=new Set,ta={en:{"card.name":"MJ Music card","card.description":"First-party Music Assistant player, global search, library browser, and multi-room grouping.","editor.title":"Card title (optional)","editor.default_tab":"Default tab","editor.tab_library":"Library","editor.tab_search":"Search","editor.tab_speakers":"Speakers","editor.tab_queue":"Queue","tabs.library":"Library","tabs.search":"Search","tabs.speakers":"Speakers","tabs.queue":"Queue","player.idle":"Ready to play","player.paused":"Paused","player.playing":"Playing","player.buffering":"Buffering...","player.loading_track":"Loading {title}...","player.off":"Off","player.no_players":"No Music Assistant speakers found.","player.shuffle":"Shuffle","player.previous":"Previous track","player.play_pause":"Play or pause","player.next":"Next track","player.repeat":"Repeat","player.mute":"Toggle mute","player.volume":"Volume","player.power_off":"Turn off speaker","player.open_ma":"Open Music Assistant","player.more_info":"Open player details","player.manage_group":"Manage speaker group","player.source":"Source","player.select_source":"Select source","search.placeholder":"Search songs, artists, albums, radio, podcasts...","search.clear":"Clear search","search.button":"Search","search.library_only":"Library only","search.empty_prompt":"Search across all connected Music Assistant providers.","search.recent_title":"Recent searches","search.clear_recent":"Clear","search.no_results":"No matching results found.","search.loading":"Searching...","search.error":"Search failed. Check that Music Assistant is online.","type.all":"All","type.track":"Tracks","type.album":"Albums","type.artist":"Artists","type.playlist":"Playlists","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Track","badge.album":"Album","badge.artist":"Artist","badge.playlist":"Playlist","badge.radio":"Radio","badge.podcast":"Podcast","badge.audiobook":"Audiobook","action.play_now":"Play now","action.play_next":"Play next","action.add_queue":"Add to queue","library.favorites":"Favorites","library.refresh":"Refresh","library.view_list":"Switch to list view","library.view_grid":"Switch to grid view","library.loading":"Loading library...","library.empty":"No items in this category yet.","library.error":"Could not load library from Music Assistant.","library.retry":"Try again","speakers.group_hint":"Tap speakers to group with {name}, adjust individual volume, or move music.","speakers.reorder":"Reorder","speakers.reorder_done":"Done","speakers.reorder_reset":"Reset order","speakers.move_up":"Move up","speakers.move_down":"Move down","speakers.main":"Main","speakers.move_here":"Move here","speakers.grouped":"Grouped","speakers.group_error":"Could not update speaker group for {name}.","speakers.transfer_ok":"Moved playback to {name}.","speakers.transfer_error":"Could not move playback to {name}.","queue.now_playing":"Now playing","queue.up_next":"Up next","queue.previously_played":"Previously played ({count})","queue.load_more":"Load more ({remaining} left)","queue.loading_more":"Loading more...","queue.empty":"The playback queue is currently empty.","queue.external_source":"Playing from an external source. Upcoming queue items are only available for Music Assistant playback.","queue.loading":"Loading queue...","queue.items_count":"{count} tracks in queue","queue.error":"Could not load queue details.","toast.playing":"Starting {title} on {player}...","toast.queued_next":"Playing {title} next on {player}.","toast.queued_add":"Added {title} to queue on {player}.","toast.play_error":"Could not start playback on {player}."},da:{"card.name":"MJ Musikkort","card.description":"F\xF8rsteparts Music Assistant-afspiller med global s\xF8gning, bibliotek og h\xF8jttalergruppering.","editor.title":"Korttitel (valgfri)","editor.default_tab":"Standardfane","editor.tab_library":"Bibliotek","editor.tab_search":"S\xF8g","editor.tab_speakers":"H\xF8jttalere","editor.tab_queue":"K\xF8","tabs.library":"Bibliotek","tabs.search":"S\xF8g","tabs.speakers":"H\xF8jttalere","tabs.queue":"K\xF8","player.idle":"Klar til afspilning","player.paused":"Sat p\xE5 pause","player.playing":"Afspiller","player.buffering":"Indl\xE6ser...","player.loading_track":"Indl\xE6ser {title}...","player.off":"Slukket","player.no_players":"Ingen Music Assistant-h\xF8jttalere fundet.","player.shuffle":"Bland","player.previous":"Forrige nummer","player.play_pause":"Afspil eller pause","player.next":"N\xE6ste nummer","player.repeat":"Gentag","player.mute":"Sl\xE5 lyd til eller fra","player.volume":"Lydstyrke","player.power_off":"Sluk h\xF8jttaler","player.open_ma":"\xC5bn Music Assistant","player.more_info":"\xC5bn afspillerdetaljer","player.manage_group":"Administrer h\xF8jttalergruppe","player.source":"Kilde","player.select_source":"V\xE6lg kilde","search.placeholder":"S\xF8g efter sange, kunstnere, album, radio, podcasts...","search.clear":"Ryd s\xF8gning","search.button":"S\xF8g","search.library_only":"Kun bibliotek","search.empty_prompt":"S\xF8g p\xE5 tv\xE6rs af alle tilsluttede udbydere i Music Assistant.","search.recent_title":"Seneste s\xF8gninger","search.clear_recent":"Ryd","search.no_results":"Ingen matchende resultater fundet.","search.loading":"S\xF8ger...","search.error":"S\xF8gning fejlede. Tjek at Music Assistant k\xF8rer.","type.all":"Alle","type.track":"Numre","type.album":"Album","type.artist":"Kunstnere","type.playlist":"Playlister","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Nummer","badge.album":"Album","badge.artist":"Kunstner","badge.playlist":"Playliste","badge.radio":"Radio","badge.podcast":"Podcast","badge.audiobook":"Lydbog","action.play_now":"Afspil nu","action.play_next":"Afspil n\xE6ste","action.add_queue":"Tilf\xF8j til k\xF8","library.favorites":"Favoritter","library.refresh":"Opdater","library.view_list":"Skift til listevisning","library.view_grid":"Skift til gittervisning","library.loading":"Indl\xE6ser bibliotek...","library.empty":"Ingen elementer i denne kategori endnu.","library.error":"Kunne ikke indl\xE6se bibliotek fra Music Assistant.","library.retry":"Pr\xF8v igen","speakers.group_hint":"Tryk p\xE5 h\xF8jttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.","speakers.reorder":"Sort\xE9r","speakers.reorder_done":"F\xE6rdig","speakers.reorder_reset":"Nulstil r\xE6kkef\xF8lge","speakers.move_up":"Flyt op","speakers.move_down":"Flyt ned","speakers.main":"Hoved","speakers.move_here":"Flyt hertil","speakers.grouped":"Grupperet","speakers.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","speakers.transfer_ok":"Flyttede afspilning til {name}.","speakers.transfer_error":"Kunne ikke flytte afspilning til {name}.","queue.now_playing":"Afspiller nu","queue.up_next":"N\xE6ste i k\xF8en","queue.previously_played":"Tidligere i k\xF8en ({count})","queue.load_more":"Indl\xE6s flere ({remaining} tilbage)","queue.loading_more":"Indl\xE6ser flere...","queue.empty":"Afspilningsk\xF8en er tom lige nu.","queue.external_source":"Afspiller fra en ekstern kilde. Kommende numre i k\xF8en vises kun ved afspilning via Music Assistant.","queue.loading":"Indl\xE6ser k\xF8...","queue.items_count":"{count} numre i k\xF8en","queue.error":"Kunne ikke hente k\xF8detaljer.","toast.playing":"Starter {title} p\xE5 {player}...","toast.queued_next":"Afspiller {title} som n\xE6ste p\xE5 {player}.","toast.queued_add":"Tilf\xF8jede {title} til k\xF8en p\xE5 {player}.","toast.play_error":"Kunne ikke starte afspilning p\xE5 {player}."}};function Yt(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function z(i,e="en",t={}){let r=(ta[e]||ta.en)[i]??ta.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function j(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ye(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Id(i,e){if(e?.music_assistant_path)return String(e.music_assistant_path);let t=i?.panels||{};for(let[n,r]of Object.entries(t)){let a=String(n||"").toLowerCase(),o=String(r?.url_path||n||"");if(a.includes("music_assistant")||a==="mass"||o.toLowerCase().includes("music_assistant"))return o.startsWith("/")?o:`/${o}`}return null}function ia(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,d=i.classList.contains("mj-seek-slider"),c=h=>{let m=i.getBoundingClientRect();if(m.width<=0)return t;let g=d?Math.max(0,Math.min(1,(h-m.left)/m.width)):Math.max(0,Math.min(1,(h-(m.left+9))/Math.max(1,m.width-18)));return Math.round(t+g*(n-t))},u=h=>{let m=Math.max(t,Math.min(n,Number(h))),g=n>t?(m-t)/(n-t):0,f=g*100;return i.style.setProperty("--slider-pct",`${f.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(m)),i.setAttribute("data-value",String(m)),m};i.addEventListener("pointerdown",h=>{if(!(r||h.button>0))if(h.stopPropagation(),o=h.pointerId,s=h.clientX,l=h.clientY,h.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let m=u(c(h.clientX));e.onInput?.(m)}else a="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==o||a==="idle"||a==="cancelled")return;let m=h.clientX-s,g=h.clientY-l;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(m)){a="cancelled";return}if(Math.abs(m)>=8&&Math.abs(m)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){h.stopPropagation();let f=u(c(h.clientX));e.onInput?.(f)}});let p=(h,m)=>{if(h.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!m){let f=u(c(h.clientX));e.onCommit?.(f)}e.onDragEnd?.()}else if(g==="pending"&&!m){let f=u(c(h.clientX));e.onInput?.(f),e.onCommit?.(f)}};i.addEventListener("pointerup",h=>p(h,!1)),i.addEventListener("pointercancel",h=>p(h,!0)),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(r)return;let m=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let f=u(m+g);e.onInput?.(f),e.onCommit?.(f)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let f=u(m-g);e.onInput?.(f),e.onCommit?.(f)}})}function Vo(i,e){try{let t=window.localStorage.getItem(i);return t?JSON.parse(t)??e:e}catch{return e}}function Fn(i,e){try{window.localStorage.setItem(i,JSON.stringify(e))}catch{}}function on(i){if(!Number.isFinite(i)||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),r=e%60;return t>0?`${t}:${String(n).padStart(2,"0")}:${String(r).padStart(2,"0")}`:`${n}:${String(r).padStart(2,"0")}`}function Uo(i){return String(i||"").replace(/\s*\(Music Assistant\)\s*$/i,"").replace(/\s+Music Assistant\s*$/i,"").trim()}function Bn(i){if(!i||typeof i!="object")return"";let e=i.media_item?.album?.image,t=[typeof i.image=="string"?i.image:i.image?.path,i.image_url,i.media_item?.image&&(typeof i.media_item.image=="string"?i.media_item.image:i.media_item.image?.path),i.media_item?.image_url,i.media_item?.metadata?.images?.[0]?.path,i.media_item?.metadata?.images?.[0]?.url,typeof e=="string"?e:e?.path,i.media_item?.album?.image_url,i.media_item?.album?.metadata?.images?.[0]?.path,i.media_item?.album?.metadata?.images?.[0]?.url,i.metadata?.images?.[0]?.path,i.metadata?.images?.[0]?.url];for(let n of t)if(typeof n=="string"&&n.trim()&&!sn.has(n.trim()))return n.trim();return""}function Wo(i){return String(i||"").trim().toLowerCase().replace(/\s+/g," ")}function Ko(i){return!i||typeof i!="object"?"":String(i.media_item?.name||i.name||"").trim()}function Go(i,e){if(!i||typeof i!="object"||i.active===!1)return!1;let t=String(i.state||"").toLowerCase();if(e?.isPlaying&&t&&["idle","off","standby"].includes(t))return!1;let n=Wo(e?.title);if(n){let r=Wo(Ko(i.current_item));if(!r||r!==n&&!r.includes(n)&&!n.includes(r))return!1}return!0}function zn(i){if(!i||typeof i!="object")return"";let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=Array.isArray(e.artists)?e.artists.map(r=>r?.name).filter(Boolean):e.artist?[typeof e.artist=="string"?e.artist:e.artist?.name].filter(Boolean):[],n=typeof e.album=="string"?e.album:e.album?.name||"";return[t.join(", "),n].filter(Boolean).join(" \xB7 ")}function na(i){switch(String(i||"").toLowerCase()){case"album":return"mdi:album";case"artist":return"mdi:account-music";case"playlist":return"mdi:playlist-music";case"radio":return"mdi:radio";case"podcast":return"mdi:podcast";default:return"mdi:music-note"}}function Nd(i){if(!i||typeof i!="object")return[];let e=[["tracks","track"],["albums","album"],["artists","artist"],["playlists","playlist"],["radio","radio"],["podcasts","podcast"],["audiobooks","audiobook"]],t=[],n=new Set;for(let[r,a]of e){let o=i[r];if(Array.isArray(o))for(let s of o){if(!s||typeof s!="object")continue;let l=s.uri||s.item_id||"";!l||n.has(l)||(n.add(l),t.push({uri:l,name:s.name||l,subtitle:zn(s),mediaType:String(s.media_type||a).toLowerCase(),image:Bn(s),favorite:s.favorite===!0}))}}if(t.length===0&&Array.isArray(i.items))for(let r of i.items){let a=r?.uri||r?.item_id||"";!a||n.has(a)||(n.add(a),t.push({uri:a,name:r.name||a,subtitle:zn(r),mediaType:String(r.media_type||"track").toLowerCase(),image:Bn(r),favorite:r.favorite===!0}))}return t}var ra=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._progressInterval=null,this._searchDebounceTimer=null,this._volumeCommitTimer=null,this._pendingClearTimer=null,this._pendingTransportTimer=null,this._isDraggingSlider=!1,this._shellMounted=!1,this._resolvedConfigEntryId=null,this._configEntryPromise=null,this._selectedEntityId=null;try{let r=window.localStorage.getItem(Jr);r&&(this._selectedEntityId=r)}catch{}let e=Vo(Zr,[]);this._customSpeakerOrder=Array.isArray(e)?e.filter(r=>typeof r=="string"):[];let t=Vo(ea,[]);this._recentSearches=Array.isArray(t)?t.filter(r=>typeof r=="string"&&r.trim()).slice(0,5):[],this._activeTab="library",this._reorderMode=!1,this._pendingPlayback=null,this._pendingTransport=null,this._pendingGroupPeers=new Map,this._searchQuery="",this._searchTypeFilter="all",this._searchLibraryOnly=!1,this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._searchRequestSeq=0,this._libraryMediaType="playlist",this._libraryFavoritesOnly=!1;let n="grid";try{let r=window.localStorage.getItem(qo);(r==="list"||r==="grid")&&(n=r)}catch{}this._libraryViewMode=n,this._libraryCache=new Map,this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryRequestSeq=0,this._libraryRetryTimer=null,this._libraryAutoRetries=0,this._queueData=null,this._queueEntityId="",this._queueLoading=!1,this._queueLoadingMore=!1,this._queueShowPrevious=!1,this._queueError="",this._lastQueueKey="",this._queueRequestSeq=0,this._queueRetryTimer=null,this._queueRefreshTimer=null,this._speakerVolumeTimers=new Set,this._stripOverflowCleanups=new WeakMap,this._activeStripCleanups=new Set,this._closeSourceDropdown=null,this._lastRoomsSig="",this._lastHeroSig="",this._lastTabsSig="",this._lastSpeakersSig="",this._activeProgressMeta=null}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"library",label:"Library"},{value:"search",label:"Search"},{value:"speakers",label:"Speakers"},{value:"queue",label:"Queue"}]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return z(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{default_tab:"library"}}setConfig(e){this._config={default_tab:"library",...e||{}},["library","search","speakers","queue"].includes(this._config.default_tab)&&(this._activeTab=this._config.default_tab),this._config.config_entry_id&&(this._resolvedConfigEntryId=this._config.config_entry_id),this._renderAll(!0)}connectedCallback(){this._renderAll(!0)}disconnectedCallback(){this._closeSourceMenu(),this._isDraggingSlider=!1;for(let e of this._activeStripCleanups)e();this._activeStripCleanups.clear();for(let e of this._speakerVolumeTimers)window.clearTimeout(e);this._speakerVolumeTimers.clear(),this._queueRefreshTimer!==null&&(window.clearTimeout(this._queueRefreshTimer),this._queueRefreshTimer=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null)}set hass(e){let t=!this._hass;if(this._hass=e,!!this.isConnected){if(t){this._renderAll(!0);return}this._isDraggingSlider||this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingSlider&&this._renderAll(!1)},320))}}_showToast(e){e&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}_clearPendingTransport(){this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._pendingTransport=null}_clearPendingPlayback(){this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingPlayback&&(this._pendingPlayback=null,this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel())}_recordRecentSearch(e){let t=String(e||"").trim();if(!t)return;let n=[t,...this._recentSearches.filter(r=>r.toLowerCase()!==t.toLowerCase())].slice(0,5);this._recentSearches=n,Fn(ea,n)}_discoverSpeakers(){if(!this._hass?.states)return[];let e=new Set(this._config.excluded_entities||[]),t=new Set(this._config.excluded_labels||[]),n=Array.isArray(this._config.entities)?this._config.entities.filter(p=>typeof p=="string"):null,r=this._hass.entities||{},a=this._hass.devices||{},o=this._hass.areas||{},s=this._hass.floors||{},l=n||Object.keys(this._hass.states),d=[];for(let p of l){if(!p.startsWith("media_player.")||e.has(p))continue;let h=this._hass.states[p];if(!h)continue;let m=r[p],g=[],f=m?.device_id||null,b=new Set;for(;f&&!b.has(f)&&g.length<6;){b.add(f);let I=a[f];if(!I)break;g.push(I),f=I.parent_device_id||null}if(!n&&(m?.platform!=="music_assistant"||m&&(m.hidden===!0||m.hidden_by!=null||m.disabled_by!=null)||g.some(I=>I.disabled_by!=null)||t.size>0&&[...Array.isArray(m?.labels)?m.labels:[],...g.flatMap(P=>Array.isArray(P.labels)?P.labels:[])].some(P=>t.has(P))))continue;let _=h.attributes||{},y=Number(_.supported_features||0),v=_.entity_picture_local||_.entity_picture||"",w=v&&!sn.has(v)?v:"",x=typeof _.volume_level=="number"?_.volume_level:null,E=String(_.source||"").trim(),S=Array.isArray(_.source_list)?_.source_list.filter(I=>typeof I=="string"&&I.trim()):[],M=Array.isArray(_.group_members)?_.group_members.filter(I=>typeof I=="string"):[],k=_.device_class==="tv",T=m?.area_id||g.find(I=>I.area_id)?.area_id||"",L=T?o[T]:null,$=L?.floor_id?s[L.floor_id]:null,N=typeof $?.level=="number"?$.level:Number.POSITIVE_INFINITY;d.push({entityId:p,friendlyName:Uo(_.friendly_name||p),areaName:L?.name||"",floorLevel:N,state:h.state,isPlaying:h.state==="playing",isPaused:h.state==="paused",isBuffering:h.state==="buffering",isActive:h.state==="playing"||h.state==="paused"||h.state==="buffering",isUnavailable:h.state==="unavailable",title:_.media_title||"",artist:_.media_artist||_.media_series_title||"",album:_.media_album_name||"",pictureUrl:w,icon:_.icon||(k?"mdi:television":"mdi:speaker"),volumePercent:x!==null?Math.round(Math.max(0,Math.min(1,x))*100):50,isMuted:_.is_volume_muted===!0,shuffle:_.shuffle===!0,repeat:String(_.repeat||"off"),mediaDuration:Number(_.media_duration||0),mediaPosition:Number(_.media_position||0),mediaPositionUpdatedAt:_.media_position_updated_at?Date.parse(_.media_position_updated_at):0,groupMembers:M,groupLeaderId:M.length>0?M[0]:p,supportsPause:(y&wd)!==0,supportsSeek:(y&xd)!==0,supportsVolume:(y&Sd)!==0,supportsMute:(y&kd)!==0,supportsPrev:(y&Ed)!==0,supportsNext:(y&Td)!==0,supportsTurnOff:(y&Ad)!==0,supportsSelectSource:(y&$d)!==0,currentSource:E,sourceList:S,supportsShuffle:(y&Md)!==0,supportsRepeat:(y&Cd)!==0,supportsGrouping:(y&Ld)!==0,configEntryId:m?.config_entry_id||g[0]?.primary_config_entry||(Array.isArray(g[0]?.config_entries)?g[0].config_entries[0]:null)||null})}let c=this._customSpeakerOrder.length>0?this._customSpeakerOrder:Array.isArray(this._config.speaker_order)?this._config.speaker_order:[],u=new Map(c.map((p,h)=>[p,h]));return d.sort((p,h)=>{let m=u.has(p.entityId)?u.get(p.entityId):Number.POSITIVE_INFINITY,g=u.has(h.entityId)?u.get(h.entityId):Number.POSITIVE_INFINITY;if(m!==g)return m-g;if(p.floorLevel!==h.floorLevel)return p.floorLevel-h.floorLevel;let f=(p.areaName||"zzz").localeCompare(h.areaName||"zzz");return f!==0?f:p.friendlyName.localeCompare(h.friendlyName)})}_pickSelectedSpeaker(e){if(!e.length)return null;if(this._selectedEntityId){let o=e.find(s=>s.entityId===this._selectedEntityId);if(o)return o}let t=e.find(o=>o.isPlaying&&o.groupLeaderId===o.entityId),n=e.find(o=>o.isPlaying),r=e.find(o=>o.isPaused),a=t||n||r||e[0];return this._selectedEntityId=a.entityId,a}async _resolveConfigEntryId(e){if(this._resolvedConfigEntryId)return this._resolvedConfigEntryId;for(let n of e)if(n.configEntryId)return this._resolvedConfigEntryId=n.configEntryId,this._resolvedConfigEntryId;if(this._configEntryPromise)return this._configEntryPromise;this._configEntryPromise=(async()=>{try{let n=await this._hass?.callWS({type:"config_entries/get",domain:"music_assistant"});if(Array.isArray(n)&&n[0]?.entry_id)return this._resolvedConfigEntryId=n[0].entry_id,this._resolvedConfigEntryId}catch{}if(e[0]?.entityId)try{let n=await this._hass?.callWS({type:"config/entity_registry/get",entity_id:e[0].entityId});if(n?.config_entry_id)return this._resolvedConfigEntryId=n.config_entry_id,this._resolvedConfigEntryId}catch{}return null})();let t=await this._configEntryPromise;return this._configEntryPromise=null,t}async _callMaServiceWithResponse(e,t={},n=void 0){let r={type:"call_service",domain:"music_assistant",service:e,service_data:t,return_response:!0};n&&(r.target=n);let a=await this._hass.callWS(r);return a?.response??a}async _playItem(e,t="replace"){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n),a=Yt(this._config,this._hass);if(!r||!e?.uri||!this._hass)return;ye("light"),(t==="replace"||t==="play")&&(this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:e.uri,title:e.name,image:e.image||"",speakerId:r.entityId,previousTitle:r.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},1e4),this._renderHero(r,n,a,!0),this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel());let o={entity_id:r.entityId,media_id:e.uri,enqueue:t};e.mediaType&&e.mediaType!=="all"&&(o.media_type=e.mediaType);try{await this._hass.callService("music_assistant","play_media",o);let s=t==="next"?"toast.queued_next":t==="add"?"toast.queued_add":"toast.playing";this._showToast(z(s,a,{title:e.name,player:r.friendlyName})),this._activeTab==="queue"&&this._scheduleQueueRefresh(800)}catch{if(!this.isConnected)return;this._pendingPlayback?.uri===e.uri&&this._clearPendingPlayback(),this._renderAll(!0),this._showToast(z("toast.play_error",a,{player:r.friendlyName}))}}_scheduleQueueRefresh(e=700){this._queueRefreshTimer!==null&&window.clearTimeout(this._queueRefreshTimer),this._queueRefreshTimer=window.setTimeout(()=>{this._queueRefreshTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0)},e)}_closeSourceMenu(){if(typeof this._closeSourceDropdown=="function"){let e=this._closeSourceDropdown;this._closeSourceDropdown=null,e()}}_resolveSourceIcon(e){let t=String(e||"").toLowerCase();return t.includes("music assistant")||t.includes("queue")?"mdi:playlist-music":/\b(tv|hdmi|e?arc|optical|spdif)\b/.test(t)?"mdi:television":t.includes("airplay")||t.includes("cast")||t.includes("spotify")?"mdi:cast-audio":t.includes("bluetooth")?"mdi:bluetooth-audio":t.includes("line")||t.includes("aux")?"mdi:audio-input-stereo-minijack":"mdi:import"}_openSpeakerSourceMenu(e,t,n){if(this._closeSourceMenu(),!e||!t||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;let r=t.sourceList.map(a=>({value:a,label:a,icon:this._resolveSourceIcon(a)}));this._closeSourceDropdown=yi({hostElement:this,triggerElement:e,items:r,selectedValue:t.currentSource,ariaLabel:z("player.select_source",n),onSelect:a=>{!a||a===t.currentSource||(ye("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:a}),this._scheduleQueueRefresh(800))},onClose:()=>{this._closeSourceDropdown=null}})}async _runSearch(e=null){let t=(e!==null?e:this._searchQuery).trim();this._searchQuery=t;let n=Yt(this._config,this._hass);if(!t){this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._renderSearchResultsOnly();return}let r=++this._searchRequestSeq;this._searchLoading=!0,this._searchError="",this._renderSearchResultsOnly();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(r!==this._searchRequestSeq)return;if(!o){this._searchLoading=!1,this._searchError=z("search.error",n),this._renderSearchResultsOnly();return}let s={config_entry_id:o,name:t,limit:12,library_only:this._searchLibraryOnly};this._searchTypeFilter!=="all"&&(s.media_type=[this._searchTypeFilter]);try{let l=await this._callMaServiceWithResponse("search",s);if(r!==this._searchRequestSeq)return;this._searchResults=Nd(l),this._searchHasRun=!0,this._searchLoading=!1,this._searchError="",this._recordRecentSearch(t)}catch{if(r!==this._searchRequestSeq)return;this._searchLoading=!1,this._searchError=z("search.error",n)}this._renderSearchResultsOnly()}async _loadLibrary(e=!1){if(!this._hass)return;let t=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;if(!e&&this._libraryCache.has(t)){this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();return}this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),e&&(this._libraryAutoRetries=0);let n=++this._libraryRequestSeq,r=Yt(this._config,this._hass);this._libraryLoading=!0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(n!==this._libraryRequestSeq)return;if(!o){if(this._libraryAutoRetries<2){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=z("library.error",r),this._libraryErrorMissingEntry=!0,this._renderActivePanel();return}let s={config_entry_id:o,media_type:this._libraryMediaType,limit:24};if(this._libraryFavoritesOnly){let l=this._hass?.services?.music_assistant?.get_library?.fields||{};"favorite"in l?s.favorite=!0:"favorites_only"in l?s.favorites_only=!0:s.favorite=!0}try{let l=await this._callMaServiceWithResponse("get_library",s);if(n!==this._libraryRequestSeq)return;let c=(Array.isArray(l?.items)?l.items:[]).map(u=>({uri:u?.uri||u?.item_id||"",name:u?.name||u?.uri||"",subtitle:zn(u),mediaType:String(u?.media_type||this._libraryMediaType).toLowerCase(),image:Bn(u),favorite:u?.favorite===!0})).filter(u=>u.uri);this._libraryCache.set(t,c),this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0}catch(l){if(n!==this._libraryRequestSeq)return;console.warn("[mj-music-card] get_library failed:",l);let d=String(l?.code||""),c=String(l?.message||"");if(!(d==="invalid_format"||d==="service_validation_error"||c.includes("extra keys"))&&this._libraryAutoRetries<1){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=z("library.error",r),this._libraryErrorMissingEntry=!1}this.isConnected&&this._activeTab==="library"&&this._renderActivePanel()}async _loadQueue(e=!1,t=!1){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r||!this._hass)return;let a=r.groupLeaderId||r.entityId,o=[a,r.state,r.title,r.artist,r.shuffle?1:0,r.repeat,r.mediaDuration].join("|");if(!e&&o===this._lastQueueKey&&this._queueData)return;this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null),this._lastQueueKey=o;let s=++this._queueRequestSeq,l=Yt(this._config,this._hass);(!this._queueData||this._queueEntityId!==a||e&&!t)&&(this._queueLoading=!0,this._queueError="",this._renderActivePanel());try{let c=await this._callMaServiceWithResponse("get_queue",{},{entity_id:a});if(s!==this._queueRequestSeq)return;let u=c?.[a]||c||null,p=Go(u,r);if(u&&p){let h=this._hass?.services?.music_assistant?.get_queue?.fields||{},m=Number(u.items||0);if(h.limit&&m>0){let g=Math.max(0,Number(u.current_index||0)),f=!!h.offset,b=100,_=200,y=f&&m>_&&g>50?Math.max(0,g-20):0,v=f?Math.min(m,y+_):Math.min(m,_),w=[],x=y;try{for(;x<v;){let E=v-x,S=Math.min(b,E),M={limit:S};f&&(M.offset=x);let k=await this._callMaServiceWithResponse("get_queue",M,{entity_id:a});if(s!==this._queueRequestSeq)return;let T=k?.[a]||k||null,L=Array.isArray(T?.queue_items)?T.queue_items:[];if(L.length===0||(w.push(...L),x+=L.length,!f||L.length<S))break}w.length>0&&(u={...u,queue_items:w,queue_offset:y,queue_loaded_end:y+w.length})}catch{}}}else u&&u.active!==!1&&r.isActive&&!t&&(this._queueRetryTimer=window.setTimeout(()=>{this._queueRetryTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0,!0)},900));this._queueEntityId!==a&&(this._queueShowPrevious=!1),this._queueData=u,this._queueEntityId=a,this._queueLoading=!1,this._queueLoadingMore=!1,this._queueError=""}catch{if(s!==this._queueRequestSeq)return;this._queueLoading=!1,this._queueLoadingMore=!1,this._queueError=z("queue.error",l)}this.isConnected&&this._activeTab==="queue"&&this._renderActivePanel()}async _loadMoreQueueItems(){if(this._queueLoadingMore||!this._queueData||!this._queueEntityId||!this._hass)return;let e=this._hass?.services?.music_assistant?.get_queue?.fields||{};if(!e.limit||!e.offset)return;let t=Number(this._queueData.items||0),n=Number(this._queueData.queue_offset??0),r=Array.isArray(this._queueData.queue_items)?this._queueData.queue_items:[],a=Number(this._queueData.queue_loaded_end??n+r.length);if(a>=t)return;let o=this._queueRequestSeq;this._queueLoadingMore=!0,this._renderActivePanel();try{let s=Math.min(100,t-a),l=await this._callMaServiceWithResponse("get_queue",{limit:s,offset:a},{entity_id:this._queueEntityId});if(o!==this._queueRequestSeq)return;let d=l?.[this._queueEntityId]||l||null,c=Array.isArray(d?.queue_items)?d.queue_items:[];if(c.length>0){let u=[...r,...c];this._queueData={...this._queueData,queue_items:u,queue_loaded_end:a+c.length}}else this._queueData={...this._queueData,queue_loaded_end:t}}catch{}finally{o===this._queueRequestSeq&&(this._queueLoadingMore=!1,this.isConnected&&this._activeTab==="queue"&&this._renderActivePanel())}}_syncProgressTicker(e){if(e&&e.isPlaying&&e.mediaDuration>0){this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,n=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),r=Math.max(0,Math.min(100,n/this._activeProgressMeta.mediaDuration*100)),a=this.shadowRoot?.getElementById("hero-seek-slider"),o=this.shadowRoot?.getElementById("hero-elapsed");if(a){let s=Math.round(n);a.setAttribute("data-value",String(s)),a.setAttribute("aria-valuenow",String(s)),a.style.setProperty("--slider-pct",`${r.toFixed(1)}%`)}o&&(o.textContent=on(n))},1e3));return}this._activeProgressMeta=null,this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null)}_bindHorizontalOverflowFade(e){if(!e)return;let t=this._stripOverflowCleanups.get(e);t&&(t(),this._activeStripCleanups.delete(t));let n=Ft(e);this._stripOverflowCleanups.set(e,n),this._activeStripCleanups.add(n)}_jumpToSpeakersTab(){let e=Yt(this._config,this._hass);this._activeTab!=="speakers"&&(this._activeTab="speakers",this._renderTabs(e,!0),this._renderActivePanel())}_ensureShell(){this._shellMounted||(this._shellMounted=!0,this.shadowRoot.innerHTML=`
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
    `)}_attachImgFallbacks(e){e&&e.querySelectorAll("img[data-fallback-icon]").forEach(t=>{t.addEventListener("error",()=>{let n=t.getAttribute("src");n&&(sn.size>150&&sn.clear(),sn.add(n));let r=t.getAttribute("data-fallback-icon")||"mdi:music-note",a=t.getAttribute("data-fallback-class")||"item-thumb-icon",o=document.createElement("span");o.className=a,o.innerHTML=`<ha-icon icon="${j(r)}"></ha-icon>`,t.replaceWith(o)})})}_renderAll(e=!1){this._ensureShell();let t=Yt(this._config,this._hass),n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r){this._syncProgressTicker(null),this.shadowRoot.getElementById("rooms-slot").innerHTML="",this.shadowRoot.getElementById("hero-slot").innerHTML=`<div class="status-msg">${j(z("player.no_players",t))}</div>`,this.shadowRoot.getElementById("tabs-slot").innerHTML="",this.shadowRoot.getElementById("panel-slot").innerHTML="";return}if(this._pendingPlayback&&this._pendingPlayback.speakerId===r.entityId&&r.isPlaying&&r.title&&(r.title!==this._pendingPlayback.previousTitle||Date.now()-this._pendingPlayback.startedAt>1800)&&this._clearPendingPlayback(),this._pendingTransport&&this._pendingTransport.speakerId===r.entityId&&(this._pendingTransport.targetState==="playing"&&r.isPlaying||this._pendingTransport.targetState==="paused"&&!r.isPlaying&&!r.isBuffering)&&this._clearPendingTransport(),this._pendingGroupPeers.size>0){let a=Date.now(),o=new Set(r.groupMembers.length>0?r.groupMembers:[r.entityId]);for(let[s,l]of Array.from(this._pendingGroupPeers.entries()))(o.has(s)===l.targetInGroup||a-l.startedAt>8e3)&&this._pendingGroupPeers.delete(s)}if(this._renderRooms(n,r,e),this._renderHero(r,n,t,e),this._renderTabs(t,e),this._syncProgressTicker(r),e||this._activeTab==="speakers"||this._activeTab==="queue"||this._activeTab==="library"&&this._libraryError&&this._libraryErrorMissingEntry)if(this._activeTab==="library"){let a=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,o=!!(this._resolvedConfigEntryId||n.some(s=>s.configEntryId));this._libraryError&&this._libraryErrorMissingEntry&&o&&!this._libraryLoading?(this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0,this._loadLibrary(!1)):!this._libraryCache.has(a)&&!this._libraryLoading&&!this._libraryError?this._loadLibrary(!1):e&&this._renderActivePanel()}else if(this._activeTab==="queue")this._loadQueue(!1),e&&this._renderActivePanel();else if(this._activeTab==="speakers"){let a=Array.from(this._pendingGroupPeers.keys()).sort().join(","),o=`${this._reorderMode?1:0}|${a}|${n.map(s=>`${s.entityId}:${s.state}:${s.volumePercent}:${s.isMuted?1:0}:${s.groupMembers.join(",")}`).join("|")}`;(e||o!==this._lastSpeakersSig)&&(this._lastSpeakersSig=o,this._renderActivePanel())}else e&&this._renderActivePanel()}_renderRooms(e,t,n){let r=new Map,a=new Set;for(let c of e)if(c.groupMembers.length>1){let u=c.groupMembers[0];r.set(u,c.groupMembers.length);for(let p of c.groupMembers)p!==u&&a.add(p)}let o=e.map(c=>`${c.entityId}:${c.entityId===t.entityId?1:0}:${c.isPlaying?1:0}:${r.get(c.entityId)||0}:${a.has(c.entityId)?1:0}`).join("|");if(!n&&o===this._lastRoomsSig)return;this._lastRoomsSig=o;let s=this.shadowRoot.getElementById("rooms-slot"),l=s.querySelector(".rooms-strip")?.scrollLeft||0;s.innerHTML=`
      <div class="rooms-strip">
        ${e.map(c=>{let u=c.entityId===t.entityId,p=r.get(c.entityId)||0,h=a.has(c.entityId),m=p>1||h;return`
              <button
                type="button"
                class="room-chip ${u?"selected":""} ${c.isPlaying?"playing":""} ${m&&!u?"grouped-member":""}"
                data-speaker-id="${j(c.entityId)}"
              >
                ${c.isPlaying?'<span class="room-dot"></span>':`<ha-icon icon="${j(c.icon)}"></ha-icon>`}
                <span>${j(c.friendlyName)}</span>
                ${p>1?`<span class="room-group-badge">+${p-1}</span>`:h?'<ha-icon class="room-link-icon" icon="mdi:link-variant"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `;let d=s.querySelector(".rooms-strip");d&&(l>0&&(d.scrollLeft=l),this._bindHorizontalOverflowFade(d)),s.querySelectorAll(".room-chip").forEach(c=>{c.addEventListener("click",()=>{let u=c.getAttribute("data-speaker-id");if(!(!u||u===this._selectedEntityId)){ye("selection"),this._selectedEntityId=u;try{window.localStorage.setItem(Jr,u)}catch{}this._lastQueueKey="",this._queueData=null,this._renderAll(!0)}})})}_renderHero(e,t,n,r){let a=this._pendingPlayback&&this._pendingPlayback.speakerId===e.entityId,o=this._pendingTransport&&this._pendingTransport.speakerId===e.entityId,s=!!(a||o||e.isBuffering),l=e.isPlaying&&e.mediaPositionUpdatedAt?Math.max(0,(Date.now()-e.mediaPositionUpdatedAt)/1e3):0,d=e.mediaDuration>0?Math.min(e.mediaDuration,Math.max(0,e.mediaPosition+l)):0,c=e.mediaDuration>0?Math.max(0,Math.min(100,d/e.mediaDuration*100)):0,u=new Map(t.map($=>[$.entityId,$.friendlyName])),p=e.groupMembers.length>1?e.groupMembers.map($=>u.get($)||Uo($)).filter(Boolean):[],h=[e.entityId,e.state,e.title,e.artist,e.album,e.pictureUrl,e.volumePercent,e.isMuted?1:0,e.shuffle?1:0,e.repeat,e.supportsSelectSource?e.currentSource:"",e.supportsSelectSource?e.sourceList.join(","):"",p.join("+"),Math.round(e.mediaDuration),a?this._pendingPlayback.uri:"",o?this._pendingTransport.targetState:"",n].join("|");if(!r&&h===this._lastHeroSig)return;this._lastHeroSig=h;let m=a?z("player.loading_track",n,{title:this._pendingPlayback.title}):o||e.isBuffering?z("player.buffering",n):e.isPlaying?z("player.playing",n):e.isPaused?z("player.paused",n):e.state==="off"?z("player.off",n):z("player.idle",n),g=a?this._pendingPlayback.title:e.title||e.friendlyName,f=a&&this._pendingPlayback.image||e.pictureUrl,b=[e.artist,e.album].filter(Boolean).join(" \xB7 ")||e.friendlyName,_=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",y=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",v=e.supportsTurnOff&&e.state!=="off"&&!e.isUnavailable,w=Id(this._hass,this._config),x=this.shadowRoot.getElementById("hero-slot");x.innerHTML=`
      <div class="hero-box">
        ${s?'<div class="hero-loading-bar"><div class="hero-loading-bar-inner"></div></div>':""}
        <div class="hero-top">
          <div class="hero-main-click" id="hero-more-info" role="button" tabindex="0" aria-label="${j(z("player.more_info",n))}">
            <span class="hero-art-slot">
              ${f?`<img class="hero-art" src="${j(f)}" alt="" data-fallback-icon="${j(e.icon)}" data-fallback-class="hero-art-fallback" />`:`<span class="hero-art-fallback"><ha-icon icon="${j(e.icon)}"></ha-icon></span>`}
            </span>
            <div class="hero-info">
              <div class="hero-title">${j(g)}</div>
              <div class="hero-subtitle">${j(b)}</div>
              <div class="hero-status-row">
                <span class="hero-pill ${e.isPlaying||s?"":"hero-pill-muted"}">${j(m)}</span>
                ${e.supportsSelectSource&&e.sourceList.length>0?`
                      <button
                        type="button"
                        class="hero-pill hero-pill-btn hero-pill-source"
                        id="hero-source-pill"
                        aria-haspopup="listbox"
                        aria-expanded="false"
                        aria-label="${j(z("player.select_source",n))}"
                      >
                        <ha-icon icon="${j(this._resolveSourceIcon(e.currentSource))}"></ha-icon>
                        <span>${j(e.currentSource||z("player.source",n))}</span>
                        <ha-icon class="source-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `:""}
                ${p.length>1?`
                      <button type="button" class="hero-pill hero-pill-btn" id="hero-group-pill" aria-label="${j(z("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        <span>${j(p.join(" + "))}</span>
                      </button>
                    `:""}
              </div>
            </div>
          </div>
          <div class="hero-top-actions">
            ${w?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-open-ma-btn" aria-label="${j(z("player.open_ma",n))}" title="${j(z("player.open_ma",n))}">
                    <ha-icon icon="mdi:open-in-new"></ha-icon>
                  </button>
                `:""}
            ${v?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-power-btn" aria-label="${j(z("player.power_off",n))}" title="${j(z("player.power_off",n))}">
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
                  <span id="hero-elapsed">${on(d)}</span>
                  <span>${on(e.mediaDuration)}</span>
                </div>
              </div>
            `:""}
        <div class="transport-row">
          ${e.supportsShuffle?`
                <button type="button" class="ctrl-btn ghost ${e.shuffle?"active":""}" id="hero-shuffle-btn" aria-label="${j(z("player.shuffle",n))}">
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `:""}
          ${e.supportsPrev?`
                <button type="button" class="ctrl-btn" id="hero-prev-btn" aria-label="${j(z("player.previous",n))}">
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `:""}
          <button type="button" class="ctrl-btn play-primary" id="hero-play-btn" aria-label="${j(z("player.play_pause",n))}">
            ${s?'<span class="mj-spin"></span>':`<ha-icon icon="${e.isPlaying?"mdi:pause":"mdi:play"}"></ha-icon>`}
          </button>
          ${e.supportsNext?`
                <button type="button" class="ctrl-btn" id="hero-next-btn" aria-label="${j(z("player.next",n))}">
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `:""}
          ${e.supportsRepeat?`
                <button type="button" class="ctrl-btn ghost ${e.repeat!=="off"?"active":""}" id="hero-repeat-btn" aria-label="${j(z("player.repeat",n))}">
                  <ha-icon icon="${y}"></ha-icon>
                </button>
              `:""}
        </div>
        ${e.supportsVolume?`
              <div class="volume-row">
                <button type="button" class="ctrl-btn sm ${e.isMuted?"muted":"ghost"}" id="hero-mute-btn" aria-label="${j(z("player.mute",n))}">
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
                  aria-label="${j(z("player.volume",n))}"
                  data-value="${e.volumePercent}"
                  style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="volume-pct" id="hero-volume-pct">${e.volumePercent}%</span>
                ${e.supportsGrouping&&t.length>1?`
                      <button type="button" class="ctrl-btn sm ghost ${p.length>1?"active":""}" id="hero-group-btn" aria-label="${j(z("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${p.length>1?`<span class="btn-count-dot">${p.length}</span>`:""}
                      </button>
                    `:""}
              </div>
            `:""}
      </div>
    `,this._attachImgFallbacks(x),x.querySelector("#hero-open-ma-btn")?.addEventListener("click",()=>{w&&(ye("selection"),window.history.pushState(null,"",w),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})))}),x.querySelector("#hero-source-pill")?.addEventListener("click",$=>{$.stopPropagation(),ye("selection"),this._closeSourceDropdown?this._closeSourceMenu():this._openSpeakerSourceMenu($.currentTarget,e,n)}),x.querySelector("#hero-group-pill")?.addEventListener("click",$=>{$.stopPropagation(),ye("selection"),this._jumpToSpeakersTab()}),x.querySelector("#hero-group-btn")?.addEventListener("click",()=>{ye("selection"),this._jumpToSpeakersTab()}),x.querySelector("#hero-power-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),x.querySelector("#hero-more-info")?.addEventListener("click",$=>{$.target.closest("button")||(ye("selection"),li(this,this._hass,e.entityId,{language:this._config.language}))}),x.querySelector("#hero-play-btn")?.addEventListener("click",()=>{if(s)return;ye("light");let $=e.isPlaying?"paused":"playing";this._pendingTransportTimer!==null&&window.clearTimeout(this._pendingTransportTimer),this._pendingTransport={speakerId:e.entityId,targetState:$,startedAt:Date.now()},this._pendingTransportTimer=window.setTimeout(()=>{this._pendingTransportTimer=null,this._clearPendingTransport(),this._renderAll(!0)},9e3),this._renderHero(e,t,n,!0),Promise.resolve(this._hass?.callService("media_player","media_play_pause",{entity_id:e.entityId})).catch(()=>{this._clearPendingTransport(),this._renderAll(!0)})});let E=()=>{this._activeTab==="queue"&&this._scheduleQueueRefresh(700)};x.querySelector("#hero-prev-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId}),E()}),x.querySelector("#hero-next-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId}),E()}),x.querySelector("#hero-shuffle-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle}),E()}),x.querySelector("#hero-repeat-btn")?.addEventListener("click",()=>{ye("light");let $=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._hass?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:$}),E()}),x.querySelector("#hero-mute-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.entityId,is_volume_muted:!e.isMuted})});let S=x.querySelector("#hero-seek-slider"),M=x.querySelector("#hero-elapsed");ia(S,{min:0,max:Math.max(1,Math.round(e.mediaDuration)),disabled:!e.supportsSeek,onDragStart:()=>{this._isDraggingSlider=!0},onInput:$=>{M&&(M.textContent=on($))},onCommit:$=>{this._hass?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number($)})},onDragEnd:()=>{this._isDraggingSlider=!1}});let k=x.querySelector("#hero-volume-slider"),T=x.querySelector("#hero-volume-pct"),L=$=>{let N=Math.max(0,Math.min(1,Number($)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.entityId,volume_level:Number(N.toFixed(2))})};ia(k,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:$=>{T&&(T.textContent=`${$}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,L(Number(k.getAttribute("data-value")??$))},120))},onCommit:$=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),L($)},onDragEnd:()=>{this._isDraggingSlider=!1}})}_renderTabs(e,t){let n=`${this._activeTab}|${e}`;if(!t&&n===this._lastTabsSig)return;let r=this._lastTabsSig?this._lastTabsSig.split("|")[1]:"";this._lastTabsSig=n;let a=this.shadowRoot.getElementById("tabs-slot"),o=a?a.querySelectorAll(".tab-btn"):[];if(o.length===4&&r===e){o.forEach(l=>{l.classList.toggle("active",l.getAttribute("data-tab")===this._activeTab)});return}let s=[{id:"library",icon:"mdi:music-box-multiple-outline",label:z("tabs.library",e)},{id:"search",icon:"mdi:magnify",label:z("tabs.search",e)},{id:"speakers",icon:"mdi:speaker-multiple",label:z("tabs.speakers",e)},{id:"queue",icon:"mdi:playlist-play",label:z("tabs.queue",e)}];a.innerHTML=`
      <div class="tabs-bar">
        ${s.map(l=>`
              <button
                type="button"
                class="tab-btn ${this._activeTab===l.id?"active":""}"
                data-tab="${l.id}"
              >
                <ha-icon icon="${l.icon}"></ha-icon>
                <span>${j(l.label)}</span>
              </button>
            `).join("")}
      </div>
    `,a.querySelectorAll(".tab-btn").forEach(l=>{l.addEventListener("click",()=>{let d=l.getAttribute("data-tab");if(!d||d===this._activeTab)return;ye("selection"),this._closeSourceMenu(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._activeTab=d,d!=="speakers"?this._reorderMode=!1:this._lastSpeakersSig="";let c=Yt(this._config,this._hass);if(this._renderTabs(c,!0),d==="library"){let u=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;this._libraryCache.has(u)?(this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel()):(this._libraryLoading=!0,this._renderActivePanel(),this._loadLibrary(!1))}else d==="queue"?(this._renderActivePanel(),this._loadQueue(!0)):this._renderActivePanel()})})}_renderActivePanel(){let e=this.shadowRoot.getElementById("panel-slot");if(!e)return;let t=Yt(this._config,this._hass);this._activeTab==="search"?this._renderSearchTab(e,t):this._activeTab==="library"?this._renderLibraryTab(e,t):this._activeTab==="speakers"?this._renderSpeakersTab(e,t):this._activeTab==="queue"&&this._renderQueueTab(e,t)}_renderSearchTab(e,t){let n=[{id:"all",label:z("type.all",t)},{id:"track",label:z("type.track",t)},{id:"album",label:z("type.album",t)},{id:"artist",label:z("type.artist",t)},{id:"playlist",label:z("type.playlist",t)},{id:"radio",label:z("type.radio",t)},{id:"podcast",label:z("type.podcast",t)}];e.innerHTML=`
      <div class="panel-flex">
        <div class="search-bar">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="search-input"
            id="music-search-input"
            value="${j(this._searchQuery)}"
            placeholder="${j(z("search.placeholder",t))}"
            autocomplete="off"
          />
          <button type="button" class="mini-action-btn" id="music-search-clear" style="${this._searchQuery?"":"display:none;"}" aria-label="${j(z("search.clear",t))}">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <button type="button" class="mini-action-btn play" id="music-search-submit" aria-label="${j(z("search.button",t))}">
            <ha-icon icon="mdi:arrow-right"></ha-icon>
          </button>
        </div>
        <div class="filter-row" id="search-filters">
          ${n.map(o=>`
                <button type="button" class="filter-chip ${this._searchTypeFilter===o.id?"active":""}" data-search-type="${o.id}">
                  ${j(o.label)}
                </button>
              `).join("")}
          <button type="button" class="filter-chip ${this._searchLibraryOnly?"active":""}" id="search-lib-only-btn">
            <ha-icon icon="${this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"}"></ha-icon>
            <span>${j(z("search.library_only",t))}</span>
          </button>
        </div>
        <div class="panel-scroll" id="search-results-slot"></div>
      </div>
    `;let r=e.querySelector("#music-search-input"),a=e.querySelector("#music-search-clear");this._bindHorizontalOverflowFade(e.querySelector("#search-filters")),r?.addEventListener("input",()=>{this._searchQuery=r.value,a&&(a.style.display=this._searchQuery?"":"none"),this._searchDebounceTimer!==null&&window.clearTimeout(this._searchDebounceTimer),this._searchQuery.trim().length>=2?this._searchDebounceTimer=window.setTimeout(()=>{this._searchDebounceTimer=null,this._runSearch(r.value)},450):this._searchQuery.trim()||this._runSearch("")}),r?.addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._runSearch(r.value))}),a?.addEventListener("click",()=>{ye("selection"),r&&(r.value="",r.focus()),this._runSearch("")}),e.querySelector("#music-search-submit")?.addEventListener("click",()=>{ye("selection"),this._runSearch(r?r.value:this._searchQuery)}),e.querySelectorAll("[data-search-type]").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-search-type");!s||s===this._searchTypeFilter||(ye("selection"),this._searchTypeFilter=s,e.querySelectorAll("[data-search-type]").forEach(l=>{l.classList.toggle("active",l.getAttribute("data-search-type")===s)}),this._searchQuery.trim()&&this._runSearch(this._searchQuery))})}),e.querySelector("#search-lib-only-btn")?.addEventListener("click",o=>{ye("selection"),this._searchLibraryOnly=!this._searchLibraryOnly;let s=o.currentTarget;s.classList.toggle("active",this._searchLibraryOnly);let l=s.querySelector("ha-icon");l&&l.setAttribute("icon",this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"),this._searchQuery.trim()&&this._runSearch(this._searchQuery)}),this._renderSearchResultsOnly()}_renderSearchResultsOnly(){let e=this.shadowRoot?.getElementById("search-results-slot");if(!e)return;let t=Yt(this._config,this._hass);if(this._searchLoading){e.innerHTML=`<div class="status-msg">${j(z("search.loading",t))}</div>`;return}if(this._searchError){e.innerHTML=`<div class="status-msg">${j(this._searchError)}</div>`;return}if(!this._searchHasRun){this._recentSearches.length>0?(e.innerHTML=`
          <div class="recent-box">
            <div class="recent-header">
              <span>${j(z("search.recent_title",t))}</span>
              <button type="button" class="text-link-btn" id="clear-recent-btn">${j(z("search.clear_recent",t))}</button>
            </div>
            <div class="recent-chips">
              ${this._recentSearches.map(r=>`
                    <button type="button" class="filter-chip" data-recent-query="${j(r)}">
                      <ha-icon icon="mdi:history"></ha-icon>
                      <span>${j(r)}</span>
                    </button>
                  `).join("")}
            </div>
          </div>
        `,e.querySelector("#clear-recent-btn")?.addEventListener("click",()=>{ye("selection"),this._recentSearches=[],Fn(ea,[]),this._renderSearchResultsOnly()}),e.querySelectorAll("[data-recent-query]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-recent-query")||"";if(!a)return;ye("selection");let o=this.shadowRoot?.getElementById("music-search-input"),s=this.shadowRoot?.getElementById("music-search-clear");o&&(o.value=a),s&&(s.style.display=""),this._runSearch(a)})})):e.innerHTML=`<div class="status-msg">${j(z("search.empty_prompt",t))}</div>`;return}if(this._searchResults.length===0){e.innerHTML=`<div class="status-msg">${j(z("search.no_results",t))}</div>`;return}let n=this._pendingPlayback?.uri||"";e.innerHTML=`
      <div class="results-list">
        ${this._searchResults.map((r,a)=>{let o=z(`badge.${r.mediaType}`,t),s=na(r.mediaType),l=!!(n&&n===r.uri);return`
              <div class="result-row ${l?"is-loading":""}">
                <div class="result-main" data-play-idx="${a}">
                  ${r.image?`<img class="item-thumb" src="${j(r.image)}" alt="" data-fallback-icon="${s}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${s}"></ha-icon></span>`}
                  <div class="item-text">
                    <div class="item-title">${j(r.name)}</div>
                    <div class="item-sub">
                      <span class="type-tag">${j(o)}</span>
                      ${r.subtitle?`<span>${j(r.subtitle)}</span>`:""}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <button type="button" class="mini-action-btn play" data-action-idx="${a}" data-enqueue="replace" aria-label="${j(z("action.play_now",t))}">
                    ${l?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="next" aria-label="${j(z("action.play_next",t))}">
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="add" aria-label="${j(z("action.add_queue",t))}">
                    <ha-icon icon="mdi:playlist-plus"></ha-icon>
                  </button>
                </div>
              </div>
            `}).join("")}
      </div>
    `,this._attachImgFallbacks(e),e.querySelectorAll("[data-play-idx]").forEach(r=>{r.addEventListener("click",()=>{let a=this._searchResults[Number(r.getAttribute("data-play-idx"))];a&&this._playItem(a,"replace")})}),e.querySelectorAll("[data-action-idx]").forEach(r=>{r.addEventListener("click",a=>{a.stopPropagation();let o=this._searchResults[Number(r.getAttribute("data-action-idx"))],s=r.getAttribute("data-enqueue")||"replace";o&&this._playItem(o,s)})})}_renderLibraryTab(e,t){let n=[{id:"playlist",label:z("type.playlist",t),icon:"mdi:playlist-music"},{id:"radio",label:z("type.radio",t),icon:"mdi:radio"},{id:"album",label:z("type.album",t),icon:"mdi:album"},{id:"track",label:z("type.track",t),icon:"mdi:music-note"},{id:"artist",label:z("type.artist",t),icon:"mdi:account-music"},{id:"podcast",label:z("type.podcast",t),icon:"mdi:podcast"}],r=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,a=this._libraryCache.get(r)||[],o=this._pendingPlayback?.uri||"",s="";this._libraryLoading?s=`<div class="status-msg">${j(z("library.loading",t))}</div>`:this._libraryError?s=`
        <div class="retry-wrap">
          <div class="status-msg" style="padding:0;">${j(this._libraryError)}</div>
          <button type="button" class="filter-chip active" id="lib-retry-btn">
            <ha-icon icon="mdi:refresh"></ha-icon>
            <span>${j(z("library.retry",t))}</span>
          </button>
        </div>
      `:a.length===0?s=`<div class="status-msg">${j(z("library.empty",t))}</div>`:this._libraryViewMode==="list"?s=`
        <div class="results-list" style="margin-top:4px;">
          ${a.map((g,f)=>{let b=na(g.mediaType),_=!!(o&&o===g.uri);return`
                <div class="result-row ${_?"is-loading":""}">
                  <div class="result-main" data-lib-idx="${f}">
                    ${g.image?`<img class="item-thumb" src="${j(g.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${b}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${j(g.name)}</div>
                      ${g.subtitle?`<div class="item-sub">${j(g.subtitle)}</div>`:""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${f}" data-enqueue="replace" aria-label="${j(z("action.play_now",t))}">
                      ${_?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="next" aria-label="${j(z("action.play_next",t))}">
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="add" aria-label="${j(z("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                </div>
              `}).join("")}
        </div>
      `:s=`
        <div class="library-grid">
          ${a.map((g,f)=>{let b=na(g.mediaType),_=!!(o&&o===g.uri);return`
                <div class="lib-tile ${_?"is-loading":""}" data-lib-idx="${f}">
                  <div class="lib-art-box">
                    ${g.image?`<img src="${j(g.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="lib-fallback" />`:`<ha-icon icon="${b}"></ha-icon>`}
                    ${_?'<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>':""}
                    <button type="button" class="lib-queue-btn" data-lib-queue-idx="${f}" aria-label="${j(z("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                  <div class="lib-caption">
                    <div class="lib-name">${j(g.name)}</div>
                    ${g.subtitle?`<div class="lib-sub">${j(g.subtitle)}</div>`:""}
                  </div>
                </div>
              `}).join("")}
        </div>
      `;let l=this._libraryViewMode==="grid"?z("library.view_list",t):z("library.view_grid",t),d=this._libraryViewMode==="grid"?"mdi:view-list":"mdi:view-grid",c=z("library.favorites",t),u=e.querySelector("#lib-panel-root");if(!u||u.getAttribute("data-lang")!==t){e.innerHTML=`
        <div class="panel-flex" id="lib-panel-root" data-lang="${j(t)}">
          <div class="lib-toolbar">
            <div class="filter-row" id="lib-filter-row">
              ${n.map(f=>`
                    <button type="button" class="filter-chip ${this._libraryMediaType===f.id?"active":""}" data-lib-type="${f.id}">
                      <ha-icon icon="${f.icon}"></ha-icon>
                      <span>${j(f.label)}</span>
                    </button>
                  `).join("")}
            </div>
            <div class="lib-toolbar-actions">
              <button
                type="button"
                class="mini-action-btn ${this._libraryFavoritesOnly?"fav-active":""}"
                id="lib-fav-btn"
                aria-pressed="${this._libraryFavoritesOnly?"true":"false"}"
                aria-label="${j(c)}"
                title="${j(c)}"
              >
                <ha-icon icon="${this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-view-toggle-btn" aria-label="${j(l)}" title="${j(l)}">
                <ha-icon icon="${d}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${j(z("library.refresh",t))}" title="${j(z("library.refresh",t))}">
                <ha-icon icon="mdi:refresh"></ha-icon>
              </button>
            </div>
          </div>
          <div class="panel-scroll" id="lib-body-slot"></div>
        </div>
      `,u=e.querySelector("#lib-panel-root");let g=u?.querySelector("#lib-filter-row");g&&this._bindHorizontalOverflowFade(g),u?.querySelectorAll("[data-lib-type]").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-lib-type");!b||b===this._libraryMediaType||(ye("selection"),this._libraryMediaType=b,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1))})}),u?.querySelector("#lib-fav-btn")?.addEventListener("click",()=>{ye("selection"),this._libraryFavoritesOnly=!this._libraryFavoritesOnly,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1)}),u?.querySelector("#lib-view-toggle-btn")?.addEventListener("click",()=>{ye("selection"),this._libraryViewMode=this._libraryViewMode==="grid"?"list":"grid";try{window.localStorage.setItem(qo,this._libraryViewMode)}catch{}this._renderActivePanel()}),u?.querySelector("#lib-refresh-btn")?.addEventListener("click",()=>{ye("selection"),this._loadLibrary(!0)})}else{u.querySelectorAll("[data-lib-type]").forEach(b=>{b.classList.toggle("active",b.getAttribute("data-lib-type")===this._libraryMediaType)});let g=u.querySelector("#lib-fav-btn");if(g){g.classList.toggle("fav-active",this._libraryFavoritesOnly),g.setAttribute("aria-pressed",this._libraryFavoritesOnly?"true":"false");let b=g.querySelector("ha-icon");b&&b.setAttribute("icon",this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline")}let f=u.querySelector("#lib-view-toggle-btn");if(f){f.setAttribute("aria-label",l),f.setAttribute("title",l);let b=f.querySelector("ha-icon");b&&b.setAttribute("icon",d)}}let p=u?.querySelector("#lib-body-slot");if(!p)return;let m=(p.getAttribute("data-cache-key")||"")===r?p.scrollTop:0;p.setAttribute("data-cache-key",r),p.innerHTML=s,p.scrollTop=m,this._attachImgFallbacks(p),p.querySelector("#lib-retry-btn")?.addEventListener("click",()=>{ye("selection"),this._loadLibrary(!0)}),p.querySelectorAll("[data-lib-idx]").forEach(g=>{g.addEventListener("click",()=>{let f=a[Number(g.getAttribute("data-lib-idx"))];f&&this._playItem(f,"replace")})}),p.querySelectorAll("[data-lib-action-idx]").forEach(g=>{g.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(g.getAttribute("data-lib-action-idx"))],_=g.getAttribute("data-enqueue")||"replace";b&&this._playItem(b,_)})}),p.querySelectorAll("[data-lib-queue-idx]").forEach(g=>{g.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(g.getAttribute("data-lib-queue-idx"))];b&&this._playItem(b,"add")})})}_moveSpeakerOrder(e,t,n){let r=t+n;if(r<0||r>=e.length)return;let a=e.map(s=>s.entityId),[o]=a.splice(t,1);a.splice(r,0,o),this._customSpeakerOrder=a,Fn(Zr,a),ye("selection"),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}_renderSpeakersTab(e,t){let n=e.querySelector(".panel-scroll")?.scrollTop||0,r=this._discoverSpeakers(),a=this._pickSelectedSpeaker(r);if(!a){e.innerHTML="";return}for(let l of this._speakerVolumeTimers)window.clearTimeout(l);this._speakerVolumeTimers.clear();let o=a.groupLeaderId||a.entityId,s=new Set(a.groupMembers.length>0?a.groupMembers:[a.entityId]);if(e.innerHTML=`
      <div class="panel-flex">
        <div class="speakers-toolbar">
          <div class="speaker-hint">${j(z("speakers.group_hint",t,{name:a.friendlyName}))}</div>
          <div class="speakers-toolbar-actions">
            ${this._reorderMode&&this._customSpeakerOrder.length>0?`
                  <button type="button" class="filter-chip" id="speakers-reset-order-btn">
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${j(z("speakers.reorder_reset",t))}</span>
                  </button>
                `:""}
            ${r.length>1?`
                  <button type="button" class="filter-chip ${this._reorderMode?"active":""}" id="speakers-reorder-btn">
                    <ha-icon icon="${this._reorderMode?"mdi:check":"mdi:sort"}"></ha-icon>
                    <span>${j(z(this._reorderMode?"speakers.reorder_done":"speakers.reorder",t))}</span>
                  </button>
                `:""}
          </div>
        </div>
        <div class="panel-scroll">
          <div class="speakers-list" style="margin-top:0;">
        ${r.map((l,d)=>{let c=l.entityId===o,u=c||s.has(l.entityId),p=this._pendingGroupPeers.has(l.entityId),h=!this._reorderMode&&a.isActive&&l.entityId!==a.entityId&&!l.isUnavailable,m=!this._reorderMode&&!p&&a.supportsGrouping&&l.supportsGrouping&&!c&&!l.isUnavailable;return`
              <div class="speaker-row ${u?"in-group":""} ${p?"is-pending":""}">
                <div class="speaker-row-top">
                  <button
                    type="button"
                    class="speaker-toggle"
                    data-group-id="${j(l.entityId)}"
                    data-group-name="${j(l.friendlyName)}"
                    data-in-group="${u?"1":"0"}"
                    ${m?"":"disabled"}
                  >
                    ${a.supportsGrouping&&l.supportsGrouping?`<span class="check-box ${u&&!p?"checked":""}">${p?'<span class="mj-spin-green"></span>':`<ha-icon icon="${u?"mdi:check":"mdi:plus"}"></ha-icon>`}</span>`:`<span class="check-box"><ha-icon icon="${j(l.icon)}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${j(l.friendlyName)}</div>
                      <div class="item-sub">
                        ${c?`<span class="type-tag">${j(z("speakers.main",t))}</span>`:""}
                        <span>${j(l.title||(l.isPlaying?z("player.playing",t):z("player.idle",t)))}</span>
                      </div>
                    </div>
                  </button>
                  ${this._reorderMode?`
                        <div class="row-actions">
                          <button type="button" class="mini-action-btn" data-move-idx="${d}" data-move-dir="-1" ${d===0?"disabled":""} aria-label="${j(z("speakers.move_up",t))}">
                            <ha-icon icon="mdi:arrow-up"></ha-icon>
                          </button>
                          <button type="button" class="mini-action-btn" data-move-idx="${d}" data-move-dir="1" ${d===r.length-1?"disabled":""} aria-label="${j(z("speakers.move_down",t))}">
                            <ha-icon icon="mdi:arrow-down"></ha-icon>
                          </button>
                        </div>
                      `:h?`
                          <button
                            type="button"
                            class="transfer-btn"
                            data-transfer-id="${j(l.entityId)}"
                            data-transfer-name="${j(l.friendlyName)}"
                          >
                            <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                            <span>${j(z("speakers.move_here",t))}</span>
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
                          aria-label="${j(l.friendlyName)}"
                          data-vol-id="${j(l.entityId)}"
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
    `,e.querySelector("#speakers-reorder-btn")?.addEventListener("click",()=>{ye("selection"),this._reorderMode=!this._reorderMode,this._lastSpeakersSig="",this._renderActivePanel()}),e.querySelector("#speakers-reset-order-btn")?.addEventListener("click",()=>{ye("selection"),this._customSpeakerOrder=[],Fn(Zr,[]),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}),e.querySelectorAll("[data-move-idx]").forEach(l=>{l.addEventListener("click",()=>{let d=Number(l.getAttribute("data-move-idx")),c=Number(l.getAttribute("data-move-dir"));this._moveSpeakerOrder(r,d,c)})}),e.querySelectorAll(".speaker-toggle:not([disabled])").forEach(l=>{l.addEventListener("click",()=>{let d=l.getAttribute("data-group-id"),c=l.getAttribute("data-group-name")||d,u=l.getAttribute("data-in-group")==="1";if(!d||!this._hass||this._pendingGroupPeers.has(d))return;ye("light"),this._pendingGroupPeers.set(d,{targetInGroup:!u,startedAt:Date.now()}),this._lastSpeakersSig="",this._renderActivePanel(),u&&Dt(d);let p=u?this._hass.callService("media_player","unjoin",{entity_id:d}):this._hass.callService("media_player","join",{entity_id:o,group_members:[d]});Promise.resolve(p).then(()=>{u&&Dt(d)}).catch(()=>{this._pendingGroupPeers.delete(d),this._lastSpeakersSig="",this._renderActivePanel(),this._showToast(z("speakers.group_error",t,{name:c}))})})}),e.querySelectorAll(".transfer-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();let c=l.getAttribute("data-transfer-id"),u=l.getAttribute("data-transfer-name")||c;if(!(!c||!this._hass)){ye("medium");try{let p=a.entityId;if(Dt(p),await this._hass.callService("music_assistant","transfer_queue",{entity_id:c,source_player:p,auto_play:!0}),Dt(p),!this.isConnected)return;(!this._selectedEntityId||this._selectedEntityId===p)&&(this._selectedEntityId=c);try{window.localStorage.setItem(Jr,c)}catch{}this._showToast(z("speakers.transfer_ok",t,{name:u})),this._renderAll(!0)}catch{this.isConnected&&this._showToast(z("speakers.transfer_error",t,{name:u}))}}})}),e.querySelectorAll(".speaker-vol-slider").forEach(l=>{let d=l.getAttribute("data-vol-id"),c=l.parentElement?.querySelector(".volume-pct"),u=null,p=h=>{if(!this.isConnected)return;let m=Math.max(0,Math.min(1,Number(h)/100));this._hass?.callService("media_player","volume_set",{entity_id:d,volume_level:Number(m.toFixed(2))})};ia(l,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:h=>{c&&(c.textContent=`${h}%`),u===null&&(u=window.setTimeout(()=>{this._speakerVolumeTimers.delete(u),u=null,p(Number(l.getAttribute("data-value")??h))},120),this._speakerVolumeTimers.add(u))},onCommit:h=>{u!==null&&(window.clearTimeout(u),this._speakerVolumeTimers.delete(u),u=null),p(h)},onDragEnd:()=>{this._isDraggingSlider=!1}})}),n>0){let l=e.querySelector(".panel-scroll");l&&(l.scrollTop=n)}}_renderQueueTab(e,t){let n=e.querySelector(".panel-scroll"),r=n?n.scrollTop:0;if(this._queueLoading){e.innerHTML=`<div class="status-msg">${j(z("queue.loading",t))}</div>`;return}if(this._queueError){e.innerHTML=`<div class="status-msg">${j(this._queueError)}</div>`;return}let a=this._pickSelectedSpeaker(this._discoverSpeakers()),o=this._queueData,s=!!o&&Go(o,a),l=s&&o?.current_item||null,d=s&&o?.next_item||null,c=s?Number(o?.items||0):0,u=[],p=[];if(s&&Array.isArray(o?.queue_items)&&o.queue_items.length>0){let _=l?.queue_item_id||"",y=Number(o.current_index??-1),v=Number(o.queue_offset??0),w=_?o.queue_items.findIndex(x=>x&&x.queue_item_id===_):-1;o.queue_items.forEach((x,E)=>{if(!x||_&&x.queue_item_id===_)return;let S=v+E;if(w<0&&y>=0&&S===y)return;(w>=0?E<w:y>=0&&S<y)?u.push(x):p.push(x)}),p.length===0&&d&&(p=[d])}else d&&(p=[d]);let h=Number(o?.queue_loaded_end??Number(o?.queue_offset??0)+(Array.isArray(o?.queue_items)?o.queue_items.length:0)),m=this._hass?.services?.music_assistant?.get_queue?.fields||{},g=s&&m.limit&&m.offset&&c>h&&Array.isArray(o?.queue_items)&&o.queue_items.length>0?c-h:0,f=({image:_,title:y,subtitle:v,duration:w,rowClass:x=""})=>`
      <div class="result-row ${x}">
        <div class="result-main" style="cursor:default;">
          ${_?`<img class="item-thumb" src="${j(_)}" alt="" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`:'<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>'}
          <div class="item-text">
            <div class="item-title">${j(y)}</div>
            <div class="item-sub">${j([v,w>0?on(w):""].filter(Boolean).join(" \xB7 "))}</div>
          </div>
        </div>
      </div>
    `,b=(_,y="")=>_?f({image:Bn(_),title:Ko(_),subtitle:zn(_),duration:Number(_.duration||_.media_item?.duration||0),rowClass:y}):"";if(!s&&a?.isActive&&a.title){let _=[a.artist,a.album].filter(Boolean).join(" \xB7 ");e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${j(z("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="queue-section-label">${j(z("queue.now_playing",t))}</div>
            <div class="results-list queue-list">
              ${f({image:a.pictureUrl,title:a.title,subtitle:_,duration:a.mediaDuration,rowClass:"queue-now-row"})}
            </div>
            <div class="status-msg">${j(z("queue.external_source",t))}</div>
          </div>
        </div>
      `}else if(!l&&p.length===0&&u.length===0)e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${j(z("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="status-msg">${j(z("queue.empty",t))}</div>
          </div>
        </div>
      `;else{let _=u.length>0?`
            <button
              type="button"
              class="queue-collapse-btn"
              id="queue-previous-toggle"
              aria-expanded="${this._queueShowPrevious?"true":"false"}"
            >
              <ha-icon icon="${this._queueShowPrevious?"mdi:chevron-down":"mdi:chevron-right"}"></ha-icon>
              <span>${j(z("queue.previously_played",t,{count:u.length}))}</span>
            </button>
            ${this._queueShowPrevious?`<div class="results-list queue-list is-previous">${u.map(x=>b(x)).join("")}</div>`:""}
          `:"",y=l?`
            <div class="queue-section-label">${j(z("queue.now_playing",t))}</div>
            <div class="results-list queue-list">
              ${b(l,"queue-now-row")}
            </div>
          `:"",v=p.length>0?`
            <div class="queue-section-label">${j(z("queue.up_next",t))}</div>
            <div class="results-list queue-list">
              ${p.map(x=>b(x)).join("")}
            </div>
          `:"",w=g>0?`
            <div class="queue-load-more-wrap">
              <button type="button" class="filter-chip" id="queue-load-more-btn" ${this._queueLoadingMore?"disabled":""}>
                <ha-icon icon="${this._queueLoadingMore?"mdi:loading":"mdi:playlist-plus"}"></ha-icon>
                <span>${j(this._queueLoadingMore?z("queue.loading_more",t):z("queue.load_more",t,{remaining:g}))}</span>
              </button>
            </div>
          `:"";e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint">${c>0?j(z("queue.items_count",t,{count:c})):""}</span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${j(z("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${_}
            ${y}
            ${v}
            ${w}
          </div>
        </div>
      `}if(this._attachImgFallbacks(e),e.querySelector("#queue-refresh-btn")?.addEventListener("click",()=>{ye("selection"),this._loadQueue(!0)}),e.querySelector("#queue-previous-toggle")?.addEventListener("click",()=>{ye("selection"),this._queueShowPrevious=!this._queueShowPrevious,this._renderQueueTab(e,t)}),e.querySelector("#queue-load-more-btn")?.addEventListener("click",()=>{ye("selection"),this._loadMoreQueueItems()}),r>0){let _=e.querySelector(".panel-scroll");_&&(_.scrollTop=r)}}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-music-card")||customElements.define("mj-music-card",ra);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-music-card")||window.customCards.push({type:"mj-music-card",name:"MJ Music card",description:"First-party Music Assistant player, global provider search, library browser, and multi-room grouping.",preview:!1});var aa="mj_attention_seen_v1",Qo=7*24*60*60*1e3,Vn=32,Pd=5*60*1e3,Si="mj-attention-seen",di=new Map,qn=null,Yo=!1,Xo=0;function Wn(){return Xo+=1,`attention_source_${Xo}`}function ln(){if(qn!==null)return qn;let i=Date.now(),e=Mn(aa,{}),t={},n=!1;if(e&&typeof e=="object"){let r=[];for(let[a,o]of Object.entries(e)){let s=typeof o?.fingerprint=="string"?o.fingerprint:"",l=Number(o?.seenAtMs||0);s&&Number.isFinite(l)&&l>0&&i-l<=Qo?r.push([a,{fingerprint:s,seenAtMs:l}]):n=!0}r.sort((a,o)=>o[1].seenAtMs-a[1].seenAtMs),r.length>Vn&&(n=!0);for(let[a,o]of r.slice(0,Vn))t[a]=o}return qn=t,n&&cn(t),qn}function cn(i){let e=Object.keys(i);if(e.length===0){mo(aa);return}if(e.length>Vn){let t=e.sort((n,r)=>(i[r]?.seenAtMs||0)-(i[n]?.seenAtMs||0));for(let n of t.slice(Vn))delete i[n]}Cn(aa,i)}function Rd(i,e){try{window.dispatchEvent(new CustomEvent(Si,{detail:{key:i,fingerprint:e}}))}catch{}}function Ye(i,e,t="default"){if(!i)return;let n=String(e||"").trim();if(!n){di.delete(i),Dd(i);return}let r=di.get(i);r||(r=new Map,di.set(i,r)),r.set(t,{fingerprint:n,disconnectedAtMs:0})}function Gn(i){if(!i)return;let e=Date.now();for(let t of di.values()){let n=t.get(i);n&&n.disconnectedAtMs===0&&(n.disconnectedAtMs=e)}}function oa(i,e=""){if(!i)return;for(let r of Array.from(di.keys()))r.startsWith(i)&&r!==e&&di.delete(r);let t=ln(),n=!1;for(let r of Object.keys(t))r.startsWith(i)&&r!==e&&(delete t[r],n=!0);n&&cn(t)}function Kn(i,e){if(!i||!e)return!1;let t=ln(),n=t[i];return n?Date.now()-n.seenAtMs>Qo?(delete t[i],cn(t),!1):n.fingerprint===String(e):!1}function ui(i,e){let t=String(e||"").trim();if(!i||!t)return;let n=ln(),r=n[i];r&&r.fingerprint===t||(n[i]={fingerprint:t,seenAtMs:Date.now()},cn(n),Rd(i,t))}function ci(i){if(!i)return;let e=di.get(i);if(!e||e.size===0)return;let t=Date.now(),n="",r="",a=0;for(let[s,l]of Array.from(e.entries()))l.disconnectedAtMs===0?n=l.fingerprint:t-l.disconnectedAtMs<=Pd?l.disconnectedAtMs>=a&&(a=l.disconnectedAtMs,r=l.fingerprint):e.delete(s);if(e.size===0){di.delete(i);return}let o=n||r;o&&ui(i,o)}function Dd(i){if(!i)return;let e=ln();i in e&&(delete e[i],cn(e))}function Hi(i){let e=Array.isArray(i?.warnings)?i.warnings:[];if(e.length===0)return"";let t=e.map(n=>`${n.id||n.event||n.headline||"alert"}:${n.level||"yellow"}`).sort();return`${i.highestLevel||"yellow"}|${t.join(",")}`}function Un(i="",e=""){let t=String(e||"").toLowerCase(),n=String(i||"").toLowerCase().split("/").filter(Boolean),r=n[n.length-1]||"";if((t==="#weather"||r==="weather")&&ci("weather_alerts"),t==="#cameras"&&ci("cameras"),(t==="#security-perimeter"||r==="security")&&(ci("alerts"),ci("cameras")),(r==="system"||r==="system_batteries"||r==="system_updates"||r==="system_unavailable"||i.startsWith("/config/backup"))&&ci("system_attention"),(r==="vehicles"||r.startsWith("vehicle_"))&&ci("vehicles_attention"),r.startsWith("room_")){let a=r.slice(5);a&&ci(`indoor_air:${a}`),ci("indoor_air")}}function Jo(){if(Yo||typeof window>"u")return;Yo=!0,ln();let i=()=>{Un(window.location.pathname,window.location.hash)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("hashchange",i),window.addEventListener("mj-open-popup",e=>{let t=e?.detail?.hash||"";t&&Un(window.location.pathname,t)})}var Od={none:1,yellow:2,orange:3,red:4},jd=["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"],Hd=new Set(["meteoalarm","dynamic_weather","dmi","dwd_weather_warnings","nws_alerts","weatheralerts","meteo_france","smhi","bom","environment_canada"]),ns=new Set(["","0","none","off","no","clear","cleared","expired","ok","normal","green","unavailable","unknown"]),Zo={1:"wind",2:"snow-ice",3:"thunderstorm",4:"fog",5:"high-temperature",6:"low-temperature",7:"coastal-event",8:"forest-fire",9:"avalanches",10:"rain",11:"flood",12:"rain-flood",13:"flood"},es={wind:"mdi:weather-windy","snow-ice":"mdi:weather-snowy-heavy",thunderstorm:"mdi:weather-lightning-rainy",fog:"mdi:weather-fog","high-temperature":"mdi:thermometer-alert","low-temperature":"mdi:snowflake-alert","coastal-event":"mdi:waves-arrow-up","forest-fire":"mdi:fire-alert",avalanches:"mdi:landslide",rain:"mdi:weather-pouring",flood:"mdi:waves-arrow-up","rain-flood":"mdi:weather-pouring"},ts={yellow:{fg:"#f9a825",bg:"rgba(249, 168, 37, 0.16)",border:"rgba(249, 168, 37, 0.42)",launcherColor:"amber"},orange:{fg:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",border:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",launcherColor:"orange"},red:{fg:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",border:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",launcherColor:"red"}},un="__mjWeatherLocationHandoff";function Yn(i,e={}){if(!i||typeof window>"u")return;let t=e.targetMode||"any",n=Number(e.ttlMs||5e3);window[un]={entityId:i,targetMode:t,expiresAt:Date.now()+Math.max(500,n)}}function rs(i="full",e=1500){if(typeof window>"u")return;let t=window[un];!t||t.targetMode!==i||(t.expiresAt=Math.min(t.expiresAt,Date.now()+Math.max(250,e)))}function as(i="full"){if(typeof window>"u")return null;let e=window[un];return e?Date.now()>Number(e.expiresAt||0)?(delete window[un],null):e.targetMode!=="any"&&e.targetMode!==i?null:(delete window[un],e.entityId||null):null}function Xn(i,e){let t=[],n=new Set,r=e||null;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function dn(i,e,t,n){if(!e||!i?.states?.[e]||t.has(e))return!1;let r=i.entities?.[e];if(r&&(r.hidden===!0||r.hidden_by!=null||r.disabled_by!=null))return!1;let a=Xn(i,r?.device_id);return!(a.some(s=>s.disabled_by!=null)||[...Array.isArray(r?.labels)?r.labels:[],...a.flatMap(s=>Array.isArray(s.labels)?s.labels:[])].some(s=>n.has(s)))}function Fd(i){let e=i?.user?.id;if(!e||!i?.states)return null;for(let[t,n]of Object.entries(i.states))if(t.startsWith("person.")&&n?.attributes?.user_id===e)return t;return null}function Bi(i){if(i==null)return"none";let e=String(i).trim().toLowerCase();return!e||ns.has(e)?"none":/\b(red|rød|extreme)\b/.test(e)||/^4(?:\b|;)/.test(e)?"red":/\b(orange|severe)\b/.test(e)||/^3(?:\b|;)/.test(e)?"orange":(/\b(yellow|gul|moderate|minor|advisory)\b/.test(e)||/^2(?:\b|;)/.test(e),"yellow")}function sa(i){return Od[Bi(i)]||1}function hn(i){let e=Bi(i);return ts[e]||ts.yellow}function la(i){if(i==null)return"";let e=String(i).trim().toLowerCase();if(!e)return"";let t=e.match(/^(\d{1,2})\b/);if(t){let n=Number(t[1]);if(Zo[n])return Zo[n]}return e.includes("thunder")||e.includes("lightning")||e.includes("torden")?"thunderstorm":e.includes("snow")||e.includes("sleet")||e.includes("sne")||e.includes("isglat")||e.includes("isslag")||/(?:^|[\s_-])(ice|is)(?:$|[\s_-])/.test(e)?"snow-ice":e.includes("wind")||e.includes("gale")||e.includes("storm")||e.includes("bl\xE6st")||e.includes("vind")?"wind":e.includes("fog")||e.includes("t\xE5ge")?"fog":e.includes("high-temp")||e.includes("high temp")||e.includes("heat")||e.includes("varme")||e.includes("hede")?"high-temperature":e.includes("low-temp")||e.includes("low temp")||e.includes("cold")||e.includes("frost")||e.includes("kulde")?"low-temperature":e.includes("coastal")||e.includes("surge")||e.includes("forh\xF8jet vandstand")?"coastal-event":e.includes("flood")||e.includes("oversv\xF8m")?"flood":e.includes("fire")||e.includes("brand")?"forest-fire":e.includes("avalanche")||e.includes("lavine")?"avalanches":e.includes("rain")||e.includes("regn")||e.includes("skybrud")||e.includes("nedb\xF8r")?"rain":""}function Qn(i,e="yellow"){let t=la(i);if(t&&es[t])return es[t];let n=Bi(e);return n==="red"?"mdi:alert-octagon":n==="orange"?"mdi:alert":"mdi:weather-cloudy-alert"}function Bd(i,e,t,n,r){if(!e.startsWith("binary_sensor.")&&!e.startsWith("sensor."))return!1;if(n.has(e))return!0;let a=i?.states?.[e];if(!a)return!1;let o=i.entities?.[e],s=Xn(i,o?.device_id);if([...Array.isArray(o?.labels)?o.labels:[],...s.flatMap(_=>Array.isArray(_.labels)?_.labels:[])].some(_=>String(_).toLowerCase()===r))return!1;let d=String(o?.platform||"").toLowerCase(),c=e.toLowerCase(),u=new Set(c.split(/[._-]+/).filter(Boolean));if(jd.some(_=>d===_||d.startsWith(`${_}_`)||u.has(_)))return!1;let p=a.attributes||{},h=String(p.device_class||"").toLowerCase(),m=String(o?.translation_key||"").toLowerCase(),g=Array.isArray(p.warnings)||p.awareness_level!=null||p.highest_level!=null||p.headline!=null&&(p.severity!=null||p.expires!=null||p.onset!=null),f=m.includes("warning")||m.includes("alert")||c.includes("warning")||c.includes("alert")||c.includes("varsel")||c.includes("advarsel"),b=o?.device_id||null;return b&&t.has(b)?e.startsWith("binary_sensor.")?h==="safety"||g||f:g||f:d==="meteoalarm"&&e.startsWith("binary_sensor.")?!0:Hd.has(d)?h==="safety"||g||f:!!(g||(c.includes("weather")||c.includes("vejr")||d.includes("weather"))&&f)}function zd(i,e,t={}){let n=i?.states?.[e];if(!n)return[];let r=String(n.state??"").trim(),a=r.toLowerCase();if(!r||a==="unavailable"||a==="unknown")return[];let o=e.startsWith("binary_sensor.");if(!(o?a==="on":!ns.has(a)))return[];let l=n.attributes||{},d=String(l.region_code||t.regionCode||"").trim(),c=String(l.region_name||l.areaDesc||t.regionName||"").trim(),u=t.entityId||"",p=t.name||"";if(Array.isArray(l.warnings)&&l.warnings.length>0){let v=l.warnings.filter(w=>w&&typeof w=="object").map((w,x)=>{let E=Bi(w.level||w.severity||l.highest_level),S=Number(w.level_rank)||sa(E),M=String(w.headline||w.event||l.headline||l.friendly_name||e).trim(),k=String(w.event||M).trim(),T=la(w.type||k||M),L=w.id||`${d||c||e}:${k||M}:${w.onset||x}`;return{id:String(L),entityId:e,locationEntityId:u,locationName:p,regionCode:d,regionName:c,level:E==="none"?"yellow":E,levelRank:Math.max(2,S),type:T,headline:M,event:k,description:String(w.description||"").trim(),impacts:String(w.impacts||"").trim(),instruction:String(w.instruction||"").trim(),onset:w.onset||null,expires:w.expires||null}});return v.sort((w,x)=>x.levelRank-w.levelRank),v}let h=l.awareness_level??l.highest_level??l.severity??(o?"yellow":r),m=Bi(h),g=m==="none"?"yellow":m,f=String(l.headline||l.event||l.friendly_name||e).trim(),b=String(l.event||f).trim(),_=la(l.awareness_type||b||f),y=String(l.description||(!o&&r!==f?r:"")).trim();return[{id:String(l.identifier||`${d||c||e}:${b||f}:${l.onset||l.effective||""}`),entityId:e,locationEntityId:u,locationName:p,regionCode:d,regionName:c,level:g,levelRank:Math.max(2,sa(g)),type:_,headline:f,event:b,description:y,impacts:String(l.impacts||"").trim(),instruction:String(l.instruction||"").trim(),onset:l.onset||l.effective||null,expires:l.expires||null}]}function is(i,e,t){if(i==null||i==="")return null;let n=Number(i);return!Number.isFinite(n)||n<e||n>t?null:n}function ca(i){if(typeof i!="string")return null;let e=i.trim();if(!e)return null;try{return new Intl.DateTimeFormat("en-GB",{timeZone:e}),e}catch{return null}}function Fi(i){let e=is(i?.latitude,-90,90),t=is(i?.longitude,-180,180);return e===null||t===null?{latitude:null,longitude:null}:{latitude:e,longitude:t}}function qd(i){if(!Array.isArray(i))return[];let e=[];for(let t of i)if(typeof t=="string"&&t.trim())e.push({entity:t.trim()});else if(t&&typeof t=="object"&&typeof t.entity=="string"&&t.entity.trim()){let n=[];if(typeof t.alert_entity=="string"&&t.alert_entity.trim()&&n.push(t.alert_entity.trim()),Array.isArray(t.alert_entities))for(let a of t.alert_entities)typeof a=="string"&&a.trim()&&n.push(a.trim());let r=Fi(t);e.push({entity:t.entity.trim(),name:typeof t.name=="string"&&t.name.trim()?t.name.trim():null,person:typeof t.person=="string"&&t.person.trim()?t.person.trim():null,isHome:t.is_home===!0,includeOutdoorSensors:t.include_outdoor_sensors===void 0?null:!!t.include_outdoor_sensors,latitude:r.latitude,longitude:r.longitude,timezone:ca(t.timezone||t.time_zone),alertEntities:n})}return e}function os(i,e){if(!e)return"";let t=[],n=e.trackedPersonId;if(n&&i?.states?.[n]){let o=String(i.states[n].state||"").trim();if(o&&!["not_home","unknown","unavailable"].includes(o.toLowerCase())){let s=o;o.toLowerCase()==="home"&&(s=i.states["zone.home"]?.attributes?.friendly_name||o),s&&s.toLowerCase()!==String(e.name||"").toLowerCase()&&t.push(s)}}let r=String(e.regionName||"").trim(),a=r.toLowerCase();return r&&!["outside_denmark","unknown","unavailable","none"].includes(a)&&!t.some(o=>o.toLowerCase()===a)&&a!==String(e.name||"").toLowerCase()&&t.push(r),t.join(" \xB7 ")}function Xt(i,e={}){if(!i?.states)return{locations:[],defaultLocation:null,userDynamicLocation:null,homeLocation:null,currentUserPersonId:null};let t=new Set(e?.excluded_entities||e?.exclusions?.entities||[]),n=new Set(e?.excluded_labels||e?.exclusions?.labels||[]),r=String(e?.vehicle_label||e?.vehicles?.label||"vehicle").toLowerCase(),a=e?.home_weather_entity||e?.weather?.entity||e?.entity||null,o=qd(e?.locations||e?.weather?.locations||[]),s=Fd(i),l=Object.keys(i.states).filter(k=>k.startsWith("weather.")&&dn(i,k,t,n)).sort((k,T)=>{let L=i.states[k]?.attributes?.friendly_name||k,$=i.states[T]?.attributes?.friendly_name||T;return String(L).localeCompare(String($))}),d=new Map(o.map(k=>[k.entity,k])),c=new Set(o.flatMap(k=>k.alertEntities||[])),u=[];if(o.length>0){for(let k of o)dn(i,k.entity,t,n)&&(k.person&&s&&k.person!==s||k.person&&!s||u.push(k.entity));if(s)for(let k of l){if(u.includes(k))continue;(i.states[k]?.attributes||{}).tracked_entity===s&&u.unshift(k)}}else u=[...l];let p=[];for(let k of u){let T=i.states[k];if(!T)continue;let L=T.attributes||{},$=i.entities?.[k],N=d.get(k)||null,I=String(L.tracking_mode||"").toLowerCase(),P=typeof L.tracked_entity=="string"?L.tracked_entity:null,D=N?.person||(P&&P.startsWith("person.")?P:null),R=I==="dynamic"||!!D,q=!!(R&&s&&D===s);if(!!(R&&D&&D!==s)&&!N)continue;let X=String(L.friendly_name||k).trim(),B=String(L.region_code||"").trim(),J=String(L.region_name||"").trim(),H=N?.latitude!=null&&N?.longitude!=null?{latitude:N.latitude,longitude:N.longitude}:{latitude:null,longitude:null},V=Fi(L),G=D?Fi(i.states?.[D]?.attributes):{latitude:null,longitude:null},ne=P?Fi(i.states?.[P]?.attributes):{latitude:null,longitude:null},ge=H.latitude!==null?H:V.latitude!==null?V:G.latitude!==null?G:ne,we=N?.timezone||ca(L.timezone||L.time_zone)||null;p.push({entityId:k,deviceId:$?.device_id||null,configName:N?.name||null,name:N?.name||X,friendlyName:X,isDynamic:R,isCurrentUserDynamic:q,trackedEntity:P,trackedPersonId:D,isConfiguredHome:!!N?.isHome,includeOutdoorSensors:N?N.includeOutdoorSensors:null,explicitAlertEntities:(N?.alertEntities||[]).filter(fe=>dn(i,fe,t,n)),regionCode:B,regionName:J,latitude:ge.latitude,longitude:ge.longitude,timezone:we,uvEntityId:null,alertEntityIds:[],activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1})}let h=p.find(k=>k.isConfiguredHome)||p.find(k=>a&&k.entityId===a&&!k.isDynamic)||p.find(k=>k.trackedEntity==="zone.home")||p.find(k=>!k.isDynamic&&(k.entityId.toLowerCase().includes("home")||k.entityId.toLowerCase().includes("hjem")||k.name.toLowerCase()==="home"||k.name.toLowerCase()==="hjem"))||p.find(k=>!k.isDynamic)||p[0]||null,m=Fi(i.config),g=Fi(i.states?.["zone.home"]?.attributes),f=m.latitude!==null?m:g,b=ca(i.config?.time_zone);for(let k of p)if(k.isHome=!!(h&&k.entityId===h.entityId),k.isHome&&((k.latitude===null||k.longitude===null)&&(k.latitude=f.latitude,k.longitude=f.longitude),k.timezone||(k.timezone=b)),k.includeOutdoorSensors===null){let T=k.isCurrentUserDynamic&&k.trackedPersonId&&String(i.states?.[k.trackedPersonId]?.state||"").toLowerCase()==="home";k.includeOutdoorSensors=k.isHome||!!T}o.length===0&&p.sort((k,T)=>{let L=k.isCurrentUserDynamic?0:k.isHome?1:2,$=T.isCurrentUserDynamic?0:T.isHome?1:2;return L!==$?L-$:k.name.localeCompare(T.name)});let _=new Set;for(let k of l){let T=i.entities?.[k]?.device_id;T&&_.add(T)}let y=[];for(let k of Object.keys(i.states))dn(i,k,t,n)&&Bd(i,k,_,c,r)&&y.push({entityId:k,deviceId:i.entities?.[k]?.device_id||null,isBinary:k.startsWith("binary_sensor.")});let v=new Set;for(let k of p)for(let T of k.explicitAlertEntities)k.alertEntityIds.includes(T)||k.alertEntityIds.push(T),v.add(T);let w=new Map;for(let k of p)k.deviceId&&!w.has(k.deviceId)&&w.set(k.deviceId,k);if(w.size>0&&i.entities)for(let[k,T]of Object.entries(i.entities)){if(!k.startsWith("sensor.")||!T?.device_id)continue;let L=w.get(T.device_id);if(!L||L.uvEntityId||!dn(i,k,t,n))continue;let $=i.states?.[k],N=String(T.translation_key||"").toLowerCase(),I=k.toLowerCase(),P=String($?.attributes?.unit_of_measurement||"").toLowerCase();(N==="uv_index"||I.endsWith("_uv_index")||I.includes("uv_index")||P==="uv index")&&(L.uvEntityId=k)}let x=new Map;for(let k of y)k.deviceId&&(x.has(k.deviceId)||x.set(k.deviceId,[]),x.get(k.deviceId).push(k));for(let[k,T]of x.entries()){let L=w.get(k);if(!L){if(_.has(k))for(let I of T)v.add(I.entityId);continue}let $=T.filter(I=>I.isBinary),N=$.length>0?$:T;for(let I of N)L.alertEntityIds.includes(I.entityId)||L.alertEntityIds.push(I.entityId);for(let I of T)v.add(I.entityId)}let E=y.filter(k=>!v.has(k.entityId));for(let k of E){let T=i.states[k.entityId],L=[k.entityId,T?.attributes?.friendly_name||"",T?.attributes?.areaDesc||"",T?.attributes?.region_name||""].join(" ").toLowerCase(),$=p.filter(I=>[I.name,I.regionName].map(D=>String(D||"").trim().toLowerCase()).filter(D=>D.length>=3).some(D=>L.includes(D))),N=$.length===1?$[0]:h||p[0];N&&!N.alertEntityIds.includes(k.entityId)&&N.alertEntityIds.push(k.entityId)}for(let k of p){let T=[],L=new Set;for(let $ of k.alertEntityIds){let N=zd(i,$,k);for(let I of N)L.has(I.id)||(L.add(I.id),T.push(I))}T.sort(($,N)=>N.levelRank-$.levelRank),k.activeAlerts=T,T.length>0&&(k.highestAlertLevel=T[0].level,k.highestAlertRank=T[0].levelRank)}let S=p.find(k=>k.isCurrentUserDynamic)||null,M=S||h||p[0]||null;return{locations:p,defaultLocation:M,userDynamicLocation:S,homeLocation:h,currentUserPersonId:s}}function ss(i,e={}){let{defaultLocation:t}=Xt(i,e);return t?.entityId||null}function ls(i,e={}){let{homeLocation:t,defaultLocation:n}=Xt(i,e);return t?.entityId||n?.entityId||null}function zi(i,e={}){let t=Bi(e?.home_alert_min_level||e?.weather?.home_alert_min_level||"yellow"),n=Math.max(2,sa(t)),{userDynamicLocation:r,homeLocation:a}=Xt(i,e),o=[];r&&o.push(r),a&&(!r||a.entityId!==r.entityId)&&o.push(a);let s=[],l=new Set;for(let c of o)for(let u of c.activeAlerts||[]){if(u.levelRank<n)continue;let p=u.id||`${u.regionCode||u.regionName}:${u.event||u.headline}`;l.has(p)||(l.add(p),s.push({...u,isCurrentUserLocation:c.isCurrentUserDynamic,isHomeLocation:c.isHome}))}s.sort((c,u)=>u.levelRank!==c.levelRank?u.levelRank-c.levelRank:c.isCurrentUserLocation!==u.isCurrentUserLocation?c.isCurrentUserLocation?-1:1:String(c.onset||"").localeCompare(String(u.onset||"")));let d=s[0]||null;return{warnings:s,highestLevel:d?d.level:"none",highestRank:d?d.levelRank:1,targetLocationEntityId:d?d.locationEntityId:null,targetLocationName:d&&(d.regionName||d.locationName)||""}}var da={en:{"card.name":"MJ Navigation tile","card.description":"Native tile-style navigation and summary card with semantic icon badge and chevron.","editor.title":"Title","editor.subtitle":"Subtitle","editor.icon":"Icon","editor.color":"Accent color","editor.navigation_path":"Navigation path","editor.show_chevron":"Show navigation chevron","live.all_healthy":"All systems healthy","live.all_good":"All clear","live.low_battery_one":"1 low battery","live.low_battery_many":"{count} low batteries","live.low_short":"{count} low","live.updates_one":"1 update","live.updates_many":"{count} updates","live.updates_available":"{count} available","live.unavailable_count":"{count} unavailable","live.backup_ok":"Healthy","live.backup_attention":"Attention needed","weather.clear-night":"Clear night","weather.cloudy":"Cloudy","weather.exceptional":"Exceptional","weather.fog":"Fog","weather.hail":"Hail","weather.lightning":"Lightning","weather.lightning-rainy":"Thunderstorm","weather.partlycloudy":"Partly cloudy","weather.pouring":"Heavy rain","weather.rainy":"Rainy","weather.snowy":"Snowy","weather.snowy-rainy":"Sleet","weather.sunny":"Sunny","weather.windy":"Windy","weather.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Navigationsflise","card.description":"Navigations- og statuskort i native Tile-stil med semantisk ikon-badge og pil.","editor.title":"Titel","editor.subtitle":"Undertitel","editor.icon":"Ikon","editor.color":"Accentfarve","editor.navigation_path":"Navigationssti","editor.show_chevron":"Vis navigationspil","live.all_healthy":"Alt k\xF8rer normalt","live.all_good":"Alt i orden","live.low_battery_one":"1 lavt batteri","live.low_battery_many":"{count} lave batterier","live.low_short":"{count} lave","live.updates_one":"1 opdatering","live.updates_many":"{count} opdateringer","live.updates_available":"{count} tilg\xE6ngelige","live.unavailable_count":"{count} utilg\xE6ngelige","live.backup_ok":"Sund","live.backup_attention":"Kr\xE6ver opm\xE6rksomhed","weather.clear-night":"Klar nat","weather.cloudy":"Overskyet","weather.exceptional":"Us\xE6dvanligt","weather.fog":"T\xE5ge","weather.hail":"Hagl","weather.lightning":"Lyn","weather.lightning-rainy":"Tordenvejr","weather.partlycloudy":"Delvist skyet","weather.pouring":"Skybrud","weather.rainy":"Regn","weather.snowy":"Sne","weather.snowy-rainy":"Slud","weather.sunny":"Solskin","weather.windy":"Bl\xE6sende","weather.windy-variant":"Bl\xE6sende & skyet"}},pn={neutral:{bg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09)",fg:"var(--secondary-text-color)"},primary:{bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",fg:"var(--primary-color, #03a9f4)"},green:{bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",fg:"var(--success-color, #4caf50)"},yellow:{bg:"rgba(249, 168, 37, 0.18)",fg:"#f9a825",onFg:"#1c1c1c"},amber:{bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.2)",fg:"var(--state-light-active-color, #ffc107)",onFg:"#1c1c1c"},orange:{bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",fg:"var(--warning-color, #ff9800)"},red:{bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",fg:"var(--error-color, #f44336)"},blue:{bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)",fg:"var(--info-color, #03a9f4)"},purple:{bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.18)",fg:"var(--purple-color, #ab47bc)"},teal:{bg:"rgba(38, 166, 154, 0.18)",fg:"#26a69a"}},Vd={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"};function Ud(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase().startsWith("da")?"da":"en"}function st(i,e="en",t={}){let r=(da[e]||da.en)[i]??da.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Wd(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Gd(i,e){let t=Number(e?.low_battery_threshold??20),n=e?.show_updates!==!1,r=e?.show_unavailable!==!1,a=Tt(e),o=Date.now(),s=Mt(i,e),l=new Set(e?.excluded_entities||[]),d=new Set(e?.excluded_devices||[]),c=new Set(e?.excluded_areas||[]),u=new Set(e?.excluded_labels||[]),p=0,h=0,m=0,g=0,f=null,b=null;for(let[v,w]of Object.entries(i?.states||{})){if(l.has(v))continue;let x=i.entities?.[v];if(x&&(x.hidden===!0||x.hidden_by!=null||x.disabled_by!=null))continue;let E=Wd(i,x?.device_id);if(E.some(T=>T.disabled_by!=null||d.has(T.id)))continue;let S=x?.area_id||E.find(T=>T.area_id)?.area_id||null;if(S&&c.has(S)||u.size>0&&[...Array.isArray(x?.labels)?x.labels:[],...E.flatMap(L=>Array.isArray(L.labels)?L.labels:[])].some(L=>u.has(L)))continue;let M=w?.state,k=w?.attributes?.device_class;if(r&&M==="unavailable"&&!Ct(v,x,w,E,s)){let T=At(w,a,o);T.isEligible?m+=1:T.expiresAtMs&&(g===0||T.expiresAtMs<g)&&(g=T.expiresAtMs)}if(n&&v.startsWith("update.")&&M==="on"&&(h+=1),v.startsWith("sensor.")&&k==="battery"){let T=Number(M);!Number.isNaN(T)&&T<=t&&(p+=1)}else v.startsWith("binary_sensor.")&&k==="battery"&&M==="on"&&(p+=1);v.startsWith("sensor.")&&v.includes("backup")&&(v.includes("last_successful")&&f===null?f=M:v.includes("manager_state")&&b===null&&(b=M))}let _=b==="error";return{lowBatteryCount:p,pendingUpdatesCount:h,unavailableCount:m,soonestUnavailableExpiryMs:g,hasBackupError:_,isHealthyBackup:!!(f&&f!=="unknown"&&f!=="unavailable"&&!_),backupLastState:f}}function mn(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Kd(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Yd(i){if(!i)return;if(Kd("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){let t=i;window.location.hash!==t&&(window.location.hash=t),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var ua=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this._currentAttentionKey="",this._currentAttentionFingerprint="",this._attentionSourceId=Wn(),this._onAttentionSeen=()=>{this.isConnected&&this._config?.live_metric&&this._hass&&this._render(!1)}}static getConfigForm(){return{schema:[{name:"title",required:!0,selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"icon",selector:{icon:{}}},{name:"color",selector:{select:{mode:"dropdown",options:["neutral","primary","green","yellow","amber","orange","red","blue","purple","teal"]}}}]},{name:"navigation_path",selector:{text:{}}},{name:"show_chevron",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return st(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"Devices",subtitle:"View all devices",icon:"mdi:devices",color:"primary",navigation_path:"system_devices",show_chevron:!0}}setConfig(e){this._config={title:"",subtitle:"",icon:"mdi:chevron-right",color:"neutral",navigation_path:"",show_chevron:!0,show_badge:!1,badge_color:"",badge_icon:"",badge_count:0,live_metric:"",low_battery_threshold:20,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._render(!0)}connectedCallback(){window.addEventListener(Si,this._onAttentionSeen),this._config?.live_metric&&this._hass&&this._render(!0)}disconnectedCallback(){Gn(this._attentionSourceId),window.removeEventListener(Si,this._onAttentionSeen),this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass&&this._render(!1)},t)}set hass(e){if(this._hass=e,!(!this._config?.live_metric||!this.isConnected)){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}_resolvePresentation(){let e=this._config.subtitle||"",t=this._config.icon||"mdi:chevron-right",n=this._config.color||"neutral",r=!!this._config.show_badge,a=this._config.badge_color||"",o=this._config.badge_icon||"",s=Math.max(0,Number(this._config.badge_count||0)),l=this._config.live_metric,d=0,c="",u="";if(l&&this._hass){let h=Ud(this._config,this._hass),m=l==="weather"?null:Gd(this._hass,this._config);if(m&&(l==="system_summary"||l==="unavailable")&&(d=m.soonestUnavailableExpiryMs||0),l==="system_summary"){let g=[];m.lowBatteryCount>0&&g.push(m.lowBatteryCount===1?st("live.low_battery_one",h):st("live.low_battery_many",h,{count:m.lowBatteryCount})),m.pendingUpdatesCount>0&&g.push(m.pendingUpdatesCount===1?st("live.updates_one",h):st("live.updates_many",h,{count:m.pendingUpdatesCount})),m.unavailableCount>0&&g.push(st("live.unavailable_count",h,{count:m.unavailableCount}));let f=m.lowBatteryCount+m.pendingUpdatesCount+m.unavailableCount+(m.hasBackupError?1:0);f>0?(e=g.length>0?g.slice(0,2).join(" \xB7 "):st("live.backup_attention",h),n=m.lowBatteryCount>0||m.hasBackupError?"red":"orange",r=!0,a=n,s=f,m.lowBatteryCount>0||m.hasBackupError||m.unavailableCount>0?(c="system_attention",u=`bat:${m.lowBatteryCount}|unavail:${m.unavailableCount}|bak:${m.hasBackupError?1:0}`,Ye(c,u,this._attentionSourceId)):Ye("system_attention","",this._attentionSourceId)):(e=st("live.all_healthy",h),n="green",r=!1,a="",s=0,Ye("system_attention","",this._attentionSourceId))}else if(l==="low_batteries")m.lowBatteryCount>0?(e=st("live.low_short",h,{count:m.lowBatteryCount}),t="mdi:battery-alert",n="red",r=!0,a="red",s=m.lowBatteryCount):(e=st("live.all_good",h),t="mdi:battery-check-outline",n="green",r=!1,a="",s=0);else if(l==="pending_updates")m.pendingUpdatesCount>0?(e=st("live.updates_available",h,{count:m.pendingUpdatesCount}),t="mdi:update",n="blue",r=!0,a="blue",s=m.pendingUpdatesCount):(e=st("live.all_good",h),t="mdi:update",n="green",r=!1,a="",s=0);else if(l==="unavailable")m.unavailableCount>0?(e=st("live.unavailable_count",h,{count:m.unavailableCount}),t="mdi:cloud-off-outline",n="orange",r=!0,a="orange",s=m.unavailableCount):(e=st("live.all_good",h),t="mdi:check-circle-outline",n="green",r=!1,a="",s=0);else if(l==="weather"){let g={home_weather_entity:this._config.home_weather_entity||null,locations:this._config.locations||[],home_alert_min_level:this._config.home_alert_min_level||"yellow",excluded_entities:this._config.excluded_entities||[],excluded_labels:this._config.excluded_labels||[],vehicle_label:this._config.vehicle_label||"vehicle"},b=Xt(this._hass,g).defaultLocation?.entityId||(this._config.weather_entity&&this._hass.states?.[this._config.weather_entity]?this._config.weather_entity:Object.keys(this._hass.states||{}).find(y=>y.startsWith("weather.")))||null,_=b?this._hass.states[b]:null;if(_){let y=String(_.state||""),v=st(`weather.${y}`,h),w=_.attributes?.temperature,x=_.attributes?.temperature_unit||"\xB0C",E=w!=null&&!Number.isNaN(Number(w))?`${Number(w).toFixed(1)} ${x}`:"";e=[v,E].filter(Boolean).join(" \xB7 "),t=Vd[y]||"mdi:weather-partly-cloudy",n=y==="sunny"?"amber":y==="clear-night"?"purple":"blue";let S=zi(this._hass,g);if(S.warnings.length>0){let M=S.highestLevel||"yellow";r=!0,a=M==="red"?"red":M==="orange"?"orange":"yellow",o="mdi:exclamation",s=0,c="weather_alerts",u=Hi(S),Ye(c,u,this._attentionSourceId)}else r=!1,a="",o="",s=0,Ye("weather_alerts","",this._attentionSourceId)}}else if(l==="backup")if(m.isHealthyBackup){if(e=st("live.backup_ok",h),m.backupLastState){let g=new Date(m.backupLastState);if(!Number.isNaN(g.getTime())){let f=String(g.getHours()).padStart(2,"0"),b=String(g.getMinutes()).padStart(2,"0");e=`${e} \xB7 ${f}:${b}`}}t="mdi:cloud-check-outline",n="green",r=!1,a="",s=0}else e=st("live.backup_attention",h),t="mdi:cloud-alert-outline",n="orange",r=!0,a="red",s=0}let p=!!(c&&u&&!Kn(c,u));return this._currentAttentionKey=c,this._currentAttentionFingerprint=u,this._syncUnavailableExpiryTimer(d),{subtitle:e,icon:t,color:n,showBadge:r,badgeColor:a,badgeIcon:o,badgeCount:s,hasUnseenAttention:p}}getCardSize(){return 1}getGridOptions(){return{columns:6,rows:1,min_columns:6,min_rows:1}}_render(e=!1){if(!this.shadowRoot)return;let{subtitle:t,icon:n,color:r,showBadge:a,badgeColor:o,badgeIcon:s,badgeCount:l,hasUnseenAttention:d}=this._resolvePresentation(),c=[this._config.title,t,n,r,a?1:0,o,s,l,d?1:0,this._config.navigation_path,this._config.show_chevron!==!1?1:0].join("|");if(!e&&c===this._lastSignature)return;this._lastSignature=c;let u=pn[r]||pn.neutral,p=!!this._config.navigation_path,h=a||l>0||!!s,m=pn[o]||pn[r]||pn.orange,g=m.onFg||"#ffffff",f=h?s?`<span class="icon-badge icon" style="background: ${m.fg}; color: ${g};"><ha-icon icon="${mn(s)}"></ha-icon></span>`:l>0?`<span class="icon-badge count" style="background: ${m.fg}; color: ${g};">${l>99?"99+":l}</span>`:`<span class="icon-badge dot" style="background: ${m.fg};"></span>`:"",b=t?`<div class="tile-subtitle">${mn(t)}</div>`:"",_=p&&this._config.show_chevron!==!1?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"";if(this.shadowRoot.innerHTML=`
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
        aria-label="${mn(this._config.title)}"
      >
        <div class="icon-circle ${d?"has-attention":""}">
          <ha-icon icon="${mn(n)}"></ha-icon>
          ${f}
        </div>
        <div class="tile-body">
          <div class="tile-title">${mn(this._config.title)}</div>
          ${b}
        </div>
        ${_}
      </ha-card>
    `,p){let y=this.shadowRoot.querySelector("ha-card"),v=()=>{this._currentAttentionKey&&this._currentAttentionFingerprint&&ui(this._currentAttentionKey,this._currentAttentionFingerprint),Yd(this._config.navigation_path)};y?.addEventListener("click",v),y?.addEventListener("keydown",w=>{(w.key==="Enter"||w.key===" ")&&(w.preventDefault(),v())})}}};customElements.get("mj-nav-tile-card")||customElements.define("mj-nav-tile-card",ua);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-nav-tile-card")||window.customCards.push({type:"mj-nav-tile-card",name:"MJ Navigation tile",description:"Native tile-style navigation and summary card with semantic icon badge and chevron.",preview:!0});var ha={en:{"card.name":"MJ Navbar card","card.description":"Responsive docked bottom bar and desktop side rail with live attention badges.","editor.base_path":"Dashboard base path","editor.desktop_position":"Desktop position","editor.desktop_min_width":"Desktop breakpoint (px)","editor.mobile_mode":"Mobile style","editor.mobile_show_labels":"Show labels on mobile","editor.show_media_player":"Show floating Now Playing bar","media.pause":"Pause","media.play":"Play","media.turn_off":"Turn off","media.paused_state":"Paused","media.buffering_state":"Loading...","media.next":"Next track","media.volume":"Volume","media.mute":"Toggle mute","media.switch_player":"Switch active player","media.close_volume":"Close volume controls","media.minimize":"Minimize player","media.expand":"Show Now Playing bar","media.group":"Speaker group","media.group_close":"Close speaker group","media.group_leader":"Main","media.group_error":"Could not update speaker group for {name}.","editor.position_left":"Left rail","editor.position_right":"Right rail","editor.position_bottom":"Bottom bar","editor.mode_docked":"Docked full-width","editor.mode_floating":"Floating pill"},da:{"card.name":"MJ Navigationsbar","card.description":"Responsiv bundbar p\xE5 mobil og sidebj\xE6lke p\xE5 desktop med live statusprik.","editor.base_path":"Dashboard basissti","editor.desktop_position":"Desktop-placering","editor.desktop_min_width":"Desktop-skillepunkt (px)","editor.mobile_mode":"Mobil-stil","editor.mobile_show_labels":"Vis tekst p\xE5 mobil","editor.show_media_player":"Vis sv\xE6vende Afspiller nu-bar","media.pause":"Pause","media.play":"Afspil","media.turn_off":"Sluk","media.paused_state":"Sat p\xE5 pause","media.buffering_state":"Indl\xE6ser...","media.next":"N\xE6ste nummer","media.volume":"Lydstyrke","media.mute":"Sl\xE5 lyd til eller fra","media.switch_player":"Skift aktiv afspiller","media.close_volume":"Luk lydstyrkekontrol","media.minimize":"Minim\xE9r afspiller","media.expand":"Vis Afspiller nu-bar","media.group":"H\xF8jttalergruppe","media.group_close":"Luk h\xF8jttalergruppe","media.group_leader":"Hoved","media.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","editor.position_left":"Venstre sidebj\xE6lke","editor.position_right":"H\xF8jre sidebj\xE6lke","editor.position_bottom":"Bundbar","editor.mode_docked":"Fuld bredde i bund","editor.mode_floating":"Sv\xE6vende pille"}},Xd=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--mdc-theme-surface","--rgb-card-background-color","--primary-color","--rgb-primary-color","--primary-text-color","--secondary-text-color","--divider-color","--ha-card-border-color","--warning-color","--error-color","--app-header-background-color"];function Qd(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function nt(i,e="en",t={}){let r=(ha[e]||ha.en)[i]??ha.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function ve(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function it(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function pa(){try{return document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")||null}catch{return null}}function Jd(i){try{let e=i?.getRootNode?.(),t=0;for(;e&&t<12;){let n=e.host;if(!n)break;if(n.tagName==="HUI-SECTIONS-VIEW")return n.shadowRoot?.querySelector(".wrapper, .container")||n;e=n.getRootNode?.(),t+=1}}catch{}return null}function Zd(){try{window.scrollTo({top:0,behavior:"smooth"});let t=pa()?.shadowRoot?.querySelector("hui-root")?.shadowRoot?.querySelector("#view");t&&typeof t.scrollTo=="function"&&t.scrollTo({top:0,behavior:"smooth"})}catch{}}function ba(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function eu(i,e){if(!i?.states)return{hasAttention:!1,soonestUnavailableExpiryMs:0};let t=Number(e.low_battery_threshold??20),n=e.show_updates!==!1,r=e.show_unavailable!==!1,a=Tt(e),o=Date.now(),s=Mt(i,e),l=new Set(e.excluded_entities||[]),d=new Set(e.excluded_devices||[]),c=new Set(e.excluded_areas||[]),u=new Set(e.excluded_labels||[]),p=i.entities||{},h=i.devices||{},m=0;for(let[g,f]of Object.entries(i.states)){if(l.has(g))continue;let b=p[g];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let _=ba(h,b?.device_id);if(_.some(x=>x.disabled_by!=null||d.has(x.id)))continue;let y=b?.area_id||_.find(x=>x.area_id)?.area_id||null;if(y&&c.has(y)||u.size>0&&[...Array.isArray(b?.labels)?b.labels:[],..._.flatMap(E=>Array.isArray(E.labels)?E.labels:[])].some(E=>u.has(E)))continue;let v=f?.state,w=f?.attributes?.device_class;if(n&&g.startsWith("update.")&&v==="on")return{hasAttention:!0,soonestUnavailableExpiryMs:0};if(g.startsWith("sensor.")&&w==="battery"){let x=Number(v);if(!Number.isNaN(x)&&x<=t)return{hasAttention:!0,soonestUnavailableExpiryMs:0}}if(g.startsWith("binary_sensor.")&&w==="battery"&&v==="on")return{hasAttention:!0,soonestUnavailableExpiryMs:0};if(r&&v==="unavailable"&&!Ct(g,b,f,_,s)){let x=At(f,a,o);if(x.isEligible)return{hasAttention:!0,soonestUnavailableExpiryMs:0};x.expiresAtMs&&(m===0||x.expiresAtMs<m)&&(m=x.expiresAtMs)}if(g.startsWith("sensor.")&&g.includes("backup")&&g.includes("manager_state")&&v==="error")return{hasAttention:!0,soonestUnavailableExpiryMs:0}}return{hasAttention:!1,soonestUnavailableExpiryMs:m}}var tu=1,ma=4,ga=8,iu=32,nu=256,ru=4096,au=16384,ds=524288,Jn=new Set;function ou(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,d=p=>{let h=i.getBoundingClientRect(),m=h.width>0?Math.max(0,Math.min(1,(p-(h.left+9))/Math.max(1,h.width-18))):0;return Math.round(t+m*(n-t))},c=p=>{let h=Math.max(t,Math.min(n,Number(p))),m=n>t?(h-t)/(n-t):0,g=m*100;return i.style.setProperty("--slider-pct",`${g.toFixed(1)}%`),i.style.setProperty("--slider-ratio",m.toFixed(4)),i.setAttribute("aria-valuenow",String(h)),i.setAttribute("data-value",String(h)),h};i.addEventListener("pointerdown",p=>{if(!(r||p.button>0))if(p.stopPropagation(),o=p.pointerId,s=p.clientX,l=p.clientY,p.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.();let h=c(d(p.clientX));e.onInput?.(h)}else a="pending"}),i.addEventListener("pointermove",p=>{if(p.pointerId!==o||a==="idle"||a==="cancelled")return;let h=p.clientX-s,m=p.clientY-l;if(a==="pending"){if(Math.abs(m)>=8&&Math.abs(m)>Math.abs(h)){a="cancelled";return}if(Math.abs(h)>=8&&Math.abs(h)>=Math.abs(m)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){p.stopPropagation();let g=c(d(p.clientX));e.onInput?.(g)}});let u=(p,h)=>{if(p.pointerId!==o)return;let m=a;if(a="idle",o=null,i.classList.remove("dragging"),m==="dragging"){if(!h){let g=c(d(p.clientX));e.onCommit?.(g)}e.onDragEnd?.()}else if(m==="pending"&&!h){let g=c(d(p.clientX));e.onInput?.(g),e.onCommit?.(g)}};i.addEventListener("pointerup",p=>u(p,!1)),i.addEventListener("pointercancel",p=>u(p,!0)),i.addEventListener("click",p=>p.stopPropagation()),i.addEventListener("keydown",p=>{if(r)return;let h=Number(i.getAttribute("data-value")??t),m=Math.max(1,Math.round((n-t)/20));if(p.key==="ArrowRight"||p.key==="ArrowUp"){p.preventDefault();let g=c(h+m);e.onInput?.(g),e.onCommit?.(g)}else if(p.key==="ArrowLeft"||p.key==="ArrowDown"){p.preventDefault();let g=c(h-m);e.onInput?.(g),e.onCommit?.(g)}})}function su(i,e){if(e)try{(i?.isConnected?i:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}catch{}}function us(i,e){let t=i?.entities||{},n=i?.devices||{},r=i?.states||{},a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),l=new Set(e?.excluded_labels||[]),d=String(e?.vehicle_label||"vehicle").trim().toLowerCase(),c=new Set(e?.vehicle_device_ids||[]),u=new Set((e?.vehicle_device_names||[]).map(m=>String(m).trim().toLowerCase()).filter(Boolean)),p=e?.media_require_area===!0,h=new Set;for(let[m,g]of Object.entries(r)){if(!m.startsWith("device_tracker."))continue;let f=g?.attributes||{};if(!(f.source_type==="gps"||typeof f.latitude=="number"&&typeof f.longitude=="number"))continue;let _=t[m]?.device_id;_&&h.add(_)}return{entities:t,devices:n,excludedEntities:a,excludedDevices:o,excludedAreas:s,excludedLabels:l,vehicleLabel:d,vehicleDeviceIds:c,vehicleDeviceNames:u,gpsDeviceIds:h,requireArea:p}}function hs(i,e){let{entities:t,devices:n,excludedEntities:r,excludedDevices:a,excludedAreas:o,excludedLabels:s,vehicleLabel:l,vehicleDeviceIds:d,vehicleDeviceNames:c,gpsDeviceIds:u,requireArea:p}=e;if(r.has(i))return!0;let h=t[i];if(h&&(h.hidden===!0||h.hidden_by!=null||h.disabled_by!=null))return!0;let m=h?.device_id||"",g=ba(n,m);if(g.some(y=>y.disabled_by!=null)||m&&(a.has(m)||d.has(m)||g.some(y=>a.has(y.id)||d.has(y.id)))||g.length>0&&c.size>0&&g.some(v=>{let w=String(v.name||"").trim().toLowerCase(),x=String(v.name_by_user||"").trim().toLowerCase();return w&&c.has(w)||x&&c.has(x)}))return!0;let f=g.find(y=>y.area_id)?.area_id||"",b=h?.area_id||f;if(b&&o.has(b)||p&&!b||m&&(u.has(m)||g.some(y=>u.has(y.id)))&&!b)return!0;let _=[...Array.isArray(h?.labels)?h.labels:[],...g.flatMap(y=>Array.isArray(y.labels)?y.labels:[])];for(let y of _){if(s.has(y))return!0;let v=String(y||"").trim().toLowerCase();if(l&&(v===l||v.includes("vehicle")))return!0}return!1}function lu(i,e,t){if(!i?.states||!t)return[];let n=us(i,e),r=n.entities,a=[];for(let[o,s]of Object.entries(i.states)){if(!o.startsWith("media_player.")||s?.state==="unavailable"||hs(o,n)||r[o]?.platform!==t)continue;let d=s.attributes||{},c=Number(d.supported_features||0);if(!(c&ds))continue;let u=typeof d.volume_level=="number"?d.volume_level:null;a.push({entityId:o,friendlyName:d.friendly_name||o,supportsVolume:(c&ma)!==0,supportsMute:(c&ga)!==0,volumePercent:u!==null?Math.round(Math.max(0,Math.min(1,u))*100):50,isMuted:d.is_volume_muted===!0,state:s.state})}return a.sort((o,s)=>o.friendlyName.localeCompare(s.friendlyName))}function cs(i){if(!i||!(i.mediaDuration>0))return null;let e=i.isPlaying!==!1&&i.mediaPositionUpdatedAt?Math.max(0,(Date.now()-i.mediaPositionUpdatedAt)/1e3):0,t=Math.min(i.mediaDuration,Math.max(0,i.mediaPosition+e));return Math.max(0,Math.min(100,t/i.mediaDuration*100))}function cu(i,e){if(!i?.states||e.show_media_player===!1)return[];let t=us(i,e),n=t.entities,r=t.devices,a=[],o=new Map,s=Date.now();for(let[m,g]of Object.entries(i.states)){if(!m.startsWith("media_player.")||hs(m,t))continue;let f=g?.attributes||{},b=n[m],_=ba(r,b?.device_id),y=b?.area_id||_.find(Te=>Te.area_id)?.area_id||"",v=g?.state;f.device_class==="tv"&&y&&(o.has(y)||o.set(y,[]),o.get(y).push(String(v||"")));let w=f.device_class==="tv",x=v==="playing",E=v==="buffering",S=v==="paused",M=v==="idle",k=w&&v==="on";if(!x&&!E&&!S&&!M&&!k){Vt(m);continue}let T=tn(m),L=f.media_title||f.app_name||w&&f.source||"",$=!!String(L||"").trim(),N=L||((S||M)&&T?T.mediaTitle:""),I=w?vt(i,m,N):null,P=I?.name||N,D=f.app_name||"",R=f.media_artist||f.media_series_title||"",q=Number(f.media_duration||0),Y=!w&&Nn({isTv:w,source:f.source||"",mediaTitle:P,appName:D,mediaArtist:R,mediaDuration:q});Y&&(Vt(m),Rn(m,s));let X=S,B=0;if(S||M){let Te=Dn({entityId:m,stateObject:g,isTv:w,isIdleState:M,isTvPassthrough:Y,mediaTitle:P,mediaArtist:R,mediaDuration:q,nowMs:s});if(!Te.isActive)continue;X=!0,B=Te.pausedExpiresAt}let J=b?.platform||"",H=f.friendly_name||m,V=R||(X&&T?T.mediaArtist:""),G=f.entity_picture_local||f.entity_picture||w&&I?.pictureUrl||""||(X&&T?T.pictureUrl:""),ne=String(G||"").trim(),ge=ne&&ne.toLowerCase()!=="none"&&!Jn.has(ne)?ne:"",we=w&&(/\bhdmi\b/i.test(String(P))||/\bhdmi\b/i.test(String(f.source||""))),fe=Number(f.supported_features||0),Se=Number(f.media_position||0),Ae=f.media_position_updated_at?Date.parse(f.media_position_updated_at):0,F=typeof f.volume_level=="number"?f.volume_level:null,me=F!==null?Math.round(Math.max(0,Math.min(1,F))*100):50,ke=f.is_volume_muted===!0,Ee=(fe&tu)!==0,C=(fe&au)!==0,O=(fe&ru)!==0,te=(fe&nu)!==0,he=(fe&ds)!==0,Z=Array.isArray(f.group_members)?f.group_members.filter(Te=>typeof Te=="string"):[],oe=k&&te,U=oe?"turn_off":Ee?"media_pause":O?"media_stop":"media_play_pause",ee=C?"media_play":"media_play_pause",se=oe?"mdi:power":!Ee&&O?"mdi:stop":"mdi:pause",xe=(x?6:E?5:k?2:0)+(w?0:4)+(V?3:0)+(q>0?2:0)+(ge?2:0)+(P&&!we?2:0)-(we?3:0);a.push({entityId:m,areaId:y,platform:J,isTv:w,isTvOn:k,isTvPassthrough:Y,usePowerPrimary:oe,appName:D,playerState:v,isPlaying:x,isPaused:X,isIdleState:M,hasOwnMediaTitle:$,pausedExpiresAt:B,isBuffering:E,friendlyName:H,mediaTitle:P,mediaArtist:V,source:f.source||"",pictureUrl:ge,icon:f.icon||I?.icon||(w?"mdi:television-play":"mdi:music-note"),supportsNext:!k&&!we&&(fe&iu)!==0,supportsVolume:(fe&ma)!==0,supportsMute:(fe&ga)!==0,supportsGrouping:he,groupMembers:Z,volumePercent:me,isMuted:ke,pauseService:U,playService:ee,pauseIcon:se,mediaDuration:Number.isFinite(q)&&q>0?q:0,mediaPosition:Number.isFinite(Se)&&Se>=0?Se:0,mediaPositionUpdatedAt:Number.isFinite(Ae)?Ae:0,score:xe})}let l=new Map(a.map(m=>[m.entityId,m])),d=new Set;for(let m of a)if(m.groupMembers.length>1){let g=m.groupMembers[0];if(g&&l.has(g))for(let f of m.groupMembers)f!==g&&d.add(f)}let c=new Map;for(let m of a)m.isTv&&m.areaId&&!d.has(m.entityId)&&(c.has(m.areaId)||c.set(m.areaId,m));let u=new Map;for(let m of a){if(d.has(m.entityId)||m.isTv||!m.areaId||!m.isTvPassthrough)continue;let g=c.get(m.areaId);if(g){d.add(m.entityId),u.has(g.entityId)||u.set(g.entityId,m);continue}let f=o.get(m.areaId);Array.isArray(f)&&f.length>0&&d.add(m.entityId)}Pn(a,d);for(let m of a)d.has(m.entityId)||On(m,s);let p=new Map,h=[];for(let m of a){if(d.has(m.entityId))continue;let g=u.get(m.entityId)||null,f=!m.supportsGrouping&&g?.supportsGrouping?g:m,b=g?.supportsVolume?g:m,_=f.groupMembers||[],y=Math.max(1,_.length),v=y>1?`${m.friendlyName} +${y-1}`:m.friendlyName,w=[];if(_.length>1)for(let L of _){let $=i.states?.[L];if(!$)continue;let N=$.attributes||{},I=Number(N.supported_features||0);if(!(I&ma))continue;let P=typeof N.volume_level=="number"?N.volume_level:null;P!==null&&w.push({entityId:L,volumePercent:Math.round(Math.max(0,Math.min(1,P))*100),isMuted:N.is_volume_muted===!0,supportsMute:(I&ga)!==0})}let x=w.length>1,E=x?Math.round(w.reduce((L,$)=>L+$.volumePercent,0)/w.length):b.volumePercent,S=x?w.every(L=>L.isMuted):b.isMuted,M=x||b.supportsVolume,k=x?w.some(L=>L.supportsMute):b.supportsMute,T=[];f.supportsGrouping&&f.platform&&(p.has(f.platform)||p.set(f.platform,lu(i,e,f.platform)),T=p.get(f.platform)||[]),h.push({...m,volumeEntityId:b.entityId,volumeDisplayName:v,groupVolumeTargets:w,supportsVolume:M,supportsMute:k,volumePercent:E,isMuted:S,supportsGrouping:f.supportsGrouping,groupMembers:_,title:m.mediaTitle||v,subtitle:m.mediaTitle?[m.mediaArtist,v].filter(Boolean).join(" \xB7 "):m.source||(y>1?v:""),groupedMembersCount:y,groupLeaderId:_.length>0?_[0]:f.entityId,groupPeers:T,canGroup:f.supportsGrouping&&T.length>1})}return h.sort((m,g)=>g.score-m.score||m.friendlyName.localeCompare(g.friendlyName))}function du(i,e,t){let n=String(e||"").replace(/\/+$/,"")||"/",r=String(i.url||"").replace(/\/+$/,"");if(r&&n===r||i.match_root&&t&&n===t.replace(/\/+$/,""))return!0;if(Array.isArray(i.match_prefixes)){for(let a of i.match_prefixes)if(a&&n.includes(a))return!0}return!1}var fa="mj_navbar_media_minimized_v1";function uu(){try{return window.localStorage?.getItem(fa)==="1"}catch{return!1}}function hu(i){try{i?window.localStorage?.setItem(fa,"1"):window.localStorage?.removeItem(fa)}catch{}}function pu(i){if(!i?.states||typeof i.states!="object")return!1;for(let e in i.states)return!0;return!1}var ki={portalEl:null,shadowRoot:null,styleEl:null,exitLayerEl:null,mainLayerEl:null,stylesInstalled:!1,activeHosts:new Set,currentHost:null,lastHass:null,hasRenderedWithHass:!1,resizeObserver:null,themeMutationObserver:null,colorSchemeMediaQuery:null,observedPanel:null,listenersInstalled:!1,lastRenderSignature:"",lastThemeKey:"",panelRect:{left:0,width:window.innerWidth},selectedMediaEntityId:null,mediaMinimized:uu(),volumeOpen:!1,groupOpen:!1,isDraggingVolume:!1,isSwipingMedia:!1,pendingDeferredRender:!1,activeSwipeCleanup:null,pendingGroupPeers:new Map,lastSwipeDirection:null,lastMediaTransition:null,hadActiveMedia:!1,wasOnMediaRoute:!1,wasMediaPillVisible:!1,wasMediaFabVisible:!1,wasGroupDrawerOpen:!1,lastRenderedPathname:"",lastLayoutClearanceArgs:null,appearAnimUntil:0,appearAnimTimer:null,swipeAnimTimer:null,pausedExpiryTimer:null,pausedExpiryTargetAt:0,unavailableExpiryTimer:null,unavailableExpiryTargetAt:0,unmountHideTimer:null,volumeAutoCloseTimer:null,volumeCommitTimer:null,mediaHoldTimer:null,progressInterval:null,activeProgressMeta:null,setMediaMinimized(i){let e=!!i;this.mediaMinimized!==e&&(this.mediaMinimized=e,hu(e))},spawnExitAnimation(i,e,t=[],n=240){if(!i||!this.exitLayerEl)return;let r=i.cloneNode(!0);r.removeAttribute("id"),r.querySelectorAll("[id]").forEach(s=>s.removeAttribute("id")),Array.isArray(t)&&t.length>0&&r.classList.remove(...t),r.classList.add(e),r.setAttribute("aria-hidden","true"),r.style.pointerEvents="none",this.exitLayerEl.appendChild(r);let a=!1,o=()=>{a||(a=!0,r.remove())};r.addEventListener("animationend",o,{once:!0}),window.setTimeout(o,n+70)},clearExitLayer(i=null){if(this.exitLayerEl){if(i){this.exitLayerEl.querySelectorAll(i).forEach(e=>e.remove());return}this.exitLayerEl.replaceChildren()}},clearMediaTimers(){if(this.appearAnimTimer!==null&&(window.clearTimeout(this.appearAnimTimer),this.appearAnimTimer=null),this.appearAnimUntil=0,this.swipeAnimTimer!==null&&(window.clearTimeout(this.swipeAnimTimer),this.swipeAnimTimer=null),this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0,this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=0,this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),typeof this.activeSwipeCleanup=="function"){let i=this.activeSwipeCleanup;this.activeSwipeCleanup=null,i()}this.isSwipingMedia=!1,this.pendingDeferredRender=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null),this.activeProgressMeta=null},scheduleVolumeAutoClose(){this.volumeAutoCloseTimer!==null&&window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=window.setTimeout(()=>{this.volumeAutoCloseTimer=null,this.volumeOpen&&!this.isDraggingVolume&&(this.volumeOpen=!1,this.render(!0))},6e3)},syncUnavailableExpiryTimer(i){if(!i||i<=0){this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=0;return}if(this.unavailableExpiryTimer!==null&&this.unavailableExpiryTargetAt===i)return;this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=i;let e=Math.min(2147483e3,Math.max(250,i-Date.now()+150));this.unavailableExpiryTimer=window.setTimeout(()=>{this.unavailableExpiryTimer=null,this.unavailableExpiryTargetAt=0,this.render(!0)},e)},syncPausedExpiryTimer(i){let e=jn(i);if(e===0){this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0;return}if(this.pausedExpiryTimer!==null&&this.pausedExpiryTargetAt===e)return;this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this.pausedExpiryTimer=window.setTimeout(()=>{this.pausedExpiryTimer=null,this.pausedExpiryTargetAt=0,this.render(!0)},t)},syncProgressTicker(i){if(i&&i.isPlaying&&i.mediaDuration>0&&!this.volumeOpen&&!this.mediaMinimized){this.activeProgressMeta={mediaDuration:i.mediaDuration,mediaPosition:i.mediaPosition,mediaPositionUpdatedAt:i.mediaPositionUpdatedAt},this.progressInterval===null&&(this.progressInterval=window.setInterval(()=>{if(!this.activeProgressMeta||!this.shadowRoot)return;let e=this.shadowRoot.getElementById("media-progress-fill");if(!e)return;let t=cs(this.activeProgressMeta);t!==null&&(e.style.width=`${t.toFixed(1)}%`)},2e3));return}this.activeProgressMeta=null,this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null)},dismissGroupDrawerInPlace(){if(!this.groupOpen)return;this.groupOpen=!1,this.wasGroupDrawerOpen=!1;let i=this.shadowRoot?.getElementById("media-group-drawer");i&&(this.spawnExitAnimation(i,"drawer-pop-out",["drawer-pop-in"],175),i.remove());let e=this.shadowRoot?.getElementById("media-group-btn");e&&!e.querySelector(".btn-mini-badge")&&e.classList.remove("media-btn-active"),this.lastRenderSignature=""},ensurePortal(){if(this.portalEl||(this.portalEl=document.createElement("div"),this.portalEl.id="mj-navbar-portal",this.portalEl.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:5;",this.shadowRoot=this.portalEl.attachShadow({mode:"open"}),this.shadowRoot.innerHTML=`
        <style id="mj-navbar-styles"></style>
        <div id="mj-navbar-exit-layer"></div>
        <div id="mj-navbar-main-layer"></div>
      `,this.styleEl=this.shadowRoot.getElementById("mj-navbar-styles"),this.exitLayerEl=this.shadowRoot.getElementById("mj-navbar-exit-layer"),this.mainLayerEl=this.shadowRoot.getElementById("mj-navbar-main-layer"),this.stylesInstalled=!1,document.body.appendChild(this.portalEl)),!this.listenersInstalled){this.listenersInstalled=!0;let i=()=>{this.measurePanelBounds(),this.render(!1)},e=()=>{window.requestAnimationFrame(()=>{this.lastThemeKey="",this.currentHost&&(this.syncThemeVars(this.currentHost),this.render(!1))})},t=a=>{a.key==="Escape"&&(this.groupOpen?(this.groupOpen=!1,this.render(!0)):this.volumeOpen&&(this.volumeOpen=!1,this.isDraggingVolume=!1,this.render(!0)))},n=a=>{if(!this.groupOpen||this.isDraggingVolume)return;let o=typeof a.composedPath=="function"?a.composedPath():[],s=this.shadowRoot?.getElementById("media-group-drawer"),l=this.shadowRoot?.getElementById("media-pill");s&&o.includes(s)||l&&o.includes(l)||this.dismissGroupDrawerInPlace()},r=()=>{!document.hidden&&this.currentHost&&this.render(!1)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("resize",i),window.addEventListener("keydown",t),window.addEventListener("focus",r),document.addEventListener("visibilitychange",r),window.addEventListener("pointerdown",n,{capture:!0,passive:!0}),typeof window.matchMedia=="function"&&(this.colorSchemeMediaQuery=window.matchMedia("(prefers-color-scheme: dark)"),this.colorSchemeMediaQuery?.addEventListener?.("change",e)),this._onThemeEnvironmentChange=e}!this.themeMutationObserver&&typeof MutationObserver=="function"&&document.documentElement&&(this.themeMutationObserver=new MutationObserver(this._onThemeEnvironmentChange||(()=>{})),this.themeMutationObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]})),this.observePanel()},observePanel(){let i=pa();i&&i!==this.observedPanel&&(this.resizeObserver&&this.resizeObserver.disconnect(),this.observedPanel=i,typeof ResizeObserver=="function"&&(this.resizeObserver=new ResizeObserver(()=>{this.measurePanelBounds(),this.render(!1)}),this.resizeObserver.observe(i))),this.measurePanelBounds()},measurePanelBounds(){let i=pa();if(i){let e=i.getBoundingClientRect();if(e.width>0){this.panelRect={left:Math.max(0,Math.round(e.left)),width:Math.round(e.width)};return}}this.panelRect={left:0,width:window.innerWidth}},registerHost(i){this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),i?._hass&&(this.lastHass=i._hass),this.activeHosts.add(i),this.currentHost=i,this.ensurePortal(),this.syncThemeVars(i),this.render(!1)},unregisterHost(i){if(this.activeHosts.delete(i),this.currentHost===i){let e=Array.from(this.activeHosts);this.currentHost=e[e.length-1]||null}this.activeHosts.size===0&&this.portalEl?(this.unmountHideTimer!==null&&window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=window.setTimeout(()=>{this.unmountHideTimer=null,this.activeHosts.size===0&&this.portalEl&&(this.portalEl.style.display="none",this.lastRenderSignature="",this.lastHass=null,this.hasRenderedWithHass=!1,this.volumeOpen=!1,this.groupOpen=!1,this.isDraggingVolume=!1,this.hadActiveMedia=!1,this.wasOnMediaRoute=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers(),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null,this.observedPanel=null),this.themeMutationObserver&&(this.themeMutationObserver.disconnect(),this.themeMutationObserver=null))},140)):this.render(!1)},syncThemeVars(i){if(this.portalEl)try{let e=i?window.getComputedStyle(i):null,t=document.querySelector("home-assistant"),n=t?window.getComputedStyle(t):null,r=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let a of Xd){let o=e?.getPropertyValue(a)?.trim()||n?.getPropertyValue(a)?.trim()||r?.getPropertyValue(a)?.trim()||"";o?this.portalEl.style.setProperty(a,o):this.portalEl.style.removeProperty(a)}}catch{}},render(i=!1){if(!this.portalEl||!this.shadowRoot||!this.currentHost)return;if((this.isDraggingVolume||this.isSwipingMedia)&&!i){this.pendingDeferredRender=!0;return}if(i&&typeof this.activeSwipeCleanup=="function"){let F=this.activeSwipeCleanup;this.activeSwipeCleanup=null,F(),this.isSwipingMedia=!1}if(i&&typeof this.activeVolumeCleanup=="function"){let F=this.activeVolumeCleanup;this.activeVolumeCleanup=null,F(),this.isDraggingVolume=!1}else i&&(this.isDraggingVolume=!1);this.pendingDeferredRender=!1;let e=this.currentHost,t=e._config||{},n=e._hass||this.lastHass||null;n&&(this.lastHass=n);let r=Array.isArray(t.routes)?t.routes:[],a=String(t.base_path||"").replace(/\/+$/,""),o=window.location.pathname||"/";if(!i&&this.appearAnimUntil>Date.now()&&o===this.lastRenderedPathname){if(this.lastLayoutClearanceArgs)for(let F of this.activeHosts)F._applyLayoutClearance(...this.lastLayoutClearanceArgs);this.pendingDeferredRender=!0;return}if(!(!a||o===a||o.startsWith(`${a}/`))||r.length===0){this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers();return}this.portalEl.style.display="block";let l=Number(t.desktop_min_width??1024),d=window.innerWidth>=l,c=t.desktop_position||"left",u=t.mobile_mode||"docked",p=d?t.desktop_show_labels!==!1:t.mobile_show_labels!==!1,h=Qd(t,n),m=!!window.matchMedia?.("(prefers-color-scheme: dark)")?.matches,g=`${n?.themes?.theme||""}|${n?.themes?.darkMode?1:0}|${m?1:0}`;g!==this.lastThemeKey&&(this.lastThemeKey=g,this.syncThemeVars(e));let f=0,b=r.map((F,me)=>{let ke=du(F,o,a),Ee=!!F.badge_show;if(F.badge_kind==="system_attention"){let C=eu(n,F);Ee=C.hasAttention,C.soonestUnavailableExpiryMs>0&&(f===0||C.soonestUnavailableExpiryMs<f)&&(f=C.soonestUnavailableExpiryMs)}return{index:me,url:F.url||"",label:F.label||"",icon:ke&&F.icon_selected?F.icon_selected:F.icon||"mdi:circle",selected:ke,hasBadge:Ee,badgeColor:F.badge_color||"var(--warning-color, #ff9800)"}});this.syncUnavailableExpiryTimer(f);let _=o.replace(/\/+$/,"").endsWith("/media"),y=pu(n);y&&(this.hasRenderedWithHass=!0);let v=cu(n,t),w=v.length>0,x=_?[]:v,E=0;if(this.selectedMediaEntityId&&x.length>0){let F=x.findIndex(me=>me.entityId===this.selectedMediaEntityId);F>=0?E=F:this.selectedMediaEntityId=null}let S=x[E]||null;if(y&&t.show_media_player!==!1&&!w&&this.setMediaMinimized(!1),!S)this.volumeOpen=!1,this.groupOpen=!1,this.pendingGroupPeers.clear();else if(S.supportsVolume||(this.volumeOpen=!1),S.canGroup||(this.groupOpen=!1),this.pendingGroupPeers.size>0){let F=Date.now(),me=new Set(S.groupMembers.length>0?S.groupMembers:[S.groupLeaderId||S.entityId]);for(let[ke,Ee]of Array.from(this.pendingGroupPeers.entries()))(me.has(ke)===Ee.targetInGroup||F-Ee.startedAt>8e3)&&this.pendingGroupPeers.delete(ke)}let M=S?cs(S):null,k=M!==null?Math.round(M):-1,T=this.groupOpen&&S?.groupPeers?S.groupPeers.map(F=>`${F.entityId}:${F.volumePercent}:${F.isMuted?1:0}`).join(","):"",L=this.volumeOpen&&S?.groupVolumeTargets?.length>1?S.groupVolumeTargets.map(F=>`${F.entityId}:${F.volumePercent}:${F.isMuted?1:0}`).join(","):"",$=Array.from(this.pendingGroupPeers.keys()).sort().join(","),N=S?[S.entityId,S.playerState,S.title,S.subtitle,S.pictureUrl,S.volumePercent,S.isMuted?1:0,S.supportsNext?1:0,S.supportsVolume?1:0,S.canGroup?1:0,S.groupMembers.join(","),E,x.length,this.mediaMinimized?1:0,this.volumeOpen?1:0,this.groupOpen?1:0,T,L,$].join("|"):"",I=[h,g,o,d?"D":"M",c,u,p?1:0,this.panelRect.left,this.panelRect.width,N,b.map(F=>`${F.url}:${F.selected?1:0}:${F.hasBadge?1:0}:${F.label}`).join("|")].join("#"),P=!!S&&!this.mediaMinimized;this.lastLayoutClearanceArgs=[d,c,u,P];for(let F of this.activeHosts)F._applyLayoutClearance(d,c,u,P);if(!i&&I===this.lastRenderSignature){this.hadActiveMedia=w,this.wasOnMediaRoute=_,this.syncPausedExpiryTimer(v),this.syncProgressTicker(S);return}this.lastRenderSignature=I,this.lastRenderedPathname=o;let D=d?c==="bottom"?"desktop-bottom":c==="right"?"desktop-rail rail-right":"desktop-rail rail-left":u==="floating"?"mobile-floating":"mobile-docked",R="";d&&c==="left"?R=`left: ${this.panelRect.left+12}px;`:d&&c==="right"?R="right: 12px;":d&&c==="bottom"?R=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%);`:!d&&u==="docked"?R=`left: ${this.panelRect.left}px; width: ${this.panelRect.width}px;`:!d&&u==="floating"&&(R=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%); max-width: ${Math.max(260,this.panelRect.width-24)}px;`);let q="",Y="",X="";if(S)if(d){let F=c==="bottom"?Math.min(520,Math.max(440,Math.round(this.panelRect.width*.42))):Math.min(520,Math.max(420,Math.min(Math.round(this.panelRect.width*.44),this.panelRect.width-124)));c==="right"?(q=`left: ${this.panelRect.left+20}px; bottom: 20px; width: ${F}px;`,Y=`left: ${this.panelRect.left+20}px; bottom: 106px; width: ${F}px;`,X=`left: ${this.panelRect.left+20}px; bottom: 20px;`):(q=`right: 20px; bottom: 20px; width: ${F}px;`,Y=`right: 20px; bottom: 106px; width: ${F}px;`,X="right: 20px; bottom: 20px;")}else if(this.panelRect.width>=600){let F=Math.min(480,Math.max(360,this.panelRect.width-32));q=`right: 16px; width: ${F}px;`,Y=`right: 16px; width: ${F}px;`,X="right: 16px;"}else{let F=Math.max(240,this.panelRect.width-24);q=`left: ${this.panelRect.left+12}px; width: ${F}px;`,Y=`left: ${this.panelRect.left+12}px; width: ${F}px;`,X="right: 14px;"}let B=this.hadActiveMedia,J=this.wasOnMediaRoute,H=this.wasMediaPillVisible,V=this.wasMediaFabVisible,G=this.wasGroupDrawerOpen,ne=!S&&(B&&!w||!J&&_),ge=H&&ne,we=V&&ne,fe=!B&&w||J&&!_&&w,Se=!!(S&&!this.mediaMinimized&&this.groupOpen&&S.canGroup);if(S)this.clearExitLayer(".pill-exit-out, .fab-exit-out"),fe&&(this.appearAnimUntil=Date.now()+350,this.appearAnimTimer!==null&&window.clearTimeout(this.appearAnimTimer),this.appearAnimTimer=window.setTimeout(()=>{this.appearAnimTimer=null,this.appearAnimUntil=0,this.pendingDeferredRender&&!this.isDraggingVolume&&!this.isSwipingMedia&&(this.pendingDeferredRender=!1,this.render(!1))},360));else{if(this.appearAnimUntil=0,this.appearAnimTimer!==null&&(window.clearTimeout(this.appearAnimTimer),this.appearAnimTimer=null),ge){let F=this.shadowRoot.getElementById("media-pill");F&&this.spawnExitAnimation(F,"pill-exit-out",["slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"],240)}if(we){let F=this.shadowRoot.getElementById("media-fab");F&&this.spawnExitAnimation(F,"fab-exit-out",["fab-pop-in"],220)}}if(G&&!Se){let F=this.shadowRoot.getElementById("media-group-drawer");F&&this.spawnExitAnimation(F,"drawer-pop-out",["drawer-pop-in"],175)}let Ae="";if(S){let F=S.isMuted?"mdi:volume-off":S.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",me=d?"media-desktop":u==="floating"?"media-mobile-floating":"media-mobile-docked";if(this.mediaMinimized){let ke=this.lastMediaTransition==="minimize"||fe?"fab-pop-in":"";this.lastMediaTransition=null,Ae=`
          <button
            type="button"
            class="media-fab ${me} ${ke}"
            style="${X}"
            id="media-fab"
            aria-label="${ve(nt("media.expand",h))}"
            title="${ve(S.title)}"
          >
            <ha-icon icon="mdi:speaker-play"></ha-icon>
            ${x.length>1?`<span class="media-fab-badge">${x.length}</span>`:'<span class="media-fab-dot"></span>'}
          </button>
        `}else{let ke=new Set(S.groupMembers.length>0?S.groupMembers:[S.entityId]),Ee=!G&&this.groupOpen?"drawer-pop-in":"",C=this.groupOpen&&S.canGroup?`
              <div
                class="media-group-drawer ${me} ${Ee}"
                style="${Y}"
                id="media-group-drawer"
              >
                <div class="group-drawer-header">
                  <div class="group-drawer-title">
                    <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                    <span>${ve(nt("media.group",h))}</span>
                    <span class="group-count-pill">${ke.size}/${S.groupPeers.length}</span>
                  </div>
                  <button
                    type="button"
                    class="media-btn media-btn-sm"
                    id="media-group-close-btn"
                    aria-label="${ve(nt("media.group_close",h))}"
                  >
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
                <div class="group-peer-list">
                  ${S.groupPeers.map(O=>{let te=O.entityId===S.groupLeaderId,he=te||ke.has(O.entityId),Z=this.pendingGroupPeers.has(O.entityId);return`
                        <div class="group-peer-row ${he?"is-member":""} ${Z?"is-pending":""}">
                          <button
                            type="button"
                            class="group-peer-toggle"
                            data-peer-id="${ve(O.entityId)}"
                            data-peer-name="${ve(O.friendlyName)}"
                            data-member="${he?"1":"0"}"
                            data-leader="${te?"1":"0"}"
                            ${te||Z?"disabled":""}
                          >
                            <span class="group-check ${he&&!Z?"checked":""}">
                              ${Z?'<span class="mj-spin-sm"></span>':`<ha-icon icon="${he?"mdi:check":"mdi:plus"}"></ha-icon>`}
                            </span>
                            <span class="group-peer-name">${ve(O.friendlyName)}</span>
                            ${te?`<span class="group-leader-tag">${ve(nt("media.group_leader",h))}</span>`:""}
                          </button>
                          ${he&&O.supportsVolume?`
                                <div class="group-peer-vol">
                                  <div
                                    class="mj-slider-track group-vol-slider"
                                    role="slider"
                                    tabindex="0"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    aria-valuenow="${O.volumePercent}"
                                    aria-label="${ve(O.friendlyName)}"
                                    data-peer-vol-id="${ve(O.entityId)}"
                                    data-value="${O.volumePercent}"
                                    style="--slider-pct:${O.volumePercent}%;--slider-ratio:${(O.volumePercent/100).toFixed(4)};"
                                  >
                                    <div class="mj-slider-rail">
                                      <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                                    </div>
                                  </div>
                                  <span class="group-vol-pct">${O.volumePercent}%</span>
                                </div>
                              `:""}
                        </div>
                      `}).join("")}
                </div>
              </div>
            `:"";if(this.volumeOpen)Ae=`
            ${C}
            <div
              class="media-pill media-volume-open ${me}"
              style="${q} --vol-pct:${S.volumePercent}%;"
              id="media-pill"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${S.volumePercent}"
              aria-label="${ve(nt("media.volume",h))}"
              data-value="${S.volumePercent}"
            >
              <div class="volume-wash-fill" id="media-volume-wash" aria-hidden="true"></div>
              <div class="volume-hairline" aria-hidden="true">
                <div class="volume-hairline-fill" id="media-volume-hairline"></div>
              </div>
              ${S.supportsMute?`
                    <button
                      type="button"
                      class="media-btn volume-pill-control ${S.isMuted?"media-btn-muted":""}"
                      id="media-mute-btn"
                      aria-label="${ve(nt("media.mute",h))}"
                    >
                      <ha-icon icon="${F}"></ha-icon>
                    </button>
                  `:`
                    <span class="media-icon media-icon-compact volume-pill-control">
                      <ha-icon icon="${F}"></ha-icon>
                    </span>
                  `}
              <div class="volume-wash-meta">
                <span class="volume-device">${ve(S.volumeDisplayName||S.friendlyName)}</span>
                <span class="volume-pct-pill" id="media-volume-value">${S.volumePercent}%</span>
              </div>
              <button
                type="button"
                class="media-btn volume-pill-control"
                id="media-volume-close-btn"
                aria-label="${ve(nt("media.close_volume",h))}"
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          `;else{let O=S.isBuffering?[nt("media.buffering_state",h),S.friendlyName].filter(Boolean).join(" \xB7 "):S.isPaused?[nt("media.paused_state",h),S.subtitle||S.friendlyName].filter(Boolean).join(" \xB7 "):S.subtitle,te=S.usePowerPrimary?nt("media.turn_off",h):S.isPaused?nt("media.play",h):nt("media.pause",h),he=S.isBuffering?'<span class="mj-spin"></span>':`<ha-icon icon="${ve(S.isPaused?"mdi:play":S.pauseIcon)}"></ha-icon>`,Z=this.lastSwipeDirection==="left"?"slide-in-right":this.lastSwipeDirection==="right"?"slide-in-left":this.lastMediaTransition==="expand"?"pill-expand-in":fe?"pill-appear-in":"";this.lastSwipeDirection=null,this.lastMediaTransition=null;let oe=x.length>1?x[(E-1+x.length)%x.length]:null,U=x.length>1?x[(E+1)%x.length]:null,ee=`
            <div class="media-swipe-hint ${me}" style="${q}" id="media-swipe-hint" aria-hidden="true">
              <div class="swipe-hint-side swipe-hint-left" id="swipe-hint-left">
                ${oe?`<ha-icon icon="mdi:chevron-left"></ha-icon><ha-icon icon="${ve(oe.icon)}"></ha-icon><span>${ve(oe.friendlyName)}</span>`:""}
              </div>
              <div class="swipe-hint-down" id="swipe-hint-down">
                <ha-icon icon="mdi:chevron-down"></ha-icon>
                <span>${ve(nt("media.minimize",h))}</span>
              </div>
              <div class="swipe-hint-side swipe-hint-right" id="swipe-hint-right">
                ${U?`<span>${ve(U.friendlyName)}</span><ha-icon icon="${ve(U.icon)}"></ha-icon><ha-icon icon="mdi:chevron-right"></ha-icon>`:""}
              </div>
            </div>
          `;Ae=`
            ${C}
            ${ee}
            <div
              class="media-pill ${me} ${S.isPaused?"media-paused":""} ${Z}"
              style="${q}"
              id="media-pill"
              role="button"
              tabindex="0"
              aria-label="${ve(S.title)}"
            >
              <span class="media-art-slot" id="media-art-slot">
                ${S.pictureUrl?`<img class="media-art" id="media-art-img" src="${ve(S.pictureUrl)}" alt="" />`:`<span class="media-icon"><ha-icon icon="${ve(S.icon)}"></ha-icon></span>`}
              </span>
              <div class="media-meta">
                <div class="media-title-row">
                  <span class="media-title">${ve(S.title)}</span>
                  ${x.length>1?`<span class="media-switcher" aria-hidden="true">${E+1}/${x.length}</span>`:""}
                </div>
                ${O?`<span class="media-subtitle">${ve(O)}</span>`:""}
              </div>
              <div class="media-controls">
                ${S.canGroup?`
                      <button
                        type="button"
                        class="media-btn ${this.groupOpen||S.groupedMembersCount>1?"media-btn-active":""}"
                        id="media-group-btn"
                        aria-label="${ve(nt("media.group",h))}"
                      >
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${S.groupedMembersCount>1?`<span class="btn-mini-badge">${S.groupedMembersCount}</span>`:""}
                      </button>
                    `:""}
                ${S.supportsVolume?`
                      <button
                        type="button"
                        class="media-btn ${S.isMuted?"media-btn-muted":""}"
                        id="media-volume-btn"
                        aria-label="${ve(nt("media.volume",h))}"
                      >
                        <ha-icon icon="${F}"></ha-icon>
                      </button>
                    `:""}
                <button
                  type="button"
                  class="media-btn media-btn-primary"
                  id="media-pause-btn"
                  aria-label="${ve(te)}"
                >
                  ${he}
                </button>
                ${S.supportsNext?`
                      <button
                        type="button"
                        class="media-btn"
                        id="media-next-btn"
                        aria-label="${ve(nt("media.next",h))}"
                      >
                        <ha-icon icon="mdi:skip-next"></ha-icon>
                      </button>
                    `:""}
              </div>
              ${S.isBuffering?'<div class="media-progress"><div class="media-progress-indeterminate"></div></div>':M!==null?`
                      <div class="media-progress">
                        <div class="media-progress-fill" id="media-progress-fill" style="width:${M.toFixed(1)}%;"></div>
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
      ${Ae}
      <nav class="nav-shell ${D}" style="${R}" aria-label="Dashboard navigation">
        ${b.map(F=>`
              <button
                type="button"
                class="nav-btn ${F.selected?"selected":""}"
                data-url="${ve(F.url)}"
                data-selected="${F.selected?"1":"0"}"
                aria-current="${F.selected?"page":"false"}"
                aria-label="${ve(F.label)}"
              >
                <span class="icon-pill">
                  <ha-icon icon="${ve(F.icon)}"></ha-icon>
                  ${F.hasBadge?`<span class="badge-dot" style="background:${ve(F.badgeColor)};"></span>`:""}
                </span>
                ${p&&F.label?`<span class="nav-label">${ve(F.label)}</span>`:""}
              </button>
            `).join("")}
      </nav>
    `),this.hadActiveMedia=w,this.wasOnMediaRoute=_,this.wasMediaPillVisible=!!S&&!this.mediaMinimized,this.wasMediaFabVisible=!!S&&this.mediaMinimized,this.wasGroupDrawerOpen=Se,this.syncPausedExpiryTimer(v),this.syncProgressTicker(S),S)if(this.mediaMinimized)this.shadowRoot.getElementById("media-fab")?.addEventListener("click",()=>{it("selection"),this.lastMediaTransition="expand",this.setMediaMinimized(!1),this.render(!0)});else{let F=()=>t.media_popup_hash?(this.groupOpen&&(this.groupOpen=!1,this.render(!0)),window.location.hash!==t.media_popup_hash&&(window.location.hash=t.media_popup_hash),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t.media_popup_hash},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})),!0):!1,me=()=>{this.groupOpen&&(this.groupOpen=!1,this.render(!0)),li(e,n,S.entityId,{language:t.language})},ke=C=>{if(x.length<=1){this.isSwipingMedia=!1;return}let O=(E+C+x.length)%x.length;this.selectedMediaEntityId=x[O].entityId,this.groupOpen=!1,this.volumeOpen=!1,this.isSwipingMedia=!1,it("selection"),this.render(!0)},Ee=()=>{it("selection"),this.lastMediaTransition="minimize",this.setMediaMinimized(!0),this.groupOpen=!1,this.volumeOpen=!1,this.isDraggingVolume=!1,this.isSwipingMedia=!1,this.render(!0)};if(this.groupOpen&&S.canGroup&&(this.shadowRoot.getElementById("media-group-close-btn")?.addEventListener("click",C=>{C.stopPropagation(),it("selection"),this.groupOpen=!1,this.render(!0)}),this.shadowRoot.querySelectorAll(".group-peer-toggle").forEach(C=>{C.addEventListener("click",O=>{O.stopPropagation();let te=C.getAttribute("data-peer-id"),he=C.getAttribute("data-peer-name")||te,Z=C.getAttribute("data-leader")==="1",oe=C.getAttribute("data-member")==="1";if(!te||Z||!n||this.pendingGroupPeers.has(te))return;it("light"),this.pendingGroupPeers.set(te,{targetInGroup:!oe,startedAt:Date.now()}),this.render(!0),oe&&Dt(te);let U=oe?n.callService("media_player","unjoin",{entity_id:te}):n.callService("media_player","join",{entity_id:S.groupLeaderId||S.entityId,group_members:[te]});Promise.resolve(U).then(()=>{oe&&Dt(te)}).catch(()=>{this.pendingGroupPeers.delete(te),this.render(!0),su(e,nt("media.group_error",h,{name:he}))})})}),this.shadowRoot.querySelectorAll(".group-vol-slider").forEach(C=>{let O=C.getAttribute("data-peer-vol-id"),te=C.parentElement?.querySelector(".group-vol-pct"),he=null,Z=oe=>{if(!O)return;let U=Math.max(0,Math.min(1,Number(oe)/100));n?.callService("media_player","volume_set",{entity_id:O,volume_level:Number(U.toFixed(2))})};ou(C,{min:0,max:100,onDragStart:()=>{this.isDraggingVolume=!0},onInput:oe=>{te&&(te.textContent=`${oe}%`),he===null&&(he=window.setTimeout(()=>{he=null,Z(Number(C.getAttribute("data-value")??oe))},120))},onCommit:oe=>{he!==null&&(window.clearTimeout(he),he=null),Z(oe)},onDragEnd:()=>{this.isDraggingVolume=!1}})})),this.volumeOpen){let C=S.volumeEntityId||S.entityId,O=Array.isArray(S.groupVolumeTargets)?S.groupVolumeTargets:[],te=O.length>1,he=S.volumePercent,Z=te?O.map($e=>({entityId:$e.entityId,startPercent:$e.volumePercent})):[],oe=this.shadowRoot.getElementById("media-mute-btn"),U=this.shadowRoot.getElementById("media-volume-close-btn"),ee=this.shadowRoot.getElementById("media-pill"),se=this.shadowRoot.getElementById("media-volume-value"),xe=!1;oe?.addEventListener("click",$e=>{if($e.stopPropagation(),xe){$e.preventDefault(),xe=!1;return}it("light"),this.scheduleVolumeAutoClose();let _e=te?O.filter(et=>et.supportsMute).map(et=>et.entityId):C;Array.isArray(_e)&&_e.length===0||n?.callService("media_player","volume_mute",{entity_id:_e,is_volume_muted:!S.isMuted})}),U?.addEventListener("click",$e=>{if($e.stopPropagation(),xe){$e.preventDefault(),xe=!1;return}it("selection"),this.volumeOpen=!1,this.isDraggingVolume=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.render(!0)});let Te=$e=>{let _e=Math.max(0,Math.min(100,Math.round(Number($e))));if(te){let ot=_e-he;for(let Le of Z){let je=_e<=0?0:_e>=100?100:Math.max(0,Math.min(100,Math.round(Le.startPercent+ot)));n?.callService("media_player","volume_set",{entity_id:Le.entityId,volume_level:Number((je/100).toFixed(2))})}return}let et=_e/100;n?.callService("media_player","volume_set",{entity_id:C,volume_level:Number(et.toFixed(2))})};if(ee){let $e=null,_e=null,et=0,ot=0,Le=!1,je=8,ct=ie=>{let Me=ee.getBoundingClientRect();if(Me.width<=0)return 0;let _t=14,bt=Math.max(1,Me.width-_t*2),Ci=Math.max(0,Math.min(1,(ie-(Me.left+_t))/bt));return Math.round(Ci*100)},Be=ie=>{let Me=Math.max(0,Math.min(100,Number(ie)));return ee.style.setProperty("--vol-pct",`${Me}%`),ee.setAttribute("aria-valuenow",String(Me)),ee.setAttribute("data-value",String(Me)),se&&(se.textContent=`${Me}%`),Me},xt=ie=>{this.scheduleVolumeAutoClose(),this.volumeCommitTimer===null&&(this.volumeCommitTimer=window.setTimeout(()=>{this.volumeCommitTimer=null,Te(Number(ee.getAttribute("data-value")??ie))},110))},ft=(ie,Me)=>{Le=!0,this.isDraggingVolume=!0,this.activeVolumeCleanup=()=>{_e!==null&&(window.cancelAnimationFrame(_e),_e=null),$e=null,Le=!1,this.isDraggingVolume=!1},ee.classList.add("is-dragging-volume");try{ee.setPointerCapture(ie)}catch{}let _t=Be(ct(Me));xt(_t)},St=()=>{if(_e=null,$e===null||!Le)return;let ie=Be(ct(et));xt(ie)};ee.addEventListener("pointerdown",ie=>{if(ie.pointerType==="mouse"&&ie.button!==0)return;xe=!1;let Me=!!ie.target.closest("button");if($e=ie.pointerId,ot=ie.clientX,et=ie.clientX,Me){Le=!1;return}ie.stopPropagation(),ft(ie.pointerId,ie.clientX)}),ee.addEventListener("pointermove",ie=>{if(ie.pointerId===$e){if(et=ie.clientX,!Le){if(Math.abs(ie.clientX-ot)<je)return;xe=!0,ie.stopPropagation(),ft(ie.pointerId,ie.clientX);return}ie.stopPropagation(),_e===null&&(_e=window.requestAnimationFrame(St))}});let ze=(ie,Me)=>{if(ie.pointerId!==$e)return;let _t=Le;if($e=null,Le=!1,_e!==null&&(window.cancelAnimationFrame(_e),_e=null),!!_t){if(ee.classList.remove("is-dragging-volume"),this.isDraggingVolume=!1,this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),!Me){let bt=Be(ct(ie.clientX));Te(bt)}xe&&window.setTimeout(()=>{xe=!1},0),this.scheduleVolumeAutoClose()}};ee.addEventListener("pointerup",ie=>ze(ie,!1)),ee.addEventListener("pointercancel",ie=>ze(ie,!0)),ee.addEventListener("keydown",ie=>{let Me=Number(ee.getAttribute("data-value")??S.volumePercent);if(ie.key==="ArrowRight"||ie.key==="ArrowUp"){ie.preventDefault();let _t=Be(Me+5);Te(_t),this.scheduleVolumeAutoClose()}else if(ie.key==="ArrowLeft"||ie.key==="ArrowDown"){ie.preventDefault();let _t=Be(Me-5);Te(_t),this.scheduleVolumeAutoClose()}})}}else{let C=this.shadowRoot.getElementById("media-art-img");C&&S.pictureUrl&&C.addEventListener("error",()=>{Jn.size>100&&Jn.clear(),Jn.add(S.pictureUrl);let le=this.shadowRoot?.getElementById("media-art-slot");le&&(le.innerHTML=`<span class="media-icon"><ha-icon icon="${ve(S.icon)}"></ha-icon></span>`)});let O=!1;this.shadowRoot.getElementById("media-group-btn")?.addEventListener("click",le=>{le.stopPropagation(),it("selection"),this.groupOpen=!this.groupOpen,this.groupOpen&&(this.volumeOpen=!1),this.render(!0)}),this.shadowRoot.getElementById("media-volume-btn")?.addEventListener("click",le=>{le.stopPropagation(),it("selection"),this.groupOpen=!1,this.volumeOpen=!0,this.scheduleVolumeAutoClose(),this.render(!0)}),this.shadowRoot.getElementById("media-pause-btn")?.addEventListener("click",le=>{if(le.stopPropagation(),it("light"),S.usePowerPrimary){n?.callService("media_player","turn_off",{entity_id:S.entityId});return}S.isPaused?(en(S.entityId),n?.callService("media_player",S.playService,{entity_id:S.entityId})):(si(S.entityId,Date.now(),""),n?.callService("media_player",S.pauseService,{entity_id:S.entityId}))}),this.shadowRoot.getElementById("media-next-btn")?.addEventListener("click",le=>{le.stopPropagation(),it("light"),n?.callService("media_player","media_next_track",{entity_id:S.entityId})});let Z=this.shadowRoot.getElementById("media-pill"),oe=this.shadowRoot.getElementById("media-swipe-hint"),U=18,ee=56,se=.75,xe=52,Te=34,$e=.55,_e=d&&c==="right"?-1:1,et=()=>Math.max(72,Math.min(104,Math.round((Z?.clientWidth||340)*.25))),ot=null,Le=0,je=0,ct=0,Be=0,xt=0,ft=[],St=!1,ze=null,ie=!1,Me=null,_t=()=>this.dismissGroupDrawerInPlace(),bt=()=>{oe?.classList.remove("is-active","dir-left","dir-right","dir-down","swipe-ready"),Z?.classList.remove("swipe-ready")},Ci=()=>{bt(),Z&&(Z.style.transition="transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 200ms ease",Z.style.transform="",Z.style.opacity="")},We=(le,Ge=130)=>{let dt=Math.abs(le);return dt<=Ge?le:Math.sign(le)*(Ge+(dt-Ge)*.28)},En=(le=0)=>{this.pendingDeferredRender&&(le>0?window.setTimeout(()=>{!this.isSwipingMedia&&this.pendingDeferredRender&&this.render(!1)},le):this.render(!1))},Tn=()=>{if(Me=null,!St||!Z)return;let le=ct-Le,Ge=Be-je;if(ze==="x"){let dt=Math.abs(le)<=U?0:le-Math.sign(le)*U;if(x.length>1){let Pt=et(),kt=We(dt,130),pt=Math.abs(le)>=Pt;Z.style.transition="none",Z.style.transform=`translate3d(${kt.toFixed(1)}px, 0, 0)`,Z.style.opacity=String(Math.max(.45,1-Math.abs(kt)/260).toFixed(2)),Z.classList.toggle("swipe-ready",pt),oe&&(oe.classList.add("is-active"),oe.classList.toggle("dir-left",le<-U),oe.classList.toggle("dir-right",le>U),oe.classList.remove("dir-down"),oe.classList.toggle("swipe-ready",pt)),pt!==ie&&(ie=pt,pt&&it("light"))}else{let Pt=We(dt*.25,28);Z.style.transition="none",Z.style.transform=`translate3d(${Pt.toFixed(1)}px, 0, 0)`}}else if(ze==="y")if(Ge>U){let dt=Ge-U,Pt=We(dt,86),kt=Math.min(1,dt/xe),pt=_e*kt*22,An=Math.max(.84,1-Pt/380),bi=Ge>=xe;Z.style.transition="none",Z.style.transform=`translate3d(${pt.toFixed(1)}px, ${Pt.toFixed(1)}px, 0) scale(${An.toFixed(3)})`,Z.style.opacity=String(Math.max(.32,1-Pt/135).toFixed(2)),Z.classList.toggle("swipe-ready",bi),oe&&(oe.classList.add("is-active","dir-down"),oe.classList.remove("dir-left","dir-right"),oe.classList.toggle("swipe-ready",bi)),bi!==ie&&(ie=bi,bi&&it("light"))}else if(Ge<-U){let dt=Math.max(-12,(Ge+U)*.16);Z.style.transition="none",Z.style.transform=`translate3d(0, ${dt.toFixed(1)}px, 0)`,Z.style.opacity="1",bt(),ie=!1}else Z.style.transition="none",Z.style.transform="translate3d(0, 0, 0)",Z.style.opacity="1",bt(),ie=!1},Xi=le=>{if(!St||le.pointerId!==ot||!Z)return;let Ge=performance.now();for(ct=le.clientX,Be=le.clientY,ft.push({x:ct,y:Be,t:Ge});ft.length>2&&Ge-ft[0].t>95;)ft.shift();let dt=ct-Le,Pt=Be-je,kt=Math.abs(dt),pt=Math.abs(Pt);if((kt>12||pt>12)&&this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),!ze&&(kt>U&&kt>pt*1.5?ze="x":pt>U&&pt>kt*1.35&&(ze="y"),ze)){_t();try{Z.setPointerCapture(le.pointerId)}catch{}}ze&&Me===null&&(Me=window.requestAnimationFrame(Tn))},Qi=()=>{Me!==null&&(window.cancelAnimationFrame(Me),Me=null),window.removeEventListener("pointermove",Xi),window.removeEventListener("pointerup",io),window.removeEventListener("pointercancel",no),this.activeSwipeCleanup===Qi&&(this.activeSwipeCleanup=null)},io=le=>{if(!St||le.pointerId!==ot)return;this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),Qi(),St=!1,ot=null;let Ge=le.clientX-Le,dt=le.clientY-je,Pt=performance.now(),kt=ft[0]||{x:Le,y:je,t:xt},pt=Math.max(16,Pt-kt.t),An=(le.clientX-kt.x)/pt,bi=(le.clientY-kt.y)/pt,ql=et();if(ft=[],ze==="y"&&(dt>=xe||dt>=Te&&bi>=$e)){O=!0,ze=null,ie=!1,bt(),Z?(Z.style.transition="transform 175ms cubic-bezier(0.32, 0, 0.2, 1), opacity 165ms ease",Z.style.transform=`translate3d(${_e*56}px, 58px, 0) scale(0.42)`,Z.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,Ee()},170)):Ee();return}if(ze==="x"&&x.length>1&&(Math.abs(Ge)>=ql||Math.abs(Ge)>=ee&&Math.abs(An)>=se&&Math.sign(An)===Math.sign(Ge))){O=!0,ze=null,ie=!1;let Vl=Ge<0?"left":"right",Ul=Ge<0?"-115%":"115%",ao=Ge<0?1:-1;this.lastSwipeDirection=Vl,bt(),Z?(Z.style.transition="transform 170ms cubic-bezier(0.2, 0, 0.2, 1), opacity 160ms ease",Z.style.transform=`translate3d(${Ul}, 0, 0)`,Z.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,ke(ao)},165)):ke(ao);return}let ro=!!ze&&(Math.abs(Ge)>U||Math.abs(dt)>U);ro&&(O=!0),ze?Ci():bt(),ze=null,ie=!1,this.isSwipingMedia=!1,En(ro?250:0)},no=le=>{!St||le.pointerId!==ot||(this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),Qi(),St=!1,ot=null,ze=null,ie=!1,Ci(),this.isSwipingMedia=!1,En(250))};Z?.addEventListener("animationend",()=>{Z.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in")}),Z?.addEventListener("pointerdown",le=>{le.pointerType==="mouse"&&le.button!==0||le.target.closest(".media-btn")||St||this.swipeAnimTimer!==null||(Z.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"),ot=le.pointerId,Le=le.clientX,je=le.clientY,ct=Le,Be=je,xt=performance.now(),ft=[{x:Le,y:je,t:xt}],O=!1,St=!0,ze=null,ie=!1,this.isSwipingMedia=!0,window.addEventListener("pointermove",Xi,{passive:!0}),window.addEventListener("pointerup",io),window.addEventListener("pointercancel",no),this.activeSwipeCleanup=Qi,this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),t.media_popup_hash&&(this.mediaHoldTimer=window.setTimeout(()=>{this.mediaHoldTimer=null,O=!0,St=!1,ot=null,ze=null,ie=!1,Qi(),bt(),this.isSwipingMedia=!1,it("medium"),F()},520)))}),Z?.addEventListener("click",le=>{if(!le.target.closest("button")){if(O){O=!1;return}if(this.groupOpen){it("selection"),this.groupOpen=!1,this.render(!0);return}it("selection"),me()}}),Z?.addEventListener("keydown",le=>{le.target?.closest?.("button")||(le.key==="Enter"||le.key===" ")&&(le.preventDefault(),it("selection"),me())})}}this.shadowRoot.querySelectorAll(".nav-btn").forEach(F=>{F.addEventListener("click",()=>{let me=F.getAttribute("data-url");if(!me)return;it("selection");let ke=(window.location.pathname||"").replace(/\/+$/,""),Ee=me.replace(/\/+$/,"");if(ke===Ee&&!window.location.hash){Zd();return}typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",me),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))})})}},_a=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._styledSectionsContainer=null,this.shadowRoot.innerHTML='<style>:host{display:block;pointer-events:none;}.spacer{height:0;}</style><div class="spacer"></div>'}static getConfigForm(){return{schema:[{name:"base_path",selector:{text:{}}},{name:"desktop_position",selector:{select:{mode:"dropdown",options:[{value:"left",label:"Left rail"},{value:"right",label:"Right rail"},{value:"bottom",label:"Bottom bar"}]}}},{name:"desktop_min_width",selector:{number:{min:600,max:1600,step:16,unit_of_measurement:"px"}}},{name:"mobile_mode",selector:{select:{mode:"dropdown",options:[{value:"docked",label:"Docked full-width"},{value:"floating",label:"Floating pill"}]}}},{name:"mobile_show_labels",selector:{boolean:{}}},{name:"show_media_player",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return nt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{base_path:"/lovelace",desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0,routes:[]}}setConfig(e){this._config={base_path:"",desktop_position:"left",desktop_min_width:1024,desktop_show_labels:!0,mobile_mode:"docked",mobile_show_labels:!0,routes:[],...e||{}},this.isConnected&&ki.registerHost(this)}connectedCallback(){ki.registerHost(this)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clearDesktopPadding(),ki.unregisterHost(this)}set hass(e){let t=!this._hass&&!!e;if(this._hass=e,e&&(ki.lastHass=e),!!this.isConnected){if(t&&!ki.hasRenderedWithHass){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),ki.render(!1);return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&ki.render(!1)},300))}}_clearDesktopPadding(){this._styledSectionsContainer&&(this._styledSectionsContainer.style.removeProperty("padding-left"),this._styledSectionsContainer.style.removeProperty("padding-right"),this._styledSectionsContainer=null)}_applyLayoutClearance(e,t,n,r=!1){let a=this.shadowRoot?.querySelector(".spacer");if(!e){if(this._clearDesktopPadding(),a){let s=n==="floating"?96:90;a.style.height=`${s+(r?94:0)}px`}return}if(t==="bottom"){this._clearDesktopPadding(),a&&(a.style.height="84px");return}a&&(a.style.height="0px");let o=Jd(this);o&&(this._styledSectionsContainer&&this._styledSectionsContainer!==o&&this._clearDesktopPadding(),this._styledSectionsContainer=o,t==="right"?(o.style.paddingRight="96px",o.style.removeProperty("padding-left")):(o.style.paddingLeft="96px",o.style.removeProperty("padding-right")))}getCardSize(){return 0}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-navbar-card")||customElements.define("mj-navbar-card",_a);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-navbar-card")||window.customCards.push({type:"mj-navbar-card",name:"MJ Navbar card",description:"First-party responsive bottom bar and desktop rail with live badges and zero HACS dependencies.",preview:!1});var ya={en:{"card.name":"MJ Popup card","card.description":"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.","action.close":"Close","empty.all_clear":"Nothing active right now","toast.action_sent":"Done: {name}","editor.hash":"URL hash (e.g. #active-lights)","editor.name":"Title","editor.icon":"Icon","editor.width_desktop":"Desktop width (small, medium, large, full or px)"},da:{"card.name":"MJ Popup-kort","card.description":"Hash-styret popup bygget direkte p\xE5 Home Assistants native adaptive dialog og bottom-sheet.","action.close":"Luk","empty.all_clear":"Intet aktivt lige nu","toast.action_sent":"Udf\xF8rt: {name}","editor.hash":"URL-hash (fx #active-lights)","editor.name":"Titel","editor.icon":"Ikon","editor.width_desktop":"Desktop-bredde (small, medium, large, full eller px)"}},va=null;function mu(){if(!va)if(typeof window.loadCardHelpers=="function")va=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return va}function wa(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Zn(i,e="en",t={}){let r=(ya[e]||ya.en)[i]??ya.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function hi(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function xa(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function gu(i){let e=String(i||"").trim().toLowerCase();if(["small","medium","large","full"].includes(e))return e;let t=Number.parseInt(e,10);if(!Number.isNaN(t)){if(t<=520)return"small";if(t>=640)return"large"}return"medium"}function fu(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function Sa(i,e){if(!e||typeof e!="object")return!0;let t=e.condition||"state";if(t==="or")return(Array.isArray(e.conditions)?e.conditions:[]).some(r=>Sa(i,r));if(t==="and")return(Array.isArray(e.conditions)?e.conditions:[]).every(r=>Sa(i,r));if(t==="state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0;return e.state!==void 0?Array.isArray(e.state)?e.state.includes(r):r===e.state:e.state_not!==void 0?Array.isArray(e.state_not)?!e.state_not.includes(r):r!==e.state_not:!0}if(t==="numeric_state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0,a=Number(r);return!(Number.isNaN(a)||e.above!==void 0&&!(a>Number(e.above))||e.below!==void 0&&!(a<Number(e.below)))}if(t==="not_tv_passthrough"){let n=e.entity,r=n?i?.states?.[n]:null;if(!r)return!1;let a=r.attributes||{};if(a.device_class==="tv")return!0;let o=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,s=String(a.media_title||a.app_name||"").trim(),l=String(a.source||"").trim();return s&&o.test(s)||l&&o.test(l)?(Array.isArray(e.same_area_tvs)?e.same_area_tvs:[]).length===0:!0}return!0}function _u(i,e){return!Array.isArray(e)||e.length===0?!0:e.every(t=>Sa(i,t))}function bu(i){let e=String(i||"").trim();if(!e)return"";if(e.startsWith("/")||e.startsWith("#"))return e;let t=(window.location.pathname||"/").split("/").filter(Boolean);return`${t[0]?`/${t[0]}`:""}/${e}`}function yu(i){let e=i?.grid_options?.columns;if(e==="full"||e===12||e===void 0)return 12;let t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=12?t:12}var ka=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._fallbackPortal=null,this._fallbackRoot=null,this._cardHelpers=null,this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._builtEntries=[],this._cardsBuilt=!1,this._previousBodyOverflow="",this._boundHashCheck=()=>this._syncWithLocationHash(),this._boundDirectOpen=e=>{let t=e?.detail?.hash;t&&t===this._config?.hash&&this.open(!0)},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase()}static getConfigForm(){return{schema:[{name:"hash",required:!0,selector:{text:{}}},{name:"name",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"width_desktop",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Zn(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{hash:"#popup",name:"Popup",icon:"mdi:window-maximize",width_desktop:"580px",cards:[]}}setConfig(e){let t=String(e?.hash||"").trim(),n=t?t.startsWith("#")?t:`#${t}`:"";this._config={hash:n,name:"",icon:"",width_desktop:"580px",sub_buttons:[],cards:[],...e||{}},this._config.hash=n,this._teardownAll(),this.isConnected&&this._syncWithLocationHash()}connectedCallback(){window.addEventListener("hashchange",this._boundHashCheck),window.addEventListener("popstate",this._boundHashCheck),window.addEventListener("location-changed",this._boundHashCheck),window.addEventListener("mj-open-popup",this._boundDirectOpen),window.addEventListener("keydown",this._boundKeyDown),this._syncWithLocationHash()}disconnectedCallback(){window.removeEventListener("hashchange",this._boundHashCheck),window.removeEventListener("popstate",this._boundHashCheck),window.removeEventListener("location-changed",this._boundHashCheck),window.removeEventListener("mj-open-popup",this._boundDirectOpen),window.removeEventListener("keydown",this._boundKeyDown),this._teardownAll()}set hass(e){this._hass=e,this._activeDialogEl&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=e),this._isOpen&&this._propagateHassAndVisibility()}getCardSize(){return 0}getGridOptions(){return{columns:12,rows:0}}_renderHostBase(){this.shadowRoot.innerHTML=`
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
          --ha-dialog-max-width: ${hi(this._config?.width_desktop||"580px")};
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
    `}_ensureContentContainer(){let e=wa(this._config,this._hass);this._contentWrapper||(this._contentWrapper=document.createElement("div"),this._contentWrapper.className="popup-content-root",this._cardsGridEl=document.createElement("div"),this._cardsGridEl.className="cards-grid",this._emptyStateEl=document.createElement("div"),this._emptyStateEl.className="empty-state",this._emptyStateEl.hidden=!0,this._contentWrapper.appendChild(this._cardsGridEl),this._contentWrapper.appendChild(this._emptyStateEl)),this._emptyStateEl&&(this._emptyStateEl.textContent=Zn("empty.all_clear",e))}_syncWithLocationHash(){if(!this._config?.hash)return;window.location.hash===this._config.hash?this._isOpen||this.open(!1):this._isOpen&&this._closeInternal()}async open(e=!1){if(this._isOpen&&!e)return;this._destroyActiveDialogOnly(),this._isOpen=!0;let t=++this._openToken;if(Un(window.location.pathname,this._config?.hash||""),this._ensureContentContainer(),!this._cardsBuilt&&(await this._buildChildCards(),t!==this._openToken||!this._isOpen))return;this._propagateHassAndVisibility();let n=fu();if(n){this._mountFreshNativeDialog(n,t);return}this._openFallbackDialog()}_mountFreshNativeDialog(e,t){this._renderHostBase();let n=this.shadowRoot.getElementById("dialog-mount");if(!n)return;let r=wa(this._config,this._hass),a=gu(this._config.width_desktop),o=document.createElement(e);o.setAttribute("width",a),o.setAttribute("header-title",this._config.name||""),o.headerTitle=this._config.name||"",o.width=a,this._hass&&(o.hass=this._hass);let s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];if(s.length>0){let d=document.createElement("div");d.setAttribute("slot","headerActionItems"),d.className="dialog-header-actions";for(let c of s){let u=c.show_name!==!1&&!!c.name,p=c.show_icon!==!1&&!!c.icon,h=document.createElement("button");h.type="button",h.className=u?"header-text-btn":"header-icon-btn",h.setAttribute("aria-label",c.name||""),h.title=c.name||"",h.innerHTML=`${p?`<ha-icon icon="${hi(c.icon)}"></ha-icon>`:""}${u?`<span>${hi(c.name)}</span>`:""}`,h.addEventListener("click",()=>{c.tap_action&&this._runSubButtonAction(c.tap_action,c.name||"",r)}),d.appendChild(h)}o.appendChild(d)}o.appendChild(this._contentWrapper);let l=()=>{t===this._openToken&&(this._isOpen=!1,this._destroyActiveDialogOnly(),this._clearMatchingHash())};o.addEventListener("closed",l),o.addEventListener("after-hide",l),n.appendChild(o),this._activeDialogEl=o,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===o&&this._isOpen&&(o.open=!0)})}_openFallbackDialog(){this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let e=wa(this._config,this._hass),t={small:"440px",medium:"580px",large:"760px",full:"96vw"},n=String(this._config.width_desktop||"580px").trim().toLowerCase(),r=t[n]||n;this._fallbackPortal=document.createElement("div"),this._fallbackPortal.style.cssText="position:fixed;inset:0;z-index:7;",this._fallbackRoot=this._fallbackPortal.attachShadow({mode:"open"});for(let d of["hass-more-info","hass-notification","hass-action","show-dialog"])this._fallbackPortal.addEventListener(d,c=>{c.stopPropagation(),(this.isConnected?this:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent(d,{detail:c.detail,bubbles:!0,composed:!0}))});this._fallbackRoot.innerHTML=`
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
          .sheet { width: min(${hi(r)}, calc(100vw - 48px)); max-height: 85vh; border-radius: 20px; }
          .nested-grid { grid-template-columns: repeat(var(--popup-cols-md, var(--popup-cols-sm, 2)), minmax(0, 1fr)); }
        }
      </style>
      <div class="backdrop">
        <div class="sheet">
          <div class="header">
            <span class="header-title">${hi(this._config.name||"")}</span>
            <div class="header-right" id="fallback-actions">
              <button type="button" class="close-btn" id="close-btn" aria-label="${hi(Zn("action.close",e))}">
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          </div>
          <div class="body" id="fallback-body"></div>
        </div>
      </div>
    `;let a=this._fallbackRoot.getElementById("fallback-actions"),o=this._fallbackRoot.getElementById("close-btn"),s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];for(let d of s){let c=d.show_name!==!1&&!!d.name,u=d.show_icon!==!1&&!!d.icon,p=document.createElement("button");p.type="button",p.className=c?"header-text-btn":"header-icon-btn",p.setAttribute("aria-label",d.name||""),p.innerHTML=`${u?`<ha-icon icon="${hi(d.icon)}"></ha-icon>`:""}${c?`<span>${hi(d.name)}</span>`:""}`,p.addEventListener("click",()=>{d.tap_action&&this._runSubButtonAction(d.tap_action,d.name||"",e)}),a?.insertBefore(p,o)}this._fallbackRoot.getElementById("fallback-body")?.appendChild(this._contentWrapper);let l=this._fallbackRoot.querySelector(".backdrop");l?.addEventListener("click",d=>{d.target===l&&this.close()}),this._fallbackRoot.getElementById("close-btn")?.addEventListener("click",()=>this.close()),document.body.appendChild(this._fallbackPortal)}close(){this._clearMatchingHash(),this._closeInternal()}_clearMatchingHash(){if(this._config?.hash&&window.location.hash===this._config.hash){let e=`${window.location.pathname}${window.location.search}`;window.history.replaceState(null,"",e)}}_closeInternal(){!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal||(this._isOpen=!1,this._openToken+=1,this._activeDialogEl&&(this._activeDialogEl.open=!1),this._destroyActiveDialogOnly())}_destroyActiveDialogOnly(){this._contentWrapper&&this._contentWrapper.parentNode&&this._contentWrapper.parentNode.removeChild(this._contentWrapper),this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null,this._fallbackRoot=null)}_teardownAll(){this._isOpen=!1,this._openToken+=1,this._destroyActiveDialogOnly(),this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._cardsBuilt=!1,this._builtEntries=[]}_runSubButtonAction(e,t,n){let r=e.action;if(r==="navigate"&&e.navigation_path){xa("selection");let a=bu(e.navigation_path);this._clearMatchingHash(),this._closeInternal(),a&&(window.history.pushState(null,"",a),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})));return}if(r==="perform-action"&&e.perform_action&&this._hass){if(e.confirmation){xa("medium"),Kt(this,e);return}let[a,o]=String(e.perform_action).split(".");a&&o&&(xa("medium"),this._hass.callService(a,o,e.data||{},e.target||void 0),t&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Zn("toast.action_sent",n,{name:t}),duration:2800},bubbles:!0,composed:!0})))}}_createCardEntry(e,t=!1){if(!e||typeof e!="object")return null;let n=document.createElement("div");if(n.className=t?"nested-slot":"card-slot",t||(n.style.gridColumn=`span ${yu(e)}`),e.type==="grid"&&Array.isArray(e.cards)){let r=Math.max(1,Number(e.columns??2)),a=Math.max(1,Number(e.columns_md??r)),o=Math.max(1,Number(e.columns_lg??a)),s=document.createElement("div");s.className="nested-grid",s.style.setProperty("--popup-cols-sm",String(r)),s.style.setProperty("--popup-cols-md",String(a)),s.style.setProperty("--popup-cols-lg",String(o));let l=[];for(let d of e.cards){let c=this._createCardEntry(d,!0);c&&(s.appendChild(c.slot),l.push(c))}return n.appendChild(s),{isContainer:!0,slot:n,visibility:e.visibility||null,children:l}}if(e.type==="vertical-stack"&&Array.isArray(e.cards)){let r=document.createElement("div");r.className="nested-stack";let a=[];for(let o of e.cards){let s=this._createCardEntry(o,!0);s&&(r.appendChild(s.slot),a.push(s))}return n.appendChild(r),{isContainer:!0,slot:n,visibility:e.visibility||null,children:a}}try{let r=this._cardHelpers.createCardElement(e);return this._hass&&(r.hass=this._hass),n.appendChild(r),{isContainer:!1,element:r,slot:n,visibility:e.visibility||null}}catch{return null}}async _buildChildCards(){if(!this._cardsGridEl||(this._cardHelpers||(this._cardHelpers=await mu()),!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function"))return;this._cardsGridEl.innerHTML="",this._builtEntries=[];let e=Array.isArray(this._config.cards)?this._config.cards:[];for(let t of e){let n=this._createCardEntry(t,!1);n&&(this._cardsGridEl.appendChild(n.slot),this._builtEntries.push(n))}this._cardsBuilt=!0}_syncEntryVisibility(e,t){let n=t&&_u(this._hass,e.visibility);if(e.isContainer){let r=0;for(let o of e.children)this._syncEntryVisibility(o,n)&&(r+=1);let a=n&&r>0;return e.slot.hidden=!a,a}return e.slot.hidden=!n,n&&(e.element.hass=this._hass),n}_propagateHassAndVisibility(){if(!this._hass)return;let e=0;for(let t of this._builtEntries)this._syncEntryVisibility(t,!0)&&(e+=1);this._emptyStateEl&&(this._emptyStateEl.hidden=e>0)}};customElements.get("mj-popup-card")||customElements.define("mj-popup-card",ka);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-popup-card")||window.customCards.push({type:"mj-popup-card",name:"MJ Popup card",description:"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.",preview:!1});var Ea={en:{"card.name":"MJ Quick launcher","card.description":"Native-look frameless quick launcher pills and dynamic live status grid.","empty.no_items":"No quick actions configured","editor.title":"Title (optional)","editor.layout":"Layout","editor.card_surface":"Wrap in card background","editor.wrap_on_desktop":"Wrap pills on wider screens","live.active_lights":"Lights","live.lights_on_count":"{count} on","live.all_lights_off":"All off","live.playing_now":"Media","live.media_active_count":"{count} active","live.media_playing":"Playing","live.media_paused":"Paused","live.media_on":"On","live.energy_price":"Electricity","live.cheap_now":"Cheap now","live.cheapest_window_now":"Cheapest window now","live.lowest_at":"Lowest {time}","live.cheapest_window_at":"Best {time}","live.blinds":"Blinds","live.blinds_count":"{count} blinds","live.blinds_open_count":"{count} open","live.blinds_all_closed":"All closed","live.heating":"Heating","live.heating_rooms_count":"{count} active","live.cameras":"Cameras","live.cameras_count":"{count} live","live.camera_activity":"Activity detected","live.vehicle_charging":"Charging","live.vehicle_climate_on":"Climate on","live.vehicle_unlocked":"Unlocked","live.vehicle_open":"Open","live.vehicle_eta":"ETA {time}","live.vehicle_eta_distance":"ETA {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Plug in","live.vehicle_plug_in_cheap":"{level}% \xB7 Cheap power","live.vehicles_attention_count":"{count} vehicles","live.preheat_vehicle":"Preheat vehicle","live.preheat_outside":"{temp} outside","live.preheat_before_event":"{temp} \xB7 Before {time}","live.calendar":"Calendar","live.calendar_now":"Now","live.calendar_all_day":"All day","live.calendar_tomorrow":"Tomorrow {time}","live.calendar_tomorrow_all_day":"Tomorrow \xB7 All day","live.calendar_more_today":"+{count} today","live.alert":"Alert","live.alerts_count":"{count} active","live.weather_alert":"Weather warning","live.weather_alerts_count":"{count} warnings","live.weather_level_yellow":"Yellow","live.weather_level_orange":"Orange","live.weather_level_red":"Red","live.perimeter":"Doors & safety","live.perimeter_clear":"All closed","live.perimeter_open":"{count} open","live.presence":"Indoor activity","live.presence_quiet":"Quiet","live.presence_active":"{count} active","live.indoor_air":"Indoor air","live.high_humidity":"{value}% humidity","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Appliances","live.appliances_active_count":"{count} active","live.appliance_running":"Running","live.appliance_cleaning":"Cleaning","live.appliance_mowing":"Mowing","live.appliance_returning":"Returning","live.system":"System","live.low_battery":"Low battery","live.low_battery_single":"{level}% left","live.low_battery_multi":"{count} low \xB7 {level}%","live.updates":"Updates","live.updates_ready":"{count} ready","live.unavailable":"Unavailable","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Check backup","live.system_attention_count":"{count} need attention","toast.action_sent":"Sent: {name}","toast.preheat_sent":"Preheat sent to {name}","toast.turned_on":"Started: {name}","toast.turned_off":"Stopped: {name}","confirm.preheat_vehicle":"Start preheating {name}?"},da:{"card.name":"MJ Hurtigstarter","card.description":"Rammel\xF8se hurtigknapper og dynamisk live-statusgrid i native stil.","empty.no_items":"Ingen hurtighandlinger konfigureret","editor.title":"Titel (valgfrit)","editor.layout":"Layout","editor.card_surface":"Vis kortbaggrund omkring r\xE6kke","editor.wrap_on_desktop":"Ombryd knapper p\xE5 bredere sk\xE6rme","live.active_lights":"Lys","live.lights_on_count":"{count} t\xE6ndt","live.all_lights_off":"Alt slukket","live.playing_now":"Medier","live.media_active_count":"{count} aktive","live.media_playing":"Afspiller","live.media_paused":"Sat p\xE5 pause","live.media_on":"T\xE6ndt","live.energy_price":"Elpris","live.cheap_now":"Billig nu","live.cheapest_window_now":"Billigste vindue nu","live.lowest_at":"Billigst {time}","live.cheapest_window_at":"Bedst {time}","live.blinds":"Gardiner","live.blinds_count":"{count} gardiner","live.blinds_open_count":"{count} \xE5bne","live.blinds_all_closed":"Alle lukket","live.heating":"Varme","live.heating_rooms_count":"{count} aktive","live.cameras":"Kameraer","live.cameras_count":"{count} live","live.camera_activity":"Aktivitet registreret","live.vehicle_charging":"Lader","live.vehicle_climate_on":"Klima t\xE6ndt","live.vehicle_unlocked":"Ul\xE5st","live.vehicle_open":"\xC5ben","live.vehicle_eta":"Ankomst {time}","live.vehicle_eta_distance":"Ankomst {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Tilslut oplader","live.vehicle_plug_in_cheap":"{level}% \xB7 Billig str\xF8m","live.vehicles_attention_count":"{count} biler","live.preheat_vehicle":"Forvarm bil","live.preheat_outside":"{temp} ude","live.preheat_before_event":"{temp} \xB7 F\xF8r {time}","live.calendar":"Kalender","live.calendar_now":"Nu","live.calendar_all_day":"Hele dagen","live.calendar_tomorrow":"I morgen {time}","live.calendar_tomorrow_all_day":"I morgen \xB7 Hele dagen","live.calendar_more_today":"+{count} i dag","live.alert":"Advarsel","live.alerts_count":"{count} aktive","live.weather_alert":"Vejrvarsel","live.weather_alerts_count":"{count} varsler","live.weather_level_yellow":"Gul","live.weather_level_orange":"Orange","live.weather_level_red":"R\xF8d","live.perimeter":"D\xF8re & sikkerhed","live.perimeter_clear":"Alt lukket","live.perimeter_open":"{count} \xE5bne","live.presence":"Indend\xF8rs aktivitet","live.presence_quiet":"Stille","live.presence_active":"{count} aktive","live.indoor_air":"Indeklima","live.high_humidity":"{value}% fugt","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Apparater","live.appliances_active_count":"{count} aktive","live.appliance_running":"Aktiv","live.appliance_cleaning":"Reng\xF8r","live.appliance_mowing":"Klipper","live.appliance_returning":"K\xF8rer hjem","live.system":"System","live.low_battery":"Lavt batteri","live.low_battery_single":"{level}% tilbage","live.low_battery_multi":"{count} lave \xB7 {level}%","live.updates":"Opdateringer","live.updates_ready":"{count} klar","live.unavailable":"Utilg\xE6ngelige","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Tjek backup","live.system_attention_count":"{count} kr\xE6ver fokus","toast.action_sent":"Sendt: {name}","toast.preheat_sent":"Forvarmning sendt til {name}","toast.turned_on":"Startet: {name}","toast.turned_off":"Stoppet: {name}","confirm.preheat_vehicle":"Start forvarmning af {name}?"}},ps={neutral:{iconBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",activeBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14)",activeBorder:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.3)",fg:"var(--secondary-text-color)"},primary:{iconBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",activeBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)",fg:"var(--primary-color, #03a9f4)"},amber:{iconBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",activeBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",activeBorder:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.42)",fg:"var(--state-light-active-color, #ffc107)"},green:{iconBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBorder:"rgba(var(--rgb-success-color, 76, 175, 80), 0.42)",fg:"var(--success-color, #4caf50)"},red:{iconBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBorder:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",fg:"var(--error-color, #f44336)"},orange:{iconBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBorder:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",fg:"var(--warning-color, #ff9800)"},blue:{iconBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-info-color, 3, 169, 244), 0.42)",fg:"var(--info-color, #03a9f4)"},purple:{iconBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBorder:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.42)",fg:"var(--purple-color, #ab47bc)"},indigo:{iconBg:"rgba(63, 81, 181, 0.16)",activeBg:"rgba(63, 81, 181, 0.14)",activeBorder:"rgba(92, 107, 192, 0.42)",fg:"var(--indigo-color, #3f51b5)"},teal:{iconBg:"rgba(38, 166, 154, 0.18)",activeBg:"rgba(38, 166, 154, 0.16)",activeBorder:"rgba(38, 166, 154, 0.45)",fg:"#26a69a"}};function Ta(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function W(i,e="en",t={}){let r=(Ea[e]||Ea.en)[i]??Ea.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function qi(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function vu(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function wu(i){return{scene:"mdi:palette-outline",script:"mdi:play-circle-outline",light:"mdi:lightbulb-outline",switch:"mdi:toggle-switch-outline",input_boolean:"mdi:toggle-switch-outline",input_select:"mdi:form-select",button:"mdi:gesture-tap-button",climate:"mdi:thermostat",cover:"mdi:blinds",media_player:"mdi:speaker",vacuum:"mdi:robot-vacuum",camera:"mdi:cctv",calendar:"mdi:calendar"}[i]||"mdi:lightning-bolt-outline"}function ir(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function er(i,e){return e?.area_id?e.area_id:ir(i,e?.device_id).find(n=>n.area_id)?.area_id||null}function Re(i,e,t){if(!e||t.has(e)||!i?.states?.[e])return!1;let n=i?.entities?.[e];return!(n&&(n.hidden===!0||n.hidden_by!=null||n.disabled_by!=null||n.device_id&&ir(i,n.device_id).some(a=>a.disabled_by!=null)))}function ms(i){if(!i)return;if(typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){window.location.hash!==i&&(window.location.hash=i),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:i},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function tr(i,e,t=3500){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function xu(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function Su(i,e){if(e){if(e.startsWith("media_player.")){li(i,i._hass,e,{language:i._config?.language});return}i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}}function ku(i,e){let t=Number(i);if(Number.isNaN(t))return String(i??"");let n=t.toFixed(2);return e?`${n} ${e}`:n}function gn(i){if(!i)return"";let e=new Date(i);if(Number.isNaN(e.getTime()))return"";let t=String(e.getHours()).padStart(2,"0"),n=String(e.getMinutes()).padStart(2,"0");return`${t}:${n}`}var Aa=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._hassThrottleTimerId=null,this._stripOverflowCleanup=null,this._heightAnimTimerId=null,this._prevItemKeys=new Set,this._connectedAtMs=0,this._calendarEventsCache=null,this._calendarFetchInFlight=!1,this._calendarRefreshTimerId=null,this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,this._unavailableExpiryTimerId=null,this._unavailableExpiryTargetAt=0,this._attentionSourceId=Wn(),this._onAppForeground=()=>{!document.hidden&&this.isConnected&&this._hass&&this._evaluateAndRender(!1)},this._onAttentionSeen=()=>{this.isConnected&&this._hass&&this._evaluateAndRender(!1)}}connectedCallback(){this._connectedAtMs=Date.now(),this._prevItemKeys=new Set,window.addEventListener("focus",this._onAppForeground),document.addEventListener("visibilitychange",this._onAppForeground),window.addEventListener(Si,this._onAttentionSeen),this._hass&&this._config&&this._evaluateAndRender(!1)}disconnectedCallback(){this._prevItemKeys=new Set,this._connectedAtMs=0,Gn(this._attentionSourceId),window.removeEventListener("focus",this._onAppForeground),document.removeEventListener("visibilitychange",this._onAppForeground),window.removeEventListener(Si,this._onAttentionSeen),this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this._calendarRefreshTimerId!==null&&(window.clearInterval(this._calendarRefreshTimerId),this._calendarRefreshTimerId=null),this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0,this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=0,this.style.height="",this.style.transition="",this.style.overflow=""}_syncUnavailableExpiryTimer(e){if(!e||e<=0){this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimerId!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimerId=window.setTimeout(()=>{this._unavailableExpiryTimerId=null,this._unavailableExpiryTargetAt=0,!(!this.isConnected||!this._hass)&&this._evaluateAndRender(!1)},t)}_syncMediaPausedExpiryTimer(e){if(!e||e<=0){this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0;return}if(this._mediaPausedExpiryTimerId!==null&&this._mediaPausedExpiryTargetAt===e)return;this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this._mediaPausedExpiryTimerId=window.setTimeout(()=>{this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,!(!this.isConnected||!this._hass)&&this._evaluateAndRender(!1)},t)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"pills",label:"Pills"},{value:"grid",label:"Launcher grid"}]}}},{name:"card_surface",selector:{boolean:{}}},{name:"wrap_on_desktop",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return W(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){let n=t.find(r=>r.startsWith("scene.")||r.startsWith("script."))||t[0]||"";return{title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,items:n?[{entity:n,color:"primary"}]:[]}}setConfig(e){this._config={title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,excluded_entities:[],items:[],...e||{}},this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){if(this._hass=e,!(!this._config||!this.isConnected)){if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{this._hassThrottleTimerId=null,this.isConnected&&this._hass&&this._evaluateAndRender(!1)},200))}}_evaluateAndRender(e=!1){let t=this._resolveItems(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){return this._config.layout==="grid"?2:1}getGridOptions(){return this._config.layout==="grid"?{columns:"full",min_columns:6}:{columns:12,min_columns:6}}_parseCalendarBoundary(e){if(!e)return{timestampMs:Number.NaN,isAllDay:!1};let t=String(e).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t)){let[r,a,o]=t.split("-").map(Number);return{timestampMs:new Date(r,a-1,o,0,0,0,0).getTime(),isAllDay:!0}}return{timestampMs:new Date(t.includes("T")?t:t.replace(" ","T")).getTime(),isAllDay:!1}}_ensureCalendarEventsFresh(e){let t=this._hass;if(!t||typeof t.callWS!="function"||!Array.isArray(e)||e.length===0)return;let n=e.map(u=>{let p=t.states?.[u];return`${u}:${p?.state||""}:${p?.attributes?.message||""}:${p?.attributes?.start_time||""}`}).join("|"),r=Date.now(),a=this._calendarEventsCache&&this._calendarEventsCache.stateDigest===n&&r-this._calendarEventsCache.fetchedAtMs<3e5;if(this._calendarRefreshTimerId===null&&(this._calendarRefreshTimerId=window.setInterval(()=>{this.isConnected&&this._hass&&!document.hidden&&this._evaluateAndRender(!1)},6e4)),a||this._calendarFetchInFlight)return;this._calendarFetchInFlight=!0;let o=new Date(r),s=new Date(o.getFullYear(),o.getMonth(),o.getDate(),0,0,0,0),l=new Date(s.getTime()+48*60*60*1e3),d=u=>String(u).padStart(2,"0"),c=u=>`${u.getFullYear()}-${d(u.getMonth()+1)}-${d(u.getDate())}T${d(u.getHours())}:${d(u.getMinutes())}:${d(u.getSeconds())}`;t.callWS({type:"call_service",domain:"calendar",service:"get_events",service_data:{start_date_time:c(s),end_date_time:c(l)},target:{entity_id:e},return_response:!0}).then(u=>{let p=u?.response||u||{},h=[];for(let m of e){let g=p?.[m],f=Array.isArray(g?.events)?g.events:[];for(let b of f){let _=String(b?.summary||b?.message||"").trim();if(!_)continue;let y=this._parseCalendarBoundary(b?.start),v=this._parseCalendarBoundary(b?.end);if(Number.isNaN(y.timestampMs))continue;let w=y.isAllDay||v.isAllDay,x=w?y.timestampMs+864e5:y.timestampMs+36e5;h.push({calendarId:m,summary:_,startRaw:b?.start,startMs:y.timestampMs,endMs:Number.isNaN(v.timestampMs)?x:v.timestampMs,isAllDay:w})}}this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:h},this.isConnected&&this._evaluateAndRender(!0)}).catch(()=>{this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:null}}).finally(()=>{this._calendarFetchInFlight=!1})}_resolveDynamicItem(e,t,n){let r=this._hass;if(!r?.states)return null;let a=e.kind;if(a==="active_lights"){let s=(e.entities||[]).filter(d=>Re(r,d,n)).filter(d=>r.states[d]?.state==="on");if(s.length===0)return e.always_show?{name:e.name||W("live.active_lights",t),subtitle:W("live.all_lights_off",t),icon:"mdi:lightbulb-outline",color:"neutral",isActive:!1,tapAction:{type:"navigate",navigationPath:e.inactive_navigation_path||"lights"},holdAction:null}:null;let l=e.master_entity&&r.states[e.master_entity]?e.master_entity:s;return{name:e.name||W("live.active_lights",t),subtitle:W("live.lights_on_count",t,{count:s.length}),icon:e.icon||"mdi:lightbulb-on",color:"amber",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-lights"},holdAction:{type:"service",performAction:"light.turn_off",target:{entity_id:l}}}}if(a==="active_media"){let o=(e.entities||[]).filter(_=>Re(r,_,n)),s=Date.now(),l=new Map,d=_=>er(r,r.entities?.[_])||"",c=[];for(let _ of o){let y=r.states?.[_];if(!y)continue;let v=y.attributes||{},w=d(_),x=y.state,E=v.device_class==="tv";E&&w&&(l.has(w)||l.set(w,[]),l.get(w).push(String(x||"")));let S=x==="playing",M=x==="buffering",k=x==="paused",T=x==="idle",L=E&&x==="on";if(!S&&!M&&!k&&!T&&!L){Vt(_);continue}let $=tn(_),N=v.media_title||v.app_name||E&&v.source||"",I=!!String(N||"").trim(),P=N||((k||T)&&$?$.mediaTitle:""),R=(E?vt(r,_,P):null)?.name||P,q=v.app_name||"",Y=v.media_artist||v.media_series_title||"",X=Number(v.media_duration||0),B=!E&&Nn({isTv:E,source:v.source||"",mediaTitle:R,appName:q,mediaArtist:Y,mediaDuration:X});B&&(Vt(_),Rn(_,s));let J=k,H=0;if(k||T){let G=Dn({entityId:_,stateObject:y,isTv:E,isIdleState:T,isTvPassthrough:B,mediaTitle:R,mediaArtist:Y,mediaDuration:X,nowMs:s});if(!G.isActive)continue;J=!0,H=G.pausedExpiresAt}let V=Array.isArray(v.group_members)?v.group_members.filter(G=>typeof G=="string"):[];c.push({entityId:_,areaId:w,isTv:E,isTvOn:L,isPlaying:S,isBuffering:M,isPaused:J,isIdleState:T,hasOwnMediaTitle:I,pausedExpiresAt:H,isTvPassthrough:B,groupMembers:V,friendlyName:v.friendly_name||_,mediaTitle:R,mediaArtist:Y||(J&&$?$.mediaArtist:""),pictureUrl:v.entity_picture_local||v.entity_picture||(J&&$?$.pictureUrl:"")||"",source:v.source||""})}let u=new Map(c.map(_=>[_.entityId,_])),p=new Set;for(let _ of c)if(_.groupMembers.length>1){let y=_.groupMembers[0];if(y&&u.has(y))for(let v of _.groupMembers)v!==y&&p.add(v)}for(let _ of c){if(p.has(_.entityId)||_.isTv||!_.areaId||!_.isTvPassthrough)continue;let y=l.get(_.areaId);Array.isArray(y)&&y.length>0&&p.add(_.entityId)}Pn(c,p);let h=[];for(let _ of c)p.has(_.entityId)||(On(_,s),h.push(_));if(h.length===0)return null;let m=h.map(_=>_.entityId),g=jn(h),f=e.name||W("live.playing_now",t),b=W("live.media_active_count",t,{count:h.length});if(h.length===1){let _=h[0];f=_.friendlyName||f,_.mediaTitle?b=_.isPaused?`${W("live.media_paused",t)} \xB7 ${_.mediaTitle}`:String(_.mediaTitle):_.isPaused?b=W("live.media_paused",t):_.isTvOn?b=W("live.media_on",t):b=W("live.media_playing",t)}return{name:f,subtitle:b,icon:e.icon||"mdi:speaker-play",color:"green",isActive:!0,pausedExpiresAt:g,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-media"},holdAction:{type:"pause_all_media",entityIds:m}}}if(a==="energy_price"){let o=e.entity;if(!o||!r.states[o])return null;let s=r.states[o],l=s.attributes?.unit_of_measurement||"",d=ku(s.state,l),c=e.price_level_entity,u=c?String(r.states[c]?.state||"").toLowerCase():"",p=e.in_cheapest_window_entity,h=e.cheapest_window_entity,m=!!(p&&r.states[p]?.state==="on")||!!(h&&r.states[h]?.attributes?.is_active_now===!0),f=m?{color:"green",icon:"mdi:leaf",isActive:!0}:{low:{color:"green",icon:"mdi:leaf",isActive:!0},medium:{color:"amber",icon:"mdi:flash",isActive:!1},high:{color:"red",icon:"mdi:flash-alert",isActive:!0},extreme:{color:"purple",icon:"mdi:alert-octagon",isActive:!0}}[u]||{color:"primary",icon:"mdi:flash",isActive:!1},b=W("live.energy_price",t);if(m)b=W("live.cheapest_window_now",t);else if(u==="low")b=W("live.cheap_now",t);else{let y=(h&&r.states[h]?String(r.states[h]?.attributes?.time_window||"").trim():"").match(/(\d{1,2}:\d{2})/);if(y)b=W("live.cheapest_window_at",t,{time:y[1]});else if(e.remaining_lowest_entity&&r.states[e.remaining_lowest_entity]){let w=String(r.states[e.remaining_lowest_entity]?.attributes?.time_window||"").trim().match(/(\d{1,2}:\d{2})/);w&&(b=W("live.lowest_at",t,{time:w[1]}))}}return{name:e.name||d,subtitle:b,icon:f.icon,color:f.color,isActive:f.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#energy"},holdAction:{type:"navigate",navigationPath:e.hold_navigation_path||"energy"}}}if(a==="covers"){let o=(e.entities||[]).filter(c=>Re(r,c,n));if(o.length===0)return null;if(o.every(c=>r.states[c]?.attributes?.assumed_state===!0))return{name:e.name||W("live.blinds",t),subtitle:W("live.blinds_count",t,{count:o.length}),icon:"mdi:blinds",color:"blue",isActive:!1,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:"cover.close_cover",target:{entity_id:o}}};let l=o.filter(c=>{let u=r.states[c]?.state;return u==="open"||u==="opening"}),d=l.length>0;return{name:e.name||W("live.blinds",t),subtitle:d?W("live.blinds_open_count",t,{count:l.length}):W("live.blinds_all_closed",t),icon:d?"mdi:blinds-open":"mdi:blinds",color:d?"blue":"neutral",isActive:d,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:d?"cover.close_cover":"cover.open_cover",target:{entity_id:d?l:o}}}}if(a==="heating"){let s=(e.entities||[]).filter(l=>Re(r,l,n)).filter(l=>r.states[l]?.attributes?.hvac_action==="heating");return s.length===0?null:{name:e.name||W("live.heating",t),subtitle:W("live.heating_rooms_count",t,{count:s.length}),icon:"mdi:fire",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"climate"}}}if(a==="cameras"){let o=(e.entities||[]).filter(h=>Re(r,h,n));if(o.length===0)return Ye("cameras","",this._attentionSourceId),null;let l=(e.detection_entities||[]).filter(h=>Re(r,h,n)).filter(h=>r.states[h]?.state==="on"),d=l.length>0,c=d?l.slice().sort().join(","):"";Ye("cameras",c,this._attentionSourceId);let u=e.navigation_path!==void 0?e.navigation_path:"#cameras",p=e.hold_navigation_path!==void 0?e.hold_navigation_path:"security";return{name:e.name||W("live.cameras",t),subtitle:d?W("live.camera_activity",t):W("live.cameras_count",t,{count:o.length}),icon:"mdi:cctv",color:d?"red":"indigo",isActive:d,attentionKey:d?"cameras":"",attentionFingerprint:c,tapAction:u?{type:"navigate",navigationPath:u}:void 0,holdAction:p?{type:"navigate",navigationPath:p}:void 0}}if(a==="vehicles_attention"){let o=Array.isArray(e.vehicles)?e.vehicles:[],s=Number(e.low_battery_threshold??35),l=e.price_level_entity?String(r.states[e.price_level_entity]?.state||"").toLowerCase():"",d=!!(e.in_cheapest_window_entity&&r.states[e.in_cheapest_window_entity]?.state==="on"),c=l==="low"||d,u=Date.now(),p=6*60*60*1e3,h=[];for(let _ of o){let y=_.charging,v=_.climate,w=_.lock,x=_.doors_windows||[],E=_.location,S=_.plug,M=_.battery,k=_.charge_limit_min,T=_.time_to_arrival,L=_.distance_to_arrival,$=y&&Re(r,y,n)&&(r.states[y]?.state==="on"||String(r.states[y]?.state||"").toLowerCase()==="charging"),N=$||S&&Re(r,S,n)&&r.states[S]?.state==="on",I=v&&Re(r,v,n)&&!["off","unavailable","unknown"].includes(r.states[v]?.state),P=w&&Re(r,w,n)&&r.states[w]?.state==="unlocked",D=x.some(B=>Re(r,B,n)&&r.states[B]?.state==="on"),R=E&&r.states[E]?String(r.states[E].state):null,q=R===null||R==="home",Y=null;if(!q&&T&&Re(r,T,n)){let B=r.states[T]?.state;if(B&&!["unknown","unavailable","none",""].includes(String(B).toLowerCase())){let J=new Date(B).getTime();if(!Number.isNaN(J)&&J>u&&J-u<=p){let H=gn(B),V="";if(L&&Re(r,L,n)){let G=Number(r.states[L]?.state),ne=r.states[L]?.attributes?.unit_of_measurement||"km";!Number.isNaN(G)&&G>0&&(V=`${Math.round(G)} ${ne}`)}Y=V?W("live.vehicle_eta_distance",t,{time:H,distance:V}):W("live.vehicle_eta",t,{time:H})}}}let X=null;if(q&&!N&&M&&Re(r,M,n)){let B=Number(r.states[M]?.state),J=k&&r.states[k]?Number(r.states[k].state):NaN,H=Number.isNaN(J)?s:Math.max(s,J);!Number.isNaN(B)&&B>0&&B<H&&(X=Math.round(B))}D?h.push({vehicleSpec:_,reason:W("live.vehicle_open",t),color:"red",lockId:null}):P?h.push({vehicleSpec:_,reason:W("live.vehicle_unlocked",t),color:"orange",lockId:w}):$?h.push({vehicleSpec:_,reason:W("live.vehicle_charging",t),color:"green",lockId:null}):I?h.push({vehicleSpec:_,reason:W("live.vehicle_climate_on",t),color:"blue",lockId:null}):Y?h.push({vehicleSpec:_,reason:Y,color:"indigo",lockId:null}):X!==null&&h.push({vehicleSpec:_,reason:W(c?"live.vehicle_plug_in_cheap":"live.vehicle_plug_in",t,{level:X}),color:c?"green":"amber",lockId:null})}if(h.length===0)return Ye("vehicles_attention","",this._attentionSourceId),null;let g=h.filter(_=>_.color==="red"||_.color==="orange").map(_=>`${_.vehicleSpec.slug}:${_.color}:${_.reason}`).sort().join("|");Ye("vehicles_attention",g,this._attentionSourceId);let f=h[0],b=h.length===1;return{name:b?f.vehicleSpec.name:W("live.vehicles_attention_count",t,{count:h.length}),subtitle:b?f.reason:h.map(_=>_.reason).join(" \xB7 "),icon:f.vehicleSpec.icon||"mdi:car-electric",color:f.color,isActive:!0,attentionKey:g?"vehicles_attention":"",attentionFingerprint:g,tapAction:{type:"navigate",navigationPath:b?`vehicle_${f.vehicleSpec.slug}`:"vehicles"},holdAction:b&&f.lockId?{type:"service",performAction:"lock.lock",target:{entity_id:f.lockId}}:void 0}}if(a==="vehicle_preheat"){let o=e.weather_entity,s=Number(e.temp_threshold??5),l=o?r.states[o]:null,d=Number(l?.attributes?.temperature);if(!l||Number.isNaN(d)||d>=s)return null;let c=(T,L)=>{let $=String(T||"").match(/^(\d{1,2}):(\d{2})$/);return $?Number($[1])*60+Number($[2]):L},u=new Date,p=u.getHours()*60+u.getMinutes(),h=c(e.morning_start,5*60+30),m=c(e.morning_end,9*60+30),g=p>=h&&p<=m,f=Number(e.calendar_window_minutes??90)*60*1e3,b=(e.calendar_entities||[]).filter(T=>Re(r,T,n)),_=u.getTime(),y=null,v=1/0;for(let T of b){let L=r.states[T];if(!L||L.attributes?.all_day===!0)continue;let $=String(L.attributes?.start_time||"");if(!$||$.length<=10)continue;let N=new Date($).getTime();if(!Number.isNaN(N)&&N>=_&&N-_<=f&&N<v){v=N;let I=new Date(N);y=`${String(I.getHours()).padStart(2,"0")}:${String(I.getMinutes()).padStart(2,"0")}`}}if(!g&&!y)return null;let w=Number(e.preheat_cooldown_minutes??15),E=(Array.isArray(e.vehicles)?e.vehicles:[]).filter(T=>{if(!!!(T.climate&&Re(r,T.climate,n)||T.preheat_button&&Re(r,T.preheat_button,n)))return!1;let $=T.climate?r.states[T.climate]?.state:null;return $&&!["off","unavailable","unknown"].includes($)||T.hvac_binary&&r.states[T.hvac_binary]?.state==="on"||T.preheat_button&&xu(r.states[T.preheat_button]?.state,w)?!1:T.location&&r.states[T.location]?r.states[T.location].state==="home":!0});if(E.length===0)return null;let S=l.attributes?.temperature_unit||"\xB0C",M=`${Number(d.toFixed(1))} ${S}`,k;if(E.length===1){let T=E[0],L=W("confirm.preheat_vehicle",t,{name:T.name});T.preheat_button&&r.states[T.preheat_button]?k={type:"service",performAction:"button.press",target:{entity_id:T.preheat_button},confirmationText:L,toastMessage:W("toast.preheat_sent",t,{name:T.name})}:k={type:"service",performAction:"climate.turn_on",target:{entity_id:T.climate},confirmationText:L,toastMessage:W("toast.preheat_sent",t,{name:T.name})}}else k={type:"navigate",navigationPath:e.navigation_path||"#vehicle-preheat"};return{name:E.length===1?`${W("live.preheat_vehicle",t)} \xB7 ${E[0].name}`:W("live.preheat_vehicle",t),subtitle:y?W("live.preheat_before_event",t,{temp:M,time:y}):W("live.preheat_outside",t,{temp:M}),icon:"mdi:car-defrost-front",color:"blue",isActive:!0,tapAction:k,holdAction:{type:"navigate",navigationPath:"vehicles"}}}if(a==="calendar"){let o=(e.entities||[]).filter(m=>Re(r,m,n));if(o.length===0)return null;this._ensureCalendarEventsFresh(o);let s=Date.now(),l=new Date(s),d=new Date(l.getFullYear(),l.getMonth(),l.getDate(),0,0,0,0).getTime(),c=d+864e5,u=18*60*60*1e3,p=Array.isArray(this._calendarEventsCache?.events)?this._calendarEventsCache.events:null,h=null;if(p!==null){let m=[],g=[],f=[],b=[];for(let v of p)if(v.isAllDay)v.startMs<=d&&v.endMs>d?f.push(v):v.startMs>=c&&v.startMs-s<=u&&b.push(v);else{if(v.endMs<=s)continue;v.startMs<=s&&v.endMs>s?m.push(v):v.startMs>s&&v.startMs<c?g.push(v):v.startMs>=c&&v.startMs-s<=u&&b.push(v)}m.sort((v,w)=>v.endMs-w.endMs||v.startMs-w.startMs),g.sort((v,w)=>v.startMs-w.startMs),b.sort((v,w)=>(v.isAllDay===w.isAllDay?0:v.isAllDay?1:-1)||v.startMs-w.startMs);let _=m.length+g.length+f.length,y=_>1?` \xB7 ${W("live.calendar_more_today",t,{count:_-1})}`:"";if(m.length>0)h={message:m[0].summary,subtitle:`${W("live.calendar_now",t)}${y}`,isActive:!0};else if(g.length>0){let v=g[0],w=gn(v.startRaw);h={message:v.summary,subtitle:`${w}${y}`,isActive:!1}}else if(f.length>0)h={message:f[0].summary,subtitle:`${W("live.calendar_all_day",t)}${y}`,isActive:!0};else if(b.length>0){let v=b[0],w=v.isAllDay?W("live.calendar_tomorrow_all_day",t):W("live.calendar_tomorrow",t,{time:gn(v.startRaw)});h={message:v.summary,subtitle:w,isActive:!1}}}else{let m=null,g=null,f=null;for(let b of o){let _=r.states[b];if(!_)continue;let y=_.attributes?.message,v=_.attributes?.start_time,w=_.attributes?.all_day===!0;if(_.state==="on"&&y){w?g||(g={message:y,subtitle:W("live.calendar_all_day",t),isActive:!0}):m||(m={message:y,subtitle:W("live.calendar_now",t),isActive:!0});continue}if(y&&v){let x=this._parseCalendarBoundary(v),E=x.timestampMs;if(!Number.isNaN(E)&&E>=s&&E-s<=u&&(!f||E<f.startMs)){let S=E>=c,M=w||x.isAllDay,k=S?M?W("live.calendar_tomorrow_all_day",t):W("live.calendar_tomorrow",t,{time:gn(v)}):M?W("live.calendar_all_day",t):gn(v);f={message:y,subtitle:k,startMs:E,isActive:!1}}}}h=m||(f&&f.startMs<c?f:null)||g||f}return h?{name:h.message,subtitle:h.subtitle||W("live.calendar",t),icon:"mdi:calendar-clock",color:"indigo",isActive:h.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"calendar"}}:null}if(a==="security_perimeter"){let o=(e.entities||[]).filter(d=>Re(r,d,n));if(o.length===0)return null;let s=o.filter(d=>{let c=r.states[d]?.state;return c==="on"||c==="unlocked"||c==="open"}),l=s.length>0;return{name:e.name||W("live.perimeter",t),subtitle:l?W("live.perimeter_open",t,{count:s.length}):W("live.perimeter_clear",t),icon:l?"mdi:shield-alert":"mdi:shield-check",color:l?"red":"green",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="security_presence"){let o=(e.entities||[]).filter(d=>Re(r,d,n));if(o.length===0)return null;let s=o.filter(d=>r.states[d]?.state==="on"),l=s.length>0;return{name:e.name||W("live.presence",t),subtitle:l?W("live.presence_active",t,{count:s.length}):W("live.presence_quiet",t),icon:l?"mdi:motion-sensor":"mdi:motion-sensor-off",color:l?"amber":"neutral",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="indoor_air"){let o=(e.entities||[]).filter(f=>Re(r,f,n));if(o.length===0)return null;let s=Number(e.pm25_threshold??25),l=Number(e.co2_threshold??1e3),d=Number(e.humidity_threshold??72),c=(e.fan_entities||[]).filter(f=>Re(r,f,n)),u=null;for(let f of o){let b=r.states[f],_=Number(b?.state);if(Number.isNaN(_))continue;let y=String(b.attributes?.device_class||"").toLowerCase(),v=0,w="",x="mdi:air-filter",E="orange";if(y==="pm25"&&_>=s?(v=3+_/s,w=W("live.high_pm25",t,{value:Math.round(_)}),x="mdi:air-filter",E=_>=s*2?"red":"orange"):y==="carbon_dioxide"&&_>=l?(v=3+_/l,w=W("live.high_co2",t,{value:Math.round(_)}),x="mdi:molecule-co2",E=_>=l*1.5?"red":"orange"):y==="aqi"&&_>=100?(v=3+_/100,w=W("live.high_aqi",t,{value:Math.round(_)}),x="mdi:air-filter",E=_>=150?"red":"orange"):y==="humidity"&&_>=d&&(v=1+_/d,w=W("live.high_humidity",t,{value:Math.round(_)}),x="mdi:water-percent-alert",E=_>=d+10?"orange":"blue"),v>0&&(!u||v>u.severity)){let S=r.entities?.[f],M=er(r,S),k=M&&r.areas?.[M]?.name||"";u={sensorId:f,areaId:M,name:k||b.attributes?.friendly_name||W("live.indoor_air",t),subtitle:w,icon:x,color:E,severity:v}}}if(!u)return Ye("indoor_air","",this._attentionSourceId),oa("indoor_air:"),null;let p=u.color==="red"||u.color==="orange",h=p?`${u.sensorId}:${u.color}`:"",m=u.areaId?`indoor_air:${u.areaId}`:"indoor_air";Ye("indoor_air",h,this._attentionSourceId),oa("indoor_air:",p&&u.areaId?m:""),u.areaId&&Ye(m,h,this._attentionSourceId);let g=null;return u.areaId&&(g=c.find(f=>er(r,r.entities?.[f])===u.areaId&&r.states[f]?.state==="off")||null),{name:u.name,subtitle:u.subtitle,icon:u.icon,color:u.color,isActive:!0,attentionKey:p?m:"",attentionFingerprint:h,tapAction:u.areaId?{type:"navigate",navigationPath:`room_${u.areaId}`}:{type:"more-info",entityId:u.sensorId},holdAction:g?{type:"service",performAction:"fan.turn_on",target:{entity_id:g},toastMessage:W("toast.turned_on",t,{name:r.states[g]?.attributes?.friendly_name||g})}:{type:"more-info",entityId:u.sensorId}}}if(a==="active_appliances"){let o=(e.entities||[]).filter(u=>Re(r,u,n));if(o.length===0)return null;let s=[];for(let u of o){let p=u.split(".")[0],h=r.states[u],m=String(h?.state||"").toLowerCase();if(!(p==="fan"&&m==="on"||p==="vacuum"&&["cleaning","returning"].includes(m)||p==="lawn_mower"&&["mowing","returning"].includes(m)))continue;let f=r.entities?.[u],b=er(r,f),_="live.appliance_running";m==="cleaning"?_="live.appliance_cleaning":m==="mowing"?_="live.appliance_mowing":m==="returning"&&(_="live.appliance_returning");let y="mdi:air-purifier";p==="vacuum"?y="mdi:robot-vacuum":p==="lawn_mower"&&(y="mdi:robot-mower"),s.push({entityId:u,domain:p,areaId:b,name:h.attributes?.friendly_name||u,icon:h.attributes?.icon||y,subtitle:W(_,t)})}if(s.length===0)return null;let l=s[0],d=s.length===1,c;return d&&(c={type:"service",performAction:l.domain==="fan"?"fan.turn_off":l.domain==="vacuum"?"vacuum.return_to_base":"lawn_mower.dock",target:{entity_id:l.entityId},toastMessage:W("toast.turned_off",t,{name:l.name})}),{name:d?l.name:W("live.appliances",t),subtitle:d?l.subtitle:W("live.appliances_active_count",t,{count:s.length}),icon:l.icon,color:"teal",isActive:!0,tapAction:d&&l.areaId?{type:"navigate",navigationPath:`room_${l.areaId}`}:d?{type:"more-info",entityId:l.entityId}:{type:"navigate",navigationPath:"climate"},holdAction:c}}if(a==="system_attention"){let o=Number(e.low_battery_threshold??20),s=e.show_updates!==!1,l=e.show_unavailable!==!1,d=Tt(e),c=Date.now(),u=Mt(r,e),p=new Set(e.excluded_devices||[]),h=new Set(e.excluded_areas||[]),m=new Set(e.excluded_labels||[]),g=0,f=100,b=0,_=0,y=0,v=!1;for(let[M,k]of Object.entries(r.states||{})){if(n.has(M))continue;let T=r.entities?.[M];if(T&&(T.hidden===!0||T.hidden_by!=null||T.disabled_by!=null))continue;let L=ir(r,T?.device_id);if(L.some(P=>P.disabled_by!=null||p.has(P.id)))continue;let $=T?.area_id||L.find(P=>P.area_id)?.area_id||null;if($&&h.has($)||m.size>0&&[...Array.isArray(T?.labels)?T.labels:[],...L.flatMap(D=>Array.isArray(D.labels)?D.labels:[])].some(D=>m.has(D)))continue;let N=k?.state,I=k?.attributes?.device_class;if(l&&N==="unavailable"&&!Ct(M,T,k,L,u)){let P=At(k,d,c);P.isEligible?_+=1:P.expiresAtMs&&(y===0||P.expiresAtMs<y)&&(y=P.expiresAtMs)}if(s&&M.startsWith("update.")&&N==="on"&&(b+=1),M.startsWith("sensor.")&&I==="battery"){let P=Number(N);!Number.isNaN(P)&&P<=o&&(g+=1,P<f&&(f=Math.round(P)))}else M.startsWith("binary_sensor.")&&I==="battery"&&N==="on"&&(g+=1,f=Math.min(f,o));M.startsWith("sensor.")&&M.includes("backup")&&M.includes("manager_state")&&N==="error"&&(v=!0)}this._syncUnavailableExpiryTimer(y);let w=(g>0?1:0)+(b>0?1:0)+(_>0?1:0)+(v?1:0);if(w===0)return Ye("system_attention","",this._attentionSourceId),null;let x=g>0||v||_>0,E=x?`bat:${g}|unavail:${_}|bak:${v?1:0}`:"";if(Ye("system_attention",E,this._attentionSourceId),w===1)return g>0?{name:W("live.low_battery",t),subtitle:g===1?W("live.low_battery_single",t,{level:f}):W("live.low_battery_multi",t,{count:g,level:f}),icon:"mdi:battery-alert",color:"red",isActive:!0,attentionKey:"system_attention",attentionFingerprint:E,tapAction:{type:"navigate",navigationPath:"system_batteries"},holdAction:{type:"navigate",navigationPath:"system"}}:b>0?{name:W("live.updates",t),subtitle:W("live.updates_ready",t,{count:b}),icon:"mdi:update",color:"blue",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_updates"},holdAction:{type:"navigate",navigationPath:"system"}}:_>0?{name:W("live.unavailable",t),subtitle:W("live.unavailable_count",t,{count:_}),icon:"mdi:cloud-off-outline",color:"orange",isActive:!0,attentionKey:"system_attention",attentionFingerprint:E,tapAction:{type:"navigate",navigationPath:"system_unavailable"},holdAction:{type:"navigate",navigationPath:"system"}}:{name:W("live.backup_issue",t),subtitle:W("live.backup_error",t),icon:"mdi:cloud-alert-outline",color:"red",isActive:!0,attentionKey:"system_attention",attentionFingerprint:E,tapAction:{type:"navigate",navigationPath:"/config/backup"}};let S=g+b+_+(v?1:0);return{name:W("live.system",t),subtitle:W("live.system_attention_count",t,{count:S}),icon:"mdi:alert-circle-outline",color:g>0||v?"red":"orange",isActive:!0,attentionKey:x?"system_attention":"",attentionFingerprint:E,tapAction:{type:"navigate",navigationPath:"system"}}}if(a==="alerts"){let s=(e.entities||[]).filter(p=>Re(r,p,n)).filter(p=>r.states[p]?.state==="on");if(s.length===0)return Ye("alerts","",this._attentionSourceId),null;let l=s.slice().sort().join(",");Ye("alerts",l,this._attentionSourceId);let d=s.length===1?s[0]:null,c=W("live.alert",t),u=W("live.alerts_count",t,{count:s.length});if(d){let p=r.entities?.[d],h=ir(r,p?.device_id),m=p?.area_id||h.find(b=>b.area_id)?.area_id||null,g=m&&r.areas?.[m]?.name?r.areas[m].name:"",f=r.states[d]?.attributes?.friendly_name||W("live.alert",t);c=f,g&&!f.toLowerCase().includes(g.toLowerCase())&&(u=g)}return{name:c,subtitle:u,icon:"mdi:alert-circle",color:"red",isActive:!0,attentionKey:"alerts",attentionFingerprint:l,tapAction:d?{type:"more-info",entityId:d}:{type:"navigate",navigationPath:e.navigation_path||"security"}}}if(a==="weather_alerts"){let o=zi(r,{home_weather_entity:e.home_weather_entity||null,locations:e.locations||[],home_alert_min_level:e.min_level||"yellow",excluded_entities:e.excluded_entities||this._config.excluded_entities||[],excluded_labels:e.excluded_labels||[],vehicle_label:e.vehicle_label||"vehicle"});if(o.warnings.length===0)return Ye("weather_alerts","",this._attentionSourceId),null;let s=Hi(o);Ye("weather_alerts",s,this._attentionSourceId);let l=o.warnings[0],d=hn(o.highestLevel),c=W(`live.weather_level_${o.highestLevel}`,t),u=l.regionName||l.locationName||"",p=W("live.weather_alert",t),h="";if(o.warnings.length===1)p=l.event||l.headline||p,h=[u,c].filter(Boolean).join(" \xB7 ");else{let m=W("live.weather_alerts_count",t,{count:o.warnings.length});h=[u,m].filter(Boolean).join(" \xB7 ")}return{name:p,subtitle:h,icon:Qn(l.type,o.highestLevel),color:d.launcherColor,isActive:!0,attentionKey:"weather_alerts",attentionFingerprint:s,tapAction:{type:"navigate_weather",navigationPath:e.navigation_path||"#weather",weatherEntityId:o.targetLocationEntityId},holdAction:{type:"navigate_weather",navigationPath:e.hold_navigation_path||"weather",weatherEntityId:o.targetLocationEntityId}}}return null}_resolveItems(){let e=Array.isArray(this._config.items)?this._config.items:[],t=this._hass,n=Ta(this._config,t),r=new Set(this._config.excluded_entities||[]),a=[];for(let s=0;s<e.length;s+=1){let l=e[s];if(!l)continue;if(typeof l=="object"&&l.kind){let v=this._resolveDynamicItem(l,n,r);v&&a.push({index:a.length,itemKey:`${l.kind}:${l.entity||s}`,...v});continue}let d=typeof l=="string"?{entity:l}:{...l||{}},c=d.entity||null;if(c&&t?.states&&!Re(t,c,r))continue;let u=c?t?.states?.[c]:null,p=c?c.split(".")[0]:"",h=d.name||u?.attributes?.friendly_name||c||`Action ${s+1}`,m=d.icon||u?.attributes?.icon||wu(p),g=!!(u&&(u.state==="on"||u.state==="playing"||u.state==="open"||d.active_state&&u.state===d.active_state)),f=p==="scene"?"purple":p==="light"?"amber":"primary",b=d.color||f,_;d.navigation_path?_={type:"navigate",navigationPath:d.navigation_path}:d.perform_action?_={type:"service",performAction:d.perform_action,target:d.target||null,data:d.data||null}:d.select_option&&c?_={type:"service",performAction:`${p}.select_option`,target:{entity_id:c},data:{option:d.select_option}}:c&&(_={type:"entity_default",entityId:c,domain:p,label:h});let y;d.hold_navigation_path?y={type:"navigate",navigationPath:d.hold_navigation_path}:d.hold_perform_action?y={type:"service",performAction:d.hold_perform_action,target:d.hold_target||null,data:d.hold_data||null}:c&&(y={type:"more-info",entityId:c}),a.push({index:a.length,itemKey:c||d.navigation_path||`static:${s}`,entityId:c,domain:p,name:h,subtitle:d.subtitle||"",icon:m,color:b,isActive:g,tapAction:_,holdAction:y})}let o=a.reduce((s,l)=>l.pausedExpiresAt>0&&(s===0||l.pausedExpiresAt<s)?l.pausedExpiresAt:s,0);this._syncMediaPausedExpiryTimer(o);for(let s of a)s.attentionKey&&s.attentionFingerprint?s.hasUnseenAttention=!Kn(s.attentionKey,s.attentionFingerprint):s.hasUnseenAttention=!1;return a}_serializeActionDigest(e){if(!e)return"";let t=e.target?.entity_id?Array.isArray(e.target.entity_id)?e.target.entity_id.join(","):String(e.target.entity_id):"",n=Array.isArray(e.entityIds)?e.entityIds.join(","):"";return[e.type||"",e.navigationPath||"",e.weatherEntityId||"",e.entityId||"",e.performAction||"",t,n].join("~")}_computeSignature(e=null){let t=Ta(this._config,this._hass),r=(Array.isArray(e)?e:this._resolveItems()).map(a=>`${a.index}:${a.name}:${a.subtitle||""}:${a.color}:${a.icon}:${a.isActive?1:0}:${a.hasUnseenAttention?1:0}:${this._serializeActionDigest(a.tapAction)}:${this._serializeActionDigest(a.holdAction)}`).join("|");return`${t}#${this._config.layout}#${this._config.card_surface?1:0}#${r}`}_runAction(e,t="light"){if(e){if(vu(t),e.type==="navigate"){ms(e.navigationPath);return}if(e.type==="navigate_weather"){e.weatherEntityId&&Yn(e.weatherEntityId,{targetMode:"any",ttlMs:5e3}),ms(e.navigationPath);return}if(e.type==="more-info"){Su(this,e.entityId);return}if(this._hass){if(e.type==="pause_all_media"){let n=e.entityIds||[],r=[],a=[];for(let o of n){let s=this._hass.states?.[o];s?.attributes?.device_class==="tv"&&s.state==="on"?r.push(o):a.push(o)}if(a.length>0){let o=Date.now();for(let s of a)si(s,o,"");this._hass.callService("media_player","media_pause",{entity_id:a})}r.length>0&&this._hass.callService("media_player","turn_off",{entity_id:r});return}if(e.type==="service"&&e.performAction){if(e.confirmationText){Kt(this,{action:"perform-action",perform_action:e.performAction,...e.target?{target:e.target}:{},...e.data?{data:e.data}:{},confirmation:{text:e.confirmationText}});return}let[n,r]=String(e.performAction).split(".");n&&r&&(this._hass.callService(n,r,{...e.target?e.target:{},...e.data?e.data:{}}),e.toastMessage&&tr(this,e.toastMessage,4e3));return}if(e.type==="entity_default"&&e.entityId){let n=e.domain,r=Ta(this._config,this._hass),a=e.label||this._hass.states?.[e.entityId]?.attributes?.friendly_name||e.entityId;n==="scene"?(this._hass.callService("scene","turn_on",{entity_id:e.entityId}),tr(this,W("toast.action_sent",r,{name:a}),3e3)):n==="script"?(this._hass.callService("script","turn_on",{entity_id:e.entityId}),tr(this,W("toast.action_sent",r,{name:a}),3e3)):n==="button"?(this._hass.callService("button","press",{entity_id:e.entityId}),tr(this,W("toast.action_sent",r,{name:a}),3e3)):this._hass.callService("homeassistant","toggle",{entity_id:e.entityId})}}}}_bindInteractionHandlers(e){this.shadowRoot.querySelectorAll("[data-item-index]").forEach(t=>{let n=Number(t.getAttribute("data-item-index")),r=e[n];if(!r)return;let a=!1,o=0,s=0,l=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};t.addEventListener("pointerdown",d=>{d.button!==0||!r.holdAction||(a=!1,o=d.clientX,s=d.clientY,l(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,a=!0,r.attentionKey&&r.attentionFingerprint&&ui(r.attentionKey,r.attentionFingerprint),this._runAction(r.holdAction,"medium")},520))}),t.addEventListener("pointermove",d=>{this._holdTimerId!==null&&(Math.abs(d.clientX-o)>10||Math.abs(d.clientY-s)>10)&&l()}),t.addEventListener("pointerup",l),t.addEventListener("pointercancel",l),t.addEventListener("pointerleave",l),t.addEventListener("contextmenu",d=>{r.holdAction&&d.preventDefault()}),t.addEventListener("click",d=>{if(a){d.preventDefault(),d.stopPropagation(),a=!1;return}r.attentionKey&&r.attentionFingerprint&&ui(r.attentionKey,r.attentionFingerprint),this._runAction(r.tapAction,"light")})})}_render(e=null){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let t=this.isConnected?this.getBoundingClientRect().height:0,n=this._prevItemKeys,r=Array.isArray(e)?e:this._resolveItems(),a=this._config.layout==="grid",o=this._config.card_surface===!0;if(this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this.style.transition="",this.style.height="",this.style.overflow="",r.length===0){this._prevItemKeys=new Set,this.style.display="none",this.shadowRoot.innerHTML="";return}this.style.display="block";let s=this._connectedAtMs>0&&Date.now()-this._connectedAtMs>1e3,l=r.map(h=>{let m=ps[h.color]||ps.primary,g=h.isActive?`background: ${m.activeBg}; border-color: ${m.activeBorder};`:"",f=`color: ${m.fg};`,_=s&&n.size>0&&h.itemKey&&!n.has(h.itemKey)?"tile-enter":"",y=h.hasUnseenAttention?"tile-attention":"",v=h.hasUnseenAttention?`--mj-attention-ring: ${m.activeBorder};`:"";if(a){let w=`background: ${m.iconBg}; color: ${m.fg};`,x=h.subtitle?`<span class="grid-subtitle">${qi(h.subtitle)}</span>`:"";return`
            <button
              type="button"
              class="launcher-tile ${h.isActive?"active":""} ${_} ${y}"
              data-item-index="${h.index}"
              style="${g}${v}"
              aria-pressed="${h.isActive?"true":"false"}"
            >
              <span class="tile-icon-badge" style="${w}">
                <ha-icon icon="${qi(h.icon)}"></ha-icon>
              </span>
              <span class="tile-text">
                <span class="grid-title">${qi(h.name)}</span>
                ${x}
              </span>
            </button>
          `}return`
          <button
            type="button"
            class="launcher-pill ${h.isActive?"active":""} ${_}"
            data-item-index="${h.index}"
            style="${g}"
            aria-pressed="${h.isActive?"true":"false"}"
          >
            <ha-icon icon="${qi(h.icon)}" style="${f}"></ha-icon>
            <span class="pill-label">${qi(h.name)}</span>
          </button>
        `}).join("");this._prevItemKeys=new Set(r.map(h=>h.itemKey).filter(Boolean));let d=this._config.title?`<div class="launcher-title">${qi(this._config.title)}</div>`:"",c=a?"launcher-grid":`pill-strip ${this._config.wrap_on_desktop!==!1?"wrap-desktop":""}`,u=`
      ${d}
      <div class="${c}">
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
    `;let p=this.shadowRoot.querySelector(".pill-strip");if(p&&(this._stripOverflowCleanup=Ft(p)),this._bindInteractionHandlers(r),s&&t>0&&this.isConnected){let h=this.getBoundingClientRect().height;h>0&&Math.abs(h-t)>4&&(this.style.height=`${t}px`,this.style.overflow="hidden",this.offsetHeight,this.style.transition="height 260ms cubic-bezier(0.2, 0, 0, 1)",this.style.height=`${h}px`,this._heightAnimTimerId=window.setTimeout(()=>{this._heightAnimTimerId=null,this.style.transition="",this.style.height="",this.style.overflow=""},280))}}};customElements.get("mj-quick-launcher-card")||customElements.define("mj-quick-launcher-card",Aa);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-quick-launcher-card")||window.customCards.push({type:"mj-quick-launcher-card",name:"MJ Quick launcher",description:"Native-look frameless quick launcher pills and dynamic live status grid.",preview:!0});var $a={en:{"card.name":"MJ Scene card","card.description":"Native scene card with live extracted light-color gradient and palette dots.","meta.lights_count":"{count} lights","meta.activated":"Activated","toast.activated":"Scene activated: {name}","editor.entity":"Scene entity","editor.name":"Name (optional)","editor.subtitle":"Subtitle (optional)","editor.icon":"Icon (optional)"},da:{"card.name":"MJ Scenekort","card.description":"Scenekort i native stil med automatisk farvegradient og farvepalet fra scenens lys.","meta.lights_count":"{count} lys","meta.activated":"Aktiveret","toast.activated":"Scene aktiveret: {name}","editor.entity":"Scene-entitet","editor.name":"Navn (valgfrit)","editor.subtitle":"Undertitel (valgfrit)","editor.icon":"Ikon (valgfrit)"}},vs="mj_scene_palettes_v2",gs=100,_n=new Map,nr=new Map,rr=null,fn=[[156,39,176],[92,107,192]];function Ma(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function ar(i,e="en",t={}){let r=($a[e]||$a.en)[i]??$a.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Ca(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function fs(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Eu(i){let e=Math.max(1500,Math.min(8e3,Number(i)||3e3))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[Math.round(Math.max(0,Math.min(255,t))),Math.round(Math.max(0,Math.min(255,n))),Math.round(Math.max(0,Math.min(255,r)))]}function Tu(i,e){let t=(Number(i)%360+360)%360,n=Math.max(0,Math.min(100,Number(e)))/100,r=1,a=r*n,o=a*(1-Math.abs(t/60%2-1)),s=r-a,l=0,d=0,c=0;return t<60?[l,d,c]=[a,o,0]:t<120?[l,d,c]=[o,a,0]:t<180?[l,d,c]=[0,a,o]:t<240?[l,d,c]=[0,o,a]:t<300?[l,d,c]=[o,0,a]:[l,d,c]=[a,0,o],[Math.round((l+s)*255),Math.round((d+s)*255),Math.round((c+s)*255)]}function _s(i){if(!i||i.state!=="on")return null;let e=i.rgb_color;if(Array.isArray(e)&&e.length===3)return[Number(e[0]),Number(e[1]),Number(e[2])];let t=i.hs_color;if(Array.isArray(t)&&t.length===2)return Tu(t[0],t[1]);let n=i.color_temp_kelvin;return n!=null&&!Number.isNaN(Number(n))?Eu(n):[255,193,7]}function bs(i){return Math.max(i[0],i[1],i[2])-Math.min(i[0],i[1],i[2])}function Au(i,e){return Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2])}function ys(i,e=4){let t=[...i].sort((r,a)=>bs(a)-bs(r)),n=[];for(let r of t)if(!n.some(a=>Au(a,r)<46)&&(n.push(r),n.length>=e))break;return n}function ht(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function $u(i){let e=i&&i.length>0?i:fn;return e.length===1?`radial-gradient(circle at 18% 20%, ${ht(e[0],.28)} 0%, ${ht(e[0],.08)} 60%, transparent 100%)`:e.length===2?[`radial-gradient(circle at 12% 18%, ${ht(e[0],.3)} 0%, transparent 65%)`,`radial-gradient(circle at 88% 82%, ${ht(e[1],.28)} 0%, transparent 65%)`,`linear-gradient(135deg, ${ht(e[0],.14)} 0%, ${ht(e[1],.14)} 100%)`].join(", "):e.length===3?[`radial-gradient(circle at 12% 18%, ${ht(e[0],.3)} 0%, transparent 58%)`,`radial-gradient(circle at 88% 22%, ${ht(e[1],.26)} 0%, transparent 58%)`,`radial-gradient(circle at 52% 92%, ${ht(e[2],.26)} 0%, transparent 62%)`].join(", "):[`radial-gradient(circle at 10% 15%, ${ht(e[0],.3)} 0%, transparent 54%)`,`radial-gradient(circle at 90% 15%, ${ht(e[1],.28)} 0%, transparent 54%)`,`radial-gradient(circle at 88% 90%, ${ht(e[2],.26)} 0%, transparent 54%)`,`radial-gradient(circle at 12% 90%, ${ht(e[3],.26)} 0%, transparent 54%)`].join(", ")}function ws(){if(rr!==null)return rr;let i=Mn(vs,{});return rr=i&&typeof i=="object"?{...i}:{},rr}function Mu(i){if(_n.has(i))return _n.get(i);let t=ws()[i];return t&&Array.isArray(t.colors)?(_n.set(i,t),t):null}function Cu(i,e){let t={colors:e.colors,onCount:e.onCount,savedAt:Date.now()};_n.set(i,t);let n=ws();n[i]=t;let r=Object.keys(n);if(r.length>gs){let a=r.sort((o,s)=>(n[s]?.savedAt||0)-(n[o]?.savedAt||0));for(let o of a.slice(gs))delete n[o]}Cn(vs,n)}var La=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._palette=null,this._onLightsCount=null,this._activatedFlash=!1,this._flashTimer=null,this._holdTimerId=null,this._lastRenderSignature="",this._loadedSceneId=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._flashTimer!==null&&(window.clearTimeout(this._flashTimer),this._flashTimer=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:["scene","script"]}}},{name:"name",selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{name:"icon",selector:{icon:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ar(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("scene."))||"",name:"",subtitle:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-scene-card");this._config={name:"",subtitle:"",icon:"",colors:null,...e},this._palette=null,this._onLightsCount=null,this._loadedSceneId="",this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let n=e?.states?.[this._config.entity]?.attributes?.id||"";n&&n!==this._loadedSceneId&&this._ensurePaletteLoaded();let r=this._computeSignature();r!==this._lastRenderSignature&&(this._lastRenderSignature=r,this._render())}getCardSize(){return 1}getGridOptions(){return{columns:6,min_columns:4}}async _ensurePaletteLoaded(){let e=this._hass,t=this._config.entity,n=e?.states?.[t];if(!n)return;if(Array.isArray(this._config.colors)&&this._config.colors.length>0){this._palette=this._config.colors;return}let r=n.attributes?.id;if(!r||!t.startsWith("scene.")||typeof e.callApi!="function")return;let a=String(r),o=Mu(a);if(o){this._loadedSceneId=a,(this._palette!==o.colors||this._onLightsCount!==o.onCount)&&(this._palette=o.colors,this._onLightsCount=o.onCount,this._lastRenderSignature="",this._render());return}if(nr.has(a)){let d=await nr.get(a);d&&this.isConnected&&this._config.entity===t&&(this._loadedSceneId=a,this._palette=d.colors,this._onLightsCount=d.onCount,this._lastRenderSignature="",this._render());return}let s=(async()=>{try{let c=(await e.callApi("GET",`config/scene/config/${r}`))?.entities||{},u=[],p=0;for(let[g,f]of Object.entries(c))if(g.startsWith("light.")&&f?.state==="on"){p+=1;let b=_s(f);b&&u.push(b)}let h=ys(u,4),m={colors:h.length>0?h:fn,onCount:p};return Cu(a,m),m}catch{let d={colors:fn,onCount:null};return _n.set(a,d),d}finally{nr.delete(a)}})();nr.set(a,s);let l=await s;l&&this.isConnected&&this._config.entity===t&&(this._loadedSceneId=a,this._palette=l.colors,this._onLightsCount=l.onCount,this._lastRenderSignature="",this._render())}_resolvePaletteFallback(){if(this._palette&&this._palette.length>0)return this._palette;let e=this._hass?.states?.[this._config.entity],t=Array.isArray(e?.attributes?.entity_id)?e.attributes.entity_id:[],n=[];for(let a of t){if(!a.startsWith("light."))continue;let o=this._hass?.states?.[a];if(o?.state==="on"){let s=_s({state:"on",rgb_color:o.attributes?.rgb_color,hs_color:o.attributes?.hs_color,color_temp_kelvin:o.attributes?.color_temp_kelvin});s&&n.push(s)}}let r=ys(n,4);return r.length>0?r:fn}_computeSignature(){let e=Ma(this._config,this._hass),t=this._hass?.states?.[this._config.entity],n=(this._palette||[]).map(r=>r.join(",")).join("|");return`${e}|${t?.attributes?.friendly_name||""}|${t?.attributes?.icon||""}|${n}|${this._onLightsCount}|${this._activatedFlash?1:0}`}_activateScene(){if(!this._hass||!this._config.entity)return;fs("light");let e=this._config.entity.split(".")[0];this._hass.callService(e==="script"?"script":"scene","turn_on",{entity_id:this._config.entity});let t=Ma(this._config,this._hass),n=this._config.name||this._hass.states?.[this._config.entity]?.attributes?.friendly_name||this._config.entity;this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:ar("toast.activated",t,{name:n}),duration:3e3},bubbles:!0,composed:!0})),this._activatedFlash=!0,this._lastRenderSignature="",this._render(),this._flashTimer!==null&&window.clearTimeout(this._flashTimer),this._flashTimer=window.setTimeout(()=>{this._flashTimer=null,this._activatedFlash=!1,this._lastRenderSignature="",this._render()},1400)}_openMoreInfo(){fs("medium"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let e=Ma(this._config,this._hass),t=this._hass?.states?.[this._config.entity]||null,n=this._config.name||t?.attributes?.friendly_name||this._config.entity,r=this._config.icon||t?.attributes?.icon||(this._config.entity.startsWith("script.")?"mdi:play-circle-outline":"mdi:palette-outline"),a=this._resolvePaletteFallback(),o=a[0]||fn[0],s=$u(a),l=ht(o,this._activatedFlash?.65:.34),d=this._config.subtitle||"";this._activatedFlash?d=ar("meta.activated",e):!d&&this._onLightsCount!==null&&this._onLightsCount>0&&(d=ar("meta.lights_count",e,{count:this._onLightsCount}));let c=a.slice(0,4).map(f=>`<span class="swatch-dot" style="background: rgb(${f[0]}, ${f[1]}, ${f[2]}); box-shadow: 0 0 6px ${ht(f,.55)};"></span>`).join("");this.shadowRoot.innerHTML=`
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
          background: ${ht(o,.24)};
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
            <ha-icon icon="${Ca(r)}"></ha-icon>
          </span>
          <span class="swatch-row" aria-hidden="true">${c}</span>
        </div>
        <div class="text-block">
          <span class="scene-name">${Ca(n)}</span>
          ${d?`<span class="scene-subtitle">${Ca(d)}</span>`:""}
        </div>
      </ha-card>
    `;let u=this.shadowRoot.getElementById("scene-surface");if(!u)return;let p=!1,h=0,m=0,g=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};u.addEventListener("pointerdown",f=>{f.button===0&&(p=!1,h=f.clientX,m=f.clientY,g(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,p=!0,this._openMoreInfo()},520))}),u.addEventListener("pointermove",f=>{this._holdTimerId!==null&&(Math.abs(f.clientX-h)>10||Math.abs(f.clientY-m)>10)&&g()}),u.addEventListener("pointerup",g),u.addEventListener("pointercancel",g),u.addEventListener("pointerleave",g),u.addEventListener("contextmenu",f=>f.preventDefault()),u.addEventListener("keydown",f=>{(f.key==="Enter"||f.key===" ")&&(f.preventDefault(),this._activateScene())}),u.addEventListener("click",f=>{if(p){f.preventDefault(),f.stopPropagation(),p=!1;return}this._activateScene()})}};customElements.get("mj-scene-card")||customElements.define("mj-scene-card",La);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-scene-card")||window.customCards.push({type:"mj-scene-card",name:"MJ Scene card",description:"Native scene card with live extracted light-color gradient background and palette dots.",preview:!0});var Ia={en:{"card.name":"MJ Sensors card","card.description":"Filterable sensor directory embedding native HA tile cards with trend graphs and device names.","filter.all":"All","filter.temperature":"Temperature","filter.illuminance":"Illuminance","filter.humidity":"Humidity","filter.air_quality":"Air quality","filter.power_energy":"Power & energy","filter.battery":"Battery","filter.other":"Other","sort.by_area":"By area","sort.by_value":"Highest first","group.other_areas":"Other sensors","empty.no_sensors":"No sensors match this filter","search.placeholder":"Search sensors...","search.toggle":"Search sensors","search.clear":"Clear search","editor.show_filters":"Show device class filters","editor.include_vehicles":"Include vehicle sensors"},da:{"card.name":"MJ Sensorkort","card.description":"Filtrerbar sensoroversigt med \xE6gte HA tile-kort, trend-grafer og enhedsnavne.","filter.all":"Alle","filter.temperature":"Temperatur","filter.illuminance":"Lysniveau","filter.humidity":"Fugtighed","filter.air_quality":"Luftkvalitet","filter.power_energy":"Str\xF8m & energi","filter.battery":"Batteri","filter.other":"\xD8vrige","sort.by_area":"Efter rum","sort.by_value":"H\xF8jest f\xF8rst","group.other_areas":"\xD8vrige sensorer","empty.no_sensors":"Ingen sensorer matcher dette filter","search.placeholder":"S\xF8g i sensorer...","search.toggle":"S\xF8g i sensorer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis device class-filtre","editor.include_vehicles":"Medtag bilsensorer"}},xs=["all","temperature","illuminance","humidity","air_quality","power_energy","battery","other"],Lu=new Set(["aqi","pm25","pm10","carbon_dioxide","carbon_monoxide","volatile_organic_compounds","volatile_organic_compounds_parts","nitrogen_dioxide","ozone"]),Iu=new Set(["power","energy","current","voltage","apparent_power","reactive_power","monetary"]),Pa={temperature:{haColor:"red",icon:"mdi:thermometer",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.14)"},illuminance:{haColor:"purple",icon:"mdi:brightness-6",color:"var(--purple-color, #ab47bc)",bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)"},humidity:{haColor:"light-blue",icon:"mdi:water-percent",color:"var(--info-color, #03a9f4)",bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.14)"},air_quality:{haColor:"teal",icon:"mdi:air-filter",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"},power_energy:{haColor:"amber",icon:"mdi:flash",color:"var(--state-light-active-color, #ffc107)",bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)"},battery:{haColor:"green",icon:"mdi:battery",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"},other:{haColor:"primary",icon:"mdi:eye-outline",color:"var(--primary-color, #03a9f4)",bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)"}},Ss="mj_sensors_filter_v1",ks="mj_sensors_sort_v1",Nu=new Set(["area","value"]),or=null;function Es(){if(!or)if(typeof window.loadCardHelpers=="function")or=window.loadCardHelpers().catch(()=>(or=null,null));else return Promise.resolve(null);return or}function Pu(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function bn(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Qt(i,e="en"){return(Ia[e]||Ia.en)[i]??Ia.en[i]??i}function Ue(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Na(i,e){let t=String(i||"").trim();if(!e||!t)return t;if(t.toLowerCase().startsWith(e.toLowerCase())){let n=t.slice(e.length).replace(/^[\s\-–:]+/,"").trim();if(n)return n.charAt(0).toUpperCase()+n.slice(1)}return t}function Ru(i){let e=String(i||"").toLowerCase();return e==="temperature"?"temperature":e==="illuminance"?"illuminance":e==="humidity"?"humidity":Lu.has(e)?"air_quality":Iu.has(e)?"power_energy":e==="battery"?"battery":"other"}function Du(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Ou(i){return i===null?Pa.battery:i<=20?{haColor:"red",icon:"mdi:battery-alert",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"}:i<=45?{haColor:"amber",icon:"mdi:battery-medium",color:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"}:{haColor:"green",icon:"mdi:battery-high",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"}}function ju(i,e="en"){let t=new Date(i);if(Number.isNaN(t.getTime()))return i;let n=String(t.getHours()).padStart(2,"0"),r=String(t.getMinutes()).padStart(2,"0"),a=`${n}:${r}`,o=new Date,s=new Date(o.getFullYear(),o.getMonth(),o.getDate()).getTime(),l=new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),d=Math.round((l-s)/864e5);if(d===0)return a;if(d===-1)return e==="da"?`I g\xE5r ${a}`:`Yesterday ${a}`;if(d===1)return e==="da"?`I morgen ${a}`:`Tomorrow ${a}`;try{let c=e==="da"?"da-DK":"en-GB";return`${new Intl.DateTimeFormat(c,{day:"numeric",month:"short"}).format(t)} ${a}`}catch{return`${t.getDate()}/${t.getMonth()+1} ${a}`}}function Ts(i,e="en"){let t=i?.state,n=i?.attributes?.unit_of_measurement||"",r=String(i?.attributes?.device_class||"").toLowerCase();if(t==null||t==="unknown"||t==="unavailable")return{display:String(t||"\u2014"),numeric:null};let a=String(t).trim();if(r==="timestamp"||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a))return{display:ju(a,e),numeric:null};let o=Number(a);if(!Number.isNaN(o)&&a!==""){let d;return n==="%"||n==="lx"||Math.abs(o)>=100?d=String(Math.round(o)):d=String(Number(o.toFixed(1))),{display:n==="%"?`${d}%`:`${d} ${n}`.trim(),numeric:o}}let s=a.replace(/_/g," ");return{display:s.length>0&&s===s.toLowerCase()?s.charAt(0).toUpperCase()+s.slice(1):s,numeric:null}}var Ra=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._cardHelpers=null,this._tileCache=new Map,this._activeFilter=ri(Ss,xs,"all"),this._sortMode=ri(ks,Nu,"area"),this._searchOpen=!1,this._searchQuery="",this._lastLayoutSignature="",this._hassThrottleTimer=null,this._stripOverflowCleanup=null,this._cachedSiblingsEntitiesRef=null,this._cachedSiblingsDevicesRef=null,this._cachedSiblingsByDeviceId=new Map}connectedCallback(){this._cardHelpers||Es().then(e=>{e&&!this._cardHelpers&&(this._cardHelpers=e,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))})}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._tileCache.clear()}_writeStorage(e,t){Ii(e,t)}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}},{name:"include_vehicles",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Qt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0,include_vehicles:!1}}setConfig(e){this._config={show_filters:!0,include_vehicles:!1,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastLayoutSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(this.shadowRoot){this.shadowRoot.querySelectorAll(".tile-slot").forEach(n=>{let r=n.firstElementChild;r&&"hass"in r&&(r.hass=e)});let t=bn(this._config,e);this.shadowRoot.querySelectorAll(".metric-row-val[data-entity-id]").forEach(n=>{let r=n.getAttribute("data-entity-id"),a=r?e.states?.[r]:null;if(a){let{display:o}=Ts(a,t);n.textContent!==o&&(n.textContent=o)}})}if(!this._lastLayoutSignature){this._lastLayoutSignature=this._computeLayoutSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeLayoutSignature();t!==this._lastLayoutSignature&&(this._lastLayoutSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectSensors(){let e=this._hass;if(!e?.states||!e?.entities)return[];let t=new Set(this._config.excluded_entities||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=new Map;Object.values(e.areas||{}).forEach((l,d)=>{l?.area_id&&a.set(l.area_id,d)});let o=new Map;Object.values(e.floors||{}).forEach((l,d)=>{l?.floor_id&&o.set(l.floor_id,d)});let s=[];for(let[l,d]of Object.entries(e.entities)){if(!l.startsWith("sensor.")||t.has(l)||d?.hidden===!0||d?.hidden_by!=null||d?.disabled_by!=null||d?.entity_category==="diagnostic"||d?.entity_category==="config")continue;let c=[],u=d?.device_id||null,p=new Set;for(;u&&!p.has(u)&&c.length<6;){p.add(u);let R=e.devices?.[u];if(!R)break;c.push(R),u=R.parent_device_id||null}let h=c[0]||null,m=c[c.length-1]||h;if(c.some(R=>R.disabled_by!=null))continue;let g=[...Array.isArray(d?.labels)?d.labels:[],...c.flatMap(R=>Array.isArray(R.labels)?R.labels:[])];if(g.some(R=>r.has(R))||this._config.include_vehicles!==!0&&g.some(R=>String(R).toLowerCase().includes("vehicle")))continue;let f=c.find(R=>R.area_id)?.area_id||null,b=d?.area_id||f;if(b&&n.has(b))continue;let _=e.states[l];if(!_||_.state==="unknown"||_.state==="unavailable")continue;let y=_.attributes?.device_class||"",v=Ru(y),{display:w,numeric:x}=Ts(_,bn(this._config,e)),E=x!==null&&!!(_.attributes?.unit_of_measurement||_.attributes?.state_class),S=b?e.areas?.[b]:null,M=S?.name||"",k=S?.floor_id&&o.has(S.floor_id)?o.get(S.floor_id):999,T=b&&a.has(b)?a.get(b):999,L=_.attributes?.friendly_name||l,$=d?.name||d?.original_name||L,N=Na($,M),I=m?.name_by_user||m?.name||h?.name_by_user||h?.name||"",P=Na(I,M),D=v==="battery"?Ou(x):Pa[v]||Pa.other;s.push({entityId:l,deviceId:m?.id||d?.device_id||"",name:N,deviceName:P,friendlyName:L,areaId:b,areaName:M,floorRank:k,areaRank:T,category:v,display:w,numeric:x,hasGraph:E,icon:_.attributes?.icon||D.icon,haColor:D.haColor,color:D.color,bg:D.bg})}return s}_resolveTileTitle(e,t){let n=e.deviceName&&e.deviceName.length<=28?e.deviceName:e.name;return this._activeFilter!=="all"&&this._activeFilter!=="other"?t&&e.areaName?`${e.areaName} \xB7 ${n}`:n:t&&e.areaName?`${e.areaName} \xB7 ${n}`:n}_getDeviceSiblingsIndex(e){let t=e?.entities||null,n=e?.devices||null;if(this._cachedSiblingsEntitiesRef===t&&this._cachedSiblingsDevicesRef===n)return this._cachedSiblingsByDeviceId;let r=new Map;if(t)for(let[a,o]of Object.entries(t)){if(!o||o.disabled_by!=null||!o.device_id)continue;let s=Du(e,o.device_id);for(let l of s)r.has(l.id)||r.set(l.id,[]),r.get(l.id).push({entityId:a,entry:o})}return this._cachedSiblingsEntitiesRef=t,this._cachedSiblingsDevicesRef=n,this._cachedSiblingsByDeviceId=r,r}_resolveDeviceHeaderAppearance(e,t,n){let r=this._hass,a=String(t||"").toLowerCase(),o=n[0]?.entityId?r?.entities?.[n[0].entityId]:null,s=String(o?.platform||"").toLowerCase();if(e&&r?.entities){let d=new Set,c=new Set,u="",p=this._getDeviceSiblingsIndex(r).get(e)||[];for(let{entityId:h,entry:m}of p){let g=h.split(".")[0];d.add(g);let f=r.states?.[h];if(g==="fan"&&(f?.attributes?.icon||m.icon)&&(u=f?.attributes?.icon||m.icon),g==="binary_sensor"){let b=f?.attributes?.device_class||"";b&&c.add(b)}}if(d.has("fan")){let h=a.includes("purifier")||a.includes("luftrenser")||a.includes("air");return{icon:u||(h?"mdi:air-purifier":"mdi:fan"),color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"}}if(d.has("climate"))return{icon:"mdi:thermostat",color:"#ef5350",bg:"rgba(239, 83, 80, 0.16)"};if(d.has("camera"))return{icon:"mdi:cctv",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("media_player"))return{icon:"mdi:speaker",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(d.has("light"))return{icon:"mdi:lightbulb",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(d.has("lock"))return{icon:"mdi:lock",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("cover"))return{icon:"mdi:window-shutter",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("vacuum"))return{icon:"mdi:robot-vacuum",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(d.has("lawn_mower"))return{icon:"mdi:robot-mower",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(c.has("presence")||c.has("occupancy")||c.has("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(c.has("door")||c.has("window")||c.has("opening"))return{icon:"mdi:door",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("device_tracker"))return{icon:"mdi:cellphone",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"}}if(s==="backup"||a.includes("backup"))return{icon:"mdi:cloud-check-outline",color:"#29b6f6",bg:"rgba(41, 182, 246, 0.16)"};if(a.includes("energi")||a.includes("energy")||a.includes("power")||a.includes("tariff")||n.every(d=>d.category==="power_energy"))return{icon:"mdi:lightning-bolt",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(a.includes("presence")||a.includes("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(a.includes("purifier")||a.includes("air quality"))return{icon:"mdi:air-purifier",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(a.includes("weather")||a.includes("vejr"))return{icon:"mdi:weather-partly-cloudy",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};let l=n[0];return{icon:l?.icon||"mdi:chip",color:l?.color||"var(--secondary-text-color)",bg:l?.bg||"rgba(127, 127, 127, 0.14)"}}_buildDeviceSensorCard(e,t){let n=document.createElement("div");n.className="device-sensor-card";let r={temperature:1,humidity:2,air_quality:3,illuminance:4,power_energy:5,other:6,battery:7},a=[...t].sort((d,c)=>(r[d.category]||9)-(r[c.category]||9)||d.name.localeCompare(c.name)),o=a.find(d=>d.deviceId)?.deviceId||null,s=this._resolveDeviceHeaderAppearance(o,e,a),l=a.map(d=>{let c=Na(d.name,e)||d.name;return`
          <button
            type="button"
            class="metric-row"
            data-entity-id="${Ue(d.entityId)}"
            title="${Ue(d.friendlyName)}"
          >
            <span class="metric-row-icon" style="color:${d.color};">
              <ha-icon icon="${Ue(d.icon)}"></ha-icon>
            </span>
            <span class="metric-row-label">${Ue(c)}</span>
            <span class="metric-row-val" data-entity-id="${Ue(d.entityId)}">${Ue(d.display)}</span>
          </button>
        `}).join("");return n.innerHTML=`
      <div class="device-card-head">
        <span class="device-card-badge" style="background:${s.bg}; color:${s.color};">
          <ha-icon icon="${Ue(s.icon)}"></ha-icon>
        </span>
        <span class="device-card-title">${Ue(e)}</span>
        <span class="device-card-count">${a.length}</span>
      </div>
      <div class="metric-list">${l}</div>
    `,n.querySelectorAll(".metric-row").forEach(d=>{d.addEventListener("click",()=>{let c=d.getAttribute("data-entity-id");c&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:c},bubbles:!0,composed:!0}))})}),n}_computeLayoutSignature(){let e=bn(this._config,this._hass),t=this._collectSensors(),n=this._sortMode==="value"?[...t].sort((r,a)=>(a.numeric??-1/0)-(r.numeric??-1/0)).map(r=>`${r.entityId}:${r.haColor}`).join("|"):t.map(r=>`${r.entityId}:${r.haColor}`).sort().join("|");return`${e}#${this._cardHelpers?1:0}#${this._activeFilter}#${this._sortMode}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_getOrCreateNativeTile(e,t){if(!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function")return null;let n=this._resolveTileTitle(e,t),r=`${e.entityId}|${n}|${e.haColor}|${e.hasGraph?1:0}`,a=this._tileCache.get(r);if(!a){let o={type:"tile",entity:e.entityId,name:n,color:e.haColor};e.hasGraph&&(o.features_position="bottom",o.features=[{type:"trend-graph"}]);try{a=this._cardHelpers.createCardElement(o),this._tileCache.set(r,a)}catch{return null}}return this._hass&&(a.hass=this._hass),a}_createFallbackTile(e,t){let n=document.createElement("button");n.type="button",n.className="fallback-tile";let r=this._resolveTileTitle(e,t);return n.innerHTML=`
      <span class="fallback-icon" style="background: ${e.bg}; color: ${e.color};">
        <ha-icon icon="${Ue(e.icon)}"></ha-icon>
      </span>
      <div class="fallback-info">
        <span class="fallback-name">${Ue(r)}</span>
        <span class="fallback-value">${Ue(e.display)}</span>
      </div>
    `,n.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0}))}),n}_buildTileSlot(e,t){let n=document.createElement("div");n.className="tile-slot";let r=this._getOrCreateNativeTile(e,t)||this._createFallbackTile(e,t);return n.appendChild(r),n}_renderResultsInto(e,t,n){e.innerHTML="";let r=this._searchQuery.trim().toLowerCase(),a=t.filter(c=>this._activeFilter!=="all"&&c.category!==this._activeFilter?!1:r?c.name.toLowerCase().includes(r)||c.deviceName.toLowerCase().includes(r)||c.areaName.toLowerCase().includes(r)||c.friendlyName.toLowerCase().includes(r):!0);if(a.length===0){let c=document.createElement("div");c.className="empty-state",c.textContent=Qt("empty.no_sensors",n),e.appendChild(c);return}if(this._sortMode==="value"){let c=[...a].sort((p,h)=>p.numeric!==null&&h.numeric!==null?h.numeric-p.numeric:p.numeric!==null?-1:h.numeric!==null?1:p.friendlyName.localeCompare(h.friendlyName)),u=document.createElement("div");u.className="sensor-grid";for(let p of c)u.appendChild(this._buildTileSlot(p,!0));e.appendChild(u);return}let o=[...a].sort((c,u)=>c.floorRank-u.floorRank||c.areaRank-u.areaRank||c.name.localeCompare(u.name)),s=new Map,l=!1;for(let c of o){let u=c.areaId?this._hass?.areas?.[c.areaId]:null,p=u?.floor_id?this._hass?.floors?.[u.floor_id]:null;p&&(l=!0);let h=p?.floor_id||"__other_floor__";s.has(h)||s.set(h,{floorId:p?.floor_id||null,floorTitle:p?.name||Qt("group.other_areas",n),floorIcon:p?Pu(p):"mdi:home-group",areas:new Map});let m=s.get(h),g=c.areaId||"__other__";if(!m.areas.has(g)){let f=u?.icon||"mdi:home-outline";m.areas.set(g,{title:c.areaName||Qt("group.other_areas",n),icon:c.areaId?f:"mdi:home-group",isUnassigned:!c.areaId,items:[]})}m.areas.get(g).items.push(c)}let d=this._activeFilter==="all"&&this._sortMode==="area";for(let c of s.values()){let u=document.createElement("div");if(u.className="floor-section",l){let p=document.createElement("div");p.className="floor-heading",p.innerHTML=`<ha-icon icon="${Ue(c.floorIcon)}"></ha-icon><span>${Ue(c.floorTitle)}</span>`,u.appendChild(p)}for(let p of c.areas.values()){let h=document.createElement("div");if(h.className="area-group",!(l&&!c.floorId&&p.isUnassigned&&c.areas.size===1)){let f=document.createElement("div");f.className="group-heading",f.innerHTML=`<ha-icon icon="${Ue(p.icon)}"></ha-icon><span>${Ue(p.title)}</span>`,h.appendChild(f)}let g=document.createElement("div");if(g.className="sensor-grid",d){let f=new Map,b=[];for(let y of p.items)y.deviceId&&y.deviceName?(f.has(y.deviceId)||f.set(y.deviceId,{name:y.deviceName,items:[]}),f.get(y.deviceId).items.push(y)):b.push(y);let _=[];for(let y of f.values())y.items.length>=2?_.push(y):b.push(...y.items);_.sort((y,v)=>y.name.localeCompare(v.name));for(let y of _)g.appendChild(this._buildDeviceSensorCard(y.name,y.items));for(let y of b)g.appendChild(this._buildTileSlot(y,!1))}else for(let f of p.items)g.appendChild(this._buildTileSlot(f,!1));h.appendChild(g),u.appendChild(h)}e.appendChild(u)}}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=bn(this._config,this._hass),n=this._collectSensors();this._renderResultsInto(e,n,t)}_render(){if(!this.shadowRoot)return;this._cardHelpers||Es().then(b=>{b&&!this._cardHelpers&&(this._cardHelpers=b,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))});let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=bn(this._config,this._hass),s=this._collectSensors(),l=new Map;for(let b of s)l.set(b.category,(l.get(b.category)||0)+1);let d=xs.filter(b=>b==="all"||(l.get(b)||0)>0);this._hass?.states&&!d.includes(this._activeFilter)&&(this._activeFilter="all");let c=this._config.show_filters!==!1?`
          <div class="toolbar">
            <div class="filter-strip">
              ${d.map(b=>{let _=b==="all"?s.length:l.get(b)||0;return`
                    <button type="button" class="filter-chip ${this._activeFilter===b?"active":""}" data-filter="${b}">
                      <span>${Ue(Qt(`filter.${b}`,o))}</span>
                      <span class="chip-count">${_}</span>
                    </button>
                  `}).join("")}
            </div>
            <div class="toolbar-actions">
              <button type="button" class="sort-btn" id="toggle-sort">
                <ha-icon icon="${this._sortMode==="value"?"mdi:sort-numeric-descending":"mdi:floor-plan"}"></ha-icon>
                <span>${Ue(Qt(this._sortMode==="value"?"sort.by_value":"sort.by_area",o))}</span>
              </button>
              <button
                type="button"
                class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                id="toggle-search"
                aria-label="${Ue(Qt("search.toggle",o))}"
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
                    value="${Ue(this._searchQuery)}"
                    placeholder="${Ue(Qt("search.placeholder",o))}"
                  />
                  <button type="button" class="search-clear" id="clear-search" aria-label="${Ue(Qt("search.clear",o))}">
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
    `;let u=this.shadowRoot.querySelector(".results-container");u&&this._renderResultsInto(u,s,o),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let p=this.shadowRoot.querySelector(".filter-strip");p&&(e>0&&(p.scrollLeft=e),this._stripOverflowCleanup=Ft(p),e>0&&window.requestAnimationFrame(()=>{p.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(b=>{b.addEventListener("click",()=>{let _=b.getAttribute("data-filter")||"all";this._activeFilter=_,this._writeStorage(Ss,_),this._lastLayoutSignature="",this._render()})});let h=this.shadowRoot.getElementById("toggle-sort");h&&h.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"value":"area",this._writeStorage(ks,this._sortMode),this._lastLayoutSignature="",this._render()});let m=this.shadowRoot.getElementById("toggle-search");m&&m.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastLayoutSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let g=this.shadowRoot.getElementById("search-input");if(g){if(n&&(g.focus(),r!==null&&a!==null))try{g.setSelectionRange(r,a)}catch{}g.addEventListener("input",()=>{this._searchQuery=g.value||"",this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}),g.addEventListener("keydown",b=>{b.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastLayoutSignature="",this._render())})}let f=this.shadowRoot.getElementById("clear-search");f&&f.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let b=this.shadowRoot.getElementById("search-input");b&&(b.value="",b.focus()),this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastLayoutSignature="",this._render()})}};customElements.get("mj-sensors-card")||customElements.define("mj-sensors-card",Ra);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-sensors-card")||window.customCards.push({type:"mj-sensors-card",name:"MJ Sensors card",description:"Native filterable sensor directory embedding HA tile cards with trend graphs, device names, and 2-4 col grid.",preview:!0});var Da={en:{"card.name":"MJ System health","card.description":"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.","editor.mode":"Display mode","editor.low_battery_threshold":"Low battery threshold (%)","editor.max_items_per_group":"Max items per group (attention mode)","editor.show_heading":"Show section heading","editor.unavailable_min_minutes":"Unavailable cooldown (minutes)","editor.ignore_vehicle_unavailable":"Ignore unavailable vehicle entities","editor.ignore_expected_unavailable":"Ignore expected unavailable sensors","heading.attention":"Needs attention","heading.updates":"Updates","heading.unavailable":"Unavailable","heading.other_area":"Other","status.all_healthy":"All systems healthy","status.all_healthy_sub":"No pending updates, low batteries, or unavailable entities.","status.no_updates":"No pending updates","status.no_updates_sub":"Everything is up to date.","status.no_unavailable":"No unavailable entities","status.no_unavailable_sub":"All monitored devices are responding.","status.unavailable":"Unavailable","status.low_battery":"Low battery","status.update_available":"Update available","status.installing":"Installing...","status.backup_error":"Backup error","status.backup_attention":"Attention needed","action.more_batteries":"+{count} more low batteries","action.more_updates":"+{count} more updates","action.more_unavailable":"+{count} more unavailable","action.view_all":"View all"},da:{"card.name":"MJ Systemstatus","card.description":"Live overblik over ventende opdateringer, lave batterier, utilg\xE6ngelige enheder og backupstatus.","editor.mode":"Visningstilstand","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.max_items_per_group":"Maks elementer pr. gruppe","editor.show_heading":"Vis sektionsoverskrift","editor.unavailable_min_minutes":"Ventetid f\xF8r utilg\xE6ngelig (minutter)","editor.ignore_vehicle_unavailable":"Ignorer utilg\xE6ngelige bil-entiteter","editor.ignore_expected_unavailable":"Ignorer forventet utilg\xE6ngelige sensorer","heading.attention":"Kr\xE6ver opm\xE6rksomhed","heading.updates":"Opdateringer","heading.unavailable":"Utilg\xE6ngelige","heading.other_area":"\xD8vrige","status.all_healthy":"Alt k\xF8rer normalt","status.all_healthy_sub":"Ingen ventende opdateringer, lave batterier eller utilg\xE6ngelige enheder.","status.no_updates":"Ingen ventende opdateringer","status.no_updates_sub":"Alt er opdateret.","status.no_unavailable":"Ingen utilg\xE6ngelige enheder","status.no_unavailable_sub":"Alle overv\xE5gede enheder svarer.","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","status.update_available":"Opdatering klar","status.installing":"Installerer...","status.backup_error":"Backup-fejl","status.backup_attention":"Kr\xE6ver opm\xE6rksomhed","action.more_batteries":"+{count} flere lave batterier","action.more_updates":"+{count} flere opdateringer","action.more_unavailable":"+{count} flere utilg\xE6ngelige","action.view_all":"Vis alle"}};function Hu(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase().startsWith("da")?"da":"en"}function Ce(i,e="en",t={}){let r=(Da[e]||Da.en)[i]??Da.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Et(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function As(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Fu(i){if(!i)return;As("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Bu(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function $s(i,e=""){let t=String(i||"").trim();if(!t)return"";if(e){let n=e.trim().toLowerCase();if(t.toLowerCase().startsWith(n)&&t.length>n.length){let a=t.slice(n.length).replace(/^[\s\-–—·:]+/,"").trim();a.length>=2&&(t=a.charAt(0).toUpperCase()+a.slice(1))}}return t}function Ms(i){if(!Array.isArray(i)||i.length===0)return"";let e=i[0],t=i[i.length-1];return(t?.name_by_user||t?.name||e?.name_by_user||e?.name||"").trim()}function zu(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=Ms(n),s=a;return o&&!a.toLowerCase().includes(o.toLowerCase())&&a.toLowerCase()!==t.toLowerCase()&&(s=`${o} ${a}`),$s(s,t)||a}function qu(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=Ms(n),s=$s(o||a,t);return s.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||s||a}function Vu(i,e=!1){if(i===null||Number.isNaN(i))return"mdi:battery-alert";if(i<=10)return e?"mdi:battery-charging-10":"mdi:battery-alert-variant-outline";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return e?`mdi:battery-charging-${t}`:t===100?"mdi:battery":`mdi:battery-${t}`}function Uu(i,e,t="mdi:alert-circle-outline"){let n=i?.states?.[e],r=i?.entities?.[e];if(n?.attributes?.icon)return n.attributes.icon;if(r?.icon)return r.icon;let a=e.split(".")[0],o=n?.attributes?.device_class;return a==="update"?"mdi:package-up":a==="light"?"mdi:lightbulb":a==="switch"?"mdi:toggle-switch":a==="climate"?"mdi:thermostat":a==="media_player"?"mdi:speaker":a==="camera"?"mdi:cctv":a==="cover"?"mdi:window-shutter":a==="lock"?"mdi:lock":a==="binary_sensor"?o==="motion"||o==="occupancy"?"mdi:motion-sensor":o==="door"||o==="window"?"mdi:door":o==="battery"?"mdi:battery-alert":"mdi:radiobox-marked":a==="sensor"?o==="battery"?"mdi:battery-alert":o==="temperature"?"mdi:thermometer":o==="humidity"?"mdi:water-percent":o==="power"||o==="energy"?"mdi:flash":o==="timestamp"||o==="duration"?"mdi:clock-outline":"mdi:eye-outline":t}var Oa=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0}static getConfigForm(){return{schema:[{name:"mode",selector:{select:{mode:"dropdown",options:["attention","updates","unavailable"]}}},{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:1,mode:"slider"}}},{name:"max_items_per_group",selector:{number:{min:2,max:20,step:1,mode:"box"}}},{name:"unavailable_min_minutes",selector:{number:{min:0,max:120,step:1,mode:"box"}}},{name:"show_heading",selector:{boolean:{}}},{name:"ignore_vehicle_unavailable",selector:{boolean:{}}},{name:"ignore_expected_unavailable",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ce(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0}}setConfig(e){this._config={mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render(!0)}connectedCallback(){this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass&&this._render(!1)},t)}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}getCardSize(){return 3}getGridOptions(){return{columns:"full"}}_collectHealthData(){let e=this._hass,t=this._config,n=t.mode||"attention",r=n==="attention"||n==="updates",a=n==="attention",o=n==="attention"||n==="unavailable",s=Number(t.low_battery_threshold??20),l=r&&t.show_updates!==!1,d=o&&t.show_unavailable!==!1,c=Tt(t),u=Date.now(),p=d?Mt(e,t):null,h=a?Or(t):null,m=new Set(t.excluded_entities||[]),g=new Set(t.excluded_devices||[]),f=new Set(t.excluded_areas||[]),b=new Set(t.excluded_labels||[]),_=[],y=[],v=[],w=0,x=null;for(let[E,S]of Object.entries(e?.states||{})){if(m.has(E))continue;let M=S?.state,k=S?.attributes?.device_class,T=l&&E.startsWith("update.")&&M==="on",L=a&&k==="battery"&&(E.startsWith("sensor.")||E.startsWith("binary_sensor.")),$=d&&M==="unavailable",N=n==="attention"&&E.startsWith("sensor.")&&E.includes("backup")&&E.includes("manager_state")&&M==="error";if(!T&&!L&&!$&&!N)continue;let I=e.entities?.[E];if(I&&(I.hidden===!0||I.hidden_by!=null||I.disabled_by!=null))continue;let P=Bu(e,I?.device_id);if(P.some(B=>B.disabled_by!=null||g.has(B.id)))continue;let D=I?.area_id||P.find(B=>B.area_id)?.area_id||null;if(D&&f.has(D)||b.size>0&&[...Array.isArray(I?.labels)?I.labels:[],...P.flatMap(J=>Array.isArray(J.labels)?J.labels:[])].some(J=>b.has(J)))continue;let R=D&&e?.areas?.[D]?.name?e.areas[D].name:"",q=D&&e?.areas?.[D]?.icon?e.areas[D].icon:"",Y=zu(e,E,R,P),X=L?qu(e,E,R,P):Y;if(T){let B=S?.attributes?.installed_version||"",J=S?.attributes?.latest_version||"",H=!!S?.attributes?.in_progress;_.push({entityId:E,displayName:Y,areaId:D,areaName:R,installedVersion:B,latestVersion:J,inProgress:H,picture:S?.attributes?.entity_picture||""})}if(L&&!jr(E,I,P,h))if(E.startsWith("sensor.")){let B=String(M??"").trim(),J=B!==""?Number(B):Number.NaN;!Number.isNaN(J)&&J<=s&&y.push({entityId:E,displayName:X,areaId:D,areaName:R,level:Math.round(J),icon:Vu(J,!1)})}else E.startsWith("binary_sensor.")&&M==="on"&&y.push({entityId:E,displayName:X,areaId:D,areaName:R,level:null,icon:"mdi:battery-alert"});if($&&!Ct(E,I,S,P,p)){let B=At(S,c,u);B.isEligible?v.push({entityId:E,displayName:Y,areaId:D,areaName:R,areaIcon:q,icon:Uu(e,E,"mdi:cloud-off-outline")}):B.expiresAtMs&&(w===0||B.expiresAtMs<w)&&(w=B.expiresAtMs)}E.startsWith("sensor.")&&E.includes("backup")&&E.includes("manager_state")&&M==="error"&&(x={entityId:E,displayName:Y})}return _.sort((E,S)=>E.displayName.localeCompare(S.displayName)),y.sort((E,S)=>{let M=E.level===null?-1:E.level,k=S.level===null?-1:S.level;return M!==k?M-k:E.displayName.localeCompare(S.displayName)}),v.sort((E,S)=>E.displayName.localeCompare(S.displayName)),{updates:_,lowBatteries:y,unavailable:v,backupErrorEntity:x,soonestUnavailableExpiryMs:w}}_openMoreInfo(e){e&&(As("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=Hu(this._config,this._hass),n=this._config.mode||"attention",r=Math.max(2,Number(this._config.max_items_per_group??6)),a=this._config.show_heading!==!1,{updates:o,lowBatteries:s,unavailable:l,backupErrorEntity:d,soonestUnavailableExpiryMs:c}=this._collectHealthData();this._syncUnavailableExpiryTimer(c);let u=[t,n,r,a?1:0,o.map(y=>`${y.entityId}:${y.latestVersion}:${y.inProgress?1:0}`).join(","),s.map(y=>`${y.entityId}:${y.level}`).join(","),l.map(y=>y.entityId).join(","),d?d.entityId:""].join("|");if(!e&&u===this._lastSignature)return;this._lastSignature=u;let p=({entityId:y="",navPath:v="",title:w,subtitle:x,icon:E,tone:S="neutral",showAlertDot:M=!1,fullWidth:k=!1})=>`
      <ha-card
        class="health-tile tone-${S} ${k?"full-span":""}"
        tabindex="0"
        role="button"
        ${y?`data-entity-id="${Et(y)}"`:""}
        ${v?`data-nav-path="${Et(v)}"`:""}
        aria-label="${Et(w)}"
      >
        <div class="tile-icon">
          <ha-icon icon="${Et(E)}"></ha-icon>
          ${M?'<span class="alert-badge"><ha-icon icon="mdi:exclamation"></ha-icon></span>':""}
        </div>
        <div class="tile-body">
          <div class="tile-title">${Et(w)}</div>
          ${x?`<div class="tile-subtitle">${Et(x)}</div>`:""}
        </div>
        ${v?'<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>':""}
      </ha-card>
    `,h=(y,v)=>`
      <ha-card class="healthy-card">
        <div class="tile-icon tone-green-icon">
          <ha-icon icon="mdi:shield-check-outline"></ha-icon>
        </div>
        <div class="tile-body">
          <div class="tile-title">${Et(y)}</div>
          <div class="tile-subtitle">${Et(v)}</div>
        </div>
      </ha-card>
    `,m="",g="mdi:alert-circle-outline",f=0,b="";if(n==="updates")m=Ce("heading.updates",t),g="mdi:update",f=o.length,o.length===0?b=h(Ce("status.no_updates",t),Ce("status.no_updates_sub",t)):b=`
          <div class="health-grid single-col-mobile">
            ${o.map(y=>{let v=y.inProgress?Ce("status.installing",t):y.installedVersion&&y.latestVersion?`${y.installedVersion} -> ${y.latestVersion}`:Ce("status.update_available",t);return p({entityId:y.entityId,title:y.displayName,subtitle:v,icon:"mdi:update",tone:"blue"})}).join("")}
          </div>
        `;else if(n==="unavailable")if(m=Ce("heading.unavailable",t),g="mdi:cloud-off-outline",f=l.length,l.length===0)b=h(Ce("status.no_unavailable",t),Ce("status.no_unavailable_sub",t));else{let y=new Map,v=[];for(let E of l)E.areaId&&E.areaName?(y.has(E.areaId)||y.set(E.areaId,{areaName:E.areaName,areaIcon:E.areaIcon||"mdi:home-outline",items:[]}),y.get(E.areaId).items.push(E)):v.push(E);let w=Array.from(y.values()).sort((E,S)=>E.areaName.localeCompare(S.areaName)),x=[];for(let E of w)x.push(`
            <div class="area-group">
              <div class="area-subheading">
                <ha-icon icon="${Et(E.areaIcon)}"></ha-icon>
                <span>${Et(E.areaName)}</span>
              </div>
              <div class="health-grid">
                ${E.items.map(S=>p({entityId:S.entityId,title:S.displayName,subtitle:Ce("status.unavailable",t),icon:S.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `);v.length>0&&x.push(`
            <div class="area-group">
              ${w.length>0?`
                    <div class="area-subheading">
                      <ha-icon icon="mdi:dots-horizontal-circle-outline"></ha-icon>
                      <span>${Et(Ce("heading.other_area",t))}</span>
                    </div>
                  `:""}
              <div class="health-grid">
                ${v.map(E=>p({entityId:E.entityId,title:E.displayName,subtitle:Ce("status.unavailable",t),icon:E.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `),b=x.join("")}else{let y=o.length+s.length+l.length+(d?1:0);if(m=Ce("heading.attention",t),g="mdi:alert-circle-outline",f=y,y===0)b=h(Ce("status.all_healthy",t),Ce("status.all_healthy_sub",t));else{let v=[];d&&v.push(p({navPath:"/config/backup",title:Ce("status.backup_error",t),subtitle:Ce("status.backup_attention",t),icon:"mdi:cloud-alert-outline",tone:"red",fullWidth:!0}));let w=o.slice(0,r);for(let S of w){let M=S.inProgress?Ce("status.installing",t):S.installedVersion&&S.latestVersion?`${S.installedVersion} -> ${S.latestVersion}`:Ce("status.update_available",t);v.push(p({entityId:S.entityId,title:S.displayName,subtitle:M,icon:"mdi:update",tone:"blue",fullWidth:!0}))}o.length>r&&v.push(p({navPath:"system_updates",title:Ce("action.more_updates",t,{count:o.length-r}),subtitle:Ce("action.view_all",t),icon:"mdi:update",tone:"blue"}));let x=s.slice(0,r);for(let S of x){let M=S.level!==null?`${S.level}%`:Ce("status.low_battery",t),k=S.areaName?`${M} \xB7 ${S.areaName}`:M;v.push(p({entityId:S.entityId,title:S.displayName,subtitle:k,icon:S.icon,tone:"red"}))}s.length>r&&v.push(p({navPath:"system_batteries",title:Ce("action.more_batteries",t,{count:s.length-r}),subtitle:Ce("action.view_all",t),icon:"mdi:battery-alert",tone:"red"}));let E=l.slice(0,r);for(let S of E){let M=S.areaName?`${Ce("status.unavailable",t)} \xB7 ${S.areaName}`:Ce("status.unavailable",t);v.push(p({entityId:S.entityId,title:S.displayName,subtitle:M,icon:S.icon,tone:"orange",showAlertDot:!0}))}l.length>r&&v.push(p({navPath:"system_unavailable",title:Ce("action.more_unavailable",t,{count:l.length-r}),subtitle:Ce("action.view_all",t),icon:"mdi:cloud-off-outline",tone:"orange"})),b=`<div class="health-grid">${v.join("")}</div>`}}let _=a&&(n!=="attention"||f>0)?`
          <div class="section-heading">
            <ha-icon icon="${Et(g)}"></ha-icon>
            <span>${Et(m)}</span>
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
    `,this.shadowRoot.querySelectorAll("ha-card.health-tile").forEach(y=>{let v=y.getAttribute("data-entity-id"),w=y.getAttribute("data-nav-path"),x=()=>{w?Fu(w):v&&this._openMoreInfo(v)};y.addEventListener("click",x),y.addEventListener("keydown",E=>{(E.key==="Enter"||E.key===" ")&&(E.preventDefault(),x())})})}};customElements.get("mj-system-health-card")||customElements.define("mj-system-health-card",Oa);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-system-health-card")||window.customCards.push({type:"mj-system-health-card",name:"MJ System health",description:"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health."});var ja={en:{"card.name":"MJ Vehicle card","card.description":"Native-look vehicle card with battery bar, status badges, and quick controls.","status.home":"Home","status.away":"Away","status.charging":"Charging","status.plugged_in":"Plugged in","status.unplugged":"Unplugged","status.locked":"Locked","status.unlocked":"Unlocked","status.limit":"Limit {percent}%","status.target_range":"Target {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inside","status.outside":"{temp} outside","status.all_closed":"All closed","status.open_count":"{count} open","status.eta":"ETA {time}","status.eta_distance":"ETA {time} \xB7 {distance}","action.lock":"Lock","action.unlock":"Unlock","action.climate":"Climate","action.preheat":"Preheat","action.preheating":"Preheating","action.charge":"Charge","action.stop_charge":"Stop","action.trunk":"Trunk","action.wake":"Wake","toast.preheat_sent":"Preheat sent to {name}","toast.preheat_already_active":"{name} is already preheating","toast.charge_sent":"Charge command sent to {name}","toast.wake_sent":"Wake sent to {name}","toast.action_failed":"Could not run action for {name}","confirm.unlock":"Unlock {name}?","confirm.preheat":"Start preheating {name}?","confirm.trunk_open":"Open trunk on {name}?","confirm.trunk_close":"Close trunk on {name}?","default.vehicle_name":"Vehicle","unit.hour_short":"h","unit.minute_short":"m","editor.name":"Vehicle name","editor.battery_entity":"Battery sensor","editor.range_entity":"Range sensor","editor.lock_entity":"Lock entity","editor.climate_entity":"Climate entity","editor.navigation_path":"Navigation path (optional)"},da:{"card.name":"MJ Bilkort","card.description":"Bilkort i native stil med batteribj\xE6lke, statusm\xE6rker og hurtigknapper.","status.home":"Hjemme","status.away":"Ude","status.charging":"Lader","status.plugged_in":"Tilsluttet","status.unplugged":"Frakoblet","status.locked":"L\xE5st","status.unlocked":"Ul\xE5st","status.limit":"Gr\xE6nse {percent}%","status.target_range":"M\xE5l {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inde","status.outside":"{temp} ude","status.all_closed":"Alt lukket","status.open_count":"{count} \xE5bne","status.eta":"Ankomst {time}","status.eta_distance":"Ankomst {time} \xB7 {distance}","action.lock":"L\xE5s","action.unlock":"L\xE5s op","action.climate":"Klima","action.preheat":"Forvarm","action.preheating":"Forvarmer","action.charge":"Lad","action.stop_charge":"Stop","action.trunk":"Bagagerum","action.wake":"V\xE6k","toast.preheat_sent":"Forvarmning sendt til {name}","toast.preheat_already_active":"{name} forvarmer allerede","toast.charge_sent":"Opladning sendt til {name}","toast.wake_sent":"V\xE6k-kommando sendt til {name}","toast.action_failed":"Kunne ikke udf\xF8re handling for {name}","confirm.unlock":"L\xE5s {name} op?","confirm.preheat":"Start forvarmning af {name}?","confirm.trunk_open":"\xC5bn bagagerum p\xE5 {name}?","confirm.trunk_close":"Luk bagagerum p\xE5 {name}?","default.vehicle_name":"Bil","unit.hour_short":"t","unit.minute_short":"min","editor.name":"Bilnavn","editor.battery_entity":"Batterisensor","editor.range_entity":"R\xE6kkeviddesensor","editor.lock_entity":"L\xE5s-entitet","editor.climate_entity":"Klima-entitet","editor.navigation_path":"Navigationssti (valgfrit)"}};function Wu(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function pe(i,e="en",t={}){let r=(ja[e]||ja.en)[i]??ja.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Fe(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function sr(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function pi(i,e,t=4e3){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function Cs(i,e){e&&(sr("light"),i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}function Gu(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Jt(i,e){if(!e||!i?.states?.[e])return null;let t=i.states[e].state;if(t==="unknown"||t==="unavailable"||t===""||t===null)return null;let n=Number(t);return Number.isNaN(n)?null:n}function Ku(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function Yu(i,e="en"){let t=Math.round(i);if(t<=0)return"";let n=pe("unit.hour_short",e),r=pe("unit.minute_short",e),a=Math.floor(t/60),o=t%60;return a>0&&o>0?`${a}${n} ${o}${r}`:a>0?`${a}${n}`:`${o}${r}`}var Ha=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._localPreheatUntilMs=0,this._preheatExpiryTimerId=null,this._holdTimerId=null,this._lastRenderSignature=""}connectedCallback(){this._hass&&this._config&&this._evaluateAndRender(!1)}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._preheatExpiryTimerId!==null&&(window.clearTimeout(this._preheatExpiryTimerId),this._preheatExpiryTimerId=null)}static getConfigForm(){return{schema:[{name:"name",selector:{text:{}}},{name:"battery_entity",selector:{entity:{domain:"sensor"}}},{name:"range_entity",selector:{entity:{domain:"sensor"}}},{name:"lock_entity",selector:{entity:{domain:"lock"}}},{name:"climate_entity",selector:{entity:{domain:"climate"}}},{name:"navigation_path",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return pe(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{name:"Vehicle",icon:"mdi:car-electric"}}setConfig(e){this._config={name:"",icon:"mdi:car-electric",navigation_path:"",preheat_cooldown_minutes:15,...e||{}},this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){this._hass=e,!(!this._config||!this.isConnected)&&this._evaluateAndRender(!1)}_evaluateAndRender(e=!1){let t=this._collectSnapshot(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){return 3}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=Wu(t,e),r=t.name||pe("default.vehicle_name",n),a=Number(t.preheat_cooldown_minutes??15),o=Jt(e,t.battery_entity),s=o!==null?Math.max(0,Math.min(100,Math.round(o))):null,l=Jt(e,t.range_entity),d=e?.states?.[t.range_entity]?.attributes?.unit_of_measurement||"km",c=l!==null?`${Math.round(l)} ${d}`:"",u=Jt(e,t.charge_limit_entity),p=u!==null?Math.max(0,Math.min(100,Math.round(u))):null,h=Jt(e,t.charge_limit_min_entity),m=h!==null?Math.max(0,Math.min(100,Math.round(h))):null,g=t.charging_entity?e?.states?.[t.charging_entity]?.state:null,f=g==="on"||String(g||"").toLowerCase()==="charging",b=t.plug_entity?e?.states?.[t.plug_entity]?.state:null,_=f||b==="on"||String(b||"").toLowerCase()==="plugged"||String(b||"").toLowerCase()==="connected",y=Jt(e,t.charge_power_entity),v=e?.states?.[t.charge_power_entity]?.attributes?.unit_of_measurement||"kW",w=Jt(e,t.charge_time_entity),x=t.location_entity?e?.states?.[t.location_entity]?.state:null,E="";x&&x!=="unknown"&&x!=="unavailable"&&(x==="home"?E=pe("status.home",n):x==="not_home"?E=pe("status.away",n):E=x);let S=t.lock_entity?e?.states?.[t.lock_entity]?.state:null,M=S==="unlocked",k=S==="locked",T=t.climate_entity?e?.states?.[t.climate_entity]?.state:null,L=!!(T&&!["off","unavailable","unknown"].includes(T)),$=!!(t.hvac_entity&&e?.states?.[t.hvac_entity]?.state==="on"),N=t.preheat_button_entity?e?.states?.[t.preheat_button_entity]?.state:null,I=$||Date.now()<this._localPreheatUntilMs||Ku(N,a),P=Jt(e,t.inside_temp_entity),D=e?.states?.[t.inside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",R=P!==null?`${Number(P.toFixed(1))} ${D}`:"",q=Jt(e,t.outside_temp_entity),Y=e?.states?.[t.outside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",X=q!==null?`${Number(q.toFixed(1))} ${Y}`:"",B=Jt(e,t.mileage_entity),J=e?.states?.[t.mileage_entity]?.attributes?.unit_of_measurement||"km",H=B!==null?`${Math.round(B).toLocaleString(n==="da"?"da-DK":"en-US")} ${J}`:"",V=[];if(t.show_details){R&&V.push({icon:"mdi:thermometer",text:pe("status.inside",n,{temp:R}),tone:"neutral",entityId:t.inside_temp_entity}),X&&V.push({icon:"mdi:weather-partly-cloudy",text:pe("status.outside",n,{temp:X}),tone:"neutral",entityId:t.outside_temp_entity}),H&&V.push({icon:"mdi:counter",text:H,tone:"neutral",entityId:t.mileage_entity});let C=Array.isArray(t.doors_windows_entities)?t.doors_windows_entities.filter(O=>!!e?.states?.[O]):[];if(C.length>0){let O=C.filter(te=>e.states[te]?.state==="on");V.push({icon:O.length>0?"mdi:car-door-lock-open":"mdi:car-door-lock",text:O.length>0?pe("status.open_count",n,{count:O.length}):pe("status.all_closed",n),tone:O.length>0?"red":"green",entityId:O[0]||C[0]})}}let G=t.charge_switch_entity?e?.states?.[t.charge_switch_entity]?.state:null,ne=t.trunk_entity?e?.states?.[t.trunk_entity]?.state:null,ge=ne==="open"||ne==="opening",we="var(--primary-color, #03a9f4)",fe="rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";f?(we="var(--success-color, #4caf50)",fe="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"):s!==null&&(s<=20?(we="var(--error-color, #f44336)",fe="rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"):s<=45?(we="var(--warning-color, #ff9800)",fe="rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"):(we="var(--success-color, #4caf50)",fe="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"));let Se=[];if(t.lock_entity&&e?.states?.[t.lock_entity]&&Se.push({id:"lock",entityId:t.lock_entity,label:pe(M?"action.lock":"action.unlock",n),icon:M?"mdi:lock-open-variant-outline":"mdi:lock-outline",active:M,tone:M?"orange":"neutral",run:()=>{if(!M){Kt(this,{action:"perform-action",perform_action:"lock.unlock",target:{entity_id:t.lock_entity},confirmation:{text:pe("confirm.unlock",n,{name:r})}});return}Promise.resolve(this._hass?.callService("lock","lock",{entity_id:t.lock_entity})).catch(()=>{pi(this,pe("toast.action_failed",n,{name:r}),3500)})}}),t.climate_entity&&e?.states?.[t.climate_entity]?Se.push({id:"climate",entityId:t.climate_entity,label:pe("action.climate",n),icon:L?"mdi:fan":"mdi:air-conditioner",active:L,tone:"blue",run:()=>{if(!L){Kt(this,{action:"perform-action",perform_action:"climate.turn_on",target:{entity_id:t.climate_entity},confirmation:{text:pe("confirm.preheat",n,{name:r})}});return}Promise.resolve(this._hass?.callService("climate","turn_off",{entity_id:t.climate_entity})).catch(()=>{pi(this,pe("toast.action_failed",n,{name:r}),3500)})}}):t.preheat_button_entity&&e?.states?.[t.preheat_button_entity]&&Se.push({id:"preheat",entityId:t.hvac_entity||t.preheat_button_entity,label:pe(I?"action.preheating":"action.preheat",n),icon:I?"mdi:fan":"mdi:air-conditioner",active:I,tone:"blue",run:()=>{if(I){pi(this,pe("toast.preheat_already_active",n,{name:r}),3e3);return}Kt(this,{action:"perform-action",perform_action:"button.press",target:{entity_id:t.preheat_button_entity},confirmation:{text:pe("confirm.preheat",n,{name:r})}})}}),t.charge_switch_entity&&e?.states?.[t.charge_switch_entity]){let C=G==="on"||f;Se.push({id:"charge",entityId:t.charge_switch_entity,label:pe(C?"action.stop_charge":"action.charge",n),icon:C?"mdi:ev-station":"mdi:lightning-bolt-outline",active:C,tone:"green",run:()=>{Promise.resolve(this._hass?.callService("switch",C?"turn_off":"turn_on",{entity_id:t.charge_switch_entity})).catch(()=>{pi(this,pe("toast.action_failed",n,{name:r}),3500)})}})}else t.charge_button_entity&&e?.states?.[t.charge_button_entity]&&Se.push({id:"charge_btn",entityId:t.charging_entity||t.charge_button_entity,label:pe("action.charge",n),icon:"mdi:lightning-bolt-outline",active:f,tone:"green",run:()=>{Promise.resolve(this._hass?.callService("button","press",{entity_id:t.charge_button_entity})).then(()=>{pi(this,pe("toast.charge_sent",n,{name:r}),3500)}).catch(()=>{pi(this,pe("toast.action_failed",n,{name:r}),3500)})}});Se.length<4&&t.trunk_entity&&e?.states?.[t.trunk_entity]?Se.push({id:"trunk",entityId:t.trunk_entity,label:pe("action.trunk",n),icon:"mdi:car-back",active:ge,tone:"primary",run:()=>{Kt(this,{action:"perform-action",perform_action:ge?"cover.close_cover":"cover.open_cover",target:{entity_id:t.trunk_entity},confirmation:{text:pe(ge?"confirm.trunk_close":"confirm.trunk_open",n,{name:r})}})}}):Se.length<4&&t.wake_button_entity&&e?.states?.[t.wake_button_entity]&&Se.push({id:"wake",entityId:t.wake_button_entity,label:pe("action.wake",n),icon:"mdi:power-standby",active:!1,tone:"primary",run:()=>{Promise.resolve(this._hass?.callService("button","press",{entity_id:t.wake_button_entity})).then(()=>{pi(this,pe("toast.wake_sent",n,{name:r}),3e3)}).catch(()=>{pi(this,pe("toast.action_failed",n,{name:r}),3500)})}});let Ae=[];if(E&&Ae.push(E),f){let C=y!==null&&y>0?` ${Number(y.toFixed(1))} ${v}`:"";Ae.push(`${pe("status.charging",n)}${C}`)}else _?Ae.push(pe("status.plugged_in",n)):t.plug_entity&&Ae.push(pe("status.unplugged",n));let F="",me=null;f&&w!==null&&w>0?(F=Yu(w,n),me=t.charge_time_entity):m!==null&&p!==null?(F=pe("status.target_range",n,{min:m,max:p}),me=t.charge_limit_entity):p!==null?(F=pe("status.limit",n,{percent:p}),me=t.charge_limit_entity):m!==null&&(F=pe("status.min_limit",n,{percent:m}),me=t.charge_limit_min_entity);let ke="";if(t.location_entity&&e?.states?.[t.location_entity]&&e.states[t.location_entity].state!=="home"&&t.time_to_arrival_entity&&e?.states?.[t.time_to_arrival_entity]){let C=e.states[t.time_to_arrival_entity].state;if(C&&!["unknown","unavailable","none",""].includes(String(C).toLowerCase())){let O=new Date(C),te=O.getTime(),he=Date.now();if(!Number.isNaN(te)&&te>he&&te-he<=6*60*60*1e3){let Z=`${String(O.getHours()).padStart(2,"0")}:${String(O.getMinutes()).padStart(2,"0")}`,oe="";if(t.distance_to_arrival_entity&&e?.states?.[t.distance_to_arrival_entity]){let U=Number(e.states[t.distance_to_arrival_entity].state),ee=e.states[t.distance_to_arrival_entity].attributes?.unit_of_measurement||"km";!Number.isNaN(U)&&U>0&&(oe=`${Math.round(U)} ${ee}`)}ke=oe?pe("status.eta_distance",n,{time:Z,distance:oe}):pe("status.eta",n,{time:Z})}}}return{language:n,name:r,icon:t.icon||"mdi:car-electric",navigationPath:t.navigation_path||"",subtitle:Ae.join(" \xB7 "),subtitleEntity:t.location_entity||t.plug_entity||null,etaText:ke,etaEntity:t.time_to_arrival_entity||null,clampedBattery:s,batteryEntity:t.battery_entity||null,rangeText:c,rangeEntity:t.range_entity||null,chargeLimit:p,chargeLimitMin:m,rightMetricText:F,rightMetricEntity:me,isCharging:f,chargingEntity:t.charging_entity||t.charge_power_entity||null,isLocked:k,isUnlocked:M,lockEntity:t.lock_entity||null,batteryColor:we,batteryAccentBg:fe,detailChips:V,actions:Se.slice(0,4)}}_computeSignature(e=null){let t=e||this._collectSnapshot(),n=t.actions.map(a=>`${a.id}:${a.label}:${a.active?1:0}`).join(","),r=t.detailChips.map(a=>`${a.text}:${a.tone}`).join(",");return`${t.language}|${t.name}|${t.subtitle}|${t.etaText}|${t.clampedBattery}|${t.rangeText}|${t.chargeLimitMin}|${t.chargeLimit}|${t.rightMetricText}|${t.isLocked}|${t.isUnlocked}|${r}|${n}`}_render(e=null){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let t=e||this._collectSnapshot(),n=!t.navigationPath,r="";t.etaText?r=`<button type="button" class="status-pill indigo" data-more-info="${Fe(t.etaEntity||"")}"><ha-icon icon="mdi:navigation-variant"></ha-icon>${Fe(t.etaText)}</button>`:t.isCharging?r=`<button type="button" class="status-pill green" data-more-info="${Fe(t.chargingEntity||"")}"><ha-icon icon="mdi:lightning-bolt"></ha-icon>${Fe(pe("status.charging",t.language))}</button>`:t.isUnlocked?r=`<button type="button" class="status-pill orange" data-more-info="${Fe(t.lockEntity||"")}"><ha-icon icon="mdi:lock-open-variant"></ha-icon>${Fe(pe("status.unlocked",t.language))}</button>`:t.isLocked&&(r=`<button type="button" class="status-pill neutral" data-more-info="${Fe(t.lockEntity||"")}"><ha-icon icon="mdi:lock"></ha-icon>${Fe(pe("status.locked",t.language))}</button>`);let a=t.navigationPath?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"",o=t.clampedBattery!==null||t.rangeText?`
          <div class="battery-block ${t.navigationPath?"clickable":""}">
            <div class="battery-metrics">
              <div class="battery-primary">
                ${t.clampedBattery!==null?`<span class="battery-pct ${n&&t.batteryEntity?"tappable-metric":""}" ${n&&t.batteryEntity?`data-more-info="${Fe(t.batteryEntity)}"`:""}>${t.clampedBattery}%</span>`:""}
                ${t.rangeText?`<span class="battery-range ${n&&t.rangeEntity?"tappable-metric":""}" ${n&&t.rangeEntity?`data-more-info="${Fe(t.rangeEntity)}"`:""}>${Fe(t.rangeText)}</span>`:""}
              </div>
              ${t.rightMetricText?`<span class="battery-meta ${n&&t.rightMetricEntity?"tappable-metric":""}" ${n&&t.rightMetricEntity?`data-more-info="${Fe(t.rightMetricEntity)}"`:""}>${Fe(t.rightMetricText)}</span>`:""}
            </div>
            ${t.clampedBattery!==null?`
                  <div class="battery-track ${n&&t.batteryEntity?"tappable-metric":""}" ${n&&t.batteryEntity?`data-more-info="${Fe(t.batteryEntity)}"`:""}>
                    <div class="battery-fill" style="width: ${t.clampedBattery}%; background: ${t.batteryColor};"></div>
                    ${t.chargeLimitMin!==null?`<div class="limit-tick limit-tick-min" style="left: ${t.chargeLimitMin}%;"></div>`:""}
                    ${t.chargeLimit!==null?`<div class="limit-tick" style="left: ${t.chargeLimit}%;"></div>`:""}
                  </div>
                `:""}
          </div>
        `:"",s=t.detailChips.length>0?`
          <div class="detail-strip">
            ${t.detailChips.map(d=>`
                  <button
                    type="button"
                    class="detail-chip tone-${d.tone}"
                    data-more-info="${Fe(d.entityId||"")}"
                  >
                    <ha-icon icon="${Fe(d.icon)}"></ha-icon>
                    <span>${Fe(d.text)}</span>
                  </button>
                `).join("")}
          </div>
        `:"",l=t.actions.length>0?`
          <div class="actions-grid" style="grid-template-columns: repeat(${t.actions.length}, minmax(0, 1fr));">
            ${t.actions.map((d,c)=>`
                  <button
                    type="button"
                    class="action-btn tone-${d.tone} ${d.active?"active":""}"
                    data-action-index="${c}"
                  >
                    <ha-icon icon="${Fe(d.icon)}"></ha-icon>
                    <span>${Fe(d.label)}</span>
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
              <ha-icon icon="${Fe(t.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${Fe(t.name)}</span>
              ${t.subtitle?`<span class="vehicle-subtitle ${n&&t.subtitleEntity?"tappable-metric":""}" ${n&&t.subtitleEntity?`data-more-info="${Fe(t.subtitleEntity)}"`:""}>${Fe(t.subtitle)}</span>`:""}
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
    `,this.shadowRoot.querySelectorAll("[data-more-info]").forEach(d=>{let c=d.getAttribute("data-more-info");c&&d.addEventListener("click",u=>{u.stopPropagation(),Cs(this,c)})}),t.navigationPath){let d=this.shadowRoot.getElementById("vehicle-header"),c=this.shadowRoot.querySelector(".battery-block"),u=()=>{sr("light"),Gu(t.navigationPath)};d&&(d.addEventListener("click",u),d.addEventListener("keydown",p=>{p.target?.closest?.("button")||(p.key==="Enter"||p.key===" ")&&(p.preventDefault(),u())})),c&&c.addEventListener("click",u)}this.shadowRoot.querySelectorAll(".action-btn").forEach(d=>{let c=Number(d.getAttribute("data-action-index")),u=t.actions[c];if(!u)return;let p=!1,h=0,m=0,g=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};d.addEventListener("pointerdown",f=>{f.button!==0||!u.entityId||(p=!1,h=f.clientX,m=f.clientY,g(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,p=!0,sr("medium"),Cs(this,u.entityId)},520))}),d.addEventListener("pointermove",f=>{this._holdTimerId!==null&&(Math.abs(f.clientX-h)>10||Math.abs(f.clientY-m)>10)&&g()}),d.addEventListener("pointerup",g),d.addEventListener("pointercancel",g),d.addEventListener("pointerleave",g),d.addEventListener("contextmenu",f=>f.preventDefault()),d.addEventListener("click",f=>{if(f.stopPropagation(),p){p=!1;return}typeof u.run=="function"&&(sr("light"),u.run())})})}};customElements.get("mj-vehicle-card")||customElements.define("mj-vehicle-card",Ha);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-vehicle-card")||window.customCards.push({type:"mj-vehicle-card",name:"MJ Vehicle card",description:"Native-look vehicle card with battery bar, status badges, clickable more-info, and quick controls.",preview:!0});var cr={en:{"card.name":"MJ Weather","card.description":"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.","editor.entity":"Weather entity (optional, auto-discovered)","editor.mode":"Display mode","weather.empty":"No weather entity found.","weather.feels_like":"Feels like {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Now","weather.today":"Today","weather.hourly":"Hourly forecast","weather.daily":"7-day forecast","weather.loading_forecast":"Loading forecast...","weather.no_forecast":"Forecast unavailable","weather.details":"Conditions","weather.wind":"Wind","weather.gust":"Gusts {value}","weather.humidity":"Humidity","weather.dew_point":"Dew point {value}","weather.pressure":"Pressure","weather.clouds":"Cloud cover","weather.uv":"UV index","weather.visibility":"Visibility","weather.precipitation":"Precipitation","weather.feels_like_label":"Feels like","weather.measured_outside":"Measured outside","weather.alert_title":"Weather alert","weather.my_location":"My location","weather.alert_level_yellow":"Yellow warning","weather.alert_level_orange":"Orange warning","weather.alert_level_red":"Red warning","weather.alert_impacts":"Possible impacts","weather.alert_instruction":"Recommended action","weather.alert_details":"Sensor details","weather.alert_until":"Until {time}","weather.tomorrow":"Tomorrow","scale.uv_low":"Low","scale.uv_moderate":"Moderate","scale.uv_high":"High","scale.uv_very_high":"Very high","scale.uv_extreme":"Extreme","scale.pressure_low":"Low","scale.pressure_normal":"Normal","scale.pressure_high":"High","scale.clouds_clear":"Clear","scale.clouds_few":"Mostly clear","scale.clouds_partly":"Partly cloudy","scale.clouds_overcast":"Overcast","scale.wind_calm":"Calm","scale.wind_light":"Light breeze","scale.wind_gentle":"Gentle breeze","scale.wind_moderate":"Moderate wind","scale.wind_fresh":"Fresh wind","scale.wind_strong":"Strong wind","scale.wind_gale":"Gale","scale.rain_chance":"{percent}% chance","sun.title":"Sun","sun.daylight":"Daylight","sun.elevation":"Elevation","sun.azimuth":"Azimuth","sun.dawn":"Dawn","sun.sunrise":"Sunrise","sun.noon":"Solar noon","sun.sunset":"Sunset","sun.dusk":"Dusk","sun.until_sunset":"Sunset in {duration}","sun.until_sunrise":"Sunrise in {duration}","sun.above_horizon":"Above horizon","sun.below_horizon":"Below horizon","sun.midnight_sun":"Midnight sun","sun.polar_night":"Polar night","moon.title":"Moon","moon.illumination":"{percent}% lit","moon.age":"Day {days} of 29.5","moon.next_full":"Next full moon","moon.next_new":"Next new moon","moon.in_days":"in {days} d","moon.tomorrow":"tomorrow","moon.today":"today","moon.phase.new_moon":"New moon","moon.phase.waxing_crescent":"Waxing crescent","moon.phase.first_quarter":"First quarter","moon.phase.waxing_gibbous":"Waxing gibbous","moon.phase.full_moon":"Full moon","moon.phase.waning_gibbous":"Waning gibbous","moon.phase.last_quarter":"Last quarter","moon.phase.waning_crescent":"Waning crescent","cond.clear-night":"Clear night","cond.cloudy":"Cloudy","cond.exceptional":"Exceptional","cond.fog":"Fog","cond.hail":"Hail","cond.lightning":"Lightning","cond.lightning-rainy":"Thunderstorm","cond.partlycloudy":"Partly cloudy","cond.pouring":"Heavy rain","cond.rainy":"Rainy","cond.snowy":"Snowy","cond.snowy-rainy":"Sleet","cond.sunny":"Sunny","cond.windy":"Windy","cond.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Vejr","card.description":"Vejroversigt i native stil med timekurve, 7-dages temperatur-bars, solbue og pr\xE6cise m\xE5nefaser.","editor.entity":"Vejrentitet (valgfri, findes automatisk)","editor.mode":"Visningstilstand","weather.empty":"Ingen vejrentitet fundet.","weather.feels_like":"F\xF8les som {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Nu","weather.today":"I dag","weather.hourly":"Time for time","weather.daily":"7-dages prognose","weather.loading_forecast":"Henter prognose...","weather.no_forecast":"Prognose ikke tilg\xE6ngelig","weather.details":"Vejrforhold","weather.wind":"Vind","weather.gust":"Vindst\xF8d {value}","weather.humidity":"Luftfugtighed","weather.dew_point":"Dugpunkt {value}","weather.pressure":"Lufttryk","weather.clouds":"Skyd\xE6kke","weather.uv":"UV-indeks","weather.visibility":"Sigtbarhed","weather.precipitation":"Nedb\xF8r","weather.feels_like_label":"F\xF8les som","weather.measured_outside":"M\xE5lt udend\xF8rs","weather.alert_title":"Vejrvarsel","weather.my_location":"Min position","weather.alert_level_yellow":"Gult varsel","weather.alert_level_orange":"Orange varsel","weather.alert_level_red":"R\xF8dt varsel","weather.alert_impacts":"Mulige konsekvenser","weather.alert_instruction":"Anbefalet handling","weather.alert_details":"Sensordetaljer","weather.alert_until":"Indtil {time}","weather.tomorrow":"I morgen","scale.uv_low":"Lav","scale.uv_moderate":"Moderat","scale.uv_high":"H\xF8j","scale.uv_very_high":"Meget h\xF8j","scale.uv_extreme":"Ekstrem","scale.pressure_low":"Lavt","scale.pressure_normal":"Normalt","scale.pressure_high":"H\xF8jt","scale.clouds_clear":"Klart","scale.clouds_few":"Let skyet","scale.clouds_partly":"Delvist skyet","scale.clouds_overcast":"Overskyet","scale.wind_calm":"Stille","scale.wind_light":"Svag vind","scale.wind_gentle":"Let vind","scale.wind_moderate":"J\xE6vn vind","scale.wind_fresh":"Frisk vind","scale.wind_strong":"H\xE5rd vind","scale.wind_gale":"Kuling","scale.rain_chance":"{percent}% risiko","sun.title":"Sol","sun.daylight":"Dagslys","sun.elevation":"Solh\xF8jde","sun.azimuth":"Retning","sun.dawn":"Daggry","sun.sunrise":"Solopgang","sun.noon":"Middag","sun.sunset":"Solnedgang","sun.dusk":"Skumring","sun.until_sunset":"Solnedgang om {duration}","sun.until_sunrise":"Solopgang om {duration}","sun.above_horizon":"Over horisonten","sun.below_horizon":"Under horisonten","sun.midnight_sun":"Midnatssol","sun.polar_night":"Polarnat","moon.title":"M\xE5ne","moon.illumination":"{percent}% belyst","moon.age":"Dag {days} af 29,5","moon.next_full":"N\xE6ste fuldm\xE5ne","moon.next_new":"N\xE6ste nym\xE5ne","moon.in_days":"om {days} d","moon.tomorrow":"i morgen","moon.today":"i dag","moon.phase.new_moon":"Nym\xE5ne","moon.phase.waxing_crescent":"Tiltagende m\xE5ne","moon.phase.first_quarter":"F\xF8rste kvarter","moon.phase.waxing_gibbous":"Tiltagende gibb\xF8s","moon.phase.full_moon":"Fuldm\xE5ne","moon.phase.waning_gibbous":"Aftagende gibb\xF8s","moon.phase.last_quarter":"Sidste kvarter","moon.phase.waning_crescent":"Aftagende m\xE5ne","cond.clear-night":"Klar nat","cond.cloudy":"Overskyet","cond.exceptional":"Us\xE6dvanligt","cond.fog":"T\xE5ge","cond.hail":"Hagl","cond.lightning":"Lyn","cond.lightning-rainy":"Tordenvejr","cond.partlycloudy":"Delvist skyet","cond.pouring":"Skybrud","cond.rainy":"Regn","cond.snowy":"Sne","cond.snowy-rainy":"Slud","cond.sunny":"Solskin","cond.windy":"Bl\xE6sende","cond.windy-variant":"Bl\xE6sende & skyet"}},Fa={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"},Ls={sunny:{fg:"#ffb300",tint:"rgba(255, 179, 0, 0.16)",border:"rgba(255, 179, 0, 0.28)"},partlycloudy:{fg:"#42a5f5",tint:"rgba(66, 165, 245, 0.14)",border:"rgba(66, 165, 245, 0.26)"},cloudy:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},fog:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},rainy:{fg:"#29b6f6",tint:"rgba(41, 182, 246, 0.16)",border:"rgba(41, 182, 246, 0.28)"},pouring:{fg:"#1e88e5",tint:"rgba(30, 136, 229, 0.18)",border:"rgba(30, 136, 229, 0.3)"},"lightning-rainy":{fg:"#7e57c2",tint:"rgba(126, 87, 194, 0.18)",border:"rgba(126, 87, 194, 0.3)"},lightning:{fg:"#ab47bc",tint:"rgba(171, 71, 188, 0.16)",border:"rgba(171, 71, 188, 0.28)"},snowy:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"snowy-rainy":{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},hail:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"clear-night":{fg:"#5c6bc0",tint:"rgba(92, 107, 192, 0.18)",border:"rgba(92, 107, 192, 0.3)"},windy:{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"},"windy-variant":{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"}},Xu=["N","NE","E","SE","S","SW","W","NW"],Qu=["N","N\xD8","\xD8","S\xD8","S","SV","V","NV"],Ju=["outside","outdoor","garden","yard","backyard","patio","balcony","terrace","driveway","exterior","ude","udend\xF8rs","have","terrasse","altan","indk\xF8rsel"],Zu=new Set(["wind_speed","wind_direction","precipitation","precipitation_intensity","atmospheric_pressure","irradiance"]),eh=29.530588861,Vi=new Map,th=10*60*1e3,ih=45*1e3,nh=20;function rh(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase().startsWith("da")?"da":"en"}function Q(i,e="en",t={}){let r=(cr[e]||cr.en)[i]??cr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function K(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function yn(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Zt(i,e="\xB0C",t=0){let n=Number(i);return Number.isNaN(n)?"":`${t>0?n.toFixed(t):String(Math.round(n))}${e==="\xB0C"||e==="\xB0F"?"\xB0":` ${e}`}`}function ah(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||null}catch{return null}}function oh(i,e,t){if(!e||!i||Number.isNaN(i.getTime()))return"";let n=ah();if(n&&n===e)return"";try{let r=t==="da"?"da-DK":"en-GB";return new Intl.DateTimeFormat(r,{timeZone:e,timeZoneName:"short"}).formatToParts(i).find(o=>o.type==="timeZoneName")?.value||""}catch{return""}}function Ut(i,e=null){if(!i||Number.isNaN(i.getTime()))return"--:--";if(e)try{let r=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e}).formatToParts(i),a=r.find(s=>s.type==="hour")?.value,o=r.find(s=>s.type==="minute")?.value;if(a&&o)return`${a.padStart(2,"0")}:${o.padStart(2,"0")}`}catch{}let t=String(i.getHours()).padStart(2,"0"),n=String(i.getMinutes()).padStart(2,"0");return`${t}:${n}`}function Ba(i,e){let t=Math.max(0,Math.round(i)),n=Math.floor(t/60),r=t%60,a=e==="da"?"t":"h";return n<=0?`${r}m`:`${n}${a} ${String(r).padStart(2,"0")}m`}function lr(i,e){let t=Number(i);if(Number.isNaN(t))return"";let n=(t%360+360)%360,r=Math.round(n/45)%8;return(e==="da"?Qu:Xu)[r]}function sh(i,e){let t=Number(i);if(Number.isNaN(t))return 0;let n=String(e||"km/h").toLowerCase();return n==="m/s"?t*3.6:n==="mph"?t*1.60934:n==="kn"||n==="kt"?t*1.852:t}function lh(i,e,t){let n=sh(i,e);return n<2?Q("scale.wind_calm",t):n<12?Q("scale.wind_light",t):n<20?Q("scale.wind_gentle",t):n<29?Q("scale.wind_moderate",t):n<39?Q("scale.wind_fresh",t):n<50?Q("scale.wind_strong",t):Q("scale.wind_gale",t)}function ch(i,e){let t=Number(i);return Number.isNaN(t)||t<3?{label:Q("scale.uv_low",e),color:"#66bb6a"}:t<6?{label:Q("scale.uv_moderate",e),color:"#ffb300"}:t<8?{label:Q("scale.uv_high",e),color:"#ff9800"}:t<11?{label:Q("scale.uv_very_high",e),color:"#f44336"}:{label:Q("scale.uv_extreme",e),color:"#ab47bc"}}function dh(i,e,t){let n=Number(i);if(Number.isNaN(n))return"";let r=String(e||"hPa").toLowerCase().includes("inhg")?n*33.8639:n;return r<1005?Q("scale.pressure_low",t):r>1022?Q("scale.pressure_high",t):Q("scale.pressure_normal",t)}function uh(i,e){let t=Number(i);return Number.isNaN(t)?"":t<15?Q("scale.clouds_clear",e):t<45?Q("scale.clouds_few",e):t<80?Q("scale.clouds_partly",e):Q("scale.clouds_overcast",e)}function za(i,e="\xB0C"){let t=Number(i);return Number.isNaN(t)?"#42a5f5":(String(e).includes("F")&&(t=(t-32)/1.8),t<=-2?"#4fc3f7":t<=3?"#29b6f6":t<=8?"#26c6da":t<=13?"#4db6ac":t<=18?"#66bb6a":t<=23?"#ffb300":t<=28?"#ff7043":"#ef5350")}function hh(i,e,t,n){if(Number.isNaN(i))return null;let r=0;if(!Number.isNaN(e)){let a=String(t||"km/h").toLowerCase();a==="m/s"?r=e*3.6:a==="mph"?r=e*1.60934:a==="kn"||a==="kt"?r=e*1.852:r=e}if(i<=10&&r>4.8){let a=Math.pow(r,.16);return 13.12+.6215*i-11.37*a+.3965*i*a}if(i>=27&&!Number.isNaN(n)&&n>=40){let a=i*1.8+32,o=n;return(-42.379+2.04901523*a+10.14333127*o-.22475541*a*o-.00683783*a*a-.05481717*o*o+.00122874*a*a*o+85282e-8*a*o*o-199e-8*a*a*o*o-32)/1.8}return i}function vn(i,e){let t=i+e,n=t/1236.85,r=n*n,a=r*n,o=a*n,s=245155009766e-5+eh*t+15437e-8*r-15e-8*a+73e-11*o,l=Math.PI/180,d=1-.002516*n-74e-7*r,c=(2.5534+29.1053567*t-14e-7*r-11e-8*a)*l,u=(201.5643+385.81693528*t+.0107582*r+1238e-8*a-58e-9*o)*l,p=(160.7108+390.67050284*t-.0016118*r-227e-8*a+11e-9*o)*l,h=(124.7746-1.56375588*t+.0020672*r+215e-8*a)*l,m=0;if(e===0)m=-.4072*Math.sin(u)+.17241*d*Math.sin(c)+.01608*Math.sin(2*u)+.01039*Math.sin(2*p)+.00739*d*Math.sin(u-c)-.00514*d*Math.sin(u+c)+.00208*d*d*Math.sin(2*c)-.00111*Math.sin(u-2*p)-57e-5*Math.sin(u+2*p)+56e-5*d*Math.sin(2*u+c)-42e-5*Math.sin(3*u)+42e-5*d*Math.sin(c+2*p)+38e-5*d*Math.sin(c-2*p)-24e-5*d*Math.sin(2*u-c)-17e-5*Math.sin(h);else if(e===.5)m=-.40614*Math.sin(u)+.17302*d*Math.sin(c)+.01614*Math.sin(2*u)+.01043*Math.sin(2*p)+.00734*d*Math.sin(u-c)-.00515*d*Math.sin(u+c)+.00209*d*d*Math.sin(2*c)-.00111*Math.sin(u-2*p)-57e-5*Math.sin(u+2*p)+56e-5*d*Math.sin(2*u+c)-42e-5*Math.sin(3*u)+42e-5*d*Math.sin(c+2*p)+38e-5*d*Math.sin(c-2*p)-24e-5*d*Math.sin(2*u-c)-17e-5*Math.sin(h);else{m=-.62801*Math.sin(u)+.17172*d*Math.sin(c)-.01183*d*Math.sin(u+c)+.00862*Math.sin(2*u)+.00804*Math.sin(2*p)+.00454*d*Math.sin(u-c)+.00204*d*d*Math.sin(2*c)-.0018*Math.sin(u-2*p)-7e-4*Math.sin(u+2*p)-4e-4*Math.sin(3*u);let f=.00306-38e-5*d*Math.cos(c)+26e-5*Math.cos(u)-2e-5*Math.cos(u-c)+2e-5*Math.cos(u+c)+2e-5*Math.cos(2*p);m+=e===.25?f:-f}s+=m;let g=(s-24405875e-1)*864e5-69e3;return new Date(g)}function ph(i=new Date){let e=i.getTime(),t=i.getUTCFullYear()+(i.getUTCMonth()+i.getUTCDate()/31)/12,n=Math.floor((t-2e3)*12.3685),r=h=>{for(let m=n-2;m<=n+3;m+=1){let g=vn(m,h);if(g.getTime()>e)return g}return vn(n+1,h)},a=vn(n-2,0),o=vn(n+2,0);for(let h=n-2;h<=n+3;h+=1){let m=vn(h,0);if(m.getTime()<=e)a=m;else{o=m;break}}let s=r(.5),l=Math.max(1,o.getTime()-a.getTime()),d=Math.max(0,Math.min(1,(e-a.getTime())/l)),c=(e-a.getTime())/864e5,u=Math.round((1-Math.cos(d*2*Math.PI))/2*100),p="new_moon";return d<.03||d>=.97?p="new_moon":d<.22?p="waxing_crescent":d<.28?p="first_quarter":d<.47?p="waxing_gibbous":d<.53?p="full_moon":d<.72?p="waning_gibbous":d<.78?p="last_quarter":p="waning_crescent",{phaseFraction:d,ageDays:c,illuminationPercent:u,computedPhaseKey:p,nextFullMoon:s,nextNewMoon:o}}function mh(i,e=48,t=!1){let o=i*2*Math.PI,s=Math.cos(o),l=Math.abs(s)*20,d=i<=.5,c="";if(i<=.01||i>=.99)c="";else if(i>=.49&&i<=.51)c='<circle cx="24" cy="24" r="20" fill="url(#mjMoonLit)" />';else if(d){let p=s>0?0:1;c=`<path d="M 24 4 A 20 20 0 0 1 24 44 A ${l.toFixed(2)} 20 0 0 ${p} 24 4 Z" fill="url(#mjMoonLit)" />`}else{let p=s>0?1:0;c=`<path d="M 24 4 A 20 20 0 0 0 24 44 A ${l.toFixed(2)} 20 0 0 ${p} 24 4 Z" fill="url(#mjMoonLit)" />`}let u=`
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
      ${t?`<g transform="translate(48, 0) scale(-1, 1)">${u}</g>`:u}
    </svg>
  `}function Is(i,e,t,n=null){if(!i||Number.isNaN(i.getTime()))return{dateTime:"--",relative:""};let r=t==="da"?"da-DK":"en-GB",a="";try{a=i.toLocaleDateString(r,n?{day:"numeric",month:"short",timeZone:n}:{day:"numeric",month:"short"})}catch{a=i.toLocaleDateString(r,{day:"numeric",month:"short"})}let o=Ut(i,n),s=Math.round((i.getTime()-e.getTime())/864e5),l="";return s<=0?l=Q("moon.today",t):s===1?l=Q("moon.tomorrow",t):l=Q("moon.in_days",t,{days:s}),{dateTime:`${a} \xB7 ${o}`,relative:l}}var gh=15,mt=Math.PI/180,Ui=180/Math.PI;function fh(i,e,t,n){let r=(t-i)*mt,a=(n-e)*mt,o=Math.sin(r/2),s=Math.sin(a/2),l=o*o+Math.cos(i*mt)*Math.cos(t*mt)*s*s;return 2*6371*Math.asin(Math.min(1,Math.sqrt(Math.max(0,l))))}function xn(i){let t=(i/864e5+24405875e-1-2451545)/36525,n=((280.46646+t*(36000.76983+3032e-7*t))%360+360)%360,a=(357.52911+t*(35999.05029-1537e-7*t))*mt,o=.016708634-t*(42037e-9+1267e-10*t),s=Math.sin(a)*(1.914602-t*(.004817+14e-6*t))+Math.sin(2*a)*(.019993-101e-6*t)+Math.sin(3*a)*289e-6,l=n+s,d=(125.04-1934.136*t)*mt,c=(l-.00569-.00478*Math.sin(d))*mt,p=(23+(26+(21.448-t*(46.815+t*(59e-5-.001813*t)))/60)/60+.00256*Math.cos(d))*mt,h=Math.asin(Math.max(-1,Math.min(1,Math.sin(p)*Math.sin(c)))),m=Math.tan(p/2),g=m*m,f=n*mt,b=4*Ui*(g*Math.sin(2*f)-2*o*Math.sin(a)+4*o*g*Math.sin(a)*Math.cos(2*f)-.5*g*g*Math.sin(4*f)-1.25*o*o*Math.sin(2*a));return{declinationRad:h,equationOfTimeMinutes:b}}function _h(i,e,t){let{declinationRad:n,equationOfTimeMinutes:r}=xn(i),a=new Date(i),l=((a.getUTCHours()*60+a.getUTCMinutes()+a.getUTCSeconds()/60+r+4*t)%1440+1440)%1440/4-180,d=l*mt,c=e*mt,u=Math.max(-1,Math.min(1,Math.sin(c)*Math.sin(n)+Math.cos(c)*Math.cos(n)*Math.cos(d))),p=Math.acos(u),h=90-p*Ui,m=0;if(h>85)m=0;else if(h>5){let _=Math.tan(h*mt);m=(58.1/_-.07/_**3+86e-6/_**5)/3600}else if(h>-.575)m=(1735+h*(-518.2+h*(103.4+h*(-12.79+h*.711))))/3600;else{let _=Math.tan(h*mt);m=_!==0?-20.774/_/3600:0}let g=h+m,f=Math.sin(p),b=180;if(f>1e-6&&Math.abs(Math.cos(c))>1e-6){let _=Math.max(-1,Math.min(1,(Math.sin(c)*u-Math.sin(n))/(Math.cos(c)*f))),y=Math.acos(_)*Ui;b=l>0?(y+180)%360:(540-y)%360}return{rawElevationDeg:h,elevationDeg:g,azimuthDeg:b,isAboveHorizon:h>=-.833}}function Ns(i,e,t){let r=e*mt,a=i;for(let d=0;d<2;d+=1){let{equationOfTimeMinutes:c}=xn(a),p=Math.floor(a/864e5)*864e5+(720-4*t-c)*6e4;for(;p-i>864e5/2;)p-=864e5;for(;p-i<-864e5/2;)p+=864e5;a=p}let o=d=>{let c=d*mt,u=f=>{let{declinationRad:b}=xn(f),_=Math.cos(r)*Math.cos(b);return Math.abs(_)<1e-10?Math.sin(r)*Math.sin(b)>=Math.cos(c)?-2:2:(Math.cos(c)-Math.sin(r)*Math.sin(b))/_},p=u(a);if(p<-1)return{riseMs:null,setMs:null,polarState:"midnight_sun"};if(p>1)return{riseMs:null,setMs:null,polarState:"polar_night"};let h=Math.acos(p)*Ui*4*6e4,m=a-h,g=a+h;for(let f=0;f<2;f+=1){let b=u(m);if(b>=-1&&b<=1){let{equationOfTimeMinutes:y}=xn(m),w=Math.floor(a/864e5)*864e5+(720-4*t-y)*6e4;for(;w-a>864e5/2;)w-=864e5;for(;w-a<-864e5/2;)w+=864e5;m=w-Math.acos(b)*Ui*4*6e4}let _=u(g);if(_>=-1&&_<=1){let{equationOfTimeMinutes:y}=xn(g),w=Math.floor(a/864e5)*864e5+(720-4*t-y)*6e4;for(;w-a>864e5/2;)w-=864e5;for(;w-a<-864e5/2;)w+=864e5;g=w+Math.acos(_)*Ui*4*6e4}}return{riseMs:m,setMs:g,polarState:"normal"}},s=o(90.833),l=o(96);return{solarNoonMs:a,riseMs:s.riseMs,setMs:s.setMs,dawnMs:l.riseMs,duskMs:l.setMs,polarState:s.polarState}}function Ps(i,e,t=new Date){let n=t.getTime(),r=864e5,a=e/15*36e5,s=Math.floor((n+a)/r)*r-a+r/2,l=Ns(s,i,e),d=Ns(s+r,i,e),c=_h(n,i,e);if(l.polarState==="midnight_sun"){let v=Math.max(0,Math.min(1,((n-(l.solarNoonMs-r/2))%r+r)%r/r));return{entityId:null,isComputed:!0,polarState:"midnight_sun",isAboveHorizon:!0,isPreDawn:!1,elevation:c.elevationDeg,azimuth:c.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:null,nextDusk:null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:1440,dayProgress:v,minutesToTransition:null}}if(l.polarState==="polar_night")return{entityId:null,isComputed:!0,polarState:"polar_night",isAboveHorizon:!1,isPreDawn:n<l.solarNoonMs,elevation:c.elevationDeg,azimuth:c.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:0,dayProgress:0,minutesToTransition:null};let u=l.riseMs!==null?new Date(l.riseMs):null,p=l.setMs!==null?new Date(l.setMs):null,h=u&&p?n>=u.getTime()&&n<p.getTime():c.isAboveHorizon,m=!!(u&&n<u.getTime()),g=u&&n<u.getTime()?u:d.riseMs!==null?new Date(d.riseMs):u,f=p&&n<p.getTime()?p:d.setMs!==null?new Date(d.setMs):p,b=null,_=h?.5:0;if(u&&p&&p.getTime()>u.getTime()){let v=p.getTime()-u.getTime();b=Math.round(v/6e4),h?_=Math.max(0,Math.min(1,(n-u.getTime())/v)):_=m?0:1}let y=h?f?f.getTime()-n:null:g?g.getTime()-n:null;return{entityId:null,isComputed:!0,polarState:"normal",isAboveHorizon:h,isPreDawn:m,elevation:c.elevationDeg,azimuth:c.azimuthDeg,todayRise:u,todaySet:p,nextRising:g,nextSetting:f,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:b,dayProgress:_,minutesToTransition:y!==null?Math.max(0,Math.round(y/6e4)):null}}function Rs(i,e=new Date){let t=i?.states?.["sun.sun"];if(!t)return null;let n=t.attributes||{},r=t.state==="above_horizon",a=Number(n.elevation),o=Number(n.azimuth),s=w=>{if(!w)return null;let x=new Date(w);return Number.isNaN(x.getTime())?null:x},l=s(n.next_rising),d=s(n.next_setting),c=s(n.next_dawn),u=s(n.next_dusk),p=s(n.next_noon),h=e.getTime(),m=l,g=d,f=864e5;l&&d&&(r?(g=d,m=new Date(l.getTime()-f)):l.getTime()<d.getTime()?(m=l,g=d):(m=new Date(l.getTime()-f),g=d));let b=null,_=r?.5:0;if(m&&g&&g.getTime()>m.getTime()){let w=g.getTime()-m.getTime();b=Math.round(w/6e4),r?_=Math.max(0,Math.min(1,(h-m.getTime())/w)):_=h<m.getTime()?0:1}let y=r?d?d.getTime()-h:null:l?l.getTime()-h:null,v=!!(!r&&(p?p.getTime()-h<12*36e5:m&&h<m.getTime()));return{entityId:"sun.sun",isComputed:!1,polarState:"normal",isAboveHorizon:r,isPreDawn:v,elevation:Number.isNaN(a)?null:a,azimuth:Number.isNaN(o)?null:o,todayRise:m,todaySet:g,nextRising:l,nextSetting:d,nextDawn:c,nextDusk:u,nextNoon:p,daylightMinutes:b,dayProgress:_,minutesToTransition:y!==null?Math.max(0,Math.round(y/6e4)):null}}function bh(i,e,t=new Date){let n=e?.latitude!=null&&e?.longitude!=null;if(e?.isHome){let o=Rs(i,t);return o||(n?Ps(e.latitude,e.longitude,t):null)}if(!n)return null;let r=i?.config?.latitude!=null?Number(i.config.latitude):i?.states?.["zone.home"]?.attributes?.latitude!=null?Number(i.states["zone.home"].attributes.latitude):null,a=i?.config?.longitude!=null?Number(i.config.longitude):i?.states?.["zone.home"]?.attributes?.longitude!=null?Number(i.states["zone.home"].attributes.longitude):null;if(r!==null&&a!==null&&Number.isFinite(r)&&Number.isFinite(a)&&fh(e.latitude,e.longitude,r,a)<=gh){let o=Rs(i,t);if(o)return o}return Ps(e.latitude,e.longitude,t)}function yh(i,e=!1,t=null){let r=e?76:94,a=e?54:66,o=22,s=238,l=s-o,d=e?40:50,c=v=>{let w=o+v*l,x=a-Math.sin(v*Math.PI)*d;return{x:w,y:x}},u=36,p=[];for(let v=0;v<=u;v+=1)p.push(c(v/u));let h=p.map((v,w)=>`${w===0?"M":"L"} ${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join(" "),m=`${h} L ${s} ${a} L ${o} ${a} Z`,g="",f=o,b=a+8;if(i.isAboveHorizon){let v=Math.max(.02,Math.min(.98,i.dayProgress)),w=c(v);f=w.x,b=w.y;let x=Math.max(2,Math.round(v*u)),E=[];for(let S=0;S<=x;S+=1)E.push(c(S/x*v));g=E.map((S,M)=>`${M===0?"M":"L"} ${S.x.toFixed(1)} ${S.y.toFixed(1)}`).join(" ")}else f=!!i.isPreDawn?o-6:s+6,b=a+10;let _=i.polarState==="midnight_sun"?"00:00":Ut(i.todayRise||i.nextRising,t),y=i.polarState==="midnight_sun"?"24:00":Ut(i.todaySet||i.nextSetting,t);return`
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
            <circle cx="${f.toFixed(1)}" cy="${b.toFixed(1)}" r="8.5" fill="rgba(255, 179, 0, 0.26)" />
            <circle cx="${f.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5" fill="#ffb300" stroke="#ffffff" stroke-width="1.4" />
          `:`
            <circle cx="${f.toFixed(1)}" cy="${b.toFixed(1)}" r="4" fill="#7986cb" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" />
          `}
      <text x="${o}" y="${r-2}" text-anchor="start" class="sun-svg-label">${K(_)}</text>
      <text x="${s}" y="${r-2}" text-anchor="end" class="sun-svg-label">${K(y)}</text>
    </svg>
  `}function wn(i,e,t){if(!i||Number.isNaN(i.getTime()))return"";let n=i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate(),r=Ut(i);if(n)return r;let a=new Date(e.getFullYear(),e.getMonth(),e.getDate()+1);if(i.getFullYear()===a.getFullYear()&&i.getMonth()===a.getMonth()&&i.getDate()===a.getDate())return`${Q("weather.tomorrow",t)} ${r}`;let s=t==="da"?"da-DK":"en-GB",l=i.toLocaleDateString(s,{weekday:"short"});return l=l.charAt(0).toUpperCase()+l.slice(1).replace(/\.$/,""),`${l} ${r}`}function vh(i,e,t){let n=new Date,r=i?new Date(i):null,a=e?new Date(e):null,o=r&&!Number.isNaN(r.getTime()),s=a&&!Number.isNaN(a.getTime());return o&&s?r.getTime()<=n.getTime()?Q("weather.alert_until",t,{time:wn(a,n,t)}):`${wn(r,n,t)} \u2013 ${wn(a,n,t)}`:s?Q("weather.alert_until",t,{time:wn(a,n,t)}):o?wn(r,n,t):""}function wh(i,e){if(!e)return!1;let t=i?.areas?.[e],n=t?.floor_id?i?.floors?.[t.floor_id]:null;return[t?.name||"",n?.name||""].map(a=>a.toLowerCase()).filter(Boolean).some(a=>Ju.some(o=>a.includes(o)))}function Ds(i){for(let[e,t]of Object.entries(i?.entities||{}))if(t?.platform==="moon"&&!t.disabled_by&&!t.hidden_by&&i?.states?.[e])return e;for(let e of Object.keys(i?.states||{}))if(e.startsWith("sensor.")&&e.includes("moon_phase"))return e;return null}function xh(i,e){let t=new Set(e?.excluded_entities||[]),n=new Set(e?.excluded_labels||[]),r=new Set(e?.outdoor_entities||[]),a=new Set(e?.outdoor_area_ids||[]),o=String(e?.vehicle_label||"vehicle").toLowerCase(),s=[];for(let[l,d]of Object.entries(i?.states||{})){if(!l.startsWith("sensor.")||t.has(l))continue;let c=d?.state;if(!c||c==="unavailable"||c==="unknown")continue;let u=i.entities?.[l];if(u&&(u.hidden===!0||u.hidden_by!=null||u.disabled_by!=null))continue;let p=Xn(i,u?.device_id);if(p.some(w=>w.disabled_by!=null)||[...Array.isArray(u?.labels)?u.labels:[],...p.flatMap(w=>Array.isArray(w.labels)?w.labels:[])].some(w=>n.has(w)||String(w).toLowerCase()===o))continue;let m=String(u?.platform||"").toLowerCase(),g=l.toLowerCase();if(["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"].some(w=>m.includes(w)||g.includes(w))||m==="sun"||m==="moon"||m==="dynamic_weather")continue;let f=d?.attributes?.device_class||"",b=u?.area_id||p.find(w=>w.area_id)?.area_id||null,_=r.has(l)||b&&a.has(b),y=Zu.has(f),v=(f==="temperature"||f==="humidity")&&(wh(i,b)||g.includes("outdoor")||g.includes("outside"));if(_||y||v){let w=d?.attributes?.unit_of_measurement||"",x=b&&i?.areas?.[b]?.name?i.areas[b].name:"",E=d?.attributes?.friendly_name||l;s.push({entityId:l,name:x&&!E.toLowerCase().includes(x.toLowerCase())?`${x} \xB7 ${E}`:E,value:w?`${c} ${w}`:c,deviceClass:f})}}return s.slice(0,6)}var qa=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hourlyForecast=[],this._dailyForecast=[],this._forecastLoading=!1,this._loadingCacheKey=null,this._selectedEntityId=null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds=new Set,this._lastSignature="",this._throttleTimer=null,this._overflowObservers=[]}static getConfigForm(){return{schema:[{name:"entity",selector:{entity:{domain:"weather"}}},{name:"mode",selector:{select:{mode:"dropdown",options:["full","compact"]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Q(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"full"}}setConfig(e){this._config={entity:"",home_weather_entity:null,locations:[],mode:"full",outdoor_entities:[],outdoor_area_ids:[],excluded_entities:[],excluded_labels:[],vehicle_label:"vehicle",...e||{}},this._lastSignature="",this._hass&&this.isConnected&&(this._ensureForecasts(),this._render(!0))}connectedCallback(){let e=this._config.mode==="compact"?"compact":"full",t=as(e);this._selectedEntityId=t||null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._lastSignature="",this._hass&&(this._ensureForecasts(),this._render(!1))}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._config.mode==="compact"&&rs("full",1500),this._cleanupOverflowObservers()}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._ensureForecasts(),this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&(this._ensureForecasts(),this._render(!1))},350))}}getCardSize(){return this._config.mode==="compact"?6:10}getGridOptions(){return{columns:"full"}}_cleanupOverflowObservers(){for(let e of this._overflowObservers)e.disconnect();this._overflowObservers=[]}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let n=Math.max(0,e.scrollWidth-e.clientWidth),r=n>4;e.classList.toggle("has-more-left",r&&e.scrollLeft>4),e.classList.toggle("has-more-right",r&&e.scrollLeft<n-4)};if(e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"){let n=new ResizeObserver(t);n.observe(e),this._overflowObservers.push(n)}window.requestAnimationFrame(t)}_resolveLocationsModel(){if(!this._hass)return{locations:[],activeLocation:null};let e=Xt(this._hass,this._config),t=e.locations,n=null;if(this._selectedEntityId&&(n=t.find(r=>r.entityId===this._selectedEntityId)||null),!n&&this._config.entity&&(n=t.find(r=>r.entityId===this._config.entity)||null),n||(n=e.defaultLocation||t[0]||null),!n&&this._config.entity&&this._hass.states?.[this._config.entity]){let a=this._hass.states[this._config.entity].attributes||{};n={entityId:this._config.entity,name:a.friendly_name||this._config.entity,configName:null,isDynamic:!1,isCurrentUserDynamic:!1,isHome:!0,includeOutdoorSensors:!0,regionCode:String(a.region_code||""),regionName:String(a.region_name||""),latitude:a.latitude!=null?Number(a.latitude):null,longitude:a.longitude!=null?Number(a.longitude):null,activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1}}return{locations:t,activeLocation:n}}_getForecastCacheKey(e){if(!e?.entityId)return null;let t=this._hass?.states?.[e.entityId]?.attributes||{},n=t.latitude,r=t.longitude;return n!=null&&r!=null&&!Number.isNaN(Number(n))&&!Number.isNaN(Number(r))?`${e.entityId}@${Number(n).toFixed(2)},${Number(r).toFixed(2)}`:e.entityId}async _ensureForecasts(){let{activeLocation:e}=this._resolveLocationsModel(),t=e?.entityId||null,n=this._getForecastCacheKey(e);if(!t||!n||!this._hass)return;let r=Date.now(),a=Vi.get(n),o=a&&(a.hourly.length>0||a.daily.length>0)?th:ih;if(a&&r-a.fetchedAt<o){(a.hourly!==this._hourlyForecast||a.daily!==this._dailyForecast||this._forecastLoading)&&(this._hourlyForecast=a.hourly,this._dailyForecast=a.daily,this._forecastLoading=!1,this._loadingCacheKey=null,this._render(!0));return}if(this._loadingCacheKey===n)return;this._loadingCacheKey=n,this._forecastLoading=!0;let s=async m=>{try{let g=await this._hass.callWS({type:"call_service",domain:"weather",service:"get_forecasts",service_data:{type:m},target:{entity_id:t},return_response:!0}),b=(g?.response??g)?.[t]?.forecast;return Array.isArray(b)?b:[]}catch{return[]}},[l,d]=await Promise.all([s("hourly"),s("daily")]),c=Array.isArray(this._hass?.states?.[t]?.attributes?.forecast)?this._hass.states[t].attributes.forecast:[],u=l.length>0?l:[],p=d.length>0?d:c;if(Vi.size>=nh&&!Vi.has(n)){let m=Vi.keys().next().value;m!==void 0&&Vi.delete(m)}if(Vi.set(n,{hourly:u,daily:p,fetchedAt:Date.now()}),this._getForecastCacheKey(this._resolveLocationsModel().activeLocation)!==n){this._loadingCacheKey===n&&(this._loadingCacheKey=null);return}this._hourlyForecast=u,this._dailyForecast=p,this._forecastLoading=!1,this._loadingCacheKey=null,this.isConnected&&this._render(!0)}_openMoreInfo(e){e&&(yn("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_buildHourlySection(e,t,n,r,a,o,s=null){if(e.length===0)return`
        <ha-card class="section-card">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${K(Q("weather.hourly",a))}</span>
          </div>
          <div class="empty-msg">
            ${K(this._forecastLoading?Q("weather.loading_forecast",a):Q("weather.no_forecast",a))}
          </div>
        </ha-card>
      `;let l=e.slice(0,24),d=l.map($=>Number($.temperature)).filter($=>!Number.isNaN($)),c=d.length?Math.min(...d):0,u=d.length?Math.max(...d):10,p=Math.max(2,u-c),h=l.map($=>Math.max(0,Number($.precipitation||0))),m=Math.max(1,...h),g=h.some($=>$>0),f=58,b=l.length*f,_=56,y=10,w=_-y-10,x=l.map(($,N)=>{let I=Number($.temperature),P=Number.isNaN(I)?.5:(I-c)/p;return{x:N*f+f/2,y:y+(1-P)*w}}),E="";for(let $=0;$<x.length;$+=1){let N=x[$];if($===0)E=`M ${N.x.toFixed(1)} ${N.y.toFixed(1)}`;else{let I=x[$-1],P=(I.x+N.x)/2;E+=` C ${P.toFixed(1)} ${I.y.toFixed(1)}, ${P.toFixed(1)} ${N.y.toFixed(1)}, ${N.x.toFixed(1)} ${N.y.toFixed(1)}`}}let S=`${E} L ${x[x.length-1].x.toFixed(1)} ${_} L ${x[0].x.toFixed(1)} ${_} Z`,M=g?l.map(($,N)=>{let I=Math.max(0,Number($.precipitation||0));if(I<=0)return"";let P=Math.max(4,I/m*20);return`<rect x="${(N*f+f/2-8).toFixed(1)}" y="${(_-P).toFixed(1)}" width="16" height="${P.toFixed(1)}" rx="3" fill="rgba(41, 182, 246, 0.35)" />`}).join(""):"",k=$=>{let N=Q(`cond.${$?.condition||""}`,a),I=$?.wind_speed!=null?`${Number($.wind_speed).toFixed(1)} ${r}${$.wind_bearing!=null?` ${lr($.wind_bearing,a)}`:""}`:"",P=Number($?.precipitation||0)>=.1?`${Number($.precipitation).toFixed(1)} ${n}`:$?.precipitation_probability>=40?`${Math.round($.precipitation_probability)}%`:"";return[N,P,I].filter(Boolean).join(" \xB7 ")},T=Math.max(0,Math.min(l.length-1,this._selectedHourIndex)),L=k(l[T]);return`
      <ha-card class="section-card">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${K(Q("weather.hourly",a))}</span>
          </div>
          <span class="header-meta" id="hourly-meta">${K(L)}</span>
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
              ${M}
              <path d="${S}" fill="url(#mjTempGrad)" />
              <path d="${E}" fill="none" stroke="#42a5f5" stroke-width="2.2" stroke-linecap="round" />
              ${x.map(($,N)=>`
                    <circle
                      data-hour-dot-idx="${N}"
                      cx="${$.x.toFixed(1)}"
                      cy="${$.y.toFixed(1)}"
                      r="${N===T?"4.4":"2.4"}"
                      fill="${N===T?"#42a5f5":"var(--ha-card-background, var(--card-background-color))"}"
                      stroke="#42a5f5"
                      stroke-width="2"
                    />
                  `).join("")}
            </svg>
            <div class="hourly-strip">
              ${l.map(($,N)=>{let I=new Date($.datetime),P=N===0?Q("weather.now",a):Ut(I,s),D=Fa[$.condition]||"mdi:weather-cloudy",R=Number($.precipitation||0),q=Number($.precipitation_probability||0),Y=R>=.1?`${R.toFixed(1)} ${n}`:q>=40?`${Math.round(q)}%`:"";return`
                    <button
                      type="button"
                      class="hour-pill ${N===T?"selected":""}"
                      data-hour-idx="${N}"
                      data-hour-meta="${K(k($))}"
                    >
                      <span class="hour-time">${K(P)}</span>
                      <ha-icon class="hour-icon" icon="${D}"></ha-icon>
                      <span class="hour-temp">${K(Zt($.temperature,t))}</span>
                      <span class="hour-precip">${K(Y)}</span>
                    </button>
                  `}).join("")}
            </div>
          </div>
        </div>
      </ha-card>
    `}_buildDailySection(e,t,n,r,a,o){if(e.length===0)return"";let s=e.slice(0,7),l=s.map(g=>Number(g.templow??g.temperature)).filter(g=>!Number.isNaN(g)),d=s.map(g=>Number(g.temperature)).filter(g=>!Number.isNaN(g)),c=l.length?Math.min(...l):0,u=d.length?Math.max(...d):15,p=Math.max(1,u-c),h=o==="da"?"da-DK":"en-GB",m=s.map((g,f)=>{let b=new Date(g.datetime),_=f===0?Q("weather.today",o):b.toLocaleDateString(h,{weekday:"short"});_=_.charAt(0).toUpperCase()+_.slice(1).replace(/\.$/,"");let y=Fa[g.condition]||"mdi:weather-cloudy",v=Q(`cond.${g.condition||""}`,o),w=Number(g.temperature),x=Number(g.templow??g.temperature),E=Math.max(0,Math.min(100,(x-c)/p*100)),S=Math.max(E+6,Math.min(100,(w-c)/p*100)),M=Math.max(6,S-E),k=za(x,n),T=za(w,n),L=Number(g.precipitation||0),$=Number(g.precipitation_probability||0),N=L>=.1?`${L.toFixed(1)} ${r}`:$>=40?`${Math.round($)}%`:"",I="";f===0&&!Number.isNaN(t)&&(I=`<span class="range-now-dot" style="left:${Math.max(E,Math.min(S,(t-c)/p*100)).toFixed(1)}%;"></span>`);let P=[`<span class="daily-detail-chip"><ha-icon icon="${y}"></ha-icon><span>${K(v)}</span></span>`];if(L>=.1||$>=15){let R=[];L>=.1&&R.push(`${L.toFixed(1)} ${r}`),$>=15&&R.push(Q("scale.rain_chance",o,{percent:Math.round($)})),P.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-rainy"></ha-icon><span>${K(R.join(" \xB7 "))}</span></span>`)}if(g.wind_speed!=null){let R=g.wind_bearing!=null?` ${lr(g.wind_bearing,o)}`:"";P.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-windy"></ha-icon><span>${K(`${Number(g.wind_speed).toFixed(1)} ${a}${R}`)}</span></span>`)}g.humidity!=null&&P.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:water-percent"></ha-icon><span>${Math.round(Number(g.humidity))}%</span></span>`);let D=this._expandedDayIndex===f;return`
          <div class="daily-item ${D?"expanded":""}" data-day-item="${f}">
            <button type="button" class="daily-row" data-day-idx="${f}" aria-expanded="${D?"true":"false"}">
              <span class="daily-day">${K(_)}</span>
              <div class="daily-icon-col">
                <ha-icon icon="${y}"></ha-icon>
                <span class="daily-precip">${K(N)}</span>
              </div>
              <span class="daily-low">${K(Zt(x,n))}</span>
              <div class="daily-range-track">
                <div
                  class="daily-range-fill"
                  style="left:${E.toFixed(1)}%;width:${M.toFixed(1)}%;background:linear-gradient(90deg, ${k} 0%, ${T} 100%);"
                ></div>
                ${I}
              </div>
              <span class="daily-high">${K(Zt(w,n))}</span>
              <ha-icon class="daily-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
            <div class="daily-details">${P.join("")}</div>
          </div>
        `}).join("");return`
      <ha-card class="section-card">
        <div class="card-header">
          <ha-icon icon="mdi:calendar-week"></ha-icon>
          <span>${K(Q("weather.daily",o))}</span>
        </div>
        <div class="daily-list">${m}</div>
      </ha-card>
    `}_buildSunCard(e,t,n,r=null){if(!e)return"";let a=e.polarState==="midnight_sun"?Q("sun.midnight_sun",t):e.polarState==="polar_night"?Q("sun.polar_night",t):e.minutesToTransition!==null?e.isAboveHorizon?Q("sun.until_sunset",t,{duration:Ba(e.minutesToTransition,t)}):Q("sun.until_sunrise",t,{duration:Ba(e.minutesToTransition,t)}):e.isAboveHorizon?Q("sun.above_horizon",t):Q("sun.below_horizon",t),o=oh(new Date,r,t),s=e.daylightMinutes!==null?Ba(e.daylightMinutes,t):"--",l=n?`
        <div class="astro-foot-row">
          <span>${K(Q("sun.daylight",t))}: <strong>${K(s)}</strong></span>
          ${e.elevation!==null?`<span>${e.elevation.toFixed(1)}\xB0</span>`:""}
        </div>
      `:`
        <div class="sun-schedule">
          <div class="sun-step">
            <span class="sun-step-label">${K(Q("sun.dawn",t))}</span>
            <span class="sun-step-time">${K(Ut(e.nextDawn,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${K(Q("sun.sunrise",t))}</span>
            <span class="sun-step-time">${K(Ut(e.todayRise||e.nextRising,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${K(Q("sun.noon",t))}</span>
            <span class="sun-step-time">${K(Ut(e.nextNoon,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${K(Q("sun.sunset",t))}</span>
            <span class="sun-step-time">${K(Ut(e.todaySet||e.nextSetting,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${K(Q("sun.dusk",t))}</span>
            <span class="sun-step-time">${K(Ut(e.nextDusk,r))}</span>
          </div>
        </div>
        <div class="astro-foot-row">
          <span>${K(Q("sun.daylight",t))}: <strong>${K(s)}</strong></span>
          ${e.elevation!==null?`<span>${K(Q("sun.elevation",t))}: <strong>${e.elevation.toFixed(1)}\xB0</strong></span>`:""}
          ${e.azimuth!==null?`<span>${K(Q("sun.azimuth",t))}: <strong>${Math.round(e.azimuth)}\xB0 ${K(lr(e.azimuth,t))}</strong></span>`:""}
        </div>
      `,d=!!e.entityId,c=o?`${Q("sun.title",t)} \xB7 ${o}`:Q("sun.title",t);return`
      <ha-card
        class="section-card astro-card ${d?"clickable":""}"
        ${d?`data-more-info="${K(e.entityId)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:weather-sunny" style="color:#ffb300;"></ha-icon>
            <span>${K(c)}</span>
          </div>
          <span class="header-meta">${K(a)}</span>
        </div>
        ${yh(e,n,r)}
        ${l}
      </ha-card>
    `}_buildMoonCard(e,t,n,r){let a=new Date,o=Ds(e),s=ph(a),l=o?e?.states?.[o]?.state:null,d=l&&cr.en[`moon.phase.${l}`]?l:s.computedPhaseKey,c=Q(`moon.phase.${d}`,n),u=t?.timezone||null,p=t?.latitude!=null&&Number(t.latitude)<0,h=Is(s.nextFullMoon,a,n,u),m=Is(s.nextNewMoon,a,n,u),g=n==="da"?s.ageDays.toFixed(1).replace(".",","):s.ageDays.toFixed(1);return`
      <ha-card
        class="section-card astro-card ${o?"clickable":""}"
        ${o?`data-more-info="${K(o)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:moon-waning-crescent" style="color:#f3d98b;"></ha-icon>
            <span>${K(Q("moon.title",n))}</span>
          </div>
          <span class="header-meta">${K(Q("moon.illumination",n,{percent:s.illuminationPercent}))}</span>
        </div>
        <div class="moon-main">
          ${mh(s.phaseFraction,r?46:56,p)}
          <div class="moon-info">
            <div class="moon-phase-name">${K(c)}</div>
            <div class="moon-age">${K(Q("moon.age",n,{days:g}))}</div>
          </div>
        </div>
        <div class="moon-events ${r?"compact":""}">
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-full" style="color:#f3d98b;"></ha-icon>
              <span>${K(Q("moon.next_full",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${K(h.dateTime)}</strong>
              <span class="moon-rel">${K(h.relative)}</span>
            </span>
          </div>
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-new" style="color:var(--secondary-text-color);"></ha-icon>
              <span>${K(Q("moon.next_new",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${K(m.dateTime)}</strong>
              <span class="moon-rel">${K(m.relative)}</span>
            </span>
          </div>
        </div>
      </ha-card>
    `}_buildLocationSwitcherHtml(e,t,n){return!Array.isArray(e)||e.length<=1?"":`
      <div class="location-switcher-scroll" id="location-switcher-scroll" role="tablist">
        <div class="location-switcher-strip">${e.map(a=>{let o=a.entityId===t,s=a.isCurrentUserDynamic&&!a.configName?Q("weather.my_location",n):a.name,l=a.highestAlertRank>=2,d=l?hn(a.highestAlertLevel):null;return`
          <button
            type="button"
            class="loc-chip ${o?"selected":""}"
            data-location-entity="${K(a.entityId)}"
            aria-pressed="${o?"true":"false"}"
          >
            ${a.isCurrentUserDynamic?'<ha-icon class="loc-chip-icon" icon="mdi:crosshairs-gps"></ha-icon>':""}
            <span class="loc-chip-label">${K(s)}</span>
            ${l&&d?`<span class="loc-alert-dot" style="background:${d.fg};" aria-hidden="true"></span>`:""}
          </button>
        `}).join("")}</div>
      </div>
    `}_buildAlertsHtml(e,t){return!Array.isArray(e)||e.length===0?"":`
      <div class="alerts-stack">
        ${e.map((n,r)=>{let a=String(n.id||`${n.entityId}:${r}`),o=hn(n.level),s=Qn(n.type,n.level),l=Q(`weather.alert_level_${n.level}`,t),d=vh(n.onset,n.expires,t),c=!!(n.description||n.impacts||n.instruction),u=this._expandedAlertIds.has(a),p=[l,d].filter(Boolean).join(" \xB7 ");return c?`
              <ha-card
                class="alert-banner expandable ${u?"expanded":""}"
                data-alert-card="${K(a)}"
                style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
              >
                <button
                  type="button"
                  class="alert-toggle-btn"
                  data-alert-toggle="${K(a)}"
                  aria-expanded="${u?"true":"false"}"
                >
                  <div class="alert-icon"><ha-icon icon="${K(s)}"></ha-icon></div>
                  <div class="alert-body">
                    <div class="alert-meta">${K(p)}</div>
                    <div class="alert-title">${K(n.headline||n.event)}</div>
                    ${n.description?`<div class="alert-preview">${K(n.description)}</div>`:""}
                  </div>
                  <ha-icon class="alert-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
                <div class="alert-expanded-body">
                  ${n.description?`<p class="alert-paragraph">${K(n.description)}</p>`:""}
                  ${n.impacts?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${K(Q("weather.alert_impacts",t))}</div>
                          <p class="alert-paragraph">${K(n.impacts)}</p>
                        </div>
                      `:""}
                  ${n.instruction?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${K(Q("weather.alert_instruction",t))}</div>
                          <p class="alert-paragraph">${K(n.instruction)}</p>
                        </div>
                      `:""}
                  <div class="alert-footer-actions">
                    <button
                      type="button"
                      class="alert-more-btn"
                      data-more-info="${K(n.entityId)}"
                    >
                      <ha-icon icon="mdi:information-outline"></ha-icon>
                      <span>${K(Q("weather.alert_details",t))}</span>
                    </button>
                  </div>
                </div>
              </ha-card>
            `:`
                <ha-card
                  class="alert-banner clickable"
                  data-more-info="${K(n.entityId)}"
                  tabindex="0"
                  role="button"
                  style="--alert-fg:${o.fg};--alert-bg:${o.bg};--alert-border:${o.border};"
                >
                  <div class="alert-main-row">
                    <div class="alert-icon"><ha-icon icon="${K(s)}"></ha-icon></div>
                    <div class="alert-body">
                      <div class="alert-meta">${K(p)}</div>
                      <div class="alert-title">${K(n.headline||n.event)}</div>
                    </div>
                  </div>
                </ha-card>
              `}).join("")}
      </div>
    `}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=rh(this._config,this._hass),{locations:n,activeLocation:r}=this._resolveLocationsModel(),a=r?.entityId||null,o=a?this._hass.states?.[a]:null;if(this.isConnected&&!document.hidden){let U=zi(this._hass,this._config);U.warnings.length>0&&ui("weather_alerts",Hi(U))}if(!o||!r){this.shadowRoot.innerHTML=`
        <ha-card style="padding:20px;text-align:center;color:var(--secondary-text-color);">
          ${K(Q("weather.empty",t))}
        </ha-card>
      `;return}let s=this._config.mode==="compact",l=o.attributes||{},d=String(o.state||"cloudy"),c=Number(l.temperature),u=l.temperature_unit||"\xB0C",p=l.wind_speed_unit||"km/h",h=l.precipitation_unit||"mm",m=l.pressure_unit||"hPa",g=l.visibility_unit||"km",f=r.timezone||null,b=bh(this._hass,r),_=Ds(this._hass),y=_?this._hass.states?.[_]?.state:"",v=r.includeOutdoorSensors?xh(this._hass,this._config):[],w=r.activeAlerts||[],x=os(this._hass,r),E=null;if(l.uv_index!=null&&!Number.isNaN(Number(l.uv_index)))E=Number(l.uv_index);else if(r.uvEntityId&&this._hass.states?.[r.uvEntityId]){let U=this._hass.states[r.uvEntityId].state,ee=Number(U);U!=="unavailable"&&U!=="unknown"&&U!==""&&!Number.isNaN(ee)&&Number.isFinite(ee)&&(E=ee)}let S=b?`${b.isComputed?"C":"E"}:${b.polarState}:${b.isAboveHorizon?1:0}:${b.elevation!=null?Math.round(b.elevation*2):""}:${b.minutesToTransition??""}`:"none",M=r.latitude!=null&&r.longitude!=null?`${r.latitude.toFixed(3)},${r.longitude.toFixed(3)}`:"",k=[t,this._config.mode,a,x,M,f||"",n.map(U=>`${U.entityId}:${U.name}:${U.highestAlertLevel}`).join(","),d,l.temperature,l.humidity,l.wind_speed,l.wind_bearing,l.pressure,l.cloud_coverage,E,S,y,this._hourlyForecast.length,this._dailyForecast.length,this._forecastLoading?1:0,v.map(U=>`${U.entityId}:${U.value}`).join(","),w.map(U=>`${U.id}:${U.level}:${U.headline}:${U.expires||""}`).join(",")].join("|");if(!e&&k===this._lastSignature)return;this._lastSignature=k;let T=this.shadowRoot.getElementById("hourly-scroll")?.scrollLeft||0,L=this.shadowRoot.getElementById("location-switcher-scroll")?.scrollLeft||0;this._cleanupOverflowObservers();let $=Ls[d]||Ls.partlycloudy,N=Fa[d]||"mdi:weather-partly-cloudy",I=Q(`cond.${d}`,t),P=l.apparent_temperature!=null?Number(l.apparent_temperature):u==="\xB0C"?hh(c,Number(l.wind_speed),p,Number(l.humidity)):null,D=P!==null&&!Number.isNaN(P)&&Math.abs(P-c)>=.8,R=this._dailyForecast[0]||null,q=R?.temperature!=null?Zt(R.temperature,u):"",Y=R?.templow!=null?Zt(R.templow,u):"",X=R?.precipitation!=null&&Number(R.precipitation)>0?`${Number(R.precipitation).toFixed(1)} ${h}`:"",B=l.wind_bearing!=null?Number(l.wind_bearing):null,J=B!==null?lr(B,t):"",H=l.wind_speed!=null?`${Number(l.wind_speed).toFixed(1)} ${p}${J?` \xB7 ${J}`:""}`:"",V=s?`
        <div class="hero-pills">
          ${H?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-windy"></ha-icon>
                  <span>${K(H)}</span>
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
                  <span>${K(X)}</span>
                </span>
              `:l.pressure!=null?`
                  <span class="hero-pill">
                    <ha-icon icon="mdi:gauge"></ha-icon>
                    <span>${Math.round(Number(l.pressure))} ${K(m)}</span>
                  </span>
                `:""}
        </div>
      `:"",G=x?`
        <div class="hero-location">
          <ha-icon icon="${r.isCurrentUserDynamic?"mdi:crosshairs-gps":"mdi:map-marker-outline"}"></ha-icon>
          <span>${K(x)}</span>
        </div>
      `:"",ne=`
      <ha-card
        class="hero-card clickable"
        data-more-info="${K(a)}"
        tabindex="0"
        role="button"
        style="--hero-fg:${$.fg};--hero-tint:${$.tint};--hero-border:${$.border};"
      >
        <div class="hero-top">
          <div class="hero-icon-box">
            <ha-icon icon="${N}"></ha-icon>
          </div>
          <div class="hero-temp-block">
            <div class="hero-temp">${K(Zt(c,u,1))}</div>
            <div class="hero-cond">${K(I)}</div>
            ${G}
          </div>
          <div class="hero-right">
            ${q&&Y?`<div class="hero-hl">${K(Q("weather.high_low",t,{high:q,low:Y}))}</div>`:""}
            ${D?`<div class="hero-feels">${K(Q("weather.feels_like",t,{temp:Zt(P,u)}))}</div>`:""}
          </div>
        </div>
        ${V}
      </ha-card>
    `,ge="";if(!s){let U=se=>v.find(xe=>xe.deviceClass===se)?.entityId||a,ee=[];if(l.wind_speed!=null){let se=B!==null?(B+180)%360:0,xe=lh(l.wind_speed,p,t),Te=[J?`${J} \xB7 ${xe}`:xe,l.wind_gust_speed!=null?Q("weather.gust",t,{value:`${Number(l.wind_gust_speed).toFixed(1)} ${p}`}):""].filter(Boolean);ee.push({label:Q("weather.wind",t),value:`${Number(l.wind_speed).toFixed(1)} ${p}`,sub:Te.join(" \xB7 "),icon:B!==null?"mdi:navigation":"mdi:weather-windy",iconRotate:B!==null?se:null,color:"#26a69a",targetEntityId:U("wind_speed")})}if(l.humidity!=null&&ee.push({label:Q("weather.humidity",t),value:`${Math.round(Number(l.humidity))}%`,sub:l.dew_point!=null?Q("weather.dew_point",t,{value:Zt(l.dew_point,u,1)}):"",icon:"mdi:water-percent",color:"#29b6f6",targetEntityId:U("humidity")}),l.pressure!=null&&ee.push({label:Q("weather.pressure",t),value:`${Math.round(Number(l.pressure))} ${m}`,sub:dh(l.pressure,m,t),icon:"mdi:gauge",color:"#7e57c2",targetEntityId:U("atmospheric_pressure")}),l.cloud_coverage!=null&&ee.push({label:Q("weather.clouds",t),value:`${Math.round(Number(l.cloud_coverage))}%`,sub:uh(l.cloud_coverage,t),icon:"mdi:cloud-outline",color:"#90a4ae",targetEntityId:a}),E!=null){let se=ch(E,t);ee.push({label:Q("weather.uv",t),value:E.toFixed(1),sub:se.label,icon:"mdi:sun-wireless-outline",color:se.color,targetEntityId:r.uvEntityId||U("uv_index")||a})}l.visibility!=null&&ee.push({label:Q("weather.visibility",t),value:`${Number(l.visibility).toFixed(1)} ${g}`,sub:"",icon:"mdi:eye-outline",color:"#42a5f5",targetEntityId:a}),D&&ee.push({label:Q("weather.feels_like_label",t),value:Zt(P,u,1),sub:"",icon:"mdi:thermometer",color:za(P,u),targetEntityId:a}),X&&ee.push({label:Q("weather.precipitation",t),value:X,sub:Q("weather.today",t),icon:"mdi:weather-rainy",color:"#29b6f6",targetEntityId:U("precipitation")}),ee.length>0&&(ge=`
          <div class="metrics-grid">
            ${ee.map(se=>`
                  <ha-card
                    class="metric-tile clickable"
                    data-more-info="${K(se.targetEntityId||a)}"
                    tabindex="0"
                    role="button"
                  >
                    <div class="metric-icon" style="color:${se.color};background:color-mix(in srgb, ${se.color} 16%, transparent);">
                      <ha-icon icon="${se.icon}" ${se.iconRotate!==null&&se.iconRotate!==void 0?`style="transform:rotate(${se.iconRotate}deg);"`:""}></ha-icon>
                    </div>
                    <div class="metric-body">
                      <div class="metric-label">${K(se.label)}</div>
                      <div class="metric-value">${K(se.value)}</div>
                      ${se.sub?`<div class="metric-sub">${K(se.sub)}</div>`:""}
                    </div>
                  </ha-card>
                `).join("")}
          </div>
        `)}let we=this._buildLocationSwitcherHtml(n,a,t),fe=this._buildAlertsHtml(w,t),Se=!s&&v.length>0?`
          <ha-card class="section-card">
            <div class="card-header">
              <ha-icon icon="mdi:thermometer-lines"></ha-icon>
              <span>${K(Q("weather.measured_outside",t))}</span>
            </div>
            <div class="outdoor-list">
              ${v.map(U=>`
                    <button type="button" class="outdoor-row" data-more-info="${K(U.entityId)}">
                      <span class="outdoor-name">${K(U.name)}</span>
                      <span class="outdoor-val">${K(U.value)}</span>
                    </button>
                  `).join("")}
            </div>
          </ha-card>
        `:"",Ae=this._buildHourlySection(this._hourlyForecast,u,h,p,t,s,f),F=s?"":this._buildDailySection(this._dailyForecast,c,u,h,p,t),me=this._buildSunCard(b,t,s,f),ke=this._buildMoonCard(this._hass,r,t,s),Ee=s?`
        <div class="weather-stack compact">
          ${we}
          ${fe}
          <div class="compact-top-grid">
            ${ne}
            ${Ae}
          </div>
          <div class="astro-pair ${me?"":"single"}">
            ${me}
            ${ke}
          </div>
        </div>
      `:`
        <div class="weather-full-root">
          ${we}
          ${fe}
          <div class="weather-columns">
            <div class="weather-col">
              ${ne}
              ${ge}
              ${Se}
              ${me}
              ${ke}
            </div>
            <div class="weather-col">
              ${Ae}
              ${F}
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
      <div class="weather-root">${Ee}</div>
    `;let C=this.shadowRoot.getElementById("location-switcher-scroll");C&&(L>0&&window.requestAnimationFrame(()=>{C.scrollLeft=L}),this._bindHorizontalOverflowFade(C)),this.shadowRoot.querySelectorAll("[data-location-entity]").forEach(U=>{U.addEventListener("click",()=>{let ee=U.getAttribute("data-location-entity");!ee||ee===a||(yn("selection"),this._selectedEntityId=ee,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._hourlyForecast=[],this._dailyForecast=[],this._lastSignature="",this._config.mode==="compact"&&Yn(ee,{targetMode:"full",ttlMs:6e4}),this._ensureForecasts(),this._render(!1))})}),this.shadowRoot.querySelectorAll("[data-alert-toggle]").forEach(U=>{U.addEventListener("click",()=>{let ee=U.getAttribute("data-alert-toggle");if(!ee)return;yn("selection");let se=!this._expandedAlertIds.has(ee);se?this._expandedAlertIds.add(ee):this._expandedAlertIds.delete(ee),U.closest("[data-alert-card]")?.classList.toggle("expanded",se),U.setAttribute("aria-expanded",se?"true":"false")})});let O=this.shadowRoot.getElementById("hourly-scroll");O&&(T>0&&window.requestAnimationFrame(()=>{O.scrollLeft=T}),this._bindHorizontalOverflowFade(O));let te=this.shadowRoot.querySelectorAll("[data-hour-idx]"),he=this.shadowRoot.querySelectorAll("[data-hour-dot-idx]"),Z=this.shadowRoot.getElementById("hourly-meta");te.forEach(U=>{U.addEventListener("click",()=>{let ee=Number(U.getAttribute("data-hour-idx"));Number.isNaN(ee)||ee===this._selectedHourIndex||(yn("selection"),this._selectedHourIndex=ee,te.forEach(se=>{se.classList.toggle("selected",Number(se.getAttribute("data-hour-idx"))===ee)}),he.forEach(se=>{let xe=Number(se.getAttribute("data-hour-dot-idx"))===ee;se.setAttribute("r",xe?"4.4":"2.4"),se.setAttribute("fill",xe?"#42a5f5":"var(--ha-card-background, var(--card-background-color))")}),Z&&(Z.textContent=U.getAttribute("data-hour-meta")||""))})});let oe=this.shadowRoot.querySelectorAll("[data-day-item]");this.shadowRoot.querySelectorAll("[data-day-idx]").forEach(U=>{U.addEventListener("click",()=>{let ee=Number(U.getAttribute("data-day-idx"));Number.isNaN(ee)||(yn("selection"),this._expandedDayIndex=this._expandedDayIndex===ee?null:ee,oe.forEach(se=>{let xe=Number(se.getAttribute("data-day-item"))===this._expandedDayIndex;se.classList.toggle("expanded",xe),se.querySelector("[data-day-idx]")?.setAttribute("aria-expanded",xe?"true":"false")}))})}),this.shadowRoot.querySelectorAll("[data-more-info]").forEach(U=>{let ee=U.getAttribute("data-more-info");ee&&(U.addEventListener("click",()=>this._openMoreInfo(ee)),U.addEventListener("keydown",se=>{(se.key==="Enter"||se.key===" ")&&(se.preventDefault(),this._openMoreInfo(ee))}))})}};customElements.get("mj-weather-card")||customElements.define("mj-weather-card",qa);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-weather-card")||window.customCards.push({type:"mj-weather-card",name:"MJ Weather",description:"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases."});var Sh={dashboard_path:null,title:null,language:null,navigation:{use_navbar:!0,use_popups:!0,show_media_player:!0,media_require_area:!1,desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0},home:{house_mode_entity:null,quick_scenes:[],quick_launcher:[],preheat_temp_threshold:5,preheat_morning_start:"05:30",preheat_morning_end:"09:30",preheat_calendar_window_minutes:90,ev_low_battery_threshold:35,air_quality_pm25_threshold:25,air_quality_co2_threshold:1e3,high_humidity_threshold:72,show_attention_section:!0},lighting:{all_lights_entity:null,priority_labels:[]},weather:{entity:null,locations:[],outdoor_entities:[],outdoor_area_ids:[],home_alert_min_level:"yellow"},energy:{price_entity:null,price_level_entity:null,remaining_lowest_entity:null,today_lowest_entity:null,today_highest_entity:null,tomorrow_lowest_entity:null,tomorrow_highest_entity:null,cheapest_window_entity:null,in_cheapest_window_entity:null,threshold_entities:[],related_entities:[],chart_card:null},vehicles:{label:"vehicle",items:[]},rooms:{floor_order:[],show_device_shortcut:!0},system:{low_battery_threshold:20,show_repairs:!0,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[]},exclusions:{floors:[],areas:[],devices:[],entities:[],labels:[]}};function Os(i,e){let t={...i};if(!e||typeof e!="object"||Array.isArray(e))return t;for(let[n,r]of Object.entries(e)){if(r===void 0)continue;let a=t[n],o=a!==null&&typeof a=="object"&&!Array.isArray(a)&&r!==null&&typeof r=="object"&&!Array.isArray(r);t[n]=o?Os(a,r):r}return t}function rt(i){let e=i&&typeof i.options=="object"&&i.options!==null?i.options:i||{},t=Os(Sh,e),n="";if(!t.dashboard_path&&typeof window<"u"&&window.location?.pathname){let a=window.location.pathname.split("/").filter(Boolean)[0]||"";a&&!["config","profile","developer-tools","auth"].includes(a)&&(n=a)}let r=String(t.dashboard_path||n||"lovelace").replace(/^\/+|\/+$/g,"");return t.dashboard_path=r||"lovelace",t}var zs="mj_home_scroll:";var Ua=new Map,js=!1,Hs=window.location.pathname,dr=null,Va=null;function Fs(i){return/\/(room_|vehicle_|system_)/.test(String(i||""))}function kh(i,e,t){return t?!0:!i||i===e?!1:!!(Fs(i)&&!Fs(e)||/\/(lights|climate|media|security|sensors|calendar|weather|automations|system)$/.test(i)&&/\/more$/.test(e))}function qs(){let i=[],e=document.querySelector("home-assistant");if(!e)return i;let t=[{node:e,depth:0}],n=new Set;for(;t.length>0;){let{node:r,depth:a}=t.shift();if(!r||n.has(r)||a>7)continue;n.add(r);let o=r.shadowRoot;if(o){let s=o.querySelector("#view, hui-view-container");s&&i.push(s);let l=o.querySelectorAll("home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root, hui-view-container");for(let d of l)t.push({node:d,depth:a+1})}if(r.children)for(let s of r.children){let l=s.tagName;(l==="HA-PANEL-LOVELACE"||l==="PARTIAL-PANEL-RESOLVER"||l==="HUI-ROOT"||l==="HUI-VIEW-CONTAINER")&&t.push({node:s,depth:a+1})}}return i}function Eh(){let i=Math.max(window.scrollY||0,document.documentElement?.scrollTop||0,document.body?.scrollTop||0);for(let e of qs())typeof e.scrollTop=="number"&&e.scrollTop>i&&(i=e.scrollTop);return Math.round(i)}function Th(i){let e=!1,t=qs();for(let a of t){let o=(a.scrollHeight||0)-(a.clientHeight||0);if(o>20){let s=Math.min(i,o);a.scrollTop=s,o>=i-8&&Math.abs(a.scrollTop-s)<=6&&(e=!0)}}let r=((document.scrollingElement||document.documentElement)?.scrollHeight||0)-window.innerHeight;if(r>20){let a=Math.min(i,r);window.scrollTo({top:a,behavior:"instant"}),r>=i-8&&Math.abs((window.scrollY||0)-a)<=6&&(e=!0)}return e}function Bs(i=window.location.pathname){if(!i)return;let e=Eh();Ua.set(i,e);try{window.sessionStorage?.setItem(`${zs}${i}`,String(e))}catch{}}function Ah(i){if(Ua.has(i))return Ua.get(i);try{let e=window.sessionStorage?.getItem(`${zs}${i}`);if(e!=null){let t=Number(e);if(!Number.isNaN(t)&&t>0)return t}}catch{}return 0}function $h(i){dr&&(dr(),dr=null);let e=Ah(i);if(!e||e<10)return;let t=!1,n=Date.now(),r=null,a=null,o=()=>{t=!0,r!==null&&(window.cancelAnimationFrame(r),r=null),a!==null&&(window.clearTimeout(a),a=null),window.removeEventListener("touchstart",o,{capture:!0}),window.removeEventListener("wheel",o,{capture:!0})};window.addEventListener("touchstart",o,{passive:!0,capture:!0}),window.addEventListener("wheel",o,{passive:!0,capture:!0}),dr=o;let s=()=>{if(t||window.location.pathname!==i){o();return}let l=Th(e),d=Date.now()-n;if(l&&d>180){o();return}if(d>=1e3){o();return}a=window.setTimeout(()=>{r=window.requestAnimationFrame(s)},45)};r=window.requestAnimationFrame(s)}function Vs(){if(js)return;js=!0,window.__mjHomeSaveScroll=()=>Bs(window.location.pathname);let i=()=>{Va===null&&(Va=window.setTimeout(()=>{Va=null,Bs(window.location.pathname)},100))};window.addEventListener("scroll",t=>{let n=t?.target;n&&n!==document&&n!==window&&n!==document.documentElement&&n.id!=="view"&&n.tagName!=="HUI-VIEW-CONTAINER"||i()},{passive:!0,capture:!0});let e=t=>{let n=window.location.pathname,r=Hs;n!==r&&(Hs=n,kh(r,n,t)&&$h(n))};window.addEventListener("popstate",()=>e(!0)),window.addEventListener("location-changed",()=>e(!1))}var ur={en:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalist, registry-driven dynamic dashboard with responsive navigation and popups.","views.home":"Home","views.rooms":"Rooms","views.energy":"Energy","views.vehicles":"Vehicles","views.more":"More","views.climate":"Climate","views.lights":"Lights","views.media":"Media","views.security":"Security","views.sensors":"Sensors","views.calendar":"Calendar","views.weather":"Weather","views.automations":"Automations","views.system":"System","views.devices":"Devices","views.batteries":"Batteries","views.updates":"Updates","views.unavailable":"Unavailable","views.repairs":"Repairs","sections.electricity_prices":"Electricity prices","sections.active_now":"Active now","sections.active_lights":"Active lights","sections.playing_now":"Playing now","sections.home_overview":"Overview","sections.attention":"Attention","sections.floors":"Floors","sections.quick_scenes":"Quick scenes","sections.quick_launcher":"Quick actions","sections.house_mode":"House mode","sections.blinds":"Blinds","sections.cameras":"Cameras","sections.preheat_vehicles":"Preheat vehicle","home.indoor_climate":"Indoor climate","home.security_overview":"Security & cameras","home.calendar_overview":"Calendar","home.media_overview":"Media","lights.manage_active":"All lights","lights.unassigned":"Other lights","lights.scenes":"Scenes","lights.all_off":"All lights are off","lights.no_lights":"No lights found","energy.current_price":"Current price","energy.cheapest_window":"Cheapest window","energy.cheapest_window_now":"Cheapest window now","energy.lowest_remaining_today":"Lowest remaining today","energy.lowest_remaining_short":"Lowest left","energy.lowest_today":"Lowest today","energy.highest_today":"Highest today","energy.lowest_tomorrow":"Lowest tomorrow","energy.highest_tomorrow":"Highest tomorrow","energy.daily_highlights":"Daily highlights","energy.price_thresholds":"Price thresholds","energy.threshold_low":"Low threshold","energy.threshold_medium":"Medium threshold","energy.threshold_high":"High threshold","energy.managed_devices":"Related devices","energy.power_and_energy":"Power & energy","energy.open_full_view":"Full view","energy.high_price_alert":"High electricity price","energy.cheap_now_title":"Cheap electricity now","energy.cheap_now_subtitle":"Good time for appliances or charging","rooms.other_areas":"Other areas","rooms.no_areas":"No areas configured in Home Assistant","rooms.lights":"Lights","rooms.climate_and_comfort":"Climate & comfort","rooms.media":"Media","rooms.cameras_and_sensors":"Cameras & environment","rooms.environment":"Environment","rooms.switches_and_controls":"Controls","rooms.devices":"Devices","rooms.open_devices":"View all devices","rooms.devices_in_area":"Devices in {area}","rooms.no_entities":"No visible entities in this area","rooms.no_devices":"No devices assigned to this area","rooms.turn_off_area_lights":"All off","vehicles.fleet_map":"Fleet map","vehicles.battery_and_range":"Battery & range","vehicles.charging_control":"Charging control","vehicles.climate_and_comfort":"Climate & comfort","vehicles.security_and_access":"Security & access","vehicles.remote_and_tracking":"Remote & tracking","vehicles.remote_controls":"Remote controls","vehicles.location_and_tracking":"Location & tracking","vehicles.no_vehicles":"No vehicles configured or labeled","vehicles.charging_now":"Charging","climate.thermostats":"Thermostats","climate.blinds_and_covers":"Blinds & covers","climate.air_quality_and_fans":"Air quality & fans","climate.no_devices":"No climate devices found","media.by_area":"Media players","media.music_center":"Music","media.other_players":"TV & other players","media.unassigned":"Other media players","media.no_players":"No media players found","security.cameras":"Cameras","security.overview":"Security overview","security.locks":"Locks","security.doors_and_windows":"Doors & windows","security.doors_and_safety":"Doors, locks & safety","security.safety_and_motion":"Safety & motion","security.indoor_activity":"Indoor activity","security.all_secured":"All doors, locks & safety sensors are clear","security.all_quiet":"No active motion or presence right now","security.no_devices":"No security devices found","security.siren":"Siren","confirm.siren":"Trigger {name}?","confirm.open_all_blinds":"Open all blinds?","confirm.close_all_blinds":"Close all blinds?","confirm.preheat_vehicle":"Start preheating {name}?","calendar.schedule":"Schedule","calendar.todo_lists":"To-do lists","calendar.no_calendars":"No calendars or to-do lists found","system.overview":"System overview","system.health":"System health","system.attention_needed":"Needs attention","system.all_healthy":"All systems healthy","system.quick_access":"Maintenance & tools","system.devices_count":"{count} devices","system.low_batteries_count":"{count} low","system.updates_count":"{count} pending","system.unavailable_count":"{count} unavailable","system.short_batteries":"{count} low batteries","system.short_updates":"{count} updates","system.short_unavailable":"{count} unavailable","system.repairs_count":"{count} issues","system.all_good":"All clear","system.no_low_batteries":"All batteries are healthy","system.no_updates":"Everything is up to date","system.no_unavailable":"All entities are available","system.no_repairs":"No active repair issues","system.unassigned_devices":"Unassigned devices","system.open_settings":"Settings","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"Healthy","system.backup_attention":"Check backup","actions.turn_off_all":"All off","actions.pause_all":"Pause","actions.open_all":"Open all","actions.close_all":"Close all","actions.open_devices":"Devices","badges.lights_on":"Lights on","badges.media_playing":"Playing","badges.system_attention":"System","more.lights_summary":"{count} lights","more.climate_summary":"{count} climate controls","more.security_summary":"{count} cameras & sensors","more.sensors_summary":"{count} sensors","more.calendar_summary":"Schedule & to-do","more.weather_summary":"Forecast, sun & moon","more.automations_summary":"{count} automations","more.sections_title":"Explore"},da:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalistisk, registerdrevet dynamisk dashboard med responsiv navigation og popups.","views.home":"Hjem","views.rooms":"Rum","views.energy":"Energi","views.vehicles":"Biler","views.more":"Mere","views.climate":"Klima","views.lights":"Lys","views.media":"Medier","views.security":"Sikkerhed","views.sensors":"Sensorer","views.calendar":"Kalender","views.weather":"Vejr","views.automations":"Automatiseringer","views.system":"System","views.devices":"Enheder","views.batteries":"Batterier","views.updates":"Opdateringer","views.unavailable":"Utilg\xE6ngelige","views.repairs":"Reparationer","sections.electricity_prices":"Elpriser","sections.active_now":"Aktivt lige nu","sections.active_lights":"T\xE6ndte lys","sections.playing_now":"Spiller nu","sections.home_overview":"Overblik","sections.attention":"Opm\xE6rksomhed","sections.floors":"Etager","sections.quick_scenes":"Hurtige scener","sections.quick_launcher":"Hurtighandlinger","sections.house_mode":"Hustilstand","sections.blinds":"Gardiner","sections.cameras":"Kameraer","sections.preheat_vehicles":"Forvarm bil","home.indoor_climate":"Indeklima","home.security_overview":"Sikkerhed & kameraer","home.calendar_overview":"Kalender","home.media_overview":"Medier","lights.manage_active":"Alle lys","lights.unassigned":"\xD8vrige lys","lights.scenes":"Scener","lights.all_off":"Alt lys er slukket","lights.no_lights":"Ingen lys fundet","energy.current_price":"Aktuel pris","energy.cheapest_window":"Billigste vindue","energy.cheapest_window_now":"Billigste vindue nu","energy.lowest_remaining_today":"Laveste tilbage i dag","energy.lowest_remaining_short":"Billigst","energy.lowest_today":"Laveste i dag","energy.highest_today":"H\xF8jeste i dag","energy.lowest_tomorrow":"Laveste i morgen","energy.highest_tomorrow":"H\xF8jeste i morgen","energy.daily_highlights":"Dagens h\xF8jdepunkter","energy.price_thresholds":"Prisgr\xE6nser","energy.threshold_low":"Lav gr\xE6nse","energy.threshold_medium":"Mellem gr\xE6nse","energy.threshold_high":"H\xF8j gr\xE6nse","energy.managed_devices":"Tilknyttede enheder","energy.power_and_energy":"Str\xF8m & energi","energy.open_full_view":"Fuld oversigt","energy.high_price_alert":"H\xF8j elpris","energy.cheap_now_title":"Billig str\xF8m lige nu","energy.cheap_now_subtitle":"Godt tidspunkt til vask eller opladning","rooms.other_areas":"\xD8vrige omr\xE5der","rooms.no_areas":"Ingen omr\xE5der konfigureret i Home Assistant","rooms.lights":"Lys","rooms.climate_and_comfort":"Klima & komfort","rooms.media":"Medier","rooms.cameras_and_sensors":"Kameraer & milj\xF8","rooms.environment":"Milj\xF8","rooms.switches_and_controls":"Styring","rooms.devices":"Enheder","rooms.open_devices":"Vis alle enheder","rooms.devices_in_area":"Enheder i {area}","rooms.no_entities":"Ingen synlige entiteter i dette omr\xE5de","rooms.no_devices":"Ingen enheder tilknyttet dette omr\xE5de","rooms.turn_off_area_lights":"Sluk alt","vehicles.fleet_map":"Kort over biler","vehicles.battery_and_range":"Batteri & r\xE6kkevidde","vehicles.charging_control":"Opladning","vehicles.climate_and_comfort":"Klima & komfort","vehicles.security_and_access":"Sikkerhed & adgang","vehicles.remote_and_tracking":"Fjernstyring & sporing","vehicles.remote_controls":"Fjernstyring","vehicles.location_and_tracking":"Placering & sporing","vehicles.no_vehicles":"Ingen biler konfigureret eller m\xE6rket","vehicles.charging_now":"Lader","climate.thermostats":"Termostater","climate.blinds_and_covers":"Gardiner & afsk\xE6rmning","climate.air_quality_and_fans":"Luftkvalitet & bl\xE6sere","climate.no_devices":"Ingen klimaenheder fundet","media.by_area":"Medieafspillere","media.music_center":"Musik","media.other_players":"TV & \xF8vrige afspillere","media.unassigned":"\xD8vrige medieafspillere","media.no_players":"Ingen medieafspillere fundet","security.cameras":"Kameraer","security.overview":"Sikkerhedsoverblik","security.locks":"L\xE5se","security.doors_and_windows":"D\xF8re & vinduer","security.doors_and_safety":"D\xF8re, l\xE5se & sikkerhed","security.safety_and_motion":"Sikkerhed & bev\xE6gelse","security.indoor_activity":"Indend\xF8rs aktivitet","security.all_secured":"Alle d\xF8re, l\xE5se og sikkerhedssensorer er sikrede","security.all_quiet":"Ingen aktiv bev\xE6gelse eller tilstedev\xE6relse lige nu","security.no_devices":"Ingen sikkerhedsenheder fundet","security.siren":"Sirene","confirm.siren":"Udl\xF8s {name}?","confirm.open_all_blinds":"\xC5bn alle gardiner?","confirm.close_all_blinds":"Luk alle gardiner?","confirm.preheat_vehicle":"Start forvarmning af {name}?","calendar.schedule":"Kalender","calendar.todo_lists":"Opgavelister","calendar.no_calendars":"Ingen kalendere eller opgavelister fundet","system.overview":"Systemoversigt","system.health":"Systemstatus","system.attention_needed":"Kr\xE6ver opm\xE6rksomhed","system.all_healthy":"Alt k\xF8rer som det skal","system.quick_access":"Vedligeholdelse & v\xE6rkt\xF8jer","system.devices_count":"{count} enheder","system.low_batteries_count":"{count} lave","system.updates_count":"{count} tilg\xE6ngelige","system.unavailable_count":"{count} utilg\xE6ngelige","system.short_batteries":"{count} lave batterier","system.short_updates":"{count} opdateringer","system.short_unavailable":"{count} utilg\xE6ngelige","system.repairs_count":"{count} problemer","system.all_good":"Alt i orden","system.no_low_batteries":"Alle batterier har det godt","system.no_updates":"Alt er opdateret","system.no_unavailable":"Alle entiteter er tilg\xE6ngelige","system.no_repairs":"Ingen aktive reparationsproblemer","system.unassigned_devices":"Enheder uden omr\xE5de","system.open_settings":"Indstillinger","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"I orden","system.backup_attention":"Tjek backup","actions.turn_off_all":"Sluk alt","actions.pause_all":"Pause","actions.open_all":"\xC5bn alle","actions.close_all":"Luk alle","actions.open_devices":"Enheder","badges.lights_on":"T\xE6ndte lys","badges.media_playing":"Afspiller","badges.system_attention":"System","more.lights_summary":"{count} lys","more.climate_summary":"{count} klimaenheder","more.security_summary":"{count} kameraer & sensorer","more.sensors_summary":"{count} sensorer","more.calendar_summary":"Kalender & opgaver","more.weather_summary":"Prognose, sol & m\xE5ne","more.automations_summary":"{count} automatiseringer","more.sections_title":"Udforsk"}};function De(i,e){let t=i?.language||i?.display_language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function A(i,e="en",t={}){let r=(ur[e]||ur.en||{})[i]??ur.en?.[i]??ur.da?.[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),()=>String(o));return r}var Mh=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","problem"]),Ch=new Set(["motion","occupancy","presence","moisture","smoke","gas","carbon_monoxide","tamper","vibration","sound","problem"]),Lh=new Set(["door","window","garage_door","opening"]);function gt(i){return Array.isArray(i)?new Set(i.map(e=>String(e))):new Set}function Ot(i){return String(i||"").split(".")[0]}function Ne(i,e){return i?.entities?.[e]||null}function Ih(i,e){return e&&i?.devices?.[e]||null}function Ei(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=Ih(i,r);if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function Sn(i,e){for(let t of Ei(i,e))if(t.area_id)return t.area_id;return null}function Wi(i,e){return Ei(i,e).some(t=>t.disabled_by!=null)}function Wa(i,e,t){return!t||t.size===0||!e?!1:t.has(e)?!0:Ei(i,e).some(n=>t.has(n.id))}function Ga(i,e){let t=[];for(let n of Ei(i,e))Array.isArray(n.labels)&&t.push(...n.labels);return t}function wt(i,e){let t=Ne(i,e);return t?.area_id?t.area_id:Sn(i,t?.device_id)}function Us(i,e,t=!1){let n=new Set,r=Ne(i,e);if(Array.isArray(r?.labels)&&r.labels.forEach(a=>n.add(a)),t){for(let s of Ga(i,r?.device_id))n.add(s);let a=wt(i,e),o=a?i?.areas?.[a]:null;Array.isArray(o?.labels)&&o.labels.forEach(s=>n.add(s))}return n}function It(i,e){return i?.states?.[e]?.attributes?.friendly_name||e}function ei(i){return i?.name_by_user||i?.name||i?.id||"Device"}var Nh=new Set(["temperature","humidity","illuminance","power","energy","carbon_dioxide","pm25","aqi"]),Ph=new Set(["motion","occupancy","presence","door","window","garage_door","opening","moisture","smoke","carbon_monoxide","gas","tamper"]);function Ws(i,e){if(Ot(e)!=="sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return Nh.has(t)}function Gs(i,e){if(Ot(e)!=="binary_sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return Ph.has(t)}function kn(i,e,t,n={}){let{allowDiagnostic:r=!1,allowConfig:a=!1,excludedVehicleEntitySet:o=null,ignoreAreaExclusions:s=!1}=n;if(!e||!i?.states?.[e])return!0;let l=Ne(i,e);if(l?.hidden===!0||l?.hidden_by!=null||l?.disabled_by!=null||Wi(i,l?.device_id))return!0;let d=l?.entity_category;if(d==="diagnostic"&&!r||d==="config"&&!a||o&&o.has(e))return!0;let c=t?.exclusions||{};if(gt(c.entities).has(e))return!0;let p=gt(c.devices);if(Wa(i,l?.device_id,p))return!0;if(!s){let m=wt(i,e),g=gt(c.areas);if(m&&g.has(m))return!0;let f=m?i?.areas?.[m]?.floor_id:null,b=gt(c.floors);if(f&&b.has(f))return!0}let h=gt(c.labels);if(h.size>0){let m=Us(i,e,!0);for(let g of h)if(m.has(g))return!0}return!1}function ti(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Rh(i,e){let t=gt(e?.exclusions?.floors),n=Array.isArray(e?.rooms?.floor_order)?e.rooms.floor_order:[],r=Object.values(i?.floors||{}).filter(a=>a&&!t.has(a.floor_id));return n.length===0?r:[...r].sort((a,o)=>{let s=n.indexOf(a.floor_id),l=n.indexOf(o.floor_id);return s===-1&&l===-1?0:s===-1?1:l===-1?-1:s-l})}function Ka(i,e){let t=gt(e?.exclusions?.areas),n=gt(e?.exclusions?.floors),r=gt(e?.exclusions?.labels);return Object.values(i?.areas||{}).filter(a=>!(!a||t.has(a.area_id)||a.floor_id&&n.has(a.floor_id)||r.size>0&&Array.isArray(a.labels)&&a.labels.some(o=>r.has(o))))}function Ti(i,e,t){let{floorGroups:n,unassignedAreas:r}=Ya(i,t),a=new Set;for(let c of n)for(let u of c.areas)a.add(u.area_id);for(let c of r)a.add(c.area_id);let o=new Map,s=[];for(let c of e){let u=wt(i,c);u&&a.has(u)?(o.has(u)||o.set(u,[]),o.get(u).push(c)):s.push(c)}let l=n.map(c=>({floor:c.floor,areaGroups:c.areas.map(u=>({area:u,entities:o.get(u.area_id)||[]})).filter(u=>u.entities.length>0)})).filter(c=>c.areaGroups.length>0),d=r.map(c=>({area:c,entities:o.get(c.area_id)||[]})).filter(c=>c.entities.length>0);return{floorSections:l,unassignedAreaGroups:d,unassignedEntities:s}}function Ya(i,e){let t=Rh(i,e),n=Ka(i,e),r=new Set(t.map(s=>s.floor_id)),a=t.map(s=>({floor:s,areas:n.filter(l=>l.floor_id===s.floor_id)})).filter(s=>s.areas.length>0),o=n.filter(s=>!s.floor_id||!r.has(s.floor_id));return{floorGroups:a,unassignedAreas:o}}function ue(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>Ot(r)===e&&!kn(i,r,t,n)).sort((r,a)=>It(i,r).localeCompare(It(i,a)))}function Ks(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>wt(i,r)===e&&!kn(i,r,t,n)).sort((r,a)=>It(i,r).localeCompare(It(i,a)))}function Ys(i,e){if(!e?.parent_device_id)return!1;let t=Sn(i,e.parent_device_id);return!e.area_id||e.area_id===t}function Xs(i,e,t){let n=gt(t?.exclusions?.devices),r=gt(t?.exclusions?.labels);return Object.values(i?.devices||{}).filter(a=>!a||Wi(i,a.id)||Ys(i,a)||Wa(i,a.id,n)||r.size>0&&Ga(i,a.id).some(l=>r.has(l))?!1:Sn(i,a.id)===e).sort((a,o)=>ei(a).localeCompare(ei(o)))}function hr(i,e){let t=gt(e?.exclusions?.devices),n=gt(e?.exclusions?.labels),r=gt(e?.exclusions?.areas),a=gt(e?.exclusions?.floors);return Object.values(i?.devices||{}).filter(o=>{if(!o||Wi(i,o.id)||Ys(i,o)||Wa(i,o.id,t))return!1;if(r.size>0||a.size>0){let s=Sn(i,o.id);if(s){if(r.has(s))return!1;let l=i?.areas?.[s]?.floor_id;if(l&&a.has(l))return!1}}return!(n.size>0&&Ga(i,o.id).some(l=>n.has(l)))}).sort((o,s)=>ei(o).localeCompare(ei(s)))}function Xa(i,e,t=[]){let n=Array.isArray(t)?t:[],r=n.length,a=o=>{let s=Us(i,o,!1);for(let l=0;l<n.length;l+=1)if(s.has(n[l]))return l;return r};return[...e].sort((o,s)=>{let l=a(o)-a(s);return l!==0?l:It(i,o).localeCompare(It(i,s))})}function Wt(i,e){let t=ss(i,e);if(t)return t;let n=e?.weather?.entity;return n&&i?.states?.[n]?n:ue(i,"weather",e)[0]||null}function Qs(i,e){return ue(i,"person",e)}function Gi(i,e,t=null){let n=e?.lighting?.all_lights_entity||null,r=ue(i,"light",e,{excludedVehicleEntitySet:t}).filter(a=>a!==n);return Xa(i,r,e?.lighting?.priority_labels)}function pr(i,e,t=null){return ue(i,"media_player",e,{excludedVehicleEntitySet:t})}function mr(i,e,t=null){return ue(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Mh.has(r)})}function Js(i,e,t=null){return ue(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Lh.has(r)})}function gr(i,e,t=null){return ue(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Ch.has(r)})}function fr(i,e,t=null){let n=Number(e?.system?.low_battery_threshold??20),r=$t(e,t),a=Mt(i,r),o=Tt(r),s=Date.now(),l=Object.keys(i?.states||{}),d=[],c=[],u=[],p=[],h=[];for(let g of l){if(kn(i,g,e,{allowDiagnostic:!0}))continue;let f=Ot(g),b=i.states[g],_=b?.state,y=b?.attributes?.device_class;if(_==="unavailable"){let v=i?.entities?.[g]||null,w=Ei(i,v?.device_id);!Ct(g,v,b,w,a)&&At(b,o,s).isEligible&&h.push(g)}if(f==="sensor"&&y==="battery"){d.push(g);let v=String(_??"").trim(),w=v!==""?Number(v):Number.NaN;!Number.isNaN(w)&&w<=n&&c.push(g)}f==="binary_sensor"&&y==="battery"&&(d.push(g),_==="on"&&c.push(g)),f==="update"&&(u.push(g),_==="on"&&p.push(g))}let m=g=>g.sort((f,b)=>It(i,f).localeCompare(It(i,b)));return{batteryEntities:m(d),lowBatteryEntities:m(c),allUpdateEntities:m(u),pendingUpdateEntities:m(p),unavailableEntities:m(h)}}var Dh=new Set(["power","energy","apparent_power","reactive_power","current","voltage"]);function Qa(i,e,t=null){return ue(i,"sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Dh.has(r)})}function lt(i,e,t=null){return qt(i,e).priceEntity?!0:Qa(i,e,t).length>0}function Oh(i){return String(i||"vehicle").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"vehicle"}function jh(i,e){if(!e)return null;if(e.device_id&&i?.devices?.[e.device_id])return i.devices[e.device_id];if(e.device_name){let t=String(e.device_name).trim().toLowerCase();for(let n of Object.values(i?.devices||{})){let r=ei(n).trim().toLowerCase(),a=String(n?.name||"").trim().toLowerCase();if(r===t||a===t)return n}}return null}function Hh(i,e,t={}){let n={battery:t.battery||null,range:t.range||null,location:t.location||null,plug:t.plug||null,charging:t.charging||null,climate:t.climate||null,primaryLock:t.lock||null,chargePower:null,chargeTimeRemaining:null,chargeState:null,chargeLimitMin:null,chargeLimitMax:null,timeToArrival:null,distanceToArrival:null,batteryTemperature:null,insideTemperature:null,outsideTemperature:null,hvacBinary:null,statusBinary:null,batterySectionEntities:[],chargingSwitches:[],chargingNumbers:[],chargingSensors:[],chargingButtons:[],chargingCoversAndLocks:[],climateControls:[],securityLocks:[],securityCovers:[],securityDoorsAndWindows:[],remoteButtons:[],otherControls:[]};for(let r of e){let a=Ot(r),o=i?.states?.[r],s=String(o?.attributes?.device_class||"").toLowerCase(),l=r.toLowerCase(),d=It(i,r).toLowerCase(),c=`${l} ${d}`;if(a==="device_tracker"){!t.location&&(!n.location||l.includes("location")&&!n.location.toLowerCase().includes("location"))&&(n.location=r);continue}if(a==="climate"&&!n.climate){n.climate=r;continue}if(a==="sensor"&&s==="battery"&&!n.battery){n.battery=r;continue}if(a==="sensor"&&!n.range&&(s==="distance"||c.includes("autonomy")||c.includes("range"))&&!c.includes("mileage")&&!c.includes("odometer")){n.range=r;continue}if(a==="binary_sensor"&&!n.plug&&(s==="plug"||c.includes("plug")||c.includes("charge_cable"))){n.plug=r;continue}if(!n.charging&&(a==="binary_sensor"&&(s==="battery_charging"||c.includes("charging"))||a==="sensor"&&l.endsWith("_charging"))){n.charging=r;continue}if(a==="sensor"&&c.includes("battery_temp")&&!n.batteryTemperature){n.batteryTemperature=r;continue}if(a==="sensor"&&c.includes("inside_temp")&&!n.insideTemperature){n.insideTemperature=r;continue}if(a==="sensor"&&c.includes("outside_temp")&&!n.outsideTemperature){n.outsideTemperature=r;continue}if(a==="binary_sensor"&&c.includes("hvac")&&!n.hvacBinary){n.hvacBinary=r;continue}if(a==="binary_sensor"&&(l.endsWith("_status")||l.endsWith("_online"))&&!n.statusBinary){n.statusBinary=r;continue}if(a==="sensor"&&(c.includes("charging_power")||c.includes("charger_power"))&&!n.chargePower){n.chargePower=r;continue}if(a==="sensor"&&(c.includes("remaining_time")||c.includes("time_to_full"))&&!n.chargeTimeRemaining){n.chargeTimeRemaining=r;continue}if(a==="sensor"&&c.includes("charge_state")&&!n.chargeState){n.chargeState=r;continue}if(a==="sensor"&&(c.includes("time_to_arrival")||c.includes("arrival_time"))&&!n.timeToArrival){n.timeToArrival=r;continue}if(a==="sensor"&&(c.includes("distance_to_arrival")||c.includes("arrival_distance"))&&!n.distanceToArrival){n.distanceToArrival=r;continue}if(a==="lock"){c.includes("charge")||c.includes("cable")?n.chargingCoversAndLocks.push(r):(n.primaryLock||(n.primaryLock=r),n.securityLocks.push(r));continue}if(a==="cover"){c.includes("charge_port")?n.chargingCoversAndLocks.push(r):n.securityCovers.push(r);continue}if(a==="binary_sensor"){c.includes("door")||c.includes("window")||s==="door"||s==="window"?n.securityDoorsAndWindows.push(r):(c.includes("user_present")||c.includes("presence"))&&n.securityLocks.push(r);continue}if(a==="number"){c.includes("charge")||c.includes("soc")?(n.chargingNumbers.push(r),!n.chargeLimitMin&&(c.includes("minimum_charge")||c.includes("min_charge")||c.includes("minimum charge")||c.includes("charge_min"))?n.chargeLimitMin=r:!n.chargeLimitMax&&(c.includes("target_charge")||c.includes("charge_limit")||c.includes("maximum_charge")||c.includes("max_charge")||c.includes("target charge")||c.includes("charge limit")||c.includes("charge_target"))&&(n.chargeLimitMax=r)):n.otherControls.push(r);continue}if(a==="switch"){c.includes("charge")?n.chargingSwitches.push(r):c.includes("defrost")||c.includes("climate")||c.includes("heater")||c.includes("hvac")?n.climateControls.push(r):c.includes("sentry")||c.includes("valet")?n.securityLocks.push(r):n.otherControls.push(r);continue}if(a==="select"){c.includes("seat")||c.includes("steering")||c.includes("cabin")||c.includes("climate")?n.climateControls.push(r):n.otherControls.push(r);continue}if(a==="button"){c.includes("charge")?n.chargingButtons.push(r):c.includes("air_conditioner")||c.includes("climate")||c.includes("hvac")?n.climateControls.push(r):n.remoteButtons.push(r);continue}a==="sensor"&&(c.includes("mileage")||c.includes("odometer")||c.includes("available_energy")||c.includes("battery")?n.batterySectionEntities.push(r):c.includes("charg")&&n.chargingSensors.push(r))}return n}function Oe(i,e){let t=e?.vehicles||{},n=t.label||null,r=Array.isArray(t.items)?t.items:[],a=new Set(e?.exclusions?.devices||[]),o=new Set(e?.exclusions?.labels||[]),s=new Set,l=g=>{let f=Oh(g);if(!s.has(f))return s.add(f),f;let b=2;for(;s.has(`${f}_${b}`);)b+=1;let _=`${f}_${b}`;return s.add(_),_},d=new Map,c=[];for(let g of r){let f=jh(i,g),b=f?.id||g.device_id||null;if(b&&(a.has(b)||Wi(i,b)))continue;let _=g.name||(f?ei(f):g.device_name)||"Vehicle",y={slug:l(g.slug||_),name:_,icon:g.icon||"mdi:car-electric",deviceId:b,deviceEntry:f,entityOverrides:g.entities||{}};b&&d.set(b,y),c.push(y)}if(n){for(let g of Object.values(i?.devices||{}))if(!(!g||Wi(i,g.id)||a.has(g.id))&&!(o.size>0&&Array.isArray(g.labels)&&g.labels.some(f=>o.has(f)))&&Array.isArray(g.labels)&&g.labels.includes(n)&&!d.has(g.id)){let f=ei(g),b={slug:l(f),name:f,icon:"mdi:car-electric",deviceId:g.id,deviceEntry:g,entityOverrides:{}};d.set(g.id,b),c.push(b)}}let u=new Set(c.map(g=>g.deviceId).filter(Boolean)),p=new Set,h=new Map;for(let[g,f]of Object.entries(i?.entities||{})){if(!f?.device_id)continue;let y=Ei(i,f.device_id).find(w=>u.has(w.id))?.id||null;if(!y)continue;p.add(g);let v=g.startsWith("number.")&&/(charge|limit|target|soc)/i.test(g);kn(i,g,e,{allowDiagnostic:!0,allowConfig:v,ignoreAreaExclusions:!0})||(h.has(y)||h.set(y,[]),h.get(y).push(g))}return{vehicles:c.map(g=>{let f=g.deviceId?h.get(g.deviceId)||[]:[];for(let _ of Object.values(g.entityOverrides||{}))typeof _=="string"&&_.includes(".")&&p.add(_);let b=[...f].sort((_,y)=>It(i,_).localeCompare(It(i,y)));return{...g,entityIds:b,slots:Hh(i,b,g.entityOverrides)}}),vehicleEntityIdSet:p,vehicleDeviceIdSet:u}}function Zs(i,e){let t=De(i,e),n=Ka(e,i),{vehicles:r,vehicleEntityIdSet:a}=Oe(e,i),o=lt(e,i,a),s=i?.navigation?.use_navbar!==!1,l=[{title:i.title||A("views.home",t),path:"home",icon:"mdi:home",strategy:{type:"custom:mj-home-home",options:i}},{title:A("views.media",t),path:"media",icon:"mdi:speaker-multiple",subview:s,strategy:{type:"custom:mj-home-media",options:i}}];if(o&&l.push({title:A("views.energy",t),path:"energy",icon:"mdi:flash",subview:s,strategy:{type:"custom:mj-home-energy",options:i}}),r.length>0){l.push({title:A("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",subview:s,strategy:{type:"custom:mj-home-vehicles",options:i}});for(let c of r)l.push({title:c.name,path:`vehicle_${c.slug}`,icon:c.icon,subview:!0,strategy:{type:"custom:mj-home-vehicle",options:i,vehicle_slug:c.slug}})}for(let c of n)l.push({title:c.name,path:`room_${c.area_id}`,icon:c.icon||"mdi:home-outline",subview:!0,strategy:{type:"custom:mj-home-room",options:i,area_id:c.area_id}});let d=[{path:"more",titleKey:"views.more",icon:"mdi:dots-horizontal-circle-outline",strategyType:"custom:mj-home-more"},{path:"lights",titleKey:"views.lights",icon:"mdi:lightbulb-group-outline",strategyType:"custom:mj-home-lights"},{path:"climate",titleKey:"views.climate",icon:"mdi:thermostat",strategyType:"custom:mj-home-climate"},{path:"security",titleKey:"views.security",icon:"mdi:shield-home-outline",strategyType:"custom:mj-home-security"},{path:"sensors",titleKey:"views.sensors",icon:"mdi:chart-box-outline",strategyType:"custom:mj-home-sensors"},{path:"calendar",titleKey:"views.calendar",icon:"mdi:calendar-month-outline",strategyType:"custom:mj-home-calendar"},{path:"automations",titleKey:"views.automations",icon:"mdi:robot-outline",strategyType:"custom:mj-home-automations"},...Wt(e,i)?[{path:"weather",titleKey:"views.weather",icon:"mdi:weather-partly-cloudy",strategyType:"custom:mj-home-weather"}]:[],{path:"system",titleKey:"views.system",icon:"mdi:cog-outline",strategyType:"custom:mj-home-system"}];for(let c of d)l.push({title:A(c.titleKey,t),path:c.path,icon:c.icon,subview:s,strategy:{type:c.strategyType,options:i}});for(let c of["devices","batteries","updates","unavailable"])l.push({title:A(`views.${c}`,t),path:`system_${c}`,subview:!0,strategy:{type:"custom:mj-home-system-detail",options:i,detail_mode:c}});return{title:i.title||A("views.home",t),views:l}}var Fh=new Set(["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"]),Bh=1,zh=2,qh=4,Vh=1,Uh=4,Wh=16384,Gh=1,Kh=1;function mi(i,e){return i?.states?.[e]||null}function el(i,e){let t=mi(i,e)?.attributes;return t?Array.isArray(t.supported_color_modes)?t.supported_color_modes.some(n=>Fh.has(n)):t.brightness!==void 0:!1}function tl(i,e){return(Number(mi(i,e)?.attributes?.supported_features||0)&qh)!==0}function il(i,e){return(Number(mi(i,e)?.attributes?.supported_features||0)&(Bh|zh))!==0}function nl(i,e){return(Number(mi(i,e)?.attributes?.supported_features||0)&Uh)!==0}function rl(i,e){return(Number(mi(i,e)?.attributes?.supported_features||0)&(Vh|Wh))!==0}function al(i,e){return(Number(mi(i,e)?.attributes?.supported_features||0)&Gh)!==0}function ol(i,e){let t=mi(i,e)?.attributes?.preset_modes;return Array.isArray(t)&&t.length>0}function sl(i,e){return(Number(mi(i,e)?.attributes?.supported_features||0)&Kh)!==0}var Yh={temperature:"red",humidity:"light-blue",illuminance:"purple",power:"amber",energy:"amber",current:"amber",voltage:"amber",apparent_power:"amber",reactive_power:"amber",aqi:"teal",pm25:"teal",pm10:"teal",carbon_dioxide:"teal",volatile_organic_compounds:"teal",signal_strength:"indigo",distance:"blue",duration:"blue"};function Ja(i,e){let t=Ot(e);if(t==="media_player")return"green";if(t!=="sensor")return;let n=i?.states?.[e],r=n?.attributes?.device_class;if(r){if(r==="battery"){let a=Number(n?.state);return Number.isNaN(a)?"primary":a<=20?"red":a<=45?"amber":"green"}return Yh[r]}}function de(i,e,t={}){let{useEntityNameOnly:n=!1,compact:r=!1,inlineControl:a=!0,name:o=void 0,icon:s=void 0,color:l=void 0,stateContent:d=void 0,tapAction:c=void 0,holdAction:u=void 0,visibility:p=void 0,gridOptions:h=void 0,featuresPosition:m=void 0,extraFeatures:g=void 0,numericStyle:f="buttons"}=t,b=Ot(e),_=[],y=m,v=h;b==="light"?(el(i,e)&&_.push({type:"light-brightness"}),r||(y=y||"bottom",v=v||{columns:6})):b==="media_player"?(rl(i,e)&&_.push({type:"media-player-playback"}),!r&&nl(i,e)&&_.push({type:"media-player-volume-slider"}),r||(v=v||{columns:12},y=y||(_.length===1?"inline":"bottom"))):b==="climate"?(al(i,e)&&_.push({type:"target-temperature"}),!r&&a&&(y=y||"inline",v=v||{columns:12})):b==="cover"?(tl(i,e)?_.push({type:"cover-position"}):il(i,e)&&_.push({type:"cover-open-close"}),!r&&a&&(y=y||"inline",v=v||{columns:12})):b==="lock"?r||(_.push({type:"lock-commands"}),a&&(y=y||"inline",v=v||{columns:12})):b==="fan"?(ol(i,e)?_.push({type:"fan-preset-modes"}):sl(i,e)&&_.push({type:"fan-speed"}),!r&&a&&(y=y||"inline",v=v||{columns:12})):b==="number"||b==="input_number"?r||(_.push({type:"numeric-input",style:f}),a&&(y=y||"inline",v=v||{columns:12})):b==="select"||b==="input_select"?r||(_.push({type:"select-options"}),a&&(y=y||"inline",v=v||{columns:12})):b==="vacuum"?r||(_.push({type:"vacuum-commands",commands:["start_pause","return_home"]}),a&&(y=y||"inline",v=v||{columns:12})):b==="lawn_mower"?r||(_.push({type:"lawn-mower-commands",commands:["start_pause","dock"]}),a&&(y=y||"inline",v=v||{columns:12})):b==="valve"?r||(_.push({type:"valve-open-close"}),a&&(y=y||"inline",v=v||{columns:12})):b==="water_heater"?r||(_.push({type:"water-heater-operation-modes"}),a&&(y=y||"inline",v=v||{columns:12})):b==="humidifier"&&(r||(_.push({type:"target-humidity"}),a&&(y=y||"inline",v=v||{columns:12}))),Array.isArray(g)&&g.length>0&&_.push(...g);let w={type:"tile",entity:e};b==="media_player"&&(w.show_entity_picture=!0),o!==void 0?w.name=o:n&&(w.name={type:"entity"});let x=l!==void 0?l:Ja(i,e);return s!==void 0&&(w.icon=s),x!==void 0&&(w.color=x),d!==void 0?w.state_content=d:b==="automation"&&(w.state_content="last_triggered"),_.length>0&&(w.features=_,y&&(w.features_position=y)),c!==void 0&&(w.tap_action=c),u!==void 0&&(w.hold_action=u),Array.isArray(p)&&p.length>0&&(w.visibility=p),v!==void 0&&(w.grid_options=v),w}function _r(i,e,t={}){let{useEntityNameOnly:n=!1,name:r=void 0,icon:a=void 0,color:o=void 0,tapAction:s=void 0,hoursToShow:l=24,gridOptions:d={columns:6}}=t,c={type:"tile",entity:e,features_position:"bottom",features:[{type:"trend-graph",hours_to_show:l,detail:!0}],grid_options:d};r!==void 0?c.name=r:n&&(c.name={type:"entity"});let u=o!==void 0?o:Ja(i,e);return a!==void 0&&(c.icon=a),u!==void 0&&(c.color=u),s!==void 0&&(c.tap_action=s),c}function Za(i,e={}){return{type:"custom:mj-area-card",area_id:i.area_id,navigation_path:`room_${i.area_id}`,show_light_toggle:!0,show_alerts:!0,excluded_entities:e?.exclusions?.entities||[],grid_options:{columns:6,rows:2}}}function Ki(i){return{type:"picture-entity",entity:i,camera_view:"auto",show_state:!1,show_name:!0,tap_action:{action:"more-info"},grid_options:{columns:12}}}function br(i,e,t={}){let n=e?.energy||{},r=qt(i,e),a=r.priceEntity;if(!a)return null;let o={};r.thresholds.low&&(o.absolute_low_entity=r.thresholds.low),r.thresholds.medium&&(o.absolute_medium_entity=r.thresholds.medium),r.thresholds.high&&(o.absolute_high_entity=r.thresholds.high),r.priceLevelEntity&&(o.price_level_entity=r.priceLevelEntity),r.cheapestWindowEntity&&(o.cheapest_window_entity=r.cheapestWindowEntity),r.inCheapestWindowEntity&&(o.in_cheapest_window_entity=r.inCheapestWindowEntity);let s=n.chart_card;if(s&&s.type){let d=s.type==="custom:mj-energy-price-card",c={type:s.type,entity:a,...d?o:{},...s.options||{}};return t.fullWidth&&(c.grid_options={columns:"full"}),c}if(r.hasPriceSeries){let d={type:"custom:mj-energy-price-card",entity:a,...o};return t.fullWidth&&(d.grid_options={columns:"full"}),d}let l={type:"sensor",entity:a,graph:"line",detail:2,hours_to_show:24};return t.fullWidth&&(l.grid_options={columns:"full"}),l}function eo(i,e){let n=Ne(i,e)?.device_id;if(!n||!i?.entities||!i?.states)return null;for(let[r,a]of Object.entries(i.entities)){if(!r.startsWith("button.")||a?.device_id!==n||a?.hidden===!0||a?.hidden_by!=null||a?.disabled_by!=null||!i.states[r])continue;let o=r.toLowerCase();if(o.includes("my_position")||o.includes("favorite"))return r}return null}function Ai(i,e,t={}){let r=i?.states?.[e]?.attributes?.assumed_state===!0,a=eo(i,e);if(r||a){let o={type:"custom:mj-cover-card",entity:e,grid_options:t.gridOptions||{columns:12}};return a&&(o.my_position_entity=a),t.name&&(o.name=t.name),o}return de(i,e,{useEntityNameOnly:t.useEntityNameOnly!==!1,inlineControl:!0,gridOptions:t.gridOptions||{columns:12}})}function gi(i,e,t={}){let n={type:"custom:mj-media-player-card",entity:e,grid_options:t.gridOptions||{columns:12}};if(t.name)n.name=t.name;else if(t.useEntityNameOnly){let r=Ne(i,e),a=r?.name||r?.original_name;a&&String(a).trim()&&(n.name=String(a).trim())}return Array.isArray(t.visibility)&&t.visibility.length>0&&(n.visibility=t.visibility),n}function Xe(i,e="mdi:check-circle-outline"){return{type:"heading",heading:i,heading_style:"subtitle",icon:e}}function re(i,e=void 0,t={}){let{headingStyle:n="title",navigationPath:r=void 0,tapAction:a=void 0,badges:o=void 0,visibility:s=void 0}=t,l={type:"heading",heading:i,heading_style:n};return e&&(l.icon=e),a?l.tap_action=a:r&&(l.tap_action={action:"navigate",navigation_path:r}),Array.isArray(o)&&o.length>0&&(l.badges=o),Array.isArray(s)&&s.length>0&&(l.visibility=s),l}function fi(i,e={}){return re(i.name,i.icon||"mdi:home-outline",{headingStyle:e.headingStyle||"subtitle",navigationPath:`room_${i.area_id}`,badges:e.badges,visibility:e.visibility})}function $i(i,e,t={}){let n=i?.navigation||{};if(n.use_navbar===!1)return null;let{hasEnergy:r=!1,hasVehicles:a=!1}=t,o=`/${i.dashboard_path}`,s=[{icon:"mdi:home-outline",icon_selected:"mdi:home",label:A("views.home",e),url:`${o}/home`,match_root:!0,match_prefixes:["/room_"]},{icon:"mdi:speaker-multiple",icon_selected:"mdi:speaker-multiple",label:A("views.media",e),url:`${o}/media`}];r&&s.push({icon:"mdi:flash-outline",icon_selected:"mdi:flash",label:A("views.energy",e),url:`${o}/energy`}),a&&s.push({icon:"mdi:car-electric-outline",icon_selected:"mdi:car-electric",label:A("views.vehicles",e),url:`${o}/vehicles`,match_prefixes:["/vehicle_"]});let l=$t(i);s.push({icon:"mdi:dots-horizontal-circle-outline",icon_selected:"mdi:dots-horizontal-circle",label:A("views.more",e),url:`${o}/more`,match_prefixes:["/lights","/climate","/security","/sensors","/calendar","/automations","/weather","/system"],badge_kind:"system_attention",badge_color:"var(--warning-color, #ff9800)",...l});let d=i?.vehicles||{},c=Array.isArray(d.items)?d.items:[],u=c.map(h=>h?.device_id).filter(h=>typeof h=="string"&&h.trim().length>0),p=c.map(h=>h?.device_name).filter(h=>typeof h=="string"&&h.trim().length>0);return{type:"custom:mj-navbar-card",base_path:o,desktop_position:n.desktop_position||"left",desktop_min_width:Number(n.desktop_min_width??1024),desktop_show_labels:!0,mobile_mode:n.mobile_mode||"docked",mobile_show_labels:n.mobile_show_labels!==!1,show_media_player:n.show_media_player!==!1,media_require_area:n.media_require_area===!0,media_popup_hash:n.use_popups!==!1?"#active-media":"",excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:d.label||"vehicle",vehicle_device_ids:u,vehicle_device_names:p,routes:s}}function Ve(i,e,t={},n=3){let r=$i(i,e,t);return r?{type:"grid",column_span:n,cards:[r]}:null}function Qe(i,e){return{condition:"state",entity:i,state:e}}function ll(i,e){return{condition:"state",entity:i,state_not:e}}function Nt(i){return{condition:"or",conditions:i}}function yr(i){return[ll(i,"unavailable"),ll(i,"unknown")]}function ii(i,e=["on"]){if(!Array.isArray(i)||i.length===0)return[];let t=[];for(let n of i)for(let r of e)t.push(Qe(n,r));return t.length===1?t:[Nt(t)]}var Xh={low:"energy.threshold_low",medium:"energy.threshold_medium",high:"energy.threshold_high"};function Qh(i,e,t,n){if(typeof t=="object"&&t?.name)return t.name;let r=typeof t=="object"?Xh[t?.tier]:null;if(r)return A(r,n);let a=i?.entities?.[e],o=a?.device_id?i?.devices?.[a.device_id]:null,s=String(o?.name_by_user||o?.name||"").trim(),l=String(i?.states?.[e]?.attributes?.friendly_name||"").trim();if(s&&l.toLowerCase().startsWith(s.toLowerCase())){let d=l.slice(s.length).replace(/^[\s\-–:]+/,"").trim();if(d)return d.charAt(0).toUpperCase()+d.slice(1)}}function cl(i,e){let t=De(i,e),n=qt(e,i),{vehicles:r,vehicleEntityIdSet:a}=Oe(e,i),o=r.length>0,s=lt(e,i,a),l=[],d=br(e,i,{fullWidth:!0}),c=!!(d&&(d.type==="custom:mj-energy-price-card"||d.type!=="sensor"));d&&l.push({type:"grid",column_span:2,cards:c?[d]:[re(A("sections.electricity_prices",t),"mdi:flash"),d]});let u=[];if(!c&&n.priceEntity&&e?.states?.[n.priceEntity]&&u.push(de(e,n.priceEntity,{compact:!0,name:A("energy.current_price",t),icon:"mdi:flash",color:"primary",gridOptions:{columns:6}})),n.cheapestWindowEntity&&e?.states?.[n.cheapestWindowEntity]){let f=!!(n.inCheapestWindowEntity&&e?.states?.[n.inCheapestWindowEntity]?.state==="on")||!!e?.states?.[n.cheapestWindowEntity]?.attributes?.is_active_now;u.push(de(e,n.cheapestWindowEntity,{compact:!0,name:f?A("energy.cheapest_window_now",t):A("energy.cheapest_window",t),icon:f?"mdi:leaf":"mdi:clock-fast",color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:yr(n.cheapestWindowEntity)}))}n.remainingLowestEntity&&e?.states?.[n.remainingLowestEntity]&&u.push(de(e,n.remainingLowestEntity,{compact:!0,name:A("energy.lowest_remaining_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayLowestEntity&&e?.states?.[n.todayLowestEntity]&&u.push(de(e,n.todayLowestEntity,{compact:!0,name:A("energy.lowest_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayHighestEntity&&e?.states?.[n.todayHighestEntity]&&u.push(de(e,n.todayHighestEntity,{compact:!0,name:A("energy.highest_today",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.tomorrowLowestEntity&&e?.states?.[n.tomorrowLowestEntity]&&u.push(de(e,n.tomorrowLowestEntity,{compact:!0,name:A("energy.lowest_tomorrow",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:yr(n.tomorrowLowestEntity)})),n.tomorrowHighestEntity&&e?.states?.[n.tomorrowHighestEntity]&&u.push(de(e,n.tomorrowHighestEntity,{compact:!0,name:A("energy.highest_tomorrow",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:yr(n.tomorrowHighestEntity)})),u.length>0&&l.push({type:"grid",cards:[re(A("energy.daily_highlights",t),"mdi:calendar-today"),...u]});let p=n.thresholdItems,h=n.relatedEntities,m=[];for(let f of p){let b=typeof f=="string"?f:f?.entity;if(!b||!e?.states?.[b])continue;let _=Qh(e,b,f,t);m.push(de(e,b,{name:_,useEntityNameOnly:_===void 0,color:typeof f=="object"?f.color:void 0}))}for(let f of h)!f||!e?.states?.[f]||m.push(de(e,f));if(m.length>0&&l.push({type:"grid",cards:[re(A("energy.price_thresholds",t),"mdi:tune-vertical"),...m]}),l.length===0){let f=Qa(e,i,a);f.length>0?l.push({type:"grid",column_span:2,cards:[re(A("energy.power_and_energy",t),"mdi:flash"),...f.map(b=>_r(e,b,{gridOptions:{columns:6}}))]}):l.push({type:"grid",cards:[Xe(A("sections.electricity_prices",t),"mdi:flash-off")]})}let g=Ve(i,t,{hasEnergy:s,hasVehicles:o},2);return g&&l.push(g),{title:A("views.energy",t),path:"energy",icon:"mdi:flash",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function dl(i,e,t){let n=[],r=e?.navigation?.use_popups!==!1,a=Qs(i,e);for(let d of a)n.push({type:"entity",entity:d,show_name:!0,show_state:!0,show_entity_picture:!0,tap_action:{action:"more-info"}});let o=Wt(i,e);o&&n.push({type:"entity",entity:o,color:"blue",show_name:!1,show_state:!0,state_content:["state","temperature"],tap_action:r?{action:"navigate",navigation_path:"#weather"}:{action:"navigate",navigation_path:"weather"},hold_action:{action:"navigate",navigation_path:"weather"}});let s=e?.home?.house_mode_entity,l=Array.isArray(e?.home?.quick_scenes)&&e.home.quick_scenes.length>0;return s&&i?.states?.[s]&&n.push({type:"entity",entity:s,color:"purple",show_name:!1,show_state:!0,tap_action:r&&l?{action:"navigate",navigation_path:"#house-mode"}:{action:"more-info"}}),n}function at(i){return i?.navigation?.use_popups!==!1}function jt(i,e,t,n,r={}){let a={type:"custom:mj-popup-card",hash:i,name:e,icon:t,width_desktop:r.widthDesktop||"580px",cards:n};return Array.isArray(r.subButtons)&&r.subButtons.length>0&&(a.sub_buttons=r.subButtons),a}function Yi(i,e=3){let t=(i||[]).filter(Boolean);return t.length===0?null:{type:"grid",column_span:e,cards:t}}function ul(i,e,t){if(!at(e))return null;let n=br(i,e,{fullWidth:!0});return n?jt("#energy",A("sections.electricity_prices",t),"mdi:flash",[n],{widthDesktop:"680px",subButtons:[{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"energy"}}]}):null}function vr(i,e,t,n,r={}){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let a=r.includeFullViewButton!==!1,o=e?.lighting?.all_lights_entity,s=o&&i?.states?.[o]?o:n,l=[{...Xe(A("lights.all_off",t),"mdi:lightbulb-off-outline"),visibility:[{condition:"and",conditions:n.map(g=>({condition:"state",entity:g,state_not:"on"}))}]}],{floorSections:d,unassignedAreaGroups:c,unassignedEntities:u}=Ti(i,n,e),p=g=>{let f=ii(g.entities,["on"]);l.push(fi(g.area,{headingStyle:"subtitle",visibility:f})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:f,cards:g.entities.map(b=>de(i,b,{useEntityNameOnly:!0,featuresPosition:"bottom",visibility:[Qe(b,"on")]}))})},h=d.length>0;for(let g of d){let f=g.areaGroups.flatMap(_=>_.entities),b=ii(f,["on"]);l.push(re(g.floor.name,ti(g.floor),{headingStyle:"title",visibility:b}));for(let _ of g.areaGroups)p(_)}if(c.length>0){if(h){let g=c.flatMap(f=>f.entities);l.push(re(A("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:ii(g,["on"])}))}for(let g of c)p(g)}if(u.length>0){let g=ii(u,["on"]);l.push(re(A("lights.unassigned",t),"mdi:lightbulb-group-outline",{headingStyle:h?"title":"subtitle",visibility:g})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:g,cards:u.map(f=>de(i,f,{featuresPosition:"bottom",visibility:[Qe(f,"on")]}))})}let m=[{name:A("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:s}}}];return a&&m.push({name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"lights"}}),jt("#active-lights",A("sections.active_lights",t),"mdi:lightbulb-on",l,{widthDesktop:"820px",subButtons:m})}function hl(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=new Map;for(let o of n){let s=i?.states?.[o]?.attributes?.device_class==="tv",l=wt(i,o);s&&l&&(r.has(l)||r.set(l,[]),r.get(l).push(o))}let a=n.map(o=>{let s=i?.states?.[o]?.attributes?.device_class==="tv",d=(s?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(u=>Qe(o,u)),c=[Nt(d)];if(!s){let u=wt(i,o),p=u?r.get(u)||[]:[];p.length>0&&c.push({condition:"not_tv_passthrough",entity:o,same_area_tvs:p})}return gi(i,o,{gridOptions:{columns:12},visibility:c})});return jt("#active-media",A("sections.playing_now",t),"mdi:speaker-play",a,{widthDesktop:"580px",subButtons:[{name:A("actions.pause_all",t),icon:"mdi:pause",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:n}}},{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"media"}}]})}function pl(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=[],{floorSections:a,unassignedAreaGroups:o,unassignedEntities:s}=Ti(i,n,e),l=c=>{r.push(fi(c.area,{headingStyle:"subtitle"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:c.entities.map(u=>Ai(i,u,{useEntityNameOnly:!0}))})},d=a.length>0;for(let c of a){r.push(re(c.floor.name,ti(c.floor),{headingStyle:"title"}));for(let u of c.areaGroups)l(u)}if(o.length>0){d&&r.push(re(A("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title"}));for(let c of o)l(c)}return s.length>0&&(d&&r.push(re(A("sections.blinds",t),"mdi:blinds",{headingStyle:"title"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:s.map(c=>Ai(i,c,{useEntityNameOnly:!1}))})),jt("#covers",A("sections.blinds",t),"mdi:blinds",r,{widthDesktop:"640px",subButtons:[{name:A("actions.open_all",t),icon:"mdi:blinds-open",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.open_cover",target:{entity_id:n},confirmation:{text:A("confirm.open_all_blinds",t)}}},{name:A("actions.close_all",t),icon:"mdi:blinds",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.close_cover",target:{entity_id:n},confirmation:{text:A("confirm.close_all_blinds",t)}}}]})}function ml(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=new Set(n.map(c=>Ne(i,c)?.device_id).filter(Boolean)),a=new Map,o=new Map;if(i&&r.size>0){let c=gr(i,e);for(let p of c){let h=Ne(i,p)?.device_id;h&&r.has(h)&&(a.has(h)||a.set(h,[]),a.get(h).push(p))}let u=ue(i,"button",e);for(let p of u){let h=Ne(i,p)?.device_id;h&&r.has(h)&&p.toLowerCase().includes("siren")&&o.set(h,p)}}let s=[];for(let c of n){let p=Ne(i,c)?.device_id,h=wt(i,c),m=h?i?.areas?.[h]:null,g=m?.name||i?.states?.[c]?.attributes?.friendly_name||c,b=((p?a.get(p):null)||[]).slice(0,4).map(y=>({type:"entity",entity:y,show_state:!1,tap_action:{action:"more-info"}})),_=p?o.get(p):null;if(_){let y=i?.states?.[_]?.attributes?.friendly_name||A("security.siren",t);b.push({type:"button",icon:"mdi:bullhorn-outline",text:y,tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:_},confirmation:{text:A("confirm.siren",t,{name:y})}}})}s.push({type:"vertical-stack",cards:[re(g,"mdi:cctv",{headingStyle:"subtitle",navigationPath:m?`room_${m.area_id}`:void 0,badges:b}),Ki(c)]})}let l=s.length>1,d=[{type:"grid",columns:1,columns_md:l?2:1,columns_lg:l?2:1,square:!1,cards:s}];return jt("#cameras",A("sections.cameras",t),"mdi:cctv",d,{widthDesktop:l?"860px":"680px",subButtons:[{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"security"}}]})}function gl(i,e,t,n){if(!at(e)||!Array.isArray(n))return null;let r=n.filter(o=>{let s=o?.slots||{},l=(s.climateControls||[]).find(d=>d.startsWith("button.")&&i?.states?.[d]);return!!(s.climate&&i?.states?.[s.climate]||l)});if(r.length<2)return null;let a=[];for(let o of r){let s=o.slots;if(a.push(re(o.name,o.icon,{headingStyle:"subtitle",navigationPath:`vehicle_${o.slug}`})),s.climate&&i?.states?.[s.climate])a.push(de(i,s.climate,{useEntityNameOnly:!0,inlineControl:!0}));else{let l=(s.climateControls||[]).find(d=>d.startsWith("button.")&&i?.states?.[d]);if(l){let d=A("confirm.preheat_vehicle",t,{name:o.name});a.push({...de(i,l,{useEntityNameOnly:!0,compact:!0}),tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:l},confirmation:{text:d}},icon_tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:l},confirmation:{text:d}}})}}}return jt("#vehicle-preheat",A("sections.preheat_vehicles",t),"mdi:car-defrost-front",a,{widthDesktop:"540px",subButtons:[{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"vehicles"}}]})}function fl(i,e,t){if(!at(e))return null;let n=e?.home?.house_mode_entity,r=Array.isArray(e?.home?.quick_scenes)?e.home.quick_scenes.filter(o=>!!i?.states?.[o]):[];if(!n||!i?.states?.[n]||r.length===0)return null;let a=[de(i,n,{inlineControl:!0,gridOptions:{columns:12}}),re(A("sections.quick_scenes",t),"mdi:palette-outline",{headingStyle:"subtitle"}),{type:"grid",columns:2,columns_md:3,columns_lg:3,square:!1,cards:r.map(o=>de(i,o,{compact:!0}))}];return jt("#house-mode",A("sections.house_mode",t),"mdi:home-switch-outline",a,{widthDesktop:"520px"})}function _l(i,e,t,n,r){if(!at(n))return null;let a=t.length>0?[{type:"custom:mj-devices-card",area_id:e.area_id,low_battery_threshold:Number(n?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,...Di(n),excluded_devices:n?.exclusions?.devices||[],excluded_labels:n?.exclusions?.labels||[],grid_options:{columns:12}}]:[Xe(A("rooms.no_devices",r),"mdi:devices")];return jt("#room-devices",A("rooms.devices_in_area",r,{area:e.name}),"mdi:devices",a,{widthDesktop:"600px"})}function bl(i,e,t,n,r,a){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=Ti(i,n,e),d=[],c=(h,m)=>de(i,h,{useEntityNameOnly:m,compact:!0,color:a,visibility:[r.length===1?Qe(h,r[0]):{condition:"state",entity:h,state:r}]}),u=h=>{let m=ii(h.entities,r);d.push(fi(h.area,{headingStyle:"subtitle",visibility:m})),d.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:m,cards:h.entities.map(g=>c(g,!0))})},p=o.length>0;for(let h of o){let m=h.areaGroups.flatMap(f=>f.entities),g=ii(m,r);d.push(re(h.floor.name,ti(h.floor),{headingStyle:"title",visibility:g}));for(let f of h.areaGroups)u(f)}if(s.length>0){if(p){let h=s.flatMap(m=>m.entities);d.push(re(A("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:ii(h,r)}))}for(let h of s)u(h)}if(l.length>0){let h=ii(l,r);d.push(re(A("rooms.other_areas",t),"mdi:home-outline",{headingStyle:p?"title":"subtitle",visibility:h})),d.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:h,cards:l.map(m=>c(m,!1))})}return d}function yl(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=["on","open","unlocked"],a=bl(i,e,t,n,r,"red"),o={...Xe(A("security.all_secured",t),"mdi:shield-check"),visibility:[{condition:"and",conditions:n.map(s=>({condition:"state",entity:s,state_not:r}))}]};return jt("#security-perimeter",A("security.doors_and_safety",t),"mdi:shield-home-outline",[o,...a],{widthDesktop:"680px"})}function vl(i,e,t,n){if(!at(e)||!Array.isArray(n)||n.length===0)return null;let r=bl(i,e,t,n,["on"],"amber"),a={...Xe(A("security.all_quiet",t),"mdi:motion-sensor-off"),visibility:[{condition:"and",conditions:n.map(o=>({condition:"state",entity:o,state_not:"on"}))}]};return jt("#security-activity",A("security.indoor_activity",t),"mdi:motion-sensor",[a,...r],{widthDesktop:"680px"})}function wl(i,e,t){return!at(e)||!Wt(i,e)?null:jt("#weather",A("views.weather",t),"mdi:weather-partly-cloudy",[{type:"custom:mj-weather-card",entity:"",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],mode:"compact",outdoor_entities:e?.weather?.outdoor_entities||[],outdoor_area_ids:e?.weather?.outdoor_area_ids||[],excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",grid_options:{columns:12}}],{widthDesktop:"780px",subButtons:[{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"weather"}}]})}var Jh=new Set(["garage","gate","door"]);function Zh(i,e,t,n){if(!t.length)return[];let r=new Set(t.map(o=>Ne(i,o)?.device_id).filter(Boolean));return r.size===0?[]:ue(i,"binary_sensor",e,{excludedVehicleEntitySet:n}).filter(o=>{let s=Ne(i,o);if(!s?.device_id||!r.has(s.device_id))return!1;let l=o.toLowerCase(),d=i?.states?.[o]?.attributes?.device_class||"";return l.includes("sleep")||l.includes("online")||l.includes("connectivity")?!1:["motion","occupancy","presence","moving","sound"].includes(d)||l.endsWith("_person")||l.endsWith("_vehicle")||l.endsWith("_animal")||l.endsWith("_motion")})}function ep(i,e,t){let{houseLightEntities:n,houseMediaEntities:r,houseCoverEntities:a,houseClimateEntities:o,houseCameraEntities:s,cameraDetectionEntities:l,houseCalendarEntities:d,houseAlertEntities:c,vehicles:u,vehicleDiscovery:p}=t,h=qt(i,e),m=at(e),g=[];if(n.length>0&&g.push({kind:"active_lights",entities:n,master_entity:e?.lighting?.all_lights_entity||null,always_show:!0,navigation_path:m?"#active-lights":"lights",inactive_navigation_path:"lights"}),r.length>0&&g.push({kind:"active_media",entities:r,navigation_path:m?"#active-media":"media"}),e?.home?.show_attention_section!==!1&&(c.length>0&&g.push({kind:"alerts",entities:c,navigation_path:"security"}),Wt(i,e)&&g.push({kind:"weather_alerts",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],min_level:e?.weather?.home_alert_min_level||"yellow",excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",navigation_path:m?"#weather":"weather",hold_navigation_path:"weather"}),g.push({kind:"system_attention",...$t(e,p)})),u.length>0){let S=u.map(T=>({name:T.name,slug:T.slug,icon:T.icon,battery:T.slots?.battery||null,location:T.slots?.location||null,plug:T.slots?.plug||null,charging:T.slots?.charging||null,charge_limit_min:T.slots?.chargeLimitMin||null,time_to_arrival:T.slots?.timeToArrival||null,distance_to_arrival:T.slots?.distanceToArrival||null,climate:T.slots?.climate||null,lock:T.slots?.primaryLock||null,doors_windows:T.slots?.securityDoorsAndWindows||[]}));g.push({kind:"vehicles_attention",vehicles:S,low_battery_threshold:Number(e?.home?.ev_low_battery_threshold??35),price_level_entity:h.priceLevelEntity||null,in_cheapest_window_entity:h.inCheapestWindowEntity||null});let M=ls(i,e),k=u.map(T=>{let L=T.slots||{},$=(L.climateControls||[]).find(N=>N.startsWith("button.")&&i?.states?.[N]);return{name:T.name,slug:T.slug,location:L.location||null,climate:L.climate||null,hvac_binary:L.hvacBinary||null,preheat_button:$||null}});M&&k.some(T=>T.climate||T.preheat_button)&&g.push({kind:"vehicle_preheat",weather_entity:M,temp_threshold:Number(e?.home?.preheat_temp_threshold??5),morning_start:e?.home?.preheat_morning_start||"05:30",morning_end:e?.home?.preheat_morning_end||"09:30",calendar_window_minutes:Number(e?.home?.preheat_calendar_window_minutes??90),calendar_entities:d,vehicles:k,navigation_path:m?"#vehicle-preheat":"vehicles"})}d.length>0&&g.push({kind:"calendar",entities:d,navigation_path:"calendar"}),o.length>0&&g.push({kind:"heating",entities:o,navigation_path:"climate"}),h.priceEntity&&i?.states?.[h.priceEntity]&&g.push({kind:"energy_price",entity:h.priceEntity,price_level_entity:h.priceLevelEntity||null,remaining_lowest_entity:h.remainingLowestEntity||null,cheapest_window_entity:h.cheapestWindowEntity||null,in_cheapest_window_entity:h.inCheapestWindowEntity||null,navigation_path:m?"#energy":"energy",hold_navigation_path:"energy"});let f=new Set(e?.weather?.outdoor_entities||[]),b=new Set(e?.weather?.outdoor_area_ids||[]),_=Xt(i,e),y=new Set((_?.locations||[]).map(S=>Ne(i,S.entityId)?.device_id).filter(Boolean)),v=ue(i,"sensor",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}).filter(S=>{if(f.has(S))return!1;let M=Ne(i,S);if(M?.device_id&&y.has(M.device_id))return!1;let k=wt(i,S);if(k&&b.has(k))return!1;let T=String(i?.states?.[S]?.attributes?.device_class||"").toLowerCase();return["pm25","aqi","carbon_dioxide","humidity"].includes(T)}),w=ue(i,"fan",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet});v.length>0&&g.push({kind:"indoor_air",entities:v,fan_entities:w,pm25_threshold:Number(e?.home?.air_quality_pm25_threshold??25),co2_threshold:Number(e?.home?.air_quality_co2_threshold??1e3),humidity_threshold:Number(e?.home?.high_humidity_threshold??72)});let x=[...w,...ue(i,"vacuum",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}),...ue(i,"lawn_mower",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet})];x.length>0&&g.push({kind:"active_appliances",entities:x}),a.length>0&&g.push({kind:"covers",entities:a,navigation_path:m?"#covers":"climate"}),s.length>0&&g.push({kind:"cameras",entities:s,detection_entities:l,navigation_path:m?"#cameras":"security",hold_navigation_path:"security"});let E=Array.isArray(e?.home?.quick_launcher)?e.home.quick_launcher:[];return E.length>0&&g.push(...E),g.length===0?null:{type:"grid",column_span:3,cards:[{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:e?.exclusions?.entities||[],items:g,grid_options:{columns:"full"}}]}}function tp(i,e,t){let{floorGroups:n,unassignedAreas:r}=Ya(i,e),a=[];for(let o of n){let s=o.floor;a.push({type:"grid",column_span:3,cards:[re(s.name,ti(s)),...o.areas.map(l=>Za(l,e))]})}return r.length>0&&a.push({type:"grid",column_span:3,cards:[re(A("rooms.other_areas",t),"mdi:home-group"),...r.map(o=>Za(o,e))]}),a.length===0&&a.push({type:"grid",column_span:3,cards:[Xe(A("rooms.no_areas",t),"mdi:floor-plan")]}),a}function xl(i,e){let t=De(i,e),n=Oe(e,i),{vehicles:r,vehicleEntityIdSet:a}=n,o={excludedVehicleEntitySet:a},s=Gi(e,i,a),l=pr(e,i,a),d=ue(e,"cover",i,o).filter(v=>{let w=String(e?.states?.[v]?.attributes?.device_class||"").toLowerCase();return!Jh.has(w)}),c=ue(e,"climate",i,o),u=ue(e,"camera",i,o),p=Zh(e,i,u,a),h=ue(e,"calendar",i,o),m=mr(e,i,a),g=lt(e,i,a),f=r.length>0,b=ep(e,i,{houseLightEntities:s,houseMediaEntities:l,houseCoverEntities:d,houseClimateEntities:c,houseCameraEntities:u,cameraDetectionEntities:p,houseCalendarEntities:h,houseAlertEntities:m,vehicles:r,vehicleDiscovery:n,vehicleEntityIdSet:a}),_=tp(e,i,t),y=Yi([$i(i,t,{hasEnergy:g,hasVehicles:f}),ul(e,i,t),vr(e,i,t,s),hl(e,i,t,l),pl(e,i,t,d),ml(e,i,t,u),gl(e,i,t,r),fl(e,i,t),wl(e,i,t)],3);return{title:i.title||A("views.home",t),path:"home",icon:"mdi:home",type:"sections",max_columns:3,header:{layout:"start",badges_position:"bottom",badges_wrap:"scroll"},badges:dl(e,i,t),sections:[b,..._,y].filter(Boolean)}}function Gt(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function Sl(i,e){let t=De(i,e),n=Oe(e,i),{vehicles:r,vehicleEntityIdSet:a}=n,o={excludedVehicleEntitySet:a},s=lt(e,i,a),l=r.length>0,d=Gi(e,i,a).length,c=ue(e,"climate",i,o).length+ue(e,"cover",i,o).length+ue(e,"fan",i,o).length+ue(e,"humidifier",i,o).length+ue(e,"water_heater",i,o).length,u=ue(e,"camera",i,o).length+ue(e,"lock",i,o).length+ue(e,"valve",i,o).length+mr(e,i,a).length,p=ue(e,"sensor",i,o).length,h=ue(e,"automation",i).length,m=hr(e,i),g=fr(e,i,n),f=$t(i,n),b=[];g.lowBatteryEntities.length>0&&b.push(A("system.short_batteries",t,{count:g.lowBatteryEntities.length})),g.pendingUpdateEntities.length>0&&b.push(A("system.short_updates",t,{count:g.pendingUpdateEntities.length})),g.unavailableEntities.length>0&&b.push(A("system.short_unavailable",t,{count:g.unavailableEntities.length}));let _=Object.keys(e?.states||{}).find(T=>T.startsWith("sensor.")&&T.includes("backup")&&T.includes("manager_state")),y=!!(_&&e?.states?.[_]?.state==="error"),v=g.lowBatteryEntities.length+g.pendingUpdateEntities.length+g.unavailableEntities.length+(y?1:0),w=v>0,x=[re(A("more.sections_title",t),"mdi:view-grid-outline"),Gt(A("views.lights",t),A("more.lights_summary",t,{count:d}),"mdi:lightbulb-group-outline","amber","lights"),Gt(A("views.climate",t),A("more.climate_summary",t,{count:c}),"mdi:thermostat","red","climate"),Gt(A("views.security",t),A("more.security_summary",t,{count:u}),"mdi:shield-home-outline","blue","security"),Gt(A("views.sensors",t),A("more.sensors_summary",t,{count:p}),"mdi:chart-box-outline","teal","sensors"),Gt(A("views.calendar",t),A("more.calendar_summary",t),"mdi:calendar-month-outline","purple","calendar"),Gt(A("views.automations",t),A("more.automations_summary",t,{count:h}),"mdi:robot-outline","primary","automations")],E=Wt(e,i);E&&x.push(Gt(A("views.weather",t),A("more.weather_summary",t),"mdi:weather-partly-cloudy","blue","weather",12,{liveMetric:"weather",liveConfig:{weather_entity:E,home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],home_alert_min_level:i?.weather?.home_alert_min_level||"yellow",excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle"}}));let S=[re(A("system.quick_access",t),"mdi:wrench-outline"),Gt(A("views.system",t),w?b.length>0?b.slice(0,2).join(" \xB7 "):A("system.backup_attention",t):A("system.all_healthy",t),"mdi:cog-outline",w?g.lowBatteryEntities.length>0||y?"red":"orange":"green","system",12,{...w?{showBadge:!0,badgeColor:g.lowBatteryEntities.length>0||y?"red":"orange",badgeCount:v}:{},liveMetric:"system_summary",liveConfig:f}),Gt(A("views.devices",t),A("system.devices_count",t,{count:m.length}),"mdi:devices","primary","system_devices",12),Gt(A("system.open_settings",t),A("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard",12)],M=[{type:"grid",column_span:1,cards:x},{type:"grid",column_span:1,cards:S}],k=Ve(i,t,{hasEnergy:s,hasVehicles:l},2);return k&&M.push(k),{title:A("views.more",t),path:"more",icon:"mdi:dots-horizontal-circle-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:M}}function kl(i,e){return e.map(t=>t.startsWith("scene.")||t.startsWith("script.")?{type:"custom:mj-scene-card",entity:t,grid_options:{columns:6}}:de(i,t,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))}function El(i,e,t){let n=De(i,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},{vehicles:a,vehicleEntityIdSet:o}=Oe(e,i),s=lt(e,i,o),l=a.length>0,d=i?.lighting?.all_lights_entity||null,c=Ks(e,t,i,{excludedVehicleEntitySet:o}).filter(H=>H!==d),u=[],p=[],h=[],m=[],g=[],f=[],b=[],_=[],y=[],v=[],w=[];for(let H of c){let V=Ot(H),G=H.toLowerCase();V==="light"?u.push(H):V==="scene"||V==="script"||V==="input_boolean"||V==="switch"&&G.includes("adaptive_lighting")?p.push(H):V==="climate"||V==="humidifier"||V==="water_heater"?h.push(H):V==="cover"?m.push(H):V==="fan"?g.push(H):V==="media_player"?f.push(H):V==="camera"?b.push(H):V==="button"?v.push(H):Ws(e,H)?_.push(H):Gs(e,H)?y.push(H):(V==="switch"||V==="lock"||V==="valve"||V==="vacuum"||V==="lawn_mower"||V==="select"||V==="number")&&w.push(H)}let x=new Set;for(let H of m){let V=eo(e,H);V&&x.add(V)}let E=H=>new Set(H.map(V=>Ne(e,V)?.device_id).filter(Boolean)),S=E([...h,...m,...g]),M=E(f),k=E(b),T=[],L=[],$=[],N=[];for(let H of v){if(x.has(H))continue;let V=Ne(e,H)?.device_id,G=H.toLowerCase();V&&S.has(V)||G.includes("blind")||G.includes("cover")?T.push(H):V&&M.has(V)||G.includes("song")||G.includes("media")?L.push(H):V&&k.has(V)||G.includes("siren")||G.includes("camera")?$.push(H):N.push(H)}let I=[],P=[];for(let H of w){let V=Ne(e,H)?.device_id;V&&S.has(V)?I.push(H):P.push(H)}let D=new Set(p.filter(H=>H.startsWith("scene.")).map(H=>H.split(".")[1])),R=p.filter(H=>H.startsWith("script.")?!D.has(H.split(".")[1]):!0),q=Xa(e,u,i?.lighting?.priority_labels),Y=[];if(q.length>0){let H=q.length>1?[{type:"button",text:A("rooms.turn_off_area_lights",n),icon:"mdi:lightbulb-off-outline",visibility:[Nt(q.map(G=>Qe(G,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:q}}}]:void 0,V=[re(A("rooms.lights",n),"mdi:lightbulb-group-outline",{badges:H}),...q.map(G=>de(e,G,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))];R.length>0&&V.push(...kl(e,R)),Y.push({type:"grid",cards:V})}else R.length>0&&Y.push({type:"grid",cards:[re(A("lights.scenes",n),"mdi:palette-outline"),...kl(e,R)]});if(h.length+m.length+g.length+I.length+T.length>0){let V=h.length+g.length>=2?{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}:{useEntityNameOnly:!0,inlineControl:!0},G=[re(A("rooms.climate_and_comfort",n),"mdi:thermostat"),...h.map(ne=>de(e,ne,V)),...m.map(ne=>Ai(e,ne,{useEntityNameOnly:!0})),...g.map(ne=>de(e,ne,V)),...I.map(ne=>{let ge=ne.startsWith("select.");return de(e,ne,{useEntityNameOnly:!0,compact:!ge,featuresPosition:ge?"bottom":void 0,gridOptions:{columns:6}})}),...T.map(ne=>de(e,ne,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Y.push({type:"grid",cards:G})}if(f.length+L.length>0){let H=[re(A("rooms.media",n),"mdi:speaker"),...f.map(V=>gi(e,V,{useEntityNameOnly:!0,gridOptions:{columns:12}})),...L.map(V=>de(e,V,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Y.push({type:"grid",cards:H})}if(b.length>0||$.length>0||_.length>0||y.length>0){let H=b.length>0?A("rooms.cameras_and_sensors",n):A("rooms.environment",n),V=[re(H,b.length>0?"mdi:cctv":"mdi:chart-line"),...b.map(G=>Ki(G)),...$.map(G=>de(e,G,{useEntityNameOnly:!0,compact:!0,color:"orange",gridOptions:{columns:6}})),..._.map(G=>_r(e,G,{useEntityNameOnly:!0})),...y.map(G=>de(e,G,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Y.push({type:"grid",cards:V})}if(P.length>0||N.length>0){let H=[re(A("rooms.switches_and_controls",n),"mdi:toggle-switch-outline"),...P.map(V=>de(e,V,{useEntityNameOnly:!0,inlineControl:!0})),...N.map(V=>de(e,V,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Y.push({type:"grid",cards:H})}let X=Xs(e,t,i),B=at(i);i?.rooms?.show_device_shortcut!==!1&&X.length>0&&(B?Y.push({type:"grid",cards:[re(A("rooms.devices",n),"mdi:devices"),{type:"custom:mj-nav-tile-card",title:A("rooms.devices_in_area",n,{area:r.name}),subtitle:A("system.devices_count",n,{count:X.length}),icon:"mdi:devices",color:"primary",navigation_path:"#room-devices",grid_options:{columns:12}}]}):Y.push({type:"grid",cards:[re(A("rooms.devices",n),"mdi:devices"),{type:"custom:mj-devices-card",area_id:r.area_id,low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,...Di(i),excluded_devices:i?.exclusions?.devices||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:12}}]})),Y.length===0&&Y.push({type:"grid",cards:[Xe(A("rooms.no_entities",n),r.icon||"mdi:home-outline")]});let J=Yi([$i(i,n,{hasEnergy:s,hasVehicles:l}),B&&i?.rooms?.show_device_shortcut!==!1&&X.length>0?_l(e,r,X,i,n):null],3);return J&&Y.push(J),{title:r.name,path:`room_${t}`,icon:r.icon||"mdi:home-outline",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:Y}}function _i(i,e,t,n=null){return{hasEnergy:lt(i,e,n),hasVehicles:t.length>0}}function to(i,e,t,n,r,a={}){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=Ti(i,e,t),d=Number(a.columnSpan??3),c=[];for(let u of o){let p=[re(u.floor.name,ti(u.floor))];for(let h of u.areaGroups){p.push(fi(h.area,{headingStyle:"subtitle"}));for(let m of h.entities)p.push(r(m,!0))}c.push({type:"grid",column_span:d,cards:p})}if(s.length>0){let u=[re(A("rooms.other_areas",n),"mdi:home-group")];for(let p of s){u.push(fi(p.area,{headingStyle:"subtitle"}));for(let h of p.entities)u.push(r(h,!0))}c.push({type:"grid",column_span:d,cards:u})}return l.length>0&&c.push({type:"grid",column_span:d,cards:[re(a.title||A("rooms.other_areas",n),a.icon||"mdi:home-outline"),...l.map(u=>r(u,!1))]}),c}function Tl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a={excludedVehicleEntitySet:r},o=Gi(e,i,r),s=ue(e,"scene",i,a),l=i?.lighting?.all_lights_entity,d=l&&e?.states?.[l]?l:o,c=[];if(o.length>0){let b=o.map(_=>Qe(_,"on"));c.push({type:"grid",column_span:3,visibility:[Nt(b)],cards:[re(A("sections.active_lights",t),"mdi:lightbulb-on-outline",{badges:[{type:"button",text:A("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:d}}}]}),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:[{kind:"active_lights",entities:o,master_entity:l||"",navigation_path:at(i)?"#active-lights":"lights"}],grid_options:{columns:"full"}}]})}if(s.length>0){let b=s.map(_=>{let y=wt(e,_),v=y&&e?.areas?.[y]?.name?e.areas[y].name:"",w={type:"custom:mj-scene-card",entity:_,grid_options:{columns:6}};return v&&(w.subtitle=v),w});c.push({type:"grid",column_span:3,cards:[re(A("lights.scenes",t),"mdi:palette-outline"),...b]})}let{floorSections:u,unassignedAreaGroups:p,unassignedEntities:h}=Ti(e,o,i),m=b=>{let _=b.entities.length>1?[{type:"button",text:A("rooms.turn_off_area_lights",t),icon:"mdi:lightbulb-off-outline",visibility:[Nt(b.entities.map(y=>Qe(y,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:b.entities}}}]:void 0;return[fi(b.area,{headingStyle:"subtitle",badges:_}),...b.entities.map(y=>de(e,y,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))]};for(let b of u){let _=[re(b.floor.name,ti(b.floor)),...b.areaGroups.flatMap(m)];c.push({type:"grid",column_span:3,cards:_})}p.length>0&&c.push({type:"grid",column_span:3,cards:[re(A("rooms.other_areas",t),"mdi:home-group"),...p.flatMap(m)]}),h.length>0&&c.push({type:"grid",column_span:3,cards:[re(A("lights.unassigned",t),"mdi:lightbulb-group-outline"),...h.map(b=>de(e,b,{featuresPosition:"bottom",gridOptions:{columns:6}}))]}),c.length===0&&c.push({type:"grid",column_span:3,cards:[Xe(A("lights.no_lights",t),"mdi:lightbulb-off-outline")]});let g=vr(e,i,t,o,{includeFullViewButton:!1}),f=Yi([$i(i,t,_i(e,i,n,r)),g],3);return f&&c.push(f),{title:A("views.lights",t),path:"lights",icon:"mdi:lightbulb-group-outline",type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}function Al(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a={excludedVehicleEntitySet:r},o=[...ue(e,"climate",i,a),...ue(e,"cover",i,a),...ue(e,"fan",i,a),...ue(e,"humidifier",i,a),...ue(e,"water_heater",i,a)],s=to(e,o,i,t,(d,c)=>d.startsWith("cover.")?Ai(e,d,{useEntityNameOnly:c,gridOptions:{columns:6}}):de(e,d,{useEntityNameOnly:c,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}),{title:A("climate.thermostats",t),icon:"mdi:thermostat"});s.length===0&&s.push({type:"grid",cards:[Xe(A("climate.no_devices",t),"mdi:thermostat-off")]});let l=Ve(i,t,_i(e,i,n,r),3);return l&&s.push(l),{title:A("views.climate",t),path:"climate",icon:"mdi:thermostat",type:"sections",max_columns:3,dense_section_placement:!0,sections:s}}function $l(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=pr(e,i,r),o=e?.entities||{},s=a.filter(u=>o[u]?.platform==="music_assistant"),l=a.filter(u=>o[u]?.platform!=="music_assistant"),d=[];if(s.length>0){let u=e?.devices||{},p=null;for(let h of s){let m=o[h],g=m?.device_id?u[m.device_id]:null,f=m?.config_entry_id||g?.primary_config_entry||(Array.isArray(g?.config_entries)?g.config_entries[0]:null)||null;if(f){p=f;break}}d.push({type:"grid",column_span:3,cards:[{type:"custom:mj-music-card",language:t,default_tab:"library",entities:s,...p?{config_entry_id:p}:{},excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full",rows:"auto"}}]}),l.length>0&&d.push({type:"grid",column_span:3,cards:[re(A("media.other_players",t),"mdi:television-speaker"),...l.map(h=>gi(e,h,{gridOptions:{columns:12}}))]})}else{if(a.length>0){let u=[],p=[];for(let h of a){let f=(e?.states?.[h]?.attributes?.device_class==="tv"?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(b=>Qe(h,b));u.push(...f),p.push(gi(e,h,{gridOptions:{columns:12},visibility:[Nt(f)]}))}d.push({type:"grid",column_span:3,visibility:[Nt(u)],cards:[re(A("sections.playing_now",t),"mdi:speaker-play",{badges:[{type:"button",text:A("actions.pause_all",t),icon:"mdi:pause",tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:a}}}]}),...p]})}d.push(...to(e,a,i,t,(u,p)=>gi(e,u,{useEntityNameOnly:p,gridOptions:{columns:12}}),{title:A("media.unassigned",t),icon:"mdi:speaker-multiple"}))}d.length===0&&d.push({type:"grid",cards:[Xe(A("media.no_players",t),"mdi:speaker-off")]});let c=Ve(i,t,_i(e,i,n,r),3);return c&&d.push(c),{title:A("views.media",t),path:"media",icon:"mdi:speaker-multiple",type:"sections",max_columns:3,dense_section_placement:!0,sections:d}}var ip=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","vibration","problem"]);function np(i,e){let t=i?.states?.[e],n=String(t?.attributes?.friendly_name||e).trim(),r=wt(i,e),a=r&&i?.areas?.[r]?.name?String(i.areas[r].name).trim():"",o=Ne(i,e),s="";if(o?.device_id){let u=o.device_id,p=new Set;for(;u&&!p.has(u);){p.add(u);let h=i?.devices?.[u];if(!h)break;let m=String(h.name_by_user||h.name||"").trim();m&&(s=m),u=h.parent_device_id||h.via_device_id_parent||null}}let l=n;if(s&&!l.toLowerCase().includes(s.toLowerCase())&&l.toLowerCase()!==a.toLowerCase()&&(l=`${s} ${l}`),!a)return l;if(l.toLowerCase().startsWith(a.toLowerCase())){let u=l.slice(a.length).replace(/^[\s\-–—·:]+/,"").trim();if(u.length>=2)l=u.charAt(0).toUpperCase()+u.slice(1);else return a}let d=l.replace(/\s+sensor$/i,"").trim(),c=d.length>=2?d:l;return`${a} \xB7 ${c}`}function Ml(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a={excludedVehicleEntitySet:r},o=ue(e,"camera",i,a),s=ue(e,"lock",i,a),l=ue(e,"alarm_control_panel",i,a),d=Js(e,i,r),c=gr(e,i,r),u=ue(e,"button",i,a),p=new Map,h=new Map,m=new Set,g=new Set(o.map(k=>Ne(e,k)?.device_id).filter(Boolean));for(let k of c){let T=Ne(e,k)?.device_id;T&&g.has(T)&&(m.add(k),p.has(T)||p.set(T,[]),p.get(T).push(k))}for(let k of u){let T=Ne(e,k)?.device_id;T&&g.has(T)&&k.toLowerCase().includes("siren")&&h.set(T,k)}let f=ue(e,"valve",i,a),b=Array.from(new Set([...s,...f,...d,...c.filter(k=>{if(m.has(k))return!1;let T=e?.states?.[k]?.attributes?.device_class||"";return ip.has(T)})])),_=c.filter(k=>!m.has(k)&&!b.includes(k)),y=Array.from(m),v=[],w=at(i),x=[];b.length>0&&x.push({kind:"security_perimeter",entities:b,...w?{navigation_path:"#security-perimeter"}:{}});let E=Array.from(new Set([..._,...y]));if(E.length>0&&x.push({kind:"security_presence",entities:E,...w?{navigation_path:"#security-activity"}:{}}),x.length>0||l.length>0){let k=[re(A("security.overview",t),"mdi:shield-home-outline"),...l.map(T=>({type:"alarm-panel",entity:T,grid_options:{columns:12}}))];x.length>0&&k.push({type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:x,grid_options:{columns:"full"}}),v.push({type:"grid",column_span:2,cards:k})}for(let k of o){let L=Ne(e,k)?.device_id,$=wt(e,k),N=$?e?.areas?.[$]:null,I=N?.name||e?.states?.[k]?.attributes?.friendly_name||k,D=((L?p.get(L):null)||[]).slice(0,4).map(q=>({type:"entity",entity:q,show_state:!1,tap_action:{action:"more-info"}})),R=L?h.get(L):null;if(R){let q=e?.states?.[R]?.attributes?.friendly_name||A("security.siren",t);D.push({type:"button",icon:"mdi:bullhorn-outline",text:q,tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:R},confirmation:{text:A("confirm.siren",t,{name:q})}}})}v.push({type:"grid",column_span:o.length===1?2:1,cards:[re(I,"mdi:cctv",{navigationPath:N?`room_${N.area_id}`:void 0,badges:D}),Ki(k)]})}b.length>0&&v.push({type:"grid",column_span:2,cards:[re(A("security.doors_and_safety",t),"mdi:shield-lock-outline"),...b.map(k=>{let T=k.startsWith("lock.")||k.startsWith("valve.");return de(e,k,{name:np(e,k),compact:!T,inlineControl:T,gridOptions:T?{columns:12}:{columns:6}})})]}),_.length>0&&v.push(...to(e,_,i,t,(k,T)=>de(e,k,{useEntityNameOnly:T,compact:!0,gridOptions:{columns:6}}),{title:A("security.indoor_activity",t),icon:"mdi:motion-sensor",columnSpan:2})),v.length===0&&v.push({type:"grid",column_span:2,cards:[Xe(A("security.no_devices",t),"mdi:shield-check-outline")]});let S=[yl(e,i,t,b),vl(e,i,t,E)].filter(Boolean);S.length>0&&v.push({type:"grid",column_span:2,cards:S});let M=Ve(i,t,_i(e,i,n,r),2);return M&&v.push(M),{title:A("views.security",t),path:"security",icon:"mdi:shield-home-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:v}}function Cl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=ue(e,"calendar",i),o=ue(e,"todo",i),s=[];a.length>0&&s.push({type:"grid",column_span:o.length>0?1:2,cards:[re(A("calendar.schedule",t),"mdi:calendar-month-outline"),{type:"calendar",initial_view:"listWeek",entities:a,grid_options:{columns:"full"}}]}),o.length>0&&s.push({type:"grid",column_span:a.length>0?1:2,cards:[re(A("calendar.todo_lists",t),"mdi:checkbox-marked-outline"),...o.map(d=>({type:"todo-list",entity:d,hide_completed:!0}))]}),s.length===0&&s.push({type:"grid",column_span:2,cards:[Xe(A("calendar.no_calendars",t),"mdi:calendar-blank-outline")]});let l=Ve(i,t,_i(e,i,n,r),2);return l&&s.push(l),{title:A("views.calendar",t),path:"calendar",icon:"mdi:calendar-month-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:s}}function Ll(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),o=[{type:"grid",column_span:3,cards:[{type:"custom:mj-sensors-card",show_filters:!0,excluded_entities:Array.from(new Set([...i?.exclusions?.entities||[],...Array.from(r)])),excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}],s=Ve(i,t,_i(e,i,n,r),3);return s&&o.push(s),{title:A("views.sensors",t),path:"sensors",icon:"mdi:chart-box-outline",type:"sections",max_columns:3,sections:o}}function Il(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=[{type:"grid",column_span:3,cards:[{type:"custom:mj-automations-card",show_filters:!0,excluded_entities:i?.exclusions?.entities||[],grid_options:{columns:"full"}}]}],o=Ve(i,t,_i(e,i,n,r),3);return o&&a.push(o),{title:A("views.automations",t),path:"automations",icon:"mdi:robot-outline",type:"sections",max_columns:3,sections:a}}function Nl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=[{type:"grid",column_span:2,cards:[{type:"custom:mj-weather-card",entity:"",home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],mode:"full",outdoor_entities:i?.weather?.outdoor_entities||[],outdoor_area_ids:i?.weather?.outdoor_area_ids||[],excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle",grid_options:{columns:"full"}}]}],o=Ve(i,t,_i(e,i,n,r),2);return o&&a.push(o),{title:A("views.weather",t),path:"weather",icon:"mdi:weather-partly-cloudy",type:"sections",max_columns:2,sections:a}}function Pl(i,e,t,n=null){return{hasEnergy:lt(i,e,n),hasVehicles:t.length>0}}function Mi(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function Rl(i,e){let t=De(i,e),n=Oe(e,i),{vehicles:r}=n,a=hr(e,i),o=fr(e,i,n),s=$t(i,n),l=[];l.push({type:"grid",column_span:1,cards:[{type:"custom:mj-system-health-card",mode:"attention",max_items_per_group:6,show_heading:!0,...s,grid_options:{columns:"full"}}]});let d=[re(A("system.quick_access",t),"mdi:wrench-outline"),Mi(A("views.devices",t),A("system.devices_count",t,{count:a.length}),"mdi:devices","primary","system_devices"),Mi(A("views.batteries",t),o.lowBatteryEntities.length>0?A("system.low_batteries_count",t,{count:o.lowBatteryEntities.length}):A("system.all_good",t),o.lowBatteryEntities.length>0?"mdi:battery-alert":"mdi:battery-check-outline",o.lowBatteryEntities.length>0?"red":"green","system_batteries",6,{...o.lowBatteryEntities.length>0?{badgeColor:"red",badgeCount:o.lowBatteryEntities.length}:{},liveMetric:"low_batteries",liveConfig:s})];i?.system?.show_updates!==!1&&d.push(Mi(A("views.updates",t),o.pendingUpdateEntities.length>0?A("system.updates_count",t,{count:o.pendingUpdateEntities.length}):A("system.all_good",t),"mdi:update",o.pendingUpdateEntities.length>0?"blue":"green","system_updates",6,{...o.pendingUpdateEntities.length>0?{badgeColor:"blue",badgeCount:o.pendingUpdateEntities.length}:{},liveMetric:"pending_updates",liveConfig:s})),i?.system?.show_unavailable!==!1&&d.push(Mi(A("views.unavailable",t),o.unavailableEntities.length>0?A("system.unavailable_count",t,{count:o.unavailableEntities.length}):A("system.all_good",t),o.unavailableEntities.length>0?"mdi:cloud-off-outline":"mdi:check-circle-outline",o.unavailableEntities.length>0?"orange":"green","system_unavailable",6,{...o.unavailableEntities.length>0?{badgeColor:"orange",badgeCount:o.unavailableEntities.length}:{},liveMetric:"unavailable",liveConfig:s})),i?.system?.show_repairs!==!1&&d.push(Mi(A("views.repairs",t),A("system.ha_admin",t),"mdi:wrench-check-outline","neutral","/config/repairs"));let c=Object.keys(e?.states||{}).find(h=>h.startsWith("sensor.")&&h.includes("backup")&&h.includes("last_successful")),u=Object.keys(e?.states||{}).find(h=>h.startsWith("sensor.")&&h.includes("backup")&&h.includes("manager_state"));if(c||u){let h=c?e.states[c]?.state:null,m=u?e.states[u]?.state:null,g=c?!!(h&&h!=="unknown"&&h!=="unavailable"&&m!=="error"):!!(m&&m!=="unknown"&&m!=="unavailable"&&m!=="error"),f=g?A("system.backup_ok",t):A("system.backup_attention",t);if(g&&h){let b=new Date(h);if(!Number.isNaN(b.getTime())){let _=String(b.getHours()).padStart(2,"0"),y=String(b.getMinutes()).padStart(2,"0");f=`${A("system.backup_ok",t)} \xB7 ${_}:${y}`}}d.push(Mi(A("system.backup_title",t),f,g?"mdi:cloud-check-outline":"mdi:cloud-alert-outline",g?"green":"orange","/config/backup",6,{...g?{}:{showBadge:!0,badgeColor:"red"},liveMetric:"backup",liveConfig:s}))}d.push(Mi(A("system.open_settings",t),A("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard")),l.push({type:"grid",column_span:1,cards:d});let p=Ve(i,t,Pl(e,i,r,n.vehicleEntityIdSet),2);return p&&l.push(p),{title:A("views.system",t),path:"system",icon:"mdi:cog-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function Dl(i,e,t){let n=De(i,e),r=Oe(e,i),{vehicles:a,vehicleEntityIdSet:o}=r,s=$t(i,r),l=Pl(e,i,a,o),d=[];if(t==="devices"){d.push({type:"grid",column_span:3,cards:[{type:"custom:mj-devices-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,show_unassigned:!0,...Di(i,r),excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]});let u=Ve(i,n,l,3);return u&&d.push(u),{title:A("views.devices",n),path:"system_devices",icon:"mdi:devices",subview:!0,type:"sections",max_columns:3,sections:d}}if(t==="batteries"){d.push({type:"grid",column_span:3,cards:[{type:"custom:mj-batteries-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,excluded_entities:i?.exclusions?.entities||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]});let u=Ve(i,n,l,3);return u&&d.push(u),{title:A("views.batteries",n),path:"system_batteries",icon:"mdi:battery",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:d}}if(t==="updates"){d.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"updates",show_heading:!0,...s,grid_options:{columns:"full"}}]});let u=Ve(i,n,l,2);return u&&d.push(u),{title:A("views.updates",n),path:"system_updates",icon:"mdi:update",subview:!0,type:"sections",max_columns:2,sections:d}}d.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"unavailable",show_heading:!0,...s,grid_options:{columns:"full"}}]});let c=Ve(i,n,l,2);return c&&d.push(c),{title:A("views.unavailable",n),path:"system_unavailable",icon:"mdi:alert-circle-outline",subview:!0,type:"sections",max_columns:2,sections:d}}function Ol(i,e){if(!e||!i?.states?.[e])return!1;let t=i.states[e].state;return t!=="unknown"&&t!=="unavailable"&&t!==""}function jl(i,e,t){let n=i?.entities?.[e],r=n?.name||n?.original_name;if(r&&String(r).trim())return String(r).trim();let a=i?.states?.[e]?.attributes?.friendly_name||e;if(t&&a.toLowerCase().startsWith(t.toLowerCase())){let o=a.slice(t.length).replace(/^[\s\-–:]+/,"").trim();if(o)return o.charAt(0).toUpperCase()+o.slice(1)}return a}function Hl(i){return(i.batterySectionEntities||[]).find(e=>{let t=e.toLowerCase();return t.includes("mileage")||t.includes("odometer")})}function rp(i,e){let t=[];if(e.plug&&i?.states?.[e.plug]&&(e.plug.startsWith("binary_sensor.")?t.push(Qe(e.plug,"on")):(t.push(Qe(e.plug,"plugged")),t.push(Qe(e.plug,"connected")))),e.charging&&i?.states?.[e.charging]&&(e.charging.startsWith("binary_sensor.")?t.push(Qe(e.charging,"on")):(t.push(Qe(e.charging,"charging")),t.push(Qe(e.charging,"Charging")))),t.length!==0)return t.length===1?t:[Nt(t)]}function ap(i,e,t){return jl(i,e,t).replace(/^Auto seat climate\s+/i,"Auto seat ").replace(/^Auto steering wheel heater$/i,"Auto wheel heat").replace(/^Steering wheel heater$/i,"Wheel heater").replace(/^Seat heater\s+/i,"Seat ").trim()}function Fl(i,e,t={}){let{navigationPath:n="",showDetails:r=!1}=t,a=e.slots||{},o=a.chargeLimitMax||(a.chargingNumbers||[]).find(h=>/(limit|target)/i.test(h)&&!/min/i.test(h)),s=a.chargeLimitMin||null,l=(a.climateControls||[]).find(h=>h.startsWith("button.")&&i?.states?.[h]),d=(a.securityCovers||[]).find(h=>h.toLowerCase().includes("trunk")),c=(a.remoteButtons||[]).find(h=>h.toLowerCase().includes("wake")),u=Hl(a),p={type:"custom:mj-vehicle-card",name:e.name,icon:e.icon||"mdi:car-electric",show_details:r,grid_options:{columns:"full"}};return n&&(p.navigation_path=n),a.battery&&(p.battery_entity=a.battery),a.range&&(p.range_entity=a.range),o&&(p.charge_limit_entity=o),s&&(p.charge_limit_min_entity=s),a.charging&&(p.charging_entity=a.charging),a.plug&&(p.plug_entity=a.plug),a.chargePower&&(p.charge_power_entity=a.chargePower),a.chargeTimeRemaining&&(p.charge_time_entity=a.chargeTimeRemaining),a.location&&(p.location_entity=a.location),a.timeToArrival&&(p.time_to_arrival_entity=a.timeToArrival),a.distanceToArrival&&(p.distance_to_arrival_entity=a.distanceToArrival),a.primaryLock&&(p.lock_entity=a.primaryLock),a.climate&&(p.climate_entity=a.climate),a.hvacBinary&&(p.hvac_entity=a.hvacBinary),l&&(p.preheat_button_entity=l),a.insideTemperature&&(p.inside_temp_entity=a.insideTemperature),a.outsideTemperature&&(p.outside_temp_entity=a.outsideTemperature),u&&(p.mileage_entity=u),a.securityDoorsAndWindows?.length>0&&(p.doors_windows_entities=a.securityDoorsAndWindows),a.chargingSwitches?.[0]&&(p.charge_switch_entity=a.chargingSwitches[0]),a.chargingButtons?.[0]&&(p.charge_button_entity=a.chargingButtons[0]),d&&(p.trunk_entity=d),c&&(p.wake_button_entity=c),p}function Bl(i,e){let t=De(i,e),{vehicles:n,vehicleEntityIdSet:r}=Oe(e,i),a=lt(e,i,r),o=n.length>0,s=[],l=[];for(let u of n){let p=u.slots;p.location&&e?.states?.[p.location]&&l.push(p.location),s.push({type:"grid",cards:[Fl(e,u,{navigationPath:`vehicle_${u.slug}`,showDetails:!1})]})}let d=n.length===2?2:3;l.length>0&&s.push({type:"grid",column_span:d,cards:[re(A("vehicles.fleet_map",t),"mdi:map-marker-radius"),{type:"map",entities:l,aspect_ratio:"16:9",default_zoom:12,hours_to_show:24,grid_options:{columns:"full"}}]}),s.length===0&&s.push({type:"grid",cards:[Xe(A("vehicles.no_vehicles",t),"mdi:car-off")]});let c=Ve(i,t,{hasEnergy:a,hasVehicles:o},d);return c&&s.push(c),{title:A("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",type:"sections",max_columns:d,sections:s}}function zl(i,e,t){let n=De(i,e),{vehicles:r,vehicleEntityIdSet:a}=Oe(e,i),o=lt(e,i,a),s=r.length>0,l=r.find(w=>w.slug===t)||r[0];if(!l)return{title:A("views.vehicles",n),path:`vehicle_${t}`,subview:!0,type:"sections",max_columns:3,sections:[{type:"grid",cards:[Xe(A("vehicles.no_vehicles",n),"mdi:car-off")]},Ve(i,n,{hasEnergy:o,hasVehicles:s},3)].filter(Boolean)};let d=l.slots,c=[],u=!!(d.location&&e?.states?.[d.location]);c.push({type:"grid",column_span:u?1:2,cards:[Fl(e,l,{showDetails:!0})]}),u&&c.push({type:"grid",column_span:1,cards:[{type:"map",entities:[d.location],aspect_ratio:"16:11",default_zoom:15,hours_to_show:24,grid_options:{columns:"full"}}]});let p=rp(e,d),h=(d.chargingSensors||[]).filter(w=>Ol(e,w)),m=Hl(d),g=(d.batterySectionEntities||[]).filter(w=>w!==m&&Ol(e,w)),f=[re(A("vehicles.charging_control",n),"mdi:ev-station"),...d.chargingNumbers.map(w=>de(e,w,{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",numericStyle:"slider",gridOptions:{columns:12}})),...d.chargingCoversAndLocks.map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...h.map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6},visibility:p})),...g.map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];f.length>1&&c.push({type:"grid",cards:f});let b=(d.climateControls||[]).filter(w=>!w.startsWith("button."));if(d.climate||b.length>0){let w=[re(A("vehicles.climate_and_comfort",n),"mdi:air-conditioner")];d.climate&&w.push(de(e,d.climate,{useEntityNameOnly:!0,inlineControl:!0}));for(let x of b){let E=x.startsWith("select."),S=ap(e,x,l.name);w.push(de(e,x,{name:S,compact:!E,featuresPosition:E?"bottom":void 0,gridOptions:{columns:6}}))}c.push({type:"grid",cards:w})}let _=[...d.securityLocks.filter(w=>w!==d.primaryLock),...d.securityCovers],y=(d.securityDoorsAndWindows||[]).map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,color:"red",gridOptions:{columns:6},visibility:[Qe(w,"on")]}));(_.length>0||y.length>0)&&c.push({type:"grid",cards:[re(A("vehicles.security_and_access",n),"mdi:car-door"),..._.map(w=>de(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...y]}),d.remoteButtons.length>0&&c.push({type:"grid",cards:[re(A("vehicles.remote_controls",n),"mdi:remote"),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:d.remoteButtons.map(w=>({entity:w,name:jl(e,w,l.name),color:"primary"})),grid_options:{columns:12}}]});let v=Ve(i,n,{hasEnergy:o,hasVehicles:s},2);return v&&c.push(v),{title:l.name,path:`vehicle_${l.slug}`,icon:l.icon,subview:!0,type:"sections",max_columns:2,dense_section_placement:!0,sections:c}}function op(i,e){if(customElements.get(i))return;class t extends HTMLElement{static async generate(r,a){return e(r,a)}}customElements.define(i,t)}var sp=[["ll-strategy-dashboard-mj-home",(i,e)=>Zs(rt(i),e)],["ll-strategy-view-mj-home-home",(i,e)=>xl(rt(i),e)],["ll-strategy-view-mj-home-room",(i,e)=>El(rt(i),e,i.area_id)],["ll-strategy-view-mj-home-energy",(i,e)=>cl(rt(i),e)],["ll-strategy-view-mj-home-vehicles",(i,e)=>Bl(rt(i),e)],["ll-strategy-view-mj-home-vehicle",(i,e)=>zl(rt(i),e,i.vehicle_slug)],["ll-strategy-view-mj-home-more",(i,e)=>Sl(rt(i),e)],["ll-strategy-view-mj-home-lights",(i,e)=>Tl(rt(i),e)],["ll-strategy-view-mj-home-climate",(i,e)=>Al(rt(i),e)],["ll-strategy-view-mj-home-media",(i,e)=>$l(rt(i),e)],["ll-strategy-view-mj-home-security",(i,e)=>Ml(rt(i),e)],["ll-strategy-view-mj-home-sensors",(i,e)=>Ll(rt(i),e)],["ll-strategy-view-mj-home-calendar",(i,e)=>Cl(rt(i),e)],["ll-strategy-view-mj-home-automations",(i,e)=>Il(rt(i),e)],["ll-strategy-view-mj-home-weather",(i,e)=>Nl(rt(i),e)],["ll-strategy-view-mj-home-system",(i,e)=>Rl(rt(i),e)],["ll-strategy-view-mj-home-system-detail",(i,e)=>Dl(rt(i),e,i.detail_mode)]];for(let[i,e]of sp)op(i,e);fo();Jo();Vs();window.customStrategies=window.customStrategies||[];window.customStrategies.some(i=>i.type==="mj-home"&&i.strategyType==="dashboard")||window.customStrategies.push({type:"mj-home",strategyType:"dashboard",name:"MJ Home dashboard",description:"Unified, minimalist, registry-driven dashboard with native Tile-style cards and HA popups."});
