var Xi={en:{"card.name":"MJ Area card","card.description":"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, climate, and 1-tap light control.","status.lights_on":"{count} on","status.light_on":"1 on","status.lights_off":"All off","status.motion":"Motion","status.open":"Open","status.alert":"Alert","status.playing":"Playing","status.heating":"Heating","status.fan":"Fan active","action.toggle_lights":"Toggle lights","editor.area_id":"Area","editor.navigation_path":"Navigation path","editor.show_light_toggle":"Show light toggle button","editor.show_alerts":"Show active status tags","editor.show_color_glow":"Dynamic light color background","editor.show_brightness_bar":"Show subtle brightness bar","editor.enable_brightness_slide":"Horizontal slide to adjust brightness","editor.enable_hold_action":"Hold to turn off room lights & media"},da:{"card.name":"MJ Omr\xE5dekort","card.description":"Dynamisk omr\xE5dekort i native Tile-stil med lysfarve-/scene-gradient, lysstyrkeskalering, klima og 1-tryk lysstyring.","status.lights_on":"{count} t\xE6ndt","status.light_on":"1 t\xE6ndt","status.lights_off":"Slukket","status.motion":"Bev\xE6gelse","status.open":"\xC5ben","status.alert":"Alarm","status.playing":"Afspiller","status.heating":"Opvarmer","status.fan":"Bl\xE6ser aktiv","action.toggle_lights":"Skift lys","editor.area_id":"Omr\xE5de","editor.navigation_path":"Navigationssti","editor.show_light_toggle":"Vis lysknap","editor.show_alerts":"Vis aktive statusm\xE6rker","editor.show_color_glow":"Dynamisk baggrundsfarve fra lys","editor.show_brightness_bar":"Vis diskret lysstyrkelinje","editor.enable_brightness_slide":"Tr\xE6k vandret for at justere lysstyrke","editor.enable_hold_action":"Hold inde for at slukke lys & medier i rummet"}},Cr=[255,193,7],kr=[{key:"alert",deviceClasses:["moisture","smoke","gas","carbon_monoxide","tamper","problem"],labelKey:"status.alert",icon:"mdi:alert-circle",tone:"danger",pulse:!0},{key:"open",deviceClasses:["door","window","garage_door","opening"],labelKey:"status.open",icon:"mdi:door-open",tone:"orange",pulse:!1},{key:"motion",deviceClasses:["motion","occupancy","presence"],labelKey:"status.motion",icon:"mdi:motion-sensor",tone:"warning",pulse:!1}];function $o(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function _t(i,e="en",t={}){let n=(Xi[e]||Xi.en)[i]??Xi.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return n}function It(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Wt(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function fi(i){return Math.max(0,Math.min(255,Math.round(i)))}function Sr(i){let e=Math.max(1500,Math.min(8e3,Number(i)||2700))/100,t,r,n;return e<=66?(t=255,r=99.4708025861*Math.log(e)-161.1195681661,n=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),r=288.1221695283*Math.pow(e-60,-.0755148492),n=255),[fi(t),fi(r),fi(n)]}function Eo(i){let e=i?.attributes||{};return Array.isArray(e.rgb_color)&&e.rgb_color.length===3?{rgb:e.rgb_color.map(t=>fi(t)),hasExplicitColor:!0}:e.color_temp_kelvin?{rgb:Sr(e.color_temp_kelvin),hasExplicitColor:!0}:e.color_temp?{rgb:Sr(Math.round(1e6/Number(e.color_temp))),hasExplicitColor:!0}:{rgb:Cr,hasExplicitColor:!1}}function To(i,e){let t=i[0]-e[0],r=i[1]-e[1],n=i[2]-e[2];return Math.sqrt(t*t+r*r+n*n)}function $r(i){let e=Math.max(i[0],i[1],i[2]),t=Math.min(i[0],i[1],i[2]);return e===0?0:(e-t)/e}function Co(i){if(!i.length)return[];let e=i.filter(a=>a.hasExplicitColor),r=[...e.length>0?e:i].sort((a,o)=>{let s=$r(a.rgb)*.7+a.brightnessRatio*.3;return $r(o.rgb)*.7+o.brightnessRatio*.3-s}),n=[];for(let a of r)if(!n.some(s=>To(s,a.rgb)<52)&&(n.push(a.rgb),n.length===3))break;return n}function Ao(i){let e=i?.attributes||{};if(e.brightness!==void 0&&e.brightness!==null)return!0;let t=Array.isArray(e.supported_color_modes)?e.supported_color_modes:[];return t.length===0?!1:t.some(r=>r&&r!=="onoff"&&r!=="unknown")}function qe(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function Er(i,e=""){if(!i||i.state==="unavailable"||i.state==="unknown")return null;let t=Number(i.state);if(Number.isNaN(t))return null;let r=i.attributes?.unit_of_measurement||e,n=r==="%"?Math.round(t):Number(t.toFixed(1));return r==="%"?`${n}%`:`${n} ${r}`.trim()}function Tr(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var Qi=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._isDraggingBrightness=!1,this._dragThrottleTimerId=null,this._dragPostSettleTimerId=null,this._suppressNextClick=!1}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),this._dragPostSettleTimerId!==null&&(window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=null),this._isDraggingBrightness=!1}static getConfigForm(){return{schema:[{name:"area_id",required:!0,selector:{area:{}}},{name:"navigation_path",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"show_light_toggle",selector:{boolean:{}}},{name:"show_alerts",selector:{boolean:{}}},{name:"show_color_glow",selector:{boolean:{}}},{name:"show_brightness_bar",selector:{boolean:{}}},{name:"enable_brightness_slide",selector:{boolean:{}}},{name:"enable_hold_action",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return _t(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e){let t=Object.keys(e?.areas||{})[0]||"";return{area_id:t,navigation_path:t?`room_${t}`:"",show_light_toggle:!0,show_alerts:!0,show_color_glow:!0,show_brightness_bar:!0}}setConfig(e){if(!e?.area_id&&!e?.area)throw new Error("area_id is required");let t=e.area_id||e.area;this._config={area_id:t,navigation_path:e.navigation_path||`room_${t}`,show_light_toggle:e.show_light_toggle!==!1,show_alerts:e.show_alerts!==!1,show_color_glow:e.show_color_glow!==!1,show_brightness_bar:e.show_brightness_bar!==!1,enable_brightness_slide:e.enable_brightness_slide!==!1,enable_hold_action:e.enable_hold_action!==!1,excluded_entities:e.excluded_entities||[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.area_id||this._isDraggingBrightness)return;let t=this._computeSnapshot().signature;t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:6,min_rows:2}}_computeSnapshot(){let e=this._hass,t=this._config.area_id,r=$o(this._config,e),n=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},a=new Set(this._config.excluded_entities||[]),o=[],s=[],c=[],d=[],l=[],h=[],u=0,p=0,g=!1,m=!1,f=!1,b=!1,y=new Set,v=e?.devices||{},w=U=>{let Z=null,he=!1,H=U||null,T=0,q=new Set;for(;H&&!q.has(H)&&T<6;){q.add(H);let te=v[H];if(!te)break;te.disabled_by!=null&&(he=!0),!Z&&te.area_id&&(Z=te.area_id),H=te.parent_device_id||null,T+=1}return{area:Z,disabled:he}};if(e?.entities&&e?.states)for(let[U,Z]of Object.entries(e.entities)){if(a.has(U)||Z?.hidden===!0||Z?.hidden_by!=null||Z?.disabled_by!=null)continue;let he=Z?.device_id?w(Z.device_id):{area:null,disabled:!1};if(he.disabled||(Z?.area_id||he.area||null)!==t||Z?.entity_category==="diagnostic"||Z?.entity_category==="config")continue;let T=e.states[U];if(!T)continue;let q=U.split(".")[0];if(q==="light"){if(o.push(U),T.state==="on"){let te=T.attributes?.brightness,ue=te!=null?Math.max(.01,Math.min(1,Number(te)/255)):1;u+=ue,Ao(T)&&(s.push(U),p+=ue);let j=Eo(T);h.push({rgb:j.rgb,hasExplicitColor:j.hasExplicitColor,brightnessRatio:ue})}}else if(q==="climate"&&T.attributes?.hvac_action==="heating")f=!0;else if(q==="fan"&&T.state==="on")b=!0;else if(q==="media_player"){let te=T.attributes?.device_class==="tv";te&&l.push(String(T.state||"")),(T.state==="playing"||te&&T.state==="on")&&d.push({entityId:U,isTv:te,title:String(T.attributes?.media_title||T.attributes?.app_name||"").trim(),source:String(T.attributes?.source||"").trim()})}else if(q==="binary_sensor"&&T.state==="on"&&this._config.show_alerts){let te=T.attributes?.device_class;for(let ue of kr)ue.deviceClasses.includes(te)&&y.add(ue.key)}}let x=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,_=new Set(["on","playing","paused","buffering","idle"]),S=l.length>0&&!l.some(U=>_.has(U));for(let U of d)!U.isTv&&S&&(U.title&&x.test(U.title)||U.source&&x.test(U.source))||(g=!0,U.isTv&&(m=!0),c.push(U.entityId));let C=h.length,E=C>0?u/C:0,A=Math.round(E*100),R=s.length>0?Math.max(1,Math.min(100,Math.round(p/s.length*100))):A,M=Co(h),$=n.temperature_entity_id?Er(e?.states?.[n.temperature_entity_id],"\xB0C"):null,O=n.humidity_entity_id?Er(e?.states?.[n.humidity_entity_id],"%"):null,B=[];if($&&B.push($),O&&B.push(O),B.length===0)if(C>0){let U=C===1?_t("status.light_on",r):_t("status.lights_on",r,{count:C});B.push(A<100?`${U} \xB7 ${A}%`:U)}else g?B.push(_t("status.playing",r)):o.length>0&&B.push(_t("status.lights_off",r));let Y=[];if(this._config.show_alerts){for(let U of kr)y.has(U.key)&&Y.push({key:U.key,icon:U.icon,label:_t(U.labelKey,r),tone:U.tone,pulse:U.pulse});g&&Y.push({key:"playing",icon:m?"mdi:television-play":"mdi:music-note",label:_t("status.playing",r),tone:"success",pulse:!1}),f&&Y.push({key:"heating",icon:"mdi:fire",label:_t("status.heating",r),tone:"danger",pulse:!1}),b&&Y.push({key:"fan",icon:"mdi:fan",label:_t("status.fan",r),tone:"teal",pulse:!1})}let J=Y.slice(0,4),F=J.map(U=>`${U.key}:${U.icon}`).join(","),ie=M.map(U=>U.join(",")).join(";"),re=`${r}|${n.name}|${n.icon}|${B.join("\xB7")}|${o.length}|${C}|${s.length}|${A}|${R}|${ie}|${f?1:0}|${F}`;return{language:r,areaEntry:n,lightEntityIds:o,activeDimmableLightIds:s,activeMediaEntityIds:c,activeLightsCount:C,isAnyLightOn:C>0,averageBrightnessRatio:E,averageBrightnessPercent:A,dimmableAverageBrightnessPercent:R,sceneColors:M,isHeating:f,tempText:$,humidityText:O,metricText:B.join(" \xB7 "),statusBadges:J,signature:re}}_buildLightingStyles(e){if(!e.isAnyLightOn||!this._config.show_color_glow)return{cardBackground:"",cardBorder:"",iconBackground:"",iconForeground:"",barGradient:"",slideFill:"",slideEdge:""};let t=e.sceneColors.length>0?e.sceneColors:[Cr],r=t[0],n=Math.max(.15,Math.min(1,e.averageBrightnessRatio)),a=.06+n*.14,o=.03+n*.07,s=.16+n*.24,c=.14+n*.16,d,l;t.length===1?(d=`linear-gradient(135deg, ${qe(r,a)} 0%, ${qe(r,o)} 100%), var(--ha-card-background, var(--card-background-color))`,l=`linear-gradient(90deg, ${qe(r,.55)}, ${qe(r,.92)})`):t.length===2?(d=`linear-gradient(125deg, ${qe(t[0],a)} 0%, ${qe(t[1],a)} 100%), var(--ha-card-background, var(--card-background-color))`,l=`linear-gradient(90deg, ${qe(t[0],.85)}, ${qe(t[1],.85)})`):(d=`linear-gradient(120deg, ${qe(t[0],a)} 0%, ${qe(t[1],a*.9)} 50%, ${qe(t[2],a)} 100%), var(--ha-card-background, var(--card-background-color))`,l=`linear-gradient(90deg, ${qe(t[0],.85)} 0%, ${qe(t[1],.85)} 50%, ${qe(t[2],.85)} 100%)`);let h=qe(r,s),u=qe(r,c),p=`rgb(${r[0]}, ${r[1]}, ${r[2]})`,g=`linear-gradient(90deg, ${qe(r,.18)} 0%, ${qe(r,.34)} 100%)`,m=qe(r,.82);return{cardBackground:d,cardBorder:h,iconBackground:u,iconForeground:p,barGradient:l,slideFill:g,slideEdge:m}}_turnOffRoomLightsAndMedia(e){this._hass&&(Wt("medium"),e.isAnyLightOn&&e.lightEntityIds.length>0&&this._hass.callService("light","turn_off",{entity_id:e.lightEntityIds}),e.activeMediaEntityIds.length>0&&this._hass.callService("media_player","media_pause",{entity_id:e.activeMediaEntityIds}))}_toggleAreaLights(e,t){if(e.stopPropagation(),!this._hass||t.lightEntityIds.length===0)return;Wt("light");let r=t.isAnyLightOn?"turn_off":"turn_on";this._hass.callService("light",r,{entity_id:t.lightEntityIds})}_render(){if(!this.shadowRoot||!this._config?.area_id)return;let e=this._computeSnapshot(),{areaEntry:t,isAnyLightOn:r,activeLightsCount:n,lightEntityIds:a,activeDimmableLightIds:o,averageBrightnessPercent:s,dimmableAverageBrightnessPercent:c,isHeating:d,metricText:l,statusBadges:h,language:u}=e,p=this._buildLightingStyles(e),g=this._config.show_light_toggle&&a.length>0,m=this._config.enable_brightness_slide!==!1&&o.length>0,f=r&&this._config.show_brightness_bar&&s>0,b=n>1?`<span class="light-count-dot">${n}</span>`:"",y=g?`
        <button
          type="button"
          class="action-circle ${r?"on":""}"
          aria-label="${It(_t("action.toggle_lights",u))}"
          aria-pressed="${r?"true":"false"}"
        >
          <ha-icon icon="${r?"mdi:lightbulb":"mdi:lightbulb-outline"}"></ha-icon>
          ${b}
        </button>
      `:"",v=h.length>0?`
          <div class="status-cluster">
            ${h.map(A=>`
                  <span
                    class="status-dot tone-${A.tone} ${A.pulse?"is-pulse":""}"
                    title="${It(A.label)}"
                    aria-label="${It(A.label)}"
                  >
                    <ha-icon icon="${It(A.icon)}"></ha-icon>
                  </span>
                `).join("")}
          </div>
        `:"",w=r&&p.cardBackground?`background: ${p.cardBackground}; border-color: ${p.cardBorder};`:"",x=r&&p.iconBackground?`background: ${p.iconBackground}; color: ${p.iconForeground};`:"",_=m?`
        <div
          class="slide-fill"
          id="brightness-slide-fill"
          aria-hidden="true"
          style="width: ${c}%; background: ${p.slideFill||"rgba(255, 193, 7, 0.24)"}; box-shadow: inset -2px 0 0 ${p.slideEdge||"rgba(255, 193, 7, 0.85)"};"
        ></div>
        <div
          class="slide-pill"
          id="brightness-slide-pill"
          aria-hidden="true"
          style="${x}"
        >${c}%</div>
      `:"",S=f?`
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
        aria-label="${It(t.name)}"
      >
        ${_}
        <div class="top-row">
          <div class="room-icon" style="${x}">
            <ha-icon icon="${It(t.icon||"mdi:home-outline")}"></ha-icon>
          </div>
          <div class="top-right">
            ${v}
            ${y}
          </div>
        </div>
        <div class="bottom-block">
          <div class="room-name">${It(t.name)}</div>
          <div class="meta-line">
            ${l?`<span class="metrics ${d?"heating":""}">${It(l)}</span>`:""}
          </div>
        </div>
        ${S}
      </ha-card>
    `;let C=this.shadowRoot.querySelector("ha-card");if(C){let A=!1,R=0,M=0,$=null,O="idle",B=c,Y=c,J=null,F=this.shadowRoot.getElementById("brightness-slide-fill"),ie=this.shadowRoot.getElementById("brightness-slide-pill"),re=this.shadowRoot.getElementById("brightness-bar-fill"),U=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)},Z=T=>{if(!this._hass||o.length===0)return;let q=Math.max(1,Math.min(100,Math.round(T)));q!==J&&(J=q,this._hass.callService("light","turn_on",{entity_id:o,brightness_pct:q}))},he=T=>{let q=Math.max(1,Math.min(100,Math.round(T)));Y=q,F&&(F.style.width=`${q}%`),re&&(re.style.width=`${q}%`),ie&&(ie.textContent=`${q}%`)},H=(T,q)=>{if(U(),$!==null&&T.pointerId!==$)return;let te=O;O="idle",$=null,te==="sliding"&&(C.classList.remove("is-sliding"),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),q||(Z(Y),Wt("light")),this._dragPostSettleTimerId!==null&&window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=window.setTimeout(()=>{if(this._dragPostSettleTimerId=null,this._isDraggingBrightness=!1,this.isConnected&&this._hass){let ue=this._computeSnapshot().signature;ue!==this._lastRenderSignature&&(this._lastRenderSignature=ue,this._render())}},320),window.setTimeout(()=>{this._suppressNextClick=!1},60))};C.addEventListener("pointerdown",T=>{T.button>0||T.target?.closest?.(".action-circle")||(A=!1,this._suppressNextClick=!1,R=T.clientX,M=T.clientY,$=T.pointerId,B=c,Y=B,J=null,O=m?"pending":"idle",U(),this._config.enable_hold_action!==!1&&(this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,O!=="sliding"&&(O="cancelled",A=!0,this._turnOffRoomLightsAndMedia(e))},520)))}),C.addEventListener("pointermove",T=>{if($===null||T.pointerId!==$)return;let q=T.clientX-R,te=T.clientY-M;if((Math.abs(q)>10||Math.abs(te)>10)&&U(),O==="pending"){if(Math.abs(te)>=10&&Math.abs(te)>=Math.abs(q)){O="cancelled";return}if(Math.abs(q)>=10&&Math.abs(q)>Math.abs(te)*1.2){O="sliding",this._isDraggingBrightness=!0,this._suppressNextClick=!0,C.classList.add("is-sliding"),Wt("selection");try{C.setPointerCapture(T.pointerId)}catch{}}else return}if(O==="sliding"){T.stopPropagation();let ue=Math.max(120,C.getBoundingClientRect().width),j=q-Math.sign(q)*10,N=Math.round(j/(ue*.85)*100),ne=Math.max(1,Math.min(100,B+N));he(ne),this._dragThrottleTimerId===null&&(this._dragThrottleTimerId=window.setTimeout(()=>{this._dragThrottleTimerId=null,this._isDraggingBrightness&&Z(Y)},140))}}),C.addEventListener("pointerup",T=>H(T,!1)),C.addEventListener("pointercancel",T=>H(T,!0)),C.addEventListener("contextmenu",T=>{(A||O==="sliding")&&T.preventDefault()}),C.addEventListener("click",()=>{if(A||this._suppressNextClick){A=!1,this._suppressNextClick=!1;return}Wt("selection"),Tr(this._config.navigation_path)}),C.addEventListener("keydown",T=>{(T.key==="Enter"||T.key===" ")&&(T.preventDefault(),Wt("selection"),Tr(this._config.navigation_path))})}let E=this.shadowRoot.querySelector(".action-circle");E?.addEventListener("click",A=>this._toggleAreaLights(A,e)),E&&r&&x&&E.setAttribute("style",x)}};customElements.get("mj-area-card")||customElements.define("mj-area-card",Qi);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-area-card")||window.customCards.push({type:"mj-area-card",name:"MJ Area card",description:"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, heating indicator, and 1-tap light control.",preview:!0});var Ji={en:{"card.name":"MJ Automations card","card.description":"Filterable automations directory with area grouping, active running count, and last-run times.","filter.recent":"Recent","filter.by_area":"By area","filter.running":"Running","filter.disabled":"Off","group.house_and_system":"House & system","group.other_areas":"Other areas","status.running":"Running","status.running_multi":"{count} running","time.just_now":"Just now","time.minutes_ago":"{count}m ago","time.hours_ago":"{count}h ago","time.days_ago":"{count}d ago","time.never":"Never triggered","state.off":"Off","toast.turned_on":"Enabled: {name}","toast.turned_off":"Disabled: {name}","empty.none":"No automations match this filter","empty.none_running":"No automations are currently running","search.placeholder":"Search automations...","search.toggle":"Search automations","search.clear":"Clear search","editor.show_filters":"Show filters"},da:{"card.name":"MJ Automatiseringskort","card.description":"Filtrerbar automatiseringsoversigt med rumopdeling, aktivt k\xF8rende t\xE6ller og seneste k\xF8rsel.","filter.recent":"Seneste","filter.by_area":"Efter rum","filter.running":"K\xF8rer","filter.disabled":"Sl\xE5et fra","group.house_and_system":"Hus & system","group.other_areas":"\xD8vrige omr\xE5der","status.running":"K\xF8rer","status.running_multi":"{count} k\xF8rer","time.just_now":"Lige nu","time.minutes_ago":"{count} min. siden","time.hours_ago":"{count} t. siden","time.days_ago":"{count} d. siden","time.never":"Aldrig k\xF8rt","state.off":"Sl\xE5et fra","toast.turned_on":"Sl\xE5et til: {name}","toast.turned_off":"Sl\xE5et fra: {name}","empty.none":"Ingen automatiseringer matcher dette filter","empty.none_running":"Ingen automatiseringer k\xF8rer aktivt lige nu","search.placeholder":"S\xF8g i automatiseringer...","search.toggle":"S\xF8g i automatiseringer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis filtre"}},Ar="mj_automations_filter_v3";function Mo(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Zi(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Le(i,e="en",t={}){let n=(Ji[e]||Ji.en)[i]??Ji.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return n}function We(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Lo(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Io(i,e){if(!i)return Le("time.never",e);let t=new Date(i),r=t.getTime();if(Number.isNaN(r))return Le("time.never",e);let n=String(t.getHours()).padStart(2,"0"),a=String(t.getMinutes()).padStart(2,"0"),o=`${n}:${a}`,s=Math.max(0,Math.floor((Date.now()-r)/1e3));if(s<60)return`${o} \xB7 ${Le("time.just_now",e)}`;let c=Math.floor(s/60);if(c<60)return`${o} \xB7 ${Le("time.minutes_ago",e,{count:c})}`;let d=Math.floor(c/60);if(d<24)return`${o} \xB7 ${Le("time.hours_ago",e,{count:d})}`;let l=String(t.getDate()).padStart(2,"0"),h=String(t.getMonth()+1).padStart(2,"0"),u=Math.floor(d/24);return`${l}.${h} ${o} \xB7 ${Le("time.days_ago",e,{count:u})}`}var en=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter=this._readStorage(Ar,"by_area"),this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._clockTimer=null}connectedCallback(){this._clockTimer===null&&(this._clockTimer=window.setInterval(()=>{this._hass&&this.isConnected&&this._renderResultsOnly()},3e4))}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clockTimer!==null&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Le(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0}}setConfig(e){this._config={show_filters:!0,excluded_entities:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectAutomations(){let e=this._hass;if(!e?.states)return[];let t=new Set(this._config.excluded_entities||[]),r=new Map;Object.values(e.areas||{}).forEach((o,s)=>{o?.area_id&&r.set(o.area_id,s)});let n=new Map;Object.values(e.floors||{}).forEach((o,s)=>{o?.floor_id&&n.set(o.floor_id,s)});let a=[];for(let[o,s]of Object.entries(e.states)){if(!o.startsWith("automation.")||t.has(o))continue;let c=e.entities?.[o];if(c&&(c.hidden===!0||c.hidden_by!=null||c.disabled_by!=null))continue;let d=c?.area_id||null,l=d?e.areas?.[d]:null,h=l?.name||"",u=l?.floor_id&&n.has(l.floor_id)?n.get(l.floor_id):999,p=d&&r.has(d)?r.get(d):999,g=s.attributes?.friendly_name||o,m=g;if(h&&g.toLowerCase().startsWith(h.toLowerCase())){let w=g.slice(h.length).replace(/^[\s\-–:]+/,"").trim();w&&(m=w.charAt(0).toUpperCase()+w.slice(1))}let f=s.state==="on",b=Math.max(0,Number(s.attributes?.current||0)),y=s.attributes?.last_triggered||null,v=y&&new Date(y).getTime()||0;a.push({entityId:o,name:g,shortName:m,areaId:d,areaName:h,floorRank:u,areaRank:p,icon:s.attributes?.icon||"mdi:robot-outline",isOn:f,runningCount:b,lastTriggeredRaw:y,lastTriggeredMs:v})}return a}_computeSignature(){let e=Zi(this._config,this._hass),r=this._collectAutomations().map(n=>`${n.entityId}:${n.isOn?1:0}:${n.runningCount}:${n.lastTriggeredMs}`).sort().join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${r}`}_buildResultsHtml(e,t){let r=this._searchQuery.trim().toLowerCase(),n=r?e.filter(c=>c.name.toLowerCase().includes(r)||c.areaName.toLowerCase().includes(r)):e,a=n.filter(c=>c.runningCount>0),o=(c,d)=>{let l=d?c.shortName:c.name,h=Io(c.lastTriggeredRaw,t),u=[];!d&&c.areaName&&u.push(c.areaName),c.isOn||u.push(Le("state.off",t)),u.push(h);let p=c.runningCount>0?`<span class="running-badge">${We(c.runningCount>1?Le("status.running_multi",t,{count:c.runningCount}):Le("status.running",t))}</span>`:"";return`
        <div class="auto-row ${c.isOn?"is-on":"is-off"} ${c.runningCount>0?"is-running":""}" data-entity-id="${We(c.entityId)}">
          <span class="auto-icon">
            <ha-icon icon="${We(c.runningCount>0?"mdi:play-circle-outline":c.icon)}"></ha-icon>
          </span>
          <div class="auto-info">
            <div class="auto-title-line">
              <span class="auto-name">${We(l)}</span>
              ${p}
            </div>
            <span class="auto-meta">${We(u.join(" \xB7 "))}</span>
          </div>
          <button
            type="button"
            class="toggle-pill ${c.isOn?"on":"off"}"
            data-toggle-id="${We(c.entityId)}"
            aria-pressed="${c.isOn?"true":"false"}"
            aria-label="${We(c.name)}"
          >
            <span class="toggle-knob"></span>
          </button>
        </div>
      `};if(this._activeFilter==="by_area"){if(n.length===0)return`<div class="empty-state">${We(Le("empty.none",t))}</div>`;let c=[...n].sort((h,u)=>h.floorRank-u.floorRank||h.areaRank-u.areaRank||u.runningCount-h.runningCount||h.shortName.localeCompare(u.shortName)),d=new Map,l=!1;for(let h of c){let u=h.areaId?this._hass?.areas?.[h.areaId]:null,p=u?.floor_id?this._hass?.floors?.[u.floor_id]:null;p&&(l=!0);let g=p?.floor_id||(h.areaId?"__other_floor__":"__house_floor__");d.has(g)||d.set(g,{floorId:p?.floor_id||null,isHouseBucket:!h.areaId,floorTitle:p?p.name:h.areaId?Le("group.other_areas",t):Le("group.house_and_system",t),floorIcon:p?Mo(p):h.areaId?"mdi:home-group":"mdi:robot-outline",areas:new Map});let m=d.get(g),f=h.areaId||"__house__";if(!m.areas.has(f)){let b=u?.icon||"mdi:home-outline";m.areas.set(f,{title:h.areaName||Le("group.house_and_system",t),icon:h.areaId?b:"mdi:home-group",isHouse:!h.areaId,items:[]})}m.areas.get(f).items.push(h)}return Array.from(d.values()).map(h=>{let u=l?`<div class="floor-heading"><ha-icon icon="${We(h.floorIcon)}"></ha-icon><span>${We(h.floorTitle)}</span></div>`:"",p=Array.from(h.areas.values()).map(g=>`
                <div class="area-group">
                  ${!(l&&h.isHouseBucket&&g.isHouse)?`<div class="group-heading"><ha-icon icon="${We(g.icon)}"></ha-icon><span>${We(g.title)}</span></div>`:""}
                  <div class="auto-grid">
                    ${g.items.map(f=>o(f,!0)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${u}${p}</div>`}).join("")}let s=n;if(this._activeFilter==="running"?s=a.sort((c,d)=>d.runningCount-c.runningCount||d.lastTriggeredMs-c.lastTriggeredMs):this._activeFilter==="disabled"?s=n.filter(c=>!c.isOn).sort((c,d)=>c.name.localeCompare(d.name)):s=[...n].sort((c,d)=>d.runningCount-c.runningCount||d.lastTriggeredMs-c.lastTriggeredMs||c.name.localeCompare(d.name)),s.length===0){let c=this._activeFilter==="running"?"empty.none_running":"empty.none";return`<div class="empty-state">${We(Le(c,t))}</div>`}return`<div class="auto-grid">${s.map(c=>o(c,!1)).join("")}</div>`}_bindResultEvents(e){this.shadowRoot&&(this.shadowRoot.querySelectorAll(".toggle-pill").forEach(t=>{t.addEventListener("click",r=>{if(r.stopPropagation(),!this._hass)return;let n=t.getAttribute("data-toggle-id"),a=this._hass.states?.[n];if(!n||!a)return;let o=a.state==="on",s=a.attributes?.friendly_name||n;Lo("light"),this._hass.callService("automation",o?"turn_off":"turn_on",{entity_id:n}),this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Le(o?"toast.turned_off":"toast.turned_on",e,{name:s}),duration:3e3},bubbles:!0,composed:!0}))})}),this.shadowRoot.querySelectorAll(".auto-row").forEach(t=>{t.addEventListener("click",()=>{let r=t.getAttribute("data-entity-id");r&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:r},bubbles:!0,composed:!0}))})}))}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=Zi(this._config,this._hass),r=this._collectAutomations();e.innerHTML=this._buildResultsHtml(r,t),this._bindResultEvents(t)}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),r=!!(t&&this.shadowRoot.activeElement===t),n=t?.selectionStart??null,a=t?.selectionEnd??null,o=Zi(this._config,this._hass),s=this._collectAutomations(),c=s.reduce((f,b)=>f+b.runningCount,0),d=s.filter(f=>!f.isOn).length,l=this._buildResultsHtml(s,o),h=[{key:"by_area",label:Le("filter.by_area",o),count:s.length,tone:""},{key:"recent",label:Le("filter.recent",o),count:s.length,tone:""},{key:"running",label:Le("filter.running",o),count:c,tone:c>0?"running-active":""},{key:"disabled",label:Le("filter.disabled",o),count:d,tone:""}];this.shadowRoot.innerHTML=`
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
                          <span>${We(f.label)}</span>
                          <span class="chip-count">${f.count}</span>
                        </button>
                      `).join("")}
                </div>
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                  id="toggle-search"
                  aria-label="${We(Le("search.toggle",o))}"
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
                        placeholder="${We(Le("search.placeholder",o))}"
                      />
                      <button type="button" class="search-clear" id="clear-search" aria-label="${We(Le("search.clear",o))}">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `:""}
            `:""}
        <div class="results-container">${l}</div>
      </div>
    `;let u=this.shadowRoot.querySelector(".filter-strip");if(u){e>0&&(u.scrollLeft=e);let f=()=>{let b=u.scrollLeft>4,y=u.scrollLeft+u.clientWidth<u.scrollWidth-4;u.classList.toggle("has-more-left",b),u.classList.toggle("has-more-right",y)};u.addEventListener("scroll",f,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(f).observe(u),window.requestAnimationFrame(()=>{e>0&&(u.scrollLeft=e),f()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-filter")||"recent";this._activeFilter=b,this._writeStorage(Ar,b),this._lastRenderSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-search");p&&p.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let g=this.shadowRoot.getElementById("search-input");if(g){if(r&&(g.focus(),n!==null&&a!==null))try{g.setSelectionRange(n,a)}catch{}g.addEventListener("input",()=>{this._searchQuery=g.value||"",this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}),g.addEventListener("keydown",f=>{f.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let m=this.shadowRoot.getElementById("clear-search");m&&m.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let f=this.shadowRoot.getElementById("search-input");f&&(f.value="",f.focus()),this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents(o)}};customElements.get("mj-automations-card")||customElements.define("mj-automations-card",en);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-automations-card")||window.customCards.push({type:"mj-automations-card",name:"MJ Automations card",description:"Native filterable automations directory with area grouping, active running counter, and last-run times.",preview:!0});var Mr="mj_batteries_card_filter",Lr="mj_batteries_card_sort",tn={en:{"card.name":"MJ Batteries card","card.description":"Visual battery monitor with health filters, level bars, and lowest-first sorting.","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter bar","filter.all":"All","filter.low":"Low","filter.medium":"Medium","filter.healthy":"Healthy","sort.lowest":"Lowest first","sort.area":"By area","search.toggle":"Search batteries","search.placeholder":"Filter by device or area...","search.clear":"Clear search","state.low":"Low","state.ok":"OK","group.other_areas":"House & system","empty.no_batteries":"No matching batteries found."},da:{"card.name":"MJ Batterikort","card.description":"Visuel batterioversigt med statusfiltre, niveau-bj\xE6lker og laveste-f\xF8rst sortering.","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterlinje","filter.all":"Alle","filter.low":"Lavt","filter.medium":"Mellem","filter.healthy":"OK","sort.lowest":"Laveste f\xF8rst","sort.area":"Efter rum","search.toggle":"S\xF8g i batterier","search.placeholder":"Filtrer efter enhed eller rum...","search.clear":"Ryd s\xF8gning","state.low":"Lavt","state.ok":"OK","group.other_areas":"Hus & system","empty.no_batteries":"Ingen matchende batterier fundet."}};function No(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Po(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function vt(i,e="en"){return(tn[e]||tn.en)[i]??tn.en[i]??i}function wt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ro(i,e){let t=String(i||"").trim();if(!t)return"";if(e){let n=e.trim().toLowerCase();if(t.toLowerCase().startsWith(n)&&t.length>n.length){let o=t.slice(n.length).replace(/^[\s\-–—·:]+/,"").trim();o&&(t=o.charAt(0).toUpperCase()+o.slice(1))}}return t.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||t}function Do(i,e){return e?"mdi:battery-alert":i===null?"mdi:battery-check":i<=10?"mdi:battery-alert":i<=20?"mdi:battery-20":i<=30?"mdi:battery-30":i<=40?"mdi:battery-40":i<=50?"mdi:battery-50":i<=60?"mdi:battery-60":i<=70?"mdi:battery-70":i<=80?"mdi:battery-80":i<=90?"mdi:battery-90":"mdi:battery"}var nn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._activeFilter=this._readStorage(Mr,"all"),this._sortMode=this._readStorage(Lr,"lowest"),this._searchOpen=!1,this._searchQuery="",this._lastSignature="",this._shellMounted=!1,this._stripResizeObserver=null}connectedCallback(){this._hass&&this._render()}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._stripResizeObserver&&(this._stripResizeObserver.disconnect(),this._stripResizeObserver=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return vt(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{low_battery_threshold:20,show_filters:!0}}setConfig(e){this._config={low_battery_threshold:20,show_filters:!0,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastSignature){this._render();return}this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&this._hass&&this._render()},350))}}_collectBatteries(){let e=this._hass;if(!e?.states)return[];let t=Number(this._config.low_battery_threshold??20),r=new Set(this._config.excluded_entities||[]),n=new Set(this._config.excluded_areas||[]),a=new Set(this._config.excluded_labels||[]),o=e.entities||{},s=e.devices||{},c=e.areas||{},d=e.floors||{},l=new Map(Object.values(d).map((p,g)=>[p.floor_id,g])),h=new Map(Object.values(c).sort((p,g)=>String(p.name||"").localeCompare(String(g.name||""))).map((p,g)=>[p.area_id,g])),u=[];for(let[p,g]of Object.entries(e.states)){let m=p.startsWith("sensor."),f=p.startsWith("binary_sensor.");if(!m&&!f||g?.attributes?.device_class!=="battery"||r.has(p)||!g||g.state==="unknown"||g.state==="unavailable")continue;let b=o[p];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let y=[],v=b?.device_id||null,w=new Set;for(;v&&!w.has(v)&&y.length<6;){w.add(v);let Z=s[v];if(!Z)break;y.push(Z),v=Z.parent_device_id||null}let x=y[0]||null,_=y[y.length-1]||x;if(y.some(Z=>Z.disabled_by!=null))continue;let S=[...Array.isArray(b?.labels)?b.labels:[],...y.flatMap(Z=>Array.isArray(Z.labels)?Z.labels:[])];if(S.some(Z=>a.has(Z))||S.some(Z=>String(Z).toLowerCase().includes("vehicle")))continue;let C=y.find(Z=>Z.area_id)?.area_id||"",E=b?.area_id||C;if(E&&n.has(E))continue;let A=E?c[E]:null,R=A?.name||"",M=A?.floor_id&&l.has(A.floor_id)?l.get(A.floor_id):999,$=E&&h.has(E)?h.get(E):999,O=_?.name_by_user||_?.name||x?.name_by_user||x?.name||"",B=g.attributes?.friendly_name||p,Y=Ro(O||B,R),J=null,F=!1,ie="healthy",re=100,U=100;if(m){let Z=Number(g.state);if(Number.isNaN(Z))continue;J=Math.max(0,Math.min(100,Math.round(Z))),re=J,U=J,J<=t?ie="low":J<=Math.max(t+20,40)?ie="medium":ie="healthy"}else F=g.state==="on",ie=F?"low":"healthy",re=F?0:101,U=F?10:100;u.push({entityId:p,name:Y,friendlyName:B,areaId:E,areaName:R,floorRank:M,areaRank:$,numericLevel:J,isBinaryLow:F,bucket:ie,sortValue:re,barPercent:U,icon:Do(J,F)})}return u}_renderBatteryCardHtml(e,t){let r=e.numericLevel!==null?`${e.numericLevel}%`:vt(e.isBinaryLow?"state.low":"state.ok",t);return`
      <button type="button" class="batt-card bucket-${e.bucket}" data-entity-id="${wt(e.entityId)}">
        <div class="batt-top">
          <span class="batt-icon">
            <ha-icon icon="${wt(e.icon)}"></ha-icon>
          </span>
          <div class="batt-meta">
            <span class="batt-name">${wt(e.name)}</span>
            ${e.areaName?`<span class="batt-area">${wt(e.areaName)}</span>`:""}
          </div>
          <span class="batt-pct">${wt(r)}</span>
        </div>
        <div class="batt-bar">
          <div class="batt-bar-fill" style="width:${e.barPercent}%;"></div>
        </div>
      </button>
    `}_syncStripOverflowFade(){let e=this.shadowRoot?.querySelector(".filter-strip");if(!e)return;let t=e.scrollLeft>4,r=e.scrollLeft+e.clientWidth<e.scrollWidth-4;e.classList.toggle("has-more-left",t),e.classList.toggle("has-more-right",r)}_ensureShell(){if(this._shellMounted||!this.shadowRoot)return;this._shellMounted=!0;let e=["all","low","medium","healthy"];this.shadowRoot.innerHTML=`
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
            ${e.map(n=>`
                  <button type="button" class="filter-chip chip-${n}" data-filter="${n}">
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
    `;let t=this.shadowRoot.getElementById("batt-filter-strip");t&&(t.addEventListener("scroll",()=>this._syncStripOverflowFade(),{passive:!0}),typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(t))),this.shadowRoot.querySelectorAll(".filter-chip").forEach(n=>{n.addEventListener("click",()=>{let a=n.getAttribute("data-filter")||"all";a!==this._activeFilter&&(this._activeFilter=a,this._writeStorage(Mr,a),this._lastSignature="",this._render())})}),this.shadowRoot.getElementById("batt-sort-btn")?.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"lowest":"area",this._writeStorage(Lr,this._sortMode),this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-search-toggle")?.addEventListener("click",()=>{this._searchOpen=!this._searchOpen;let n=this.shadowRoot.getElementById("batt-search-input");!this._searchOpen&&this._searchQuery&&(this._searchQuery="",n&&(n.value="")),this._lastSignature="",this._render(),this._searchOpen&&n&&n.focus()});let r=this.shadowRoot.getElementById("batt-search-input");r&&(r.addEventListener("input",()=>{this._searchQuery=r.value,this._lastSignature="",this._render()}),r.addEventListener("keydown",n=>{n.key==="Escape"&&(this._searchQuery="",r.value="",this._searchOpen=!1,this._lastSignature="",this._render())})),this.shadowRoot.getElementById("batt-search-clear")?.addEventListener("click",()=>{let n=this.shadowRoot.getElementById("batt-search-input");this._searchQuery?(this._searchQuery="",n&&(n.value="",n.focus())):this._searchOpen=!1,this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-results")?.addEventListener("click",n=>{let o=n.target?.closest?.(".batt-card")?.getAttribute("data-entity-id");o&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:o},bubbles:!0,composed:!0}))})}_render(){if(!this.shadowRoot||!this._hass)return;this._ensureShell();let e=Po(this._config,this._hass),t=this._collectBatteries(),r=[e,this._config.show_filters!==!1?1:0,this._activeFilter,this._sortMode,this._searchOpen?1:0,this._searchQuery,t.map(u=>`${u.entityId}:${u.sortValue}:${u.bucket}`).join("|")].join("#");if(r===this._lastSignature)return;this._lastSignature=r;let n={all:t.length,low:t.filter(u=>u.bucket==="low").length,medium:t.filter(u=>u.bucket==="medium").length,healthy:t.filter(u=>u.bucket==="healthy").length},a=this._config.show_filters!==!1,o=this.shadowRoot.getElementById("batt-toolbar");if(o&&(o.hidden=!a),a){this.shadowRoot.querySelectorAll(".filter-chip").forEach(m=>{let f=m.getAttribute("data-filter")||"all";m.classList.toggle("active",this._activeFilter===f);let b=m.querySelector(".chip-label"),y=m.querySelector(".chip-count");b&&(b.textContent=vt(`filter.${f}`,e)),y&&(y.textContent=String(n[f]??0))});let u=this.shadowRoot.getElementById("batt-sort-icon"),p=this.shadowRoot.getElementById("batt-sort-label");u&&u.setAttribute("icon",this._sortMode==="area"?"mdi:floor-plan":"mdi:sort-ascending"),p&&(p.textContent=vt(this._sortMode==="area"?"sort.area":"sort.lowest",e));let g=this.shadowRoot.getElementById("batt-search-toggle");g&&(g.classList.toggle("active",!!(this._searchOpen||this._searchQuery)),g.setAttribute("aria-label",vt("search.toggle",e)))}let s=this.shadowRoot.getElementById("batt-search-bar");if(s){s.hidden=!(a&&this._searchOpen);let u=this.shadowRoot.getElementById("batt-search-input");u&&(u.setAttribute("placeholder",vt("search.placeholder",e)),u.value!==this._searchQuery&&(u.value=this._searchQuery));let p=this.shadowRoot.getElementById("batt-search-clear");p&&p.setAttribute("aria-label",vt("search.clear",e))}let c=this._searchQuery.trim().toLowerCase(),d=t.filter(u=>this._activeFilter!=="all"&&u.bucket!==this._activeFilter?!1:c?u.name.toLowerCase().includes(c)||u.areaName.toLowerCase().includes(c)||u.friendlyName.toLowerCase().includes(c):!0),l="";if(d.length===0)l=`<div class="empty-state">${wt(vt("empty.no_batteries",e))}</div>`;else if(this._sortMode==="area"){let u=[...d].sort((m,f)=>m.floorRank-f.floorRank||m.areaRank-f.areaRank||m.sortValue-f.sortValue||m.name.localeCompare(f.name)),p=new Map,g=!1;for(let m of u){let f=m.areaId?this._hass?.areas?.[m.areaId]:null,b=f?.floor_id?this._hass?.floors?.[f.floor_id]:null;b&&(g=!0);let y=b?.floor_id||"__other_floor__";p.has(y)||p.set(y,{floorId:b?.floor_id||null,floorTitle:b?.name||vt("group.other_areas",e),floorIcon:b?No(b):"mdi:home-group",areas:new Map});let v=p.get(y),w=m.areaId||"__other__";if(!v.areas.has(w)){let x=f?.icon||"mdi:home-outline";v.areas.set(w,{title:m.areaName||vt("group.other_areas",e),icon:m.areaId?x:"mdi:home-group",isUnassigned:!m.areaId,items:[]})}v.areas.get(w).items.push(m)}l=Array.from(p.values()).map(m=>{let f=g?`<div class="floor-heading"><ha-icon icon="${wt(m.floorIcon)}"></ha-icon><span>${wt(m.floorTitle)}</span></div>`:"",b=Array.from(m.areas.values()).map(y=>`
                <div class="area-group">
                  ${!(g&&!m.floorId&&y.isUnassigned&&m.areas.size===1)?`<div class="group-heading"><ha-icon icon="${wt(y.icon)}"></ha-icon><span>${wt(y.title)}</span></div>`:""}
                  <div class="batt-grid">
                    ${y.items.map(w=>this._renderBatteryCardHtml(w,e)).join("")}
                  </div>
                </div>
              `).join("");return`<div class="floor-section">${f}${b}</div>`}).join("")}else l=`
        <div class="batt-grid">
          ${[...d].sort((p,g)=>p.sortValue-g.sortValue||p.name.localeCompare(g.name)).map(p=>this._renderBatteryCardHtml(p,e)).join("")}
        </div>
      `;let h=this.shadowRoot.getElementById("batt-results");h&&(h.innerHTML=l),window.requestAnimationFrame(()=>this._syncStripOverflowFade())}getCardSize(){return 6}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-batteries-card")||customElements.define("mj-batteries-card",nn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-batteries-card")||window.customCards.push({type:"mj-batteries-card",name:"MJ Batteries card",description:"Visual battery monitor with health filters, level bars, and lowest-first sorting.",preview:!1});var rn={en:{"card.name":"MJ Cover card","card.description":"Native tile-style cover card with stateless (RTS) and My position support.","action.open":"Open","action.my":"My","action.stop":"Stop","action.close":"Close","state.open":"Open","state.closed":"Closed","state.opening":"Opening","state.closing":"Closing","editor.entity":"Cover entity","editor.name":"Name (optional)","editor.my_position_entity":"Favorite position button (optional)"},da:{"card.name":"MJ Gardinkort","card.description":"Gardinkort i native tile-stil med underst\xF8ttelse for RTS og favoritposition.","action.open":"Op","action.my":"My","action.stop":"Stop","action.close":"Ned","state.open":"\xC5ben","state.closed":"Lukket","state.opening":"\xC5bner","state.closing":"Lukker","editor.entity":"Gardin-entitet","editor.name":"Navn (valgfrit)","editor.my_position_entity":"Favoritposition-knap (valgfrit)"}};function Oo(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Gt(i,e="en"){return(rn[e]||rn.en)[i]??rn.en[i]??i}function Kt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function jo(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}var an=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature=""}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"cover"}}},{name:"name",selector:{text:{}}},{name:"my_position_entity",selector:{entity:{domain:"button"}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Gt(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(n=>n.startsWith("cover."))||"",name:"",my_position_entity:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-cover-card");this._config={name:"",my_position_entity:"",...e},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 2}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,r=Oo(t,e),n=e?.states?.[t.entity]||null,a=n?.attributes||{},o=a.assumed_state===!0,c=!!(Number(a.supported_features||0)&8),d=!!(t.my_position_entity&&e?.states?.[t.my_position_entity]&&e?.entities?.[t.my_position_entity]?.hidden_by==null&&e?.entities?.[t.my_position_entity]?.disabled_by==null),l=t.name||a.friendly_name||t.entity,h=a.icon||(!o&&n?.state==="open"?"mdi:blinds-open":"mdi:blinds"),u="";if(!o&&n){let g=`state.${n.state}`,m=Gt(g,r),f=a.current_position;f!=null&&!Number.isNaN(Number(f))?u=`${m} \xB7 ${Math.round(Number(f))}%`:u=m}let p=!o&&n?.state==="open";return{language:r,displayName:l,icon:h,subtitle:u,isAssumedState:o,isVisuallyOpen:p,supportsStop:c,hasMyButton:d}}_computeSignature(){let e=this._collectSnapshot();return`${e.language}|${e.displayName}|${e.subtitle}|${e.isAssumedState}|${e.isVisuallyOpen}|${e.supportsStop}|${e.hasMyButton}`}_render(){if(!this.shadowRoot)return;let e=this._collectSnapshot(),t=[{action:"open",icon:"mdi:arrow-up",label:Gt("action.open",e.language)}];e.hasMyButton&&t.push({action:"my",icon:"mdi:star-outline",label:Gt("action.my",e.language)}),e.supportsStop&&t.push({action:"stop",icon:"mdi:stop",label:Gt("action.stop",e.language)}),t.push({action:"close",icon:"mdi:arrow-down",label:Gt("action.close",e.language)});let r=e.isVisuallyOpen?"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)":"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",n=e.isVisuallyOpen?"var(--info-color, #03a9f4)":"var(--primary-text-color)";this.shadowRoot.innerHTML=`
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
          <span class="icon-badge" style="background: ${r}; color: ${n};">
            <ha-icon icon="${Kt(e.icon)}"></ha-icon>
          </span>
          <div class="text-col">
            <span class="cover-name">${Kt(e.displayName)}</span>
            ${e.subtitle?`<span class="cover-state">${Kt(e.subtitle)}</span>`:""}
          </div>
        </div>
        <div class="controls-bar" style="--cover-control-count: ${t.length};">
          ${t.map(o=>`
                <button type="button" class="ctrl-btn" data-cover-action="${o.action}" aria-label="${Kt(o.label)}" title="${Kt(o.label)}">
                  <ha-icon icon="${o.icon}"></ha-icon>
                  <span class="ctrl-label">${Kt(o.label)}</span>
                </button>
              `).join("")}
        </div>
      </ha-card>
    `;let a=this.shadowRoot.getElementById("cover-header");a&&a.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}),this.shadowRoot.querySelectorAll(".ctrl-btn").forEach(o=>{o.addEventListener("click",s=>{if(s.stopPropagation(),!this._hass)return;let c=o.getAttribute("data-cover-action");jo("light"),c==="open"?this._hass.callService("cover","open_cover",{entity_id:this._config.entity}):c==="close"?this._hass.callService("cover","close_cover",{entity_id:this._config.entity}):c==="stop"?this._hass.callService("cover","stop_cover",{entity_id:this._config.entity}):c==="my"&&this._config.my_position_entity&&this._hass.callService("button","press",{entity_id:this._config.my_position_entity})})})}};customElements.get("mj-cover-card")||customElements.define("mj-cover-card",an);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-cover-card")||window.customCards.push({type:"mj-cover-card",name:"MJ Cover card",description:"Native tile-style cover card with stateless (RTS) and optional My position button support.",preview:!0});var on={en:{"card.default_title":"Devices","card.description":"Human-friendly native-look device list with battery, update, and health indicators.","filter.all":"All","filter.battery":"Battery","filter.attention":"Attention","status.update_available":"Update","status.offline":"Offline","status.unavailable":"Unavailable","status.low_battery":"Low battery","empty.no_devices":"No devices found","empty.no_matches":"No devices match this filter","section.unassigned":"Other devices","section.other_areas":"Other areas","search.placeholder":"Search devices...","search.toggle":"Search devices","search.clear":"Clear search","editor.title":"Title","editor.area_id":"Area (optional)","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter pills","editor.show_manufacturer":"Show model subtitle","editor.show_unassigned":"Show unassigned devices","editor.compact":"Compact rows"},da:{"card.default_title":"Enheder","card.description":"Overskuelig enhedsliste i native stil med batteri-, opdaterings- og statusindikatorer.","filter.all":"Alle","filter.battery":"Batteri","filter.attention":"Opm\xE6rksomhed","status.update_available":"Opdatering","status.offline":"Offline","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","empty.no_devices":"Ingen enheder fundet","empty.no_matches":"Ingen enheder matcher filteret","section.unassigned":"\xD8vrige enheder","section.other_areas":"\xD8vrige omr\xE5der","search.placeholder":"S\xF8g i enheder...","search.toggle":"S\xF8g i enheder","search.clear":"Ryd s\xF8gning","editor.title":"Titel","editor.area_id":"Omr\xE5de (valgfrit)","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterknapper","editor.show_manufacturer":"Vis model som undertitel","editor.show_unassigned":"Vis enheder uden omr\xE5de","editor.compact":"Kompakte r\xE6kker"}},Bo=[["light","mdi:lightbulb-outline"],["climate","mdi:thermostat"],["cover","mdi:blinds-horizontal"],["fan","mdi:air-purifier"],["media_player","mdi:speaker"],["camera","mdi:cctv"],["lock","mdi:lock-outline"],["siren","mdi:bullhorn-outline"],["switch","mdi:toggle-switch-outline"],["binary_sensor","mdi:motion-sensor"],["sensor","mdi:gauge"],["button","mdi:gesture-tap-button"],["update","mdi:package-up"]];function Ho(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function sn(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ze(i,e="en"){return(on[e]||on.en)[i]??on.en[i]??i}function Re(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Fo(i,e){if(e)return"mdi:battery-alert";if(i===null||Number.isNaN(i))return"mdi:battery";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return t===100?"mdi:battery":`mdi:battery-${t}`}function zo(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function qo(i){zo("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",i);let e=new Event("location-changed",{bubbles:!0,composed:!0});window.dispatchEvent(e)}var ln=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter="all",this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"area_id",selector:{area:{}}},{type:"grid",name:"",schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}},{name:"show_manufacturer",selector:{boolean:{}}},{name:"show_unassigned",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ze(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"",low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1}}setConfig(e){this._config={title:"",area_id:null,low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1,excluded_devices:[],excluded_areas:[],excluded_labels:[],compact:!1,...e||{}},this._activeFilter=this._loadSavedFilter(),this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeRenderSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeRenderSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 4}getGridOptions(){return{columns:12,min_columns:6}}_storageKey(){return`mj_devices_card:${this._config?.area_id||"all_areas"}:filter`}_loadSavedFilter(){try{let e=window.localStorage?.getItem(this._storageKey());if(e==="all"||e==="battery"||e==="attention")return e}catch{}return"all"}_saveFilter(e){try{window.localStorage?.setItem(this._storageKey(),e)}catch{}}_collectDeviceRecords(){let e=this._hass;if(!e?.devices)return[];let t=new Set(this._config.excluded_devices||[]),r=new Set(this._config.excluded_areas||[]),n=new Set(this._config.excluded_labels||[]),a=this._config.area_id||null,o=Number(this._config.low_battery_threshold??20),s=e.devices||{},c=p=>{let g=[],m=new Set,f=p||null,b=0;for(;f&&!m.has(f)&&b<6;){m.add(f);let y=s[f];if(!y)break;g.push(y),f=y.parent_device_id||null,b+=1}return g},d=p=>{for(let g of c(p))if(g.area_id)return g.area_id;return null},l=p=>{let g=s[p];if(!g?.parent_device_id)return p;let m=d(g.parent_device_id);return!g.area_id||g.area_id===m?l(g.parent_device_id):p},h=new Map;for(let[p,g]of Object.entries(e.entities||{})){let m=g?.device_id;if(!m||g.hidden===!0||g.hidden_by!=null||g.disabled_by!=null||!e.states?.[p])continue;let f=l(m);h.has(f)||h.set(f,[]),h.get(f).push({entityId:p,entityEntry:g,stateObj:e.states[p]})}let u=[];for(let p of Object.values(s)){if(!p)continue;if(p.parent_device_id){let $=d(p.parent_device_id);if(!p.area_id||p.area_id===$)continue}let g=c(p.id);if(g.some($=>$.disabled_by!=null||t.has($.id))||n.size>0&&g.flatMap(O=>Array.isArray(O.labels)?O.labels:[]).some(O=>n.has(O)))continue;let m=d(p.id);if(a){if(m!==a)continue}else if(m&&r.has(m)||!m&&!this._config.show_unassigned)continue;let f=h.get(p.id)||[];if(f.length===0)continue;let b=null,y=null,v=!1,w=!1,x=!1,_=!1,S=!1,C=new Set;for(let{entityId:$,stateObj:O}of f){let B=$.split(".")[0];C.add(B);let Y=O?.state,J=O?.attributes?.device_class,F=$.toLowerCase();if(Y==="unavailable"&&(S=!0),B==="sensor"&&J==="battery"){w=!0;let ie=Number(Y);Number.isNaN(ie)||(b=Math.round(ie),y=`${b}%`,ie<=o&&(v=!0))}else B==="binary_sensor"&&J==="battery"&&(w=!0,Y==="on"&&(v=!0));B==="update"&&Y==="on"&&(x=!0),(B==="binary_sensor"&&(J==="connectivity"||F.endsWith("_online"))&&Y==="off"||B==="sensor"&&F.endsWith("_node_status")&&(Y==="dead"||Y==="unavailable"))&&(_=!0)}let E="mdi:devices";for(let[$,O]of Bo)if(C.has($)){E=O;break}let A=p.name_by_user||p.name||p.id,R=[];if(this._config.show_manufacturer){let $=p.model||p.manufacturer||"";$&&$.toLowerCase()!==A.toLowerCase()&&R.push($)}let M=v||x||_||S;u.push({id:p.id,name:A,subtitle:R.join(" \xB7 "),areaId:m,areaName:m&&e.areas?.[m]?.name||"",icon:E,hasBattery:w,batteryPercentage:b,batteryText:y,isLowBattery:v,hasPendingUpdate:x,isOffline:_,hasUnavailable:S,needsAttention:M})}return u.sort((p,g)=>p.needsAttention!==g.needsAttention?p.needsAttention?-1:1:p.name.localeCompare(g.name))}_computeRenderSignature(){let e=sn(this._config,this._hass),r=this._collectDeviceRecords().map(n=>`${n.id}:${n.batteryText||""}:${n.isLowBattery?1:0}:${n.hasPendingUpdate?1:0}:${n.isOffline?1:0}:${n.hasUnavailable?1:0}`).join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${r}`}_groupRecordsByFloorAndArea(e,t){if(this._config.area_id)return[{floorTitle:null,floorIcon:null,areaGroups:[{groupTitle:null,areaId:this._config.area_id,items:e}]}];let r=Object.values(this._hass?.areas||{}),n=Object.values(this._hass?.floors||{}),a=new Map,o=[];for(let h of e)h.areaId&&this._hass?.areas?.[h.areaId]?(a.has(h.areaId)||a.set(h.areaId,[]),a.get(h.areaId).push(h)):o.push(h);let s=new Set,c=[];for(let h of n){let u=[];for(let p of r)if(p.floor_id===h.floor_id&&!s.has(p.area_id)){s.add(p.area_id);let g=a.get(p.area_id);g&&g.length>0&&u.push({groupTitle:p.name,groupIcon:p.icon||"mdi:home-outline",areaId:p.area_id,items:g})}u.length>0&&c.push({floorTitle:h.name,floorIcon:Ho(h),areaGroups:u})}let d=[];for(let h of r)if(!s.has(h.area_id)){s.add(h.area_id);let u=a.get(h.area_id);u&&u.length>0&&d.push({groupTitle:h.name,groupIcon:h.icon||"mdi:home-outline",areaId:h.area_id,items:u})}let l=c.length>0;return d.length>0&&c.push({floorTitle:l?Ze("section.other_areas",t):null,floorIcon:l?"mdi:home-group":null,areaGroups:d}),o.length>0&&c.push({floorTitle:l?Ze("section.unassigned",t):null,floorIcon:l?"mdi:devices":null,areaGroups:[{groupTitle:l?null:Ze("section.unassigned",t),groupIcon:"mdi:home-group",areaId:null,items:o}]}),c}_renderDeviceRow(e,t){let r=[];if(e.isOffline||e.hasUnavailable){let s=e.isOffline?Ze("status.offline",t):Ze("status.unavailable",t);r.push(`<span class="pill pill-warning"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${Re(s)}</span>`)}if(e.hasPendingUpdate&&r.push(`<span class="pill pill-info"><ha-icon icon="mdi:update"></ha-icon>${Re(Ze("status.update_available",t))}</span>`),e.hasBattery){let s=Fo(e.batteryPercentage,e.isLowBattery),c=e.batteryText||Ze("status.low_battery",t),d=e.isLowBattery?"pill pill-danger":"pill pill-neutral";r.push(`<span class="${d}"><ha-icon icon="${s}"></ha-icon>${Re(c)}</span>`)}let n=e.needsAttention?"device-row attention":"device-row",a=e.needsAttention?"device-icon attention":"device-icon",o=e.subtitle?`<div class="device-subtitle">${Re(e.subtitle)}</div>`:"";return`
      <button
        type="button"
        class="${n}"
        data-device-id="${Re(e.id)}"
        aria-label="${Re(e.name)}"
      >
        <div class="${a}">
          <ha-icon icon="${Re(e.icon)}"></ha-icon>
        </div>
        <div class="device-meta">
          <div class="device-name">${Re(e.name)}</div>
          ${o}
        </div>
        <div class="device-badges">
          ${r.join("")}
          <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </div>
      </button>
    `}_buildResultsHtml(e,t){let r=this._searchQuery.trim().toLowerCase(),n=e.filter(o=>this._activeFilter==="battery"&&!o.hasBattery||this._activeFilter==="attention"&&!o.needsAttention?!1:r?o.name.toLowerCase().includes(r)||(o.subtitle||"").toLowerCase().includes(r)||(o.areaName||"").toLowerCase().includes(r):!0);return e.length===0?`<div class="empty-state">${Re(Ze("empty.no_devices",t))}</div>`:n.length===0?`<div class="empty-state">${Re(Ze("empty.no_matches",t))}</div>`:this._groupRecordsByFloorAndArea(n,t).map(o=>{let s=o.floorTitle?`<div class="floor-heading"><ha-icon icon="${Re(o.floorIcon||"mdi:home-floor-a")}"></ha-icon><span>${Re(o.floorTitle)}</span></div>`:"",c=o.areaGroups.map(d=>{let l=d.groupTitle?`<div class="group-header"><ha-icon icon="${Re(d.groupIcon||"mdi:home-outline")}"></ha-icon><span>${Re(d.groupTitle)}</span></div>`:"",h=d.items.map(u=>this._renderDeviceRow(u,t)).join("");return`<div class="device-group">${l}<div class="device-list">${h}</div></div>`}).join("");return`<div class="floor-section">${s}${c}</div>`}).join("")}_bindResultEvents(){this.shadowRoot&&this.shadowRoot.querySelectorAll(".device-row").forEach(e=>{e.addEventListener("click",()=>{let t=e.getAttribute("data-device-id");t&&qo(`/config/devices/device/${t}`)})})}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=sn(this._config,this._hass),r=this._collectDeviceRecords();e.innerHTML=this._buildResultsHtml(r,t),this._bindResultEvents()}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-bar")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),r=!!(t&&this.shadowRoot.activeElement===t),n=t?.selectionStart??null,a=t?.selectionEnd??null,o=sn(this._config,this._hass),s=this._collectDeviceRecords(),c=s.filter(y=>y.hasBattery).length,d=s.filter(y=>y.needsAttention).length,l=this._config.show_filters!==!1&&s.length>3,h=this._config.title||"",u=this._buildResultsHtml(s,o),p=l?`
        <div class="toolbar-row">
          <div class="filter-bar" role="tablist">
            <button type="button" class="filter-chip ${this._activeFilter==="all"?"active":""}" data-filter="all">
              ${Re(Ze("filter.all",o))} <span class="chip-count">${s.length}</span>
            </button>
            ${c>0?`<button type="button" class="filter-chip ${this._activeFilter==="battery"?"active":""}" data-filter="battery">
                    ${Re(Ze("filter.battery",o))} <span class="chip-count">${c}</span>
                  </button>`:""}
            ${d>0?`<button type="button" class="filter-chip ${this._activeFilter==="attention"?"active":""}" data-filter="attention">
                    ${Re(Ze("filter.attention",o))} <span class="chip-count chip-alert">${d}</span>
                  </button>`:""}
          </div>
          <button
            type="button"
            class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
            id="toggle-search"
            aria-label="${Re(Ze("search.toggle",o))}"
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
                  value="${Re(this._searchQuery)}"
                  placeholder="${Re(Ze("search.placeholder",o))}"
                />
                <button type="button" class="search-clear" id="clear-search" aria-label="${Re(Ze("search.clear",o))}">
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
        ${h?`<div class="card-title">${Re(h)}</div>`:""}
        ${p}
        <div class="results-container">${u}</div>
      </div>
    `;let g=this.shadowRoot.querySelector(".filter-bar");if(g){e>0&&(g.scrollLeft=e);let y=()=>{let v=g.scrollLeft>4,w=g.scrollLeft+g.clientWidth<g.scrollWidth-4;g.classList.toggle("has-more-left",v),g.classList.toggle("has-more-right",w)};g.addEventListener("scroll",y,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(y).observe(g),window.requestAnimationFrame(()=>{e>0&&(g.scrollLeft=e),y()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(y=>{y.addEventListener("click",()=>{let v=y.getAttribute("data-filter")||"all";this._activeFilter=v,this._saveFilter(v),this._lastRenderSignature=this._computeRenderSignature(),this._render()})});let m=this.shadowRoot.getElementById("toggle-search");m&&m.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let f=this.shadowRoot.getElementById("search-input");if(f){if(r&&(f.focus(),n!==null&&a!==null))try{f.setSelectionRange(n,a)}catch{}f.addEventListener("input",()=>{this._searchQuery=f.value||"",this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}),f.addEventListener("keydown",y=>{y.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let b=this.shadowRoot.getElementById("clear-search");b&&b.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let y=this.shadowRoot.getElementById("search-input");y&&(y.value="",y.focus()),this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents()}};customElements.get("mj-devices-card")||customElements.define("mj-devices-card",ln);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-devices-card")||window.customCards.push({type:"mj-devices-card",name:"MJ Devices card",description:"Human-friendly native-look device list with battery, update, and health indicators, GUI editor, and localStorage filter persistence.",preview:!0});var cn={da:{"card.default_title":"Elpriser","status.unavailable":"Ingen elprisdata tilg\xE6ngelig","status.now":"Nu","status.today":"I dag","status.tomorrow":"I morgen","status.both_days":"48 timer","status.tomorrow_pending":"Morgendagens priser frigives ca. kl. 13:00","view.chart":"Graf","view.timeline":"Tidslinje","tier.low":"Billig","tier.medium":"Normal","tier.high":"Dyr","tier.extreme":"Ekstremt dyr","kpi.lowest":"Laveste","kpi.highest":"H\xF8jeste","kpi.remaining_lowest":"Billigst tilbage","kpi.average":"Gennemsnit","planner.label":"Bedste tidspunkt","planner.badge":"Bedste","planner.average_prefix":"snit","planner.no_window":"Ikke nok kommende timer","inspect.lowest_tag":"Dagens laveste","inspect.highest_tag":"Dagens h\xF8jeste","inspect.best_window_tag":"Bedste vindue","inspect.period_tag":"Valgt periode","inspect.reset_now":"Tilbage til nu","legend.cheap":"Billig","legend.medium":"Normal","legend.expensive":"Dyr","legend.extreme":"Ekstrem spids","blocks.upcoming_title":"Prisperioder","unit.hour_short":"t","unit.currency_per_kwh":"kr./kWh"},en:{"card.default_title":"Energy prices","status.unavailable":"No electricity price data available","status.now":"Now","status.today":"Today","status.tomorrow":"Tomorrow","status.both_days":"48 hours","status.tomorrow_pending":"Tomorrow's prices are usually published around 13:00","view.chart":"Chart","view.timeline":"Timeline","tier.low":"Cheap","tier.medium":"Normal","tier.high":"Expensive","tier.extreme":"Extreme peak","kpi.lowest":"Lowest","kpi.highest":"Highest","kpi.remaining_lowest":"Lowest remaining","kpi.average":"Average","planner.label":"Best time window","planner.badge":"Best","planner.average_prefix":"avg","planner.no_window":"Not enough upcoming hours","inspect.lowest_tag":"Daily lowest","inspect.highest_tag":"Daily highest","inspect.best_window_tag":"Best window","inspect.period_tag":"Selected period","inspect.reset_now":"Back to now","legend.cheap":"Cheap","legend.medium":"Normal","legend.expensive":"Expensive","legend.extreme":"Extreme peak","blocks.upcoming_title":"Price periods","unit.hour_short":"h","unit.currency_per_kwh":"DKK/kWh"}},Vo={entity:"Energy price sensor",title:"Card title (optional)",default_view:"Default view",default_range:"Default time range",default_window_hours:"Default best window duration (hours)",currency_suffix:"Currency unit override (optional)",display_language:"Display language",low_ratio:"Relative low price threshold ratio",high_ratio:"Relative high price threshold ratio",absolute_low_entity:"Absolute low price helper entity (always cheap)",absolute_low_price:"Absolute low price static fallback",absolute_medium_entity:"Absolute medium price helper entity (at least medium)",absolute_medium_price:"Absolute medium price static fallback",absolute_high_entity:"Absolute high price helper entity (always expensive)",absolute_high_price:"Absolute high price static fallback",show_threshold_lines:"Show horizontal threshold lines on chart",show_extreme_labels:"Show min and max price labels on chart",show_kpis:"Show lowest and highest summary tiles",show_planner:"Show best time window planner",show_periods:"Show price period chips",show_legend:"Show color legend"};function Uo(i,e){let r=(i?.display_language&&i.display_language!=="auto"?i.display_language:i?.language)||e?.language||e?.locale?.language||"en";return String(r).split("-")[0].toLowerCase()}function Wo(i,e){return e?.locale?.language?e.locale.language:i==="da"?"da-DK":"en-GB"}function de(i,e){return(cn[e]||cn.en)[i]||cn.en[i]||i}function Ie(i,e,t){if(typeof i!="number"||Number.isNaN(i))return"--";let r=Wo(e,t);return i.toLocaleString(r,{minimumFractionDigits:2,maximumFractionDigits:2})}function ft(i){return String(i).padStart(2,"0")}function Yt(i,e){let t=new Date(i.getTime()+e*60*1e3);return`${ft(i.getHours())}:${ft(i.getMinutes())} - ${ft(t.getHours())}:${ft(t.getMinutes())}`}function Go(i,e){return`${ft(i.getHours())}:${ft(i.getMinutes())} - ${ft(e.getHours())}:${ft(e.getMinutes())}`}function Nt(i){return`${ft(i.getHours())}:${ft(i.getMinutes())}`}function ii(i,e){return i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate()}function Xt(i,e,t){return ii(i,e)?de("status.today",t):de("status.tomorrow",t)}var dn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._viewMode="chart",this._rangeMode="both",this._windowHours=2,this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._hasLoadedPreferences=!1,this._lastStateSignature=null,this._renderContext=null,this._chartGeometry=null,this._refreshTimerId=null}connectedCallback(){this._startMinuteRefreshTimer()}disconnectedCallback(){this._stopMinuteRefreshTimer()}_startMinuteRefreshTimer(){this._stopMinuteRefreshTimer(),this._refreshTimerId=window.setInterval(()=>{if(!this._hass)return;let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())},6e4)}_stopMinuteRefreshTimer(){this._refreshTimerId!==null&&(window.clearInterval(this._refreshTimerId),this._refreshTimerId=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:[{domain:"sensor"}]}}},{name:"title",selector:{text:{}}},{type:"expandable",title:"Defaults",icon:"mdi:tune",flatten:!0,schema:[{name:"default_view",selector:{select:{mode:"dropdown",options:[{label:"Chart",value:"chart"},{label:"Timeline",value:"timeline"}]}}},{name:"default_range",selector:{select:{mode:"dropdown",options:[{label:"Today",value:"today"},{label:"Tomorrow",value:"tomorrow"},{label:"48 hours",value:"both"}]}}},{name:"default_window_hours",selector:{number:{min:1,max:4,step:1,mode:"slider",unit_of_measurement:"h"}}},{name:"currency_suffix",selector:{text:{}}},{name:"display_language",selector:{select:{mode:"dropdown",options:[{label:"Automatic (Home Assistant language)",value:"auto"},{label:"Danish",value:"da"},{label:"English",value:"en"}]}}}]},{type:"expandable",title:"Price thresholds",icon:"mdi:cash-multiple",flatten:!0,schema:[{name:"low_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"high_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"absolute_low_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_low_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_medium_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_medium_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_high_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_high_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}}]},{type:"expandable",title:"Display options",icon:"mdi:eye-outline",flatten:!0,schema:[{name:"show_threshold_lines",selector:{boolean:{}}},{name:"show_extreme_labels",selector:{boolean:{}}},{name:"show_kpis",selector:{boolean:{}}},{name:"show_planner",selector:{boolean:{}}},{name:"show_periods",selector:{boolean:{}}},{name:"show_legend",selector:{boolean:{}}}]}],computeLabel:e=>Vo[e.name]||e.name}}static getStubConfig(e,t=[]){let r=e?.states||{},a={entity:t.find(o=>{if(!o.startsWith("sensor."))return!1;let s=r[o]?.attributes||{};return Array.isArray(s.raw_today)||Array.isArray(s.today)||Array.isArray(s.prices)})||t.find(o=>/^sensor\.(energi_data_service|nordpool|tibber|epex|stromligning)/.test(o))||"sensor.energi_data_service",default_view:"chart",default_range:"both",default_window_hours:2,show_threshold_lines:!0,show_extreme_labels:!0,show_kpis:!0,show_planner:!0,show_periods:!0,show_legend:!0};return r["input_number.energy_price_threshold_low"]&&(a.absolute_low_entity="input_number.energy_price_threshold_low"),r["input_number.energy_price_threshold_medium"]&&(a.absolute_medium_entity="input_number.energy_price_threshold_medium"),r["input_number.energy_price_threshold_high"]&&(a.absolute_high_entity="input_number.energy_price_threshold_high"),a}setConfig(e){if(!e||!e.entity)throw new Error("Please specify an energy price sensor entity.");let t=this._config||{},r=t.entity!==e.entity,n={entity:e.entity,title:e.title||"",display_language:e.display_language||"auto",default_view:e.default_view==="timeline"?"timeline":"chart",default_range:["today","tomorrow","both"].includes(e.default_range)?e.default_range:"both",default_window_hours:[1,2,3,4].includes(Number(e.default_window_hours))?Number(e.default_window_hours):2,low_ratio:typeof e.low_ratio=="number"?e.low_ratio:.25,high_ratio:typeof e.high_ratio=="number"?e.high_ratio:.66,absolute_low_entity:e.absolute_low_entity||"",absolute_medium_entity:e.absolute_medium_entity||"",absolute_high_entity:e.absolute_high_entity||"",absolute_low_price:typeof e.absolute_low_price=="number"?e.absolute_low_price:null,absolute_medium_price:typeof e.absolute_medium_price=="number"?e.absolute_medium_price:null,absolute_high_price:typeof e.absolute_high_price=="number"?e.absolute_high_price:null,currency_suffix:e.currency_suffix||"",show_threshold_lines:e.show_threshold_lines!==!1,show_extreme_labels:e.show_extreme_labels!==!1,show_kpis:e.show_kpis!==!1,show_planner:e.show_planner!==!1,show_periods:e.show_periods!==!1,show_legend:e.show_legend!==!1};this._config=n,!this._hasLoadedPreferences||r?(this._viewMode=n.default_view,this._rangeMode=n.default_range,this._windowHours=n.default_window_hours,this._loadPreferences(),this._hasLoadedPreferences=!0):(t.default_view!==n.default_view&&(this._viewMode=n.default_view),t.default_range!==n.default_range&&(this._rangeMode=n.default_range),t.default_window_hours!==n.default_window_hours&&(this._windowHours=n.default_window_hours)),this._lastStateSignature=null,this._hass&&this._render()}_storageKey(){return`mj_energy_price_card_prefs:${this._config?.entity||"default"}`}_loadPreferences(){try{let e=window.localStorage?.getItem(this._storageKey());if(!e)return;let t=JSON.parse(e);t&&typeof t=="object"&&((t.viewMode==="chart"||t.viewMode==="timeline")&&(this._viewMode=t.viewMode),["today","tomorrow","both"].includes(t.rangeMode)&&(this._rangeMode=t.rangeMode),[1,2,3,4].includes(Number(t.windowHours))&&(this._windowHours=Number(t.windowHours)))}catch{}}_savePreferences(){try{window.localStorage?.setItem(this._storageKey(),JSON.stringify({viewMode:this._viewMode,rangeMode:this._rangeMode,windowHours:this._windowHours}))}catch{}}set hass(e){this._hass=e;let t=this._computeStateSignature();t!==this._lastStateSignature&&(this._lastStateSignature=t,this._render())}getCardSize(){return 7}getGridOptions(){return{columns:12,min_columns:6}}_computeStateSignature(){if(!this._hass||!this._config.entity)return"";let e=this._hass.states[this._config.entity],t=this._config.absolute_low_entity?this._hass.states[this._config.absolute_low_entity]?.state:"",r=this._config.absolute_medium_entity?this._hass.states[this._config.absolute_medium_entity]?.state:"",n=this._config.absolute_high_entity?this._hass.states[this._config.absolute_high_entity]?.state:"",a=Math.floor(Date.now()/6e4);return[e?.state,e?.last_updated,e?.attributes?.tomorrow_valid,t,r,n,this._hass.language,a].join("|")}_resolveThreshold(e,t){let r=this._config[e];if(r&&this._hass?.states?.[r]){let a=Number(this._hass.states[r].state);if(!Number.isNaN(a)&&Number.isFinite(a))return a}let n=this._config[t];return typeof n=="number"&&!Number.isNaN(n)?n:null}_parseRawEntries(e){if(!Array.isArray(e)||!e.length)return[];let t=e.map(n=>{if(!n||typeof n!="object")return null;let a=n.hour??n.start??n.startsAt??n.starts_at??n.start_time??n.time,o=n.price??n.value??n.total??n.price_per_kwh,s=new Date(a),c=Number(o);return Number.isNaN(s.getTime())||Number.isNaN(c)?null:{start:s,price:c}}).filter(Boolean).sort((n,a)=>n.start.getTime()-a.start.getTime()),r=t.length>=2?Math.max(15,Math.round((t[1].start.getTime()-t[0].start.getTime())/6e4)):60;return t.map(n=>({...n,intervalMinutes:r,key:n.start.toISOString()}))}_parseFlatPriceList(e,t){if(!Array.isArray(e)||!e.length)return[];let r=new Date,n=new Date(r.getFullYear(),r.getMonth(),r.getDate()+t,0,0,0,0),a=e.length>=92?15:60;return e.map((o,s)=>{let c=Number(o);if(Number.isNaN(c))return null;let d=new Date(n.getTime()+s*a*6e4);return{start:d,price:c,dayOffset:t,intervalMinutes:a,key:d.toISOString()}}).filter(Boolean)}_extractDayDatasets(e){let t=new Date,r=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),n=[],a=[];if(Array.isArray(e.raw_today)&&e.raw_today.length?n=this._parseRawEntries(e.raw_today).map(s=>({...s,dayOffset:0})):Array.isArray(e.today)&&e.today.length&&(n=this._parseFlatPriceList(e.today,0)),(e.tomorrow_valid===void 0?!0:!!e.tomorrow_valid)&&(Array.isArray(e.raw_tomorrow)&&e.raw_tomorrow.length?a=this._parseRawEntries(e.raw_tomorrow).map(s=>({...s,dayOffset:1})):Array.isArray(e.tomorrow)&&e.tomorrow.length&&(a=this._parseFlatPriceList(e.tomorrow,1))),!n.length){let s=Array.isArray(e.prices)?e.prices:Array.isArray(e.data)?e.data:null;if(s&&s.length){let c=this._parseRawEntries(s);n=c.filter(d=>ii(d.start,t)).map(d=>({...d,dayOffset:0})),a=c.filter(d=>ii(d.start,r)).map(d=>({...d,dayOffset:1}))}}return{todayRawSlots:n,tomorrowRawSlots:a,hasTomorrow:a.length>0}}_classifyDaySlots(e,t){if(!e.length)return{slots:[],minSlot:null,maxSlot:null,averagePrice:null,isExtremeDay:!1};let r=e[0],n=e[0],a=0;for(let l of e)a+=l.price,l.price<r.price&&(r=l),l.price>n.price&&(n=l);let o=a/e.length,s=n.price-r.price,c=t.high!==null&&r.price>=t.high&&n.price>=t.high,d=e.map(l=>{let h=l.key===r.key,u=l.key===n.key,p="medium";if(c&&u)p="extreme";else if(t.low!==null&&l.price<=t.low)p="low";else if(t.high!==null&&l.price>=t.high)p="high";else{let g=s>0?(l.price-r.price)/s:0;g<=this._config.low_ratio?p="low":g<=this._config.high_ratio?p="medium":p="high",t.medium!==null&&l.price>=t.medium&&p==="low"&&(p="medium")}return{...l,tier:p,isLowest:h,isHighest:u}});return{slots:d,minSlot:d.find(l=>l.isLowest)||d[0],maxSlot:d.find(l=>l.isHighest)||d[0],averagePrice:o,isExtremeDay:c}}_findBestUpcomingWindow(e,t,r){let n=t>0?e.filter(g=>g.start.getTime()+g.intervalMinutes*6e4>t):e;if(!n.length)return null;let a=n[0].intervalMinutes||60,o=Math.max(1,Math.round(r*60/a));if(n.length<o)return null;let s=-1,c=1/0;for(let g=0;g<=n.length-o;g+=1){let m=0,f=!0;for(let y=0;y<o;y+=1){let v=n[g+y];if(m+=v.price,y>0){let w=n[g+y-1],x=w.intervalMinutes*6e4,_=v.start.getTime()-w.start.getTime();if(Math.abs(_-x)>6e4){f=!1;break}}}if(!f)continue;let b=m/o;b<c&&(c=b,s=g)}if(s<0)return null;let d=n.slice(s,s+o),l=d[0],h=d[d.length-1],u=new Date(h.start.getTime()+h.intervalMinutes*6e4),p=d.map(g=>g.price);return{id:"best_window",kind:"best_window",tier:l.tier,dayOffset:l.dayOffset,start:l.start,end:u,averagePrice:c,minPrice:Math.min(...p),maxPrice:Math.max(...p),slots:d,keys:new Set(d.map(g=>g.key)),firstKey:l.key}}_groupUpcomingPeriods(e,t){let r=t>0?e.filter(a=>a.start.getTime()+a.intervalMinutes*6e4>t):e;if(!r.length)return[];let n=[];for(let a of r){let o=n[n.length-1];o&&o.tier===a.tier&&o.dayOffset===a.dayOffset?(o.slots.push(a),o.end=new Date(a.start.getTime()+a.intervalMinutes*6e4),o.priceSum+=a.price,o.minPrice=Math.min(o.minPrice,a.price),o.maxPrice=Math.max(o.maxPrice,a.price)):n.push({tier:a.tier,dayOffset:a.dayOffset,start:a.start,end:new Date(a.start.getTime()+a.intervalMinutes*6e4),slots:[a],priceSum:a.price,minPrice:a.price,maxPrice:a.price})}return n.slice(0,8).map(a=>({...a,id:`period:${a.start.toISOString()}:${a.end.toISOString()}`,kind:"period",averagePrice:a.priceSum/a.slots.length,keys:new Set(a.slots.map(o=>o.key))}))}_tierColorCss(e){switch(e){case"low":return"var(--energy-tier-low, var(--success-color, #43a047))";case"medium":return"var(--energy-tier-medium, var(--warning-color, #ffa600))";case"high":return"var(--energy-tier-high, var(--error-color, #db4437))";case"extreme":return"var(--energy-tier-extreme, #c026d3)";default:return"var(--primary-color)"}}_computeIndexSpanForKeys(e,t){if(!t||!t.size||!e.length)return null;let r=-1,n=-1;return e.forEach((a,o)=>{t.has(a.key)&&(r===-1&&(r=o),n=o)}),r===-1?null:{startIndex:r,endIndex:n}}_renderChartSvg(e,t,r,n,a,o,s,c){let b=e.map(L=>L.price),y=Math.min(...b,0),v=Math.max(...b,.5),w=y<0?Math.floor(y*2)/2:0,x=Math.ceil((v+.35)*2)/2,_=Math.max(.5,x-w),S=L=>216-(L-w)/_*174,C=S(0),E=4,A=[];for(let L=0;L<=E;L+=1){let I=w+_*L/E,W=S(I);A.push(`
        <line x1="42" y1="${W.toFixed(1)}" x2="600" y2="${W.toFixed(1)}" class="grid-line ${Math.abs(I)<.001?"zero-line":""}" />
        <text x="36" y="${(W+3.5).toFixed(1)}" text-anchor="end" class="axis-label">${Ie(I,s,this._hass)}</text>
      `)}let R=[];this._config.show_threshold_lines&&o&&[{value:o.low,tier:"low"},{value:o.medium,tier:"medium"},{value:o.high,tier:"high"}].forEach(I=>{if(typeof I.value=="number"&&I.value>=w&&I.value<=x){let W=S(I.value),se=this._tierColorCss(I.tier);R.push(`
            <line
              x1="42"
              y1="${W.toFixed(1)}"
              x2="600"
              y2="${W.toFixed(1)}"
              stroke="${se}"
              class="threshold-line"
            />
            <text
              x="604"
              y="${(W+3.2).toFixed(1)}"
              fill="${se}"
              class="threshold-label"
            >${Ie(I.value,s,this._hass)}</text>
          `)}});let M=e.length,$=558/Math.max(1,M),O=M>36?1.5:M>24?2.5:4,B=Math.max(2,$-O);this._chartGeometry={svgWidth:640,paddingLeft:42,paddingRight:40,plotWidth:558,slotCount:M};let Y="",J="",F=null;for(let L=1;L<e.length;L+=1)if(e[L].dayOffset!==e[L-1].dayOffset){F=42+L*$;let I=600-F;Y=`
          <rect
            x="${F.toFixed(1)}"
            y="42"
            width="${Math.max(0,I).toFixed(1)}"
            height="174"
            class="tomorrow-shade"
          />
        `,J=`
          <line x1="${F.toFixed(1)}" y1="32" x2="${F.toFixed(1)}" y2="216" class="midnight-line" />
          <text x="${(F+6).toFixed(1)}" y="12" class="day-divider-label">${de("status.tomorrow",s)}</text>
        `;break}let ie="",re=this._computeIndexSpanForKeys(e,r?.keys),U=null;if(re&&this._config.show_planner){let L=42+re.startIndex*$,I=(re.endIndex-re.startIndex+1)*$,W=Math.min(578,Math.max(64,L+I/2));F!==null&&Math.abs(W-(F+26))<36&&(W=L+I/2),U=W,ie=`
        <g class="best-window-overlay">
          <rect
            x="${L.toFixed(1)}"
            y="42"
            width="${I.toFixed(1)}"
            height="174"
            rx="4"
            class="best-window-band"
          />
          <rect
            x="${L.toFixed(1)}"
            y="42"
            width="${I.toFixed(1)}"
            height="3.5"
            rx="1.5"
            class="best-window-cap"
          />
          <text
            x="${W.toFixed(1)}"
            y="${24 .toFixed(1)}"
            text-anchor="middle"
            class="best-window-label"
          >${de("planner.badge",s)}</text>
        </g>
      `}let Z="",he=n?.keys||null,H=this._computeIndexSpanForKeys(e,he);if(H&&n){let L=42+H.startIndex*$,I=(H.endIndex-H.startIndex+1)*$,W=n.kind==="best_window"?"var(--primary-color)":this._tierColorCss(n.tier);Z=`
        <g class="selected-period-group">
          <rect
            x="${L.toFixed(1)}"
            y="42"
            width="${I.toFixed(1)}"
            height="174"
            rx="5"
            fill="${W}"
            stroke="${W}"
            class="selected-period-band"
          />
          <rect
            x="${L.toFixed(1)}"
            y="42"
            width="${I.toFixed(1)}"
            height="4"
            rx="2"
            fill="${W}"
            class="selected-period-cap"
          />
        </g>
      `}let T=[],q=[],te=[],ue=[],j="",N=null,ne=M>40?6:M>24?4:3,fe=!!(he&&he.size);e.forEach((L,I)=>{let W=L.start.getTime(),se=W+L.intervalMinutes*6e4,me=se<=t,Pe=W<=t&&t<se,Oe=!fe&&!!a&&L.key===a,Ue=fe&&he.has(L.key),Ae=fe&&!he.has(L.key),ot=42+I*$+O/2,Se=42+(I+.5)*$;Oe&&(N=Se);let xe=S(L.price),Be=Math.min(xe,C),_e=Math.max(2,Math.abs(C-xe)),dt=Math.min(4,B/2,_e/2);if(T.push(`
        <g class="bar-group" data-slot-key="${L.key}" tabindex="0" role="button" aria-label="${Yt(L.start,L.intervalMinutes)} ${Ie(L.price,s,this._hass)}">
          <title>${Yt(L.start,L.intervalMinutes)} \xB7 ${Ie(L.price,s,this._hass)} ${c} (${de(`tier.${L.tier}`,s)})</title>
          <rect x="${(42+I*$).toFixed(1)}" y="42" width="${$.toFixed(1)}" height="174" fill="transparent" />
          <rect
            data-bar-key="${L.key}"
            data-center-x="${Se.toFixed(1)}"
            x="${ot.toFixed(1)}"
            y="${Be.toFixed(1)}"
            width="${B.toFixed(1)}"
            height="${_e.toFixed(1)}"
            rx="${dt.toFixed(1)}"
            fill="${this._tierColorCss(L.tier)}"
            class="price-bar ${me?"is-past":""} ${Oe?"is-selected":""} ${Pe?"is-current":""} ${Ue?"is-period-active":""} ${Ae?"is-period-dimmed":""}"
          />
        </g>
      `),Pe){let it=Math.min(1,Math.max(0,(t-W)/(se-W))),ae=42+(I+it)*$;j=`
          <line x1="${ae.toFixed(1)}" y1="36" x2="${ae.toFixed(1)}" y2="216" class="now-line" />
          <circle cx="${ae.toFixed(1)}" cy="${36 .toFixed(1)}" r="3.5" class="now-dot" />
        `}if(L.isLowest||L.isHighest){let it=Math.max(47,Be-5),ae=Ie(L.price,s,this._hass),be=Math.min(586,Math.max(56,Se)),ke=Math.max(37,it-7);for(let $e of ue)Math.abs($e.x-be)<34&&Math.abs($e.y-ke)<12&&(ke=Math.max(12,$e.y-12));U!==null&&Math.abs(U-be)<34&&Math.abs(24-ke)<11&&(ke=Math.min(38,it-6)),ue.push({x:be,y:ke}),te.push(`
          <circle cx="${Se.toFixed(1)}" cy="${it.toFixed(1)}" r="3" fill="${this._tierColorCss(L.tier)}" class="extreme-marker" />
          ${this._config.show_extreme_labels?`<text x="${be.toFixed(1)}" y="${ke.toFixed(1)}" text-anchor="middle" fill="${this._tierColorCss(L.tier)}" class="extreme-value-label">${ae}</text>`:""}
        `)}L.start.getMinutes()===0&&L.start.getHours()%ne===0&&q.push(`
          <text x="${Se.toFixed(1)}" y="236" text-anchor="middle" class="axis-label">${ft(L.start.getHours())}</text>
        `)});let G=!fe&&!!this._selectedSlotKey&&N!==null,V=N!==null?N.toFixed(1):42,Q=`
      <line
        x1="${V}"
        y1="36"
        x2="${V}"
        y2="216"
        class="scrub-line ${G?"":"is-hidden"}"
      />
    `;return`
      <svg viewBox="0 0 640 244" class="price-svg" preserveAspectRatio="none">
        ${Y}
        ${A.join("")}
        ${ie}
        ${Z}
        ${R.join("")}
        ${J}
        ${T.join("")}
        ${j}
        ${Q}
        ${te.join("")}
        ${q.join("")}
      </svg>
    `}_renderTimelineRow(e,t,r,n,a,o,s){if(!t||!t.slots.length)return"";let c=!!(a&&a.size),d=t.slots.map(h=>{let u=h.start.getTime(),p=u+h.intervalMinutes*6e4,g=p<=r,m=u<=r&&r<p,f=!c&&!!o&&h.key===o,b=this._config.show_planner&&n&&n.has(h.key),y=c&&a.has(h.key),v=c&&!a.has(h.key);return`
          <div
            class="timeline-segment ${g?"is-past":""} ${m?"is-current":""} ${f?"is-selected":""} ${b?"is-best-window":""} ${y?"is-period-active":""} ${v?"is-period-dimmed":""}"
            data-slot-key="${h.key}"
            style="background-color: ${this._tierColorCss(h.tier)};"
            title="${Yt(h.start,h.intervalMinutes)} \xB7 ${Ie(h.price,s,this._hass)}"
            aria-label="${Yt(h.start,h.intervalMinutes)} ${Ie(h.price,s,this._hass)}"
          >
            ${h.isLowest?'<span class="segment-pin pin-low"></span>':""}
            ${h.isHighest?'<span class="segment-pin pin-high"></span>':""}
          </div>
        `}).join(""),l=["00","03","06","09","12","15","18","21","24"].map(h=>`<span>${h}</span>`).join("");return`
      <div class="timeline-day">
        <div class="timeline-day-header">
          <span class="timeline-day-title">${e}</span>
          <span class="timeline-day-range">
            ${Ie(t.minSlot.price,s,this._hass)} \u2013 ${Ie(t.maxSlot.price,s,this._hass)}
          </span>
        </div>
        <div class="timeline-ribbon" data-day-offset="${t.slots[0].dayOffset}">${d}</div>
        <div class="timeline-ticks">${l}</div>
      </div>
    `}_buildInspectBarHtml(e,t=null){let r=this._renderContext;if(!r)return"";let{currentSlot:n,bestWindow:a,language:o,currencySuffix:s,nowDate:c}=r;if(t){let u=Xt(t.start,c,o),g=!ii(t.start,new Date(t.end.getTime()-1e3))?`${u} ${Nt(t.start)} - ${Xt(new Date(t.end.getTime()-1e3),c,o)} ${Nt(t.end)}`:`${u} ${Go(t.start,t.end)}`,m=t.kind==="best_window"?"var(--primary-color)":this._tierColorCss(t.tier),f=t.kind==="best_window"?de("inspect.best_window_tag",o):de(`tier.${t.tier}`,o),b=t.slots.length>1?`(${Ie(t.minPrice,o,this._hass)} \u2013 ${Ie(t.maxPrice,o,this._hass)})`:"";return`
        <div class="inspect-main">
          <span class="inspect-dot" style="background-color: ${m};"></span>
          <span class="inspect-time">${g}</span>
          <span class="inspect-price">${de("planner.average_prefix",o)} ${Ie(t.averagePrice,o,this._hass)} ${s}</span>
          ${b?`<span class="inspect-range">${b}</span>`:""}
          <span class="inspect-tag">${f}</span>
        </div>
        <button type="button" class="reset-btn" data-reset-now="true">${de("inspect.reset_now",o)}</button>
      `}if(!e)return"";let d=!!this._selectedSlotKey,l=Xt(e.start,c,o),h=[];return e.isLowest&&h.push(de("inspect.lowest_tag",o)),e.isHighest&&h.push(de("inspect.highest_tag",o)),this._config.show_planner&&a?.keys?.has(e.key)&&h.push(de("inspect.best_window_tag",o)),`
      <div class="inspect-main">
        <span class="inspect-dot" style="background-color: ${this._tierColorCss(e.tier)};"></span>
        <span class="inspect-time">${l} ${Yt(e.start,e.intervalMinutes)}</span>
        <span class="inspect-price">${Ie(e.price,o,this._hass)} ${s}</span>
        ${h.map(u=>`<span class="inspect-tag">${u}</span>`).join("")}
      </div>
      ${d?`<button type="button" class="reset-btn" data-reset-now="true">${de("inspect.reset_now",o)}</button>`:""}
    `}_clearPeriodHighlightInDom(){let e=this.shadowRoot;if(!e)return;this._selectedPeriodId=null;let t=e.querySelector(".selected-period-group");t&&t.remove(),e.querySelectorAll(".is-period-active, .is-period-dimmed").forEach(r=>{r.classList.remove("is-period-active","is-period-dimmed")}),e.querySelectorAll(".period-chip.active, .planner-bar.active, .kpi-tile.active").forEach(r=>{r.classList.remove("active")})}_updateSelectionDom(e,{lock:t=!0}={}){let r=this.shadowRoot,n=this._renderContext;if(!r||!n)return;this._selectedPeriodId&&this._clearPeriodHighlightInDom(),this._selectedSlotKey=e,t&&(this._lockedSlotKey=e);let a=!!e,o=e&&(n.visibleSlots.find(l=>l.key===e)||n.allSlots.find(l=>l.key===e))||n.defaultSlot;if(!o)return;let s=r.querySelector("[data-inspect-bar]");if(s){s.innerHTML=this._buildInspectBarHtml(o,null);let l=s.querySelector("[data-reset-now]");l&&l.addEventListener("click",()=>{this._updateSelectionDom(null,{lock:!0})})}let c=null;r.querySelectorAll("[data-bar-key]").forEach(l=>{let h=a&&l.getAttribute("data-bar-key")===o.key;l.classList.toggle("is-selected",h),h&&(c=l.getAttribute("data-center-x"))});let d=r.querySelector(".scrub-line");d&&(a&&c!==null?(d.setAttribute("x1",c),d.setAttribute("x2",c),d.classList.remove("is-hidden")):d.classList.add("is-hidden")),r.querySelectorAll(".timeline-segment").forEach(l=>{let h=a&&l.getAttribute("data-slot-key")===o.key;l.classList.toggle("is-selected",h)}),r.querySelectorAll(".kpi-tile[data-slot-key]").forEach(l=>{let h=a&&l.getAttribute("data-slot-key")===o.key;l.classList.toggle("active",h)})}_render(){try{this._renderInternal()}catch(e){this.shadowRoot&&(this.shadowRoot.innerHTML=`
          <ha-card>
            <div style="padding: 16px; color: var(--error-color, #db4437); font-size: 13px;">
              Energy price card render error: ${String(e?.message||e)}
            </div>
          </ha-card>
        `)}}_renderInternal(){if(!this.shadowRoot||!this._hass)return;let e=Uo(this._config,this._hass),t=this._hass.states[this._config.entity],r=this._config.title||de("card.default_title",e);if(!t||t.state==="unavailable"||t.state==="unknown"){this.shadowRoot.innerHTML=`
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
      `;return}let n=t.attributes||{},a=this._config.currency_suffix||n.unit_of_measurement||de("unit.currency_per_kwh",e),o={low:this._resolveThreshold("absolute_low_entity","absolute_low_price"),medium:this._resolveThreshold("absolute_medium_entity","absolute_medium_price"),high:this._resolveThreshold("absolute_high_entity","absolute_high_price")},{todayRawSlots:s,tomorrowRawSlots:c,hasTomorrow:d}=this._extractDayDatasets(n),l=this._classifyDaySlots(s,o),h=this._classifyDaySlots(c,o),u=[...l.slots,...h.slots],p=new Date,g=p.getTime(),m=u.find(N=>N.start.getTime()<=g&&g<N.start.getTime()+N.intervalMinutes*6e4)||l.slots[0],f=this._rangeMode==="tomorrow"&&!d?"today":this._rangeMode,b=l.slots;f==="tomorrow"&&d?b=h.slots:f==="both"&&d&&(b=u);let y=new Set(b.map(N=>N.key));if(this._selectedSlotKey&&!y.has(this._selectedSlotKey)&&(this._selectedSlotKey=null,this._lockedSlotKey=null),!b.length){this.shadowRoot.innerHTML=`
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
      `;return}let v=b.some(N=>N.tier==="extreme"),w=f==="tomorrow"?0:g,x=this._findBestUpcomingWindow(b,w,this._windowHours),_=this._groupUpcomingPeriods(b,w),S=new Map;x&&S.set(x.id,x),_.forEach(N=>{S.set(N.id,N)});let C=this._selectedPeriodId&&S.get(this._selectedPeriodId)||null;this._selectedPeriodId&&!C&&(this._selectedPeriodId=null);let E=m&&y.has(m.key)&&m||b[0],A=this._selectedSlotKey&&b.find(N=>N.key===this._selectedSlotKey)||E;this._renderContext={allSlots:u,visibleSlots:b,todaySlots:l.slots,tomorrowSlots:h.slots,currentSlot:m,defaultSlot:E,bestWindow:x,language:e,currencySuffix:a,nowDate:p};let R=Number(t.state),M=Number.isNaN(R)?m?.price:R,$=m?m.tier:"medium",O=b.length?b.reduce((N,ne)=>ne.price<N.price?ne:N,b[0]):null,B=b.length?b.reduce((N,ne)=>ne.price>N.price?ne:N,b[0]):null,Y=b.length?b.reduce((N,ne)=>N+ne.price,0)/b.length:null,J=b.filter(N=>N.start.getTime()+N.intervalMinutes*6e4>g),F=J.length?J.reduce((N,ne)=>ne.price<N.price?ne:N,J[0]):null,ie=f==="both"&&d,re=N=>{let ne=Yt(N.start,N.intervalMinutes);return ie?`${Xt(N.start,p,e)} ${ne}`:ne},U=x?Xt(x.start,p,e):"",Z=x&&!ii(x.start,new Date(x.end.getTime()-1e3)),he=x?Z?`${U} ${Nt(x.start)} - ${Xt(new Date(x.end.getTime()-1e3),p,e)} ${Nt(x.end)}`:`${U} ${Nt(x.start)} - ${Nt(x.end)}`:"",H=this._viewMode==="chart"?`
          <div class="chart-wrapper">
            ${this._renderChartSvg(b,g,x,C,this._selectedSlotKey,o,e,a)}
          </div>
        `:`
          <div class="timeline-wrapper">
            ${f!=="tomorrow"?this._renderTimelineRow(de("status.today",e),l,g,x?.keys,C?.keys,this._selectedSlotKey,e):""}
            ${f!=="today"&&d?this._renderTimelineRow(de("status.tomorrow",e),h,g,x?.keys,C?.keys,this._selectedSlotKey,e):""}
          </div>
        `,T=N=>!!(N&&!C&&this._selectedSlotKey===N.key),q=this._config.show_kpis?`
        <div class="kpi-grid">
          ${O?`
            <button type="button" class="kpi-tile ${T(O)?"active":""}" data-slot-key="${O.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-down-bold-circle-outline" style="color: ${this._tierColorCss(O.tier)};"></ha-icon>
                <span>${de("kpi.lowest",e)}</span>
              </div>
              <div class="kpi-value">${Ie(O.price,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${re(O)}</div>
            </button>
          `:""}
          ${B?`
            <button type="button" class="kpi-tile ${T(B)?"active":""}" data-slot-key="${B.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-up-bold-circle-outline" style="color: ${this._tierColorCss(B.tier)};"></ha-icon>
                <span>${de("kpi.highest",e)}</span>
              </div>
              <div class="kpi-value">${Ie(B.price,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${re(B)}</div>
            </button>
          `:""}
          ${f!=="tomorrow"&&F?`
            <button type="button" class="kpi-tile ${T(F)?"active":""}" data-slot-key="${F.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:clock-check-outline" style="color: ${this._tierColorCss(F.tier)};"></ha-icon>
                <span>${de("kpi.remaining_lowest",e)}</span>
              </div>
              <div class="kpi-value">${Ie(F.price,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${re(F)}</div>
            </button>
          `:Y!==null?`
            <div class="kpi-tile static">
              <div class="kpi-label">
                <ha-icon icon="mdi:chart-line-variant"></ha-icon>
                <span>${de("kpi.average",e)}</span>
              </div>
              <div class="kpi-value">${Ie(Y,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${de(f==="tomorrow"?"status.tomorrow":"status.today",e)}</div>
            </div>
          `:""}
        </div>
      `:"",te=this._config.show_planner?`
        <div class="planner-bar ${this._selectedPeriodId==="best_window"?"active":""}">
          <div class="planner-left">
            <div class="planner-title">
              <ha-icon icon="mdi:washing-machine"></ha-icon>
              <span>${de("planner.label",e)}</span>
            </div>
            <button type="button" class="planner-result" ${x?'data-period-id="best_window"':"disabled"}>
              ${x?`${he} (${de("planner.average_prefix",e)} ${Ie(x.averagePrice,e,this._hass)} ${a})`:de("planner.no_window",e)}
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
      `:"",ue=this._config.show_periods&&_.length?`
        <div class="periods-list">
          <div class="periods-title">${de("blocks.upcoming_title",e)}</div>
          <div class="periods-grid">
            ${_.map(N=>{let ne=this._selectedPeriodId===N.id,fe=f==="both"&&d?`${N.dayOffset===0?de("status.today",e):de("status.tomorrow",e)} `:"";return`
                  <button
                    type="button"
                    class="period-chip ${ne?"active":""}"
                    data-period-id="${N.id}"
                  >
                    <span class="period-dot" style="background-color: ${this._tierColorCss(N.tier)};"></span>
                    <span class="period-text">
                      <span class="period-time">${fe}${Nt(N.start)}\u2013${Nt(N.end)}</span>
                      <span class="period-meta">${de(`tier.${N.tier}`,e)} \xB7 ${de("planner.average_prefix",e)} ${Ie(N.averagePrice,e,this._hass)}</span>
                    </span>
                  </button>
                `}).join("")}
          </div>
        </div>
      `:"",j=this._config.show_legend?`
        <div class="legend-row">
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("low")};"></span>
            ${de("legend.cheap",e)}${o.low!==null?` <= ${Ie(o.low,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("medium")};"></span>
            ${de("legend.medium",e)}${o.medium!==null?` >= ${Ie(o.medium,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("high")};"></span>
            ${de("legend.expensive",e)}${o.high!==null?` >= ${Ie(o.high,e,this._hass)}`:""}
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
                <span class="card-title">${r}</span>
              </div>
              <div class="now-price-line">
                <span class="now-price">${Ie(M,e,this._hass)}</span>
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
              <button type="button" class="pill-btn ${f==="today"?"active":""}" data-range="today">
                ${de("status.today",e)}
              </button>
              <button type="button" class="pill-btn ${f==="tomorrow"?"active":""} ${d?"":"disabled"}" data-range="tomorrow" ${d?"":"disabled"}>
                ${de("status.tomorrow",e)}
              </button>
              <button type="button" class="pill-btn ${f==="both"?"active":""}" data-range="both">
                ${de("status.both_days",e)}
              </button>
            </div>
            ${d?"":`<span class="pending-note">${de("status.tomorrow_pending",e)}</span>`}
          </div>

          ${A||C?`<div class="inspect-bar" data-inspect-bar>${this._buildInspectBarHtml(A,C)}</div>`:""}

          ${H}
          ${q}
          ${te}
          ${ue}
          ${j}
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
    `,this._bindEvents()}_attachScrubbing(e,t){let r=!1,n=!1,a=!1,o=!1,s=null,c=null,d=null,l=0,h=0,u=null;e.addEventListener("pointerdown",g=>{if(g.pointerType==="mouse"&&g.button!==0)return;let m=t(g.clientX);m&&(r=!0,n=!1,a=!1,s=this._lockedSlotKey,c=this._selectedPeriodId,o=!c&&s===m,d=m,l=g.clientX,h=g.clientY,u=g.pointerId,g.pointerType==="mouse"&&this._updateSelectionDom(m,{lock:!0}))}),e.addEventListener("pointermove",g=>{if(r){let m=Math.abs(g.clientX-l),f=Math.abs(g.clientY-h);if(!n&&m>6&&m>=f){n=!0;try{e.setPointerCapture(g.pointerId)}catch{}d&&this._updateSelectionDom(d,{lock:!0})}if(n||g.pointerType==="mouse"){g.cancelable&&g.preventDefault();let b=t(g.clientX);b&&b!==this._selectedSlotKey&&(a=!0,this._updateSelectionDom(b,{lock:!0}))}return}if(g.pointerType==="mouse"&&!this._selectedPeriodId){let m=t(g.clientX);m&&m!==this._selectedSlotKey&&this._updateSelectionDom(m,{lock:!1})}}),e.addEventListener("pointerleave",g=>{g.pointerType==="mouse"&&!r&&!this._selectedPeriodId&&this._selectedSlotKey!==this._lockedSlotKey&&this._updateSelectionDom(this._lockedSlotKey,{lock:!1})});let p=g=>{if(r){if(u!==null)try{e.hasPointerCapture?.(u)&&e.releasePointerCapture(u)}catch{}g.type==="pointercancel"?c?(this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=c,this._render()):this._selectedSlotKey!==s&&this._updateSelectionDom(s,{lock:!0}):g.type==="pointerup"&&!a&&!n&&(o?this._updateSelectionDom(null,{lock:!0}):d&&this._updateSelectionDom(d,{lock:!0})),r=!1,n=!1,d=null,u=null}};e.addEventListener("pointerup",p),e.addEventListener("pointercancel",p)}_bindEvents(){let e=this.shadowRoot,t=this._renderContext;if(!e)return;e.querySelectorAll("[data-view]").forEach(n=>{n.addEventListener("click",()=>{this._viewMode=n.getAttribute("data-view"),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-range]").forEach(n=>{n.addEventListener("click",()=>{n.disabled||(this._rangeMode=n.getAttribute("data-range"),this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._savePreferences(),this._render())})}),e.querySelectorAll("[data-window-hours]").forEach(n=>{n.addEventListener("click",()=>{this._windowHours=Number(n.getAttribute("data-window-hours")),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-reset-now]").forEach(n=>{n.addEventListener("click",()=>{this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._render()})}),e.querySelectorAll("[data-period-id]").forEach(n=>{n.addEventListener("click",()=>{if(n.disabled)return;let a=n.getAttribute("data-period-id");this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=this._selectedPeriodId===a?null:a,this._render()})}),e.querySelectorAll(".kpi-tile[data-slot-key]").forEach(n=>{n.addEventListener("click",()=>{let a=n.getAttribute("data-slot-key"),s=!this._selectedPeriodId&&this._lockedSlotKey===a?null:a;this._updateSelectionDom(s,{lock:!0}),s===null&&n.blur()})});let r=e.querySelector(".price-svg");if(r&&this._chartGeometry&&t?.visibleSlots?.length){let{svgWidth:n,paddingLeft:a,plotWidth:o,slotCount:s}=this._chartGeometry;this._attachScrubbing(r,c=>{let d=r.getBoundingClientRect();if(!d.width)return null;let h=((c-d.left)/d.width*n-a)/o,u=Math.min(s-1,Math.max(0,Math.floor(h*s)));return t.visibleSlots[u]?.key||null}),e.querySelectorAll(".bar-group").forEach(c=>{c.addEventListener("keydown",d=>{if(d.key==="Enter"||d.key===" "){d.preventDefault();let l=c.getAttribute("data-slot-key"),h=!this._selectedPeriodId&&this._lockedSlotKey===l;this._updateSelectionDom(h?null:l,{lock:!0})}})})}e.querySelectorAll(".timeline-ribbon").forEach(n=>{let o=Number(n.getAttribute("data-day-offset"))===1?t?.tomorrowSlots:t?.todaySlots;o?.length&&this._attachScrubbing(n,s=>{let c=n.getBoundingClientRect();if(!c.width)return null;let d=(s-c.left)/c.width,l=Math.min(o.length-1,Math.max(0,Math.floor(d*o.length)));return o[l]?.key||null})})}};customElements.get("mj-energy-price-card")||customElements.define("mj-energy-price-card",dn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-energy-price-card")||window.customCards.push({type:"mj-energy-price-card",name:"MJ Energy price card",description:"Interactive native-look electricity price chart and timeline with GUI configuration, hybrid thresholds, live threshold lines, period highlighting, and cheapest window planner.",preview:!0});var Ko=/^[a-z][a-z0-9_]*(\.[a-z0-9_]+){2,}$/i,Yo=new Set(["com","org","net","tv","dk","se","no","de","uk","eu","io","app","apps","android","androidtv","atv","google","googleplay","livingroom","leanback","dtv","osat","ninja","client","mobile","player","release"]),rt={"com.netflix.ninja":{name:"Netflix",icon:"mdi:netflix"},"com.netflix.mediaclient":{name:"Netflix",icon:"mdi:netflix"},"com.google.android.youtube.tv":{name:"YouTube",icon:"mdi:youtube"},"com.google.android.youtube.tvkids":{name:"YouTube Kids",icon:"mdi:youtube"},"com.google.android.youtube.tvmusic":{name:"YouTube Music",icon:"mdi:youtube"},"com.google.android.youtube":{name:"YouTube",icon:"mdi:youtube"},"com.disney.disneyplus":{name:"Disney+",icon:"mdi:television-play"},"com.amazon.amazonvideo.livingroom":{name:"Prime Video",icon:"mdi:television-play"},"com.amazon.avod.thirdpartyclient":{name:"Prime Video",icon:"mdi:television-play"},"com.wbd.stream":{name:"Max",icon:"mdi:television-play"},"com.hbo.hbonow":{name:"Max",icon:"mdi:television-play"},"com.apple.atve.androidtv.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.apple.atve.sony.appletv":{name:"Apple TV",icon:"mdi:apple"},"com.spotify.tv.android":{name:"Spotify",icon:"mdi:spotify"},"com.plexapp.android":{name:"Plex",icon:"mdi:plex"},"org.jellyfin.androidtv":{name:"Jellyfin",icon:"mdi:television-play"},"org.xbmc.kodi":{name:"Kodi",icon:"mdi:kodi"},"tv.twitch.android.app":{name:"Twitch",icon:"mdi:twitch"},"com.skyshowtime.skyshowtime.google":{name:"SkyShowtime",icon:"mdi:television-play"},"com.discovery.dplus":{name:"Discovery+",icon:"mdi:television-play"},"tv.pluto.android":{name:"Pluto TV",icon:"mdi:television-play"},"com.valvesoftware.steamlink":{name:"Steam Link",icon:"mdi:steam"},"com.nvidia.geforcenow":{name:"GeForce NOW",icon:"mdi:gamepad-variant"},"dk.dr.drtv":{name:"DRTV",icon:"mdi:television-classic"},"dk.dr.tv":{name:"DRTV",icon:"mdi:television-classic"},"dk.tv2.tv2play":{name:"TV 2 Play",icon:"mdi:television-play"},"dk.tv2.play":{name:"TV 2 Play",icon:"mdi:television-play"},"com.viaplay.android":{name:"Viaplay",icon:"mdi:television-play"},"dk.yousee.tv":{name:"YouSee TV",icon:"mdi:television-classic"},"dk.norlys.play":{name:"Norlys Play",icon:"mdi:television-play"},"com.allente.tv":{name:"Allente",icon:"mdi:television-classic"},"se.svt.android.svtplay":{name:"SVT Play",icon:"mdi:television-classic"},"no.nrk.tv":{name:"NRK TV",icon:"mdi:television-classic"},"com.dazn":{name:"DAZN",icon:"mdi:television-play"},"com.sony.dtv.livingdecor":{name:"Living Decor",icon:"mdi:image-frame"},"com.sony.dtv.tvx":{name:"Live TV",icon:"mdi:television-classic"},"com.sony.dtv.osat.video":{name:"Media Player",icon:"mdi:play-box-outline"},"com.sony.dtv.braviasyncmenu":{name:"BRAVIA Sync",icon:"mdi:hdmi-port"},"com.sony.dtv.settings":{name:"Settings",icon:"mdi:cog"},"com.google.android.tv":{name:"Live TV",icon:"mdi:television-classic"},"com.google.android.tvlauncher":{name:"Home",icon:"mdi:home"},"com.google.android.apps.tv.launcherx":{name:"Google TV",icon:"mdi:home"},"com.google.android.backdrop":{name:"Ambient mode",icon:"mdi:image-frame"},"com.google.android.videos":{name:"Google TV",icon:"mdi:movie-open-outline"},"com.google.android.apps.mediashell":{name:"Chromecast",icon:"mdi:cast-connected"},"com.android.vending":{name:"Google Play",icon:"mdi:google-play"},"com.android.tv.settings":{name:"Settings",icon:"mdi:cog"}};function bi(i){let e=String(i||"").trim();return!!e&&Ko.test(e)}function Xo(i){let e=String(i||"").trim();if(!e)return"";let t=rt[e.toLowerCase()];if(t)return t.name;let r=e.split(".").filter(Boolean),n="";for(let o=r.length-1;o>=0;o-=1){let s=r[o];if(!Yo.has(s.toLowerCase())){n=s;break}}n||(n=r[r.length-1]||e);let a=n.replace(/[_-]+/g," ").replace(/([a-z])([A-Z])/g,"$1 $2").trim();return a?a.charAt(0).toUpperCase()+a.slice(1):e}function Ir(i){let e=String(i?.entity_picture_local||i?.entity_picture||"").trim();return!e||e.toLowerCase()==="none"?"":e}function Qo(i,e){if(!i?.states||!i?.entities)return{activity:"",pictureUrl:""};let t=i.entities[e],r=t?.device_id||null,n=t?.area_id||(r?i.devices?.[r]?.area_id:null)||null,a="",o="",s="",c="";for(let[d,l]of Object.entries(i.states)){if(!l||d===e)continue;let h=d.startsWith("remote."),u=d.startsWith("media_player.");if(!h&&!u)continue;let p=i.entities[d],g=p?.platform==="androidtv_remote",m=!!(r&&p?.device_id===r),f=p?.area_id||(p?.device_id?i.devices?.[p.device_id]?.area_id:null)||null,b=!!(n&&f===n&&g);if(!m&&!b)continue;let y=String(l.state||"").toLowerCase();if(["off","standby","unavailable","unknown"].includes(y))continue;let v=l.attributes||{},w=h?String(v.current_activity||"").trim():String(v.app_name||v.source||"").trim(),x=Ir(v);m?(!a&&w&&(a=w),!o&&x&&(o=x)):b&&(!s&&w&&(s=w),!c&&x&&(c=x))}return{activity:a||s,pictureUrl:o||c}}function Ft(i,e,t){let r=i?.states?.[e]?.attributes||{},n=String(t||"").trim(),a=String(r.app_id||"").trim(),o=n.toLowerCase(),s=a.toLowerCase(),c=Ir(r),d=Qo(i,e),l=c||d.pictureUrl,h=d.activity;if(bi(n)&&h&&!bi(h)){let p=rt[o]||rt[s]||null;return{name:h,icon:p?.icon||"mdi:television-play",pictureUrl:l,isPackageMapped:!0}}if(o&&rt[o])return{name:rt[o].name,icon:rt[o].icon,pictureUrl:l,isPackageMapped:!0};if(s&&rt[s])return!n||bi(n)?{name:rt[s].name,icon:rt[s].icon,pictureUrl:l,isPackageMapped:!0}:{name:n,icon:rt[s].icon,pictureUrl:l,isPackageMapped:!1};if(bi(n)){if(h){let p=h.toLowerCase();if(rt[p])return{name:rt[p].name,icon:rt[p].icon,pictureUrl:l,isPackageMapped:!0}}return{name:Xo(n),icon:"mdi:apps",pictureUrl:l,isPackageMapped:!0}}let u=h?rt[h.toLowerCase()]:null;return{name:n,icon:u?.icon||null,pictureUrl:l,isPackageMapped:!1}}var un={en:{"card.name":"MJ Media player card","card.description":"State-aware native-style card for TVs, smart displays, and standalone media players.","state.off":"Off","state.standby":"Standby","state.idle":"Idle","state.on":"On","state.playing":"Playing","state.paused":"Paused","state.buffering":"Buffering","state.unavailable":"Unavailable","state.unknown":"Unknown","action.turn_on":"Turn on","action.turn_off":"Turn off","action.play":"Play","action.pause":"Pause","action.stop":"Stop","action.previous":"Previous","action.next":"Next","action.mute":"Mute","action.unmute":"Unmute","action.volume":"Volume","action.volume_down":"Volume down","action.volume_up":"Volume up","action.source":"Source","editor.entity":"Media player entity","editor.name":"Name (optional)","editor.show_source_picker":"Show source selector"},da:{"card.name":"MJ Medieafspiller-kort","card.description":"Tilstandsbevidst kort til TV, smart displays og medieafspillere.","state.off":"Slukket","state.standby":"Standby","state.idle":"Inaktiv","state.on":"T\xE6ndt","state.playing":"Afspiller","state.paused":"Sat p\xE5 pause","state.buffering":"Indl\xE6ser","state.unavailable":"Utilg\xE6ngelig","state.unknown":"Ukendt","action.turn_on":"T\xE6nd","action.turn_off":"Sluk","action.play":"Afspil","action.pause":"Pause","action.stop":"Stop","action.previous":"Forrige","action.next":"N\xE6ste","action.mute":"Sl\xE5 lyd fra","action.unmute":"Sl\xE5 lyd til","action.volume":"Lydstyrke","action.volume_down":"Skru ned","action.volume_up":"Skru op","action.source":"Kilde","editor.entity":"Medieafspiller-entitet","editor.name":"Navn (valgfrit)","editor.show_source_picker":"Vis kildev\xE6lger"}},Jo=1,Rr=4,Zo=8,es=16,ts=32,is=128,ns=256,rs=1024,as=2048,os=4096,ss=16384,Nr=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,yi=new Set;function ls(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ve(i,e="en"){return(un[e]||un.en)[i]??un.en[i]??i}var cs=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--primary-text-color","--secondary-text-color","--primary-color","--divider-color","--ha-card-border-color","--green-color","--rgb-primary-text-color"];function ni(i){return String(i??"").toLowerCase().replace(/[^a-z0-9æøå]+/g,"")}function ve(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ut(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Pr(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let r=t?.device_id||null,n=new Set;for(;r&&!n.has(r);){n.add(r);let a=i?.devices?.[r];if(!a)break;if(a.area_id)return a.area_id;r=a.parent_device_id||a.via_device_id||null}return null}function ds(i,e,t){let r=i?.attributes||{};if(r.icon)return r.icon;let n=String(r.device_class||"").toLowerCase();return n==="tv"?t?"mdi:television":"mdi:television-off":n==="receiver"?"mdi:audio-video":e?.platform==="cast"?t?"mdi:cast-connected":"mdi:cast":t?"mdi:speaker":"mdi:speaker-off"}function us(i,e){let t=Pr(i,e);if(!t||!i?.states)return null;for(let[r,n]of Object.entries(i.states)){if(!r.startsWith("media_player.")||r===e||!n)continue;let a=n.attributes||{};if(a.device_class==="tv"||Pr(i,r)!==t||!(Number(a.supported_features||0)&Rr))continue;let s=String(a.source||"").trim(),c=String(a.media_title||a.app_name||"").trim();if(s&&Nr.test(s)||c&&Nr.test(c))return r}return null}function hs(i,e={}){if(!i)return;let t=Number(e.min??0),r=Number(e.max??100),n=!!e.disabled,a="idle",o=null,s=0,c=0,d=u=>{let p=i.getBoundingClientRect(),g=p.width>0?Math.max(0,Math.min(1,(u-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+g*(r-t))},l=u=>{let p=Math.max(t,Math.min(r,Number(u))),g=r>t?(p-t)/(r-t):0,m=g*100;return i.style.setProperty("--slider-pct",`${m.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",u=>{if(!(n||u.button>0))if(u.stopPropagation(),o=u.pointerId,s=u.clientX,c=u.clientY,u.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(u.pointerId)}catch{}e.onDragStart?.();let p=l(d(u.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",u=>{if(u.pointerId!==o||a==="idle"||a==="cancelled")return;let p=u.clientX-s,g=u.clientY-c;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(u.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){u.stopPropagation();let m=l(d(u.clientX));e.onInput?.(m)}});let h=(u,p)=>{if(u.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!p){let m=l(d(u.clientX));e.onCommit?.(m)}e.onDragEnd?.()}else if(g==="pending"&&!p){let m=l(d(u.clientX));e.onInput?.(m),e.onCommit?.(m)}};i.addEventListener("pointerup",u=>h(u,!1)),i.addEventListener("pointercancel",u=>h(u,!0)),i.addEventListener("click",u=>u.stopPropagation()),i.addEventListener("keydown",u=>{if(n)return;let p=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((r-t)/20));if(u.key==="ArrowRight"||u.key==="ArrowUp"){u.preventDefault();let m=l(p+g);e.onInput?.(m),e.onCommit?.(m)}else if(u.key==="ArrowLeft"||u.key==="ArrowDown"){u.preventDefault();let m=l(p-g);e.onInput?.(m),e.onCommit?.(m)}})}var hn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._isDraggingVolume=!1,this._hasPendingRender=!1,this._volumeCommitTimer=null,this._sourceMenuPortal=null,this._boundMenuKeyDown=e=>{e.key==="Escape"&&this._closeSourceMenu()},this._boundMenuResize=()=>this._closeSourceMenu()}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"media_player"}}},{name:"name",selector:{text:{}}},{name:"show_source_picker",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ve(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(n=>n.startsWith("media_player."))||"",name:"",show_source_picker:!0}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-media-player-card");this._config={name:"",show_source_picker:!0,...e},this._lastRenderSignature="",this._render()}connectedCallback(){this._config?.entity&&this._hass&&this._render()}disconnectedCallback(){this._closeSourceMenu(),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._isDraggingVolume=!1,this._hasPendingRender=!1}set hass(e){if(this._hass=e,!this._config?.entity)return;if(this._isDraggingVolume){this._hasPendingRender=!0;return}let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){let e=this._hass?.states?.[this._config?.entity]?.state||"off";return["on","playing","paused","buffering"].includes(e)?3:1}getGridOptions(){return{columns:6,min_columns:6,rows:"auto"}}_collectSnapshot(){let e=this._hass,t=this._config,r=ls(t,e),n=t.entity,a=e?.states?.[n]||null,o=e?.entities?.[n]||null,s=a?.attributes||{},c=String(a?.state||"unavailable").toLowerCase(),d=c==="unavailable"||c==="unknown",l=c==="playing",h=c==="paused",u=c==="buffering",p=l||h||u||c==="on",g=String(s.device_class||"").toLowerCase()==="tv",m=Number(s.supported_features||0),f=(m&is)!==0,b=(m&ns)!==0,y=(m&ss)!==0,v=(m&Jo)!==0,w=(m&os)!==0,x=(m&es)!==0,_=(m&ts)!==0,S=(m&as)!==0,C=n,E=a,A=m;if(p&&g){let _e=us(e,n);_e&&e?.states?.[_e]&&(C=_e,E=e.states[_e],A=Number(E.attributes?.supported_features||0))}let R=E?.attributes||{},M=(A&Rr)!==0,$=(A&rs)!==0,O=(A&Zo)!==0,B=Number(R.volume_level),Y=R.volume_level!==void 0&&R.volume_level!==null&&!Number.isNaN(B),J=Y?Math.max(0,Math.min(100,Math.round(B*100))):0,F=!!R.is_volume_muted,ie=String(s.media_title||"").trim(),re=String(s.app_name||"").trim(),U=String(s.source||"").trim(),Z=g?Ft(e,n,ie):{name:ie,icon:null},he=g?Ft(e,n,re):{name:re,icon:null},H=g?Ft(e,n,U):{name:U,icon:null},T=t.name||s.friendly_name||n,q=ds(a,o,p),te=p&&!s.icon&&(Z.icon||he.icon||H.icon)||q,ue=Ve(`state.${c}`,r),j=s.entity_picture_local||s.entity_picture||g&&(Z.pictureUrl||he.pictureUrl||H.pictureUrl)||"",N=String(j||"").trim(),ne=N&&N.toLowerCase()!=="none"&&!yi.has(N)?N:"",fe=Z.name||ie,G=String(s.media_artist||s.media_series_title||s.media_album_name||"").trim(),V=he.name||re,Q=U,L=H.name||U,I=Array.isArray(s.source_list)?s.source_list.filter(_e=>typeof _e=="string"&&_e.trim()):[],W=y||v||w,se=t.show_source_picker!==!1&&S&&I.length>0,me=ni(fe),Pe=ni(G),Oe=ni(V),Ue=ni(L),Ae=ni(T),ot=!me||Ue&&me===Ue||Oe&&me===Oe||Ae&&me===Ae,Se=l||h||u?ue:!se&&L&&Ue!==Ae?L:"",xe="",Be="";if(ot)se?(xe="",Be=Se?"":ue):(xe=L||V||"",Be=xe&&xe!==ue?ue:xe?"":ue);else{xe=fe;let _e=[];G&&Pe!==me&&_e.push(G),!se&&V&&Oe!==me&&Oe!==Pe?_e.push(V):!se&&L&&Ue!==me&&Ue!==Pe&&_e.push(L),Be=_e.join(" \xB7 ")}return{language:r,entityId:n,isTv:g,displayName:T,icon:te,rawState:c,stateLabel:ue,isUnavailable:d,isActive:p,isPlaying:l,isPaused:h,isBuffering:u,pictureUrl:ne,activeBadge:Se,primaryLine:xe,secondaryLine:Be,supportsTurnOn:f,supportsTurnOff:b,supportsPlay:y,supportsPause:v,supportsStop:w,supportsPrevious:x,supportsNext:_,canControlPlayback:W,showSourcePicker:se,currentSource:Q,currentSourceLabel:L,sourceList:I,volumeEntityId:C,supportsVolumeSet:M,supportsVolumeStep:$,supportsVolumeMute:O,hasNumericVolume:Y,volumePercent:J,isMuted:F}}_computeSignature(){let e=this._collectSnapshot();return[e.language,e.displayName,e.icon,e.rawState,e.pictureUrl,e.activeBadge,e.primaryLine,e.secondaryLine,e.supportsTurnOn?1:0,e.supportsTurnOff?1:0,e.canControlPlayback?1:0,e.supportsPrevious?1:0,e.supportsNext?1:0,e.showSourcePicker?1:0,e.currentSource,e.sourceList.join(","),e.volumeEntityId,e.supportsVolumeSet?1:0,e.supportsVolumeStep?1:0,e.supportsVolumeMute?1:0,e.hasNumericVolume?e.volumePercent:-1,e.isMuted?1:0].join("|")}_closeSourceMenu(){window.removeEventListener("keydown",this._boundMenuKeyDown),window.removeEventListener("resize",this._boundMenuResize),window.removeEventListener("location-changed",this._boundMenuResize),this._sourceMenuPortal&&(this._sourceMenuPortal.parentNode&&this._sourceMenuPortal.parentNode.removeChild(this._sourceMenuPortal),this._sourceMenuPortal=null);let e=this.shadowRoot?.getElementById("source-trigger-btn");e&&(e.classList.remove("is-open"),e.setAttribute("aria-expanded","false"))}_openSourceMenu(e,t){if(this._closeSourceMenu(),!e||!Array.isArray(t.sourceList)||t.sourceList.length===0)return;e.classList.add("is-open"),e.setAttribute("aria-expanded","true");let r=document.createElement("div");r.style.cssText="position:fixed;inset:0;z-index:20;pointer-events:auto;";try{let p=window.getComputedStyle(this),g=document.querySelector("home-assistant"),m=g?window.getComputedStyle(g):null,f=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let b of cs){let y=p?.getPropertyValue(b)?.trim()||m?.getPropertyValue(b)?.trim()||f?.getPropertyValue(b)?.trim()||"";y&&r.style.setProperty(b,y)}}catch{}let n=e.getBoundingClientRect(),a=Math.max(200,Math.min(270,Math.round(n.width+48))),o=Math.min(288,t.sourceList.length*42+16),s=window.innerHeight-n.bottom-16,c=n.top-16,d=s<o&&c>s,l=Math.max(12,Math.min(window.innerWidth-a-12,Math.round(n.right-a))),h=d?`left:${l}px;bottom:${Math.max(12,Math.round(window.innerHeight-n.top+6))}px;width:${a}px;`:`left:${l}px;top:${Math.max(12,Math.round(n.bottom+6))}px;width:${a}px;`,u=r.attachShadow({mode:"open"});u.innerHTML=`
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
      <div class="source-menu" role="listbox" style="${h}" aria-label="${ve(Ve("action.source",t.language))}">
        ${t.sourceList.map(p=>{let g=p===t.currentSource,f=(t.isTv?Ft(this._hass,t.entityId,p):{name:p,icon:null}).name||p;return`
              <button
                type="button"
                role="option"
                aria-selected="${g?"true":"false"}"
                class="source-option ${g?"is-selected":""}"
                data-source="${ve(p)}"
              >
                <span class="source-option-label">${ve(f)}</span>
                ${g?'<ha-icon icon="mdi:check"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `,u.getElementById("menu-backdrop")?.addEventListener("click",p=>{p.stopPropagation(),this._closeSourceMenu()}),u.querySelectorAll(".source-option").forEach(p=>{p.addEventListener("click",g=>{g.stopPropagation();let m=p.getAttribute("data-source");this._closeSourceMenu(),!(!m||m===t.currentSource)&&(ut("selection"),this._hass?.callService("media_player","select_source",{entity_id:t.entityId,source:m}))})}),document.body.appendChild(r),this._sourceMenuPortal=r,window.addEventListener("keydown",this._boundMenuKeyDown),window.addEventListener("resize",this._boundMenuResize),window.addEventListener("location-changed",this._boundMenuResize)}_openMoreInfo(){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot||!this._config?.entity)return;let e=this._collectSnapshot(),t=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",r=e.isPlaying?e.supportsPause?"mdi:pause":"mdi:stop":"mdi:play",n=e.isPlaying?e.supportsPause?Ve("action.pause",e.language):Ve("action.stop",e.language):Ve("action.play",e.language),a=e.isActive?`
        <div class="active-header" id="player-header" role="button" tabindex="0" aria-label="${ve(e.displayName)}">
          <span class="art-slot" id="art-slot">
            ${e.pictureUrl?`<img class="art-img" id="art-img" src="${ve(e.pictureUrl)}" alt="" />`:`<span class="active-icon"><ha-icon icon="${ve(e.icon)}"></ha-icon></span>`}
          </span>
          <div class="active-meta">
            <div class="active-title-row">
              <span class="player-name">${ve(e.displayName)}</span>
              ${e.activeBadge?`<span class="state-chip ${e.isPlaying?"is-playing":""}">${ve(e.activeBadge)}</span>`:""}
            </div>
            ${e.primaryLine?`<span class="media-primary">${ve(e.primaryLine)}</span>`:""}
            ${e.secondaryLine?`<span class="media-secondary">${ve(e.secondaryLine)}</span>`:""}
          </div>
          ${e.supportsTurnOff?`
                <button
                  type="button"
                  class="icon-btn power-off-btn"
                  id="power-off-btn"
                  aria-label="${ve(Ve("action.turn_off",e.language))}"
                  title="${ve(Ve("action.turn_off",e.language))}"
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
                                aria-label="${ve(Ve("action.previous",e.language))}"
                              >
                                <ha-icon icon="mdi:skip-previous"></ha-icon>
                              </button>
                            `:""}
                        <button
                          type="button"
                          class="icon-btn play-btn"
                          id="play-pause-btn"
                          aria-label="${ve(n)}"
                        >
                          <ha-icon icon="${r}"></ha-icon>
                        </button>
                        ${e.supportsNext?`
                              <button
                                type="button"
                                class="icon-btn"
                                id="next-btn"
                                aria-label="${ve(Ve("action.next",e.language))}"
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
                        aria-label="${ve(Ve("action.source",e.language))}"
                      >
                        <ha-icon class="source-lead-icon" icon="mdi:import"></ha-icon>
                        <span class="source-trigger-label">${ve(e.currentSourceLabel||Ve("action.source",e.language))}</span>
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
                        aria-label="${ve(Ve(e.isMuted?"action.unmute":"action.mute",e.language))}"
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
                  aria-label="${ve(Ve("action.volume",e.language))}"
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
                    aria-label="${ve(Ve("action.volume_down",e.language))}"
                  >
                    <ha-icon icon="mdi:volume-minus"></ha-icon>
                  </button>
                  ${e.supportsVolumeMute?`
                        <button
                          type="button"
                          class="step-btn ${e.isMuted?"is-muted":""}"
                          id="mute-btn"
                          aria-label="${ve(Ve(e.isMuted?"action.unmute":"action.mute",e.language))}"
                        >
                          <ha-icon icon="${e.isMuted?"mdi:volume-off":"mdi:volume-mute"}"></ha-icon>
                        </button>
                      `:""}
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-up-btn"
                    aria-label="${ve(Ve("action.volume_up",e.language))}"
                  >
                    <ha-icon icon="mdi:volume-plus"></ha-icon>
                  </button>
                </div>
              `:""}
      `:`
        <div class="idle-row" id="player-header" role="button" tabindex="0" aria-label="${ve(e.displayName)}">
          <span class="idle-icon ${e.isUnavailable?"is-unavailable":""}">
            <ha-icon icon="${ve(e.icon)}"></ha-icon>
          </span>
          <div class="idle-meta">
            <span class="player-name">${ve(e.displayName)}</span>
            <span class="player-state">${ve(e.stateLabel)}</span>
          </div>
          ${e.supportsTurnOn&&!e.isUnavailable?`
                <button
                  type="button"
                  class="icon-btn power-on-btn"
                  id="power-on-btn"
                  aria-label="${ve(Ve("action.turn_on",e.language))}"
                  title="${ve(Ve("action.turn_on",e.language))}"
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
    `,this._bindEvents(e)}_bindEvents(e){let t=this.shadowRoot.getElementById("player-header");t?.addEventListener("click",s=>{s.target.closest("button")||(ut("selection"),this._openMoreInfo())}),t?.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),ut("selection"),this._openMoreInfo())});let r=this.shadowRoot.getElementById("art-img");r&&e.pictureUrl&&r.addEventListener("error",()=>{yi.size>100&&yi.clear(),yi.add(e.pictureUrl);let s=this.shadowRoot?.getElementById("art-slot");s&&(s.innerHTML=`<span class="active-icon"><ha-icon icon="${ve(e.icon)}"></ha-icon></span>`)}),this.shadowRoot.getElementById("power-on-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","turn_on",{entity_id:e.entityId})}),this.shadowRoot.getElementById("power-off-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),this.shadowRoot.getElementById("prev-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),this.shadowRoot.getElementById("play-pause-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light");let c=e.isPlaying?e.supportsPause?"media_pause":"media_stop":e.supportsPlay?"media_play":"media_play_pause";this._hass?.callService("media_player",c,{entity_id:e.entityId})}),this.shadowRoot.getElementById("next-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId})});let n=this.shadowRoot.getElementById("source-trigger-btn");n?.addEventListener("click",s=>{s.stopPropagation(),ut("selection"),this._sourceMenuPortal?this._closeSourceMenu():this._openSourceMenu(n,e)}),this.shadowRoot.getElementById("mute-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.volumeEntityId,is_volume_muted:!e.isMuted})}),this.shadowRoot.getElementById("vol-down-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","volume_down",{entity_id:e.volumeEntityId})}),this.shadowRoot.getElementById("vol-up-btn")?.addEventListener("click",s=>{s.stopPropagation(),ut("light"),this._hass?.callService("media_player","volume_up",{entity_id:e.volumeEntityId})});let a=this.shadowRoot.getElementById("volume-slider"),o=this.shadowRoot.getElementById("vol-pct");if(a){let s=c=>{let d=Math.max(0,Math.min(1,Number(c)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.volumeEntityId,volume_level:Number(d.toFixed(2))})};hs(a,{min:0,max:100,onDragStart:()=>{this._isDraggingVolume=!0},onInput:c=>{o&&(o.textContent=`${c}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,s(Number(a.getAttribute("data-value")??c))},120))},onCommit:c=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),s(c)},onDragEnd:()=>{this._isDraggingVolume=!1,this._hasPendingRender&&(this._hasPendingRender=!1,this._lastRenderSignature=this._computeSignature(),this._render())}})}}};customElements.get("mj-media-player-card")||customElements.define("mj-media-player-card",hn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-media-player-card")||window.customCards.push({type:"mj-media-player-card",name:"MJ Media player card",description:"State-aware native-style card for TVs, smart displays, and standalone media players.",preview:!0});var pn="mj_music_card_selected_player",mn="mj_music_card_speaker_order",gn="mj_music_card_recent_searches",Dr="mj_music_card_library_view",ai=new Set,fn={en:{"card.name":"MJ Music card","card.description":"First-party Music Assistant player, global search, library browser, and multi-room grouping.","editor.title":"Card title (optional)","editor.default_tab":"Default tab","editor.tab_library":"Library","editor.tab_search":"Search","editor.tab_speakers":"Speakers","editor.tab_queue":"Queue","tabs.library":"Library","tabs.search":"Search","tabs.speakers":"Speakers","tabs.queue":"Queue","player.idle":"Ready to play","player.paused":"Paused","player.playing":"Playing","player.buffering":"Buffering...","player.loading_track":"Loading {title}...","player.off":"Off","player.no_players":"No Music Assistant speakers found.","player.shuffle":"Shuffle","player.previous":"Previous track","player.play_pause":"Play or pause","player.next":"Next track","player.repeat":"Repeat","player.mute":"Toggle mute","player.volume":"Volume","player.power_off":"Turn off speaker","player.open_ma":"Open Music Assistant","player.more_info":"Open player details","player.manage_group":"Manage speaker group","search.placeholder":"Search songs, artists, albums, radio, podcasts...","search.clear":"Clear search","search.button":"Search","search.library_only":"Library only","search.empty_prompt":"Search across all connected Music Assistant providers.","search.recent_title":"Recent searches","search.clear_recent":"Clear","search.no_results":"No matching results found.","search.loading":"Searching...","search.error":"Search failed. Check that Music Assistant is online.","type.all":"All","type.track":"Tracks","type.album":"Albums","type.artist":"Artists","type.playlist":"Playlists","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Track","badge.album":"Album","badge.artist":"Artist","badge.playlist":"Playlist","badge.radio":"Radio","badge.podcast":"Podcast","action.play_now":"Play now","action.play_next":"Play next","action.add_queue":"Add to queue","library.favorites":"Favorites","library.refresh":"Refresh","library.view_list":"Switch to list view","library.view_grid":"Switch to grid view","library.loading":"Loading library...","library.empty":"No items in this category yet.","library.error":"Could not load library from Music Assistant.","library.retry":"Try again","speakers.group_hint":"Tap speakers to group with {name}, adjust individual volume, or move music.","speakers.reorder":"Reorder","speakers.reorder_done":"Done","speakers.reorder_reset":"Reset order","speakers.move_up":"Move up","speakers.move_down":"Move down","speakers.main":"Main","speakers.move_here":"Move here","speakers.grouped":"Grouped","speakers.group_error":"Could not update speaker group for {name}.","speakers.transfer_ok":"Moved playback to {name}.","speakers.transfer_error":"Could not move playback to {name}.","queue.now_playing":"Now playing","queue.up_next":"Up next","queue.empty":"The playback queue is currently empty.","queue.external_source":"Playing from an external source. Upcoming queue items are only available for Music Assistant playback.","queue.loading":"Loading queue...","queue.items_count":"{count} tracks in queue","queue.error":"Could not load queue details.","toast.playing":"Starting {title} on {player}...","toast.queued_next":"Playing {title} next on {player}.","toast.queued_add":"Added {title} to queue on {player}.","toast.play_error":"Could not start playback on {player}."},da:{"card.name":"MJ Musikkort","card.description":"F\xF8rsteparts Music Assistant-afspiller med global s\xF8gning, bibliotek og h\xF8jttalergruppering.","editor.title":"Korttitel (valgfri)","editor.default_tab":"Standardfane","editor.tab_library":"Bibliotek","editor.tab_search":"S\xF8g","editor.tab_speakers":"H\xF8jttalere","editor.tab_queue":"K\xF8","tabs.library":"Bibliotek","tabs.search":"S\xF8g","tabs.speakers":"H\xF8jttalere","tabs.queue":"K\xF8","player.idle":"Klar til afspilning","player.paused":"Sat p\xE5 pause","player.playing":"Afspiller","player.buffering":"Indl\xE6ser...","player.loading_track":"Indl\xE6ser {title}...","player.off":"Slukket","player.no_players":"Ingen Music Assistant-h\xF8jttalere fundet.","player.shuffle":"Bland","player.previous":"Forrige nummer","player.play_pause":"Afspil eller pause","player.next":"N\xE6ste nummer","player.repeat":"Gentag","player.mute":"Sl\xE5 lyd til eller fra","player.volume":"Lydstyrke","player.power_off":"Sluk h\xF8jttaler","player.open_ma":"\xC5bn Music Assistant","player.more_info":"\xC5bn afspillerdetaljer","player.manage_group":"Administrer h\xF8jttalergruppe","search.placeholder":"S\xF8g efter sange, kunstnere, album, radio, podcasts...","search.clear":"Ryd s\xF8gning","search.button":"S\xF8g","search.library_only":"Kun bibliotek","search.empty_prompt":"S\xF8g p\xE5 tv\xE6rs af alle tilsluttede udbydere i Music Assistant.","search.recent_title":"Seneste s\xF8gninger","search.clear_recent":"Ryd","search.no_results":"Ingen matchende resultater fundet.","search.loading":"S\xF8ger...","search.error":"S\xF8gning fejlede. Tjek at Music Assistant k\xF8rer.","type.all":"Alle","type.track":"Numre","type.album":"Album","type.artist":"Kunstnere","type.playlist":"Playlister","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Nummer","badge.album":"Album","badge.artist":"Kunstner","badge.playlist":"Playliste","badge.radio":"Radio","badge.podcast":"Podcast","action.play_now":"Afspil nu","action.play_next":"Afspil n\xE6ste","action.add_queue":"Tilf\xF8j til k\xF8","library.favorites":"Favoritter","library.refresh":"Opdater","library.view_list":"Skift til listevisning","library.view_grid":"Skift til gittervisning","library.loading":"Indl\xE6ser bibliotek...","library.empty":"Ingen elementer i denne kategori endnu.","library.error":"Kunne ikke indl\xE6se bibliotek fra Music Assistant.","library.retry":"Pr\xF8v igen","speakers.group_hint":"Tryk p\xE5 h\xF8jttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.","speakers.reorder":"Sort\xE9r","speakers.reorder_done":"F\xE6rdig","speakers.reorder_reset":"Nulstil r\xE6kkef\xF8lge","speakers.move_up":"Flyt op","speakers.move_down":"Flyt ned","speakers.main":"Hoved","speakers.move_here":"Flyt hertil","speakers.grouped":"Grupperet","speakers.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","speakers.transfer_ok":"Flyttede afspilning til {name}.","speakers.transfer_error":"Kunne ikke flytte afspilning til {name}.","queue.now_playing":"Afspiller nu","queue.up_next":"N\xE6ste i k\xF8en","queue.empty":"Afspilningsk\xF8en er tom lige nu.","queue.external_source":"Afspiller fra en ekstern kilde. Kommende numre i k\xF8en vises kun ved afspilning via Music Assistant.","queue.loading":"Indl\xE6ser k\xF8...","queue.items_count":"{count} numre i k\xF8en","queue.error":"Kunne ikke hente k\xF8detaljer.","toast.playing":"Starter {title} p\xE5 {player}...","toast.queued_next":"Afspiller {title} som n\xE6ste p\xE5 {player}.","toast.queued_add":"Tilf\xF8jede {title} til k\xF8en p\xE5 {player}.","toast.play_error":"Kunne ikke starte afspilning p\xE5 {player}."}};function Pt(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function D(i,e="en",t={}){let n=(fn[e]||fn.en)[i]??fn.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return n}function P(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ye(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function ps(i,e){if(e?.music_assistant_path)return String(e.music_assistant_path);let t=i?.panels||{};for(let[r,n]of Object.entries(t)){let a=String(r||"").toLowerCase(),o=String(n?.url_path||r||"");if(a.includes("music_assistant")||a==="mass"||o.toLowerCase().includes("music_assistant"))return o.startsWith("/")?o:`/${o}`}return null}function bn(i,e={}){if(!i)return;let t=Number(e.min??0),r=Number(e.max??100),n=!!e.disabled,a="idle",o=null,s=0,c=0,d=i.classList.contains("mj-seek-slider"),l=p=>{let g=i.getBoundingClientRect();if(g.width<=0)return t;let m=d?Math.max(0,Math.min(1,(p-g.left)/g.width)):Math.max(0,Math.min(1,(p-(g.left+9))/Math.max(1,g.width-18)));return Math.round(t+m*(r-t))},h=p=>{let g=Math.max(t,Math.min(r,Number(p))),m=r>t?(g-t)/(r-t):0,f=m*100;return i.style.setProperty("--slider-pct",`${f.toFixed(1)}%`),i.style.setProperty("--slider-ratio",m.toFixed(4)),i.setAttribute("aria-valuenow",String(g)),i.setAttribute("data-value",String(g)),g};i.addEventListener("pointerdown",p=>{if(!(n||p.button>0))if(p.stopPropagation(),o=p.pointerId,s=p.clientX,c=p.clientY,p.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.();let g=h(l(p.clientX));e.onInput?.(g)}else a="pending"}),i.addEventListener("pointermove",p=>{if(p.pointerId!==o||a==="idle"||a==="cancelled")return;let g=p.clientX-s,m=p.clientY-c;if(a==="pending"){if(Math.abs(m)>=8&&Math.abs(m)>Math.abs(g)){a="cancelled";return}if(Math.abs(g)>=8&&Math.abs(g)>=Math.abs(m)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){p.stopPropagation();let f=h(l(p.clientX));e.onInput?.(f)}});let u=(p,g)=>{if(p.pointerId!==o)return;let m=a;if(a="idle",o=null,i.classList.remove("dragging"),m==="dragging"){if(!g){let f=h(l(p.clientX));e.onCommit?.(f)}e.onDragEnd?.()}else if(m==="pending"&&!g){let f=h(l(p.clientX));e.onInput?.(f),e.onCommit?.(f)}};i.addEventListener("pointerup",p=>u(p,!1)),i.addEventListener("pointercancel",p=>u(p,!0)),i.addEventListener("click",p=>p.stopPropagation()),i.addEventListener("keydown",p=>{if(n)return;let g=Number(i.getAttribute("data-value")??t),m=Math.max(1,Math.round((r-t)/20));if(p.key==="ArrowRight"||p.key==="ArrowUp"){p.preventDefault();let f=h(g+m);e.onInput?.(f),e.onCommit?.(f)}else if(p.key==="ArrowLeft"||p.key==="ArrowDown"){p.preventDefault();let f=h(g-m);e.onInput?.(f),e.onCommit?.(f)}})}function Or(i,e){try{let t=window.localStorage.getItem(i);return t?JSON.parse(t)??e:e}catch{return e}}function _i(i,e){try{window.localStorage.setItem(i,JSON.stringify(e))}catch{}}function ri(i){if(!Number.isFinite(i)||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),r=Math.floor(e%3600/60),n=e%60;return t>0?`${t}:${String(r).padStart(2,"0")}:${String(n).padStart(2,"0")}`:`${r}:${String(n).padStart(2,"0")}`}function jr(i){return String(i||"").replace(/\s*\(Music Assistant\)\s*$/i,"").replace(/\s+Music Assistant\s*$/i,"").trim()}function vi(i){if(!i||typeof i!="object")return"";let e=i.media_item?.album?.image,t=[typeof i.image=="string"?i.image:i.image?.path,i.image_url,i.media_item?.image&&(typeof i.media_item.image=="string"?i.media_item.image:i.media_item.image?.path),i.media_item?.metadata?.images?.[0]?.path,typeof e=="string"?e:e?.path,i.media_item?.album?.metadata?.images?.[0]?.path,i.metadata?.images?.[0]?.path];for(let r of t)if(typeof r=="string"&&r.trim()&&!ai.has(r.trim()))return r.trim();return""}function Br(i){return String(i||"").trim().toLowerCase().replace(/\s+/g," ")}function Fr(i){return!i||typeof i!="object"?"":String(i.media_item?.name||i.name||"").trim()}function Hr(i,e){if(!i||typeof i!="object"||i.active===!1)return!1;let t=String(i.state||"").toLowerCase();if(e?.isPlaying&&t&&["idle","off","standby"].includes(t))return!1;let r=Br(e?.title);if(r){let n=Br(Fr(i.current_item));if(!n||n!==r&&!n.includes(r)&&!r.includes(n))return!1}return!0}function wi(i){if(!i||typeof i!="object")return"";let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=Array.isArray(e.artists)?e.artists.map(n=>n?.name).filter(Boolean):e.artist?[typeof e.artist=="string"?e.artist:e.artist?.name].filter(Boolean):[],r=typeof e.album=="string"?e.album:e.album?.name||"";return[t.join(", "),r].filter(Boolean).join(" \xB7 ")}function yn(i){switch(String(i||"").toLowerCase()){case"album":return"mdi:album";case"artist":return"mdi:account-music";case"playlist":return"mdi:playlist-music";case"radio":return"mdi:radio";case"podcast":return"mdi:podcast";default:return"mdi:music-note"}}function ms(i){if(!i||typeof i!="object")return[];let e=[["tracks","track"],["albums","album"],["artists","artist"],["playlists","playlist"],["radio","radio"],["podcasts","podcast"],["audiobooks","audiobook"]],t=[],r=new Set;for(let[n,a]of e){let o=i[n];if(Array.isArray(o))for(let s of o){if(!s||typeof s!="object")continue;let c=s.uri||s.item_id||"";!c||r.has(c)||(r.add(c),t.push({uri:c,name:s.name||c,subtitle:wi(s),mediaType:String(s.media_type||a).toLowerCase(),image:vi(s),favorite:s.favorite===!0}))}}if(t.length===0&&Array.isArray(i.items))for(let n of i.items){let a=n?.uri||n?.item_id||"";!a||r.has(a)||(r.add(a),t.push({uri:a,name:n.name||a,subtitle:wi(n),mediaType:String(n.media_type||"track").toLowerCase(),image:vi(n),favorite:n.favorite===!0}))}return t}var _n=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._progressInterval=null,this._searchDebounceTimer=null,this._volumeCommitTimer=null,this._pendingClearTimer=null,this._pendingTransportTimer=null,this._isDraggingSlider=!1,this._shellMounted=!1,this._resolvedConfigEntryId=null,this._configEntryPromise=null,this._selectedEntityId=null;try{let n=window.localStorage.getItem(pn);n&&(this._selectedEntityId=n)}catch{}let e=Or(mn,[]);this._customSpeakerOrder=Array.isArray(e)?e.filter(n=>typeof n=="string"):[];let t=Or(gn,[]);this._recentSearches=Array.isArray(t)?t.filter(n=>typeof n=="string"&&n.trim()).slice(0,5):[],this._activeTab="library",this._reorderMode=!1,this._pendingPlayback=null,this._pendingTransport=null,this._pendingGroupPeers=new Map,this._searchQuery="",this._searchTypeFilter="all",this._searchLibraryOnly=!1,this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._searchRequestSeq=0,this._libraryMediaType="playlist",this._libraryFavoritesOnly=!1;let r="grid";try{let n=window.localStorage.getItem(Dr);(n==="list"||n==="grid")&&(r=n)}catch{}this._libraryViewMode=r,this._libraryCache=new Map,this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryRequestSeq=0,this._libraryRetryTimer=null,this._libraryAutoRetries=0,this._queueData=null,this._queueEntityId="",this._queueLoading=!1,this._queueError="",this._lastQueueKey="",this._queueRequestSeq=0,this._queueRetryTimer=null,this._lastRoomsSig="",this._lastHeroSig="",this._lastTabsSig="",this._lastSpeakersSig="",this._activeProgressMeta=null}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"library",label:"Library"},{value:"search",label:"Search"},{value:"speakers",label:"Speakers"},{value:"queue",label:"Queue"}]}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return D(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{default_tab:"library"}}setConfig(e){this._config={default_tab:"library",...e||{}},["library","search","speakers","queue"].includes(this._config.default_tab)&&(this._activeTab=this._config.default_tab),this._config.config_entry_id&&(this._resolvedConfigEntryId=this._config.config_entry_id),this._renderAll(!0)}connectedCallback(){this._renderAll(!0)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null)}set hass(e){let t=!this._hass;if(this._hass=e,!!this.isConnected){if(t){this._renderAll(!0);return}this._isDraggingSlider||this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingSlider&&this._renderAll(!1)},320))}}_showToast(e){e&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}_clearPendingTransport(){this._pendingTransportTimer!==null&&(window.clearTimeout(this._pendingTransportTimer),this._pendingTransportTimer=null),this._pendingTransport=null}_clearPendingPlayback(){this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingPlayback&&(this._pendingPlayback=null,this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel())}_recordRecentSearch(e){let t=String(e||"").trim();if(!t)return;let r=[t,...this._recentSearches.filter(n=>n.toLowerCase()!==t.toLowerCase())].slice(0,5);this._recentSearches=r,_i(gn,r)}_discoverSpeakers(){if(!this._hass?.states)return[];let e=new Set(this._config.excluded_entities||[]),t=new Set(this._config.excluded_labels||[]),r=Array.isArray(this._config.entities)?this._config.entities.filter(u=>typeof u=="string"):null,n=this._hass.entities||{},a=this._hass.devices||{},o=this._hass.areas||{},s=this._hass.floors||{},c=r||Object.keys(this._hass.states),d=[];for(let u of c){if(!u.startsWith("media_player.")||e.has(u))continue;let p=this._hass.states[u];if(!p)continue;let g=n[u],m=[],f=g?.device_id||null,b=new Set;for(;f&&!b.has(f)&&m.length<6;){b.add(f);let $=a[f];if(!$)break;m.push($),f=$.parent_device_id||null}if(!r&&(g?.platform!=="music_assistant"||g&&(g.hidden===!0||g.hidden_by!=null||g.disabled_by!=null)||m.some($=>$.disabled_by!=null)||t.size>0&&[...Array.isArray(g?.labels)?g.labels:[],...m.flatMap(O=>Array.isArray(O.labels)?O.labels:[])].some(O=>t.has(O))))continue;let y=p.attributes||{},v=Number(y.supported_features||0),w=y.entity_picture_local||y.entity_picture||"",x=w&&!ai.has(w)?w:"",_=typeof y.volume_level=="number"?y.volume_level:null,S=Array.isArray(y.group_members)?y.group_members.filter($=>typeof $=="string"):[],C=y.device_class==="tv",E=g?.area_id||m.find($=>$.area_id)?.area_id||"",A=E?o[E]:null,R=A?.floor_id?s[A.floor_id]:null,M=typeof R?.level=="number"?R.level:Number.POSITIVE_INFINITY;d.push({entityId:u,friendlyName:jr(y.friendly_name||u),areaName:A?.name||"",floorLevel:M,state:p.state,isPlaying:p.state==="playing",isPaused:p.state==="paused",isBuffering:p.state==="buffering",isActive:p.state==="playing"||p.state==="paused"||p.state==="buffering",isUnavailable:p.state==="unavailable",title:y.media_title||"",artist:y.media_artist||y.media_series_title||"",album:y.media_album_name||"",pictureUrl:x,icon:y.icon||(C?"mdi:television":"mdi:speaker"),volumePercent:_!==null?Math.round(Math.max(0,Math.min(1,_))*100):50,isMuted:y.is_volume_muted===!0,shuffle:y.shuffle===!0,repeat:String(y.repeat||"off"),mediaDuration:Number(y.media_duration||0),mediaPosition:Number(y.media_position||0),mediaPositionUpdatedAt:y.media_position_updated_at?Date.parse(y.media_position_updated_at):0,groupMembers:S,groupLeaderId:S.length>0?S[0]:u,supportsPause:(v&1)!==0,supportsSeek:(v&2)!==0,supportsVolume:(v&4)!==0,supportsMute:(v&8)!==0,supportsPrev:(v&16)!==0,supportsNext:(v&32)!==0,supportsTurnOff:(v&256)!==0,supportsShuffle:(v&32768)!==0,supportsRepeat:(v&262144)!==0,supportsGrouping:(v&524288)!==0,configEntryId:g?.config_entry_id||m[0]?.primary_config_entry||(Array.isArray(m[0]?.config_entries)?m[0].config_entries[0]:null)||null})}let l=this._customSpeakerOrder.length>0?this._customSpeakerOrder:Array.isArray(this._config.speaker_order)?this._config.speaker_order:[],h=new Map(l.map((u,p)=>[u,p]));return d.sort((u,p)=>{let g=h.has(u.entityId)?h.get(u.entityId):Number.POSITIVE_INFINITY,m=h.has(p.entityId)?h.get(p.entityId):Number.POSITIVE_INFINITY;if(g!==m)return g-m;if(u.floorLevel!==p.floorLevel)return u.floorLevel-p.floorLevel;let f=(u.areaName||"zzz").localeCompare(p.areaName||"zzz");return f!==0?f:u.friendlyName.localeCompare(p.friendlyName)})}_pickSelectedSpeaker(e){if(!e.length)return null;if(this._selectedEntityId){let o=e.find(s=>s.entityId===this._selectedEntityId);if(o)return o}let t=e.find(o=>o.isPlaying&&o.groupLeaderId===o.entityId),r=e.find(o=>o.isPlaying),n=e.find(o=>o.isPaused),a=t||r||n||e[0];return this._selectedEntityId=a.entityId,a}async _resolveConfigEntryId(e){if(this._resolvedConfigEntryId)return this._resolvedConfigEntryId;for(let r of e)if(r.configEntryId)return this._resolvedConfigEntryId=r.configEntryId,this._resolvedConfigEntryId;if(this._configEntryPromise)return this._configEntryPromise;this._configEntryPromise=(async()=>{try{let r=await this._hass?.callWS({type:"config_entries/get",domain:"music_assistant"});if(Array.isArray(r)&&r[0]?.entry_id)return this._resolvedConfigEntryId=r[0].entry_id,this._resolvedConfigEntryId}catch{}if(e[0]?.entityId)try{let r=await this._hass?.callWS({type:"config/entity_registry/get",entity_id:e[0].entityId});if(r?.config_entry_id)return this._resolvedConfigEntryId=r.config_entry_id,this._resolvedConfigEntryId}catch{}return null})();let t=await this._configEntryPromise;return this._configEntryPromise=null,t}async _callMaServiceWithResponse(e,t={},r=void 0){let n={type:"call_service",domain:"music_assistant",service:e,service_data:t,return_response:!0};r&&(n.target=r);let a=await this._hass.callWS(n);return a?.response??a}async _playItem(e,t="replace"){let r=this._discoverSpeakers(),n=this._pickSelectedSpeaker(r),a=Pt(this._config,this._hass);if(!n||!e?.uri||!this._hass)return;ye("light"),(t==="replace"||t==="play")&&(this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:e.uri,title:e.name,image:e.image||"",speakerId:n.entityId,previousTitle:n.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},1e4),this._renderHero(n,r,a,!0),this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel());let o={entity_id:n.entityId,media_id:e.uri,enqueue:t};e.mediaType&&e.mediaType!=="all"&&(o.media_type=e.mediaType);try{await this._hass.callService("music_assistant","play_media",o);let s=t==="next"?"toast.queued_next":t==="add"?"toast.queued_add":"toast.playing";this._showToast(D(s,a,{title:e.name,player:n.friendlyName})),this._activeTab==="queue"&&window.setTimeout(()=>this._loadQueue(!0),800)}catch{this._clearPendingPlayback(),this._renderHero(n,r,a,!0),this._showToast(D("toast.play_error",a,{player:n.friendlyName}))}}async _runSearch(e=null){let t=(e!==null?e:this._searchQuery).trim();this._searchQuery=t;let r=Pt(this._config,this._hass);if(!t){this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._renderSearchResultsOnly();return}let n=++this._searchRequestSeq;this._searchLoading=!0,this._searchError="",this._renderSearchResultsOnly();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(n!==this._searchRequestSeq)return;if(!o){this._searchLoading=!1,this._searchError=D("search.error",r),this._renderSearchResultsOnly();return}let s={config_entry_id:o,name:t,limit:12,library_only:this._searchLibraryOnly};this._searchTypeFilter!=="all"&&(s.media_type=[this._searchTypeFilter]);try{let c=await this._callMaServiceWithResponse("search",s);if(n!==this._searchRequestSeq)return;this._searchResults=ms(c),this._searchHasRun=!0,this._searchLoading=!1,this._searchError="",this._recordRecentSearch(t)}catch{if(n!==this._searchRequestSeq)return;this._searchLoading=!1,this._searchError=D("search.error",r)}this._renderSearchResultsOnly()}async _loadLibrary(e=!1){if(!this._hass)return;let t=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;if(!e&&this._libraryCache.has(t)){this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();return}this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),e&&(this._libraryAutoRetries=0);let r=++this._libraryRequestSeq,n=Pt(this._config,this._hass);this._libraryLoading=!0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();let a=this._discoverSpeakers(),o=await this._resolveConfigEntryId(a);if(r!==this._libraryRequestSeq)return;if(!o){if(this._libraryAutoRetries<2){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=D("library.error",n),this._libraryErrorMissingEntry=!0,this._renderActivePanel();return}let s={config_entry_id:o,media_type:this._libraryMediaType,limit:24};if(this._libraryFavoritesOnly){let c=this._hass?.services?.music_assistant?.get_library?.fields||{};"favorite"in c?s.favorite=!0:"favorites_only"in c?s.favorites_only=!0:s.favorite=!0}try{let c=await this._callMaServiceWithResponse("get_library",s);if(r!==this._libraryRequestSeq)return;let l=(Array.isArray(c?.items)?c.items:[]).map(h=>({uri:h?.uri||h?.item_id||"",name:h?.name||h?.uri||"",subtitle:wi(h),mediaType:String(h?.media_type||this._libraryMediaType).toLowerCase(),image:vi(h),favorite:h?.favorite===!0})).filter(h=>h.uri);this._libraryCache.set(t,l),this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0}catch(c){if(r!==this._libraryRequestSeq)return;console.warn("[mj-music-card] get_library failed:",c);let d=String(c?.code||""),l=String(c?.message||"");if(!(d==="invalid_format"||d==="service_validation_error"||l.includes("extra keys"))&&this._libraryAutoRetries<1){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=D("library.error",n),this._libraryErrorMissingEntry=!1}this._renderActivePanel()}async _loadQueue(e=!1,t=!1){let r=this._discoverSpeakers(),n=this._pickSelectedSpeaker(r);if(!n||!this._hass)return;let a=n.groupLeaderId||n.entityId,o=[a,n.state,n.title,n.artist,n.shuffle?1:0,n.repeat,n.mediaDuration].join("|");if(!e&&o===this._lastQueueKey&&this._queueData)return;this._queueRetryTimer!==null&&(window.clearTimeout(this._queueRetryTimer),this._queueRetryTimer=null),this._lastQueueKey=o;let s=++this._queueRequestSeq,c=Pt(this._config,this._hass);(!this._queueData||this._queueEntityId!==a||e&&!t)&&(this._queueLoading=!0,this._queueError="",this._renderActivePanel());try{let l=await this._callMaServiceWithResponse("get_queue",{},{entity_id:a});if(s!==this._queueRequestSeq)return;let h=l?.[a]||l||null,u=Hr(h,n);if(h&&u){let p=this._hass?.services?.music_assistant?.get_queue?.fields||{},g=Number(h.items||0);if(p.limit&&g>2){let m=Math.max(0,Number(h.current_index||0)),f={limit:25};p.offset&&(f.offset=m);try{let b=await this._callMaServiceWithResponse("get_queue",f,{entity_id:a});if(s!==this._queueRequestSeq)return;let y=b?.[a]||b||null;y&&Array.isArray(y.queue_items)&&(h={...h,queue_items:y.queue_items,queue_offset:p.offset?m:0})}catch{}}}else h&&h.active!==!1&&n.isActive&&!t&&(this._queueRetryTimer=window.setTimeout(()=>{this._queueRetryTimer=null,this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0,!0)},900));this._queueData=h,this._queueEntityId=a,this._queueLoading=!1,this._queueError=""}catch{if(s!==this._queueRequestSeq)return;this._queueLoading=!1,this._queueError=D("queue.error",c)}this._renderActivePanel()}_syncProgressTicker(e){if(e&&e.isPlaying&&e.mediaDuration>0){this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,r=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),n=Math.max(0,Math.min(100,r/this._activeProgressMeta.mediaDuration*100)),a=this.shadowRoot?.getElementById("hero-seek-slider"),o=this.shadowRoot?.getElementById("hero-elapsed");if(a){let s=Math.round(r);a.setAttribute("data-value",String(s)),a.setAttribute("aria-valuenow",String(s)),a.style.setProperty("--slider-pct",`${n.toFixed(1)}%`)}o&&(o.textContent=ri(r))},1e3));return}this._activeProgressMeta=null,this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null)}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let r=e.scrollLeft>4,n=e.scrollLeft+e.clientWidth<e.scrollWidth-4;e.classList.toggle("has-more-left",r),e.classList.toggle("has-more-right",n)};e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(t).observe(e),window.requestAnimationFrame(t)}_jumpToSpeakersTab(){let e=Pt(this._config,this._hass);this._activeTab!=="speakers"&&(this._activeTab="speakers",this._renderTabs(e,!0),this._renderActivePanel())}_ensureShell(){this._shellMounted||(this._shellMounted=!0,this.shadowRoot.innerHTML=`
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
    `)}_attachImgFallbacks(e){e&&e.querySelectorAll("img[data-fallback-icon]").forEach(t=>{t.addEventListener("error",()=>{let r=t.getAttribute("src");r&&(ai.size>150&&ai.clear(),ai.add(r));let n=t.getAttribute("data-fallback-icon")||"mdi:music-note",a=t.getAttribute("data-fallback-class")||"item-thumb-icon",o=document.createElement("span");o.className=a,o.innerHTML=`<ha-icon icon="${P(n)}"></ha-icon>`,t.replaceWith(o)})})}_renderAll(e=!1){this._ensureShell();let t=Pt(this._config,this._hass),r=this._discoverSpeakers(),n=this._pickSelectedSpeaker(r);if(!n){this._syncProgressTicker(null),this.shadowRoot.getElementById("rooms-slot").innerHTML="",this.shadowRoot.getElementById("hero-slot").innerHTML=`<div class="status-msg">${P(D("player.no_players",t))}</div>`,this.shadowRoot.getElementById("tabs-slot").innerHTML="",this.shadowRoot.getElementById("panel-slot").innerHTML="";return}if(this._pendingPlayback&&this._pendingPlayback.speakerId===n.entityId&&n.isPlaying&&n.title&&(n.title!==this._pendingPlayback.previousTitle||Date.now()-this._pendingPlayback.startedAt>1800)&&this._clearPendingPlayback(),this._pendingTransport&&this._pendingTransport.speakerId===n.entityId&&(this._pendingTransport.targetState==="playing"&&n.isPlaying||this._pendingTransport.targetState==="paused"&&!n.isPlaying&&!n.isBuffering)&&this._clearPendingTransport(),this._pendingGroupPeers.size>0){let a=Date.now(),o=new Set(n.groupMembers.length>0?n.groupMembers:[n.entityId]);for(let[s,c]of Array.from(this._pendingGroupPeers.entries()))(o.has(s)===c.targetInGroup||a-c.startedAt>8e3)&&this._pendingGroupPeers.delete(s)}if(this._renderRooms(r,n,e),this._renderHero(n,r,t,e),this._renderTabs(t,e),this._syncProgressTicker(n),e||this._activeTab==="speakers"||this._activeTab==="library"&&this._libraryError&&this._libraryErrorMissingEntry)if(this._activeTab==="library"){let a=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,o=!!(this._resolvedConfigEntryId||r.some(s=>s.configEntryId));this._libraryError&&this._libraryErrorMissingEntry&&o&&!this._libraryLoading?(this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0,this._loadLibrary(!1)):!this._libraryCache.has(a)&&!this._libraryLoading&&!this._libraryError?this._loadLibrary(!1):e&&this._renderActivePanel()}else if(this._activeTab==="queue")this._loadQueue(!1),this._renderActivePanel();else if(this._activeTab==="speakers"){let a=Array.from(this._pendingGroupPeers.keys()).sort().join(","),o=`${this._reorderMode?1:0}|${a}|${r.map(s=>`${s.entityId}:${s.state}:${s.volumePercent}:${s.isMuted?1:0}:${s.groupMembers.join(",")}`).join("|")}`;(e||o!==this._lastSpeakersSig)&&(this._lastSpeakersSig=o,this._renderActivePanel())}else e&&this._renderActivePanel()}_renderRooms(e,t,r){let n=new Map,a=new Set;for(let l of e)if(l.groupMembers.length>1){let h=l.groupMembers[0];n.set(h,l.groupMembers.length);for(let u of l.groupMembers)u!==h&&a.add(u)}let o=e.map(l=>`${l.entityId}:${l.entityId===t.entityId?1:0}:${l.isPlaying?1:0}:${n.get(l.entityId)||0}:${a.has(l.entityId)?1:0}`).join("|");if(!r&&o===this._lastRoomsSig)return;this._lastRoomsSig=o;let s=this.shadowRoot.getElementById("rooms-slot"),c=s.querySelector(".rooms-strip")?.scrollLeft||0;s.innerHTML=`
      <div class="rooms-strip">
        ${e.map(l=>{let h=l.entityId===t.entityId,u=n.get(l.entityId)||0,p=a.has(l.entityId),g=u>1||p;return`
              <button
                type="button"
                class="room-chip ${h?"selected":""} ${l.isPlaying?"playing":""} ${g&&!h?"grouped-member":""}"
                data-speaker-id="${P(l.entityId)}"
              >
                ${l.isPlaying?'<span class="room-dot"></span>':`<ha-icon icon="${P(l.icon)}"></ha-icon>`}
                <span>${P(l.friendlyName)}</span>
                ${u>1?`<span class="room-group-badge">+${u-1}</span>`:p?'<ha-icon class="room-link-icon" icon="mdi:link-variant"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `;let d=s.querySelector(".rooms-strip");d&&(c>0&&(d.scrollLeft=c),this._bindHorizontalOverflowFade(d)),s.querySelectorAll(".room-chip").forEach(l=>{l.addEventListener("click",()=>{let h=l.getAttribute("data-speaker-id");if(!(!h||h===this._selectedEntityId)){ye("selection"),this._selectedEntityId=h;try{window.localStorage.setItem(pn,h)}catch{}this._lastQueueKey="",this._queueData=null,this._renderAll(!0)}})})}_renderHero(e,t,r,n){let a=this._pendingPlayback&&this._pendingPlayback.speakerId===e.entityId,o=this._pendingTransport&&this._pendingTransport.speakerId===e.entityId,s=!!(a||o||e.isBuffering),c=e.isPlaying&&e.mediaPositionUpdatedAt?Math.max(0,(Date.now()-e.mediaPositionUpdatedAt)/1e3):0,d=e.mediaDuration>0?Math.min(e.mediaDuration,Math.max(0,e.mediaPosition+c)):0,l=e.mediaDuration>0?Math.max(0,Math.min(100,d/e.mediaDuration*100)):0,h=new Map(t.map($=>[$.entityId,$.friendlyName])),u=e.groupMembers.length>1?e.groupMembers.map($=>h.get($)||jr($)).filter(Boolean):[],p=[e.entityId,e.state,e.title,e.artist,e.album,e.pictureUrl,e.volumePercent,e.isMuted?1:0,e.shuffle?1:0,e.repeat,u.join("+"),Math.round(e.mediaDuration),Math.floor(d/5),a?this._pendingPlayback.uri:"",o?this._pendingTransport.targetState:"",r].join("|");if(!n&&p===this._lastHeroSig)return;this._lastHeroSig=p;let g=a?D("player.loading_track",r,{title:this._pendingPlayback.title}):o||e.isBuffering?D("player.buffering",r):e.isPlaying?D("player.playing",r):e.isPaused?D("player.paused",r):e.state==="off"?D("player.off",r):D("player.idle",r),m=a?this._pendingPlayback.title:e.title||e.friendlyName,f=a&&this._pendingPlayback.image||e.pictureUrl,b=[e.artist,e.album].filter(Boolean).join(" \xB7 ")||e.friendlyName,y=e.isMuted?"mdi:volume-off":e.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",v=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",w=e.supportsTurnOff&&e.state!=="off"&&!e.isUnavailable,x=ps(this._hass,this._config),_=this.shadowRoot.getElementById("hero-slot");_.innerHTML=`
      <div class="hero-box">
        ${s?'<div class="hero-loading-bar"><div class="hero-loading-bar-inner"></div></div>':""}
        <div class="hero-top">
          <div class="hero-main-click" id="hero-more-info" role="button" tabindex="0" aria-label="${P(D("player.more_info",r))}">
            <span class="hero-art-slot">
              ${f?`<img class="hero-art" src="${P(f)}" alt="" data-fallback-icon="${P(e.icon)}" data-fallback-class="hero-art-fallback" />`:`<span class="hero-art-fallback"><ha-icon icon="${P(e.icon)}"></ha-icon></span>`}
            </span>
            <div class="hero-info">
              <div class="hero-title">${P(m)}</div>
              <div class="hero-subtitle">${P(b)}</div>
              <div class="hero-status-row">
                <span class="hero-pill ${e.isPlaying||s?"":"hero-pill-muted"}">${P(g)}</span>
                ${u.length>1?`
                      <button type="button" class="hero-pill hero-pill-btn" id="hero-group-pill" aria-label="${P(D("player.manage_group",r))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        <span>${P(u.join(" + "))}</span>
                      </button>
                    `:""}
              </div>
            </div>
          </div>
          <div class="hero-top-actions">
            ${x?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-open-ma-btn" aria-label="${P(D("player.open_ma",r))}" title="${P(D("player.open_ma",r))}">
                    <ha-icon icon="mdi:open-in-new"></ha-icon>
                  </button>
                `:""}
            ${w?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-power-btn" aria-label="${P(D("player.power_off",r))}" title="${P(D("player.power_off",r))}">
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
                  style="--slider-pct:${l.toFixed(1)}%;"
                >
                  <div class="mj-slider-rail"><div class="mj-slider-fill"></div></div>
                  <div class="mj-slider-thumb"></div>
                </div>
                <div class="seek-times">
                  <span id="hero-elapsed">${ri(d)}</span>
                  <span>${ri(e.mediaDuration)}</span>
                </div>
              </div>
            `:""}
        <div class="transport-row">
          ${e.supportsShuffle?`
                <button type="button" class="ctrl-btn ghost ${e.shuffle?"active":""}" id="hero-shuffle-btn" aria-label="${P(D("player.shuffle",r))}">
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `:""}
          ${e.supportsPrev?`
                <button type="button" class="ctrl-btn" id="hero-prev-btn" aria-label="${P(D("player.previous",r))}">
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `:""}
          <button type="button" class="ctrl-btn play-primary" id="hero-play-btn" aria-label="${P(D("player.play_pause",r))}">
            ${s?'<span class="mj-spin"></span>':`<ha-icon icon="${e.isPlaying?"mdi:pause":"mdi:play"}"></ha-icon>`}
          </button>
          ${e.supportsNext?`
                <button type="button" class="ctrl-btn" id="hero-next-btn" aria-label="${P(D("player.next",r))}">
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `:""}
          ${e.supportsRepeat?`
                <button type="button" class="ctrl-btn ghost ${e.repeat!=="off"?"active":""}" id="hero-repeat-btn" aria-label="${P(D("player.repeat",r))}">
                  <ha-icon icon="${v}"></ha-icon>
                </button>
              `:""}
        </div>
        ${e.supportsVolume?`
              <div class="volume-row">
                <button type="button" class="ctrl-btn sm ${e.isMuted?"muted":"ghost"}" id="hero-mute-btn" aria-label="${P(D("player.mute",r))}">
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
                  aria-label="${P(D("player.volume",r))}"
                  data-value="${e.volumePercent}"
                  style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="volume-pct" id="hero-volume-pct">${e.volumePercent}%</span>
                ${e.supportsGrouping&&t.length>1?`
                      <button type="button" class="ctrl-btn sm ghost ${u.length>1?"active":""}" id="hero-group-btn" aria-label="${P(D("player.manage_group",r))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${u.length>1?`<span class="btn-count-dot">${u.length}</span>`:""}
                      </button>
                    `:""}
              </div>
            `:""}
      </div>
    `,this._attachImgFallbacks(_),_.querySelector("#hero-open-ma-btn")?.addEventListener("click",()=>{x&&(ye("selection"),window.history.pushState(null,"",x),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})))}),_.querySelector("#hero-group-pill")?.addEventListener("click",$=>{$.stopPropagation(),ye("selection"),this._jumpToSpeakersTab()}),_.querySelector("#hero-group-btn")?.addEventListener("click",()=>{ye("selection"),this._jumpToSpeakersTab()}),_.querySelector("#hero-power-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),_.querySelector("#hero-more-info")?.addEventListener("click",$=>{$.target.closest("button")||(ye("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0})))}),_.querySelector("#hero-play-btn")?.addEventListener("click",()=>{if(s)return;ye("light");let $=e.isPlaying?"paused":"playing";this._pendingTransportTimer!==null&&window.clearTimeout(this._pendingTransportTimer),this._pendingTransport={speakerId:e.entityId,targetState:$,startedAt:Date.now()},this._pendingTransportTimer=window.setTimeout(()=>{this._pendingTransportTimer=null,this._clearPendingTransport(),this._renderAll(!0)},9e3),this._renderHero(e,t,r,!0),Promise.resolve(this._hass?.callService("media_player","media_play_pause",{entity_id:e.entityId})).catch(()=>{this._clearPendingTransport(),this._renderAll(!0)})});let S=()=>{this._activeTab==="queue"&&window.setTimeout(()=>{this.isConnected&&this._activeTab==="queue"&&this._loadQueue(!0)},700)};_.querySelector("#hero-prev-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId}),S()}),_.querySelector("#hero-next-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId}),S()}),_.querySelector("#hero-shuffle-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle}),S()}),_.querySelector("#hero-repeat-btn")?.addEventListener("click",()=>{ye("light");let $=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._hass?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:$}),S()}),_.querySelector("#hero-mute-btn")?.addEventListener("click",()=>{ye("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.entityId,is_volume_muted:!e.isMuted})});let C=_.querySelector("#hero-seek-slider"),E=_.querySelector("#hero-elapsed");bn(C,{min:0,max:Math.max(1,Math.round(e.mediaDuration)),disabled:!e.supportsSeek,onDragStart:()=>{this._isDraggingSlider=!0},onInput:$=>{E&&(E.textContent=ri($))},onCommit:$=>{this._hass?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number($)})},onDragEnd:()=>{this._isDraggingSlider=!1}});let A=_.querySelector("#hero-volume-slider"),R=_.querySelector("#hero-volume-pct"),M=$=>{let O=Math.max(0,Math.min(1,Number($)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.entityId,volume_level:Number(O.toFixed(2))})};bn(A,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:$=>{R&&(R.textContent=`${$}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,M(Number(A.getAttribute("data-value")??$))},120))},onCommit:$=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),M($)},onDragEnd:()=>{this._isDraggingSlider=!1}})}_renderTabs(e,t){let r=`${this._activeTab}|${e}`;if(!t&&r===this._lastTabsSig)return;this._lastTabsSig=r;let n=[{id:"library",icon:"mdi:music-box-multiple-outline",label:D("tabs.library",e)},{id:"search",icon:"mdi:magnify",label:D("tabs.search",e)},{id:"speakers",icon:"mdi:speaker-multiple",label:D("tabs.speakers",e)},{id:"queue",icon:"mdi:playlist-play",label:D("tabs.queue",e)}],a=this.shadowRoot.getElementById("tabs-slot");a.innerHTML=`
      <div class="tabs-bar">
        ${n.map(o=>`
              <button
                type="button"
                class="tab-btn ${this._activeTab===o.id?"active":""}"
                data-tab="${o.id}"
              >
                <ha-icon icon="${o.icon}"></ha-icon>
                <span>${P(o.label)}</span>
              </button>
            `).join("")}
      </div>
    `,a.querySelectorAll(".tab-btn").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-tab");!s||s===this._activeTab||(ye("selection"),this._activeTab=s,s!=="speakers"&&(this._reorderMode=!1),this._renderTabs(e,!0),s==="library"?this._loadLibrary(!1):s==="queue"?this._loadQueue(!0):this._renderActivePanel())})})}_renderActivePanel(){let e=this.shadowRoot.getElementById("panel-slot");if(!e)return;let t=Pt(this._config,this._hass);this._activeTab==="search"?this._renderSearchTab(e,t):this._activeTab==="library"?this._renderLibraryTab(e,t):this._activeTab==="speakers"?this._renderSpeakersTab(e,t):this._activeTab==="queue"&&this._renderQueueTab(e,t)}_renderSearchTab(e,t){let r=[{id:"all",label:D("type.all",t)},{id:"track",label:D("type.track",t)},{id:"album",label:D("type.album",t)},{id:"artist",label:D("type.artist",t)},{id:"playlist",label:D("type.playlist",t)},{id:"radio",label:D("type.radio",t)},{id:"podcast",label:D("type.podcast",t)}];e.innerHTML=`
      <div class="panel-flex">
        <div class="search-bar">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="search-input"
            id="music-search-input"
            value="${P(this._searchQuery)}"
            placeholder="${P(D("search.placeholder",t))}"
            autocomplete="off"
          />
          <button type="button" class="mini-action-btn" id="music-search-clear" style="${this._searchQuery?"":"display:none;"}" aria-label="${P(D("search.clear",t))}">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <button type="button" class="mini-action-btn play" id="music-search-submit" aria-label="${P(D("search.button",t))}">
            <ha-icon icon="mdi:arrow-right"></ha-icon>
          </button>
        </div>
        <div class="filter-row" id="search-filters">
          ${r.map(o=>`
                <button type="button" class="filter-chip ${this._searchTypeFilter===o.id?"active":""}" data-search-type="${o.id}">
                  ${P(o.label)}
                </button>
              `).join("")}
          <button type="button" class="filter-chip ${this._searchLibraryOnly?"active":""}" id="search-lib-only-btn">
            <ha-icon icon="${this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"}"></ha-icon>
            <span>${P(D("search.library_only",t))}</span>
          </button>
        </div>
        <div class="panel-scroll" id="search-results-slot"></div>
      </div>
    `;let n=e.querySelector("#music-search-input"),a=e.querySelector("#music-search-clear");this._bindHorizontalOverflowFade(e.querySelector("#search-filters")),n?.addEventListener("input",()=>{this._searchQuery=n.value,a&&(a.style.display=this._searchQuery?"":"none"),this._searchDebounceTimer!==null&&window.clearTimeout(this._searchDebounceTimer),this._searchQuery.trim().length>=2?this._searchDebounceTimer=window.setTimeout(()=>{this._searchDebounceTimer=null,this._runSearch(n.value)},450):this._searchQuery.trim()||this._runSearch("")}),n?.addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._runSearch(n.value))}),a?.addEventListener("click",()=>{ye("selection"),n&&(n.value="",n.focus()),this._runSearch("")}),e.querySelector("#music-search-submit")?.addEventListener("click",()=>{ye("selection"),this._runSearch(n?n.value:this._searchQuery)}),e.querySelectorAll("[data-search-type]").forEach(o=>{o.addEventListener("click",()=>{let s=o.getAttribute("data-search-type");!s||s===this._searchTypeFilter||(ye("selection"),this._searchTypeFilter=s,e.querySelectorAll("[data-search-type]").forEach(c=>{c.classList.toggle("active",c.getAttribute("data-search-type")===s)}),this._searchQuery.trim()&&this._runSearch(this._searchQuery))})}),e.querySelector("#search-lib-only-btn")?.addEventListener("click",o=>{ye("selection"),this._searchLibraryOnly=!this._searchLibraryOnly;let s=o.currentTarget;s.classList.toggle("active",this._searchLibraryOnly);let c=s.querySelector("ha-icon");c&&c.setAttribute("icon",this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"),this._searchQuery.trim()&&this._runSearch(this._searchQuery)}),this._renderSearchResultsOnly()}_renderSearchResultsOnly(){let e=this.shadowRoot?.getElementById("search-results-slot");if(!e)return;let t=Pt(this._config,this._hass);if(this._searchLoading){e.innerHTML=`<div class="status-msg">${P(D("search.loading",t))}</div>`;return}if(this._searchError){e.innerHTML=`<div class="status-msg">${P(this._searchError)}</div>`;return}if(!this._searchHasRun){this._recentSearches.length>0?(e.innerHTML=`
          <div class="recent-box">
            <div class="recent-header">
              <span>${P(D("search.recent_title",t))}</span>
              <button type="button" class="text-link-btn" id="clear-recent-btn">${P(D("search.clear_recent",t))}</button>
            </div>
            <div class="recent-chips">
              ${this._recentSearches.map(n=>`
                    <button type="button" class="filter-chip" data-recent-query="${P(n)}">
                      <ha-icon icon="mdi:history"></ha-icon>
                      <span>${P(n)}</span>
                    </button>
                  `).join("")}
            </div>
          </div>
        `,e.querySelector("#clear-recent-btn")?.addEventListener("click",()=>{ye("selection"),this._recentSearches=[],_i(gn,[]),this._renderSearchResultsOnly()}),e.querySelectorAll("[data-recent-query]").forEach(n=>{n.addEventListener("click",()=>{let a=n.getAttribute("data-recent-query")||"";if(!a)return;ye("selection");let o=this.shadowRoot?.getElementById("music-search-input"),s=this.shadowRoot?.getElementById("music-search-clear");o&&(o.value=a),s&&(s.style.display=""),this._runSearch(a)})})):e.innerHTML=`<div class="status-msg">${P(D("search.empty_prompt",t))}</div>`;return}if(this._searchResults.length===0){e.innerHTML=`<div class="status-msg">${P(D("search.no_results",t))}</div>`;return}let r=this._pendingPlayback?.uri||"";e.innerHTML=`
      <div class="results-list">
        ${this._searchResults.map((n,a)=>{let o=D(`badge.${n.mediaType}`,t),s=yn(n.mediaType),c=!!(r&&r===n.uri);return`
              <div class="result-row ${c?"is-loading":""}">
                <div class="result-main" data-play-idx="${a}">
                  ${n.image?`<img class="item-thumb" src="${P(n.image)}" alt="" data-fallback-icon="${s}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${s}"></ha-icon></span>`}
                  <div class="item-text">
                    <div class="item-title">${P(n.name)}</div>
                    <div class="item-sub">
                      <span class="type-tag">${P(o)}</span>
                      ${n.subtitle?`<span>${P(n.subtitle)}</span>`:""}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <button type="button" class="mini-action-btn play" data-action-idx="${a}" data-enqueue="replace" aria-label="${P(D("action.play_now",t))}">
                    ${c?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="next" aria-label="${P(D("action.play_next",t))}">
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="add" aria-label="${P(D("action.add_queue",t))}">
                    <ha-icon icon="mdi:playlist-plus"></ha-icon>
                  </button>
                </div>
              </div>
            `}).join("")}
      </div>
    `,this._attachImgFallbacks(e),e.querySelectorAll("[data-play-idx]").forEach(n=>{n.addEventListener("click",()=>{let a=this._searchResults[Number(n.getAttribute("data-play-idx"))];a&&this._playItem(a,"replace")})}),e.querySelectorAll("[data-action-idx]").forEach(n=>{n.addEventListener("click",a=>{a.stopPropagation();let o=this._searchResults[Number(n.getAttribute("data-action-idx"))],s=n.getAttribute("data-enqueue")||"replace";o&&this._playItem(o,s)})})}_renderLibraryTab(e,t){let r=[{id:"playlist",label:D("type.playlist",t),icon:"mdi:playlist-music"},{id:"radio",label:D("type.radio",t),icon:"mdi:radio"},{id:"album",label:D("type.album",t),icon:"mdi:album"},{id:"track",label:D("type.track",t),icon:"mdi:music-note"},{id:"artist",label:D("type.artist",t),icon:"mdi:account-music"},{id:"podcast",label:D("type.podcast",t),icon:"mdi:podcast"}],n=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,a=this._libraryCache.get(n)||[],o=this._pendingPlayback?.uri||"",s="";this._libraryLoading?s=`<div class="status-msg">${P(D("library.loading",t))}</div>`:this._libraryError?s=`
        <div class="retry-wrap">
          <div class="status-msg" style="padding:0;">${P(this._libraryError)}</div>
          <button type="button" class="filter-chip active" id="lib-retry-btn">
            <ha-icon icon="mdi:refresh"></ha-icon>
            <span>${P(D("library.retry",t))}</span>
          </button>
        </div>
      `:a.length===0?s=`<div class="status-msg">${P(D("library.empty",t))}</div>`:this._libraryViewMode==="list"?s=`
        <div class="results-list" style="margin-top:4px;">
          ${a.map((m,f)=>{let b=yn(m.mediaType),y=!!(o&&o===m.uri);return`
                <div class="result-row ${y?"is-loading":""}">
                  <div class="result-main" data-lib-idx="${f}">
                    ${m.image?`<img class="item-thumb" src="${P(m.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${b}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${P(m.name)}</div>
                      ${m.subtitle?`<div class="item-sub">${P(m.subtitle)}</div>`:""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${f}" data-enqueue="replace" aria-label="${P(D("action.play_now",t))}">
                      ${y?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="next" aria-label="${P(D("action.play_next",t))}">
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="add" aria-label="${P(D("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                </div>
              `}).join("")}
        </div>
      `:s=`
        <div class="library-grid">
          ${a.map((m,f)=>{let b=yn(m.mediaType),y=!!(o&&o===m.uri);return`
                <div class="lib-tile ${y?"is-loading":""}" data-lib-idx="${f}">
                  <div class="lib-art-box">
                    ${m.image?`<img src="${P(m.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="lib-fallback" />`:`<ha-icon icon="${b}"></ha-icon>`}
                    ${y?'<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>':""}
                    <button type="button" class="lib-queue-btn" data-lib-queue-idx="${f}" aria-label="${P(D("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                  <div class="lib-caption">
                    <div class="lib-name">${P(m.name)}</div>
                    ${m.subtitle?`<div class="lib-sub">${P(m.subtitle)}</div>`:""}
                  </div>
                </div>
              `}).join("")}
        </div>
      `;let c=this._libraryViewMode==="grid"?D("library.view_list",t):D("library.view_grid",t),d=this._libraryViewMode==="grid"?"mdi:view-list":"mdi:view-grid",l=D("library.favorites",t),h=e.querySelector("#lib-panel-root");if(!h||h.getAttribute("data-lang")!==t){e.innerHTML=`
        <div class="panel-flex" id="lib-panel-root" data-lang="${P(t)}">
          <div class="lib-toolbar">
            <div class="filter-row" id="lib-filter-row">
              ${r.map(f=>`
                    <button type="button" class="filter-chip ${this._libraryMediaType===f.id?"active":""}" data-lib-type="${f.id}">
                      <ha-icon icon="${f.icon}"></ha-icon>
                      <span>${P(f.label)}</span>
                    </button>
                  `).join("")}
            </div>
            <div class="lib-toolbar-actions">
              <button
                type="button"
                class="mini-action-btn ${this._libraryFavoritesOnly?"fav-active":""}"
                id="lib-fav-btn"
                aria-pressed="${this._libraryFavoritesOnly?"true":"false"}"
                aria-label="${P(l)}"
                title="${P(l)}"
              >
                <ha-icon icon="${this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-view-toggle-btn" aria-label="${P(c)}" title="${P(c)}">
                <ha-icon icon="${d}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${P(D("library.refresh",t))}" title="${P(D("library.refresh",t))}">
                <ha-icon icon="mdi:refresh"></ha-icon>
              </button>
            </div>
          </div>
          <div class="panel-scroll" id="lib-body-slot"></div>
        </div>
      `,h=e.querySelector("#lib-panel-root");let m=h?.querySelector("#lib-filter-row");m&&this._bindHorizontalOverflowFade(m),h?.querySelectorAll("[data-lib-type]").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-lib-type");!b||b===this._libraryMediaType||(ye("selection"),this._libraryMediaType=b,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1))})}),h?.querySelector("#lib-fav-btn")?.addEventListener("click",()=>{ye("selection"),this._libraryFavoritesOnly=!this._libraryFavoritesOnly,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1)}),h?.querySelector("#lib-view-toggle-btn")?.addEventListener("click",()=>{ye("selection"),this._libraryViewMode=this._libraryViewMode==="grid"?"list":"grid";try{window.localStorage.setItem(Dr,this._libraryViewMode)}catch{}this._renderActivePanel()}),h?.querySelector("#lib-refresh-btn")?.addEventListener("click",()=>{ye("selection"),this._loadLibrary(!0)})}else{h.querySelectorAll("[data-lib-type]").forEach(b=>{b.classList.toggle("active",b.getAttribute("data-lib-type")===this._libraryMediaType)});let m=h.querySelector("#lib-fav-btn");if(m){m.classList.toggle("fav-active",this._libraryFavoritesOnly),m.setAttribute("aria-pressed",this._libraryFavoritesOnly?"true":"false");let b=m.querySelector("ha-icon");b&&b.setAttribute("icon",this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline")}let f=h.querySelector("#lib-view-toggle-btn");if(f){f.setAttribute("aria-label",c),f.setAttribute("title",c);let b=f.querySelector("ha-icon");b&&b.setAttribute("icon",d)}}let u=h?.querySelector("#lib-body-slot");if(!u)return;let g=(u.getAttribute("data-cache-key")||"")===n?u.scrollTop:0;u.setAttribute("data-cache-key",n),u.innerHTML=s,u.scrollTop=g,this._attachImgFallbacks(u),u.querySelector("#lib-retry-btn")?.addEventListener("click",()=>{ye("selection"),this._loadLibrary(!0)}),u.querySelectorAll("[data-lib-idx]").forEach(m=>{m.addEventListener("click",()=>{let f=a[Number(m.getAttribute("data-lib-idx"))];f&&this._playItem(f,"replace")})}),u.querySelectorAll("[data-lib-action-idx]").forEach(m=>{m.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(m.getAttribute("data-lib-action-idx"))],y=m.getAttribute("data-enqueue")||"replace";b&&this._playItem(b,y)})}),u.querySelectorAll("[data-lib-queue-idx]").forEach(m=>{m.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(m.getAttribute("data-lib-queue-idx"))];b&&this._playItem(b,"add")})})}_moveSpeakerOrder(e,t,r){let n=t+r;if(n<0||n>=e.length)return;let a=e.map(s=>s.entityId),[o]=a.splice(t,1);a.splice(n,0,o),this._customSpeakerOrder=a,_i(mn,a),ye("selection"),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}_renderSpeakersTab(e,t){let r=this._discoverSpeakers(),n=this._pickSelectedSpeaker(r);if(!n){e.innerHTML="";return}let a=n.groupLeaderId||n.entityId,o=new Set(n.groupMembers.length>0?n.groupMembers:[n.entityId]);e.innerHTML=`
      <div class="panel-flex">
        <div class="speakers-toolbar">
          <div class="speaker-hint">${P(D("speakers.group_hint",t,{name:n.friendlyName}))}</div>
          <div class="speakers-toolbar-actions">
            ${this._reorderMode&&this._customSpeakerOrder.length>0?`
                  <button type="button" class="filter-chip" id="speakers-reset-order-btn">
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${P(D("speakers.reorder_reset",t))}</span>
                  </button>
                `:""}
            ${r.length>1?`
                  <button type="button" class="filter-chip ${this._reorderMode?"active":""}" id="speakers-reorder-btn">
                    <ha-icon icon="${this._reorderMode?"mdi:check":"mdi:sort"}"></ha-icon>
                    <span>${P(D(this._reorderMode?"speakers.reorder_done":"speakers.reorder",t))}</span>
                  </button>
                `:""}
          </div>
        </div>
        <div class="panel-scroll">
          <div class="speakers-list" style="margin-top:0;">
        ${r.map((s,c)=>{let d=s.entityId===a,l=d||o.has(s.entityId),h=this._pendingGroupPeers.has(s.entityId),u=!this._reorderMode&&n.isActive&&s.entityId!==n.entityId&&!s.isUnavailable,p=!this._reorderMode&&!h&&n.supportsGrouping&&s.supportsGrouping&&!d&&!s.isUnavailable;return`
              <div class="speaker-row ${l?"in-group":""} ${h?"is-pending":""}">
                <div class="speaker-row-top">
                  <button
                    type="button"
                    class="speaker-toggle"
                    data-group-id="${P(s.entityId)}"
                    data-group-name="${P(s.friendlyName)}"
                    data-in-group="${l?"1":"0"}"
                    ${p?"":"disabled"}
                  >
                    ${n.supportsGrouping&&s.supportsGrouping?`<span class="check-box ${l&&!h?"checked":""}">${h?'<span class="mj-spin-green"></span>':`<ha-icon icon="${l?"mdi:check":"mdi:plus"}"></ha-icon>`}</span>`:`<span class="check-box"><ha-icon icon="${P(s.icon)}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${P(s.friendlyName)}</div>
                      <div class="item-sub">
                        ${d?`<span class="type-tag">${P(D("speakers.main",t))}</span>`:""}
                        <span>${P(s.title||(s.isPlaying?D("player.playing",t):D("player.idle",t)))}</span>
                      </div>
                    </div>
                  </button>
                  ${this._reorderMode?`
                        <div class="row-actions">
                          <button type="button" class="mini-action-btn" data-move-idx="${c}" data-move-dir="-1" ${c===0?"disabled":""} aria-label="${P(D("speakers.move_up",t))}">
                            <ha-icon icon="mdi:arrow-up"></ha-icon>
                          </button>
                          <button type="button" class="mini-action-btn" data-move-idx="${c}" data-move-dir="1" ${c===r.length-1?"disabled":""} aria-label="${P(D("speakers.move_down",t))}">
                            <ha-icon icon="mdi:arrow-down"></ha-icon>
                          </button>
                        </div>
                      `:u?`
                          <button
                            type="button"
                            class="transfer-btn"
                            data-transfer-id="${P(s.entityId)}"
                            data-transfer-name="${P(s.friendlyName)}"
                          >
                            <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                            <span>${P(D("speakers.move_here",t))}</span>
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
                          aria-label="${P(s.friendlyName)}"
                          data-vol-id="${P(s.entityId)}"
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
    `,e.querySelector("#speakers-reorder-btn")?.addEventListener("click",()=>{ye("selection"),this._reorderMode=!this._reorderMode,this._lastSpeakersSig="",this._renderActivePanel()}),e.querySelector("#speakers-reset-order-btn")?.addEventListener("click",()=>{ye("selection"),this._customSpeakerOrder=[],_i(mn,[]),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}),e.querySelectorAll("[data-move-idx]").forEach(s=>{s.addEventListener("click",()=>{let c=Number(s.getAttribute("data-move-idx")),d=Number(s.getAttribute("data-move-dir"));this._moveSpeakerOrder(r,c,d)})}),e.querySelectorAll(".speaker-toggle:not([disabled])").forEach(s=>{s.addEventListener("click",()=>{let c=s.getAttribute("data-group-id"),d=s.getAttribute("data-group-name")||c,l=s.getAttribute("data-in-group")==="1";if(!c||!this._hass||this._pendingGroupPeers.has(c))return;ye("light"),this._pendingGroupPeers.set(c,{targetInGroup:!l,startedAt:Date.now()}),this._lastSpeakersSig="",this._renderActivePanel();let h=l?this._hass.callService("media_player","unjoin",{entity_id:c}):this._hass.callService("media_player","join",{entity_id:a,group_members:[c]});Promise.resolve(h).catch(()=>{this._pendingGroupPeers.delete(c),this._lastSpeakersSig="",this._renderActivePanel(),this._showToast(D("speakers.group_error",t,{name:d}))})})}),e.querySelectorAll(".transfer-btn").forEach(s=>{s.addEventListener("click",async c=>{c.stopPropagation();let d=s.getAttribute("data-transfer-id"),l=s.getAttribute("data-transfer-name")||d;if(!(!d||!this._hass)){ye("medium");try{await this._hass.callService("music_assistant","transfer_queue",{entity_id:d,source_player:n.entityId,auto_play:!0}),this._selectedEntityId=d;try{window.localStorage.setItem(pn,d)}catch{}this._showToast(D("speakers.transfer_ok",t,{name:l})),this._renderAll(!0)}catch{this._showToast(D("speakers.transfer_error",t,{name:l}))}}})}),e.querySelectorAll(".speaker-vol-slider").forEach(s=>{let c=s.getAttribute("data-vol-id"),d=s.parentElement?.querySelector(".volume-pct"),l=null,h=u=>{let p=Math.max(0,Math.min(1,Number(u)/100));this._hass?.callService("media_player","volume_set",{entity_id:c,volume_level:Number(p.toFixed(2))})};bn(s,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:u=>{d&&(d.textContent=`${u}%`),l===null&&(l=window.setTimeout(()=>{l=null,h(Number(s.getAttribute("data-value")??u))},120))},onCommit:u=>{l!==null&&(window.clearTimeout(l),l=null),h(u)},onDragEnd:()=>{this._isDraggingSlider=!1}})})}_renderQueueTab(e,t){if(this._queueLoading){e.innerHTML=`<div class="status-msg">${P(D("queue.loading",t))}</div>`;return}if(this._queueError){e.innerHTML=`<div class="status-msg">${P(this._queueError)}</div>`;return}let r=this._pickSelectedSpeaker(this._discoverSpeakers()),n=this._queueData,a=!!n&&Hr(n,r),o=a&&n?.current_item||null,s=a&&n?.next_item||null,c=a?Number(n?.items||0):0,d=[];if(a&&Array.isArray(n?.queue_items)&&n.queue_items.length>0){let u=o?.queue_item_id||"",p=Number(n.current_index??-1),g=Number(n.queue_offset??0);d=n.queue_items.filter((m,f)=>!(!m||u&&m.queue_item_id===u||p>=0&&g+f<=p)).slice(0,20),d.length===0&&s&&(d=[s])}else s&&(d=[s]);let l=({image:u,title:p,subtitle:g,duration:m})=>`
      <div class="result-row">
        <div class="result-main" style="cursor:default;">
          ${u?`<img class="item-thumb" src="${P(u)}" alt="" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`:'<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>'}
          <div class="item-text">
            <div class="item-title">${P(p)}</div>
            <div class="item-sub">${P([g,m>0?ri(m):""].filter(Boolean).join(" \xB7 "))}</div>
          </div>
        </div>
      </div>
    `,h=u=>u?l({image:vi(u),title:Fr(u),subtitle:wi(u),duration:Number(u.duration||u.media_item?.duration||0)}):"";if(!a&&r?.isActive&&r.title){let u=[r.artist,r.album].filter(Boolean).join(" \xB7 ");e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${P(D("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="queue-section-label">${P(D("queue.now_playing",t))}</div>
            ${l({image:r.pictureUrl,title:r.title,subtitle:u,duration:r.mediaDuration})}
            <div class="status-msg">${P(D("queue.external_source",t))}</div>
          </div>
        </div>
      `}else!o&&d.length===0?e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${P(D("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="status-msg">${P(D("queue.empty",t))}</div>
          </div>
        </div>
      `:e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint">${c>0?P(D("queue.items_count",t,{count:c})):""}</span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${P(D("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${o?`<div class="queue-section-label">${P(D("queue.now_playing",t))}</div>${h(o)}`:""}
            ${d.length>0?`<div class="queue-section-label">${P(D("queue.up_next",t))}</div>${d.map(h).join("")}`:""}
          </div>
        </div>
      `;this._attachImgFallbacks(e),e.querySelector("#queue-refresh-btn")?.addEventListener("click",()=>{ye("selection"),this._loadQueue(!0)})}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-music-card")||customElements.define("mj-music-card",_n);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-music-card")||window.customCards.push({type:"mj-music-card",name:"MJ Music card",description:"First-party Music Assistant player, global provider search, library browser, and multi-room grouping.",preview:!1});var vn={en:{"card.name":"MJ Navigation tile","card.description":"Native tile-style navigation and summary card with semantic icon badge and chevron.","editor.title":"Title","editor.subtitle":"Subtitle","editor.icon":"Icon","editor.color":"Accent color","editor.navigation_path":"Navigation path","editor.show_chevron":"Show navigation chevron","live.all_healthy":"All systems healthy","live.all_good":"All clear","live.low_battery_one":"1 low battery","live.low_battery_many":"{count} low batteries","live.low_short":"{count} low","live.updates_one":"1 update","live.updates_many":"{count} updates","live.updates_available":"{count} available","live.unavailable_count":"{count} unavailable","live.backup_ok":"Healthy","live.backup_attention":"Attention needed","weather.clear-night":"Clear night","weather.cloudy":"Cloudy","weather.exceptional":"Exceptional","weather.fog":"Fog","weather.hail":"Hail","weather.lightning":"Lightning","weather.lightning-rainy":"Thunderstorm","weather.partlycloudy":"Partly cloudy","weather.pouring":"Heavy rain","weather.rainy":"Rainy","weather.snowy":"Snowy","weather.snowy-rainy":"Sleet","weather.sunny":"Sunny","weather.windy":"Windy","weather.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Navigationsflise","card.description":"Navigations- og statuskort i native Tile-stil med semantisk ikon-badge og pil.","editor.title":"Titel","editor.subtitle":"Undertitel","editor.icon":"Ikon","editor.color":"Accentfarve","editor.navigation_path":"Navigationssti","editor.show_chevron":"Vis navigationspil","live.all_healthy":"Alt k\xF8rer normalt","live.all_good":"Alt i orden","live.low_battery_one":"1 lavt batteri","live.low_battery_many":"{count} lave batterier","live.low_short":"{count} lave","live.updates_one":"1 opdatering","live.updates_many":"{count} opdateringer","live.updates_available":"{count} tilg\xE6ngelige","live.unavailable_count":"{count} utilg\xE6ngelige","live.backup_ok":"Sund","live.backup_attention":"Kr\xE6ver opm\xE6rksomhed","weather.clear-night":"Klar nat","weather.cloudy":"Overskyet","weather.exceptional":"Us\xE6dvanligt","weather.fog":"T\xE5ge","weather.hail":"Hagl","weather.lightning":"Lyn","weather.lightning-rainy":"Tordenvejr","weather.partlycloudy":"Delvist skyet","weather.pouring":"Skybrud","weather.rainy":"Regn","weather.snowy":"Sne","weather.snowy-rainy":"Slud","weather.sunny":"Solskin","weather.windy":"Bl\xE6sende","weather.windy-variant":"Bl\xE6sende & skyet"}},oi={neutral:{bg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09)",fg:"var(--secondary-text-color)"},primary:{bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",fg:"var(--primary-color, #03a9f4)"},green:{bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",fg:"var(--success-color, #4caf50)"},amber:{bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.2)",fg:"var(--state-light-active-color, #ffc107)"},orange:{bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",fg:"var(--warning-color, #ff9800)"},red:{bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",fg:"var(--error-color, #f44336)"},blue:{bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)",fg:"var(--info-color, #03a9f4)"},purple:{bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.18)",fg:"var(--purple-color, #ab47bc)"},teal:{bg:"rgba(38, 166, 154, 0.18)",fg:"#26a69a"}},gs={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"};function fs(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function Xe(i,e="en",t={}){let n=(vn[e]||vn.en)[i]??vn.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replaceAll(`{${a}}`,String(o));return n}function bs(i,e){let t=[],r=new Set,n=e;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;t.push(a),n=a.parent_device_id||a.via_device_id_parent||null}return t}function ys(i,e){let t=Number(e?.low_battery_threshold??20),r=e?.show_updates!==!1,n=e?.show_unavailable!==!1,a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),c=new Set(e?.excluded_labels||[]),d=0,l=0,h=0,u=null,p=null;for(let[f,b]of Object.entries(i?.states||{})){if(a.has(f))continue;let y=i.entities?.[f];if(y&&(y.hidden===!0||y.hidden_by!=null||y.disabled_by!=null))continue;let v=bs(i,y?.device_id);if(v.some(S=>S.disabled_by!=null||o.has(S.id)))continue;let w=y?.area_id||v.find(S=>S.area_id)?.area_id||null;if(w&&s.has(w)||c.size>0&&[...Array.isArray(y?.labels)?y.labels:[],...v.flatMap(C=>Array.isArray(C.labels)?C.labels:[])].some(C=>c.has(C)))continue;let x=b?.state,_=b?.attributes?.device_class;if(n&&x==="unavailable"&&(h+=1),r&&f.startsWith("update.")&&x==="on"&&(l+=1),f.startsWith("sensor.")&&_==="battery"){let S=Number(x);!Number.isNaN(S)&&S<=t&&(d+=1)}else f.startsWith("binary_sensor.")&&_==="battery"&&x==="on"&&(d+=1);f.startsWith("sensor.")&&f.includes("backup")&&(f.includes("last_successful")&&u===null?u=x:f.includes("manager_state")&&p===null&&(p=x))}let g=p==="error";return{lowBatteryCount:d,pendingUpdatesCount:l,unavailableCount:h,hasBackupError:g,isHealthyBackup:!!(u&&u!=="unknown"&&u!=="unavailable"&&!g),backupLastState:u}}function xi(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function _s(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function zr(i){if(!i)return;if(_s("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){let t=i;window.location.hash!==t&&(window.location.hash=t),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var wn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null}static getConfigForm(){return{schema:[{name:"title",required:!0,selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"icon",selector:{icon:{}}},{name:"color",selector:{select:{mode:"dropdown",options:["neutral","primary","green","amber","orange","red","blue","purple"]}}}]},{name:"navigation_path",selector:{text:{}}},{name:"show_chevron",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Xe(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"Devices",subtitle:"View all devices",icon:"mdi:devices",color:"primary",navigation_path:"system_devices",show_chevron:!0}}setConfig(e){this._config={title:"",subtitle:"",icon:"mdi:chevron-right",color:"neutral",navigation_path:"",show_chevron:!0,show_badge:!1,badge_color:"",badge_count:0,live_metric:"",low_battery_threshold:20,show_updates:!0,show_unavailable:!0,excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._render(!0)}connectedCallback(){this._config?.live_metric&&this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null)}set hass(e){if(this._hass=e,!(!this._config?.live_metric||!this.isConnected)){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}_resolvePresentation(){let e=this._config.subtitle||"",t=this._config.icon||"mdi:chevron-right",r=this._config.color||"neutral",n=!!this._config.show_badge,a=this._config.badge_color||"",o=Math.max(0,Number(this._config.badge_count||0)),s=this._config.live_metric;if(s&&this._hass){let c=fs(this._hass),d=ys(this._hass,this._config);if(s==="system_summary"){let l=[];d.lowBatteryCount>0&&l.push(d.lowBatteryCount===1?Xe("live.low_battery_one",c):Xe("live.low_battery_many",c,{count:d.lowBatteryCount})),d.pendingUpdatesCount>0&&l.push(d.pendingUpdatesCount===1?Xe("live.updates_one",c):Xe("live.updates_many",c,{count:d.pendingUpdatesCount})),d.unavailableCount>0&&l.push(Xe("live.unavailable_count",c,{count:d.unavailableCount}));let h=d.lowBatteryCount+d.pendingUpdatesCount+d.unavailableCount+(d.hasBackupError?1:0);h>0?(e=l.length>0?l.slice(0,2).join(" \xB7 "):Xe("live.backup_attention",c),r=d.lowBatteryCount>0||d.hasBackupError?"red":"orange",n=!0,a=r,o=h):(e=Xe("live.all_healthy",c),r="green",n=!1,a="",o=0)}else if(s==="low_batteries")d.lowBatteryCount>0?(e=Xe("live.low_short",c,{count:d.lowBatteryCount}),t="mdi:battery-alert",r="red",n=!0,a="red",o=d.lowBatteryCount):(e=Xe("live.all_good",c),t="mdi:battery-check-outline",r="green",n=!1,a="",o=0);else if(s==="pending_updates")d.pendingUpdatesCount>0?(e=Xe("live.updates_available",c,{count:d.pendingUpdatesCount}),t="mdi:update",r="blue",n=!0,a="blue",o=d.pendingUpdatesCount):(e=Xe("live.all_good",c),t="mdi:update",r="green",n=!1,a="",o=0);else if(s==="unavailable")d.unavailableCount>0?(e=Xe("live.unavailable_count",c,{count:d.unavailableCount}),t="mdi:cloud-off-outline",r="orange",n=!0,a="orange",o=d.unavailableCount):(e=Xe("live.all_good",c),t="mdi:check-circle-outline",r="green",n=!1,a="",o=0);else if(s==="weather"){let l=(this._config.weather_entity&&this._hass.states?.[this._config.weather_entity]?this._config.weather_entity:Object.keys(this._hass.states||{}).find(u=>u.startsWith("weather.")))||null,h=l?this._hass.states[l]:null;if(h){let u=String(h.state||""),p=Xe(`weather.${u}`,c),g=h.attributes?.temperature,m=h.attributes?.temperature_unit||"\xB0C",f=g!=null&&!Number.isNaN(Number(g))?`${Number(g).toFixed(1)} ${m}`:"";e=[p,f].filter(Boolean).join(" \xB7 "),t=gs[u]||"mdi:weather-partly-cloudy",r=u==="sunny"?"amber":u==="clear-night"?"purple":"blue"}}else if(s==="backup")if(d.isHealthyBackup){if(e=Xe("live.backup_ok",c),d.backupLastState){let l=new Date(d.backupLastState);if(!Number.isNaN(l.getTime())){let h=String(l.getHours()).padStart(2,"0"),u=String(l.getMinutes()).padStart(2,"0");e=`${e} \xB7 ${h}:${u}`}}t="mdi:cloud-check-outline",r="green",n=!1,a="",o=0}else e=Xe("live.backup_attention",c),t="mdi:cloud-alert-outline",r="orange",n=!0,a="red",o=0}return{subtitle:e,icon:t,color:r,showBadge:n,badgeColor:a,badgeCount:o}}getCardSize(){return 1}getGridOptions(){return{columns:6,rows:1,min_columns:6,min_rows:1}}_render(e=!1){if(!this.shadowRoot)return;let{subtitle:t,icon:r,color:n,showBadge:a,badgeColor:o,badgeCount:s}=this._resolvePresentation(),c=[this._config.title,t,r,n,a?1:0,o,s,this._config.navigation_path,this._config.show_chevron!==!1?1:0].join("|");if(!e&&c===this._lastSignature)return;this._lastSignature=c;let d=oi[n]||oi.neutral,l=!!this._config.navigation_path,h=a||s>0,u=oi[o]||oi[n]||oi.orange,p=h?s>0?`<span class="icon-badge count" style="background: ${u.fg};">${s>99?"99+":s}</span>`:`<span class="icon-badge dot" style="background: ${u.fg};"></span>`:"",g=t?`<div class="tile-subtitle">${xi(t)}</div>`:"",m=l&&this._config.show_chevron!==!1?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"";if(this.shadowRoot.innerHTML=`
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
          cursor: ${l?"pointer":"default"};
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
        class="${l?"clickable":""}"
        tabindex="${l?"0":"-1"}"
        role="${l?"button":"region"}"
        aria-label="${xi(this._config.title)}"
      >
        <div class="icon-circle">
          <ha-icon icon="${xi(r)}"></ha-icon>
          ${p}
        </div>
        <div class="tile-body">
          <div class="tile-title">${xi(this._config.title)}</div>
          ${g}
        </div>
        ${m}
      </ha-card>
    `,l){let f=this.shadowRoot.querySelector("ha-card");f?.addEventListener("click",()=>{zr(this._config.navigation_path)}),f?.addEventListener("keydown",b=>{(b.key==="Enter"||b.key===" ")&&(b.preventDefault(),zr(this._config.navigation_path))})}}};customElements.get("mj-nav-tile-card")||customElements.define("mj-nav-tile-card",wn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-nav-tile-card")||window.customCards.push({type:"mj-nav-tile-card",name:"MJ Navigation tile",description:"Native tile-style navigation and summary card with semantic icon badge and chevron.",preview:!0});var xn={en:{"card.name":"MJ Navbar card","card.description":"Responsive docked bottom bar and desktop side rail with live attention badges.","editor.base_path":"Dashboard base path","editor.desktop_position":"Desktop position","editor.desktop_min_width":"Desktop breakpoint (px)","editor.mobile_mode":"Mobile style","editor.mobile_show_labels":"Show labels on mobile","editor.show_media_player":"Show floating Now Playing bar","media.pause":"Pause","media.play":"Play","media.turn_off":"Turn off","media.paused_state":"Paused","media.buffering_state":"Loading...","media.next":"Next track","media.volume":"Volume","media.mute":"Toggle mute","media.switch_player":"Switch active player","media.close_volume":"Close volume controls","media.minimize":"Minimize player","media.expand":"Show Now Playing bar","media.group":"Speaker group","media.group_close":"Close speaker group","media.group_leader":"Main","media.group_error":"Could not update speaker group for {name}.","editor.position_left":"Left rail","editor.position_right":"Right rail","editor.position_bottom":"Bottom bar","editor.mode_docked":"Docked full-width","editor.mode_floating":"Floating pill"},da:{"card.name":"MJ Navigationsbar","card.description":"Responsiv bundbar p\xE5 mobil og sidebj\xE6lke p\xE5 desktop med live statusprik.","editor.base_path":"Dashboard basissti","editor.desktop_position":"Desktop-placering","editor.desktop_min_width":"Desktop-skillepunkt (px)","editor.mobile_mode":"Mobil-stil","editor.mobile_show_labels":"Vis tekst p\xE5 mobil","editor.show_media_player":"Vis sv\xE6vende Afspiller nu-bar","media.pause":"Pause","media.play":"Afspil","media.turn_off":"Sluk","media.paused_state":"Sat p\xE5 pause","media.buffering_state":"Indl\xE6ser...","media.next":"N\xE6ste nummer","media.volume":"Lydstyrke","media.mute":"Sl\xE5 lyd til eller fra","media.switch_player":"Skift aktiv afspiller","media.close_volume":"Luk lydstyrkekontrol","media.minimize":"Minim\xE9r afspiller","media.expand":"Vis Afspiller nu-bar","media.group":"H\xF8jttalergruppe","media.group_close":"Luk h\xF8jttalergruppe","media.group_leader":"Hoved","media.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","editor.position_left":"Venstre sidebj\xE6lke","editor.position_right":"H\xF8jre sidebj\xE6lke","editor.position_bottom":"Bundbar","editor.mode_docked":"Fuld bredde i bund","editor.mode_floating":"Sv\xE6vende pille"}},vs=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--mdc-theme-surface","--rgb-card-background-color","--primary-color","--rgb-primary-color","--primary-text-color","--secondary-text-color","--divider-color","--ha-card-border-color","--warning-color","--error-color","--app-header-background-color"];function ws(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ke(i,e="en",t={}){let n=(xn[e]||xn.en)[i]??xn.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return n}function pe(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ge(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function $n(){try{return document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")||null}catch{return null}}function xs(i){try{let e=i?.getRootNode?.(),t=0;for(;e&&t<12;){let r=e.host;if(!r)break;if(r.tagName==="HUI-SECTIONS-VIEW")return r.shadowRoot?.querySelector(".wrapper, .container")||r;e=r.getRootNode?.(),t+=1}}catch{}return null}function ks(){try{window.scrollTo({top:0,behavior:"smooth"});let t=$n()?.shadowRoot?.querySelector("hui-root")?.shadowRoot?.querySelector("#view");t&&typeof t.scrollTo=="function"&&t.scrollTo({top:0,behavior:"smooth"})}catch{}}function Tn(i,e){let t=[],r=new Set,n=e||null,a=0;for(;n&&!r.has(n)&&a<6;){r.add(n);let o=i?.[n];if(!o)break;t.push(o),n=o.parent_device_id||null,a+=1}return t}function Ss(i,e){if(!i?.states)return!1;let t=Number(e.low_battery_threshold??20),r=e.show_updates!==!1,n=e.show_unavailable!==!1,a=new Set(e.excluded_entities||[]),o=new Set(e.excluded_labels||[]),s=i.entities||{},c=i.devices||{};for(let[d,l]of Object.entries(i.states)){if(a.has(d))continue;let h=s[d];if(h&&(h.hidden===!0||h.hidden_by!=null||h.disabled_by!=null))continue;let u=Tn(c,h?.device_id);if(u.some(m=>m.disabled_by!=null)||o.size>0&&[...Array.isArray(h?.labels)?h.labels:[],...u.flatMap(f=>Array.isArray(f.labels)?f.labels:[])].some(f=>o.has(f)))continue;let p=l?.state,g=l?.attributes?.device_class;if(r&&d.startsWith("update.")&&p==="on")return!0;if(d.startsWith("sensor.")&&g==="battery"){let m=Number(p);if(!Number.isNaN(m)&&m<=t)return!0}if(d.startsWith("binary_sensor.")&&g==="battery"&&p==="on"||n&&p==="unavailable"||d.startsWith("sensor.")&&d.includes("backup")&&d.includes("manager_state")&&p==="error")return!0}return!1}var $s=1,Vr=4,Ur=8,Es=32,Ts=256,Cs=4096,As=16384,Wr=524288,kn=3*60*1e3,Si=new Set,St=new Map,si=new Map,Sn=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,Ms=/\b(tv|e?arc|optical|hdmi|line[- ]?in)\b/i;function Ls(i){if(!i||i.isTv)return!1;let e=String(i.source||"").trim(),t=String(i.mediaTitle||"").trim(),r=String(i.appName||"").trim();return!!(e&&Sn.test(e)||t&&Sn.test(t)||r&&Sn.test(r)||!i.mediaArtist&&!(i.mediaDuration>0)&&(!t||Ms.test(`${e} ${t}`)))}function Is(i,e={}){if(!i)return;let t=Number(e.min??0),r=Number(e.max??100),n=!!e.disabled,a="idle",o=null,s=0,c=0,d=u=>{let p=i.getBoundingClientRect(),g=p.width>0?Math.max(0,Math.min(1,(u-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+g*(r-t))},l=u=>{let p=Math.max(t,Math.min(r,Number(u))),g=r>t?(p-t)/(r-t):0,m=g*100;return i.style.setProperty("--slider-pct",`${m.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",u=>{if(!(n||u.button>0))if(u.stopPropagation(),o=u.pointerId,s=u.clientX,c=u.clientY,u.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(u.pointerId)}catch{}e.onDragStart?.();let p=l(d(u.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",u=>{if(u.pointerId!==o||a==="idle"||a==="cancelled")return;let p=u.clientX-s,g=u.clientY-c;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(u.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){u.stopPropagation();let m=l(d(u.clientX));e.onInput?.(m)}});let h=(u,p)=>{if(u.pointerId!==o)return;let g=a;if(a="idle",o=null,i.classList.remove("dragging"),g==="dragging"){if(!p){let m=l(d(u.clientX));e.onCommit?.(m)}e.onDragEnd?.()}else if(g==="pending"&&!p){let m=l(d(u.clientX));e.onInput?.(m),e.onCommit?.(m)}};i.addEventListener("pointerup",u=>h(u,!1)),i.addEventListener("pointercancel",u=>h(u,!0)),i.addEventListener("click",u=>u.stopPropagation()),i.addEventListener("keydown",u=>{if(n)return;let p=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((r-t)/20));if(u.key==="ArrowRight"||u.key==="ArrowUp"){u.preventDefault();let m=l(p+g);e.onInput?.(m),e.onCommit?.(m)}else if(u.key==="ArrowLeft"||u.key==="ArrowDown"){u.preventDefault();let m=l(p-g);e.onInput?.(m),e.onCommit?.(m)}})}function Ns(i,e){if(e)try{(i?.isConnected?i:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}catch{}}function Gr(i,e){let t=i?.entities||{},r=i?.devices||{},n=i?.states||{},a=new Set(e?.excluded_entities||[]),o=new Set(e?.excluded_devices||[]),s=new Set(e?.excluded_areas||[]),c=new Set(e?.excluded_labels||[]),d=String(e?.vehicle_label||"vehicle").trim().toLowerCase(),l=new Set(e?.vehicle_device_ids||[]),h=new Set((e?.vehicle_device_names||[]).map(g=>String(g).trim().toLowerCase()).filter(Boolean)),u=e?.media_require_area===!0,p=new Set;for(let[g,m]of Object.entries(n)){if(!g.startsWith("device_tracker."))continue;let f=m?.attributes||{};if(!(f.source_type==="gps"||typeof f.latitude=="number"&&typeof f.longitude=="number"))continue;let y=t[g]?.device_id;y&&p.add(y)}return{entities:t,devices:r,excludedEntities:a,excludedDevices:o,excludedAreas:s,excludedLabels:c,vehicleLabel:d,vehicleDeviceIds:l,vehicleDeviceNames:h,gpsDeviceIds:p,requireArea:u}}function Kr(i,e){let{entities:t,devices:r,excludedEntities:n,excludedDevices:a,excludedAreas:o,excludedLabels:s,vehicleLabel:c,vehicleDeviceIds:d,vehicleDeviceNames:l,gpsDeviceIds:h,requireArea:u}=e;if(n.has(i))return!0;let p=t[i];if(p&&(p.hidden===!0||p.hidden_by!=null||p.disabled_by!=null))return!0;let g=p?.device_id||"",m=Tn(r,g);if(m.some(v=>v.disabled_by!=null)||g&&(a.has(g)||d.has(g)||m.some(v=>a.has(v.id)||d.has(v.id)))||m.length>0&&l.size>0&&m.some(w=>{let x=String(w.name||"").trim().toLowerCase(),_=String(w.name_by_user||"").trim().toLowerCase();return x&&l.has(x)||_&&l.has(_)}))return!0;let f=m.find(v=>v.area_id)?.area_id||"",b=p?.area_id||f;if(b&&o.has(b)||u&&!b||g&&(h.has(g)||m.some(v=>h.has(v.id)))&&!b)return!0;let y=[...Array.isArray(p?.labels)?p.labels:[],...m.flatMap(v=>Array.isArray(v.labels)?v.labels:[])];for(let v of y){if(s.has(v))return!0;let w=String(v||"").trim().toLowerCase();if(c&&(w===c||w.includes("vehicle")))return!0}return!1}function Ps(i,e,t){if(!i?.states||!t)return[];let r=Gr(i,e),n=r.entities,a=[];for(let[o,s]of Object.entries(i.states)){if(!o.startsWith("media_player.")||s?.state==="unavailable"||Kr(o,r)||n[o]?.platform!==t)continue;let d=s.attributes||{},l=Number(d.supported_features||0);if(!(l&Wr))continue;let h=typeof d.volume_level=="number"?d.volume_level:null;a.push({entityId:o,friendlyName:d.friendly_name||o,supportsVolume:(l&Vr)!==0,supportsMute:(l&Ur)!==0,volumePercent:h!==null?Math.round(Math.max(0,Math.min(1,h))*100):50,isMuted:d.is_volume_muted===!0,state:s.state})}return a.sort((o,s)=>o.friendlyName.localeCompare(s.friendlyName))}function qr(i){if(!i||!(i.mediaDuration>0))return null;let e=i.isPlaying!==!1&&i.mediaPositionUpdatedAt?Math.max(0,(Date.now()-i.mediaPositionUpdatedAt)/1e3):0,t=Math.min(i.mediaDuration,Math.max(0,i.mediaPosition+e));return Math.max(0,Math.min(100,t/i.mediaDuration*100))}function Rs(i,e){if(!i?.states||e.show_media_player===!1)return[];let t=Gr(i,e),r=t.entities,n=t.devices,a=[],o=new Map,s=Date.now();for(let[m,f]of Object.entries(i.states)){if(!m.startsWith("media_player.")||Kr(m,t))continue;let b=f?.attributes||{},y=r[m],v=Tn(n,y?.device_id),w=y?.area_id||v.find(Ae=>Ae.area_id)?.area_id||"",x=f?.state;b.device_class==="tv"&&w&&(o.has(w)||o.set(w,[]),o.get(w).push(String(x||"")));let _=b.device_class==="tv",S=x==="playing",C=x==="buffering",E=x==="paused",A=x==="idle",R=_&&x==="on";if(!S&&!C&&!E&&!A&&!R){si.delete(m),(x==="off"||x==="standby")&&St.delete(m);continue}let M=si.get(m)||null,$=b.media_title||b.app_name||_&&b.source||""||((E||A)&&M?M.mediaTitle:""),O=_?Ft(i,m,$):null,B=O?.name||$,Y=E,J=0;if(E||A){if(A&&!M&&!St.has(m)||!B&&!M)continue;let Ae=f.last_changed?Date.parse(f.last_changed):0,ot=Number.isFinite(Ae)&&Ae>0?Ae:0,Se=St.get(m)||0;if(!Se){if(M)Se=ot>=M.lastActiveAt-1e4?Math.min(s,ot):s;else{let xe=Number(b.media_duration||0),Be=Number(b.media_position||0),_e=b.media_position_updated_at?Date.parse(b.media_position_updated_at):0;if(xe>0&&Number.isFinite(_e)&&_e>0){let dt=_e+Math.max(0,xe-Math.max(0,Be))*1e3+3e4;if(s-dt>kn){St.set(m,dt),si.delete(m);continue}}Se=ot>0?Math.min(s,ot):0}Se>0&&St.set(m,Se)}if(!Se||s-Se>kn){si.delete(m),Se>0&&St.set(m,Se);continue}Y=!0,J=Se+kn}else(S||C||R)&&St.delete(m);let F=y?.platform||"",ie=b.friendly_name||m,re=b.app_name||"",U=b.media_artist||b.media_series_title||(Y&&M?M.mediaArtist:""),Z=b.entity_picture_local||b.entity_picture||_&&O?.pictureUrl||""||(Y&&M?M.pictureUrl:""),he=String(Z||"").trim(),H=he&&he.toLowerCase()!=="none"&&!Si.has(he)?he:"";(S||C)&&si.set(m,{mediaTitle:B,mediaArtist:U,pictureUrl:H,source:b.source||"",lastActiveAt:s});let T=_&&(/\bhdmi\b/i.test(String(B))||/\bhdmi\b/i.test(String(b.source||""))),q=Number(b.supported_features||0),te=Number(b.media_duration||0),ue=Number(b.media_position||0),j=b.media_position_updated_at?Date.parse(b.media_position_updated_at):0,N=typeof b.volume_level=="number"?b.volume_level:null,ne=N!==null?Math.round(Math.max(0,Math.min(1,N))*100):50,fe=b.is_volume_muted===!0,G=(q&$s)!==0,V=(q&As)!==0,Q=(q&Cs)!==0,L=(q&Ts)!==0,I=(q&Wr)!==0,W=Array.isArray(b.group_members)?b.group_members.filter(Ae=>typeof Ae=="string"):[],se=R&&L,me=se?"turn_off":G?"media_pause":Q?"media_stop":"media_play_pause",Pe=V?"media_play":"media_play_pause",Oe=se?"mdi:power":!G&&Q?"mdi:stop":"mdi:pause",Ue=(S?6:C?5:R?2:0)+(_?0:4)+(U?3:0)+(te>0?2:0)+(H?2:0)+(B&&!T?2:0)-(T?3:0);a.push({entityId:m,areaId:w,platform:F,isTv:_,isTvOn:R,usePowerPrimary:se,appName:re,playerState:x,isPlaying:S,isPaused:Y,pausedExpiresAt:J,isBuffering:C,friendlyName:ie,mediaTitle:B,mediaArtist:U,source:b.source||"",pictureUrl:H,icon:b.icon||O?.icon||(_?"mdi:television-play":"mdi:music-note"),supportsNext:!R&&!T&&(q&Es)!==0,supportsVolume:(q&Vr)!==0,supportsMute:(q&Ur)!==0,supportsGrouping:I,groupMembers:W,volumePercent:ne,isMuted:fe,pauseService:me,playService:Pe,pauseIcon:Oe,mediaDuration:Number.isFinite(te)&&te>0?te:0,mediaPosition:Number.isFinite(ue)&&ue>=0?ue:0,mediaPositionUpdatedAt:Number.isFinite(j)?j:0,score:Ue})}let c=new Map(a.map(m=>[m.entityId,m])),d=new Set;for(let m of a)if(m.groupMembers.length>1){let f=m.groupMembers[0];if(f&&c.has(f))for(let b of m.groupMembers)b!==f&&d.add(b)}let l=new Map;for(let m of a)m.isTv&&m.areaId&&!d.has(m.entityId)&&(l.has(m.areaId)||l.set(m.areaId,m));let h=new Set(["on","playing","paused","buffering"]),u=new Map;for(let m of a){if(d.has(m.entityId)||m.isTv||!m.areaId||!Ls(m))continue;let f=l.get(m.areaId);if(f){d.add(m.entityId),u.has(f.entityId)||u.set(f.entityId,m);continue}let b=o.get(m.areaId);Array.isArray(b)&&b.length>0&&!b.some(y=>h.has(y))&&d.add(m.entityId)}let p=new Map,g=[];for(let m of a){if(d.has(m.entityId))continue;let f=u.get(m.entityId)||null,b=!m.supportsGrouping&&f?.supportsGrouping?f:m,y=f?.supportsVolume?f:m,v=b.groupMembers||[],w=Math.max(1,v.length),x=w>1?`${m.friendlyName} +${w-1}`:m.friendlyName,_=[];b.supportsGrouping&&b.platform&&(p.has(b.platform)||p.set(b.platform,Ps(i,e,b.platform)),_=p.get(b.platform)||[]),g.push({...m,volumeEntityId:y.entityId,supportsVolume:y.supportsVolume,supportsMute:y.supportsMute,volumePercent:y.volumePercent,isMuted:y.isMuted,supportsGrouping:b.supportsGrouping,groupMembers:v,title:m.mediaTitle||x,subtitle:m.mediaTitle?[m.mediaArtist,x].filter(Boolean).join(" \xB7 "):m.source||(w>1?x:""),groupedMembersCount:w,groupLeaderId:v.length>0?v[0]:b.entityId,groupPeers:_,canGroup:b.supportsGrouping&&_.length>1})}return g.sort((m,f)=>f.score-m.score||m.friendlyName.localeCompare(f.friendlyName))}function Ds(i,e,t){let r=String(e||"").replace(/\/+$/,"")||"/",n=String(i.url||"").replace(/\/+$/,"");if(n&&r===n||i.match_root&&t&&r===t.replace(/\/+$/,""))return!0;if(Array.isArray(i.match_prefixes)){for(let a of i.match_prefixes)if(a&&r.includes(a))return!0}return!1}var ki={portalEl:null,shadowRoot:null,activeHosts:new Set,currentHost:null,resizeObserver:null,themeMutationObserver:null,colorSchemeMediaQuery:null,observedPanel:null,listenersInstalled:!1,lastRenderSignature:"",lastThemeKey:"",panelRect:{left:0,width:window.innerWidth},selectedMediaEntityId:null,mediaMinimized:!1,volumeOpen:!1,groupOpen:!1,isDraggingVolume:!1,isSwipingMedia:!1,pendingDeferredRender:!1,activeSwipeCleanup:null,pendingGroupPeers:new Map,lastSwipeDirection:null,lastMediaTransition:null,hadActiveMedia:!1,wasOnMediaRoute:!1,wasMediaPillVisible:!1,wasGroupDrawerOpen:!1,swipeAnimTimer:null,exitAnimTimer:null,drawerExitTimer:null,pausedExpiryTimer:null,pausedExpiryTargetAt:0,unmountHideTimer:null,volumeAutoCloseTimer:null,volumeCommitTimer:null,mediaHoldTimer:null,progressInterval:null,activeProgressMeta:null,clearMediaTimers(){if(this.swipeAnimTimer!==null&&(window.clearTimeout(this.swipeAnimTimer),this.swipeAnimTimer=null),this.exitAnimTimer!==null&&(window.clearTimeout(this.exitAnimTimer),this.exitAnimTimer=null),this.drawerExitTimer!==null&&(window.clearTimeout(this.drawerExitTimer),this.drawerExitTimer=null),this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0,this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),typeof this.activeSwipeCleanup=="function"){let i=this.activeSwipeCleanup;this.activeSwipeCleanup=null,i()}this.isSwipingMedia=!1,this.pendingDeferredRender=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null),this.activeProgressMeta=null},scheduleVolumeAutoClose(){this.volumeAutoCloseTimer!==null&&window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=window.setTimeout(()=>{this.volumeAutoCloseTimer=null,this.volumeOpen&&!this.isDraggingVolume&&(this.volumeOpen=!1,this.render(!0))},6e3)},syncPausedExpiryTimer(i){let e=0;if(Array.isArray(i))for(let r of i)r.isPaused&&r.pausedExpiresAt>0&&(e===0||r.pausedExpiresAt<e)&&(e=r.pausedExpiresAt);if(e===0){this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=0;return}if(this.pausedExpiryTimer!==null&&this.pausedExpiryTargetAt===e)return;this.pausedExpiryTimer!==null&&(window.clearTimeout(this.pausedExpiryTimer),this.pausedExpiryTimer=null),this.pausedExpiryTargetAt=e;let t=Math.max(250,e-Date.now()+150);this.pausedExpiryTimer=window.setTimeout(()=>{this.pausedExpiryTimer=null,this.pausedExpiryTargetAt=0,this.render(!0)},t)},syncProgressTicker(i){if(i&&i.isPlaying&&i.mediaDuration>0&&!this.volumeOpen&&!this.mediaMinimized){this.activeProgressMeta={mediaDuration:i.mediaDuration,mediaPosition:i.mediaPosition,mediaPositionUpdatedAt:i.mediaPositionUpdatedAt},this.progressInterval===null&&(this.progressInterval=window.setInterval(()=>{if(!this.activeProgressMeta||!this.shadowRoot)return;let e=this.shadowRoot.getElementById("media-progress-fill");if(!e)return;let t=qr(this.activeProgressMeta);t!==null&&(e.style.width=`${t.toFixed(1)}%`)},2e3));return}this.activeProgressMeta=null,this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null)},dismissGroupDrawerInPlace(){if(!this.groupOpen)return;this.groupOpen=!1,this.wasGroupDrawerOpen=!1;let i=this.shadowRoot?.getElementById("media-group-drawer");i&&(i.removeAttribute("id"),i.classList.remove("drawer-pop-in"),i.classList.add("drawer-pop-out"),this.drawerExitTimer!==null&&window.clearTimeout(this.drawerExitTimer),this.drawerExitTimer=window.setTimeout(()=>{this.drawerExitTimer=null,i.remove()},195));let e=this.shadowRoot?.getElementById("media-group-btn");e&&!e.querySelector(".btn-mini-badge")&&e.classList.remove("media-btn-active"),this.lastRenderSignature=""},ensurePortal(){if(this.portalEl||(this.portalEl=document.createElement("div"),this.portalEl.id="mj-navbar-portal",this.portalEl.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:5;",this.shadowRoot=this.portalEl.attachShadow({mode:"open"}),document.body.appendChild(this.portalEl)),!this.listenersInstalled){this.listenersInstalled=!0;let i=()=>{this.measurePanelBounds(),this.render(!0)},e=()=>{window.requestAnimationFrame(()=>{this.lastThemeKey="",this.currentHost&&(this.syncThemeVars(this.currentHost),this.render(!0))})},t=a=>{a.key==="Escape"&&(this.groupOpen?(this.groupOpen=!1,this.render(!0)):this.volumeOpen&&(this.volumeOpen=!1,this.isDraggingVolume=!1,this.render(!0)))},r=a=>{if(!this.groupOpen||this.isDraggingVolume)return;let o=typeof a.composedPath=="function"?a.composedPath():[],s=this.shadowRoot?.getElementById("media-group-drawer"),c=this.shadowRoot?.getElementById("media-pill");s&&o.includes(s)||c&&o.includes(c)||this.dismissGroupDrawerInPlace()},n=()=>{!document.hidden&&this.currentHost&&this.render(!0)};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("resize",i),window.addEventListener("keydown",t),window.addEventListener("focus",n),document.addEventListener("visibilitychange",n),window.addEventListener("pointerdown",r,{capture:!0,passive:!0}),typeof window.matchMedia=="function"&&(this.colorSchemeMediaQuery=window.matchMedia("(prefers-color-scheme: dark)"),this.colorSchemeMediaQuery?.addEventListener?.("change",e)),typeof MutationObserver=="function"&&document.documentElement&&(this.themeMutationObserver=new MutationObserver(e),this.themeMutationObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]}))}this.observePanel()},observePanel(){let i=$n();i&&i!==this.observedPanel&&(this.resizeObserver&&this.resizeObserver.disconnect(),this.observedPanel=i,typeof ResizeObserver=="function"&&(this.resizeObserver=new ResizeObserver(()=>{this.measurePanelBounds(),this.render(!0)}),this.resizeObserver.observe(i))),this.measurePanelBounds()},measurePanelBounds(){let i=$n();if(i){let e=i.getBoundingClientRect();if(e.width>0){this.panelRect={left:Math.max(0,Math.round(e.left)),width:Math.round(e.width)};return}}this.panelRect={left:0,width:window.innerWidth}},registerHost(i){this.unmountHideTimer!==null&&(window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=null),this.activeHosts.add(i),this.currentHost=i,this.ensurePortal(),this.syncThemeVars(i),this.render(!0)},unregisterHost(i){if(this.activeHosts.delete(i),this.currentHost===i){let e=Array.from(this.activeHosts);this.currentHost=e[e.length-1]||null}this.activeHosts.size===0&&this.portalEl?(this.unmountHideTimer!==null&&window.clearTimeout(this.unmountHideTimer),this.unmountHideTimer=window.setTimeout(()=>{this.unmountHideTimer=null,this.activeHosts.size===0&&this.portalEl&&(this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.isDraggingVolume=!1,this.hadActiveMedia=!1,this.wasOnMediaRoute=!1,this.wasMediaPillVisible=!1,this.wasGroupDrawerOpen=!1,this.clearMediaTimers())},140)):this.render(!0)},syncThemeVars(i){if(this.portalEl)try{let e=i?window.getComputedStyle(i):null,t=document.querySelector("home-assistant"),r=t?window.getComputedStyle(t):null,n=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let a of vs){let o=e?.getPropertyValue(a)?.trim()||r?.getPropertyValue(a)?.trim()||n?.getPropertyValue(a)?.trim()||"";o?this.portalEl.style.setProperty(a,o):this.portalEl.style.removeProperty(a)}}catch{}},render(i=!1){if(!this.portalEl||!this.shadowRoot||!this.currentHost)return;if((this.isDraggingVolume||this.isSwipingMedia)&&!i){this.pendingDeferredRender=!0;return}if(i&&typeof this.activeSwipeCleanup=="function"){let j=this.activeSwipeCleanup;this.activeSwipeCleanup=null,j(),this.isSwipingMedia=!1}this.pendingDeferredRender=!1;let e=this.currentHost,t=e._config||{},r=e._hass||null,n=Array.isArray(t.routes)?t.routes:[],a=String(t.base_path||"").replace(/\/+$/,""),o=window.location.pathname||"/";if(!(!a||o===a||o.startsWith(`${a}/`))||n.length===0){this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.clearMediaTimers();return}this.portalEl.style.display="block";let c=Number(t.desktop_min_width??1024),d=window.innerWidth>=c,l=t.desktop_position||"left",h=t.mobile_mode||"docked",u=d?t.desktop_show_labels!==!1:t.mobile_show_labels!==!1,p=ws(t,r),g=!!window.matchMedia?.("(prefers-color-scheme: dark)")?.matches,m=`${r?.themes?.theme||""}|${r?.themes?.darkMode?1:0}|${g?1:0}`;m!==this.lastThemeKey&&(this.lastThemeKey=m,this.syncThemeVars(e));let f=n.map((j,N)=>{let ne=Ds(j,o,a),fe=j.badge_kind==="system_attention"?Ss(r,j):!!j.badge_show;return{index:N,url:j.url||"",label:j.label||"",icon:ne&&j.icon_selected?j.icon_selected:j.icon||"mdi:circle",selected:ne,hasBadge:fe,badgeColor:j.badge_color||"var(--warning-color, #ff9800)"}}),b=o.replace(/\/+$/,"").endsWith("/media"),y=Rs(r,t),v=y.length>0,w=b?[]:y,x=0;if(this.selectedMediaEntityId&&w.length>0){let j=w.findIndex(N=>N.entityId===this.selectedMediaEntityId);j>=0?x=j:this.selectedMediaEntityId=null}let _=w[x]||null;if(!_)this.volumeOpen=!1,this.groupOpen=!1,this.mediaMinimized=!1,this.pendingGroupPeers.clear();else if(_.supportsVolume||(this.volumeOpen=!1),_.canGroup||(this.groupOpen=!1),this.pendingGroupPeers.size>0){let j=Date.now(),N=new Set(_.groupMembers.length>0?_.groupMembers:[_.groupLeaderId||_.entityId]);for(let[ne,fe]of Array.from(this.pendingGroupPeers.entries()))(N.has(ne)===fe.targetInGroup||j-fe.startedAt>8e3)&&this.pendingGroupPeers.delete(ne)}let S=_?qr(_):null,C=S!==null?Math.round(S):-1,E=this.groupOpen&&_?.groupPeers?_.groupPeers.map(j=>`${j.entityId}:${j.volumePercent}:${j.isMuted?1:0}`).join(","):"",A=Array.from(this.pendingGroupPeers.keys()).sort().join(","),R=_?[_.entityId,_.playerState,_.title,_.subtitle,_.pictureUrl,_.volumePercent,_.isMuted?1:0,_.supportsNext?1:0,_.supportsVolume?1:0,_.canGroup?1:0,_.groupMembers.join(","),x,w.length,this.mediaMinimized?1:0,this.volumeOpen?1:0,this.groupOpen?1:0,E,A,C].join("|"):"",M=[p,m,o,d?"D":"M",l,h,u?1:0,this.panelRect.left,this.panelRect.width,R,f.map(j=>`${j.url}:${j.selected?1:0}:${j.hasBadge?1:0}:${j.label}`).join("|")].join("#");if(!i&&M===this.lastRenderSignature){this.hadActiveMedia=v,this.wasOnMediaRoute=b,this.syncPausedExpiryTimer(y),this.syncProgressTicker(_);return}this.lastRenderSignature=M;let $=!!_&&!this.mediaMinimized;for(let j of this.activeHosts)j._applyLayoutClearance(d,l,h,$);let O=d?l==="bottom"?"desktop-bottom":l==="right"?"desktop-rail rail-right":"desktop-rail rail-left":h==="floating"?"mobile-floating":"mobile-docked",B="";d&&l==="left"?B=`left: ${this.panelRect.left+12}px;`:d&&l==="right"?B="right: 12px;":d&&l==="bottom"?B=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%);`:!d&&h==="docked"?B=`left: ${this.panelRect.left}px; width: ${this.panelRect.width}px;`:!d&&h==="floating"&&(B=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%); max-width: ${Math.max(260,this.panelRect.width-24)}px;`);let Y="",J="",F="";if(_)if(d)l==="right"?(Y=`left: ${this.panelRect.left+20}px; bottom: 20px; width: 388px;`,J=`left: ${this.panelRect.left+20}px; bottom: 106px; width: 388px;`,F=`left: ${this.panelRect.left+20}px; bottom: 20px;`):(Y="right: 20px; bottom: 20px; width: 388px;",J="right: 20px; bottom: 106px; width: 388px;",F="right: 20px; bottom: 20px;");else if(this.panelRect.width>=600){let j=Math.min(388,Math.max(320,this.panelRect.width-32));Y=`right: 16px; width: ${j}px;`,J=`right: 16px; width: ${j}px;`,F="right: 16px;"}else{let j=Math.max(240,this.panelRect.width-24);Y=`left: ${this.panelRect.left+12}px; width: ${j}px;`,J=`left: ${this.panelRect.left+12}px; width: ${j}px;`,F="right: 14px;"}let ie=this.hadActiveMedia,re=this.wasOnMediaRoute,U=this.wasMediaPillVisible,Z=this.wasGroupDrawerOpen,he=U&&!_&&!this.mediaMinimized&&(ie&&!v||!re&&b),H=!ie&&v||re&&!b&&v,T=!!(_&&!this.mediaMinimized&&this.groupOpen&&_.canGroup),q="";if(he){let j=this.shadowRoot.getElementById("media-pill");if(j){let N=j.cloneNode(!0);N.removeAttribute("id"),N.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"),N.classList.add("pill-exit-out"),N.setAttribute("aria-hidden","true"),q=N.outerHTML}}let te="";if(Z&&!T){let j=this.shadowRoot.getElementById("media-group-drawer");if(j){let N=j.cloneNode(!0);N.removeAttribute("id"),N.classList.remove("drawer-pop-in"),N.classList.add("drawer-pop-out"),N.setAttribute("aria-hidden","true"),te=N.outerHTML}}this.exitAnimTimer!==null&&(window.clearTimeout(this.exitAnimTimer),this.exitAnimTimer=null),this.drawerExitTimer!==null&&(window.clearTimeout(this.drawerExitTimer),this.drawerExitTimer=null);let ue=`${te}${q}`;if(_){let j=_.isMuted?"mdi:volume-off":_.volumePercent>50?"mdi:volume-high":"mdi:volume-medium",N=d?"media-desktop":h==="floating"?"media-mobile-floating":"media-mobile-docked";if(this.mediaMinimized){let ne=this.lastMediaTransition==="minimize"?"fab-pop-in":"";this.lastMediaTransition=null,ue=`
          <button
            type="button"
            class="media-fab ${N} ${ne}"
            style="${F}"
            id="media-fab"
            aria-label="${pe(Ke("media.expand",p))}"
            title="${pe(_.title)}"
          >
            <ha-icon icon="mdi:speaker-play"></ha-icon>
            ${w.length>1?`<span class="media-fab-badge">${w.length}</span>`:'<span class="media-fab-dot"></span>'}
          </button>
        `}else{let ne=new Set(_.groupMembers.length>0?_.groupMembers:[_.entityId]),fe=!Z&&this.groupOpen?"drawer-pop-in":"",G=this.groupOpen&&_.canGroup?`
              <div
                class="media-group-drawer ${N} ${fe}"
                style="${J}"
                id="media-group-drawer"
              >
                <div class="group-drawer-header">
                  <div class="group-drawer-title">
                    <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                    <span>${pe(Ke("media.group",p))}</span>
                    <span class="group-count-pill">${ne.size}/${_.groupPeers.length}</span>
                  </div>
                  <button
                    type="button"
                    class="media-btn media-btn-sm"
                    id="media-group-close-btn"
                    aria-label="${pe(Ke("media.group_close",p))}"
                  >
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
                <div class="group-peer-list">
                  ${_.groupPeers.map(V=>{let Q=V.entityId===_.groupLeaderId,L=Q||ne.has(V.entityId),I=this.pendingGroupPeers.has(V.entityId);return`
                        <div class="group-peer-row ${L?"is-member":""} ${I?"is-pending":""}">
                          <button
                            type="button"
                            class="group-peer-toggle"
                            data-peer-id="${pe(V.entityId)}"
                            data-peer-name="${pe(V.friendlyName)}"
                            data-member="${L?"1":"0"}"
                            data-leader="${Q?"1":"0"}"
                            ${Q||I?"disabled":""}
                          >
                            <span class="group-check ${L&&!I?"checked":""}">
                              ${I?'<span class="mj-spin-sm"></span>':`<ha-icon icon="${L?"mdi:check":"mdi:plus"}"></ha-icon>`}
                            </span>
                            <span class="group-peer-name">${pe(V.friendlyName)}</span>
                            ${Q?`<span class="group-leader-tag">${pe(Ke("media.group_leader",p))}</span>`:""}
                          </button>
                          ${L&&V.supportsVolume?`
                                <div class="group-peer-vol">
                                  <div
                                    class="mj-slider-track group-vol-slider"
                                    role="slider"
                                    tabindex="0"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    aria-valuenow="${V.volumePercent}"
                                    aria-label="${pe(V.friendlyName)}"
                                    data-peer-vol-id="${pe(V.entityId)}"
                                    data-value="${V.volumePercent}"
                                    style="--slider-pct:${V.volumePercent}%;--slider-ratio:${(V.volumePercent/100).toFixed(4)};"
                                  >
                                    <div class="mj-slider-rail">
                                      <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                                    </div>
                                  </div>
                                  <span class="group-vol-pct">${V.volumePercent}%</span>
                                </div>
                              `:""}
                        </div>
                      `}).join("")}
                </div>
              </div>
            `:"";if(this.volumeOpen)ue=`
            ${te}
            ${G}
            <div
              class="media-pill media-volume-open ${N}"
              style="${Y} --vol-pct:${_.volumePercent}%;"
              id="media-pill"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${_.volumePercent}"
              aria-label="${pe(Ke("media.volume",p))}"
              data-value="${_.volumePercent}"
            >
              <div class="volume-wash-fill" id="media-volume-wash" aria-hidden="true"></div>
              <div class="volume-hairline" aria-hidden="true">
                <div class="volume-hairline-fill" id="media-volume-hairline"></div>
              </div>
              ${_.supportsMute?`
                    <button
                      type="button"
                      class="media-btn volume-pill-control ${_.isMuted?"media-btn-muted":""}"
                      id="media-mute-btn"
                      aria-label="${pe(Ke("media.mute",p))}"
                    >
                      <ha-icon icon="${j}"></ha-icon>
                    </button>
                  `:`
                    <span class="media-icon media-icon-compact volume-pill-control">
                      <ha-icon icon="${j}"></ha-icon>
                    </span>
                  `}
              <div class="volume-wash-meta">
                <span class="volume-device">${pe(_.friendlyName)}</span>
                <span class="volume-pct-pill" id="media-volume-value">${_.volumePercent}%</span>
              </div>
              <button
                type="button"
                class="media-btn volume-pill-control"
                id="media-volume-close-btn"
                aria-label="${pe(Ke("media.close_volume",p))}"
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          `;else{let V=_.isBuffering?[Ke("media.buffering_state",p),_.friendlyName].filter(Boolean).join(" \xB7 "):_.isPaused?[Ke("media.paused_state",p),_.subtitle||_.friendlyName].filter(Boolean).join(" \xB7 "):_.subtitle,Q=_.usePowerPrimary?Ke("media.turn_off",p):_.isPaused?Ke("media.play",p):Ke("media.pause",p),L=_.isBuffering?'<span class="mj-spin"></span>':`<ha-icon icon="${pe(_.isPaused?"mdi:play":_.pauseIcon)}"></ha-icon>`,I=this.lastSwipeDirection==="left"?"slide-in-right":this.lastSwipeDirection==="right"?"slide-in-left":this.lastMediaTransition==="expand"?"pill-expand-in":H?"pill-appear-in":"";this.lastSwipeDirection=null,this.lastMediaTransition=null;let W=w.length>1?w[(x-1+w.length)%w.length]:null,se=w.length>1?w[(x+1)%w.length]:null,me=`
            <div class="media-swipe-hint ${N}" style="${Y}" id="media-swipe-hint" aria-hidden="true">
              <div class="swipe-hint-side swipe-hint-left" id="swipe-hint-left">
                ${W?`<ha-icon icon="mdi:chevron-left"></ha-icon><ha-icon icon="${pe(W.icon)}"></ha-icon><span>${pe(W.friendlyName)}</span>`:""}
              </div>
              <div class="swipe-hint-down" id="swipe-hint-down">
                <ha-icon icon="mdi:chevron-down"></ha-icon>
                <span>${pe(Ke("media.minimize",p))}</span>
              </div>
              <div class="swipe-hint-side swipe-hint-right" id="swipe-hint-right">
                ${se?`<span>${pe(se.friendlyName)}</span><ha-icon icon="${pe(se.icon)}"></ha-icon><ha-icon icon="mdi:chevron-right"></ha-icon>`:""}
              </div>
            </div>
          `;ue=`
            ${te}
            ${G}
            ${me}
            <div
              class="media-pill ${N} ${_.isPaused?"media-paused":""} ${I}"
              style="${Y}"
              id="media-pill"
              role="button"
              tabindex="0"
              aria-label="${pe(_.title)}"
            >
              <span class="media-art-slot" id="media-art-slot">
                ${_.pictureUrl?`<img class="media-art" id="media-art-img" src="${pe(_.pictureUrl)}" alt="" />`:`<span class="media-icon"><ha-icon icon="${pe(_.icon)}"></ha-icon></span>`}
              </span>
              <div class="media-meta">
                <div class="media-title-row">
                  <span class="media-title">${pe(_.title)}</span>
                  ${w.length>1?`<span class="media-switcher" aria-hidden="true">${x+1}/${w.length}</span>`:""}
                </div>
                ${V?`<span class="media-subtitle">${pe(V)}</span>`:""}
              </div>
              <div class="media-controls">
                ${_.canGroup?`
                      <button
                        type="button"
                        class="media-btn ${this.groupOpen||_.groupedMembersCount>1?"media-btn-active":""}"
                        id="media-group-btn"
                        aria-label="${pe(Ke("media.group",p))}"
                      >
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${_.groupedMembersCount>1?`<span class="btn-mini-badge">${_.groupedMembersCount}</span>`:""}
                      </button>
                    `:""}
                ${_.supportsVolume?`
                      <button
                        type="button"
                        class="media-btn ${_.isMuted?"media-btn-muted":""}"
                        id="media-volume-btn"
                        aria-label="${pe(Ke("media.volume",p))}"
                      >
                        <ha-icon icon="${j}"></ha-icon>
                      </button>
                    `:""}
                <button
                  type="button"
                  class="media-btn media-btn-primary"
                  id="media-pause-btn"
                  aria-label="${pe(Q)}"
                >
                  ${L}
                </button>
                ${_.supportsNext?`
                      <button
                        type="button"
                        class="media-btn"
                        id="media-next-btn"
                        aria-label="${pe(Ke("media.next",p))}"
                      >
                        <ha-icon icon="mdi:skip-next"></ha-icon>
                      </button>
                    `:""}
              </div>
              ${_.isBuffering?'<div class="media-progress"><div class="media-progress-indeterminate"></div></div>':S!==null?`
                      <div class="media-progress">
                        <div class="media-progress-fill" id="media-progress-fill" style="width:${S.toFixed(1)}%;"></div>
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
      ${ue}
      <nav class="nav-shell ${O}" style="${B}" aria-label="Dashboard navigation">
        ${f.map(j=>`
              <button
                type="button"
                class="nav-btn ${j.selected?"selected":""}"
                data-url="${pe(j.url)}"
                data-selected="${j.selected?"1":"0"}"
                aria-current="${j.selected?"page":"false"}"
                aria-label="${pe(j.label)}"
              >
                <span class="icon-pill">
                  <ha-icon icon="${pe(j.icon)}"></ha-icon>
                  ${j.hasBadge?`<span class="badge-dot" style="background:${pe(j.badgeColor)};"></span>`:""}
                </span>
                ${u&&j.label?`<span class="nav-label">${pe(j.label)}</span>`:""}
              </button>
            `).join("")}
      </nav>
    `,this.hadActiveMedia=v,this.wasOnMediaRoute=b,this.wasMediaPillVisible=!!_&&!this.mediaMinimized,this.wasGroupDrawerOpen=T,q&&(this.exitAnimTimer=window.setTimeout(()=>{this.exitAnimTimer=null,this.shadowRoot?.querySelectorAll(".pill-exit-out").forEach(j=>j.remove())},210)),te&&(this.drawerExitTimer=window.setTimeout(()=>{this.drawerExitTimer=null,this.shadowRoot?.querySelectorAll(".drawer-pop-out").forEach(j=>j.remove())},195)),this.syncPausedExpiryTimer(y),this.syncProgressTicker(_),_)if(this.mediaMinimized)this.shadowRoot.getElementById("media-fab")?.addEventListener("click",()=>{Ge("selection"),this.lastMediaTransition="expand",this.mediaMinimized=!1,this.render(!0)});else{let j=()=>t.media_popup_hash?(this.groupOpen&&(this.groupOpen=!1,this.render(!0)),window.location.hash!==t.media_popup_hash&&(window.location.hash=t.media_popup_hash),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t.media_popup_hash},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})),!0):!1,N=()=>{this.groupOpen&&(this.groupOpen=!1,this.render(!0)),(e.isConnected?e:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:_.entityId},bubbles:!0,composed:!0}))},ne=G=>{if(w.length<=1){this.isSwipingMedia=!1;return}let V=(x+G+w.length)%w.length;this.selectedMediaEntityId=w[V].entityId,this.groupOpen=!1,this.volumeOpen=!1,this.isSwipingMedia=!1,Ge("selection"),this.render(!0)},fe=()=>{Ge("selection"),this.lastMediaTransition="minimize",this.mediaMinimized=!0,this.groupOpen=!1,this.volumeOpen=!1,this.isDraggingVolume=!1,this.isSwipingMedia=!1,this.render(!0)};if(this.groupOpen&&_.canGroup&&(this.shadowRoot.getElementById("media-group-close-btn")?.addEventListener("click",G=>{G.stopPropagation(),Ge("selection"),this.groupOpen=!1,this.render(!0)}),this.shadowRoot.querySelectorAll(".group-peer-toggle").forEach(G=>{G.addEventListener("click",V=>{V.stopPropagation();let Q=G.getAttribute("data-peer-id"),L=G.getAttribute("data-peer-name")||Q,I=G.getAttribute("data-leader")==="1",W=G.getAttribute("data-member")==="1";if(!Q||I||!r||this.pendingGroupPeers.has(Q))return;Ge("light"),this.pendingGroupPeers.set(Q,{targetInGroup:!W,startedAt:Date.now()}),this.render(!0);let se=W?r.callService("media_player","unjoin",{entity_id:Q}):r.callService("media_player","join",{entity_id:_.groupLeaderId||_.entityId,group_members:[Q]});Promise.resolve(se).catch(()=>{this.pendingGroupPeers.delete(Q),this.render(!0),Ns(e,Ke("media.group_error",p,{name:L}))})})}),this.shadowRoot.querySelectorAll(".group-vol-slider").forEach(G=>{let V=G.getAttribute("data-peer-vol-id"),Q=G.parentElement?.querySelector(".group-vol-pct"),L=null,I=W=>{if(!V)return;let se=Math.max(0,Math.min(1,Number(W)/100));r?.callService("media_player","volume_set",{entity_id:V,volume_level:Number(se.toFixed(2))})};Is(G,{min:0,max:100,onDragStart:()=>{this.isDraggingVolume=!0},onInput:W=>{Q&&(Q.textContent=`${W}%`),L===null&&(L=window.setTimeout(()=>{L=null,I(Number(G.getAttribute("data-value")??W))},120))},onCommit:W=>{L!==null&&(window.clearTimeout(L),L=null),I(W)},onDragEnd:()=>{this.isDraggingVolume=!1}})})),this.volumeOpen){let G=_.volumeEntityId||_.entityId,V=this.shadowRoot.getElementById("media-mute-btn"),Q=this.shadowRoot.getElementById("media-volume-close-btn"),L=this.shadowRoot.getElementById("media-pill"),I=this.shadowRoot.getElementById("media-volume-value"),W=!1;V?.addEventListener("click",me=>{if(me.stopPropagation(),W){me.preventDefault(),W=!1;return}Ge("light"),this.scheduleVolumeAutoClose(),r?.callService("media_player","volume_mute",{entity_id:G,is_volume_muted:!_.isMuted})}),Q?.addEventListener("click",me=>{if(me.stopPropagation(),W){me.preventDefault(),W=!1;return}Ge("selection"),this.volumeOpen=!1,this.isDraggingVolume=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.render(!0)});let se=me=>{let Pe=Math.max(0,Math.min(1,Number(me)/100));r?.callService("media_player","volume_set",{entity_id:G,volume_level:Number(Pe.toFixed(2))})};if(L){let me=null,Pe=null,Oe=0,Ue=0,Ae=!1,ot=8,Se=ae=>{let be=L.getBoundingClientRect();if(be.width<=0)return 0;let ke=14,$e=Math.max(1,be.width-ke*2),nt=Math.max(0,Math.min(1,(ae-(be.left+ke))/$e));return Math.round(nt*100)},xe=ae=>{let be=Math.max(0,Math.min(100,Number(ae)));return L.style.setProperty("--vol-pct",`${be}%`),L.setAttribute("aria-valuenow",String(be)),L.setAttribute("data-value",String(be)),I&&(I.textContent=`${be}%`),be},Be=ae=>{this.scheduleVolumeAutoClose(),this.volumeCommitTimer===null&&(this.volumeCommitTimer=window.setTimeout(()=>{this.volumeCommitTimer=null,se(Number(L.getAttribute("data-value")??ae))},110))},_e=(ae,be)=>{Ae=!0,this.isDraggingVolume=!0,L.classList.add("is-dragging-volume");try{L.setPointerCapture(ae)}catch{}let ke=xe(Se(be));Be(ke)},dt=()=>{if(Pe=null,me===null||!Ae)return;let ae=xe(Se(Oe));Be(ae)};L.addEventListener("pointerdown",ae=>{if(ae.pointerType==="mouse"&&ae.button!==0)return;W=!1;let be=!!ae.target.closest("button");if(me=ae.pointerId,Ue=ae.clientX,Oe=ae.clientX,be){Ae=!1;return}ae.stopPropagation(),_e(ae.pointerId,ae.clientX)}),L.addEventListener("pointermove",ae=>{if(ae.pointerId===me){if(Oe=ae.clientX,!Ae){if(Math.abs(ae.clientX-Ue)<ot)return;W=!0,ae.stopPropagation(),_e(ae.pointerId,ae.clientX);return}ae.stopPropagation(),Pe===null&&(Pe=window.requestAnimationFrame(dt))}});let it=(ae,be)=>{if(ae.pointerId!==me)return;let ke=Ae;if(me=null,Ae=!1,Pe!==null&&(window.cancelAnimationFrame(Pe),Pe=null),!!ke){if(L.classList.remove("is-dragging-volume"),this.isDraggingVolume=!1,this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),!be){let $e=xe(Se(ae.clientX));se($e)}W&&window.setTimeout(()=>{W=!1},0),this.scheduleVolumeAutoClose()}};L.addEventListener("pointerup",ae=>it(ae,!1)),L.addEventListener("pointercancel",ae=>it(ae,!0)),L.addEventListener("keydown",ae=>{let be=Number(L.getAttribute("data-value")??_.volumePercent);if(ae.key==="ArrowRight"||ae.key==="ArrowUp"){ae.preventDefault();let ke=xe(be+5);se(ke),this.scheduleVolumeAutoClose()}else if(ae.key==="ArrowLeft"||ae.key==="ArrowDown"){ae.preventDefault();let ke=xe(be-5);se(ke),this.scheduleVolumeAutoClose()}})}}else{let G=this.shadowRoot.getElementById("media-art-img");G&&_.pictureUrl&&G.addEventListener("error",()=>{Si.size>100&&Si.clear(),Si.add(_.pictureUrl);let oe=this.shadowRoot?.getElementById("media-art-slot");oe&&(oe.innerHTML=`<span class="media-icon"><ha-icon icon="${pe(_.icon)}"></ha-icon></span>`)});let V=!1;this.shadowRoot.getElementById("media-group-btn")?.addEventListener("click",oe=>{oe.stopPropagation(),Ge("selection"),this.groupOpen=!this.groupOpen,this.groupOpen&&(this.volumeOpen=!1),this.render(!0)}),this.shadowRoot.getElementById("media-volume-btn")?.addEventListener("click",oe=>{oe.stopPropagation(),Ge("selection"),this.groupOpen=!1,this.volumeOpen=!0,this.scheduleVolumeAutoClose(),this.render(!0)}),this.shadowRoot.getElementById("media-pause-btn")?.addEventListener("click",oe=>{if(oe.stopPropagation(),Ge("light"),_.usePowerPrimary){r?.callService("media_player","turn_off",{entity_id:_.entityId});return}_.isPaused?(St.delete(_.entityId),r?.callService("media_player",_.playService,{entity_id:_.entityId})):(St.set(_.entityId,Date.now()),r?.callService("media_player",_.pauseService,{entity_id:_.entityId}))}),this.shadowRoot.getElementById("media-next-btn")?.addEventListener("click",oe=>{oe.stopPropagation(),Ge("light"),r?.callService("media_player","media_next_track",{entity_id:_.entityId})});let I=this.shadowRoot.getElementById("media-pill"),W=this.shadowRoot.getElementById("media-swipe-hint"),se=18,me=56,Pe=.75,Oe=52,Ue=34,Ae=.55,ot=d&&l==="right"?-1:1,Se=()=>Math.max(72,Math.min(104,Math.round((I?.clientWidth||340)*.25))),xe=null,Be=0,_e=0,dt=0,it=0,ae=0,be=[],ke=!1,$e=null,nt=!1,Ut=null,vo=()=>this.dismissGroupDrawerInPlace(),Bt=()=>{W?.classList.remove("is-active","dir-left","dir-right","dir-down","swipe-ready"),I?.classList.remove("swipe-ready")},fr=()=>{Bt(),I&&(I.style.transition="transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 200ms ease",I.style.transform="",I.style.opacity="")},Yi=(oe,He=130)=>{let Je=Math.abs(oe);return Je<=He?oe:Math.sign(oe)*(He+(Je-He)*.28)},br=(oe=0)=>{this.pendingDeferredRender&&(oe>0?window.setTimeout(()=>{!this.isSwipingMedia&&this.pendingDeferredRender&&this.render(!1)},oe):this.render(!1))},wo=()=>{if(Ut=null,!ke||!I)return;let oe=dt-Be,He=it-_e;if($e==="x"){let Je=Math.abs(oe)<=se?0:oe-Math.sign(oe)*se;if(w.length>1){let gt=Se(),st=Yi(Je,130),tt=Math.abs(oe)>=gt;I.style.transition="none",I.style.transform=`translate3d(${st.toFixed(1)}px, 0, 0)`,I.style.opacity=String(Math.max(.45,1-Math.abs(st)/260).toFixed(2)),I.classList.toggle("swipe-ready",tt),W&&(W.classList.add("is-active"),W.classList.toggle("dir-left",oe<-se),W.classList.toggle("dir-right",oe>se),W.classList.remove("dir-down"),W.classList.toggle("swipe-ready",tt)),tt!==nt&&(nt=tt,tt&&Ge("light"))}else{let gt=Yi(Je*.25,28);I.style.transition="none",I.style.transform=`translate3d(${gt.toFixed(1)}px, 0, 0)`}}else if($e==="y")if(He>se){let Je=He-se,gt=Yi(Je,86),st=Math.min(1,Je/Oe),tt=ot*st*22,gi=Math.max(.84,1-gt/380),Ht=He>=Oe;I.style.transition="none",I.style.transform=`translate3d(${tt.toFixed(1)}px, ${gt.toFixed(1)}px, 0) scale(${gi.toFixed(3)})`,I.style.opacity=String(Math.max(.32,1-gt/135).toFixed(2)),I.classList.toggle("swipe-ready",Ht),W&&(W.classList.add("is-active","dir-down"),W.classList.remove("dir-left","dir-right"),W.classList.toggle("swipe-ready",Ht)),Ht!==nt&&(nt=Ht,Ht&&Ge("light"))}else if(He<-se){let Je=Math.max(-12,(He+se)*.16);I.style.transition="none",I.style.transform=`translate3d(0, ${Je.toFixed(1)}px, 0)`,I.style.opacity="1",Bt(),nt=!1}else I.style.transition="none",I.style.transform="translate3d(0, 0, 0)",I.style.opacity="1",Bt(),nt=!1},yr=oe=>{if(!ke||oe.pointerId!==xe||!I)return;let He=performance.now();for(dt=oe.clientX,it=oe.clientY,be.push({x:dt,y:it,t:He});be.length>2&&He-be[0].t>95;)be.shift();let Je=dt-Be,gt=it-_e,st=Math.abs(Je),tt=Math.abs(gt);if((st>12||tt>12)&&this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),!$e&&(st>se&&st>tt*1.5?$e="x":tt>se&&tt>st*1.35&&($e="y"),$e)){vo();try{I.setPointerCapture(oe.pointerId)}catch{}}$e&&Ut===null&&(Ut=window.requestAnimationFrame(wo))},ti=()=>{Ut!==null&&(window.cancelAnimationFrame(Ut),Ut=null),window.removeEventListener("pointermove",yr),window.removeEventListener("pointerup",_r),window.removeEventListener("pointercancel",vr),this.activeSwipeCleanup===ti&&(this.activeSwipeCleanup=null)},_r=oe=>{if(!ke||oe.pointerId!==xe)return;this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),ti(),ke=!1,xe=null;let He=oe.clientX-Be,Je=oe.clientY-_e,gt=performance.now(),st=be[0]||{x:Be,y:_e,t:ae},tt=Math.max(16,gt-st.t),gi=(oe.clientX-st.x)/tt,Ht=(oe.clientY-st.y)/tt,xo=Se();if(be=[],$e==="y"&&(Je>=Oe||Je>=Ue&&Ht>=Ae)){V=!0,$e=null,nt=!1,Bt(),I?(I.style.transition="transform 175ms cubic-bezier(0.32, 0, 0.2, 1), opacity 165ms ease",I.style.transform=`translate3d(${ot*56}px, 58px, 0) scale(0.42)`,I.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,fe()},170)):fe();return}if($e==="x"&&w.length>1&&(Math.abs(He)>=xo||Math.abs(He)>=me&&Math.abs(gi)>=Pe&&Math.sign(gi)===Math.sign(He))){V=!0,$e=null,nt=!1;let ko=He<0?"left":"right",So=He<0?"-115%":"115%",xr=He<0?1:-1;this.lastSwipeDirection=ko,Bt(),I?(I.style.transition="transform 170ms cubic-bezier(0.2, 0, 0.2, 1), opacity 160ms ease",I.style.transform=`translate3d(${So}, 0, 0)`,I.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,ne(xr)},165)):ne(xr);return}let wr=!!$e&&(Math.abs(He)>se||Math.abs(Je)>se);wr&&(V=!0),$e?fr():Bt(),$e=null,nt=!1,this.isSwipingMedia=!1,br(wr?250:0)},vr=oe=>{!ke||oe.pointerId!==xe||(this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),ti(),ke=!1,xe=null,$e=null,nt=!1,fr(),this.isSwipingMedia=!1,br(250))};I?.addEventListener("animationend",()=>{I.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in")}),I?.addEventListener("pointerdown",oe=>{oe.pointerType==="mouse"&&oe.button!==0||oe.target.closest(".media-btn")||ke||this.swipeAnimTimer!==null||(I.classList.remove("slide-in-right","slide-in-left","pill-expand-in","pill-appear-in"),xe=oe.pointerId,Be=oe.clientX,_e=oe.clientY,dt=Be,it=_e,ae=performance.now(),be=[{x:Be,y:_e,t:ae}],V=!1,ke=!0,$e=null,nt=!1,this.isSwipingMedia=!0,window.addEventListener("pointermove",yr,{passive:!0}),window.addEventListener("pointerup",_r),window.addEventListener("pointercancel",vr),this.activeSwipeCleanup=ti,this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),t.media_popup_hash&&(this.mediaHoldTimer=window.setTimeout(()=>{this.mediaHoldTimer=null,V=!0,ke=!1,xe=null,$e=null,nt=!1,ti(),Bt(),this.isSwipingMedia=!1,Ge("medium"),j()},520)))}),I?.addEventListener("click",oe=>{if(!oe.target.closest("button")){if(V){V=!1;return}if(this.groupOpen){Ge("selection"),this.groupOpen=!1,this.render(!0);return}Ge("selection"),N()}}),I?.addEventListener("keydown",oe=>{(oe.key==="Enter"||oe.key===" ")&&(oe.preventDefault(),Ge("selection"),N())})}}this.shadowRoot.querySelectorAll(".nav-btn").forEach(j=>{j.addEventListener("click",()=>{let N=j.getAttribute("data-url");if(!N)return;Ge("selection");let ne=(window.location.pathname||"").replace(/\/+$/,""),fe=N.replace(/\/+$/,"");if(ne===fe&&!window.location.hash){ks();return}typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",N),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))})})}},En=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._styledSectionsContainer=null,this.shadowRoot.innerHTML='<style>:host{display:block;pointer-events:none;}.spacer{height:0;}</style><div class="spacer"></div>'}static getConfigForm(){return{schema:[{name:"base_path",selector:{text:{}}},{name:"desktop_position",selector:{select:{mode:"dropdown",options:[{value:"left",label:"Left rail"},{value:"right",label:"Right rail"},{value:"bottom",label:"Bottom bar"}]}}},{name:"desktop_min_width",selector:{number:{min:600,max:1600,step:16,unit_of_measurement:"px"}}},{name:"mobile_mode",selector:{select:{mode:"dropdown",options:[{value:"docked",label:"Docked full-width"},{value:"floating",label:"Floating pill"}]}}},{name:"mobile_show_labels",selector:{boolean:{}}},{name:"show_media_player",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ke(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{base_path:"/lovelace",desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0,routes:[]}}setConfig(e){this._config={base_path:"",desktop_position:"left",desktop_min_width:1024,desktop_show_labels:!0,mobile_mode:"docked",mobile_show_labels:!0,routes:[],...e||{}},this.isConnected&&ki.registerHost(this)}connectedCallback(){ki.registerHost(this)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clearDesktopPadding(),ki.unregisterHost(this)}set hass(e){this._hass=e,this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&ki.render(!1)},300))}_clearDesktopPadding(){this._styledSectionsContainer&&(this._styledSectionsContainer.style.removeProperty("padding-left"),this._styledSectionsContainer.style.removeProperty("padding-right"),this._styledSectionsContainer=null)}_applyLayoutClearance(e,t,r,n=!1){let a=this.shadowRoot?.querySelector(".spacer");if(!e){if(this._clearDesktopPadding(),a){let s=r==="floating"?96:90;a.style.height=`${s+(n?94:0)}px`}return}if(t==="bottom"){this._clearDesktopPadding(),a&&(a.style.height="84px");return}a&&(a.style.height="0px");let o=xs(this);o&&(this._styledSectionsContainer&&this._styledSectionsContainer!==o&&this._clearDesktopPadding(),this._styledSectionsContainer=o,t==="right"?(o.style.paddingRight="96px",o.style.removeProperty("padding-left")):(o.style.paddingLeft="96px",o.style.removeProperty("padding-right")))}getCardSize(){return 0}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-navbar-card")||customElements.define("mj-navbar-card",En);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-navbar-card")||window.customCards.push({type:"mj-navbar-card",name:"MJ Navbar card",description:"First-party responsive bottom bar and desktop rail with live badges and zero HACS dependencies.",preview:!1});var Cn={en:{"card.name":"MJ Popup card","card.description":"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.","action.close":"Close","empty.all_clear":"Nothing active right now","toast.action_sent":"Done: {name}","editor.hash":"URL hash (e.g. #active-lights)","editor.name":"Title","editor.icon":"Icon","editor.width_desktop":"Desktop width (small, medium, large, full or px)"},da:{"card.name":"MJ Popup-kort","card.description":"Hash-styret popup bygget direkte p\xE5 Home Assistants native adaptive dialog og bottom-sheet.","action.close":"Luk","empty.all_clear":"Intet aktivt lige nu","toast.action_sent":"Udf\xF8rt: {name}","editor.hash":"URL-hash (fx #active-lights)","editor.name":"Titel","editor.icon":"Ikon","editor.width_desktop":"Desktop-bredde (small, medium, large, full eller px)"}},An=null;function Os(){if(!An)if(typeof window.loadCardHelpers=="function")An=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return An}function Mn(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function $i(i,e="en",t={}){let n=(Cn[e]||Cn.en)[i]??Cn.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return n}function Qt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Yr(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function js(i){let e=String(i||"").trim().toLowerCase();if(["small","medium","large","full"].includes(e))return e;let t=Number.parseInt(e,10);if(!Number.isNaN(t)){if(t<=520)return"small";if(t>=640)return"large"}return"medium"}function Bs(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function Ln(i,e){if(!e||typeof e!="object")return!0;let t=e.condition||"state";if(t==="or")return(Array.isArray(e.conditions)?e.conditions:[]).some(n=>Ln(i,n));if(t==="and")return(Array.isArray(e.conditions)?e.conditions:[]).every(n=>Ln(i,n));if(t==="state"){let r=e.entity,n=r?i?.states?.[r]?.state:void 0;return e.state!==void 0?Array.isArray(e.state)?e.state.includes(n):n===e.state:e.state_not!==void 0?Array.isArray(e.state_not)?!e.state_not.includes(n):n!==e.state_not:!0}if(t==="numeric_state"){let r=e.entity,n=r?i?.states?.[r]?.state:void 0,a=Number(n);return!(Number.isNaN(a)||e.above!==void 0&&!(a>Number(e.above))||e.below!==void 0&&!(a<Number(e.below)))}if(t==="not_tv_passthrough"){let r=e.entity,n=r?i?.states?.[r]:null;if(!n)return!1;let a=n.attributes||{};if(a.device_class==="tv")return!0;let o=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,s=String(a.media_title||a.app_name||"").trim(),c=String(a.source||"").trim();return s&&o.test(s)||c&&o.test(c)?(Array.isArray(e.same_area_tvs)?e.same_area_tvs:[]).length===0:!0}return!0}function Hs(i,e){return!Array.isArray(e)||e.length===0?!0:e.every(t=>Ln(i,t))}function Fs(i){let e=String(i||"").trim();if(!e)return"";if(e.startsWith("/")||e.startsWith("#"))return e;let t=(window.location.pathname||"/").split("/").filter(Boolean);return`${t[0]?`/${t[0]}`:""}/${e}`}function zs(i){let e=i?.grid_options?.columns;if(e==="full"||e===12||e===void 0)return 12;let t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=12?t:12}var In=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._fallbackPortal=null,this._fallbackRoot=null,this._cardHelpers=null,this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._builtEntries=[],this._cardsBuilt=!1,this._previousBodyOverflow="",this._boundHashCheck=()=>this._syncWithLocationHash(),this._boundDirectOpen=e=>{let t=e?.detail?.hash;t&&t===this._config?.hash&&this.open(!0)},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase()}static getConfigForm(){return{schema:[{name:"hash",required:!0,selector:{text:{}}},{name:"name",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"width_desktop",selector:{text:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return $i(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{hash:"#popup",name:"Popup",icon:"mdi:window-maximize",width_desktop:"580px",cards:[]}}setConfig(e){let t=String(e?.hash||"").trim(),r=t?t.startsWith("#")?t:`#${t}`:"";this._config={hash:r,name:"",icon:"",width_desktop:"580px",sub_buttons:[],cards:[],...e||{}},this._config.hash=r,this._teardownAll(),this.isConnected&&this._syncWithLocationHash()}connectedCallback(){window.addEventListener("hashchange",this._boundHashCheck),window.addEventListener("popstate",this._boundHashCheck),window.addEventListener("location-changed",this._boundHashCheck),window.addEventListener("mj-open-popup",this._boundDirectOpen),window.addEventListener("keydown",this._boundKeyDown),this._syncWithLocationHash()}disconnectedCallback(){window.removeEventListener("hashchange",this._boundHashCheck),window.removeEventListener("popstate",this._boundHashCheck),window.removeEventListener("location-changed",this._boundHashCheck),window.removeEventListener("mj-open-popup",this._boundDirectOpen),window.removeEventListener("keydown",this._boundKeyDown),this._teardownAll()}set hass(e){this._hass=e,this._activeDialogEl&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=e),this._isOpen&&this._propagateHassAndVisibility()}getCardSize(){return 0}getGridOptions(){return{columns:12,rows:0}}_renderHostBase(){this.shadowRoot.innerHTML=`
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
          --ha-dialog-max-width: ${Qt(this._config?.width_desktop||"580px")};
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
    `}_ensureContentContainer(){if(!this._contentWrapper){let e=Mn(this._config,this._hass);this._contentWrapper=document.createElement("div"),this._contentWrapper.className="popup-content-root",this._cardsGridEl=document.createElement("div"),this._cardsGridEl.className="cards-grid",this._emptyStateEl=document.createElement("div"),this._emptyStateEl.className="empty-state",this._emptyStateEl.hidden=!0,this._emptyStateEl.textContent=$i("empty.all_clear",e),this._contentWrapper.appendChild(this._cardsGridEl),this._contentWrapper.appendChild(this._emptyStateEl)}}_syncWithLocationHash(){if(!this._config?.hash)return;window.location.hash===this._config.hash?this._isOpen||this.open(!1):this._isOpen&&this._closeInternal()}async open(e=!1){if(this._isOpen&&!e)return;this._destroyActiveDialogOnly(),this._isOpen=!0;let t=++this._openToken;if(this._ensureContentContainer(),!this._cardsBuilt&&(await this._buildChildCards(),t!==this._openToken||!this._isOpen))return;this._propagateHassAndVisibility();let r=Bs();if(r){this._mountFreshNativeDialog(r,t);return}this._openFallbackDialog()}_mountFreshNativeDialog(e,t){this._renderHostBase();let r=this.shadowRoot.getElementById("dialog-mount");if(!r)return;let n=Mn(this._config,this._hass),a=js(this._config.width_desktop),o=document.createElement(e);o.setAttribute("width",a),o.setAttribute("header-title",this._config.name||""),o.headerTitle=this._config.name||"",o.width=a,this._hass&&(o.hass=this._hass);let s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];if(s.length>0){let d=document.createElement("div");d.setAttribute("slot","headerActionItems"),d.className="dialog-header-actions";for(let l of s){let h=l.show_name!==!1&&!!l.name,u=l.show_icon!==!1&&!!l.icon,p=document.createElement("button");p.type="button",p.className=h?"header-text-btn":"header-icon-btn",p.setAttribute("aria-label",l.name||""),p.title=l.name||"",p.innerHTML=`${u?`<ha-icon icon="${Qt(l.icon)}"></ha-icon>`:""}${h?`<span>${Qt(l.name)}</span>`:""}`,p.addEventListener("click",()=>{l.tap_action&&this._runSubButtonAction(l.tap_action,l.name||"",n)}),d.appendChild(p)}o.appendChild(d)}o.appendChild(this._contentWrapper);let c=()=>{t===this._openToken&&(this._isOpen=!1,this._destroyActiveDialogOnly(),this._clearMatchingHash())};o.addEventListener("closed",c),o.addEventListener("after-hide",c),r.appendChild(o),this._activeDialogEl=o,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===o&&this._isOpen&&(o.open=!0)})}_openFallbackDialog(){this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let e=Mn(this._config,this._hass),t=this._config.width_desktop||"580px";this._fallbackPortal=document.createElement("div"),this._fallbackPortal.style.cssText="position:fixed;inset:0;z-index:7;",this._fallbackRoot=this._fallbackPortal.attachShadow({mode:"open"});for(let n of["hass-more-info","hass-notification","hass-action","show-dialog"])this._fallbackPortal.addEventListener(n,a=>{a.stopPropagation(),(this.isConnected?this:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent(n,{detail:a.detail,bubbles:!0,composed:!0}))});this._fallbackRoot.innerHTML=`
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
          .sheet { width: min(${Qt(t)}, calc(100vw - 48px)); max-height: 85vh; border-radius: 20px; }
        }
      </style>
      <div class="backdrop">
        <div class="sheet">
          <div class="header">
            <span class="header-title">${Qt(this._config.name||"")}</span>
            <button type="button" class="close-btn" id="close-btn" aria-label="${Qt($i("action.close",e))}">
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
          <div class="body" id="fallback-body"></div>
        </div>
      </div>
    `,this._fallbackRoot.getElementById("fallback-body")?.appendChild(this._contentWrapper);let r=this._fallbackRoot.querySelector(".backdrop");r?.addEventListener("click",n=>{n.target===r&&this.close()}),this._fallbackRoot.getElementById("close-btn")?.addEventListener("click",()=>this.close()),document.body.appendChild(this._fallbackPortal)}close(){this._clearMatchingHash(),this._closeInternal()}_clearMatchingHash(){if(this._config?.hash&&window.location.hash===this._config.hash){let e=`${window.location.pathname}${window.location.search}`;window.history.replaceState(null,"",e)}}_closeInternal(){!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal||(this._isOpen=!1,this._openToken+=1,this._activeDialogEl&&(this._activeDialogEl.open=!1),this._destroyActiveDialogOnly())}_destroyActiveDialogOnly(){this._contentWrapper&&this._contentWrapper.parentNode&&this._contentWrapper.parentNode.removeChild(this._contentWrapper),this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null,this._fallbackRoot=null)}_teardownAll(){this._isOpen=!1,this._openToken+=1,this._destroyActiveDialogOnly(),this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._cardsBuilt=!1,this._builtEntries=[]}_runSubButtonAction(e,t,r){let n=e.action;if(n==="navigate"&&e.navigation_path){Yr("selection");let a=Fs(e.navigation_path);this._closeInternal(),a&&(window.history.pushState(null,"",a),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})));return}if(n==="perform-action"&&e.perform_action&&this._hass){let[a,o]=String(e.perform_action).split(".");a&&o&&(Yr("medium"),this._hass.callService(a,o,e.data||{},e.target||void 0),t&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:$i("toast.action_sent",r,{name:t}),duration:2800},bubbles:!0,composed:!0})))}}_createCardEntry(e,t=!1){if(!e||typeof e!="object")return null;let r=document.createElement("div");if(r.className=t?"nested-slot":"card-slot",t||(r.style.gridColumn=`span ${zs(e)}`),e.type==="grid"&&Array.isArray(e.cards)){let n=Math.max(1,Number(e.columns??2)),a=Math.max(1,Number(e.columns_md??n)),o=Math.max(1,Number(e.columns_lg??a)),s=document.createElement("div");s.className="nested-grid",s.style.setProperty("--popup-cols-sm",String(n)),s.style.setProperty("--popup-cols-md",String(a)),s.style.setProperty("--popup-cols-lg",String(o));let c=[];for(let d of e.cards){let l=this._createCardEntry(d,!0);l&&(s.appendChild(l.slot),c.push(l))}return r.appendChild(s),{isContainer:!0,slot:r,visibility:e.visibility||null,children:c}}if(e.type==="vertical-stack"&&Array.isArray(e.cards)){let n=document.createElement("div");n.className="nested-stack";let a=[];for(let o of e.cards){let s=this._createCardEntry(o,!0);s&&(n.appendChild(s.slot),a.push(s))}return r.appendChild(n),{isContainer:!0,slot:r,visibility:e.visibility||null,children:a}}try{let n=this._cardHelpers.createCardElement(e);return this._hass&&(n.hass=this._hass),r.appendChild(n),{isContainer:!1,element:n,slot:r,visibility:e.visibility||null}}catch{return null}}async _buildChildCards(){if(!this._cardsGridEl||(this._cardHelpers||(this._cardHelpers=await Os()),!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function"))return;this._cardsGridEl.innerHTML="",this._builtEntries=[];let e=Array.isArray(this._config.cards)?this._config.cards:[];for(let t of e){let r=this._createCardEntry(t,!1);r&&(this._cardsGridEl.appendChild(r.slot),this._builtEntries.push(r))}this._cardsBuilt=!0}_syncEntryVisibility(e,t){let r=t&&Hs(this._hass,e.visibility);if(e.isContainer){let n=0;for(let o of e.children)this._syncEntryVisibility(o,r)&&(n+=1);let a=r&&n>0;return e.slot.hidden=!a,a}return e.slot.hidden=!r,r&&"hass"in e.element&&(e.element.hass=this._hass),r}_propagateHassAndVisibility(){if(!this._hass)return;let e=0;for(let t of this._builtEntries)this._syncEntryVisibility(t,!0)&&(e+=1);this._emptyStateEl&&(this._emptyStateEl.hidden=e>0)}};customElements.get("mj-popup-card")||customElements.define("mj-popup-card",In);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-popup-card")||window.customCards.push({type:"mj-popup-card",name:"MJ Popup card",description:"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.",preview:!1});var Nn={en:{"card.name":"MJ Quick launcher","card.description":"Native-look frameless quick launcher pills and dynamic live status grid.","empty.no_items":"No quick actions configured","editor.title":"Title (optional)","editor.layout":"Layout","editor.card_surface":"Wrap in card background","editor.wrap_on_desktop":"Wrap pills on wider screens","live.active_lights":"Lights","live.lights_on_count":"{count} on","live.all_lights_off":"All off","live.playing_now":"Media","live.media_active_count":"{count} active","live.media_playing":"Playing","live.media_paused":"Paused","live.media_on":"On","live.energy_price":"Electricity","live.cheap_now":"Cheap now","live.lowest_at":"Lowest {time}","live.blinds":"Blinds","live.blinds_count":"{count} blinds","live.blinds_open_count":"{count} open","live.blinds_all_closed":"All closed","live.heating":"Heating","live.heating_rooms_count":"{count} active","live.cameras":"Cameras","live.cameras_count":"{count} live","live.camera_activity":"Activity detected","live.vehicle_charging":"Charging","live.vehicle_climate_on":"Climate on","live.vehicle_unlocked":"Unlocked","live.vehicle_open":"Open","live.vehicle_eta":"ETA {time}","live.vehicle_eta_distance":"ETA {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Plug in","live.vehicle_plug_in_cheap":"{level}% \xB7 Cheap power","live.vehicles_attention_count":"{count} vehicles","live.preheat_vehicle":"Preheat vehicle","live.preheat_outside":"{temp} outside","live.preheat_before_event":"{temp} \xB7 Before {time}","live.calendar":"Calendar","live.calendar_now":"Now","live.calendar_all_day":"All day","live.calendar_tomorrow":"Tomorrow {time}","live.calendar_tomorrow_all_day":"Tomorrow \xB7 All day","live.calendar_more_today":"+{count} today","live.alert":"Alert","live.alerts_count":"{count} active","live.perimeter":"Doors & safety","live.perimeter_clear":"All closed","live.perimeter_open":"{count} open","live.presence":"Indoor activity","live.presence_quiet":"Quiet","live.presence_active":"{count} active","live.indoor_air":"Indoor air","live.high_humidity":"{value}% humidity","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Appliances","live.appliances_active_count":"{count} active","live.appliance_running":"Running","live.appliance_cleaning":"Cleaning","live.appliance_mowing":"Mowing","live.appliance_returning":"Returning","live.system":"System","live.low_battery":"Low battery","live.low_battery_single":"{level}% left","live.low_battery_multi":"{count} low \xB7 {level}%","live.updates":"Updates","live.updates_ready":"{count} ready","live.unavailable":"Unavailable","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Check backup","live.system_attention_count":"{count} need attention","toast.action_sent":"Sent: {name}","toast.preheat_sent":"Preheat sent to {name}","toast.turned_on":"Started: {name}","toast.turned_off":"Stopped: {name}"},da:{"card.name":"MJ Hurtigstarter","card.description":"Rammel\xF8se hurtigknapper og dynamisk live-statusgrid i native stil.","empty.no_items":"Ingen hurtighandlinger konfigureret","editor.title":"Titel (valgfrit)","editor.layout":"Layout","editor.card_surface":"Vis kortbaggrund omkring r\xE6kke","editor.wrap_on_desktop":"Ombryd knapper p\xE5 bredere sk\xE6rme","live.active_lights":"Lys","live.lights_on_count":"{count} t\xE6ndt","live.all_lights_off":"Alt slukket","live.playing_now":"Medier","live.media_active_count":"{count} aktive","live.media_playing":"Afspiller","live.media_paused":"Sat p\xE5 pause","live.media_on":"T\xE6ndt","live.energy_price":"Elpris","live.cheap_now":"Billig nu","live.lowest_at":"Billigst {time}","live.blinds":"Gardiner","live.blinds_count":"{count} gardiner","live.blinds_open_count":"{count} \xE5bne","live.blinds_all_closed":"Alle lukket","live.heating":"Varme","live.heating_rooms_count":"{count} aktive","live.cameras":"Kameraer","live.cameras_count":"{count} live","live.camera_activity":"Aktivitet registreret","live.vehicle_charging":"Lader","live.vehicle_climate_on":"Klima t\xE6ndt","live.vehicle_unlocked":"Ul\xE5st","live.vehicle_open":"\xC5ben","live.vehicle_eta":"Ankomst {time}","live.vehicle_eta_distance":"Ankomst {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Tilslut oplader","live.vehicle_plug_in_cheap":"{level}% \xB7 Billig str\xF8m","live.vehicles_attention_count":"{count} biler","live.preheat_vehicle":"Forvarm bil","live.preheat_outside":"{temp} ude","live.preheat_before_event":"{temp} \xB7 F\xF8r {time}","live.calendar":"Kalender","live.calendar_now":"Nu","live.calendar_all_day":"Hele dagen","live.calendar_tomorrow":"I morgen {time}","live.calendar_tomorrow_all_day":"I morgen \xB7 Hele dagen","live.calendar_more_today":"+{count} i dag","live.alert":"Advarsel","live.alerts_count":"{count} aktive","live.perimeter":"D\xF8re & sikkerhed","live.perimeter_clear":"Alt lukket","live.perimeter_open":"{count} \xE5bne","live.presence":"Indend\xF8rs aktivitet","live.presence_quiet":"Stille","live.presence_active":"{count} aktive","live.indoor_air":"Indeklima","live.high_humidity":"{value}% fugt","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Apparater","live.appliances_active_count":"{count} aktive","live.appliance_running":"Aktiv","live.appliance_cleaning":"Reng\xF8r","live.appliance_mowing":"Klipper","live.appliance_returning":"K\xF8rer hjem","live.system":"System","live.low_battery":"Lavt batteri","live.low_battery_single":"{level}% tilbage","live.low_battery_multi":"{count} lave \xB7 {level}%","live.updates":"Opdateringer","live.updates_ready":"{count} klar","live.unavailable":"Utilg\xE6ngelige","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Tjek backup","live.system_attention_count":"{count} kr\xE6ver fokus","toast.action_sent":"Sendt: {name}","toast.preheat_sent":"Forvarmning sendt til {name}","toast.turned_on":"Startet: {name}","toast.turned_off":"Stoppet: {name}"}},Xr={neutral:{iconBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",activeBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14)",activeBorder:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.3)",fg:"var(--secondary-text-color)"},primary:{iconBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",activeBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)",fg:"var(--primary-color, #03a9f4)"},amber:{iconBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",activeBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",activeBorder:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.42)",fg:"var(--state-light-active-color, #ffc107)"},green:{iconBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBorder:"rgba(var(--rgb-success-color, 76, 175, 80), 0.42)",fg:"var(--success-color, #4caf50)"},red:{iconBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBorder:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",fg:"var(--error-color, #f44336)"},orange:{iconBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBorder:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",fg:"var(--warning-color, #ff9800)"},blue:{iconBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-info-color, 3, 169, 244), 0.42)",fg:"var(--info-color, #03a9f4)"},purple:{iconBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBorder:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.42)",fg:"var(--purple-color, #ab47bc)"},indigo:{iconBg:"rgba(63, 81, 181, 0.18)",activeBg:"rgba(63, 81, 181, 0.16)",activeBorder:"rgba(92, 107, 192, 0.42)",fg:"#7986cb"},teal:{iconBg:"rgba(38, 166, 154, 0.18)",activeBg:"rgba(38, 166, 154, 0.16)",activeBorder:"rgba(38, 166, 154, 0.45)",fg:"#26a69a"}};function Pn(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function z(i,e="en",t={}){let n=(Nn[e]||Nn.en)[i]??Nn.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return n}function Jt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function qs(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Vs(i){return{scene:"mdi:palette-outline",script:"mdi:play-circle-outline",light:"mdi:lightbulb-outline",switch:"mdi:toggle-switch-outline",input_boolean:"mdi:toggle-switch-outline",input_select:"mdi:form-select",button:"mdi:gesture-tap-button",climate:"mdi:thermostat",cover:"mdi:blinds",media_player:"mdi:speaker",vacuum:"mdi:robot-vacuum",camera:"mdi:cctv",calendar:"mdi:calendar"}[i]||"mdi:lightning-bolt-outline"}function Ci(i,e){let t=[],r=new Set,n=e||null,a=0;for(;n&&!r.has(n)&&a<6;){r.add(n);let o=i?.devices?.[n];if(!o)break;t.push(o),n=o.parent_device_id||null,a+=1}return t}function Ei(i,e){return e?.area_id?e.area_id:Ci(i,e?.device_id).find(r=>r.area_id)?.area_id||null}function Ee(i,e,t){if(!e||t.has(e)||!i?.states?.[e])return!1;let r=i?.entities?.[e];return!(r&&(r.hidden===!0||r.hidden_by!=null||r.disabled_by!=null||r.device_id&&Ci(i,r.device_id).some(a=>a.disabled_by!=null)))}function Us(i){if(!i)return;if(typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){window.location.hash!==i&&(window.location.hash=i),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:i},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Ti(i,e,t=3500){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function Ws(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let r=Date.now()-t;return r>=0&&r<e*60*1e3}function Gs(i,e){e&&i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}function Ks(i,e){let t=Number(i);if(Number.isNaN(t))return String(i??"");let r=t.toFixed(2);return e?`${r} ${e}`:r}function li(i){if(!i)return"";let e=new Date(i);if(Number.isNaN(e.getTime()))return"";let t=String(e.getHours()).padStart(2,"0"),r=String(e.getMinutes()).padStart(2,"0");return`${t}:${r}`}var Rn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._heightAnimTimerId=null,this._prevItemKeys=new Set,this._connectedAtMs=0,this._calendarEventsCache=null,this._calendarFetchInFlight=!1,this._calendarRefreshTimerId=null}connectedCallback(){this._connectedAtMs=Date.now(),this._prevItemKeys=new Set}disconnectedCallback(){this._prevItemKeys=new Set,this._connectedAtMs=0,this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this._calendarRefreshTimerId!==null&&(window.clearInterval(this._calendarRefreshTimerId),this._calendarRefreshTimerId=null),this.style.height="",this.style.transition="",this.style.overflow=""}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"pills",label:"Pills"},{value:"grid",label:"Launcher grid"}]}}},{name:"card_surface",selector:{boolean:{}}},{name:"wrap_on_desktop",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return z(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){let r=t.find(n=>n.startsWith("scene.")||n.startsWith("script."))||t[0]||"";return{title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,items:r?[{entity:r,color:"primary"}]:[]}}setConfig(e){this._config={title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,excluded_entities:[],items:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return this._config.layout==="grid"?2:1}getGridOptions(){return this._config.layout==="grid"?{columns:"full",min_columns:6}:{columns:12,min_columns:6}}_parseCalendarBoundary(e){if(!e)return{timestampMs:Number.NaN,isAllDay:!1};let t=String(e).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t)){let[n,a,o]=t.split("-").map(Number);return{timestampMs:new Date(n,a-1,o,0,0,0,0).getTime(),isAllDay:!0}}return{timestampMs:new Date(t.includes("T")?t:t.replace(" ","T")).getTime(),isAllDay:!1}}_ensureCalendarEventsFresh(e){let t=this._hass;if(!t||typeof t.callWS!="function"||!Array.isArray(e)||e.length===0)return;let r=e.map(h=>{let u=t.states?.[h];return`${h}:${u?.state||""}:${u?.attributes?.message||""}:${u?.attributes?.start_time||""}`}).join("|"),n=Date.now();if(this._calendarEventsCache&&this._calendarEventsCache.stateDigest===r&&n-this._calendarEventsCache.fetchedAtMs<3e5||this._calendarFetchInFlight)return;this._calendarFetchInFlight=!0;let o=new Date(n),s=new Date(o.getFullYear(),o.getMonth(),o.getDate(),0,0,0,0),c=new Date(s.getTime()+48*60*60*1e3),d=h=>String(h).padStart(2,"0"),l=h=>`${h.getFullYear()}-${d(h.getMonth()+1)}-${d(h.getDate())}T${d(h.getHours())}:${d(h.getMinutes())}:${d(h.getSeconds())}`;t.callWS({type:"call_service",domain:"calendar",service:"get_events",service_data:{start_date_time:l(s),end_date_time:l(c)},target:{entity_id:e},return_response:!0}).then(h=>{let u=h?.response||h||{},p=[];for(let g of e){let m=u?.[g],f=Array.isArray(m?.events)?m.events:[];for(let b of f){let y=String(b?.summary||b?.message||"").trim();if(!y)continue;let v=this._parseCalendarBoundary(b?.start),w=this._parseCalendarBoundary(b?.end);if(Number.isNaN(v.timestampMs))continue;let x=v.isAllDay||w.isAllDay,_=x?v.timestampMs+864e5:v.timestampMs+36e5;p.push({calendarId:g,summary:y,startRaw:b?.start,startMs:v.timestampMs,endMs:Number.isNaN(w.timestampMs)?_:w.timestampMs,isAllDay:x})}}this._calendarEventsCache={stateDigest:r,fetchedAtMs:Date.now(),events:p},this.isConnected&&(this._lastRenderSignature="",this._render())}).catch(()=>{this._calendarEventsCache={stateDigest:r,fetchedAtMs:Date.now(),events:null}}).finally(()=>{this._calendarFetchInFlight=!1}),this._calendarRefreshTimerId===null&&(this._calendarRefreshTimerId=window.setInterval(()=>{this.isConnected&&this._hass&&(this._lastRenderSignature="",this._render())},6e4))}_resolveDynamicItem(e,t,r){let n=this._hass;if(!n?.states)return null;let a=e.kind;if(a==="active_lights"){let s=(e.entities||[]).filter(d=>Ee(n,d,r)).filter(d=>n.states[d]?.state==="on");if(s.length===0)return e.always_show?{name:e.name||z("live.active_lights",t),subtitle:z("live.all_lights_off",t),icon:"mdi:lightbulb-outline",color:"neutral",isActive:!1,tapAction:{type:"navigate",navigationPath:e.inactive_navigation_path||"lights"},holdAction:null}:null;let c=e.master_entity&&n.states[e.master_entity]?e.master_entity:s;return{name:e.name||z("live.active_lights",t),subtitle:z("live.lights_on_count",t,{count:s.length}),icon:e.icon||"mdi:lightbulb-on",color:"amber",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-lights"},holdAction:{type:"service",performAction:"light.turn_off",target:{entity_id:c}}}}if(a==="active_media"){let o=(e.entities||[]).filter(p=>Ee(n,p,r)),s=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,c=new Map,d=p=>Ei(n,n.entities?.[p])||"";for(let p of o){let g=n.states?.[p],m=d(p);g?.attributes?.device_class==="tv"&&m&&(c.has(m)||c.set(m,[]),c.get(m).push(String(g.state||"")))}let l=o.filter(p=>{let g=n.states[p];if(!g)return!1;let m=g.state,f=g.attributes||{};if(f.device_class==="tv")return["on","playing","paused","buffering"].includes(m);if(!["playing","paused","buffering"].includes(m))return!1;let y=d(p),v=y?c.get(y):null;if(Array.isArray(v)&&v.length>0){let w=String(f.media_title||f.app_name||"").trim(),x=String(f.source||"").trim();if(w&&s.test(w)||x&&s.test(x))return!1}return!0});if(l.length===0)return null;let h=e.name||z("live.playing_now",t),u=z("live.media_active_count",t,{count:l.length});if(l.length===1){let p=n.states[l[0]];h=p?.attributes?.friendly_name||h;let g=p?.attributes?.media_title;g?u=String(g):p.state==="paused"?u=z("live.media_paused",t):p.state==="on"?u=z("live.media_on",t):u=z("live.media_playing",t)}return{name:h,subtitle:u,icon:e.icon||"mdi:speaker-play",color:"green",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-media"},holdAction:{type:"pause_all_media",entityIds:l}}}if(a==="energy_price"){let o=e.entity;if(!o||!n.states[o])return null;let s=n.states[o],c=s.attributes?.unit_of_measurement||"",d=Ks(s.state,c),l=e.price_level_entity,h=l?String(n.states[l]?.state||"").toLowerCase():"",p={low:{color:"green",icon:"mdi:leaf",isActive:!0},medium:{color:"amber",icon:"mdi:flash",isActive:!1},high:{color:"red",icon:"mdi:flash-alert",isActive:!0},extreme:{color:"purple",icon:"mdi:alert-octagon",isActive:!0}}[h]||{color:"primary",icon:"mdi:flash",isActive:!1},g=z("live.energy_price",t);if(h==="low")g=z("live.cheap_now",t);else if(e.remaining_lowest_entity&&n.states[e.remaining_lowest_entity]){let f=String(n.states[e.remaining_lowest_entity]?.attributes?.time_window||"").trim().match(/(\d{1,2}:\d{2})/);f&&(g=z("live.lowest_at",t,{time:f[1]}))}return{name:e.name||d,subtitle:g,icon:p.icon,color:p.color,isActive:p.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#energy"},holdAction:{type:"navigate",navigationPath:e.hold_navigation_path||"energy"}}}if(a==="covers"){let o=(e.entities||[]).filter(l=>Ee(n,l,r));if(o.length===0)return null;if(o.every(l=>n.states[l]?.attributes?.assumed_state===!0))return{name:e.name||z("live.blinds",t),subtitle:z("live.blinds_count",t,{count:o.length}),icon:"mdi:blinds",color:"blue",isActive:!1,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:"cover.close_cover",target:{entity_id:o}}};let c=o.filter(l=>{let h=n.states[l]?.state;return h==="open"||h==="opening"}),d=c.length>0;return{name:e.name||z("live.blinds",t),subtitle:d?z("live.blinds_open_count",t,{count:c.length}):z("live.blinds_all_closed",t),icon:d?"mdi:blinds-open":"mdi:blinds",color:d?"blue":"neutral",isActive:d,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:d?"cover.close_cover":"cover.open_cover",target:{entity_id:d?c:o}}}}if(a==="heating"){let s=(e.entities||[]).filter(c=>Ee(n,c,r)).filter(c=>n.states[c]?.attributes?.hvac_action==="heating");return s.length===0?null:{name:e.name||z("live.heating",t),subtitle:z("live.heating_rooms_count",t,{count:s.length}),icon:"mdi:fire",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"climate"}}}if(a==="cameras"){let o=(e.entities||[]).filter(h=>Ee(n,h,r));if(o.length===0)return null;let c=(e.detection_entities||[]).filter(h=>Ee(n,h,r)).some(h=>n.states[h]?.state==="on"),d=e.navigation_path!==void 0?e.navigation_path:"#cameras",l=e.hold_navigation_path!==void 0?e.hold_navigation_path:"security";return{name:e.name||z("live.cameras",t),subtitle:c?z("live.camera_activity",t):z("live.cameras_count",t,{count:o.length}),icon:"mdi:cctv",color:c?"red":"indigo",isActive:c,tapAction:d?{type:"navigate",navigationPath:d}:void 0,holdAction:l?{type:"navigate",navigationPath:l}:void 0}}if(a==="vehicles_attention"){let o=Array.isArray(e.vehicles)?e.vehicles:[],s=Number(e.low_battery_threshold??35),d=(e.price_level_entity?String(n.states[e.price_level_entity]?.state||"").toLowerCase():"")==="low",l=Date.now(),h=6*60*60*1e3,u=[];for(let m of o){let f=m.charging,b=m.climate,y=m.lock,v=m.doors_windows||[],w=m.location,x=m.plug,_=m.battery,S=m.charge_limit_min,C=m.time_to_arrival,E=m.distance_to_arrival,A=f&&Ee(n,f,r)&&(n.states[f]?.state==="on"||String(n.states[f]?.state||"").toLowerCase()==="charging"),R=A||x&&Ee(n,x,r)&&n.states[x]?.state==="on",M=b&&Ee(n,b,r)&&!["off","unavailable","unknown"].includes(n.states[b]?.state),$=y&&Ee(n,y,r)&&n.states[y]?.state==="unlocked",O=v.some(ie=>Ee(n,ie,r)&&n.states[ie]?.state==="on"),B=w&&n.states[w]?String(n.states[w].state):null,Y=B===null||B==="home",J=null;if(!Y&&C&&Ee(n,C,r)){let ie=n.states[C]?.state;if(ie&&!["unknown","unavailable","none",""].includes(String(ie).toLowerCase())){let re=new Date(ie).getTime();if(!Number.isNaN(re)&&re>l&&re-l<=h){let U=li(ie),Z="";if(E&&Ee(n,E,r)){let he=Number(n.states[E]?.state),H=n.states[E]?.attributes?.unit_of_measurement||"km";!Number.isNaN(he)&&he>0&&(Z=`${Math.round(he)} ${H}`)}J=Z?z("live.vehicle_eta_distance",t,{time:U,distance:Z}):z("live.vehicle_eta",t,{time:U})}}}let F=null;if(Y&&!R&&_&&Ee(n,_,r)){let ie=Number(n.states[_]?.state),re=S&&n.states[S]?Number(n.states[S].state):NaN,U=Number.isNaN(re)?s:Math.max(s,re);!Number.isNaN(ie)&&ie>0&&ie<U&&(F=Math.round(ie))}O?u.push({vehicleSpec:m,reason:z("live.vehicle_open",t),color:"red",lockId:null}):$?u.push({vehicleSpec:m,reason:z("live.vehicle_unlocked",t),color:"orange",lockId:y}):A?u.push({vehicleSpec:m,reason:z("live.vehicle_charging",t),color:"green",lockId:null}):M?u.push({vehicleSpec:m,reason:z("live.vehicle_climate_on",t),color:"blue",lockId:null}):J?u.push({vehicleSpec:m,reason:J,color:"indigo",lockId:null}):F!==null&&u.push({vehicleSpec:m,reason:z(d?"live.vehicle_plug_in_cheap":"live.vehicle_plug_in",t,{level:F}),color:d?"green":"amber",lockId:null})}if(u.length===0)return null;let p=u[0],g=u.length===1;return{name:g?p.vehicleSpec.name:z("live.vehicles_attention_count",t,{count:u.length}),subtitle:g?p.reason:u.map(m=>m.reason).join(" \xB7 "),icon:p.vehicleSpec.icon||"mdi:car-electric",color:p.color,isActive:!0,tapAction:{type:"navigate",navigationPath:g?`vehicle_${p.vehicleSpec.slug}`:"vehicles"},holdAction:g&&p.lockId?{type:"service",performAction:"lock.lock",target:{entity_id:p.lockId}}:void 0}}if(a==="vehicle_preheat"){let o=e.weather_entity,s=Number(e.temp_threshold??5),c=o?n.states[o]:null,d=Number(c?.attributes?.temperature);if(!c||Number.isNaN(d)||d>=s)return null;let l=(R,M)=>{let $=String(R||"").match(/^(\d{1,2}):(\d{2})$/);return $?Number($[1])*60+Number($[2]):M},h=new Date,u=h.getHours()*60+h.getMinutes(),p=l(e.morning_start,5*60+30),g=l(e.morning_end,9*60+30),m=u>=p&&u<=g,f=Number(e.calendar_window_minutes??90)*60*1e3,b=(e.calendar_entities||[]).filter(R=>Ee(n,R,r)),y=h.getTime(),v=null,w=1/0;for(let R of b){let M=n.states[R];if(!M||M.attributes?.all_day===!0)continue;let $=String(M.attributes?.start_time||"");if(!$||$.length<=10)continue;let O=new Date($).getTime();if(!Number.isNaN(O)&&O>=y&&O-y<=f&&O<w){w=O;let B=new Date(O);v=`${String(B.getHours()).padStart(2,"0")}:${String(B.getMinutes()).padStart(2,"0")}`}}if(!m&&!v)return null;let x=Number(e.preheat_cooldown_minutes??15),S=(Array.isArray(e.vehicles)?e.vehicles:[]).filter(R=>{if(!!!(R.climate&&Ee(n,R.climate,r)||R.preheat_button&&Ee(n,R.preheat_button,r)))return!1;let $=R.climate?n.states[R.climate]?.state:null;return $&&!["off","unavailable","unknown"].includes($)||R.hvac_binary&&n.states[R.hvac_binary]?.state==="on"||R.preheat_button&&Ws(n.states[R.preheat_button]?.state,x)?!1:R.location&&n.states[R.location]?n.states[R.location].state==="home":!0});if(S.length===0)return null;let C=c.attributes?.temperature_unit||"\xB0C",E=`${Number(d.toFixed(1))} ${C}`,A;if(S.length===1){let R=S[0];R.preheat_button&&n.states[R.preheat_button]?A={type:"service",performAction:"button.press",target:{entity_id:R.preheat_button},toastMessage:z("toast.preheat_sent",t,{name:R.name})}:A={type:"service",performAction:"climate.turn_on",target:{entity_id:R.climate},toastMessage:z("toast.preheat_sent",t,{name:R.name})}}else A={type:"navigate",navigationPath:e.navigation_path||"#vehicle-preheat"};return{name:S.length===1?`${z("live.preheat_vehicle",t)} \xB7 ${S[0].name}`:z("live.preheat_vehicle",t),subtitle:v?z("live.preheat_before_event",t,{temp:E,time:v}):z("live.preheat_outside",t,{temp:E}),icon:"mdi:car-defrost-front",color:"blue",isActive:!0,tapAction:A,holdAction:{type:"navigate",navigationPath:"vehicles"}}}if(a==="calendar"){let o=(e.entities||[]).filter(g=>Ee(n,g,r));if(o.length===0)return null;this._ensureCalendarEventsFresh(o);let s=Date.now(),c=new Date(s),d=new Date(c.getFullYear(),c.getMonth(),c.getDate(),0,0,0,0).getTime(),l=d+864e5,h=18*60*60*1e3,u=Array.isArray(this._calendarEventsCache?.events)?this._calendarEventsCache.events:null,p=null;if(u!==null){let g=[],m=[],f=[],b=[];for(let w of u)if(w.isAllDay)w.startMs<=d&&w.endMs>d?f.push(w):w.startMs>=l&&w.startMs-s<=h&&b.push(w);else{if(w.endMs<=s)continue;w.startMs<=s&&w.endMs>s?g.push(w):w.startMs>s&&w.startMs<l?m.push(w):w.startMs>=l&&w.startMs-s<=h&&b.push(w)}g.sort((w,x)=>w.endMs-x.endMs||w.startMs-x.startMs),m.sort((w,x)=>w.startMs-x.startMs),b.sort((w,x)=>(w.isAllDay===x.isAllDay?0:w.isAllDay?1:-1)||w.startMs-x.startMs);let y=g.length+m.length+f.length,v=y>1?` \xB7 ${z("live.calendar_more_today",t,{count:y-1})}`:"";if(g.length>0)p={message:g[0].summary,subtitle:`${z("live.calendar_now",t)}${v}`,isActive:!0};else if(m.length>0){let w=m[0],x=li(w.startRaw);p={message:w.summary,subtitle:`${x}${v}`,isActive:!1}}else if(f.length>0)p={message:f[0].summary,subtitle:`${z("live.calendar_all_day",t)}${v}`,isActive:!0};else if(b.length>0){let w=b[0],x=w.isAllDay?z("live.calendar_tomorrow_all_day",t):z("live.calendar_tomorrow",t,{time:li(w.startRaw)});p={message:w.summary,subtitle:x,isActive:!1}}}else{let g=null,m=null,f=null;for(let b of o){let y=n.states[b];if(!y)continue;let v=y.attributes?.message,w=y.attributes?.start_time,x=y.attributes?.all_day===!0;if(y.state==="on"&&v){x?m||(m={message:v,subtitle:z("live.calendar_all_day",t),isActive:!0}):g||(g={message:v,subtitle:z("live.calendar_now",t),isActive:!0});continue}if(v&&w){let _=this._parseCalendarBoundary(w),S=_.timestampMs;if(!Number.isNaN(S)&&S>=s&&S-s<=h&&(!f||S<f.startMs)){let C=S>=l,E=x||_.isAllDay,A=C?E?z("live.calendar_tomorrow_all_day",t):z("live.calendar_tomorrow",t,{time:li(w)}):E?z("live.calendar_all_day",t):li(w);f={message:v,subtitle:A,startMs:S,isActive:!1}}}}p=g||(f&&f.startMs<l?f:null)||m||f}return p?{name:p.message,subtitle:p.subtitle||z("live.calendar",t),icon:"mdi:calendar-clock",color:"indigo",isActive:p.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"calendar"}}:null}if(a==="security_perimeter"){let o=(e.entities||[]).filter(d=>Ee(n,d,r));if(o.length===0)return null;let s=o.filter(d=>{let l=n.states[d]?.state;return l==="on"||l==="unlocked"||l==="open"}),c=s.length>0;return{name:e.name||z("live.perimeter",t),subtitle:c?z("live.perimeter_open",t,{count:s.length}):z("live.perimeter_clear",t),icon:c?"mdi:shield-alert":"mdi:shield-check",color:c?"red":"green",isActive:c,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="security_presence"){let o=(e.entities||[]).filter(d=>Ee(n,d,r));if(o.length===0)return null;let s=o.filter(d=>n.states[d]?.state==="on"),c=s.length>0;return{name:e.name||z("live.presence",t),subtitle:c?z("live.presence_active",t,{count:s.length}):z("live.presence_quiet",t),icon:c?"mdi:motion-sensor":"mdi:motion-sensor-off",color:c?"amber":"neutral",isActive:c,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:s.length===1?{type:"more-info",entityId:s[0]}:void 0}}if(a==="indoor_air"){let o=(e.entities||[]).filter(p=>Ee(n,p,r));if(o.length===0)return null;let s=Number(e.pm25_threshold??25),c=Number(e.co2_threshold??1e3),d=Number(e.humidity_threshold??72),l=(e.fan_entities||[]).filter(p=>Ee(n,p,r)),h=null;for(let p of o){let g=n.states[p],m=Number(g?.state);if(Number.isNaN(m))continue;let f=String(g.attributes?.device_class||"").toLowerCase(),b=0,y="",v="mdi:air-filter",w="orange";if(f==="pm25"&&m>=s?(b=3+m/s,y=z("live.high_pm25",t,{value:Math.round(m)}),v="mdi:air-filter",w=m>=s*2?"red":"orange"):f==="carbon_dioxide"&&m>=c?(b=3+m/c,y=z("live.high_co2",t,{value:Math.round(m)}),v="mdi:molecule-co2",w=m>=c*1.5?"red":"orange"):f==="aqi"&&m>=100?(b=3+m/100,y=z("live.high_aqi",t,{value:Math.round(m)}),v="mdi:air-filter",w=m>=150?"red":"orange"):f==="humidity"&&m>=d&&(b=1+m/d,y=z("live.high_humidity",t,{value:Math.round(m)}),v="mdi:water-percent-alert",w=m>=d+10?"orange":"blue"),b>0&&(!h||b>h.severity)){let x=n.entities?.[p],_=Ei(n,x),S=_&&n.areas?.[_]?.name||"";h={sensorId:p,areaId:_,name:S||g.attributes?.friendly_name||z("live.indoor_air",t),subtitle:y,icon:v,color:w,severity:b}}}if(!h)return null;let u=null;return h.areaId&&(u=l.find(p=>Ei(n,n.entities?.[p])===h.areaId&&n.states[p]?.state==="off")||null),{name:h.name,subtitle:h.subtitle,icon:h.icon,color:h.color,isActive:!0,tapAction:h.areaId?{type:"navigate",navigationPath:`room_${h.areaId}`}:{type:"more-info",entityId:h.sensorId},holdAction:u?{type:"service",performAction:"fan.turn_on",target:{entity_id:u},toastMessage:z("toast.turned_on",t,{name:n.states[u]?.attributes?.friendly_name||u})}:{type:"more-info",entityId:h.sensorId}}}if(a==="active_appliances"){let o=(e.entities||[]).filter(h=>Ee(n,h,r));if(o.length===0)return null;let s=[];for(let h of o){let u=h.split(".")[0],p=n.states[h],g=String(p?.state||"").toLowerCase();if(!(u==="fan"&&g==="on"||u==="vacuum"&&["cleaning","returning"].includes(g)||u==="lawn_mower"&&["mowing","returning"].includes(g)))continue;let f=n.entities?.[h],b=Ei(n,f),y="live.appliance_running";g==="cleaning"?y="live.appliance_cleaning":g==="mowing"?y="live.appliance_mowing":g==="returning"&&(y="live.appliance_returning");let v="mdi:air-purifier";u==="vacuum"?v="mdi:robot-vacuum":u==="lawn_mower"&&(v="mdi:robot-mower"),s.push({entityId:h,domain:u,areaId:b,name:p.attributes?.friendly_name||h,icon:p.attributes?.icon||v,subtitle:z(y,t)})}if(s.length===0)return null;let c=s[0],d=s.length===1,l;return d&&(l={type:"service",performAction:c.domain==="fan"?"fan.turn_off":c.domain==="vacuum"?"vacuum.return_to_base":"lawn_mower.dock",target:{entity_id:c.entityId},toastMessage:z("toast.turned_off",t,{name:c.name})}),{name:d?c.name:z("live.appliances",t),subtitle:d?c.subtitle:z("live.appliances_active_count",t,{count:s.length}),icon:c.icon,color:"teal",isActive:!0,tapAction:d&&c.areaId?{type:"navigate",navigationPath:`room_${c.areaId}`}:d?{type:"more-info",entityId:c.entityId}:{type:"navigate",navigationPath:"climate"},holdAction:l}}if(a==="system_attention"){let o=Number(e.low_battery_threshold??20),s=e.show_updates!==!1,c=e.show_unavailable!==!1,d=new Set(e.excluded_devices||[]),l=new Set(e.excluded_areas||[]),h=new Set(e.excluded_labels||[]),u=0,p=100,g=0,m=0,f=!1;for(let[v,w]of Object.entries(n.states||{})){if(r.has(v))continue;let x=n.entities?.[v];if(x&&(x.hidden===!0||x.hidden_by!=null||x.disabled_by!=null))continue;let _=Ci(n,x?.device_id);if(_.some(A=>A.disabled_by!=null||d.has(A.id)))continue;let S=x?.area_id||_.find(A=>A.area_id)?.area_id||null;if(S&&l.has(S)||h.size>0&&[...Array.isArray(x?.labels)?x.labels:[],..._.flatMap(R=>Array.isArray(R.labels)?R.labels:[])].some(R=>h.has(R)))continue;let C=w?.state,E=w?.attributes?.device_class;if(c&&C==="unavailable"&&(m+=1),s&&v.startsWith("update.")&&C==="on"&&(g+=1),v.startsWith("sensor.")&&E==="battery"){let A=Number(C);!Number.isNaN(A)&&A<=o&&(u+=1,A<p&&(p=Math.round(A)))}else v.startsWith("binary_sensor.")&&E==="battery"&&C==="on"&&(u+=1,p=Math.min(p,o));v.startsWith("sensor.")&&v.includes("backup")&&v.includes("manager_state")&&C==="error"&&(f=!0)}let b=(u>0?1:0)+(g>0?1:0)+(m>0?1:0)+(f?1:0);if(b===0)return null;if(b===1)return u>0?{name:z("live.low_battery",t),subtitle:u===1?z("live.low_battery_single",t,{level:p}):z("live.low_battery_multi",t,{count:u,level:p}),icon:"mdi:battery-alert",color:"red",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_batteries"},holdAction:{type:"navigate",navigationPath:"system"}}:g>0?{name:z("live.updates",t),subtitle:z("live.updates_ready",t,{count:g}),icon:"mdi:update",color:"blue",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_updates"},holdAction:{type:"navigate",navigationPath:"system"}}:m>0?{name:z("live.unavailable",t),subtitle:z("live.unavailable_count",t,{count:m}),icon:"mdi:cloud-off-outline",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_unavailable"},holdAction:{type:"navigate",navigationPath:"system"}}:{name:z("live.backup_issue",t),subtitle:z("live.backup_error",t),icon:"mdi:cloud-alert-outline",color:"red",isActive:!0,tapAction:{type:"navigate",navigationPath:"/config/backup"}};let y=u+g+m+(f?1:0);return{name:z("live.system",t),subtitle:z("live.system_attention_count",t,{count:y}),icon:"mdi:alert-circle-outline",color:u>0||f?"red":"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:"system"}}}if(a==="alerts"){let s=(e.entities||[]).filter(h=>Ee(n,h,r)).filter(h=>n.states[h]?.state==="on");if(s.length===0)return null;let c=s.length===1?s[0]:null,d=z("live.alert",t),l=z("live.alerts_count",t,{count:s.length});if(c){let h=n.entities?.[c],u=Ci(n,h?.device_id),p=h?.area_id||u.find(f=>f.area_id)?.area_id||null,g=p&&n.areas?.[p]?.name?n.areas[p].name:"",m=n.states[c]?.attributes?.friendly_name||z("live.alert",t);d=m,g&&!m.toLowerCase().includes(g.toLowerCase())&&(l=g)}return{name:d,subtitle:l,icon:"mdi:alert-circle",color:"red",isActive:!0,tapAction:c?{type:"more-info",entityId:c}:{type:"navigate",navigationPath:e.navigation_path||"security"}}}return null}_resolveItems(){let e=Array.isArray(this._config.items)?this._config.items:[],t=this._hass,r=Pn(this._config,t),n=new Set(this._config.excluded_entities||[]),a=[];for(let o=0;o<e.length;o+=1){let s=e[o];if(!s)continue;if(typeof s=="object"&&s.kind){let v=this._resolveDynamicItem(s,r,n);v&&a.push({index:a.length,itemKey:`${s.kind}:${s.entity||o}`,...v});continue}let c=typeof s=="string"?{entity:s}:{...s||{}},d=c.entity||null;if(d&&t?.states&&!Ee(t,d,n))continue;let l=d?t?.states?.[d]:null,h=d?d.split(".")[0]:"",u=c.name||l?.attributes?.friendly_name||d||`Action ${o+1}`,p=c.icon||l?.attributes?.icon||Vs(h),g=!!(l&&(l.state==="on"||l.state==="playing"||l.state==="open"||c.active_state&&l.state===c.active_state)),m=h==="scene"?"purple":h==="light"?"amber":"primary",f=c.color||m,b;c.navigation_path?b={type:"navigate",navigationPath:c.navigation_path}:c.perform_action?b={type:"service",performAction:c.perform_action,target:c.target||null,data:c.data||null}:c.select_option&&d?b={type:"service",performAction:`${h}.select_option`,target:{entity_id:d},data:{option:c.select_option}}:d&&(b={type:"entity_default",entityId:d,domain:h,label:u});let y;c.hold_navigation_path?y={type:"navigate",navigationPath:c.hold_navigation_path}:c.hold_perform_action?y={type:"service",performAction:c.hold_perform_action,target:c.hold_target||null,data:c.hold_data||null}:d&&(y={type:"more-info",entityId:d}),a.push({index:a.length,itemKey:d||c.navigation_path||`static:${o}`,entityId:d,domain:h,name:u,subtitle:c.subtitle||"",icon:p,color:f,isActive:g,tapAction:b,holdAction:y})}return a}_computeSignature(){let e=Pn(this._config,this._hass),r=this._resolveItems().map(n=>`${n.index}:${n.name}:${n.subtitle||""}:${n.color}:${n.icon}:${n.isActive?1:0}`).join("|");return`${e}#${this._config.layout}#${this._config.card_surface?1:0}#${r}`}_runAction(e,t="light"){if(e){if(qs(t),e.type==="navigate"){Us(e.navigationPath);return}if(e.type==="more-info"){Gs(this,e.entityId);return}if(this._hass){if(e.type==="pause_all_media"){let r=e.entityIds||[],n=[],a=[];for(let o of r){let s=this._hass.states?.[o];s?.attributes?.device_class==="tv"&&s.state==="on"?n.push(o):a.push(o)}a.length>0&&this._hass.callService("media_player","media_pause",{entity_id:a}),n.length>0&&this._hass.callService("media_player","turn_off",{entity_id:n});return}if(e.type==="service"&&e.performAction){let[r,n]=String(e.performAction).split(".");r&&n&&(this._hass.callService(r,n,{...e.target?e.target:{},...e.data?e.data:{}}),e.toastMessage&&Ti(this,e.toastMessage,4e3));return}if(e.type==="entity_default"&&e.entityId){let r=e.domain,n=Pn(this._config,this._hass),a=e.label||this._hass.states?.[e.entityId]?.attributes?.friendly_name||e.entityId;r==="scene"?(this._hass.callService("scene","turn_on",{entity_id:e.entityId}),Ti(this,z("toast.action_sent",n,{name:a}),3e3)):r==="script"?(this._hass.callService("script","turn_on",{entity_id:e.entityId}),Ti(this,z("toast.action_sent",n,{name:a}),3e3)):r==="button"?(this._hass.callService("button","press",{entity_id:e.entityId}),Ti(this,z("toast.action_sent",n,{name:a}),3e3)):this._hass.callService("homeassistant","toggle",{entity_id:e.entityId})}}}}_bindInteractionHandlers(e){this.shadowRoot.querySelectorAll("[data-item-index]").forEach(t=>{let r=Number(t.getAttribute("data-item-index")),n=e[r];if(!n)return;let a=null,o=!1,s=0,c=0,d=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};t.addEventListener("pointerdown",l=>{l.button!==0||!n.holdAction||(o=!1,s=l.clientX,c=l.clientY,d(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,o=!0,this._runAction(n.holdAction,"medium")},520))}),t.addEventListener("pointermove",l=>{this._holdTimerId!==null&&(Math.abs(l.clientX-s)>10||Math.abs(l.clientY-c)>10)&&d()}),t.addEventListener("pointerup",d),t.addEventListener("pointercancel",d),t.addEventListener("pointerleave",d),t.addEventListener("contextmenu",l=>{n.holdAction&&l.preventDefault()}),t.addEventListener("click",l=>{if(o){l.preventDefault(),l.stopPropagation(),o=!1;return}this._runAction(n.tapAction,"light")})})}_render(){if(!this.shadowRoot)return;let e=this.isConnected?this.getBoundingClientRect().height:0,t=this._prevItemKeys,r=this._resolveItems(),n=this._config.layout==="grid",a=this._config.card_surface===!0;if(this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this.style.transition="",this.style.height="",this.style.overflow="",r.length===0){this._prevItemKeys=new Set,this.style.display="none",this.shadowRoot.innerHTML="";return}this.style.display="block";let o=this._connectedAtMs>0&&Date.now()-this._connectedAtMs>1e3,s=r.map(u=>{let p=Xr[u.color]||Xr.primary,g=u.isActive?`background: ${p.activeBg}; border-color: ${p.activeBorder};`:"",m=`color: ${p.fg};`,b=o&&t.size>0&&u.itemKey&&!t.has(u.itemKey)?"tile-enter":"";if(n){let y=`background: ${p.iconBg}; color: ${p.fg};`,v=u.subtitle?`<span class="grid-subtitle">${Jt(u.subtitle)}</span>`:"";return`
            <button
              type="button"
              class="launcher-tile ${u.isActive?"active":""} ${b}"
              data-item-index="${u.index}"
              style="${g}"
              aria-pressed="${u.isActive?"true":"false"}"
            >
              <span class="tile-icon-badge" style="${y}">
                <ha-icon icon="${Jt(u.icon)}"></ha-icon>
              </span>
              <span class="tile-text">
                <span class="grid-title">${Jt(u.name)}</span>
                ${v}
              </span>
            </button>
          `}return`
          <button
            type="button"
            class="launcher-pill ${u.isActive?"active":""} ${b}"
            data-item-index="${u.index}"
            style="${g}"
            aria-pressed="${u.isActive?"true":"false"}"
          >
            <ha-icon icon="${Jt(u.icon)}" style="${m}"></ha-icon>
            <span class="pill-label">${Jt(u.name)}</span>
          </button>
        `}).join("");this._prevItemKeys=new Set(r.map(u=>u.itemKey).filter(Boolean));let c=this._config.title?`<div class="launcher-title">${Jt(this._config.title)}</div>`:"",d=n?"launcher-grid":`pill-strip ${this._config.wrap_on_desktop!==!1?"wrap-desktop":""}`,l=`
      ${c}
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
      ${a?`<ha-card>${l}</ha-card>`:`<div class="frameless-wrapper">${l}</div>`}
    `;let h=this.shadowRoot.querySelector(".pill-strip");if(h){let u=()=>{let p=h.scrollLeft>4,g=h.scrollLeft+h.clientWidth<h.scrollWidth-4;h.classList.toggle("has-more-left",p),h.classList.toggle("has-more-right",g)};h.addEventListener("scroll",u,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(u).observe(h),window.requestAnimationFrame(u)}if(this._bindInteractionHandlers(r),o&&e>0&&this.isConnected){let u=this.getBoundingClientRect().height;u>0&&Math.abs(u-e)>4&&(this.style.height=`${e}px`,this.style.overflow="hidden",this.offsetHeight,this.style.transition="height 260ms cubic-bezier(0.2, 0, 0, 1)",this.style.height=`${u}px`,this._heightAnimTimerId=window.setTimeout(()=>{this._heightAnimTimerId=null,this.style.transition="",this.style.height="",this.style.overflow=""},280))}}};customElements.get("mj-quick-launcher-card")||customElements.define("mj-quick-launcher-card",Rn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-quick-launcher-card")||window.customCards.push({type:"mj-quick-launcher-card",name:"MJ Quick launcher",description:"Native-look frameless quick launcher pills and dynamic live status grid.",preview:!0});var Dn={en:{"card.name":"MJ Scene card","card.description":"Native scene card with live extracted light-color gradient and palette dots.","meta.lights_count":"{count} lights","meta.activated":"Activated","toast.activated":"Scene activated: {name}","editor.entity":"Scene entity","editor.name":"Name (optional)","editor.subtitle":"Subtitle (optional)","editor.icon":"Icon (optional)"},da:{"card.name":"MJ Scenekort","card.description":"Scenekort i native stil med automatisk farvegradient og farvepalet fra scenens lys.","meta.lights_count":"{count} lys","meta.activated":"Aktiveret","toast.activated":"Scene aktiveret: {name}","editor.entity":"Scene-entitet","editor.name":"Navn (valgfrit)","editor.subtitle":"Undertitel (valgfrit)","editor.icon":"Ikon (valgfrit)"}},di=new Map,Ai=new Map,ci=[[156,39,176],[92,107,192]];function On(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Mi(i,e="en",t={}){let n=(Dn[e]||Dn.en)[i]??Dn.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return n}function jn(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Qr(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Ys(i){let e=Math.max(1500,Math.min(8e3,Number(i)||3e3))/100,t,r,n;return e<=66?(t=255,r=99.4708025861*Math.log(e)-161.1195681661,n=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),r=288.1221695283*Math.pow(e-60,-.0755148492),n=255),[Math.round(Math.max(0,Math.min(255,t))),Math.round(Math.max(0,Math.min(255,r))),Math.round(Math.max(0,Math.min(255,n)))]}function Xs(i,e){let t=(Number(i)%360+360)%360,r=Math.max(0,Math.min(100,Number(e)))/100,n=1,a=n*r,o=a*(1-Math.abs(t/60%2-1)),s=n-a,c=0,d=0,l=0;return t<60?[c,d,l]=[a,o,0]:t<120?[c,d,l]=[o,a,0]:t<180?[c,d,l]=[0,a,o]:t<240?[c,d,l]=[0,o,a]:t<300?[c,d,l]=[o,0,a]:[c,d,l]=[a,0,o],[Math.round((c+s)*255),Math.round((d+s)*255),Math.round((l+s)*255)]}function Jr(i){if(!i||i.state!=="on")return null;let e=i.rgb_color;if(Array.isArray(e)&&e.length===3)return[Number(e[0]),Number(e[1]),Number(e[2])];let t=i.hs_color;if(Array.isArray(t)&&t.length===2)return Xs(t[0],t[1]);let r=i.color_temp_kelvin;return r!=null&&!Number.isNaN(Number(r))?Ys(r):[255,193,7]}function Zr(i){return Math.max(i[0],i[1],i[2])-Math.min(i[0],i[1],i[2])}function Qs(i,e){return Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2])}function ea(i,e=4){let t=[...i].sort((n,a)=>Zr(a)-Zr(n)),r=[];for(let n of t)if(!r.some(a=>Qs(a,n)<46)&&(r.push(n),r.length>=e))break;return r}function et(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function Js(i){let e=i&&i.length>0?i:ci;return e.length===1?`radial-gradient(circle at 18% 20%, ${et(e[0],.28)} 0%, ${et(e[0],.08)} 60%, transparent 100%)`:e.length===2?[`radial-gradient(circle at 12% 18%, ${et(e[0],.3)} 0%, transparent 65%)`,`radial-gradient(circle at 88% 82%, ${et(e[1],.28)} 0%, transparent 65%)`,`linear-gradient(135deg, ${et(e[0],.14)} 0%, ${et(e[1],.14)} 100%)`].join(", "):e.length===3?[`radial-gradient(circle at 12% 18%, ${et(e[0],.3)} 0%, transparent 58%)`,`radial-gradient(circle at 88% 22%, ${et(e[1],.26)} 0%, transparent 58%)`,`radial-gradient(circle at 52% 92%, ${et(e[2],.26)} 0%, transparent 62%)`].join(", "):[`radial-gradient(circle at 10% 15%, ${et(e[0],.3)} 0%, transparent 54%)`,`radial-gradient(circle at 90% 15%, ${et(e[1],.28)} 0%, transparent 54%)`,`radial-gradient(circle at 88% 90%, ${et(e[2],.26)} 0%, transparent 54%)`,`radial-gradient(circle at 12% 90%, ${et(e[3],.26)} 0%, transparent 54%)`].join(", ")}function Zs(i){if(di.has(i))return di.get(i);try{let e=window.localStorage.getItem(`mj_scene_palette_v1:${i}`);if(e){let t=JSON.parse(e);if(t&&Array.isArray(t.colors))return di.set(i,t),t}}catch{}return null}function el(i,e){di.set(i,e);try{window.localStorage.setItem(`mj_scene_palette_v1:${i}`,JSON.stringify(e))}catch{}}var Bn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._palette=null,this._onLightsCount=null,this._activatedFlash=!1,this._flashTimer=null,this._holdTimerId=null,this._lastRenderSignature=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._flashTimer!==null&&(window.clearTimeout(this._flashTimer),this._flashTimer=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:["scene","script"]}}},{name:"name",selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{name:"icon",selector:{icon:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Mi(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(n=>n.startsWith("scene."))||"",name:"",subtitle:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-scene-card");this._config={name:"",subtitle:"",icon:"",colors:null,...e},this._palette=null,this._onLightsCount=null,this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;this._ensurePaletteLoaded();let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 1}getGridOptions(){return{columns:6,min_columns:4}}async _ensurePaletteLoaded(){let e=this._hass,t=this._config.entity,r=e?.states?.[t];if(!r)return;if(Array.isArray(this._config.colors)&&this._config.colors.length>0){this._palette=this._config.colors;return}let n=r.attributes?.id;if(!n||!t.startsWith("scene.")||typeof e.callApi!="function")return;let a=r.last_updated||r.state||"0",o=`${n}:${a}`,s=Zs(o);if(s){(this._palette!==s.colors||this._onLightsCount!==s.onCount)&&(this._palette=s.colors,this._onLightsCount=s.onCount,this._lastRenderSignature="",this._render());return}if(Ai.has(o)){let l=await Ai.get(o);l&&(this._palette=l.colors,this._onLightsCount=l.onCount,this._lastRenderSignature="",this._render());return}let c=(async()=>{try{let h=(await e.callApi("GET",`config/scene/config/${n}`))?.entities||{},u=[],p=0;for(let[f,b]of Object.entries(h))if(f.startsWith("light.")&&b?.state==="on"){p+=1;let y=Jr(b);y&&u.push(y)}let g=ea(u,4),m={colors:g.length>0?g:ci,onCount:p};return el(o,m),m}catch{let l={colors:ci,onCount:null};return di.set(o,l),l}finally{Ai.delete(o)}})();Ai.set(o,c);let d=await c;d&&(this._palette=d.colors,this._onLightsCount=d.onCount,this._lastRenderSignature="",this._render())}_resolvePaletteFallback(){if(this._palette&&this._palette.length>0)return this._palette;let e=this._hass?.states?.[this._config.entity],t=Array.isArray(e?.attributes?.entity_id)?e.attributes.entity_id:[],r=[];for(let a of t){if(!a.startsWith("light."))continue;let o=this._hass?.states?.[a];if(o?.state==="on"){let s=Jr({state:"on",rgb_color:o.attributes?.rgb_color,hs_color:o.attributes?.hs_color,color_temp_kelvin:o.attributes?.color_temp_kelvin});s&&r.push(s)}}let n=ea(r,4);return n.length>0?n:ci}_computeSignature(){let e=On(this._config,this._hass),t=this._hass?.states?.[this._config.entity],r=(this._palette||[]).map(n=>n.join(",")).join("|");return`${e}|${t?.attributes?.friendly_name||""}|${t?.attributes?.icon||""}|${r}|${this._onLightsCount}|${this._activatedFlash?1:0}`}_activateScene(){if(!this._hass||!this._config.entity)return;Qr("light");let e=this._config.entity.split(".")[0];this._hass.callService(e==="script"?"script":"scene","turn_on",{entity_id:this._config.entity});let t=On(this._config,this._hass),r=this._config.name||this._hass.states?.[this._config.entity]?.attributes?.friendly_name||this._config.entity;this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Mi("toast.activated",t,{name:r}),duration:3e3},bubbles:!0,composed:!0})),this._activatedFlash=!0,this._lastRenderSignature="",this._render(),this._flashTimer!==null&&window.clearTimeout(this._flashTimer),this._flashTimer=window.setTimeout(()=>{this._flashTimer=null,this._activatedFlash=!1,this._lastRenderSignature="",this._render()},1400)}_openMoreInfo(){Qr("medium"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot)return;let e=On(this._config,this._hass),t=this._hass?.states?.[this._config.entity]||null,r=this._config.name||t?.attributes?.friendly_name||this._config.entity,n=this._config.icon||t?.attributes?.icon||(this._config.entity.startsWith("script.")?"mdi:play-circle-outline":"mdi:palette-outline"),a=this._resolvePaletteFallback(),o=a[0]||ci[0],s=Js(a),c=et(o,this._activatedFlash?.65:.34),d=this._config.subtitle||"";this._activatedFlash?d=Mi("meta.activated",e):!d&&this._onLightsCount!==null&&this._onLightsCount>0&&(d=Mi("meta.lights_count",e,{count:this._onLightsCount}));let l=a.slice(0,4).map(b=>`<span class="swatch-dot" style="background: rgb(${b[0]}, ${b[1]}, ${b[2]}); box-shadow: 0 0 6px ${et(b,.55)};"></span>`).join("");this.shadowRoot.innerHTML=`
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
          border-color: ${c};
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
            <ha-icon icon="${jn(n)}"></ha-icon>
          </span>
          <span class="swatch-row" aria-hidden="true">${l}</span>
        </div>
        <div class="text-block">
          <span class="scene-name">${jn(r)}</span>
          ${d?`<span class="scene-subtitle">${jn(d)}</span>`:""}
        </div>
      </ha-card>
    `;let h=this.shadowRoot.getElementById("scene-surface");if(!h)return;let u=null,p=!1,g=0,m=0,f=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};h.addEventListener("pointerdown",b=>{b.button===0&&(p=!1,g=b.clientX,m=b.clientY,f(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,p=!0,this._openMoreInfo()},520))}),h.addEventListener("pointermove",b=>{u!==null&&(Math.abs(b.clientX-g)>10||Math.abs(b.clientY-m)>10)&&f()}),h.addEventListener("pointerup",f),h.addEventListener("pointercancel",f),h.addEventListener("pointerleave",f),h.addEventListener("contextmenu",b=>b.preventDefault()),h.addEventListener("click",b=>{if(p){b.preventDefault(),b.stopPropagation(),p=!1;return}this._activateScene()})}};customElements.get("mj-scene-card")||customElements.define("mj-scene-card",Bn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-scene-card")||window.customCards.push({type:"mj-scene-card",name:"MJ Scene card",description:"Native scene card with live extracted light-color gradient background and palette dots.",preview:!0});var Hn={en:{"card.name":"MJ Sensors card","card.description":"Filterable sensor directory embedding native HA tile cards with trend graphs and device names.","filter.all":"All","filter.temperature":"Temperature","filter.illuminance":"Illuminance","filter.humidity":"Humidity","filter.air_quality":"Air quality","filter.power_energy":"Power & energy","filter.battery":"Battery","filter.other":"Other","sort.by_area":"By area","sort.by_value":"Highest first","group.other_areas":"Other sensors","empty.no_sensors":"No sensors match this filter","search.placeholder":"Search sensors...","search.toggle":"Search sensors","search.clear":"Clear search","editor.show_filters":"Show device class filters","editor.include_vehicles":"Include vehicle sensors"},da:{"card.name":"MJ Sensorkort","card.description":"Filtrerbar sensoroversigt med \xE6gte HA tile-kort, trend-grafer og enhedsnavne.","filter.all":"Alle","filter.temperature":"Temperatur","filter.illuminance":"Lysniveau","filter.humidity":"Fugtighed","filter.air_quality":"Luftkvalitet","filter.power_energy":"Str\xF8m & energi","filter.battery":"Batteri","filter.other":"\xD8vrige","sort.by_area":"Efter rum","sort.by_value":"H\xF8jest f\xF8rst","group.other_areas":"\xD8vrige sensorer","empty.no_sensors":"Ingen sensorer matcher dette filter","search.placeholder":"S\xF8g i sensorer...","search.toggle":"S\xF8g i sensorer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis device class-filtre","editor.include_vehicles":"Medtag bilsensorer"}},tl=["all","temperature","illuminance","humidity","air_quality","power_energy","battery","other"],il=new Set(["aqi","pm25","pm10","carbon_dioxide","carbon_monoxide","volatile_organic_compounds","volatile_organic_compounds_parts","nitrogen_dioxide","ozone"]),nl=new Set(["power","energy","current","voltage","apparent_power","reactive_power","monetary"]),qn={temperature:{haColor:"red",icon:"mdi:thermometer",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.14)"},illuminance:{haColor:"purple",icon:"mdi:brightness-6",color:"var(--purple-color, #ab47bc)",bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)"},humidity:{haColor:"light-blue",icon:"mdi:water-percent",color:"var(--info-color, #03a9f4)",bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.14)"},air_quality:{haColor:"teal",icon:"mdi:air-filter",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"},power_energy:{haColor:"amber",icon:"mdi:flash",color:"var(--state-light-active-color, #ffc107)",bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)"},battery:{haColor:"green",icon:"mdi:battery",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"},other:{haColor:"primary",icon:"mdi:eye-outline",color:"var(--primary-color, #03a9f4)",bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)"}},ta="mj_sensors_filter_v1",ia="mj_sensors_sort_v1",Fn=null;function na(){if(!Fn)if(typeof window.loadCardHelpers=="function")Fn=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return Fn}function rl(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function ui(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function $t(i,e="en"){return(Hn[e]||Hn.en)[i]??Hn.en[i]??i}function je(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function zn(i,e){let t=String(i||"").trim();if(!e||!t)return t;if(t.toLowerCase().startsWith(e.toLowerCase())){let r=t.slice(e.length).replace(/^[\s\-–:]+/,"").trim();if(r)return r.charAt(0).toUpperCase()+r.slice(1)}return t}function al(i){let e=String(i||"").toLowerCase();return e==="temperature"?"temperature":e==="illuminance"?"illuminance":e==="humidity"?"humidity":il.has(e)?"air_quality":nl.has(e)?"power_energy":e==="battery"?"battery":"other"}function ol(i,e){let t=[],r=new Set,n=e;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;t.push(a),n=a.parent_device_id||a.via_device_id_parent||null}return t}function sl(i){return i===null?qn.battery:i<=20?{haColor:"red",icon:"mdi:battery-alert",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"}:i<=45?{haColor:"amber",icon:"mdi:battery-medium",color:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"}:{haColor:"green",icon:"mdi:battery-high",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"}}function ll(i,e="en"){let t=new Date(i);if(Number.isNaN(t.getTime()))return i;let r=String(t.getHours()).padStart(2,"0"),n=String(t.getMinutes()).padStart(2,"0"),a=`${r}:${n}`,o=new Date,s=new Date(o.getFullYear(),o.getMonth(),o.getDate()).getTime(),c=new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),d=Math.round((c-s)/864e5);if(d===0)return a;if(d===-1)return e==="da"?`I g\xE5r ${a}`:`Yesterday ${a}`;if(d===1)return e==="da"?`I morgen ${a}`:`Tomorrow ${a}`;try{let l=e==="da"?"da-DK":"en-GB";return`${new Intl.DateTimeFormat(l,{day:"numeric",month:"short"}).format(t)} ${a}`}catch{return`${t.getDate()}/${t.getMonth()+1} ${a}`}}function ra(i,e="en"){let t=i?.state,r=i?.attributes?.unit_of_measurement||"",n=String(i?.attributes?.device_class||"").toLowerCase();if(t==null||t==="unknown"||t==="unavailable")return{display:String(t||"\u2014"),numeric:null};let a=String(t).trim();if(n==="timestamp"||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a))return{display:ll(a,e),numeric:null};let o=Number(a);if(!Number.isNaN(o)&&a!==""){let d;return r==="%"||r==="lx"||Math.abs(o)>=100?d=String(Math.round(o)):d=String(Number(o.toFixed(1))),{display:r==="%"?`${d}%`:`${d} ${r}`.trim(),numeric:o}}let s=a.replace(/_/g," ");return{display:s.length>0&&s===s.toLowerCase()?s.charAt(0).toUpperCase()+s.slice(1):s,numeric:null}}var Vn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._cardHelpers=null,this._tileCache=new Map,this._activeFilter=this._readStorage(ta,"all"),this._sortMode=this._readStorage(ia,"area"),this._searchOpen=!1,this._searchQuery="",this._lastLayoutSignature="",this._hassThrottleTimer=null}connectedCallback(){this._cardHelpers||na().then(e=>{e&&!this._cardHelpers&&(this._cardHelpers=e,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))})}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}},{name:"include_vehicles",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return $t(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0,include_vehicles:!1}}setConfig(e){this._config={show_filters:!0,include_vehicles:!1,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastLayoutSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(this.shadowRoot){this.shadowRoot.querySelectorAll(".tile-slot").forEach(r=>{let n=r.firstElementChild;n&&"hass"in n&&(n.hass=e)});let t=ui(this._config,e);this.shadowRoot.querySelectorAll(".metric-row-val[data-entity-id]").forEach(r=>{let n=r.getAttribute("data-entity-id"),a=n?e.states?.[n]:null;if(a){let{display:o}=ra(a,t);r.textContent!==o&&(r.textContent=o)}})}if(!this._lastLayoutSignature){this._lastLayoutSignature=this._computeLayoutSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeLayoutSignature();t!==this._lastLayoutSignature&&(this._lastLayoutSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectSensors(){let e=this._hass;if(!e?.states||!e?.entities)return[];let t=new Set(this._config.excluded_entities||[]),r=new Set(this._config.excluded_areas||[]),n=new Set(this._config.excluded_labels||[]),a=new Map;Object.values(e.areas||{}).forEach((c,d)=>{c?.area_id&&a.set(c.area_id,d)});let o=new Map;Object.values(e.floors||{}).forEach((c,d)=>{c?.floor_id&&o.set(c.floor_id,d)});let s=[];for(let[c,d]of Object.entries(e.entities)){if(!c.startsWith("sensor.")||t.has(c)||d?.hidden===!0||d?.hidden_by!=null||d?.disabled_by!=null||d?.entity_category==="diagnostic"||d?.entity_category==="config")continue;let l=[],h=d?.device_id||null,u=new Set;for(;h&&!u.has(h)&&l.length<6;){u.add(h);let F=e.devices?.[h];if(!F)break;l.push(F),h=F.parent_device_id||null}let p=l[0]||null,g=l[l.length-1]||p;if(l.some(F=>F.disabled_by!=null))continue;let m=[...Array.isArray(d?.labels)?d.labels:[],...l.flatMap(F=>Array.isArray(F.labels)?F.labels:[])];if(m.some(F=>n.has(F))||this._config.include_vehicles!==!0&&m.some(F=>String(F).toLowerCase().includes("vehicle")))continue;let f=l.find(F=>F.area_id)?.area_id||null,b=d?.area_id||f;if(b&&r.has(b))continue;let y=e.states[c];if(!y||y.state==="unknown"||y.state==="unavailable")continue;let v=y.attributes?.device_class||"",w=al(v),{display:x,numeric:_}=ra(y,ui(this._config,e)),S=_!==null&&!!(y.attributes?.unit_of_measurement||y.attributes?.state_class),C=b?e.areas?.[b]:null,E=C?.name||"",A=C?.floor_id&&o.has(C.floor_id)?o.get(C.floor_id):999,R=b&&a.has(b)?a.get(b):999,M=y.attributes?.friendly_name||c,$=d?.name||d?.original_name||M,O=zn($,E),B=g?.name_by_user||g?.name||p?.name_by_user||p?.name||"",Y=zn(B,E),J=w==="battery"?sl(_):qn[w]||qn.other;s.push({entityId:c,deviceId:g?.id||d?.device_id||"",name:O,deviceName:Y,friendlyName:M,areaId:b,areaName:E,floorRank:A,areaRank:R,category:w,display:x,numeric:_,hasGraph:S,icon:y.attributes?.icon||J.icon,haColor:J.haColor,color:J.color,bg:J.bg})}return s}_resolveTileTitle(e,t){let r=e.deviceName&&e.deviceName.length<=28?e.deviceName:e.name;return this._activeFilter!=="all"&&this._activeFilter!=="other"?t&&e.areaName?`${e.areaName} \xB7 ${r}`:r:t&&e.areaName?`${e.areaName} \xB7 ${r}`:r}_resolveDeviceHeaderAppearance(e,t,r){let n=this._hass,a=String(t||"").toLowerCase(),o=r[0]?.entityId?n?.entities?.[r[0].entityId]:null,s=String(o?.platform||"").toLowerCase();if(e&&n?.entities){let d=new Set,l=new Set,h="";for(let[u,p]of Object.entries(n.entities)){if(!p||p.disabled_by!=null||!ol(n,p.device_id).some(b=>b.id===e))continue;let m=u.split(".")[0];d.add(m);let f=n.states?.[u];if(m==="fan"&&(f?.attributes?.icon||p.icon)&&(h=f?.attributes?.icon||p.icon),m==="binary_sensor"){let b=f?.attributes?.device_class||"";b&&l.add(b)}}if(d.has("fan")){let u=a.includes("purifier")||a.includes("luftrenser")||a.includes("air");return{icon:h||(u?"mdi:air-purifier":"mdi:fan"),color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"}}if(d.has("climate"))return{icon:"mdi:thermostat",color:"#ef5350",bg:"rgba(239, 83, 80, 0.16)"};if(d.has("camera"))return{icon:"mdi:cctv",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("media_player"))return{icon:"mdi:speaker",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(d.has("light"))return{icon:"mdi:lightbulb",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(d.has("lock"))return{icon:"mdi:lock",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("cover"))return{icon:"mdi:window-shutter",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("vacuum"))return{icon:"mdi:robot-vacuum",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(d.has("lawn_mower"))return{icon:"mdi:robot-mower",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(l.has("presence")||l.has("occupancy")||l.has("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(l.has("door")||l.has("window")||l.has("opening"))return{icon:"mdi:door",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(d.has("device_tracker"))return{icon:"mdi:cellphone",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"}}if(s==="backup"||a.includes("backup"))return{icon:"mdi:cloud-check-outline",color:"#29b6f6",bg:"rgba(41, 182, 246, 0.16)"};if(a.includes("energi")||a.includes("energy")||a.includes("power")||a.includes("tariff")||r.every(d=>d.category==="power_energy"))return{icon:"mdi:lightning-bolt",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(a.includes("presence")||a.includes("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(a.includes("purifier")||a.includes("air quality"))return{icon:"mdi:air-purifier",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(a.includes("weather")||a.includes("vejr"))return{icon:"mdi:weather-partly-cloudy",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};let c=r[0];return{icon:c?.icon||"mdi:chip",color:c?.color||"var(--secondary-text-color)",bg:c?.bg||"rgba(127, 127, 127, 0.14)"}}_buildDeviceSensorCard(e,t){let r=document.createElement("div");r.className="device-sensor-card";let n={temperature:1,humidity:2,air_quality:3,illuminance:4,power_energy:5,other:6,battery:7},a=[...t].sort((d,l)=>(n[d.category]||9)-(n[l.category]||9)||d.name.localeCompare(l.name)),o=a.find(d=>d.deviceId)?.deviceId||null,s=this._resolveDeviceHeaderAppearance(o,e,a),c=a.map(d=>{let l=zn(d.name,e)||d.name;return`
          <button
            type="button"
            class="metric-row"
            data-entity-id="${je(d.entityId)}"
            title="${je(d.friendlyName)}"
          >
            <span class="metric-row-icon" style="color:${d.color};">
              <ha-icon icon="${je(d.icon)}"></ha-icon>
            </span>
            <span class="metric-row-label">${je(l)}</span>
            <span class="metric-row-val" data-entity-id="${je(d.entityId)}">${je(d.display)}</span>
          </button>
        `}).join("");return r.innerHTML=`
      <div class="device-card-head">
        <span class="device-card-badge" style="background:${s.bg}; color:${s.color};">
          <ha-icon icon="${je(s.icon)}"></ha-icon>
        </span>
        <span class="device-card-title">${je(e)}</span>
        <span class="device-card-count">${a.length}</span>
      </div>
      <div class="metric-list">${c}</div>
    `,r.querySelectorAll(".metric-row").forEach(d=>{d.addEventListener("click",()=>{let l=d.getAttribute("data-entity-id");l&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:l},bubbles:!0,composed:!0}))})}),r}_computeLayoutSignature(){let e=ui(this._config,this._hass),t=this._collectSensors(),r=this._sortMode==="value"?[...t].sort((n,a)=>(a.numeric??-1/0)-(n.numeric??-1/0)).map(n=>`${n.entityId}:${n.haColor}`).join("|"):t.map(n=>`${n.entityId}:${n.haColor}`).sort().join("|");return`${e}#${this._cardHelpers?1:0}#${this._activeFilter}#${this._sortMode}#${this._searchOpen?1:0}#${this._searchQuery}#${r}`}_getOrCreateNativeTile(e,t){if(!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function")return null;let r=this._resolveTileTitle(e,t),n=`${e.entityId}|${r}|${e.haColor}|${e.hasGraph?1:0}`,a=this._tileCache.get(n);if(!a){let o={type:"tile",entity:e.entityId,name:r,color:e.haColor};e.hasGraph&&(o.features_position="bottom",o.features=[{type:"trend-graph"}]);try{a=this._cardHelpers.createCardElement(o),this._tileCache.set(n,a)}catch{return null}}return this._hass&&(a.hass=this._hass),a}_createFallbackTile(e,t){let r=document.createElement("button");r.type="button",r.className="fallback-tile";let n=this._resolveTileTitle(e,t);return r.innerHTML=`
      <span class="fallback-icon" style="background: ${e.bg}; color: ${e.color};">
        <ha-icon icon="${je(e.icon)}"></ha-icon>
      </span>
      <div class="fallback-info">
        <span class="fallback-name">${je(n)}</span>
        <span class="fallback-value">${je(e.display)}</span>
      </div>
    `,r.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0}))}),r}_buildTileSlot(e,t){let r=document.createElement("div");r.className="tile-slot";let n=this._getOrCreateNativeTile(e,t)||this._createFallbackTile(e,t);return r.appendChild(n),r}_renderResultsInto(e,t,r){e.innerHTML="";let n=this._searchQuery.trim().toLowerCase(),a=t.filter(l=>this._activeFilter!=="all"&&l.category!==this._activeFilter?!1:n?l.name.toLowerCase().includes(n)||l.deviceName.toLowerCase().includes(n)||l.areaName.toLowerCase().includes(n)||l.friendlyName.toLowerCase().includes(n):!0);if(a.length===0){let l=document.createElement("div");l.className="empty-state",l.textContent=$t("empty.no_sensors",r),e.appendChild(l);return}if(this._sortMode==="value"){let l=[...a].sort((u,p)=>u.numeric!==null&&p.numeric!==null?p.numeric-u.numeric:u.numeric!==null?-1:p.numeric!==null?1:u.friendlyName.localeCompare(p.friendlyName)),h=document.createElement("div");h.className="sensor-grid";for(let u of l)h.appendChild(this._buildTileSlot(u,!0));e.appendChild(h);return}let o=[...a].sort((l,h)=>l.floorRank-h.floorRank||l.areaRank-h.areaRank||l.name.localeCompare(h.name)),s=new Map,c=!1;for(let l of o){let h=l.areaId?this._hass?.areas?.[l.areaId]:null,u=h?.floor_id?this._hass?.floors?.[h.floor_id]:null;u&&(c=!0);let p=u?.floor_id||"__other_floor__";s.has(p)||s.set(p,{floorId:u?.floor_id||null,floorTitle:u?.name||$t("group.other_areas",r),floorIcon:u?rl(u):"mdi:home-group",areas:new Map});let g=s.get(p),m=l.areaId||"__other__";if(!g.areas.has(m)){let f=h?.icon||"mdi:home-outline";g.areas.set(m,{title:l.areaName||$t("group.other_areas",r),icon:l.areaId?f:"mdi:home-group",isUnassigned:!l.areaId,items:[]})}g.areas.get(m).items.push(l)}let d=this._activeFilter==="all"&&this._sortMode==="area";for(let l of s.values()){let h=document.createElement("div");if(h.className="floor-section",c){let u=document.createElement("div");u.className="floor-heading",u.innerHTML=`<ha-icon icon="${je(l.floorIcon)}"></ha-icon><span>${je(l.floorTitle)}</span>`,h.appendChild(u)}for(let u of l.areas.values()){let p=document.createElement("div");if(p.className="area-group",!(c&&!l.floorId&&u.isUnassigned&&l.areas.size===1)){let f=document.createElement("div");f.className="group-heading",f.innerHTML=`<ha-icon icon="${je(u.icon)}"></ha-icon><span>${je(u.title)}</span>`,p.appendChild(f)}let m=document.createElement("div");if(m.className="sensor-grid",d){let f=new Map,b=[];for(let v of u.items)v.deviceId&&v.deviceName?(f.has(v.deviceId)||f.set(v.deviceId,{name:v.deviceName,items:[]}),f.get(v.deviceId).items.push(v)):b.push(v);let y=[];for(let v of f.values())v.items.length>=2?y.push(v):b.push(...v.items);y.sort((v,w)=>v.name.localeCompare(w.name));for(let v of y)m.appendChild(this._buildDeviceSensorCard(v.name,v.items));for(let v of b)m.appendChild(this._buildTileSlot(v,!1))}else for(let f of u.items)m.appendChild(this._buildTileSlot(f,!1));p.appendChild(m),h.appendChild(p)}e.appendChild(h)}}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=ui(this._config,this._hass),r=this._collectSensors();this._renderResultsInto(e,r,t)}_render(){if(!this.shadowRoot)return;this._cardHelpers||na().then(b=>{b&&!this._cardHelpers&&(this._cardHelpers=b,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))});let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),r=!!(t&&this.shadowRoot.activeElement===t),n=t?.selectionStart??null,a=t?.selectionEnd??null,o=ui(this._config,this._hass),s=this._collectSensors(),c=new Map;for(let b of s)c.set(b.category,(c.get(b.category)||0)+1);let d=tl.filter(b=>b==="all"||(c.get(b)||0)>0);d.includes(this._activeFilter)||(this._activeFilter="all");let l=this._config.show_filters!==!1?`
          <div class="toolbar">
            <div class="filter-strip">
              ${d.map(b=>{let y=b==="all"?s.length:c.get(b)||0;return`
                    <button type="button" class="filter-chip ${this._activeFilter===b?"active":""}" data-filter="${b}">
                      <span>${je($t(`filter.${b}`,o))}</span>
                      <span class="chip-count">${y}</span>
                    </button>
                  `}).join("")}
            </div>
            <div class="toolbar-actions">
              <button type="button" class="sort-btn" id="toggle-sort">
                <ha-icon icon="${this._sortMode==="value"?"mdi:sort-numeric-descending":"mdi:floor-plan"}"></ha-icon>
                <span>${je($t(this._sortMode==="value"?"sort.by_value":"sort.by_area",o))}</span>
              </button>
              <button
                type="button"
                class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                id="toggle-search"
                aria-label="${je($t("search.toggle",o))}"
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
                    value="${je(this._searchQuery)}"
                    placeholder="${je($t("search.placeholder",o))}"
                  />
                  <button type="button" class="search-clear" id="clear-search" aria-label="${je($t("search.clear",o))}">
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
        ${l}
        <div class="results-container"></div>
      </div>
    `;let h=this.shadowRoot.querySelector(".results-container");h&&this._renderResultsInto(h,s,o);let u=this.shadowRoot.querySelector(".filter-strip");if(u){e>0&&(u.scrollLeft=e);let b=()=>{let y=u.scrollLeft>4,v=u.scrollLeft+u.clientWidth<u.scrollWidth-4;u.classList.toggle("has-more-left",y),u.classList.toggle("has-more-right",v)};u.addEventListener("scroll",b,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(b).observe(u),window.requestAnimationFrame(()=>{e>0&&(u.scrollLeft=e),b()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(b=>{b.addEventListener("click",()=>{let y=b.getAttribute("data-filter")||"all";this._activeFilter=y,this._writeStorage(ta,y),this._lastLayoutSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-sort");p&&p.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"value":"area",this._writeStorage(ia,this._sortMode),this._lastLayoutSignature="",this._render()});let g=this.shadowRoot.getElementById("toggle-search");g&&g.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastLayoutSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let m=this.shadowRoot.getElementById("search-input");if(m){if(r&&(m.focus(),n!==null&&a!==null))try{m.setSelectionRange(n,a)}catch{}m.addEventListener("input",()=>{this._searchQuery=m.value||"",this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}),m.addEventListener("keydown",b=>{b.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastLayoutSignature="",this._render())})}let f=this.shadowRoot.getElementById("clear-search");f&&f.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let b=this.shadowRoot.getElementById("search-input");b&&(b.value="",b.focus()),this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastLayoutSignature="",this._render()})}};customElements.get("mj-sensors-card")||customElements.define("mj-sensors-card",Vn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-sensors-card")||window.customCards.push({type:"mj-sensors-card",name:"MJ Sensors card",description:"Native filterable sensor directory embedding HA tile cards with trend graphs, device names, and 2-4 col grid.",preview:!0});var Un={en:{"card.name":"MJ System health","card.description":"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.","editor.mode":"Display mode","editor.low_battery_threshold":"Low battery threshold (%)","editor.max_items_per_group":"Max items per group (attention mode)","editor.show_heading":"Show section heading","heading.attention":"Needs attention","heading.updates":"Updates","heading.unavailable":"Unavailable","heading.other_area":"Other","status.all_healthy":"All systems healthy","status.all_healthy_sub":"No pending updates, low batteries, or unavailable entities.","status.no_updates":"No pending updates","status.no_updates_sub":"Everything is up to date.","status.no_unavailable":"No unavailable entities","status.no_unavailable_sub":"All monitored devices are responding.","status.unavailable":"Unavailable","status.low_battery":"Low battery","status.update_available":"Update available","status.installing":"Installing...","status.backup_error":"Backup error","status.backup_attention":"Attention needed","action.more_batteries":"+{count} more low batteries","action.more_updates":"+{count} more updates","action.more_unavailable":"+{count} more unavailable","action.view_all":"View all"},da:{"card.name":"MJ Systemstatus","card.description":"Live overblik over ventende opdateringer, lave batterier, utilg\xE6ngelige enheder og backupstatus.","editor.mode":"Visningstilstand","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.max_items_per_group":"Maks elementer pr. gruppe","editor.show_heading":"Vis sektionsoverskrift","heading.attention":"Kr\xE6ver opm\xE6rksomhed","heading.updates":"Opdateringer","heading.unavailable":"Utilg\xE6ngelige","heading.other_area":"\xD8vrige","status.all_healthy":"Alt k\xF8rer normalt","status.all_healthy_sub":"Ingen ventende opdateringer, lave batterier eller utilg\xE6ngelige enheder.","status.no_updates":"Ingen ventende opdateringer","status.no_updates_sub":"Alt er opdateret.","status.no_unavailable":"Ingen utilg\xE6ngelige enheder","status.no_unavailable_sub":"Alle overv\xE5gede enheder svarer.","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","status.update_available":"Opdatering klar","status.installing":"Installerer...","status.backup_error":"Backup-fejl","status.backup_attention":"Kr\xE6ver opm\xE6rksomhed","action.more_batteries":"+{count} flere lave batterier","action.more_updates":"+{count} flere opdateringer","action.more_unavailable":"+{count} flere utilg\xE6ngelige","action.view_all":"Vis alle"}};function cl(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function we(i,e="en",t={}){let n=(Un[e]||Un.en)[i]??Un.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replaceAll(`{${a}}`,String(o));return n}function lt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function aa(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function dl(i){if(!i)return;aa("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function oa(i,e){let t=[],r=new Set,n=e;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;t.push(a),n=a.parent_device_id||a.via_device_id_parent||null}return t}function ul(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let r=oa(i,t?.device_id);for(let n of r)if(n.area_id)return n.area_id;return null}function sa(i,e=""){let t=String(i||"").trim();if(!t)return"";if(e){let r=e.trim().toLowerCase();if(t.toLowerCase().startsWith(r)&&t.length>r.length){let a=t.slice(r.length).replace(/^[\s\-–—·:]+/,"").trim();a.length>=2&&(t=a.charAt(0).toUpperCase()+a.slice(1))}}return t}function la(i){if(!Array.isArray(i)||i.length===0)return"";let e=i[0],t=i[i.length-1];return(t?.name_by_user||t?.name||e?.name_by_user||e?.name||"").trim()}function hl(i,e,t="",r=[]){let n=i?.states?.[e],a=String(n?.attributes?.friendly_name||e).trim(),o=la(r),s=a;return o&&!a.toLowerCase().includes(o.toLowerCase())&&a.toLowerCase()!==t.toLowerCase()&&(s=`${o} ${a}`),sa(s,t)||a}function pl(i,e,t="",r=[]){let n=i?.states?.[e],a=String(n?.attributes?.friendly_name||e).trim(),o=la(r),s=sa(o||a,t);return s.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||s||a}function ml(i,e=!1){if(i===null||Number.isNaN(i))return"mdi:battery-alert";if(i<=10)return e?"mdi:battery-charging-10":"mdi:battery-alert-variant-outline";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return e?`mdi:battery-charging-${t}`:t===100?"mdi:battery":`mdi:battery-${t}`}function gl(i,e,t="mdi:alert-circle-outline"){let r=i?.states?.[e],n=i?.entities?.[e];if(r?.attributes?.icon)return r.attributes.icon;if(n?.icon)return n.icon;let a=e.split(".")[0],o=r?.attributes?.device_class;return a==="update"?"mdi:package-up":a==="light"?"mdi:lightbulb":a==="switch"?"mdi:toggle-switch":a==="climate"?"mdi:thermostat":a==="media_player"?"mdi:speaker":a==="camera"?"mdi:cctv":a==="cover"?"mdi:window-shutter":a==="lock"?"mdi:lock":a==="binary_sensor"?o==="motion"||o==="occupancy"?"mdi:motion-sensor":o==="door"||o==="window"?"mdi:door":o==="battery"?"mdi:battery-alert":"mdi:radiobox-marked":a==="sensor"?o==="battery"?"mdi:battery-alert":o==="temperature"?"mdi:thermometer":o==="humidity"?"mdi:water-percent":o==="power"||o==="energy"?"mdi:flash":o==="timestamp"||o==="duration"?"mdi:clock-outline":"mdi:eye-outline":t}var Wn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null}static getConfigForm(){return{schema:[{name:"mode",selector:{select:{mode:"dropdown",options:["attention","updates","unavailable"]}}},{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:1,mode:"slider"}}},{name:"max_items_per_group",selector:{number:{min:2,max:20,step:1,mode:"box"}}},{name:"show_heading",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return we(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0}}setConfig(e){this._config={mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,show_updates:!0,show_unavailable:!0,excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render(!0)}connectedCallback(){this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null)}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}getCardSize(){return 3}getGridOptions(){return{columns:"full"}}_collectHealthData(){let e=this._hass,t=this._config,r=Number(t.low_battery_threshold??20),n=t.show_updates!==!1,a=t.show_unavailable!==!1,o=new Set(t.excluded_entities||[]),s=new Set(t.excluded_devices||[]),c=new Set(t.excluded_areas||[]),d=new Set(t.excluded_labels||[]),l=[],h=[],u=[],p=null;for(let[g,m]of Object.entries(e?.states||{})){if(o.has(g))continue;let f=e.entities?.[g];if(f&&(f.hidden===!0||f.hidden_by!=null||f.disabled_by!=null))continue;let b=oa(e,f?.device_id);if(b.some(E=>E.disabled_by!=null||s.has(E.id)))continue;let y=ul(e,g);if(y&&c.has(y)||d.size>0&&[...Array.isArray(f?.labels)?f.labels:[],...b.flatMap(A=>Array.isArray(A.labels)?A.labels:[])].some(A=>d.has(A)))continue;let v=m?.state,w=m?.attributes?.device_class,x=y&&e?.areas?.[y]?.name?e.areas[y].name:"",_=y&&e?.areas?.[y]?.icon?e.areas[y].icon:"",S=hl(e,g,x,b),C=w==="battery"?pl(e,g,x,b):S;if(n&&g.startsWith("update.")&&v==="on"){let E=m?.attributes?.installed_version||"",A=m?.attributes?.latest_version||"",R=!!m?.attributes?.in_progress;l.push({entityId:g,displayName:S,areaId:y,areaName:x,installedVersion:E,latestVersion:A,inProgress:R,picture:m?.attributes?.entity_picture||""})}if(g.startsWith("sensor.")&&w==="battery"){let E=Number(v);!Number.isNaN(E)&&E<=r&&h.push({entityId:g,displayName:C,areaId:y,areaName:x,level:Math.round(E),icon:ml(E,!1)})}else g.startsWith("binary_sensor.")&&w==="battery"&&v==="on"&&h.push({entityId:g,displayName:C,areaId:y,areaName:x,level:null,icon:"mdi:battery-alert"});a&&v==="unavailable"&&u.push({entityId:g,displayName:S,areaId:y,areaName:x,areaIcon:_,icon:gl(e,g,"mdi:cloud-off-outline")}),g.startsWith("sensor.")&&g.includes("backup")&&g.includes("manager_state")&&v==="error"&&(p={entityId:g,displayName:S})}return l.sort((g,m)=>g.displayName.localeCompare(m.displayName)),h.sort((g,m)=>{let f=g.level===null?-1:g.level,b=m.level===null?-1:m.level;return f!==b?f-b:g.displayName.localeCompare(m.displayName)}),u.sort((g,m)=>g.displayName.localeCompare(m.displayName)),{updates:l,lowBatteries:h,unavailable:u,backupErrorEntity:p}}_openMoreInfo(e){e&&(aa("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=cl(this._hass),r=this._config.mode||"attention",n=Math.max(2,Number(this._config.max_items_per_group??6)),a=this._config.show_heading!==!1,{updates:o,lowBatteries:s,unavailable:c,backupErrorEntity:d}=this._collectHealthData(),l=[t,r,n,a?1:0,o.map(y=>`${y.entityId}:${y.latestVersion}:${y.inProgress?1:0}`).join(","),s.map(y=>`${y.entityId}:${y.level}`).join(","),c.map(y=>y.entityId).join(","),d?d.entityId:""].join("|");if(!e&&l===this._lastSignature)return;this._lastSignature=l;let h=({entityId:y="",navPath:v="",title:w,subtitle:x,icon:_,tone:S="neutral",showAlertDot:C=!1,fullWidth:E=!1})=>`
      <ha-card
        class="health-tile tone-${S} ${E?"full-span":""}"
        tabindex="0"
        role="button"
        ${y?`data-entity-id="${lt(y)}"`:""}
        ${v?`data-nav-path="${lt(v)}"`:""}
        aria-label="${lt(w)}"
      >
        <div class="tile-icon">
          <ha-icon icon="${lt(_)}"></ha-icon>
          ${C?'<span class="alert-badge"><ha-icon icon="mdi:exclamation"></ha-icon></span>':""}
        </div>
        <div class="tile-body">
          <div class="tile-title">${lt(w)}</div>
          ${x?`<div class="tile-subtitle">${lt(x)}</div>`:""}
        </div>
        ${v?'<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>':""}
      </ha-card>
    `,u=(y,v)=>`
      <ha-card class="healthy-card">
        <div class="tile-icon tone-green-icon">
          <ha-icon icon="mdi:shield-check-outline"></ha-icon>
        </div>
        <div class="tile-body">
          <div class="tile-title">${lt(y)}</div>
          <div class="tile-subtitle">${lt(v)}</div>
        </div>
      </ha-card>
    `,p="",g="mdi:alert-circle-outline",m=0,f="";if(r==="updates")p=we("heading.updates",t),g="mdi:update",m=o.length,o.length===0?f=u(we("status.no_updates",t),we("status.no_updates_sub",t)):f=`
          <div class="health-grid single-col-mobile">
            ${o.map(y=>{let v=y.inProgress?we("status.installing",t):y.installedVersion&&y.latestVersion?`${y.installedVersion} -> ${y.latestVersion}`:we("status.update_available",t);return h({entityId:y.entityId,title:y.displayName,subtitle:v,icon:"mdi:update",tone:"blue"})}).join("")}
          </div>
        `;else if(r==="unavailable")if(p=we("heading.unavailable",t),g="mdi:cloud-off-outline",m=c.length,c.length===0)f=u(we("status.no_unavailable",t),we("status.no_unavailable_sub",t));else{let y=new Map,v=[];for(let _ of c)_.areaId&&_.areaName?(y.has(_.areaId)||y.set(_.areaId,{areaName:_.areaName,areaIcon:_.areaIcon||"mdi:home-outline",items:[]}),y.get(_.areaId).items.push(_)):v.push(_);let w=Array.from(y.values()).sort((_,S)=>_.areaName.localeCompare(S.areaName)),x=[];for(let _ of w)x.push(`
            <div class="area-group">
              <div class="area-subheading">
                <ha-icon icon="${lt(_.areaIcon)}"></ha-icon>
                <span>${lt(_.areaName)}</span>
              </div>
              <div class="health-grid">
                ${_.items.map(S=>h({entityId:S.entityId,title:S.displayName,subtitle:we("status.unavailable",t),icon:S.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `);v.length>0&&x.push(`
            <div class="area-group">
              ${w.length>0?`
                    <div class="area-subheading">
                      <ha-icon icon="mdi:dots-horizontal-circle-outline"></ha-icon>
                      <span>${lt(we("heading.other_area",t))}</span>
                    </div>
                  `:""}
              <div class="health-grid">
                ${v.map(_=>h({entityId:_.entityId,title:_.displayName,subtitle:we("status.unavailable",t),icon:_.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `),f=x.join("")}else{let y=o.length+s.length+c.length+(d?1:0);if(p=we("heading.attention",t),g="mdi:alert-circle-outline",m=y,y===0)f=u(we("status.all_healthy",t),we("status.all_healthy_sub",t));else{let v=[];d&&v.push(h({navPath:"/config/backup",title:we("status.backup_error",t),subtitle:we("status.backup_attention",t),icon:"mdi:cloud-alert-outline",tone:"red",fullWidth:!0}));let w=o.slice(0,n);for(let S of w){let C=S.inProgress?we("status.installing",t):S.installedVersion&&S.latestVersion?`${S.installedVersion} -> ${S.latestVersion}`:we("status.update_available",t);v.push(h({entityId:S.entityId,title:S.displayName,subtitle:C,icon:"mdi:update",tone:"blue",fullWidth:!0}))}o.length>n&&v.push(h({navPath:"system_updates",title:we("action.more_updates",t,{count:o.length-n}),subtitle:we("action.view_all",t),icon:"mdi:update",tone:"blue"}));let x=s.slice(0,n);for(let S of x){let C=S.level!==null?`${S.level}%`:we("status.low_battery",t),E=S.areaName?`${C} \xB7 ${S.areaName}`:C;v.push(h({entityId:S.entityId,title:S.displayName,subtitle:E,icon:S.icon,tone:"red"}))}s.length>n&&v.push(h({navPath:"system_batteries",title:we("action.more_batteries",t,{count:s.length-n}),subtitle:we("action.view_all",t),icon:"mdi:battery-alert",tone:"red"}));let _=c.slice(0,n);for(let S of _){let C=S.areaName?`${we("status.unavailable",t)} \xB7 ${S.areaName}`:we("status.unavailable",t);v.push(h({entityId:S.entityId,title:S.displayName,subtitle:C,icon:S.icon,tone:"orange",showAlertDot:!0}))}c.length>n&&v.push(h({navPath:"system_unavailable",title:we("action.more_unavailable",t,{count:c.length-n}),subtitle:we("action.view_all",t),icon:"mdi:cloud-off-outline",tone:"orange"})),f=`<div class="health-grid">${v.join("")}</div>`}}let b=a&&(r!=="attention"||m>0)?`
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
        ${b}
        ${f}
      </div>
    `,this.shadowRoot.querySelectorAll("ha-card.health-tile").forEach(y=>{let v=y.getAttribute("data-entity-id"),w=y.getAttribute("data-nav-path"),x=()=>{w?dl(w):v&&this._openMoreInfo(v)};y.addEventListener("click",x),y.addEventListener("keydown",_=>{(_.key==="Enter"||_.key===" ")&&(_.preventDefault(),x())})})}};customElements.get("mj-system-health-card")||customElements.define("mj-system-health-card",Wn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-system-health-card")||window.customCards.push({type:"mj-system-health-card",name:"MJ System health",description:"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health."});var Gn={en:{"card.name":"MJ Vehicle card","card.description":"Native-look vehicle card with battery bar, status badges, and quick controls.","status.home":"Home","status.away":"Away","status.charging":"Charging","status.plugged_in":"Plugged in","status.unplugged":"Unplugged","status.locked":"Locked","status.unlocked":"Unlocked","status.limit":"Limit {percent}%","status.target_range":"Target {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inside","status.outside":"{temp} outside","status.all_closed":"All closed","status.open_count":"{count} open","status.eta":"ETA {time}","status.eta_distance":"ETA {time} \xB7 {distance}","action.lock":"Lock","action.unlock":"Unlock","action.climate":"Climate","action.preheat":"Preheat","action.preheating":"Preheating","action.charge":"Charge","action.stop_charge":"Stop","action.trunk":"Trunk","action.wake":"Wake","toast.preheat_sent":"Preheat sent to {name}","toast.preheat_already_active":"{name} is already preheating","toast.charge_sent":"Charge command sent to {name}","toast.wake_sent":"Wake sent to {name}","editor.name":"Vehicle name","editor.battery_entity":"Battery sensor","editor.range_entity":"Range sensor","editor.lock_entity":"Lock entity","editor.climate_entity":"Climate entity","editor.navigation_path":"Navigation path (optional)"},da:{"card.name":"MJ Bilkort","card.description":"Bilkort i native stil med batteribj\xE6lke, statusm\xE6rker og hurtigknapper.","status.home":"Hjemme","status.away":"Ude","status.charging":"Lader","status.plugged_in":"Tilsluttet","status.unplugged":"Frakoblet","status.locked":"L\xE5st","status.unlocked":"Ul\xE5st","status.limit":"Gr\xE6nse {percent}%","status.target_range":"M\xE5l {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inde","status.outside":"{temp} ude","status.all_closed":"Alt lukket","status.open_count":"{count} \xE5bne","status.eta":"Ankomst {time}","status.eta_distance":"Ankomst {time} \xB7 {distance}","action.lock":"L\xE5s","action.unlock":"L\xE5s op","action.climate":"Klima","action.preheat":"Forvarm","action.preheating":"Forvarmer","action.charge":"Lad","action.stop_charge":"Stop","action.trunk":"Bagagerum","action.wake":"V\xE6k","toast.preheat_sent":"Forvarmning sendt til {name}","toast.preheat_already_active":"{name} forvarmer allerede","toast.charge_sent":"Opladning sendt til {name}","toast.wake_sent":"V\xE6k-kommando sendt til {name}","editor.name":"Bilnavn","editor.battery_entity":"Batterisensor","editor.range_entity":"R\xE6kkeviddesensor","editor.lock_entity":"L\xE5s-entitet","editor.climate_entity":"Klima-entitet","editor.navigation_path":"Navigationssti (valgfrit)"}};function fl(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function ge(i,e="en",t={}){let n=(Gn[e]||Gn.en)[i]??Gn.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return n}function Ne(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ii(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Li(i,e,t=4e3){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function ca(i,e){e&&(Ii("light"),i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}function bl(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function Et(i,e){if(!e||!i?.states?.[e])return null;let t=i.states[e].state;if(t==="unknown"||t==="unavailable"||t===""||t===null)return null;let r=Number(t);return Number.isNaN(r)?null:r}function yl(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let r=Date.now()-t;return r>=0&&r<e*60*1e3}function _l(i){let e=Math.round(i);if(e<=0)return"";let t=Math.floor(e/60),r=e%60;return t>0&&r>0?`${t}h ${r}m`:t>0?`${t}h`:`${r}m`}var Kn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._localPreheatUntilMs=0,this._holdTimerId=null,this._lastRenderSignature=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)}static getConfigForm(){return{schema:[{name:"name",selector:{text:{}}},{name:"battery_entity",selector:{entity:{domain:"sensor"}}},{name:"range_entity",selector:{entity:{domain:"sensor"}}},{name:"lock_entity",selector:{entity:{domain:"lock"}}},{name:"climate_entity",selector:{entity:{domain:"climate"}}},{name:"navigation_path",selector:{text:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ge(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{name:"Vehicle",icon:"mdi:car-electric"}}setConfig(e){this._config={name:"",icon:"mdi:car-electric",navigation_path:"",preheat_cooldown_minutes:15,...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 3}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,r=fl(t,e),n=t.name||"Vehicle",a=Number(t.preheat_cooldown_minutes??15),o=Et(e,t.battery_entity),s=o!==null?Math.max(0,Math.min(100,Math.round(o))):null,c=Et(e,t.range_entity),d=e?.states?.[t.range_entity]?.attributes?.unit_of_measurement||"km",l=c!==null?`${Math.round(c)} ${d}`:"",h=Et(e,t.charge_limit_entity),u=h!==null?Math.max(0,Math.min(100,Math.round(h))):null,p=Et(e,t.charge_limit_min_entity),g=p!==null?Math.max(0,Math.min(100,Math.round(p))):null,m=t.charging_entity?e?.states?.[t.charging_entity]?.state:null,f=m==="on"||String(m||"").toLowerCase()==="charging",b=t.plug_entity?e?.states?.[t.plug_entity]?.state:null,y=f||b==="on"||String(b||"").toLowerCase()==="plugged"||String(b||"").toLowerCase()==="connected",v=Et(e,t.charge_power_entity),w=e?.states?.[t.charge_power_entity]?.attributes?.unit_of_measurement||"kW",x=Et(e,t.charge_time_entity),_=t.location_entity?e?.states?.[t.location_entity]?.state:null,S="";_&&_!=="unknown"&&_!=="unavailable"&&(_==="home"?S=ge("status.home",r):_==="not_home"?S=ge("status.away",r):S=_);let C=t.lock_entity?e?.states?.[t.lock_entity]?.state:null,E=C==="unlocked",A=C==="locked",R=t.climate_entity?e?.states?.[t.climate_entity]?.state:null,M=!!(R&&!["off","unavailable","unknown"].includes(R)),$=!!(t.hvac_entity&&e?.states?.[t.hvac_entity]?.state==="on"),O=t.preheat_button_entity?e?.states?.[t.preheat_button_entity]?.state:null,B=$||Date.now()<this._localPreheatUntilMs||yl(O,a),Y=Et(e,t.inside_temp_entity),J=e?.states?.[t.inside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",F=Y!==null?`${Number(Y.toFixed(1))} ${J}`:"",ie=Et(e,t.outside_temp_entity),re=e?.states?.[t.outside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",U=ie!==null?`${Number(ie.toFixed(1))} ${re}`:"",Z=Et(e,t.mileage_entity),he=e?.states?.[t.mileage_entity]?.attributes?.unit_of_measurement||"km",H=Z!==null?`${Math.round(Z).toLocaleString()} ${he}`:"",T=[];if(t.show_details){F&&T.push({icon:"mdi:thermometer",text:ge("status.inside",r,{temp:F}),tone:"neutral",entityId:t.inside_temp_entity}),U&&T.push({icon:"mdi:weather-partly-cloudy",text:ge("status.outside",r,{temp:U}),tone:"neutral",entityId:t.outside_temp_entity}),H&&T.push({icon:"mdi:counter",text:H,tone:"neutral",entityId:t.mileage_entity});let I=Array.isArray(t.doors_windows_entities)?t.doors_windows_entities.filter(W=>!!e?.states?.[W]):[];if(I.length>0){let W=I.filter(se=>e.states[se]?.state==="on");T.push({icon:W.length>0?"mdi:car-door-lock-open":"mdi:car-door-lock",text:W.length>0?ge("status.open_count",r,{count:W.length}):ge("status.all_closed",r),tone:W.length>0?"red":"green",entityId:W[0]||I[0]})}}let q=t.charge_switch_entity?e?.states?.[t.charge_switch_entity]?.state:null,te=t.trunk_entity?e?.states?.[t.trunk_entity]?.state:null,ue=te==="open"||te==="opening",j="var(--primary-color, #03a9f4)",N="rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";f?(j="var(--success-color, #4caf50)",N="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"):s!==null&&(s<=20?(j="var(--error-color, #f44336)",N="rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"):s<=45?(j="var(--warning-color, #ff9800)",N="rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"):(j="var(--success-color, #4caf50)",N="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"));let ne=[];if(t.lock_entity&&e?.states?.[t.lock_entity]&&ne.push({id:"lock",entityId:t.lock_entity,label:ge(E?"action.lock":"action.unlock",r),icon:E?"mdi:lock-open-variant-outline":"mdi:lock-outline",active:E,tone:E?"orange":"neutral",run:()=>{e.callService("lock",E?"lock":"unlock",{entity_id:t.lock_entity})}}),t.climate_entity&&e?.states?.[t.climate_entity]?ne.push({id:"climate",entityId:t.climate_entity,label:ge("action.climate",r),icon:M?"mdi:fan":"mdi:air-conditioner",active:M,tone:"blue",run:()=>{e.callService("climate",M?"turn_off":"turn_on",{entity_id:t.climate_entity})}}):t.preheat_button_entity&&e?.states?.[t.preheat_button_entity]&&ne.push({id:"preheat",entityId:t.hvac_entity||t.preheat_button_entity,label:ge(B?"action.preheating":"action.preheat",r),icon:B?"mdi:fan":"mdi:air-conditioner",active:B,tone:"blue",run:()=>{if(B){Li(this,ge("toast.preheat_already_active",r,{name:n}),3e3);return}this._localPreheatUntilMs=Date.now()+a*60*1e3,e.callService("button","press",{entity_id:t.preheat_button_entity}),Li(this,ge("toast.preheat_sent",r,{name:n}),4e3),this._lastRenderSignature="",this._render()}}),t.charge_switch_entity&&e?.states?.[t.charge_switch_entity]){let I=q==="on"||f;ne.push({id:"charge",entityId:t.charge_switch_entity,label:ge(I?"action.stop_charge":"action.charge",r),icon:I?"mdi:ev-station":"mdi:lightning-bolt-outline",active:I,tone:"green",run:()=>{e.callService("switch",I?"turn_off":"turn_on",{entity_id:t.charge_switch_entity})}})}else t.charge_button_entity&&e?.states?.[t.charge_button_entity]&&ne.push({id:"charge_btn",entityId:t.charging_entity||t.charge_button_entity,label:ge("action.charge",r),icon:"mdi:lightning-bolt-outline",active:f,tone:"green",run:()=>{e.callService("button","press",{entity_id:t.charge_button_entity}),Li(this,ge("toast.charge_sent",r,{name:n}),3500)}});ne.length<4&&t.trunk_entity&&e?.states?.[t.trunk_entity]?ne.push({id:"trunk",entityId:t.trunk_entity,label:ge("action.trunk",r),icon:"mdi:car-back",active:ue,tone:"primary",run:()=>{e.callService("cover",ue?"close_cover":"open_cover",{entity_id:t.trunk_entity})}}):ne.length<4&&t.wake_button_entity&&e?.states?.[t.wake_button_entity]&&ne.push({id:"wake",entityId:t.wake_button_entity,label:ge("action.wake",r),icon:"mdi:power-standby",active:!1,tone:"primary",run:()=>{e.callService("button","press",{entity_id:t.wake_button_entity}),Li(this,ge("toast.wake_sent",r,{name:n}),3e3)}});let fe=[];if(S&&fe.push(S),f){let I=v!==null&&v>0?` ${Number(v.toFixed(1))} ${w}`:"";fe.push(`${ge("status.charging",r)}${I}`)}else y?fe.push(ge("status.plugged_in",r)):t.plug_entity&&fe.push(ge("status.unplugged",r));let G="",V=null;f&&x!==null&&x>0?(G=_l(x),V=t.charge_time_entity):g!==null&&u!==null?(G=ge("status.target_range",r,{min:g,max:u}),V=t.charge_limit_entity):u!==null?(G=ge("status.limit",r,{percent:u}),V=t.charge_limit_entity):g!==null&&(G=ge("status.min_limit",r,{percent:g}),V=t.charge_limit_min_entity);let Q="";if(t.location_entity&&e?.states?.[t.location_entity]&&e.states[t.location_entity].state!=="home"&&t.time_to_arrival_entity&&e?.states?.[t.time_to_arrival_entity]){let I=e.states[t.time_to_arrival_entity].state;if(I&&!["unknown","unavailable","none",""].includes(String(I).toLowerCase())){let W=new Date(I),se=W.getTime(),me=Date.now();if(!Number.isNaN(se)&&se>me&&se-me<=6*60*60*1e3){let Pe=`${String(W.getHours()).padStart(2,"0")}:${String(W.getMinutes()).padStart(2,"0")}`,Oe="";if(t.distance_to_arrival_entity&&e?.states?.[t.distance_to_arrival_entity]){let Ue=Number(e.states[t.distance_to_arrival_entity].state),Ae=e.states[t.distance_to_arrival_entity].attributes?.unit_of_measurement||"km";!Number.isNaN(Ue)&&Ue>0&&(Oe=`${Math.round(Ue)} ${Ae}`)}Q=Oe?ge("status.eta_distance",r,{time:Pe,distance:Oe}):ge("status.eta",r,{time:Pe})}}}return{language:r,name:n,icon:t.icon||"mdi:car-electric",navigationPath:t.navigation_path||"",subtitle:fe.join(" \xB7 "),subtitleEntity:t.location_entity||t.plug_entity||null,etaText:Q,etaEntity:t.time_to_arrival_entity||null,clampedBattery:s,batteryEntity:t.battery_entity||null,rangeText:l,rangeEntity:t.range_entity||null,chargeLimit:u,chargeLimitMin:g,rightMetricText:G,rightMetricEntity:V,isCharging:f,chargingEntity:t.charging_entity||t.charge_power_entity||null,isLocked:A,isUnlocked:E,lockEntity:t.lock_entity||null,batteryColor:j,batteryAccentBg:N,detailChips:T,actions:ne.slice(0,4)}}_computeSignature(){let e=this._collectSnapshot(),t=e.actions.map(n=>`${n.id}:${n.label}:${n.active?1:0}`).join(","),r=e.detailChips.map(n=>`${n.text}:${n.tone}`).join(",");return`${e.language}|${e.name}|${e.subtitle}|${e.etaText}|${e.clampedBattery}|${e.rangeText}|${e.chargeLimitMin}|${e.chargeLimit}|${e.rightMetricText}|${e.isLocked}|${e.isUnlocked}|${r}|${t}`}_render(){if(!this.shadowRoot)return;let e=this._collectSnapshot(),t=!e.navigationPath,r="";e.etaText?r=`<button type="button" class="status-pill indigo" data-more-info="${Ne(e.etaEntity||"")}"><ha-icon icon="mdi:navigation-variant"></ha-icon>${Ne(e.etaText)}</button>`:e.isCharging?r=`<button type="button" class="status-pill green" data-more-info="${Ne(e.chargingEntity||"")}"><ha-icon icon="mdi:lightning-bolt"></ha-icon>${Ne(ge("status.charging",e.language))}</button>`:e.isUnlocked?r=`<button type="button" class="status-pill orange" data-more-info="${Ne(e.lockEntity||"")}"><ha-icon icon="mdi:lock-open-variant"></ha-icon>${Ne(ge("status.unlocked",e.language))}</button>`:e.isLocked&&(r=`<button type="button" class="status-pill neutral" data-more-info="${Ne(e.lockEntity||"")}"><ha-icon icon="mdi:lock"></ha-icon>${Ne(ge("status.locked",e.language))}</button>`);let n=e.navigationPath?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"",a=e.clampedBattery!==null||e.rangeText?`
          <div class="battery-block ${e.navigationPath?"clickable":""}">
            <div class="battery-metrics">
              <div class="battery-primary">
                ${e.clampedBattery!==null?`<span class="battery-pct ${t&&e.batteryEntity?"tappable-metric":""}" ${t&&e.batteryEntity?`data-more-info="${Ne(e.batteryEntity)}"`:""}>${e.clampedBattery}%</span>`:""}
                ${e.rangeText?`<span class="battery-range ${t&&e.rangeEntity?"tappable-metric":""}" ${t&&e.rangeEntity?`data-more-info="${Ne(e.rangeEntity)}"`:""}>${Ne(e.rangeText)}</span>`:""}
              </div>
              ${e.rightMetricText?`<span class="battery-meta ${t&&e.rightMetricEntity?"tappable-metric":""}" ${t&&e.rightMetricEntity?`data-more-info="${Ne(e.rightMetricEntity)}"`:""}>${Ne(e.rightMetricText)}</span>`:""}
            </div>
            ${e.clampedBattery!==null?`
                  <div class="battery-track ${t&&e.batteryEntity?"tappable-metric":""}" ${t&&e.batteryEntity?`data-more-info="${Ne(e.batteryEntity)}"`:""}>
                    <div class="battery-fill" style="width: ${e.clampedBattery}%; background: ${e.batteryColor};"></div>
                    ${e.chargeLimitMin!==null?`<div class="limit-tick limit-tick-min" style="left: ${e.chargeLimitMin}%;"></div>`:""}
                    ${e.chargeLimit!==null?`<div class="limit-tick" style="left: ${e.chargeLimit}%;"></div>`:""}
                  </div>
                `:""}
          </div>
        `:"",o=e.detailChips.length>0?`
          <div class="detail-strip">
            ${e.detailChips.map(c=>`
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
        `:"",s=e.actions.length>0?`
          <div class="actions-grid" style="grid-template-columns: repeat(${e.actions.length}, minmax(0, 1fr));">
            ${e.actions.map((c,d)=>`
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
              <ha-icon icon="${Ne(e.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${Ne(e.name)}</span>
              ${e.subtitle?`<span class="vehicle-subtitle ${t&&e.subtitleEntity?"tappable-metric":""}" ${t&&e.subtitleEntity?`data-more-info="${Ne(e.subtitleEntity)}"`:""}>${Ne(e.subtitle)}</span>`:""}
            </div>
          </div>
          <div class="header-right">
            ${r}
            ${n}
          </div>
        </div>
        ${a}
        ${o}
        ${s}
      </ha-card>
    `,this.shadowRoot.querySelectorAll("[data-more-info]").forEach(c=>{let d=c.getAttribute("data-more-info");d&&c.addEventListener("click",l=>{l.stopPropagation(),ca(this,d)})}),e.navigationPath){let c=this.shadowRoot.getElementById("vehicle-header"),d=this.shadowRoot.querySelector(".battery-block"),l=()=>{Ii("light"),bl(e.navigationPath)};c&&c.addEventListener("click",l),d&&d.addEventListener("click",l)}this.shadowRoot.querySelectorAll(".action-btn").forEach(c=>{let d=Number(c.getAttribute("data-action-index")),l=e.actions[d];if(!l)return;let h=!1,u=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};c.addEventListener("pointerdown",p=>{p.button!==0||!l.entityId||(h=!1,u(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,h=!0,Ii("medium"),ca(this,l.entityId)},520))}),c.addEventListener("pointerup",u),c.addEventListener("pointercancel",u),c.addEventListener("pointerleave",u),c.addEventListener("contextmenu",p=>p.preventDefault()),c.addEventListener("click",p=>{if(p.stopPropagation(),h){h=!1;return}typeof l.run=="function"&&(Ii("light"),l.run())})})}};customElements.get("mj-vehicle-card")||customElements.define("mj-vehicle-card",Kn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-vehicle-card")||window.customCards.push({type:"mj-vehicle-card",name:"MJ Vehicle card",description:"Native-look vehicle card with battery bar, status badges, clickable more-info, and quick controls.",preview:!0});var Pi={en:{"card.name":"MJ Weather","card.description":"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.","editor.entity":"Weather entity (optional, auto-discovered)","editor.mode":"Display mode","weather.empty":"No weather entity found.","weather.feels_like":"Feels like {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Now","weather.today":"Today","weather.hourly":"Hourly forecast","weather.daily":"7-day forecast","weather.loading_forecast":"Loading forecast...","weather.no_forecast":"Forecast unavailable","weather.details":"Conditions","weather.wind":"Wind","weather.gust":"Gusts {value}","weather.humidity":"Humidity","weather.dew_point":"Dew point {value}","weather.pressure":"Pressure","weather.clouds":"Cloud cover","weather.uv":"UV index","weather.visibility":"Visibility","weather.precipitation":"Precipitation","weather.feels_like_label":"Feels like","weather.measured_outside":"Measured outside","weather.alert_title":"Weather alert","scale.uv_low":"Low","scale.uv_moderate":"Moderate","scale.uv_high":"High","scale.uv_very_high":"Very high","scale.uv_extreme":"Extreme","scale.pressure_low":"Low","scale.pressure_normal":"Normal","scale.pressure_high":"High","scale.clouds_clear":"Clear","scale.clouds_few":"Mostly clear","scale.clouds_partly":"Partly cloudy","scale.clouds_overcast":"Overcast","scale.wind_calm":"Calm","scale.wind_light":"Light breeze","scale.wind_gentle":"Gentle breeze","scale.wind_moderate":"Moderate wind","scale.wind_fresh":"Fresh wind","scale.wind_strong":"Strong wind","scale.wind_gale":"Gale","scale.rain_chance":"{percent}% chance","sun.title":"Sun","sun.daylight":"Daylight","sun.elevation":"Elevation","sun.azimuth":"Azimuth","sun.dawn":"Dawn","sun.sunrise":"Sunrise","sun.noon":"Solar noon","sun.sunset":"Sunset","sun.dusk":"Dusk","sun.until_sunset":"Sunset in {duration}","sun.until_sunrise":"Sunrise in {duration}","sun.above_horizon":"Above horizon","sun.below_horizon":"Below horizon","moon.title":"Moon","moon.illumination":"{percent}% lit","moon.age":"Day {days} of 29.5","moon.next_full":"Next full moon","moon.next_new":"Next new moon","moon.in_days":"in {days} d","moon.tomorrow":"tomorrow","moon.today":"today","moon.phase.new_moon":"New moon","moon.phase.waxing_crescent":"Waxing crescent","moon.phase.first_quarter":"First quarter","moon.phase.waxing_gibbous":"Waxing gibbous","moon.phase.full_moon":"Full moon","moon.phase.waning_gibbous":"Waning gibbous","moon.phase.last_quarter":"Last quarter","moon.phase.waning_crescent":"Waning crescent","cond.clear-night":"Clear night","cond.cloudy":"Cloudy","cond.exceptional":"Exceptional","cond.fog":"Fog","cond.hail":"Hail","cond.lightning":"Lightning","cond.lightning-rainy":"Thunderstorm","cond.partlycloudy":"Partly cloudy","cond.pouring":"Heavy rain","cond.rainy":"Rainy","cond.snowy":"Snowy","cond.snowy-rainy":"Sleet","cond.sunny":"Sunny","cond.windy":"Windy","cond.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Vejr","card.description":"Vejroversigt i native stil med timekurve, 7-dages temperatur-bars, solbue og pr\xE6cise m\xE5nefaser.","editor.entity":"Vejrentitet (valgfri, findes automatisk)","editor.mode":"Visningstilstand","weather.empty":"Ingen vejrentitet fundet.","weather.feels_like":"F\xF8les som {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Nu","weather.today":"I dag","weather.hourly":"Time for time","weather.daily":"7-dages prognose","weather.loading_forecast":"Henter prognose...","weather.no_forecast":"Prognose ikke tilg\xE6ngelig","weather.details":"Vejrforhold","weather.wind":"Vind","weather.gust":"Vindst\xF8d {value}","weather.humidity":"Luftfugtighed","weather.dew_point":"Dugpunkt {value}","weather.pressure":"Lufttryk","weather.clouds":"Skyd\xE6kke","weather.uv":"UV-indeks","weather.visibility":"Sigtbarhed","weather.precipitation":"Nedb\xF8r","weather.feels_like_label":"F\xF8les som","weather.measured_outside":"M\xE5lt udend\xF8rs","weather.alert_title":"Vejrvarsel","scale.uv_low":"Lav","scale.uv_moderate":"Moderat","scale.uv_high":"H\xF8j","scale.uv_very_high":"Meget h\xF8j","scale.uv_extreme":"Ekstrem","scale.pressure_low":"Lavt","scale.pressure_normal":"Normalt","scale.pressure_high":"H\xF8jt","scale.clouds_clear":"Klart","scale.clouds_few":"Let skyet","scale.clouds_partly":"Delvist skyet","scale.clouds_overcast":"Overskyet","scale.wind_calm":"Stille","scale.wind_light":"Svag vind","scale.wind_gentle":"Let vind","scale.wind_moderate":"J\xE6vn vind","scale.wind_fresh":"Frisk vind","scale.wind_strong":"H\xE5rd vind","scale.wind_gale":"Kuling","scale.rain_chance":"{percent}% risiko","sun.title":"Sol","sun.daylight":"Dagslys","sun.elevation":"Solh\xF8jde","sun.azimuth":"Retning","sun.dawn":"Daggry","sun.sunrise":"Solopgang","sun.noon":"Middag","sun.sunset":"Solnedgang","sun.dusk":"Skumring","sun.until_sunset":"Solnedgang om {duration}","sun.until_sunrise":"Solopgang om {duration}","sun.above_horizon":"Over horisonten","sun.below_horizon":"Under horisonten","moon.title":"M\xE5ne","moon.illumination":"{percent}% belyst","moon.age":"Dag {days} af 29,5","moon.next_full":"N\xE6ste fuldm\xE5ne","moon.next_new":"N\xE6ste nym\xE5ne","moon.in_days":"om {days} d","moon.tomorrow":"i morgen","moon.today":"i dag","moon.phase.new_moon":"Nym\xE5ne","moon.phase.waxing_crescent":"Tiltagende m\xE5ne","moon.phase.first_quarter":"F\xF8rste kvarter","moon.phase.waxing_gibbous":"Tiltagende gibb\xF8s","moon.phase.full_moon":"Fuldm\xE5ne","moon.phase.waning_gibbous":"Aftagende gibb\xF8s","moon.phase.last_quarter":"Sidste kvarter","moon.phase.waning_crescent":"Aftagende m\xE5ne","cond.clear-night":"Klar nat","cond.cloudy":"Overskyet","cond.exceptional":"Us\xE6dvanligt","cond.fog":"T\xE5ge","cond.hail":"Hagl","cond.lightning":"Lyn","cond.lightning-rainy":"Tordenvejr","cond.partlycloudy":"Delvist skyet","cond.pouring":"Skybrud","cond.rainy":"Regn","cond.snowy":"Sne","cond.snowy-rainy":"Slud","cond.sunny":"Solskin","cond.windy":"Bl\xE6sende","cond.windy-variant":"Bl\xE6sende & skyet"}},Yn={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"},da={sunny:{fg:"#ffb300",tint:"rgba(255, 179, 0, 0.16)",border:"rgba(255, 179, 0, 0.28)"},partlycloudy:{fg:"#42a5f5",tint:"rgba(66, 165, 245, 0.14)",border:"rgba(66, 165, 245, 0.26)"},cloudy:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},fog:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},rainy:{fg:"#29b6f6",tint:"rgba(41, 182, 246, 0.16)",border:"rgba(41, 182, 246, 0.28)"},pouring:{fg:"#1e88e5",tint:"rgba(30, 136, 229, 0.18)",border:"rgba(30, 136, 229, 0.3)"},"lightning-rainy":{fg:"#7e57c2",tint:"rgba(126, 87, 194, 0.18)",border:"rgba(126, 87, 194, 0.3)"},lightning:{fg:"#ab47bc",tint:"rgba(171, 71, 188, 0.16)",border:"rgba(171, 71, 188, 0.28)"},snowy:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"snowy-rainy":{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},hail:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"clear-night":{fg:"#5c6bc0",tint:"rgba(92, 107, 192, 0.18)",border:"rgba(92, 107, 192, 0.3)"},windy:{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"},"windy-variant":{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"}},vl=["N","NE","E","SE","S","SW","W","NW"],wl=["N","N\xD8","\xD8","S\xD8","S","SV","V","NV"],xl=["outside","outdoor","garden","yard","backyard","patio","balcony","terrace","driveway","exterior","ude","udend\xF8rs","have","terrasse","altan","indk\xF8rsel"],kl=new Set(["wind_speed","wind_direction","precipitation","precipitation_intensity","atmospheric_pressure","irradiance"]),Sl=29.530588861,ua=new Map,$l=10*60*1e3;function El(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function K(i,e="en",t={}){let n=(Pi[e]||Pi.en)[i]??Pi.en[i]??i;for(let[a,o]of Object.entries(t))n=n.replaceAll(`{${a}}`,String(o));return n}function X(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Xn(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Tt(i,e="\xB0C",t=0){let r=Number(i);return Number.isNaN(r)?"":`${t>0?r.toFixed(t):String(Math.round(r))}${e==="\xB0C"||e==="\xB0F"?"\xB0":` ${e}`}`}function Ct(i){if(!i||Number.isNaN(i.getTime()))return"--:--";let e=String(i.getHours()).padStart(2,"0"),t=String(i.getMinutes()).padStart(2,"0");return`${e}:${t}`}function Qn(i,e){let t=Math.max(0,Math.round(i)),r=Math.floor(t/60),n=t%60,a=e==="da"?"t":"h";return r<=0?`${n}m`:`${r}${a} ${String(n).padStart(2,"0")}m`}function Ni(i,e){let t=Number(i);if(Number.isNaN(t))return"";let r=(t%360+360)%360,n=Math.round(r/45)%8;return(e==="da"?wl:vl)[n]}function Tl(i,e){let t=Number(i);if(Number.isNaN(t))return 0;let r=String(e||"km/h").toLowerCase();return r==="m/s"?t*3.6:r==="mph"?t*1.60934:r==="kn"||r==="kt"?t*1.852:t}function Cl(i,e,t){let r=Tl(i,e);return r<2?K("scale.wind_calm",t):r<12?K("scale.wind_light",t):r<20?K("scale.wind_gentle",t):r<29?K("scale.wind_moderate",t):r<39?K("scale.wind_fresh",t):r<50?K("scale.wind_strong",t):K("scale.wind_gale",t)}function Al(i,e){let t=Number(i);return Number.isNaN(t)||t<3?{label:K("scale.uv_low",e),color:"#66bb6a"}:t<6?{label:K("scale.uv_moderate",e),color:"#ffb300"}:t<8?{label:K("scale.uv_high",e),color:"#ff9800"}:t<11?{label:K("scale.uv_very_high",e),color:"#f44336"}:{label:K("scale.uv_extreme",e),color:"#ab47bc"}}function Ml(i,e,t){let r=Number(i);if(Number.isNaN(r))return"";let n=String(e||"hPa").toLowerCase().includes("inhg")?r*33.8639:r;return n<1005?K("scale.pressure_low",t):n>1022?K("scale.pressure_high",t):K("scale.pressure_normal",t)}function Ll(i,e){let t=Number(i);return Number.isNaN(t)?"":t<15?K("scale.clouds_clear",e):t<45?K("scale.clouds_few",e):t<80?K("scale.clouds_partly",e):K("scale.clouds_overcast",e)}function Jn(i,e="\xB0C"){let t=Number(i);return Number.isNaN(t)?"#42a5f5":(String(e).includes("F")&&(t=(t-32)/1.8),t<=-2?"#4fc3f7":t<=3?"#29b6f6":t<=8?"#26c6da":t<=13?"#4db6ac":t<=18?"#66bb6a":t<=23?"#ffb300":t<=28?"#ff7043":"#ef5350")}function Il(i,e,t,r){if(Number.isNaN(i))return null;let n=0;if(!Number.isNaN(e)){let a=String(t||"km/h").toLowerCase();a==="m/s"?n=e*3.6:a==="mph"?n=e*1.60934:a==="kn"||a==="kt"?n=e*1.852:n=e}if(i<=10&&n>4.8){let a=Math.pow(n,.16);return 13.12+.6215*i-11.37*a+.3965*i*a}if(i>=27&&!Number.isNaN(r)&&r>=40){let a=i*1.8+32,o=r;return(-42.379+2.04901523*a+10.14333127*o-.22475541*a*o-.00683783*a*a-.05481717*o*o+.00122874*a*a*o+85282e-8*a*o*o-199e-8*a*a*o*o-32)/1.8}return i}function hi(i,e){let t=i+e,r=t/1236.85,n=r*r,a=n*r,o=a*r,s=245155009766e-5+Sl*t+15437e-8*n-15e-8*a+73e-11*o,c=Math.PI/180,d=1-.002516*r-74e-7*n,l=(2.5534+29.1053567*t-14e-7*n-11e-8*a)*c,h=(201.5643+385.81693528*t+.0107582*n+1238e-8*a-58e-9*o)*c,u=(160.7108+390.67050284*t-.0016118*n-227e-8*a+11e-9*o)*c,p=(124.7746-1.56375588*t+.0020672*n+215e-8*a)*c,g=0;if(e===0)g=-.4072*Math.sin(h)+.17241*d*Math.sin(l)+.01608*Math.sin(2*h)+.01039*Math.sin(2*u)+.00739*d*Math.sin(h-l)-.00514*d*Math.sin(h+l)+.00208*d*d*Math.sin(2*l)-.00111*Math.sin(h-2*u)-57e-5*Math.sin(h+2*u)+56e-5*d*Math.sin(2*h+l)-42e-5*Math.sin(3*h)+42e-5*d*Math.sin(l+2*u)+38e-5*d*Math.sin(l-2*u)-24e-5*d*Math.sin(2*h-l)-17e-5*Math.sin(p);else if(e===.5)g=-.40614*Math.sin(h)+.17302*d*Math.sin(l)+.01614*Math.sin(2*h)+.01043*Math.sin(2*u)+.00734*d*Math.sin(h-l)-.00515*d*Math.sin(h+l)+.00209*d*d*Math.sin(2*l)-.00111*Math.sin(h-2*u)-57e-5*Math.sin(h+2*u)+56e-5*d*Math.sin(2*h+l)-42e-5*Math.sin(3*h)+42e-5*d*Math.sin(l+2*u)+38e-5*d*Math.sin(l-2*u)-24e-5*d*Math.sin(2*h-l)-17e-5*Math.sin(p);else{g=-.62801*Math.sin(h)+.17172*d*Math.sin(l)-.01183*d*Math.sin(h+l)+.00862*Math.sin(2*h)+.00804*Math.sin(2*u)+.00454*d*Math.sin(h-l)+.00204*d*d*Math.sin(2*l)-.0018*Math.sin(h-2*u)-7e-4*Math.sin(h+2*u)-4e-4*Math.sin(3*h);let f=.00306-38e-5*d*Math.cos(l)+26e-5*Math.cos(h)-2e-5*Math.cos(h-l)+2e-5*Math.cos(h+l)+2e-5*Math.cos(2*u);g+=e===.25?f:-f}s+=g;let m=(s-24405875e-1)*864e5-69e3;return new Date(m)}function Nl(i=new Date){let e=i.getTime(),t=i.getUTCFullYear()+(i.getUTCMonth()+i.getUTCDate()/31)/12,r=Math.floor((t-2e3)*12.3685),n=p=>{for(let g=r-2;g<=r+3;g+=1){let m=hi(g,p);if(m.getTime()>e)return m}return hi(r+1,p)},a=hi(r-2,0),o=hi(r+2,0);for(let p=r-2;p<=r+3;p+=1){let g=hi(p,0);if(g.getTime()<=e)a=g;else{o=g;break}}let s=n(.5),c=Math.max(1,o.getTime()-a.getTime()),d=Math.max(0,Math.min(1,(e-a.getTime())/c)),l=(e-a.getTime())/864e5,h=Math.round((1-Math.cos(d*2*Math.PI))/2*100),u="new_moon";return d<.03||d>=.97?u="new_moon":d<.22?u="waxing_crescent":d<.28?u="first_quarter":d<.47?u="waxing_gibbous":d<.53?u="full_moon":d<.72?u="waning_gibbous":d<.78?u="last_quarter":u="waning_crescent",{phaseFraction:d,ageDays:l,illuminationPercent:h,computedPhaseKey:u,nextFullMoon:s,nextNewMoon:o}}function Pl(i,e=48){let a=i*2*Math.PI,o=Math.cos(a),s=Math.abs(o)*20,c=i<=.5,d="";if(i<=.01||i>=.99)d="";else if(i>=.49&&i<=.51)d='<circle cx="24" cy="24" r="20" fill="url(#mjMoonLit)" />';else if(c){let l=o>0?0:1;d=`<path d="M 24 4 A 20 20 0 0 1 24 44 A ${s.toFixed(2)} 20 0 0 ${l} 24 4 Z" fill="url(#mjMoonLit)" />`}else{let l=o>0?1:0;d=`<path d="M 24 4 A 20 20 0 0 0 24 44 A ${s.toFixed(2)} 20 0 0 ${l} 24 4 Z" fill="url(#mjMoonLit)" />`}return`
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
  `}function ha(i,e,t){if(!i||Number.isNaN(i.getTime()))return"--";let r=t==="da"?"da-DK":"en-GB",n=i.toLocaleDateString(r,{day:"numeric",month:"short"}),a=Ct(i),o=Math.round((i.getTime()-e.getTime())/864e5),s="";return o<=0?s=K("moon.today",t):o===1?s=K("moon.tomorrow",t):s=K("moon.in_days",t,{days:o}),{dateTime:`${n} \xB7 ${a}`,relative:s}}function Rl(i,e=new Date){let t=i?.states?.["sun.sun"];if(!t)return null;let r=t.attributes||{},n=t.state==="above_horizon",a=Number(r.elevation),o=Number(r.azimuth),s=w=>{if(!w)return null;let x=new Date(w);return Number.isNaN(x.getTime())?null:x},c=s(r.next_rising),d=s(r.next_setting),l=s(r.next_dawn),h=s(r.next_dusk),u=s(r.next_noon),p=e.getTime(),g=c,m=d,f=864e5;c&&d&&(n?(m=d,g=new Date(c.getTime()-f)):c.getTime()<d.getTime()?(g=c,m=d):(g=new Date(c.getTime()-f),m=d));let b=null,y=n?.5:0;if(g&&m&&m.getTime()>g.getTime()){let w=m.getTime()-g.getTime();b=Math.round(w/6e4),n?y=Math.max(0,Math.min(1,(p-g.getTime())/w)):y=p<g.getTime()?0:1}let v=n?d?d.getTime()-p:null:c?c.getTime()-p:null;return{entityId:"sun.sun",isAboveHorizon:n,elevation:Number.isNaN(a)?null:a,azimuth:Number.isNaN(o)?null:o,todayRise:g,todaySet:m,nextRising:c,nextSetting:d,nextDawn:l,nextDusk:h,nextNoon:u,daylightMinutes:b,dayProgress:y,minutesToTransition:v!==null?Math.max(0,Math.round(v/6e4)):null}}function Dl(i,e=!1){let r=e?76:94,n=e?54:66,a=22,o=238,s=o-a,c=e?40:50,d=v=>{let w=a+v*s,x=n-Math.sin(v*Math.PI)*c;return{x:w,y:x}},l=36,h=[];for(let v=0;v<=l;v+=1)h.push(d(v/l));let u=h.map((v,w)=>`${w===0?"M":"L"} ${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join(" "),p=`${u} L ${o} ${n} L ${a} ${n} Z`,g="",m=a,f=n+8;if(i.isAboveHorizon){let v=Math.max(.02,Math.min(.98,i.dayProgress)),w=d(v);m=w.x,f=w.y;let x=Math.max(2,Math.round(v*l)),_=[];for(let S=0;S<=x;S+=1)_.push(d(S/x*v));g=_.map((S,C)=>`${C===0?"M":"L"} ${S.x.toFixed(1)} ${S.y.toFixed(1)}`).join(" ")}else m=i.nextRising&&i.nextRising.getHours()>=3&&new Date().getHours()<12?a-6:o+6,f=n+10;let b=Ct(i.todayRise||i.nextRising),y=Ct(i.todaySet||i.nextSetting);return`
    <svg viewBox="0 0 260 ${r}" class="sun-arc-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mjSunArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(255, 179, 0, 0.28)" />
          <stop offset="100%" stop-color="rgba(255, 179, 0, 0.02)" />
        </linearGradient>
      </defs>
      <path d="${p}" fill="url(#mjSunArea)" />
      <line x1="8" y1="${n}" x2="252" y2="${n}" stroke="rgba(127, 127, 127, 0.3)" stroke-width="1" stroke-dasharray="3 3" />
      <path d="${u}" fill="none" stroke="rgba(255, 179, 0, 0.32)" stroke-width="2" stroke-linecap="round" />
      ${g?`<path d="${g}" fill="none" stroke="#ffb300" stroke-width="2.6" stroke-linecap="round" />`:""}
      <circle cx="${a}" cy="${n}" r="2.6" fill="rgba(255, 179, 0, 0.7)" />
      <circle cx="${o}" cy="${n}" r="2.6" fill="rgba(255, 138, 101, 0.7)" />
      ${i.isAboveHorizon?`
            <circle cx="${m.toFixed(1)}" cy="${f.toFixed(1)}" r="8.5" fill="rgba(255, 179, 0, 0.26)" />
            <circle cx="${m.toFixed(1)}" cy="${f.toFixed(1)}" r="4.5" fill="#ffb300" stroke="#ffffff" stroke-width="1.4" />
          `:`
            <circle cx="${m.toFixed(1)}" cy="${f.toFixed(1)}" r="4" fill="#7986cb" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" />
          `}
      <text x="${a}" y="${r-2}" text-anchor="start" class="sun-svg-label">${X(b)}</text>
      <text x="${o}" y="${r-2}" text-anchor="end" class="sun-svg-label">${X(y)}</text>
    </svg>
  `}function Ol(i,e){let t=[],r=new Set,n=e;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;t.push(a),n=a.parent_device_id||a.via_device_id_parent||null}return t}function jl(i,e){if(!e)return!1;let t=i?.areas?.[e],r=t?.floor_id?i?.floors?.[t.floor_id]:null;return[t?.name||"",r?.name||""].map(a=>a.toLowerCase()).filter(Boolean).some(a=>xl.some(o=>a.includes(o)))}function pa(i){for(let[e,t]of Object.entries(i?.entities||{}))if(t?.platform==="moon"&&!t.disabled_by&&!t.hidden_by&&i?.states?.[e])return e;for(let e of Object.keys(i?.states||{}))if(e.startsWith("sensor.")&&e.includes("moon_phase"))return e;return null}function Bl(i,e){let t=new Set(e?.excluded_entities||[]),r=new Set(e?.excluded_labels||[]),n=new Set(e?.outdoor_entities||[]),a=new Set(e?.outdoor_area_ids||[]),o=String(e?.vehicle_label||"vehicle").toLowerCase(),s=[],c=[];for(let[d,l]of Object.entries(i?.states||{})){if(t.has(d))continue;let h=l?.state;if(!h||h==="unavailable"||h==="unknown")continue;let u=i.entities?.[d];if(u&&(u.hidden===!0||u.hidden_by!=null||u.disabled_by!=null))continue;let p=Ol(i,u?.device_id);if(p.some(_=>_.disabled_by!=null)||[...Array.isArray(u?.labels)?u.labels:[],...p.flatMap(_=>Array.isArray(_.labels)?_.labels:[])].some(_=>r.has(_)||String(_).toLowerCase()===o))continue;let m=String(u?.platform||"").toLowerCase(),f=d.toLowerCase();if(["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"].some(_=>m.includes(_)||f.includes(_)))continue;let b=l?.attributes?.device_class||"",y=u?.area_id||p.find(_=>_.area_id)?.area_id||null;if((f.includes("weather")||m.includes("meteoalarm")||m.includes("dmi")||m.includes("weather"))&&(f.includes("alert")||f.includes("warning"))){(d.startsWith("binary_sensor.")&&h==="on"||d.startsWith("sensor.")&&!["0","none","off","no","clear","ok"].includes(h.toLowerCase()))&&c.push({entityId:d,title:l?.attributes?.headline||l?.attributes?.friendly_name||d,detail:l?.attributes?.description||h});continue}if(!d.startsWith("sensor.")||m==="sun"||m==="moon")continue;let v=n.has(d)||y&&a.has(y),w=kl.has(b),x=(b==="temperature"||b==="humidity")&&(jl(i,y)||f.includes("outdoor")||f.includes("outside"));if(v||w||x){let _=l?.attributes?.unit_of_measurement||"",S=y&&i?.areas?.[y]?.name?i.areas[y].name:"",C=l?.attributes?.friendly_name||d;s.push({entityId:d,name:S&&!C.toLowerCase().includes(S.toLowerCase())?`${S} \xB7 ${C}`:C,value:_?`${h} ${_}`:h,deviceClass:b})}}return{outdoorSensors:s.slice(0,6),activeAlerts:c}}var Zn=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hourlyForecast=[],this._dailyForecast=[],this._forecastLoading=!1,this._selectedHourIndex=0,this._expandedDayIndex=null,this._lastSignature="",this._throttleTimer=null,this._overflowObservers=[]}static getConfigForm(){return{schema:[{name:"entity",selector:{entity:{domain:"weather"}}},{name:"mode",selector:{select:{mode:"dropdown",options:["full","compact"]}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return K(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"full"}}setConfig(e){this._config={entity:"",mode:"full",outdoor_entities:[],outdoor_area_ids:[],excluded_entities:[],excluded_labels:[],vehicle_label:"vehicle",...e||{}},this._lastSignature="",this._hass&&this.isConnected&&(this._ensureForecasts(),this._render(!0))}connectedCallback(){this._hass&&(this._ensureForecasts(),this._render(!0))}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._cleanupOverflowObservers()}set hass(e){if(this._hass=e,!!this.isConnected){if(this._ensureForecasts(),!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},350))}}getCardSize(){return this._config.mode==="compact"?6:10}getGridOptions(){return{columns:"full"}}_cleanupOverflowObservers(){for(let e of this._overflowObservers)e.disconnect();this._overflowObservers=[]}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let r=Math.max(0,e.scrollWidth-e.clientWidth),n=r>4;e.classList.toggle("has-more-left",n&&e.scrollLeft>4),e.classList.toggle("has-more-right",n&&e.scrollLeft<r-4)};if(e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"){let r=new ResizeObserver(t);r.observe(e),this._overflowObservers.push(r)}window.requestAnimationFrame(t)}_resolveWeatherEntityId(){if(!this._hass)return null;if(this._config.entity&&this._hass.states?.[this._config.entity])return this._config.entity;for(let e of Object.keys(this._hass.states||{}))if(e.startsWith("weather."))return e;return null}async _ensureForecasts(){let e=this._resolveWeatherEntityId();if(!e||!this._hass)return;let t=Date.now(),r=ua.get(e);if(r&&t-r.fetchedAt<$l){(r.hourly!==this._hourlyForecast||r.daily!==this._dailyForecast)&&(this._hourlyForecast=r.hourly,this._dailyForecast=r.daily,this._forecastLoading=!1,this._render(!0));return}if(this._forecastLoading)return;this._forecastLoading=!0;let n=async l=>{try{let h=await this._hass.callWS({type:"call_service",domain:"weather",service:"get_forecasts",service_data:{type:l},target:{entity_id:e},return_response:!0}),p=(h?.response??h)?.[e]?.forecast;return Array.isArray(p)?p:[]}catch{return[]}},[a,o]=await Promise.all([n("hourly"),n("daily")]),s=Array.isArray(this._hass?.states?.[e]?.attributes?.forecast)?this._hass.states[e].attributes.forecast:[],c=a.length>0?a:[],d=o.length>0?o:s;ua.set(e,{hourly:c,daily:d,fetchedAt:Date.now()}),this._hourlyForecast=c,this._dailyForecast=d,this._forecastLoading=!1,this.isConnected&&this._render(!0)}_openMoreInfo(e){e&&(Xn("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_buildHourlySection(e,t,r,n,a,o){if(e.length===0)return`
        <ha-card class="section-card">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${X(K("weather.hourly",a))}</span>
          </div>
          <div class="empty-msg">
            ${X(this._forecastLoading?K("weather.loading_forecast",a):K("weather.no_forecast",a))}
          </div>
        </ha-card>
      `;let s=e.slice(0,24),c=s.map(M=>Number(M.temperature)).filter(M=>!Number.isNaN(M)),d=c.length?Math.min(...c):0,l=c.length?Math.max(...c):10,h=Math.max(2,l-d),u=s.map(M=>Math.max(0,Number(M.precipitation||0))),p=Math.max(1,...u),g=u.some(M=>M>0),m=58,f=s.length*m,b=56,y=10,w=b-y-10,x=s.map((M,$)=>{let O=Number(M.temperature),B=Number.isNaN(O)?.5:(O-d)/h;return{x:$*m+m/2,y:y+(1-B)*w}}),_="";for(let M=0;M<x.length;M+=1){let $=x[M];if(M===0)_=`M ${$.x.toFixed(1)} ${$.y.toFixed(1)}`;else{let O=x[M-1],B=(O.x+$.x)/2;_+=` C ${B.toFixed(1)} ${O.y.toFixed(1)}, ${B.toFixed(1)} ${$.y.toFixed(1)}, ${$.x.toFixed(1)} ${$.y.toFixed(1)}`}}let S=`${_} L ${x[x.length-1].x.toFixed(1)} ${b} L ${x[0].x.toFixed(1)} ${b} Z`,C=g?s.map((M,$)=>{let O=Math.max(0,Number(M.precipitation||0));if(O<=0)return"";let B=Math.max(4,O/p*20);return`<rect x="${($*m+m/2-8).toFixed(1)}" y="${(b-B).toFixed(1)}" width="16" height="${B.toFixed(1)}" rx="3" fill="rgba(41, 182, 246, 0.35)" />`}).join(""):"",E=M=>{let $=K(`cond.${M?.condition||""}`,a),O=M?.wind_speed!=null?`${Number(M.wind_speed).toFixed(1)} ${n}${M.wind_bearing!=null?` ${Ni(M.wind_bearing,a)}`:""}`:"",B=Number(M?.precipitation||0)>=.1?`${Number(M.precipitation).toFixed(1)} ${r}`:M?.precipitation_probability>=40?`${Math.round(M.precipitation_probability)}%`:"";return[$,B,O].filter(Boolean).join(" \xB7 ")},A=Math.max(0,Math.min(s.length-1,this._selectedHourIndex)),R=E(s[A]);return`
      <ha-card class="section-card">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${X(K("weather.hourly",a))}</span>
          </div>
          <span class="header-meta" id="hourly-meta">${X(R)}</span>
        </div>
        <div class="hourly-scroll" id="hourly-scroll">
          <div class="hourly-inner" style="width:${f}px;">
            <svg viewBox="0 0 ${f} ${b}" width="${f}" height="${b}" class="hourly-curve-svg" aria-hidden="true">
              <defs>
                <linearGradient id="mjTempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="rgba(66, 165, 245, 0.28)" />
                  <stop offset="100%" stop-color="rgba(66, 165, 245, 0.01)" />
                </linearGradient>
              </defs>
              ${C}
              <path d="${S}" fill="url(#mjTempGrad)" />
              <path d="${_}" fill="none" stroke="#42a5f5" stroke-width="2.2" stroke-linecap="round" />
              ${x.map((M,$)=>`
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
              ${s.map((M,$)=>{let O=new Date(M.datetime),B=$===0?K("weather.now",a):Ct(O),Y=Yn[M.condition]||"mdi:weather-cloudy",J=Number(M.precipitation||0),F=Number(M.precipitation_probability||0),ie=J>=.1?`${J.toFixed(1)} ${r}`:F>=40?`${Math.round(F)}%`:"";return`
                    <button
                      type="button"
                      class="hour-pill ${$===A?"selected":""}"
                      data-hour-idx="${$}"
                      data-hour-meta="${X(E(M))}"
                    >
                      <span class="hour-time">${X(B)}</span>
                      <ha-icon class="hour-icon" icon="${Y}"></ha-icon>
                      <span class="hour-temp">${X(Tt(M.temperature,t))}</span>
                      <span class="hour-precip">${X(ie)}</span>
                    </button>
                  `}).join("")}
            </div>
          </div>
        </div>
      </ha-card>
    `}_buildDailySection(e,t,r,n,a,o){if(e.length===0)return"";let s=e.slice(0,7),c=s.map(m=>Number(m.templow??m.temperature)).filter(m=>!Number.isNaN(m)),d=s.map(m=>Number(m.temperature)).filter(m=>!Number.isNaN(m)),l=c.length?Math.min(...c):0,h=d.length?Math.max(...d):15,u=Math.max(1,h-l),p=o==="da"?"da-DK":"en-GB",g=s.map((m,f)=>{let b=new Date(m.datetime),y=f===0?K("weather.today",o):b.toLocaleDateString(p,{weekday:"short"});y=y.charAt(0).toUpperCase()+y.slice(1).replace(/\.$/,"");let v=Yn[m.condition]||"mdi:weather-cloudy",w=K(`cond.${m.condition||""}`,o),x=Number(m.temperature),_=Number(m.templow??m.temperature),S=Math.max(0,Math.min(100,(_-l)/u*100)),C=Math.max(S+6,Math.min(100,(x-l)/u*100)),E=Math.max(6,C-S),A=Jn(_,r),R=Jn(x,r),M=Number(m.precipitation||0),$=Number(m.precipitation_probability||0),O=M>=.1?`${M.toFixed(1)} ${n}`:$>=40?`${Math.round($)}%`:"",B="";f===0&&!Number.isNaN(t)&&(B=`<span class="range-now-dot" style="left:${Math.max(S,Math.min(C,(t-l)/u*100)).toFixed(1)}%;"></span>`);let Y=[`<span class="daily-detail-chip"><ha-icon icon="${v}"></ha-icon><span>${X(w)}</span></span>`];if(M>=.1||$>=15){let F=[];M>=.1&&F.push(`${M.toFixed(1)} ${n}`),$>=15&&F.push(K("scale.rain_chance",o,{percent:Math.round($)})),Y.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-rainy"></ha-icon><span>${X(F.join(" \xB7 "))}</span></span>`)}if(m.wind_speed!=null){let F=m.wind_bearing!=null?` ${Ni(m.wind_bearing,o)}`:"";Y.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-windy"></ha-icon><span>${X(`${Number(m.wind_speed).toFixed(1)} ${a}${F}`)}</span></span>`)}m.humidity!=null&&Y.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:water-percent"></ha-icon><span>${Math.round(Number(m.humidity))}%</span></span>`);let J=this._expandedDayIndex===f;return`
          <div class="daily-item ${J?"expanded":""}" data-day-item="${f}">
            <button type="button" class="daily-row" data-day-idx="${f}" aria-expanded="${J?"true":"false"}">
              <span class="daily-day">${X(y)}</span>
              <div class="daily-icon-col">
                <ha-icon icon="${v}"></ha-icon>
                <span class="daily-precip">${X(O)}</span>
              </div>
              <span class="daily-low">${X(Tt(_,r))}</span>
              <div class="daily-range-track">
                <div
                  class="daily-range-fill"
                  style="left:${S.toFixed(1)}%;width:${E.toFixed(1)}%;background:linear-gradient(90deg, ${A} 0%, ${R} 100%);"
                ></div>
                ${B}
              </div>
              <span class="daily-high">${X(Tt(x,r))}</span>
              <ha-icon class="daily-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
            <div class="daily-details">${Y.join("")}</div>
          </div>
        `}).join("");return`
      <ha-card class="section-card">
        <div class="card-header">
          <ha-icon icon="mdi:calendar-week"></ha-icon>
          <span>${X(K("weather.daily",o))}</span>
        </div>
        <div class="daily-list">${g}</div>
      </ha-card>
    `}_buildSunCard(e,t,r){if(!e)return"";let n=e.minutesToTransition!==null?e.isAboveHorizon?K("sun.until_sunset",t,{duration:Qn(e.minutesToTransition,t)}):K("sun.until_sunrise",t,{duration:Qn(e.minutesToTransition,t)}):e.isAboveHorizon?K("sun.above_horizon",t):K("sun.below_horizon",t),a=e.daylightMinutes!==null?Qn(e.daylightMinutes,t):"--",o=r?`
        <div class="astro-foot-row">
          <span>${X(K("sun.daylight",t))}: <strong>${X(a)}</strong></span>
          ${e.elevation!==null?`<span>${e.elevation.toFixed(1)}\xB0</span>`:""}
        </div>
      `:`
        <div class="sun-schedule">
          <div class="sun-step">
            <span class="sun-step-label">${X(K("sun.dawn",t))}</span>
            <span class="sun-step-time">${X(Ct(e.nextDawn))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${X(K("sun.sunrise",t))}</span>
            <span class="sun-step-time">${X(Ct(e.todayRise||e.nextRising))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${X(K("sun.noon",t))}</span>
            <span class="sun-step-time">${X(Ct(e.nextNoon))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${X(K("sun.sunset",t))}</span>
            <span class="sun-step-time">${X(Ct(e.todaySet||e.nextSetting))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${X(K("sun.dusk",t))}</span>
            <span class="sun-step-time">${X(Ct(e.nextDusk))}</span>
          </div>
        </div>
        <div class="astro-foot-row">
          <span>${X(K("sun.daylight",t))}: <strong>${X(a)}</strong></span>
          ${e.elevation!==null?`<span>${X(K("sun.elevation",t))}: <strong>${e.elevation.toFixed(1)}\xB0</strong></span>`:""}
          ${e.azimuth!==null?`<span>${X(K("sun.azimuth",t))}: <strong>${Math.round(e.azimuth)}\xB0 ${X(Ni(e.azimuth,t))}</strong></span>`:""}
        </div>
      `;return`
      <ha-card class="section-card astro-card clickable" data-more-info="sun.sun" tabindex="0" role="button">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:weather-sunny" style="color:#ffb300;"></ha-icon>
            <span>${X(K("sun.title",t))}</span>
          </div>
          <span class="header-meta">${X(n)}</span>
        </div>
        ${Dl(e,r)}
        ${o}
      </ha-card>
    `}_buildMoonCard(e,t,r){let n=new Date,a=pa(e),o=Nl(n),s=a?e?.states?.[a]?.state:null,c=s&&Pi.en[`moon.phase.${s}`]?s:o.computedPhaseKey,d=K(`moon.phase.${c}`,t),l=ha(o.nextFullMoon,n,t),h=ha(o.nextNewMoon,n,t),u=t==="da"?o.ageDays.toFixed(1).replace(".",","):o.ageDays.toFixed(1);return`
      <ha-card
        class="section-card astro-card ${a?"clickable":""}"
        ${a?`data-more-info="${X(a)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:moon-waning-crescent" style="color:#f3d98b;"></ha-icon>
            <span>${X(K("moon.title",t))}</span>
          </div>
          <span class="header-meta">${X(K("moon.illumination",t,{percent:o.illuminationPercent}))}</span>
        </div>
        <div class="moon-main">
          ${Pl(o.phaseFraction,r?46:56)}
          <div class="moon-info">
            <div class="moon-phase-name">${X(d)}</div>
            <div class="moon-age">${X(K("moon.age",t,{days:u}))}</div>
          </div>
        </div>
        <div class="moon-events ${r?"compact":""}">
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-full" style="color:#f3d98b;"></ha-icon>
              <span>${X(K("moon.next_full",t))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${X(l.dateTime)}</strong>
              <span class="moon-rel">${X(l.relative)}</span>
            </span>
          </div>
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-new" style="color:var(--secondary-text-color);"></ha-icon>
              <span>${X(K("moon.next_new",t))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${X(h.dateTime)}</strong>
              <span class="moon-rel">${X(h.relative)}</span>
            </span>
          </div>
        </div>
      </ha-card>
    `}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=El(this._hass),r=this._resolveWeatherEntityId(),n=r?this._hass.states?.[r]:null;if(!n){this.shadowRoot.innerHTML=`
        <ha-card style="padding:20px;text-align:center;color:var(--secondary-text-color);">
          ${X(K("weather.empty",t))}
        </ha-card>
      `;return}let a=this._config.mode==="compact",o=n.attributes||{},s=String(n.state||"cloudy"),c=Number(o.temperature),d=o.temperature_unit||"\xB0C",l=o.wind_speed_unit||"km/h",h=o.precipitation_unit||"mm",u=o.pressure_unit||"hPa",p=o.visibility_unit||"km",g=this._hass.states?.["sun.sun"],m=pa(this._hass),f=m?this._hass.states?.[m]?.state:"",{outdoorSensors:b,activeAlerts:y}=Bl(this._hass,this._config),v=[t,this._config.mode,r,s,o.temperature,o.humidity,o.wind_speed,o.wind_bearing,o.pressure,o.cloud_coverage,g?.state,Math.round(Number(g?.attributes?.elevation||0)*2),f,this._hourlyForecast.length,this._dailyForecast.length,this._forecastLoading?1:0,b.map(G=>`${G.entityId}:${G.value}`).join(","),y.map(G=>`${G.entityId}:${G.title}`).join(",")].join("|");if(!e&&v===this._lastSignature)return;this._lastSignature=v;let w=this.shadowRoot.getElementById("hourly-scroll")?.scrollLeft||0;this._cleanupOverflowObservers();let x=da[s]||da.partlycloudy,_=Yn[s]||"mdi:weather-partly-cloudy",S=K(`cond.${s}`,t),C=o.apparent_temperature!=null?Number(o.apparent_temperature):d==="\xB0C"?Il(c,Number(o.wind_speed),l,Number(o.humidity)):null,E=C!==null&&!Number.isNaN(C)&&Math.abs(C-c)>=.8,A=this._dailyForecast[0]||null,R=A?.temperature!=null?Tt(A.temperature,d):"",M=A?.templow!=null?Tt(A.templow,d):"",$=A?.precipitation!=null&&Number(A.precipitation)>0?`${Number(A.precipitation).toFixed(1)} ${h}`:"",O=o.wind_bearing!=null?Number(o.wind_bearing):null,B=O!==null?Ni(O,t):"",Y=o.wind_speed!=null?`${Number(o.wind_speed).toFixed(1)} ${l}${B?` \xB7 ${B}`:""}`:"",J=a?`
        <div class="hero-pills">
          ${Y?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-windy"></ha-icon>
                  <span>${X(Y)}</span>
                </span>
              `:""}
          ${o.humidity!=null?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:water-percent"></ha-icon>
                  <span>${Math.round(Number(o.humidity))}%</span>
                </span>
              `:""}
          ${$?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-rainy"></ha-icon>
                  <span>${X($)}</span>
                </span>
              `:o.pressure!=null?`
                  <span class="hero-pill">
                    <ha-icon icon="mdi:gauge"></ha-icon>
                    <span>${Math.round(Number(o.pressure))} ${X(u)}</span>
                  </span>
                `:""}
        </div>
      `:"",F=`
      <ha-card
        class="hero-card clickable"
        data-more-info="${X(r)}"
        tabindex="0"
        role="button"
        style="--hero-fg:${x.fg};--hero-tint:${x.tint};--hero-border:${x.border};"
      >
        <div class="hero-top">
          <div class="hero-icon-box">
            <ha-icon icon="${_}"></ha-icon>
          </div>
          <div class="hero-temp-block">
            <div class="hero-temp">${X(Tt(c,d,1))}</div>
            <div class="hero-cond">${X(S)}</div>
          </div>
          <div class="hero-right">
            ${R&&M?`<div class="hero-hl">${X(K("weather.high_low",t,{high:R,low:M}))}</div>`:""}
            ${E?`<div class="hero-feels">${X(K("weather.feels_like",t,{temp:Tt(C,d)}))}</div>`:""}
          </div>
        </div>
        ${J}
      </ha-card>
    `,ie="";if(!a){let G=Q=>b.find(L=>L.deviceClass===Q)?.entityId||r,V=[];if(o.wind_speed!=null){let Q=O!==null?(O+180)%360:0,L=Cl(o.wind_speed,l,t),I=[B?`${B} \xB7 ${L}`:L,o.wind_gust_speed!=null?K("weather.gust",t,{value:`${Number(o.wind_gust_speed).toFixed(1)} ${l}`}):""].filter(Boolean);V.push({label:K("weather.wind",t),value:`${Number(o.wind_speed).toFixed(1)} ${l}`,sub:I[0]||"",icon:O!==null?"mdi:navigation":"mdi:weather-windy",iconRotate:O!==null?Q:null,color:"#26a69a",targetEntityId:G("wind_speed")})}if(o.humidity!=null&&V.push({label:K("weather.humidity",t),value:`${Math.round(Number(o.humidity))}%`,sub:o.dew_point!=null?K("weather.dew_point",t,{value:Tt(o.dew_point,d,1)}):"",icon:"mdi:water-percent",color:"#29b6f6",targetEntityId:G("humidity")}),o.pressure!=null&&V.push({label:K("weather.pressure",t),value:`${Math.round(Number(o.pressure))} ${u}`,sub:Ml(o.pressure,u,t),icon:"mdi:gauge",color:"#7e57c2",targetEntityId:G("atmospheric_pressure")}),o.cloud_coverage!=null&&V.push({label:K("weather.clouds",t),value:`${Math.round(Number(o.cloud_coverage))}%`,sub:Ll(o.cloud_coverage,t),icon:"mdi:cloud-outline",color:"#90a4ae",targetEntityId:r}),o.uv_index!=null){let Q=Al(o.uv_index,t);V.push({label:K("weather.uv",t),value:Number(o.uv_index).toFixed(1),sub:Q.label,icon:"mdi:sun-wireless-outline",color:Q.color,targetEntityId:G("uv_index")})}o.visibility!=null&&V.push({label:K("weather.visibility",t),value:`${Number(o.visibility).toFixed(1)} ${p}`,sub:"",icon:"mdi:eye-outline",color:"#42a5f5",targetEntityId:r}),E&&V.push({label:K("weather.feels_like_label",t),value:Tt(C,d,1),sub:"",icon:"mdi:thermometer",color:Jn(C,d),targetEntityId:r}),$&&V.push({label:K("weather.precipitation",t),value:$,sub:K("weather.today",t),icon:"mdi:weather-rainy",color:"#29b6f6",targetEntityId:G("precipitation")}),V.length>0&&(ie=`
          <div class="metrics-grid">
            ${V.map(Q=>`
                  <ha-card
                    class="metric-tile clickable"
                    data-more-info="${X(Q.targetEntityId||r)}"
                    tabindex="0"
                    role="button"
                  >
                    <div class="metric-icon" style="color:${Q.color};background:color-mix(in srgb, ${Q.color} 16%, transparent);">
                      <ha-icon icon="${Q.icon}" ${Q.iconRotate!==null&&Q.iconRotate!==void 0?`style="transform:rotate(${Q.iconRotate}deg);"`:""}></ha-icon>
                    </div>
                    <div class="metric-body">
                      <div class="metric-label">${X(Q.label)}</div>
                      <div class="metric-value">${X(Q.value)}</div>
                      ${Q.sub?`<div class="metric-sub">${X(Q.sub)}</div>`:""}
                    </div>
                  </ha-card>
                `).join("")}
          </div>
        `)}let re=y.length>0?y.map(G=>`
                <ha-card class="alert-banner clickable" data-more-info="${X(G.entityId)}" tabindex="0" role="button">
                  <div class="alert-icon"><ha-icon icon="mdi:weather-lightning-rainy"></ha-icon></div>
                  <div class="alert-body">
                    <div class="alert-title">${X(G.title)}</div>
                    <div class="alert-detail">${X(G.detail)}</div>
                  </div>
                </ha-card>
              `).join(""):"",U=!a&&b.length>0?`
          <ha-card class="section-card">
            <div class="card-header">
              <ha-icon icon="mdi:thermometer-lines"></ha-icon>
              <span>${X(K("weather.measured_outside",t))}</span>
            </div>
            <div class="outdoor-list">
              ${b.map(G=>`
                    <button type="button" class="outdoor-row" data-more-info="${X(G.entityId)}">
                      <span class="outdoor-name">${X(G.name)}</span>
                      <span class="outdoor-val">${X(G.value)}</span>
                    </button>
                  `).join("")}
            </div>
          </ha-card>
        `:"",Z=this._buildHourlySection(this._hourlyForecast,d,h,l,t,a),he=a?"":this._buildDailySection(this._dailyForecast,c,d,h,l,t),H=Rl(this._hass),T=this._buildSunCard(H,t,a),q=this._buildMoonCard(this._hass,t,a),te=a?`
        <div class="weather-stack compact">
          ${re}
          ${F}
          ${Z}
          <div class="astro-pair">
            ${T}
            ${q}
          </div>
        </div>
      `:`
        <div class="weather-full-root">
          ${re}
          <div class="weather-columns">
            <div class="weather-col">
              ${F}
              ${ie}
              ${U}
              ${T}
              ${q}
            </div>
            <div class="weather-col">
              ${Z}
              ${he}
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
        ha-card.alert-banner {
          padding: 12px 14px;
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.14);
          border-color: rgba(var(--rgb-error-color, 244, 67, 54), 0.35);
        }
        .alert-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.2);
          color: var(--error-color, #f44336);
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
        .alert-title {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .alert-detail {
          font-size: 12px;
          color: var(--secondary-text-color);
          margin-top: 2px;
        }
      </style>
      ${te}
    `;let ue=this.shadowRoot.getElementById("hourly-scroll");ue&&(w>0&&window.requestAnimationFrame(()=>{ue.scrollLeft=w}),this._bindHorizontalOverflowFade(ue));let j=this.shadowRoot.querySelectorAll("[data-hour-idx]"),N=this.shadowRoot.querySelectorAll("[data-hour-dot-idx]"),ne=this.shadowRoot.getElementById("hourly-meta");j.forEach(G=>{G.addEventListener("click",()=>{let V=Number(G.getAttribute("data-hour-idx"));Number.isNaN(V)||V===this._selectedHourIndex||(Xn("selection"),this._selectedHourIndex=V,j.forEach(Q=>{Q.classList.toggle("selected",Number(Q.getAttribute("data-hour-idx"))===V)}),N.forEach(Q=>{let L=Number(Q.getAttribute("data-hour-dot-idx"))===V;Q.setAttribute("r",L?"4.4":"2.4"),Q.setAttribute("fill",L?"#42a5f5":"var(--ha-card-background, var(--card-background-color))")}),ne&&(ne.textContent=G.getAttribute("data-hour-meta")||""))})});let fe=this.shadowRoot.querySelectorAll("[data-day-item]");this.shadowRoot.querySelectorAll("[data-day-idx]").forEach(G=>{G.addEventListener("click",()=>{let V=Number(G.getAttribute("data-day-idx"));Number.isNaN(V)||(Xn("selection"),this._expandedDayIndex=this._expandedDayIndex===V?null:V,fe.forEach(Q=>{let L=Number(Q.getAttribute("data-day-item"))===this._expandedDayIndex;Q.classList.toggle("expanded",L),Q.querySelector("[data-day-idx]")?.setAttribute("aria-expanded",L?"true":"false")}))})}),this.shadowRoot.querySelectorAll("[data-more-info]").forEach(G=>{let V=G.getAttribute("data-more-info");V&&(G.addEventListener("click",()=>this._openMoreInfo(V)),G.addEventListener("keydown",Q=>{(Q.key==="Enter"||Q.key===" ")&&(Q.preventDefault(),this._openMoreInfo(V))}))})}};customElements.get("mj-weather-card")||customElements.define("mj-weather-card",Zn);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-weather-card")||window.customCards.push({type:"mj-weather-card",name:"MJ Weather",description:"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases."});var Hl={dashboard_path:null,title:null,language:null,navigation:{use_navbar_card:!0,use_bubble_popups:!0,show_media_player:!0,desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0},home:{weather_entity:null,house_mode_entity:null,all_lights_entity:null,quick_scenes:[],quick_launcher:[],preheat_temp_threshold:5,preheat_morning_start:"05:30",preheat_morning_end:"09:30",preheat_calendar_window_minutes:90,ev_low_battery_threshold:35,air_quality_pm25_threshold:25,air_quality_co2_threshold:1e3,high_humidity_threshold:72,show_attention_section:!0},lighting:{priority_labels:[]},weather:{outdoor_entities:[],outdoor_area_ids:[]},energy:{price_entity:null,price_level_entity:null,remaining_lowest_entity:null,today_lowest_entity:null,today_highest_entity:null,tomorrow_lowest_entity:null,tomorrow_highest_entity:null,threshold_entities:[],related_entities:[],chart_card:null},vehicles:{label:"vehicle",items:[]},rooms:{floor_order:[],show_device_shortcut:!0},system:{low_battery_threshold:20,show_repairs:!0,show_updates:!0,show_unavailable:!0},exclusions:{floors:[],areas:[],devices:[],entities:[],labels:[]}};function ma(i,e){let t={...i};if(!e||typeof e!="object"||Array.isArray(e))return t;for(let[r,n]of Object.entries(e)){if(n===void 0)continue;let a=t[r],o=a!==null&&typeof a=="object"&&!Array.isArray(a)&&n!==null&&typeof n=="object"&&!Array.isArray(n);t[r]=o?ma(a,n):n}return t}function Ye(i){let e=i&&typeof i.options=="object"&&i.options!==null?i.options:i||{},t=ma(Hl,e),r="";if(!t.dashboard_path&&typeof window<"u"&&window.location?.pathname){let a=window.location.pathname.split("/").filter(Boolean)[0]||"";a&&!["config","profile","developer-tools","auth"].includes(a)&&(r=a)}let n=String(t.dashboard_path||r||"lovelace").replace(/^\/+|\/+$/g,"");return t.dashboard_path=n||"lovelace",t}var ya="mj_home_scroll:";var ir=new Map,ga=!1,fa=window.location.pathname,Ri=null,er=null;function ba(i){return/\/(room_|vehicle_|system_)/.test(String(i||""))}function Fl(i,e,t){return t?!0:!i||i===e?!1:!!(ba(i)&&!ba(e)||/\/(climate|security|calendar|system)$/.test(i)&&/\/more$/.test(e))}function _a(){let i=[],e=document.querySelector("home-assistant");if(!e)return i;let t=[{node:e,depth:0}],r=new Set;for(;t.length>0;){let{node:n,depth:a}=t.shift();if(!n||r.has(n)||a>7)continue;r.add(n);let o=n.shadowRoot;if(o){let s=o.querySelector("#view, hui-view-container");s&&i.push(s);let c=o.querySelectorAll("home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root, hui-view-container");for(let d of c)t.push({node:d,depth:a+1})}if(n.children)for(let s of n.children){let c=s.tagName;(c==="HA-PANEL-LOVELACE"||c==="PARTIAL-PANEL-RESOLVER"||c==="HUI-ROOT"||c==="HUI-VIEW-CONTAINER")&&t.push({node:s,depth:a+1})}}return i}function zl(){let i=Math.max(window.scrollY||0,document.documentElement?.scrollTop||0,document.body?.scrollTop||0);for(let e of _a())typeof e.scrollTop=="number"&&e.scrollTop>i&&(i=e.scrollTop);return Math.round(i)}function ql(i){let e=!1,t=_a();for(let a of t){let o=(a.scrollHeight||0)-(a.clientHeight||0);if(o>20){let s=Math.min(i,o);a.scrollTop=s,o>=i-8&&Math.abs(a.scrollTop-s)<=6&&(e=!0)}}let n=((document.scrollingElement||document.documentElement)?.scrollHeight||0)-window.innerHeight;if(n>20){let a=Math.min(i,n);window.scrollTo({top:a,behavior:"instant"}),n>=i-8&&Math.abs((window.scrollY||0)-a)<=6&&(e=!0)}return e}function tr(i=window.location.pathname){if(!i)return;let e=zl();ir.set(i,e);try{window.sessionStorage?.setItem(`${ya}${i}`,String(e))}catch{}}function Vl(i){if(ir.has(i))return ir.get(i);try{let e=window.sessionStorage?.getItem(`${ya}${i}`);if(e!=null){let t=Number(e);if(!Number.isNaN(t)&&t>0)return t}}catch{}return 0}function Ul(i){Ri&&(Ri(),Ri=null);let e=Vl(i);if(!e||e<10)return;let t=!1,r=Date.now(),n=null,a=null,o=()=>{t=!0,n!==null&&(window.cancelAnimationFrame(n),n=null),a!==null&&(window.clearTimeout(a),a=null),window.removeEventListener("touchstart",o,{capture:!0}),window.removeEventListener("wheel",o,{capture:!0})};window.addEventListener("touchstart",o,{passive:!0,capture:!0}),window.addEventListener("wheel",o,{passive:!0,capture:!0}),Ri=o;let s=()=>{if(t||window.location.pathname!==i){o();return}let c=ql(e),d=Date.now()-r;if(c&&d>180){o();return}if(d>=1e3){o();return}a=window.setTimeout(()=>{n=window.requestAnimationFrame(s)},45)};n=window.requestAnimationFrame(s)}function va(){if(ga)return;ga=!0,window.__mjHomeSaveScroll=()=>tr(window.location.pathname);let i=()=>{er===null&&(er=window.setTimeout(()=>{er=null,tr(window.location.pathname)},100))};window.addEventListener("scroll",i,{passive:!0,capture:!0}),window.addEventListener("pointerdown",()=>{tr(window.location.pathname)},{passive:!0,capture:!0});let e=t=>{let r=window.location.pathname,n=fa;r!==n&&(fa=r,Fl(n,r,t)&&Ul(r))};window.addEventListener("popstate",()=>e(!0)),window.addEventListener("location-changed",()=>e(!1))}var Di={en:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalist, registry-driven dynamic dashboard with responsive navigation and popups.","views.home":"Home","views.rooms":"Rooms","views.energy":"Energy","views.vehicles":"Vehicles","views.more":"More","views.climate":"Climate","views.lights":"Lights","views.media":"Media","views.security":"Security","views.sensors":"Sensors","views.calendar":"Calendar","views.weather":"Weather","views.automations":"Automations","views.system":"System","views.devices":"Devices","views.batteries":"Batteries","views.updates":"Updates","views.unavailable":"Unavailable","views.repairs":"Repairs","sections.electricity_prices":"Electricity prices","sections.active_now":"Active now","sections.active_lights":"Active lights","sections.playing_now":"Playing now","sections.home_overview":"Overview","sections.attention":"Attention","sections.floors":"Floors","sections.quick_scenes":"Quick scenes","sections.quick_launcher":"Quick actions","sections.house_mode":"House mode","sections.blinds":"Blinds","sections.cameras":"Cameras","sections.preheat_vehicles":"Preheat vehicle","home.indoor_climate":"Indoor climate","home.security_overview":"Security & cameras","home.calendar_overview":"Calendar","home.media_overview":"Media","lights.manage_active":"All lights","lights.unassigned":"Other lights","lights.scenes":"Scenes","lights.all_off":"All lights are off","lights.no_lights":"No lights found","energy.current_price":"Current price","energy.lowest_remaining_today":"Lowest remaining today","energy.lowest_remaining_short":"Lowest left","energy.lowest_today":"Lowest today","energy.highest_today":"Highest today","energy.lowest_tomorrow":"Lowest tomorrow","energy.highest_tomorrow":"Highest tomorrow","energy.daily_highlights":"Daily highlights","energy.price_thresholds":"Price thresholds","energy.managed_devices":"Related devices","energy.power_and_energy":"Power & energy","energy.open_full_view":"Full view","energy.high_price_alert":"High electricity price","energy.cheap_now_title":"Cheap electricity now","energy.cheap_now_subtitle":"Good time for appliances or charging","rooms.other_areas":"Other areas","rooms.no_areas":"No areas configured in Home Assistant","rooms.lights":"Lights","rooms.climate_and_comfort":"Climate & comfort","rooms.media":"Media","rooms.cameras_and_sensors":"Cameras & environment","rooms.environment":"Environment","rooms.switches_and_controls":"Controls","rooms.devices":"Devices","rooms.open_devices":"View all devices","rooms.devices_in_area":"Devices in {area}","rooms.no_entities":"No visible entities in this area","rooms.no_devices":"No devices assigned to this area","rooms.turn_off_area_lights":"All off","vehicles.fleet_map":"Fleet map","vehicles.battery_and_range":"Battery & range","vehicles.charging_control":"Charging control","vehicles.climate_and_comfort":"Climate & comfort","vehicles.security_and_access":"Security & access","vehicles.remote_and_tracking":"Remote & tracking","vehicles.remote_controls":"Remote controls","vehicles.location_and_tracking":"Location & tracking","vehicles.no_vehicles":"No vehicles configured or labeled","vehicles.charging_now":"Charging","climate.thermostats":"Thermostats","climate.blinds_and_covers":"Blinds & covers","climate.air_quality_and_fans":"Air quality & fans","climate.no_devices":"No climate devices found","media.by_area":"Media players","media.music_center":"Music","media.other_players":"TV & other players","media.unassigned":"Other media players","media.no_players":"No media players found","security.cameras":"Cameras","security.overview":"Security overview","security.locks":"Locks","security.doors_and_windows":"Doors & windows","security.doors_and_safety":"Doors, locks & safety","security.safety_and_motion":"Safety & motion","security.indoor_activity":"Indoor activity","security.all_secured":"All doors, locks & safety sensors are clear","security.all_quiet":"No active motion or presence right now","security.no_devices":"No security devices found","calendar.schedule":"Schedule","calendar.todo_lists":"To-do lists","calendar.no_calendars":"No calendars or to-do lists found","system.overview":"System overview","system.health":"System health","system.attention_needed":"Needs attention","system.all_healthy":"All systems healthy","system.quick_access":"Maintenance & tools","system.devices_count":"{count} devices","system.low_batteries_count":"{count} low","system.updates_count":"{count} pending","system.unavailable_count":"{count} unavailable","system.short_batteries":"{count} low batteries","system.short_updates":"{count} updates","system.short_unavailable":"{count} unavailable","system.repairs_count":"{count} issues","system.all_good":"All clear","system.no_low_batteries":"All batteries are healthy","system.no_updates":"Everything is up to date","system.no_unavailable":"All entities are available","system.no_repairs":"No active repair issues","system.unassigned_devices":"Unassigned devices","system.open_settings":"Settings","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"Healthy","system.backup_attention":"Check backup","actions.turn_off_all":"All off","actions.pause_all":"Pause","actions.open_all":"Open all","actions.close_all":"Close all","actions.open_devices":"Devices","badges.lights_on":"Lights on","badges.media_playing":"Playing","badges.system_attention":"System","more.lights_summary":"{count} lights","more.climate_summary":"{count} climate controls","more.security_summary":"{count} cameras & sensors","more.sensors_summary":"{count} sensors","more.calendar_summary":"Schedule & to-do","more.weather_summary":"Forecast, sun & moon","more.automations_summary":"{count} automations","more.sections_title":"Explore"},da:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalistisk, registerdrevet dynamisk dashboard med responsiv navigation og popups.","views.home":"Hjem","views.rooms":"Rum","views.energy":"Energi","views.vehicles":"Biler","views.more":"Mere","views.climate":"Klima","views.lights":"Lys","views.media":"Medier","views.security":"Sikkerhed","views.sensors":"Sensorer","views.calendar":"Kalender","views.weather":"Vejr","views.automations":"Automatiseringer","views.system":"System","views.devices":"Enheder","views.batteries":"Batterier","views.updates":"Opdateringer","views.unavailable":"Utilg\xE6ngelige","views.repairs":"Reparationer","sections.electricity_prices":"Elpriser","sections.active_now":"Aktivt lige nu","sections.active_lights":"T\xE6ndte lys","sections.playing_now":"Spiller nu","sections.home_overview":"Overblik","sections.attention":"Opm\xE6rksomhed","sections.floors":"Etager","sections.quick_scenes":"Hurtige scener","sections.quick_launcher":"Hurtighandlinger","sections.house_mode":"Hustilstand","sections.blinds":"Gardiner","sections.cameras":"Kameraer","sections.preheat_vehicles":"Forvarm bil","home.indoor_climate":"Indeklima","home.security_overview":"Sikkerhed & kameraer","home.calendar_overview":"Kalender","home.media_overview":"Medier","lights.manage_active":"Alle lys","lights.unassigned":"\xD8vrige lys","lights.scenes":"Scener","lights.all_off":"Alt lys er slukket","lights.no_lights":"Ingen lys fundet","energy.current_price":"Aktuel pris","energy.lowest_remaining_today":"Laveste tilbage i dag","energy.lowest_remaining_short":"Billigst","energy.lowest_today":"Laveste i dag","energy.highest_today":"H\xF8jeste i dag","energy.lowest_tomorrow":"Laveste i morgen","energy.highest_tomorrow":"H\xF8jeste i morgen","energy.daily_highlights":"Dagens h\xF8jdepunkter","energy.price_thresholds":"Prisgr\xE6nser","energy.managed_devices":"Tilknyttede enheder","energy.power_and_energy":"Str\xF8m & energi","energy.open_full_view":"Fuld oversigt","energy.high_price_alert":"H\xF8j elpris","energy.cheap_now_title":"Billig str\xF8m lige nu","energy.cheap_now_subtitle":"Godt tidspunkt til vask eller opladning","rooms.other_areas":"\xD8vrige omr\xE5der","rooms.no_areas":"Ingen omr\xE5der konfigureret i Home Assistant","rooms.lights":"Lys","rooms.climate_and_comfort":"Klima & komfort","rooms.media":"Medier","rooms.cameras_and_sensors":"Kameraer & milj\xF8","rooms.environment":"Milj\xF8","rooms.switches_and_controls":"Styring","rooms.devices":"Enheder","rooms.open_devices":"Vis alle enheder","rooms.devices_in_area":"Enheder i {area}","rooms.no_entities":"Ingen synlige entiteter i dette omr\xE5de","rooms.no_devices":"Ingen enheder tilknyttet dette omr\xE5de","rooms.turn_off_area_lights":"Sluk alt","vehicles.fleet_map":"Kort over biler","vehicles.battery_and_range":"Batteri & r\xE6kkevidde","vehicles.charging_control":"Opladning","vehicles.climate_and_comfort":"Klima & komfort","vehicles.security_and_access":"Sikkerhed & adgang","vehicles.remote_and_tracking":"Fjernstyring & sporing","vehicles.remote_controls":"Fjernstyring","vehicles.location_and_tracking":"Placering & sporing","vehicles.no_vehicles":"Ingen biler konfigureret eller m\xE6rket","vehicles.charging_now":"Lader","climate.thermostats":"Termostater","climate.blinds_and_covers":"Gardiner & afsk\xE6rmning","climate.air_quality_and_fans":"Luftkvalitet & bl\xE6sere","climate.no_devices":"Ingen klimaenheder fundet","media.by_area":"Medieafspillere","media.music_center":"Musik","media.other_players":"TV & \xF8vrige afspillere","media.unassigned":"\xD8vrige medieafspillere","media.no_players":"Ingen medieafspillere fundet","security.cameras":"Kameraer","security.overview":"Sikkerhedsoverblik","security.locks":"L\xE5se","security.doors_and_windows":"D\xF8re & vinduer","security.doors_and_safety":"D\xF8re, l\xE5se & sikkerhed","security.safety_and_motion":"Sikkerhed & bev\xE6gelse","security.indoor_activity":"Indend\xF8rs aktivitet","security.all_secured":"Alle d\xF8re, l\xE5se og sikkerhedssensorer er sikrede","security.all_quiet":"Ingen aktiv bev\xE6gelse eller tilstedev\xE6relse lige nu","security.no_devices":"Ingen sikkerhedsenheder fundet","calendar.schedule":"Kalender","calendar.todo_lists":"Opgavelister","calendar.no_calendars":"Ingen kalendere eller opgavelister fundet","system.overview":"Systemoversigt","system.health":"Systemstatus","system.attention_needed":"Kr\xE6ver opm\xE6rksomhed","system.all_healthy":"Alt k\xF8rer som det skal","system.quick_access":"Vedligeholdelse & v\xE6rkt\xF8jer","system.devices_count":"{count} enheder","system.low_batteries_count":"{count} lave","system.updates_count":"{count} tilg\xE6ngelige","system.unavailable_count":"{count} utilg\xE6ngelige","system.short_batteries":"{count} lave batterier","system.short_updates":"{count} opdateringer","system.short_unavailable":"{count} utilg\xE6ngelige","system.repairs_count":"{count} problemer","system.all_good":"Alt i orden","system.no_low_batteries":"Alle batterier har det godt","system.no_updates":"Alt er opdateret","system.no_unavailable":"Alle entiteter er tilg\xE6ngelige","system.no_repairs":"Ingen aktive reparationsproblemer","system.unassigned_devices":"Enheder uden omr\xE5de","system.open_settings":"Indstillinger","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"I orden","system.backup_attention":"Tjek backup","actions.turn_off_all":"Sluk alt","actions.pause_all":"Pause","actions.open_all":"\xC5bn alle","actions.close_all":"Luk alle","actions.open_devices":"Enheder","badges.lights_on":"T\xE6ndte lys","badges.media_playing":"Afspiller","badges.system_attention":"System","more.lights_summary":"{count} lys","more.climate_summary":"{count} klimaenheder","more.security_summary":"{count} kameraer & sensorer","more.sensors_summary":"{count} sensorer","more.calendar_summary":"Kalender & opgaver","more.weather_summary":"Prognose, sol & m\xE5ne","more.automations_summary":"{count} automatiseringer","more.sections_title":"Udforsk"}};function Te(i,e){let t=i?.language||i?.display_language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function k(i,e="en",t={}){let n=(Di[e]||Di.en||{})[i]??Di.en?.[i]??Di.da?.[i]??i;for(let[a,o]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(o));return n}var Wl=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","problem"]),Gl=new Set(["motion","occupancy","presence","moisture","smoke","gas","carbon_monoxide","tamper","vibration","sound"]),Kl=new Set(["door","window","garage_door","opening"]);function ct(i){return Array.isArray(i)?new Set(i.map(e=>String(e))):new Set}function bt(i){return String(i||"").split(".")[0]}function Me(i,e){return i?.entities?.[e]||null}function Yl(i,e){return e&&i?.devices?.[e]||null}function Oi(i,e){let t=[],r=new Set,n=e||null,a=0;for(;n&&!r.has(n)&&a<6;){r.add(n);let o=Yl(i,n);if(!o)break;t.push(o),n=o.parent_device_id||null,a+=1}return t}function ji(i,e){for(let t of Oi(i,e))if(t.area_id)return t.area_id;return null}function nr(i,e){return Oi(i,e).some(t=>t.disabled_by!=null)}function rr(i,e,t){return!t||t.size===0||!e?!1:t.has(e)?!0:Oi(i,e).some(r=>t.has(r.id))}function ar(i,e){let t=[];for(let r of Oi(i,e))Array.isArray(r.labels)&&t.push(...r.labels);return t}function pt(i,e){let t=Me(i,e);return t?.area_id?t.area_id:ji(i,t?.device_id)}function wa(i,e,t=!1){let r=new Set,n=Me(i,e);if(Array.isArray(n?.labels)&&n.labels.forEach(a=>r.add(a)),t){for(let s of ar(i,n?.device_id))r.add(s);let a=pt(i,e),o=a?i?.areas?.[a]:null;Array.isArray(o?.labels)&&o.labels.forEach(s=>r.add(s))}return r}function ht(i,e){return i?.states?.[e]?.attributes?.friendly_name||e}function At(i){return i?.name_by_user||i?.name||i?.id||"Device"}var Xl=new Set(["temperature","humidity","illuminance","power","energy","carbon_dioxide","pm25","aqi"]),Ql=new Set(["motion","occupancy","presence","door","window","garage_door","opening","moisture","smoke","carbon_monoxide","gas","tamper"]);function xa(i,e){if(bt(e)!=="sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return Xl.has(t)}function ka(i,e){if(bt(e)!=="binary_sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return Ql.has(t)}function pi(i,e,t,r={}){let{allowDiagnostic:n=!1,allowConfig:a=!1,excludedVehicleEntitySet:o=null,ignoreAreaExclusions:s=!1}=r;if(!e||!i?.states?.[e])return!0;let c=Me(i,e);if(c?.hidden===!0||c?.hidden_by!=null||c?.disabled_by!=null||nr(i,c?.device_id))return!0;let d=c?.entity_category;if(d==="diagnostic"&&!n||d==="config"&&!a||o&&o.has(e))return!0;let l=t?.exclusions||{};if(ct(l.entities).has(e))return!0;let u=ct(l.devices);if(rr(i,c?.device_id,u))return!0;if(!s){let g=pt(i,e),m=ct(l.areas);if(g&&m.has(g))return!0;let f=g?i?.areas?.[g]?.floor_id:null,b=ct(l.floors);if(f&&b.has(f))return!0}let p=ct(l.labels);if(p.size>0){let g=wa(i,e,!0);for(let m of p)if(g.has(m))return!0}return!1}function Mt(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Jl(i,e){let t=ct(e?.exclusions?.floors),r=Array.isArray(e?.rooms?.floor_order)?e.rooms.floor_order:[],n=Object.values(i?.floors||{}).filter(a=>a&&!t.has(a.floor_id));return r.length===0?n:[...n].sort((a,o)=>{let s=r.indexOf(a.floor_id),c=r.indexOf(o.floor_id);return s===-1&&c===-1?0:s===-1?1:c===-1?-1:s-c})}function or(i,e){let t=ct(e?.exclusions?.areas),r=ct(e?.exclusions?.floors),n=ct(e?.exclusions?.labels);return Object.values(i?.areas||{}).filter(a=>!(!a||t.has(a.area_id)||a.floor_id&&r.has(a.floor_id)||n.size>0&&Array.isArray(a.labels)&&a.labels.some(o=>n.has(o))))}function zt(i,e,t){let{floorGroups:r,unassignedAreas:n}=sr(i,t),a=new Set;for(let l of r)for(let h of l.areas)a.add(h.area_id);for(let l of n)a.add(l.area_id);let o=new Map,s=[];for(let l of e){let h=pt(i,l);h&&a.has(h)?(o.has(h)||o.set(h,[]),o.get(h).push(l)):s.push(l)}let c=r.map(l=>({floor:l.floor,areaGroups:l.areas.map(h=>({area:h,entities:o.get(h.area_id)||[]})).filter(h=>h.entities.length>0)})).filter(l=>l.areaGroups.length>0),d=n.map(l=>({area:l,entities:o.get(l.area_id)||[]})).filter(l=>l.entities.length>0);return{floorSections:c,unassignedAreaGroups:d,unassignedEntities:s}}function sr(i,e){let t=Jl(i,e),r=or(i,e),n=new Set(t.map(s=>s.floor_id)),a=t.map(s=>({floor:s,areas:r.filter(c=>c.floor_id===s.floor_id)})).filter(s=>s.areas.length>0),o=r.filter(s=>!s.floor_id||!n.has(s.floor_id));return{floorGroups:a,unassignedAreas:o}}function le(i,e,t,r={}){return Object.keys(i?.states||{}).filter(n=>bt(n)===e&&!pi(i,n,t,r)).sort((n,a)=>ht(i,n).localeCompare(ht(i,a)))}function Sa(i,e,t,r={}){return Object.keys(i?.states||{}).filter(n=>pt(i,n)===e&&!pi(i,n,t,r)).sort((n,a)=>ht(i,n).localeCompare(ht(i,a)))}function $a(i,e){if(!e?.parent_device_id)return!1;let t=ji(i,e.parent_device_id);return!e.area_id||e.area_id===t}function Ea(i,e,t){let r=ct(t?.exclusions?.devices),n=ct(t?.exclusions?.labels);return Object.values(i?.devices||{}).filter(a=>!a||nr(i,a.id)||$a(i,a)||rr(i,a.id,r)||n.size>0&&ar(i,a.id).some(c=>n.has(c))?!1:ji(i,a.id)===e).sort((a,o)=>At(a).localeCompare(At(o)))}function Bi(i,e){let t=ct(e?.exclusions?.devices),r=ct(e?.exclusions?.labels);return Object.values(i?.devices||{}).filter(n=>!(!n||nr(i,n.id)||$a(i,n)||rr(i,n.id,t)||r.size>0&&ar(i,n.id).some(o=>r.has(o)))).sort((n,a)=>At(n).localeCompare(At(a)))}function lr(i,e,t=[]){let r=Array.isArray(t)?t:[],n=r.length,a=o=>{let s=wa(i,o,!1);for(let c=0;c<r.length;c+=1)if(s.has(r[c]))return c;return n};return[...e].sort((o,s)=>{let c=a(o)-a(s);return c!==0?c:ht(i,o).localeCompare(ht(i,s))})}function xt(i,e){let t=e?.home?.weather_entity;return t&&i?.states?.[t]?t:le(i,"weather",e)[0]||null}function Ta(i,e){return le(i,"person",e)}function Zt(i,e,t=null){let r=e?.home?.all_lights_entity||null,n=le(i,"light",e,{excludedVehicleEntitySet:t}).filter(a=>a!==r);return lr(i,n,e?.lighting?.priority_labels)}function Hi(i,e,t=null){return le(i,"media_player",e,{excludedVehicleEntitySet:t})}function Fi(i,e,t=null){return le(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(r=>{let n=i?.states?.[r]?.attributes?.device_class;return Wl.has(n)})}function Ca(i,e,t=null){return le(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(r=>{let n=i?.states?.[r]?.attributes?.device_class;return Kl.has(n)})}function zi(i,e,t=null){return le(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(r=>{let n=i?.states?.[r]?.attributes?.device_class;return Gl.has(n)})}function qi(i,e){let t=Number(e?.system?.low_battery_threshold??20),r=Object.keys(i?.states||{}),n=[],a=[],o=[],s=[],c=[];for(let l of r){if(pi(i,l,e,{allowDiagnostic:!0}))continue;let h=bt(l),u=i.states[l],p=u?.state,g=u?.attributes?.device_class;if(p==="unavailable"&&c.push(l),h==="sensor"&&g==="battery"){n.push(l);let m=Number(p);!Number.isNaN(m)&&m<=t&&a.push(l)}h==="binary_sensor"&&g==="battery"&&(n.push(l),p==="on"&&a.push(l)),h==="update"&&(o.push(l),p==="on"&&s.push(l))}let d=l=>l.sort((h,u)=>ht(i,h).localeCompare(ht(i,u)));return{batteryEntities:d(n),lowBatteryEntities:d(a),allUpdateEntities:d(o),pendingUpdateEntities:d(s),unavailableEntities:d(c)}}var Zl=new Set(["power","energy","apparent_power","reactive_power","current","voltage"]);function cr(i,e,t=null){return le(i,"sensor",e,{excludedVehicleEntitySet:t}).filter(r=>{let n=i?.states?.[r]?.attributes?.device_class;return Zl.has(n)})}function Qe(i,e,t=null){let r=e?.energy?.price_entity;return r&&i?.states?.[r]?!0:cr(i,e,t).length>0}function Aa(i){return String(i||"vehicle").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"vehicle"}function ec(i,e){if(!e)return null;if(e.device_id&&i?.devices?.[e.device_id])return i.devices[e.device_id];if(e.device_name){let t=String(e.device_name).trim().toLowerCase();for(let r of Object.values(i?.devices||{})){let n=At(r).trim().toLowerCase(),a=String(r?.name||"").trim().toLowerCase();if(n===t||a===t)return r}}return null}function tc(i,e,t={}){let r={battery:t.battery||null,range:t.range||null,location:t.location||null,plug:t.plug||null,charging:t.charging||null,climate:t.climate||null,primaryLock:t.lock||null,chargePower:null,chargeTimeRemaining:null,chargeState:null,chargeLimitMin:null,chargeLimitMax:null,timeToArrival:null,distanceToArrival:null,batteryTemperature:null,insideTemperature:null,outsideTemperature:null,hvacBinary:null,statusBinary:null,batterySectionEntities:[],chargingSwitches:[],chargingNumbers:[],chargingSensors:[],chargingButtons:[],chargingCoversAndLocks:[],climateControls:[],securityLocks:[],securityCovers:[],securityDoorsAndWindows:[],remoteButtons:[],otherControls:[]};for(let n of e){let a=bt(n),o=i?.states?.[n],s=String(o?.attributes?.device_class||"").toLowerCase(),c=n.toLowerCase(),d=ht(i,n).toLowerCase(),l=`${c} ${d}`;if(a==="device_tracker"){(!r.location||c.includes("location")&&!r.location.toLowerCase().includes("location"))&&(r.location=n);continue}if(a==="climate"&&!r.climate){r.climate=n;continue}if(a==="sensor"&&s==="battery"&&!r.battery){r.battery=n;continue}if(a==="sensor"&&!r.range&&(s==="distance"||l.includes("autonomy")||l.includes("range"))&&!l.includes("mileage")&&!l.includes("odometer")){r.range=n;continue}if(a==="binary_sensor"&&!r.plug&&(s==="plug"||l.includes("plug")||l.includes("charge_cable"))){r.plug=n;continue}if(!r.charging&&(a==="binary_sensor"&&(s==="battery_charging"||l.includes("charging"))||a==="sensor"&&c.endsWith("_charging"))){r.charging=n;continue}if(a==="sensor"&&l.includes("battery_temp")&&!r.batteryTemperature){r.batteryTemperature=n;continue}if(a==="sensor"&&l.includes("inside_temp")&&!r.insideTemperature){r.insideTemperature=n;continue}if(a==="sensor"&&l.includes("outside_temp")&&!r.outsideTemperature){r.outsideTemperature=n;continue}if(a==="binary_sensor"&&l.includes("hvac")&&!r.hvacBinary){r.hvacBinary=n;continue}if(a==="binary_sensor"&&(c.endsWith("_status")||c.endsWith("_online"))&&!r.statusBinary){r.statusBinary=n;continue}if(a==="sensor"&&(l.includes("charging_power")||l.includes("charger_power"))&&!r.chargePower){r.chargePower=n;continue}if(a==="sensor"&&(l.includes("remaining_time")||l.includes("time_to_full"))&&!r.chargeTimeRemaining){r.chargeTimeRemaining=n;continue}if(a==="sensor"&&l.includes("charge_state")&&!r.chargeState){r.chargeState=n;continue}if(a==="sensor"&&(l.includes("time_to_arrival")||l.includes("arrival_time"))&&!r.timeToArrival){r.timeToArrival=n;continue}if(a==="sensor"&&(l.includes("distance_to_arrival")||l.includes("arrival_distance"))&&!r.distanceToArrival){r.distanceToArrival=n;continue}if(a==="lock"){l.includes("charge")||l.includes("cable")?r.chargingCoversAndLocks.push(n):(r.primaryLock||(r.primaryLock=n),r.securityLocks.push(n));continue}if(a==="cover"){l.includes("charge_port")?r.chargingCoversAndLocks.push(n):r.securityCovers.push(n);continue}if(a==="binary_sensor"){l.includes("door")||l.includes("window")||s==="door"||s==="window"?r.securityDoorsAndWindows.push(n):(l.includes("user_present")||l.includes("presence"))&&r.securityLocks.push(n);continue}if(a==="number"){l.includes("charge")||l.includes("soc")?(r.chargingNumbers.push(n),!r.chargeLimitMin&&(l.includes("minimum_charge")||l.includes("min_charge")||l.includes("minimum charge")||l.includes("charge_min"))?r.chargeLimitMin=n:!r.chargeLimitMax&&(l.includes("target_charge")||l.includes("charge_limit")||l.includes("maximum_charge")||l.includes("max_charge")||l.includes("target charge")||l.includes("charge limit")||l.includes("charge_target"))&&(r.chargeLimitMax=n)):r.otherControls.push(n);continue}if(a==="switch"){l.includes("charge")?r.chargingSwitches.push(n):l.includes("defrost")||l.includes("climate")||l.includes("heater")||l.includes("hvac")?r.climateControls.push(n):l.includes("sentry")||l.includes("valet")?r.securityLocks.push(n):r.otherControls.push(n);continue}if(a==="select"){l.includes("seat")||l.includes("steering")||l.includes("cabin")||l.includes("climate")?r.climateControls.push(n):r.otherControls.push(n);continue}if(a==="button"){l.includes("charge")?r.chargingButtons.push(n):l.includes("air_conditioner")||l.includes("climate")||l.includes("hvac")?r.climateControls.push(n):r.remoteButtons.push(n);continue}a==="sensor"&&(l.includes("mileage")||l.includes("odometer")||l.includes("available_energy")||l.includes("battery")?r.batterySectionEntities.push(n):l.includes("charg")&&r.chargingSensors.push(n))}return r}function Ce(i,e){let t=e?.vehicles||{},r=t.label||null,n=Array.isArray(t.items)?t.items:[],a=new Map,o=[];for(let h of n){let u=ec(i,h),p=u?.id||h.device_id||null,g=h.name||(u?At(u):h.device_name)||"Vehicle",m={slug:h.slug||Aa(g),name:g,icon:h.icon||"mdi:car-electric",deviceId:p,deviceEntry:u,entityOverrides:h.entities||{}};p&&a.set(p,m),o.push(m)}if(r){for(let h of Object.values(i?.devices||{}))if(!(!h||h.disabled_by!=null)&&Array.isArray(h.labels)&&h.labels.includes(r)&&!a.has(h.id)){let u=At(h),p={slug:Aa(u),name:u,icon:"mdi:car-electric",deviceId:h.id,deviceEntry:h,entityOverrides:{}};a.set(h.id,p),o.push(p)}}let s=new Set(o.map(h=>h.deviceId).filter(Boolean)),c=new Set,d=new Map;for(let[h,u]of Object.entries(i?.entities||{})){let p=u?.device_id;if(!p||!s.has(p))continue;c.add(h);let g=h.startsWith("number.")&&/(charge|limit|target|soc)/i.test(h);pi(i,h,e,{allowDiagnostic:!0,allowConfig:g,ignoreAreaExclusions:!0})||(d.has(p)||d.set(p,[]),d.get(p).push(h))}return{vehicles:o.map(h=>{let u=h.deviceId?d.get(h.deviceId)||[]:[];for(let g of Object.values(h.entityOverrides||{}))typeof g=="string"&&g.includes(".")&&c.add(g);let p=[...u].sort((g,m)=>ht(i,g).localeCompare(ht(i,m)));return{...h,entityIds:p,slots:tc(i,p,h.entityOverrides)}}),vehicleEntityIdSet:c,vehicleDeviceIdSet:s}}function Ma(i,e){let t=Te(i,e),r=or(e,i),{vehicles:n,vehicleEntityIdSet:a}=Ce(e,i),o=Qe(e,i,a),s=i?.navigation?.use_navbar_card!==!1,c=`/${i.dashboard_path}`,d=[{title:i.title||k("views.home",t),path:"home",icon:"mdi:home",strategy:{type:"custom:mj-home-home",options:i}},{title:k("views.media",t),path:"media",icon:"mdi:speaker-multiple",subview:s,strategy:{type:"custom:mj-home-media",options:i}}];if(o&&d.push({title:k("views.energy",t),path:"energy",icon:"mdi:flash",subview:s,strategy:{type:"custom:mj-home-energy",options:i}}),n.length>0){d.push({title:k("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",subview:s,strategy:{type:"custom:mj-home-vehicles",options:i}});for(let h of n)d.push({title:h.name,path:`vehicle_${h.slug}`,icon:h.icon,subview:!0,back_path:`${c}/vehicles`,strategy:{type:"custom:mj-home-vehicle",options:i,vehicle_slug:h.slug}})}for(let h of r)d.push({title:h.name,path:`room_${h.area_id}`,icon:h.icon||"mdi:home-outline",subview:!0,back_path:`${c}/home`,strategy:{type:"custom:mj-home-room",options:i,area_id:h.area_id}});let l=[{path:"more",titleKey:"views.more",icon:"mdi:dots-horizontal-circle-outline",strategyType:"custom:mj-home-more"},{path:"lights",titleKey:"views.lights",icon:"mdi:lightbulb-group-outline",strategyType:"custom:mj-home-lights"},{path:"climate",titleKey:"views.climate",icon:"mdi:thermostat",strategyType:"custom:mj-home-climate"},{path:"security",titleKey:"views.security",icon:"mdi:shield-home-outline",strategyType:"custom:mj-home-security"},{path:"sensors",titleKey:"views.sensors",icon:"mdi:chart-box-outline",strategyType:"custom:mj-home-sensors"},{path:"calendar",titleKey:"views.calendar",icon:"mdi:calendar-month-outline",strategyType:"custom:mj-home-calendar"},{path:"automations",titleKey:"views.automations",icon:"mdi:robot-outline",strategyType:"custom:mj-home-automations"},...xt(e,i)?[{path:"weather",titleKey:"views.weather",icon:"mdi:weather-partly-cloudy",strategyType:"custom:mj-home-weather"}]:[],{path:"system",titleKey:"views.system",icon:"mdi:cog-outline",strategyType:"custom:mj-home-system"}];for(let h of l){let u={title:k(h.titleKey,t),path:h.path,icon:h.icon,subview:s,strategy:{type:h.strategyType,options:i}};s&&h.path!=="more"&&(u.back_path=`${c}/more`),d.push(u)}for(let h of["devices","batteries","updates","unavailable"])d.push({title:k(`views.${h}`,t),path:`system_${h}`,subview:!0,back_path:h==="devices"?`${c}/more`:`${c}/system`,strategy:{type:"custom:mj-home-system-detail",options:i,detail_mode:h}});return{title:i.title||k("views.home",t),views:d}}var ic=new Set(["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"]),nc=1,rc=2,ac=4,oc=1,sc=4,lc=16384,cc=1,dc=1;function Rt(i,e){return i?.states?.[e]||null}function La(i,e){let t=Rt(i,e)?.attributes;return t?Array.isArray(t.supported_color_modes)?t.supported_color_modes.some(r=>ic.has(r)):t.brightness!==void 0:!1}function Ia(i,e){return(Number(Rt(i,e)?.attributes?.supported_features||0)&ac)!==0}function Na(i,e){return(Number(Rt(i,e)?.attributes?.supported_features||0)&(nc|rc))!==0}function Pa(i,e){return(Number(Rt(i,e)?.attributes?.supported_features||0)&sc)!==0}function Ra(i,e){return(Number(Rt(i,e)?.attributes?.supported_features||0)&(oc|lc))!==0}function Da(i,e){return(Number(Rt(i,e)?.attributes?.supported_features||0)&cc)!==0}function Oa(i,e){let t=Rt(i,e)?.attributes?.preset_modes;return Array.isArray(t)&&t.length>0}function ja(i,e){return(Number(Rt(i,e)?.attributes?.supported_features||0)&dc)!==0}var uc={temperature:"red",humidity:"light-blue",illuminance:"purple",power:"amber",energy:"amber",current:"amber",voltage:"amber",apparent_power:"amber",reactive_power:"amber",aqi:"teal",pm25:"teal",pm10:"teal",carbon_dioxide:"teal",volatile_organic_compounds:"teal",signal_strength:"indigo",distance:"blue",duration:"blue"};function dr(i,e){let t=bt(e);if(t==="media_player")return"green";if(t!=="sensor")return;let r=i?.states?.[e],n=r?.attributes?.device_class;if(n){if(n==="battery"){let a=Number(r?.state);return Number.isNaN(a)?"primary":a<=20?"red":a<=45?"amber":"green"}return uc[n]}}function ce(i,e,t={}){let{useEntityNameOnly:r=!1,compact:n=!1,inlineControl:a=!0,name:o=void 0,icon:s=void 0,color:c=void 0,stateContent:d=void 0,tapAction:l=void 0,holdAction:h=void 0,visibility:u=void 0,gridOptions:p=void 0,featuresPosition:g=void 0,extraFeatures:m=void 0,numericStyle:f="buttons"}=t,b=bt(e),y=[],v=g,w=p;b==="light"?(La(i,e)&&y.push({type:"light-brightness"}),n||(v=v||"bottom",w=w||{columns:6})):b==="media_player"?(Ra(i,e)&&y.push({type:"media-player-playback"}),!n&&Pa(i,e)&&y.push({type:"media-player-volume-slider"}),n||(w=w||{columns:12},v=v||(y.length===1?"inline":"bottom"))):b==="climate"?(Da(i,e)&&y.push({type:"target-temperature"}),!n&&a&&(v=v||"inline",w=w||{columns:12})):b==="cover"?(Ia(i,e)?y.push({type:"cover-position"}):Na(i,e)&&y.push({type:"cover-open-close"}),!n&&a&&(v=v||"inline",w=w||{columns:12})):b==="lock"?n||(y.push({type:"lock-commands"}),a&&(v=v||"inline",w=w||{columns:12})):b==="fan"?(Oa(i,e)?y.push({type:"fan-preset-modes"}):ja(i,e)&&y.push({type:"fan-speed"}),!n&&a&&(v=v||"inline",w=w||{columns:12})):b==="number"||b==="input_number"?n||(y.push({type:"numeric-input",style:f}),a&&(v=v||"inline",w=w||{columns:12})):b==="select"||b==="input_select"?n||(y.push({type:"select-options"}),a&&(v=v||"inline",w=w||{columns:12})):b==="vacuum"?n||(y.push({type:"vacuum-commands",commands:["start_pause","return_home"]}),a&&(v=v||"inline",w=w||{columns:12})):b==="lawn_mower"?n||(y.push({type:"lawn-mower-commands",commands:["start_pause","dock"]}),a&&(v=v||"inline",w=w||{columns:12})):b==="valve"?n||(y.push({type:"valve-open-close"}),a&&(v=v||"inline",w=w||{columns:12})):b==="water_heater"?n||(y.push({type:"water-heater-operation-modes"}),a&&(v=v||"inline",w=w||{columns:12})):b==="humidifier"&&(n||(y.push({type:"target-humidity"}),a&&(v=v||"inline",w=w||{columns:12}))),Array.isArray(m)&&m.length>0&&y.push(...m);let x={type:"tile",entity:e};b==="media_player"&&(x.show_entity_picture=!0),o!==void 0?x.name=o:r&&(x.name={type:"entity"});let _=c!==void 0?c:dr(i,e);return s!==void 0&&(x.icon=s),_!==void 0&&(x.color=_),d!==void 0?x.state_content=d:b==="automation"&&(x.state_content="last_triggered"),y.length>0&&(x.features=y,v&&(x.features_position=v)),l!==void 0&&(x.tap_action=l),h!==void 0&&(x.hold_action=h),Array.isArray(u)&&u.length>0&&(x.visibility=u),w!==void 0&&(x.grid_options=w),x}function Vi(i,e,t={}){let{useEntityNameOnly:r=!1,name:n=void 0,icon:a=void 0,color:o=void 0,tapAction:s=void 0,hoursToShow:c=24,gridOptions:d={columns:6}}=t,l={type:"tile",entity:e,features_position:"bottom",features:[{type:"trend-graph",hours_to_show:c,detail:!0}],grid_options:d};n!==void 0?l.name=n:r&&(l.name={type:"entity"});let h=o!==void 0?o:dr(i,e);return a!==void 0&&(l.icon=a),h!==void 0&&(l.color=h),s!==void 0&&(l.tap_action=s),l}function ur(i,e={}){return{type:"custom:mj-area-card",area_id:i.area_id,navigation_path:`room_${i.area_id}`,show_light_toggle:!0,show_alerts:!0,excluded_entities:e?.exclusions?.entities||[],grid_options:{columns:6,rows:2}}}function ei(i){return{type:"picture-entity",entity:i,camera_view:"auto",show_state:!1,show_name:!0,tap_action:{action:"more-info"},grid_options:{columns:12}}}function Ui(i,e={}){let t=i?.energy||{},r=t.price_entity;if(!r)return null;let n=t.chart_card;if(n&&n.type){let o={type:n.type,entity:r,...n.options||{}};return e.fullWidth&&(o.grid_options={columns:"full"}),o}let a={type:"sensor",entity:r,graph:"line",detail:2,hours_to_show:24};return e.fullWidth&&(a.grid_options={columns:"full"}),a}function hr(i,e){let r=Me(i,e)?.device_id;if(!r||!i?.entities||!i?.states)return null;for(let[n,a]of Object.entries(i.entities)){if(!n.startsWith("button.")||a?.device_id!==r||a?.hidden===!0||a?.hidden_by!=null||a?.disabled_by!=null||!i.states[n])continue;let o=n.toLowerCase();if(o.includes("my_position")||o.includes("favorite"))return n}return null}function qt(i,e,t={}){let n=i?.states?.[e]?.attributes?.assumed_state===!0,a=hr(i,e);if(n||a){let o={type:"custom:mj-cover-card",entity:e,grid_options:t.gridOptions||{columns:12}};return a&&(o.my_position_entity=a),t.name&&(o.name=t.name),o}return ce(i,e,{useEntityNameOnly:t.useEntityNameOnly!==!1,inlineControl:!0,gridOptions:t.gridOptions||{columns:12}})}function Dt(i,e,t={}){let r={type:"custom:mj-media-player-card",entity:e,grid_options:t.gridOptions||{columns:12}};if(t.name)r.name=t.name;else if(t.useEntityNameOnly){let n=Me(i,e),a=n?.name||n?.original_name;a&&String(a).trim()&&(r.name=String(a).trim())}return Array.isArray(t.visibility)&&t.visibility.length>0&&(r.visibility=t.visibility),r}function Fe(i,e="mdi:check-circle-outline"){return{type:"heading",heading:i,heading_style:"subtitle",icon:e}}function ee(i,e=void 0,t={}){let{headingStyle:r="title",navigationPath:n=void 0,tapAction:a=void 0,badges:o=void 0,visibility:s=void 0}=t,c={type:"heading",heading:i,heading_style:r};return e&&(c.icon=e),a?c.tap_action=a:n&&(c.tap_action={action:"navigate",navigation_path:n}),Array.isArray(o)&&o.length>0&&(c.badges=o),Array.isArray(s)&&s.length>0&&(c.visibility=s),c}function Ot(i,e={}){return ee(i.name,i.icon||"mdi:home-outline",{headingStyle:e.headingStyle||"subtitle",navigationPath:`room_${i.area_id}`,badges:e.badges,visibility:e.visibility})}function mi(i,e,t={}){let r=i?.navigation||{};if(r.use_navbar_card===!1)return null;let{hasEnergy:n=!1,hasVehicles:a=!1}=t,o=`/${i.dashboard_path}`,s=[{icon:"mdi:home-outline",icon_selected:"mdi:home",label:k("views.home",e),url:`${o}/home`,match_root:!0,match_prefixes:["/room_"]},{icon:"mdi:speaker-multiple",icon_selected:"mdi:speaker-multiple",label:k("views.media",e),url:`${o}/media`}];n&&s.push({icon:"mdi:flash-outline",icon_selected:"mdi:flash",label:k("views.energy",e),url:`${o}/energy`}),a&&s.push({icon:"mdi:car-electric-outline",icon_selected:"mdi:car-electric",label:k("views.vehicles",e),url:`${o}/vehicles`,match_prefixes:["/vehicle_"]}),s.push({icon:"mdi:dots-horizontal-circle-outline",icon_selected:"mdi:dots-horizontal-circle",label:k("views.more",e),url:`${o}/more`,match_prefixes:["/lights","/climate","/security","/sensors","/calendar","/automations","/weather","/system"],badge_kind:"system_attention",badge_color:"var(--warning-color, #ff9800)",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[]});let c=i?.vehicles||{},d=Array.isArray(c.items)?c.items:[],l=d.map(u=>u?.device_id).filter(u=>typeof u=="string"&&u.trim().length>0),h=d.map(u=>u?.device_name).filter(u=>typeof u=="string"&&u.trim().length>0);return{type:"custom:mj-navbar-card",base_path:o,desktop_position:r.desktop_position||"left",desktop_min_width:Number(r.desktop_min_width??1024),desktop_show_labels:!0,mobile_mode:r.mobile_mode||"docked",mobile_show_labels:r.mobile_show_labels!==!1,show_media_player:r.show_media_player!==!1,media_require_area:r.media_require_area===!0,media_popup_hash:r.use_bubble_popups!==!1?"#active-media":"",excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:c.label||"vehicle",vehicle_device_ids:l,vehicle_device_names:h,routes:s}}function De(i,e,t={},r=3){let n=mi(i,e,t);return n?{type:"grid",column_span:r,cards:[n]}:null}function ze(i,e){return{condition:"state",entity:i,state:e}}function Ba(i,e){return{condition:"state",entity:i,state_not:e}}function mt(i){return{condition:"or",conditions:i}}function pr(i){return[Ba(i,"unavailable"),Ba(i,"unknown")]}function Lt(i,e=["on"]){if(!Array.isArray(i)||i.length===0)return[];let t=[];for(let r of i)for(let n of e)t.push(ze(r,n));return t.length===1?t:[mt(t)]}function Ha(i,e){let t=Te(i,e),r=i?.energy||{},{vehicles:n,vehicleEntityIdSet:a}=Ce(e,i),o=n.length>0,s=Qe(e,i,a),c=[],d=Ui(i,{fullWidth:!0}),l=!!(r.chart_card&&r.chart_card.type);d&&c.push({type:"grid",column_span:2,cards:l?[d]:[ee(k("sections.electricity_prices",t),"mdi:flash"),d]});let h=[];!l&&r.price_entity&&e?.states?.[r.price_entity]&&h.push(ce(e,r.price_entity,{compact:!0,name:k("energy.current_price",t),icon:"mdi:flash",color:"primary",gridOptions:{columns:6}})),r.remaining_lowest_entity&&e?.states?.[r.remaining_lowest_entity]&&h.push(ce(e,r.remaining_lowest_entity,{compact:!0,name:k("energy.lowest_remaining_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),r.today_lowest_entity&&e?.states?.[r.today_lowest_entity]&&h.push(ce(e,r.today_lowest_entity,{compact:!0,name:k("energy.lowest_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),r.today_highest_entity&&e?.states?.[r.today_highest_entity]&&h.push(ce(e,r.today_highest_entity,{compact:!0,name:k("energy.highest_today",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6}})),r.tomorrow_lowest_entity&&e?.states?.[r.tomorrow_lowest_entity]&&h.push(ce(e,r.tomorrow_lowest_entity,{compact:!0,name:k("energy.lowest_tomorrow",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:pr(r.tomorrow_lowest_entity)})),r.tomorrow_highest_entity&&e?.states?.[r.tomorrow_highest_entity]&&h.push(ce(e,r.tomorrow_highest_entity,{compact:!0,name:k("energy.highest_tomorrow",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:pr(r.tomorrow_highest_entity)})),h.length>0&&c.push({type:"grid",cards:[ee(k("energy.daily_highlights",t),"mdi:calendar-today"),...h]});let u=Array.isArray(r.threshold_entities)?r.threshold_entities:[],p=Array.isArray(r.related_entities)?r.related_entities:[],g=[];for(let f of u){let b=typeof f=="string"?f:f?.entity;!b||!e?.states?.[b]||g.push(ce(e,b,{name:typeof f=="object"?f.name:void 0,color:typeof f=="object"?f.color:void 0}))}for(let f of p)!f||!e?.states?.[f]||g.push(ce(e,f));if(g.length>0&&c.push({type:"grid",cards:[ee(k("energy.price_thresholds",t),"mdi:tune-vertical"),...g]}),c.length===0){let f=cr(e,i,a);f.length>0?c.push({type:"grid",column_span:2,cards:[ee(k("energy.power_and_energy",t),"mdi:flash"),...f.map(b=>Vi(e,b,{gridOptions:{columns:6}}))]}):c.push({type:"grid",cards:[Fe(k("sections.electricity_prices",t),"mdi:flash-off")]})}let m=De(i,t,{hasEnergy:s,hasVehicles:o},2);return m&&c.push(m),{title:k("views.energy",t),path:"energy",icon:"mdi:flash",type:"sections",max_columns:2,dense_section_placement:!0,sections:c}}function Fa(i,e,t){let r=[],n=e?.navigation?.use_bubble_popups!==!1,a=Ta(i,e);for(let d of a)r.push({type:"entity",entity:d,show_name:!0,show_state:!0,show_entity_picture:!0,tap_action:{action:"more-info"}});let o=xt(i,e);o&&r.push({type:"entity",entity:o,color:"blue",show_name:!1,show_state:!0,state_content:["state","temperature"],tap_action:n?{action:"navigate",navigation_path:"#weather"}:{action:"navigate",navigation_path:"weather"},hold_action:{action:"navigate",navigation_path:"weather"}});let s=e?.home?.house_mode_entity,c=Array.isArray(e?.home?.quick_scenes)&&e.home.quick_scenes.length>0;return s&&i?.states?.[s]&&r.push({type:"entity",entity:s,color:"purple",show_name:!1,show_state:!0,tap_action:n&&c?{action:"navigate",navigation_path:"#house-mode"}:{action:"more-info"}}),r}function at(i){return i?.navigation?.use_bubble_popups!==!1}function yt(i,e,t,r,n={}){let a={type:"custom:mj-popup-card",hash:i,name:e,icon:t,width_desktop:n.widthDesktop||"580px",cards:r};return Array.isArray(n.subButtons)&&n.subButtons.length>0&&(a.sub_buttons=n.subButtons),a}function Wi(i,e=3){let t=(i||[]).filter(Boolean);return t.length===0?null:{type:"grid",column_span:e,cards:t}}function za(i,e){if(!at(i))return null;let t=Ui(i,{fullWidth:!0});return t?yt("#energy",k("sections.electricity_prices",e),"mdi:flash",[t],{widthDesktop:"680px",subButtons:[{name:k("energy.open_full_view",e),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"energy"}}]}):null}function Gi(i,e,t,r,n={}){if(!at(e)||!Array.isArray(r)||r.length===0)return null;let a=n.includeFullViewButton!==!1,o=e?.home?.all_lights_entity,s=o&&i?.states?.[o]?o:r,c=[{...Fe(k("lights.all_off",t),"mdi:lightbulb-off-outline"),visibility:[{condition:"and",conditions:r.map(m=>({condition:"state",entity:m,state_not:"on"}))}]}],{floorSections:d,unassignedAreaGroups:l,unassignedEntities:h}=zt(i,r,e),u=m=>{let f=Lt(m.entities,["on"]);c.push(Ot(m.area,{headingStyle:"subtitle",visibility:f})),c.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:f,cards:m.entities.map(b=>ce(i,b,{useEntityNameOnly:!0,featuresPosition:"bottom",visibility:[ze(b,"on")]}))})},p=d.length>0;for(let m of d){let f=m.areaGroups.flatMap(y=>y.entities),b=Lt(f,["on"]);c.push(ee(m.floor.name,Mt(m.floor),{headingStyle:"title",visibility:b}));for(let y of m.areaGroups)u(y)}if(l.length>0){if(p){let m=l.flatMap(f=>f.entities);c.push(ee(k("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Lt(m,["on"])}))}for(let m of l)u(m)}if(h.length>0){let m=Lt(h,["on"]);c.push(ee(k("lights.unassigned",t),"mdi:lightbulb-group-outline",{headingStyle:p?"title":"subtitle",visibility:m})),c.push({type:"grid",columns:2,columns_md:3,columns_lg:4,square:!1,visibility:m,cards:h.map(f=>ce(i,f,{featuresPosition:"bottom",visibility:[ze(f,"on")]}))})}let g=[{name:k("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:s}}}];return a&&g.push({name:k("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"lights"}}),yt("#active-lights",k("sections.active_lights",t),"mdi:lightbulb-on",c,{widthDesktop:"820px",subButtons:g})}function qa(i,e,t,r){if(!at(e)||!Array.isArray(r)||r.length===0)return null;let n=new Map;for(let o of r){let s=i?.states?.[o]?.attributes?.device_class==="tv",c=pt(i,o);s&&c&&(n.has(c)||n.set(c,[]),n.get(c).push(o))}let a=r.map(o=>{let s=i?.states?.[o]?.attributes?.device_class==="tv",d=(s?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(h=>ze(o,h)),l=[mt(d)];if(!s){let h=pt(i,o),u=h?n.get(h)||[]:[];u.length>0&&l.push({condition:"not_tv_passthrough",entity:o,same_area_tvs:u})}return Dt(i,o,{gridOptions:{columns:12},visibility:l})});return yt("#active-media",k("sections.playing_now",t),"mdi:speaker-play",a,{widthDesktop:"580px",subButtons:[{name:k("actions.pause_all",t),icon:"mdi:pause",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:r}}},{name:k("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"media"}}]})}function Va(i,e,t,r){if(!at(e)||!Array.isArray(r)||r.length===0)return null;let n=[],{floorSections:a,unassignedAreaGroups:o,unassignedEntities:s}=zt(i,r,e),c=l=>{n.push(Ot(l.area,{headingStyle:"subtitle"})),n.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:l.entities.map(h=>qt(i,h,{useEntityNameOnly:!0}))})},d=a.length>0;for(let l of a){n.push(ee(l.floor.name,Mt(l.floor),{headingStyle:"title"}));for(let h of l.areaGroups)c(h)}if(o.length>0){d&&n.push(ee(k("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title"}));for(let l of o)c(l)}return s.length>0&&(d&&n.push(ee(k("sections.blinds",t),"mdi:blinds",{headingStyle:"title"})),n.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,cards:s.map(l=>qt(i,l,{useEntityNameOnly:!1}))})),yt("#covers",k("sections.blinds",t),"mdi:blinds",n,{widthDesktop:"640px",subButtons:[{name:k("actions.open_all",t),icon:"mdi:blinds-open",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.open_cover",target:{entity_id:r}}},{name:k("actions.close_all",t),icon:"mdi:blinds",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.close_cover",target:{entity_id:r}}}]})}function Ua(i,e,t,r){if(!at(e)||!Array.isArray(r)||r.length===0)return null;let n=new Set(r.map(l=>Me(i,l)?.device_id).filter(Boolean)),a=new Map,o=new Map;if(i&&n.size>0){let l=zi(i,e);for(let u of l){let p=Me(i,u)?.device_id;p&&n.has(p)&&(a.has(p)||a.set(p,[]),a.get(p).push(u))}let h=le(i,"button",e);for(let u of h){let p=Me(i,u)?.device_id;p&&n.has(p)&&u.toLowerCase().includes("siren")&&o.set(p,u)}}let s=[];for(let l of r){let u=Me(i,l)?.device_id,p=pt(i,l),g=p?i?.areas?.[p]:null,m=g?.name||i?.states?.[l]?.attributes?.friendly_name||l,b=((u?a.get(u):null)||[]).slice(0,4).map(v=>({type:"entity",entity:v,show_state:!1,tap_action:{action:"more-info"}})),y=u?o.get(u):null;y&&b.push({type:"button",icon:"mdi:bullhorn-outline",text:i?.states?.[y]?.attributes?.friendly_name||"Siren",tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:y}}}),s.push({type:"vertical-stack",cards:[ee(m,"mdi:cctv",{headingStyle:"subtitle",navigationPath:g?`room_${g.area_id}`:void 0,badges:b}),ei(l)]})}let c=s.length>1,d=[{type:"grid",columns:1,columns_md:c?2:1,columns_lg:c?2:1,square:!1,cards:s}];return yt("#cameras",k("sections.cameras",t),"mdi:cctv",d,{widthDesktop:c?"860px":"680px",subButtons:[{name:k("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"security"}}]})}function Wa(i,e,t,r){if(e?.navigation?.use_bubble_popups===!1||!Array.isArray(r))return null;let n=r.filter(o=>{let s=o?.slots||{},c=(s.climateControls||[]).find(d=>d.startsWith("button.")&&i?.states?.[d]);return!!(s.climate&&i?.states?.[s.climate]||c)});if(n.length<2)return null;let a=[];for(let o of n){let s=o.slots;if(a.push(ee(o.name,o.icon,{headingStyle:"subtitle",navigationPath:`vehicle_${o.slug}`})),s.climate&&i?.states?.[s.climate])a.push(ce(i,s.climate,{useEntityNameOnly:!0,inlineControl:!0}));else{let c=(s.climateControls||[]).find(d=>d.startsWith("button.")&&i?.states?.[d]);c&&a.push(ce(i,c,{useEntityNameOnly:!0,compact:!0}))}}return yt("#vehicle-preheat",k("sections.preheat_vehicles",t),"mdi:car-defrost-front",a,{widthDesktop:"540px",subButtons:[{name:k("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"vehicles"}}]})}function Ga(i,e,t){if(!at(e))return null;let r=e?.home?.house_mode_entity,n=Array.isArray(e?.home?.quick_scenes)?e.home.quick_scenes.filter(o=>!!i?.states?.[o]):[];if(!r||!i?.states?.[r]||n.length===0)return null;let a=[ce(i,r,{inlineControl:!0,gridOptions:{columns:12}}),ee(k("sections.quick_scenes",t),"mdi:palette-outline",{headingStyle:"subtitle"}),{type:"grid",columns:2,columns_md:3,columns_lg:3,square:!1,cards:n.map(o=>ce(i,o,{compact:!0}))}];return yt("#house-mode",k("sections.house_mode",t),"mdi:home-switch-outline",a,{widthDesktop:"520px"})}function Ka(i,e,t,r,n){if(!at(r))return null;let a=t.length>0?[{type:"custom:mj-devices-card",area_id:e.area_id,low_battery_threshold:Number(r?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,excluded_devices:r?.exclusions?.devices||[],excluded_labels:r?.exclusions?.labels||[],grid_options:{columns:12}}]:[Fe(k("rooms.no_devices",n),"mdi:devices")];return yt("#room-devices",k("rooms.devices_in_area",n,{area:e.name}),"mdi:devices",a,{widthDesktop:"600px"})}function Ya(i,e,t,r,n,a){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:c}=zt(i,r,e),d=[],l=(p,g)=>ce(i,p,{useEntityNameOnly:g,compact:!0,color:a,visibility:[n.length===1?ze(p,n[0]):{condition:"state",entity:p,state:n}]}),h=p=>{let g=Lt(p.entities,n);d.push(Ot(p.area,{headingStyle:"subtitle",visibility:g})),d.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:g,cards:p.entities.map(m=>l(m,!0))})},u=o.length>0;for(let p of o){let g=p.areaGroups.flatMap(f=>f.entities),m=Lt(g,n);d.push(ee(p.floor.name,Mt(p.floor),{headingStyle:"title",visibility:m}));for(let f of p.areaGroups)h(f)}if(s.length>0){if(u){let p=s.flatMap(g=>g.entities);d.push(ee(k("rooms.other_areas",t),"mdi:home-group",{headingStyle:"title",visibility:Lt(p,n)}))}for(let p of s)h(p)}if(c.length>0){let p=Lt(c,n);d.push(ee(k("rooms.other_areas",t),"mdi:home-outline",{headingStyle:u?"title":"subtitle",visibility:p})),d.push({type:"grid",columns:1,columns_md:2,columns_lg:2,square:!1,visibility:p,cards:c.map(g=>l(g,!1))})}return d}function Xa(i,e,t,r){if(!at(e)||!Array.isArray(r)||r.length===0)return null;let n=["on","open","unlocked"],a=Ya(i,e,t,r,n,"red"),o={...Fe(k("security.all_secured",t),"mdi:shield-check"),visibility:[{condition:"and",conditions:r.map(s=>({condition:"state",entity:s,state_not:n}))}]};return yt("#security-perimeter",k("security.doors_and_safety",t),"mdi:shield-home-outline",[o,...a],{widthDesktop:"680px"})}function Qa(i,e,t,r){if(!at(e)||!Array.isArray(r)||r.length===0)return null;let n=Ya(i,e,t,r,["on"],"amber"),a={...Fe(k("security.all_quiet",t),"mdi:motion-sensor-off"),visibility:[{condition:"and",conditions:r.map(o=>({condition:"state",entity:o,state_not:"on"}))}]};return yt("#security-activity",k("security.indoor_activity",t),"mdi:motion-sensor",[a,...n],{widthDesktop:"680px"})}function Ja(i,e,t){if(!at(e))return null;let r=xt(i,e);return r?yt("#weather",k("views.weather",t),"mdi:weather-partly-cloudy",[{type:"custom:mj-weather-card",entity:r,mode:"compact",outdoor_entities:e?.weather?.outdoor_entities||[],outdoor_area_ids:e?.weather?.outdoor_area_ids||[],excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",grid_options:{columns:12}}],{widthDesktop:"600px",subButtons:[{name:k("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"weather"}}]}):null}function hc(i,e){let t=e?.home?.weather_entity;return t&&i?.states?.[t]?t:le(i,"weather",e)[0]||null}function pc(i,e,t,r){if(!t.length)return[];let n=new Set(t.map(o=>Me(i,o)?.device_id).filter(Boolean));return n.size===0?[]:le(i,"binary_sensor",e,{excludedVehicleEntitySet:r}).filter(o=>{let s=Me(i,o);if(!s?.device_id||!n.has(s.device_id))return!1;let c=o.toLowerCase(),d=i?.states?.[o]?.attributes?.device_class||"";return c.includes("sleep")||c.includes("online")||c.includes("connectivity")?!1:["motion","occupancy","presence","moving","sound"].includes(d)||c.endsWith("_person")||c.endsWith("_vehicle")||c.endsWith("_animal")||c.endsWith("_motion")})}function mc(i,e,t){let{houseLightEntities:r,houseMediaEntities:n,houseCoverEntities:a,houseClimateEntities:o,houseCameraEntities:s,cameraDetectionEntities:c,houseCalendarEntities:d,houseAlertEntities:l,vehicles:h}=t,u=at(e),p=[];if(r.length>0&&p.push({kind:"active_lights",entities:r,master_entity:e?.home?.all_lights_entity||null,always_show:!0,navigation_path:u?"#active-lights":"lights",inactive_navigation_path:"lights"}),n.length>0&&p.push({kind:"active_media",entities:n,navigation_path:u?"#active-media":"media"}),e?.home?.show_attention_section!==!1&&(l.length>0&&p.push({kind:"alerts",entities:l,navigation_path:"security"}),p.push({kind:"system_attention",low_battery_threshold:Number(e?.system?.low_battery_threshold??20),show_updates:e?.system?.show_updates!==!1,show_unavailable:e?.system?.show_unavailable!==!1,excluded_devices:e?.exclusions?.devices||[],excluded_areas:e?.exclusions?.areas||[],excluded_labels:e?.exclusions?.labels||[]})),h.length>0){let v=h.map(_=>({name:_.name,slug:_.slug,icon:_.icon,battery:_.slots?.battery||null,location:_.slots?.location||null,plug:_.slots?.plug||null,charging:_.slots?.charging||null,charge_limit_min:_.slots?.chargeLimitMin||null,time_to_arrival:_.slots?.timeToArrival||null,distance_to_arrival:_.slots?.distanceToArrival||null,climate:_.slots?.climate||null,lock:_.slots?.primaryLock||null,doors_windows:_.slots?.securityDoorsAndWindows||[]}));p.push({kind:"vehicles_attention",vehicles:v,low_battery_threshold:Number(e?.home?.ev_low_battery_threshold??35),price_level_entity:e?.energy?.price_level_entity||null});let w=hc(i,e),x=h.map(_=>{let S=_.slots||{},C=(S.climateControls||[]).find(E=>E.startsWith("button.")&&i?.states?.[E]);return{name:_.name,slug:_.slug,location:S.location||null,climate:S.climate||null,hvac_binary:S.hvacBinary||null,preheat_button:C||null}});w&&x.some(_=>_.climate||_.preheat_button)&&p.push({kind:"vehicle_preheat",weather_entity:w,temp_threshold:Number(e?.home?.preheat_temp_threshold??5),morning_start:e?.home?.preheat_morning_start||"05:30",morning_end:e?.home?.preheat_morning_end||"09:30",calendar_window_minutes:Number(e?.home?.preheat_calendar_window_minutes??90),calendar_entities:d,vehicles:x,navigation_path:u?"#vehicle-preheat":"vehicles"})}d.length>0&&p.push({kind:"calendar",entities:d,navigation_path:"calendar"}),o.length>0&&p.push({kind:"heating",entities:o,navigation_path:"climate"});let g=e?.energy?.price_entity;g&&i?.states?.[g]&&p.push({kind:"energy_price",entity:g,price_level_entity:e?.energy?.price_level_entity||null,remaining_lowest_entity:e?.energy?.remaining_lowest_entity||null,navigation_path:u?"#energy":"energy",hold_navigation_path:"energy"});let m=le(i,"sensor",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}).filter(v=>{let w=String(i?.states?.[v]?.attributes?.device_class||"").toLowerCase();return["pm25","aqi","carbon_dioxide","humidity"].includes(w)}),f=le(i,"fan",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet});m.length>0&&p.push({kind:"indoor_air",entities:m,fan_entities:f,pm25_threshold:Number(e?.home?.air_quality_pm25_threshold??25),co2_threshold:Number(e?.home?.air_quality_co2_threshold??1e3),humidity_threshold:Number(e?.home?.high_humidity_threshold??72)});let b=[...f,...le(i,"vacuum",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}),...le(i,"lawn_mower",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet})];b.length>0&&p.push({kind:"active_appliances",entities:b}),a.length>0&&p.push({kind:"covers",entities:a,navigation_path:u?"#covers":"climate"}),s.length>0&&p.push({kind:"cameras",entities:s,detection_entities:c,navigation_path:u?"#cameras":"security",hold_navigation_path:"security"});let y=Array.isArray(e?.home?.quick_launcher)?e.home.quick_launcher:[];return y.length>0&&p.push(...y),p.length===0?null:{type:"grid",column_span:3,cards:[{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:e?.exclusions?.entities||[],items:p,grid_options:{columns:"full"}}]}}function gc(i,e,t){let{floorGroups:r,unassignedAreas:n}=sr(i,e),a=[];for(let o of r){let s=o.floor;a.push({type:"grid",column_span:3,cards:[ee(s.name,Mt(s)),...o.areas.map(c=>ur(c,e))]})}return n.length>0&&a.push({type:"grid",column_span:3,cards:[ee(k("rooms.other_areas",t),"mdi:home-group"),...n.map(o=>ur(o,e))]}),a.length===0&&a.push({type:"grid",column_span:3,cards:[Fe(k("rooms.no_areas",t),"mdi:floor-plan")]}),a}function Za(i,e){let t=Te(i,e),{vehicles:r,vehicleEntityIdSet:n}=Ce(e,i),a={excludedVehicleEntitySet:n},o=Zt(e,i,n),s=Hi(e,i,n),c=le(e,"cover",i,a),d=le(e,"climate",i,a),l=le(e,"camera",i,a),h=pc(e,i,l,n),u=le(e,"calendar",i,a),p=Fi(e,i,n),g=Qe(e,i,n),m=r.length>0,f=mc(e,i,{houseLightEntities:o,houseMediaEntities:s,houseCoverEntities:c,houseClimateEntities:d,houseCameraEntities:l,cameraDetectionEntities:h,houseCalendarEntities:u,houseAlertEntities:p,vehicles:r,vehicleEntityIdSet:n}),b=gc(e,i,t),y=Wi([mi(i,t,{hasEnergy:g,hasVehicles:m}),za(i,t),Gi(e,i,t,o),qa(e,i,t,s),Va(e,i,t,c),Ua(e,i,t,l),Wa(e,i,t,r),Ga(e,i,t),Ja(e,i,t)],3);return{title:i.title||k("views.home",t),path:"home",icon:"mdi:home",type:"sections",max_columns:3,header:{layout:"start",badges_position:"bottom",badges_wrap:"scroll"},badges:Fa(e,i,t),sections:[f,...b,y].filter(Boolean)}}function kt(i,e,t,r,n,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:r,navigation_path:n,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function eo(i,e){let t=Te(i,e),{vehicles:r,vehicleEntityIdSet:n}=Ce(e,i),a={excludedVehicleEntitySet:n},o=Qe(e,i,n),s=r.length>0,c=Zt(e,i,n).length,d=le(e,"climate",i,a).length+le(e,"cover",i,a).length+le(e,"fan",i,a).length+le(e,"humidifier",i,a).length+le(e,"water_heater",i,a).length,l=le(e,"camera",i,a).length+le(e,"lock",i,a).length+le(e,"valve",i,a).length+Fi(e,i,n).length,h=le(e,"sensor",i,a).length,u=le(e,"automation",i).length,p=Bi(e,i),g=qi(e,i),m=[];g.lowBatteryEntities.length>0&&m.push(k("system.short_batteries",t,{count:g.lowBatteryEntities.length})),g.pendingUpdateEntities.length>0&&m.push(k("system.short_updates",t,{count:g.pendingUpdateEntities.length})),g.unavailableEntities.length>0&&m.push(k("system.short_unavailable",t,{count:g.unavailableEntities.length}));let f=Object.keys(e?.states||{}).find(E=>E.startsWith("sensor.")&&E.includes("backup")&&E.includes("manager_state")),b=!!(f&&e?.states?.[f]?.state==="error"),y=g.lowBatteryEntities.length+g.pendingUpdateEntities.length+g.unavailableEntities.length+(b?1:0),v=y>0,w=[ee(k("more.sections_title",t),"mdi:view-grid-outline"),kt(k("views.lights",t),k("more.lights_summary",t,{count:c}),"mdi:lightbulb-group-outline","amber","lights"),kt(k("views.climate",t),k("more.climate_summary",t,{count:d}),"mdi:thermostat","red","climate"),kt(k("views.security",t),k("more.security_summary",t,{count:l}),"mdi:shield-home-outline","blue","security"),kt(k("views.sensors",t),k("more.sensors_summary",t,{count:h}),"mdi:chart-box-outline","teal","sensors"),kt(k("views.calendar",t),k("more.calendar_summary",t),"mdi:calendar-month-outline","purple","calendar"),kt(k("views.automations",t),k("more.automations_summary",t,{count:u}),"mdi:robot-outline","primary","automations")],x=xt(e,i);x&&w.push(kt(k("views.weather",t),k("more.weather_summary",t),"mdi:weather-partly-cloudy","blue","weather",12,{liveMetric:"weather",liveConfig:{weather_entity:x}}));let _=[ee(k("system.quick_access",t),"mdi:wrench-outline"),kt(k("views.system",t),v?m.length>0?m.slice(0,2).join(" \xB7 "):k("system.backup_attention",t):k("system.all_healthy",t),"mdi:cog-outline",v?g.lowBatteryEntities.length>0||b?"red":"orange":"green","system",12,{...v?{showBadge:!0,badgeColor:g.lowBatteryEntities.length>0||b?"red":"orange",badgeCount:y}:{},liveMetric:"system_summary",liveConfig:{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}),kt(k("views.devices",t),k("system.devices_count",t,{count:p.length}),"mdi:devices","primary","system_devices",12),kt(k("system.open_settings",t),k("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard",12)],S=[{type:"grid",column_span:1,cards:w},{type:"grid",column_span:1,cards:_}],C=De(i,t,{hasEnergy:o,hasVehicles:s},2);return C&&S.push(C),{title:k("views.more",t),path:"more",icon:"mdi:dots-horizontal-circle-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:S}}function to(i,e){return e.map(t=>t.startsWith("scene.")||t.startsWith("script.")?{type:"custom:mj-scene-card",entity:t,grid_options:{columns:6}}:ce(i,t,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))}function io(i,e,t){let r=Te(i,e),n=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},{vehicles:a,vehicleEntityIdSet:o}=Ce(e,i),s=Qe(e,i,o),c=a.length>0,d=i?.home?.all_lights_entity||null,l=Sa(e,t,i,{excludedVehicleEntitySet:o}).filter(H=>H!==d),h=[],u=[],p=[],g=[],m=[],f=[],b=[],y=[],v=[],w=[],x=[];for(let H of l){let T=bt(H),q=H.toLowerCase();T==="light"?h.push(H):T==="scene"||T==="script"||T==="input_boolean"||T==="switch"&&q.includes("adaptive_lighting")?u.push(H):T==="climate"||T==="humidifier"||T==="water_heater"?p.push(H):T==="cover"?g.push(H):T==="fan"?m.push(H):T==="media_player"?f.push(H):T==="camera"?b.push(H):T==="button"?w.push(H):xa(e,H)?y.push(H):ka(e,H)?v.push(H):(T==="switch"||T==="lock"||T==="valve"||T==="vacuum"||T==="lawn_mower"||T==="select"||T==="number")&&x.push(H)}let _=new Set;for(let H of g){let T=hr(e,H);T&&_.add(T)}let S=H=>new Set(H.map(T=>Me(e,T)?.device_id).filter(Boolean)),C=S([...p,...g,...m]),E=S(f),A=S(b),R=[],M=[],$=[],O=[];for(let H of w){if(_.has(H))continue;let T=Me(e,H)?.device_id,q=H.toLowerCase();T&&C.has(T)||q.includes("blind")||q.includes("cover")?R.push(H):T&&E.has(T)||q.includes("song")||q.includes("media")?M.push(H):T&&A.has(T)||q.includes("siren")||q.includes("camera")?$.push(H):O.push(H)}let B=[],Y=[];for(let H of x){let T=Me(e,H)?.device_id;T&&C.has(T)?B.push(H):Y.push(H)}let J=new Set(u.filter(H=>H.startsWith("scene.")).map(H=>H.split(".")[1])),F=u.filter(H=>H.startsWith("script.")?!J.has(H.split(".")[1]):!0),ie=lr(e,h,i?.lighting?.priority_labels),re=[];if(ie.length>0){let H=ie.length>1?[{type:"button",text:k("rooms.turn_off_area_lights",r),icon:"mdi:lightbulb-off-outline",visibility:[mt(ie.map(q=>ze(q,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:ie}}}]:void 0,T=[ee(k("rooms.lights",r),"mdi:lightbulb-group-outline",{badges:H}),...ie.map(q=>ce(e,q,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))];F.length>0&&T.push(...to(e,F)),re.push({type:"grid",cards:T})}else F.length>0&&re.push({type:"grid",cards:[ee(k("lights.scenes",r),"mdi:palette-outline"),...to(e,F)]});if(p.length+g.length+m.length+B.length+R.length>0){let T=p.length+m.length>=2?{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}:{useEntityNameOnly:!0,inlineControl:!0},q=[ee(k("rooms.climate_and_comfort",r),"mdi:thermostat"),...p.map(te=>ce(e,te,T)),...g.map(te=>qt(e,te,{useEntityNameOnly:!0})),...m.map(te=>ce(e,te,T)),...B.map(te=>{let ue=te.startsWith("select.");return ce(e,te,{useEntityNameOnly:!0,compact:!ue,featuresPosition:ue?"bottom":void 0,gridOptions:{columns:6}})}),...R.map(te=>ce(e,te,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];re.push({type:"grid",cards:q})}if(f.length+M.length>0){let H=[ee(k("rooms.media",r),"mdi:speaker"),...f.map(T=>Dt(e,T,{useEntityNameOnly:!0,gridOptions:{columns:12}})),...M.map(T=>ce(e,T,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];re.push({type:"grid",cards:H})}if(b.length>0||$.length>0||y.length>0||v.length>0){let H=b.length>0?k("rooms.cameras_and_sensors",r):k("rooms.environment",r),T=[ee(H,b.length>0?"mdi:cctv":"mdi:chart-line"),...b.map(q=>ei(q)),...$.map(q=>ce(e,q,{useEntityNameOnly:!0,compact:!0,color:"orange",gridOptions:{columns:6}})),...y.map(q=>Vi(e,q,{useEntityNameOnly:!0})),...v.map(q=>ce(e,q,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];re.push({type:"grid",cards:T})}if(Y.length>0||O.length>0){let H=[ee(k("rooms.switches_and_controls",r),"mdi:toggle-switch-outline"),...Y.map(T=>ce(e,T,{useEntityNameOnly:!0,inlineControl:!0})),...O.map(T=>ce(e,T,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];re.push({type:"grid",cards:H})}let U=Ea(e,t,i),Z=at(i);i?.rooms?.show_device_shortcut!==!1&&U.length>0&&(Z?re.push({type:"grid",cards:[ee(k("rooms.devices",r),"mdi:devices"),{type:"custom:mj-nav-tile-card",title:k("rooms.devices_in_area",r,{area:n.name}),subtitle:k("system.devices_count",r,{count:U.length}),icon:"mdi:devices",color:"primary",navigation_path:"#room-devices",grid_options:{columns:12}}]}):re.push({type:"grid",cards:[ee(k("rooms.devices",r),"mdi:devices"),{type:"custom:mj-devices-card",area_id:n.area_id,low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,excluded_devices:i?.exclusions?.devices||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:12}}]})),re.length===0&&re.push({type:"grid",cards:[Fe(k("rooms.no_entities",r),n.icon||"mdi:home-outline")]});let he=Wi([mi(i,r,{hasEnergy:s,hasVehicles:c}),Z&&i?.rooms?.show_device_shortcut!==!1&&U.length>0?Ka(e,n,U,i,r):null],3);return he&&re.push(he),{title:n.name,path:`room_${t}`,icon:n.icon||"mdi:home-outline",subview:!0,back_path:`/${i.dashboard_path}/home`,type:"sections",max_columns:3,dense_section_placement:!0,sections:re}}function jt(i,e,t,r=null){return{hasEnergy:Qe(i,e,r),hasVehicles:t.length>0}}function mr(i,e,t,r,n,a={}){let{floorSections:o,unassignedAreaGroups:s,unassignedEntities:c}=zt(i,e,t),d=Number(a.columnSpan??3),l=[];for(let h of o){let u=[ee(h.floor.name,Mt(h.floor))];for(let p of h.areaGroups){u.push(Ot(p.area,{headingStyle:"subtitle"}));for(let g of p.entities)u.push(n(g,!0))}l.push({type:"grid",column_span:d,cards:u})}if(s.length>0){let h=[ee(k("rooms.other_areas",r),"mdi:home-group")];for(let u of s){h.push(Ot(u.area,{headingStyle:"subtitle"}));for(let p of u.entities)h.push(n(p,!0))}l.push({type:"grid",column_span:d,cards:h})}return c.length>0&&l.push({type:"grid",column_span:d,cards:[ee(a.title||k("rooms.other_areas",r),a.icon||"mdi:home-outline"),...c.map(h=>n(h,!1))]}),l}function no(i,e){let t=Te(i,e),{vehicles:r,vehicleEntityIdSet:n}=Ce(e,i),a={excludedVehicleEntitySet:n},o=Zt(e,i,n),s=le(e,"scene",i,a),c=i?.home?.all_lights_entity,d=c&&e?.states?.[c]?c:o,l=[];if(o.length>0){let b=o.map(y=>ze(y,"on"));l.push({type:"grid",column_span:3,visibility:[mt(b)],cards:[ee(k("sections.active_lights",t),"mdi:lightbulb-on-outline",{badges:[{type:"button",text:k("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:d}}}]}),{type:"custom:mj-quick-launcher-card",layout:"grid",wrap_desktop:!0,show_card_surface:!1,items:[{kind:"active_lights",entities:o,master_entity:c||"",navigation_path:"#active-lights"}],grid_options:{columns:"full"}}]})}if(s.length>0){let b=s.map(y=>{let v=pt(e,y),w=v&&e?.areas?.[v]?.name?e.areas[v].name:"",x={type:"custom:mj-scene-card",entity:y,grid_options:{columns:6}};return w&&(x.subtitle=w),x});l.push({type:"grid",column_span:3,cards:[ee(k("lights.scenes",t),"mdi:palette-outline"),...b]})}let{floorSections:h,unassignedAreaGroups:u,unassignedEntities:p}=zt(e,o,i),g=b=>{let y=b.entities.length>1?[{type:"button",text:k("rooms.turn_off_area_lights",t),icon:"mdi:lightbulb-off-outline",visibility:[mt(b.entities.map(v=>ze(v,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:b.entities}}}]:void 0;return[Ot(b.area,{headingStyle:"subtitle",badges:y}),...b.entities.map(v=>ce(e,v,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))]};for(let b of h){let y=[ee(b.floor.name,Mt(b.floor)),...b.areaGroups.flatMap(g)];l.push({type:"grid",column_span:3,cards:y})}u.length>0&&l.push({type:"grid",column_span:3,cards:[ee(k("rooms.other_areas",t),"mdi:home-group"),...u.flatMap(g)]}),p.length>0&&l.push({type:"grid",column_span:3,cards:[ee(k("lights.unassigned",t),"mdi:lightbulb-group-outline"),...p.map(b=>ce(e,b,{featuresPosition:"bottom",gridOptions:{columns:6}}))]}),l.length===0&&l.push({type:"grid",column_span:3,cards:[Fe(k("lights.no_lights",t),"mdi:lightbulb-off-outline")]});let m=Gi(e,i,t,o,{includeFullViewButton:!1});m&&l.push(m);let f=De(i,t,jt(e,i,r),3);return f&&l.push(f),{title:k("views.lights",t),path:"lights",back_path:`/${i.dashboard_path}/more`,icon:"mdi:lightbulb-group-outline",type:"sections",max_columns:3,dense_section_placement:!0,sections:l}}function ro(i,e){let t=Te(i,e),{vehicles:r,vehicleEntityIdSet:n}=Ce(e,i),a={excludedVehicleEntitySet:n},o=[...le(e,"climate",i,a),...le(e,"cover",i,a),...le(e,"fan",i,a),...le(e,"humidifier",i,a),...le(e,"water_heater",i,a)],s=mr(e,o,i,t,(d,l)=>d.startsWith("cover.")?qt(e,d,{useEntityNameOnly:l,gridOptions:{columns:6}}):ce(e,d,{useEntityNameOnly:l,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}),{title:k("climate.thermostats",t),icon:"mdi:thermostat"});s.length===0&&s.push({type:"grid",cards:[Fe(k("climate.no_devices",t),"mdi:thermostat-off")]});let c=De(i,t,jt(e,i,r),3);return c&&s.push(c),{title:k("views.climate",t),path:"climate",back_path:`/${i.dashboard_path}/more`,icon:"mdi:thermostat",type:"sections",max_columns:3,dense_section_placement:!0,sections:s}}function ao(i,e){let t=Te(i,e),{vehicles:r,vehicleEntityIdSet:n}=Ce(e,i),a=Hi(e,i,n),o=e?.entities||{},s=a.filter(h=>o[h]?.platform==="music_assistant"),c=a.filter(h=>o[h]?.platform!=="music_assistant"),d=[];if(s.length>0){let h=e?.devices||{},u=null;for(let p of s){let g=o[p],m=g?.device_id?h[g.device_id]:null,f=g?.config_entry_id||m?.primary_config_entry||(Array.isArray(m?.config_entries)?m.config_entries[0]:null)||null;if(f){u=f;break}}d.push({type:"grid",column_span:3,cards:[{type:"custom:mj-music-card",language:t,default_tab:"library",entities:s,...u?{config_entry_id:u}:{},excluded_entities:i.excluded_entities,excluded_labels:i.excluded_labels,grid_options:{columns:"full",rows:"auto"}}]}),c.length>0&&d.push({type:"grid",column_span:3,cards:[ee(k("media.other_players",t),"mdi:television-speaker"),...c.map(p=>Dt(e,p,{gridOptions:{columns:12}}))]})}else{if(a.length>0){let h=[],u=[];for(let p of a){let f=(e?.states?.[p]?.attributes?.device_class==="tv"?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(b=>ze(p,b));h.push(...f),u.push(Dt(e,p,{gridOptions:{columns:12},visibility:[mt(f)]}))}d.push({type:"grid",column_span:3,visibility:[mt(h)],cards:[ee(k("sections.playing_now",t),"mdi:speaker-play",{badges:[{type:"button",text:k("actions.pause_all",t),icon:"mdi:pause",tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:a}}}]}),...u]})}d.push(...mr(e,a,i,t,(h,u)=>Dt(e,h,{useEntityNameOnly:u,gridOptions:{columns:12}}),{title:k("media.unassigned",t),icon:"mdi:speaker-multiple"}))}d.length===0&&d.push({type:"grid",cards:[Fe(k("media.no_players",t),"mdi:speaker-off")]});let l=De(i,t,jt(e,i,r),3);return l&&d.push(l),{title:k("views.media",t),path:"media",icon:"mdi:speaker-multiple",type:"sections",max_columns:3,dense_section_placement:!0,sections:d}}var fc=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","vibration","problem"]);function bc(i,e){let t=i?.states?.[e],r=String(t?.attributes?.friendly_name||e).trim(),n=pt(i,e),a=n&&i?.areas?.[n]?.name?String(i.areas[n].name).trim():"",o=Me(i,e),s="";if(o?.device_id){let h=o.device_id,u=new Set;for(;h&&!u.has(h);){u.add(h);let p=i?.devices?.[h];if(!p)break;let g=String(p.name_by_user||p.name||"").trim();g&&(s=g),h=p.parent_device_id||p.via_device_id_parent||null}}let c=r;if(s&&!c.toLowerCase().includes(s.toLowerCase())&&c.toLowerCase()!==a.toLowerCase()&&(c=`${s} ${c}`),!a)return c;if(c.toLowerCase().startsWith(a.toLowerCase())){let h=c.slice(a.length).replace(/^[\s\-–—·:]+/,"").trim();if(h.length>=2)c=h.charAt(0).toUpperCase()+h.slice(1);else return a}let d=c.replace(/\s+sensor$/i,"").trim(),l=d.length>=2?d:c;return`${a} \xB7 ${l}`}function oo(i,e){let t=Te(i,e),{vehicles:r,vehicleEntityIdSet:n}=Ce(e,i),a={excludedVehicleEntitySet:n},o=le(e,"camera",i,a),s=le(e,"lock",i,a),c=le(e,"alarm_control_panel",i,a),d=Ca(e,i,n),l=zi(e,i,n),h=le(e,"button",i,a),u=new Map,p=new Map,g=new Set,m=new Set(o.map(E=>Me(e,E)?.device_id).filter(Boolean));for(let E of l){let A=Me(e,E)?.device_id;A&&m.has(A)&&(g.add(E),u.has(A)||u.set(A,[]),u.get(A).push(E))}for(let E of h){let A=Me(e,E)?.device_id;A&&m.has(A)&&E.toLowerCase().includes("siren")&&p.set(A,E)}let f=le(e,"valve",i,a),b=Array.from(new Set([...s,...f,...d,...l.filter(E=>{if(g.has(E))return!1;let A=e?.states?.[E]?.attributes?.device_class||"";return fc.has(A)})])),y=l.filter(E=>!g.has(E)&&!b.includes(E)),v=Array.from(g),w=[],x=[];b.length>0&&x.push({kind:"security_perimeter",entities:b,navigation_path:"#security-perimeter"});let _=Array.from(new Set([...y,...v]));if(_.length>0&&x.push({kind:"security_presence",entities:_,navigation_path:"#security-activity"}),x.length>0||c.length>0){let E=[ee(k("security.overview",t),"mdi:shield-home-outline"),...c.map(A=>({type:"alarm-panel",entity:A,grid_options:{columns:12}}))];x.length>0&&E.push({type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:x,grid_options:{columns:"full"}}),w.push({type:"grid",column_span:2,cards:E})}for(let E of o){let R=Me(e,E)?.device_id,M=pt(e,E),$=M?e?.areas?.[M]:null,O=$?.name||e?.states?.[E]?.attributes?.friendly_name||E,Y=((R?u.get(R):null)||[]).slice(0,4).map(F=>({type:"entity",entity:F,show_state:!1,tap_action:{action:"more-info"}})),J=R?p.get(R):null;J&&Y.push({type:"button",icon:"mdi:bullhorn-outline",text:e?.states?.[J]?.attributes?.friendly_name||"Siren",tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:J}}}),w.push({type:"grid",column_span:o.length===1?2:1,cards:[ee(O,"mdi:cctv",{navigationPath:$?`room_${$.area_id}`:void 0,badges:Y}),ei(E)]})}b.length>0&&w.push({type:"grid",column_span:2,cards:[ee(k("security.doors_and_safety",t),"mdi:shield-lock-outline"),...b.map(E=>{let A=E.startsWith("lock.")||E.startsWith("valve.");return ce(e,E,{name:bc(e,E),compact:!A,inlineControl:A,gridOptions:A?{columns:12}:{columns:6}})})]}),y.length>0&&w.push(...mr(e,y,i,t,(E,A)=>ce(e,E,{useEntityNameOnly:A,compact:!0,gridOptions:{columns:6}}),{title:k("security.indoor_activity",t),icon:"mdi:motion-sensor",columnSpan:2})),w.length===0&&w.push({type:"grid",column_span:2,cards:[Fe(k("security.no_devices",t),"mdi:shield-check-outline")]});let S=[Xa(e,i,t,b),Qa(e,i,t,_)].filter(Boolean);S.length>0&&w.push({type:"grid",column_span:2,cards:S});let C=De(i,t,jt(e,i,r),2);return C&&w.push(C),{title:k("views.security",t),path:"security",back_path:`/${i.dashboard_path}/more`,icon:"mdi:shield-home-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:w}}function so(i,e){let t=Te(i,e),{vehicles:r}=Ce(e,i),n=le(e,"calendar",i),a=le(e,"todo",i),o=[];n.length>0&&o.push({type:"grid",column_span:a.length>0?1:2,cards:[ee(k("calendar.schedule",t),"mdi:calendar-month-outline"),{type:"calendar",initial_view:"listWeek",entities:n,grid_options:{columns:"full"}}]}),a.length>0&&o.push({type:"grid",column_span:n.length>0?1:2,cards:[ee(k("calendar.todo_lists",t),"mdi:checkbox-marked-outline"),...a.map(c=>({type:"todo-list",entity:c,hide_completed:!0}))]}),o.length===0&&o.push({type:"grid",column_span:2,cards:[Fe(k("calendar.no_calendars",t),"mdi:calendar-blank-outline")]});let s=De(i,t,jt(e,i,r),2);return s&&o.push(s),{title:k("views.calendar",t),path:"calendar",back_path:`/${i.dashboard_path}/more`,icon:"mdi:calendar-month-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:o}}function lo(i,e){let t=Te(i,e),{vehicles:r,vehicleEntityIdSet:n}=Ce(e,i),o=[{type:"grid",column_span:3,cards:[{type:"custom:mj-sensors-card",show_filters:!0,excluded_entities:Array.from(new Set([...i?.exclusions?.entities||[],...Array.from(n)])),excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}],s=De(i,t,jt(e,i,r),3);return s&&o.push(s),{title:k("views.sensors",t),path:"sensors",back_path:`/${i.dashboard_path}/more`,icon:"mdi:chart-box-outline",type:"sections",max_columns:3,sections:o}}function co(i,e){let t=Te(i,e),{vehicles:r}=Ce(e,i),n=[{type:"grid",column_span:3,cards:[{type:"custom:mj-automations-card",show_filters:!0,excluded_entities:i?.exclusions?.entities||[],grid_options:{columns:"full"}}]}],a=De(i,t,jt(e,i,r),3);return a&&n.push(a),{title:k("views.automations",t),path:"automations",back_path:`/${i.dashboard_path}/more`,icon:"mdi:robot-outline",type:"sections",max_columns:3,sections:n}}function uo(i,e){let t=Te(i,e),{vehicles:r,vehicleEntityIdSet:n}=Ce(e,i),o=[{type:"grid",column_span:2,cards:[{type:"custom:mj-weather-card",entity:xt(e,i)||"",mode:"full",outdoor_entities:i?.weather?.outdoor_entities||[],outdoor_area_ids:i?.weather?.outdoor_area_ids||[],excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle",grid_options:{columns:"full"}}]}],s=De(i,t,jt(e,i,r,n),2);return s&&o.push(s),{title:k("views.weather",t),path:"weather",back_path:`/${i.dashboard_path}/more`,icon:"mdi:weather-partly-cloudy",type:"sections",max_columns:2,sections:o}}function Ki(i,e,t,r=null){return{hasEnergy:Qe(i,e,r),hasVehicles:t.length>0}}function gr(i){return{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}function Vt(i,e,t,r,n,a=6,o={}){let s={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:r,navigation_path:n,grid_options:{columns:a}};return o.showBadge&&(s.show_badge=!0),o.badgeColor&&(s.badge_color=o.badgeColor),o.badgeCount>0&&(s.badge_count=o.badgeCount),o.liveMetric&&(s.live_metric=o.liveMetric),o.liveConfig&&Object.assign(s,o.liveConfig),s}function ho(i,e){let t=Te(i,e),{vehicles:r}=Ce(e,i),n=Bi(e,i),a=qi(e,i),o=gr(i),s=[];s.push({type:"grid",column_span:1,cards:[{type:"custom:mj-system-health-card",mode:"attention",max_items_per_group:6,show_heading:!0,...o,grid_options:{columns:"full"}}]});let c=[ee(k("system.quick_access",t),"mdi:wrench-outline"),Vt(k("views.devices",t),k("system.devices_count",t,{count:n.length}),"mdi:devices","primary","system_devices"),Vt(k("views.batteries",t),a.lowBatteryEntities.length>0?k("system.low_batteries_count",t,{count:a.lowBatteryEntities.length}):k("system.all_good",t),a.lowBatteryEntities.length>0?"mdi:battery-alert":"mdi:battery-check-outline",a.lowBatteryEntities.length>0?"red":"green","system_batteries",6,{...a.lowBatteryEntities.length>0?{badgeColor:"red",badgeCount:a.lowBatteryEntities.length}:{},liveMetric:"low_batteries",liveConfig:o})];i?.system?.show_updates!==!1&&c.push(Vt(k("views.updates",t),a.pendingUpdateEntities.length>0?k("system.updates_count",t,{count:a.pendingUpdateEntities.length}):k("system.all_good",t),"mdi:update",a.pendingUpdateEntities.length>0?"blue":"green","system_updates",6,{...a.pendingUpdateEntities.length>0?{badgeColor:"blue",badgeCount:a.pendingUpdateEntities.length}:{},liveMetric:"pending_updates",liveConfig:o})),i?.system?.show_unavailable!==!1&&c.push(Vt(k("views.unavailable",t),a.unavailableEntities.length>0?k("system.unavailable_count",t,{count:a.unavailableEntities.length}):k("system.all_good",t),a.unavailableEntities.length>0?"mdi:cloud-off-outline":"mdi:check-circle-outline",a.unavailableEntities.length>0?"orange":"green","system_unavailable",6,{...a.unavailableEntities.length>0?{badgeColor:"orange",badgeCount:a.unavailableEntities.length}:{},liveMetric:"unavailable",liveConfig:o})),i?.system?.show_repairs!==!1&&c.push(Vt(k("views.repairs",t),k("system.ha_admin",t),"mdi:wrench-check-outline","neutral","/config/repairs"));let d=Object.keys(e?.states||{}).find(u=>u.startsWith("sensor.")&&u.includes("backup")&&u.includes("last_successful")),l=Object.keys(e?.states||{}).find(u=>u.startsWith("sensor.")&&u.includes("backup")&&u.includes("manager_state"));if(d||l){let u=d?e.states[d]?.state:null,p=l?e.states[l]?.state:null,g=u&&u!=="unknown"&&u!=="unavailable"&&p!=="error",m=g?k("system.backup_ok",t):k("system.backup_attention",t);if(g&&u){let f=new Date(u);if(!Number.isNaN(f.getTime())){let b=String(f.getHours()).padStart(2,"0"),y=String(f.getMinutes()).padStart(2,"0");m=`${k("system.backup_ok",t)} \xB7 ${b}:${y}`}}c.push(Vt(k("system.backup_title",t),m,g?"mdi:cloud-check-outline":"mdi:cloud-alert-outline",g?"green":"orange","/config/backup",6,{...g?{}:{showBadge:!0,badgeColor:"red"},liveMetric:"backup",liveConfig:o}))}c.push(Vt(k("system.open_settings",t),k("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard")),s.push({type:"grid",column_span:1,cards:c});let h=De(i,t,Ki(e,i,r),2);return h&&s.push(h),{title:k("views.system",t),path:"system",back_path:`/${i.dashboard_path}/more`,icon:"mdi:cog-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:s}}function po(i,e,t){let r=Te(i,e),{vehicles:n}=Ce(e,i),a=De(i,r,Ki(e,i,n),3),o=[];if(t==="devices")return o.push({type:"grid",column_span:3,cards:[{type:"custom:mj-devices-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,show_unassigned:!0,excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}),a&&o.push(a),{title:k("views.devices",r),path:"system_devices",icon:"mdi:devices",subview:!0,back_path:`/${i.dashboard_path}/more`,type:"sections",max_columns:3,sections:o};if(t==="batteries")return o.push({type:"grid",column_span:3,cards:[{type:"custom:mj-batteries-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,excluded_entities:i?.exclusions?.entities||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}),a&&o.push(a),{title:k("views.batteries",r),path:"system_batteries",icon:"mdi:battery",subview:!0,back_path:`/${i.dashboard_path}/system`,type:"sections",max_columns:3,dense_section_placement:!0,sections:o};if(t==="updates"){o.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"updates",show_heading:!0,...gr(i),grid_options:{columns:"full"}}]});let c=De(i,r,Ki(e,i,n),2);return c&&o.push(c),{title:k("views.updates",r),path:"system_updates",icon:"mdi:update",subview:!0,back_path:`/${i.dashboard_path}/system`,type:"sections",max_columns:2,sections:o}}o.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"unavailable",show_heading:!0,...gr(i),grid_options:{columns:"full"}}]});let s=De(i,r,Ki(e,i,n),2);return s&&o.push(s),{title:k("views.unavailable",r),path:"system_unavailable",icon:"mdi:alert-circle-outline",subview:!0,back_path:`/${i.dashboard_path}/system`,type:"sections",max_columns:2,sections:o}}function mo(i,e){if(!e||!i?.states?.[e])return!1;let t=i.states[e].state;return t!=="unknown"&&t!=="unavailable"&&t!==""}function go(i,e,t){let r=i?.entities?.[e],n=r?.name||r?.original_name;if(n&&String(n).trim())return String(n).trim();let a=i?.states?.[e]?.attributes?.friendly_name||e;if(t&&a.toLowerCase().startsWith(t.toLowerCase())){let o=a.slice(t.length).replace(/^[\s\-–:]+/,"").trim();if(o)return o.charAt(0).toUpperCase()+o.slice(1)}return a}function fo(i){return(i.batterySectionEntities||[]).find(e=>{let t=e.toLowerCase();return t.includes("mileage")||t.includes("odometer")})}function yc(i,e){let t=[];if(e.plug&&i?.states?.[e.plug]&&(e.plug.startsWith("binary_sensor.")?t.push(ze(e.plug,"on")):(t.push(ze(e.plug,"plugged")),t.push(ze(e.plug,"connected")))),e.charging&&i?.states?.[e.charging]&&(e.charging.startsWith("binary_sensor.")?t.push(ze(e.charging,"on")):(t.push(ze(e.charging,"charging")),t.push(ze(e.charging,"Charging")))),t.length!==0)return t.length===1?t:[mt(t)]}function _c(i,e,t){return go(i,e,t).replace(/^Auto seat climate\s+/i,"Auto seat ").replace(/^Auto steering wheel heater$/i,"Auto wheel heat").replace(/^Steering wheel heater$/i,"Wheel heater").replace(/^Seat heater\s+/i,"Seat ").trim()}function bo(i,e,t={}){let{navigationPath:r="",showDetails:n=!1}=t,a=e.slots||{},o=a.chargeLimitMax||(a.chargingNumbers||[]).find(p=>/(limit|target)/i.test(p)&&!/min/i.test(p)),s=a.chargeLimitMin||null,c=(a.climateControls||[]).find(p=>p.startsWith("button.")&&i?.states?.[p]),d=(a.securityCovers||[]).find(p=>p.toLowerCase().includes("trunk")),l=(a.remoteButtons||[]).find(p=>p.toLowerCase().includes("wake")),h=fo(a),u={type:"custom:mj-vehicle-card",name:e.name,icon:e.icon||"mdi:car-electric",show_details:n,grid_options:{columns:"full"}};return r&&(u.navigation_path=r),a.battery&&(u.battery_entity=a.battery),a.range&&(u.range_entity=a.range),o&&(u.charge_limit_entity=o),s&&(u.charge_limit_min_entity=s),a.charging&&(u.charging_entity=a.charging),a.plug&&(u.plug_entity=a.plug),a.chargePower&&(u.charge_power_entity=a.chargePower),a.chargeTimeRemaining&&(u.charge_time_entity=a.chargeTimeRemaining),a.location&&(u.location_entity=a.location),a.timeToArrival&&(u.time_to_arrival_entity=a.timeToArrival),a.distanceToArrival&&(u.distance_to_arrival_entity=a.distanceToArrival),a.primaryLock&&(u.lock_entity=a.primaryLock),a.climate&&(u.climate_entity=a.climate),a.hvacBinary&&(u.hvac_entity=a.hvacBinary),c&&(u.preheat_button_entity=c),a.insideTemperature&&(u.inside_temp_entity=a.insideTemperature),a.outsideTemperature&&(u.outside_temp_entity=a.outsideTemperature),h&&(u.mileage_entity=h),a.securityDoorsAndWindows?.length>0&&(u.doors_windows_entities=a.securityDoorsAndWindows),a.chargingSwitches?.[0]&&(u.charge_switch_entity=a.chargingSwitches[0]),a.chargingButtons?.[0]&&(u.charge_button_entity=a.chargingButtons[0]),d&&(u.trunk_entity=d),l&&(u.wake_button_entity=l),u}function yo(i,e){let t=Te(i,e),{vehicles:r,vehicleEntityIdSet:n}=Ce(e,i),a=Qe(e,i,n),o=r.length>0,s=[],c=[];for(let h of r){let u=h.slots;u.location&&e?.states?.[u.location]&&c.push(u.location),s.push({type:"grid",cards:[bo(e,h,{navigationPath:`vehicle_${h.slug}`,showDetails:!1})]})}let d=r.length===2?2:3;c.length>0&&s.push({type:"grid",column_span:d,cards:[ee(k("vehicles.fleet_map",t),"mdi:map-marker-radius"),{type:"map",entities:c,aspect_ratio:"16:9",default_zoom:12,hours_to_show:24,grid_options:{columns:"full"}}]}),s.length===0&&s.push({type:"grid",cards:[Fe(k("vehicles.no_vehicles",t),"mdi:car-off")]});let l=De(i,t,{hasEnergy:a,hasVehicles:o},d);return l&&s.push(l),{title:k("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",type:"sections",max_columns:d,sections:s}}function _o(i,e,t){let r=Te(i,e),{vehicles:n,vehicleEntityIdSet:a}=Ce(e,i),o=Qe(e,i,a),s=n.length>0,c=n.find(x=>x.slug===t)||n[0];if(!c)return{title:k("views.vehicles",r),path:`vehicle_${t}`,subview:!0,back_path:`/${i.dashboard_path}/vehicles`,type:"sections",max_columns:3,sections:[{type:"grid",cards:[Fe(k("vehicles.no_vehicles",r),"mdi:car-off")]},De(i,r,{hasEnergy:o,hasVehicles:s},3)].filter(Boolean)};let d=c.slots,l=[],h=!!(d.location&&e?.states?.[d.location]);l.push({type:"grid",column_span:h?1:2,cards:[bo(e,c,{showDetails:!0})]}),h&&l.push({type:"grid",column_span:1,cards:[{type:"map",entities:[d.location],aspect_ratio:"16:11",default_zoom:15,hours_to_show:24,grid_options:{columns:"full"}}]});let u=yc(e,d),p=(d.chargingSensors||[]).filter(x=>mo(e,x)),g=fo(d),m=(d.batterySectionEntities||[]).filter(x=>x!==g&&mo(e,x)),f=[ee(k("vehicles.charging_control",r),"mdi:ev-station"),...d.chargingNumbers.map(x=>ce(e,x,{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",numericStyle:"slider",gridOptions:{columns:12}})),...d.chargingCoversAndLocks.map(x=>ce(e,x,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...p.map(x=>ce(e,x,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6},visibility:u})),...m.map(x=>ce(e,x,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];f.length>1&&l.push({type:"grid",cards:f});let b=(d.climateControls||[]).filter(x=>!x.startsWith("button."));if(d.climate||b.length>0){let x=[ee(k("vehicles.climate_and_comfort",r),"mdi:air-conditioner")];d.climate&&x.push(ce(e,d.climate,{useEntityNameOnly:!0,inlineControl:!0}));for(let _ of b){let S=_.startsWith("select."),C=_c(e,_,c.name);x.push(ce(e,_,{name:C,compact:!S,featuresPosition:S?"bottom":void 0,gridOptions:{columns:6}}))}l.push({type:"grid",cards:x})}let y=[...d.securityLocks.filter(x=>x!==d.primaryLock),...d.securityCovers],v=(d.securityDoorsAndWindows||[]).map(x=>ce(e,x,{useEntityNameOnly:!0,compact:!0,color:"red",gridOptions:{columns:6},visibility:[ze(x,"on")]}));(y.length>0||v.length>0)&&l.push({type:"grid",cards:[ee(k("vehicles.security_and_access",r),"mdi:car-door"),...y.map(x=>ce(e,x,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...v]}),d.remoteButtons.length>0&&l.push({type:"grid",cards:[ee(k("vehicles.remote_controls",r),"mdi:remote"),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:d.remoteButtons.map(x=>({entity:x,name:go(e,x,c.name),color:"primary"})),grid_options:{columns:12}}]});let w=De(i,r,{hasEnergy:o,hasVehicles:s},2);return w&&l.push(w),{title:c.name,path:`vehicle_${c.slug}`,icon:c.icon,subview:!0,back_path:`/${i.dashboard_path}/vehicles`,type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function vc(i,e){if(customElements.get(i))return;class t extends HTMLElement{static async generate(n,a){return e(n,a)}}customElements.define(i,t)}var wc=[["ll-strategy-dashboard-mj-home",(i,e)=>Ma(Ye(i),e)],["ll-strategy-view-mj-home-home",(i,e)=>Za(Ye(i),e)],["ll-strategy-view-mj-home-room",(i,e)=>io(Ye(i),e,i.area_id)],["ll-strategy-view-mj-home-energy",(i,e)=>Ha(Ye(i),e)],["ll-strategy-view-mj-home-vehicles",(i,e)=>yo(Ye(i),e)],["ll-strategy-view-mj-home-vehicle",(i,e)=>_o(Ye(i),e,i.vehicle_slug)],["ll-strategy-view-mj-home-more",(i,e)=>eo(Ye(i),e)],["ll-strategy-view-mj-home-lights",(i,e)=>no(Ye(i),e)],["ll-strategy-view-mj-home-climate",(i,e)=>ro(Ye(i),e)],["ll-strategy-view-mj-home-media",(i,e)=>ao(Ye(i),e)],["ll-strategy-view-mj-home-security",(i,e)=>oo(Ye(i),e)],["ll-strategy-view-mj-home-sensors",(i,e)=>lo(Ye(i),e)],["ll-strategy-view-mj-home-calendar",(i,e)=>so(Ye(i),e)],["ll-strategy-view-mj-home-automations",(i,e)=>co(Ye(i),e)],["ll-strategy-view-mj-home-weather",(i,e)=>uo(Ye(i),e)],["ll-strategy-view-mj-home-system",(i,e)=>ho(Ye(i),e)],["ll-strategy-view-mj-home-system-detail",(i,e)=>po(Ye(i),e,i.detail_mode)]];for(let[i,e]of wc)vc(i,e);va();window.customStrategies=window.customStrategies||[];window.customStrategies.some(i=>i.type==="mj-home"&&i.strategyType==="dashboard")||window.customStrategies.push({type:"mj-home",strategyType:"dashboard",name:"MJ Home dashboard",description:"Unified, minimalist, registry-driven dashboard with native Tile-style cards and HA popups."});
