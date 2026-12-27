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
    "God_of_Malice.pdf",
    "God of Malice",
    "Rina Kent",
    "Dark Romance",
    "Some obsessions don't ask for permission.",
    5,
    true,
    "obsidian"
  ),
  book(
    "Twisted_Love.pdf",
    "Twisted Love",
    "Ana Huang",
    "Enemies to Lovers",
    "He has a heart of ice—until she melts it.",
    4,
    false,
    "plum"
  ),
  book(
    "Twisted_Games.pdf",
    "Twisted Games",
    "Ana Huang",
    "Enemies to Lovers",
    "Forbidden, brooding, and impossible to resist.",
    4,
    false,
    "obsidian"
  ),
  book(
    "Twisted_Hate.pdf",
    "Twisted Hate",
    "Ana Huang",
    "Enemies to Lovers",
    "The line between hate and obsession is razor thin.",
    5,
    false,
    "crimson"
  ),
  book(
    "Twisted_Lies.pdf",
    "Twisted Lies",
    "Ana Huang",
    "Stalker & Obsession",
    "He's charming, ruthless, and entirely fixated on her.",
    4,
    false,
    "rose"
  ),
  book(
    "God_of_Wrath.pdf",
    "God of Wrath",
    "Rina Kent",
    "Enemies to Lovers",
    "A ruthless rival who never plays fair.",
    5,
    false,
    "crimson"
  ),
  book(
    "God_of_Fury.pdf",
    "God of Fury",
    "Rina Kent",
    "Dark Romance",
    "Chaos, devotion, and zero restraint.",
    5,
    false,
    "obsidian"
  ),
  book(
    "Satan's_Affair.pdf",
    "Satan's Affair",
    "H. D. Carlton",
    "Dark Romance",
    "A dark, twisted prologue to the Cat and Mouse duet.",
    5,
    false,
    "velvet"
  ),
  book(
    "Does_It_Hurt.pdf",
    "Does It Hurt?",
    "H. D. Carlton",
    "Enemies to Lovers",
    "Trapped on an island with the man she hates most.",
    5,
    false,
    "plum"
  ),
  book(
    "Den_of_Vipers.pdf",
    "Den of Vipers",
    "K. A. Knight",
    "Dark Romance",
    "Four dangerous men. One unforgettable game.",
    5,
    false,
    "rose"
  ),
  book(
    "The_Maddest_Obsession.pdf",
    "The Maddest Obsession",
    "Danielle Lori",
    "Stalker & Obsession",
    "Ten years of tension, secrecy, and dark desire.",
    4,
    false,
    "obsidian"
  ),
  book(
    "Corrupt.pdf",
    "Corrupt",
    "Penelope Douglas",
    "Enemies to Lovers",
    "Devil's Night has arrived—and vengeance remembers everything.",
    5,
    false,
    "crimson"
  ),
  book(
    "Punk_57.pdf",
    "Punk 57",
    "Penelope Douglas",
    "Enemies to Lovers",
    "They were never supposed to meet in person.",
    4,
    false,
    "plum"
  )
];
