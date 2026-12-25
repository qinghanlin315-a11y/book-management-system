const categories = {
  academic: {
    description: "同行评审的研究性著作，涵盖人文社科与科技医学。",
    catalogs: [
      catalog("DOAB", "开放获取、同行评审的学术专著", (query) => `https://directory.doabooks.org/search?query=${encodeURIComponent(query)}`, true),
      catalog("OAPEN Library", "开放获取学术图书，侧重人文社科", (query) => `https://library.oapen.org/discover?query=${encodeURIComponent(query)}`, true),
    ],
    searchers: [searchDoab, searchOapen],
  },
  textbooks: {
    description: "开放授权、经过评审的高等教育教科书。",
    catalogs: [
      catalog("Open Textbook Library", "商业、工程、法律等开放教科书", (query) => `https://open.umn.edu/opentextbooks/textbooks?term=${encodeURIComponent(query)}`),
    ],
  },
  stem: {
    description: "科技与医学方向的开放获取研究图书。",
    catalogs: [
      catalog("IntechOpen", "科技与医学领域开放获取图书", (query) => `https://www.intechopen.com/search?query=${encodeURIComponent(query)}`),
      catalog("Taylor & Francis Open Access", "开放获取科技、医学及学术图书", (query) => `https://www.taylorfrancis.com/search?openAccess=true&query=${encodeURIComponent(query)}`),
    ],
  },
  humanities: {
    description: "人文与社会科学领域的开放学术出版物。",
    catalogs: [
      catalog("OAPEN Library", "开放获取人文社科学术图书", (query) => `https://library.oapen.org/discover?query=${encodeURIComponent(query)}`, true),
      catalog("Open Book Publishers", "人文与社会科学开放学术出版", (query) => `https://www.openbookpublishers.com/search?query=${encodeURIComponent(query)}`),
      catalog("Taylor & Francis Open Access", "开放获取学术图书", (query) => `https://www.taylorfrancis.com/search?openAccess=true&query=${encodeURIComponent(query)}`),
    ],
    searchers: [searchOapen],
  },
  "public-domain": {
    description: "可公开阅读的经典文学与公版数字馆藏；各条目授权状态以原平台记录为准。",
    catalogs: [
      catalog("Project Gutenberg", "公版经典电子书；目录通过 Gutendex 公共 API 检索", (query) => `https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(query)}`, true),
      catalog("Internet Archive", "数字图书与可借阅馆藏", (query) => `https://archive.org/search?query=${encodeURIComponent(query)}`, true),
      catalog("Open Library", "图书目录与数字借阅", (query) => `https://openlibrary.org/search?q=${encodeURIComponent(query)}`, true),
      catalog("HathiTrust", "高校图书馆联合数字馆藏", (query) => `https://catalog.hathitrust.org/Search/Home?lookfor=${encodeURIComponent(query)}&searchtype=all`),
      catalog("Standard Ebooks", "精心排版的公版经典电子书", (query) => `https://standardebooks.org/ebooks?query=${encodeURIComponent(query)}`),
      catalog("青空文库", "日本文学公版电子图书馆", () => "https://www.aozora.gr.jp/"),
    ],
    searchers: [searchGutendex, searchInternetArchive, searchOpenLibrary],
  },
  "rare-books": {
    description: "华语世界公共版权领域的古籍善本与古籍影像。",
    catalogs: [
      catalog("书格", "开放在线古籍图书馆", (query) => `https://www.shuge.org/?s=${encodeURIComponent(query)}`),
    ],
  },
  arabic: {
    description: "阿拉伯语现代与古典书籍。",
    catalogs: [
      catalog("Hindawi Foundation", "阿拉伯语免费阅读与下载资源", (query) => `https://www.hindawi.org/search/?q=${encodeURIComponent(query)}`),
    ],
  },
  reports: {
    description: "研究报告、公共政策与国家科学院出版物。",
    catalogs: [
      catalog("National Academies Press", "美国国家科学院等机构出版物", (query) => `https://nap.nationalacademies.org/search/?term=${encodeURIComponent(query)}`),
      catalog("Internet Archive", "数字化报告与文献馆藏", (query) => `https://archive.org/search?query=${encodeURIComponent(query)}%20AND%20mediatype%3Atexts`, true),
    ],
    searchers: [searchInternetArchive],
  },
};

function catalog(name, description, searchUrl, apiAvailable = false) {
  return { name, description, searchUrl, apiAvailable };
}

function result(title, author, year, source, url) {
  return { title, author, year, source, url };
}

async function searchDoab(query) {
  return searchDspace(
    `https://directory.doabooks.org/server/api/discover/search/objects?query=${encodeURIComponent(query)}&size=8`,
    "DOAB",
  );
}

async function searchOapen(query) {
  return searchDspace(
    `https://library.oapen.org/server/api/discover/search/objects?query=${encodeURIComponent(query)}&size=8`,
    "OAPEN Library",
  );
}

async function searchDspace(url, source) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`${source} 返回 HTTP ${response.status}`);
  const data = await response.json();
  const objects = data?._embedded?.searchResult?._embedded?.objects ?? [];

  return objects.map((item) => {
    const indexed = item?._embedded?.indexableObject ?? item;
    const metadata = indexed?.metadata ?? {};
    const value = (...keys) => {
      for (const key of keys) {
        const entry = metadata[key];
        if (Array.isArray(entry) && entry[0]?.value) return entry[0].value;
      }
      return "";
    };
    const title = value("dc.title", "dc.title.alternative") || indexed?.name || "未命名书目";
    const author = value("dc.contributor.author", "dc.creator") || "作者信息未提供";
    const year = value("dc.date.issued", "dc.date") || "";
    const handle = value("dc.identifier.uri") || (item?.handle ? `https://hdl.handle.net/${item.handle}` : `https://hdl.handle.net/20.500.12657/${indexed?.id ?? item?.id ?? ""}`);
    return result(title, author, year, source, handle);
  });
}

async function searchGutendex(query) {
  const response = await fetch(`https://gutendex.com/books/?search=${encodeURIComponent(query)}&page=1`);
  if (!response.ok) throw new Error(`Gutendex 返回 HTTP ${response.status}`);
  const data = await response.json();
  return (data.results ?? []).map((book) => result(
    book.title,
    book.authors?.map((author) => author.name).join(", ") || "作者信息未提供",
    book.download_count ? `下载 ${book.download_count} 次` : "",
    "Project Gutenberg · Gutendex",
    `https://www.gutenberg.org/ebooks/${book.id}`,
  ));
}

async function searchInternetArchive(query) {
  const params = new URLSearchParams({
    q: `(${query.replaceAll('"', "")}) AND mediatype:texts`,
    "fl[]": "title,creator,date,identifier",
    rows: "8",
    page: "1",
    output: "json",
  });
  const response = await fetch(`https://archive.org/advancedsearch.php?${params}`);
  if (!response.ok) throw new Error(`Internet Archive 返回 HTTP ${response.status}`);
  const data = await response.json();
  return (data.response?.docs ?? []).map((book) => result(
    book.title || "未命名书目",
    Array.isArray(book.creator) ? book.creator.join(", ") : book.creator || "作者信息未提供",
    book.date || "",
    "Internet Archive",
    `https://archive.org/details/${encodeURIComponent(book.identifier)}`,
  ));
}

async function searchOpenLibrary(query) {
  const params = new URLSearchParams({
    q: query,
    limit: "8",
    fields: "title,author_name,first_publish_year,key",
  });
  const response = await fetch(`https://openlibrary.org/search.json?${params}`);
  if (!response.ok) throw new Error(`Open Library 返回 HTTP ${response.status}`);
  const data = await response.json();
  return (data.docs ?? []).map((book) => result(
    book.title || "未命名书目",
    book.author_name?.join(", ") || "作者信息未提供",
    book.first_publish_year || "",
    "Open Library",
    `https://openlibrary.org${book.key}`,
  ));
}

const categorySelect = document.querySelector("#category");
const categoryDescription = document.querySelector("#category-description");
const catalogList = document.querySelector("#catalog-list");
const searchForm = document.querySelector("#resource-search-form");
const queryInput = document.querySelector("#query");
const resultList = document.querySelector("#result-list");
const resultSummary = document.querySelector("#result-summary");
const searchErrors = document.querySelector("#search-errors");
let currentSearch = 0;

function renderCatalogs() {
  const category = categories[categorySelect.value];
  categoryDescription.textContent = category.description;
  catalogList.replaceChildren(...category.catalogs.map((item) => {
    const link = document.createElement("a");
    link.className = "catalog-link";
    link.href = item.searchUrl(queryInput.value.trim());
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const name = document.createElement("span");
    name.textContent = item.name;
    const type = document.createElement("span");
    type.className = "catalog-link__type";
    type.textContent = item.apiAvailable ? "馆内 API" : "站外检索";
    link.append(name, type);
    return link;
  }));
}

function renderResults(books) {
  resultList.replaceChildren(...books.map((book) => {
    const card = document.createElement("article");
    card.className = "resource-result";

    const title = document.createElement("h3");
    title.textContent = book.title;
    const author = document.createElement("p");
    author.className = "resource-result__metadata";
    author.textContent = `作者：${book.author}`;
    const year = document.createElement("p");
    year.className = "resource-result__metadata";
    year.textContent = book.year ? `出版信息：${book.year}` : "";
    const source = document.createElement("span");
    source.className = "resource-result__source";
    source.textContent = book.source;
    const link = document.createElement("a");
    link.className = "resource-result__link";
    link.href = book.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "查看原始记录 →";

    card.append(title, author, year, source, link);
    return card;
  }));
}

function renderErrors(messages) {
  searchErrors.replaceChildren(...messages.map((message) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    return paragraph;
  }));
  searchErrors.hidden = messages.length === 0;
}

categorySelect.addEventListener("change", () => {
  renderCatalogs();
  resultList.replaceChildren();
  renderErrors([]);
  resultSummary.textContent = "输入关键词开始搜索此分类。";
});

queryInput.addEventListener("input", renderCatalogs);

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = queryInput.value.trim();
  if (query.length < 2) {
    queryInput.setCustomValidity("请输入至少两个字符。");
    queryInput.reportValidity();
    return;
  }
  queryInput.setCustomValidity("");

  const requestId = ++currentSearch;
  const category = categories[categorySelect.value];
  const searchers = category.searchers ?? [];
  resultList.replaceChildren();
  renderErrors([]);
  if (searchers.length === 0) {
    resultSummary.textContent = "此分类没有可直接调用的公开 API，请从上方资源库入口进行站外检索。";
    return;
  }

  resultSummary.textContent = "正在检索公开目录…";
  const responses = await Promise.allSettled(searchers.map((searcher) => searcher(query)));
  if (requestId !== currentSearch) return;

  const books = [];
  const errors = [];
  responses.forEach((response, index) => {
    if (response.status === "fulfilled") {
      books.push(...response.value);
    } else {
      errors.push(`${searchers[index].catalogName ?? "资源库"}：${response.reason?.message ?? "请求失败"}。请检查网络或使用上方站外检索入口。`);
    }
  });
  renderResults(books);
  renderErrors(errors);
  if (books.length > 0) {
    resultSummary.textContent = `找到 ${books.length} 条结果`;
  } else if (errors.length > 0) {
    resultSummary.textContent = "暂时无法从公开目录获取结果。";
  } else {
    resultSummary.textContent = "没有找到匹配结果，可尝试更简短的关键词。";
  }
});

searchDoab.catalogName = "DOAB";
searchOapen.catalogName = "OAPEN Library";
searchGutendex.catalogName = "Project Gutenberg";
searchInternetArchive.catalogName = "Internet Archive";
searchOpenLibrary.catalogName = "Open Library";

renderCatalogs();
