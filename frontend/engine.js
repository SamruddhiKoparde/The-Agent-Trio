// ==========================================================================
// THE AGENT TRIO — DETERMINISTIC MULTI-AGENT PLANNING ENGINE (STANDALONE)
// Mastermind (Planner) -> Workhorse (Draft 1) -> Devil's Advocate -> Revision
// ==========================================================================

(function (global) {
  'use strict';

  function parseStartMinutes(timeStr) {
    const parts = String(timeStr || '10:00').split(':').map(Number);
    const h = Number.isFinite(parts[0]) ? parts[0] : 10;
    const m = Number.isFinite(parts[1]) ? parts[1] : 0;
    return h * 60 + m;
  }

  function formatMinutes(totalMins) {
    const wrapped = ((totalMins % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  function getMainBlockTitle(eventType, part) {
    const lower = eventType.toLowerCase();
    if (lower.includes('hackathon')) {
      return part === 1 ? 'Problem Release & Build Sprint I' : 'Mentor Checkpoints & Demo Pitches';
    }
    if (lower.includes('workshop') || lower.includes('seminar')) {
      return part === 1 ? 'Keynote & Guided Hands-On Lab' : 'Live Q&A, Mini-Challenge & Wrap';
    }
    if (lower.includes('birthday')) {
      return part === 1 ? 'Games, Music & Photo Booth' : 'Cake Cutting, Toasts & Celebration';
    }
    if (lower.includes('fest') || lower.includes('cultural')) {
      return part === 1 ? 'Stage Performances & Flagship Showcase' : 'Headliner Act & Grand Finale';
    }
    if (lower.includes('community') || lower.includes('charity')) {
      return part === 1 ? 'Volunteer Briefing & Drive Operations' : 'Impact Tally, Recognition & Wrap';
    }
    return part === 1 ? `${eventType} — Main Session I` : `${eventType} — Main Session II & Showcase`;
  }

  function buildSchedule(eventType, startMins, totalMins, regMins, includeBreak, breakLabel) {
    const slots = [];
    let cursor = startMins;
    const endMins = startMins + totalMins;

    slots.push({
      time: `${formatMinutes(startMins - 45)} – ${formatMinutes(startMins)}`,
      title: 'Team Arrival, Venue & AV Soundcheck',
      note: 'Verify seating, signage, registration desk, and backup adapters.',
      isBuffer: true
    });

    const regEnd = Math.min(cursor + regMins, endMins - 30);
    slots.push({
      time: `${formatMinutes(cursor)} – ${formatMinutes(regEnd)}`,
      title: 'Guest Check-In & Welcome',
      note: 'Parallel check-in flow to prevent entry bottlenecks.',
      isBuffer: false
    });
    cursor = regEnd;

    const openMins = Math.min(20, Math.floor((endMins - cursor) * 0.15));
    if (openMins >= 10) {
      slots.push({
        time: `${formatMinutes(cursor)} – ${formatMinutes(cursor + openMins)}`,
        title: `Opening Kickoff — ${eventType}`,
        note: 'Agenda walkthrough, housekeeping notes, and host welcome.',
        isBuffer: false
      });
      cursor += openMins;
    }

    const wrapMins = 20;
    const middleAvailable = Math.max(30, endMins - cursor - wrapMins);

    if (includeBreak && middleAvailable >= 75) {
      const breakDur = breakLabel.includes('Lunch') || breakLabel.includes('Dinner') ? 35 : 15;
      const part1 = Math.floor((middleAvailable - breakDur) * 0.52);
      const part2 = middleAvailable - breakDur - part1;

      slots.push({
        time: `${formatMinutes(cursor)} – ${formatMinutes(cursor + part1)}`,
        title: getMainBlockTitle(eventType, 1),
        note: 'Primary interactive session / core programming.',
        isBuffer: false
      });
      cursor += part1;

      slots.push({
        time: `${formatMinutes(cursor)} – ${formatMinutes(cursor + breakDur)}`,
        title: breakLabel,
        note: 'Schedule buffer absorbed here if Session 1 runs 5–10 mins over.',
        isBuffer: true
      });
      cursor += breakDur;

      slots.push({
        time: `${formatMinutes(cursor)} – ${formatMinutes(cursor + part2)}`,
        title: getMainBlockTitle(eventType, 2),
        note: 'Hands-on activity, showcase, or group engagement.',
        isBuffer: false
      });
    } else {
      slots.push({
        time: `${formatMinutes(cursor)} – ${formatMinutes(endMins - wrapMins)}`,
        title: getMainBlockTitle(eventType, 1),
        note: 'Core event programming & audience interaction.',
        isBuffer: false
      });
    }

    slots.push({
      time: `${formatMinutes(endMins - wrapMins)} – ${formatMinutes(endMins)}`,
      title: 'Closing Remarks, Feedback & Dispersal',
      note: 'Thank speakers/volunteers, collect QR feedback, and clear venue.',
      isBuffer: false
    });

    return slots;
  }

  function buildBudget(budget, guests, venueType, needsMeal, constraints, revised) {
    const tight = constraints.includes('tight');
    const av = constraints.includes('av') || venueType === 'Hybrid';

    const weights = {
      catering: needsMeal ? 0.42 : 0.32,
      venueAv: (av ? 0.24 : 0.18) + (venueType === 'Outdoor' ? 0.04 : 0),
      materials: tight ? 0.10 : 0.16,
      decorLogistics: tight ? 0.08 : 0.16,
      contingency: revised ? 0.12 : 0.05
    };

    const sumW = Object.values(weights).reduce((a, b) => a + b, 0);
    const items = [
      {
        category: needsMeal ? 'Catering, Meals & Hydration' : 'Refreshments & Water',
        rationale: `${guests} guests (${constraints.includes('veg') ? 'Veg/Dietary labeled' : 'Standard menu'})`,
        w: weights.catering / sumW
      },
      {
        category: venueType === 'Outdoor' ? 'Venue, Canopy & Power/AV' : 'Venue & AV / Mic Setup',
        rationale: av ? 'Projector, PA system, backup mic & cables' : 'Hall setup, seating & basic sound',
        w: weights.venueAv / sumW
      },
      {
        category: 'Print, Badges & Kits',
        rationale: 'Signage, check-in list, name tags & essentials',
        w: weights.materials / sumW
      },
      {
        category: 'Decor, Guest Experience & Ops',
        rationale: tight ? 'Minimalist high-impact branding' : 'Stage backdrop, prizes/favors & volunteer ops',
        w: weights.decorLogistics / sumW
      },
      {
        category: 'Contingency Reserve (Buffer)',
        rationale: 'Protected emergency buffer for last-minute fixes',
        w: weights.contingency / sumW
      }
    ];

    let allocated = 0;
    return items.map((item, idx) => {
      let amt;
      if (idx === items.length - 1) {
        amt = budget - allocated;
      } else {
        amt = Math.floor((budget * item.w) / 10) * 10;
        if (amt <= 0) amt = Math.max(1, Math.round(budget * item.w));
        allocated += amt;
      }
      return {
        category: item.category,
        rationale: item.rationale,
        amount: amt,
        pct: Math.round((amt / budget) * 100)
      };
    });
  }

  function buildChecklist(guests, venueType, constraints) {
    const tasks = [
      { text: `Confirm final headcount (${guests} guests) & send calendar invite`, phase: 'Before Event', done: false },
      { text: 'Lock vendor quotes with written itemized breakdown', phase: 'Before Event', done: false },
      { text: 'Assign clear owner roles: Registration, Stage/AV, Food, Emergency', phase: 'Before Event', done: false },
      { text: `Set up ${guests >= 60 ? '2 parallel' : '1'} check-in lane(s) with QR/printed guest list`, phase: 'Setup', done: false },
      { text: 'Run full audio, mic, projector & power extension test 45 mins early', phase: 'Setup', done: false },
      { text: 'Designate timekeeper to signal speakers 5 mins before slot end', phase: 'During Event', done: false },
      { text: 'Capture photos, attendance count & post-event feedback', phase: 'During Event', done: false }
    ];

    if (constraints.includes('veg')) {
      tasks.splice(2, 0, {
        text: 'Confirm vegetarian & allergen-free meal boxes with clear counter labels',
        phase: 'Before Event',
        done: false
      });
    }
    if (venueType === 'Outdoor') {
      tasks.splice(3, 0, {
        text: 'Verify rain canopy / indoor backup room & extension cord safety covers',
        phase: 'Setup',
        done: false
      });
    }
    if (constraints.includes('firsttime')) {
      tasks.unshift({
        text: 'Run a 15-min day-before walkthrough with all volunteers',
        phase: 'Before Event',
        done: false
      });
    }
    return tasks;
  }

  function runLocalTrio(payload) {
    const eventType = String(payload.eventType || 'College Tech Workshop').trim() || 'Custom Event';
    const date = payload.date || new Date().toISOString().split('T')[0];
    const startTime = payload.startTime || '10:00';
    const durationHours = Math.max(0.5, Number(payload.durationHours) || 4);
    const currency = payload.currency || '₹';
    const budget = Math.max(100, Math.round(Number(payload.budget) || 15000));
    const guests = Math.max(1, Math.round(Number(payload.guests) || 60));
    const venueType = payload.venueType || 'Indoor';
    const constraints = Array.isArray(payload.constraints) ? payload.constraints : [];

    const startMins = parseStartMinutes(startTime);
    const totalMins = Math.round(durationHours * 60);
    const endMins = startMins + totalMins;

    // 1. Mastermind
    const spansLunch = startMins < 13 * 60 + 30 && endMins > 12 * 60 + 30;
    const spansDinner = startMins < 20 * 60 + 30 && endMins > 19 * 60 + 30;
    const needsMeal = spansLunch || spansDinner || durationHours >= 5;
    const checkInMinutes = guests >= 100 ? 35 : guests >= 50 ? 25 : 15;

    const mastermindSteps = [
      `Anchor timeline strictly to ${formatMinutes(startMins)} – ${formatMinutes(endMins)} (${durationHours} hrs) on ${date}.`,
      `Reserve ${checkInMinutes}-min check-in buffer scaled for ${guests} attendees.`,
      needsMeal
        ? `Time window crosses ${spansLunch ? 'lunch' : spansDinner ? 'dinner' : 'extended'} hours — mandate dedicated meal break & catering share.`
        : `Short window — prioritize light refreshments & brisk session transitions.`,
      `Enforce hard budget cap of ${currency}${budget.toLocaleString()} (${currency}${Math.round(budget / guests)}/guest) with contingency reserve.`,
      venueType === 'Outdoor'
        ? `Outdoor venue detected — require weather/shade fallback & power extension safety.`
        : `Confirm ${venueType} capacity, seating layout, and power/AV readiness.`
    ];

    // 2. Workhorse Draft 1
    const draftBudget = buildBudget(budget, guests, venueType, needsMeal, constraints, false);

    // 3. Devil's Advocate
    const critiques = [];
    const fixesApplied = [];
    const diffItems = [
      {
        label: 'Check-In Window',
        before: '15 mins (single desk)',
        after: `${checkInMinutes} mins (${guests >= 60 ? 'parallel lanes' : 'scaled desk'})`
      }
    ];

    if (guests >= 60 && checkInMinutes > 15) {
      critiques.push({
        severity: 'CRITICAL',
        text: `Queue Bottleneck: ${guests} guests cannot check in smoothly within 15 mins on a single desk.`
      });
      fixesApplied.push(`Expanded check-in window to ${checkInMinutes} mins with parallel registration lanes.`);
    }

    const breakTitle = spansDinner
      ? 'Dinner & Networking Break'
      : needsMeal
      ? 'Lunch & Networking Break'
      : 'Refreshment & Stretch Break';

    if (needsMeal) {
      critiques.push({
        severity: 'CRITICAL',
        text: `Meal Window Trap: Event runs ${formatMinutes(startMins)}–${formatMinutes(endMins)} across meal hours without a meal slot in Draft 1.`
      });
      fixesApplied.push(`Inserted a dedicated 35-min ${spansDinner ? 'Dinner' : 'Lunch'} & Networking break and boosted catering allocation.`);
      diffItems.push({
        label: 'Meal / Break Slot',
        before: 'None in Draft 1',
        after: `35-min ${breakTitle}`
      });
    } else if (durationHours >= 3.5) {
      critiques.push({
        severity: 'CRITICAL',
        text: `Audience Fatigue: ${durationHours} hrs without a structured reset/stretch break risks attendee drop-off.`
      });
      fixesApplied.push(`Inserted a 15-min mid-event refreshment & bio break.`);
      diffItems.push({
        label: 'Mid-Event Reset',
        before: 'Unbroken stretch in Draft 1',
        after: '15-min Refreshment & Stretch Break'
      });
    }

    const draftBuffer = draftBudget[draftBudget.length - 1].amount;
    const revisedBudget = buildBudget(budget, guests, venueType, needsMeal, constraints, true);
    const revisedBuffer = revisedBudget[revisedBudget.length - 1].amount;

    diffItems.push({
      label: 'Contingency Buffer',
      before: `${currency}${draftBuffer.toLocaleString()} (lean draft)`,
      after: `${currency}${revisedBuffer.toLocaleString()} (protected reserve)`
    });

    if (venueType === 'Outdoor') {
      critiques.push({
        severity: 'CRITICAL',
        text: `Outdoor Weather & Power Risk: Draft 1 lacks rain/heat shelter and generator/extension backup.`
      });
      fixesApplied.push(`Added weather canopy/indoor backup check & power safety task to Setup checklist + Contingency.`);
    }

    if (constraints.includes('veg')) {
      critiques.push({
        severity: 'ADVISORY',
        text: `Dietary Clarity: Veg/dietary preference active — unlabeled counters slow down food service.`
      });
      fixesApplied.push(`Added separate Veg/Allergen labeling & headcount buffer to Catering tasks.`);
    }

    if (constraints.includes('av') || venueType === 'Hybrid') {
      critiques.push({
        severity: 'CRITICAL',
        text: `AV Single-Point Failure: Projector/mic/stream glitches frequently delay kickoffs by 20+ mins.`
      });
      fixesApplied.push(`Mandated T-45 min AV dry-run + backup HDMI/mic spares in Setup checklist.`);
    }

    const perHead = budget / guests;
    if (perHead < (currency === '₹' ? 120 : 5)) {
      critiques.push({
        severity: 'ADVISORY',
        text: `Tight Per-Guest Ratio (${currency}${Math.round(perHead)}/guest): Cut non-essential decor and favor bulk refreshments.`
      });
      fixesApplied.push(`Trimmed decor spend and shifted funds into essentials & contingency reserve.`);
    }

    // 4. Workhorse Revision
    const schedule = buildSchedule(
      eventType,
      startMins,
      totalMins,
      checkInMinutes,
      needsMeal || durationHours >= 3.5,
      breakTitle
    );
    const checklist = buildChecklist(guests, venueType, constraints);

    return {
      engineMode: 'Local Standalone',
      eventType,
      date,
      startTimeFormatted: formatMinutes(startMins),
      endTimeFormatted: formatMinutes(endMins),
      durationHours,
      currency,
      budget,
      guests,
      venueType,
      mastermindSteps,
      critiques,
      fixesApplied,
      diffItems,
      schedule,
      budgetSplit: revisedBudget,
      checklist
    };
  }

  global.AgentTrioEngine = {
    runLocalTrio
  };
})(window);
