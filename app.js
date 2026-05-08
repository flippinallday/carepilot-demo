const seed = {
  visits: [
    { id: 1, client: 'Maria Lopez', time: '8:00 AM - 12:00 PM', caregiver: 'Tanya R.', status: 'In progress', rate: 38, evv: 'Clocked in', tasks: 'Meal prep, meds reminder, mobility' },
    { id: 2, client: 'George Miller', time: '10:00 AM - 2:00 PM', caregiver: 'Unassigned', status: 'Open', rate: 36, evv: 'Missing caregiver', tasks: 'Bathing, light housekeeping' },
    { id: 3, client: 'Anika Shah', time: '1:00 PM - 5:00 PM', caregiver: 'Luis M.', status: 'Assigned', rate: 42, evv: 'Ready', tasks: 'Companionship, transport' },
    { id: 4, client: 'Robert Chen', time: '6:00 PM - 10:00 PM', caregiver: 'Nina P.', status: 'Assigned', rate: 40, evv: 'Ready', tasks: 'Dinner, fall-risk watch' }
  ],
  clients: [
    { name: 'Maria Lopez', risk: 'Medium fall risk', plan: '5 days/week' },
    { name: 'George Miller', risk: 'Needs weekend coverage', plan: 'Daily mornings' },
    { name: 'Anika Shah', risk: 'Daughter requested update', plan: '3 days/week' }
  ],
  caregivers: [
    { name: 'Tanya R.', status: 'On shift', hours: 32 },
    { name: 'Luis M.', status: 'Available tomorrow', hours: 26 },
    { name: 'Nina P.', status: 'Evenings only', hours: 18 }
  ]
};
const key = 'carepilot-v1';
let data = JSON.parse(localStorage.getItem(key) || JSON.stringify(seed));
const save = () => localStorage.setItem(key, JSON.stringify(data));
const money = n => n.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function render() {
  const filter = document.getElementById('statusFilter').value;
  const visits = filter === 'all' ? data.visits : data.visits.filter(v => v.status === filter);
  document.getElementById('todayVisits').textContent = data.visits.length;
  document.getElementById('openShifts').textContent = data.visits.filter(v => v.status === 'Open').length;
  document.getElementById('evvIssues').textContent = data.visits.filter(v => /missing/i.test(v.evv)).length;
  document.getElementById('weeklyRevenue').textContent = money(data.visits.reduce((sum, v) => sum + v.rate * 4 * 5, 0));

  document.getElementById('schedule').innerHTML = visits.map(v => `
    <div class="item">
      <div class="item-top"><div><div class="title">${v.client}</div><div class="meta">${v.time} · ${v.caregiver} · ${money(v.rate)}/hr</div></div><span class="pill ${v.status}">${v.status}</span></div>
      <div class="meta">${v.tasks}</div>
      <div class="actions">
        <button onclick="setStatus(${v.id}, 'Assigned')">Assign</button>
        <button onclick="setStatus(${v.id}, 'In progress')">Clock in</button>
        <button onclick="setStatus(${v.id}, 'Complete')">Complete</button>
      </div>
    </div>`).join('');

  const alerts = [
    ...data.visits.filter(v => v.status === 'Open').map(v => [`Open shift`, `${v.client} · ${v.time}`]),
    ...data.visits.filter(v => /missing/i.test(v.evv)).map(v => [`EVV issue`, `${v.client} · ${v.evv}`]),
    [`Care plan reminder`, `Send family update for Anika Shah`]
  ];
  document.getElementById('alerts').innerHTML = alerts.map(a => `<div class="item"><div class="item-top"><span class="title">${a[0]}</span><span class="pill issue">Review</span></div><div class="meta">${a[1]}</div></div>`).join('');
  document.getElementById('clients').innerHTML = data.clients.map(c => `<div class="item"><div class="title">${c.name}</div><div class="meta">${c.plan} · ${c.risk}</div></div>`).join('');
  document.getElementById('caregivers').innerHTML = data.caregivers.map(c => `<div class="item"><div class="title">${c.name}</div><div class="meta">${c.status} · ${c.hours} hrs/week</div></div>`).join('');
  document.getElementById('billing').innerHTML = data.visits.filter(v => v.status === 'Complete').map(v => `<div class="item"><div class="title">${v.client}</div><div class="meta">Ready to invoice · ${money(v.rate * 4)}</div></div>`).join('') || '<div class="muted">No completed visits ready yet.</div>';
}
window.setStatus = (id, status) => {
  const visit = data.visits.find(v => v.id === id);
  visit.status = status;
  if (status === 'Complete') visit.evv = 'Verified';
  if (status === 'In progress') visit.evv = 'Clocked in';
  if (status === 'Assigned' && visit.caregiver === 'Unassigned') visit.caregiver = 'Next available caregiver';
  save(); render();
};

document.getElementById('statusFilter').addEventListener('change', render);
document.getElementById('addVisit').addEventListener('click', () => document.getElementById('visitDialog').showModal());
document.getElementById('saveVisit').addEventListener('click', e => {
  const client = document.getElementById('clientInput').value.trim();
  const time = document.getElementById('timeInput').value.trim();
  if (!client || !time) return;
  data.visits.push({ id: Date.now(), client, time, caregiver: document.getElementById('caregiverInput').value.trim() || 'Unassigned', status: 'Open', rate: Number(document.getElementById('rateInput').value || 36), evv: 'Missing caregiver', tasks: 'New visit — add care tasks' });
  save(); setTimeout(render, 0);
});
render();
