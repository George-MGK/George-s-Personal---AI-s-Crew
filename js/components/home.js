/* Home Page: Website Name, Live Time & Date, Student Sign In, New Registration (to Admin Approval),
   Admin/Teacher Portal Toggle, and "How It Works / Tech / UI-UX" Showcase Modal */
window.AICrew = window.AICrew || {};

(function (ns) {
  function formatClock() {
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const date = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    return { time, date };
  }

  ns.renderHome = function () {
    const mode = ns.state.ui.homeMode || 'signin';
    const { time, date } = formatClock();

    return `
      <div class="home-wrapper">
        <header class="home-topbar animate-in">
          <div class="brand-mark">
            <div class="brand-orb">AI</div>
            <div>
              <div class="font-bold font-display" style="font-size:1.02rem;letter-spacing:-0.01em">AI’s Crew <span class="text-muted" style="font-weight:500">(For SBC’s)</span></div>
              <div class="text-xs text-muted">${ns.t('college')}</div>
            </div>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <button class="btn btn-glass btn-sm" onclick="window.AICrew.openAboutModal()">
              ${ns.icon('info', 16)}
              <span>${ns.t('aboutToggle')}</span>
            </button>
          </div>
        </header>

        <main class="home-grid">
          <!-- Left Hero Column -->
          <section class="animate-in delay-1">
            <div class="glass-card hero-clock">
              <span class="hero-time" id="liveClockTime">${time}</span>
              <span class="hero-date" id="liveClockDate">${date}</span>
            </div>

            <div class="mb-2 flex items-center gap-2 flex-wrap">
              <span class="badge badge-emerald">${ns.icon('sparkles', 12)} &lt;${ns.t('version')}&gt;</span>
              <span class="badge badge-cyan">OBE 2024 Syllabus</span>
              <span class="badge badge-violet">Walter AI Built-In</span>
            </div>

            <h1 class="hero-title">
              <span class="hero-title-gradient">AI’s Crew</span><br/>
              <span style="font-size:0.62em;font-weight:600;opacity:0.94">(For SBC’s)</span>
            </h1>

            <div class="flex items-center gap-3 flex-wrap mt-4">
              <button class="btn btn-glass" onclick="window.AICrew.openAboutModal()">
                ${ns.icon('sparkles', 17)}
                <span>Explore Techniques, Tech & UI/UX</span>
              </button>
            </div>
          </section>

          <!-- Right Auth Portal Card -->
          <section class="animate-in delay-2">
            <div class="glass-card glass-card-strong auth-card">
              <div class="flex justify-center mb-4">
                <div class="segmented w-full" style="display:grid;grid-template-columns:repeat(3,1fr)">
                  <button class="${mode === 'signin' ? 'active' : ''}" style="justify-content:center" onclick="window.AICrew.setHomeMode('signin')">
                    ${ns.icon('user', 14)} <span>${ns.t('signIn')}</span>
                  </button>
                  <button class="${mode === 'register' ? 'active' : ''}" style="justify-content:center" onclick="window.AICrew.setHomeMode('register')">
                    ${ns.icon('plus', 14)} <span>${ns.t('registerNew')}</span>
                  </button>
                  <button class="${mode === 'admin' ? 'active' : ''}" style="justify-content:center" onclick="window.AICrew.setHomeMode('admin')">
                    ${ns.icon('shield', 14)} <span>Admin</span>
                  </button>
                </div>
              </div>

              ${mode === 'signin' ? renderStudentSignIn() : mode === 'register' ? renderNewRegister() : renderAdminSignIn()}
            </div>
          </section>
        </main>
      </div>
    `;
  };

  function renderStudentSignIn() {
    return `
      <div>
        <h2 class="section-title mb-1">${ns.t('studentPortal')}</h2>
        <p class="text-sm text-sec mb-4">Sign in with your Name, User ID & Password to access notes, PYQs, quizzes & study plans.</p>

        <form class="flex-col gap-3" onsubmit="event.preventDefault(); window.AICrew.handleStudentLogin();">
          <div class="field">
            <label>${ns.t('fullName')}</label>
            <input id="loginStudentName" class="input" placeholder="Enter your name" required autocomplete="off" />
          </div>
          <div class="field">
            <label>${ns.t('userId')}</label>
            <input id="loginStudentId" class="input font-mono" placeholder="Enter your User ID" required autocomplete="off" />
          </div>
          <div class="field">
            <label>Password</label>
            <input id="loginStudentPassword" type="password" class="input" placeholder="Enter your password" required autocomplete="off" />
          </div>
          <button type="submit" class="btn btn-primary btn-lg w-full mt-2">
            ${ns.icon('sparkles', 18)}
            <span>Enter Student Portal</span>
          </button>
        </form>
      </div>
    `;
  }

  function renderNewRegister() {
    return `
      <div>
        <h2 class="section-title mb-1">New Student Registration</h2>
        <p class="text-sm text-sec mb-4">Enter your Name, Academic Year & Password. Your request goes directly to the Admin Portal for approval.</p>

        <form class="flex-col gap-3" onsubmit="event.preventDefault(); window.AICrew.handleStudentRegister();">
          <div class="field">
            <label>${ns.t('fullName')}</label>
            <input id="regName" class="input" placeholder="Enter your full name" required />
          </div>
          <div class="field">
            <label>${ns.t('academicYear')}</label>
            <select id="regYear" class="select">
              <option>1st Year (2024 Adm.)</option>
              <option>2nd Year (2023 Adm.)</option>
              <option>3rd Year (2022 Adm.)</option>
              <option>4th Year Honours</option>
            </select>
          </div>
          <div class="field">
            <label>Create Password</label>
            <input id="regPassword" type="password" class="input" placeholder="Choose a password" required autocomplete="new-password" />
          </div>
          <div class="field">
            <label>Note / Batch (Optional)</label>
            <input id="regNote" class="input" placeholder="e.g., B.Sc AI & DS Honours" />
          </div>
          <button type="submit" class="btn btn-primary btn-lg w-full mt-2">
            ${ns.icon('send', 17)}
            <span>${ns.t('sendApproval')}</span>
          </button>
        </form>

        <div class="divider"></div>
        <div class="text-xs text-muted">
          ${ns.state.pendingApprovals.length} registration(s) currently waiting in Admin Approval Queue.
        </div>
      </div>
    `;
  }

  function renderAdminSignIn() {
    return `
      <div>
        <div class="flex items-center gap-2 mb-1">
          <h2 class="section-title">Admin / Faculty Portal</h2>
          <span class="badge badge-violet">Protected Access</span>
        </div>
        <p class="text-sm text-sec mb-4">Sign in with your authorized Admin Name, User ID & Password to manage syllabus, approvals, records & exams.</p>

        <form class="flex-col gap-3" onsubmit="event.preventDefault(); window.AICrew.handleAdminLogin();">
          <div class="field">
            <label>Admin / Teacher Name</label>
            <input id="loginAdminName" class="input" placeholder="Enter Admin name" required autocomplete="off" />
          </div>
          <div class="field">
            <label>Admin User ID</label>
            <input id="loginAdminId" class="input font-mono" placeholder="Enter Admin User ID" required autocomplete="off" />
          </div>
          <div class="field">
            <label>Admin Password</label>
            <input id="loginAdminPassword" type="password" class="input" placeholder="Enter Admin password" required autocomplete="off" />
          </div>
          <button type="submit" class="btn btn-primary btn-lg w-full mt-2">
            ${ns.icon('shield', 18)}
            <span>Enter Admin Portal</span>
          </button>
        </form>
      </div>
    `;
  }

  ns.setHomeMode = function (mode) {
    ns.state.ui.homeMode = mode;
    ns.render();
  };

  ns.handleStudentLogin = function () {
    const name = (document.getElementById('loginStudentName')?.value || '').trim();
    const id = (document.getElementById('loginStudentId')?.value || '').trim();
    const password = document.getElementById('loginStudentPassword')?.value || '';
    const found = ns.state.students.find(
      (s) => s.id === id && s.name.toLowerCase() === name.toLowerCase()
    );
    if (!found) {
      const pending = ns.state.pendingApprovals.find((p) => p.name.toLowerCase() === name.toLowerCase());
      if (pending) {
        ns.toast('Your account is awaiting Admin approval!', 'clock');
      } else {
        ns.toast('Invalid Student Name or User ID.', 'x');
      }
      return;
    }
    if (found.password !== password) {
      ns.toast('Incorrect password! Passwords are case-sensitive.', 'x');
      return;
    }
    ns.state.activeUser = { role: 'student', id: found.id, name: found.name };
    ns.state.view = 'student';
    ns.state.ui.walterMessages = [];
    ns.saveState();
    ns.render();
    ns.toast(`Welcome back, ${found.name}!`, 'sparkles');
  };

  ns.handleStudentRegister = function () {
    const name = (document.getElementById('regName')?.value || '').trim();
    const year = document.getElementById('regYear')?.value || '1st Year (2024 Adm.)';
    const password = document.getElementById('regPassword')?.value || '';
    const note = (document.getElementById('regNote')?.value || '').trim();
    if (!name || !password) return;

    ns.state.pendingApprovals.unshift({
      id: 'req-' + Date.now(),
      name,
      year,
      password,
      note: note || 'New student registration',
      requestedAt: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    });
    ns.saveState();
    ns.toast(`Sent ${name} to Admin Approval Queue!`, 'check');
    ns.state.ui.homeMode = 'signin';
    ns.render();
  };

  ns.handleAdminLogin = function () {
    const name = (document.getElementById('loginAdminName')?.value || '').trim();
    const id = (document.getElementById('loginAdminId')?.value || '').trim();
    const password = document.getElementById('loginAdminPassword')?.value || '';
    const admin = (ns.state.admins || []).find(
      (a) => a.name.toLowerCase() === name.toLowerCase() && a.id === id
    );
    if (!admin) {
      ns.toast('Invalid Admin Name or User ID.', 'x');
      return;
    }
    if (admin.password !== password) {
      ns.toast('Incorrect Admin password! Passwords are case-sensitive.', 'x');
      return;
    }
    ns.state.adminProfile = admin;
    ns.state.activeUser = { role: 'admin', id: admin.id, name: admin.name };
    ns.state.view = 'admin';
    ns.state.ui.walterMessages = [];
    ns.saveState();
    ns.render();
    ns.toast(`Welcome, ${admin.name}!`, 'shield');
  };

  /* About / How It Works / Techniques / Technology / UI-UX Modal */
  ns.openAboutModal = function () {
    ns.openModal(`
      <div class="flex items-center justify-between mb-4">
        <div>
          <span class="badge badge-emerald mb-2">${ns.icon('sparkles', 12)} Architecture & Philosophy</span>
          <h2 class="section-title" style="font-size:1.55rem">How AI’s Crew (For SBC’s) Works</h2>
        </div>
        <button class="btn btn-glass btn-icon" onclick="window.AICrew.closeModal()">${ns.icon('x', 18)}</button>
      </div>

      <div class="grid-2 gap-4">
        <div class="glass-card p-5" style="border-radius:18px">
          <div class="flex items-center gap-2 mb-2">
            ${ns.icon('layers', 20)}
            <h3 class="font-bold" style="margin:0">1. How This Website Works</h3>
          </div>
          <p class="text-sm text-sec" style="line-height:1.65">
            Admin (<strong>HOD Georgy</strong>) feeds semester-wise & subject-wise syllabus from the SBC 2024 OBE curriculum.
            Our engine automatically decomposes every module into <strong>4 note formats</strong> (Detailed, Quick, Mind Map, Bullet),
            a <strong>PYQ + AI question bank</strong> (Easy, Hard, Difficult × MCQ, 2M, 5M, 10M), <strong>10 shuffled Quiz Bot sets per module</strong>,
            and <strong>50 rotating chapter assignments</strong>. New student registrations route cleanly through Admin Approval before unlocking the Student Portal.
          </p>
        </div>

        <div class="glass-card p-5" style="border-radius:18px">
          <div class="flex items-center gap-2 mb-2">
            ${ns.icon('brain', 20)}
            <h3 class="font-bold" style="margin:0">2. Techniques We Use</h3>
          </div>
          <ul class="text-sm text-sec" style="line-height:1.68;padding-left:18px;margin:0">
            <li><strong>OBE & Bloom’s Mapping:</strong> Questions aligned to Remember, Understand, Apply, Analyse & Evaluate.</li>
            <li><strong>Seeded Shuffling Engine:</strong> Re-opens serve fresh quiz combinations & shuffled answer orders.</li>
            <li><strong>Spaced Rotation:</strong> 50 assignments/chapter surface 1 focused task at a time to reduce overwhelm.</li>
            <li><strong>Local NLU Assistant (Walter AI):</strong> Context-aware commands, instant navigation & spoken motivational scripts via Web Speech API.</li>
          </ul>
        </div>

        <div class="glass-card p-5" style="border-radius:18px">
          <div class="flex items-center gap-2 mb-2">
            ${ns.icon('sparkles', 20)}
            <h3 class="font-bold" style="margin:0">3. Technology Stack</h3>
          </div>
          <div class="flex flex-wrap gap-2 mt-2">
            <span class="badge badge-emerald">HTML5 Semantic Core</span>
            <span class="badge badge-cyan">CSS3 Liquid Glass Engine</span>
            <span class="badge badge-violet">ES6+ Modular JS</span>
            <span class="badge badge-amber">Canvas 3D Particle Physics</span>
            <span class="badge badge-neutral">SVG Mind Map Generator</span>
            <span class="badge badge-emerald">LocalStorage Persistence</span>
            <span class="badge badge-cyan">Web Speech Synthesis</span>
            <span class="badge badge-violet">i18n (EN / ML / HI)</span>
          </div>
          <p class="text-xs text-muted mt-3">Zero external build dependencies — runs instantaneously offline or online on any modern browser.</p>
        </div>

        <div class="glass-card p-5" style="border-radius:18px">
          <div class="flex items-center gap-2 mb-2">
            ${ns.icon('award', 20)}
            <h3 class="font-bold" style="margin:0">4. UI / UX & Liquid Glass Interface</h3>
          </div>
          <p class="text-sm text-sec" style="line-height:1.65">
            Built around your uploaded misty emerald forest path transformed into a <strong>live 3D parallax wallpaper</strong> with drifting fog and depth-sorted firefly motes.
            Every panel uses multi-layer <strong>frosted translucent glass</strong> (<code>backdrop-filter: blur(22px) saturate(165%)</code>), crisp specular inner borders,
            smooth liquid-sheen buttons, adaptive <strong>Light & Dark themes</strong>, and calm typographic hierarchy tailored for long study sessions.
          </p>
        </div>
      </div>

      <div class="mt-4 glass-card p-4 flex items-center justify-between flex-wrap gap-3" style="border-radius:16px">
        <div class="text-sm text-sec">
          <strong>Flow:</strong> Syllabus PDF → Parser → 4-Format Notes + Mind Maps → PYQ / 3-Difficulty Bank → 10-Set Quiz Bot → HOD Analytics
        </div>
        <button class="btn btn-primary btn-sm" onclick="window.AICrew.closeModal()">Got It!</button>
      </div>
    `);
  };
})(window.AICrew);
