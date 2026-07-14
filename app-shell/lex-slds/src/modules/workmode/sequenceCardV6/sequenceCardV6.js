import { LightningElement, api } from "lwc";

const CHANNEL_TO_ICON = {
  Email: "utility:email",
  Call: "utility:call",
  LinkedIn: "utility:socialshare",
  SMS: "utility:sms",
  WhatsApp: "utility:chat"
};

// Keep in sync with figmaPriorityListV6 SEQUENCE_STEPS_BY_ID.
const SEQUENCE_STEPS_BY_ID = {
  o1: ["Email", "Email", "Call", "Email"],
  o2: ["LinkedIn", "Email", "Call"],
  o3: ["Email", "Call", "Call", "Email"],
  o4: ["Email", "Call", "Email", "LinkedIn"],
  o5: ["Email", "Call", "Email", "Call"],
  o9: ["Email", "Email", "Call", "Email", "Call"],
  o6: ["Email", "Call", "Email", "LinkedIn", "Email"],
  o10: ["Email", "Call", "Email"],
  o11: ["Email", "Email", "Email", "Call", "Email"],
  o7: ["Email", "SMS", "Email"],
  o8: ["WhatsApp", "Email", "Email"],
  o12: ["LinkedIn", "Email", "Email", "Call"],
  o13: ["Email", "Call", "Email", "Call", "Email"],
  o14: ["LinkedIn", "Email", "Email", "Call"],
  o15: ["Email", "Call", "Email", "Email", "LinkedIn", "Call"],
  o16: ["Email", "Call", "Email", "LinkedIn", "Email"]
};

const FALLBACK_STEP_CHANNELS = [
  "Email",
  "Call",
  "LinkedIn",
  "Email",
  "Call"
];

export default class SequenceCardV6 extends LightningElement {
  @api selection;

  get cadence() {
    return this.selection?.cadence || null;
  }

  get hasCadence() {
    return !!this.cadence;
  }

  get cadenceName() {
    return this.cadence?.name || "";
  }

  get steps() {
    const c = this.cadence;
    if (!c) return [];
    const total = Math.max(Number(c.totalSteps) || 0, 0);
    const current = Math.max(Number(c.step) || 0, 0);
    const channels =
      (this.selection && SEQUENCE_STEPS_BY_ID[this.selection.id]) ||
      FALLBACK_STEP_CHANNELS;
    const out = [];
    for (let i = 0; i < total; i += 1) {
      const channel =
        channels[i] || channels[channels.length - 1] || "Email";
      const icon = CHANNEL_TO_ICON[channel] || "utility:email";
      const isCurrent = i + 1 === current;
      const isDone = i + 1 < current;
      const isPending = i + 1 > current;
      let cls = "step";
      if (isCurrent) cls += " step-current";
      else if (isDone) cls += " step-done";
      else if (isPending) cls += " step-pending";
      out.push({
        id: `step-${i + 1}`,
        icon,
        className: cls,
        label: `Step ${i + 1} of ${total} · ${channel}`
      });
    }
    return out;
  }
}