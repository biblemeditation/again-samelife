// Operator settings. Fill campaign fields to show them on the ending and share card; blank = hidden.
/* global __SAME_DAY_TARGET__ */
export const CONFIG = {
  campaign: { name: '', url: '', hashtag: '' },
  // Chapter 1 barrier kiosk: buttons are announced only as "버튼" (a real-world barrier).
  // Set to false if the publisher needs formal web-accessibility certification.
  intentionalBarrierLabels: true,
  target: typeof __SAME_DAY_TARGET__ !== 'undefined' ? __SAME_DAY_TARGET__ : 'standalone',
};
