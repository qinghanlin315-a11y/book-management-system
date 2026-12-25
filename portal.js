const STORAGE_KEY = "library-demo-data";
const USER_KEY = "library-demo-user";
const SECTIONS = {
  dashboard: { title: "首页概览", eyebrow: "LIBRARY DASHBOARD", description: "实时掌握图书馆运营与阅读动态" },
  categories: { title: "图书分类", eyebrow: "BOOK CATEGORIES", description: "维护馆藏分类，方便读者探索与筛选" },
  books: { title: "图书管理", eyebrow: "BOOK COLLECTION", description: "管理馆藏资源，发现阅读灵感" },
  readers: { title: "读者管理", eyebrow: "READERS", description: "维护校园读者资料" },
  loans: { title: "借阅管理", eyebrow: "CIRCULATION", description: "登记借阅、归还与当前借阅状态" },
  reservations: { title: "预约管理", eyebrow: "RESERVATIONS", description: "查看和处理图书预约申请" },
  fines: { title: "罚款管理", eyebrow: "FINES", description: "查看逾期记录与罚款处理状态" },
  announcements: { title: "通知公告", eyebrow: "ANNOUNCEMENTS", description: "了解图书馆开放安排与最新动态" },
  resources: { title: "开放资源检索", eyebrow: "OPEN ACCESS CATALOGS", description: "按资源类型检索开放学术图书、公版文献与特色馆藏" },
};

const NAVIGATION = {
  admin: [
    { label: "工作台", section: true },
    { id: "dashboard", label: "首页概览", icon: "▦" },
    { label: "资源管理", section: true },
    { id: "categories", label: "图书分类", icon: "◇" },
    { id: "books", label: "图书管理", icon: "▤" },
    { id: "readers", label: "读者管理", icon: "♙" },
    { label: "流通管理", section: true },
    { id: "loans", label: "借阅管理", icon: "⇄" },
    { id: "reservations", label: "预约管理", icon: "♧" },
    { id: "fines", label: "罚款管理", icon: "◉" },
    { id: "announcements", label: "通知公告", icon: "⚑" },
    { id: "resources", label: "开放资源检索", icon: "⌕" },
  ],
  student: [
    { label: "工作台", section: true },
    { id: "dashboard", label: "首页概览", icon: "▦" },
    { label: "图书服务", section: true },
    { id: "books", label: "图书查询", icon: "⌕" },
    { id: "loans", label: "我的借阅", icon: "⇄" },
    { id: "reservations", label: "我的预约", icon: "♧" },
    { id: "fines", label: "我的罚款", icon: "◉" },
    { id: "announcements", label: "通知公告", icon: "⚑" },
    { id: "resources", label: "开放资源检索", icon: "◇" },
  ],
};

const initialData = {
  categories: [
    { id: "cat-cs", name: "计算机科学", description: "计算机与信息技术" },
    { id: "cat-history", name: "历史人文", description: "历史与人文研究" },
    { id: "cat-literature", name: "文学艺术", description: "文学、艺术与创作" },
    { id: "cat-business", name: "经济管理", description: "经济、管理与商业" },
  ],
  books: [
    { id: "book-1", title: "ASP.NET Core开发实战", author: "张磊", isbn: "978-7-115-56189-9", categoryId: "cat-cs", publisher: "人民邮电出版社", totalCopies: 9, location: "A区-01架" },
    { id: "book-2", title: "中国通史", author: "吕思勉", isbn: "978-7-101-01459-9", categoryId: "cat-history", publisher: "中华书局", totalCopies: 5, location: "B区-03架" },
    { id: "book-3", title: "平凡的世界", author: "路遥", isbn: "978-7-02-004249-4", categoryId: "cat-literature", publisher: "人民文学出版社", totalCopies: 10, location: "C区-02架" },
    { id: "book-4", title: "管理学原理", author: "周三多", isbn: "978-7-04-053742-2", categoryId: "cat-business", publisher: "高等教育出版社", totalCopies: 6, location: "D区-01架" },
  ],
  readers: [
    { id: "20230001", name: "林晓", className: "计算机 2301", phone: "13800000001" },
    { id: "20230002", name: "陈宇", className: "历史 2301", phone: "13800000002" },
    { id: "20230003", name: "王宁", className: "经管 2301", phone: "13800000003" },
  ],
  loans: [
    { id: "loan-1", bookId: "book-1", readerId: "20230001", borrowedAt: "2026-12-12", dueDate: "2027-01-11", returnedAt: "" },
  ],
  reservations: [
    { id: "reservation-1", bookId: "book-2", readerId: "20230001", reservedAt: "2026-12-23", status: "pending" },
    { id: "reservation-2", bookId: "book-3", readerId: "20230002", reservedAt: "2026-12-22", status: "pending" },
  ],
  fines: [
    { id: "fine-1", readerId: "20230001", bookId: "book-4", amount: 5, reason: "逾期归还", status: "unpaid", createdAt: "2026-12-20" },
  ],
  announcements: [
    { id: "announcement-1", title: "暑假图书馆开放时间调整", content: "暑假期间图书馆开放时间调整为每日 9:00 至 17:00，请同学们合理安排借阅时间。", createdAt: "2026-07-11" },
    { id: "announcement-2", title: "新书推荐专区开放", content: "图书馆二楼新书推荐专区已开放，欢迎同学们前往阅读。", createdAt: "2026-07-08" },
  ],
  settings: { openingHours: "08:00 - 22:00" },
};

const storedUser = getSessionUser();
if (!storedUser || !["admin", "student"].includes(storedUser.role)) {
  window.location.replace("index.html");
}
const user = storedUser ?? { role: "student", account: "", name: "访客" };

let data = loadData();
let activeSection = window.location.hash.slice(1) || "dashboard";
let editingEntity = null;
let bookFilters = { search: "", category: "all", availability: "all" };
let currentSearch = "";

const navRoot = document.querySelector("#portal-nav");
const main = document.querySelector("#portal-main");
const entityDialog = document.querySelector("#entity-dialog");
const entityForm = document.querySelector("#entity-form");
const entityFields = document.querySelector("#entity-form-fields");
const toastRegion = document.createElement("div");
toastRegion.className = "portal-toast";
toastRegion.setAttribute("role", "status");
toastRegion.setAttribute("aria-live", "polite");
document.body.append(toastRegion);

function getSessionUser() {
  for (const storage of [sessionStorage, localStorage]) {
    const raw = storage.getItem(USER_KEY);
    if (!raw) continue;
    try {
      return JSON.parse(raw);
    } catch {
      storage.removeItem(USER_KEY);
    }
  }
  return null;
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return structuredClone(initialData);
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Stored library data is invalid.");
    for (const key of Object.keys(initialData)) {
      if (key === "settings") {
        parsed.settings = { ...initialData.settings, ...(parsed.settings ?? {}) };
      } else if (!Array.isArray(parsed[key])) {
        parsed[key] = structuredClone(initialData[key]);
      }
    }
    for (const book of parsed.books) {
      const defaultBook = initialData.books.find((item) => item.id === book.id);
      book.totalCopies = Number.isInteger(book.totalCopies) && book.totalCopies >= 0
        ? book.totalCopies
        : defaultBook?.totalCopies ?? 1;
      book.location ||= defaultBook?.location ?? "待分配";
    }
    return parsed;
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return structuredClone(initialData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function openingHoursFromText(text) {
  const match = text.match(/(?:^|\D)(\d{1,2}):([0-5]\d)\s*(?:至|到|[-—~～])\s*(\d{1,2}):([0-5]\d)/);
  if (!match) return "";
  const startHour = Number(match[1]);
  const endHour = Number(match[3]);
  if (startHour > 23 || endHour > 23) return "";
  return `${String(startHour).padStart(2, "0")}:${match[2]} - ${String(endHour).padStart(2, "0")}:${match[4]}`;
}

function dateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function bookById(id) {
  return data.books.find((book) => book.id === id);
}

function readerById(id) {
  return data.readers.find((reader) => reader.id === id);
}

function isBookBorrowed(bookId) {
  return availableCopies(bookId) === 0;
}

function activeCopies(bookId) {
  return data.loans.filter((loan) => loan.bookId === bookId && !loan.returnedAt).length;
}

function availableCopies(bookId) {
  const book = bookById(bookId);
  return Math.max(0, (book?.totalCopies ?? 0) - activeCopies(bookId));
}

function categoryInventoryCount(categoryId) {
  return data.books
    .filter((book) => book.categoryId === categoryId)
    .reduce((count, book) => count + book.totalCopies, 0);
}

function setCategoryInventoryCount(categoryId, requestedCount) {
  const books = data.books.filter((book) => book.categoryId === categoryId);
  if (!Number.isInteger(requestedCount) || requestedCount < 0) {
    showToast("图书数量必须是大于或等于 0 的整数。");
    return false;
  }
  if (books.length === 0) {
    if (requestedCount !== 0) {
      showToast("此分类还没有图书，请先添加图书后再调整馆藏册数。");
      return false;
    }
    return true;
  }

  const borrowedCount = books.reduce((count, book) => count + activeCopies(book.id), 0);
  if (requestedCount < borrowedCount) {
    showToast(`该分类已有 ${borrowedCount} 册正在借阅，图书数量不能低于此数。`);
    return false;
  }

  let difference = requestedCount - categoryInventoryCount(categoryId);
  if (difference > 0) {
    books[0].totalCopies += difference;
  } else if (difference < 0) {
    difference = Math.abs(difference);
    for (const book of [...books].reverse()) {
      const removable = book.totalCopies - activeCopies(book.id);
      const removed = Math.min(removable, difference);
      book.totalCopies -= removed;
      difference -= removed;
      if (difference === 0) break;
    }
  }
  return true;
}

function totalInventoryCount() {
  return data.books.reduce((count, book) => count + book.totalCopies, 0);
}

function totalAvailableCopies() {
  return data.books.reduce((count, book) => count + availableCopies(book.id), 0);
}

function isOverdue(loan) {
  return !loan.returnedAt && loan.dueDate < today();
}

function statusText(status) {
  return ({
    pending: "待处理",
    approved: "已通过",
    cancelled: "已取消",
    unpaid: "待缴",
    paid: "已缴",
    active: "借阅中",
    returned: "已归还",
  })[status] ?? status;
}

function statusClass(status) {
  if (["cancelled", "unpaid"].includes(status)) return "status-pill--error";
  if (["returned", "paid", "approved"].includes(status)) return "status-pill--muted";
  return "";
}

function renderNav() {
  navRoot.replaceChildren(...NAVIGATION[user.role].map((item) => {
    if (item.section) {
      const label = document.createElement("p");
      label.className = "portal-nav__section";
      label.textContent = item.label;
      return label;
    }
    const link = document.createElement("a");
    link.className = `portal-nav__link${activeSection === item.id ? " is-active" : ""}`;
    link.href = `#${item.id}`;
    const icon = document.createElement("span");
    icon.className = "portal-nav__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = item.icon;
    const label = document.createElement("span");
    label.textContent = item.label;
    link.append(icon, label);
    return link;
  }));
}

function renderShell() {
  const section = SECTIONS[activeSection] ?? SECTIONS.dashboard;
  document.body.classList.toggle("portal-page--student", user.role === "student");
  document.title = `${section.title} · 知阅图书馆`;
  document.querySelector("#portal-date").textContent = new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "full",
  }).format(new Date());
  document.querySelector("#portal-name").textContent = user.name;
  document.querySelector("#portal-role").textContent = user.role === "admin" ? "图书管理员" : "学生读者";
  document.querySelector("#portal-avatar").textContent = user.role === "admin" ? "管" : user.name.slice(0, 1);
  document.querySelector("#opening-hours").textContent = data.settings.openingHours;
  renderNav();
}

function pageHeading(sectionId, action = "") {
  const section = SECTIONS[sectionId];
  const title = sectionId === "books" && user.role === "student" ? "图书查询" : section.title;
  const eyebrow = sectionId === "books" && user.role === "student" ? "BOOK CATALOG" : section.eyebrow;
  const description = sectionId === "books" && user.role === "student"
    ? "检索馆藏图书，查看借阅状态并在线借阅"
    : section.description;
  return `<div class="portal-page-heading">
    <div><p class="eyebrow">${escapeHtml(eyebrow)}</p><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></div>
    ${action}
  </div>`;
}

function metric(label, value, detail = "") {
  return `<article class="portal-metric"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(detail)}</small></article>`;
}

function adminDashboard() {
  const available = totalAvailableCopies();
  const activeLoans = data.loans.filter((loan) => !loan.returnedAt);
  const overdue = activeLoans.filter(isOverdue).length;
  const pending = data.reservations.filter((reservation) => reservation.status === "pending").length;
  const quickLinks = [
    ["books", "添加图书", "录入新馆藏"],
    ["loans", "办理借书", "登记图书借出"],
    ["loans", "办理还书", "处理归还图书"],
    ["readers", "添加读者", "建立读者档案"],
  ];
  return `${pageHeading("dashboard")}
    <section class="dashboard-grid">
      ${metric("馆藏总量", totalInventoryCount(), `${data.categories.length} 个图书分类`)}
      ${metric("可借图书", available, "当前可借册数")}
      ${metric("正在借阅", activeLoans.length, "借阅中的图书")}
      ${metric("逾期记录", overdue, "需要跟进")}
    </section>
    <section class="dashboard-grid">
      <div class="portal-panel"><h2>快捷操作</h2><p class="portal-panel__subtitle">常用图书馆业务入口</p>
        <div class="quick-actions">${quickLinks.map(([section, title, text], index) => `<a class="quick-action" href="#${section}" ${index === 0 ? 'data-open="book"' : ""}><span aria-hidden="true">${["＋", "⇢", "⇠", "♙"][index]}</span><strong>${title}</strong><small>${text}</small></a>`).join("")}</div>
      </div>
      <div class="portal-panel"><h2>运营数据</h2><p class="portal-panel__subtitle">今日关注事项</p>
        <div class="operations-list"><p>注册读者 <strong>${data.readers.length} 人</strong></p><p>逾期未还 <strong>${overdue} 条</strong></p><p>待处理预约 <strong>${pending} 条</strong></p></div>
      </div>
    </section>
    <section class="portal-panel"><div class="panel-heading"><div><h2>热门图书</h2><p class="portal-panel__subtitle">馆内精选推荐</p></div><a href="#books">查看全部</a></div>
      <div class="portal-card-grid">${data.books.slice(0, 4).map((book) => bookCard(book, true)).join("")}</div>
    </section>`;
}

function studentDashboard() {
  const ownLoans = data.loans.filter((loan) => loan.readerId === user.account && !loan.returnedAt);
  const overdue = ownLoans.filter(isOverdue).length;
  const ownReservations = data.reservations.filter((reservation) => reservation.readerId === user.account && reservation.status === "pending");
  return `<div class="portal-page-heading">
      <div><p class="eyebrow">LIBRARY DASHBOARD</p><h1>你好，${escapeHtml(user.name)} 同学</h1><p>在书香中遇见更好的自己</p></div>
    </div>
    <section class="dashboard-banner">
      <div><p class="dashboard-banner__eyebrow">MY READING SPACE</p><h2>每一次翻阅，都是一次新的发现</h2><p>探索知识，享受阅读，让图书馆成为你的第二课堂。</p></div>
      <svg class="dashboard-banner__book" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5c2.8-.8 5.4-.2 8 1.4v12c-2.6-1.6-5.2-2.2-8-1.4v-12Zm16 0c-2.8-.8-5.4-.2-8 1.4v12c2.6-1.6 5.2-2.2 8-1.4v-12Z"/></svg>
    </section>
    <section class="portal-metrics student-dashboard-metrics">${metric("当前借阅", ownLoans.length, "查看我的借阅")}${metric("逾期图书", overdue, "请及时归还")}${metric("我的预约", ownReservations.length, "预约申请记录")}</section>
    <section class="student-dashboard-grid">
      <div class="portal-panel"><div class="panel-heading"><div><h2>热门图书</h2><p class="portal-panel__subtitle">馆内精选推荐</p></div><a href="#books">查看更多</a></div>
        <div class="student-dashboard-books">${data.books.slice(0, 4).map((book) => bookCard(book, false)).join("")}</div>
      </div>
      <div class="portal-panel"><div class="panel-heading"><div><h2>通知公告</h2><p class="portal-panel__subtitle">图书馆最新动态</p></div><a href="#announcements">全部</a></div>
        ${data.announcements.slice(0, 2).map(announcementCard).join("")}
      </div>
    </section>`;
}

function bookCard(book, compact) {
  const category = data.categories.find((item) => item.id === book.categoryId)?.name ?? "未分类";
  const borrowed = isBookBorrowed(book.id);
  const available = availableCopies(book.id);
  const areaLetter = book.location.match(/^\s*([A-Z])(?:区|-)/i)?.[1]?.toUpperCase() ?? "—";
  const action = user.role === "student"
    ? `<button class="text-button" data-action="${borrowed ? "reserve-book" : "borrow-book"}" data-id="${escapeHtml(book.id)}">${borrowed ? "预约" : "借阅"}</button>`
    : "";
  return `<article class="book-card portal-book-card ${compact ? "portal-book-card--compact" : ""}">
    <span class="book-card__cover" aria-hidden="true">${areaLetter}</span>
    <div class="book-card__details"><h3 class="book-card__title">${escapeHtml(book.title)}</h3>
      <p class="book-card__metadata">${escapeHtml(book.author)} · ${escapeHtml(book.publisher || category)}</p>
      <p class="book-card__status ${borrowed ? "book-card__status--borrowed" : "book-card__status--available"}">${available}/${book.totalCopies}可借</p>
      <p class="book-card__location">${escapeHtml(book.location)}</p>
      ${action}
    </div>
  </article>`;
}

function categoryOptions(selected = "") {
  return data.categories.map((category) => `<option value="${escapeHtml(category.id)}" ${selected === category.id ? "selected" : ""}>${escapeHtml(category.name)}</option>`).join("");
}

function readerOptions(selected = "") {
  return data.readers.map((reader) => `<option value="${escapeHtml(reader.id)}" ${selected === reader.id ? "selected" : ""}>${escapeHtml(reader.name)}（${escapeHtml(reader.id)}）</option>`).join("");
}

function bookOptions(selected = "") {
  return data.books.map((book) => `<option value="${escapeHtml(book.id)}" ${selected === book.id ? "selected" : ""}>${escapeHtml(book.title)}</option>`).join("");
}

function tablePage(section, headers, rows, toolbar = "") {
  return `${pageHeading(section, toolbar)}<div class="portal-table-wrap"><table class="portal-table"><thead><tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead><tbody>${rows || `<tr><td class="portal-empty" colspan="${headers.length}">暂无记录</td></tr>`}</tbody></table></div>`;
}

function categoryPage() {
  const rows = data.categories.map((item) => `<tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.description)}</td><td>${categoryInventoryCount(item.id)}</td><td>${rowActions(item.id)}</td></tr>`).join("");
  return tablePage("categories", ["分类名称", "分类说明", "图书数量", "操作"], rows, addButton("category", "添加分类"));
}

function booksPage() {
  if (user.role === "student") return studentBooksPage();
  const rows = data.books.filter((book) => matchesSearch([book.title, book.author, book.isbn, book.publisher].join(" ")))
    .map((book) => `<tr><td><strong>${escapeHtml(book.title)}</strong></td><td>${escapeHtml(book.author)}</td><td>${escapeHtml(book.isbn)}</td><td>${escapeHtml(data.categories.find((item) => item.id === book.categoryId)?.name ?? "未分类")}</td><td>${escapeHtml(book.publisher)}</td><td>${availableCopies(book.id)}/${book.totalCopies} 可借</td><td>${escapeHtml(book.location)}</td><td><span class="status-pill ${isBookBorrowed(book.id) ? "status-pill--error" : ""}">${isBookBorrowed(book.id) ? "已借出" : "可借"}</span></td><td>${rowActions(book.id)}</td></tr>`).join("");
  return tablePage("books", ["书名", "作者", "ISBN", "分类", "出版社", "可借册数", "馆藏位置", "状态", "操作"], rows,
    `${addButton("book", "添加图书")}<input class="portal-search" data-search value="${escapeHtml(currentSearch)}" placeholder="搜索书名、作者或 ISBN" aria-label="搜索图书">`);
}

function studentBooksPage() {
  const toolbar = `<input class="portal-search" data-search value="${escapeHtml(currentSearch)}" placeholder="搜索书名、作者或 ISBN" aria-label="搜索图书">
    <select class="portal-select" data-category-filter aria-label="按分类筛选"><option value="all" ${bookFilters.category === "all" ? "selected" : ""}>全部分类</option>${categoryOptions(bookFilters.category)}</select>
    <select class="portal-select" data-availability-filter aria-label="按借阅状态筛选"><option value="all" ${bookFilters.availability === "all" ? "selected" : ""}>全部状态</option><option value="available" ${bookFilters.availability === "available" ? "selected" : ""}>可借阅</option><option value="borrowed" ${bookFilters.availability === "borrowed" ? "selected" : ""}>已借出</option></select>`;
  const books = data.books.filter((book) => {
    const textMatches = matchesSearch([book.title, book.author, book.isbn].join(" "));
    const categoryMatches = bookFilters.category === "all" || book.categoryId === bookFilters.category;
    const borrowed = isBookBorrowed(book.id);
    const availabilityMatches = bookFilters.availability === "all"
      || (bookFilters.availability === "borrowed" ? borrowed : !borrowed);
    return textMatches && categoryMatches && availabilityMatches;
  });
  return `${pageHeading("books", toolbar)}<div class="portal-card-grid">${books.length ? books.map((book) => bookCard(book, false)).join("") : '<p class="portal-empty">没有找到符合条件的图书。</p>'}</div>`;
}

function readersPage() {
  const rows = data.readers.filter((reader) => matchesSearch([reader.id, reader.name, reader.className].join(" ")))
    .map((reader) => `<tr><td>${escapeHtml(reader.id)}</td><td>${escapeHtml(reader.name)}</td><td>${escapeHtml(reader.className)}</td><td>${escapeHtml(reader.phone)}</td><td>${data.loans.filter((loan) => loan.readerId === reader.id && !loan.returnedAt).length}</td><td>${rowActions(reader.id)}</td></tr>`).join("");
  return tablePage("readers", ["学号", "姓名", "班级", "联系电话", "当前借阅", "操作"], rows, `${addButton("reader", "添加读者")}<input class="portal-search" data-search value="${escapeHtml(currentSearch)}" placeholder="搜索姓名或学号" aria-label="搜索读者">`);
}

function loansPage() {
  const loans = data.loans.filter((loan) => user.role === "admin" || loan.readerId === user.account);
  const rows = loans.map((loan) => {
    const book = bookById(loan.bookId);
    const reader = readerById(loan.readerId);
    const status = loan.returnedAt ? "returned" : isOverdue(loan) ? "unpaid" : "active";
    const label = loan.returnedAt ? "已归还" : isOverdue(loan) ? "逾期未还" : "借阅中";
    const action = user.role === "admin" && !loan.returnedAt
      ? `<button class="text-button" data-action="return-loan" data-id="${escapeHtml(loan.id)}">登记归还</button>`
      : "";
    return `<tr><td>${escapeHtml(reader?.name ?? "读者已删除")}<small class="table-subtext">${escapeHtml(loan.readerId)}</small></td><td>${escapeHtml(book?.title ?? "图书已删除")}</td><td>${escapeHtml(loan.borrowedAt)}</td><td>${escapeHtml(loan.dueDate)}</td><td><span class="status-pill ${status === "unpaid" ? "status-pill--error" : status === "returned" ? "status-pill--muted" : ""}">${label}</span></td><td>${action}</td></tr>`;
  }).join("");
  const toolbar = user.role === "admin" ? addButton("loan", "登记借阅") : "";
  return tablePage("loans", ["读者", "借阅图书", "借阅时间", "应还日期", "状态", "操作"], rows, toolbar);
}

function reservationsPage() {
  const reservations = data.reservations.filter((item) => user.role === "admin" || item.readerId === user.account);
  const rows = reservations.map((item) => {
    const book = bookById(item.bookId);
    const reader = readerById(item.readerId);
    const action = user.role === "admin" && item.status === "pending"
      ? `<button class="text-button" data-action="approve-reservation" data-id="${escapeHtml(item.id)}">通过</button><button class="text-button text-button--danger" data-action="cancel-reservation" data-id="${escapeHtml(item.id)}">取消</button>`
      : "";
    return `<tr><td>${escapeHtml(reader?.name ?? "读者已删除")}<small class="table-subtext">${escapeHtml(item.readerId)}</small></td><td>${escapeHtml(book?.title ?? "图书已删除")}</td><td>${escapeHtml(item.reservedAt)}</td><td><span class="status-pill ${statusClass(item.status)}">${statusText(item.status)}</span></td><td>${action}</td></tr>`;
  }).join("");
  return tablePage("reservations", ["读者", "预约图书", "预约时间", "状态", "操作"], rows,
    user.role === "student" ? addButton("reservation", "预约图书") : "");
}

function finesPage() {
  const fines = data.fines.filter((fine) => user.role === "admin" || fine.readerId === user.account);
  const rows = fines.map((fine) => {
    const reader = readerById(fine.readerId);
    const book = bookById(fine.bookId);
    const action = user.role === "student" && fine.status === "unpaid"
      ? `<button class="text-button" data-action="pay-fine" data-id="${escapeHtml(fine.id)}">模拟缴费</button>`
      : "";
    return `<tr><td>${escapeHtml(reader?.name ?? "读者已删除")}<small class="table-subtext">${escapeHtml(fine.readerId)}</small></td><td>${escapeHtml(book?.title ?? "图书已删除")}</td><td>¥${escapeHtml(fine.amount)}</td><td>${escapeHtml(fine.reason)}</td><td>${escapeHtml(fine.createdAt)}</td><td><span class="status-pill ${statusClass(fine.status)}">${statusText(fine.status)}</span></td><td>${action}</td></tr>`;
  }).join("");
  return tablePage("fines", ["读者", "相关图书", "金额", "原因", "创建日期", "状态", "操作"], rows,
    user.role === "admin" ? addButton("fine", "登记罚款") : "");
}

function announcementCard(item) {
  return `<article class="portal-announcement"><time class="portal-announcement__date">${escapeHtml(item.createdAt)}</time><div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.content)}</p>${user.role === "admin" ? `<div class="table-actions">${rowActions(item.id)}</div>` : ""}</div></article>`;
}

function announcementsPage() {
  const action = user.role === "admin" ? addButton("announcement", "发布公告") : "";
  return `${pageHeading("announcements", action)}<div class="portal-announcements">${[...data.announcements].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(announcementCard).join("") || '<p class="portal-empty">暂无公告。</p>'}</div>`;
}

function resourcesPage() {
  return `${pageHeading("resources")}<section class="portal-panel resource-frame-panel"><p class="portal-panel__subtitle">在馆内按资源分类聚合检索开放学术图书和公共数字馆藏。</p><a class="button-primary" href="resources.html">打开开放资源检索 →</a></section>`;
}

function addButton(entity, label) {
  return `<button class="button-primary" type="button" data-add="${entity}">＋ ${label}</button>`;
}

function rowActions(id) {
  return `<div class="table-actions"><button class="text-button" data-edit="${escapeHtml(id)}">编辑</button><button class="text-button text-button--danger" data-delete="${escapeHtml(id)}">删除</button></div>`;
}

function matchesSearch(value) {
  const search = currentSearch.trim().toLowerCase();
  return !search || value.toLowerCase().includes(search);
}

function renderPage() {
  if (!SECTIONS[activeSection] || (user.role === "student" && ["categories", "readers"].includes(activeSection))) {
    activeSection = "dashboard";
    window.location.hash = activeSection;
  }
  renderShell();
  const renderers = {
    dashboard: user.role === "admin" ? adminDashboard : studentDashboard,
    categories: categoryPage,
    books: booksPage,
    readers: readersPage,
    loans: loansPage,
    reservations: reservationsPage,
    fines: finesPage,
    announcements: announcementsPage,
    resources: resourcesPage,
  };
  main.innerHTML = renderers[activeSection]();
  bindPageEvents();
}

function field(name, label, options = {}) {
  const { type = "text", value = "", required = true, choices = [], placeholder = "", readonly = false, min, max, step } = options;
  let control;
  if (choices.length) {
    control = `<select name="${name}" ${required ? "required" : ""}>${choices.map((choice) => `<option value="${escapeHtml(choice.value)}" ${choice.value === value ? "selected" : ""}>${escapeHtml(choice.label)}</option>`).join("")}</select>`;
  } else if (type === "textarea") {
    control = `<textarea name="${name}" ${required ? "required" : ""} placeholder="${escapeHtml(placeholder)}">${escapeHtml(value)}</textarea>`;
  } else {
    control = `<input name="${name}" type="${type}" value="${escapeHtml(value)}" ${required ? "required" : ""} ${readonly ? "readonly" : ""} ${min !== undefined ? `min="${min}"` : ""} ${max !== undefined ? `max="${max}"` : ""} ${step !== undefined ? `step="${step}"` : ""} placeholder="${escapeHtml(placeholder)}">`;
  }
  return `<label class="entity-field"><span>${escapeHtml(label)}</span>${control}</label>`;
}

function openEntityDialog(entity, record = null) {
  if (user.role !== "admin" && !["reservation"].includes(entity)) return;
  editingEntity = { entity, id: record?.id ?? null };
  const definitions = {
    category: {
      title: record ? "编辑分类" : "添加分类",
      values: { name: record?.name ?? "", description: record?.description ?? "", bookCount: record ? categoryInventoryCount(record.id) : 0 },
      fields: (v) => field("name", "分类名称", { value: v.name, placeholder: "例如：计算机科学" })
        + field("description", "分类说明", { value: v.description })
        + field("bookCount", "图书数量（馆藏册数）", { value: v.bookCount, type: "number", min: 0, step: 1 }),
    },
    book: {
      title: record ? "编辑图书" : "添加图书",
      values: {
        title: record?.title ?? "", author: record?.author ?? "", isbn: record?.isbn ?? "",
        categoryId: record?.categoryId ?? data.categories[0]?.id ?? "", publisher: record?.publisher ?? "",
        totalCopies: record?.totalCopies ?? 1, location: record?.location ?? "",
      },
      fields: (v) => field("title", "书名", { value: v.title }) + field("author", "作者", { value: v.author })
        + field("isbn", "ISBN", { value: v.isbn }) + field("categoryId", "图书分类", { value: v.categoryId, choices: data.categories.map((item) => ({ value: item.id, label: item.name })) })
        + field("publisher", "出版社", { value: v.publisher })
        + field("totalCopies", "馆藏册数", { value: v.totalCopies, type: "number", min: 1, step: 1 })
        + field("location", "馆藏位置", { value: v.location, placeholder: "例如：A区-01架" }),
    },
    reader: {
      title: record ? "编辑读者" : "添加读者",
      values: { id: record?.id ?? "", name: record?.name ?? "", className: record?.className ?? "", phone: record?.phone ?? "" },
      fields: (v) => field("id", "学号", { value: v.id, required: !record, readonly: Boolean(record) }) + field("name", "姓名", { value: v.name })
        + field("className", "班级", { value: v.className }) + field("phone", "联系电话", { value: v.phone, required: false, type: "tel" }),
    },
    loan: {
      title: "登记借阅",
      values: { readerId: "", bookId: data.books.find((book) => !isBookBorrowed(book.id))?.id ?? "", dueDate: dateAfter(30) },
      fields: (v) => field("readerId", "读者", { value: v.readerId, choices: data.readers.map((item) => ({ value: item.id, label: `${item.name}（${item.id}）` })) })
        + field("bookId", "图书", { value: v.bookId, choices: data.books.filter((book) => !isBookBorrowed(book.id)).map((item) => ({ value: item.id, label: item.title })) })
        + field("dueDate", "应还日期", { value: v.dueDate, type: "date" }),
    },
    reservation: {
      title: "预约图书",
      values: { bookId: data.books.find((book) => isBookBorrowed(book.id))?.id ?? data.books[0]?.id ?? "" },
      fields: (v) => field("bookId", "选择图书", { value: v.bookId, choices: data.books.map((item) => ({ value: item.id, label: `${item.title}${isBookBorrowed(item.id) ? "（已借出）" : "（可借）"}` })) }),
    },
    fine: {
      title: "登记罚款",
      values: { readerId: data.readers[0]?.id ?? "", bookId: data.books[0]?.id ?? "", amount: "5", reason: "逾期归还" },
      fields: (v) => field("readerId", "读者", { value: v.readerId, choices: data.readers.map((item) => ({ value: item.id, label: `${item.name}（${item.id}）` })) })
        + field("bookId", "相关图书", { value: v.bookId, choices: data.books.map((item) => ({ value: item.id, label: item.title })) })
        + field("amount", "金额（元）", { value: v.amount, type: "number" }) + field("reason", "罚款原因", { value: v.reason }),
    },
    announcement: {
      title: record ? "编辑公告" : "发布公告",
      values: {
        title: record?.title ?? "", content: record?.content ?? "", createdAt: record?.createdAt ?? today(),
        openingHours: openingHoursFromText(record?.content ?? "") || data.settings.openingHours,
      },
      fields: (v) => field("title", "公告标题", { value: v.title }) + field("content", "公告内容", { value: v.content, type: "textarea" })
        + field("createdAt", "发布日期", { value: v.createdAt, type: "date" })
        + field("openingHours", "开放时间（自动识别，可手动调整）", { value: v.openingHours, placeholder: "08:00 - 22:00" }),
    },
  };
  const definition = definitions[entity];
  if (!definition) return;
  document.querySelector("#entity-form-title").textContent = definition.title;
  entityFields.innerHTML = definition.fields(definition.values);
  entityForm.dataset.entity = entity;
  if (entity === "announcement") {
    const contentField = entityFields.querySelector('[name="content"]');
    const hoursField = entityFields.querySelector('[name="openingHours"]');
    contentField.addEventListener("input", () => {
      hoursField.value = openingHoursFromText(contentField.value) || data.settings.openingHours;
    });
  }
  entityDialog.showModal();
}

function getEntityCollection(entity) {
  return ({
    category: data.categories,
    book: data.books,
    reader: data.readers,
    announcement: data.announcements,
  })[entity];
}

function handleEntitySubmit(event) {
  event.preventDefault();
  if (!editingEntity) return;
  const values = Object.fromEntries(new FormData(entityForm));
  const { entity, id } = editingEntity;
  if (entity === "category") {
    if (data.categories.some((item) => item.name.toLowerCase() === values.name.trim().toLowerCase() && item.id !== id)) {
      showToast("分类名称已存在。");
      return;
    }
  }
  if (entity === "reader" && !id && data.readers.some((reader) => reader.id === values.id.trim())) {
    showToast("该学号已登记。");
    return;
  }
  if (entity === "book" && data.books.some((book) => book.isbn === values.isbn.trim() && book.id !== id)) {
    showToast("ISBN 已存在，请核对后重试。");
    return;
  }
  if (entity === "category") {
    const requestedCount = Number(values.bookCount);
    if (!setCategoryInventoryCount(id ?? "", requestedCount)) return;
    if (!id && requestedCount !== 0) {
      showToast("请先创建分类，再添加图书并调整馆藏册数。");
      return;
    }
    delete values.bookCount;
  }
  if (entity === "book") {
    const totalCopies = Number(values.totalCopies);
    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      showToast("馆藏册数必须是大于 0 的整数。");
      return;
    }
    if (id && totalCopies < activeCopies(id)) {
      showToast(`此书已有 ${activeCopies(id)} 册正在借阅，馆藏册数不能低于此数。`);
      return;
    }
    values.totalCopies = totalCopies;
  }
  if (entity === "announcement") {
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d\s*-\s*(?:[01]\d|2[0-3]):[0-5]\d$/.test(values.openingHours.trim())) {
      showToast("开放时间请按“08:00 - 22:00”格式填写。");
      return;
    }
    data.settings.openingHours = values.openingHours.trim();
    delete values.openingHours;
  }

  if (["category", "book", "reader", "announcement"].includes(entity)) {
    const collection = getEntityCollection(entity);
    if (id) {
      const index = collection.findIndex((item) => item.id === id);
      collection[index] = { ...collection[index], ...values };
    } else {
      const record = { ...values, id: entity === "reader" ? values.id.trim() : makeId(entity) };
      if (entity === "reader") delete record.id;
      collection.unshift(entity === "reader" ? { ...record, id: values.id.trim() } : record);
    }
  } else if (entity === "loan") {
    if (data.loans.some((loan) => loan.readerId === values.readerId && loan.bookId === values.bookId && !loan.returnedAt)) {
      showToast("该读者已经借阅此书。");
      return;
    }
    if (isBookBorrowed(values.bookId)) {
      showToast("此书已借出，请选择其他图书。");
      return;
    }
    data.loans.unshift({ id: makeId("loan"), ...values, borrowedAt: today(), returnedAt: "" });
  } else if (entity === "reservation") {
    if (!isBookBorrowed(values.bookId)) {
      showToast("此书当前可借阅，请直接借阅。");
      return;
    }
    if (data.reservations.some((item) => item.readerId === user.account && item.bookId === values.bookId && item.status === "pending")) {
      showToast("你已预约此书，请勿重复提交。");
      return;
    }
    data.reservations.unshift({ id: makeId("reservation"), readerId: user.account, bookId: values.bookId, reservedAt: today(), status: "pending" });
  } else if (entity === "fine") {
    data.fines.unshift({ id: makeId("fine"), ...values, amount: Number(values.amount), status: "unpaid", createdAt: today() });
  }

  saveData();
  entityDialog.close();
  editingEntity = null;
  renderPage();
  showToast("已保存。");
}

function deleteEntity(entity, id) {
  const collection = getEntityCollection(entity);
  const record = collection?.find((item) => item.id === id);
  if (!record) return;
  if (entity === "category" && data.books.some((book) => book.categoryId === id)) {
    showToast("该分类下仍有图书，请先调整图书分类。");
    return;
  }
  if (entity === "category" && data.categories.length === 1) {
    showToast("请至少保留一个图书分类。");
    return;
  }
  if (entity === "book" && data.loans.some((loan) => loan.bookId === id && !loan.returnedAt)) {
    showToast("此书仍在借阅中，暂不能删除。");
    return;
  }
  if (entity === "reader" && (data.loans.some((loan) => loan.readerId === id && !loan.returnedAt)
    || data.reservations.some((reservation) => reservation.readerId === id && reservation.status === "pending"))) {
    showToast("该读者仍有未结借阅或预约，暂不能删除。");
    return;
  }
  collection.splice(collection.indexOf(record), 1);
  saveData();
  renderPage();
  showToast("记录已删除。");
}

function returnLoan(id) {
  const loan = data.loans.find((item) => item.id === id);
  if (!loan || loan.returnedAt) return;
  loan.returnedAt = today();
  if (isOverdue({ ...loan, returnedAt: "" })) {
    const alreadyFined = data.fines.some((fine) => fine.readerId === loan.readerId && fine.bookId === loan.bookId && fine.reason === "逾期归还");
    if (!alreadyFined) data.fines.unshift({
      id: makeId("fine"), readerId: loan.readerId, bookId: loan.bookId, amount: 5,
      reason: "逾期归还", status: "unpaid", createdAt: today(),
    });
  }
  saveData();
  renderPage();
  showToast("已登记归还。");
}

function approveReservation(id) {
  const reservation = data.reservations.find((item) => item.id === id && item.status === "pending");
  if (!reservation) return;
  if (availableCopies(reservation.bookId) === 0) {
    showToast("此书仍在借阅中，归还后再处理预约。");
    return;
  }
  reservation.status = "approved";
  data.loans.unshift({
    id: makeId("loan"), bookId: reservation.bookId, readerId: reservation.readerId,
    borrowedAt: today(), dueDate: dateAfter(30), returnedAt: "",
  });
  saveData();
  renderPage();
  showToast("预约已通过，并已登记借阅。");
}

function borrowBook(id) {
  if (isBookBorrowed(id)) {
    showToast("此书刚刚被借出，请提交预约。");
    renderPage();
    return;
  }
  data.loans.unshift({
    id: makeId("loan"), bookId: id, readerId: user.account,
    borrowedAt: today(), dueDate: dateAfter(30), returnedAt: "",
  });
  saveData();
  renderPage();
  showToast("借阅成功，应还日期：" + dateAfter(30));
}

function reserveBook(id) {
  if (!isBookBorrowed(id)) {
    showToast("此书当前可借阅，请直接借阅。");
    renderPage();
    return;
  }
  if (data.reservations.some((item) => item.readerId === user.account && item.bookId === id && item.status === "pending")) {
    showToast("你已预约此书。");
    return;
  }
  data.reservations.unshift({ id: makeId("reservation"), bookId: id, readerId: user.account, reservedAt: today(), status: "pending" });
  saveData();
  renderPage();
  showToast("预约申请已提交。");
}

function handleAction(action, id) {
  if (action === "return-loan" && user.role === "admin") return returnLoan(id);
  if (action === "approve-reservation" && user.role === "admin") return approveReservation(id);
  if (action === "cancel-reservation" && user.role === "admin") {
    const reservation = data.reservations.find((item) => item.id === id);
    if (reservation) reservation.status = "cancelled";
  }
  if (action === "pay-fine" && user.role === "student") {
    const fine = data.fines.find((item) => item.id === id && item.readerId === user.account);
    if (fine) fine.status = "paid";
    showToast("演示缴费已完成。");
  }
  if (action === "borrow-book" && user.role === "student") return borrowBook(id);
  if (action === "reserve-book" && user.role === "student") return reserveBook(id);
  saveData();
  renderPage();
}

function bindPageEvents() {
  main.querySelectorAll("[data-add]").forEach((button) => button.addEventListener("click", () => openEntityDialog(button.dataset.add)));
  main.querySelectorAll("[data-open='book']").forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    activeSection = "books";
    window.location.hash = "books";
    renderPage();
    openEntityDialog("book");
  }));
  main.querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => {
    const entity = ({ categories: "category", books: "book", readers: "reader", announcements: "announcement" })[activeSection];
    const record = getEntityCollection(entity)?.find((item) => item.id === button.dataset.edit);
    if (record) openEntityDialog(entity, record);
  }));
  main.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", () => {
    const entity = ({ categories: "category", books: "book", readers: "reader", announcements: "announcement" })[activeSection];
    deleteEntity(entity, button.dataset.delete);
  }));
  main.querySelectorAll("[data-action]").forEach((button) => button.addEventListener("click", () => handleAction(button.dataset.action, button.dataset.id)));
  const searchInput = main.querySelector("[data-search]");
  if (searchInput) searchInput.addEventListener("input", () => {
    currentSearch = searchInput.value;
    renderPage();
    const replacement = main.querySelector("[data-search]");
    replacement?.focus();
    replacement?.setSelectionRange(currentSearch.length, currentSearch.length);
  });
  main.querySelector("[data-category-filter]")?.addEventListener("change", (event) => {
    bookFilters.category = event.target.value;
    renderPage();
  });
  main.querySelector("[data-availability-filter]")?.addEventListener("change", (event) => {
    bookFilters.availability = event.target.value;
    renderPage();
  });
}

function showToast(message) {
  toastRegion.textContent = message;
  toastRegion.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toastRegion.classList.remove("is-visible"), 2600);
}

entityForm.addEventListener("submit", handleEntitySubmit);
document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => entityDialog.close()));
document.querySelector("#logout-button").addEventListener("click", () => {
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(USER_KEY);
  window.location.replace("index.html");
});
window.addEventListener("hashchange", () => {
  activeSection = window.location.hash.slice(1) || "dashboard";
  renderPage();
});

renderPage();
