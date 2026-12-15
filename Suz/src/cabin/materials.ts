import * as T from "three";
function texture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function moldedPlastic() {
  const t = texture(256, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 64, 256);
    g.addColorStop(0, "#faf6ed");
    g.addColorStop(0.23, "#edeae4");
    g.addColorStop(0.78, "#d9dad2");
    g.addColorStop(1, "#bcbfb9");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    let seed = 3255;
    for (let i = 0; i < 22000; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const x = seed & 255,
        y = (seed >>> 16) & 255;
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,.14)" : "rgba(43,53,46,.11)";
      ctx.fillRect(x, y, 1, 1);
    }
  });
  return new T.MeshStandardMaterial({
    map: t,
    bumpMap: t,
    bumpScale: 0.001,
    roughness: 0.56,
  });
}
export function textile() {
  const t = texture(256, 256, (ctx) => {
    ctx.fillStyle = "#174451";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      for (let x = 0; x < 256; x += 3) {
        const a = ((x * 13 + y * 37) % 17) / 100;
        ctx.fillStyle = "rgba(182,209,204," + a + ")";
        ctx.fillRect(x + ((y >> 1) % 2), y, 2, 1);
      }
    }
    for (let y = 0; y < 256; y += 16)
      for (let x = 0; x < 256; x += 16) {
        ctx.fillStyle = "#51727a";
        ctx.fillRect(x + ((y / 16) % 2) * 7, y, 2, 2);
      }
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,.18)");
    g.addColorStop(0.15, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,11,18,.24)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });
  return new T.MeshStandardMaterial({
    map: t,
    bumpMap: t,
    bumpScale: 0.0018,
    roughness: 0.93,
  });
}
export function seatLabel() {
  const t = texture(512, 128, (c) => {
    c.fillStyle = "#dedfd6";
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = "#374b4b";
    c.font = "bold 25px Arial";
    c.textAlign = "center";
    c.fillText("süz   /   CABIN", 256, 45);
    c.font = "18px Arial";
    c.fillText("FASTEN SEAT BELT WHILE SEATED", 256, 81);
    c.fillRect(64, 100, 384, 2);
  });
  return new T.MeshStandardMaterial({ map: t, roughness: 0.72 });
}
export function cardPrint() {
  const t = texture(512, 256, (c) => {
    c.fillStyle = "#f6f1d7";
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#113b42";
    c.fillRect(0, 0, 512, 85);
    c.fillStyle = "#d2f48e";
    c.font = "bold 38px Arial";
    c.fillText("süz", 20, 57);
    c.font = "bold 23px Arial";
    c.fillText("A320  /  SAFETY", 173, 52);
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = "#83928a";
      c.strokeRect(19 + 123 * i, 109, 108, 95);
      c.fillStyle = "#466a6a";
      c.fillRect(34 + i * 123, 132, 68, 4);
      c.fillRect(34 + i * 123, 150, 49, 4);
    }
  });
  return new T.MeshStandardMaterial({ map: t, roughness: 0.85 });
}
