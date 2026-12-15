import * as T from "three";

// Span, leading edge, chord and vertical offset in cabin metres.
const sections = [
  [1.55, 5.65, 5.9, -0.48],
  [3.1, 6.22, 4.78, -0.32],
  [5.8, 7.42, 3.55, -0.14],
  [10.4, 9.63, 2.53, 0.2],
  [14.8, 11.73, 1.5, 0.68],
  [16.35, 12.5, 0.92, 0.94],
  [16.69, 12.71, 0.78, 1.13],
  [16.97, 12.97, 0.66, 1.59],
  [17.27, 13.44, 0.33, 2.43],
];

function panelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 512;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#c8ced0";
  c.fillRect(0, 0, 2048, 512);
  const line = (
    x: number,
    y: number,
    X: number,
    Y: number,
    color: string,
    width = 1,
  ) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };
  // Four spoiler panels, segmented flaps and an outboard aileron.
  for (const [l, r] of [
    [105, 390],
    [397, 710],
    [718, 1045],
    [1053, 1315],
  ]) {
    c.fillStyle = "#c2c9cb";
    c.beginPath();
    c.moveTo(l, 246);
    c.lineTo(r, 237);
    c.lineTo(r - 6, 343);
    c.lineTo(l - 5, 349);
    c.closePath();
    c.fill();
    c.strokeStyle = "#747f83";
    c.lineWidth = 2;
    c.stroke();
  }
  line(35, 358, 1350, 345, "#737e84", 3);
  line(1350, 345, 1980, 383, "#737e84", 2);
  for (const x of [120, 382, 709, 1046, 1350, 1650, 1910]) {
    line(x, 50, x + 3, 222, "#a8b1b3");
    line(x, 355, x - 7, 511, "#8b979a", 2);
    for (let y = 60; y < 218; y += 14) {
      c.fillStyle = "#9ba6a8";
      c.fillRect(x + 6, y, 2, 2);
    }
  }
  line(0, 52, 2048, 70, "#939ea2", 2);
  // Narrow walkway limit on the inboard skin.
  line(0, 210, 530, 184, "#838e90", 3);
  line(530, 184, 550, 325, "#838e90", 3);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function geometry() {
  const pos: number[] = [],
    uv: number[] = [],
    index: number[] = [];
  const steps = 36,
    ring = 2 * steps;
  const geo = new T.BufferGeometry();
  for (let i = 0; i < sections.length; i++) {
    const [x, z, chord, y] = sections[i];
    const bend =
      i >= 5
        ? Math.atan2(
            sections[i][3] - sections[i - 1][3],
            x - sections[i - 1][0],
          )
        : 0;
    for (let j = 0; j < ring; j++) {
      const theta = (j * Math.PI) / steps,
        t = (1 - Math.cos(theta)) / 2;
      // Closed airfoil: rounded nose, subtly cambered upper surface and thin trailing edge.
      const half =
        5 *
        0.115 *
        (0.2969 * Math.sqrt(t) -
          0.126 * t -
          0.3516 * t * t +
          0.2843 * t ** 3 -
          0.1036 * t ** 4);
      const rise =
        chord * (0.016 * Math.sin(Math.PI * t) + (j <= steps ? 1 : -1) * half);
      pos.push(
        x - rise * Math.sin(bend),
        y + rise * Math.cos(bend),
        z + chord * t,
      );
      uv.push(Math.min(1, (x - 1.55) / (16.35 - 1.55)), 1 - t);
    }
  }
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j,
        b = i * ring + ((j + 1) % ring);
      geo.addGroup(
        index.length,
        6,
        i >= 5 ? 2 : j <= 6 || j >= ring - 6 ? 1 : 0,
      );
      index.push(a, b, b + ring, a, b + ring, a + ring);
    }
  }
  const tip = (sections.length - 1) * ring;
  geo.addGroup(index.length, (ring - 2) * 3, 2);
  for (let j = 1; j < ring - 1; j++) index.push(tip, tip + j, tip + j + 1);
  // Group by finish so the whole wing takes just three draw calls.
  const grouped: number[] = [];
  const groups = geo.groups.slice();
  geo.clearGroups();
  for (let m = 0; m < 3; m++) {
    const start = grouped.length;
    for (const g of groups)
      if (g.materialIndex === m)
        grouped.push(...index.slice(g.start, g.start + g.count));
    geo.addGroup(start, grouped.length - start, m);
  }
  geo.setIndex(grouped);
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

export function addWings(scene: T.Scene) {
  const geo = geometry(),
    finishes = [
      new T.MeshStandardMaterial({
        map: panelTexture(),
        roughness: 0.55,
        metalness: 0.12,
      }),
      new T.MeshStandardMaterial({
        color: "#d8e0e1",
        roughness: 0.31,
        metalness: 0.23,
      }),
      new T.MeshStandardMaterial({
        color: "#17655f",
        roughness: 0.42,
        metalness: 0.09,
      }),
    ];
  const pod = new T.SphereGeometry(1, 16, 10);
  for (const side of [-1, 1]) {
    const group = new T.Group();
    group.scale.x = side;
    group.add(new T.Mesh(geo, finishes));
    for (const [x, y, z] of [
      [4.5, -0.39, 10.64],
      [7.8, -0.13, 11.05],
      [11.6, 0.19, 12.0],
    ]) {
      const fairing = new T.Mesh(pod, finishes[1]);
      fairing.position.set(x, y, z);
      fairing.scale.set(0.14, 0.16, 0.88);
      group.add(fairing);
    }
    scene.add(group);
  }
}
