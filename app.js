// Loaded from mockData.js globally

// Application State
let state = {
  students: [],
  activities: [],
  seatMap: {}, // Desk number (1-24) -> Student ID
  selectedDate: '',
  currentTab: 'dashboard',
  searchQuery: '',
  filterGender: 'all',
  filterStatus: 'active'
};

// SVG Icons used dynamically
const icons = {
  plus: `<svg stroke="currentColor" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>`,
  minus: `<svg stroke="currentColor" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/></svg>`,
  trash: `<svg stroke="currentColor" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>`,
  edit: `<svg stroke="currentColor" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>`,
  star: `<svg stroke="currentColor" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.907c.961 0 1.36 1.24.588 1.81l-3.97 2.883a1 1 0 00-.364 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.971-2.883a1 1 0 00-1.175 0l-3.97 2.883c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.364-1.118l-3.97-2.883c-.77-.57-.37-1.81.588-1.81h4.907a1 1 0 00.95-.69l1.519-4.674z"/></svg>`
};

// Color gradients for auto-assigning avatars
const avatarGradients = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #ff758c 0%, #ff7eb3 100%)",
  "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
  "linear-gradient(135deg, #f857a6 0%, #ff5858 100%)",
  "linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)",
  "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)",
  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  "linear-gradient(135deg, #30cfd0 0%, #330867 100%)",
  "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
  "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)",
  "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
  "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
  "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)"
];

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
  initDate();
  loadData();
  setupNavigation();
  setupEventListeners();
  navigate(state.currentTab);
  
  // Render application values
  updateCurrentDateDisplay();
});

// Set default date to local today
function initDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  state.selectedDate = `${year}-${month}-${day}`;
  
  const dateInput = document.getElementById('attendance-date');
  if (dateInput) {
    dateInput.value = state.selectedDate;
  }
}

// Load from LocalStorage or fallback to MockData
function loadData() {
  const storedStudents = localStorage.getItem('classroom_students');
  const storedSeatMap = localStorage.getItem('classroom_seatmap');
  const storedActivities = localStorage.getItem('classroom_activities');
  
  if (storedStudents) {
    state.students = JSON.parse(storedStudents);
  } else {
    state.students = [...(window.mockStudents || [])];
    saveStudents();
  }
  
  if (storedSeatMap) {
    state.seatMap = JSON.parse(storedSeatMap);
  } else {
    // Generate default seat map matching student numbers to desks 1-15
    state.students.forEach(std => {
      if (std.number <= 24) {
        state.seatMap[std.number] = std.id;
      }
    });
    saveSeatMap();
  }
  
  if (storedActivities) {
    state.activities = JSON.parse(storedActivities);
  } else {
    // Generate some initial activities
    state.activities = [
      { type: 'system', text: 'ระบบถูกริเริ่มพร้อมใช้งานกับชั้นเรียนตัวอย่าง', time: new Date().toISOString() },
      { type: 'points', text: 'นายยศกร ใจดี (ภูมิ) ได้รับการบันทึกคะแนนจิตพิสัย +5 คะแนน', time: new Date(Date.now() - 3600000).toISOString() },
      { type: 'attendance', text: 'เช็คชื่อนักเรียนประจำวันที่ ' + formatThaiDate(state.selectedDate) + ' เรียบร้อยแล้ว', time: new Date(Date.now() - 7200000).toISOString() }
    ];
    saveActivities();
  }
}

// Save helpers
function saveStudents() {
  localStorage.setItem('classroom_students', JSON.stringify(state.students));
}

function saveSeatMap() {
  localStorage.setItem('classroom_seatmap', JSON.stringify(state.seatMap));
}

function saveActivities() {
  localStorage.setItem('classroom_activities', JSON.stringify(state.activities.slice(0, 50))); // Keep last 50
}

// Add activity log
function logActivity(type, text) {
  const newActivity = {
    type,
    text,
    time: new Date().toISOString()
  };
  state.activities.unshift(newActivity);
  saveActivities();
  if (state.currentTab === 'dashboard') {
    renderDashboard();
  }
}

// Set up navigation tab links
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = item.getAttribute('data-tab');
      navigate(tabId);
    });
  });
}

function navigate(tabId) {
  state.currentTab = tabId;
  
  // Update sidebar active class
  document.querySelectorAll('.nav-item').forEach(item => {
    if (item.getAttribute('data-tab') === tabId) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
  
  // Show active section
  document.querySelectorAll('.page-section').forEach(section => {
    if (section.id === `${tabId}-section`) {
      section.classList.add('active');
    } else {
      section.classList.remove('active');
    }
  });
  
  // Render tab-specific content
  switch (tabId) {
    case 'dashboard':
      renderDashboard();
      break;
    case 'directory':
      renderDirectory();
      break;
    case 'attendance':
      renderAttendance();
      break;
    case 'behavior':
      renderBehavior();
      break;
    case 'seatmap':
      renderSeatMap();
      break;
    case 'settings':
      // Settings doesn't need dynamic scripting unless importing
      break;
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Directory Search and Filter
  const searchInput = document.getElementById('search-student');
  const genderFilter = document.getElementById('filter-gender');
  const statusFilter = document.getElementById('filter-status');
  
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderDirectory();
    });
  }
  if (genderFilter) {
    genderFilter.addEventListener('change', (e) => {
      state.filterGender = e.target.value;
      renderDirectory();
    });
  }
  if (statusFilter) {
    statusFilter.addEventListener('change', (e) => {
      state.filterStatus = e.target.value;
      renderDirectory();
    });
  }

  // Attendance Date Change
  const attendanceDate = document.getElementById('attendance-date');
  if (attendanceDate) {
    attendanceDate.addEventListener('change', (e) => {
      state.selectedDate = e.target.value;
      renderAttendance();
      updateCurrentDateDisplay();
    });
  }

  // Modals close button
  document.querySelectorAll('.modal-close, .btn-close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
      closeAllModals();
    });
  });

  // Modal Student Photo upload
  const fileInput = document.getElementById('student-photo');
  const previewBox = document.getElementById('photo-preview');
  if (fileInput && previewBox) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          previewBox.style.backgroundImage = `url(${event.target.result})`;
          previewBox.textContent = '';
          previewBox.dataset.image = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Student Form Submit
  const studentForm = document.getElementById('student-form');
  if (studentForm) {
    studentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleStudentFormSubmit();
    });
  }

  // Behavior Form Submit
  const behaviorForm = document.getElementById('behavior-form');
  if (behaviorForm) {
    behaviorForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleBehaviorFormSubmit();
    });
  }

  // Backup and Restore Actions
  const btnExport = document.getElementById('btn-export');
  const fileImport = document.getElementById('file-import');
  const btnReset = document.getElementById('btn-reset');

  if (btnExport) {
    btnExport.addEventListener('click', exportData);
  }
  if (fileImport) {
    fileImport.addEventListener('change', importData);
  }
  if (btnReset) {
    btnReset.addEventListener('click', resetSystem);
  }
}

// ----------------------------------------------------
// TAB RENDERING FUNCTIONS
// ----------------------------------------------------

function renderDashboard() {
  const activeStudents = state.students.filter(s => s.status === 'active');
  const totalCount = activeStudents.length;
  const boysCount = activeStudents.filter(s => s.gender === 'male').length;
  const girlsCount = activeStudents.filter(s => s.gender === 'female').length;
  
  // Attendance calculations for selected date
  let presentCount = 0;
  let lateCount = 0;
  let absentCount = 0;
  let sickCount = 0;
  let uncheckedCount = 0;
  
  activeStudents.forEach(s => {
    const status = s.attendance[state.selectedDate];
    if (status === 'present') presentCount++;
    else if (status === 'late') lateCount++;
    else if (status === 'absent') absentCount++;
    else if (status === 'sick') sickCount++;
    else uncheckedCount++;
  });
  
  // Average Classroom points
  const totalPoints = activeStudents.reduce((sum, s) => sum + s.points, 0);
  const avgPoints = totalCount > 0 ? Math.round(totalPoints / totalCount) : 0;
  
  // Render Dashboard Cards
  document.getElementById('dash-total-students').textContent = totalCount;
  document.getElementById('dash-gender-ratio').textContent = `ชาย ${boysCount} / หญิง ${girlsCount}`;
  document.getElementById('dash-avg-points').textContent = avgPoints;
  
  const attendanceRate = totalCount > 0 ? Math.round(((presentCount + lateCount) / totalCount) * 100) : 0;
  document.getElementById('dash-attendance-rate').textContent = `${attendanceRate}%`;

  // Draw Attendance Chart using pure Javascript and CSS heights
  const bars = {
    'bar-present': presentCount,
    'bar-late': lateCount,
    'bar-absent': absentCount,
    'bar-sick': sickCount
  };
  
  const maxVal = Math.max(totalCount, 1);
  for (const [id, val] of Object.entries(bars)) {
    const el = document.getElementById(id);
    if (el) {
      const heightPercent = Math.max((val / maxVal) * 100, 5); // at least 5% visual bar height
      el.style.height = `${heightPercent}%`;
      el.setAttribute('data-val', `${val} คน`);
    }
  }

  // Render recent activities
  const activityListEl = document.getElementById('dashboard-activities');
  if (activityListEl) {
    activityListEl.innerHTML = '';
    
    if (state.activities.length === 0) {
      activityListEl.innerHTML = `<div class="activity-text text-muted" style="padding: 1rem; text-align: center;">ไม่มีกิจกรรมล่าสุด</div>`;
      return;
    }
    
    state.activities.slice(0, 10).forEach(act => {
      let markerClass = 'info';
      if (act.type === 'points') markerClass = 'success';
      if (act.type === 'attendance') markerClass = 'warning';
      if (act.type === 'system') markerClass = 'info';
      
      const timeStr = formatRelativeTime(act.time);
      
      const item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML = `
        <span class="activity-marker ${markerClass}"></span>
        <div class="activity-details">
          <span class="activity-text">${act.text}</span>
          <span class="activity-time">${timeStr}</span>
        </div>
      `;
      activityListEl.appendChild(item);
    });
  }
}

function renderDirectory() {
  const tableBody = document.querySelector('#student-table-body');
  if (!tableBody) return;
  
  tableBody.innerHTML = '';
  
  // Filter and Search
  const filtered = state.students.filter(std => {
    // Search matching
    const fullName = `${std.prefix}${std.firstName} ${std.lastName}`.toLowerCase();
    const nickname = std.nickname.toLowerCase();
    const studentId = std.id;
    const matchesSearch = fullName.includes(state.searchQuery.toLowerCase()) || 
                          nickname.includes(state.searchQuery.toLowerCase()) ||
                          studentId.includes(state.searchQuery);
                          
    // Gender Filter
    const matchesGender = state.filterGender === 'all' || std.gender === state.filterGender;
    
    // Status Filter
    const matchesStatus = state.filterStatus === 'all' || std.status === state.filterStatus;
    
    return matchesSearch && matchesGender && matchesStatus;
  });
  
  // Sort by classroom number
  filtered.sort((a, b) => a.number - b.number);
  
  if (filtered.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 3rem;">
          ไม่พบข้อมูลนักเรียนตามเงื่อนไขที่ค้นหา
        </td>
      </tr>
    `;
    return;
  }
  
  filtered.forEach(std => {
    const tr = document.createElement('tr');
    
    // Avatar style: image data url or custom gradient with initial
    let avatarHtml = '';
    const initial = std.nickname ? std.nickname.charAt(0) : std.firstName.charAt(0);
    if (std.avatar) {
      avatarHtml = `<div class="student-avatar" style="background-image: url(${std.avatar});"></div>`;
    } else {
      const gradient = std.avatarColor || avatarGradients[std.number % avatarGradients.length];
      avatarHtml = `<div class="student-avatar" style="background: ${gradient};">${initial}</div>`;
    }
    
    const genderBadge = std.gender === 'male' 
      ? `<span class="badge-gender male">ชาย</span>` 
      : `<span class="badge-gender female">หญิง</span>`;
      
    const statusBadge = std.status === 'active'
      ? `<span class="badge-status active">ปกติ</span>`
      : `<span class="badge-status inactive">จำหน่ายออก</span>`;
      
    const pointsClass = std.points >= 100 ? 'positive' : 'negative';
    
    tr.innerHTML = `
      <td style="font-family: var(--font-number); font-weight: 600; text-align: center;">${std.number}</td>
      <td><span class="badge-id">${std.id}</span></td>
      <td>
        <div class="student-meta">
          ${avatarHtml}
          <div class="student-name-wrap">
            <span class="student-fullname">${std.prefix}${std.firstName} ${std.lastName}</span>
            <span class="student-nickname">ชื่อเล่น: ${std.nickname || '-'}</span>
          </div>
        </div>
      </td>
      <td>${genderBadge}</td>
      <td><span style="font-family: var(--font-number);">${std.phone || '-'}</span></td>
      <td><span class="student-points-badge ${pointsClass}">${std.points}</span></td>
      <td>${statusBadge}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-icon points" title="ปรับคะแนนความประพฤติ" data-id="${std.id}">
            ${icons.star}
          </button>
          <button class="btn-icon edit" title="แก้ไขประวัติ" data-id="${std.id}">
            ${icons.edit}
          </button>
          <button class="btn-icon delete" title="ลบชื่อนักเรียน" data-id="${std.id}">
            ${icons.trash}
          </button>
        </div>
      </td>
    `;
    
    // Bind action events
    tr.querySelector('.btn-icon.points').addEventListener('click', () => openBehaviorModal(std.id));
    tr.querySelector('.btn-icon.edit').addEventListener('click', () => openStudentModal(std.id));
    tr.querySelector('.btn-icon.delete').addEventListener('click', () => deleteStudentPrompt(std.id));
    
    tableBody.appendChild(tr);
  });
  
  // Wire "Add Student" Button
  const btnAdd = document.getElementById('btn-add-student');
  if (btnAdd) {
    // Clear old clone, bind clean click
    const newBtn = btnAdd.cloneNode(true);
    btnAdd.parentNode.replaceChild(newBtn, btnAdd);
    newBtn.addEventListener('click', () => openStudentModal(null));
  }
}

function renderAttendance() {
  const activeStudents = state.students.filter(s => s.status === 'active');
  
  // Sort by classroom number
  activeStudents.sort((a, b) => a.number - b.number);
  
  // Calculate and update counters
  let present = 0, late = 0, absent = 0, sick = 0, unchecked = 0;
  
  activeStudents.forEach(std => {
    const status = std.attendance[state.selectedDate];
    if (status === 'present') present++;
    else if (status === 'late') late++;
    else if (status === 'absent') absent++;
    else if (status === 'sick') sick++;
    else unchecked++;
  });
  
  document.getElementById('sum-present').textContent = present;
  document.getElementById('sum-late').textContent = late;
  document.getElementById('sum-absent').textContent = absent;
  document.getElementById('sum-sick').textContent = sick;
  
  // Render Rows
  const attendanceList = document.getElementById('attendance-students-container');
  if (!attendanceList) return;
  
  attendanceList.innerHTML = '';
  
  if (activeStudents.length === 0) {
    attendanceList.innerHTML = `<div style="text-align:center; padding:3rem; color:var(--text-muted);">ไม่มีข้อมูลนักเรียนที่จะทำการเช็คชื่อ</div>`;
    return;
  }
  
  activeStudents.forEach(std => {
    const currentStatus = std.attendance[state.selectedDate] || '';
    
    const row = document.createElement('div');
    row.className = 'attendance-student-row';
    
    let avatarHtml = '';
    const initial = std.nickname ? std.nickname.charAt(0) : std.firstName.charAt(0);
    if (std.avatar) {
      avatarHtml = `<div class="student-avatar" style="background-image: url(${std.avatar}); width: 34px; height: 34px;"></div>`;
    } else {
      const gradient = std.avatarColor || avatarGradients[std.number % avatarGradients.length];
      avatarHtml = `<div class="student-avatar" style="background: ${gradient}; width: 34px; height: 34px; font-size:0.75rem;">${initial}</div>`;
    }
    
    row.innerHTML = `
      <div class="student-meta">
        <span style="font-family: var(--font-number); font-weight:700; width: 24px; text-align:right;">${std.number}.</span>
        ${avatarHtml}
        <div class="student-name-wrap">
          <span class="student-fullname" style="font-size:0.95rem;">${std.prefix}${std.firstName} ${std.lastName}</span>
          <span class="student-nickname" style="font-size:0.75rem;">ชื่อเล่น: ${std.nickname || '-'} | รหัส: ${std.id}</span>
        </div>
      </div>
      <div class="attendance-radio-group">
        <input type="radio" name="att-${std.id}" id="att-${std.id}-present" value="present" ${currentStatus === 'present' ? 'checked' : ''}>
        <label for="att-${std.id}-present" class="attendance-btn-label present">มาเรียน</label>
        
        <input type="radio" name="att-${std.id}" id="att-${std.id}-late" value="late" ${currentStatus === 'late' ? 'checked' : ''}>
        <label for="att-${std.id}-late" class="attendance-btn-label late">สาย</label>
        
        <input type="radio" name="att-${std.id}" id="att-${std.id}-absent" value="absent" ${currentStatus === 'absent' ? 'checked' : ''}>
        <label for="att-${std.id}-absent" class="attendance-btn-label absent">ขาด</label>
        
        <input type="radio" name="att-${std.id}" id="att-${std.id}-sick" value="sick" ${currentStatus === 'sick' ? 'checked' : ''}>
        <label for="att-${std.id}-sick" class="attendance-btn-label sick">ลา</label>
      </div>
    `;
    
    // Bind change event to radios
    row.querySelectorAll(`input[name="att-${std.id}"]`).forEach(radio => {
      radio.addEventListener('change', (e) => {
        const newStatus = e.target.value;
        updateStudentAttendance(std.id, state.selectedDate, newStatus);
      });
    });
    
    attendanceList.appendChild(row);
  });
  
  // Wire "Check All Present" Button
  const btnAllPresent = document.getElementById('btn-all-present');
  if (btnAllPresent) {
    const newBtn = btnAllPresent.cloneNode(true);
    btnAllPresent.parentNode.replaceChild(newBtn, btnAllPresent);
    newBtn.addEventListener('click', () => {
      activeStudents.forEach(std => {
        // Only override if not already set, or override all
        std.attendance[state.selectedDate] = 'present';
      });
      saveStudents();
      renderAttendance();
      logActivity('attendance', `เช็คชื่อนักเรียน "มาเรียน" ทั้งหมด สำหรับวันที่ ${formatThaiDate(state.selectedDate)}`);
    });
  }
}

function renderBehavior() {
  const activeStudents = state.students.filter(s => s.status === 'active');
  
  // Sort by score (descending) then by room number
  activeStudents.sort((a, b) => b.points - a.points || a.number - b.number);
  
  const scoreContainer = document.getElementById('behavior-students-container');
  if (!scoreContainer) return;
  
  scoreContainer.innerHTML = '';
  
  if (activeStudents.length === 0) {
    scoreContainer.innerHTML = `<div style="text-align:center; padding:3rem; color:var(--text-muted);">ไม่มีข้อมูลนักเรียนให้จัดการคะแนน</div>`;
    return;
  }
  
  activeStudents.forEach((std, index) => {
    const row = document.createElement('div');
    row.className = 'attendance-student-row'; // Reuse styles
    
    let avatarHtml = '';
    const initial = std.nickname ? std.nickname.charAt(0) : std.firstName.charAt(0);
    if (std.avatar) {
      avatarHtml = `<div class="student-avatar" style="background-image: url(${std.avatar}); width: 34px; height: 34px;"></div>`;
    } else {
      const gradient = std.avatarColor || avatarGradients[std.number % avatarGradients.length];
      avatarHtml = `<div class="student-avatar" style="background: ${gradient}; width: 34px; height: 34px; font-size:0.75rem;">${initial}</div>`;
    }
    
    const pointsClass = std.points >= 100 ? 'positive' : 'negative';
    
    // Trophies for top 3
    let rankBadge = '';
    if (index === 0) rankBadge = '👑 ';
    else if (index === 1) rankBadge = '🥈 ';
    else if (index === 2) rankBadge = '🥉 ';
    
    row.innerHTML = `
      <div class="student-meta">
        <span style="font-family: var(--font-number); font-weight:700; width: 32px; text-align:right;">${rankBadge || `#${std.number}`}</span>
        ${avatarHtml}
        <div class="student-name-wrap">
          <span class="student-fullname" style="font-size:0.95rem;">${std.prefix}${std.firstName} ${std.lastName}</span>
          <span class="student-nickname" style="font-size:0.75rem;">ชื่อเล่น: ${std.nickname || '-'} | รหัส: ${std.id}</span>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 1.5rem;">
        <span class="student-points-badge ${pointsClass}" style="font-size:1.05rem; padding: 0.45rem 1rem;">${std.points} คะแนน</span>
        <button class="btn btn-primary" style="padding: 0.45rem 0.85rem; font-size: 0.8rem;" onclick="openBehaviorModal('${std.id}')">
          ${icons.star} ให้คะแนน
        </button>
      </div>
    `;
    
    // Bind click
    row.querySelector('.btn-primary').addEventListener('click', () => openBehaviorModal(std.id));
    
    scoreContainer.appendChild(row);
  });
}

function renderSeatMap() {
  const gridContainer = document.getElementById('seat-grid-container');
  if (!gridContainer) return;
  
  gridContainer.innerHTML = '';
  
  // We have a 4x6 grid of desks (24 desks total)
  const totalDesks = 24;
  
  for (let deskNo = 1; deskNo <= totalDesks; deskNo++) {
    const studentId = state.seatMap[deskNo];
    const student = studentId ? state.students.find(s => s.id === studentId && s.status === 'active') : null;
    
    const desk = document.createElement('div');
    desk.className = 'seat-desk';
    desk.dataset.desk = deskNo;
    
    const deskLabel = document.createElement('span');
    deskLabel.className = 'seat-desk-number';
    deskLabel.textContent = `โต๊ะ ${deskNo}`;
    desk.appendChild(deskLabel);
    
    if (student) {
      desk.classList.add('occupied');
      
      // Attendance status color bar indicator for selectedDate
      const status = student.attendance[state.selectedDate];
      if (status) {
        desk.classList.add(status);
      }
      
      let avatarHtml = '';
      const initial = student.nickname ? student.nickname.charAt(0) : student.firstName.charAt(0);
      if (student.avatar) {
        avatarHtml = `<div class="student-avatar" style="background-image: url(${student.avatar});"></div>`;
      } else {
        const gradient = student.avatarColor || avatarGradients[student.number % avatarGradients.length];
        avatarHtml = `<div class="student-avatar" style="background: ${gradient};">${initial}</div>`;
      }
      
      const pointsClass = student.points >= 100 ? 'positive' : 'negative';
      
      desk.innerHTML += `
        ${avatarHtml}
        <div class="seat-desk-name" title="${student.prefix}${student.firstName} ${student.lastName}">
          ${student.number}. ${student.nickname || student.firstName}
        </div>
        <div class="seat-desk-points student-points-badge ${pointsClass}" style="padding: 0.1rem 0.4rem; font-size:0.7rem;">
          ${student.points}
        </div>
      `;
      
      // Click to empty / change seat
      desk.addEventListener('click', () => {
        removeStudentFromSeat(deskNo, student);
      });
    } else {
      desk.innerHTML += `
        <div class="seat-desk-empty">
          ${icons.plus}
          <span>ว่าง</span>
        </div>
      `;
      
      // Click to assign seat
      desk.addEventListener('click', () => {
        openAssignSeatModal(deskNo);
      });
    }
    
    gridContainer.appendChild(desk);
  }
}

// ----------------------------------------------------
// LOGIC AND HELPER FUNCTIONS
// ----------------------------------------------------

function updateCurrentDateDisplay() {
  const textElements = document.querySelectorAll('.current-date-text');
  textElements.forEach(el => {
    el.textContent = formatThaiDate(state.selectedDate);
  });
}

function updateStudentAttendance(studentId, date, status) {
  const stdIndex = state.students.findIndex(s => s.id === studentId);
  if (stdIndex !== -1) {
    state.students[stdIndex].attendance[date] = status;
    saveStudents();
    
    // Update counters in UI without redrawing everything if not necessary,
    // but a full attendance render keeps it synced.
    renderAttendance();
    
    const std = state.students[stdIndex];
    let statusText = 'มาเรียน';
    if (status === 'late') statusText = 'สาย';
    if (status === 'absent') statusText = 'ขาดเรียน';
    if (status === 'sick') statusText = 'ลาป่วย/ลากิจ';
    
    logActivity('attendance', `เช็คชื่อ ${std.prefix}${std.firstName} (${std.nickname}) เป็น "${statusText}"`);
  }
}

// Modal Handlers
function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.classList.remove('active');
  });
}

// 1. Student Form Modal (Add / Edit)
function openStudentModal(studentId = null) {
  const modal = document.getElementById('modal-student');
  if (!modal) return;
  
  const modalTitle = modal.querySelector('.modal-title');
  const form = document.getElementById('student-form');
  const previewBox = document.getElementById('photo-preview');
  
  form.reset();
  previewBox.style.backgroundImage = 'none';
  previewBox.textContent = '+';
  delete previewBox.dataset.image;
  
  if (studentId) {
    // EDIT MODE
    modalTitle.textContent = 'แก้ไขประวัตินักเรียน';
    const std = state.students.find(s => s.id === studentId);
    if (std) {
      form.dataset.editId = std.id;
      document.getElementById('student-id').value = std.id;
      document.getElementById('student-id').disabled = true; // Cannot edit ID
      document.getElementById('student-number').value = std.number;
      document.getElementById('student-prefix').value = std.prefix;
      document.getElementById('student-firstname').value = std.firstName;
      document.getElementById('student-lastname').value = std.lastName;
      document.getElementById('student-nickname').value = std.nickname;
      document.getElementById('student-gender').value = std.gender;
      document.getElementById('student-phone').value = std.phone || '';
      document.getElementById('student-parent-phone').value = std.parentPhone || '';
      document.getElementById('student-status').value = std.status;
      
      if (std.avatar) {
        previewBox.style.backgroundImage = `url(${std.avatar})`;
        previewBox.textContent = '';
        previewBox.dataset.image = std.avatar;
      }
    }
  } else {
    // ADD MODE
    modalTitle.textContent = 'เพิ่มนักเรียนใหม่';
    delete form.dataset.editId;
    document.getElementById('student-id').disabled = false;
    
    // Auto calculate next roll number & ID
    const activeStudents = state.students.filter(s => s.status === 'active');
    const nextNumber = activeStudents.length > 0 ? Math.max(...activeStudents.map(s => s.number)) + 1 : 1;
    document.getElementById('student-number').value = nextNumber;
    
    const nextId = state.students.length > 0 ? String(Math.max(...state.students.map(s => parseInt(s.id))) + 1) : "10001";
    document.getElementById('student-id').value = nextId;
  }
  
  modal.classList.add('active');
}

function handleStudentFormSubmit() {
  const form = document.getElementById('student-form');
  const editId = form.dataset.editId;
  const previewBox = document.getElementById('photo-preview');
  
  const studentData = {
    id: document.getElementById('student-id').value,
    number: parseInt(document.getElementById('student-number').value),
    prefix: document.getElementById('student-prefix').value,
    firstName: document.getElementById('student-firstname').value,
    lastName: document.getElementById('student-lastname').value,
    nickname: document.getElementById('student-nickname').value,
    gender: document.getElementById('student-gender').value,
    phone: document.getElementById('student-phone').value,
    parentPhone: document.getElementById('student-parent-phone').value,
    status: document.getElementById('student-status').value,
    avatar: previewBox.dataset.image || ''
  };
  
  // Validation
  if (!studentData.id || !studentData.firstName || !studentData.lastName) {
    alert('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน (รหัสประจำตัว, ชื่อ, นามสกุล)');
    return;
  }
  
  if (editId) {
    // Update existing student
    const idx = state.students.findIndex(s => s.id === editId);
    if (idx !== -1) {
      state.students[idx] = {
        ...state.students[idx],
        ...studentData
      };
      
      // If student is set inactive, remove from seating
      if (studentData.status === 'inactive') {
        for (const [desk, sid] of Object.entries(state.seatMap)) {
          if (sid === editId) {
            delete state.seatMap[desk];
          }
        }
        saveSeatMap();
      }
      
      saveStudents();
      logActivity('system', `แก้ไขประวัตินักเรียน ${studentData.prefix}${studentData.firstName} (${studentData.nickname})`);
    }
  } else {
    // Check ID duplicate
    if (state.students.some(s => s.id === studentData.id)) {
      alert('รหัสประจำตัวนี้นี้มีอยู่ในระบบแล้ว');
      return;
    }
    
    // Add new student
    const randGradient = avatarGradients[Math.floor(Math.random() * avatarGradients.length)];
    const newStudent = {
      ...studentData,
      avatarColor: randGradient,
      points: 100, // Initial behavior points
      pointHistory: [],
      attendance: {}
    };
    
    state.students.push(newStudent);
    
    // Auto-assign seat if space is available (up to desk 24) and student is active
    if (newStudent.status === 'active' && newStudent.number <= 24 && !state.seatMap[newStudent.number]) {
      state.seatMap[newStudent.number] = newStudent.id;
      saveSeatMap();
    }
    
    saveStudents();
    logActivity('system', `เพิ่มนักเรียนใหม่ ${studentData.prefix}${studentData.firstName} (${studentData.nickname}) เลขที่ ${studentData.number}`);
  }
  
  closeAllModals();
  navigate(state.currentTab); // Re-render current page
}

function deleteStudentPrompt(studentId) {
  const std = state.students.find(s => s.id === studentId);
  if (!std) return;
  
  const confirmDelete = confirm(`คุณต้องการลบข้อมูลของ ${std.prefix}${std.firstName} ${std.lastName} ออกจากชั้นเรียนหรือไม่? \n(การทำรายการนี้จะยกเลิกผังที่นั่งของนักเรียนรายนี้ด้วย)`);
  
  if (confirmDelete) {
    // Remove from students list
    state.students = state.students.filter(s => s.id !== studentId);
    
    // Remove from seat map
    for (const [desk, sid] of Object.entries(state.seatMap)) {
      if (sid === studentId) {
        delete state.seatMap[desk];
      }
    }
    
    saveStudents();
    saveSeatMap();
    logActivity('system', `ลบชื่อนักเรียน ${std.prefix}${std.firstName} (${std.nickname}) ออกจากระบบ`);
    
    navigate(state.currentTab);
  }
}

// 2. Behavior Points Adjust Modal
function openBehaviorModal(studentId) {
  const modal = document.getElementById('modal-behavior');
  if (!modal) return;
  
  const std = state.students.find(s => s.id === studentId);
  if (!std) return;
  
  // Set modal details
  modal.querySelector('.modal-title').textContent = `ปรับคะแนนพฤติกรรม: ${std.prefix}${std.firstName} (${std.nickname})`;
  
  const form = document.getElementById('behavior-form');
  form.reset();
  form.dataset.studentId = studentId;
  
  // Point type select logic (Plus / Minus click toggles active state)
  const btnPlus = document.getElementById('behavior-type-plus');
  const btnMinus = document.getElementById('behavior-type-minus');
  let selectType = 'plus'; // Default
  
  btnPlus.classList.add('active');
  btnMinus.classList.remove('active');
  
  btnPlus.onclick = () => {
    selectType = 'plus';
    btnPlus.classList.add('active');
    btnMinus.classList.remove('active');
  };
  
  btnMinus.onclick = () => {
    selectType = 'minus';
    btnMinus.classList.add('active');
    btnPlus.classList.remove('active');
  };
  
  // Save selected type on form dataset
  form.dataset.pointType = selectType;
  
  // Populate Reason templates based on points type
  const reasonSelect = document.getElementById('behavior-reason-select');
  const customReasonInput = document.getElementById('behavior-reason-custom');
  
  const templates = {
    plus: [
      { text: "ช่วยทำความสะอาดห้องเรียน", val: 5 },
      { text: "ตอบคำถามชิงรางวัลการเรียน", val: 5 },
      { text: "ช่วยงานคุณครูประจำชั้น", val: 10 },
      { text: "แต่งกายถูกต้องตามระเบียบดีเยี่ยม", val: 5 },
      { text: "สอบย่อยวิชาการได้คะแนนเต็ม", val: 10 },
      { text: "ระบุข้อความอื่นๆ...", val: "custom" }
    ],
    minus: [
      { text: "เข้าแถวสายโดยไม่มีเหตุผล", val: -5 },
      { text: "ไม่ส่งสมุดการบ้านตามกำหนด", val: -5 },
      { text: "แต่งกายผิดระเบียบของโรงเรียน", val: -5 },
      { text: "เล่นเครื่องมือสื่อสารในห้องเรียน", val: -10 },
      { text: "พูดคุย/สร้างความรำคาญขณะครูสอน", val: -5 },
      { text: "ระบุข้อความอื่นๆ...", val: "custom" }
    ]
  };
  
  function updateReasonDropdown(type) {
    form.dataset.pointType = type;
    reasonSelect.innerHTML = '';
    templates[type].forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.text;
      opt.textContent = `${item.text} (${item.val > 0 ? '+' : ''}${item.val} คะแนน)`;
      if (item.val === "custom") {
        opt.value = "custom";
        opt.textContent = item.text;
      }
      opt.dataset.points = item.val;
      reasonSelect.appendChild(opt);
    });
    
    // Auto fill points text field
    const selectedOpt = reasonSelect.options[reasonSelect.selectedIndex];
    document.getElementById('behavior-points').value = selectedOpt.dataset.points !== "custom" ? Math.abs(parseInt(selectedOpt.dataset.points)) : "";
    customReasonInput.style.display = 'none';
  }
  
  // Initial fill
  updateReasonDropdown('plus');
  
  btnPlus.addEventListener('click', () => updateReasonDropdown('plus'));
  btnMinus.addEventListener('click', () => updateReasonDropdown('minus'));
  
  reasonSelect.onchange = (e) => {
    const selectedOpt = e.target.options[e.target.selectedIndex];
    if (e.target.value === 'custom') {
      customReasonInput.style.display = 'block';
      document.getElementById('behavior-points').value = '';
    } else {
      customReasonInput.style.display = 'none';
      document.getElementById('behavior-points').value = Math.abs(parseInt(selectedOpt.dataset.points));
    }
  };
  
  // History list render inside modal
  const historyList = document.getElementById('behavior-history-container');
  if (historyList) {
    historyList.innerHTML = '';
    if (!std.pointHistory || std.pointHistory.length === 0) {
      historyList.innerHTML = `<div class="text-muted" style="font-size:0.8rem; text-align:center;">ยังไม่มีประวัติการปรับคะแนน</div>`;
    } else {
      std.pointHistory.forEach(h => {
        const item = document.createElement('div');
        item.className = 'points-history-item';
        
        const dateFormatted = formatRelativeTime(h.timestamp);
        const valClass = h.delta > 0 ? 'plus' : 'minus';
        const valSymbol = h.delta > 0 ? '+' : '';
        
        item.innerHTML = `
          <div>
            <div class="points-history-reason">${h.reason}</div>
            <div class="points-history-date">${dateFormatted}</div>
          </div>
          <div class="points-history-value ${valClass}">${valSymbol}${h.delta}</div>
        `;
        historyList.appendChild(item);
      });
    }
  }
  
  modal.classList.add('active');
}

function handleBehaviorFormSubmit() {
  const form = document.getElementById('behavior-form');
  const studentId = form.dataset.studentId;
  const pointType = form.dataset.pointType;
  
  const stdIdx = state.students.findIndex(s => s.id === studentId);
  if (stdIdx === -1) return;
  
  const reasonSelect = document.getElementById('behavior-reason-select');
  const customReasonInput = document.getElementById('behavior-reason-custom');
  
  let reason = reasonSelect.value;
  if (reason === 'custom') {
    reason = customReasonInput.value.trim() || 'พฤติกรรมตามดุลยพินิจครู';
  }
  
  let pointsVal = parseInt(document.getElementById('behavior-points').value);
  if (isNaN(pointsVal) || pointsVal <= 0) {
    alert('กรุณากรอกคะแนนที่ถูกต้อง');
    return;
  }
  
  // Force sign
  const delta = pointType === 'minus' ? -pointsVal : pointsVal;
  
  // Apply update to student
  state.students[stdIdx].points += delta;
  
  // Push history
  const historyItem = {
    id: 'h_' + Date.now(),
    timestamp: new Date().toISOString(),
    delta: delta,
    reason: reason
  };
  
  if (!state.students[stdIdx].pointHistory) {
    state.students[stdIdx].pointHistory = [];
  }
  
  state.students[stdIdx].pointHistory.unshift(historyItem);
  saveStudents();
  
  const std = state.students[stdIdx];
  logActivity('points', `${std.prefix}${std.firstName} (${std.nickname}) ถูกปรับคะแนนจิตพิสัย ${delta > 0 ? '+' : ''}${delta} คะแนน ด้วยเหตุผล "${reason}"`);
  
  closeAllModals();
  navigate(state.currentTab);
}

// 3. Seat Map Assign Seat Modal
function openAssignSeatModal(deskNo) {
  const modal = document.getElementById('modal-assign-seat');
  if (!modal) return;
  
  modal.querySelector('.modal-title').textContent = `มอบหมายนักเรียน นั่งโต๊ะที่ ${deskNo}`;
  
  const studentSelect = document.getElementById('seat-student-select');
  studentSelect.innerHTML = '';
  
  // List active students not already in the seat map
  const assignedStudentIds = Object.values(state.seatMap);
  const unassignedStudents = state.students.filter(s => s.status === 'active' && !assignedStudentIds.includes(s.id));
  
  // Sort by classroom number
  unassignedStudents.sort((a,b) => a.number - b.number);
  
  if (unassignedStudents.length === 0) {
    studentSelect.innerHTML = `<option value="">-- นักเรียนทุกคนมีโต๊ะนั่งหมดแล้ว --</option>`;
  } else {
    unassignedStudents.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `เลขที่ ${s.number}. ${s.prefix}${s.firstName} ${s.lastName} (${s.nickname})`;
      studentSelect.appendChild(opt);
    });
  }
  
  // Wire submit action
  const btnAssign = document.getElementById('btn-assign-seat-submit');
  const newBtn = btnAssign.cloneNode(true);
  btnAssign.parentNode.replaceChild(newBtn, btnAssign);
  
  newBtn.addEventListener('click', () => {
    const selectedStudentId = studentSelect.value;
    if (selectedStudentId) {
      state.seatMap[deskNo] = selectedStudentId;
      saveSeatMap();
      
      const std = state.students.find(s => s.id === selectedStudentId);
      logActivity('system', `จัดที่นั่งให้ ${std.prefix}${std.firstName} (${std.nickname}) นั่งโต๊ะที่ ${deskNo}`);
      
      closeAllModals();
      renderSeatMap();
    } else {
      alert('กรุณาเลือกนักเรียน');
    }
  });
  
  modal.classList.add('active');
}

function removeStudentFromSeat(deskNo, student) {
  const confirmRemove = confirm(`ต้องการให้ ${student.prefix}${student.firstName} ลุกออกจากโต๊ะที่ ${deskNo} หรือไม่?`);
  if (confirmRemove) {
    delete state.seatMap[deskNo];
    saveSeatMap();
    logActivity('system', `ยกเลิกจัดที่นั่งของ ${student.prefix}${student.firstName} (${student.nickname}) จากโต๊ะที่ ${deskNo}`);
    renderSeatMap();
  }
}

// ----------------------------------------------------
// BACKUP / RESTORE / RESET SYSTEMS
// ----------------------------------------------------

function exportData() {
  const backupData = {
    version: '1.0',
    timestamp: new Date().toISOString(),
    students: state.students,
    seatMap: state.seatMap,
    activities: state.activities
  };
  
  const dataStr = JSON.stringify(backupData, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  
  const dateStr = new Date().toISOString().slice(0, 10);
  link.download = `classroom_backup_${dateStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      if (data.students && data.seatMap) {
        state.students = data.students;
        state.seatMap = data.seatMap;
        state.activities = data.activities || [];
        
        saveStudents();
        saveSeatMap();
        saveActivities();
        
        alert('นำเข้าข้อมูลเรียบร้อยแล้ว!');
        logActivity('system', 'กู้คืนและนำเข้าข้อมูลประวัติจากไฟล์สำรองสำเร็จ');
        
        // Refresh page
        navigate(state.currentTab);
      } else {
        alert('ไฟล์สำรองมีรูปแบบไม่ถูกต้อง ไม่พบข้อมูลนักเรียนหรือผังห้องเรียน');
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการอ่านไฟล์: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function resetSystem() {
  const confirmReset = confirm('คำเตือน: คุณต้องการล้างข้อมูลระบบทั้งหมดเพื่อเริ่มปีการศึกษาใหม่ใช่หรือไม่? \nข้อมูลทุกอย่างรวมถึงประวัติเช็คชื่อและคะแนนความประพฤติจะถูกลบออกทั้งหมด และจะกลับไปใช้ข้อมูลจำลองเริ่มต้น');
  if (confirmReset) {
    localStorage.removeItem('classroom_students');
    localStorage.removeItem('classroom_seatmap');
    localStorage.removeItem('classroom_activities');
    
    loadData();
    logActivity('system', 'ระบบถูกรีเซ็ตและกลับไปใช้งานข้อมูลจำลองเริ่มต้นสำเร็จ');
    
    alert('รีเซ็ตระบบเรียบร้อยแล้ว!');
    navigate('dashboard');
  }
}

// ----------------------------------------------------
// UTILITY DATE & TIME FORMATTERS
// ----------------------------------------------------

function formatThaiDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  
  const day = date.getDate();
  const month = thaiMonths[date.getMonth()];
  const year = date.getFullYear() + 543; // Thai Buddhist Era
  
  return `${day} ${month} พ.ศ. ${year}`;
}

function formatRelativeTime(dateIsoStr) {
  const date = new Date(dateIsoStr);
  const seconds = Math.floor((new Date() - date) / 1000);
  
  if (seconds < 60) return 'เมื่อสักครู่';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
  
  return date.toLocaleDateString('th-TH', { hour: '2-digit', minute: '2-digit' });
}
