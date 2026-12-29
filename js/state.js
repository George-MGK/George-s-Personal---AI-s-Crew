/* Persistent Reactive LocalStorage State Store */
window.AICrew = window.AICrew || {};

(function (ns) {
  const STORAGE_KEY = 'ais_crew_sbc_v1_state';

  const defaultState = {
    view: 'home', // 'home' | 'student' | 'admin'
    activeUser: null, // { role: 'student'|'admin', name, id, ... }
    settings: {
      theme: 'dark', // 'dark' | 'light'
      language: 'en', // 'en' | 'ml' | 'hi'
      settingsOpen: false,
      walterOpen: false,
    },
    admins: [
      {
        name: 'Georgy',
        id: '0121',
        password: 'Data SciencE',
        job: 'Head of Department (HOD), Computer Science & AI',
        department: 'Department of AI & Data Science, St Berchmans College',
        qualifications: 'Ph.D. in Computer Science, M.Tech (AI & Data Science), UGC NET-JRF',
        experience: '14+ Years Teaching & Academic Research',
        email: 'georgy.hod@sbc.ac.in',
      },
      {
        name: 'Binoj',
        id: '01211',
        password: 'Machine LearninG',
        job: 'Faculty & Admin, Department of Computer Science & AI',
        department: 'Department of AI & Data Science, St Berchmans College',
        qualifications: 'M.Tech / Ph.D. Scholar (Machine Learning & AI Systems)',
        experience: 'Senior Faculty & Academic Coordinator',
        email: 'binoj.admin@sbc.ac.in',
      },
    ],
    adminProfile: {
      name: 'Georgy',
      id: '0121',
      job: 'Head of Department (HOD), Computer Science & AI',
      department: 'Department of AI & Data Science, St Berchmans College',
      qualifications: 'Ph.D. in Computer Science, M.Tech (AI & Data Science), UGC NET-JRF',
      experience: '14+ Years Teaching & Academic Research',
      email: 'georgy.hod@sbc.ac.in',
    },
    students: [
      {
        id: '0122',
        name: 'George',
        password: 'Computer VisioN',
        year: '1st Year (2024 Adm.)',
        semester: 1,
        department: 'AI & Data Science (Honours)',
        status: 'approved',
        attendance: 92,
        streakDays: 9,
        avgScore: 86,
        completedModules: ['s1-ai-m1', 's1-py-m1', 's1-stat-m1'],
        marks: {
          'Computer Science': 89,
          Mathematics: 84,
          English: 86,
        },
        history: [
          {
            id: 'h1',
            date: '2026-12-26',
            type: 'Quiz Bot',
            subject: 'Computer Science',
            title: 'Intro to AI & DS — Module 1 (Set 2)',
            score: 5,
            outOf: 5,
            percent: 100,
          },
          {
            id: 'h2',
            date: '2026-12-22',
            type: 'Quiz Bot',
            subject: 'Computer Science',
            title: 'Python Programming — Module 1 (Set 4)',
            score: 4,
            outOf: 5,
            percent: 80,
          },
          {
            id: 'h3',
            date: '2026-12-18',
            type: 'Assignment',
            subject: 'Mathematics',
            title: 'Descriptive Stats — Frequency Table Exercise',
            score: 9,
            outOf: 10,
            percent: 90,
          },
          {
            id: 'h4',
            date: '2026-12-14',
            type: 'Internal Test',
            subject: 'English',
            title: 'English for Science I — Summary Writing',
            score: 8,
            outOf: 10,
            percent: 80,
          },
        ],
      },
    ],
    pendingApprovals: [
      {
        id: 'req-101',
        name: 'Ananya Nair',
        year: '1st Year (2024 Adm.)',
        requestedAt: '2026-12-28 10:15 AM',
        note: 'B.Sc AI & DS Honours batch A',
      },
    ],
    courses: JSON.parse(JSON.stringify(ns.INITIAL_COURSES)),
    plannerEvents: JSON.parse(JSON.stringify(ns.INITIAL_PLANNER_EVENTS)),
    timetable: JSON.parse(JSON.stringify(ns.SAMPLE_TIMETABLE)),
    teacherAssignments: [
      {
        id: 'ta-1',
        semester: 1,
        subject: 'Computer Science',
        title: 'Build a Python Menu-Driven Calculator & Grade Reporter',
        type: 'Assignment',
        difficulty: 'Easy',
        marks: 10,
        dueDate: '2027-01-05',
        description: 'Use functions, if-elif-else, try-except validation, and f-string formatting. Include screenshots or code snippet below.',
        submissions: [
          { studentId: '0122', studentName: 'George', submittedAt: '2026-12-27', text: 'Completed with try-except ZeroDivision handling and weighted GPA report.', grade: '9/10' },
        ],
      },
      {
        id: 'ta-2',
        semester: 1,
        subject: 'Computer Science',
        title: '5-Mark & 10-Mark Mock Test: Turing Test, Narrow vs General AI & Ethics',
        type: 'Descriptive Test',
        difficulty: 'Hard',
        marks: 15,
        dueDate: '2027-01-09',
        description: 'Attempt both questions clearly with diagrams, structured headings, and SBC campus examples.',
        submissions: [],
      },
      {
        id: 'ta-3',
        semester: 1,
        subject: 'Mathematics',
        title: 'Descriptive Statistics Worksheet: Mean, Median, SD & CV',
        type: 'Quiz / Worksheet',
        difficulty: 'Difficult',
        marks: 10,
        dueDate: '2027-01-12',
        description: 'Calculate central tendency and dispersion for the given grouped dataset and interpret consistency.',
        submissions: [],
      },
    ],
    announcements: [
      { id: 'an1', date: '2026-12-29', author: 'Georgy (HOD)', text: 'Welcome to AI’s Crew (For SBC’s) v01! Complete Module 1 & 2 Quiz Bot sets before Semester Model Exams.' },
      { id: 'an2', date: '2026-12-27', author: 'Georgy (HOD)', text: 'Python Practical Lab records (Exercises 1–43) verification begins next week in Lab 1.' },
    ],
    // UI session state (persists nicely across re-renders)
    ui: {
      homeMode: 'signin', // 'signin' | 'register' | 'admin'
      studentTab: 'dashboard',
      adminTab: 'overview',
      selectedSem: 1,
      selectedSubject: 'All',
      selectedCourseId: 's1-ai',
      selectedModuleId: 's1-ai-m1',
      notesTab: 'detailed', // 'detailed' | 'quick' | 'mindmap' | 'bullets' | 'custom'
      qFilterDiff: 'All',
      qFilterType: 'All',
      qFilterSource: 'All',
      quizSetNum: 1,
      quizNonce: 1,
      activeAssignmentIndex: 0, // 0..49
      calendarYear: 2026,
      calendarMonth: 11, // 0-indexed (11 = December)
      selectedStudentId: '0122',
      studyPlan: null,
      customNotesResult: null,
      walterMessages: [],
      mobileSidebarOpen: false,
    },
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      const parsed = JSON.parse(raw);
      const merged = {
        ...JSON.parse(JSON.stringify(defaultState)),
        ...parsed,
        settings: { ...defaultState.settings, ...(parsed.settings || {}), settingsOpen: false },
        ui: { ...defaultState.ui, ...(parsed.ui || {}), walterMessages: [], mobileSidebarOpen: false },
      };
      // Ensure required password-protected accounts always exist when migrating saved state
      merged.admins = JSON.parse(JSON.stringify(defaultState.admins));
      merged.students = (merged.students || []).map((s) =>
        s.id === '0122' && s.name.toLowerCase() === 'george'
          ? { ...s, password: 'Computer VisioN' }
          : { ...s, password: s.password || 'SBCStudent@1' }
      );
      if (merged.activeUser && merged.activeUser.role === 'admin') {
        const matchedAdmin = merged.admins.find((a) => a.id === merged.activeUser.id);
        if (matchedAdmin) merged.adminProfile = matchedAdmin;
      }
      return merged;
    } catch (e) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  ns.state = loadState();

  ns.getCurrentAdmin = function () {
    if (ns.state.activeUser && ns.state.activeUser.role === 'admin') {
      return ns.state.admins.find((a) => a.id === ns.state.activeUser.id) || ns.state.admins[0];
    }
    return ns.state.adminProfile || ns.state.admins[0];
  };

  ns.saveState = function () {
    try {
      const toPersist = { ...ns.state, ui: { ...ns.state.ui, walterMessages: [], mobileSidebarOpen: false } };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    } catch (e) {
      // Ignore quota issues gracefully
    }
  };

  ns.getCurrentStudent = function () {
    if (ns.state.activeUser && ns.state.activeUser.role === 'student') {
      return ns.state.students.find((s) => s.id === ns.state.activeUser.id) || ns.state.students[0];
    }
    return ns.state.students[0];
  };

  ns.toast = function (msg, iconName = 'check') {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `${ns.icon(iconName, 16)} <span>${msg}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 240ms ease';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  };
})(window.AICrew);
