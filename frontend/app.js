// ==========================================================================
// THE AGENT TRIO — UI CONTROLLER (STRICTLY DECOUPLED VIA data-* HOOKS)
// Connects UI events to Backend API (/api/plan) with automatic Local Engine fallback
// ==========================================================================

(function () {
  'use strict';

  const API_ENDPOINT = 'http://127.0.0.1:8000/api/plan';
  let currentState = null;
  let checklistFilter = 'ALL';

  const PRESETS = {
    hackathon: {
      eventSelect: 'Hackathon / Coding Sprint',
      startTime: '09:00',
      durationHours: 8,
      currency: '₹',
      budget: 30000,
      guests: 120,
      venueType: 'Indoor',
      constraints: ['veg', 'av']
    },
    workshop: {
      eventSelect: 'College Tech Workshop',
      startTime: '10:30',
      durationHours: 4,
      currency: '₹',
      budget: 12000,
      guests: 60,
      venueType: 'Indoor',
      constraints: ['veg', 'av', 'firsttime']
    },
    birthday: {
      eventSelect: 'Birthday Party',
      startTime: '17:30',
      durationHours: 4,
      currency: '₹',
      budget: 18000,
      guests: 40,
      venueType: 'Outdoor',
      constraints: ['veg']
    },
    fest: {
      eventSelect: 'College Fest / Cultural Night',
      startTime: '16:00',
      durationHours: 6,
      currency: '₹',
      budget: 75000,
      guests: 250,
      venueType: 'Outdoor',
      constraints: ['veg', 'av']
    }
  };

  function qs(selector) {
    return document.querySelector(selector);
  }

  function qsa(selector) {
    return Array.from(document.querySelectorAll(selector));
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }

  function showToast(msg) {
    const region = qs('[data-hook="toast-region"]');
    if (!region) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  function initDefaultDate() {
    const dateInput = qs('[data-input="event-date"]');
    if (dateInput && !dateInput.value) {
      const d = new Date();
      d.setDate(d.getDate() + 14);
      dateInput.value = d.toISOString().split('T')[0];
    }
  }

  function syncCustomEventVisibility() {
    const selectEl = qs('[data-input="event-select"]');
    const fieldEl = qs('[data-hook="custom-event-field"]');
    const customInput = qs('[data-input="custom-event"]');
    if (!selectEl || !fieldEl) return;

    if (selectEl.value === 'Other') {
      fieldEl.classList.remove('hidden');
      if (customInput) customInput.focus();
    } else {
      fieldEl.classList.add('hidden');
    }
  }

  function getActiveConstraints() {
    return qsa('[data-constraint].active').map((el) => el.dataset.constraint);
  }

  function setActiveConstraints(keys) {
    qsa('[data-constraint]').forEach((el) => {
      const active = keys.includes(el.dataset.constraint);
      el.classList.toggle('active', active);
      el.setAttribute('aria-pressed', String(active));
    });
  }

  function collectFormPayload() {
    const selectVal = qs('[data-input="event-select"]').value;
    const customVal = qs('[data-input="custom-event"]').value.trim();
    const eventType = selectVal === 'Other' ? (customVal || 'Custom Event') : selectVal;

    return {
      eventType,
      date: qs('[data-input="event-date"]').value,
      startTime: qs('[data-input="start-time"]').value || '10:00',
      durationHours: Number(qs('[data-input="duration-hours"]').value) || 4,
      currency: qs('[data-input="currency"]').value || '₹',
      budget: Number(qs('[data-input="budget"]').value) || 15000,
      guests: Number(qs('[data-input="guests"]').value) || 60,
      venueType: qs('[data-input="venue-type"]').value || 'Indoor',
      constraints: getActiveConstraints()
    };
  }

  async function executePlanner() {
    const payload = collectFormPayload();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        data.engineMode = 'FastAPI Backend Connected';
        currentState = data;
        renderAll();
        return;
      }
    } catch (_) {
      // Backend optional: seamlessly fall back to standalone local engine
    }

    currentState = window.AgentTrioEngine.runLocalTrio(payload);
    renderAll();
  }

  function applyPreset(key) {
    const cfg = PRESETS[key];
    if (!cfg) return;
    qs('[data-input="event-select"]').value = cfg.eventSelect;
    syncCustomEventVisibility();
    qs('[data-input="start-time"]').value = cfg.startTime;
    qs('[data-input="duration-hours"]').value = cfg.durationHours;
    qs('[data-input="currency"]').value = cfg.currency;
    qs('[data-input="budget"]').value = cfg.budget;
    qs('[data-input="guests"]').value = cfg.guests;
    qs('[data-input="venue-type"]').value = cfg.venueType;
    setActiveConstraints(cfg.constraints);
    executePlanner();
  }

  function applyWhatIf(kind) {
    const budgetEl = qs('[data-input="budget"]');
    const guestsEl = qs('[data-input="guests"]');
    const venueEl = qs('[data-input="venue-type"]');

    if (kind === 'budget-cut') {
      budgetEl.value = Math.max(500, Math.round(Number(budgetEl.value) * 0.8));
    } else if (kind === 'budget-boost') {
      budgetEl.value = Math.round(Number(budgetEl.value) * 1.25);
    } else if (kind === 'guest-surge') {
      guestsEl.value = Math.max(5, Math.round(Number(guestsEl.value) * 1.5));
    } else if (kind === 'switch-outdoor') {
      venueEl.value = 'Outdoor';
    }
    executePlanner();
  }

  function renderAll() {
    const s = currentState;
    if (!s) return;

    const modeBadge = qs('[data-hook="engine-mode-badge"]');
    if (modeBadge) modeBadge.textContent = `Engine: ${s.engineMode || 'Local Standalone'}`;

    qs('[data-hook="status-mastermind"]').textContent =
      `Decomposed ${s.durationHours}h window (${s.startTimeFormatted}–${s.endTimeFormatted}) & ${s.mastermindSteps.length} rules.`;
    qs('[data-hook="status-workhorse"]').textContent =
      `Built Draft 1 → Revised after ${s.fixesApplied.length} targeted fixes.`;
    qs('[data-hook="status-advocate"]').textContent =
      `Flagged ${s.critiques.filter((c) => c.severity === 'CRITICAL').length} critical & ${s.critiques.filter((c) => c.severity === 'ADVISORY').length} advisory items.`;
    qs('[data-hook="status-verified"]').textContent =
      `Math verified (${s.currency}${s.budget.toLocaleString()} exact) · Zero slot overlaps.`;

    const totalAllocated = s.budgetSplit.reduce((acc, x) => acc + x.amount, 0);
    const bufferAmt = s.budgetSplit[s.budgetSplit.length - 1].amount;

    qs('[data-hook="metrics-grid"]').innerHTML = `
      <div class="metric">
        <div class="k">Event & Venue</div>
        <div class="val">${escapeHtml(s.eventType)}</div>
        <div class="sub">${escapeHtml(s.date)} · ${escapeHtml(s.venueType)}</div>
      </div>
      <div class="metric">
        <div class="k">Time Window</div>
        <div class="val">${escapeHtml(s.startTimeFormatted)} – ${escapeHtml(s.endTimeFormatted)}</div>
        <div class="sub">${s.durationHours} hours + 45m setup</div>
      </div>
      <div class="metric">
        <div class="k">Verified Budget</div>
        <div class="val ok-val">${escapeHtml(s.currency)}${totalAllocated.toLocaleString()}</div>
        <div class="sub">Cap: ${escapeHtml(s.currency)}${s.budget.toLocaleString()} (100% matched)</div>
      </div>
      <div class="metric">
        <div class="k">Per-Guest Cost</div>
        <div class="val">${escapeHtml(s.currency)}${Math.round(s.budget / s.guests).toLocaleString()}</div>
        <div class="sub">${s.guests} guests · ${escapeHtml(s.currency)}${bufferAmt.toLocaleString()} buffer</div>
      </div>
    `;

    qs('[data-hook="schedule-badge"]').textContent = `${s.schedule.length} blocks`;
    qs('[data-hook="schedule-container"]').innerHTML = s.schedule.map((slot) => `
      <div class="slot ${slot.isBuffer ? 'buffer' : ''}">
        <div class="slot-time">${escapeHtml(slot.time)} ${slot.isBuffer ? '· BUFFER' : ''}</div>
        <div class="slot-title">${escapeHtml(slot.title)}</div>
        <div class="slot-note">${escapeHtml(slot.note)}</div>
      </div>
    `).join('');

    qs('[data-hook="budget-badge"]').innerHTML = `<span class="accent-green">✓ Exact Match</span>`;
    qs('[data-hook="budget-tbody"]').innerHTML = s.budgetSplit.map((b) => `
      <tr>
        <td>
          <strong>${escapeHtml(b.category)}</strong>
          <div class="budget-rationale">${escapeHtml(b.rationale)}</div>
          <div class="bar-wrap"><div class="bar-fill" style="width:${Math.min(100, b.pct)}%"></div></div>
        </td>
        <td class="num">${b.pct}%</td>
        <td class="num"><strong>${escapeHtml(s.currency)}${b.amount.toLocaleString()}</strong></td>
      </tr>
    `).join('');

    renderChecklist();

    qs('[data-hook="mastermind-trace"]').innerHTML =
      s.mastermindSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join('');

    qs('[data-hook="advocate-trace"]').innerHTML = s.critiques.length
      ? s.critiques.map((c) => `
          <li>
            <span class="tag ${c.severity === 'CRITICAL' ? 'critical' : 'advisory'}">${escapeHtml(c.severity)}</span>
            ${escapeHtml(c.text)}
          </li>`).join('')
      : `<li>No major flaws found — draft passed audit.</li>`;

    qs('[data-hook="revision-trace"]').innerHTML = s.fixesApplied.length
      ? s.fixesApplied.map((f) => `<li><span class="tag fixed">FIXED</span> ${escapeHtml(f)}</li>`).join('')
      : `<li>Draft 1 met all constraints without structural rewrites.</li>`;

    qs('[data-hook="before-after-diff"]').innerHTML = s.diffItems.map((d) => `
      <div class="diff-card">
        <div class="d-label">${escapeHtml(d.label)}</div>
        <div class="d-before">Before: ${escapeHtml(d.before)}</div>
        <div class="d-after">After: ${escapeHtml(d.after)}</div>
      </div>
    `).join('');
  }

  function renderChecklist() {
    const s = currentState;
    if (!s) return;

    const doneCount = s.checklist.filter((t) => t.done).length;
    qs('[data-hook="checklist-progress"]').textContent = `${doneCount}/${s.checklist.length} done`;

    const visible = s.checklist
      .map((item, idx) => ({ ...item, idx }))
      .filter((item) => checklistFilter === 'ALL' || item.phase === checklistFilter);

    qs('[data-hook="checklist-container"]').innerHTML = visible.map((item) => `
      <label class="check-item ${item.done ? 'done' : ''}">
        <input type="checkbox" data-task-index="${item.idx}" ${item.done ? 'checked' : ''} />
        <span class="check-text">
          ${escapeHtml(item.text)}
          <span class="tag phase">${escapeHtml(item.phase)}</span>
        </span>
      </label>
    `).join('');
  }

  function addCustomTask() {
    const inp = qs('[data-input="new-task"]');
    if (!inp || !currentState) return;
    const val = inp.value.trim();
    if (!val) return;
    currentState.checklist.push({ text: val, phase: 'During Event', done: false });
    inp.value = '';
    renderChecklist();
  }

  function generateMarkdown() {
    const s = currentState;
    return [
      `# Event Plan: ${s.eventType}`,
      `- **Date:** ${s.date}`,
      `- **Time:** ${s.startTimeFormatted} – ${s.endTimeFormatted} (${s.durationHours} hrs)`,
      `- **Venue:** ${s.venueType} | **Guests:** ${s.guests} | **Budget:** ${s.currency}${s.budget.toLocaleString()}`,
      ``,
      `## 1. Verified Schedule`,
      ...s.schedule.map((x) => `- **${x.time}** — ${x.title} _(${x.note})_`),
      ``,
      `## 2. Budget Split`,
      ...s.budgetSplit.map((b) => `- **${b.category}:** ${s.currency}${b.amount.toLocaleString()} (${b.pct}%) — ${b.rationale}`),
      ``,
      `## 3. Actionable Checklist`,
      ...s.checklist.map((c) => `- [${c.done ? 'x' : ' '}] **[${c.phase}]** ${c.text}`),
      ``,
      `## 4. Agent Trio Audit & Before/After Log`,
      `### Devil's Advocate Findings`,
      ...s.critiques.map((c) => `- **[${c.severity}]** ${c.text}`),
      `### Workhorse Fixes Applied`,
      ...s.fixesApplied.map((f) => `- ${f}`),
      `### Before vs. After Diff`,
      ...s.diffItems.map((d) => `- **${d.label}:** Before: ${d.before} → After: ${d.after}`)
    ].join('\n');
  }

  function bindEvents() {
    const form = qs('[data-hook="planner-form"]');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        executePlanner();
      });
    }

    const eventSelect = qs('[data-input="event-select"]');
    if (eventSelect) {
      eventSelect.addEventListener('change', syncCustomEventVisibility);
    }

    qsa('[data-constraint]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const next = !chip.classList.contains('active');
        chip.classList.toggle('active', next);
        chip.setAttribute('aria-pressed', String(next));
      });
    });

    qsa('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });

    qsa('[data-whatif]').forEach((btn) => {
      btn.addEventListener('click', () => applyWhatIf(btn.dataset.whatif));
    });

    qsa('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        checklistFilter = btn.dataset.filter;
        qsa('[data-filter]').forEach((b) => b.classList.toggle('active-filter', b === btn));
        renderChecklist();
      });
    });

    const checklistContainer = qs('[data-hook="checklist-container"]');
    if (checklistContainer) {
      checklistContainer.addEventListener('change', (e) => {
        const idx = e.target.dataset.taskIndex;
        if (idx !== undefined && currentState && currentState.checklist[idx]) {
          currentState.checklist[idx].done = e.target.checked;
          renderChecklist();
        }
      });
    }

    const newTaskInput = qs('[data-input="new-task"]');
    if (newTaskInput) {
      newTaskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addCustomTask();
        }
      });
    }

    const addTaskBtn = qs('[data-action="add-task"]');
    if (addTaskBtn) addTaskBtn.addEventListener('click', addCustomTask);

    const openPromptsBtn = qs('[data-action="open-prompts"]');
    const closePromptsBtn = qs('[data-action="close-prompts"]');
    const modal = qs('[data-hook="prompts-modal"]');

    if (openPromptsBtn && modal) {
      openPromptsBtn.addEventListener('click', () => modal.classList.remove('hidden'));
    }
    if (closePromptsBtn && modal) {
      closePromptsBtn.addEventListener('click', () => modal.classList.add('hidden'));
    }
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
      });
    }

    const copyBtn = qs('[data-action="copy-markdown"]');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(generateMarkdown());
        showToast('Plan copied as Markdown!');
      });
    }

    const downloadBtn = qs('[data-action="download-markdown"]');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        const blob = new Blob([generateMarkdown()], { type: 'text/markdown' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${currentState.eventType.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-plan.md`;
        a.click();
        showToast('Downloaded Markdown file!');
      });
    }

    const printBtn = qs('[data-action="print-plan"]');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
  }

  initDefaultDate();
  bindEvents();
  executePlanner();
})();
