(() => {
  'use strict';

  const STORAGE_KEY = 'skillsync_editorial_v1';

  const ACTION_VERBS = [
    'built', 'developed', 'led', 'designed', 'improved', 'managed',
    'created', 'engineered', 'implemented', 'launched', 'optimized',
    'architected', 'delivered', 'automated', 'reduced', 'increased'
  ];

  const SAMPLE_STATE = {
    accent: '#134E4A',
    layout: 'modern',
    personal: {
      name: 'M. Tayyab Riaz',
      title: 'Frontend & Full-Stack Web Developer',
      email: 'tayyab.riaz@example.com',
      phone: '0305-1504191',
      location: 'Lahore, Pakistan',
      link: 'https://github.com/tayyab-riaz',
      summary:
        'Detail-oriented web developer who designed and built responsive browser applications, real-time editors, and RESTful dashboards. Collaborated with cross-functional student teams to deliver accessible, print-ready interfaces with clean state management, fast load times, and measurable usability improvements.'
    },
    experience: [
      {
        id: 'exp-1',
        role: 'Junior Web Developer Intern',
        company: 'PixelCraft Studio',
        duration: 'Jun 2025 – Sep 2025',
        bullets: [
          'Built reusable UI components in vanilla JavaScript and modern CSS, cutting page bundle weight by 35%.',
          'Improved form validation and localStorage draft recovery, reducing user drop-off during onboarding.'
        ]
      }
    ],
    projects: [
      {
        id: 'proj-1',
        name: 'SkillSync — Resume & ATS Studio',
        stack: 'HTML5, CSS3, Vanilla JS, Print CSS',
        link: 'https://github.com/tayyab-riaz/skillsync',
        description:
          'Engineered a split-screen resume builder with Muzammal Hussain featuring instant A4 preview, live 100-point ATS scoring, and one-click PDF export.'
      },
      {
        id: 'proj-2',
        name: 'CampusTrack Attendance Portal',
        stack: 'JavaScript, Node.js, SQLite',
        link: 'https://github.com/tayyab-riaz/campustrack',
        description:
          'Developed a lightweight semester attendance tracker with CSV export and role-based views for 120+ university students.'
      }
    ],
    education: [
      {
        id: 'edu-1',
        degree: 'BS Computer Science',
        institute: 'University of Central Punjab',
        year: '2022 – 2026',
        grade: 'CGPA 3.72 / 4.00'
      }
    ],
    skills: [
      'HTML5 & Semantic Markup',
      'CSS3 & Grid/Flexbox',
      'JavaScript (ES6+)',
      'Responsive UI',
      'Git & GitHub',
      'REST APIs'
    ]
  };

  let state = loadState();
  let wasAtsReady = false;
  let toastTimer = null;

  const dom = {
    workspace: document.getElementById('workspace'),
    atsMeterBtn: document.getElementById('ats-meter-btn'),
    atsBarFill: document.getElementById('ats-bar-fill'),
    atsProgressbar: document.getElementById('ats-progressbar'),
    atsScoreValue: document.getElementById('ats-score-value'),
    atsStatusText: document.getElementById('ats-status-text'),
    atsChecklist: document.getElementById('ats-checklist'),
    btnReset: document.getElementById('btn-reset'),
    btnDownload: document.getElementById('btn-download'),
    btnAbout: document.getElementById('btn-about'),
    btnCloseAbout: document.getElementById('btn-close-about'),
    aboutModal: document.getElementById('about-modal'),
    toast: document.getElementById('toast'),
    inputName: document.getElementById('input-name'),
    inputTitle: document.getElementById('input-title'),
    inputEmail: document.getElementById('input-email'),
    inputPhone: document.getElementById('input-phone'),
    inputLocation: document.getElementById('input-location'),
    inputLink: document.getElementById('input-link'),
    inputSummary: document.getElementById('input-summary'),
    summaryWordCount: document.getElementById('summary-word-count'),
    experienceList: document.getElementById('experience-list'),
    projectsList: document.getElementById('projects-list'),
    educationList: document.getElementById('education-list'),
    btnAddExperience: document.getElementById('btn-add-experience'),
    btnAddProject: document.getElementById('btn-add-project'),
    btnAddEducation: document.getElementById('btn-add-education'),
    skillInput: document.getElementById('skill-input'),
    btnAddSkill: document.getElementById('btn-add-skill'),
    skillsPills: document.getElementById('skills-pills'),
    resumeSheet: document.getElementById('resume-sheet'),
    resumeContent: document.getElementById('resume-content'),
    mobileTabEditor: document.getElementById('mobile-tab-editor'),
    mobileTabPreview: document.getElementById('mobile-tab-preview')
  };

  /* ---------- Utilities ---------- */
  function cloneSample() {
    return JSON.parse(JSON.stringify(SAMPLE_STATE));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneSample();
      const parsed = JSON.parse(raw);
      return {
        ...cloneSample(),
        ...parsed,
        personal: { ...SAMPLE_STATE.personal, ...(parsed.personal || {}) },
        experience: Array.isArray(parsed.experience) ? parsed.experience : [],
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        education: Array.isArray(parsed.education) ? parsed.education : [],
        skills: Array.isArray(parsed.skills) ? parsed.skills : []
      };
    } catch {
      return cloneSample();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(withProto);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function buildWhatsAppUrl(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    let normalized = digits;
    if (digits.startsWith('0') && digits.length >= 10) {
      normalized = `92${digits.slice(1)}`;
    }
    return `https://wa.me/${normalized}`;
  }

  function countWords(text) {
    const cleaned = String(text || '').trim();
    return cleaned ? cleaned.split(/\s+/).length : 0;
  }

  function uid(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2600);
  }

  /* ---------- ATS Scoring ---------- */
  function evaluateATS() {
    const p = state.personal;
    const contactOk = Boolean(
      p.name.trim() && p.email.trim() && p.phone.trim() && p.location.trim()
    );

    const summaryWords = countWords(p.summary);
    const summaryOk = summaryWords >= 40;

    const validExp = state.experience.filter((e) => e.role.trim() || e.company.trim());
    const validProj = state.projects.filter((pr) => pr.name.trim());
    const workOk = validExp.length >= 1 || validProj.length >= 2;

    const validEdu = state.education.filter((ed) => ed.degree.trim() || ed.institute.trim());
    const eduOk = validEdu.length >= 1;

    const skillsOk = state.skills.length >= 5;

    const corpus = [
      p.summary,
      ...state.experience.flatMap((e) => e.bullets || []),
      ...state.projects.map((pr) => pr.description || '')
    ]
      .join(' ')
      .toLowerCase();

    const matchedVerbs = ACTION_VERBS.filter((verb) =>
      new RegExp(`\\b${verb}\\b`, 'i').test(corpus)
    );
    const verbsOk = matchedVerbs.length >= 2;

    const checks = [
      {
        label: 'Complete contact details (name, email, phone, location)',
        points: 20,
        pass: contactOk
      },
      {
        label: `Professional summary 40+ words (${summaryWords} words)`,
        points: 15,
        pass: summaryOk
      },
      {
        label: 'At least 1 work experience or 2 projects',
        points: 25,
        pass: workOk
      },
      {
        label: 'Education entry included',
        points: 15,
        pass: eduOk
      },
      {
        label: `At least 5 skills listed (${state.skills.length}/5)`,
        points: 15,
        pass: skillsOk
      },
      {
        label: `Strong action verbs detected (${matchedVerbs.length} found)`,
        points: 10,
        pass: verbsOk
      }
    ];

    const score = checks.reduce((sum, item) => sum + (item.pass ? item.points : 0), 0);
    return { score, checks };
  }

  function renderATS() {
    const { score, checks } = evaluateATS();

    dom.atsScoreValue.textContent = `${score}%`;
    dom.atsBarFill.style.width = `${score}%`;
    dom.atsProgressbar.setAttribute('aria-valuenow', String(score));

    if (score >= 80) {
      dom.atsStatusText.textContent = 'ATS Ready';
      dom.atsBarFill.style.backgroundColor = 'var(--success)';
      if (!wasAtsReady) {
        showToast('ATS Ready! Score crossed 80%.');
      }
      wasAtsReady = true;
    } else if (score >= 55) {
      dom.atsStatusText.textContent = 'Getting Close';
      dom.atsBarFill.style.backgroundColor = 'var(--warn)';
      wasAtsReady = false;
    } else {
      dom.atsStatusText.textContent = 'Needs Work';
      dom.atsBarFill.style.backgroundColor = 'var(--danger)';
      wasAtsReady = false;
    }

    dom.atsChecklist.innerHTML = checks
      .map(
        (c) => `
          <li class="ats-check-item ${c.pass ? 'is-pass' : ''}">
            <div class="ats-check-left">
              <span class="ats-dot" aria-hidden="true">${c.pass ? '✓' : '·'}</span>
              <span>${escapeHtml(c.label)}</span>
            </div>
            <span class="ats-check-pts">${c.pass ? `+${c.points}` : `0/${c.points}`} pts</span>
          </li>
        `
      )
      .join('');
  }

  /* ---------- Editor Rendering ---------- */
  function syncPersonalInputs() {
    dom.inputName.value = state.personal.name;
    dom.inputTitle.value = state.personal.title;
    dom.inputEmail.value = state.personal.email;
    dom.inputPhone.value = state.personal.phone;
    dom.inputLocation.value = state.personal.location;
    dom.inputLink.value = state.personal.link;
    dom.inputSummary.value = state.personal.summary;
    updateSummaryWordCount();
  }

  function updateSummaryWordCount() {
    const words = countWords(state.personal.summary);
    dom.summaryWordCount.textContent = `${words} word${words === 1 ? '' : 's'}`;
  }

  function renderExperienceEditor() {
    dom.experienceList.innerHTML = state.experience
      .map(
        (item, index) => `
          <div class="entry-card" data-type="experience" data-index="${index}">
            <div class="entry-header">
              <span class="entry-title">${escapeHtml(item.role || `Experience #${index + 1}`)}</span>
              <button type="button" class="btn-remove" data-action="remove-exp" data-index="${index}">Remove</button>
            </div>
            <div class="field-grid">
              <div class="field">
                <label>Role</label>
                <input type="text" data-field="role" value="${escapeHtml(item.role)}" placeholder="Frontend Developer" />
              </div>
              <div class="field">
                <label>Company</label>
                <input type="text" data-field="company" value="${escapeHtml(item.company)}" placeholder="Company Name" />
              </div>
            </div>
            <div class="field">
              <label>Duration</label>
              <input type="text" data-field="duration" value="${escapeHtml(item.duration)}" placeholder="Jan 2025 – Present" />
            </div>
            <div class="field">
              <label>Bullet Points (one per line)</label>
              <textarea rows="3" data-field="bullets" placeholder="Built feature X...">${escapeHtml((item.bullets || []).join('\n'))}</textarea>
            </div>
          </div>
        `
      )
      .join('');
  }

  function renderProjectsEditor() {
    dom.projectsList.innerHTML = state.projects
      .map(
        (item, index) => `
          <div class="entry-card" data-type="projects" data-index="${index}">
            <div class="entry-header">
              <span class="entry-title">${escapeHtml(item.name || `Project #${index + 1}`)}</span>
              <button type="button" class="btn-remove" data-action="remove-proj" data-index="${index}">Remove</button>
            </div>
            <div class="field-grid">
              <div class="field">
                <label>Project Name</label>
                <input type="text" data-field="name" value="${escapeHtml(item.name)}" placeholder="SkillSync" />
              </div>
              <div class="field">
                <label>Tech Stack</label>
                <input type="text" data-field="stack" value="${escapeHtml(item.stack)}" placeholder="HTML, CSS, JS" />
              </div>
            </div>
            <div class="field">
              <label>Live / GitHub URL</label>
              <input type="url" data-field="link" value="${escapeHtml(item.link)}" placeholder="https://github.com/..." />
            </div>
            <div class="field">
              <label>Description</label>
              <textarea rows="2" data-field="description" placeholder="What you built and its impact...">${escapeHtml(item.description)}</textarea>
            </div>
          </div>
        `
      )
      .join('');
  }

  function renderEducationEditor() {
    dom.educationList.innerHTML = state.education
      .map(
        (item, index) => `
          <div class="entry-card" data-type="education" data-index="${index}">
            <div class="entry-header">
              <span class="entry-title">${escapeHtml(item.degree || `Education #${index + 1}`)}</span>
              <button type="button" class="btn-remove" data-action="remove-edu" data-index="${index}">Remove</button>
            </div>
            <div class="field-grid">
              <div class="field">
                <label>Degree</label>
                <input type="text" data-field="degree" value="${escapeHtml(item.degree)}" placeholder="BS Computer Science" />
              </div>
              <div class="field">
                <label>Institute</label>
                <input type="text" data-field="institute" value="${escapeHtml(item.institute)}" placeholder="University Name" />
              </div>
              <div class="field">
                <label>Year</label>
                <input type="text" data-field="year" value="${escapeHtml(item.year)}" placeholder="2022 – 2026" />
              </div>
              <div class="field">
                <label>CGPA / Grade</label>
                <input type="text" data-field="grade" value="${escapeHtml(item.grade)}" placeholder="CGPA 3.72 / 4.00" />
              </div>
            </div>
          </div>
        `
      )
      .join('');
  }

  function renderSkillsEditor() {
    dom.skillsPills.innerHTML = state.skills
      .map(
        (skill, index) => `
          <span class="skill-pill">
            ${escapeHtml(skill)}
            <button type="button" data-action="remove-skill" data-index="${index}" aria-label="Remove ${escapeHtml(skill)}">×</button>
          </span>
        `
      )
      .join('');
  }

  /* ---------- Preview Rendering ---------- */
  function buildHeaderHtml() {
    const p = state.personal;
    const contactParts = [];

    if (p.email.trim()) {
      const email = escapeHtml(p.email.trim());
      contactParts.push(`<span class="cv-contact-item"><a class="cv-link" href="mailto:${email}">${email}</a></span>`);
    }

    if (p.phone.trim()) {
      const phone = escapeHtml(p.phone.trim());
      const waHref = buildWhatsAppUrl(p.phone);
      contactParts.push(
        waHref
          ? `<span class="cv-contact-item"><a class="cv-link cv-wa-link" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" title="Chat on WhatsApp">${phone} (WhatsApp)</a></span>`
          : `<span class="cv-contact-item">${phone}</span>`
      );
    }

    if (p.location.trim()) {
      contactParts.push(`<span class="cv-contact-item">${escapeHtml(p.location.trim())}</span>`);
    }

    const validLink = safeUrl(p.link);
    if (validLink) {
      const display = escapeHtml(p.link.trim().replace(/^https?:\/\//i, ''));
      contactParts.push(
        `<span class="cv-contact-item"><a class="cv-link" href="${escapeHtml(validLink)}" target="_blank" rel="noopener noreferrer">${display}</a></span>`
      );
    }

    return `
      <header class="cv-header">
        <h1 class="cv-name">${escapeHtml(p.name.trim() || 'Your Full Name')}</h1>
        ${p.title.trim() ? `<p class="cv-role">${escapeHtml(p.title.trim())}</p>` : ''}
        <div class="cv-contact-row">${contactParts.join('')}</div>
      </header>
    `;
  }

  function buildSummarySection() {
    if (!state.personal.summary.trim()) return '';
    return `
      <section class="cv-section">
        <h2 class="cv-section-title">Summary</h2>
        <p class="cv-summary">${escapeHtml(state.personal.summary.trim())}</p>
      </section>
    `;
  }

  function buildExperienceSection() {
    const items = state.experience.filter((e) => e.role.trim() || e.company.trim());
    if (!items.length) return '';

    const listHtml = items
      .map((item) => {
        const bullets = (item.bullets || [])
          .map((b) => b.trim())
          .filter(Boolean)
          .map((b) => `<li>${escapeHtml(b)}</li>`)
          .join('');
        return `
          <div class="cv-item">
            <div class="cv-item-top">
              <span class="cv-item-title">${escapeHtml(item.role.trim() || 'Role')}</span>
              ${item.duration.trim() ? `<span class="cv-item-date">${escapeHtml(item.duration.trim())}</span>` : ''}
            </div>
            ${item.company.trim() ? `<div class="cv-item-sub">${escapeHtml(item.company.trim())}</div>` : ''}
            ${bullets ? `<ul class="cv-bullets">${bullets}</ul>` : ''}
          </div>
        `;
      })
      .join('');

    return `
      <section class="cv-section">
        <h2 class="cv-section-title">Experience</h2>
        ${listHtml}
      </section>
    `;
  }

  function buildProjectsSection() {
    const items = state.projects.filter((pr) => pr.name.trim());
    if (!items.length) return '';

    const listHtml = items
      .map((item) => {
        const validHref = safeUrl(item.link);
        const titleHtml = validHref
          ? `<a class="cv-link" href="${escapeHtml(validHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.name.trim())}</a>`
          : escapeHtml(item.name.trim());

        return `
          <div class="cv-item">
            <div class="cv-item-top">
              <span class="cv-item-title">${titleHtml}</span>
            </div>
            ${item.stack.trim() ? `<div class="cv-item-sub">${escapeHtml(item.stack.trim())}</div>` : ''}
            ${item.description.trim() ? `<p class="cv-summary">${escapeHtml(item.description.trim())}</p>` : ''}
          </div>
        `;
      })
      .join('');

    return `
      <section class="cv-section">
        <h2 class="cv-section-title">Projects</h2>
        ${listHtml}
      </section>
    `;
  }

  function buildEducationSection() {
    const items = state.education.filter((ed) => ed.degree.trim() || ed.institute.trim());
    if (!items.length) return '';

    const listHtml = items
      .map(
        (item) => `
          <div class="cv-item">
            <div class="cv-item-top">
              <span class="cv-item-title">${escapeHtml(item.degree.trim() || 'Degree')}</span>
              ${item.year.trim() ? `<span class="cv-item-date">${escapeHtml(item.year.trim())}</span>` : ''}
            </div>
            ${item.institute.trim() ? `<div class="cv-item-sub">${escapeHtml(item.institute.trim())}</div>` : ''}
            ${item.grade.trim() ? `<div class="cv-item-sub">${escapeHtml(item.grade.trim())}</div>` : ''}
          </div>
        `
      )
      .join('');

    return `
      <section class="cv-section">
        <h2 class="cv-section-title">Education</h2>
        ${listHtml}
      </section>
    `;
  }

  function buildSkillsSection() {
    if (!state.skills.length) return '';
    return `
      <section class="cv-section">
        <h2 class="cv-section-title">Skills</h2>
        <div class="cv-skills-list">
          ${state.skills.map((s) => `<span class="cv-skill-tag">${escapeHtml(s)}</span>`).join('')}
        </div>
      </section>
    `;
  }

  function renderResume() {
    const header = buildHeaderHtml();
    const summary = buildSummarySection();
    const experience = buildExperienceSection();
    const projects = buildProjectsSection();
    const education = buildEducationSection();
    const skills = buildSkillsSection();

    dom.resumeSheet.className = `a4-sheet layout-${state.layout}`;

    if (state.layout === 'modern') {
      dom.resumeContent.innerHTML = `
        ${header}
        <div class="cv-grid">
          <div class="cv-sidebar">
            ${skills}
            ${education}
          </div>
          <div class="cv-main">
            ${summary}
            ${experience}
            ${projects}
          </div>
        </div>
      `;
    } else {
      dom.resumeContent.innerHTML = `
        ${header}
        ${summary}
        ${experience}
        ${projects}
        ${education}
        ${skills}
      `;
    }
  }

  function applyThemeAndLayoutControls() {
    document.documentElement.style.setProperty('--accent', state.accent);

    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.accent === state.accent);
    });

    document.querySelectorAll('.layout-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.layout === state.layout);
    });
  }

  function updateLive() {
    saveState();
    renderResume();
    renderATS();
  }

  function renderAll() {
    applyThemeAndLayoutControls();
    syncPersonalInputs();
    renderExperienceEditor();
    renderProjectsEditor();
    renderEducationEditor();
    renderSkillsEditor();
    renderResume();
    renderATS();
  }

  /* ---------- Event Listeners ---------- */
  function bindEvents() {
    // Personal inputs
    const personalMap = [
      [dom.inputName, 'name'],
      [dom.inputTitle, 'title'],
      [dom.inputEmail, 'email'],
      [dom.inputPhone, 'phone'],
      [dom.inputLocation, 'location'],
      [dom.inputLink, 'link'],
      [dom.inputSummary, 'summary']
    ];

    personalMap.forEach(([el, key]) => {
      el.addEventListener('input', () => {
        state.personal[key] = el.value;
        if (key === 'summary') updateSummaryWordCount();
        updateLive();
      });
    });

    // Dynamic list input delegation
    function handleListInput(event, listKey) {
      const card = event.target.closest('.entry-card');
      if (!card) return;
      const index = Number(card.dataset.index);
      const field = event.target.dataset.field;
      if (!Number.isInteger(index) || !field || !state[listKey][index]) return;

      if (field === 'bullets') {
        state[listKey][index].bullets = event.target.value.split('\n');
      } else {
        state[listKey][index][field] = event.target.value;
      }

      const titleEl = card.querySelector('.entry-title');
      if (titleEl && (field === 'role' || field === 'name' || field === 'degree')) {
        titleEl.textContent = event.target.value.trim() || `Entry #${index + 1}`;
      }

      updateLive();
    }

    dom.experienceList.addEventListener('input', (e) => handleListInput(e, 'experience'));
    dom.projectsList.addEventListener('input', (e) => handleListInput(e, 'projects'));
    dom.educationList.addEventListener('input', (e) => handleListInput(e, 'education'));

    // Dynamic list remove delegation
    document.getElementById('editor-pane').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const index = Number(btn.dataset.index);
      if (!Number.isInteger(index)) return;

      if (action === 'remove-exp') {
        state.experience.splice(index, 1);
        renderExperienceEditor();
        updateLive();
      } else if (action === 'remove-proj') {
        state.projects.splice(index, 1);
        renderProjectsEditor();
        updateLive();
      } else if (action === 'remove-edu') {
        state.education.splice(index, 1);
        renderEducationEditor();
        updateLive();
      } else if (action === 'remove-skill') {
        state.skills.splice(index, 1);
        renderSkillsEditor();
        updateLive();
      }
    });

    // Add buttons
    dom.btnAddExperience.addEventListener('click', () => {
      state.experience.push({ id: uid('exp'), role: '', company: '', duration: '', bullets: [''] });
      renderExperienceEditor();
      updateLive();
    });

    dom.btnAddProject.addEventListener('click', () => {
      state.projects.push({ id: uid('proj'), name: '', stack: '', link: '', description: '' });
      renderProjectsEditor();
      updateLive();
    });

    dom.btnAddEducation.addEventListener('click', () => {
      state.education.push({ id: uid('edu'), degree: '', institute: '', year: '', grade: '' });
      renderEducationEditor();
      updateLive();
    });

    // Skills tag input
    function addSkill() {
      const value = dom.skillInput.value.trim();
      if (!value) return;
      const exists = state.skills.some((s) => s.toLowerCase() === value.toLowerCase());
      if (exists) {
        showToast('Skill already added.');
        dom.skillInput.value = '';
        return;
      }
      state.skills.push(value);
      dom.skillInput.value = '';
      renderSkillsEditor();
      updateLive();
    }

    dom.btnAddSkill.addEventListener('click', addSkill);
    dom.skillInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addSkill();
      }
    });

    // Accordion toggles
    document.querySelectorAll('.section-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const section = document.getElementById(trigger.dataset.section);
        if (!section) return;
        const isOpen = section.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(isOpen));
      });
    });

    // Accent swatches
    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.accent = btn.dataset.accent;
        applyThemeAndLayoutControls();
        saveState();
      });
    });

    // Layout switcher
    document.querySelectorAll('.layout-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.layout = btn.dataset.layout;
        applyThemeAndLayoutControls();
        updateLive();
      });
    });

    // ATS meter jump
    dom.atsMeterBtn.addEventListener('click', () => {
      const checklistSection = document.getElementById('section-ats-checklist');
      if (checklistSection) {
        checklistSection.classList.add('is-open');
        checklistSection.querySelector('.section-trigger').setAttribute('aria-expanded', 'true');
        checklistSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      if (window.innerWidth <= 1024) {
        setMobileView('editor');
      }
    });

    // Reset sample
    dom.btnReset.addEventListener('click', () => {
      state = cloneSample();
      wasAtsReady = false;
      saveState();
      renderAll();
      showToast('Sample data restored.');
    });

    // Download PDF
    dom.btnDownload.addEventListener('click', () => {
      window.print();
    });

    // Creators modal
    dom.btnAbout.addEventListener('click', () => {
      dom.aboutModal.hidden = false;
    });

    dom.btnCloseAbout.addEventListener('click', () => {
      dom.aboutModal.hidden = true;
    });

    dom.aboutModal.addEventListener('click', (e) => {
      if (e.target === dom.aboutModal) dom.aboutModal.hidden = true;
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dom.aboutModal.hidden) {
        dom.aboutModal.hidden = true;
      }
    });

    // Mobile view switcher
    function setMobileView(view) {
      dom.workspace.dataset.mobileView = view;
      const isEditor = view === 'editor';
      dom.mobileTabEditor.classList.toggle('is-active', isEditor);
      dom.mobileTabPreview.classList.toggle('is-active', !isEditor);
      dom.mobileTabEditor.setAttribute('aria-selected', String(isEditor));
      dom.mobileTabPreview.setAttribute('aria-selected', String(!isEditor));
    }

    dom.mobileTabEditor.addEventListener('click', () => setMobileView('editor'));
    dom.mobileTabPreview.addEventListener('click', () => setMobileView('preview'));
    setMobileView('editor');
  }

  /* ---------- Init ---------- */
  renderAll();
  bindEvents();
})();
