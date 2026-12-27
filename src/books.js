export const CATEGORIES = [
  "All",
  "Dark Romance",
  "Stalker & Obsession",
  "Enemies to Lovers",
  "Mafia & Syndicate",
  "Favorites"
];

export const INITIAL_BOOKS = [
  {
    id: "hunting-adeline",
    title: "Hunting Adeline",
    author: "H. D. Carlton",
    category: "Stalker & Obsession",
    spice: 5,
    favorite: true,
    coverGradient: "from-[#2a080f] via-[#140507] to-[#0a0405]",
    tagline: "The diamond isn't the only thing being hunted.",
    // Replace with your direct CORS-enabled PDF URL (e.g., Supabase Storage)
    // OR paste a Google Drive share link (it will auto-open in embedded Drive mode)
    pdfUrl: "https://jnxgahujocmneazndpld.supabase.co/storage/v1/object/public/books/Hunting_Adeline.pdf",
    driveFileId: "" // e.g., "1AbCdEfGhIjKlMnOpQrStUvWxYz"
  },
  {
    id: "haunting-adeline",
    title: "Haunting Adeline",
    author: "H. D. Carlton",
    category: "Dark Romance",
    spice: 5,
    favorite: true,
    coverGradient: "from-[#1f1216] via-[#11080a] to-[#080506]",
    tagline: "I can manipulate the emotions of anyone who lets me.",
    pdfUrl: "https://jnxgahujocmneazndpld.supabase.co/storage/v1/object/public/books/Haunting_Adeline.pdf",
    driveFileId: ""
  },
  {
    id: "god-of-malice",
    title: "God of Malice",
    author: "Rina Kent",
    category: "Enemies to Lovers",
    spice: 4,
    favorite: false,
    coverGradient: "from-[#101824] via-[#0a0d14] to-[#050608]",
    tagline: "Some obsessions don't ask for permission.",
    pdfUrl: "https://jnxgahujocmneazndpld.supabase.co/storage/v1/object/public/books/GOD_OF_MALICE.pdf",
    driveFileId: ""
  }
];
