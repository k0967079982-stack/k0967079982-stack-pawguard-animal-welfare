/* ================================================================
   暖爪學堂｜Admin Portal & High-Interactivity Analytics Dashboard
   Full CRUD + Cross-filtered ECharts + CSV/JSON Export
   ================================================================ */

(function () {
  const adminState = {
    tab: "analytics", // analytics | articles | reports | adoptions | settings
    days: 30, // 7 | 30 | 90
    category: "all",
    county: "all",
    trendMode: "all", // all | views | engage | reports
    countyStack: "grouped", // grouped | stacked
    reportStatusFilter: "all",
    articleSearch: ""
  };

  function getFilteredMetrics() {
    const store = window.PawStore;
    const cutoff = new Date("2026-12-23T00:00:00");
    cutoff.setDate(cutoff.getDate() - (adminState.days - 1));
    const cutoffStr = cutoff.toISOString().slice(0, 10);

    return store.dailyMetrics.filter((r) => {
      if (r.date < cutoffStr) return false;
      if (adminState.category !== "all" && r.category !== adminState.category) return false;
      if (adminState.county !== "all" && r.county !== adminState.county) return false;
      return true;
    });
  }

  function computeKPIs(rows) {
    const store = window.PawStore;
    const views = rows.reduce((s, r) => s + r.views, 0);
    const bookmarks = rows.reduce((s, r) => s + r.bookmarks, 0);
    const likes = rows.reduce((s, r) => s + r.likes, 0);
    const adoptions = rows.reduce((s, r) => s + r.adoptions, 0);
    const pendingReports = store.reports.filter((r) => r.status === "待處理").length;

    const totalAttempts = Object.values(store.quizStats).reduce((s, v) => s + v.attempts, 0);
    const totalCorrect = Object.values(store.quizStats).reduce((s, v) => s + v.correct, 0);
    const quizAcc = Math.round((totalCorrect / Math.max(1, totalAttempts)) * 100);

    return {
      views,
      engagement: bookmarks + likes,
      bookmarks,
      likes,
      adoptions,
      pendingReports,
      quizAcc,
      articleCount: store.articles.filter((a) => a.status === "published").length
    };
  }

  function exportCSV(filename, headers, rows) {
    const bom = "\uFEFF";
    const lines = [headers.join(",")];
    rows.forEach((r) => {
      lines.push(r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob([bom + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderAdminLogin(root) {
    root.innerHTML = `
      <div class="admin-login-wrap">
        <div class="admin-login-card">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
            <div class="brand-mark"><i data-lucide="shield-check"></i></div>
            <div>
              <h2 style="margin:0;font-family:var(--font-serif);color:var(--forest-deep);">管理者後台登入</h2>
              <small style="color:var(--ink-muted);">暖爪學堂｜數據分析與內容管理中心</small>
            </div>
          </div>

          <div class="demo-cred-box">
            <div>
              <strong>示範帳號：</strong><code>admin</code><br/>
              <strong>示範密碼：</strong><code>paw2026</code>
            </div>
            <button type="button" id="quickFillAdminBtn" class="btn btn-sm btn-primary">一鍵填入</button>
          </div>

          <form id="adminLoginForm" style="display:grid;gap:14px;">
            <div class="form-group">
              <label for="adminUser">管理者帳號</label>
              <input id="adminUser" class="form-control" type="text" placeholder="請輸入帳號" required>
            </div>
            <div class="form-group">
              <label for="adminPass">管理者密碼</label>
              <input id="adminPass" class="form-control" type="password" placeholder="請輸入密碼" required>
            </div>
            <p id="adminLoginErr" style="color:var(--danger);font-size:0.84rem;margin:0;" class="hidden"></p>
            <button type="submit" class="btn btn-primary" style="width:100%;padding:12px;">
              <i data-lucide="log-in"></i> 進入後台分析儀表板
            </button>
            <a href="#/" class="btn btn-ghost" style="width:100%;">← 返回前台知識網</a>
          </form>
        </div>
      </div>
    `;
    window.PawApp.refreshIcons();

    document.getElementById("quickFillAdminBtn").addEventListener("click", () => {
      document.getElementById("adminUser").value = "admin";
      document.getElementById("adminPass").value = "paw2026";
    });

    document.getElementById("adminLoginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const u = document.getElementById("adminUser").value.trim();
      const p = document.getElementById("adminPass").value.trim();
      if (u === "admin" && p === "paw2026") {
        window.PawStore.adminAuthenticated = true;
        window.PawDB.save();
        window.PawApp.toast("歡迎回來，管理者！已載入即時互動儀表板。");
        renderAdminView(root);
      } else {
        const err = document.getElementById("adminLoginErr");
        err.textContent = "帳號或密碼錯誤，示範登入請使用 admin / paw2026。";
        err.classList.remove("hidden");
      }
    });
  }

  function renderAdminView(root) {
    if (!window.PawStore.adminAuthenticated) {
      window.PawCharts.disposeAll();
      renderAdminLogin(root);
      return;
    }

    const store = window.PawStore;
    const pendingCount = store.reports.filter((r) => r.status === "待處理").length;

    root.innerHTML = `
      <div class="admin-shell">
        <aside class="admin-sidebar">
          <div class="brand">
            <div class="brand-mark light"><i data-lucide="paw-print"></i></div>
            <div class="brand-text">
              <span class="brand-name">暖爪後台</span>
              <span class="brand-sub">資料分析管理系統</span>
            </div>
          </div>

          <span class="admin-nav-label">分析與總覽</span>
          <button class="admin-nav-btn ${adminState.tab === "analytics" ? "active" : ""}" data-admin-tab="analytics">
            <i data-lucide="bar-chart-3"></i>
            <span>高互動分析儀表板</span>
          </button>

          <span class="admin-nav-label">內容與業務管理</span>
          <button class="admin-nav-btn ${adminState.tab === "articles" ? "active" : ""}" data-admin-tab="articles">
            <i data-lucide="file-text"></i>
            <span>知識文章管理</span>
            <span class="admin-nav-badge" style="background:var(--sage);">${store.articles.length}</span>
          </button>
          <button class="admin-nav-btn ${adminState.tab === "reports" ? "active" : ""}" data-admin-tab="reports">
            <i data-lucide="siren"></i>
            <span>通報案件追蹤</span>
            ${pendingCount > 0 ? `<span class="admin-nav-badge">${pendingCount}</span>` : ""}
          </button>
          <button class="admin-nav-btn ${adminState.tab === "adoptions" ? "active" : ""}" data-admin-tab="adoptions">
            <i data-lucide="heart"></i>
            <span>認養動物管理</span>
          </button>

          <span class="admin-nav-label">系統工具</span>
          <button class="admin-nav-btn ${adminState.tab === "settings" ? "active" : ""}" data-admin-tab="settings">
            <i data-lucide="settings"></i>
            <span>公告與資料維護</span>
          </button>

          <div class="admin-sidebar-footer">
            <a href="#/" class="admin-nav-btn">
              <i data-lucide="external-link"></i>
              <span>預覽前台網站</span>
            </a>
            <button id="adminLogoutBtn" class="admin-nav-btn">
              <i data-lucide="log-out"></i>
              <span>登出後台</span>
            </button>
          </div>
        </aside>

        <section class="admin-main" id="adminMainPanel"></section>
      </div>
    `;

    root.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        adminState.tab = btn.dataset.adminTab;
        renderAdminView(root);
      });
    });

    document.getElementById("adminLogoutBtn").addEventListener("click", () => {
      window.PawStore.adminAuthenticated = false;
      window.PawDB.save();
      window.PawCharts.disposeAll();
      window.PawApp.toast("已安全登出後台系統。");
      renderAdminView(root);
    });

    const panel = document.getElementById("adminMainPanel");
    if (adminState.tab === "analytics") renderAnalyticsTab(panel, root);
    else if (adminState.tab === "articles") renderArticlesTab(panel, root);
    else if (adminState.tab === "reports") renderReportsTab(panel, root);
    else if (adminState.tab === "adoptions") renderAdoptionsTab(panel, root);
    else if (adminState.tab === "settings") renderSettingsTab(panel, root);

    window.PawApp.refreshIcons();
  }

  function renderAnalyticsTab(panel, root) {
    const filtered = getFilteredMetrics();
    const kpi = computeKPIs(filtered);

    const activePills = [];
    if (adminState.category !== "all") {
      activePills.push(`<button class="pill-clear" data-clear-cat>主題：${adminState.category} ✕</button>`);
    }
    if (adminState.county !== "all") {
      activePills.push(`<button class="pill-clear" data-clear-county>縣市：${adminState.county} ✕</button>`);
    }

    panel.innerHTML = `
      <div class="admin-topbar">
        <div>
          <h1>高互動動保資料分析儀表板</h1>
          <p>點擊圓餅圖區塊或各縣市長條圖，即可跨圖表連動交叉篩選；前台每次閱讀、收藏、測驗與通報都會即時反映至此。</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="exportAnalyticsBtn" class="btn btn-outline btn-sm">
            <i data-lucide="download"></i> 匯出篩選數據 CSV
          </button>
          <button id="addArticleQuickBtn" class="btn btn-primary btn-sm">
            <i data-lucide="plus"></i> 新增知識文章
          </button>
        </div>
      </div>

      <div class="admin-filter-bar">
        <div class="filter-controls">
          <div class="seg-group" aria-label="時間範圍">
            ${[7, 30, 90].map((d) => `
              <button class="seg-btn ${adminState.days === d ? "active" : ""}" data-range="${d}">近 ${d} 天</button>
            `).join("")}
          </div>

          <select id="adminCatSelect" class="status-select" aria-label="篩選主題">
            <option value="all" ${adminState.category === "all" ? "selected" : ""}>全部知識主題</option>
            ${window.PAW_CONFIG.CATEGORIES.map((c) => `
              <option value="${c.name}" ${adminState.category === c.name ? "selected" : ""}>${c.name}</option>
            `).join("")}
          </select>

          <select id="adminCountySelect" class="status-select" aria-label="篩選縣市">
            <option value="all" ${adminState.county === "all" ? "selected" : ""}>全部縣市</option>
            ${window.PAW_CONFIG.COUNTIES.map((c) => `
              <option value="${c}" ${adminState.county === c ? "selected" : ""}>${c}</option>
            `).join("")}
          </select>
        </div>

        <div class="active-filter-pills">
          ${activePills.length ? activePills.join("") + `<button class="btn btn-ghost btn-sm" id="resetFiltersBtn">重設篩選</button>` : `<span style="font-size:0.8rem;color:var(--ink-muted);">目前顯示：全台・全主題（${filtered.length} 筆統計維度）</span>`}
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">期間知識瀏覽人次</span>
            <div class="kpi-icon"><i data-lucide="eye"></i></div>
          </div>
          <div class="kpi-value">${kpi.views.toLocaleString()}</div>
          <div class="kpi-foot">
            <span class="trend-up">▲ +14.8%</span>
            <span>較前一期成長</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">收藏與按讚互動數</span>
            <div class="kpi-icon amber"><i data-lucide="bookmark-check"></i></div>
          </div>
          <div class="kpi-value">${kpi.engagement.toLocaleString()}</div>
          <div class="kpi-foot">
            <span class="trend-up">讚 ${kpi.likes.toLocaleString()}</span>
            <span>收藏 ${kpi.bookmarks.toLocaleString()}</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">待處理通報案件</span>
            <div class="kpi-icon terra"><i data-lucide="alert-triangle"></i></div>
          </div>
          <div class="kpi-value">${kpi.pendingReports}</div>
          <div class="kpi-foot">
            <span class="${kpi.pendingReports > 0 ? "trend-warn" : "trend-up"}">${kpi.pendingReports > 0 ? "需優先分派" : "全數結案"}</span>
            <span>累計認養媒合 ${kpi.adoptions} 件</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">動保測驗平均答對率</span>
            <div class="kpi-icon sky"><i data-lucide="award"></i></div>
          </div>
          <div class="kpi-value">${kpi.quizAcc}%</div>
          <div class="kpi-foot">
            <span class="trend-up">目標 80%</span>
            <span>已發布文章 ${kpi.articleCount} 篇</span>
          </div>
        </div>
      </div>

      <div class="charts-grid-2">
        <div class="chart-card">
          <div class="chart-header">
            <div>
              <h3>流量、互動與通報趨勢（支援拖曳縮放）</h3>
              <p>滑鼠懸停可檢視當日雙軸明細，拖曳下方時間軸可放大區間</p>
            </div>
            <div class="seg-group">
              <button class="seg-btn ${adminState.trendMode === "all" ? "active" : ""}" data-trend="all">全部</button>
              <button class="seg-btn ${adminState.trendMode === "views" ? "active" : ""}" data-trend="views">瀏覽</button>
              <button class="seg-btn ${adminState.trendMode === "engage" ? "active" : ""}" data-trend="engage">互動</button>
              <button class="seg-btn ${adminState.trendMode === "reports" ? "active" : ""}" data-trend="reports">通報</button>
            </div>
          </div>
          <div id="chartTrend" class="chart-box tall"></div>
        </div>

        <div class="chart-card">
          <div class="chart-header">
            <div>
              <h3>知識主題瀏覽分布</h3>
              <p>點擊任一扇區可連動篩選全站圖表</p>
            </div>
          </div>
          <div id="chartCategory" class="chart-box tall"></div>
        </div>
      </div>

      <div class="charts-grid-even">
        <div class="chart-card">
          <div class="chart-header">
            <div>
              <h3>各縣市通報案件 vs. 認養媒合</h3>
              <p>點擊任一縣市長條即可聚焦該地區</p>
            </div>
            <div class="seg-group">
              <button class="seg-btn ${adminState.countyStack === "grouped" ? "active" : ""}" data-stack="grouped">並排</button>
              <button class="seg-btn ${adminState.countyStack === "stacked" ? "active" : ""}" data-stack="stacked">堆疊</button>
            </div>
          </div>
          <div id="chartCounty" class="chart-box"></div>
        </div>

        <div class="chart-card">
          <div class="chart-header">
            <div>
              <h3>各主題測驗答對率雷達圖</h3>
              <p>即時追蹤民眾動保衛教知識強弱項（與 80% 基準比較）</p>
            </div>
          </div>
          <div id="chartRadar" class="chart-box"></div>
        </div>
      </div>

      <div class="charts-grid-even">
        <div class="chart-card">
          <div class="chart-header">
            <div>
              <h3>閱讀與互動高峰時段熱力圖</h3>
              <p>協助管理者選擇最佳推播與宣導發布時機</p>
            </div>
          </div>
          <div id="chartHeatmap" class="chart-box"></div>
        </div>

        <div class="chart-card">
          <div class="chart-header">
            <div>
              <h3>文章影響力排行 Top 7</h3>
              <p>公式：瀏覽 + 按讚×6 + 收藏×10（點擊長條可預覽文章）</p>
            </div>
          </div>
          <div id="chartTopArticles" class="chart-box"></div>
        </div>
      </div>
    `;

    // Bind filter controls
    panel.querySelectorAll("[data-range]").forEach((btn) => {
      btn.addEventListener("click", () => {
        adminState.days = Number(btn.dataset.range);
        renderAnalyticsTab(panel, root);
        window.PawApp.refreshIcons();
      });
    });

    document.getElementById("adminCatSelect").addEventListener("change", (e) => {
      adminState.category = e.target.value;
      renderAnalyticsTab(panel, root);
      window.PawApp.refreshIcons();
    });

    document.getElementById("adminCountySelect").addEventListener("change", (e) => {
      adminState.county = e.target.value;
      renderAnalyticsTab(panel, root);
      window.PawApp.refreshIcons();
    });

    panel.querySelectorAll("[data-trend]").forEach((btn) => {
      btn.addEventListener("click", () => {
        adminState.trendMode = btn.dataset.trend;
        renderAnalyticsTab(panel, root);
        window.PawApp.refreshIcons();
      });
    });

    panel.querySelectorAll("[data-stack]").forEach((btn) => {
      btn.addEventListener("click", () => {
        adminState.countyStack = btn.dataset.stack;
        renderAnalyticsTab(panel, root);
        window.PawApp.refreshIcons();
      });
    });

    const clearCat = panel.querySelector("[data-clear-cat]");
    if (clearCat) clearCat.addEventListener("click", () => {
      adminState.category = "all";
      renderAnalyticsTab(panel, root);
      window.PawApp.refreshIcons();
    });
    const clearCounty = panel.querySelector("[data-clear-county]");
    if (clearCounty) clearCounty.addEventListener("click", () => {
      adminState.county = "all";
      renderAnalyticsTab(panel, root);
      window.PawApp.refreshIcons();
    });
    const resetBtn = document.getElementById("resetFiltersBtn");
    if (resetBtn) resetBtn.addEventListener("click", () => {
      adminState.category = "all";
      adminState.county = "all";
      adminState.days = 30;
      renderAnalyticsTab(panel, root);
      window.PawApp.refreshIcons();
    });

    document.getElementById("exportAnalyticsBtn").addEventListener("click", () => {
      exportCSV(
        `pawguard-analytics-${adminState.days}d.csv`,
        ["日期", "知識主題", "縣市", "瀏覽人次", "收藏數", "按讚數", "通報件數", "成功認養"],
        filtered.map((r) => [r.date, r.category, r.county, r.views, r.bookmarks, r.likes, r.reports, r.adoptions])
      );
      window.PawApp.toast("已匯出 CSV 報表！");
    });

    document.getElementById("addArticleQuickBtn").addEventListener("click", () => {
      openArticleEditor(null, () => renderAdminView(root));
    });

    // Render ECharts with cross-filter callbacks
    requestAnimationFrame(() => {
      window.PawCharts.renderDashboardCharts(filtered, adminState, {
        onToggleCategory: (catName) => {
          adminState.category = adminState.category === catName ? "all" : catName;
          renderAnalyticsTab(panel, root);
          window.PawApp.refreshIcons();
        },
        onToggleCounty: (countyName) => {
          adminState.county = adminState.county === countyName ? "all" : countyName;
          renderAnalyticsTab(panel, root);
          window.PawApp.refreshIcons();
        },
        onPreviewArticle: (articleId) => {
          window.PawApp.openArticleModal(articleId, false);
        }
      });
    });
  }

  function renderArticlesTab(panel, root) {
    const q = adminState.articleSearch.trim().toLowerCase();
    const list = window.PawStore.articles.filter((a) =>
      !q || a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
    );

    panel.innerHTML = `
      <div class="admin-topbar">
        <div>
          <h1>知識文章管理（CRUD）</h1>
          <p>新增、編輯、上下架或刪除文章，變更將立即同步至前台知識庫。</p>
        </div>
        <button id="createArticleBtn" class="btn btn-primary btn-sm">
          <i data-lucide="plus"></i> 新增文章
        </button>
      </div>

      <div class="table-card">
        <div class="table-toolbar">
          <div class="search-box">
            <i data-lucide="search"></i>
            <input id="adminArticleSearch" type="text" placeholder="搜尋文章標題或主題…" value="${adminState.articleSearch}">
          </div>
          <span style="font-size:0.84rem;color:var(--ink-muted);">共 ${list.length} 篇文章</span>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>縮圖</th>
                <th>文章標題</th>
                <th>主題</th>
                <th>瀏覽 / 讚 / 收藏</th>
                <th>狀態</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((a) => `
                <tr>
                  <td><img class="table-thumb" src="${a.image}" alt="${a.title}"></td>
                  <td style="max-width:300px;">
                    <strong style="display:block;line-height:1.35;">${a.title}</strong>
                    <small style="color:var(--ink-muted);">${a.author}・${a.date}</small>
                  </td>
                  <td><span class="tag-pill">${a.category}</span></td>
                  <td>${a.views.toLocaleString()} / ${a.likes} / ${a.bookmarks}</td>
                  <td>
                    <button class="btn btn-sm ${a.status === "published" ? "btn-outline" : "btn-ghost"}" data-toggle-pub="${a.id}">
                      ${a.status === "published" ? "已發布" : "草稿"}
                    </button>
                  </td>
                  <td style="white-space:nowrap;">
                    <button class="btn btn-sm btn-ghost" data-preview-art="${a.id}">預覽</button>
                    <button class="btn btn-sm btn-outline" data-edit-art="${a.id}">編輯</button>
                    <button class="btn btn-sm btn-danger" data-del-art="${a.id}">刪除</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("createArticleBtn").addEventListener("click", () => {
      openArticleEditor(null, () => renderArticlesTab(panel, root));
    });
    document.getElementById("adminArticleSearch").addEventListener("input", (e) => {
      adminState.articleSearch = e.target.value;
      renderArticlesTab(panel, root);
      const inp = document.getElementById("adminArticleSearch");
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
      window.PawApp.refreshIcons();
    });
    panel.querySelectorAll("[data-preview-art]").forEach((b) => {
      b.addEventListener("click", () => window.PawApp.openArticleModal(b.dataset.previewArt, false));
    });
    panel.querySelectorAll("[data-edit-art]").forEach((b) => {
      b.addEventListener("click", () => {
        const art = window.PawStore.articles.find((x) => x.id === b.dataset.editArt);
        openArticleEditor(art, () => renderArticlesTab(panel, root));
      });
    });
    panel.querySelectorAll("[data-toggle-pub]").forEach((b) => {
      b.addEventListener("click", () => {
        const art = window.PawStore.articles.find((x) => x.id === b.dataset.togglePub);
        if (art) {
          art.status = art.status === "published" ? "draft" : "published";
          window.PawDB.save();
          window.PawApp.toast(`文章狀態已切換為「${art.status === "published" ? "已發布" : "草稿"}」`);
          renderArticlesTab(panel, root);
          window.PawApp.refreshIcons();
        }
      });
    });
    panel.querySelectorAll("[data-del-art]").forEach((b) => {
      b.addEventListener("click", () => {
        if (!confirm("確定要刪除這篇文章嗎？")) return;
        window.PawStore.articles = window.PawStore.articles.filter((x) => x.id !== b.dataset.delArt);
        window.PawDB.save();
        window.PawApp.toast("已刪除文章。", "terra");
        renderAdminView(root);
      });
    });
  }

  function openArticleEditor(article, onSaved) {
    const isEdit = Boolean(article);
    const cats = window.PAW_CONFIG.CATEGORIES;
    const photos = window.PAW_CONFIG.PHOTO_LIBRARY;

    window.PawApp.openModal(`
      <div class="reader-content">
        <span class="section-kicker">${isEdit ? "編輯文章" : "新增文章"}</span>
        <h2 style="margin:4px 0 18px;font-family:var(--font-serif);color:var(--forest-deep);">${isEdit ? "更新知識文章內容" : "發布新的動保知識文章"}</h2>
        <form id="articleEditorForm" class="form-grid">
          <div class="form-group full">
            <label>文章標題 *</label>
            <input name="title" class="form-control" required value="${isEdit ? article.title.replace(/"/g, "&quot;") : ""}">
          </div>
          <div class="form-group">
            <label>知識主題 *</label>
            <select name="category" class="form-control">
              ${cats.map((c) => `<option value="${c.name}" ${isEdit && article.category === c.name ? "selected" : ""}>${c.name}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>作者署名 *</label>
            <input name="author" class="form-control" required value="${isEdit ? article.author : "暖爪編輯室"}">
          </div>
          <div class="form-group">
            <label>封面真實圖片</label>
            <select name="image" class="form-control">
              ${photos.map((p) => `<option value="${p.path}" ${isEdit && article.image === p.path ? "selected" : ""}>${p.label}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>閱讀時間</label>
            <input name="readTime" class="form-control" value="${isEdit ? article.readTime : "5 分鐘"}">
          </div>
          <div class="form-group full">
            <label>文章摘要 *</label>
            <textarea name="excerpt" class="form-control" required style="min-height:70px;">${isEdit ? article.excerpt : ""}</textarea>
          </div>
          <div class="form-group full">
            <label>內文（支援基本 HTML 段落與條列）*</label>
            <textarea name="content" class="form-control" required style="min-height:150px;">${isEdit ? article.content.trim() : "<p>在此輸入完整的動物保護知識內容...</p>"}</textarea>
          </div>
          <div class="form-group full" style="display:flex;flex-direction:row;justify-content:flex-end;gap:10px;margin-top:6px;">
            <button type="button" class="btn btn-ghost" data-close-modal>取消</button>
            <button type="submit" class="btn btn-primary">${isEdit ? "儲存更新" : "立即發布"}</button>
          </div>
        </form>
      </div>
    `);

    document.getElementById("articleEditorForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (isEdit) {
        article.title = fd.get("title").trim();
        article.category = fd.get("category");
        article.author = fd.get("author").trim();
        article.image = fd.get("image");
        article.readTime = fd.get("readTime").trim() || "5 分鐘";
        article.excerpt = fd.get("excerpt").trim();
        article.content = fd.get("content").trim();
        window.PawApp.toast("文章已更新並同步前台！");
      } else {
        window.PawStore.articles.unshift({
          id: "art-" + Date.now(),
          title: fd.get("title").trim(),
          category: fd.get("category"),
          author: fd.get("author").trim(),
          date: "2026-12-23",
          readTime: fd.get("readTime").trim() || "5 分鐘",
          image: fd.get("image"),
          status: "published",
          views: 1,
          likes: 0,
          bookmarks: 0,
          excerpt: fd.get("excerpt").trim(),
          content: fd.get("content").trim()
        });
        window.PawApp.toast("已發布新知識文章！");
      }
      window.PawDB.save();
      window.PawApp.closeModal();
      if (onSaved) onSaved();
      window.PawApp.refreshIcons();
    });
  }

  function renderReportsTab(panel, root) {
    const f = adminState.reportStatusFilter;
    const list = window.PawStore.reports.filter((r) => f === "all" || r.status === f);

    panel.innerHTML = `
      <div class="admin-topbar">
        <div>
          <h1>動保通報案件追蹤</h1>
          <p>前台使用者提交的通報將即時出現在這裡，可直接更新處理進度與備註。</p>
        </div>
        <button id="exportReportsBtn" class="btn btn-outline btn-sm">
          <i data-lucide="download"></i> 匯出通報清單 CSV
        </button>
      </div>

      <div class="table-card">
        <div class="table-toolbar">
          <div class="chip-group">
            ${["all", "待處理", "處理中", "已結案"].map((s) => `
              <button class="filter-chip ${f === s ? "active" : ""}" data-rep-status="${s}">${s === "all" ? "全部案件" : s}</button>
            `).join("")}
          </div>
          <span style="font-size:0.84rem;color:var(--ink-muted);">顯示 ${list.length} 件</span>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>案號 / 日期</th>
                <th>縣市與類型</th>
                <th>急迫度</th>
                <th>案件描述與地點</th>
                <th>通報人</th>
                <th>狀態管理</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((r) => `
                <tr>
                  <td style="white-space:nowrap;">
                    <strong>${r.id}</strong><br/>
                    <small style="color:var(--ink-muted);">${r.date}</small>
                  </td>
                  <td style="white-space:nowrap;">
                    <span class="tag-pill sky">${r.county}</span><br/>
                    <small style="color:var(--ink-secondary);">${r.type}</small>
                  </td>
                  <td>
                    <span class="tag-pill ${r.urgency === "高" ? "danger" : r.urgency === "中" ? "amber" : ""}">${r.urgency}</span>
                  </td>
                  <td style="max-width:280px;">
                    <div style="font-weight:600;">${r.location}</div>
                    <small style="color:var(--ink-secondary);display:block;">${r.desc}</small>
                    ${r.note ? `<small style="color:var(--forest);display:block;margin-top:4px;">備註：${r.note}</small>` : ""}
                  </td>
                  <td style="white-space:nowrap;">
                    ${r.reporter}<br/>
                    <small style="color:var(--ink-muted);">${r.phone}</small>
                  </td>
                  <td style="white-space:nowrap;">
                    <select class="status-select" data-rep-id="${r.id}">
                      ${["待處理", "處理中", "已結案"].map((st) => `<option value="${st}" ${r.status === st ? "selected" : ""}>${st}</option>`).join("")}
                    </select>
                  </td>
                  <td>
                    <button class="btn btn-sm btn-danger" data-del-rep="${r.id}">刪除</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    panel.querySelectorAll("[data-rep-status]").forEach((b) => {
      b.addEventListener("click", () => {
        adminState.reportStatusFilter = b.dataset.repStatus;
        renderReportsTab(panel, root);
        window.PawApp.refreshIcons();
      });
    });

    panel.querySelectorAll("[data-rep-id]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const rep = window.PawStore.reports.find((x) => x.id === sel.dataset.repId);
        if (rep) {
          rep.status = sel.value;
          window.PawDB.save();
          window.PawApp.toast(`案號 ${rep.id} 狀態已更新為「${rep.status}」`);
          renderAdminView(root);
        }
      });
    });

    panel.querySelectorAll("[data-del-rep]").forEach((b) => {
      b.addEventListener("click", () => {
        if (!confirm("確定刪除此筆通報紀錄？")) return;
        window.PawStore.reports = window.PawStore.reports.filter((x) => x.id !== b.dataset.delRep);
        window.PawDB.save();
        window.PawApp.toast("已刪除通報紀錄。", "terra");
        renderAdminView(root);
      });
    });

    document.getElementById("exportReportsBtn").addEventListener("click", () => {
      exportCSV(
        "pawguard-reports.csv",
        ["案號", "日期", "縣市", "類型", "急迫度", "地點", "通報人", "電話", "狀態", "描述", "備註"],
        window.PawStore.reports.map((r) => [r.id, r.date, r.county, r.type, r.urgency, r.location, r.reporter, r.phone, r.status, r.desc, r.note || ""])
      );
      window.PawApp.toast("已匯出通報清單 CSV！");
    });
  }

  function renderAdoptionsTab(panel, root) {
    const list = window.PawStore.adoptions;
    panel.innerHTML = `
      <div class="admin-topbar">
        <div>
          <h1>認養動物管理</h1>
          <p>即時更新公立收容毛孩的媒合狀態（待領養／預約中／已領養）。</p>
        </div>
      </div>

      <div class="table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>照片</th>
                <th>名字 / 品種</th>
                <th>種類與年齡</th>
                <th>收容園區</th>
                <th>領養狀態</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((p) => `
                <tr>
                  <td><img class="table-thumb" src="${p.image}" alt="${p.name}"></td>
                  <td><strong>${p.name}</strong><br/><small style="color:var(--ink-muted);">${p.breed}・${p.gender}</small></td>
                  <td>${p.species} / ${p.age}</td>
                  <td>${p.county}・${p.shelter}</td>
                  <td>
                    <select class="status-select" data-pet-id="${p.id}">
                      ${["待領養", "預約中", "已領養"].map((st) => `<option value="${st}" ${p.status === st ? "selected" : ""}>${st}</option>`).join("")}
                    </select>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    panel.querySelectorAll("[data-pet-id]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const pet = window.PawStore.adoptions.find((x) => x.id === sel.dataset.petId);
        if (pet) {
          const prev = pet.status;
          pet.status = sel.value;
          if (prev !== "已領養" && sel.value === "已領養") {
            window.PawDB.recordMetricEvent("領養與認養", pet.county, { adoptions: 1 });
          }
          window.PawDB.save();
          window.PawApp.toast(`已將「${pet.name}」狀態更新為「${pet.status}」`);
        }
      });
    });
  }

  function renderSettingsTab(panel, root) {
    panel.innerHTML = `
      <div class="admin-topbar">
        <div>
          <h1>公告設定與資料維護</h1>
          <p>編輯前台頂部緊急通知列、備份全站 JSON 資料，或還原初始示範資料。</p>
        </div>
      </div>

      <div class="charts-grid-even">
        <div class="card-panel">
          <h3 style="margin-top:0;">頂部公告列內容</h3>
          <form id="announcementForm" style="display:grid;gap:12px;">
            <textarea id="announcementInput" class="form-control" style="min-height:90px;">${window.PawStore.announcement}</textarea>
            <button type="submit" class="btn btn-primary btn-sm" style="justify-self:start;">更新公告並同步前台</button>
          </form>
        </div>

        <div class="card-panel">
          <h3 style="margin-top:0;">資料備份與還原</h3>
          <p style="font-size:0.88rem;color:var(--ink-secondary);">本平台使用瀏覽器 LocalStorage 保存所有即時互動資料，方便部署於 GitHub Pages。</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
            <button id="exportJsonBtn" class="btn btn-outline btn-sm"><i data-lucide="download"></i> 下載 JSON 備份</button>
            <button id="resetDemoBtn" class="btn btn-danger btn-sm"><i data-lucide="rotate-ccw"></i> 還原初始示範資料</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("announcementForm").addEventListener("submit", (e) => {
      e.preventDefault();
      window.PawStore.announcement = document.getElementById("announcementInput").value.trim();
      window.PawDB.save();
      window.PawApp.updateAnnouncementBar();
      window.PawApp.toast("已更新全站公告！");
    });

    document.getElementById("exportJsonBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(window.PawStore, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "pawguard-backup.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      window.PawApp.toast("已下載完整 JSON 備份！");
    });

    document.getElementById("resetDemoBtn").addEventListener("click", () => {
      if (!confirm("確定要重設所有資料並回到初始示範狀態嗎？")) return;
      const keepAuth = window.PawStore.adminAuthenticated;
      window.PawDB.reset();
      window.PawStore.adminAuthenticated = keepAuth;
      window.PawDB.save();
      window.PawApp.updateAnnouncementBar();
      window.PawApp.updateBookmarkBadge();
      window.PawApp.toast("已還原初始示範資料！");
      renderAdminView(root);
    });
  }

  window.PawAdmin = {
    renderAdminView
  };
})();
