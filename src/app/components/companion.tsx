"use client";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  Heart,
  HeartPulse,
  HelpCircle,
  Home,
  MessageCircle,
  Pill,
  Plus,
  Printer,
  ShieldAlert,
  Share2,
  Sparkles,
  Stethoscope,
  Sunrise,
  Sunset,
  UserRound,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  emergencySymptoms,
  getDemoTranslation,
  recoveryDays,
  sampleDischargeNotes,
  warningSymptoms,
  type RecoveryTranslation,
  type SymptomLog,
} from "@/lib/recovery";

type View = "overview" | "plan" | "symptoms" | "caregiver";

const navigation: { id: View; label: string; icon: typeof Home }[] = [
  { id: "overview", label: "My recovery", icon: Home },
  { id: "plan", label: "14-day care plan", icon: ClipboardList },
  { id: "symptoms", label: "Symptom check-in", icon: HeartPulse },
  { id: "caregiver", label: "Caregiver view", icon: UserRound },
];

const sampleLogs: SymptomLog[] = [
  { id: "demo-1", date: "Today · 9:15 AM", pain: 3, symptoms: [], note: "Rested well, took a short walk." },
  { id: "demo-2", date: "Yesterday · 8:40 PM", pain: 4, symptoms: [], note: "A little sore after moving around." },
];

function painTone(pain: number) {
  if (pain >= 8) return "high";
  if (pain >= 5) return "medium";
  return "low";
}

export function Companion() {
  const [view, setView] = useState<View>("overview");
  const dateLabel = "Today";
  const [notes, setNotes] = useState(sampleDischargeNotes);
  const [translation, setTranslation] = useState<RecoveryTranslation | null>(() => getDemoTranslation());
  const [showMedicalBanner, setShowMedicalBanner] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState("");
  const [checkedTasks, setCheckedTasks] = useState<Set<string>>(() => new Set(["day-1-morning"]));
  const [selectedDay, setSelectedDay] = useState(1);
  const [pain, setPain] = useState(3);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [symptomNote, setSymptomNote] = useState("");
  const [logs, setLogs] = useState<SymptomLog[]>(sampleLogs);
  const [showSymptomForm, setShowSymptomForm] = useState(false);
  const [symptomSaved, setSymptomSaved] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  const totalTasks = recoveryDays.reduce((sum, day) => sum + day.tasks.length, 0);
  const completedTasks = checkedTasks.size;
  const progress = Math.round(completedTasks / totalTasks * 100);
  const currentDay = recoveryDays[selectedDay - 1];
  const latestLog = logs[0];
  const lastPain = latestLog?.pain ?? pain;
  const activeSymptoms = selectedSymptoms.length > 0 ? selectedSymptoms : latestLog?.symptoms ?? [];
  const hasCareWarning = activeSymptoms.length > 0;
  const urgentSymptom = activeSymptoms.some((symptom) => emergencySymptoms.includes(symptom));

  const caregiverText = useMemo(() => {
    const recent = logs.slice(0, 3).map((log) => `${log.date}: pain ${log.pain}/10${log.symptoms.length ? `; symptoms: ${log.symptoms.join(", ")}` : ""}${log.note ? `; note: ${log.note}` : ""}`);
    return [
      "RECOVERY CHECK-IN",
      `${dateLabel} · Day ${selectedDay} of 14`,
      `Care-plan checklist: ${completedTasks} of ${totalTasks} items complete`,
      `Most recent pain rating: ${latestLog?.pain ?? "not logged"}/10`,
      `Medication, wound-care, and movement instructions: follow the patient's own discharge paperwork and prescription labels.`,
      "For urgent symptoms, help the patient contact their surgical team. Trouble breathing, chest pain, uncontrolled bleeding, fainting, or sudden confusion: call emergency services.",
      "",
      "RECENT CHECK-INS",
      ...(recent.length ? recent : ["No check-ins recorded."]),
    ].join("\n");
  }, [completedTasks, dateLabel, latestLog?.pain, logs, selectedDay, totalTasks]);

  async function translateNotes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (notes.trim().length < 20) {
      setTranslationError("Add at least 20 characters of discharge instructions.");
      return;
    }
    setTranslationError("");
    setIsTranslating(true);
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: notes.trim() }),
      });
      const result: RecoveryTranslation & { error?: string } = await response.json();
      if (!response.ok || !result.summary || !Array.isArray(result.actions)) {
        throw new Error(result.error ?? "Could not translate these instructions.");
      }
      setTranslation(result);
    } catch (error) {
      setTranslationError(error instanceof Error ? error.message : "Could not translate these instructions.");
    } finally {
      setIsTranslating(false);
    }
  }

  function toggleTask(id: string) {
    setCheckedTasks((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSymptom(symptom: string) {
    setSelectedSymptoms((current) =>
      current.includes(symptom) ? current.filter((item) => item !== symptom) : [...current, symptom],
    );
  }

  function saveSymptomLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date());
    const log: SymptomLog = {
      id: `${Date.now()}`,
      date: `Today · ${date.split(", ").slice(1).join(", ") || date}`,
      pain,
      symptoms: selectedSymptoms,
      note: symptomNote.trim(),
    };
    setLogs((current) => [log, ...current]);
    setSymptomSaved("Check-in saved in this browser session.");
    setShowSymptomForm(false);
    setSymptomNote("");
    setSelectedSymptoms([]);
  }

  async function copyCaregiverSummary() {
    try {
      await navigator.clipboard.writeText(caregiverText);
      setCopyStatus("Caregiver summary copied.");
      window.setTimeout(() => setCopyStatus(""), 2200);
    } catch {
      setCopyStatus("Clipboard access is unavailable in this browser.");
    }
  }

  function openCaregiverView() {
    setView("caregiver");
    setCopyStatus("");
  }

  return (
    <div className="recovery-app">
      <aside className="recovery-sidebar">
        <a className="recovery-brand" href="#" onClick={() => setView("overview")} aria-label="Homeward Recovery home">
          <span className="recovery-brand-icon"><Heart size={19} fill="currentColor" /></span>
          <span>homeward<span>.</span></span>
        </a>
        <div className="patient-card">
          <span className="patient-avatar">JM</span>
          <span className="patient-copy"><strong>Jordan Miller</strong><small>Recovery workspace</small></span>
          <ChevronDown size={15} />
        </div>
        <span className="nav-caption">YOUR RECOVERY</span>
        <nav className="recovery-nav" aria-label="Recovery navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`recovery-nav-item ${view === id ? "active" : ""}`} onClick={() => setView(id)}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {id === "symptoms" && hasCareWarning && <span className="nav-warning-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-care-card">
          <div className="care-card-icon"><Stethoscope size={16} /></div>
          <strong>Your care team comes first.</strong>
          <p>Use your discharge paperwork and contact your surgical team when you have questions.</p>
          <button onClick={openCaregiverView}>Share a check-in <ArrowRight size={13} /></button>
        </div>
        <div className="recovery-sidebar-footer">
          <span className="privacy-lock"><span className="privacy-dot" /> Private demo workspace</span>
          <span className="patient-mini"><span className="patient-avatar small">JM</span><span><strong>Jordan Miller</strong><small>Patient</small></span></span>
        </div>
      </aside>

      <main className="recovery-main">
        <header className="recovery-topbar">
          <div className="topbar-location"><span>Homeward</span><span className="location-sep">/</span><strong>{view === "caregiver" ? "Caregiver summary" : navigation.find((item) => item.id === view)?.label}</strong></div>
          <div className="topbar-right"><span className="secure-label"><ShieldAlert size={14} /> Your privacy matters</span><button className="topbar-avatar" aria-label="Patient profile">JM</button></div>
        </header>

        {showMedicalBanner && <div className="medical-banner" role="note">
          <span className="medical-banner-icon"><AlertTriangle size={17} /></span>
          <p><strong>A gentle reminder: this is not medical advice.</strong> Follow your discharge instructions and prescription labels. If you have an urgent concern, contact your care team.</p>
          <button aria-label="Dismiss reminder" onClick={() => setShowMedicalBanner(false)}><X size={15} /></button>
        </div>}

        <div className="recovery-content">
          {view === "overview" && (
            <section>
              <div className="welcome-heading">
                <div><span className="section-eyebrow">{dateLabel.toUpperCase()}</span><h1>You&apos;re healing, one day at a time.</h1><p>A calm place to keep your home recovery instructions close.</p></div>
                <button className="secondary-button" onClick={openCaregiverView}><Share2 size={15} /> Caregiver summary</button>
              </div>
              {hasCareWarning && <SymptomAlert symptoms={activeSymptoms} urgent={urgentSymptom} onGoToSymptoms={() => setView("symptoms")} />}
              <div className="overview-stats">
                <div className="overview-stat"><span className="stat-icon mint"><CalendarDays size={17} /></span><span className="stat-label">RECOVERY DAY</span><strong>Day {selectedDay}<small> of 14</small></strong><span className="stat-note">Your personal pace matters</span></div>
                <div className="overview-stat"><span className="stat-icon lavender"><ClipboardList size={17} /></span><span className="stat-label">PLAN CHECKLIST</span><strong>{completedTasks}<small> / {totalTasks} complete</small></strong><span className="stat-note">{progress}% checked off this session</span></div>
                <div className="overview-stat"><span className={`stat-icon ${painTone(lastPain)}`}><HeartPulse size={17} /></span><span className="stat-label">LATEST PAIN CHECK-IN</span><strong>{latestLog?.pain ?? "—"}<small> / 10</small></strong><span className="stat-note">{latestLog?.date ?? "No check-in yet"}</span></div>
              </div>
              <div className="overview-grid">
                <div className="surface translator-surface">
                  <div className="surface-heading">
                    <span className="surface-icon rose"><MessageCircle size={17} /></span>
                    <div><span className="section-eyebrow">MAKE IT EASIER TO FOLLOW</span><h2>Understand your discharge notes</h2></div>
                  </div>
                  <p className="surface-intro">Paste your instructions for a plain-language explanation. The built-in demo works without an API key.</p>
                  <form onSubmit={translateNotes} className="translator-form">
                    <label className="sr-only" htmlFor="discharge-notes">Discharge instructions</label>
                    <textarea id="discharge-notes" value={notes} onChange={(event) => { setNotes(event.target.value); setTranslationError(""); }} maxLength={12000} />
                    <div className="translator-controls"><span>{notes.length.toLocaleString()} / 12,000 characters · Avoid including personal identifiers</span><button className="primary-button" disabled={isTranslating || notes.trim().length < 20}>{isTranslating ? <span className="button-spinner" /> : <Sparkles size={15} />}{isTranslating ? "Translating…" : "Explain in plain language"}</button></div>
                    {translationError && <p className="inline-error" role="alert">{translationError}</p>}
                  </form>
                  {translation && <div className="translation-result">
                    <div className="translation-result-head"><span className="result-check"><CheckCircle2 size={15} /></span><strong>In everyday words</strong><span className="demo-badge">{translation.source === "live" ? "AI draft · review with your care team" : "DEMO EXPLANATION"}</span></div>
                    <p className="translation-summary">{translation.summary}</p>
                    <ul>{translation.actions.map((action, index) => <li key={`${index}-${action}`}><span className="action-bullet">{index + 1}</span><span>{action}</span></li>)}</ul>
                    <div className="translation-disclaimer"><HelpCircle size={14} /><span>This does not replace your original instructions. If anything doesn&apos;t match, follow your discharge paperwork and ask your care team.</span></div>
                  </div>}
                </div>
                <div className="surface today-surface">
                  <div className="surface-heading">
                    <span className="surface-icon mint"><Sunrise size={17} /></span>
                    <div><span className="section-eyebrow">A GENTLE CHECK-IN</span><h2>Today, at your pace</h2></div>
                  </div>
                  <p className="today-day-label">DAY {selectedDay} · FOLLOW YOUR OWN CARE PLAN</p>
                  <div className="today-task-list">
                    {currentDay.tasks.slice(0, 4).map((task) => (
                      <label key={task.id} className={`today-task ${checkedTasks.has(task.id) ? "done" : ""}`}>
                        <input type="checkbox" checked={checkedTasks.has(task.id)} onChange={() => toggleTask(task.id)} />
                        <span className="custom-check">{checkedTasks.has(task.id) && <Check size={12} />}</span>
                        <span className="today-task-copy"><strong>{task.time}</strong><small>{task.label}</small></span>
                      </label>
                    ))}
                  </div>
                  <button className="surface-link" onClick={() => setView("plan")}>View all 14 days <ArrowRight size={14} /></button>
                </div>
              </div>
              <section className="red-flags-card">
                <span className="red-flags-icon"><Stethoscope size={17} /></span>
                <div className="red-flags-copy"><span className="section-eyebrow">WHEN TO REACH OUT</span><h2>It&apos;s okay to ask for help.</h2><p>Check your discharge paperwork for the signs your surgical team wants you to watch for.</p></div>
                <div className="red-flag-chips"><span>Fever per your instructions</span><span>Worsening incision changes</span><span>Uncontrolled pain</span></div>
                <button className="surface-link" onClick={() => setView("symptoms")}>Log a symptom <ArrowRight size={14} /></button>
              </section>
              <p className="bottom-medical-note"><ShieldAlert size={13} /> If you have trouble breathing, chest pain, uncontrolled bleeding, fainting, or sudden confusion, call emergency services now.</p>
            </section>
          )}

          {view === "plan" && (
            <section>
              <div className="welcome-heading plan-heading">
                <div><span className="section-eyebrow">YOUR 14-DAY COMPANION</span><h1>A steady rhythm, not a race.</h1><p>A gentle checklist to organize your day. Your clinician&apos;s instructions always come first.</p></div>
                <button className="secondary-button" onClick={() => window.print()}><Printer size={15} /> Print plan</button>
              </div>
              <div className="plan-notice"><span><Pill size={16} /></span><p><strong>Medication reminder:</strong> use the medicine name, dose, and timing printed on your own prescription label. This demo does not fill in or change prescriptions.</p></div>
              <div className="plan-progress-card">
                <div><span className="section-eyebrow">YOUR CHECKLIST PROGRESS</span><strong>{completedTasks} <small>of {totalTasks} items</small></strong></div>
                <div className="progress-meter"><span style={{ width: `${progress}%` }} /></div>
                <span className="progress-percent">{progress}%</span>
              </div>
              <div className="plan-day-tabs" aria-label="Select recovery day">
                {recoveryDays.map((day) => <button key={day.day} className={selectedDay === day.day ? "active" : ""} onClick={() => setSelectedDay(day.day)} aria-label={`Day ${day.day}`}><span>{day.day}</span>{day.day === 1 && <small>NOW</small>}{day.day !== 1 && checkedTasks.has(`day-${day.day}-morning`) && <i />}</button>)}
              </div>
              <div className="day-plan-card">
                <div className="day-plan-heading"><div><span className="section-eyebrow">RECOVERY COMPANION</span><h2>Day {selectedDay} <span>· {currentDay.dateLabel}</span></h2></div><span className="day-status"><span /> Your pace</span></div>
                <div className="timeline-task-list">
                  {currentDay.tasks.map((task, index) => (
                    <label key={task.id} className={`timeline-task ${checkedTasks.has(task.id) ? "complete" : ""}`}>
                      <input type="checkbox" checked={checkedTasks.has(task.id)} onChange={() => toggleTask(task.id)} />
                      <span className="timeline-marker">{checkedTasks.has(task.id) ? <Check size={13} /> : index + 1}</span>
                      <span className="timeline-task-content"><span className="task-time">{task.time === "Morning" ? <Sunrise size={13} /> : task.time === "Evening" ? <Sunset size={13} /> : <Clock3 size={13} />}{task.time}</span><strong>{task.label}</strong></span>
                      <span className="task-check-state">{checkedTasks.has(task.id) ? "Done" : "Mark done"}</span>
                    </label>
                  ))}
                </div>
                <div className="day-plan-footer"><span><Heart size={13} /> Rest is part of recovery.</span><span>Follow your discharge paperwork if it differs.</span></div>
              </div>
              <div className="plan-nav-buttons"><button className="secondary-button" disabled={selectedDay <= 1} onClick={() => setSelectedDay((day) => Math.max(1, day - 1))}>Previous day</button><button className="primary-button" disabled={selectedDay >= 14} onClick={() => setSelectedDay((day) => Math.min(14, day + 1))}>Next day <ArrowRight size={14} /></button></div>
            </section>
          )}

          {view === "symptoms" && (
            <section>
              <div className="welcome-heading">
                <div><span className="section-eyebrow">NOTICE, RECORD, REACH OUT</span><h1>How are you feeling?</h1><p>A simple check-in can help you share what you&apos;re noticing with your care team.</p></div>
                <button className="primary-button" onClick={() => { setShowSymptomForm((show) => !show); setSymptomSaved(""); }}><Plus size={15} /> Log a check-in</button>
              </div>
              {hasCareWarning && <SymptomAlert symptoms={activeSymptoms} urgent={urgentSymptom} onGoToSymptoms={() => setShowSymptomForm(true)} />}
              {symptomSaved && <p className="saved-message" role="status"><CheckCircle2 size={15} /> {symptomSaved}</p>}
              <div className="symptoms-grid">
                <div className="surface symptom-intro">
                  <span className="surface-icon rose"><Activity size={17} /></span><span className="section-eyebrow">YOUR LATEST CHECK-IN</span>
                  {latestLog ? <><div className={`pain-reading ${painTone(latestLog.pain)}`}><strong>{latestLog.pain}</strong><span>/10 pain rating</span></div><p>{latestLog.date}</p>{latestLog.note && <blockquote>“{latestLog.note}”</blockquote>}</> : <p>No check-ins yet. Log how you&apos;re feeling to start a record for this session.</p>}
                  {latestLog?.symptoms.length ? <div className="logged-flags">{latestLog.symptoms.map((item) => <span key={item}><AlertCircle size={12} /> {item}</span>)}</div> : <div className="feeling-calm"><Heart size={15} /> No warning symptoms included in this check-in.</div>}
                  <div className="pain-context"><HelpCircle size={14} /><span>A pain score is only one part of the picture. Contact your care team if pain is worsening, uncontrolled, or concerning to you.</span></div>
                </div>
                <div className="surface red-flag-guide">
                  <span className="surface-icon amber"><Stethoscope size={17} /></span><span className="section-eyebrow">KNOW WHEN TO REACH OUT</span><h2>Follow your care team&apos;s guidance.</h2><p>These are examples of symptoms commonly listed on discharge paperwork. Your instructions may be different.</p>
                  <ul>{warningSymptoms.map((item) => <li key={item}><span><AlertCircle size={14} /></span>{item}</li>)}</ul>
                  <div className="emergency-callout"><span><ShieldAlert size={16} /></span><p><strong>Emergency symptoms?</strong> Trouble breathing, chest pain, uncontrolled bleeding, fainting, or sudden confusion: call emergency services now.</p></div>
                </div>
              </div>
              {showSymptomForm && <form className="surface symptom-form" onSubmit={saveSymptomLog}>
                <div className="form-title-row"><div><span className="section-eyebrow">PRIVATE SESSION CHECK-IN</span><h2>What would you like to note?</h2></div><button type="button" className="close-form" aria-label="Close form" onClick={() => setShowSymptomForm(false)}><X size={17} /></button></div>
                <label className="pain-control-label" htmlFor="pain-level">Pain level right now <strong>{pain} / 10</strong></label>
                <div className="pain-scale"><span>0 · No pain</span><input id="pain-level" type="range" min="0" max="10" value={pain} onChange={(event) => setPain(Number(event.target.value))} /><span>10 · Worst</span></div>
                <fieldset className="symptom-fieldset"><legend>Select any signs you&apos;re noticing</legend><p className="symptom-group-label">Contact your surgical team promptly</p><div className="symptom-options">{warningSymptoms.map((item) => <label key={item} className={selectedSymptoms.includes(item) ? "checked" : ""}><input type="checkbox" checked={selectedSymptoms.includes(item)} onChange={() => toggleSymptom(item)} /><span className="custom-check">{selectedSymptoms.includes(item) && <Check size={12} />}</span>{item}</label>)}</div><p className="symptom-group-label urgent-label">Emergency signs — call emergency services now</p><div className="symptom-options emergency-options">{emergencySymptoms.map((item) => <label key={item} className={selectedSymptoms.includes(item) ? "checked" : ""}><input type="checkbox" checked={selectedSymptoms.includes(item)} onChange={() => toggleSymptom(item)} /><span className="custom-check">{selectedSymptoms.includes(item) && <Check size={12} />}</span>{item}</label>)}</div></fieldset>
                <label className="note-label" htmlFor="symptom-note">Anything else you&apos;d like to remember? <span>Optional</span></label><textarea id="symptom-note" value={symptomNote} onChange={(event) => setSymptomNote(event.target.value)} maxLength={500} placeholder="A short note for you or your care team…" />
                <div className="form-bottom"><span>Saved in this browser session only. Not monitored by a clinician.</span><button className="primary-button" type="submit"><Check size={15} /> Save check-in</button></div>
                {selectedSymptoms.length > 0 && <div className="form-warning" role="status"><AlertTriangle size={15} /><span>Contact your surgical team promptly about these symptoms. If you have trouble breathing, chest pain, uncontrolled bleeding, fainting, or sudden confusion, call emergency services now.</span></div>}
              </form>}
              <div className="surface symptom-history"><div className="surface-heading"><span className="surface-icon mint"><CalendarDays size={17} /></span><div><span className="section-eyebrow">YOUR SESSION NOTES</span><h2>Recent check-ins</h2></div></div>{logs.length ? <div className="log-list">{logs.map((log) => <div className="log-row" key={log.id}><span className={`log-pain ${painTone(log.pain)}`}>{log.pain}</span><span className="log-content"><strong>{log.date}</strong><small>{log.symptoms.length ? log.symptoms.join(" · ") : "No warning signs selected"}{log.note ? ` · ${log.note}` : ""}</small></span><ChevronDown size={15} /></div>)}</div> : <p className="empty-logs">Your check-ins will appear here.</p>}</div>
            </section>
          )}

          {view === "caregiver" && (
            <section className="caregiver-view">
              <div className="welcome-heading">
                <div><span className="section-eyebrow">READ-ONLY SHARING VIEW</span><h1>A little support goes a long way.</h1><p>A quick summary to help a trusted caregiver check in. Share only what feels comfortable.</p></div>
                <button className="secondary-button" onClick={copyCaregiverSummary}><Share2 size={15} /> Copy summary</button>
              </div>
              {copyStatus && <p className="saved-message" role="status"><CheckCircle2 size={15} /> {copyStatus}</p>}
              <div className="caregiver-hero surface"><div className="caregiver-avatar-large"><Heart size={24} /></div>              <div><span className="section-eyebrow">RECOVERY CHECK-IN</span><h2>Jordan&apos;s home recovery</h2><p>{dateLabel} · Day {selectedDay} of 14</p></div><span className="read-only-badge"><UserRound size={13} /> CAREGIVER SUMMARY</span></div>
              <div className="caregiver-metrics"><div className="surface caregiver-metric"><span className="stat-icon mint"><ClipboardList size={17} /></span><span className="stat-label">PLAN CHECKLIST</span><strong>{completedTasks} / {totalTasks}</strong><small>items marked complete in this session</small></div><div className="surface caregiver-metric"><span className={`stat-icon ${painTone(lastPain)}`}><HeartPulse size={17} /></span><span className="stat-label">LATEST PAIN RATING</span><strong>{latestLog?.pain ?? "—"} / 10</strong><small>{latestLog?.date ?? "No check-in recorded"}</small></div><div className="surface caregiver-metric"><span className="stat-icon lavender"><Activity size={17} /></span><span className="stat-label">RECENT CHECK-INS</span><strong>{logs.length}</strong><small>notes recorded in this session</small></div></div>
              <div className="caregiver-columns"><div className="surface"><span className="section-eyebrow">HOW YOU CAN HELP</span><h2>Offer support, not pressure.</h2><ul className="care-tips"><li><CheckCircle2 size={15} /> Ask what would make today easier.</li><li><CheckCircle2 size={15} /> Help with meals, errands, or a quiet place to rest.</li><li><CheckCircle2 size={15} /> Support the patient in following their own discharge paperwork.</li><li><CheckCircle2 size={15} /> If there is a concern, help them contact their surgical team.</li></ul></div><div className="surface caregiver-logs"><span className="section-eyebrow">RECENT NOTES</span><h2>Check-ins this session</h2>{logs.slice(0, 4).map((log) => <div className="caregiver-log" key={log.id}><span className={`log-pain ${painTone(log.pain)}`}>{log.pain}</span><span><strong>{log.date}</strong><small>{log.symptoms.length ? log.symptoms.join(", ") : log.note || "No warning signs noted"}</small></span></div>)}{logs.length === 0 && <p className="empty-logs">No check-ins have been logged.</p>}</div></div>
              <div className="caregiver-disclaimer"><ShieldAlert size={15} /><p><strong>Caregiver note:</strong> This summary is not monitored and is not medical guidance. For urgent symptoms, follow the discharge paperwork and contact the care team. Trouble breathing, chest pain, uncontrolled bleeding, fainting, or sudden confusion: call emergency services.</p></div>
              <button className="back-to-recovery" onClick={() => setView("overview")}>Back to recovery home <ArrowRight size={14} /></button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function SymptomAlert({ symptoms, urgent, onGoToSymptoms }: { symptoms: string[]; urgent: boolean; onGoToSymptoms: () => void }) {
  return (
    <div className={`symptom-alert ${urgent ? "urgent" : ""}`} role="alert">
      <span className="alert-shape">{urgent ? <ShieldAlert size={18} /> : <AlertTriangle size={18} />}</span>
      <div><strong>{urgent ? "Emergency symptoms selected" : "You marked a symptom to discuss"}</strong><p>{urgent ? "Call emergency services now for trouble breathing, chest pain, uncontrolled bleeding, fainting, or sudden confusion." : "Please contact your surgical team promptly and follow your discharge instructions."}</p><small>{symptoms.join(" · ")}</small></div>
      {!urgent && <button className="alert-review-button" onClick={onGoToSymptoms}>Review <ArrowRight size={13} /></button>}
    </div>
  );
}
