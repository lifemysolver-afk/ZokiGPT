(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const byId = id => document.getElementById(id);

  const content = JSON.parse(byId('site-content').textContent);

  // Populate headings & nav
  byId('siteTitle').textContent = content.siteTitle;
  byId('tagline').textContent = content.tagline;
  byId('ctaPrimary').textContent = content.ctaPrimary;
  byId('aboutBody').textContent = content.about.body;
  byId('year').textContent = new Date().getFullYear();

  // Plan list
  const planList = byId('planList');
  content.plan.items.forEach(txt => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="pill">●</span> <span>${txt}</span>`;
    planList.appendChild(li);
  });

  // Checklist
  const checklistRoot = byId('checklist');
  const savedChecks = JSON.parse(localStorage.getItem('zr-checks') || '[]');
  content.checklist.forEach((item, idx) => {
    const li = document.createElement('li');
    const box = document.createElement('span');
    const label = document.createElement('span');
    box.className = 'checkbox';
    const checked = !!savedChecks[idx];
    box.dataset.checked = checked ? 'true' : 'false';
    box.addEventListener('click', () => {
      const now = box.dataset.checked === 'true' ? 'false' : 'true';
      box.dataset.checked = now;
      const arr = JSON.parse(localStorage.getItem('zr-checks') || '[]');
      arr[idx] = now === 'true';
      localStorage.setItem('zr-checks', JSON.stringify(arr));
    });
    label.textContent = item;
    li.appendChild(box);
    li.appendChild(label);
    checklistRoot.appendChild(li);
  });

  // Contact email
  const email = content.contact.email || 'you@example.com';
  const mail = `mailto:${email}?subject=Zoki%20Reset&body=Krace: sta hoces, od kada, sta si probao, gde si zaglavio.`;
  const contactBtn = byId('contactEmail');
  contactBtn.href = mail;
  contactBtn.textContent = `Piši: ${email}`;

  // Oura storage
  const OURA_KEY = 'zr-oura';
  const readOura = () => JSON.parse(localStorage.getItem(OURA_KEY) || '[]');
  const writeOura = (rows) => localStorage.setItem(OURA_KEY, JSON.stringify(rows.slice(-7))); // keep last 7
  const ouraForm = byId('ouraForm');
  const ouraStatus = byId('ouraStatus');
  const ouraTable = byId('ouraTable');

  const renderTable = () => {
    const rows = readOura();
    if (!rows.length) { ouraTable.textContent = 'Nema unosa još.'; return; }
    const html = [`<div class="grid grid-3">`,
      `<div class="muted">Datum</div><div class="muted">Readiness / Sleep</div><div class="muted">Koraci / Osećaj</div>`,
      ...rows.map(r => `<div>${r.date}</div><div>${r.Readiness||'-'} / ${r.Sleep||'-'}</div><div>${r.Koraci||'-'} / ${r["Osećaj (1–10)"]||'-'}</div>`),
      `</div>`].join('');
    ouraTable.innerHTML = html;
    // set KPI from latest
    const last = rows[rows.length-1];
    byId('kpi-readiness').textContent = last.Readiness || '–';
    byId('kpi-sleep').textContent = last.Sleep || '–';
    byId('kpi-steps').textContent = last.Koraci || '–';
  };

  ouraForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = new FormData(ouraForm);
    const row = {};
    for (const [k,v] of form.entries()) row[k] = v.trim();
    row.date = new Date().toISOString().slice(0,10);
    const rows = readOura();
    rows.push(row);
    writeOura(rows);
    ouraStatus.textContent = 'Sačuvano.';
    renderTable();

  // Oura export/import on landing
  const exp = document.getElementById('ouraExportIndex');
  const imp = document.getElementById('ouraImportIndex');
  if (exp) exp.addEventListener('click', () => {
    const rows = readOura();
    const blob = new Blob([JSON.stringify(rows, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = 'oura-data.json'; a.click(); URL.revokeObjectURL(url);
  });
  if (imp) imp.addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const text = await file.text();
    try { const rows = JSON.parse(text); if (Array.isArray(rows)) { writeOura(rows); renderTable(); alert('Uvezeno.'); } else { alert('Nevažeći format.'); } }
    catch { alert('Greška pri čitanju JSON-a.'); }
  });

  // Contact form
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');
  if (contactForm) contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    contactStatus.textContent = 'Šaljem...';
    const form = new FormData(contactForm);
    const payload = Object.fromEntries(form.entries());
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await r.json();
      if (r.ok) {
        contactStatus.textContent = 'Poslato. Proveri email.';
        contactForm.reset();
      } else {
        contactStatus.textContent = (data && data.error) ? data.error : 'Greška. Pokušaj kasnije.';
      }
    } catch (err) {
      contactStatus.textContent = 'Greška mreže.';
    }
  });
    ouraForm.reset();
  });
  renderTable();

  // Oura export/import on landing
  const exp = document.getElementById('ouraExportIndex');
  const imp = document.getElementById('ouraImportIndex');
  if (exp) exp.addEventListener('click', () => {
    const rows = readOura();
    const blob = new Blob([JSON.stringify(rows, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = 'oura-data.json'; a.click(); URL.revokeObjectURL(url);
  });
  if (imp) imp.addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const text = await file.text();
    try { const rows = JSON.parse(text); if (Array.isArray(rows)) { writeOura(rows); renderTable(); alert('Uvezeno.'); } else { alert('Nevažeći format.'); } }
    catch { alert('Greška pri čitanju JSON-a.'); }
  });

  // Contact form
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');
  if (contactForm) contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    contactStatus.textContent = 'Šaljem...';
    const form = new FormData(contactForm);
    const payload = Object.fromEntries(form.entries());
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await r.json();
      if (r.ok) {
        contactStatus.textContent = 'Poslato. Proveri email.';
        contactForm.reset();
      } else {
        contactStatus.textContent = (data && data.error) ? data.error : 'Greška. Pokušaj kasnije.';
      }
    } catch (err) {
      contactStatus.textContent = 'Greška mreže.';
    }
  });

  // Journal
  const J_KEY = 'zr-journal';
  const jText = byId('journalText');
  const saveJ = byId('saveJournal');
  const exportJ = byId('exportJournal');
  jText.value = localStorage.getItem(J_KEY) || '';
  saveJ.addEventListener('click', () => {
    localStorage.setItem(J_KEY, jText.value);
    saveJ.textContent = 'Sačuvano ✔';
    setTimeout(()=> saveJ.textContent = 'Sačuvaj unos', 1200);
  });
  exportJ.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ journal: localStorage.getItem(J_KEY)||'', exportedAt: new Date().toISOString() }, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'zoki-journal.json'; a.click();
    URL.revokeObjectURL(url);
  });

})();

// Track page view (no-op if Upstash not configured)
fetch('/api/track', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ key: 'stats:index:views' }) }).catch(()=>{});

// CSV import for Oura via PapaParse
const csvInput = document.getElementById('ouraCsvInput');
if (csvInput) {
  csvInput.addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      complete: (results) => {
        try {
          const rows = results.data.filter(r => r && Object.keys(r).length);
          const mapped = rows.map(r => {
            // Flexible column detection
            const get = (keys) => {
              for (const k of keys) {
                if (r[k] !== undefined && r[k] !== null && r[k] !== '') return r[k];
                // Try case-insensitive
                const found = Object.keys(r).find(x => x.toLowerCase() === String(k).toLowerCase());
                if (found) return r[found];
              }
              return null;
            };
            const date = get(['date','Date','day','Day','timestamp']) || '';
            const readiness = get(['readiness','Readiness','readiness_score','Readiness Score','score']) || null;
            const sleep = get(['sleep','Sleep','sleep_score','Sleep Score']) || null;
            const steps = get(['steps','Steps','step_count','daily_steps']) || null;
            const mood = get(['mood','feeling','Osećaj (1–10)','osecaj','osećaj']) || null;
            return { date: String(date).slice(0,10), Readiness: readiness, Sleep: sleep, Koraci: steps, "Osećaj (1–10)": mood };
          }).filter(x => x.date);
          const current = JSON.parse(localStorage.getItem('zr-oura') || '[]');
          const merged = [...current, ...mapped].sort((a,b) => String(a.date).localeCompare(String(b.date)));
          localStorage.setItem('zr-oura', JSON.stringify(merged.slice(-60))); // cap 60 dana
          alert('CSV uvezen. Podaci su dodati.');
          try { renderTable(); } catch {}
        } catch (err) {
          alert('Greška pri uvozu CSV-a.');
        }
      }
    });
  });
}

// Journal to PDF via jsPDF
const pdfBtn = document.getElementById('exportJournalPDF');
if (pdfBtn) {
  pdfBtn.addEventListener('click', async () => {
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit:'pt', format:'a4' });
      const text = localStorage.getItem('zr-journal') || '';
      const margin = 48, maxWidth = 500;
      doc.setFont('helvetica','bold'); doc.setFontSize(18);
      doc.text('Zoki Reset – Dnevnik', margin, 64);
      doc.setFont('helvetica','normal'); doc.setFontSize(12);
      const lines = doc.splitTextToSize(text || '(prazno)', maxWidth);
      let y = 96;
      lines.forEach(line => {
        if (y > 770) { doc.addPage(); y = 64; }
        doc.text(line, margin, y); y += 18;
      });
      doc.save('zoki-dnevnik.pdf');
    } catch (e) {
      alert('Greška pri PDF eksportu.');
    }
  });
}
