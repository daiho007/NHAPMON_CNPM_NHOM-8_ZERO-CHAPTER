const STORAGE_KEYS = [
  "zerochapter_comics_v1",
  "zerochapter_tv2_comics_v1",
  "zerochapter_library_comics",
  "comics",
  "zerochapter_data",
  "library"
];

const SAMPLE_COMICS = [
  {
    id: "truyen-mau-01",
    code: "TM01",
    title: "Truyện mẫu 01",
    author: "Tác giả A",
    genre: "Phiêu lưu",
    status: "Đang tiến hành",
    cover: "",
    description:
      "Khám phá hành trình của nhân vật chính trong thế giới ZeroChapter với đầy đủ thông tin, danh sách chương và chế độ đọc mượt mà.",
    chapters: [
      {
        id: "ch-1",
        title: "Chương 1: Khởi đầu chuyến đi",
        pages: [
          "Ánh nắng sớm phủ lên con đường lát đá dẫn ra khỏi thị trấn, mở đầu cho hành trình mới của nhân vật chính.",
          "Tấm bản đồ cũ trong túi áo hé lộ những dấu mốc quan trọng phía trước."
        ]
      },
      {
        id: "ch-2",
        title: "Chương 2: Ngã rẽ trong rừng",
        pages: [
          "Khi hoàng hôn buông xuống, hai lối mòn hiện ra trước mắt buộc cả nhóm phải đưa ra lựa chọn."
        ]
      },
      {
        id: "ch-3",
        title: "Chương 3: Dấu ấn cổ xưa",
        pages: [
          "Phía sau vách đá là cánh cổng khắc hoa văn cổ gợi mở bí mật của vùng đất."
        ]
      }
    ]
  },
  {
    id: "truyen-mau-02",
    code: "TM02",
    title: "Truyện mẫu 02",
    author: "Tác giả B",
    genre: "Giả tưởng",
    status: "Đang tiến hành",
    cover: "",
    description:
      "Câu chuyện giả tưởng về những mảnh ký ức phát sáng giữa thành phố ven biển.",
    chapters: [
      {
        id: "ch-201",
        title: "Chương 1: Đêm bên ngọn hải đăng",
        pages: [
          "Ánh sáng xanh dịu nhẹ từ ngọn hải đăng dẫn lối những con thuyền trở về an toàn."
        ]
      }
    ]
  }
];

function slugifyId(text, fallback) {
  const cleaned = String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || fallback;
}

function normalizeComic(raw, index = 0) {
  const item = raw && typeof raw === "object" ? raw : {};
  const title =
    item.title ||
    item.name ||
    item.tenTruyen ||
    `Truyện mẫu ${String(index + 1).padStart(2, "0")}`;

  const id = String(
    item.id ||
      item.slug ||
      item.code ||
      slugifyId(title, `comic-${index + 1}`)
  );

  const rawChapters = Array.isArray(item.chapters)
    ? item.chapters
    : Array.isArray(item.chuong)
      ? item.chuong
      : [];

  let chapters = rawChapters.map((ch, cIdx) => {
    if (typeof ch === "string") {
      return {
        id: `ch-${cIdx + 1}`,
        title: ch,
        pages: [`Nội dung của ${ch} đang được hiển thị trong trình đọc TV2.`]
      };
    }

    const rawPages = Array.isArray(ch?.pages)
      ? ch.pages
      : Array.isArray(ch?.content)
        ? ch.content
        : typeof ch?.content === "string" && ch.content.trim()
          ? [ch.content]
          : [];

    const chTitle = ch?.title || ch?.name || `Chương ${cIdx + 1}`;
    return {
      id: String(ch?.id || `ch-${cIdx + 1}`),
      title: chTitle,
      pages:
        rawPages.length > 0
          ? rawPages
          : [`Nội dung ${chTitle} của truyện "${title}".`]
    };
  });

  if (chapters.length === 0) {
    chapters = [
      {
        id: "ch-1",
        title: "Chương 1: Mở đầu",
        pages: [`Nội dung mở đầu của "${title}".`]
      }
    ];
  }

  return {
    id,
    code: String(item.code || `TM${String(index + 1).padStart(2, "0")}`),
    title,
    author: item.author || item.tacGia || "Tác giả A",
    genre: item.genre || item.category || item.theLoai || "Phiêu lưu",
    status: item.status || item.trangThai || "Đang tiến hành",
    cover:
      item.cover ||
      item.coverUrl ||
      item.thumbnail ||
      item.image ||
      item.bia ||
      "",
    description:
      item.description ||
      item.summary ||
      item.moTa ||
      `Thông tin chi tiết và danh sách chương của "${title}".`,
    chapters
  };
}

function extractComicsList(parsed) {
  if (!parsed) return [];
  if (Array.isArray(parsed)) return parsed;
  if (Array.isArray(parsed.comics)) return parsed.comics;
  if (Array.isArray(parsed.items)) return parsed.items;
  if (Array.isArray(parsed.data)) return parsed.data;
  if (parsed.comic && typeof parsed.comic === "object") return [parsed.comic];
  return [];
}

function createSvgCover(comic) {
  const titleEsc = String(comic.title || "ZeroChapter")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .slice(0, 24);
  const genreEsc = String(comic.genre || comic.code || "TV2")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .slice(0, 18);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="0 0 360 480">
    <defs>
      <linearGradient id="coverGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1f3a2e"/>
        <stop offset="100%" stop-color="#38634f"/>
      </linearGradient>
    </defs>
    <rect width="360" height="480" rx="18" fill="url(#coverGrad)"/>
    <rect x="20" y="20" width="320" height="440" rx="12" fill="none" stroke="#e4efe8" stroke-opacity="0.35" stroke-width="2"/>
    <text x="36" y="64" fill="#dcebe2" font-family="system-ui, sans-serif" font-size="13" font-weight="700">${genreEsc}</text>
    <text x="36" y="232" fill="#ffffff" font-family="system-ui, sans-serif" font-size="28" font-weight="800">${titleEsc}</text>
    <line x1="36" y1="258" x2="140" y2="258" stroke="#9ec4b2" stroke-width="3" stroke-linecap="round"/>
    <text x="36" y="428" fill="#dcebe2" font-family="system-ui, sans-serif" font-size="13" font-weight="600">ZEROCHAPTER • TV2</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getCoverSource(comic) {
  return comic.cover && comic.cover.trim() !== ""
    ? comic.cover.trim()
    : createSvgCover(comic);
}

function loadComicsFromStorage() {
  for (const key of STORAGE_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const list = extractComicsList(JSON.parse(raw));
      if (list.length > 0) {
        return list.map((item, idx) => normalizeComic(item, idx));
      }
    } catch {
      // Bỏ qua dữ liệu JSON lỗi
    }
  }
  return SAMPLE_COMICS.map((item, idx) => normalizeComic(item, idx));
}

function saveComicsToStorage(list) {
  try {
    localStorage.setItem("zerochapter_comics_v1", JSON.stringify({ comics: list }));
    localStorage.setItem("zerochapter_tv2_comics_v1", JSON.stringify(list));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}

function getRequestedComicId() {
  const searchId = new URLSearchParams(window.location.search).get("comic");
  if (searchId) return searchId;

  const hash = window.location.hash.replace(/^#/, "");
  if (!hash) return "";
  if (hash.includes("=")) {
    return new URLSearchParams(hash).get("comic") || "";
  }
  return decodeURIComponent(hash);
}

function getRequestedChapterIndex() {
  const searchCh = new URLSearchParams(window.location.search).get("chapter");
  if (searchCh !== null) return searchCh;

  const hash = window.location.hash.replace(/^#/, "");
  if (hash.includes("=")) {
    return new URLSearchParams(hash).get("chapter");
  }
  return null;
}

let comics = loadComicsFromStorage();
saveComicsToStorage(comics);

let activeComicId = getRequestedComicId() || comics[0]?.id || "";
let activeChapterIndex = 0;

// DOM elements
const comicSelectEl = document.getElementById("comicSelect");
const backDetailBtnEl = document.getElementById("backDetailBtn");
const backReaderBtnEl = document.getElementById("backReaderBtn");
const toggleJsonBtnEl = document.getElementById("toggleJsonBtn");
const reloadStorageBtnEl = document.getElementById("reloadStorageBtn");

const jsonPanelEl = document.getElementById("jsonPanel");
const jsonFileInputEl = document.getElementById("jsonFileInput");
const loadSampleBtnEl = document.getElementById("loadSampleBtn");
const jsonTextareaEl = document.getElementById("jsonTextarea");
const saveJsonBtnEl = document.getElementById("saveJsonBtn");
const closeJsonBtnEl = document.getElementById("closeJsonBtn");
const jsonErrorTextEl = document.getElementById("jsonErrorText");

const errorCardEl = document.getElementById("errorCard");
const errorTitleEl = document.getElementById("errorTitle");
const errorDescEl = document.getElementById("errorDesc");
const backToFirstComicBtnEl = document.getElementById("backToFirstComicBtn");

const detailViewEl = document.getElementById("detailView");
const coverImgEl = document.getElementById("coverImg");
const comicCodeBadgeEl = document.getElementById("comicCodeBadge");
const comicStatusBadgeEl = document.getElementById("comicStatusBadge");
const comicTitleEl = document.getElementById("comicTitle");
const comicAuthorEl = document.getElementById("comicAuthor");
const comicGenreEl = document.getElementById("comicGenre");
const comicDescEl = document.getElementById("comicDesc");
const startReadingBtnEl = document.getElementById("startReadingBtn");
const latestChapterBtnEl = document.getElementById("latestChapterBtn");
const chapterCountBadgeEl = document.getElementById("chapterCountBadge");
const chapterListEl = document.getElementById("chapterList");

const readerViewEl = document.getElementById("readerView");
const readerThumbImgEl = document.getElementById("readerThumbImg");
const readerComicSubtitleEl = document.getElementById("readerComicSubtitle");
const readerChapterTitleEl = document.getElementById("readerChapterTitle");
const chapterSelectEl = document.getElementById("chapterSelect");
const pagesContainerEl = document.getElementById("pagesContainer");

const prevTopBtnEl = document.getElementById("prevTopBtn");
const nextTopBtnEl = document.getElementById("nextTopBtn");
const prevBottomBtnEl = document.getElementById("prevBottomBtn");
const nextBottomBtnEl = document.getElementById("nextBottomBtn");
const progressTopTextEl = document.getElementById("progressTopText");
const progressBottomTextEl = document.getElementById("progressBottomText");

function populateComicSelect() {
  comicSelectEl.innerHTML = "";
  comics.forEach((comic) => {
    const opt = document.createElement("option");
    opt.value = comic.id;
    opt.textContent = `${comic.code} — ${comic.title}`;
    if (comic.id === activeComicId) opt.selected = true;
    comicSelectEl.appendChild(opt);
  });
}

function showErrorBox(title, desc) {
  detailViewEl.classList.add("hidden");
  readerViewEl.classList.add("hidden");
  backDetailBtnEl.classList.add("hidden");
  backReaderBtnEl.classList.add("hidden");
  errorTitleEl.textContent = title;
  errorDescEl.textContent = desc;
  errorCardEl.classList.remove("hidden");
}

function renderDetailView(comicId) {
  const comic = comics.find((item) => String(item.id) === String(comicId));
  if (!comic) {
    populateComicSelect();
    showErrorBox(
      "Không tìm thấy truyện",
      `Không tìm thấy truyện với mã "${comicId}" trong danh sách hiện có.`
    );
    return;
  }

  activeComicId = comic.id;
  populateComicSelect();

  errorCardEl.classList.add("hidden");
  readerViewEl.classList.add("hidden");
  backDetailBtnEl.classList.add("hidden");
  backReaderBtnEl.classList.remove("hidden");
  detailViewEl.classList.remove("hidden");

  coverImgEl.src = getCoverSource(comic);
  coverImgEl.alt = `Bìa truyện ${comic.title}`;
  coverImgEl.onerror = () => {
    coverImgEl.onerror = null;
    coverImgEl.src = createSvgCover(comic);
  };

  comicCodeBadgeEl.textContent = comic.code;
  comicStatusBadgeEl.textContent = comic.status;
  comicTitleEl.textContent = comic.title;
  comicAuthorEl.textContent = comic.author;
  comicGenreEl.textContent = comic.genre;
  comicDescEl.textContent = comic.description;

  chapterCountBadgeEl.textContent = `${comic.chapters.length} chương`;
  startReadingBtnEl.disabled = comic.chapters.length === 0;
  latestChapterBtnEl.disabled = comic.chapters.length === 0;

  chapterListEl.innerHTML = "";
  comic.chapters.forEach((chapter, idx) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chapter-item-btn";
    btn.innerHTML = `
      <span class="chapter-item-title">${chapter.title}</span>
      <span class="chapter-item-meta">${chapter.pages.length} trang →</span>
    `;
    btn.addEventListener("click", () => renderReaderView(comic.id, idx));
    li.appendChild(btn);
    chapterListEl.appendChild(li);
  });
}

function renderReaderView(comicId, chapterIdx = 0) {
  const comic = comics.find((item) => String(item.id) === String(comicId));
  if (!comic) {
    showErrorBox("Không tìm thấy truyện", `Không tìm thấy truyện với mã "${comicId}".`);
    return;
  }

  const chapter = comic.chapters[chapterIdx];
  if (!chapter) {
    showErrorBox(
      "Không tìm thấy chương",
      `Chương ở vị trí ${chapterIdx} của "${comic.title}" không tồn tại.`
    );
    return;
  }

  activeComicId = comic.id;
  activeChapterIndex = chapterIdx;
  populateComicSelect();

  errorCardEl.classList.add("hidden");
  detailViewEl.classList.add("hidden");
  backReaderBtnEl.classList.add("hidden");
  backDetailBtnEl.classList.remove("hidden");
  readerViewEl.classList.remove("hidden");

  readerThumbImgEl.src = getCoverSource(comic);
  readerThumbImgEl.alt = comic.title;
  readerComicSubtitleEl.textContent = comic.title;
  readerChapterTitleEl.textContent = chapter.title;

  chapterSelectEl.innerHTML = "";
  comic.chapters.forEach((ch, idx) => {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = ch.title;
    if (idx === chapterIdx) opt.selected = true;
    chapterSelectEl.appendChild(opt);
  });

  const isFirst = chapterIdx === 0;
  const isLast = chapterIdx === comic.chapters.length - 1;
  prevTopBtnEl.disabled = isFirst;
  prevBottomBtnEl.disabled = isFirst;
  nextTopBtnEl.disabled = isLast;
  nextBottomBtnEl.disabled = isLast;

  const statusText = `Chương ${chapterIdx + 1} / ${comic.chapters.length}`;
  progressTopTextEl.textContent = statusText;
  progressBottomTextEl.textContent = statusText;

  pagesContainerEl.innerHTML = "";
  chapter.pages.forEach((pageItem, pIdx) => {
    const card = document.createElement("div");
    card.className = "page-card";

    const label = document.createElement("div");
    label.className = "page-label";
    label.textContent = `Trang ${pIdx + 1}`;
    card.appendChild(label);

    if (
      typeof pageItem === "string" &&
      (pageItem.startsWith("data:image") ||
        pageItem.startsWith("http") ||
        pageItem.startsWith("./") ||
        pageItem.startsWith("../") ||
        /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(pageItem))
    ) {
      const img = document.createElement("img");
      img.className = "page-img";
      img.src = pageItem;
      img.alt = `${chapter.title} - Trang ${pIdx + 1}`;
      card.appendChild(img);
    } else {
      const p = document.createElement("p");
      p.className = "page-text";
      p.textContent = String(pageItem);
      card.appendChild(p);
    }

    pagesContainerEl.appendChild(card);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function stepChapter(delta) {
  renderReaderView(activeComicId, activeChapterIndex + delta);
}

function syncFromUrlAndStorage() {
  comics = loadComicsFromStorage();
  const requestedId = getRequestedComicId();
  const requestedCh = getRequestedChapterIndex();

  if (requestedId) {
    activeComicId = requestedId;
  } else if (!comics.some((item) => item.id === activeComicId)) {
    activeComicId = comics[0]?.id || "";
  }

  if (requestedId && !comics.some((item) => String(item.id) === String(requestedId))) {
    populateComicSelect();
    showErrorBox(
      "Không tìm thấy truyện",
      `Không tìm thấy truyện với mã "${requestedId}" trong dữ liệu hiện tại.`
    );
    return;
  }

  const chIdx = requestedCh !== null ? Number(requestedCh) : 0;
  if (!Number.isInteger(chIdx) || chIdx < 0) {
    populateComicSelect();
    showErrorBox(
      "Không tìm thấy chương",
      `Tham số chương "${requestedCh}" không hợp lệ.`
    );
    return;
  }

  renderReaderView(activeComicId, chIdx);
}

function applyJsonInput(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    const list = extractComicsList(parsed).map((item, idx) => normalizeComic(item, idx));
    if (list.length === 0) {
      jsonErrorTextEl.textContent = "JSON không chứa danh sách truyện hợp lệ.";
      return;
    }
    saveComicsToStorage(list);
    comics = list;
    activeComicId = comics[0].id;
    jsonErrorTextEl.textContent = "";
    jsonPanelEl.classList.add("hidden");
    renderReaderView(activeComicId, 0);
  } catch {
    jsonErrorTextEl.textContent = "Định dạng JSON không hợp lệ, hãy kiểm tra lại.";
  }
}

backDetailBtnEl.addEventListener("click", () => renderDetailView(activeComicId));
backReaderBtnEl.addEventListener("click", () =>
  renderReaderView(activeComicId, activeChapterIndex ?? 0)
);
toggleJsonBtnEl.addEventListener("click", () => jsonPanelEl.classList.toggle("hidden"));
closeJsonBtnEl.addEventListener("click", () => jsonPanelEl.classList.add("hidden"));
reloadStorageBtnEl.addEventListener("click", () => {
  jsonErrorTextEl.textContent = "";
  jsonPanelEl.classList.add("hidden");
  syncFromUrlAndStorage();
});

loadSampleBtnEl.addEventListener("click", () => {
  const sample = SAMPLE_COMICS.map((item, idx) => normalizeComic(item, idx));
  saveComicsToStorage(sample);
  comics = sample;
  activeComicId = comics[0].id;
  jsonTextareaEl.value = "";
  jsonErrorTextEl.textContent = "";
  jsonPanelEl.classList.add("hidden");
  renderReaderView(activeComicId, 0);
});

saveJsonBtnEl.addEventListener("click", () => applyJsonInput(jsonTextareaEl.value.trim()));

jsonFileInputEl.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const content = String(reader.result || "");
    jsonTextareaEl.value = content;
    applyJsonInput(content);
  };
  reader.readAsText(file, "utf-8");
});

comicSelectEl.addEventListener("change", () => renderReaderView(comicSelectEl.value, 0));
chapterSelectEl.addEventListener("change", () =>
  renderReaderView(activeComicId, Number(chapterSelectEl.value))
);

backToFirstComicBtnEl.addEventListener("click", () => {
  activeComicId = comics[0]?.id || "";
  renderReaderView(activeComicId, 0);
});

startReadingBtnEl.addEventListener("click", () => renderReaderView(activeComicId, 0));
latestChapterBtnEl.addEventListener("click", () => {
  const comic = comics.find((item) => item.id === activeComicId);
  if (comic && comic.chapters.length > 0) {
    renderReaderView(activeComicId, comic.chapters.length - 1);
  }
});

prevTopBtnEl.addEventListener("click", () => stepChapter(-1));
prevBottomBtnEl.addEventListener("click", () => stepChapter(-1));
nextTopBtnEl.addEventListener("click", () => stepChapter(1));
nextBottomBtnEl.addEventListener("click", () => stepChapter(1));

window.addEventListener("storage", (event) => {
  if (!event.key || STORAGE_KEYS.includes(event.key)) {
    syncFromUrlAndStorage();
  }
});

window.addEventListener("hashchange", syncFromUrlAndStorage);

syncFromUrlAndStorage();