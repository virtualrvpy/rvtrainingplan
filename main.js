// Initial State
let countdownInterval = null;
const DAY_NAMES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sab', 'Dom'];

import { db, ref, set, onValue } from './firebase.js';

const DB_PATH = 'userState_rodrigo'; // Unique path for this user

let appState = {
  startDate: new Date().toISOString().split('T')[0],
  plan: [
    // 4 Micros, 7 Days each
    createEmptyMicro(1),
    createEmptyMicro(2),
    createEmptyMicro(3),
    createEmptyMicro(4)
  ],
  races: [],
  prs: [
    { distance: '400m', time: '', date: '' },
    { distance: '1/2 milla', time: '', date: '' },
    { distance: '1km', time: '', date: '' },
    { distance: '1 milla', time: '', date: '' },
    { distance: '5km', time: '', date: '' },
    { distance: '10km', time: '', date: '' },
    { distance: '21 km', time: '', date: '' }
  ]
};

function createEmptyMicro(num) {
  return {
    title: `MICRO ${num}`,
    days: DAY_NAMES.map(name => ({
      name,
      type: 'unknown',
      desc: ''
    }))
  };
}

function saveState() {
  set(ref(db, DB_PATH), appState);
}

function loadState() {
  const stateRef = ref(db, DB_PATH);
  
  onValue(stateRef, (snapshot) => {
    const data = snapshot.val();
    
    // Hide loading overlay smoothly
    const overlay = document.getElementById('loading-overlay');
    const appContainer = document.getElementById('app');
    if (overlay && overlay.style.display !== 'none') {
      overlay.style.opacity = '0';
      setTimeout(() => overlay.style.display = 'none', 300);
      if (appContainer) appContainer.style.opacity = '1';
    }

    if (data) {
      try {
        appState = data;
        if (!appState.plan || !appState.startDate) throw new Error("Invalid state");
        if (!appState.races) appState.races = [];
        if (!appState.prs) {
          appState.prs = [
            { distance: '400m', time: '', date: '' },
            { distance: '1/2 milla', time: '', date: '' },
            { distance: '1km', time: '', date: '' },
            { distance: '1 milla', time: '', date: '' },
            { distance: '5km', time: '', date: '' },
            { distance: '10km', time: '', date: '' },
            { distance: '21 km', time: '', date: '' }
          ];
        }
      } catch (e) {
        console.error("Error cargando estado:", e);
        initializeEmptyState();
      }
    } else {
      initializeEmptyState();
    }
    
    updateUI();
  });
}

function initializeEmptyState() {
  appState = {
    startDate: new Date().toISOString().split('T')[0],
    plan: [createEmptyMicro(1), createEmptyMicro(2), createEmptyMicro(3), createEmptyMicro(4)],
    races: [],
    prs: [
      { distance: '400m', time: '', date: '' },
      { distance: '1/2 milla', time: '', date: '' },
      { distance: '1km', time: '', date: '' },
      { distance: '1 milla', time: '', date: '' },
      { distance: '5km', time: '', date: '' },
      { distance: '10km', time: '', date: '' },
      { distance: '21 km', time: '', date: '' }
    ]
  };
  saveState();
}

// Map description to type
function detectType(desc) {
  const lowerDesc = desc.toLowerCase();
  if (lowerDesc.includes('facil') || lowerDesc.includes('fácil')) return 'facil';
  if (lowerDesc.includes('fuerte')) return 'fuerte';
  if (lowerDesc.includes('cross')) return 'cross';
  if (lowerDesc.includes('intervalico') || lowerDesc.includes('interválico')) return 'intervalico';
  if (lowerDesc.includes('libre')) return 'libres';
  if (lowerDesc.includes('progresivo')) return 'progresivos';
  if (lowerDesc.includes('reg')) return 'reg';
  if (lowerDesc.includes('descanso')) return 'descanso';
  return 'unknown';
}

// DOM Elements
const views = document.querySelectorAll('.view');
const navBtns = document.querySelectorAll('.nav-btn');
const startDateInput = document.getElementById('start-date');
const monthSummary = document.getElementById('month-summary');
const todayWorkoutContent = document.getElementById('today-workout-content');
const todayCard = document.querySelector('.today-card');
const nextRaceCard = document.getElementById('next-race-card');
const raceCountdownContent = document.getElementById('race-countdown-content');
const whatsappInput = document.getElementById('whatsapp-input');
const btnProcessWhatsapp = document.getElementById('btn-process-whatsapp');
const editorAccordion = document.getElementById('editor-accordion');
const btnClearPlan = document.getElementById('btn-clear-plan');
const racesList = document.getElementById('races-list');
const newRaceDate = document.getElementById('new-race-date');
const newRaceName = document.getElementById('new-race-name');
const btnAddRace = document.getElementById('btn-add-race');
const recordsVitrina = document.getElementById('records-vitrina');
const recordsEditorList = document.getElementById('records-editor-list');

// Navigation
navBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    const targetBtn = e.currentTarget;
    const targetId = targetBtn.dataset.target;
    console.log('Clicked!', targetId);
    
    navBtns.forEach(b => b.classList.remove('active'));
    targetBtn.classList.add('active');
    
    views.forEach(v => v.classList.remove('active'));
    document.getElementById(targetId).classList.add('active');
  });
});

// Update UI
function updateUI() {
  startDateInput.value = appState.startDate;
  renderMonthSummary();
  renderTodayWorkout();
  renderRaces();
  renderRecords();
  renderEditor();
}

function getFormattedDate(startString, daysDiff) {
  if (!startString) return '';
  const start = new Date(startString + 'T00:00:00');
  start.setDate(start.getDate() + daysDiff);
  const day = start.getDate().toString().padStart(2, '0');
  const month = (start.getMonth() + 1).toString().padStart(2, '0');
  return `${day}/${month}`;
}

function renderMonthSummary() {
  monthSummary.innerHTML = '';
  
  const start = new Date(appState.startDate + 'T00:00:00');
  const now = new Date();
  const startDate = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((nowDate - startDate) / (1000 * 60 * 60 * 24));
  
  const currentMicroIndex = (diffDays >= 0 && diffDays < 28) ? Math.floor(diffDays / 7) : -1;
  const currentDayIndex = (diffDays >= 0 && diffDays < 28) ? diffDays % 7 : -1;

  appState.plan.forEach((micro, mIndex) => {
    const isCurrentMicro = mIndex === currentMicroIndex;
    const card = document.createElement('div');
    card.className = `micro-card ${isCurrentMicro ? 'active-micro' : ''}`;
    
    const isOpen = (currentMicroIndex === -1 && mIndex <= 1) || (mIndex >= currentMicroIndex && mIndex <= currentMicroIndex + 1);
    
    let titleHtml = '';
    if (isCurrentMicro) {
      titleHtml = `
        <div class="micro-card-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; cursor: pointer;">
          <h4 style="margin: 0; color: var(--accent); font-weight: 700; font-size: 1rem;">${micro.title}</h4>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span style="font-size: 0.65rem; background: var(--accent); color: white; padding: 0.2rem 0.6rem; border-radius: 999px; font-weight: 600; letter-spacing: 0.05em;">ACTUAL</span>
            <span class="micro-toggle-icon" style="color: var(--text-secondary); font-size: 0.8rem;">${isOpen ? '▲' : '▼'}</span>
          </div>
        </div>`;
    } else {
      titleHtml = `
        <div class="micro-card-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; cursor: pointer;">
          <h4 style="margin: 0; color: var(--text-secondary); font-size: 0.9rem;">${micro.title}</h4>
          <span class="micro-toggle-icon" style="color: var(--text-secondary); font-size: 0.8rem;">${isOpen ? '▲' : '▼'}</span>
        </div>`;
    }
    
    card.innerHTML = titleHtml;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = `micro-card-content ${isOpen ? 'open' : ''}`;
    
    micro.days.forEach((day, dIndex) => {
      const typeDisplay = day.type === 'unknown' ? '' : `bg-${day.type}`;
      const dayDiffDays = (mIndex * 7) + dIndex;
      const dateStr = getFormattedDate(appState.startDate, dayDiffDays);
      const isCurrentDay = isCurrentMicro && (dIndex === currentDayIndex);
      
      const dayHtml = `
        <div class="day-item ${isCurrentDay ? 'current-day' : ''}">
          <span class="day-name">${day.name} ${dateStr}</span>
          <span class="day-indicator ${typeDisplay}"></span>
          <span class="day-desc ${day.type === 'descanso' ? 'text-descanso' : ''}">${day.desc || '-'}</span>
        </div>
      `;
      contentDiv.innerHTML += dayHtml;
    });
    
    card.appendChild(contentDiv);
    monthSummary.appendChild(card);
  });
  
  // Accordion logic for Dashboard
  const headers = monthSummary.querySelectorAll('.micro-card-header');
  headers.forEach(header => {
    header.addEventListener('click', () => {
      const content = header.nextElementSibling;
      content.classList.toggle('open');
      const icon = header.querySelector('.micro-toggle-icon');
      if (icon) {
        icon.innerText = content.classList.contains('open') ? '▲' : '▼';
      }
    });
  });
}

function renderTodayWorkout() {
  if (!appState.startDate) return;
  
  const start = new Date(appState.startDate + 'T00:00:00');
  const now = new Date();
  
  // Strip time for comparison
  const startDate = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  // Calculate difference in days
  const diffTime = nowDate - startDate;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  let targetMicroIndex = -1;
  let targetDayIndex = -1;
  let label = "Hoy";
  
  // If plan hasn't started yet, show first workout
  if (diffDays < 0) {
    targetMicroIndex = 0;
    targetDayIndex = 0;
    label = "Próximo Entrenamiento";
  } else if (diffDays >= 28) {
    // Plan finished
    todayWorkoutContent.innerHTML = `<p class="empty-state">Has completado este plan de 4 semanas. ¡Felicidades!</p>`;
    todayCard.className = 'today-card glass-panel border-top-unknown';
    return;
  } else {
    // Current plan
    targetMicroIndex = Math.floor(diffDays / 7);
    targetDayIndex = diffDays % 7;
    label = "Entrenamiento de Hoy";
  }
  
  const micro = appState.plan[targetMicroIndex];
  const day = micro.days[targetDayIndex];
  
  // Update Header title
  document.querySelector('.today-card h2').innerText = label;
  
  // Update Colors
  todayCard.className = `today-card glass-panel border-top-${day.type}`;
  
  if (!day.desc) {
    todayWorkoutContent.innerHTML = `<p class="empty-state">No hay entrenamiento configurado para este día.</p>`;
    return;
  }

  const dateString = new Date(startDate.getTime() + ((targetMicroIndex * 7 + targetDayIndex) * 24 * 60 * 60 * 1000)).toLocaleDateString('es-ES', { weekday: 'long', month: 'short', day: 'numeric' });

  todayWorkoutContent.innerHTML = `
    <div class="workout-display">
      <span class="date-badge">${micro.title} - ${dateString}</span>
      <span class="workout-desc ${day.type === 'descanso' ? 'text-descanso' : ''}">${day.desc}</span>
      <span class="type-badge bg-${day.type}">${day.type.toUpperCase()}</span>
    </div>
  `;
}

function renderRaces() {
  // Render Editor Races
  racesList.innerHTML = '';
  appState.races.sort((a, b) => new Date(a.date) - new Date(b.date));
  
  if (appState.races.length === 0) {
    racesList.innerHTML = '<p class="text-secondary" style="font-size: 0.9rem; margin-bottom: 0.5rem;">No hay carreras configuradas.</p>';
  } else {
    appState.races.forEach((race, i) => {
      const raceDateObj = new Date(race.date + 'T00:00:00');
      const formattedDate = raceDateObj.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
      racesList.innerHTML += `
        <div style="display: flex; justify-content: space-between; background: rgba(0,0,0,0.2); padding: 0.5rem; border-radius: 6px; margin-bottom: 0.5rem; align-items: center;">
          <span><strong>${formattedDate}</strong> - ${race.name}</span>
          <button class="danger-btn" style="padding: 0.25rem 0.5rem; width: auto; font-size: 0.8rem;" onclick="deleteRace(${i})">X</button>
        </div>
      `;
    });
  }

  // Render Dashboard Next Race
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }

  const now = new Date();
  const futureRaces = appState.races.filter(r => {
    const endOfDay = new Date(r.date + 'T23:59:59');
    return endOfDay >= now;
  });

  if (futureRaces.length > 0) {
    const nextRace = futureRaces[0];
    const raceDateObj = new Date(nextRace.date + 'T00:00:00'); // Race starts at midnight for countdown
    
    nextRaceCard.style.display = 'flex'; // Changed to flex for proper layout
    
    const renderCountdownText = () => {
      const currentTime = new Date();
      const diffTime = raceDateObj - currentTime;
      
      if (diffTime <= 0) {
        return '¡Hoy es la carrera! 🏃‍♂️🔥';
      }
      
      const d = Math.floor(diffTime / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
      const h = Math.floor((diffTime / (1000 * 60 * 60)) % 24).toString().padStart(2, '0');
      const m = Math.floor((diffTime / 1000 / 60) % 60).toString().padStart(2, '0');
      const s = Math.floor((diffTime / 1000) % 60).toString().padStart(2, '0');
      
      return `
        <div class="countdown-clock">
          <div class="time-box"><span class="time-num">${d}</span><span class="time-label">DÍAS</span></div>
          <div class="time-sep">:</div>
          <div class="time-box"><span class="time-num">${h}</span><span class="time-label">HRS</span></div>
          <div class="time-sep">:</div>
          <div class="time-box"><span class="time-num">${m}</span><span class="time-label">MIN</span></div>
          <div class="time-sep">:</div>
          <div class="time-box"><span class="time-num">${s}</span><span class="time-label">SEG</span></div>
        </div>
      `;
    };

    const updateCountdown = () => {
      const countdownBox = document.getElementById('race-countdown-box');
      if (countdownBox) {
        countdownBox.innerHTML = renderCountdownText();
      }
    };

    raceCountdownContent.innerHTML = `
      <div style="font-size: 1.2rem; font-weight: 800; color: var(--type-cross); margin-bottom: 0.2rem;">${nextRace.name}</div>
      <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.3rem;">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
        ${raceDateObj.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
      </div>
      <div id="race-countdown-box">
        ${renderCountdownText()}
      </div>
    `;
    
    countdownInterval = setInterval(updateCountdown, 1000);
  } else {
    nextRaceCard.style.display = 'none';
  }
}

window.deleteRace = function(index) {
  appState.races.splice(index, 1);
  saveState();
  renderRaces();
};

function renderRecords() {
  // 1. Render Editor List
  recordsEditorList.innerHTML = '';
  appState.prs.forEach((pr, i) => {
    recordsEditorList.innerHTML += `
      <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
        <label style="width: 80px; font-weight: 600; font-size: 0.9rem; color: var(--text-primary);">${pr.distance}</label>
        <input type="text" class="modern-input" placeholder="Ej: 19:45" style="flex: 1; min-width: 100px; padding: 0.5rem;" data-pr-index="${i}" data-field="time" value="${pr.time}">
        <input type="date" class="modern-input" style="flex: 1; min-width: 120px; padding: 0.5rem;" data-pr-index="${i}" data-field="date" value="${pr.date}">
      </div>
    `;
  });

  // Attach listeners
  const prInputs = recordsEditorList.querySelectorAll('input');
  prInputs.forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = e.target.dataset.prIndex;
      const field = e.target.dataset.field;
      appState.prs[idx][field] = e.target.value;
      saveState();
      renderRecordsVitrina();
    });
  });

  renderRecordsVitrina();
}

function renderRecordsVitrina() {
  recordsVitrina.innerHTML = '';
  appState.prs.forEach(pr => {
    const hasRecord = pr.time && pr.time.trim() !== '';
    let dateStr = '-';
    if (pr.date) {
      const d = new Date(pr.date + 'T00:00:00');
      dateStr = d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' });
    }
    
    recordsVitrina.innerHTML += `
      <div class="record-card ${hasRecord ? 'has-record' : ''}">
        <div class="record-distance">${pr.distance}</div>
        <div class="record-time">${hasRecord ? pr.time : 'No registrado'}</div>
        <div class="record-date">${hasRecord ? dateStr : '-'}</div>
      </div>
    `;
  });
}

function renderEditor() {
  editorAccordion.innerHTML = '';
  const types = ['unknown', 'facil', 'fuerte', 'cross', 'intervalico', 'libres', 'progresivos', 'reg', 'descanso'];
  
  appState.plan.forEach((micro, mIndex) => {
    const microDiv = document.createElement('div');
    microDiv.className = 'editor-micro';
    
    let daysHtml = '';
    micro.days.forEach((day, dIndex) => {
      let optionsHtml = types.map(t => `<option value="${t}" ${day.type === t ? 'selected' : ''}>${t.toUpperCase()}</option>`).join('');
      const diffDays = (mIndex * 7) + dIndex;
      const dateStr = getFormattedDate(appState.startDate, diffDays);
      
      daysHtml += `
        <div class="editor-day">
          <label style="width: auto; min-width: 80px; white-space: nowrap;">${day.name} ${dateStr}</label>
          <select data-m="${mIndex}" data-d="${dIndex}" class="editor-type">
            ${optionsHtml}
          </select>
          <input type="text" data-m="${mIndex}" data-d="${dIndex}" class="editor-desc" value="${day.desc}" placeholder="Ej: 40 min reg" />
        </div>
      `;
    });
    
    microDiv.innerHTML = `
      <div class="editor-micro-header">
        <span>${micro.title}</span>
        <span>▼</span>
      </div>
      <div class="editor-micro-content">
        ${daysHtml}
      </div>
    `;
    
    editorAccordion.appendChild(microDiv);
  });
  
  // Accordion logic
  const headers = editorAccordion.querySelectorAll('.editor-micro-header');
  headers.forEach(header => {
    header.addEventListener('click', () => {
      const content = header.nextElementSibling;
      content.classList.toggle('open');
      header.querySelector('span:last-child').innerText = content.classList.contains('open') ? '▲' : '▼';
    });
  });
  
  // Inputs logic
  const selects = editorAccordion.querySelectorAll('.editor-type');
  const inputs = editorAccordion.querySelectorAll('.editor-desc');
  
  selects.forEach(select => {
    select.addEventListener('change', (e) => {
      const m = e.target.dataset.m;
      const d = e.target.dataset.d;
      appState.plan[m].days[d].type = e.target.value;
      saveState();
      renderMonthSummary();
      renderTodayWorkout();
    });
  });
  
  inputs.forEach(input => {
    input.addEventListener('input', (e) => {
      const m = e.target.dataset.m;
      const d = e.target.dataset.d;
      appState.plan[m].days[d].desc = e.target.value;
      // Auto-detect type if it was unknown
      if (appState.plan[m].days[d].type === 'unknown' && e.target.value.length > 3) {
         appState.plan[m].days[d].type = detectType(e.target.value);
         renderEditor(); // re-render to update select
      }
      saveState();
      renderMonthSummary();
      renderTodayWorkout();
    });
  });
}

// Handlers
btnAddRace.addEventListener('click', () => {
  if (!newRaceDate.value || !newRaceName.value) {
    alert('Por favor ingresa fecha y nombre de la carrera.');
    return;
  }
  appState.races.push({
    date: newRaceDate.value,
    name: newRaceName.value
  });
  newRaceDate.value = '';
  newRaceName.value = '';
  saveState();
  renderRaces();
});

startDateInput.addEventListener('change', (e) => {
  appState.startDate = e.target.value;
  saveState();
  updateUI(); // Re-render everything to update dates
});

btnClearPlan.addEventListener('click', () => {
  if (confirm('¿Estás seguro de que quieres borrar todo el plan?')) {
    appState.plan = [
      createEmptyMicro(1),
      createEmptyMicro(2),
      createEmptyMicro(3),
      createEmptyMicro(4)
    ];
    saveState();
    updateUI();
  }
});

btnProcessWhatsapp.addEventListener('click', () => {
  const text = whatsappInput.value;
  if (!text) {
    alert('Pega el texto de WhatsApp primero.');
    return;
  }
  
  parseWhatsappPlan(text);
  saveState();
  updateUI();
  alert('¡Plan importado con éxito!');
  
  // Switch to dashboard
  navBtns[0].click();
});

function parseWhatsappPlan(text) {
  // Reset plan
  appState.plan = [
    createEmptyMicro(1),
    createEmptyMicro(2),
    createEmptyMicro(3),
    createEmptyMicro(4)
  ];
  
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  let currentMicro = -1;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Detect micro
    const microMatch = line.match(/MICRO\s*(\d+)/i);
    if (microMatch) {
      currentMicro = parseInt(microMatch[1]) - 1;
      continue;
    }
    
    if (currentMicro >= 0 && currentMicro < 4) {
      // Detect day
      for (let d = 0; d < DAY_NAMES.length; d++) {
        const dayName = DAY_NAMES[d];
        // Match day Name followed by colon or space, then description
        // e.g. "Lun: (Intervalico a definir)" or "Mar: 40 min reg"
        // Also handle cases where WhatsApp uses markdown like *Lun:*
        const regex = new RegExp(`^\\*?${dayName}\\*?:?\\s*(.*)$`, 'i');
        const match = line.match(regex);
        
        if (match) {
           const desc = match[1].replace(/^\*|\*$/g, '').trim(); // clean up any trailing/leading stars
           appState.plan[currentMicro].days[d].desc = desc;
           appState.plan[currentMicro].days[d].type = detectType(desc);
           break;
        }
      }
    }
  }
}

// Init
loadState();
updateUI();
