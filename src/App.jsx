import { useState, useEffect, useRef, useCallback } from 'react';
import HTMLFlipBook from 'react-pageflip';
import * as pdfjsLib from 'pdfjs-dist';
import {
  BookOpen, Bookmark, Heart, Highlighter, PenTool, Eraser,
  Search, ChevronLeft, ChevronRight, Flame, Upload, X,
  Quote, Trash2, Sparkles, Moon, Sun, Coffee
} from 'lucide-react';
import { CATEGORIES, INITIAL_BOOKS } from './books';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

// --- Interactive Canvas Overlay for Highlighting & Doodling ---
function PageCanvasOverlay({ storageKey, tool, color, width, height }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = saved;
    }
  }, [storageKey, width, height]);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * width,
      y: ((clientY - rect.top) / rect.height) * height
    };
  };

  const start = (e) => {
    if (tool === 'read') return;
    e.stopPropagation();
    drawingRef.current = true;
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const move = (e) => {
    if (!drawingRef.current || tool === 'read') return;
    e.stopPropagation();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getPos(e);

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 18;
    } else if (tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color + '55'; // Translucent highlight
      ctx.lineWidth = 16;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const end = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    localStorage.setItem(storageKey, canvasRef.current.toDataURL());
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseDown={start}
      onMouseMove={move}
      onMouseUp={end}
      onMouseLeave={end}
      onTouchStart={start}
      onTouchMove={move}
      onTouchEnd={end}
      className={`absolute inset-0 w-full h-full ${tool === 'read' ? 'pointer-events-none' : 'cursor-crosshair z-20'}`}
    />
  );
}

// --- Main App ---
export default function App() {
  const [books, setBooks] = useState(INITIAL_BOOKS);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [activeBook, setActiveBook] = useState(null);
  const [pdfPages, setPdfPages] = useState([]);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageInput, setPageInput] = useState('1');
  const [tool, setTool] = useState('read'); // read | highlighter | pen | eraser
  const [inkColor, setInkColor] = useState('#d4af37');
  const [theme, setTheme] = useState('midnight'); // midnight | candlelight | parchment
  const [bookmarks, setBookmarks] = useState(() => JSON.parse(localStorage.getItem('vi_bookmarks') || '{}'));
  const [quotes, setQuotes] = useState(() => JSON.parse(localStorage.getItem('vi_quotes') || '[]'));
  const [showQuotesModal, setShowQuotesModal] = useState(false);
  const [newQuote, setNewQuote] = useState('');

  const flipBookRef = useRef(null);
  const loadCancelledRef = useRef(false);

  useEffect(() => { localStorage.setItem('vi_bookmarks', JSON.stringify(bookmarks)); }, [bookmarks]);
  useEffect(() => { localStorage.setItem('vi_quotes', JSON.stringify(quotes)); }, [quotes]);
  useEffect(() => { setPageInput(String(currentPage + 1)); }, [currentPage]);

  // Progressive PDF loader: pre-allocates all page slots once so HTMLFlipBook never remounts/flickers
  const loadPdfFromSource = useCallback(async (src) => {
    loadCancelledRef.current = false;
    setLoadingPdf(true);
    setPdfPages([]);
    try {
      const pdf = await pdfjsLib.getDocument({ url: src }).promise;
      const total = pdf.numPages;

      // 1. Initialize all slots once with placeholder dimensions
      const pages = Array.from({ length: total }, () => ({ src: null, w: 420, h: 600 }));
      setPdfPages([...pages]);
      setLoadingPdf(false);

      // 2. Render first 6 pages immediately
      const renderPage = async (pageNum) => {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.15 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        pages[pageNum - 1] = {
          src: canvas.toDataURL('image/jpeg', 0.75),
          w: viewport.width,
          h: viewport.height
        };
      };

      const initialCount = Math.min(total, 6);
      for (let i = 1; i <= initialCount; i++) {
        if (loadCancelledRef.current) return;
        await renderPage(i);
      }
      setPdfPages([...pages]);

      // 3. Fill in the remaining slots quietly in the background
      for (let i = initialCount + 1; i <= total; i++) {
        if (loadCancelledRef.current) return;
        await renderPage(i);
        if (i % 6 === 0 || i === total) {
          setPdfPages([...pages]);
          await new Promise((r) => setTimeout(r, 0));
        }
      }
    } catch (err) {
      console.error('PDF load error:', err);
      alert(`PDF Error: ${err.message}`);
      setLoadingPdf(false);
    }
  }, []);

  const openBook = (book) => {
    setActiveBook(book);
    setCurrentPage(0);
    setPageInput('1');
    setTool('read');
    if (book.localData) {
      loadPdfFromSource(book.localData);
    } else if (book.pdfUrl) {
      loadPdfFromSource(book.pdfUrl);
    } else {
      setPdfPages([]);
    }
  };

  const handleLocalUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const customBook = {
      id: `local-${file.name}`,
      title: file.name.replace(/\.pdf$/i, ''),
      author: 'Personal Vault',
      category: 'Dark Romance',
      spice: 5,
      favorite: true,
      coverGradient: 'from-[#3b0d18] via-[#170609] to-[#080405]',
      tagline: 'Loaded privately from your device.',
      localData: url
    };
    setBooks((prev) => [customBook, ...prev]);
    openBook(customBook);
  };

  const toggleBookmark = () => {
    if (!activeBook) return;
    const key = activeBook.id;
    const existing = bookmarks[key] || [];
    const updated = existing.includes(currentPage)
      ? existing.filter((p) => p !== currentPage)
      : [...existing, currentPage].sort((a, b) => a - b);
    setBookmarks({ ...bookmarks, [key]: updated });
  };

const jumpToPage = (e) => {
    e.preventDefault();
    if (!pdfPages.length) return;
    const num = parseInt(pageInput, 10);
    if (isNaN(num)) {
      setPageInput(String(currentPage + 1));
      return;
    }
    const targetIndex = Math.max(0, Math.min(pdfPages.length - 1, num - 1));
    const pageFlip = flipBookRef.current?.pageFlip();
    if (pageFlip) {
      pageFlip.turnToPage(targetIndex);
    }
    setCurrentPage(targetIndex);
    setPageInput(String(targetIndex + 1));
    document.activeElement?.blur();
  };

  const addQuote = () => {
    if (!newQuote.trim() || !activeBook) return;
    setQuotes([{ id: Date.now(), book: activeBook.title, page: currentPage + 1, text: newQuote.trim() }, ...quotes]);
    setNewQuote('');
  };

  const filteredBooks = books.filter((b) => {
    const matchesCat = category === 'All' || (category === 'Favorites' ? b.favorite : b.category === category);
    const matchesSearch = b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const readerBg = theme === 'parchment' ? 'bg-[#e8dcc4] text-[#2a1f16]' : theme === 'candlelight' ? 'bg-[#1a110a] text-[#f5e1c8]' : 'bg-[#080607] text-[#f3e9e4]';

  // --- READER VIEW ---
  if (activeBook) {
    const bookBookmarks = bookmarks[activeBook.id] || [];
    const isBookmarked = bookBookmarks.includes(currentPage);

    return (
      <div className={`fixed inset-0 flex flex-col ${readerBg} transition-colors duration-300`}>
        {/* Top Reader Bar */}
        <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 backdrop-blur-md bg-black/40 z-30">
          <button
            onClick={() => {
              loadCancelledRef.current = true;
              setActiveBook(null);
            }}
            className="flex items-center gap-2 text-sm hover:text-[#d4af37] transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Library
          </button>
          <div className="text-center truncate px-2">
            <h2 className="font-serif-display text-lg sm:text-xl font-semibold truncate">{activeBook.title}</h2>
            {pdfPages.length ? (
  <form onSubmit={jumpToPage} className="flex items-center justify-center gap-1.5 text-[11px] opacity-80 mt-0.5">
    <span>Page</span>
    <input
      type="number"
      min={1}
      max={pdfPages.length}
      value={pageInput}
      onChange={(e) => setPageInput(e.target.value)}
      onBlur={() => setPageInput(String(currentPage + 1))}
      className="w-12 text-center bg-white/10 border border-white/15 rounded-md py-0.5 text-[11px] focus:outline-none focus:border-[#d4af37] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
    />
    <span className="opacity-60">of {pdfPages.length}</span>
  </form>
) : (
  <p className="text-[11px] opacity-60">{activeBook.author}</p>
)}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setTheme(theme === 'midnight' ? 'candlelight' : theme === 'candlelight' ? 'parchment' : 'midnight')} className="p-2 rounded-full hover:bg-white/10 cursor-pointer" title="Switch Reading Ambiance">
              {theme === 'midnight' ? <Moon className="w-4 h-4" /> : theme === 'candlelight' ? <Coffee className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <button onClick={toggleBookmark} className={`p-2 rounded-full hover:bg-white/10 cursor-pointer ${isBookmarked ? 'text-[#d4af37]' : ''}`} title="Bookmark this page">
              <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
            <button onClick={() => setShowQuotesModal(true)} className="p-2 rounded-full hover:bg-white/10 cursor-pointer" title="Quote Vault">
              <Quote className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Reader Body */}
        <main className="flex-1 flex items-center justify-center relative overflow-hidden p-2 sm:p-6">
          {activeBook.driveFileId && !pdfPages.length ? (
            <iframe
              src={`https://drive.google.com/file/d/${activeBook.driveFileId}/preview`}
              className="w-full max-w-4xl h-full rounded-xl border border-white/10 shadow-2xl bg-black"
              allow="autoplay"
              title={activeBook.title}
            />
          ) : loadingPdf ? (
            <div className="text-center space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-[#d4af37]/30 border-t-[#d4af37] animate-spin mx-auto" />
              <p className="font-serif-display text-xl italic opacity-80">Turning the pages for you…</p>
            </div>
          ) : pdfPages.length > 0 ? (
            <div className="flex items-center justify-center w-full h-full">
              <HTMLFlipBook
                ref={flipBookRef}
                width={420}
                height={600}
                size="stretch"
                minWidth={280}
                maxWidth={560}
                minHeight={380}
                maxHeight={760}
                showCover={true}
                mobileScrollSupport={false}
                useMouseEvents={tool === 'read'}
                onFlip={(e) => setCurrentPage(e.data)}
                className="shadow-[0_25px_70px_rgba(0,0,0,0.85)]"
              >
                {pdfPages.map((p, idx) => (
                  <div key={idx} className="relative bg-[#faf6f0] overflow-hidden select-none">
                    {p.src ? (
                      <>
                        <img src={p.src} alt={`Page ${idx + 1}`} className="w-full h-full object-contain pointer-events-none" />
                        <PageCanvasOverlay
                          storageKey={`vi_draw_${activeBook.id}_p${idx}`}
                          tool={tool}
                          color={inkColor}
                          width={p.w}
                          height={p.h}
                        />
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#8c7a6b] text-xs">
                        Loading page {idx + 1}…
                      </div>
                    )}
                  </div>
                ))}
              </HTMLFlipBook>
            </div>
          ) : (
            <div className="text-center max-w-sm space-y-4 p-6 rounded-2xl border border-white/10 bg-white/5">
              <BookOpen className="w-10 h-10 mx-auto text-[#d4af37]" />
              <p className="text-sm opacity-80">No PDF linked yet for this title. Upload her PDF copy privately to unlock 3D page turns, highlighting & doodling.</p>
              <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6b1d2f] hover:bg-[#82243a] text-white text-sm font-medium cursor-pointer transition">
                <Upload className="w-4 h-4" /> Open PDF
                <input type="file" accept="application/pdf" onChange={handleLocalUpload} className="hidden" />
              </label>
            </div>
          )}
        </main>

        {/* Bottom Annotation & Page Controls Dock */}
        {pdfPages.length > 0 && (
          <footer className="flex flex-wrap items-center justify-center gap-2 px-4 py-3 border-t border-white/10 bg-black/50 backdrop-blur-xl z-30">
            <button onClick={() => flipBookRef.current?.pageFlip().flipPrev()} className="p-2 rounded-full hover:bg-white/10 cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>

            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/10">
              {[
                { id: 'read', icon: BookOpen, label: 'Flip' },
                { id: 'highlighter', icon: Highlighter, label: 'Highlight' },
                { id: 'pen', icon: PenTool, label: 'Doodle' },
                { id: 'eraser', icon: Eraser, label: 'Erase' }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTool(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition cursor-pointer ${tool === t.id ? 'bg-[#6b1d2f] text-white' : 'hover:bg-white/10 opacity-75'}`}
                >
                  <t.icon className="w-3.5 h-3.5" /> <span className="hidden sm:inline">{t.label}</span>
                </button>
              ))}
            </div>

            {tool !== 'read' && tool !== 'eraser' && (
              <div className="flex items-center gap-1.5 pl-1">
                {['#d4af37', '#c93852', '#a855f7', '#38bdf8'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setInkColor(c)}
                    className={`w-5 h-5 rounded-full border-2 cursor-pointer transition ${inkColor === c ? 'border-white scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            )}

            <button onClick={() => flipBookRef.current?.pageFlip().flipNext()} className="p-2 rounded-full hover:bg-white/10 cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
          </footer>
        )}

        {/* Quote Vault Modal */}
        {showQuotesModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl bg-[#140d0f] border border-[#d4af37]/30 p-5 space-y-4 text-[#f3e9e4]">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-2xl">Favorite Quotes</h3>
                <button onClick={() => setShowQuotesModal(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
              </div>
              <div className="flex gap-2">
                <input
                  value={newQuote}
                  onChange={(e) => setNewQuote(e.target.value)}
                  placeholder="Save a line from this page…"
                  className="flex-1 bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#d4af37]"
                />
                <button onClick={addQuote} className="px-4 py-2 rounded-xl bg-[#6b1d2f] hover:bg-[#82243a] text-sm cursor-pointer">Save</button>
              </div>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {quotes.length === 0 ? <p className="text-xs opacity-50 text-center py-6">No saved quotes yet.</p> : quotes.map((q) => (
                  <div key={q.id} className="p-3 rounded-xl bg-white/5 border border-white/5 flex justify-between gap-2">
                    <div>
                      <p className="font-serif-display italic text-base">“{q.text}”</p>
                      <p className="text-[10px] opacity-50 mt-1">{q.book} • p. {q.page}</p>
                    </div>
                    <button onClick={() => setQuotes(quotes.filter((item) => item.id !== q.id))} className="opacity-40 hover:opacity-100 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- LIBRARY SHELF VIEW ---
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#240d13_0%,#0b0809_55%)] px-4 sm:px-8 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#d4af37] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Curated Exclusively For You
            </p>
            <h1 className="font-serif-display text-4xl sm:text-6xl font-semibold tracking-tight mt-1">
              Velvet <span className="italic text-[#d4af37]">&amp;</span> Ink
            </h1>
          </div>
          <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#6b1d2f] hover:bg-[#84243a] text-sm font-medium shadow-lg shadow-[#6b1d2f]/30 cursor-pointer transition w-fit">
            <Upload className="w-4 h-4" /> Open Any PDF
            <input type="file" accept="application/pdf" onChange={handleLocalUpload} className="hidden" />
          </label>
        </header>

        {/* Search & Category Pills */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm whitespace-nowrap transition cursor-pointer border ${
                  category === cat
                    ? 'bg-[#d4af37] text-black border-[#d4af37] font-medium'
                    : 'bg-white/5 text-[#f3e9e4]/80 border-white/10 hover:border-[#d4af37]/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or author…"
              className="w-full bg-white/5 border border-white/10 rounded-full pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#d4af37]/60"
            />
          </div>
        </div>

        {/* Book Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBooks.map((book) => (
            <div
              key={book.id}
              onClick={() => openBook(book)}
              className={`group relative rounded-2xl p-6 bg-gradient-to-br ${book.coverGradient} border border-white/10 hover:border-[#d4af37]/50 transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[250px] shadow-xl hover:-translate-y-1`}
            >
              <div className="flex items-start justify-between">
                <span className="text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full bg-black/40 border border-white/10 text-[#d4af37]">
                  {book.category}
                </span>
                <Heart className={`w-4 h-4 ${book.favorite ? 'text-[#c93852]' : 'opacity-30'}`} fill={book.favorite ? 'currentColor' : 'none'} />
              </div>

              <div className="my-6">
                <h2 className="font-serif-display text-3xl font-semibold group-hover:text-[#d4af37] transition">{book.title}</h2>
                <p className="text-xs uppercase tracking-[0.15em] opacity-60 mt-1">{book.author}</p>
                <p className="font-serif-display italic text-base opacity-80 mt-3">“{book.tagline}”</p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <div className="flex items-center gap-0.5 text-[#c93852]" title="Spice Level">
                  {Array.from({ length: book.spice }).map((_, i) => <Flame key={i} className="w-3.5 h-3.5" fill="currentColor" />)}
                </div>
                <span className="text-xs font-medium text-[#d4af37] flex items-center gap-1">
                  Read Now <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}