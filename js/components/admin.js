/* Admin / HOD Portal (Georgy, ID: 0121)
   Profile & Qualifications, Department Analytics, Month Planner (exams & events),
   Student Approval Queue, Student Records & History, Syllabus Manager (Sem & Subject-wise),
   Assignment/Quiz/Test Designer, Day 1–5 Timetable Editor, Export Backup */
window.AICrew = window.AICrew || {};

(function (ns) {
  ns.renderAdminPortal = function () {
    const admin = ns.getCurrentAdmin();
    const tab = ns.state.ui.adminTab || 'overview';
    const pendingCount = ns.state.pendingApprovals.length;

    const navItems = [
      { id: 'overview', icon: 'dashboard', label: 'HOD Overview' },
      { id: 'approvals', icon: 'check', label: ns.t('approvals'), badge: pendingCount },
      { id: 'students', icon: 'users', label: ns.t('students') },
      { id: 'planner', icon: 'calendar', label: ns.t('planner') },
      { id: 'syllabus', icon: 'book', label: ns.t('syllabusMgr') },
      { id: 'designer', icon: 'clipboard', label: ns.t('designer') },
      { id: 'timetable', icon: 'clock', label: 'Timetable Editor' },
    ];

    return `
      ${ns.state.ui.mobileSidebarOpen ? `<div class="sidebar-backdrop" onclick="window.AICrew.toggleMobileSidebar()"></div>` : ''}
      <div class="portal-layout">
        <aside class="portal-sidebar glass-card glass-card-strong ${ns.state.ui.mobileSidebarOpen ? 'open' : ''}">
          <div class="flex items-center justify-between px-2">
            <div class="brand-mark">
              <div class="brand-orb" style="width:36px;height:36px;border-radius:12px;font-size:0.86rem;background:linear-gradient(135deg,#b197fc,#38d9a9)">AI</div>
              <div>
                <div class="font-bold font-display text-sm">AI’s Crew</div>
                <div class="text-xs text-muted">Admin / HOD Deck</div>
              </div>
            </div>
            <button class="btn btn-glass btn-icon mobile-menu-btn" style="width:30px;height:30px" onclick="window.AICrew.toggleMobileSidebar()">${ns.icon('x', 15)}</button>
          </div>

          <div class="sidebar-profile">
            <div class="flex items-center gap-3">
              <div class="avatar-circle admin">${escapeHtml(admin.name.charAt(0))}</div>
              <div style="min-width:0">
                <div class="font-bold text-sm">${escapeHtml(admin.name)}</div>
                <div class="text-xs text-muted font-mono">ID: ${escapeHtml(admin.id)} • ${admin.id === '0121' ? 'HOD CS' : 'Admin'}</div>
              </div>
            </div>
            <div class="text-xs text-sec mt-2" style="line-height:1.4">${escapeHtml(admin.qualifications)}</div>
          </div>

          <div class="nav-section-label">Administration</div>
          <nav class="nav-list">
            ${navItems
              .map(
                (n) => `
              <button class="nav-item ${tab === n.id ? 'active' : ''}" onclick="window.AICrew.setAdminTab('${n.id}')">
                ${ns.icon(n.icon, 17)}
                <span>${n.label}</span>
                ${n.badge ? `<span class="nav-badge">${n.badge}</span>` : ''}
              </button>
            `
              )
              .join('')}
          </nav>

          <div style="margin-top:auto;padding-top:16px" class="flex flex-col gap-2">
            <button class="btn btn-glass btn-sm w-full" onclick="window.AICrew.exportBackup()">${ns.icon('download', 14)} Export JSON Backup</button>
            <button class="btn btn-glass btn-sm w-full" onclick="window.AICrew.logout()">${ns.icon('logout', 14)} ${ns.t('logout')}</button>
          </div>
        </aside>

        <main class="portal-main">
          <header class="portal-header glass-card">
            <div class="flex items-center gap-3">
              <button class="btn btn-glass btn-icon mobile-menu-btn" onclick="window.AICrew.toggleMobileSidebar()">${ns.icon('menu', 18)}</button>
              <div>
                <div class="text-xs text-muted">Department of AI & Data Science • St Berchmans College</div>
                <h1 class="font-display font-bold" style="margin:0;font-size:1.35rem">${navItems.find((x) => x.id === tab)?.label || 'Admin Portal'}</h1>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="badge badge-violet">${ns.icon('shield', 12)} HOD Privileges</span>
              ${pendingCount ? `<button class="btn btn-primary btn-sm" onclick="window.AICrew.setAdminTab('approvals')">${pendingCount} Approval(s) Waiting</button>` : ''}
            </div>
          </header>

          <div class="animate-in">
            ${renderAdminBody(tab, admin)}
          </div>
        </main>
      </div>
    `;
  };

  function renderAdminBody(tab, admin) {
    switch (tab) {
      case 'approvals': return renderApprovals();
      case 'students': return renderStudentRecords();
      case 'planner': return renderMonthPlanner();
      case 'syllabus': return renderSyllabusManager();
      case 'designer': return renderAssignmentDesigner();
      case 'timetable': return renderTimetableEditor();
      default: return renderAdminOverview(admin);
    }
  }

  /* ---------- OVERVIEW ---------- */
  function renderAdminOverview(admin) {
    const avgClass = ns.state.students.length
      ? Math.round(ns.state.students.reduce((a, b) => a + b.avgScore, 0) / ns.state.students.length)
      : 0;
    const totalModules = ns.state.courses.reduce((a, c) => a + c.modules.length, 0);

    // Compute Subject Average Bar Chart
    const subjects = ['Computer Science', 'Mathematics', 'English'];
    const subjAvgs = subjects.map((sb) => {
      const vals = ns.state.students.map((s) => s.marks?.[sb]).filter((v) => v !== undefined);
      return { name: sb === 'Computer Science' ? 'CS / AI' : sb, avg: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0 };
    });

    return `
      <div class="flex flex-col gap-4">
        <!-- HOD Profile Banner -->
        <div class="glass-card glass-card-strong p-6 flex items-center justify-between flex-wrap gap-4">
          <div class="flex items-center gap-4">
            <div class="avatar-circle admin" style="width:68px;height:68px;border-radius:20px;font-size:1.7rem">${escapeHtml(admin.name.charAt(0))}</div>
            <div>
              <div class="flex items-center gap-2 flex-wrap mb-1">
                <h2 class="section-title" style="font-size:1.55rem">${escapeHtml(admin.name)}</h2>
                <span class="badge badge-violet font-mono">ID: ${escapeHtml(admin.id)}</span>
              </div>
              <div class="font-bold text-sm" style="color:var(--accent-2)">${escapeHtml(admin.job)}</div>
              <div class="text-xs text-sec mt-1">${escapeHtml(admin.qualifications)} • ${escapeHtml(admin.experience)}</div>
            </div>
          </div>
          <div class="flex gap-2 flex-wrap">
            <button class="btn btn-primary btn-sm" onclick="window.AICrew.setAdminTab('syllabus')">${ns.icon('plus', 15)} Add Syllabus</button>
            <button class="btn btn-glass btn-sm" onclick="window.AICrew.setAdminTab('designer')">${ns.icon('clipboard', 15)} Design Test</button>
          </div>
        </div>

        <!-- KPIs -->
        <div class="grid-4">
          <div class="glass-card kpi-card glass-interactive">
            <span class="kpi-label">Registered Students</span>
            <div class="kpi-value">${ns.state.students.length}</div>
            <span class="text-xs text-muted">${ns.state.pendingApprovals.length} pending approval</span>
          </div>
          <div class="glass-card kpi-card glass-interactive">
            <span class="kpi-label">Department Avg Score</span>
            <div class="kpi-value">${avgClass}%</div>
            <div class="progress-track"><div class="progress-fill" style="width:${avgClass}%"></div></div>
          </div>
          <div class="glass-card kpi-card glass-interactive">
            <span class="kpi-label">Courses / Modules Loaded</span>
            <div class="kpi-value">${ns.state.courses.length} <span class="text-sm text-muted">/ ${totalModules}m</span></div>
            <span class="text-xs text-muted">Across Semesters 1–4</span>
          </div>
          <div class="glass-card kpi-card glass-interactive">
            <span class="kpi-label">Published Assignments & Exams</span>
            <div class="kpi-value">${ns.state.teacherAssignments.length}</div>
            <span class="text-xs text-muted">${ns.state.plannerEvents.length} calendar events</span>
          </div>
        </div>

        <!-- Chart + Post Announcement -->
        <div class="grid-asymmetric">
          <div class="glass-card p-6">
            <h3 class="section-title mb-3">Subject-Wise Performance Overview</h3>
            <div class="flex flex-col gap-4 mt-3">
              ${subjAvgs
                .map(
                  (s) => `
                <div>
                  <div class="flex justify-between text-sm mb-1">
                    <span class="font-bold">${s.name}</span>
                    <span class="font-mono" style="color:var(--accent-2)">${s.avg}%</span>
                  </div>
                  <div class="progress-track" style="height:12px"><div class="progress-fill" style="width:${s.avg}%"></div></div>
                </div>
              `
                )
                .join('')}
            </div>
            <div class="divider"></div>
            <div class="text-xs text-muted">Updates automatically whenever students submit Quiz Bot tests or Teacher Assignments.</div>
          </div>

          <div class="glass-card p-6 flex flex-col gap-3">
            <h3 class="section-title">Post Department Notice</h3>
            <form class="flex flex-col gap-2" onsubmit="event.preventDefault(); window.AICrew.postAnnouncement();">
              <textarea id="annText" class="textarea" style="min-height:80px" placeholder="Write an announcement visible to all students..." required></textarea>
              <button type="submit" class="btn btn-primary btn-sm">${ns.icon('send', 14)} Broadcast to Student Portal</button>
            </form>
            <div class="divider"></div>
            <div class="flex flex-col gap-2">
              ${ns.state.announcements
                .slice(0, 3)
                .map(
                  (a) => `<div class="p-2 text-xs text-sec" style="border-radius:10px;background:var(--glass-bg-soft)"><strong>${a.date}:</strong> ${escapeHtml(a.text)}</div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- APPROVAL QUEUE ---------- */
  function renderApprovals() {
    const queue = ns.state.pendingApprovals;
    return `
      <div class="glass-card p-6">
        <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h2 class="section-title">New Student Registration Approvals</h2>
            <p class="text-sm text-sec mt-1">Approve requests with a unique User ID so students can sign in immediately.</p>
          </div>
          <span class="badge badge-amber">${queue.length} Pending</span>
        </div>

        ${
          queue.length
            ? `
          <div class="flex flex-col gap-3">
            ${queue
              .map((req, idx) => {
                const suggestedId = String(123 + ns.state.students.length + idx).padStart(4, '0');
                return `
                <div class="p-4 flex items-center justify-between flex-wrap gap-3" style="border-radius:16px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                  <div>
                    <div class="font-bold">${escapeHtml(req.name)}</div>
                    <div class="text-xs text-sec mt-1">${escapeHtml(req.year)} • ${escapeHtml(req.note || '')}</div>
                    <div class="text-xs text-muted">Requested: ${escapeHtml(req.requestedAt)}</div>
                  </div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <input id="approve-id-${req.id}" class="input font-mono" style="width:110px;padding:7px 10px" value="${suggestedId}" title="Assign User ID" />
                    <button class="btn btn-primary btn-sm" onclick="window.AICrew.approveStudent('${req.id}')">${ns.icon('check', 14)} Approve</button>
                    <button class="btn btn-danger btn-sm" onclick="window.AICrew.rejectStudent('${req.id}')">${ns.icon('x', 14)} Reject</button>
                  </div>
                </div>
              `;
              })
              .join('')}
          </div>
        `
            : `<div class="p-6 text-center text-muted" style="border-radius:16px;background:var(--glass-bg-soft)">All caught up! Zero pending registrations right now.</div>`
        }
      </div>
    `;
  }

  /* ---------- STUDENT RECORDS & HISTORY ---------- */
  function renderStudentRecords() {
    const selectedId = ns.state.ui.selectedStudentId || ns.state.students[0]?.id;
    const selected = ns.state.students.find((s) => s.id === selectedId) || ns.state.students[0];

    return `
      <div class="grid-asymmetric">
        <div class="glass-card p-6">
          <h2 class="section-title mb-3">Registered Students Directory</h2>
          <div class="table-wrap">
            <table class="glass-table">
              <thead>
                <tr><th>Name</th><th>User ID</th><th>Year / Sem</th><th>Avg Score</th><th>Att.</th><th>Action</th></tr>
              </thead>
              <tbody>
                ${ns.state.students
                  .map(
                    (s) => `
                  <tr style="${selected && selected.id === s.id ? 'background:var(--accent-soft)' : ''}">
                    <td class="font-bold">${escapeHtml(s.name)}</td>
                    <td class="font-mono">${escapeHtml(s.id)}</td>
                    <td>${escapeHtml(s.year)}<br/><span class="text-xs text-muted">Sem ${s.semester}</span></td>
                    <td><span class="badge ${s.avgScore >= 80 ? 'badge-emerald' : 'badge-amber'}">${s.avgScore}%</span></td>
                    <td>${s.attendance}%</td>
                    <td><button class="btn btn-glass btn-sm" onclick="window.AICrew.selectAdminStudent('${s.id}')">Inspect</button></td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="glass-card p-6">
          ${
            selected
              ? `
            <div class="flex items-center gap-3 mb-4">
              <div class="avatar-circle">${escapeHtml(selected.name.charAt(0).toUpperCase())}</div>
              <div>
                <h3 class="section-title">${escapeHtml(selected.name)}</h3>
                <div class="text-xs text-muted font-mono">ID: ${escapeHtml(selected.id)} • ${escapeHtml(selected.year)} • Sem ${selected.semester}</div>
              </div>
            </div>

            <div class="grid-3 gap-2 mb-4">
              ${Object.entries(selected.marks || {})
                .map(
                  ([sb, val]) => `
                <div class="p-3 text-center" style="border-radius:12px;background:var(--glass-bg-soft);border:1px solid var(--divider);min-width:0">
                  <div class="text-xs text-muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sb === 'Computer Science' ? 'CS / AI' : sb === 'Mathematics' ? 'Maths' : sb}</div>
                  <div class="font-display font-bold" style="font-size:1.3rem;color:var(--accent-2)">${val}%</div>
                </div>
              `
                )
                .join('')}
            </div>

            <h4 class="font-bold text-sm mb-2">Complete Quiz & Assignment History (${selected.history.length})</h4>
            <div class="flex flex-col gap-2" style="max-height:360px;overflow-y:auto">
              ${
                selected.history.length
                  ? selected.history
                      .map(
                        (h) => `
                    <div class="p-3 flex items-start justify-between gap-2" style="border-radius:12px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                      <div>
                        <div class="font-bold text-sm">${escapeHtml(h.title)}</div>
                        <div class="text-xs text-muted">${h.date} • ${escapeHtml(h.type)} • ${escapeHtml(h.subject)}</div>
                      </div>
                      <span class="badge ${h.percent >= 80 ? 'badge-emerald' : 'badge-amber'}">${h.score}/${h.outOf} (${h.percent}%)</span>
                    </div>
                  `
                      )
                      .join('')
                  : `<div class="text-sm text-muted">No recorded attempts yet.</div>`
              }
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;
  }

  /* ---------- MONTH PLANNER ---------- */
  function renderMonthPlanner() {
    const year = ns.state.ui.calendarYear;
    const month = ns.state.ui.calendarMonth;
    const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthName = new Date(year, month, 1).toLocaleString([], { month: 'long', year: 'numeric' });
    const todayStr = new Date().toISOString().slice(0, 10);

    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(`<div class="cal-cell empty"></div>`);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const evs = ns.state.plannerEvents.filter((e) => e.date === dateStr);
      cells.push(`
        <div class="cal-cell ${dateStr === todayStr ? 'today' : ''}" onclick="window.AICrew.openAddEventModal('${dateStr}')">
          <div class="cal-day-num">${d}</div>
          ${evs
            .slice(0, 2)
            .map((e) => {
              const bg = e.type === 'exam' ? 'rgba(255,107,107,0.28)' : e.type === 'assignment' ? 'rgba(252,196,25,0.25)' : e.type === 'holiday' ? 'rgba(177,151,252,0.28)' : 'rgba(56,217,169,0.24)';
              return `<div class="cal-event-dot" style="background:${bg}" title="${escapeHtml(e.title)}">${escapeHtml(e.title)}</div>`;
            })
            .join('')}
        </div>
      `);
    }

    const monthEvents = ns.state.plannerEvents
      .filter((e) => e.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`))
      .sort((a, b) => a.date.localeCompare(b.date));

    return `
      <div class="flex flex-col gap-4">
        <div class="glass-card p-6">
          <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div class="flex items-center gap-3">
              <h2 class="section-title">${monthName}</h2>
              <div class="flex gap-1">
                <button class="btn btn-glass btn-sm" onclick="window.AICrew.shiftMonth(-1)">←</button>
                <button class="btn btn-glass btn-sm" onclick="window.AICrew.shiftMonth(1)">→</button>
              </div>
            </div>
            <button class="btn btn-primary btn-sm" onclick="window.AICrew.openAddEventModal('${year}-${String(month + 1).padStart(2, '0')}-15')">${ns.icon('plus', 15)} Add Exam / Event</button>
          </div>

          <div class="calendar-grid">
            ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div class="cal-head">${d}</div>`).join('')}
            ${cells.join('')}
          </div>
          <p class="text-xs text-muted mt-3">Click any date cell to schedule an Exam, Assignment Deadline, Seminar, or Holiday.</p>
        </div>

        <div class="glass-card p-6">
          <h3 class="section-title mb-3">Scheduled Events in ${monthName}</h3>
          <div class="flex flex-col gap-2">
            ${
              monthEvents.length
                ? monthEvents
                    .map(
                      (ev) => `
                  <div class="p-3 flex items-center justify-between gap-2 flex-wrap" style="border-radius:12px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                    <div>
                      <div class="flex items-center gap-2"><span class="badge ${ev.type === 'exam' ? 'badge-rose' : ev.type === 'assignment' ? 'badge-amber' : 'badge-cyan'}">${ev.type}</span><span class="font-bold text-sm">${escapeHtml(ev.title)}</span></div>
                      <div class="text-xs text-sec mt-1">${ev.date} • ${escapeHtml(ev.note || '')}</div>
                    </div>
                    <button class="btn btn-danger btn-icon" style="width:30px;height:30px" onclick="window.AICrew.deleteEvent('${ev.id}')">${ns.icon('trash', 14)}</button>
                  </div>
                `
                    )
                    .join('')
                : `<div class="text-sm text-muted">No events scheduled for this month yet.</div>`
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- SYLLABUS MANAGER (Admin Only) ---------- */
  function renderSyllabusManager() {
    return `
      <div class="grid-asymmetric">
        <div class="glass-card p-6">
          <h2 class="section-title mb-1">Feed New Syllabus (Semester & Subject-Wise)</h2>
          <p class="text-sm text-sec mb-4">Any course or module you add instantly generates AI Notes (4 formats), Mind Maps, 10 Quiz Sets & 50 Assignments for students!</p>

          <form class="flex flex-col gap-3" onsubmit="event.preventDefault(); window.AICrew.addSyllabusCourse();">
            <div class="grid-3 gap-3">
              <div class="field">
                <label>Semester</label>
                <select id="sylSem" class="select">
                  <option value="1">Semester 1</option><option value="2">Semester 2</option>
                  <option value="3">Semester 3</option><option value="4">Semester 4</option>
                </select>
              </div>
              <div class="field">
                <label>Subject</label>
                <select id="sylSubj" class="select">
                  <option>Computer Science</option><option>Mathematics</option><option>English</option>
                </select>
              </div>
              <div class="field"><label>Course Code</label><input id="sylCode" class="input font-mono" placeholder="e.g., AI1DSE110" required /></div>
            </div>
            <div class="field"><label>Course Title</label><input id="sylTitle" class="input" placeholder="e.g., Generative AI & Prompt Engineering" required /></div>
            <div class="field"><label>Module Title</label><input id="sylModTitle" class="input" placeholder="e.g., Transformers & Attention Mechanisms" required /></div>
            <div class="field">
              <label>Module Topics (one per line)</label>
              <textarea id="sylTopics" class="textarea" placeholder="Tokenization and Embeddings&#10;Self-Attention and Multi-Head Attention&#10;Prompt Patterns and RAG Workflows" required></textarea>
            </div>
            <button type="submit" class="btn btn-primary">${ns.icon('sparkles', 16)} Publish Syllabus & Auto-Build AI Study Pack</button>
          </form>
        </div>

        <div class="glass-card p-6">
          <h3 class="section-title mb-3">Active SBC Curriculum (${ns.state.courses.length})</h3>
          <div class="flex flex-col gap-2" style="max-height:520px;overflow-y:auto">
            ${ns.state.courses
              .map(
                (c) => `
              <div class="p-3" style="border-radius:12px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-sm">${escapeHtml(c.title)}</span>
                  <span class="badge badge-cyan">Sem ${c.semester}</span>
                </div>
                <div class="text-xs text-muted mt-1">${c.code} • ${c.subject} • ${c.modules.length} module(s)</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- TEST & ASSIGNMENT DESIGNER ---------- */
  function renderAssignmentDesigner() {
    return `
      <div class="grid-asymmetric">
        <div class="glass-card p-6">
          <h2 class="section-title mb-1">Design New Assignment, Quiz or Test</h2>
          <p class="text-sm text-sec mb-4">Publish custom tasks (MCQ, 2M, 5M, 10M) directly into students’ Assignments Hub.</p>

          <form class="flex flex-col gap-3" onsubmit="event.preventDefault(); window.AICrew.createTeacherAssignment();">
            <div class="grid-3 gap-3">
              <div class="field"><label>Semester</label><select id="taSem" class="select"><option value="1">Sem 1</option><option value="2">Sem 2</option><option value="3">Sem 3</option><option value="4">Sem 4</option></select></div>
              <div class="field"><label>Subject</label><select id="taSubj" class="select"><option>Computer Science</option><option>Mathematics</option><option>English</option></select></div>
              <div class="field"><label>Type</label><select id="taType" class="select"><option>Assignment</option><option>Quiz (MCQ)</option><option>2-Mark & 5-Mark Test</option><option>10-Mark Essay Test</option></select></div>
            </div>
            <div class="field"><label>Title</label><input id="taTitle" class="input" placeholder="e.g., Unit 2 Quiz — Loops & Recursion" required /></div>
            <div class="grid-3 gap-3">
              <div class="field"><label>Difficulty</label><select id="taDiff" class="select"><option>Easy</option><option>Hard</option><option>Difficult</option></select></div>
              <div class="field"><label>Total Marks</label><input id="taMarks" type="number" class="input" value="10" min="1" max="100" required /></div>
              <div class="field"><label>Due Date</label><input id="taDue" type="date" class="input" value="2027-01-15" required /></div>
            </div>
            <div class="field"><label>Questions / Instructions</label><textarea id="taDesc" class="textarea" placeholder="Write the assignment prompt or test questions here..." required></textarea></div>
            <button type="submit" class="btn btn-primary">${ns.icon('plus', 16)} Publish to Student Portal</button>
          </form>
        </div>

        <div class="glass-card p-6">
          <h3 class="section-title mb-3">Published Tasks & Submissions</h3>
          <div class="flex flex-col gap-3" style="max-height:520px;overflow-y:auto">
            ${ns.state.teacherAssignments
              .map(
                (ta) => `
              <div class="p-3" style="border-radius:12px;background:var(--glass-bg-soft);border:1px solid var(--divider)">
                <div class="flex items-center justify-between gap-2 mb-1">
                  <span class="badge badge-cyan">${escapeHtml(ta.type)}</span>
                  <span class="badge badge-emerald">${ta.submissions.length} Submission(s)</span>
                </div>
                <div class="font-bold text-sm">${escapeHtml(ta.title)}</div>
                <div class="text-xs text-muted mt-1">Sem ${ta.semester} • ${ta.subject} • ${ta.difficulty} • Due ${ta.dueDate}</div>
                ${ta.submissions
                  .map(
                    (sub) =>
                      `<div class="mt-2 p-2 text-xs" style="border-radius:8px;background:var(--code-bg)"><strong>${escapeHtml(sub.studentName)}:</strong> ${escapeHtml(sub.text)}</div>`
                  )
                  .join('')}
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- TIMETABLE EDITOR ---------- */
  function renderTimetableEditor() {
    return `
      <div class="glass-card p-6">
        <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h2 class="section-title">Edit Day 1 – Day 5 Class Timetable</h2>
            <p class="text-sm text-sec mt-1">Changes sync live to every student’s Timetable Portal.</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="window.AICrew.saveTimetableEdits()">${ns.icon('check', 15)} Save Timetable</button>
        </div>

        <div class="table-wrap">
          <table class="glass-table">
            <thead>
              <tr><th>Day</th>${ns.PERIOD_TIMES.map((t, i) => `<th>P${i + 1} (${t})</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${ns.state.timetable
                .map(
                  (row, rIdx) => `
                <tr>
                  <td class="font-bold" style="white-space:nowrap">${escapeHtml(row.day)}</td>
                  ${row.slots
                    .map(
                      (sl, cIdx) =>
                        `<td><input class="input" style="min-width:110px;padding:6px 8px;font-size:0.75rem" id="tt-${rIdx}-${cIdx}" value="${escapeHtml(sl)}" /></td>`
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

  /* ---------- ADMIN ACTIONS ---------- */
  ns.setAdminTab = function (tab) {
    ns.state.ui.adminTab = tab;
    ns.state.ui.mobileSidebarOpen = false;
    ns.render();
  };

  ns.selectAdminStudent = function (id) {
    ns.state.ui.selectedStudentId = id;
    ns.render();
  };

  ns.approveStudent = function (reqId) {
    const req = ns.state.pendingApprovals.find((r) => r.id === reqId);
    if (!req) return;
    const assignedId = (document.getElementById('approve-id-' + reqId)?.value || '').trim() || String(Date.now()).slice(-4);
    ns.state.students.push({
      id: assignedId,
      name: req.name,
      password: req.password || 'SBCStudent@1',
      year: req.year,
      semester: 1,
      department: 'AI & Data Science (Honours)',
      status: 'approved',
      attendance: 100,
      streakDays: 1,
      avgScore: 0,
      completedModules: [],
      marks: { 'Computer Science': 0, Mathematics: 0, English: 0 },
      history: [],
    });
    ns.state.pendingApprovals = ns.state.pendingApprovals.filter((r) => r.id !== reqId);
    ns.saveState();
    ns.render();
    ns.toast(`Approved ${req.name} with User ID ${assignedId}!`, 'check');
  };

  ns.rejectStudent = function (reqId) {
    ns.state.pendingApprovals = ns.state.pendingApprovals.filter((r) => r.id !== reqId);
    ns.saveState();
    ns.render();
    ns.toast('Registration request removed.', 'info');
  };

  ns.postAnnouncement = function () {
    const txt = (document.getElementById('annText')?.value || '').trim();
    if (!txt) return;
    ns.state.announcements.unshift({
      id: 'an-' + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      author: `${ns.state.adminProfile.name} (HOD)`,
      text: txt,
    });
    ns.saveState();
    ns.render();
    ns.toast('Announcement broadcasted to students!', 'sparkles');
  };

  ns.shiftMonth = function (delta) {
    let m = ns.state.ui.calendarMonth + delta;
    let y = ns.state.ui.calendarYear;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    ns.state.ui.calendarMonth = m;
    ns.state.ui.calendarYear = y;
    ns.render();
  };

  ns.openAddEventModal = function (dateStr) {
    ns.openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="section-title">Schedule Exam / Academic Event</h2>
        <button class="btn btn-glass btn-icon" onclick="window.AICrew.closeModal()">${ns.icon('x', 16)}</button>
      </div>
      <form class="flex flex-col gap-3" onsubmit="event.preventDefault(); window.AICrew.savePlannerEvent();">
        <div class="grid-2 gap-3">
          <div class="field"><label>Date</label><input id="evDate" type="date" class="input" value="${dateStr}" required /></div>
          <div class="field"><label>Type</label><select id="evType" class="select"><option value="exam">Exam Date</option><option value="assignment">Assignment Deadline</option><option value="seminar">Seminar / Lecture</option><option value="holiday">Holiday</option></select></div>
        </div>
        <div class="field"><label>Title</label><input id="evTitle" class="input" placeholder="e.g., Internal Exam II — DSA" required /></div>
        <div class="field"><label>Notes / Instructions</label><input id="evNote" class="input" placeholder="Optional syllabus or room info" /></div>
        <button type="submit" class="btn btn-primary mt-2">${ns.icon('check', 16)} Save to Month Planner</button>
      </form>
    `);
  };

  ns.savePlannerEvent = function () {
    const date = document.getElementById('evDate')?.value;
    const type = document.getElementById('evType')?.value || 'exam';
    const title = (document.getElementById('evTitle')?.value || '').trim();
    const note = (document.getElementById('evNote')?.value || '').trim();
    if (!date || !title) return;
    ns.state.plannerEvents.push({ id: 'ev-' + Date.now(), date, type, title, note });
    ns.saveState();
    ns.closeModal();
    ns.render();
    ns.toast('Event added to Month Planner!', 'calendar');
  };

  ns.deleteEvent = function (id) {
    ns.state.plannerEvents = ns.state.plannerEvents.filter((e) => e.id !== id);
    ns.saveState();
    ns.render();
    ns.toast('Event deleted.', 'trash');
  };

  ns.addSyllabusCourse = function () {
    const semester = Number(document.getElementById('sylSem')?.value || 1);
    const subject = document.getElementById('sylSubj')?.value || 'Computer Science';
    const code = (document.getElementById('sylCode')?.value || '').trim().toUpperCase();
    const title = (document.getElementById('sylTitle')?.value || '').trim();
    const modTitle = (document.getElementById('sylModTitle')?.value || '').trim();
    const topics = (document.getElementById('sylTopics')?.value || '')
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    if (!code || !title || !topics.length) return;
    const cid = 'custom-' + Date.now();
    ns.state.courses.unshift({
      id: cid,
      semester,
      subject,
      code,
      type: 'DSC / Added',
      title,
      credits: 4,
      hours: { theory: 45, practical: 15, total: 60 },
      designedBy: `${ns.state.adminProfile.name} (HOD)`,
      textbooks: ['Added via AI’s Crew HOD Syllabus Manager'],
      modules: [{ id: cid + '-m1', num: 1, title: modTitle || title, hours: 15, topics }],
    });
    ns.saveState();
    ns.render();
    ns.toast(`Published ${code}: AI notes, 10 quiz sets & 50 assignments ready!`, 'sparkles');
  };

  ns.createTeacherAssignment = function () {
    const semester = Number(document.getElementById('taSem')?.value || 1);
    const subject = document.getElementById('taSubj')?.value || 'Computer Science';
    const type = document.getElementById('taType')?.value || 'Assignment';
    const title = (document.getElementById('taTitle')?.value || '').trim();
    const difficulty = document.getElementById('taDiff')?.value || 'Easy';
    const marks = Number(document.getElementById('taMarks')?.value || 10);
    const dueDate = document.getElementById('taDue')?.value || '2027-01-15';
    const description = (document.getElementById('taDesc')?.value || '').trim();
    if (!title || !description) return;

    ns.state.teacherAssignments.unshift({
      id: 'ta-' + Date.now(),
      semester,
      subject,
      title,
      type,
      difficulty,
      marks,
      dueDate,
      description,
      submissions: [],
    });
    ns.saveState();
    ns.render();
    ns.toast(`Published "${title}" to Semester ${semester} students!`, 'check');
  };

  ns.saveTimetableEdits = function () {
    ns.state.timetable.forEach((row, rIdx) => {
      row.slots = row.slots.map((old, cIdx) => {
        const el = document.getElementById(`tt-${rIdx}-${cIdx}`);
        return el ? el.value.trim() || old : old;
      });
    });
    ns.saveState();
    ns.toast('Day 1–5 Timetable saved & synced to students!', 'check');
  };

  ns.exportBackup = function () {
    const blob = new Blob([JSON.stringify(ns.state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ais-crew-sbc-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    ns.toast('Exported department backup JSON!', 'download');
  };

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
})(window.AICrew);
