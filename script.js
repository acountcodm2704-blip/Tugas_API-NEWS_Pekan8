const API_KEY = "49c353a7d76e4fb1ad4e105d079e4550";
  const BASE_URL = "https://api.worldnewsapi.com";

  async function searchNews(query, language = "id", number = 12) {
    const params = new URLSearchParams({ text: query, language, number });
    const url = `${BASE_URL}/search-news?${params}`;
    const response = await fetch(url, {
      method: "GET",
      headers: { "x-api-key": API_KEY },
    });
    if (!response.ok) throw new Error(`Search News error! Status: ${response.status}`);
    return response.json();
  }

  const heroGrid = document.getElementById("heroGrid");
  const cardGrid = document.getElementById("cardGrid");
  const sideList = document.getElementById("sideList");
  const statusMsg = document.getElementById("statusMsg");
  const gridTitle = document.getElementById("gridTitle");

  const FALLBACK_IMG = "https://placehold.co/600x400/1c2330/ffffff?text=Portal+Berita";

  function fmtSource(article){
    const src = article.source_country ? article.source_country.toUpperCase() : "WEB";
    const when = article.publish_date ? article.publish_date.split(" ")[0] : "";
    return `${src} • ${when}`;
  }

  function renderHero(list){
    heroGrid.innerHTML = "";
    if(list.length === 0) return;
    const [main, s1, s2] = list;

    const mainEl = document.createElement("a");
    mainEl.href = main.url || "#";
    mainEl.target = "_blank";
    mainEl.className = "hero-main";
    mainEl.style.textDecoration = "none";
    mainEl.innerHTML = `
      <img src="${main.image || FALLBACK_IMG}" onerror="this.src='${FALLBACK_IMG}'">
      <div class="hero-text">
        <span class="hero-source">${fmtSource(main)}</span>
        ${main.title}
      </div>`;
    heroGrid.appendChild(mainEl);

    const sideCol = document.createElement("div");
    sideCol.className = "hero-side-col";
    [s1, s2].forEach(a => {
      if(!a) return;
      const el = document.createElement("a");
      el.href = a.url || "#";
      el.target = "_blank";
      el.className = "hero-side";
      el.style.textDecoration = "none";
      el.innerHTML = `
        <img src="${a.image || FALLBACK_IMG}" onerror="this.src='${FALLBACK_IMG}'">
        <div class="hero-text">
          <span class="hero-source">${fmtSource(a)}</span>
          ${a.title}
        </div>`;
      sideCol.appendChild(el);
    });
    heroGrid.appendChild(sideCol);
  }

  function renderCards(list){
    cardGrid.innerHTML = "";
    list.forEach(a => {
      const card = document.createElement("a");
      card.href = a.url || "#";
      card.target = "_blank";
      card.style.textDecoration = "none";
      card.className = "news-card";
      card.innerHTML = `
        <img src="${a.image || FALLBACK_IMG}" onerror="this.src='${FALLBACK_IMG}'">
        <div class="body">
          <div class="src"><span class="dotpt"></span>${fmtSource(a)}</div>
          <div class="title">${a.title}</div>
        </div>`;
      cardGrid.appendChild(card);
    });
  }

  function renderSidebar(list){
    sideList.innerHTML = "";
    list.forEach(a => {
      const item = document.createElement("a");
      item.href = a.url || "#";
      item.target = "_blank";
      item.style.textDecoration = "none";
      item.style.color = "inherit";
      item.className = "side-item";
      item.innerHTML = `
        <div class="src">${fmtSource(a)}</div>
        <div class="title">${a.title}</div>`;
      sideList.appendChild(item);
    });
  }

  async function loadNews(query, label){
    gridTitle.textContent = label;
    statusMsg.textContent = "Memuat berita...";
    statusMsg.className = "status-msg";
    heroGrid.innerHTML = "";
    cardGrid.innerHTML = "";
    sideList.innerHTML = "";
    try{
      const data = await searchNews(query);
      const list = (data.news || []).filter(a => a.title);
      if(list.length === 0){
        statusMsg.textContent = "Tidak ada berita ditemukan untuk topik ini.";
        return;
      }
      renderHero(list.slice(0, 3));
      renderCards(list.slice(3, 9));
      renderSidebar(list.slice(9, 14).length ? list.slice(9, 14) : list.slice(0, 5));
      statusMsg.textContent = "";
    } catch(err){
      console.error(err);
      statusMsg.textContent = "Gagal memuat berita: " + err.message + " (cek API key / kuota di worldnewsapi.com)";
      statusMsg.className = "status-msg error";
    }
  }

  document.getElementById("tabBar").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if(!btn) return;
    document.querySelectorAll("#tabBar button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    loadNews(btn.dataset.q, btn.textContent);
  });

  document.getElementById("searchBtn").addEventListener("click", () => {
    const q = document.getElementById("searchInput").value.trim();
    if(q) loadNews(q, `Hasil untuk "${q}"`);
  });
  document.getElementById("searchInput").addEventListener("keydown", (e) => {
    if(e.key === "Enter") document.getElementById("searchBtn").click();
  });

  loadNews("berita terkini Indonesia", "Berita Untuk Anda");