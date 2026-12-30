export let orderMemory = new Map();
export function getSessionItem(e) {
  try {
    return sessionStorage.getItem(e) ?? orderMemory.get(e) ?? null;
  } catch {
    return orderMemory.get(e) ?? null;
  }
}
export function setSessionItem(e, t) {
  null === t ? orderMemory.delete(e) : orderMemory.set(e, t);
  try {
    null === t ? sessionStorage.removeItem(e) : sessionStorage.setItem(e, t);
  } catch {}
}
export function saveOrder(e, t, i) {
  (setSessionItem(`miarg-order:${e}`, t), i && setSessionItem(`miarg-order-pack:${e}:${i}`, t));
}
export function getOrder(e) {
  return getSessionItem(`miarg-order:${e}`);
}
export function isOrderResolved(e, t) {
  return (
    (!e || t.orderId === e) &&
    (true === t.success ||
      ["checkout_closed", "manual_review", "refunded", "charged_back", "partial_refund_review"].includes(
        t.status ?? "",
      ))
  );
}
export function clearOrder(e, t, i) {
  if (t) {
    for (let n of (getOrder(e) === t && setSessionItem(`miarg-order:${e}`, null), i ? [i] : ["1", "5"]))
      (i || getSessionItem(`miarg-order-pack:${e}:${n}`) === t) &&
        (setSessionItem(`miarg-order-pack:${e}:${n}`, null),
        setSessionItem(`miarg-checkout:${e}:${n}`, null));
  }
}
