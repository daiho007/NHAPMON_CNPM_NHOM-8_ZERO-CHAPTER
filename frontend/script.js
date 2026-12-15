// Dữ liệu mẫu để chạy trực tiếp khi mở HTML. Nhóm sửa truyện tại đây.
const stories = [
  { id: "TR001", title: "Truyện mẫu 01", author: "Tác giả A", genre: "Phiêu lưu" },
  { id: "TR002", title: "Truyện mẫu 02", author: "Tác giả A", genre: "Giả tưởng" },
  { id: "TR003", title: "Truyện mẫu 03", author: "Tác giả B", genre: "Trinh thám" },
  { id: "TR004", title: "Truyện mẫu 04", author: "Tác giả C", genre: "Phiêu lưu" },
  { id: "TR005", title: "Truyện mẫu 05", author: "Tác giả B", genre: "Giả tưởng" },
  { id: "TR006", title: "Truyện mẫu 06", author: "Tác giả C", genre: "Trinh thám" }
];

const form = document.querySelector("#filters");
const query = document.querySelector("#query");
const genre = document.querySelector("#genre");
const books = document.querySelector("#books");
const template = document.querySelector("#book-template");
const resultCount = document.querySelector("#result-count");

function normalize(value) {
  return value.trim().toLocaleLowerCase("vi")
    .normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

function renderBooks() {
  const keyword = normalize(query.value);
  const matches = stories.filter((story) => {
    const matchesKeyword = normalize(story.title).includes(keyword)
      || normalize(story.author).includes(keyword);
    return matchesKeyword && (genre.value === "" || genre.value === story.genre);
  });

  books.replaceChildren();
  for (const story of matches) {
    const item = template.content.cloneNode(true);
    // Đổi URL tại đây khi nhóm ghép route trang chi tiết của Flask.
    item.querySelector("a").href = "?truyen=" + encodeURIComponent(story.id);
    item.querySelector(".cover").textContent = story.id;
    item.querySelector("h2").textContent = story.title;
    item.querySelector(".author").textContent = story.author;
    item.querySelector(".genre").textContent = story.genre;
    books.append(item);
  }

  resultCount.textContent = matches.length
    ? matches.length + " truyện"
    : "Không tìm thấy truyện phù hợp.";
}

const storyId = new URLSearchParams(window.location.search).get("truyen");
if (storyId === null) {
  const genres = new Set(stories.map((story) => story.genre));
  for (const category of genres) {
    genre.add(new Option(category, category));
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    renderBooks();
  });
  genre.addEventListener("change", renderBooks);
  renderBooks();
} else {
  const story = stories.find((item) => item.id === storyId);
  document.querySelector("#library").hidden = true;
  document.querySelector("#detail").hidden = false;
  document.querySelector("#detail-title").textContent = story
    ? story.title
    : "Không tìm thấy truyện";
  document.querySelector("#detail-meta").textContent = story
    ? story.author + " · " + story.genre
    : "";
}
