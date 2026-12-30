export let formatDateTime = (e) =>
    e
      ? new Date(e).toLocaleString("es-AR", {
          dateStyle: "short",
          timeStyle: "short",
        })
      : "—";
export async function fetchJson(e, t) {
  let i = await fetch(e, {
      signal: t,
      cache: "no-store",
    }),
    n = await i.json();
  if (!i.ok) throw Error(n.error || "No se pudieron cargar los datos");
  return n;
}
