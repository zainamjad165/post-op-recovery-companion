export type RecoveryDay = {
  day: number;
  dateLabel: string;
  tasks: { id: string; time: "Morning" | "Afternoon" | "Evening"; label: string }[];
};

export type SymptomLog = {
  id: string;
  date: string;
  pain: number;
  symptoms: string[];
  note: string;
};

export type RecoveryTranslation = {
  summary: string;
  actions: string[];
  source: "demo" | "live";
};

export const sampleDischargeNotes = `After your procedure, rest at home and take only the medicines listed on your prescription labels. Keep your incision clean and dry; change the dressing as your care team showed you. Take short, gentle walks as tolerated, and do not lift heavy items until your follow-up appointment. Call your surgeon if you develop a fever, increasing redness or drainage at the incision, or pain that is getting worse. If you have trouble breathing, chest pain, or uncontrolled bleeding, call emergency services.`;

export const recoveryDays: RecoveryDay[] = Array.from({ length: 14 }, (_, index) => {
  const day = index + 1;
  return {
    day,
    dateLabel: day === 1 ? "Today" : `Day ${day}`,
    tasks: [
      { id: `day-${day}-morning`, time: "Morning", label: "Take your prescribed morning medicine(s), following the prescription label." },
      { id: `day-${day}-afternoon`, time: "Afternoon", label: "Take your prescribed afternoon medicine(s), if listed on your label." },
      { id: `day-${day}-evening`, time: "Evening", label: "Take your prescribed evening medicine(s), if listed on your label." },
      { id: `day-${day}-wound`, time: "Morning", label: "Check or care for your incision only as your discharge team instructed." },
      { id: `day-${day}-mobility`, time: "Afternoon", label: "Follow your care team's movement plan. Walk only if you were cleared to do so." },
    ],
  };
});

export const warningSymptoms = [
  "Fever at or above the threshold in my discharge instructions",
  "Increasing redness, warmth, swelling, or drainage around the incision",
  "Pain getting worse or not controlled by the prescribed plan",
  "New symptom that worries me",
];

export const emergencySymptoms = [
  "Trouble breathing",
  "Chest pain",
  "Uncontrolled bleeding",
  "Fainting or sudden confusion",
];

export function getDemoTranslation(notes = ""): RecoveryTranslation {
  const normalized = notes.toLowerCase();
  const actions: string[] = [];

  if (/prescription|medication|medicine|tablet|dose|take .*medicine/.test(normalized)) {
    actions.push(
      "Follow the directions on your own prescription labels. This demo does not fill in medicine names, doses, or times.",
    );
  }
  if (/incision|wound|dressing|bandage|stitches/.test(normalized)) {
    actions.push(
      "For your incision or dressing, use only the care steps your surgical team gave you. Ask them if a step is unclear.",
    );
  }
  if (/walk|walking|lift|lifting|activity|exercise|rest/.test(normalized)) {
    actions.push(
      "Follow the activity limits in your discharge paperwork. Do not add walking, exercise, or lifting beyond what your team cleared.",
    );
  }
  if (/follow.?up|appointment|surgeon|call|contact/.test(normalized)) {
    actions.push(
      "Keep the follow-up plan in your paperwork and contact your surgical team with questions or concerns.",
    );
  }
  if (/fever|redness|drainage|swelling|pain|bleeding/.test(normalized)) {
    actions.push(
      "Your note mentions symptoms to watch for. Use the exact thresholds and contact steps in your discharge paperwork.",
    );
  }
  if (actions.length === 0) {
    actions.push(
      "Keep your original discharge paperwork nearby and follow the instructions from your surgical team.",
      "If a medicine, activity limit, or care step is unclear, ask your pharmacist or care team before changing anything.",
    );
  }

  return {
    summary:
      "This demo explanation highlights topics mentioned in your note. It does not interpret doses or create care instructions. Your original discharge paperwork and prescription labels are the source of truth.",
    actions,
    source: "demo",
  };
}
