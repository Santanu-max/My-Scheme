/* =========================================================
   APPLICATION MODE (ONLINE / OFFLINE)

   Each "application_process" text in the dataset starts its
   blocks with a marker such as [Online], [Offline] or
   [Online - via CSC]. The separate "application_type" column
   does not always agree with those markers (for example a scheme
   marked ONLINE whose only process is [Offline]).

   The markers are what the "How to apply" section shows, so they
   decide the tag:

   - only [Online] blocks            -> ONLINE
   - only [Offline] blocks           -> OFFLINE
   - both kinds of blocks            -> ONLINE (can be applied online)
   - no markers                      -> keep the dataset value
========================================================= */

const MARKER = /\[\s*(online|offline)[^\]]*\]/gi;

export function getApplicationModes(applicationText) {
  const modes = { online: false, offline: false };

  for (const match of String(applicationText || "").matchAll(MARKER)) {
    modes[match[1].toLowerCase()] = true;
  }

  return modes;
}

export function resolveApplicationMode(applicationText, rawType) {
  const type = String(rawType || "").toUpperCase();
  const fallback = ["ONLINE", "OFFLINE"].includes(type) ? type : "UNKNOWN";

  const { online, offline } = getApplicationModes(applicationText);

  if (online && !offline) return "ONLINE";
  if (offline && !online) return "OFFLINE";
  if (online && offline) return "ONLINE";

  return fallback;
}

export default resolveApplicationMode;