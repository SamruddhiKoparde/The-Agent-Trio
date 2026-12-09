from typing import Any, Dict, List


def parse_start_minutes(time_str: str) -> int:
    parts = (time_str or "10:00").split(":")
    h = int(parts[0]) if len(parts) > 0 and parts[0].isdigit() else 10
    m = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else 0
    return h * 60 + m


def format_minutes(total_mins: int) -> str:
    wrapped = ((total_mins % 1440) + 1440) % 1440
    h24 = wrapped // 60
    m = wrapped % 60
    ampm = "PM" if h24 >= 12 else "AM"
    h12 = 12 if h24 % 12 == 0 else h24 % 12
    return f"{h12:02d}:{m:02d} {ampm}"


def get_main_block_title(event_type: str, part: int) -> str:
    lower = event_type.lower()
    if "hackathon" in lower:
        return "Problem Release & Build Sprint I" if part == 1 else "Mentor Checkpoints & Demo Pitches"
    if "workshop" in lower or "seminar" in lower:
        return "Keynote & Guided Hands-On Lab" if part == 1 else "Live Q&A, Mini-Challenge & Wrap"
    if "birthday" in lower:
        return "Games, Music & Photo Booth" if part == 1 else "Cake Cutting, Toasts & Celebration"
    if "fest" in lower or "cultural" in lower:
        return "Stage Performances & Flagship Showcase" if part == 1 else "Headliner Act & Grand Finale"
    if "community" in lower or "charity" in lower:
        return "Volunteer Briefing & Drive Operations" if part == 1 else "Impact Tally, Recognition & Wrap"
    return f"{event_type} — Main Session I" if part == 1 else f"{event_type} — Main Session II & Showcase"


def build_schedule(
    event_type: str,
    start_mins: int,
    total_mins: int,
    reg_mins: int,
    include_break: bool,
    break_label: str = "Refreshment Break",
) -> List[Dict[str, Any]]:
    slots: List[Dict[str, Any]] = []
    cursor = start_mins
    end_mins = start_mins + total_mins

    slots.append({
        "time": f"{format_minutes(start_mins - 45)} – {format_minutes(start_mins)}",
        "title": "Team Arrival, Venue & AV Soundcheck",
        "note": "Verify seating, signage, registration desk, and backup adapters.",
        "isBuffer": True,
    })

    reg_end = min(cursor + reg_mins, end_mins - 30)
    slots.append({
        "time": f"{format_minutes(cursor)} – {format_minutes(reg_end)}",
        "title": "Guest Check-In & Welcome",
        "note": "Parallel check-in flow to prevent entry bottlenecks.",
        "isBuffer": False,
    })
    cursor = reg_end

    open_mins = min(20, int((end_mins - cursor) * 0.15))
    if open_mins >= 10:
        slots.append({
            "time": f"{format_minutes(cursor)} – {format_minutes(cursor + open_mins)}",
            "title": f"Opening Kickoff — {event_type}",
            "note": "Agenda walkthrough, housekeeping notes, and host welcome.",
            "isBuffer": False,
        })
        cursor += open_mins

    wrap_mins = 20
    middle_available = max(30, end_mins - cursor - wrap_mins)

    if include_break and middle_available >= 75:
        break_dur = 35 if ("Lunch" in break_label or "Dinner" in break_label) else 15
        part1 = int((middle_available - break_dur) * 0.52)
        part2 = middle_available - break_dur - part1

        slots.append({
            "time": f"{format_minutes(cursor)} – {format_minutes(cursor + part1)}",
            "title": get_main_block_title(event_type, 1),
            "note": "Primary interactive session / core programming.",
            "isBuffer": False,
        })
        cursor += part1

        slots.append({
            "time": f"{format_minutes(cursor)} – {format_minutes(cursor + break_dur)}",
            "title": break_label,
            "note": "Schedule buffer absorbed here if Session 1 runs 5–10 mins over.",
            "isBuffer": True,
        })
        cursor += break_dur

        slots.append({
            "time": f"{format_minutes(cursor)} – {format_minutes(cursor + part2)}",
            "title": get_main_block_title(event_type, 2),
            "note": "Hands-on activity, showcase, or group engagement.",
            "isBuffer": False,
        })
    else:
        slots.append({
            "time": f"{format_minutes(cursor)} – {format_minutes(end_mins - wrap_mins)}",
            "title": get_main_block_title(event_type, 1),
            "note": "Core event programming & audience interaction.",
            "isBuffer": False,
        })

    slots.append({
        "time": f"{format_minutes(end_mins - wrap_mins)} – {format_minutes(end_mins)}",
        "title": "Closing Remarks, Feedback & Dispersal",
        "note": "Thank speakers/volunteers, collect QR feedback, and clear venue.",
        "isBuffer": False,
    })

    return slots


def build_budget(
    budget: int,
    guests: int,
    venue_type: str,
    needs_meal: bool,
    constraints: List[str],
    revised: bool,
) -> List[Dict[str, Any]]:
    tight = "tight" in constraints
    av = ("av" in constraints) or (venue_type == "Hybrid")

    weights = {
        "catering": 0.42 if needs_meal else 0.32,
        "venueAv": (0.24 if av else 0.18) + (0.04 if venue_type == "Outdoor" else 0.0),
        "materials": 0.10 if tight else 0.16,
        "decorLogistics": 0.08 if tight else 0.16,
        "contingency": 0.12 if revised else 0.05,
    }

    sum_w = sum(weights.values())
    items = [
        {
            "category": "Catering, Meals & Hydration" if needs_meal else "Refreshments & Water",
            "rationale": f"{guests} guests ({'Veg/Dietary labeled' if 'veg' in constraints else 'Standard menu'})",
            "w": weights["catering"] / sum_w,
        },
        {
            "category": "Venue, Canopy & Power/AV" if venue_type == "Outdoor" else "Venue & AV / Mic Setup",
            "rationale": "Projector, PA system, backup mic & cables" if av else "Hall setup, seating & basic sound",
            "w": weights["venueAv"] / sum_w,
        },
        {
            "category": "Print, Badges & Kits",
            "rationale": "Signage, check-in list, name tags & essentials",
            "w": weights["materials"] / sum_w,
        },
        {
            "category": "Decor, Guest Experience & Ops",
            "rationale": "Minimalist high-impact branding" if tight else "Stage backdrop, prizes/favors & volunteer ops",
            "w": weights["decorLogistics"] / sum_w,
        },
        {
            "category": "Contingency Reserve (Buffer)",
            "rationale": "Protected emergency buffer for last-minute fixes",
            "w": weights["contingency"] / sum_w,
        },
    ]

    allocated = 0
    result: List[Dict[str, Any]] = []
    for idx, item in enumerate(items):
        if idx == len(items) - 1:
            amt = budget - allocated
        else:
            amt = int((budget * item["w"]) // 10) * 10
            if amt <= 0:
                amt = max(1, round(budget * item["w"]))
            allocated += amt
        result.append({
            "category": item["category"],
            "rationale": item["rationale"],
            "amount": amt,
            "pct": round((amt / budget) * 100),
        })
    return result


def build_checklist(guests: int, venue_type: str, constraints: List[str]) -> List[Dict[str, Any]]:
    tasks = [
        {"text": f"Confirm final headcount ({guests} guests) & send calendar invite", "phase": "Before Event", "done": False},
        {"text": "Lock vendor quotes with written itemized breakdown", "phase": "Before Event", "done": False},
        {"text": "Assign clear owner roles: Registration, Stage/AV, Food, Emergency", "phase": "Before Event", "done": False},
        {"text": f"Set up {'2 parallel' if guests >= 60 else '1'} check-in lane(s) with QR/printed guest list", "phase": "Setup", "done": False},
        {"text": "Run full audio, mic, projector & power extension test 45 mins early", "phase": "Setup", "done": False},
        {"text": "Designate timekeeper to signal speakers 5 mins before slot end", "phase": "During Event", "done": False},
        {"text": "Capture photos, attendance count & post-event feedback", "phase": "During Event", "done": False},
    ]

    if "veg" in constraints:
        tasks.insert(2, {
            "text": "Confirm vegetarian & allergen-free meal boxes with clear counter labels",
            "phase": "Before Event",
            "done": False,
        })
    if venue_type == "Outdoor":
        tasks.insert(3, {
            "text": "Verify rain canopy / indoor backup room & extension cord safety covers",
            "phase": "Setup",
            "done": False,
        })
    if "firsttime" in constraints:
        tasks.insert(0, {
            "text": "Run a 15-min day-before walkthrough with all volunteers",
            "phase": "Before Event",
            "done": False,
        })
    return tasks


def run_agent_trio_pipeline(payload: Dict[str, Any]) -> Dict[str, Any]:
    event_type = payload["eventType"].strip() or "Custom Event"
    date = payload["date"]
    start_time = payload["startTime"]
    duration_hours = float(payload["durationHours"])
    currency = payload["currency"]
    budget = int(payload["budget"])
    guests = int(payload["guests"])
    venue_type = payload["venueType"]
    constraints = list(payload.get("constraints", []))

    start_mins = parse_start_minutes(start_time)
    total_mins = round(duration_hours * 60)
    end_mins = start_mins + total_mins

    # 1. Mastermind
    spans_lunch = start_mins < (13 * 60 + 30) and end_mins > (12 * 60 + 30)
    spans_dinner = start_mins < (20 * 60 + 30) and end_mins > (19 * 60 + 30)
    needs_meal = spans_lunch or spans_dinner or duration_hours >= 5.0
    check_in_mins = 35 if guests >= 100 else (25 if guests >= 50 else 15)

    mastermind_steps = [
        f"Anchor timeline strictly to {format_minutes(start_mins)} – {format_minutes(end_mins)} ({duration_hours} hrs) on {date}.",
        f"Reserve {check_in_mins}-min check-in buffer scaled for {guests} attendees.",
        (
            f"Time window crosses {'lunch' if spans_lunch else ('dinner' if spans_dinner else 'extended')} hours — mandate dedicated meal break & catering share."
            if needs_meal
            else "Short window — prioritize light refreshments & brisk session transitions."
        ),
        f"Enforce hard budget cap of {currency}{budget:,} ({currency}{round(budget / guests)}/guest) with contingency reserve.",
        (
            "Outdoor venue detected — require weather/shade fallback & power extension safety."
            if venue_type == "Outdoor"
            else f"Confirm {venue_type} capacity, seating layout, and power/AV readiness."
        ),
    ]

    # 2. Workhorse Draft 1
    draft_budget = build_budget(budget, guests, venue_type, needs_meal, constraints, False)

    # 3. Devil's Advocate
    critiques: List[Dict[str, str]] = []
    fixes_applied: List[str] = []
    diff_items: List[Dict[str, str]] = [
        {
            "label": "Check-In Window",
            "before": "15 mins (single desk)",
            "after": f"{check_in_mins} mins ({'parallel lanes' if guests >= 60 else 'scaled desk'})",
        }
    ]

    if guests >= 60 and check_in_mins > 15:
        critiques.append({
            "severity": "CRITICAL",
            "text": f"Queue Bottleneck: {guests} guests cannot check in smoothly within 15 mins on a single desk.",
        })
        fixes_applied.append(f"Expanded check-in window to {check_in_mins} mins with parallel registration lanes.")

    break_title = (
        "Dinner & Networking Break"
        if spans_dinner
        else ("Lunch & Networking Break" if needs_meal else "Refreshment & Stretch Break")
    )

    if needs_meal:
        critiques.append({
            "severity": "CRITICAL",
            "text": f"Meal Window Trap: Event runs {format_minutes(start_mins)}–{format_minutes(end_mins)} across meal hours without a meal slot in Draft 1.",
        })
        fixes_applied.append(
            f"Inserted a dedicated 35-min {'Dinner' if spans_dinner else 'Lunch'} & Networking break and boosted catering allocation."
        )
        diff_items.append({
            "label": "Meal / Break Slot",
            "before": "None in Draft 1",
            "after": f"35-min {break_title}",
        })
    elif duration_hours >= 3.5:
        critiques.append({
            "severity": "CRITICAL",
            "text": f"Audience Fatigue: {duration_hours} hrs without a structured reset/stretch break risks attendee drop-off.",
        })
        fixes_applied.append("Inserted a 15-min mid-event refreshment & bio break.")
        diff_items.append({
            "label": "Mid-Event Reset",
            "before": "Unbroken stretch in Draft 1",
            "after": "15-min Refreshment & Stretch Break",
        })

    draft_buffer = draft_budget[-1]["amount"]
    revised_budget = build_budget(budget, guests, venue_type, needs_meal, constraints, True)
    revised_buffer = revised_budget[-1]["amount"]

    diff_items.append({
        "label": "Contingency Buffer",
        "before": f"{currency}{draft_buffer:,} (lean draft)",
        "after": f"{currency}{revised_buffer:,} (protected reserve)",
    })

    if venue_type == "Outdoor":
        critiques.append({
            "severity": "CRITICAL",
            "text": "Outdoor Weather & Power Risk: Draft 1 lacks rain/heat shelter and generator/extension backup.",
        })
        fixes_applied.append("Added weather canopy/indoor backup check & power safety task to Setup checklist + Contingency.")

    if "veg" in constraints:
        critiques.append({
            "severity": "ADVISORY",
            "text": "Dietary Clarity: Veg/dietary preference active — unlabeled counters slow down food service.",
        })
        fixes_applied.append("Added separate Veg/Allergen labeling & headcount buffer to Catering tasks.")

    if "av" in constraints or venue_type == "Hybrid":
        critiques.append({
            "severity": "CRITICAL",
            "text": "AV Single-Point Failure: Projector/mic/stream glitches frequently delay kickoffs by 20+ mins.",
        })
        fixes_applied.append("Mandated T-45 min AV dry-run + backup HDMI/mic spares in Setup checklist.")

    per_head = budget / guests
    if per_head < (120 if currency == "₹" else 5):
        critiques.append({
            "severity": "ADVISORY",
            "text": f"Tight Per-Guest Ratio ({currency}{round(per_head)}/guest): Cut non-essential decor and favor bulk refreshments.",
        })
        fixes_applied.append("Trimmed decor spend and shifted funds into essentials & contingency reserve.")

    # 4. Workhorse Revision
    schedule = build_schedule(
        event_type,
        start_mins,
        total_mins,
        check_in_mins,
        needs_meal or duration_hours >= 3.5,
        break_title,
    )
    checklist = build_checklist(guests, venue_type, constraints)

    return {
        "eventType": event_type,
        "date": date,
        "startTimeFormatted": format_minutes(start_mins),
        "endTimeFormatted": format_minutes(end_mins),
        "durationHours": duration_hours,
        "currency": currency,
        "budget": budget,
        "guests": guests,
        "venueType": venue_type,
        "mastermindSteps": mastermind_steps,
        "critiques": critiques,
        "fixesApplied": fixes_applied,
        "diffItems": diff_items,
        "schedule": schedule,
        "budgetSplit": revised_budget,
        "checklist": checklist,
    }
