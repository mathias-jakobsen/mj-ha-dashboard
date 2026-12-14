var ur={en:{"card.name":"MJ Area card","card.description":"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, climate, and 1-tap light control.","status.lights_on":"{count} on","status.light_on":"1 on","status.lights_off":"All off","status.motion":"Motion","status.open":"Open","status.alert":"Alert","status.playing":"Playing","status.heating":"Heating","status.fan":"Fan active","action.toggle_lights":"Toggle lights","editor.area_id":"Area","editor.navigation_path":"Navigation path","editor.show_light_toggle":"Show light toggle button","editor.show_alerts":"Show active status tags","editor.show_color_glow":"Dynamic light color background","editor.show_brightness_bar":"Show subtle brightness bar","editor.enable_brightness_slide":"Horizontal slide to adjust brightness","editor.enable_hold_action":"Hold to turn off room lights & media"},da:{"card.name":"MJ Omr\xE5dekort","card.description":"Dynamisk omr\xE5dekort i native Tile-stil med lysfarve-/scene-gradient, lysstyrkeskalering, klima og 1-tryk lysstyring.","status.lights_on":"{count} t\xE6ndt","status.light_on":"1 t\xE6ndt","status.lights_off":"Slukket","status.motion":"Bev\xE6gelse","status.open":"\xC5ben","status.alert":"Alarm","status.playing":"Afspiller","status.heating":"Opvarmer","status.fan":"Bl\xE6ser aktiv","action.toggle_lights":"Skift lys","editor.area_id":"Omr\xE5de","editor.navigation_path":"Navigationssti","editor.show_light_toggle":"Vis lysknap","editor.show_alerts":"Vis aktive statusm\xE6rker","editor.show_color_glow":"Dynamisk baggrundsfarve fra lys","editor.show_brightness_bar":"Vis diskret lysstyrkelinje","editor.enable_brightness_slide":"Tr\xE6k vandret for at justere lysstyrke","editor.enable_hold_action":"Hold inde for at slukke lys & medier i rummet"}},Ja=[255,193,7],Ka=[{key:"alert",deviceClasses:["moisture","smoke","gas","carbon_monoxide","tamper","problem"],labelKey:"status.alert",icon:"mdi:alert-circle",tone:"danger",pulse:!0},{key:"open",deviceClasses:["door","window","garage_door","opening"],labelKey:"status.open",icon:"mdi:door-open",tone:"orange",pulse:!1},{key:"motion",deviceClasses:["motion","occupancy","presence"],labelKey:"status.motion",icon:"mdi:motion-sensor",tone:"warning",pulse:!1}];function Al(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Nt(i,e="en",t={}){let r=(ur[e]||ur.en)[i]??ur.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Zt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Si(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function _n(i){return Math.max(0,Math.min(255,Math.round(i)))}function Ga(i){let e=Math.max(1500,Math.min(8e3,Number(i)||2700))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[_n(t),_n(n),_n(r)]}function $l(i){let e=i?.attributes||{};return Array.isArray(e.rgb_color)&&e.rgb_color.length===3?{rgb:e.rgb_color.map(t=>_n(t)),hasExplicitColor:!0}:e.color_temp_kelvin?{rgb:Ga(e.color_temp_kelvin),hasExplicitColor:!0}:e.color_temp?{rgb:Ga(Math.round(1e6/Number(e.color_temp))),hasExplicitColor:!0}:{rgb:Ja,hasExplicitColor:!1}}function Ml(i,e){let t=i[0]-e[0],n=i[1]-e[1],r=i[2]-e[2];return Math.sqrt(t*t+n*n+r*r)}function Ya(i){let e=Math.max(i[0],i[1],i[2]),t=Math.min(i[0],i[1],i[2]);return e===0?0:(e-t)/e}function Cl(i){if(!i.length)return[];let e=i.filter(a=>a.hasExplicitColor),n=[...e.length>0?e:i].sort((a,o)=>{let s=Ya(a.rgb)*.7+a.brightnessRatio*.3;return Ya(o.rgb)*.7+o.brightnessRatio*.3-s}),r=[];for(let a of n)if(!r.some(s=>Ml(s,a.rgb)<52)&&(r.push(a.rgb),r.length===3))break;return r}function Ll(i){let e=i?.attributes||{};if(e.brightness!==void 0&&e.brightness!==null)return!0;let t=Array.isArray(e.supported_color_modes)?e.supported_color_modes:[];return t.length===0?!1:t.some(n=>n&&n!=="onoff"&&n!=="unknown")}function We(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function Xa(i,e=""){if(!i||i.state==="unavailable"||i.state==="unknown")return null;let t=Number(i.state);if(Number.isNaN(t))return null;let n=i.attributes?.unit_of_measurement||e,r=n==="%"?Math.round(t):Number(t.toFixed(1));return n==="%"?`${r}%`:`${r} ${n}`.trim()}function Qa(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var hr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._hassThrottleTimerId=null,this._isDraggingBrightness=!1,this._dragThrottleTimerId=null,this._dragPostSettleTimerId=null,this._suppressNextClick=!1,this._cachedEntitiesRef=null,this._cachedDevicesRef=null,this._cachedExcludedKey="",this._cachedAreaId="",this._cachedAreaEntityIds=[]}connectedCallback(){this._config?.area_id&&this._hass&&this._evaluateAndRender(!1)}disconnectedCallback(){this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),this._dragPostSettleTimerId!==null&&(window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=null),this._isDraggingBrightness=!1}static getConfigForm(){return{schema:[{name:"area_id",required:!0,selector:{area:{}}},{name:"navigation_path",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"show_light_toggle",selector:{boolean:{}}},{name:"show_alerts",selector:{boolean:{}}},{name:"show_color_glow",selector:{boolean:{}}},{name:"show_brightness_bar",selector:{boolean:{}}},{name:"enable_brightness_slide",selector:{boolean:{}}},{name:"enable_hold_action",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Nt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e){let t=Object.keys(e?.areas||{})[0]||"";return{area_id:t,navigation_path:t?`room_${t}`:"",show_light_toggle:!0,show_alerts:!0,show_color_glow:!0,show_brightness_bar:!0}}setConfig(e){if(!e?.area_id&&!e?.area)throw new Error("area_id is required");let t=e.area_id||e.area;this._config={...e||{},area_id:t,navigation_path:e.navigation_path||`room_${t}`,show_light_toggle:e.show_light_toggle!==!1,show_alerts:e.show_alerts!==!1,show_color_glow:e.show_color_glow!==!1,show_brightness_bar:e.show_brightness_bar!==!1,enable_brightness_slide:e.enable_brightness_slide!==!1,enable_hold_action:e.enable_hold_action!==!1,excluded_entities:e.excluded_entities||[]},this._cachedAreaId="",this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){if(this._hass=e,!(!this._config?.area_id||this._isDraggingBrightness||!this.isConnected)){if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{this._hassThrottleTimerId=null,this.isConnected&&!this._isDraggingBrightness&&this._evaluateAndRender(!1)},150))}}_evaluateAndRender(e=!1){let t=this._computeSnapshot();!e&&t.signature===this._lastRenderSignature||(this._lastRenderSignature=t.signature,this._render(t))}_getAreaCandidateEntityIds(e,t){let n=e?.entities||null,r=e?.devices||null,a=this._config.excluded_entities||[],o=a.join(",");if(this._cachedEntitiesRef===n&&this._cachedDevicesRef===r&&this._cachedAreaId===t&&this._cachedExcludedKey===o)return this._cachedAreaEntityIds;let s=new Set(a),l=r||{},c=u=>{let h=null,p=!1,g=u||null,m=0,f=new Set;for(;g&&!f.has(g)&&m<6;){f.add(g);let b=l[g];if(!b)break;b.disabled_by!=null&&(p=!0),!h&&b.area_id&&(h=b.area_id),g=b.parent_device_id||null,m+=1}return{area:h,disabled:p}},d=[];if(n)for(let[u,h]of Object.entries(n)){if(s.has(u)||h?.hidden===!0||h?.hidden_by!=null||h?.disabled_by!=null||h?.entity_category==="diagnostic"||h?.entity_category==="config")continue;let p=h?.device_id?c(h.device_id):{area:null,disabled:!1};if(p.disabled)continue;(h?.area_id||p.area||null)===t&&d.push(u)}return this._cachedEntitiesRef=n,this._cachedDevicesRef=r,this._cachedAreaId=t,this._cachedExcludedKey=o,this._cachedAreaEntityIds=d,d}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:6,min_rows:2}}_computeSnapshot(){let e=this._hass,t=this._config.area_id,n=Al(this._config,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},a=new Set(this._config.excluded_entities||[]),o=[],s=[],l=[],c=[],d=[],u=[],h=0,p=0,g=!1,m=!1,f=!1,b=!1,_=new Set;if(e?.entities&&e?.states){let V=this._getAreaCandidateEntityIds(e,t);for(let X of V){let Q=e.states[X];if(!Q)continue;let F=X.split(".")[0];if(F==="light"){if(o.push(X),Q.state==="on"){let J=Q.attributes?.brightness,H=J!=null?Math.max(.01,Math.min(1,Number(J)/255)):1;h+=H,Ll(Q)&&(s.push(X),p+=H);let q=$l(Q);u.push({rgb:q.rgb,hasExplicitColor:q.hasExplicitColor,brightnessRatio:H})}}else if(F==="climate"&&Q.attributes?.hvac_action==="heating")f=!0;else if(F==="fan"&&Q.state==="on")b=!0;else if(F==="media_player"){let J=Q.attributes?.device_class==="tv";J&&d.push(String(Q.state||"")),(Q.state==="playing"||J&&Q.state==="on")&&c.push({entityId:X,isTv:J,title:String(Q.attributes?.media_title||Q.attributes?.app_name||"").trim(),source:String(Q.attributes?.source||"").trim()})}else if(F==="binary_sensor"&&Q.state==="on"&&this._config.show_alerts){let J=Q.attributes?.device_class;for(let H of Ka)H.deviceClasses.includes(J)&&_.add(H.key)}}}let y=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,v=new Set(["on","playing","paused","buffering","idle"]),w=d.length>0&&!d.some(V=>v.has(V));for(let V of c)!V.isTv&&w&&(V.title&&y.test(V.title)||V.source&&y.test(V.source))||(g=!0,V.isTv&&(m=!0),l.push(V.entityId));let S=u.length,T=S>0?h/S:0,x=Math.round(T*100),M=s.length>0?Math.max(1,Math.min(100,Math.round(p/s.length*100))):x,k=Cl(u),E=r.temperature_entity_id?Xa(e?.states?.[r.temperature_entity_id],"\xB0C"):null,L=r.humidity_entity_id?Xa(e?.states?.[r.humidity_entity_id],"%"):null,$=[];if(E&&$.push(E),L&&$.push(L),$.length===0)if(S>0){let V=S===1?Nt("status.light_on",n):Nt("status.lights_on",n,{count:S});$.push(x<100?`${V} \xB7 ${x}%`:V)}else g?$.push(Nt("status.playing",n)):o.length>0&&$.push(Nt("status.lights_off",n));let N=[];if(this._config.show_alerts){for(let V of Ka)_.has(V.key)&&N.push({key:V.key,icon:V.icon,label:Nt(V.labelKey,n),tone:V.tone,pulse:V.pulse});g&&N.push({key:"playing",icon:m?"mdi:television-play":"mdi:music-note",label:Nt("status.playing",n),tone:"success",pulse:!1}),f&&N.push({key:"heating",icon:"mdi:fire",label:Nt("status.heating",n),tone:"danger",pulse:!1}),b&&N.push({key:"fan",icon:"mdi:fan",label:Nt("status.fan",n),tone:"teal",pulse:!1})}let I=N.slice(0,4),P=I.map(V=>`${V.key}:${V.icon}`).join(","),D=k.map(V=>V.join(",")).join(";"),R=`${n}|${r.name}|${r.icon}|${$.join("\xB7")}|${o.length}|${S}|${s.length}|${x}|${M}|${D}|${f?1:0}|${P}`;return{language:n,areaEntry:r,lightEntityIds:o,activeDimmableLightIds:s,activeMediaEntityIds:l,activeLightsCount:S,isAnyLightOn:S>0,averageBrightnessRatio:T,averageBrightnessPercent:x,dimmableAverageBrightnessPercent:M,sceneColors:k,isHeating:f,tempText:E,humidityText:L,metricText:$.join(" \xB7 "),statusBadges:I,signature:R}}_buildLightingStyles(e){if(!e.isAnyLightOn||!this._config.show_color_glow)return{cardBackground:"",cardBorder:"",iconBackground:"",iconForeground:"",barGradient:"",slideFill:"",slideEdge:""};let t=e.sceneColors.length>0?e.sceneColors:[Ja],n=t[0],r=Math.max(.15,Math.min(1,e.averageBrightnessRatio)),a=.06+r*.14,o=.03+r*.07,s=.16+r*.24,l=.14+r*.16,c,d;t.length===1?(c=`linear-gradient(135deg, ${We(n,a)} 0%, ${We(n,o)} 100%), var(--ha-card-background, var(--card-background-color))`,d=`linear-gradient(90deg, ${We(n,.55)}, ${We(n,.92)})`):t.length===2?(c=`linear-gradient(125deg, ${We(t[0],a)} 0%, ${We(t[1],a)} 100%), var(--ha-card-background, var(--card-background-color))`,d=`linear-gradient(90deg, ${We(t[0],.85)}, ${We(t[1],.85)})`):(c=`linear-gradient(120deg, ${We(t[0],a)} 0%, ${We(t[1],a*.9)} 50%, ${We(t[2],a)} 100%), var(--ha-card-background, var(--card-background-color))`,d=`linear-gradient(90deg, ${We(t[0],.85)} 0%, ${We(t[1],.85)} 50%, ${We(t[2],.85)} 100%)`);let u=We(n,s),h=We(n,l),p=`rgb(${n[0]}, ${n[1]}, ${n[2]})`,g=`linear-gradient(90deg, ${We(n,.18)} 0%, ${We(n,.34)} 100%)`,m=We(n,.82);return{cardBackground:c,cardBorder:u,iconBackground:h,iconForeground:p,barGradient:d,slideFill:g,slideEdge:m}}_turnOffRoomLightsAndMedia(e){this._hass&&(Si("medium"),e.isAnyLightOn&&e.lightEntityIds.length>0&&this._hass.callService("light","turn_off",{entity_id:e.lightEntityIds}),e.activeMediaEntityIds.length>0&&this._hass.callService("media_player","media_pause",{entity_id:e.activeMediaEntityIds}))}_toggleAreaLights(e,t){if(e.stopPropagation(),!this._hass||t.lightEntityIds.length===0)return;Si("light");let n=t.isAnyLightOn?"turn_off":"turn_on";this._hass.callService("light",n,{entity_id:t.lightEntityIds})}_render(e=null){if(!this.shadowRoot||!this._config?.area_id)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let t=e||this._computeSnapshot(),{areaEntry:n,isAnyLightOn:r,activeLightsCount:a,lightEntityIds:o,activeDimmableLightIds:s,averageBrightnessPercent:l,dimmableAverageBrightnessPercent:c,isHeating:d,metricText:u,statusBadges:h,language:p}=t,g=this._buildLightingStyles(t),m=this._config.show_light_toggle&&o.length>0,f=this._config.enable_brightness_slide!==!1&&s.length>0,b=r&&this._config.show_brightness_bar&&l>0,_=a>1?`<span class="light-count-dot">${a}</span>`:"",y=m?`
        <button
          type="button"
          class="action-circle ${r?"on":""}"
          aria-label="${Zt(Nt("action.toggle_lights",p))}"
          aria-pressed="${r?"true":"false"}"
        >
          <ha-icon icon="${r?"mdi:lightbulb":"mdi:lightbulb-outline"}"></ha-icon>
          ${_}
        </button>
      `:"",v=h.length>0?`
          <div class="status-cluster">
            ${h.map(E=>`
                  <span
                    class="status-dot tone-${E.tone} ${E.pulse?"is-pulse":""}"
                    title="${Zt(E.label)}"
                    aria-label="${Zt(E.label)}"
                  >
                    <ha-icon icon="${Zt(E.icon)}"></ha-icon>
                  </span>
                `).join("")}
          </div>
        `:"",w=r&&g.cardBackground?`background: ${g.cardBackground}; border-color: ${g.cardBorder};`:"",S=r&&g.iconBackground?`background: ${g.iconBackground}; color: ${g.iconForeground};`:"",T=f?`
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
          style="${S}"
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
        aria-label="${Zt(n.name)}"
      >
        ${T}
        <div class="top-row">
          <div class="room-icon" style="${S}">
            <ha-icon icon="${Zt(n.icon||"mdi:home-outline")}"></ha-icon>
          </div>
          <div class="top-right">
            ${v}
            ${y}
          </div>
        </div>
        <div class="bottom-block">
          <div class="room-name">${Zt(n.name)}</div>
          <div class="meta-line">
            ${u?`<span class="metrics ${d?"heating":""}">${Zt(u)}</span>`:""}
          </div>
        </div>
        ${x}
      </ha-card>
    `;let M=this.shadowRoot.querySelector("ha-card");if(M){let E=!1,L=0,$=0,N=null,I="idle",P=c,D=c,R=null,V=this.shadowRoot.getElementById("brightness-slide-fill"),X=this.shadowRoot.getElementById("brightness-slide-pill"),Q=this.shadowRoot.getElementById("brightness-bar-fill"),F=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)},J=G=>{if(!this._hass||s.length===0)return;let ne=Math.max(1,Math.min(100,Math.round(G)));ne!==R&&(R=ne,this._hass.callService("light","turn_on",{entity_id:s,brightness_pct:ne}))},H=G=>{let ne=Math.max(1,Math.min(100,Math.round(G)));D=ne,V&&(V.style.width=`${ne}%`),Q&&(Q.style.width=`${ne}%`),X&&(X.textContent=`${ne}%`)},q=(G,ne)=>{if(F(),N!==null&&G.pointerId!==N)return;let ge=I;I="idle",N=null,ge==="sliding"&&(M.classList.remove("is-sliding"),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),ne||(J(D),Si("light")),this._dragPostSettleTimerId!==null&&window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=window.setTimeout(()=>{if(this._dragPostSettleTimerId=null,this._isDraggingBrightness=!1,this.isConnected&&this._hass){let xe=this._computeSnapshot().signature;xe!==this._lastRenderSignature&&(this._lastRenderSignature=xe,this._render())}},320),window.setTimeout(()=>{this._suppressNextClick=!1},60))};M.addEventListener("pointerdown",G=>{G.button>0||G.target?.closest?.(".action-circle")||(E=!1,this._suppressNextClick=!1,L=G.clientX,$=G.clientY,N=G.pointerId,P=c,D=P,R=null,I=f?"pending":"idle",F(),this._config.enable_hold_action!==!1&&(this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,I!=="sliding"&&(I="cancelled",E=!0,this._turnOffRoomLightsAndMedia(t))},520)))}),M.addEventListener("pointermove",G=>{if(N===null||G.pointerId!==N)return;let ne=G.clientX-L,ge=G.clientY-$;if((Math.abs(ne)>10||Math.abs(ge)>10)&&F(),I==="pending"){if(Math.abs(ge)>=10&&Math.abs(ge)>=Math.abs(ne)){I="cancelled";return}if(Math.abs(ne)>=10&&Math.abs(ne)>Math.abs(ge)*1.2){I="sliding",this._isDraggingBrightness=!0,this._suppressNextClick=!0,M.classList.add("is-sliding"),Si("selection");try{M.setPointerCapture(G.pointerId)}catch{}}else return}if(I==="sliding"){G.stopPropagation();let xe=Math.max(120,M.getBoundingClientRect().width),fe=ne-Math.sign(ne)*10,ke=Math.round(fe/(xe*.85)*100),Te=Math.max(1,Math.min(100,P+ke));H(Te),this._dragThrottleTimerId===null&&(this._dragThrottleTimerId=window.setTimeout(()=>{this._dragThrottleTimerId=null,this._isDraggingBrightness&&J(D)},140))}}),M.addEventListener("pointerup",G=>q(G,!1)),M.addEventListener("pointercancel",G=>q(G,!0)),M.addEventListener("contextmenu",G=>{(E||I==="sliding")&&G.preventDefault()}),M.addEventListener("click",()=>{if(E||this._suppressNextClick){E=!1,this._suppressNextClick=!1;return}Si("selection"),Qa(this._config.navigation_path)}),M.addEventListener("keydown",G=>{G.target?.closest?.(".action-circle")||(G.key==="Enter"||G.key===" ")&&(G.preventDefault(),Si("selection"),Qa(this._config.navigation_path))})}let k=this.shadowRoot.querySelector(".action-circle");k?.addEventListener("click",E=>this._toggleAreaLights(E,t)),k&&r&&S&&k.setAttribute("style",S)}};customElements.get("mj-area-card")||customElements.define("mj-area-card",hr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-area-card")||window.customCards.push({type:"mj-area-card",name:"MJ Area card",description:"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, heating indicator, and 1-tap light control.",preview:!0});var Il="mj_scene_palette_v1:",Nl="mj_home_scroll:",mr="mj_devices_card:",gr=":filter",Pl="mj_energy_price_card_prefs:";var Za=!1;function Rl(i,e=""){try{let t=window.localStorage?.getItem(i);return t??e}catch{return e}}function ei(i,e,t=""){let n=Rl(i,t);return e instanceof Set?e.has(n)?n:t:Array.isArray(e)?e.includes(n)?n:t:n}function ki(i,e){try{window.localStorage?.setItem(i,String(e))}catch{}}function eo(i){try{window.localStorage?.removeItem(i)}catch{}}function bn(i,e=null){try{let t=window.localStorage?.getItem(i);if(!t)return e;let n=JSON.parse(t);return n??e}catch{return e}}function yn(i,e){try{window.localStorage?.setItem(i,JSON.stringify(e))}catch{}}function pr(i,e,t,n){if(!i||typeof i.length!="number")return;let r=[];for(let o=0;o<i.length;o+=1){let s=i.key(o);s&&s.startsWith(e)&&(!t||s.endsWith(t))&&r.push(s)}if(r.length<=n)return;let a=r.length-n;for(let o=0;o<a;o+=1)i.removeItem(r[o])}function to(i){let e=i?.areas;if(!(!e||typeof e!="object"))try{let t=window.localStorage;if(!t)return;let n=[];for(let r=0;r<t.length;r+=1){let a=t.key(r);if(!a||!a.startsWith(mr)||!a.endsWith(gr))continue;let o=a.slice(mr.length,a.length-gr.length);o!=="all_areas"&&!e[o]&&n.push(a)}for(let r of n)t.removeItem(r)}catch{}}function io(){if(!Za){Za=!0;try{let i=window.localStorage;if(i){let e=[];for(let t=0;t<i.length;t+=1){let n=i.key(t);n&&n.startsWith(Il)&&e.push(n)}for(let t of e)i.removeItem(t);pr(i,mr,gr,40),pr(i,Pl,"",16)}}catch{}try{pr(window.sessionStorage,Nl,"",24)}catch{}}}var Dl=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--primary-text-color","--secondary-text-color","--primary-color","--accent-color","--divider-color","--ha-card-border-color","--ha-card-border-radius","--green-color","--success-color","--warning-color","--error-color","--info-color","--rgb-primary-text-color","--rgb-primary-color","--paper-font-body1_-_font-family"];function fr(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function zt(i,e,t=void 0){if(!i||!e)return!1;let n={...t?{entity:t}:{},tap_action:e},r=new Event("hass-action",{bubbles:!0,composed:!0});return r.detail={config:n,action:"tap"},i.dispatchEvent(r)}function vn({hostElement:i,triggerElement:e,items:t=[],selectedValue:n="",ariaLabel:r="Select option",onSelect:a,onClose:o}){if(!e||!Array.isArray(t)||t.length===0)return()=>{};e.classList.add("is-open"),e.setAttribute("aria-expanded","true");let s=document.createElement("div"),l=typeof s.showPopover=="function";l?(s.setAttribute("popover","manual"),s.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:none;background:transparent;overflow:visible;pointer-events:auto;"):s.style.cssText="position:fixed;inset:0;z-index:10000;margin:0;padding:0;pointer-events:auto;";try{let T=i?window.getComputedStyle(i):null,x=document.querySelector("home-assistant"),M=x?window.getComputedStyle(x):null,k=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let E of Dl){let L=T?.getPropertyValue(E)?.trim()||M?.getPropertyValue(E)?.trim()||k?.getPropertyValue(E)?.trim()||"";L&&s.style.setProperty(E,L)}}catch{}let c=e.getBoundingClientRect(),d=Math.max(200,Math.min(280,Math.round(c.width+56))),u=Math.min(300,t.length*42+16),h=window.innerHeight-c.bottom-16,p=c.top-16,g=h<u&&p>h,m=Math.max(12,Math.min(window.innerWidth-d-12,Math.round(c.right-d))),f=g?`left:${m}px;bottom:${Math.max(12,Math.round(window.innerHeight-c.top+6))}px;width:${d}px;`:`left:${m}px;top:${Math.max(12,Math.round(c.bottom+6))}px;width:${d}px;`,b=s.attachShadow({mode:"open"});b.innerHTML=`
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
    <div class="dropdown-menu" id="dropdown-menu" role="listbox" style="${f}" aria-label="${fr(r)}">
      ${t.map((T,x)=>{let M=T.value===n,k=T.icon?`<ha-icon icon="${fr(T.icon)}"></ha-icon>`:"";return`
            <button
              type="button"
              role="option"
              aria-selected="${M?"true":"false"}"
              class="dropdown-option ${M?"is-selected":""}"
              data-option-index="${x}"
            >
              <span class="dropdown-option-main">
                ${k}
                <span class="dropdown-option-label">${fr(T.label)}</span>
              </span>
              ${M?'<ha-icon icon="mdi:check"></ha-icon>':""}
            </button>
          `}).join("")}
    </div>
  `;let _=l&&i?.shadowRoot?i.shadowRoot:document.body,y=!1,v=()=>{if(!y){if(y=!0,window.removeEventListener("keydown",w,!0),window.removeEventListener("resize",v),window.removeEventListener("location-changed",v),window.removeEventListener("hashchange",v),window.removeEventListener("scroll",S,!0),l)try{s.hidePopover()}catch{}s.parentNode&&s.parentNode.removeChild(s),e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"),typeof o=="function"&&o()}},w=T=>{T.key==="Escape"&&(T.preventDefault(),T.stopPropagation(),v())},S=T=>{let x=b.getElementById("dropdown-menu");x&&T.composedPath&&T.composedPath().includes(x)||v()};if(b.getElementById("menu-backdrop")?.addEventListener("click",T=>{T.stopPropagation(),v()}),b.querySelectorAll(".dropdown-option").forEach(T=>{T.addEventListener("click",x=>{x.stopPropagation();let M=Number(T.getAttribute("data-option-index")),k=t[M];v(),k&&typeof a=="function"&&a(k.value,k)})}),_.appendChild(s),l)try{s.showPopover()}catch{s.removeAttribute("popover"),s.style.zIndex="10000"}return window.addEventListener("keydown",w,!0),window.addEventListener("resize",v),window.addEventListener("location-changed",v),window.addEventListener("hashchange",v),window.addEventListener("scroll",S,{passive:!0,capture:!0}),v}function Pt(i){if(!i)return()=>{};let e=()=>{let r=i.scrollLeft>4,a=i.scrollLeft+i.clientWidth<i.scrollWidth-4;i.classList.toggle("has-more-left",r),i.classList.toggle("has-more-right",a)};i.addEventListener("scroll",e,{passive:!0});let t=null;typeof ResizeObserver=="function"&&(t=new ResizeObserver(e),t.observe(i));let n=window.requestAnimationFrame(e);return()=>{window.cancelAnimationFrame(n),i.removeEventListener("scroll",e),t&&(t.disconnect(),t=null)}}var Ol=new Set(["by_area","recent","enabled","disabled"]),_r={en:{"card.name":"MJ Automations card","card.description":"Filterable automations directory with area grouping, active running count, and last-run times.","filter.recent":"Recent","filter.by_area":"By area","filter.running":"Running","filter.disabled":"Off","group.house_and_system":"House & system","group.other_areas":"Other areas","status.running":"Running","status.running_multi":"{count} running","time.just_now":"Just now","time.minutes_ago":"{count}m ago","time.hours_ago":"{count}h ago","time.days_ago":"{count}d ago","time.never":"Never triggered","state.off":"Off","toast.turned_on":"Enabled: {name}","toast.turned_off":"Disabled: {name}","empty.none":"No automations match this filter","empty.none_running":"No automations are currently running","search.placeholder":"Search automations...","search.toggle":"Search automations","search.clear":"Clear search","editor.show_filters":"Show filters"},da:{"card.name":"MJ Automatiseringskort","card.description":"Filtrerbar automatiseringsoversigt med rumopdeling, aktivt k\xF8rende t\xE6ller og seneste k\xF8rsel.","filter.recent":"Seneste","filter.by_area":"Efter rum","filter.running":"K\xF8rer","filter.disabled":"Sl\xE5et fra","group.house_and_system":"Hus & system","group.other_areas":"\xD8vrige omr\xE5der","status.running":"K\xF8rer","status.running_multi":"{count} k\xF8rer","time.just_now":"Lige nu","time.minutes_ago":"{count} min. siden","time.hours_ago":"{count} t. siden","time.days_ago":"{count} d. siden","time.never":"Aldrig k\xF8rt","state.off":"Sl\xE5et fra","toast.turned_on":"Sl\xE5et til: {name}","toast.turned_off":"Sl\xE5et fra: {name}","empty.none":"Ingen automatiseringer matcher dette filter","empty.none_running":"Ingen automatiseringer k\xF8rer aktivt lige nu","search.placeholder":"S\xF8g i automatiseringer...","search.toggle":"S\xF8g i automatiseringer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis filtre"}},no="mj_automations_filter_v3";function jl(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function br(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function De(i,e="en",t={}){let r=(_r[e]||_r.en)[i]??_r.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Ye(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Hl(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Fl(i,e){if(!i)return De("time.never",e);let t=new Date(i),n=t.getTime();if(Number.isNaN(n))return De("time.never",e);let r=String(t.getHours()).padStart(2,"0"),a=String(t.getMinutes()).padStart(2,"0"),o=`${r}:${a}`,s=Math.max(0,Math.floor((Date.now()-n)/1e3));if(s<60)return`${o} \xB7 ${De("time.just_now",e)}`;let l=Math.floor(s/60);if(l<60)return`${o} \xB7 ${De("time.minutes_ago",e,{count:l})}`;let c=Math.floor(l/60);if(c<24)return`${o} \xB7 ${De("time.hours_ago",e,{count:c})}`;let d=String(t.getDate()).padStart(2,"0"),u=String(t.getMonth()+1).padStart(2,"0"),h=Math.floor(c/24);return`${d}.${u} ${o} \xB7 ${De("time.days_ago",e,{count:h})}`}var yr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter=ei(no,Ol,"by_area"),this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._clockTimer=null,this._stripOverflowCleanup=null}connectedCallback(){this._clockTimer===null&&(this._clockTimer=window.setInterval(()=>{this._hass&&this.isConnected&&!document.hidden&&this._renderResultsOnly()},3e4))}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clockTimer!==null&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}_writeStorage(e,t){ki(e,t)}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return De(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0}}setConfig(e){this._config={show_filters:!0,excluded_entities:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectAutomations(){let e=this._hass;if(!e?.states)return[];let t=new Set(this._config.excluded_entities||[]),n=new Map;Object.values(e.areas||{}).forEach((o,s)=>{o?.area_id&&n.set(o.area_id,s)});let r=new Map;Object.values(e.floors||{}).forEach((o,s)=>{o?.floor_id&&r.set(o.floor_id,s)});let a=[];for(let[o,s]of Object.entries(e.states)){if(!o.startsWith("automation.")||t.has(o))continue;let l=e.entities?.[o];if(l&&(l.hidden===!0||l.hidden_by!=null||l.disabled_by!=null))continue;let c=l?.area_id||null,d=c?e.areas?.[c]:null,u=d?.name||"",h=d?.floor_id&&r.has(d.floor_id)?r.get(d.floor_id):999,p=c&&n.has(c)?n.get(c):999,g=s.attributes?.friendly_name||o,m=g;if(u&&g.toLowerCase().startsWith(u.toLowerCase())){let v=g.slice(u.length).replace(/^[\s\-–:]+/,"").trim();v&&(m=v.charAt(0).toUpperCase()+v.slice(1))}let f=s.state==="on",b=Math.max(0,Number(s.attributes?.current||0)),_=s.attributes?.last_triggered||null,y=_&&new Date(_).getTime()||0;a.push({entityId:o,name:g,shortName:m,areaId:c,areaName:u,floorRank:h,areaRank:p,icon:s.attributes?.icon||"mdi:robot-outline",isOn:f,runningCount:b,lastTriggeredRaw:_,lastTriggeredMs:y})}return a}_computeSignature(){let e=br(this._config,this._hass),n=this._collectAutomations().map(r=>`${r.entityId}:${r.isOn?1:0}:${r.runningCount}:${r.lastTriggeredMs}`).sort().join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=n?e.filter(l=>l.name.toLowerCase().includes(n)||l.areaName.toLowerCase().includes(n)):e,a=r.filter(l=>l.runningCount>0),o=(l,c)=>{let d=c?l.shortName:l.name,u=Fl(l.lastTriggeredRaw,t),h=[];!c&&l.areaName&&h.push(l.areaName),l.isOn||h.push(De("state.off",t)),h.push(u);let p=l.runningCount>0?`<span class="running-badge">${Ye(l.runningCount>1?De("status.running_multi",t,{count:l.runningCount}):De("status.running",t))}</span>`:"";return`
        <div class="auto-row ${l.isOn?"is-on":"is-off"} ${l.runningCount>0?"is-running":""}" data-entity-id="${Ye(l.entityId)}">
          <span class="auto-icon">
            <ha-icon icon="${Ye(l.runningCount>0?"mdi:play-circle-outline":l.icon)}"></ha-icon>
          </span>
          <div class="auto-info">
            <div class="auto-title-line">
              <span class="auto-name">${Ye(d)}</span>
              ${p}
            </div>
            <span class="auto-meta">${Ye(h.join(" \xB7 "))}</span>
          </div>
          <button
            type="button"
            class="toggle-pill ${l.isOn?"on":"off"}"
            data-toggle-id="${Ye(l.entityId)}"
            aria-pressed="${l.isOn?"true":"false"}"
            aria-label="${Ye(l.name)}"
          >
            <span class="toggle-knob"></span>
          </button>
        </div>
      `};if(this._activeFilter==="by_area"){if(r.length===0)return`<div class="empty-state">${Ye(De("empty.none",t))}</div>`;let l=[...r].sort((u,h)=>u.floorRank-h.floorRank||u.areaRank-h.areaRank||h.runningCount-u.runningCount||u.shortName.localeCompare(h.shortName)),c=new Map,d=!1;for(let u of l){let h=u.areaId?this._hass?.areas?.[u.areaId]:null,p=h?.floor_id?this._hass?.floors?.[h.floor_id]:null;p&&(d=!0);let g=p?.floor_id||(u.areaId?"__other_floor__":"__house_floor__");c.has(g)||c.set(g,{floorId:p?.floor_id||null,isHouseBucket:!u.areaId,floorTitle:p?p.name:u.areaId?De("group.other_areas",t):De("group.house_and_system",t),floorIcon:p?jl(p):u.areaId?"mdi:home-group":"mdi:robot-outline",areas:new Map});let m=c.get(g),f=u.areaId||"__house__";if(!m.areas.has(f)){let b=h?.icon||"mdi:home-outline";m.areas.set(f,{title:u.areaName||De("group.house_and_system",t),icon:u.areaId?b:"mdi:home-group",isHouse:!u.areaId,items:[]})}m.areas.get(f).items.push(u)}return Array.from(c.values()).map(u=>{let h=d?`<div class="floor-heading"><ha-icon icon="${Ye(u.floorIcon)}"></ha-icon><span>${Ye(u.floorTitle)}</span></div>`:"",p=Array.from(u.areas.values()).map(g=>`
                <div class="area-group">
                  ${!(d&&u.isHouseBucket&&g.isHouse)?`<div class="group-heading"><ha-icon icon="${Ye(g.icon)}"></ha-icon><span>${Ye(g.title)}</span></div>`:""}
                  <div class="auto-grid">
                    ${g.items.map(f=>o(f,!0)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${h}${p}</div>`}).join("")}let s=r;if(this._activeFilter==="running"?s=a.sort((l,c)=>c.runningCount-l.runningCount||c.lastTriggeredMs-l.lastTriggeredMs):this._activeFilter==="disabled"?s=r.filter(l=>!l.isOn).sort((l,c)=>l.name.localeCompare(c.name)):s=[...r].sort((l,c)=>c.runningCount-l.runningCount||c.lastTriggeredMs-l.lastTriggeredMs||l.name.localeCompare(c.name)),s.length===0){let l=this._activeFilter==="running"?"empty.none_running":"empty.none";return`<div class="empty-state">${Ye(De(l,t))}</div>`}return`<div class="auto-grid">${s.map(l=>o(l,!1)).join("")}</div>`}_bindResultEvents(e){this.shadowRoot&&(this.shadowRoot.querySelectorAll(".toggle-pill").forEach(t=>{t.addEventListener("click",n=>{if(n.stopPropagation(),!this._hass)return;let r=t.getAttribute("data-toggle-id"),a=this._hass.states?.[r];if(!r||!a)return;let o=a.state==="on",s=a.attributes?.friendly_name||r;Hl("light"),this._hass.callService("automation",o?"turn_off":"turn_on",{entity_id:r}),this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:De(o?"toast.turned_off":"toast.turned_on",e,{name:s}),duration:3e3},bubbles:!0,composed:!0}))})}),this.shadowRoot.querySelectorAll(".auto-row").forEach(t=>{t.addEventListener("click",()=>{let n=t.getAttribute("data-entity-id");n&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:n},bubbles:!0,composed:!0}))})}))}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=br(this._config,this._hass),n=this._collectAutomations();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents(t)}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=br(this._config,this._hass),s=this._collectAutomations(),l=s.reduce((f,b)=>f+b.runningCount,0),c=s.filter(f=>!f.isOn).length,d=this._buildResultsHtml(s,o),u=[{key:"by_area",label:De("filter.by_area",o),count:s.length,tone:""},{key:"recent",label:De("filter.recent",o),count:s.length,tone:""},{key:"running",label:De("filter.running",o),count:l,tone:l>0?"running-active":""},{key:"disabled",label:De("filter.disabled",o),count:c,tone:""}];this.shadowRoot.innerHTML=`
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
                          <span>${Ye(f.label)}</span>
                          <span class="chip-count">${f.count}</span>
                        </button>
                      `).join("")}
                </div>
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                  id="toggle-search"
                  aria-label="${Ye(De("search.toggle",o))}"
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
                        value="${Ye(this._searchQuery)}"
                        placeholder="${Ye(De("search.placeholder",o))}"
                      />
                      <button type="button" class="search-clear" id="clear-search" aria-label="${Ye(De("search.clear",o))}">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `:""}
            `:""}
        <div class="results-container">${d}</div>
      </div>
    `,this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let h=this.shadowRoot.querySelector(".filter-strip");h&&(e>0&&(h.scrollLeft=e),this._stripOverflowCleanup=Pt(h),e>0&&window.requestAnimationFrame(()=>{h.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-filter")||"recent";this._activeFilter=b,this._writeStorage(no,b),this._lastRenderSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-search");p&&p.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let g=this.shadowRoot.getElementById("search-input");if(g){if(n&&(g.focus(),r!==null&&a!==null))try{g.setSelectionRange(r,a)}catch{}g.addEventListener("input",()=>{this._searchQuery=g.value||"",this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}),g.addEventListener("keydown",f=>{f.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let m=this.shadowRoot.getElementById("clear-search");m&&m.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let f=this.shadowRoot.getElementById("search-input");f&&(f.value="",f.focus()),this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents(o)}};customElements.get("mj-automations-card")||customElements.define("mj-automations-card",yr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-automations-card")||window.customCards.push({type:"mj-automations-card",name:"MJ Automations card",description:"Native filterable automations directory with area grouping, active running counter, and last-run times.",preview:!0});var ro="mj_batteries_card_filter",ao="mj_batteries_card_sort",Bl=new Set(["all","low","medium","good"]),zl=new Set(["lowest","area"]),vr={en:{"card.name":"MJ Batteries card","card.description":"Visual battery monitor with health filters, level bars, and lowest-first sorting.","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter bar","filter.all":"All","filter.low":"Low","filter.medium":"Medium","filter.healthy":"Healthy","sort.lowest":"Lowest first","sort.area":"By area","search.toggle":"Search batteries","search.placeholder":"Filter by device or area...","search.clear":"Clear search","state.low":"Low","state.ok":"OK","group.other_areas":"House & system","empty.no_batteries":"No matching batteries found."},da:{"card.name":"MJ Batterikort","card.description":"Visuel batterioversigt med statusfiltre, niveau-bj\xE6lker og laveste-f\xF8rst sortering.","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterlinje","filter.all":"Alle","filter.low":"Lavt","filter.medium":"Mellem","filter.healthy":"OK","sort.lowest":"Laveste f\xF8rst","sort.area":"Efter rum","search.toggle":"S\xF8g i batterier","search.placeholder":"Filtrer efter enhed eller rum...","search.clear":"Ryd s\xF8gning","state.low":"Lavt","state.ok":"OK","group.other_areas":"Hus & system","empty.no_batteries":"Ingen matchende batterier fundet."}};function Vl(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function ql(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Rt(i,e="en"){return(vr[e]||vr.en)[i]??vr.en[i]??i}function Dt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ul(i,e){let t=String(i||"").trim();if(!t)return"";if(e){let r=e.trim().toLowerCase();if(t.toLowerCase().startsWith(r)&&t.length>r.length){let o=t.slice(r.length).replace(/^[\s\-–—·:]+/,"").trim();o&&(t=o.charAt(0).toUpperCase()+o.slice(1))}}return t.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||t}function Wl(i,e){return e?"mdi:battery-alert":i===null?"mdi:battery-check":i<=10?"mdi:battery-alert":i<=20?"mdi:battery-20":i<=30?"mdi:battery-30":i<=40?"mdi:battery-40":i<=50?"mdi:battery-50":i<=60?"mdi:battery-60":i<=70?"mdi:battery-70":i<=80?"mdi:battery-80":i<=90?"mdi:battery-90":"mdi:battery"}var wr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._activeFilter=ei(ro,Bl,"all"),this._sortMode=ei(ao,zl,"lowest"),this._searchOpen=!1,this._searchQuery="",this._lastSignature="",this._shellMounted=!1,this._stripResizeObserver=null}connectedCallback(){if(this._shellMounted&&!this._stripResizeObserver){let e=this.shadowRoot?.getElementById("batt-filter-strip");e&&typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(e))}this._hass&&this._render()}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._stripResizeObserver&&(this._stripResizeObserver.disconnect(),this._stripResizeObserver=null)}_writeStorage(e,t){ki(e,t)}static getConfigForm(){return{schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Rt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{low_battery_threshold:20,show_filters:!0}}setConfig(e){this._config={low_battery_threshold:20,show_filters:!0,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastSignature){this._render();return}this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&this._hass&&this._render()},350))}}_collectBatteries(){let e=this._hass;if(!e?.states)return[];let t=Number(this._config.low_battery_threshold??20),n=new Set(this._config.excluded_entities||[]),r=new Set(this._config.excluded_areas||[]),a=new Set(this._config.excluded_labels||[]),o=e.entities||{},s=e.devices||{},l=e.areas||{},c=e.floors||{},d=new Map(Object.values(c).map((p,g)=>[p.floor_id,g])),u=new Map(Object.values(l).map((p,g)=>[p.area_id,g])),h=[];for(let[p,g]of Object.entries(e.states)){let m=p.startsWith("sensor."),f=p.startsWith("binary_sensor.");if(!m&&!f||g?.attributes?.device_class!=="battery"||n.has(p)||!g||g.state==="unknown"||g.state==="unavailable")continue;let b=o[p];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let _=[],y=b?.device_id||null,v=new Set;for(;y&&!v.has(y)&&_.length<6;){v.add(y);let F=s[y];if(!F)break;_.push(F),y=F.parent_device_id||null}let w=_[0]||null,S=_[_.length-1]||w;if(_.some(F=>F.disabled_by!=null))continue;let T=[...Array.isArray(b?.labels)?b.labels:[],..._.flatMap(F=>Array.isArray(F.labels)?F.labels:[])];if(T.some(F=>a.has(F))||T.some(F=>String(F).toLowerCase().includes("vehicle")))continue;let x=_.find(F=>F.area_id)?.area_id||"",M=b?.area_id||x;if(M&&r.has(M))continue;let k=M?l[M]:null,E=k?.name||"",L=k?.floor_id&&d.has(k.floor_id)?d.get(k.floor_id):999,$=M&&u.has(M)?u.get(M):999,N=S?.name_by_user||S?.name||w?.name_by_user||w?.name||"",I=g.attributes?.friendly_name||p,P=Ul(N||I,E),D=null,R=!1,V="healthy",X=100,Q=100;if(m){let F=Number(g.state);if(Number.isNaN(F))continue;D=Math.max(0,Math.min(100,Math.round(F))),X=D,Q=D,D<=t?V="low":D<=Math.max(t+20,40)?V="medium":V="healthy"}else R=g.state==="on",V=R?"low":"healthy",X=R?0:101,Q=R?10:100;h.push({entityId:p,name:P,friendlyName:I,areaId:M,areaName:E,floorRank:L,areaRank:$,numericLevel:D,isBinaryLow:R,bucket:V,sortValue:X,barPercent:Q,icon:Wl(D,R)})}return h}_renderBatteryCardHtml(e,t){let n=e.numericLevel!==null?`${e.numericLevel}%`:Rt(e.isBinaryLow?"state.low":"state.ok",t);return`
      <button type="button" class="batt-card bucket-${e.bucket}" data-entity-id="${Dt(e.entityId)}">
        <div class="batt-top">
          <span class="batt-icon">
            <ha-icon icon="${Dt(e.icon)}"></ha-icon>
          </span>
          <div class="batt-meta">
            <span class="batt-name">${Dt(e.name)}</span>
            ${e.areaName?`<span class="batt-area">${Dt(e.areaName)}</span>`:""}
          </div>
          <span class="batt-pct">${Dt(n)}</span>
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
    `;let t=this.shadowRoot.getElementById("batt-filter-strip");t&&(t.addEventListener("scroll",()=>this._syncStripOverflowFade(),{passive:!0}),typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(t))),this.shadowRoot.querySelectorAll(".filter-chip").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-filter")||"all";a!==this._activeFilter&&(this._activeFilter=a,this._writeStorage(ro,a),this._lastSignature="",this._render())})}),this.shadowRoot.getElementById("batt-sort-btn")?.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"lowest":"area",this._writeStorage(ao,this._sortMode),this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-search-toggle")?.addEventListener("click",()=>{this._searchOpen=!this._searchOpen;let r=this.shadowRoot.getElementById("batt-search-input");!this._searchOpen&&this._searchQuery&&(this._searchQuery="",r&&(r.value="")),this._lastSignature="",this._render(),this._searchOpen&&r&&r.focus()});let n=this.shadowRoot.getElementById("batt-search-input");n&&(n.addEventListener("input",()=>{this._searchQuery=n.value,this._lastSignature="",this._render()}),n.addEventListener("keydown",r=>{r.key==="Escape"&&(this._searchQuery="",n.value="",this._searchOpen=!1,this._lastSignature="",this._render())})),this.shadowRoot.getElementById("batt-search-clear")?.addEventListener("click",()=>{let r=this.shadowRoot.getElementById("batt-search-input");this._searchQuery?(this._searchQuery="",r&&(r.value="",r.focus())):this._searchOpen=!1,this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-results")?.addEventListener("click",r=>{let o=r.target?.closest?.(".batt-card")?.getAttribute("data-entity-id");o&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:o},bubbles:!0,composed:!0}))})}_render(){if(!this.shadowRoot||!this._hass)return;this._ensureShell();let e=ql(this._config,this._hass),t=this._collectBatteries(),n=[e,this._config.show_filters!==!1?1:0,this._activeFilter,this._sortMode,this._searchOpen?1:0,this._searchQuery,t.map(h=>`${h.entityId}:${h.sortValue}:${h.bucket}`).join("|")].join("#");if(n===this._lastSignature)return;this._lastSignature=n;let r={all:t.length,low:t.filter(h=>h.bucket==="low").length,medium:t.filter(h=>h.bucket==="medium").length,healthy:t.filter(h=>h.bucket==="healthy").length},a=this._config.show_filters!==!1,o=this.shadowRoot.getElementById("batt-toolbar");if(o&&(o.hidden=!a),a){this.shadowRoot.querySelectorAll(".filter-chip").forEach(m=>{let f=m.getAttribute("data-filter")||"all";m.classList.toggle("active",this._activeFilter===f);let b=m.querySelector(".chip-label"),_=m.querySelector(".chip-count");b&&(b.textContent=Rt(`filter.${f}`,e)),_&&(_.textContent=String(r[f]??0))});let h=this.shadowRoot.getElementById("batt-sort-icon"),p=this.shadowRoot.getElementById("batt-sort-label");h&&h.setAttribute("icon",this._sortMode==="area"?"mdi:floor-plan":"mdi:sort-ascending"),p&&(p.textContent=Rt(this._sortMode==="area"?"sort.area":"sort.lowest",e));let g=this.shadowRoot.getElementById("batt-search-toggle");g&&(g.classList.toggle("active",!!(this._searchOpen||this._searchQuery)),g.setAttribute("aria-label",Rt("search.toggle",e)))}let s=this.shadowRoot.getElementById("batt-search-bar");if(s){s.hidden=!(a&&this._searchOpen);let h=this.shadowRoot.getElementById("batt-search-input");h&&(h.setAttribute("placeholder",Rt("search.placeholder",e)),h.value!==this._searchQuery&&(h.value=this._searchQuery));let p=this.shadowRoot.getElementById("batt-search-clear");p&&p.setAttribute("aria-label",Rt("search.clear",e))}let l=this._searchQuery.trim().toLowerCase(),c=t.filter(h=>this._activeFilter!=="all"&&h.bucket!==this._activeFilter?!1:l?h.name.toLowerCase().includes(l)||h.areaName.toLowerCase().includes(l)||h.friendlyName.toLowerCase().includes(l):!0),d="";if(c.length===0)d=`<div class="empty-state">${Dt(Rt("empty.no_batteries",e))}</div>`;else if(this._sortMode==="area"){let h=[...c].sort((m,f)=>m.floorRank-f.floorRank||m.areaRank-f.areaRank||m.sortValue-f.sortValue||m.name.localeCompare(f.name)),p=new Map,g=!1;for(let m of h){let f=m.areaId?this._hass?.areas?.[m.areaId]:null,b=f?.floor_id?this._hass?.floors?.[f.floor_id]:null;b&&(g=!0);let _=b?.floor_id||"__other_floor__";p.has(_)||p.set(_,{floorId:b?.floor_id||null,floorTitle:b?.name||Rt("group.other_areas",e),floorIcon:b?Vl(b):"mdi:home-group",areas:new Map});let y=p.get(_),v=m.areaId||"__other__";if(!y.areas.has(v)){let w=f?.icon||"mdi:home-outline";y.areas.set(v,{title:m.areaName||Rt("group.other_areas",e),icon:m.areaId?w:"mdi:home-group",isUnassigned:!m.areaId,items:[]})}y.areas.get(v).items.push(m)}d=Array.from(p.values()).map(m=>{let f=g?`<div class="floor-heading"><ha-icon icon="${Dt(m.floorIcon)}"></ha-icon><span>${Dt(m.floorTitle)}</span></div>`:"",b=Array.from(m.areas.values()).map(_=>`
                <div class="area-group">
                  ${!(g&&!m.floorId&&_.isUnassigned&&m.areas.size===1)?`<div class="group-heading"><ha-icon icon="${Dt(_.icon)}"></ha-icon><span>${Dt(_.title)}</span></div>`:""}
                  <div class="batt-grid">
                    ${_.items.map(v=>this._renderBatteryCardHtml(v,e)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${f}${b}</div>`}).join("")}else d=`
        <div class="batt-grid">
          ${[...c].sort((p,g)=>p.sortValue-g.sortValue||p.name.localeCompare(g.name)).map(p=>this._renderBatteryCardHtml(p,e)).join("")}
        </div>
      `;let u=this.shadowRoot.getElementById("batt-results");u&&(u.innerHTML=d),window.requestAnimationFrame(()=>this._syncStripOverflowFade())}getCardSize(){return 6}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-batteries-card")||customElements.define("mj-batteries-card",wr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-batteries-card")||window.customCards.push({type:"mj-batteries-card",name:"MJ Batteries card",description:"Visual battery monitor with health filters, level bars, and lowest-first sorting.",preview:!1});var xr={en:{"card.name":"MJ Cover card","card.description":"Native tile-style cover card with stateless (RTS) and My position support.","action.open":"Open","action.my":"My","action.stop":"Stop","action.close":"Close","state.open":"Open","state.closed":"Closed","state.opening":"Opening","state.closing":"Closing","state.unavailable":"Unavailable","state.unknown":"Unknown","editor.entity":"Cover entity","editor.name":"Name (optional)","editor.my_position_entity":"Favorite position button (optional)"},da:{"card.name":"MJ Gardinkort","card.description":"Gardinkort i native tile-stil med underst\xF8ttelse for RTS og favoritposition.","action.open":"Op","action.my":"My","action.stop":"Stop","action.close":"Ned","state.open":"\xC5ben","state.closed":"Lukket","state.opening":"\xC5bner","state.closing":"Lukker","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","editor.entity":"Gardin-entitet","editor.name":"Navn (valgfrit)","editor.my_position_entity":"Favoritposition-knap (valgfrit)"}};function Kl(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ei(i,e="en"){return(xr[e]||xr.en)[i]??xr.en[i]??i}function Ti(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Gl(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}var Sr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature=""}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"cover"}}},{name:"name",selector:{text:{}}},{name:"my_position_entity",selector:{entity:{domain:"button"}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ei(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("cover."))||"",name:"",my_position_entity:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-cover-card");this._config={name:"",my_position_entity:"",...e},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let t=this._collectSnapshot(),n=this._computeSignature(t);n!==this._lastRenderSignature&&(this._lastRenderSignature=n,this._render(t))}getCardSize(){return 2}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=Kl(t,e),r=e?.states?.[t.entity]||null,a=r?.attributes||{},o=a.assumed_state===!0,l=!!(Number(a.supported_features||0)&8),c=!!(t.my_position_entity&&e?.states?.[t.my_position_entity]&&e?.entities?.[t.my_position_entity]?.hidden_by==null&&e?.entities?.[t.my_position_entity]?.disabled_by==null),d=t.name||a.friendly_name||t.entity,u=a.icon||(!o&&r?.state==="open"?"mdi:blinds-open":"mdi:blinds"),h="";if(!o&&r){let g=`state.${r.state}`,m=Ei(g,n),f=a.current_position;f!=null&&!Number.isNaN(Number(f))?h=`${m} \xB7 ${Math.round(Number(f))}%`:h=m}let p=!o&&r?.state==="open";return{language:n,displayName:d,icon:u,subtitle:h,isAssumedState:o,isVisuallyOpen:p,supportsStop:l,hasMyButton:c}}_computeSignature(e=null){let t=e||this._collectSnapshot();return`${t.language}|${t.displayName}|${t.icon}|${t.subtitle}|${t.isAssumedState}|${t.isVisuallyOpen}|${t.supportsStop}|${t.hasMyButton}`}_render(e=null){if(!this.shadowRoot)return;let t=e||this._collectSnapshot(),n=[{action:"open",icon:"mdi:arrow-up",label:Ei("action.open",t.language)}];t.hasMyButton&&n.push({action:"my",icon:"mdi:star-outline",label:Ei("action.my",t.language)}),t.supportsStop&&n.push({action:"stop",icon:"mdi:stop",label:Ei("action.stop",t.language)}),n.push({action:"close",icon:"mdi:arrow-down",label:Ei("action.close",t.language)});let r=t.isVisuallyOpen?"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)":"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",a=t.isVisuallyOpen?"var(--info-color, #03a9f4)":"var(--primary-text-color)";this.shadowRoot.innerHTML=`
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
            <ha-icon icon="${Ti(t.icon)}"></ha-icon>
          </span>
          <div class="text-col">
            <span class="cover-name">${Ti(t.displayName)}</span>
            ${t.subtitle?`<span class="cover-state">${Ti(t.subtitle)}</span>`:""}
          </div>
        </div>
        <div class="controls-bar" style="--cover-control-count: ${n.length};">
          ${n.map(s=>`
                <button type="button" class="ctrl-btn" data-cover-action="${s.action}" aria-label="${Ti(s.label)}" title="${Ti(s.label)}">
                  <ha-icon icon="${s.icon}"></ha-icon>
                  <span class="ctrl-label">${Ti(s.label)}</span>
                </button>
              `).join("")}
        </div>
      </ha-card>
    `;let o=this.shadowRoot.getElementById("cover-header");if(o){let s=()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))};o.addEventListener("click",s),o.addEventListener("keydown",l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),s())})}this.shadowRoot.querySelectorAll(".ctrl-btn").forEach(s=>{s.addEventListener("click",l=>{if(l.stopPropagation(),!this._hass)return;let c=s.getAttribute("data-cover-action");Gl("light"),c==="open"?this._hass.callService("cover","open_cover",{entity_id:this._config.entity}):c==="close"?this._hass.callService("cover","close_cover",{entity_id:this._config.entity}):c==="stop"?this._hass.callService("cover","stop_cover",{entity_id:this._config.entity}):c==="my"&&this._config.my_position_entity&&this._hass.callService("button","press",{entity_id:this._config.my_position_entity})})})}};customElements.get("mj-cover-card")||customElements.define("mj-cover-card",Sr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-cover-card")||window.customCards.push({type:"mj-cover-card",name:"MJ Cover card",description:"Native tile-style cover card with stateless (RTS) and optional My position button support.",preview:!0});var Vi=new Set(["danish_energy_prices","energidataservice","nordpool","tibber","stromligning","epex_spot","entsoe","frank_energie","amber_electric"]),Yl=new Set(["low","medium","high","extreme"]);function so(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function oo(i,e){if(!e)return null;let t=so(i,e);return t.length>0?t[t.length-1].id:e}function lo(i,e,t={},n=!1){if(!e||!i?.states?.[e])return!1;let r=new Set(t?.exclusions?.entities||t?.excluded_entities||[]),a=new Set(t?.exclusions?.devices||t?.excluded_devices||[]),o=new Set(t?.exclusions?.labels||t?.excluded_labels||[]);if(r.has(e))return!1;let s=i.entities?.[e];if(s&&(s.hidden===!0||s.hidden_by!=null||s.disabled_by!=null||!n&&(s.entity_category==="diagnostic"||s.entity_category==="config")))return!1;let l=so(i,s?.device_id);return!(l.some(c=>c.disabled_by!=null)||l.some(c=>a.has(c.id))||o.size>0&&[...Array.isArray(s?.labels)?s.labels:[],...l.flatMap(d=>Array.isArray(d.labels)?d.labels:[])].some(d=>o.has(d)))}function Ai(i){if(!Array.isArray(i)||i.length===0)return!1;let e=i.find(r=>r&&typeof r=="object");if(!e)return!1;let t=e.hour!==void 0||e.start!==void 0||e.startsAt!==void 0||e.starts_at!==void 0||e.start_time!==void 0||e.time!==void 0,n=e.price!==void 0||e.value!==void 0||e.total!==void 0||e.price_per_kwh!==void 0;return t&&n}function co(i){return!Array.isArray(i)||i.length<12?!1:i.slice(0,6).every(e=>{let t=Number(e);return e!==null&&e!==""&&!Number.isNaN(t)&&Number.isFinite(t)})}function kr(i){let e=i?.attributes;if(!e||typeof e!="object")return!1;if(Ai(e.raw_today)||co(e.today)||Ai(e.prices)||Ai(e.data))return!0;if(Array.isArray(e.raw_today)||Array.isArray(e.today)){let t=String(e.unit_of_measurement||"").toLowerCase();return t.includes("/kwh")||t.includes("/mwh")}return!1}function Xl(i,e){if(!e.startsWith("sensor."))return 0;let t=i?.states?.[e];if(!t)return 0;let n=t.attributes||{},r=i.entities?.[e],a=String(r?.platform||"").toLowerCase(),o=String(r?.translation_key||"").toLowerCase(),s=e.toLowerCase(),l=String(n.unit_of_measurement||"").toLowerCase();if(String(n.device_class||"").toLowerCase()==="enum")return 0;let d=`${o} ${s}`;if(/(lowest|highest|remaining_min|today_min|today_max|tomorrow_min|tomorrow_max|cheapest_window|best_window|price_level|average_price|mean_price|tomorrow_)/.test(d))return 0;let u=0;Ai(n.raw_today)?u+=55:co(n.today)?u+=45:Ai(n.prices)||Ai(n.data)?u+=40:(Array.isArray(n.raw_today)||Array.isArray(n.today))&&(Vi.has(a)||l.includes("/kwh")||l.includes("/mwh"))&&(u+=25),Vi.has(a)&&(u+=30),(l.includes("/kwh")||l.includes("/mwh"))&&(u+=15),/(current_price|electricity_price|energy_price|spot_price|elpris|energi_data_service|nordpool|stromligning|tibber|epex)/.test(d)&&(u+=15);let h=Number(t.state);return t.state!=="unavailable"&&t.state!=="unknown"&&t.state!==""&&!Number.isNaN(h)&&Number.isFinite(h)&&(u+=10),r?.device_id&&(u+=5),u}function Er(i,e,t={}){let n={deviceId:null,priceLevelEntity:null,todayLowestEntity:null,todayHighestEntity:null,remainingLowestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null}};if(!i?.states||!i?.entities||!e)return n;let a=i.entities[e]?.device_id||null;if(!a)return n;let o=oo(i,a),s={...n,deviceId:a,thresholds:{low:null,medium:null,high:null}};for(let[l,c]of Object.entries(i.entities)){if(l===e||!c?.device_id||!(c.device_id===a||oo(i,c.device_id)===o))continue;let u=l.startsWith("number.")||l.startsWith("input_number.");if(!lo(i,l,t,u))continue;let h=i.states[l],p=h?.attributes||{},g=String(h?.state||"").toLowerCase(),m=String(p.device_class||"").toLowerCase(),f=String(c.translation_key||"").toLowerCase(),b=l.toLowerCase(),_=String(p.friendly_name||"").toLowerCase(),y=`${f} ${b} ${_}`;if(u){if(!(/(threshold|limit|grænse|tærskel|price|pris)/.test(y)||String(p.unit_of_measurement||"").toLowerCase().includes("/kwh")))continue;!s.thresholds.low&&/(^|[^a-z])(low|cheap|lav|billig)([^a-z]|$)/.test(y)?s.thresholds.low=l:!s.thresholds.medium&&/(^|[^a-z])(medium|mid|normal|mellem)([^a-z]|$)/.test(y)?s.thresholds.medium=l:!s.thresholds.high&&/(^|[^a-z])(high|expensive|høj|dyr)([^a-z]|$)/.test(y)&&(s.thresholds.high=l);continue}if(l.startsWith("binary_sensor.")){(p.is_active_now!==void 0||p.duration_hours!==void 0||/(in_cheapest_window|cheapest_window|best_window|billigste_vindue)/.test(y))&&!s.inCheapestWindowEntity&&(s.inCheapestWindowEntity=l);continue}if(!l.startsWith("sensor."))continue;if(!s.priceLevelEntity&&(m==="enum"&&/(price_level|level|niveau|tier)/.test(y)||p.low_threshold!==void 0&&p.high_threshold!==void 0||m==="enum"&&Yl.has(g))){s.priceLevelEntity=l;continue}if(!s.cheapestWindowEntity&&(p.average_price!==void 0&&p.duration_hours!==void 0||/(cheapest_window|best_window|billigste_vindue)/.test(y))){s.cheapestWindowEntity=l;continue}let S=/(remaining|rest|tilbage)/.test(y),T=/(tomorrow|i_morgen|imorgen)/.test(y),x=/(today|i_dag|idag)/.test(y),M=/(?:^|[\s_-])(lowest|min|lavest|billigst)(?:$|[\s_-])/.test(y),k=/(?:^|[\s_-])(highest|max|højest|dyrest)(?:$|[\s_-])/.test(y);S&&M&&!T&&!s.remainingLowestEntity?s.remainingLowestEntity=l:T&&M&&!s.tomorrowLowestEntity?s.tomorrowLowestEntity=l:T&&k&&!s.tomorrowHighestEntity?s.tomorrowHighestEntity=l:x&&M&&!S&&!T&&!s.todayLowestEntity?s.todayLowestEntity=l:x&&k&&!T&&!s.todayHighestEntity&&(s.todayHighestEntity=l)}return s}function ti(i,e,t){return e&&i?.states?.[e]?e:t&&i?.states?.[t]?t:null}function Ot(i,e={}){let t=e?.energy||{},n=Array.isArray(t.related_entities)?t.related_entities.filter(y=>!!(y&&i?.states?.[y])):[];if(!i?.states)return{priceEntity:null,deviceId:null,hasPriceSeries:!1,priceLevelEntity:null,remainingLowestEntity:null,todayLowestEntity:null,todayHighestEntity:null,tomorrowLowestEntity:null,tomorrowHighestEntity:null,cheapestWindowEntity:null,inCheapestWindowEntity:null,thresholds:{low:null,medium:null,high:null},thresholdItems:[],relatedEntities:n};let r=null;if(t.price_entity&&i.states[t.price_entity])r=t.price_entity;else{let y=0,v=null;for(let w of Object.keys(i.states)){if(!w.startsWith("sensor.")||!lo(i,w,e,!1))continue;let S=Xl(i,w);(S>y||S===y&&S>0&&v&&w.localeCompare(v)<0)&&(y=S,v=w)}y>=35&&(r=v)}let a=Er(i,r,e),o=r?i.states[r]:null,s=kr(o),l=ti(i,t.price_level_entity,a.priceLevelEntity),c=ti(i,t.remaining_lowest_entity,a.remainingLowestEntity),d=ti(i,t.today_lowest_entity,a.todayLowestEntity),u=ti(i,t.today_highest_entity,a.todayHighestEntity),h=ti(i,t.tomorrow_lowest_entity,a.tomorrowLowestEntity),p=ti(i,t.tomorrow_highest_entity,a.tomorrowHighestEntity),g=ti(i,t.cheapest_window_entity,a.cheapestWindowEntity),m=ti(i,t.in_cheapest_window_entity,a.inCheapestWindowEntity),f=Array.isArray(t.threshold_entities)?t.threshold_entities.filter(y=>{let v=typeof y=="string"?y:y?.entity;return!!(v&&i.states[v])}):[],b=f;b.length===0&&(b=[],a.thresholds.low&&i.states[a.thresholds.low]&&b.push({entity:a.thresholds.low,tier:"low",color:"green"}),a.thresholds.medium&&i.states[a.thresholds.medium]&&b.push({entity:a.thresholds.medium,tier:"medium",color:"amber"}),a.thresholds.high&&i.states[a.thresholds.high]&&b.push({entity:a.thresholds.high,tier:"high",color:"red"}));let _={...a.thresholds};if(f.length>0)for(let y of f)y&&typeof y=="object"&&y.entity&&(y.tier==="low"?_.low=y.entity:y.tier==="medium"?_.medium=y.entity:y.tier==="high"&&(_.high=y.entity));return{priceEntity:r,deviceId:a.deviceId,hasPriceSeries:s,priceLevelEntity:l,remainingLowestEntity:c,todayLowestEntity:d,todayHighestEntity:u,tomorrowLowestEntity:h,tomorrowHighestEntity:p,cheapestWindowEntity:g,inCheapestWindowEntity:m,thresholds:_,thresholdItems:b,relatedEntities:n}}var uo=15,ho="ignore_unavailable",Ql=/(?:^|[\s_.-])(tomorrow|next[\s_-]?day|i[\s_-]?morgen|imorgen|morgendag\w*|morgenens)(?:$|[\s_.-])/i;function Jl(i,e){if(!e||!i)return null;let t=new Set,n=e,r=e,a=0;for(;n&&!t.has(n)&&a<6;){t.add(n);let o=i[n];if(!o)break;r=o.id||n,n=o.parent_device_id||null,a+=1}return r}function _t(i={}){let e=i?.unavailable_min_minutes;if(e==null||e==="")return uo*60*1e3;let t=Number(e);return!Number.isFinite(t)||t<=0?0:Math.round(t*60*1e3)}function bt(i,e,t=Date.now()){if(!e||e<=0)return{isEligible:!0,expiresAtMs:null};let n=i?.last_changed;if(!n)return{isEligible:!0,expiresAtMs:null};let r=Date.parse(n);if(Number.isNaN(r))return{isEligible:!0,expiresAtMs:null};let a=r+e;return t>=a?{isEligible:!0,expiresAtMs:null}:{isEligible:!1,expiresAtMs:a}}function yt(i,e=null){let t=i?.vehicles||{},n=Array.isArray(t.items)?t.items:[],r=new Set,a=new Set,o=new Set;if(e?.vehicleDeviceIdSet)for(let p of e.vehicleDeviceIdSet)typeof p=="string"&&p.trim()&&r.add(p.trim());for(let p of n){typeof p?.device_id=="string"&&p.device_id.trim()&&r.add(p.device_id.trim()),typeof p?.device_name=="string"&&p.device_name.trim()&&a.add(p.device_name.trim());for(let g of Object.values(p?.entities||{}))typeof g=="string"&&g.includes(".")&&o.add(g)}let s=t.label,l=s===null||s===""?"":String(s||"vehicle").trim(),c=i?.system?.ignore_unavailable_label,d=c===null||c===""?"":String(c||ho).trim(),u=i?.system?.unavailable_min_minutes,h=u==null||u===""?uo:Math.max(0,Number(u)||0);return{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,unavailable_min_minutes:h,ignore_vehicle_unavailable:i?.system?.ignore_vehicle_unavailable!==!1,ignore_expected_unavailable:i?.system?.ignore_expected_unavailable!==!1,ignore_unavailable_label:d,unavailable_excluded_entities:i?.system?.unavailable_excluded_entities||[],unavailable_excluded_devices:i?.system?.unavailable_excluded_devices||[],unavailable_excluded_labels:i?.system?.unavailable_excluded_labels||[],vehicle_label:l,vehicle_device_ids:Array.from(r),vehicle_device_names:Array.from(a),vehicle_entities:Array.from(o),excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}function $i(i,e=null){let t=yt(i,e);return{unavailable_min_minutes:t.unavailable_min_minutes,ignore_vehicle_unavailable:t.ignore_vehicle_unavailable,ignore_expected_unavailable:t.ignore_expected_unavailable,ignore_unavailable_label:t.ignore_unavailable_label,unavailable_excluded_entities:t.unavailable_excluded_entities,unavailable_excluded_devices:t.unavailable_excluded_devices,unavailable_excluded_labels:t.unavailable_excluded_labels,vehicle_label:t.vehicle_label,vehicle_device_ids:t.vehicle_device_ids,vehicle_device_names:t.vehicle_device_names,vehicle_entities:t.vehicle_entities}}function Tr(i={}){let e=i?.ignore_vehicle_unavailable!==!1,t=i?.vehicle_label!==void 0?i.vehicle_label:"vehicle",n=String(t||"").trim().toLowerCase(),r=new Set((Array.isArray(i?.vehicle_device_ids)?i.vehicle_device_ids:[]).map(s=>String(s||"").trim()).filter(Boolean)),a=new Set((Array.isArray(i?.vehicle_device_names)?i.vehicle_device_names:[]).map(s=>String(s||"").trim().toLowerCase()).filter(Boolean)),o=new Set((Array.isArray(i?.vehicle_entities)?i.vehicle_entities:[]).map(s=>String(s||"").trim()).filter(Boolean));return{shouldIgnoreVehicleUnavailable:e,normalizedVehicleLabel:n,vehicleDeviceIds:r,vehicleDeviceNames:a,vehicleEntities:o}}function Zl(i,e){if(!e?.shouldIgnoreVehicleUnavailable||!Array.isArray(i))return!1;for(let t of i)if(t){if(t.id&&e.vehicleDeviceIds.has(t.id))return!0;if(e.vehicleDeviceNames.size>0){let n=String(t.name||"").trim().toLowerCase(),r=String(t.name_by_user||"").trim().toLowerCase();if(n&&e.vehicleDeviceNames.has(n)||r&&e.vehicleDeviceNames.has(r))return!0}if(e.normalizedVehicleLabel&&Array.isArray(t.labels)){for(let n of t.labels)if(String(n||"").trim().toLowerCase()===e.normalizedVehicleLabel)return!0}}return!1}function Ar(i,e,t,n){if(!n?.shouldIgnoreVehicleUnavailable)return!1;if(i&&n.vehicleEntities.has(i))return!0;if(n.normalizedVehicleLabel&&Array.isArray(e?.labels)){for(let r of e.labels)if(String(r||"").trim().toLowerCase()===n.normalizedVehicleLabel)return!0}return Zl(t,n)}function vt(i,e={}){let t=Tr(e),n=e?.ignore_expected_unavailable!==!1,r=new Set((Array.isArray(e?.unavailable_excluded_entities)?e.unavailable_excluded_entities:[]).map(d=>String(d||"").trim()).filter(Boolean)),a=new Set((Array.isArray(e?.unavailable_excluded_devices)?e.unavailable_excluded_devices:[]).map(d=>String(d||"").trim()).filter(Boolean)),o=new Set((Array.isArray(e?.unavailable_excluded_labels)?e.unavailable_excluded_labels:[]).map(d=>String(d||"").trim().toLowerCase()).filter(Boolean)),s=e?.ignore_unavailable_label!==void 0?e.ignore_unavailable_label:ho,l=String(s||"").trim().toLowerCase();l&&o.add(l);let c=new Set;if(n&&i?.states){let d=i.entities||{},u=i.devices||{};for(let[h,p]of Object.entries(i.states)){if(!h.startsWith("sensor."))continue;let g=d[h],m=g?.device_id;if(!m)continue;let f=String(g?.platform||"").toLowerCase();if(Vi.has(f)||kr(p)){let b=Jl(u,m);b&&c.add(b)}}}return{vehicleMatcher:t,shouldIgnoreExpectedUnavailable:n,unavailableExcludedEntities:r,unavailableExcludedDevices:a,unavailableExcludedLabels:o,energyPriceRootDeviceIds:c}}function ec(i,e,t,n,r){if(!r?.shouldIgnoreExpectedUnavailable||!i||!i.startsWith("sensor.")&&!i.startsWith("binary_sensor."))return!1;let a=t?.attributes||{},o=String(e?.translation_key||""),s=String(a.friendly_name||""),l=`${o} ${i} ${s}`;if(!Ql.test(l))return!1;let c=String(e?.platform||"").toLowerCase();if(Vi.has(c)||r.energyPriceRootDeviceIds.size>0&&Array.isArray(n)&&n.some(u=>u?.id&&r.energyPriceRootDeviceIds.has(u.id)))return!0;let d=String(a.unit_of_measurement||"").toLowerCase();return!!(d.includes("/kwh")||d.includes("/mwh"))}function wt(i,e,t,n,r){if(!r)return!1;if(i&&r.unavailableExcludedEntities.has(i)||r.unavailableExcludedDevices.size>0&&Array.isArray(n)&&n.some(a=>a?.id&&r.unavailableExcludedDevices.has(a.id)))return!0;if(r.unavailableExcludedLabels.size>0){let a=[...Array.isArray(e?.labels)?e.labels:[],...Array.isArray(n)?n.flatMap(o=>Array.isArray(o?.labels)?o.labels:[]):[]];for(let o of a)if(r.unavailableExcludedLabels.has(String(o||"").trim().toLowerCase()))return!0}return Ar(i,e,n,r.vehicleMatcher)?!0:ec(i,e,t,n,r)}var $r={en:{"card.default_title":"Devices","card.description":"Human-friendly native-look device list with battery, update, and health indicators.","filter.all":"All","filter.battery":"Battery","filter.attention":"Attention","status.update_available":"Update","status.offline":"Offline","status.unavailable":"Unavailable","status.low_battery":"Low battery","empty.no_devices":"No devices found","empty.no_matches":"No devices match this filter","section.unassigned":"Other devices","section.other_areas":"Other areas","search.placeholder":"Search devices...","search.toggle":"Search devices","search.clear":"Clear search","editor.title":"Title","editor.area_id":"Area (optional)","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter pills","editor.show_manufacturer":"Show model subtitle","editor.show_unassigned":"Show unassigned devices","editor.compact":"Compact rows"},da:{"card.default_title":"Enheder","card.description":"Overskuelig enhedsliste i native stil med batteri-, opdaterings- og statusindikatorer.","filter.all":"Alle","filter.battery":"Batteri","filter.attention":"Opm\xE6rksomhed","status.update_available":"Opdatering","status.offline":"Offline","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","empty.no_devices":"Ingen enheder fundet","empty.no_matches":"Ingen enheder matcher filteret","section.unassigned":"\xD8vrige enheder","section.other_areas":"\xD8vrige omr\xE5der","search.placeholder":"S\xF8g i enheder...","search.toggle":"S\xF8g i enheder","search.clear":"Ryd s\xF8gning","editor.title":"Titel","editor.area_id":"Omr\xE5de (valgfrit)","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterknapper","editor.show_manufacturer":"Vis model som undertitel","editor.show_unassigned":"Vis enheder uden omr\xE5de","editor.compact":"Kompakte r\xE6kker"}},tc=[["light","mdi:lightbulb-outline"],["climate","mdi:thermostat"],["cover","mdi:blinds-horizontal"],["fan","mdi:air-purifier"],["media_player","mdi:speaker"],["camera","mdi:cctv"],["lock","mdi:lock-outline"],["siren","mdi:bullhorn-outline"],["switch","mdi:toggle-switch-outline"],["binary_sensor","mdi:motion-sensor"],["sensor","mdi:gauge"],["button","mdi:gesture-tap-button"],["update","mdi:package-up"]];function ic(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Mr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function rt(i,e="en"){return($r[e]||$r.en)[i]??$r.en[i]??i}function je(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function nc(i,e){if(e)return"mdi:battery-alert";if(i===null||Number.isNaN(i))return"mdi:battery";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return t===100?"mdi:battery":`mdi:battery-${t}`}function rc(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function ac(i){rc("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",i);let e=new Event("location-changed",{bubbles:!0,composed:!0});window.dispatchEvent(e)}var Cr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter="all",this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this._stripOverflowCleanup=null,this._hasPrunedAreaStorage=!1}connectedCallback(){this._hass&&this._config&&(this._lastRenderSignature="",this._render())}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{if(this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass){let n=this._computeRenderSignature();n!==this._lastRenderSignature&&(this._lastRenderSignature=n,this._render())}},t)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"area_id",selector:{area:{}}},{type:"grid",name:"",schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}},{name:"show_manufacturer",selector:{boolean:{}}},{name:"show_unassigned",selector:{boolean:{}}},{name:"compact",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return rt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"",low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1}}setConfig(e){this._config={title:"",area_id:null,low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],compact:!1,...e||{}},this._activeFilter=this._loadSavedFilter(),this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeRenderSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeRenderSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 4}getGridOptions(){return{columns:12,min_columns:6}}_storageKey(){return`mj_devices_card:${this._config?.area_id||"all_areas"}:filter`}_loadSavedFilter(){try{let e=window.localStorage?.getItem(this._storageKey());if(e==="all"||e==="battery"||e==="attention")return e}catch{}return"all"}_saveFilter(e){try{window.localStorage?.setItem(this._storageKey(),e)}catch{}}_collectDeviceRecords(){let e=this._hass;if(!e?.devices)return[];let t=new Set(this._config.excluded_devices||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=this._config.area_id||null,o=Number(this._config.low_battery_threshold??20),s=_t(this._config),l=Date.now(),c=vt(e,this._config),d=0,u=e.devices||{},h=b=>{let _=[],y=new Set,v=b||null,w=0;for(;v&&!y.has(v)&&w<6;){y.add(v);let S=u[v];if(!S)break;_.push(S),v=S.parent_device_id||null,w+=1}return _},p=b=>{for(let _ of h(b))if(_.area_id)return _.area_id;return null},g=(b,_=new Set,y=0)=>{if(!b||_.has(b)||y>=6)return b;_.add(b);let v=u[b];if(!v?.parent_device_id)return b;let w=p(v.parent_device_id);return!v.area_id||v.area_id===w?g(v.parent_device_id,_,y+1):b},m=new Map;for(let[b,_]of Object.entries(e.entities||{})){let y=_?.device_id;if(!y||_.hidden===!0||_.hidden_by!=null||_.disabled_by!=null||!e.states?.[b])continue;let v=g(y);m.has(v)||m.set(v,[]),m.get(v).push({entityId:b,entityEntry:_,stateObj:e.states[b]})}let f=[];for(let b of Object.values(u)){if(!b)continue;if(b.parent_device_id){let D=p(b.parent_device_id);if(!b.area_id||b.area_id===D)continue}let _=h(b.id);if(_.some(D=>D.disabled_by!=null||t.has(D.id))||r.size>0&&_.flatMap(R=>Array.isArray(R.labels)?R.labels:[]).some(R=>r.has(R)))continue;let y=p(b.id);if(a){if(y!==a)continue}else if(y&&n.has(y)||!y&&!this._config.show_unassigned)continue;let v=m.get(b.id)||[];if(v.length===0)continue;let w=null,S=null,T=!1,x=!1,M=!1,k=!1,E=!1,L=new Set;for(let{entityId:D,entityEntry:R,stateObj:V}of v){let X=D.split(".")[0];L.add(X);let Q=V?.state,F=V?.attributes?.device_class,J=D.toLowerCase();if(Q==="unavailable"&&!wt(D,R,V,_,c)){let H=bt(V,s,l);H.isEligible?E=!0:H.expiresAtMs&&(d===0||H.expiresAtMs<d)&&(d=H.expiresAtMs)}if(X==="sensor"&&F==="battery"){x=!0;let H=String(Q??"").trim(),q=H!==""?Number(H):Number.NaN;if(!Number.isNaN(q)){let G=Math.round(q);(w===null||G<w)&&(w=G,S=`${w}%`),q<=o&&(T=!0)}}else X==="binary_sensor"&&F==="battery"&&(x=!0,Q==="on"&&(T=!0));X==="update"&&Q==="on"&&(M=!0),(X==="binary_sensor"&&(F==="connectivity"||J.endsWith("_online"))&&Q==="off"||X==="sensor"&&J.endsWith("_node_status")&&(Q==="dead"||Q==="unavailable"))&&(k=!0)}let $="mdi:devices";for(let[D,R]of tc)if(L.has(D)){$=R;break}let N=b.name_by_user||b.name||b.id,I=[];if(this._config.show_manufacturer){let D=b.model||b.manufacturer||"";D&&D.toLowerCase()!==N.toLowerCase()&&I.push(D)}let P=T||M||k||E;f.push({id:b.id,name:N,subtitle:I.join(" \xB7 "),areaId:y,areaName:y&&e.areas?.[y]?.name||"",icon:$,hasBattery:x,batteryPercentage:w,batteryText:S,isLowBattery:T,hasPendingUpdate:M,isOffline:k,hasUnavailable:E,needsAttention:P})}return this._syncUnavailableExpiryTimer(d),f.sort((b,_)=>b.needsAttention!==_.needsAttention?b.needsAttention?-1:1:b.name.localeCompare(_.name))}_computeRenderSignature(){let e=Mr(this._config,this._hass),n=this._collectDeviceRecords().map(r=>`${r.id}:${r.batteryText||""}:${r.isLowBattery?1:0}:${r.hasPendingUpdate?1:0}:${r.isOffline?1:0}:${r.hasUnavailable?1:0}`).join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_groupRecordsByFloorAndArea(e,t){if(this._config.area_id)return[{floorTitle:null,floorIcon:null,areaGroups:[{groupTitle:null,areaId:this._config.area_id,items:e}]}];let n=Object.values(this._hass?.areas||{}),r=Object.values(this._hass?.floors||{}),a=new Map,o=[];for(let u of e)u.areaId&&this._hass?.areas?.[u.areaId]?(a.has(u.areaId)||a.set(u.areaId,[]),a.get(u.areaId).push(u)):o.push(u);let s=new Set,l=[];for(let u of r){let h=[];for(let p of n)if(p.floor_id===u.floor_id&&!s.has(p.area_id)){s.add(p.area_id);let g=a.get(p.area_id);g&&g.length>0&&h.push({groupTitle:p.name,groupIcon:p.icon||"mdi:home-outline",areaId:p.area_id,items:g})}h.length>0&&l.push({floorTitle:u.name,floorIcon:ic(u),areaGroups:h})}let c=[];for(let u of n)if(!s.has(u.area_id)){s.add(u.area_id);let h=a.get(u.area_id);h&&h.length>0&&c.push({groupTitle:u.name,groupIcon:u.icon||"mdi:home-outline",areaId:u.area_id,items:h})}let d=l.length>0;return c.length>0&&l.push({floorTitle:d?rt("section.other_areas",t):null,floorIcon:d?"mdi:home-group":null,areaGroups:c}),o.length>0&&l.push({floorTitle:d?rt("section.unassigned",t):null,floorIcon:d?"mdi:devices":null,areaGroups:[{groupTitle:d?null:rt("section.unassigned",t),groupIcon:"mdi:home-group",areaId:null,items:o}]}),l}_renderDeviceRow(e,t){let n=[];if(e.isOffline||e.hasUnavailable){let s=e.isOffline?rt("status.offline",t):rt("status.unavailable",t);n.push(`<span class="pill pill-warning"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${je(s)}</span>`)}if(e.hasPendingUpdate&&n.push(`<span class="pill pill-info"><ha-icon icon="mdi:update"></ha-icon>${je(rt("status.update_available",t))}</span>`),e.hasBattery){let s=nc(e.batteryPercentage,e.isLowBattery),l=e.batteryText||(e.isLowBattery?rt("status.low_battery",t):"OK"),c=e.isLowBattery?"pill pill-danger":"pill pill-neutral";n.push(`<span class="${c}"><ha-icon icon="${s}"></ha-icon>${je(l)}</span>`)}let r=e.needsAttention?"device-row attention":"device-row",a=e.needsAttention?"device-icon attention":"device-icon",o=e.subtitle?`<div class="device-subtitle">${je(e.subtitle)}</div>`:"";return`
      <button
        type="button"
        class="${r}"
        data-device-id="${je(e.id)}"
        aria-label="${je(e.name)}"
      >
        <div class="${a}">
          <ha-icon icon="${je(e.icon)}"></ha-icon>
        </div>
        <div class="device-meta">
          <div class="device-name">${je(e.name)}</div>
          ${o}
        </div>
        <div class="device-badges">
          ${n.join("")}
          <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </div>
      </button>
    `}_buildResultsHtml(e,t){let n=this._searchQuery.trim().toLowerCase(),r=e.filter(o=>this._activeFilter==="battery"&&!o.hasBattery||this._activeFilter==="attention"&&!o.needsAttention?!1:n?o.name.toLowerCase().includes(n)||(o.subtitle||"").toLowerCase().includes(n)||(o.areaName||"").toLowerCase().includes(n):!0);return e.length===0?`<div class="empty-state">${je(rt("empty.no_devices",t))}</div>`:r.length===0?`<div class="empty-state">${je(rt("empty.no_matches",t))}</div>`:this._groupRecordsByFloorAndArea(r,t).map(o=>{let s=o.floorTitle?`<div class="floor-heading"><ha-icon icon="${je(o.floorIcon||"mdi:home-floor-a")}"></ha-icon><span>${je(o.floorTitle)}</span></div>`:"",l=o.areaGroups.map(c=>{let d=c.groupTitle?`<div class="group-header"><ha-icon icon="${je(c.groupIcon||"mdi:home-outline")}"></ha-icon><span>${je(c.groupTitle)}</span></div>`:"",u=c.items.map(h=>this._renderDeviceRow(h,t)).join("");return`<div class="device-group">${d}<div class="device-list">${u}</div></div>`}).join("");return`<div class="floor-section">${s}${l}</div>`}).join("")}_bindResultEvents(){this.shadowRoot&&this.shadowRoot.querySelectorAll(".device-row").forEach(e=>{e.addEventListener("click",()=>{let t=e.getAttribute("data-device-id");t&&ac(`/config/devices/device/${t}`)})})}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=Mr(this._config,this._hass),n=this._collectDeviceRecords();e.innerHTML=this._buildResultsHtml(n,t),this._bindResultEvents()}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-bar")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null;!this._hasPrunedAreaStorage&&this._hass?.areas&&(this._hasPrunedAreaStorage=!0,to(this._hass));let o=Mr(this._config,this._hass),s=this._collectDeviceRecords(),l=s.filter(_=>_.hasBattery).length,c=s.filter(_=>_.needsAttention).length,d=this._config.show_filters!==!1&&s.length>3;(!d||this._activeFilter==="battery"&&l===0||this._activeFilter==="attention"&&c===0)&&(this._activeFilter="all");let u=this._config.title||"",h=this._buildResultsHtml(s,o),p=d?`
        <div class="toolbar-row">
          <div class="filter-bar" role="tablist">
            <button type="button" class="filter-chip ${this._activeFilter==="all"?"active":""}" data-filter="all">
              ${je(rt("filter.all",o))} <span class="chip-count">${s.length}</span>
            </button>
            ${l>0?`<button type="button" class="filter-chip ${this._activeFilter==="battery"?"active":""}" data-filter="battery">
                    ${je(rt("filter.battery",o))} <span class="chip-count">${l}</span>
                  </button>`:""}
            ${c>0?`<button type="button" class="filter-chip ${this._activeFilter==="attention"?"active":""}" data-filter="attention">
                    ${je(rt("filter.attention",o))} <span class="chip-count chip-alert">${c}</span>
                  </button>`:""}
          </div>
          <button
            type="button"
            class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
            id="toggle-search"
            aria-label="${je(rt("search.toggle",o))}"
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
                  value="${je(this._searchQuery)}"
                  placeholder="${je(rt("search.placeholder",o))}"
                />
                <button type="button" class="search-clear" id="clear-search" aria-label="${je(rt("search.clear",o))}">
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
        ${u?`<div class="card-title">${je(u)}</div>`:""}
        ${p}
        <div class="results-container">${h}</div>
      </div>
    `,this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let g=this.shadowRoot.querySelector(".filter-bar");g&&(e>0&&(g.scrollLeft=e),this._stripOverflowCleanup=Pt(g),e>0&&window.requestAnimationFrame(()=>{g.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(_=>{_.addEventListener("click",()=>{let y=_.getAttribute("data-filter")||"all";this._activeFilter=y,this._saveFilter(y),this._lastRenderSignature=this._computeRenderSignature(),this._render()})});let m=this.shadowRoot.getElementById("toggle-search");m&&m.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let f=this.shadowRoot.getElementById("search-input");if(f){if(n&&(f.focus(),r!==null&&a!==null))try{f.setSelectionRange(r,a)}catch{}f.addEventListener("input",()=>{this._searchQuery=f.value||"",this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}),f.addEventListener("keydown",_=>{_.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let b=this.shadowRoot.getElementById("clear-search");b&&b.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let _=this.shadowRoot.getElementById("search-input");_&&(_.value="",_.focus()),this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents()}};customElements.get("mj-devices-card")||customElements.define("mj-devices-card",Cr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-devices-card")||window.customCards.push({type:"mj-devices-card",name:"MJ Devices card",description:"Human-friendly native-look device list with battery, update, and health indicators, GUI editor, and localStorage filter persistence.",preview:!0});var Lr={da:{"card.default_title":"Elpriser","status.unavailable":"Ingen elprisdata tilg\xE6ngelig","status.now":"Nu","status.today":"I dag","status.tomorrow":"I morgen","status.both_days":"48 timer","status.tomorrow_pending":"Morgendagens priser frigives ca. kl. 13:00","view.chart":"Graf","view.timeline":"Tidslinje","tier.low":"Billig","tier.medium":"Normal","tier.high":"Dyr","tier.extreme":"Ekstremt dyr","kpi.lowest":"Laveste","kpi.highest":"H\xF8jeste","kpi.remaining_lowest":"Billigst tilbage","kpi.average":"Gennemsnit","planner.label":"Bedste tidspunkt","planner.badge":"Bedste","planner.active_now":"Aktiv nu","planner.average_prefix":"snit","planner.no_window":"Ikke nok kommende timer","breakdown.title":"Prisopdeling nu","breakdown.spot":"Spotpris","breakdown.grid_tariff":"Nettarif","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Elafgift","breakdown.surcharge":"Till\xE6g","breakdown.vat_included":"Inkl. moms","breakdown.vat_excluded":"Ekskl. moms","inspect.lowest_tag":"Dagens laveste","inspect.highest_tag":"Dagens h\xF8jeste","inspect.best_window_tag":"Bedste vindue","inspect.period_tag":"Valgt periode","inspect.reset_now":"Tilbage til nu","legend.cheap":"Billig","legend.medium":"Normal","legend.expensive":"Dyr","legend.extreme":"Ekstrem spids","blocks.upcoming_title":"Prisperioder","unit.hour_short":"t","unit.currency_per_kwh":"kr./kWh"},en:{"card.default_title":"Energy prices","status.unavailable":"No electricity price data available","status.now":"Now","status.today":"Today","status.tomorrow":"Tomorrow","status.both_days":"48 hours","status.tomorrow_pending":"Tomorrow's prices are usually published around 13:00","view.chart":"Chart","view.timeline":"Timeline","tier.low":"Cheap","tier.medium":"Normal","tier.high":"Expensive","tier.extreme":"Extreme peak","kpi.lowest":"Lowest","kpi.highest":"Highest","kpi.remaining_lowest":"Lowest remaining","kpi.average":"Average","planner.label":"Best time window","planner.badge":"Best","planner.active_now":"Active now","planner.average_prefix":"avg","planner.no_window":"Not enough upcoming hours","breakdown.title":"Current price breakdown","breakdown.spot":"Spot price","breakdown.grid_tariff":"Grid tariff","breakdown.system_transmission":"System & transmission","breakdown.electricity_tax":"Electricity tax","breakdown.surcharge":"Surcharge","breakdown.vat_included":"Incl. VAT","breakdown.vat_excluded":"Excl. VAT","inspect.lowest_tag":"Daily lowest","inspect.highest_tag":"Daily highest","inspect.best_window_tag":"Best window","inspect.period_tag":"Selected period","inspect.reset_now":"Back to now","legend.cheap":"Cheap","legend.medium":"Normal","legend.expensive":"Expensive","legend.extreme":"Extreme peak","blocks.upcoming_title":"Price periods","unit.hour_short":"h","unit.currency_per_kwh":"DKK/kWh"}},oc={entity:"Energy price sensor",title:"Card title (optional)",default_view:"Default view",default_range:"Default time range",default_window_hours:"Default best window duration (hours)",currency_suffix:"Currency unit override (optional)",display_language:"Display language",low_ratio:"Relative low price threshold ratio",high_ratio:"Relative high price threshold ratio",absolute_low_entity:"Absolute low price helper entity (always cheap)",absolute_low_price:"Absolute low price static fallback",absolute_medium_entity:"Absolute medium price helper entity (at least medium)",absolute_medium_price:"Absolute medium price static fallback",absolute_high_entity:"Absolute high price helper entity (always expensive)",absolute_high_price:"Absolute high price static fallback",show_threshold_lines:"Show horizontal threshold lines on chart",show_extreme_labels:"Show min and max price labels on chart",show_kpis:"Show lowest and highest summary tiles",show_planner:"Show best time window planner",show_breakdown:"Show current price breakdown (when available)",show_periods:"Show price period chips",show_legend:"Show color legend"};function wn(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function sc(i,e){let n=(i?.display_language&&i.display_language!=="auto"?i.display_language:i?.language)||e?.language||e?.locale?.language||"en";return String(n).split("-")[0].toLowerCase()}function lc(i,e){return e?.locale?.language?e.locale.language:i==="da"?"da-DK":"en-GB"}function ae(i,e){return(Lr[e]||Lr.en)[i]||Lr.en[i]||i}function Le(i,e,t){if(typeof i!="number"||Number.isNaN(i))return"--";let n=lc(e,t);return i.toLocaleString(n,{minimumFractionDigits:2,maximumFractionDigits:2})}function $t(i){return String(i).padStart(2,"0")}function Mi(i,e){let t=new Date(i.getTime()+e*60*1e3);return`${$t(i.getHours())}:${$t(i.getMinutes())} - ${$t(t.getHours())}:${$t(t.getMinutes())}`}function cc(i,e){return`${$t(i.getHours())}:${$t(i.getMinutes())} - ${$t(e.getHours())}:${$t(e.getMinutes())}`}function ii(i){return`${$t(i.getHours())}:${$t(i.getMinutes())}`}function qi(i,e){return i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate()}function Ci(i,e,t){return qi(i,e)?ae("status.today",t):ae("status.tomorrow",t)}var Ir=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._viewMode="chart",this._rangeMode="both",this._windowHours=2,this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._hasLoadedPreferences=!1,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._lastStateSignature=null,this._renderContext=null,this._chartGeometry=null,this._refreshTimerId=null,this._hassThrottleTimerId=null,this._isScrubbing=!1,this._hasDeferredRender=!1,this._cachedSiblingsEntitiesRef=null,this._cachedSiblingsEntityId="",this._cachedSiblingsResult=null}connectedCallback(){if(this._startMinuteRefreshTimer(),this._hass&&this._config){let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())}}disconnectedCallback(){this._stopMinuteRefreshTimer(),this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._isScrubbing=!1,this._hasDeferredRender=!1}_startMinuteRefreshTimer(){this._stopMinuteRefreshTimer(),this._refreshTimerId=window.setInterval(()=>{if(!this._hass||!this.isConnected||document.hidden||this._isScrubbing)return;let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())},6e4)}_stopMinuteRefreshTimer(){this._refreshTimerId!==null&&(window.clearInterval(this._refreshTimerId),this._refreshTimerId=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:[{domain:"sensor"}]}}},{name:"title",selector:{text:{}}},{type:"expandable",title:"Defaults",icon:"mdi:tune",flatten:!0,schema:[{name:"default_view",selector:{select:{mode:"dropdown",options:[{label:"Chart",value:"chart"},{label:"Timeline",value:"timeline"}]}}},{name:"default_range",selector:{select:{mode:"dropdown",options:[{label:"Today",value:"today"},{label:"Tomorrow",value:"tomorrow"},{label:"48 hours",value:"both"}]}}},{name:"default_window_hours",selector:{number:{min:1,max:4,step:1,mode:"slider",unit_of_measurement:"h"}}},{name:"currency_suffix",selector:{text:{}}},{name:"display_language",selector:{select:{mode:"dropdown",options:[{label:"Automatic (Home Assistant language)",value:"auto"},{label:"Danish",value:"da"},{label:"English",value:"en"}]}}}]},{type:"expandable",title:"Price thresholds",icon:"mdi:cash-multiple",flatten:!0,schema:[{name:"low_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"high_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"absolute_low_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_low_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_medium_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_medium_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_high_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_high_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}}]},{type:"expandable",title:"Display options",icon:"mdi:eye-outline",flatten:!0,schema:[{name:"show_threshold_lines",selector:{boolean:{}}},{name:"show_extreme_labels",selector:{boolean:{}}},{name:"show_kpis",selector:{boolean:{}}},{name:"show_planner",selector:{boolean:{}}},{name:"show_breakdown",selector:{boolean:{}}},{name:"show_periods",selector:{boolean:{}}},{name:"show_legend",selector:{boolean:{}}}]}],computeLabel:e=>oc[e.name]||e.name}}static getStubConfig(e,t=[]){let n=e?.states||{},r=Ot(e),o={entity:r.priceEntity||t.find(d=>{if(!d.startsWith("sensor."))return!1;let u=n[d]?.attributes||{};return Array.isArray(u.raw_today)||Array.isArray(u.today)||Array.isArray(u.prices)})||t.find(d=>/^sensor\.(danish_energy_prices|energi_data_service|nordpool|tibber|epex|stromligning)/.test(d))||"sensor.danish_energy_prices_current_price",default_view:"chart",default_range:"both",default_window_hours:2,show_threshold_lines:!0,show_extreme_labels:!0,show_kpis:!0,show_planner:!0,show_breakdown:!0,show_periods:!0,show_legend:!0},s=r.thresholds.low||(n["input_number.energy_price_threshold_low"]?"input_number.energy_price_threshold_low":null),l=r.thresholds.medium||(n["input_number.energy_price_threshold_medium"]?"input_number.energy_price_threshold_medium":null),c=r.thresholds.high||(n["input_number.energy_price_threshold_high"]?"input_number.energy_price_threshold_high":null);return s&&(o.absolute_low_entity=s),l&&(o.absolute_medium_entity=l),c&&(o.absolute_high_entity=c),o}setConfig(e){if(!e||!e.entity)throw new Error("Please specify an energy price sensor entity.");let t=this._config||{},n=t.entity!==e.entity,r={entity:e.entity,title:e.title||"",display_language:e.display_language||"auto",default_view:e.default_view==="timeline"?"timeline":"chart",default_range:["today","tomorrow","both"].includes(e.default_range)?e.default_range:"both",default_window_hours:[1,2,3,4].includes(Number(e.default_window_hours))?Number(e.default_window_hours):2,has_explicit_window_hours:[1,2,3,4].includes(Number(e.default_window_hours)),low_ratio:typeof e.low_ratio=="number"?e.low_ratio:.25,high_ratio:typeof e.high_ratio=="number"?e.high_ratio:.66,absolute_low_entity:e.absolute_low_entity||"",absolute_medium_entity:e.absolute_medium_entity||"",absolute_high_entity:e.absolute_high_entity||"",price_level_entity:e.price_level_entity||"",cheapest_window_entity:e.cheapest_window_entity||"",in_cheapest_window_entity:e.in_cheapest_window_entity||"",absolute_low_price:typeof e.absolute_low_price=="number"?e.absolute_low_price:null,absolute_medium_price:typeof e.absolute_medium_price=="number"?e.absolute_medium_price:null,absolute_high_price:typeof e.absolute_high_price=="number"?e.absolute_high_price:null,currency_suffix:e.currency_suffix||"",show_threshold_lines:e.show_threshold_lines!==!1,show_extreme_labels:e.show_extreme_labels!==!1,show_kpis:e.show_kpis!==!1,show_planner:e.show_planner!==!1,show_breakdown:e.show_breakdown!==!1,show_periods:e.show_periods!==!1,show_legend:e.show_legend!==!1};this._config=r,!this._hasLoadedPreferences||n?(this._viewMode=r.default_view,this._rangeMode=r.default_range,this._windowHours=r.default_window_hours,this._hasStoredWindowHours=!1,this._hasAppliedEntityDefaultWindow=!1,this._loadPreferences(),this._hasLoadedPreferences=!0):(t.default_view!==r.default_view&&(this._viewMode=r.default_view),t.default_range!==r.default_range&&(this._rangeMode=r.default_range),t.default_window_hours!==r.default_window_hours&&(this._windowHours=r.default_window_hours)),this._lastStateSignature=null,this._hass&&this._render()}_storageKey(){return`mj_energy_price_card_prefs:${this._config?.entity||"default"}`}_loadPreferences(){try{let e=window.localStorage?.getItem(this._storageKey());if(!e)return;let t=JSON.parse(e);t&&typeof t=="object"&&((t.viewMode==="chart"||t.viewMode==="timeline")&&(this._viewMode=t.viewMode),["today","tomorrow","both"].includes(t.rangeMode)&&(this._rangeMode=t.rangeMode),[1,2,3,4].includes(Number(t.windowHours))&&(this._windowHours=Number(t.windowHours),this._hasStoredWindowHours=!0))}catch{}}_savePreferences(){try{window.localStorage?.setItem(this._storageKey(),JSON.stringify({viewMode:this._viewMode,rangeMode:this._rangeMode,windowHours:this._windowHours}))}catch{}}set hass(e){if(this._hass=e,!!this.isConnected){if(this._isScrubbing){this._hasDeferredRender=!0;return}if(this._lastStateSignature===null){let t=this._computeStateSignature();this._lastStateSignature=t,this._render();return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{if(this._hassThrottleTimerId=null,!this.isConnected||this._isScrubbing)return;let t=this._computeStateSignature();t!==this._lastStateSignature&&(this._lastStateSignature=t,this._render())},250))}}getCardSize(){return 7}getGridOptions(){return{columns:12,min_columns:6}}_resolveLinkedEntities(){let e=this._hass?.states||{},t=this._hass?.entities||null,n=this._config?.entity||"",r=this._cachedSiblingsResult;(!r||this._cachedSiblingsEntitiesRef!==t||this._cachedSiblingsEntityId!==n)&&(r=Er(this._hass,n),this._cachedSiblingsEntitiesRef=t,this._cachedSiblingsEntityId=n,this._cachedSiblingsResult=r);let a=(o,s)=>o&&e[o]?o:s&&e[s]?s:"";return{lowEntity:a(this._config?.absolute_low_entity,r.thresholds.low),mediumEntity:a(this._config?.absolute_medium_entity,r.thresholds.medium),highEntity:a(this._config?.absolute_high_entity,r.thresholds.high),priceLevelEntity:a(this._config?.price_level_entity,r.priceLevelEntity),cheapestWindowEntity:a(this._config?.cheapest_window_entity,r.cheapestWindowEntity),inCheapestWindowEntity:a(this._config?.in_cheapest_window_entity,r.inCheapestWindowEntity)}}_computeStateSignature(){if(!this._hass||!this._config.entity)return"";let e=this._hass.states[this._config.entity],t=e?.attributes||{},n=this._resolveLinkedEntities(),r=n.lowEntity?this._hass.states[n.lowEntity]?.state:"",a=n.mediumEntity?this._hass.states[n.mediumEntity]?.state:"",o=n.highEntity?this._hass.states[n.highEntity]?.state:"",s=n.priceLevelEntity?this._hass.states[n.priceLevelEntity]?.state:"",l=n.inCheapestWindowEntity?this._hass.states[n.inCheapestWindowEntity]?.state:"",c=n.cheapestWindowEntity?`${this._hass.states[n.cheapestWindowEntity]?.state}:${this._hass.states[n.cheapestWindowEntity]?.attributes?.time_window||""}`:"",d=Math.floor(Date.now()/6e4);return[e?.state,e?.last_updated,t.tomorrow_valid,t.spot_price,t.grid_tariff,t.system_tariff,t.transmission_tariff,t.electricity_tax,t.supplier_surcharge,r,a,o,s,l,c,this._hass.language,d].join("|")}_resolveThreshold(e,t,n,r){if(e&&this._hass?.states?.[e]){let o=Number(this._hass.states[e].state);if(!Number.isNaN(o)&&Number.isFinite(o))return o}let a=this._config[t];if(typeof a=="number"&&!Number.isNaN(a))return a;if(r&&n&&this._hass?.states?.[r]){let o=Number(this._hass.states[r].attributes?.[n]);if(this._hass.states[r].attributes?.[n]!=null&&!Number.isNaN(o)&&Number.isFinite(o))return o}return null}_parseRawEntries(e){if(!Array.isArray(e)||!e.length)return[];let t=e.map(r=>{if(!r||typeof r!="object")return null;let a=r.hour??r.start??r.startsAt??r.starts_at??r.start_time??r.time,o=r.price??r.value??r.total??r.price_per_kwh,s=new Date(a),l=Number(o);return Number.isNaN(s.getTime())||Number.isNaN(l)?null:{start:s,price:l}}).filter(Boolean).sort((r,a)=>r.start.getTime()-a.start.getTime()),n=t.length>=2?Math.max(15,Math.round((t[1].start.getTime()-t[0].start.getTime())/6e4)):60;return t.map(r=>({...r,intervalMinutes:n,key:r.start.toISOString()}))}_parseFlatPriceList(e,t){if(!Array.isArray(e)||!e.length)return[];let n=new Date,r=new Date(n.getFullYear(),n.getMonth(),n.getDate()+t,0,0,0,0),a=e.length>=92?15:60;return e.map((o,s)=>{let l=Number(o);if(Number.isNaN(l))return null;let c=new Date(r.getTime()+s*a*6e4);return{start:c,price:l,dayOffset:t,intervalMinutes:a,key:c.toISOString()}}).filter(Boolean)}_extractDayDatasets(e){let t=new Date,n=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),r=[],a=[];if(Array.isArray(e.raw_today)&&e.raw_today.length?r=this._parseRawEntries(e.raw_today).map(s=>({...s,dayOffset:0})):Array.isArray(e.today)&&e.today.length&&(r=this._parseFlatPriceList(e.today,0)),(e.tomorrow_valid===void 0?!0:!!e.tomorrow_valid)&&(Array.isArray(e.raw_tomorrow)&&e.raw_tomorrow.length?a=this._parseRawEntries(e.raw_tomorrow).map(s=>({...s,dayOffset:1})):Array.isArray(e.tomorrow)&&e.tomorrow.length&&(a=this._parseFlatPriceList(e.tomorrow,1))),!r.length){let s=Array.isArray(e.prices)?e.prices:Array.isArray(e.data)?e.data:null;if(s&&s.length){let l=this._parseRawEntries(s);r=l.filter(c=>qi(c.start,t)).map(c=>({...c,dayOffset:0})),a=l.filter(c=>qi(c.start,n)).map(c=>({...c,dayOffset:1}))}}return{todayRawSlots:r,tomorrowRawSlots:a,hasTomorrow:a.length>0}}_classifyDaySlots(e,t){if(!e.length)return{slots:[],minSlot:null,maxSlot:null,averagePrice:null,isExtremeDay:!1};let n=e[0],r=e[0],a=0;for(let d of e)a+=d.price,d.price<n.price&&(n=d),d.price>r.price&&(r=d);let o=a/e.length,s=r.price-n.price,l=t.high!==null&&n.price>=t.high&&r.price>=t.high,c=e.map(d=>{let u=d.key===n.key,h=d.key===r.key,p="medium";if(l&&h)p="extreme";else if(t.low!==null&&d.price<=t.low)p="low";else if(t.high!==null&&d.price>=t.high)p="high";else{let g=s>0?(d.price-n.price)/s:0;g<=this._config.low_ratio?p="low":g<=this._config.high_ratio?p="medium":p="high",t.medium!==null&&d.price>=t.medium&&p==="low"&&(p="medium")}return{...d,tier:p,isLowest:u,isHighest:h}});return{slots:c,minSlot:c.find(d=>d.isLowest)||c[0],maxSlot:c.find(d=>d.isHighest)||c[0],averagePrice:o,isExtremeDay:l}}_findBestUpcomingWindow(e,t,n){let r=t>0?e.filter(g=>g.start.getTime()+g.intervalMinutes*6e4>t):e;if(!r.length)return null;let a=r[0].intervalMinutes||60,o=Math.max(1,Math.round(n*60/a));if(r.length<o)return null;let s=-1,l=1/0;for(let g=0;g<=r.length-o;g+=1){let m=0,f=!0;for(let _=0;_<o;_+=1){let y=r[g+_];if(m+=y.price,_>0){let v=r[g+_-1],w=v.intervalMinutes*6e4,S=y.start.getTime()-v.start.getTime();if(Math.abs(S-w)>6e4){f=!1;break}}}if(!f)continue;let b=m/o;b<l&&(l=b,s=g)}if(s<0)return null;let c=r.slice(s,s+o),d=c[0],u=c[c.length-1],h=new Date(u.start.getTime()+u.intervalMinutes*6e4),p=c.map(g=>g.price);return{id:"best_window",kind:"best_window",tier:d.tier,dayOffset:d.dayOffset,start:d.start,end:h,averagePrice:l,minPrice:Math.min(...p),maxPrice:Math.max(...p),slots:c,keys:new Set(c.map(g=>g.key)),firstKey:d.key}}_groupUpcomingPeriods(e,t){let n=t>0?e.filter(a=>a.start.getTime()+a.intervalMinutes*6e4>t):e;if(!n.length)return[];let r=[];for(let a of n){let o=r[r.length-1];o&&o.tier===a.tier&&o.dayOffset===a.dayOffset?(o.slots.push(a),o.end=new Date(a.start.getTime()+a.intervalMinutes*6e4),o.priceSum+=a.price,o.minPrice=Math.min(o.minPrice,a.price),o.maxPrice=Math.max(o.maxPrice,a.price)):r.push({tier:a.tier,dayOffset:a.dayOffset,start:a.start,end:new Date(a.start.getTime()+a.intervalMinutes*6e4),slots:[a],priceSum:a.price,minPrice:a.price,maxPrice:a.price})}return r.slice(0,8).map(a=>({...a,id:`period:${a.start.toISOString()}:${a.end.toISOString()}`,kind:"period",averagePrice:a.priceSum/a.slots.length,keys:new Set(a.slots.map(o=>o.key))}))}_tierColorCss(e){switch(e){case"low":return"var(--energy-tier-low, var(--success-color, #43a047))";case"medium":return"var(--energy-tier-medium, var(--warning-color, #ffa600))";case"high":return"var(--energy-tier-high, var(--error-color, #db4437))";case"extreme":return"var(--energy-tier-extreme, #c026d3)";default:return"var(--primary-color)"}}_computeIndexSpanForKeys(e,t){if(!t||!t.size||!e.length)return null;let n=-1,r=-1;return e.forEach((a,o)=>{t.has(a.key)&&(n===-1&&(n=o),r=o)}),n===-1?null:{startIndex:n,endIndex:r}}_renderChartSvg(e,t,n,r,a,o,s,l){let b=e.map(C=>C.price),_=Math.min(...b,0),y=Math.max(...b,.5),v=_<0?Math.floor(_*2)/2:0,w=Math.ceil((y+.35)*2)/2,S=Math.max(.5,w-v),T=C=>216-(C-v)/S*174,x=T(0),M=4,k=[];for(let C=0;C<=M;C+=1){let j=v+S*C/M,te=T(j);k.push(`
        <line x1="42" y1="${te.toFixed(1)}" x2="600" y2="${te.toFixed(1)}" class="grid-line ${Math.abs(j)<.001?"zero-line":""}" />
        <text x="36" y="${(te+3.5).toFixed(1)}" text-anchor="end" class="axis-label">${Le(j,s,this._hass)}</text>
      `)}let E=[];this._config.show_threshold_lines&&o&&[{value:o.low,tier:"low"},{value:o.medium,tier:"medium"},{value:o.high,tier:"high"}].forEach(j=>{if(typeof j.value=="number"&&j.value>=v&&j.value<=w){let te=T(j.value),he=this._tierColorCss(j.tier);E.push(`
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
            >${Le(j.value,s,this._hass)}</text>
          `)}});let L=e.length,$=558/Math.max(1,L),N=L>96?.4:L>48?.8:L>36?1.5:L>24?2.5:4,I=Math.max(1.2,$-N);this._chartGeometry={svgWidth:640,paddingLeft:42,paddingRight:40,plotWidth:558,slotCount:L};let P="",D="",R=null;for(let C=1;C<e.length;C+=1)if(e[C].dayOffset!==e[C-1].dayOffset){R=42+C*$;let j=600-R;P=`
          <rect
            x="${R.toFixed(1)}"
            y="42"
            width="${Math.max(0,j).toFixed(1)}"
            height="174"
            class="tomorrow-shade"
          />
        `,D=`
          <line x1="${R.toFixed(1)}" y1="32" x2="${R.toFixed(1)}" y2="216" class="midnight-line" />
          <text x="${(R+6).toFixed(1)}" y="12" class="day-divider-label">${ae("status.tomorrow",s)}</text>
        `;break}let V="",X=this._computeIndexSpanForKeys(e,n?.keys),Q=null;if(X&&this._config.show_planner){let C=42+X.startIndex*$,j=(X.endIndex-X.startIndex+1)*$,te=Math.min(578,Math.max(64,C+j/2));R!==null&&Math.abs(te-(R+26))<36&&(te=C+j/2),Q=te,V=`
        <g class="best-window-overlay">
          <rect
            x="${C.toFixed(1)}"
            y="42"
            width="${j.toFixed(1)}"
            height="174"
            rx="4"
            class="best-window-band"
          />
          <rect
            x="${C.toFixed(1)}"
            y="42"
            width="${j.toFixed(1)}"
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
      `}let F="",J=r?.keys||null,H=this._computeIndexSpanForKeys(e,J);if(H&&r){let C=42+H.startIndex*$,j=(H.endIndex-H.startIndex+1)*$,te=r.kind==="best_window"?"var(--primary-color)":this._tierColorCss(r.tier);F=`
        <g class="selected-period-group">
          <rect
            x="${C.toFixed(1)}"
            y="42"
            width="${j.toFixed(1)}"
            height="174"
            rx="5"
            fill="${te}"
            stroke="${te}"
            class="selected-period-band"
          />
          <rect
            x="${C.toFixed(1)}"
            y="42"
            width="${j.toFixed(1)}"
            height="4"
            rx="2"
            fill="${te}"
            class="selected-period-cap"
          />
        </g>
      `}let q=[],G=[],ne=[],ge=[],xe="",fe=null,ke=e.reduce((C,j)=>C+(j.intervalMinutes||60)/60,0),Te=ke>36?6:ke>24?4:3,B=!!(J&&J.size);e.forEach((C,j)=>{let te=C.start.getTime(),he=te+C.intervalMinutes*6e4,ee=he<=t,le=te<=t&&t<he,W=!B&&!!a&&C.key===a,Z=B&&J.has(C.key),se=B&&!J.has(C.key),ye=42+j*$+N/2,Se=42+(j+.5)*$;W&&(fe=Se);let Ae=T(C.price),me=Math.min(Ae,x),ot=Math.max(2,Math.abs(x-Ae)),dt=Math.min(4,I/2,ot/2);if(q.push(`
        <g class="bar-group" data-slot-key="${C.key}" tabindex="0" role="button" aria-label="${Mi(C.start,C.intervalMinutes)} ${Le(C.price,s,this._hass)}">
          <title>${Mi(C.start,C.intervalMinutes)} \xB7 ${Le(C.price,s,this._hass)} ${l} (${ae(`tier.${C.tier}`,s)})</title>
          <rect x="${(42+j*$).toFixed(1)}" y="42" width="${$.toFixed(1)}" height="174" fill="transparent" />
          <rect
            data-bar-key="${C.key}"
            data-center-x="${Se.toFixed(1)}"
            x="${ye.toFixed(1)}"
            y="${me.toFixed(1)}"
            width="${I.toFixed(1)}"
            height="${ot.toFixed(1)}"
            rx="${dt.toFixed(1)}"
            fill="${this._tierColorCss(C.tier)}"
            class="price-bar ${ee?"is-past":""} ${W?"is-selected":""} ${le?"is-current":""} ${Z?"is-period-active":""} ${se?"is-period-dimmed":""}"
          />
        </g>
      `),le){let Re=Math.min(1,Math.max(0,(t-te)/(he-te))),et=42+(j+Re)*$;xe=`
          <line x1="${et.toFixed(1)}" y1="36" x2="${et.toFixed(1)}" y2="216" class="now-line" />
          <circle cx="${et.toFixed(1)}" cy="${36 .toFixed(1)}" r="3.5" class="now-dot" />
        `}if(C.isLowest||C.isHighest){let Re=Math.max(47,me-5),et=Le(C.price,s,this._hass),ut=Math.min(586,Math.max(56,Se)),Ge=Math.max(37,Re-7);for(let Lt of ge)Math.abs(Lt.x-ut)<34&&Math.abs(Lt.y-Ge)<12&&(Ge=Math.max(12,Lt.y-12));Q!==null&&Math.abs(Q-ut)<34&&Math.abs(24-Ge)<11&&(Ge=Math.min(38,Re-6)),ge.push({x:ut,y:Ge}),ne.push(`
          <circle cx="${Se.toFixed(1)}" cy="${Re.toFixed(1)}" r="3" fill="${this._tierColorCss(C.tier)}" class="extreme-marker" />
          ${this._config.show_extreme_labels?`<text x="${ut.toFixed(1)}" y="${Ge.toFixed(1)}" text-anchor="middle" fill="${this._tierColorCss(C.tier)}" class="extreme-value-label">${et}</text>`:""}
        `)}C.start.getMinutes()===0&&C.start.getHours()%Te===0&&G.push(`
          <text x="${Se.toFixed(1)}" y="236" text-anchor="middle" class="axis-label">${$t(C.start.getHours())}</text>
        `)});let pe=!B&&!!this._selectedSlotKey&&fe!==null,ve=fe!==null?fe.toFixed(1):42,we=`
      <line
        x1="${ve}"
        y1="36"
        x2="${ve}"
        y2="216"
        class="scrub-line ${pe?"":"is-hidden"}"
      />
    `;return`
      <svg viewBox="0 0 640 244" class="price-svg" preserveAspectRatio="none">
        ${P}
        ${k.join("")}
        ${V}
        ${F}
        ${E.join("")}
        ${D}
        ${q.join("")}
        ${xe}
        ${we}
        ${ne.join("")}
        ${G.join("")}
      </svg>
    `}_renderTimelineRow(e,t,n,r,a,o,s){if(!t||!t.slots.length)return"";let l=!!(a&&a.size),c=t.slots.map(u=>{let h=u.start.getTime(),p=h+u.intervalMinutes*6e4,g=p<=n,m=h<=n&&n<p,f=!l&&!!o&&u.key===o,b=this._config.show_planner&&r&&r.has(u.key),_=l&&a.has(u.key),y=l&&!a.has(u.key);return`
          <div
            class="timeline-segment ${g?"is-past":""} ${m?"is-current":""} ${f?"is-selected":""} ${b?"is-best-window":""} ${_?"is-period-active":""} ${y?"is-period-dimmed":""}"
            data-slot-key="${u.key}"
            style="background-color: ${this._tierColorCss(u.tier)};"
            title="${Mi(u.start,u.intervalMinutes)} \xB7 ${Le(u.price,s,this._hass)}"
            aria-label="${Mi(u.start,u.intervalMinutes)} ${Le(u.price,s,this._hass)}"
          >
            ${u.isLowest?'<span class="segment-pin pin-low"></span>':""}
            ${u.isHighest?'<span class="segment-pin pin-high"></span>':""}
          </div>
        `}).join(""),d=["00","03","06","09","12","15","18","21","24"].map(u=>`<span>${u}</span>`).join("");return`
      <div class="timeline-day">
        <div class="timeline-day-header">
          <span class="timeline-day-title">${e}</span>
          <span class="timeline-day-range">
            ${Le(t.minSlot.price,s,this._hass)} \u2013 ${Le(t.maxSlot.price,s,this._hass)}
          </span>
        </div>
        <div class="timeline-ribbon" data-day-offset="${t.slots[0].dayOffset}">${c}</div>
        <div class="timeline-ticks">${d}</div>
      </div>
    `}_buildInspectBarHtml(e,t=null){let n=this._renderContext;if(!n)return"";let{currentSlot:r,bestWindow:a,language:o,currencySuffix:s,nowDate:l}=n;if(t){let h=Ci(t.start,l,o),g=!qi(t.start,new Date(t.end.getTime()-1e3))?`${h} ${ii(t.start)} - ${Ci(new Date(t.end.getTime()-1e3),l,o)} ${ii(t.end)}`:`${h} ${cc(t.start,t.end)}`,m=t.kind==="best_window"?"var(--primary-color)":this._tierColorCss(t.tier),f=t.kind==="best_window"?ae("inspect.best_window_tag",o):ae(`tier.${t.tier}`,o),b=t.slots.length>1?`(${Le(t.minPrice,o,this._hass)} \u2013 ${Le(t.maxPrice,o,this._hass)})`:"";return`
        <div class="inspect-main">
          <span class="inspect-dot" style="background-color: ${m};"></span>
          <span class="inspect-time">${g}</span>
          <span class="inspect-price">${ae("planner.average_prefix",o)} ${Le(t.averagePrice,o,this._hass)} ${s}</span>
          ${b?`<span class="inspect-range">${b}</span>`:""}
          <span class="inspect-tag">${f}</span>
        </div>
        <button type="button" class="reset-btn" data-reset-now="true">${ae("inspect.reset_now",o)}</button>
      `}if(!e)return"";let c=!!this._selectedSlotKey,d=Ci(e.start,l,o),u=[];return e.isLowest&&u.push(ae("inspect.lowest_tag",o)),e.isHighest&&u.push(ae("inspect.highest_tag",o)),this._config.show_planner&&a?.keys?.has(e.key)&&u.push(ae("inspect.best_window_tag",o)),`
      <div class="inspect-main">
        <span class="inspect-dot" style="background-color: ${this._tierColorCss(e.tier)};"></span>
        <span class="inspect-time">${d} ${Mi(e.start,e.intervalMinutes)}</span>
        <span class="inspect-price">${Le(e.price,o,this._hass)} ${s}</span>
        ${u.map(h=>`<span class="inspect-tag">${h}</span>`).join("")}
      </div>
      ${c?`<button type="button" class="reset-btn" data-reset-now="true">${ae("inspect.reset_now",o)}</button>`:""}
    `}_clearPeriodHighlightInDom(){let e=this.shadowRoot;if(!e)return;this._selectedPeriodId=null;let t=e.querySelector(".selected-period-group");t&&t.remove(),e.querySelectorAll(".is-period-active, .is-period-dimmed").forEach(n=>{n.classList.remove("is-period-active","is-period-dimmed")}),e.querySelectorAll(".period-chip.active, .planner-bar.active, .kpi-tile.active").forEach(n=>{n.classList.remove("active")})}_updateSelectionDom(e,{lock:t=!0}={}){let n=this.shadowRoot,r=this._renderContext;if(!n||!r)return;this._selectedPeriodId&&this._clearPeriodHighlightInDom(),this._selectedSlotKey=e,t&&(this._lockedSlotKey=e);let a=!!e,o=e&&(r.visibleSlots.find(d=>d.key===e)||r.allSlots.find(d=>d.key===e))||r.defaultSlot;if(!o)return;let s=n.querySelector("[data-inspect-bar]");if(s){s.innerHTML=this._buildInspectBarHtml(o,null);let d=s.querySelector("[data-reset-now]");d&&d.addEventListener("click",()=>{this._updateSelectionDom(null,{lock:!0})})}let l=null;n.querySelectorAll("[data-bar-key]").forEach(d=>{let u=a&&d.getAttribute("data-bar-key")===o.key;d.classList.toggle("is-selected",u),u&&(l=d.getAttribute("data-center-x"))});let c=n.querySelector(".scrub-line");c&&(a&&l!==null?(c.setAttribute("x1",l),c.setAttribute("x2",l),c.classList.remove("is-hidden")):c.classList.add("is-hidden")),n.querySelectorAll(".timeline-segment").forEach(d=>{let u=a&&d.getAttribute("data-slot-key")===o.key;d.classList.toggle("is-selected",u)}),n.querySelectorAll(".kpi-tile[data-slot-key]").forEach(d=>{let u=a&&d.getAttribute("data-slot-key")===o.key;d.classList.toggle("active",u)})}_render(){try{this._renderInternal()}catch(e){this.shadowRoot&&(this.shadowRoot.innerHTML=`
          <ha-card>
            <div style="padding: 16px; color: var(--error-color, #db4437); font-size: 13px;">
              Energy price card render error: ${String(e?.message||e)}
            </div>
          </ha-card>
        `)}}_renderPriceBreakdown(e,t,n){if(!this._config.show_breakdown||!e||typeof e!="object")return"";let r=y=>{if(y==null||y==="")return null;let v=Number(y);return Number.isNaN(v)||!Number.isFinite(v)?null:v},a=r(e.spot_price),o=r(e.grid_tariff),s=r(e.system_tariff),l=r(e.transmission_tariff),c=r(e.electricity_tax),d=r(e.supplier_surcharge),h=s!==null||l!==null?(s||0)+(l||0):null,p=String(e.charge_owner||"").trim(),g=p?`${ae("breakdown.grid_tariff",t)} (${p})`:ae("breakdown.grid_tariff",t),m=[];if(a!==null&&m.push({label:ae("breakdown.spot",t),value:a,color:a<0?"var(--energy-tier-low, var(--success-color, #43a047))":"var(--primary-color)"}),o!==null&&Math.abs(o)>1e-4&&m.push({label:g,value:o,color:"#009688"}),h!==null&&Math.abs(h)>1e-4&&m.push({label:ae("breakdown.system_transmission",t),value:h,color:"#7e57c2"}),c!==null&&Math.abs(c)>1e-4&&m.push({label:ae("breakdown.electricity_tax",t),value:c,color:"#fb8c00"}),d!==null&&Math.abs(d)>1e-4&&m.push({label:ae("breakdown.surcharge",t),value:d,color:"#78909c"}),m.length<2)return"";let f=m.reduce((y,v)=>y+Math.max(0,v.value),0),b=f>0?m.filter(y=>y.value>0).map(y=>`
                <div
                  class="breakdown-segment"
                  style="width: ${(y.value/f*100).toFixed(2)}%; background-color: ${y.color};"
                  title="${wn(y.label)}: ${Le(y.value,t,this._hass)} ${wn(n)}"
                ></div>
              `).join(""):"",_=[];return e.price_area&&_.push(wn(e.price_area)),typeof e.vat_included=="boolean"&&_.push(ae(e.vat_included?"breakdown.vat_included":"breakdown.vat_excluded",t)),`
      <div class="breakdown-card">
        <div class="breakdown-header">
          <span class="breakdown-title">${ae("breakdown.title",t)}</span>
          ${_.length?`<span class="breakdown-meta">${_.join(" \xB7 ")}</span>`:""}
        </div>
        ${b?`<div class="breakdown-bar">${b}</div>`:""}
        <div class="breakdown-items">
          ${m.map(y=>`
            <span class="breakdown-item">
              <span class="breakdown-dot" style="background-color: ${y.color};"></span>
              <span class="breakdown-label">${wn(y.label)}</span>
              <span class="breakdown-val ${y.value<0?"is-negative":""}">${Le(y.value,t,this._hass)}</span>
            </span>
          `).join("")}
        </div>
      </div>
    `}_renderInternal(){if(!this.shadowRoot||!this._hass)return;let e=sc(this._config,this._hass),t=this._hass.states[this._config.entity],n=this._config.title||ae("card.default_title",e);if(!t||t.state==="unavailable"||t.state==="unknown"){this.shadowRoot.innerHTML=`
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
      `;return}let r=t.attributes||{},a=this._resolveLinkedEntities(),o=this._config.currency_suffix||r.unit_of_measurement||ae("unit.currency_per_kwh",e);if(!this._hasStoredWindowHours&&!this._hasAppliedEntityDefaultWindow&&!this._config.has_explicit_window_hours&&a.cheapestWindowEntity){let C=Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours));[1,2,3,4].includes(C)&&(this._windowHours=C,this._hasAppliedEntityDefaultWindow=!0)}let s={low:this._resolveThreshold(a.lowEntity,"absolute_low_price","low_threshold",a.priceLevelEntity),medium:this._resolveThreshold(a.mediumEntity,"absolute_medium_price","medium_threshold",a.priceLevelEntity),high:this._resolveThreshold(a.highEntity,"absolute_high_price","high_threshold",a.priceLevelEntity)},{todayRawSlots:l,tomorrowRawSlots:c,hasTomorrow:d}=this._extractDayDatasets(r),u=this._classifyDaySlots(l,s),h=this._classifyDaySlots(c,s),p=[...u.slots,...h.slots],g=new Date,m=g.getTime(),f=p.find(C=>C.start.getTime()<=m&&m<C.start.getTime()+C.intervalMinutes*6e4)||u.slots[0],b=this._rangeMode==="tomorrow"&&!d?"today":this._rangeMode,_=u.slots;b==="tomorrow"&&d?_=h.slots:b==="both"&&d&&(_=p);let y=new Set(_.map(C=>C.key));if(this._selectedSlotKey&&!y.has(this._selectedSlotKey)&&(this._selectedSlotKey=null,this._lockedSlotKey=null),!_.length){this.shadowRoot.innerHTML=`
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
      `;return}let v=_.some(C=>C.tier==="extreme"),w=b==="tomorrow"?0:m,S=this._findBestUpcomingWindow(_,w,this._windowHours),T=this._groupUpcomingPeriods(_,w),x=new Map;S&&x.set(S.id,S),T.forEach(C=>{x.set(C.id,C)});let M=this._selectedPeriodId&&x.get(this._selectedPeriodId)||null;this._selectedPeriodId&&!M&&(this._selectedPeriodId=null);let k=f&&y.has(f.key)&&f||_[0],E=this._selectedSlotKey&&_.find(C=>C.key===this._selectedSlotKey)||k;this._renderContext={allSlots:p,visibleSlots:_,todaySlots:u.slots,tomorrowSlots:h.slots,currentSlot:f,defaultSlot:k,bestWindow:S,language:e,currencySuffix:o,nowDate:g};let L=Number(t.state),$=Number.isNaN(L)?f?.price:L,N=a.priceLevelEntity?String(this._hass.states[a.priceLevelEntity]?.state||"").toLowerCase():"",I=["low","medium","high","extreme"].includes(N)?N:f?f.tier:"medium",P=_.length?_.reduce((C,j)=>j.price<C.price?j:C,_[0]):null,D=_.length?_.reduce((C,j)=>j.price>C.price?j:C,_[0]):null,R=_.length?_.reduce((C,j)=>C+j.price,0)/_.length:null,V=_.filter(C=>C.start.getTime()+C.intervalMinutes*6e4>m),X=V.length?V.reduce((C,j)=>j.price<C.price?j:C,V[0]):null,Q=b==="both"&&d,F=C=>{let j=Mi(C.start,C.intervalMinutes);return Q?`${Ci(C.start,g,e)} ${j}`:j},J=S?Ci(S.start,g,e):"",H=S&&!qi(S.start,new Date(S.end.getTime()-1e3)),q=S?H?`${J} ${ii(S.start)} - ${Ci(new Date(S.end.getTime()-1e3),g,e)} ${ii(S.end)}`:`${J} ${ii(S.start)} - ${ii(S.end)}`:"",G=this._viewMode==="chart"?`
          <div class="chart-wrapper">
            ${this._renderChartSvg(_,m,S,M,this._selectedSlotKey,s,e,o)}
          </div>
        `:`
          <div class="timeline-wrapper">
            ${b!=="tomorrow"?this._renderTimelineRow(ae("status.today",e),u,m,S?.keys,M?.keys,this._selectedSlotKey,e):""}
            ${b!=="today"&&d?this._renderTimelineRow(ae("status.tomorrow",e),h,m,S?.keys,M?.keys,this._selectedSlotKey,e):""}
          </div>
        `,ne=C=>!!(C&&!M&&this._selectedSlotKey===C.key),ge=this._config.show_kpis?`
        <div class="kpi-grid">
          ${P?`
            <button type="button" class="kpi-tile ${ne(P)?"active":""}" data-slot-key="${P.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-down-bold-circle-outline" style="color: ${this._tierColorCss(P.tier)};"></ha-icon>
                <span>${ae("kpi.lowest",e)}</span>
              </div>
              <div class="kpi-value">${Le(P.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${F(P)}</div>
            </button>
          `:""}
          ${D?`
            <button type="button" class="kpi-tile ${ne(D)?"active":""}" data-slot-key="${D.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-up-bold-circle-outline" style="color: ${this._tierColorCss(D.tier)};"></ha-icon>
                <span>${ae("kpi.highest",e)}</span>
              </div>
              <div class="kpi-value">${Le(D.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${F(D)}</div>
            </button>
          `:""}
          ${b!=="tomorrow"&&X?`
            <button type="button" class="kpi-tile ${ne(X)?"active":""}" data-slot-key="${X.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:clock-check-outline" style="color: ${this._tierColorCss(X.tier)};"></ha-icon>
                <span>${ae("kpi.remaining_lowest",e)}</span>
              </div>
              <div class="kpi-value">${Le(X.price,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${F(X)}</div>
            </button>
          `:R!==null?`
            <div class="kpi-tile static">
              <div class="kpi-label">
                <ha-icon icon="mdi:chart-line-variant"></ha-icon>
                <span>${ae("kpi.average",e)}</span>
              </div>
              <div class="kpi-value">${Le(R,e,this._hass)} ${o}</div>
              <div class="kpi-sub">${ae(b==="tomorrow"?"status.tomorrow":"status.today",e)}</div>
            </div>
          `:""}
        </div>
      `:"",xe=a.cheapestWindowEntity?Math.round(Number(this._hass.states[a.cheapestWindowEntity]?.attributes?.duration_hours)):null,fe=!!(a.inCheapestWindowEntity&&this._hass.states[a.inCheapestWindowEntity]?.state==="on")&&(!xe||xe===this._windowHours),ke=!!(S&&f&&S.keys?.has(f.key)),Te=fe||ke,B=this._config.show_planner?`
        <div class="planner-bar ${this._selectedPeriodId==="best_window"?"active":""} ${Te?"is-live-now":""}">
          <div class="planner-left">
            <div class="planner-title">
              <ha-icon icon="${Te?"mdi:leaf":"mdi:washing-machine"}"></ha-icon>
              <span>${ae("planner.label",e)}</span>
              ${Te?`<span class="planner-active-badge">${ae("planner.active_now",e)}</span>`:""}
            </div>
            <button type="button" class="planner-result" ${S?'data-period-id="best_window"':"disabled"}>
              ${S?`${q} (${ae("planner.average_prefix",e)} ${Le(S.averagePrice,e,this._hass)} ${o})`:ae("planner.no_window",e)}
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
      `:"",pe=this._renderPriceBreakdown(r,e,o),ve=this._config.show_periods&&T.length?`
        <div class="periods-list">
          <div class="periods-title">${ae("blocks.upcoming_title",e)}</div>
          <div class="periods-grid">
            ${T.map(C=>{let j=this._selectedPeriodId===C.id,te=b==="both"&&d?`${C.dayOffset===0?ae("status.today",e):ae("status.tomorrow",e)} `:"";return`
                  <button
                    type="button"
                    class="period-chip ${j?"active":""}"
                    data-period-id="${C.id}"
                  >
                    <span class="period-dot" style="background-color: ${this._tierColorCss(C.tier)};"></span>
                    <span class="period-text">
                      <span class="period-time">${te}${ii(C.start)}\u2013${ii(C.end)}</span>
                      <span class="period-meta">${ae(`tier.${C.tier}`,e)} \xB7 ${ae("planner.average_prefix",e)} ${Le(C.averagePrice,e,this._hass)}</span>
                    </span>
                  </button>
                `}).join("")}
          </div>
        </div>
      `:"",we=this._config.show_legend?`
        <div class="legend-row">
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("low")};"></span>
            ${ae("legend.cheap",e)}${s.low!==null?` <= ${Le(s.low,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("medium")};"></span>
            ${ae("legend.medium",e)}${s.medium!==null?` >= ${Le(s.medium,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("high")};"></span>
            ${ae("legend.expensive",e)}${s.high!==null?` >= ${Le(s.high,e,this._hass)}`:""}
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
                <span class="now-price">${Le($,e,this._hass)}</span>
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
              <button type="button" class="pill-btn ${b==="tomorrow"?"active":""} ${d?"":"disabled"}" data-range="tomorrow" ${d?"":"disabled"}>
                ${ae("status.tomorrow",e)}
              </button>
              <button type="button" class="pill-btn ${b==="both"?"active":""}" data-range="both">
                ${ae("status.both_days",e)}
              </button>
            </div>
            ${d?"":`<span class="pending-note">${ae("status.tomorrow_pending",e)}</span>`}
          </div>

          ${E||M?`<div class="inspect-bar" data-inspect-bar>${this._buildInspectBarHtml(E,M)}</div>`:""}

          ${G}
          ${ge}
          ${B}
          ${pe}
          ${ve}
          ${we}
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
    `,this._bindEvents()}_attachScrubbing(e,t){let n=!1,r=!1,a=!1,o=!1,s=null,l=null,c=null,d=0,u=0,h=null;e.addEventListener("pointerdown",g=>{if(g.pointerType==="mouse"&&g.button!==0)return;let m=t(g.clientX);if(m&&(n=!0,this._isScrubbing=!0,r=!1,a=!1,s=this._lockedSlotKey,l=this._selectedPeriodId,o=!l&&s===m,c=m,d=g.clientX,u=g.clientY,h=g.pointerId,g.pointerType==="mouse")){try{e.setPointerCapture(g.pointerId)}catch{}this._updateSelectionDom(m,{lock:!0})}}),e.addEventListener("pointermove",g=>{if(n){if(h!==null&&g.pointerId!==h)return;let m=Math.abs(g.clientX-d),f=Math.abs(g.clientY-u);if(!r&&m>6&&m>=f){r=!0;try{e.setPointerCapture(g.pointerId)}catch{}c&&this._updateSelectionDom(c,{lock:!0})}if(r||g.pointerType==="mouse"){g.cancelable&&g.preventDefault();let b=t(g.clientX);b&&b!==this._selectedSlotKey&&(a=!0,this._updateSelectionDom(b,{lock:!0}))}return}if(g.pointerType==="mouse"&&!this._selectedPeriodId){let m=t(g.clientX);m&&m!==this._selectedSlotKey&&this._updateSelectionDom(m,{lock:!1})}}),e.addEventListener("pointerleave",g=>{g.pointerType==="mouse"&&!n&&!this._selectedPeriodId&&this._selectedSlotKey!==this._lockedSlotKey&&this._updateSelectionDom(this._lockedSlotKey,{lock:!1})});let p=g=>{if(!(!n||h!==null&&g.pointerId!==h)){if(h!==null)try{e.hasPointerCapture?.(h)&&e.releasePointerCapture(h)}catch{}if(g.type==="pointercancel"?l?(this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=l,this._render()):this._selectedSlotKey!==s&&this._updateSelectionDom(s,{lock:!0}):g.type==="pointerup"&&!a&&!r&&(o?this._updateSelectionDom(null,{lock:!0}):c&&this._updateSelectionDom(c,{lock:!0})),n=!1,this._isScrubbing=!1,r=!1,c=null,h=null,this._hasDeferredRender){this._hasDeferredRender=!1;let m=this._computeStateSignature();m!==this._lastStateSignature&&(this._lastStateSignature=m,this._render())}}};e.addEventListener("pointerup",p),e.addEventListener("pointercancel",p),e.addEventListener("lostpointercapture",p)}_bindEvents(){let e=this.shadowRoot,t=this._renderContext;if(!e)return;e.querySelectorAll("[data-view]").forEach(r=>{r.addEventListener("click",()=>{this._viewMode=r.getAttribute("data-view"),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-range]").forEach(r=>{r.addEventListener("click",()=>{r.disabled||(this._rangeMode=r.getAttribute("data-range"),this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._savePreferences(),this._render())})}),e.querySelectorAll("[data-window-hours]").forEach(r=>{r.addEventListener("click",()=>{this._windowHours=Number(r.getAttribute("data-window-hours")),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-reset-now]").forEach(r=>{r.addEventListener("click",()=>{this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._render()})}),e.querySelectorAll("[data-period-id]").forEach(r=>{r.addEventListener("click",()=>{if(r.disabled)return;let a=r.getAttribute("data-period-id");this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=this._selectedPeriodId===a?null:a,this._render()})}),e.querySelectorAll(".kpi-tile[data-slot-key]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-slot-key"),s=!this._selectedPeriodId&&this._lockedSlotKey===a?null:a;this._updateSelectionDom(s,{lock:!0}),s===null&&r.blur()})});let n=e.querySelector(".price-svg");if(n&&this._chartGeometry&&t?.visibleSlots?.length){let{svgWidth:r,paddingLeft:a,plotWidth:o,slotCount:s}=this._chartGeometry;this._attachScrubbing(n,l=>{let c=n.getBoundingClientRect();if(!c.width)return null;let u=((l-c.left)/c.width*r-a)/o,h=Math.min(s-1,Math.max(0,Math.floor(u*s)));return t.visibleSlots[h]?.key||null}),e.querySelectorAll(".bar-group").forEach(l=>{l.addEventListener("keydown",c=>{if(c.key==="Enter"||c.key===" "){c.preventDefault();let d=l.getAttribute("data-slot-key"),u=!this._selectedPeriodId&&this._lockedSlotKey===d;this._updateSelectionDom(u?null:d,{lock:!0})}})})}e.querySelectorAll(".timeline-ribbon").forEach(r=>{let o=Number(r.getAttribute("data-day-offset"))===1?t?.tomorrowSlots:t?.todaySlots;o?.length&&this._attachScrubbing(r,s=>{let l=r.getBoundingClientRect();if(!l.width)return null;let c=(s-l.left)/l.width,d=Math.min(o.length-1,Math.max(0,Math.floor(c*o.length)));return o[d]?.key||null})})}};customElements.get("mj-energy-price-card")||customElements.define("mj-energy-price-card",Ir);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-energy-price-card")||window.customCards.push({type:"mj-energy-price-card",name:"MJ Energy price card",description:"Interactive native-look electricity price chart and timeline with GUI configuration, hybrid thresholds, live threshold lines, period highlighting, and cheapest window planner.",preview:!0});var dc=/^[a-z][a-z0-9_]*(\.[a-z0-9_]+){2,}$/i,uc=new Set(["com","org","net","tv","dk","se","no","de","uk","eu","io","app","apps","android","androidtv","atv","google","googleplay","livingroom","leanback","dtv","osat","ninja","client","mobile","player","release"]),ht={"com.netflix.ninja":{name:"Netflix",icon:"mdi:netflix"},"com.netflix.mediaclient":{name:"Netflix",icon:"mdi:netflix"},"com.google.android.youtube.tv":{name:"YouTube",icon:"mdi:youtube"},"com.google.android.youtube.tvkids":{name:"YouTube Kids",icon:"mdi:youtube"},"com.google.android.youtube.tvmusic":{name:"YouTube Music",icon:"mdi:youtube"},"com.google.android.youtube":{name:"YouTube",icon:"mdi:youtube"},"com.disney.disneyplus":{name:"Disney+",icon:"mdi:television-play"},"com.amazon.amazonvideo.livingroom":{name:"Prime Video",icon:"mdi:television-play"},"com.amazon.avod.thirdpartyclient":{name:"Prime Video",icon:"mdi:television-play"},"com.wbd.stream":{name:"Max",icon:"mdi:television-play"},"com.hbo.hbonow":{name:"Max",icon:"mdi:television-play"},"com.apple.atve.androidtv.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.apple.atve.sony.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.spotify.tv.android":{name:"Spotify",icon:"mdi:spotify"},"com.plexapp.android":{name:"Plex",icon:"mdi:plex"},"org.jellyfin.androidtv":{name:"Jellyfin",icon:"mdi:television-play"},"org.xbmc.kodi":{name:"Kodi",icon:"mdi:kodi"},"tv.twitch.android.app":{name:"Twitch",icon:"mdi:twitch"},"com.skyshowtime.skyshowtime.google":{name:"SkyShowtime",icon:"mdi:television-play"},"com.discovery.dplus":{name:"Discovery+",icon:"mdi:television-play"},"tv.pluto.android":{name:"Pluto TV",icon:"mdi:television-play"},"com.valvesoftware.steamlink":{name:"Steam Link",icon:"mdi:steam"},"com.nvidia.geforcenow":{name:"GeForce NOW",icon:"mdi:gamepad-variant"},"dk.dr.drtv":{name:"DRTV",icon:"mdi:television-classic"},"dk.dr.tv":{name:"DRTV",icon:"mdi:television-classic"},"dk.tv2.tv2play":{name:"TV 2 Play",icon:"mdi:television-play"},"dk.tv2.play":{name:"TV 2 Play",icon:"mdi:television-play"},"com.viaplay.android":{name:"Viaplay",icon:"mdi:television-play"},"dk.yousee.tv":{name:"YouSee TV",icon:"mdi:television-classic"},"dk.norlys.play":{name:"Norlys Play",icon:"mdi:television-play"},"com.allente.tv":{name:"Allente",icon:"mdi:television-classic"},"se.svt.android.svtplay":{name:"SVT Play",icon:"mdi:television-classic"},"no.nrk.tv":{name:"NRK TV",icon:"mdi:television-classic"},"com.dazn":{name:"DAZN",icon:"mdi:television-play"},"com.sony.dtv.livingdecor":{name:"Living Decor",icon:"mdi:image-frame"},"com.sony.dtv.tvx":{name:"Live TV",icon:"mdi:television-classic"},"com.sony.dtv.osat.video":{name:"Media Player",icon:"mdi:play-box-outline"},"com.sony.dtv.braviasyncmenu":{name:"BRAVIA Sync",icon:"mdi:hdmi-port"},"com.sony.dtv.settings":{name:"Settings",icon:"mdi:cog"},"com.google.android.tv":{name:"Live TV",icon:"mdi:television-classic"},"com.google.android.tvlauncher":{name:"Home",icon:"mdi:home"},"com.google.android.apps.tv.launcherx":{name:"Google TV",icon:"mdi:home"},"com.google.android.backdrop":{name:"Ambient mode",icon:"mdi:image-frame"},"com.google.android.videos":{name:"Google TV",icon:"mdi:movie-open-outline"},"com.google.android.apps.mediashell":{name:"Chromecast",icon:"mdi:cast-connected"},"com.android.vending":{name:"Google Play",icon:"mdi:google-play"},"com.android.tv.settings":{name:"Settings",icon:"mdi:cog"}};function xn(i){let e=String(i||"").trim();return!!e&&dc.test(e)}function hc(i){let e=String(i||"").trim();if(!e)return"";let t=ht[e.toLowerCase()];if(t)return t.name;let n=e.split(".").filter(Boolean),r="";for(let o=n.length-1;o>=0;o-=1){let s=n[o];if(!uc.has(s.toLowerCase())){r=s;break}}r||(r=n[n.length-1]||e);let a=r.replace(/[_-]+/g," ").replace(/([a-z])([A-Z])/g,"$1 $2").trim();return a?a.charAt(0).toUpperCase()+a.slice(1):e}function mo(i){let e=String(i?.entity_picture_local||i?.entity_picture||"").trim();return!e||e.toLowerCase()==="none"?"":e}function pc(i,e){if(!i?.states||!i?.entities)return{activity:"",pictureUrl:""};let t=i.entities[e],n=t?.device_id||null,r=t?.area_id||(n?i.devices?.[n]?.area_id:null)||null,a="",o="",s="",l="";for(let[c,d]of Object.entries(i.states)){if(!d||c===e)continue;let u=c.startsWith("remote."),h=c.startsWith("media_player.");if(!u&&!h)continue;let p=i.entities[c],g=p?.platform==="androidtv_remote",m=!!(n&&p?.device_id===n),f=p?.area_id||(p?.device_id?i.devices?.[p.device_id]?.area_id:null)||null,b=!!(r&&f===r&&g);if(!m&&!b)continue;let _=String(d.state||"").toLowerCase();if(["off","standby","unavailable","unknown"].includes(_))continue;let y=d.attributes||{},v=u?String(y.current_activity||"").trim():String(y.app_name||y.source||"").trim(),w=mo(y);m?(!a&&v&&(a=v),!o&&w&&(o=w)):b&&(!s&&v&&(s=v),!l&&w&&(l=w))}return{activity:a||s,pictureUrl:o||l}}var po=new WeakMap;function mc(i,e){if(!i||!e)return{activity:"",pictureUrl:""};let t=po.get(i);if(t||(t=new Map,po.set(i,t)),t.has(e))return t.get(e);let n=pc(i,e);return t.set(e,n),n}function Vt(i,e,t){let n=i?.states?.[e]?.attributes||{},r=String(t||"").trim(),a=String(n.app_id||"").trim(),o=r.toLowerCase(),s=a.toLowerCase(),l=mo(n),c=()=>mc(i,e),d=()=>l||c().pictureUrl;if(xn(r)){let p=c(),g=p.activity;if(g&&!xn(g)){let m=ht[o]||ht[s]||null;return{name:g,icon:m?.icon||"mdi:television-play",pictureUrl:l||p.pictureUrl,isPackageMapped:!0}}}if(o&&ht[o])return{name:ht[o].name,icon:ht[o].icon,pictureUrl:d(),isPackageMapped:!0};if(s&&ht[s])return!r||xn(r)?{name:ht[s].name,icon:ht[s].icon,pictureUrl:d(),isPackageMapped:!0}:{name:r,icon:ht[s].icon,pictureUrl:d(),isPackageMapped:!1};if(xn(r)){let p=c(),g=p.activity;if(g){let m=g.toLowerCase();if(ht[m])return{name:ht[m].name,icon:ht[m].icon,pictureUrl:l||p.pictureUrl,isPackageMapped:!0}}return{name:hc(r),icon:"mdi:apps",pictureUrl:l||p.pictureUrl,isPackageMapped:!0}}let u=c(),h=u.activity?ht[u.activity.toLowerCase()]:null;return{name:r,icon:h?.icon||null,pictureUrl:l||u.pictureUrl,isPackageMapped:!1}}var Nr={en:{"card.name":"MJ Media player card","card.description":"State-aware native-style card for TVs, smart displays, and standalone media players.","state.off":"Off","state.standby":"Standby","state.idle":"Idle","state.on":"On","state.playing":"Playing","state.paused":"Paused","state.buffering":"Buffering","state.unavailable":"Unavailable","state.unknown":"Unknown","action.turn_on":"Turn on","action.turn_off":"Turn off","action.play":"Play","action.pause":"Pause","action.stop":"Stop","action.previous":"Previous","action.next":"Next","action.mute":"Mute","action.unmute":"Unmute","action.volume":"Volume","action.volume_down":"Volume down","action.volume_up":"Volume up","action.source":"Source","editor.entity":"Media player entity","editor.name":"Name (optional)","editor.show_source_picker":"Show source selector"},da:{"card.name":"MJ Medieafspiller-kort","card.description":"Tilstandsbevidst kort til TV, smart displays og medieafspillere.","state.off":"Slukket","state.standby":"Standby","state.idle":"Inaktiv","state.on":"T\xE6ndt","state.playing":"Afspiller","state.paused":"Sat p\xE5 pause","state.buffering":"Indl\xE6ser","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","action.turn_on":"T\xE6nd","action.turn_off":"Sluk","action.play":"Afspil","action.pause":"Pause","action.stop":"Stop","action.previous":"Forrige","action.next":"N\xE6ste","action.mute":"Sl\xE5 lyd fra","action.unmute":"Sl\xE5 lyd til","action.volume":"Lydstyrke","action.volume_down":"Skru ned","action.volume_up":"Skru op","action.source":"Kilde","editor.entity":"Medieafspiller-entitet","editor.name":"Navn (valgfrit)","editor.show_source_picker":"Vis kildev\xE6lger"}},gc=1,_o=4,fc=8,_c=16,bc=32,yc=128,vc=256,wc=1024,xc=2048,Sc=4096,kc=16384,go=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,Wi=new Map,Ec=5*60*1e3;function Tc(i){let e=Wi.get(i);return e?Date.now()-e>Ec?(Wi.delete(i),!1):!0:!1}function Ac(i){i&&(Wi.size>100&&Wi.clear(),Wi.set(i,Date.now()))}function $c(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ke(i,e="en"){return(Nr[e]||Nr.en)[i]??Nr.en[i]??i}function Ui(i){return String(i??"").toLowerCase().replace(/[^a-z0-9æøå]+/g,"")}function $e(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function xt(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function fo(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let n=t?.device_id||null,r=new Set;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;if(a.area_id)return a.area_id;n=a.parent_device_id||a.via_device_id||null}return null}function Mc(i,e,t){let n=i?.attributes||{};if(n.icon)return n.icon;let r=String(n.device_class||"").toLowerCase();return r==="tv"?t?"mdi:television":"mdi:television-off":r==="receiver"?"mdi:audio-video":e?.platform==="cast"?t?"mdi:cast-connected":"mdi:cast":t?"mdi:speaker":"mdi:speaker-off"}function Cc(i,e){let t=fo(i,e);if(!t||!i?.states)return null;for(let[n,r]of Object.entries(i.states)){if(!n.startsWith("media_player.")||n===e||!r)continue;let a=r.attributes||{};if(a.device_class==="tv"||fo(i,n)!==t||!(Number(a.supported_features||0)&_o))continue;let s=String(a.source||"").trim(),l=String(a.media_title||a.app_name||"").trim();if(s&&go.test(s)||l&&go.test(l))return n}return null}function Lc(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,c=h=>{let p=i.getBoundingClientRect(),g=p.width>0?Math.max(0,Math.min(1,(h-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+g*(n-t))},d=h=>{let p=Math.max(t,Math.min(n,Number(h))),g=n>t?(p-t)/(n-t):0,m=g*100;return i.style.setProperty("--slider-pct",`${m.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",h=>{if(!(r||h.button>0))if(h.stopPropagation(),o=h.pointerId,s=h.clientX,l=h.clientY,h.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let p=d(c(h.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==o||a==="idle"||a==="cancelled")return;let p=h.clientX-s,g=h.clientY-l;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){h.stopPropagation();let m=d(c(h.clientX));e.onInput?.(m)}});let u=(h,p)=>{if(h.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!p){let m=d(c(h.clientX));e.onCommit?.(m)}e.onDragEnd?.()}else if(g==="pending"&&!p){let m=d(c(h.clientX));e.onInput?.(m),e.onCommit?.(m)}};i.addEventListener("pointerup",h=>u(h,!1)),i.addEventListener("pointercancel",h=>u(h,!0)),i.addEventListener("lostpointercapture",h=>{a==="dragging"&&h.pointerId===o&&u(h,!0)}),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(r)return;let p=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let m=d(p+g);e.onInput?.(m),e.onCommit?.(m)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let m=d(p-g);e.onInput?.(m),e.onCommit?.(m)}})}var Pr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._isDraggingVolume=!1,this._hasPendingRender=!1,this._volumeCommitTimer=null,this._hassThrottleTimer=null,this._closeDropdownMenu=null}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"media_player"}}},{name:"name",selector:{text:{}}},{name:"show_source_picker",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ke(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("media_player."))||"",name:"",show_source_picker:!0}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-media-player-card");this._closeSourceMenu(),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._config={name:"",show_source_picker:!0,...e},this._lastRenderSignature="",this._hass&&this._evaluateAndRender(!0)}connectedCallback(){this._config?.entity&&this._hass&&this._evaluateAndRender(!0)}disconnectedCallback(){this._closeSourceMenu(),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._isDraggingVolume=!1,this._hasPendingRender=!1}set hass(e){if(this._hass=e,!(!this._config?.entity||!this.isConnected)){if(this._isDraggingVolume||this._closeDropdownMenu){this._hasPendingRender=!0;return}if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingVolume&&!this._closeDropdownMenu&&this._evaluateAndRender(!1)},150))}}_evaluateAndRender(e=!1){let t=this._collectSnapshot(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){let e=this._hass?.states?.[this._config?.entity]?.state||"off";return["on","playing","paused","buffering"].includes(e)?3:1}getGridOptions(){return{columns:6,min_columns:6,rows:"auto"}}_collectSnapshot(){let e=this._hass,t=this._config,n=$c(t,e),r=t.entity,a=e?.states?.[r]||null,o=e?.entities?.[r]||null,s=a?.attributes||{},l=String(a?.state||"unavailable").toLowerCase(),c=l==="unavailable"||l==="unknown",d=l==="playing",u=l==="paused",h=l==="buffering",p=d||u||h||l==="on",g=String(s.device_class||"").toLowerCase()==="tv",m=Number(s.supported_features||0),f=(m&yc)!==0,b=(m&vc)!==0,_=(m&kc)!==0,y=(m&gc)!==0,v=(m&Sc)!==0,w=(m&_c)!==0,S=(m&bc)!==0,T=(m&xc)!==0,x=r,M=a,k=m;if(p&&g){let me=Cc(e,r);me&&e?.states?.[me]&&(x=me,M=e.states[me],k=Number(M.attributes?.supported_features||0))}let E=M?.attributes||{},L=(k&_o)!==0,$=(k&wc)!==0,N=(k&fc)!==0,I=Number(E.volume_level),P=E.volume_level!==void 0&&E.volume_level!==null&&!Number.isNaN(I),D=P?Math.max(0,Math.min(100,Math.round(I*100))):0,R=!!E.is_volume_muted,V=String(s.media_title||"").trim(),X=String(s.app_name||"").trim(),Q=String(s.source||"").trim(),F=g?Vt(e,r,V):{name:V,icon:null},J=g?Vt(e,r,X):{name:X,icon:null},H=g?Vt(e,r,Q):{name:Q,icon:null},q=t.name||s.friendly_name||r,G=Mc(a,o,p),ne=p&&!s.icon&&(F.icon||J.icon||H.icon)||G,ge=Ke(`state.${l}`,n),xe=s.entity_picture_local||s.entity_picture||g&&(F.pictureUrl||J.pictureUrl||H.pictureUrl)||"",fe=String(xe||"").trim(),ke=fe&&fe.toLowerCase()!=="none"&&!Tc(fe)?fe:"",Te=F.name||V,B=String(s.media_artist||s.media_series_title||s.media_album_name||"").trim(),pe=J.name||X,ve=Q,we=H.name||Q,C=Array.isArray(s.source_list)?s.source_list.filter(me=>typeof me=="string"&&me.trim()):[],j=_||y||v,te=t.show_source_picker!==!1&&T&&C.length>0,he=Ui(Te),ee=Ui(B),le=Ui(pe),W=Ui(we),Z=Ui(q),se=!he||W&&he===W||le&&he===le||Z&&he===Z,ye=d||u||h?ge:!te&&we&&W!==Z?we:"",Se="",Ae="";if(se)te?(Se="",Ae=ye?"":ge):(Se=we||pe||"",Ae=Se&&Se!==ge?ge:Se?"":ge);else{Se=Te;let me=[];B&&ee!==he&&me.push(B),!te&&pe&&le!==he&&le!==ee?me.push(pe):!te&&we&&W!==he&&W!==ee&&me.push(we),Ae=me.join(" \xB7 ")}return{language:n,entityId:r,isTv:g,displayName:q,icon:ne,rawState:l,stateLabel:ge,isUnavailable:c,isActive:p,isPlaying:d,isPaused:u,isBuffering:h,pictureUrl:ke,activeBadge:ye,primaryLine:Se,secondaryLine:Ae,supportsTurnOn:f,supportsTurnOff:b,supportsPlay:_,supportsPause:y,supportsStop:v,supportsPrevious:w,supportsNext:S,canControlPlayback:j,showSourcePicker:te,currentSource:ve,currentSourceLabel:we,sourceList:C,volumeEntityId:x,supportsVolumeSet:L,supportsVolumeStep:$,supportsVolumeMute:N,hasNumericVolume:P,volumePercent:D,isMuted:R}}_computeSignature(e=null){let t=e||this._collectSnapshot();return[t.language,t.displayName,t.icon,t.rawState,t.pictureUrl,t.activeBadge,t.primaryLine,t.secondaryLine,t.supportsTurnOn?1:0,t.supportsTurnOff?1:0,t.canControlPlayback?1:0,t.supportsPrevious?1:0,t.supportsNext?1:0,t.showSourcePicker?1:0,t.currentSource,t.sourceList.join(","),t.volumeEntityId,t.supportsVolumeSet?1:0,t.supportsVolumeStep?1:0,t.supportsVolumeMute?1:0,t.hasNumericVolume?t.volumePercent:-1,t.isMuted?1:0].join("|")}_closeSourceMenu(){if(typeof this._closeDropdownMenu=="function"){let t=this._closeDropdownMenu;this._closeDropdownMenu=null,t()}let e=this.shadowRoot?.getElementById("source-trigger-btn");e&&(e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"))}_openSourceMenu(e,t){if(this._closeSourceMenu(),!e||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;let n=t.sourceList.map(r=>{let a=t.isTv?Vt(this._hass,t.entityId,r):{name:r,icon:null};return{value:r,label:a.name||r,icon:a.icon||""}});this._closeDropdownMenu=vn({hostElement:this,triggerElement:e,items:n,selectedValue:t.currentSource,ariaLabel:Ke("action.source",t.language),onSelect:r=>{!r||r===t.currentSource||(xt("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:r}))},onClose:()=>{this._closeDropdownMenu=null,this._hasPendingRender&&this.isConnected&&!this._isDraggingVolume&&(this._hasPendingRender=!1,this._evaluateAndRender(!1))}})}_openMoreInfo(){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(e=null){if(!this.shadowRoot||!this._config?.entity)return;let t=e||this._collectSnapshot();this._closeSourceMenu();let n=t.isMuted?"mdi:volume-off":t.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",r=t.isPlaying?t.supportsPause?"mdi:pause":"mdi:stop":"mdi:play",a=t.isPlaying?t.supportsPause?Ke("action.pause",t.language):Ke("action.stop",t.language):Ke("action.play",t.language),o=t.isActive?`
        <div class="active-header" id="player-header" role="button" tabindex="0" aria-label="${$e(t.displayName)}">
          <span class="art-slot" id="art-slot">
            ${t.pictureUrl?`<img class="art-img" id="art-img" src="${$e(t.pictureUrl)}" alt="" />`:`<span class="active-icon"><ha-icon icon="${$e(t.icon)}"></ha-icon></span>`}
          </span>
          <div class="active-meta">
            <div class="active-title-row">
              <span class="player-name">${$e(t.displayName)}</span>
              ${t.activeBadge?`<span class="state-chip ${t.isPlaying?"is-playing":""}">${$e(t.activeBadge)}</span>`:""}
            </div>
            ${t.primaryLine?`<span class="media-primary">${$e(t.primaryLine)}</span>`:""}
            ${t.secondaryLine?`<span class="media-secondary">${$e(t.secondaryLine)}</span>`:""}
          </div>
          ${t.supportsTurnOff?`
                <button
                  type="button"
                  class="icon-btn power-off-btn"
                  id="power-off-btn"
                  aria-label="${$e(Ke("action.turn_off",t.language))}"
                  title="${$e(Ke("action.turn_off",t.language))}"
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
                                aria-label="${$e(Ke("action.previous",t.language))}"
                              >
                                <ha-icon icon="mdi:skip-previous"></ha-icon>
                              </button>
                            `:""}
                        <button
                          type="button"
                          class="icon-btn play-btn"
                          id="play-pause-btn"
                          aria-label="${$e(a)}"
                        >
                          <ha-icon icon="${r}"></ha-icon>
                        </button>
                        ${t.supportsNext?`
                              <button
                                type="button"
                                class="icon-btn"
                                id="next-btn"
                                aria-label="${$e(Ke("action.next",t.language))}"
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
                        aria-label="${$e(Ke("action.source",t.language))}"
                      >
                        <ha-icon class="source-lead-icon" icon="mdi:import"></ha-icon>
                        <span class="source-trigger-label">${$e(t.currentSourceLabel||Ke("action.source",t.language))}</span>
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
                        aria-label="${$e(Ke(t.isMuted?"action.unmute":"action.mute",t.language))}"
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
                  aria-label="${$e(Ke("action.volume",t.language))}"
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
                    aria-label="${$e(Ke("action.volume_down",t.language))}"
                  >
                    <ha-icon icon="mdi:volume-minus"></ha-icon>
                  </button>
                  ${t.supportsVolumeMute?`
                        <button
                          type="button"
                          class="step-btn ${t.isMuted?"is-muted":""}"
                          id="mute-btn"
                          aria-label="${$e(Ke(t.isMuted?"action.unmute":"action.mute",t.language))}"
                        >
                          <ha-icon icon="${t.isMuted?"mdi:volume-off":"mdi:volume-mute"}"></ha-icon>
                        </button>
                      `:""}
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-up-btn"
                    aria-label="${$e(Ke("action.volume_up",t.language))}"
                  >
                    <ha-icon icon="mdi:volume-plus"></ha-icon>
                  </button>
                </div>
              `:""}
      `:`
        <div class="idle-row" id="player-header" role="button" tabindex="0" aria-label="${$e(t.displayName)}">
          <span class="idle-icon ${t.isUnavailable?"is-unavailable":""}">
            <ha-icon icon="${$e(t.icon)}"></ha-icon>
          </span>
          <div class="idle-meta">
            <span class="player-name">${$e(t.displayName)}</span>
            <span class="player-state">${$e(t.stateLabel)}</span>
          </div>
          ${t.supportsTurnOn&&!t.isUnavailable?`
                <button
                  type="button"
                  class="icon-btn power-on-btn"
                  id="power-on-btn"
                  aria-label="${$e(Ke("action.turn_on",t.language))}"
                  title="${$e(Ke("action.turn_on",t.language))}"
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
    `,this._bindEvents(t)}_bindEvents(e){let t=this.shadowRoot.getElementById("player-header");t?.addEventListener("click",s=>{s.target.closest("button")||(xt("selection"),this._openMoreInfo())}),t?.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),xt("selection"),this._openMoreInfo())});let n=this.shadowRoot.getElementById("art-img");n&&e.pictureUrl&&n.addEventListener("error",()=>{Ac(e.pictureUrl);let s=this.shadowRoot?.getElementById("art-slot");s&&(s.innerHTML=`<span class="active-icon"><ha-icon icon="${$e(e.icon)}"></ha-icon></span>`)}),this.shadowRoot.getElementById("power-on-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","turn_on",{entity_id:e.entityId})}),this.shadowRoot.getElementById("power-off-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),this.shadowRoot.getElementById("prev-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),this.shadowRoot.getElementById("play-pause-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light");let l=e.isPlaying?e.supportsPause?"media_pause":"media_stop":e.supportsPlay?"media_play":"media_play_pause";this._hass?.callService("media_player",l,{entity_id:e.entityId})}),this.shadowRoot.getElementById("next-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId})});let r=this.shadowRoot.getElementById("source-trigger-btn");r?.addEventListener("click",s=>{s.stopPropagation(),xt("selection"),this._closeDropdownMenu?this._closeSourceMenu():this._openSourceMenu(r,e)}),this.shadowRoot.getElementById("mute-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.volumeEntityId,is_volume_muted:!e.isMuted})}),this.shadowRoot.getElementById("vol-down-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","volume_down",{entity_id:e.volumeEntityId})}),this.shadowRoot.getElementById("vol-up-btn")?.addEventListener("click",s=>{s.stopPropagation(),xt("light"),this._hass?.callService("media_player","volume_up",{entity_id:e.volumeEntityId})});let a=this.shadowRoot.getElementById("volume-slider"),o=this.shadowRoot.getElementById("vol-pct");if(a){let s=l=>{let c=Math.max(0,Math.min(1,Number(l)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.volumeEntityId,volume_level:Number(c.toFixed(2))})};Lc(a,{min:0,max:100,onDragStart:()=>{this._isDraggingVolume=!0},onInput:l=>{o&&(o.textContent=`${l}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,s(Number(a.getAttribute("data-value")??l))},120))},onCommit:l=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),s(l)},onDragEnd:()=>{this._isDraggingVolume=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._lastRenderSignature=this._computeSignature(),this._render())}})}}};customElements.get("mj-media-player-card")||customElements.define("mj-media-player-card",Pr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-media-player-card")||window.customCards.push({type:"mj-media-player-card",name:"MJ Media player card",description:"State-aware native-style card for TVs, smart displays, and standalone media players.",preview:!0});var bo="mj_navbar_paused_media_v1",yo="mj_navbar_tv_passthrough_v1",Rr=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,Ic=/\b(tv|e?arc|optical|hdmi|line[- ]?in)\b/i,Dr=new Map;function Nc(){let i=new Map;try{let e=window.localStorage?.getItem(bo);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a?.pausedSinceMs||0);Number.isFinite(o)&&o>0&&n-o<=864e5&&i.set(r,{pausedSinceMs:o,mediaKey:String(a?.mediaKey||"")})}}catch{}return i}function vo(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())r&&e-r.pausedSinceMs<=864e5&&(t[n]={pausedSinceMs:r.pausedSinceMs,mediaKey:r.mediaKey||""});window.localStorage?.setItem(bo,JSON.stringify(t))}catch{}}function Pc(){let i=new Map;try{let e=window.localStorage?.getItem(yo);if(!e)return i;let t=JSON.parse(e),n=Date.now();if(t&&typeof t=="object")for(let[r,a]of Object.entries(t)){let o=Number(a||0);Number.isFinite(o)&&o>0&&n-o<=144e5&&i.set(r,o)}}catch{}return i}function wo(i){try{let e=Date.now(),t={};for(let[n,r]of i.entries())e-r<=144e5&&(t[n]=r);window.localStorage?.setItem(yo,JSON.stringify(t))}catch{}}var mi=Nc(),gi=Pc();function Sn(i){if(!i||i.isTv)return!1;let e=String(i.source||"").trim(),t=String(i.mediaTitle||"").trim(),n=String(i.appName||"").trim();if(e&&Rr.test(e)||t&&Rr.test(t)||n&&Rr.test(n))return!0;if(!i.mediaArtist&&!(i.mediaDuration>0)){let r=`${e} ${t}`.trim();if(r&&Ic.test(r))return!0}return!1}function Gi(i){return Dr.get(i)||null}function Rc(i,e){Dr.set(i,e)}function jt(i){Dr.delete(i)}function ni(i,e,t=""){let n=mi.get(i);n&&n.pausedSinceMs===e&&n.mediaKey===t||(mi.set(i,{pausedSinceMs:e,mediaKey:t}),vo(mi))}function Ki(i){mi.has(i)&&(mi.delete(i),vo(mi))}function qt(i){i&&(jt(i),Ki(i))}function kn(i,e){if(!Array.isArray(i)||i.length<2)return;let t=new Map;for(let n of i){if(!n||e?.has(n.entityId)||!(n.isPlaying||n.isBuffering))continue;let r=String(n.mediaTitle||"").trim().toLowerCase();r&&(t.has(r)||t.set(r,new Set),t.get(r).add(n.entityId))}if(t.size!==0)for(let n of i){if(!n||e?.has(n.entityId)||n.isPlaying||n.isBuffering||n.isTvOn||!n.isIdleState&&!n.isPaused||n.hasOwnMediaTitle)continue;let r=String(n.mediaTitle||"").trim().toLowerCase();if(!r)continue;let a=t.get(r);if(!a)continue;let o=!1;for(let s of a)if(s!==n.entityId){o=!0;break}o&&(qt(n.entityId),e?.add(n.entityId))}}function En(i,e=Date.now()){let t=gi.get(i)||0;gi.set(i,e),(!t||e-t>=6e4)&&wo(gi)}function xo(i){gi.has(i)&&(gi.delete(i),wo(gi))}function Dc(i,e=Date.now()){let t=gi.get(i)||0;return t?e-t>144e5?(xo(i),!1):!0:!1}function Tn({entityId:i,stateObject:e,isTv:t,isIdleState:n,isTvPassthrough:r,mediaTitle:a,mediaArtist:o,mediaDuration:s,nowMs:l=Date.now()}){let c=Gi(i),d=e?.attributes||{};if(!t&&!c&&(r||Dc(i,l)))return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let u=mi.get(i)||null,h=!!(u&&l-u.pausedSinceMs<=18e4);if(n&&!c&&!h)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};if(!a&&!c)return{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null};let p=e?.last_changed?Date.parse(e.last_changed):0,g=Number.isFinite(p)&&p>0?p:0,m=`${a}|${o}|${Math.round(Number(d.media_position||0))}|${d.media_position_updated_at||""}`,f=u&&(!u.mediaKey||u.mediaKey===m)?u.pausedSinceMs:0;if(!f){if(c)f=g>=c.lastActiveAt-1e4?Math.min(l,g):l;else{let b=Number(d.media_position||0),_=d.media_position_updated_at?Date.parse(d.media_position_updated_at):0;if(Number.isFinite(_)&&_>0){if(s>0){let y=_+Math.max(0,s-Math.max(0,b))*1e3+3e4;if(l-y>18e4)return ni(i,y,m),jt(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}else if(l-_>18e4&&g>_+3e4)return ni(i,_,m),jt(i),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}}f=g>0?Math.min(l,g):0}f>0&&ni(i,f,m)}return!f||l-f>18e4?(jt(i),f>0&&ni(i,f,m),{isActive:!1,pausedExpiresAt:0,cachedSnapshot:null}):{isActive:!0,pausedExpiresAt:f+18e4,cachedSnapshot:c}}function An(i,e=Date.now()){i&&((i.isPlaying||i.isBuffering)&&!i.isTvPassthrough?(xo(i.entityId),Ki(i.entityId),Rc(i.entityId,{mediaTitle:i.mediaTitle||"",mediaArtist:i.mediaArtist||"",pictureUrl:i.pictureUrl||"",source:i.source||"",lastActiveAt:e})):i.isTvOn&&Ki(i.entityId))}function $n(i){let e=0;if(Array.isArray(i))for(let t of i)t?.isPaused&&t.pausedExpiresAt>0&&(e===0||t.pausedExpiresAt<e)&&(e=t.pausedExpiresAt);return e}var Oc=1,jc=2,Hc=4,Fc=8,Bc=16,zc=32,Vc=256,qc=2048,Uc=32768,Wc=262144,Kc=524288,Or="mj_music_card_selected_player",jr="mj_music_card_speaker_order",Hr="mj_music_card_recent_searches",So="mj_music_card_library_view",Xi=new Set,Fr={en:{"card.name":"MJ Music card","card.description":"First-party Music Assistant player, global search, library browser, and multi-room grouping.","editor.title":"Card title (optional)","editor.default_tab":"Default tab","editor.tab_library":"Library","editor.tab_search":"Search","editor.tab_speakers":"Speakers","editor.tab_queue":"Queue","tabs.library":"Library","tabs.search":"Search","tabs.speakers":"Speakers","tabs.queue":"Queue","player.idle":"Ready to play","player.paused":"Paused","player.playing":"Playing","player.buffering":"Buffering...","player.loading_track":"Loading {title}...","player.off":"Off","player.no_players":"No Music Assistant speakers found.","player.shuffle":"Shuffle","player.previous":"Previous track","player.play_pause":"Play or pause","player.next":"Next track","player.repeat":"Repeat","player.mute":"Toggle mute","player.volume":"Volume","player.power_off":"Turn off speaker","player.open_ma":"Open Music Assistant","player.more_info":"Open player details","player.manage_group":"Manage speaker group","player.source":"Source","player.select_source":"Select source","search.placeholder":"Search songs, artists, albums, radio, podcasts...","search.clear":"Clear search","search.button":"Search","search.library_only":"Library only","search.empty_prompt":"Search across all connected Music Assistant providers.","search.recent_title":"Recent searches","search.clear_recent":"Clear","search.no_results":"No matching results found.","search.loading":"Searching...","search.error":"Search failed. Check that Music Assistant is online.","type.all":"All","type.track":"Tracks","type.album":"Albums","type.artist":"Artists","type.playlist":"Playlists","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Track","badge.album":"Album","badge.artist":"Artist","badge.playlist":"Playlist","badge.radio":"Radio","badge.podcast":"Podcast","badge.audiobook":"Audiobook","action.play_now":"Play now","action.play_next":"Play next","action.add_queue":"Add to queue","library.favorites":"Favorites","library.refresh":"Refresh","library.view_list":"Switch to list view","library.view_grid":"Switch to grid view","library.loading":"Loading library...","library.empty":"No items in this category yet.","library.error":"Could not load library from Music Assistant.","library.retry":"Try again","speakers.group_hint":"Tap speakers to group with {name}, adjust individual volume, or move music.","speakers.reorder":"Reorder","speakers.reorder_done":"Done","speakers.reorder_reset":"Reset order","speakers.move_up":"Move up","speakers.move_down":"Move down","speakers.main":"Main","speakers.move_here":"Move here","speakers.grouped":"Grouped","speakers.group_error":"Could not update speaker group for {name}.","speakers.transfer_ok":"Moved playback to {name}.","speakers.transfer_error":"Could not move playback to {name}.","queue.now_playing":"Now playing","queue.up_next":"Up next","queue.empty":"The playback queue is currently empty.","queue.external_source":"Playing from an external source. Upcoming queue items are only available for Music Assistant playback.","queue.loading":"Loading queue...","queue.items_count":"{count} tracks in queue","queue.error":"Could not load queue details.","toast.playing":"Starting {title} on {player}...","toast.queued_next":"Playing {title} next on {player}.","toast.queued_add":"Added {title} to queue on {player}.","toast.play_error":"Could not start playback on {player}."},da:{"card.name":"MJ Musikkort","card.description":"F\xF8rsteparts Music Assistant-afspiller med global s\xF8gning, bibliotek og h\xF8jttalergruppering.","editor.title":"Korttitel (valgfri)","editor.default_tab":"Standardfane","editor.tab_library":"Bibliotek","editor.tab_search":"S\xF8g","editor.tab_speakers":"H\xF8jttalere","editor.tab_queue":"K\xF8","tabs.library":"Bibliotek","tabs.search":"S\xF8g","tabs.speakers":"H\xF8jttalere","tabs.queue":"K\xF8","player.idle":"Klar til afspilning","player.paused":"Sat p\xE5 pause","player.playing":"Afspiller","player.buffering":"Indl\xE6ser...","player.loading_track":"Indl\xE6ser {title}...","player.off":"Slukket","player.no_players":"Ingen Music Assistant-h\xF8jttalere fundet.","player.shuffle":"Bland","player.previous":"Forrige nummer","player.play_pause":"Afspil eller pause","player.next":"N\xE6ste nummer","player.repeat":"Gentag","player.mute":"Sl\xE5 lyd til eller fra","player.volume":"Lydstyrke","player.power_off":"Sluk h\xF8jttaler","player.open_ma":"\xC5bn Music Assistant","player.more_info":"\xC5bn afspillerdetaljer","player.manage_group":"Administrer h\xF8jttalergruppe","player.source":"Kilde","player.select_source":"V\xE6lg kilde","search.placeholder":"S\xF8g efter sange, kunstnere, album, radio, podcasts...","search.clear":"Ryd s\xF8gning","search.button":"S\xF8g","search.library_only":"Kun bibliotek","search.empty_prompt":"S\xF8g p\xE5 tv\xE6rs af alle tilsluttede udbydere i Music Assistant.","search.recent_title":"Seneste s\xF8gninger","search.clear_recent":"Ryd","search.no_results":"Ingen matchende resultater fundet.","search.loading":"S\xF8ger...","search.error":"S\xF8gning fejlede. Tjek at Music Assistant k\xF8rer.","type.all":"Alle","type.track":"Numre","type.album":"Album","type.artist":"Kunstnere","type.playlist":"Playlister","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Nummer","badge.album":"Album","badge.artist":"Kunstner","badge.playlist":"Playliste","badge.radio":"Radio","badge.podcast":"Podcast","badge.audiobook":"Lydbog","action.play_now":"Afspil nu","action.play_next":"Afspil n\xE6ste","action.add_queue":"Tilf\xF8j til k\xF8","library.favorites":"Favoritter","library.refresh":"Opdater","library.view_list":"Skift til listevisning","library.view_grid":"Skift til gittervisning","library.loading":"Indl\xE6ser bibliotek...","library.empty":"Ingen elementer i denne kategori endnu.","library.error":"Kunne ikke indl\xE6se bibliotek fra Music Assistant.","library.retry":"Pr\xF8v igen","speakers.group_hint":"Tryk p\xE5 h\xF8jttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.","speakers.reorder":"Sort\xE9r","speakers.reorder_done":"F\xE6rdig","speakers.reorder_reset":"Nulstil r\xE6kkef\xF8lge","speakers.move_up":"Flyt op","speakers.move_down":"Flyt ned","speakers.main":"Hoved","speakers.move_here":"Flyt hertil","speakers.grouped":"Grupperet","speakers.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","speakers.transfer_ok":"Flyttede afspilning til {name}.","speakers.transfer_error":"Kunne ikke flytte afspilning til {name}.","queue.now_playing":"Afspiller nu","queue.up_next":"N\xE6ste i k\xF8en","queue.empty":"Afspilningsk\xF8en er tom lige nu.","queue.external_source":"Afspiller fra en ekstern kilde. Kommende numre i k\xF8en vises kun ved afspilning via Music Assistant.","queue.loading":"Indl\xE6ser k\xF8...","queue.items_count":"{count} numre i k\xF8en","queue.error":"Kunne ikke hente k\xF8detaljer.","toast.playing":"Starter {title} p\xE5 {player}...","toast.queued_next":"Afspiller {title} som n\xE6ste p\xE5 {player}.","toast.queued_add":"Tilf\xF8jede {title} til k\xF8en p\xE5 {player}.","toast.play_error":"Kunne ikke starte afspilning p\xE5 {player}."}};function Ut(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function z(i,e="en",t={}){let r=(Fr[e]||Fr.en)[i]??Fr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function O(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function be(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Gc(i,e){if(e?.music_assistant_path)return String(e.music_assistant_path);let t=i?.panels||{};for(let[n,r]of Object.entries(t)){let a=String(n||"").toLowerCase(),o=String(r?.url_path||n||"");if(a.includes("music_assistant")||a==="mass"||o.toLowerCase().includes("music_assistant"))return o.startsWith("/")?o:`/${o}`}return null}function Br(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,c=i.classList.contains("mj-seek-slider"),d=p=>{let g=i.getBoundingClientRect();if(g.width<=0)return t;let m=c?Math.max(0,Math.min(1,(p-g.left)/g.width)):Math.max(0,Math.min(1,(p-(g.left+9))/Math.max(1,g.width-18)));return Math.round(t+m*(n-t))},u=p=>{let g=Math.max(t,Math.min(n,Number(p))),m=n>t?(g-t)/(n-t):0,f=m*100;return i.style.setProperty("--slider-pct",`${f.toFixed(1)}%`),i.style.setProperty("--slider-ratio",m.toFixed(4)),i.setAttribute("aria-valuenow",String(g)),i.setAttribute("data-value",String(g)),g};i.addEventListener("pointerdown",p=>{if(!(r||p.button>0))if(p.stopPropagation(),o=p.pointerId,s=p.clientX,l=p.clientY,p.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.();let g=u(d(p.clientX));e.onInput?.(g)}else a="pending"}),i.addEventListener("pointermove",p=>{if(p.pointerId!==o||a==="idle"||a==="cancelled")return;let g=p.clientX-s,m=p.clientY-l;if(a==="pending"){if(Math.abs(m)>=8&&Math.abs(m)>Math.abs(g)){a="cancelled";return}if(Math.abs(g)>=8&&Math.abs(g)>=Math.abs(m)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){p.stopPropagation();let f=u(d(p.clientX));e.onInput?.(f)}});let h=(p,g)=>{if(p.pointerId!==o)return;let m=a;if(a="idle",o=null,i.classList.remove("dragging"),m==="dragging"){if(!g){let f=u(d(p.clientX));e.onCommit?.(f)}e.onDragEnd?.()}else if(m==="pending"&&!g){let f=u(d(p.clientX));e.onInput?.(f),e.onCommit?.(f)}};i.addEventListener("pointerup",p=>h(p,!1)),i.addEventListener("pointercancel",p=>h(p,!0)),i.addEventListener("click",p=>p.stopPropagation()),i.addEventListener("keydown",p=>{if(r)return;let g=Number(i.getAttribute("data-value")??t),m=Math.max(1,Math.round((n-t)/20));if(p.key==="ArrowRight"||p.key==="ArrowUp"){p.preventDefault();let f=u(g+m);e.onInput?.(f),e.onCommit?.(f)}else if(p.key==="ArrowLeft"||p.key==="ArrowDown"){p.preventDefault();let f=u(g-m);e.onInput?.(f),e.onCommit?.(f)}})}function ko(i,e){try{let t=window.localStorage.getItem(i);return t?JSON.parse(t)??e:e}catch{return e}}function Mn(i,e){try{window.localStorage.setItem(i,JSON.stringify(e))}catch{}}function Yi(i){if(!Number.isFinite(i)||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),r=e%60;return t>0?`${t}:${String(n).padStart(2,"0")}:${String(r).padStart(2,"0")}`:`${n}:${String(r).padStart(2,"0")}`}function Eo(i){return String(i||"").replace(/\s*\(Music Assistant\)\s*$/i,"").replace(/\s+Music Assistant\s*$/i,"").trim()}function Cn(i){if(!i||typeof i!="object")return"";let e=i.media_item?.album?.image,t=[typeof i.image=="string"?i.image:i.image?.path,i.image_url,i.media_item?.image&&(typeof i.media_item.image=="string"?i.media_item.image:i.media_item.image?.path),i.media_item?.metadata?.images?.[0]?.path,typeof e=="string"?e:e?.path,i.media_item?.album?.metadata?.images?.[0]?.path,i.metadata?.images?.[0]?.path];for(let n of t)if(typeof n=="string"&&n.trim()&&!Xi.has(n.trim()))return n.trim();return""}function To(i){return String(i||"").trim().toLowerCase().replace(/\s+/g," ")}function $o(i){return!i||typeof i!="object"?"":String(i.media_item?.name||i.name||"").trim()}function Ao(i,e){if(!i||typeof i!="object"||i.active===!1)return!1;let t=String(i.state||"").toLowerCase();if(e?.isPlaying&&t&&["idle","off","standby"].includes(t))return!1;let n=To(e?.title);if(n){let r=To($o(i.current_item));if(!r||r!==n&&!r.includes(n)&&!n.includes(r))return!1}return!0}function Ln(i){if(!i||typeof i!="object")return"";let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=Array.isArray(e.artists)?e.artists.map(r=>r?.name).filter(Boolean):e.artist?[typeof e.artist=="string"?e.artist:e.artist?.name].filter(Boolean):[],n=typeof e.album=="string"?e.album:e.album?.name||"";return[t.join(", "),n].filter(Boolean).join(" \xB7 ")}function zr(i){switch(String(i||"").toLowerCase()){case"album":return"mdi:album";case"artist":return"mdi:account-music";case"playlist":return"mdi:playlist-music";case"radio":return"mdi:radio";case"podcast":return"mdi:podcast";default:return"mdi:music-note"}}function Yc(i){if(!i||typeof i!="object")return[];let e=[["tracks","track"],["albums","album"],["artists","artist"],["playlists","playlist"],["radio","radio"],["podcasts","podcast"],["audiobooks","audiobook"]],t=[],n=new Set;for(let[r,a]of e){let o=i[r];if(Array.isArray(o))for(let s of o){if(!s||typeof s!="object")continue;let l=s.uri||s.item_id||"";!l||n.has(l)||(n.add(l),t.push({uri:l,name:s.name||l,subtitle:Ln(s),mediaType:String(s.media_type||a).toLowerCase(),image:Cn(s),favorite:s.favorite===!0}))}}if(t.length===0&&Array.isArray(i.items))for(let r of i.items){let a=r?.uri||r?.item_id||"";!a||n.has(a)||(n.add(a),t.push({uri:a,name:r.name||a,subtitle:Ln(r),mediaType:String(r.media_type||"track").toLowerCase(),image:Cn(r),favorite:r.favorite===!0}))}return t}var Vr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._progressInterval=null,this._searchDebounceTimer=null,this._volumeCommitTimer=null,this._pendingClearTimer=null,this._pendingTransportTimer=null,this._isDraggingSlider=!1,this._shellMounted=!1,this._resolvedConfigEntryId=null,this._configEntryPromise=null,this._selectedEntityId=null;try{let r=window.localStorage.getItem(Or);r&&(this._selectedEntityId=r)}catch{}let e=ko(jr,[]);this._customSpeakerOrder=Array.isArray(e)?e.filter(r=>typeof r=="string"):[];let t=ko(Hr,[]);this._recentSearches=Array.isArray(t)?t.filter(r=>typeof r=="string"&&r.trim()).slice(0,5):[],this._activeTab="library",this._reorderMode=!1,this._pendingPlayback=null,this._pendingTransport=null,this._pendingGroupPeers=new Map,this._searchQuery="",this._searchTypeFilter="all",this._searchLibraryOnly=!1,this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._searchRequestSeq=0,this._libraryMediaType="playlist",this._libraryFavoritesOnly=!1;let n="grid";try{let r=window.localStorage.getItem(So);(r==="list"||r==="grid")&&(n=r)}catch{}this._libraryViewMode=n,this._libraryCache=new Map,this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryRequestSeq=0,this._libraryRetryTimer=null,this._libraryAutoRetries=0,this._queueData=null,this._queueEntityId="",this._queueLoading=!1,this._queueError="",this._lastQueueKey="",this._queueRequestSeq=0,this._queueRetryTimer=null,this._queueRefreshTimer=null,this._speakerVolumeTimers=new Set,this._stripOverflowCleanups=new WeakMap,this._activeStripCleanups=new Set,this._closeSourceDropdown=null,this._lastRoomsSig="",this._lastHeroSig="",this._lastTabsSig="",this._lastSpeakersSig="",this._activeProgressMeta=null}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"library",label:"Library"},{value:"search",label:"Search"},{value:"speakers",label:"Speakers"},{value:"queue",label:"Queue"}]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return z(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{default_tab:"library"}}setConfig(e){this._config={default_tab:"library",...e||{}},["library","search","speakers","queue"].includes(this._config.default_tab)&&(this._activeTab=this._config.default_tab),this._config.config_entry_id&&(this._resolvedConfigEntryId=this._config.config_entry_id),this._renderAll(!0)}connectedCallback(){this._renderAll(!0)}disconnectedCallback(){this._closeSourceMenu(),this._isDraggingSlider=!1;for(let e of this._activeStripCleanups)e();this._activeStripCleanups.clear();for(let e of this._speakerVolumeTimers)window.clearTimeout(e);this._speakerVolumeTimers.clear(),this._queueRefreshTimer!==null&&(window.clearTimeout(this._queueRefreshTimer),this._queueRefreshTimer=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null)}set hass(e){let t=!this._hass;if(this._hass=e,!!this.isConnected){if(t){this._renderAll(!0);return}this._isDraggingSlider||this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingSlider&&this._renderAll(!1)},320))}}_showToast(e){e&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}_clearPendingTransport(){this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._pendingTransport=null}_clearPendingPlayback(){this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingPlayback&&(this._pendingPlayback=null,this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel())}_recordRecentSearch(e){let t=String(e||"").trim();if(!t)return;let n=[t,...this._recentSearches.filter(r=>r.toLowerCase()!==t.toLowerCase())].slice(0,5);this._recentSearches=n,Mn(Hr,n)}_discoverSpeakers(){if(!this._hass?.states)return[];let e=new Set(this._config.excluded_entities||[]),t=new Set(this._config.excluded_labels||[]),n=Array.isArray(this._config.entities)?this._config.entities.filter(h=>typeof h=="string"):null,r=this._hass.entities||{},a=this._hass.devices||{},o=this._hass.areas||{},s=this._hass.floors||{},l=n||Object.keys(this._hass.states),c=[];for(let h of l){if(!h.startsWith("media_player.")||e.has(h))continue;let p=this._hass.states[h];if(!p)continue;let g=r[h],m=[],f=g?.device_id||null,b=new Set;for(;f&&!b.has(f)&&m.length<6;){b.add(f);let I=a[f];if(!I)break;m.push(I),f=I.parent_device_id||null}if(!n&&(g?.platform!=="music_assistant"||g&&(g.hidden===!0||g.hidden_by!=null||g.disabled_by!=null)||m.some(I=>I.disabled_by!=null)||t.size>0&&[...Array.isArray(g?.labels)?g.labels:[],...m.flatMap(P=>Array.isArray(P.labels)?P.labels:[])].some(P=>t.has(P))))continue;let _=p.attributes||{},y=Number(_.supported_features||0),v=_.entity_picture_local||_.entity_picture||"",w=v&&!Xi.has(v)?v:"",S=typeof _.volume_level=="number"?_.volume_level:null,T=String(_.source||"").trim(),x=Array.isArray(_.source_list)?_.source_list.filter(I=>typeof I=="string"&&I.trim()):[],M=Array.isArray(_.group_members)?_.group_members.filter(I=>typeof I=="string"):[],k=_.device_class==="tv",E=g?.area_id||m.find(I=>I.area_id)?.area_id||"",L=E?o[E]:null,$=L?.floor_id?s[L.floor_id]:null,N=typeof $?.level=="number"?$.level:Number.POSITIVE_INFINITY;c.push({entityId:h,friendlyName:Eo(_.friendly_name||h),areaName:L?.name||"",floorLevel:N,state:p.state,isPlaying:p.state==="playing",isPaused:p.state==="paused",isBuffering:p.state==="buffering",isActive:p.state==="playing"||p.state==="paused"||p.state==="buffering",isUnavailable:p.state==="unavailable",title:_.media_title||"",artist:_.media_artist||_.media_series_title||"",album:_.media_album_name||"",pictureUrl:w,icon:_.icon||(k?"mdi:television":"mdi:speaker"),volumePercent:S!==null?Math.round(Math.max(0,Math.min(1,S))*100):50,isMuted:_.is_volume_muted===!0,shuffle:_.shuffle===!0,repeat:String(_.repeat||"off"),mediaDuration:Number(_.media_duration||0),mediaPosition:Number(_.media_position||0),mediaPositionUpdatedAt:_.media_position_updated_at?Date.parse(_.media_position_updated_at):0,groupMembers:M,groupLeaderId:M.length>0?M[0]:h,supportsPause:(y&Oc)!==0,supportsSeek:(y&jc)!==0,supportsVolume:(y&Hc)!==0,supportsMute:(y&Fc)!==0,supportsPrev:(y&Bc)!==0,supportsNext:(y&zc)!==0,supportsTurnOff:(y&Vc)!==0,supportsSelectSource:(y&qc)!==0,currentSource:T,sourceList:x,supportsShuffle:(y&Uc)!==0,supportsRepeat:(y&Wc)!==0,supportsGrouping:(y&Kc)!==0,configEntryId:g?.config_entry_id||m[0]?.primary_config_entry||(Array.isArray(m[0]?.config_entries)?m[0].config_entries[0]:null)||null})}let d=this._customSpeakerOrder.length>0?this._customSpeakerOrder:Array.isArray(this._config.speaker_order)?this._config.speaker_order:[],u=new Map(d.map((h,p)=>[h,p]));return c.sort((h,p)=>{let g=u.has(h.entityId)?u.get(h.entityId):Number.POSITIVE_INFINITY,m=u.has(p.entityId)?u.get(p.entityId):Number.POSITIVE_INFINITY;if(g!==m)return g-m;if(h.floorLevel!==p.floorLevel)return h.floorLevel-p.floorLevel;let f=(h.areaName||"zzz").localeCompare(p.areaName||"zzz");return f!==0?f:h.friendlyName.localeCompare(p.friendlyName)})}_pickSelectedSpeaker(e){if(!e.length)return null;if(this._selectedEntityId){let o=e.find(s=>s.entityId===this._selectedEntityId);if(o)return o}let t=e.find(o=>o.isPlaying&&o.groupLeaderId===o.entityId),n=e.find(o=>o.isPlaying),r=e.find(o=>o.isPaused),a=t||n||r||e[0];return this._selectedEntityId=a.entityId,a}async _resolveConfigEntryId(e){if(this._resolvedConfigEntryId)return this._resolvedConfigEntryId;for(let n of e)if(n.configEntryId)return this._resolvedConfigEntryId=n.configEntryId,this._resolvedConfigEntryId;if(this._configEntryPromise)return this._configEntryPromise;this._configEntryPromise=(async()=>{try{let n=await this._hass?.callWS({type:"config_entries/get",domain:"music_assistant"});if(Array.isArray(n)&&n[0]?.entry_id)return this._resolvedConfigEntryId=n[0].entry_id,this._resolvedConfigEntryId}catch{}if(e[0]?.entityId)try{let n=await this._hass?.callWS({type:"config/entity_registry/get",entity_id:e[0].entityId});if(n?.config_entry_id)return this._resolvedConfigEntryId=n.config_entry_id,this._resolvedConfigEntryId}catch{}return null})();let t=await this._configEntryPromise;return this._configEntryPromise=null,t}async _callMaServiceWithResponse(e,t={},n=void 0){let r={type:"call_service",domain:"music_assistant",service:e,service_data:t,return_response:!0};n&&(r.target=n);let a=await this._hass.callWS(r);return a?.response??a}async _playItem(e,t="replace"){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n),a=Ut(this._config,this._hass);if(!r||!e?.uri||!this._hass)return;be("light"),(t==="replace"||t==="play")&&(this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:e.uri,title:e.name,image:e.image||"",speakerId:r.entityId,previousTitle:r.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},1e4),this._renderHero(r,n,a,!0),this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel());let o={entity_id:r.entityId,media_id:e.uri,enqueue:t};e.mediaType&&e.mediaType!=="all"&&(o.media_type=e.mediaType);try{await this._hass.callService("music_assistant","play_media",o);let s=t==="next"?"toast.queued_next":t==="add"?"toast.queued_add":"toast.playing";this._showToast(z(s,a,{title:e.name,player:r.friendlyName})),this._activeTab==="queue"&&this._scheduleQueueRefresh(800)}catch{if(!this.isConnected)return;this._pendingPlayback?.uri===e.uri&&this._clearPendingPlayback(),this._renderAll(!0),this._showToast(z("toast.play_error",a,{player:r.friendlyName}))}}_scheduleQueueRefresh(e=700){this._queueRefreshTimer!==null&&window.clearTimeout(this._queueRefreshTimer),this._queueRefreshTimer=window.setTimeout(()=>{this._queueRefreshTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0)},e)}_closeSourceMenu(){if(typeof this._closeSourceDropdown=="function"){let e=this._closeSourceDropdown;this._closeSourceDropdown=null,e()}}_resolveSourceIcon(e){let t=String(e||"").toLowerCase();return t.includes("music assistant")||t.includes("queue")?"mdi:playlist-music":/\b(tv|hdmi|e?arc|optical|spdif)\b/.test(t)?"mdi:television":t.includes("airplay")||t.includes("cast")||t.includes("spotify")?"mdi:cast-audio":t.includes("bluetooth")?"mdi:bluetooth-audio":t.includes("line")||t.includes("aux")?"mdi:audio-input-stereo-minijack":"mdi:import"}_openSpeakerSourceMenu(e,t,n){if(this._closeSourceMenu(),!e||!t||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;let r=t.sourceList.map(a=>({value:a,label:a,icon:this._resolveSourceIcon(a)}));this._closeSourceDropdown=vn({hostElement:this,triggerElement:e,items:r,selectedValue:t.currentSource,ariaLabel:z("player.select_source",n),onSelect:a=>{!a||a===t.currentSource||(be("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:a}),this._scheduleQueueRefresh(800))},onClose:()=>{this._closeSourceDropdown=null}})}async _runSearch(e=null){let t=(e!==null?e:this._searchQuery).trim();this._searchQuery=t;let n=Ut(this._config,this._hass);if(!t){this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._renderSearchResultsOnly();return}let r=++this._searchRequestSeq;this._searchLoading=!0,this._searchError="",this._renderSearchResultsOnly();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(r!==this._searchRequestSeq)return;if(!o){this._searchLoading=!1,this._searchError=z("search.error",n),this._renderSearchResultsOnly();return}let s={config_entry_id:o,name:t,limit:12,library_only:this._searchLibraryOnly};this._searchTypeFilter!=="all"&&(s.media_type=[this._searchTypeFilter]);try{let l=await this._callMaServiceWithResponse("search",s);if(r!==this._searchRequestSeq)return;this._searchResults=Yc(l),this._searchHasRun=!0,this._searchLoading=!1,this._searchError="",this._recordRecentSearch(t)}catch{if(r!==this._searchRequestSeq)return;this._searchLoading=!1,this._searchError=z("search.error",n)}this._renderSearchResultsOnly()}async _loadLibrary(e=!1){if(!this._hass)return;let t=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;if(!e&&this._libraryCache.has(t)){this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();return}this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),e&&(this._libraryAutoRetries=0);let n=++this._libraryRequestSeq,r=Ut(this._config,this._hass);this._libraryLoading=!0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(n!==this._libraryRequestSeq)return;if(!o){if(this._libraryAutoRetries<2){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=z("library.error",r),this._libraryErrorMissingEntry=!0,this._renderActivePanel();return}let s={config_entry_id:o,media_type:this._libraryMediaType,limit:24};if(this._libraryFavoritesOnly){let l=this._hass?.services?.music_assistant?.get_library?.fields||{};"favorite"in l?s.favorite=!0:"favorites_only"in l?s.favorites_only=!0:s.favorite=!0}try{let l=await this._callMaServiceWithResponse("get_library",s);if(n!==this._libraryRequestSeq)return;let d=(Array.isArray(l?.items)?l.items:[]).map(u=>({uri:u?.uri||u?.item_id||"",name:u?.name||u?.uri||"",subtitle:Ln(u),mediaType:String(u?.media_type||this._libraryMediaType).toLowerCase(),image:Cn(u),favorite:u?.favorite===!0})).filter(u=>u.uri);this._libraryCache.set(t,d),this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0}catch(l){if(n!==this._libraryRequestSeq)return;console.warn("[mj-music-card] get_library failed:",l);let c=String(l?.code||""),d=String(l?.message||"");if(!(c==="invalid_format"||c==="service_validation_error"||d.includes("extra keys"))&&this._libraryAutoRetries<1){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=z("library.error",r),this._libraryErrorMissingEntry=!1}this.isConnected&&this._activeTab==="library"&&this._renderActivePanel()}async _loadQueue(e=!1,t=!1){let n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r||!this._hass)return;let a=r.groupLeaderId||r.entityId,o=[a,r.state,r.title,r.artist,r.shuffle?1:0,r.repeat,r.mediaDuration].join("|");if(!e&&o===this._lastQueueKey&&this._queueData)return;this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null),this._lastQueueKey=o;let s=++this._queueRequestSeq,l=Ut(this._config,this._hass);(!this._queueData||this._queueEntityId!==a||e&&!t)&&(this._queueLoading=!0,this._queueError="",this._renderActivePanel());try{let d=await this._callMaServiceWithResponse("get_queue",{},{entity_id:a});if(s!==this._queueRequestSeq)return;let u=d?.[a]||d||null,h=Ao(u,r);if(u&&h){let p=this._hass?.services?.music_assistant?.get_queue?.fields||{},g=Number(u.items||0);if(p.limit&&g>2){let m=Math.max(0,Number(u.current_index||0)),f={limit:25};p.offset&&(f.offset=m);try{let b=await this._callMaServiceWithResponse("get_queue",f,{entity_id:a});if(s!==this._queueRequestSeq)return;let _=b?.[a]||b||null;_&&Array.isArray(_.queue_items)&&(u={...u,queue_items:_.queue_items,queue_offset:p.offset?m:0})}catch{}}}else u&&u.active!==!1&&r.isActive&&!t&&(this._queueRetryTimer=window.setTimeout(()=>{this._queueRetryTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0,!0)},900));this._queueData=u,this._queueEntityId=a,this._queueLoading=!1,this._queueError=""}catch{if(s!==this._queueRequestSeq)return;this._queueLoading=!1,this._queueError=z("queue.error",l)}this.isConnected&&this._activeTab==="queue"&&this._renderActivePanel()}_syncProgressTicker(e){if(e&&e.isPlaying&&e.mediaDuration>0){this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,n=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),r=Math.max(0,Math.min(100,n/this._activeProgressMeta.mediaDuration*100)),a=this.shadowRoot?.getElementById("hero-seek-slider"),o=this.shadowRoot?.getElementById("hero-elapsed");if(a){let s=Math.round(n);a.setAttribute("data-value",String(s)),a.setAttribute("aria-valuenow",String(s)),a.style.setProperty("--slider-pct",`${r.toFixed(1)}%`)}o&&(o.textContent=Yi(n))},1e3));return}this._activeProgressMeta=null,this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null)}_bindHorizontalOverflowFade(e){if(!e)return;let t=this._stripOverflowCleanups.get(e);t&&(t(),this._activeStripCleanups.delete(t));let n=Pt(e);this._stripOverflowCleanups.set(e,n),this._activeStripCleanups.add(n)}_jumpToSpeakersTab(){let e=Ut(this._config,this._hass);this._activeTab!=="speakers"&&(this._activeTab="speakers",this._renderTabs(e,!0),this._renderActivePanel())}_ensureShell(){this._shellMounted||(this._shellMounted=!0,this.shadowRoot.innerHTML=`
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
    `)}_attachImgFallbacks(e){e&&e.querySelectorAll("img[data-fallback-icon]").forEach(t=>{t.addEventListener("error",()=>{let n=t.getAttribute("src");n&&(Xi.size>150&&Xi.clear(),Xi.add(n));let r=t.getAttribute("data-fallback-icon")||"mdi:music-note",a=t.getAttribute("data-fallback-class")||"item-thumb-icon",o=document.createElement("span");o.className=a,o.innerHTML=`<ha-icon icon="${O(r)}"></ha-icon>`,t.replaceWith(o)})})}_renderAll(e=!1){this._ensureShell();let t=Ut(this._config,this._hass),n=this._discoverSpeakers(),r=this._pickSelectedSpeaker(n);if(!r){this._syncProgressTicker(null),this.shadowRoot.getElementById("rooms-slot").innerHTML="",this.shadowRoot.getElementById("hero-slot").innerHTML=`<div class="status-msg">${O(z("player.no_players",t))}</div>`,this.shadowRoot.getElementById("tabs-slot").innerHTML="",this.shadowRoot.getElementById("panel-slot").innerHTML="";return}if(this._pendingPlayback&&this._pendingPlayback.speakerId===r.entityId&&r.isPlaying&&r.title&&(r.title!==this._pendingPlayback.previousTitle||Date.now()-this._pendingPlayback.startedAt>1800)&&this._clearPendingPlayback(),this._pendingTransport&&this._pendingTransport.speakerId===r.entityId&&(this._pendingTransport.targetState==="playing"&&r.isPlaying||this._pendingTransport.targetState==="paused"&&!r.isPlaying&&!r.isBuffering)&&this._clearPendingTransport(),this._pendingGroupPeers.size>0){let a=Date.now(),o=new Set(r.groupMembers.length>0?r.groupMembers:[r.entityId]);for(let[s,l]of Array.from(this._pendingGroupPeers.entries()))(o.has(s)===l.targetInGroup||a-l.startedAt>8e3)&&this._pendingGroupPeers.delete(s)}if(this._renderRooms(n,r,e),this._renderHero(r,n,t,e),this._renderTabs(t,e),this._syncProgressTicker(r),e||this._activeTab==="speakers"||this._activeTab==="queue"||this._activeTab==="library"&&this._libraryError&&this._libraryErrorMissingEntry)if(this._activeTab==="library"){let a=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,o=!!(this._resolvedConfigEntryId||n.some(s=>s.configEntryId));this._libraryError&&this._libraryErrorMissingEntry&&o&&!this._libraryLoading?(this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0,this._loadLibrary(!1)):!this._libraryCache.has(a)&&!this._libraryLoading&&!this._libraryError?this._loadLibrary(!1):e&&this._renderActivePanel()}else if(this._activeTab==="queue")this._loadQueue(!1),e&&this._renderActivePanel();else if(this._activeTab==="speakers"){let a=Array.from(this._pendingGroupPeers.keys()).sort().join(","),o=`${this._reorderMode?1:0}|${a}|${n.map(s=>`${s.entityId}:${s.state}:${s.volumePercent}:${s.isMuted?1:0}:${s.groupMembers.join(",")}`).join("|")}`;(e||o!==this._lastSpeakersSig)&&(this._lastSpeakersSig=o,this._renderActivePanel())}else e&&this._renderActivePanel()}_renderRooms(e,t,n){let r=new Map,a=new Set;for(let d of e)if(d.groupMembers.length>1){let u=d.groupMembers[0];r.set(u,d.groupMembers.length);for(let h of d.groupMembers)h!==u&&a.add(h)}let o=e.map(d=>`${d.entityId}:${d.entityId===t.entityId?1:0}:${d.isPlaying?1:0}:${r.get(d.entityId)||0}:${a.has(d.entityId)?1:0}`).join("|");if(!n&&o===this._lastRoomsSig)return;this._lastRoomsSig=o;let s=this.shadowRoot.getElementById("rooms-slot"),l=s.querySelector(".rooms-strip")?.scrollLeft||0;s.innerHTML=`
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
    `;let c=s.querySelector(".rooms-strip");c&&(l>0&&(c.scrollLeft=l),this._bindHorizontalOverflowFade(c)),s.querySelectorAll(".room-chip").forEach(d=>{d.addEventListener("click",()=>{let u=d.getAttribute("data-speaker-id");if(!(!u||u===this._selectedEntityId)){be("selection"),this._selectedEntityId=u;try{window.localStorage.setItem(Or,u)}catch{}this._lastQueueKey="",this._queueData=null,this._renderAll(!0)}})})}_renderHero(e,t,n,r){let a=this._pendingPlayback&&this._pendingPlayback.speakerId===e.entityId,o=this._pendingTransport&&this._pendingTransport.speakerId===e.entityId,s=!!(a||o||e.isBuffering),l=e.isPlaying&&e.mediaPositionUpdatedAt?Math.max(0,(Date.now()-e.mediaPositionUpdatedAt)/1e3):0,c=e.mediaDuration>0?Math.min(e.mediaDuration,Math.max(0,e.mediaPosition+l)):0,d=e.mediaDuration>0?Math.max(0,Math.min(100,c/e.mediaDuration*100)):0,u=new Map(t.map($=>[$.entityId,$.friendlyName])),h=e.groupMembers.length>1?e.groupMembers.map($=>u.get($)||Eo($)).filter(Boolean):[],p=[e.entityId,e.state,e.title,e.artist,e.album,e.pictureUrl,e.volumePercent,e.isMuted?1:0,e.shuffle?1:0,e.repeat,e.supportsSelectSource?e.currentSource:"",e.supportsSelectSource?e.sourceList.join(","):"",h.join("+"),Math.round(e.mediaDuration),a?this._pendingPlayback.uri:"",o?this._pendingTransport.targetState:"",n].join("|");if(!r&&p===this._lastHeroSig)return;this._lastHeroSig=p;let g=a?z("player.loading_track",n,{title:this._pendingPlayback.title}):o||e.isBuffering?z("player.buffering",n):e.isPlaying?z("player.playing",n):e.isPaused?z("player.paused",n):e.state==="off"?z("player.off",n):z("player.idle",n),m=a?this._pendingPlayback.title:e.title||e.friendlyName,f=a&&this._pendingPlayback.image||e.pictureUrl,b=[e.artist,e.album].filter(Boolean).join(" \xB7 ")||e.friendlyName,_=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",y=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",v=e.supportsTurnOff&&e.state!=="off"&&!e.isUnavailable,w=Gc(this._hass,this._config),S=this.shadowRoot.getElementById("hero-slot");S.innerHTML=`
      <div class="hero-box">
        ${s?'<div class="hero-loading-bar"><div class="hero-loading-bar-inner"></div></div>':""}
        <div class="hero-top">
          <div class="hero-main-click" id="hero-more-info" role="button" tabindex="0" aria-label="${O(z("player.more_info",n))}">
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
                        aria-label="${O(z("player.select_source",n))}"
                      >
                        <ha-icon icon="${O(this._resolveSourceIcon(e.currentSource))}"></ha-icon>
                        <span>${O(e.currentSource||z("player.source",n))}</span>
                        <ha-icon class="source-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `:""}
                ${h.length>1?`
                      <button type="button" class="hero-pill hero-pill-btn" id="hero-group-pill" aria-label="${O(z("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        <span>${O(h.join(" + "))}</span>
                      </button>
                    `:""}
              </div>
            </div>
          </div>
          <div class="hero-top-actions">
            ${w?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-open-ma-btn" aria-label="${O(z("player.open_ma",n))}" title="${O(z("player.open_ma",n))}">
                    <ha-icon icon="mdi:open-in-new"></ha-icon>
                  </button>
                `:""}
            ${v?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-power-btn" aria-label="${O(z("player.power_off",n))}" title="${O(z("player.power_off",n))}">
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
                  <span id="hero-elapsed">${Yi(c)}</span>
                  <span>${Yi(e.mediaDuration)}</span>
                </div>
              </div>
            `:""}
        <div class="transport-row">
          ${e.supportsShuffle?`
                <button type="button" class="ctrl-btn ghost ${e.shuffle?"active":""}" id="hero-shuffle-btn" aria-label="${O(z("player.shuffle",n))}">
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `:""}
          ${e.supportsPrev?`
                <button type="button" class="ctrl-btn" id="hero-prev-btn" aria-label="${O(z("player.previous",n))}">
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `:""}
          <button type="button" class="ctrl-btn play-primary" id="hero-play-btn" aria-label="${O(z("player.play_pause",n))}">
            ${s?'<span class="mj-spin"></span>':`<ha-icon icon="${e.isPlaying?"mdi:pause":"mdi:play"}"></ha-icon>`}
          </button>
          ${e.supportsNext?`
                <button type="button" class="ctrl-btn" id="hero-next-btn" aria-label="${O(z("player.next",n))}">
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `:""}
          ${e.supportsRepeat?`
                <button type="button" class="ctrl-btn ghost ${e.repeat!=="off"?"active":""}" id="hero-repeat-btn" aria-label="${O(z("player.repeat",n))}">
                  <ha-icon icon="${y}"></ha-icon>
                </button>
              `:""}
        </div>
        ${e.supportsVolume?`
              <div class="volume-row">
                <button type="button" class="ctrl-btn sm ${e.isMuted?"muted":"ghost"}" id="hero-mute-btn" aria-label="${O(z("player.mute",n))}">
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
                  aria-label="${O(z("player.volume",n))}"
                  data-value="${e.volumePercent}"
                  style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="volume-pct" id="hero-volume-pct">${e.volumePercent}%</span>
                ${e.supportsGrouping&&t.length>1?`
                      <button type="button" class="ctrl-btn sm ghost ${h.length>1?"active":""}" id="hero-group-btn" aria-label="${O(z("player.manage_group",n))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${h.length>1?`<span class="btn-count-dot">${h.length}</span>`:""}
                      </button>
                    `:""}
              </div>
            `:""}
      </div>
    `,this._attachImgFallbacks(S),S.querySelector("#hero-open-ma-btn")?.addEventListener("click",()=>{w&&(be("selection"),window.history.pushState(null,"",w),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})))}),S.querySelector("#hero-source-pill")?.addEventListener("click",$=>{$.stopPropagation(),be("selection"),this._closeSourceDropdown?this._closeSourceMenu():this._openSpeakerSourceMenu($.currentTarget,e,n)}),S.querySelector("#hero-group-pill")?.addEventListener("click",$=>{$.stopPropagation(),be("selection"),this._jumpToSpeakersTab()}),S.querySelector("#hero-group-btn")?.addEventListener("click",()=>{be("selection"),this._jumpToSpeakersTab()}),S.querySelector("#hero-power-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),S.querySelector("#hero-more-info")?.addEventListener("click",$=>{$.target.closest("button")||(be("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0})))}),S.querySelector("#hero-play-btn")?.addEventListener("click",()=>{if(s)return;be("light");let $=e.isPlaying?"paused":"playing";this._pendingTransportTimer!==null&&window.clearTimeout(this._pendingTransportTimer),this._pendingTransport={speakerId:e.entityId,targetState:$,startedAt:Date.now()},this._pendingTransportTimer=window.setTimeout(()=>{this._pendingTransportTimer=null,this._clearPendingTransport(),this._renderAll(!0)},9e3),this._renderHero(e,t,n,!0),Promise.resolve(this._hass?.callService("media_player","media_play_pause",{entity_id:e.entityId})).catch(()=>{this._clearPendingTransport(),this._renderAll(!0)})});let T=()=>{this._activeTab==="queue"&&this._scheduleQueueRefresh(700)};S.querySelector("#hero-prev-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId}),T()}),S.querySelector("#hero-next-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId}),T()}),S.querySelector("#hero-shuffle-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle}),T()}),S.querySelector("#hero-repeat-btn")?.addEventListener("click",()=>{be("light");let $=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._hass?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:$}),T()}),S.querySelector("#hero-mute-btn")?.addEventListener("click",()=>{be("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.entityId,is_volume_muted:!e.isMuted})});let x=S.querySelector("#hero-seek-slider"),M=S.querySelector("#hero-elapsed");Br(x,{min:0,max:Math.max(1,Math.round(e.mediaDuration)),disabled:!e.supportsSeek,onDragStart:()=>{this._isDraggingSlider=!0},onInput:$=>{M&&(M.textContent=Yi($))},onCommit:$=>{this._hass?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number($)})},onDragEnd:()=>{this._isDraggingSlider=!1}});let k=S.querySelector("#hero-volume-slider"),E=S.querySelector("#hero-volume-pct"),L=$=>{let N=Math.max(0,Math.min(1,Number($)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.entityId,volume_level:Number(N.toFixed(2))})};Br(k,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:$=>{E&&(E.textContent=`${$}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,L(Number(k.getAttribute("data-value")??$))},120))},onCommit:$=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),L($)},onDragEnd:()=>{this._isDraggingSlider=!1}})}_renderTabs(e,t){let n=`${this._activeTab}|${e}`;if(!t&&n===this._lastTabsSig)return;let r=this._lastTabsSig?this._lastTabsSig.split("|")[1]:"";this._lastTabsSig=n;let a=this.shadowRoot.getElementById("tabs-slot"),o=a?a.querySelectorAll(".tab-btn"):[];if(o.length===4&&r===e){o.forEach(l=>{l.classList.toggle("active",l.getAttribute("data-tab")===this._activeTab)});return}let s=[{id:"library",icon:"mdi:music-box-multiple-outline",label:z("tabs.library",e)},{id:"search",icon:"mdi:magnify",label:z("tabs.search",e)},{id:"speakers",icon:"mdi:speaker-multiple",label:z("tabs.speakers",e)},{id:"queue",icon:"mdi:playlist-play",label:z("tabs.queue",e)}];a.innerHTML=`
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
    `,a.querySelectorAll(".tab-btn").forEach(l=>{l.addEventListener("click",()=>{let c=l.getAttribute("data-tab");if(!c||c===this._activeTab)return;be("selection"),this._closeSourceMenu(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._activeTab=c,c!=="speakers"?this._reorderMode=!1:this._lastSpeakersSig="";let d=Ut(this._config,this._hass);if(this._renderTabs(d,!0),c==="library"){let u=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;this._libraryCache.has(u)?(this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel()):(this._libraryLoading=!0,this._renderActivePanel(),this._loadLibrary(!1))}else c==="queue"?(this._renderActivePanel(),this._loadQueue(!0)):this._renderActivePanel()})})}_renderActivePanel(){let e=this.shadowRoot.getElementById("panel-slot");if(!e)return;let t=Ut(this._config,this._hass);this._activeTab==="search"?this._renderSearchTab(e,t):this._activeTab==="library"?this._renderLibraryTab(e,t):this._activeTab==="speakers"?this._renderSpeakersTab(e,t):this._activeTab==="queue"&&this._renderQueueTab(e,t)}_renderSearchTab(e,t){let n=[{id:"all",label:z("type.all",t)},{id:"track",label:z("type.track",t)},{id:"album",label:z("type.album",t)},{id:"artist",label:z("type.artist",t)},{id:"playlist",label:z("type.playlist",t)},{id:"radio",label:z("type.radio",t)},{id:"podcast",label:z("type.podcast",t)}];e.innerHTML=`
      <div class="panel-flex">
        <div class="search-bar">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="search-input"
            id="music-search-input"
            value="${O(this._searchQuery)}"
            placeholder="${O(z("search.placeholder",t))}"
            autocomplete="off"
          />
          <button type="button" class="mini-action-btn" id="music-search-clear" style="${this._searchQuery?"":"display:none;"}" aria-label="${O(z("search.clear",t))}">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <button type="button" class="mini-action-btn play" id="music-search-submit" aria-label="${O(z("search.button",t))}">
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
            <span>${O(z("search.library_only",t))}</span>
          </button>
        </div>
        <div class="panel-scroll" id="search-results-slot"></div>
      </div>
    `;let r=e.querySelector("#music-search-input"),a=e.querySelector("#music-search-clear");this._bindHorizontalOverflowFade(e.querySelector("#search-filters")),r?.addEventListener("input",()=>{this._searchQuery=r.value,a&&(a.style.display=this._searchQuery?"":"none"),this._searchDebounceTimer!==null&&window.clearTimeout(this._searchDebounceTimer),this._searchQuery.trim().length>=2?this._searchDebounceTimer=window.setTimeout(()=>{this._searchDebounceTimer=null,this._runSearch(r.value)},450):this._searchQuery.trim()||this._runSearch("")}),r?.addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._runSearch(r.value))}),a?.addEventListener("click",()=>{be("selection"),r&&(r.value="",r.focus()),this._runSearch("")}),e.querySelector("#music-search-submit")?.addEventListener("click",()=>{be("selection"),this._runSearch(r?r.value:this._searchQuery)}),e.querySelectorAll("[data-search-type]").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-search-type");!s||s===this._searchTypeFilter||(be("selection"),this._searchTypeFilter=s,e.querySelectorAll("[data-search-type]").forEach(l=>{l.classList.toggle("active",l.getAttribute("data-search-type")===s)}),this._searchQuery.trim()&&this._runSearch(this._searchQuery))})}),e.querySelector("#search-lib-only-btn")?.addEventListener("click",o=>{be("selection"),this._searchLibraryOnly=!this._searchLibraryOnly;let s=o.currentTarget;s.classList.toggle("active",this._searchLibraryOnly);let l=s.querySelector("ha-icon");l&&l.setAttribute("icon",this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"),this._searchQuery.trim()&&this._runSearch(this._searchQuery)}),this._renderSearchResultsOnly()}_renderSearchResultsOnly(){let e=this.shadowRoot?.getElementById("search-results-slot");if(!e)return;let t=Ut(this._config,this._hass);if(this._searchLoading){e.innerHTML=`<div class="status-msg">${O(z("search.loading",t))}</div>`;return}if(this._searchError){e.innerHTML=`<div class="status-msg">${O(this._searchError)}</div>`;return}if(!this._searchHasRun){this._recentSearches.length>0?(e.innerHTML=`
          <div class="recent-box">
            <div class="recent-header">
              <span>${O(z("search.recent_title",t))}</span>
              <button type="button" class="text-link-btn" id="clear-recent-btn">${O(z("search.clear_recent",t))}</button>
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
        `,e.querySelector("#clear-recent-btn")?.addEventListener("click",()=>{be("selection"),this._recentSearches=[],Mn(Hr,[]),this._renderSearchResultsOnly()}),e.querySelectorAll("[data-recent-query]").forEach(r=>{r.addEventListener("click",()=>{let a=r.getAttribute("data-recent-query")||"";if(!a)return;be("selection");let o=this.shadowRoot?.getElementById("music-search-input"),s=this.shadowRoot?.getElementById("music-search-clear");o&&(o.value=a),s&&(s.style.display=""),this._runSearch(a)})})):e.innerHTML=`<div class="status-msg">${O(z("search.empty_prompt",t))}</div>`;return}if(this._searchResults.length===0){e.innerHTML=`<div class="status-msg">${O(z("search.no_results",t))}</div>`;return}let n=this._pendingPlayback?.uri||"";e.innerHTML=`
      <div class="results-list">
        ${this._searchResults.map((r,a)=>{let o=z(`badge.${r.mediaType}`,t),s=zr(r.mediaType),l=!!(n&&n===r.uri);return`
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
                  <button type="button" class="mini-action-btn play" data-action-idx="${a}" data-enqueue="replace" aria-label="${O(z("action.play_now",t))}">
                    ${l?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="next" aria-label="${O(z("action.play_next",t))}">
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="add" aria-label="${O(z("action.add_queue",t))}">
                    <ha-icon icon="mdi:playlist-plus"></ha-icon>
                  </button>
                </div>
              </div>
            `}).join("")}
      </div>
    `,this._attachImgFallbacks(e),e.querySelectorAll("[data-play-idx]").forEach(r=>{r.addEventListener("click",()=>{let a=this._searchResults[Number(r.getAttribute("data-play-idx"))];a&&this._playItem(a,"replace")})}),e.querySelectorAll("[data-action-idx]").forEach(r=>{r.addEventListener("click",a=>{a.stopPropagation();let o=this._searchResults[Number(r.getAttribute("data-action-idx"))],s=r.getAttribute("data-enqueue")||"replace";o&&this._playItem(o,s)})})}_renderLibraryTab(e,t){let n=[{id:"playlist",label:z("type.playlist",t),icon:"mdi:playlist-music"},{id:"radio",label:z("type.radio",t),icon:"mdi:radio"},{id:"album",label:z("type.album",t),icon:"mdi:album"},{id:"track",label:z("type.track",t),icon:"mdi:music-note"},{id:"artist",label:z("type.artist",t),icon:"mdi:account-music"},{id:"podcast",label:z("type.podcast",t),icon:"mdi:podcast"}],r=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,a=this._libraryCache.get(r)||[],o=this._pendingPlayback?.uri||"",s="";this._libraryLoading?s=`<div class="status-msg">${O(z("library.loading",t))}</div>`:this._libraryError?s=`
        <div class="retry-wrap">
          <div class="status-msg" style="padding:0;">${O(this._libraryError)}</div>
          <button type="button" class="filter-chip active" id="lib-retry-btn">
            <ha-icon icon="mdi:refresh"></ha-icon>
            <span>${O(z("library.retry",t))}</span>
          </button>
        </div>
      `:a.length===0?s=`<div class="status-msg">${O(z("library.empty",t))}</div>`:this._libraryViewMode==="list"?s=`
        <div class="results-list" style="margin-top:4px;">
          ${a.map((m,f)=>{let b=zr(m.mediaType),_=!!(o&&o===m.uri);return`
                <div class="result-row ${_?"is-loading":""}">
                  <div class="result-main" data-lib-idx="${f}">
                    ${m.image?`<img class="item-thumb" src="${O(m.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${b}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${O(m.name)}</div>
                      ${m.subtitle?`<div class="item-sub">${O(m.subtitle)}</div>`:""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${f}" data-enqueue="replace" aria-label="${O(z("action.play_now",t))}">
                      ${_?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="next" aria-label="${O(z("action.play_next",t))}">
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="add" aria-label="${O(z("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                </div>
              `}).join("")}
        </div>
      `:s=`
        <div class="library-grid">
          ${a.map((m,f)=>{let b=zr(m.mediaType),_=!!(o&&o===m.uri);return`
                <div class="lib-tile ${_?"is-loading":""}" data-lib-idx="${f}">
                  <div class="lib-art-box">
                    ${m.image?`<img src="${O(m.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="lib-fallback" />`:`<ha-icon icon="${b}"></ha-icon>`}
                    ${_?'<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>':""}
                    <button type="button" class="lib-queue-btn" data-lib-queue-idx="${f}" aria-label="${O(z("action.add_queue",t))}">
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
      `;let l=this._libraryViewMode==="grid"?z("library.view_list",t):z("library.view_grid",t),c=this._libraryViewMode==="grid"?"mdi:view-list":"mdi:view-grid",d=z("library.favorites",t),u=e.querySelector("#lib-panel-root");if(!u||u.getAttribute("data-lang")!==t){e.innerHTML=`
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
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${O(z("library.refresh",t))}" title="${O(z("library.refresh",t))}">
                <ha-icon icon="mdi:refresh"></ha-icon>
              </button>
            </div>
          </div>
          <div class="panel-scroll" id="lib-body-slot"></div>
        </div>
      `,u=e.querySelector("#lib-panel-root");let m=u?.querySelector("#lib-filter-row");m&&this._bindHorizontalOverflowFade(m),u?.querySelectorAll("[data-lib-type]").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-lib-type");!b||b===this._libraryMediaType||(be("selection"),this._libraryMediaType=b,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1))})}),u?.querySelector("#lib-fav-btn")?.addEventListener("click",()=>{be("selection"),this._libraryFavoritesOnly=!this._libraryFavoritesOnly,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1)}),u?.querySelector("#lib-view-toggle-btn")?.addEventListener("click",()=>{be("selection"),this._libraryViewMode=this._libraryViewMode==="grid"?"list":"grid";try{window.localStorage.setItem(So,this._libraryViewMode)}catch{}this._renderActivePanel()}),u?.querySelector("#lib-refresh-btn")?.addEventListener("click",()=>{be("selection"),this._loadLibrary(!0)})}else{u.querySelectorAll("[data-lib-type]").forEach(b=>{b.classList.toggle("active",b.getAttribute("data-lib-type")===this._libraryMediaType)});let m=u.querySelector("#lib-fav-btn");if(m){m.classList.toggle("fav-active",this._libraryFavoritesOnly),m.setAttribute("aria-pressed",this._libraryFavoritesOnly?"true":"false");let b=m.querySelector("ha-icon");b&&b.setAttribute("icon",this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline")}let f=u.querySelector("#lib-view-toggle-btn");if(f){f.setAttribute("aria-label",l),f.setAttribute("title",l);let b=f.querySelector("ha-icon");b&&b.setAttribute("icon",c)}}let h=u?.querySelector("#lib-body-slot");if(!h)return;let g=(h.getAttribute("data-cache-key")||"")===r?h.scrollTop:0;h.setAttribute("data-cache-key",r),h.innerHTML=s,h.scrollTop=g,this._attachImgFallbacks(h),h.querySelector("#lib-retry-btn")?.addEventListener("click",()=>{be("selection"),this._loadLibrary(!0)}),h.querySelectorAll("[data-lib-idx]").forEach(m=>{m.addEventListener("click",()=>{let f=a[Number(m.getAttribute("data-lib-idx"))];f&&this._playItem(f,"replace")})}),h.querySelectorAll("[data-lib-action-idx]").forEach(m=>{m.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(m.getAttribute("data-lib-action-idx"))],_=m.getAttribute("data-enqueue")||"replace";b&&this._playItem(b,_)})}),h.querySelectorAll("[data-lib-queue-idx]").forEach(m=>{m.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(m.getAttribute("data-lib-queue-idx"))];b&&this._playItem(b,"add")})})}_moveSpeakerOrder(e,t,n){let r=t+n;if(r<0||r>=e.length)return;let a=e.map(s=>s.entityId),[o]=a.splice(t,1);a.splice(r,0,o),this._customSpeakerOrder=a,Mn(jr,a),be("selection"),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}_renderSpeakersTab(e,t){let n=e.querySelector(".panel-scroll")?.scrollTop||0,r=this._discoverSpeakers(),a=this._pickSelectedSpeaker(r);if(!a){e.innerHTML="";return}for(let l of this._speakerVolumeTimers)window.clearTimeout(l);this._speakerVolumeTimers.clear();let o=a.groupLeaderId||a.entityId,s=new Set(a.groupMembers.length>0?a.groupMembers:[a.entityId]);if(e.innerHTML=`
      <div class="panel-flex">
        <div class="speakers-toolbar">
          <div class="speaker-hint">${O(z("speakers.group_hint",t,{name:a.friendlyName}))}</div>
          <div class="speakers-toolbar-actions">
            ${this._reorderMode&&this._customSpeakerOrder.length>0?`
                  <button type="button" class="filter-chip" id="speakers-reset-order-btn">
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${O(z("speakers.reorder_reset",t))}</span>
                  </button>
                `:""}
            ${r.length>1?`
                  <button type="button" class="filter-chip ${this._reorderMode?"active":""}" id="speakers-reorder-btn">
                    <ha-icon icon="${this._reorderMode?"mdi:check":"mdi:sort"}"></ha-icon>
                    <span>${O(z(this._reorderMode?"speakers.reorder_done":"speakers.reorder",t))}</span>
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
                        ${d?`<span class="type-tag">${O(z("speakers.main",t))}</span>`:""}
                        <span>${O(l.title||(l.isPlaying?z("player.playing",t):z("player.idle",t)))}</span>
                      </div>
                    </div>
                  </button>
                  ${this._reorderMode?`
                        <div class="row-actions">
                          <button type="button" class="mini-action-btn" data-move-idx="${c}" data-move-dir="-1" ${c===0?"disabled":""} aria-label="${O(z("speakers.move_up",t))}">
                            <ha-icon icon="mdi:arrow-up"></ha-icon>
                          </button>
                          <button type="button" class="mini-action-btn" data-move-idx="${c}" data-move-dir="1" ${c===r.length-1?"disabled":""} aria-label="${O(z("speakers.move_down",t))}">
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
                            <span>${O(z("speakers.move_here",t))}</span>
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
    `,e.querySelector("#speakers-reorder-btn")?.addEventListener("click",()=>{be("selection"),this._reorderMode=!this._reorderMode,this._lastSpeakersSig="",this._renderActivePanel()}),e.querySelector("#speakers-reset-order-btn")?.addEventListener("click",()=>{be("selection"),this._customSpeakerOrder=[],Mn(jr,[]),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}),e.querySelectorAll("[data-move-idx]").forEach(l=>{l.addEventListener("click",()=>{let c=Number(l.getAttribute("data-move-idx")),d=Number(l.getAttribute("data-move-dir"));this._moveSpeakerOrder(r,c,d)})}),e.querySelectorAll(".speaker-toggle:not([disabled])").forEach(l=>{l.addEventListener("click",()=>{let c=l.getAttribute("data-group-id"),d=l.getAttribute("data-group-name")||c,u=l.getAttribute("data-in-group")==="1";if(!c||!this._hass||this._pendingGroupPeers.has(c))return;be("light"),this._pendingGroupPeers.set(c,{targetInGroup:!u,startedAt:Date.now()}),this._lastSpeakersSig="",this._renderActivePanel(),u&&qt(c);let h=u?this._hass.callService("media_player","unjoin",{entity_id:c}):this._hass.callService("media_player","join",{entity_id:o,group_members:[c]});Promise.resolve(h).then(()=>{u&&qt(c)}).catch(()=>{this._pendingGroupPeers.delete(c),this._lastSpeakersSig="",this._renderActivePanel(),this._showToast(z("speakers.group_error",t,{name:d}))})})}),e.querySelectorAll(".transfer-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();let d=l.getAttribute("data-transfer-id"),u=l.getAttribute("data-transfer-name")||d;if(!(!d||!this._hass)){be("medium");try{let h=a.entityId;if(qt(h),await this._hass.callService("music_assistant","transfer_queue",{entity_id:d,source_player:h,auto_play:!0}),qt(h),!this.isConnected)return;(!this._selectedEntityId||this._selectedEntityId===h)&&(this._selectedEntityId=d);try{window.localStorage.setItem(Or,d)}catch{}this._showToast(z("speakers.transfer_ok",t,{name:u})),this._renderAll(!0)}catch{this.isConnected&&this._showToast(z("speakers.transfer_error",t,{name:u}))}}})}),e.querySelectorAll(".speaker-vol-slider").forEach(l=>{let c=l.getAttribute("data-vol-id"),d=l.parentElement?.querySelector(".volume-pct"),u=null,h=p=>{if(!this.isConnected)return;let g=Math.max(0,Math.min(1,Number(p)/100));this._hass?.callService("media_player","volume_set",{entity_id:c,volume_level:Number(g.toFixed(2))})};Br(l,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:p=>{d&&(d.textContent=`${p}%`),u===null&&(u=window.setTimeout(()=>{this._speakerVolumeTimers.delete(u),u=null,h(Number(l.getAttribute("data-value")??p))},120),this._speakerVolumeTimers.add(u))},onCommit:p=>{u!==null&&(window.clearTimeout(u),this._speakerVolumeTimers.delete(u),u=null),h(p)},onDragEnd:()=>{this._isDraggingSlider=!1}})}),n>0){let l=e.querySelector(".panel-scroll");l&&(l.scrollTop=n)}}_renderQueueTab(e,t){if(this._queueLoading){e.innerHTML=`<div class="status-msg">${O(z("queue.loading",t))}</div>`;return}if(this._queueError){e.innerHTML=`<div class="status-msg">${O(this._queueError)}</div>`;return}let n=this._pickSelectedSpeaker(this._discoverSpeakers()),r=this._queueData,a=!!r&&Ao(r,n),o=a&&r?.current_item||null,s=a&&r?.next_item||null,l=a?Number(r?.items||0):0,c=[];if(a&&Array.isArray(r?.queue_items)&&r.queue_items.length>0){let h=o?.queue_item_id||"",p=Number(r.current_index??-1),g=Number(r.queue_offset??0);c=r.queue_items.filter((m,f)=>!(!m||h&&m.queue_item_id===h||p>=0&&g+f<=p)).slice(0,20),c.length===0&&s&&(c=[s])}else s&&(c=[s]);let d=({image:h,title:p,subtitle:g,duration:m})=>`
      <div class="result-row">
        <div class="result-main" style="cursor:default;">
          ${h?`<img class="item-thumb" src="${O(h)}" alt="" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`:'<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>'}
          <div class="item-text">
            <div class="item-title">${O(p)}</div>
            <div class="item-sub">${O([g,m>0?Yi(m):""].filter(Boolean).join(" \xB7 "))}</div>
          </div>
        </div>
      </div>
    `,u=h=>h?d({image:Cn(h),title:$o(h),subtitle:Ln(h),duration:Number(h.duration||h.media_item?.duration||0)}):"";if(!a&&n?.isActive&&n.title){let h=[n.artist,n.album].filter(Boolean).join(" \xB7 ");e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${O(z("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="queue-section-label">${O(z("queue.now_playing",t))}</div>
            ${d({image:n.pictureUrl,title:n.title,subtitle:h,duration:n.mediaDuration})}
            <div class="status-msg">${O(z("queue.external_source",t))}</div>
          </div>
        </div>
      `}else!o&&c.length===0?e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${O(z("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="status-msg">${O(z("queue.empty",t))}</div>
          </div>
        </div>
      `:e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint">${l>0?O(z("queue.items_count",t,{count:l})):""}</span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${O(z("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${o?`<div class="queue-section-label">${O(z("queue.now_playing",t))}</div>${u(o)}`:""}
            ${c.length>0?`<div class="queue-section-label">${O(z("queue.up_next",t))}</div>${c.map(u).join("")}`:""}
          </div>
        </div>
      `;this._attachImgFallbacks(e),e.querySelector("#queue-refresh-btn")?.addEventListener("click",()=>{be("selection"),this._loadQueue(!0)})}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-music-card")||customElements.define("mj-music-card",Vr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-music-card")||window.customCards.push({type:"mj-music-card",name:"MJ Music card",description:"First-party Music Assistant player, global provider search, library browser, and multi-room grouping.",preview:!1});var qr="mj_attention_seen_v1",Lo=7*24*60*60*1e3,Nn=32,Xc=5*60*1e3,fi="mj-attention-seen",ai=new Map,In=null,Mo=!1,Co=0;function Rn(){return Co+=1,`attention_source_${Co}`}function Qi(){if(In!==null)return In;let i=Date.now(),e=bn(qr,{}),t={},n=!1;if(e&&typeof e=="object"){let r=[];for(let[a,o]of Object.entries(e)){let s=typeof o?.fingerprint=="string"?o.fingerprint:"",l=Number(o?.seenAtMs||0);s&&Number.isFinite(l)&&l>0&&i-l<=Lo?r.push([a,{fingerprint:s,seenAtMs:l}]):n=!0}r.sort((a,o)=>o[1].seenAtMs-a[1].seenAtMs),r.length>Nn&&(n=!0);for(let[a,o]of r.slice(0,Nn))t[a]=o}return In=t,n&&Ji(t),In}function Ji(i){let e=Object.keys(i);if(e.length===0){eo(qr);return}if(e.length>Nn){let t=e.sort((n,r)=>(i[r]?.seenAtMs||0)-(i[n]?.seenAtMs||0));for(let n of t.slice(Nn))delete i[n]}yn(qr,i)}function Qc(i,e){try{window.dispatchEvent(new CustomEvent(fi,{detail:{key:i,fingerprint:e}}))}catch{}}function Ve(i,e,t="default"){if(!i)return;let n=String(e||"").trim();if(!n){ai.delete(i),Jc(i);return}let r=ai.get(i);r||(r=new Map,ai.set(i,r)),r.set(t,{fingerprint:n,disconnectedAtMs:0})}function Dn(i){if(!i)return;let e=Date.now();for(let t of ai.values()){let n=t.get(i);n&&n.disconnectedAtMs===0&&(n.disconnectedAtMs=e)}}function Ur(i,e=""){if(!i)return;for(let r of Array.from(ai.keys()))r.startsWith(i)&&r!==e&&ai.delete(r);let t=Qi(),n=!1;for(let r of Object.keys(t))r.startsWith(i)&&r!==e&&(delete t[r],n=!0);n&&Ji(t)}function On(i,e){if(!i||!e)return!1;let t=Qi(),n=t[i];return n?Date.now()-n.seenAtMs>Lo?(delete t[i],Ji(t),!1):n.fingerprint===String(e):!1}function oi(i,e){let t=String(e||"").trim();if(!i||!t)return;let n=Qi(),r=n[i];r&&r.fingerprint===t||(n[i]={fingerprint:t,seenAtMs:Date.now()},Ji(n),Qc(i,t))}function ri(i){if(!i)return;let e=ai.get(i);if(!e||e.size===0)return;let t=Date.now(),n="",r="",a=0;for(let[s,l]of Array.from(e.entries()))l.disconnectedAtMs===0?n=l.fingerprint:t-l.disconnectedAtMs<=Xc?l.disconnectedAtMs>=a&&(a=l.disconnectedAtMs,r=l.fingerprint):e.delete(s);if(e.size===0){ai.delete(i);return}let o=n||r;o&&oi(i,o)}function Jc(i){if(!i)return;let e=Qi();i in e&&(delete e[i],Ji(e))}function Li(i){let e=Array.isArray(i?.warnings)?i.warnings:[];if(e.length===0)return"";let t=e.map(n=>`${n.id||n.event||n.headline||"alert"}:${n.level||"yellow"}`).sort();return`${i.highestLevel||"yellow"}|${t.join(",")}`}function Pn(i="",e=""){let t=String(e||"").toLowerCase(),n=String(i||"").toLowerCase().split("/").filter(Boolean),r=n[n.length-1]||"";if((t==="#weather"||r==="weather")&&ri("weather_alerts"),t==="#cameras"&&ri("cameras"),(t==="#security-perimeter"||r==="security")&&(ri("alerts"),ri("cameras")),(r==="system"||r==="system_batteries"||r==="system_updates"||r==="system_unavailable"||i.startsWith("/config/backup"))&&ri("system_attention"),(r==="vehicles"||r.startsWith("vehicle_"))&&ri("vehicles_attention"),r.startsWith("room_")){let a=r.slice(5);a&&ri(`indoor_air:${a}`),ri("indoor_air")}}function Io(){if(Mo||typeof window>"u")return;Mo=!0,Qi();let i=()=>{Pn(window.location.pathname,window.location.hash)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("hashchange",i),window.addEventListener("mj-open-popup",e=>{let t=e?.detail?.hash||"";t&&Pn(window.location.pathname,t)})}var Zc={none:1,yellow:2,orange:3,red:4},ed=["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"],td=new Set(["meteoalarm","dynamic_weather","dmi","dwd_weather_warnings","nws_alerts","weatheralerts","meteo_france","smhi","bom","environment_canada"]),Oo=new Set(["","0","none","off","no","clear","cleared","expired","ok","normal","green","unavailable","unknown"]),No={1:"wind",2:"snow-ice",3:"thunderstorm",4:"fog",5:"high-temperature",6:"low-temperature",7:"coastal-event",8:"forest-fire",9:"avalanches",10:"rain",11:"flood",12:"rain-flood",13:"flood"},Po={wind:"mdi:weather-windy","snow-ice":"mdi:weather-snowy-heavy",thunderstorm:"mdi:weather-lightning-rainy",fog:"mdi:weather-fog","high-temperature":"mdi:thermometer-alert","low-temperature":"mdi:snowflake-alert","coastal-event":"mdi:waves-arrow-up","forest-fire":"mdi:fire-alert",avalanches:"mdi:landslide",rain:"mdi:weather-pouring",flood:"mdi:waves-arrow-up","rain-flood":"mdi:weather-pouring"},Ro={yellow:{fg:"#f9a825",bg:"rgba(249, 168, 37, 0.16)",border:"rgba(249, 168, 37, 0.42)",launcherColor:"amber"},orange:{fg:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",border:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",launcherColor:"orange"},red:{fg:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",border:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",launcherColor:"red"}},en="__mjWeatherLocationHandoff";function jn(i,e={}){if(!i||typeof window>"u")return;let t=e.targetMode||"any",n=Number(e.ttlMs||5e3);window[en]={entityId:i,targetMode:t,expiresAt:Date.now()+Math.max(500,n)}}function jo(i="full",e=1500){if(typeof window>"u")return;let t=window[en];!t||t.targetMode!==i||(t.expiresAt=Math.min(t.expiresAt,Date.now()+Math.max(250,e)))}function Ho(i="full"){if(typeof window>"u")return null;let e=window[en];return e?Date.now()>Number(e.expiresAt||0)?(delete window[en],null):e.targetMode!=="any"&&e.targetMode!==i?null:(delete window[en],e.entityId||null):null}function Hn(i,e){let t=[],n=new Set,r=e||null;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Zi(i,e,t,n){if(!e||!i?.states?.[e]||t.has(e))return!1;let r=i.entities?.[e];if(r&&(r.hidden===!0||r.hidden_by!=null||r.disabled_by!=null))return!1;let a=Hn(i,r?.device_id);return!(a.some(s=>s.disabled_by!=null)||[...Array.isArray(r?.labels)?r.labels:[],...a.flatMap(s=>Array.isArray(s.labels)?s.labels:[])].some(s=>n.has(s)))}function id(i){let e=i?.user?.id;if(!e||!i?.states)return null;for(let[t,n]of Object.entries(i.states))if(t.startsWith("person.")&&n?.attributes?.user_id===e)return t;return null}function Ni(i){if(i==null)return"none";let e=String(i).trim().toLowerCase();return!e||Oo.has(e)?"none":/\b(red|rød|extreme)\b/.test(e)||/^4(?:\b|;)/.test(e)?"red":/\b(orange|severe)\b/.test(e)||/^3(?:\b|;)/.test(e)?"orange":(/\b(yellow|gul|moderate|minor|advisory)\b/.test(e)||/^2(?:\b|;)/.test(e),"yellow")}function Wr(i){return Zc[Ni(i)]||1}function tn(i){let e=Ni(i);return Ro[e]||Ro.yellow}function Kr(i){if(i==null)return"";let e=String(i).trim().toLowerCase();if(!e)return"";let t=e.match(/^(\d{1,2})\b/);if(t){let n=Number(t[1]);if(No[n])return No[n]}return e.includes("thunder")||e.includes("lightning")||e.includes("torden")?"thunderstorm":e.includes("snow")||e.includes("sleet")||e.includes("sne")||e.includes("isglat")||e.includes("isslag")||/(?:^|[\s_-])(ice|is)(?:$|[\s_-])/.test(e)?"snow-ice":e.includes("wind")||e.includes("gale")||e.includes("storm")||e.includes("bl\xE6st")||e.includes("vind")?"wind":e.includes("fog")||e.includes("t\xE5ge")?"fog":e.includes("high-temp")||e.includes("high temp")||e.includes("heat")||e.includes("varme")||e.includes("hede")?"high-temperature":e.includes("low-temp")||e.includes("low temp")||e.includes("cold")||e.includes("frost")||e.includes("kulde")?"low-temperature":e.includes("coastal")||e.includes("surge")||e.includes("forh\xF8jet vandstand")?"coastal-event":e.includes("flood")||e.includes("oversv\xF8m")?"flood":e.includes("fire")||e.includes("brand")?"forest-fire":e.includes("avalanche")||e.includes("lavine")?"avalanches":e.includes("rain")||e.includes("regn")||e.includes("skybrud")||e.includes("nedb\xF8r")?"rain":""}function Fn(i,e="yellow"){let t=Kr(i);if(t&&Po[t])return Po[t];let n=Ni(e);return n==="red"?"mdi:alert-octagon":n==="orange"?"mdi:alert":"mdi:weather-cloudy-alert"}function nd(i,e,t,n,r){if(!e.startsWith("binary_sensor.")&&!e.startsWith("sensor."))return!1;if(n.has(e))return!0;let a=i?.states?.[e];if(!a)return!1;let o=i.entities?.[e],s=Hn(i,o?.device_id);if([...Array.isArray(o?.labels)?o.labels:[],...s.flatMap(_=>Array.isArray(_.labels)?_.labels:[])].some(_=>String(_).toLowerCase()===r))return!1;let c=String(o?.platform||"").toLowerCase(),d=e.toLowerCase(),u=new Set(d.split(/[._-]+/).filter(Boolean));if(ed.some(_=>c===_||c.startsWith(`${_}_`)||u.has(_)))return!1;let h=a.attributes||{},p=String(h.device_class||"").toLowerCase(),g=String(o?.translation_key||"").toLowerCase(),m=Array.isArray(h.warnings)||h.awareness_level!=null||h.highest_level!=null||h.headline!=null&&(h.severity!=null||h.expires!=null||h.onset!=null),f=g.includes("warning")||g.includes("alert")||d.includes("warning")||d.includes("alert")||d.includes("varsel")||d.includes("advarsel"),b=o?.device_id||null;return b&&t.has(b)?e.startsWith("binary_sensor.")?p==="safety"||m||f:m||f:c==="meteoalarm"&&e.startsWith("binary_sensor.")?!0:td.has(c)?p==="safety"||m||f:!!(m||(d.includes("weather")||d.includes("vejr")||c.includes("weather"))&&f)}function rd(i,e,t={}){let n=i?.states?.[e];if(!n)return[];let r=String(n.state??"").trim(),a=r.toLowerCase();if(!r||a==="unavailable"||a==="unknown")return[];let o=e.startsWith("binary_sensor.");if(!(o?a==="on":!Oo.has(a)))return[];let l=n.attributes||{},c=String(l.region_code||t.regionCode||"").trim(),d=String(l.region_name||l.areaDesc||t.regionName||"").trim(),u=t.entityId||"",h=t.name||"";if(Array.isArray(l.warnings)&&l.warnings.length>0){let v=l.warnings.filter(w=>w&&typeof w=="object").map((w,S)=>{let T=Ni(w.level||w.severity||l.highest_level),x=Number(w.level_rank)||Wr(T),M=String(w.headline||w.event||l.headline||l.friendly_name||e).trim(),k=String(w.event||M).trim(),E=Kr(w.type||k||M),L=w.id||`${c||d||e}:${k||M}:${w.onset||S}`;return{id:String(L),entityId:e,locationEntityId:u,locationName:h,regionCode:c,regionName:d,level:T==="none"?"yellow":T,levelRank:Math.max(2,x),type:E,headline:M,event:k,description:String(w.description||"").trim(),impacts:String(w.impacts||"").trim(),instruction:String(w.instruction||"").trim(),onset:w.onset||null,expires:w.expires||null}});return v.sort((w,S)=>S.levelRank-w.levelRank),v}let p=l.awareness_level??l.highest_level??l.severity??(o?"yellow":r),g=Ni(p),m=g==="none"?"yellow":g,f=String(l.headline||l.event||l.friendly_name||e).trim(),b=String(l.event||f).trim(),_=Kr(l.awareness_type||b||f),y=String(l.description||(!o&&r!==f?r:"")).trim();return[{id:String(l.identifier||`${c||d||e}:${b||f}:${l.onset||l.effective||""}`),entityId:e,locationEntityId:u,locationName:h,regionCode:c,regionName:d,level:m,levelRank:Math.max(2,Wr(m)),type:_,headline:f,event:b,description:y,impacts:String(l.impacts||"").trim(),instruction:String(l.instruction||"").trim(),onset:l.onset||l.effective||null,expires:l.expires||null}]}function Do(i,e,t){if(i==null||i==="")return null;let n=Number(i);return!Number.isFinite(n)||n<e||n>t?null:n}function Gr(i){if(typeof i!="string")return null;let e=i.trim();if(!e)return null;try{return new Intl.DateTimeFormat("en-GB",{timeZone:e}),e}catch{return null}}function Ii(i){let e=Do(i?.latitude,-90,90),t=Do(i?.longitude,-180,180);return e===null||t===null?{latitude:null,longitude:null}:{latitude:e,longitude:t}}function ad(i){if(!Array.isArray(i))return[];let e=[];for(let t of i)if(typeof t=="string"&&t.trim())e.push({entity:t.trim()});else if(t&&typeof t=="object"&&typeof t.entity=="string"&&t.entity.trim()){let n=[];if(typeof t.alert_entity=="string"&&t.alert_entity.trim()&&n.push(t.alert_entity.trim()),Array.isArray(t.alert_entities))for(let a of t.alert_entities)typeof a=="string"&&a.trim()&&n.push(a.trim());let r=Ii(t);e.push({entity:t.entity.trim(),name:typeof t.name=="string"&&t.name.trim()?t.name.trim():null,person:typeof t.person=="string"&&t.person.trim()?t.person.trim():null,isHome:t.is_home===!0,includeOutdoorSensors:t.include_outdoor_sensors===void 0?null:!!t.include_outdoor_sensors,latitude:r.latitude,longitude:r.longitude,timezone:Gr(t.timezone||t.time_zone),alertEntities:n})}return e}function Fo(i,e){if(!e)return"";let t=[],n=e.trackedPersonId;if(n&&i?.states?.[n]){let o=String(i.states[n].state||"").trim();if(o&&!["not_home","unknown","unavailable"].includes(o.toLowerCase())){let s=o;o.toLowerCase()==="home"&&(s=i.states["zone.home"]?.attributes?.friendly_name||o),s&&s.toLowerCase()!==String(e.name||"").toLowerCase()&&t.push(s)}}let r=String(e.regionName||"").trim(),a=r.toLowerCase();return r&&!["outside_denmark","unknown","unavailable","none"].includes(a)&&!t.some(o=>o.toLowerCase()===a)&&a!==String(e.name||"").toLowerCase()&&t.push(r),t.join(" \xB7 ")}function Wt(i,e={}){if(!i?.states)return{locations:[],defaultLocation:null,userDynamicLocation:null,homeLocation:null,currentUserPersonId:null};let t=new Set(e?.excluded_entities||e?.exclusions?.entities||[]),n=new Set(e?.excluded_labels||e?.exclusions?.labels||[]),r=String(e?.vehicle_label||e?.vehicles?.label||"vehicle").toLowerCase(),a=e?.home_weather_entity||e?.weather?.entity||e?.entity||null,o=ad(e?.locations||e?.weather?.locations||[]),s=id(i),l=Object.keys(i.states).filter(k=>k.startsWith("weather.")&&Zi(i,k,t,n)).sort((k,E)=>{let L=i.states[k]?.attributes?.friendly_name||k,$=i.states[E]?.attributes?.friendly_name||E;return String(L).localeCompare(String($))}),c=new Map(o.map(k=>[k.entity,k])),d=new Set(o.flatMap(k=>k.alertEntities||[])),u=[];if(o.length>0){for(let k of o)Zi(i,k.entity,t,n)&&(k.person&&s&&k.person!==s||k.person&&!s||u.push(k.entity));if(s)for(let k of l){if(u.includes(k))continue;(i.states[k]?.attributes||{}).tracked_entity===s&&u.unshift(k)}}else u=[...l];let h=[];for(let k of u){let E=i.states[k];if(!E)continue;let L=E.attributes||{},$=i.entities?.[k],N=c.get(k)||null,I=String(L.tracking_mode||"").toLowerCase(),P=typeof L.tracked_entity=="string"?L.tracked_entity:null,D=N?.person||(P&&P.startsWith("person.")?P:null),R=I==="dynamic"||!!D,V=!!(R&&s&&D===s);if(!!(R&&D&&D!==s)&&!N)continue;let Q=String(L.friendly_name||k).trim(),F=String(L.region_code||"").trim(),J=String(L.region_name||"").trim(),H=N?.latitude!=null&&N?.longitude!=null?{latitude:N.latitude,longitude:N.longitude}:{latitude:null,longitude:null},q=Ii(L),G=D?Ii(i.states?.[D]?.attributes):{latitude:null,longitude:null},ne=P?Ii(i.states?.[P]?.attributes):{latitude:null,longitude:null},ge=H.latitude!==null?H:q.latitude!==null?q:G.latitude!==null?G:ne,xe=N?.timezone||Gr(L.timezone||L.time_zone)||null;h.push({entityId:k,deviceId:$?.device_id||null,configName:N?.name||null,name:N?.name||Q,friendlyName:Q,isDynamic:R,isCurrentUserDynamic:V,trackedEntity:P,trackedPersonId:D,isConfiguredHome:!!N?.isHome,includeOutdoorSensors:N?N.includeOutdoorSensors:null,explicitAlertEntities:(N?.alertEntities||[]).filter(fe=>Zi(i,fe,t,n)),regionCode:F,regionName:J,latitude:ge.latitude,longitude:ge.longitude,timezone:xe,uvEntityId:null,alertEntityIds:[],activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1})}let p=h.find(k=>k.isConfiguredHome)||h.find(k=>a&&k.entityId===a&&!k.isDynamic)||h.find(k=>k.trackedEntity==="zone.home")||h.find(k=>!k.isDynamic&&(k.entityId.toLowerCase().includes("home")||k.entityId.toLowerCase().includes("hjem")||k.name.toLowerCase()==="home"||k.name.toLowerCase()==="hjem"))||h.find(k=>!k.isDynamic)||h[0]||null,g=Ii(i.config),m=Ii(i.states?.["zone.home"]?.attributes),f=g.latitude!==null?g:m,b=Gr(i.config?.time_zone);for(let k of h)if(k.isHome=!!(p&&k.entityId===p.entityId),k.isHome&&((k.latitude===null||k.longitude===null)&&(k.latitude=f.latitude,k.longitude=f.longitude),k.timezone||(k.timezone=b)),k.includeOutdoorSensors===null){let E=k.isCurrentUserDynamic&&k.trackedPersonId&&String(i.states?.[k.trackedPersonId]?.state||"").toLowerCase()==="home";k.includeOutdoorSensors=k.isHome||!!E}o.length===0&&h.sort((k,E)=>{let L=k.isCurrentUserDynamic?0:k.isHome?1:2,$=E.isCurrentUserDynamic?0:E.isHome?1:2;return L!==$?L-$:k.name.localeCompare(E.name)});let _=new Set;for(let k of l){let E=i.entities?.[k]?.device_id;E&&_.add(E)}let y=[];for(let k of Object.keys(i.states))Zi(i,k,t,n)&&nd(i,k,_,d,r)&&y.push({entityId:k,deviceId:i.entities?.[k]?.device_id||null,isBinary:k.startsWith("binary_sensor.")});let v=new Set;for(let k of h)for(let E of k.explicitAlertEntities)k.alertEntityIds.includes(E)||k.alertEntityIds.push(E),v.add(E);let w=new Map;for(let k of h)k.deviceId&&!w.has(k.deviceId)&&w.set(k.deviceId,k);if(w.size>0&&i.entities)for(let[k,E]of Object.entries(i.entities)){if(!k.startsWith("sensor.")||!E?.device_id)continue;let L=w.get(E.device_id);if(!L||L.uvEntityId||!Zi(i,k,t,n))continue;let $=i.states?.[k],N=String(E.translation_key||"").toLowerCase(),I=k.toLowerCase(),P=String($?.attributes?.unit_of_measurement||"").toLowerCase();(N==="uv_index"||I.endsWith("_uv_index")||I.includes("uv_index")||P==="uv index")&&(L.uvEntityId=k)}let S=new Map;for(let k of y)k.deviceId&&(S.has(k.deviceId)||S.set(k.deviceId,[]),S.get(k.deviceId).push(k));for(let[k,E]of S.entries()){let L=w.get(k);if(!L){if(_.has(k))for(let I of E)v.add(I.entityId);continue}let $=E.filter(I=>I.isBinary),N=$.length>0?$:E;for(let I of N)L.alertEntityIds.includes(I.entityId)||L.alertEntityIds.push(I.entityId);for(let I of E)v.add(I.entityId)}let T=y.filter(k=>!v.has(k.entityId));for(let k of T){let E=i.states[k.entityId],L=[k.entityId,E?.attributes?.friendly_name||"",E?.attributes?.areaDesc||"",E?.attributes?.region_name||""].join(" ").toLowerCase(),$=h.filter(I=>[I.name,I.regionName].map(D=>String(D||"").trim().toLowerCase()).filter(D=>D.length>=3).some(D=>L.includes(D))),N=$.length===1?$[0]:p||h[0];N&&!N.alertEntityIds.includes(k.entityId)&&N.alertEntityIds.push(k.entityId)}for(let k of h){let E=[],L=new Set;for(let $ of k.alertEntityIds){let N=rd(i,$,k);for(let I of N)L.has(I.id)||(L.add(I.id),E.push(I))}E.sort(($,N)=>N.levelRank-$.levelRank),k.activeAlerts=E,E.length>0&&(k.highestAlertLevel=E[0].level,k.highestAlertRank=E[0].levelRank)}let x=h.find(k=>k.isCurrentUserDynamic)||null,M=x||p||h[0]||null;return{locations:h,defaultLocation:M,userDynamicLocation:x,homeLocation:p,currentUserPersonId:s}}function Bo(i,e={}){let{defaultLocation:t}=Wt(i,e);return t?.entityId||null}function zo(i,e={}){let{homeLocation:t,defaultLocation:n}=Wt(i,e);return t?.entityId||n?.entityId||null}function Pi(i,e={}){let t=Ni(e?.home_alert_min_level||e?.weather?.home_alert_min_level||"yellow"),n=Math.max(2,Wr(t)),{userDynamicLocation:r,homeLocation:a}=Wt(i,e),o=[];r&&o.push(r),a&&(!r||a.entityId!==r.entityId)&&o.push(a);let s=[],l=new Set;for(let d of o)for(let u of d.activeAlerts||[]){if(u.levelRank<n)continue;let h=u.id||`${u.regionCode||u.regionName}:${u.event||u.headline}`;l.has(h)||(l.add(h),s.push({...u,isCurrentUserLocation:d.isCurrentUserDynamic,isHomeLocation:d.isHome}))}s.sort((d,u)=>u.levelRank!==d.levelRank?u.levelRank-d.levelRank:d.isCurrentUserLocation!==u.isCurrentUserLocation?d.isCurrentUserLocation?-1:1:String(d.onset||"").localeCompare(String(u.onset||"")));let c=s[0]||null;return{warnings:s,highestLevel:c?c.level:"none",highestRank:c?c.levelRank:1,targetLocationEntityId:c?c.locationEntityId:null,targetLocationName:c&&(c.regionName||c.locationName)||""}}var Yr={en:{"card.name":"MJ Navigation tile","card.description":"Native tile-style navigation and summary card with semantic icon badge and chevron.","editor.title":"Title","editor.subtitle":"Subtitle","editor.icon":"Icon","editor.color":"Accent color","editor.navigation_path":"Navigation path","editor.show_chevron":"Show navigation chevron","live.all_healthy":"All systems healthy","live.all_good":"All clear","live.low_battery_one":"1 low battery","live.low_battery_many":"{count} low batteries","live.low_short":"{count} low","live.updates_one":"1 update","live.updates_many":"{count} updates","live.updates_available":"{count} available","live.unavailable_count":"{count} unavailable","live.backup_ok":"Healthy","live.backup_attention":"Attention needed","weather.clear-night":"Clear night","weather.cloudy":"Cloudy","weather.exceptional":"Exceptional","weather.fog":"Fog","weather.hail":"Hail","weather.lightning":"Lightning","weather.lightning-rainy":"Thunderstorm","weather.partlycloudy":"Partly cloudy","weather.pouring":"Heavy rain","weather.rainy":"Rainy","weather.snowy":"Snowy","weather.snowy-rainy":"Sleet","weather.sunny":"Sunny","weather.windy":"Windy","weather.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Navigationsflise","card.description":"Navigations- og statuskort i native Tile-stil med semantisk ikon-badge og pil.","editor.title":"Titel","editor.subtitle":"Undertitel","editor.icon":"Ikon","editor.color":"Accentfarve","editor.navigation_path":"Navigationssti","editor.show_chevron":"Vis navigationspil","live.all_healthy":"Alt k\xF8rer normalt","live.all_good":"Alt i orden","live.low_battery_one":"1 lavt batteri","live.low_battery_many":"{count} lave batterier","live.low_short":"{count} lave","live.updates_one":"1 opdatering","live.updates_many":"{count} opdateringer","live.updates_available":"{count} tilg\xE6ngelige","live.unavailable_count":"{count} utilg\xE6ngelige","live.backup_ok":"Sund","live.backup_attention":"Kr\xE6ver opm\xE6rksomhed","weather.clear-night":"Klar nat","weather.cloudy":"Overskyet","weather.exceptional":"Us\xE6dvanligt","weather.fog":"T\xE5ge","weather.hail":"Hagl","weather.lightning":"Lyn","weather.lightning-rainy":"Tordenvejr","weather.partlycloudy":"Delvist skyet","weather.pouring":"Skybrud","weather.rainy":"Regn","weather.snowy":"Sne","weather.snowy-rainy":"Slud","weather.sunny":"Solskin","weather.windy":"Bl\xE6sende","weather.windy-variant":"Bl\xE6sende & skyet"}},nn={neutral:{bg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09)",fg:"var(--secondary-text-color)"},primary:{bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",fg:"var(--primary-color, #03a9f4)"},green:{bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",fg:"var(--success-color, #4caf50)"},yellow:{bg:"rgba(249, 168, 37, 0.18)",fg:"#f9a825",onFg:"#1c1c1c"},amber:{bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.2)",fg:"var(--state-light-active-color, #ffc107)",onFg:"#1c1c1c"},orange:{bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",fg:"var(--warning-color, #ff9800)"},red:{bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",fg:"var(--error-color, #f44336)"},blue:{bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)",fg:"var(--info-color, #03a9f4)"},purple:{bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.18)",fg:"var(--purple-color, #ab47bc)"},teal:{bg:"rgba(38, 166, 154, 0.18)",fg:"#26a69a"}},od={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"};function sd(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase().startsWith("da")?"da":"en"}function tt(i,e="en",t={}){let r=(Yr[e]||Yr.en)[i]??Yr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function ld(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function cd(i,e){let t=Number(e?.low_battery_threshold??20),n=e?.show_updates!==!1,r=e?.show_unavailable!==!1,a=_t(e),o=Date.now(),s=vt(i,e),l=new Set(e?.excluded_entities||[]),c=new Set(e?.excluded_devices||[]),d=new Set(e?.excluded_areas||[]),u=new Set(e?.excluded_labels||[]),h=0,p=0,g=0,m=0,f=null,b=null;for(let[v,w]of Object.entries(i?.states||{})){if(l.has(v))continue;let S=i.entities?.[v];if(S&&(S.hidden===!0||S.hidden_by!=null||S.disabled_by!=null))continue;let T=ld(i,S?.device_id);if(T.some(E=>E.disabled_by!=null||c.has(E.id)))continue;let x=S?.area_id||T.find(E=>E.area_id)?.area_id||null;if(x&&d.has(x)||u.size>0&&[...Array.isArray(S?.labels)?S.labels:[],...T.flatMap(L=>Array.isArray(L.labels)?L.labels:[])].some(L=>u.has(L)))continue;let M=w?.state,k=w?.attributes?.device_class;if(r&&M==="unavailable"&&!wt(v,S,w,T,s)){let E=bt(w,a,o);E.isEligible?g+=1:E.expiresAtMs&&(m===0||E.expiresAtMs<m)&&(m=E.expiresAtMs)}if(n&&v.startsWith("update.")&&M==="on"&&(p+=1),v.startsWith("sensor.")&&k==="battery"){let E=Number(M);!Number.isNaN(E)&&E<=t&&(h+=1)}else v.startsWith("binary_sensor.")&&k==="battery"&&M==="on"&&(h+=1);v.startsWith("sensor.")&&v.includes("backup")&&(v.includes("last_successful")&&f===null?f=M:v.includes("manager_state")&&b===null&&(b=M))}let _=b==="error";return{lowBatteryCount:h,pendingUpdatesCount:p,unavailableCount:g,soonestUnavailableExpiryMs:m,hasBackupError:_,isHealthyBackup:!!(f&&f!=="unknown"&&f!=="unavailable"&&!_),backupLastState:f}}function rn(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function dd(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function ud(i){if(!i)return;if(dd("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){let t=i;window.location.hash!==t&&(window.location.hash=t),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var Xr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this._currentAttentionKey="",this._currentAttentionFingerprint="",this._attentionSourceId=Rn(),this._onAttentionSeen=()=>{this.isConnected&&this._config?.live_metric&&this._hass&&this._render(!1)}}static getConfigForm(){return{schema:[{name:"title",required:!0,selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"icon",selector:{icon:{}}},{name:"color",selector:{select:{mode:"dropdown",options:["neutral","primary","green","yellow","amber","orange","red","blue","purple","teal"]}}}]},{name:"navigation_path",selector:{text:{}}},{name:"show_chevron",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return tt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"Devices",subtitle:"View all devices",icon:"mdi:devices",color:"primary",navigation_path:"system_devices",show_chevron:!0}}setConfig(e){this._config={title:"",subtitle:"",icon:"mdi:chevron-right",color:"neutral",navigation_path:"",show_chevron:!0,show_badge:!1,badge_color:"",badge_icon:"",badge_count:0,live_metric:"",low_battery_threshold:20,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._render(!0)}connectedCallback(){window.addEventListener(fi,this._onAttentionSeen),this._config?.live_metric&&this._hass&&this._render(!0)}disconnectedCallback(){Dn(this._attentionSourceId),window.removeEventListener(fi,this._onAttentionSeen),this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass&&this._render(!1)},t)}set hass(e){if(this._hass=e,!(!this._config?.live_metric||!this.isConnected)){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}_resolvePresentation(){let e=this._config.subtitle||"",t=this._config.icon||"mdi:chevron-right",n=this._config.color||"neutral",r=!!this._config.show_badge,a=this._config.badge_color||"",o=this._config.badge_icon||"",s=Math.max(0,Number(this._config.badge_count||0)),l=this._config.live_metric,c=0,d="",u="";if(l&&this._hass){let p=sd(this._config,this._hass),g=l==="weather"?null:cd(this._hass,this._config);if(g&&(l==="system_summary"||l==="unavailable")&&(c=g.soonestUnavailableExpiryMs||0),l==="system_summary"){let m=[];g.lowBatteryCount>0&&m.push(g.lowBatteryCount===1?tt("live.low_battery_one",p):tt("live.low_battery_many",p,{count:g.lowBatteryCount})),g.pendingUpdatesCount>0&&m.push(g.pendingUpdatesCount===1?tt("live.updates_one",p):tt("live.updates_many",p,{count:g.pendingUpdatesCount})),g.unavailableCount>0&&m.push(tt("live.unavailable_count",p,{count:g.unavailableCount}));let f=g.lowBatteryCount+g.pendingUpdatesCount+g.unavailableCount+(g.hasBackupError?1:0);f>0?(e=m.length>0?m.slice(0,2).join(" \xB7 "):tt("live.backup_attention",p),n=g.lowBatteryCount>0||g.hasBackupError?"red":"orange",r=!0,a=n,s=f,g.lowBatteryCount>0||g.hasBackupError||g.unavailableCount>0?(d="system_attention",u=`bat:${g.lowBatteryCount}|unavail:${g.unavailableCount}|bak:${g.hasBackupError?1:0}`,Ve(d,u,this._attentionSourceId)):Ve("system_attention","",this._attentionSourceId)):(e=tt("live.all_healthy",p),n="green",r=!1,a="",s=0,Ve("system_attention","",this._attentionSourceId))}else if(l==="low_batteries")g.lowBatteryCount>0?(e=tt("live.low_short",p,{count:g.lowBatteryCount}),t="mdi:battery-alert",n="red",r=!0,a="red",s=g.lowBatteryCount):(e=tt("live.all_good",p),t="mdi:battery-check-outline",n="green",r=!1,a="",s=0);else if(l==="pending_updates")g.pendingUpdatesCount>0?(e=tt("live.updates_available",p,{count:g.pendingUpdatesCount}),t="mdi:update",n="blue",r=!0,a="blue",s=g.pendingUpdatesCount):(e=tt("live.all_good",p),t="mdi:update",n="green",r=!1,a="",s=0);else if(l==="unavailable")g.unavailableCount>0?(e=tt("live.unavailable_count",p,{count:g.unavailableCount}),t="mdi:cloud-off-outline",n="orange",r=!0,a="orange",s=g.unavailableCount):(e=tt("live.all_good",p),t="mdi:check-circle-outline",n="green",r=!1,a="",s=0);else if(l==="weather"){let m={home_weather_entity:this._config.home_weather_entity||null,locations:this._config.locations||[],home_alert_min_level:this._config.home_alert_min_level||"yellow",excluded_entities:this._config.excluded_entities||[],excluded_labels:this._config.excluded_labels||[],vehicle_label:this._config.vehicle_label||"vehicle"},b=Wt(this._hass,m).defaultLocation?.entityId||(this._config.weather_entity&&this._hass.states?.[this._config.weather_entity]?this._config.weather_entity:Object.keys(this._hass.states||{}).find(y=>y.startsWith("weather.")))||null,_=b?this._hass.states[b]:null;if(_){let y=String(_.state||""),v=tt(`weather.${y}`,p),w=_.attributes?.temperature,S=_.attributes?.temperature_unit||"\xB0C",T=w!=null&&!Number.isNaN(Number(w))?`${Number(w).toFixed(1)} ${S}`:"";e=[v,T].filter(Boolean).join(" \xB7 "),t=od[y]||"mdi:weather-partly-cloudy",n=y==="sunny"?"amber":y==="clear-night"?"purple":"blue";let x=Pi(this._hass,m);if(x.warnings.length>0){let M=x.highestLevel||"yellow";r=!0,a=M==="red"?"red":M==="orange"?"orange":"yellow",o="mdi:exclamation",s=0,d="weather_alerts",u=Li(x),Ve(d,u,this._attentionSourceId)}else r=!1,a="",o="",s=0,Ve("weather_alerts","",this._attentionSourceId)}}else if(l==="backup")if(g.isHealthyBackup){if(e=tt("live.backup_ok",p),g.backupLastState){let m=new Date(g.backupLastState);if(!Number.isNaN(m.getTime())){let f=String(m.getHours()).padStart(2,"0"),b=String(m.getMinutes()).padStart(2,"0");e=`${e} \xB7 ${f}:${b}`}}t="mdi:cloud-check-outline",n="green",r=!1,a="",s=0}else e=tt("live.backup_attention",p),t="mdi:cloud-alert-outline",n="orange",r=!0,a="red",s=0}let h=!!(d&&u&&!On(d,u));return this._currentAttentionKey=d,this._currentAttentionFingerprint=u,this._syncUnavailableExpiryTimer(c),{subtitle:e,icon:t,color:n,showBadge:r,badgeColor:a,badgeIcon:o,badgeCount:s,hasUnseenAttention:h}}getCardSize(){return 1}getGridOptions(){return{columns:6,rows:1,min_columns:6,min_rows:1}}_render(e=!1){if(!this.shadowRoot)return;let{subtitle:t,icon:n,color:r,showBadge:a,badgeColor:o,badgeIcon:s,badgeCount:l,hasUnseenAttention:c}=this._resolvePresentation(),d=[this._config.title,t,n,r,a?1:0,o,s,l,c?1:0,this._config.navigation_path,this._config.show_chevron!==!1?1:0].join("|");if(!e&&d===this._lastSignature)return;this._lastSignature=d;let u=nn[r]||nn.neutral,h=!!this._config.navigation_path,p=a||l>0||!!s,g=nn[o]||nn[r]||nn.orange,m=g.onFg||"#ffffff",f=p?s?`<span class="icon-badge icon" style="background: ${g.fg}; color: ${m};"><ha-icon icon="${rn(s)}"></ha-icon></span>`:l>0?`<span class="icon-badge count" style="background: ${g.fg}; color: ${m};">${l>99?"99+":l}</span>`:`<span class="icon-badge dot" style="background: ${g.fg};"></span>`:"",b=t?`<div class="tile-subtitle">${rn(t)}</div>`:"",_=h&&this._config.show_chevron!==!1?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"";if(this.shadowRoot.innerHTML=`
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
        aria-label="${rn(this._config.title)}"
      >
        <div class="icon-circle ${c?"has-attention":""}">
          <ha-icon icon="${rn(n)}"></ha-icon>
          ${f}
        </div>
        <div class="tile-body">
          <div class="tile-title">${rn(this._config.title)}</div>
          ${b}
        </div>
        ${_}
      </ha-card>
    `,h){let y=this.shadowRoot.querySelector("ha-card"),v=()=>{this._currentAttentionKey&&this._currentAttentionFingerprint&&oi(this._currentAttentionKey,this._currentAttentionFingerprint),ud(this._config.navigation_path)};y?.addEventListener("click",v),y?.addEventListener("keydown",w=>{(w.key==="Enter"||w.key===" ")&&(w.preventDefault(),v())})}}};customElements.get("mj-nav-tile-card")||customElements.define("mj-nav-tile-card",Xr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-nav-tile-card")||window.customCards.push({type:"mj-nav-tile-card",name:"MJ Navigation tile",description:"Native tile-style navigation and summary card with semantic icon badge and chevron.",preview:!0});var Qr={en:{"card.name":"MJ Navbar card","card.description":"Responsive docked bottom bar and desktop side rail with live attention badges.","editor.base_path":"Dashboard base path","editor.desktop_position":"Desktop position","editor.desktop_min_width":"Desktop breakpoint (px)","editor.mobile_mode":"Mobile style","editor.mobile_show_labels":"Show labels on mobile","editor.show_media_player":"Show floating Now Playing bar","media.pause":"Pause","media.play":"Play","media.turn_off":"Turn off","media.paused_state":"Paused","media.buffering_state":"Loading...","media.next":"Next track","media.volume":"Volume","media.mute":"Toggle mute","media.switch_player":"Switch active player","media.close_volume":"Close volume controls","media.minimize":"Minimize player","media.expand":"Show Now Playing bar","media.group":"Speaker group","media.group_close":"Close speaker group","media.group_leader":"Main","media.group_error":"Could not update speaker group for {name}.","editor.position_left":"Left rail","editor.position_right":"Right rail","editor.position_bottom":"Bottom bar","editor.mode_docked":"Docked full-width","editor.mode_floating":"Floating pill"},da:{"card.name":"MJ Navigationsbar","card.description":"Responsiv bundbar p\xE5 mobil og sidebj\xE6lke p\xE5 desktop med live statusprik.","editor.base_path":"Dashboard basissti","editor.desktop_position":"Desktop-placering","editor.desktop_min_width":"Desktop-skillepunkt (px)","editor.mobile_mode":"Mobil-stil","editor.mobile_show_labels":"Vis tekst p\xE5 mobil","editor.show_media_player":"Vis sv\xE6vende Afspiller nu-bar","media.pause":"Pause","media.play":"Afspil","media.turn_off":"Sluk","media.paused_state":"Sat p\xE5 pause","media.buffering_state":"Indl\xE6ser...","media.next":"N\xE6ste nummer","media.volume":"Lydstyrke","media.mute":"Sl\xE5 lyd til eller fra","media.switch_player":"Skift aktiv afspiller","media.close_volume":"Luk lydstyrkekontrol","media.minimize":"Minim\xE9r afspiller","media.expand":"Vis Afspiller nu-bar","media.group":"H\xF8jttalergruppe","media.group_close":"Luk h\xF8jttalergruppe","media.group_leader":"Hoved","media.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","editor.position_left":"Venstre sidebj\xE6lke","editor.position_right":"H\xF8jre sidebj\xE6lke","editor.position_bottom":"Bundbar","editor.mode_docked":"Fuld bredde i bund","editor.mode_floating":"Sv\xE6vende pille"}},hd=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--mdc-theme-surface","--rgb-card-background-color","--primary-color","--rgb-primary-color","--primary-text-color","--secondary-text-color","--divider-color","--ha-card-border-color","--warning-color","--error-color","--app-header-background-color"];function pd(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Qe(i,e="en",t={}){let r=(Qr[e]||Qr.en)[i]??Qr.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function _e(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Xe(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Jr(){try{return document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")||null}catch{return null}}function md(i){try{let e=i?.getRootNode?.(),t=0;for(;e&&t<12;){let n=e.host;if(!n)break;if(n.tagName==="HUI-SECTIONS-VIEW")return n.shadowRoot?.querySelector(".wrapper, .container")||n;e=n.getRootNode?.(),t+=1}}catch{}return null}function gd(){try{window.scrollTo({top:0,behavior:"smooth"});let t=Jr()?.shadowRoot?.querySelector("hui-root")?.shadowRoot?.querySelector("#view");t&&typeof t.scrollTo=="function"&&t.scrollTo({top:0,behavior:"smooth"})}catch{}}function na(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function fd(i,e){if(!i?.states)return{hasAttention:!1,soonestUnavailableExpiryMs:0};let t=Number(e.low_battery_threshold??20),n=e.show_updates!==!1,r=e.show_unavailable!==!1,a=_t(e),o=Date.now(),s=vt(i,e),l=new Set(e.excluded_entities||[]),c=new Set(e.excluded_devices||[]),d=new Set(e.excluded_areas||[]),u=new Set(e.excluded_labels||[]),h=i.entities||{},p=i.devices||{},g=0;for(let[m,f]of Object.entries(i.states)){if(l.has(m))continue;let b=h[m];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let _=na(p,b?.device_id);if(_.some(S=>S.disabled_by!=null||c.has(S.id)))continue;let y=b?.area_id||_.find(S=>S.area_id)?.area_id||null;if(y&&d.has(y)||u.size>0&&[...Array.isArray(b?.labels)?b.labels:[],..._.flatMap(T=>Array.isArray(T.labels)?T.labels:[])].some(T=>u.has(T)))continue;let v=f?.state,w=f?.attributes?.device_class;if(n&&m.startsWith("update.")&&v==="on")return{hasAttention:!0,soonestUnavailableExpiryMs:0};if(m.startsWith("sensor.")&&w==="battery"){let S=Number(v);if(!Number.isNaN(S)&&S<=t)return{hasAttention:!0,soonestUnavailableExpiryMs:0}}if(m.startsWith("binary_sensor.")&&w==="battery"&&v==="on")return{hasAttention:!0,soonestUnavailableExpiryMs:0};if(r&&v==="unavailable"&&!wt(m,b,f,_,s)){let S=bt(f,a,o);if(S.isEligible)return{hasAttention:!0,soonestUnavailableExpiryMs:0};S.expiresAtMs&&(g===0||S.expiresAtMs<g)&&(g=S.expiresAtMs)}if(m.startsWith("sensor.")&&m.includes("backup")&&m.includes("manager_state")&&v==="error")return{hasAttention:!0,soonestUnavailableExpiryMs:0}}return{hasAttention:!1,soonestUnavailableExpiryMs:g}}var _d=1,Zr=4,ea=8,bd=32,yd=256,vd=4096,wd=16384,qo=524288,Bn=new Set;function xd(i,e={}){if(!i)return;let t=Number(e.min??0),n=Number(e.max??100),r=!!e.disabled,a="idle",o=null,s=0,l=0,c=h=>{let p=i.getBoundingClientRect(),g=p.width>0?Math.max(0,Math.min(1,(h-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+g*(n-t))},d=h=>{let p=Math.max(t,Math.min(n,Number(h))),g=n>t?(p-t)/(n-t):0,m=g*100;return i.style.setProperty("--slider-pct",`${m.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",h=>{if(!(r||h.button>0))if(h.stopPropagation(),o=h.pointerId,s=h.clientX,l=h.clientY,h.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let p=d(c(h.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==o||a==="idle"||a==="cancelled")return;let p=h.clientX-s,g=h.clientY-l;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){h.stopPropagation();let m=d(c(h.clientX));e.onInput?.(m)}});let u=(h,p)=>{if(h.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!p){let m=d(c(h.clientX));e.onCommit?.(m)}e.onDragEnd?.()}else if(g==="pending"&&!p){let m=d(c(h.clientX));e.onInput?.(m),e.onCommit?.(m)}};i.addEventListener("pointerup",h=>u(h,!1)),i.addEventListener("pointercancel",h=>u(h,!0)),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(r)return;let p=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((n-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let m=d(p+g);e.onInput?.(m),e.onCommit?.(m)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let m=d(p-g);e.onInput?.(m),e.onCommit?.(m)}})}function Sd(i,e){if(e)try{(i?.isConnected?i:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}catch{}}function Uo(i,e){let t=i?.entities||{},n=i?.devices||{},r=i?.states||{},a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),l=new Set(e?.excluded_labels||[]),c=String(e?.vehicle_label||"vehicle").trim().toLowerCase(),d=new Set(e?.vehicle_device_ids||[]),u=new Set((e?.vehicle_device_names||[]).map(g=>String(g).trim().toLowerCase()).filter(Boolean)),h=e?.media_require_area===!0,p=new Set;for(let[g,m]of Object.entries(r)){if(!g.startsWith("device_tracker."))continue;let f=m?.attributes||{};if(!(f.source_type==="gps"||typeof f.latitude=="number"&&typeof f.longitude=="number"))continue;let _=t[g]?.device_id;_&&p.add(_)}return{entities:t,devices:n,excludedEntities:a,excludedDevices:o,excludedAreas:s,excludedLabels:l,vehicleLabel:c,vehicleDeviceIds:d,vehicleDeviceNames:u,gpsDeviceIds:p,requireArea:h}}function Wo(i,e){let{entities:t,devices:n,excludedEntities:r,excludedDevices:a,excludedAreas:o,excludedLabels:s,vehicleLabel:l,vehicleDeviceIds:c,vehicleDeviceNames:d,gpsDeviceIds:u,requireArea:h}=e;if(r.has(i))return!0;let p=t[i];if(p&&(p.hidden===!0||p.hidden_by!=null||p.disabled_by!=null))return!0;let g=p?.device_id||"",m=na(n,g);if(m.some(y=>y.disabled_by!=null)||g&&(a.has(g)||c.has(g)||m.some(y=>a.has(y.id)||c.has(y.id)))||m.length>0&&d.size>0&&m.some(v=>{let w=String(v.name||"").trim().toLowerCase(),S=String(v.name_by_user||"").trim().toLowerCase();return w&&d.has(w)||S&&d.has(S)}))return!0;let f=m.find(y=>y.area_id)?.area_id||"",b=p?.area_id||f;if(b&&o.has(b)||h&&!b||g&&(u.has(g)||m.some(y=>u.has(y.id)))&&!b)return!0;let _=[...Array.isArray(p?.labels)?p.labels:[],...m.flatMap(y=>Array.isArray(y.labels)?y.labels:[])];for(let y of _){if(s.has(y))return!0;let v=String(y||"").trim().toLowerCase();if(l&&(v===l||v.includes("vehicle")))return!0}return!1}function kd(i,e,t){if(!i?.states||!t)return[];let n=Uo(i,e),r=n.entities,a=[];for(let[o,s]of Object.entries(i.states)){if(!o.startsWith("media_player.")||s?.state==="unavailable"||Wo(o,n)||r[o]?.platform!==t)continue;let c=s.attributes||{},d=Number(c.supported_features||0);if(!(d&qo))continue;let u=typeof c.volume_level=="number"?c.volume_level:null;a.push({entityId:o,friendlyName:c.friendly_name||o,supportsVolume:(d&Zr)!==0,supportsMute:(d&ea)!==0,volumePercent:u!==null?Math.round(Math.max(0,Math.min(1,u))*100):50,isMuted:c.is_volume_muted===!0,state:s.state})}return a.sort((o,s)=>o.friendlyName.localeCompare(s.friendlyName))}function Vo(i){if(!i||!(i.mediaDuration>0))return null;let e=i.isPlaying!==!1&&i.mediaPositionUpdatedAt?Math.max(0,(Date.now()-i.mediaPositionUpdatedAt)/1e3):0,t=Math.min(i.mediaDuration,Math.max(0,i.mediaPosition+e));return Math.max(0,Math.min(100,t/i.mediaDuration*100))}function Ed(i,e){if(!i?.states||e.show_media_player===!1)return[];let t=Uo(i,e),n=t.entities,r=t.devices,a=[],o=new Map,s=Date.now();for(let[g,m]of Object.entries(i.states)){if(!g.startsWith("media_player.")||Wo(g,t))continue;let f=m?.attributes||{},b=n[g],_=na(r,b?.device_id),y=b?.area_id||_.find(Se=>Se.area_id)?.area_id||"",v=m?.state;f.device_class==="tv"&&y&&(o.has(y)||o.set(y,[]),o.get(y).push(String(v||"")));let w=f.device_class==="tv",S=v==="playing",T=v==="buffering",x=v==="paused",M=v==="idle",k=w&&v==="on";if(!S&&!T&&!x&&!M&&!k){jt(g);continue}let E=Gi(g),L=f.media_title||f.app_name||w&&f.source||"",$=!!String(L||"").trim(),N=L||((x||M)&&E?E.mediaTitle:""),I=w?Vt(i,g,N):null,P=I?.name||N,D=f.app_name||"",R=f.media_artist||f.media_series_title||"",V=Number(f.media_duration||0),X=!w&&Sn({isTv:w,source:f.source||"",mediaTitle:P,appName:D,mediaArtist:R,mediaDuration:V});X&&(jt(g),En(g,s));let Q=x,F=0;if(x||M){let Se=Tn({entityId:g,stateObject:m,isTv:w,isIdleState:M,isTvPassthrough:X,mediaTitle:P,mediaArtist:R,mediaDuration:V,nowMs:s});if(!Se.isActive)continue;Q=!0,F=Se.pausedExpiresAt}let J=b?.platform||"",H=f.friendly_name||g,q=R||(Q&&E?E.mediaArtist:""),G=f.entity_picture_local||f.entity_picture||w&&I?.pictureUrl||""||(Q&&E?E.pictureUrl:""),ne=String(G||"").trim(),ge=ne&&ne.toLowerCase()!=="none"&&!Bn.has(ne)?ne:"",xe=w&&(/\bhdmi\b/i.test(String(P))||/\bhdmi\b/i.test(String(f.source||""))),fe=Number(f.supported_features||0),ke=Number(f.media_position||0),Te=f.media_position_updated_at?Date.parse(f.media_position_updated_at):0,B=typeof f.volume_level=="number"?f.volume_level:null,pe=B!==null?Math.round(Math.max(0,Math.min(1,B))*100):50,ve=f.is_volume_muted===!0,we=(fe&_d)!==0,C=(fe&wd)!==0,j=(fe&vd)!==0,te=(fe&yd)!==0,he=(fe&qo)!==0,ee=Array.isArray(f.group_members)?f.group_members.filter(Se=>typeof Se=="string"):[],le=k&&te,W=le?"turn_off":we?"media_pause":j?"media_stop":"media_play_pause",Z=C?"media_play":"media_play_pause",se=le?"mdi:power":!we&&j?"mdi:stop":"mdi:pause",ye=(S?6:T?5:k?2:0)+(w?0:4)+(q?3:0)+(V>0?2:0)+(ge?2:0)+(P&&!xe?2:0)-(xe?3:0);a.push({entityId:g,areaId:y,platform:J,isTv:w,isTvOn:k,isTvPassthrough:X,usePowerPrimary:le,appName:D,playerState:v,isPlaying:S,isPaused:Q,isIdleState:M,hasOwnMediaTitle:$,pausedExpiresAt:F,isBuffering:T,friendlyName:H,mediaTitle:P,mediaArtist:q,source:f.source||"",pictureUrl:ge,icon:f.icon||I?.icon||(w?"mdi:television-play":"mdi:music-note"),supportsNext:!k&&!xe&&(fe&bd)!==0,supportsVolume:(fe&Zr)!==0,supportsMute:(fe&ea)!==0,supportsGrouping:he,groupMembers:ee,volumePercent:pe,isMuted:ve,pauseService:W,playService:Z,pauseIcon:se,mediaDuration:Number.isFinite(V)&&V>0?V:0,mediaPosition:Number.isFinite(ke)&&ke>=0?ke:0,mediaPositionUpdatedAt:Number.isFinite(Te)?Te:0,score:ye})}let l=new Map(a.map(g=>[g.entityId,g])),c=new Set;for(let g of a)if(g.groupMembers.length>1){let m=g.groupMembers[0];if(m&&l.has(m))for(let f of g.groupMembers)f!==m&&c.add(f)}let d=new Map;for(let g of a)g.isTv&&g.areaId&&!c.has(g.entityId)&&(d.has(g.areaId)||d.set(g.areaId,g));let u=new Map;for(let g of a){if(c.has(g.entityId)||g.isTv||!g.areaId||!g.isTvPassthrough)continue;let m=d.get(g.areaId);if(m){c.add(g.entityId),u.has(m.entityId)||u.set(m.entityId,g);continue}let f=o.get(g.areaId);Array.isArray(f)&&f.length>0&&c.add(g.entityId)}kn(a,c);for(let g of a)c.has(g.entityId)||An(g,s);let h=new Map,p=[];for(let g of a){if(c.has(g.entityId))continue;let m=u.get(g.entityId)||null,f=!g.supportsGrouping&&m?.supportsGrouping?m:g,b=m?.supportsVolume?m:g,_=f.groupMembers||[],y=Math.max(1,_.length),v=y>1?`${g.friendlyName} +${y-1}`:g.friendlyName,w=[];if(_.length>1)for(let L of _){let $=i.states?.[L];if(!$)continue;let N=$.attributes||{},I=Number(N.supported_features||0);if(!(I&Zr))continue;let P=typeof N.volume_level=="number"?N.volume_level:null;P!==null&&w.push({entityId:L,volumePercent:Math.round(Math.max(0,Math.min(1,P))*100),isMuted:N.is_volume_muted===!0,supportsMute:(I&ea)!==0})}let S=w.length>1,T=S?Math.round(w.reduce((L,$)=>L+$.volumePercent,0)/w.length):b.volumePercent,x=S?w.every(L=>L.isMuted):b.isMuted,M=S||b.supportsVolume,k=S?w.some(L=>L.supportsMute):b.supportsMute,E=[];f.supportsGrouping&&f.platform&&(h.has(f.platform)||h.set(f.platform,kd(i,e,f.platform)),E=h.get(f.platform)||[]),p.push({...g,volumeEntityId:b.entityId,volumeDisplayName:v,groupVolumeTargets:w,supportsVolume:M,supportsMute:k,volumePercent:T,isMuted:x,supportsGrouping:f.supportsGrouping,groupMembers:_,title:g.mediaTitle||v,subtitle:g.mediaTitle?[g.mediaArtist,v].filter(Boolean).join(" \xB7 "):g.source||(y>1?v:""),groupedMembersCount:y,groupLeaderId:_.length>0?_[0]:f.entityId,groupPeers:E,canGroup:f.supportsGrouping&&E.length>1})}return p.sort((g,m)=>m.score-g.score||g.friendlyName.localeCompare(m.friendlyName))}function Td(i,e,t){let n=String(e||"").replace(/\/+$/,"")||"/",r=String(i.url||"").replace(/\/+$/,"");if(r&&n===r||i.match_root&&t&&n===t.replace(/\/+$/,""))return!0;if(Array.isArray(i.match_prefixes)){for(let a of i.match_prefixes)if(a&&n.includes(a))return!0}return!1}var ta="mj_navbar_media_minimized_v1";function Ad(){try{return window.localStorage?.getItem(ta)==="1"}catch{return!1}}function $d(i){try{i?window.localStorage?.setItem(ta,"1"):window.localStorage?.removeItem(ta)}catch{}}function Md(i){if(!i?.states||typeof i.states!="object")return!1;for(let e in i.states)return!0;return!1}var _i={portalEl:null,shadowRoot:null,styleEl:null,exitLayerEl:null,mainLayerEl:null,stylesInstalled:!1,activeHosts:new Set,currentHost:null,lastHass:null,hasRenderedWithHass:!1,resizeObserver:null,themeMutationObserver:null,colorSchemeMediaQuery:null,observedPanel:null,listenersInstalled:!1,lastRenderSignature:"",lastThemeKey:"",panelRect:{left:0,width:window.innerWidth},selectedMediaEntityId:null,mediaMinimized:Ad(),volumeOpen:!1,groupOpen:!1,isDraggingVolume:!1,isSwipingMedia:!1,pendingDeferredRender:!1,activeSwipeCleanup:null,pendingGroupPeers:new Map,lastSwipeDirection:null,lastMediaTransition:null,hadActiveMedia:!1,wasOnMediaRoute:!1,wasMediaPillVisible:!1,wasMediaFabVisible:!1,wasGroupDrawerOpen:!1,swipeAnimTimer:null,pausedExpiryTimer:null,pausedExpiryTargetAt:0,unavailableExpiryTimer:null,unavailableExpiryTargetAt:0,unmountHideTimer:null,volumeAutoCloseTimer:null,volumeCommitTimer:null,mediaHoldTimer:null,progressInterval:null,activeProgressMeta:null,setMediaMinimized(i){let e=!!i;this.mediaMinimized!==e&&(this.mediaMinimized=e,$d(e))},spawnExitAnimation(i,e,t=[],n=240){if(!i||!this.exitLayerEl)return;let r=i.cloneNode(!0);r.removeAttribute("id"),r.querySelectorAll("[id]").forEach(s=>s.removeAttribute("id")),Array.isArray(t)&&t.length>0&&r.classList.remove(...t),r.classList.add(e),r.setAttribute("aria-hidden","true"),r.style.pointerEvents="none",this.exitLayerEl.appendChild(r);let a=!1,o=()=>{a||(a=!0,r.remove())};r.addEventListener("animationend",o,{once:!0}),window.setTimeout(o,n+70)},clearExitLayer(i=null){if(this.exitLayerEl){if(i){this.exitLayerEl.querySelectorAll(i).forEach(e=>e.remove());return}this.exitLayerEl.replaceChildren()}},clearMediaTimers(){if(this.swipeAnimTimer!==null&&(window.clearTimeout(this.swipeAnimTimer),this.swipeAnimTimer=null),this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0,this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=0,this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),typeof this.activeSwipeCleanup=="function"){let i=this.activeSwipeCleanup;this.activeSwipeCleanup=null,i()}this.isSwipingMedia=!1,this.pendingDeferredRender=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null),this.activeProgressMeta=null},scheduleVolumeAutoClose(){this.volumeAutoCloseTimer!==null&&window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=window.setTimeout(()=>{this.volumeAutoCloseTimer=null,this.volumeOpen&&!this.isDraggingVolume&&(this.volumeOpen=!1,this.render(!0))},6e3)},syncUnavailableExpiryTimer(i){if(!i||i<=0){this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=0;return}if(this.unavailableExpiryTimer!==null&&this.unavailableExpiryTargetAt===i)return;this.unavailableExpiryTimer!==null&&(window.clearTimeout(this.unavailableExpiryTimer),this.unavailableExpiryTimer=null),this.unavailableExpiryTargetAt=i;let e=Math.min(2147483e3,Math.max(250,i-Date.now()+150));this.unavailableExpiryTimer=window.setTimeout(()=>{this.unavailableExpiryTimer=null,this.unavailableExpiryTargetAt=0,this.render(!0)},e)},syncPausedExpiryTimer(i){let e=$n(i);if(e===0){this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0;return}if(this.pausedExpiryTimer!==null&&this.pausedExpiryTargetAt===e)return;this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this.pausedExpiryTimer=window.setTimeout(()=>{this.pausedExpiryTimer=null,this.pausedExpiryTargetAt=0,this.render(!0)},t)},syncProgressTicker(i){if(i&&i.isPlaying&&i.mediaDuration>0&&!this.volumeOpen&&!this.mediaMinimized){this.activeProgressMeta={mediaDuration:i.mediaDuration,mediaPosition:i.mediaPosition,mediaPositionUpdatedAt:i.mediaPositionUpdatedAt},this.progressInterval===null&&(this.progressInterval=window.setInterval(()=>{if(!this.activeProgressMeta||!this.shadowRoot)return;let e=this.shadowRoot.getElementById("media-progress-fill");if(!e)return;let t=Vo(this.activeProgressMeta);t!==null&&(e.style.width=`${t.toFixed(1)}%`)},2e3));return}this.activeProgressMeta=null,this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null)},dismissGroupDrawerInPlace(){if(!this.groupOpen)return;this.groupOpen=!1,this.wasGroupDrawerOpen=!1;let i=this.shadowRoot?.getElementById("media-group-drawer");i&&(this.spawnExitAnimation(i,"drawer-pop-out",["drawer-pop-in"],175),i.remove());let e=this.shadowRoot?.getElementById("media-group-btn");e&&!e.querySelector(".btn-mini-badge")&&e.classList.remove("media-btn-active"),this.lastRenderSignature=""},ensurePortal(){if(this.portalEl||(this.portalEl=document.createElement("div"),this.portalEl.id="mj-navbar-portal",this.portalEl.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:5;",this.shadowRoot=this.portalEl.attachShadow({mode:"open"}),this.shadowRoot.innerHTML=`
        <style id="mj-navbar-styles"></style>
        <div id="mj-navbar-exit-layer"></div>
        <div id="mj-navbar-main-layer"></div>
      `,this.styleEl=this.shadowRoot.getElementById("mj-navbar-styles"),this.exitLayerEl=this.shadowRoot.getElementById("mj-navbar-exit-layer"),this.mainLayerEl=this.shadowRoot.getElementById("mj-navbar-main-layer"),this.stylesInstalled=!1,document.body.appendChild(this.portalEl)),!this.listenersInstalled){this.listenersInstalled=!0;let i=()=>{this.measurePanelBounds(),this.render(!0)},e=()=>{window.requestAnimationFrame(()=>{this.lastThemeKey="",this.currentHost&&(this.syncThemeVars(this.currentHost),this.render(!0))})},t=a=>{a.key==="Escape"&&(this.groupOpen?(this.groupOpen=!1,this.render(!0)):this.volumeOpen&&(this.volumeOpen=!1,this.isDraggingVolume=!1,this.render(!0)))},n=a=>{if(!this.groupOpen||this.isDraggingVolume)return;let o=typeof a.composedPath=="function"?a.composedPath():[],s=this.shadowRoot?.getElementById("media-group-drawer"),l=this.shadowRoot?.getElementById("media-pill");s&&o.includes(s)||l&&o.includes(l)||this.dismissGroupDrawerInPlace()},r=()=>{!document.hidden&&this.currentHost&&this.render(!0)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("resize",i),window.addEventListener("keydown",t),window.addEventListener("focus",r),document.addEventListener("visibilitychange",r),window.addEventListener("pointerdown",n,{capture:!0,passive:!0}),typeof window.matchMedia=="function"&&(this.colorSchemeMediaQuery=window.matchMedia("(prefers-color-scheme: dark)"),this.colorSchemeMediaQuery?.addEventListener?.("change",e)),this._onThemeEnvironmentChange=e}!this.themeMutationObserver&&typeof MutationObserver=="function"&&document.documentElement&&(this.themeMutationObserver=new MutationObserver(this._onThemeEnvironmentChange||(()=>{})),this.themeMutationObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]})),this.observePanel()},observePanel(){let i=Jr();i&&i!==this.observedPanel&&(this.resizeObserver&&this.resizeObserver.disconnect(),this.observedPanel=i,typeof ResizeObserver=="function"&&(this.resizeObserver=new ResizeObserver(()=>{this.measurePanelBounds(),this.render(!0)}),this.resizeObserver.observe(i))),this.measurePanelBounds()},measurePanelBounds(){let i=Jr();if(i){let e=i.getBoundingClientRect();if(e.width>0){this.panelRect={left:Math.max(0,Math.round(e.left)),width:Math.round(e.width)};return}}this.panelRect={left:0,width:window.innerWidth}},registerHost(i){this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),i?._hass&&(this.lastHass=i._hass),this.activeHosts.add(i),this.currentHost=i,this.ensurePortal(),this.syncThemeVars(i),this.render(!0)},unregisterHost(i){if(this.activeHosts.delete(i),this.currentHost===i){let e=Array.from(this.activeHosts);this.currentHost=e[e.length-1]||null}this.activeHosts.size===0&&this.portalEl?(this.unmountHideTimer!==null&&window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=window.setTimeout(()=>{this.unmountHideTimer=null,this.activeHosts.size===0&&this.portalEl&&(this.portalEl.style.display="none",this.lastRenderSignature="",this.lastHass=null,this.hasRenderedWithHass=!1,this.volumeOpen=!1,this.groupOpen=!1,this.isDraggingVolume=!1,this.hadActiveMedia=!1,this.wasOnMediaRoute=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers(),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null,this.observedPanel=null),this.themeMutationObserver&&(this.themeMutationObserver.disconnect(),this.themeMutationObserver=null))},140)):this.render(!0)},syncThemeVars(i){if(this.portalEl)try{let e=i?window.getComputedStyle(i):null,t=document.querySelector("home-assistant"),n=t?window.getComputedStyle(t):null,r=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let a of hd){let o=e?.getPropertyValue(a)?.trim()||n?.getPropertyValue(a)?.trim()||r?.getPropertyValue(a)?.trim()||"";o?this.portalEl.style.setProperty(a,o):this.portalEl.style.removeProperty(a)}}catch{}},render(i=!1){if(!this.portalEl||!this.shadowRoot||!this.currentHost)return;if((this.isDraggingVolume||this.isSwipingMedia)&&!i){this.pendingDeferredRender=!0;return}if(i&&typeof this.activeSwipeCleanup=="function"){let B=this.activeSwipeCleanup;this.activeSwipeCleanup=null,B(),this.isSwipingMedia=!1}if(i&&typeof this.activeVolumeCleanup=="function"){let B=this.activeVolumeCleanup;this.activeVolumeCleanup=null,B(),this.isDraggingVolume=!1}else i&&(this.isDraggingVolume=!1);this.pendingDeferredRender=!1;let e=this.currentHost,t=e._config||{},n=e._hass||this.lastHass||null;n&&(this.lastHass=n);let r=Array.isArray(t.routes)?t.routes:[],a=String(t.base_path||"").replace(/\/+$/,""),o=window.location.pathname||"/";if(!(!a||o===a||o.startsWith(`${a}/`))||r.length===0){this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.wasMediaPillVisible=!1,this.wasMediaFabVisible=!1,this.wasGroupDrawerOpen=!1,this.clearExitLayer(),this.clearMediaTimers();return}this.portalEl.style.display="block";let l=Number(t.desktop_min_width??1024),c=window.innerWidth>=l,d=t.desktop_position||"left",u=t.mobile_mode||"docked",h=c?t.desktop_show_labels!==!1:t.mobile_show_labels!==!1,p=pd(t,n),g=!!window.matchMedia?.("(prefers-color-scheme: dark)")?.matches,m=`${n?.themes?.theme||""}|${n?.themes?.darkMode?1:0}|${g?1:0}`;m!==this.lastThemeKey&&(this.lastThemeKey=m,this.syncThemeVars(e));let f=0,b=r.map((B,pe)=>{let ve=Td(B,o,a),we=!!B.badge_show;if(B.badge_kind==="system_attention"){let C=fd(n,B);we=C.hasAttention,C.soonestUnavailableExpiryMs>0&&(f===0||C.soonestUnavailableExpiryMs<f)&&(f=C.soonestUnavailableExpiryMs)}return{index:pe,url:B.url||"",label:B.label||"",icon:ve&&B.icon_selected?B.icon_selected:B.icon||"mdi:circle",selected:ve,hasBadge:we,badgeColor:B.badge_color||"var(--warning-color, #ff9800)"}});this.syncUnavailableExpiryTimer(f);let _=o.replace(/\/+$/,"").endsWith("/media"),y=Md(n);y&&(this.hasRenderedWithHass=!0);let v=Ed(n,t),w=v.length>0,S=_?[]:v,T=0;if(this.selectedMediaEntityId&&S.length>0){let B=S.findIndex(pe=>pe.entityId===this.selectedMediaEntityId);B>=0?T=B:this.selectedMediaEntityId=null}let x=S[T]||null;if(y&&t.show_media_player!==!1&&!w&&this.setMediaMinimized(!1),!x)this.volumeOpen=!1,this.groupOpen=!1,this.pendingGroupPeers.clear();else if(x.supportsVolume||(this.volumeOpen=!1),x.canGroup||(this.groupOpen=!1),this.pendingGroupPeers.size>0){let B=Date.now(),pe=new Set(x.groupMembers.length>0?x.groupMembers:[x.groupLeaderId||x.entityId]);for(let[ve,we]of Array.from(this.pendingGroupPeers.entries()))(pe.has(ve)===we.targetInGroup||B-we.startedAt>8e3)&&this.pendingGroupPeers.delete(ve)}let M=x?Vo(x):null,k=M!==null?Math.round(M):-1,E=this.groupOpen&&x?.groupPeers?x.groupPeers.map(B=>`${B.entityId}:${B.volumePercent}:${B.isMuted?1:0}`).join(","):"",L=this.volumeOpen&&x?.groupVolumeTargets?.length>1?x.groupVolumeTargets.map(B=>`${B.entityId}:${B.volumePercent}:${B.isMuted?1:0}`).join(","):"",$=Array.from(this.pendingGroupPeers.keys()).sort().join(","),N=x?[x.entityId,x.playerState,x.title,x.subtitle,x.pictureUrl,x.volumePercent,x.isMuted?1:0,x.supportsNext?1:0,x.supportsVolume?1:0,x.canGroup?1:0,x.groupMembers.join(","),T,S.length,this.mediaMinimized?1:0,this.volumeOpen?1:0,this.groupOpen?1:0,E,L,$].join("|"):"",I=[p,m,o,c?"D":"M",d,u,h?1:0,this.panelRect.left,this.panelRect.width,N,b.map(B=>`${B.url}:${B.selected?1:0}:${B.hasBadge?1:0}:${B.label}`).join("|")].join("#");if(!i&&I===this.lastRenderSignature){this.hadActiveMedia=w,this.wasOnMediaRoute=_,this.syncPausedExpiryTimer(v),this.syncProgressTicker(x);return}this.lastRenderSignature=I;let P=!!x&&!this.mediaMinimized;for(let B of this.activeHosts)B._applyLayoutClearance(c,d,u,P);let D=c?d==="bottom"?"desktop-bottom":d==="right"?"desktop-rail rail-right":"desktop-rail rail-left":u==="floating"?"mobile-floating":"mobile-docked",R="";c&&d==="left"?R=`left: ${this.panelRect.left+12}px;`:c&&d==="right"?R="right: 12px;":c&&d==="bottom"?R=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%);`:!c&&u==="docked"?R=`left: ${this.panelRect.left}px; width: ${this.panelRect.width}px;`:!c&&u==="floating"&&(R=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%); max-width: ${Math.max(260,this.panelRect.width-24)}px;`);let V="",X="",Q="";if(x)if(c){let B=d==="bottom"?Math.min(520,Math.max(440,Math.round(this.panelRect.width*.42))):Math.min(520,Math.max(420,Math.min(Math.round(this.panelRect.width*.44),this.panelRect.width-124)));d==="right"?(V=`left: ${this.panelRect.left+20}px; bottom: 20px; width: ${B}px;`,X=`left: ${this.panelRect.left+20}px; bottom: 106px; width: ${B}px;`,Q=`left: ${this.panelRect.left+20}px; bottom: 20px;`):(V=`right: 20px; bottom: 20px; width: ${B}px;`,X=`right: 20px; bottom: 106px; width: ${B}px;`,Q="right: 20px; bottom: 20px;")}else if(this.panelRect.width>=600){let B=Math.min(480,Math.max(360,this.panelRect.width-32));V=`right: 16px; width: ${B}px;`,X=`right: 16px; width: ${B}px;`,Q="right: 16px;"}else{let B=Math.max(240,this.panelRect.width-24);V=`left: ${this.panelRect.left+12}px; width: ${B}px;`,X=`left: ${this.panelRect.left+12}px; width: ${B}px;`,Q="right: 14px;"}let F=this.hadActiveMedia,J=this.wasOnMediaRoute,H=this.wasMediaPillVisible,q=this.wasMediaFabVisible,G=this.wasGroupDrawerOpen,ne=!x&&(F&&!w||!J&&_),ge=H&&ne,xe=q&&ne,fe=!F&&w||J&&!_&&w,ke=!!(x&&!this.mediaMinimized&&this.groupOpen&&x.canGroup);if(x)this.clearExitLayer(".pill-exit-out, .fab-exit-out");else{if(ge){let B=this.shadowRoot.getElementById("media-pill");B&&this.spawnExitAnimation(B,"pill-exit-out",["slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"],240)}if(xe){let B=this.shadowRoot.getElementById("media-fab");B&&this.spawnExitAnimation(B,"fab-exit-out",["fab-pop-in"],220)}}if(G&&!ke){let B=this.shadowRoot.getElementById("media-group-drawer");B&&this.spawnExitAnimation(B,"drawer-pop-out",["drawer-pop-in"],175)}let Te="";if(x){let B=x.isMuted?"mdi:volume-off":x.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",pe=c?"media-desktop":u==="floating"?"media-mobile-floating":"media-mobile-docked";if(this.mediaMinimized){let ve=this.lastMediaTransition==="minimize"||fe?"fab-pop-in":"";this.lastMediaTransition=null,Te=`
          <button
            type="button"
            class="media-fab ${pe} ${ve}"
            style="${Q}"
            id="media-fab"
            aria-label="${_e(Qe("media.expand",p))}"
            title="${_e(x.title)}"
          >
            <ha-icon icon="mdi:speaker-play"></ha-icon>
            ${S.length>1?`<span class="media-fab-badge">${S.length}</span>`:'<span class="media-fab-dot"></span>'}
          </button>
        `}else{let ve=new Set(x.groupMembers.length>0?x.groupMembers:[x.entityId]),we=!G&&this.groupOpen?"drawer-pop-in":"",C=this.groupOpen&&x.canGroup?`
              <div
                class="media-group-drawer ${pe} ${we}"
                style="${X}"
                id="media-group-drawer"
              >
                <div class="group-drawer-header">
                  <div class="group-drawer-title">
                    <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                    <span>${_e(Qe("media.group",p))}</span>
                    <span class="group-count-pill">${ve.size}/${x.groupPeers.length}</span>
                  </div>
                  <button
                    type="button"
                    class="media-btn media-btn-sm"
                    id="media-group-close-btn"
                    aria-label="${_e(Qe("media.group_close",p))}"
                  >
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
                <div class="group-peer-list">
                  ${x.groupPeers.map(j=>{let te=j.entityId===x.groupLeaderId,he=te||ve.has(j.entityId),ee=this.pendingGroupPeers.has(j.entityId);return`
                        <div class="group-peer-row ${he?"is-member":""} ${ee?"is-pending":""}">
                          <button
                            type="button"
                            class="group-peer-toggle"
                            data-peer-id="${_e(j.entityId)}"
                            data-peer-name="${_e(j.friendlyName)}"
                            data-member="${he?"1":"0"}"
                            data-leader="${te?"1":"0"}"
                            ${te||ee?"disabled":""}
                          >
                            <span class="group-check ${he&&!ee?"checked":""}">
                              ${ee?'<span class="mj-spin-sm"></span>':`<ha-icon icon="${he?"mdi:check":"mdi:plus"}"></ha-icon>`}
                            </span>
                            <span class="group-peer-name">${_e(j.friendlyName)}</span>
                            ${te?`<span class="group-leader-tag">${_e(Qe("media.group_leader",p))}</span>`:""}
                          </button>
                          ${he&&j.supportsVolume?`
                                <div class="group-peer-vol">
                                  <div
                                    class="mj-slider-track group-vol-slider"
                                    role="slider"
                                    tabindex="0"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    aria-valuenow="${j.volumePercent}"
                                    aria-label="${_e(j.friendlyName)}"
                                    data-peer-vol-id="${_e(j.entityId)}"
                                    data-value="${j.volumePercent}"
                                    style="--slider-pct:${j.volumePercent}%;--slider-ratio:${(j.volumePercent/100).toFixed(4)};"
                                  >
                                    <div class="mj-slider-rail">
                                      <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                                    </div>
                                  </div>
                                  <span class="group-vol-pct">${j.volumePercent}%</span>
                                </div>
                              `:""}
                        </div>
                      `}).join("")}
                </div>
              </div>
            `:"";if(this.volumeOpen)Te=`
            ${C}
            <div
              class="media-pill media-volume-open ${pe}"
              style="${V} --vol-pct:${x.volumePercent}%;"
              id="media-pill"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${x.volumePercent}"
              aria-label="${_e(Qe("media.volume",p))}"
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
                      aria-label="${_e(Qe("media.mute",p))}"
                    >
                      <ha-icon icon="${B}"></ha-icon>
                    </button>
                  `:`
                    <span class="media-icon media-icon-compact volume-pill-control">
                      <ha-icon icon="${B}"></ha-icon>
                    </span>
                  `}
              <div class="volume-wash-meta">
                <span class="volume-device">${_e(x.volumeDisplayName||x.friendlyName)}</span>
                <span class="volume-pct-pill" id="media-volume-value">${x.volumePercent}%</span>
              </div>
              <button
                type="button"
                class="media-btn volume-pill-control"
                id="media-volume-close-btn"
                aria-label="${_e(Qe("media.close_volume",p))}"
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          `;else{let j=x.isBuffering?[Qe("media.buffering_state",p),x.friendlyName].filter(Boolean).join(" \xB7 "):x.isPaused?[Qe("media.paused_state",p),x.subtitle||x.friendlyName].filter(Boolean).join(" \xB7 "):x.subtitle,te=x.usePowerPrimary?Qe("media.turn_off",p):x.isPaused?Qe("media.play",p):Qe("media.pause",p),he=x.isBuffering?'<span class="mj-spin"></span>':`<ha-icon icon="${_e(x.isPaused?"mdi:play":x.pauseIcon)}"></ha-icon>`,ee=this.lastSwipeDirection==="left"?"slide-in-right":this.lastSwipeDirection==="right"?"slide-in-left":this.lastMediaTransition==="expand"?"pill-expand-in":fe?"pill-appear-in":"";this.lastSwipeDirection=null,this.lastMediaTransition=null;let le=S.length>1?S[(T-1+S.length)%S.length]:null,W=S.length>1?S[(T+1)%S.length]:null,Z=`
            <div class="media-swipe-hint ${pe}" style="${V}" id="media-swipe-hint" aria-hidden="true">
              <div class="swipe-hint-side swipe-hint-left" id="swipe-hint-left">
                ${le?`<ha-icon icon="mdi:chevron-left"></ha-icon><ha-icon icon="${_e(le.icon)}"></ha-icon><span>${_e(le.friendlyName)}</span>`:""}
              </div>
              <div class="swipe-hint-down" id="swipe-hint-down">
                <ha-icon icon="mdi:chevron-down"></ha-icon>
                <span>${_e(Qe("media.minimize",p))}</span>
              </div>
              <div class="swipe-hint-side swipe-hint-right" id="swipe-hint-right">
                ${W?`<span>${_e(W.friendlyName)}</span><ha-icon icon="${_e(W.icon)}"></ha-icon><ha-icon icon="mdi:chevron-right"></ha-icon>`:""}
              </div>
            </div>
          `;Te=`
            ${C}
            ${Z}
            <div
              class="media-pill ${pe} ${x.isPaused?"media-paused":""} ${ee}"
              style="${V}"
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
                  ${S.length>1?`<span class="media-switcher" aria-hidden="true">${T+1}/${S.length}</span>`:""}
                </div>
                ${j?`<span class="media-subtitle">${_e(j)}</span>`:""}
              </div>
              <div class="media-controls">
                ${x.canGroup?`
                      <button
                        type="button"
                        class="media-btn ${this.groupOpen||x.groupedMembersCount>1?"media-btn-active":""}"
                        id="media-group-btn"
                        aria-label="${_e(Qe("media.group",p))}"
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
                        aria-label="${_e(Qe("media.volume",p))}"
                      >
                        <ha-icon icon="${B}"></ha-icon>
                      </button>
                    `:""}
                <button
                  type="button"
                  class="media-btn media-btn-primary"
                  id="media-pause-btn"
                  aria-label="${_e(te)}"
                >
                  ${he}
                </button>
                ${x.supportsNext?`
                      <button
                        type="button"
                        class="media-btn"
                        id="media-next-btn"
                        aria-label="${_e(Qe("media.next",p))}"
                      >
                        <ha-icon icon="mdi:skip-next"></ha-icon>
                      </button>
                    `:""}
              </div>
              ${x.isBuffering?'<div class="media-progress"><div class="media-progress-indeterminate"></div></div>':M!==null?`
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
      ${Te}
      <nav class="nav-shell ${D}" style="${R}" aria-label="Dashboard navigation">
        ${b.map(B=>`
              <button
                type="button"
                class="nav-btn ${B.selected?"selected":""}"
                data-url="${_e(B.url)}"
                data-selected="${B.selected?"1":"0"}"
                aria-current="${B.selected?"page":"false"}"
                aria-label="${_e(B.label)}"
              >
                <span class="icon-pill">
                  <ha-icon icon="${_e(B.icon)}"></ha-icon>
                  ${B.hasBadge?`<span class="badge-dot" style="background:${_e(B.badgeColor)};"></span>`:""}
                </span>
                ${h&&B.label?`<span class="nav-label">${_e(B.label)}</span>`:""}
              </button>
            `).join("")}
      </nav>
    `),this.hadActiveMedia=w,this.wasOnMediaRoute=_,this.wasMediaPillVisible=!!x&&!this.mediaMinimized,this.wasMediaFabVisible=!!x&&this.mediaMinimized,this.wasGroupDrawerOpen=ke,this.syncPausedExpiryTimer(v),this.syncProgressTicker(x),x)if(this.mediaMinimized)this.shadowRoot.getElementById("media-fab")?.addEventListener("click",()=>{Xe("selection"),this.lastMediaTransition="expand",this.setMediaMinimized(!1),this.render(!0)});else{let B=()=>t.media_popup_hash?(this.groupOpen&&(this.groupOpen=!1,this.render(!0)),window.location.hash!==t.media_popup_hash&&(window.location.hash=t.media_popup_hash),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t.media_popup_hash},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})),!0):!1,pe=()=>{this.groupOpen&&(this.groupOpen=!1,this.render(!0)),(e.isConnected?e:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:x.entityId},bubbles:!0,composed:!0}))},ve=C=>{if(S.length<=1){this.isSwipingMedia=!1;return}let j=(T+C+S.length)%S.length;this.selectedMediaEntityId=S[j].entityId,this.groupOpen=!1,this.volumeOpen=!1,this.isSwipingMedia=!1,Xe("selection"),this.render(!0)},we=()=>{Xe("selection"),this.lastMediaTransition="minimize",this.setMediaMinimized(!0),this.groupOpen=!1,this.volumeOpen=!1,this.isDraggingVolume=!1,this.isSwipingMedia=!1,this.render(!0)};if(this.groupOpen&&x.canGroup&&(this.shadowRoot.getElementById("media-group-close-btn")?.addEventListener("click",C=>{C.stopPropagation(),Xe("selection"),this.groupOpen=!1,this.render(!0)}),this.shadowRoot.querySelectorAll(".group-peer-toggle").forEach(C=>{C.addEventListener("click",j=>{j.stopPropagation();let te=C.getAttribute("data-peer-id"),he=C.getAttribute("data-peer-name")||te,ee=C.getAttribute("data-leader")==="1",le=C.getAttribute("data-member")==="1";if(!te||ee||!n||this.pendingGroupPeers.has(te))return;Xe("light"),this.pendingGroupPeers.set(te,{targetInGroup:!le,startedAt:Date.now()}),this.render(!0),le&&qt(te);let W=le?n.callService("media_player","unjoin",{entity_id:te}):n.callService("media_player","join",{entity_id:x.groupLeaderId||x.entityId,group_members:[te]});Promise.resolve(W).then(()=>{le&&qt(te)}).catch(()=>{this.pendingGroupPeers.delete(te),this.render(!0),Sd(e,Qe("media.group_error",p,{name:he}))})})}),this.shadowRoot.querySelectorAll(".group-vol-slider").forEach(C=>{let j=C.getAttribute("data-peer-vol-id"),te=C.parentElement?.querySelector(".group-vol-pct"),he=null,ee=le=>{if(!j)return;let W=Math.max(0,Math.min(1,Number(le)/100));n?.callService("media_player","volume_set",{entity_id:j,volume_level:Number(W.toFixed(2))})};xd(C,{min:0,max:100,onDragStart:()=>{this.isDraggingVolume=!0},onInput:le=>{te&&(te.textContent=`${le}%`),he===null&&(he=window.setTimeout(()=>{he=null,ee(Number(C.getAttribute("data-value")??le))},120))},onCommit:le=>{he!==null&&(window.clearTimeout(he),he=null),ee(le)},onDragEnd:()=>{this.isDraggingVolume=!1}})})),this.volumeOpen){let C=x.volumeEntityId||x.entityId,j=Array.isArray(x.groupVolumeTargets)?x.groupVolumeTargets:[],te=j.length>1,he=x.volumePercent,ee=te?j.map(Ae=>({entityId:Ae.entityId,startPercent:Ae.volumePercent})):[],le=this.shadowRoot.getElementById("media-mute-btn"),W=this.shadowRoot.getElementById("media-volume-close-btn"),Z=this.shadowRoot.getElementById("media-pill"),se=this.shadowRoot.getElementById("media-volume-value"),ye=!1;le?.addEventListener("click",Ae=>{if(Ae.stopPropagation(),ye){Ae.preventDefault(),ye=!1;return}Xe("light"),this.scheduleVolumeAutoClose();let me=te?j.filter(ot=>ot.supportsMute).map(ot=>ot.entityId):C;Array.isArray(me)&&me.length===0||n?.callService("media_player","volume_mute",{entity_id:me,is_volume_muted:!x.isMuted})}),W?.addEventListener("click",Ae=>{if(Ae.stopPropagation(),ye){Ae.preventDefault(),ye=!1;return}Xe("selection"),this.volumeOpen=!1,this.isDraggingVolume=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.render(!0)});let Se=Ae=>{let me=Math.max(0,Math.min(100,Math.round(Number(Ae))));if(te){let dt=me-he;for(let Re of ee){let et=me<=0?0:me>=100?100:Math.max(0,Math.min(100,Math.round(Re.startPercent+dt)));n?.callService("media_player","volume_set",{entity_id:Re.entityId,volume_level:Number((et/100).toFixed(2))})}return}let ot=me/100;n?.callService("media_player","volume_set",{entity_id:C,volume_level:Number(ot.toFixed(2))})};if(Z){let Ae=null,me=null,ot=0,dt=0,Re=!1,et=8,ut=re=>{let Ce=Z.getBoundingClientRect();if(Ce.width<=0)return 0;let ft=14,Tt=Math.max(1,Ce.width-ft*2),gn=Math.max(0,Math.min(1,(re-(Ce.left+ft))/Tt));return Math.round(gn*100)},Ge=re=>{let Ce=Math.max(0,Math.min(100,Number(re)));return Z.style.setProperty("--vol-pct",`${Ce}%`),Z.setAttribute("aria-valuenow",String(Ce)),Z.setAttribute("data-value",String(Ce)),se&&(se.textContent=`${Ce}%`),Ce},Lt=re=>{this.scheduleVolumeAutoClose(),this.volumeCommitTimer===null&&(this.volumeCommitTimer=window.setTimeout(()=>{this.volumeCommitTimer=null,Se(Number(Z.getAttribute("data-value")??re))},110))},It=(re,Ce)=>{Re=!0,this.isDraggingVolume=!0,this.activeVolumeCleanup=()=>{me!==null&&(window.cancelAnimationFrame(me),me=null),Ae=null,Re=!1,this.isDraggingVolume=!1},Z.classList.add("is-dragging-volume");try{Z.setPointerCapture(re)}catch{}let ft=Ge(ut(Ce));Lt(ft)},Et=()=>{if(me=null,Ae===null||!Re)return;let re=Ge(ut(ot));Lt(re)};Z.addEventListener("pointerdown",re=>{if(re.pointerType==="mouse"&&re.button!==0)return;ye=!1;let Ce=!!re.target.closest("button");if(Ae=re.pointerId,dt=re.clientX,ot=re.clientX,Ce){Re=!1;return}re.stopPropagation(),It(re.pointerId,re.clientX)}),Z.addEventListener("pointermove",re=>{if(re.pointerId===Ae){if(ot=re.clientX,!Re){if(Math.abs(re.clientX-dt)<et)return;ye=!0,re.stopPropagation(),It(re.pointerId,re.clientX);return}re.stopPropagation(),me===null&&(me=window.requestAnimationFrame(Et))}});let Be=(re,Ce)=>{if(re.pointerId!==Ae)return;let ft=Re;if(Ae=null,Re=!1,me!==null&&(window.cancelAnimationFrame(me),me=null),!!ft){if(Z.classList.remove("is-dragging-volume"),this.isDraggingVolume=!1,this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),!Ce){let Tt=Ge(ut(re.clientX));Se(Tt)}ye&&window.setTimeout(()=>{ye=!1},0),this.scheduleVolumeAutoClose()}};Z.addEventListener("pointerup",re=>Be(re,!1)),Z.addEventListener("pointercancel",re=>Be(re,!0)),Z.addEventListener("keydown",re=>{let Ce=Number(Z.getAttribute("data-value")??x.volumePercent);if(re.key==="ArrowRight"||re.key==="ArrowUp"){re.preventDefault();let ft=Ge(Ce+5);Se(ft),this.scheduleVolumeAutoClose()}else if(re.key==="ArrowLeft"||re.key==="ArrowDown"){re.preventDefault();let ft=Ge(Ce-5);Se(ft),this.scheduleVolumeAutoClose()}})}}else{let C=this.shadowRoot.getElementById("media-art-img");C&&x.pictureUrl&&C.addEventListener("error",()=>{Bn.size>100&&Bn.clear(),Bn.add(x.pictureUrl);let oe=this.shadowRoot?.getElementById("media-art-slot");oe&&(oe.innerHTML=`<span class="media-icon"><ha-icon icon="${_e(x.icon)}"></ha-icon></span>`)});let j=!1;this.shadowRoot.getElementById("media-group-btn")?.addEventListener("click",oe=>{oe.stopPropagation(),Xe("selection"),this.groupOpen=!this.groupOpen,this.groupOpen&&(this.volumeOpen=!1),this.render(!0)}),this.shadowRoot.getElementById("media-volume-btn")?.addEventListener("click",oe=>{oe.stopPropagation(),Xe("selection"),this.groupOpen=!1,this.volumeOpen=!0,this.scheduleVolumeAutoClose(),this.render(!0)}),this.shadowRoot.getElementById("media-pause-btn")?.addEventListener("click",oe=>{if(oe.stopPropagation(),Xe("light"),x.usePowerPrimary){n?.callService("media_player","turn_off",{entity_id:x.entityId});return}x.isPaused?(Ki(x.entityId),n?.callService("media_player",x.playService,{entity_id:x.entityId})):(ni(x.entityId,Date.now(),""),n?.callService("media_player",x.pauseService,{entity_id:x.entityId}))}),this.shadowRoot.getElementById("media-next-btn")?.addEventListener("click",oe=>{oe.stopPropagation(),Xe("light"),n?.callService("media_player","media_next_track",{entity_id:x.entityId})});let ee=this.shadowRoot.getElementById("media-pill"),le=this.shadowRoot.getElementById("media-swipe-hint"),W=18,Z=56,se=.75,ye=52,Se=34,Ae=.55,me=c&&d==="right"?-1:1,ot=()=>Math.max(72,Math.min(104,Math.round((ee?.clientWidth||340)*.25))),dt=null,Re=0,et=0,ut=0,Ge=0,Lt=0,It=[],Et=!1,Be=null,re=!1,Ce=null,ft=()=>this.dismissGroupDrawerInPlace(),Tt=()=>{le?.classList.remove("is-active","dir-left","dir-right","dir-down","swipe-ready"),ee?.classList.remove("swipe-ready")},gn=()=>{Tt(),ee&&(ee.style.transition="transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 200ms ease",ee.style.transform="",ee.style.opacity="")},dr=(oe,ze=130)=>{let nt=Math.abs(oe);return nt<=ze?oe:Math.sign(oe)*(ze+(nt-ze)*.28)},Ba=(oe=0)=>{this.pendingDeferredRender&&(oe>0?window.setTimeout(()=>{!this.isSwipingMedia&&this.pendingDeferredRender&&this.render(!1)},oe):this.render(!1))},Sl=()=>{if(Ce=null,!Et||!ee)return;let oe=ut-Re,ze=Ge-et;if(Be==="x"){let nt=Math.abs(oe)<=W?0:oe-Math.sign(oe)*W;if(S.length>1){let At=ot(),mt=dr(nt,130),st=Math.abs(oe)>=At;ee.style.transition="none",ee.style.transform=`translate3d(${mt.toFixed(1)}px, 0, 0)`,ee.style.opacity=String(Math.max(.45,1-Math.abs(mt)/260).toFixed(2)),ee.classList.toggle("swipe-ready",st),le&&(le.classList.add("is-active"),le.classList.toggle("dir-left",oe<-W),le.classList.toggle("dir-right",oe>W),le.classList.remove("dir-down"),le.classList.toggle("swipe-ready",st)),st!==re&&(re=st,st&&Xe("light"))}else{let At=dr(nt*.25,28);ee.style.transition="none",ee.style.transform=`translate3d(${At.toFixed(1)}px, 0, 0)`}}else if(Be==="y")if(ze>W){let nt=ze-W,At=dr(nt,86),mt=Math.min(1,nt/ye),st=me*mt*22,fn=Math.max(.84,1-At/380),pi=ze>=ye;ee.style.transition="none",ee.style.transform=`translate3d(${st.toFixed(1)}px, ${At.toFixed(1)}px, 0) scale(${fn.toFixed(3)})`,ee.style.opacity=String(Math.max(.32,1-At/135).toFixed(2)),ee.classList.toggle("swipe-ready",pi),le&&(le.classList.add("is-active","dir-down"),le.classList.remove("dir-left","dir-right"),le.classList.toggle("swipe-ready",pi)),pi!==re&&(re=pi,pi&&Xe("light"))}else if(ze<-W){let nt=Math.max(-12,(ze+W)*.16);ee.style.transition="none",ee.style.transform=`translate3d(0, ${nt.toFixed(1)}px, 0)`,ee.style.opacity="1",Tt(),re=!1}else ee.style.transition="none",ee.style.transform="translate3d(0, 0, 0)",ee.style.opacity="1",Tt(),re=!1},za=oe=>{if(!Et||oe.pointerId!==dt||!ee)return;let ze=performance.now();for(ut=oe.clientX,Ge=oe.clientY,It.push({x:ut,y:Ge,t:ze});It.length>2&&ze-It[0].t>95;)It.shift();let nt=ut-Re,At=Ge-et,mt=Math.abs(nt),st=Math.abs(At);if((mt>12||st>12)&&this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),!Be&&(mt>W&&mt>st*1.5?Be="x":st>W&&st>mt*1.35&&(Be="y"),Be)){ft();try{ee.setPointerCapture(oe.pointerId)}catch{}}Be&&Ce===null&&(Ce=window.requestAnimationFrame(Sl))},zi=()=>{Ce!==null&&(window.cancelAnimationFrame(Ce),Ce=null),window.removeEventListener("pointermove",za),window.removeEventListener("pointerup",Va),window.removeEventListener("pointercancel",qa),this.activeSwipeCleanup===zi&&(this.activeSwipeCleanup=null)},Va=oe=>{if(!Et||oe.pointerId!==dt)return;this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),zi(),Et=!1,dt=null;let ze=oe.clientX-Re,nt=oe.clientY-et,At=performance.now(),mt=It[0]||{x:Re,y:et,t:Lt},st=Math.max(16,At-mt.t),fn=(oe.clientX-mt.x)/st,pi=(oe.clientY-mt.y)/st,kl=ot();if(It=[],Be==="y"&&(nt>=ye||nt>=Se&&pi>=Ae)){j=!0,Be=null,re=!1,Tt(),ee?(ee.style.transition="transform 175ms cubic-bezier(0.32, 0, 0.2, 1), opacity 165ms ease",ee.style.transform=`translate3d(${me*56}px, 58px, 0) scale(0.42)`,ee.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,we()},170)):we();return}if(Be==="x"&&S.length>1&&(Math.abs(ze)>=kl||Math.abs(ze)>=Z&&Math.abs(fn)>=se&&Math.sign(fn)===Math.sign(ze))){j=!0,Be=null,re=!1;let El=ze<0?"left":"right",Tl=ze<0?"-115%":"115%",Wa=ze<0?1:-1;this.lastSwipeDirection=El,Tt(),ee?(ee.style.transition="transform 170ms cubic-bezier(0.2, 0, 0.2, 1), opacity 160ms ease",ee.style.transform=`translate3d(${Tl}, 0, 0)`,ee.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,ve(Wa)},165)):ve(Wa);return}let Ua=!!Be&&(Math.abs(ze)>W||Math.abs(nt)>W);Ua&&(j=!0),Be?gn():Tt(),Be=null,re=!1,this.isSwipingMedia=!1,Ba(Ua?250:0)},qa=oe=>{!Et||oe.pointerId!==dt||(this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),zi(),Et=!1,dt=null,Be=null,re=!1,gn(),this.isSwipingMedia=!1,Ba(250))};ee?.addEventListener("animationend",()=>{ee.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in")}),ee?.addEventListener("pointerdown",oe=>{oe.pointerType==="mouse"&&oe.button!==0||oe.target.closest(".media-btn")||Et||this.swipeAnimTimer!==null||(ee.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"),dt=oe.pointerId,Re=oe.clientX,et=oe.clientY,ut=Re,Ge=et,Lt=performance.now(),It=[{x:Re,y:et,t:Lt}],j=!1,Et=!0,Be=null,re=!1,this.isSwipingMedia=!0,window.addEventListener("pointermove",za,{passive:!0}),window.addEventListener("pointerup",Va),window.addEventListener("pointercancel",qa),this.activeSwipeCleanup=zi,this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),t.media_popup_hash&&(this.mediaHoldTimer=window.setTimeout(()=>{this.mediaHoldTimer=null,j=!0,Et=!1,dt=null,Be=null,re=!1,zi(),Tt(),this.isSwipingMedia=!1,Xe("medium"),B()},520)))}),ee?.addEventListener("click",oe=>{if(!oe.target.closest("button")){if(j){j=!1;return}if(this.groupOpen){Xe("selection"),this.groupOpen=!1,this.render(!0);return}Xe("selection"),pe()}}),ee?.addEventListener("keydown",oe=>{oe.target?.closest?.("button")||(oe.key==="Enter"||oe.key===" ")&&(oe.preventDefault(),Xe("selection"),pe())})}}this.shadowRoot.querySelectorAll(".nav-btn").forEach(B=>{B.addEventListener("click",()=>{let pe=B.getAttribute("data-url");if(!pe)return;Xe("selection");let ve=(window.location.pathname||"").replace(/\/+$/,""),we=pe.replace(/\/+$/,"");if(ve===we&&!window.location.hash){gd();return}typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",pe),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))})})}},ia=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._styledSectionsContainer=null,this.shadowRoot.innerHTML='<style>:host{display:block;pointer-events:none;}.spacer{height:0;}</style><div class="spacer"></div>'}static getConfigForm(){return{schema:[{name:"base_path",selector:{text:{}}},{name:"desktop_position",selector:{select:{mode:"dropdown",options:[{value:"left",label:"Left rail"},{value:"right",label:"Right rail"},{value:"bottom",label:"Bottom bar"}]}}},{name:"desktop_min_width",selector:{number:{min:600,max:1600,step:16,unit_of_measurement:"px"}}},{name:"mobile_mode",selector:{select:{mode:"dropdown",options:[{value:"docked",label:"Docked full-width"},{value:"floating",label:"Floating pill"}]}}},{name:"mobile_show_labels",selector:{boolean:{}}},{name:"show_media_player",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Qe(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{base_path:"/lovelace",desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0,routes:[]}}setConfig(e){this._config={base_path:"",desktop_position:"left",desktop_min_width:1024,desktop_show_labels:!0,mobile_mode:"docked",mobile_show_labels:!0,routes:[],...e||{}},this.isConnected&&_i.registerHost(this)}connectedCallback(){_i.registerHost(this)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clearDesktopPadding(),_i.unregisterHost(this)}set hass(e){let t=!this._hass&&!!e;if(this._hass=e,e&&(_i.lastHass=e),!!this.isConnected){if(t&&!_i.hasRenderedWithHass){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),_i.render(!1);return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&_i.render(!1)},300))}}_clearDesktopPadding(){this._styledSectionsContainer&&(this._styledSectionsContainer.style.removeProperty("padding-left"),this._styledSectionsContainer.style.removeProperty("padding-right"),this._styledSectionsContainer=null)}_applyLayoutClearance(e,t,n,r=!1){let a=this.shadowRoot?.querySelector(".spacer");if(!e){if(this._clearDesktopPadding(),a){let s=n==="floating"?96:90;a.style.height=`${s+(r?94:0)}px`}return}if(t==="bottom"){this._clearDesktopPadding(),a&&(a.style.height="84px");return}a&&(a.style.height="0px");let o=md(this);o&&(this._styledSectionsContainer&&this._styledSectionsContainer!==o&&this._clearDesktopPadding(),this._styledSectionsContainer=o,t==="right"?(o.style.paddingRight="96px",o.style.removeProperty("padding-left")):(o.style.paddingLeft="96px",o.style.removeProperty("padding-right")))}getCardSize(){return 0}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-navbar-card")||customElements.define("mj-navbar-card",ia);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-navbar-card")||window.customCards.push({type:"mj-navbar-card",name:"MJ Navbar card",description:"First-party responsive bottom bar and desktop rail with live badges and zero HACS dependencies.",preview:!1});var ra={en:{"card.name":"MJ Popup card","card.description":"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.","action.close":"Close","empty.all_clear":"Nothing active right now","toast.action_sent":"Done: {name}","editor.hash":"URL hash (e.g. #active-lights)","editor.name":"Title","editor.icon":"Icon","editor.width_desktop":"Desktop width (small, medium, large, full or px)"},da:{"card.name":"MJ Popup-kort","card.description":"Hash-styret popup bygget direkte p\xE5 Home Assistants native adaptive dialog og bottom-sheet.","action.close":"Luk","empty.all_clear":"Intet aktivt lige nu","toast.action_sent":"Udf\xF8rt: {name}","editor.hash":"URL-hash (fx #active-lights)","editor.name":"Titel","editor.icon":"Ikon","editor.width_desktop":"Desktop-bredde (small, medium, large, full eller px)"}},aa=null;function Cd(){if(!aa)if(typeof window.loadCardHelpers=="function")aa=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return aa}function oa(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function zn(i,e="en",t={}){let r=(ra[e]||ra.en)[i]??ra.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function si(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function sa(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Ld(i){let e=String(i||"").trim().toLowerCase();if(["small","medium","large","full"].includes(e))return e;let t=Number.parseInt(e,10);if(!Number.isNaN(t)){if(t<=520)return"small";if(t>=640)return"large"}return"medium"}function Id(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function la(i,e){if(!e||typeof e!="object")return!0;let t=e.condition||"state";if(t==="or")return(Array.isArray(e.conditions)?e.conditions:[]).some(r=>la(i,r));if(t==="and")return(Array.isArray(e.conditions)?e.conditions:[]).every(r=>la(i,r));if(t==="state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0;return e.state!==void 0?Array.isArray(e.state)?e.state.includes(r):r===e.state:e.state_not!==void 0?Array.isArray(e.state_not)?!e.state_not.includes(r):r!==e.state_not:!0}if(t==="numeric_state"){let n=e.entity,r=n?i?.states?.[n]?.state:void 0,a=Number(r);return!(Number.isNaN(a)||e.above!==void 0&&!(a>Number(e.above))||e.below!==void 0&&!(a<Number(e.below)))}if(t==="not_tv_passthrough"){let n=e.entity,r=n?i?.states?.[n]:null;if(!r)return!1;let a=r.attributes||{};if(a.device_class==="tv")return!0;let o=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,s=String(a.media_title||a.app_name||"").trim(),l=String(a.source||"").trim();return s&&o.test(s)||l&&o.test(l)?(Array.isArray(e.same_area_tvs)?e.same_area_tvs:[]).length===0:!0}return!0}function Nd(i,e){return!Array.isArray(e)||e.length===0?!0:e.every(t=>la(i,t))}function Pd(i){let e=String(i||"").trim();if(!e)return"";if(e.startsWith("/")||e.startsWith("#"))return e;let t=(window.location.pathname||"/").split("/").filter(Boolean);return`${t[0]?`/${t[0]}`:""}/${e}`}function Rd(i){let e=i?.grid_options?.columns;if(e==="full"||e===12||e===void 0)return 12;let t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=12?t:12}var ca=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._fallbackPortal=null,this._fallbackRoot=null,this._cardHelpers=null,this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._builtEntries=[],this._cardsBuilt=!1,this._previousBodyOverflow="",this._boundHashCheck=()=>this._syncWithLocationHash(),this._boundDirectOpen=e=>{let t=e?.detail?.hash;t&&t===this._config?.hash&&this.open(!0)},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase()}static getConfigForm(){return{schema:[{name:"hash",required:!0,selector:{text:{}}},{name:"name",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"width_desktop",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return zn(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{hash:"#popup",name:"Popup",icon:"mdi:window-maximize",width_desktop:"580px",cards:[]}}setConfig(e){let t=String(e?.hash||"").trim(),n=t?t.startsWith("#")?t:`#${t}`:"";this._config={hash:n,name:"",icon:"",width_desktop:"580px",sub_buttons:[],cards:[],...e||{}},this._config.hash=n,this._teardownAll(),this.isConnected&&this._syncWithLocationHash()}connectedCallback(){window.addEventListener("hashchange",this._boundHashCheck),window.addEventListener("popstate",this._boundHashCheck),window.addEventListener("location-changed",this._boundHashCheck),window.addEventListener("mj-open-popup",this._boundDirectOpen),window.addEventListener("keydown",this._boundKeyDown),this._syncWithLocationHash()}disconnectedCallback(){window.removeEventListener("hashchange",this._boundHashCheck),window.removeEventListener("popstate",this._boundHashCheck),window.removeEventListener("location-changed",this._boundHashCheck),window.removeEventListener("mj-open-popup",this._boundDirectOpen),window.removeEventListener("keydown",this._boundKeyDown),this._teardownAll()}set hass(e){this._hass=e,this._activeDialogEl&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=e),this._isOpen&&this._propagateHassAndVisibility()}getCardSize(){return 0}getGridOptions(){return{columns:12,rows:0}}_renderHostBase(){this.shadowRoot.innerHTML=`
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
          --ha-dialog-max-width: ${si(this._config?.width_desktop||"580px")};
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
    `}_ensureContentContainer(){let e=oa(this._config,this._hass);this._contentWrapper||(this._contentWrapper=document.createElement("div"),this._contentWrapper.className="popup-content-root",this._cardsGridEl=document.createElement("div"),this._cardsGridEl.className="cards-grid",this._emptyStateEl=document.createElement("div"),this._emptyStateEl.className="empty-state",this._emptyStateEl.hidden=!0,this._contentWrapper.appendChild(this._cardsGridEl),this._contentWrapper.appendChild(this._emptyStateEl)),this._emptyStateEl&&(this._emptyStateEl.textContent=zn("empty.all_clear",e))}_syncWithLocationHash(){if(!this._config?.hash)return;window.location.hash===this._config.hash?this._isOpen||this.open(!1):this._isOpen&&this._closeInternal()}async open(e=!1){if(this._isOpen&&!e)return;this._destroyActiveDialogOnly(),this._isOpen=!0;let t=++this._openToken;if(Pn(window.location.pathname,this._config?.hash||""),this._ensureContentContainer(),!this._cardsBuilt&&(await this._buildChildCards(),t!==this._openToken||!this._isOpen))return;this._propagateHassAndVisibility();let n=Id();if(n){this._mountFreshNativeDialog(n,t);return}this._openFallbackDialog()}_mountFreshNativeDialog(e,t){this._renderHostBase();let n=this.shadowRoot.getElementById("dialog-mount");if(!n)return;let r=oa(this._config,this._hass),a=Ld(this._config.width_desktop),o=document.createElement(e);o.setAttribute("width",a),o.setAttribute("header-title",this._config.name||""),o.headerTitle=this._config.name||"",o.width=a,this._hass&&(o.hass=this._hass);let s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];if(s.length>0){let c=document.createElement("div");c.setAttribute("slot","headerActionItems"),c.className="dialog-header-actions";for(let d of s){let u=d.show_name!==!1&&!!d.name,h=d.show_icon!==!1&&!!d.icon,p=document.createElement("button");p.type="button",p.className=u?"header-text-btn":"header-icon-btn",p.setAttribute("aria-label",d.name||""),p.title=d.name||"",p.innerHTML=`${h?`<ha-icon icon="${si(d.icon)}"></ha-icon>`:""}${u?`<span>${si(d.name)}</span>`:""}`,p.addEventListener("click",()=>{d.tap_action&&this._runSubButtonAction(d.tap_action,d.name||"",r)}),c.appendChild(p)}o.appendChild(c)}o.appendChild(this._contentWrapper);let l=()=>{t===this._openToken&&(this._isOpen=!1,this._destroyActiveDialogOnly(),this._clearMatchingHash())};o.addEventListener("closed",l),o.addEventListener("after-hide",l),n.appendChild(o),this._activeDialogEl=o,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===o&&this._isOpen&&(o.open=!0)})}_openFallbackDialog(){this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let e=oa(this._config,this._hass),t={small:"440px",medium:"580px",large:"760px",full:"96vw"},n=String(this._config.width_desktop||"580px").trim().toLowerCase(),r=t[n]||n;this._fallbackPortal=document.createElement("div"),this._fallbackPortal.style.cssText="position:fixed;inset:0;z-index:7;",this._fallbackRoot=this._fallbackPortal.attachShadow({mode:"open"});for(let c of["hass-more-info","hass-notification","hass-action","show-dialog"])this._fallbackPortal.addEventListener(c,d=>{d.stopPropagation(),(this.isConnected?this:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent(c,{detail:d.detail,bubbles:!0,composed:!0}))});this._fallbackRoot.innerHTML=`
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
          .sheet { width: min(${si(r)}, calc(100vw - 48px)); max-height: 85vh; border-radius: 20px; }
          .nested-grid { grid-template-columns: repeat(var(--popup-cols-md, var(--popup-cols-sm, 2)), minmax(0, 1fr)); }
        }
      </style>
      <div class="backdrop">
        <div class="sheet">
          <div class="header">
            <span class="header-title">${si(this._config.name||"")}</span>
            <div class="header-right" id="fallback-actions">
              <button type="button" class="close-btn" id="close-btn" aria-label="${si(zn("action.close",e))}">
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          </div>
          <div class="body" id="fallback-body"></div>
        </div>
      </div>
    `;let a=this._fallbackRoot.getElementById("fallback-actions"),o=this._fallbackRoot.getElementById("close-btn"),s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];for(let c of s){let d=c.show_name!==!1&&!!c.name,u=c.show_icon!==!1&&!!c.icon,h=document.createElement("button");h.type="button",h.className=d?"header-text-btn":"header-icon-btn",h.setAttribute("aria-label",c.name||""),h.innerHTML=`${u?`<ha-icon icon="${si(c.icon)}"></ha-icon>`:""}${d?`<span>${si(c.name)}</span>`:""}`,h.addEventListener("click",()=>{c.tap_action&&this._runSubButtonAction(c.tap_action,c.name||"",e)}),a?.insertBefore(h,o)}this._fallbackRoot.getElementById("fallback-body")?.appendChild(this._contentWrapper);let l=this._fallbackRoot.querySelector(".backdrop");l?.addEventListener("click",c=>{c.target===l&&this.close()}),this._fallbackRoot.getElementById("close-btn")?.addEventListener("click",()=>this.close()),document.body.appendChild(this._fallbackPortal)}close(){this._clearMatchingHash(),this._closeInternal()}_clearMatchingHash(){if(this._config?.hash&&window.location.hash===this._config.hash){let e=`${window.location.pathname}${window.location.search}`;window.history.replaceState(null,"",e)}}_closeInternal(){!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal||(this._isOpen=!1,this._openToken+=1,this._activeDialogEl&&(this._activeDialogEl.open=!1),this._destroyActiveDialogOnly())}_destroyActiveDialogOnly(){this._contentWrapper&&this._contentWrapper.parentNode&&this._contentWrapper.parentNode.removeChild(this._contentWrapper),this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null,this._fallbackRoot=null)}_teardownAll(){this._isOpen=!1,this._openToken+=1,this._destroyActiveDialogOnly(),this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._cardsBuilt=!1,this._builtEntries=[]}_runSubButtonAction(e,t,n){let r=e.action;if(r==="navigate"&&e.navigation_path){sa("selection");let a=Pd(e.navigation_path);this._clearMatchingHash(),this._closeInternal(),a&&(window.history.pushState(null,"",a),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})));return}if(r==="perform-action"&&e.perform_action&&this._hass){if(e.confirmation){sa("medium"),zt(this,e);return}let[a,o]=String(e.perform_action).split(".");a&&o&&(sa("medium"),this._hass.callService(a,o,e.data||{},e.target||void 0),t&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:zn("toast.action_sent",n,{name:t}),duration:2800},bubbles:!0,composed:!0})))}}_createCardEntry(e,t=!1){if(!e||typeof e!="object")return null;let n=document.createElement("div");if(n.className=t?"nested-slot":"card-slot",t||(n.style.gridColumn=`span ${Rd(e)}`),e.type==="grid"&&Array.isArray(e.cards)){let r=Math.max(1,Number(e.columns??2)),a=Math.max(1,Number(e.columns_md??r)),o=Math.max(1,Number(e.columns_lg??a)),s=document.createElement("div");s.className="nested-grid",s.style.setProperty("--popup-cols-sm",String(r)),s.style.setProperty("--popup-cols-md",String(a)),s.style.setProperty("--popup-cols-lg",String(o));let l=[];for(let c of e.cards){let d=this._createCardEntry(c,!0);d&&(s.appendChild(d.slot),l.push(d))}return n.appendChild(s),{isContainer:!0,slot:n,visibility:e.visibility||null,children:l}}if(e.type==="vertical-stack"&&Array.isArray(e.cards)){let r=document.createElement("div");r.className="nested-stack";let a=[];for(let o of e.cards){let s=this._createCardEntry(o,!0);s&&(r.appendChild(s.slot),a.push(s))}return n.appendChild(r),{isContainer:!0,slot:n,visibility:e.visibility||null,children:a}}try{let r=this._cardHelpers.createCardElement(e);return this._hass&&(r.hass=this._hass),n.appendChild(r),{isContainer:!1,element:r,slot:n,visibility:e.visibility||null}}catch{return null}}async _buildChildCards(){if(!this._cardsGridEl||(this._cardHelpers||(this._cardHelpers=await Cd()),!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function"))return;this._cardsGridEl.innerHTML="",this._builtEntries=[];let e=Array.isArray(this._config.cards)?this._config.cards:[];for(let t of e){let n=this._createCardEntry(t,!1);n&&(this._cardsGridEl.appendChild(n.slot),this._builtEntries.push(n))}this._cardsBuilt=!0}_syncEntryVisibility(e,t){let n=t&&Nd(this._hass,e.visibility);if(e.isContainer){let r=0;for(let o of e.children)this._syncEntryVisibility(o,n)&&(r+=1);let a=n&&r>0;return e.slot.hidden=!a,a}return e.slot.hidden=!n,n&&(e.element.hass=this._hass),n}_propagateHassAndVisibility(){if(!this._hass)return;let e=0;for(let t of this._builtEntries)this._syncEntryVisibility(t,!0)&&(e+=1);this._emptyStateEl&&(this._emptyStateEl.hidden=e>0)}};customElements.get("mj-popup-card")||customElements.define("mj-popup-card",ca);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-popup-card")||window.customCards.push({type:"mj-popup-card",name:"MJ Popup card",description:"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.",preview:!1});var da={en:{"card.name":"MJ Quick launcher","card.description":"Native-look frameless quick launcher pills and dynamic live status grid.","empty.no_items":"No quick actions configured","editor.title":"Title (optional)","editor.layout":"Layout","editor.card_surface":"Wrap in card background","editor.wrap_on_desktop":"Wrap pills on wider screens","live.active_lights":"Lights","live.lights_on_count":"{count} on","live.all_lights_off":"All off","live.playing_now":"Media","live.media_active_count":"{count} active","live.media_playing":"Playing","live.media_paused":"Paused","live.media_on":"On","live.energy_price":"Electricity","live.cheap_now":"Cheap now","live.cheapest_window_now":"Cheapest window now","live.lowest_at":"Lowest {time}","live.cheapest_window_at":"Best {time}","live.blinds":"Blinds","live.blinds_count":"{count} blinds","live.blinds_open_count":"{count} open","live.blinds_all_closed":"All closed","live.heating":"Heating","live.heating_rooms_count":"{count} active","live.cameras":"Cameras","live.cameras_count":"{count} live","live.camera_activity":"Activity detected","live.vehicle_charging":"Charging","live.vehicle_climate_on":"Climate on","live.vehicle_unlocked":"Unlocked","live.vehicle_open":"Open","live.vehicle_eta":"ETA {time}","live.vehicle_eta_distance":"ETA {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Plug in","live.vehicle_plug_in_cheap":"{level}% \xB7 Cheap power","live.vehicles_attention_count":"{count} vehicles","live.preheat_vehicle":"Preheat vehicle","live.preheat_outside":"{temp} outside","live.preheat_before_event":"{temp} \xB7 Before {time}","live.calendar":"Calendar","live.calendar_now":"Now","live.calendar_all_day":"All day","live.calendar_tomorrow":"Tomorrow {time}","live.calendar_tomorrow_all_day":"Tomorrow \xB7 All day","live.calendar_more_today":"+{count} today","live.alert":"Alert","live.alerts_count":"{count} active","live.weather_alert":"Weather warning","live.weather_alerts_count":"{count} warnings","live.weather_level_yellow":"Yellow","live.weather_level_orange":"Orange","live.weather_level_red":"Red","live.perimeter":"Doors & safety","live.perimeter_clear":"All closed","live.perimeter_open":"{count} open","live.presence":"Indoor activity","live.presence_quiet":"Quiet","live.presence_active":"{count} active","live.indoor_air":"Indoor air","live.high_humidity":"{value}% humidity","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Appliances","live.appliances_active_count":"{count} active","live.appliance_running":"Running","live.appliance_cleaning":"Cleaning","live.appliance_mowing":"Mowing","live.appliance_returning":"Returning","live.system":"System","live.low_battery":"Low battery","live.low_battery_single":"{level}% left","live.low_battery_multi":"{count} low \xB7 {level}%","live.updates":"Updates","live.updates_ready":"{count} ready","live.unavailable":"Unavailable","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Check backup","live.system_attention_count":"{count} need attention","toast.action_sent":"Sent: {name}","toast.preheat_sent":"Preheat sent to {name}","toast.turned_on":"Started: {name}","toast.turned_off":"Stopped: {name}","confirm.preheat_vehicle":"Start preheating {name}?"},da:{"card.name":"MJ Hurtigstarter","card.description":"Rammel\xF8se hurtigknapper og dynamisk live-statusgrid i native stil.","empty.no_items":"Ingen hurtighandlinger konfigureret","editor.title":"Titel (valgfrit)","editor.layout":"Layout","editor.card_surface":"Vis kortbaggrund omkring r\xE6kke","editor.wrap_on_desktop":"Ombryd knapper p\xE5 bredere sk\xE6rme","live.active_lights":"Lys","live.lights_on_count":"{count} t\xE6ndt","live.all_lights_off":"Alt slukket","live.playing_now":"Medier","live.media_active_count":"{count} aktive","live.media_playing":"Afspiller","live.media_paused":"Sat p\xE5 pause","live.media_on":"T\xE6ndt","live.energy_price":"Elpris","live.cheap_now":"Billig nu","live.cheapest_window_now":"Billigste vindue nu","live.lowest_at":"Billigst {time}","live.cheapest_window_at":"Bedst {time}","live.blinds":"Gardiner","live.blinds_count":"{count} gardiner","live.blinds_open_count":"{count} \xE5bne","live.blinds_all_closed":"Alle lukket","live.heating":"Varme","live.heating_rooms_count":"{count} aktive","live.cameras":"Kameraer","live.cameras_count":"{count} live","live.camera_activity":"Aktivitet registreret","live.vehicle_charging":"Lader","live.vehicle_climate_on":"Klima t\xE6ndt","live.vehicle_unlocked":"Ul\xE5st","live.vehicle_open":"\xC5ben","live.vehicle_eta":"Ankomst {time}","live.vehicle_eta_distance":"Ankomst {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Tilslut oplader","live.vehicle_plug_in_cheap":"{level}% \xB7 Billig str\xF8m","live.vehicles_attention_count":"{count} biler","live.preheat_vehicle":"Forvarm bil","live.preheat_outside":"{temp} ude","live.preheat_before_event":"{temp} \xB7 F\xF8r {time}","live.calendar":"Kalender","live.calendar_now":"Nu","live.calendar_all_day":"Hele dagen","live.calendar_tomorrow":"I morgen {time}","live.calendar_tomorrow_all_day":"I morgen \xB7 Hele dagen","live.calendar_more_today":"+{count} i dag","live.alert":"Advarsel","live.alerts_count":"{count} aktive","live.weather_alert":"Vejrvarsel","live.weather_alerts_count":"{count} varsler","live.weather_level_yellow":"Gul","live.weather_level_orange":"Orange","live.weather_level_red":"R\xF8d","live.perimeter":"D\xF8re & sikkerhed","live.perimeter_clear":"Alt lukket","live.perimeter_open":"{count} \xE5bne","live.presence":"Indend\xF8rs aktivitet","live.presence_quiet":"Stille","live.presence_active":"{count} aktive","live.indoor_air":"Indeklima","live.high_humidity":"{value}% fugt","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Apparater","live.appliances_active_count":"{count} aktive","live.appliance_running":"Aktiv","live.appliance_cleaning":"Reng\xF8r","live.appliance_mowing":"Klipper","live.appliance_returning":"K\xF8rer hjem","live.system":"System","live.low_battery":"Lavt batteri","live.low_battery_single":"{level}% tilbage","live.low_battery_multi":"{count} lave \xB7 {level}%","live.updates":"Opdateringer","live.updates_ready":"{count} klar","live.unavailable":"Utilg\xE6ngelige","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Tjek backup","live.system_attention_count":"{count} kr\xE6ver fokus","toast.action_sent":"Sendt: {name}","toast.preheat_sent":"Forvarmning sendt til {name}","toast.turned_on":"Startet: {name}","toast.turned_off":"Stoppet: {name}","confirm.preheat_vehicle":"Start forvarmning af {name}?"}},Ko={neutral:{iconBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",activeBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14)",activeBorder:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.3)",fg:"var(--secondary-text-color)"},primary:{iconBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",activeBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)",fg:"var(--primary-color, #03a9f4)"},amber:{iconBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",activeBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",activeBorder:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.42)",fg:"var(--state-light-active-color, #ffc107)"},green:{iconBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBorder:"rgba(var(--rgb-success-color, 76, 175, 80), 0.42)",fg:"var(--success-color, #4caf50)"},red:{iconBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBorder:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",fg:"var(--error-color, #f44336)"},orange:{iconBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBorder:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",fg:"var(--warning-color, #ff9800)"},blue:{iconBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-info-color, 3, 169, 244), 0.42)",fg:"var(--info-color, #03a9f4)"},purple:{iconBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBorder:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.42)",fg:"var(--purple-color, #ab47bc)"},indigo:{iconBg:"rgba(63, 81, 181, 0.16)",activeBg:"rgba(63, 81, 181, 0.14)",activeBorder:"rgba(92, 107, 192, 0.42)",fg:"var(--indigo-color, #3f51b5)"},teal:{iconBg:"rgba(38, 166, 154, 0.18)",activeBg:"rgba(38, 166, 154, 0.16)",activeBorder:"rgba(38, 166, 154, 0.45)",fg:"#26a69a"}};function ua(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function U(i,e="en",t={}){let r=(da[e]||da.en)[i]??da.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function Ri(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Dd(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Od(i){return{scene:"mdi:palette-outline",script:"mdi:play-circle-outline",light:"mdi:lightbulb-outline",switch:"mdi:toggle-switch-outline",input_boolean:"mdi:toggle-switch-outline",input_select:"mdi:form-select",button:"mdi:gesture-tap-button",climate:"mdi:thermostat",cover:"mdi:blinds",media_player:"mdi:speaker",vacuum:"mdi:robot-vacuum",camera:"mdi:cctv",calendar:"mdi:calendar"}[i]||"mdi:lightning-bolt-outline"}function Un(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=i?.devices?.[r];if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function Vn(i,e){return e?.area_id?e.area_id:Un(i,e?.device_id).find(n=>n.area_id)?.area_id||null}function Ie(i,e,t){if(!e||t.has(e)||!i?.states?.[e])return!1;let n=i?.entities?.[e];return!(n&&(n.hidden===!0||n.hidden_by!=null||n.disabled_by!=null||n.device_id&&Un(i,n.device_id).some(a=>a.disabled_by!=null)))}function Go(i){if(!i)return;if(typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){window.location.hash!==i&&(window.location.hash=i),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:i},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function qn(i,e,t=3500){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function jd(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function Hd(i,e){e&&i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}function Fd(i,e){let t=Number(i);if(Number.isNaN(t))return String(i??"");let n=t.toFixed(2);return e?`${n} ${e}`:n}function an(i){if(!i)return"";let e=new Date(i);if(Number.isNaN(e.getTime()))return"";let t=String(e.getHours()).padStart(2,"0"),n=String(e.getMinutes()).padStart(2,"0");return`${t}:${n}`}var ha=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._hassThrottleTimerId=null,this._stripOverflowCleanup=null,this._heightAnimTimerId=null,this._prevItemKeys=new Set,this._connectedAtMs=0,this._calendarEventsCache=null,this._calendarFetchInFlight=!1,this._calendarRefreshTimerId=null,this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,this._unavailableExpiryTimerId=null,this._unavailableExpiryTargetAt=0,this._attentionSourceId=Rn(),this._onAppForeground=()=>{!document.hidden&&this.isConnected&&this._hass&&this._evaluateAndRender(!1)},this._onAttentionSeen=()=>{this.isConnected&&this._hass&&this._evaluateAndRender(!1)}}connectedCallback(){this._connectedAtMs=Date.now(),this._prevItemKeys=new Set,window.addEventListener("focus",this._onAppForeground),document.addEventListener("visibilitychange",this._onAppForeground),window.addEventListener(fi,this._onAttentionSeen),this._hass&&this._config&&this._evaluateAndRender(!1)}disconnectedCallback(){this._prevItemKeys=new Set,this._connectedAtMs=0,Dn(this._attentionSourceId),window.removeEventListener("focus",this._onAppForeground),document.removeEventListener("visibilitychange",this._onAppForeground),window.removeEventListener(fi,this._onAttentionSeen),this._hassThrottleTimerId!==null&&(window.clearTimeout(this._hassThrottleTimerId),this._hassThrottleTimerId=null),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this._calendarRefreshTimerId!==null&&(window.clearInterval(this._calendarRefreshTimerId),this._calendarRefreshTimerId=null),this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0,this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=0,this.style.height="",this.style.transition="",this.style.overflow=""}_syncUnavailableExpiryTimer(e){if(!e||e<=0){this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimerId!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimerId!==null&&(window.clearTimeout(this._unavailableExpiryTimerId),this._unavailableExpiryTimerId=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimerId=window.setTimeout(()=>{this._unavailableExpiryTimerId=null,this._unavailableExpiryTargetAt=0,!(!this.isConnected||!this._hass)&&this._evaluateAndRender(!1)},t)}_syncMediaPausedExpiryTimer(e){if(!e||e<=0){this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=0;return}if(this._mediaPausedExpiryTimerId!==null&&this._mediaPausedExpiryTargetAt===e)return;this._mediaPausedExpiryTimerId!==null&&(window.clearTimeout(this._mediaPausedExpiryTimerId),this._mediaPausedExpiryTimerId=null),this._mediaPausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this._mediaPausedExpiryTimerId=window.setTimeout(()=>{this._mediaPausedExpiryTimerId=null,this._mediaPausedExpiryTargetAt=0,!(!this.isConnected||!this._hass)&&this._evaluateAndRender(!1)},t)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"pills",label:"Pills"},{value:"grid",label:"Launcher grid"}]}}},{name:"card_surface",selector:{boolean:{}}},{name:"wrap_on_desktop",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return U(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){let n=t.find(r=>r.startsWith("scene.")||r.startsWith("script."))||t[0]||"";return{title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,items:n?[{entity:n,color:"primary"}]:[]}}setConfig(e){this._config={title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,excluded_entities:[],items:[],...e||{}},this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){if(this._hass=e,!(!this._config||!this.isConnected)){if(!this._lastRenderSignature){this._evaluateAndRender(!0);return}this._hassThrottleTimerId===null&&(this._hassThrottleTimerId=window.setTimeout(()=>{this._hassThrottleTimerId=null,this.isConnected&&this._hass&&this._evaluateAndRender(!1)},200))}}_evaluateAndRender(e=!1){let t=this._resolveItems(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){return this._config.layout==="grid"?2:1}getGridOptions(){return this._config.layout==="grid"?{columns:"full",min_columns:6}:{columns:12,min_columns:6}}_parseCalendarBoundary(e){if(!e)return{timestampMs:Number.NaN,isAllDay:!1};let t=String(e).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t)){let[r,a,o]=t.split("-").map(Number);return{timestampMs:new Date(r,a-1,o,0,0,0,0).getTime(),isAllDay:!0}}return{timestampMs:new Date(t.includes("T")?t:t.replace(" ","T")).getTime(),isAllDay:!1}}_ensureCalendarEventsFresh(e){let t=this._hass;if(!t||typeof t.callWS!="function"||!Array.isArray(e)||e.length===0)return;let n=e.map(u=>{let h=t.states?.[u];return`${u}:${h?.state||""}:${h?.attributes?.message||""}:${h?.attributes?.start_time||""}`}).join("|"),r=Date.now(),a=this._calendarEventsCache&&this._calendarEventsCache.stateDigest===n&&r-this._calendarEventsCache.fetchedAtMs<3e5;if(this._calendarRefreshTimerId===null&&(this._calendarRefreshTimerId=window.setInterval(()=>{this.isConnected&&this._hass&&!document.hidden&&this._evaluateAndRender(!1)},6e4)),a||this._calendarFetchInFlight)return;this._calendarFetchInFlight=!0;let o=new Date(r),s=new Date(o.getFullYear(),o.getMonth(),o.getDate(),0,0,0,0),l=new Date(s.getTime()+48*60*60*1e3),c=u=>String(u).padStart(2,"0"),d=u=>`${u.getFullYear()}-${c(u.getMonth()+1)}-${c(u.getDate())}T${c(u.getHours())}:${c(u.getMinutes())}:${c(u.getSeconds())}`;t.callWS({type:"call_service",domain:"calendar",service:"get_events",service_data:{start_date_time:d(s),end_date_time:d(l)},target:{entity_id:e},return_response:!0}).then(u=>{let h=u?.response||u||{},p=[];for(let g of e){let m=h?.[g],f=Array.isArray(m?.events)?m.events:[];for(let b of f){let _=String(b?.summary||b?.message||"").trim();if(!_)continue;let y=this._parseCalendarBoundary(b?.start),v=this._parseCalendarBoundary(b?.end);if(Number.isNaN(y.timestampMs))continue;let w=y.isAllDay||v.isAllDay,S=w?y.timestampMs+864e5:y.timestampMs+36e5;p.push({calendarId:g,summary:_,startRaw:b?.start,startMs:y.timestampMs,endMs:Number.isNaN(v.timestampMs)?S:v.timestampMs,isAllDay:w})}}this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:p},this.isConnected&&this._evaluateAndRender(!0)}).catch(()=>{this._calendarEventsCache={stateDigest:n,fetchedAtMs:Date.now(),events:null}}).finally(()=>{this._calendarFetchInFlight=!1})}_resolveDynamicItem(e,t,n){let r=this._hass;if(!r?.states)return null;let a=e.kind;if(a==="active_lights"){let s=(e.entities||[]).filter(c=>Ie(r,c,n)).filter(c=>r.states[c]?.state==="on");if(s.length===0)return e.always_show?{name:e.name||U("live.active_lights",t),subtitle:U("live.all_lights_off",t),icon:"mdi:lightbulb-outline",color:"neutral",isActive:!1,tapAction:{type:"navigate",navigationPath:e.inactive_navigation_path||"lights"},holdAction:null}:null;let l=e.master_entity&&r.states[e.master_entity]?e.master_entity:s;return{name:e.name||U("live.active_lights",t),subtitle:U("live.lights_on_count",t,{count:s.length}),icon:e.icon||"mdi:lightbulb-on",color:"amber",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-lights"},holdAction:{type:"service",performAction:"light.turn_off",target:{entity_id:l}}}}if(a==="active_media"){let o=(e.entities||[]).filter(_=>Ie(r,_,n)),s=Date.now(),l=new Map,c=_=>Vn(r,r.entities?.[_])||"",d=[];for(let _ of o){let y=r.states?.[_];if(!y)continue;let v=y.attributes||{},w=c(_),S=y.state,T=v.device_class==="tv";T&&w&&(l.has(w)||l.set(w,[]),l.get(w).push(String(S||"")));let x=S==="playing",M=S==="buffering",k=S==="paused",E=S==="idle",L=T&&S==="on";if(!x&&!M&&!k&&!E&&!L){jt(_);continue}let $=Gi(_),N=v.media_title||v.app_name||T&&v.source||"",I=!!String(N||"").trim(),P=N||((k||E)&&$?$.mediaTitle:""),R=(T?Vt(r,_,P):null)?.name||P,V=v.app_name||"",X=v.media_artist||v.media_series_title||"",Q=Number(v.media_duration||0),F=!T&&Sn({isTv:T,source:v.source||"",mediaTitle:R,appName:V,mediaArtist:X,mediaDuration:Q});F&&(jt(_),En(_,s));let J=k,H=0;if(k||E){let G=Tn({entityId:_,stateObject:y,isTv:T,isIdleState:E,isTvPassthrough:F,mediaTitle:R,mediaArtist:X,mediaDuration:Q,nowMs:s});if(!G.isActive)continue;J=!0,H=G.pausedExpiresAt}let q=Array.isArray(v.group_members)?v.group_members.filter(G=>typeof G=="string"):[];d.push({entityId:_,areaId:w,isTv:T,isTvOn:L,isPlaying:x,isBuffering:M,isPaused:J,isIdleState:E,hasOwnMediaTitle:I,pausedExpiresAt:H,isTvPassthrough:F,groupMembers:q,friendlyName:v.friendly_name||_,mediaTitle:R,mediaArtist:X||(J&&$?$.mediaArtist:""),pictureUrl:v.entity_picture_local||v.entity_picture||(J&&$?$.pictureUrl:"")||"",source:v.source||""})}let u=new Map(d.map(_=>[_.entityId,_])),h=new Set;for(let _ of d)if(_.groupMembers.length>1){let y=_.groupMembers[0];if(y&&u.has(y))for(let v of _.groupMembers)v!==y&&h.add(v)}for(let _ of d){if(h.has(_.entityId)||_.isTv||!_.areaId||!_.isTvPassthrough)continue;let y=l.get(_.areaId);Array.isArray(y)&&y.length>0&&h.add(_.entityId)}kn(d,h);let p=[];for(let _ of d)h.has(_.entityId)||(An(_,s),p.push(_));if(p.length===0)return null;let g=p.map(_=>_.entityId),m=$n(p),f=e.name||U("live.playing_now",t),b=U("live.media_active_count",t,{count:p.length});if(p.length===1){let _=p[0];f=_.friendlyName||f,_.mediaTitle?b=_.isPaused?`${U("live.media_paused",t)} \xB7 ${_.mediaTitle}`:String(_.mediaTitle):_.isPaused?b=U("live.media_paused",t):_.isTvOn?b=U("live.media_on",t):b=U("live.media_playing",t)}return{name:f,subtitle:b,icon:e.icon||"mdi:speaker-play",color:"green",isActive:!0,pausedExpiresAt:m,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-media"},holdAction:{type:"pause_all_media",entityIds:g}}}if(a==="energy_price"){let o=e.entity;if(!o||!r.states[o])return null;let s=r.states[o],l=s.attributes?.unit_of_measurement||"",c=Fd(s.state,l),d=e.price_level_entity,u=d?String(r.states[d]?.state||"").toLowerCase():"",h=e.in_cheapest_window_entity,p=e.cheapest_window_entity,g=!!(h&&r.states[h]?.state==="on")||!!(p&&r.states[p]?.attributes?.is_active_now===!0),f=g?{color:"green",icon:"mdi:leaf",isActive:!0}:{low:{color:"green",icon:"mdi:leaf",isActive:!0},medium:{color:"amber",icon:"mdi:flash",isActive:!1},high:{color:"red",icon:"mdi:flash-alert",isActive:!0},extreme:{color:"purple",icon:"mdi:alert-octagon",isActive:!0}}[u]||{color:"primary",icon:"mdi:flash",isActive:!1},b=U("live.energy_price",t);if(g)b=U("live.cheapest_window_now",t);else if(u==="low")b=U("live.cheap_now",t);else{let y=(p&&r.states[p]?String(r.states[p]?.attributes?.time_window||"").trim():"").match(/(\d{1,2}:\d{2})/);if(y)b=U("live.cheapest_window_at",t,{time:y[1]});else if(e.remaining_lowest_entity&&r.states[e.remaining_lowest_entity]){let w=String(r.states[e.remaining_lowest_entity]?.attributes?.time_window||"").trim().match(/(\d{1,2}:\d{2})/);w&&(b=U("live.lowest_at",t,{time:w[1]}))}}return{name:e.name||c,subtitle:b,icon:f.icon,color:f.color,isActive:f.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#energy"},holdAction:{type:"navigate",navigationPath:e.hold_navigation_path||"energy"}}}if(a==="covers"){let o=(e.entities||[]).filter(d=>Ie(r,d,n));if(o.length===0)return null;if(o.every(d=>r.states[d]?.attributes?.assumed_state===!0))return{name:e.name||U("live.blinds",t),subtitle:U("live.blinds_count",t,{count:o.length}),icon:"mdi:blinds",color:"blue",isActive:!1,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:"cover.close_cover",target:{entity_id:o}}};let l=o.filter(d=>{let u=r.states[d]?.state;return u==="open"||u==="opening"}),c=l.length>0;return{name:e.name||U("live.blinds",t),subtitle:c?U("live.blinds_open_count",t,{count:l.length}):U("live.blinds_all_closed",t),icon:c?"mdi:blinds-open":"mdi:blinds",color:c?"blue":"neutral",isActive:c,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:c?"cover.close_cover":"cover.open_cover",target:{entity_id:c?l:o}}}}if(a==="heating"){let s=(e.entities||[]).filter(l=>Ie(r,l,n)).filter(l=>r.states[l]?.attributes?.hvac_action==="heating");return s.length===0?null:{name:e.name||U("live.heating",t),subtitle:U("live.heating_rooms_count",t,{count:s.length}),icon:"mdi:fire",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"climate"}}}if(a==="cameras"){let o=(e.entities||[]).filter(p=>Ie(r,p,n));if(o.length===0)return Ve("cameras","",this._attentionSourceId),null;let l=(e.detection_entities||[]).filter(p=>Ie(r,p,n)).filter(p=>r.states[p]?.state==="on"),c=l.length>0,d=c?l.slice().sort().join(","):"";Ve("cameras",d,this._attentionSourceId);let u=e.navigation_path!==void 0?e.navigation_path:"#cameras",h=e.hold_navigation_path!==void 0?e.hold_navigation_path:"security";return{name:e.name||U("live.cameras",t),subtitle:c?U("live.camera_activity",t):U("live.cameras_count",t,{count:o.length}),icon:"mdi:cctv",color:c?"red":"indigo",isActive:c,attentionKey:c?"cameras":"",attentionFingerprint:d,tapAction:u?{type:"navigate",navigationPath:u}:void 0,holdAction:h?{type:"navigate",navigationPath:h}:void 0}}if(a==="vehicles_attention"){let o=Array.isArray(e.vehicles)?e.vehicles:[],s=Number(e.low_battery_threshold??35),l=e.price_level_entity?String(r.states[e.price_level_entity]?.state||"").toLowerCase():"",c=!!(e.in_cheapest_window_entity&&r.states[e.in_cheapest_window_entity]?.state==="on"),d=l==="low"||c,u=Date.now(),h=6*60*60*1e3,p=[];for(let _ of o){let y=_.charging,v=_.climate,w=_.lock,S=_.doors_windows||[],T=_.location,x=_.plug,M=_.battery,k=_.charge_limit_min,E=_.time_to_arrival,L=_.distance_to_arrival,$=y&&Ie(r,y,n)&&(r.states[y]?.state==="on"||String(r.states[y]?.state||"").toLowerCase()==="charging"),N=$||x&&Ie(r,x,n)&&r.states[x]?.state==="on",I=v&&Ie(r,v,n)&&!["off","unavailable","unknown"].includes(r.states[v]?.state),P=w&&Ie(r,w,n)&&r.states[w]?.state==="unlocked",D=S.some(F=>Ie(r,F,n)&&r.states[F]?.state==="on"),R=T&&r.states[T]?String(r.states[T].state):null,V=R===null||R==="home",X=null;if(!V&&E&&Ie(r,E,n)){let F=r.states[E]?.state;if(F&&!["unknown","unavailable","none",""].includes(String(F).toLowerCase())){let J=new Date(F).getTime();if(!Number.isNaN(J)&&J>u&&J-u<=h){let H=an(F),q="";if(L&&Ie(r,L,n)){let G=Number(r.states[L]?.state),ne=r.states[L]?.attributes?.unit_of_measurement||"km";!Number.isNaN(G)&&G>0&&(q=`${Math.round(G)} ${ne}`)}X=q?U("live.vehicle_eta_distance",t,{time:H,distance:q}):U("live.vehicle_eta",t,{time:H})}}}let Q=null;if(V&&!N&&M&&Ie(r,M,n)){let F=Number(r.states[M]?.state),J=k&&r.states[k]?Number(r.states[k].state):NaN,H=Number.isNaN(J)?s:Math.max(s,J);!Number.isNaN(F)&&F>0&&F<H&&(Q=Math.round(F))}D?p.push({vehicleSpec:_,reason:U("live.vehicle_open",t),color:"red",lockId:null}):P?p.push({vehicleSpec:_,reason:U("live.vehicle_unlocked",t),color:"orange",lockId:w}):$?p.push({vehicleSpec:_,reason:U("live.vehicle_charging",t),color:"green",lockId:null}):I?p.push({vehicleSpec:_,reason:U("live.vehicle_climate_on",t),color:"blue",lockId:null}):X?p.push({vehicleSpec:_,reason:X,color:"indigo",lockId:null}):Q!==null&&p.push({vehicleSpec:_,reason:U(d?"live.vehicle_plug_in_cheap":"live.vehicle_plug_in",t,{level:Q}),color:d?"green":"amber",lockId:null})}if(p.length===0)return Ve("vehicles_attention","",this._attentionSourceId),null;let m=p.filter(_=>_.color==="red"||_.color==="orange").map(_=>`${_.vehicleSpec.slug}:${_.color}:${_.reason}`).sort().join("|");Ve("vehicles_attention",m,this._attentionSourceId);let f=p[0],b=p.length===1;return{name:b?f.vehicleSpec.name:U("live.vehicles_attention_count",t,{count:p.length}),subtitle:b?f.reason:p.map(_=>_.reason).join(" \xB7 "),icon:f.vehicleSpec.icon||"mdi:car-electric",color:f.color,isActive:!0,attentionKey:m?"vehicles_attention":"",attentionFingerprint:m,tapAction:{type:"navigate",navigationPath:b?`vehicle_${f.vehicleSpec.slug}`:"vehicles"},holdAction:b&&f.lockId?{type:"service",performAction:"lock.lock",target:{entity_id:f.lockId}}:void 0}}if(a==="vehicle_preheat"){let o=e.weather_entity,s=Number(e.temp_threshold??5),l=o?r.states[o]:null,c=Number(l?.attributes?.temperature);if(!l||Number.isNaN(c)||c>=s)return null;let d=(E,L)=>{let $=String(E||"").match(/^(\d{1,2}):(\d{2})$/);return $?Number($[1])*60+Number($[2]):L},u=new Date,h=u.getHours()*60+u.getMinutes(),p=d(e.morning_start,5*60+30),g=d(e.morning_end,9*60+30),m=h>=p&&h<=g,f=Number(e.calendar_window_minutes??90)*60*1e3,b=(e.calendar_entities||[]).filter(E=>Ie(r,E,n)),_=u.getTime(),y=null,v=1/0;for(let E of b){let L=r.states[E];if(!L||L.attributes?.all_day===!0)continue;let $=String(L.attributes?.start_time||"");if(!$||$.length<=10)continue;let N=new Date($).getTime();if(!Number.isNaN(N)&&N>=_&&N-_<=f&&N<v){v=N;let I=new Date(N);y=`${String(I.getHours()).padStart(2,"0")}:${String(I.getMinutes()).padStart(2,"0")}`}}if(!m&&!y)return null;let w=Number(e.preheat_cooldown_minutes??15),T=(Array.isArray(e.vehicles)?e.vehicles:[]).filter(E=>{if(!!!(E.climate&&Ie(r,E.climate,n)||E.preheat_button&&Ie(r,E.preheat_button,n)))return!1;let $=E.climate?r.states[E.climate]?.state:null;return $&&!["off","unavailable","unknown"].includes($)||E.hvac_binary&&r.states[E.hvac_binary]?.state==="on"||E.preheat_button&&jd(r.states[E.preheat_button]?.state,w)?!1:E.location&&r.states[E.location]?r.states[E.location].state==="home":!0});if(T.length===0)return null;let x=l.attributes?.temperature_unit||"\xB0C",M=`${Number(c.toFixed(1))} ${x}`,k;if(T.length===1){let E=T[0],L=U("confirm.preheat_vehicle",t,{name:E.name});E.preheat_button&&r.states[E.preheat_button]?k={type:"service",performAction:"button.press",target:{entity_id:E.preheat_button},confirmationText:L,toastMessage:U("toast.preheat_sent",t,{name:E.name})}:k={type:"service",performAction:"climate.turn_on",target:{entity_id:E.climate},confirmationText:L,toastMessage:U("toast.preheat_sent",t,{name:E.name})}}else k={type:"navigate",navigationPath:e.navigation_path||"#vehicle-preheat"};return{name:T.length===1?`${U("live.preheat_vehicle",t)} \xB7 ${T[0].name}`:U("live.preheat_vehicle",t),subtitle:y?U("live.preheat_before_event",t,{temp:M,time:y}):U("live.preheat_outside",t,{temp:M}),icon:"mdi:car-defrost-front",color:"blue",isActive:!0,tapAction:k,holdAction:{type:"navigate",navigationPath:"vehicles"}}}if(a==="calendar"){let o=(e.entities||[]).filter(g=>Ie(r,g,n));if(o.length===0)return null;this._ensureCalendarEventsFresh(o);let s=Date.now(),l=new Date(s),c=new Date(l.getFullYear(),l.getMonth(),l.getDate(),0,0,0,0).getTime(),d=c+864e5,u=18*60*60*1e3,h=Array.isArray(this._calendarEventsCache?.events)?this._calendarEventsCache.events:null,p=null;if(h!==null){let g=[],m=[],f=[],b=[];for(let v of h)if(v.isAllDay)v.startMs<=c&&v.endMs>c?f.push(v):v.startMs>=d&&v.startMs-s<=u&&b.push(v);else{if(v.endMs<=s)continue;v.startMs<=s&&v.endMs>s?g.push(v):v.startMs>s&&v.startMs<d?m.push(v):v.startMs>=d&&v.startMs-s<=u&&b.push(v)}g.sort((v,w)=>v.endMs-w.endMs||v.startMs-w.startMs),m.sort((v,w)=>v.startMs-w.startMs),b.sort((v,w)=>(v.isAllDay===w.isAllDay?0:v.isAllDay?1:-1)||v.startMs-w.startMs);let _=g.length+m.length+f.length,y=_>1?` \xB7 ${U("live.calendar_more_today",t,{count:_-1})}`:"";if(g.length>0)p={message:g[0].summary,subtitle:`${U("live.calendar_now",t)}${y}`,isActive:!0};else if(m.length>0){let v=m[0],w=an(v.startRaw);p={message:v.summary,subtitle:`${w}${y}`,isActive:!1}}else if(f.length>0)p={message:f[0].summary,subtitle:`${U("live.calendar_all_day",t)}${y}`,isActive:!0};else if(b.length>0){let v=b[0],w=v.isAllDay?U("live.calendar_tomorrow_all_day",t):U("live.calendar_tomorrow",t,{time:an(v.startRaw)});p={message:v.summary,subtitle:w,isActive:!1}}}else{let g=null,m=null,f=null;for(let b of o){let _=r.states[b];if(!_)continue;let y=_.attributes?.message,v=_.attributes?.start_time,w=_.attributes?.all_day===!0;if(_.state==="on"&&y){w?m||(m={message:y,subtitle:U("live.calendar_all_day",t),isActive:!0}):g||(g={message:y,subtitle:U("live.calendar_now",t),isActive:!0});continue}if(y&&v){let S=this._parseCalendarBoundary(v),T=S.timestampMs;if(!Number.isNaN(T)&&T>=s&&T-s<=u&&(!f||T<f.startMs)){let x=T>=d,M=w||S.isAllDay,k=x?M?U("live.calendar_tomorrow_all_day",t):U("live.calendar_tomorrow",t,{time:an(v)}):M?U("live.calendar_all_day",t):an(v);f={message:y,subtitle:k,startMs:T,isActive:!1}}}}p=g||(f&&f.startMs<d?f:null)||m||f}return p?{name:p.message,subtitle:p.subtitle||U("live.calendar",t),icon:"mdi:calendar-clock",color:"indigo",isActive:p.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"calendar"}}:null}if(a==="security_perimeter"){let o=(e.entities||[]).filter(c=>Ie(r,c,n));if(o.length===0)return null;let s=o.filter(c=>{let d=r.states[c]?.state;return d==="on"||d==="unlocked"||d==="open"}),l=s.length>0;return{name:e.name||U("live.perimeter",t),subtitle:l?U("live.perimeter_open",t,{count:s.length}):U("live.perimeter_clear",t),icon:l?"mdi:shield-alert":"mdi:shield-check",color:l?"red":"green",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="security_presence"){let o=(e.entities||[]).filter(c=>Ie(r,c,n));if(o.length===0)return null;let s=o.filter(c=>r.states[c]?.state==="on"),l=s.length>0;return{name:e.name||U("live.presence",t),subtitle:l?U("live.presence_active",t,{count:s.length}):U("live.presence_quiet",t),icon:l?"mdi:motion-sensor":"mdi:motion-sensor-off",color:l?"amber":"neutral",isActive:l,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="indoor_air"){let o=(e.entities||[]).filter(f=>Ie(r,f,n));if(o.length===0)return null;let s=Number(e.pm25_threshold??25),l=Number(e.co2_threshold??1e3),c=Number(e.humidity_threshold??72),d=(e.fan_entities||[]).filter(f=>Ie(r,f,n)),u=null;for(let f of o){let b=r.states[f],_=Number(b?.state);if(Number.isNaN(_))continue;let y=String(b.attributes?.device_class||"").toLowerCase(),v=0,w="",S="mdi:air-filter",T="orange";if(y==="pm25"&&_>=s?(v=3+_/s,w=U("live.high_pm25",t,{value:Math.round(_)}),S="mdi:air-filter",T=_>=s*2?"red":"orange"):y==="carbon_dioxide"&&_>=l?(v=3+_/l,w=U("live.high_co2",t,{value:Math.round(_)}),S="mdi:molecule-co2",T=_>=l*1.5?"red":"orange"):y==="aqi"&&_>=100?(v=3+_/100,w=U("live.high_aqi",t,{value:Math.round(_)}),S="mdi:air-filter",T=_>=150?"red":"orange"):y==="humidity"&&_>=c&&(v=1+_/c,w=U("live.high_humidity",t,{value:Math.round(_)}),S="mdi:water-percent-alert",T=_>=c+10?"orange":"blue"),v>0&&(!u||v>u.severity)){let x=r.entities?.[f],M=Vn(r,x),k=M&&r.areas?.[M]?.name||"";u={sensorId:f,areaId:M,name:k||b.attributes?.friendly_name||U("live.indoor_air",t),subtitle:w,icon:S,color:T,severity:v}}}if(!u)return Ve("indoor_air","",this._attentionSourceId),Ur("indoor_air:"),null;let h=u.color==="red"||u.color==="orange",p=h?`${u.sensorId}:${u.color}`:"",g=u.areaId?`indoor_air:${u.areaId}`:"indoor_air";Ve("indoor_air",p,this._attentionSourceId),Ur("indoor_air:",h&&u.areaId?g:""),u.areaId&&Ve(g,p,this._attentionSourceId);let m=null;return u.areaId&&(m=d.find(f=>Vn(r,r.entities?.[f])===u.areaId&&r.states[f]?.state==="off")||null),{name:u.name,subtitle:u.subtitle,icon:u.icon,color:u.color,isActive:!0,attentionKey:h?g:"",attentionFingerprint:p,tapAction:u.areaId?{type:"navigate",navigationPath:`room_${u.areaId}`}:{type:"more-info",entityId:u.sensorId},holdAction:m?{type:"service",performAction:"fan.turn_on",target:{entity_id:m},toastMessage:U("toast.turned_on",t,{name:r.states[m]?.attributes?.friendly_name||m})}:{type:"more-info",entityId:u.sensorId}}}if(a==="active_appliances"){let o=(e.entities||[]).filter(u=>Ie(r,u,n));if(o.length===0)return null;let s=[];for(let u of o){let h=u.split(".")[0],p=r.states[u],g=String(p?.state||"").toLowerCase();if(!(h==="fan"&&g==="on"||h==="vacuum"&&["cleaning","returning"].includes(g)||h==="lawn_mower"&&["mowing","returning"].includes(g)))continue;let f=r.entities?.[u],b=Vn(r,f),_="live.appliance_running";g==="cleaning"?_="live.appliance_cleaning":g==="mowing"?_="live.appliance_mowing":g==="returning"&&(_="live.appliance_returning");let y="mdi:air-purifier";h==="vacuum"?y="mdi:robot-vacuum":h==="lawn_mower"&&(y="mdi:robot-mower"),s.push({entityId:u,domain:h,areaId:b,name:p.attributes?.friendly_name||u,icon:p.attributes?.icon||y,subtitle:U(_,t)})}if(s.length===0)return null;let l=s[0],c=s.length===1,d;return c&&(d={type:"service",performAction:l.domain==="fan"?"fan.turn_off":l.domain==="vacuum"?"vacuum.return_to_base":"lawn_mower.dock",target:{entity_id:l.entityId},toastMessage:U("toast.turned_off",t,{name:l.name})}),{name:c?l.name:U("live.appliances",t),subtitle:c?l.subtitle:U("live.appliances_active_count",t,{count:s.length}),icon:l.icon,color:"teal",isActive:!0,tapAction:c&&l.areaId?{type:"navigate",navigationPath:`room_${l.areaId}`}:c?{type:"more-info",entityId:l.entityId}:{type:"navigate",navigationPath:"climate"},holdAction:d}}if(a==="system_attention"){let o=Number(e.low_battery_threshold??20),s=e.show_updates!==!1,l=e.show_unavailable!==!1,c=_t(e),d=Date.now(),u=vt(r,e),h=new Set(e.excluded_devices||[]),p=new Set(e.excluded_areas||[]),g=new Set(e.excluded_labels||[]),m=0,f=100,b=0,_=0,y=0,v=!1;for(let[M,k]of Object.entries(r.states||{})){if(n.has(M))continue;let E=r.entities?.[M];if(E&&(E.hidden===!0||E.hidden_by!=null||E.disabled_by!=null))continue;let L=Un(r,E?.device_id);if(L.some(P=>P.disabled_by!=null||h.has(P.id)))continue;let $=E?.area_id||L.find(P=>P.area_id)?.area_id||null;if($&&p.has($)||g.size>0&&[...Array.isArray(E?.labels)?E.labels:[],...L.flatMap(D=>Array.isArray(D.labels)?D.labels:[])].some(D=>g.has(D)))continue;let N=k?.state,I=k?.attributes?.device_class;if(l&&N==="unavailable"&&!wt(M,E,k,L,u)){let P=bt(k,c,d);P.isEligible?_+=1:P.expiresAtMs&&(y===0||P.expiresAtMs<y)&&(y=P.expiresAtMs)}if(s&&M.startsWith("update.")&&N==="on"&&(b+=1),M.startsWith("sensor.")&&I==="battery"){let P=Number(N);!Number.isNaN(P)&&P<=o&&(m+=1,P<f&&(f=Math.round(P)))}else M.startsWith("binary_sensor.")&&I==="battery"&&N==="on"&&(m+=1,f=Math.min(f,o));M.startsWith("sensor.")&&M.includes("backup")&&M.includes("manager_state")&&N==="error"&&(v=!0)}this._syncUnavailableExpiryTimer(y);let w=(m>0?1:0)+(b>0?1:0)+(_>0?1:0)+(v?1:0);if(w===0)return Ve("system_attention","",this._attentionSourceId),null;let S=m>0||v||_>0,T=S?`bat:${m}|unavail:${_}|bak:${v?1:0}`:"";if(Ve("system_attention",T,this._attentionSourceId),w===1)return m>0?{name:U("live.low_battery",t),subtitle:m===1?U("live.low_battery_single",t,{level:f}):U("live.low_battery_multi",t,{count:m,level:f}),icon:"mdi:battery-alert",color:"red",isActive:!0,attentionKey:"system_attention",attentionFingerprint:T,tapAction:{type:"navigate",navigationPath:"system_batteries"},holdAction:{type:"navigate",navigationPath:"system"}}:b>0?{name:U("live.updates",t),subtitle:U("live.updates_ready",t,{count:b}),icon:"mdi:update",color:"blue",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_updates"},holdAction:{type:"navigate",navigationPath:"system"}}:_>0?{name:U("live.unavailable",t),subtitle:U("live.unavailable_count",t,{count:_}),icon:"mdi:cloud-off-outline",color:"orange",isActive:!0,attentionKey:"system_attention",attentionFingerprint:T,tapAction:{type:"navigate",navigationPath:"system_unavailable"},holdAction:{type:"navigate",navigationPath:"system"}}:{name:U("live.backup_issue",t),subtitle:U("live.backup_error",t),icon:"mdi:cloud-alert-outline",color:"red",isActive:!0,attentionKey:"system_attention",attentionFingerprint:T,tapAction:{type:"navigate",navigationPath:"/config/backup"}};let x=m+b+_+(v?1:0);return{name:U("live.system",t),subtitle:U("live.system_attention_count",t,{count:x}),icon:"mdi:alert-circle-outline",color:m>0||v?"red":"orange",isActive:!0,attentionKey:S?"system_attention":"",attentionFingerprint:T,tapAction:{type:"navigate",navigationPath:"system"}}}if(a==="alerts"){let s=(e.entities||[]).filter(h=>Ie(r,h,n)).filter(h=>r.states[h]?.state==="on");if(s.length===0)return Ve("alerts","",this._attentionSourceId),null;let l=s.slice().sort().join(",");Ve("alerts",l,this._attentionSourceId);let c=s.length===1?s[0]:null,d=U("live.alert",t),u=U("live.alerts_count",t,{count:s.length});if(c){let h=r.entities?.[c],p=Un(r,h?.device_id),g=h?.area_id||p.find(b=>b.area_id)?.area_id||null,m=g&&r.areas?.[g]?.name?r.areas[g].name:"",f=r.states[c]?.attributes?.friendly_name||U("live.alert",t);d=f,m&&!f.toLowerCase().includes(m.toLowerCase())&&(u=m)}return{name:d,subtitle:u,icon:"mdi:alert-circle",color:"red",isActive:!0,attentionKey:"alerts",attentionFingerprint:l,tapAction:c?{type:"more-info",entityId:c}:{type:"navigate",navigationPath:e.navigation_path||"security"}}}if(a==="weather_alerts"){let o=Pi(r,{home_weather_entity:e.home_weather_entity||null,locations:e.locations||[],home_alert_min_level:e.min_level||"yellow",excluded_entities:e.excluded_entities||this._config.excluded_entities||[],excluded_labels:e.excluded_labels||[],vehicle_label:e.vehicle_label||"vehicle"});if(o.warnings.length===0)return Ve("weather_alerts","",this._attentionSourceId),null;let s=Li(o);Ve("weather_alerts",s,this._attentionSourceId);let l=o.warnings[0],c=tn(o.highestLevel),d=U(`live.weather_level_${o.highestLevel}`,t),u=l.regionName||l.locationName||"",h=U("live.weather_alert",t),p="";if(o.warnings.length===1)h=l.event||l.headline||h,p=[u,d].filter(Boolean).join(" \xB7 ");else{let g=U("live.weather_alerts_count",t,{count:o.warnings.length});p=[u,g].filter(Boolean).join(" \xB7 ")}return{name:h,subtitle:p,icon:Fn(l.type,o.highestLevel),color:c.launcherColor,isActive:!0,attentionKey:"weather_alerts",attentionFingerprint:s,tapAction:{type:"navigate_weather",navigationPath:e.navigation_path||"#weather",weatherEntityId:o.targetLocationEntityId},holdAction:{type:"navigate_weather",navigationPath:e.hold_navigation_path||"weather",weatherEntityId:o.targetLocationEntityId}}}return null}_resolveItems(){let e=Array.isArray(this._config.items)?this._config.items:[],t=this._hass,n=ua(this._config,t),r=new Set(this._config.excluded_entities||[]),a=[];for(let s=0;s<e.length;s+=1){let l=e[s];if(!l)continue;if(typeof l=="object"&&l.kind){let v=this._resolveDynamicItem(l,n,r);v&&a.push({index:a.length,itemKey:`${l.kind}:${l.entity||s}`,...v});continue}let c=typeof l=="string"?{entity:l}:{...l||{}},d=c.entity||null;if(d&&t?.states&&!Ie(t,d,r))continue;let u=d?t?.states?.[d]:null,h=d?d.split(".")[0]:"",p=c.name||u?.attributes?.friendly_name||d||`Action ${s+1}`,g=c.icon||u?.attributes?.icon||Od(h),m=!!(u&&(u.state==="on"||u.state==="playing"||u.state==="open"||c.active_state&&u.state===c.active_state)),f=h==="scene"?"purple":h==="light"?"amber":"primary",b=c.color||f,_;c.navigation_path?_={type:"navigate",navigationPath:c.navigation_path}:c.perform_action?_={type:"service",performAction:c.perform_action,target:c.target||null,data:c.data||null}:c.select_option&&d?_={type:"service",performAction:`${h}.select_option`,target:{entity_id:d},data:{option:c.select_option}}:d&&(_={type:"entity_default",entityId:d,domain:h,label:p});let y;c.hold_navigation_path?y={type:"navigate",navigationPath:c.hold_navigation_path}:c.hold_perform_action?y={type:"service",performAction:c.hold_perform_action,target:c.hold_target||null,data:c.hold_data||null}:d&&(y={type:"more-info",entityId:d}),a.push({index:a.length,itemKey:d||c.navigation_path||`static:${s}`,entityId:d,domain:h,name:p,subtitle:c.subtitle||"",icon:g,color:b,isActive:m,tapAction:_,holdAction:y})}let o=a.reduce((s,l)=>l.pausedExpiresAt>0&&(s===0||l.pausedExpiresAt<s)?l.pausedExpiresAt:s,0);this._syncMediaPausedExpiryTimer(o);for(let s of a)s.attentionKey&&s.attentionFingerprint?s.hasUnseenAttention=!On(s.attentionKey,s.attentionFingerprint):s.hasUnseenAttention=!1;return a}_serializeActionDigest(e){if(!e)return"";let t=e.target?.entity_id?Array.isArray(e.target.entity_id)?e.target.entity_id.join(","):String(e.target.entity_id):"",n=Array.isArray(e.entityIds)?e.entityIds.join(","):"";return[e.type||"",e.navigationPath||"",e.weatherEntityId||"",e.entityId||"",e.performAction||"",t,n].join("~")}_computeSignature(e=null){let t=ua(this._config,this._hass),r=(Array.isArray(e)?e:this._resolveItems()).map(a=>`${a.index}:${a.name}:${a.subtitle||""}:${a.color}:${a.icon}:${a.isActive?1:0}:${a.hasUnseenAttention?1:0}:${this._serializeActionDigest(a.tapAction)}:${this._serializeActionDigest(a.holdAction)}`).join("|");return`${t}#${this._config.layout}#${this._config.card_surface?1:0}#${r}`}_runAction(e,t="light"){if(e){if(Dd(t),e.type==="navigate"){Go(e.navigationPath);return}if(e.type==="navigate_weather"){e.weatherEntityId&&jn(e.weatherEntityId,{targetMode:"any",ttlMs:5e3}),Go(e.navigationPath);return}if(e.type==="more-info"){Hd(this,e.entityId);return}if(this._hass){if(e.type==="pause_all_media"){let n=e.entityIds||[],r=[],a=[];for(let o of n){let s=this._hass.states?.[o];s?.attributes?.device_class==="tv"&&s.state==="on"?r.push(o):a.push(o)}if(a.length>0){let o=Date.now();for(let s of a)ni(s,o,"");this._hass.callService("media_player","media_pause",{entity_id:a})}r.length>0&&this._hass.callService("media_player","turn_off",{entity_id:r});return}if(e.type==="service"&&e.performAction){if(e.confirmationText){zt(this,{action:"perform-action",perform_action:e.performAction,...e.target?{target:e.target}:{},...e.data?{data:e.data}:{},confirmation:{text:e.confirmationText}});return}let[n,r]=String(e.performAction).split(".");n&&r&&(this._hass.callService(n,r,{...e.target?e.target:{},...e.data?e.data:{}}),e.toastMessage&&qn(this,e.toastMessage,4e3));return}if(e.type==="entity_default"&&e.entityId){let n=e.domain,r=ua(this._config,this._hass),a=e.label||this._hass.states?.[e.entityId]?.attributes?.friendly_name||e.entityId;n==="scene"?(this._hass.callService("scene","turn_on",{entity_id:e.entityId}),qn(this,U("toast.action_sent",r,{name:a}),3e3)):n==="script"?(this._hass.callService("script","turn_on",{entity_id:e.entityId}),qn(this,U("toast.action_sent",r,{name:a}),3e3)):n==="button"?(this._hass.callService("button","press",{entity_id:e.entityId}),qn(this,U("toast.action_sent",r,{name:a}),3e3)):this._hass.callService("homeassistant","toggle",{entity_id:e.entityId})}}}}_bindInteractionHandlers(e){this.shadowRoot.querySelectorAll("[data-item-index]").forEach(t=>{let n=Number(t.getAttribute("data-item-index")),r=e[n];if(!r)return;let a=!1,o=0,s=0,l=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};t.addEventListener("pointerdown",c=>{c.button!==0||!r.holdAction||(a=!1,o=c.clientX,s=c.clientY,l(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,a=!0,r.attentionKey&&r.attentionFingerprint&&oi(r.attentionKey,r.attentionFingerprint),this._runAction(r.holdAction,"medium")},520))}),t.addEventListener("pointermove",c=>{this._holdTimerId!==null&&(Math.abs(c.clientX-o)>10||Math.abs(c.clientY-s)>10)&&l()}),t.addEventListener("pointerup",l),t.addEventListener("pointercancel",l),t.addEventListener("pointerleave",l),t.addEventListener("contextmenu",c=>{r.holdAction&&c.preventDefault()}),t.addEventListener("click",c=>{if(a){c.preventDefault(),c.stopPropagation(),a=!1;return}r.attentionKey&&r.attentionFingerprint&&oi(r.attentionKey,r.attentionFingerprint),this._runAction(r.tapAction,"light")})})}_render(e=null){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let t=this.isConnected?this.getBoundingClientRect().height:0,n=this._prevItemKeys,r=Array.isArray(e)?e:this._resolveItems(),a=this._config.layout==="grid",o=this._config.card_surface===!0;if(this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this.style.transition="",this.style.height="",this.style.overflow="",r.length===0){this._prevItemKeys=new Set,this.style.display="none",this.shadowRoot.innerHTML="";return}this.style.display="block";let s=this._connectedAtMs>0&&Date.now()-this._connectedAtMs>1e3,l=r.map(p=>{let g=Ko[p.color]||Ko.primary,m=p.isActive?`background: ${g.activeBg}; border-color: ${g.activeBorder};`:"",f=`color: ${g.fg};`,_=s&&n.size>0&&p.itemKey&&!n.has(p.itemKey)?"tile-enter":"",y=p.hasUnseenAttention?"tile-attention":"",v=p.hasUnseenAttention?`--mj-attention-ring: ${g.activeBorder};`:"";if(a){let w=`background: ${g.iconBg}; color: ${g.fg};`,S=p.subtitle?`<span class="grid-subtitle">${Ri(p.subtitle)}</span>`:"";return`
            <button
              type="button"
              class="launcher-tile ${p.isActive?"active":""} ${_} ${y}"
              data-item-index="${p.index}"
              style="${m}${v}"
              aria-pressed="${p.isActive?"true":"false"}"
            >
              <span class="tile-icon-badge" style="${w}">
                <ha-icon icon="${Ri(p.icon)}"></ha-icon>
              </span>
              <span class="tile-text">
                <span class="grid-title">${Ri(p.name)}</span>
                ${S}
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
            <ha-icon icon="${Ri(p.icon)}" style="${f}"></ha-icon>
            <span class="pill-label">${Ri(p.name)}</span>
          </button>
        `}).join("");this._prevItemKeys=new Set(r.map(p=>p.itemKey).filter(Boolean));let c=this._config.title?`<div class="launcher-title">${Ri(this._config.title)}</div>`:"",d=a?"launcher-grid":`pill-strip ${this._config.wrap_on_desktop!==!1?"wrap-desktop":""}`,u=`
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
    `;let h=this.shadowRoot.querySelector(".pill-strip");if(h&&(this._stripOverflowCleanup=Pt(h)),this._bindInteractionHandlers(r),s&&t>0&&this.isConnected){let p=this.getBoundingClientRect().height;p>0&&Math.abs(p-t)>4&&(this.style.height=`${t}px`,this.style.overflow="hidden",this.offsetHeight,this.style.transition="height 260ms cubic-bezier(0.2, 0, 0, 1)",this.style.height=`${p}px`,this._heightAnimTimerId=window.setTimeout(()=>{this._heightAnimTimerId=null,this.style.transition="",this.style.height="",this.style.overflow=""},280))}}};customElements.get("mj-quick-launcher-card")||customElements.define("mj-quick-launcher-card",ha);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-quick-launcher-card")||window.customCards.push({type:"mj-quick-launcher-card",name:"MJ Quick launcher",description:"Native-look frameless quick launcher pills and dynamic live status grid.",preview:!0});var pa={en:{"card.name":"MJ Scene card","card.description":"Native scene card with live extracted light-color gradient and palette dots.","meta.lights_count":"{count} lights","meta.activated":"Activated","toast.activated":"Scene activated: {name}","editor.entity":"Scene entity","editor.name":"Name (optional)","editor.subtitle":"Subtitle (optional)","editor.icon":"Icon (optional)"},da:{"card.name":"MJ Scenekort","card.description":"Scenekort i native stil med automatisk farvegradient og farvepalet fra scenens lys.","meta.lights_count":"{count} lys","meta.activated":"Aktiveret","toast.activated":"Scene aktiveret: {name}","editor.entity":"Scene-entitet","editor.name":"Navn (valgfrit)","editor.subtitle":"Undertitel (valgfrit)","editor.icon":"Ikon (valgfrit)"}},es="mj_scene_palettes_v2",Yo=100,sn=new Map,Wn=new Map,Kn=null,on=[[156,39,176],[92,107,192]];function ma(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Gn(i,e="en",t={}){let r=(pa[e]||pa.en)[i]??pa.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return r}function ga(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Xo(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Bd(i){let e=Math.max(1500,Math.min(8e3,Number(i)||3e3))/100,t,n,r;return e<=66?(t=255,n=99.4708025861*Math.log(e)-161.1195681661,r=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),n=288.1221695283*Math.pow(e-60,-.0755148492),r=255),[Math.round(Math.max(0,Math.min(255,t))),Math.round(Math.max(0,Math.min(255,n))),Math.round(Math.max(0,Math.min(255,r)))]}function zd(i,e){let t=(Number(i)%360+360)%360,n=Math.max(0,Math.min(100,Number(e)))/100,r=1,a=r*n,o=a*(1-Math.abs(t/60%2-1)),s=r-a,l=0,c=0,d=0;return t<60?[l,c,d]=[a,o,0]:t<120?[l,c,d]=[o,a,0]:t<180?[l,c,d]=[0,a,o]:t<240?[l,c,d]=[0,o,a]:t<300?[l,c,d]=[o,0,a]:[l,c,d]=[a,0,o],[Math.round((l+s)*255),Math.round((c+s)*255),Math.round((d+s)*255)]}function Qo(i){if(!i||i.state!=="on")return null;let e=i.rgb_color;if(Array.isArray(e)&&e.length===3)return[Number(e[0]),Number(e[1]),Number(e[2])];let t=i.hs_color;if(Array.isArray(t)&&t.length===2)return zd(t[0],t[1]);let n=i.color_temp_kelvin;return n!=null&&!Number.isNaN(Number(n))?Bd(n):[255,193,7]}function Jo(i){return Math.max(i[0],i[1],i[2])-Math.min(i[0],i[1],i[2])}function Vd(i,e){return Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2])}function Zo(i,e=4){let t=[...i].sort((r,a)=>Jo(a)-Jo(r)),n=[];for(let r of t)if(!n.some(a=>Vd(a,r)<46)&&(n.push(r),n.length>=e))break;return n}function at(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function qd(i){let e=i&&i.length>0?i:on;return e.length===1?`radial-gradient(circle at 18% 20%, ${at(e[0],.28)} 0%, ${at(e[0],.08)} 60%, transparent 100%)`:e.length===2?[`radial-gradient(circle at 12% 18%, ${at(e[0],.3)} 0%, transparent 65%)`,`radial-gradient(circle at 88% 82%, ${at(e[1],.28)} 0%, transparent 65%)`,`linear-gradient(135deg, ${at(e[0],.14)} 0%, ${at(e[1],.14)} 100%)`].join(", "):e.length===3?[`radial-gradient(circle at 12% 18%, ${at(e[0],.3)} 0%, transparent 58%)`,`radial-gradient(circle at 88% 22%, ${at(e[1],.26)} 0%, transparent 58%)`,`radial-gradient(circle at 52% 92%, ${at(e[2],.26)} 0%, transparent 62%)`].join(", "):[`radial-gradient(circle at 10% 15%, ${at(e[0],.3)} 0%, transparent 54%)`,`radial-gradient(circle at 90% 15%, ${at(e[1],.28)} 0%, transparent 54%)`,`radial-gradient(circle at 88% 90%, ${at(e[2],.26)} 0%, transparent 54%)`,`radial-gradient(circle at 12% 90%, ${at(e[3],.26)} 0%, transparent 54%)`].join(", ")}function ts(){if(Kn!==null)return Kn;let i=bn(es,{});return Kn=i&&typeof i=="object"?{...i}:{},Kn}function Ud(i){if(sn.has(i))return sn.get(i);let t=ts()[i];return t&&Array.isArray(t.colors)?(sn.set(i,t),t):null}function Wd(i,e){let t={colors:e.colors,onCount:e.onCount,savedAt:Date.now()};sn.set(i,t);let n=ts();n[i]=t;let r=Object.keys(n);if(r.length>Yo){let a=r.sort((o,s)=>(n[s]?.savedAt||0)-(n[o]?.savedAt||0));for(let o of a.slice(Yo))delete n[o]}yn(es,n)}var fa=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._palette=null,this._onLightsCount=null,this._activatedFlash=!1,this._flashTimer=null,this._holdTimerId=null,this._lastRenderSignature="",this._loadedSceneId=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._flashTimer!==null&&(window.clearTimeout(this._flashTimer),this._flashTimer=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:["scene","script"]}}},{name:"name",selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{name:"icon",selector:{icon:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Gn(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(r=>r.startsWith("scene."))||"",name:"",subtitle:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-scene-card");this._config={name:"",subtitle:"",icon:"",colors:null,...e},this._palette=null,this._onLightsCount=null,this._loadedSceneId="",this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let n=e?.states?.[this._config.entity]?.attributes?.id||"";n&&n!==this._loadedSceneId&&this._ensurePaletteLoaded();let r=this._computeSignature();r!==this._lastRenderSignature&&(this._lastRenderSignature=r,this._render())}getCardSize(){return 1}getGridOptions(){return{columns:6,min_columns:4}}async _ensurePaletteLoaded(){let e=this._hass,t=this._config.entity,n=e?.states?.[t];if(!n)return;if(Array.isArray(this._config.colors)&&this._config.colors.length>0){this._palette=this._config.colors;return}let r=n.attributes?.id;if(!r||!t.startsWith("scene.")||typeof e.callApi!="function")return;let a=String(r),o=Ud(a);if(o){this._loadedSceneId=a,(this._palette!==o.colors||this._onLightsCount!==o.onCount)&&(this._palette=o.colors,this._onLightsCount=o.onCount,this._lastRenderSignature="",this._render());return}if(Wn.has(a)){let c=await Wn.get(a);c&&this.isConnected&&this._config.entity===t&&(this._loadedSceneId=a,this._palette=c.colors,this._onLightsCount=c.onCount,this._lastRenderSignature="",this._render());return}let s=(async()=>{try{let d=(await e.callApi("GET",`config/scene/config/${r}`))?.entities||{},u=[],h=0;for(let[m,f]of Object.entries(d))if(m.startsWith("light.")&&f?.state==="on"){h+=1;let b=Qo(f);b&&u.push(b)}let p=Zo(u,4),g={colors:p.length>0?p:on,onCount:h};return Wd(a,g),g}catch{let c={colors:on,onCount:null};return sn.set(a,c),c}finally{Wn.delete(a)}})();Wn.set(a,s);let l=await s;l&&this.isConnected&&this._config.entity===t&&(this._loadedSceneId=a,this._palette=l.colors,this._onLightsCount=l.onCount,this._lastRenderSignature="",this._render())}_resolvePaletteFallback(){if(this._palette&&this._palette.length>0)return this._palette;let e=this._hass?.states?.[this._config.entity],t=Array.isArray(e?.attributes?.entity_id)?e.attributes.entity_id:[],n=[];for(let a of t){if(!a.startsWith("light."))continue;let o=this._hass?.states?.[a];if(o?.state==="on"){let s=Qo({state:"on",rgb_color:o.attributes?.rgb_color,hs_color:o.attributes?.hs_color,color_temp_kelvin:o.attributes?.color_temp_kelvin});s&&n.push(s)}}let r=Zo(n,4);return r.length>0?r:on}_computeSignature(){let e=ma(this._config,this._hass),t=this._hass?.states?.[this._config.entity],n=(this._palette||[]).map(r=>r.join(",")).join("|");return`${e}|${t?.attributes?.friendly_name||""}|${t?.attributes?.icon||""}|${n}|${this._onLightsCount}|${this._activatedFlash?1:0}`}_activateScene(){if(!this._hass||!this._config.entity)return;Xo("light");let e=this._config.entity.split(".")[0];this._hass.callService(e==="script"?"script":"scene","turn_on",{entity_id:this._config.entity});let t=ma(this._config,this._hass),n=this._config.name||this._hass.states?.[this._config.entity]?.attributes?.friendly_name||this._config.entity;this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Gn("toast.activated",t,{name:n}),duration:3e3},bubbles:!0,composed:!0})),this._activatedFlash=!0,this._lastRenderSignature="",this._render(),this._flashTimer!==null&&window.clearTimeout(this._flashTimer),this._flashTimer=window.setTimeout(()=>{this._flashTimer=null,this._activatedFlash=!1,this._lastRenderSignature="",this._render()},1400)}_openMoreInfo(){Xo("medium"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let e=ma(this._config,this._hass),t=this._hass?.states?.[this._config.entity]||null,n=this._config.name||t?.attributes?.friendly_name||this._config.entity,r=this._config.icon||t?.attributes?.icon||(this._config.entity.startsWith("script.")?"mdi:play-circle-outline":"mdi:palette-outline"),a=this._resolvePaletteFallback(),o=a[0]||on[0],s=qd(a),l=at(o,this._activatedFlash?.65:.34),c=this._config.subtitle||"";this._activatedFlash?c=Gn("meta.activated",e):!c&&this._onLightsCount!==null&&this._onLightsCount>0&&(c=Gn("meta.lights_count",e,{count:this._onLightsCount}));let d=a.slice(0,4).map(f=>`<span class="swatch-dot" style="background: rgb(${f[0]}, ${f[1]}, ${f[2]}); box-shadow: 0 0 6px ${at(f,.55)};"></span>`).join("");this.shadowRoot.innerHTML=`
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
          background: ${at(o,.24)};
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
            <ha-icon icon="${ga(r)}"></ha-icon>
          </span>
          <span class="swatch-row" aria-hidden="true">${d}</span>
        </div>
        <div class="text-block">
          <span class="scene-name">${ga(n)}</span>
          ${c?`<span class="scene-subtitle">${ga(c)}</span>`:""}
        </div>
      </ha-card>
    `;let u=this.shadowRoot.getElementById("scene-surface");if(!u)return;let h=!1,p=0,g=0,m=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};u.addEventListener("pointerdown",f=>{f.button===0&&(h=!1,p=f.clientX,g=f.clientY,m(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,h=!0,this._openMoreInfo()},520))}),u.addEventListener("pointermove",f=>{this._holdTimerId!==null&&(Math.abs(f.clientX-p)>10||Math.abs(f.clientY-g)>10)&&m()}),u.addEventListener("pointerup",m),u.addEventListener("pointercancel",m),u.addEventListener("pointerleave",m),u.addEventListener("contextmenu",f=>f.preventDefault()),u.addEventListener("keydown",f=>{(f.key==="Enter"||f.key===" ")&&(f.preventDefault(),this._activateScene())}),u.addEventListener("click",f=>{if(h){f.preventDefault(),f.stopPropagation(),h=!1;return}this._activateScene()})}};customElements.get("mj-scene-card")||customElements.define("mj-scene-card",fa);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-scene-card")||window.customCards.push({type:"mj-scene-card",name:"MJ Scene card",description:"Native scene card with live extracted light-color gradient background and palette dots.",preview:!0});var _a={en:{"card.name":"MJ Sensors card","card.description":"Filterable sensor directory embedding native HA tile cards with trend graphs and device names.","filter.all":"All","filter.temperature":"Temperature","filter.illuminance":"Illuminance","filter.humidity":"Humidity","filter.air_quality":"Air quality","filter.power_energy":"Power & energy","filter.battery":"Battery","filter.other":"Other","sort.by_area":"By area","sort.by_value":"Highest first","group.other_areas":"Other sensors","empty.no_sensors":"No sensors match this filter","search.placeholder":"Search sensors...","search.toggle":"Search sensors","search.clear":"Clear search","editor.show_filters":"Show device class filters","editor.include_vehicles":"Include vehicle sensors"},da:{"card.name":"MJ Sensorkort","card.description":"Filtrerbar sensoroversigt med \xE6gte HA tile-kort, trend-grafer og enhedsnavne.","filter.all":"Alle","filter.temperature":"Temperatur","filter.illuminance":"Lysniveau","filter.humidity":"Fugtighed","filter.air_quality":"Luftkvalitet","filter.power_energy":"Str\xF8m & energi","filter.battery":"Batteri","filter.other":"\xD8vrige","sort.by_area":"Efter rum","sort.by_value":"H\xF8jest f\xF8rst","group.other_areas":"\xD8vrige sensorer","empty.no_sensors":"Ingen sensorer matcher dette filter","search.placeholder":"S\xF8g i sensorer...","search.toggle":"S\xF8g i sensorer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis device class-filtre","editor.include_vehicles":"Medtag bilsensorer"}},is=["all","temperature","illuminance","humidity","air_quality","power_energy","battery","other"],Kd=new Set(["aqi","pm25","pm10","carbon_dioxide","carbon_monoxide","volatile_organic_compounds","volatile_organic_compounds_parts","nitrogen_dioxide","ozone"]),Gd=new Set(["power","energy","current","voltage","apparent_power","reactive_power","monetary"]),ya={temperature:{haColor:"red",icon:"mdi:thermometer",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.14)"},illuminance:{haColor:"purple",icon:"mdi:brightness-6",color:"var(--purple-color, #ab47bc)",bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)"},humidity:{haColor:"light-blue",icon:"mdi:water-percent",color:"var(--info-color, #03a9f4)",bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.14)"},air_quality:{haColor:"teal",icon:"mdi:air-filter",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"},power_energy:{haColor:"amber",icon:"mdi:flash",color:"var(--state-light-active-color, #ffc107)",bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)"},battery:{haColor:"green",icon:"mdi:battery",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"},other:{haColor:"primary",icon:"mdi:eye-outline",color:"var(--primary-color, #03a9f4)",bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)"}},ns="mj_sensors_filter_v1",rs="mj_sensors_sort_v1",Yd=new Set(["area","value"]),Yn=null;function as(){if(!Yn)if(typeof window.loadCardHelpers=="function")Yn=window.loadCardHelpers().catch(()=>(Yn=null,null));else return Promise.resolve(null);return Yn}function Xd(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function ln(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Kt(i,e="en"){return(_a[e]||_a.en)[i]??_a.en[i]??i}function Fe(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ba(i,e){let t=String(i||"").trim();if(!e||!t)return t;if(t.toLowerCase().startsWith(e.toLowerCase())){let n=t.slice(e.length).replace(/^[\s\-–:]+/,"").trim();if(n)return n.charAt(0).toUpperCase()+n.slice(1)}return t}function Qd(i){let e=String(i||"").toLowerCase();return e==="temperature"?"temperature":e==="illuminance"?"illuminance":e==="humidity"?"humidity":Kd.has(e)?"air_quality":Gd.has(e)?"power_energy":e==="battery"?"battery":"other"}function Jd(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function Zd(i){return i===null?ya.battery:i<=20?{haColor:"red",icon:"mdi:battery-alert",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"}:i<=45?{haColor:"amber",icon:"mdi:battery-medium",color:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"}:{haColor:"green",icon:"mdi:battery-high",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"}}function eu(i,e="en"){let t=new Date(i);if(Number.isNaN(t.getTime()))return i;let n=String(t.getHours()).padStart(2,"0"),r=String(t.getMinutes()).padStart(2,"0"),a=`${n}:${r}`,o=new Date,s=new Date(o.getFullYear(),o.getMonth(),o.getDate()).getTime(),l=new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),c=Math.round((l-s)/864e5);if(c===0)return a;if(c===-1)return e==="da"?`I g\xE5r ${a}`:`Yesterday ${a}`;if(c===1)return e==="da"?`I morgen ${a}`:`Tomorrow ${a}`;try{let d=e==="da"?"da-DK":"en-GB";return`${new Intl.DateTimeFormat(d,{day:"numeric",month:"short"}).format(t)} ${a}`}catch{return`${t.getDate()}/${t.getMonth()+1} ${a}`}}function os(i,e="en"){let t=i?.state,n=i?.attributes?.unit_of_measurement||"",r=String(i?.attributes?.device_class||"").toLowerCase();if(t==null||t==="unknown"||t==="unavailable")return{display:String(t||"\u2014"),numeric:null};let a=String(t).trim();if(r==="timestamp"||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a))return{display:eu(a,e),numeric:null};let o=Number(a);if(!Number.isNaN(o)&&a!==""){let c;return n==="%"||n==="lx"||Math.abs(o)>=100?c=String(Math.round(o)):c=String(Number(o.toFixed(1))),{display:n==="%"?`${c}%`:`${c} ${n}`.trim(),numeric:o}}let s=a.replace(/_/g," ");return{display:s.length>0&&s===s.toLowerCase()?s.charAt(0).toUpperCase()+s.slice(1):s,numeric:null}}var va=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._cardHelpers=null,this._tileCache=new Map,this._activeFilter=ei(ns,is,"all"),this._sortMode=ei(rs,Yd,"area"),this._searchOpen=!1,this._searchQuery="",this._lastLayoutSignature="",this._hassThrottleTimer=null,this._stripOverflowCleanup=null,this._cachedSiblingsEntitiesRef=null,this._cachedSiblingsDevicesRef=null,this._cachedSiblingsByDeviceId=new Map}connectedCallback(){this._cardHelpers||as().then(e=>{e&&!this._cardHelpers&&(this._cardHelpers=e,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))})}disconnectedCallback(){this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null),this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._tileCache.clear()}_writeStorage(e,t){ki(e,t)}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}},{name:"include_vehicles",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Kt(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0,include_vehicles:!1}}setConfig(e){this._config={show_filters:!0,include_vehicles:!1,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastLayoutSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(this.shadowRoot){this.shadowRoot.querySelectorAll(".tile-slot").forEach(n=>{let r=n.firstElementChild;r&&"hass"in r&&(r.hass=e)});let t=ln(this._config,e);this.shadowRoot.querySelectorAll(".metric-row-val[data-entity-id]").forEach(n=>{let r=n.getAttribute("data-entity-id"),a=r?e.states?.[r]:null;if(a){let{display:o}=os(a,t);n.textContent!==o&&(n.textContent=o)}})}if(!this._lastLayoutSignature){this._lastLayoutSignature=this._computeLayoutSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeLayoutSignature();t!==this._lastLayoutSignature&&(this._lastLayoutSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectSensors(){let e=this._hass;if(!e?.states||!e?.entities)return[];let t=new Set(this._config.excluded_entities||[]),n=new Set(this._config.excluded_areas||[]),r=new Set(this._config.excluded_labels||[]),a=new Map;Object.values(e.areas||{}).forEach((l,c)=>{l?.area_id&&a.set(l.area_id,c)});let o=new Map;Object.values(e.floors||{}).forEach((l,c)=>{l?.floor_id&&o.set(l.floor_id,c)});let s=[];for(let[l,c]of Object.entries(e.entities)){if(!l.startsWith("sensor.")||t.has(l)||c?.hidden===!0||c?.hidden_by!=null||c?.disabled_by!=null||c?.entity_category==="diagnostic"||c?.entity_category==="config")continue;let d=[],u=c?.device_id||null,h=new Set;for(;u&&!h.has(u)&&d.length<6;){h.add(u);let R=e.devices?.[u];if(!R)break;d.push(R),u=R.parent_device_id||null}let p=d[0]||null,g=d[d.length-1]||p;if(d.some(R=>R.disabled_by!=null))continue;let m=[...Array.isArray(c?.labels)?c.labels:[],...d.flatMap(R=>Array.isArray(R.labels)?R.labels:[])];if(m.some(R=>r.has(R))||this._config.include_vehicles!==!0&&m.some(R=>String(R).toLowerCase().includes("vehicle")))continue;let f=d.find(R=>R.area_id)?.area_id||null,b=c?.area_id||f;if(b&&n.has(b))continue;let _=e.states[l];if(!_||_.state==="unknown"||_.state==="unavailable")continue;let y=_.attributes?.device_class||"",v=Qd(y),{display:w,numeric:S}=os(_,ln(this._config,e)),T=S!==null&&!!(_.attributes?.unit_of_measurement||_.attributes?.state_class),x=b?e.areas?.[b]:null,M=x?.name||"",k=x?.floor_id&&o.has(x.floor_id)?o.get(x.floor_id):999,E=b&&a.has(b)?a.get(b):999,L=_.attributes?.friendly_name||l,$=c?.name||c?.original_name||L,N=ba($,M),I=g?.name_by_user||g?.name||p?.name_by_user||p?.name||"",P=ba(I,M),D=v==="battery"?Zd(S):ya[v]||ya.other;s.push({entityId:l,deviceId:g?.id||c?.device_id||"",name:N,deviceName:P,friendlyName:L,areaId:b,areaName:M,floorRank:k,areaRank:E,category:v,display:w,numeric:S,hasGraph:T,icon:_.attributes?.icon||D.icon,haColor:D.haColor,color:D.color,bg:D.bg})}return s}_resolveTileTitle(e,t){let n=e.deviceName&&e.deviceName.length<=28?e.deviceName:e.name;return this._activeFilter!=="all"&&this._activeFilter!=="other"?t&&e.areaName?`${e.areaName} \xB7 ${n}`:n:t&&e.areaName?`${e.areaName} \xB7 ${n}`:n}_getDeviceSiblingsIndex(e){let t=e?.entities||null,n=e?.devices||null;if(this._cachedSiblingsEntitiesRef===t&&this._cachedSiblingsDevicesRef===n)return this._cachedSiblingsByDeviceId;let r=new Map;if(t)for(let[a,o]of Object.entries(t)){if(!o||o.disabled_by!=null||!o.device_id)continue;let s=Jd(e,o.device_id);for(let l of s)r.has(l.id)||r.set(l.id,[]),r.get(l.id).push({entityId:a,entry:o})}return this._cachedSiblingsEntitiesRef=t,this._cachedSiblingsDevicesRef=n,this._cachedSiblingsByDeviceId=r,r}_resolveDeviceHeaderAppearance(e,t,n){let r=this._hass,a=String(t||"").toLowerCase(),o=n[0]?.entityId?r?.entities?.[n[0].entityId]:null,s=String(o?.platform||"").toLowerCase();if(e&&r?.entities){let c=new Set,d=new Set,u="",h=this._getDeviceSiblingsIndex(r).get(e)||[];for(let{entityId:p,entry:g}of h){let m=p.split(".")[0];c.add(m);let f=r.states?.[p];if(m==="fan"&&(f?.attributes?.icon||g.icon)&&(u=f?.attributes?.icon||g.icon),m==="binary_sensor"){let b=f?.attributes?.device_class||"";b&&d.add(b)}}if(c.has("fan")){let p=a.includes("purifier")||a.includes("luftrenser")||a.includes("air");return{icon:u||(p?"mdi:air-purifier":"mdi:fan"),color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"}}if(c.has("climate"))return{icon:"mdi:thermostat",color:"#ef5350",bg:"rgba(239, 83, 80, 0.16)"};if(c.has("camera"))return{icon:"mdi:cctv",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("media_player"))return{icon:"mdi:speaker",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(c.has("light"))return{icon:"mdi:lightbulb",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(c.has("lock"))return{icon:"mdi:lock",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("cover"))return{icon:"mdi:window-shutter",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("vacuum"))return{icon:"mdi:robot-vacuum",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(c.has("lawn_mower"))return{icon:"mdi:robot-mower",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(d.has("presence")||d.has("occupancy")||d.has("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(d.has("door")||d.has("window")||d.has("opening"))return{icon:"mdi:door",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(c.has("device_tracker"))return{icon:"mdi:cellphone",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"}}if(s==="backup"||a.includes("backup"))return{icon:"mdi:cloud-check-outline",color:"#29b6f6",bg:"rgba(41, 182, 246, 0.16)"};if(a.includes("energi")||a.includes("energy")||a.includes("power")||a.includes("tariff")||n.every(c=>c.category==="power_energy"))return{icon:"mdi:lightning-bolt",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(a.includes("presence")||a.includes("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(a.includes("purifier")||a.includes("air quality"))return{icon:"mdi:air-purifier",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(a.includes("weather")||a.includes("vejr"))return{icon:"mdi:weather-partly-cloudy",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};let l=n[0];return{icon:l?.icon||"mdi:chip",color:l?.color||"var(--secondary-text-color)",bg:l?.bg||"rgba(127, 127, 127, 0.14)"}}_buildDeviceSensorCard(e,t){let n=document.createElement("div");n.className="device-sensor-card";let r={temperature:1,humidity:2,air_quality:3,illuminance:4,power_energy:5,other:6,battery:7},a=[...t].sort((c,d)=>(r[c.category]||9)-(r[d.category]||9)||c.name.localeCompare(d.name)),o=a.find(c=>c.deviceId)?.deviceId||null,s=this._resolveDeviceHeaderAppearance(o,e,a),l=a.map(c=>{let d=ba(c.name,e)||c.name;return`
          <button
            type="button"
            class="metric-row"
            data-entity-id="${Fe(c.entityId)}"
            title="${Fe(c.friendlyName)}"
          >
            <span class="metric-row-icon" style="color:${c.color};">
              <ha-icon icon="${Fe(c.icon)}"></ha-icon>
            </span>
            <span class="metric-row-label">${Fe(d)}</span>
            <span class="metric-row-val" data-entity-id="${Fe(c.entityId)}">${Fe(c.display)}</span>
          </button>
        `}).join("");return n.innerHTML=`
      <div class="device-card-head">
        <span class="device-card-badge" style="background:${s.bg}; color:${s.color};">
          <ha-icon icon="${Fe(s.icon)}"></ha-icon>
        </span>
        <span class="device-card-title">${Fe(e)}</span>
        <span class="device-card-count">${a.length}</span>
      </div>
      <div class="metric-list">${l}</div>
    `,n.querySelectorAll(".metric-row").forEach(c=>{c.addEventListener("click",()=>{let d=c.getAttribute("data-entity-id");d&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:d},bubbles:!0,composed:!0}))})}),n}_computeLayoutSignature(){let e=ln(this._config,this._hass),t=this._collectSensors(),n=this._sortMode==="value"?[...t].sort((r,a)=>(a.numeric??-1/0)-(r.numeric??-1/0)).map(r=>`${r.entityId}:${r.haColor}`).join("|"):t.map(r=>`${r.entityId}:${r.haColor}`).sort().join("|");return`${e}#${this._cardHelpers?1:0}#${this._activeFilter}#${this._sortMode}#${this._searchOpen?1:0}#${this._searchQuery}#${n}`}_getOrCreateNativeTile(e,t){if(!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function")return null;let n=this._resolveTileTitle(e,t),r=`${e.entityId}|${n}|${e.haColor}|${e.hasGraph?1:0}`,a=this._tileCache.get(r);if(!a){let o={type:"tile",entity:e.entityId,name:n,color:e.haColor};e.hasGraph&&(o.features_position="bottom",o.features=[{type:"trend-graph"}]);try{a=this._cardHelpers.createCardElement(o),this._tileCache.set(r,a)}catch{return null}}return this._hass&&(a.hass=this._hass),a}_createFallbackTile(e,t){let n=document.createElement("button");n.type="button",n.className="fallback-tile";let r=this._resolveTileTitle(e,t);return n.innerHTML=`
      <span class="fallback-icon" style="background: ${e.bg}; color: ${e.color};">
        <ha-icon icon="${Fe(e.icon)}"></ha-icon>
      </span>
      <div class="fallback-info">
        <span class="fallback-name">${Fe(r)}</span>
        <span class="fallback-value">${Fe(e.display)}</span>
      </div>
    `,n.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0}))}),n}_buildTileSlot(e,t){let n=document.createElement("div");n.className="tile-slot";let r=this._getOrCreateNativeTile(e,t)||this._createFallbackTile(e,t);return n.appendChild(r),n}_renderResultsInto(e,t,n){e.innerHTML="";let r=this._searchQuery.trim().toLowerCase(),a=t.filter(d=>this._activeFilter!=="all"&&d.category!==this._activeFilter?!1:r?d.name.toLowerCase().includes(r)||d.deviceName.toLowerCase().includes(r)||d.areaName.toLowerCase().includes(r)||d.friendlyName.toLowerCase().includes(r):!0);if(a.length===0){let d=document.createElement("div");d.className="empty-state",d.textContent=Kt("empty.no_sensors",n),e.appendChild(d);return}if(this._sortMode==="value"){let d=[...a].sort((h,p)=>h.numeric!==null&&p.numeric!==null?p.numeric-h.numeric:h.numeric!==null?-1:p.numeric!==null?1:h.friendlyName.localeCompare(p.friendlyName)),u=document.createElement("div");u.className="sensor-grid";for(let h of d)u.appendChild(this._buildTileSlot(h,!0));e.appendChild(u);return}let o=[...a].sort((d,u)=>d.floorRank-u.floorRank||d.areaRank-u.areaRank||d.name.localeCompare(u.name)),s=new Map,l=!1;for(let d of o){let u=d.areaId?this._hass?.areas?.[d.areaId]:null,h=u?.floor_id?this._hass?.floors?.[u.floor_id]:null;h&&(l=!0);let p=h?.floor_id||"__other_floor__";s.has(p)||s.set(p,{floorId:h?.floor_id||null,floorTitle:h?.name||Kt("group.other_areas",n),floorIcon:h?Xd(h):"mdi:home-group",areas:new Map});let g=s.get(p),m=d.areaId||"__other__";if(!g.areas.has(m)){let f=u?.icon||"mdi:home-outline";g.areas.set(m,{title:d.areaName||Kt("group.other_areas",n),icon:d.areaId?f:"mdi:home-group",isUnassigned:!d.areaId,items:[]})}g.areas.get(m).items.push(d)}let c=this._activeFilter==="all"&&this._sortMode==="area";for(let d of s.values()){let u=document.createElement("div");if(u.className="floor-section",l){let h=document.createElement("div");h.className="floor-heading",h.innerHTML=`<ha-icon icon="${Fe(d.floorIcon)}"></ha-icon><span>${Fe(d.floorTitle)}</span>`,u.appendChild(h)}for(let h of d.areas.values()){let p=document.createElement("div");if(p.className="area-group",!(l&&!d.floorId&&h.isUnassigned&&d.areas.size===1)){let f=document.createElement("div");f.className="group-heading",f.innerHTML=`<ha-icon icon="${Fe(h.icon)}"></ha-icon><span>${Fe(h.title)}</span>`,p.appendChild(f)}let m=document.createElement("div");if(m.className="sensor-grid",c){let f=new Map,b=[];for(let y of h.items)y.deviceId&&y.deviceName?(f.has(y.deviceId)||f.set(y.deviceId,{name:y.deviceName,items:[]}),f.get(y.deviceId).items.push(y)):b.push(y);let _=[];for(let y of f.values())y.items.length>=2?_.push(y):b.push(...y.items);_.sort((y,v)=>y.name.localeCompare(v.name));for(let y of _)m.appendChild(this._buildDeviceSensorCard(y.name,y.items));for(let y of b)m.appendChild(this._buildTileSlot(y,!1))}else for(let f of h.items)m.appendChild(this._buildTileSlot(f,!1));p.appendChild(m),u.appendChild(p)}e.appendChild(u)}}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=ln(this._config,this._hass),n=this._collectSensors();this._renderResultsInto(e,n,t)}_render(){if(!this.shadowRoot)return;this._cardHelpers||as().then(b=>{b&&!this._cardHelpers&&(this._cardHelpers=b,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))});let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),n=!!(t&&this.shadowRoot.activeElement===t),r=t?.selectionStart??null,a=t?.selectionEnd??null,o=ln(this._config,this._hass),s=this._collectSensors(),l=new Map;for(let b of s)l.set(b.category,(l.get(b.category)||0)+1);let c=is.filter(b=>b==="all"||(l.get(b)||0)>0);this._hass?.states&&!c.includes(this._activeFilter)&&(this._activeFilter="all");let d=this._config.show_filters!==!1?`
          <div class="toolbar">
            <div class="filter-strip">
              ${c.map(b=>{let _=b==="all"?s.length:l.get(b)||0;return`
                    <button type="button" class="filter-chip ${this._activeFilter===b?"active":""}" data-filter="${b}">
                      <span>${Fe(Kt(`filter.${b}`,o))}</span>
                      <span class="chip-count">${_}</span>
                    </button>
                  `}).join("")}
            </div>
            <div class="toolbar-actions">
              <button type="button" class="sort-btn" id="toggle-sort">
                <ha-icon icon="${this._sortMode==="value"?"mdi:sort-numeric-descending":"mdi:floor-plan"}"></ha-icon>
                <span>${Fe(Kt(this._sortMode==="value"?"sort.by_value":"sort.by_area",o))}</span>
              </button>
              <button
                type="button"
                class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                id="toggle-search"
                aria-label="${Fe(Kt("search.toggle",o))}"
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
                    value="${Fe(this._searchQuery)}"
                    placeholder="${Fe(Kt("search.placeholder",o))}"
                  />
                  <button type="button" class="search-clear" id="clear-search" aria-label="${Fe(Kt("search.clear",o))}">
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
    `;let u=this.shadowRoot.querySelector(".results-container");u&&this._renderResultsInto(u,s,o),this._stripOverflowCleanup&&(this._stripOverflowCleanup(),this._stripOverflowCleanup=null);let h=this.shadowRoot.querySelector(".filter-strip");h&&(e>0&&(h.scrollLeft=e),this._stripOverflowCleanup=Pt(h),e>0&&window.requestAnimationFrame(()=>{h.scrollLeft=e})),this.shadowRoot.querySelectorAll(".filter-chip").forEach(b=>{b.addEventListener("click",()=>{let _=b.getAttribute("data-filter")||"all";this._activeFilter=_,this._writeStorage(ns,_),this._lastLayoutSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-sort");p&&p.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"value":"area",this._writeStorage(rs,this._sortMode),this._lastLayoutSignature="",this._render()});let g=this.shadowRoot.getElementById("toggle-search");g&&g.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastLayoutSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let m=this.shadowRoot.getElementById("search-input");if(m){if(n&&(m.focus(),r!==null&&a!==null))try{m.setSelectionRange(r,a)}catch{}m.addEventListener("input",()=>{this._searchQuery=m.value||"",this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}),m.addEventListener("keydown",b=>{b.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastLayoutSignature="",this._render())})}let f=this.shadowRoot.getElementById("clear-search");f&&f.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let b=this.shadowRoot.getElementById("search-input");b&&(b.value="",b.focus()),this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastLayoutSignature="",this._render()})}};customElements.get("mj-sensors-card")||customElements.define("mj-sensors-card",va);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-sensors-card")||window.customCards.push({type:"mj-sensors-card",name:"MJ Sensors card",description:"Native filterable sensor directory embedding HA tile cards with trend graphs, device names, and 2-4 col grid.",preview:!0});var wa={en:{"card.name":"MJ System health","card.description":"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.","editor.mode":"Display mode","editor.low_battery_threshold":"Low battery threshold (%)","editor.max_items_per_group":"Max items per group (attention mode)","editor.show_heading":"Show section heading","editor.unavailable_min_minutes":"Unavailable cooldown (minutes)","editor.ignore_vehicle_unavailable":"Ignore unavailable vehicle entities","editor.ignore_expected_unavailable":"Ignore expected unavailable sensors","heading.attention":"Needs attention","heading.updates":"Updates","heading.unavailable":"Unavailable","heading.other_area":"Other","status.all_healthy":"All systems healthy","status.all_healthy_sub":"No pending updates, low batteries, or unavailable entities.","status.no_updates":"No pending updates","status.no_updates_sub":"Everything is up to date.","status.no_unavailable":"No unavailable entities","status.no_unavailable_sub":"All monitored devices are responding.","status.unavailable":"Unavailable","status.low_battery":"Low battery","status.update_available":"Update available","status.installing":"Installing...","status.backup_error":"Backup error","status.backup_attention":"Attention needed","action.more_batteries":"+{count} more low batteries","action.more_updates":"+{count} more updates","action.more_unavailable":"+{count} more unavailable","action.view_all":"View all"},da:{"card.name":"MJ Systemstatus","card.description":"Live overblik over ventende opdateringer, lave batterier, utilg\xE6ngelige enheder og backupstatus.","editor.mode":"Visningstilstand","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.max_items_per_group":"Maks elementer pr. gruppe","editor.show_heading":"Vis sektionsoverskrift","editor.unavailable_min_minutes":"Ventetid f\xF8r utilg\xE6ngelig (minutter)","editor.ignore_vehicle_unavailable":"Ignorer utilg\xE6ngelige bil-entiteter","editor.ignore_expected_unavailable":"Ignorer forventet utilg\xE6ngelige sensorer","heading.attention":"Kr\xE6ver opm\xE6rksomhed","heading.updates":"Opdateringer","heading.unavailable":"Utilg\xE6ngelige","heading.other_area":"\xD8vrige","status.all_healthy":"Alt k\xF8rer normalt","status.all_healthy_sub":"Ingen ventende opdateringer, lave batterier eller utilg\xE6ngelige enheder.","status.no_updates":"Ingen ventende opdateringer","status.no_updates_sub":"Alt er opdateret.","status.no_unavailable":"Ingen utilg\xE6ngelige enheder","status.no_unavailable_sub":"Alle overv\xE5gede enheder svarer.","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","status.update_available":"Opdatering klar","status.installing":"Installerer...","status.backup_error":"Backup-fejl","status.backup_attention":"Kr\xE6ver opm\xE6rksomhed","action.more_batteries":"+{count} flere lave batterier","action.more_updates":"+{count} flere opdateringer","action.more_unavailable":"+{count} flere utilg\xE6ngelige","action.view_all":"Vis alle"}};function tu(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase().startsWith("da")?"da":"en"}function Ee(i,e="en",t={}){let r=(wa[e]||wa.en)[i]??wa.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function gt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ss(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function iu(i){if(!i)return;ss("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function nu(i,e){let t=[],n=new Set,r=e;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;t.push(a),r=a.parent_device_id||a.via_device_id_parent||null}return t}function ls(i,e=""){let t=String(i||"").trim();if(!t)return"";if(e){let n=e.trim().toLowerCase();if(t.toLowerCase().startsWith(n)&&t.length>n.length){let a=t.slice(n.length).replace(/^[\s\-–—·:]+/,"").trim();a.length>=2&&(t=a.charAt(0).toUpperCase()+a.slice(1))}}return t}function cs(i){if(!Array.isArray(i)||i.length===0)return"";let e=i[0],t=i[i.length-1];return(t?.name_by_user||t?.name||e?.name_by_user||e?.name||"").trim()}function ru(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=cs(n),s=a;return o&&!a.toLowerCase().includes(o.toLowerCase())&&a.toLowerCase()!==t.toLowerCase()&&(s=`${o} ${a}`),ls(s,t)||a}function au(i,e,t="",n=[]){let r=i?.states?.[e],a=String(r?.attributes?.friendly_name||e).trim(),o=cs(n),s=ls(o||a,t);return s.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||s||a}function ou(i,e=!1){if(i===null||Number.isNaN(i))return"mdi:battery-alert";if(i<=10)return e?"mdi:battery-charging-10":"mdi:battery-alert-variant-outline";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return e?`mdi:battery-charging-${t}`:t===100?"mdi:battery":`mdi:battery-${t}`}function su(i,e,t="mdi:alert-circle-outline"){let n=i?.states?.[e],r=i?.entities?.[e];if(n?.attributes?.icon)return n.attributes.icon;if(r?.icon)return r.icon;let a=e.split(".")[0],o=n?.attributes?.device_class;return a==="update"?"mdi:package-up":a==="light"?"mdi:lightbulb":a==="switch"?"mdi:toggle-switch":a==="climate"?"mdi:thermostat":a==="media_player"?"mdi:speaker":a==="camera"?"mdi:cctv":a==="cover"?"mdi:window-shutter":a==="lock"?"mdi:lock":a==="binary_sensor"?o==="motion"||o==="occupancy"?"mdi:motion-sensor":o==="door"||o==="window"?"mdi:door":o==="battery"?"mdi:battery-alert":"mdi:radiobox-marked":a==="sensor"?o==="battery"?"mdi:battery-alert":o==="temperature"?"mdi:thermometer":o==="humidity"?"mdi:water-percent":o==="power"||o==="energy"?"mdi:flash":o==="timestamp"||o==="duration"?"mdi:clock-outline":"mdi:eye-outline":t}var xa=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null,this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0}static getConfigForm(){return{schema:[{name:"mode",selector:{select:{mode:"dropdown",options:["attention","updates","unavailable"]}}},{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:1,mode:"slider"}}},{name:"max_items_per_group",selector:{number:{min:2,max:20,step:1,mode:"box"}}},{name:"unavailable_min_minutes",selector:{number:{min:0,max:120,step:1,mode:"box"}}},{name:"show_heading",selector:{boolean:{}}},{name:"ignore_vehicle_unavailable",selector:{boolean:{}}},{name:"ignore_expected_unavailable",selector:{boolean:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ee(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0}}setConfig(e){this._config={mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[],vehicle_label:"vehicle",vehicle_device_ids:[],vehicle_device_names:[],vehicle_entities:[],excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render(!0)}connectedCallback(){this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0}_syncUnavailableExpiryTimer(e){if(!e||e<=0||!this.isConnected){this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=0;return}if(this._unavailableExpiryTimer!==null&&this._unavailableExpiryTargetAt===e)return;this._unavailableExpiryTimer!==null&&(window.clearTimeout(this._unavailableExpiryTimer),this._unavailableExpiryTimer=null),this._unavailableExpiryTargetAt=e;let t=Math.min(2147483e3,Math.max(250,e-Date.now()+150));this._unavailableExpiryTimer=window.setTimeout(()=>{this._unavailableExpiryTimer=null,this._unavailableExpiryTargetAt=0,this.isConnected&&this._hass&&this._render(!1)},t)}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}getCardSize(){return 3}getGridOptions(){return{columns:"full"}}_collectHealthData(){let e=this._hass,t=this._config,n=t.mode||"attention",r=n==="attention"||n==="updates",a=n==="attention",o=n==="attention"||n==="unavailable",s=Number(t.low_battery_threshold??20),l=r&&t.show_updates!==!1,c=o&&t.show_unavailable!==!1,d=_t(t),u=Date.now(),h=c?vt(e,t):null,p=a?Tr(t):null,g=new Set(t.excluded_entities||[]),m=new Set(t.excluded_devices||[]),f=new Set(t.excluded_areas||[]),b=new Set(t.excluded_labels||[]),_=[],y=[],v=[],w=0,S=null;for(let[T,x]of Object.entries(e?.states||{})){if(g.has(T))continue;let M=x?.state,k=x?.attributes?.device_class,E=l&&T.startsWith("update.")&&M==="on",L=a&&k==="battery"&&(T.startsWith("sensor.")||T.startsWith("binary_sensor.")),$=c&&M==="unavailable",N=n==="attention"&&T.startsWith("sensor.")&&T.includes("backup")&&T.includes("manager_state")&&M==="error";if(!E&&!L&&!$&&!N)continue;let I=e.entities?.[T];if(I&&(I.hidden===!0||I.hidden_by!=null||I.disabled_by!=null))continue;let P=nu(e,I?.device_id);if(P.some(F=>F.disabled_by!=null||m.has(F.id)))continue;let D=I?.area_id||P.find(F=>F.area_id)?.area_id||null;if(D&&f.has(D)||b.size>0&&[...Array.isArray(I?.labels)?I.labels:[],...P.flatMap(J=>Array.isArray(J.labels)?J.labels:[])].some(J=>b.has(J)))continue;let R=D&&e?.areas?.[D]?.name?e.areas[D].name:"",V=D&&e?.areas?.[D]?.icon?e.areas[D].icon:"",X=ru(e,T,R,P),Q=L?au(e,T,R,P):X;if(E){let F=x?.attributes?.installed_version||"",J=x?.attributes?.latest_version||"",H=!!x?.attributes?.in_progress;_.push({entityId:T,displayName:X,areaId:D,areaName:R,installedVersion:F,latestVersion:J,inProgress:H,picture:x?.attributes?.entity_picture||""})}if(L&&!Ar(T,I,P,p))if(T.startsWith("sensor.")){let F=String(M??"").trim(),J=F!==""?Number(F):Number.NaN;!Number.isNaN(J)&&J<=s&&y.push({entityId:T,displayName:Q,areaId:D,areaName:R,level:Math.round(J),icon:ou(J,!1)})}else T.startsWith("binary_sensor.")&&M==="on"&&y.push({entityId:T,displayName:Q,areaId:D,areaName:R,level:null,icon:"mdi:battery-alert"});if($&&!wt(T,I,x,P,h)){let F=bt(x,d,u);F.isEligible?v.push({entityId:T,displayName:X,areaId:D,areaName:R,areaIcon:V,icon:su(e,T,"mdi:cloud-off-outline")}):F.expiresAtMs&&(w===0||F.expiresAtMs<w)&&(w=F.expiresAtMs)}T.startsWith("sensor.")&&T.includes("backup")&&T.includes("manager_state")&&M==="error"&&(S={entityId:T,displayName:X})}return _.sort((T,x)=>T.displayName.localeCompare(x.displayName)),y.sort((T,x)=>{let M=T.level===null?-1:T.level,k=x.level===null?-1:x.level;return M!==k?M-k:T.displayName.localeCompare(x.displayName)}),v.sort((T,x)=>T.displayName.localeCompare(x.displayName)),{updates:_,lowBatteries:y,unavailable:v,backupErrorEntity:S,soonestUnavailableExpiryMs:w}}_openMoreInfo(e){e&&(ss("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=tu(this._config,this._hass),n=this._config.mode||"attention",r=Math.max(2,Number(this._config.max_items_per_group??6)),a=this._config.show_heading!==!1,{updates:o,lowBatteries:s,unavailable:l,backupErrorEntity:c,soonestUnavailableExpiryMs:d}=this._collectHealthData();this._syncUnavailableExpiryTimer(d);let u=[t,n,r,a?1:0,o.map(y=>`${y.entityId}:${y.latestVersion}:${y.inProgress?1:0}`).join(","),s.map(y=>`${y.entityId}:${y.level}`).join(","),l.map(y=>y.entityId).join(","),c?c.entityId:""].join("|");if(!e&&u===this._lastSignature)return;this._lastSignature=u;let h=({entityId:y="",navPath:v="",title:w,subtitle:S,icon:T,tone:x="neutral",showAlertDot:M=!1,fullWidth:k=!1})=>`
      <ha-card
        class="health-tile tone-${x} ${k?"full-span":""}"
        tabindex="0"
        role="button"
        ${y?`data-entity-id="${gt(y)}"`:""}
        ${v?`data-nav-path="${gt(v)}"`:""}
        aria-label="${gt(w)}"
      >
        <div class="tile-icon">
          <ha-icon icon="${gt(T)}"></ha-icon>
          ${M?'<span class="alert-badge"><ha-icon icon="mdi:exclamation"></ha-icon></span>':""}
        </div>
        <div class="tile-body">
          <div class="tile-title">${gt(w)}</div>
          ${S?`<div class="tile-subtitle">${gt(S)}</div>`:""}
        </div>
        ${v?'<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>':""}
      </ha-card>
    `,p=(y,v)=>`
      <ha-card class="healthy-card">
        <div class="tile-icon tone-green-icon">
          <ha-icon icon="mdi:shield-check-outline"></ha-icon>
        </div>
        <div class="tile-body">
          <div class="tile-title">${gt(y)}</div>
          <div class="tile-subtitle">${gt(v)}</div>
        </div>
      </ha-card>
    `,g="",m="mdi:alert-circle-outline",f=0,b="";if(n==="updates")g=Ee("heading.updates",t),m="mdi:update",f=o.length,o.length===0?b=p(Ee("status.no_updates",t),Ee("status.no_updates_sub",t)):b=`
          <div class="health-grid single-col-mobile">
            ${o.map(y=>{let v=y.inProgress?Ee("status.installing",t):y.installedVersion&&y.latestVersion?`${y.installedVersion} -> ${y.latestVersion}`:Ee("status.update_available",t);return h({entityId:y.entityId,title:y.displayName,subtitle:v,icon:"mdi:update",tone:"blue"})}).join("")}
          </div>
        `;else if(n==="unavailable")if(g=Ee("heading.unavailable",t),m="mdi:cloud-off-outline",f=l.length,l.length===0)b=p(Ee("status.no_unavailable",t),Ee("status.no_unavailable_sub",t));else{let y=new Map,v=[];for(let T of l)T.areaId&&T.areaName?(y.has(T.areaId)||y.set(T.areaId,{areaName:T.areaName,areaIcon:T.areaIcon||"mdi:home-outline",items:[]}),y.get(T.areaId).items.push(T)):v.push(T);let w=Array.from(y.values()).sort((T,x)=>T.areaName.localeCompare(x.areaName)),S=[];for(let T of w)S.push(`
            <div class="area-group">
              <div class="area-subheading">
                <ha-icon icon="${gt(T.areaIcon)}"></ha-icon>
                <span>${gt(T.areaName)}</span>
              </div>
              <div class="health-grid">
                ${T.items.map(x=>h({entityId:x.entityId,title:x.displayName,subtitle:Ee("status.unavailable",t),icon:x.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `);v.length>0&&S.push(`
            <div class="area-group">
              ${w.length>0?`
                    <div class="area-subheading">
                      <ha-icon icon="mdi:dots-horizontal-circle-outline"></ha-icon>
                      <span>${gt(Ee("heading.other_area",t))}</span>
                    </div>
                  `:""}
              <div class="health-grid">
                ${v.map(T=>h({entityId:T.entityId,title:T.displayName,subtitle:Ee("status.unavailable",t),icon:T.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `),b=S.join("")}else{let y=o.length+s.length+l.length+(c?1:0);if(g=Ee("heading.attention",t),m="mdi:alert-circle-outline",f=y,y===0)b=p(Ee("status.all_healthy",t),Ee("status.all_healthy_sub",t));else{let v=[];c&&v.push(h({navPath:"/config/backup",title:Ee("status.backup_error",t),subtitle:Ee("status.backup_attention",t),icon:"mdi:cloud-alert-outline",tone:"red",fullWidth:!0}));let w=o.slice(0,r);for(let x of w){let M=x.inProgress?Ee("status.installing",t):x.installedVersion&&x.latestVersion?`${x.installedVersion} -> ${x.latestVersion}`:Ee("status.update_available",t);v.push(h({entityId:x.entityId,title:x.displayName,subtitle:M,icon:"mdi:update",tone:"blue",fullWidth:!0}))}o.length>r&&v.push(h({navPath:"system_updates",title:Ee("action.more_updates",t,{count:o.length-r}),subtitle:Ee("action.view_all",t),icon:"mdi:update",tone:"blue"}));let S=s.slice(0,r);for(let x of S){let M=x.level!==null?`${x.level}%`:Ee("status.low_battery",t),k=x.areaName?`${M} \xB7 ${x.areaName}`:M;v.push(h({entityId:x.entityId,title:x.displayName,subtitle:k,icon:x.icon,tone:"red"}))}s.length>r&&v.push(h({navPath:"system_batteries",title:Ee("action.more_batteries",t,{count:s.length-r}),subtitle:Ee("action.view_all",t),icon:"mdi:battery-alert",tone:"red"}));let T=l.slice(0,r);for(let x of T){let M=x.areaName?`${Ee("status.unavailable",t)} \xB7 ${x.areaName}`:Ee("status.unavailable",t);v.push(h({entityId:x.entityId,title:x.displayName,subtitle:M,icon:x.icon,tone:"orange",showAlertDot:!0}))}l.length>r&&v.push(h({navPath:"system_unavailable",title:Ee("action.more_unavailable",t,{count:l.length-r}),subtitle:Ee("action.view_all",t),icon:"mdi:cloud-off-outline",tone:"orange"})),b=`<div class="health-grid">${v.join("")}</div>`}}let _=a&&(n!=="attention"||f>0)?`
          <div class="section-heading">
            <ha-icon icon="${gt(m)}"></ha-icon>
            <span>${gt(g)}</span>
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
    `,this.shadowRoot.querySelectorAll("ha-card.health-tile").forEach(y=>{let v=y.getAttribute("data-entity-id"),w=y.getAttribute("data-nav-path"),S=()=>{w?iu(w):v&&this._openMoreInfo(v)};y.addEventListener("click",S),y.addEventListener("keydown",T=>{(T.key==="Enter"||T.key===" ")&&(T.preventDefault(),S())})})}};customElements.get("mj-system-health-card")||customElements.define("mj-system-health-card",xa);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-system-health-card")||window.customCards.push({type:"mj-system-health-card",name:"MJ System health",description:"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health."});var Sa={en:{"card.name":"MJ Vehicle card","card.description":"Native-look vehicle card with battery bar, status badges, and quick controls.","status.home":"Home","status.away":"Away","status.charging":"Charging","status.plugged_in":"Plugged in","status.unplugged":"Unplugged","status.locked":"Locked","status.unlocked":"Unlocked","status.limit":"Limit {percent}%","status.target_range":"Target {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inside","status.outside":"{temp} outside","status.all_closed":"All closed","status.open_count":"{count} open","status.eta":"ETA {time}","status.eta_distance":"ETA {time} \xB7 {distance}","action.lock":"Lock","action.unlock":"Unlock","action.climate":"Climate","action.preheat":"Preheat","action.preheating":"Preheating","action.charge":"Charge","action.stop_charge":"Stop","action.trunk":"Trunk","action.wake":"Wake","toast.preheat_sent":"Preheat sent to {name}","toast.preheat_already_active":"{name} is already preheating","toast.charge_sent":"Charge command sent to {name}","toast.wake_sent":"Wake sent to {name}","toast.action_failed":"Could not run action for {name}","confirm.unlock":"Unlock {name}?","confirm.preheat":"Start preheating {name}?","confirm.trunk_open":"Open trunk on {name}?","confirm.trunk_close":"Close trunk on {name}?","default.vehicle_name":"Vehicle","unit.hour_short":"h","unit.minute_short":"m","editor.name":"Vehicle name","editor.battery_entity":"Battery sensor","editor.range_entity":"Range sensor","editor.lock_entity":"Lock entity","editor.climate_entity":"Climate entity","editor.navigation_path":"Navigation path (optional)"},da:{"card.name":"MJ Bilkort","card.description":"Bilkort i native stil med batteribj\xE6lke, statusm\xE6rker og hurtigknapper.","status.home":"Hjemme","status.away":"Ude","status.charging":"Lader","status.plugged_in":"Tilsluttet","status.unplugged":"Frakoblet","status.locked":"L\xE5st","status.unlocked":"Ul\xE5st","status.limit":"Gr\xE6nse {percent}%","status.target_range":"M\xE5l {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inde","status.outside":"{temp} ude","status.all_closed":"Alt lukket","status.open_count":"{count} \xE5bne","status.eta":"Ankomst {time}","status.eta_distance":"Ankomst {time} \xB7 {distance}","action.lock":"L\xE5s","action.unlock":"L\xE5s op","action.climate":"Klima","action.preheat":"Forvarm","action.preheating":"Forvarmer","action.charge":"Lad","action.stop_charge":"Stop","action.trunk":"Bagagerum","action.wake":"V\xE6k","toast.preheat_sent":"Forvarmning sendt til {name}","toast.preheat_already_active":"{name} forvarmer allerede","toast.charge_sent":"Opladning sendt til {name}","toast.wake_sent":"V\xE6k-kommando sendt til {name}","toast.action_failed":"Kunne ikke udf\xF8re handling for {name}","confirm.unlock":"L\xE5s {name} op?","confirm.preheat":"Start forvarmning af {name}?","confirm.trunk_open":"\xC5bn bagagerum p\xE5 {name}?","confirm.trunk_close":"Luk bagagerum p\xE5 {name}?","default.vehicle_name":"Bil","unit.hour_short":"t","unit.minute_short":"min","editor.name":"Bilnavn","editor.battery_entity":"Batterisensor","editor.range_entity":"R\xE6kkeviddesensor","editor.lock_entity":"L\xE5s-entitet","editor.climate_entity":"Klima-entitet","editor.navigation_path":"Navigationssti (valgfrit)"}};function lu(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function ue(i,e="en",t={}){let r=(Sa[e]||Sa.en)[i]??Sa.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function Oe(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Xn(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function li(i,e,t=4e3){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function ds(i,e){e&&(Xn("light"),i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}function cu(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Gt(i,e){if(!e||!i?.states?.[e])return null;let t=i.states[e].state;if(t==="unknown"||t==="unavailable"||t===""||t===null)return null;let n=Number(t);return Number.isNaN(n)?null:n}function du(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let n=Date.now()-t;return n>=0&&n<e*60*1e3}function uu(i,e="en"){let t=Math.round(i);if(t<=0)return"";let n=ue("unit.hour_short",e),r=ue("unit.minute_short",e),a=Math.floor(t/60),o=t%60;return a>0&&o>0?`${a}${n} ${o}${r}`:a>0?`${a}${n}`:`${o}${r}`}var ka=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._localPreheatUntilMs=0,this._preheatExpiryTimerId=null,this._holdTimerId=null,this._lastRenderSignature=""}connectedCallback(){this._hass&&this._config&&this._evaluateAndRender(!1)}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._preheatExpiryTimerId!==null&&(window.clearTimeout(this._preheatExpiryTimerId),this._preheatExpiryTimerId=null)}static getConfigForm(){return{schema:[{name:"name",selector:{text:{}}},{name:"battery_entity",selector:{entity:{domain:"sensor"}}},{name:"range_entity",selector:{entity:{domain:"sensor"}}},{name:"lock_entity",selector:{entity:{domain:"lock"}}},{name:"climate_entity",selector:{entity:{domain:"climate"}}},{name:"navigation_path",selector:{text:{}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ue(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{name:"Vehicle",icon:"mdi:car-electric"}}setConfig(e){this._config={name:"",icon:"mdi:car-electric",navigation_path:"",preheat_cooldown_minutes:15,...e||{}},this._lastRenderSignature="",this._evaluateAndRender(!0)}set hass(e){this._hass=e,!(!this._config||!this.isConnected)&&this._evaluateAndRender(!1)}_evaluateAndRender(e=!1){let t=this._collectSnapshot(),n=this._computeSignature(t);!e&&n===this._lastRenderSignature||(this._lastRenderSignature=n,this._render(t))}getCardSize(){return 3}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,n=lu(t,e),r=t.name||ue("default.vehicle_name",n),a=Number(t.preheat_cooldown_minutes??15),o=Gt(e,t.battery_entity),s=o!==null?Math.max(0,Math.min(100,Math.round(o))):null,l=Gt(e,t.range_entity),c=e?.states?.[t.range_entity]?.attributes?.unit_of_measurement||"km",d=l!==null?`${Math.round(l)} ${c}`:"",u=Gt(e,t.charge_limit_entity),h=u!==null?Math.max(0,Math.min(100,Math.round(u))):null,p=Gt(e,t.charge_limit_min_entity),g=p!==null?Math.max(0,Math.min(100,Math.round(p))):null,m=t.charging_entity?e?.states?.[t.charging_entity]?.state:null,f=m==="on"||String(m||"").toLowerCase()==="charging",b=t.plug_entity?e?.states?.[t.plug_entity]?.state:null,_=f||b==="on"||String(b||"").toLowerCase()==="plugged"||String(b||"").toLowerCase()==="connected",y=Gt(e,t.charge_power_entity),v=e?.states?.[t.charge_power_entity]?.attributes?.unit_of_measurement||"kW",w=Gt(e,t.charge_time_entity),S=t.location_entity?e?.states?.[t.location_entity]?.state:null,T="";S&&S!=="unknown"&&S!=="unavailable"&&(S==="home"?T=ue("status.home",n):S==="not_home"?T=ue("status.away",n):T=S);let x=t.lock_entity?e?.states?.[t.lock_entity]?.state:null,M=x==="unlocked",k=x==="locked",E=t.climate_entity?e?.states?.[t.climate_entity]?.state:null,L=!!(E&&!["off","unavailable","unknown"].includes(E)),$=!!(t.hvac_entity&&e?.states?.[t.hvac_entity]?.state==="on"),N=t.preheat_button_entity?e?.states?.[t.preheat_button_entity]?.state:null,I=$||Date.now()<this._localPreheatUntilMs||du(N,a),P=Gt(e,t.inside_temp_entity),D=e?.states?.[t.inside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",R=P!==null?`${Number(P.toFixed(1))} ${D}`:"",V=Gt(e,t.outside_temp_entity),X=e?.states?.[t.outside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",Q=V!==null?`${Number(V.toFixed(1))} ${X}`:"",F=Gt(e,t.mileage_entity),J=e?.states?.[t.mileage_entity]?.attributes?.unit_of_measurement||"km",H=F!==null?`${Math.round(F).toLocaleString(n==="da"?"da-DK":"en-US")} ${J}`:"",q=[];if(t.show_details){R&&q.push({icon:"mdi:thermometer",text:ue("status.inside",n,{temp:R}),tone:"neutral",entityId:t.inside_temp_entity}),Q&&q.push({icon:"mdi:weather-partly-cloudy",text:ue("status.outside",n,{temp:Q}),tone:"neutral",entityId:t.outside_temp_entity}),H&&q.push({icon:"mdi:counter",text:H,tone:"neutral",entityId:t.mileage_entity});let C=Array.isArray(t.doors_windows_entities)?t.doors_windows_entities.filter(j=>!!e?.states?.[j]):[];if(C.length>0){let j=C.filter(te=>e.states[te]?.state==="on");q.push({icon:j.length>0?"mdi:car-door-lock-open":"mdi:car-door-lock",text:j.length>0?ue("status.open_count",n,{count:j.length}):ue("status.all_closed",n),tone:j.length>0?"red":"green",entityId:j[0]||C[0]})}}let G=t.charge_switch_entity?e?.states?.[t.charge_switch_entity]?.state:null,ne=t.trunk_entity?e?.states?.[t.trunk_entity]?.state:null,ge=ne==="open"||ne==="opening",xe="var(--primary-color, #03a9f4)",fe="rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";f?(xe="var(--success-color, #4caf50)",fe="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"):s!==null&&(s<=20?(xe="var(--error-color, #f44336)",fe="rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"):s<=45?(xe="var(--warning-color, #ff9800)",fe="rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"):(xe="var(--success-color, #4caf50)",fe="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"));let ke=[];if(t.lock_entity&&e?.states?.[t.lock_entity]&&ke.push({id:"lock",entityId:t.lock_entity,label:ue(M?"action.lock":"action.unlock",n),icon:M?"mdi:lock-open-variant-outline":"mdi:lock-outline",active:M,tone:M?"orange":"neutral",run:()=>{if(!M){zt(this,{action:"perform-action",perform_action:"lock.unlock",target:{entity_id:t.lock_entity},confirmation:{text:ue("confirm.unlock",n,{name:r})}});return}Promise.resolve(this._hass?.callService("lock","lock",{entity_id:t.lock_entity})).catch(()=>{li(this,ue("toast.action_failed",n,{name:r}),3500)})}}),t.climate_entity&&e?.states?.[t.climate_entity]?ke.push({id:"climate",entityId:t.climate_entity,label:ue("action.climate",n),icon:L?"mdi:fan":"mdi:air-conditioner",active:L,tone:"blue",run:()=>{if(!L){zt(this,{action:"perform-action",perform_action:"climate.turn_on",target:{entity_id:t.climate_entity},confirmation:{text:ue("confirm.preheat",n,{name:r})}});return}Promise.resolve(this._hass?.callService("climate","turn_off",{entity_id:t.climate_entity})).catch(()=>{li(this,ue("toast.action_failed",n,{name:r}),3500)})}}):t.preheat_button_entity&&e?.states?.[t.preheat_button_entity]&&ke.push({id:"preheat",entityId:t.hvac_entity||t.preheat_button_entity,label:ue(I?"action.preheating":"action.preheat",n),icon:I?"mdi:fan":"mdi:air-conditioner",active:I,tone:"blue",run:()=>{if(I){li(this,ue("toast.preheat_already_active",n,{name:r}),3e3);return}zt(this,{action:"perform-action",perform_action:"button.press",target:{entity_id:t.preheat_button_entity},confirmation:{text:ue("confirm.preheat",n,{name:r})}})}}),t.charge_switch_entity&&e?.states?.[t.charge_switch_entity]){let C=G==="on"||f;ke.push({id:"charge",entityId:t.charge_switch_entity,label:ue(C?"action.stop_charge":"action.charge",n),icon:C?"mdi:ev-station":"mdi:lightning-bolt-outline",active:C,tone:"green",run:()=>{Promise.resolve(this._hass?.callService("switch",C?"turn_off":"turn_on",{entity_id:t.charge_switch_entity})).catch(()=>{li(this,ue("toast.action_failed",n,{name:r}),3500)})}})}else t.charge_button_entity&&e?.states?.[t.charge_button_entity]&&ke.push({id:"charge_btn",entityId:t.charging_entity||t.charge_button_entity,label:ue("action.charge",n),icon:"mdi:lightning-bolt-outline",active:f,tone:"green",run:()=>{Promise.resolve(this._hass?.callService("button","press",{entity_id:t.charge_button_entity})).then(()=>{li(this,ue("toast.charge_sent",n,{name:r}),3500)}).catch(()=>{li(this,ue("toast.action_failed",n,{name:r}),3500)})}});ke.length<4&&t.trunk_entity&&e?.states?.[t.trunk_entity]?ke.push({id:"trunk",entityId:t.trunk_entity,label:ue("action.trunk",n),icon:"mdi:car-back",active:ge,tone:"primary",run:()=>{zt(this,{action:"perform-action",perform_action:ge?"cover.close_cover":"cover.open_cover",target:{entity_id:t.trunk_entity},confirmation:{text:ue(ge?"confirm.trunk_close":"confirm.trunk_open",n,{name:r})}})}}):ke.length<4&&t.wake_button_entity&&e?.states?.[t.wake_button_entity]&&ke.push({id:"wake",entityId:t.wake_button_entity,label:ue("action.wake",n),icon:"mdi:power-standby",active:!1,tone:"primary",run:()=>{Promise.resolve(this._hass?.callService("button","press",{entity_id:t.wake_button_entity})).then(()=>{li(this,ue("toast.wake_sent",n,{name:r}),3e3)}).catch(()=>{li(this,ue("toast.action_failed",n,{name:r}),3500)})}});let Te=[];if(T&&Te.push(T),f){let C=y!==null&&y>0?` ${Number(y.toFixed(1))} ${v}`:"";Te.push(`${ue("status.charging",n)}${C}`)}else _?Te.push(ue("status.plugged_in",n)):t.plug_entity&&Te.push(ue("status.unplugged",n));let B="",pe=null;f&&w!==null&&w>0?(B=uu(w,n),pe=t.charge_time_entity):g!==null&&h!==null?(B=ue("status.target_range",n,{min:g,max:h}),pe=t.charge_limit_entity):h!==null?(B=ue("status.limit",n,{percent:h}),pe=t.charge_limit_entity):g!==null&&(B=ue("status.min_limit",n,{percent:g}),pe=t.charge_limit_min_entity);let ve="";if(t.location_entity&&e?.states?.[t.location_entity]&&e.states[t.location_entity].state!=="home"&&t.time_to_arrival_entity&&e?.states?.[t.time_to_arrival_entity]){let C=e.states[t.time_to_arrival_entity].state;if(C&&!["unknown","unavailable","none",""].includes(String(C).toLowerCase())){let j=new Date(C),te=j.getTime(),he=Date.now();if(!Number.isNaN(te)&&te>he&&te-he<=6*60*60*1e3){let ee=`${String(j.getHours()).padStart(2,"0")}:${String(j.getMinutes()).padStart(2,"0")}`,le="";if(t.distance_to_arrival_entity&&e?.states?.[t.distance_to_arrival_entity]){let W=Number(e.states[t.distance_to_arrival_entity].state),Z=e.states[t.distance_to_arrival_entity].attributes?.unit_of_measurement||"km";!Number.isNaN(W)&&W>0&&(le=`${Math.round(W)} ${Z}`)}ve=le?ue("status.eta_distance",n,{time:ee,distance:le}):ue("status.eta",n,{time:ee})}}}return{language:n,name:r,icon:t.icon||"mdi:car-electric",navigationPath:t.navigation_path||"",subtitle:Te.join(" \xB7 "),subtitleEntity:t.location_entity||t.plug_entity||null,etaText:ve,etaEntity:t.time_to_arrival_entity||null,clampedBattery:s,batteryEntity:t.battery_entity||null,rangeText:d,rangeEntity:t.range_entity||null,chargeLimit:h,chargeLimitMin:g,rightMetricText:B,rightMetricEntity:pe,isCharging:f,chargingEntity:t.charging_entity||t.charge_power_entity||null,isLocked:k,isUnlocked:M,lockEntity:t.lock_entity||null,batteryColor:xe,batteryAccentBg:fe,detailChips:q,actions:ke.slice(0,4)}}_computeSignature(e=null){let t=e||this._collectSnapshot(),n=t.actions.map(a=>`${a.id}:${a.label}:${a.active?1:0}`).join(","),r=t.detailChips.map(a=>`${a.text}:${a.tone}`).join(",");return`${t.language}|${t.name}|${t.subtitle}|${t.etaText}|${t.clampedBattery}|${t.rangeText}|${t.chargeLimitMin}|${t.chargeLimit}|${t.rightMetricText}|${t.isLocked}|${t.isUnlocked}|${r}|${n}`}_render(e=null){if(!this.shadowRoot)return;this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null);let t=e||this._collectSnapshot(),n=!t.navigationPath,r="";t.etaText?r=`<button type="button" class="status-pill indigo" data-more-info="${Oe(t.etaEntity||"")}"><ha-icon icon="mdi:navigation-variant"></ha-icon>${Oe(t.etaText)}</button>`:t.isCharging?r=`<button type="button" class="status-pill green" data-more-info="${Oe(t.chargingEntity||"")}"><ha-icon icon="mdi:lightning-bolt"></ha-icon>${Oe(ue("status.charging",t.language))}</button>`:t.isUnlocked?r=`<button type="button" class="status-pill orange" data-more-info="${Oe(t.lockEntity||"")}"><ha-icon icon="mdi:lock-open-variant"></ha-icon>${Oe(ue("status.unlocked",t.language))}</button>`:t.isLocked&&(r=`<button type="button" class="status-pill neutral" data-more-info="${Oe(t.lockEntity||"")}"><ha-icon icon="mdi:lock"></ha-icon>${Oe(ue("status.locked",t.language))}</button>`);let a=t.navigationPath?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"",o=t.clampedBattery!==null||t.rangeText?`
          <div class="battery-block ${t.navigationPath?"clickable":""}">
            <div class="battery-metrics">
              <div class="battery-primary">
                ${t.clampedBattery!==null?`<span class="battery-pct ${n&&t.batteryEntity?"tappable-metric":""}" ${n&&t.batteryEntity?`data-more-info="${Oe(t.batteryEntity)}"`:""}>${t.clampedBattery}%</span>`:""}
                ${t.rangeText?`<span class="battery-range ${n&&t.rangeEntity?"tappable-metric":""}" ${n&&t.rangeEntity?`data-more-info="${Oe(t.rangeEntity)}"`:""}>${Oe(t.rangeText)}</span>`:""}
              </div>
              ${t.rightMetricText?`<span class="battery-meta ${n&&t.rightMetricEntity?"tappable-metric":""}" ${n&&t.rightMetricEntity?`data-more-info="${Oe(t.rightMetricEntity)}"`:""}>${Oe(t.rightMetricText)}</span>`:""}
            </div>
            ${t.clampedBattery!==null?`
                  <div class="battery-track ${n&&t.batteryEntity?"tappable-metric":""}" ${n&&t.batteryEntity?`data-more-info="${Oe(t.batteryEntity)}"`:""}>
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
                    data-more-info="${Oe(c.entityId||"")}"
                  >
                    <ha-icon icon="${Oe(c.icon)}"></ha-icon>
                    <span>${Oe(c.text)}</span>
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
                    <ha-icon icon="${Oe(c.icon)}"></ha-icon>
                    <span>${Oe(c.label)}</span>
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
              <ha-icon icon="${Oe(t.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${Oe(t.name)}</span>
              ${t.subtitle?`<span class="vehicle-subtitle ${n&&t.subtitleEntity?"tappable-metric":""}" ${n&&t.subtitleEntity?`data-more-info="${Oe(t.subtitleEntity)}"`:""}>${Oe(t.subtitle)}</span>`:""}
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
    `,this.shadowRoot.querySelectorAll("[data-more-info]").forEach(c=>{let d=c.getAttribute("data-more-info");d&&c.addEventListener("click",u=>{u.stopPropagation(),ds(this,d)})}),t.navigationPath){let c=this.shadowRoot.getElementById("vehicle-header"),d=this.shadowRoot.querySelector(".battery-block"),u=()=>{Xn("light"),cu(t.navigationPath)};c&&(c.addEventListener("click",u),c.addEventListener("keydown",h=>{h.target?.closest?.("button")||(h.key==="Enter"||h.key===" ")&&(h.preventDefault(),u())})),d&&d.addEventListener("click",u)}this.shadowRoot.querySelectorAll(".action-btn").forEach(c=>{let d=Number(c.getAttribute("data-action-index")),u=t.actions[d];if(!u)return;let h=!1,p=0,g=0,m=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};c.addEventListener("pointerdown",f=>{f.button!==0||!u.entityId||(h=!1,p=f.clientX,g=f.clientY,m(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,h=!0,Xn("medium"),ds(this,u.entityId)},520))}),c.addEventListener("pointermove",f=>{this._holdTimerId!==null&&(Math.abs(f.clientX-p)>10||Math.abs(f.clientY-g)>10)&&m()}),c.addEventListener("pointerup",m),c.addEventListener("pointercancel",m),c.addEventListener("pointerleave",m),c.addEventListener("contextmenu",f=>f.preventDefault()),c.addEventListener("click",f=>{if(f.stopPropagation(),h){h=!1;return}typeof u.run=="function"&&(Xn("light"),u.run())})})}};customElements.get("mj-vehicle-card")||customElements.define("mj-vehicle-card",ka);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-vehicle-card")||window.customCards.push({type:"mj-vehicle-card",name:"MJ Vehicle card",description:"Native-look vehicle card with battery bar, status badges, clickable more-info, and quick controls.",preview:!0});var Jn={en:{"card.name":"MJ Weather","card.description":"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.","editor.entity":"Weather entity (optional, auto-discovered)","editor.mode":"Display mode","weather.empty":"No weather entity found.","weather.feels_like":"Feels like {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Now","weather.today":"Today","weather.hourly":"Hourly forecast","weather.daily":"7-day forecast","weather.loading_forecast":"Loading forecast...","weather.no_forecast":"Forecast unavailable","weather.details":"Conditions","weather.wind":"Wind","weather.gust":"Gusts {value}","weather.humidity":"Humidity","weather.dew_point":"Dew point {value}","weather.pressure":"Pressure","weather.clouds":"Cloud cover","weather.uv":"UV index","weather.visibility":"Visibility","weather.precipitation":"Precipitation","weather.feels_like_label":"Feels like","weather.measured_outside":"Measured outside","weather.alert_title":"Weather alert","weather.my_location":"My location","weather.alert_level_yellow":"Yellow warning","weather.alert_level_orange":"Orange warning","weather.alert_level_red":"Red warning","weather.alert_impacts":"Possible impacts","weather.alert_instruction":"Recommended action","weather.alert_details":"Sensor details","weather.alert_until":"Until {time}","weather.tomorrow":"Tomorrow","scale.uv_low":"Low","scale.uv_moderate":"Moderate","scale.uv_high":"High","scale.uv_very_high":"Very high","scale.uv_extreme":"Extreme","scale.pressure_low":"Low","scale.pressure_normal":"Normal","scale.pressure_high":"High","scale.clouds_clear":"Clear","scale.clouds_few":"Mostly clear","scale.clouds_partly":"Partly cloudy","scale.clouds_overcast":"Overcast","scale.wind_calm":"Calm","scale.wind_light":"Light breeze","scale.wind_gentle":"Gentle breeze","scale.wind_moderate":"Moderate wind","scale.wind_fresh":"Fresh wind","scale.wind_strong":"Strong wind","scale.wind_gale":"Gale","scale.rain_chance":"{percent}% chance","sun.title":"Sun","sun.daylight":"Daylight","sun.elevation":"Elevation","sun.azimuth":"Azimuth","sun.dawn":"Dawn","sun.sunrise":"Sunrise","sun.noon":"Solar noon","sun.sunset":"Sunset","sun.dusk":"Dusk","sun.until_sunset":"Sunset in {duration}","sun.until_sunrise":"Sunrise in {duration}","sun.above_horizon":"Above horizon","sun.below_horizon":"Below horizon","sun.midnight_sun":"Midnight sun","sun.polar_night":"Polar night","moon.title":"Moon","moon.illumination":"{percent}% lit","moon.age":"Day {days} of 29.5","moon.next_full":"Next full moon","moon.next_new":"Next new moon","moon.in_days":"in {days} d","moon.tomorrow":"tomorrow","moon.today":"today","moon.phase.new_moon":"New moon","moon.phase.waxing_crescent":"Waxing crescent","moon.phase.first_quarter":"First quarter","moon.phase.waxing_gibbous":"Waxing gibbous","moon.phase.full_moon":"Full moon","moon.phase.waning_gibbous":"Waning gibbous","moon.phase.last_quarter":"Last quarter","moon.phase.waning_crescent":"Waning crescent","cond.clear-night":"Clear night","cond.cloudy":"Cloudy","cond.exceptional":"Exceptional","cond.fog":"Fog","cond.hail":"Hail","cond.lightning":"Lightning","cond.lightning-rainy":"Thunderstorm","cond.partlycloudy":"Partly cloudy","cond.pouring":"Heavy rain","cond.rainy":"Rainy","cond.snowy":"Snowy","cond.snowy-rainy":"Sleet","cond.sunny":"Sunny","cond.windy":"Windy","cond.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Vejr","card.description":"Vejroversigt i native stil med timekurve, 7-dages temperatur-bars, solbue og pr\xE6cise m\xE5nefaser.","editor.entity":"Vejrentitet (valgfri, findes automatisk)","editor.mode":"Visningstilstand","weather.empty":"Ingen vejrentitet fundet.","weather.feels_like":"F\xF8les som {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Nu","weather.today":"I dag","weather.hourly":"Time for time","weather.daily":"7-dages prognose","weather.loading_forecast":"Henter prognose...","weather.no_forecast":"Prognose ikke tilg\xE6ngelig","weather.details":"Vejrforhold","weather.wind":"Vind","weather.gust":"Vindst\xF8d {value}","weather.humidity":"Luftfugtighed","weather.dew_point":"Dugpunkt {value}","weather.pressure":"Lufttryk","weather.clouds":"Skyd\xE6kke","weather.uv":"UV-indeks","weather.visibility":"Sigtbarhed","weather.precipitation":"Nedb\xF8r","weather.feels_like_label":"F\xF8les som","weather.measured_outside":"M\xE5lt udend\xF8rs","weather.alert_title":"Vejrvarsel","weather.my_location":"Min position","weather.alert_level_yellow":"Gult varsel","weather.alert_level_orange":"Orange varsel","weather.alert_level_red":"R\xF8dt varsel","weather.alert_impacts":"Mulige konsekvenser","weather.alert_instruction":"Anbefalet handling","weather.alert_details":"Sensordetaljer","weather.alert_until":"Indtil {time}","weather.tomorrow":"I morgen","scale.uv_low":"Lav","scale.uv_moderate":"Moderat","scale.uv_high":"H\xF8j","scale.uv_very_high":"Meget h\xF8j","scale.uv_extreme":"Ekstrem","scale.pressure_low":"Lavt","scale.pressure_normal":"Normalt","scale.pressure_high":"H\xF8jt","scale.clouds_clear":"Klart","scale.clouds_few":"Let skyet","scale.clouds_partly":"Delvist skyet","scale.clouds_overcast":"Overskyet","scale.wind_calm":"Stille","scale.wind_light":"Svag vind","scale.wind_gentle":"Let vind","scale.wind_moderate":"J\xE6vn vind","scale.wind_fresh":"Frisk vind","scale.wind_strong":"H\xE5rd vind","scale.wind_gale":"Kuling","scale.rain_chance":"{percent}% risiko","sun.title":"Sol","sun.daylight":"Dagslys","sun.elevation":"Solh\xF8jde","sun.azimuth":"Retning","sun.dawn":"Daggry","sun.sunrise":"Solopgang","sun.noon":"Middag","sun.sunset":"Solnedgang","sun.dusk":"Skumring","sun.until_sunset":"Solnedgang om {duration}","sun.until_sunrise":"Solopgang om {duration}","sun.above_horizon":"Over horisonten","sun.below_horizon":"Under horisonten","sun.midnight_sun":"Midnatssol","sun.polar_night":"Polarnat","moon.title":"M\xE5ne","moon.illumination":"{percent}% belyst","moon.age":"Dag {days} af 29,5","moon.next_full":"N\xE6ste fuldm\xE5ne","moon.next_new":"N\xE6ste nym\xE5ne","moon.in_days":"om {days} d","moon.tomorrow":"i morgen","moon.today":"i dag","moon.phase.new_moon":"Nym\xE5ne","moon.phase.waxing_crescent":"Tiltagende m\xE5ne","moon.phase.first_quarter":"F\xF8rste kvarter","moon.phase.waxing_gibbous":"Tiltagende gibb\xF8s","moon.phase.full_moon":"Fuldm\xE5ne","moon.phase.waning_gibbous":"Aftagende gibb\xF8s","moon.phase.last_quarter":"Sidste kvarter","moon.phase.waning_crescent":"Aftagende m\xE5ne","cond.clear-night":"Klar nat","cond.cloudy":"Overskyet","cond.exceptional":"Us\xE6dvanligt","cond.fog":"T\xE5ge","cond.hail":"Hagl","cond.lightning":"Lyn","cond.lightning-rainy":"Tordenvejr","cond.partlycloudy":"Delvist skyet","cond.pouring":"Skybrud","cond.rainy":"Regn","cond.snowy":"Sne","cond.snowy-rainy":"Slud","cond.sunny":"Solskin","cond.windy":"Bl\xE6sende","cond.windy-variant":"Bl\xE6sende & skyet"}},Ea={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"},us={sunny:{fg:"#ffb300",tint:"rgba(255, 179, 0, 0.16)",border:"rgba(255, 179, 0, 0.28)"},partlycloudy:{fg:"#42a5f5",tint:"rgba(66, 165, 245, 0.14)",border:"rgba(66, 165, 245, 0.26)"},cloudy:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},fog:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},rainy:{fg:"#29b6f6",tint:"rgba(41, 182, 246, 0.16)",border:"rgba(41, 182, 246, 0.28)"},pouring:{fg:"#1e88e5",tint:"rgba(30, 136, 229, 0.18)",border:"rgba(30, 136, 229, 0.3)"},"lightning-rainy":{fg:"#7e57c2",tint:"rgba(126, 87, 194, 0.18)",border:"rgba(126, 87, 194, 0.3)"},lightning:{fg:"#ab47bc",tint:"rgba(171, 71, 188, 0.16)",border:"rgba(171, 71, 188, 0.28)"},snowy:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"snowy-rainy":{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},hail:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"clear-night":{fg:"#5c6bc0",tint:"rgba(92, 107, 192, 0.18)",border:"rgba(92, 107, 192, 0.3)"},windy:{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"},"windy-variant":{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"}},hu=["N","NE","E","SE","S","SW","W","NW"],pu=["N","N\xD8","\xD8","S\xD8","S","SV","V","NV"],mu=["outside","outdoor","garden","yard","backyard","patio","balcony","terrace","driveway","exterior","ude","udend\xF8rs","have","terrasse","altan","indk\xF8rsel"],gu=new Set(["wind_speed","wind_direction","precipitation","precipitation_intensity","atmospheric_pressure","irradiance"]),fu=29.530588861,Di=new Map,_u=10*60*1e3,bu=45*1e3,yu=20;function vu(i,e){let t=i?.language||e?.locale?.language||e?.language||document?.documentElement?.lang||"en";return String(t).split("-")[0].toLowerCase().startsWith("da")?"da":"en"}function Y(i,e="en",t={}){let r=(Jn[e]||Jn.en)[i]??Jn.en[i]??i;for(let[a,o]of Object.entries(t))r=r.replaceAll(`{${a}}`,String(o));return r}function K(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function cn(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Yt(i,e="\xB0C",t=0){let n=Number(i);return Number.isNaN(n)?"":`${t>0?n.toFixed(t):String(Math.round(n))}${e==="\xB0C"||e==="\xB0F"?"\xB0":` ${e}`}`}function wu(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||null}catch{return null}}function xu(i,e,t){if(!e||!i||Number.isNaN(i.getTime()))return"";let n=wu();if(n&&n===e)return"";try{let r=t==="da"?"da-DK":"en-GB";return new Intl.DateTimeFormat(r,{timeZone:e,timeZoneName:"short"}).formatToParts(i).find(o=>o.type==="timeZoneName")?.value||""}catch{return""}}function Ht(i,e=null){if(!i||Number.isNaN(i.getTime()))return"--:--";if(e)try{let r=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e}).formatToParts(i),a=r.find(s=>s.type==="hour")?.value,o=r.find(s=>s.type==="minute")?.value;if(a&&o)return`${a.padStart(2,"0")}:${o.padStart(2,"0")}`}catch{}let t=String(i.getHours()).padStart(2,"0"),n=String(i.getMinutes()).padStart(2,"0");return`${t}:${n}`}function Ta(i,e){let t=Math.max(0,Math.round(i)),n=Math.floor(t/60),r=t%60,a=e==="da"?"t":"h";return n<=0?`${r}m`:`${n}${a} ${String(r).padStart(2,"0")}m`}function Qn(i,e){let t=Number(i);if(Number.isNaN(t))return"";let n=(t%360+360)%360,r=Math.round(n/45)%8;return(e==="da"?pu:hu)[r]}function Su(i,e){let t=Number(i);if(Number.isNaN(t))return 0;let n=String(e||"km/h").toLowerCase();return n==="m/s"?t*3.6:n==="mph"?t*1.60934:n==="kn"||n==="kt"?t*1.852:t}function ku(i,e,t){let n=Su(i,e);return n<2?Y("scale.wind_calm",t):n<12?Y("scale.wind_light",t):n<20?Y("scale.wind_gentle",t):n<29?Y("scale.wind_moderate",t):n<39?Y("scale.wind_fresh",t):n<50?Y("scale.wind_strong",t):Y("scale.wind_gale",t)}function Eu(i,e){let t=Number(i);return Number.isNaN(t)||t<3?{label:Y("scale.uv_low",e),color:"#66bb6a"}:t<6?{label:Y("scale.uv_moderate",e),color:"#ffb300"}:t<8?{label:Y("scale.uv_high",e),color:"#ff9800"}:t<11?{label:Y("scale.uv_very_high",e),color:"#f44336"}:{label:Y("scale.uv_extreme",e),color:"#ab47bc"}}function Tu(i,e,t){let n=Number(i);if(Number.isNaN(n))return"";let r=String(e||"hPa").toLowerCase().includes("inhg")?n*33.8639:n;return r<1005?Y("scale.pressure_low",t):r>1022?Y("scale.pressure_high",t):Y("scale.pressure_normal",t)}function Au(i,e){let t=Number(i);return Number.isNaN(t)?"":t<15?Y("scale.clouds_clear",e):t<45?Y("scale.clouds_few",e):t<80?Y("scale.clouds_partly",e):Y("scale.clouds_overcast",e)}function Aa(i,e="\xB0C"){let t=Number(i);return Number.isNaN(t)?"#42a5f5":(String(e).includes("F")&&(t=(t-32)/1.8),t<=-2?"#4fc3f7":t<=3?"#29b6f6":t<=8?"#26c6da":t<=13?"#4db6ac":t<=18?"#66bb6a":t<=23?"#ffb300":t<=28?"#ff7043":"#ef5350")}function $u(i,e,t,n){if(Number.isNaN(i))return null;let r=0;if(!Number.isNaN(e)){let a=String(t||"km/h").toLowerCase();a==="m/s"?r=e*3.6:a==="mph"?r=e*1.60934:a==="kn"||a==="kt"?r=e*1.852:r=e}if(i<=10&&r>4.8){let a=Math.pow(r,.16);return 13.12+.6215*i-11.37*a+.3965*i*a}if(i>=27&&!Number.isNaN(n)&&n>=40){let a=i*1.8+32,o=n;return(-42.379+2.04901523*a+10.14333127*o-.22475541*a*o-.00683783*a*a-.05481717*o*o+.00122874*a*a*o+85282e-8*a*o*o-199e-8*a*a*o*o-32)/1.8}return i}function dn(i,e){let t=i+e,n=t/1236.85,r=n*n,a=r*n,o=a*n,s=245155009766e-5+fu*t+15437e-8*r-15e-8*a+73e-11*o,l=Math.PI/180,c=1-.002516*n-74e-7*r,d=(2.5534+29.1053567*t-14e-7*r-11e-8*a)*l,u=(201.5643+385.81693528*t+.0107582*r+1238e-8*a-58e-9*o)*l,h=(160.7108+390.67050284*t-.0016118*r-227e-8*a+11e-9*o)*l,p=(124.7746-1.56375588*t+.0020672*r+215e-8*a)*l,g=0;if(e===0)g=-.4072*Math.sin(u)+.17241*c*Math.sin(d)+.01608*Math.sin(2*u)+.01039*Math.sin(2*h)+.00739*c*Math.sin(u-d)-.00514*c*Math.sin(u+d)+.00208*c*c*Math.sin(2*d)-.00111*Math.sin(u-2*h)-57e-5*Math.sin(u+2*h)+56e-5*c*Math.sin(2*u+d)-42e-5*Math.sin(3*u)+42e-5*c*Math.sin(d+2*h)+38e-5*c*Math.sin(d-2*h)-24e-5*c*Math.sin(2*u-d)-17e-5*Math.sin(p);else if(e===.5)g=-.40614*Math.sin(u)+.17302*c*Math.sin(d)+.01614*Math.sin(2*u)+.01043*Math.sin(2*h)+.00734*c*Math.sin(u-d)-.00515*c*Math.sin(u+d)+.00209*c*c*Math.sin(2*d)-.00111*Math.sin(u-2*h)-57e-5*Math.sin(u+2*h)+56e-5*c*Math.sin(2*u+d)-42e-5*Math.sin(3*u)+42e-5*c*Math.sin(d+2*h)+38e-5*c*Math.sin(d-2*h)-24e-5*c*Math.sin(2*u-d)-17e-5*Math.sin(p);else{g=-.62801*Math.sin(u)+.17172*c*Math.sin(d)-.01183*c*Math.sin(u+d)+.00862*Math.sin(2*u)+.00804*Math.sin(2*h)+.00454*c*Math.sin(u-d)+.00204*c*c*Math.sin(2*d)-.0018*Math.sin(u-2*h)-7e-4*Math.sin(u+2*h)-4e-4*Math.sin(3*u);let f=.00306-38e-5*c*Math.cos(d)+26e-5*Math.cos(u)-2e-5*Math.cos(u-d)+2e-5*Math.cos(u+d)+2e-5*Math.cos(2*h);g+=e===.25?f:-f}s+=g;let m=(s-24405875e-1)*864e5-69e3;return new Date(m)}function Mu(i=new Date){let e=i.getTime(),t=i.getUTCFullYear()+(i.getUTCMonth()+i.getUTCDate()/31)/12,n=Math.floor((t-2e3)*12.3685),r=p=>{for(let g=n-2;g<=n+3;g+=1){let m=dn(g,p);if(m.getTime()>e)return m}return dn(n+1,p)},a=dn(n-2,0),o=dn(n+2,0);for(let p=n-2;p<=n+3;p+=1){let g=dn(p,0);if(g.getTime()<=e)a=g;else{o=g;break}}let s=r(.5),l=Math.max(1,o.getTime()-a.getTime()),c=Math.max(0,Math.min(1,(e-a.getTime())/l)),d=(e-a.getTime())/864e5,u=Math.round((1-Math.cos(c*2*Math.PI))/2*100),h="new_moon";return c<.03||c>=.97?h="new_moon":c<.22?h="waxing_crescent":c<.28?h="first_quarter":c<.47?h="waxing_gibbous":c<.53?h="full_moon":c<.72?h="waning_gibbous":c<.78?h="last_quarter":h="waning_crescent",{phaseFraction:c,ageDays:d,illuminationPercent:u,computedPhaseKey:h,nextFullMoon:s,nextNewMoon:o}}function Cu(i,e=48,t=!1){let o=i*2*Math.PI,s=Math.cos(o),l=Math.abs(s)*20,c=i<=.5,d="";if(i<=.01||i>=.99)d="";else if(i>=.49&&i<=.51)d='<circle cx="24" cy="24" r="20" fill="url(#mjMoonLit)" />';else if(c){let h=s>0?0:1;d=`<path d="M 24 4 A 20 20 0 0 1 24 44 A ${l.toFixed(2)} 20 0 0 ${h} 24 4 Z" fill="url(#mjMoonLit)" />`}else{let h=s>0?1:0;d=`<path d="M 24 4 A 20 20 0 0 0 24 44 A ${l.toFixed(2)} 20 0 0 ${h} 24 4 Z" fill="url(#mjMoonLit)" />`}let u=`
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
  `}function hs(i,e,t,n=null){if(!i||Number.isNaN(i.getTime()))return{dateTime:"--",relative:""};let r=t==="da"?"da-DK":"en-GB",a="";try{a=i.toLocaleDateString(r,n?{day:"numeric",month:"short",timeZone:n}:{day:"numeric",month:"short"})}catch{a=i.toLocaleDateString(r,{day:"numeric",month:"short"})}let o=Ht(i,n),s=Math.round((i.getTime()-e.getTime())/864e5),l="";return s<=0?l=Y("moon.today",t):s===1?l=Y("moon.tomorrow",t):l=Y("moon.in_days",t,{days:s}),{dateTime:`${a} \xB7 ${o}`,relative:l}}var Lu=15,lt=Math.PI/180,Oi=180/Math.PI;function Iu(i,e,t,n){let r=(t-i)*lt,a=(n-e)*lt,o=Math.sin(r/2),s=Math.sin(a/2),l=o*o+Math.cos(i*lt)*Math.cos(t*lt)*s*s;return 2*6371*Math.asin(Math.min(1,Math.sqrt(Math.max(0,l))))}function hn(i){let t=(i/864e5+24405875e-1-2451545)/36525,n=((280.46646+t*(36000.76983+3032e-7*t))%360+360)%360,a=(357.52911+t*(35999.05029-1537e-7*t))*lt,o=.016708634-t*(42037e-9+1267e-10*t),s=Math.sin(a)*(1.914602-t*(.004817+14e-6*t))+Math.sin(2*a)*(.019993-101e-6*t)+Math.sin(3*a)*289e-6,l=n+s,c=(125.04-1934.136*t)*lt,d=(l-.00569-.00478*Math.sin(c))*lt,h=(23+(26+(21.448-t*(46.815+t*(59e-5-.001813*t)))/60)/60+.00256*Math.cos(c))*lt,p=Math.asin(Math.max(-1,Math.min(1,Math.sin(h)*Math.sin(d)))),g=Math.tan(h/2),m=g*g,f=n*lt,b=4*Oi*(m*Math.sin(2*f)-2*o*Math.sin(a)+4*o*m*Math.sin(a)*Math.cos(2*f)-.5*m*m*Math.sin(4*f)-1.25*o*o*Math.sin(2*a));return{declinationRad:p,equationOfTimeMinutes:b}}function Nu(i,e,t){let{declinationRad:n,equationOfTimeMinutes:r}=hn(i),a=new Date(i),l=((a.getUTCHours()*60+a.getUTCMinutes()+a.getUTCSeconds()/60+r+4*t)%1440+1440)%1440/4-180,c=l*lt,d=e*lt,u=Math.max(-1,Math.min(1,Math.sin(d)*Math.sin(n)+Math.cos(d)*Math.cos(n)*Math.cos(c))),h=Math.acos(u),p=90-h*Oi,g=0;if(p>85)g=0;else if(p>5){let _=Math.tan(p*lt);g=(58.1/_-.07/_**3+86e-6/_**5)/3600}else if(p>-.575)g=(1735+p*(-518.2+p*(103.4+p*(-12.79+p*.711))))/3600;else{let _=Math.tan(p*lt);g=_!==0?-20.774/_/3600:0}let m=p+g,f=Math.sin(h),b=180;if(f>1e-6&&Math.abs(Math.cos(d))>1e-6){let _=Math.max(-1,Math.min(1,(Math.sin(d)*u-Math.sin(n))/(Math.cos(d)*f))),y=Math.acos(_)*Oi;b=l>0?(y+180)%360:(540-y)%360}return{rawElevationDeg:p,elevationDeg:m,azimuthDeg:b,isAboveHorizon:p>=-.833}}function ps(i,e,t){let r=e*lt,a=i;for(let c=0;c<2;c+=1){let{equationOfTimeMinutes:d}=hn(a),h=Math.floor(a/864e5)*864e5+(720-4*t-d)*6e4;for(;h-i>864e5/2;)h-=864e5;for(;h-i<-864e5/2;)h+=864e5;a=h}let o=c=>{let d=c*lt,u=f=>{let{declinationRad:b}=hn(f),_=Math.cos(r)*Math.cos(b);return Math.abs(_)<1e-10?Math.sin(r)*Math.sin(b)>=Math.cos(d)?-2:2:(Math.cos(d)-Math.sin(r)*Math.sin(b))/_},h=u(a);if(h<-1)return{riseMs:null,setMs:null,polarState:"midnight_sun"};if(h>1)return{riseMs:null,setMs:null,polarState:"polar_night"};let p=Math.acos(h)*Oi*4*6e4,g=a-p,m=a+p;for(let f=0;f<2;f+=1){let b=u(g);if(b>=-1&&b<=1){let{equationOfTimeMinutes:y}=hn(g),w=Math.floor(a/864e5)*864e5+(720-4*t-y)*6e4;for(;w-a>864e5/2;)w-=864e5;for(;w-a<-864e5/2;)w+=864e5;g=w-Math.acos(b)*Oi*4*6e4}let _=u(m);if(_>=-1&&_<=1){let{equationOfTimeMinutes:y}=hn(m),w=Math.floor(a/864e5)*864e5+(720-4*t-y)*6e4;for(;w-a>864e5/2;)w-=864e5;for(;w-a<-864e5/2;)w+=864e5;m=w+Math.acos(_)*Oi*4*6e4}}return{riseMs:g,setMs:m,polarState:"normal"}},s=o(90.833),l=o(96);return{solarNoonMs:a,riseMs:s.riseMs,setMs:s.setMs,dawnMs:l.riseMs,duskMs:l.setMs,polarState:s.polarState}}function ms(i,e,t=new Date){let n=t.getTime(),r=864e5,a=e/15*36e5,s=Math.floor((n+a)/r)*r-a+r/2,l=ps(s,i,e),c=ps(s+r,i,e),d=Nu(n,i,e);if(l.polarState==="midnight_sun"){let v=Math.max(0,Math.min(1,((n-(l.solarNoonMs-r/2))%r+r)%r/r));return{entityId:null,isComputed:!0,polarState:"midnight_sun",isAboveHorizon:!0,isPreDawn:!1,elevation:d.elevationDeg,azimuth:d.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:null,nextDusk:null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:1440,dayProgress:v,minutesToTransition:null}}if(l.polarState==="polar_night")return{entityId:null,isComputed:!0,polarState:"polar_night",isAboveHorizon:!1,isPreDawn:n<l.solarNoonMs,elevation:d.elevationDeg,azimuth:d.azimuthDeg,todayRise:null,todaySet:null,nextRising:null,nextSetting:null,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:0,dayProgress:0,minutesToTransition:null};let u=l.riseMs!==null?new Date(l.riseMs):null,h=l.setMs!==null?new Date(l.setMs):null,p=u&&h?n>=u.getTime()&&n<h.getTime():d.isAboveHorizon,g=!!(u&&n<u.getTime()),m=u&&n<u.getTime()?u:c.riseMs!==null?new Date(c.riseMs):u,f=h&&n<h.getTime()?h:c.setMs!==null?new Date(c.setMs):h,b=null,_=p?.5:0;if(u&&h&&h.getTime()>u.getTime()){let v=h.getTime()-u.getTime();b=Math.round(v/6e4),p?_=Math.max(0,Math.min(1,(n-u.getTime())/v)):_=g?0:1}let y=p?f?f.getTime()-n:null:m?m.getTime()-n:null;return{entityId:null,isComputed:!0,polarState:"normal",isAboveHorizon:p,isPreDawn:g,elevation:d.elevationDeg,azimuth:d.azimuthDeg,todayRise:u,todaySet:h,nextRising:m,nextSetting:f,nextDawn:l.dawnMs!==null?new Date(l.dawnMs):null,nextDusk:l.duskMs!==null?new Date(l.duskMs):null,nextNoon:new Date(l.solarNoonMs),daylightMinutes:b,dayProgress:_,minutesToTransition:y!==null?Math.max(0,Math.round(y/6e4)):null}}function gs(i,e=new Date){let t=i?.states?.["sun.sun"];if(!t)return null;let n=t.attributes||{},r=t.state==="above_horizon",a=Number(n.elevation),o=Number(n.azimuth),s=w=>{if(!w)return null;let S=new Date(w);return Number.isNaN(S.getTime())?null:S},l=s(n.next_rising),c=s(n.next_setting),d=s(n.next_dawn),u=s(n.next_dusk),h=s(n.next_noon),p=e.getTime(),g=l,m=c,f=864e5;l&&c&&(r?(m=c,g=new Date(l.getTime()-f)):l.getTime()<c.getTime()?(g=l,m=c):(g=new Date(l.getTime()-f),m=c));let b=null,_=r?.5:0;if(g&&m&&m.getTime()>g.getTime()){let w=m.getTime()-g.getTime();b=Math.round(w/6e4),r?_=Math.max(0,Math.min(1,(p-g.getTime())/w)):_=p<g.getTime()?0:1}let y=r?c?c.getTime()-p:null:l?l.getTime()-p:null,v=!!(!r&&(h?h.getTime()-p<12*36e5:g&&p<g.getTime()));return{entityId:"sun.sun",isComputed:!1,polarState:"normal",isAboveHorizon:r,isPreDawn:v,elevation:Number.isNaN(a)?null:a,azimuth:Number.isNaN(o)?null:o,todayRise:g,todaySet:m,nextRising:l,nextSetting:c,nextDawn:d,nextDusk:u,nextNoon:h,daylightMinutes:b,dayProgress:_,minutesToTransition:y!==null?Math.max(0,Math.round(y/6e4)):null}}function Pu(i,e,t=new Date){let n=e?.latitude!=null&&e?.longitude!=null;if(e?.isHome){let o=gs(i,t);return o||(n?ms(e.latitude,e.longitude,t):null)}if(!n)return null;let r=i?.config?.latitude!=null?Number(i.config.latitude):i?.states?.["zone.home"]?.attributes?.latitude!=null?Number(i.states["zone.home"].attributes.latitude):null,a=i?.config?.longitude!=null?Number(i.config.longitude):i?.states?.["zone.home"]?.attributes?.longitude!=null?Number(i.states["zone.home"].attributes.longitude):null;if(r!==null&&a!==null&&Number.isFinite(r)&&Number.isFinite(a)&&Iu(e.latitude,e.longitude,r,a)<=Lu){let o=gs(i,t);if(o)return o}return ms(e.latitude,e.longitude,t)}function Ru(i,e=!1,t=null){let r=e?76:94,a=e?54:66,o=22,s=238,l=s-o,c=e?40:50,d=v=>{let w=o+v*l,S=a-Math.sin(v*Math.PI)*c;return{x:w,y:S}},u=36,h=[];for(let v=0;v<=u;v+=1)h.push(d(v/u));let p=h.map((v,w)=>`${w===0?"M":"L"} ${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join(" "),g=`${p} L ${s} ${a} L ${o} ${a} Z`,m="",f=o,b=a+8;if(i.isAboveHorizon){let v=Math.max(.02,Math.min(.98,i.dayProgress)),w=d(v);f=w.x,b=w.y;let S=Math.max(2,Math.round(v*u)),T=[];for(let x=0;x<=S;x+=1)T.push(d(x/S*v));m=T.map((x,M)=>`${M===0?"M":"L"} ${x.x.toFixed(1)} ${x.y.toFixed(1)}`).join(" ")}else f=!!i.isPreDawn?o-6:s+6,b=a+10;let _=i.polarState==="midnight_sun"?"00:00":Ht(i.todayRise||i.nextRising,t),y=i.polarState==="midnight_sun"?"24:00":Ht(i.todaySet||i.nextSetting,t);return`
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
      <text x="${o}" y="${r-2}" text-anchor="start" class="sun-svg-label">${K(_)}</text>
      <text x="${s}" y="${r-2}" text-anchor="end" class="sun-svg-label">${K(y)}</text>
    </svg>
  `}function un(i,e,t){if(!i||Number.isNaN(i.getTime()))return"";let n=i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate(),r=Ht(i);if(n)return r;let a=new Date(e.getFullYear(),e.getMonth(),e.getDate()+1);if(i.getFullYear()===a.getFullYear()&&i.getMonth()===a.getMonth()&&i.getDate()===a.getDate())return`${Y("weather.tomorrow",t)} ${r}`;let s=t==="da"?"da-DK":"en-GB",l=i.toLocaleDateString(s,{weekday:"short"});return l=l.charAt(0).toUpperCase()+l.slice(1).replace(/\.$/,""),`${l} ${r}`}function Du(i,e,t){let n=new Date,r=i?new Date(i):null,a=e?new Date(e):null,o=r&&!Number.isNaN(r.getTime()),s=a&&!Number.isNaN(a.getTime());return o&&s?r.getTime()<=n.getTime()?Y("weather.alert_until",t,{time:un(a,n,t)}):`${un(r,n,t)} \u2013 ${un(a,n,t)}`:s?Y("weather.alert_until",t,{time:un(a,n,t)}):o?un(r,n,t):""}function Ou(i,e){if(!e)return!1;let t=i?.areas?.[e],n=t?.floor_id?i?.floors?.[t.floor_id]:null;return[t?.name||"",n?.name||""].map(a=>a.toLowerCase()).filter(Boolean).some(a=>mu.some(o=>a.includes(o)))}function fs(i){for(let[e,t]of Object.entries(i?.entities||{}))if(t?.platform==="moon"&&!t.disabled_by&&!t.hidden_by&&i?.states?.[e])return e;for(let e of Object.keys(i?.states||{}))if(e.startsWith("sensor.")&&e.includes("moon_phase"))return e;return null}function ju(i,e){let t=new Set(e?.excluded_entities||[]),n=new Set(e?.excluded_labels||[]),r=new Set(e?.outdoor_entities||[]),a=new Set(e?.outdoor_area_ids||[]),o=String(e?.vehicle_label||"vehicle").toLowerCase(),s=[];for(let[l,c]of Object.entries(i?.states||{})){if(!l.startsWith("sensor.")||t.has(l))continue;let d=c?.state;if(!d||d==="unavailable"||d==="unknown")continue;let u=i.entities?.[l];if(u&&(u.hidden===!0||u.hidden_by!=null||u.disabled_by!=null))continue;let h=Hn(i,u?.device_id);if(h.some(w=>w.disabled_by!=null)||[...Array.isArray(u?.labels)?u.labels:[],...h.flatMap(w=>Array.isArray(w.labels)?w.labels:[])].some(w=>n.has(w)||String(w).toLowerCase()===o))continue;let g=String(u?.platform||"").toLowerCase(),m=l.toLowerCase();if(["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"].some(w=>g.includes(w)||m.includes(w))||g==="sun"||g==="moon"||g==="dynamic_weather")continue;let f=c?.attributes?.device_class||"",b=u?.area_id||h.find(w=>w.area_id)?.area_id||null,_=r.has(l)||b&&a.has(b),y=gu.has(f),v=(f==="temperature"||f==="humidity")&&(Ou(i,b)||m.includes("outdoor")||m.includes("outside"));if(_||y||v){let w=c?.attributes?.unit_of_measurement||"",S=b&&i?.areas?.[b]?.name?i.areas[b].name:"",T=c?.attributes?.friendly_name||l;s.push({entityId:l,name:S&&!T.toLowerCase().includes(S.toLowerCase())?`${S} \xB7 ${T}`:T,value:w?`${d} ${w}`:d,deviceClass:f})}}return s.slice(0,6)}var $a=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hourlyForecast=[],this._dailyForecast=[],this._forecastLoading=!1,this._loadingCacheKey=null,this._selectedEntityId=null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds=new Set,this._lastSignature="",this._throttleTimer=null,this._overflowObservers=[]}static getConfigForm(){return{schema:[{name:"entity",selector:{entity:{domain:"weather"}}},{name:"mode",selector:{select:{mode:"dropdown",options:["full","compact"]}}}],computeLabel:(e,t)=>{let n=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Y(`editor.${e.name}`,n)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"full"}}setConfig(e){this._config={entity:"",home_weather_entity:null,locations:[],mode:"full",outdoor_entities:[],outdoor_area_ids:[],excluded_entities:[],excluded_labels:[],vehicle_label:"vehicle",...e||{}},this._lastSignature="",this._hass&&this.isConnected&&(this._ensureForecasts(),this._render(!0))}connectedCallback(){let e=this._config.mode==="compact"?"compact":"full",t=Ho(e);this._selectedEntityId=t||null,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._lastSignature="",this._hass&&(this._ensureForecasts(),this._render(!1))}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._config.mode==="compact"&&jo("full",1500),this._cleanupOverflowObservers()}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._ensureForecasts(),this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&(this._ensureForecasts(),this._render(!1))},350))}}getCardSize(){return this._config.mode==="compact"?6:10}getGridOptions(){return{columns:"full"}}_cleanupOverflowObservers(){for(let e of this._overflowObservers)e.disconnect();this._overflowObservers=[]}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let n=Math.max(0,e.scrollWidth-e.clientWidth),r=n>4;e.classList.toggle("has-more-left",r&&e.scrollLeft>4),e.classList.toggle("has-more-right",r&&e.scrollLeft<n-4)};if(e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"){let n=new ResizeObserver(t);n.observe(e),this._overflowObservers.push(n)}window.requestAnimationFrame(t)}_resolveLocationsModel(){if(!this._hass)return{locations:[],activeLocation:null};let e=Wt(this._hass,this._config),t=e.locations,n=null;if(this._selectedEntityId&&(n=t.find(r=>r.entityId===this._selectedEntityId)||null),!n&&this._config.entity&&(n=t.find(r=>r.entityId===this._config.entity)||null),n||(n=e.defaultLocation||t[0]||null),!n&&this._config.entity&&this._hass.states?.[this._config.entity]){let a=this._hass.states[this._config.entity].attributes||{};n={entityId:this._config.entity,name:a.friendly_name||this._config.entity,configName:null,isDynamic:!1,isCurrentUserDynamic:!1,isHome:!0,includeOutdoorSensors:!0,regionCode:String(a.region_code||""),regionName:String(a.region_name||""),latitude:a.latitude!=null?Number(a.latitude):null,longitude:a.longitude!=null?Number(a.longitude):null,activeAlerts:[],highestAlertLevel:"none",highestAlertRank:1}}return{locations:t,activeLocation:n}}_getForecastCacheKey(e){if(!e?.entityId)return null;let t=this._hass?.states?.[e.entityId]?.attributes||{},n=t.latitude,r=t.longitude;return n!=null&&r!=null&&!Number.isNaN(Number(n))&&!Number.isNaN(Number(r))?`${e.entityId}@${Number(n).toFixed(2)},${Number(r).toFixed(2)}`:e.entityId}async _ensureForecasts(){let{activeLocation:e}=this._resolveLocationsModel(),t=e?.entityId||null,n=this._getForecastCacheKey(e);if(!t||!n||!this._hass)return;let r=Date.now(),a=Di.get(n),o=a&&(a.hourly.length>0||a.daily.length>0)?_u:bu;if(a&&r-a.fetchedAt<o){(a.hourly!==this._hourlyForecast||a.daily!==this._dailyForecast||this._forecastLoading)&&(this._hourlyForecast=a.hourly,this._dailyForecast=a.daily,this._forecastLoading=!1,this._loadingCacheKey=null,this._render(!0));return}if(this._loadingCacheKey===n)return;this._loadingCacheKey=n,this._forecastLoading=!0;let s=async g=>{try{let m=await this._hass.callWS({type:"call_service",domain:"weather",service:"get_forecasts",service_data:{type:g},target:{entity_id:t},return_response:!0}),b=(m?.response??m)?.[t]?.forecast;return Array.isArray(b)?b:[]}catch{return[]}},[l,c]=await Promise.all([s("hourly"),s("daily")]),d=Array.isArray(this._hass?.states?.[t]?.attributes?.forecast)?this._hass.states[t].attributes.forecast:[],u=l.length>0?l:[],h=c.length>0?c:d;if(Di.size>=yu&&!Di.has(n)){let g=Di.keys().next().value;g!==void 0&&Di.delete(g)}if(Di.set(n,{hourly:u,daily:h,fetchedAt:Date.now()}),this._getForecastCacheKey(this._resolveLocationsModel().activeLocation)!==n){this._loadingCacheKey===n&&(this._loadingCacheKey=null);return}this._hourlyForecast=u,this._dailyForecast=h,this._forecastLoading=!1,this._loadingCacheKey=null,this.isConnected&&this._render(!0)}_openMoreInfo(e){e&&(cn("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_buildHourlySection(e,t,n,r,a,o,s=null){if(e.length===0)return`
        <ha-card class="section-card">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${K(Y("weather.hourly",a))}</span>
          </div>
          <div class="empty-msg">
            ${K(this._forecastLoading?Y("weather.loading_forecast",a):Y("weather.no_forecast",a))}
          </div>
        </ha-card>
      `;let l=e.slice(0,24),c=l.map($=>Number($.temperature)).filter($=>!Number.isNaN($)),d=c.length?Math.min(...c):0,u=c.length?Math.max(...c):10,h=Math.max(2,u-d),p=l.map($=>Math.max(0,Number($.precipitation||0))),g=Math.max(1,...p),m=p.some($=>$>0),f=58,b=l.length*f,_=56,y=10,w=_-y-10,S=l.map(($,N)=>{let I=Number($.temperature),P=Number.isNaN(I)?.5:(I-d)/h;return{x:N*f+f/2,y:y+(1-P)*w}}),T="";for(let $=0;$<S.length;$+=1){let N=S[$];if($===0)T=`M ${N.x.toFixed(1)} ${N.y.toFixed(1)}`;else{let I=S[$-1],P=(I.x+N.x)/2;T+=` C ${P.toFixed(1)} ${I.y.toFixed(1)}, ${P.toFixed(1)} ${N.y.toFixed(1)}, ${N.x.toFixed(1)} ${N.y.toFixed(1)}`}}let x=`${T} L ${S[S.length-1].x.toFixed(1)} ${_} L ${S[0].x.toFixed(1)} ${_} Z`,M=m?l.map(($,N)=>{let I=Math.max(0,Number($.precipitation||0));if(I<=0)return"";let P=Math.max(4,I/g*20);return`<rect x="${(N*f+f/2-8).toFixed(1)}" y="${(_-P).toFixed(1)}" width="16" height="${P.toFixed(1)}" rx="3" fill="rgba(41, 182, 246, 0.35)" />`}).join(""):"",k=$=>{let N=Y(`cond.${$?.condition||""}`,a),I=$?.wind_speed!=null?`${Number($.wind_speed).toFixed(1)} ${r}${$.wind_bearing!=null?` ${Qn($.wind_bearing,a)}`:""}`:"",P=Number($?.precipitation||0)>=.1?`${Number($.precipitation).toFixed(1)} ${n}`:$?.precipitation_probability>=40?`${Math.round($.precipitation_probability)}%`:"";return[N,P,I].filter(Boolean).join(" \xB7 ")},E=Math.max(0,Math.min(l.length-1,this._selectedHourIndex)),L=k(l[E]);return`
      <ha-card class="section-card">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${K(Y("weather.hourly",a))}</span>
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
              <path d="${x}" fill="url(#mjTempGrad)" />
              <path d="${T}" fill="none" stroke="#42a5f5" stroke-width="2.2" stroke-linecap="round" />
              ${S.map(($,N)=>`
                    <circle
                      data-hour-dot-idx="${N}"
                      cx="${$.x.toFixed(1)}"
                      cy="${$.y.toFixed(1)}"
                      r="${N===E?"4.4":"2.4"}"
                      fill="${N===E?"#42a5f5":"var(--ha-card-background, var(--card-background-color))"}"
                      stroke="#42a5f5"
                      stroke-width="2"
                    />
                  `).join("")}
            </svg>
            <div class="hourly-strip">
              ${l.map(($,N)=>{let I=new Date($.datetime),P=N===0?Y("weather.now",a):Ht(I,s),D=Ea[$.condition]||"mdi:weather-cloudy",R=Number($.precipitation||0),V=Number($.precipitation_probability||0),X=R>=.1?`${R.toFixed(1)} ${n}`:V>=40?`${Math.round(V)}%`:"";return`
                    <button
                      type="button"
                      class="hour-pill ${N===E?"selected":""}"
                      data-hour-idx="${N}"
                      data-hour-meta="${K(k($))}"
                    >
                      <span class="hour-time">${K(P)}</span>
                      <ha-icon class="hour-icon" icon="${D}"></ha-icon>
                      <span class="hour-temp">${K(Yt($.temperature,t))}</span>
                      <span class="hour-precip">${K(X)}</span>
                    </button>
                  `}).join("")}
            </div>
          </div>
        </div>
      </ha-card>
    `}_buildDailySection(e,t,n,r,a,o){if(e.length===0)return"";let s=e.slice(0,7),l=s.map(m=>Number(m.templow??m.temperature)).filter(m=>!Number.isNaN(m)),c=s.map(m=>Number(m.temperature)).filter(m=>!Number.isNaN(m)),d=l.length?Math.min(...l):0,u=c.length?Math.max(...c):15,h=Math.max(1,u-d),p=o==="da"?"da-DK":"en-GB",g=s.map((m,f)=>{let b=new Date(m.datetime),_=f===0?Y("weather.today",o):b.toLocaleDateString(p,{weekday:"short"});_=_.charAt(0).toUpperCase()+_.slice(1).replace(/\.$/,"");let y=Ea[m.condition]||"mdi:weather-cloudy",v=Y(`cond.${m.condition||""}`,o),w=Number(m.temperature),S=Number(m.templow??m.temperature),T=Math.max(0,Math.min(100,(S-d)/h*100)),x=Math.max(T+6,Math.min(100,(w-d)/h*100)),M=Math.max(6,x-T),k=Aa(S,n),E=Aa(w,n),L=Number(m.precipitation||0),$=Number(m.precipitation_probability||0),N=L>=.1?`${L.toFixed(1)} ${r}`:$>=40?`${Math.round($)}%`:"",I="";f===0&&!Number.isNaN(t)&&(I=`<span class="range-now-dot" style="left:${Math.max(T,Math.min(x,(t-d)/h*100)).toFixed(1)}%;"></span>`);let P=[`<span class="daily-detail-chip"><ha-icon icon="${y}"></ha-icon><span>${K(v)}</span></span>`];if(L>=.1||$>=15){let R=[];L>=.1&&R.push(`${L.toFixed(1)} ${r}`),$>=15&&R.push(Y("scale.rain_chance",o,{percent:Math.round($)})),P.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-rainy"></ha-icon><span>${K(R.join(" \xB7 "))}</span></span>`)}if(m.wind_speed!=null){let R=m.wind_bearing!=null?` ${Qn(m.wind_bearing,o)}`:"";P.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-windy"></ha-icon><span>${K(`${Number(m.wind_speed).toFixed(1)} ${a}${R}`)}</span></span>`)}m.humidity!=null&&P.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:water-percent"></ha-icon><span>${Math.round(Number(m.humidity))}%</span></span>`);let D=this._expandedDayIndex===f;return`
          <div class="daily-item ${D?"expanded":""}" data-day-item="${f}">
            <button type="button" class="daily-row" data-day-idx="${f}" aria-expanded="${D?"true":"false"}">
              <span class="daily-day">${K(_)}</span>
              <div class="daily-icon-col">
                <ha-icon icon="${y}"></ha-icon>
                <span class="daily-precip">${K(N)}</span>
              </div>
              <span class="daily-low">${K(Yt(S,n))}</span>
              <div class="daily-range-track">
                <div
                  class="daily-range-fill"
                  style="left:${T.toFixed(1)}%;width:${M.toFixed(1)}%;background:linear-gradient(90deg, ${k} 0%, ${E} 100%);"
                ></div>
                ${I}
              </div>
              <span class="daily-high">${K(Yt(w,n))}</span>
              <ha-icon class="daily-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
            <div class="daily-details">${P.join("")}</div>
          </div>
        `}).join("");return`
      <ha-card class="section-card">
        <div class="card-header">
          <ha-icon icon="mdi:calendar-week"></ha-icon>
          <span>${K(Y("weather.daily",o))}</span>
        </div>
        <div class="daily-list">${g}</div>
      </ha-card>
    `}_buildSunCard(e,t,n,r=null){if(!e)return"";let a=e.polarState==="midnight_sun"?Y("sun.midnight_sun",t):e.polarState==="polar_night"?Y("sun.polar_night",t):e.minutesToTransition!==null?e.isAboveHorizon?Y("sun.until_sunset",t,{duration:Ta(e.minutesToTransition,t)}):Y("sun.until_sunrise",t,{duration:Ta(e.minutesToTransition,t)}):e.isAboveHorizon?Y("sun.above_horizon",t):Y("sun.below_horizon",t),o=xu(new Date,r,t),s=e.daylightMinutes!==null?Ta(e.daylightMinutes,t):"--",l=n?`
        <div class="astro-foot-row">
          <span>${K(Y("sun.daylight",t))}: <strong>${K(s)}</strong></span>
          ${e.elevation!==null?`<span>${e.elevation.toFixed(1)}\xB0</span>`:""}
        </div>
      `:`
        <div class="sun-schedule">
          <div class="sun-step">
            <span class="sun-step-label">${K(Y("sun.dawn",t))}</span>
            <span class="sun-step-time">${K(Ht(e.nextDawn,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${K(Y("sun.sunrise",t))}</span>
            <span class="sun-step-time">${K(Ht(e.todayRise||e.nextRising,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${K(Y("sun.noon",t))}</span>
            <span class="sun-step-time">${K(Ht(e.nextNoon,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${K(Y("sun.sunset",t))}</span>
            <span class="sun-step-time">${K(Ht(e.todaySet||e.nextSetting,r))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${K(Y("sun.dusk",t))}</span>
            <span class="sun-step-time">${K(Ht(e.nextDusk,r))}</span>
          </div>
        </div>
        <div class="astro-foot-row">
          <span>${K(Y("sun.daylight",t))}: <strong>${K(s)}</strong></span>
          ${e.elevation!==null?`<span>${K(Y("sun.elevation",t))}: <strong>${e.elevation.toFixed(1)}\xB0</strong></span>`:""}
          ${e.azimuth!==null?`<span>${K(Y("sun.azimuth",t))}: <strong>${Math.round(e.azimuth)}\xB0 ${K(Qn(e.azimuth,t))}</strong></span>`:""}
        </div>
      `,c=!!e.entityId,d=o?`${Y("sun.title",t)} \xB7 ${o}`:Y("sun.title",t);return`
      <ha-card
        class="section-card astro-card ${c?"clickable":""}"
        ${c?`data-more-info="${K(e.entityId)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:weather-sunny" style="color:#ffb300;"></ha-icon>
            <span>${K(d)}</span>
          </div>
          <span class="header-meta">${K(a)}</span>
        </div>
        ${Ru(e,n,r)}
        ${l}
      </ha-card>
    `}_buildMoonCard(e,t,n,r){let a=new Date,o=fs(e),s=Mu(a),l=o?e?.states?.[o]?.state:null,c=l&&Jn.en[`moon.phase.${l}`]?l:s.computedPhaseKey,d=Y(`moon.phase.${c}`,n),u=t?.timezone||null,h=t?.latitude!=null&&Number(t.latitude)<0,p=hs(s.nextFullMoon,a,n,u),g=hs(s.nextNewMoon,a,n,u),m=n==="da"?s.ageDays.toFixed(1).replace(".",","):s.ageDays.toFixed(1);return`
      <ha-card
        class="section-card astro-card ${o?"clickable":""}"
        ${o?`data-more-info="${K(o)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:moon-waning-crescent" style="color:#f3d98b;"></ha-icon>
            <span>${K(Y("moon.title",n))}</span>
          </div>
          <span class="header-meta">${K(Y("moon.illumination",n,{percent:s.illuminationPercent}))}</span>
        </div>
        <div class="moon-main">
          ${Cu(s.phaseFraction,r?46:56,h)}
          <div class="moon-info">
            <div class="moon-phase-name">${K(d)}</div>
            <div class="moon-age">${K(Y("moon.age",n,{days:m}))}</div>
          </div>
        </div>
        <div class="moon-events ${r?"compact":""}">
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-full" style="color:#f3d98b;"></ha-icon>
              <span>${K(Y("moon.next_full",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${K(p.dateTime)}</strong>
              <span class="moon-rel">${K(p.relative)}</span>
            </span>
          </div>
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-new" style="color:var(--secondary-text-color);"></ha-icon>
              <span>${K(Y("moon.next_new",n))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${K(g.dateTime)}</strong>
              <span class="moon-rel">${K(g.relative)}</span>
            </span>
          </div>
        </div>
      </ha-card>
    `}_buildLocationSwitcherHtml(e,t,n){return!Array.isArray(e)||e.length<=1?"":`
      <div class="location-switcher-scroll" id="location-switcher-scroll" role="tablist">
        <div class="location-switcher-strip">${e.map(a=>{let o=a.entityId===t,s=a.isCurrentUserDynamic&&!a.configName?Y("weather.my_location",n):a.name,l=a.highestAlertRank>=2,c=l?tn(a.highestAlertLevel):null;return`
          <button
            type="button"
            class="loc-chip ${o?"selected":""}"
            data-location-entity="${K(a.entityId)}"
            aria-pressed="${o?"true":"false"}"
          >
            ${a.isCurrentUserDynamic?'<ha-icon class="loc-chip-icon" icon="mdi:crosshairs-gps"></ha-icon>':""}
            <span class="loc-chip-label">${K(s)}</span>
            ${l&&c?`<span class="loc-alert-dot" style="background:${c.fg};" aria-hidden="true"></span>`:""}
          </button>
        `}).join("")}</div>
      </div>
    `}_buildAlertsHtml(e,t){return!Array.isArray(e)||e.length===0?"":`
      <div class="alerts-stack">
        ${e.map((n,r)=>{let a=String(n.id||`${n.entityId}:${r}`),o=tn(n.level),s=Fn(n.type,n.level),l=Y(`weather.alert_level_${n.level}`,t),c=Du(n.onset,n.expires,t),d=!!(n.description||n.impacts||n.instruction),u=this._expandedAlertIds.has(a),h=[l,c].filter(Boolean).join(" \xB7 ");return d?`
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
                    <div class="alert-meta">${K(h)}</div>
                    <div class="alert-title">${K(n.headline||n.event)}</div>
                    ${n.description?`<div class="alert-preview">${K(n.description)}</div>`:""}
                  </div>
                  <ha-icon class="alert-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
                <div class="alert-expanded-body">
                  ${n.description?`<p class="alert-paragraph">${K(n.description)}</p>`:""}
                  ${n.impacts?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${K(Y("weather.alert_impacts",t))}</div>
                          <p class="alert-paragraph">${K(n.impacts)}</p>
                        </div>
                      `:""}
                  ${n.instruction?`
                        <div class="alert-subblock">
                          <div class="alert-sublabel">${K(Y("weather.alert_instruction",t))}</div>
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
                      <span>${K(Y("weather.alert_details",t))}</span>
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
                      <div class="alert-meta">${K(h)}</div>
                      <div class="alert-title">${K(n.headline||n.event)}</div>
                    </div>
                  </div>
                </ha-card>
              `}).join("")}
      </div>
    `}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=vu(this._config,this._hass),{locations:n,activeLocation:r}=this._resolveLocationsModel(),a=r?.entityId||null,o=a?this._hass.states?.[a]:null;if(this.isConnected&&!document.hidden){let W=Pi(this._hass,this._config);W.warnings.length>0&&oi("weather_alerts",Li(W))}if(!o||!r){this.shadowRoot.innerHTML=`
        <ha-card style="padding:20px;text-align:center;color:var(--secondary-text-color);">
          ${K(Y("weather.empty",t))}
        </ha-card>
      `;return}let s=this._config.mode==="compact",l=o.attributes||{},c=String(o.state||"cloudy"),d=Number(l.temperature),u=l.temperature_unit||"\xB0C",h=l.wind_speed_unit||"km/h",p=l.precipitation_unit||"mm",g=l.pressure_unit||"hPa",m=l.visibility_unit||"km",f=r.timezone||null,b=Pu(this._hass,r),_=fs(this._hass),y=_?this._hass.states?.[_]?.state:"",v=r.includeOutdoorSensors?ju(this._hass,this._config):[],w=r.activeAlerts||[],S=Fo(this._hass,r),T=null;if(l.uv_index!=null&&!Number.isNaN(Number(l.uv_index)))T=Number(l.uv_index);else if(r.uvEntityId&&this._hass.states?.[r.uvEntityId]){let W=this._hass.states[r.uvEntityId].state,Z=Number(W);W!=="unavailable"&&W!=="unknown"&&W!==""&&!Number.isNaN(Z)&&Number.isFinite(Z)&&(T=Z)}let x=b?`${b.isComputed?"C":"E"}:${b.polarState}:${b.isAboveHorizon?1:0}:${b.elevation!=null?Math.round(b.elevation*2):""}:${b.minutesToTransition??""}`:"none",M=r.latitude!=null&&r.longitude!=null?`${r.latitude.toFixed(3)},${r.longitude.toFixed(3)}`:"",k=[t,this._config.mode,a,S,M,f||"",n.map(W=>`${W.entityId}:${W.name}:${W.highestAlertLevel}`).join(","),c,l.temperature,l.humidity,l.wind_speed,l.wind_bearing,l.pressure,l.cloud_coverage,T,x,y,this._hourlyForecast.length,this._dailyForecast.length,this._forecastLoading?1:0,v.map(W=>`${W.entityId}:${W.value}`).join(","),w.map(W=>`${W.id}:${W.level}:${W.headline}:${W.expires||""}`).join(",")].join("|");if(!e&&k===this._lastSignature)return;this._lastSignature=k;let E=this.shadowRoot.getElementById("hourly-scroll")?.scrollLeft||0,L=this.shadowRoot.getElementById("location-switcher-scroll")?.scrollLeft||0;this._cleanupOverflowObservers();let $=us[c]||us.partlycloudy,N=Ea[c]||"mdi:weather-partly-cloudy",I=Y(`cond.${c}`,t),P=l.apparent_temperature!=null?Number(l.apparent_temperature):u==="\xB0C"?$u(d,Number(l.wind_speed),h,Number(l.humidity)):null,D=P!==null&&!Number.isNaN(P)&&Math.abs(P-d)>=.8,R=this._dailyForecast[0]||null,V=R?.temperature!=null?Yt(R.temperature,u):"",X=R?.templow!=null?Yt(R.templow,u):"",Q=R?.precipitation!=null&&Number(R.precipitation)>0?`${Number(R.precipitation).toFixed(1)} ${p}`:"",F=l.wind_bearing!=null?Number(l.wind_bearing):null,J=F!==null?Qn(F,t):"",H=l.wind_speed!=null?`${Number(l.wind_speed).toFixed(1)} ${h}${J?` \xB7 ${J}`:""}`:"",q=s?`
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
          ${Q?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-rainy"></ha-icon>
                  <span>${K(Q)}</span>
                </span>
              `:l.pressure!=null?`
                  <span class="hero-pill">
                    <ha-icon icon="mdi:gauge"></ha-icon>
                    <span>${Math.round(Number(l.pressure))} ${K(g)}</span>
                  </span>
                `:""}
        </div>
      `:"",G=S?`
        <div class="hero-location">
          <ha-icon icon="${r.isCurrentUserDynamic?"mdi:crosshairs-gps":"mdi:map-marker-outline"}"></ha-icon>
          <span>${K(S)}</span>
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
            <div class="hero-temp">${K(Yt(d,u,1))}</div>
            <div class="hero-cond">${K(I)}</div>
            ${G}
          </div>
          <div class="hero-right">
            ${V&&X?`<div class="hero-hl">${K(Y("weather.high_low",t,{high:V,low:X}))}</div>`:""}
            ${D?`<div class="hero-feels">${K(Y("weather.feels_like",t,{temp:Yt(P,u)}))}</div>`:""}
          </div>
        </div>
        ${q}
      </ha-card>
    `,ge="";if(!s){let W=se=>v.find(ye=>ye.deviceClass===se)?.entityId||a,Z=[];if(l.wind_speed!=null){let se=F!==null?(F+180)%360:0,ye=ku(l.wind_speed,h,t),Se=[J?`${J} \xB7 ${ye}`:ye,l.wind_gust_speed!=null?Y("weather.gust",t,{value:`${Number(l.wind_gust_speed).toFixed(1)} ${h}`}):""].filter(Boolean);Z.push({label:Y("weather.wind",t),value:`${Number(l.wind_speed).toFixed(1)} ${h}`,sub:Se.join(" \xB7 "),icon:F!==null?"mdi:navigation":"mdi:weather-windy",iconRotate:F!==null?se:null,color:"#26a69a",targetEntityId:W("wind_speed")})}if(l.humidity!=null&&Z.push({label:Y("weather.humidity",t),value:`${Math.round(Number(l.humidity))}%`,sub:l.dew_point!=null?Y("weather.dew_point",t,{value:Yt(l.dew_point,u,1)}):"",icon:"mdi:water-percent",color:"#29b6f6",targetEntityId:W("humidity")}),l.pressure!=null&&Z.push({label:Y("weather.pressure",t),value:`${Math.round(Number(l.pressure))} ${g}`,sub:Tu(l.pressure,g,t),icon:"mdi:gauge",color:"#7e57c2",targetEntityId:W("atmospheric_pressure")}),l.cloud_coverage!=null&&Z.push({label:Y("weather.clouds",t),value:`${Math.round(Number(l.cloud_coverage))}%`,sub:Au(l.cloud_coverage,t),icon:"mdi:cloud-outline",color:"#90a4ae",targetEntityId:a}),T!=null){let se=Eu(T,t);Z.push({label:Y("weather.uv",t),value:T.toFixed(1),sub:se.label,icon:"mdi:sun-wireless-outline",color:se.color,targetEntityId:r.uvEntityId||W("uv_index")||a})}l.visibility!=null&&Z.push({label:Y("weather.visibility",t),value:`${Number(l.visibility).toFixed(1)} ${m}`,sub:"",icon:"mdi:eye-outline",color:"#42a5f5",targetEntityId:a}),D&&Z.push({label:Y("weather.feels_like_label",t),value:Yt(P,u,1),sub:"",icon:"mdi:thermometer",color:Aa(P,u),targetEntityId:a}),Q&&Z.push({label:Y("weather.precipitation",t),value:Q,sub:Y("weather.today",t),icon:"mdi:weather-rainy",color:"#29b6f6",targetEntityId:W("precipitation")}),Z.length>0&&(ge=`
          <div class="metrics-grid">
            ${Z.map(se=>`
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
        `)}let xe=this._buildLocationSwitcherHtml(n,a,t),fe=this._buildAlertsHtml(w,t),ke=!s&&v.length>0?`
          <ha-card class="section-card">
            <div class="card-header">
              <ha-icon icon="mdi:thermometer-lines"></ha-icon>
              <span>${K(Y("weather.measured_outside",t))}</span>
            </div>
            <div class="outdoor-list">
              ${v.map(W=>`
                    <button type="button" class="outdoor-row" data-more-info="${K(W.entityId)}">
                      <span class="outdoor-name">${K(W.name)}</span>
                      <span class="outdoor-val">${K(W.value)}</span>
                    </button>
                  `).join("")}
            </div>
          </ha-card>
        `:"",Te=this._buildHourlySection(this._hourlyForecast,u,p,h,t,s,f),B=s?"":this._buildDailySection(this._dailyForecast,d,u,p,h,t),pe=this._buildSunCard(b,t,s,f),ve=this._buildMoonCard(this._hass,r,t,s),we=s?`
        <div class="weather-stack compact">
          ${xe}
          ${fe}
          <div class="compact-top-grid">
            ${ne}
            ${Te}
          </div>
          <div class="astro-pair ${pe?"":"single"}">
            ${pe}
            ${ve}
          </div>
        </div>
      `:`
        <div class="weather-full-root">
          ${xe}
          ${fe}
          <div class="weather-columns">
            <div class="weather-col">
              ${ne}
              ${ge}
              ${ke}
              ${pe}
              ${ve}
            </div>
            <div class="weather-col">
              ${Te}
              ${B}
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
      <div class="weather-root">${we}</div>
    `;let C=this.shadowRoot.getElementById("location-switcher-scroll");C&&(L>0&&window.requestAnimationFrame(()=>{C.scrollLeft=L}),this._bindHorizontalOverflowFade(C)),this.shadowRoot.querySelectorAll("[data-location-entity]").forEach(W=>{W.addEventListener("click",()=>{let Z=W.getAttribute("data-location-entity");!Z||Z===a||(cn("selection"),this._selectedEntityId=Z,this._selectedHourIndex=0,this._expandedDayIndex=null,this._expandedAlertIds.clear(),this._hourlyForecast=[],this._dailyForecast=[],this._lastSignature="",this._config.mode==="compact"&&jn(Z,{targetMode:"full",ttlMs:6e4}),this._ensureForecasts(),this._render(!1))})}),this.shadowRoot.querySelectorAll("[data-alert-toggle]").forEach(W=>{W.addEventListener("click",()=>{let Z=W.getAttribute("data-alert-toggle");if(!Z)return;cn("selection");let se=!this._expandedAlertIds.has(Z);se?this._expandedAlertIds.add(Z):this._expandedAlertIds.delete(Z),W.closest("[data-alert-card]")?.classList.toggle("expanded",se),W.setAttribute("aria-expanded",se?"true":"false")})});let j=this.shadowRoot.getElementById("hourly-scroll");j&&(E>0&&window.requestAnimationFrame(()=>{j.scrollLeft=E}),this._bindHorizontalOverflowFade(j));let te=this.shadowRoot.querySelectorAll("[data-hour-idx]"),he=this.shadowRoot.querySelectorAll("[data-hour-dot-idx]"),ee=this.shadowRoot.getElementById("hourly-meta");te.forEach(W=>{W.addEventListener("click",()=>{let Z=Number(W.getAttribute("data-hour-idx"));Number.isNaN(Z)||Z===this._selectedHourIndex||(cn("selection"),this._selectedHourIndex=Z,te.forEach(se=>{se.classList.toggle("selected",Number(se.getAttribute("data-hour-idx"))===Z)}),he.forEach(se=>{let ye=Number(se.getAttribute("data-hour-dot-idx"))===Z;se.setAttribute("r",ye?"4.4":"2.4"),se.setAttribute("fill",ye?"#42a5f5":"var(--ha-card-background, var(--card-background-color))")}),ee&&(ee.textContent=W.getAttribute("data-hour-meta")||""))})});let le=this.shadowRoot.querySelectorAll("[data-day-item]");this.shadowRoot.querySelectorAll("[data-day-idx]").forEach(W=>{W.addEventListener("click",()=>{let Z=Number(W.getAttribute("data-day-idx"));Number.isNaN(Z)||(cn("selection"),this._expandedDayIndex=this._expandedDayIndex===Z?null:Z,le.forEach(se=>{let ye=Number(se.getAttribute("data-day-item"))===this._expandedDayIndex;se.classList.toggle("expanded",ye),se.querySelector("[data-day-idx]")?.setAttribute("aria-expanded",ye?"true":"false")}))})}),this.shadowRoot.querySelectorAll("[data-more-info]").forEach(W=>{let Z=W.getAttribute("data-more-info");Z&&(W.addEventListener("click",()=>this._openMoreInfo(Z)),W.addEventListener("keydown",se=>{(se.key==="Enter"||se.key===" ")&&(se.preventDefault(),this._openMoreInfo(Z))}))})}};customElements.get("mj-weather-card")||customElements.define("mj-weather-card",$a);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-weather-card")||window.customCards.push({type:"mj-weather-card",name:"MJ Weather",description:"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases."});var Hu={dashboard_path:null,title:null,language:null,navigation:{use_navbar:!0,use_popups:!0,show_media_player:!0,media_require_area:!1,desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0},home:{house_mode_entity:null,quick_scenes:[],quick_launcher:[],preheat_temp_threshold:5,preheat_morning_start:"05:30",preheat_morning_end:"09:30",preheat_calendar_window_minutes:90,ev_low_battery_threshold:35,air_quality_pm25_threshold:25,air_quality_co2_threshold:1e3,high_humidity_threshold:72,show_attention_section:!0},lighting:{all_lights_entity:null,priority_labels:[]},weather:{entity:null,locations:[],outdoor_entities:[],outdoor_area_ids:[],home_alert_min_level:"yellow"},energy:{price_entity:null,price_level_entity:null,remaining_lowest_entity:null,today_lowest_entity:null,today_highest_entity:null,tomorrow_lowest_entity:null,tomorrow_highest_entity:null,cheapest_window_entity:null,in_cheapest_window_entity:null,threshold_entities:[],related_entities:[],chart_card:null},vehicles:{label:"vehicle",items:[]},rooms:{floor_order:[],show_device_shortcut:!0},system:{low_battery_threshold:20,show_repairs:!0,show_updates:!0,show_unavailable:!0,unavailable_min_minutes:15,ignore_vehicle_unavailable:!0,ignore_expected_unavailable:!0,ignore_unavailable_label:"ignore_unavailable",unavailable_excluded_entities:[],unavailable_excluded_devices:[],unavailable_excluded_labels:[]},exclusions:{floors:[],areas:[],devices:[],entities:[],labels:[]}};function _s(i,e){let t={...i};if(!e||typeof e!="object"||Array.isArray(e))return t;for(let[n,r]of Object.entries(e)){if(r===void 0)continue;let a=t[n],o=a!==null&&typeof a=="object"&&!Array.isArray(a)&&r!==null&&typeof r=="object"&&!Array.isArray(r);t[n]=o?_s(a,r):r}return t}function Je(i){let e=i&&typeof i.options=="object"&&i.options!==null?i.options:i||{},t=_s(Hu,e),n="";if(!t.dashboard_path&&typeof window<"u"&&window.location?.pathname){let a=window.location.pathname.split("/").filter(Boolean)[0]||"";a&&!["config","profile","developer-tools","auth"].includes(a)&&(n=a)}let r=String(t.dashboard_path||n||"lovelace").replace(/^\/+|\/+$/g,"");return t.dashboard_path=r||"lovelace",t}var xs="mj_home_scroll:";var Ca=new Map,bs=!1,ys=window.location.pathname,Zn=null,Ma=null;function vs(i){return/\/(room_|vehicle_|system_)/.test(String(i||""))}function Fu(i,e,t){return t?!0:!i||i===e?!1:!!(vs(i)&&!vs(e)||/\/(lights|climate|media|security|sensors|calendar|weather|automations|system)$/.test(i)&&/\/more$/.test(e))}function Ss(){let i=[],e=document.querySelector("home-assistant");if(!e)return i;let t=[{node:e,depth:0}],n=new Set;for(;t.length>0;){let{node:r,depth:a}=t.shift();if(!r||n.has(r)||a>7)continue;n.add(r);let o=r.shadowRoot;if(o){let s=o.querySelector("#view, hui-view-container");s&&i.push(s);let l=o.querySelectorAll("home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root, hui-view-container");for(let c of l)t.push({node:c,depth:a+1})}if(r.children)for(let s of r.children){let l=s.tagName;(l==="HA-PANEL-LOVELACE"||l==="PARTIAL-PANEL-RESOLVER"||l==="HUI-ROOT"||l==="HUI-VIEW-CONTAINER")&&t.push({node:s,depth:a+1})}}return i}function Bu(){let i=Math.max(window.scrollY||0,document.documentElement?.scrollTop||0,document.body?.scrollTop||0);for(let e of Ss())typeof e.scrollTop=="number"&&e.scrollTop>i&&(i=e.scrollTop);return Math.round(i)}function zu(i){let e=!1,t=Ss();for(let a of t){let o=(a.scrollHeight||0)-(a.clientHeight||0);if(o>20){let s=Math.min(i,o);a.scrollTop=s,o>=i-8&&Math.abs(a.scrollTop-s)<=6&&(e=!0)}}let r=((document.scrollingElement||document.documentElement)?.scrollHeight||0)-window.innerHeight;if(r>20){let a=Math.min(i,r);window.scrollTo({top:a,behavior:"instant"}),r>=i-8&&Math.abs((window.scrollY||0)-a)<=6&&(e=!0)}return e}function ws(i=window.location.pathname){if(!i)return;let e=Bu();Ca.set(i,e);try{window.sessionStorage?.setItem(`${xs}${i}`,String(e))}catch{}}function Vu(i){if(Ca.has(i))return Ca.get(i);try{let e=window.sessionStorage?.getItem(`${xs}${i}`);if(e!=null){let t=Number(e);if(!Number.isNaN(t)&&t>0)return t}}catch{}return 0}function qu(i){Zn&&(Zn(),Zn=null);let e=Vu(i);if(!e||e<10)return;let t=!1,n=Date.now(),r=null,a=null,o=()=>{t=!0,r!==null&&(window.cancelAnimationFrame(r),r=null),a!==null&&(window.clearTimeout(a),a=null),window.removeEventListener("touchstart",o,{capture:!0}),window.removeEventListener("wheel",o,{capture:!0})};window.addEventListener("touchstart",o,{passive:!0,capture:!0}),window.addEventListener("wheel",o,{passive:!0,capture:!0}),Zn=o;let s=()=>{if(t||window.location.pathname!==i){o();return}let l=zu(e),c=Date.now()-n;if(l&&c>180){o();return}if(c>=1e3){o();return}a=window.setTimeout(()=>{r=window.requestAnimationFrame(s)},45)};r=window.requestAnimationFrame(s)}function ks(){if(bs)return;bs=!0,window.__mjHomeSaveScroll=()=>ws(window.location.pathname);let i=()=>{Ma===null&&(Ma=window.setTimeout(()=>{Ma=null,ws(window.location.pathname)},100))};window.addEventListener("scroll",t=>{let n=t?.target;n&&n!==document&&n!==window&&n!==document.documentElement&&n.id!=="view"&&n.tagName!=="HUI-VIEW-CONTAINER"||i()},{passive:!0,capture:!0});let e=t=>{let n=window.location.pathname,r=ys;n!==r&&(ys=n,Fu(r,n,t)&&qu(n))};window.addEventListener("popstate",()=>e(!0)),window.addEventListener("location-changed",()=>e(!1))}var er={en:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalist, registry-driven dynamic dashboard with responsive navigation and popups.","views.home":"Home","views.rooms":"Rooms","views.energy":"Energy","views.vehicles":"Vehicles","views.more":"More","views.climate":"Climate","views.lights":"Lights","views.media":"Media","views.security":"Security","views.sensors":"Sensors","views.calendar":"Calendar","views.weather":"Weather","views.automations":"Automations","views.system":"System","views.devices":"Devices","views.batteries":"Batteries","views.updates":"Updates","views.unavailable":"Unavailable","views.repairs":"Repairs","sections.electricity_prices":"Electricity prices","sections.active_now":"Active now","sections.active_lights":"Active lights","sections.playing_now":"Playing now","sections.home_overview":"Overview","sections.attention":"Attention","sections.floors":"Floors","sections.quick_scenes":"Quick scenes","sections.quick_launcher":"Quick actions","sections.house_mode":"House mode","sections.blinds":"Blinds","sections.cameras":"Cameras","sections.preheat_vehicles":"Preheat vehicle","home.indoor_climate":"Indoor climate","home.security_overview":"Security & cameras","home.calendar_overview":"Calendar","home.media_overview":"Media","lights.manage_active":"All lights","lights.unassigned":"Other lights","lights.scenes":"Scenes","lights.all_off":"All lights are off","lights.no_lights":"No lights found","energy.current_price":"Current price","energy.cheapest_window":"Cheapest window","energy.cheapest_window_now":"Cheapest window now","energy.lowest_remaining_today":"Lowest remaining today","energy.lowest_remaining_short":"Lowest left","energy.lowest_today":"Lowest today","energy.highest_today":"Highest today","energy.lowest_tomorrow":"Lowest tomorrow","energy.highest_tomorrow":"Highest tomorrow","energy.daily_highlights":"Daily highlights","energy.price_thresholds":"Price thresholds","energy.threshold_low":"Low threshold","energy.threshold_medium":"Medium threshold","energy.threshold_high":"High threshold","energy.managed_devices":"Related devices","energy.power_and_energy":"Power & energy","energy.open_full_view":"Full view","energy.high_price_alert":"High electricity price","energy.cheap_now_title":"Cheap electricity now","energy.cheap_now_subtitle":"Good time for appliances or charging","rooms.other_areas":"Other areas","rooms.no_areas":"No areas configured in Home Assistant","rooms.lights":"Lights","rooms.climate_and_comfort":"Climate & comfort","rooms.media":"Media","rooms.cameras_and_sensors":"Cameras & environment","rooms.environment":"Environment","rooms.switches_and_controls":"Controls","rooms.devices":"Devices","rooms.open_devices":"View all devices","rooms.devices_in_area":"Devices in {area}","rooms.no_entities":"No visible entities in this area","rooms.no_devices":"No devices assigned to this area","rooms.turn_off_area_lights":"All off","vehicles.fleet_map":"Fleet map","vehicles.battery_and_range":"Battery & range","vehicles.charging_control":"Charging control","vehicles.climate_and_comfort":"Climate & comfort","vehicles.security_and_access":"Security & access","vehicles.remote_and_tracking":"Remote & tracking","vehicles.remote_controls":"Remote controls","vehicles.location_and_tracking":"Location & tracking","vehicles.no_vehicles":"No vehicles configured or labeled","vehicles.charging_now":"Charging","climate.thermostats":"Thermostats","climate.blinds_and_covers":"Blinds & covers","climate.air_quality_and_fans":"Air quality & fans","climate.no_devices":"No climate devices found","media.by_area":"Media players","media.music_center":"Music","media.other_players":"TV & other players","media.unassigned":"Other media players","media.no_players":"No media players found","security.cameras":"Cameras","security.overview":"Security overview","security.locks":"Locks","security.doors_and_windows":"Doors & windows","security.doors_and_safety":"Doors, locks & safety","security.safety_and_motion":"Safety & motion","security.indoor_activity":"Indoor activity","security.all_secured":"All doors, locks & safety sensors are clear","security.all_quiet":"No active motion or presence right now","security.no_devices":"No security devices found","security.siren":"Siren","confirm.siren":"Trigger {name}?","confirm.open_all_blinds":"Open all blinds?","confirm.close_all_blinds":"Close all blinds?","confirm.preheat_vehicle":"Start preheating {name}?","calendar.schedule":"Schedule","calendar.todo_lists":"To-do lists","calendar.no_calendars":"No calendars or to-do lists found","system.overview":"System overview","system.health":"System health","system.attention_needed":"Needs attention","system.all_healthy":"All systems healthy","system.quick_access":"Maintenance & tools","system.devices_count":"{count} devices","system.low_batteries_count":"{count} low","system.updates_count":"{count} pending","system.unavailable_count":"{count} unavailable","system.short_batteries":"{count} low batteries","system.short_updates":"{count} updates","system.short_unavailable":"{count} unavailable","system.repairs_count":"{count} issues","system.all_good":"All clear","system.no_low_batteries":"All batteries are healthy","system.no_updates":"Everything is up to date","system.no_unavailable":"All entities are available","system.no_repairs":"No active repair issues","system.unassigned_devices":"Unassigned devices","system.open_settings":"Settings","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"Healthy","system.backup_attention":"Check backup","actions.turn_off_all":"All off","actions.pause_all":"Pause","actions.open_all":"Open all","actions.close_all":"Close all","actions.open_devices":"Devices","badges.lights_on":"Lights on","badges.media_playing":"Playing","badges.system_attention":"System","more.lights_summary":"{count} lights","more.climate_summary":"{count} climate controls","more.security_summary":"{count} cameras & sensors","more.sensors_summary":"{count} sensors","more.calendar_summary":"Schedule & to-do","more.weather_summary":"Forecast, sun & moon","more.automations_summary":"{count} automations","more.sections_title":"Explore"},da:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalistisk, registerdrevet dynamisk dashboard med responsiv navigation og popups.","views.home":"Hjem","views.rooms":"Rum","views.energy":"Energi","views.vehicles":"Biler","views.more":"Mere","views.climate":"Klima","views.lights":"Lys","views.media":"Medier","views.security":"Sikkerhed","views.sensors":"Sensorer","views.calendar":"Kalender","views.weather":"Vejr","views.automations":"Automatiseringer","views.system":"System","views.devices":"Enheder","views.batteries":"Batterier","views.updates":"Opdateringer","views.unavailable":"Utilg\xE6ngelige","views.repairs":"Reparationer","sections.electricity_prices":"Elpriser","sections.active_now":"Aktivt lige nu","sections.active_lights":"T\xE6ndte lys","sections.playing_now":"Spiller nu","sections.home_overview":"Overblik","sections.attention":"Opm\xE6rksomhed","sections.floors":"Etager","sections.quick_scenes":"Hurtige scener","sections.quick_launcher":"Hurtighandlinger","sections.house_mode":"Hustilstand","sections.blinds":"Gardiner","sections.cameras":"Kameraer","sections.preheat_vehicles":"Forvarm bil","home.indoor_climate":"Indeklima","home.security_overview":"Sikkerhed & kameraer","home.calendar_overview":"Kalender","home.media_overview":"Medier","lights.manage_active":"Alle lys","lights.unassigned":"\xD8vrige lys","lights.scenes":"Scener","lights.all_off":"Alt lys er slukket","lights.no_lights":"Ingen lys fundet","energy.current_price":"Aktuel pris","energy.cheapest_window":"Billigste vindue","energy.cheapest_window_now":"Billigste vindue nu","energy.lowest_remaining_today":"Laveste tilbage i dag","energy.lowest_remaining_short":"Billigst","energy.lowest_today":"Laveste i dag","energy.highest_today":"H\xF8jeste i dag","energy.lowest_tomorrow":"Laveste i morgen","energy.highest_tomorrow":"H\xF8jeste i morgen","energy.daily_highlights":"Dagens h\xF8jdepunkter","energy.price_thresholds":"Prisgr\xE6nser","energy.threshold_low":"Lav gr\xE6nse","energy.threshold_medium":"Mellem gr\xE6nse","energy.threshold_high":"H\xF8j gr\xE6nse","energy.managed_devices":"Tilknyttede enheder","energy.power_and_energy":"Str\xF8m & energi","energy.open_full_view":"Fuld oversigt","energy.high_price_alert":"H\xF8j elpris","energy.cheap_now_title":"Billig str\xF8m lige nu","energy.cheap_now_subtitle":"Godt tidspunkt til vask eller opladning","rooms.other_areas":"\xD8vrige omr\xE5der","rooms.no_areas":"Ingen omr\xE5der konfigureret i Home Assistant","rooms.lights":"Lys","rooms.climate_and_comfort":"Klima & komfort","rooms.media":"Medier","rooms.cameras_and_sensors":"Kameraer & milj\xF8","rooms.environment":"Milj\xF8","rooms.switches_and_controls":"Styring","rooms.devices":"Enheder","rooms.open_devices":"Vis alle enheder","rooms.devices_in_area":"Enheder i {area}","rooms.no_entities":"Ingen synlige entiteter i dette omr\xE5de","rooms.no_devices":"Ingen enheder tilknyttet dette omr\xE5de","rooms.turn_off_area_lights":"Sluk alt","vehicles.fleet_map":"Kort over biler","vehicles.battery_and_range":"Batteri & r\xE6kkevidde","vehicles.charging_control":"Opladning","vehicles.climate_and_comfort":"Klima & komfort","vehicles.security_and_access":"Sikkerhed & adgang","vehicles.remote_and_tracking":"Fjernstyring & sporing","vehicles.remote_controls":"Fjernstyring","vehicles.location_and_tracking":"Placering & sporing","vehicles.no_vehicles":"Ingen biler konfigureret eller m\xE6rket","vehicles.charging_now":"Lader","climate.thermostats":"Termostater","climate.blinds_and_covers":"Gardiner & afsk\xE6rmning","climate.air_quality_and_fans":"Luftkvalitet & bl\xE6sere","climate.no_devices":"Ingen klimaenheder fundet","media.by_area":"Medieafspillere","media.music_center":"Musik","media.other_players":"TV & \xF8vrige afspillere","media.unassigned":"\xD8vrige medieafspillere","media.no_players":"Ingen medieafspillere fundet","security.cameras":"Kameraer","security.overview":"Sikkerhedsoverblik","security.locks":"L\xE5se","security.doors_and_windows":"D\xF8re & vinduer","security.doors_and_safety":"D\xF8re, l\xE5se & sikkerhed","security.safety_and_motion":"Sikkerhed & bev\xE6gelse","security.indoor_activity":"Indend\xF8rs aktivitet","security.all_secured":"Alle d\xF8re, l\xE5se og sikkerhedssensorer er sikrede","security.all_quiet":"Ingen aktiv bev\xE6gelse eller tilstedev\xE6relse lige nu","security.no_devices":"Ingen sikkerhedsenheder fundet","security.siren":"Sirene","confirm.siren":"Udl\xF8s {name}?","confirm.open_all_blinds":"\xC5bn alle gardiner?","confirm.close_all_blinds":"Luk alle gardiner?","confirm.preheat_vehicle":"Start forvarmning af {name}?","calendar.schedule":"Kalender","calendar.todo_lists":"Opgavelister","calendar.no_calendars":"Ingen kalendere eller opgavelister fundet","system.overview":"Systemoversigt","system.health":"Systemstatus","system.attention_needed":"Kr\xE6ver opm\xE6rksomhed","system.all_healthy":"Alt k\xF8rer som det skal","system.quick_access":"Vedligeholdelse & v\xE6rkt\xF8jer","system.devices_count":"{count} enheder","system.low_batteries_count":"{count} lave","system.updates_count":"{count} tilg\xE6ngelige","system.unavailable_count":"{count} utilg\xE6ngelige","system.short_batteries":"{count} lave batterier","system.short_updates":"{count} opdateringer","system.short_unavailable":"{count} utilg\xE6ngelige","system.repairs_count":"{count} problemer","system.all_good":"Alt i orden","system.no_low_batteries":"Alle batterier har det godt","system.no_updates":"Alt er opdateret","system.no_unavailable":"Alle entiteter er tilg\xE6ngelige","system.no_repairs":"Ingen aktive reparationsproblemer","system.unassigned_devices":"Enheder uden omr\xE5de","system.open_settings":"Indstillinger","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"I orden","system.backup_attention":"Tjek backup","actions.turn_off_all":"Sluk alt","actions.pause_all":"Pause","actions.open_all":"\xC5bn alle","actions.close_all":"Luk alle","actions.open_devices":"Enheder","badges.lights_on":"T\xE6ndte lys","badges.media_playing":"Afspiller","badges.system_attention":"System","more.lights_summary":"{count} lys","more.climate_summary":"{count} klimaenheder","more.security_summary":"{count} kameraer & sensorer","more.sensors_summary":"{count} sensorer","more.calendar_summary":"Kalender & opgaver","more.weather_summary":"Prognose, sol & m\xE5ne","more.automations_summary":"{count} automatiseringer","more.sections_title":"Udforsk"}};function Ne(i,e){let t=i?.language||i?.display_language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function A(i,e="en",t={}){let r=(er[e]||er.en||{})[i]??er.en?.[i]??er.da?.[i]??i;for(let[a,o]of Object.entries(t))r=r.replace(new RegExp(`\\{${a}\\}`,"g"),()=>String(o));return r}var Uu=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","problem"]),Wu=new Set(["motion","occupancy","presence","moisture","smoke","gas","carbon_monoxide","tamper","vibration","sound","problem"]),Ku=new Set(["door","window","garage_door","opening"]);function ct(i){return Array.isArray(i)?new Set(i.map(e=>String(e))):new Set}function Mt(i){return String(i||"").split(".")[0]}function Me(i,e){return i?.entities?.[e]||null}function Gu(i,e){return e&&i?.devices?.[e]||null}function bi(i,e){let t=[],n=new Set,r=e||null,a=0;for(;r&&!n.has(r)&&a<6;){n.add(r);let o=Gu(i,r);if(!o)break;t.push(o),r=o.parent_device_id||null,a+=1}return t}function pn(i,e){for(let t of bi(i,e))if(t.area_id)return t.area_id;return null}function ji(i,e){return bi(i,e).some(t=>t.disabled_by!=null)}function La(i,e,t){return!t||t.size===0||!e?!1:t.has(e)?!0:bi(i,e).some(n=>t.has(n.id))}function Ia(i,e){let t=[];for(let n of bi(i,e))Array.isArray(n.labels)&&t.push(...n.labels);return t}function pt(i,e){let t=Me(i,e);return t?.area_id?t.area_id:pn(i,t?.device_id)}function Es(i,e,t=!1){let n=new Set,r=Me(i,e);if(Array.isArray(r?.labels)&&r.labels.forEach(a=>n.add(a)),t){for(let s of Ia(i,r?.device_id))n.add(s);let a=pt(i,e),o=a?i?.areas?.[a]:null;Array.isArray(o?.labels)&&o.labels.forEach(s=>n.add(s))}return n}function St(i,e){return i?.states?.[e]?.attributes?.friendly_name||e}function Xt(i){return i?.name_by_user||i?.name||i?.id||"Device"}var Yu=new Set(["temperature","humidity","illuminance","power","energy","carbon_dioxide","pm25","aqi"]),Xu=new Set(["motion","occupancy","presence","door","window","garage_door","opening","moisture","smoke","carbon_monoxide","gas","tamper"]);function Ts(i,e){if(Mt(e)!=="sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return Yu.has(t)}function As(i,e){if(Mt(e)!=="binary_sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return Xu.has(t)}function mn(i,e,t,n={}){let{allowDiagnostic:r=!1,allowConfig:a=!1,excludedVehicleEntitySet:o=null,ignoreAreaExclusions:s=!1}=n;if(!e||!i?.states?.[e])return!0;let l=Me(i,e);if(l?.hidden===!0||l?.hidden_by!=null||l?.disabled_by!=null||ji(i,l?.device_id))return!0;let c=l?.entity_category;if(c==="diagnostic"&&!r||c==="config"&&!a||o&&o.has(e))return!0;let d=t?.exclusions||{};if(ct(d.entities).has(e))return!0;let h=ct(d.devices);if(La(i,l?.device_id,h))return!0;if(!s){let g=pt(i,e),m=ct(d.areas);if(g&&m.has(g))return!0;let f=g?i?.areas?.[g]?.floor_id:null,b=ct(d.floors);if(f&&b.has(f))return!0}let p=ct(d.labels);if(p.size>0){let g=Es(i,e,!0);for(let m of p)if(g.has(m))return!0}return!1}function Qt(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Qu(i,e){let t=ct(e?.exclusions?.floors),n=Array.isArray(e?.rooms?.floor_order)?e.rooms.floor_order:[],r=Object.values(i?.floors||{}).filter(a=>a&&!t.has(a.floor_id));return n.length===0?r:[...r].sort((a,o)=>{let s=n.indexOf(a.floor_id),l=n.indexOf(o.floor_id);return s===-1&&l===-1?0:s===-1?1:l===-1?-1:s-l})}function Na(i,e){let t=ct(e?.exclusions?.areas),n=ct(e?.exclusions?.floors),r=ct(e?.exclusions?.labels);return Object.values(i?.areas||{}).filter(a=>!(!a||t.has(a.area_id)||a.floor_id&&n.has(a.floor_id)||r.size>0&&Array.isArray(a.labels)&&a.labels.some(o=>r.has(o))))}function yi(i,e,t){let{floorGroups:n,unassignedAreas:r}=Pa(i,t),a=new Set;for(let d of n)for(let u of d.areas)a.add(u.area_id);for(let d of r)a.add(d.area_id);let o=new Map,s=[];for(let d of e){let u=pt(i,d);u&&a.has(u)?(o.has(u)||o.set(u,[]),o.get(u).push(d)):s.push(d)}let l=n.map(d=>({floor:d.floor,areaGroups:d.areas.map(u=>({area:u,entities:o.get(u.area_id)||[]})).filter(u=>u.entities.length>0)})).filter(d=>d.areaGroups.length>0),c=r.map(d=>({area:d,entities:o.get(d.area_id)||[]})).filter(d=>d.entities.length>0);return{floorSections:l,unassignedAreaGroups:c,unassignedEntities:s}}function Pa(i,e){let t=Qu(i,e),n=Na(i,e),r=new Set(t.map(s=>s.floor_id)),a=t.map(s=>({floor:s,areas:n.filter(l=>l.floor_id===s.floor_id)})).filter(s=>s.areas.length>0),o=n.filter(s=>!s.floor_id||!r.has(s.floor_id));return{floorGroups:a,unassignedAreas:o}}function de(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>Mt(r)===e&&!mn(i,r,t,n)).sort((r,a)=>St(i,r).localeCompare(St(i,a)))}function $s(i,e,t,n={}){return Object.keys(i?.states||{}).filter(r=>pt(i,r)===e&&!mn(i,r,t,n)).sort((r,a)=>St(i,r).localeCompare(St(i,a)))}function Ms(i,e){if(!e?.parent_device_id)return!1;let t=pn(i,e.parent_device_id);return!e.area_id||e.area_id===t}function Cs(i,e,t){let n=ct(t?.exclusions?.devices),r=ct(t?.exclusions?.labels);return Object.values(i?.devices||{}).filter(a=>!a||ji(i,a.id)||Ms(i,a)||La(i,a.id,n)||r.size>0&&Ia(i,a.id).some(l=>r.has(l))?!1:pn(i,a.id)===e).sort((a,o)=>Xt(a).localeCompare(Xt(o)))}function tr(i,e){let t=ct(e?.exclusions?.devices),n=ct(e?.exclusions?.labels),r=ct(e?.exclusions?.areas),a=ct(e?.exclusions?.floors);return Object.values(i?.devices||{}).filter(o=>{if(!o||ji(i,o.id)||Ms(i,o)||La(i,o.id,t))return!1;if(r.size>0||a.size>0){let s=pn(i,o.id);if(s){if(r.has(s))return!1;let l=i?.areas?.[s]?.floor_id;if(l&&a.has(l))return!1}}return!(n.size>0&&Ia(i,o.id).some(l=>n.has(l)))}).sort((o,s)=>Xt(o).localeCompare(Xt(s)))}function Ra(i,e,t=[]){let n=Array.isArray(t)?t:[],r=n.length,a=o=>{let s=Es(i,o,!1);for(let l=0;l<n.length;l+=1)if(s.has(n[l]))return l;return r};return[...e].sort((o,s)=>{let l=a(o)-a(s);return l!==0?l:St(i,o).localeCompare(St(i,s))})}function Ft(i,e){let t=Bo(i,e);if(t)return t;let n=e?.weather?.entity;return n&&i?.states?.[n]?n:de(i,"weather",e)[0]||null}function Ls(i,e){return de(i,"person",e)}function Hi(i,e,t=null){let n=e?.lighting?.all_lights_entity||null,r=de(i,"light",e,{excludedVehicleEntitySet:t}).filter(a=>a!==n);return Ra(i,r,e?.lighting?.priority_labels)}function ir(i,e,t=null){return de(i,"media_player",e,{excludedVehicleEntitySet:t})}function nr(i,e,t=null){return de(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Uu.has(r)})}function Is(i,e,t=null){return de(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Ku.has(r)})}function rr(i,e,t=null){return de(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Wu.has(r)})}function ar(i,e,t=null){let n=Number(e?.system?.low_battery_threshold??20),r=yt(e,t),a=vt(i,r),o=_t(r),s=Date.now(),l=Object.keys(i?.states||{}),c=[],d=[],u=[],h=[],p=[];for(let m of l){if(mn(i,m,e,{allowDiagnostic:!0}))continue;let f=Mt(m),b=i.states[m],_=b?.state,y=b?.attributes?.device_class;if(_==="unavailable"){let v=i?.entities?.[m]||null,w=bi(i,v?.device_id);!wt(m,v,b,w,a)&&bt(b,o,s).isEligible&&p.push(m)}if(f==="sensor"&&y==="battery"){c.push(m);let v=String(_??"").trim(),w=v!==""?Number(v):Number.NaN;!Number.isNaN(w)&&w<=n&&d.push(m)}f==="binary_sensor"&&y==="battery"&&(c.push(m),_==="on"&&d.push(m)),f==="update"&&(u.push(m),_==="on"&&h.push(m))}let g=m=>m.sort((f,b)=>St(i,f).localeCompare(St(i,b)));return{batteryEntities:g(c),lowBatteryEntities:g(d),allUpdateEntities:g(u),pendingUpdateEntities:g(h),unavailableEntities:g(p)}}var Ju=new Set(["power","energy","apparent_power","reactive_power","current","voltage"]);function Da(i,e,t=null){return de(i,"sensor",e,{excludedVehicleEntitySet:t}).filter(n=>{let r=i?.states?.[n]?.attributes?.device_class;return Ju.has(r)})}function it(i,e,t=null){return Ot(i,e).priceEntity?!0:Da(i,e,t).length>0}function Zu(i){return String(i||"vehicle").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"vehicle"}function eh(i,e){if(!e)return null;if(e.device_id&&i?.devices?.[e.device_id])return i.devices[e.device_id];if(e.device_name){let t=String(e.device_name).trim().toLowerCase();for(let n of Object.values(i?.devices||{})){let r=Xt(n).trim().toLowerCase(),a=String(n?.name||"").trim().toLowerCase();if(r===t||a===t)return n}}return null}function th(i,e,t={}){let n={battery:t.battery||null,range:t.range||null,location:t.location||null,plug:t.plug||null,charging:t.charging||null,climate:t.climate||null,primaryLock:t.lock||null,chargePower:null,chargeTimeRemaining:null,chargeState:null,chargeLimitMin:null,chargeLimitMax:null,timeToArrival:null,distanceToArrival:null,batteryTemperature:null,insideTemperature:null,outsideTemperature:null,hvacBinary:null,statusBinary:null,batterySectionEntities:[],chargingSwitches:[],chargingNumbers:[],chargingSensors:[],chargingButtons:[],chargingCoversAndLocks:[],climateControls:[],securityLocks:[],securityCovers:[],securityDoorsAndWindows:[],remoteButtons:[],otherControls:[]};for(let r of e){let a=Mt(r),o=i?.states?.[r],s=String(o?.attributes?.device_class||"").toLowerCase(),l=r.toLowerCase(),c=St(i,r).toLowerCase(),d=`${l} ${c}`;if(a==="device_tracker"){!t.location&&(!n.location||l.includes("location")&&!n.location.toLowerCase().includes("location"))&&(n.location=r);continue}if(a==="climate"&&!n.climate){n.climate=r;continue}if(a==="sensor"&&s==="battery"&&!n.battery){n.battery=r;continue}if(a==="sensor"&&!n.range&&(s==="distance"||d.includes("autonomy")||d.includes("range"))&&!d.includes("mileage")&&!d.includes("odometer")){n.range=r;continue}if(a==="binary_sensor"&&!n.plug&&(s==="plug"||d.includes("plug")||d.includes("charge_cable"))){n.plug=r;continue}if(!n.charging&&(a==="binary_sensor"&&(s==="battery_charging"||d.includes("charging"))||a==="sensor"&&l.endsWith("_charging"))){n.charging=r;continue}if(a==="sensor"&&d.includes("battery_temp")&&!n.batteryTemperature){n.batteryTemperature=r;continue}if(a==="sensor"&&d.includes("inside_temp")&&!n.insideTemperature){n.insideTemperature=r;continue}if(a==="sensor"&&d.includes("outside_temp")&&!n.outsideTemperature){n.outsideTemperature=r;continue}if(a==="binary_sensor"&&d.includes("hvac")&&!n.hvacBinary){n.hvacBinary=r;continue}if(a==="binary_sensor"&&(l.endsWith("_status")||l.endsWith("_online"))&&!n.statusBinary){n.statusBinary=r;continue}if(a==="sensor"&&(d.includes("charging_power")||d.includes("charger_power"))&&!n.chargePower){n.chargePower=r;continue}if(a==="sensor"&&(d.includes("remaining_time")||d.includes("time_to_full"))&&!n.chargeTimeRemaining){n.chargeTimeRemaining=r;continue}if(a==="sensor"&&d.includes("charge_state")&&!n.chargeState){n.chargeState=r;continue}if(a==="sensor"&&(d.includes("time_to_arrival")||d.includes("arrival_time"))&&!n.timeToArrival){n.timeToArrival=r;continue}if(a==="sensor"&&(d.includes("distance_to_arrival")||d.includes("arrival_distance"))&&!n.distanceToArrival){n.distanceToArrival=r;continue}if(a==="lock"){d.includes("charge")||d.includes("cable")?n.chargingCoversAndLocks.push(r):(n.primaryLock||(n.primaryLock=r),n.securityLocks.push(r));continue}if(a==="cover"){d.includes("charge_port")?n.chargingCoversAndLocks.push(r):n.securityCovers.push(r);continue}if(a==="binary_sensor"){d.includes("door")||d.includes("window")||s==="door"||s==="window"?n.securityDoorsAndWindows.push(r):(d.includes("user_present")||d.includes("presence"))&&n.securityLocks.push(r);continue}if(a==="number"){d.includes("charge")||d.includes("soc")?(n.chargingNumbers.push(r),!n.chargeLimitMin&&(d.includes("minimum_charge")||d.includes("min_charge")||d.includes("minimum charge")||d.includes("charge_min"))?n.chargeLimitMin=r:!n.chargeLimitMax&&(d.includes("target_charge")||d.includes("charge_limit")||d.includes("maximum_charge")||d.includes("max_charge")||d.includes("target charge")||d.includes("charge limit")||d.includes("charge_target"))&&(n.chargeLimitMax=r)):n.otherControls.push(r);continue}if(a==="switch"){d.includes("charge")?n.chargingSwitches.push(r):d.includes("defrost")||d.includes("climate")||d.includes("heater")||d.includes("hvac")?n.climateControls.push(r):d.includes("sentry")||d.includes("valet")?n.securityLocks.push(r):n.otherControls.push(r);continue}if(a==="select"){d.includes("seat")||d.includes("steering")||d.includes("cabin")||d.includes("climate")?n.climateControls.push(r):n.otherControls.push(r);continue}if(a==="button"){d.includes("charge")?n.chargingButtons.push(r):d.includes("air_conditioner")||d.includes("climate")||d.includes("hvac")?n.climateControls.push(r):n.remoteButtons.push(r);continue}a==="sensor"&&(d.includes("mileage")||d.includes("odometer")||d.includes("available_energy")||d.includes("battery")?n.batterySectionEntities.push(r):d.includes("charg")&&n.chargingSensors.push(r))}return n}function Pe(i,e){let t=e?.vehicles||{},n=t.label||null,r=Array.isArray(t.items)?t.items:[],a=new Set(e?.exclusions?.devices||[]),o=new Set(e?.exclusions?.labels||[]),s=new Set,l=m=>{let f=Zu(m);if(!s.has(f))return s.add(f),f;let b=2;for(;s.has(`${f}_${b}`);)b+=1;let _=`${f}_${b}`;return s.add(_),_},c=new Map,d=[];for(let m of r){let f=eh(i,m),b=f?.id||m.device_id||null;if(b&&(a.has(b)||ji(i,b)))continue;let _=m.name||(f?Xt(f):m.device_name)||"Vehicle",y={slug:l(m.slug||_),name:_,icon:m.icon||"mdi:car-electric",deviceId:b,deviceEntry:f,entityOverrides:m.entities||{}};b&&c.set(b,y),d.push(y)}if(n){for(let m of Object.values(i?.devices||{}))if(!(!m||ji(i,m.id)||a.has(m.id))&&!(o.size>0&&Array.isArray(m.labels)&&m.labels.some(f=>o.has(f)))&&Array.isArray(m.labels)&&m.labels.includes(n)&&!c.has(m.id)){let f=Xt(m),b={slug:l(f),name:f,icon:"mdi:car-electric",deviceId:m.id,deviceEntry:m,entityOverrides:{}};c.set(m.id,b),d.push(b)}}let u=new Set(d.map(m=>m.deviceId).filter(Boolean)),h=new Set,p=new Map;for(let[m,f]of Object.entries(i?.entities||{})){if(!f?.device_id)continue;let y=bi(i,f.device_id).find(w=>u.has(w.id))?.id||null;if(!y)continue;h.add(m);let v=m.startsWith("number.")&&/(charge|limit|target|soc)/i.test(m);mn(i,m,e,{allowDiagnostic:!0,allowConfig:v,ignoreAreaExclusions:!0})||(p.has(y)||p.set(y,[]),p.get(y).push(m))}return{vehicles:d.map(m=>{let f=m.deviceId?p.get(m.deviceId)||[]:[];for(let _ of Object.values(m.entityOverrides||{}))typeof _=="string"&&_.includes(".")&&h.add(_);let b=[...f].sort((_,y)=>St(i,_).localeCompare(St(i,y)));return{...m,entityIds:b,slots:th(i,b,m.entityOverrides)}}),vehicleEntityIdSet:h,vehicleDeviceIdSet:u}}function Ns(i,e){let t=Ne(i,e),n=Na(e,i),{vehicles:r,vehicleEntityIdSet:a}=Pe(e,i),o=it(e,i,a),s=i?.navigation?.use_navbar!==!1,l=[{title:i.title||A("views.home",t),path:"home",icon:"mdi:home",strategy:{type:"custom:mj-home-home",options:i}},{title:A("views.media",t),path:"media",icon:"mdi:speaker-multiple",subview:s,strategy:{type:"custom:mj-home-media",options:i}}];if(o&&l.push({title:A("views.energy",t),path:"energy",icon:"mdi:flash",subview:s,strategy:{type:"custom:mj-home-energy",options:i}}),r.length>0){l.push({title:A("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",subview:s,strategy:{type:"custom:mj-home-vehicles",options:i}});for(let d of r)l.push({title:d.name,path:`vehicle_${d.slug}`,icon:d.icon,subview:!0,strategy:{type:"custom:mj-home-vehicle",options:i,vehicle_slug:d.slug}})}for(let d of n)l.push({title:d.name,path:`room_${d.area_id}`,icon:d.icon||"mdi:home-outline",subview:!0,strategy:{type:"custom:mj-home-room",options:i,area_id:d.area_id}});let c=[{path:"more",titleKey:"views.more",icon:"mdi:dots-horizontal-circle-outline",strategyType:"custom:mj-home-more"},{path:"lights",titleKey:"views.lights",icon:"mdi:lightbulb-group-outline",strategyType:"custom:mj-home-lights"},{path:"climate",titleKey:"views.climate",icon:"mdi:thermostat",strategyType:"custom:mj-home-climate"},{path:"security",titleKey:"views.security",icon:"mdi:shield-home-outline",strategyType:"custom:mj-home-security"},{path:"sensors",titleKey:"views.sensors",icon:"mdi:chart-box-outline",strategyType:"custom:mj-home-sensors"},{path:"calendar",titleKey:"views.calendar",icon:"mdi:calendar-month-outline",strategyType:"custom:mj-home-calendar"},{path:"automations",titleKey:"views.automations",icon:"mdi:robot-outline",strategyType:"custom:mj-home-automations"},...Ft(e,i)?[{path:"weather",titleKey:"views.weather",icon:"mdi:weather-partly-cloudy",strategyType:"custom:mj-home-weather"}]:[],{path:"system",titleKey:"views.system",icon:"mdi:cog-outline",strategyType:"custom:mj-home-system"}];for(let d of c)l.push({title:A(d.titleKey,t),path:d.path,icon:d.icon,subview:s,strategy:{type:d.strategyType,options:i}});for(let d of["devices","batteries","updates","unavailable"])l.push({title:A(`views.${d}`,t),path:`system_${d}`,subview:!0,strategy:{type:"custom:mj-home-system-detail",options:i,detail_mode:d}});return{title:i.title||A("views.home",t),views:l}}var ih=new Set(["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"]),nh=1,rh=2,ah=4,oh=1,sh=4,lh=16384,ch=1,dh=1;function ci(i,e){return i?.states?.[e]||null}function Ps(i,e){let t=ci(i,e)?.attributes;return t?Array.isArray(t.supported_color_modes)?t.supported_color_modes.some(n=>ih.has(n)):t.brightness!==void 0:!1}function Rs(i,e){return(Number(ci(i,e)?.attributes?.supported_features||0)&ah)!==0}function Ds(i,e){return(Number(ci(i,e)?.attributes?.supported_features||0)&(nh|rh))!==0}function Os(i,e){return(Number(ci(i,e)?.attributes?.supported_features||0)&sh)!==0}function js(i,e){return(Number(ci(i,e)?.attributes?.supported_features||0)&(oh|lh))!==0}function Hs(i,e){return(Number(ci(i,e)?.attributes?.supported_features||0)&ch)!==0}function Fs(i,e){let t=ci(i,e)?.attributes?.preset_modes;return Array.isArray(t)&&t.length>0}function Bs(i,e){return(Number(ci(i,e)?.attributes?.supported_features||0)&dh)!==0}var uh={temperature:"red",humidity:"light-blue",illuminance:"purple",power:"amber",energy:"amber",current:"amber",voltage:"amber",apparent_power:"amber",reactive_power:"amber",aqi:"teal",pm25:"teal",pm10:"teal",carbon_dioxide:"teal",volatile_organic_compounds:"teal",signal_strength:"indigo",distance:"blue",duration:"blue"};function Oa(i,e){let t=Mt(e);if(t==="media_player")return"green";if(t!=="sensor")return;let n=i?.states?.[e],r=n?.attributes?.device_class;if(r){if(r==="battery"){let a=Number(n?.state);return Number.isNaN(a)?"primary":a<=20?"red":a<=45?"amber":"green"}return uh[r]}}function ce(i,e,t={}){let{useEntityNameOnly:n=!1,compact:r=!1,inlineControl:a=!0,name:o=void 0,icon:s=void 0,color:l=void 0,stateContent:c=void 0,tapAction:d=void 0,holdAction:u=void 0,visibility:h=void 0,gridOptions:p=void 0,featuresPosition:g=void 0,extraFeatures:m=void 0,numericStyle:f="buttons"}=t,b=Mt(e),_=[],y=g,v=p;b==="light"?(Ps(i,e)&&_.push({type:"light-brightness"}),r||(y=y||"bottom",v=v||{columns:6})):b==="media_player"?(js(i,e)&&_.push({type:"media-player-playback"}),!r&&Os(i,e)&&_.push({type:"media-player-volume-slider"}),r||(v=v||{columns:12},y=y||(_.length===1?"inline":"bottom"))):b==="climate"?(Hs(i,e)&&_.push({type:"target-temperature"}),!r&&a&&(y=y||"inline",v=v||{columns:12})):b==="cover"?(Rs(i,e)?_.push({type:"cover-position"}):Ds(i,e)&&_.push({type:"cover-open-close"}),!r&&a&&(y=y||"inline",v=v||{columns:12})):b==="lock"?r||(_.push({type:"lock-commands"}),a&&(y=y||"inline",v=v||{columns:12})):b==="fan"?(Fs(i,e)?_.push({type:"fan-preset-modes"}):Bs(i,e)&&_.push({type:"fan-speed"}),!r&&a&&(y=y||"inline",v=v||{columns:12})):b==="number"||b==="input_number"?r||(_.push({type:"numeric-input",style:f}),a&&(y=y||"inline",v=v||{columns:12})):b==="select"||b==="input_select"?r||(_.push({type:"select-options"}),a&&(y=y||"inline",v=v||{columns:12})):b==="vacuum"?r||(_.push({type:"vacuum-commands",commands:["start_pause","return_home"]}),a&&(y=y||"inline",v=v||{columns:12})):b==="lawn_mower"?r||(_.push({type:"lawn-mower-commands",commands:["start_pause","dock"]}),a&&(y=y||"inline",v=v||{columns:12})):b==="valve"?r||(_.push({type:"valve-open-close"}),a&&(y=y||"inline",v=v||{columns:12})):b==="water_heater"?r||(_.push({type:"water-heater-operation-modes"}),a&&(y=y||"inline",v=v||{columns:12})):b==="humidifier"&&(r||(_.push({type:"target-humidity"}),a&&(y=y||"inline",v=v||{columns:12}))),Array.isArray(m)&&m.length>0&&_.push(...m);let w={type:"tile",entity:e};b==="media_player"&&(w.show_entity_picture=!0),o!==void 0?w.name=o:n&&(w.name={type:"entity"});let S=l!==void 0?l:Oa(i,e);return s!==void 0&&(w.icon=s),S!==void 0&&(w.color=S),c!==void 0?w.state_content=c:b==="automation"&&(w.state_content="last_triggered"),_.length>0&&(w.features=_,y&&(w.features_position=y)),d!==void 0&&(w.tap_action=d),u!==void 0&&(w.hold_action=u),Array.isArray(h)&&h.length>0&&(w.visibility=h),v!==void 0&&(w.grid_options=v),w}function or(i,e,t={}){let{useEntityNameOnly:n=!1,name:r=void 0,icon:a=void 0,color:o=void 0,tapAction:s=void 0,hoursToShow:l=24,gridOptions:c={columns:6}}=t,d={type:"tile",entity:e,features_position:"bottom",features:[{type:"trend-graph",hours_to_show:l,detail:!0}],grid_options:c};r!==void 0?d.name=r:n&&(d.name={type:"entity"});let u=o!==void 0?o:Oa(i,e);return a!==void 0&&(d.icon=a),u!==void 0&&(d.color=u),s!==void 0&&(d.tap_action=s),d}function ja(i,e={}){return{type:"custom:mj-area-card",area_id:i.area_id,navigation_path:`room_${i.area_id}`,show_light_toggle:!0,show_alerts:!0,excluded_entities:e?.exclusions?.entities||[],grid_options:{columns:6,rows:2}}}function Fi(i){return{type:"picture-entity",entity:i,camera_view:"auto",show_state:!1,show_name:!0,tap_action:{action:"more-info"},grid_options:{columns:12}}}function sr(i,e,t={}){let n=e?.energy||{},r=Ot(i,e),a=r.priceEntity;if(!a)return null;let o={};r.thresholds.low&&(o.absolute_low_entity=r.thresholds.low),r.thresholds.medium&&(o.absolute_medium_entity=r.thresholds.medium),r.thresholds.high&&(o.absolute_high_entity=r.thresholds.high),r.priceLevelEntity&&(o.price_level_entity=r.priceLevelEntity),r.cheapestWindowEntity&&(o.cheapest_window_entity=r.cheapestWindowEntity),r.inCheapestWindowEntity&&(o.in_cheapest_window_entity=r.inCheapestWindowEntity);let s=n.chart_card;if(s&&s.type){let c=s.type==="custom:mj-energy-price-card",d={type:s.type,entity:a,...c?o:{},...s.options||{}};return t.fullWidth&&(d.grid_options={columns:"full"}),d}if(r.hasPriceSeries){let c={type:"custom:mj-energy-price-card",entity:a,...o};return t.fullWidth&&(c.grid_options={columns:"full"}),c}let l={type:"sensor",entity:a,graph:"line",detail:2,hours_to_show:24};return t.fullWidth&&(l.grid_options={columns:"full"}),l}function Ha(i,e){let n=Me(i,e)?.device_id;if(!n||!i?.entities||!i?.states)return null;for(let[r,a]of Object.entries(i.entities)){if(!r.startsWith("button.")||a?.device_id!==n||a?.hidden===!0||a?.hidden_by!=null||a?.disabled_by!=null||!i.states[r])continue;let o=r.toLowerCase();if(o.includes("my_position")||o.includes("favorite"))return r}return null}function vi(i,e,t={}){let r=i?.states?.[e]?.attributes?.assumed_state===!0,a=Ha(i,e);if(r||a){let o={type:"custom:mj-cover-card",entity:e,grid_options:t.gridOptions||{columns:12}};return a&&(o.my_position_entity=a),t.name&&(o.name=t.name),o}return ce(i,e,{useEntityNameOnly:t.useEntityNameOnly!==!1,inlineControl:!0,gridOptions:t.gridOptions||{columns:12}})}function di(i,e,t={}){let n={type:"custom:mj-media-player-card",entity:e,grid_options:t.gridOptions||{columns:12}};if(t.name)n.name=t.name;else if(t.useEntityNameOnly){let r=Me(i,e),a=r?.name||r?.original_name;a&&String(a).trim()&&(n.name=String(a).trim())}return Array.isArray(t.visibility)&&t.visibility.length>0&&(n.visibility=t.visibility),n}function qe(i,e="mdi:check-circle-outline"){return{type:"heading",heading:i,heading_style:"subtitle",icon:e}}function ie(i,e=void 0,t={}){let{headingStyle:n="title",navigationPath:r=void 0,tapAction:a=void 0,badges:o=void 0,visibility:s=void 0}=t,l={type:"heading",heading:i,heading_style:n};return e&&(l.icon=e),a?l.tap_action=a:r&&(l.tap_action={action:"navigate",navigation_path:r}),Array.isArray(o)&&o.length>0&&(l.badges=o),Array.isArray(s)&&s.length>0&&(l.visibility=s),l}function ui(i,e={}){return ie(i.name,i.icon||"mdi:home-outline",{headingStyle:e.headingStyle||"subtitle",navigationPath:`room_${i.area_id}`,badges:e.badges,visibility:e.visibility})}function wi(i,e,t={}){let n=i?.navigation||{};if(n.use_navbar===!1)return null;let{hasEnergy:r=!1,hasVehicles:a=!1}=t,o=`/${i.dashboard_path}`,s=[{icon:"mdi:home-outline",icon_selected:"mdi:home",label:A("views.home",e),url:`${o}/home`,match_root:!0,match_prefixes:["/room_"]},{icon:"mdi:speaker-multiple",icon_selected:"mdi:speaker-multiple",label:A("views.media",e),url:`${o}/media`}];r&&s.push({icon:"mdi:flash-outline",icon_selected:"mdi:flash",label:A("views.energy",e),url:`${o}/energy`}),a&&s.push({icon:"mdi:car-electric-outline",icon_selected:"mdi:car-electric",label:A("views.vehicles",e),url:`${o}/vehicles`,match_prefixes:["/vehicle_"]});let l=yt(i);s.push({icon:"mdi:dots-horizontal-circle-outline",icon_selected:"mdi:dots-horizontal-circle",label:A("views.more",e),url:`${o}/more`,match_prefixes:["/lights","/climate","/security","/sensors","/calendar","/automations","/weather","/system"],badge_kind:"system_attention",badge_color:"var(--warning-color, #ff9800)",...l});let c=i?.vehicles||{},d=Array.isArray(c.items)?c.items:[],u=d.map(p=>p?.device_id).filter(p=>typeof p=="string"&&p.trim().length>0),h=d.map(p=>p?.device_name).filter(p=>typeof p=="string"&&p.trim().length>0);return{type:"custom:mj-navbar-card",base_path:o,desktop_position:n.desktop_position||"left",desktop_min_width:Number(n.desktop_min_width??1024),desktop_show_labels:!0,mobile_mode:n.mobile_mode||"docked",mobile_show_labels:n.mobile_show_labels!==!1,show_media_player:n.show_media_player!==!1,media_require_area:n.media_require_area===!0,media_popup_hash:n.use_popups!==!1?"#active-media":"",excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:c.label||"vehicle",vehicle_device_ids:u,vehicle_device_names:h,routes:s}}function He(i,e,t={},n=3){let r=wi(i,e,t);return r?{type:"grid",column_span:n,cards:[r]}:null}function Ue(i,e){return{condition:"state",entity:i,state:e}}function zs(i,e){return{condition:"state",entity:i,state_not:e}}function kt(i){return{condition:"or",conditions:i}}function lr(i){return[zs(i,"unavailable"),zs(i,"unknown")]}function Jt(i,e=["on"]){if(!Array.isArray(i)||i.length===0)return[];let t=[];for(let n of i)for(let r of e)t.push(Ue(n,r));return t.length===1?t:[kt(t)]}var hh={low:"energy.threshold_low",medium:"energy.threshold_medium",high:"energy.threshold_high"};function ph(i,e,t,n){if(typeof t=="object"&&t?.name)return t.name;let r=typeof t=="object"?hh[t?.tier]:null;if(r)return A(r,n);let a=i?.entities?.[e],o=a?.device_id?i?.devices?.[a.device_id]:null,s=String(o?.name_by_user||o?.name||"").trim(),l=String(i?.states?.[e]?.attributes?.friendly_name||"").trim();if(s&&l.toLowerCase().startsWith(s.toLowerCase())){let c=l.slice(s.length).replace(/^[\s\-–:]+/,"").trim();if(c)return c.charAt(0).toUpperCase()+c.slice(1)}}function Vs(i,e){let t=Ne(i,e),n=Ot(e,i),{vehicles:r,vehicleEntityIdSet:a}=Pe(e,i),o=r.length>0,s=it(e,i,a),l=[],c=sr(e,i,{fullWidth:!0}),d=!!(c&&(c.type==="custom:mj-energy-price-card"||c.type!=="sensor"));c&&l.push({type:"grid",column_span:2,cards:d?[c]:[ie(A("sections.electricity_prices",t),"mdi:flash"),c]});let u=[];if(!d&&n.priceEntity&&e?.states?.[n.priceEntity]&&u.push(ce(e,n.priceEntity,{compact:!0,name:A("energy.current_price",t),icon:"mdi:flash",color:"primary",gridOptions:{columns:6}})),n.cheapestWindowEntity&&e?.states?.[n.cheapestWindowEntity]){let f=!!(n.inCheapestWindowEntity&&e?.states?.[n.inCheapestWindowEntity]?.state==="on")||!!e?.states?.[n.cheapestWindowEntity]?.attributes?.is_active_now;u.push(ce(e,n.cheapestWindowEntity,{compact:!0,name:f?A("energy.cheapest_window_now",t):A("energy.cheapest_window",t),icon:f?"mdi:leaf":"mdi:clock-fast",color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:lr(n.cheapestWindowEntity)}))}n.remainingLowestEntity&&e?.states?.[n.remainingLowestEntity]&&u.push(ce(e,n.remainingLowestEntity,{compact:!0,name:A("energy.lowest_remaining_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayLowestEntity&&e?.states?.[n.todayLowestEntity]&&u.push(ce(e,n.todayLowestEntity,{compact:!0,name:A("energy.lowest_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.todayHighestEntity&&e?.states?.[n.todayHighestEntity]&&u.push(ce(e,n.todayHighestEntity,{compact:!0,name:A("energy.highest_today",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6}})),n.tomorrowLowestEntity&&e?.states?.[n.tomorrowLowestEntity]&&u.push(ce(e,n.tomorrowLowestEntity,{compact:!0,name:A("energy.lowest_tomorrow",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:lr(n.tomorrowLowestEntity)})),n.tomorrowHighestEntity&&e?.states?.[n.tomorrowHighestEntity]&&u.push(ce(e,n.tomorrowHighestEntity,{compact:!0,name:A("energy.highest_tomorrow",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:lr(n.tomorrowHighestEntity)})),u.length>0&&l.push({type:"grid",cards:[ie(A("energy.daily_highlights",t),"mdi:calendar-today"),...u]});let h=n.thresholdItems,p=n.relatedEntities,g=[];for(let f of h){let b=typeof f=="string"?f:f?.entity;if(!b||!e?.states?.[b])continue;let _=ph(e,b,f,t);g.push(ce(e,b,{name:_,useEntityNameOnly:_===void 0,color:typeof f=="object"?f.color:void 0}))}for(let f of p)!f||!e?.states?.[f]||g.push(ce(e,f));if(g.length>0&&l.push({type:"grid",cards:[ie(A("energy.price_thresholds",t),"mdi:tune-vertical"),...g]}),l.length===0){let f=Da(e,i,a);f.length>0?l.push({type:"grid",column_span:2,cards:[ie(A("energy.power_and_energy",t),"mdi:flash"),...f.map(b=>or(e,b,{gridOptions:{columns:6}}))]}):l.push({type:"grid",cards:[qe(A("sections.electricity_prices",t),"mdi:flash-off")]})}let m=He(i,t,{hasEnergy:s,hasVehicles:o},2);return m&&l.push(m),{title:A("views.energy",t),path:"energy",icon:"mdi:flash",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function qs(i,e,t){let n=[],r=e?.navigation?.use_popups!==!1,a=Ls(i,e);for(let c of a)n.push({type:"entity",entity:c,show_name:!0,show_state:!0,show_entity_picture:!0,tap_action:{action:"more-info"}});let o=Ft(i,e);o&&n.push({type:"entity",entity:o,color:"blue",show_name:!1,show_state:!0,state_content:["state","temperature"],tap_action:r?{action:"navigate",navigation_path:"#weather"}:{action:"navigate",navigation_path:"weather"},hold_action:{action:"navigate",navigation_path:"weather"}});let s=e?.home?.house_mode_entity,l=Array.isArray(e?.home?.quick_scenes)&&e.home.quick_scenes.length>0;return s&&i?.states?.[s]&&n.push({type:"entity",entity:s,color:"purple",show_name:!1,show_state:!0,tap_action:r&&l?{action:"navigate",navigation_path:"#house-mode"}:{action:"more-info"}}),n}function Ze(i){return i?.navigation?.use_popups!==!1}function Ct(i,e,t,n,r={}){let a={type:"custom:mj-popup-card",hash:i,name:e,icon:t,width_desktop:r.widthDesktop||"580px",cards:n};return Array.isArray(r.subButtons)&&r.subButtons.length>0&&(a.sub_buttons=r.subButtons),a}function Bi(i,e=3){let t=(i||[]).filter(Boolean);return t.length===0?null:{type:"grid",column_span:e,cards:t}}function Us(i,e,t){if(!Ze(e))return null;let n=sr(i,e,{fullWidth:!0});return n?Ct("#energy",A("sections.electricity_prices",t),"mdi:flash",[n],{widthDesktop:"680px",subButtons:[{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"energy"}}]}):null}function cr(i,e,t,n,r={}){if(!Ze(e)||!Array.isArray(n)||n.length===0)return null;let a=r.includeFullViewButton!==!1,o=e?.lighting?.all_lights_entity,s=o&&i?.states?.[o]?o:n,l=[{...qe(A("lights.all_off",t),"mdi:lightbulb-off-outline"),visibility:[{condition:"and",conditions:n.map(m=>({condition:"state",entity:m,state_not:"on"}))}]}],{floorSections:c,unassignedAreaGroups:d,unassignedEntities:u}=yi(i,n,e),h=m=>{let f=Jt(m.entities,["on"]);l.push(ui(m.area,{headingStyle:"subtitle",visibility:f})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:f,cards:m.entities.map(b=>ce(i,b,{useEntityNameOnly:!0,featuresPosition:"bottom",visibility:[Ue(b,"on")]}))})},p=c.length>0;for(let m of c){let f=m.areaGroups.flatMap(_=>_.entities),b=Jt(f,["on"]);l.push(ie(m.floor.name,Qt(m.floor),{headingStyle:"title",visibility:b}));for(let _ of m.areaGroups)h(_)}if(d.length>0){if(p){let m=d.flatMap(f=>f.entities);l.push(ie(A("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Jt(m,["on"])}))}for(let m of d)h(m)}if(u.length>0){let m=Jt(u,["on"]);l.push(ie(A("lights.unassigned",t),"mdi:lightbulb-group-outline",{headingStyle:p?"title":"subtitle",visibility:m})),l.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:m,cards:u.map(f=>ce(i,f,{featuresPosition:"bottom",visibility:[Ue(f,"on")]}))})}let g=[{name:A("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:s}}}];return a&&g.push({name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"lights"}}),Ct("#active-lights",A("sections.active_lights",t),"mdi:lightbulb-on",l,{widthDesktop:"820px",subButtons:g})}function Ws(i,e,t,n){if(!Ze(e)||!Array.isArray(n)||n.length===0)return null;let r=new Map;for(let o of n){let s=i?.states?.[o]?.attributes?.device_class==="tv",l=pt(i,o);s&&l&&(r.has(l)||r.set(l,[]),r.get(l).push(o))}let a=n.map(o=>{let s=i?.states?.[o]?.attributes?.device_class==="tv",c=(s?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(u=>Ue(o,u)),d=[kt(c)];if(!s){let u=pt(i,o),h=u?r.get(u)||[]:[];h.length>0&&d.push({condition:"not_tv_passthrough",entity:o,same_area_tvs:h})}return di(i,o,{gridOptions:{columns:12},visibility:d})});return Ct("#active-media",A("sections.playing_now",t),"mdi:speaker-play",a,{widthDesktop:"580px",subButtons:[{name:A("actions.pause_all",t),icon:"mdi:pause",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:n}}},{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"media"}}]})}function Ks(i,e,t,n){if(!Ze(e)||!Array.isArray(n)||n.length===0)return null;let r=[],{floorSections:a,unassignedAreaGroups:o,unassignedEntities:s}=yi(i,n,e),l=d=>{r.push(ui(d.area,{headingStyle:"subtitle"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:d.entities.map(u=>vi(i,u,{useEntityNameOnly:!0}))})},c=a.length>0;for(let d of a){r.push(ie(d.floor.name,Qt(d.floor),{headingStyle:"title"}));for(let u of d.areaGroups)l(u)}if(o.length>0){c&&r.push(ie(A("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title"}));for(let d of o)l(d)}return s.length>0&&(c&&r.push(ie(A("sections.blinds",t),"mdi:blinds",{headingStyle:"title"})),r.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:s.map(d=>vi(i,d,{useEntityNameOnly:!1}))})),Ct("#covers",A("sections.blinds",t),"mdi:blinds",r,{widthDesktop:"640px",subButtons:[{name:A("actions.open_all",t),icon:"mdi:blinds-open",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.open_cover",target:{entity_id:n},confirmation:{text:A("confirm.open_all_blinds",t)}}},{name:A("actions.close_all",t),icon:"mdi:blinds",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.close_cover",target:{entity_id:n},confirmation:{text:A("confirm.close_all_blinds",t)}}}]})}function Gs(i,e,t,n){if(!Ze(e)||!Array.isArray(n)||n.length===0)return null;let r=new Set(n.map(d=>Me(i,d)?.device_id).filter(Boolean)),a=new Map,o=new Map;if(i&&r.size>0){let d=rr(i,e);for(let h of d){let p=Me(i,h)?.device_id;p&&r.has(p)&&(a.has(p)||a.set(p,[]),a.get(p).push(h))}let u=de(i,"button",e);for(let h of u){let p=Me(i,h)?.device_id;p&&r.has(p)&&h.toLowerCase().includes("siren")&&o.set(p,h)}}let s=[];for(let d of n){let h=Me(i,d)?.device_id,p=pt(i,d),g=p?i?.areas?.[p]:null,m=g?.name||i?.states?.[d]?.attributes?.friendly_name||d,b=((h?a.get(h):null)||[]).slice(0,4).map(y=>({type:"entity",entity:y,show_state:!1,tap_action:{action:"more-info"}})),_=h?o.get(h):null;if(_){let y=i?.states?.[_]?.attributes?.friendly_name||A("security.siren",t);b.push({type:"button",icon:"mdi:bullhorn-outline",text:y,tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:_},confirmation:{text:A("confirm.siren",t,{name:y})}}})}s.push({type:"vertical-stack",cards:[ie(m,"mdi:cctv",{headingStyle:"subtitle",navigationPath:g?`room_${g.area_id}`:void 0,badges:b}),Fi(d)]})}let l=s.length>1,c=[{type:"grid",columns:1,columns_md:l?2:1,columns_lg:l?2:1,square:!1,cards:s}];return Ct("#cameras",A("sections.cameras",t),"mdi:cctv",c,{widthDesktop:l?"860px":"680px",subButtons:[{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"security"}}]})}function Ys(i,e,t,n){if(!Ze(e)||!Array.isArray(n))return null;let r=n.filter(o=>{let s=o?.slots||{},l=(s.climateControls||[]).find(c=>c.startsWith("button.")&&i?.states?.[c]);return!!(s.climate&&i?.states?.[s.climate]||l)});if(r.length<2)return null;let a=[];for(let o of r){let s=o.slots;if(a.push(ie(o.name,o.icon,{headingStyle:"subtitle",navigationPath:`vehicle_${o.slug}`})),s.climate&&i?.states?.[s.climate])a.push(ce(i,s.climate,{useEntityNameOnly:!0,inlineControl:!0}));else{let l=(s.climateControls||[]).find(c=>c.startsWith("button.")&&i?.states?.[c]);if(l){let c=A("confirm.preheat_vehicle",t,{name:o.name});a.push({...ce(i,l,{useEntityNameOnly:!0,compact:!0}),tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:l},confirmation:{text:c}},icon_tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:l},confirmation:{text:c}}})}}}return Ct("#vehicle-preheat",A("sections.preheat_vehicles",t),"mdi:car-defrost-front",a,{widthDesktop:"540px",subButtons:[{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"vehicles"}}]})}function Xs(i,e,t){if(!Ze(e))return null;let n=e?.home?.house_mode_entity,r=Array.isArray(e?.home?.quick_scenes)?e.home.quick_scenes.filter(o=>!!i?.states?.[o]):[];if(!n||!i?.states?.[n]||r.length===0)return null;let a=[ce(i,n,{inlineControl:!0,gridOptions:{columns:12}}),ie(A("sections.quick_scenes",t),"mdi:palette-outline",{headingStyle:"subtitle"}),{type:"grid",columns:2,columns_md:3,columns_lg:3,square:!1,cards:r.map(o=>ce(i,o,{compact:!0}))}];return Ct("#house-mode",A("sections.house_mode",t),"mdi:home-switch-outline",a,{widthDesktop:"520px"})}function Qs(i,e,t,n,r){if(!Ze(n))return null;let a=t.length>0?[{type:"custom:mj-devices-card",area_id:e.area_id,low_battery_threshold:Number(n?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,...$i(n),excluded_devices:n?.exclusions?.devices||[],excluded_labels:n?.exclusions?.labels||[],grid_options:{columns:12}}]:[qe(A("rooms.no_devices",r),"mdi:devices")];return Ct("#room-devices",A("rooms.devices_in_area",r,{area:e.name}),"mdi:devices",a,{widthDesktop:"600px"})}function Js(i,e,t,n,r,a){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=yi(i,n,e),c=[],d=(p,g)=>ce(i,p,{useEntityNameOnly:g,compact:!0,color:a,visibility:[r.length===1?Ue(p,r[0]):{condition:"state",entity:p,state:r}]}),u=p=>{let g=Jt(p.entities,r);c.push(ui(p.area,{headingStyle:"subtitle",visibility:g})),c.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:g,cards:p.entities.map(m=>d(m,!0))})},h=o.length>0;for(let p of o){let g=p.areaGroups.flatMap(f=>f.entities),m=Jt(g,r);c.push(ie(p.floor.name,Qt(p.floor),{headingStyle:"title",visibility:m}));for(let f of p.areaGroups)u(f)}if(s.length>0){if(h){let p=s.flatMap(g=>g.entities);c.push(ie(A("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Jt(p,r)}))}for(let p of s)u(p)}if(l.length>0){let p=Jt(l,r);c.push(ie(A("rooms.other_areas",t),"mdi:home-outline",{headingStyle:h?"title":"subtitle",visibility:p})),c.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:p,cards:l.map(g=>d(g,!1))})}return c}function Zs(i,e,t,n){if(!Ze(e)||!Array.isArray(n)||n.length===0)return null;let r=["on","open","unlocked"],a=Js(i,e,t,n,r,"red"),o={...qe(A("security.all_secured",t),"mdi:shield-check"),visibility:[{condition:"and",conditions:n.map(s=>({condition:"state",entity:s,state_not:r}))}]};return Ct("#security-perimeter",A("security.doors_and_safety",t),"mdi:shield-home-outline",[o,...a],{widthDesktop:"680px"})}function el(i,e,t,n){if(!Ze(e)||!Array.isArray(n)||n.length===0)return null;let r=Js(i,e,t,n,["on"],"amber"),a={...qe(A("security.all_quiet",t),"mdi:motion-sensor-off"),visibility:[{condition:"and",conditions:n.map(o=>({condition:"state",entity:o,state_not:"on"}))}]};return Ct("#security-activity",A("security.indoor_activity",t),"mdi:motion-sensor",[a,...r],{widthDesktop:"680px"})}function tl(i,e,t){return!Ze(e)||!Ft(i,e)?null:Ct("#weather",A("views.weather",t),"mdi:weather-partly-cloudy",[{type:"custom:mj-weather-card",entity:"",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],mode:"compact",outdoor_entities:e?.weather?.outdoor_entities||[],outdoor_area_ids:e?.weather?.outdoor_area_ids||[],excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",grid_options:{columns:12}}],{widthDesktop:"780px",subButtons:[{name:A("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"weather"}}]})}var mh=new Set(["garage","gate","door"]);function gh(i,e,t,n){if(!t.length)return[];let r=new Set(t.map(o=>Me(i,o)?.device_id).filter(Boolean));return r.size===0?[]:de(i,"binary_sensor",e,{excludedVehicleEntitySet:n}).filter(o=>{let s=Me(i,o);if(!s?.device_id||!r.has(s.device_id))return!1;let l=o.toLowerCase(),c=i?.states?.[o]?.attributes?.device_class||"";return l.includes("sleep")||l.includes("online")||l.includes("connectivity")?!1:["motion","occupancy","presence","moving","sound"].includes(c)||l.endsWith("_person")||l.endsWith("_vehicle")||l.endsWith("_animal")||l.endsWith("_motion")})}function fh(i,e,t){let{houseLightEntities:n,houseMediaEntities:r,houseCoverEntities:a,houseClimateEntities:o,houseCameraEntities:s,cameraDetectionEntities:l,houseCalendarEntities:c,houseAlertEntities:d,vehicles:u,vehicleDiscovery:h}=t,p=Ot(i,e),g=Ze(e),m=[];if(n.length>0&&m.push({kind:"active_lights",entities:n,master_entity:e?.lighting?.all_lights_entity||null,always_show:!0,navigation_path:g?"#active-lights":"lights",inactive_navigation_path:"lights"}),r.length>0&&m.push({kind:"active_media",entities:r,navigation_path:g?"#active-media":"media"}),e?.home?.show_attention_section!==!1&&(d.length>0&&m.push({kind:"alerts",entities:d,navigation_path:"security"}),Ft(i,e)&&m.push({kind:"weather_alerts",home_weather_entity:e?.weather?.entity||null,locations:e?.weather?.locations||[],min_level:e?.weather?.home_alert_min_level||"yellow",excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",navigation_path:g?"#weather":"weather",hold_navigation_path:"weather"}),m.push({kind:"system_attention",...yt(e,h)})),u.length>0){let x=u.map(E=>({name:E.name,slug:E.slug,icon:E.icon,battery:E.slots?.battery||null,location:E.slots?.location||null,plug:E.slots?.plug||null,charging:E.slots?.charging||null,charge_limit_min:E.slots?.chargeLimitMin||null,time_to_arrival:E.slots?.timeToArrival||null,distance_to_arrival:E.slots?.distanceToArrival||null,climate:E.slots?.climate||null,lock:E.slots?.primaryLock||null,doors_windows:E.slots?.securityDoorsAndWindows||[]}));m.push({kind:"vehicles_attention",vehicles:x,low_battery_threshold:Number(e?.home?.ev_low_battery_threshold??35),price_level_entity:p.priceLevelEntity||null,in_cheapest_window_entity:p.inCheapestWindowEntity||null});let M=zo(i,e),k=u.map(E=>{let L=E.slots||{},$=(L.climateControls||[]).find(N=>N.startsWith("button.")&&i?.states?.[N]);return{name:E.name,slug:E.slug,location:L.location||null,climate:L.climate||null,hvac_binary:L.hvacBinary||null,preheat_button:$||null}});M&&k.some(E=>E.climate||E.preheat_button)&&m.push({kind:"vehicle_preheat",weather_entity:M,temp_threshold:Number(e?.home?.preheat_temp_threshold??5),morning_start:e?.home?.preheat_morning_start||"05:30",morning_end:e?.home?.preheat_morning_end||"09:30",calendar_window_minutes:Number(e?.home?.preheat_calendar_window_minutes??90),calendar_entities:c,vehicles:k,navigation_path:g?"#vehicle-preheat":"vehicles"})}c.length>0&&m.push({kind:"calendar",entities:c,navigation_path:"calendar"}),o.length>0&&m.push({kind:"heating",entities:o,navigation_path:"climate"}),p.priceEntity&&i?.states?.[p.priceEntity]&&m.push({kind:"energy_price",entity:p.priceEntity,price_level_entity:p.priceLevelEntity||null,remaining_lowest_entity:p.remainingLowestEntity||null,cheapest_window_entity:p.cheapestWindowEntity||null,in_cheapest_window_entity:p.inCheapestWindowEntity||null,navigation_path:g?"#energy":"energy",hold_navigation_path:"energy"});let f=new Set(e?.weather?.outdoor_entities||[]),b=new Set(e?.weather?.outdoor_area_ids||[]),_=Wt(i,e),y=new Set((_?.locations||[]).map(x=>Me(i,x.entityId)?.device_id).filter(Boolean)),v=de(i,"sensor",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}).filter(x=>{if(f.has(x))return!1;let M=Me(i,x);if(M?.device_id&&y.has(M.device_id))return!1;let k=pt(i,x);if(k&&b.has(k))return!1;let E=String(i?.states?.[x]?.attributes?.device_class||"").toLowerCase();return["pm25","aqi","carbon_dioxide","humidity"].includes(E)}),w=de(i,"fan",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet});v.length>0&&m.push({kind:"indoor_air",entities:v,fan_entities:w,pm25_threshold:Number(e?.home?.air_quality_pm25_threshold??25),co2_threshold:Number(e?.home?.air_quality_co2_threshold??1e3),humidity_threshold:Number(e?.home?.high_humidity_threshold??72)});let S=[...w,...de(i,"vacuum",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}),...de(i,"lawn_mower",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet})];S.length>0&&m.push({kind:"active_appliances",entities:S}),a.length>0&&m.push({kind:"covers",entities:a,navigation_path:g?"#covers":"climate"}),s.length>0&&m.push({kind:"cameras",entities:s,detection_entities:l,navigation_path:g?"#cameras":"security",hold_navigation_path:"security"});let T=Array.isArray(e?.home?.quick_launcher)?e.home.quick_launcher:[];return T.length>0&&m.push(...T),m.length===0?null:{type:"grid",column_span:3,cards:[{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:e?.exclusions?.entities||[],items:m,grid_options:{columns:"full"}}]}}function _h(i,e,t){let{floorGroups:n,unassignedAreas:r}=Pa(i,e),a=[];for(let o of n){let s=o.floor;a.push({type:"grid",column_span:3,cards:[ie(s.name,Qt(s)),...o.areas.map(l=>ja(l,e))]})}return r.length>0&&a.push({type:"grid",column_span:3,cards:[ie(A("rooms.other_areas",t),"mdi:home-group"),...r.map(o=>ja(o,e))]}),a.length===0&&a.push({type:"grid",column_span:3,cards:[qe(A("rooms.no_areas",t),"mdi:floor-plan")]}),a}function il(i,e){let t=Ne(i,e),n=Pe(e,i),{vehicles:r,vehicleEntityIdSet:a}=n,o={excludedVehicleEntitySet:a},s=Hi(e,i,a),l=ir(e,i,a),c=de(e,"cover",i,o).filter(v=>{let w=String(e?.states?.[v]?.attributes?.device_class||"").toLowerCase();return!mh.has(w)}),d=de(e,"climate",i,o),u=de(e,"camera",i,o),h=gh(e,i,u,a),p=de(e,"calendar",i,o),g=nr(e,i,a),m=it(e,i,a),f=r.length>0,b=fh(e,i,{houseLightEntities:s,houseMediaEntities:l,houseCoverEntities:c,houseClimateEntities:d,houseCameraEntities:u,cameraDetectionEntities:h,houseCalendarEntities:p,houseAlertEntities:g,vehicles:r,vehicleDiscovery:n,vehicleEntityIdSet:a}),_=_h(e,i,t),y=Bi([wi(i,t,{hasEnergy:m,hasVehicles:f}),Us(e,i,t),cr(e,i,t,s),Ws(e,i,t,l),Ks(e,i,t,c),Gs(e,i,t,u),Ys(e,i,t,r),Xs(e,i,t),tl(e,i,t)],3);return{title:i.title||A("views.home",t),path:"home",icon:"mdi:home",type:"sections",max_columns:3,header:{layout:"start",badges_position:"bottom",badges_wrap:"scroll"},badges:qs(e,i,t),sections:[b,..._,y].filter(Boolean)}}function Bt(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function nl(i,e){let t=Ne(i,e),n=Pe(e,i),{vehicles:r,vehicleEntityIdSet:a}=n,o={excludedVehicleEntitySet:a},s=it(e,i,a),l=r.length>0,c=Hi(e,i,a).length,d=de(e,"climate",i,o).length+de(e,"cover",i,o).length+de(e,"fan",i,o).length+de(e,"humidifier",i,o).length+de(e,"water_heater",i,o).length,u=de(e,"camera",i,o).length+de(e,"lock",i,o).length+de(e,"valve",i,o).length+nr(e,i,a).length,h=de(e,"sensor",i,o).length,p=de(e,"automation",i).length,g=tr(e,i),m=ar(e,i,n),f=yt(i,n),b=[];m.lowBatteryEntities.length>0&&b.push(A("system.short_batteries",t,{count:m.lowBatteryEntities.length})),m.pendingUpdateEntities.length>0&&b.push(A("system.short_updates",t,{count:m.pendingUpdateEntities.length})),m.unavailableEntities.length>0&&b.push(A("system.short_unavailable",t,{count:m.unavailableEntities.length}));let _=Object.keys(e?.states||{}).find(E=>E.startsWith("sensor.")&&E.includes("backup")&&E.includes("manager_state")),y=!!(_&&e?.states?.[_]?.state==="error"),v=m.lowBatteryEntities.length+m.pendingUpdateEntities.length+m.unavailableEntities.length+(y?1:0),w=v>0,S=[ie(A("more.sections_title",t),"mdi:view-grid-outline"),Bt(A("views.lights",t),A("more.lights_summary",t,{count:c}),"mdi:lightbulb-group-outline","amber","lights"),Bt(A("views.climate",t),A("more.climate_summary",t,{count:d}),"mdi:thermostat","red","climate"),Bt(A("views.security",t),A("more.security_summary",t,{count:u}),"mdi:shield-home-outline","blue","security"),Bt(A("views.sensors",t),A("more.sensors_summary",t,{count:h}),"mdi:chart-box-outline","teal","sensors"),Bt(A("views.calendar",t),A("more.calendar_summary",t),"mdi:calendar-month-outline","purple","calendar"),Bt(A("views.automations",t),A("more.automations_summary",t,{count:p}),"mdi:robot-outline","primary","automations")],T=Ft(e,i);T&&S.push(Bt(A("views.weather",t),A("more.weather_summary",t),"mdi:weather-partly-cloudy","blue","weather",12,{liveMetric:"weather",liveConfig:{weather_entity:T,home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],home_alert_min_level:i?.weather?.home_alert_min_level||"yellow",excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle"}}));let x=[ie(A("system.quick_access",t),"mdi:wrench-outline"),Bt(A("views.system",t),w?b.length>0?b.slice(0,2).join(" \xB7 "):A("system.backup_attention",t):A("system.all_healthy",t),"mdi:cog-outline",w?m.lowBatteryEntities.length>0||y?"red":"orange":"green","system",12,{...w?{showBadge:!0,badgeColor:m.lowBatteryEntities.length>0||y?"red":"orange",badgeCount:v}:{},liveMetric:"system_summary",liveConfig:f}),Bt(A("views.devices",t),A("system.devices_count",t,{count:g.length}),"mdi:devices","primary","system_devices",12),Bt(A("system.open_settings",t),A("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard",12)],M=[{type:"grid",column_span:1,cards:S},{type:"grid",column_span:1,cards:x}],k=He(i,t,{hasEnergy:s,hasVehicles:l},2);return k&&M.push(k),{title:A("views.more",t),path:"more",icon:"mdi:dots-horizontal-circle-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:M}}function rl(i,e){return e.map(t=>t.startsWith("scene.")||t.startsWith("script.")?{type:"custom:mj-scene-card",entity:t,grid_options:{columns:6}}:ce(i,t,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))}function al(i,e,t){let n=Ne(i,e),r=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},{vehicles:a,vehicleEntityIdSet:o}=Pe(e,i),s=it(e,i,o),l=a.length>0,c=i?.lighting?.all_lights_entity||null,d=$s(e,t,i,{excludedVehicleEntitySet:o}).filter(H=>H!==c),u=[],h=[],p=[],g=[],m=[],f=[],b=[],_=[],y=[],v=[],w=[];for(let H of d){let q=Mt(H),G=H.toLowerCase();q==="light"?u.push(H):q==="scene"||q==="script"||q==="input_boolean"||q==="switch"&&G.includes("adaptive_lighting")?h.push(H):q==="climate"||q==="humidifier"||q==="water_heater"?p.push(H):q==="cover"?g.push(H):q==="fan"?m.push(H):q==="media_player"?f.push(H):q==="camera"?b.push(H):q==="button"?v.push(H):Ts(e,H)?_.push(H):As(e,H)?y.push(H):(q==="switch"||q==="lock"||q==="valve"||q==="vacuum"||q==="lawn_mower"||q==="select"||q==="number")&&w.push(H)}let S=new Set;for(let H of g){let q=Ha(e,H);q&&S.add(q)}let T=H=>new Set(H.map(q=>Me(e,q)?.device_id).filter(Boolean)),x=T([...p,...g,...m]),M=T(f),k=T(b),E=[],L=[],$=[],N=[];for(let H of v){if(S.has(H))continue;let q=Me(e,H)?.device_id,G=H.toLowerCase();q&&x.has(q)||G.includes("blind")||G.includes("cover")?E.push(H):q&&M.has(q)||G.includes("song")||G.includes("media")?L.push(H):q&&k.has(q)||G.includes("siren")||G.includes("camera")?$.push(H):N.push(H)}let I=[],P=[];for(let H of w){let q=Me(e,H)?.device_id;q&&x.has(q)?I.push(H):P.push(H)}let D=new Set(h.filter(H=>H.startsWith("scene.")).map(H=>H.split(".")[1])),R=h.filter(H=>H.startsWith("script.")?!D.has(H.split(".")[1]):!0),V=Ra(e,u,i?.lighting?.priority_labels),X=[];if(V.length>0){let H=V.length>1?[{type:"button",text:A("rooms.turn_off_area_lights",n),icon:"mdi:lightbulb-off-outline",visibility:[kt(V.map(G=>Ue(G,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:V}}}]:void 0,q=[ie(A("rooms.lights",n),"mdi:lightbulb-group-outline",{badges:H}),...V.map(G=>ce(e,G,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))];R.length>0&&q.push(...rl(e,R)),X.push({type:"grid",cards:q})}else R.length>0&&X.push({type:"grid",cards:[ie(A("lights.scenes",n),"mdi:palette-outline"),...rl(e,R)]});if(p.length+g.length+m.length+I.length+E.length>0){let q=p.length+m.length>=2?{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}:{useEntityNameOnly:!0,inlineControl:!0},G=[ie(A("rooms.climate_and_comfort",n),"mdi:thermostat"),...p.map(ne=>ce(e,ne,q)),...g.map(ne=>vi(e,ne,{useEntityNameOnly:!0})),...m.map(ne=>ce(e,ne,q)),...I.map(ne=>{let ge=ne.startsWith("select.");return ce(e,ne,{useEntityNameOnly:!0,compact:!ge,featuresPosition:ge?"bottom":void 0,gridOptions:{columns:6}})}),...E.map(ne=>ce(e,ne,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];X.push({type:"grid",cards:G})}if(f.length+L.length>0){let H=[ie(A("rooms.media",n),"mdi:speaker"),...f.map(q=>di(e,q,{useEntityNameOnly:!0,gridOptions:{columns:12}})),...L.map(q=>ce(e,q,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];X.push({type:"grid",cards:H})}if(b.length>0||$.length>0||_.length>0||y.length>0){let H=b.length>0?A("rooms.cameras_and_sensors",n):A("rooms.environment",n),q=[ie(H,b.length>0?"mdi:cctv":"mdi:chart-line"),...b.map(G=>Fi(G)),...$.map(G=>ce(e,G,{useEntityNameOnly:!0,compact:!0,color:"orange",gridOptions:{columns:6}})),..._.map(G=>or(e,G,{useEntityNameOnly:!0})),...y.map(G=>ce(e,G,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];X.push({type:"grid",cards:q})}if(P.length>0||N.length>0){let H=[ie(A("rooms.switches_and_controls",n),"mdi:toggle-switch-outline"),...P.map(q=>ce(e,q,{useEntityNameOnly:!0,inlineControl:!0})),...N.map(q=>ce(e,q,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];X.push({type:"grid",cards:H})}let Q=Cs(e,t,i),F=Ze(i);i?.rooms?.show_device_shortcut!==!1&&Q.length>0&&(F?X.push({type:"grid",cards:[ie(A("rooms.devices",n),"mdi:devices"),{type:"custom:mj-nav-tile-card",title:A("rooms.devices_in_area",n,{area:r.name}),subtitle:A("system.devices_count",n,{count:Q.length}),icon:"mdi:devices",color:"primary",navigation_path:"#room-devices",grid_options:{columns:12}}]}):X.push({type:"grid",cards:[ie(A("rooms.devices",n),"mdi:devices"),{type:"custom:mj-devices-card",area_id:r.area_id,low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,...$i(i),excluded_devices:i?.exclusions?.devices||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:12}}]})),X.length===0&&X.push({type:"grid",cards:[qe(A("rooms.no_entities",n),r.icon||"mdi:home-outline")]});let J=Bi([wi(i,n,{hasEnergy:s,hasVehicles:l}),F&&i?.rooms?.show_device_shortcut!==!1&&Q.length>0?Qs(e,r,Q,i,n):null],3);return J&&X.push(J),{title:r.name,path:`room_${t}`,icon:r.icon||"mdi:home-outline",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:X}}function hi(i,e,t,n=null){return{hasEnergy:it(i,e,n),hasVehicles:t.length>0}}function Fa(i,e,t,n,r,a={}){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:l}=yi(i,e,t),c=Number(a.columnSpan??3),d=[];for(let u of o){let h=[ie(u.floor.name,Qt(u.floor))];for(let p of u.areaGroups){h.push(ui(p.area,{headingStyle:"subtitle"}));for(let g of p.entities)h.push(r(g,!0))}d.push({type:"grid",column_span:c,cards:h})}if(s.length>0){let u=[ie(A("rooms.other_areas",n),"mdi:home-group")];for(let h of s){u.push(ui(h.area,{headingStyle:"subtitle"}));for(let p of h.entities)u.push(r(p,!0))}d.push({type:"grid",column_span:c,cards:u})}return l.length>0&&d.push({type:"grid",column_span:c,cards:[ie(a.title||A("rooms.other_areas",n),a.icon||"mdi:home-outline"),...l.map(u=>r(u,!1))]}),d}function ol(i,e){let t=Ne(i,e),{vehicles:n,vehicleEntityIdSet:r}=Pe(e,i),a={excludedVehicleEntitySet:r},o=Hi(e,i,r),s=de(e,"scene",i,a),l=i?.lighting?.all_lights_entity,c=l&&e?.states?.[l]?l:o,d=[];if(o.length>0){let b=o.map(_=>Ue(_,"on"));d.push({type:"grid",column_span:3,visibility:[kt(b)],cards:[ie(A("sections.active_lights",t),"mdi:lightbulb-on-outline",{badges:[{type:"button",text:A("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:c}}}]}),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:[{kind:"active_lights",entities:o,master_entity:l||"",navigation_path:Ze(i)?"#active-lights":"lights"}],grid_options:{columns:"full"}}]})}if(s.length>0){let b=s.map(_=>{let y=pt(e,_),v=y&&e?.areas?.[y]?.name?e.areas[y].name:"",w={type:"custom:mj-scene-card",entity:_,grid_options:{columns:6}};return v&&(w.subtitle=v),w});d.push({type:"grid",column_span:3,cards:[ie(A("lights.scenes",t),"mdi:palette-outline"),...b]})}let{floorSections:u,unassignedAreaGroups:h,unassignedEntities:p}=yi(e,o,i),g=b=>{let _=b.entities.length>1?[{type:"button",text:A("rooms.turn_off_area_lights",t),icon:"mdi:lightbulb-off-outline",visibility:[kt(b.entities.map(y=>Ue(y,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:b.entities}}}]:void 0;return[ui(b.area,{headingStyle:"subtitle",badges:_}),...b.entities.map(y=>ce(e,y,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))]};for(let b of u){let _=[ie(b.floor.name,Qt(b.floor)),...b.areaGroups.flatMap(g)];d.push({type:"grid",column_span:3,cards:_})}h.length>0&&d.push({type:"grid",column_span:3,cards:[ie(A("rooms.other_areas",t),"mdi:home-group"),...h.flatMap(g)]}),p.length>0&&d.push({type:"grid",column_span:3,cards:[ie(A("lights.unassigned",t),"mdi:lightbulb-group-outline"),...p.map(b=>ce(e,b,{featuresPosition:"bottom",gridOptions:{columns:6}}))]}),d.length===0&&d.push({type:"grid",column_span:3,cards:[qe(A("lights.no_lights",t),"mdi:lightbulb-off-outline")]});let m=cr(e,i,t,o,{includeFullViewButton:!1}),f=Bi([wi(i,t,hi(e,i,n,r)),m],3);return f&&d.push(f),{title:A("views.lights",t),path:"lights",icon:"mdi:lightbulb-group-outline",type:"sections",max_columns:3,dense_section_placement:!0,sections:d}}function sl(i,e){let t=Ne(i,e),{vehicles:n,vehicleEntityIdSet:r}=Pe(e,i),a={excludedVehicleEntitySet:r},o=[...de(e,"climate",i,a),...de(e,"cover",i,a),...de(e,"fan",i,a),...de(e,"humidifier",i,a),...de(e,"water_heater",i,a)],s=Fa(e,o,i,t,(c,d)=>c.startsWith("cover.")?vi(e,c,{useEntityNameOnly:d,gridOptions:{columns:6}}):ce(e,c,{useEntityNameOnly:d,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}),{title:A("climate.thermostats",t),icon:"mdi:thermostat"});s.length===0&&s.push({type:"grid",cards:[qe(A("climate.no_devices",t),"mdi:thermostat-off")]});let l=He(i,t,hi(e,i,n,r),3);return l&&s.push(l),{title:A("views.climate",t),path:"climate",icon:"mdi:thermostat",type:"sections",max_columns:3,dense_section_placement:!0,sections:s}}function ll(i,e){let t=Ne(i,e),{vehicles:n,vehicleEntityIdSet:r}=Pe(e,i),a=ir(e,i,r),o=e?.entities||{},s=a.filter(u=>o[u]?.platform==="music_assistant"),l=a.filter(u=>o[u]?.platform!=="music_assistant"),c=[];if(s.length>0){let u=e?.devices||{},h=null;for(let p of s){let g=o[p],m=g?.device_id?u[g.device_id]:null,f=g?.config_entry_id||m?.primary_config_entry||(Array.isArray(m?.config_entries)?m.config_entries[0]:null)||null;if(f){h=f;break}}c.push({type:"grid",column_span:3,cards:[{type:"custom:mj-music-card",language:t,default_tab:"library",entities:s,...h?{config_entry_id:h}:{},excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full",rows:"auto"}}]}),l.length>0&&c.push({type:"grid",column_span:3,cards:[ie(A("media.other_players",t),"mdi:television-speaker"),...l.map(p=>di(e,p,{gridOptions:{columns:12}}))]})}else{if(a.length>0){let u=[],h=[];for(let p of a){let f=(e?.states?.[p]?.attributes?.device_class==="tv"?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(b=>Ue(p,b));u.push(...f),h.push(di(e,p,{gridOptions:{columns:12},visibility:[kt(f)]}))}c.push({type:"grid",column_span:3,visibility:[kt(u)],cards:[ie(A("sections.playing_now",t),"mdi:speaker-play",{badges:[{type:"button",text:A("actions.pause_all",t),icon:"mdi:pause",tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:a}}}]}),...h]})}c.push(...Fa(e,a,i,t,(u,h)=>di(e,u,{useEntityNameOnly:h,gridOptions:{columns:12}}),{title:A("media.unassigned",t),icon:"mdi:speaker-multiple"}))}c.length===0&&c.push({type:"grid",cards:[qe(A("media.no_players",t),"mdi:speaker-off")]});let d=He(i,t,hi(e,i,n,r),3);return d&&c.push(d),{title:A("views.media",t),path:"media",icon:"mdi:speaker-multiple",type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}var bh=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","vibration","problem"]);function yh(i,e){let t=i?.states?.[e],n=String(t?.attributes?.friendly_name||e).trim(),r=pt(i,e),a=r&&i?.areas?.[r]?.name?String(i.areas[r].name).trim():"",o=Me(i,e),s="";if(o?.device_id){let u=o.device_id,h=new Set;for(;u&&!h.has(u);){h.add(u);let p=i?.devices?.[u];if(!p)break;let g=String(p.name_by_user||p.name||"").trim();g&&(s=g),u=p.parent_device_id||p.via_device_id_parent||null}}let l=n;if(s&&!l.toLowerCase().includes(s.toLowerCase())&&l.toLowerCase()!==a.toLowerCase()&&(l=`${s} ${l}`),!a)return l;if(l.toLowerCase().startsWith(a.toLowerCase())){let u=l.slice(a.length).replace(/^[\s\-–—·:]+/,"").trim();if(u.length>=2)l=u.charAt(0).toUpperCase()+u.slice(1);else return a}let c=l.replace(/\s+sensor$/i,"").trim(),d=c.length>=2?c:l;return`${a} \xB7 ${d}`}function cl(i,e){let t=Ne(i,e),{vehicles:n,vehicleEntityIdSet:r}=Pe(e,i),a={excludedVehicleEntitySet:r},o=de(e,"camera",i,a),s=de(e,"lock",i,a),l=de(e,"alarm_control_panel",i,a),c=Is(e,i,r),d=rr(e,i,r),u=de(e,"button",i,a),h=new Map,p=new Map,g=new Set,m=new Set(o.map(k=>Me(e,k)?.device_id).filter(Boolean));for(let k of d){let E=Me(e,k)?.device_id;E&&m.has(E)&&(g.add(k),h.has(E)||h.set(E,[]),h.get(E).push(k))}for(let k of u){let E=Me(e,k)?.device_id;E&&m.has(E)&&k.toLowerCase().includes("siren")&&p.set(E,k)}let f=de(e,"valve",i,a),b=Array.from(new Set([...s,...f,...c,...d.filter(k=>{if(g.has(k))return!1;let E=e?.states?.[k]?.attributes?.device_class||"";return bh.has(E)})])),_=d.filter(k=>!g.has(k)&&!b.includes(k)),y=Array.from(g),v=[],w=Ze(i),S=[];b.length>0&&S.push({kind:"security_perimeter",entities:b,...w?{navigation_path:"#security-perimeter"}:{}});let T=Array.from(new Set([..._,...y]));if(T.length>0&&S.push({kind:"security_presence",entities:T,...w?{navigation_path:"#security-activity"}:{}}),S.length>0||l.length>0){let k=[ie(A("security.overview",t),"mdi:shield-home-outline"),...l.map(E=>({type:"alarm-panel",entity:E,grid_options:{columns:12}}))];S.length>0&&k.push({type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:S,grid_options:{columns:"full"}}),v.push({type:"grid",column_span:2,cards:k})}for(let k of o){let L=Me(e,k)?.device_id,$=pt(e,k),N=$?e?.areas?.[$]:null,I=N?.name||e?.states?.[k]?.attributes?.friendly_name||k,D=((L?h.get(L):null)||[]).slice(0,4).map(V=>({type:"entity",entity:V,show_state:!1,tap_action:{action:"more-info"}})),R=L?p.get(L):null;if(R){let V=e?.states?.[R]?.attributes?.friendly_name||A("security.siren",t);D.push({type:"button",icon:"mdi:bullhorn-outline",text:V,tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:R},confirmation:{text:A("confirm.siren",t,{name:V})}}})}v.push({type:"grid",column_span:o.length===1?2:1,cards:[ie(I,"mdi:cctv",{navigationPath:N?`room_${N.area_id}`:void 0,badges:D}),Fi(k)]})}b.length>0&&v.push({type:"grid",column_span:2,cards:[ie(A("security.doors_and_safety",t),"mdi:shield-lock-outline"),...b.map(k=>{let E=k.startsWith("lock.")||k.startsWith("valve.");return ce(e,k,{name:yh(e,k),compact:!E,inlineControl:E,gridOptions:E?{columns:12}:{columns:6}})})]}),_.length>0&&v.push(...Fa(e,_,i,t,(k,E)=>ce(e,k,{useEntityNameOnly:E,compact:!0,gridOptions:{columns:6}}),{title:A("security.indoor_activity",t),icon:"mdi:motion-sensor",columnSpan:2})),v.length===0&&v.push({type:"grid",column_span:2,cards:[qe(A("security.no_devices",t),"mdi:shield-check-outline")]});let x=[Zs(e,i,t,b),el(e,i,t,T)].filter(Boolean);x.length>0&&v.push({type:"grid",column_span:2,cards:x});let M=He(i,t,hi(e,i,n,r),2);return M&&v.push(M),{title:A("views.security",t),path:"security",icon:"mdi:shield-home-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:v}}function dl(i,e){let t=Ne(i,e),{vehicles:n,vehicleEntityIdSet:r}=Pe(e,i),a=de(e,"calendar",i),o=de(e,"todo",i),s=[];a.length>0&&s.push({type:"grid",column_span:o.length>0?1:2,cards:[ie(A("calendar.schedule",t),"mdi:calendar-month-outline"),{type:"calendar",initial_view:"listWeek",entities:a,grid_options:{columns:"full"}}]}),o.length>0&&s.push({type:"grid",column_span:a.length>0?1:2,cards:[ie(A("calendar.todo_lists",t),"mdi:checkbox-marked-outline"),...o.map(c=>({type:"todo-list",entity:c,hide_completed:!0}))]}),s.length===0&&s.push({type:"grid",column_span:2,cards:[qe(A("calendar.no_calendars",t),"mdi:calendar-blank-outline")]});let l=He(i,t,hi(e,i,n,r),2);return l&&s.push(l),{title:A("views.calendar",t),path:"calendar",icon:"mdi:calendar-month-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:s}}function ul(i,e){let t=Ne(i,e),{vehicles:n,vehicleEntityIdSet:r}=Pe(e,i),o=[{type:"grid",column_span:3,cards:[{type:"custom:mj-sensors-card",show_filters:!0,excluded_entities:Array.from(new Set([...i?.exclusions?.entities||[],...Array.from(r)])),excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}],s=He(i,t,hi(e,i,n,r),3);return s&&o.push(s),{title:A("views.sensors",t),path:"sensors",icon:"mdi:chart-box-outline",type:"sections",max_columns:3,sections:o}}function hl(i,e){let t=Ne(i,e),{vehicles:n,vehicleEntityIdSet:r}=Pe(e,i),a=[{type:"grid",column_span:3,cards:[{type:"custom:mj-automations-card",show_filters:!0,excluded_entities:i?.exclusions?.entities||[],grid_options:{columns:"full"}}]}],o=He(i,t,hi(e,i,n,r),3);return o&&a.push(o),{title:A("views.automations",t),path:"automations",icon:"mdi:robot-outline",type:"sections",max_columns:3,sections:a}}function pl(i,e){let t=Ne(i,e),{vehicles:n,vehicleEntityIdSet:r}=Pe(e,i),a=[{type:"grid",column_span:2,cards:[{type:"custom:mj-weather-card",entity:"",home_weather_entity:i?.weather?.entity||null,locations:i?.weather?.locations||[],mode:"full",outdoor_entities:i?.weather?.outdoor_entities||[],outdoor_area_ids:i?.weather?.outdoor_area_ids||[],excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle",grid_options:{columns:"full"}}]}],o=He(i,t,hi(e,i,n,r),2);return o&&a.push(o),{title:A("views.weather",t),path:"weather",icon:"mdi:weather-partly-cloudy",type:"sections",max_columns:2,sections:a}}function ml(i,e,t,n=null){return{hasEnergy:it(i,e,n),hasVehicles:t.length>0}}function xi(i,e,t,n,r,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:n,navigation_path:r,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function gl(i,e){let t=Ne(i,e),n=Pe(e,i),{vehicles:r}=n,a=tr(e,i),o=ar(e,i,n),s=yt(i,n),l=[];l.push({type:"grid",column_span:1,cards:[{type:"custom:mj-system-health-card",mode:"attention",max_items_per_group:6,show_heading:!0,...s,grid_options:{columns:"full"}}]});let c=[ie(A("system.quick_access",t),"mdi:wrench-outline"),xi(A("views.devices",t),A("system.devices_count",t,{count:a.length}),"mdi:devices","primary","system_devices"),xi(A("views.batteries",t),o.lowBatteryEntities.length>0?A("system.low_batteries_count",t,{count:o.lowBatteryEntities.length}):A("system.all_good",t),o.lowBatteryEntities.length>0?"mdi:battery-alert":"mdi:battery-check-outline",o.lowBatteryEntities.length>0?"red":"green","system_batteries",6,{...o.lowBatteryEntities.length>0?{badgeColor:"red",badgeCount:o.lowBatteryEntities.length}:{},liveMetric:"low_batteries",liveConfig:s})];i?.system?.show_updates!==!1&&c.push(xi(A("views.updates",t),o.pendingUpdateEntities.length>0?A("system.updates_count",t,{count:o.pendingUpdateEntities.length}):A("system.all_good",t),"mdi:update",o.pendingUpdateEntities.length>0?"blue":"green","system_updates",6,{...o.pendingUpdateEntities.length>0?{badgeColor:"blue",badgeCount:o.pendingUpdateEntities.length}:{},liveMetric:"pending_updates",liveConfig:s})),i?.system?.show_unavailable!==!1&&c.push(xi(A("views.unavailable",t),o.unavailableEntities.length>0?A("system.unavailable_count",t,{count:o.unavailableEntities.length}):A("system.all_good",t),o.unavailableEntities.length>0?"mdi:cloud-off-outline":"mdi:check-circle-outline",o.unavailableEntities.length>0?"orange":"green","system_unavailable",6,{...o.unavailableEntities.length>0?{badgeColor:"orange",badgeCount:o.unavailableEntities.length}:{},liveMetric:"unavailable",liveConfig:s})),i?.system?.show_repairs!==!1&&c.push(xi(A("views.repairs",t),A("system.ha_admin",t),"mdi:wrench-check-outline","neutral","/config/repairs"));let d=Object.keys(e?.states||{}).find(p=>p.startsWith("sensor.")&&p.includes("backup")&&p.includes("last_successful")),u=Object.keys(e?.states||{}).find(p=>p.startsWith("sensor.")&&p.includes("backup")&&p.includes("manager_state"));if(d||u){let p=d?e.states[d]?.state:null,g=u?e.states[u]?.state:null,m=d?!!(p&&p!=="unknown"&&p!=="unavailable"&&g!=="error"):!!(g&&g!=="unknown"&&g!=="unavailable"&&g!=="error"),f=m?A("system.backup_ok",t):A("system.backup_attention",t);if(m&&p){let b=new Date(p);if(!Number.isNaN(b.getTime())){let _=String(b.getHours()).padStart(2,"0"),y=String(b.getMinutes()).padStart(2,"0");f=`${A("system.backup_ok",t)} \xB7 ${_}:${y}`}}c.push(xi(A("system.backup_title",t),f,m?"mdi:cloud-check-outline":"mdi:cloud-alert-outline",m?"green":"orange","/config/backup",6,{...m?{}:{showBadge:!0,badgeColor:"red"},liveMetric:"backup",liveConfig:s}))}c.push(xi(A("system.open_settings",t),A("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard")),l.push({type:"grid",column_span:1,cards:c});let h=He(i,t,ml(e,i,r,n.vehicleEntityIdSet),2);return h&&l.push(h),{title:A("views.system",t),path:"system",icon:"mdi:cog-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function fl(i,e,t){let n=Ne(i,e),r=Pe(e,i),{vehicles:a,vehicleEntityIdSet:o}=r,s=yt(i,r),l=ml(e,i,a,o),c=[];if(t==="devices"){c.push({type:"grid",column_span:3,cards:[{type:"custom:mj-devices-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,show_unassigned:!0,...$i(i,r),excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]});let u=He(i,n,l,3);return u&&c.push(u),{title:A("views.devices",n),path:"system_devices",icon:"mdi:devices",subview:!0,type:"sections",max_columns:3,sections:c}}if(t==="batteries"){c.push({type:"grid",column_span:3,cards:[{type:"custom:mj-batteries-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,excluded_entities:i?.exclusions?.entities||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]});let u=He(i,n,l,3);return u&&c.push(u),{title:A("views.batteries",n),path:"system_batteries",icon:"mdi:battery",subview:!0,type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}if(t==="updates"){c.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"updates",show_heading:!0,...s,grid_options:{columns:"full"}}]});let u=He(i,n,l,2);return u&&c.push(u),{title:A("views.updates",n),path:"system_updates",icon:"mdi:update",subview:!0,type:"sections",max_columns:2,sections:c}}c.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"unavailable",show_heading:!0,...s,grid_options:{columns:"full"}}]});let d=He(i,n,l,2);return d&&c.push(d),{title:A("views.unavailable",n),path:"system_unavailable",icon:"mdi:alert-circle-outline",subview:!0,type:"sections",max_columns:2,sections:c}}function _l(i,e){if(!e||!i?.states?.[e])return!1;let t=i.states[e].state;return t!=="unknown"&&t!=="unavailable"&&t!==""}function bl(i,e,t){let n=i?.entities?.[e],r=n?.name||n?.original_name;if(r&&String(r).trim())return String(r).trim();let a=i?.states?.[e]?.attributes?.friendly_name||e;if(t&&a.toLowerCase().startsWith(t.toLowerCase())){let o=a.slice(t.length).replace(/^[\s\-–:]+/,"").trim();if(o)return o.charAt(0).toUpperCase()+o.slice(1)}return a}function yl(i){return(i.batterySectionEntities||[]).find(e=>{let t=e.toLowerCase();return t.includes("mileage")||t.includes("odometer")})}function vh(i,e){let t=[];if(e.plug&&i?.states?.[e.plug]&&(e.plug.startsWith("binary_sensor.")?t.push(Ue(e.plug,"on")):(t.push(Ue(e.plug,"plugged")),t.push(Ue(e.plug,"connected")))),e.charging&&i?.states?.[e.charging]&&(e.charging.startsWith("binary_sensor.")?t.push(Ue(e.charging,"on")):(t.push(Ue(e.charging,"charging")),t.push(Ue(e.charging,"Charging")))),t.length!==0)return t.length===1?t:[kt(t)]}function wh(i,e,t){return bl(i,e,t).replace(/^Auto seat climate\s+/i,"Auto seat ").replace(/^Auto steering wheel heater$/i,"Auto wheel heat").replace(/^Steering wheel heater$/i,"Wheel heater").replace(/^Seat heater\s+/i,"Seat ").trim()}function vl(i,e,t={}){let{navigationPath:n="",showDetails:r=!1}=t,a=e.slots||{},o=a.chargeLimitMax||(a.chargingNumbers||[]).find(p=>/(limit|target)/i.test(p)&&!/min/i.test(p)),s=a.chargeLimitMin||null,l=(a.climateControls||[]).find(p=>p.startsWith("button.")&&i?.states?.[p]),c=(a.securityCovers||[]).find(p=>p.toLowerCase().includes("trunk")),d=(a.remoteButtons||[]).find(p=>p.toLowerCase().includes("wake")),u=yl(a),h={type:"custom:mj-vehicle-card",name:e.name,icon:e.icon||"mdi:car-electric",show_details:r,grid_options:{columns:"full"}};return n&&(h.navigation_path=n),a.battery&&(h.battery_entity=a.battery),a.range&&(h.range_entity=a.range),o&&(h.charge_limit_entity=o),s&&(h.charge_limit_min_entity=s),a.charging&&(h.charging_entity=a.charging),a.plug&&(h.plug_entity=a.plug),a.chargePower&&(h.charge_power_entity=a.chargePower),a.chargeTimeRemaining&&(h.charge_time_entity=a.chargeTimeRemaining),a.location&&(h.location_entity=a.location),a.timeToArrival&&(h.time_to_arrival_entity=a.timeToArrival),a.distanceToArrival&&(h.distance_to_arrival_entity=a.distanceToArrival),a.primaryLock&&(h.lock_entity=a.primaryLock),a.climate&&(h.climate_entity=a.climate),a.hvacBinary&&(h.hvac_entity=a.hvacBinary),l&&(h.preheat_button_entity=l),a.insideTemperature&&(h.inside_temp_entity=a.insideTemperature),a.outsideTemperature&&(h.outside_temp_entity=a.outsideTemperature),u&&(h.mileage_entity=u),a.securityDoorsAndWindows?.length>0&&(h.doors_windows_entities=a.securityDoorsAndWindows),a.chargingSwitches?.[0]&&(h.charge_switch_entity=a.chargingSwitches[0]),a.chargingButtons?.[0]&&(h.charge_button_entity=a.chargingButtons[0]),c&&(h.trunk_entity=c),d&&(h.wake_button_entity=d),h}function wl(i,e){let t=Ne(i,e),{vehicles:n,vehicleEntityIdSet:r}=Pe(e,i),a=it(e,i,r),o=n.length>0,s=[],l=[];for(let u of n){let h=u.slots;h.location&&e?.states?.[h.location]&&l.push(h.location),s.push({type:"grid",cards:[vl(e,u,{navigationPath:`vehicle_${u.slug}`,showDetails:!1})]})}let c=n.length===2?2:3;l.length>0&&s.push({type:"grid",column_span:c,cards:[ie(A("vehicles.fleet_map",t),"mdi:map-marker-radius"),{type:"map",entities:l,aspect_ratio:"16:9",default_zoom:12,hours_to_show:24,grid_options:{columns:"full"}}]}),s.length===0&&s.push({type:"grid",cards:[qe(A("vehicles.no_vehicles",t),"mdi:car-off")]});let d=He(i,t,{hasEnergy:a,hasVehicles:o},c);return d&&s.push(d),{title:A("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",type:"sections",max_columns:c,sections:s}}function xl(i,e,t){let n=Ne(i,e),{vehicles:r,vehicleEntityIdSet:a}=Pe(e,i),o=it(e,i,a),s=r.length>0,l=r.find(w=>w.slug===t)||r[0];if(!l)return{title:A("views.vehicles",n),path:`vehicle_${t}`,subview:!0,type:"sections",max_columns:3,sections:[{type:"grid",cards:[qe(A("vehicles.no_vehicles",n),"mdi:car-off")]},He(i,n,{hasEnergy:o,hasVehicles:s},3)].filter(Boolean)};let c=l.slots,d=[],u=!!(c.location&&e?.states?.[c.location]);d.push({type:"grid",column_span:u?1:2,cards:[vl(e,l,{showDetails:!0})]}),u&&d.push({type:"grid",column_span:1,cards:[{type:"map",entities:[c.location],aspect_ratio:"16:11",default_zoom:15,hours_to_show:24,grid_options:{columns:"full"}}]});let h=vh(e,c),p=(c.chargingSensors||[]).filter(w=>_l(e,w)),g=yl(c),m=(c.batterySectionEntities||[]).filter(w=>w!==g&&_l(e,w)),f=[ie(A("vehicles.charging_control",n),"mdi:ev-station"),...c.chargingNumbers.map(w=>ce(e,w,{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",numericStyle:"slider",gridOptions:{columns:12}})),...c.chargingCoversAndLocks.map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...p.map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6},visibility:h})),...m.map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];f.length>1&&d.push({type:"grid",cards:f});let b=(c.climateControls||[]).filter(w=>!w.startsWith("button."));if(c.climate||b.length>0){let w=[ie(A("vehicles.climate_and_comfort",n),"mdi:air-conditioner")];c.climate&&w.push(ce(e,c.climate,{useEntityNameOnly:!0,inlineControl:!0}));for(let S of b){let T=S.startsWith("select."),x=wh(e,S,l.name);w.push(ce(e,S,{name:x,compact:!T,featuresPosition:T?"bottom":void 0,gridOptions:{columns:6}}))}d.push({type:"grid",cards:w})}let _=[...c.securityLocks.filter(w=>w!==c.primaryLock),...c.securityCovers],y=(c.securityDoorsAndWindows||[]).map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,color:"red",gridOptions:{columns:6},visibility:[Ue(w,"on")]}));(_.length>0||y.length>0)&&d.push({type:"grid",cards:[ie(A("vehicles.security_and_access",n),"mdi:car-door"),..._.map(w=>ce(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...y]}),c.remoteButtons.length>0&&d.push({type:"grid",cards:[ie(A("vehicles.remote_controls",n),"mdi:remote"),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:c.remoteButtons.map(w=>({entity:w,name:bl(e,w,l.name),color:"primary"})),grid_options:{columns:12}}]});let v=He(i,n,{hasEnergy:o,hasVehicles:s},2);return v&&d.push(v),{title:l.name,path:`vehicle_${l.slug}`,icon:l.icon,subview:!0,type:"sections",max_columns:2,dense_section_placement:!0,sections:d}}function xh(i,e){if(customElements.get(i))return;class t extends HTMLElement{static async generate(r,a){return e(r,a)}}customElements.define(i,t)}var Sh=[["ll-strategy-dashboard-mj-home",(i,e)=>Ns(Je(i),e)],["ll-strategy-view-mj-home-home",(i,e)=>il(Je(i),e)],["ll-strategy-view-mj-home-room",(i,e)=>al(Je(i),e,i.area_id)],["ll-strategy-view-mj-home-energy",(i,e)=>Vs(Je(i),e)],["ll-strategy-view-mj-home-vehicles",(i,e)=>wl(Je(i),e)],["ll-strategy-view-mj-home-vehicle",(i,e)=>xl(Je(i),e,i.vehicle_slug)],["ll-strategy-view-mj-home-more",(i,e)=>nl(Je(i),e)],["ll-strategy-view-mj-home-lights",(i,e)=>ol(Je(i),e)],["ll-strategy-view-mj-home-climate",(i,e)=>sl(Je(i),e)],["ll-strategy-view-mj-home-media",(i,e)=>ll(Je(i),e)],["ll-strategy-view-mj-home-security",(i,e)=>cl(Je(i),e)],["ll-strategy-view-mj-home-sensors",(i,e)=>ul(Je(i),e)],["ll-strategy-view-mj-home-calendar",(i,e)=>dl(Je(i),e)],["ll-strategy-view-mj-home-automations",(i,e)=>hl(Je(i),e)],["ll-strategy-view-mj-home-weather",(i,e)=>pl(Je(i),e)],["ll-strategy-view-mj-home-system",(i,e)=>gl(Je(i),e)],["ll-strategy-view-mj-home-system-detail",(i,e)=>fl(Je(i),e,i.detail_mode)]];for(let[i,e]of Sh)xh(i,e);io();Io();ks();window.customStrategies=window.customStrategies||[];window.customStrategies.some(i=>i.type==="mj-home"&&i.strategyType==="dashboard")||window.customStrategies.push({type:"mj-home",strategyType:"dashboard",name:"MJ Home dashboard",description:"Unified, minimalist, registry-driven dashboard with native Tile-style cards and HA popups."});
