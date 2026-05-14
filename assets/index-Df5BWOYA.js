(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const e of document.querySelectorAll('link[rel="modulepreload"]'))o(e);new MutationObserver(e=>{for(const n of e)if(n.type==="childList")for(const i of n.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function a(e){const n={};return e.integrity&&(n.integrity=e.integrity),e.referrerPolicy&&(n.referrerPolicy=e.referrerPolicy),e.crossOrigin==="use-credentials"?n.credentials="include":e.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(e){if(e.ep)return;e.ep=!0;const n=a(e);fetch(e.href,n)}})();let E=null;const T=["Lun","Mar","Mié","Jue","Vie","Sab","Dom"];let r={startDate:new Date().toISOString().split("T")[0],plan:[p(1),p(2),p(3),p(4)],races:[],prs:[{distance:"400m",time:"",date:""},{distance:"1/2 milla",time:"",date:""},{distance:"1km",time:"",date:""},{distance:"1 milla",time:"",date:""},{distance:"5km",time:"",date:""},{distance:"10km",time:"",date:""},{distance:"21 km",time:"",date:""}]};function p(s){return{title:`MICRO ${s}`,days:T.map(t=>({name:t,type:"unknown",desc:""}))}}function J(){const s=localStorage.getItem("trainingPlanState");if(s)try{if(r=JSON.parse(s),!r.plan||!r.startDate)throw new Error("Invalid state");r.races||(r.races=[]),r.prs||(r.prs=[{distance:"400m",time:"",date:""},{distance:"1/2 milla",time:"",date:""},{distance:"1km",time:"",date:""},{distance:"1 milla",time:"",date:""},{distance:"5km",time:"",date:""},{distance:"10km",time:"",date:""},{distance:"21 km",time:"",date:""}])}catch{r={startDate:new Date().toISOString().split("T")[0],plan:[p(1),p(2),p(3),p(4)],races:[],prs:[{distance:"400m",time:"",date:""},{distance:"1/2 milla",time:"",date:""},{distance:"1km",time:"",date:""},{distance:"1 milla",time:"",date:""},{distance:"5km",time:"",date:""},{distance:"10km",time:"",date:""},{distance:"21 km",time:"",date:""}]},g()}else g()}function g(){localStorage.setItem("trainingPlanState",JSON.stringify(r))}function q(s){const t=s.toLowerCase();return t.includes("facil")||t.includes("fácil")?"facil":t.includes("fuerte")?"fuerte":t.includes("cross")?"cross":t.includes("intervalico")||t.includes("interválico")?"intervalico":t.includes("libre")?"libres":t.includes("progresivo")?"progresivos":t.includes("reg")?"reg":t.includes("descanso")?"descanso":"unknown"}const V=document.querySelectorAll(".view"),k=document.querySelectorAll(".nav-btn"),P=document.getElementById("start-date"),b=document.getElementById("month-summary"),$=document.getElementById("today-workout-content"),O=document.querySelector(".today-card"),N=document.getElementById("next-race-card"),G=document.getElementById("race-countdown-content"),K=document.getElementById("whatsapp-input"),X=document.getElementById("btn-process-whatsapp"),h=document.getElementById("editor-accordion"),_=document.getElementById("btn-clear-plan"),x=document.getElementById("races-list"),S=document.getElementById("new-race-date"),L=document.getElementById("new-race-name"),Q=document.getElementById("btn-add-race"),A=document.getElementById("records-vitrina"),M=document.getElementById("records-editor-list");k.forEach(s=>{s.addEventListener("click",t=>{const a=t.currentTarget,o=a.dataset.target;console.log("Clicked!",o),k.forEach(e=>e.classList.remove("active")),a.classList.add("active"),V.forEach(e=>e.classList.remove("active")),document.getElementById(o).classList.add("active")})});function w(){P.value=r.startDate,I(),H(),C(),Z(),z()}function j(s,t){if(!s)return"";const a=new Date(s+"T00:00:00");a.setDate(a.getDate()+t);const o=a.getDate().toString().padStart(2,"0"),e=(a.getMonth()+1).toString().padStart(2,"0");return`${o}/${e}`}function I(){b.innerHTML="";const s=new Date(r.startDate+"T00:00:00"),t=new Date,a=new Date(s.getFullYear(),s.getMonth(),s.getDate()),o=new Date(t.getFullYear(),t.getMonth(),t.getDate()),e=Math.floor((o-a)/(1e3*60*60*24)),n=e>=0&&e<28?Math.floor(e/7):-1,i=e>=0&&e<28?e%7:-1;r.plan.forEach((m,d)=>{const l=d===n,u=document.createElement("div");u.className=`micro-card ${l?"active-micro":""}`;const f=n===-1&&d<=1||d>=n&&d<=n+1;let y="";l?y=`
        <div class="micro-card-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; cursor: pointer;">
          <h4 style="margin: 0; color: var(--accent); font-weight: 700; font-size: 1rem;">${m.title}</h4>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span style="font-size: 0.65rem; background: var(--accent); color: white; padding: 0.2rem 0.6rem; border-radius: 999px; font-weight: 600; letter-spacing: 0.05em;">ACTUAL</span>
            <span class="micro-toggle-icon" style="color: var(--text-secondary); font-size: 0.8rem;">${f?"▲":"▼"}</span>
          </div>
        </div>`:y=`
        <div class="micro-card-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; cursor: pointer;">
          <h4 style="margin: 0; color: var(--text-secondary); font-size: 0.9rem;">${m.title}</h4>
          <span class="micro-toggle-icon" style="color: var(--text-secondary); font-size: 0.8rem;">${f?"▲":"▼"}</span>
        </div>`,u.innerHTML=y;const D=document.createElement("div");D.className=`micro-card-content ${f?"open":""}`,m.days.forEach((v,B)=>{const F=v.type==="unknown"?"":`bg-${v.type}`,W=d*7+B,Y=j(r.startDate,W),U=`
        <div class="day-item ${l&&B===i?"current-day":""}">
          <span class="day-name">${v.name} ${Y}</span>
          <span class="day-indicator ${F}"></span>
          <span class="day-desc ${v.type==="descanso"?"text-descanso":""}">${v.desc||"-"}</span>
        </div>
      `;D.innerHTML+=U}),u.appendChild(D),b.appendChild(u)}),b.querySelectorAll(".micro-card-header").forEach(m=>{m.addEventListener("click",()=>{const d=m.nextElementSibling;d.classList.toggle("open");const l=m.querySelector(".micro-toggle-icon");l&&(l.innerText=d.classList.contains("open")?"▲":"▼")})})}function H(){if(!r.startDate)return;const s=new Date(r.startDate+"T00:00:00"),t=new Date,a=new Date(s.getFullYear(),s.getMonth(),s.getDate()),e=new Date(t.getFullYear(),t.getMonth(),t.getDate())-a,n=Math.floor(e/(1e3*60*60*24));let i=-1,c=-1,m="Hoy";if(n<0)i=0,c=0,m="Próximo Entrenamiento";else if(n>=28){$.innerHTML='<p class="empty-state">Has completado este plan de 4 semanas. ¡Felicidades!</p>',O.className="today-card glass-panel border-top-unknown";return}else i=Math.floor(n/7),c=n%7,m="Entrenamiento de Hoy";const d=r.plan[i],l=d.days[c];if(document.querySelector(".today-card h2").innerText=m,O.className=`today-card glass-panel border-top-${l.type}`,!l.desc){$.innerHTML='<p class="empty-state">No hay entrenamiento configurado para este día.</p>';return}const u=new Date(a.getTime()+(i*7+c)*24*60*60*1e3).toLocaleDateString("es-ES",{weekday:"long",month:"short",day:"numeric"});$.innerHTML=`
    <div class="workout-display">
      <span class="date-badge">${d.title} - ${u}</span>
      <span class="workout-desc ${l.type==="descanso"?"text-descanso":""}">${l.desc}</span>
      <span class="type-badge bg-${l.type}">${l.type.toUpperCase()}</span>
    </div>
  `}function C(){x.innerHTML="",r.races.sort((a,o)=>new Date(a.date)-new Date(o.date)),r.races.length===0?x.innerHTML='<p class="text-secondary" style="font-size: 0.9rem; margin-bottom: 0.5rem;">No hay carreras configuradas.</p>':r.races.forEach((a,o)=>{const n=new Date(a.date+"T00:00:00").toLocaleDateString("es-ES",{day:"2-digit",month:"2-digit",year:"numeric"});x.innerHTML+=`
        <div style="display: flex; justify-content: space-between; background: rgba(0,0,0,0.2); padding: 0.5rem; border-radius: 6px; margin-bottom: 0.5rem; align-items: center;">
          <span><strong>${n}</strong> - ${a.name}</span>
          <button class="danger-btn" style="padding: 0.25rem 0.5rem; width: auto; font-size: 0.8rem;" onclick="deleteRace(${o})">X</button>
        </div>
      `}),E&&clearInterval(E);const s=new Date,t=r.races.filter(a=>new Date(a.date+"T23:59:59")>=s);if(t.length>0){const a=t[0],o=new Date(a.date+"T00:00:00");N.style.display="flex";const e=()=>{const c=o-new Date;if(c<=0)return"¡Hoy es la carrera! 🏃‍♂️🔥";const m=Math.floor(c/(1e3*60*60*24)).toString().padStart(2,"0"),d=Math.floor(c/(1e3*60*60)%24).toString().padStart(2,"0"),l=Math.floor(c/1e3/60%60).toString().padStart(2,"0"),u=Math.floor(c/1e3%60).toString().padStart(2,"0");return`
        <div class="countdown-clock">
          <div class="time-box"><span class="time-num">${m}</span><span class="time-label">DÍAS</span></div>
          <div class="time-sep">:</div>
          <div class="time-box"><span class="time-num">${d}</span><span class="time-label">HRS</span></div>
          <div class="time-sep">:</div>
          <div class="time-box"><span class="time-num">${l}</span><span class="time-label">MIN</span></div>
          <div class="time-sep">:</div>
          <div class="time-box"><span class="time-num">${u}</span><span class="time-label">SEG</span></div>
        </div>
      `},n=()=>{const i=document.getElementById("race-countdown-box");i&&(i.innerHTML=e())};G.innerHTML=`
      <div style="font-size: 1.2rem; font-weight: 800; color: var(--type-cross); margin-bottom: 0.2rem;">${a.name}</div>
      <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.3rem;">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
        ${o.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"})}
      </div>
      <div id="race-countdown-box">
        ${e()}
      </div>
    `,E=setInterval(n,1e3)}else N.style.display="none"}window.deleteRace=function(s){r.races.splice(s,1),g(),C()};function Z(){M.innerHTML="",r.prs.forEach((t,a)=>{M.innerHTML+=`
      <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
        <label style="width: 80px; font-weight: 600; font-size: 0.9rem; color: var(--text-primary);">${t.distance}</label>
        <input type="text" class="modern-input" placeholder="Ej: 19:45" style="flex: 1; min-width: 100px; padding: 0.5rem;" data-pr-index="${a}" data-field="time" value="${t.time}">
        <input type="date" class="modern-input" style="flex: 1; min-width: 120px; padding: 0.5rem;" data-pr-index="${a}" data-field="date" value="${t.date}">
      </div>
    `}),M.querySelectorAll("input").forEach(t=>{t.addEventListener("change",a=>{const o=a.target.dataset.prIndex,e=a.target.dataset.field;r.prs[o][e]=a.target.value,g(),R()})}),R()}function R(){A.innerHTML="",r.prs.forEach(s=>{const t=s.time&&s.time.trim()!=="";let a="-";s.date&&(a=new Date(s.date+"T00:00:00").toLocaleDateString("es-ES",{day:"2-digit",month:"2-digit",year:"2-digit"})),A.innerHTML+=`
      <div class="record-card ${t?"has-record":""}">
        <div class="record-distance">${s.distance}</div>
        <div class="record-time">${t?s.time:"No registrado"}</div>
        <div class="record-date">${t?a:"-"}</div>
      </div>
    `})}function z(){h.innerHTML="";const s=["unknown","facil","fuerte","cross","intervalico","libres","progresivos","reg","descanso"];r.plan.forEach((e,n)=>{const i=document.createElement("div");i.className="editor-micro";let c="";e.days.forEach((m,d)=>{let l=s.map(y=>`<option value="${y}" ${m.type===y?"selected":""}>${y.toUpperCase()}</option>`).join("");const u=n*7+d,f=j(r.startDate,u);c+=`
        <div class="editor-day">
          <label style="width: auto; min-width: 80px; white-space: nowrap;">${m.name} ${f}</label>
          <select data-m="${n}" data-d="${d}" class="editor-type">
            ${l}
          </select>
          <input type="text" data-m="${n}" data-d="${d}" class="editor-desc" value="${m.desc}" placeholder="Ej: 40 min reg" />
        </div>
      `}),i.innerHTML=`
      <div class="editor-micro-header">
        <span>${e.title}</span>
        <span>▼</span>
      </div>
      <div class="editor-micro-content">
        ${c}
      </div>
    `,h.appendChild(i)}),h.querySelectorAll(".editor-micro-header").forEach(e=>{e.addEventListener("click",()=>{const n=e.nextElementSibling;n.classList.toggle("open"),e.querySelector("span:last-child").innerText=n.classList.contains("open")?"▲":"▼"})});const a=h.querySelectorAll(".editor-type"),o=h.querySelectorAll(".editor-desc");a.forEach(e=>{e.addEventListener("change",n=>{const i=n.target.dataset.m,c=n.target.dataset.d;r.plan[i].days[c].type=n.target.value,g(),I(),H()})}),o.forEach(e=>{e.addEventListener("input",n=>{const i=n.target.dataset.m,c=n.target.dataset.d;r.plan[i].days[c].desc=n.target.value,r.plan[i].days[c].type==="unknown"&&n.target.value.length>3&&(r.plan[i].days[c].type=q(n.target.value),z()),g(),I(),H()})})}Q.addEventListener("click",()=>{if(!S.value||!L.value){alert("Por favor ingresa fecha y nombre de la carrera.");return}r.races.push({date:S.value,name:L.value}),S.value="",L.value="",g(),C()});P.addEventListener("change",s=>{r.startDate=s.target.value,g(),w()});_.addEventListener("click",()=>{confirm("¿Estás seguro de que quieres borrar todo el plan?")&&(r.plan=[p(1),p(2),p(3),p(4)],g(),w())});X.addEventListener("click",()=>{const s=K.value;if(!s){alert("Pega el texto de WhatsApp primero.");return}ee(s),g(),w(),alert("¡Plan importado con éxito!"),k[0].click()});function ee(s){r.plan=[p(1),p(2),p(3),p(4)];const t=s.split(`
`).map(o=>o.trim()).filter(o=>o.length>0);let a=-1;for(let o=0;o<t.length;o++){const e=t[o],n=e.match(/MICRO\s*(\d+)/i);if(n){a=parseInt(n[1])-1;continue}if(a>=0&&a<4)for(let i=0;i<T.length;i++){const c=T[i],m=new RegExp(`^\\*?${c}\\*?:?\\s*(.*)$`,"i"),d=e.match(m);if(d){const l=d[1].replace(/^\*|\*$/g,"").trim();r.plan[a].days[i].desc=l,r.plan[a].days[i].type=q(l);break}}}}J();w();
