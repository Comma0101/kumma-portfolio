// The doors under Build and Study on the homepage: three pieces of work, in
// the Work page's order, and the three essays. Titles of the essays come
// from the notes themselves (Practice reads them at build).
export const buildLinks = [
  { title: "Map Art", href: "/work/map-art" },
  { title: "KOTA", href: "/work/kota" },
  { title: "ARCHON", href: "/work/archon" },
];

export const studyLinks = ["on-emotions", "same-light", "the-stranger"].map((slug) => ({
  slug,
  href: `/notes/${slug}`,
}));
