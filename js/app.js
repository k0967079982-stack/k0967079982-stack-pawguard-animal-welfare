/* ================================================================
   暖爪學堂｜台灣動物保護知識網 Public Portal Controller
   Hash Routing, Live Metrics Sync, Reader Modal, Quiz & Report Form
   ================================================================ */

(function () {
  const pubState = {
    knowledgeCat: "all",
    knowledgeQuery: "",
    adoptSpecies: "all",
    adoptCounty: "all",
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    quizFinished: false
  };

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function toast(msg, tone = "") {
    const c = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${tone}`;
    el.innerHTML = `<span>${msg}</span>`;
    c.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateX(20px)";
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function updateAnnouncementBar() {
    const el = document.getElementById("announcementMessage");
    if (el) el.textContent = window.PawStore.announcement;
  }

  function updateBookmarkBadge() {
    const badge = document.getElementById("bookmarkCountBadge");
    if (!badge) return;
    const count = window.PawStore.bookmarks.length;
    badge.textContent = count;
    badge.classList.toggle("hidden", count === 0);
  }

  function openModal(html, narrow = false) {
    const modal = document.getElementById("globalModal");
    const dialog = document.getElementById("globalModalDialog");
    const content = document.getElementById("globalModalContent");
    dialog.classList.toggle("narrow", narrow);
    content.innerHTML = html;
    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    refreshIcons();
  }

  function closeModal() {
    const modal = document.getElementById("globalModal");
    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function openBookmarkDrawer() {
    const drawer = document.getElementById("bookmarkDrawer");
    const body = document.getElementById("bookmarkDrawerBody");
    const bookmarked = window.PawStore.articles.filter((a) =>
      window.PawStore.bookmarks.includes(a.id)
    );
    if (!bookmarked.length) {
      body.innerHTML = `<div class="empty-state"><i data-lucide="bookmark"></i><p>尚未收藏任何文章，快去知識庫逛逛吧！</p></div>`;
    } else {
      body.innerHTML = bookmarked.map((a) => `
        <div class="bookmark-item" data-open-art="${a.id}">
          <img src="${a.image}" alt="${a.title}">
          <div>
            <h4>${a.title}</h4>
            <small>${a.category}・${a.readTime}</small>
          </div>
        </div>
      `).join("");
      body.querySelectorAll("[data-open-art]").forEach((el) => {
        el.addEventListener("click", () => {
          closeBookmarkDrawer();
          openArticleModal(el.dataset.openArt, true);
        });
      });
    }
    drawer.classList.remove("hidden");
    drawer.setAttribute("aria-hidden", "false");
    refreshIcons();
  }

  function closeBookmarkDrawer() {
    const drawer = document.getElementById("bookmarkDrawer");
    drawer.classList.add("hidden");
    drawer.setAttribute("aria-hidden", "true");
  }

  function getCatColor(name) {
    const m = window.PAW_CONFIG.CATEGORIES.find((c) => c.name === name);
    return m ? m.color : "";
  }

  function openArticleModal(articleId, trackView = true) {
    const art = window.PawStore.articles.find((a) => a.id === articleId);
    if (!art) return;

    if (trackView) {
      art.views += 1;
      window.PawDB.recordMetricEvent(art.category, "台北市", { views: 1 });
      window.PawDB.save();
    }

    const isLiked = window.PawStore.likedArticles.includes(art.id);
    const isBookmarked = window.PawStore.bookmarks.includes(art.id);

    openModal(`
      <img class="reader-hero" src="${art.image}" alt="${art.title}">
      <div class="reader-content">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span class="tag-pill ${getCatColor(art.category)}">${art.category}</span>
          <span style="font-size:0.82rem;color:var(--ink-muted);">${art.author}・${art.date}・閱讀約 ${art.readTime}</span>
        </div>
        <h2 class="reader-title">${art.title}</h2>
        <div class="reader-body">${art.content}</div>
        <div class="reader-actions">
          <button id="modalLikeBtn" class="btn ${isLiked ? "btn-terra" : "btn-outline"} btn-sm">
            <i data-lucide="heart"></i> ${isLiked ? "已覺得實用" : "覺得實用"} (${art.likes})
          </button>
          <button id="modalBookmarkBtn" class="btn ${isBookmarked ? "btn-primary" : "btn-outline"} btn-sm">
            <i data-lucide="bookmark"></i> ${isBookmarked ? "已加入收藏" : "收藏文章"} (${art.bookmarks})
          </button>
          <button class="btn btn-ghost btn-sm" data-close-modal style="margin-left:auto;">關閉閱讀</button>
        </div>
      </div>
    `);

    document.getElementById("modalLikeBtn").addEventListener("click", () => {
      const idx = window.PawStore.likedArticles.indexOf(art.id);
      if (idx === -1) {
        window.PawStore.likedArticles.push(art.id);
        art.likes += 1;
        window.PawDB.recordMetricEvent(art.category, "台北市", { likes: 1 });
        toast("感謝回饋！互動數據已同步至後台儀表板。");
      } else {
        window.PawStore.likedArticles.splice(idx, 1);
        art.likes = Math.max(0, art.likes - 1);
      }
      window.PawDB.save();
      openArticleModal(art.id, false);
    });

    document.getElementById("modalBookmarkBtn").addEventListener("click", () => {
      const idx = window.PawStore.bookmarks.indexOf(art.id);
      if (idx === -1) {
        window.PawStore.bookmarks.push(art.id);
        art.bookmarks += 1;
        window.PawDB.recordMetricEvent(art.category, "台北市", { bookmarks: 1 });
        toast("已收藏至「我的收藏文章」！");
      } else {
        window.PawStore.bookmarks.splice(idx, 1);
        art.bookmarks = Math.max(0, art.bookmarks - 1);
        toast("已取消收藏。");
      }
      window.PawDB.save();
      updateBookmarkBadge();
      openArticleModal(art.id, false);
    });
  }

  function renderArticleCard(a) {
    return `
      <article class="article-card" data-read-art="${a.id}">
        <div class="article-thumb">
          <img src="${a.image}" alt="${a.title}" loading="lazy">
          <span class="tag-pill ${getCatColor(a.category)}">${a.category}</span>
        </div>
        <div class="article-body">
          <h3 class="article-title">${a.title}</h3>
          <p class="article-excerpt">${a.excerpt}</p>
          <div class="article-meta">
            <span>${a.date}・${a.readTime}</span>
            <div class="article-stats">
              <span><i data-lucide="eye"></i>${a.views.toLocaleString()}</span>
              <span><i data-lucide="heart"></i>${a.likes}</span>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderPetCard(p) {
    const cls = p.status === "預約中" ? "reserved" : p.status === "已領養" ? "adopted" : "";
    return `
      <div class="pet-card">
        <div class="pet-photo">
          <img src="${p.image}" alt="${p.name} - ${p.breed}" loading="lazy">
          <span class="pet-status ${cls}">${p.status}</span>
        </div>
        <div class="pet-body">
          <div class="pet-title-row">
            <h3>${p.name}</h3>
            <span class="tag-pill">${p.breed}</span>
          </div>
          <div class="pet-meta"><i data-lucide="map-pin"></i> ${p.county}・${p.shelter}</div>
          <div class="pet-badges">
            <span class="pet-chip">${p.gender}</span>
            <span class="pet-chip">${p.age}</span>
            ${p.vaccinated ? `<span class="pet-chip">已施打疫苗</span>` : ""}
            ${p.neutered ? `<span class="pet-chip">已絕育</span>` : ""}
          </div>
          <p class="pet-story">${p.story}</p>
          <button class="btn ${p.status === "待領養" ? "btn-primary" : "btn-outline"} btn-sm" data-inquire-pet="${p.id}" ${p.status === "已領養" ? "disabled" : ""}>
            ${p.status === "待領養" ? "預約互動認識" : p.status === "預約中" ? "登記候補通知" : "已找到幸福家"}
          </button>
        </div>
      </div>
    `;
  }

  function openAdoptModal(petId) {
    const pet = window.PawStore.adoptions.find((x) => x.id === petId);
    if (!pet) return;
    openModal(`
      <img class="reader-hero" src="${pet.image}" alt="${pet.name}" style="aspect-ratio:16/9;">
      <div class="reader-content">
        <span class="section-kicker">預約互動認識</span>
        <h2 style="margin:4px 0 6px;font-family:var(--font-serif);color:var(--forest-deep);">想認識「${pet.name}」（${pet.breed}）</h2>
        <p style="color:var(--ink-secondary);margin:0 0 18px;font-size:0.9rem;">${pet.county}・${pet.shelter}｜${pet.story}</p>
        <form id="adoptInquiryForm" class="form-grid">
          <div class="form-group">
            <label>您的姓名 *</label>
            <input name="name" class="form-control" required placeholder="例如：陳小美">
          </div>
          <div class="form-group">
            <label>聯絡電話 *</label>
            <input name="phone" class="form-control" required placeholder="09xx-xxx-xxx">
          </div>
          <div class="form-group full">
            <label>居住環境與照護經驗</label>
            <textarea name="msg" class="form-control" style="min-height:80px;" placeholder="簡述家中空間、是否曾飼養過毛孩..."></textarea>
          </div>
          <div class="form-group full" style="display:flex;justify-content:flex-end;gap:10px;">
            <button type="button" class="btn btn-ghost" data-close-modal>取消</button>
            <button type="submit" class="btn btn-primary">送出預約申請</button>
          </div>
        </form>
      </div>
    `, true);

    document.getElementById("adoptInquiryForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (pet.status === "待領養") {
        pet.status = "預約中";
      }
      window.PawDB.recordMetricEvent("領養與認養", pet.county, { views: 1, likes: 1 });
      window.PawDB.save();
      closeModal();
      toast(`已收到您對「${pet.name}」的預約申請！狀態已同步後台。`);
      route();
    });
  }

  function renderHome(root) {
    const store = window.PawStore;
    const published = store.articles.filter((a) => a.status === "published");
    const totalViews = store.dailyMetrics.reduce((s, r) => s + r.views, 0);
    const featured = published.slice(0, 6);
    const spotlightPets = store.adoptions.slice(0, 4);

    root.innerHTML = `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <span class="eyebrow"><i data-lucide="sparkles"></i> 結合高互動數據分析的動保知識平台</span>
            <h1 class="hero-title">用正確的知識，<br/>守護每一份<span class="accent">溫柔的生命</span></h1>
            <p class="hero-lead">彙整台灣《動物保護法》、犬貓科學照護、石虎與穿山甲等本土野生動物保育指南，以及全台收容所認養資訊。讓我們一起從理解開始，走向人與動物共好的日常。</p>
            <div class="hero-actions">
              <a href="#/knowledge" class="btn btn-primary"><i data-lucide="book-open"></i> 探索動保知識庫</a>
              <a href="#/quiz" class="btn btn-outline"><i data-lucide="help-circle"></i> 挑戰動保小測驗</a>
              <a href="#/admin" class="btn btn-terra"><i data-lucide="bar-chart-3"></i> 後台分析儀表板</a>
            </div>
            <div class="hero-metrics">
              <div class="hero-metric">
                <strong>${published.length}+</strong>
                <span>精選主題知識文章</span>
              </div>
              <div class="hero-metric">
                <strong>${totalViews.toLocaleString()}</strong>
                <span>近 90 天累積閱讀人次</span>
              </div>
              <div class="hero-metric">
                <strong>1959</strong>
                <span>24H 全國動保專線</span>
              </div>
            </div>
          </div>

          <div class="hero-visual">
            <div class="hero-main-photo">
              <img src="images/hero-dog.jpg" alt="陽光草地上的快樂黃金獵犬">
            </div>
            <div class="hero-float-top">
              <i data-lucide="shield-check" style="width:16px;height:16px;color:#F4B483;"></i>
              <span>全站真實生態與動物攝影</span>
            </div>
            <div class="hero-float-card">
              <div class="hero-float-icon"><i data-lucide="activity"></i></div>
              <div>
                <strong>即時同步後台儀表板</strong>
                <small>閱讀・收藏・測驗・通報即刻視覺化</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section-warm">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="section-kicker">Knowledge Pillars</span>
              <h2 class="section-title">五大核心動保主題</h2>
            </div>
            <a href="#/knowledge" class="btn btn-outline btn-sm">檢視全部文章 →</a>
          </div>
          <div class="category-grid">
            ${window.PAW_CONFIG.CATEGORIES.map((c) => `
              <button class="cat-card" data-color="${c.color}" data-goto-cat="${c.name}">
                <div class="cat-icon"><i data-lucide="${c.icon}"></i></div>
                <h3>${c.name}</h3>
                <p>${c.desc}</p>
              </button>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="section-kicker">Featured Reading</span>
              <h2 class="section-title">精選知識專欄</h2>
              <p class="section-subtitle">每一篇文章皆經過結構化整理，點擊閱讀、按讚或收藏都會即時更新後台統計。</p>
            </div>
            <a href="#/knowledge" class="btn btn-outline btn-sm">瀏覽知識庫 →</a>
          </div>
          <div class="article-grid">
            ${featured.map(renderArticleCard).join("")}
          </div>
        </div>
      </section>

      <section class="section" style="padding-top:12px;">
        <div class="container">
          <div class="spotlight-band">
            <div>
              <span class="section-kicker">Taiwan Wildlife Spotlight</span>
              <h2>守護這座島嶼上最珍貴的鄰居</h2>
              <p>從淺山的石虎與穿山甲，到海岸線的綠蠵龜與冬季濕地的黑面琵鷺——了解牠們面臨的生存威脅與正確救傷原則，是最務實的保育起點。</p>
              <div style="display:flex;gap:12px;flex-wrap:wrap;">
                <button class="btn btn-terra" data-goto-cat="野生動物保育"><i data-lucide="compass"></i> 閱讀保育專題</button>
                <a href="#/report" class="btn btn-outline" style="background:rgba(255,255,255,0.1);color:#FFF;border-color:rgba(255,255,255,0.3);">發現受傷野動通報</a>
              </div>
            </div>
            <div class="spotlight-photos">
              <div class="spotlight-photo-item"><img src="images/leopard-cat.jpg" alt="台灣石虎"><span>石虎（保育類）</span></div>
              <div class="spotlight-photo-item"><img src="images/pangolin.jpg" alt="台灣穿山甲"><span>台灣穿山甲</span></div>
              <div class="spotlight-photo-item"><img src="images/sea-turtle.jpg" alt="綠蠵龜"><span>綠蠵龜</span></div>
              <div class="spotlight-photo-item"><img src="images/spoonbill.jpg" alt="黑面琵鷺"><span>黑面琵鷺</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section-warm">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="section-kicker">Adopt, Don't Shop</span>
              <h2 class="section-title">等待回家的毛孩</h2>
              <p class="section-subtitle">給收容所與中途之家的孩子一個溫暖的機會，每一隻都已完成基礎健檢。</p>
            </div>
            <a href="#/adopt" class="btn btn-outline btn-sm">看全部待領養毛孩 →</a>
          </div>
          <div class="adoption-grid">
            ${spotlightPets.map(renderPetCard).join("")}
          </div>
        </div>
      </section>
    `;

    bindCommonCards(root);
  }

  function renderKnowledge(root) {
    const q = pubState.knowledgeQuery.trim().toLowerCase();
    const list = window.PawStore.articles.filter((a) => {
      if (a.status !== "published") return false;
      if (pubState.knowledgeCat !== "all" && a.category !== pubState.knowledgeCat) return false;
      if (q && !a.title.toLowerCase().includes(q) && !a.excerpt.toLowerCase().includes(q)) return false;
      return true;
    });

    root.innerHTML = `
      <div class="page-hero">
        <div class="container">
          <span class="section-kicker">Knowledge Library</span>
          <h1>動保知識庫</h1>
          <p>依主題篩選或關鍵字搜尋，涵蓋法規權益、犬貓照護、台灣原生野生動物保育與志工行動。</p>
        </div>
      </div>

      <div class="container" style="padding-bottom:32px;">
        <div class="filter-toolbar">
          <div class="chip-group">
            <button class="filter-chip ${pubState.knowledgeCat === "all" ? "active" : ""}" data-kcat="all">全部主題</button>
            ${window.PAW_CONFIG.CATEGORIES.map((c) => `
              <button class="filter-chip ${pubState.knowledgeCat === c.name ? "active" : ""}" data-kcat="${c.name}">${c.name}</button>
            `).join("")}
          </div>
          <div class="search-box">
            <i data-lucide="search"></i>
            <input id="knowledgeSearchInput" type="text" placeholder="搜尋關鍵字，例如：石虎、TNR..." value="${pubState.knowledgeQuery}">
          </div>
        </div>

        ${list.length ? `
          <div class="article-grid">${list.map(renderArticleCard).join("")}</div>
        ` : `
          <div class="empty-state">
            <i data-lucide="search-x"></i>
            <p>找不到符合條件的文章，請試著清除關鍵字或切換主題。</p>
          </div>
        `}
      </div>
    `;

    root.querySelectorAll("[data-kcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pubState.knowledgeCat = btn.dataset.kcat;
        renderKnowledge(root);
        refreshIcons();
      });
    });

    document.getElementById("knowledgeSearchInput").addEventListener("input", (e) => {
      pubState.knowledgeQuery = e.target.value;
      renderKnowledge(root);
      const inp = document.getElementById("knowledgeSearchInput");
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
      refreshIcons();
    });

    bindCommonCards(root);
  }

  function renderAdopt(root) {
    const list = window.PawStore.adoptions.filter((p) => {
      if (pubState.adoptSpecies !== "all" && p.species !== pubState.adoptSpecies) return false;
      if (pubState.adoptCounty !== "all" && p.county !== pubState.adoptCounty) return false;
      return true;
    });

    root.innerHTML = `
      <div class="page-hero">
        <div class="container">
          <span class="section-kicker">Adoption Spotlight</span>
          <h1>認養專區｜以領養代替購買</h1>
          <p>瀏覽全台示範公立動物之家待領養毛孩，預約互動後狀態將即時同步至後台管理系統。</p>
        </div>
      </div>

      <div class="container" style="padding-bottom:32px;">
        <div class="filter-toolbar">
          <div class="chip-group">
            ${["all", "犬", "貓"].map((sp) => `
              <button class="filter-chip ${pubState.adoptSpecies === sp ? "active" : ""}" data-sp="${sp}">${sp === "all" ? "全部物種" : sp === "犬" ? "狗狗" : "貓咪"}</button>
            `).join("")}
          </div>
          <select id="adoptCountySel" class="status-select" aria-label="縣市篩選">
            <option value="all">全部縣市園區</option>
            ${window.PAW_CONFIG.COUNTIES.map((c) => `<option value="${c}" ${pubState.adoptCounty === c ? "selected" : ""}>${c}</option>`).join("")}
          </select>
        </div>

        <div class="adoption-grid">
          ${list.length ? list.map(renderPetCard).join("") : `<div class="empty-state" style="grid-column:1/-1;"><i data-lucide="paw-print"></i><p>目前此條件無待領養資料，請切換縣市或物種試試。</p></div>`}
        </div>
      </div>
    `;

    root.querySelectorAll("[data-sp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pubState.adoptSpecies = btn.dataset.sp;
        renderAdopt(root);
        refreshIcons();
      });
    });

    document.getElementById("adoptCountySel").addEventListener("change", (e) => {
      pubState.adoptCounty = e.target.value;
      renderAdopt(root);
      refreshIcons();
    });

    bindCommonCards(root);
  }

  function renderQuiz(root) {
    const qs = window.PAW_CONFIG.QUIZ_QUESTIONS;
    if (pubState.quizFinished) {
      const pct = Math.round((pubState.quizScore / qs.length) * 100);
      const level = pct >= 85 ? "動保守護達人" : pct >= 60 ? "暖心實踐者" : "動保新手探索家";
      root.innerHTML = `
        <div class="page-hero">
          <div class="container">
            <span class="section-kicker">Interactive Quiz</span>
            <h1>動保知識自我測驗</h1>
          </div>
        </div>
        <div class="container" style="padding:48px 0;">
          <div class="quiz-wrapper">
            <div class="quiz-card" style="text-align:center;">
              <div class="quiz-score-circle" style="--pct:${pct}%;"><span>${pct}%</span></div>
              <span class="tag-pill terra">${level}</span>
              <h2 class="quiz-question" style="margin-top:12px;">您答對了 ${pubState.quizScore} / ${qs.length} 題！</h2>
              <p style="color:var(--ink-secondary);max-width:520px;margin:0 auto 24px;">您的作答結果已即時彙整至後台「各主題測驗答對率雷達圖」，協助我們持續優化動保衛教內容。</p>
              <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
                <button id="retryQuizBtn" class="btn btn-primary"><i data-lucide="rotate-ccw"></i> 再挑戰一次</button>
                <a href="#/admin" class="btn btn-outline"><i data-lucide="bar-chart-3"></i> 查看雷達圖分析</a>
              </div>
            </div>
          </div>
        </div>
      `;
      document.getElementById("retryQuizBtn").addEventListener("click", () => {
        pubState.quizIndex = 0;
        pubState.quizScore = 0;
        pubState.quizAnswered = false;
        pubState.quizFinished = false;
        renderQuiz(root);
        refreshIcons();
      });
      return;
    }

    const curr = qs[pubState.quizIndex];
    const progress = ((pubState.quizIndex + (pubState.quizAnswered ? 1 : 0)) / qs.length) * 100;
    const letters = ["A", "B", "C", "D"];

    root.innerHTML = `
      <div class="page-hero">
        <div class="container">
          <span class="section-kicker">Interactive Quiz</span>
          <h1>動保知識自我測驗</h1>
          <p>共 ${qs.length} 題情境題，涵蓋法規、TNR、野動救傷與認養觀念，每題即時解析並同步後台分析。</p>
        </div>
      </div>

      <div class="container" style="padding:40px 0;">
        <div class="quiz-wrapper">
          <div class="quiz-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;font-size:0.86rem;color:var(--ink-muted);">
              <span>第 ${pubState.quizIndex + 1} / ${qs.length} 題</span>
              <span class="tag-pill ${getCatColor(curr.category)}">${curr.category}</span>
            </div>
            <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${progress}%"></div></div>
            <h2 class="quiz-question">${curr.q}</h2>
            <div class="quiz-options">
              ${curr.options.map((opt, idx) => `
                <button class="quiz-option" data-opt="${idx}">
                  <span class="quiz-option-letter">${letters[idx]}</span>
                  <span>${opt}</span>
                </button>
              `).join("")}
            </div>
            <div id="quizFeedbackArea"></div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (pubState.quizAnswered) return;
        pubState.quizAnswered = true;
        const picked = Number(btn.dataset.opt);
        const isRight = picked === curr.answer;
        if (isRight) pubState.quizScore += 1;

        // Live sync to Admin Radar Chart stats
        if (!window.PawStore.quizStats[curr.category]) {
          window.PawStore.quizStats[curr.category] = { attempts: 0, correct: 0 };
        }
        window.PawStore.quizStats[curr.category].attempts += 1;
        if (isRight) window.PawStore.quizStats[curr.category].correct += 1;
        window.PawDB.recordMetricEvent(curr.category, "台北市", { views: 1 });
        window.PawDB.save();

        root.querySelectorAll("[data-opt]").forEach((b, i) => {
          b.disabled = true;
          if (i === curr.answer) b.classList.add("correct");
          else if (i === picked && !isRight) b.classList.add("wrong");
        });

        const fb = document.getElementById("quizFeedbackArea");
        fb.innerHTML = `
          <div class="quiz-feedback" style="border-left-color:${isRight ? "var(--forest)" : "var(--danger)"};">
            <strong>${isRight ? "✅ 答對了！" : "❌ 再記一下正確觀念："}</strong>
            <p style="margin:6px 0 14px;">${curr.explain}</p>
            <button id="nextQuizBtn" class="btn btn-primary btn-sm">
              ${pubState.quizIndex + 1 < qs.length ? "下一題 →" : "查看測驗結果"}
            </button>
          </div>
        `;
        document.getElementById("nextQuizBtn").addEventListener("click", () => {
          if (pubState.quizIndex + 1 < qs.length) {
            pubState.quizIndex += 1;
            pubState.quizAnswered = false;
          } else {
            pubState.quizFinished = true;
            window.PawStore.quizHistory.unshift({
              date: "2026-12-23",
              score: Math.round((pubState.quizScore / qs.length) * 100),
              total: qs.length
            });
            window.PawDB.save();
          }
          renderQuiz(root);
          refreshIcons();
        });
      });
    });
  }

  function renderReport(root) {
    root.innerHTML = `
      <div class="page-hero">
        <div class="container">
          <span class="section-kicker">Online Reporting</span>
          <h1>動保通報與走失協尋</h1>
          <p>提交後將立即產生追蹤案號並同步至「後台管理 → 通報案件追蹤」及縣市統計圖表。</p>
        </div>
      </div>

      <div class="container" style="padding:40px 0;">
        <div class="report-layout">
          <div class="card-panel">
            <h2 style="margin:0 0 6px;font-family:var(--font-serif);color:var(--forest-deep);">線上通報表單</h2>
            <p style="margin:0 0 20px;color:var(--ink-muted);font-size:0.88rem;">若情況危急或涉及即時人身動物安全，請優先撥打 <strong>1959</strong> 或 <strong>118（海巡）</strong>。</p>
            <form id="publicReportForm" class="form-grid">
              <div class="form-group">
                <label>通報類型 *</label>
                <select name="type" class="form-control" required>
                  <option value="受傷野生動物">受傷野生動物</option>
                  <option value="疑似不當飼養">疑似不當飼養 / 虐待</option>
                  <option value="流浪犬貓通報">流浪犬貓 TNVR 通報</option>
                  <option value="走失協尋">走失毛孩協尋</option>
                </select>
              </div>
              <div class="form-group">
                <label>所在縣市 *</label>
                <select name="county" class="form-control" required>
                  ${window.PAW_CONFIG.COUNTIES.map((c) => `<option value="${c}">${c}</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label>急迫程度 *</label>
                <select name="urgency" class="form-control" required>
                  <option value="高">高（受傷／危及生命）</option>
                  <option value="中" selected>中（需要近期訪查協助）</option>
                  <option value="低">低（一般資訊／TNVR 建議）</option>
                </select>
              </div>
              <div class="form-group">
                <label>通報人稱呼 *</label>
                <input name="reporter" class="form-control" required placeholder="例如：王小姐">
              </div>
              <div class="form-group full">
                <label>聯絡電話 *</label>
                <input name="phone" class="form-control" required placeholder="09xx-xxx-xxx">
              </div>
              <div class="form-group full">
                <label>詳細地點 / 地標 *</label>
                <input name="location" class="form-control" required placeholder="例如：新北市板橋區文化路二段巷口">
              </div>
              <div class="form-group full">
                <label>事件經過與動物特徵描述 *</label>
                <textarea name="desc" class="form-control" required placeholder="請盡量說明動物種類、外觀特徵、受傷狀況及現場環境..."></textarea>
              </div>
              <div class="form-group full">
                <button type="submit" class="btn btn-terra" style="width:100%;padding:13px;">
                  <i data-lucide="send"></i> 送出通報並產生案號
                </button>
              </div>
            </form>
          </div>

          <div style="display:grid;gap:20px;">
            <div class="card-panel" style="background:var(--forest-deep);color:#FFFFFF;">
              <h3 style="margin:0 0 10px;color:#F4B483;">緊急救援專線一覽</h3>
              <p style="margin:6px 0;font-size:0.92rem;"><strong>1959</strong>｜全國動物保護專線（24 小時）</p>
              <p style="margin:6px 0;font-size:0.92rem;"><strong>118</strong>｜海巡署（海龜、鯨豚擱淺）</p>
              <p style="margin:6px 0;font-size:0.92rem;"><strong>1999</strong>｜各縣市市民專線（道路動物協助）</p>
            </div>

            <div class="card-panel">
              <h3 style="margin:0 0 10px;color:var(--forest-deep);">有效通報四步驟</h3>
              <div class="guide-step"><div class="step-num">1</div><div><strong>確保自身安全</strong><br/><small style="color:var(--ink-muted);">勿在車道上冒險攔截或正面與受驚動物衝突。</small></div></div>
              <div class="guide-step"><div class="step-num">2</div><div><strong>清楚記錄資訊</strong><br/><small style="color:var(--ink-muted);">拍下門牌、路標、時間與動物狀況（勿開閃光燈）。</small></div></div>
              <div class="guide-step"><div class="step-num">3</div><div><strong>避免錯誤餵食</strong><br/><small style="color:var(--ink-muted);">尤其野生動物腸胃敏感，請交由專業獸醫處理。</small></div></div>
              <div class="guide-step"><div class="step-num">4</div><div><strong>追蹤處理進度</strong><br/><small style="color:var(--ink-muted);">管理者可在後台即時更新案號狀態與備註。</small></div></div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("publicReportForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = "R-2026-" + (113 + window.PawStore.reports.length);
      const county = fd.get("county");
      const type = fd.get("type");
      window.PawStore.reports.unshift({
        id,
        date: "2026-12-23",
        county,
        type,
        urgency: fd.get("urgency"),
        location: fd.get("location").trim(),
        reporter: fd.get("reporter").trim(),
        phone: fd.get("phone").trim(),
        desc: fd.get("desc").trim(),
        status: "待處理",
        note: "由前台線上通報表單即時建立"
      });
      const cat = type.includes("野生") ? "野生動物保育" : type.includes("不當") ? "法規與權益" : "志工與行動";
      window.PawDB.recordMetricEvent(cat, county, { reports: 1, views: 1 });
      window.PawDB.save();

      openModal(`
        <div class="reader-content" style="text-align:center;">
          <div style="width:64px;height:64px;border-radius:50%;background:var(--moss-soft);color:var(--forest);display:grid;place-items:center;margin:0 auto 14px;">
            <i data-lucide="check-circle-2" style="width:32px;height:32px;"></i>
          </div>
          <h2 style="margin:0 0 8px;font-family:var(--font-serif);color:var(--forest-deep);">通報已成功送出</h2>
          <p style="color:var(--ink-secondary);margin:0 0 18px;">您的追蹤案號為 <strong style="color:var(--terra);font-size:1.1rem;">${id}</strong><br/>此案件已同步匯入後台管理系統與 ${county} 統計圖表。</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <a href="#/admin" class="btn btn-primary btn-sm" data-close-modal>前往後台檢視</a>
            <button class="btn btn-outline btn-sm" data-close-modal>完成關閉</button>
          </div>
        </div>
      `, true);
      e.target.reset();
    });
  }

  function bindCommonCards(root) {
    root.querySelectorAll("[data-read-art]").forEach((card) => {
      card.addEventListener("click", () => openArticleModal(card.dataset.readArt, true));
    });
    root.querySelectorAll("[data-inquire-pet]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openAdoptModal(btn.dataset.inquirePet);
      });
    });
    root.querySelectorAll("[data-goto-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pubState.knowledgeCat = btn.dataset.gotoCat;
        location.hash = "#/knowledge";
      });
    });
  }

  function route() {
    const hash = location.hash.replace(/^#\/?/, "") || "home";
    const root = document.getElementById("appRoot");
    const isAdmin = hash === "admin";

    // Toggle public chrome when inside admin workspace
    const pubHeader = document.getElementById("publicHeader");
    const pubFooter = document.getElementById("publicFooter");
    const annBar = document.getElementById("announcementBar");

    if (isAdmin) {
      pubHeader.classList.add("hidden");
      pubFooter.classList.add("hidden");
      annBar.classList.add("hidden");
      window.PawAdmin.renderAdminView(root);
    } else {
      window.PawCharts.disposeAll();
      pubHeader.classList.remove("hidden");
      pubFooter.classList.remove("hidden");
      annBar.classList.remove("hidden");

      if (hash === "knowledge") renderKnowledge(root);
      else if (hash === "adopt") renderAdopt(root);
      else if (hash === "quiz") renderQuiz(root);
      else if (hash === "report") renderReport(root);
      else renderHome(root);

      document.querySelectorAll(".nav-link").forEach((a) => {
        a.classList.toggle("active", a.dataset.route === (hash || "home"));
      });
      document.getElementById("mainNav").classList.remove("open");
    }

    updateAnnouncementBar();
    updateBookmarkBadge();
    refreshIcons();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function init() {
    window.addEventListener("hashchange", route);

    document.getElementById("bookmarkDrawerBtn").addEventListener("click", openBookmarkDrawer);
    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      document.getElementById("mainNav").classList.toggle("open");
    });

    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-modal]")) closeModal();
      if (e.target.closest("[data-close-drawer]")) closeBookmarkDrawer();
      const catLink = e.target.closest("[data-cat-link]");
      if (catLink) {
        pubState.knowledgeCat = catLink.dataset.catLink;
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        closeBookmarkDrawer();
      }
    });

    route();
  }

  window.PawApp = {
    refreshIcons,
    toast,
    openModal,
    closeModal,
    openArticleModal,
    updateAnnouncementBar,
    updateBookmarkBadge
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
