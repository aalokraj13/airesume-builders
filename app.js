/* ══════════════════════════════════════════
   RESUMEFORGE — APP.JS
   Complete Resume Builder Logic
══════════════════════════════════════════ */

// ── STATE ──────────────────────────────────
const state = {
  template: 'minimal',
  zoom: 1,
  skills: [],
  experience: [],
  education: [],
  projects: [],
  certifications: [],
  darkMode: false,
  isPremium: false,
};

let expCount = 0, eduCount = 0, projCount = 0, certCount = 0;

// ── INIT ────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  initNavTabs();
  initTemplatePills();
  initZoom();
  initDarkMode();
  initDragDrop();
  initAtsModal();
  addExperience();  // Start with one empty entry
  addEducation();
  updatePreview();
  updateAtsScore();
});

// ── NAV TABS ────────────────────────────────
function initNavTabs() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Hide all
      document.getElementById('builderTab').style.display = 'none';
      document.getElementById('coverTab').classList.add('hidden');
      document.getElementById('premiumTab').classList.add('hidden');

      if (tab === 'builder') {
        document.getElementById('builderTab').style.display = '';
      } else if (tab === 'cover') {
        document.getElementById('coverTab').classList.remove('hidden');
      } else if (tab === 'premium') {
        document.getElementById('premiumTab').classList.remove('hidden');
      }
    });
  });
}

// ── TEMPLATE SWITCHER ────────────────────────
function initTemplatePills() {
  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.template = pill.dataset.tpl;
      updatePreview();
    });
  });
}

// ── DARK MODE ────────────────────────────────
function initDarkMode() {
  const btn = document.getElementById('darkModeToggle');
  const saved = localStorage.getItem('rf_darkmode');
  if (saved === 'true') { toggleDark(true); }
  btn.addEventListener('click', () => toggleDark(!state.darkMode));
}
function toggleDark(on) {
  state.darkMode = on;
  document.body.setAttribute('data-theme', on ? 'dark' : 'light');
  document.getElementById('darkModeToggle').textContent = on ? '☀️' : '🌙';
  localStorage.setItem('rf_darkmode', on);
}

// ── ZOOM ────────────────────────────────────
function initZoom() {
  document.getElementById('zoomIn').addEventListener('click', () => adjustZoom(0.1));
  document.getElementById('zoomOut').addEventListener('click', () => adjustZoom(-0.1));
}
function adjustZoom(delta) {
  state.zoom = Math.min(1.5, Math.max(0.4, state.zoom + delta));
  document.getElementById('resumePaper').style.transform = `scale(${state.zoom})`;
  document.getElementById('zoomVal').textContent = Math.round(state.zoom * 100) + '%';
}

// ── SKILLS ──────────────────────────────────
function handleSkillInput(e) {
  if (e.key === 'Enter') { e.preventDefault(); addSkill(); }
}
function addSkill() {
  const input = document.getElementById('skillInput');
  const val = input.value.trim();
  if (!val || state.skills.includes(val)) { input.value = ''; return; }
  state.skills.push(val);
  input.value = '';
  renderSkillTags();
  updatePreview();
  updateAtsScore();
}
function removeSkill(idx) {
  state.skills.splice(idx, 1);
  renderSkillTags();
  updatePreview();
  updateAtsScore();
}
function renderSkillTags() {
  const container = document.getElementById('skillsTags');
  container.innerHTML = state.skills.map((s, i) =>
    `<span class="skill-tag">${s}<button onclick="removeSkill(${i})">×</button></span>`
  ).join('');
}

// ── EXPERIENCE ──────────────────────────────
function addExperience() {
  const id = expCount++;
  state.experience.push({ id, role: '', company: '', start: '', end: '', current: false, desc: '', bullets: '' });
  renderExperienceList();
}
function removeExperience(id) {
  state.experience = state.experience.filter(e => e.id !== id);
  renderExperienceList();
  updatePreview();
}
function renderExperienceList() {
  const container = document.getElementById('experienceList');
  container.innerHTML = state.experience.map(e => `
    <div class="entry-card" id="exp-${e.id}">
      <div class="entry-header">
        <span class="entry-title-text">${e.role || 'New Experience'} ${e.company ? '@ ' + e.company : ''}</span>
        <div class="entry-actions">
          <button onclick="removeExperience(${e.id})" title="Remove">🗑</button>
        </div>
      </div>
      <div class="entry-body">
        <div class="field-row two-col">
          <div class="field">
            <label>Job Title</label>
            <input type="text" value="${e.role}" placeholder="Software Engineer"
              oninput="updateExp(${e.id}, 'role', this.value)" />
          </div>
          <div class="field">
            <label>Company</label>
            <input type="text" value="${e.company}" placeholder="Google"
              oninput="updateExp(${e.id}, 'company', this.value)" />
          </div>
        </div>
        <div class="field-row two-col">
          <div class="field">
            <label>Start Date</label>
            <input type="text" value="${e.start}" placeholder="Jan 2022"
              oninput="updateExp(${e.id}, 'start', this.value)" />
          </div>
          <div class="field">
            <label>End Date</label>
            <input type="text" value="${e.end}" placeholder="Present"
              oninput="updateExp(${e.id}, 'end', this.value)" />
          </div>
        </div>
        <div class="field">
          <div class="field-label-row">
            <label>Description / Bullet Points</label>
            <button class="improve-btn" onclick="improveBullets(${e.id})">✨ AI Improve</button>
          </div>
          <textarea rows="4" placeholder="- Led team of 5 engineers&#10;- Increased performance by 40%"
            oninput="updateExp(${e.id}, 'bullets', this.value)">${e.bullets}</textarea>
        </div>
      </div>
    </div>
  `).join('');
}
function updateExp(id, field, value) {
  const exp = state.experience.find(e => e.id === id);
  if (exp) { exp[field] = value; }
  // Update header text live
  const header = document.querySelector(`#exp-${id} .entry-title-text`);
  if (header) header.textContent = `${exp.role || 'New Experience'} ${exp.company ? '@ ' + exp.company : ''}`;
  updatePreview();
  updateAtsScore();
}

// ── EDUCATION ──────────────────────────────
function addEducation() {
  const id = eduCount++;
  state.education.push({ id, degree: '', school: '', year: '', gpa: '' });
  renderEducationList();
}
function removeEducation(id) {
  state.education = state.education.filter(e => e.id !== id);
  renderEducationList(); updatePreview();
}
function renderEducationList() {
  const container = document.getElementById('educationList');
  container.innerHTML = state.education.map(e => `
    <div class="entry-card" id="edu-${e.id}">
      <div class="entry-header">
        <span class="entry-title-text">${e.degree || 'Degree'} ${e.school ? '— ' + e.school : ''}</span>
        <div class="entry-actions"><button onclick="removeEducation(${e.id})">🗑</button></div>
      </div>
      <div class="entry-body">
        <div class="field-row two-col">
          <div class="field">
            <label>Degree / Course</label>
            <input type="text" value="${e.degree}" placeholder="B.Tech Computer Science"
              oninput="updateEdu(${e.id}, 'degree', this.value)" />
          </div>
          <div class="field">
            <label>School / University</label>
            <input type="text" value="${e.school}" placeholder="IIT Delhi"
              oninput="updateEdu(${e.id}, 'school', this.value)" />
          </div>
        </div>
        <div class="field-row two-col">
          <div class="field">
            <label>Year / Duration</label>
            <input type="text" value="${e.year}" placeholder="2018 – 2022"
              oninput="updateEdu(${e.id}, 'year', this.value)" />
          </div>
          <div class="field">
            <label>GPA / Percentage</label>
            <input type="text" value="${e.gpa}" placeholder="8.5 / 10"
              oninput="updateEdu(${e.id}, 'gpa', this.value)" />
          </div>
        </div>
      </div>
    </div>
  `).join('');
}
function updateEdu(id, field, value) {
  const edu = state.education.find(e => e.id === id);
  if (edu) { edu[field] = value; }
  const header = document.querySelector(`#edu-${id} .entry-title-text`);
  if (header) header.textContent = `${edu.degree || 'Degree'} ${edu.school ? '— ' + edu.school : ''}`;
  updatePreview();
}

// ── PROJECTS ────────────────────────────────
function addProject() {
  const id = projCount++;
  state.projects.push({ id, name: '', link: '', desc: '', tech: '' });
  renderProjectList();
}
function removeProject(id) {
  state.projects = state.projects.filter(p => p.id !== id);
  renderProjectList(); updatePreview();
}
function renderProjectList() {
  const container = document.getElementById('projectList');
  container.innerHTML = state.projects.map(p => `
    <div class="entry-card" id="proj-${p.id}">
      <div class="entry-header">
        <span class="entry-title-text">${p.name || 'New Project'}</span>
        <div class="entry-actions"><button onclick="removeProject(${p.id})">🗑</button></div>
      </div>
      <div class="entry-body">
        <div class="field-row two-col">
          <div class="field">
            <label>Project Name</label>
            <input type="text" value="${p.name}" placeholder="E-Commerce App"
              oninput="updateProj(${p.id}, 'name', this.value)" />
          </div>
          <div class="field">
            <label>Link (optional)</label>
            <input type="text" value="${p.link}" placeholder="github.com/user/project"
              oninput="updateProj(${p.id}, 'link', this.value)" />
          </div>
        </div>
        <div class="field">
          <label>Tech Stack</label>
          <input type="text" value="${p.tech}" placeholder="React, Node.js, MongoDB"
            oninput="updateProj(${p.id}, 'tech', this.value)" />
        </div>
        <div class="field">
          <label>Description</label>
          <textarea rows="3" placeholder="Built a full-stack app with..."
            oninput="updateProj(${p.id}, 'desc', this.value)">${p.desc}</textarea>
        </div>
      </div>
    </div>
  `).join('');
}
function updateProj(id, field, value) {
  const proj = state.projects.find(p => p.id === id);
  if (proj) { proj[field] = value; }
  const header = document.querySelector(`#proj-${id} .entry-title-text`);
  if (header) header.textContent = proj.name || 'New Project';
  updatePreview();
}

// ── CERTIFICATIONS ──────────────────────────
function addCertification() {
  const id = certCount++;
  state.certifications.push({ id, name: '', issuer: '', year: '' });
  renderCertificationList();
}
function removeCertification(id) {
  state.certifications = state.certifications.filter(c => c.id !== id);
  renderCertificationList(); updatePreview();
}
function renderCertificationList() {
  const container = document.getElementById('certificationList');
  container.innerHTML = state.certifications.map(c => `
    <div class="entry-card" id="cert-${c.id}">
      <div class="entry-header">
        <span class="entry-title-text">${c.name || 'New Certification'}</span>
        <div class="entry-actions"><button onclick="removeCertification(${c.id})">🗑</button></div>
      </div>
      <div class="entry-body">
        <div class="field-row two-col">
          <div class="field">
            <label>Certification Name</label>
            <input type="text" value="${c.name}" placeholder="AWS Solutions Architect"
              oninput="updateCert(${c.id}, 'name', this.value)" />
          </div>
          <div class="field">
            <label>Issuing Organization</label>
            <input type="text" value="${c.issuer}" placeholder="Amazon Web Services"
              oninput="updateCert(${c.id}, 'issuer', this.value)" />
          </div>
        </div>
        <div class="field">
          <label>Year</label>
          <input type="text" value="${c.year}" placeholder="2024"
            oninput="updateCert(${c.id}, 'year', this.value)" />
        </div>
      </div>
    </div>
  `).join('');
}
function updateCert(id, field, value) {
  const cert = state.certifications.find(c => c.id === id);
  if (cert) { cert[field] = value; }
  const header = document.querySelector(`#cert-${id} .entry-title-text`);
  if (header) header.textContent = cert.name || 'New Certification';
  updatePreview();
}

// ── LIVE PREVIEW ────────────────────────────
function updatePreview() {
  const data = collectData();
  const paper = document.getElementById('resumePaper');
  paper.innerHTML = renderResume(data, state.template);
  saveToStorage();
}

function collectData() {
  return {
    name: v('fullName'), email: v('email'), phone: v('phone'),
    linkedin: v('linkedin'), portfolio: v('portfolio'),
    location: v('location'), jobTitle: v('jobTitle'),
    summary: v('summary'),
    skills: [...state.skills],
    experience: state.experience,
    education: state.education,
    projects: state.projects,
    certifications: state.certifications,
  };
}
function v(id) { return (document.getElementById(id)?.value || '').trim(); }

// ── RESUME RENDERERS ────────────────────────
function renderResume(d, template) {
  const watermark = `<div class="resume-watermark">Made with ResumeForge</div>`;
  if (template === 'minimal') return renderMinimal(d) + watermark;
  if (template === 'professional') return renderProfessional(d) + watermark;
  if (template === 'modern') return renderModern(d) + watermark;
  return renderMinimal(d) + watermark;
}

function contactLine(d) {
  const parts = [d.email, d.phone, d.location, d.linkedin, d.portfolio].filter(Boolean);
  return parts.map(p => `<span>${escHtml(p)}</span>`).join('');
}

function renderBullets(text) {
  if (!text) return '';
  const lines = text.split('\n').filter(l => l.trim());
  return `<ul class="r-bullets">${lines.map(l => `<li>${escHtml(l.replace(/^[-•*]\s*/, ''))}</li>`).join('')}</ul>`;
}

function escHtml(str) {
  return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* Template: MINIMAL */
function renderMinimal(d) {
  if (!d.name && !d.email && !d.summary && d.skills.length === 0 && d.experience.every(e => !e.role)) {
    return `<div class="empty-state"><div class="empty-icon">📄</div><p>Start filling the form to see your resume!</p></div>`;
  }
  let html = `<div class="tpl-minimal">`;

  // Header
  html += `<div class="r-header">
    <div class="r-name">${escHtml(d.name) || 'Your Name'}</div>
    ${d.jobTitle ? `<div class="r-title">${escHtml(d.jobTitle)}</div>` : ''}
    <div class="r-contacts">${contactLine(d)}</div>
  </div>`;

  // Summary
  if (d.summary) {
    html += `<div class="r-section"><div class="r-section-title">Professional Summary</div>
      <div class="r-summary">${escHtml(d.summary)}</div></div>`;
  }

  // Skills
  if (d.skills.length > 0) {
    html += `<div class="r-section"><div class="r-section-title">Skills</div>
      <div class="r-skills-wrap">${d.skills.map(s => `<span class="r-skill">${escHtml(s)}</span>`).join('')}</div>
    </div>`;
  }

  // Experience
  const exps = d.experience.filter(e => e.role || e.company);
  if (exps.length > 0) {
    html += `<div class="r-section"><div class="r-section-title">Work Experience</div>`;
    exps.forEach(e => {
      html += `<div class="r-entry">
        <div class="r-entry-head">
          <div><div class="r-entry-title">${escHtml(e.role)}</div>
          <div class="r-entry-sub">${escHtml(e.company)}</div></div>
          <div class="r-entry-date">${escHtml(e.start)}${e.end ? ' – ' + e.end : ''}</div>
        </div>
        ${e.bullets ? renderBullets(e.bullets) : ''}
      </div>`;
    });
    html += `</div>`;
  }

  // Education
  const edus = d.education.filter(e => e.degree || e.school);
  if (edus.length > 0) {
    html += `<div class="r-section"><div class="r-section-title">Education</div>`;
    edus.forEach(e => {
      html += `<div class="r-entry">
        <div class="r-entry-head">
          <div><div class="r-entry-title">${escHtml(e.degree)}</div>
          <div class="r-entry-sub">${escHtml(e.school)}</div></div>
          <div class="r-entry-date">${escHtml(e.year)}${e.gpa ? ' · GPA: ' + e.gpa : ''}</div>
        </div>
      </div>`;
    });
    html += `</div>`;
  }

  // Projects
  const projs = d.projects.filter(p => p.name);
  if (projs.length > 0) {
    html += `<div class="r-section"><div class="r-section-title">Projects</div>`;
    projs.forEach(p => {
      html += `<div class="r-entry">
        <div class="r-entry-head">
          <div><div class="r-entry-title">${escHtml(p.name)}${p.link ? ` <span style="font-size:0.75rem;color:#9e988f">— ${escHtml(p.link)}</span>` : ''}</div>
          ${p.tech ? `<div class="r-entry-sub">${escHtml(p.tech)}</div>` : ''}</div>
        </div>
        ${p.desc ? `<div class="r-entry-desc">${escHtml(p.desc)}</div>` : ''}
      </div>`;
    });
    html += `</div>`;
  }

  // Certifications
  const certs = d.certifications.filter(c => c.name);
  if (certs.length > 0) {
    html += `<div class="r-section"><div class="r-section-title">Certifications</div>`;
    certs.forEach(c => {
      html += `<div class="r-entry"><div class="r-entry-head">
        <div><div class="r-entry-title">${escHtml(c.name)}</div>
        ${c.issuer ? `<div class="r-entry-sub">${escHtml(c.issuer)}</div>` : ''}</div>
        <div class="r-entry-date">${escHtml(c.year)}</div>
      </div></div>`;
    });
    html += `</div>`;
  }

  html += `</div>`;
  return html;
}

/* Template: PROFESSIONAL */
function renderProfessional(d) {
  let sidebar = `
    <div class="r-sidebar">
      <div class="r-name">${escHtml(d.name) || 'Your Name'}</div>
      ${d.jobTitle ? `<div class="r-title">${escHtml(d.jobTitle)}</div>` : ''}
      <div class="r-sidebar-section">
        <div class="r-sidebar-section-title">Contact</div>
        ${d.email ? `<div class="r-contact-item">✉ ${escHtml(d.email)}</div>` : ''}
        ${d.phone ? `<div class="r-contact-item">📞 ${escHtml(d.phone)}</div>` : ''}
        ${d.location ? `<div class="r-contact-item">📍 ${escHtml(d.location)}</div>` : ''}
        ${d.linkedin ? `<div class="r-contact-item">🔗 ${escHtml(d.linkedin)}</div>` : ''}
        ${d.portfolio ? `<div class="r-contact-item">🌐 ${escHtml(d.portfolio)}</div>` : ''}
      </div>
      ${d.skills.length > 0 ? `
        <div class="r-sidebar-section">
          <div class="r-sidebar-section-title">Skills</div>
          ${d.skills.map(s => `<div class="r-skill-pro">${escHtml(s)}</div>`).join('')}
        </div>` : ''}
      ${d.certifications.filter(c=>c.name).length > 0 ? `
        <div class="r-sidebar-section">
          <div class="r-sidebar-section-title">Certifications</div>
          ${d.certifications.filter(c=>c.name).map(c => `<div class="r-skill-pro">${escHtml(c.name)}</div>`).join('')}
        </div>` : ''}
    </div>`;

  let main = `<div class="r-main">`;
  if (d.summary) {
    main += `<div class="r-section"><div class="r-section-title">About Me</div>
      <div class="r-summary">${escHtml(d.summary)}</div></div>`;
  }
  const exps = d.experience.filter(e => e.role || e.company);
  if (exps.length > 0) {
    main += `<div class="r-section"><div class="r-section-title">Experience</div>`;
    exps.forEach(e => {
      main += `<div class="r-entry">
        <div class="r-entry-head">
          <div><div class="r-entry-title">${escHtml(e.role)}</div>
          <div class="r-entry-sub">${escHtml(e.company)}</div></div>
          <div class="r-entry-date">${escHtml(e.start)}${e.end ? ' – ' + e.end : ''}</div>
        </div>
        ${e.bullets ? renderBullets(e.bullets) : ''}
      </div>`;
    });
    main += `</div>`;
  }
  const edus = d.education.filter(e => e.degree || e.school);
  if (edus.length > 0) {
    main += `<div class="r-section"><div class="r-section-title">Education</div>`;
    edus.forEach(e => {
      main += `<div class="r-entry"><div class="r-entry-head">
        <div><div class="r-entry-title">${escHtml(e.degree)}</div>
        <div class="r-entry-sub">${escHtml(e.school)}</div></div>
        <div class="r-entry-date">${escHtml(e.year)}</div>
      </div></div>`;
    });
    main += `</div>`;
  }
  const projs = d.projects.filter(p => p.name);
  if (projs.length > 0) {
    main += `<div class="r-section"><div class="r-section-title">Projects</div>`;
    projs.forEach(p => {
      main += `<div class="r-entry"><div class="r-entry-head">
        <div><div class="r-entry-title">${escHtml(p.name)}</div>
        ${p.tech ? `<div class="r-entry-sub">${escHtml(p.tech)}</div>` : ''}</div>
      </div>
      ${p.desc ? `<div style="font-size:0.81rem;color:#3a3530;margin-top:4px">${escHtml(p.desc)}</div>` : ''}
      </div>`;
    });
    main += `</div>`;
  }
  main += `</div>`;
  return `<div class="tpl-professional">${sidebar}${main}</div>`;
}

/* Template: MODERN */
function renderModern(d) {
  const topBar = `
    <div class="r-top-bar">
      <div class="r-name">${escHtml(d.name) || 'Your Name'}</div>
      ${d.jobTitle ? `<div class="r-title">${escHtml(d.jobTitle)}</div>` : ''}
      <div class="r-contacts">${contactLine(d)}</div>
    </div>`;

  let mainCol = '';
  if (d.summary) {
    mainCol += `<div class="r-section"><div class="r-section-title">Summary</div>
      <div class="r-summary">${escHtml(d.summary)}</div></div>`;
  }
  const exps = d.experience.filter(e => e.role || e.company);
  if (exps.length > 0) {
    mainCol += `<div class="r-section"><div class="r-section-title">Experience</div>`;
    exps.forEach(e => {
      mainCol += `<div class="r-entry">
        <div class="r-entry-title">${escHtml(e.role)}</div>
        <div class="r-entry-sub">${escHtml(e.company)}</div>
        <div class="r-entry-date">${escHtml(e.start)}${e.end ? ' – ' + e.end : ''}</div>
        ${e.bullets ? renderBullets(e.bullets) : ''}
      </div>`;
    });
    mainCol += `</div>`;
  }
  const edus = d.education.filter(e => e.degree || e.school);
  if (edus.length > 0) {
    mainCol += `<div class="r-section"><div class="r-section-title">Education</div>`;
    edus.forEach(e => {
      mainCol += `<div class="r-entry">
        <div class="r-entry-title">${escHtml(e.degree)}</div>
        <div class="r-entry-sub">${escHtml(e.school)}</div>
        <div class="r-entry-date">${escHtml(e.year)}</div>
      </div>`;
    });
    mainCol += `</div>`;
  }

  let sideCol = '';
  if (d.skills.length > 0) {
    sideCol += `<div class="r-section"><div class="r-section-title">Skills</div>
      <div class="r-skills-wrap">${d.skills.map(s => `<span class="r-skill-modern">${escHtml(s)}</span>`).join('')}</div>
    </div>`;
  }
  const projs = d.projects.filter(p => p.name);
  if (projs.length > 0) {
    sideCol += `<div class="r-section"><div class="r-section-title">Projects</div>`;
    projs.forEach(p => {
      sideCol += `<div class="r-entry">
        <div class="r-entry-title" style="font-size:0.82rem">${escHtml(p.name)}</div>
        ${p.tech ? `<div style="font-size:0.75rem;color:#c8401a">${escHtml(p.tech)}</div>` : ''}
        ${p.desc ? `<div style="font-size:0.78rem;color:#6b6560;margin-top:3px">${escHtml(p.desc)}</div>` : ''}
      </div>`;
    });
    sideCol += `</div>`;
  }
  const certs = d.certifications.filter(c => c.name);
  if (certs.length > 0) {
    sideCol += `<div class="r-section"><div class="r-section-title">Certifications</div>`;
    certs.forEach(c => {
      sideCol += `<div class="r-entry">
        <div class="r-entry-title" style="font-size:0.82rem">${escHtml(c.name)}</div>
        ${c.issuer ? `<div style="font-size:0.75rem;color:#6b6560">${escHtml(c.issuer)} ${c.year ? '· ' + c.year : ''}</div>` : ''}
      </div>`;
    });
    sideCol += `</div>`;
  }

  return `<div class="tpl-modern">
    ${topBar}
    <div class="r-body">
      <div>${mainCol}</div>
      <div class="r-sidebar">${sideCol}</div>
    </div>
  </div>`;
}

// ── ATS SCORE ────────────────────────────────
function updateAtsScore() {
  const d = collectData();
  let score = 0;
  const suggestions = [];

  // Check various fields
  if (d.name) score += 5; else suggestions.push({ type: 'bad', msg: 'Add your full name' });
  if (d.email) score += 5; else suggestions.push({ type: 'bad', msg: 'Add your email address' });
  if (d.phone) score += 5; else suggestions.push({ type: 'warn', msg: 'Add phone number for recruiters' });
  if (d.linkedin) score += 5; else suggestions.push({ type: 'warn', msg: 'Add LinkedIn profile URL' });
  if (d.jobTitle) score += 5; else suggestions.push({ type: 'warn', msg: 'Add a job title/role heading' });
  if (d.summary && d.summary.length > 80) score += 15; else suggestions.push({ type: 'bad', msg: 'Write a detailed professional summary (80+ chars)' });
  if (d.skills.length >= 5) { score += 15; suggestions.push({ type: 'good', msg: `${d.skills.length} skills listed — great!` }); }
  else { score += d.skills.length * 2; suggestions.push({ type: 'warn', msg: `Add more skills (currently ${d.skills.length}, aim for 5+)` }); }
  const exps = d.experience.filter(e => e.role);
  if (exps.length > 0) { score += 15; suggestions.push({ type: 'good', msg: `${exps.length} experience entr${exps.length > 1 ? 'ies' : 'y'} added` }); }
  else suggestions.push({ type: 'bad', msg: 'Add at least one work experience' });
  const hasBullets = exps.some(e => e.bullets && e.bullets.trim().length > 20);
  if (hasBullets) { score += 10; suggestions.push({ type: 'good', msg: 'Experience has bullet points — ATS loves this!' }); }
  else if (exps.length > 0) suggestions.push({ type: 'warn', msg: 'Add bullet points to your experience entries' });
  if (d.education.filter(e => e.degree).length > 0) score += 10;
  else suggestions.push({ type: 'warn', msg: 'Add your education details' });
  if (d.projects.filter(p => p.name).length > 0) { score += 5; suggestions.push({ type: 'good', msg: 'Projects section present — stands out!' }); }
  if (d.certifications.filter(c => c.name).length > 0) { score += 5; suggestions.push({ type: 'good', msg: 'Certifications add credibility' }); }

  score = Math.min(100, score);
  document.getElementById('atsScore').textContent = score;
  const fill = document.getElementById('atsFill');
  fill.style.width = score + '%';
  fill.style.background = score < 40 ? '#c8401a' : score < 70 ? '#e8a020' : '#1a7a4a';

  // Store for modal
  window._atsSuggestions = suggestions;
}

function initAtsModal() {
  document.getElementById('atsHintBtn').addEventListener('click', () => {
    const modal = document.getElementById('atsModal');
    const body = document.getElementById('atsModalBody');
    const sugg = window._atsSuggestions || [];
    body.innerHTML = sugg.map(s => `
      <div class="ats-item ${s.type}">
        <span class="ats-item-icon">${s.type === 'good' ? '✓' : s.type === 'warn' ? '⚠' : '✗'}</span>
        ${s.msg}
      </div>
    `).join('') || '<p>Fill in the form to get suggestions!</p>';
    modal.classList.remove('hidden');
  });
}
function closeAtsModal() {
  document.getElementById('atsModal').classList.add('hidden');
}

// ── DRAG & DROP (Section Reorder) ────────────
function initDragDrop() {
  const container = document.getElementById('formSections');
  let dragging = null;

  container.addEventListener('dragstart', e => {
    const section = e.target.closest('.form-section');
    if (!section) return;
    dragging = section;
    section.style.opacity = '0.5';
  });
  container.addEventListener('dragend', e => {
    const section = e.target.closest('.form-section');
    if (section) section.style.opacity = '';
    dragging = null;
  });
  container.addEventListener('dragover', e => {
    e.preventDefault();
    const target = e.target.closest('.form-section');
    if (!target || target === dragging) return;
    const rect = target.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    if (e.clientY < midY) container.insertBefore(dragging, target);
    else container.insertBefore(dragging, target.nextSibling);
  });

  // Make sections draggable via handle
  container.querySelectorAll('.drag-handle').forEach(handle => {
    handle.addEventListener('mousedown', () => {
      handle.closest('.form-section').setAttribute('draggable', 'true');
    });
  });
  document.addEventListener('mouseup', () => {
    container.querySelectorAll('.form-section').forEach(s => s.removeAttribute('draggable'));
  });
}

// ── PDF DOWNLOAD ─────────────────────────────
document.getElementById('downloadPdfBtn').addEventListener('click', downloadPdf);
function downloadPdf() {
  // Reset zoom for clean export
  const paper = document.getElementById('resumePaper');
  const prevTransform = paper.style.transform;
  paper.style.transform = 'scale(1)';

  const name = v('fullName') || 'resume';
  const opt = {
    margin: 0,
    filename: `${name.replace(/\s+/g, '_')}_resume.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  showToast('Generating PDF...', 'success');
  html2pdf().set(opt).from(paper).save().then(() => {
    paper.style.transform = prevTransform;
    showToast('PDF downloaded!', 'success');
  });
}

// ── SAVE / LOAD ─────────────────────────────
document.getElementById('saveBtn').addEventListener('click', () => {
  saveToStorage();
  showToast('Resume saved!', 'success');
});

function saveToStorage() {
  try {
    const data = {
      fields: {
        fullName: v('fullName'), email: v('email'), phone: v('phone'),
        linkedin: v('linkedin'), portfolio: v('portfolio'),
        location: v('location'), jobTitle: v('jobTitle'), summary: v('summary'),
      },
      skills: state.skills,
      experience: state.experience,
      education: state.education,
      projects: state.projects,
      certifications: state.certifications,
      template: state.template,
    };
    localStorage.setItem('rf_resume_data', JSON.stringify(data));
  } catch(e) { /* storage might be full */ }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem('rf_resume_data');
    if (!raw) return;
    const data = JSON.parse(raw);
    // Restore form fields
    if (data.fields) {
      Object.entries(data.fields).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      });
    }
    // Restore state
    if (data.skills) { state.skills = data.skills; renderSkillTags(); }
    if (data.experience && data.experience.length > 0) {
      state.experience = data.experience;
      expCount = Math.max(...data.experience.map(e => e.id + 1), 0);
      renderExperienceList();
    }
    if (data.education && data.education.length > 0) {
      state.education = data.education;
      eduCount = Math.max(...data.education.map(e => e.id + 1), 0);
      renderEducationList();
    }
    if (data.projects && data.projects.length > 0) {
      state.projects = data.projects;
      projCount = Math.max(...data.projects.map(p => p.id + 1), 0);
      renderProjectList();
    }
    if (data.certifications && data.certifications.length > 0) {
      state.certifications = data.certifications;
      certCount = Math.max(...data.certifications.map(c => c.id + 1), 0);
      renderCertificationList();
    }
    if (data.template) {
      state.template = data.template;
      document.querySelectorAll('.pill').forEach(p => {
        p.classList.toggle('active', p.dataset.tpl === data.template);
      });
    }
  } catch(e) { /* ignore */ }
}

// ── SHARE RESUME ────────────────────────────
function shareResume() {
  const data = btoa(encodeURIComponent(JSON.stringify(collectData())));
  const url = window.location.href.split('?')[0] + '?r=' + data.substring(0, 500);
  navigator.clipboard.writeText(url).then(() => showToast('Link copied! (Note: Free plan has limited share)', 'success'));
}

// ── TOAST NOTIFICATIONS ──────────────────────
function showToast(msg, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ── AI LOADING HELPERS ────────────────────────
function showAiLoading(text = 'AI is thinking...') {
  document.getElementById('aiLoadingText').textContent = text;
  document.getElementById('aiLoading').classList.remove('hidden');
}
function hideAiLoading() {
  document.getElementById('aiLoading').classList.add('hidden');
}

// ── AI: GENERATE SUMMARY ─────────────────────
async function generateSummary() {
  const name = v('fullName');
  const role = v('jobTitle');
  const skills = state.skills.join(', ');
  const exps = state.experience.filter(e => e.role).map(e => `${e.role} at ${e.company}`).join(', ');

  if (!role && !skills && !exps) {
    showToast('Fill in your job title and skills first!', 'error');
    return;
  }

  showAiLoading('Generating professional summary...');
  try {
    const prompt = `Generate a concise, ATS-optimized professional summary (3-4 sentences, 80-120 words) for a resume.
Person: ${name || 'Professional'}
Job Title: ${role || 'Professional'}
Skills: ${skills || 'Not specified'}
Experience: ${exps || 'Not specified'}
Write in first-person. Be specific, impactful, and quantify where possible. Do NOT use generic phrases.`;

    const res = await callClaudeAPI(prompt);
    if (res) {
      document.getElementById('summary').value = res;
      updatePreview();
      updateAtsScore();
      showToast('Summary generated!', 'success');
    }
  } catch(e) {
    showToast('AI error. Try again!', 'error');
  } finally { hideAiLoading(); }
}

// ── AI: IMPROVE BULLETS ──────────────────────
async function improveBullets(expId) {
  const exp = state.experience.find(e => e.id === expId);
  if (!exp || !exp.bullets.trim()) {
    showToast('Add some bullet points first!', 'error'); return;
  }
  showAiLoading('Improving bullet points...');
  try {
    const prompt = `Improve these resume bullet points for a ${exp.role || 'professional'} at ${exp.company || 'a company'}. 
Make them more impactful, ATS-friendly, and quantified where possible. Keep them concise. Return ONLY the improved bullets, one per line starting with "-".
Original bullets:
${exp.bullets}`;

    const res = await callClaudeAPI(prompt);
    if (res) {
      exp.bullets = res;
      renderExperienceList();
      updatePreview();
      showToast('Bullets improved!', 'success');
    }
  } catch(e) { showToast('AI error. Try again!', 'error'); }
  finally { hideAiLoading(); }
}

// ── AI: SUGGEST SKILLS ───────────────────────
async function suggestSkills() {
  const role = v('jobTitle');
  if (!role) { showToast('Add your job title first!', 'error'); return; }
  showAiLoading('Finding relevant skills...');
  try {
    const prompt = `List exactly 10 highly relevant, ATS-optimized skills for a ${role} resume. 
Return ONLY a comma-separated list of skills, no explanations, no numbering.
Example format: JavaScript, React, Node.js, REST APIs, Git`;

    const res = await callClaudeAPI(prompt);
    if (res) {
      const newSkills = res.split(',').map(s => s.trim()).filter(s => s && !state.skills.includes(s));
      newSkills.forEach(s => { if (s) state.skills.push(s); });
      renderSkillTags();
      updatePreview();
      updateAtsScore();
      showToast(`${newSkills.length} skills added!`, 'success');
    }
  } catch(e) { showToast('AI error. Try again!', 'error'); }
  finally { hideAiLoading(); }
}

// ── AI: COVER LETTER ─────────────────────────
async function generateCoverLetter() {
  const jobTitle = document.getElementById('coverJobTitle').value.trim();
  const company = document.getElementById('coverCompany').value.trim();
  const achievements = document.getElementById('coverAchievements').value.trim();
  const name = v('fullName');
  const myRole = v('jobTitle');
  const skills = state.skills.slice(0, 6).join(', ');

  if (!jobTitle || !company) { showToast('Enter job title and company!', 'error'); return; }

  showAiLoading('Writing your cover letter...');
  try {
    const prompt = `Write a professional, engaging cover letter for:
Applicant: ${name || 'Candidate'}
Their current role: ${myRole || 'Professional'}
Their skills: ${skills || 'Various skills'}
Applying for: ${jobTitle} at ${company}
Key achievements: ${achievements || 'Not specified'}

Format: 3-4 paragraphs. Opening hook, why this company, relevant achievements, call-to-action closing.
Write in professional but warm tone. NO placeholder brackets like [Your Name]. Make it ready to send.`;

    const res = await callClaudeAPI(prompt, 600);
    if (res) {
      document.getElementById('coverResult').textContent = res;
      document.getElementById('copyCoverBtn').style.display = 'block';
      showToast('Cover letter ready!', 'success');
    }
  } catch(e) { showToast('AI error. Try again!', 'error'); }
  finally { hideAiLoading(); }
}

function copyCoverLetter() {
  const text = document.getElementById('coverResult').textContent;
  navigator.clipboard.writeText(text).then(() => showToast('Copied to clipboard!', 'success'));
}

// ── CLAUDE API CALL ──────────────────────────
async function callClaudeAPI(prompt, maxTokens = 400) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }]
    })
  });
  if (!response.ok) throw new Error('API error');
  const data = await response.json();
  return data.content?.[0]?.text || '';
}
