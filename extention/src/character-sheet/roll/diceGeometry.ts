export type Vec3 = [number, number, number];
export type DiceMesh = { vertices: Vec3[]; faces: number[][] };
export const dot = (a: Vec3, b: Vec3) =>
  a.reduce((sum, value, i) => sum + value * b[i], 0);
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (v: Vec3): Vec3 =>
  v.map((n) => n / Math.hypot(...v)) as Vec3;
export const center = (points: Vec3[]): Vec3 =>
  [0, 1, 2].map(
    (i) => points.reduce((s, v) => s + v[i], 0) / points.length,
  ) as Vec3;
const subtract = (a: Vec3, b: Vec3): Vec3 => a.map((n, i) => n - b[i]) as Vec3;

function orient(mesh: DiceMesh): DiceMesh {
  return {
    ...mesh,
    vertices: mesh.vertices.map(unit),
    faces: mesh.faces.map((face) => {
      const points = face.map((i) => mesh.vertices[i]);
      return dot(
        cross(subtract(points[1], points[0]), subtract(points[2], points[0])),
        center(points),
      ) > 0
        ? face
        : [...face].reverse();
    }),
  };
}
const cube = orient({
  vertices: [
    [-1, -1, -1],
    [1, -1, -1],
    [1, 1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
    [1, -1, 1],
    [1, 1, 1],
    [-1, 1, 1],
  ],
  faces: [
    [4, 5, 6, 7],
    [0, 3, 2, 1],
    [0, 1, 5, 4],
    [3, 7, 6, 2],
    [1, 2, 6, 5],
    [0, 4, 7, 3],
  ],
});

function dodecahedron(): DiceMesh {
  const phi = (1 + Math.sqrt(5)) / 2;
  const ico: Vec3[] = [];
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      ico.push([0, a, b * phi], [a, b * phi, 0], [b * phi, 0, a]);
  const triangles: number[][] = [];
  const edge = (a: number, b: number) =>
    Math.abs(Math.hypot(...subtract(ico[a], ico[b])) - 2) < 0.00001;
  for (let a = 0; a < 12; a++)
    for (let b = a + 1; b < 12; b++)
      for (let c = b + 1; c < 12; c++)
        if (edge(a, b) && edge(b, c) && edge(c, a)) triangles.push([a, b, c]);
  const vertices = triangles.map((triangle) =>
    unit(center(triangle.map((i) => ico[i]))),
  );
  const faces = ico.map((vertex, i) => {
    const normal = unit(vertex),
      u = unit(cross(normal, [1, 0, 0])),
      v = cross(normal, u);
    return triangles
      .flatMap((triangle, j) => (triangle.includes(i) ? [j] : []))
      .sort(
        (a, b) =>
          Math.atan2(dot(vertices[a], v), dot(vertices[a], u)) -
          Math.atan2(dot(vertices[b], v), dot(vertices[b], u)),
      );
  });
  return orient({ vertices, faces });
}
export const DICE_MESHES = { d6: cube, d12: dodecahedron() };

/** Die unveränderliche Ergebnisfläche wird zum Betrachter ausgerichtet. */
export function alignToFace(mesh: DiceMesh, index: number): Vec3[] {
  const n = unit(center(mesh.faces[index].map((i) => mesh.vertices[i])));
  const u = unit(cross(Math.abs(n[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], n));
  const v = cross(n, u);
  return mesh.vertices.map((point) => [
    dot(point, u),
    dot(point, v),
    dot(point, n),
  ]);
}

export function rotatePoint([x, y, z]: Vec3, angle: number): Vec3 {
  const ax = angle * 0.7 - 0.32,
    ay = angle + 0.38,
    az = angle * 0.4;
  const y1 = y * Math.cos(ax) - z * Math.sin(ax),
    z1 = y * Math.sin(ax) + z * Math.cos(ax);
  const x2 = x * Math.cos(ay) + z1 * Math.sin(ay),
    z2 = -x * Math.sin(ay) + z1 * Math.cos(ay);
  return [
    x2 * Math.cos(az) - y1 * Math.sin(az),
    x2 * Math.sin(az) + y1 * Math.cos(az),
    z2,
  ];
}
