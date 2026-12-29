/* AI Content Engine: Multi-Format Notes, Mind Maps, PYQ + 3-Difficulty Questions (MCQ, 2M, 5M, 10M),
   10 Shuffled Test Sets per Module, 50 Rotating Assignments per Chapter, AI Study Timetable Generator */
window.AICrew = window.AICrew || {};

(function (ns) {
  // Deterministic hash helper so sets remain structured yet varied
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function seededRandom(seed) {
    let x = seed % 2147483647;
    if (x <= 0) x += 2147483646;
    return () => {
      x = (x * 16807) % 2147483647;
      return (x - 1) / 2147483646;
    };
  }

  function shuffle(arr, rand) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function splitTopic(topic) {
    return topic
      .split(/[,;:]/)
      .map((t) => t.trim())
      .filter((t) => t.length > 2);
  }

  /* ---------- 1. MULTI-FORMAT AI NOTES GENERATOR ---------- */
  ns.generateNotes = function (course, mod) {
    const keyPoints = mod.topics.flatMap(splitTopic);
    const primary = mod.topics[0] || mod.title;

    const detailedSections = mod.topics.map((topic, idx) => {
      const sub = splitTopic(topic);
      return {
        heading: `${mod.num}.${idx + 1} ${topic}`,
        paragraphs: [
          `${topic} forms a core conceptual pillar of **${course.title}** (${course.code}) under St Berchmans College’s Outcome Based Education framework. In academic and real-world ${course.subject} workflows, understanding both the theoretical foundation and practical trade-offs of ${sub[0] || topic} allows students to solve structured analytical problems accurately.`,
          `At the undergraduate Honours level, examiners frequently connect ${sub[0] || topic} to applied case studies such as intelligent automation, predictive analytics, statistical rigor, and scalable system design. When writing 5-mark or 10-mark answers, define the core principle first, highlight its operational steps or properties, and close with a concrete domain illustration.`,
        ],
        keyTakeaways: sub.map(
          (item) => `**${item}** — core concept expected in both conceptual recall (2M) and applied synthesis (5M/10M).`
        ),
      };
    });

    const quickNotes = {
      elevator: `${mod.title} (${mod.hours} hrs) equips you with essential mastery of ${mod.topics.length} syllabus units in ${course.title}, focusing on ${keyPoints.slice(0, 4).join(', ')}.`,
      flashFacts: keyPoints.slice(0, 8).map((kp, i) => ({
        term: kp,
        clue: `High-yield concept #${i + 1}: connect definition → property → SBC lab/exam example.`,
      })),
      formulaTip:
        course.subject === 'Mathematics'
          ? 'Verify dimensions, boundary limits, and assumptions before substituting values. Box your final answer.'
          : course.subject === 'English'
          ? 'Lead every paragraph with a topic sentence, use precise academic verbs, and keep tone formal.'
          : 'Trace input → processing → output cleanly. Annotate time/space trade-offs or data-type rules.',
    };

    const bulletNotes = [
      `Module Overview: ${mod.title} — ${course.credits} Credits course (${course.code})`,
      ...mod.topics.map((t, i) => `Unit ${mod.num}.${i + 1}: ${t}`),
      `High-Priority Exam Pattern: 1×MCQ, 2×2-Mark definitions, 1×5-Mark comparison/diagram, 1×10-Mark synthesis.`,
      `Faculty Designer: ${course.designedBy}`,
      `Recommended Study Rhythm: Read Detailed Notes → condense with Quick Notes → sketch Mind Map → run 2 Quiz Bot sets.`,
    ];

    // Mind map structured around central node + branches
    const mindMap = {
      center: mod.title,
      branches: mod.topics.map((t, i) => ({
        label: `${mod.num}.${i + 1} ${t.length > 34 ? t.slice(0, 32) + '…' : t}`,
        full: t,
        leaves: splitTopic(t).slice(0, 3).map((l) => (l.length > 26 ? l.slice(0, 24) + '…' : l)),
      })),
    };

    return {
      title: `Module ${mod.num}: ${mod.title}`,
      courseCode: course.code,
      courseTitle: course.title,
      hours: mod.hours,
      sampleCode: mod.sampleCode || null,
      detailedSections,
      quickNotes,
      bulletNotes,
      mindMap,
      primary,
    };
  };

  /* Render clean zero-overlap horizontal balanced SVG Mind Map */
  ns.renderMindMapSVG = function (mindMap) {
    const branches = mindMap.branches.slice(0, 6);
    const leftBranches = [];
    const rightBranches = [];
    branches.forEach((b, i) => (i % 2 === 0 ? rightBranches.push(b) : leftBranches.push(b)));

    const maxSide = Math.max(leftBranches.length, rightBranches.length, 1);
    const W = 980;
    const rowH = 148;
    const H = Math.max(380, maxSide * rowH + 64);
    const cx = W / 2;
    const cy = H / 2;
    const colors = ['#38d9a9', '#4dabf7', '#ffd43b', '#b197fc', '#ff8787', '#63e6be'];

    let lines = '';
    let nodes = '';

    function drawSide(list, side) {
      const dir = side === 'right' ? 1 : -1;
      const bx = cx + dir * 215;
      const lx = cx + dir * 395;
      const step = (H - 80) / list.length;

      list.forEach((b, idx) => {
        const col = colors[(idx * 2 + (side === 'left' ? 1 : 0)) % colors.length];
        const by = 40 + step * idx + step / 2;

        // Smooth bezier from center core to branch card
        lines += `<path d="M ${cx + dir * 92} ${cy} C ${cx + dir * 140} ${cy}, ${bx - dir * 105} ${by}, ${bx - dir * 82} ${by}" stroke="${col}" stroke-width="2.4" fill="none" opacity="0.78"/>`;

        // Branch card
        const labelShort = b.label.length > 22 ? b.label.slice(0, 20) + '…' : b.label;
        nodes += `
          <g>
            <rect x="${bx - 82}" y="${by - 20}" width="164" height="40" rx="13" fill="rgba(8,28,22,0.95)" stroke="${col}" stroke-width="1.8" />
            <text x="${bx}" y="${by + 4}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">${escapeXml(labelShort)}</text>
          </g>`;

        // Stacked leaf pills with guaranteed spacing
        const leaves = b.leaves.slice(0, 3);
        const leafGap = 32;
        const startY = by - ((leaves.length - 1) * leafGap) / 2;
        leaves.forEach((leaf, li) => {
          const ly = startY + li * leafGap;
          const shortLeaf = leaf.length > 20 ? leaf.slice(0, 18) + '…' : leaf;
          lines += `<path d="M ${bx + dir * 82} ${by} C ${bx + dir * 106} ${by}, ${lx - dir * 90} ${ly}, ${lx - dir * 74} ${ly}" stroke="${col}" stroke-width="1.35" stroke-dasharray="4 3" fill="none" opacity="0.62"/>`;
          nodes += `
            <g>
              <rect x="${lx - 74}" y="${ly - 12}" width="148" height="24" rx="12" fill="rgba(12,32,26,0.92)" stroke="${col}" stroke-opacity="0.55" />
              <text x="${lx}" y="${ly + 3.5}" text-anchor="middle" fill="#e6f7f1" font-size="9.6" font-weight="600">${escapeXml(shortLeaf)}</text>
            </g>`;
        });
      });
    }

    drawSide(rightBranches, 'right');
    drawSide(leftBranches, 'left');

    const centerShort = mindMap.center.length > 22 ? mindMap.center.slice(0, 20) + '…' : mindMap.center;
    nodes += `
      <g>
        <rect x="${cx - 94}" y="${cy - 32}" width="188" height="64" rx="22" fill="url(#mmGrad)" stroke="rgba(255,255,255,0.65)" stroke-width="2" />
        <text x="${cx}" y="${cy - 6}" text-anchor="middle" fill="#032118" font-size="10" font-weight="800" letter-spacing="0.08em">MODULE CORE</text>
        <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="#032118" font-size="11.8" font-weight="700">${escapeXml(centerShort)}</text>
      </g>`;

    return `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="min-width:760px;height:auto;display:block">
        <defs>
          <linearGradient id="mmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#96f2d7"/>
            <stop offset="100%" stop-color="#38d9a9"/>
          </linearGradient>
        </defs>
        ${lines}
        ${nodes}
      </svg>`;
  };

  function escapeXml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Custom Syllabus Text → Instant AI Notes */
  ns.parseCustomSyllabus = function (title, rawText, subject) {
    const lines = rawText
      .split(/\n|;/)
      .map((l) => l.replace(/^[-*•\d.)]+\s*/, '').trim())
      .filter((l) => l.length > 3);
    const topics = lines.length ? lines.slice(0, 8) : ['Core Concepts & Definitions', 'Applied Techniques', 'Evaluation & Case Studies'];
    const pseudoCourse = {
      code: 'CUSTOM',
      title: title || 'Custom Syllabus Chapter',
      subject: subject || 'Computer Science',
      credits: 4,
      designedBy: 'Walter AI Instant Parser',
    };
    const pseudoMod = { id: 'custom-' + Date.now(), num: 1, title: title || 'Custom Module', hours: Math.max(6, topics.length * 3), topics };
    return ns.generateNotes(pseudoCourse, pseudoMod);
  };

  /* ---------- 2. PYQ + AI-BUILT QUESTION BANK (Easy, Hard, Difficult × MCQ, 2M, 5M, 10M) ---------- */
  ns.generateQuestionBank = function (course, mod) {
    const terms = mod.topics.flatMap(splitTopic);
    const t0 = terms[0] || mod.title;
    const t1 = terms[1] || mod.topics[0] || mod.title;
    const t2 = terms[2] || course.title;
    const t3 = terms[3] || t0;

    const pyqYears = ['2024 SBC ESE', '2023 SBC Model', '2025 Internal', '2024 Supplementary', '2025 Model Paper'];
    const rand = seededRandom(hashStr(mod.id));

    const questions = [
      // MCQs
      {
        id: `${mod.id}-q-mcq-1`,
        difficulty: 'Easy',
        type: 'MCQ',
        marks: 1,
        source: 'PYQ',
        year: pyqYears[0],
        question: `Which core topic directly belongs to Module ${mod.num} (${mod.title}) of ${course.title}?`,
        options: [t0, 'Medieval European Cartography', 'Thermodynamic Carnot Cycles', 'Botanical Photosynthesis'],
        answerIndex: 0,
        explanation: `${t0} is explicitly outlined inside Module ${mod.num}: ${mod.title} of the SBC 2024 syllabus.`,
      },
      {
        id: `${mod.id}-q-mcq-2`,
        difficulty: 'Easy',
        type: 'MCQ',
        marks: 1,
        source: 'AI-Built',
        year: 'Walter AI Gen',
        question: `Approximately how many instructional hours are allocated to Module ${mod.num}: ${mod.title}?`,
        options: [`${mod.hours} Hours`, `${mod.hours + 25} Hours`, `${Math.max(2, mod.hours - 8)} Hours`, '120 Hours'],
        answerIndex: 0,
        explanation: `Per the St Berchmans College scheme, Module ${mod.num} carries ${mod.hours} instructional hours.`,
      },
      {
        id: `${mod.id}-q-mcq-3`,
        difficulty: 'Hard',
        type: 'MCQ',
        marks: 1,
        source: 'PYQ',
        year: pyqYears[1],
        question: `When synthesizing ${t0} alongside ${t1}, what is the MOST recommended academic practice?`,
        options: [
          'Connect formal definitions with structured examples and measurable evaluation',
          'Ignore boundary conditions and assumptions completely',
          'Memorize only headings without conceptual linkage',
          'Skip validation or test verification steps',
        ],
        answerIndex: 0,
        explanation: `High-scoring Honours answers pair formal definitions of ${t0} with analytical examples and verification.`,
      },
      {
        id: `${mod.id}-q-mcq-4`,
        difficulty: 'Hard',
        type: 'MCQ',
        marks: 1,
        source: 'AI-Built',
        year: 'Walter AI Gen',
        question: `Which course code corresponds to ${course.title} (${course.type})?`,
        options: [course.code, 'PHY9XYZ999', 'HIS100ABC', 'CHM404ERR'],
        answerIndex: 0,
        explanation: `${course.title} is registered under code ${course.code} (${course.credits} credits).`,
      },
      {
        id: `${mod.id}-q-mcq-5`,
        difficulty: 'Difficult',
        type: 'MCQ',
        marks: 1,
        source: 'AI-Built',
        year: 'Walter AI HOTS',
        question: `In a high-order exam scenario evaluating ${t2}, why might a naive application of ${t0} fail?`,
        options: [
          'Edge cases, poor data/input quality, or unvalidated assumptions can degrade accuracy',
          'Because textbooks discourage any analytical thinking',
          `Because ${course.subject} never involves trade-offs`,
          'Because diagrams cannot represent multi-step concepts',
        ],
        answerIndex: 0,
        explanation: `Under Difficult/HOTS evaluation, always account for edge cases, input quality, constraints, and real-world trade-offs.`,
      },

      // 2 Marks
      {
        id: `${mod.id}-q-2m-1`,
        difficulty: 'Easy',
        type: '2 Marks',
        marks: 2,
        source: 'PYQ',
        year: pyqYears[0],
        question: `Define ${t0} with one concise example.`,
        answer: `**Model Answer (2 Marks):**\n1. *Definition (1M):* ${t0} is a fundamental concept in ${mod.title} used to organize, analyze, or execute tasks within ${course.title}.\n2. *Example (1M):* In practical coursework, applying ${t0} helps solve structured problems cleanly (e.g., demonstrating its behavior in a small lab or analytical scenario).`,
      },
      {
        id: `${mod.id}-q-2m-2`,
        difficulty: 'Hard',
        type: '2 Marks',
        marks: 2,
        source: 'AI-Built',
        year: 'Walter AI Gen',
        question: `State two key differences or roles distinguishing ${t0} from ${t1}.`,
        answer: `**Model Answer (2 Marks):**\n• **${t0}:** Establishes the core baseline rule/representation in Unit ${mod.num}.\n• **${t1}:** Extends or applies that principle to achieve structured, real-world outcomes in ${course.title}.`,
      },
      {
        id: `${mod.id}-q-2m-3`,
        difficulty: 'Difficult',
        type: '2 Marks',
        marks: 2,
        source: 'PYQ',
        year: pyqYears[2],
        question: `Identify one critical limitation or pitfall when working with ${t2} and suggest how to mitigate it.`,
        answer: `**Model Answer (2 Marks):**\n• *Limitation (1M):* Misapplying ${t2} without checking assumptions or edge cases leads to inaccurate or inefficient results.\n• *Mitigation (1M):* Validate inputs early, compare alternative approaches, and document intermediate steps.`,
      },

      // 5 Marks
      {
        id: `${mod.id}-q-5m-1`,
        difficulty: 'Easy',
        type: '5 Marks',
        marks: 5,
        source: 'PYQ',
        year: pyqYears[1],
        question: `Explain the fundamental concepts of ${mod.topics[0] || mod.title} with suitable illustrations.`,
        answer: `**Marking Rubric (5 Marks):**\n• **Introduction & Definition (1M):** Introduce ${mod.topics[0] || mod.title} in the context of ${course.title}.\n• **Core Properties / Types (2M):** Break down ${terms.slice(0, 3).join(', ')} clearly with bullet points.\n• **Diagram / Mini-Example (1M):** Sketch a neat labeled flow or short Python/math example.\n• **Summary Application (1M):** Highlight one real-world use case relevant to AI & Data Science.`,
      },
      {
        id: `${mod.id}-q-5m-2`,
        difficulty: 'Hard',
        type: '5 Marks',
        marks: 5,
        source: 'AI-Built',
        year: 'Walter AI Gen',
        question: `Compare and contrast ${t0} and ${t1}. Include a neat tabular comparison and real-world applications.`,
        answer: `**Marking Rubric (5 Marks):**\n• Create a 4-row table comparing: (1) Purpose, (2) Core Mechanism, (3) Complexity / Precision, (4) Typical Use Case.\n• Conclude with a 2-sentence recommendation on when an engineer or analyst chooses ${t0} over ${t1}.`,
      },
      {
        id: `${mod.id}-q-5m-3`,
        difficulty: 'Difficult',
        type: '5 Marks',
        marks: 5,
        source: 'PYQ',
        year: pyqYears[4],
        question: `Analyze how ${t2} interacts with ${t3} to solve a complex problem in ${course.subject}.`,
        answer: `**Marking Rubric (5 Marks):**\n• Problem framing (1M) → Step-by-step workflow linking ${t2} and ${t3} (2M) → Edge-case & trade-off analysis (1M) → Measurable outcome/evaluation metric (1M).`,
      },

      // 10 Marks
      {
        id: `${mod.id}-q-10m-1`,
        difficulty: 'Hard',
        type: '10 Marks',
        marks: 10,
        source: 'PYQ',
        year: pyqYears[0],
        question: `Give a comprehensive account of Module ${mod.num}: ${mod.title}. Explain each unit with diagrams, examples, advantages, and limitations.`,
        answer: `**Essay Blueprint (10 Marks):**\n1. **Overview & Context (1.5M):** Define ${mod.title} and link to SBC Program Outcomes.\n2. **Detailed Unit Breakdown (4M):** Cover ${mod.topics.map((t, i) => `(${i + 1}) ${t}`).join('; ')}.\n3. **Visual / Code / Formula Illustration (2M):** Include a neat block diagram or working snippet.\n4. **Advantages, Challenges & Best Practices (1.5M):** Critical balanced discussion.\n5. **Conclusion & Real-World Impact (1M):** Modern industry relevance.`,
      },
      {
        id: `${mod.id}-q-10m-2`,
        difficulty: 'Difficult',
        type: '10 Marks',
        marks: 10,
        source: 'AI-Built',
        year: 'Walter AI HOTS',
        question: `Design an end-to-end solution or research framework applying ${mod.title} to a real-world campus problem at St Berchmans College. Justify every design choice.`,
        answer: `**Essay Blueprint (10 Marks):**\n• **Problem Statement & Objectives (1.5M)** — e.g., smart attendance analytics, adaptive exam prep, or research paper summarization.\n• **Architecture & Data/Concept Pipeline (3M)** — integrate ${terms.slice(0, 4).join(', ')}.\n• **Implementation / Methodology (2.5M)** — step-by-step logic, formulas, or pseudocode.\n• **Evaluation, Ethics & Risks (2M)** — accuracy metrics, bias/privacy checks, fallback plans.\n• **Future Enhancements (1M)** — scalability and automation roadmap.`,
      },
    ];

    // Add a couple of shuffle-tagged bonus MCQs so 10 quiz sets feel ultra-fresh
    const extraMcqTopics = shuffle(terms, rand).slice(0, 5);
    extraMcqTopics.forEach((tp, idx) => {
      questions.push({
        id: `${mod.id}-q-extra-${idx}`,
        difficulty: idx % 3 === 0 ? 'Easy' : idx % 3 === 1 ? 'Hard' : 'Difficult',
        type: 'MCQ',
        marks: 1,
        source: idx % 2 === 0 ? 'PYQ' : 'AI-Built',
        year: pyqYears[idx % pyqYears.length],
        question: `In ${course.title}, mastering "${tp}" primarily supports which Bloom’s cognitive objective?`,
        options: [
          idx % 2 === 0 ? 'Understand & Apply in practical problems' : 'Analyse & Evaluate real-world trade-offs',
          'Ignore theoretical proofs permanently',
          'Replace all documentation with guesswork',
          'None of the syllabus outcomes',
        ],
        answerIndex: 0,
        explanation: `"${tp}" maps directly to SBC OBE Course Outcomes emphasizing Understanding, Application, and Analysis.`,
      });
    });

    return questions;
  };

  /* ---------- 3. MINIMUM 10 UNIQUE QUIZ SETS PER MODULE ---------- */
  ns.generateModuleQuizSets = function (course, mod, setNumber, sessionNonce) {
    const bank = ns.generateQuestionBank(course, mod);
    const mcqs = bank.filter((q) => q.type === 'MCQ');
    const descriptive = bank.filter((q) => q.type !== 'MCQ');

    // Combine module id + setNumber + nonce so opening again ALWAYS serves a fresh combination!
    const seed = hashStr(`${mod.id}-set-${setNumber}-${sessionNonce || 1}`);
    const rand = seededRandom(seed);

    const pickedMcqs = shuffle(mcqs, rand).slice(0, 5).map((q, i) => {
      // Also shuffle option order while keeping correct answer tracked!
      const correctText = q.options[q.answerIndex];
      const shuffledOpts = shuffle(q.options, rand);
      return {
        ...q,
        id: `${q.id}-s${setNumber}-${i}`,
        options: shuffledOpts,
        answerIndex: shuffledOpts.indexOf(correctText),
      };
    });

    const bonusDesc = shuffle(descriptive, rand)[0];
    return {
      setNumber,
      title: `Set ${setNumber} of 10 — ${mod.title}`,
      difficultyLabel: setNumber <= 3 ? 'Easy' : setNumber <= 7 ? 'Hard' : 'Difficult',
      mcqs: pickedMcqs,
      descriptiveBonus: bonusDesc,
    };
  };

  /* ---------- 4. 50 ROTATING AI ASSIGNMENTS PER CHAPTER ---------- */
  const assignmentVerbs = [
    'Prepare a structured visual chart explaining',
    'Write a 500-word analytical brief comparing',
    'Solve 3 real-world case scenarios applying',
    'Create a 10-point exam revision cheat-sheet for',
    'Draft a step-by-step worked example demonstrating',
    'Critically evaluate advantages and pitfalls of',
    'Design a campus mini-project proposal utilizing',
    'Answer a mock 2M + 5M + 10M practice sheet on',
    'Build a comparison matrix and mind map covering',
    'Debug/verify common misconceptions encountered in',
  ];

  const contexts = [
    'using a St Berchmans College student analytics case',
    'with references to the latest 2024 OBE textbook',
    'mapping directly to Bloom’s Apply & Analyse levels',
    'presenting clean bullet points and neat diagrams',
    'highlighting exam scoring keywords and rubrics',
  ];

  ns.generate50Assignments = function (course, mod) {
    const terms = mod.topics.flatMap(splitTopic);
    const list = [];
    for (let i = 1; i <= 50; i++) {
      const verb = assignmentVerbs[(i - 1) % assignmentVerbs.length];
      const term = terms[(i - 1) % terms.length] || mod.title;
      const ctx = contexts[Math.floor((i - 1) / 10) % contexts.length];
      const diff = i % 3 === 1 ? 'Easy' : i % 3 === 2 ? 'Hard' : 'Difficult';
      const marks = i % 4 === 0 ? 10 : i % 2 === 0 ? 5 : 2;
      list.push({
        id: `${mod.id}-asgn-${i}`,
        index: i,
        total: 50,
        title: `AI Assignment #${i}: ${term}`,
        prompt: `${verb} "${term}" from Module ${mod.num} (${mod.title}) of ${course.title} (${course.code}), ${ctx}.`,
        difficulty: diff,
        marks,
        estimatedTime: marks === 10 ? '40 mins' : marks === 5 ? '25 mins' : '15 mins',
      });
    }
    return list;
  };

  /* ---------- 5. AI STUDY TIMETABLE GENERATOR ---------- */
  ns.generateStudyPlan = function ({ semester, dailyHours, focusSubject, wakeStyle }) {
    const days = ['Day 1 (Mon)', 'Day 2 (Tue)', 'Day 3 (Wed)', 'Day 4 (Thu)', 'Day 5 (Fri)', 'Day 6 (Sat)', 'Day 7 (Sun)'];
    const courses = (ns.state ? ns.state.courses : ns.INITIAL_COURSES).filter((c) => c.semester === Number(semester));
    const subjects = courses.length ? courses.map((c) => `${c.subject}: ${c.title}`) : ['Core Revision'];

    const startHour = wakeStyle === 'early' ? 6 : wakeStyle === 'night' ? 18 : 16;
    const formatHr = (h) => {
      const hr = h % 24;
      const suffix = hr >= 12 ? 'PM' : 'AM';
      const h12 = hr % 12 === 0 ? 12 : hr % 12;
      return `${h12}:00 ${suffix}`;
    };

    const hoursNum = Math.max(1, Math.min(8, Number(dailyHours) || 3));
    const schedule = days.map((day, dIdx) => {
      const slots = [];
      for (let s = 0; s < hoursNum; s++) {
        const coursePick =
          s === 0 && focusSubject && focusSubject !== 'All'
            ? courses.find((c) => c.subject === focusSubject) || courses[(dIdx + s) % Math.max(courses.length, 1)]
            : courses[(dIdx + s) % Math.max(courses.length, 1)];
        const label = coursePick ? `${coursePick.code} — ${coursePick.title}` : subjects[(dIdx + s) % subjects.length];
        const mode =
          s === 0
            ? 'Detailed Notes + Active Recall'
            : s === 1
            ? 'PYQ & 2M/5M Practice'
            : s === hoursNum - 1
            ? 'Quiz Bot Sprint (10-min timer) + Mind Map'
            : 'Assignments & Bullet Revision';
        slots.push({
          time: `${formatHr(startHour + s)} – ${formatHr(startHour + s + 1)}`,
          topic: label,
          mode,
          tip: s === 0 ? 'Phone on Focus Mode — 50m study / 10m break.' : 'Explain one concept aloud in your own words.',
        });
      }
      return {
        day,
        slots,
        affirmation: ns.MOTIVATIONAL_QUOTES[dIdx % ns.MOTIVATIONAL_QUOTES.length],
      };
    });

    return {
      semester,
      dailyHours: hoursNum,
      focusSubject: focusSubject || 'Balanced',
      wakeStyle,
      schedule,
      script: ns.MOTIVATIONAL_SCRIPTS[wakeStyle === 'night' ? 2 : wakeStyle === 'early' ? 0 : 1],
    };
  };
})(window.AICrew);
