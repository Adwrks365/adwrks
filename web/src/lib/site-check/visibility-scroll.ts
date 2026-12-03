/** Scroll targets for the visibility check flow (phrase confirm → running → report). */

const CONFIRM_ID = "site-check-visibility-confirm";
const RUNNING_ID = "site-check-visibility-running";
const REPORT_ID = "site-check-visibility-report";

function scrollToId(id: string, behavior: ScrollBehavior) {
  if (typeof document === "undefined") return;
  document.getElementById(id)?.scrollIntoView({ behavior, block: "start" });
}

/** After the initial site scan — phrase confirm card (details + queries). */
export function scrollToVisibilityConfirm() {
  scrollToId(CONFIRM_ID, "smooth");
}

/** After „בדקו את הביטויים האלה” — start of the step list and timer (instant so the block is in view). */
export function scrollToVisibilityRunning() {
  scrollToId(RUNNING_ID, "auto");
}

/** When the visibility check finishes — top of the numbered report. */
export function scrollToVisibilityReport() {
  scrollToId(REPORT_ID, "smooth");
}