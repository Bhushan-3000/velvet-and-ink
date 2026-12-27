export const CATEGORIES = [
  "All",
  "Favorites",
  "Dark Romance",
  "Stalker & Obsession",
  "Enemies to Lovers"
];

const STORAGE_BASE =
  "https://jnxgahujocmneazndpld.supabase.co/storage/v1/object/public/books/";

// Color palettes you can reuse by short name
const COVERS = {
  crimson: "from-[#2a080f] via-[#140507] to-[#0a0405]",
  plum: "from-[#1c1026] via-[#0e0814] to-[#08050a]",
  velvet: "from-[#3b0d18] via-[#170609] to-[#080405]",
  obsidian: "from-[#1f1d24] via-[#100e13] to-[#070608]",
  rose: "from-[#36111c] via-[#16080c] to-[#090406]"
};

// One-line book builder
const book = (
  file,
  title,
  author,
  category,
  tagline,
  spice = 4,
  favorite = false,
  cover = "crimson"
) => ({
  id: file.replace(/\.pdf$/i, ""),
  title,
  author,
  category,
  spice,
  favorite,
  coverGradient: COVERS[cover] || COVERS.crimson,
  tagline,
  pdfUrl: `${STORAGE_BASE}${encodeURIComponent(file)}`,
  driveFileId: ""
});

export const INITIAL_BOOKS = [
  book(
    "Hunting_Adeline.pdf",
    "Hunting Adeline",
    "H. D. Carlton",
    "Stalker & Obsession",
    "The diamond isn't the only thing being hunted.",
    5,
    true,
    "crimson"
  ),
  book(
    "Haunting_Adeline.pdf",
    "Haunting Adeline",
    "H. D. Carlton",
    "Stalker & Obsession",
    "The manipulator becomes the obsessed.",
    5,
    true,
    "velvet"
  ),
  book(
    "God_of_Malice.pdf",
    "God Of Malice",
    "Rina Kent",
    "Enemies to Lovers",
    "Some obsessions don't ask for permission.",
    4,
    false,
    "obsidian"
  )
];
