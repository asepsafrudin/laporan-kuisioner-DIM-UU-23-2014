const listEl = document.getElementById('list');
const preview = document.getElementById('preview');
const countEl = document.getElementById('count');
const searchEl = document.getElementById('search');
const refreshBtn = document.getElementById('refresh');
const downloadBtn = document.getElementById('download');
const fileInput = document.getElementById('fileInput');
const filterBasic = document.getElementById('filter_basic');
const filterNonBasic = document.getElementById('filter_nonbasic');
const filterChoice = document.getElementById('filter_choice');
const resetFiltersBtn = document.getElementById('reset_filters');

const FIELD_BASIC = 'Urusan Wajib Terkait Pelayanan Dasar';
const FIELD_NON_BASIC = '  Urusan Wajib Tidak Terkait Pelayanan Dasar  ';
const FIELD_CHOICE = 'Urusan Pilihan';

let data = {}; // loaded JSON
let keys = [];

async function loadJSON() {
  try {
    const resp = await fetch('hasil_laporan.json');
    if (!resp.ok) throw new Error('Fetch failed: ' + resp.status);
    data = await resp.json();
    postLoad();
  } catch (err) {
    console.warn('Automatic fetch failed:', err);
    preview.innerHTML = `<p>Automatic load failed. Use the file input to load <code>hasil_laporan.json</code>.</p>`;
  }
}

function postLoad() {
  keys = Object.keys(data).sort((a,b)=> b.localeCompare(a));
  populateFilters();
  renderList(keys);
  countEl.textContent = keys.length;
  preview.innerHTML = '<p>Select a timestamp to view details.</p>';
}

function getUniqueValues(field){
  const s = new Set();
  for(const k of Object.keys(data)){
    const arr = data[k] || [];
    for(const it of arr){
      const v = it && it[field];
      if (v !== null && v !== undefined){
        const str = String(v).trim();
        if (str) s.add(str);
      }
    }
  }
  return Array.from(s).sort((a,b)=> a.localeCompare(b));
}

function populateSelect(sel, values){
  if (!sel) return;
  sel.innerHTML = '';
  const optAll = document.createElement('option'); optAll.value = ''; optAll.textContent = 'All'; sel.appendChild(optAll);
  for(const v of values){ const o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); }
}

function populateFilters(){
  populateSelect(filterBasic, getUniqueValues(FIELD_BASIC));
  populateSelect(filterNonBasic, getUniqueValues(FIELD_NON_BASIC));
  populateSelect(filterChoice, getUniqueValues(FIELD_CHOICE));
}

function applyFilters(){
  const basic = filterBasic ? filterBasic.value.trim().toLowerCase() : '';
  const nonbasic = filterNonBasic ? filterNonBasic.value.trim().toLowerCase() : '';
  const choice = filterChoice ? filterChoice.value.trim().toLowerCase() : '';
  const q = searchEl.value.trim().toLowerCase();

  const filtered = keys.filter(k=>{
    const arr = data[k] || [];
    // search text
    if (q){
      const v = JSON.stringify(arr).toLowerCase();
      if (!v.includes(q)) return false;
    }
    if (basic){
      if (!arr.some(it=> String(it[FIELD_BASIC]||'').trim().toLowerCase() === basic)) return false;
    }
    if (nonbasic){
      if (!arr.some(it=> String(it[FIELD_NON_BASIC]||'').trim().toLowerCase() === nonbasic)) return false;
    }
    if (choice){
      if (!arr.some(it=> String(it[FIELD_CHOICE]||'').trim().toLowerCase() === choice)) return false;
    }
    return true;
  });

  renderList(filtered);
  countEl.textContent = filtered.length;
}

// wire filter controls
if (filterBasic) filterBasic.addEventListener('change', applyFilters);
if (filterNonBasic) filterNonBasic.addEventListener('change', applyFilters);
if (filterChoice) filterChoice.addEventListener('change', applyFilters);
if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', ()=>{ if (filterBasic) filterBasic.value=''; if (filterNonBasic) filterNonBasic.value=''; if (filterChoice) filterChoice.value=''; applyFilters(); });

function renderList(klist) {
  listEl.innerHTML = '';
  for (const k of klist) {
    const li = document.createElement('li');
    const arr = data[k] || [];
    const first = arr && arr[0] ? arr[0] : {};
    const subtitle = first['Email Address'] || '';
    let metaHtml = `${escapeHtml(subtitle)} — ${arr.length} item(s)`;
    li.innerHTML = `<strong>${k}</strong><div class="meta">${metaHtml}</div>`;
    li.addEventListener('click', ()=> showPreview(k));
    listEl.appendChild(li);
  }
}

function showPreview(k) {
  const arr = data[k] || [];
  const html = arr.map(item=> renderItem(item)).join('\n<hr/>\n');
  preview.innerHTML = html || '<p>No data</p>';
  preview.scrollTop = 0;
}

function renderItem(item) {
  function isEmptyValue(v){
    return v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
  }
  const keys = Object.keys(item).filter(k => !isEmptyValue(item[k]));
  if (keys.length === 0) return '<div class="record"><em>No data to display</em></div>';

  // Summary cards
  const jenis = (item['Urusan Konkuren'] || item['Jenis Urusan'] || '').toString().trim();
  const urusanBidang = (item['Urusan Pilihan'] || item['Urusan Wajib Terkait Pelayanan Dasar'] || item['  Urusan Wajib Tidak Terkait Pelayanan Dasar  '] || '').toString().trim();
  const subKeys = Object.keys(item).filter(k => k.toLowerCase().startsWith('sub urusan'));
  const subVals = subKeys.map(k=> (item[k]||'').toString().trim()).filter(Boolean).join(', ');
  const email = (item['Email Address'] || '').toString().trim();

  // Group fields
  const pusatKeys = keys.filter(k => /pusat/i.test(k));
  const daerahKeys = keys.filter(k => /daerah/i.test(k));

  // Solution / Follow-up detection
  const solusiPusatKeys = Object.keys(item).filter(k => /solusi/i.test(k) && /pusat/i.test(k));
  const tindakPusatKeys = Object.keys(item).filter(k => /tindak/i.test(k) && /pusat/i.test(k));
  const solusiDaerahKeys = Object.keys(item).filter(k => /solusi/i.test(k) && /daerah/i.test(k));
  const tindakDaerahKeys = Object.keys(item).filter(k => /tindak/i.test(k) && /daerah/i.test(k));

  let html = '';
  // summary grid
  html += `<div class="summary-grid">
    <div class="card"><h3>Jenis Urusan</h3><p>${escapeHtml(jenis)}</p></div>
    <div class="card"><h3>Urusan Bidang</h3><p>${escapeHtml(urusanBidang)}</p></div>
    <div class="card"><h3>Sub Urusan</h3><p>${escapeHtml(subVals)}</p></div>
  </div>`;

  if (email) html += `<div class="email-container"><span class="chip">${escapeHtml(email)}</span></div>`;

  // problems section
  html += `<div class="problem-section">
    <div class="problem-col"><h3 style="color: #b45309; border-color: #f97316;">A. Tingkat Pusat</h3><ul class="problem-list">`;
  if (pusatKeys.length === 0) html += '<li><p><em>Tidak ada data</em></p></li>';
  for (const k of pusatKeys){
    const v = escapeHtml(String(item[k]));
    html += `<li><b>${escapeHtml(k)}</b><p>${v}</p></li>`;
  }
  html += `</ul></div><div class="problem-col"><h3 style="color: #10b981; border-color: #34d399;">B. Tingkat Daerah</h3><ul class="problem-list">`;
  if (daerahKeys.length === 0) html += '<li><p><em>Tidak ada data</em></p></li>';
  for (const k of daerahKeys){
    const v = escapeHtml(String(item[k]));
    html += `<li><b>${escapeHtml(k)}</b><p>${v}</p></li>`;
  }
  html += `</ul></div></div>`;

  // solutions
  html += `<h3 style="color:#065f46;margin-top:12px">Solusi & Tindak Lanjut</h3><div class="solution-container">`;
  const addSolutionBlock = (title, k) => {
    const v = escapeHtml(String(item[k]));
    return `<div class="solution-block"><span class="solution-title">${escapeHtml(title)}</span><p>${v}</p></div>`;
  };
  for (const k of solusiPusatKeys) html += addSolutionBlock('Solusi (Pusat)', k);
  for (const k of tindakPusatKeys) html += addSolutionBlock('Tindak Lanjut (Pusat)', k);
  for (const k of solusiDaerahKeys) html += addSolutionBlock('Solusi (Daerah)', k);
  for (const k of tindakDaerahKeys) html += addSolutionBlock('Tindak Lanjut (Daerah)', k);

  // Fallback to generic solution fields if none found
  if (!(solusiPusatKeys.length||tindakPusatKeys.length||solusiDaerahKeys.length||tindakDaerahKeys.length)){
    const gp = item['Solusi terhadap permasalahan umum di tingkat Pusat'] || item['Solusi terhadap permasalahan umum di tingkat Pusat'] || '';
    const gd = item['Solusi  Permasalahan Umum di Tingkat Daerah'] || item['Solusi  Permasalahan Um di Tingkat Daerah'] || '';
    if (gp) html += `<div class="solution-block"><span class="solution-title">Solusi (Pusat)</span><p>${escapeHtml(gp)}</p></div>`;
    if (gd) html += `<div class="solution-block"><span class="follow-up-title">Solusi (Daerah)</span><p>${escapeHtml(gd)}</p></div>`;
  }

  html += `</div>`;
  return `<div class="record">${html}</div>`;
}

function escapeHtml(s){
  return s.replace(/[&<>\"']/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[c]);
}

searchEl.addEventListener('input', (e)=>{
  const q = e.target.value.trim().toLowerCase();
  if (!q) { renderList(keys); countEl.textContent = keys.length; return; }
  const filtered = keys.filter(k=> {
    const v = JSON.stringify(data[k]).toLowerCase();
    return v.includes(q);
  });
  renderList(filtered);
  countEl.textContent = filtered.length;
});

refreshBtn.addEventListener('click', ()=> loadJSON());

downloadBtn.addEventListener('click', ()=>{
  // download current filtered set
  const visible = Array.from(listEl.querySelectorAll('li strong')).map(s=> s.textContent);
  const subset = {};
  for (const k of visible) subset[k] = data[k];
  const blob = new Blob([JSON.stringify(subset, null, 2)], {type:'application/json;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hasil_laporan_subset.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
});

fileInput.addEventListener('change', (e)=>{
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = ()=>{
    try { data = JSON.parse(r.result); postLoad(); }
    catch(err){ preview.innerHTML = '<p>Invalid JSON file.</p>'; }
  };
  r.readAsText(f, 'utf-8');
});

// try auto-load on page open
loadJSON();

// helpful note: if you open via file:// some browsers may block fetch; use a local server like: python -m http.server
