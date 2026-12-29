/* Student Portal: Profile, Sem 1–4 & Subject Toggles, Syllabus Explorer,
   4-Format AI Notes Studio (+ Mind Map SVG & Custom Parser), PYQ & 3-Difficulty Questions (MCQ/2M/5M/10M),
   10-Set Module Quiz Bot, 50 Rotating AI Assignments + Teacher Assignments,
   Day 1–5 Class Timetable, AI Study Timetable + Spoken Motivational Scripts, Exam Tips */
window.AICrew = window.AICrew || {};

(function (ns) {
  let activeQuizState = null; // { setObj, answers: {}, submitted: false, startedAt }
  let quizTimerHandle = null;

  function getFilteredCourses() {
    const sem = Number(ns.state.ui.selectedSem) || 1;
    const subj = ns.state.ui.selectedSubject || 'All';
    return ns.state.courses.filter(
      (c) => Number(c.semester) === sem && (subj === 'All' || c.subject === subj)
    );
  }

  function ensureSelection() {
    const list = getFilteredCourses();
    if (!list.length) return { course: null, mod: null };
    let course = list.find((c) => c.id === ns.state.ui.selectedCourseId) || list[0];
    ns.state.ui.selectedCourseId = course.id;
    let mod = course.modules.find((m) => m.id === ns.state.ui.selectedModuleId) || course.modules[0];
    if (mod) ns.state.ui.selectedModuleId = mod.id;
    return { course, mod };
  }

  ns.renderStudentPortal = function () {
    const student = ns.getCurrentStudent();
    const tab = ns.state.ui.studentTab || 'dashboard';
    const navItems = [
      { id: 'dashboard', icon: 'dashboard', label: ns.t('dashboard') },
      { id: 'syllabus', icon: 'book', label: ns.t('syllabus') },
      { id: 'notes', icon: 'notes', label: ns.t('aiNotes') },
      { id: 'questions', icon: 'layers', label: ns.t('questionBank') },
      { id: 'quiz', icon: 'quiz', label: ns.t('quizBot') },
      { id: 'assignments', icon: 'clipboard', label: ns.t('assignments') },
      { id: 'timetable', icon: 'calendar', label: ns.t('timetable') },
      { id: 'studyplan', icon: 'clock', label: ns.t('studyPlan') },
      { id: 'tips', icon: 'lightbulb', label: ns.t('tips') },
      { id: 'profile', icon: 'user', label: 'My Profile' },
    ];

    const showSemBar = ['syllabus', 'notes', 'questions', 'quiz', 'assignments'].includes(tab);

    return `
      ${ns.state.ui.mobileSidebarOpen ? `<div class="sidebar-backdrop" onclick="window.AICrew.toggleMobileSidebar()"></div>` : ''}
      <div class="portal-layout">
        <aside class="portal-sidebar glass-card glass-card-strong ${ns.state.ui.mobileSidebarOpen ? 'open' : ''}">
          <div class="flex items-center justify-between px-2">
            <div class="brand-mark">
              <div class="brand-orb" style="width:36px;height:36px;border-radius:12px;font-size:0.86rem">AI</div>
              <div>
                <div class="font-bold font-display text-sm">AI’s Crew</div>
                <div class="text-xs text-muted">SBC Student v01</div>
              </div>
            </div>
            <button class="btn btn-glass btn-icon mobile-menu-btn" style="width:30px;height:30px" onclick="window.AICrew.toggleMobileSidebar()">${ns.icon('x', 15)}</button>
          </div>

          <div class="sidebar-profile">
            <div class="flex items-center gap-3">
              <div class="avatar-circle">${escapeHtml((student.name || 'S').charAt(0).toUpperCase())}</div>
              <div style="min-width:0">
                <div class="font-bold text-sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(student.name)}</div>
                <div class="text-xs text-muted font-mono">ID: ${escapeHtml(student.id)} • Sem ${student.semester}</div>
              </div>
            </div>
            <div class="mt-3 flex items-center justify-between text-xs">
              <span class="text-sec">Readiness</span>
              <span class="font-bold" style="color:var(--accent-2)">${student.avgScore}%</span>
            </div>
            <div class="progress-track mt-1"><div class="progress-fill" style="width:${Math.min(100, student.avgScore)}%"></div></div>
          </div>

          <div class="nav-section-label">Workspace</div>
          <nav class="nav-list">
            ${navItems
              .map(
                (n) => `
              <button class="nav-item ${tab === n.id ? 'active' : ''}" onclick="window.AICrew.setStudentTab('${n.id}')">
                ${ns.icon(n.icon, 17)}
                <span>${n.label}</span>
              </button>
            `
              )
              .join('')}
          </nav>

          <div style="margin-top:auto;padding-top:16px">
            <button class="btn btn-glass btn-sm w-full" style="justify-content:center" onclick="window.AICrew.logout()">
              ${ns.icon('logout', 15)} <span>${ns.t('logout')}</span>
            </button>
          </div>
        </aside>

        <main class="portal-main">
          <header class="portal-header glass-card">
            <div class="flex items-center gap-3">
              <button class="btn btn-glass btn-icon mobile-menu-btn" onclick="window.AICrew.toggleMobileSidebar()">${ns.icon('menu', 18)}</button>
              <div>
                <div class="text-xs text-muted">${ns.t('college')}</div>
                <h1 class="font-display font-bold" style="margin:0;font-size:1.35rem">${navItems.find((x) => x.id === tab)?.label || 'Student Portal'}</h1>
              </div>
            </div>

            <div class="flex items-center gap-2 flex-wrap">
              <span class="badge badge-emerald">${ns.icon('flame', 12)} ${student.streakDays}-Day Streak</span>
              <button class="btn btn-primary btn-sm" onclick="window.AICrew.setStudentTab('quiz')">${ns.icon('quiz', 15)} Quick Quiz</button>
            </div>
          </header>

          ${showSemBar ? renderSemesterAndCourseBar() : ''}

          <div class="animate-in">
            ${renderStudentBody(tab, student)}
          </div>
        </main>
      </div>
    `;
  };

  function renderSemesterAndCourseBar() {
    const sem = Number(ns.state.ui.selectedSem) || 1;
    const subj = ns.state.ui.selectedSubject || 'All';
    const courses = getFilteredCourses();
    const { course, mod } = ensureSelection();

    return `
      <div class="glass-card p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-muted" style="text-transform:uppercase;letter-spacing:0.06em">${ns.t('semester')}:</span>
            <div class="segmented">
              ${[1, 2, 3, 4]
                .map((s) => `<button class="${sem === s ? 'active' : ''}" onclick="window.AICrew.selectSemester(${s})">Sem ${s}</button>`)
                .join('')}
            </div>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-muted" style="text-transform:uppercase;letter-spacing:0.06em">Subject:</span>
            <div class="segmented" style="flex-wrap:wrap">
              ${['All', 'Computer Science', 'Mathematics', 'English']
                .map(
                  (sb) =>
                    `<button class="${subj === sb ? 'active' : ''}" style="padding:6px 11px;font-size:0.78rem" onclick="window.AICrew.selectSubject('${sb}')">${sb === 'Computer Science' ? 'CS / AI' : sb}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>

        ${
          courses.length
            ? `
          <div class="grid-2 gap-3">
            <div class="field">
              <label>Course</label>
              <select class="select" onchange="window.AICrew.selectCourse(this.value)">
                ${courses
                  .map(
                    (c) =>
                      `<option value="${c.id}" ${course && course.id === c.id ? 'selected' : ''}>${c.code} — ${c.title} (${c.type})</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="field">
              <label>Module / Chapter</label>
              <select class="select" onchange="window.AICrew.selectModule(this.value)">
                ${
                  course
                    ? course.modules
                        .map(
                          (m) =>
                            `<option value="${m.id}" ${mod && mod.id === m.id ? 'selected' : ''}>Module ${m.num}: ${m.title}</option>`
                        )
                        .join('')
                    : ''
                }
              </select>
            </div>
          </div>
        `
            : `<div class="text-sm text-muted">No courses under this subject in Semester ${sem}. Switch subject to "All" or ask Admin Georgy to add one.</div>`
        }
      </div>
    `;
  }

  function renderStudentBody(tab, student) {
    switch (tab) {
      case 'syllabus': return renderSyllabusView(student);
      case 'notes': return renderNotesStudio();
      case 'questions': return renderQuestionBank();
      case 'quiz': return renderQuizBot();
      case 'assignments': return renderAssignmentsHub(student);
      case 'timetable': return renderClassTimetable();
      case 'studyplan': return renderStudyPlanner();
      case 'tips': return renderExamTips();
      case 'profile': return renderStudentProfile(student);
      default: return renderStudentDashboard(student);
    }
  }

  /* ---------- DASHBOARD ---------- */
  function renderStudentDashboard(student) {
    const semCourses = ns.state.courses.filter((c) => Number(c.semester) === Number(student.semester));
    const totalModules = semCourses.reduce((acc, c) => acc + c.modules.length, 0) || 1;
    const done = student.completedModules.filter((id) => semCourses.some((c) => c.modules.some((m) => m.id === id))).length;
    const progressPct = Math.round((done / totalModules) * 100);
    const quote = ns.MOTIVATIONAL_QUOTES[new Date().getDate() % ns.MOTIVATIONAL_QUOTES.length];
    const upcomingEvents = ns.state.plannerEvents.slice(0, 4);

    return `
      <div class="flex flex-col gap-4">
        <!-- Hero Greeting Banner -->
        <div class="glass-card glass-card-strong p-6 flex items-center justify-between flex-wrap gap-4">
          <div style="max-width:680px">
            <span class="badge badge-emerald mb-2">${ns.icon('sparkles', 12)} Daily Walter AI Spark</span>
            <h2 class="font-display font-bold" style="margin:0 0 8px;font-size:1.7rem">${ns.t('welcomeBack')}, ${escapeHtml(student.name)}!</h2>
            <p class="text-sec" style="margin:0;line-height:1.6">“${quote}”</p>
          </div>
          <div class="flex gap-2 flex-wrap">
            <button class="btn btn-primary" onclick="window.AICrew.setStudentTab('notes')">${ns.icon('notes', 16)} AI Notes</button>
            <button class="btn btn-glass" onclick="window.AICrew.setStudentTab('studyplan')">${ns.icon('clock', 16)} AI Study Plan</button>
          </div>
        </div>

        <!-- KPI Cards -->
        <div class="grid-4">
          <div class="glass-card kpi-card glass-interactive">
            <div class="flex items-center justify-between"><span class="kpi-label">Average Score</span><span class="badge badge-emerald">Top Tier</span></div>
            <div class="kpi-value">${student.avgScore}%</div>
            <div class="progress-track"><div class="progress-fill" style="width:${student.avgScore}%"></div></div>
          </div>
          <div class="glass-card kpi-card glass-interactive">
            <div class="flex items-center justify-between"><span class="kpi-label">Syllabus Progress (Sem ${student.semester})</span><span class="badge badge-cyan">${done}/${totalModules}</span></div>
            <div class="kpi-value">${progressPct}%</div>
            <div class="progress-track"><div class="progress-fill" style="width:${progressPct}%"></div></div>
          </div>
          <div class="glass-card kpi-card glass-interactive">
            <div class="flex items-center justify-between"><span class="kpi-label">Attendance Rate</span><span class="badge badge-violet">SBC Req 75%</span></div>
            <div class="kpi-value">${student.attendance}%</div>
            <div class="text-xs text-muted">Safe margin above minimum</div>
          </div>
          <div class="glass-card kpi-card glass-interactive">
            <div class="flex items-center justify-between"><span class="kpi-label">Recorded Attempts</span><span class="badge badge-amber">Live Sync</span></div>
            <div class="kpi-value">${student.history.length}</div>
            <div class="text-xs text-muted">Synced with HOD Georgy</div>
          </div>
        </div>

        <!-- Quick Actions + Announcements & Upcoming -->
        <div class="grid-asymmetric">
          <div class="glass-card p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="section-title">Quick Launch Studio</h3>
              <span class="text-xs text-muted">Semester ${ns.state.ui.selectedSem}</span>
            </div>
            <div class="grid-2 gap-3">
              <button class="glass-card glass-interactive p-4 text-left" style="cursor:pointer;text-align:left;background:var(--glass-bg-soft)" onclick="window.AICrew.setStudentTab('notes')">
                <div class="flex items-center gap-2 mb-1 font-bold">${ns.icon('notes', 17)} Multi-Format AI Notes</div>
                <div class="text-xs text-muted">Detailed, Quick, Mind Map & Bullet Notes</div>
              </button>
              <button class="glass-card glass-interactive p-4 text-left" style="cursor:pointer;text-align:left;background:var(--glass-bg-soft)" onclick="window.AICrew.setStudentTab('questions')">
                <div class="flex items-center gap-2 mb-1 font-bold">${ns.icon('layers', 17)} PYQ & 3-Level Bank</div>
                <div class="text-xs text-muted">Easy, Hard, Difficult • MCQ, 2M, 5M, 10M</div>
              </button>
              <button class="glass-card glass-interactive p-4 text-left" style="cursor:pointer;text-align:left;background:var(--glass-bg-soft)" onclick="window.AICrew.setStudentTab('quiz')">
                <div class="flex items-center gap-2 mb-1 font-bold">${ns.icon('quiz', 17)} 10-Set Quiz Bot</div>
                <div class="text-xs text-muted">Shuffled questions every time you open</div>
              </button>
              <button class="glass-card glass-interactive p-4 text-left" style="cursor:pointer;text-align:left;background:var(--glass-bg-soft)" onclick="window.AICrew.setStudentTab('assignments')">
                <div class="flex items-center gap-2 mb-1 font-bold">${ns.icon('clipboard', 17)} 50 Rotating Assignments</div>
                <div class="text-xs text-muted">1 focused task at a time + teacher uploads</div>
              </button>
            </div>

            <div class="divider"></div>
            <h4 class="font-bold text-sm mb-2">Department Announcements</h4>
            <div class="flex flex-col gap-2">
              ${ns.state.announcements
                .map(
                  (a) => `
                <div class="p-3" style="border-radius:12px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                  <div class="flex items-center justify-between text-xs text-muted mb-1">
                    <span class="font-bold">${escapeHtml(a.author)}</span><span>${a.date}</span>
                  </div>
                  <div class="text-sm">${escapeHtml(a.text)}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="glass-card p-5 flex flex-col gap-3">
            <h3 class="section-title">Upcoming Exam Planner</h3>
            ${upcomingEvents
              .map(
                (ev) => `
              <div class="p-3 flex items-start justify-between gap-2" style="border-radius:13px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                <div>
                  <div class="font-bold text-sm">${escapeHtml(ev.title)}</div>
                  <div class="text-xs text-muted mt-1">${escapeHtml(ev.note || '')}</div>
                </div>
                <span class="badge ${ev.type === 'exam' ? 'badge-rose' : ev.type === 'assignment' ? 'badge-amber' : 'badge-cyan'}">${ev.date.slice(5)}</span>
              </div>
            `
              )
              .join('')}

            <div class="divider"></div>
            <h4 class="font-bold text-sm mb-1">Recent Activity</h4>
            ${student.history
              .slice(0, 3)
              .map(
                (h) => `
              <div class="flex items-center justify-between text-sm">
                <div style="min-width:0;padding-right:8px">
                  <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(h.title)}</div>
                  <div class="text-xs text-muted">${h.date} • ${h.type}</div>
                </div>
                <span class="badge ${h.percent >= 80 ? 'badge-emerald' : 'badge-amber'}">${h.score}/${h.outOf}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- SYLLABUS EXPLORER ---------- */
  function renderSyllabusView(student) {
    const { course } = ensureSelection();
    if (!course) return `<div class="glass-card p-6 text-muted">Select another semester or subject to explore the syllabus.</div>`;

    return `
      <div class="flex flex-col gap-4">
        <div class="glass-card p-6">
          <div class="flex items-start justify-between flex-wrap gap-3 mb-4">
            <div>
              <div class="flex items-center gap-2 flex-wrap mb-1">
                <span class="badge badge-emerald">${course.code}</span>
                <span class="badge badge-cyan">${course.type}</span>
                <span class="badge badge-violet">${course.subject}</span>
                <span class="badge badge-neutral">${course.credits} Credits</span>
              </div>
              <h2 class="section-title" style="font-size:1.5rem">${escapeHtml(course.title)}</h2>
              <div class="text-sm text-sec mt-1">Theory: ${course.hours.theory}h • Practical: ${course.hours.practical}h • Total: ${course.hours.total}h • Designed by: <strong>${escapeHtml(course.designedBy)}</strong></div>
            </div>
            <button class="btn btn-primary btn-sm" onclick="window.AICrew.setStudentTab('notes')">${ns.icon('sparkles', 15)} Open AI Notes</button>
          </div>

          <div class="flex flex-col gap-3">
            ${course.modules
              .map((m) => {
                const isDone = student.completedModules.includes(m.id);
                return `
                <div class="p-4" style="border-radius:16px;background:var(--glass-bg-soft);border:1px solid ${isDone ? 'var(--glass-border-strong)' : 'var(--divider)'}">
                  <div class="flex items-center justify-between gap-3 flex-wrap">
                    <div class="flex items-center gap-3">
                      <button class="btn ${isDone ? 'btn-primary' : 'btn-glass'} btn-icon" style="width:32px;height:32px;border-radius:10px" title="Toggle Complete" onclick="window.AICrew.toggleModuleDone('${m.id}')">
                        ${isDone ? ns.icon('check', 16) : ''}
                      </button>
                      <div>
                        <div class="font-bold">Module ${m.num}: ${escapeHtml(m.title)}</div>
                        <div class="text-xs text-muted">${m.hours} Instructional Hours • ${m.topics.length} Units</div>
                      </div>
                    </div>
                    <div class="flex gap-2">
                      <button class="btn btn-glass btn-sm" onclick="window.AICrew.jumpModuleTo('${m.id}', 'notes')">Notes</button>
                      <button class="btn btn-glass btn-sm" onclick="window.AICrew.jumpModuleTo('${m.id}', 'quiz')">Quiz</button>
                    </div>
                  </div>
                  <ul class="text-sm text-sec mt-3" style="margin-bottom:0;padding-left:22px;line-height:1.65">
                    ${m.topics.map((tp) => `<li>${escapeHtml(tp)}</li>`).join('')}
                  </ul>
                </div>
              `;
              })
              .join('')}
          </div>

          ${
            course.textbooks?.length
              ? `<div class="divider"></div><div class="text-xs font-bold text-muted mb-2" style="text-transform:uppercase">Recommended Textbooks</div>
                 <ul class="text-sm text-sec" style="margin:0;padding-left:20px;line-height:1.6">${course.textbooks.map((tb) => `<li>${escapeHtml(tb)}</li>`).join('')}</ul>`
              : ''
          }
        </div>

        <div class="glass-card p-5">
          <h3 class="section-title mb-3">SBC Programme Outcomes (PO & PSO)</h3>
          <div class="grid-2 gap-3">
            ${ns.PROGRAM_SPECIFIC_OUTCOMES.map(
              (p) => `<div class="p-3 text-sm" style="border-radius:12px;background:var(--glass-bg-soft);border:1px solid var(--divider)"><strong style="color:var(--accent-2)">${p.code}:</strong> <span class="text-sec">${p.text}</span></div>`
            ).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- AI NOTES STUDIO ---------- */
  function renderNotesStudio() {
    const { course, mod } = ensureSelection();
    if (!course || !mod) return `<div class="glass-card p-6 text-muted">Choose a course & module above to generate AI notes.</div>`;

    const noteTab = ns.state.ui.notesTab || 'detailed';
    const notes = noteTab === 'custom' && ns.state.ui.customNotesResult ? ns.state.ui.customNotesResult : ns.generateNotes(course, mod);

    return `
      <div class="glass-card p-6 flex flex-col gap-4">
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div>
            <span class="badge badge-emerald mb-1">${notes.courseCode} • ${notes.hours} Hours</span>
            <h2 class="section-title" style="font-size:1.4rem">${escapeHtml(notes.title)}</h2>
          </div>

          <div class="segmented" style="flex-wrap:wrap">
            <button class="${noteTab === 'detailed' ? 'active' : ''}" onclick="window.AICrew.setNotesTab('detailed')">Detailed</button>
            <button class="${noteTab === 'quick' ? 'active' : ''}" onclick="window.AICrew.setNotesTab('quick')">Quick Notes</button>
            <button class="${noteTab === 'mindmap' ? 'active' : ''}" onclick="window.AICrew.setNotesTab('mindmap')">Mind Map</button>
            <button class="${noteTab === 'bullets' ? 'active' : ''}" onclick="window.AICrew.setNotesTab('bullets')">Bullet Notes</button>
            <button class="${noteTab === 'custom' ? 'active' : ''}" onclick="window.AICrew.setNotesTab('custom')">${ns.icon('sparkles', 13)} Paste Syllabus</button>
          </div>
        </div>

        ${
          noteTab === 'custom'
            ? `
          <div class="p-4" style="border-radius:16px;background:var(--glass-bg-soft);border:1px solid var(--glass-border-strong)">
            <div class="font-bold text-sm mb-2">Instant AI Notes from Any Syllabus Text</div>
            <div class="grid-2 gap-3 mb-3">
              <div class="field"><label>Chapter Title</label><input id="customNoteTitle" class="input" placeholder="e.g., Neural Networks Backpropagation" /></div>
              <div class="field"><label>Subject</label><select id="customNoteSubj" class="select"><option>Computer Science</option><option>Mathematics</option><option>English</option></select></div>
            </div>
            <div class="field mb-3">
              <label>Paste Syllabus Topics (one per line or semicolon-separated)</label>
              <textarea id="customNoteRaw" class="textarea" placeholder="Perceptron architecture and weights&#10;Activation functions: ReLU, Sigmoid, Softmax&#10;Loss functions and Gradient Descent&#10;Backpropagation algorithm and vanishing gradients"></textarea>
            </div>
            <button class="btn btn-primary" onclick="window.AICrew.generateCustomNotes()">${ns.icon('sparkles', 16)} Generate All 4 Note Formats</button>
          </div>
        `
            : ''
        }

        <div class="note-prose">
          ${
            noteTab === 'detailed' || (noteTab === 'custom' && ns.state.ui.customNotesResult)
              ? notes.detailedSections
                  .map(
                    (sec) => `
                <div class="p-4 mb-3" style="border-radius:16px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                  <h3 style="margin-top:0">${escapeHtml(sec.heading)}</h3>
                  ${sec.paragraphs.map((p) => `<p>${formatBold(p)}</p>`).join('')}
                  <ul>${sec.keyTakeaways.map((k) => `<li>${formatBold(k)}</li>`).join('')}</ul>
                </div>
              `
                  )
                  .join('') +
                (notes.sampleCode ? `<h4>Illustrative Lab Code Snippet</h4><div class="code-block">${escapeHtml(notes.sampleCode)}</div>` : '')
              : ''
          }

          ${
            noteTab === 'quick'
              ? `
            <div class="p-4 mb-3" style="border-radius:16px;background:var(--accent-soft);border:1px solid var(--glass-border-strong)">
              <h3 style="margin-top:0">2-Minute Elevator Summary</h3>
              <p style="color:var(--text-primary);margin:0">${escapeHtml(notes.quickNotes.elevator)}</p>
            </div>
            <div class="grid-2 gap-3 mb-3">
              ${notes.quickNotes.flashFacts
                .map(
                  (f) => `
                <div class="p-3" style="border-radius:14px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                  <div class="font-bold text-sm" style="color:var(--accent-2)">${escapeHtml(f.term)}</div>
                  <div class="text-xs text-sec mt-1">${escapeHtml(f.clue)}</div>
                </div>
              `
                )
                .join('')}
            </div>
            <div class="p-3 text-sm" style="border-radius:12px;background:rgba(252,196,25,0.12);border:1px solid rgba(252,196,25,0.34)">
              <strong>Exam Scoring Shortcut:</strong> ${escapeHtml(notes.quickNotes.formulaTip)}
            </div>
          `
              : ''
          }

          ${
            noteTab === 'mindmap'
              ? `
            <div class="mindmap-stage">${ns.renderMindMapSVG(notes.mindMap)}</div>
            <p class="text-xs text-muted mt-2">Visual concept map connecting core syllabus pillars directly to unit leaves — sketch a compact version of this at the top of 10-mark essays!</p>
          `
              : ''
          }

          ${
            noteTab === 'bullets'
              ? `
            <div class="p-5" style="border-radius:16px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
              <h3 style="margin-top:0">Exam-Ready Bullet Notes</h3>
              <ul style="line-height:1.85;margin-bottom:0">
                ${notes.bulletNotes.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
              </ul>
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;
  }

  /* ---------- PYQ & QUESTION BANK ---------- */
  function renderQuestionBank() {
    const { course, mod } = ensureSelection();
    if (!course || !mod) return `<div class="glass-card p-6 text-muted">Select a course & module above.</div>`;

    const all = ns.generateQuestionBank(course, mod);
    const diff = ns.state.ui.qFilterDiff || 'All';
    const type = ns.state.ui.qFilterType || 'All';
    const src = ns.state.ui.qFilterSource || 'All';

    const filtered = all.filter(
      (q) =>
        (diff === 'All' || q.difficulty === diff) &&
        (type === 'All' || q.type === type) &&
        (src === 'All' || q.source === src)
    );

    return `
      <div class="flex flex-col gap-4">
        <div class="glass-card p-5 flex items-center justify-between flex-wrap gap-3">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-muted">DIFFICULTY:</span>
            <div class="segmented">
              ${['All', 'Easy', 'Hard', 'Difficult']
                .map((d) => `<button class="${diff === d ? 'active' : ''}" style="padding:5px 11px;font-size:0.78rem" onclick="window.AICrew.setQFilter('diff','${d}')">${d}</button>`)
                .join('')}
            </div>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-muted">FORMAT:</span>
            <div class="segmented">
              ${['All', 'MCQ', '2 Marks', '5 Marks', '10 Marks']
                .map((t) => `<button class="${type === t ? 'active' : ''}" style="padding:5px 11px;font-size:0.78rem" onclick="window.AICrew.setQFilter('type','${t}')">${t}</button>`)
                .join('')}
            </div>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <div class="segmented">
              ${['All', 'PYQ', 'AI-Built']
                .map((s) => `<button class="${src === s ? 'active' : ''}" style="padding:5px 10px;font-size:0.78rem" onclick="window.AICrew.setQFilter('src','${s}')">${s}</button>`)
                .join('')}
            </div>
          </div>
        </div>

        <div class="text-xs text-muted px-1">Showing ${filtered.length} question(s) for Module ${mod.num}: ${escapeHtml(mod.title)}</div>

        <div class="flex flex-col gap-3">
          ${filtered
            .map(
              (q, idx) => `
            <div class="glass-card p-5">
              <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="badge ${q.difficulty === 'Easy' ? 'badge-emerald' : q.difficulty === 'Hard' ? 'badge-amber' : 'badge-rose'}">${q.difficulty}</span>
                  <span class="badge badge-cyan">${q.type} (${q.marks}M)</span>
                  <span class="badge ${q.source === 'PYQ' ? 'badge-violet' : 'badge-neutral'}">${q.source} • ${q.year}</span>
                </div>
                <span class="text-xs text-muted font-mono">Q${idx + 1}</span>
              </div>

              <div class="font-bold" style="font-size:0.98rem;line-height:1.5">${escapeHtml(q.question)}</div>

              ${
                q.options
                  ? `
                <div class="grid-2 gap-2 mt-3">
                  ${q.options
                    .map(
                      (o, oi) =>
                        `<div class="p-2 text-sm" style="border-radius:10px;background:${oi === q.answerIndex ? 'rgba(56,217,169,0.14)' : 'var(--glass-bg-soft)'};border:1px solid ${oi === q.answerIndex ? 'rgba(56,217,169,0.45)' : 'var(--divider)'}">
                          <strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(o)} ${oi === q.answerIndex ? '<span class="badge badge-emerald" style="margin-left:6px">Answer</span>' : ''}
                        </div>`
                    )
                    .join('')}
                </div>
                <div class="text-xs text-sec mt-2"><strong>Why:</strong> ${escapeHtml(q.explanation)}</div>
              `
                  : `
                <details class="mt-3">
                  <summary class="btn btn-glass btn-sm" style="display:inline-flex">Reveal Model Answer & Marking Rubric</summary>
                  <div class="p-4 mt-2 text-sm text-sec" style="border-radius:12px;background:var(--glass-bg-soft);border:1px solid var(--divider);white-space:pre-line;line-height:1.65">${formatBold(q.answer)}</div>
                </details>
              `
              }
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  /* ---------- 10-SET MODULE QUIZ BOT ---------- */
  function renderQuizBot() {
    const { course, mod } = ensureSelection();
    if (!course || !mod) return `<div class="glass-card p-6 text-muted">Choose a course & module above.</div>`;

    const setNum = ns.state.ui.quizSetNum || 1;
    if (!activeQuizState || activeQuizState.modId !== mod.id || activeQuizState.setNumber !== setNum) {
      const setObj = ns.generateModuleQuizSets(course, mod, setNum, ns.state.ui.quizNonce);
      activeQuizState = { modId: mod.id, setNumber: setNum, setObj, answers: {}, submitted: false, elapsedSec: 0 };
      startQuizTimer();
    }

    const qSet = activeQuizState.setObj;
    const score = activeQuizState.submitted
      ? qSet.mcqs.filter((q, i) => activeQuizState.answers[i] === q.answerIndex).length
      : 0;

    return `
      <div class="flex flex-col gap-4">
        <div class="glass-card p-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 class="section-title">Quiz Bot — 10 Unique Sets / Module</h2>
            <p class="text-xs text-sec mt-1">Each set reshuffles question combinations & options every time you open or click Fresh Shuffle!</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="badge badge-cyan font-mono" id="quizTimerBadge">${ns.icon('clock', 12)} ${formatSecs(activeQuizState.elapsedSec)}</span>
            <button class="btn btn-glass btn-sm" onclick="window.AICrew.reshuffleQuiz()">${ns.icon('refresh', 14)} Fresh Shuffle</button>
          </div>
        </div>

        <div class="glass-card p-4 flex items-center gap-2 flex-wrap">
          <span class="text-xs font-bold text-muted" style="margin-right:4px">SELECT SET:</span>
          ${Array.from({ length: 10 }, (_, i) => i + 1)
            .map(
              (n) =>
                `<button class="btn ${setNum === n ? 'btn-primary' : 'btn-glass'} btn-sm" style="min-width:44px;padding:6px 10px" onclick="window.AICrew.loadQuizSet(${n})">Set ${n}</button>`
            )
            .join('')}
        </div>

        ${
          activeQuizState.submitted
            ? `
          <div class="glass-card glass-card-strong p-5 flex items-center justify-between flex-wrap gap-3" style="border-color:var(--glass-border-strong)">
            <div>
              <span class="badge badge-emerald mb-1">Result Saved to HOD Records</span>
              <h3 class="section-title" style="font-size:1.5rem">You scored ${score} / ${qSet.mcqs.length} (${Math.round((score / qSet.mcqs.length) * 100)}%)</h3>
              <p class="text-sm text-sec mt-1">${score === 5 ? 'Outstanding mastery! You crushed this module!' : score >= 3 ? 'Solid run! Review the green highlights below and retry another set.' : 'Great warm-up — read Quick Notes once and retake a fresh shuffled set!'}</p>
            </div>
            <button class="btn btn-primary" onclick="window.AICrew.loadQuizSet(${(setNum % 10) + 1})">Try Set ${(setNum % 10) + 1} →</button>
          </div>
        `
            : ''
        }

        <div class="flex flex-col gap-3">
          ${qSet.mcqs
            .map(
              (q, qi) => `
            <div class="glass-card p-5">
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-2">
                  <span class="badge badge-neutral">Question ${qi + 1} of ${qSet.mcqs.length}</span>
                  <span class="badge ${q.difficulty === 'Easy' ? 'badge-emerald' : q.difficulty === 'Hard' ? 'badge-amber' : 'badge-rose'}">${q.difficulty}</span>
                </div>
                <span class="text-xs text-muted">${q.source} • 1 Mark</span>
              </div>
              <div class="font-bold mb-3">${escapeHtml(q.question)}</div>
              <div class="flex flex-col gap-2">
                ${q.options
                  .map((opt, oi) => {
                    const picked = activeQuizState.answers[qi] === oi;
                    let cls = 'quiz-option';
                    if (activeQuizState.submitted) {
                      if (oi === q.answerIndex) cls += ' correct';
                      else if (picked) cls += ' wrong';
                    } else if (picked) {
                      cls += ' selected';
                    }
                    return `
                      <button class="${cls}" ${activeQuizState.submitted ? 'disabled' : ''} onclick="window.AICrew.pickQuizAnswer(${qi}, ${oi})">
                        <span class="quiz-letter">${String.fromCharCode(65 + oi)}</span>
                        <span>${escapeHtml(opt)}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
              ${
                activeQuizState.submitted
                  ? `<div class="text-xs text-sec mt-3 p-2" style="border-radius:10px;background:var(--glass-bg-soft)"><strong>Explanation:</strong> ${escapeHtml(q.explanation)}</div>`
                  : ''
              }
            </div>
          `
            )
            .join('')}
        </div>

        ${
          !activeQuizState.submitted
            ? `
          <div class="flex justify-end">
            <button class="btn btn-primary btn-lg" onclick="window.AICrew.submitQuiz('${escapeJs(course.subject)}', '${escapeJs(course.title)} — Mod ${mod.num} (Set ${setNum})')">
              ${ns.icon('check', 18)} Submit Quiz & Save Score
            </button>
          </div>
        `
            : ''
        }

        ${
          qSet.descriptiveBonus
            ? `
          <div class="glass-card p-5">
            <div class="flex items-center gap-2 mb-2">
              <span class="badge badge-violet">Bonus Written Practice</span>
              <span class="badge badge-cyan">${qSet.descriptiveBonus.type} (${qSet.descriptiveBonus.marks}M)</span>
            </div>
            <div class="font-bold text-sm mb-2">${escapeHtml(qSet.descriptiveBonus.question)}</div>
            <details>
              <summary class="btn btn-glass btn-sm" style="display:inline-flex">View Marking Rubric</summary>
              <div class="p-3 mt-2 text-sm text-sec" style="white-space:pre-line;border-radius:12px;background:var(--glass-bg-soft)">${formatBold(qSet.descriptiveBonus.answer)}</div>
            </details>
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  /* ---------- ASSIGNMENTS HUB (50 Rotating AI + Teacher) ---------- */
  function renderAssignmentsHub(student) {
    const { course, mod } = ensureSelection();
    const list50 = course && mod ? ns.generate50Assignments(course, mod) : [];
    const idx = Math.min(49, Math.max(0, ns.state.ui.activeAssignmentIndex || 0));
    const featured = list50[idx];

    const teacherList = ns.state.teacherAssignments.filter(
      (ta) => Number(ta.semester) === Number(ns.state.ui.selectedSem)
    );

    return `
      <div class="flex flex-col gap-4">
        ${
          featured
            ? `
          <div class="glass-card glass-card-strong p-6">
            <div class="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div>
                <div class="flex items-center gap-2 flex-wrap mb-1">
                  <span class="badge badge-emerald">${ns.icon('sparkles', 12)} AI Assignment #${featured.index} of 50</span>
                  <span class="badge ${featured.difficulty === 'Easy' ? 'badge-emerald' : featured.difficulty === 'Hard' ? 'badge-amber' : 'badge-rose'}">${featured.difficulty}</span>
                  <span class="badge badge-cyan">${featured.marks} Marks • ${featured.estimatedTime}</span>
                </div>
                <h2 class="section-title">${escapeHtml(featured.title)}</h2>
              </div>
              <div class="flex gap-2">
                <button class="btn btn-glass btn-sm" onclick="window.AICrew.rotateAssignment(-1)">← Prev</button>
                <button class="btn btn-primary btn-sm" onclick="window.AICrew.rotateAssignment(1)">${ns.icon('refresh', 14)} Next (Rotate)</button>
              </div>
            </div>
            <p class="text-sec" style="line-height:1.65;margin-bottom:14px">${escapeHtml(featured.prompt)}</p>
            <div class="progress-track mb-3"><div class="progress-fill" style="width:${(featured.index / 50) * 100}%"></div></div>
            <div class="flex items-center justify-between flex-wrap gap-2 text-xs text-muted">
              <span>Showing 1 focused task at a time from the 50-assignment chapter bank.</span>
              <button class="btn btn-glass btn-sm" onclick="window.AICrew.randomAssignment()">Shuffle Random #1–50</button>
            </div>
          </div>
        `
            : ''
        }

        <div class="glass-card p-6">
          <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h3 class="section-title">Teacher-Assigned Tasks & Tests (Sem ${ns.state.ui.selectedSem})</h3>
            <span class="badge badge-violet">From HOD Georgy</span>
          </div>

          <div class="flex flex-col gap-3">
            ${
              teacherList.length
                ? teacherList
                    .map((ta) => {
                      const mySub = ta.submissions.find((sub) => sub.studentId === student.id);
                      return `
                      <div class="p-4" style="border-radius:16px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                        <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
                          <div class="flex items-center gap-2 flex-wrap">
                            <span class="badge badge-cyan">${escapeHtml(ta.type)}</span>
                            <span class="badge badge-neutral">${escapeHtml(ta.subject)}</span>
                            <span class="badge ${ta.difficulty === 'Easy' ? 'badge-emerald' : ta.difficulty === 'Hard' ? 'badge-amber' : 'badge-rose'}">${ta.difficulty}</span>
                            <span class="badge badge-amber">Due ${ta.dueDate}</span>
                          </div>
                          ${mySub ? `<span class="badge badge-emerald">${ns.icon('check', 12)} Submitted ${mySub.grade ? '• ' + mySub.grade : ''}</span>` : `<span class="badge badge-rose">Pending</span>`}
                        </div>
                        <div class="font-bold mb-1">${escapeHtml(ta.title)} (${ta.marks} Marks)</div>
                        <p class="text-sm text-sec mb-3">${escapeHtml(ta.description)}</p>
                        ${
                          mySub
                            ? `<div class="p-3 text-xs text-sec" style="border-radius:10px;background:var(--code-bg)"><strong>Your Submission (${mySub.submittedAt}):</strong> ${escapeHtml(mySub.text)}</div>`
                            : `
                          <form class="flex gap-2 flex-wrap" onsubmit="event.preventDefault(); window.AICrew.submitTeacherAssignment('${ta.id}');">
                            <input id="sub-${ta.id}" class="input flex-1" placeholder="Type your answer summary, link, or solution snippet..." required />
                            <button type="submit" class="btn btn-primary btn-sm">${ns.icon('send', 14)} Submit</button>
                          </form>
                        `
                        }
                      </div>
                    `;
                    })
                    .join('')
                : `<div class="text-sm text-muted">No teacher assignments published for Semester ${ns.state.ui.selectedSem} yet.</div>`
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- CLASS TIMETABLE (Day 1 – Day 5) ---------- */
  function renderClassTimetable() {
    return `
      <div class="glass-card p-6">
        <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div>
            <h2 class="section-title">Day 1 – Day 5 Class Timetable</h2>
            <p class="text-xs text-muted mt-1">Official department schedule synced live with HOD Georgy’s Admin Portal.</p>
          </div>
          <span class="badge badge-emerald">2024 Honours Order</span>
        </div>

        <div class="table-wrap">
          <table class="glass-table">
            <thead>
              <tr>
                <th>Day Order</th>
                ${ns.PERIOD_TIMES.map((t, i) => `<th>P${i + 1}<br/><span style="font-weight:500;opacity:0.75">${t}</span></th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${ns.state.timetable
                .map(
                  (row) => `
                <tr>
                  <td class="font-bold" style="white-space:nowrap;color:var(--accent-2)">${escapeHtml(row.day)}</td>
                  ${row.slots
                    .map(
                      (sl) =>
                        `<td style="${sl.toLowerCase().includes('break') ? 'opacity:0.55;font-style:italic' : ''}">${escapeHtml(sl)}</td>`
                    )
                    .join('')}
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ---------- AI STUDY TIMETABLE & MOTIVATIONAL SCRIPTS ---------- */
  function renderStudyPlanner() {
    const plan = ns.state.ui.studyPlan;

    return `
      <div class="flex flex-col gap-4">
        <div class="glass-card p-6">
          <h2 class="section-title mb-1">AI Study Timetable Generator</h2>
          <p class="text-sm text-sec mb-4">Customize your routine — Walter AI builds a balanced 7-day study schedule paired with a spoken motivational script.</p>

          <form class="grid-4 gap-3" onsubmit="event.preventDefault(); window.AICrew.buildStudyPlan();">
            <div class="field">
              <label>Semester</label>
              <select id="spSem" class="select">
                <option value="1" ${ns.state.ui.selectedSem === 1 ? 'selected' : ''}>Semester 1</option>
                <option value="2" ${ns.state.ui.selectedSem === 2 ? 'selected' : ''}>Semester 2</option>
                <option value="3" ${ns.state.ui.selectedSem === 3 ? 'selected' : ''}>Semester 3</option>
                <option value="4" ${ns.state.ui.selectedSem === 4 ? 'selected' : ''}>Semester 4</option>
              </select>
            </div>
            <div class="field">
              <label>Daily Study Hours</label>
              <select id="spHours" class="select">
                <option value="2">2 Hours / Day</option>
                <option value="3" selected>3 Hours / Day</option>
                <option value="4">4 Hours / Day</option>
                <option value="5">5 Hours / Day</option>
              </select>
            </div>
            <div class="field">
              <label>Focus Subject</label>
              <select id="spFocus" class="select">
                <option value="All">Balanced (All)</option>
                <option value="Computer Science">Computer Science / AI</option>
                <option value="Mathematics">Mathematics & Stats</option>
                <option value="English">English</option>
              </select>
            </div>
            <div class="field">
              <label>Study Rhythm</label>
              <select id="spWake" class="select">
                <option value="early">Early Bird (6 AM)</option>
                <option value="evening" selected>Evening Flow (4 PM)</option>
                <option value="night">Night Owl (6 PM)</option>
              </select>
            </div>
            <div style="grid-column:1 / -1">
              <button type="submit" class="btn btn-primary">${ns.icon('sparkles', 16)} Generate My AI Study Timetable & Script</button>
            </div>
          </form>
        </div>

        ${
          plan
            ? `
          <div class="glass-card glass-card-strong p-6">
            <div class="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div>
                <span class="badge badge-violet mb-1">${plan.script.mood} Motivational Script</span>
                <h3 class="section-title">${escapeHtml(plan.script.title)}</h3>
              </div>
              <button class="btn btn-primary btn-sm" onclick="window.AICrew.speakText('${escapeJs(plan.script.script)}')">
                ${ns.icon('volume', 15)} Listen Audio
              </button>
            </div>
            <p class="text-sec" style="line-height:1.7;font-style:italic;margin:0">“${escapeHtml(plan.script.script)}”</p>
          </div>

          <div class="grid-2 gap-4">
            ${plan.schedule
              .map(
                (day) => `
              <div class="glass-card p-5">
                <div class="flex items-center justify-between mb-3">
                  <h4 class="font-bold font-display" style="margin:0">${day.day}</h4>
                  <span class="badge badge-emerald">${day.slots.length}h Plan</span>
                </div>
                <div class="flex flex-col gap-2">
                  ${day.slots
                    .map(
                      (sl) => `
                    <div class="p-3" style="border-radius:12px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                      <div class="flex items-center justify-between text-xs text-muted mb-1">
                        <span class="font-mono">${sl.time}</span><span>${escapeHtml(sl.mode)}</span>
                      </div>
                      <div class="font-bold text-sm">${escapeHtml(sl.topic)}</div>
                      <div class="text-xs text-sec mt-1">${escapeHtml(sl.tip)}</div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
                <div class="text-xs text-muted mt-3" style="font-style:italic">✨ ${escapeHtml(day.affirmation)}</div>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : `
          <div class="grid-3 gap-4">
            ${ns.MOTIVATIONAL_SCRIPTS.map(
              (ms) => `
              <div class="glass-card p-5 flex flex-col justify-between gap-3">
                <div>
                  <span class="badge badge-emerald mb-2">${ms.mood}</span>
                  <h3 class="font-bold mb-2" style="margin-top:0">${escapeHtml(ms.title)}</h3>
                  <p class="text-sm text-sec" style="line-height:1.65">${escapeHtml(ms.script)}</p>
                </div>
                <button class="btn btn-glass btn-sm w-full" onclick="window.AICrew.speakText('${escapeJs(ms.script)}')">${ns.icon('volume', 14)} Play Script</button>
              </div>
            `
            ).join('')}
          </div>
        `
        }
      </div>
    `;
  }

  /* ---------- EXAM TIPS ---------- */
  function renderExamTips() {
    return `
      <div class="grid-2 gap-4">
        ${ns.EXAM_TIPS.map(
          (cat) => `
          <div class="glass-card p-6 glass-interactive">
            <div class="flex items-center gap-3 mb-3">
              <div class="avatar-circle" style="width:38px;height:38px;border-radius:12px">${ns.icon(cat.icon, 18)}</div>
              <div>
                <span class="badge ${cat.badge}">${escapeHtml(cat.category)}</span>
              </div>
            </div>
            <ul class="text-sm text-sec" style="margin:0;padding-left:18px;line-height:1.75">
              ${cat.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
            </ul>
          </div>
        `
        ).join('')}
      </div>
    `;
  }

  /* ---------- STUDENT PROFILE ---------- */
  function renderStudentProfile(student) {
    return `
      <div class="grid-2 gap-4">
        <div class="glass-card p-6">
          <div class="flex items-center gap-4 mb-4">
            <div class="avatar-circle" style="width:62px;height:62px;font-size:1.5rem;border-radius:18px">${escapeHtml(student.name.charAt(0).toUpperCase())}</div>
            <div>
              <h2 class="section-title" style="font-size:1.45rem">${escapeHtml(student.name)}</h2>
              <div class="text-sm text-muted font-mono">User ID: ${escapeHtml(student.id)} • ${escapeHtml(student.department)}</div>
            </div>
          </div>

          <form class="flex flex-col gap-3" onsubmit="event.preventDefault(); window.AICrew.updateStudentProfile();">
            <div class="field"><label>Full Name</label><input id="profName" class="input" value="${escapeHtml(student.name)}" required /></div>
            <div class="field"><label>User ID</label><input class="input font-mono" value="${escapeHtml(student.id)}" disabled /></div>
            <div class="grid-2 gap-3">
              <div class="field">
                <label>Current Year</label>
                <select id="profYear" class="select">
                  ${['1st Year (2024 Adm.)', '2nd Year (2023 Adm.)', '3rd Year (2022 Adm.)', '4th Year Honours']
                    .map((y) => `<option ${student.year === y ? 'selected' : ''}>${y}</option>`)
                    .join('')}
                </select>
              </div>
              <div class="field">
                <label>Current Semester</label>
                <select id="profSem" class="select">
                  ${[1, 2, 3, 4].map((s) => `<option value="${s}" ${Number(student.semester) === s ? 'selected' : ''}>Semester ${s}</option>`).join('')}
                </select>
              </div>
            </div>
            <button type="submit" class="btn btn-primary mt-2">${ns.icon('check', 16)} Save Profile Details</button>
          </form>
        </div>

        <div class="glass-card p-6">
          <h3 class="section-title mb-3">Subject Marks Snapshot</h3>
          <div class="flex flex-col gap-3">
            ${Object.entries(student.marks || {})
              .map(
                ([subj, score]) => `
              <div>
                <div class="flex justify-between text-sm mb-1">
                  <span class="font-bold">${escapeHtml(subj)}</span>
                  <span class="font-mono">${score}%</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${score}%"></div></div>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="divider"></div>
          <h4 class="font-bold text-sm mb-2">Recent History</h4>
          <div class="flex flex-col gap-2">
            ${student.history
              .map(
                (h) => `
              <div class="flex justify-between text-sm p-2" style="border-radius:10px;background:var(--glass-bg-soft)">
                <span>${escapeHtml(h.title)} <span class="text-xs text-muted">(${h.date})</span></span>
                <span class="badge badge-emerald">${h.score}/${h.outOf}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- INTERACTION HANDLERS ---------- */
  function startQuizTimer() {
    if (quizTimerHandle) clearInterval(quizTimerHandle);
    quizTimerHandle = setInterval(() => {
      if (!activeQuizState || activeQuizState.submitted || ns.state.view !== 'student' || ns.state.ui.studentTab !== 'quiz') return;
      activeQuizState.elapsedSec += 1;
      const badge = document.getElementById('quizTimerBadge');
      if (badge) badge.innerHTML = `${ns.icon('clock', 12)} ${formatSecs(activeQuizState.elapsedSec)}`;
    }, 1000);
  }

  function formatSecs(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  ns.toggleMobileSidebar = function () {
    ns.state.ui.mobileSidebarOpen = !ns.state.ui.mobileSidebarOpen;
    ns.render();
  };

  ns.setStudentTab = function (tab) {
    ns.state.ui.studentTab = tab;
    ns.state.ui.mobileSidebarOpen = false;
    if (tab === 'quiz') ns.state.ui.quizNonce = Date.now() % 10000;
    ns.render();
  };

  ns.selectSemester = function (sem) {
    ns.state.ui.selectedSem = Number(sem);
    ns.state.ui.selectedCourseId = '';
    ns.state.ui.selectedModuleId = '';
    activeQuizState = null;
    ns.render();
  };

  ns.selectSubject = function (subj) {
    ns.state.ui.selectedSubject = subj;
    ns.state.ui.selectedCourseId = '';
    ns.state.ui.selectedModuleId = '';
    activeQuizState = null;
    ns.render();
  };

  ns.selectCourse = function (courseId) {
    ns.state.ui.selectedCourseId = courseId;
    ns.state.ui.selectedModuleId = '';
    activeQuizState = null;
    ns.render();
  };

  ns.selectModule = function (modId) {
    ns.state.ui.selectedModuleId = modId;
    activeQuizState = null;
    ns.render();
  };

  ns.jumpModuleTo = function (modId, targetTab) {
    ns.state.ui.selectedModuleId = modId;
    ns.state.ui.studentTab = targetTab;
    activeQuizState = null;
    ns.render();
  };

  ns.toggleModuleDone = function (modId) {
    const st = ns.getCurrentStudent();
    if (!st) return;
    const idx = st.completedModules.indexOf(modId);
    if (idx >= 0) st.completedModules.splice(idx, 1);
    else st.completedModules.push(modId);
    ns.saveState();
    ns.render();
  };

  ns.setNotesTab = function (tab) {
    ns.state.ui.notesTab = tab;
    ns.render();
  };

  ns.generateCustomNotes = function () {
    const title = (document.getElementById('customNoteTitle')?.value || '').trim();
    const subj = document.getElementById('customNoteSubj')?.value || 'Computer Science';
    const raw = (document.getElementById('customNoteRaw')?.value || '').trim();
    if (!raw) {
      ns.toast('Paste at least one syllabus topic line first!', 'info');
      return;
    }
    ns.state.ui.customNotesResult = ns.parseCustomSyllabus(title, raw, subj);
    ns.state.ui.notesTab = 'custom';
    ns.render();
    ns.toast('Generated Detailed, Quick, Mind Map & Bullet Notes!', 'sparkles');
  };

  ns.setQFilter = function (kind, val) {
    if (kind === 'diff') ns.state.ui.qFilterDiff = val;
    else if (kind === 'type') ns.state.ui.qFilterType = val;
    else ns.state.ui.qFilterSource = val;
    ns.render();
  };

  ns.loadQuizSet = function (num) {
    ns.state.ui.quizSetNum = num;
    ns.state.ui.quizNonce = (ns.state.ui.quizNonce || 1) + 1;
    activeQuizState = null;
    ns.render();
  };

  ns.reshuffleQuiz = function () {
    ns.state.ui.quizNonce = Math.floor(Math.random() * 100000);
    activeQuizState = null;
    ns.render();
    ns.toast('Served a fresh shuffled set of questions!', 'refresh');
  };

  ns.pickQuizAnswer = function (qi, oi) {
    if (!activeQuizState || activeQuizState.submitted) return;
    activeQuizState.answers[qi] = oi;
    ns.render();
  };

  ns.submitQuiz = function (subject, title) {
    if (!activeQuizState) return;
    activeQuizState.submitted = true;
    const total = activeQuizState.setObj.mcqs.length;
    const score = activeQuizState.setObj.mcqs.filter((q, i) => activeQuizState.answers[i] === q.answerIndex).length;
    const pct = Math.round((score / total) * 100);

    const st = ns.getCurrentStudent();
    if (st) {
      st.history.unshift({
        id: 'h-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        type: 'Quiz Bot',
        subject,
        title,
        score,
        outOf: total,
        percent: pct,
      });
      // Recompute overall average
      const avg = Math.round(st.history.reduce((a, b) => a + b.percent, 0) / st.history.length);
      st.avgScore = avg;
      if (st.marks[subject] !== undefined) {
        st.marks[subject] = Math.round((st.marks[subject] + pct) / 2);
      }
      ns.saveState();
    }
    ns.render();
    ns.toast(`Score ${score}/${total} saved & synced to Admin Georgy!`, 'award');
  };

  ns.rotateAssignment = function (delta) {
    ns.state.ui.activeAssignmentIndex = (ns.state.ui.activeAssignmentIndex + delta + 50) % 50;
    ns.render();
  };

  ns.randomAssignment = function () {
    ns.state.ui.activeAssignmentIndex = Math.floor(Math.random() * 50);
    ns.render();
  };

  ns.submitTeacherAssignment = function (taId) {
    const inp = document.getElementById('sub-' + taId);
    const text = (inp?.value || '').trim();
    if (!text) return;
    const ta = ns.state.teacherAssignments.find((x) => x.id === taId);
    const st = ns.getCurrentStudent();
    if (!ta || !st) return;

    ta.submissions.push({
      studentId: st.id,
      studentName: st.name,
      submittedAt: new Date().toISOString().slice(0, 10),
      text,
      grade: 'Pending Review',
    });
    st.history.unshift({
      id: 'h-' + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      type: 'Assignment',
      subject: ta.subject,
      title: ta.title,
      score: ta.marks,
      outOf: ta.marks,
      percent: 100,
    });
    ns.saveState();
    ns.render();
    ns.toast('Assignment submitted directly to HOD Georgy!', 'check');
  };

  ns.buildStudyPlan = function () {
    const semester = document.getElementById('spSem')?.value || 1;
    const dailyHours = document.getElementById('spHours')?.value || 3;
    const focusSubject = document.getElementById('spFocus')?.value || 'All';
    const wakeStyle = document.getElementById('spWake')?.value || 'evening';
    ns.state.ui.studyPlan = ns.generateStudyPlan({ semester, dailyHours, focusSubject, wakeStyle });
    ns.render();
    ns.toast('Personalized AI Study Timetable ready!', 'sparkles');
  };

  ns.speakText = function (text) {
    if (!('speechSynthesis' in window)) {
      ns.toast('Speech reader is not supported in this browser.', 'info');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    utter.pitch = 1.02;
    window.speechSynthesis.speak(utter);
    ns.toast('Playing motivational script...', 'volume');
  };

  ns.updateStudentProfile = function () {
    const st = ns.getCurrentStudent();
    if (!st) return;
    st.name = (document.getElementById('profName')?.value || st.name).trim();
    st.year = document.getElementById('profYear')?.value || st.year;
    st.semester = Number(document.getElementById('profSem')?.value || st.semester);
    if (ns.state.activeUser) ns.state.activeUser.name = st.name;
    ns.saveState();
    ns.render();
    ns.toast('Profile updated!', 'check');
  };

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escapeJs(str) {
    return String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
  }
  function formatBold(str) {
    return escapeHtml(str).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');
  }
})(window.AICrew);
