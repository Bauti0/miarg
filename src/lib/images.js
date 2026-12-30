export function resizeImageToJpeg(e, t = 1200, i = 1200) {
  return new Promise((n, o) => {
    let r = () => o(Error("No se pudo abrir la imagen. Elegí una foto en formato PNG, JPEG o WebP.")),
      a = new Image();
    ((a.onload = () => {
      try {
        let { naturalWidth: e, naturalHeight: o } = a;
        if (!e || !o) return void r();
        (e > t && ((o *= t / e), (e = t)), o > i && ((e *= i / o), (o = i)));
        let s = document.createElement("canvas");
        ((s.width = Math.max(1, Math.round(e))), (s.height = Math.max(1, Math.round(o))));
        let l = s.getContext("2d");
        if (!l) return void r();
        ((l.fillStyle = "#fff"),
          l.fillRect(0, 0, s.width, s.height),
          l.drawImage(a, 0, 0, s.width, s.height));
        let d = s.toDataURL("image/jpeg", 0.92);
        if (!d.startsWith("data:image/jpeg;base64,")) return void r();
        n(d);
      } catch {
        r();
      }
    }),
      (a.onerror = r),
      (a.src = e));
  });
}
export async function imageUrlToDataUrl(e) {
  if (e.startsWith("data:")) return e;
  let t = await fetch(e);
  if (!t.ok) throw Error("No se pudo descargar la imagen");
  let i = await t.blob();
  return new Promise((e, t) => {
    let n = new FileReader();
    ((n.onload = () =>
      "string" == typeof n.result ? e(n.result) : t(Error("Formato de imagen inválido"))),
      (n.onerror = () => t(Error("No se pudo leer la imagen"))),
      n.readAsDataURL(i));
  });
}
export async function removeBackground(e) {
  let t = await imageUrlToDataUrl(e),
    i = await fetch("/api/remove-bg", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: t,
      }),
    });
  if (!i.ok) throw Error((await i.json()).error || "Error al eliminar el fondo");
  return (await i.json()).image;
}
