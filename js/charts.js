/* ================================================================
   暖爪學堂｜Apache ECharts High-Interactivity Analytics Engine
   Cross-filtering on click, dynamic series toggle, zoom & hover
   ================================================================ */

(function () {
  const instances = {};

  function getPalette() {
    return {
      forest: "#1E4A3A",
      forestDeep: "#143227",
      sage: "#3B735C",
      sageLight: "#6C9B85",
      terra: "#C6623E",
      amber: "#D98E2B",
      sky: "#2F6F8F",
      grid: "#E8ECE9",
      text: "#4A5650",
      muted: "#707D77"
    };
  }

  function ensureChart(elId) {
    const el = document.getElementById(elId);
    if (!el || typeof echarts === "undefined") return null;
    if (instances[elId] && instances[elId].getDom() !== el) {
      instances[elId].dispose();
      delete instances[elId];
    }
    if (!instances[elId]) {
      instances[elId] = echarts.init(el);
    }
    return instances[elId];
  }

  function disposeAll() {
    Object.keys(instances).forEach((k) => {
      try {
        instances[k].dispose();
      } catch (_) {}
      delete instances[k];
    });
  }

  function resizeAll() {
    Object.values(instances).forEach((c) => {
      try { c.resize(); } catch (_) {}
    });
  }

  window.addEventListener("resize", () => {
    clearTimeout(window.__chartResizeTimer);
    window.__chartResizeTimer = setTimeout(resizeAll, 120);
  });

  function renderDashboardCharts(filteredRows, state, callbacks) {
    const p = getPalette();
    const store = window.PawStore;

    // 1. Trend Area/Line Chart (daily aggregated)
    const trendChart = ensureChart("chartTrend");
    if (trendChart) {
      const byDate = {};
      filteredRows.forEach((r) => {
        if (!byDate[r.date]) {
          byDate[r.date] = { views: 0, engage: 0, reports: 0 };
        }
        byDate[r.date].views += r.views;
        byDate[r.date].engage += r.likes + r.bookmarks;
        byDate[r.date].reports += r.reports;
      });
      const dates = Object.keys(byDate).sort();
      const viewsData = dates.map((d) => byDate[d].views);
      const engageData = dates.map((d) => byDate[d].engage);
      const reportsData = dates.map((d) => byDate[d].reports);

      const showAll = state.trendMode === "all";
      const series = [];
      if (showAll || state.trendMode === "views") {
        series.push({
          name: "瀏覽人次",
          type: "line",
          smooth: 0.35,
          symbol: "circle",
          symbolSize: 5,
          showSymbol: dates.length <= 14,
          data: viewsData,
          lineStyle: { width: 3, color: p.forest },
          itemStyle: { color: p.forest },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(30,74,58,0.24)" },
              { offset: 1, color: "rgba(30,74,58,0.01)" }
            ])
          }
        });
      }
      if (showAll || state.trendMode === "engage") {
        series.push({
          name: "互動收藏與按讚",
          type: "line",
          smooth: 0.35,
          symbol: "circle",
          symbolSize: 5,
          showSymbol: dates.length <= 14,
          data: engageData,
          lineStyle: { width: 2.5, color: p.amber },
          itemStyle: { color: p.amber },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(217,142,43,0.18)" },
              { offset: 1, color: "rgba(217,142,43,0.01)" }
            ])
          }
        });
      }
      if (showAll || state.trendMode === "reports") {
        series.push({
          name: "動保通報件數",
          type: "bar",
          yAxisIndex: 1,
          barMaxWidth: 16,
          data: reportsData,
          itemStyle: { color: "rgba(198,98,62,0.78)", borderRadius: [4, 4, 0, 0] }
        });
      }

      trendChart.setOption({
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "cross", lineStyle: { color: p.sage, type: "dashed" } },
          backgroundColor: "#143227",
          borderColor: "#1E4A3A",
          textStyle: { color: "#F4F7F5", fontSize: 12 }
        },
        legend: {
          top: 0,
          left: 0,
          textStyle: { color: p.text, fontSize: 12 }
        },
        grid: { top: 54, left: 48, right: 44, bottom: 52 },
        xAxis: {
          type: "category",
          data: dates.map((d) => d.slice(5)),
          axisLine: { lineStyle: { color: p.grid } },
          axisLabel: { color: p.muted, fontSize: 11 }
        },
        yAxis: [
          {
            type: "value",
            name: "人次/互動",
            nameTextStyle: { color: p.muted, fontSize: 11 },
            splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
            axisLabel: { color: p.muted, fontSize: 11 }
          },
          {
            type: "value",
            name: "通報",
            minInterval: 1,
            nameTextStyle: { color: p.muted, fontSize: 11 },
            splitLine: { show: false },
            axisLabel: { color: p.muted, fontSize: 11 }
          }
        ],
        dataZoom: [
          { type: "inside", start: 0, end: 100 },
          {
            type: "slider",
            height: 18,
            bottom: 8,
            borderColor: "transparent",
            backgroundColor: "#F0F3F1",
            fillerColor: "rgba(30,74,58,0.18)",
            handleStyle: { color: p.forest }
          }
        ],
        series
      }, true);
    }

    // 2. Category Distribution Donut (click to cross-filter!)
    const catChart = ensureChart("chartCategory");
    if (catChart) {
      const catTotals = {};
      window.PAW_CONFIG.CATEGORIES.forEach((c) => { catTotals[c.name] = 0; });
      filteredRows.forEach((r) => {
        catTotals[r.category] = (catTotals[r.category] || 0) + r.views;
      });
      const donutData = window.PAW_CONFIG.CATEGORIES.map((c) => ({
        name: c.name,
        value: catTotals[c.name] || 0,
        itemStyle: {
          color: c.hex,
          opacity: state.category === "all" || state.category === c.name ? 1 : 0.32
        }
      }));
      const totalViews = donutData.reduce((s, d) => s + d.value, 0);

      catChart.setOption({
        tooltip: {
          trigger: "item",
          backgroundColor: "#143227",
          borderColor: "#1E4A3A",
          textStyle: { color: "#FFFFFF", fontSize: 12 },
          formatter: (par) => `<strong>${par.name}</strong><br/>瀏覽人次：${par.value.toLocaleString()} (${par.percent}%)<br/><span style="color:#F4B483">點擊可交叉篩選儀表板</span>`
        },
        legend: {
          bottom: 0,
          itemWidth: 10,
          itemHeight: 10,
          textStyle: { color: p.text, fontSize: 11 }
        },
        graphic: [
          {
            type: "text",
            left: "center",
            top: "39%",
            style: {
              text: totalViews.toLocaleString(),
              textAlign: "center",
              fill: p.forestDeep,
              fontSize: 22,
              fontWeight: 800
            }
          },
          {
            type: "text",
            left: "center",
            top: "50%",
            style: {
              text: state.category === "all" ? "總瀏覽人次" : state.category,
              textAlign: "center",
              fill: p.muted,
              fontSize: 11
            }
          }
        ],
        series: [
          {
            name: "知識主題",
            type: "pie",
            radius: ["54%", "76%"],
            center: ["50%", "45%"],
            avoidLabelOverlap: true,
            itemStyle: { borderRadius: 6, borderColor: "#FFFFFF", borderWidth: 3 },
            label: { show: false },
            emphasis: { scale: true, scaleSize: 6 },
            data: donutData
          }
        ]
      }, true);

      catChart.off("click");
      catChart.on("click", (params) => {
        if (callbacks && callbacks.onToggleCategory) {
          callbacks.onToggleCategory(params.name);
        }
      });
    }

    // 3. County Cases vs Adoptions Bar Chart (click to cross-filter!)
    const countyChart = ensureChart("chartCounty");
    if (countyChart) {
      const counties = window.PAW_CONFIG.COUNTIES;
      const repMap = {};
      const adoMap = {};
      counties.forEach((c) => { repMap[c] = 0; adoMap[c] = 0; });
      filteredRows.forEach((r) => {
        if (repMap[r.county] !== undefined) repMap[r.county] += r.reports;
        if (adoMap[r.county] !== undefined) adoMap[r.county] += r.adoptions;
      });
      const stacked = state.countyStack === "stacked";

      countyChart.setOption({
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          backgroundColor: "#143227",
          borderColor: "#1E4A3A",
          textStyle: { color: "#FFFFFF", fontSize: 12 },
          formatter: (items) => {
            const name = items[0].name;
            const lines = items.map((it) => `${it.marker} ${it.seriesName}：<strong>${it.value}</strong> 件`).join("<br/>");
            return `<strong>${name}</strong><br/>${lines}<br/><span style="color:#F4B483">點擊長條可篩選該縣市</span>`;
          }
        },
        legend: { top: 0, right: 6, textStyle: { color: p.text, fontSize: 12 } },
        grid: { top: 38, left: 42, right: 16, bottom: 28 },
        xAxis: {
          type: "category",
          data: counties,
          axisLine: { lineStyle: { color: p.grid } },
          axisLabel: { color: p.text, fontSize: 12 }
        },
        yAxis: {
          type: "value",
          minInterval: 1,
          splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
          axisLabel: { color: p.muted, fontSize: 11 }
        },
        series: [
          {
            name: "動保通報件數",
            type: "bar",
            stack: stacked ? "total" : undefined,
            barMaxWidth: 26,
            color: p.terra,
            itemStyle: { color: p.terra },
            data: counties.map((c) => ({
              value: repMap[c],
              itemStyle: {
                color: p.terra,
                opacity: state.county === "all" || state.county === c ? 1 : 0.3,
                borderRadius: stacked ? [0, 0, 0, 0] : [6, 6, 0, 0]
              }
            }))
          },
          {
            name: "成功媒合認養",
            type: "bar",
            stack: stacked ? "total" : undefined,
            barMaxWidth: 26,
            color: p.forest,
            itemStyle: { color: p.forest },
            data: counties.map((c) => ({
              value: adoMap[c],
              itemStyle: {
                color: p.forest,
                opacity: state.county === "all" || state.county === c ? 1 : 0.3,
                borderRadius: [6, 6, 0, 0]
              }
            }))
          }
        ]
      }, true);

      countyChart.off("click");
      countyChart.on("click", (params) => {
        if (callbacks && callbacks.onToggleCounty) {
          callbacks.onToggleCounty(params.name);
        }
      });
    }

    // 4. Quiz Accuracy Radar Chart
    const radarChart = ensureChart("chartRadar");
    if (radarChart) {
      const cats = window.PAW_CONFIG.CATEGORIES.map((c) => c.name);
      const actual = cats.map((name) => {
        const s = store.quizStats[name] || { attempts: 1, correct: 0 };
        return Math.round((s.correct / Math.max(1, s.attempts)) * 100);
      });
      radarChart.setOption({
        tooltip: {
          trigger: "item",
          backgroundColor: "#143227",
          borderColor: "#1E4A3A",
          textStyle: { color: "#FFFFFF", fontSize: 12 }
        },
        legend: { bottom: 0, textStyle: { color: p.text, fontSize: 12 } },
        radar: {
          radius: "64%",
          center: ["50%", "46%"],
          indicator: cats.map((name) => ({ name, max: 100 })),
          splitArea: { areaStyle: { color: ["#FAFBF9", "#F2F5F3"] } },
          axisName: { color: p.forestDeep, fontSize: 12, fontWeight: 600 }
        },
        series: [
          {
            type: "radar",
            data: [
              {
                value: actual,
                name: "目前答對率 (%)",
                symbolSize: 6,
                lineStyle: { color: p.forest, width: 2.5 },
                itemStyle: { color: p.forest },
                areaStyle: { color: "rgba(30,74,58,0.22)" }
              },
              {
                value: cats.map(() => 80),
                name: "衛教目標基準 (80%)",
                symbolSize: 4,
                lineStyle: { color: p.terra, width: 1.8, type: "dashed" },
                itemStyle: { color: p.terra },
                areaStyle: { color: "rgba(198,98,62,0.06)" }
              }
            ]
          }
        ]
      }, true);
    }

    // 5. Peak Reading Hours Heatmap
    const heatChart = ensureChart("chartHeatmap");
    if (heatChart) {
      const hm = store.heatmap;
      heatChart.setOption({
        tooltip: {
          position: "top",
          backgroundColor: "#143227",
          borderColor: "#1E4A3A",
          textStyle: { color: "#FFFFFF", fontSize: 12 },
          formatter: (par) => `${hm.days[par.value[1]]} ${hm.slots[par.value[0]]}<br/>活躍指數：<strong>${par.value[2]}</strong>`
        },
        grid: { top: 14, left: 48, right: 16, bottom: 48 },
        xAxis: {
          type: "category",
          data: hm.slots,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: p.text, fontSize: 11 }
        },
        yAxis: {
          type: "category",
          data: hm.days,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: p.text, fontSize: 11 }
        },
        visualMap: {
          min: 10,
          max: 120,
          calculable: false,
          orient: "horizontal",
          left: "center",
          bottom: 0,
          itemWidth: 12,
          itemHeight: 110,
          text: ["高峰", "離峰"],
          textStyle: { color: p.muted, fontSize: 11 },
          inRange: {
            color: ["#EAF2ED", "#B9D6C5", "#6C9B85", "#3B735C", "#1E4A3A", "#C6623E"]
          }
        },
        series: [
          {
            type: "heatmap",
            data: hm.data.map((pt) => ({
              value: pt,
              label: {
                show: true,
                fontSize: 10,
                fontWeight: pt[2] >= 75 ? 700 : 500,
                color: pt[2] >= 70 ? "#FFFFFF" : "#283530"
              }
            })),
            itemStyle: { borderRadius: 5, borderColor: "#FFFFFF", borderWidth: 3 }
          }
        ]
      }, true);
    }

    // 6. Top Articles Influence Horizontal Bar (click to preview!)
    const topChart = ensureChart("chartTopArticles");
    if (topChart) {
      let arts = store.articles.slice();
      if (state.category !== "all") {
        arts = arts.filter((a) => a.category === state.category);
      }
      arts = arts
        .map((a) => ({
          id: a.id,
          shortTitle: a.title.length > 13 ? a.title.slice(0, 13) + "…" : a.title,
          fullTitle: a.title,
          category: a.category,
          score: a.views + a.likes * 6 + a.bookmarks * 10,
          views: a.views,
          likes: a.likes,
          bookmarks: a.bookmarks
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 7)
        .reverse();

      topChart.setOption({
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          backgroundColor: "#143227",
          borderColor: "#1E4A3A",
          textStyle: { color: "#FFFFFF", fontSize: 12 },
          formatter: (items) => {
            const d = arts[items[0].dataIndex];
            return `<strong>${d.fullTitle}</strong><br/>主題：${d.category}<br/>瀏覽 ${d.views.toLocaleString()}・讚 ${d.likes}・收藏 ${d.bookmarks}<br/>綜合影響力：<strong>${d.score.toLocaleString()}</strong><br/><span style="color:#F4B483">點擊可預覽文章內容</span>`;
          }
        },
        grid: { top: 10, left: 162, right: 44, bottom: 24 },
        xAxis: {
          type: "value",
          splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
          axisLabel: { color: p.muted, fontSize: 11 }
        },
        yAxis: {
          type: "category",
          data: arts.map((a) => a.shortTitle),
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: p.forestDeep, fontSize: 11, width: 150, overflow: "truncate" }
        },
        series: [
          {
            type: "bar",
            barMaxWidth: 20,
            data: arts.map((a) => {
              const catMeta = window.PAW_CONFIG.CATEGORIES.find((c) => c.name === a.category);
              return {
                value: a.score,
                itemStyle: {
                  color: catMeta ? catMeta.hex : p.forest,
                  borderRadius: [0, 8, 8, 0]
                }
              };
            }),
            label: {
              show: true,
              position: "right",
              color: p.muted,
              fontSize: 10,
              formatter: (par) => par.value.toLocaleString()
            }
          }
        ]
      }, true);

      topChart.off("click");
      topChart.on("click", (params) => {
        const picked = arts[params.dataIndex];
        if (picked && callbacks && callbacks.onPreviewArticle) {
          callbacks.onPreviewArticle(picked.id);
        }
      });
    }
  }

  window.PawCharts = {
    renderDashboardCharts,
    disposeAll,
    resizeAll
  };
})();
