var Ei={en:{"card.name":"MJ Area card","card.description":"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, climate, and 1-tap light control.","status.lights_on":"{count} on","status.light_on":"1 on","status.lights_off":"All off","status.motion":"Motion","status.open":"Open","status.alert":"Alert","status.playing":"Playing","status.heating":"Heating","status.fan":"Fan active","action.toggle_lights":"Toggle lights","editor.area_id":"Area","editor.navigation_path":"Navigation path","editor.show_light_toggle":"Show light toggle button","editor.show_alerts":"Show active status tags","editor.show_color_glow":"Dynamic light color background","editor.show_brightness_bar":"Show subtle brightness bar","editor.enable_brightness_slide":"Horizontal slide to adjust brightness","editor.enable_hold_action":"Hold to turn off room lights & media"},da:{"card.name":"MJ Omr\xE5dekort","card.description":"Dynamisk omr\xE5dekort i native Tile-stil med lysfarve-/scene-gradient, lysstyrkeskalering, klima og 1-tryk lysstyring.","status.lights_on":"{count} t\xE6ndt","status.light_on":"1 t\xE6ndt","status.lights_off":"Slukket","status.motion":"Bev\xE6gelse","status.open":"\xC5ben","status.alert":"Alarm","status.playing":"Afspiller","status.heating":"Opvarmer","status.fan":"Bl\xE6ser aktiv","action.toggle_lights":"Skift lys","editor.area_id":"Omr\xE5de","editor.navigation_path":"Navigationssti","editor.show_light_toggle":"Vis lysknap","editor.show_alerts":"Vis aktive statusm\xE6rker","editor.show_color_glow":"Dynamisk baggrundsfarve fra lys","editor.show_brightness_bar":"Vis diskret lysstyrkelinje","editor.enable_brightness_slide":"Tr\xE6k vandret for at justere lysstyrke","editor.enable_hold_action":"Hold inde for at slukke lys & medier i rummet"}},Kr=[255,193,7],qr=[{key:"alert",deviceClasses:["moisture","smoke","gas","carbon_monoxide","tamper","problem"],labelKey:"status.alert",icon:"mdi:alert-circle",tone:"danger",pulse:!0},{key:"open",deviceClasses:["door","window","garage_door","opening"],labelKey:"status.open",icon:"mdi:door-open",tone:"orange",pulse:!1},{key:"motion",deviceClasses:["motion","occupancy","presence"],labelKey:"status.motion",icon:"mdi:motion-sensor",tone:"warning",pulse:!1}];function Oa(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function et(i,e="en",t={}){let n=(Ei[e]||Ei.en)[i]??Ei.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(s));return n}function mt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Et(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Kt(i){return Math.max(0,Math.min(255,Math.round(i)))}function Vr(i){let e=Math.max(1500,Math.min(8e3,Number(i)||2700))/100,t,r,n;return e<=66?(t=255,r=99.4708025861*Math.log(e)-161.1195681661,n=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),r=288.1221695283*Math.pow(e-60,-.0755148492),n=255),[Kt(t),Kt(r),Kt(n)]}function Da(i){let e=i?.attributes||{};return Array.isArray(e.rgb_color)&&e.rgb_color.length===3?{rgb:e.rgb_color.map(t=>Kt(t)),hasExplicitColor:!0}:e.color_temp_kelvin?{rgb:Vr(e.color_temp_kelvin),hasExplicitColor:!0}:e.color_temp?{rgb:Vr(Math.round(1e6/Number(e.color_temp))),hasExplicitColor:!0}:{rgb:Kr,hasExplicitColor:!1}}function ja(i,e){let t=i[0]-e[0],r=i[1]-e[1],n=i[2]-e[2];return Math.sqrt(t*t+r*r+n*n)}function Wr(i){let e=Math.max(i[0],i[1],i[2]),t=Math.min(i[0],i[1],i[2]);return e===0?0:(e-t)/e}function Ba(i){if(!i.length)return[];let e=i.filter(a=>a.hasExplicitColor),r=[...e.length>0?e:i].sort((a,s)=>{let c=Wr(a.rgb)*.7+a.brightnessRatio*.3;return Wr(s.rgb)*.7+s.brightnessRatio*.3-c}),n=[];for(let a of r)if(!n.some(c=>ja(c,a.rgb)<52)&&(n.push(a.rgb),n.length===3))break;return n}function Ha(i){let e=i?.attributes||{};if(e.brightness!==void 0&&e.brightness!==null)return!0;let t=Array.isArray(e.supported_color_modes)?e.supported_color_modes:[];return t.length===0?!1:t.some(r=>r&&r!=="onoff"&&r!=="unknown")}function Ae(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function Ur(i,e=""){if(!i||i.state==="unavailable"||i.state==="unknown")return null;let t=Number(i.state);if(Number.isNaN(t))return null;let r=i.attributes?.unit_of_measurement||e,n=r==="%"?Math.round(t):Number(t.toFixed(1));return r==="%"?`${n}%`:`${n} ${r}`.trim()}function Gr(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var Ci=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._isDraggingBrightness=!1,this._dragThrottleTimerId=null,this._dragPostSettleTimerId=null,this._suppressNextClick=!1}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),this._dragPostSettleTimerId!==null&&(window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=null),this._isDraggingBrightness=!1}static getConfigForm(){return{schema:[{name:"area_id",required:!0,selector:{area:{}}},{name:"navigation_path",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"show_light_toggle",selector:{boolean:{}}},{name:"show_alerts",selector:{boolean:{}}},{name:"show_color_glow",selector:{boolean:{}}},{name:"show_brightness_bar",selector:{boolean:{}}},{name:"enable_brightness_slide",selector:{boolean:{}}},{name:"enable_hold_action",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return et(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e){let t=Object.keys(e?.areas||{})[0]||"";return{area_id:t,navigation_path:t?`room_${t}`:"",show_light_toggle:!0,show_alerts:!0,show_color_glow:!0,show_brightness_bar:!0}}setConfig(e){if(!e?.area_id&&!e?.area)throw new Error("area_id is required");let t=e.area_id||e.area;this._config={area_id:t,navigation_path:e.navigation_path||`room_${t}`,show_light_toggle:e.show_light_toggle!==!1,show_alerts:e.show_alerts!==!1,show_color_glow:e.show_color_glow!==!1,show_brightness_bar:e.show_brightness_bar!==!1,enable_brightness_slide:e.enable_brightness_slide!==!1,enable_hold_action:e.enable_hold_action!==!1,excluded_entities:e.excluded_entities||[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.area_id||this._isDraggingBrightness)return;let t=this._computeSnapshot().signature;t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:6,min_rows:2}}_computeSnapshot(){let e=this._hass,t=this._config.area_id,r=Oa(this._config,e),n=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},a=new Set(this._config.excluded_entities||[]),s=[],c=[],d=[],o=[],l=[],u=[],h=0,p=0,g=!1,m=!1,f=!1,b=!1,y=new Set,v=e?.devices||{},_=H=>{let N=null,Z=!1,O=H||null,S=0,F=new Set;for(;O&&!F.has(O)&&S<6;){F.add(O);let I=v[O];if(!I)break;I.disabled_by!=null&&(Z=!0),!N&&I.area_id&&(N=I.area_id),O=I.parent_device_id||null,S+=1}return{area:N,disabled:Z}};if(e?.entities&&e?.states)for(let[H,N]of Object.entries(e.entities)){if(a.has(H)||N?.hidden===!0||N?.hidden_by!=null||N?.disabled_by!=null)continue;let Z=N?.device_id?_(N.device_id):{area:null,disabled:!1};if(Z.disabled||(N?.area_id||Z.area||null)!==t||N?.entity_category==="diagnostic"||N?.entity_category==="config")continue;let S=e.states[H];if(!S)continue;let F=H.split(".")[0];if(F==="light"){if(s.push(H),S.state==="on"){let I=S.attributes?.brightness,X=I!=null?Math.max(.01,Math.min(1,Number(I)/255)):1;h+=X,Ha(S)&&(c.push(H),p+=X);let me=Da(S);u.push({rgb:me.rgb,hasExplicitColor:me.hasExplicitColor,brightnessRatio:X})}}else if(F==="climate"&&S.attributes?.hvac_action==="heating")f=!0;else if(F==="fan"&&S.state==="on")b=!0;else if(F==="media_player"){let I=S.attributes?.device_class==="tv";I&&l.push(String(S.state||"")),(S.state==="playing"||I&&S.state==="on")&&o.push({entityId:H,isTv:I,title:String(S.attributes?.media_title||S.attributes?.app_name||"").trim(),source:String(S.attributes?.source||"").trim()})}else if(F==="binary_sensor"&&S.state==="on"&&this._config.show_alerts){let I=S.attributes?.device_class;for(let X of qr)X.deviceClasses.includes(I)&&y.add(X.key)}}let w=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,k=new Set(["on","playing","paused","buffering","idle"]),$=l.length>0&&!l.some(H=>k.has(H));for(let H of o)!H.isTv&&$&&(H.title&&w.test(H.title)||H.source&&w.test(H.source))||(g=!0,H.isTv&&(m=!0),d.push(H.entityId));let A=u.length,C=A>0?h/A:0,M=Math.round(C*100),L=c.length>0?Math.max(1,Math.min(100,Math.round(p/c.length*100))):M,P=Ba(u),T=n.temperature_entity_id?Ur(e?.states?.[n.temperature_entity_id],"\xB0C"):null,D=n.humidity_entity_id?Ur(e?.states?.[n.humidity_entity_id],"%"):null,B=[];if(T&&B.push(T),D&&B.push(D),B.length===0)if(A>0){let H=A===1?et("status.light_on",r):et("status.lights_on",r,{count:A});B.push(M<100?`${H} \xB7 ${M}%`:H)}else g?B.push(et("status.playing",r)):s.length>0&&B.push(et("status.lights_off",r));let K=[];if(this._config.show_alerts){for(let H of qr)y.has(H.key)&&K.push({key:H.key,icon:H.icon,label:et(H.labelKey,r),tone:H.tone,pulse:H.pulse});g&&K.push({key:"playing",icon:m?"mdi:television-play":"mdi:music-note",label:et("status.playing",r),tone:"success",pulse:!1}),f&&K.push({key:"heating",icon:"mdi:fire",label:et("status.heating",r),tone:"danger",pulse:!1}),b&&K.push({key:"fan",icon:"mdi:fan",label:et("status.fan",r),tone:"teal",pulse:!1})}let Q=K.slice(0,4),E=Q.map(H=>`${H.key}:${H.icon}`).join(","),V=P.map(H=>H.join(",")).join(";"),Y=`${r}|${n.name}|${n.icon}|${B.join("\xB7")}|${s.length}|${A}|${c.length}|${M}|${L}|${V}|${f?1:0}|${E}`;return{language:r,areaEntry:n,lightEntityIds:s,activeDimmableLightIds:c,activeMediaEntityIds:d,activeLightsCount:A,isAnyLightOn:A>0,averageBrightnessRatio:C,averageBrightnessPercent:M,dimmableAverageBrightnessPercent:L,sceneColors:P,isHeating:f,tempText:T,humidityText:D,metricText:B.join(" \xB7 "),statusBadges:Q,signature:Y}}_buildLightingStyles(e){if(!e.isAnyLightOn||!this._config.show_color_glow)return{cardBackground:"",cardBorder:"",iconBackground:"",iconForeground:"",barGradient:"",slideFill:"",slideEdge:""};let t=e.sceneColors.length>0?e.sceneColors:[Kr],r=t[0],n=Math.max(.15,Math.min(1,e.averageBrightnessRatio)),a=.06+n*.14,s=.03+n*.07,c=.16+n*.24,d=.14+n*.16,o,l;t.length===1?(o=`linear-gradient(135deg, ${Ae(r,a)} 0%, ${Ae(r,s)} 100%), var(--ha-card-background, var(--card-background-color))`,l=`linear-gradient(90deg, ${Ae(r,.55)}, ${Ae(r,.92)})`):t.length===2?(o=`linear-gradient(125deg, ${Ae(t[0],a)} 0%, ${Ae(t[1],a)} 100%), var(--ha-card-background, var(--card-background-color))`,l=`linear-gradient(90deg, ${Ae(t[0],.85)}, ${Ae(t[1],.85)})`):(o=`linear-gradient(120deg, ${Ae(t[0],a)} 0%, ${Ae(t[1],a*.9)} 50%, ${Ae(t[2],a)} 100%), var(--ha-card-background, var(--card-background-color))`,l=`linear-gradient(90deg, ${Ae(t[0],.85)} 0%, ${Ae(t[1],.85)} 50%, ${Ae(t[2],.85)} 100%)`);let u=Ae(r,c),h=Ae(r,d),p=`rgb(${r[0]}, ${r[1]}, ${r[2]})`,g=`linear-gradient(90deg, ${Ae(r,.18)} 0%, ${Ae(r,.34)} 100%)`,m=Ae(r,.82);return{cardBackground:o,cardBorder:u,iconBackground:h,iconForeground:p,barGradient:l,slideFill:g,slideEdge:m}}_turnOffRoomLightsAndMedia(e){this._hass&&(Et("medium"),e.isAnyLightOn&&e.lightEntityIds.length>0&&this._hass.callService("light","turn_off",{entity_id:e.lightEntityIds}),e.activeMediaEntityIds.length>0&&this._hass.callService("media_player","media_pause",{entity_id:e.activeMediaEntityIds}))}_toggleAreaLights(e,t){if(e.stopPropagation(),!this._hass||t.lightEntityIds.length===0)return;Et("light");let r=t.isAnyLightOn?"turn_off":"turn_on";this._hass.callService("light",r,{entity_id:t.lightEntityIds})}_render(){if(!this.shadowRoot||!this._config?.area_id)return;let e=this._computeSnapshot(),{areaEntry:t,isAnyLightOn:r,activeLightsCount:n,lightEntityIds:a,activeDimmableLightIds:s,averageBrightnessPercent:c,dimmableAverageBrightnessPercent:d,isHeating:o,metricText:l,statusBadges:u,language:h}=e,p=this._buildLightingStyles(e),g=this._config.show_light_toggle&&a.length>0,m=this._config.enable_brightness_slide!==!1&&s.length>0,f=r&&this._config.show_brightness_bar&&c>0,b=n>1?`<span class="light-count-dot">${n}</span>`:"",y=g?`
        <button
          type="button"
          class="action-circle ${r?"on":""}"
          aria-label="${mt(et("action.toggle_lights",h))}"
          aria-pressed="${r?"true":"false"}"
        >
          <ha-icon icon="${r?"mdi:lightbulb":"mdi:lightbulb-outline"}"></ha-icon>
          ${b}
        </button>
      `:"",v=u.length>0?`
          <div class="status-cluster">
            ${u.map(M=>`
                  <span
                    class="status-dot tone-${M.tone} ${M.pulse?"is-pulse":""}"
                    title="${mt(M.label)}"
                    aria-label="${mt(M.label)}"
                  >
                    <ha-icon icon="${mt(M.icon)}"></ha-icon>
                  </span>
                `).join("")}
          </div>
        `:"",_=r&&p.cardBackground?`background: ${p.cardBackground}; border-color: ${p.cardBorder};`:"",w=r&&p.iconBackground?`background: ${p.iconBackground}; color: ${p.iconForeground};`:"",k=m?`
        <div
          class="slide-fill"
          id="brightness-slide-fill"
          aria-hidden="true"
          style="width: ${d}%; background: ${p.slideFill||"rgba(255, 193, 7, 0.24)"}; box-shadow: inset -2px 0 0 ${p.slideEdge||"rgba(255, 193, 7, 0.85)"};"
        ></div>
        <div
          class="slide-pill"
          id="brightness-slide-pill"
          aria-hidden="true"
          style="${w}"
        >${d}%</div>
      `:"",$=f?`
        <div class="brightness-track" aria-hidden="true">
          <div class="brightness-fill" id="brightness-bar-fill" style="width: ${c}%; background: ${p.barGradient||"var(--state-light-active-color, #ffc107)"};"></div>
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
        style="${_}"
        tabindex="0"
        role="button"
        aria-label="${mt(t.name)}"
      >
        ${k}
        <div class="top-row">
          <div class="room-icon" style="${w}">
            <ha-icon icon="${mt(t.icon||"mdi:home-outline")}"></ha-icon>
          </div>
          <div class="top-right">
            ${v}
            ${y}
          </div>
        </div>
        <div class="bottom-block">
          <div class="room-name">${mt(t.name)}</div>
          <div class="meta-line">
            ${l?`<span class="metrics ${o?"heating":""}">${mt(l)}</span>`:""}
          </div>
        </div>
        ${$}
      </ha-card>
    `;let A=this.shadowRoot.querySelector("ha-card");if(A){let M=!1,L=0,P=0,T=null,D="idle",B=d,K=d,Q=null,E=this.shadowRoot.getElementById("brightness-slide-fill"),V=this.shadowRoot.getElementById("brightness-slide-pill"),Y=this.shadowRoot.getElementById("brightness-bar-fill"),H=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)},N=S=>{if(!this._hass||s.length===0)return;let F=Math.max(1,Math.min(100,Math.round(S)));F!==Q&&(Q=F,this._hass.callService("light","turn_on",{entity_id:s,brightness_pct:F}))},Z=S=>{let F=Math.max(1,Math.min(100,Math.round(S)));K=F,E&&(E.style.width=`${F}%`),Y&&(Y.style.width=`${F}%`),V&&(V.textContent=`${F}%`)},O=(S,F)=>{if(H(),T!==null&&S.pointerId!==T)return;let I=D;D="idle",T=null,I==="sliding"&&(A.classList.remove("is-sliding"),this._dragThrottleTimerId!==null&&(window.clearTimeout(this._dragThrottleTimerId),this._dragThrottleTimerId=null),F||(N(K),Et("light")),this._dragPostSettleTimerId!==null&&window.clearTimeout(this._dragPostSettleTimerId),this._dragPostSettleTimerId=window.setTimeout(()=>{if(this._dragPostSettleTimerId=null,this._isDraggingBrightness=!1,this.isConnected&&this._hass){let X=this._computeSnapshot().signature;X!==this._lastRenderSignature&&(this._lastRenderSignature=X,this._render())}},320),window.setTimeout(()=>{this._suppressNextClick=!1},60))};A.addEventListener("pointerdown",S=>{S.button>0||S.target?.closest?.(".action-circle")||(M=!1,this._suppressNextClick=!1,L=S.clientX,P=S.clientY,T=S.pointerId,B=d,K=B,Q=null,D=m?"pending":"idle",H(),this._config.enable_hold_action!==!1&&(this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,D!=="sliding"&&(D="cancelled",M=!0,this._turnOffRoomLightsAndMedia(e))},520)))}),A.addEventListener("pointermove",S=>{if(T===null||S.pointerId!==T)return;let F=S.clientX-L,I=S.clientY-P;if((Math.abs(F)>10||Math.abs(I)>10)&&H(),D==="pending"){if(Math.abs(I)>=10&&Math.abs(I)>=Math.abs(F)){D="cancelled";return}if(Math.abs(F)>=10&&Math.abs(F)>Math.abs(I)*1.2){D="sliding",this._isDraggingBrightness=!0,this._suppressNextClick=!0,A.classList.add("is-sliding"),Et("selection");try{A.setPointerCapture(S.pointerId)}catch{}}else return}if(D==="sliding"){S.stopPropagation();let X=Math.max(120,A.getBoundingClientRect().width),me=F-Math.sign(F)*10,G=Math.round(me/(X*.85)*100),ce=Math.max(1,Math.min(100,B+G));Z(ce),this._dragThrottleTimerId===null&&(this._dragThrottleTimerId=window.setTimeout(()=>{this._dragThrottleTimerId=null,this._isDraggingBrightness&&N(K)},140))}}),A.addEventListener("pointerup",S=>O(S,!1)),A.addEventListener("pointercancel",S=>O(S,!0)),A.addEventListener("contextmenu",S=>{(M||D==="sliding")&&S.preventDefault()}),A.addEventListener("click",()=>{if(M||this._suppressNextClick){M=!1,this._suppressNextClick=!1;return}Et("selection"),Gr(this._config.navigation_path)}),A.addEventListener("keydown",S=>{(S.key==="Enter"||S.key===" ")&&(S.preventDefault(),Et("selection"),Gr(this._config.navigation_path))})}let C=this.shadowRoot.querySelector(".action-circle");C?.addEventListener("click",M=>this._toggleAreaLights(M,e)),C&&r&&w&&C.setAttribute("style",w)}};customElements.get("mj-area-card")||customElements.define("mj-area-card",Ci);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-area-card")||window.customCards.push({type:"mj-area-card",name:"MJ Area card",description:"Dynamic native Tile-style Area card with true light color/scene gradients, brightness scaling, heating indicator, and 1-tap light control.",preview:!0});var Ti={en:{"card.name":"MJ Automations card","card.description":"Filterable automations directory with area grouping, active running count, and last-run times.","filter.recent":"Recent","filter.by_area":"By area","filter.running":"Running","filter.disabled":"Off","group.house_and_system":"House & system","status.running":"Running","status.running_multi":"{count} running","time.just_now":"Just now","time.minutes_ago":"{count}m ago","time.hours_ago":"{count}h ago","time.days_ago":"{count}d ago","time.never":"Never triggered","state.off":"Off","toast.turned_on":"Enabled: {name}","toast.turned_off":"Disabled: {name}","empty.none":"No automations match this filter","empty.none_running":"No automations are currently running","search.placeholder":"Search automations...","search.toggle":"Search automations","search.clear":"Clear search","editor.show_filters":"Show filters"},da:{"card.name":"MJ Automatiseringskort","card.description":"Filtrerbar automatiseringsoversigt med rumopdeling, aktivt k\xF8rende t\xE6ller og seneste k\xF8rsel.","filter.recent":"Seneste","filter.by_area":"Efter rum","filter.running":"K\xF8rer","filter.disabled":"Sl\xE5et fra","group.house_and_system":"Hus & system","status.running":"K\xF8rer","status.running_multi":"{count} k\xF8rer","time.just_now":"Lige nu","time.minutes_ago":"{count} min. siden","time.hours_ago":"{count} t. siden","time.days_ago":"{count} d. siden","time.never":"Aldrig k\xF8rt","state.off":"Sl\xE5et fra","toast.turned_on":"Sl\xE5et til: {name}","toast.turned_off":"Sl\xE5et fra: {name}","empty.none":"Ingen automatiseringer matcher dette filter","empty.none_running":"Ingen automatiseringer k\xF8rer aktivt lige nu","search.placeholder":"S\xF8g i automatiseringer...","search.toggle":"S\xF8g i automatiseringer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis filtre"}},Yr="mj_automations_filter_v2";function Ai(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Se(i,e="en",t={}){let n=(Ti[e]||Ti.en)[i]??Ti.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(s));return n}function je(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Fa(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function za(i,e){if(!i)return Se("time.never",e);let t=new Date(i),r=t.getTime();if(Number.isNaN(r))return Se("time.never",e);let n=String(t.getHours()).padStart(2,"0"),a=String(t.getMinutes()).padStart(2,"0"),s=`${n}:${a}`,c=Math.max(0,Math.floor((Date.now()-r)/1e3));if(c<60)return`${s} \xB7 ${Se("time.just_now",e)}`;let d=Math.floor(c/60);if(d<60)return`${s} \xB7 ${Se("time.minutes_ago",e,{count:d})}`;let o=Math.floor(d/60);if(o<24)return`${s} \xB7 ${Se("time.hours_ago",e,{count:o})}`;let l=String(t.getDate()).padStart(2,"0"),u=String(t.getMonth()+1).padStart(2,"0"),h=Math.floor(o/24);return`${l}.${u} ${s} \xB7 ${Se("time.days_ago",e,{count:h})}`}var Mi=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter=this._readStorage(Yr,"recent"),this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null,this._clockTimer=null}connectedCallback(){this._clockTimer===null&&(this._clockTimer=window.setInterval(()=>{this._hass&&this.isConnected&&this._renderResultsOnly()},3e4))}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clockTimer!==null&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Se(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0}}setConfig(e){this._config={show_filters:!0,excluded_entities:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectAutomations(){let e=this._hass;if(!e?.states)return[];let t=new Set(this._config.excluded_entities||[]),r=new Map;Object.values(e.areas||{}).forEach((s,c)=>{s?.area_id&&r.set(s.area_id,c)});let n=new Map;Object.values(e.floors||{}).forEach((s,c)=>{s?.floor_id&&n.set(s.floor_id,c)});let a=[];for(let[s,c]of Object.entries(e.states)){if(!s.startsWith("automation.")||t.has(s))continue;let d=e.entities?.[s];if(d&&(d.hidden===!0||d.hidden_by!=null||d.disabled_by!=null))continue;let o=d?.area_id||null,l=o?e.areas?.[o]:null,u=l?.name||"",h=l?.floor_id&&n.has(l.floor_id)?n.get(l.floor_id):999,p=o&&r.has(o)?r.get(o):999,g=c.attributes?.friendly_name||s,m=g;if(u&&g.toLowerCase().startsWith(u.toLowerCase())){let _=g.slice(u.length).replace(/^[\s\-–:]+/,"").trim();_&&(m=_.charAt(0).toUpperCase()+_.slice(1))}let f=c.state==="on",b=Math.max(0,Number(c.attributes?.current||0)),y=c.attributes?.last_triggered||null,v=y&&new Date(y).getTime()||0;a.push({entityId:s,name:g,shortName:m,areaId:o,areaName:u,floorRank:h,areaRank:p,icon:c.attributes?.icon||"mdi:robot-outline",isOn:f,runningCount:b,lastTriggeredRaw:y,lastTriggeredMs:v})}return a}_computeSignature(){let e=Ai(this._config,this._hass),r=this._collectAutomations().map(n=>`${n.entityId}:${n.isOn?1:0}:${n.runningCount}:${n.lastTriggeredMs}`).sort().join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${r}`}_buildResultsHtml(e,t){let r=this._searchQuery.trim().toLowerCase(),n=r?e.filter(d=>d.name.toLowerCase().includes(r)||d.areaName.toLowerCase().includes(r)):e,a=n.filter(d=>d.runningCount>0),s=(d,o)=>{let l=o?d.shortName:d.name,u=za(d.lastTriggeredRaw,t),h=[];!o&&d.areaName&&h.push(d.areaName),d.isOn||h.push(Se("state.off",t)),h.push(u);let p=d.runningCount>0?`<span class="running-badge">${je(d.runningCount>1?Se("status.running_multi",t,{count:d.runningCount}):Se("status.running",t))}</span>`:"";return`
        <div class="auto-row ${d.isOn?"is-on":"is-off"} ${d.runningCount>0?"is-running":""}" data-entity-id="${je(d.entityId)}">
          <span class="auto-icon">
            <ha-icon icon="${je(d.runningCount>0?"mdi:play-circle-outline":d.icon)}"></ha-icon>
          </span>
          <div class="auto-info">
            <div class="auto-title-line">
              <span class="auto-name">${je(l)}</span>
              ${p}
            </div>
            <span class="auto-meta">${je(h.join(" \xB7 "))}</span>
          </div>
          <button
            type="button"
            class="toggle-pill ${d.isOn?"on":"off"}"
            data-toggle-id="${je(d.entityId)}"
            aria-pressed="${d.isOn?"true":"false"}"
            aria-label="${je(d.name)}"
          >
            <span class="toggle-knob"></span>
          </button>
        </div>
      `};if(this._activeFilter==="by_area"){if(n.length===0)return`<div class="empty-state">${je(Se("empty.none",t))}</div>`;let d=[...n].sort((l,u)=>l.floorRank-u.floorRank||l.areaRank-u.areaRank||u.runningCount-l.runningCount||l.shortName.localeCompare(u.shortName)),o=new Map;for(let l of d){let u=l.areaId||"__house__";if(!o.has(u)){let h=l.areaId?this._hass?.areas?.[l.areaId]?.icon||"mdi:home-outline":"mdi:home-group";o.set(u,{title:l.areaName||Se("group.house_and_system",t),icon:h,items:[]})}o.get(u).items.push(l)}return Array.from(o.values()).map(l=>`
            <div class="area-group">
              <div class="group-heading">
                <ha-icon icon="${je(l.icon)}"></ha-icon>
                <span>${je(l.title)}</span>
              </div>
              <div class="auto-grid">
                ${l.items.map(u=>s(u,!0)).join("")}
              </div>
            </div>
          `).join("")}let c=n;if(this._activeFilter==="running"?c=a.sort((d,o)=>o.runningCount-d.runningCount||o.lastTriggeredMs-d.lastTriggeredMs):this._activeFilter==="disabled"?c=n.filter(d=>!d.isOn).sort((d,o)=>d.name.localeCompare(o.name)):c=[...n].sort((d,o)=>o.runningCount-d.runningCount||o.lastTriggeredMs-d.lastTriggeredMs||d.name.localeCompare(o.name)),c.length===0){let d=this._activeFilter==="running"?"empty.none_running":"empty.none";return`<div class="empty-state">${je(Se(d,t))}</div>`}return`<div class="auto-grid">${c.map(d=>s(d,!1)).join("")}</div>`}_bindResultEvents(e){this.shadowRoot&&(this.shadowRoot.querySelectorAll(".toggle-pill").forEach(t=>{t.addEventListener("click",r=>{if(r.stopPropagation(),!this._hass)return;let n=t.getAttribute("data-toggle-id"),a=this._hass.states?.[n];if(!n||!a)return;let s=a.state==="on",c=a.attributes?.friendly_name||n;Fa("light"),this._hass.callService("automation",s?"turn_off":"turn_on",{entity_id:n}),this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:Se(s?"toast.turned_off":"toast.turned_on",e,{name:c}),duration:3e3},bubbles:!0,composed:!0}))})}),this.shadowRoot.querySelectorAll(".auto-row").forEach(t=>{t.addEventListener("click",()=>{let r=t.getAttribute("data-entity-id");r&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:r},bubbles:!0,composed:!0}))})}))}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=Ai(this._config,this._hass),r=this._collectAutomations();e.innerHTML=this._buildResultsHtml(r,t),this._bindResultEvents(t)}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),r=!!(t&&this.shadowRoot.activeElement===t),n=t?.selectionStart??null,a=t?.selectionEnd??null,s=Ai(this._config,this._hass),c=this._collectAutomations(),d=c.reduce((f,b)=>f+b.runningCount,0),o=c.filter(f=>!f.isOn).length,l=this._buildResultsHtml(c,s),u=[{key:"recent",label:Se("filter.recent",s),count:c.length,tone:""},{key:"by_area",label:Se("filter.by_area",s),count:c.length,tone:""},{key:"running",label:Se("filter.running",s),count:d,tone:d>0?"running-active":""},{key:"disabled",label:Se("filter.disabled",s),count:o,tone:""}];this.shadowRoot.innerHTML=`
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
                  ${u.map(f=>`
                        <button type="button" class="filter-chip ${f.tone} ${this._activeFilter===f.key?"active":""}" data-filter="${f.key}">
                          <span>${je(f.label)}</span>
                          <span class="chip-count">${f.count}</span>
                        </button>
                      `).join("")}
                </div>
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                  id="toggle-search"
                  aria-label="${je(Se("search.toggle",s))}"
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
                        placeholder="${je(Se("search.placeholder",s))}"
                      />
                      <button type="button" class="search-clear" id="clear-search" aria-label="${je(Se("search.clear",s))}">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `:""}
            `:""}
        <div class="results-container">${l}</div>
      </div>
    `;let h=this.shadowRoot.querySelector(".filter-strip");if(h){e>0&&(h.scrollLeft=e);let f=()=>{let b=h.scrollLeft>4,y=h.scrollLeft+h.clientWidth<h.scrollWidth-4;h.classList.toggle("has-more-left",b),h.classList.toggle("has-more-right",y)};h.addEventListener("scroll",f,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(f).observe(h),window.requestAnimationFrame(()=>{e>0&&(h.scrollLeft=e),f()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-filter")||"recent";this._activeFilter=b,this._writeStorage(Yr,b),this._lastRenderSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-search");p&&p.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let g=this.shadowRoot.getElementById("search-input");if(g){if(r&&(g.focus(),n!==null&&a!==null))try{g.setSelectionRange(n,a)}catch{}g.addEventListener("input",()=>{this._searchQuery=g.value||"",this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}),g.addEventListener("keydown",f=>{f.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let m=this.shadowRoot.getElementById("clear-search");m&&m.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let f=this.shadowRoot.getElementById("search-input");f&&(f.value="",f.focus()),this._lastRenderSignature=this._computeSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents(s)}};customElements.get("mj-automations-card")||customElements.define("mj-automations-card",Mi);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-automations-card")||window.customCards.push({type:"mj-automations-card",name:"MJ Automations card",description:"Native filterable automations directory with area grouping, active running counter, and last-run times.",preview:!0});var Qr="mj_batteries_card_filter",Xr="mj_batteries_card_sort",Li={en:{"card.name":"MJ Batteries card","card.description":"Visual battery monitor with health filters, level bars, and lowest-first sorting.","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter bar","filter.all":"All","filter.low":"Low","filter.medium":"Medium","filter.healthy":"Healthy","sort.lowest":"Lowest first","sort.area":"By area","search.toggle":"Search batteries","search.placeholder":"Filter by device or area...","search.clear":"Clear search","state.low":"Low","state.ok":"OK","group.other_areas":"House & system","empty.no_batteries":"No matching batteries found."},da:{"card.name":"MJ Batterikort","card.description":"Visuel batterioversigt med statusfiltre, niveau-bj\xE6lker og laveste-f\xF8rst sortering.","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterlinje","filter.all":"Alle","filter.low":"Lavt","filter.medium":"Mellem","filter.healthy":"OK","sort.lowest":"Laveste f\xF8rst","sort.area":"Efter rum","search.toggle":"S\xF8g i batterier","search.placeholder":"Filtrer efter enhed eller rum...","search.clear":"Ryd s\xF8gning","state.low":"Lavt","state.ok":"OK","group.other_areas":"Hus & system","empty.no_batteries":"Ingen matchende batterier fundet."}};function qa(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function ot(i,e="en"){return(Li[e]||Li.en)[i]??Li.en[i]??i}function gt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Va(i,e){let t=String(i||"").trim();if(!t)return"";if(e){let n=e.trim().toLowerCase();if(t.toLowerCase().startsWith(n)&&t.length>n.length){let s=t.slice(n.length).replace(/^[\s\-–—·:]+/,"").trim();s&&(t=s.charAt(0).toUpperCase()+s.slice(1))}}return t.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||t}function Wa(i,e){return e?"mdi:battery-alert":i===null?"mdi:battery-check":i<=10?"mdi:battery-alert":i<=20?"mdi:battery-20":i<=30?"mdi:battery-30":i<=40?"mdi:battery-40":i<=50?"mdi:battery-50":i<=60?"mdi:battery-60":i<=70?"mdi:battery-70":i<=80?"mdi:battery-80":i<=90?"mdi:battery-90":"mdi:battery"}var Ii=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._activeFilter=this._readStorage(Qr,"all"),this._sortMode=this._readStorage(Xr,"lowest"),this._searchOpen=!1,this._searchQuery="",this._lastSignature="",this._shellMounted=!1,this._stripResizeObserver=null}connectedCallback(){this._hass&&this._render()}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._stripResizeObserver&&(this._stripResizeObserver.disconnect(),this._stripResizeObserver=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ot(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{low_battery_threshold:20,show_filters:!0}}setConfig(e){this._config={low_battery_threshold:20,show_filters:!0,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastSignature){this._render();return}this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&this._hass&&this._render()},350))}}_collectBatteries(){let e=this._hass;if(!e?.states)return[];let t=Number(this._config.low_battery_threshold??20),r=new Set(this._config.excluded_entities||[]),n=new Set(this._config.excluded_areas||[]),a=new Set(this._config.excluded_labels||[]),s=e.entities||{},c=e.devices||{},d=e.areas||{},o=e.floors||{},l=new Map(Object.values(o).sort((p,g)=>(p.level??999)-(g.level??999)||String(p.name||"").localeCompare(String(g.name||""))).map((p,g)=>[p.floor_id,g])),u=new Map(Object.values(d).sort((p,g)=>String(p.name||"").localeCompare(String(g.name||""))).map((p,g)=>[p.area_id,g])),h=[];for(let[p,g]of Object.entries(e.states)){let m=p.startsWith("sensor."),f=p.startsWith("binary_sensor.");if(!m&&!f||g?.attributes?.device_class!=="battery"||r.has(p)||!g||g.state==="unknown"||g.state==="unavailable")continue;let b=s[p];if(b&&(b.hidden===!0||b.hidden_by!=null||b.disabled_by!=null))continue;let y=[],v=b?.device_id||null,_=new Set;for(;v&&!_.has(v)&&y.length<6;){_.add(v);let N=c[v];if(!N)break;y.push(N),v=N.parent_device_id||null}let w=y[0]||null,k=y[y.length-1]||w;if(y.some(N=>N.disabled_by!=null))continue;let $=[...Array.isArray(b?.labels)?b.labels:[],...y.flatMap(N=>Array.isArray(N.labels)?N.labels:[])];if($.some(N=>a.has(N))||$.some(N=>String(N).toLowerCase().includes("vehicle")))continue;let A=y.find(N=>N.area_id)?.area_id||"",C=b?.area_id||A;if(C&&n.has(C))continue;let M=C?d[C]:null,L=M?.name||"",P=M?.floor_id&&l.has(M.floor_id)?l.get(M.floor_id):999,T=C&&u.has(C)?u.get(C):999,D=k?.name_by_user||k?.name||w?.name_by_user||w?.name||"",B=g.attributes?.friendly_name||p,K=Va(D||B,L),Q=null,E=!1,V="healthy",Y=100,H=100;if(m){let N=Number(g.state);if(Number.isNaN(N))continue;Q=Math.max(0,Math.min(100,Math.round(N))),Y=Q,H=Q,Q<=t?V="low":Q<=Math.max(t+20,40)?V="medium":V="healthy"}else E=g.state==="on",V=E?"low":"healthy",Y=E?0:101,H=E?10:100;h.push({entityId:p,name:K,friendlyName:B,areaId:C,areaName:L,floorRank:P,areaRank:T,numericLevel:Q,isBinaryLow:E,bucket:V,sortValue:Y,barPercent:H,icon:Wa(Q,E)})}return h}_renderBatteryCardHtml(e,t){let r=e.numericLevel!==null?`${e.numericLevel}%`:ot(e.isBinaryLow?"state.low":"state.ok",t);return`
      <button type="button" class="batt-card bucket-${e.bucket}" data-entity-id="${gt(e.entityId)}">
        <div class="batt-top">
          <span class="batt-icon">
            <ha-icon icon="${gt(e.icon)}"></ha-icon>
          </span>
          <div class="batt-meta">
            <span class="batt-name">${gt(e.name)}</span>
            ${e.areaName?`<span class="batt-area">${gt(e.areaName)}</span>`:""}
          </div>
          <span class="batt-pct">${gt(r)}</span>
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
    `;let t=this.shadowRoot.getElementById("batt-filter-strip");t&&(t.addEventListener("scroll",()=>this._syncStripOverflowFade(),{passive:!0}),typeof ResizeObserver=="function"&&(this._stripResizeObserver=new ResizeObserver(()=>this._syncStripOverflowFade()),this._stripResizeObserver.observe(t))),this.shadowRoot.querySelectorAll(".filter-chip").forEach(n=>{n.addEventListener("click",()=>{let a=n.getAttribute("data-filter")||"all";a!==this._activeFilter&&(this._activeFilter=a,this._writeStorage(Qr,a),this._lastSignature="",this._render())})}),this.shadowRoot.getElementById("batt-sort-btn")?.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"lowest":"area",this._writeStorage(Xr,this._sortMode),this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-search-toggle")?.addEventListener("click",()=>{this._searchOpen=!this._searchOpen;let n=this.shadowRoot.getElementById("batt-search-input");!this._searchOpen&&this._searchQuery&&(this._searchQuery="",n&&(n.value="")),this._lastSignature="",this._render(),this._searchOpen&&n&&n.focus()});let r=this.shadowRoot.getElementById("batt-search-input");r&&(r.addEventListener("input",()=>{this._searchQuery=r.value,this._lastSignature="",this._render()}),r.addEventListener("keydown",n=>{n.key==="Escape"&&(this._searchQuery="",r.value="",this._searchOpen=!1,this._lastSignature="",this._render())})),this.shadowRoot.getElementById("batt-search-clear")?.addEventListener("click",()=>{let n=this.shadowRoot.getElementById("batt-search-input");this._searchQuery?(this._searchQuery="",n&&(n.value="",n.focus())):this._searchOpen=!1,this._lastSignature="",this._render()}),this.shadowRoot.getElementById("batt-results")?.addEventListener("click",n=>{let s=n.target?.closest?.(".batt-card")?.getAttribute("data-entity-id");s&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:s},bubbles:!0,composed:!0}))})}_render(){if(!this.shadowRoot||!this._hass)return;this._ensureShell();let e=qa(this._config,this._hass),t=this._collectBatteries(),r=[e,this._config.show_filters!==!1?1:0,this._activeFilter,this._sortMode,this._searchOpen?1:0,this._searchQuery,t.map(h=>`${h.entityId}:${h.sortValue}:${h.bucket}`).join("|")].join("#");if(r===this._lastSignature)return;this._lastSignature=r;let n={all:t.length,low:t.filter(h=>h.bucket==="low").length,medium:t.filter(h=>h.bucket==="medium").length,healthy:t.filter(h=>h.bucket==="healthy").length},a=this._config.show_filters!==!1,s=this.shadowRoot.getElementById("batt-toolbar");if(s&&(s.hidden=!a),a){this.shadowRoot.querySelectorAll(".filter-chip").forEach(m=>{let f=m.getAttribute("data-filter")||"all";m.classList.toggle("active",this._activeFilter===f);let b=m.querySelector(".chip-label"),y=m.querySelector(".chip-count");b&&(b.textContent=ot(`filter.${f}`,e)),y&&(y.textContent=String(n[f]??0))});let h=this.shadowRoot.getElementById("batt-sort-icon"),p=this.shadowRoot.getElementById("batt-sort-label");h&&h.setAttribute("icon",this._sortMode==="area"?"mdi:floor-plan":"mdi:sort-ascending"),p&&(p.textContent=ot(this._sortMode==="area"?"sort.area":"sort.lowest",e));let g=this.shadowRoot.getElementById("batt-search-toggle");g&&(g.classList.toggle("active",!!(this._searchOpen||this._searchQuery)),g.setAttribute("aria-label",ot("search.toggle",e)))}let c=this.shadowRoot.getElementById("batt-search-bar");if(c){c.hidden=!(a&&this._searchOpen);let h=this.shadowRoot.getElementById("batt-search-input");h&&(h.setAttribute("placeholder",ot("search.placeholder",e)),h.value!==this._searchQuery&&(h.value=this._searchQuery));let p=this.shadowRoot.getElementById("batt-search-clear");p&&p.setAttribute("aria-label",ot("search.clear",e))}let d=this._searchQuery.trim().toLowerCase(),o=t.filter(h=>this._activeFilter!=="all"&&h.bucket!==this._activeFilter?!1:d?h.name.toLowerCase().includes(d)||h.areaName.toLowerCase().includes(d)||h.friendlyName.toLowerCase().includes(d):!0),l="";if(o.length===0)l=`<div class="empty-state">${gt(ot("empty.no_batteries",e))}</div>`;else if(this._sortMode==="area"){let h=new Map,p=[...o].sort((g,m)=>g.floorRank-m.floorRank||g.areaRank-m.areaRank||g.sortValue-m.sortValue||g.name.localeCompare(m.name));for(let g of p){let m=g.areaId||"__other__";if(!h.has(m)){let f=g.areaId?this._hass?.areas?.[g.areaId]?.icon||"mdi:home-outline":"mdi:home-group";h.set(m,{title:g.areaName||ot("group.other_areas",e),icon:f,items:[]})}h.get(m).items.push(g)}l=Array.from(h.values()).map(g=>`
            <div class="area-group">
              <div class="group-heading">
                <ha-icon icon="${gt(g.icon)}"></ha-icon>
                <span>${gt(g.title)}</span>
              </div>
              <div class="batt-grid">
                ${g.items.map(m=>this._renderBatteryCardHtml(m,e)).join("")}
              </div>
            </div>
          `).join("")}else l=`
        <div class="batt-grid">
          ${[...o].sort((p,g)=>p.sortValue-g.sortValue||p.name.localeCompare(g.name)).map(p=>this._renderBatteryCardHtml(p,e)).join("")}
        </div>
      `;let u=this.shadowRoot.getElementById("batt-results");u&&(u.innerHTML=l),window.requestAnimationFrame(()=>this._syncStripOverflowFade())}getCardSize(){return 6}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-batteries-card")||customElements.define("mj-batteries-card",Ii);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-batteries-card")||window.customCards.push({type:"mj-batteries-card",name:"MJ Batteries card",description:"Visual battery monitor with health filters, level bars, and lowest-first sorting.",preview:!1});var Ni={en:{"card.name":"MJ Cover card","card.description":"Native tile-style cover card with stateless (RTS) and My position support.","action.open":"Open","action.my":"My","action.stop":"Stop","action.close":"Close","state.open":"Open","state.closed":"Closed","state.opening":"Opening","state.closing":"Closing","editor.entity":"Cover entity","editor.name":"Name (optional)","editor.my_position_entity":"Favorite position button (optional)"},da:{"card.name":"MJ Gardinkort","card.description":"Gardinkort i native tile-stil med underst\xF8ttelse for RTS og favoritposition.","action.open":"Op","action.my":"My","action.stop":"Stop","action.close":"Ned","state.open":"\xC5ben","state.closed":"Lukket","state.opening":"\xC5bner","state.closing":"Lukker","editor.entity":"Gardin-entitet","editor.name":"Navn (valgfrit)","editor.my_position_entity":"Favoritposition-knap (valgfrit)"}};function Ua(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ct(i,e="en"){return(Ni[e]||Ni.en)[i]??Ni.en[i]??i}function Rt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ga(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}var Ri=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature=""}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"cover"}}},{name:"name",selector:{text:{}}},{name:"my_position_entity",selector:{entity:{domain:"button"}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ct(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(n=>n.startsWith("cover."))||"",name:"",my_position_entity:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-cover-card");this._config={name:"",my_position_entity:"",...e},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 2}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,r=Ua(t,e),n=e?.states?.[t.entity]||null,a=n?.attributes||{},s=a.assumed_state===!0,d=!!(Number(a.supported_features||0)&8),o=!!(t.my_position_entity&&e?.states?.[t.my_position_entity]&&e?.entities?.[t.my_position_entity]?.hidden_by==null&&e?.entities?.[t.my_position_entity]?.disabled_by==null),l=t.name||a.friendly_name||t.entity,u=a.icon||(!s&&n?.state==="open"?"mdi:blinds-open":"mdi:blinds"),h="";if(!s&&n){let g=`state.${n.state}`,m=Ct(g,r),f=a.current_position;f!=null&&!Number.isNaN(Number(f))?h=`${m} \xB7 ${Math.round(Number(f))}%`:h=m}let p=!s&&n?.state==="open";return{language:r,displayName:l,icon:u,subtitle:h,isAssumedState:s,isVisuallyOpen:p,supportsStop:d,hasMyButton:o}}_computeSignature(){let e=this._collectSnapshot();return`${e.language}|${e.displayName}|${e.subtitle}|${e.isAssumedState}|${e.isVisuallyOpen}|${e.supportsStop}|${e.hasMyButton}`}_render(){if(!this.shadowRoot)return;let e=this._collectSnapshot(),t=[{action:"open",icon:"mdi:arrow-up",label:Ct("action.open",e.language)}];e.hasMyButton&&t.push({action:"my",icon:"mdi:star-outline",label:Ct("action.my",e.language)}),e.supportsStop&&t.push({action:"stop",icon:"mdi:stop",label:Ct("action.stop",e.language)}),t.push({action:"close",icon:"mdi:arrow-down",label:Ct("action.close",e.language)});let r=e.isVisuallyOpen?"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)":"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",n=e.isVisuallyOpen?"var(--info-color, #03a9f4)":"var(--primary-text-color)";this.shadowRoot.innerHTML=`
      <style>
        :host {
          display: block;
        }
        ha-card {
          padding: 10px 12px 12px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .top-row {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          min-width: 0;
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
          gap: 8px;
        }
        .ctrl-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          border-radius: 10px;
          height: 38px;
          padding: 0 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .ctrl-btn ha-icon {
          --mdc-icon-size: 18px;
        }
        .ctrl-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
        }
        .ctrl-btn:active {
          transform: scale(0.95);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.2);
        }
      </style>
      <ha-card>
        <div class="top-row" id="cover-header">
          <span class="icon-badge" style="background: ${r}; color: ${n};">
            <ha-icon icon="${Rt(e.icon)}"></ha-icon>
          </span>
          <div class="text-col">
            <span class="cover-name">${Rt(e.displayName)}</span>
            ${e.subtitle?`<span class="cover-state">${Rt(e.subtitle)}</span>`:""}
          </div>
        </div>
        <div class="controls-bar" style="grid-template-columns: repeat(${t.length}, minmax(0, 1fr));">
          ${t.map(s=>`
                <button type="button" class="ctrl-btn" data-cover-action="${s.action}" aria-label="${Rt(s.label)}">
                  <ha-icon icon="${s.icon}"></ha-icon>
                  <span>${Rt(s.label)}</span>
                </button>
              `).join("")}
        </div>
      </ha-card>
    `;let a=this.shadowRoot.getElementById("cover-header");a&&a.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}),this.shadowRoot.querySelectorAll(".ctrl-btn").forEach(s=>{s.addEventListener("click",c=>{if(c.stopPropagation(),!this._hass)return;let d=s.getAttribute("data-cover-action");Ga("light"),d==="open"?this._hass.callService("cover","open_cover",{entity_id:this._config.entity}):d==="close"?this._hass.callService("cover","close_cover",{entity_id:this._config.entity}):d==="stop"?this._hass.callService("cover","stop_cover",{entity_id:this._config.entity}):d==="my"&&this._config.my_position_entity&&this._hass.callService("button","press",{entity_id:this._config.my_position_entity})})})}};customElements.get("mj-cover-card")||customElements.define("mj-cover-card",Ri);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-cover-card")||window.customCards.push({type:"mj-cover-card",name:"MJ Cover card",description:"Native tile-style cover card with stateless (RTS) and optional My position button support.",preview:!0});var Pi={en:{"card.default_title":"Devices","card.description":"Human-friendly native-look device list with battery, update, and health indicators.","filter.all":"All","filter.battery":"Battery","filter.attention":"Attention","status.update_available":"Update","status.offline":"Offline","status.unavailable":"Unavailable","status.low_battery":"Low battery","empty.no_devices":"No devices found","empty.no_matches":"No devices match this filter","section.unassigned":"Other devices","search.placeholder":"Search devices...","search.toggle":"Search devices","search.clear":"Clear search","editor.title":"Title","editor.area_id":"Area (optional)","editor.low_battery_threshold":"Low battery threshold (%)","editor.show_filters":"Show filter pills","editor.show_manufacturer":"Show model subtitle","editor.show_unassigned":"Show unassigned devices","editor.compact":"Compact rows"},da:{"card.default_title":"Enheder","card.description":"Overskuelig enhedsliste i native stil med batteri-, opdaterings- og statusindikatorer.","filter.all":"Alle","filter.battery":"Batteri","filter.attention":"Opm\xE6rksomhed","status.update_available":"Opdatering","status.offline":"Offline","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","empty.no_devices":"Ingen enheder fundet","empty.no_matches":"Ingen enheder matcher filteret","section.unassigned":"\xD8vrige enheder","search.placeholder":"S\xF8g i enheder...","search.toggle":"S\xF8g i enheder","search.clear":"Ryd s\xF8gning","editor.title":"Titel","editor.area_id":"Omr\xE5de (valgfrit)","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.show_filters":"Vis filterknapper","editor.show_manufacturer":"Vis model som undertitel","editor.show_unassigned":"Vis enheder uden omr\xE5de","editor.compact":"Kompakte r\xE6kker"}},Ka=[["light","mdi:lightbulb-outline"],["climate","mdi:thermostat"],["cover","mdi:blinds-horizontal"],["fan","mdi:air-purifier"],["media_player","mdi:speaker"],["camera","mdi:cctv"],["lock","mdi:lock-outline"],["siren","mdi:bullhorn-outline"],["switch","mdi:toggle-switch-outline"],["binary_sensor","mdi:motion-sensor"],["sensor","mdi:gauge"],["button","mdi:gesture-tap-button"],["update","mdi:package-up"]];function Oi(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Fe(i,e="en"){return(Pi[e]||Pi.en)[i]??Pi.en[i]??i}function Ee(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ya(i,e){if(e)return"mdi:battery-alert";if(i===null||Number.isNaN(i))return"mdi:battery";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return t===100?"mdi:battery":`mdi:battery-${t}`}function Qa(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Xa(i){Qa("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",i);let e=new Event("location-changed",{bubbles:!0,composed:!0});window.dispatchEvent(e)}var Di=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._activeFilter="all",this._searchOpen=!1,this._searchQuery="",this._lastRenderSignature="",this._hassThrottleTimer=null}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null)}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"area_id",selector:{area:{}}},{type:"grid",name:"",schema:[{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:5,unit_of_measurement:"%"}}},{name:"show_filters",selector:{boolean:{}}},{name:"show_manufacturer",selector:{boolean:{}}},{name:"show_unassigned",selector:{boolean:{}}}]}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Fe(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"",low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1}}setConfig(e){this._config={title:"",area_id:null,low_battery_threshold:20,show_filters:!0,show_manufacturer:!0,show_unassigned:!1,excluded_devices:[],excluded_areas:[],excluded_labels:[],compact:!1,...e||{}},this._activeFilter=this._loadSavedFilter(),this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(!this._lastRenderSignature){this._lastRenderSignature=this._computeRenderSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeRenderSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())},250))}}getCardSize(){return 4}getGridOptions(){return{columns:12,min_columns:6}}_storageKey(){return`mj_devices_card:${this._config?.area_id||"all_areas"}:filter`}_loadSavedFilter(){try{let e=window.localStorage?.getItem(this._storageKey());if(e==="all"||e==="battery"||e==="attention")return e}catch{}return"all"}_saveFilter(e){try{window.localStorage?.setItem(this._storageKey(),e)}catch{}}_collectDeviceRecords(){let e=this._hass;if(!e?.devices)return[];let t=new Set(this._config.excluded_devices||[]),r=new Set(this._config.excluded_areas||[]),n=new Set(this._config.excluded_labels||[]),a=this._config.area_id||null,s=Number(this._config.low_battery_threshold??20),c=e.devices||{},d=p=>{let g=[],m=new Set,f=p||null,b=0;for(;f&&!m.has(f)&&b<6;){m.add(f);let y=c[f];if(!y)break;g.push(y),f=y.parent_device_id||null,b+=1}return g},o=p=>{for(let g of d(p))if(g.area_id)return g.area_id;return null},l=p=>{let g=c[p];if(!g?.parent_device_id)return p;let m=o(g.parent_device_id);return!g.area_id||g.area_id===m?l(g.parent_device_id):p},u=new Map;for(let[p,g]of Object.entries(e.entities||{})){let m=g?.device_id;if(!m||g.hidden===!0||g.hidden_by!=null||g.disabled_by!=null||!e.states?.[p])continue;let f=l(m);u.has(f)||u.set(f,[]),u.get(f).push({entityId:p,entityEntry:g,stateObj:e.states[p]})}let h=[];for(let p of Object.values(c)){if(!p)continue;if(p.parent_device_id){let T=o(p.parent_device_id);if(!p.area_id||p.area_id===T)continue}let g=d(p.id);if(g.some(T=>T.disabled_by!=null||t.has(T.id))||n.size>0&&g.flatMap(D=>Array.isArray(D.labels)?D.labels:[]).some(D=>n.has(D)))continue;let m=o(p.id);if(a){if(m!==a)continue}else if(m&&r.has(m)||!m&&!this._config.show_unassigned)continue;let f=u.get(p.id)||[];if(f.length===0)continue;let b=null,y=null,v=!1,_=!1,w=!1,k=!1,$=!1,A=new Set;for(let{entityId:T,stateObj:D}of f){let B=T.split(".")[0];A.add(B);let K=D?.state,Q=D?.attributes?.device_class,E=T.toLowerCase();if(K==="unavailable"&&($=!0),B==="sensor"&&Q==="battery"){_=!0;let V=Number(K);Number.isNaN(V)||(b=Math.round(V),y=`${b}%`,V<=s&&(v=!0))}else B==="binary_sensor"&&Q==="battery"&&(_=!0,K==="on"&&(v=!0));B==="update"&&K==="on"&&(w=!0),(B==="binary_sensor"&&(Q==="connectivity"||E.endsWith("_online"))&&K==="off"||B==="sensor"&&E.endsWith("_node_status")&&(K==="dead"||K==="unavailable"))&&(k=!0)}let C="mdi:devices";for(let[T,D]of Ka)if(A.has(T)){C=D;break}let M=p.name_by_user||p.name||p.id,L=[];if(this._config.show_manufacturer){let T=p.model||p.manufacturer||"";T&&T.toLowerCase()!==M.toLowerCase()&&L.push(T)}let P=v||w||k||$;h.push({id:p.id,name:M,subtitle:L.join(" \xB7 "),areaId:m,areaName:m&&e.areas?.[m]?.name||"",icon:C,hasBattery:_,batteryPercentage:b,batteryText:y,isLowBattery:v,hasPendingUpdate:w,isOffline:k,hasUnavailable:$,needsAttention:P})}return h.sort((p,g)=>p.needsAttention!==g.needsAttention?p.needsAttention?-1:1:p.name.localeCompare(g.name))}_computeRenderSignature(){let e=Oi(this._config,this._hass),r=this._collectDeviceRecords().map(n=>`${n.id}:${n.batteryText||""}:${n.isLowBattery?1:0}:${n.hasPendingUpdate?1:0}:${n.isOffline?1:0}:${n.hasUnavailable?1:0}`).join("|");return`${e}#${this._activeFilter}#${this._searchOpen?1:0}#${this._searchQuery}#${r}`}_groupRecordsByArea(e,t){if(this._config.area_id)return[{groupTitle:null,areaId:this._config.area_id,items:e}];let r=Object.values(this._hass?.areas||{}),n=Object.values(this._hass?.floors||{}),a=[],s=new Set;for(let l of n)for(let u of r)u.floor_id===l.floor_id&&!s.has(u.area_id)&&(a.push(u.area_id),s.add(u.area_id));for(let l of r)s.has(l.area_id)||(a.push(l.area_id),s.add(l.area_id));let c=new Map,d=[];for(let l of e)l.areaId&&this._hass?.areas?.[l.areaId]?(c.has(l.areaId)||c.set(l.areaId,[]),c.get(l.areaId).push(l)):d.push(l);let o=[];for(let l of a){let u=c.get(l);if(u&&u.length>0){let h=this._hass.areas[l];o.push({groupTitle:h.name,groupIcon:h.icon||"mdi:home-outline",areaId:l,items:u})}}return d.length>0&&o.push({groupTitle:Fe("section.unassigned",t),groupIcon:"mdi:home-group",areaId:null,items:d}),o}_renderDeviceRow(e,t){let r=[];if(e.isOffline||e.hasUnavailable){let c=e.isOffline?Fe("status.offline",t):Fe("status.unavailable",t);r.push(`<span class="pill pill-warning"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${Ee(c)}</span>`)}if(e.hasPendingUpdate&&r.push(`<span class="pill pill-info"><ha-icon icon="mdi:update"></ha-icon>${Ee(Fe("status.update_available",t))}</span>`),e.hasBattery){let c=Ya(e.batteryPercentage,e.isLowBattery),d=e.batteryText||Fe("status.low_battery",t),o=e.isLowBattery?"pill pill-danger":"pill pill-neutral";r.push(`<span class="${o}"><ha-icon icon="${c}"></ha-icon>${Ee(d)}</span>`)}let n=e.needsAttention?"device-row attention":"device-row",a=e.needsAttention?"device-icon attention":"device-icon",s=e.subtitle?`<div class="device-subtitle">${Ee(e.subtitle)}</div>`:"";return`
      <button
        type="button"
        class="${n}"
        data-device-id="${Ee(e.id)}"
        aria-label="${Ee(e.name)}"
      >
        <div class="${a}">
          <ha-icon icon="${Ee(e.icon)}"></ha-icon>
        </div>
        <div class="device-meta">
          <div class="device-name">${Ee(e.name)}</div>
          ${s}
        </div>
        <div class="device-badges">
          ${r.join("")}
          <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </div>
      </button>
    `}_buildResultsHtml(e,t){let r=this._searchQuery.trim().toLowerCase(),n=e.filter(s=>this._activeFilter==="battery"&&!s.hasBattery||this._activeFilter==="attention"&&!s.needsAttention?!1:r?s.name.toLowerCase().includes(r)||(s.subtitle||"").toLowerCase().includes(r)||(s.areaName||"").toLowerCase().includes(r):!0);return e.length===0?`<div class="empty-state">${Ee(Fe("empty.no_devices",t))}</div>`:n.length===0?`<div class="empty-state">${Ee(Fe("empty.no_matches",t))}</div>`:this._groupRecordsByArea(n,t).map(s=>{let c=s.groupTitle?`<div class="group-header"><ha-icon icon="${Ee(s.groupIcon||"mdi:home-outline")}"></ha-icon><span>${Ee(s.groupTitle)}</span></div>`:"",d=s.items.map(o=>this._renderDeviceRow(o,t)).join("");return`<div class="device-group">${c}<div class="device-list">${d}</div></div>`}).join("")}_bindResultEvents(){this.shadowRoot&&this.shadowRoot.querySelectorAll(".device-row").forEach(e=>{e.addEventListener("click",()=>{let t=e.getAttribute("data-device-id");t&&Xa(`/config/devices/device/${t}`)})})}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=Oi(this._config,this._hass),r=this._collectDeviceRecords();e.innerHTML=this._buildResultsHtml(r,t),this._bindResultEvents()}_render(){if(!this.shadowRoot)return;let e=this.shadowRoot.querySelector(".filter-bar")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),r=!!(t&&this.shadowRoot.activeElement===t),n=t?.selectionStart??null,a=t?.selectionEnd??null,s=Oi(this._config,this._hass),c=this._collectDeviceRecords(),d=c.filter(y=>y.hasBattery).length,o=c.filter(y=>y.needsAttention).length,l=this._config.show_filters!==!1&&c.length>3,u=this._config.title||"",h=this._buildResultsHtml(c,s),p=l?`
        <div class="toolbar-row">
          <div class="filter-bar" role="tablist">
            <button type="button" class="filter-chip ${this._activeFilter==="all"?"active":""}" data-filter="all">
              ${Ee(Fe("filter.all",s))} <span class="chip-count">${c.length}</span>
            </button>
            ${d>0?`<button type="button" class="filter-chip ${this._activeFilter==="battery"?"active":""}" data-filter="battery">
                    ${Ee(Fe("filter.battery",s))} <span class="chip-count">${d}</span>
                  </button>`:""}
            ${o>0?`<button type="button" class="filter-chip ${this._activeFilter==="attention"?"active":""}" data-filter="attention">
                    ${Ee(Fe("filter.attention",s))} <span class="chip-count chip-alert">${o}</span>
                  </button>`:""}
          </div>
          <button
            type="button"
            class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
            id="toggle-search"
            aria-label="${Ee(Fe("search.toggle",s))}"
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
                  value="${Ee(this._searchQuery)}"
                  placeholder="${Ee(Fe("search.placeholder",s))}"
                />
                <button type="button" class="search-clear" id="clear-search" aria-label="${Ee(Fe("search.clear",s))}">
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
        ${u?`<div class="card-title">${Ee(u)}</div>`:""}
        ${p}
        <div class="results-container">${h}</div>
      </div>
    `;let g=this.shadowRoot.querySelector(".filter-bar");if(g){e>0&&(g.scrollLeft=e);let y=()=>{let v=g.scrollLeft>4,_=g.scrollLeft+g.clientWidth<g.scrollWidth-4;g.classList.toggle("has-more-left",v),g.classList.toggle("has-more-right",_)};g.addEventListener("scroll",y,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(y).observe(g),window.requestAnimationFrame(()=>{e>0&&(g.scrollLeft=e),y()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(y=>{y.addEventListener("click",()=>{let v=y.getAttribute("data-filter")||"all";this._activeFilter=v,this._saveFilter(v),this._lastRenderSignature=this._computeRenderSignature(),this._render()})});let m=this.shadowRoot.getElementById("toggle-search");m&&m.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastRenderSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let f=this.shadowRoot.getElementById("search-input");if(f){if(r&&(f.focus(),n!==null&&a!==null))try{f.setSelectionRange(n,a)}catch{}f.addEventListener("input",()=>{this._searchQuery=f.value||"",this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}),f.addEventListener("keydown",y=>{y.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastRenderSignature="",this._render())})}let b=this.shadowRoot.getElementById("clear-search");b&&b.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let y=this.shadowRoot.getElementById("search-input");y&&(y.value="",y.focus()),this._lastRenderSignature=this._computeRenderSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastRenderSignature="",this._render()}),this._bindResultEvents()}};customElements.get("mj-devices-card")||customElements.define("mj-devices-card",Di);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-devices-card")||window.customCards.push({type:"mj-devices-card",name:"MJ Devices card",description:"Human-friendly native-look device list with battery, update, and health indicators, GUI editor, and localStorage filter persistence.",preview:!0});var ji={da:{"card.default_title":"Elpriser","status.unavailable":"Ingen elprisdata tilg\xE6ngelig","status.now":"Nu","status.today":"I dag","status.tomorrow":"I morgen","status.both_days":"48 timer","status.tomorrow_pending":"Morgendagens priser frigives ca. kl. 13:00","view.chart":"Graf","view.timeline":"Tidslinje","tier.low":"Billig","tier.medium":"Normal","tier.high":"Dyr","tier.extreme":"Ekstremt dyr","kpi.lowest":"Laveste","kpi.highest":"H\xF8jeste","kpi.remaining_lowest":"Billigst tilbage","kpi.average":"Gennemsnit","planner.label":"Bedste tidspunkt","planner.badge":"Bedste","planner.average_prefix":"snit","planner.no_window":"Ikke nok kommende timer","inspect.lowest_tag":"Dagens laveste","inspect.highest_tag":"Dagens h\xF8jeste","inspect.best_window_tag":"Bedste vindue","inspect.period_tag":"Valgt periode","inspect.reset_now":"Tilbage til nu","legend.cheap":"Billig","legend.medium":"Normal","legend.expensive":"Dyr","legend.extreme":"Ekstrem spids","blocks.upcoming_title":"Prisperioder","unit.hour_short":"t","unit.currency_per_kwh":"kr./kWh"},en:{"card.default_title":"Energy prices","status.unavailable":"No electricity price data available","status.now":"Now","status.today":"Today","status.tomorrow":"Tomorrow","status.both_days":"48 hours","status.tomorrow_pending":"Tomorrow's prices are usually published around 13:00","view.chart":"Chart","view.timeline":"Timeline","tier.low":"Cheap","tier.medium":"Normal","tier.high":"Expensive","tier.extreme":"Extreme peak","kpi.lowest":"Lowest","kpi.highest":"Highest","kpi.remaining_lowest":"Lowest remaining","kpi.average":"Average","planner.label":"Best time window","planner.badge":"Best","planner.average_prefix":"avg","planner.no_window":"Not enough upcoming hours","inspect.lowest_tag":"Daily lowest","inspect.highest_tag":"Daily highest","inspect.best_window_tag":"Best window","inspect.period_tag":"Selected period","inspect.reset_now":"Back to now","legend.cheap":"Cheap","legend.medium":"Normal","legend.expensive":"Expensive","legend.extreme":"Extreme peak","blocks.upcoming_title":"Price periods","unit.hour_short":"h","unit.currency_per_kwh":"DKK/kWh"}},Ja={entity:"Energy price sensor",title:"Card title (optional)",default_view:"Default view",default_range:"Default time range",default_window_hours:"Default best window duration (hours)",currency_suffix:"Currency unit override (optional)",display_language:"Display language",low_ratio:"Relative low price threshold ratio",high_ratio:"Relative high price threshold ratio",absolute_low_entity:"Absolute low price helper entity (always cheap)",absolute_low_price:"Absolute low price static fallback",absolute_medium_entity:"Absolute medium price helper entity (at least medium)",absolute_medium_price:"Absolute medium price static fallback",absolute_high_entity:"Absolute high price helper entity (always expensive)",absolute_high_price:"Absolute high price static fallback",show_threshold_lines:"Show horizontal threshold lines on chart",show_extreme_labels:"Show min and max price labels on chart",show_kpis:"Show lowest and highest summary tiles",show_planner:"Show best time window planner",show_periods:"Show price period chips",show_legend:"Show color legend"};function Za(i,e){let r=(i?.display_language&&i.display_language!=="auto"?i.display_language:i?.language)||e?.language||e?.locale?.language||"en";return String(r).split("-")[0].toLowerCase()}function es(i,e){return e?.locale?.language?e.locale.language:i==="da"?"da-DK":"en-GB"}function ae(i,e){return(ji[e]||ji.en)[i]||ji.en[i]||i}function ve(i,e,t){if(typeof i!="number"||Number.isNaN(i))return"--";let r=es(e,t);return i.toLocaleString(r,{minimumFractionDigits:2,maximumFractionDigits:2})}function Qe(i){return String(i).padStart(2,"0")}function Tt(i,e){let t=new Date(i.getTime()+e*60*1e3);return`${Qe(i.getHours())}:${Qe(i.getMinutes())} - ${Qe(t.getHours())}:${Qe(t.getMinutes())}`}function ts(i,e){return`${Qe(i.getHours())}:${Qe(i.getMinutes())} - ${Qe(e.getHours())}:${Qe(e.getMinutes())}`}function ft(i){return`${Qe(i.getHours())}:${Qe(i.getMinutes())}`}function Pt(i,e){return i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate()}function At(i,e,t){return Pt(i,e)?ae("status.today",t):ae("status.tomorrow",t)}var Bi=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._viewMode="chart",this._rangeMode="both",this._windowHours=2,this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._hasLoadedPreferences=!1,this._lastStateSignature=null,this._renderContext=null,this._chartGeometry=null,this._refreshTimerId=null}connectedCallback(){this._startMinuteRefreshTimer()}disconnectedCallback(){this._stopMinuteRefreshTimer()}_startMinuteRefreshTimer(){this._stopMinuteRefreshTimer(),this._refreshTimerId=window.setInterval(()=>{if(!this._hass)return;let e=this._computeStateSignature();e!==this._lastStateSignature&&(this._lastStateSignature=e,this._render())},6e4)}_stopMinuteRefreshTimer(){this._refreshTimerId!==null&&(window.clearInterval(this._refreshTimerId),this._refreshTimerId=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:[{domain:"sensor"}]}}},{name:"title",selector:{text:{}}},{type:"expandable",title:"Defaults",icon:"mdi:tune",flatten:!0,schema:[{name:"default_view",selector:{select:{mode:"dropdown",options:[{label:"Chart",value:"chart"},{label:"Timeline",value:"timeline"}]}}},{name:"default_range",selector:{select:{mode:"dropdown",options:[{label:"Today",value:"today"},{label:"Tomorrow",value:"tomorrow"},{label:"48 hours",value:"both"}]}}},{name:"default_window_hours",selector:{number:{min:1,max:4,step:1,mode:"slider",unit_of_measurement:"h"}}},{name:"currency_suffix",selector:{text:{}}},{name:"display_language",selector:{select:{mode:"dropdown",options:[{label:"Automatic (Home Assistant language)",value:"auto"},{label:"Danish",value:"da"},{label:"English",value:"en"}]}}}]},{type:"expandable",title:"Price thresholds",icon:"mdi:cash-multiple",flatten:!0,schema:[{name:"low_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"high_ratio",selector:{number:{min:.05,max:.95,step:.01,mode:"slider"}}},{name:"absolute_low_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_low_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_medium_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_medium_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}},{name:"absolute_high_entity",selector:{entity:{filter:[{domain:"input_number"},{domain:"number"},{domain:"sensor"}]}}},{name:"absolute_high_price",selector:{number:{min:-5,max:25,step:.05,mode:"box"}}}]},{type:"expandable",title:"Display options",icon:"mdi:eye-outline",flatten:!0,schema:[{name:"show_threshold_lines",selector:{boolean:{}}},{name:"show_extreme_labels",selector:{boolean:{}}},{name:"show_kpis",selector:{boolean:{}}},{name:"show_planner",selector:{boolean:{}}},{name:"show_periods",selector:{boolean:{}}},{name:"show_legend",selector:{boolean:{}}}]}],computeLabel:e=>Ja[e.name]||e.name}}static getStubConfig(e,t=[]){let r=e?.states||{},a={entity:t.find(s=>{if(!s.startsWith("sensor."))return!1;let c=r[s]?.attributes||{};return Array.isArray(c.raw_today)||Array.isArray(c.today)||Array.isArray(c.prices)})||t.find(s=>/^sensor\.(energi_data_service|nordpool|tibber|epex|stromligning)/.test(s))||"sensor.energi_data_service",default_view:"chart",default_range:"both",default_window_hours:2,show_threshold_lines:!0,show_extreme_labels:!0,show_kpis:!0,show_planner:!0,show_periods:!0,show_legend:!0};return r["input_number.energy_price_threshold_low"]&&(a.absolute_low_entity="input_number.energy_price_threshold_low"),r["input_number.energy_price_threshold_medium"]&&(a.absolute_medium_entity="input_number.energy_price_threshold_medium"),r["input_number.energy_price_threshold_high"]&&(a.absolute_high_entity="input_number.energy_price_threshold_high"),a}setConfig(e){if(!e||!e.entity)throw new Error("Please specify an energy price sensor entity.");let t=this._config||{},r=t.entity!==e.entity,n={entity:e.entity,title:e.title||"",display_language:e.display_language||"auto",default_view:e.default_view==="timeline"?"timeline":"chart",default_range:["today","tomorrow","both"].includes(e.default_range)?e.default_range:"both",default_window_hours:[1,2,3,4].includes(Number(e.default_window_hours))?Number(e.default_window_hours):2,low_ratio:typeof e.low_ratio=="number"?e.low_ratio:.25,high_ratio:typeof e.high_ratio=="number"?e.high_ratio:.66,absolute_low_entity:e.absolute_low_entity||"",absolute_medium_entity:e.absolute_medium_entity||"",absolute_high_entity:e.absolute_high_entity||"",absolute_low_price:typeof e.absolute_low_price=="number"?e.absolute_low_price:null,absolute_medium_price:typeof e.absolute_medium_price=="number"?e.absolute_medium_price:null,absolute_high_price:typeof e.absolute_high_price=="number"?e.absolute_high_price:null,currency_suffix:e.currency_suffix||"",show_threshold_lines:e.show_threshold_lines!==!1,show_extreme_labels:e.show_extreme_labels!==!1,show_kpis:e.show_kpis!==!1,show_planner:e.show_planner!==!1,show_periods:e.show_periods!==!1,show_legend:e.show_legend!==!1};this._config=n,!this._hasLoadedPreferences||r?(this._viewMode=n.default_view,this._rangeMode=n.default_range,this._windowHours=n.default_window_hours,this._loadPreferences(),this._hasLoadedPreferences=!0):(t.default_view!==n.default_view&&(this._viewMode=n.default_view),t.default_range!==n.default_range&&(this._rangeMode=n.default_range),t.default_window_hours!==n.default_window_hours&&(this._windowHours=n.default_window_hours)),this._lastStateSignature=null,this._hass&&this._render()}_storageKey(){return`mj_energy_price_card_prefs:${this._config?.entity||"default"}`}_loadPreferences(){try{let e=window.localStorage?.getItem(this._storageKey());if(!e)return;let t=JSON.parse(e);t&&typeof t=="object"&&((t.viewMode==="chart"||t.viewMode==="timeline")&&(this._viewMode=t.viewMode),["today","tomorrow","both"].includes(t.rangeMode)&&(this._rangeMode=t.rangeMode),[1,2,3,4].includes(Number(t.windowHours))&&(this._windowHours=Number(t.windowHours)))}catch{}}_savePreferences(){try{window.localStorage?.setItem(this._storageKey(),JSON.stringify({viewMode:this._viewMode,rangeMode:this._rangeMode,windowHours:this._windowHours}))}catch{}}set hass(e){this._hass=e;let t=this._computeStateSignature();t!==this._lastStateSignature&&(this._lastStateSignature=t,this._render())}getCardSize(){return 7}getGridOptions(){return{columns:12,min_columns:6}}_computeStateSignature(){if(!this._hass||!this._config.entity)return"";let e=this._hass.states[this._config.entity],t=this._config.absolute_low_entity?this._hass.states[this._config.absolute_low_entity]?.state:"",r=this._config.absolute_medium_entity?this._hass.states[this._config.absolute_medium_entity]?.state:"",n=this._config.absolute_high_entity?this._hass.states[this._config.absolute_high_entity]?.state:"",a=Math.floor(Date.now()/6e4);return[e?.state,e?.last_updated,e?.attributes?.tomorrow_valid,t,r,n,this._hass.language,a].join("|")}_resolveThreshold(e,t){let r=this._config[e];if(r&&this._hass?.states?.[r]){let a=Number(this._hass.states[r].state);if(!Number.isNaN(a)&&Number.isFinite(a))return a}let n=this._config[t];return typeof n=="number"&&!Number.isNaN(n)?n:null}_parseRawEntries(e){if(!Array.isArray(e)||!e.length)return[];let t=e.map(n=>{if(!n||typeof n!="object")return null;let a=n.hour??n.start??n.startsAt??n.starts_at??n.start_time??n.time,s=n.price??n.value??n.total??n.price_per_kwh,c=new Date(a),d=Number(s);return Number.isNaN(c.getTime())||Number.isNaN(d)?null:{start:c,price:d}}).filter(Boolean).sort((n,a)=>n.start.getTime()-a.start.getTime()),r=t.length>=2?Math.max(15,Math.round((t[1].start.getTime()-t[0].start.getTime())/6e4)):60;return t.map(n=>({...n,intervalMinutes:r,key:n.start.toISOString()}))}_parseFlatPriceList(e,t){if(!Array.isArray(e)||!e.length)return[];let r=new Date,n=new Date(r.getFullYear(),r.getMonth(),r.getDate()+t,0,0,0,0),a=e.length>=92?15:60;return e.map((s,c)=>{let d=Number(s);if(Number.isNaN(d))return null;let o=new Date(n.getTime()+c*a*6e4);return{start:o,price:d,dayOffset:t,intervalMinutes:a,key:o.toISOString()}}).filter(Boolean)}_extractDayDatasets(e){let t=new Date,r=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),n=[],a=[];if(Array.isArray(e.raw_today)&&e.raw_today.length?n=this._parseRawEntries(e.raw_today).map(c=>({...c,dayOffset:0})):Array.isArray(e.today)&&e.today.length&&(n=this._parseFlatPriceList(e.today,0)),(e.tomorrow_valid===void 0?!0:!!e.tomorrow_valid)&&(Array.isArray(e.raw_tomorrow)&&e.raw_tomorrow.length?a=this._parseRawEntries(e.raw_tomorrow).map(c=>({...c,dayOffset:1})):Array.isArray(e.tomorrow)&&e.tomorrow.length&&(a=this._parseFlatPriceList(e.tomorrow,1))),!n.length){let c=Array.isArray(e.prices)?e.prices:Array.isArray(e.data)?e.data:null;if(c&&c.length){let d=this._parseRawEntries(c);n=d.filter(o=>Pt(o.start,t)).map(o=>({...o,dayOffset:0})),a=d.filter(o=>Pt(o.start,r)).map(o=>({...o,dayOffset:1}))}}return{todayRawSlots:n,tomorrowRawSlots:a,hasTomorrow:a.length>0}}_classifyDaySlots(e,t){if(!e.length)return{slots:[],minSlot:null,maxSlot:null,averagePrice:null,isExtremeDay:!1};let r=e[0],n=e[0],a=0;for(let l of e)a+=l.price,l.price<r.price&&(r=l),l.price>n.price&&(n=l);let s=a/e.length,c=n.price-r.price,d=t.high!==null&&r.price>=t.high&&n.price>=t.high,o=e.map(l=>{let u=l.key===r.key,h=l.key===n.key,p="medium";if(d&&h)p="extreme";else if(t.low!==null&&l.price<=t.low)p="low";else if(t.high!==null&&l.price>=t.high)p="high";else{let g=c>0?(l.price-r.price)/c:0;g<=this._config.low_ratio?p="low":g<=this._config.high_ratio?p="medium":p="high",t.medium!==null&&l.price>=t.medium&&p==="low"&&(p="medium")}return{...l,tier:p,isLowest:u,isHighest:h}});return{slots:o,minSlot:o.find(l=>l.isLowest)||o[0],maxSlot:o.find(l=>l.isHighest)||o[0],averagePrice:s,isExtremeDay:d}}_findBestUpcomingWindow(e,t,r){let n=t>0?e.filter(g=>g.start.getTime()+g.intervalMinutes*6e4>t):e;if(!n.length)return null;let a=n[0].intervalMinutes||60,s=Math.max(1,Math.round(r*60/a));if(n.length<s)return null;let c=-1,d=1/0;for(let g=0;g<=n.length-s;g+=1){let m=0,f=!0;for(let y=0;y<s;y+=1){let v=n[g+y];if(m+=v.price,y>0){let _=n[g+y-1],w=_.intervalMinutes*6e4,k=v.start.getTime()-_.start.getTime();if(Math.abs(k-w)>6e4){f=!1;break}}}if(!f)continue;let b=m/s;b<d&&(d=b,c=g)}if(c<0)return null;let o=n.slice(c,c+s),l=o[0],u=o[o.length-1],h=new Date(u.start.getTime()+u.intervalMinutes*6e4),p=o.map(g=>g.price);return{id:"best_window",kind:"best_window",tier:l.tier,dayOffset:l.dayOffset,start:l.start,end:h,averagePrice:d,minPrice:Math.min(...p),maxPrice:Math.max(...p),slots:o,keys:new Set(o.map(g=>g.key)),firstKey:l.key}}_groupUpcomingPeriods(e,t){let r=t>0?e.filter(a=>a.start.getTime()+a.intervalMinutes*6e4>t):e;if(!r.length)return[];let n=[];for(let a of r){let s=n[n.length-1];s&&s.tier===a.tier&&s.dayOffset===a.dayOffset?(s.slots.push(a),s.end=new Date(a.start.getTime()+a.intervalMinutes*6e4),s.priceSum+=a.price,s.minPrice=Math.min(s.minPrice,a.price),s.maxPrice=Math.max(s.maxPrice,a.price)):n.push({tier:a.tier,dayOffset:a.dayOffset,start:a.start,end:new Date(a.start.getTime()+a.intervalMinutes*6e4),slots:[a],priceSum:a.price,minPrice:a.price,maxPrice:a.price})}return n.slice(0,8).map(a=>({...a,id:`period:${a.start.toISOString()}:${a.end.toISOString()}`,kind:"period",averagePrice:a.priceSum/a.slots.length,keys:new Set(a.slots.map(s=>s.key))}))}_tierColorCss(e){switch(e){case"low":return"var(--energy-tier-low, var(--success-color, #43a047))";case"medium":return"var(--energy-tier-medium, var(--warning-color, #ffa600))";case"high":return"var(--energy-tier-high, var(--error-color, #db4437))";case"extreme":return"var(--energy-tier-extreme, #c026d3)";default:return"var(--primary-color)"}}_computeIndexSpanForKeys(e,t){if(!t||!t.size||!e.length)return null;let r=-1,n=-1;return e.forEach((a,s)=>{t.has(a.key)&&(r===-1&&(r=s),n=s)}),r===-1?null:{startIndex:r,endIndex:n}}_renderChartSvg(e,t,r,n,a,s,c,d){let b=e.map(q=>q.price),y=Math.min(...b,0),v=Math.max(...b,.5),_=y<0?Math.floor(y*2)/2:0,w=Math.ceil((v+.35)*2)/2,k=Math.max(.5,w-_),$=q=>216-(q-_)/k*174,A=$(0),C=4,M=[];for(let q=0;q<=C;q+=1){let J=_+k*q/C,ne=$(J);M.push(`
        <line x1="42" y1="${ne.toFixed(1)}" x2="600" y2="${ne.toFixed(1)}" class="grid-line ${Math.abs(J)<.001?"zero-line":""}" />
        <text x="36" y="${(ne+3.5).toFixed(1)}" text-anchor="end" class="axis-label">${ve(J,c,this._hass)}</text>
      `)}let L=[];this._config.show_threshold_lines&&s&&[{value:s.low,tier:"low"},{value:s.medium,tier:"medium"},{value:s.high,tier:"high"}].forEach(J=>{if(typeof J.value=="number"&&J.value>=_&&J.value<=w){let ne=$(J.value),Te=this._tierColorCss(J.tier);L.push(`
            <line
              x1="42"
              y1="${ne.toFixed(1)}"
              x2="600"
              y2="${ne.toFixed(1)}"
              stroke="${Te}"
              class="threshold-line"
            />
            <text
              x="604"
              y="${(ne+3.2).toFixed(1)}"
              fill="${Te}"
              class="threshold-label"
            >${ve(J.value,c,this._hass)}</text>
          `)}});let P=e.length,T=558/Math.max(1,P),D=P>36?1.5:P>24?2.5:4,B=Math.max(2,T-D);this._chartGeometry={svgWidth:640,paddingLeft:42,paddingRight:40,plotWidth:558,slotCount:P};let K="",Q="",E=null;for(let q=1;q<e.length;q+=1)if(e[q].dayOffset!==e[q-1].dayOffset){E=42+q*T;let J=600-E;K=`
          <rect
            x="${E.toFixed(1)}"
            y="42"
            width="${Math.max(0,J).toFixed(1)}"
            height="174"
            class="tomorrow-shade"
          />
        `,Q=`
          <line x1="${E.toFixed(1)}" y1="32" x2="${E.toFixed(1)}" y2="216" class="midnight-line" />
          <text x="${(E+6).toFixed(1)}" y="12" class="day-divider-label">${ae("status.tomorrow",c)}</text>
        `;break}let V="",Y=this._computeIndexSpanForKeys(e,r?.keys),H=null;if(Y&&this._config.show_planner){let q=42+Y.startIndex*T,J=(Y.endIndex-Y.startIndex+1)*T,ne=Math.min(578,Math.max(64,q+J/2));E!==null&&Math.abs(ne-(E+26))<36&&(ne=q+J/2),H=ne,V=`
        <g class="best-window-overlay">
          <rect
            x="${q.toFixed(1)}"
            y="42"
            width="${J.toFixed(1)}"
            height="174"
            rx="4"
            class="best-window-band"
          />
          <rect
            x="${q.toFixed(1)}"
            y="42"
            width="${J.toFixed(1)}"
            height="3.5"
            rx="1.5"
            class="best-window-cap"
          />
          <text
            x="${ne.toFixed(1)}"
            y="${24 .toFixed(1)}"
            text-anchor="middle"
            class="best-window-label"
          >${ae("planner.badge",c)}</text>
        </g>
      `}let N="",Z=n?.keys||null,O=this._computeIndexSpanForKeys(e,Z);if(O&&n){let q=42+O.startIndex*T,J=(O.endIndex-O.startIndex+1)*T,ne=n.kind==="best_window"?"var(--primary-color)":this._tierColorCss(n.tier);N=`
        <g class="selected-period-group">
          <rect
            x="${q.toFixed(1)}"
            y="42"
            width="${J.toFixed(1)}"
            height="174"
            rx="5"
            fill="${ne}"
            stroke="${ne}"
            class="selected-period-band"
          />
          <rect
            x="${q.toFixed(1)}"
            y="42"
            width="${J.toFixed(1)}"
            height="4"
            rx="2"
            fill="${ne}"
            class="selected-period-cap"
          />
        </g>
      `}let S=[],F=[],I=[],X=[],me="",G=null,ce=P>40?6:P>24?4:3,ye=!!(Z&&Z.size);e.forEach((q,J)=>{let ne=q.start.getTime(),Te=ne+q.intervalMinutes*6e4,xt=Te<=t,rt=ne<=t&&t<Te,nt=!ye&&!!a&&q.key===a,ht=ye&&Z.has(q.key),at=ye&&!Z.has(q.key),Gt=42+J*T+D/2,pt=42+(J+.5)*T;nt&&(G=pt);let ie=$(q.price),_e=Math.min(ie,A),Ie=Math.max(2,Math.abs(A-ie)),We=Math.min(4,B/2,Ie/2);if(S.push(`
        <g class="bar-group" data-slot-key="${q.key}" tabindex="0" role="button" aria-label="${Tt(q.start,q.intervalMinutes)} ${ve(q.price,c,this._hass)}">
          <title>${Tt(q.start,q.intervalMinutes)} \xB7 ${ve(q.price,c,this._hass)} ${d} (${ae(`tier.${q.tier}`,c)})</title>
          <rect x="${(42+J*T).toFixed(1)}" y="42" width="${T.toFixed(1)}" height="174" fill="transparent" />
          <rect
            data-bar-key="${q.key}"
            data-center-x="${pt.toFixed(1)}"
            x="${Gt.toFixed(1)}"
            y="${_e.toFixed(1)}"
            width="${B.toFixed(1)}"
            height="${Ie.toFixed(1)}"
            rx="${We.toFixed(1)}"
            fill="${this._tierColorCss(q.tier)}"
            class="price-bar ${xt?"is-past":""} ${nt?"is-selected":""} ${rt?"is-current":""} ${ht?"is-period-active":""} ${at?"is-period-dimmed":""}"
          />
        </g>
      `),rt){let De=Math.min(1,Math.max(0,(t-ne)/(Te-ne))),He=42+(J+De)*T;me=`
          <line x1="${He.toFixed(1)}" y1="36" x2="${He.toFixed(1)}" y2="216" class="now-line" />
          <circle cx="${He.toFixed(1)}" cy="${36 .toFixed(1)}" r="3.5" class="now-dot" />
        `}if(q.isLowest||q.isHighest){let De=Math.max(47,_e-5),He=ve(q.price,c,this._hass),st=Math.min(586,Math.max(56,pt)),Ze=Math.max(37,De-7);for(let Ye of X)Math.abs(Ye.x-st)<34&&Math.abs(Ye.y-Ze)<12&&(Ze=Math.max(12,Ye.y-12));H!==null&&Math.abs(H-st)<34&&Math.abs(24-Ze)<11&&(Ze=Math.min(38,De-6)),X.push({x:st,y:Ze}),I.push(`
          <circle cx="${pt.toFixed(1)}" cy="${De.toFixed(1)}" r="3" fill="${this._tierColorCss(q.tier)}" class="extreme-marker" />
          ${this._config.show_extreme_labels?`<text x="${st.toFixed(1)}" y="${Ze.toFixed(1)}" text-anchor="middle" fill="${this._tierColorCss(q.tier)}" class="extreme-value-label">${He}</text>`:""}
        `)}q.start.getMinutes()===0&&q.start.getHours()%ce===0&&F.push(`
          <text x="${pt.toFixed(1)}" y="236" text-anchor="middle" class="axis-label">${Qe(q.start.getHours())}</text>
        `)});let se=!ye&&!!this._selectedSlotKey&&G!==null,oe=G!==null?G.toFixed(1):42,le=`
      <line
        x1="${oe}"
        y1="36"
        x2="${oe}"
        y2="216"
        class="scrub-line ${se?"":"is-hidden"}"
      />
    `;return`
      <svg viewBox="0 0 640 244" class="price-svg" preserveAspectRatio="none">
        ${K}
        ${M.join("")}
        ${V}
        ${N}
        ${L.join("")}
        ${Q}
        ${S.join("")}
        ${me}
        ${le}
        ${I.join("")}
        ${F.join("")}
      </svg>
    `}_renderTimelineRow(e,t,r,n,a,s,c){if(!t||!t.slots.length)return"";let d=!!(a&&a.size),o=t.slots.map(u=>{let h=u.start.getTime(),p=h+u.intervalMinutes*6e4,g=p<=r,m=h<=r&&r<p,f=!d&&!!s&&u.key===s,b=this._config.show_planner&&n&&n.has(u.key),y=d&&a.has(u.key),v=d&&!a.has(u.key);return`
          <div
            class="timeline-segment ${g?"is-past":""} ${m?"is-current":""} ${f?"is-selected":""} ${b?"is-best-window":""} ${y?"is-period-active":""} ${v?"is-period-dimmed":""}"
            data-slot-key="${u.key}"
            style="background-color: ${this._tierColorCss(u.tier)};"
            title="${Tt(u.start,u.intervalMinutes)} \xB7 ${ve(u.price,c,this._hass)}"
            aria-label="${Tt(u.start,u.intervalMinutes)} ${ve(u.price,c,this._hass)}"
          >
            ${u.isLowest?'<span class="segment-pin pin-low"></span>':""}
            ${u.isHighest?'<span class="segment-pin pin-high"></span>':""}
          </div>
        `}).join(""),l=["00","03","06","09","12","15","18","21","24"].map(u=>`<span>${u}</span>`).join("");return`
      <div class="timeline-day">
        <div class="timeline-day-header">
          <span class="timeline-day-title">${e}</span>
          <span class="timeline-day-range">
            ${ve(t.minSlot.price,c,this._hass)} \u2013 ${ve(t.maxSlot.price,c,this._hass)}
          </span>
        </div>
        <div class="timeline-ribbon" data-day-offset="${t.slots[0].dayOffset}">${o}</div>
        <div class="timeline-ticks">${l}</div>
      </div>
    `}_buildInspectBarHtml(e,t=null){let r=this._renderContext;if(!r)return"";let{currentSlot:n,bestWindow:a,language:s,currencySuffix:c,nowDate:d}=r;if(t){let h=At(t.start,d,s),g=!Pt(t.start,new Date(t.end.getTime()-1e3))?`${h} ${ft(t.start)} - ${At(new Date(t.end.getTime()-1e3),d,s)} ${ft(t.end)}`:`${h} ${ts(t.start,t.end)}`,m=t.kind==="best_window"?"var(--primary-color)":this._tierColorCss(t.tier),f=t.kind==="best_window"?ae("inspect.best_window_tag",s):ae(`tier.${t.tier}`,s),b=t.slots.length>1?`(${ve(t.minPrice,s,this._hass)} \u2013 ${ve(t.maxPrice,s,this._hass)})`:"";return`
        <div class="inspect-main">
          <span class="inspect-dot" style="background-color: ${m};"></span>
          <span class="inspect-time">${g}</span>
          <span class="inspect-price">${ae("planner.average_prefix",s)} ${ve(t.averagePrice,s,this._hass)} ${c}</span>
          ${b?`<span class="inspect-range">${b}</span>`:""}
          <span class="inspect-tag">${f}</span>
        </div>
        <button type="button" class="reset-btn" data-reset-now="true">${ae("inspect.reset_now",s)}</button>
      `}if(!e)return"";let o=!!this._selectedSlotKey,l=At(e.start,d,s),u=[];return e.isLowest&&u.push(ae("inspect.lowest_tag",s)),e.isHighest&&u.push(ae("inspect.highest_tag",s)),this._config.show_planner&&a?.keys?.has(e.key)&&u.push(ae("inspect.best_window_tag",s)),`
      <div class="inspect-main">
        <span class="inspect-dot" style="background-color: ${this._tierColorCss(e.tier)};"></span>
        <span class="inspect-time">${l} ${Tt(e.start,e.intervalMinutes)}</span>
        <span class="inspect-price">${ve(e.price,s,this._hass)} ${c}</span>
        ${u.map(h=>`<span class="inspect-tag">${h}</span>`).join("")}
      </div>
      ${o?`<button type="button" class="reset-btn" data-reset-now="true">${ae("inspect.reset_now",s)}</button>`:""}
    `}_clearPeriodHighlightInDom(){let e=this.shadowRoot;if(!e)return;this._selectedPeriodId=null;let t=e.querySelector(".selected-period-group");t&&t.remove(),e.querySelectorAll(".is-period-active, .is-period-dimmed").forEach(r=>{r.classList.remove("is-period-active","is-period-dimmed")}),e.querySelectorAll(".period-chip.active, .planner-bar.active, .kpi-tile.active").forEach(r=>{r.classList.remove("active")})}_updateSelectionDom(e,{lock:t=!0}={}){let r=this.shadowRoot,n=this._renderContext;if(!r||!n)return;this._selectedPeriodId&&this._clearPeriodHighlightInDom(),this._selectedSlotKey=e,t&&(this._lockedSlotKey=e);let a=!!e,s=e&&(n.visibleSlots.find(l=>l.key===e)||n.allSlots.find(l=>l.key===e))||n.defaultSlot;if(!s)return;let c=r.querySelector("[data-inspect-bar]");if(c){c.innerHTML=this._buildInspectBarHtml(s,null);let l=c.querySelector("[data-reset-now]");l&&l.addEventListener("click",()=>{this._updateSelectionDom(null,{lock:!0})})}let d=null;r.querySelectorAll("[data-bar-key]").forEach(l=>{let u=a&&l.getAttribute("data-bar-key")===s.key;l.classList.toggle("is-selected",u),u&&(d=l.getAttribute("data-center-x"))});let o=r.querySelector(".scrub-line");o&&(a&&d!==null?(o.setAttribute("x1",d),o.setAttribute("x2",d),o.classList.remove("is-hidden")):o.classList.add("is-hidden")),r.querySelectorAll(".timeline-segment").forEach(l=>{let u=a&&l.getAttribute("data-slot-key")===s.key;l.classList.toggle("is-selected",u)}),r.querySelectorAll(".kpi-tile[data-slot-key]").forEach(l=>{let u=a&&l.getAttribute("data-slot-key")===s.key;l.classList.toggle("active",u)})}_render(){try{this._renderInternal()}catch(e){this.shadowRoot&&(this.shadowRoot.innerHTML=`
          <ha-card>
            <div style="padding: 16px; color: var(--error-color, #db4437); font-size: 13px;">
              Energy price card render error: ${String(e?.message||e)}
            </div>
          </ha-card>
        `)}}_renderInternal(){if(!this.shadowRoot||!this._hass)return;let e=Za(this._config,this._hass),t=this._hass.states[this._config.entity],r=this._config.title||ae("card.default_title",e);if(!t||t.state==="unavailable"||t.state==="unknown"){this.shadowRoot.innerHTML=`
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
      `;return}let n=t.attributes||{},a=this._config.currency_suffix||n.unit_of_measurement||ae("unit.currency_per_kwh",e),s={low:this._resolveThreshold("absolute_low_entity","absolute_low_price"),medium:this._resolveThreshold("absolute_medium_entity","absolute_medium_price"),high:this._resolveThreshold("absolute_high_entity","absolute_high_price")},{todayRawSlots:c,tomorrowRawSlots:d,hasTomorrow:o}=this._extractDayDatasets(n),l=this._classifyDaySlots(c,s),u=this._classifyDaySlots(d,s),h=[...l.slots,...u.slots],p=new Date,g=p.getTime(),m=h.find(G=>G.start.getTime()<=g&&g<G.start.getTime()+G.intervalMinutes*6e4)||l.slots[0],f=this._rangeMode==="tomorrow"&&!o?"today":this._rangeMode,b=l.slots;f==="tomorrow"&&o?b=u.slots:f==="both"&&o&&(b=h);let y=new Set(b.map(G=>G.key));if(this._selectedSlotKey&&!y.has(this._selectedSlotKey)&&(this._selectedSlotKey=null,this._lockedSlotKey=null),!b.length){this.shadowRoot.innerHTML=`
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
      `;return}let v=b.some(G=>G.tier==="extreme"),_=f==="tomorrow"?0:g,w=this._findBestUpcomingWindow(b,_,this._windowHours),k=this._groupUpcomingPeriods(b,_),$=new Map;w&&$.set(w.id,w),k.forEach(G=>{$.set(G.id,G)});let A=this._selectedPeriodId&&$.get(this._selectedPeriodId)||null;this._selectedPeriodId&&!A&&(this._selectedPeriodId=null);let C=m&&y.has(m.key)&&m||b[0],M=this._selectedSlotKey&&b.find(G=>G.key===this._selectedSlotKey)||C;this._renderContext={allSlots:h,visibleSlots:b,todaySlots:l.slots,tomorrowSlots:u.slots,currentSlot:m,defaultSlot:C,bestWindow:w,language:e,currencySuffix:a,nowDate:p};let L=Number(t.state),P=Number.isNaN(L)?m?.price:L,T=m?m.tier:"medium",D=b.length?b.reduce((G,ce)=>ce.price<G.price?ce:G,b[0]):null,B=b.length?b.reduce((G,ce)=>ce.price>G.price?ce:G,b[0]):null,K=b.length?b.reduce((G,ce)=>G+ce.price,0)/b.length:null,Q=b.filter(G=>G.start.getTime()+G.intervalMinutes*6e4>g),E=Q.length?Q.reduce((G,ce)=>ce.price<G.price?ce:G,Q[0]):null,V=f==="both"&&o,Y=G=>{let ce=Tt(G.start,G.intervalMinutes);return V?`${At(G.start,p,e)} ${ce}`:ce},H=w?At(w.start,p,e):"",N=w&&!Pt(w.start,new Date(w.end.getTime()-1e3)),Z=w?N?`${H} ${ft(w.start)} - ${At(new Date(w.end.getTime()-1e3),p,e)} ${ft(w.end)}`:`${H} ${ft(w.start)} - ${ft(w.end)}`:"",O=this._viewMode==="chart"?`
          <div class="chart-wrapper">
            ${this._renderChartSvg(b,g,w,A,this._selectedSlotKey,s,e,a)}
          </div>
        `:`
          <div class="timeline-wrapper">
            ${f!=="tomorrow"?this._renderTimelineRow(ae("status.today",e),l,g,w?.keys,A?.keys,this._selectedSlotKey,e):""}
            ${f!=="today"&&o?this._renderTimelineRow(ae("status.tomorrow",e),u,g,w?.keys,A?.keys,this._selectedSlotKey,e):""}
          </div>
        `,S=G=>!!(G&&!A&&this._selectedSlotKey===G.key),F=this._config.show_kpis?`
        <div class="kpi-grid">
          ${D?`
            <button type="button" class="kpi-tile ${S(D)?"active":""}" data-slot-key="${D.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-down-bold-circle-outline" style="color: ${this._tierColorCss(D.tier)};"></ha-icon>
                <span>${ae("kpi.lowest",e)}</span>
              </div>
              <div class="kpi-value">${ve(D.price,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${Y(D)}</div>
            </button>
          `:""}
          ${B?`
            <button type="button" class="kpi-tile ${S(B)?"active":""}" data-slot-key="${B.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-up-bold-circle-outline" style="color: ${this._tierColorCss(B.tier)};"></ha-icon>
                <span>${ae("kpi.highest",e)}</span>
              </div>
              <div class="kpi-value">${ve(B.price,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${Y(B)}</div>
            </button>
          `:""}
          ${f!=="tomorrow"&&E?`
            <button type="button" class="kpi-tile ${S(E)?"active":""}" data-slot-key="${E.key}">
              <div class="kpi-label">
                <ha-icon icon="mdi:clock-check-outline" style="color: ${this._tierColorCss(E.tier)};"></ha-icon>
                <span>${ae("kpi.remaining_lowest",e)}</span>
              </div>
              <div class="kpi-value">${ve(E.price,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${Y(E)}</div>
            </button>
          `:K!==null?`
            <div class="kpi-tile static">
              <div class="kpi-label">
                <ha-icon icon="mdi:chart-line-variant"></ha-icon>
                <span>${ae("kpi.average",e)}</span>
              </div>
              <div class="kpi-value">${ve(K,e,this._hass)} ${a}</div>
              <div class="kpi-sub">${ae(f==="tomorrow"?"status.tomorrow":"status.today",e)}</div>
            </div>
          `:""}
        </div>
      `:"",I=this._config.show_planner?`
        <div class="planner-bar ${this._selectedPeriodId==="best_window"?"active":""}">
          <div class="planner-left">
            <div class="planner-title">
              <ha-icon icon="mdi:washing-machine"></ha-icon>
              <span>${ae("planner.label",e)}</span>
            </div>
            <button type="button" class="planner-result" ${w?'data-period-id="best_window"':"disabled"}>
              ${w?`${Z} (${ae("planner.average_prefix",e)} ${ve(w.averagePrice,e,this._hass)} ${a})`:ae("planner.no_window",e)}
            </button>
          </div>
          <div class="duration-pills">
            ${[1,2,3,4].map(G=>`
              <button type="button" class="dur-btn ${this._windowHours===G?"active":""}" data-window-hours="${G}">
                ${G}${ae("unit.hour_short",e)}
              </button>
            `).join("")}
          </div>
        </div>
      `:"",X=this._config.show_periods&&k.length?`
        <div class="periods-list">
          <div class="periods-title">${ae("blocks.upcoming_title",e)}</div>
          <div class="periods-grid">
            ${k.map(G=>{let ce=this._selectedPeriodId===G.id,ye=f==="both"&&o?`${G.dayOffset===0?ae("status.today",e):ae("status.tomorrow",e)} `:"";return`
                  <button
                    type="button"
                    class="period-chip ${ce?"active":""}"
                    data-period-id="${G.id}"
                  >
                    <span class="period-dot" style="background-color: ${this._tierColorCss(G.tier)};"></span>
                    <span class="period-text">
                      <span class="period-time">${ye}${ft(G.start)}\u2013${ft(G.end)}</span>
                      <span class="period-meta">${ae(`tier.${G.tier}`,e)} \xB7 ${ae("planner.average_prefix",e)} ${ve(G.averagePrice,e,this._hass)}</span>
                    </span>
                  </button>
                `}).join("")}
          </div>
        </div>
      `:"",me=this._config.show_legend?`
        <div class="legend-row">
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("low")};"></span>
            ${ae("legend.cheap",e)}${s.low!==null?` <= ${ve(s.low,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("medium")};"></span>
            ${ae("legend.medium",e)}${s.medium!==null?` >= ${ve(s.medium,e,this._hass)}`:""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("high")};"></span>
            ${ae("legend.expensive",e)}${s.high!==null?` >= ${ve(s.high,e,this._hass)}`:""}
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
                <ha-icon icon="mdi:flash" class="title-icon" style="color: ${this._tierColorCss(T)};"></ha-icon>
                <span class="card-title">${r}</span>
              </div>
              <div class="now-price-line">
                <span class="now-price">${ve(P,e,this._hass)}</span>
                <span class="now-unit">${a}</span>
                <span class="tier-pill" style="background-color: color-mix(in srgb, ${this._tierColorCss(T)} 18%, transparent); color: ${this._tierColorCss(T)};">
                  ${ae(`tier.${T}`,e)}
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
              <button type="button" class="pill-btn ${f==="today"?"active":""}" data-range="today">
                ${ae("status.today",e)}
              </button>
              <button type="button" class="pill-btn ${f==="tomorrow"?"active":""} ${o?"":"disabled"}" data-range="tomorrow" ${o?"":"disabled"}>
                ${ae("status.tomorrow",e)}
              </button>
              <button type="button" class="pill-btn ${f==="both"?"active":""}" data-range="both">
                ${ae("status.both_days",e)}
              </button>
            </div>
            ${o?"":`<span class="pending-note">${ae("status.tomorrow_pending",e)}</span>`}
          </div>

          ${M||A?`<div class="inspect-bar" data-inspect-bar>${this._buildInspectBarHtml(M,A)}</div>`:""}

          ${O}
          ${F}
          ${I}
          ${X}
          ${me}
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
    `,this._bindEvents()}_attachScrubbing(e,t){let r=!1,n=!1,a=!1,s=!1,c=null,d=null,o=null,l=0,u=0,h=null;e.addEventListener("pointerdown",g=>{if(g.pointerType==="mouse"&&g.button!==0)return;let m=t(g.clientX);m&&(r=!0,n=!1,a=!1,c=this._lockedSlotKey,d=this._selectedPeriodId,s=!d&&c===m,o=m,l=g.clientX,u=g.clientY,h=g.pointerId,g.pointerType==="mouse"&&this._updateSelectionDom(m,{lock:!0}))}),e.addEventListener("pointermove",g=>{if(r){let m=Math.abs(g.clientX-l),f=Math.abs(g.clientY-u);if(!n&&m>6&&m>=f){n=!0;try{e.setPointerCapture(g.pointerId)}catch{}o&&this._updateSelectionDom(o,{lock:!0})}if(n||g.pointerType==="mouse"){g.cancelable&&g.preventDefault();let b=t(g.clientX);b&&b!==this._selectedSlotKey&&(a=!0,this._updateSelectionDom(b,{lock:!0}))}return}if(g.pointerType==="mouse"&&!this._selectedPeriodId){let m=t(g.clientX);m&&m!==this._selectedSlotKey&&this._updateSelectionDom(m,{lock:!1})}}),e.addEventListener("pointerleave",g=>{g.pointerType==="mouse"&&!r&&!this._selectedPeriodId&&this._selectedSlotKey!==this._lockedSlotKey&&this._updateSelectionDom(this._lockedSlotKey,{lock:!1})});let p=g=>{if(r){if(h!==null)try{e.hasPointerCapture?.(h)&&e.releasePointerCapture(h)}catch{}g.type==="pointercancel"?d?(this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=d,this._render()):this._selectedSlotKey!==c&&this._updateSelectionDom(c,{lock:!0}):g.type==="pointerup"&&!a&&!n&&(s?this._updateSelectionDom(null,{lock:!0}):o&&this._updateSelectionDom(o,{lock:!0})),r=!1,n=!1,o=null,h=null}};e.addEventListener("pointerup",p),e.addEventListener("pointercancel",p)}_bindEvents(){let e=this.shadowRoot,t=this._renderContext;if(!e)return;e.querySelectorAll("[data-view]").forEach(n=>{n.addEventListener("click",()=>{this._viewMode=n.getAttribute("data-view"),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-range]").forEach(n=>{n.addEventListener("click",()=>{n.disabled||(this._rangeMode=n.getAttribute("data-range"),this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._savePreferences(),this._render())})}),e.querySelectorAll("[data-window-hours]").forEach(n=>{n.addEventListener("click",()=>{this._windowHours=Number(n.getAttribute("data-window-hours")),this._savePreferences(),this._render()})}),e.querySelectorAll("[data-reset-now]").forEach(n=>{n.addEventListener("click",()=>{this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=null,this._render()})}),e.querySelectorAll("[data-period-id]").forEach(n=>{n.addEventListener("click",()=>{if(n.disabled)return;let a=n.getAttribute("data-period-id");this._selectedSlotKey=null,this._lockedSlotKey=null,this._selectedPeriodId=this._selectedPeriodId===a?null:a,this._render()})}),e.querySelectorAll(".kpi-tile[data-slot-key]").forEach(n=>{n.addEventListener("click",()=>{let a=n.getAttribute("data-slot-key"),c=!this._selectedPeriodId&&this._lockedSlotKey===a?null:a;this._updateSelectionDom(c,{lock:!0}),c===null&&n.blur()})});let r=e.querySelector(".price-svg");if(r&&this._chartGeometry&&t?.visibleSlots?.length){let{svgWidth:n,paddingLeft:a,plotWidth:s,slotCount:c}=this._chartGeometry;this._attachScrubbing(r,d=>{let o=r.getBoundingClientRect();if(!o.width)return null;let u=((d-o.left)/o.width*n-a)/s,h=Math.min(c-1,Math.max(0,Math.floor(u*c)));return t.visibleSlots[h]?.key||null}),e.querySelectorAll(".bar-group").forEach(d=>{d.addEventListener("keydown",o=>{if(o.key==="Enter"||o.key===" "){o.preventDefault();let l=d.getAttribute("data-slot-key"),u=!this._selectedPeriodId&&this._lockedSlotKey===l;this._updateSelectionDom(u?null:l,{lock:!0})}})})}e.querySelectorAll(".timeline-ribbon").forEach(n=>{let s=Number(n.getAttribute("data-day-offset"))===1?t?.tomorrowSlots:t?.todaySlots;s?.length&&this._attachScrubbing(n,c=>{let d=n.getBoundingClientRect();if(!d.width)return null;let o=(c-d.left)/d.width,l=Math.min(s.length-1,Math.max(0,Math.floor(o*s.length)));return s[l]?.key||null})})}};customElements.get("mj-energy-price-card")||customElements.define("mj-energy-price-card",Bi);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-energy-price-card")||window.customCards.push({type:"mj-energy-price-card",name:"MJ Energy price card",description:"Interactive native-look electricity price chart and timeline with GUI configuration, hybrid thresholds, live threshold lines, period highlighting, and cheapest window planner.",preview:!0});var Hi="mj_music_card_selected_player",Fi="mj_music_card_speaker_order",zi="mj_music_card_recent_searches",Jr="mj_music_card_library_view",Dt=new Set,qi={en:{"card.name":"MJ Music card","card.description":"First-party Music Assistant player, global search, library browser, and multi-room grouping.","editor.title":"Card title (optional)","editor.default_tab":"Default tab","editor.tab_library":"Library","editor.tab_search":"Search","editor.tab_speakers":"Speakers","editor.tab_queue":"Queue","tabs.library":"Library","tabs.search":"Search","tabs.speakers":"Speakers","tabs.queue":"Queue","player.idle":"Ready to play","player.paused":"Paused","player.playing":"Playing","player.buffering":"Buffering...","player.loading_track":"Loading {title}...","player.off":"Off","player.no_players":"No Music Assistant speakers found.","player.shuffle":"Shuffle","player.previous":"Previous track","player.play_pause":"Play or pause","player.next":"Next track","player.repeat":"Repeat","player.mute":"Toggle mute","player.volume":"Volume","player.power_off":"Turn off speaker","player.open_ma":"Open Music Assistant","player.more_info":"Open player details","player.manage_group":"Manage speaker group","search.placeholder":"Search songs, artists, albums, radio, podcasts...","search.clear":"Clear search","search.button":"Search","search.library_only":"Library only","search.empty_prompt":"Search across all connected Music Assistant providers.","search.recent_title":"Recent searches","search.clear_recent":"Clear","search.no_results":"No matching results found.","search.loading":"Searching...","search.error":"Search failed. Check that Music Assistant is online.","type.all":"All","type.track":"Tracks","type.album":"Albums","type.artist":"Artists","type.playlist":"Playlists","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Track","badge.album":"Album","badge.artist":"Artist","badge.playlist":"Playlist","badge.radio":"Radio","badge.podcast":"Podcast","action.play_now":"Play now","action.play_next":"Play next","action.add_queue":"Add to queue","library.favorites":"Favorites","library.refresh":"Refresh","library.view_list":"Switch to list view","library.view_grid":"Switch to grid view","library.loading":"Loading library...","library.empty":"No items in this category yet.","library.error":"Could not load library from Music Assistant.","library.retry":"Try again","speakers.group_hint":"Tap speakers to group with {name}, adjust individual volume, or move music.","speakers.reorder":"Reorder","speakers.reorder_done":"Done","speakers.reorder_reset":"Reset order","speakers.move_up":"Move up","speakers.move_down":"Move down","speakers.main":"Main","speakers.move_here":"Move here","speakers.grouped":"Grouped","speakers.group_error":"Could not update speaker group for {name}.","speakers.transfer_ok":"Moved playback to {name}.","speakers.transfer_error":"Could not move playback to {name}.","queue.now_playing":"Now playing","queue.up_next":"Up next","queue.empty":"The playback queue is currently empty.","queue.loading":"Loading queue...","queue.items_count":"{count} tracks in queue","queue.error":"Could not load queue details.","toast.playing":"Starting {title} on {player}...","toast.queued_next":"Playing {title} next on {player}.","toast.queued_add":"Added {title} to queue on {player}.","toast.play_error":"Could not start playback on {player}."},da:{"card.name":"MJ Musikkort","card.description":"F\xF8rsteparts Music Assistant-afspiller med global s\xF8gning, bibliotek og h\xF8jttalergruppering.","editor.title":"Korttitel (valgfri)","editor.default_tab":"Standardfane","editor.tab_library":"Bibliotek","editor.tab_search":"S\xF8g","editor.tab_speakers":"H\xF8jttalere","editor.tab_queue":"K\xF8","tabs.library":"Bibliotek","tabs.search":"S\xF8g","tabs.speakers":"H\xF8jttalere","tabs.queue":"K\xF8","player.idle":"Klar til afspilning","player.paused":"Sat p\xE5 pause","player.playing":"Afspiller","player.buffering":"Indl\xE6ser...","player.loading_track":"Indl\xE6ser {title}...","player.off":"Slukket","player.no_players":"Ingen Music Assistant-h\xF8jttalere fundet.","player.shuffle":"Bland","player.previous":"Forrige nummer","player.play_pause":"Afspil eller pause","player.next":"N\xE6ste nummer","player.repeat":"Gentag","player.mute":"Sl\xE5 lyd til eller fra","player.volume":"Lydstyrke","player.power_off":"Sluk h\xF8jttaler","player.open_ma":"\xC5bn Music Assistant","player.more_info":"\xC5bn afspillerdetaljer","player.manage_group":"Administrer h\xF8jttalergruppe","search.placeholder":"S\xF8g efter sange, kunstnere, album, radio, podcasts...","search.clear":"Ryd s\xF8gning","search.button":"S\xF8g","search.library_only":"Kun bibliotek","search.empty_prompt":"S\xF8g p\xE5 tv\xE6rs af alle tilsluttede udbydere i Music Assistant.","search.recent_title":"Seneste s\xF8gninger","search.clear_recent":"Ryd","search.no_results":"Ingen matchende resultater fundet.","search.loading":"S\xF8ger...","search.error":"S\xF8gning fejlede. Tjek at Music Assistant k\xF8rer.","type.all":"Alle","type.track":"Numre","type.album":"Album","type.artist":"Kunstnere","type.playlist":"Playlister","type.radio":"Radio","type.podcast":"Podcasts","badge.track":"Nummer","badge.album":"Album","badge.artist":"Kunstner","badge.playlist":"Playliste","badge.radio":"Radio","badge.podcast":"Podcast","action.play_now":"Afspil nu","action.play_next":"Afspil n\xE6ste","action.add_queue":"Tilf\xF8j til k\xF8","library.favorites":"Favoritter","library.refresh":"Opdater","library.view_list":"Skift til listevisning","library.view_grid":"Skift til gittervisning","library.loading":"Indl\xE6ser bibliotek...","library.empty":"Ingen elementer i denne kategori endnu.","library.error":"Kunne ikke indl\xE6se bibliotek fra Music Assistant.","library.retry":"Pr\xF8v igen","speakers.group_hint":"Tryk p\xE5 h\xF8jttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.","speakers.reorder":"Sort\xE9r","speakers.reorder_done":"F\xE6rdig","speakers.reorder_reset":"Nulstil r\xE6kkef\xF8lge","speakers.move_up":"Flyt op","speakers.move_down":"Flyt ned","speakers.main":"Hoved","speakers.move_here":"Flyt hertil","speakers.grouped":"Grupperet","speakers.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","speakers.transfer_ok":"Flyttede afspilning til {name}.","speakers.transfer_error":"Kunne ikke flytte afspilning til {name}.","queue.now_playing":"Afspiller nu","queue.up_next":"N\xE6ste nummer","queue.empty":"Afspilningsk\xF8en er tom lige nu.","queue.loading":"Indl\xE6ser k\xF8...","queue.items_count":"{count} numre i k\xF8en","queue.error":"Kunne ikke hente k\xF8detaljer.","toast.playing":"Starter {title} p\xE5 {player}...","toast.queued_next":"Afspiller {title} som n\xE6ste p\xE5 {player}.","toast.queued_add":"Tilf\xF8jede {title} til k\xF8en p\xE5 {player}.","toast.play_error":"Kunne ikke starte afspilning p\xE5 {player}."}};function bt(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function j(i,e="en",t={}){let n=(qi[e]||qi.en)[i]??qi.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(s));return n}function R(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function he(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function is(i,e){if(e?.music_assistant_path)return String(e.music_assistant_path);let t=i?.panels||{};for(let[r,n]of Object.entries(t)){let a=String(r||"").toLowerCase(),s=String(n?.url_path||r||"");if(a.includes("music_assistant")||a==="mass"||s.toLowerCase().includes("music_assistant"))return s.startsWith("/")?s:`/${s}`}return null}function Vi(i,e={}){if(!i)return;let t=Number(e.min??0),r=Number(e.max??100),n=!!e.disabled,a="idle",s=null,c=0,d=0,o=i.classList.contains("mj-seek-slider"),l=p=>{let g=i.getBoundingClientRect();if(g.width<=0)return t;let m=o?Math.max(0,Math.min(1,(p-g.left)/g.width)):Math.max(0,Math.min(1,(p-(g.left+9))/Math.max(1,g.width-18)));return Math.round(t+m*(r-t))},u=p=>{let g=Math.max(t,Math.min(r,Number(p))),m=r>t?(g-t)/(r-t):0,f=m*100;return i.style.setProperty("--slider-pct",`${f.toFixed(1)}%`),i.style.setProperty("--slider-ratio",m.toFixed(4)),i.setAttribute("aria-valuenow",String(g)),i.setAttribute("data-value",String(g)),g};i.addEventListener("pointerdown",p=>{if(!(n||p.button>0))if(p.stopPropagation(),s=p.pointerId,c=p.clientX,d=p.clientY,p.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.();let g=u(l(p.clientX));e.onInput?.(g)}else a="pending"}),i.addEventListener("pointermove",p=>{if(p.pointerId!==s||a==="idle"||a==="cancelled")return;let g=p.clientX-c,m=p.clientY-d;if(a==="pending"){if(Math.abs(m)>=8&&Math.abs(m)>Math.abs(g)){a="cancelled";return}if(Math.abs(g)>=8&&Math.abs(g)>=Math.abs(m)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(p.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){p.stopPropagation();let f=u(l(p.clientX));e.onInput?.(f)}});let h=(p,g)=>{if(p.pointerId!==s)return;let m=a;if(a="idle",s=null,i.classList.remove("dragging"),m==="dragging"){if(!g){let f=u(l(p.clientX));e.onCommit?.(f)}e.onDragEnd?.()}else if(m==="pending"&&!g){let f=u(l(p.clientX));e.onInput?.(f),e.onCommit?.(f)}};i.addEventListener("pointerup",p=>h(p,!1)),i.addEventListener("pointercancel",p=>h(p,!0)),i.addEventListener("click",p=>p.stopPropagation()),i.addEventListener("keydown",p=>{if(n)return;let g=Number(i.getAttribute("data-value")??t),m=Math.max(1,Math.round((r-t)/20));if(p.key==="ArrowRight"||p.key==="ArrowUp"){p.preventDefault();let f=u(g+m);e.onInput?.(f),e.onCommit?.(f)}else if(p.key==="ArrowLeft"||p.key==="ArrowDown"){p.preventDefault();let f=u(g-m);e.onInput?.(f),e.onCommit?.(f)}})}function Zr(i,e){try{let t=window.localStorage.getItem(i);return t?JSON.parse(t)??e:e}catch{return e}}function Yt(i,e){try{window.localStorage.setItem(i,JSON.stringify(e))}catch{}}function Ot(i){if(!Number.isFinite(i)||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),r=Math.floor(e%3600/60),n=e%60;return t>0?`${t}:${String(r).padStart(2,"0")}:${String(n).padStart(2,"0")}`:`${r}:${String(n).padStart(2,"0")}`}function en(i){return String(i||"").replace(/\s*\(Music Assistant\)\s*$/i,"").replace(/\s+Music Assistant\s*$/i,"").trim()}function Qt(i){if(!i||typeof i!="object")return"";let e=[typeof i.image=="string"?i.image:i.image?.path,i.image_url,i.media_item?.image&&(typeof i.media_item.image=="string"?i.media_item.image:i.media_item.image?.path),i.metadata?.images?.[0]?.path];for(let t of e)if(typeof t=="string"&&t.trim()&&!Dt.has(t.trim()))return t.trim();return""}function Xt(i){if(!i||typeof i!="object")return"";let e=i.media_item&&typeof i.media_item=="object"?i.media_item:i,t=Array.isArray(e.artists)?e.artists.map(n=>n?.name).filter(Boolean):e.artist?[typeof e.artist=="string"?e.artist:e.artist?.name].filter(Boolean):[],r=typeof e.album=="string"?e.album:e.album?.name||"";return[t.join(", "),r].filter(Boolean).join(" \xB7 ")}function Wi(i){switch(String(i||"").toLowerCase()){case"album":return"mdi:album";case"artist":return"mdi:account-music";case"playlist":return"mdi:playlist-music";case"radio":return"mdi:radio";case"podcast":return"mdi:podcast";default:return"mdi:music-note"}}function rs(i){if(!i||typeof i!="object")return[];let e=[["tracks","track"],["albums","album"],["artists","artist"],["playlists","playlist"],["radio","radio"],["podcasts","podcast"],["audiobooks","audiobook"]],t=[],r=new Set;for(let[n,a]of e){let s=i[n];if(Array.isArray(s))for(let c of s){if(!c||typeof c!="object")continue;let d=c.uri||c.item_id||"";!d||r.has(d)||(r.add(d),t.push({uri:d,name:c.name||d,subtitle:Xt(c),mediaType:String(c.media_type||a).toLowerCase(),image:Qt(c),favorite:c.favorite===!0}))}}if(t.length===0&&Array.isArray(i.items))for(let n of i.items){let a=n?.uri||n?.item_id||"";!a||r.has(a)||(r.add(a),t.push({uri:a,name:n.name||a,subtitle:Xt(n),mediaType:String(n.media_type||"track").toLowerCase(),image:Qt(n),favorite:n.favorite===!0}))}return t}var Ui=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._progressInterval=null,this._searchDebounceTimer=null,this._volumeCommitTimer=null,this._pendingClearTimer=null,this._isDraggingSlider=!1,this._shellMounted=!1,this._resolvedConfigEntryId=null,this._configEntryPromise=null,this._selectedEntityId=null;try{let n=window.localStorage.getItem(Hi);n&&(this._selectedEntityId=n)}catch{}let e=Zr(Fi,[]);this._customSpeakerOrder=Array.isArray(e)?e.filter(n=>typeof n=="string"):[];let t=Zr(zi,[]);this._recentSearches=Array.isArray(t)?t.filter(n=>typeof n=="string"&&n.trim()).slice(0,5):[],this._activeTab="library",this._reorderMode=!1,this._pendingPlayback=null,this._pendingGroupPeers=new Map,this._searchQuery="",this._searchTypeFilter="all",this._searchLibraryOnly=!1,this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._searchRequestSeq=0,this._libraryMediaType="playlist",this._libraryFavoritesOnly=!1;let r="grid";try{let n=window.localStorage.getItem(Jr);(n==="list"||n==="grid")&&(r=n)}catch{}this._libraryViewMode=r,this._libraryCache=new Map,this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryRequestSeq=0,this._libraryRetryTimer=null,this._libraryAutoRetries=0,this._queueData=null,this._queueLoading=!1,this._queueError="",this._lastQueueKey="",this._lastRoomsSig="",this._lastHeroSig="",this._lastTabsSig="",this._lastSpeakersSig="",this._activeProgressMeta=null}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:[{value:"library",label:"Library"},{value:"search",label:"Search"},{value:"speakers",label:"Speakers"},{value:"queue",label:"Queue"}]}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return j(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{default_tab:"library"}}setConfig(e){this._config={default_tab:"library",...e||{}},["library","search","speakers","queue"].includes(this._config.default_tab)&&(this._activeTab=this._config.default_tab),this._config.config_entry_id&&(this._resolvedConfigEntryId=this._config.config_entry_id),this._renderAll(!0)}connectedCallback(){this._renderAll(!0)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null)}set hass(e){let t=!this._hass;if(this._hass=e,!!this.isConnected){if(t){this._renderAll(!0);return}this._isDraggingSlider||this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&!this._isDraggingSlider&&this._renderAll(!1)},320))}}_showToast(e){e&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}_clearPendingPlayback(){this._pendingClearTimer!==null&&(window.clearTimeout(this._pendingClearTimer),this._pendingClearTimer=null),this._pendingPlayback&&(this._pendingPlayback=null,this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel())}_recordRecentSearch(e){let t=String(e||"").trim();if(!t)return;let r=[t,...this._recentSearches.filter(n=>n.toLowerCase()!==t.toLowerCase())].slice(0,5);this._recentSearches=r,Yt(zi,r)}_discoverSpeakers(){if(!this._hass?.states)return[];let e=new Set(this._config.excluded_entities||[]),t=new Set(this._config.excluded_labels||[]),r=Array.isArray(this._config.entities)?this._config.entities.filter(h=>typeof h=="string"):null,n=this._hass.entities||{},a=this._hass.devices||{},s=this._hass.areas||{},c=this._hass.floors||{},d=r||Object.keys(this._hass.states),o=[];for(let h of d){if(!h.startsWith("media_player.")||e.has(h))continue;let p=this._hass.states[h];if(!p)continue;let g=n[h],m=[],f=g?.device_id||null,b=new Set;for(;f&&!b.has(f)&&m.length<6;){b.add(f);let T=a[f];if(!T)break;m.push(T),f=T.parent_device_id||null}if(!r&&(g?.platform!=="music_assistant"||g&&(g.hidden===!0||g.hidden_by!=null||g.disabled_by!=null)||m.some(T=>T.disabled_by!=null)||t.size>0&&[...Array.isArray(g?.labels)?g.labels:[],...m.flatMap(D=>Array.isArray(D.labels)?D.labels:[])].some(D=>t.has(D))))continue;let y=p.attributes||{},v=Number(y.supported_features||0),_=y.entity_picture_local||y.entity_picture||"",w=_&&!Dt.has(_)?_:"",k=typeof y.volume_level=="number"?y.volume_level:null,$=Array.isArray(y.group_members)?y.group_members.filter(T=>typeof T=="string"):[],A=y.device_class==="tv",C=g?.area_id||m.find(T=>T.area_id)?.area_id||"",M=C?s[C]:null,L=M?.floor_id?c[M.floor_id]:null,P=typeof L?.level=="number"?L.level:Number.POSITIVE_INFINITY;o.push({entityId:h,friendlyName:en(y.friendly_name||h),areaName:M?.name||"",floorLevel:P,state:p.state,isPlaying:p.state==="playing",isPaused:p.state==="paused",isBuffering:p.state==="buffering",isActive:p.state==="playing"||p.state==="paused"||p.state==="buffering",isUnavailable:p.state==="unavailable",title:y.media_title||"",artist:y.media_artist||y.media_series_title||"",album:y.media_album_name||"",pictureUrl:w,icon:y.icon||(A?"mdi:television":"mdi:speaker"),volumePercent:k!==null?Math.round(Math.max(0,Math.min(1,k))*100):50,isMuted:y.is_volume_muted===!0,shuffle:y.shuffle===!0,repeat:String(y.repeat||"off"),mediaDuration:Number(y.media_duration||0),mediaPosition:Number(y.media_position||0),mediaPositionUpdatedAt:y.media_position_updated_at?Date.parse(y.media_position_updated_at):0,groupMembers:$,groupLeaderId:$.length>0?$[0]:h,supportsPause:(v&1)!==0,supportsSeek:(v&2)!==0,supportsVolume:(v&4)!==0,supportsMute:(v&8)!==0,supportsPrev:(v&16)!==0,supportsNext:(v&32)!==0,supportsTurnOff:(v&256)!==0,supportsShuffle:(v&32768)!==0,supportsRepeat:(v&262144)!==0,supportsGrouping:(v&524288)!==0,configEntryId:g?.config_entry_id||m[0]?.primary_config_entry||(Array.isArray(m[0]?.config_entries)?m[0].config_entries[0]:null)||null})}let l=this._customSpeakerOrder.length>0?this._customSpeakerOrder:Array.isArray(this._config.speaker_order)?this._config.speaker_order:[],u=new Map(l.map((h,p)=>[h,p]));return o.sort((h,p)=>{let g=u.has(h.entityId)?u.get(h.entityId):Number.POSITIVE_INFINITY,m=u.has(p.entityId)?u.get(p.entityId):Number.POSITIVE_INFINITY;if(g!==m)return g-m;if(h.floorLevel!==p.floorLevel)return h.floorLevel-p.floorLevel;let f=(h.areaName||"zzz").localeCompare(p.areaName||"zzz");return f!==0?f:h.friendlyName.localeCompare(p.friendlyName)})}_pickSelectedSpeaker(e){if(!e.length)return null;if(this._selectedEntityId){let s=e.find(c=>c.entityId===this._selectedEntityId);if(s)return s}let t=e.find(s=>s.isPlaying&&s.groupLeaderId===s.entityId),r=e.find(s=>s.isPlaying),n=e.find(s=>s.isPaused),a=t||r||n||e[0];return this._selectedEntityId=a.entityId,a}async _resolveConfigEntryId(e){if(this._resolvedConfigEntryId)return this._resolvedConfigEntryId;for(let r of e)if(r.configEntryId)return this._resolvedConfigEntryId=r.configEntryId,this._resolvedConfigEntryId;if(this._configEntryPromise)return this._configEntryPromise;this._configEntryPromise=(async()=>{try{let r=await this._hass?.callWS({type:"config_entries/get",domain:"music_assistant"});if(Array.isArray(r)&&r[0]?.entry_id)return this._resolvedConfigEntryId=r[0].entry_id,this._resolvedConfigEntryId}catch{}if(e[0]?.entityId)try{let r=await this._hass?.callWS({type:"config/entity_registry/get",entity_id:e[0].entityId});if(r?.config_entry_id)return this._resolvedConfigEntryId=r.config_entry_id,this._resolvedConfigEntryId}catch{}return null})();let t=await this._configEntryPromise;return this._configEntryPromise=null,t}async _callMaServiceWithResponse(e,t={},r=void 0){let n={type:"call_service",domain:"music_assistant",service:e,service_data:t,return_response:!0};r&&(n.target=r);let a=await this._hass.callWS(n);return a?.response??a}async _playItem(e,t="replace"){let r=this._discoverSpeakers(),n=this._pickSelectedSpeaker(r),a=bt(this._config,this._hass);if(!n||!e?.uri||!this._hass)return;he("light"),(t==="replace"||t==="play")&&(this._pendingClearTimer!==null&&window.clearTimeout(this._pendingClearTimer),this._pendingPlayback={uri:e.uri,title:e.name,image:e.image||"",speakerId:n.entityId,previousTitle:n.title||"",startedAt:Date.now()},this._pendingClearTimer=window.setTimeout(()=>{this._pendingClearTimer=null,this._clearPendingPlayback(),this._renderAll(!0)},1e4),this._renderHero(n,r,a,!0),this._activeTab==="search"?this._renderSearchResultsOnly():this._activeTab==="library"&&this._renderActivePanel());let s={entity_id:n.entityId,media_id:e.uri,enqueue:t};e.mediaType&&e.mediaType!=="all"&&(s.media_type=e.mediaType);try{await this._hass.callService("music_assistant","play_media",s);let c=t==="next"?"toast.queued_next":t==="add"?"toast.queued_add":"toast.playing";this._showToast(j(c,a,{title:e.name,player:n.friendlyName})),this._activeTab==="queue"&&window.setTimeout(()=>this._loadQueue(!0),800)}catch{this._clearPendingPlayback(),this._renderHero(n,r,a,!0),this._showToast(j("toast.play_error",a,{player:n.friendlyName}))}}async _runSearch(e=null){let t=(e!==null?e:this._searchQuery).trim();this._searchQuery=t;let r=bt(this._config,this._hass);if(!t){this._searchResults=[],this._searchHasRun=!1,this._searchLoading=!1,this._searchError="",this._renderSearchResultsOnly();return}let n=++this._searchRequestSeq;this._searchLoading=!0,this._searchError="",this._renderSearchResultsOnly();let a=this._discoverSpeakers(),s=await this._resolveConfigEntryId(a);if(n!==this._searchRequestSeq)return;if(!s){this._searchLoading=!1,this._searchError=j("search.error",r),this._renderSearchResultsOnly();return}let c={config_entry_id:s,name:t,limit:12,library_only:this._searchLibraryOnly};this._searchTypeFilter!=="all"&&(c.media_type=[this._searchTypeFilter]);try{let d=await this._callMaServiceWithResponse("search",c);if(n!==this._searchRequestSeq)return;this._searchResults=rs(d),this._searchHasRun=!0,this._searchLoading=!1,this._searchError="",this._recordRecentSearch(t)}catch{if(n!==this._searchRequestSeq)return;this._searchLoading=!1,this._searchError=j("search.error",r)}this._renderSearchResultsOnly()}async _loadLibrary(e=!1){if(!this._hass)return;let t=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`;if(!e&&this._libraryCache.has(t)){this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();return}this._libraryRetryTimer!==null&&(window.clearTimeout(this._libraryRetryTimer),this._libraryRetryTimer=null),e&&(this._libraryAutoRetries=0);let r=++this._libraryRequestSeq,n=bt(this._config,this._hass);this._libraryLoading=!0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._renderActivePanel();let a=this._discoverSpeakers(),s=await this._resolveConfigEntryId(a);if(r!==this._libraryRequestSeq)return;if(!s){if(this._libraryAutoRetries<2){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=j("library.error",n),this._libraryErrorMissingEntry=!0,this._renderActivePanel();return}let c={config_entry_id:s,media_type:this._libraryMediaType,limit:24};if(this._libraryFavoritesOnly){let d=this._hass?.services?.music_assistant?.get_library?.fields||{};"favorite"in d?c.favorite=!0:"favorites_only"in d?c.favorites_only=!0:c.favorite=!0}try{let d=await this._callMaServiceWithResponse("get_library",c);if(r!==this._libraryRequestSeq)return;let l=(Array.isArray(d?.items)?d.items:[]).map(u=>({uri:u?.uri||u?.item_id||"",name:u?.name||u?.uri||"",subtitle:Xt(u),mediaType:String(u?.media_type||this._libraryMediaType).toLowerCase(),image:Qt(u),favorite:u?.favorite===!0})).filter(u=>u.uri);this._libraryCache.set(t,l),this._libraryLoading=!1,this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0}catch(d){if(r!==this._libraryRequestSeq)return;console.warn("[mj-music-card] get_library failed:",d);let o=String(d?.code||""),l=String(d?.message||"");if(!(o==="invalid_format"||o==="service_validation_error"||l.includes("extra keys"))&&this._libraryAutoRetries<1){this._libraryAutoRetries+=1,this._libraryRetryTimer=window.setTimeout(()=>{this._libraryRetryTimer=null,this.isConnected&&this._activeTab==="library"&&this._loadLibrary(!1)},900);return}this._libraryLoading=!1,this._libraryError=j("library.error",n),this._libraryErrorMissingEntry=!1}this._renderActivePanel()}async _loadQueue(e=!1){let t=this._discoverSpeakers(),r=this._pickSelectedSpeaker(t);if(!r||!this._hass)return;let n=`${r.entityId}|${r.state}|${r.title}`;if(!e&&n===this._lastQueueKey&&this._queueData)return;this._lastQueueKey=n;let a=bt(this._config,this._hass);this._queueLoading=!0,this._queueError="",this._renderActivePanel();try{let s=await this._callMaServiceWithResponse("get_queue",{},{entity_id:r.entityId});this._queueData=s?.[r.entityId]||s||null,this._queueLoading=!1,this._queueError=""}catch{this._queueLoading=!1,this._queueError=j("queue.error",a)}this._renderActivePanel()}_syncProgressTicker(e){if(e&&e.isPlaying&&e.mediaDuration>0){this._activeProgressMeta={mediaDuration:e.mediaDuration,mediaPosition:e.mediaPosition,mediaPositionUpdatedAt:e.mediaPositionUpdatedAt},this._progressInterval===null&&(this._progressInterval=window.setInterval(()=>{if(!this._activeProgressMeta||this._isDraggingSlider)return;let t=this._activeProgressMeta.mediaPositionUpdatedAt?Math.max(0,(Date.now()-this._activeProgressMeta.mediaPositionUpdatedAt)/1e3):0,r=Math.min(this._activeProgressMeta.mediaDuration,Math.max(0,this._activeProgressMeta.mediaPosition+t)),n=Math.max(0,Math.min(100,r/this._activeProgressMeta.mediaDuration*100)),a=this.shadowRoot?.getElementById("hero-seek-slider"),s=this.shadowRoot?.getElementById("hero-elapsed");if(a){let c=Math.round(r);a.setAttribute("data-value",String(c)),a.setAttribute("aria-valuenow",String(c)),a.style.setProperty("--slider-pct",`${n.toFixed(1)}%`)}s&&(s.textContent=Ot(r))},1e3));return}this._activeProgressMeta=null,this._progressInterval!==null&&(window.clearInterval(this._progressInterval),this._progressInterval=null)}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let r=e.scrollLeft>4,n=e.scrollLeft+e.clientWidth<e.scrollWidth-4;e.classList.toggle("has-more-left",r),e.classList.toggle("has-more-right",n)};e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(t).observe(e),window.requestAnimationFrame(t)}_jumpToSpeakersTab(){let e=bt(this._config,this._hass);this._activeTab!=="speakers"&&(this._activeTab="speakers",this._renderTabs(e,!0),this._renderActivePanel())}_ensureShell(){this._shellMounted||(this._shellMounted=!0,this.shadowRoot.innerHTML=`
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
          --mdc-icon-size: 15px;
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
    `)}_attachImgFallbacks(e){e&&e.querySelectorAll("img[data-fallback-icon]").forEach(t=>{t.addEventListener("error",()=>{let r=t.getAttribute("src");r&&(Dt.size>150&&Dt.clear(),Dt.add(r));let n=t.getAttribute("data-fallback-icon")||"mdi:music-note",a=t.getAttribute("data-fallback-class")||"item-thumb-icon",s=document.createElement("span");s.className=a,s.innerHTML=`<ha-icon icon="${R(n)}"></ha-icon>`,t.replaceWith(s)})})}_renderAll(e=!1){this._ensureShell();let t=bt(this._config,this._hass),r=this._discoverSpeakers(),n=this._pickSelectedSpeaker(r);if(!n){this._syncProgressTicker(null),this.shadowRoot.getElementById("rooms-slot").innerHTML="",this.shadowRoot.getElementById("hero-slot").innerHTML=`<div class="status-msg">${R(j("player.no_players",t))}</div>`,this.shadowRoot.getElementById("tabs-slot").innerHTML="",this.shadowRoot.getElementById("panel-slot").innerHTML="";return}if(this._pendingPlayback&&this._pendingPlayback.speakerId===n.entityId&&n.isPlaying&&n.title&&(n.title!==this._pendingPlayback.previousTitle||Date.now()-this._pendingPlayback.startedAt>1800)&&this._clearPendingPlayback(),this._pendingGroupPeers.size>0){let a=Date.now(),s=new Set(n.groupMembers.length>0?n.groupMembers:[n.entityId]);for(let[c,d]of Array.from(this._pendingGroupPeers.entries()))(s.has(c)===d.targetInGroup||a-d.startedAt>8e3)&&this._pendingGroupPeers.delete(c)}if(this._renderRooms(r,n,e),this._renderHero(n,r,t,e),this._renderTabs(t,e),this._syncProgressTicker(n),e||this._activeTab==="speakers"||this._activeTab==="library"&&this._libraryError&&this._libraryErrorMissingEntry)if(this._activeTab==="library"){let a=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,s=!!(this._resolvedConfigEntryId||r.some(c=>c.configEntryId));this._libraryError&&this._libraryErrorMissingEntry&&s&&!this._libraryLoading?(this._libraryError="",this._libraryErrorMissingEntry=!1,this._libraryAutoRetries=0,this._loadLibrary(!1)):!this._libraryCache.has(a)&&!this._libraryLoading&&!this._libraryError?this._loadLibrary(!1):e&&this._renderActivePanel()}else if(this._activeTab==="queue")this._loadQueue(!1),this._renderActivePanel();else if(this._activeTab==="speakers"){let a=Array.from(this._pendingGroupPeers.keys()).sort().join(","),s=`${this._reorderMode?1:0}|${a}|${r.map(c=>`${c.entityId}:${c.state}:${c.volumePercent}:${c.isMuted?1:0}:${c.groupMembers.join(",")}`).join("|")}`;(e||s!==this._lastSpeakersSig)&&(this._lastSpeakersSig=s,this._renderActivePanel())}else e&&this._renderActivePanel()}_renderRooms(e,t,r){let n=new Map,a=new Set;for(let l of e)if(l.groupMembers.length>1){let u=l.groupMembers[0];n.set(u,l.groupMembers.length);for(let h of l.groupMembers)h!==u&&a.add(h)}let s=e.map(l=>`${l.entityId}:${l.entityId===t.entityId?1:0}:${l.isPlaying?1:0}:${n.get(l.entityId)||0}:${a.has(l.entityId)?1:0}`).join("|");if(!r&&s===this._lastRoomsSig)return;this._lastRoomsSig=s;let c=this.shadowRoot.getElementById("rooms-slot"),d=c.querySelector(".rooms-strip")?.scrollLeft||0;c.innerHTML=`
      <div class="rooms-strip">
        ${e.map(l=>{let u=l.entityId===t.entityId,h=n.get(l.entityId)||0,p=a.has(l.entityId),g=h>1||p;return`
              <button
                type="button"
                class="room-chip ${u?"selected":""} ${l.isPlaying?"playing":""} ${g&&!u?"grouped-member":""}"
                data-speaker-id="${R(l.entityId)}"
              >
                ${l.isPlaying?'<span class="room-dot"></span>':`<ha-icon icon="${R(l.icon)}"></ha-icon>`}
                <span>${R(l.friendlyName)}</span>
                ${h>1?`<span class="room-group-badge">+${h-1}</span>`:p?'<ha-icon class="room-link-icon" icon="mdi:link-variant"></ha-icon>':""}
              </button>
            `}).join("")}
      </div>
    `;let o=c.querySelector(".rooms-strip");o&&(d>0&&(o.scrollLeft=d),this._bindHorizontalOverflowFade(o)),c.querySelectorAll(".room-chip").forEach(l=>{l.addEventListener("click",()=>{let u=l.getAttribute("data-speaker-id");if(!(!u||u===this._selectedEntityId)){he("selection"),this._selectedEntityId=u;try{window.localStorage.setItem(Hi,u)}catch{}this._lastQueueKey="",this._queueData=null,this._renderAll(!0)}})})}_renderHero(e,t,r,n){let a=this._pendingPlayback&&this._pendingPlayback.speakerId===e.entityId,s=!!(a||e.isBuffering),c=e.isPlaying&&e.mediaPositionUpdatedAt?Math.max(0,(Date.now()-e.mediaPositionUpdatedAt)/1e3):0,d=e.mediaDuration>0?Math.min(e.mediaDuration,Math.max(0,e.mediaPosition+c)):0,o=e.mediaDuration>0?Math.max(0,Math.min(100,d/e.mediaDuration*100)):0,l=new Map(t.map(L=>[L.entityId,L.friendlyName])),u=e.groupMembers.length>1?e.groupMembers.map(L=>l.get(L)||en(L)).filter(Boolean):[],h=[e.entityId,e.state,e.title,e.artist,e.album,e.pictureUrl,e.volumePercent,e.isMuted?1:0,e.shuffle?1:0,e.repeat,u.join("+"),Math.round(e.mediaDuration),Math.floor(d/5),a?this._pendingPlayback.uri:"",r].join("|");if(!n&&h===this._lastHeroSig)return;this._lastHeroSig=h;let p=a?j("player.loading_track",r,{title:this._pendingPlayback.title}):e.isBuffering?j("player.buffering",r):e.isPlaying?j("player.playing",r):e.isPaused?j("player.paused",r):e.state==="off"?j("player.off",r):j("player.idle",r),g=a?this._pendingPlayback.title:e.title||e.friendlyName,m=a&&this._pendingPlayback.image||e.pictureUrl,f=[e.artist,e.album].filter(Boolean).join(" \xB7 ")||e.friendlyName,b=e.isMuted?"mdi:volume-off":e.volumePercent<=35?"mdi:volume-low":e.volumePercent<=70?"mdi:volume-medium":"mdi:volume-high",y=e.repeat==="one"?"mdi:repeat-once":"mdi:repeat",v=e.supportsTurnOff&&e.state!=="off"&&!e.isUnavailable,_=is(this._hass,this._config),w=this.shadowRoot.getElementById("hero-slot");w.innerHTML=`
      <div class="hero-box">
        ${s?'<div class="hero-loading-bar"><div class="hero-loading-bar-inner"></div></div>':""}
        <div class="hero-top">
          <div class="hero-main-click" id="hero-more-info" role="button" tabindex="0" aria-label="${R(j("player.more_info",r))}">
            <span class="hero-art-slot">
              ${m?`<img class="hero-art" src="${R(m)}" alt="" data-fallback-icon="${R(e.icon)}" data-fallback-class="hero-art-fallback" />`:`<span class="hero-art-fallback"><ha-icon icon="${R(e.icon)}"></ha-icon></span>`}
            </span>
            <div class="hero-info">
              <div class="hero-title">${R(g)}</div>
              <div class="hero-subtitle">${R(f)}</div>
              <div class="hero-status-row">
                <span class="hero-pill ${e.isPlaying||s?"":"hero-pill-muted"}">${R(p)}</span>
                ${u.length>1?`
                      <button type="button" class="hero-pill hero-pill-btn" id="hero-group-pill" aria-label="${R(j("player.manage_group",r))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        <span>${R(u.join(" + "))}</span>
                      </button>
                    `:""}
              </div>
            </div>
          </div>
          <div class="hero-top-actions">
            ${_?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-open-ma-btn" aria-label="${R(j("player.open_ma",r))}" title="${R(j("player.open_ma",r))}">
                    <ha-icon icon="mdi:open-in-new"></ha-icon>
                  </button>
                `:""}
            ${v?`
                  <button type="button" class="ctrl-btn ghost sm" id="hero-power-btn" aria-label="${R(j("player.power_off",r))}" title="${R(j("player.power_off",r))}">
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
                  style="--slider-pct:${o.toFixed(1)}%;"
                >
                  <div class="mj-slider-rail"><div class="mj-slider-fill"></div></div>
                  <div class="mj-slider-thumb"></div>
                </div>
                <div class="seek-times">
                  <span id="hero-elapsed">${Ot(d)}</span>
                  <span>${Ot(e.mediaDuration)}</span>
                </div>
              </div>
            `:""}
        <div class="transport-row">
          ${e.supportsShuffle?`
                <button type="button" class="ctrl-btn ghost ${e.shuffle?"active":""}" id="hero-shuffle-btn" aria-label="${R(j("player.shuffle",r))}">
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `:""}
          ${e.supportsPrev?`
                <button type="button" class="ctrl-btn" id="hero-prev-btn" aria-label="${R(j("player.previous",r))}">
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `:""}
          <button type="button" class="ctrl-btn play-primary" id="hero-play-btn" aria-label="${R(j("player.play_pause",r))}">
            ${s?'<span class="mj-spin"></span>':`<ha-icon icon="${e.isPlaying?"mdi:pause":"mdi:play"}"></ha-icon>`}
          </button>
          ${e.supportsNext?`
                <button type="button" class="ctrl-btn" id="hero-next-btn" aria-label="${R(j("player.next",r))}">
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `:""}
          ${e.supportsRepeat?`
                <button type="button" class="ctrl-btn ghost ${e.repeat!=="off"?"active":""}" id="hero-repeat-btn" aria-label="${R(j("player.repeat",r))}">
                  <ha-icon icon="${y}"></ha-icon>
                </button>
              `:""}
        </div>
        ${e.supportsVolume?`
              <div class="volume-row">
                <button type="button" class="ctrl-btn sm ${e.isMuted?"muted":"ghost"}" id="hero-mute-btn" aria-label="${R(j("player.mute",r))}">
                  <ha-icon icon="${b}"></ha-icon>
                </button>
                <div
                  class="mj-slider-track"
                  id="hero-volume-slider"
                  role="slider"
                  tabindex="0"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${e.volumePercent}"
                  aria-label="${R(j("player.volume",r))}"
                  data-value="${e.volumePercent}"
                  style="--slider-pct:${e.volumePercent}%;--slider-ratio:${(e.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="volume-pct" id="hero-volume-pct">${e.volumePercent}%</span>
                ${e.supportsGrouping&&t.length>1?`
                      <button type="button" class="ctrl-btn sm ghost ${u.length>1?"active":""}" id="hero-group-btn" aria-label="${R(j("player.manage_group",r))}">
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${u.length>1?`<span class="btn-count-dot">${u.length}</span>`:""}
                      </button>
                    `:""}
              </div>
            `:""}
      </div>
    `,this._attachImgFallbacks(w),w.querySelector("#hero-open-ma-btn")?.addEventListener("click",()=>{_&&(he("selection"),window.history.pushState(null,"",_),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})))}),w.querySelector("#hero-group-pill")?.addEventListener("click",L=>{L.stopPropagation(),he("selection"),this._jumpToSpeakersTab()}),w.querySelector("#hero-group-btn")?.addEventListener("click",()=>{he("selection"),this._jumpToSpeakersTab()}),w.querySelector("#hero-power-btn")?.addEventListener("click",()=>{he("light"),this._hass?.callService("media_player","turn_off",{entity_id:e.entityId})}),w.querySelector("#hero-more-info")?.addEventListener("click",L=>{L.target.closest("button")||(he("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0})))}),w.querySelector("#hero-play-btn")?.addEventListener("click",()=>{he("light"),this._hass?.callService("media_player","media_play_pause",{entity_id:e.entityId})}),w.querySelector("#hero-prev-btn")?.addEventListener("click",()=>{he("light"),this._hass?.callService("media_player","media_previous_track",{entity_id:e.entityId})}),w.querySelector("#hero-next-btn")?.addEventListener("click",()=>{he("light"),this._hass?.callService("media_player","media_next_track",{entity_id:e.entityId})}),w.querySelector("#hero-shuffle-btn")?.addEventListener("click",()=>{he("light"),this._hass?.callService("media_player","shuffle_set",{entity_id:e.entityId,shuffle:!e.shuffle})}),w.querySelector("#hero-repeat-btn")?.addEventListener("click",()=>{he("light");let L=e.repeat==="off"?"all":e.repeat==="all"?"one":"off";this._hass?.callService("media_player","repeat_set",{entity_id:e.entityId,repeat:L})}),w.querySelector("#hero-mute-btn")?.addEventListener("click",()=>{he("light"),this._hass?.callService("media_player","volume_mute",{entity_id:e.entityId,is_volume_muted:!e.isMuted})});let k=w.querySelector("#hero-seek-slider"),$=w.querySelector("#hero-elapsed");Vi(k,{min:0,max:Math.max(1,Math.round(e.mediaDuration)),disabled:!e.supportsSeek,onDragStart:()=>{this._isDraggingSlider=!0},onInput:L=>{$&&($.textContent=Ot(L))},onCommit:L=>{this._hass?.callService("media_player","media_seek",{entity_id:e.entityId,seek_position:Number(L)})},onDragEnd:()=>{this._isDraggingSlider=!1}});let A=w.querySelector("#hero-volume-slider"),C=w.querySelector("#hero-volume-pct"),M=L=>{let P=Math.max(0,Math.min(1,Number(L)/100));this._hass?.callService("media_player","volume_set",{entity_id:e.entityId,volume_level:Number(P.toFixed(2))})};Vi(A,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:L=>{C&&(C.textContent=`${L}%`),this._volumeCommitTimer===null&&(this._volumeCommitTimer=window.setTimeout(()=>{this._volumeCommitTimer=null,M(Number(A.getAttribute("data-value")??L))},120))},onCommit:L=>{this._volumeCommitTimer!==null&&(window.clearTimeout(this._volumeCommitTimer),this._volumeCommitTimer=null),M(L)},onDragEnd:()=>{this._isDraggingSlider=!1}})}_renderTabs(e,t){let r=`${this._activeTab}|${e}`;if(!t&&r===this._lastTabsSig)return;this._lastTabsSig=r;let n=[{id:"library",icon:"mdi:music-box-multiple-outline",label:j("tabs.library",e)},{id:"search",icon:"mdi:magnify",label:j("tabs.search",e)},{id:"speakers",icon:"mdi:speaker-multiple",label:j("tabs.speakers",e)},{id:"queue",icon:"mdi:playlist-play",label:j("tabs.queue",e)}],a=this.shadowRoot.getElementById("tabs-slot");a.innerHTML=`
      <div class="tabs-bar">
        ${n.map(s=>`
              <button
                type="button"
                class="tab-btn ${this._activeTab===s.id?"active":""}"
                data-tab="${s.id}"
              >
                <ha-icon icon="${s.icon}"></ha-icon>
                <span>${R(s.label)}</span>
              </button>
            `).join("")}
      </div>
    `,a.querySelectorAll(".tab-btn").forEach(s=>{s.addEventListener("click",()=>{let c=s.getAttribute("data-tab");!c||c===this._activeTab||(he("selection"),this._activeTab=c,c!=="speakers"&&(this._reorderMode=!1),this._renderTabs(e,!0),c==="library"?this._loadLibrary(!1):c==="queue"?this._loadQueue(!0):this._renderActivePanel())})})}_renderActivePanel(){let e=this.shadowRoot.getElementById("panel-slot");if(!e)return;let t=bt(this._config,this._hass);this._activeTab==="search"?this._renderSearchTab(e,t):this._activeTab==="library"?this._renderLibraryTab(e,t):this._activeTab==="speakers"?this._renderSpeakersTab(e,t):this._activeTab==="queue"&&this._renderQueueTab(e,t)}_renderSearchTab(e,t){let r=[{id:"all",label:j("type.all",t)},{id:"track",label:j("type.track",t)},{id:"album",label:j("type.album",t)},{id:"artist",label:j("type.artist",t)},{id:"playlist",label:j("type.playlist",t)},{id:"radio",label:j("type.radio",t)},{id:"podcast",label:j("type.podcast",t)}];e.innerHTML=`
      <div class="panel-flex">
        <div class="search-bar">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="search-input"
            id="music-search-input"
            value="${R(this._searchQuery)}"
            placeholder="${R(j("search.placeholder",t))}"
            autocomplete="off"
          />
          <button type="button" class="mini-action-btn" id="music-search-clear" style="${this._searchQuery?"":"display:none;"}" aria-label="${R(j("search.clear",t))}">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <button type="button" class="mini-action-btn play" id="music-search-submit" aria-label="${R(j("search.button",t))}">
            <ha-icon icon="mdi:arrow-right"></ha-icon>
          </button>
        </div>
        <div class="filter-row" id="search-filters">
          ${r.map(s=>`
                <button type="button" class="filter-chip ${this._searchTypeFilter===s.id?"active":""}" data-search-type="${s.id}">
                  ${R(s.label)}
                </button>
              `).join("")}
          <button type="button" class="filter-chip ${this._searchLibraryOnly?"active":""}" id="search-lib-only-btn">
            <ha-icon icon="${this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"}"></ha-icon>
            <span>${R(j("search.library_only",t))}</span>
          </button>
        </div>
        <div class="panel-scroll" id="search-results-slot"></div>
      </div>
    `;let n=e.querySelector("#music-search-input"),a=e.querySelector("#music-search-clear");this._bindHorizontalOverflowFade(e.querySelector("#search-filters")),n?.addEventListener("input",()=>{this._searchQuery=n.value,a&&(a.style.display=this._searchQuery?"":"none"),this._searchDebounceTimer!==null&&window.clearTimeout(this._searchDebounceTimer),this._searchQuery.trim().length>=2?this._searchDebounceTimer=window.setTimeout(()=>{this._searchDebounceTimer=null,this._runSearch(n.value)},450):this._searchQuery.trim()||this._runSearch("")}),n?.addEventListener("keydown",s=>{s.key==="Enter"&&(s.preventDefault(),this._searchDebounceTimer!==null&&(window.clearTimeout(this._searchDebounceTimer),this._searchDebounceTimer=null),this._runSearch(n.value))}),a?.addEventListener("click",()=>{he("selection"),n&&(n.value="",n.focus()),this._runSearch("")}),e.querySelector("#music-search-submit")?.addEventListener("click",()=>{he("selection"),this._runSearch(n?n.value:this._searchQuery)}),e.querySelectorAll("[data-search-type]").forEach(s=>{s.addEventListener("click",()=>{let c=s.getAttribute("data-search-type");!c||c===this._searchTypeFilter||(he("selection"),this._searchTypeFilter=c,e.querySelectorAll("[data-search-type]").forEach(d=>{d.classList.toggle("active",d.getAttribute("data-search-type")===c)}),this._searchQuery.trim()&&this._runSearch(this._searchQuery))})}),e.querySelector("#search-lib-only-btn")?.addEventListener("click",s=>{he("selection"),this._searchLibraryOnly=!this._searchLibraryOnly;let c=s.currentTarget;c.classList.toggle("active",this._searchLibraryOnly);let d=c.querySelector("ha-icon");d&&d.setAttribute("icon",this._searchLibraryOnly?"mdi:check":"mdi:bookshelf"),this._searchQuery.trim()&&this._runSearch(this._searchQuery)}),this._renderSearchResultsOnly()}_renderSearchResultsOnly(){let e=this.shadowRoot?.getElementById("search-results-slot");if(!e)return;let t=bt(this._config,this._hass);if(this._searchLoading){e.innerHTML=`<div class="status-msg">${R(j("search.loading",t))}</div>`;return}if(this._searchError){e.innerHTML=`<div class="status-msg">${R(this._searchError)}</div>`;return}if(!this._searchHasRun){this._recentSearches.length>0?(e.innerHTML=`
          <div class="recent-box">
            <div class="recent-header">
              <span>${R(j("search.recent_title",t))}</span>
              <button type="button" class="text-link-btn" id="clear-recent-btn">${R(j("search.clear_recent",t))}</button>
            </div>
            <div class="recent-chips">
              ${this._recentSearches.map(n=>`
                    <button type="button" class="filter-chip" data-recent-query="${R(n)}">
                      <ha-icon icon="mdi:history"></ha-icon>
                      <span>${R(n)}</span>
                    </button>
                  `).join("")}
            </div>
          </div>
        `,e.querySelector("#clear-recent-btn")?.addEventListener("click",()=>{he("selection"),this._recentSearches=[],Yt(zi,[]),this._renderSearchResultsOnly()}),e.querySelectorAll("[data-recent-query]").forEach(n=>{n.addEventListener("click",()=>{let a=n.getAttribute("data-recent-query")||"";if(!a)return;he("selection");let s=this.shadowRoot?.getElementById("music-search-input"),c=this.shadowRoot?.getElementById("music-search-clear");s&&(s.value=a),c&&(c.style.display=""),this._runSearch(a)})})):e.innerHTML=`<div class="status-msg">${R(j("search.empty_prompt",t))}</div>`;return}if(this._searchResults.length===0){e.innerHTML=`<div class="status-msg">${R(j("search.no_results",t))}</div>`;return}let r=this._pendingPlayback?.uri||"";e.innerHTML=`
      <div class="results-list">
        ${this._searchResults.map((n,a)=>{let s=j(`badge.${n.mediaType}`,t),c=Wi(n.mediaType),d=!!(r&&r===n.uri);return`
              <div class="result-row ${d?"is-loading":""}">
                <div class="result-main" data-play-idx="${a}">
                  ${n.image?`<img class="item-thumb" src="${R(n.image)}" alt="" data-fallback-icon="${c}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${c}"></ha-icon></span>`}
                  <div class="item-text">
                    <div class="item-title">${R(n.name)}</div>
                    <div class="item-sub">
                      <span class="type-tag">${R(s)}</span>
                      ${n.subtitle?`<span>${R(n.subtitle)}</span>`:""}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <button type="button" class="mini-action-btn play" data-action-idx="${a}" data-enqueue="replace" aria-label="${R(j("action.play_now",t))}">
                    ${d?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="next" aria-label="${R(j("action.play_next",t))}">
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${a}" data-enqueue="add" aria-label="${R(j("action.add_queue",t))}">
                    <ha-icon icon="mdi:playlist-plus"></ha-icon>
                  </button>
                </div>
              </div>
            `}).join("")}
      </div>
    `,this._attachImgFallbacks(e),e.querySelectorAll("[data-play-idx]").forEach(n=>{n.addEventListener("click",()=>{let a=this._searchResults[Number(n.getAttribute("data-play-idx"))];a&&this._playItem(a,"replace")})}),e.querySelectorAll("[data-action-idx]").forEach(n=>{n.addEventListener("click",a=>{a.stopPropagation();let s=this._searchResults[Number(n.getAttribute("data-action-idx"))],c=n.getAttribute("data-enqueue")||"replace";s&&this._playItem(s,c)})})}_renderLibraryTab(e,t){let r=[{id:"playlist",label:j("type.playlist",t),icon:"mdi:playlist-music"},{id:"radio",label:j("type.radio",t),icon:"mdi:radio"},{id:"album",label:j("type.album",t),icon:"mdi:album"},{id:"track",label:j("type.track",t),icon:"mdi:music-note"},{id:"artist",label:j("type.artist",t),icon:"mdi:account-music"},{id:"podcast",label:j("type.podcast",t),icon:"mdi:podcast"}],n=`${this._libraryMediaType}:${this._libraryFavoritesOnly?1:0}`,a=this._libraryCache.get(n)||[],s=this._pendingPlayback?.uri||"",c="";this._libraryLoading?c=`<div class="status-msg">${R(j("library.loading",t))}</div>`:this._libraryError?c=`
        <div class="retry-wrap">
          <div class="status-msg" style="padding:0;">${R(this._libraryError)}</div>
          <button type="button" class="filter-chip active" id="lib-retry-btn">
            <ha-icon icon="mdi:refresh"></ha-icon>
            <span>${R(j("library.retry",t))}</span>
          </button>
        </div>
      `:a.length===0?c=`<div class="status-msg">${R(j("library.empty",t))}</div>`:this._libraryViewMode==="list"?c=`
        <div class="results-list" style="margin-top:4px;">
          ${a.map((m,f)=>{let b=Wi(m.mediaType),y=!!(s&&s===m.uri);return`
                <div class="result-row ${y?"is-loading":""}">
                  <div class="result-main" data-lib-idx="${f}">
                    ${m.image?`<img class="item-thumb" src="${R(m.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="item-thumb-icon" />`:`<span class="item-thumb-icon"><ha-icon icon="${b}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${R(m.name)}</div>
                      ${m.subtitle?`<div class="item-sub">${R(m.subtitle)}</div>`:""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${f}" data-enqueue="replace" aria-label="${R(j("action.play_now",t))}">
                      ${y?'<span class="mj-spin-green"></span>':'<ha-icon icon="mdi:play"></ha-icon>'}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="next" aria-label="${R(j("action.play_next",t))}">
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${f}" data-enqueue="add" aria-label="${R(j("action.add_queue",t))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                </div>
              `}).join("")}
        </div>
      `:c=`
        <div class="library-grid">
          ${a.map((m,f)=>{let b=Wi(m.mediaType),y=!!(s&&s===m.uri);return`
                <div class="lib-tile ${y?"is-loading":""}" data-lib-idx="${f}">
                  <div class="lib-art-box">
                    ${m.image?`<img src="${R(m.image)}" alt="" data-fallback-icon="${b}" data-fallback-class="lib-fallback" />`:`<ha-icon icon="${b}"></ha-icon>`}
                    ${y?'<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>':""}
                    <button type="button" class="lib-queue-btn" data-lib-queue-idx="${f}" aria-label="${R(j("action.add_queue",t))}">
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
      `;let d=this._libraryViewMode==="grid"?j("library.view_list",t):j("library.view_grid",t),o=this._libraryViewMode==="grid"?"mdi:view-list":"mdi:view-grid",l=j("library.favorites",t),u=e.querySelector("#lib-panel-root");if(!u||u.getAttribute("data-lang")!==t){e.innerHTML=`
        <div class="panel-flex" id="lib-panel-root" data-lang="${R(t)}">
          <div class="lib-toolbar">
            <div class="filter-row" id="lib-filter-row">
              ${r.map(f=>`
                    <button type="button" class="filter-chip ${this._libraryMediaType===f.id?"active":""}" data-lib-type="${f.id}">
                      <ha-icon icon="${f.icon}"></ha-icon>
                      <span>${R(f.label)}</span>
                    </button>
                  `).join("")}
            </div>
            <div class="lib-toolbar-actions">
              <button
                type="button"
                class="mini-action-btn ${this._libraryFavoritesOnly?"fav-active":""}"
                id="lib-fav-btn"
                aria-pressed="${this._libraryFavoritesOnly?"true":"false"}"
                aria-label="${R(l)}"
                title="${R(l)}"
              >
                <ha-icon icon="${this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline"}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-view-toggle-btn" aria-label="${R(d)}" title="${R(d)}">
                <ha-icon icon="${o}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${R(j("library.refresh",t))}" title="${R(j("library.refresh",t))}">
                <ha-icon icon="mdi:refresh"></ha-icon>
              </button>
            </div>
          </div>
          <div class="panel-scroll" id="lib-body-slot"></div>
        </div>
      `,u=e.querySelector("#lib-panel-root");let m=u?.querySelector("#lib-filter-row");m&&this._bindHorizontalOverflowFade(m),u?.querySelectorAll("[data-lib-type]").forEach(f=>{f.addEventListener("click",()=>{let b=f.getAttribute("data-lib-type");!b||b===this._libraryMediaType||(he("selection"),this._libraryMediaType=b,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1))})}),u?.querySelector("#lib-fav-btn")?.addEventListener("click",()=>{he("selection"),this._libraryFavoritesOnly=!this._libraryFavoritesOnly,this._libraryAutoRetries=0,this._libraryError="",this._libraryErrorMissingEntry=!1,this._loadLibrary(!1)}),u?.querySelector("#lib-view-toggle-btn")?.addEventListener("click",()=>{he("selection"),this._libraryViewMode=this._libraryViewMode==="grid"?"list":"grid";try{window.localStorage.setItem(Jr,this._libraryViewMode)}catch{}this._renderActivePanel()}),u?.querySelector("#lib-refresh-btn")?.addEventListener("click",()=>{he("selection"),this._loadLibrary(!0)})}else{u.querySelectorAll("[data-lib-type]").forEach(b=>{b.classList.toggle("active",b.getAttribute("data-lib-type")===this._libraryMediaType)});let m=u.querySelector("#lib-fav-btn");if(m){m.classList.toggle("fav-active",this._libraryFavoritesOnly),m.setAttribute("aria-pressed",this._libraryFavoritesOnly?"true":"false");let b=m.querySelector("ha-icon");b&&b.setAttribute("icon",this._libraryFavoritesOnly?"mdi:heart":"mdi:heart-outline")}let f=u.querySelector("#lib-view-toggle-btn");if(f){f.setAttribute("aria-label",d),f.setAttribute("title",d);let b=f.querySelector("ha-icon");b&&b.setAttribute("icon",o)}}let h=u?.querySelector("#lib-body-slot");if(!h)return;let g=(h.getAttribute("data-cache-key")||"")===n?h.scrollTop:0;h.setAttribute("data-cache-key",n),h.innerHTML=c,h.scrollTop=g,this._attachImgFallbacks(h),h.querySelector("#lib-retry-btn")?.addEventListener("click",()=>{he("selection"),this._loadLibrary(!0)}),h.querySelectorAll("[data-lib-idx]").forEach(m=>{m.addEventListener("click",()=>{let f=a[Number(m.getAttribute("data-lib-idx"))];f&&this._playItem(f,"replace")})}),h.querySelectorAll("[data-lib-action-idx]").forEach(m=>{m.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(m.getAttribute("data-lib-action-idx"))],y=m.getAttribute("data-enqueue")||"replace";b&&this._playItem(b,y)})}),h.querySelectorAll("[data-lib-queue-idx]").forEach(m=>{m.addEventListener("click",f=>{f.stopPropagation();let b=a[Number(m.getAttribute("data-lib-queue-idx"))];b&&this._playItem(b,"add")})})}_moveSpeakerOrder(e,t,r){let n=t+r;if(n<0||n>=e.length)return;let a=e.map(c=>c.entityId),[s]=a.splice(t,1);a.splice(n,0,s),this._customSpeakerOrder=a,Yt(Fi,a),he("selection"),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}_renderSpeakersTab(e,t){let r=this._discoverSpeakers(),n=this._pickSelectedSpeaker(r);if(!n){e.innerHTML="";return}let a=n.groupLeaderId||n.entityId,s=new Set(n.groupMembers.length>0?n.groupMembers:[n.entityId]);e.innerHTML=`
      <div class="panel-flex">
        <div class="speakers-toolbar">
          <div class="speaker-hint">${R(j("speakers.group_hint",t,{name:n.friendlyName}))}</div>
          <div class="speakers-toolbar-actions">
            ${this._reorderMode&&this._customSpeakerOrder.length>0?`
                  <button type="button" class="filter-chip" id="speakers-reset-order-btn">
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${R(j("speakers.reorder_reset",t))}</span>
                  </button>
                `:""}
            ${r.length>1?`
                  <button type="button" class="filter-chip ${this._reorderMode?"active":""}" id="speakers-reorder-btn">
                    <ha-icon icon="${this._reorderMode?"mdi:check":"mdi:sort"}"></ha-icon>
                    <span>${R(j(this._reorderMode?"speakers.reorder_done":"speakers.reorder",t))}</span>
                  </button>
                `:""}
          </div>
        </div>
        <div class="panel-scroll">
          <div class="speakers-list" style="margin-top:0;">
        ${r.map((c,d)=>{let o=c.entityId===a,l=o||s.has(c.entityId),u=this._pendingGroupPeers.has(c.entityId),h=!this._reorderMode&&n.isActive&&c.entityId!==n.entityId&&!c.isUnavailable,p=!this._reorderMode&&!u&&n.supportsGrouping&&c.supportsGrouping&&!o&&!c.isUnavailable;return`
              <div class="speaker-row ${l?"in-group":""} ${u?"is-pending":""}">
                <div class="speaker-row-top">
                  <button
                    type="button"
                    class="speaker-toggle"
                    data-group-id="${R(c.entityId)}"
                    data-group-name="${R(c.friendlyName)}"
                    data-in-group="${l?"1":"0"}"
                    ${p?"":"disabled"}
                  >
                    ${n.supportsGrouping&&c.supportsGrouping?`<span class="check-box ${l&&!u?"checked":""}">${u?'<span class="mj-spin-green"></span>':`<ha-icon icon="${l?"mdi:check":"mdi:plus"}"></ha-icon>`}</span>`:`<span class="check-box"><ha-icon icon="${R(c.icon)}"></ha-icon></span>`}
                    <div class="item-text">
                      <div class="item-title">${R(c.friendlyName)}</div>
                      <div class="item-sub">
                        ${o?`<span class="type-tag">${R(j("speakers.main",t))}</span>`:""}
                        <span>${R(c.title||(c.isPlaying?j("player.playing",t):j("player.idle",t)))}</span>
                      </div>
                    </div>
                  </button>
                  ${this._reorderMode?`
                        <div class="row-actions">
                          <button type="button" class="mini-action-btn" data-move-idx="${d}" data-move-dir="-1" ${d===0?"disabled":""} aria-label="${R(j("speakers.move_up",t))}">
                            <ha-icon icon="mdi:arrow-up"></ha-icon>
                          </button>
                          <button type="button" class="mini-action-btn" data-move-idx="${d}" data-move-dir="1" ${d===r.length-1?"disabled":""} aria-label="${R(j("speakers.move_down",t))}">
                            <ha-icon icon="mdi:arrow-down"></ha-icon>
                          </button>
                        </div>
                      `:h?`
                          <button
                            type="button"
                            class="transfer-btn"
                            data-transfer-id="${R(c.entityId)}"
                            data-transfer-name="${R(c.friendlyName)}"
                          >
                            <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                            <span>${R(j("speakers.move_here",t))}</span>
                          </button>
                        `:""}
                </div>
                ${!this._reorderMode&&c.supportsVolume&&!c.isUnavailable?`
                      <div class="volume-row">
                        <div
                          class="mj-slider-track speaker-vol-slider"
                          role="slider"
                          tabindex="0"
                          aria-valuemin="0"
                          aria-valuemax="100"
                          aria-valuenow="${c.volumePercent}"
                          aria-label="${R(c.friendlyName)}"
                          data-vol-id="${R(c.entityId)}"
                          data-value="${c.volumePercent}"
                          style="--slider-pct:${c.volumePercent}%;--slider-ratio:${(c.volumePercent/100).toFixed(4)};"
                        >
                          <div class="mj-slider-rail">
                            <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                          </div>
                        </div>
                        <span class="volume-pct">${c.volumePercent}%</span>
                      </div>
                    `:""}
              </div>
            `}).join("")}
          </div>
        </div>
      </div>
    `,e.querySelector("#speakers-reorder-btn")?.addEventListener("click",()=>{he("selection"),this._reorderMode=!this._reorderMode,this._lastSpeakersSig="",this._renderActivePanel()}),e.querySelector("#speakers-reset-order-btn")?.addEventListener("click",()=>{he("selection"),this._customSpeakerOrder=[],Yt(Fi,[]),this._lastRoomsSig="",this._lastSpeakersSig="",this._renderAll(!0)}),e.querySelectorAll("[data-move-idx]").forEach(c=>{c.addEventListener("click",()=>{let d=Number(c.getAttribute("data-move-idx")),o=Number(c.getAttribute("data-move-dir"));this._moveSpeakerOrder(r,d,o)})}),e.querySelectorAll(".speaker-toggle:not([disabled])").forEach(c=>{c.addEventListener("click",()=>{let d=c.getAttribute("data-group-id"),o=c.getAttribute("data-group-name")||d,l=c.getAttribute("data-in-group")==="1";if(!d||!this._hass||this._pendingGroupPeers.has(d))return;he("light"),this._pendingGroupPeers.set(d,{targetInGroup:!l,startedAt:Date.now()}),this._lastSpeakersSig="",this._renderActivePanel();let u=l?this._hass.callService("media_player","unjoin",{entity_id:d}):this._hass.callService("media_player","join",{entity_id:a,group_members:[d]});Promise.resolve(u).catch(()=>{this._pendingGroupPeers.delete(d),this._lastSpeakersSig="",this._renderActivePanel(),this._showToast(j("speakers.group_error",t,{name:o}))})})}),e.querySelectorAll(".transfer-btn").forEach(c=>{c.addEventListener("click",async d=>{d.stopPropagation();let o=c.getAttribute("data-transfer-id"),l=c.getAttribute("data-transfer-name")||o;if(!(!o||!this._hass)){he("medium");try{await this._hass.callService("music_assistant","transfer_queue",{entity_id:o,source_player:n.entityId,auto_play:!0}),this._selectedEntityId=o;try{window.localStorage.setItem(Hi,o)}catch{}this._showToast(j("speakers.transfer_ok",t,{name:l})),this._renderAll(!0)}catch{this._showToast(j("speakers.transfer_error",t,{name:l}))}}})}),e.querySelectorAll(".speaker-vol-slider").forEach(c=>{let d=c.getAttribute("data-vol-id"),o=c.parentElement?.querySelector(".volume-pct"),l=null,u=h=>{let p=Math.max(0,Math.min(1,Number(h)/100));this._hass?.callService("media_player","volume_set",{entity_id:d,volume_level:Number(p.toFixed(2))})};Vi(c,{min:0,max:100,onDragStart:()=>{this._isDraggingSlider=!0},onInput:h=>{o&&(o.textContent=`${h}%`),l===null&&(l=window.setTimeout(()=>{l=null,u(Number(c.getAttribute("data-value")??h))},120))},onCommit:h=>{l!==null&&(window.clearTimeout(l),l=null),u(h)},onDragEnd:()=>{this._isDraggingSlider=!1}})})}_renderQueueTab(e,t){if(this._queueLoading){e.innerHTML=`<div class="status-msg">${R(j("queue.loading",t))}</div>`;return}if(this._queueError){e.innerHTML=`<div class="status-msg">${R(this._queueError)}</div>`;return}let r=this._queueData,n=r?.current_item||null,a=r?.next_item||null,s=Number(r?.items||0),c=d=>{if(!d)return"";let o=Qt(d),l=d.media_item?.name||d.name||"",u=Xt(d),h=Number(d.duration||d.media_item?.duration||0);return`
        <div class="result-row">
          <div class="result-main" style="cursor:default;">
            ${o?`<img class="item-thumb" src="${R(o)}" alt="" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`:'<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>'}
            <div class="item-text">
              <div class="item-title">${R(l)}</div>
              <div class="item-sub">${R([u,h>0?Ot(h):""].filter(Boolean).join(" \xB7 "))}</div>
            </div>
          </div>
        </div>
      `};!n&&!a?e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${R(j("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="status-msg">${R(j("queue.empty",t))}</div>
          </div>
        </div>
      `:e.innerHTML=`
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint">${s>0?R(j("queue.items_count",t,{count:s})):""}</span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${R(j("library.refresh",t))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${n?`<div class="queue-section-label">${R(j("queue.now_playing",t))}</div>${c(n)}`:""}
            ${a?`<div class="queue-section-label">${R(j("queue.up_next",t))}</div>${c(a)}`:""}
          </div>
        </div>
      `,this._attachImgFallbacks(e),e.querySelector("#queue-refresh-btn")?.addEventListener("click",()=>{he("selection"),this._loadQueue(!0)})}getCardSize(){return 8}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-music-card")||customElements.define("mj-music-card",Ui);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-music-card")||window.customCards.push({type:"mj-music-card",name:"MJ Music card",description:"First-party Music Assistant player, global provider search, library browser, and multi-room grouping.",preview:!1});var Gi={en:{"card.name":"MJ Navigation tile","card.description":"Native tile-style navigation and summary card with semantic icon badge and chevron.","editor.title":"Title","editor.subtitle":"Subtitle","editor.icon":"Icon","editor.color":"Accent color","editor.navigation_path":"Navigation path","editor.show_chevron":"Show navigation chevron","live.all_healthy":"All systems healthy","live.all_good":"All clear","live.low_battery_one":"1 low battery","live.low_battery_many":"{count} low batteries","live.low_short":"{count} low","live.updates_one":"1 update","live.updates_many":"{count} updates","live.updates_available":"{count} available","live.unavailable_count":"{count} unavailable","live.backup_ok":"Healthy","live.backup_attention":"Attention needed","weather.clear-night":"Clear night","weather.cloudy":"Cloudy","weather.exceptional":"Exceptional","weather.fog":"Fog","weather.hail":"Hail","weather.lightning":"Lightning","weather.lightning-rainy":"Thunderstorm","weather.partlycloudy":"Partly cloudy","weather.pouring":"Heavy rain","weather.rainy":"Rainy","weather.snowy":"Snowy","weather.snowy-rainy":"Sleet","weather.sunny":"Sunny","weather.windy":"Windy","weather.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Navigationsflise","card.description":"Navigations- og statuskort i native Tile-stil med semantisk ikon-badge og pil.","editor.title":"Titel","editor.subtitle":"Undertitel","editor.icon":"Ikon","editor.color":"Accentfarve","editor.navigation_path":"Navigationssti","editor.show_chevron":"Vis navigationspil","live.all_healthy":"Alt k\xF8rer normalt","live.all_good":"Alt i orden","live.low_battery_one":"1 lavt batteri","live.low_battery_many":"{count} lave batterier","live.low_short":"{count} lave","live.updates_one":"1 opdatering","live.updates_many":"{count} opdateringer","live.updates_available":"{count} tilg\xE6ngelige","live.unavailable_count":"{count} utilg\xE6ngelige","live.backup_ok":"Sund","live.backup_attention":"Kr\xE6ver opm\xE6rksomhed","weather.clear-night":"Klar nat","weather.cloudy":"Overskyet","weather.exceptional":"Us\xE6dvanligt","weather.fog":"T\xE5ge","weather.hail":"Hagl","weather.lightning":"Lyn","weather.lightning-rainy":"Tordenvejr","weather.partlycloudy":"Delvist skyet","weather.pouring":"Skybrud","weather.rainy":"Regn","weather.snowy":"Sne","weather.snowy-rainy":"Slud","weather.sunny":"Solskin","weather.windy":"Bl\xE6sende","weather.windy-variant":"Bl\xE6sende & skyet"}},jt={neutral:{bg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09)",fg:"var(--secondary-text-color)"},primary:{bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",fg:"var(--primary-color, #03a9f4)"},green:{bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",fg:"var(--success-color, #4caf50)"},amber:{bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.2)",fg:"var(--state-light-active-color, #ffc107)"},orange:{bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",fg:"var(--warning-color, #ff9800)"},red:{bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",fg:"var(--error-color, #f44336)"},blue:{bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.18)",fg:"var(--info-color, #03a9f4)"},purple:{bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.18)",fg:"var(--purple-color, #ab47bc)"},teal:{bg:"rgba(38, 166, 154, 0.18)",fg:"#26a69a"}},ns={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"};function as(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function Pe(i,e="en",t={}){let n=(Gi[e]||Gi.en)[i]??Gi.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replaceAll(`{${a}}`,String(s));return n}function ss(i,e){let t=[],r=new Set,n=e;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;t.push(a),n=a.parent_device_id||a.via_device_id_parent||null}return t}function os(i,e){let t=Number(e?.low_battery_threshold??20),r=e?.show_updates!==!1,n=e?.show_unavailable!==!1,a=new Set(e?.excluded_entities||[]),s=new Set(e?.excluded_devices||[]),c=new Set(e?.excluded_areas||[]),d=new Set(e?.excluded_labels||[]),o=0,l=0,u=0,h=null,p=null;for(let[f,b]of Object.entries(i?.states||{})){if(a.has(f))continue;let y=i.entities?.[f];if(y&&(y.hidden===!0||y.hidden_by!=null||y.disabled_by!=null))continue;let v=ss(i,y?.device_id);if(v.some($=>$.disabled_by!=null||s.has($.id)))continue;let _=y?.area_id||v.find($=>$.area_id)?.area_id||null;if(_&&c.has(_)||d.size>0&&[...Array.isArray(y?.labels)?y.labels:[],...v.flatMap(A=>Array.isArray(A.labels)?A.labels:[])].some(A=>d.has(A)))continue;let w=b?.state,k=b?.attributes?.device_class;if(n&&w==="unavailable"&&(u+=1),r&&f.startsWith("update.")&&w==="on"&&(l+=1),f.startsWith("sensor.")&&k==="battery"){let $=Number(w);!Number.isNaN($)&&$<=t&&(o+=1)}else f.startsWith("binary_sensor.")&&k==="battery"&&w==="on"&&(o+=1);f.startsWith("sensor.")&&f.includes("backup")&&(f.includes("last_successful")&&h===null?h=w:f.includes("manager_state")&&p===null&&(p=w))}let g=p==="error";return{lowBatteryCount:o,pendingUpdatesCount:l,unavailableCount:u,hasBackupError:g,isHealthyBackup:!!(h&&h!=="unknown"&&h!=="unavailable"&&!g),backupLastState:h}}function Jt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ls(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function tn(i){if(!i)return;if(ls("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){let t=i;window.location.hash!==t&&(window.location.hash=t),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}var Ki=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null}static getConfigForm(){return{schema:[{name:"title",required:!0,selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"icon",selector:{icon:{}}},{name:"color",selector:{select:{mode:"dropdown",options:["neutral","primary","green","amber","orange","red","blue","purple"]}}}]},{name:"navigation_path",selector:{text:{}}},{name:"show_chevron",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Pe(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{title:"Devices",subtitle:"View all devices",icon:"mdi:devices",color:"primary",navigation_path:"system_devices",show_chevron:!0}}setConfig(e){this._config={title:"",subtitle:"",icon:"mdi:chevron-right",color:"neutral",navigation_path:"",show_chevron:!0,show_badge:!1,badge_color:"",badge_count:0,live_metric:"",low_battery_threshold:20,show_updates:!0,show_unavailable:!0,excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._render(!0)}connectedCallback(){this._config?.live_metric&&this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null)}set hass(e){if(this._hass=e,!(!this._config?.live_metric||!this.isConnected)){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}_resolvePresentation(){let e=this._config.subtitle||"",t=this._config.icon||"mdi:chevron-right",r=this._config.color||"neutral",n=!!this._config.show_badge,a=this._config.badge_color||"",s=Math.max(0,Number(this._config.badge_count||0)),c=this._config.live_metric;if(c&&this._hass){let d=as(this._hass),o=os(this._hass,this._config);if(c==="system_summary"){let l=[];o.lowBatteryCount>0&&l.push(o.lowBatteryCount===1?Pe("live.low_battery_one",d):Pe("live.low_battery_many",d,{count:o.lowBatteryCount})),o.pendingUpdatesCount>0&&l.push(o.pendingUpdatesCount===1?Pe("live.updates_one",d):Pe("live.updates_many",d,{count:o.pendingUpdatesCount})),o.unavailableCount>0&&l.push(Pe("live.unavailable_count",d,{count:o.unavailableCount}));let u=o.lowBatteryCount+o.pendingUpdatesCount+o.unavailableCount+(o.hasBackupError?1:0);u>0?(e=l.length>0?l.slice(0,2).join(" \xB7 "):Pe("live.backup_attention",d),r=o.lowBatteryCount>0||o.hasBackupError?"red":"orange",n=!0,a=r,s=u):(e=Pe("live.all_healthy",d),r="green",n=!1,a="",s=0)}else if(c==="low_batteries")o.lowBatteryCount>0?(e=Pe("live.low_short",d,{count:o.lowBatteryCount}),t="mdi:battery-alert",r="red",n=!0,a="red",s=o.lowBatteryCount):(e=Pe("live.all_good",d),t="mdi:battery-check-outline",r="green",n=!1,a="",s=0);else if(c==="pending_updates")o.pendingUpdatesCount>0?(e=Pe("live.updates_available",d,{count:o.pendingUpdatesCount}),t="mdi:update",r="blue",n=!0,a="blue",s=o.pendingUpdatesCount):(e=Pe("live.all_good",d),t="mdi:update",r="green",n=!1,a="",s=0);else if(c==="unavailable")o.unavailableCount>0?(e=Pe("live.unavailable_count",d,{count:o.unavailableCount}),t="mdi:cloud-off-outline",r="orange",n=!0,a="orange",s=o.unavailableCount):(e=Pe("live.all_good",d),t="mdi:check-circle-outline",r="green",n=!1,a="",s=0);else if(c==="weather"){let l=(this._config.weather_entity&&this._hass.states?.[this._config.weather_entity]?this._config.weather_entity:Object.keys(this._hass.states||{}).find(h=>h.startsWith("weather.")))||null,u=l?this._hass.states[l]:null;if(u){let h=String(u.state||""),p=Pe(`weather.${h}`,d),g=u.attributes?.temperature,m=u.attributes?.temperature_unit||"\xB0C",f=g!=null&&!Number.isNaN(Number(g))?`${Number(g).toFixed(1)} ${m}`:"";e=[p,f].filter(Boolean).join(" \xB7 "),t=ns[h]||"mdi:weather-partly-cloudy",r=h==="sunny"?"amber":h==="clear-night"?"purple":"blue"}}else if(c==="backup")if(o.isHealthyBackup){if(e=Pe("live.backup_ok",d),o.backupLastState){let l=new Date(o.backupLastState);if(!Number.isNaN(l.getTime())){let u=String(l.getHours()).padStart(2,"0"),h=String(l.getMinutes()).padStart(2,"0");e=`${e} \xB7 ${u}:${h}`}}t="mdi:cloud-check-outline",r="green",n=!1,a="",s=0}else e=Pe("live.backup_attention",d),t="mdi:cloud-alert-outline",r="orange",n=!0,a="red",s=0}return{subtitle:e,icon:t,color:r,showBadge:n,badgeColor:a,badgeCount:s}}getCardSize(){return 1}getGridOptions(){return{columns:6,rows:1,min_columns:6,min_rows:1}}_render(e=!1){if(!this.shadowRoot)return;let{subtitle:t,icon:r,color:n,showBadge:a,badgeColor:s,badgeCount:c}=this._resolvePresentation(),d=[this._config.title,t,r,n,a?1:0,s,c,this._config.navigation_path,this._config.show_chevron!==!1?1:0].join("|");if(!e&&d===this._lastSignature)return;this._lastSignature=d;let o=jt[n]||jt.neutral,l=!!this._config.navigation_path,u=a||c>0,h=jt[s]||jt[n]||jt.orange,p=u?c>0?`<span class="icon-badge count" style="background: ${h.fg};">${c>99?"99+":c}</span>`:`<span class="icon-badge dot" style="background: ${h.fg};"></span>`:"",g=t?`<div class="tile-subtitle">${Jt(t)}</div>`:"",m=l&&this._config.show_chevron!==!1?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"";if(this.shadowRoot.innerHTML=`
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
          background: ${o.bg};
          color: ${o.fg};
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
        aria-label="${Jt(this._config.title)}"
      >
        <div class="icon-circle">
          <ha-icon icon="${Jt(r)}"></ha-icon>
          ${p}
        </div>
        <div class="tile-body">
          <div class="tile-title">${Jt(this._config.title)}</div>
          ${g}
        </div>
        ${m}
      </ha-card>
    `,l){let f=this.shadowRoot.querySelector("ha-card");f?.addEventListener("click",()=>{tn(this._config.navigation_path)}),f?.addEventListener("keydown",b=>{(b.key==="Enter"||b.key===" ")&&(b.preventDefault(),tn(this._config.navigation_path))})}}};customElements.get("mj-nav-tile-card")||customElements.define("mj-nav-tile-card",Ki);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-nav-tile-card")||window.customCards.push({type:"mj-nav-tile-card",name:"MJ Navigation tile",description:"Native tile-style navigation and summary card with semantic icon badge and chevron.",preview:!0});var Yi={en:{"card.name":"MJ Navbar card","card.description":"Responsive docked bottom bar and desktop side rail with live attention badges.","editor.base_path":"Dashboard base path","editor.desktop_position":"Desktop position","editor.desktop_min_width":"Desktop breakpoint (px)","editor.mobile_mode":"Mobile style","editor.mobile_show_labels":"Show labels on mobile","editor.show_media_player":"Show floating Now Playing bar","media.pause":"Pause","media.play":"Play","media.paused_state":"Paused","media.buffering_state":"Loading...","media.next":"Next track","media.volume":"Volume","media.mute":"Toggle mute","media.switch_player":"Switch active player","media.close_volume":"Close volume controls","media.minimize":"Minimize player","media.expand":"Show Now Playing bar","media.group":"Speaker group","media.group_close":"Close speaker group","media.group_leader":"Main","media.group_error":"Could not update speaker group for {name}.","editor.position_left":"Left rail","editor.position_right":"Right rail","editor.position_bottom":"Bottom bar","editor.mode_docked":"Docked full-width","editor.mode_floating":"Floating pill"},da:{"card.name":"MJ Navigationsbar","card.description":"Responsiv bundbar p\xE5 mobil og sidebj\xE6lke p\xE5 desktop med live statusprik.","editor.base_path":"Dashboard basissti","editor.desktop_position":"Desktop-placering","editor.desktop_min_width":"Desktop-skillepunkt (px)","editor.mobile_mode":"Mobil-stil","editor.mobile_show_labels":"Vis tekst p\xE5 mobil","editor.show_media_player":"Vis sv\xE6vende Afspiller nu-bar","media.pause":"Pause","media.play":"Afspil","media.paused_state":"Sat p\xE5 pause","media.buffering_state":"Indl\xE6ser...","media.next":"N\xE6ste nummer","media.volume":"Lydstyrke","media.mute":"Sl\xE5 lyd til eller fra","media.switch_player":"Skift aktiv afspiller","media.close_volume":"Luk lydstyrkekontrol","media.minimize":"Minim\xE9r afspiller","media.expand":"Vis Afspiller nu-bar","media.group":"H\xF8jttalergruppe","media.group_close":"Luk h\xF8jttalergruppe","media.group_leader":"Hoved","media.group_error":"Kunne ikke opdatere h\xF8jttalergruppe for {name}.","editor.position_left":"Venstre sidebj\xE6lke","editor.position_right":"H\xF8jre sidebj\xE6lke","editor.position_bottom":"Bundbar","editor.mode_docked":"Fuld bredde i bund","editor.mode_floating":"Sv\xE6vende pille"}},cs=["--ha-card-background","--card-background-color","--primary-background-color","--secondary-background-color","--mdc-theme-surface","--rgb-card-background-color","--primary-color","--rgb-primary-color","--primary-text-color","--secondary-text-color","--divider-color","--ha-card-border-color","--warning-color","--error-color","--app-header-background-color"];function ds(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function Ne(i,e="en",t={}){let n=(Yi[e]||Yi.en)[i]??Yi.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(s));return n}function de(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Me(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Xi(){try{return document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-panel-lovelace")||null}catch{return null}}function us(i){try{let e=i?.getRootNode?.(),t=0;for(;e&&t<12;){let r=e.host;if(!r)break;if(r.tagName==="HUI-SECTIONS-VIEW")return r.shadowRoot?.querySelector(".wrapper, .container")||r;e=r.getRootNode?.(),t+=1}}catch{}return null}function hs(){try{window.scrollTo({top:0,behavior:"smooth"});let t=Xi()?.shadowRoot?.querySelector("hui-root")?.shadowRoot?.querySelector("#view");t&&typeof t.scrollTo=="function"&&t.scrollTo({top:0,behavior:"smooth"})}catch{}}function Zi(i,e){let t=[],r=new Set,n=e||null,a=0;for(;n&&!r.has(n)&&a<6;){r.add(n);let s=i?.[n];if(!s)break;t.push(s),n=s.parent_device_id||null,a+=1}return t}function ps(i,e){if(!i?.states)return!1;let t=Number(e.low_battery_threshold??20),r=e.show_updates!==!1,n=e.show_unavailable!==!1,a=new Set(e.excluded_entities||[]),s=new Set(e.excluded_labels||[]),c=i.entities||{},d=i.devices||{};for(let[o,l]of Object.entries(i.states)){if(a.has(o))continue;let u=c[o];if(u&&(u.hidden===!0||u.hidden_by!=null||u.disabled_by!=null))continue;let h=Zi(d,u?.device_id);if(h.some(m=>m.disabled_by!=null)||s.size>0&&[...Array.isArray(u?.labels)?u.labels:[],...h.flatMap(f=>Array.isArray(f.labels)?f.labels:[])].some(f=>s.has(f)))continue;let p=l?.state,g=l?.attributes?.device_class;if(r&&o.startsWith("update.")&&p==="on")return!0;if(o.startsWith("sensor.")&&g==="battery"){let m=Number(p);if(!Number.isNaN(m)&&m<=t)return!0}if(o.startsWith("binary_sensor.")&&g==="battery"&&p==="on"||n&&p==="unavailable"||o.startsWith("sensor.")&&o.includes("backup")&&o.includes("manager_state")&&p==="error")return!0}return!1}var ms=1,an=4,sn=8,gs=32,fs=4096,bs=16384,on=524288,ys=15*60*1e3,ei=new Set,ti=new Map,Qi=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,_s=/\b(tv|e?arc|optical|hdmi|line[- ]?in)\b/i;function vs(i){if(!i||i.isTv)return!1;let e=String(i.source||"").trim(),t=String(i.mediaTitle||"").trim(),r=String(i.appName||"").trim();return!!(e&&Qi.test(e)||t&&Qi.test(t)||r&&Qi.test(r)||!i.mediaArtist&&!(i.mediaDuration>0)&&(!t||_s.test(`${e} ${t}`)))}function rn(i,e={}){if(!i)return;let t=Number(e.min??0),r=Number(e.max??100),n=!!e.disabled,a="idle",s=null,c=0,d=0,o=h=>{let p=i.getBoundingClientRect(),g=p.width>0?Math.max(0,Math.min(1,(h-(p.left+9))/Math.max(1,p.width-18))):0;return Math.round(t+g*(r-t))},l=h=>{let p=Math.max(t,Math.min(r,Number(h))),g=r>t?(p-t)/(r-t):0,m=g*100;return i.style.setProperty("--slider-pct",`${m.toFixed(1)}%`),i.style.setProperty("--slider-ratio",g.toFixed(4)),i.setAttribute("aria-valuenow",String(p)),i.setAttribute("data-value",String(p)),p};i.addEventListener("pointerdown",h=>{if(!(n||h.button>0))if(h.stopPropagation(),s=h.pointerId,c=h.clientX,d=h.clientY,h.pointerType==="mouse"){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.();let p=l(o(h.clientX));e.onInput?.(p)}else a="pending"}),i.addEventListener("pointermove",h=>{if(h.pointerId!==s||a==="idle"||a==="cancelled")return;let p=h.clientX-c,g=h.clientY-d;if(a==="pending"){if(Math.abs(g)>=8&&Math.abs(g)>Math.abs(p)){a="cancelled";return}if(Math.abs(p)>=8&&Math.abs(p)>=Math.abs(g)){a="dragging",i.classList.add("dragging");try{i.setPointerCapture(h.pointerId)}catch{}e.onDragStart?.()}else return}if(a==="dragging"){h.stopPropagation();let m=l(o(h.clientX));e.onInput?.(m)}});let u=(h,p)=>{if(h.pointerId!==s)return;let g=a;if(a="idle",s=null,i.classList.remove("dragging"),g==="dragging"){if(!p){let m=l(o(h.clientX));e.onCommit?.(m)}e.onDragEnd?.()}else if(g==="pending"&&!p){let m=l(o(h.clientX));e.onInput?.(m),e.onCommit?.(m)}};i.addEventListener("pointerup",h=>u(h,!1)),i.addEventListener("pointercancel",h=>u(h,!0)),i.addEventListener("click",h=>h.stopPropagation()),i.addEventListener("keydown",h=>{if(n)return;let p=Number(i.getAttribute("data-value")??t),g=Math.max(1,Math.round((r-t)/20));if(h.key==="ArrowRight"||h.key==="ArrowUp"){h.preventDefault();let m=l(p+g);e.onInput?.(m),e.onCommit?.(m)}else if(h.key==="ArrowLeft"||h.key==="ArrowDown"){h.preventDefault();let m=l(p-g);e.onInput?.(m),e.onCommit?.(m)}})}function ws(i,e){if(e)try{(i?.isConnected?i:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}catch{}}function ln(i,e){let t=i?.entities||{},r=i?.devices||{},n=i?.states||{},a=new Set(e?.excluded_entities||[]),s=new Set(e?.excluded_devices||[]),c=new Set(e?.excluded_areas||[]),d=new Set(e?.excluded_labels||[]),o=String(e?.vehicle_label||"vehicle").trim().toLowerCase(),l=new Set(e?.vehicle_device_ids||[]),u=new Set((e?.vehicle_device_names||[]).map(g=>String(g).trim().toLowerCase()).filter(Boolean)),h=e?.media_require_area===!0,p=new Set;for(let[g,m]of Object.entries(n)){if(!g.startsWith("device_tracker."))continue;let f=m?.attributes||{};if(!(f.source_type==="gps"||typeof f.latitude=="number"&&typeof f.longitude=="number"))continue;let y=t[g]?.device_id;y&&p.add(y)}return{entities:t,devices:r,excludedEntities:a,excludedDevices:s,excludedAreas:c,excludedLabels:d,vehicleLabel:o,vehicleDeviceIds:l,vehicleDeviceNames:u,gpsDeviceIds:p,requireArea:h}}function cn(i,e){let{entities:t,devices:r,excludedEntities:n,excludedDevices:a,excludedAreas:s,excludedLabels:c,vehicleLabel:d,vehicleDeviceIds:o,vehicleDeviceNames:l,gpsDeviceIds:u,requireArea:h}=e;if(n.has(i))return!0;let p=t[i];if(p&&(p.hidden===!0||p.hidden_by!=null||p.disabled_by!=null))return!0;let g=p?.device_id||"",m=Zi(r,g);if(m.some(v=>v.disabled_by!=null)||g&&(a.has(g)||o.has(g)||m.some(v=>a.has(v.id)||o.has(v.id)))||m.length>0&&l.size>0&&m.some(_=>{let w=String(_.name||"").trim().toLowerCase(),k=String(_.name_by_user||"").trim().toLowerCase();return w&&l.has(w)||k&&l.has(k)}))return!0;let f=m.find(v=>v.area_id)?.area_id||"",b=p?.area_id||f;if(b&&s.has(b)||h&&!b||g&&(u.has(g)||m.some(v=>u.has(v.id)))&&!b)return!0;let y=[...Array.isArray(p?.labels)?p.labels:[],...m.flatMap(v=>Array.isArray(v.labels)?v.labels:[])];for(let v of y){if(c.has(v))return!0;let _=String(v||"").trim().toLowerCase();if(d&&(_===d||_.includes("vehicle")))return!0}return!1}function xs(i,e,t){if(!i?.states||!t)return[];let r=ln(i,e),n=r.entities,a=[];for(let[s,c]of Object.entries(i.states)){if(!s.startsWith("media_player.")||c?.state==="unavailable"||cn(s,r)||n[s]?.platform!==t)continue;let o=c.attributes||{},l=Number(o.supported_features||0);if(!(l&on))continue;let u=typeof o.volume_level=="number"?o.volume_level:null;a.push({entityId:s,friendlyName:o.friendly_name||s,supportsVolume:(l&an)!==0,supportsMute:(l&sn)!==0,volumePercent:u!==null?Math.round(Math.max(0,Math.min(1,u))*100):50,isMuted:o.is_volume_muted===!0,state:c.state})}return a.sort((s,c)=>s.friendlyName.localeCompare(c.friendlyName))}function nn(i){if(!i||!(i.mediaDuration>0))return null;let e=i.isPlaying!==!1&&i.mediaPositionUpdatedAt?Math.max(0,(Date.now()-i.mediaPositionUpdatedAt)/1e3):0,t=Math.min(i.mediaDuration,Math.max(0,i.mediaPosition+e));return Math.max(0,Math.min(100,t/i.mediaDuration*100))}function ks(i,e){if(!i?.states||e.show_media_player===!1)return[];let t=ln(i,e),r=t.entities,n=t.devices,a=[],s=new Map,c=Date.now();for(let[m,f]of Object.entries(i.states)){if(!m.startsWith("media_player.")||cn(m,t))continue;let b=f?.attributes||{},y=r[m],v=Zi(n,y?.device_id),_=y?.area_id||v.find(oe=>oe.area_id)?.area_id||"",w=f?.state;b.device_class==="tv"&&_&&(s.has(_)||s.set(_,[]),s.get(_).push(String(w||"")));let k=w==="playing",$=w==="buffering",A=w==="paused";if(!k&&!$&&!A)continue;let C=b.media_title||b.app_name||"";if(A){if(!C&&!b.source)continue;let oe=f.last_updated?Date.parse(f.last_updated):0,le=ti.get(m)||0,q=Math.max(Number.isFinite(oe)?oe:0,le);if(!q||c-q>ys)continue}else k&&ti.delete(m);let M=y?.platform||"",L=b.friendly_name||m,P=b.app_name||"",T=b.media_artist||b.media_series_title||"",D=b.entity_picture_local||b.entity_picture||"",B=D&&!ei.has(D)?D:"",K=b.device_class==="tv",Q=K&&(/\bhdmi\b/i.test(String(C))||/\bhdmi\b/i.test(String(b.source||""))),E=Number(b.supported_features||0),V=Number(b.media_duration||0),Y=Number(b.media_position||0),H=b.media_position_updated_at?Date.parse(b.media_position_updated_at):0,N=typeof b.volume_level=="number"?b.volume_level:null,Z=N!==null?Math.round(Math.max(0,Math.min(1,N))*100):50,O=b.is_volume_muted===!0,S=(E&ms)!==0,F=(E&bs)!==0,I=(E&fs)!==0,X=(E&on)!==0,me=Array.isArray(b.group_members)?b.group_members.filter(oe=>typeof oe=="string"):[],G=S?"media_pause":I?"media_stop":"media_play_pause",ce=F?"media_play":"media_play_pause",ye=!S&&I?"mdi:stop":"mdi:pause",se=(k?6:$?5:0)+(K?0:4)+(T?3:0)+(V>0?2:0)+(B?2:0)+(C&&!Q?2:0)-(Q?3:0);a.push({entityId:m,areaId:_,platform:M,isTv:K,appName:P,playerState:w,isPlaying:k,isPaused:A,isBuffering:$,friendlyName:L,mediaTitle:C,mediaArtist:T,source:b.source||"",pictureUrl:B,icon:b.icon||(K?"mdi:television-play":"mdi:music-note"),supportsNext:!Q&&(E&gs)!==0,supportsVolume:(E&an)!==0,supportsMute:(E&sn)!==0,supportsGrouping:X,groupMembers:me,volumePercent:Z,isMuted:O,pauseService:G,playService:ce,pauseIcon:ye,mediaDuration:Number.isFinite(V)&&V>0?V:0,mediaPosition:Number.isFinite(Y)&&Y>=0?Y:0,mediaPositionUpdatedAt:Number.isFinite(H)?H:0,score:se})}let d=new Map(a.map(m=>[m.entityId,m])),o=new Set;for(let m of a)if(m.groupMembers.length>1){let f=m.groupMembers[0];if(f&&d.has(f))for(let b of m.groupMembers)b!==f&&o.add(b)}let l=new Map;for(let m of a)m.isTv&&m.areaId&&!o.has(m.entityId)&&(l.has(m.areaId)||l.set(m.areaId,m));let u=new Set(["on","playing","paused","buffering","idle"]),h=new Map;for(let m of a){if(o.has(m.entityId)||m.isTv||!m.areaId||!vs(m))continue;let f=l.get(m.areaId);if(f){o.add(m.entityId),h.has(f.entityId)||h.set(f.entityId,m);continue}let b=s.get(m.areaId);Array.isArray(b)&&b.length>0&&!b.some(y=>u.has(y))&&o.add(m.entityId)}let p=new Map,g=[];for(let m of a){if(o.has(m.entityId))continue;let f=h.get(m.entityId)||null,b=!m.supportsGrouping&&f?.supportsGrouping?f:m,y=!m.supportsVolume&&f?.supportsVolume?f:m,v=b.groupMembers||[],_=Math.max(1,v.length),w=_>1?`${m.friendlyName} +${_-1}`:m.friendlyName,k=[];b.supportsGrouping&&b.platform&&(p.has(b.platform)||p.set(b.platform,xs(i,e,b.platform)),k=p.get(b.platform)||[]),g.push({...m,volumeEntityId:y.entityId,supportsVolume:y.supportsVolume,supportsMute:y.supportsMute,volumePercent:y.volumePercent,isMuted:y.isMuted,supportsGrouping:b.supportsGrouping,groupMembers:v,title:m.mediaTitle||w,subtitle:m.mediaTitle?[m.mediaArtist,w].filter(Boolean).join(" \xB7 "):m.source||(_>1?w:""),groupedMembersCount:_,groupLeaderId:v.length>0?v[0]:b.entityId,groupPeers:k,canGroup:b.supportsGrouping&&k.length>1})}return g.sort((m,f)=>f.score-m.score||m.friendlyName.localeCompare(f.friendlyName))}function Ss(i,e,t){let r=String(e||"").replace(/\/+$/,"")||"/",n=String(i.url||"").replace(/\/+$/,"");if(n&&r===n||i.match_root&&t&&r===t.replace(/\/+$/,""))return!0;if(Array.isArray(i.match_prefixes)){for(let a of i.match_prefixes)if(a&&r.includes(a))return!0}return!1}var Zt={portalEl:null,shadowRoot:null,activeHosts:new Set,currentHost:null,resizeObserver:null,themeMutationObserver:null,colorSchemeMediaQuery:null,observedPanel:null,listenersInstalled:!1,lastRenderSignature:"",lastThemeKey:"",panelRect:{left:0,width:window.innerWidth},selectedMediaEntityId:null,mediaMinimized:!1,volumeOpen:!1,groupOpen:!1,isDraggingVolume:!1,isSwipingMedia:!1,pendingDeferredRender:!1,activeSwipeCleanup:null,pendingGroupPeers:new Map,lastSwipeDirection:null,lastMediaTransition:null,swipeAnimTimer:null,volumeAutoCloseTimer:null,volumeCommitTimer:null,mediaHoldTimer:null,progressInterval:null,activeProgressMeta:null,clearMediaTimers(){if(this.swipeAnimTimer!==null&&(window.clearTimeout(this.swipeAnimTimer),this.swipeAnimTimer=null),typeof this.activeSwipeCleanup=="function"){let i=this.activeSwipeCleanup;this.activeSwipeCleanup=null,i()}this.isSwipingMedia=!1,this.pendingDeferredRender=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null),this.activeProgressMeta=null},scheduleVolumeAutoClose(){this.volumeAutoCloseTimer!==null&&window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=window.setTimeout(()=>{this.volumeAutoCloseTimer=null,this.volumeOpen&&!this.isDraggingVolume&&(this.volumeOpen=!1,this.render(!0))},6e3)},syncProgressTicker(i){if(i&&i.isPlaying&&i.mediaDuration>0&&!this.volumeOpen&&!this.mediaMinimized){this.activeProgressMeta={mediaDuration:i.mediaDuration,mediaPosition:i.mediaPosition,mediaPositionUpdatedAt:i.mediaPositionUpdatedAt},this.progressInterval===null&&(this.progressInterval=window.setInterval(()=>{if(!this.activeProgressMeta||!this.shadowRoot)return;let e=this.shadowRoot.getElementById("media-progress-fill");if(!e)return;let t=nn(this.activeProgressMeta);t!==null&&(e.style.width=`${t.toFixed(1)}%`)},2e3));return}this.activeProgressMeta=null,this.progressInterval!==null&&(window.clearInterval(this.progressInterval),this.progressInterval=null)},ensurePortal(){if(this.portalEl||(this.portalEl=document.createElement("div"),this.portalEl.id="mj-navbar-portal",this.portalEl.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:5;",this.shadowRoot=this.portalEl.attachShadow({mode:"open"}),document.body.appendChild(this.portalEl)),!this.listenersInstalled){this.listenersInstalled=!0;let i=()=>{this.measurePanelBounds(),this.render(!0)},e=()=>{window.requestAnimationFrame(()=>{this.lastThemeKey="",this.currentHost&&(this.syncThemeVars(this.currentHost),this.render(!0))})},t=r=>{r.key==="Escape"&&this.groupOpen&&(this.groupOpen=!1,this.render(!0))};window.addEventListener("location-changed",i),window.addEventListener("popstate",i),window.addEventListener("resize",i),window.addEventListener("keydown",t),typeof window.matchMedia=="function"&&(this.colorSchemeMediaQuery=window.matchMedia("(prefers-color-scheme: dark)"),this.colorSchemeMediaQuery?.addEventListener?.("change",e)),typeof MutationObserver=="function"&&document.documentElement&&(this.themeMutationObserver=new MutationObserver(e),this.themeMutationObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]}))}this.observePanel()},observePanel(){let i=Xi();i&&i!==this.observedPanel&&(this.resizeObserver&&this.resizeObserver.disconnect(),this.observedPanel=i,typeof ResizeObserver=="function"&&(this.resizeObserver=new ResizeObserver(()=>{this.measurePanelBounds(),this.render(!0)}),this.resizeObserver.observe(i))),this.measurePanelBounds()},measurePanelBounds(){let i=Xi();if(i){let e=i.getBoundingClientRect();if(e.width>0){this.panelRect={left:Math.max(0,Math.round(e.left)),width:Math.round(e.width)};return}}this.panelRect={left:0,width:window.innerWidth}},registerHost(i){this.activeHosts.add(i),this.currentHost=i,this.ensurePortal(),this.syncThemeVars(i),this.render(!0)},unregisterHost(i){if(this.activeHosts.delete(i),this.currentHost===i){let e=Array.from(this.activeHosts);this.currentHost=e[e.length-1]||null}this.activeHosts.size===0&&this.portalEl?(this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.isDraggingVolume=!1,this.clearMediaTimers()):this.render(!0)},syncThemeVars(i){if(this.portalEl)try{let e=i?window.getComputedStyle(i):null,t=document.querySelector("home-assistant"),r=t?window.getComputedStyle(t):null,n=document.documentElement?window.getComputedStyle(document.documentElement):null;for(let a of cs){let s=e?.getPropertyValue(a)?.trim()||r?.getPropertyValue(a)?.trim()||n?.getPropertyValue(a)?.trim()||"";s?this.portalEl.style.setProperty(a,s):this.portalEl.style.removeProperty(a)}}catch{}},render(i=!1){if(!this.portalEl||!this.shadowRoot||!this.currentHost)return;if((this.isDraggingVolume||this.isSwipingMedia)&&!i){this.pendingDeferredRender=!0;return}if(i&&typeof this.activeSwipeCleanup=="function"){let E=this.activeSwipeCleanup;this.activeSwipeCleanup=null,E(),this.isSwipingMedia=!1}this.pendingDeferredRender=!1;let e=this.currentHost,t=e._config||{},r=e._hass||null,n=Array.isArray(t.routes)?t.routes:[],a=String(t.base_path||"").replace(/\/+$/,""),s=window.location.pathname||"/";if(!(!a||s===a||s.startsWith(`${a}/`))||n.length===0){this.portalEl.style.display="none",this.lastRenderSignature="",this.volumeOpen=!1,this.groupOpen=!1,this.clearMediaTimers();return}this.portalEl.style.display="block";let d=Number(t.desktop_min_width??1024),o=window.innerWidth>=d,l=t.desktop_position||"left",u=t.mobile_mode||"docked",h=o?t.desktop_show_labels!==!1:t.mobile_show_labels!==!1,p=ds(t,r),g=!!window.matchMedia?.("(prefers-color-scheme: dark)")?.matches,m=`${r?.themes?.theme||""}|${r?.themes?.darkMode?1:0}|${g?1:0}`;m!==this.lastThemeKey&&(this.lastThemeKey=m,this.syncThemeVars(e));let f=n.map((E,V)=>{let Y=Ss(E,s,a),H=E.badge_kind==="system_attention"?ps(r,E):!!E.badge_show;return{index:V,url:E.url||"",label:E.label||"",icon:Y&&E.icon_selected?E.icon_selected:E.icon||"mdi:circle",selected:Y,hasBadge:H,badgeColor:E.badge_color||"var(--warning-color, #ff9800)"}}),y=s.replace(/\/+$/,"").endsWith("/media")?[]:ks(r,t),v=0;if(this.selectedMediaEntityId&&y.length>0){let E=y.findIndex(V=>V.entityId===this.selectedMediaEntityId);E>=0?v=E:this.selectedMediaEntityId=null}let _=y[v]||null;if(!_)this.volumeOpen=!1,this.groupOpen=!1,this.mediaMinimized=!1,this.pendingGroupPeers.clear();else if(_.supportsVolume||(this.volumeOpen=!1),_.canGroup||(this.groupOpen=!1),this.pendingGroupPeers.size>0){let E=Date.now(),V=new Set(_.groupMembers.length>0?_.groupMembers:[_.groupLeaderId||_.entityId]);for(let[Y,H]of Array.from(this.pendingGroupPeers.entries()))(V.has(Y)===H.targetInGroup||E-H.startedAt>8e3)&&this.pendingGroupPeers.delete(Y)}let w=_?nn(_):null,k=w!==null?Math.round(w):-1,$=this.groupOpen&&_?.groupPeers?_.groupPeers.map(E=>`${E.entityId}:${E.volumePercent}:${E.isMuted?1:0}`).join(","):"",A=Array.from(this.pendingGroupPeers.keys()).sort().join(","),C=_?[_.entityId,_.playerState,_.title,_.subtitle,_.pictureUrl,_.volumePercent,_.isMuted?1:0,_.supportsNext?1:0,_.supportsVolume?1:0,_.canGroup?1:0,_.groupMembers.join(","),v,y.length,this.mediaMinimized?1:0,this.volumeOpen?1:0,this.groupOpen?1:0,$,A,k].join("|"):"",M=[p,m,s,o?"D":"M",l,u,h?1:0,this.panelRect.left,this.panelRect.width,C,f.map(E=>`${E.url}:${E.selected?1:0}:${E.hasBadge?1:0}:${E.label}`).join("|")].join("#");if(!i&&M===this.lastRenderSignature){this.syncProgressTicker(_);return}this.lastRenderSignature=M;let L=!!_&&!this.mediaMinimized;for(let E of this.activeHosts)E._applyLayoutClearance(o,l,u,L);let P=o?l==="bottom"?"desktop-bottom":l==="right"?"desktop-rail rail-right":"desktop-rail rail-left":u==="floating"?"mobile-floating":"mobile-docked",T="";o&&l==="left"?T=`left: ${this.panelRect.left+12}px;`:o&&l==="right"?T="right: 12px;":o&&l==="bottom"?T=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%);`:!o&&u==="docked"?T=`left: ${this.panelRect.left}px; width: ${this.panelRect.width}px;`:!o&&u==="floating"&&(T=`left: ${this.panelRect.left+Math.round(this.panelRect.width/2)}px; transform: translateX(-50%); max-width: ${Math.max(260,this.panelRect.width-24)}px;`);let D="",B="",K="";if(_)if(o)l==="right"?(D=`left: ${this.panelRect.left+20}px; bottom: 20px; width: 388px;`,B=`left: ${this.panelRect.left+20}px; bottom: 106px; width: 388px;`,K=`left: ${this.panelRect.left+20}px; bottom: 20px;`):(D="right: 20px; bottom: 20px; width: 388px;",B="right: 20px; bottom: 106px; width: 388px;",K="right: 20px; bottom: 20px;");else if(this.panelRect.width>=600){let E=Math.min(388,Math.max(320,this.panelRect.width-32));D=`right: 16px; width: ${E}px;`,B=`right: 16px; width: ${E}px;`,K="right: 16px;"}else{let E=Math.max(240,this.panelRect.width-24);D=`left: ${this.panelRect.left+12}px; width: ${E}px;`,B=`left: ${this.panelRect.left+12}px; width: ${E}px;`,K="right: 14px;"}let Q="";if(_){let E=_.isMuted?"mdi:volume-off":_.volumePercent<=35?"mdi:volume-low":_.volumePercent<=70?"mdi:volume-medium":"mdi:volume-high",V=o?"media-desktop":u==="floating"?"media-mobile-floating":"media-mobile-docked";if(this.mediaMinimized){let Y=this.lastMediaTransition==="minimize"?"fab-pop-in":"";this.lastMediaTransition=null,Q=`
          <button
            type="button"
            class="media-fab ${V} ${Y}"
            style="${K}"
            id="media-fab"
            aria-label="${de(Ne("media.expand",p))}"
            title="${de(_.title)}"
          >
            <ha-icon icon="${de(_.icon)}"></ha-icon>
            ${y.length>1?`<span class="media-fab-badge">${y.length}</span>`:'<span class="media-fab-dot"></span>'}
          </button>
        `}else{let Y=new Set(_.groupMembers.length>0?_.groupMembers:[_.entityId]),H=this.groupOpen&&_.canGroup?`
              <div
                class="media-group-backdrop"
                id="media-group-backdrop"
                aria-hidden="true"
              ></div>
              <div
                class="media-group-drawer ${V}"
                style="${B}"
                id="media-group-drawer"
              >
                <div class="group-drawer-header">
                  <div class="group-drawer-title">
                    <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                    <span>${de(Ne("media.group",p))}</span>
                    <span class="group-count-pill">${Y.size}/${_.groupPeers.length}</span>
                  </div>
                  <button
                    type="button"
                    class="media-btn media-btn-sm"
                    id="media-group-close-btn"
                    aria-label="${de(Ne("media.group_close",p))}"
                  >
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </div>
                <div class="group-peer-list">
                  ${_.groupPeers.map(N=>{let Z=N.entityId===_.groupLeaderId,O=Z||Y.has(N.entityId),S=this.pendingGroupPeers.has(N.entityId);return`
                        <div class="group-peer-row ${O?"is-member":""} ${S?"is-pending":""}">
                          <button
                            type="button"
                            class="group-peer-toggle"
                            data-peer-id="${de(N.entityId)}"
                            data-peer-name="${de(N.friendlyName)}"
                            data-member="${O?"1":"0"}"
                            data-leader="${Z?"1":"0"}"
                            ${Z||S?"disabled":""}
                          >
                            <span class="group-check ${O&&!S?"checked":""}">
                              ${S?'<span class="mj-spin-sm"></span>':`<ha-icon icon="${O?"mdi:check":"mdi:plus"}"></ha-icon>`}
                            </span>
                            <span class="group-peer-name">${de(N.friendlyName)}</span>
                            ${Z?`<span class="group-leader-tag">${de(Ne("media.group_leader",p))}</span>`:""}
                          </button>
                          ${O&&N.supportsVolume?`
                                <div class="group-peer-vol">
                                  <div
                                    class="mj-slider-track group-vol-slider"
                                    role="slider"
                                    tabindex="0"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    aria-valuenow="${N.volumePercent}"
                                    aria-label="${de(N.friendlyName)}"
                                    data-peer-vol-id="${de(N.entityId)}"
                                    data-value="${N.volumePercent}"
                                    style="--slider-pct:${N.volumePercent}%;--slider-ratio:${(N.volumePercent/100).toFixed(4)};"
                                  >
                                    <div class="mj-slider-rail">
                                      <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                                    </div>
                                  </div>
                                  <span class="group-vol-pct">${N.volumePercent}%</span>
                                </div>
                              `:""}
                        </div>
                      `}).join("")}
                </div>
              </div>
            `:"";if(this.volumeOpen)Q=`
            ${H}
            <div
              class="media-pill media-volume-open ${V}"
              style="${D}"
              id="media-pill"
            >
              ${_.supportsMute?`
                    <button
                      type="button"
                      class="media-btn ${_.isMuted?"media-btn-muted":""}"
                      id="media-mute-btn"
                      aria-label="${de(Ne("media.mute",p))}"
                    >
                      <ha-icon icon="${E}"></ha-icon>
                    </button>
                  `:`
                    <span class="media-icon media-icon-compact">
                      <ha-icon icon="${E}"></ha-icon>
                    </span>
                  `}
              <div class="volume-track-wrap">
                <div class="volume-header">
                  <span class="volume-device">${de(_.friendlyName)}</span>
                  <span class="volume-value" id="media-volume-value">${_.volumePercent}%</span>
                </div>
                <div
                  class="mj-slider-track"
                  id="media-volume-slider"
                  role="slider"
                  tabindex="0"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${_.volumePercent}"
                  aria-label="${de(Ne("media.volume",p))}"
                  data-value="${_.volumePercent}"
                  style="--slider-pct:${_.volumePercent}%;--slider-ratio:${(_.volumePercent/100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
              </div>
              <button
                type="button"
                class="media-btn"
                id="media-volume-close-btn"
                aria-label="${de(Ne("media.close_volume",p))}"
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          `;else{let N=_.isBuffering?[Ne("media.buffering_state",p),_.friendlyName].filter(Boolean).join(" \xB7 "):_.isPaused?[Ne("media.paused_state",p),_.subtitle||_.friendlyName].filter(Boolean).join(" \xB7 "):_.subtitle,Z=_.isPaused?Ne("media.play",p):Ne("media.pause",p),O=_.isBuffering?'<span class="mj-spin"></span>':`<ha-icon icon="${de(_.isPaused?"mdi:play":_.pauseIcon)}"></ha-icon>`,S=this.lastSwipeDirection==="left"?"slide-in-right":this.lastSwipeDirection==="right"?"slide-in-left":this.lastMediaTransition==="expand"?"pill-expand-in":"";this.lastSwipeDirection=null,this.lastMediaTransition=null;let F=y.length>1?y[(v-1+y.length)%y.length]:null,I=y.length>1?y[(v+1)%y.length]:null,X=`
            <div class="media-swipe-hint ${V}" style="${D}" id="media-swipe-hint" aria-hidden="true">
              <div class="swipe-hint-side swipe-hint-left" id="swipe-hint-left">
                ${F?`<ha-icon icon="mdi:chevron-left"></ha-icon><ha-icon icon="${de(F.icon)}"></ha-icon><span>${de(F.friendlyName)}</span>`:""}
              </div>
              <div class="swipe-hint-down" id="swipe-hint-down">
                <ha-icon icon="mdi:chevron-down"></ha-icon>
                <span>${de(Ne("media.minimize",p))}</span>
              </div>
              <div class="swipe-hint-side swipe-hint-right" id="swipe-hint-right">
                ${I?`<span>${de(I.friendlyName)}</span><ha-icon icon="${de(I.icon)}"></ha-icon><ha-icon icon="mdi:chevron-right"></ha-icon>`:""}
              </div>
            </div>
          `;Q=`
            ${H}
            ${X}
            <div
              class="media-pill ${V} ${_.isPaused?"media-paused":""} ${S}"
              style="${D}"
              id="media-pill"
              role="button"
              tabindex="0"
              aria-label="${de(_.title)}"
            >
              <span class="media-art-slot" id="media-art-slot">
                ${_.pictureUrl?`<img class="media-art" id="media-art-img" src="${de(_.pictureUrl)}" alt="" />`:`<span class="media-icon"><ha-icon icon="${de(_.icon)}"></ha-icon></span>`}
              </span>
              <div class="media-meta">
                <div class="media-title-row">
                  <span class="media-title">${de(_.title)}</span>
                  ${y.length>1?`
                        <button
                          type="button"
                          class="media-switcher"
                          id="media-switch-btn"
                          aria-label="${de(Ne("media.switch_player",p))}"
                        >
                          ${v+1}/${y.length}
                        </button>
                      `:""}
                </div>
                ${N?`<span class="media-subtitle">${de(N)}</span>`:""}
              </div>
              <div class="media-controls">
                ${_.canGroup?`
                      <button
                        type="button"
                        class="media-btn ${this.groupOpen||_.groupedMembersCount>1?"media-btn-active":""}"
                        id="media-group-btn"
                        aria-label="${de(Ne("media.group",p))}"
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
                        aria-label="${de(Ne("media.volume",p))}"
                      >
                        <ha-icon icon="${E}"></ha-icon>
                      </button>
                    `:""}
                <button
                  type="button"
                  class="media-btn media-btn-primary"
                  id="media-pause-btn"
                  aria-label="${de(Z)}"
                >
                  ${O}
                </button>
                ${_.supportsNext?`
                      <button
                        type="button"
                        class="media-btn"
                        id="media-next-btn"
                        aria-label="${de(Ne("media.next",p))}"
                      >
                        <ha-icon icon="mdi:skip-next"></ha-icon>
                      </button>
                    `:""}
              </div>
              ${_.isBuffering?'<div class="media-progress"><div class="media-progress-indeterminate"></div></div>':w!==null?`
                      <div class="media-progress">
                        <div class="media-progress-fill" id="media-progress-fill" style="width:${w.toFixed(1)}%;"></div>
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
          cursor: default;
          gap: 10px;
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
        @keyframes mjSlideInRight {
          from { opacity: 0; transform: translateX(84px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes mjSlideInLeft {
          from { opacity: 0; transform: translateX(-84px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes mjPillExpandIn {
          from { opacity: 0; transform: translate(28px, 22px) scale(0.84); }
          to { opacity: 1; transform: translate(0, 0) scale(1); }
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
          flex: 1;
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
        .mj-slider-track.group-vol-slider {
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
          appearance: none;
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
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease;
        }
        .media-switcher:hover {
          background: rgba(76, 175, 80, 0.26);
        }
        .media-switcher:active {
          transform: scale(0.92);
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
        .media-group-backdrop {
          position: fixed;
          inset: 0;
          pointer-events: auto;
          background: transparent;
          z-index: 5;
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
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
          width: 22px;
          height: 22px;
          border-radius: 7px;
          background: rgba(127, 127, 127, 0.18);
          color: var(--secondary-text-color, #9e9e9e);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 14px;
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
          padding-left: 30px;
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
        .volume-track-wrap {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 4px;
          flex: 1;
          min-width: 0;
        }
        .volume-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .volume-device {
          font-size: 11.5px;
          font-weight: 600;
          color: var(--primary-text-color, #ffffff);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .volume-value {
          font-size: 11.5px;
          font-weight: 700;
          color: #66bb6a;
          font-variant-numeric: tabular-nums;
          flex-shrink: 0;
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
      ${Q}
      <nav class="nav-shell ${P}" style="${T}" aria-label="Dashboard navigation">
        ${f.map(E=>`
              <button
                type="button"
                class="nav-btn ${E.selected?"selected":""}"
                data-url="${de(E.url)}"
                data-selected="${E.selected?"1":"0"}"
                aria-current="${E.selected?"page":"false"}"
                aria-label="${de(E.label)}"
              >
                <span class="icon-pill">
                  <ha-icon icon="${de(E.icon)}"></ha-icon>
                  ${E.hasBadge?`<span class="badge-dot" style="background:${de(E.badgeColor)};"></span>`:""}
                </span>
                ${h&&E.label?`<span class="nav-label">${de(E.label)}</span>`:""}
              </button>
            `).join("")}
      </nav>
    `,this.syncProgressTicker(_),_)if(this.mediaMinimized)this.shadowRoot.getElementById("media-fab")?.addEventListener("click",()=>{Me("selection"),this.lastMediaTransition="expand",this.mediaMinimized=!1,this.render(!0)});else{let E=()=>t.media_popup_hash?(this.groupOpen&&(this.groupOpen=!1,this.render(!0)),window.location.hash!==t.media_popup_hash&&(window.location.hash=t.media_popup_hash),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:t.media_popup_hash},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})),!0):!1,V=()=>{this.groupOpen&&(this.groupOpen=!1,this.render(!0)),(e.isConnected?e:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:_.entityId},bubbles:!0,composed:!0}))},Y=N=>{if(y.length<=1){this.isSwipingMedia=!1;return}let Z=(v+N+y.length)%y.length;this.selectedMediaEntityId=y[Z].entityId,this.groupOpen=!1,this.volumeOpen=!1,this.isSwipingMedia=!1,Me("selection"),this.render(!0)},H=()=>{Me("selection"),this.lastMediaTransition="minimize",this.mediaMinimized=!0,this.groupOpen=!1,this.volumeOpen=!1,this.isDraggingVolume=!1,this.isSwipingMedia=!1,this.render(!0)};if(this.groupOpen&&_.canGroup&&(this.shadowRoot.getElementById("media-group-backdrop")?.addEventListener("click",N=>{N.stopPropagation(),!this.isDraggingVolume&&(Me("selection"),this.groupOpen=!1,this.render(!0))}),this.shadowRoot.getElementById("media-group-close-btn")?.addEventListener("click",N=>{N.stopPropagation(),Me("selection"),this.groupOpen=!1,this.render(!0)}),this.shadowRoot.querySelectorAll(".group-peer-toggle").forEach(N=>{N.addEventListener("click",Z=>{Z.stopPropagation();let O=N.getAttribute("data-peer-id"),S=N.getAttribute("data-peer-name")||O,F=N.getAttribute("data-leader")==="1",I=N.getAttribute("data-member")==="1";if(!O||F||!r||this.pendingGroupPeers.has(O))return;Me("light"),this.pendingGroupPeers.set(O,{targetInGroup:!I,startedAt:Date.now()}),this.render(!0);let X=I?r.callService("media_player","unjoin",{entity_id:O}):r.callService("media_player","join",{entity_id:_.groupLeaderId||_.entityId,group_members:[O]});Promise.resolve(X).catch(()=>{this.pendingGroupPeers.delete(O),this.render(!0),ws(e,Ne("media.group_error",p,{name:S}))})})}),this.shadowRoot.querySelectorAll(".group-vol-slider").forEach(N=>{let Z=N.getAttribute("data-peer-vol-id"),O=N.parentElement?.querySelector(".group-vol-pct"),S=null,F=I=>{if(!Z)return;let X=Math.max(0,Math.min(1,Number(I)/100));r?.callService("media_player","volume_set",{entity_id:Z,volume_level:Number(X.toFixed(2))})};rn(N,{min:0,max:100,onDragStart:()=>{this.isDraggingVolume=!0},onInput:I=>{O&&(O.textContent=`${I}%`),S===null&&(S=window.setTimeout(()=>{S=null,F(Number(N.getAttribute("data-value")??I))},120))},onCommit:I=>{S!==null&&(window.clearTimeout(S),S=null),F(I)},onDragEnd:()=>{this.isDraggingVolume=!1}})})),this.volumeOpen){let N=_.volumeEntityId||_.entityId;this.shadowRoot.getElementById("media-mute-btn")?.addEventListener("click",X=>{X.stopPropagation(),Me("light"),this.scheduleVolumeAutoClose(),r?.callService("media_player","volume_mute",{entity_id:N,is_volume_muted:!_.isMuted})}),this.shadowRoot.getElementById("media-volume-close-btn")?.addEventListener("click",X=>{X.stopPropagation(),Me("selection"),this.volumeOpen=!1,this.isDraggingVolume=!1,this.volumeAutoCloseTimer!==null&&(window.clearTimeout(this.volumeAutoCloseTimer),this.volumeAutoCloseTimer=null),this.render(!0)});let S=this.shadowRoot.getElementById("media-volume-slider"),F=this.shadowRoot.getElementById("media-volume-value"),I=X=>{let me=Math.max(0,Math.min(1,Number(X)/100));r?.callService("media_player","volume_set",{entity_id:N,volume_level:Number(me.toFixed(2))})};rn(S,{min:0,max:100,onDragStart:()=>{this.isDraggingVolume=!0,this.scheduleVolumeAutoClose()},onInput:X=>{F&&(F.textContent=`${X}%`),this.scheduleVolumeAutoClose(),this.volumeCommitTimer===null&&(this.volumeCommitTimer=window.setTimeout(()=>{this.volumeCommitTimer=null,I(Number(S.getAttribute("data-value")??X))},120))},onCommit:X=>{this.volumeCommitTimer!==null&&(window.clearTimeout(this.volumeCommitTimer),this.volumeCommitTimer=null),I(X),this.scheduleVolumeAutoClose()},onDragEnd:()=>{this.isDraggingVolume=!1,this.scheduleVolumeAutoClose()}})}else{let N=this.shadowRoot.getElementById("media-art-img");N&&_.pictureUrl&&N.addEventListener("error",()=>{ei.size>100&&ei.clear(),ei.add(_.pictureUrl);let ie=this.shadowRoot?.getElementById("media-art-slot");ie&&(ie.innerHTML=`<span class="media-icon"><ha-icon icon="${de(_.icon)}"></ha-icon></span>`)});let Z=!1;this.shadowRoot.getElementById("media-switch-btn")?.addEventListener("click",ie=>{if(ie.stopPropagation(),Z){Z=!1;return}this.lastSwipeDirection="left",Y(1)}),this.shadowRoot.getElementById("media-group-btn")?.addEventListener("click",ie=>{ie.stopPropagation(),Me("selection"),this.groupOpen=!this.groupOpen,this.groupOpen&&(this.volumeOpen=!1),this.render(!0)}),this.shadowRoot.getElementById("media-volume-btn")?.addEventListener("click",ie=>{ie.stopPropagation(),Me("selection"),this.groupOpen=!1,this.volumeOpen=!0,this.scheduleVolumeAutoClose(),this.render(!0)}),this.shadowRoot.getElementById("media-pause-btn")?.addEventListener("click",ie=>{ie.stopPropagation(),Me("light"),_.isPaused?(ti.delete(_.entityId),r?.callService("media_player",_.playService,{entity_id:_.entityId})):(ti.set(_.entityId,Date.now()),r?.callService("media_player",_.pauseService,{entity_id:_.entityId}))}),this.shadowRoot.getElementById("media-next-btn")?.addEventListener("click",ie=>{ie.stopPropagation(),Me("light"),r?.callService("media_player","media_next_track",{entity_id:_.entityId})});let I=this.shadowRoot.getElementById("media-pill"),X=this.shadowRoot.getElementById("media-swipe-hint"),me=52,G=44,ce=o&&l==="right"?-1:1,ye=null,se=0,oe=0,le=0,q=!1,J=null,ne=!1,Te=()=>{X?.classList.remove("is-active","dir-left","dir-right","dir-down","swipe-ready"),I?.classList.remove("swipe-ready")},xt=()=>{Te(),I&&(I.style.transition="transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 200ms ease",I.style.transform="",I.style.opacity="")},rt=(ie,_e=130)=>{let Ie=Math.abs(ie);return Ie<=_e?ie:Math.sign(ie)*(_e+(Ie-_e)*.28)},nt=(ie=0)=>{this.pendingDeferredRender&&(ie>0?window.setTimeout(()=>{!this.isSwipingMedia&&this.pendingDeferredRender&&this.render(!1)},ie):this.render(!1))},ht=ie=>{if(!q||ie.pointerId!==ye||!I)return;let _e=ie.clientX-se,Ie=ie.clientY-oe;if((Math.abs(_e)>6||Math.abs(Ie)>6)&&this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),!J&&(Math.abs(_e)>6||Math.abs(Ie)>6)){J=Math.abs(_e)>=Math.abs(Ie)?"x":"y";try{I.setPointerCapture(ie.pointerId)}catch{}}if(J==="x"){let We=_e-Math.sign(_e)*6;if(y.length>1){let De=rt(We,130),He=Math.abs(_e)>=me;I.style.transition="none",I.style.transform=`translateX(${De.toFixed(1)}px)`,I.style.opacity=String(Math.max(.45,1-Math.abs(De)/260).toFixed(2)),I.classList.toggle("swipe-ready",He),X&&(X.classList.add("is-active"),X.classList.toggle("dir-left",_e<0),X.classList.toggle("dir-right",_e>0),X.classList.remove("dir-down"),X.classList.toggle("swipe-ready",He)),He!==ne&&(ne=He,He&&Me("light"))}else{let De=rt(We*.25,28);I.style.transition="none",I.style.transform=`translateX(${De.toFixed(1)}px)`}}else if(J==="y")if(Ie>0){let We=Math.max(0,Ie-6),De=rt(We,86),He=Math.min(1,We/G),st=ce*He*22,Ze=Math.max(.84,1-De/380),Ye=Ie>=G;I.style.transition="none",I.style.transform=`translate(${st.toFixed(1)}px, ${De.toFixed(1)}px) scale(${Ze.toFixed(3)})`,I.style.opacity=String(Math.max(.32,1-De/135).toFixed(2)),I.classList.toggle("swipe-ready",Ye),X&&(X.classList.add("is-active","dir-down"),X.classList.remove("dir-left","dir-right"),X.classList.toggle("swipe-ready",Ye)),Ye!==ne&&(ne=Ye,Ye&&Me("light"))}else{let We=Math.max(-12,Ie*.16);I.style.transition="none",I.style.transform=`translateY(${We.toFixed(1)}px)`,I.style.opacity="1",Te(),ne=!1}},at=()=>{window.removeEventListener("pointermove",ht),window.removeEventListener("pointerup",Gt),window.removeEventListener("pointercancel",pt),this.activeSwipeCleanup===at&&(this.activeSwipeCleanup=null)},Gt=ie=>{if(!q||ie.pointerId!==ye)return;this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),at(),q=!1,ye=null;let _e=ie.clientX-se,Ie=ie.clientY-oe,We=Math.max(16,performance.now()-le),De=Math.abs(_e)/We,He=Ie/We;if(J==="y"&&(Ie>=G||Ie>=22&&He>=.28)){Z=!0,J=null,ne=!1,Te(),I?(I.style.transition="transform 175ms cubic-bezier(0.32, 0, 0.2, 1), opacity 165ms ease",I.style.transform=`translate(${ce*56}px, 58px) scale(0.42)`,I.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,H()},170)):H();return}if(J==="x"&&y.length>1&&(Math.abs(_e)>=me||Math.abs(_e)>=24&&De>=.3)){Z=!0,J=null,ne=!1;let Ze=_e<0?"left":"right",Ye=_e<0?"-115%":"115%",zr=_e<0?1:-1;this.lastSwipeDirection=Ze,Te(),I?(I.style.transition="transform 170ms cubic-bezier(0.2, 0, 0.2, 1), opacity 160ms ease",I.style.transform=`translateX(${Ye})`,I.style.opacity="0",this.swipeAnimTimer=window.setTimeout(()=>{this.swipeAnimTimer=null,Y(zr)},165)):Y(zr);return}let st=!!J&&(Math.abs(_e)>10||Math.abs(Ie)>10);st&&(Z=!0),J?xt():Te(),J=null,ne=!1,this.isSwipingMedia=!1,nt(st?250:0)},pt=ie=>{!q||ie.pointerId!==ye||(this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),at(),q=!1,ye=null,J=null,ne=!1,xt(),this.isSwipingMedia=!1,nt(250))};I?.addEventListener("animationend",()=>{I.classList.remove("slide-in-right","slide-in-left","pill-expand-in")}),I?.addEventListener("pointerdown",ie=>{ie.pointerType==="mouse"&&ie.button!==0||ie.target.closest(".media-btn")||q||this.swipeAnimTimer!==null||(I.classList.remove("slide-in-right","slide-in-left","pill-expand-in"),ye=ie.pointerId,se=ie.clientX,oe=ie.clientY,le=performance.now(),Z=!1,q=!0,J=null,ne=!1,this.isSwipingMedia=!0,window.addEventListener("pointermove",ht,{passive:!0}),window.addEventListener("pointerup",Gt),window.addEventListener("pointercancel",pt),this.activeSwipeCleanup=at,this.mediaHoldTimer!==null&&(window.clearTimeout(this.mediaHoldTimer),this.mediaHoldTimer=null),t.media_popup_hash&&(this.mediaHoldTimer=window.setTimeout(()=>{this.mediaHoldTimer=null,Z=!0,q=!1,ye=null,J=null,ne=!1,at(),Te(),this.isSwipingMedia=!1,Me("medium"),E()},520)))}),I?.addEventListener("click",ie=>{if(!ie.target.closest("button")){if(Z){Z=!1;return}if(this.groupOpen){Me("selection"),this.groupOpen=!1,this.render(!0);return}Me("selection"),V()}}),I?.addEventListener("keydown",ie=>{(ie.key==="Enter"||ie.key===" ")&&(ie.preventDefault(),Me("selection"),V())})}}this.shadowRoot.querySelectorAll(".nav-btn").forEach(E=>{E.addEventListener("click",()=>{let V=E.getAttribute("data-url");if(!V)return;Me("selection");let Y=(window.location.pathname||"").replace(/\/+$/,""),H=V.replace(/\/+$/,"");if(Y===H&&!window.location.hash){hs();return}typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),window.history.pushState(null,"",V),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))})})}},Ji=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hassThrottleTimer=null,this._styledSectionsContainer=null,this.shadowRoot.innerHTML='<style>:host{display:block;pointer-events:none;}.spacer{height:0;}</style><div class="spacer"></div>'}static getConfigForm(){return{schema:[{name:"base_path",selector:{text:{}}},{name:"desktop_position",selector:{select:{mode:"dropdown",options:[{value:"left",label:"Left rail"},{value:"right",label:"Right rail"},{value:"bottom",label:"Bottom bar"}]}}},{name:"desktop_min_width",selector:{number:{min:600,max:1600,step:16,unit_of_measurement:"px"}}},{name:"mobile_mode",selector:{select:{mode:"dropdown",options:[{value:"docked",label:"Docked full-width"},{value:"floating",label:"Floating pill"}]}}},{name:"mobile_show_labels",selector:{boolean:{}}},{name:"show_media_player",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return Ne(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{base_path:"/lovelace",desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0,routes:[]}}setConfig(e){this._config={base_path:"",desktop_position:"left",desktop_min_width:1024,desktop_show_labels:!0,mobile_mode:"docked",mobile_show_labels:!0,routes:[],...e||{}},this.isConnected&&Zt.registerHost(this)}connectedCallback(){Zt.registerHost(this)}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null),this._clearDesktopPadding(),Zt.unregisterHost(this)}set hass(e){this._hass=e,this.isConnected&&this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{this._hassThrottleTimer=null,this.isConnected&&Zt.render(!1)},300))}_clearDesktopPadding(){this._styledSectionsContainer&&(this._styledSectionsContainer.style.removeProperty("padding-left"),this._styledSectionsContainer.style.removeProperty("padding-right"),this._styledSectionsContainer=null)}_applyLayoutClearance(e,t,r,n=!1){let a=this.shadowRoot?.querySelector(".spacer");if(!e){if(this._clearDesktopPadding(),a){let c=r==="floating"?96:90;a.style.height=`${c+(n?94:0)}px`}return}if(t==="bottom"){this._clearDesktopPadding(),a&&(a.style.height="84px");return}a&&(a.style.height="0px");let s=us(this);s&&(this._styledSectionsContainer&&this._styledSectionsContainer!==s&&this._clearDesktopPadding(),this._styledSectionsContainer=s,t==="right"?(s.style.paddingRight="96px",s.style.removeProperty("padding-left")):(s.style.paddingLeft="96px",s.style.removeProperty("padding-right")))}getCardSize(){return 0}getGridOptions(){return{columns:"full",rows:"auto"}}};customElements.get("mj-navbar-card")||customElements.define("mj-navbar-card",Ji);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-navbar-card")||window.customCards.push({type:"mj-navbar-card",name:"MJ Navbar card",description:"First-party responsive bottom bar and desktop rail with live badges and zero HACS dependencies.",preview:!1});var er={en:{"card.name":"MJ Popup card","card.description":"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.","action.close":"Close","empty.all_clear":"Nothing active right now","toast.action_sent":"Done: {name}","editor.hash":"URL hash (e.g. #active-lights)","editor.name":"Title","editor.icon":"Icon","editor.width_desktop":"Desktop width (small, medium, large, full or px)"},da:{"card.name":"MJ Popup-kort","card.description":"Hash-styret popup bygget direkte p\xE5 Home Assistants native adaptive dialog og bottom-sheet.","action.close":"Luk","empty.all_clear":"Intet aktivt lige nu","toast.action_sent":"Udf\xF8rt: {name}","editor.hash":"URL-hash (fx #active-lights)","editor.name":"Titel","editor.icon":"Ikon","editor.width_desktop":"Desktop-bredde (small, medium, large, full eller px)"}},tr=null;function $s(){if(!tr)if(typeof window.loadCardHelpers=="function")tr=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return tr}function ir(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function ii(i,e="en",t={}){let n=(er[e]||er.en)[i]??er.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(s));return n}function Mt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function dn(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Es(i){let e=String(i||"").trim().toLowerCase();if(["small","medium","large","full"].includes(e))return e;let t=Number.parseInt(e,10);if(!Number.isNaN(t)){if(t<=520)return"small";if(t>=640)return"large"}return"medium"}function Cs(){return customElements.get("ha-adaptive-dialog")?"ha-adaptive-dialog":customElements.get("ha-dialog")?"ha-dialog":null}function rr(i,e){if(!e||typeof e!="object")return!0;let t=e.condition||"state";if(t==="or")return(Array.isArray(e.conditions)?e.conditions:[]).some(n=>rr(i,n));if(t==="and")return(Array.isArray(e.conditions)?e.conditions:[]).every(n=>rr(i,n));if(t==="state"){let r=e.entity,n=r?i?.states?.[r]?.state:void 0;return e.state!==void 0?Array.isArray(e.state)?e.state.includes(n):n===e.state:e.state_not!==void 0?Array.isArray(e.state_not)?!e.state_not.includes(n):n!==e.state_not:!0}if(t==="numeric_state"){let r=e.entity,n=r?i?.states?.[r]?.state:void 0,a=Number(n);return!(Number.isNaN(a)||e.above!==void 0&&!(a>Number(e.above))||e.below!==void 0&&!(a<Number(e.below)))}if(t==="not_tv_passthrough"){let r=e.entity,n=r?i?.states?.[r]:null;if(!n)return!1;let a=n.attributes||{};if(a.device_class==="tv")return!0;let s=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,c=String(a.media_title||a.app_name||"").trim(),d=String(a.source||"").trim();return c&&s.test(c)||d&&s.test(d)?(Array.isArray(e.same_area_tvs)?e.same_area_tvs:[]).length===0:!0}return!0}function un(i,e){return!Array.isArray(e)||e.length===0?!0:e.every(t=>rr(i,t))}function Ts(i){let e=String(i||"").trim();if(!e)return"";if(e.startsWith("/")||e.startsWith("#"))return e;let t=(window.location.pathname||"/").split("/").filter(Boolean);return`${t[0]?`/${t[0]}`:""}/${e}`}function As(i){let e=i?.grid_options?.columns;if(e==="full"||e===12||e===void 0)return 12;let t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=12?t:12}var nr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._isOpen=!1,this._openToken=0,this._activeDialogEl=null,this._fallbackPortal=null,this._fallbackRoot=null,this._cardHelpers=null,this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._builtEntries=[],this._cardsBuilt=!1,this._previousBodyOverflow="",this._boundHashCheck=()=>this._syncWithLocationHash(),this._boundDirectOpen=e=>{let t=e?.detail?.hash;t&&t===this._config?.hash&&this.open(!0)},this._boundKeyDown=e=>{this._isOpen&&!this._activeDialogEl&&e.key==="Escape"&&(e.preventDefault(),this.close())},this._renderHostBase()}static getConfigForm(){return{schema:[{name:"hash",required:!0,selector:{text:{}}},{name:"name",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"width_desktop",selector:{text:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ii(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{hash:"#popup",name:"Popup",icon:"mdi:window-maximize",width_desktop:"580px",cards:[]}}setConfig(e){let t=String(e?.hash||"").trim(),r=t?t.startsWith("#")?t:`#${t}`:"";this._config={hash:r,name:"",icon:"",width_desktop:"580px",sub_buttons:[],cards:[],...e||{}},this._config.hash=r,this._teardownAll(),this.isConnected&&this._syncWithLocationHash()}connectedCallback(){window.addEventListener("hashchange",this._boundHashCheck),window.addEventListener("popstate",this._boundHashCheck),window.addEventListener("location-changed",this._boundHashCheck),window.addEventListener("mj-open-popup",this._boundDirectOpen),window.addEventListener("keydown",this._boundKeyDown),this._syncWithLocationHash()}disconnectedCallback(){window.removeEventListener("hashchange",this._boundHashCheck),window.removeEventListener("popstate",this._boundHashCheck),window.removeEventListener("location-changed",this._boundHashCheck),window.removeEventListener("mj-open-popup",this._boundDirectOpen),window.removeEventListener("keydown",this._boundKeyDown),this._teardownAll()}set hass(e){this._hass=e,this._activeDialogEl&&"hass"in this._activeDialogEl&&(this._activeDialogEl.hass=e),this._isOpen&&this._propagateHassAndVisibility()}getCardSize(){return 0}getGridOptions(){return{columns:12,rows:0}}_renderHostBase(){this.shadowRoot.innerHTML=`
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
          --ha-dialog-max-width: ${Mt(this._config?.width_desktop||"580px")};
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
          gap: 8px;
          align-items: start;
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
    `}_ensureContentContainer(){if(!this._contentWrapper){let e=ir(this._config,this._hass);this._contentWrapper=document.createElement("div"),this._contentWrapper.className="popup-content-root",this._cardsGridEl=document.createElement("div"),this._cardsGridEl.className="cards-grid",this._emptyStateEl=document.createElement("div"),this._emptyStateEl.className="empty-state",this._emptyStateEl.hidden=!0,this._emptyStateEl.textContent=ii("empty.all_clear",e),this._contentWrapper.appendChild(this._cardsGridEl),this._contentWrapper.appendChild(this._emptyStateEl)}}_syncWithLocationHash(){if(!this._config?.hash)return;window.location.hash===this._config.hash?this._isOpen||this.open(!1):this._isOpen&&this._closeInternal()}async open(e=!1){if(this._isOpen&&!e)return;this._destroyActiveDialogOnly(),this._isOpen=!0;let t=++this._openToken;if(this._ensureContentContainer(),!this._cardsBuilt&&(await this._buildChildCards(),t!==this._openToken||!this._isOpen))return;this._propagateHassAndVisibility();let r=Cs();if(r){this._mountFreshNativeDialog(r,t);return}this._openFallbackDialog()}_mountFreshNativeDialog(e,t){this._renderHostBase();let r=this.shadowRoot.getElementById("dialog-mount");if(!r)return;let n=ir(this._config,this._hass),a=Es(this._config.width_desktop),s=document.createElement(e);s.setAttribute("width",a),s.setAttribute("header-title",this._config.name||""),s.headerTitle=this._config.name||"",s.width=a,this._hass&&(s.hass=this._hass);let c=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];if(c.length>0){let o=document.createElement("div");o.setAttribute("slot","headerActionItems"),o.className="dialog-header-actions";for(let l of c){let u=l.show_name!==!1&&!!l.name,h=l.show_icon!==!1&&!!l.icon,p=document.createElement("button");p.type="button",p.className=u?"header-text-btn":"header-icon-btn",p.setAttribute("aria-label",l.name||""),p.title=l.name||"",p.innerHTML=`${h?`<ha-icon icon="${Mt(l.icon)}"></ha-icon>`:""}${u?`<span>${Mt(l.name)}</span>`:""}`,p.addEventListener("click",()=>{l.tap_action&&this._runSubButtonAction(l.tap_action,l.name||"",n)}),o.appendChild(p)}s.appendChild(o)}s.appendChild(this._contentWrapper);let d=()=>{t===this._openToken&&(this._isOpen=!1,this._destroyActiveDialogOnly(),this._clearMatchingHash())};s.addEventListener("closed",d),s.addEventListener("after-hide",d),r.appendChild(s),this._activeDialogEl=s,window.requestAnimationFrame(()=>{t===this._openToken&&this._activeDialogEl===s&&this._isOpen&&(s.open=!0)})}_openFallbackDialog(){this._previousBodyOverflow=document.body.style.overflow||"",document.body.style.overflow="hidden";let e=ir(this._config,this._hass),t=this._config.width_desktop||"580px";this._fallbackPortal=document.createElement("div"),this._fallbackPortal.style.cssText="position:fixed;inset:0;z-index:7;",this._fallbackRoot=this._fallbackPortal.attachShadow({mode:"open"});for(let n of["hass-more-info","hass-notification","hass-action","show-dialog"])this._fallbackPortal.addEventListener(n,a=>{a.stopPropagation(),(this.isConnected?this:document.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent(n,{detail:a.detail,bubbles:!0,composed:!0}))});this._fallbackRoot.innerHTML=`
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
          .sheet { width: min(${Mt(t)}, calc(100vw - 48px)); max-height: 85vh; border-radius: 20px; }
        }
      </style>
      <div class="backdrop">
        <div class="sheet">
          <div class="header">
            <span class="header-title">${Mt(this._config.name||"")}</span>
            <button type="button" class="close-btn" id="close-btn" aria-label="${Mt(ii("action.close",e))}">
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
          <div class="body" id="fallback-body"></div>
        </div>
      </div>
    `,this._fallbackRoot.getElementById("fallback-body")?.appendChild(this._contentWrapper);let r=this._fallbackRoot.querySelector(".backdrop");r?.addEventListener("click",n=>{n.target===r&&this.close()}),this._fallbackRoot.getElementById("close-btn")?.addEventListener("click",()=>this.close()),document.body.appendChild(this._fallbackPortal)}close(){this._clearMatchingHash(),this._closeInternal()}_clearMatchingHash(){if(this._config?.hash&&window.location.hash===this._config.hash){let e=`${window.location.pathname}${window.location.search}`;window.history.replaceState(null,"",e)}}_closeInternal(){!this._isOpen&&!this._activeDialogEl&&!this._fallbackPortal||(this._isOpen=!1,this._openToken+=1,this._activeDialogEl&&(this._activeDialogEl.open=!1),this._destroyActiveDialogOnly())}_destroyActiveDialogOnly(){this._contentWrapper&&this._contentWrapper.parentNode&&this._contentWrapper.parentNode.removeChild(this._contentWrapper),this._activeDialogEl&&(this._activeDialogEl.open=!1,this._activeDialogEl.parentNode&&this._activeDialogEl.parentNode.removeChild(this._activeDialogEl),this._activeDialogEl=null),this._fallbackPortal&&(document.body.style.overflow=this._previousBodyOverflow,this._fallbackPortal.parentNode&&this._fallbackPortal.parentNode.removeChild(this._fallbackPortal),this._fallbackPortal=null,this._fallbackRoot=null)}_teardownAll(){this._isOpen=!1,this._openToken+=1,this._destroyActiveDialogOnly(),this._contentWrapper=null,this._cardsGridEl=null,this._emptyStateEl=null,this._cardsBuilt=!1,this._builtEntries=[]}_runSubButtonAction(e,t,r){let n=e.action;if(n==="navigate"&&e.navigation_path){dn("selection");let a=Ts(e.navigation_path);this._closeInternal(),a&&(window.history.pushState(null,"",a),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0})));return}if(n==="perform-action"&&e.perform_action&&this._hass){let[a,s]=String(e.perform_action).split(".");a&&s&&(dn("medium"),this._hass.callService(a,s,e.data||{},e.target||void 0),t&&this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:ii("toast.action_sent",r,{name:t}),duration:2800},bubbles:!0,composed:!0})))}}async _buildChildCards(){if(!this._cardsGridEl||(this._cardHelpers||(this._cardHelpers=await $s()),!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function"))return;this._cardsGridEl.innerHTML="",this._builtEntries=[];let e=Array.isArray(this._config.cards)?this._config.cards:[];for(let t of e){if(!t||typeof t!="object")continue;let r=document.createElement("div");if(r.className="card-slot",r.style.gridColumn=`span ${As(t)}`,t.type==="grid"&&Array.isArray(t.cards)){let n=Math.max(1,Number(t.columns??2)),a=document.createElement("div");a.className="nested-grid",a.style.gridTemplateColumns=`repeat(${n}, minmax(0, 1fr))`;let s=[];for(let c of t.cards)try{let d=this._cardHelpers.createCardElement(c);this._hass&&(d.hass=this._hass);let o=document.createElement("div");o.className="nested-slot",o.appendChild(d),a.appendChild(o),s.push({element:d,slot:o,visibility:c.visibility||null})}catch{}r.appendChild(a),this._cardsGridEl.appendChild(r),this._builtEntries.push({isGrid:!0,slot:r,visibility:t.visibility||null,children:s});continue}try{let n=this._cardHelpers.createCardElement(t);this._hass&&(n.hass=this._hass),r.appendChild(n),this._cardsGridEl.appendChild(r),this._builtEntries.push({isGrid:!1,element:n,slot:r,visibility:t.visibility||null})}catch{}}this._cardsBuilt=!0}_propagateHassAndVisibility(){if(!this._hass)return;let e=0;for(let t of this._builtEntries){let r=un(this._hass,t.visibility);if(t.isGrid){let n=0;for(let s of t.children){let c=r&&un(this._hass,s.visibility);s.slot.hidden=!c,c&&(n+=1,"hass"in s.element&&(s.element.hass=this._hass))}let a=r&&n>0;t.slot.hidden=!a,a&&(e+=1)}else t.slot.hidden=!r,r&&(e+=1,"hass"in t.element&&(t.element.hass=this._hass))}this._emptyStateEl&&(this._emptyStateEl.hidden=e>0)}};customElements.get("mj-popup-card")||customElements.define("mj-popup-card",nr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-popup-card")||window.customCards.push({type:"mj-popup-card",name:"MJ Popup card",description:"Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.",preview:!1});var ar={en:{"card.name":"MJ Quick launcher","card.description":"Native-look frameless quick launcher pills and dynamic live status grid.","empty.no_items":"No quick actions configured","editor.title":"Title (optional)","editor.layout":"Layout","editor.card_surface":"Wrap in card background","editor.wrap_on_desktop":"Wrap pills on wider screens","live.active_lights":"Lights","live.lights_on_count":"{count} on","live.all_lights_off":"All off","live.playing_now":"Media","live.media_active_count":"{count} active","live.media_playing":"Playing","live.media_paused":"Paused","live.media_on":"On","live.energy_price":"Electricity","live.cheap_now":"Cheap now","live.lowest_at":"Lowest {time}","live.blinds":"Blinds","live.blinds_count":"{count} blinds","live.blinds_open_count":"{count} open","live.blinds_all_closed":"All closed","live.heating":"Heating","live.heating_rooms_count":"{count} active","live.cameras":"Cameras","live.cameras_count":"{count} live","live.camera_activity":"Activity detected","live.vehicle_charging":"Charging","live.vehicle_climate_on":"Climate on","live.vehicle_unlocked":"Unlocked","live.vehicle_open":"Open","live.vehicle_eta":"ETA {time}","live.vehicle_eta_distance":"ETA {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Plug in","live.vehicle_plug_in_cheap":"{level}% \xB7 Cheap power","live.vehicles_attention_count":"{count} vehicles","live.preheat_vehicle":"Preheat vehicle","live.preheat_outside":"{temp} outside","live.preheat_before_event":"{temp} \xB7 Before {time}","live.calendar":"Calendar","live.calendar_now":"Now","live.calendar_tomorrow":"Tomorrow {time}","live.alert":"Alert","live.alerts_count":"{count} active","live.perimeter":"Doors & safety","live.perimeter_clear":"All closed","live.perimeter_open":"{count} open","live.presence":"Indoor activity","live.presence_quiet":"Quiet","live.presence_active":"{count} active","live.indoor_air":"Indoor air","live.high_humidity":"{value}% humidity","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Appliances","live.appliances_active_count":"{count} active","live.appliance_running":"Running","live.appliance_cleaning":"Cleaning","live.appliance_mowing":"Mowing","live.appliance_returning":"Returning","live.system":"System","live.low_battery":"Low battery","live.low_battery_single":"{level}% left","live.low_battery_multi":"{count} low \xB7 {level}%","live.updates":"Updates","live.updates_ready":"{count} ready","live.unavailable":"Unavailable","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Check backup","live.system_attention_count":"{count} need attention","toast.action_sent":"Sent: {name}","toast.preheat_sent":"Preheat sent to {name}","toast.turned_on":"Started: {name}","toast.turned_off":"Stopped: {name}"},da:{"card.name":"MJ Hurtigstarter","card.description":"Rammel\xF8se hurtigknapper og dynamisk live-statusgrid i native stil.","empty.no_items":"Ingen hurtighandlinger konfigureret","editor.title":"Titel (valgfrit)","editor.layout":"Layout","editor.card_surface":"Vis kortbaggrund omkring r\xE6kke","editor.wrap_on_desktop":"Ombryd knapper p\xE5 bredere sk\xE6rme","live.active_lights":"Lys","live.lights_on_count":"{count} t\xE6ndt","live.all_lights_off":"Alt slukket","live.playing_now":"Medier","live.media_active_count":"{count} aktive","live.media_playing":"Afspiller","live.media_paused":"Sat p\xE5 pause","live.media_on":"T\xE6ndt","live.energy_price":"Elpris","live.cheap_now":"Billig nu","live.lowest_at":"Billigst {time}","live.blinds":"Gardiner","live.blinds_count":"{count} gardiner","live.blinds_open_count":"{count} \xE5bne","live.blinds_all_closed":"Alle lukket","live.heating":"Varme","live.heating_rooms_count":"{count} aktive","live.cameras":"Kameraer","live.cameras_count":"{count} live","live.camera_activity":"Aktivitet registreret","live.vehicle_charging":"Lader","live.vehicle_climate_on":"Klima t\xE6ndt","live.vehicle_unlocked":"Ul\xE5st","live.vehicle_open":"\xC5ben","live.vehicle_eta":"Ankomst {time}","live.vehicle_eta_distance":"Ankomst {time} \xB7 {distance}","live.vehicle_plug_in":"{level}% \xB7 Tilslut oplader","live.vehicle_plug_in_cheap":"{level}% \xB7 Billig str\xF8m","live.vehicles_attention_count":"{count} biler","live.preheat_vehicle":"Forvarm bil","live.preheat_outside":"{temp} ude","live.preheat_before_event":"{temp} \xB7 F\xF8r {time}","live.calendar":"Kalender","live.calendar_now":"Nu","live.calendar_tomorrow":"I morgen {time}","live.alert":"Advarsel","live.alerts_count":"{count} aktive","live.perimeter":"D\xF8re & sikkerhed","live.perimeter_clear":"Alt lukket","live.perimeter_open":"{count} \xE5bne","live.presence":"Indend\xF8rs aktivitet","live.presence_quiet":"Stille","live.presence_active":"{count} aktive","live.indoor_air":"Indeklima","live.high_humidity":"{value}% fugt","live.high_pm25":"PM2.5 {value}","live.high_co2":"CO2 {value} ppm","live.high_aqi":"AQI {value}","live.appliances":"Apparater","live.appliances_active_count":"{count} aktive","live.appliance_running":"Aktiv","live.appliance_cleaning":"Reng\xF8r","live.appliance_mowing":"Klipper","live.appliance_returning":"K\xF8rer hjem","live.system":"System","live.low_battery":"Lavt batteri","live.low_battery_single":"{level}% tilbage","live.low_battery_multi":"{count} lave \xB7 {level}%","live.updates":"Opdateringer","live.updates_ready":"{count} klar","live.unavailable":"Utilg\xE6ngelige","live.unavailable_count":"{count} offline","live.backup_issue":"Backup","live.backup_error":"Tjek backup","live.system_attention_count":"{count} kr\xE6ver fokus","toast.action_sent":"Sendt: {name}","toast.preheat_sent":"Forvarmning sendt til {name}","toast.turned_on":"Startet: {name}","toast.turned_off":"Stoppet: {name}"}},hn={neutral:{iconBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",activeBg:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14)",activeBorder:"rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.3)",fg:"var(--secondary-text-color)"},primary:{iconBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",activeBg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)",fg:"var(--primary-color, #03a9f4)"},amber:{iconBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",activeBg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",activeBorder:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.42)",fg:"var(--state-light-active-color, #ffc107)"},green:{iconBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",activeBorder:"rgba(var(--rgb-success-color, 76, 175, 80), 0.42)",fg:"var(--success-color, #4caf50)"},red:{iconBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",activeBorder:"rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",fg:"var(--error-color, #f44336)"},orange:{iconBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",activeBorder:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",fg:"var(--warning-color, #ff9800)"},blue:{iconBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",activeBorder:"rgba(var(--rgb-info-color, 3, 169, 244), 0.42)",fg:"var(--info-color, #03a9f4)"},purple:{iconBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",activeBorder:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.42)",fg:"var(--purple-color, #ab47bc)"},indigo:{iconBg:"rgba(63, 81, 181, 0.18)",activeBg:"rgba(63, 81, 181, 0.16)",activeBorder:"rgba(92, 107, 192, 0.42)",fg:"#7986cb"},teal:{iconBg:"rgba(38, 166, 154, 0.18)",activeBg:"rgba(38, 166, 154, 0.16)",activeBorder:"rgba(38, 166, 154, 0.45)",fg:"#26a69a"}};function sr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function z(i,e="en",t={}){let n=(ar[e]||ar.en)[i]??ar.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(s));return n}function Lt(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ms(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Ls(i){return{scene:"mdi:palette-outline",script:"mdi:play-circle-outline",light:"mdi:lightbulb-outline",switch:"mdi:toggle-switch-outline",input_boolean:"mdi:toggle-switch-outline",input_select:"mdi:form-select",button:"mdi:gesture-tap-button",climate:"mdi:thermostat",cover:"mdi:blinds",media_player:"mdi:speaker",vacuum:"mdi:robot-vacuum",camera:"mdi:cctv",calendar:"mdi:calendar"}[i]||"mdi:lightning-bolt-outline"}function ai(i,e){let t=[],r=new Set,n=e||null,a=0;for(;n&&!r.has(n)&&a<6;){r.add(n);let s=i?.devices?.[n];if(!s)break;t.push(s),n=s.parent_device_id||null,a+=1}return t}function ri(i,e){return e?.area_id?e.area_id:ai(i,e?.device_id).find(r=>r.area_id)?.area_id||null}function ge(i,e,t){if(!e||t.has(e)||!i?.states?.[e])return!1;let r=i?.entities?.[e];return!(r&&(r.hidden===!0||r.hidden_by!=null||r.disabled_by!=null||r.device_id&&ai(i,r.device_id).some(a=>a.disabled_by!=null)))}function Is(i){if(!i)return;if(typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll(),i.startsWith("#")){window.location.hash!==i&&(window.location.hash=i),window.dispatchEvent(new CustomEvent("mj-open-popup",{detail:{hash:i},bubbles:!0,composed:!0})),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}));return}let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function ni(i,e,t=3500){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function Ns(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let r=Date.now()-t;return r>=0&&r<e*60*1e3}function Rs(i,e){e&&i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}function Ps(i,e){let t=Number(i);if(Number.isNaN(t))return String(i??"");let r=t.toFixed(2);return e?`${r} ${e}`:r}function pn(i){if(!i)return"";let e=new Date(i);if(Number.isNaN(e.getTime()))return"";let t=String(e.getHours()).padStart(2,"0"),r=String(e.getMinutes()).padStart(2,"0");return`${t}:${r}`}var or=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastRenderSignature="",this._holdTimerId=null,this._heightAnimTimerId=null,this._prevItemKeys=new Set}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this.style.height="",this.style.transition="",this.style.overflow=""}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"pills",label:"Pills"},{value:"grid",label:"Launcher grid"}]}}},{name:"card_surface",selector:{boolean:{}}},{name:"wrap_on_desktop",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return z(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){let r=t.find(n=>n.startsWith("scene.")||n.startsWith("script."))||t[0]||"";return{title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,items:r?[{entity:r,color:"primary"}]:[]}}setConfig(e){this._config={title:"",layout:"pills",card_surface:!1,wrap_on_desktop:!0,excluded_entities:[],items:[],...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return this._config.layout==="grid"?2:1}getGridOptions(){return this._config.layout==="grid"?{columns:"full",min_columns:6}:{columns:12,min_columns:6}}_resolveDynamicItem(e,t,r){let n=this._hass;if(!n?.states)return null;let a=e.kind;if(a==="active_lights"){let c=(e.entities||[]).filter(o=>ge(n,o,r)).filter(o=>n.states[o]?.state==="on");if(c.length===0)return e.always_show?{name:e.name||z("live.active_lights",t),subtitle:z("live.all_lights_off",t),icon:"mdi:lightbulb-outline",color:"neutral",isActive:!1,tapAction:{type:"navigate",navigationPath:e.inactive_navigation_path||"lights"},holdAction:null}:null;let d=e.master_entity&&n.states[e.master_entity]?e.master_entity:c;return{name:e.name||z("live.active_lights",t),subtitle:z("live.lights_on_count",t,{count:c.length}),icon:e.icon||"mdi:lightbulb-on",color:"amber",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-lights"},holdAction:{type:"service",performAction:"light.turn_off",target:{entity_id:d}}}}if(a==="active_media"){let s=(e.entities||[]).filter(p=>ge(n,p,r)),c=/^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i,d=new Map,o=p=>ri(n,n.entities?.[p])||"";for(let p of s){let g=n.states?.[p],m=o(p);g?.attributes?.device_class==="tv"&&m&&(d.has(m)||d.set(m,[]),d.get(m).push(String(g.state||"")))}let l=s.filter(p=>{let g=n.states[p];if(!g)return!1;let m=g.state,f=g.attributes||{};if(f.device_class==="tv")return["on","playing","paused","buffering"].includes(m);if(!["playing","paused","buffering"].includes(m))return!1;let y=o(p),v=y?d.get(y):null;if(Array.isArray(v)&&v.length>0){let _=String(f.media_title||f.app_name||"").trim(),w=String(f.source||"").trim();if(_&&c.test(_)||w&&c.test(w))return!1}return!0});if(l.length===0)return null;let u=e.name||z("live.playing_now",t),h=z("live.media_active_count",t,{count:l.length});if(l.length===1){let p=n.states[l[0]];u=p?.attributes?.friendly_name||u;let g=p?.attributes?.media_title;g?h=String(g):p.state==="paused"?h=z("live.media_paused",t):p.state==="on"?h=z("live.media_on",t):h=z("live.media_playing",t)}return{name:u,subtitle:h,icon:e.icon||"mdi:speaker-play",color:"green",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#active-media"},holdAction:{type:"pause_all_media",entityIds:l}}}if(a==="energy_price"){let s=e.entity;if(!s||!n.states[s])return null;let c=n.states[s],d=c.attributes?.unit_of_measurement||"",o=Ps(c.state,d),l=e.price_level_entity,u=l?String(n.states[l]?.state||"").toLowerCase():"",p={low:{color:"green",icon:"mdi:leaf",isActive:!0},medium:{color:"amber",icon:"mdi:flash",isActive:!1},high:{color:"red",icon:"mdi:flash-alert",isActive:!0},extreme:{color:"purple",icon:"mdi:alert-octagon",isActive:!0}}[u]||{color:"primary",icon:"mdi:flash",isActive:!1},g=z("live.energy_price",t);if(u==="low")g=z("live.cheap_now",t);else if(e.remaining_lowest_entity&&n.states[e.remaining_lowest_entity]){let f=String(n.states[e.remaining_lowest_entity]?.attributes?.time_window||"").trim().match(/(\d{1,2}:\d{2})/);f&&(g=z("live.lowest_at",t,{time:f[1]}))}return{name:e.name||o,subtitle:g,icon:p.icon,color:p.color,isActive:p.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#energy"},holdAction:{type:"navigate",navigationPath:e.hold_navigation_path||"energy"}}}if(a==="covers"){let s=(e.entities||[]).filter(l=>ge(n,l,r));if(s.length===0)return null;if(s.every(l=>n.states[l]?.attributes?.assumed_state===!0))return{name:e.name||z("live.blinds",t),subtitle:z("live.blinds_count",t,{count:s.length}),icon:"mdi:blinds",color:"blue",isActive:!1,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:"cover.close_cover",target:{entity_id:s}}};let d=s.filter(l=>{let u=n.states[l]?.state;return u==="open"||u==="opening"}),o=d.length>0;return{name:e.name||z("live.blinds",t),subtitle:o?z("live.blinds_open_count",t,{count:d.length}):z("live.blinds_all_closed",t),icon:o?"mdi:blinds-open":"mdi:blinds",color:o?"blue":"neutral",isActive:o,tapAction:{type:"navigate",navigationPath:e.navigation_path||"#covers"},holdAction:{type:"service",performAction:o?"cover.close_cover":"cover.open_cover",target:{entity_id:o?d:s}}}}if(a==="heating"){let c=(e.entities||[]).filter(d=>ge(n,d,r)).filter(d=>n.states[d]?.attributes?.hvac_action==="heating");return c.length===0?null:{name:e.name||z("live.heating",t),subtitle:z("live.heating_rooms_count",t,{count:c.length}),icon:"mdi:fire",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:e.navigation_path||"climate"}}}if(a==="cameras"){let s=(e.entities||[]).filter(u=>ge(n,u,r));if(s.length===0)return null;let d=(e.detection_entities||[]).filter(u=>ge(n,u,r)).some(u=>n.states[u]?.state==="on"),o=e.navigation_path!==void 0?e.navigation_path:"#cameras",l=e.hold_navigation_path!==void 0?e.hold_navigation_path:"security";return{name:e.name||z("live.cameras",t),subtitle:d?z("live.camera_activity",t):z("live.cameras_count",t,{count:s.length}),icon:"mdi:cctv",color:d?"red":"indigo",isActive:d,tapAction:o?{type:"navigate",navigationPath:o}:void 0,holdAction:l?{type:"navigate",navigationPath:l}:void 0}}if(a==="vehicles_attention"){let s=Array.isArray(e.vehicles)?e.vehicles:[],c=Number(e.low_battery_threshold??35),o=(e.price_level_entity?String(n.states[e.price_level_entity]?.state||"").toLowerCase():"")==="low",l=Date.now(),u=6*60*60*1e3,h=[];for(let m of s){let f=m.charging,b=m.climate,y=m.lock,v=m.doors_windows||[],_=m.location,w=m.plug,k=m.battery,$=m.charge_limit_min,A=m.time_to_arrival,C=m.distance_to_arrival,M=f&&ge(n,f,r)&&(n.states[f]?.state==="on"||String(n.states[f]?.state||"").toLowerCase()==="charging"),L=M||w&&ge(n,w,r)&&n.states[w]?.state==="on",P=b&&ge(n,b,r)&&!["off","unavailable","unknown"].includes(n.states[b]?.state),T=y&&ge(n,y,r)&&n.states[y]?.state==="unlocked",D=v.some(V=>ge(n,V,r)&&n.states[V]?.state==="on"),B=_&&n.states[_]?String(n.states[_].state):null,K=B===null||B==="home",Q=null;if(!K&&A&&ge(n,A,r)){let V=n.states[A]?.state;if(V&&!["unknown","unavailable","none",""].includes(String(V).toLowerCase())){let Y=new Date(V).getTime();if(!Number.isNaN(Y)&&Y>l&&Y-l<=u){let H=pn(V),N="";if(C&&ge(n,C,r)){let Z=Number(n.states[C]?.state),O=n.states[C]?.attributes?.unit_of_measurement||"km";!Number.isNaN(Z)&&Z>0&&(N=`${Math.round(Z)} ${O}`)}Q=N?z("live.vehicle_eta_distance",t,{time:H,distance:N}):z("live.vehicle_eta",t,{time:H})}}}let E=null;if(K&&!L&&k&&ge(n,k,r)){let V=Number(n.states[k]?.state),Y=$&&n.states[$]?Number(n.states[$].state):NaN,H=Number.isNaN(Y)?c:Math.max(c,Y);!Number.isNaN(V)&&V>0&&V<H&&(E=Math.round(V))}D?h.push({vehicleSpec:m,reason:z("live.vehicle_open",t),color:"red",lockId:null}):T?h.push({vehicleSpec:m,reason:z("live.vehicle_unlocked",t),color:"orange",lockId:y}):M?h.push({vehicleSpec:m,reason:z("live.vehicle_charging",t),color:"green",lockId:null}):P?h.push({vehicleSpec:m,reason:z("live.vehicle_climate_on",t),color:"blue",lockId:null}):Q?h.push({vehicleSpec:m,reason:Q,color:"indigo",lockId:null}):E!==null&&h.push({vehicleSpec:m,reason:z(o?"live.vehicle_plug_in_cheap":"live.vehicle_plug_in",t,{level:E}),color:o?"green":"amber",lockId:null})}if(h.length===0)return null;let p=h[0],g=h.length===1;return{name:g?p.vehicleSpec.name:z("live.vehicles_attention_count",t,{count:h.length}),subtitle:g?p.reason:h.map(m=>m.reason).join(" \xB7 "),icon:p.vehicleSpec.icon||"mdi:car-electric",color:p.color,isActive:!0,tapAction:{type:"navigate",navigationPath:g?`vehicle_${p.vehicleSpec.slug}`:"vehicles"},holdAction:g&&p.lockId?{type:"service",performAction:"lock.lock",target:{entity_id:p.lockId}}:void 0}}if(a==="vehicle_preheat"){let s=e.weather_entity,c=Number(e.temp_threshold??5),d=s?n.states[s]:null,o=Number(d?.attributes?.temperature);if(!d||Number.isNaN(o)||o>=c)return null;let l=(L,P)=>{let T=String(L||"").match(/^(\d{1,2}):(\d{2})$/);return T?Number(T[1])*60+Number(T[2]):P},u=new Date,h=u.getHours()*60+u.getMinutes(),p=l(e.morning_start,5*60+30),g=l(e.morning_end,9*60+30),m=h>=p&&h<=g,f=Number(e.calendar_window_minutes??90)*60*1e3,b=(e.calendar_entities||[]).filter(L=>ge(n,L,r)),y=u.getTime(),v=null,_=1/0;for(let L of b){let P=n.states[L];if(!P||P.attributes?.all_day===!0)continue;let T=String(P.attributes?.start_time||"");if(!T||T.length<=10)continue;let D=new Date(T).getTime();if(!Number.isNaN(D)&&D>=y&&D-y<=f&&D<_){_=D;let B=new Date(D);v=`${String(B.getHours()).padStart(2,"0")}:${String(B.getMinutes()).padStart(2,"0")}`}}if(!m&&!v)return null;let w=Number(e.preheat_cooldown_minutes??15),$=(Array.isArray(e.vehicles)?e.vehicles:[]).filter(L=>{if(!!!(L.climate&&ge(n,L.climate,r)||L.preheat_button&&ge(n,L.preheat_button,r)))return!1;let T=L.climate?n.states[L.climate]?.state:null;return T&&!["off","unavailable","unknown"].includes(T)||L.hvac_binary&&n.states[L.hvac_binary]?.state==="on"||L.preheat_button&&Ns(n.states[L.preheat_button]?.state,w)?!1:L.location&&n.states[L.location]?n.states[L.location].state==="home":!0});if($.length===0)return null;let A=d.attributes?.temperature_unit||"\xB0C",C=`${Number(o.toFixed(1))} ${A}`,M;if($.length===1){let L=$[0];L.preheat_button&&n.states[L.preheat_button]?M={type:"service",performAction:"button.press",target:{entity_id:L.preheat_button},toastMessage:z("toast.preheat_sent",t,{name:L.name})}:M={type:"service",performAction:"climate.turn_on",target:{entity_id:L.climate},toastMessage:z("toast.preheat_sent",t,{name:L.name})}}else M={type:"navigate",navigationPath:e.navigation_path||"#vehicle-preheat"};return{name:$.length===1?`${z("live.preheat_vehicle",t)} \xB7 ${$[0].name}`:z("live.preheat_vehicle",t),subtitle:v?z("live.preheat_before_event",t,{temp:C,time:v}):z("live.preheat_outside",t,{temp:C}),icon:"mdi:car-defrost-front",color:"blue",isActive:!0,tapAction:M,holdAction:{type:"navigate",navigationPath:"vehicles"}}}if(a==="calendar"){let s=(e.entities||[]).filter(l=>ge(n,l,r));if(s.length===0)return null;let c=Date.now(),d=18*60*60*1e3,o=null;for(let l of s){let u=n.states[l];if(!u)continue;let h=u.attributes?.message,p=u.attributes?.start_time;if(u.state==="on"&&h){o={message:h,subtitle:z("live.calendar_now",t),startMs:c,isActive:!0};break}if(h&&p){let g=new Date(p),m=g.getTime();if(!Number.isNaN(m)&&m>=c&&m-c<=d&&(!o||m<o.startMs)){let f=new Date(c),b=new Date(f.getFullYear(),f.getMonth(),f.getDate()).getTime(),y=new Date(g.getFullYear(),g.getMonth(),g.getDate()).getTime(),v=Math.round((y-b)/864e5),_=pn(p),w=v>=1?z("live.calendar_tomorrow",t,{time:_}):_;o={message:h,subtitle:w,startMs:m,isActive:!1}}}}return o?{name:o.message,subtitle:o.subtitle||z("live.calendar",t),icon:"mdi:calendar-clock",color:"indigo",isActive:o.isActive,tapAction:{type:"navigate",navigationPath:e.navigation_path||"calendar"}}:null}if(a==="security_perimeter"){let s=(e.entities||[]).filter(o=>ge(n,o,r));if(s.length===0)return null;let c=s.filter(o=>{let l=n.states[o]?.state;return l==="on"||l==="unlocked"||l==="open"}),d=c.length>0;return{name:e.name||z("live.perimeter",t),subtitle:d?z("live.perimeter_open",t,{count:c.length}):z("live.perimeter_clear",t),icon:d?"mdi:shield-alert":"mdi:shield-check",color:d?"red":"green",isActive:d,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:c.length===1?{type:"more-info",entityId:c[0]}:void 0}}if(a==="security_presence"){let s=(e.entities||[]).filter(o=>ge(n,o,r));if(s.length===0)return null;let c=s.filter(o=>n.states[o]?.state==="on"),d=c.length>0;return{name:e.name||z("live.presence",t),subtitle:d?z("live.presence_active",t,{count:c.length}):z("live.presence_quiet",t),icon:d?"mdi:motion-sensor":"mdi:motion-sensor-off",color:d?"amber":"neutral",isActive:d,tapAction:e.navigation_path?{type:"navigate",navigationPath:e.navigation_path}:c.length===1?{type:"more-info",entityId:c[0]}:void 0}}if(a==="indoor_air"){let s=(e.entities||[]).filter(p=>ge(n,p,r));if(s.length===0)return null;let c=Number(e.pm25_threshold??25),d=Number(e.co2_threshold??1e3),o=Number(e.humidity_threshold??72),l=(e.fan_entities||[]).filter(p=>ge(n,p,r)),u=null;for(let p of s){let g=n.states[p],m=Number(g?.state);if(Number.isNaN(m))continue;let f=String(g.attributes?.device_class||"").toLowerCase(),b=0,y="",v="mdi:air-filter",_="orange";if(f==="pm25"&&m>=c?(b=3+m/c,y=z("live.high_pm25",t,{value:Math.round(m)}),v="mdi:air-filter",_=m>=c*2?"red":"orange"):f==="carbon_dioxide"&&m>=d?(b=3+m/d,y=z("live.high_co2",t,{value:Math.round(m)}),v="mdi:molecule-co2",_=m>=d*1.5?"red":"orange"):f==="aqi"&&m>=100?(b=3+m/100,y=z("live.high_aqi",t,{value:Math.round(m)}),v="mdi:air-filter",_=m>=150?"red":"orange"):f==="humidity"&&m>=o&&(b=1+m/o,y=z("live.high_humidity",t,{value:Math.round(m)}),v="mdi:water-percent-alert",_=m>=o+10?"orange":"blue"),b>0&&(!u||b>u.severity)){let w=n.entities?.[p],k=ri(n,w),$=k&&n.areas?.[k]?.name||"";u={sensorId:p,areaId:k,name:$||g.attributes?.friendly_name||z("live.indoor_air",t),subtitle:y,icon:v,color:_,severity:b}}}if(!u)return null;let h=null;return u.areaId&&(h=l.find(p=>ri(n,n.entities?.[p])===u.areaId&&n.states[p]?.state==="off")||null),{name:u.name,subtitle:u.subtitle,icon:u.icon,color:u.color,isActive:!0,tapAction:u.areaId?{type:"navigate",navigationPath:`room_${u.areaId}`}:{type:"more-info",entityId:u.sensorId},holdAction:h?{type:"service",performAction:"fan.turn_on",target:{entity_id:h},toastMessage:z("toast.turned_on",t,{name:n.states[h]?.attributes?.friendly_name||h})}:{type:"more-info",entityId:u.sensorId}}}if(a==="active_appliances"){let s=(e.entities||[]).filter(u=>ge(n,u,r));if(s.length===0)return null;let c=[];for(let u of s){let h=u.split(".")[0],p=n.states[u],g=String(p?.state||"").toLowerCase();if(!(h==="fan"&&g==="on"||h==="vacuum"&&["cleaning","returning"].includes(g)||h==="lawn_mower"&&["mowing","returning"].includes(g)))continue;let f=n.entities?.[u],b=ri(n,f),y="live.appliance_running";g==="cleaning"?y="live.appliance_cleaning":g==="mowing"?y="live.appliance_mowing":g==="returning"&&(y="live.appliance_returning");let v="mdi:air-purifier";h==="vacuum"?v="mdi:robot-vacuum":h==="lawn_mower"&&(v="mdi:robot-mower"),c.push({entityId:u,domain:h,areaId:b,name:p.attributes?.friendly_name||u,icon:p.attributes?.icon||v,subtitle:z(y,t)})}if(c.length===0)return null;let d=c[0],o=c.length===1,l;return o&&(l={type:"service",performAction:d.domain==="fan"?"fan.turn_off":d.domain==="vacuum"?"vacuum.return_to_base":"lawn_mower.dock",target:{entity_id:d.entityId},toastMessage:z("toast.turned_off",t,{name:d.name})}),{name:o?d.name:z("live.appliances",t),subtitle:o?d.subtitle:z("live.appliances_active_count",t,{count:c.length}),icon:d.icon,color:"teal",isActive:!0,tapAction:o&&d.areaId?{type:"navigate",navigationPath:`room_${d.areaId}`}:o?{type:"more-info",entityId:d.entityId}:{type:"navigate",navigationPath:"climate"},holdAction:l}}if(a==="system_attention"){let s=Number(e.low_battery_threshold??20),c=e.show_updates!==!1,d=e.show_unavailable!==!1,o=new Set(e.excluded_devices||[]),l=new Set(e.excluded_areas||[]),u=new Set(e.excluded_labels||[]),h=0,p=100,g=0,m=0,f=!1;for(let[v,_]of Object.entries(n.states||{})){if(r.has(v))continue;let w=n.entities?.[v];if(w&&(w.hidden===!0||w.hidden_by!=null||w.disabled_by!=null))continue;let k=ai(n,w?.device_id);if(k.some(M=>M.disabled_by!=null||o.has(M.id)))continue;let $=w?.area_id||k.find(M=>M.area_id)?.area_id||null;if($&&l.has($)||u.size>0&&[...Array.isArray(w?.labels)?w.labels:[],...k.flatMap(L=>Array.isArray(L.labels)?L.labels:[])].some(L=>u.has(L)))continue;let A=_?.state,C=_?.attributes?.device_class;if(d&&A==="unavailable"&&(m+=1),c&&v.startsWith("update.")&&A==="on"&&(g+=1),v.startsWith("sensor.")&&C==="battery"){let M=Number(A);!Number.isNaN(M)&&M<=s&&(h+=1,M<p&&(p=Math.round(M)))}else v.startsWith("binary_sensor.")&&C==="battery"&&A==="on"&&(h+=1,p=Math.min(p,s));v.startsWith("sensor.")&&v.includes("backup")&&v.includes("manager_state")&&A==="error"&&(f=!0)}let b=(h>0?1:0)+(g>0?1:0)+(m>0?1:0)+(f?1:0);if(b===0)return null;if(b===1)return h>0?{name:z("live.low_battery",t),subtitle:h===1?z("live.low_battery_single",t,{level:p}):z("live.low_battery_multi",t,{count:h,level:p}),icon:"mdi:battery-alert",color:"red",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_batteries"},holdAction:{type:"navigate",navigationPath:"system"}}:g>0?{name:z("live.updates",t),subtitle:z("live.updates_ready",t,{count:g}),icon:"mdi:update",color:"blue",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_updates"},holdAction:{type:"navigate",navigationPath:"system"}}:m>0?{name:z("live.unavailable",t),subtitle:z("live.unavailable_count",t,{count:m}),icon:"mdi:cloud-off-outline",color:"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:"system_unavailable"},holdAction:{type:"navigate",navigationPath:"system"}}:{name:z("live.backup_issue",t),subtitle:z("live.backup_error",t),icon:"mdi:cloud-alert-outline",color:"red",isActive:!0,tapAction:{type:"navigate",navigationPath:"/config/backup"}};let y=h+g+m+(f?1:0);return{name:z("live.system",t),subtitle:z("live.system_attention_count",t,{count:y}),icon:"mdi:alert-circle-outline",color:h>0||f?"red":"orange",isActive:!0,tapAction:{type:"navigate",navigationPath:"system"}}}if(a==="alerts"){let c=(e.entities||[]).filter(u=>ge(n,u,r)).filter(u=>n.states[u]?.state==="on");if(c.length===0)return null;let d=c.length===1?c[0]:null,o=z("live.alert",t),l=z("live.alerts_count",t,{count:c.length});if(d){let u=n.entities?.[d],h=ai(n,u?.device_id),p=u?.area_id||h.find(f=>f.area_id)?.area_id||null,g=p&&n.areas?.[p]?.name?n.areas[p].name:"",m=n.states[d]?.attributes?.friendly_name||z("live.alert",t);o=m,g&&!m.toLowerCase().includes(g.toLowerCase())&&(l=g)}return{name:o,subtitle:l,icon:"mdi:alert-circle",color:"red",isActive:!0,tapAction:d?{type:"more-info",entityId:d}:{type:"navigate",navigationPath:e.navigation_path||"security"}}}return null}_resolveItems(){let e=Array.isArray(this._config.items)?this._config.items:[],t=this._hass,r=sr(this._config,t),n=new Set(this._config.excluded_entities||[]),a=[];for(let s=0;s<e.length;s+=1){let c=e[s];if(!c)continue;if(typeof c=="object"&&c.kind){let v=this._resolveDynamicItem(c,r,n);v&&a.push({index:a.length,itemKey:`${c.kind}:${c.entity||s}`,...v});continue}let d=typeof c=="string"?{entity:c}:{...c||{}},o=d.entity||null;if(o&&t?.states&&!ge(t,o,n))continue;let l=o?t?.states?.[o]:null,u=o?o.split(".")[0]:"",h=d.name||l?.attributes?.friendly_name||o||`Action ${s+1}`,p=d.icon||l?.attributes?.icon||Ls(u),g=!!(l&&(l.state==="on"||l.state==="playing"||l.state==="open"||d.active_state&&l.state===d.active_state)),m=u==="scene"?"purple":u==="light"?"amber":"primary",f=d.color||m,b;d.navigation_path?b={type:"navigate",navigationPath:d.navigation_path}:d.perform_action?b={type:"service",performAction:d.perform_action,target:d.target||null,data:d.data||null}:d.select_option&&o?b={type:"service",performAction:`${u}.select_option`,target:{entity_id:o},data:{option:d.select_option}}:o&&(b={type:"entity_default",entityId:o,domain:u,label:h});let y;d.hold_navigation_path?y={type:"navigate",navigationPath:d.hold_navigation_path}:d.hold_perform_action?y={type:"service",performAction:d.hold_perform_action,target:d.hold_target||null,data:d.hold_data||null}:o&&(y={type:"more-info",entityId:o}),a.push({index:a.length,itemKey:o||d.navigation_path||`static:${s}`,entityId:o,domain:u,name:h,subtitle:d.subtitle||"",icon:p,color:f,isActive:g,tapAction:b,holdAction:y})}return a}_computeSignature(){let e=sr(this._config,this._hass),r=this._resolveItems().map(n=>`${n.index}:${n.name}:${n.subtitle||""}:${n.color}:${n.icon}:${n.isActive?1:0}`).join("|");return`${e}#${this._config.layout}#${this._config.card_surface?1:0}#${r}`}_runAction(e,t="light"){if(e){if(Ms(t),e.type==="navigate"){Is(e.navigationPath);return}if(e.type==="more-info"){Rs(this,e.entityId);return}if(this._hass){if(e.type==="pause_all_media"){let r=e.entityIds||[],n=[],a=[];for(let s of r){let c=this._hass.states?.[s];c?.attributes?.device_class==="tv"&&c.state==="on"?n.push(s):a.push(s)}a.length>0&&this._hass.callService("media_player","media_pause",{entity_id:a}),n.length>0&&this._hass.callService("media_player","turn_off",{entity_id:n});return}if(e.type==="service"&&e.performAction){let[r,n]=String(e.performAction).split(".");r&&n&&(this._hass.callService(r,n,{...e.target?e.target:{},...e.data?e.data:{}}),e.toastMessage&&ni(this,e.toastMessage,4e3));return}if(e.type==="entity_default"&&e.entityId){let r=e.domain,n=sr(this._config,this._hass),a=e.label||this._hass.states?.[e.entityId]?.attributes?.friendly_name||e.entityId;r==="scene"?(this._hass.callService("scene","turn_on",{entity_id:e.entityId}),ni(this,z("toast.action_sent",n,{name:a}),3e3)):r==="script"?(this._hass.callService("script","turn_on",{entity_id:e.entityId}),ni(this,z("toast.action_sent",n,{name:a}),3e3)):r==="button"?(this._hass.callService("button","press",{entity_id:e.entityId}),ni(this,z("toast.action_sent",n,{name:a}),3e3)):this._hass.callService("homeassistant","toggle",{entity_id:e.entityId})}}}}_bindInteractionHandlers(e){this.shadowRoot.querySelectorAll("[data-item-index]").forEach(t=>{let r=Number(t.getAttribute("data-item-index")),n=e[r];if(!n)return;let a=null,s=!1,c=0,d=0,o=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};t.addEventListener("pointerdown",l=>{l.button!==0||!n.holdAction||(s=!1,c=l.clientX,d=l.clientY,o(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,s=!0,this._runAction(n.holdAction,"medium")},520))}),t.addEventListener("pointermove",l=>{this._holdTimerId!==null&&(Math.abs(l.clientX-c)>10||Math.abs(l.clientY-d)>10)&&o()}),t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("pointerleave",o),t.addEventListener("contextmenu",l=>{n.holdAction&&l.preventDefault()}),t.addEventListener("click",l=>{if(s){l.preventDefault(),l.stopPropagation(),s=!1;return}this._runAction(n.tapAction,"light")})})}_render(){if(!this.shadowRoot)return;let e=this.isConnected?this.getBoundingClientRect().height:0,t=this._prevItemKeys,r=this._resolveItems(),n=this._config.layout==="grid",a=this._config.card_surface===!0;if(this._heightAnimTimerId!==null&&(window.clearTimeout(this._heightAnimTimerId),this._heightAnimTimerId=null),this.style.transition="",this.style.height="",this.style.overflow="",r.length===0){this._prevItemKeys=new Set,this.style.display="none",this.shadowRoot.innerHTML="";return}this.style.display="block";let s=r.map(u=>{let h=hn[u.color]||hn.primary,p=u.isActive?`background: ${h.activeBg}; border-color: ${h.activeBorder};`:"",g=`color: ${h.fg};`,f=t.size>0&&u.itemKey&&!t.has(u.itemKey)?"tile-enter":"";if(n){let b=`background: ${h.iconBg}; color: ${h.fg};`,y=u.subtitle?`<span class="grid-subtitle">${Lt(u.subtitle)}</span>`:"";return`
            <button
              type="button"
              class="launcher-tile ${u.isActive?"active":""} ${f}"
              data-item-index="${u.index}"
              style="${p}"
              aria-pressed="${u.isActive?"true":"false"}"
            >
              <span class="tile-icon-badge" style="${b}">
                <ha-icon icon="${Lt(u.icon)}"></ha-icon>
              </span>
              <span class="tile-text">
                <span class="grid-title">${Lt(u.name)}</span>
                ${y}
              </span>
            </button>
          `}return`
          <button
            type="button"
            class="launcher-pill ${u.isActive?"active":""} ${f}"
            data-item-index="${u.index}"
            style="${p}"
            aria-pressed="${u.isActive?"true":"false"}"
          >
            <ha-icon icon="${Lt(u.icon)}" style="${g}"></ha-icon>
            <span class="pill-label">${Lt(u.name)}</span>
          </button>
        `}).join("");this._prevItemKeys=new Set(r.map(u=>u.itemKey).filter(Boolean));let c=this._config.title?`<div class="launcher-title">${Lt(this._config.title)}</div>`:"",d=n?"launcher-grid":`pill-strip ${this._config.wrap_on_desktop!==!1?"wrap-desktop":""}`,o=`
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

        /* Responsive native launcher grid (Bubble Quick Launcher inspired) */
        .launcher-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        @container (min-width: 520px) {
          .launcher-grid {
            grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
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
      ${a?`<ha-card>${o}</ha-card>`:`<div class="frameless-wrapper">${o}</div>`}
    `;let l=this.shadowRoot.querySelector(".pill-strip");if(l){let u=()=>{let h=l.scrollLeft>4,p=l.scrollLeft+l.clientWidth<l.scrollWidth-4;l.classList.toggle("has-more-left",h),l.classList.toggle("has-more-right",p)};l.addEventListener("scroll",u,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(u).observe(l),window.requestAnimationFrame(u)}if(this._bindInteractionHandlers(r),e>0&&this.isConnected){let u=this.getBoundingClientRect().height;u>0&&Math.abs(u-e)>4&&(this.style.height=`${e}px`,this.style.overflow="hidden",this.offsetHeight,this.style.transition="height 260ms cubic-bezier(0.2, 0, 0, 1)",this.style.height=`${u}px`,this._heightAnimTimerId=window.setTimeout(()=>{this._heightAnimTimerId=null,this.style.transition="",this.style.height="",this.style.overflow=""},280))}}};customElements.get("mj-quick-launcher-card")||customElements.define("mj-quick-launcher-card",or);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-quick-launcher-card")||window.customCards.push({type:"mj-quick-launcher-card",name:"MJ Quick launcher",description:"Native-look frameless quick launcher pills and dynamic live status grid.",preview:!0});var lr={en:{"card.name":"MJ Scene card","card.description":"Native scene card with live extracted light-color gradient and palette dots.","meta.lights_count":"{count} lights","meta.activated":"Activated","toast.activated":"Scene activated: {name}","editor.entity":"Scene entity","editor.name":"Name (optional)","editor.subtitle":"Subtitle (optional)","editor.icon":"Icon (optional)"},da:{"card.name":"MJ Scenekort","card.description":"Scenekort i native stil med automatisk farvegradient og farvepalet fra scenens lys.","meta.lights_count":"{count} lys","meta.activated":"Aktiveret","toast.activated":"Scene aktiveret: {name}","editor.entity":"Scene-entitet","editor.name":"Navn (valgfrit)","editor.subtitle":"Undertitel (valgfrit)","editor.icon":"Ikon (valgfrit)"}},Ht=new Map,si=new Map,Bt=[[156,39,176],[92,107,192]];function cr(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function oi(i,e="en",t={}){let n=(lr[e]||lr.en)[i]??lr.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(s));return n}function dr(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function mn(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Os(i){let e=Math.max(1500,Math.min(8e3,Number(i)||3e3))/100,t,r,n;return e<=66?(t=255,r=99.4708025861*Math.log(e)-161.1195681661,n=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),r=288.1221695283*Math.pow(e-60,-.0755148492),n=255),[Math.round(Math.max(0,Math.min(255,t))),Math.round(Math.max(0,Math.min(255,r))),Math.round(Math.max(0,Math.min(255,n)))]}function Ds(i,e){let t=(Number(i)%360+360)%360,r=Math.max(0,Math.min(100,Number(e)))/100,n=1,a=n*r,s=a*(1-Math.abs(t/60%2-1)),c=n-a,d=0,o=0,l=0;return t<60?[d,o,l]=[a,s,0]:t<120?[d,o,l]=[s,a,0]:t<180?[d,o,l]=[0,a,s]:t<240?[d,o,l]=[0,s,a]:t<300?[d,o,l]=[s,0,a]:[d,o,l]=[a,0,s],[Math.round((d+c)*255),Math.round((o+c)*255),Math.round((l+c)*255)]}function gn(i){if(!i||i.state!=="on")return null;let e=i.rgb_color;if(Array.isArray(e)&&e.length===3)return[Number(e[0]),Number(e[1]),Number(e[2])];let t=i.hs_color;if(Array.isArray(t)&&t.length===2)return Ds(t[0],t[1]);let r=i.color_temp_kelvin;return r!=null&&!Number.isNaN(Number(r))?Os(r):[255,193,7]}function fn(i){return Math.max(i[0],i[1],i[2])-Math.min(i[0],i[1],i[2])}function js(i,e){return Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2])}function bn(i,e=4){let t=[...i].sort((n,a)=>fn(a)-fn(n)),r=[];for(let n of t)if(!r.some(a=>js(a,n)<46)&&(r.push(n),r.length>=e))break;return r}function Be(i,e){return`rgba(${i[0]}, ${i[1]}, ${i[2]}, ${Number(e).toFixed(3)})`}function Bs(i){let e=i&&i.length>0?i:Bt;return e.length===1?`radial-gradient(circle at 18% 20%, ${Be(e[0],.28)} 0%, ${Be(e[0],.08)} 60%, transparent 100%)`:e.length===2?[`radial-gradient(circle at 12% 18%, ${Be(e[0],.3)} 0%, transparent 65%)`,`radial-gradient(circle at 88% 82%, ${Be(e[1],.28)} 0%, transparent 65%)`,`linear-gradient(135deg, ${Be(e[0],.14)} 0%, ${Be(e[1],.14)} 100%)`].join(", "):e.length===3?[`radial-gradient(circle at 12% 18%, ${Be(e[0],.3)} 0%, transparent 58%)`,`radial-gradient(circle at 88% 22%, ${Be(e[1],.26)} 0%, transparent 58%)`,`radial-gradient(circle at 52% 92%, ${Be(e[2],.26)} 0%, transparent 62%)`].join(", "):[`radial-gradient(circle at 10% 15%, ${Be(e[0],.3)} 0%, transparent 54%)`,`radial-gradient(circle at 90% 15%, ${Be(e[1],.28)} 0%, transparent 54%)`,`radial-gradient(circle at 88% 90%, ${Be(e[2],.26)} 0%, transparent 54%)`,`radial-gradient(circle at 12% 90%, ${Be(e[3],.26)} 0%, transparent 54%)`].join(", ")}function Hs(i){if(Ht.has(i))return Ht.get(i);try{let e=window.localStorage.getItem(`mj_scene_palette_v1:${i}`);if(e){let t=JSON.parse(e);if(t&&Array.isArray(t.colors))return Ht.set(i,t),t}}catch{}return null}function Fs(i,e){Ht.set(i,e);try{window.localStorage.setItem(`mj_scene_palette_v1:${i}`,JSON.stringify(e))}catch{}}var ur=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._palette=null,this._onLightsCount=null,this._activatedFlash=!1,this._flashTimer=null,this._holdTimerId=null,this._lastRenderSignature=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null),this._flashTimer!==null&&(window.clearTimeout(this._flashTimer),this._flashTimer=null)}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:["scene","script"]}}},{name:"name",selector:{text:{}}},{name:"subtitle",selector:{text:{}}},{name:"icon",selector:{icon:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return oi(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(e,t=[]){return{entity:t.find(n=>n.startsWith("scene."))||"",name:"",subtitle:""}}setConfig(e){if(!e||!e.entity)throw new Error("entity is required for mj-scene-card");this._config={name:"",subtitle:"",icon:"",colors:null,...e},this._palette=null,this._onLightsCount=null,this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config?.entity)return;this._ensurePaletteLoaded();let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 1}getGridOptions(){return{columns:6,min_columns:4}}async _ensurePaletteLoaded(){let e=this._hass,t=this._config.entity,r=e?.states?.[t];if(!r)return;if(Array.isArray(this._config.colors)&&this._config.colors.length>0){this._palette=this._config.colors;return}let n=r.attributes?.id;if(!n||!t.startsWith("scene.")||typeof e.callApi!="function")return;let a=r.last_updated||r.state||"0",s=`${n}:${a}`,c=Hs(s);if(c){(this._palette!==c.colors||this._onLightsCount!==c.onCount)&&(this._palette=c.colors,this._onLightsCount=c.onCount,this._lastRenderSignature="",this._render());return}if(si.has(s)){let l=await si.get(s);l&&(this._palette=l.colors,this._onLightsCount=l.onCount,this._lastRenderSignature="",this._render());return}let d=(async()=>{try{let u=(await e.callApi("GET",`config/scene/config/${n}`))?.entities||{},h=[],p=0;for(let[f,b]of Object.entries(u))if(f.startsWith("light.")&&b?.state==="on"){p+=1;let y=gn(b);y&&h.push(y)}let g=bn(h,4),m={colors:g.length>0?g:Bt,onCount:p};return Fs(s,m),m}catch{let l={colors:Bt,onCount:null};return Ht.set(s,l),l}finally{si.delete(s)}})();si.set(s,d);let o=await d;o&&(this._palette=o.colors,this._onLightsCount=o.onCount,this._lastRenderSignature="",this._render())}_resolvePaletteFallback(){if(this._palette&&this._palette.length>0)return this._palette;let e=this._hass?.states?.[this._config.entity],t=Array.isArray(e?.attributes?.entity_id)?e.attributes.entity_id:[],r=[];for(let a of t){if(!a.startsWith("light."))continue;let s=this._hass?.states?.[a];if(s?.state==="on"){let c=gn({state:"on",rgb_color:s.attributes?.rgb_color,hs_color:s.attributes?.hs_color,color_temp_kelvin:s.attributes?.color_temp_kelvin});c&&r.push(c)}}let n=bn(r,4);return n.length>0?n:Bt}_computeSignature(){let e=cr(this._config,this._hass),t=this._hass?.states?.[this._config.entity],r=(this._palette||[]).map(n=>n.join(",")).join("|");return`${e}|${t?.attributes?.friendly_name||""}|${t?.attributes?.icon||""}|${r}|${this._onLightsCount}|${this._activatedFlash?1:0}`}_activateScene(){if(!this._hass||!this._config.entity)return;mn("light");let e=this._config.entity.split(".")[0];this._hass.callService(e==="script"?"script":"scene","turn_on",{entity_id:this._config.entity});let t=cr(this._config,this._hass),r=this._config.name||this._hass.states?.[this._config.entity]?.attributes?.friendly_name||this._config.entity;this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:oi("toast.activated",t,{name:r}),duration:3e3},bubbles:!0,composed:!0})),this._activatedFlash=!0,this._lastRenderSignature="",this._render(),this._flashTimer!==null&&window.clearTimeout(this._flashTimer),this._flashTimer=window.setTimeout(()=>{this._flashTimer=null,this._activatedFlash=!1,this._lastRenderSignature="",this._render()},1400)}_openMoreInfo(){mn("medium"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}_render(){if(!this.shadowRoot)return;let e=cr(this._config,this._hass),t=this._hass?.states?.[this._config.entity]||null,r=this._config.name||t?.attributes?.friendly_name||this._config.entity,n=this._config.icon||t?.attributes?.icon||(this._config.entity.startsWith("script.")?"mdi:play-circle-outline":"mdi:palette-outline"),a=this._resolvePaletteFallback(),s=a[0]||Bt[0],c=Bs(a),d=Be(s,this._activatedFlash?.65:.34),o=this._config.subtitle||"";this._activatedFlash?o=oi("meta.activated",e):!o&&this._onLightsCount!==null&&this._onLightsCount>0&&(o=oi("meta.lights_count",e,{count:this._onLightsCount}));let l=a.slice(0,4).map(b=>`<span class="swatch-dot" style="background: rgb(${b[0]}, ${b[1]}, ${b[2]}); box-shadow: 0 0 6px ${Be(b,.55)};"></span>`).join("");this.shadowRoot.innerHTML=`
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
          border-color: ${d};
          background-image: ${c};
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
          background: ${Be(s,.24)};
          color: rgb(${s[0]}, ${s[1]}, ${s[2]});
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
            <ha-icon icon="${dr(n)}"></ha-icon>
          </span>
          <span class="swatch-row" aria-hidden="true">${l}</span>
        </div>
        <div class="text-block">
          <span class="scene-name">${dr(r)}</span>
          ${o?`<span class="scene-subtitle">${dr(o)}</span>`:""}
        </div>
      </ha-card>
    `;let u=this.shadowRoot.getElementById("scene-surface");if(!u)return;let h=null,p=!1,g=0,m=0,f=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};u.addEventListener("pointerdown",b=>{b.button===0&&(p=!1,g=b.clientX,m=b.clientY,f(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,p=!0,this._openMoreInfo()},520))}),u.addEventListener("pointermove",b=>{h!==null&&(Math.abs(b.clientX-g)>10||Math.abs(b.clientY-m)>10)&&f()}),u.addEventListener("pointerup",f),u.addEventListener("pointercancel",f),u.addEventListener("pointerleave",f),u.addEventListener("contextmenu",b=>b.preventDefault()),u.addEventListener("click",b=>{if(p){b.preventDefault(),b.stopPropagation(),p=!1;return}this._activateScene()})}};customElements.get("mj-scene-card")||customElements.define("mj-scene-card",ur);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-scene-card")||window.customCards.push({type:"mj-scene-card",name:"MJ Scene card",description:"Native scene card with live extracted light-color gradient background and palette dots.",preview:!0});var hr={en:{"card.name":"MJ Sensors card","card.description":"Filterable sensor directory embedding native HA tile cards with trend graphs and device names.","filter.all":"All","filter.temperature":"Temperature","filter.illuminance":"Illuminance","filter.humidity":"Humidity","filter.air_quality":"Air quality","filter.power_energy":"Power & energy","filter.battery":"Battery","filter.other":"Other","sort.by_area":"By area","sort.by_value":"Highest first","group.other_areas":"Other sensors","empty.no_sensors":"No sensors match this filter","search.placeholder":"Search sensors...","search.toggle":"Search sensors","search.clear":"Clear search","editor.show_filters":"Show device class filters","editor.include_vehicles":"Include vehicle sensors"},da:{"card.name":"MJ Sensorkort","card.description":"Filtrerbar sensoroversigt med \xE6gte HA tile-kort, trend-grafer og enhedsnavne.","filter.all":"Alle","filter.temperature":"Temperatur","filter.illuminance":"Lysniveau","filter.humidity":"Fugtighed","filter.air_quality":"Luftkvalitet","filter.power_energy":"Str\xF8m & energi","filter.battery":"Batteri","filter.other":"\xD8vrige","sort.by_area":"Efter rum","sort.by_value":"H\xF8jest f\xF8rst","group.other_areas":"\xD8vrige sensorer","empty.no_sensors":"Ingen sensorer matcher dette filter","search.placeholder":"S\xF8g i sensorer...","search.toggle":"S\xF8g i sensorer","search.clear":"Ryd s\xF8gning","editor.show_filters":"Vis device class-filtre","editor.include_vehicles":"Medtag bilsensorer"}},zs=["all","temperature","illuminance","humidity","air_quality","power_energy","battery","other"],qs=new Set(["aqi","pm25","pm10","carbon_dioxide","carbon_monoxide","volatile_organic_compounds","volatile_organic_compounds_parts","nitrogen_dioxide","ozone"]),Vs=new Set(["power","energy","current","voltage","apparent_power","reactive_power","monetary"]),gr={temperature:{haColor:"red",icon:"mdi:thermometer",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.14)"},illuminance:{haColor:"purple",icon:"mdi:brightness-6",color:"var(--purple-color, #ab47bc)",bg:"rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)"},humidity:{haColor:"light-blue",icon:"mdi:water-percent",color:"var(--info-color, #03a9f4)",bg:"rgba(var(--rgb-info-color, 3, 169, 244), 0.14)"},air_quality:{haColor:"teal",icon:"mdi:air-filter",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"},power_energy:{haColor:"amber",icon:"mdi:flash",color:"var(--state-light-active-color, #ffc107)",bg:"rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)"},battery:{haColor:"green",icon:"mdi:battery",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"},other:{haColor:"primary",icon:"mdi:eye-outline",color:"var(--primary-color, #03a9f4)",bg:"rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)"}},yn="mj_sensors_filter_v1",_n="mj_sensors_sort_v1",pr=null;function vn(){if(!pr)if(typeof window.loadCardHelpers=="function")pr=window.loadCardHelpers().catch(()=>null);else return Promise.resolve(null);return pr}function Ft(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function yt(i,e="en"){return(hr[e]||hr.en)[i]??hr.en[i]??i}function Le(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function mr(i,e){let t=String(i||"").trim();if(!e||!t)return t;if(t.toLowerCase().startsWith(e.toLowerCase())){let r=t.slice(e.length).replace(/^[\s\-–:]+/,"").trim();if(r)return r.charAt(0).toUpperCase()+r.slice(1)}return t}function Ws(i){let e=String(i||"").toLowerCase();return e==="temperature"?"temperature":e==="illuminance"?"illuminance":e==="humidity"?"humidity":qs.has(e)?"air_quality":Vs.has(e)?"power_energy":e==="battery"?"battery":"other"}function Us(i,e){let t=[],r=new Set,n=e;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;t.push(a),n=a.parent_device_id||a.via_device_id_parent||null}return t}function Gs(i){return i===null?gr.battery:i<=20?{haColor:"red",icon:"mdi:battery-alert",color:"var(--error-color, #f44336)",bg:"rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"}:i<=45?{haColor:"amber",icon:"mdi:battery-medium",color:"var(--warning-color, #ff9800)",bg:"rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"}:{haColor:"green",icon:"mdi:battery-high",color:"var(--success-color, #4caf50)",bg:"rgba(var(--rgb-success-color, 76, 175, 80), 0.14)"}}function Ks(i,e="en"){let t=new Date(i);if(Number.isNaN(t.getTime()))return i;let r=String(t.getHours()).padStart(2,"0"),n=String(t.getMinutes()).padStart(2,"0"),a=`${r}:${n}`,s=new Date,c=new Date(s.getFullYear(),s.getMonth(),s.getDate()).getTime(),d=new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime(),o=Math.round((d-c)/864e5);if(o===0)return a;if(o===-1)return e==="da"?`I g\xE5r ${a}`:`Yesterday ${a}`;if(o===1)return e==="da"?`I morgen ${a}`:`Tomorrow ${a}`;try{let l=e==="da"?"da-DK":"en-GB";return`${new Intl.DateTimeFormat(l,{day:"numeric",month:"short"}).format(t)} ${a}`}catch{return`${t.getDate()}/${t.getMonth()+1} ${a}`}}function wn(i,e="en"){let t=i?.state,r=i?.attributes?.unit_of_measurement||"",n=String(i?.attributes?.device_class||"").toLowerCase();if(t==null||t==="unknown"||t==="unavailable")return{display:String(t||"\u2014"),numeric:null};let a=String(t).trim();if(n==="timestamp"||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a))return{display:Ks(a,e),numeric:null};let s=Number(a);if(!Number.isNaN(s)&&a!==""){let o;return r==="%"||r==="lx"||Math.abs(s)>=100?o=String(Math.round(s)):o=String(Number(s.toFixed(1))),{display:r==="%"?`${o}%`:`${o} ${r}`.trim(),numeric:s}}let c=a.replace(/_/g," ");return{display:c.length>0&&c===c.toLowerCase()?c.charAt(0).toUpperCase()+c.slice(1):c,numeric:null}}var fr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._cardHelpers=null,this._tileCache=new Map,this._activeFilter=this._readStorage(yn,"all"),this._sortMode=this._readStorage(_n,"area"),this._searchOpen=!1,this._searchQuery="",this._lastLayoutSignature="",this._hassThrottleTimer=null}connectedCallback(){this._cardHelpers||vn().then(e=>{e&&!this._cardHelpers&&(this._cardHelpers=e,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))})}disconnectedCallback(){this._hassThrottleTimer!==null&&(window.clearTimeout(this._hassThrottleTimer),this._hassThrottleTimer=null)}_readStorage(e,t){try{return window.localStorage.getItem(e)||t}catch{return t}}_writeStorage(e,t){try{window.localStorage.setItem(e,t)}catch{}}static getConfigForm(){return{schema:[{name:"show_filters",selector:{boolean:{}}},{name:"include_vehicles",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return yt(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{show_filters:!0,include_vehicles:!1}}setConfig(e){this._config={show_filters:!0,include_vehicles:!1,excluded_entities:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastLayoutSignature="",this._render()}set hass(e){if(this._hass=e,!!this._config){if(this.shadowRoot){this.shadowRoot.querySelectorAll(".tile-slot").forEach(r=>{let n=r.firstElementChild;n&&"hass"in n&&(n.hass=e)});let t=Ft(this._config,e);this.shadowRoot.querySelectorAll(".metric-row-val[data-entity-id]").forEach(r=>{let n=r.getAttribute("data-entity-id"),a=n?e.states?.[n]:null;if(a){let{display:s}=wn(a,t);r.textContent!==s&&(r.textContent=s)}})}if(!this._lastLayoutSignature){this._lastLayoutSignature=this._computeLayoutSignature(),this._render();return}this._hassThrottleTimer===null&&(this._hassThrottleTimer=window.setTimeout(()=>{if(this._hassThrottleTimer=null,!this.isConnected||!this._hass)return;let t=this._computeLayoutSignature();t!==this._lastLayoutSignature&&(this._lastLayoutSignature=t,this._render())},250))}}getCardSize(){return 6}getGridOptions(){return{columns:"full",min_columns:6}}_collectSensors(){let e=this._hass;if(!e?.states||!e?.entities)return[];let t=new Set(this._config.excluded_entities||[]),r=new Set(this._config.excluded_areas||[]),n=new Set(this._config.excluded_labels||[]),a=new Map;Object.values(e.areas||{}).forEach((d,o)=>{d?.area_id&&a.set(d.area_id,o)});let s=new Map;Object.values(e.floors||{}).forEach((d,o)=>{d?.floor_id&&s.set(d.floor_id,o)});let c=[];for(let[d,o]of Object.entries(e.entities)){if(!d.startsWith("sensor.")||t.has(d)||o?.hidden===!0||o?.hidden_by!=null||o?.disabled_by!=null||o?.entity_category==="diagnostic"||o?.entity_category==="config")continue;let l=[],u=o?.device_id||null,h=new Set;for(;u&&!h.has(u)&&l.length<6;){h.add(u);let E=e.devices?.[u];if(!E)break;l.push(E),u=E.parent_device_id||null}let p=l[0]||null,g=l[l.length-1]||p;if(l.some(E=>E.disabled_by!=null))continue;let m=[...Array.isArray(o?.labels)?o.labels:[],...l.flatMap(E=>Array.isArray(E.labels)?E.labels:[])];if(m.some(E=>n.has(E))||this._config.include_vehicles!==!0&&m.some(E=>String(E).toLowerCase().includes("vehicle")))continue;let f=l.find(E=>E.area_id)?.area_id||null,b=o?.area_id||f;if(b&&r.has(b))continue;let y=e.states[d];if(!y||y.state==="unknown"||y.state==="unavailable")continue;let v=y.attributes?.device_class||"",_=Ws(v),{display:w,numeric:k}=wn(y,Ft(this._config,e)),$=k!==null&&!!(y.attributes?.unit_of_measurement||y.attributes?.state_class),A=b?e.areas?.[b]:null,C=A?.name||"",M=A?.floor_id&&s.has(A.floor_id)?s.get(A.floor_id):999,L=b&&a.has(b)?a.get(b):999,P=y.attributes?.friendly_name||d,T=o?.name||o?.original_name||P,D=mr(T,C),B=g?.name_by_user||g?.name||p?.name_by_user||p?.name||"",K=mr(B,C),Q=_==="battery"?Gs(k):gr[_]||gr.other;c.push({entityId:d,deviceId:g?.id||o?.device_id||"",name:D,deviceName:K,friendlyName:P,areaId:b,areaName:C,floorRank:M,areaRank:L,category:_,display:w,numeric:k,hasGraph:$,icon:y.attributes?.icon||Q.icon,haColor:Q.haColor,color:Q.color,bg:Q.bg})}return c}_resolveTileTitle(e,t){let r=e.deviceName&&e.deviceName.length<=28?e.deviceName:e.name;return this._activeFilter!=="all"&&this._activeFilter!=="other"?t&&e.areaName?`${e.areaName} \xB7 ${r}`:r:t&&e.areaName?`${e.areaName} \xB7 ${r}`:r}_resolveDeviceHeaderAppearance(e,t,r){let n=this._hass,a=String(t||"").toLowerCase(),s=r[0]?.entityId?n?.entities?.[r[0].entityId]:null,c=String(s?.platform||"").toLowerCase();if(e&&n?.entities){let o=new Set,l=new Set,u="";for(let[h,p]of Object.entries(n.entities)){if(!p||p.disabled_by!=null||!Us(n,p.device_id).some(b=>b.id===e))continue;let m=h.split(".")[0];o.add(m);let f=n.states?.[h];if(m==="fan"&&(f?.attributes?.icon||p.icon)&&(u=f?.attributes?.icon||p.icon),m==="binary_sensor"){let b=f?.attributes?.device_class||"";b&&l.add(b)}}if(o.has("fan")){let h=a.includes("purifier")||a.includes("luftrenser")||a.includes("air");return{icon:u||(h?"mdi:air-purifier":"mdi:fan"),color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"}}if(o.has("climate"))return{icon:"mdi:thermostat",color:"#ef5350",bg:"rgba(239, 83, 80, 0.16)"};if(o.has("camera"))return{icon:"mdi:cctv",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(o.has("media_player"))return{icon:"mdi:speaker",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(o.has("light"))return{icon:"mdi:lightbulb",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(o.has("lock"))return{icon:"mdi:lock",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(o.has("cover"))return{icon:"mdi:window-shutter",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(o.has("vacuum"))return{icon:"mdi:robot-vacuum",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(o.has("lawn_mower"))return{icon:"mdi:robot-mower",color:"#4caf50",bg:"rgba(76, 175, 80, 0.16)"};if(l.has("presence")||l.has("occupancy")||l.has("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(l.has("door")||l.has("window")||l.has("opening"))return{icon:"mdi:door",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};if(o.has("device_tracker"))return{icon:"mdi:cellphone",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"}}if(c==="backup"||a.includes("backup"))return{icon:"mdi:cloud-check-outline",color:"#29b6f6",bg:"rgba(41, 182, 246, 0.16)"};if(a.includes("energi")||a.includes("energy")||a.includes("power")||a.includes("tariff")||r.every(o=>o.category==="power_energy"))return{icon:"mdi:lightning-bolt",color:"#ffb300",bg:"rgba(255, 179, 0, 0.16)"};if(a.includes("presence")||a.includes("motion"))return{icon:"mdi:motion-sensor",color:"#ffa726",bg:"rgba(255, 167, 38, 0.16)"};if(a.includes("purifier")||a.includes("air quality"))return{icon:"mdi:air-purifier",color:"#26a69a",bg:"rgba(38, 166, 154, 0.16)"};if(a.includes("weather")||a.includes("vejr"))return{icon:"mdi:weather-partly-cloudy",color:"#42a5f5",bg:"rgba(66, 165, 245, 0.16)"};let d=r[0];return{icon:d?.icon||"mdi:chip",color:d?.color||"var(--secondary-text-color)",bg:d?.bg||"rgba(127, 127, 127, 0.14)"}}_buildDeviceSensorCard(e,t){let r=document.createElement("div");r.className="device-sensor-card";let n={temperature:1,humidity:2,air_quality:3,illuminance:4,power_energy:5,other:6,battery:7},a=[...t].sort((o,l)=>(n[o.category]||9)-(n[l.category]||9)||o.name.localeCompare(l.name)),s=a.find(o=>o.deviceId)?.deviceId||null,c=this._resolveDeviceHeaderAppearance(s,e,a),d=a.map(o=>{let l=mr(o.name,e)||o.name;return`
          <button
            type="button"
            class="metric-row"
            data-entity-id="${Le(o.entityId)}"
            title="${Le(o.friendlyName)}"
          >
            <span class="metric-row-icon" style="color:${o.color};">
              <ha-icon icon="${Le(o.icon)}"></ha-icon>
            </span>
            <span class="metric-row-label">${Le(l)}</span>
            <span class="metric-row-val" data-entity-id="${Le(o.entityId)}">${Le(o.display)}</span>
          </button>
        `}).join("");return r.innerHTML=`
      <div class="device-card-head">
        <span class="device-card-badge" style="background:${c.bg}; color:${c.color};">
          <ha-icon icon="${Le(c.icon)}"></ha-icon>
        </span>
        <span class="device-card-title">${Le(e)}</span>
        <span class="device-card-count">${a.length}</span>
      </div>
      <div class="metric-list">${d}</div>
    `,r.querySelectorAll(".metric-row").forEach(o=>{o.addEventListener("click",()=>{let l=o.getAttribute("data-entity-id");l&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:l},bubbles:!0,composed:!0}))})}),r}_computeLayoutSignature(){let e=Ft(this._config,this._hass),t=this._collectSensors(),r=this._sortMode==="value"?[...t].sort((n,a)=>(a.numeric??-1/0)-(n.numeric??-1/0)).map(n=>`${n.entityId}:${n.haColor}`).join("|"):t.map(n=>`${n.entityId}:${n.haColor}`).sort().join("|");return`${e}#${this._cardHelpers?1:0}#${this._activeFilter}#${this._sortMode}#${this._searchOpen?1:0}#${this._searchQuery}#${r}`}_getOrCreateNativeTile(e,t){if(!this._cardHelpers||typeof this._cardHelpers.createCardElement!="function")return null;let r=this._resolveTileTitle(e,t),n=`${e.entityId}|${r}|${e.haColor}|${e.hasGraph?1:0}`,a=this._tileCache.get(n);if(!a){let s={type:"tile",entity:e.entityId,name:r,color:e.haColor};e.hasGraph&&(s.features_position="bottom",s.features=[{type:"trend-graph"}]);try{a=this._cardHelpers.createCardElement(s),this._tileCache.set(n,a)}catch{return null}}return this._hass&&(a.hass=this._hass),a}_createFallbackTile(e,t){let r=document.createElement("button");r.type="button",r.className="fallback-tile";let n=this._resolveTileTitle(e,t);return r.innerHTML=`
      <span class="fallback-icon" style="background: ${e.bg}; color: ${e.color};">
        <ha-icon icon="${Le(e.icon)}"></ha-icon>
      </span>
      <div class="fallback-info">
        <span class="fallback-name">${Le(n)}</span>
        <span class="fallback-value">${Le(e.display)}</span>
      </div>
    `,r.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e.entityId},bubbles:!0,composed:!0}))}),r}_buildTileSlot(e,t){let r=document.createElement("div");r.className="tile-slot";let n=this._getOrCreateNativeTile(e,t)||this._createFallbackTile(e,t);return r.appendChild(n),r}_renderResultsInto(e,t,r){e.innerHTML="";let n=this._searchQuery.trim().toLowerCase(),a=t.filter(o=>this._activeFilter!=="all"&&o.category!==this._activeFilter?!1:n?o.name.toLowerCase().includes(n)||o.deviceName.toLowerCase().includes(n)||o.areaName.toLowerCase().includes(n)||o.friendlyName.toLowerCase().includes(n):!0);if(a.length===0){let o=document.createElement("div");o.className="empty-state",o.textContent=yt("empty.no_sensors",r),e.appendChild(o);return}if(this._sortMode==="value"){let o=[...a].sort((u,h)=>u.numeric!==null&&h.numeric!==null?h.numeric-u.numeric:u.numeric!==null?-1:h.numeric!==null?1:u.friendlyName.localeCompare(h.friendlyName)),l=document.createElement("div");l.className="sensor-grid";for(let u of o)l.appendChild(this._buildTileSlot(u,!0));e.appendChild(l);return}let s=new Map,c=[...a].sort((o,l)=>o.floorRank-l.floorRank||o.areaRank-l.areaRank||o.name.localeCompare(l.name));for(let o of c){let l=o.areaId||"__other__";if(!s.has(l)){let u=o.areaId?this._hass?.areas?.[o.areaId]?.icon||"mdi:home-outline":"mdi:home-group";s.set(l,{title:o.areaName||yt("group.other_areas",r),icon:u,items:[]})}s.get(l).items.push(o)}let d=this._activeFilter==="all"&&this._sortMode==="area";for(let o of s.values()){let l=document.createElement("div");l.className="area-group";let u=document.createElement("div");u.className="group-heading",u.innerHTML=`<ha-icon icon="${Le(o.icon)}"></ha-icon><span>${Le(o.title)}</span>`;let h=document.createElement("div");if(h.className="sensor-grid",d){let p=new Map,g=[];for(let f of o.items)f.deviceId&&f.deviceName?(p.has(f.deviceId)||p.set(f.deviceId,{name:f.deviceName,items:[]}),p.get(f.deviceId).items.push(f)):g.push(f);let m=[];for(let f of p.values())f.items.length>=2?m.push(f):g.push(...f.items);m.sort((f,b)=>f.name.localeCompare(b.name));for(let f of m)h.appendChild(this._buildDeviceSensorCard(f.name,f.items));for(let f of g)h.appendChild(this._buildTileSlot(f,!1))}else for(let p of o.items)h.appendChild(this._buildTileSlot(p,!1));l.appendChild(u),l.appendChild(h),e.appendChild(l)}}_renderResultsOnly(){let e=this.shadowRoot?.querySelector(".results-container");if(!e)return;let t=Ft(this._config,this._hass),r=this._collectSensors();this._renderResultsInto(e,r,t)}_render(){if(!this.shadowRoot)return;this._cardHelpers||vn().then(b=>{b&&!this._cardHelpers&&(this._cardHelpers=b,this.isConnected&&this._hass&&(this._lastLayoutSignature="",this._render()))});let e=this.shadowRoot.querySelector(".filter-strip")?.scrollLeft||0,t=this.shadowRoot.getElementById("search-input"),r=!!(t&&this.shadowRoot.activeElement===t),n=t?.selectionStart??null,a=t?.selectionEnd??null,s=Ft(this._config,this._hass),c=this._collectSensors(),d=new Map;for(let b of c)d.set(b.category,(d.get(b.category)||0)+1);let o=zs.filter(b=>b==="all"||(d.get(b)||0)>0);o.includes(this._activeFilter)||(this._activeFilter="all");let l=this._config.show_filters!==!1?`
          <div class="toolbar">
            <div class="filter-strip">
              ${o.map(b=>{let y=b==="all"?c.length:d.get(b)||0;return`
                    <button type="button" class="filter-chip ${this._activeFilter===b?"active":""}" data-filter="${b}">
                      <span>${Le(yt(`filter.${b}`,s))}</span>
                      <span class="chip-count">${y}</span>
                    </button>
                  `}).join("")}
            </div>
            <div class="toolbar-actions">
              <button type="button" class="sort-btn" id="toggle-sort">
                <ha-icon icon="${this._sortMode==="value"?"mdi:sort-numeric-descending":"mdi:floor-plan"}"></ha-icon>
                <span>${Le(yt(this._sortMode==="value"?"sort.by_value":"sort.by_area",s))}</span>
              </button>
              <button
                type="button"
                class="search-toggle ${this._searchOpen||this._searchQuery?"active":""}"
                id="toggle-search"
                aria-label="${Le(yt("search.toggle",s))}"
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
                    value="${Le(this._searchQuery)}"
                    placeholder="${Le(yt("search.placeholder",s))}"
                  />
                  <button type="button" class="search-clear" id="clear-search" aria-label="${Le(yt("search.clear",s))}">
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
    `;let u=this.shadowRoot.querySelector(".results-container");u&&this._renderResultsInto(u,c,s);let h=this.shadowRoot.querySelector(".filter-strip");if(h){e>0&&(h.scrollLeft=e);let b=()=>{let y=h.scrollLeft>4,v=h.scrollLeft+h.clientWidth<h.scrollWidth-4;h.classList.toggle("has-more-left",y),h.classList.toggle("has-more-right",v)};h.addEventListener("scroll",b,{passive:!0}),typeof ResizeObserver=="function"&&new ResizeObserver(b).observe(h),window.requestAnimationFrame(()=>{e>0&&(h.scrollLeft=e),b()})}this.shadowRoot.querySelectorAll(".filter-chip").forEach(b=>{b.addEventListener("click",()=>{let y=b.getAttribute("data-filter")||"all";this._activeFilter=y,this._writeStorage(yn,y),this._lastLayoutSignature="",this._render()})});let p=this.shadowRoot.getElementById("toggle-sort");p&&p.addEventListener("click",()=>{this._sortMode=this._sortMode==="area"?"value":"area",this._writeStorage(_n,this._sortMode),this._lastLayoutSignature="",this._render()});let g=this.shadowRoot.getElementById("toggle-search");g&&g.addEventListener("click",()=>{this._searchOpen=!this._searchOpen,this._searchOpen||(this._searchQuery=""),this._lastLayoutSignature="",this._render(),this._searchOpen&&this.shadowRoot.getElementById("search-input")?.focus()});let m=this.shadowRoot.getElementById("search-input");if(m){if(r&&(m.focus(),n!==null&&a!==null))try{m.setSelectionRange(n,a)}catch{}m.addEventListener("input",()=>{this._searchQuery=m.value||"",this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}),m.addEventListener("keydown",b=>{b.key==="Escape"&&(this._searchQuery="",this._searchOpen=!1,this._lastLayoutSignature="",this._render())})}let f=this.shadowRoot.getElementById("clear-search");f&&f.addEventListener("click",()=>{if(this._searchQuery){this._searchQuery="";let b=this.shadowRoot.getElementById("search-input");b&&(b.value="",b.focus()),this._lastLayoutSignature=this._computeLayoutSignature(),this._renderResultsOnly()}else this._searchOpen=!1,this._lastLayoutSignature="",this._render()})}};customElements.get("mj-sensors-card")||customElements.define("mj-sensors-card",fr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-sensors-card")||window.customCards.push({type:"mj-sensors-card",name:"MJ Sensors card",description:"Native filterable sensor directory embedding HA tile cards with trend graphs, device names, and 2-4 col grid.",preview:!0});var br={en:{"card.name":"MJ System health","card.description":"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.","editor.mode":"Display mode","editor.low_battery_threshold":"Low battery threshold (%)","editor.max_items_per_group":"Max items per group (attention mode)","editor.show_heading":"Show section heading","heading.attention":"Needs attention","heading.updates":"Updates","heading.unavailable":"Unavailable","heading.other_area":"Other","status.all_healthy":"All systems healthy","status.all_healthy_sub":"No pending updates, low batteries, or unavailable entities.","status.no_updates":"No pending updates","status.no_updates_sub":"Everything is up to date.","status.no_unavailable":"No unavailable entities","status.no_unavailable_sub":"All monitored devices are responding.","status.unavailable":"Unavailable","status.low_battery":"Low battery","status.update_available":"Update available","status.installing":"Installing...","status.backup_error":"Backup error","status.backup_attention":"Attention needed","action.more_batteries":"+{count} more low batteries","action.more_updates":"+{count} more updates","action.more_unavailable":"+{count} more unavailable","action.view_all":"View all"},da:{"card.name":"MJ Systemstatus","card.description":"Live overblik over ventende opdateringer, lave batterier, utilg\xE6ngelige enheder og backupstatus.","editor.mode":"Visningstilstand","editor.low_battery_threshold":"Gr\xE6nse for lavt batteri (%)","editor.max_items_per_group":"Maks elementer pr. gruppe","editor.show_heading":"Vis sektionsoverskrift","heading.attention":"Kr\xE6ver opm\xE6rksomhed","heading.updates":"Opdateringer","heading.unavailable":"Utilg\xE6ngelige","heading.other_area":"\xD8vrige","status.all_healthy":"Alt k\xF8rer normalt","status.all_healthy_sub":"Ingen ventende opdateringer, lave batterier eller utilg\xE6ngelige enheder.","status.no_updates":"Ingen ventende opdateringer","status.no_updates_sub":"Alt er opdateret.","status.no_unavailable":"Ingen utilg\xE6ngelige enheder","status.no_unavailable_sub":"Alle overv\xE5gede enheder svarer.","status.unavailable":"Utilg\xE6ngelig","status.low_battery":"Lavt batteri","status.update_available":"Opdatering klar","status.installing":"Installerer...","status.backup_error":"Backup-fejl","status.backup_attention":"Kr\xE6ver opm\xE6rksomhed","action.more_batteries":"+{count} flere lave batterier","action.more_updates":"+{count} flere opdateringer","action.more_unavailable":"+{count} flere utilg\xE6ngelige","action.view_all":"Vis alle"}};function Ys(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function pe(i,e="en",t={}){let n=(br[e]||br.en)[i]??br.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replaceAll(`{${a}}`,String(s));return n}function qe(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function xn(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function Qs(i){if(!i)return;xn("selection"),typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function kn(i,e){let t=[],r=new Set,n=e;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;t.push(a),n=a.parent_device_id||a.via_device_id_parent||null}return t}function Xs(i,e){let t=i?.entities?.[e];if(t?.area_id)return t.area_id;let r=kn(i,t?.device_id);for(let n of r)if(n.area_id)return n.area_id;return null}function Sn(i,e=""){let t=String(i||"").trim();if(!t)return"";if(e){let r=e.trim().toLowerCase();if(t.toLowerCase().startsWith(r)&&t.length>r.length){let a=t.slice(r.length).replace(/^[\s\-–—·:]+/,"").trim();a.length>=2&&(t=a.charAt(0).toUpperCase()+a.slice(1))}}return t}function $n(i){if(!Array.isArray(i)||i.length===0)return"";let e=i[0],t=i[i.length-1];return(t?.name_by_user||t?.name||e?.name_by_user||e?.name||"").trim()}function Js(i,e,t="",r=[]){let n=i?.states?.[e],a=String(n?.attributes?.friendly_name||e).trim(),s=$n(r),c=a;return s&&!a.toLowerCase().includes(s.toLowerCase())&&a.toLowerCase()!==t.toLowerCase()&&(c=`${s} ${a}`),Sn(c,t)||a}function Zs(i,e,t="",r=[]){let n=i?.states?.[e],a=String(n?.attributes?.friendly_name||e).trim(),s=$n(r),c=Sn(s||a,t);return c.replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i,"").trim()||c||a}function eo(i,e=!1){if(i===null||Number.isNaN(i))return"mdi:battery-alert";if(i<=10)return e?"mdi:battery-charging-10":"mdi:battery-alert-variant-outline";let t=Math.min(100,Math.max(10,Math.round(i/10)*10));return e?`mdi:battery-charging-${t}`:t===100?"mdi:battery":`mdi:battery-${t}`}function to(i,e,t="mdi:alert-circle-outline"){let r=i?.states?.[e],n=i?.entities?.[e];if(r?.attributes?.icon)return r.attributes.icon;if(n?.icon)return n.icon;let a=e.split(".")[0],s=r?.attributes?.device_class;return a==="update"?"mdi:package-up":a==="light"?"mdi:lightbulb":a==="switch"?"mdi:toggle-switch":a==="climate"?"mdi:thermostat":a==="media_player"?"mdi:speaker":a==="camera"?"mdi:cctv":a==="cover"?"mdi:window-shutter":a==="lock"?"mdi:lock":a==="binary_sensor"?s==="motion"||s==="occupancy"?"mdi:motion-sensor":s==="door"||s==="window"?"mdi:door":s==="battery"?"mdi:battery-alert":"mdi:radiobox-marked":a==="sensor"?s==="battery"?"mdi:battery-alert":s==="temperature"?"mdi:thermometer":s==="humidity"?"mdi:water-percent":s==="power"||s==="energy"?"mdi:flash":s==="timestamp"||s==="duration"?"mdi:clock-outline":"mdi:eye-outline":t}var yr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._lastSignature="",this._throttleTimer=null}static getConfigForm(){return{schema:[{name:"mode",selector:{select:{mode:"dropdown",options:["attention","updates","unavailable"]}}},{name:"low_battery_threshold",selector:{number:{min:5,max:50,step:1,mode:"slider"}}},{name:"max_items_per_group",selector:{number:{min:2,max:20,step:1,mode:"box"}}},{name:"show_heading",selector:{boolean:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return pe(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0}}setConfig(e){this._config={mode:"attention",low_battery_threshold:20,max_items_per_group:6,show_heading:!0,show_updates:!0,show_unavailable:!0,excluded_entities:[],excluded_devices:[],excluded_areas:[],excluded_labels:[],...e||{}},this._lastSignature="",this._hass&&this._render(!0)}connectedCallback(){this._hass&&this._render(!0)}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null)}set hass(e){if(this._hass=e,!!this.isConnected){if(!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},250))}}getCardSize(){return 3}getGridOptions(){return{columns:"full"}}_collectHealthData(){let e=this._hass,t=this._config,r=Number(t.low_battery_threshold??20),n=t.show_updates!==!1,a=t.show_unavailable!==!1,s=new Set(t.excluded_entities||[]),c=new Set(t.excluded_devices||[]),d=new Set(t.excluded_areas||[]),o=new Set(t.excluded_labels||[]),l=[],u=[],h=[],p=null;for(let[g,m]of Object.entries(e?.states||{})){if(s.has(g))continue;let f=e.entities?.[g];if(f&&(f.hidden===!0||f.hidden_by!=null||f.disabled_by!=null))continue;let b=kn(e,f?.device_id);if(b.some(C=>C.disabled_by!=null||c.has(C.id)))continue;let y=Xs(e,g);if(y&&d.has(y)||o.size>0&&[...Array.isArray(f?.labels)?f.labels:[],...b.flatMap(M=>Array.isArray(M.labels)?M.labels:[])].some(M=>o.has(M)))continue;let v=m?.state,_=m?.attributes?.device_class,w=y&&e?.areas?.[y]?.name?e.areas[y].name:"",k=y&&e?.areas?.[y]?.icon?e.areas[y].icon:"",$=Js(e,g,w,b),A=_==="battery"?Zs(e,g,w,b):$;if(n&&g.startsWith("update.")&&v==="on"){let C=m?.attributes?.installed_version||"",M=m?.attributes?.latest_version||"",L=!!m?.attributes?.in_progress;l.push({entityId:g,displayName:$,areaId:y,areaName:w,installedVersion:C,latestVersion:M,inProgress:L,picture:m?.attributes?.entity_picture||""})}if(g.startsWith("sensor.")&&_==="battery"){let C=Number(v);!Number.isNaN(C)&&C<=r&&u.push({entityId:g,displayName:A,areaId:y,areaName:w,level:Math.round(C),icon:eo(C,!1)})}else g.startsWith("binary_sensor.")&&_==="battery"&&v==="on"&&u.push({entityId:g,displayName:A,areaId:y,areaName:w,level:null,icon:"mdi:battery-alert"});a&&v==="unavailable"&&h.push({entityId:g,displayName:$,areaId:y,areaName:w,areaIcon:k,icon:to(e,g,"mdi:cloud-off-outline")}),g.startsWith("sensor.")&&g.includes("backup")&&g.includes("manager_state")&&v==="error"&&(p={entityId:g,displayName:$})}return l.sort((g,m)=>g.displayName.localeCompare(m.displayName)),u.sort((g,m)=>{let f=g.level===null?-1:g.level,b=m.level===null?-1:m.level;return f!==b?f-b:g.displayName.localeCompare(m.displayName)}),h.sort((g,m)=>g.displayName.localeCompare(m.displayName)),{updates:l,lowBatteries:u,unavailable:h,backupErrorEntity:p}}_openMoreInfo(e){e&&(xn("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=Ys(this._hass),r=this._config.mode||"attention",n=Math.max(2,Number(this._config.max_items_per_group??6)),a=this._config.show_heading!==!1,{updates:s,lowBatteries:c,unavailable:d,backupErrorEntity:o}=this._collectHealthData(),l=[t,r,n,a?1:0,s.map(y=>`${y.entityId}:${y.latestVersion}:${y.inProgress?1:0}`).join(","),c.map(y=>`${y.entityId}:${y.level}`).join(","),d.map(y=>y.entityId).join(","),o?o.entityId:""].join("|");if(!e&&l===this._lastSignature)return;this._lastSignature=l;let u=({entityId:y="",navPath:v="",title:_,subtitle:w,icon:k,tone:$="neutral",showAlertDot:A=!1,fullWidth:C=!1})=>`
      <ha-card
        class="health-tile tone-${$} ${C?"full-span":""}"
        tabindex="0"
        role="button"
        ${y?`data-entity-id="${qe(y)}"`:""}
        ${v?`data-nav-path="${qe(v)}"`:""}
        aria-label="${qe(_)}"
      >
        <div class="tile-icon">
          <ha-icon icon="${qe(k)}"></ha-icon>
          ${A?'<span class="alert-badge"><ha-icon icon="mdi:exclamation"></ha-icon></span>':""}
        </div>
        <div class="tile-body">
          <div class="tile-title">${qe(_)}</div>
          ${w?`<div class="tile-subtitle">${qe(w)}</div>`:""}
        </div>
        ${v?'<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>':""}
      </ha-card>
    `,h=(y,v)=>`
      <ha-card class="healthy-card">
        <div class="tile-icon tone-green-icon">
          <ha-icon icon="mdi:shield-check-outline"></ha-icon>
        </div>
        <div class="tile-body">
          <div class="tile-title">${qe(y)}</div>
          <div class="tile-subtitle">${qe(v)}</div>
        </div>
      </ha-card>
    `,p="",g="mdi:alert-circle-outline",m=0,f="";if(r==="updates")p=pe("heading.updates",t),g="mdi:update",m=s.length,s.length===0?f=h(pe("status.no_updates",t),pe("status.no_updates_sub",t)):f=`
          <div class="health-grid single-col-mobile">
            ${s.map(y=>{let v=y.inProgress?pe("status.installing",t):y.installedVersion&&y.latestVersion?`${y.installedVersion} -> ${y.latestVersion}`:pe("status.update_available",t);return u({entityId:y.entityId,title:y.displayName,subtitle:v,icon:"mdi:update",tone:"blue"})}).join("")}
          </div>
        `;else if(r==="unavailable")if(p=pe("heading.unavailable",t),g="mdi:cloud-off-outline",m=d.length,d.length===0)f=h(pe("status.no_unavailable",t),pe("status.no_unavailable_sub",t));else{let y=new Map,v=[];for(let k of d)k.areaId&&k.areaName?(y.has(k.areaId)||y.set(k.areaId,{areaName:k.areaName,areaIcon:k.areaIcon||"mdi:home-outline",items:[]}),y.get(k.areaId).items.push(k)):v.push(k);let _=Array.from(y.values()).sort((k,$)=>k.areaName.localeCompare($.areaName)),w=[];for(let k of _)w.push(`
            <div class="area-group">
              <div class="area-subheading">
                <ha-icon icon="${qe(k.areaIcon)}"></ha-icon>
                <span>${qe(k.areaName)}</span>
              </div>
              <div class="health-grid">
                ${k.items.map($=>u({entityId:$.entityId,title:$.displayName,subtitle:pe("status.unavailable",t),icon:$.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `);v.length>0&&w.push(`
            <div class="area-group">
              ${_.length>0?`
                    <div class="area-subheading">
                      <ha-icon icon="mdi:dots-horizontal-circle-outline"></ha-icon>
                      <span>${qe(pe("heading.other_area",t))}</span>
                    </div>
                  `:""}
              <div class="health-grid">
                ${v.map(k=>u({entityId:k.entityId,title:k.displayName,subtitle:pe("status.unavailable",t),icon:k.icon,tone:"orange",showAlertDot:!0})).join("")}
              </div>
            </div>
          `),f=w.join("")}else{let y=s.length+c.length+d.length+(o?1:0);if(p=pe("heading.attention",t),g="mdi:alert-circle-outline",m=y,y===0)f=h(pe("status.all_healthy",t),pe("status.all_healthy_sub",t));else{let v=[];o&&v.push(u({navPath:"/config/backup",title:pe("status.backup_error",t),subtitle:pe("status.backup_attention",t),icon:"mdi:cloud-alert-outline",tone:"red",fullWidth:!0}));let _=s.slice(0,n);for(let $ of _){let A=$.inProgress?pe("status.installing",t):$.installedVersion&&$.latestVersion?`${$.installedVersion} -> ${$.latestVersion}`:pe("status.update_available",t);v.push(u({entityId:$.entityId,title:$.displayName,subtitle:A,icon:"mdi:update",tone:"blue",fullWidth:!0}))}s.length>n&&v.push(u({navPath:"system_updates",title:pe("action.more_updates",t,{count:s.length-n}),subtitle:pe("action.view_all",t),icon:"mdi:update",tone:"blue"}));let w=c.slice(0,n);for(let $ of w){let A=$.level!==null?`${$.level}%`:pe("status.low_battery",t),C=$.areaName?`${A} \xB7 ${$.areaName}`:A;v.push(u({entityId:$.entityId,title:$.displayName,subtitle:C,icon:$.icon,tone:"red"}))}c.length>n&&v.push(u({navPath:"system_batteries",title:pe("action.more_batteries",t,{count:c.length-n}),subtitle:pe("action.view_all",t),icon:"mdi:battery-alert",tone:"red"}));let k=d.slice(0,n);for(let $ of k){let A=$.areaName?`${pe("status.unavailable",t)} \xB7 ${$.areaName}`:pe("status.unavailable",t);v.push(u({entityId:$.entityId,title:$.displayName,subtitle:A,icon:$.icon,tone:"orange",showAlertDot:!0}))}d.length>n&&v.push(u({navPath:"system_unavailable",title:pe("action.more_unavailable",t,{count:d.length-n}),subtitle:pe("action.view_all",t),icon:"mdi:cloud-off-outline",tone:"orange"})),f=`<div class="health-grid">${v.join("")}</div>`}}let b=a&&(r!=="attention"||m>0)?`
          <div class="section-heading">
            <ha-icon icon="${qe(g)}"></ha-icon>
            <span>${qe(p)}</span>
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
    `,this.shadowRoot.querySelectorAll("ha-card.health-tile").forEach(y=>{let v=y.getAttribute("data-entity-id"),_=y.getAttribute("data-nav-path"),w=()=>{_?Qs(_):v&&this._openMoreInfo(v)};y.addEventListener("click",w),y.addEventListener("keydown",k=>{(k.key==="Enter"||k.key===" ")&&(k.preventDefault(),w())})})}};customElements.get("mj-system-health-card")||customElements.define("mj-system-health-card",yr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-system-health-card")||window.customCards.push({type:"mj-system-health-card",name:"MJ System health",description:"Live runtime overview of pending updates, low batteries, unavailable entities, and backup health."});var _r={en:{"card.name":"MJ Vehicle card","card.description":"Native-look vehicle card with battery bar, status badges, and quick controls.","status.home":"Home","status.away":"Away","status.charging":"Charging","status.plugged_in":"Plugged in","status.unplugged":"Unplugged","status.locked":"Locked","status.unlocked":"Unlocked","status.limit":"Limit {percent}%","status.target_range":"Target {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inside","status.outside":"{temp} outside","status.all_closed":"All closed","status.open_count":"{count} open","status.eta":"ETA {time}","status.eta_distance":"ETA {time} \xB7 {distance}","action.lock":"Lock","action.unlock":"Unlock","action.climate":"Climate","action.preheat":"Preheat","action.preheating":"Preheating","action.charge":"Charge","action.stop_charge":"Stop","action.trunk":"Trunk","action.wake":"Wake","toast.preheat_sent":"Preheat sent to {name}","toast.preheat_already_active":"{name} is already preheating","toast.charge_sent":"Charge command sent to {name}","toast.wake_sent":"Wake sent to {name}","editor.name":"Vehicle name","editor.battery_entity":"Battery sensor","editor.range_entity":"Range sensor","editor.lock_entity":"Lock entity","editor.climate_entity":"Climate entity","editor.navigation_path":"Navigation path (optional)"},da:{"card.name":"MJ Bilkort","card.description":"Bilkort i native stil med batteribj\xE6lke, statusm\xE6rker og hurtigknapper.","status.home":"Hjemme","status.away":"Ude","status.charging":"Lader","status.plugged_in":"Tilsluttet","status.unplugged":"Frakoblet","status.locked":"L\xE5st","status.unlocked":"Ul\xE5st","status.limit":"Gr\xE6nse {percent}%","status.target_range":"M\xE5l {min}\u2013{max}%","status.min_limit":"Min {percent}%","status.inside":"{temp} inde","status.outside":"{temp} ude","status.all_closed":"Alt lukket","status.open_count":"{count} \xE5bne","status.eta":"Ankomst {time}","status.eta_distance":"Ankomst {time} \xB7 {distance}","action.lock":"L\xE5s","action.unlock":"L\xE5s op","action.climate":"Klima","action.preheat":"Forvarm","action.preheating":"Forvarmer","action.charge":"Lad","action.stop_charge":"Stop","action.trunk":"Bagagerum","action.wake":"V\xE6k","toast.preheat_sent":"Forvarmning sendt til {name}","toast.preheat_already_active":"{name} forvarmer allerede","toast.charge_sent":"Opladning sendt til {name}","toast.wake_sent":"V\xE6k-kommando sendt til {name}","editor.name":"Bilnavn","editor.battery_entity":"Batterisensor","editor.range_entity":"R\xE6kkeviddesensor","editor.lock_entity":"L\xE5s-entitet","editor.climate_entity":"Klima-entitet","editor.navigation_path":"Navigationssti (valgfrit)"}};function io(i,e){let t=i?.language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function ue(i,e="en",t={}){let n=(_r[e]||_r.en)[i]??_r.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(s));return n}function we(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ci(i="light"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function li(i,e,t=4e3){e&&i.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e,duration:t},bubbles:!0,composed:!0}))}function En(i,e){e&&(ci("light"),i.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}function ro(i){if(!i)return;typeof window.__mjHomeSaveScroll=="function"&&window.__mjHomeSaveScroll();let e=i;if(!i.startsWith("/")&&!i.startsWith("#")){let t=window.location.pathname.split("/").filter(Boolean);e=`${t.length>0?`/${t[0]}`:""}/${i}`}window.history.pushState(null,"",e),window.dispatchEvent(new Event("location-changed",{bubbles:!0,composed:!0}))}function lt(i,e){if(!e||!i?.states?.[e])return null;let t=i.states[e].state;if(t==="unknown"||t==="unavailable"||t===""||t===null)return null;let r=Number(t);return Number.isNaN(r)?null:r}function no(i,e){if(!i||i==="unknown"||i==="unavailable")return!1;let t=new Date(i).getTime();if(Number.isNaN(t))return!1;let r=Date.now()-t;return r>=0&&r<e*60*1e3}function ao(i){let e=Math.round(i);if(e<=0)return"";let t=Math.floor(e/60),r=e%60;return t>0&&r>0?`${t}h ${r}m`:t>0?`${t}h`:`${r}m`}var vr=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._localPreheatUntilMs=0,this._holdTimerId=null,this._lastRenderSignature=""}disconnectedCallback(){this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)}static getConfigForm(){return{schema:[{name:"name",selector:{text:{}}},{name:"battery_entity",selector:{entity:{domain:"sensor"}}},{name:"range_entity",selector:{entity:{domain:"sensor"}}},{name:"lock_entity",selector:{entity:{domain:"lock"}}},{name:"climate_entity",selector:{entity:{domain:"climate"}}},{name:"navigation_path",selector:{text:{}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return ue(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{name:"Vehicle",icon:"mdi:car-electric"}}setConfig(e){this._config={name:"",icon:"mdi:car-electric",navigation_path:"",preheat_cooldown_minutes:15,...e||{}},this._lastRenderSignature="",this._render()}set hass(e){if(this._hass=e,!this._config)return;let t=this._computeSignature();t!==this._lastRenderSignature&&(this._lastRenderSignature=t,this._render())}getCardSize(){return 3}getGridOptions(){return{columns:12,min_columns:6}}_collectSnapshot(){let e=this._hass,t=this._config,r=io(t,e),n=t.name||"Vehicle",a=Number(t.preheat_cooldown_minutes??15),s=lt(e,t.battery_entity),c=s!==null?Math.max(0,Math.min(100,Math.round(s))):null,d=lt(e,t.range_entity),o=e?.states?.[t.range_entity]?.attributes?.unit_of_measurement||"km",l=d!==null?`${Math.round(d)} ${o}`:"",u=lt(e,t.charge_limit_entity),h=u!==null?Math.max(0,Math.min(100,Math.round(u))):null,p=lt(e,t.charge_limit_min_entity),g=p!==null?Math.max(0,Math.min(100,Math.round(p))):null,m=t.charging_entity?e?.states?.[t.charging_entity]?.state:null,f=m==="on"||String(m||"").toLowerCase()==="charging",b=t.plug_entity?e?.states?.[t.plug_entity]?.state:null,y=f||b==="on"||String(b||"").toLowerCase()==="plugged"||String(b||"").toLowerCase()==="connected",v=lt(e,t.charge_power_entity),_=e?.states?.[t.charge_power_entity]?.attributes?.unit_of_measurement||"kW",w=lt(e,t.charge_time_entity),k=t.location_entity?e?.states?.[t.location_entity]?.state:null,$="";k&&k!=="unknown"&&k!=="unavailable"&&(k==="home"?$=ue("status.home",r):k==="not_home"?$=ue("status.away",r):$=k);let A=t.lock_entity?e?.states?.[t.lock_entity]?.state:null,C=A==="unlocked",M=A==="locked",L=t.climate_entity?e?.states?.[t.climate_entity]?.state:null,P=!!(L&&!["off","unavailable","unknown"].includes(L)),T=!!(t.hvac_entity&&e?.states?.[t.hvac_entity]?.state==="on"),D=t.preheat_button_entity?e?.states?.[t.preheat_button_entity]?.state:null,B=T||Date.now()<this._localPreheatUntilMs||no(D,a),K=lt(e,t.inside_temp_entity),Q=e?.states?.[t.inside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",E=K!==null?`${Number(K.toFixed(1))} ${Q}`:"",V=lt(e,t.outside_temp_entity),Y=e?.states?.[t.outside_temp_entity]?.attributes?.unit_of_measurement||"\xB0C",H=V!==null?`${Number(V.toFixed(1))} ${Y}`:"",N=lt(e,t.mileage_entity),Z=e?.states?.[t.mileage_entity]?.attributes?.unit_of_measurement||"km",O=N!==null?`${Math.round(N).toLocaleString()} ${Z}`:"",S=[];if(t.show_details){E&&S.push({icon:"mdi:thermometer",text:ue("status.inside",r,{temp:E}),tone:"neutral",entityId:t.inside_temp_entity}),H&&S.push({icon:"mdi:weather-partly-cloudy",text:ue("status.outside",r,{temp:H}),tone:"neutral",entityId:t.outside_temp_entity}),O&&S.push({icon:"mdi:counter",text:O,tone:"neutral",entityId:t.mileage_entity});let J=Array.isArray(t.doors_windows_entities)?t.doors_windows_entities.filter(ne=>!!e?.states?.[ne]):[];if(J.length>0){let ne=J.filter(Te=>e.states[Te]?.state==="on");S.push({icon:ne.length>0?"mdi:car-door-lock-open":"mdi:car-door-lock",text:ne.length>0?ue("status.open_count",r,{count:ne.length}):ue("status.all_closed",r),tone:ne.length>0?"red":"green",entityId:ne[0]||J[0]})}}let F=t.charge_switch_entity?e?.states?.[t.charge_switch_entity]?.state:null,I=t.trunk_entity?e?.states?.[t.trunk_entity]?.state:null,X=I==="open"||I==="opening",me="var(--primary-color, #03a9f4)",G="rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";f?(me="var(--success-color, #4caf50)",G="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"):c!==null&&(c<=20?(me="var(--error-color, #f44336)",G="rgba(var(--rgb-error-color, 244, 67, 54), 0.16)"):c<=45?(me="var(--warning-color, #ff9800)",G="rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)"):(me="var(--success-color, #4caf50)",G="rgba(var(--rgb-success-color, 76, 175, 80), 0.16)"));let ce=[];if(t.lock_entity&&e?.states?.[t.lock_entity]&&ce.push({id:"lock",entityId:t.lock_entity,label:ue(C?"action.lock":"action.unlock",r),icon:C?"mdi:lock-open-variant-outline":"mdi:lock-outline",active:C,tone:C?"orange":"neutral",run:()=>{e.callService("lock",C?"lock":"unlock",{entity_id:t.lock_entity})}}),t.climate_entity&&e?.states?.[t.climate_entity]?ce.push({id:"climate",entityId:t.climate_entity,label:ue("action.climate",r),icon:P?"mdi:fan":"mdi:air-conditioner",active:P,tone:"blue",run:()=>{e.callService("climate",P?"turn_off":"turn_on",{entity_id:t.climate_entity})}}):t.preheat_button_entity&&e?.states?.[t.preheat_button_entity]&&ce.push({id:"preheat",entityId:t.hvac_entity||t.preheat_button_entity,label:ue(B?"action.preheating":"action.preheat",r),icon:B?"mdi:fan":"mdi:air-conditioner",active:B,tone:"blue",run:()=>{if(B){li(this,ue("toast.preheat_already_active",r,{name:n}),3e3);return}this._localPreheatUntilMs=Date.now()+a*60*1e3,e.callService("button","press",{entity_id:t.preheat_button_entity}),li(this,ue("toast.preheat_sent",r,{name:n}),4e3),this._lastRenderSignature="",this._render()}}),t.charge_switch_entity&&e?.states?.[t.charge_switch_entity]){let J=F==="on"||f;ce.push({id:"charge",entityId:t.charge_switch_entity,label:ue(J?"action.stop_charge":"action.charge",r),icon:J?"mdi:ev-station":"mdi:lightning-bolt-outline",active:J,tone:"green",run:()=>{e.callService("switch",J?"turn_off":"turn_on",{entity_id:t.charge_switch_entity})}})}else t.charge_button_entity&&e?.states?.[t.charge_button_entity]&&ce.push({id:"charge_btn",entityId:t.charging_entity||t.charge_button_entity,label:ue("action.charge",r),icon:"mdi:lightning-bolt-outline",active:f,tone:"green",run:()=>{e.callService("button","press",{entity_id:t.charge_button_entity}),li(this,ue("toast.charge_sent",r,{name:n}),3500)}});ce.length<4&&t.trunk_entity&&e?.states?.[t.trunk_entity]?ce.push({id:"trunk",entityId:t.trunk_entity,label:ue("action.trunk",r),icon:"mdi:car-back",active:X,tone:"primary",run:()=>{e.callService("cover",X?"close_cover":"open_cover",{entity_id:t.trunk_entity})}}):ce.length<4&&t.wake_button_entity&&e?.states?.[t.wake_button_entity]&&ce.push({id:"wake",entityId:t.wake_button_entity,label:ue("action.wake",r),icon:"mdi:power-standby",active:!1,tone:"primary",run:()=>{e.callService("button","press",{entity_id:t.wake_button_entity}),li(this,ue("toast.wake_sent",r,{name:n}),3e3)}});let ye=[];if($&&ye.push($),f){let J=v!==null&&v>0?` ${Number(v.toFixed(1))} ${_}`:"";ye.push(`${ue("status.charging",r)}${J}`)}else y?ye.push(ue("status.plugged_in",r)):t.plug_entity&&ye.push(ue("status.unplugged",r));let se="",oe=null;f&&w!==null&&w>0?(se=ao(w),oe=t.charge_time_entity):g!==null&&h!==null?(se=ue("status.target_range",r,{min:g,max:h}),oe=t.charge_limit_entity):h!==null?(se=ue("status.limit",r,{percent:h}),oe=t.charge_limit_entity):g!==null&&(se=ue("status.min_limit",r,{percent:g}),oe=t.charge_limit_min_entity);let le="";if(t.location_entity&&e?.states?.[t.location_entity]&&e.states[t.location_entity].state!=="home"&&t.time_to_arrival_entity&&e?.states?.[t.time_to_arrival_entity]){let J=e.states[t.time_to_arrival_entity].state;if(J&&!["unknown","unavailable","none",""].includes(String(J).toLowerCase())){let ne=new Date(J),Te=ne.getTime(),xt=Date.now();if(!Number.isNaN(Te)&&Te>xt&&Te-xt<=6*60*60*1e3){let rt=`${String(ne.getHours()).padStart(2,"0")}:${String(ne.getMinutes()).padStart(2,"0")}`,nt="";if(t.distance_to_arrival_entity&&e?.states?.[t.distance_to_arrival_entity]){let ht=Number(e.states[t.distance_to_arrival_entity].state),at=e.states[t.distance_to_arrival_entity].attributes?.unit_of_measurement||"km";!Number.isNaN(ht)&&ht>0&&(nt=`${Math.round(ht)} ${at}`)}le=nt?ue("status.eta_distance",r,{time:rt,distance:nt}):ue("status.eta",r,{time:rt})}}}return{language:r,name:n,icon:t.icon||"mdi:car-electric",navigationPath:t.navigation_path||"",subtitle:ye.join(" \xB7 "),subtitleEntity:t.location_entity||t.plug_entity||null,etaText:le,etaEntity:t.time_to_arrival_entity||null,clampedBattery:c,batteryEntity:t.battery_entity||null,rangeText:l,rangeEntity:t.range_entity||null,chargeLimit:h,chargeLimitMin:g,rightMetricText:se,rightMetricEntity:oe,isCharging:f,chargingEntity:t.charging_entity||t.charge_power_entity||null,isLocked:M,isUnlocked:C,lockEntity:t.lock_entity||null,batteryColor:me,batteryAccentBg:G,detailChips:S,actions:ce.slice(0,4)}}_computeSignature(){let e=this._collectSnapshot(),t=e.actions.map(n=>`${n.id}:${n.label}:${n.active?1:0}`).join(","),r=e.detailChips.map(n=>`${n.text}:${n.tone}`).join(",");return`${e.language}|${e.name}|${e.subtitle}|${e.etaText}|${e.clampedBattery}|${e.rangeText}|${e.chargeLimitMin}|${e.chargeLimit}|${e.rightMetricText}|${e.isLocked}|${e.isUnlocked}|${r}|${t}`}_render(){if(!this.shadowRoot)return;let e=this._collectSnapshot(),t=!e.navigationPath,r="";e.etaText?r=`<button type="button" class="status-pill indigo" data-more-info="${we(e.etaEntity||"")}"><ha-icon icon="mdi:navigation-variant"></ha-icon>${we(e.etaText)}</button>`:e.isCharging?r=`<button type="button" class="status-pill green" data-more-info="${we(e.chargingEntity||"")}"><ha-icon icon="mdi:lightning-bolt"></ha-icon>${we(ue("status.charging",e.language))}</button>`:e.isUnlocked?r=`<button type="button" class="status-pill orange" data-more-info="${we(e.lockEntity||"")}"><ha-icon icon="mdi:lock-open-variant"></ha-icon>${we(ue("status.unlocked",e.language))}</button>`:e.isLocked&&(r=`<button type="button" class="status-pill neutral" data-more-info="${we(e.lockEntity||"")}"><ha-icon icon="mdi:lock"></ha-icon>${we(ue("status.locked",e.language))}</button>`);let n=e.navigationPath?'<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>':"",a=e.clampedBattery!==null||e.rangeText?`
          <div class="battery-block ${e.navigationPath?"clickable":""}">
            <div class="battery-metrics">
              <div class="battery-primary">
                ${e.clampedBattery!==null?`<span class="battery-pct ${t&&e.batteryEntity?"tappable-metric":""}" ${t&&e.batteryEntity?`data-more-info="${we(e.batteryEntity)}"`:""}>${e.clampedBattery}%</span>`:""}
                ${e.rangeText?`<span class="battery-range ${t&&e.rangeEntity?"tappable-metric":""}" ${t&&e.rangeEntity?`data-more-info="${we(e.rangeEntity)}"`:""}>${we(e.rangeText)}</span>`:""}
              </div>
              ${e.rightMetricText?`<span class="battery-meta ${t&&e.rightMetricEntity?"tappable-metric":""}" ${t&&e.rightMetricEntity?`data-more-info="${we(e.rightMetricEntity)}"`:""}>${we(e.rightMetricText)}</span>`:""}
            </div>
            ${e.clampedBattery!==null?`
                  <div class="battery-track ${t&&e.batteryEntity?"tappable-metric":""}" ${t&&e.batteryEntity?`data-more-info="${we(e.batteryEntity)}"`:""}>
                    <div class="battery-fill" style="width: ${e.clampedBattery}%; background: ${e.batteryColor};"></div>
                    ${e.chargeLimitMin!==null?`<div class="limit-tick limit-tick-min" style="left: ${e.chargeLimitMin}%;"></div>`:""}
                    ${e.chargeLimit!==null?`<div class="limit-tick" style="left: ${e.chargeLimit}%;"></div>`:""}
                  </div>
                `:""}
          </div>
        `:"",s=e.detailChips.length>0?`
          <div class="detail-strip">
            ${e.detailChips.map(d=>`
                  <button
                    type="button"
                    class="detail-chip tone-${d.tone}"
                    data-more-info="${we(d.entityId||"")}"
                  >
                    <ha-icon icon="${we(d.icon)}"></ha-icon>
                    <span>${we(d.text)}</span>
                  </button>
                `).join("")}
          </div>
        `:"",c=e.actions.length>0?`
          <div class="actions-grid" style="grid-template-columns: repeat(${e.actions.length}, minmax(0, 1fr));">
            ${e.actions.map((d,o)=>`
                  <button
                    type="button"
                    class="action-btn tone-${d.tone} ${d.active?"active":""}"
                    data-action-index="${o}"
                  >
                    <ha-icon icon="${we(d.icon)}"></ha-icon>
                    <span>${we(d.label)}</span>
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
              <ha-icon icon="${we(e.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${we(e.name)}</span>
              ${e.subtitle?`<span class="vehicle-subtitle ${t&&e.subtitleEntity?"tappable-metric":""}" ${t&&e.subtitleEntity?`data-more-info="${we(e.subtitleEntity)}"`:""}>${we(e.subtitle)}</span>`:""}
            </div>
          </div>
          <div class="header-right">
            ${r}
            ${n}
          </div>
        </div>
        ${a}
        ${s}
        ${c}
      </ha-card>
    `,this.shadowRoot.querySelectorAll("[data-more-info]").forEach(d=>{let o=d.getAttribute("data-more-info");o&&d.addEventListener("click",l=>{l.stopPropagation(),En(this,o)})}),e.navigationPath){let d=this.shadowRoot.getElementById("vehicle-header"),o=this.shadowRoot.querySelector(".battery-block"),l=()=>{ci("light"),ro(e.navigationPath)};d&&d.addEventListener("click",l),o&&o.addEventListener("click",l)}this.shadowRoot.querySelectorAll(".action-btn").forEach(d=>{let o=Number(d.getAttribute("data-action-index")),l=e.actions[o];if(!l)return;let u=!1,h=()=>{this._holdTimerId!==null&&(window.clearTimeout(this._holdTimerId),this._holdTimerId=null)};d.addEventListener("pointerdown",p=>{p.button!==0||!l.entityId||(u=!1,h(),this._holdTimerId=window.setTimeout(()=>{this._holdTimerId=null,u=!0,ci("medium"),En(this,l.entityId)},520))}),d.addEventListener("pointerup",h),d.addEventListener("pointercancel",h),d.addEventListener("pointerleave",h),d.addEventListener("contextmenu",p=>p.preventDefault()),d.addEventListener("click",p=>{if(p.stopPropagation(),u){u=!1;return}typeof l.run=="function"&&(ci("light"),l.run())})})}};customElements.get("mj-vehicle-card")||customElements.define("mj-vehicle-card",vr);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-vehicle-card")||window.customCards.push({type:"mj-vehicle-card",name:"MJ Vehicle card",description:"Native-look vehicle card with battery bar, status badges, clickable more-info, and quick controls.",preview:!0});var ui={en:{"card.name":"MJ Weather","card.description":"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.","editor.entity":"Weather entity (optional, auto-discovered)","editor.mode":"Display mode","weather.empty":"No weather entity found.","weather.feels_like":"Feels like {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Now","weather.today":"Today","weather.hourly":"Hourly forecast","weather.daily":"7-day forecast","weather.loading_forecast":"Loading forecast...","weather.no_forecast":"Forecast unavailable","weather.details":"Conditions","weather.wind":"Wind","weather.gust":"Gusts {value}","weather.humidity":"Humidity","weather.dew_point":"Dew point {value}","weather.pressure":"Pressure","weather.clouds":"Cloud cover","weather.uv":"UV index","weather.visibility":"Visibility","weather.precipitation":"Precipitation","weather.feels_like_label":"Feels like","weather.measured_outside":"Measured outside","weather.alert_title":"Weather alert","scale.uv_low":"Low","scale.uv_moderate":"Moderate","scale.uv_high":"High","scale.uv_very_high":"Very high","scale.uv_extreme":"Extreme","scale.pressure_low":"Low","scale.pressure_normal":"Normal","scale.pressure_high":"High","scale.clouds_clear":"Clear","scale.clouds_few":"Mostly clear","scale.clouds_partly":"Partly cloudy","scale.clouds_overcast":"Overcast","scale.wind_calm":"Calm","scale.wind_light":"Light breeze","scale.wind_gentle":"Gentle breeze","scale.wind_moderate":"Moderate wind","scale.wind_fresh":"Fresh wind","scale.wind_strong":"Strong wind","scale.wind_gale":"Gale","scale.rain_chance":"{percent}% chance","sun.title":"Sun","sun.daylight":"Daylight","sun.elevation":"Elevation","sun.azimuth":"Azimuth","sun.dawn":"Dawn","sun.sunrise":"Sunrise","sun.noon":"Solar noon","sun.sunset":"Sunset","sun.dusk":"Dusk","sun.until_sunset":"Sunset in {duration}","sun.until_sunrise":"Sunrise in {duration}","sun.above_horizon":"Above horizon","sun.below_horizon":"Below horizon","moon.title":"Moon","moon.illumination":"{percent}% lit","moon.age":"Day {days} of 29.5","moon.next_full":"Next full moon","moon.next_new":"Next new moon","moon.in_days":"in {days} d","moon.tomorrow":"tomorrow","moon.today":"today","moon.phase.new_moon":"New moon","moon.phase.waxing_crescent":"Waxing crescent","moon.phase.first_quarter":"First quarter","moon.phase.waxing_gibbous":"Waxing gibbous","moon.phase.full_moon":"Full moon","moon.phase.waning_gibbous":"Waning gibbous","moon.phase.last_quarter":"Last quarter","moon.phase.waning_crescent":"Waning crescent","cond.clear-night":"Clear night","cond.cloudy":"Cloudy","cond.exceptional":"Exceptional","cond.fog":"Fog","cond.hail":"Hail","cond.lightning":"Lightning","cond.lightning-rainy":"Thunderstorm","cond.partlycloudy":"Partly cloudy","cond.pouring":"Heavy rain","cond.rainy":"Rainy","cond.snowy":"Snowy","cond.snowy-rainy":"Sleet","cond.sunny":"Sunny","cond.windy":"Windy","cond.windy-variant":"Windy & cloudy"},da:{"card.name":"MJ Vejr","card.description":"Vejroversigt i native stil med timekurve, 7-dages temperatur-bars, solbue og pr\xE6cise m\xE5nefaser.","editor.entity":"Vejrentitet (valgfri, findes automatisk)","editor.mode":"Visningstilstand","weather.empty":"Ingen vejrentitet fundet.","weather.feels_like":"F\xF8les som {temp}","weather.high_low":"H: {high} \xB7 L: {low}","weather.now":"Nu","weather.today":"I dag","weather.hourly":"Time for time","weather.daily":"7-dages prognose","weather.loading_forecast":"Henter prognose...","weather.no_forecast":"Prognose ikke tilg\xE6ngelig","weather.details":"Vejrforhold","weather.wind":"Vind","weather.gust":"Vindst\xF8d {value}","weather.humidity":"Luftfugtighed","weather.dew_point":"Dugpunkt {value}","weather.pressure":"Lufttryk","weather.clouds":"Skyd\xE6kke","weather.uv":"UV-indeks","weather.visibility":"Sigtbarhed","weather.precipitation":"Nedb\xF8r","weather.feels_like_label":"F\xF8les som","weather.measured_outside":"M\xE5lt udend\xF8rs","weather.alert_title":"Vejrvarsel","scale.uv_low":"Lav","scale.uv_moderate":"Moderat","scale.uv_high":"H\xF8j","scale.uv_very_high":"Meget h\xF8j","scale.uv_extreme":"Ekstrem","scale.pressure_low":"Lavt","scale.pressure_normal":"Normalt","scale.pressure_high":"H\xF8jt","scale.clouds_clear":"Klart","scale.clouds_few":"Let skyet","scale.clouds_partly":"Delvist skyet","scale.clouds_overcast":"Overskyet","scale.wind_calm":"Stille","scale.wind_light":"Svag vind","scale.wind_gentle":"Let vind","scale.wind_moderate":"J\xE6vn vind","scale.wind_fresh":"Frisk vind","scale.wind_strong":"H\xE5rd vind","scale.wind_gale":"Kuling","scale.rain_chance":"{percent}% risiko","sun.title":"Sol","sun.daylight":"Dagslys","sun.elevation":"Solh\xF8jde","sun.azimuth":"Retning","sun.dawn":"Daggry","sun.sunrise":"Solopgang","sun.noon":"Middag","sun.sunset":"Solnedgang","sun.dusk":"Skumring","sun.until_sunset":"Solnedgang om {duration}","sun.until_sunrise":"Solopgang om {duration}","sun.above_horizon":"Over horisonten","sun.below_horizon":"Under horisonten","moon.title":"M\xE5ne","moon.illumination":"{percent}% belyst","moon.age":"Dag {days} af 29,5","moon.next_full":"N\xE6ste fuldm\xE5ne","moon.next_new":"N\xE6ste nym\xE5ne","moon.in_days":"om {days} d","moon.tomorrow":"i morgen","moon.today":"i dag","moon.phase.new_moon":"Nym\xE5ne","moon.phase.waxing_crescent":"Tiltagende m\xE5ne","moon.phase.first_quarter":"F\xF8rste kvarter","moon.phase.waxing_gibbous":"Tiltagende gibb\xF8s","moon.phase.full_moon":"Fuldm\xE5ne","moon.phase.waning_gibbous":"Aftagende gibb\xF8s","moon.phase.last_quarter":"Sidste kvarter","moon.phase.waning_crescent":"Aftagende m\xE5ne","cond.clear-night":"Klar nat","cond.cloudy":"Overskyet","cond.exceptional":"Us\xE6dvanligt","cond.fog":"T\xE5ge","cond.hail":"Hagl","cond.lightning":"Lyn","cond.lightning-rainy":"Tordenvejr","cond.partlycloudy":"Delvist skyet","cond.pouring":"Skybrud","cond.rainy":"Regn","cond.snowy":"Sne","cond.snowy-rainy":"Slud","cond.sunny":"Solskin","cond.windy":"Bl\xE6sende","cond.windy-variant":"Bl\xE6sende & skyet"}},wr={"clear-night":"mdi:weather-night",cloudy:"mdi:weather-cloudy",exceptional:"mdi:alert-circle-outline",fog:"mdi:weather-fog",hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",partlycloudy:"mdi:weather-partly-cloudy",pouring:"mdi:weather-pouring",rainy:"mdi:weather-rainy",snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",sunny:"mdi:weather-sunny",windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant"},Cn={sunny:{fg:"#ffb300",tint:"rgba(255, 179, 0, 0.16)",border:"rgba(255, 179, 0, 0.28)"},partlycloudy:{fg:"#42a5f5",tint:"rgba(66, 165, 245, 0.14)",border:"rgba(66, 165, 245, 0.26)"},cloudy:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},fog:{fg:"#90a4ae",tint:"rgba(144, 164, 174, 0.14)",border:"rgba(144, 164, 174, 0.24)"},rainy:{fg:"#29b6f6",tint:"rgba(41, 182, 246, 0.16)",border:"rgba(41, 182, 246, 0.28)"},pouring:{fg:"#1e88e5",tint:"rgba(30, 136, 229, 0.18)",border:"rgba(30, 136, 229, 0.3)"},"lightning-rainy":{fg:"#7e57c2",tint:"rgba(126, 87, 194, 0.18)",border:"rgba(126, 87, 194, 0.3)"},lightning:{fg:"#ab47bc",tint:"rgba(171, 71, 188, 0.16)",border:"rgba(171, 71, 188, 0.28)"},snowy:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"snowy-rainy":{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},hail:{fg:"#4fc3f7",tint:"rgba(79, 195, 247, 0.16)",border:"rgba(79, 195, 247, 0.28)"},"clear-night":{fg:"#5c6bc0",tint:"rgba(92, 107, 192, 0.18)",border:"rgba(92, 107, 192, 0.3)"},windy:{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"},"windy-variant":{fg:"#26a69a",tint:"rgba(38, 166, 154, 0.15)",border:"rgba(38, 166, 154, 0.26)"}},so=["N","NE","E","SE","S","SW","W","NW"],oo=["N","N\xD8","\xD8","S\xD8","S","SV","V","NV"],lo=["outside","outdoor","garden","yard","backyard","patio","balcony","terrace","driveway","exterior","ude","udend\xF8rs","have","terrasse","altan","indk\xF8rsel"],co=new Set(["wind_speed","wind_direction","precipitation","precipitation_intensity","atmospheric_pressure","irradiance"]),uo=29.530588861,Tn=new Map,ho=10*60*1e3;function po(i){return String(i?.language||document?.documentElement?.lang||"en").toLowerCase().startsWith("da")?"da":"en"}function W(i,e="en",t={}){let n=(ui[e]||ui.en)[i]??ui.en[i]??i;for(let[a,s]of Object.entries(t))n=n.replaceAll(`{${a}}`,String(s));return n}function U(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function xr(i="selection"){try{window.dispatchEvent(new CustomEvent("haptic",{detail:i}))}catch{}}function ct(i,e="\xB0C",t=0){let r=Number(i);return Number.isNaN(r)?"":`${t>0?r.toFixed(t):String(Math.round(r))}${e==="\xB0C"||e==="\xB0F"?"\xB0":` ${e}`}`}function dt(i){if(!i||Number.isNaN(i.getTime()))return"--:--";let e=String(i.getHours()).padStart(2,"0"),t=String(i.getMinutes()).padStart(2,"0");return`${e}:${t}`}function kr(i,e){let t=Math.max(0,Math.round(i)),r=Math.floor(t/60),n=t%60,a=e==="da"?"t":"h";return r<=0?`${n}m`:`${r}${a} ${String(n).padStart(2,"0")}m`}function di(i,e){let t=Number(i);if(Number.isNaN(t))return"";let r=(t%360+360)%360,n=Math.round(r/45)%8;return(e==="da"?oo:so)[n]}function mo(i,e){let t=Number(i);if(Number.isNaN(t))return 0;let r=String(e||"km/h").toLowerCase();return r==="m/s"?t*3.6:r==="mph"?t*1.60934:r==="kn"||r==="kt"?t*1.852:t}function go(i,e,t){let r=mo(i,e);return r<2?W("scale.wind_calm",t):r<12?W("scale.wind_light",t):r<20?W("scale.wind_gentle",t):r<29?W("scale.wind_moderate",t):r<39?W("scale.wind_fresh",t):r<50?W("scale.wind_strong",t):W("scale.wind_gale",t)}function fo(i,e){let t=Number(i);return Number.isNaN(t)||t<3?{label:W("scale.uv_low",e),color:"#66bb6a"}:t<6?{label:W("scale.uv_moderate",e),color:"#ffb300"}:t<8?{label:W("scale.uv_high",e),color:"#ff9800"}:t<11?{label:W("scale.uv_very_high",e),color:"#f44336"}:{label:W("scale.uv_extreme",e),color:"#ab47bc"}}function bo(i,e,t){let r=Number(i);if(Number.isNaN(r))return"";let n=String(e||"hPa").toLowerCase().includes("inhg")?r*33.8639:r;return n<1005?W("scale.pressure_low",t):n>1022?W("scale.pressure_high",t):W("scale.pressure_normal",t)}function yo(i,e){let t=Number(i);return Number.isNaN(t)?"":t<15?W("scale.clouds_clear",e):t<45?W("scale.clouds_few",e):t<80?W("scale.clouds_partly",e):W("scale.clouds_overcast",e)}function Sr(i,e="\xB0C"){let t=Number(i);return Number.isNaN(t)?"#42a5f5":(String(e).includes("F")&&(t=(t-32)/1.8),t<=-2?"#4fc3f7":t<=3?"#29b6f6":t<=8?"#26c6da":t<=13?"#4db6ac":t<=18?"#66bb6a":t<=23?"#ffb300":t<=28?"#ff7043":"#ef5350")}function _o(i,e,t,r){if(Number.isNaN(i))return null;let n=0;if(!Number.isNaN(e)){let a=String(t||"km/h").toLowerCase();a==="m/s"?n=e*3.6:a==="mph"?n=e*1.60934:a==="kn"||a==="kt"?n=e*1.852:n=e}if(i<=10&&n>4.8){let a=Math.pow(n,.16);return 13.12+.6215*i-11.37*a+.3965*i*a}if(i>=27&&!Number.isNaN(r)&&r>=40){let a=i*1.8+32,s=r;return(-42.379+2.04901523*a+10.14333127*s-.22475541*a*s-.00683783*a*a-.05481717*s*s+.00122874*a*a*s+85282e-8*a*s*s-199e-8*a*a*s*s-32)/1.8}return i}function zt(i,e){let t=i+e,r=t/1236.85,n=r*r,a=n*r,s=a*r,c=245155009766e-5+uo*t+15437e-8*n-15e-8*a+73e-11*s,d=Math.PI/180,o=1-.002516*r-74e-7*n,l=(2.5534+29.1053567*t-14e-7*n-11e-8*a)*d,u=(201.5643+385.81693528*t+.0107582*n+1238e-8*a-58e-9*s)*d,h=(160.7108+390.67050284*t-.0016118*n-227e-8*a+11e-9*s)*d,p=(124.7746-1.56375588*t+.0020672*n+215e-8*a)*d,g=0;if(e===0)g=-.4072*Math.sin(u)+.17241*o*Math.sin(l)+.01608*Math.sin(2*u)+.01039*Math.sin(2*h)+.00739*o*Math.sin(u-l)-.00514*o*Math.sin(u+l)+.00208*o*o*Math.sin(2*l)-.00111*Math.sin(u-2*h)-57e-5*Math.sin(u+2*h)+56e-5*o*Math.sin(2*u+l)-42e-5*Math.sin(3*u)+42e-5*o*Math.sin(l+2*h)+38e-5*o*Math.sin(l-2*h)-24e-5*o*Math.sin(2*u-l)-17e-5*Math.sin(p);else if(e===.5)g=-.40614*Math.sin(u)+.17302*o*Math.sin(l)+.01614*Math.sin(2*u)+.01043*Math.sin(2*h)+.00734*o*Math.sin(u-l)-.00515*o*Math.sin(u+l)+.00209*o*o*Math.sin(2*l)-.00111*Math.sin(u-2*h)-57e-5*Math.sin(u+2*h)+56e-5*o*Math.sin(2*u+l)-42e-5*Math.sin(3*u)+42e-5*o*Math.sin(l+2*h)+38e-5*o*Math.sin(l-2*h)-24e-5*o*Math.sin(2*u-l)-17e-5*Math.sin(p);else{g=-.62801*Math.sin(u)+.17172*o*Math.sin(l)-.01183*o*Math.sin(u+l)+.00862*Math.sin(2*u)+.00804*Math.sin(2*h)+.00454*o*Math.sin(u-l)+.00204*o*o*Math.sin(2*l)-.0018*Math.sin(u-2*h)-7e-4*Math.sin(u+2*h)-4e-4*Math.sin(3*u);let f=.00306-38e-5*o*Math.cos(l)+26e-5*Math.cos(u)-2e-5*Math.cos(u-l)+2e-5*Math.cos(u+l)+2e-5*Math.cos(2*h);g+=e===.25?f:-f}c+=g;let m=(c-24405875e-1)*864e5-69e3;return new Date(m)}function vo(i=new Date){let e=i.getTime(),t=i.getUTCFullYear()+(i.getUTCMonth()+i.getUTCDate()/31)/12,r=Math.floor((t-2e3)*12.3685),n=p=>{for(let g=r-2;g<=r+3;g+=1){let m=zt(g,p);if(m.getTime()>e)return m}return zt(r+1,p)},a=zt(r-2,0),s=zt(r+2,0);for(let p=r-2;p<=r+3;p+=1){let g=zt(p,0);if(g.getTime()<=e)a=g;else{s=g;break}}let c=n(.5),d=Math.max(1,s.getTime()-a.getTime()),o=Math.max(0,Math.min(1,(e-a.getTime())/d)),l=(e-a.getTime())/864e5,u=Math.round((1-Math.cos(o*2*Math.PI))/2*100),h="new_moon";return o<.03||o>=.97?h="new_moon":o<.22?h="waxing_crescent":o<.28?h="first_quarter":o<.47?h="waxing_gibbous":o<.53?h="full_moon":o<.72?h="waning_gibbous":o<.78?h="last_quarter":h="waning_crescent",{phaseFraction:o,ageDays:l,illuminationPercent:u,computedPhaseKey:h,nextFullMoon:c,nextNewMoon:s}}function wo(i,e=48){let a=i*2*Math.PI,s=Math.cos(a),c=Math.abs(s)*20,d=i<=.5,o="";if(i<=.01||i>=.99)o="";else if(i>=.49&&i<=.51)o='<circle cx="24" cy="24" r="20" fill="url(#mjMoonLit)" />';else if(d){let l=s>0?0:1;o=`<path d="M 24 4 A 20 20 0 0 1 24 44 A ${c.toFixed(2)} 20 0 0 ${l} 24 4 Z" fill="url(#mjMoonLit)" />`}else{let l=s>0?1:0;o=`<path d="M 24 4 A 20 20 0 0 0 24 44 A ${c.toFixed(2)} 20 0 0 ${l} 24 4 Z" fill="url(#mjMoonLit)" />`}return`
    <svg viewBox="0 0 48 48" width="${e}" height="${e}" class="moon-svg" aria-hidden="true">
      <defs>
        <radialGradient id="mjMoonLit" cx="38%" cy="34%" r="72%">
          <stop offset="0%" stop-color="#fff8dc" />
          <stop offset="68%" stop-color="#f3d98b" />
          <stop offset="100%" stop-color="#d4b15d" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="rgba(127, 138, 165, 0.22)" stroke="rgba(243, 217, 139, 0.35)" stroke-width="1" />
      ${o}
      <circle cx="19" cy="18" r="2.2" fill="rgba(120, 100, 50, 0.14)" />
      <circle cx="29" cy="28" r="3" fill="rgba(120, 100, 50, 0.12)" />
      <circle cx="26" cy="16" r="1.4" fill="rgba(120, 100, 50, 0.12)" />
    </svg>
  `}function An(i,e,t){if(!i||Number.isNaN(i.getTime()))return"--";let r=t==="da"?"da-DK":"en-GB",n=i.toLocaleDateString(r,{day:"numeric",month:"short"}),a=dt(i),s=Math.round((i.getTime()-e.getTime())/864e5),c="";return s<=0?c=W("moon.today",t):s===1?c=W("moon.tomorrow",t):c=W("moon.in_days",t,{days:s}),{dateTime:`${n} \xB7 ${a}`,relative:c}}function xo(i,e=new Date){let t=i?.states?.["sun.sun"];if(!t)return null;let r=t.attributes||{},n=t.state==="above_horizon",a=Number(r.elevation),s=Number(r.azimuth),c=_=>{if(!_)return null;let w=new Date(_);return Number.isNaN(w.getTime())?null:w},d=c(r.next_rising),o=c(r.next_setting),l=c(r.next_dawn),u=c(r.next_dusk),h=c(r.next_noon),p=e.getTime(),g=d,m=o,f=864e5;d&&o&&(n?(m=o,g=new Date(d.getTime()-f)):d.getTime()<o.getTime()?(g=d,m=o):(g=new Date(d.getTime()-f),m=o));let b=null,y=n?.5:0;if(g&&m&&m.getTime()>g.getTime()){let _=m.getTime()-g.getTime();b=Math.round(_/6e4),n?y=Math.max(0,Math.min(1,(p-g.getTime())/_)):y=p<g.getTime()?0:1}let v=n?o?o.getTime()-p:null:d?d.getTime()-p:null;return{entityId:"sun.sun",isAboveHorizon:n,elevation:Number.isNaN(a)?null:a,azimuth:Number.isNaN(s)?null:s,todayRise:g,todaySet:m,nextRising:d,nextSetting:o,nextDawn:l,nextDusk:u,nextNoon:h,daylightMinutes:b,dayProgress:y,minutesToTransition:v!==null?Math.max(0,Math.round(v/6e4)):null}}function ko(i,e=!1){let r=e?76:94,n=e?54:66,a=22,s=238,c=s-a,d=e?40:50,o=v=>{let _=a+v*c,w=n-Math.sin(v*Math.PI)*d;return{x:_,y:w}},l=36,u=[];for(let v=0;v<=l;v+=1)u.push(o(v/l));let h=u.map((v,_)=>`${_===0?"M":"L"} ${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join(" "),p=`${h} L ${s} ${n} L ${a} ${n} Z`,g="",m=a,f=n+8;if(i.isAboveHorizon){let v=Math.max(.02,Math.min(.98,i.dayProgress)),_=o(v);m=_.x,f=_.y;let w=Math.max(2,Math.round(v*l)),k=[];for(let $=0;$<=w;$+=1)k.push(o($/w*v));g=k.map(($,A)=>`${A===0?"M":"L"} ${$.x.toFixed(1)} ${$.y.toFixed(1)}`).join(" ")}else m=i.nextRising&&i.nextRising.getHours()>=3&&new Date().getHours()<12?a-6:s+6,f=n+10;let b=dt(i.todayRise||i.nextRising),y=dt(i.todaySet||i.nextSetting);return`
    <svg viewBox="0 0 260 ${r}" class="sun-arc-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mjSunArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(255, 179, 0, 0.28)" />
          <stop offset="100%" stop-color="rgba(255, 179, 0, 0.02)" />
        </linearGradient>
      </defs>
      <path d="${p}" fill="url(#mjSunArea)" />
      <line x1="8" y1="${n}" x2="252" y2="${n}" stroke="rgba(127, 127, 127, 0.3)" stroke-width="1" stroke-dasharray="3 3" />
      <path d="${h}" fill="none" stroke="rgba(255, 179, 0, 0.32)" stroke-width="2" stroke-linecap="round" />
      ${g?`<path d="${g}" fill="none" stroke="#ffb300" stroke-width="2.6" stroke-linecap="round" />`:""}
      <circle cx="${a}" cy="${n}" r="2.6" fill="rgba(255, 179, 0, 0.7)" />
      <circle cx="${s}" cy="${n}" r="2.6" fill="rgba(255, 138, 101, 0.7)" />
      ${i.isAboveHorizon?`
            <circle cx="${m.toFixed(1)}" cy="${f.toFixed(1)}" r="8.5" fill="rgba(255, 179, 0, 0.26)" />
            <circle cx="${m.toFixed(1)}" cy="${f.toFixed(1)}" r="4.5" fill="#ffb300" stroke="#ffffff" stroke-width="1.4" />
          `:`
            <circle cx="${m.toFixed(1)}" cy="${f.toFixed(1)}" r="4" fill="#7986cb" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" />
          `}
      <text x="${a}" y="${r-2}" text-anchor="start" class="sun-svg-label">${U(b)}</text>
      <text x="${s}" y="${r-2}" text-anchor="end" class="sun-svg-label">${U(y)}</text>
    </svg>
  `}function So(i,e){let t=[],r=new Set,n=e;for(;n&&!r.has(n);){r.add(n);let a=i?.devices?.[n];if(!a)break;t.push(a),n=a.parent_device_id||a.via_device_id_parent||null}return t}function $o(i,e){if(!e)return!1;let t=i?.areas?.[e],r=t?.floor_id?i?.floors?.[t.floor_id]:null;return[t?.name||"",r?.name||""].map(a=>a.toLowerCase()).filter(Boolean).some(a=>lo.some(s=>a.includes(s)))}function Mn(i){for(let[e,t]of Object.entries(i?.entities||{}))if(t?.platform==="moon"&&!t.disabled_by&&!t.hidden_by&&i?.states?.[e])return e;for(let e of Object.keys(i?.states||{}))if(e.startsWith("sensor.")&&e.includes("moon_phase"))return e;return null}function Eo(i,e){let t=new Set(e?.excluded_entities||[]),r=new Set(e?.excluded_labels||[]),n=new Set(e?.outdoor_entities||[]),a=new Set(e?.outdoor_area_ids||[]),s=String(e?.vehicle_label||"vehicle").toLowerCase(),c=[],d=[];for(let[o,l]of Object.entries(i?.states||{})){if(t.has(o))continue;let u=l?.state;if(!u||u==="unavailable"||u==="unknown")continue;let h=i.entities?.[o];if(h&&(h.hidden===!0||h.hidden_by!=null||h.disabled_by!=null))continue;let p=So(i,h?.device_id);if(p.some(k=>k.disabled_by!=null)||[...Array.isArray(h?.labels)?h.labels:[],...p.flatMap(k=>Array.isArray(k.labels)?k.labels:[])].some(k=>r.has(k)||String(k).toLowerCase()===s))continue;let m=String(h?.platform||"").toLowerCase(),f=o.toLowerCase();if(["tesla","tesla_fleet","renault","volvo","bmw","vw","audi","ford","kia","hyundai"].some(k=>m.includes(k)||f.includes(k)))continue;let b=l?.attributes?.device_class||"",y=h?.area_id||p.find(k=>k.area_id)?.area_id||null;if((f.includes("weather")||m.includes("meteoalarm")||m.includes("dmi")||m.includes("weather"))&&(f.includes("alert")||f.includes("warning"))){(o.startsWith("binary_sensor.")&&u==="on"||o.startsWith("sensor.")&&!["0","none","off","no","clear","ok"].includes(u.toLowerCase()))&&d.push({entityId:o,title:l?.attributes?.headline||l?.attributes?.friendly_name||o,detail:l?.attributes?.description||u});continue}if(!o.startsWith("sensor.")||m==="sun"||m==="moon")continue;let v=n.has(o)||y&&a.has(y),_=co.has(b),w=(b==="temperature"||b==="humidity")&&($o(i,y)||f.includes("outdoor")||f.includes("outside"));if(v||_||w){let k=l?.attributes?.unit_of_measurement||"",$=y&&i?.areas?.[y]?.name?i.areas[y].name:"",A=l?.attributes?.friendly_name||o;c.push({entityId:o,name:$&&!A.toLowerCase().includes($.toLowerCase())?`${$} \xB7 ${A}`:A,value:k?`${u} ${k}`:u,deviceClass:b})}}return{outdoorSensors:c.slice(0,6),activeAlerts:d}}var $r=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._hass=null,this._hourlyForecast=[],this._dailyForecast=[],this._forecastLoading=!1,this._selectedHourIndex=0,this._expandedDayIndex=null,this._lastSignature="",this._throttleTimer=null,this._overflowObservers=[]}static getConfigForm(){return{schema:[{name:"entity",selector:{entity:{domain:"weather"}}},{name:"mode",selector:{select:{mode:"dropdown",options:["full","compact"]}}}],computeLabel:(e,t)=>{let r=(document?.documentElement?.lang||"en").split("-")[0].toLowerCase();return W(`editor.${e.name}`,r)||(typeof t=="function"?t(e.name):e.name)}}}static getStubConfig(){return{mode:"full"}}setConfig(e){this._config={entity:"",mode:"full",outdoor_entities:[],outdoor_area_ids:[],excluded_entities:[],excluded_labels:[],vehicle_label:"vehicle",...e||{}},this._lastSignature="",this._hass&&this.isConnected&&(this._ensureForecasts(),this._render(!0))}connectedCallback(){this._hass&&(this._ensureForecasts(),this._render(!0))}disconnectedCallback(){this._throttleTimer!==null&&(window.clearTimeout(this._throttleTimer),this._throttleTimer=null),this._cleanupOverflowObservers()}set hass(e){if(this._hass=e,!!this.isConnected){if(this._ensureForecasts(),!this._lastSignature){this._render(!0);return}this._throttleTimer===null&&(this._throttleTimer=window.setTimeout(()=>{this._throttleTimer=null,this.isConnected&&this._render(!1)},350))}}getCardSize(){return this._config.mode==="compact"?6:10}getGridOptions(){return{columns:"full"}}_cleanupOverflowObservers(){for(let e of this._overflowObservers)e.disconnect();this._overflowObservers=[]}_bindHorizontalOverflowFade(e){if(!e)return;let t=()=>{let r=Math.max(0,e.scrollWidth-e.clientWidth),n=r>4;e.classList.toggle("has-more-left",n&&e.scrollLeft>4),e.classList.toggle("has-more-right",n&&e.scrollLeft<r-4)};if(e.addEventListener("scroll",t,{passive:!0}),typeof ResizeObserver=="function"){let r=new ResizeObserver(t);r.observe(e),this._overflowObservers.push(r)}window.requestAnimationFrame(t)}_resolveWeatherEntityId(){if(!this._hass)return null;if(this._config.entity&&this._hass.states?.[this._config.entity])return this._config.entity;for(let e of Object.keys(this._hass.states||{}))if(e.startsWith("weather."))return e;return null}async _ensureForecasts(){let e=this._resolveWeatherEntityId();if(!e||!this._hass)return;let t=Date.now(),r=Tn.get(e);if(r&&t-r.fetchedAt<ho){(r.hourly!==this._hourlyForecast||r.daily!==this._dailyForecast)&&(this._hourlyForecast=r.hourly,this._dailyForecast=r.daily,this._forecastLoading=!1,this._render(!0));return}if(this._forecastLoading)return;this._forecastLoading=!0;let n=async l=>{try{let u=await this._hass.callWS({type:"call_service",domain:"weather",service:"get_forecasts",service_data:{type:l},target:{entity_id:e},return_response:!0}),p=(u?.response??u)?.[e]?.forecast;return Array.isArray(p)?p:[]}catch{return[]}},[a,s]=await Promise.all([n("hourly"),n("daily")]),c=Array.isArray(this._hass?.states?.[e]?.attributes?.forecast)?this._hass.states[e].attributes.forecast:[],d=a.length>0?a:[],o=s.length>0?s:c;Tn.set(e,{hourly:d,daily:o,fetchedAt:Date.now()}),this._hourlyForecast=d,this._dailyForecast=o,this._forecastLoading=!1,this.isConnected&&this._render(!0)}_openMoreInfo(e){e&&(xr("selection"),this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0})))}_buildHourlySection(e,t,r,n,a,s){if(e.length===0)return`
        <ha-card class="section-card">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${U(W("weather.hourly",a))}</span>
          </div>
          <div class="empty-msg">
            ${U(this._forecastLoading?W("weather.loading_forecast",a):W("weather.no_forecast",a))}
          </div>
        </ha-card>
      `;let c=e.slice(0,24),d=c.map(P=>Number(P.temperature)).filter(P=>!Number.isNaN(P)),o=d.length?Math.min(...d):0,l=d.length?Math.max(...d):10,u=Math.max(2,l-o),h=c.map(P=>Math.max(0,Number(P.precipitation||0))),p=Math.max(1,...h),g=h.some(P=>P>0),m=58,f=c.length*m,b=56,y=10,_=b-y-10,w=c.map((P,T)=>{let D=Number(P.temperature),B=Number.isNaN(D)?.5:(D-o)/u;return{x:T*m+m/2,y:y+(1-B)*_}}),k="";for(let P=0;P<w.length;P+=1){let T=w[P];if(P===0)k=`M ${T.x.toFixed(1)} ${T.y.toFixed(1)}`;else{let D=w[P-1],B=(D.x+T.x)/2;k+=` C ${B.toFixed(1)} ${D.y.toFixed(1)}, ${B.toFixed(1)} ${T.y.toFixed(1)}, ${T.x.toFixed(1)} ${T.y.toFixed(1)}`}}let $=`${k} L ${w[w.length-1].x.toFixed(1)} ${b} L ${w[0].x.toFixed(1)} ${b} Z`,A=g?c.map((P,T)=>{let D=Math.max(0,Number(P.precipitation||0));if(D<=0)return"";let B=Math.max(4,D/p*20);return`<rect x="${(T*m+m/2-8).toFixed(1)}" y="${(b-B).toFixed(1)}" width="16" height="${B.toFixed(1)}" rx="3" fill="rgba(41, 182, 246, 0.35)" />`}).join(""):"",C=P=>{let T=W(`cond.${P?.condition||""}`,a),D=P?.wind_speed!=null?`${Number(P.wind_speed).toFixed(1)} ${n}${P.wind_bearing!=null?` ${di(P.wind_bearing,a)}`:""}`:"",B=Number(P?.precipitation||0)>=.1?`${Number(P.precipitation).toFixed(1)} ${r}`:P?.precipitation_probability>=40?`${Math.round(P.precipitation_probability)}%`:"";return[T,B,D].filter(Boolean).join(" \xB7 ")},M=Math.max(0,Math.min(c.length-1,this._selectedHourIndex)),L=C(c[M]);return`
      <ha-card class="section-card">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${U(W("weather.hourly",a))}</span>
          </div>
          <span class="header-meta" id="hourly-meta">${U(L)}</span>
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
              ${A}
              <path d="${$}" fill="url(#mjTempGrad)" />
              <path d="${k}" fill="none" stroke="#42a5f5" stroke-width="2.2" stroke-linecap="round" />
              ${w.map((P,T)=>`
                    <circle
                      data-hour-dot-idx="${T}"
                      cx="${P.x.toFixed(1)}"
                      cy="${P.y.toFixed(1)}"
                      r="${T===M?"4.4":"2.4"}"
                      fill="${T===M?"#42a5f5":"var(--ha-card-background, var(--card-background-color))"}"
                      stroke="#42a5f5"
                      stroke-width="2"
                    />
                  `).join("")}
            </svg>
            <div class="hourly-strip">
              ${c.map((P,T)=>{let D=new Date(P.datetime),B=T===0?W("weather.now",a):dt(D),K=wr[P.condition]||"mdi:weather-cloudy",Q=Number(P.precipitation||0),E=Number(P.precipitation_probability||0),V=Q>=.1?`${Q.toFixed(1)} ${r}`:E>=40?`${Math.round(E)}%`:"";return`
                    <button
                      type="button"
                      class="hour-pill ${T===M?"selected":""}"
                      data-hour-idx="${T}"
                      data-hour-meta="${U(C(P))}"
                    >
                      <span class="hour-time">${U(B)}</span>
                      <ha-icon class="hour-icon" icon="${K}"></ha-icon>
                      <span class="hour-temp">${U(ct(P.temperature,t))}</span>
                      <span class="hour-precip">${U(V)}</span>
                    </button>
                  `}).join("")}
            </div>
          </div>
        </div>
      </ha-card>
    `}_buildDailySection(e,t,r,n,a,s){if(e.length===0)return"";let c=e.slice(0,7),d=c.map(m=>Number(m.templow??m.temperature)).filter(m=>!Number.isNaN(m)),o=c.map(m=>Number(m.temperature)).filter(m=>!Number.isNaN(m)),l=d.length?Math.min(...d):0,u=o.length?Math.max(...o):15,h=Math.max(1,u-l),p=s==="da"?"da-DK":"en-GB",g=c.map((m,f)=>{let b=new Date(m.datetime),y=f===0?W("weather.today",s):b.toLocaleDateString(p,{weekday:"short"});y=y.charAt(0).toUpperCase()+y.slice(1).replace(/\.$/,"");let v=wr[m.condition]||"mdi:weather-cloudy",_=W(`cond.${m.condition||""}`,s),w=Number(m.temperature),k=Number(m.templow??m.temperature),$=Math.max(0,Math.min(100,(k-l)/h*100)),A=Math.max($+6,Math.min(100,(w-l)/h*100)),C=Math.max(6,A-$),M=Sr(k,r),L=Sr(w,r),P=Number(m.precipitation||0),T=Number(m.precipitation_probability||0),D=P>=.1?`${P.toFixed(1)} ${n}`:T>=40?`${Math.round(T)}%`:"",B="";f===0&&!Number.isNaN(t)&&(B=`<span class="range-now-dot" style="left:${Math.max($,Math.min(A,(t-l)/h*100)).toFixed(1)}%;"></span>`);let K=[`<span class="daily-detail-chip"><ha-icon icon="${v}"></ha-icon><span>${U(_)}</span></span>`];if(P>=.1||T>=15){let E=[];P>=.1&&E.push(`${P.toFixed(1)} ${n}`),T>=15&&E.push(W("scale.rain_chance",s,{percent:Math.round(T)})),K.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-rainy"></ha-icon><span>${U(E.join(" \xB7 "))}</span></span>`)}if(m.wind_speed!=null){let E=m.wind_bearing!=null?` ${di(m.wind_bearing,s)}`:"";K.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:weather-windy"></ha-icon><span>${U(`${Number(m.wind_speed).toFixed(1)} ${a}${E}`)}</span></span>`)}m.humidity!=null&&K.push(`<span class="daily-detail-chip"><ha-icon icon="mdi:water-percent"></ha-icon><span>${Math.round(Number(m.humidity))}%</span></span>`);let Q=this._expandedDayIndex===f;return`
          <div class="daily-item ${Q?"expanded":""}" data-day-item="${f}">
            <button type="button" class="daily-row" data-day-idx="${f}" aria-expanded="${Q?"true":"false"}">
              <span class="daily-day">${U(y)}</span>
              <div class="daily-icon-col">
                <ha-icon icon="${v}"></ha-icon>
                <span class="daily-precip">${U(D)}</span>
              </div>
              <span class="daily-low">${U(ct(k,r))}</span>
              <div class="daily-range-track">
                <div
                  class="daily-range-fill"
                  style="left:${$.toFixed(1)}%;width:${C.toFixed(1)}%;background:linear-gradient(90deg, ${M} 0%, ${L} 100%);"
                ></div>
                ${B}
              </div>
              <span class="daily-high">${U(ct(w,r))}</span>
              <ha-icon class="daily-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
            <div class="daily-details">${K.join("")}</div>
          </div>
        `}).join("");return`
      <ha-card class="section-card">
        <div class="card-header">
          <ha-icon icon="mdi:calendar-week"></ha-icon>
          <span>${U(W("weather.daily",s))}</span>
        </div>
        <div class="daily-list">${g}</div>
      </ha-card>
    `}_buildSunCard(e,t,r){if(!e)return"";let n=e.minutesToTransition!==null?e.isAboveHorizon?W("sun.until_sunset",t,{duration:kr(e.minutesToTransition,t)}):W("sun.until_sunrise",t,{duration:kr(e.minutesToTransition,t)}):e.isAboveHorizon?W("sun.above_horizon",t):W("sun.below_horizon",t),a=e.daylightMinutes!==null?kr(e.daylightMinutes,t):"--",s=r?`
        <div class="astro-foot-row">
          <span>${U(W("sun.daylight",t))}: <strong>${U(a)}</strong></span>
          ${e.elevation!==null?`<span>${e.elevation.toFixed(1)}\xB0</span>`:""}
        </div>
      `:`
        <div class="sun-schedule">
          <div class="sun-step">
            <span class="sun-step-label">${U(W("sun.dawn",t))}</span>
            <span class="sun-step-time">${U(dt(e.nextDawn))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${U(W("sun.sunrise",t))}</span>
            <span class="sun-step-time">${U(dt(e.todayRise||e.nextRising))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${U(W("sun.noon",t))}</span>
            <span class="sun-step-time">${U(dt(e.nextNoon))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${U(W("sun.sunset",t))}</span>
            <span class="sun-step-time">${U(dt(e.todaySet||e.nextSetting))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${U(W("sun.dusk",t))}</span>
            <span class="sun-step-time">${U(dt(e.nextDusk))}</span>
          </div>
        </div>
        <div class="astro-foot-row">
          <span>${U(W("sun.daylight",t))}: <strong>${U(a)}</strong></span>
          ${e.elevation!==null?`<span>${U(W("sun.elevation",t))}: <strong>${e.elevation.toFixed(1)}\xB0</strong></span>`:""}
          ${e.azimuth!==null?`<span>${U(W("sun.azimuth",t))}: <strong>${Math.round(e.azimuth)}\xB0 ${U(di(e.azimuth,t))}</strong></span>`:""}
        </div>
      `;return`
      <ha-card class="section-card astro-card clickable" data-more-info="sun.sun" tabindex="0" role="button">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:weather-sunny" style="color:#ffb300;"></ha-icon>
            <span>${U(W("sun.title",t))}</span>
          </div>
          <span class="header-meta">${U(n)}</span>
        </div>
        ${ko(e,r)}
        ${s}
      </ha-card>
    `}_buildMoonCard(e,t,r){let n=new Date,a=Mn(e),s=vo(n),c=a?e?.states?.[a]?.state:null,d=c&&ui.en[`moon.phase.${c}`]?c:s.computedPhaseKey,o=W(`moon.phase.${d}`,t),l=An(s.nextFullMoon,n,t),u=An(s.nextNewMoon,n,t),h=t==="da"?s.ageDays.toFixed(1).replace(".",","):s.ageDays.toFixed(1);return`
      <ha-card
        class="section-card astro-card ${a?"clickable":""}"
        ${a?`data-more-info="${U(a)}" tabindex="0" role="button"`:""}
      >
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:moon-waning-crescent" style="color:#f3d98b;"></ha-icon>
            <span>${U(W("moon.title",t))}</span>
          </div>
          <span class="header-meta">${U(W("moon.illumination",t,{percent:s.illuminationPercent}))}</span>
        </div>
        <div class="moon-main">
          ${wo(s.phaseFraction,r?46:56)}
          <div class="moon-info">
            <div class="moon-phase-name">${U(o)}</div>
            <div class="moon-age">${U(W("moon.age",t,{days:h}))}</div>
          </div>
        </div>
        <div class="moon-events ${r?"compact":""}">
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-full" style="color:#f3d98b;"></ha-icon>
              <span>${U(W("moon.next_full",t))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${U(l.dateTime)}</strong>
              <span class="moon-rel">${U(l.relative)}</span>
            </span>
          </div>
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-new" style="color:var(--secondary-text-color);"></ha-icon>
              <span>${U(W("moon.next_new",t))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${U(u.dateTime)}</strong>
              <span class="moon-rel">${U(u.relative)}</span>
            </span>
          </div>
        </div>
      </ha-card>
    `}_render(e=!1){if(!this.shadowRoot||!this._hass)return;let t=po(this._hass),r=this._resolveWeatherEntityId(),n=r?this._hass.states?.[r]:null;if(!n){this.shadowRoot.innerHTML=`
        <ha-card style="padding:20px;text-align:center;color:var(--secondary-text-color);">
          ${U(W("weather.empty",t))}
        </ha-card>
      `;return}let a=this._config.mode==="compact",s=n.attributes||{},c=String(n.state||"cloudy"),d=Number(s.temperature),o=s.temperature_unit||"\xB0C",l=s.wind_speed_unit||"km/h",u=s.precipitation_unit||"mm",h=s.pressure_unit||"hPa",p=s.visibility_unit||"km",g=this._hass.states?.["sun.sun"],m=Mn(this._hass),f=m?this._hass.states?.[m]?.state:"",{outdoorSensors:b,activeAlerts:y}=Eo(this._hass,this._config),v=[t,this._config.mode,r,c,s.temperature,s.humidity,s.wind_speed,s.wind_bearing,s.pressure,s.cloud_coverage,g?.state,Math.round(Number(g?.attributes?.elevation||0)*2),f,this._hourlyForecast.length,this._dailyForecast.length,this._forecastLoading?1:0,b.map(se=>`${se.entityId}:${se.value}`).join(","),y.map(se=>`${se.entityId}:${se.title}`).join(",")].join("|");if(!e&&v===this._lastSignature)return;this._lastSignature=v;let _=this.shadowRoot.getElementById("hourly-scroll")?.scrollLeft||0;this._cleanupOverflowObservers();let w=Cn[c]||Cn.partlycloudy,k=wr[c]||"mdi:weather-partly-cloudy",$=W(`cond.${c}`,t),A=s.apparent_temperature!=null?Number(s.apparent_temperature):o==="\xB0C"?_o(d,Number(s.wind_speed),l,Number(s.humidity)):null,C=A!==null&&!Number.isNaN(A)&&Math.abs(A-d)>=.8,M=this._dailyForecast[0]||null,L=M?.temperature!=null?ct(M.temperature,o):"",P=M?.templow!=null?ct(M.templow,o):"",T=M?.precipitation!=null&&Number(M.precipitation)>0?`${Number(M.precipitation).toFixed(1)} ${u}`:"",D=s.wind_bearing!=null?Number(s.wind_bearing):null,B=D!==null?di(D,t):"",K=s.wind_speed!=null?`${Number(s.wind_speed).toFixed(1)} ${l}${B?` \xB7 ${B}`:""}`:"",Q=a?`
        <div class="hero-pills">
          ${K?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-windy"></ha-icon>
                  <span>${U(K)}</span>
                </span>
              `:""}
          ${s.humidity!=null?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:water-percent"></ha-icon>
                  <span>${Math.round(Number(s.humidity))}%</span>
                </span>
              `:""}
          ${T?`
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-rainy"></ha-icon>
                  <span>${U(T)}</span>
                </span>
              `:s.pressure!=null?`
                  <span class="hero-pill">
                    <ha-icon icon="mdi:gauge"></ha-icon>
                    <span>${Math.round(Number(s.pressure))} ${U(h)}</span>
                  </span>
                `:""}
        </div>
      `:"",E=`
      <ha-card
        class="hero-card clickable"
        data-more-info="${U(r)}"
        tabindex="0"
        role="button"
        style="--hero-fg:${w.fg};--hero-tint:${w.tint};--hero-border:${w.border};"
      >
        <div class="hero-top">
          <div class="hero-icon-box">
            <ha-icon icon="${k}"></ha-icon>
          </div>
          <div class="hero-temp-block">
            <div class="hero-temp">${U(ct(d,o,1))}</div>
            <div class="hero-cond">${U($)}</div>
          </div>
          <div class="hero-right">
            ${L&&P?`<div class="hero-hl">${U(W("weather.high_low",t,{high:L,low:P}))}</div>`:""}
            ${C?`<div class="hero-feels">${U(W("weather.feels_like",t,{temp:ct(A,o)}))}</div>`:""}
          </div>
        </div>
        ${Q}
      </ha-card>
    `,V="";if(!a){let se=le=>b.find(q=>q.deviceClass===le)?.entityId||r,oe=[];if(s.wind_speed!=null){let le=D!==null?(D+180)%360:0,q=go(s.wind_speed,l,t),J=[B?`${B} \xB7 ${q}`:q,s.wind_gust_speed!=null?W("weather.gust",t,{value:`${Number(s.wind_gust_speed).toFixed(1)} ${l}`}):""].filter(Boolean);oe.push({label:W("weather.wind",t),value:`${Number(s.wind_speed).toFixed(1)} ${l}`,sub:J[0]||"",icon:D!==null?"mdi:navigation":"mdi:weather-windy",iconRotate:D!==null?le:null,color:"#26a69a",targetEntityId:se("wind_speed")})}if(s.humidity!=null&&oe.push({label:W("weather.humidity",t),value:`${Math.round(Number(s.humidity))}%`,sub:s.dew_point!=null?W("weather.dew_point",t,{value:ct(s.dew_point,o,1)}):"",icon:"mdi:water-percent",color:"#29b6f6",targetEntityId:se("humidity")}),s.pressure!=null&&oe.push({label:W("weather.pressure",t),value:`${Math.round(Number(s.pressure))} ${h}`,sub:bo(s.pressure,h,t),icon:"mdi:gauge",color:"#7e57c2",targetEntityId:se("atmospheric_pressure")}),s.cloud_coverage!=null&&oe.push({label:W("weather.clouds",t),value:`${Math.round(Number(s.cloud_coverage))}%`,sub:yo(s.cloud_coverage,t),icon:"mdi:cloud-outline",color:"#90a4ae",targetEntityId:r}),s.uv_index!=null){let le=fo(s.uv_index,t);oe.push({label:W("weather.uv",t),value:Number(s.uv_index).toFixed(1),sub:le.label,icon:"mdi:sun-wireless-outline",color:le.color,targetEntityId:se("uv_index")})}s.visibility!=null&&oe.push({label:W("weather.visibility",t),value:`${Number(s.visibility).toFixed(1)} ${p}`,sub:"",icon:"mdi:eye-outline",color:"#42a5f5",targetEntityId:r}),C&&oe.push({label:W("weather.feels_like_label",t),value:ct(A,o,1),sub:"",icon:"mdi:thermometer",color:Sr(A,o),targetEntityId:r}),T&&oe.push({label:W("weather.precipitation",t),value:T,sub:W("weather.today",t),icon:"mdi:weather-rainy",color:"#29b6f6",targetEntityId:se("precipitation")}),oe.length>0&&(V=`
          <div class="metrics-grid">
            ${oe.map(le=>`
                  <ha-card
                    class="metric-tile clickable"
                    data-more-info="${U(le.targetEntityId||r)}"
                    tabindex="0"
                    role="button"
                  >
                    <div class="metric-icon" style="color:${le.color};background:color-mix(in srgb, ${le.color} 16%, transparent);">
                      <ha-icon icon="${le.icon}" ${le.iconRotate!==null&&le.iconRotate!==void 0?`style="transform:rotate(${le.iconRotate}deg);"`:""}></ha-icon>
                    </div>
                    <div class="metric-body">
                      <div class="metric-label">${U(le.label)}</div>
                      <div class="metric-value">${U(le.value)}</div>
                      ${le.sub?`<div class="metric-sub">${U(le.sub)}</div>`:""}
                    </div>
                  </ha-card>
                `).join("")}
          </div>
        `)}let Y=y.length>0?y.map(se=>`
                <ha-card class="alert-banner clickable" data-more-info="${U(se.entityId)}" tabindex="0" role="button">
                  <div class="alert-icon"><ha-icon icon="mdi:weather-lightning-rainy"></ha-icon></div>
                  <div class="alert-body">
                    <div class="alert-title">${U(se.title)}</div>
                    <div class="alert-detail">${U(se.detail)}</div>
                  </div>
                </ha-card>
              `).join(""):"",H=!a&&b.length>0?`
          <ha-card class="section-card">
            <div class="card-header">
              <ha-icon icon="mdi:thermometer-lines"></ha-icon>
              <span>${U(W("weather.measured_outside",t))}</span>
            </div>
            <div class="outdoor-list">
              ${b.map(se=>`
                    <button type="button" class="outdoor-row" data-more-info="${U(se.entityId)}">
                      <span class="outdoor-name">${U(se.name)}</span>
                      <span class="outdoor-val">${U(se.value)}</span>
                    </button>
                  `).join("")}
            </div>
          </ha-card>
        `:"",N=this._buildHourlySection(this._hourlyForecast,o,u,l,t,a),Z=a?"":this._buildDailySection(this._dailyForecast,d,o,u,l,t),O=xo(this._hass),S=this._buildSunCard(O,t,a),F=this._buildMoonCard(this._hass,t,a),I=a?`
        <div class="weather-stack compact">
          ${Y}
          ${E}
          ${N}
          <div class="astro-pair">
            ${S}
            ${F}
          </div>
        </div>
      `:`
        <div class="weather-full-root">
          ${Y}
          <div class="weather-columns">
            <div class="weather-col">
              ${E}
              ${V}
              ${H}
              ${S}
              ${F}
            </div>
            <div class="weather-col">
              ${N}
              ${Z}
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
      ${I}
    `;let X=this.shadowRoot.getElementById("hourly-scroll");X&&(_>0&&window.requestAnimationFrame(()=>{X.scrollLeft=_}),this._bindHorizontalOverflowFade(X));let me=this.shadowRoot.querySelectorAll("[data-hour-idx]"),G=this.shadowRoot.querySelectorAll("[data-hour-dot-idx]"),ce=this.shadowRoot.getElementById("hourly-meta");me.forEach(se=>{se.addEventListener("click",()=>{let oe=Number(se.getAttribute("data-hour-idx"));Number.isNaN(oe)||oe===this._selectedHourIndex||(xr("selection"),this._selectedHourIndex=oe,me.forEach(le=>{le.classList.toggle("selected",Number(le.getAttribute("data-hour-idx"))===oe)}),G.forEach(le=>{let q=Number(le.getAttribute("data-hour-dot-idx"))===oe;le.setAttribute("r",q?"4.4":"2.4"),le.setAttribute("fill",q?"#42a5f5":"var(--ha-card-background, var(--card-background-color))")}),ce&&(ce.textContent=se.getAttribute("data-hour-meta")||""))})});let ye=this.shadowRoot.querySelectorAll("[data-day-item]");this.shadowRoot.querySelectorAll("[data-day-idx]").forEach(se=>{se.addEventListener("click",()=>{let oe=Number(se.getAttribute("data-day-idx"));Number.isNaN(oe)||(xr("selection"),this._expandedDayIndex=this._expandedDayIndex===oe?null:oe,ye.forEach(le=>{let q=Number(le.getAttribute("data-day-item"))===this._expandedDayIndex;le.classList.toggle("expanded",q),le.querySelector("[data-day-idx]")?.setAttribute("aria-expanded",q?"true":"false")}))})}),this.shadowRoot.querySelectorAll("[data-more-info]").forEach(se=>{let oe=se.getAttribute("data-more-info");oe&&(se.addEventListener("click",()=>this._openMoreInfo(oe)),se.addEventListener("keydown",le=>{(le.key==="Enter"||le.key===" ")&&(le.preventDefault(),this._openMoreInfo(oe))}))})}};customElements.get("mj-weather-card")||customElements.define("mj-weather-card",$r);window.customCards=window.customCards||[];window.customCards.some(i=>i.type==="mj-weather-card")||window.customCards.push({type:"mj-weather-card",name:"MJ Weather",description:"Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases."});var Co={dashboard_path:null,title:null,language:null,navigation:{use_navbar_card:!0,use_bubble_popups:!0,show_media_player:!0,desktop_position:"left",desktop_min_width:1024,mobile_mode:"docked",mobile_show_labels:!0},home:{weather_entity:null,house_mode_entity:null,all_lights_entity:null,quick_scenes:[],quick_launcher:[],preheat_temp_threshold:5,preheat_morning_start:"05:30",preheat_morning_end:"09:30",preheat_calendar_window_minutes:90,ev_low_battery_threshold:35,air_quality_pm25_threshold:25,air_quality_co2_threshold:1e3,high_humidity_threshold:72,show_attention_section:!0},lighting:{priority_labels:[]},weather:{outdoor_entities:[],outdoor_area_ids:[]},energy:{price_entity:null,price_level_entity:null,remaining_lowest_entity:null,today_lowest_entity:null,today_highest_entity:null,tomorrow_lowest_entity:null,tomorrow_highest_entity:null,threshold_entities:[],related_entities:[],chart_card:null},vehicles:{label:"vehicle",items:[]},rooms:{floor_order:[],show_device_shortcut:!0},system:{low_battery_threshold:20,show_repairs:!0,show_updates:!0,show_unavailable:!0},exclusions:{floors:[],areas:[],devices:[],entities:[],labels:[]}};function Ln(i,e){let t={...i};if(!e||typeof e!="object"||Array.isArray(e))return t;for(let[r,n]of Object.entries(e)){if(n===void 0)continue;let a=t[r],s=a!==null&&typeof a=="object"&&!Array.isArray(a)&&n!==null&&typeof n=="object"&&!Array.isArray(n);t[r]=s?Ln(a,n):n}return t}function Re(i){let e=i&&typeof i.options=="object"&&i.options!==null?i.options:i||{},t=Ln(Co,e),r="";if(!t.dashboard_path&&typeof window<"u"&&window.location?.pathname){let a=window.location.pathname.split("/").filter(Boolean)[0]||"";a&&!["config","profile","developer-tools","auth"].includes(a)&&(r=a)}let n=String(t.dashboard_path||r||"lovelace").replace(/^\/+|\/+$/g,"");return t.dashboard_path=n||"lovelace",t}var Pn="mj_home_scroll:";var Tr=new Map,In=!1,Nn=window.location.pathname,hi=null,Er=null;function Rn(i){return/\/(room_|vehicle_|system_)/.test(String(i||""))}function To(i,e,t){return t?!0:!i||i===e?!1:!!(Rn(i)&&!Rn(e)||/\/(climate|security|calendar|system)$/.test(i)&&/\/more$/.test(e))}function On(){let i=[],e=document.querySelector("home-assistant");if(!e)return i;let t=[{node:e,depth:0}],r=new Set;for(;t.length>0;){let{node:n,depth:a}=t.shift();if(!n||r.has(n)||a>7)continue;r.add(n);let s=n.shadowRoot;if(s){let c=s.querySelector("#view, hui-view-container");c&&i.push(c);let d=s.querySelectorAll("home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root, hui-view-container");for(let o of d)t.push({node:o,depth:a+1})}if(n.children)for(let c of n.children){let d=c.tagName;(d==="HA-PANEL-LOVELACE"||d==="PARTIAL-PANEL-RESOLVER"||d==="HUI-ROOT"||d==="HUI-VIEW-CONTAINER")&&t.push({node:c,depth:a+1})}}return i}function Ao(){let i=Math.max(window.scrollY||0,document.documentElement?.scrollTop||0,document.body?.scrollTop||0);for(let e of On())typeof e.scrollTop=="number"&&e.scrollTop>i&&(i=e.scrollTop);return Math.round(i)}function Mo(i){let e=!1,t=On();for(let a of t){let s=(a.scrollHeight||0)-(a.clientHeight||0);if(s>20){let c=Math.min(i,s);a.scrollTop=c,s>=i-8&&Math.abs(a.scrollTop-c)<=6&&(e=!0)}}let n=((document.scrollingElement||document.documentElement)?.scrollHeight||0)-window.innerHeight;if(n>20){let a=Math.min(i,n);window.scrollTo({top:a,behavior:"instant"}),n>=i-8&&Math.abs((window.scrollY||0)-a)<=6&&(e=!0)}return e}function Cr(i=window.location.pathname){if(!i)return;let e=Ao();Tr.set(i,e);try{window.sessionStorage?.setItem(`${Pn}${i}`,String(e))}catch{}}function Lo(i){if(Tr.has(i))return Tr.get(i);try{let e=window.sessionStorage?.getItem(`${Pn}${i}`);if(e!=null){let t=Number(e);if(!Number.isNaN(t)&&t>0)return t}}catch{}return 0}function Io(i){hi&&(hi(),hi=null);let e=Lo(i);if(!e||e<10)return;let t=!1,r=Date.now(),n=null,a=null,s=()=>{t=!0,n!==null&&(window.cancelAnimationFrame(n),n=null),a!==null&&(window.clearTimeout(a),a=null),window.removeEventListener("touchstart",s,{capture:!0}),window.removeEventListener("wheel",s,{capture:!0})};window.addEventListener("touchstart",s,{passive:!0,capture:!0}),window.addEventListener("wheel",s,{passive:!0,capture:!0}),hi=s;let c=()=>{if(t||window.location.pathname!==i){s();return}let d=Mo(e),o=Date.now()-r;if(d&&o>180){s();return}if(o>=1e3){s();return}a=window.setTimeout(()=>{n=window.requestAnimationFrame(c)},45)};n=window.requestAnimationFrame(c)}function Dn(){if(In)return;In=!0,window.__mjHomeSaveScroll=()=>Cr(window.location.pathname);let i=()=>{Er===null&&(Er=window.setTimeout(()=>{Er=null,Cr(window.location.pathname)},100))};window.addEventListener("scroll",i,{passive:!0,capture:!0}),window.addEventListener("pointerdown",()=>{Cr(window.location.pathname)},{passive:!0,capture:!0});let e=t=>{let r=window.location.pathname,n=Nn;r!==n&&(Nn=r,To(n,r,t)&&Io(r))};window.addEventListener("popstate",()=>e(!0)),window.addEventListener("location-changed",()=>e(!1))}var pi={en:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalist, registry-driven dynamic dashboard with responsive navigation and popups.","views.home":"Home","views.rooms":"Rooms","views.energy":"Energy","views.vehicles":"Vehicles","views.more":"More","views.climate":"Climate","views.lights":"Lights","views.media":"Media","views.security":"Security","views.sensors":"Sensors","views.calendar":"Calendar","views.weather":"Weather","views.automations":"Automations","views.system":"System","views.devices":"Devices","views.batteries":"Batteries","views.updates":"Updates","views.unavailable":"Unavailable","views.repairs":"Repairs","sections.electricity_prices":"Electricity prices","sections.active_now":"Active now","sections.active_lights":"Active lights","sections.playing_now":"Playing now","sections.home_overview":"Overview","sections.attention":"Attention","sections.floors":"Floors","sections.quick_scenes":"Quick scenes","sections.quick_launcher":"Quick actions","sections.house_mode":"House mode","sections.blinds":"Blinds","sections.cameras":"Cameras","sections.preheat_vehicles":"Preheat vehicle","home.indoor_climate":"Indoor climate","home.security_overview":"Security & cameras","home.calendar_overview":"Calendar","home.media_overview":"Media","lights.manage_active":"All lights","lights.unassigned":"Other lights","lights.scenes":"Scenes","lights.all_off":"All lights are off","lights.no_lights":"No lights found","energy.current_price":"Current price","energy.lowest_remaining_today":"Lowest remaining today","energy.lowest_remaining_short":"Lowest left","energy.lowest_today":"Lowest today","energy.highest_today":"Highest today","energy.lowest_tomorrow":"Lowest tomorrow","energy.highest_tomorrow":"Highest tomorrow","energy.daily_highlights":"Daily highlights","energy.price_thresholds":"Price thresholds","energy.managed_devices":"Related devices","energy.power_and_energy":"Power & energy","energy.open_full_view":"Full view","energy.high_price_alert":"High electricity price","energy.cheap_now_title":"Cheap electricity now","energy.cheap_now_subtitle":"Good time for appliances or charging","rooms.other_areas":"Other areas","rooms.no_areas":"No areas configured in Home Assistant","rooms.lights":"Lights","rooms.climate_and_comfort":"Climate & comfort","rooms.media":"Media","rooms.cameras_and_sensors":"Cameras & environment","rooms.environment":"Environment","rooms.switches_and_controls":"Controls","rooms.devices":"Devices","rooms.open_devices":"View all devices","rooms.devices_in_area":"Devices in {area}","rooms.no_entities":"No visible entities in this area","rooms.no_devices":"No devices assigned to this area","rooms.turn_off_area_lights":"All off","vehicles.fleet_map":"Fleet map","vehicles.battery_and_range":"Battery & range","vehicles.charging_control":"Charging control","vehicles.climate_and_comfort":"Climate & comfort","vehicles.security_and_access":"Security & access","vehicles.remote_and_tracking":"Remote & tracking","vehicles.remote_controls":"Remote controls","vehicles.location_and_tracking":"Location & tracking","vehicles.no_vehicles":"No vehicles configured or labeled","vehicles.charging_now":"Charging","climate.thermostats":"Thermostats","climate.blinds_and_covers":"Blinds & covers","climate.air_quality_and_fans":"Air quality & fans","climate.no_devices":"No climate devices found","media.by_area":"Media players","media.music_center":"Music","media.other_players":"TV & other players","media.unassigned":"Other media players","media.no_players":"No media players found","security.cameras":"Cameras","security.overview":"Security overview","security.locks":"Locks","security.doors_and_windows":"Doors & windows","security.doors_and_safety":"Doors, locks & safety","security.safety_and_motion":"Safety & motion","security.indoor_activity":"Indoor activity","security.all_secured":"All doors, locks & safety sensors are clear","security.all_quiet":"No active motion or presence right now","security.no_devices":"No security devices found","calendar.schedule":"Schedule","calendar.todo_lists":"To-do lists","calendar.no_calendars":"No calendars or to-do lists found","system.overview":"System overview","system.health":"System health","system.attention_needed":"Needs attention","system.all_healthy":"All systems healthy","system.quick_access":"Maintenance & tools","system.devices_count":"{count} devices","system.low_batteries_count":"{count} low","system.updates_count":"{count} pending","system.unavailable_count":"{count} unavailable","system.short_batteries":"{count} low batteries","system.short_updates":"{count} updates","system.short_unavailable":"{count} unavailable","system.repairs_count":"{count} issues","system.all_good":"All clear","system.no_low_batteries":"All batteries are healthy","system.no_updates":"Everything is up to date","system.no_unavailable":"All entities are available","system.no_repairs":"No active repair issues","system.unassigned_devices":"Unassigned devices","system.open_settings":"Settings","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"Healthy","system.backup_attention":"Check backup","actions.turn_off_all":"All off","actions.pause_all":"Pause","actions.open_all":"Open all","actions.close_all":"Close all","actions.open_devices":"Devices","badges.lights_on":"Lights on","badges.media_playing":"Playing","badges.system_attention":"System","more.lights_summary":"{count} lights","more.climate_summary":"{count} climate controls","more.security_summary":"{count} cameras & sensors","more.sensors_summary":"{count} sensors","more.calendar_summary":"Schedule & to-do","more.weather_summary":"Forecast, sun & moon","more.automations_summary":"{count} automations","more.sections_title":"Explore"},da:{"strategy.name":"MJ Home dashboard","strategy.description":"Minimalistisk, registerdrevet dynamisk dashboard med responsiv navigation og popups.","views.home":"Hjem","views.rooms":"Rum","views.energy":"Energi","views.vehicles":"Biler","views.more":"Mere","views.climate":"Klima","views.lights":"Lys","views.media":"Medier","views.security":"Sikkerhed","views.sensors":"Sensorer","views.calendar":"Kalender","views.weather":"Vejr","views.automations":"Automatiseringer","views.system":"System","views.devices":"Enheder","views.batteries":"Batterier","views.updates":"Opdateringer","views.unavailable":"Utilg\xE6ngelige","views.repairs":"Reparationer","sections.electricity_prices":"Elpriser","sections.active_now":"Aktivt lige nu","sections.active_lights":"T\xE6ndte lys","sections.playing_now":"Spiller nu","sections.home_overview":"Overblik","sections.attention":"Opm\xE6rksomhed","sections.floors":"Etager","sections.quick_scenes":"Hurtige scener","sections.quick_launcher":"Hurtighandlinger","sections.house_mode":"Hustilstand","sections.blinds":"Gardiner","sections.cameras":"Kameraer","sections.preheat_vehicles":"Forvarm bil","home.indoor_climate":"Indeklima","home.security_overview":"Sikkerhed & kameraer","home.calendar_overview":"Kalender","home.media_overview":"Medier","lights.manage_active":"Alle lys","lights.unassigned":"\xD8vrige lys","lights.scenes":"Scener","lights.all_off":"Alt lys er slukket","lights.no_lights":"Ingen lys fundet","energy.current_price":"Aktuel pris","energy.lowest_remaining_today":"Laveste tilbage i dag","energy.lowest_remaining_short":"Billigst","energy.lowest_today":"Laveste i dag","energy.highest_today":"H\xF8jeste i dag","energy.lowest_tomorrow":"Laveste i morgen","energy.highest_tomorrow":"H\xF8jeste i morgen","energy.daily_highlights":"Dagens h\xF8jdepunkter","energy.price_thresholds":"Prisgr\xE6nser","energy.managed_devices":"Tilknyttede enheder","energy.power_and_energy":"Str\xF8m & energi","energy.open_full_view":"Fuld oversigt","energy.high_price_alert":"H\xF8j elpris","energy.cheap_now_title":"Billig str\xF8m lige nu","energy.cheap_now_subtitle":"Godt tidspunkt til vask eller opladning","rooms.other_areas":"\xD8vrige omr\xE5der","rooms.no_areas":"Ingen omr\xE5der konfigureret i Home Assistant","rooms.lights":"Lys","rooms.climate_and_comfort":"Klima & komfort","rooms.media":"Medier","rooms.cameras_and_sensors":"Kameraer & milj\xF8","rooms.environment":"Milj\xF8","rooms.switches_and_controls":"Styring","rooms.devices":"Enheder","rooms.open_devices":"Vis alle enheder","rooms.devices_in_area":"Enheder i {area}","rooms.no_entities":"Ingen synlige entiteter i dette omr\xE5de","rooms.no_devices":"Ingen enheder tilknyttet dette omr\xE5de","rooms.turn_off_area_lights":"Sluk alt","vehicles.fleet_map":"Kort over biler","vehicles.battery_and_range":"Batteri & r\xE6kkevidde","vehicles.charging_control":"Opladning","vehicles.climate_and_comfort":"Klima & komfort","vehicles.security_and_access":"Sikkerhed & adgang","vehicles.remote_and_tracking":"Fjernstyring & sporing","vehicles.remote_controls":"Fjernstyring","vehicles.location_and_tracking":"Placering & sporing","vehicles.no_vehicles":"Ingen biler konfigureret eller m\xE6rket","vehicles.charging_now":"Lader","climate.thermostats":"Termostater","climate.blinds_and_covers":"Gardiner & afsk\xE6rmning","climate.air_quality_and_fans":"Luftkvalitet & bl\xE6sere","climate.no_devices":"Ingen klimaenheder fundet","media.by_area":"Medieafspillere","media.music_center":"Musik","media.other_players":"TV & \xF8vrige afspillere","media.unassigned":"\xD8vrige medieafspillere","media.no_players":"Ingen medieafspillere fundet","security.cameras":"Kameraer","security.overview":"Sikkerhedsoverblik","security.locks":"L\xE5se","security.doors_and_windows":"D\xF8re & vinduer","security.doors_and_safety":"D\xF8re, l\xE5se & sikkerhed","security.safety_and_motion":"Sikkerhed & bev\xE6gelse","security.indoor_activity":"Indend\xF8rs aktivitet","security.all_secured":"Alle d\xF8re, l\xE5se og sikkerhedssensorer er sikrede","security.all_quiet":"Ingen aktiv bev\xE6gelse eller tilstedev\xE6relse lige nu","security.no_devices":"Ingen sikkerhedsenheder fundet","calendar.schedule":"Kalender","calendar.todo_lists":"Opgavelister","calendar.no_calendars":"Ingen kalendere eller opgavelister fundet","system.overview":"Systemoversigt","system.health":"Systemstatus","system.attention_needed":"Kr\xE6ver opm\xE6rksomhed","system.all_healthy":"Alt k\xF8rer som det skal","system.quick_access":"Vedligeholdelse & v\xE6rkt\xF8jer","system.devices_count":"{count} enheder","system.low_batteries_count":"{count} lave","system.updates_count":"{count} tilg\xE6ngelige","system.unavailable_count":"{count} utilg\xE6ngelige","system.short_batteries":"{count} lave batterier","system.short_updates":"{count} opdateringer","system.short_unavailable":"{count} utilg\xE6ngelige","system.repairs_count":"{count} problemer","system.all_good":"Alt i orden","system.no_low_batteries":"Alle batterier har det godt","system.no_updates":"Alt er opdateret","system.no_unavailable":"Alle entiteter er tilg\xE6ngelige","system.no_repairs":"Ingen aktive reparationsproblemer","system.unassigned_devices":"Enheder uden omr\xE5de","system.open_settings":"Indstillinger","system.ha_admin":"Home Assistant","system.backup_title":"Backup","system.backup_ok":"I orden","system.backup_attention":"Tjek backup","actions.turn_off_all":"Sluk alt","actions.pause_all":"Pause","actions.open_all":"\xC5bn alle","actions.close_all":"Luk alle","actions.open_devices":"Enheder","badges.lights_on":"T\xE6ndte lys","badges.media_playing":"Afspiller","badges.system_attention":"System","more.lights_summary":"{count} lys","more.climate_summary":"{count} klimaenheder","more.security_summary":"{count} kameraer & sensorer","more.sensors_summary":"{count} sensorer","more.calendar_summary":"Kalender & opgaver","more.weather_summary":"Prognose, sol & m\xE5ne","more.automations_summary":"{count} automatiseringer","more.sections_title":"Udforsk"}};function fe(i,e){let t=i?.language||i?.display_language||e?.locale?.language||e?.language||"en";return String(t).split("-")[0].toLowerCase()}function x(i,e="en",t={}){let n=(pi[e]||pi.en||{})[i]??pi.en?.[i]??pi.da?.[i]??i;for(let[a,s]of Object.entries(t))n=n.replace(new RegExp(`\\{${a}\\}`,"g"),String(s));return n}var No=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","problem"]),Ro=new Set(["motion","occupancy","presence","moisture","smoke","gas","carbon_monoxide","tamper","vibration","sound"]),Po=new Set(["door","window","garage_door","opening"]);function Ve(i){return Array.isArray(i)?new Set(i.map(e=>String(e))):new Set}function Xe(i){return String(i||"").split(".")[0]}function xe(i,e){return i?.entities?.[e]||null}function Oo(i,e){return e&&i?.devices?.[e]||null}function mi(i,e){let t=[],r=new Set,n=e||null,a=0;for(;n&&!r.has(n)&&a<6;){r.add(n);let s=Oo(i,n);if(!s)break;t.push(s),n=s.parent_device_id||null,a+=1}return t}function gi(i,e){for(let t of mi(i,e))if(t.area_id)return t.area_id;return null}function Ar(i,e){return mi(i,e).some(t=>t.disabled_by!=null)}function Mr(i,e,t){return!t||t.size===0||!e?!1:t.has(e)?!0:mi(i,e).some(r=>t.has(r.id))}function Lr(i,e){let t=[];for(let r of mi(i,e))Array.isArray(r.labels)&&t.push(...r.labels);return t}function Ge(i,e){let t=xe(i,e);return t?.area_id?t.area_id:gi(i,t?.device_id)}function jn(i,e,t=!1){let r=new Set,n=xe(i,e);if(Array.isArray(n?.labels)&&n.labels.forEach(a=>r.add(a)),t){for(let c of Lr(i,n?.device_id))r.add(c);let a=Ge(i,e),s=a?i?.areas?.[a]:null;Array.isArray(s?.labels)&&s.labels.forEach(c=>r.add(c))}return r}function Ue(i,e){return i?.states?.[e]?.attributes?.friendly_name||e}function ut(i){return i?.name_by_user||i?.name||i?.id||"Device"}var Do=new Set(["temperature","humidity","illuminance","power","energy","carbon_dioxide","pm25","aqi"]),jo=new Set(["motion","occupancy","presence","door","window","garage_door","opening","moisture","smoke","carbon_monoxide","gas","tamper"]);function Bn(i,e){if(Xe(e)!=="sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return Do.has(t)}function Hn(i,e){if(Xe(e)!=="binary_sensor")return!1;let t=i?.states?.[e]?.attributes?.device_class;return jo.has(t)}function qt(i,e,t,r={}){let{allowDiagnostic:n=!1,allowConfig:a=!1,excludedVehicleEntitySet:s=null,ignoreAreaExclusions:c=!1}=r;if(!e||!i?.states?.[e])return!0;let d=xe(i,e);if(d?.hidden===!0||d?.hidden_by!=null||d?.disabled_by!=null||Ar(i,d?.device_id))return!0;let o=d?.entity_category;if(o==="diagnostic"&&!n||o==="config"&&!a||s&&s.has(e))return!0;let l=t?.exclusions||{};if(Ve(l.entities).has(e))return!0;let h=Ve(l.devices);if(Mr(i,d?.device_id,h))return!0;if(!c){let g=Ge(i,e),m=Ve(l.areas);if(g&&m.has(g))return!0;let f=g?i?.areas?.[g]?.floor_id:null,b=Ve(l.floors);if(f&&b.has(f))return!0}let p=Ve(l.labels);if(p.size>0){let g=jn(i,e,!0);for(let m of p)if(g.has(m))return!0}return!1}function Vt(i){if(i?.icon)return i.icon;let e=i?.level;if(e==null)return"mdi:home-floor-a";let t=Number(e);return Number.isNaN(t)?"mdi:home-floor-a":t===-1?"mdi:home-floor-negative-1":t<-1?"mdi:home-floor-b":t>=0&&t<=3?`mdi:home-floor-${t}`:"mdi:home-floor-a"}function Bo(i,e){let t=Ve(e?.exclusions?.floors),r=Array.isArray(e?.rooms?.floor_order)?e.rooms.floor_order:[],n=Object.values(i?.floors||{}).filter(a=>a&&!t.has(a.floor_id));return r.length===0?n:[...n].sort((a,s)=>{let c=r.indexOf(a.floor_id),d=r.indexOf(s.floor_id);return c===-1&&d===-1?0:c===-1?1:d===-1?-1:c-d})}function Ir(i,e){let t=Ve(e?.exclusions?.areas),r=Ve(e?.exclusions?.floors),n=Ve(e?.exclusions?.labels);return Object.values(i?.areas||{}).filter(a=>!(!a||t.has(a.area_id)||a.floor_id&&r.has(a.floor_id)||n.size>0&&Array.isArray(a.labels)&&a.labels.some(s=>n.has(s))))}function kt(i,e,t){let{floorGroups:r,unassignedAreas:n}=Nr(i,t),a=new Set;for(let l of r)for(let u of l.areas)a.add(u.area_id);for(let l of n)a.add(l.area_id);let s=new Map,c=[];for(let l of e){let u=Ge(i,l);u&&a.has(u)?(s.has(u)||s.set(u,[]),s.get(u).push(l)):c.push(l)}let d=r.map(l=>({floor:l.floor,areaGroups:l.areas.map(u=>({area:u,entities:s.get(u.area_id)||[]})).filter(u=>u.entities.length>0)})).filter(l=>l.areaGroups.length>0),o=n.map(l=>({area:l,entities:s.get(l.area_id)||[]})).filter(l=>l.entities.length>0);return{floorSections:d,unassignedAreaGroups:o,unassignedEntities:c}}function Nr(i,e){let t=Bo(i,e),r=Ir(i,e),n=new Set(t.map(c=>c.floor_id)),a=t.map(c=>({floor:c,areas:r.filter(d=>d.floor_id===c.floor_id)})).filter(c=>c.areas.length>0),s=r.filter(c=>!c.floor_id||!n.has(c.floor_id));return{floorGroups:a,unassignedAreas:s}}function re(i,e,t,r={}){return Object.keys(i?.states||{}).filter(n=>Xe(n)===e&&!qt(i,n,t,r)).sort((n,a)=>Ue(i,n).localeCompare(Ue(i,a)))}function Fn(i,e,t,r={}){return Object.keys(i?.states||{}).filter(n=>Ge(i,n)===e&&!qt(i,n,t,r)).sort((n,a)=>Ue(i,n).localeCompare(Ue(i,a)))}function zn(i,e){if(!e?.parent_device_id)return!1;let t=gi(i,e.parent_device_id);return!e.area_id||e.area_id===t}function qn(i,e,t){let r=Ve(t?.exclusions?.devices),n=Ve(t?.exclusions?.labels);return Object.values(i?.devices||{}).filter(a=>!a||Ar(i,a.id)||zn(i,a)||Mr(i,a.id,r)||n.size>0&&Lr(i,a.id).some(d=>n.has(d))?!1:gi(i,a.id)===e).sort((a,s)=>ut(a).localeCompare(ut(s)))}function fi(i,e){let t=Ve(e?.exclusions?.devices),r=Ve(e?.exclusions?.labels);return Object.values(i?.devices||{}).filter(n=>!(!n||Ar(i,n.id)||zn(i,n)||Mr(i,n.id,t)||r.size>0&&Lr(i,n.id).some(s=>r.has(s)))).sort((n,a)=>ut(n).localeCompare(ut(a)))}function Rr(i,e,t=[]){let r=Array.isArray(t)?t:[],n=r.length,a=s=>{let c=jn(i,s,!1);for(let d=0;d<r.length;d+=1)if(c.has(r[d]))return d;return n};return[...e].sort((s,c)=>{let d=a(s)-a(c);return d!==0?d:Ue(i,s).localeCompare(Ue(i,c))})}function tt(i,e){let t=e?.home?.weather_entity;return t&&i?.states?.[t]?t:re(i,"weather",e)[0]||null}function Vn(i,e){return re(i,"person",e)}function It(i,e,t=null){let r=e?.home?.all_lights_entity||null,n=re(i,"light",e,{excludedVehicleEntitySet:t}).filter(a=>a!==r);return Rr(i,n,e?.lighting?.priority_labels)}function bi(i,e,t=null){return re(i,"media_player",e,{excludedVehicleEntitySet:t})}function yi(i,e,t=null){return re(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(r=>{let n=i?.states?.[r]?.attributes?.device_class;return No.has(n)})}function Wn(i,e,t=null){return re(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(r=>{let n=i?.states?.[r]?.attributes?.device_class;return Po.has(n)})}function _i(i,e,t=null){return re(i,"binary_sensor",e,{excludedVehicleEntitySet:t}).filter(r=>{let n=i?.states?.[r]?.attributes?.device_class;return Ro.has(n)})}function vi(i,e){let t=Number(e?.system?.low_battery_threshold??20),r=Object.keys(i?.states||{}),n=[],a=[],s=[],c=[],d=[];for(let l of r){if(qt(i,l,e,{allowDiagnostic:!0}))continue;let u=Xe(l),h=i.states[l],p=h?.state,g=h?.attributes?.device_class;if(p==="unavailable"&&d.push(l),u==="sensor"&&g==="battery"){n.push(l);let m=Number(p);!Number.isNaN(m)&&m<=t&&a.push(l)}u==="binary_sensor"&&g==="battery"&&(n.push(l),p==="on"&&a.push(l)),u==="update"&&(s.push(l),p==="on"&&c.push(l))}let o=l=>l.sort((u,h)=>Ue(i,u).localeCompare(Ue(i,h)));return{batteryEntities:o(n),lowBatteryEntities:o(a),allUpdateEntities:o(s),pendingUpdateEntities:o(c),unavailableEntities:o(d)}}var Ho=new Set(["power","energy","apparent_power","reactive_power","current","voltage"]);function Pr(i,e,t=null){return re(i,"sensor",e,{excludedVehicleEntitySet:t}).filter(r=>{let n=i?.states?.[r]?.attributes?.device_class;return Ho.has(n)})}function Oe(i,e,t=null){let r=e?.energy?.price_entity;return r&&i?.states?.[r]?!0:Pr(i,e,t).length>0}function Un(i){return String(i||"vehicle").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"vehicle"}function Fo(i,e){if(!e)return null;if(e.device_id&&i?.devices?.[e.device_id])return i.devices[e.device_id];if(e.device_name){let t=String(e.device_name).trim().toLowerCase();for(let r of Object.values(i?.devices||{})){let n=ut(r).trim().toLowerCase(),a=String(r?.name||"").trim().toLowerCase();if(n===t||a===t)return r}}return null}function zo(i,e,t={}){let r={battery:t.battery||null,range:t.range||null,location:t.location||null,plug:t.plug||null,charging:t.charging||null,climate:t.climate||null,primaryLock:t.lock||null,chargePower:null,chargeTimeRemaining:null,chargeState:null,chargeLimitMin:null,chargeLimitMax:null,timeToArrival:null,distanceToArrival:null,batteryTemperature:null,insideTemperature:null,outsideTemperature:null,hvacBinary:null,statusBinary:null,batterySectionEntities:[],chargingSwitches:[],chargingNumbers:[],chargingSensors:[],chargingButtons:[],chargingCoversAndLocks:[],climateControls:[],securityLocks:[],securityCovers:[],securityDoorsAndWindows:[],remoteButtons:[],otherControls:[]};for(let n of e){let a=Xe(n),s=i?.states?.[n],c=String(s?.attributes?.device_class||"").toLowerCase(),d=n.toLowerCase(),o=Ue(i,n).toLowerCase(),l=`${d} ${o}`;if(a==="device_tracker"){(!r.location||d.includes("location")&&!r.location.toLowerCase().includes("location"))&&(r.location=n);continue}if(a==="climate"&&!r.climate){r.climate=n;continue}if(a==="sensor"&&c==="battery"&&!r.battery){r.battery=n;continue}if(a==="sensor"&&!r.range&&(c==="distance"||l.includes("autonomy")||l.includes("range"))&&!l.includes("mileage")&&!l.includes("odometer")){r.range=n;continue}if(a==="binary_sensor"&&!r.plug&&(c==="plug"||l.includes("plug")||l.includes("charge_cable"))){r.plug=n;continue}if(!r.charging&&(a==="binary_sensor"&&(c==="battery_charging"||l.includes("charging"))||a==="sensor"&&d.endsWith("_charging"))){r.charging=n;continue}if(a==="sensor"&&l.includes("battery_temp")&&!r.batteryTemperature){r.batteryTemperature=n;continue}if(a==="sensor"&&l.includes("inside_temp")&&!r.insideTemperature){r.insideTemperature=n;continue}if(a==="sensor"&&l.includes("outside_temp")&&!r.outsideTemperature){r.outsideTemperature=n;continue}if(a==="binary_sensor"&&l.includes("hvac")&&!r.hvacBinary){r.hvacBinary=n;continue}if(a==="binary_sensor"&&(d.endsWith("_status")||d.endsWith("_online"))&&!r.statusBinary){r.statusBinary=n;continue}if(a==="sensor"&&(l.includes("charging_power")||l.includes("charger_power"))&&!r.chargePower){r.chargePower=n;continue}if(a==="sensor"&&(l.includes("remaining_time")||l.includes("time_to_full"))&&!r.chargeTimeRemaining){r.chargeTimeRemaining=n;continue}if(a==="sensor"&&l.includes("charge_state")&&!r.chargeState){r.chargeState=n;continue}if(a==="sensor"&&(l.includes("time_to_arrival")||l.includes("arrival_time"))&&!r.timeToArrival){r.timeToArrival=n;continue}if(a==="sensor"&&(l.includes("distance_to_arrival")||l.includes("arrival_distance"))&&!r.distanceToArrival){r.distanceToArrival=n;continue}if(a==="lock"){l.includes("charge")||l.includes("cable")?r.chargingCoversAndLocks.push(n):(r.primaryLock||(r.primaryLock=n),r.securityLocks.push(n));continue}if(a==="cover"){l.includes("charge_port")?r.chargingCoversAndLocks.push(n):r.securityCovers.push(n);continue}if(a==="binary_sensor"){l.includes("door")||l.includes("window")||c==="door"||c==="window"?r.securityDoorsAndWindows.push(n):(l.includes("user_present")||l.includes("presence"))&&r.securityLocks.push(n);continue}if(a==="number"){l.includes("charge")||l.includes("soc")?(r.chargingNumbers.push(n),!r.chargeLimitMin&&(l.includes("minimum_charge")||l.includes("min_charge")||l.includes("minimum charge")||l.includes("charge_min"))?r.chargeLimitMin=n:!r.chargeLimitMax&&(l.includes("target_charge")||l.includes("charge_limit")||l.includes("maximum_charge")||l.includes("max_charge")||l.includes("target charge")||l.includes("charge limit")||l.includes("charge_target"))&&(r.chargeLimitMax=n)):r.otherControls.push(n);continue}if(a==="switch"){l.includes("charge")?r.chargingSwitches.push(n):l.includes("defrost")||l.includes("climate")||l.includes("heater")||l.includes("hvac")?r.climateControls.push(n):l.includes("sentry")||l.includes("valet")?r.securityLocks.push(n):r.otherControls.push(n);continue}if(a==="select"){l.includes("seat")||l.includes("steering")||l.includes("cabin")||l.includes("climate")?r.climateControls.push(n):r.otherControls.push(n);continue}if(a==="button"){l.includes("charge")?r.chargingButtons.push(n):l.includes("air_conditioner")||l.includes("climate")||l.includes("hvac")?r.climateControls.push(n):r.remoteButtons.push(n);continue}a==="sensor"&&(l.includes("mileage")||l.includes("odometer")||l.includes("available_energy")||l.includes("battery")?r.batterySectionEntities.push(n):l.includes("charg")&&r.chargingSensors.push(n))}return r}function be(i,e){let t=e?.vehicles||{},r=t.label||null,n=Array.isArray(t.items)?t.items:[],a=new Map,s=[];for(let u of n){let h=Fo(i,u),p=h?.id||u.device_id||null,g=u.name||(h?ut(h):u.device_name)||"Vehicle",m={slug:u.slug||Un(g),name:g,icon:u.icon||"mdi:car-electric",deviceId:p,deviceEntry:h,entityOverrides:u.entities||{}};p&&a.set(p,m),s.push(m)}if(r){for(let u of Object.values(i?.devices||{}))if(!(!u||u.disabled_by!=null)&&Array.isArray(u.labels)&&u.labels.includes(r)&&!a.has(u.id)){let h=ut(u),p={slug:Un(h),name:h,icon:"mdi:car-electric",deviceId:u.id,deviceEntry:u,entityOverrides:{}};a.set(u.id,p),s.push(p)}}let c=new Set(s.map(u=>u.deviceId).filter(Boolean)),d=new Set,o=new Map;for(let[u,h]of Object.entries(i?.entities||{})){let p=h?.device_id;if(!p||!c.has(p))continue;d.add(u);let g=u.startsWith("number.")&&/(charge|limit|target|soc)/i.test(u);qt(i,u,e,{allowDiagnostic:!0,allowConfig:g,ignoreAreaExclusions:!0})||(o.has(p)||o.set(p,[]),o.get(p).push(u))}return{vehicles:s.map(u=>{let h=u.deviceId?o.get(u.deviceId)||[]:[];for(let g of Object.values(u.entityOverrides||{}))typeof g=="string"&&g.includes(".")&&d.add(g);let p=[...h].sort((g,m)=>Ue(i,g).localeCompare(Ue(i,m)));return{...u,entityIds:p,slots:zo(i,p,u.entityOverrides)}}),vehicleEntityIdSet:d,vehicleDeviceIdSet:c}}function Gn(i,e){let t=fe(i,e),r=Ir(e,i),{vehicles:n,vehicleEntityIdSet:a}=be(e,i),s=Oe(e,i,a),c=i?.navigation?.use_navbar_card!==!1,d=`/${i.dashboard_path}`,o=[{title:i.title||x("views.home",t),path:"home",icon:"mdi:home",strategy:{type:"custom:mj-home-home",options:i}},{title:x("views.media",t),path:"media",icon:"mdi:speaker-multiple",subview:c,strategy:{type:"custom:mj-home-media",options:i}}];if(s&&o.push({title:x("views.energy",t),path:"energy",icon:"mdi:flash",subview:c,strategy:{type:"custom:mj-home-energy",options:i}}),n.length>0){o.push({title:x("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",subview:c,strategy:{type:"custom:mj-home-vehicles",options:i}});for(let u of n)o.push({title:u.name,path:`vehicle_${u.slug}`,icon:u.icon,subview:!0,back_path:`${d}/vehicles`,strategy:{type:"custom:mj-home-vehicle",options:i,vehicle_slug:u.slug}})}for(let u of r)o.push({title:u.name,path:`room_${u.area_id}`,icon:u.icon||"mdi:home-outline",subview:!0,back_path:`${d}/home`,strategy:{type:"custom:mj-home-room",options:i,area_id:u.area_id}});let l=[{path:"more",titleKey:"views.more",icon:"mdi:dots-horizontal-circle-outline",strategyType:"custom:mj-home-more"},{path:"lights",titleKey:"views.lights",icon:"mdi:lightbulb-group-outline",strategyType:"custom:mj-home-lights"},{path:"climate",titleKey:"views.climate",icon:"mdi:thermostat",strategyType:"custom:mj-home-climate"},{path:"security",titleKey:"views.security",icon:"mdi:shield-home-outline",strategyType:"custom:mj-home-security"},{path:"sensors",titleKey:"views.sensors",icon:"mdi:chart-box-outline",strategyType:"custom:mj-home-sensors"},{path:"calendar",titleKey:"views.calendar",icon:"mdi:calendar-month-outline",strategyType:"custom:mj-home-calendar"},{path:"automations",titleKey:"views.automations",icon:"mdi:robot-outline",strategyType:"custom:mj-home-automations"},...tt(e,i)?[{path:"weather",titleKey:"views.weather",icon:"mdi:weather-partly-cloudy",strategyType:"custom:mj-home-weather"}]:[],{path:"system",titleKey:"views.system",icon:"mdi:cog-outline",strategyType:"custom:mj-home-system"}];for(let u of l){let h={title:x(u.titleKey,t),path:u.path,icon:u.icon,subview:c,strategy:{type:u.strategyType,options:i}};c&&u.path!=="more"&&(h.back_path=`${d}/more`),o.push(h)}for(let u of["devices","batteries","updates","unavailable"])o.push({title:x(`views.${u}`,t),path:`system_${u}`,subview:!0,back_path:u==="devices"?`${d}/more`:`${d}/system`,strategy:{type:"custom:mj-home-system-detail",options:i,detail_mode:u}});return{title:i.title||x("views.home",t),views:o}}var qo=new Set(["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"]),Vo=1,Wo=2,Uo=4,Go=1,Ko=4,Yo=16384,Qo=1,Xo=1;function _t(i,e){return i?.states?.[e]||null}function Kn(i,e){let t=_t(i,e)?.attributes;return t?Array.isArray(t.supported_color_modes)?t.supported_color_modes.some(r=>qo.has(r)):t.brightness!==void 0:!1}function Yn(i,e){return(Number(_t(i,e)?.attributes?.supported_features||0)&Uo)!==0}function Qn(i,e){return(Number(_t(i,e)?.attributes?.supported_features||0)&(Vo|Wo))!==0}function Xn(i,e){return(Number(_t(i,e)?.attributes?.supported_features||0)&Ko)!==0}function Jn(i,e){return(Number(_t(i,e)?.attributes?.supported_features||0)&(Go|Yo))!==0}function Zn(i,e){return(Number(_t(i,e)?.attributes?.supported_features||0)&Qo)!==0}function ea(i,e){let t=_t(i,e)?.attributes?.preset_modes;return Array.isArray(t)&&t.length>0}function ta(i,e){return(Number(_t(i,e)?.attributes?.supported_features||0)&Xo)!==0}var Jo={temperature:"red",humidity:"light-blue",illuminance:"purple",power:"amber",energy:"amber",current:"amber",voltage:"amber",apparent_power:"amber",reactive_power:"amber",aqi:"teal",pm25:"teal",pm10:"teal",carbon_dioxide:"teal",volatile_organic_compounds:"teal",signal_strength:"indigo",distance:"blue",duration:"blue"};function Or(i,e){let t=Xe(e);if(t==="media_player")return"green";if(t!=="sensor")return;let r=i?.states?.[e],n=r?.attributes?.device_class;if(n){if(n==="battery"){let a=Number(r?.state);return Number.isNaN(a)?"primary":a<=20?"red":a<=45?"amber":"green"}return Jo[n]}}function ee(i,e,t={}){let{useEntityNameOnly:r=!1,compact:n=!1,inlineControl:a=!0,name:s=void 0,icon:c=void 0,color:d=void 0,stateContent:o=void 0,tapAction:l=void 0,holdAction:u=void 0,visibility:h=void 0,gridOptions:p=void 0,featuresPosition:g=void 0,extraFeatures:m=void 0,numericStyle:f="buttons"}=t,b=Xe(e),y=[],v=g,_=p;b==="light"?(Kn(i,e)&&y.push({type:"light-brightness"}),n||(v=v||"bottom",_=_||{columns:6})):b==="media_player"?(Jn(i,e)&&y.push({type:"media-player-playback"}),!n&&Xn(i,e)&&y.push({type:"media-player-volume-slider"}),n||(_=_||{columns:12},v=v||(y.length===1?"inline":"bottom"))):b==="climate"?(Zn(i,e)&&y.push({type:"target-temperature"}),!n&&a&&(v=v||"inline",_=_||{columns:12})):b==="cover"?(Yn(i,e)?y.push({type:"cover-position"}):Qn(i,e)&&y.push({type:"cover-open-close"}),!n&&a&&(v=v||"inline",_=_||{columns:12})):b==="lock"?n||(y.push({type:"lock-commands"}),a&&(v=v||"inline",_=_||{columns:12})):b==="fan"?(ea(i,e)?y.push({type:"fan-preset-modes"}):ta(i,e)&&y.push({type:"fan-speed"}),!n&&a&&(v=v||"inline",_=_||{columns:12})):b==="number"||b==="input_number"?n||(y.push({type:"numeric-input",style:f}),a&&(v=v||"inline",_=_||{columns:12})):b==="select"||b==="input_select"?n||(y.push({type:"select-options"}),a&&(v=v||"inline",_=_||{columns:12})):b==="vacuum"?n||(y.push({type:"vacuum-commands",commands:["start_pause","return_home"]}),a&&(v=v||"inline",_=_||{columns:12})):b==="lawn_mower"?n||(y.push({type:"lawn-mower-commands",commands:["start_pause","dock"]}),a&&(v=v||"inline",_=_||{columns:12})):b==="valve"?n||(y.push({type:"valve-open-close"}),a&&(v=v||"inline",_=_||{columns:12})):b==="water_heater"?n||(y.push({type:"water-heater-operation-modes"}),a&&(v=v||"inline",_=_||{columns:12})):b==="humidifier"&&(n||(y.push({type:"target-humidity"}),a&&(v=v||"inline",_=_||{columns:12}))),Array.isArray(m)&&m.length>0&&y.push(...m);let w={type:"tile",entity:e};b==="media_player"&&(w.show_entity_picture=!0),s!==void 0?w.name=s:r&&(w.name={type:"entity"});let k=d!==void 0?d:Or(i,e);return c!==void 0&&(w.icon=c),k!==void 0&&(w.color=k),o!==void 0?w.state_content=o:b==="automation"&&(w.state_content="last_triggered"),y.length>0&&(w.features=y,v&&(w.features_position=v)),l!==void 0&&(w.tap_action=l),u!==void 0&&(w.hold_action=u),Array.isArray(h)&&h.length>0&&(w.visibility=h),_!==void 0&&(w.grid_options=_),w}function wi(i,e,t={}){let{useEntityNameOnly:r=!1,name:n=void 0,icon:a=void 0,color:s=void 0,tapAction:c=void 0,hoursToShow:d=24,gridOptions:o={columns:6}}=t,l={type:"tile",entity:e,features_position:"bottom",features:[{type:"trend-graph",hours_to_show:d,detail:!0}],grid_options:o};n!==void 0?l.name=n:r&&(l.name={type:"entity"});let u=s!==void 0?s:Or(i,e);return a!==void 0&&(l.icon=a),u!==void 0&&(l.color=u),c!==void 0&&(l.tap_action=c),l}function Dr(i,e={}){return{type:"custom:mj-area-card",area_id:i.area_id,navigation_path:`room_${i.area_id}`,show_light_toggle:!0,show_alerts:!0,excluded_entities:e?.exclusions?.entities||[],grid_options:{columns:6,rows:2}}}function Nt(i){return{type:"picture-entity",entity:i,camera_view:"auto",show_state:!1,show_name:!0,tap_action:{action:"more-info"},grid_options:{columns:12}}}function xi(i,e={}){let t=i?.energy||{},r=t.price_entity;if(!r)return null;let n=t.chart_card;if(n&&n.type){let s={type:n.type,entity:r,...n.options||{}};return e.fullWidth&&(s.grid_options={columns:"full"}),s}let a={type:"sensor",entity:r,graph:"line",detail:2,hours_to_show:24};return e.fullWidth&&(a.grid_options={columns:"full"}),a}function jr(i,e){let r=xe(i,e)?.device_id;if(!r||!i?.entities||!i?.states)return null;for(let[n,a]of Object.entries(i.entities)){if(!n.startsWith("button.")||a?.device_id!==r||a?.hidden===!0||a?.hidden_by!=null||a?.disabled_by!=null||!i.states[n])continue;let s=n.toLowerCase();if(s.includes("my_position")||s.includes("favorite"))return n}return null}function St(i,e,t={}){let n=i?.states?.[e]?.attributes?.assumed_state===!0,a=jr(i,e);if(n||a){let s={type:"custom:mj-cover-card",entity:e,grid_options:t.gridOptions||{columns:12}};return a&&(s.my_position_entity=a),t.name&&(s.name=t.name),s}return ee(i,e,{useEntityNameOnly:t.useEntityNameOnly!==!1,inlineControl:!0,gridOptions:t.gridOptions||{columns:12}})}function Ce(i,e="mdi:check-circle-outline"){return{type:"heading",heading:i,heading_style:"subtitle",icon:e}}function te(i,e=void 0,t={}){let{headingStyle:r="title",navigationPath:n=void 0,tapAction:a=void 0,badges:s=void 0,visibility:c=void 0}=t,d={type:"heading",heading:i,heading_style:r};return e&&(d.icon=e),a?d.tap_action=a:n&&(d.tap_action={action:"navigate",navigation_path:n}),Array.isArray(s)&&s.length>0&&(d.badges=s),Array.isArray(c)&&c.length>0&&(d.visibility=c),d}function vt(i,e={}){return te(i.name,i.icon||"mdi:home-outline",{headingStyle:e.headingStyle||"subtitle",navigationPath:`room_${i.area_id}`,badges:e.badges,visibility:e.visibility})}function Wt(i,e,t={}){let r=i?.navigation||{};if(r.use_navbar_card===!1)return null;let{hasEnergy:n=!1,hasVehicles:a=!1}=t,s=`/${i.dashboard_path}`,c=[{icon:"mdi:home-outline",icon_selected:"mdi:home",label:x("views.home",e),url:`${s}/home`,match_root:!0,match_prefixes:["/room_"]},{icon:"mdi:speaker-multiple",icon_selected:"mdi:speaker-multiple",label:x("views.media",e),url:`${s}/media`}];n&&c.push({icon:"mdi:flash-outline",icon_selected:"mdi:flash",label:x("views.energy",e),url:`${s}/energy`}),a&&c.push({icon:"mdi:car-electric-outline",icon_selected:"mdi:car-electric",label:x("views.vehicles",e),url:`${s}/vehicles`,match_prefixes:["/vehicle_"]}),c.push({icon:"mdi:dots-horizontal-circle-outline",icon_selected:"mdi:dots-horizontal-circle",label:x("views.more",e),url:`${s}/more`,match_prefixes:["/lights","/climate","/security","/sensors","/calendar","/automations","/weather","/system"],badge_kind:"system_attention",badge_color:"var(--warning-color, #ff9800)",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[]});let d=i?.vehicles||{},o=Array.isArray(d.items)?d.items:[],l=o.map(h=>h?.device_id).filter(h=>typeof h=="string"&&h.trim().length>0),u=o.map(h=>h?.device_name).filter(h=>typeof h=="string"&&h.trim().length>0);return{type:"custom:mj-navbar-card",base_path:s,desktop_position:r.desktop_position||"left",desktop_min_width:Number(r.desktop_min_width??1024),desktop_show_labels:!0,mobile_mode:r.mobile_mode||"docked",mobile_show_labels:r.mobile_show_labels!==!1,show_media_player:r.show_media_player!==!1,media_require_area:r.media_require_area===!0,media_popup_hash:r.use_bubble_popups!==!1?"#active-media":"",excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:d.label||"vehicle",vehicle_device_ids:l,vehicle_device_names:u,routes:c}}function ke(i,e,t={},r=3){let n=Wt(i,e,t);return n?{type:"grid",column_span:r,cards:[n]}:null}function $e(i,e){return{condition:"state",entity:i,state:e}}function ia(i,e){return{condition:"state",entity:i,state_not:e}}function Ke(i){return{condition:"or",conditions:i}}function Br(i){return[ia(i,"unavailable"),ia(i,"unknown")]}function Ut(i,e=["on"]){if(!Array.isArray(i)||i.length===0)return[];let t=[];for(let r of i)for(let n of e)t.push($e(r,n));return t.length===1?t:[Ke(t)]}function ra(i,e){let t=fe(i,e),r=i?.energy||{},{vehicles:n,vehicleEntityIdSet:a}=be(e,i),s=n.length>0,c=Oe(e,i,a),d=[],o=xi(i,{fullWidth:!0});o&&d.push({type:"grid",column_span:2,cards:[te(x("sections.electricity_prices",t),"mdi:flash"),o]});let l=[];!!!(r.chart_card&&r.chart_card.type)&&r.price_entity&&e?.states?.[r.price_entity]&&l.push(ee(e,r.price_entity,{compact:!0,name:x("energy.current_price",t),icon:"mdi:flash",color:"primary",gridOptions:{columns:6}})),r.remaining_lowest_entity&&e?.states?.[r.remaining_lowest_entity]&&l.push(ee(e,r.remaining_lowest_entity,{compact:!0,name:x("energy.lowest_remaining_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),r.today_lowest_entity&&e?.states?.[r.today_lowest_entity]&&l.push(ee(e,r.today_lowest_entity,{compact:!0,name:x("energy.lowest_today",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6}})),r.today_highest_entity&&e?.states?.[r.today_highest_entity]&&l.push(ee(e,r.today_highest_entity,{compact:!0,name:x("energy.highest_today",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6}})),r.tomorrow_lowest_entity&&e?.states?.[r.tomorrow_lowest_entity]&&l.push(ee(e,r.tomorrow_lowest_entity,{compact:!0,name:x("energy.lowest_tomorrow",t),color:"green",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:Br(r.tomorrow_lowest_entity)})),r.tomorrow_highest_entity&&e?.states?.[r.tomorrow_highest_entity]&&l.push(ee(e,r.tomorrow_highest_entity,{compact:!0,name:x("energy.highest_tomorrow",t),color:"red",stateContent:["state","time_window"],gridOptions:{columns:6},visibility:Br(r.tomorrow_highest_entity)})),l.length>0&&d.push({type:"grid",cards:[te(x("energy.daily_highlights",t),"mdi:calendar-today"),...l]});let h=Array.isArray(r.threshold_entities)?r.threshold_entities:[],p=Array.isArray(r.related_entities)?r.related_entities:[],g=[];for(let f of h){let b=typeof f=="string"?f:f?.entity;!b||!e?.states?.[b]||g.push(ee(e,b,{name:typeof f=="object"?f.name:void 0,color:typeof f=="object"?f.color:void 0}))}for(let f of p)!f||!e?.states?.[f]||g.push(ee(e,f));if(g.length>0&&d.push({type:"grid",cards:[te(x("energy.price_thresholds",t),"mdi:tune-vertical"),...g]}),d.length===0){let f=Pr(e,i,a);f.length>0?d.push({type:"grid",column_span:2,cards:[te(x("energy.power_and_energy",t),"mdi:flash"),...f.map(b=>wi(e,b,{gridOptions:{columns:6}}))]}):d.push({type:"grid",cards:[Ce(x("sections.electricity_prices",t),"mdi:flash-off")]})}let m=ke(i,t,{hasEnergy:c,hasVehicles:s},2);return m&&d.push(m),{title:x("views.energy",t),path:"energy",icon:"mdi:flash",type:"sections",max_columns:2,dense_section_placement:!0,sections:d}}function na(i,e,t){let r=[],n=e?.navigation?.use_bubble_popups!==!1,a=Vn(i,e);for(let o of a)r.push({type:"entity",entity:o,show_name:!0,show_state:!0,show_entity_picture:!0,tap_action:{action:"more-info"}});let s=tt(i,e);s&&r.push({type:"entity",entity:s,color:"blue",show_name:!1,show_state:!0,state_content:["state","temperature"],tap_action:n?{action:"navigate",navigation_path:"#weather"}:{action:"navigate",navigation_path:"weather"},hold_action:{action:"navigate",navigation_path:"weather"}});let c=e?.home?.house_mode_entity,d=Array.isArray(e?.home?.quick_scenes)&&e.home.quick_scenes.length>0;return c&&i?.states?.[c]&&r.push({type:"entity",entity:c,color:"purple",show_name:!1,show_state:!0,tap_action:n&&d?{action:"navigate",navigation_path:"#house-mode"}:{action:"more-info"}}),r}function ze(i){return i?.navigation?.use_bubble_popups!==!1}function Je(i,e,t,r,n={}){let a={type:"custom:mj-popup-card",hash:i,name:e,icon:t,width_desktop:n.widthDesktop||"580px",cards:r};return Array.isArray(n.subButtons)&&n.subButtons.length>0&&(a.sub_buttons=n.subButtons),a}function ki(i,e=3){let t=(i||[]).filter(Boolean);return t.length===0?null:{type:"grid",column_span:e,cards:t}}function aa(i,e){if(!ze(i))return null;let t=xi(i,{fullWidth:!0});return t?Je("#energy",x("sections.electricity_prices",e),"mdi:flash",[t],{widthDesktop:"680px",subButtons:[{name:x("energy.open_full_view",e),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"energy"}}]}):null}function Si(i,e,t,r,n={}){if(!ze(e)||!Array.isArray(r)||r.length===0)return null;let a=n.includeFullViewButton!==!1,s=e?.home?.all_lights_entity,c=s&&i?.states?.[s]?s:r,d=[{...Ce(x("lights.all_off",t),"mdi:lightbulb-off-outline"),visibility:[{condition:"and",conditions:r.map(g=>({condition:"state",entity:g,state_not:"on"}))}]}],{floorSections:o,unassignedAreaGroups:l,unassignedEntities:u}=kt(i,r,e),h=[...o.flatMap(g=>g.areaGroups),...l];for(let g of h){let m=Ut(g.entities,["on"]);d.push(vt(g.area,{headingStyle:"subtitle",visibility:m})),d.push({type:"grid",columns:2,square:!1,visibility:m,cards:g.entities.map(f=>ee(i,f,{useEntityNameOnly:!0,featuresPosition:"bottom",visibility:[$e(f,"on")]}))})}if(u.length>0){let g=Ut(u,["on"]);d.push(te(x("lights.unassigned",t),"mdi:lightbulb-group-outline",{headingStyle:"subtitle",visibility:g})),d.push({type:"grid",columns:2,square:!1,visibility:g,cards:u.map(m=>ee(i,m,{featuresPosition:"bottom",visibility:[$e(m,"on")]}))})}let p=[{name:x("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:c}}}];return a&&p.push({name:x("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"lights"}}),Je("#active-lights",x("sections.active_lights",t),"mdi:lightbulb-on",d,{widthDesktop:"600px",subButtons:p})}function sa(i,e,t,r){if(!ze(e)||!Array.isArray(r)||r.length===0)return null;let n=new Map;for(let s of r){let c=i?.states?.[s]?.attributes?.device_class==="tv",d=Ge(i,s);c&&d&&(n.has(d)||n.set(d,[]),n.get(d).push(s))}let a=r.map(s=>{let c=i?.states?.[s]?.attributes?.device_class==="tv",o=(c?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(u=>$e(s,u)),l=[Ke(o)];if(!c){let u=Ge(i,s),h=u?n.get(u)||[]:[];h.length>0&&l.push({condition:"not_tv_passthrough",entity:s,same_area_tvs:h})}return ee(i,s,{compact:!1,gridOptions:{columns:12},visibility:l})});return Je("#active-media",x("sections.playing_now",t),"mdi:speaker-play",a,{widthDesktop:"580px",subButtons:[{name:x("actions.pause_all",t),icon:"mdi:pause",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:r}}},{name:x("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"media"}}]})}function oa(i,e,t,r){if(!ze(e)||!Array.isArray(r)||r.length===0)return null;let n=[],{floorSections:a,unassignedAreaGroups:s,unassignedEntities:c}=kt(i,r,e),d=[...a.flatMap(o=>o.areaGroups),...s];for(let o of d){n.push(vt(o.area,{headingStyle:"subtitle"}));for(let l of o.entities)n.push(St(i,l,{useEntityNameOnly:!0}))}for(let o of c)n.push(St(i,o,{useEntityNameOnly:!1}));return Je("#covers",x("sections.blinds",t),"mdi:blinds",n,{widthDesktop:"580px",subButtons:[{name:x("actions.open_all",t),icon:"mdi:blinds-open",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.open_cover",target:{entity_id:r}}},{name:x("actions.close_all",t),icon:"mdi:blinds",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"perform-action",perform_action:"cover.close_cover",target:{entity_id:r}}}]})}function la(i,e,t,r){if(!ze(e)||!Array.isArray(r)||r.length===0)return null;let n=new Set(r.map(d=>xe(i,d)?.device_id).filter(Boolean)),a=new Map,s=new Map;if(i&&n.size>0){let d=_i(i,e);for(let l of d){let u=xe(i,l)?.device_id;u&&n.has(u)&&(a.has(u)||a.set(u,[]),a.get(u).push(l))}let o=re(i,"button",e);for(let l of o){let u=xe(i,l)?.device_id;u&&n.has(u)&&l.toLowerCase().includes("siren")&&s.set(u,l)}}let c=[];for(let d of r){let l=xe(i,d)?.device_id,u=Ge(i,d),h=u?i?.areas?.[u]:null,p=h?.name||i?.states?.[d]?.attributes?.friendly_name||d,m=((l?a.get(l):null)||[]).slice(0,4).map(b=>({type:"entity",entity:b,show_state:!1,tap_action:{action:"more-info"}})),f=l?s.get(l):null;f&&m.push({type:"button",icon:"mdi:bullhorn-outline",text:i?.states?.[f]?.attributes?.friendly_name||"Siren",tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:f}}}),c.push(te(p,"mdi:cctv",{headingStyle:"subtitle",navigationPath:h?`room_${h.area_id}`:void 0,badges:m}),Nt(d))}return Je("#cameras",x("sections.cameras",t),"mdi:cctv",c,{widthDesktop:"680px",subButtons:[{name:x("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"security"}}]})}function ca(i,e,t,r){if(e?.navigation?.use_bubble_popups===!1||!Array.isArray(r))return null;let n=r.filter(s=>{let c=s?.slots||{},d=(c.climateControls||[]).find(o=>o.startsWith("button.")&&i?.states?.[o]);return!!(c.climate&&i?.states?.[c.climate]||d)});if(n.length<2)return null;let a=[];for(let s of n){let c=s.slots;if(a.push(te(s.name,s.icon,{headingStyle:"subtitle",navigationPath:`vehicle_${s.slug}`})),c.climate&&i?.states?.[c.climate])a.push(ee(i,c.climate,{useEntityNameOnly:!0,inlineControl:!0}));else{let d=(c.climateControls||[]).find(o=>o.startsWith("button.")&&i?.states?.[o]);d&&a.push(ee(i,d,{useEntityNameOnly:!0,compact:!0}))}}return Je("#vehicle-preheat",x("sections.preheat_vehicles",t),"mdi:car-defrost-front",a,{widthDesktop:"540px",subButtons:[{name:x("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!0,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"vehicles"}}]})}function da(i,e,t){if(!ze(e))return null;let r=e?.home?.house_mode_entity,n=Array.isArray(e?.home?.quick_scenes)?e.home.quick_scenes.filter(s=>!!i?.states?.[s]):[];if(!r||!i?.states?.[r]||n.length===0)return null;let a=[ee(i,r,{inlineControl:!0,gridOptions:{columns:12}}),te(x("sections.quick_scenes",t),"mdi:palette-outline",{headingStyle:"subtitle"}),...n.map(s=>ee(i,s,{compact:!0,gridOptions:{columns:6}}))];return Je("#house-mode",x("sections.house_mode",t),"mdi:home-switch-outline",a,{widthDesktop:"520px"})}function ua(i,e,t,r,n){if(!ze(r))return null;let a=t.length>0?[{type:"custom:mj-devices-card",area_id:e.area_id,low_battery_threshold:Number(r?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,excluded_devices:r?.exclusions?.devices||[],excluded_labels:r?.exclusions?.labels||[],grid_options:{columns:12}}]:[Ce(x("rooms.no_devices",n),"mdi:devices")];return Je("#room-devices",x("rooms.devices_in_area",n,{area:e.name}),"mdi:devices",a,{widthDesktop:"600px"})}function ha(i,e,t,r,n,a){let{floorSections:s,unassignedAreaGroups:c,unassignedEntities:d}=kt(i,r,e),o=[...s.flatMap(u=>u.areaGroups),...c],l=[];for(let u of o){let h=Ut(u.entities,n);l.push(vt(u.area,{headingStyle:"subtitle",visibility:h}));for(let p of u.entities)l.push(ee(i,p,{useEntityNameOnly:!0,compact:!0,color:a,gridOptions:{columns:12},visibility:[n.length===1?$e(p,n[0]):{condition:"state",entity:p,state:n}]}))}if(d.length>0){let u=Ut(d,n);l.push(te(x("rooms.other_areas",t),"mdi:home-outline",{headingStyle:"subtitle",visibility:u}));for(let h of d)l.push(ee(i,h,{compact:!0,color:a,gridOptions:{columns:12},visibility:[n.length===1?$e(h,n[0]):{condition:"state",entity:h,state:n}]}))}return l}function pa(i,e,t,r){if(!ze(e)||!Array.isArray(r)||r.length===0)return null;let n=["on","open","unlocked"],a=ha(i,e,t,r,n,"red"),s={...Ce(x("security.all_secured",t),"mdi:shield-check"),visibility:[{condition:"and",conditions:r.map(c=>({condition:"state",entity:c,state_not:n}))}]};return Je("#security-perimeter",x("security.doors_and_safety",t),"mdi:shield-home-outline",[s,...a],{widthDesktop:"540px"})}function ma(i,e,t,r){if(!ze(e)||!Array.isArray(r)||r.length===0)return null;let n=ha(i,e,t,r,["on"],"amber"),a={...Ce(x("security.all_quiet",t),"mdi:motion-sensor-off"),visibility:[{condition:"and",conditions:r.map(s=>({condition:"state",entity:s,state_not:"on"}))}]};return Je("#security-activity",x("security.indoor_activity",t),"mdi:motion-sensor",[a,...n],{widthDesktop:"540px"})}function ga(i,e,t){if(!ze(e))return null;let r=tt(i,e);return r?Je("#weather",x("views.weather",t),"mdi:weather-partly-cloudy",[{type:"custom:mj-weather-card",entity:r,mode:"compact",outdoor_entities:e?.weather?.outdoor_entities||[],outdoor_area_ids:e?.weather?.outdoor_area_ids||[],excluded_entities:e?.exclusions?.entities||[],excluded_labels:e?.exclusions?.labels||[],vehicle_label:e?.vehicles?.label||"vehicle",grid_options:{columns:12}}],{widthDesktop:"600px",subButtons:[{name:x("energy.open_full_view",t),icon:"mdi:open-in-new",show_name:!1,show_icon:!0,show_background:!0,tap_action:{action:"navigate",navigation_path:"weather"}}]}):null}function Zo(i,e){let t=e?.home?.weather_entity;return t&&i?.states?.[t]?t:re(i,"weather",e)[0]||null}function el(i,e,t,r){if(!t.length)return[];let n=new Set(t.map(s=>xe(i,s)?.device_id).filter(Boolean));return n.size===0?[]:re(i,"binary_sensor",e,{excludedVehicleEntitySet:r}).filter(s=>{let c=xe(i,s);if(!c?.device_id||!n.has(c.device_id))return!1;let d=s.toLowerCase(),o=i?.states?.[s]?.attributes?.device_class||"";return d.includes("sleep")||d.includes("online")||d.includes("connectivity")?!1:["motion","occupancy","presence","moving","sound"].includes(o)||d.endsWith("_person")||d.endsWith("_vehicle")||d.endsWith("_animal")||d.endsWith("_motion")})}function tl(i,e,t){let{houseLightEntities:r,houseMediaEntities:n,houseCoverEntities:a,houseClimateEntities:s,houseCameraEntities:c,cameraDetectionEntities:d,houseCalendarEntities:o,houseAlertEntities:l,vehicles:u}=t,h=ze(e),p=[];if(r.length>0&&p.push({kind:"active_lights",entities:r,master_entity:e?.home?.all_lights_entity||null,always_show:!0,navigation_path:h?"#active-lights":"lights",inactive_navigation_path:"lights"}),n.length>0&&p.push({kind:"active_media",entities:n,navigation_path:h?"#active-media":"media"}),e?.home?.show_attention_section!==!1&&(l.length>0&&p.push({kind:"alerts",entities:l,navigation_path:"security"}),p.push({kind:"system_attention",low_battery_threshold:Number(e?.system?.low_battery_threshold??20),show_updates:e?.system?.show_updates!==!1,show_unavailable:e?.system?.show_unavailable!==!1,excluded_devices:e?.exclusions?.devices||[],excluded_areas:e?.exclusions?.areas||[],excluded_labels:e?.exclusions?.labels||[]})),u.length>0){let v=u.map(k=>({name:k.name,slug:k.slug,icon:k.icon,battery:k.slots?.battery||null,location:k.slots?.location||null,plug:k.slots?.plug||null,charging:k.slots?.charging||null,charge_limit_min:k.slots?.chargeLimitMin||null,time_to_arrival:k.slots?.timeToArrival||null,distance_to_arrival:k.slots?.distanceToArrival||null,climate:k.slots?.climate||null,lock:k.slots?.primaryLock||null,doors_windows:k.slots?.securityDoorsAndWindows||[]}));p.push({kind:"vehicles_attention",vehicles:v,low_battery_threshold:Number(e?.home?.ev_low_battery_threshold??35),price_level_entity:e?.energy?.price_level_entity||null});let _=Zo(i,e),w=u.map(k=>{let $=k.slots||{},A=($.climateControls||[]).find(C=>C.startsWith("button.")&&i?.states?.[C]);return{name:k.name,slug:k.slug,location:$.location||null,climate:$.climate||null,hvac_binary:$.hvacBinary||null,preheat_button:A||null}});_&&w.some(k=>k.climate||k.preheat_button)&&p.push({kind:"vehicle_preheat",weather_entity:_,temp_threshold:Number(e?.home?.preheat_temp_threshold??5),morning_start:e?.home?.preheat_morning_start||"05:30",morning_end:e?.home?.preheat_morning_end||"09:30",calendar_window_minutes:Number(e?.home?.preheat_calendar_window_minutes??90),calendar_entities:o,vehicles:w,navigation_path:h?"#vehicle-preheat":"vehicles"})}o.length>0&&p.push({kind:"calendar",entities:o,navigation_path:"calendar"}),s.length>0&&p.push({kind:"heating",entities:s,navigation_path:"climate"});let g=e?.energy?.price_entity;g&&i?.states?.[g]&&p.push({kind:"energy_price",entity:g,price_level_entity:e?.energy?.price_level_entity||null,remaining_lowest_entity:e?.energy?.remaining_lowest_entity||null,navigation_path:h?"#energy":"energy",hold_navigation_path:"energy"});let m=re(i,"sensor",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}).filter(v=>{let _=String(i?.states?.[v]?.attributes?.device_class||"").toLowerCase();return["pm25","aqi","carbon_dioxide","humidity"].includes(_)}),f=re(i,"fan",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet});m.length>0&&p.push({kind:"indoor_air",entities:m,fan_entities:f,pm25_threshold:Number(e?.home?.air_quality_pm25_threshold??25),co2_threshold:Number(e?.home?.air_quality_co2_threshold??1e3),humidity_threshold:Number(e?.home?.high_humidity_threshold??72)});let b=[...f,...re(i,"vacuum",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet}),...re(i,"lawn_mower",e,{excludedVehicleEntitySet:t.vehicleEntityIdSet})];b.length>0&&p.push({kind:"active_appliances",entities:b}),a.length>0&&p.push({kind:"covers",entities:a,navigation_path:h?"#covers":"climate"}),c.length>0&&p.push({kind:"cameras",entities:c,detection_entities:d,navigation_path:h?"#cameras":"security",hold_navigation_path:"security"});let y=Array.isArray(e?.home?.quick_launcher)?e.home.quick_launcher:[];return y.length>0&&p.push(...y),p.length===0?null:{type:"grid",column_span:3,cards:[{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:e?.exclusions?.entities||[],items:p,grid_options:{columns:"full"}}]}}function il(i,e,t){let{floorGroups:r,unassignedAreas:n}=Nr(i,e),a=[];for(let s of r){let c=s.floor;a.push({type:"grid",column_span:3,cards:[te(c.name,Vt(c)),...s.areas.map(d=>Dr(d,e))]})}return n.length>0&&a.push({type:"grid",column_span:3,cards:[te(x("rooms.other_areas",t),"mdi:home-group"),...n.map(s=>Dr(s,e))]}),a.length===0&&a.push({type:"grid",column_span:3,cards:[Ce(x("rooms.no_areas",t),"mdi:floor-plan")]}),a}function fa(i,e){let t=fe(i,e),{vehicles:r,vehicleEntityIdSet:n}=be(e,i),a={excludedVehicleEntitySet:n},s=It(e,i,n),c=bi(e,i,n),d=re(e,"cover",i,a),o=re(e,"climate",i,a),l=re(e,"camera",i,a),u=el(e,i,l,n),h=re(e,"calendar",i,a),p=yi(e,i,n),g=Oe(e,i,n),m=r.length>0,f=tl(e,i,{houseLightEntities:s,houseMediaEntities:c,houseCoverEntities:d,houseClimateEntities:o,houseCameraEntities:l,cameraDetectionEntities:u,houseCalendarEntities:h,houseAlertEntities:p,vehicles:r,vehicleEntityIdSet:n}),b=il(e,i,t),y=ki([Wt(i,t,{hasEnergy:g,hasVehicles:m}),aa(i,t),Si(e,i,t,s),sa(e,i,t,c),oa(e,i,t,d),la(e,i,t,l),ca(e,i,t,r),da(e,i,t),ga(e,i,t)],3);return{title:i.title||x("views.home",t),path:"home",icon:"mdi:home",type:"sections",max_columns:3,header:{layout:"start",badges_position:"bottom",badges_wrap:"scroll"},badges:na(e,i,t),sections:[f,...b,y].filter(Boolean)}}function it(i,e,t,r,n,a=6,s={}){let c={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:r,navigation_path:n,grid_options:{columns:a}};return s.showBadge&&(c.show_badge=!0),s.badgeColor&&(c.badge_color=s.badgeColor),s.badgeCount>0&&(c.badge_count=s.badgeCount),s.liveMetric&&(c.live_metric=s.liveMetric),s.liveConfig&&Object.assign(c,s.liveConfig),c}function ba(i,e){let t=fe(i,e),{vehicles:r,vehicleEntityIdSet:n}=be(e,i),a={excludedVehicleEntitySet:n},s=Oe(e,i,n),c=r.length>0,d=It(e,i,n).length,o=re(e,"climate",i,a).length+re(e,"cover",i,a).length+re(e,"fan",i,a).length+re(e,"humidifier",i,a).length+re(e,"water_heater",i,a).length,l=re(e,"camera",i,a).length+re(e,"lock",i,a).length+re(e,"valve",i,a).length+yi(e,i,n).length,u=re(e,"sensor",i,a).length,h=re(e,"automation",i).length,p=fi(e,i),g=vi(e,i),m=[];g.lowBatteryEntities.length>0&&m.push(x("system.short_batteries",t,{count:g.lowBatteryEntities.length})),g.pendingUpdateEntities.length>0&&m.push(x("system.short_updates",t,{count:g.pendingUpdateEntities.length})),g.unavailableEntities.length>0&&m.push(x("system.short_unavailable",t,{count:g.unavailableEntities.length}));let f=Object.keys(e?.states||{}).find(C=>C.startsWith("sensor.")&&C.includes("backup")&&C.includes("manager_state")),b=!!(f&&e?.states?.[f]?.state==="error"),y=g.lowBatteryEntities.length+g.pendingUpdateEntities.length+g.unavailableEntities.length+(b?1:0),v=y>0,_=[te(x("more.sections_title",t),"mdi:view-grid-outline"),it(x("views.lights",t),x("more.lights_summary",t,{count:d}),"mdi:lightbulb-group-outline","amber","lights"),it(x("views.climate",t),x("more.climate_summary",t,{count:o}),"mdi:thermostat","red","climate"),it(x("views.security",t),x("more.security_summary",t,{count:l}),"mdi:shield-home-outline","blue","security"),it(x("views.sensors",t),x("more.sensors_summary",t,{count:u}),"mdi:chart-box-outline","teal","sensors"),it(x("views.calendar",t),x("more.calendar_summary",t),"mdi:calendar-month-outline","purple","calendar"),it(x("views.automations",t),x("more.automations_summary",t,{count:h}),"mdi:robot-outline","primary","automations")],w=tt(e,i);w&&_.push(it(x("views.weather",t),x("more.weather_summary",t),"mdi:weather-partly-cloudy","blue","weather",12,{liveMetric:"weather",liveConfig:{weather_entity:w}}));let k=[te(x("system.quick_access",t),"mdi:wrench-outline"),it(x("views.system",t),v?m.length>0?m.slice(0,2).join(" \xB7 "):x("system.backup_attention",t):x("system.all_healthy",t),"mdi:cog-outline",v?g.lowBatteryEntities.length>0||b?"red":"orange":"green","system",12,{...v?{showBadge:!0,badgeColor:g.lowBatteryEntities.length>0||b?"red":"orange",badgeCount:y}:{},liveMetric:"system_summary",liveConfig:{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}),it(x("views.devices",t),x("system.devices_count",t,{count:p.length}),"mdi:devices","primary","system_devices",12),it(x("system.open_settings",t),x("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard",12)],$=[{type:"grid",column_span:1,cards:_},{type:"grid",column_span:1,cards:k}],A=ke(i,t,{hasEnergy:s,hasVehicles:c},2);return A&&$.push(A),{title:x("views.more",t),path:"more",icon:"mdi:dots-horizontal-circle-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:$}}function ya(i,e){return e.map(t=>t.startsWith("scene.")||t.startsWith("script.")?{type:"custom:mj-scene-card",entity:t,grid_options:{columns:6}}:ee(i,t,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))}function _a(i,e,t){let r=fe(i,e),n=e?.areas?.[t]||{area_id:t,name:t,icon:"mdi:home-outline"},{vehicles:a,vehicleEntityIdSet:s}=be(e,i),c=Oe(e,i,s),d=a.length>0,o=i?.home?.all_lights_entity||null,l=Fn(e,t,i,{excludedVehicleEntitySet:s}).filter(O=>O!==o),u=[],h=[],p=[],g=[],m=[],f=[],b=[],y=[],v=[],_=[],w=[];for(let O of l){let S=Xe(O),F=O.toLowerCase();S==="light"?u.push(O):S==="scene"||S==="script"||S==="input_boolean"||S==="switch"&&F.includes("adaptive_lighting")?h.push(O):S==="climate"||S==="humidifier"||S==="water_heater"?p.push(O):S==="cover"?g.push(O):S==="fan"?m.push(O):S==="media_player"?f.push(O):S==="camera"?b.push(O):S==="button"?_.push(O):Bn(e,O)?y.push(O):Hn(e,O)?v.push(O):(S==="switch"||S==="lock"||S==="valve"||S==="vacuum"||S==="lawn_mower"||S==="select"||S==="number")&&w.push(O)}let k=new Set;for(let O of g){let S=jr(e,O);S&&k.add(S)}let $=O=>new Set(O.map(S=>xe(e,S)?.device_id).filter(Boolean)),A=$([...p,...g,...m]),C=$(f),M=$(b),L=[],P=[],T=[],D=[];for(let O of _){if(k.has(O))continue;let S=xe(e,O)?.device_id,F=O.toLowerCase();S&&A.has(S)||F.includes("blind")||F.includes("cover")?L.push(O):S&&C.has(S)||F.includes("song")||F.includes("media")?P.push(O):S&&M.has(S)||F.includes("siren")||F.includes("camera")?T.push(O):D.push(O)}let B=[],K=[];for(let O of w){let S=xe(e,O)?.device_id;S&&A.has(S)?B.push(O):K.push(O)}let Q=new Set(h.filter(O=>O.startsWith("scene.")).map(O=>O.split(".")[1])),E=h.filter(O=>O.startsWith("script.")?!Q.has(O.split(".")[1]):!0),V=Rr(e,u,i?.lighting?.priority_labels),Y=[];if(V.length>0){let O=V.length>1?[{type:"button",text:x("rooms.turn_off_area_lights",r),icon:"mdi:lightbulb-off-outline",visibility:[Ke(V.map(F=>$e(F,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:V}}}]:void 0,S=[te(x("rooms.lights",r),"mdi:lightbulb-group-outline",{badges:O}),...V.map(F=>ee(e,F,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))];E.length>0&&S.push(...ya(e,E)),Y.push({type:"grid",cards:S})}else E.length>0&&Y.push({type:"grid",cards:[te(x("lights.scenes",r),"mdi:palette-outline"),...ya(e,E)]});if(p.length+g.length+m.length+B.length+L.length>0){let S=p.length+m.length>=2?{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}:{useEntityNameOnly:!0,inlineControl:!0},F=[te(x("rooms.climate_and_comfort",r),"mdi:thermostat"),...p.map(I=>ee(e,I,S)),...g.map(I=>St(e,I,{useEntityNameOnly:!0})),...m.map(I=>ee(e,I,S)),...B.map(I=>{let X=I.startsWith("select.");return ee(e,I,{useEntityNameOnly:!0,compact:!X,featuresPosition:X?"bottom":void 0,gridOptions:{columns:6}})}),...L.map(I=>ee(e,I,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Y.push({type:"grid",cards:F})}if(f.length+P.length>0){let O=[te(x("rooms.media",r),"mdi:speaker"),...f.map(S=>ee(e,S,{useEntityNameOnly:!0})),...P.map(S=>ee(e,S,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Y.push({type:"grid",cards:O})}if(b.length>0||T.length>0||y.length>0||v.length>0){let O=b.length>0?x("rooms.cameras_and_sensors",r):x("rooms.environment",r),S=[te(O,b.length>0?"mdi:cctv":"mdi:chart-line"),...b.map(F=>Nt(F)),...T.map(F=>ee(e,F,{useEntityNameOnly:!0,compact:!0,color:"orange",gridOptions:{columns:6}})),...y.map(F=>wi(e,F,{useEntityNameOnly:!0})),...v.map(F=>ee(e,F,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Y.push({type:"grid",cards:S})}if(K.length>0||D.length>0){let O=[te(x("rooms.switches_and_controls",r),"mdi:toggle-switch-outline"),...K.map(S=>ee(e,S,{useEntityNameOnly:!0,inlineControl:!0})),...D.map(S=>ee(e,S,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];Y.push({type:"grid",cards:O})}let H=qn(e,t,i),N=ze(i);i?.rooms?.show_device_shortcut!==!1&&H.length>0&&(N?Y.push({type:"grid",cards:[te(x("rooms.devices",r),"mdi:devices"),{type:"custom:mj-nav-tile-card",title:x("rooms.devices_in_area",r,{area:n.name}),subtitle:x("system.devices_count",r,{count:H.length}),icon:"mdi:devices",color:"primary",navigation_path:"#room-devices",grid_options:{columns:12}}]}):Y.push({type:"grid",cards:[te(x("rooms.devices",r),"mdi:devices"),{type:"custom:mj-devices-card",area_id:n.area_id,low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,excluded_devices:i?.exclusions?.devices||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:12}}]})),Y.length===0&&Y.push({type:"grid",cards:[Ce(x("rooms.no_entities",r),n.icon||"mdi:home-outline")]});let Z=ki([Wt(i,r,{hasEnergy:c,hasVehicles:d}),N&&i?.rooms?.show_device_shortcut!==!1&&H.length>0?ua(e,n,H,i,r):null],3);return Z&&Y.push(Z),{title:n.name,path:`room_${t}`,icon:n.icon||"mdi:home-outline",subview:!0,back_path:`/${i.dashboard_path}/home`,type:"sections",max_columns:3,dense_section_placement:!0,sections:Y}}function wt(i,e,t,r=null){return{hasEnergy:Oe(i,e,r),hasVehicles:t.length>0}}function Hr(i,e,t,r,n,a={}){let{floorSections:s,unassignedAreaGroups:c,unassignedEntities:d}=kt(i,e,t),o=Number(a.columnSpan??3),l=[];for(let u of s){let h=[te(u.floor.name,Vt(u.floor))];for(let p of u.areaGroups){h.push(vt(p.area,{headingStyle:"subtitle"}));for(let g of p.entities)h.push(n(g,!0))}l.push({type:"grid",column_span:o,cards:h})}if(c.length>0){let u=[te(x("rooms.other_areas",r),"mdi:home-group")];for(let h of c){u.push(vt(h.area,{headingStyle:"subtitle"}));for(let p of h.entities)u.push(n(p,!0))}l.push({type:"grid",column_span:o,cards:u})}return d.length>0&&l.push({type:"grid",column_span:o,cards:[te(a.title||x("rooms.other_areas",r),a.icon||"mdi:home-outline"),...d.map(u=>n(u,!1))]}),l}function va(i,e){let t=fe(i,e),{vehicles:r,vehicleEntityIdSet:n}=be(e,i),a={excludedVehicleEntitySet:n},s=It(e,i,n),c=re(e,"scene",i,a),d=i?.home?.all_lights_entity,o=d&&e?.states?.[d]?d:s,l=[];if(s.length>0){let b=s.map(y=>$e(y,"on"));l.push({type:"grid",column_span:3,visibility:[Ke(b)],cards:[te(x("sections.active_lights",t),"mdi:lightbulb-on-outline",{badges:[{type:"button",text:x("actions.turn_off_all",t),icon:"mdi:lightbulb-off-outline",tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:o}}}]}),{type:"custom:mj-quick-launcher-card",layout:"grid",wrap_desktop:!0,show_card_surface:!1,items:[{kind:"active_lights",entities:s,master_entity:d||"",navigation_path:"#active-lights"}],grid_options:{columns:"full"}}]})}if(c.length>0){let b=c.map(y=>{let v=Ge(e,y),_=v&&e?.areas?.[v]?.name?e.areas[v].name:"",w={type:"custom:mj-scene-card",entity:y,grid_options:{columns:6}};return _&&(w.subtitle=_),w});l.push({type:"grid",column_span:3,cards:[te(x("lights.scenes",t),"mdi:palette-outline"),...b]})}let{floorSections:u,unassignedAreaGroups:h,unassignedEntities:p}=kt(e,s,i),g=b=>{let y=b.entities.length>1?[{type:"button",text:x("rooms.turn_off_area_lights",t),icon:"mdi:lightbulb-off-outline",visibility:[Ke(b.entities.map(v=>$e(v,"on")))],tap_action:{action:"perform-action",perform_action:"light.turn_off",target:{entity_id:b.entities}}}]:void 0;return[vt(b.area,{headingStyle:"subtitle",badges:y}),...b.entities.map(v=>ee(e,v,{useEntityNameOnly:!0,featuresPosition:"bottom",gridOptions:{columns:6}}))]};for(let b of u){let y=[te(b.floor.name,Vt(b.floor)),...b.areaGroups.flatMap(g)];l.push({type:"grid",column_span:3,cards:y})}h.length>0&&l.push({type:"grid",column_span:3,cards:[te(x("rooms.other_areas",t),"mdi:home-group"),...h.flatMap(g)]}),p.length>0&&l.push({type:"grid",column_span:3,cards:[te(x("lights.unassigned",t),"mdi:lightbulb-group-outline"),...p.map(b=>ee(e,b,{featuresPosition:"bottom",gridOptions:{columns:6}}))]}),l.length===0&&l.push({type:"grid",column_span:3,cards:[Ce(x("lights.no_lights",t),"mdi:lightbulb-off-outline")]});let m=Si(e,i,t,s,{includeFullViewButton:!1});m&&l.push(m);let f=ke(i,t,wt(e,i,r),3);return f&&l.push(f),{title:x("views.lights",t),path:"lights",back_path:`/${i.dashboard_path}/more`,icon:"mdi:lightbulb-group-outline",type:"sections",max_columns:3,dense_section_placement:!0,sections:l}}function wa(i,e){let t=fe(i,e),{vehicles:r,vehicleEntityIdSet:n}=be(e,i),a={excludedVehicleEntitySet:n},s=[...re(e,"climate",i,a),...re(e,"cover",i,a),...re(e,"fan",i,a),...re(e,"humidifier",i,a),...re(e,"water_heater",i,a)],c=Hr(e,s,i,t,(o,l)=>o.startsWith("cover.")?St(e,o,{useEntityNameOnly:l,gridOptions:{columns:12}}):ee(e,o,{useEntityNameOnly:l,inlineControl:!1,featuresPosition:"bottom",gridOptions:{columns:6}}),{title:x("climate.thermostats",t),icon:"mdi:thermostat"});c.length===0&&c.push({type:"grid",cards:[Ce(x("climate.no_devices",t),"mdi:thermostat-off")]});let d=ke(i,t,wt(e,i,r),3);return d&&c.push(d),{title:x("views.climate",t),path:"climate",back_path:`/${i.dashboard_path}/more`,icon:"mdi:thermostat",type:"sections",max_columns:3,dense_section_placement:!0,sections:c}}function xa(i,e){let t=fe(i,e),{vehicles:r,vehicleEntityIdSet:n}=be(e,i),a=bi(e,i,n),s=e?.entities||{},c=a.filter(u=>s[u]?.platform==="music_assistant"),d=a.filter(u=>s[u]?.platform!=="music_assistant"),o=[];if(c.length>0){let u=e?.devices||{},h=null;for(let p of c){let g=s[p],m=g?.device_id?u[g.device_id]:null,f=g?.config_entry_id||m?.primary_config_entry||(Array.isArray(m?.config_entries)?m.config_entries[0]:null)||null;if(f){h=f;break}}o.push({type:"grid",column_span:3,cards:[{type:"custom:mj-music-card",language:t,default_tab:"library",entities:c,...h?{config_entry_id:h}:{},excluded_entities:i.excluded_entities,excluded_labels:i.excluded_labels,grid_options:{columns:"full",rows:"auto"}}]}),d.length>0&&o.push({type:"grid",column_span:3,cards:[te(x("media.other_players",t),"mdi:television-speaker"),...d.map(p=>ee(e,p,{compact:!1,gridOptions:{columns:6}}))]})}else{if(a.length>0){let u=[],h=[];for(let p of a){let f=(e?.states?.[p]?.attributes?.device_class==="tv"?["on","playing","paused","buffering"]:["playing","paused","buffering"]).map(b=>$e(p,b));u.push(...f),h.push(ee(e,p,{compact:!1,gridOptions:{columns:12},visibility:[Ke(f)]}))}o.push({type:"grid",column_span:3,visibility:[Ke(u)],cards:[te(x("sections.playing_now",t),"mdi:speaker-play",{badges:[{type:"button",text:x("actions.pause_all",t),icon:"mdi:pause",tap_action:{action:"perform-action",perform_action:"media_player.media_pause",target:{entity_id:a}}}]}),...h]})}o.push(...Hr(e,a,i,t,(u,h)=>ee(e,u,{useEntityNameOnly:h}),{title:x("media.unassigned",t),icon:"mdi:speaker-multiple"}))}o.length===0&&o.push({type:"grid",cards:[Ce(x("media.no_players",t),"mdi:speaker-off")]});let l=ke(i,t,wt(e,i,r),3);return l&&o.push(l),{title:x("views.media",t),path:"media",icon:"mdi:speaker-multiple",type:"sections",max_columns:3,dense_section_placement:!0,sections:o}}var rl=new Set(["door","window","garage_door","opening","moisture","smoke","gas","carbon_monoxide","tamper","vibration","problem"]);function nl(i,e){let t=i?.states?.[e],r=String(t?.attributes?.friendly_name||e).trim(),n=Ge(i,e),a=n&&i?.areas?.[n]?.name?String(i.areas[n].name).trim():"",s=xe(i,e),c="";if(s?.device_id){let u=s.device_id,h=new Set;for(;u&&!h.has(u);){h.add(u);let p=i?.devices?.[u];if(!p)break;let g=String(p.name_by_user||p.name||"").trim();g&&(c=g),u=p.parent_device_id||p.via_device_id_parent||null}}let d=r;if(c&&!d.toLowerCase().includes(c.toLowerCase())&&d.toLowerCase()!==a.toLowerCase()&&(d=`${c} ${d}`),!a)return d;if(d.toLowerCase().startsWith(a.toLowerCase())){let u=d.slice(a.length).replace(/^[\s\-–—·:]+/,"").trim();if(u.length>=2)d=u.charAt(0).toUpperCase()+u.slice(1);else return a}let o=d.replace(/\s+sensor$/i,"").trim(),l=o.length>=2?o:d;return`${a} \xB7 ${l}`}function ka(i,e){let t=fe(i,e),{vehicles:r,vehicleEntityIdSet:n}=be(e,i),a={excludedVehicleEntitySet:n},s=re(e,"camera",i,a),c=re(e,"lock",i,a),d=re(e,"alarm_control_panel",i,a),o=Wn(e,i,n),l=_i(e,i,n),u=re(e,"button",i,a),h=new Map,p=new Map,g=new Set,m=new Set(s.map(C=>xe(e,C)?.device_id).filter(Boolean));for(let C of l){let M=xe(e,C)?.device_id;M&&m.has(M)&&(g.add(C),h.has(M)||h.set(M,[]),h.get(M).push(C))}for(let C of u){let M=xe(e,C)?.device_id;M&&m.has(M)&&C.toLowerCase().includes("siren")&&p.set(M,C)}let f=re(e,"valve",i,a),b=Array.from(new Set([...c,...f,...o,...l.filter(C=>{if(g.has(C))return!1;let M=e?.states?.[C]?.attributes?.device_class||"";return rl.has(M)})])),y=l.filter(C=>!g.has(C)&&!b.includes(C)),v=Array.from(g),_=[],w=[];b.length>0&&w.push({kind:"security_perimeter",entities:b,navigation_path:"#security-perimeter"});let k=Array.from(new Set([...y,...v]));if(k.length>0&&w.push({kind:"security_presence",entities:k,navigation_path:"#security-activity"}),w.length>0||d.length>0){let C=[te(x("security.overview",t),"mdi:shield-home-outline"),...d.map(M=>({type:"alarm-panel",entity:M,grid_options:{columns:12}}))];w.length>0&&C.push({type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:w,grid_options:{columns:"full"}}),_.push({type:"grid",column_span:2,cards:C})}for(let C of s){let L=xe(e,C)?.device_id,P=Ge(e,C),T=P?e?.areas?.[P]:null,D=T?.name||e?.states?.[C]?.attributes?.friendly_name||C,K=((L?h.get(L):null)||[]).slice(0,4).map(E=>({type:"entity",entity:E,show_state:!1,tap_action:{action:"more-info"}})),Q=L?p.get(L):null;Q&&K.push({type:"button",icon:"mdi:bullhorn-outline",text:e?.states?.[Q]?.attributes?.friendly_name||"Siren",tap_action:{action:"perform-action",perform_action:"button.press",target:{entity_id:Q}}}),_.push({type:"grid",column_span:s.length===1?2:1,cards:[te(D,"mdi:cctv",{navigationPath:T?`room_${T.area_id}`:void 0,badges:K}),Nt(C)]})}b.length>0&&_.push({type:"grid",column_span:2,cards:[te(x("security.doors_and_safety",t),"mdi:shield-lock-outline"),...b.map(C=>{let M=C.startsWith("lock.")||C.startsWith("valve.");return ee(e,C,{name:nl(e,C),compact:!M,inlineControl:M,gridOptions:M?{columns:12}:{columns:6}})})]}),y.length>0&&_.push(...Hr(e,y,i,t,(C,M)=>ee(e,C,{useEntityNameOnly:M,compact:!0,gridOptions:{columns:6}}),{title:x("security.indoor_activity",t),icon:"mdi:motion-sensor",columnSpan:2})),_.length===0&&_.push({type:"grid",column_span:2,cards:[Ce(x("security.no_devices",t),"mdi:shield-check-outline")]});let $=[pa(e,i,t,b),ma(e,i,t,k)].filter(Boolean);$.length>0&&_.push({type:"grid",column_span:2,cards:$});let A=ke(i,t,wt(e,i,r),2);return A&&_.push(A),{title:x("views.security",t),path:"security",back_path:`/${i.dashboard_path}/more`,icon:"mdi:shield-home-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:_}}function Sa(i,e){let t=fe(i,e),{vehicles:r}=be(e,i),n=re(e,"calendar",i),a=re(e,"todo",i),s=[];n.length>0&&s.push({type:"grid",column_span:a.length>0?1:2,cards:[te(x("calendar.schedule",t),"mdi:calendar-month-outline"),{type:"calendar",initial_view:"listWeek",entities:n,grid_options:{columns:"full"}}]}),a.length>0&&s.push({type:"grid",column_span:n.length>0?1:2,cards:[te(x("calendar.todo_lists",t),"mdi:checkbox-marked-outline"),...a.map(d=>({type:"todo-list",entity:d,hide_completed:!0}))]}),s.length===0&&s.push({type:"grid",column_span:2,cards:[Ce(x("calendar.no_calendars",t),"mdi:calendar-blank-outline")]});let c=ke(i,t,wt(e,i,r),2);return c&&s.push(c),{title:x("views.calendar",t),path:"calendar",back_path:`/${i.dashboard_path}/more`,icon:"mdi:calendar-month-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:s}}function $a(i,e){let t=fe(i,e),{vehicles:r,vehicleEntityIdSet:n}=be(e,i),s=[{type:"grid",column_span:3,cards:[{type:"custom:mj-sensors-card",show_filters:!0,excluded_entities:Array.from(new Set([...i?.exclusions?.entities||[],...Array.from(n)])),excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}],c=ke(i,t,wt(e,i,r),3);return c&&s.push(c),{title:x("views.sensors",t),path:"sensors",back_path:`/${i.dashboard_path}/more`,icon:"mdi:chart-box-outline",type:"sections",max_columns:3,sections:s}}function Ea(i,e){let t=fe(i,e),{vehicles:r}=be(e,i),n=[{type:"grid",column_span:3,cards:[{type:"custom:mj-automations-card",show_filters:!0,excluded_entities:i?.exclusions?.entities||[],grid_options:{columns:"full"}}]}],a=ke(i,t,wt(e,i,r),3);return a&&n.push(a),{title:x("views.automations",t),path:"automations",back_path:`/${i.dashboard_path}/more`,icon:"mdi:robot-outline",type:"sections",max_columns:3,sections:n}}function Ca(i,e){let t=fe(i,e),{vehicles:r,vehicleEntityIdSet:n}=be(e,i),s=[{type:"grid",column_span:2,cards:[{type:"custom:mj-weather-card",entity:tt(e,i)||"",mode:"full",outdoor_entities:i?.weather?.outdoor_entities||[],outdoor_area_ids:i?.weather?.outdoor_area_ids||[],excluded_entities:i?.exclusions?.entities||[],excluded_labels:i?.exclusions?.labels||[],vehicle_label:i?.vehicles?.label||"vehicle",grid_options:{columns:"full"}}]}],c=ke(i,t,wt(e,i,r,n),2);return c&&s.push(c),{title:x("views.weather",t),path:"weather",back_path:`/${i.dashboard_path}/more`,icon:"mdi:weather-partly-cloudy",type:"sections",max_columns:2,sections:s}}function $i(i,e,t,r=null){return{hasEnergy:Oe(i,e,r),hasVehicles:t.length>0}}function Fr(i){return{low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_updates:i?.system?.show_updates!==!1,show_unavailable:i?.system?.show_unavailable!==!1,excluded_entities:i?.exclusions?.entities||[],excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[]}}function $t(i,e,t,r,n,a=6,s={}){let c={type:"custom:mj-nav-tile-card",title:i,subtitle:e,icon:t,color:r,navigation_path:n,grid_options:{columns:a}};return s.showBadge&&(c.show_badge=!0),s.badgeColor&&(c.badge_color=s.badgeColor),s.badgeCount>0&&(c.badge_count=s.badgeCount),s.liveMetric&&(c.live_metric=s.liveMetric),s.liveConfig&&Object.assign(c,s.liveConfig),c}function Ta(i,e){let t=fe(i,e),{vehicles:r}=be(e,i),n=fi(e,i),a=vi(e,i),s=Fr(i),c=[];c.push({type:"grid",column_span:1,cards:[{type:"custom:mj-system-health-card",mode:"attention",max_items_per_group:6,show_heading:!0,...s,grid_options:{columns:"full"}}]});let d=[te(x("system.quick_access",t),"mdi:wrench-outline"),$t(x("views.devices",t),x("system.devices_count",t,{count:n.length}),"mdi:devices","primary","system_devices"),$t(x("views.batteries",t),a.lowBatteryEntities.length>0?x("system.low_batteries_count",t,{count:a.lowBatteryEntities.length}):x("system.all_good",t),a.lowBatteryEntities.length>0?"mdi:battery-alert":"mdi:battery-check-outline",a.lowBatteryEntities.length>0?"red":"green","system_batteries",6,{...a.lowBatteryEntities.length>0?{badgeColor:"red",badgeCount:a.lowBatteryEntities.length}:{},liveMetric:"low_batteries",liveConfig:s})];i?.system?.show_updates!==!1&&d.push($t(x("views.updates",t),a.pendingUpdateEntities.length>0?x("system.updates_count",t,{count:a.pendingUpdateEntities.length}):x("system.all_good",t),"mdi:update",a.pendingUpdateEntities.length>0?"blue":"green","system_updates",6,{...a.pendingUpdateEntities.length>0?{badgeColor:"blue",badgeCount:a.pendingUpdateEntities.length}:{},liveMetric:"pending_updates",liveConfig:s})),i?.system?.show_unavailable!==!1&&d.push($t(x("views.unavailable",t),a.unavailableEntities.length>0?x("system.unavailable_count",t,{count:a.unavailableEntities.length}):x("system.all_good",t),a.unavailableEntities.length>0?"mdi:cloud-off-outline":"mdi:check-circle-outline",a.unavailableEntities.length>0?"orange":"green","system_unavailable",6,{...a.unavailableEntities.length>0?{badgeColor:"orange",badgeCount:a.unavailableEntities.length}:{},liveMetric:"unavailable",liveConfig:s})),i?.system?.show_repairs!==!1&&d.push($t(x("views.repairs",t),x("system.ha_admin",t),"mdi:wrench-check-outline","neutral","/config/repairs"));let o=Object.keys(e?.states||{}).find(h=>h.startsWith("sensor.")&&h.includes("backup")&&h.includes("last_successful")),l=Object.keys(e?.states||{}).find(h=>h.startsWith("sensor.")&&h.includes("backup")&&h.includes("manager_state"));if(o||l){let h=o?e.states[o]?.state:null,p=l?e.states[l]?.state:null,g=h&&h!=="unknown"&&h!=="unavailable"&&p!=="error",m=g?x("system.backup_ok",t):x("system.backup_attention",t);if(g&&h){let f=new Date(h);if(!Number.isNaN(f.getTime())){let b=String(f.getHours()).padStart(2,"0"),y=String(f.getMinutes()).padStart(2,"0");m=`${x("system.backup_ok",t)} \xB7 ${b}:${y}`}}d.push($t(x("system.backup_title",t),m,g?"mdi:cloud-check-outline":"mdi:cloud-alert-outline",g?"green":"orange","/config/backup",6,{...g?{}:{showBadge:!0,badgeColor:"red"},liveMetric:"backup",liveConfig:s}))}d.push($t(x("system.open_settings",t),x("system.ha_admin",t),"mdi:home-assistant","neutral","/config/dashboard")),c.push({type:"grid",column_span:1,cards:d});let u=ke(i,t,$i(e,i,r),2);return u&&c.push(u),{title:x("views.system",t),path:"system",back_path:`/${i.dashboard_path}/more`,icon:"mdi:cog-outline",type:"sections",max_columns:2,dense_section_placement:!0,sections:c}}function Aa(i,e,t){let r=fe(i,e),{vehicles:n}=be(e,i),a=ke(i,r,$i(e,i,n),3),s=[];if(t==="devices")return s.push({type:"grid",column_span:3,cards:[{type:"custom:mj-devices-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,show_manufacturer:!0,show_unassigned:!0,excluded_devices:i?.exclusions?.devices||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}),a&&s.push(a),{title:x("views.devices",r),path:"system_devices",icon:"mdi:devices",subview:!0,back_path:`/${i.dashboard_path}/more`,type:"sections",max_columns:3,sections:s};if(t==="batteries")return s.push({type:"grid",column_span:3,cards:[{type:"custom:mj-batteries-card",low_battery_threshold:Number(i?.system?.low_battery_threshold??20),show_filters:!0,excluded_entities:i?.exclusions?.entities||[],excluded_areas:i?.exclusions?.areas||[],excluded_labels:i?.exclusions?.labels||[],grid_options:{columns:"full"}}]}),a&&s.push(a),{title:x("views.batteries",r),path:"system_batteries",icon:"mdi:battery",subview:!0,back_path:`/${i.dashboard_path}/system`,type:"sections",max_columns:3,dense_section_placement:!0,sections:s};if(t==="updates"){s.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"updates",show_heading:!0,...Fr(i),grid_options:{columns:"full"}}]});let d=ke(i,r,$i(e,i,n),2);return d&&s.push(d),{title:x("views.updates",r),path:"system_updates",icon:"mdi:update",subview:!0,back_path:`/${i.dashboard_path}/system`,type:"sections",max_columns:2,sections:s}}s.push({type:"grid",column_span:2,cards:[{type:"custom:mj-system-health-card",mode:"unavailable",show_heading:!0,...Fr(i),grid_options:{columns:"full"}}]});let c=ke(i,r,$i(e,i,n),2);return c&&s.push(c),{title:x("views.unavailable",r),path:"system_unavailable",icon:"mdi:alert-circle-outline",subview:!0,back_path:`/${i.dashboard_path}/system`,type:"sections",max_columns:2,sections:s}}function Ma(i,e){if(!e||!i?.states?.[e])return!1;let t=i.states[e].state;return t!=="unknown"&&t!=="unavailable"&&t!==""}function La(i,e,t){let r=i?.entities?.[e],n=r?.name||r?.original_name;if(n&&String(n).trim())return String(n).trim();let a=i?.states?.[e]?.attributes?.friendly_name||e;if(t&&a.toLowerCase().startsWith(t.toLowerCase())){let s=a.slice(t.length).replace(/^[\s\-–:]+/,"").trim();if(s)return s.charAt(0).toUpperCase()+s.slice(1)}return a}function Ia(i){return(i.batterySectionEntities||[]).find(e=>{let t=e.toLowerCase();return t.includes("mileage")||t.includes("odometer")})}function al(i,e){let t=[];if(e.plug&&i?.states?.[e.plug]&&(e.plug.startsWith("binary_sensor.")?t.push($e(e.plug,"on")):(t.push($e(e.plug,"plugged")),t.push($e(e.plug,"connected")))),e.charging&&i?.states?.[e.charging]&&(e.charging.startsWith("binary_sensor.")?t.push($e(e.charging,"on")):(t.push($e(e.charging,"charging")),t.push($e(e.charging,"Charging")))),t.length!==0)return t.length===1?t:[Ke(t)]}function sl(i,e,t){return La(i,e,t).replace(/^Auto seat climate\s+/i,"Auto seat ").replace(/^Auto steering wheel heater$/i,"Auto wheel heat").replace(/^Steering wheel heater$/i,"Wheel heater").replace(/^Seat heater\s+/i,"Seat ").trim()}function Na(i,e,t={}){let{navigationPath:r="",showDetails:n=!1}=t,a=e.slots||{},s=a.chargeLimitMax||(a.chargingNumbers||[]).find(p=>/(limit|target)/i.test(p)&&!/min/i.test(p)),c=a.chargeLimitMin||null,d=(a.climateControls||[]).find(p=>p.startsWith("button.")&&i?.states?.[p]),o=(a.securityCovers||[]).find(p=>p.toLowerCase().includes("trunk")),l=(a.remoteButtons||[]).find(p=>p.toLowerCase().includes("wake")),u=Ia(a),h={type:"custom:mj-vehicle-card",name:e.name,icon:e.icon||"mdi:car-electric",show_details:n,grid_options:{columns:"full"}};return r&&(h.navigation_path=r),a.battery&&(h.battery_entity=a.battery),a.range&&(h.range_entity=a.range),s&&(h.charge_limit_entity=s),c&&(h.charge_limit_min_entity=c),a.charging&&(h.charging_entity=a.charging),a.plug&&(h.plug_entity=a.plug),a.chargePower&&(h.charge_power_entity=a.chargePower),a.chargeTimeRemaining&&(h.charge_time_entity=a.chargeTimeRemaining),a.location&&(h.location_entity=a.location),a.timeToArrival&&(h.time_to_arrival_entity=a.timeToArrival),a.distanceToArrival&&(h.distance_to_arrival_entity=a.distanceToArrival),a.primaryLock&&(h.lock_entity=a.primaryLock),a.climate&&(h.climate_entity=a.climate),a.hvacBinary&&(h.hvac_entity=a.hvacBinary),d&&(h.preheat_button_entity=d),a.insideTemperature&&(h.inside_temp_entity=a.insideTemperature),a.outsideTemperature&&(h.outside_temp_entity=a.outsideTemperature),u&&(h.mileage_entity=u),a.securityDoorsAndWindows?.length>0&&(h.doors_windows_entities=a.securityDoorsAndWindows),a.chargingSwitches?.[0]&&(h.charge_switch_entity=a.chargingSwitches[0]),a.chargingButtons?.[0]&&(h.charge_button_entity=a.chargingButtons[0]),o&&(h.trunk_entity=o),l&&(h.wake_button_entity=l),h}function Ra(i,e){let t=fe(i,e),{vehicles:r,vehicleEntityIdSet:n}=be(e,i),a=Oe(e,i,n),s=r.length>0,c=[],d=[];for(let u of r){let h=u.slots;h.location&&e?.states?.[h.location]&&d.push(h.location),c.push({type:"grid",cards:[Na(e,u,{navigationPath:`vehicle_${u.slug}`,showDetails:!1})]})}let o=r.length===2?2:3;d.length>0&&c.push({type:"grid",column_span:o,cards:[te(x("vehicles.fleet_map",t),"mdi:map-marker-radius"),{type:"map",entities:d,aspect_ratio:"16:9",default_zoom:12,hours_to_show:24,grid_options:{columns:"full"}}]}),c.length===0&&c.push({type:"grid",cards:[Ce(x("vehicles.no_vehicles",t),"mdi:car-off")]});let l=ke(i,t,{hasEnergy:a,hasVehicles:s},o);return l&&c.push(l),{title:x("views.vehicles",t),path:"vehicles",icon:"mdi:car-electric",type:"sections",max_columns:o,sections:c}}function Pa(i,e,t){let r=fe(i,e),{vehicles:n,vehicleEntityIdSet:a}=be(e,i),s=Oe(e,i,a),c=n.length>0,d=n.find(w=>w.slug===t)||n[0];if(!d)return{title:x("views.vehicles",r),path:`vehicle_${t}`,subview:!0,back_path:`/${i.dashboard_path}/vehicles`,type:"sections",max_columns:3,sections:[{type:"grid",cards:[Ce(x("vehicles.no_vehicles",r),"mdi:car-off")]},ke(i,r,{hasEnergy:s,hasVehicles:c},3)].filter(Boolean)};let o=d.slots,l=[],u=!!(o.location&&e?.states?.[o.location]);l.push({type:"grid",column_span:u?1:2,cards:[Na(e,d,{showDetails:!0})]}),u&&l.push({type:"grid",column_span:1,cards:[{type:"map",entities:[o.location],aspect_ratio:"16:11",default_zoom:15,hours_to_show:24,grid_options:{columns:"full"}}]});let h=al(e,o),p=(o.chargingSensors||[]).filter(w=>Ma(e,w)),g=Ia(o),m=(o.batterySectionEntities||[]).filter(w=>w!==g&&Ma(e,w)),f=[te(x("vehicles.charging_control",r),"mdi:ev-station"),...o.chargingNumbers.map(w=>ee(e,w,{useEntityNameOnly:!0,inlineControl:!1,featuresPosition:"bottom",numericStyle:"slider",gridOptions:{columns:12}})),...o.chargingCoversAndLocks.map(w=>ee(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...p.map(w=>ee(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6},visibility:h})),...m.map(w=>ee(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}}))];f.length>1&&l.push({type:"grid",cards:f});let b=(o.climateControls||[]).filter(w=>!w.startsWith("button."));if(o.climate||b.length>0){let w=[te(x("vehicles.climate_and_comfort",r),"mdi:air-conditioner")];o.climate&&w.push(ee(e,o.climate,{useEntityNameOnly:!0,inlineControl:!0}));for(let k of b){let $=k.startsWith("select."),A=sl(e,k,d.name);w.push(ee(e,k,{name:A,compact:!$,featuresPosition:$?"bottom":void 0,gridOptions:{columns:6}}))}l.push({type:"grid",cards:w})}let y=[...o.securityLocks.filter(w=>w!==o.primaryLock),...o.securityCovers],v=(o.securityDoorsAndWindows||[]).map(w=>ee(e,w,{useEntityNameOnly:!0,compact:!0,color:"red",gridOptions:{columns:6},visibility:[$e(w,"on")]}));(y.length>0||v.length>0)&&l.push({type:"grid",cards:[te(x("vehicles.security_and_access",r),"mdi:car-door"),...y.map(w=>ee(e,w,{useEntityNameOnly:!0,compact:!0,gridOptions:{columns:6}})),...v]}),o.remoteButtons.length>0&&l.push({type:"grid",cards:[te(x("vehicles.remote_controls",r),"mdi:remote"),{type:"custom:mj-quick-launcher-card",layout:"grid",card_surface:!1,excluded_entities:i?.exclusions?.entities||[],items:o.remoteButtons.map(w=>({entity:w,name:La(e,w,d.name),color:"primary"})),grid_options:{columns:12}}]});let _=ke(i,r,{hasEnergy:s,hasVehicles:c},2);return _&&l.push(_),{title:d.name,path:`vehicle_${d.slug}`,icon:d.icon,subview:!0,back_path:`/${i.dashboard_path}/vehicles`,type:"sections",max_columns:2,dense_section_placement:!0,sections:l}}function ol(i,e){if(customElements.get(i))return;class t extends HTMLElement{static async generate(n,a){return e(n,a)}}customElements.define(i,t)}var ll=[["ll-strategy-dashboard-mj-home",(i,e)=>Gn(Re(i),e)],["ll-strategy-view-mj-home-home",(i,e)=>fa(Re(i),e)],["ll-strategy-view-mj-home-room",(i,e)=>_a(Re(i),e,i.area_id)],["ll-strategy-view-mj-home-energy",(i,e)=>ra(Re(i),e)],["ll-strategy-view-mj-home-vehicles",(i,e)=>Ra(Re(i),e)],["ll-strategy-view-mj-home-vehicle",(i,e)=>Pa(Re(i),e,i.vehicle_slug)],["ll-strategy-view-mj-home-more",(i,e)=>ba(Re(i),e)],["ll-strategy-view-mj-home-lights",(i,e)=>va(Re(i),e)],["ll-strategy-view-mj-home-climate",(i,e)=>wa(Re(i),e)],["ll-strategy-view-mj-home-media",(i,e)=>xa(Re(i),e)],["ll-strategy-view-mj-home-security",(i,e)=>ka(Re(i),e)],["ll-strategy-view-mj-home-sensors",(i,e)=>$a(Re(i),e)],["ll-strategy-view-mj-home-calendar",(i,e)=>Sa(Re(i),e)],["ll-strategy-view-mj-home-automations",(i,e)=>Ea(Re(i),e)],["ll-strategy-view-mj-home-weather",(i,e)=>Ca(Re(i),e)],["ll-strategy-view-mj-home-system",(i,e)=>Ta(Re(i),e)],["ll-strategy-view-mj-home-system-detail",(i,e)=>Aa(Re(i),e,i.detail_mode)]];for(let[i,e]of ll)ol(i,e);Dn();window.customStrategies=window.customStrategies||[];window.customStrategies.some(i=>i.type==="mj-home"&&i.strategyType==="dashboard")||window.customStrategies.push({type:"mj-home",strategyType:"dashboard",name:"MJ Home dashboard",description:"Unified, minimalist, registry-driven dashboard with native Tile-style cards and HA popups."});
