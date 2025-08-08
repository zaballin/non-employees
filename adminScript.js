// Tab switching
document.querySelectorAll('.tabs li').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tabs li').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

// Sorting logic
function sortTable(table, colIndex, type, order) {
  const rows = Array.from(table.tBodies[0].rows)
    .filter(r => r.style.display !== 'none')
    .filter(r => !r.classList.contains('vendor-projects'))
    .filter(r => !r.classList.contains('project-details'));
  rows.sort((a, b) => {
    let aVal = a.cells[colIndex]?.textContent.trim() || '';
    let bVal = b.cells[colIndex]?.textContent.trim() || '';
    if (type === 'number') {
      aVal = parseFloat(aVal.replace(/[^0-9.]/g, '')) || 0;
      bVal = parseFloat(bVal.replace(/[^0-9.]/g, '')) || 0;
    }
    if (aVal < bVal) return order === 'asc' ? -1 : 1;
    if (aVal > bVal) return order === 'asc' ? 1 : -1;
    return 0;
  });
  rows.forEach(r => table.tBodies[0].appendChild(r));
}
document.querySelectorAll('.sort-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const table = btn.closest('table');
    const col = parseInt(btn.dataset.col, 10);
    const type = btn.dataset.type;
    const order = btn.dataset.order;
    sortTable(table, col, type, order);
    btn.dataset.order = order === 'asc' ? 'desc' : 'asc';
    btn.textContent = order === 'asc' ? '▼' : '▲';
  });
});

// Employee data & filters
const employees = {
  alice: {
    name: 'Alice Johnson', role: 'Developer', vendor: 'Acme Corp',
    email: 'alice.johnson@acme.com', phone: '+1-555-0001',
    projects: [{ id:'A', name:'Project Phoenix' }, { id:'B', name:'Project B'}]
  },
  bob: {
    name: 'Bob Smith', role: 'QA Engineer', vendor: 'Beta Ltd',
    email: 'bob.smith@beta.com', phone: '+1-555-0002',
    projects: [{ id:'A', name:'Project Phoenix'}]
  },
  carol: {
    name: 'Carol Lee', role: 'UX Designer', vendor: 'Gamma Partners',
    email: 'carol.lee@gamma.com', phone: '+1-555-0003',
    projects: [{ id:'A', name:'Project Phoenix'}, { id:'C', name:'Project C'}]
  },
  dan: {
    name: 'Dan Brown', role: 'DevOps Engineer', vendor: 'Acme Corp',
    email: 'dan.brown@acme.com', phone: '+1-555-0004',
    projects: [{ id:'B', name:'Project B'}, { id:'C', name:'Project C'}]
  }
};
const empTable = document.getElementById('employees-table');
const filters  = [];
const colSelect = document.getElementById('filter-column');
const opSelect  = document.getElementById('filter-operator');
const valInput  = document.getElementById('filter-value');
const addBtn    = document.getElementById('add-filter');
const applyBtn  = document.getElementById('apply-filters');
const clearBtn  = document.getElementById('clear-filters');
const activeDiv = document.getElementById('active-filters');

function renderFilters() {
  activeDiv.innerHTML = '';
  filters.forEach((f, i) => {
    const badge = document.createElement('div');
    badge.className = 'filter-badge';
    badge.textContent = `${f.key} ${f.op} "${f.val}"`;
    const rm = document.createElement('span');
    rm.textContent = '✕';
    rm.addEventListener('click', () => {
      filters.splice(i, 1);
      renderFilters();
    });
    badge.appendChild(rm);
    activeDiv.appendChild(badge);
  });
}
addBtn.addEventListener('click', () => {
  const [key, type] = colSelect.value.split('|');
  const op  = opSelect.value;
  const val = valInput.value.trim();
  if (val) {
    filters.push({ key, type, op, val });
    renderFilters();
    valInput.value = '';
  }
});
applyBtn.addEventListener('click', () => {
  Array.from(empTable.tBodies[0].rows).forEach(row => {
    let show = true;
    filters.forEach(f => {
      const cell = row.querySelector(`td[data-key="${f.key}"]`);
      const txt  = cell.textContent.trim().toLowerCase();
      const val  = f.val.toLowerCase();
      if (f.op === 'equals' && txt !== val) show = false;
      if (f.op === 'contains' && !txt.includes(val)) show = false;
    });
    row.style.display = show ? '' : 'none';
  });
});
clearBtn.addEventListener('click', () => {
  filters.length = 0;
  renderFilters();
  Array.from(empTable.tBodies[0].rows).forEach(r => r.style.display = '');
});

// Employee detail popup
document.querySelectorAll('.employee-link').forEach(link => {
  link.addEventListener('click', ev => {
    ev.preventDefault();
    const id   = link.dataset.id;
    const data = employees[id];
    const w    = window.open('', '_blank', 'width=600,height=500');
    w.document.write(`
      <html><head>
        <title>${data.name} • Project Fenix</title>
        <style>
          body { font-family:sans-serif; margin:0; }
          .top-nav { display:flex; justify-content:space-between; align-items:center; background:#fff; padding:10px 20px; border-bottom:1px solid #e1e4e8; }
          .logo { font-size:20px; font-weight:bold; color:#3478f6; }
          nav ul { list-style:none; margin:0; padding:0; display:flex; }
          nav li { margin-left:20px; cursor:pointer; color:#2c3e50; }
          .container { padding:20px; }
          h2 { margin-top:0; }
          .details div { margin-bottom:8px; }
          .projects ul { padding-left:20px; }
          .projects a { color:#3478f6; text-decoration:none; }
        </style>
      </head>
      <body>
        <header class="top-nav">
          <div class="logo">Project Fenix</div>
          <nav><ul><li>Dashboard</li><li>Team</li><li>Reports</li><li>Settings</li></ul></nav>
        </header>
        <div class="container">
          <h2>Employee Details</h2>
          <div class="details">
            <div><strong>Name:</strong> ${data.name}</div>
            <div><strong>Role:</strong> ${data.role}</div>
            <div><strong>Vendor:</strong> ${data.vendor}</div>
            <div><strong>Email:</strong> ${data.email}</div>
            <div><strong>Phone:</strong> ${data.phone}</div>
          </div>
          <div class="projects">
            <h3>Assigned Projects</h3>
            <ul>
              ${data.projects.map(p =>
                `<li><a href="#" onclick="window.opener && window.opener.document.querySelector('#projects').scrollIntoView();">${p.name}</a></li>`
              ).join('')}
            </ul>
          </div>
        </div>
      </body></html>
    `);
    w.document.close();
  });
});

// Project data & rendering
const projectData = [
  {
    id: 'pA', name: 'Project Phoenix', manager: 'John Doe',
    start: '2025-01-10', end: '2025-06-30',
    status: 'In Progress', count: 3,
    riskLevel: 'High', riskColor: '#e74c3c',
    businessUnit: 'Sales', sowValue: '$50,000',
    originalStart: '2025-01-01', actualStart: '2025-01-10',
    targetEnd: '2025-06-30', actualEnd: '',
    riskCategorization: 'Operational',
    regulations: 'GDPR, ISO27001',
    employees: [
      { name: 'Alice Johnson', vendor: 'Acme Corp' },
      { name: 'Bob Smith',     vendor: 'Beta Ltd' },
      { name: 'Carol Lee',     vendor: 'Gamma Partners' }
    ]
  },
  {
    id: 'pB', name: 'Project B', manager: 'Jane Smith',
    start: '2025-02-15', end: '2025-07-15',
    status: 'Planning', count: 2,
    riskLevel: 'Medium', riskColor: '#f1c40f',
    businessUnit: 'Marketing', sowValue: '$80,000',
    originalStart: '2025-02-01', actualStart: '2025-02-15',
    targetEnd: '2025-07-15', actualEnd: '',
    riskCategorization: 'Financial',
    regulations: 'SOX',
    employees: [
      { name: 'Dan Brown',  vendor: 'Acme Corp' },
      { name: 'Emma Stone', vendor: 'Gamma Partners' }
    ]
  }
];
const pbody = document.getElementById('projects-body');
function renderProjects() {
  projectData.forEach(proj => {
    const pr = document.createElement('tr');
    pr.className = 'project-row'; pr.dataset.projectId = proj.id;
    pr.innerHTML = `
      <td><button class="toggle-btn" data-action="toggle-project">+</button></td>
      <td>${proj.name}</td>
      <td>${proj.manager}</td>
      <td>${proj.start}</td>
      <td>${proj.end}</td>
      <td>${proj.status}</td>
      <td>${proj.count}</td>
      <td>
        <span style="display:inline-block;width:10px;height:10px;background:${proj.riskColor};border-radius:50%;margin-right:6px;"></span>
        ${proj.riskLevel}
      </td>
      <td><button class="edit-btn" title="Edit">&#9881;</button></td>
    `;
    pbody.appendChild(pr);
    const dr = document.createElement('tr');
    dr.className = 'project-details'; dr.dataset.projectId = proj.id;
    dr.style.display = 'none';
    dr.innerHTML = `
      <td colspan="9">
        <div class="details-list">
          <ul>
            <li><strong>Business Unit:</strong> ${proj.businessUnit}</li>
            <li><strong>Manager:</strong> ${proj.manager}</li>
            <li><strong>SOW Value:</strong> ${proj.sowValue}</li>
            <li><strong>Original Start Date:</strong> ${proj.originalStart}</li>
            <li><strong>Actual Start Date:</strong> ${proj.actualStart}</li>
            <li><strong>Target End Date:</strong> ${proj.targetEnd}</li>
            <li><strong>Actual End Date:</strong> ${proj.actualEnd || '—'}</li>
            <li><strong>Risk Categorization:</strong> ${proj.riskCategorization}</li>
            <li><strong>Applicable Regulations:</strong> ${proj.regulations}</li>
            <li><strong>Employees:</strong>
              <ul>
                ${proj.employees.map(e => `<li>${e.name} (${e.vendor})</li>`).join('')}
              </ul>
            </li>
          </ul>
        </div>
      </td>
    `;
    pbody.appendChild(dr);
  });
}
renderProjects();
pbody.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const row = btn.closest('tr.project-row');
  if (!row) return;
  if (btn.classList.contains('edit-btn')) {
    window.location.href = 'index.html';
    return;
  }
  const pid     = row.dataset.projectId;
  const details = pbody.querySelector(`tr.project-details[data-project-id="${pid}"]`);
  const open    = details.style.display === '';
  details.style.display = open ? 'none' : '';
  btn.textContent = open ? '+' : '–';
});

// Vendor data & rendering
const vendorData = [
  {
    id: 'v1', name: 'Acme Corp', respExternal: 'Sarah Connor',
    totalSow: '$150,000',
    projects: [
      {
        id: 'pA', name: 'Project Phoenix', respInternal: 'John Doe',
        respExternal: 'Alice Johnson', employeesCount: 2,
        sowValue: '$50,000',
        employees: [
          { first:'Alice', last:'Johnson', email:'alice.johnson@acme.com', start:'2025-01-10', end:'2025-06-30', status:'Active' },
          { first:'Dan',   last:'Brown',   email:'dan.brown@acme.com',   start:'2025-02-01', end:'2025-07-15', status:'Onboarding' }
        ]
      },
      {
        id: 'pB', name: 'Project B', respInternal: 'Jane Smith',
        respExternal: 'Bob Smith', employeesCount: 1,
        sowValue: '$100,000',
        employees: [
          { first:'Bob', last:'Smith', email:'bob.smith@beta.com', start:'2025-03-05', end:'2025-09-30', status:'Inactive' }
        ]
      }
    ]
  },
  {
    id: 'v2', name: 'Beta Ltd', respExternal: 'Tom Baker',
    totalSow: '$80,000',
    projects: [
      {
        id: 'pC', name: 'Project C', respInternal: 'Mike Black',
        respExternal: 'Carol Lee', employeesCount: 1,
        sowValue: '$80,000',
        employees: [
          { first:'Carol', last:'Lee', email:'carol.lee@gamma.com', start:'2025-04-01', end:'2025-12-31', status:'Active' }
        ]
      }
    ]
  }
];
const vbody = document.getElementById('vendors-body');
function renderVendors() {
  vendorData.forEach(vendor => {
    const vr = document.createElement('tr');
    vr.className = 'vendor-row'; vr.dataset.vendorId = vendor.id;
    vr.innerHTML = `
      <td><button class="toggle-btn" data-action="toggle-vendor">+</button></td>
      <td>${vendor.name}</td>
      <td>${vendor.respExternal}</td>
      <td>${vendor.totalSow}</td>
    `;
    vbody.appendChild(vr);
    const prWrapper = document.createElement('tr');
    prWrapper.className = 'vendor-projects'; prWrapper.dataset.vendorId = vendor.id;
    prWrapper.style.display = 'none';
    prWrapper.innerHTML = `
      <td colspan="4">
        <table class="projects-table">
          <thead>
            <tr>
              <th></th>
              <th>Project</th>
              <th>Resp. (Internal)</th>
              <th>Resp. (External)</th>
              <th># Employees</th>
              <th>SOW Value</th>
            </tr>
          </thead>
          <tbody>
            ${vendor.projects.map(proj => `
              <tr class="project-row" data-project-id="${proj.id}">
                <td><button class="toggle-btn" data-action="toggle-project">+</button></td>
                <td>${proj.name}</td>
                <td>${proj.respInternal}</td>
                <td>${proj.respExternal}</td>
                <td>${proj.employeesCount}</td>
                <td>${proj.sowValue}</td>
              </tr>
              <tr class="project-employees" data-project-id="${proj.id}" style="display:none;">
                <td colspan="6">
                  <table class="employees-table">
                    <thead>
                      <tr>
                        <th>First</th><th>Last</th><th>Email</th>
                        <th>Start Date</th><th>End Date</th><th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${proj.employees.map(emp => `
                        <tr>
                          <td>${emp.first}</td>
                          <td>${emp.last}</td>
                          <td>${emp.email}</td>
                          <td>${emp.start}</td>
                          <td>${emp.end}</td>
                          <td>${emp.status}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </td>
    `;
    vbody.appendChild(prWrapper);
  });
}
renderVendors();
vbody.addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'toggle-vendor') {
    const row = btn.closest('tr.vendor-row');
    const vid = row.dataset.vendorId;
    const wrapper = vbody.querySelector(`tr.vendor-projects[data-vendor-id="${vid}"]`);
    const open = wrapper.style.display === '';
    wrapper.style.display = open ? 'none' : '';
    btn.textContent = open ? '+' : '–';
  }
  if (action === 'toggle-project') {
    const prow = btn.closest('tr.project-row');
    const pid  = prow.dataset.projectId;
    const wrapper = vbody.querySelector(`tr.project-employees[data-project-id="${pid}"]`);
    const open = wrapper.style.display === '';
    wrapper.style.display = open ? 'none' : '';
    btn.textContent = open ? '+' : '–';
  }
});