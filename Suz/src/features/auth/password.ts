export const passwordChecks = (v: string) =>
  [
    ["8–256 simvol", v.length >= 8 && v.length <= 256],
    ["Böyük və kiçik hərf (A–Z, a–z)", /[A-Z]/.test(v) && /[a-z]/.test(v)],
    ["Rəqəm (0–9)", /[0-9]/.test(v)],
    ["Xüsusi işarə, məsələn ! @ # $ %", /[^\p{L}\p{N}\s]/u.test(v)],
  ] as const;
