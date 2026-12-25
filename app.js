const books = [
  { title: "ASP.NET Core开发实战", author: "张磊", isbn: "978-7-115-56189-9", status: "available" },
  { title: "中国通史", author: "吕思勉", isbn: "978-7-101-01459-9", status: "borrowed" },
  { title: "平凡的世界", author: "路遥", isbn: "978-7-02-004249-4", status: "available" },
  { title: "管理学原理", author: "周三多", isbn: "978-7-04-053742-2", status: "borrowed" },
];

const bookList = document.querySelector("#book-list");
const bookCount = document.querySelector("#book-count");
const emptyState = document.querySelector("#empty-state");
const dialog = document.querySelector("#book-dialog");
const form = document.querySelector("#book-form");
const filterButtons = document.querySelectorAll("[data-filter]");
let activeFilter = "all";

const bookIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 5.5c2.8-.8 5.4-.2 8 1.4v12c-2.6-1.6-5.2-2.2-8-1.4v-12Zm16 0c-2.8-.8-5.4-.2-8 1.4v12c2.6-1.6 5.2-2.2 8-1.4v-12Z"/>
  </svg>`;

function renderBooks() {
  const visibleBooks = books.filter((book) => activeFilter === "all" || book.status === activeFilter);
  bookList.replaceChildren(...visibleBooks.map((book) => {
    const card = document.createElement("article");
    card.className = "book-card";

    const cover = document.createElement("span");
    cover.className = "book-card__cover";
    cover.setAttribute("aria-hidden", "true");
    cover.innerHTML = bookIcon;

    const details = document.createElement("div");
    details.className = "book-card__details";

    const title = document.createElement("h3");
    title.className = "book-card__title";
    title.textContent = book.title;

    const author = document.createElement("p");
    author.className = "book-card__metadata";
    author.textContent = `作者：${book.author}`;

    const isbn = document.createElement("p");
    isbn.className = "book-card__metadata";
    isbn.textContent = `ISBN：${book.isbn}`;

    const status = document.createElement("p");
    status.className = `book-card__status book-card__status--${book.status}`;
    status.textContent = book.status === "available" ? "可借" : "已借出";

    details.append(title, author, isbn, status);
    card.append(cover, details);
    return card;
  }));
  bookCount.textContent = `共 ${visibleBooks.length} 本`;
  emptyState.hidden = visibleBooks.length > 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle("is-active", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });
    renderBooks();
  });
});

document.querySelector("#open-book-form").addEventListener("click", () => dialog.showModal());
document.querySelector("#close-book-form").addEventListener("click", () => dialog.close());
document.querySelector("#cancel-book-form").addEventListener("click", () => dialog.close());

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  books.unshift({
    title: formData.get("title").trim(),
    author: formData.get("author").trim(),
    isbn: formData.get("isbn").trim(),
    status: "available",
  });
  activeFilter = "all";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderBooks();
  form.reset();
  dialog.close();
});

renderBooks();
