// Tab switching
document.querySelectorAll('.tabs button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.tabs button')
      .forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tab-content')
      .forEach(tc => tc.classList.remove('active'));
    document.getElementById('tab-' + btn.dataset.tab)
      .classList.add('active');
  };
});

// ===== Tab 1: Employees Logic =====
const ops = [
  { label: 'Equal to', fn: (a,b)=>a===b },
  { label: 'Contains', fn: (a,b)=>a.toLowerCase().includes(b.toLowerCase()) },
  { label: 'Less than', fn: (a,b)=>a<b },
  { label: 'More than', fn: (a,b)=>a>b }
];
const cols = ['Name','Role','Vendor','Status','Start Date'];

document.getElementById('addAdvFilter').onclick = () => {
  const ctr = document.getElementById('advFilters');
  const row = document.createElement('div');
  row.className = 'adv-filter-row';
  row.innerHTML = `
    <select class="adv-col">
      ${cols.map((c,i)=>`<option value="${i+1}">${c}</option>`).join('')}
    </select>
    <select class="adv-op">
      ${ops.map((o,i)=>`<option value="${i}">${o.label}</option>`).join('')}
    </select>
    <input type="text" class="adv-val" placeholder="Value">
    <button class="remove-filter">×</button>
  `;
  row.querySelector('.remove-filter').onclick = () => row.remove();
  ctr.appendChild(row);
};

document.getElementById('applyAdvFilters').onclick = () => {
  filterTable();
  document.querySelectorAll('.adv-filter-row').forEach(row => {
    const c = +row.querySelector('.adv-col').value;
    const op = ops[+row.querySelector('.adv-op').value];
    const val = row.querySelector('.adv-val').value;
    document.querySelectorAll('#empTable tbody tr').forEach(r => {
      if (r.style.display==='none') return;
      const cell = r.children[c].querySelector('input,select').value;
      if (!op.fn(cell,val)) r.style.display = 'none';
    });
  });
};

function initColumnFilters() {
  document.querySelectorAll('.col-filter').forEach(sel => {
    const idx = +sel.dataset.col;
    const vals = new Set();
    document.querySelectorAll('#empTable tbody tr').forEach(row => {
      const v = row.children[idx].querySelector('input,select').value;
      vals.add(v);
    });
    Array.from(vals).sort().forEach(v => {
      const opt = document.createElement('option');
      opt.value = v; opt.textContent = v;
      sel.appendChild(opt);
    });
  });
}

function filterTable() {
  const hdrs = {};
  document.querySelectorAll('.col-filter').forEach(sel => {
    if (sel.value) hdrs[sel.dataset.col] = sel.value;
  });
  document.querySelectorAll('#empTable tbody tr').forEach(row => {
    let ok = true;
    for (let col in hdrs) {
      const cell = row.children[col].querySelector('input,select').value;
      if (cell !== hdrs[col]) ok = false;
    }
    row.style.display = ok ? '' : 'none';
  });
}

function performBulkAction() {
  const act = document.getElementById('bulkActionSelect').value;
  if (!act) return alert('Select an action');
  const sel = [...document.querySelectorAll('.row-select')]
    .filter(c=>c.checked)
    .map(c=>c.closest('tr').querySelector('input[type=text]').value);
  if (!sel.length) return alert('No rows selected');
  alert(`"${act}" for: ${sel.join(', ')}`);
}

function saveRow(btn) {
  const name = btn.closest('tr').querySelector('input[type=text]').value;
  alert(`Saved: ${name}`);
}

function toggleSelectAll(m) {
  document.querySelectorAll('.row-select')
    .forEach(c=>c.checked = m.checked);
}

// ===== Tab 3: Action Logs =====
function initLogs() {
  const entries = [
    { emp:'Alice Moore', empLink:'#', act:'Deactivated', by:'Mgr 123', byLink:'#', dt:'2025-07-15 14:30', ip:'192.168.1.10', note:'Contract end' },
    { emp:'David Lee',   empLink:'#', act:'Reactivated', by:'Mgr 456', byLink:'#', dt:'2025-07-18 09:15', ip:'192.168.1.22', note:'Completed docs' }
  ];
  const tbody = document.querySelector('#logsTable tbody');
  entries.forEach(l => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><a href="${l.empLink}">${l.emp}</a></td>
      <td>${l.act}</td>
      <td><a href="${l.byLink}">${l.by}</a></td>
      <td>${l.dt}</td>
      <td>${l.ip}</td>
      <td>${l.note}</td>
    `;
    tbody.appendChild(tr);
  });
}

function loadMoreLogs() {
  alert('Loading more log entries…');
}

// ===== Tab 4: Assistance Tracking =====
const attendanceData = {
  'Jane Doe': [
    { session:'Kick-off Meeting', datetime:'2025-06-05 10:00', attended:false },
    { session:'Security Training', datetime:'2025-06-10 14:00', attended:true },
    { session:'Weekly Sync #1',   datetime:'2025-06-12 09:00', attended:false }
  ],
  'John Smith': [
    { session:'Kick-off Meeting', datetime:'2025-06-05 10:00', attended:true },
    { session:'Security Training', datetime:'2025-06-10 14:00', attended:false },
    { session:'Weekly Sync #1',   datetime:'2025-06-12 09:00', attended:false }
  ]
};

function renderAttendance() {
  const container = document.getElementById('attendanceContainer');
  container.innerHTML = '';
  for (let emp in attendanceData) {
    const sessions = attendanceData[emp];
    const attendedCount = sessions.filter(s => s.attended).length;
    const total = sessions.length;
    const missedCount = total - attendedCount;

    const details = document.createElement('details');
    details.innerHTML = `
      <summary>
        ${emp}: ${attendedCount}/${total} attended, ${missedCount} missed
      </summary>
    `;
    const table = document.createElement('table');
    table.className = 'attend-table';
    table.innerHTML = `
      <thead>
        <tr>
          <th>Session</th>
          <th>Date/Time</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${sessions.map((s,i) => `
          <tr>
            <td>${s.session}</td>
            <td>${s.datetime}</td>
            <td>${s.attended ? 'Attended' : 'Missed'}</td>
            <td class="actions">
              ${s.attended
                ? ''
                : `<button onclick="markAttended('${emp}', ${i})">Mark Attended</button>`}
            </td>
          </tr>
        `).join('')}
      </tbody>
    `;
    details.appendChild(table);
    container.appendChild(details);
  }
}

function markAttended(emp, idx) {
  attendanceData[emp][idx].attended = true;
  renderAttendance();
}

// ===== Tasks Pane =====
let taskId = 0;
document.getElementById('addTaskBtn').onclick = () => {
  const txt = prompt('Task description:');
  if (!txt) return;
  taskId++;
  const li = document.createElement('li');
  const id = `task-${taskId}`;
  li.innerHTML = `
    <input type="radio" id="${id}" name="tasks">
    <label for="${id}">${txt}</label>
  `;
  document.getElementById('taskList').appendChild(li);
};

// ===== Ongoing Activities Tab =====
const activities = [
  {
    id: 1,
    type: 'Onboarding Request',
    employee: 'Jane Doe',
    status: 'Pending',
    gates: [
      { desc: 'Onboard request created by HR01', status: 'done', date: '2025-05-20' },
      { desc: 'Onboard request approved by manager123', status: 'done', date: '2025-05-21' },
      { desc: 'Mailbox request pending on Mailbox Manager 123', status: 'pending', date: null }
    ]
  },
  {
    id: 2,
    type: 'Offboard Request',
    employee: 'John Smith',
    status: 'Pending',
    gates: [
      { desc: 'Offboard request created by HR02', status: 'done', date: '2025-07-01' },
      { desc: 'Manager approval pending', status: 'pending', date: null }
    ]
  },
  {
    id: 3,
    type: 'Mailbox Request',
    employee: 'Jane Doe',
    status: 'Pending',
    gates: [
      { desc: 'Mailbox request created by HR01', status: 'done', date: '2025-05-22' },
      { desc: 'Mailbox creation pending on Mailbox Manager 123', status: 'pending', date: null }
    ]
  }
];

function renderActivities() {
  const ul = document.getElementById('activitiesList');
  if (!ul) return;
  ul.innerHTML = '';
  activities.forEach(act => {
    const li = document.createElement('li');
    li.textContent = `${act.type} for ${act.employee} (${act.status})`;
    li.onclick = () => showActivityModal(act);
    ul.appendChild(li);
  });
}

function showActivityModal(act) {
  document.getElementById('activityModalTitle').textContent =
    `${act.type} for ${act.employee}`;
  const gatesUl = document.getElementById('activityGates');
  gatesUl.innerHTML = '';
  act.gates.forEach(g => {
    const li = document.createElement('li');
    li.textContent = `${g.desc}` + (g.date ? ` on ${g.date}` : '');
    li.style.color = g.status === 'pending' ? '#ef4444' : '#10b981';
    gatesUl.appendChild(li);
  });
  document.getElementById('activityModal').style.display = 'block';
}

document.getElementById('closeActivityModal').onclick = function() {
  document.getElementById('activityModal').style.display = 'none';
};
window.addEventListener('click', function(e) {
  if (e.target === document.getElementById('activityModal')) {
    document.getElementById('activityModal').style.display = 'none';
  }
});

// ===== Onboard Employee Modal =====
document.getElementById('onboardEmployeeBtn').onclick = function() {
  document.getElementById('onboardModal').style.display = 'block';
};
document.getElementById('closeOnboardModal').onclick = function() {
  document.getElementById('onboardModal').style.display = 'none';
};
window.addEventListener('click', function(e) {
  if (e.target === document.getElementById('onboardModal')) {
    document.getElementById('onboardModal').style.display = 'none';
  }
});
document.getElementById('onboardForm').onsubmit = function(e) {
  e.preventDefault();
  alert('Employee onboard request submitted!');
  document.getElementById('onboardModal').style.display = 'none';
  this.reset();
};

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
  initColumnFilters();
  initLogs();
  renderAttendance();
  renderActivities();
});
