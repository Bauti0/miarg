export function formatDniNumber(e) {
  return e.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
export function formatDniDate(e) {
  if (!e) return "-";
  let [t, i, n] = e.split("-"),
    o = parseInt(i) - 1;
  return `${parseInt(n)} ${MONTHS_ES[o]}/ ${MONTHS_EN[o]} ${t}`;
}
export function formatDniExpiry(e) {
  if (!e) return "-";
  let [t, i, n] = e.split("-"),
    o = parseInt(i) - 1;
  return `${parseInt(n)} ${MONTHS_ES[o]}/ ${MONTHS_EN[o]} ${parseInt(t) + 15}`;
}
export const FONT_STACK =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
export const MONTHS_ES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
export const MONTHS_EN = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
