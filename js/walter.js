/* Walter AI — Smart Frosted Glass Quick Assistant Chatbot
   Present across both Student & Admin portals. Always greets with Hi + motivational quote! */
window.AICrew = window.AICrew || {};

(function (ns) {
  function randomQuote() {
    const arr = ns.MOTIVATIONAL_QUOTES;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function ensureGreeting() {
    if (!ns.state.ui.walterMessages.length) {
      const user = ns.state.activeUser;
      const role = user ? user.role : ns.state.view === 'admin' ? 'admin' : 'student';
      const name = user ? user.name : role === 'admin' ? ns.state.adminProfile.name : 'Scholar';
      const quote = randomQuote();
      ns.state.ui.walterMessages.push({
        sender: 'bot',
        text:
          role === 'admin'
            ? `Hi ${name}! 👋 Welcome back to your HOD command deck.\n\n✨ "${quote}"\n\nI can help you inspect George's marks, jump to approvals, add syllabus, open the Month Planner, or build quizzes!`
            : `Hi ${name}! 👋 I’m Walter AI, your SBC study companion.\n\n✨ "${quote}"\n\nAsk me to open AI Notes, start a Quiz Bot set, rotate your assignment, show Exam Tips, or motivate you!`,
      });
    }
  }

  function processReply(raw) {
    const q = raw.toLowerCase();
    const isAdmin = ns.state.view === 'admin';
    const quote = randomQuote();

    if (q.includes('motivat') || q.includes('quote') || q.includes('tired') || q.includes('stress')) {
      return `Hey, take a deep breath! Here’s your boost:\n\n✨ "${quote}"\n\nYou’re closer to mastery than you think. Open Quick Notes for just 5 minutes and watch momentum kick in!`;
    }

    if (isAdmin) {
      if (q.includes('approv') || q.includes('new student') || q.includes('pending')) {
        ns.state.ui.adminTab = 'approvals';
        ns.render();
        return `Opened **Approvals Queue**! You currently have ${ns.state.pendingApprovals.length} pending student request(s) waiting for your review.`;
      }
      if (q.includes('george') || q.includes('mark') || q.includes('record') || q.includes('student')) {
        ns.state.ui.adminTab = 'students';
        ns.render();
        const st = ns.state.students.find((s) => s.name.toLowerCase().includes('george')) || ns.state.students[0];
        return `Opened **Student Records**! ${st ? `${st.name} (ID: ${st.id}) currently averages **${st.avgScore}%** across ${st.history.length} recorded attempts with ${st.attendance}% attendance.` : ''}`;
      }
      if (q.includes('planner') || q.includes('exam') || q.includes('month') || q.includes('calendar')) {
        ns.state.ui.adminTab = 'planner';
        ns.render();
        return `Opened your **Month Planner** with ${ns.state.plannerEvents.length} scheduled exam & academic events. Click any date cell to add a new event!`;
      }
      if (q.includes('syllabus') || q.includes('add subject') || q.includes('chapter')) {
        ns.state.ui.adminTab = 'syllabus';
        ns.render();
        return `Opened **Syllabus Manager**! Add new semester-wise & subject-wise modules (CS, Maths, English) — AI notes & questions auto-sync for students immediately.`;
      }
      if (q.includes('quiz') || q.includes('assign') || q.includes('design') || q.includes('test')) {
        ns.state.ui.adminTab = 'designer';
        ns.render();
        return `Opened **Test & Assignment Designer**! Craft MCQs, 2-mark, 5-mark, or 10-mark tests across Easy, Hard & Difficult tiers and publish straight to students.`;
      }
      if (q.includes('timetable') || q.includes('schedule')) {
        ns.state.ui.adminTab = 'timetable';
        ns.render();
        return `Opened **Timetable Editor**! Any edits you save to Day 1–Day 5 immediately appear inside the Student Portal.`;
      }
      return `Hi ${ns.state.adminProfile.name}! ✨ "${quote}"\n\nTry asking: "Show George's marks", "Open approvals", "Add syllabus", "Month planner", or "Design a test".`;
    }

    // Student replies
    if (q.includes('note') || q.includes('mind map') || q.includes('quick note') || q.includes('bullet')) {
      ns.state.ui.studentTab = 'notes';
      if (q.includes('mind')) ns.state.ui.notesTab = 'mindmap';
      else if (q.includes('quick')) ns.state.ui.notesTab = 'quick';
      else if (q.includes('bullet')) ns.state.ui.notesTab = 'bullets';
      ns.render();
      return `Opening **AI Notes Studio** for you! Switch tabs anytime between Detailed Notes, Quick Notes, Mind Map, Bullet Notes & Custom Syllabus Generator.\n\n✨ "${quote}"`;
    }
    if (q.includes('quiz') || q.includes('test') || q.includes('practice')) {
      ns.state.ui.studentTab = 'quiz';
      ns.state.ui.quizNonce = Date.now() % 10000;
      ns.render();
      return `Launched a fresh **Module Quiz Bot** session with shuffled questions! Remember: every module has 10 unique sets. Good luck — you’ve got this!`;
    }
    if (q.includes('pyq') || q.includes('question') || q.includes('2 mark') || q.includes('5 mark') || q.includes('10 mark')) {
      ns.state.ui.studentTab = 'questions';
      ns.render();
      return `Opened **PYQ & Multi-Difficulty Question Bank**! Filter between Easy, Hard, and Difficult across MCQs, 2 Marks, 5 Marks, and 10 Marks.`;
    }
    if (q.includes('assign')) {
      ns.state.ui.studentTab = 'assignments';
      ns.render();
      return `Opened **Assignments Hub**! You have 50 rotating AI-generated assignments per chapter plus live teacher assignments from HOD Georgy.`;
    }
    if (q.includes('study') || q.includes('plan')) {
      ns.state.ui.studentTab = 'studyplan';
      ns.render();
      return `Opened **AI Study Timetable & Motivational Scripts**! Set your daily hours and click Generate for a tailored plan + spoken pep talk.`;
    }
    if (q.includes('time') && q.includes('table')) {
      ns.state.ui.studentTab = 'timetable';
      ns.render();
      return `Opened your official **Day 1 – Day 5 Class Timetable** synced from the department!`;
    }
    if (q.includes('tip') || q.includes('score') || q.includes('trick')) {
      ns.state.ui.studentTab = 'tips';
      ns.render();
      return `Opened **Exam Tips & Tricks**! Use the 1-3-1 rule for 5-mark answers and sketch a Mind Map first on 10-mark essays to stand out.`;
    }
    if (q.includes('syllabus') || q.includes('sem')) {
      ns.state.ui.studentTab = 'syllabus';
      ns.render();
      return `Opened the **SBC Syllabus Explorer**! Use the Sem 1 | Sem 2 | Sem 3 | Sem 4 toggle and subject filters anytime.`;
    }
    if (q.includes('mark') || q.includes('score') || q.includes('progress')) {
      const st = ns.getCurrentStudent();
      return `Your latest stats, ${st.name}: Average **${st.avgScore}%**, Attendance **${st.attendance}%**, Streak **${st.streakDays} days**, Completed Modules **${st.completedModules.length}**. Keep shining! ✨`;
    }

    return `Hi there! ✨ "${quote}"\n\nI can instantly take you to **Notes**, **Mind Map**, **PYQ**, **Quiz Bot**, **Assignments**, **Timetable**, **AI Study Plan**, or **Exam Tips** — just type what you need!`;
  }

  ns.renderWalter = function () {
    const isOpen = ns.state.settings.walterOpen;
    if (!isOpen) {
      return `
        <div class="floating-dock-right">
          <button class="fab-walter" onclick="window.AICrew.toggleWalter()" aria-label="Open Walter AI Assistant">
            ${ns.icon('bot', 20)}
            <span>Walter AI</span>
          </button>
        </div>
      `;
    }

    ensureGreeting();
    const isAdmin = ns.state.view === 'admin';
    const quickChips = isAdmin
      ? ['Approvals', "George's Marks", 'Month Planner', 'Add Syllabus', 'Design Test', 'Motivate Me']
      : ['Open Mind Map', 'Start Quiz Bot', 'PYQ Bank', 'Assignments', 'AI Study Plan', 'Exam Tips', 'Motivate Me'];

    return `
      <div class="walter-window glass-card glass-card-strong">
        <div class="walter-head">
          <div class="flex items-center gap-2">
            <div class="avatar-circle ${isAdmin ? 'admin' : ''}" style="width:34px;height:34px;border-radius:11px">
              ${ns.icon('bot', 18)}
            </div>
            <div>
              <div class="font-bold text-sm">Walter AI</div>
              <div class="text-xs text-muted">SBC Quick Assistant • Online</div>
            </div>
          </div>
          <div class="flex gap-1">
            <button class="btn btn-glass btn-icon" title="New Greeting & Quote" onclick="window.AICrew.resetWalter()">${ns.icon('refresh', 15)}</button>
            <button class="btn btn-glass btn-icon" title="Minimize" onclick="window.AICrew.toggleWalter()">${ns.icon('x', 15)}</button>
          </div>
        </div>

        <div class="walter-messages" id="walterMessagesScroll">
          ${ns.state.ui.walterMessages
            .map((m) => `<div class="chat-bubble ${m.sender}">${escapeHtml(m.text).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</div>`)
            .join('')}
        </div>

        <div class="walter-chips">
          ${quickChips
            .map(
              (c) =>
                `<button class="btn btn-glass btn-sm" style="white-space:nowrap;font-size:0.74rem;padding:5px 10px;border-radius:999px" onclick="window.AICrew.sendWalter('${c}')">${c}</button>`
            )
            .join('')}
        </div>

        <form class="walter-input-row" onsubmit="event.preventDefault(); window.AICrew.submitWalterForm();">
          <input id="walterInput" class="input" style="padding:9px 12px;font-size:0.86rem" placeholder="Ask Walter AI anything..." autocomplete="off" />
          <button type="submit" class="btn btn-primary btn-icon" aria-label="Send">${ns.icon('send', 16)}</button>
        </form>
      </div>

      <div class="floating-dock-right">
        <button class="fab-walter" onclick="window.AICrew.toggleWalter()">
          ${ns.icon('x', 18)}
          <span>Close Walter</span>
        </button>
      </div>
    `;
  };

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  ns.toggleWalter = function () {
    ns.state.settings.walterOpen = !ns.state.settings.walterOpen;
    if (ns.state.settings.walterOpen) ensureGreeting();
    ns.renderOverlays();
    const box = document.getElementById('walterMessagesScroll');
    if (box) box.scrollTop = box.scrollHeight;
  };

  ns.resetWalter = function () {
    ns.state.ui.walterMessages = [];
    ensureGreeting();
    ns.renderOverlays();
  };

  ns.sendWalter = function (text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    ensureGreeting();
    ns.state.ui.walterMessages.push({ sender: 'user', text: clean });
    const reply = processReply(clean);
    ns.state.ui.walterMessages.push({ sender: 'bot', text: reply });
    ns.renderOverlays();
    setTimeout(() => {
      const box = document.getElementById('walterMessagesScroll');
      if (box) box.scrollTop = box.scrollHeight;
    }, 40);
  };

  ns.submitWalterForm = function () {
    const inp = document.getElementById('walterInput');
    if (!inp) return;
    const val = inp.value;
    inp.value = '';
    ns.sendWalter(val);
  };
})(window.AICrew);
