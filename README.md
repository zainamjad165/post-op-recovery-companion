# Homeward — Post-Op Recovery Companion

Homeward is a patient-friendly demo for organizing discharge instructions, a 14-day recovery checklist, symptom notes, and a caregiver-ready summary. It works locally without an API key.

## Features

- **Discharge translator:** Preloaded sample instructions and a plain-language demo explanation. An optional OpenAI-compatible server-side adapter can translate pasted notes.
- **14-day checklist:** Track morning, afternoon, and evening prescription-label reminders, incision care, and movement instructions. The actions are general prompts; use the patient's own discharge plan.
- **Symptom check-ins:** Record a 0–10 pain rating, warning symptoms, and an optional note. High concern symptoms prompt a clear contact-care-team reminder; emergency symptoms display an emergency-services message.
- **Caregiver summary:** A read-only view of current checklist progress and session notes, with a copy-to-share action.
- **Safety and privacy:** Persistent medical disclaimer and clear reminders that the app is not monitored or a substitute for clinical care. Demo state stays in browser memory and resets when reloaded.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If another app is already using that port, Next.js will choose another available port and print the local URL.

## Verify

```bash
npm run lint
npm run build
```

## Optional AI configuration

Copy `.env.example` to `.env.local` and set `AI_API_KEY` for an OpenAI-compatible chat-completions endpoint. `AI_BASE_URL` and `AI_MODEL` are configurable. Without a key, `/api/translate` returns a built-in demo explanation. The key stays on the server.

## Important safety notice

This MVP is not a medical device, clinical record, diagnostic service, or substitute for instructions from a surgeon, pharmacist, or other qualified clinician. Do not rely on it to determine medication names, doses, timing, activity limits, or wound-care treatment. Follow the original prescription labels and discharge paperwork; ask the care team when unclear. Emergency symptoms such as trouble breathing, chest pain, uncontrolled bleeding, fainting, or sudden confusion require emergency services. The app does not monitor submissions or contact a clinician.

Do not paste personal identifiers or sensitive patient information into an unconfigured or third-party AI service. A real patient deployment would require clinical review, privacy/security controls, authentication, and compliant storage and operations.
