/**
 * MABAR Frontend Application Logic
 * - Connects strictly to Python Flask API (/api/predict, /api/model-info, /api/export-csv)
 * - Renders Softmax Donut Chart & 8-Factor Rounded Bar Chart via Chart.js
 * - Manages 60-Second Phalen Test Timer, Session History (localStorage), and Toast UI
 */

(() => {
  "use strict";

  const STORAGE_KEY = "mabar_cts_history_v1";

  const FEATURE_ORDER = [
    "durasi_main_jam_hari",
    "posisi_pergelangan_menekuk",
    "frekuensi_jeda_istirahat",
    "nyeri_pergelangan_nprs",
    "kesemutan_atau_kebas",
    "gejala_memburuk_malam_hari",
    "penurunan_kekuatan_genggaman",
    "tes_phalen_mandiri",
  ];

  const DEFAULT_VALUES = {
    durasi_main_jam_hari: 4.0,
    posisi_pergelangan_menekuk: 3,
    frekuensi_jeda_istirahat: 3,
    nyeri_pergelangan_nprs: 3,
    kesemutan_atau_kebas: 2,
    gejala_memburuk_malam_hari: 2,
    penurunan_kekuatan_genggaman: 2,
    tes_phalen_mandiri: 0,
  };

  // Exact presets from DATA_CONTRACT.md Section 4
  const DEMO_PRESETS = {
    santai: {
      name: "Gamer Santai",
      values: {
        durasi_main_jam_hari: 2.0,
        posisi_pergelangan_menekuk: 2,
        frekuensi_jeda_istirahat: 4,
        nyeri_pergelangan_nprs: 1,
        kesemutan_atau_kebas: 1,
        gejala_memburuk_malam_hari: 1,
        penurunan_kekuatan_genggaman: 1,
        tes_phalen_mandiri: 0,
      },
    },
    rutin: {
      name: "Gamer Rutin",
      values: {
        durasi_main_jam_hari: 4.8,
        posisi_pergelangan_menekuk: 3,
        frekuensi_jeda_istirahat: 3,
        nyeri_pergelangan_nprs: 4,
        kesemutan_atau_kebas: 2,
        gejala_memburuk_malam_hari: 2,
        penurunan_kekuatan_genggaman: 2,
        tes_phalen_mandiri: 0,
      },
    },
    hardcore: {
      name: "Pro / Hardcore",
      values: {
        durasi_main_jam_hari: 8.5,
        posisi_pergelangan_menekuk: 5,
        frekuensi_jeda_istirahat: 1,
        nyeri_pergelangan_nprs: 7,
        kesemutan_atau_kebas: 4,
        gejala_memburuk_malam_hari: 4,
        penurunan_kekuatan_genggaman: 4,
        tes_phalen_mandiri: 1,
      },
    },
  };

  const QUICK_SEARCH_INDEX = [
    { title: "Form Skrining Dini CTS (8 Fitur)", subtitle: "Beranda utama — prediksi risiko ANN", tab: "screening" },
    { title: "Preset Demo: Gamer Santai", subtitle: "Profil risiko rendah (2 jam/hari)", action: () => applyPreset("santai") },
    { title: "Preset Demo: Gamer Rutin", subtitle: "Profil risiko sedang (4,8 jam/hari)", action: () => applyPreset("rutin") },
    { title: "Preset Demo: Pro / Hardcore", subtitle: "Profil risiko tinggi (8,5 jam/hari, Phalen +)", action: () => applyPreset("hardcore") },
    { title: "Riwayat Skrining Sesi & Export CSV", subtitle: "Lihat perbandingan sesi dan unduh CSV", tab: "history" },
    { title: "Timer Tes Phalen 60 Detik", subtitle: "Uji mandiri kesemutan saraf medianus", tab: "phalen" },
    { title: "Peregangan Prayer Stretch & Tendon Gliding", subtitle: "4 gerakan peregangan aman gamer", tab: "phalen", scrollTarget: "stretches-section" },
    { title: "Arsitektur ANN & Tabel Live z-score", subtitle: "Transparansi model 8 → 16 → 8 → 3", tab: "architecture" },
  ];

  // Application State
  let activeTab = "screening";
  let historyFilter = "all";
  let historySearchQuery = "";
  let clearConfirmArmed = false;
  let clearConfirmTimer = null;
  let modelInfoCache = null;
  let latestPrediction = null;
  let historyItems = loadHistory();

  // Chart.js Instances
  let donutChart = null;
  let barChart = null;

  // Phalen 60-Second Timer State
  const TIMER_DURATION = 60;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 84; // r = 84 -> ~527.79
  let timerRemaining = TIMER_DURATION;
  let timerInterval = null;
  let timerRunning = false;

  // =========================================================================
  // Utility Helpers
  // =========================================================================

  function formatIdDecimal(num, decimals = 2) {
    return Number(num).toLocaleString("id-ID", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type = "info", durationMs = 3400) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `mabar-toast toast-${type}`;

    const dotColors = {
      success: "#5CE08E",
      warning: "#FBD865",
      error: "#F49062",
      info: "#7E9AF7",
    };

    toast.innerHTML = `
      <span class="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1" style="background:${dotColors[type] || dotColors.info}"></span>
      <div class="flex-1 leading-snug">${escapeHtml(message)}</div>
    `;

    container.appendChild(toast);
    window.setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
      window.setTimeout(() => toast.remove(), 220);
    }, durationMs);
  }

  function setTodayDate() {
    const el = document.getElementById("topbar-date");
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleDateString("id-ID", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  // =========================================================================
  // Navigation & Global Search
  // =========================================================================

  function switchTab(tabName, scrollTargetId = null) {
    activeTab = tabName;

    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });

    document.querySelectorAll("[data-tab]").forEach((btn) => {
      const isCurrent = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", isCurrent);
      if (isCurrent) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    if (tabName === "history") {
      renderHistoryView();
    } else if (tabName === "architecture") {
      renderZScoreTable();
    }

    if (scrollTargetId) {
      window.setTimeout(() => {
        const target = document.getElementById(scrollTargetId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function setupNavigation() {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        if (tab) switchTab(tab);
      });
    });

    document.querySelectorAll("[data-nav-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-nav-target");
        const scrollTarget = btn.getAttribute("data-scroll-target");
        if (target) switchTab(target, scrollTarget);
      });
    });

    // Global Search Popover & Live History Sync
    const globalSearch = document.getElementById("global-search");
    const resultsBox = document.getElementById("global-search-results");

    if (globalSearch && resultsBox) {
      globalSearch.addEventListener("input", () => {
        const q = globalSearch.value.trim().toLowerCase();

        if (activeTab === "history") {
          historySearchQuery = q;
          const histInput = document.getElementById("history-search");
          if (histInput) histInput.value = globalSearch.value;
          renderHistoryView();
        }

        if (!q) {
          resultsBox.classList.add("hidden");
          resultsBox.innerHTML = "";
          return;
        }

        const matches = QUICK_SEARCH_INDEX.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q)
        );

        if (matches.length === 0) {
          resultsBox.innerHTML = `
            <div class="px-4 py-3 text-[12px] text-[#64748B]">
              Tidak ditemukan pintasan untuk "<strong>${escapeHtml(globalSearch.value)}</strong>".
            </div>
          `;
        } else {
          resultsBox.innerHTML = matches
            .map(
              (item, idx) => `
              <button type="button" data-search-idx="${idx}" class="w-full text-left px-4 py-2.5 hover:bg-[#F8FAFC] border-b last:border-b-0 border-[#E8EDF5] transition-colors block">
                <p class="text-[13px] font-bold text-[#181B29]">${escapeHtml(item.title)}</p>
                <p class="text-[11px] text-[#64748B]">${escapeHtml(item.subtitle)}</p>
              </button>
            `
            )
            .join("");

          resultsBox.querySelectorAll("[data-search-idx]").forEach((el) => {
            el.addEventListener("click", () => {
              const item = matches[Number(el.getAttribute("data-search-idx"))];
              resultsBox.classList.add("hidden");
              globalSearch.value = "";
              if (item.action) {
                switchTab("screening");
                item.action();
              } else if (item.tab) {
                switchTab(item.tab, item.scrollTarget || null);
              }
            });
          });
        }

        resultsBox.classList.remove("hidden");
      });

      document.addEventListener("click", (evt) => {
        if (!resultsBox.contains(evt.target) && evt.target !== globalSearch) {
          resultsBox.classList.add("hidden");
        }
      });
    }

    // Disclaimer Modal
    const modal = document.getElementById("disclaimer-modal");
    const openBtn = document.getElementById("btn-open-disclaimer");
    const closeBtn = document.getElementById("btn-close-disclaimer");
    const confirmBtn = document.getElementById("btn-confirm-disclaimer");

    const toggleModal = (show) => {
      if (!modal) return;
      modal.classList.toggle("hidden", !show);
    };

    if (openBtn) openBtn.addEventListener("click", () => toggleModal(true));
    if (closeBtn) closeBtn.addEventListener("click", () => toggleModal(false));
    if (confirmBtn) confirmBtn.addEventListener("click", () => toggleModal(false));
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) toggleModal(false);
      });
    }
  }

  // =========================================================================
  // Form Controls, Descriptive Badges & 8-Factor Normalization
  // =========================================================================

  function getFormValues() {
    return {
      durasi_main_jam_hari: parseFloat(
        document.getElementById("input-durasi_main_jam_hari").value
      ),
      posisi_pergelangan_menekuk: parseInt(
        document.getElementById("input-posisi_pergelangan_menekuk").value,
        10
      ),
      frekuensi_jeda_istirahat: parseInt(
        document.getElementById("input-frekuensi_jeda_istirahat").value,
        10
      ),
      nyeri_pergelangan_nprs: parseInt(
        document.getElementById("input-nyeri_pergelangan_nprs").value,
        10
      ),
      kesemutan_atau_kebas: parseInt(
        document.getElementById("input-kesemutan_atau_kebas").value,
        10
      ),
      gejala_memburuk_malam_hari: parseInt(
        document.getElementById("input-gejala_memburuk_malam_hari").value,
        10
      ),
      penurunan_kekuatan_genggaman: parseInt(
        document.getElementById("input-penurunan_kekuatan_genggaman").value,
        10
      ),
      tes_phalen_mandiri: parseInt(
        document.getElementById("input-tes_phalen_mandiri").value,
        10
      ),
    };
  }

  function updateSliderTrackFill(sliderEl) {
    const min = parseFloat(sliderEl.min);
    const max = parseFloat(sliderEl.max);
    const val = parseFloat(sliderEl.value);
    const pct = ((val - min) / (max - min)) * 100;
    sliderEl.style.setProperty("--slider-pct", `${pct}%`);
  }

  function setPillStyle(el, tone) {
    el.classList.remove(
      "status-pill-info",
      "status-pill-low",
      "status-pill-medium",
      "status-pill-high"
    );
    el.classList.add(`status-pill-${tone}`);
  }

  function updateDescriptiveBadgesAndKPIs() {
    const v = getFormValues();

    // f0: Durasi
    const bDurasi = document.getElementById("badge-durasi_main_jam_hari");
    const durasiText =
      v.durasi_main_jam_hari <= 2.5
        ? "Santai"
        : v.durasi_main_jam_hari <= 5.5
          ? "Rutin"
          : "Intensif";
    const durasiTone =
      v.durasi_main_jam_hari <= 2.5
        ? "low"
        : v.durasi_main_jam_hari <= 5.5
          ? "medium"
          : "high";
    bDurasi.textContent = `${formatIdDecimal(v.durasi_main_jam_hari, 1)} jam — ${durasiText}`;
    setPillStyle(bDurasi, durasiTone);

    // f1: Posisi pergelangan menekuk
    const tekukLabels = [
      "",
      "Selalu netral",
      "Jarang menekuk",
      "Kadang menekuk",
      "Sering menekuk",
      "Menekuk tajam",
    ];
    const bTekuk = document.getElementById("badge-posisi_pergelangan_menekuk");
    bTekuk.textContent = `${v.posisi_pergelangan_menekuk} — ${tekukLabels[v.posisi_pergelangan_menekuk]}`;
    setPillStyle(
      bTekuk,
      v.posisi_pergelangan_menekuk <= 2
        ? "low"
        : v.posisi_pergelangan_menekuk === 3
          ? "medium"
          : "high"
    );

    // f2: Frekuensi jeda (protektif -> tinggi = bagus)
    const jedaLabels = [
      "",
      "Tidak pernah jeda",
      "Sangat jarang",
      "Kadang tiap 1–2 jam",
      "Sering berjeda",
      "Rutin tiap 30–60 mnt",
    ];
    const bJeda = document.getElementById("badge-frekuensi_jeda_istirahat");
    bJeda.textContent = `${v.frekuensi_jeda_istirahat} — ${jedaLabels[v.frekuensi_jeda_istirahat]}`;
    setPillStyle(
      bJeda,
      v.frekuensi_jeda_istirahat >= 4
        ? "low"
        : v.frekuensi_jeda_istirahat === 3
          ? "medium"
          : "high"
    );

    // f3: Nyeri NPRS
    const bNyeri = document.getElementById("badge-nyeri_pergelangan_nprs");
    const nyeriDesc =
      v.nyeri_pergelangan_nprs === 0
        ? "Tidak nyeri"
        : v.nyeri_pergelangan_nprs <= 3
          ? "Nyeri ringan"
          : v.nyeri_pergelangan_nprs <= 6
            ? "Nyeri sedang"
            : "Nyeri berat";
    const nyeriTone =
      v.nyeri_pergelangan_nprs <= 3
        ? "low"
        : v.nyeri_pergelangan_nprs <= 6
          ? "medium"
          : "high";
    bNyeri.textContent = `${v.nyeri_pergelangan_nprs} — ${nyeriDesc}`;
    setPillStyle(bNyeri, nyeriTone);

    // f4: Kesemutan
    const kesemutanLabels = [
      "",
      "Tidak pernah",
      "Jarang",
      "Kadang-kadang",
      "Sering",
      "Sangat sering / menetap",
    ];
    const bKesemutan = document.getElementById("badge-kesemutan_atau_kebas");
    bKesemutan.textContent = `${v.kesemutan_atau_kebas} — ${kesemutanLabels[v.kesemutan_atau_kebas]}`;
    setPillStyle(
      bKesemutan,
      v.kesemutan_atau_kebas <= 2
        ? "low"
        : v.kesemutan_atau_kebas === 3
          ? "medium"
          : "high"
    );

    // f5: Gejala malam hari
    const malamLabels = [
      "",
      "Tidak pernah",
      "Jarang",
      "Kadang-kadang",
      "Sering mengganggu",
      "Sangat sering terbangun",
    ];
    const bMalam = document.getElementById("badge-gejala_memburuk_malam_hari");
    bMalam.textContent = `${v.gejala_memburuk_malam_hari} — ${malamLabels[v.gejala_memburuk_malam_hari]}`;
    setPillStyle(
      bMalam,
      v.gejala_memburuk_malam_hari <= 2
        ? "low"
        : v.gejala_memburuk_malam_hari === 3
          ? "medium"
          : "high"
    );

    // f6: Genggaman
    const genggamLabels = [
      "",
      "Normal / kuat",
      "Sedikit lelah",
      "Kadang melemah",
      "Sering terasa lemah",
      "Sangat lemah",
    ];
    const bGenggam = document.getElementById("badge-penurunan_kekuatan_genggaman");
    bGenggam.textContent = `${v.penurunan_kekuatan_genggaman} — ${genggamLabels[v.penurunan_kekuatan_genggaman]}`;
    setPillStyle(
      bGenggam,
      v.penurunan_kekuatan_genggaman <= 2
        ? "low"
        : v.penurunan_kekuatan_genggaman === 3
          ? "medium"
          : "high"
    );

    // Update Top 3 Quick Input KPI Cards
    document.getElementById("kpi-durasi-val").textContent = formatIdDecimal(
      v.durasi_main_jam_hari,
      1
    );
    const kpiDurasiPill = document.getElementById("kpi-durasi-pill");
    kpiDurasiPill.textContent =
      durasiTone === "low" ? "Aman" : durasiTone === "medium" ? "Waspada" : "Kritis";
    setPillStyle(kpiDurasiPill, durasiTone);

    document.getElementById("kpi-nyeri-val").textContent = String(
      v.nyeri_pergelangan_nprs
    );
    const kpiNyeriPill = document.getElementById("kpi-nyeri-pill");
    kpiNyeriPill.textContent =
      v.nyeri_pergelangan_nprs === 0
        ? "Aman"
        : v.nyeri_pergelangan_nprs <= 3
          ? "Ringan"
          : v.nyeri_pergelangan_nprs <= 6
            ? "Waspada"
            : "Kritis";
    setPillStyle(kpiNyeriPill, nyeriTone);

    const kpiPhalenVal = document.getElementById("kpi-phalen-val");
    const kpiPhalenPill = document.getElementById("kpi-phalen-pill");
    if (v.tes_phalen_mandiri === 1) {
      kpiPhalenVal.textContent = "Positif";
      kpiPhalenVal.nextElementSibling.textContent = "(1)";
      kpiPhalenPill.textContent = "Kritis";
      setPillStyle(kpiPhalenPill, "high");
    } else {
      kpiPhalenVal.textContent = "Negatif";
      kpiPhalenVal.nextElementSibling.textContent = "(0)";
      kpiPhalenPill.textContent = "Aman";
      setPillStyle(kpiPhalenPill, "low");
    }

    // Update 8-Factor Bar Chart live
    updateFactorsBarChart(v);
  }

  function setPhalenValue(val, flash = false) {
    const numVal = Number(val) === 1 ? 1 : 0;
    document.getElementById("input-tes_phalen_mandiri").value = String(numVal);

    const btn0 = document.getElementById("phalen-btn-0");
    const btn1 = document.getElementById("phalen-btn-1");

    btn0.classList.toggle("active-neg", numVal === 0);
    btn0.setAttribute("aria-pressed", String(numVal === 0));

    btn1.classList.toggle("active-pos", numVal === 1);
    btn1.setAttribute("aria-pressed", String(numVal === 1));

    if (flash) {
      const box = document.getElementById("phalen-field-box");
      if (box) {
        box.classList.remove("highlight-flash");
        void box.offsetWidth;
        box.classList.add("highlight-flash");
      }
    }

    updateDescriptiveBadgesAndKPIs();
  }

  function setFormValues(values) {
    FEATURE_ORDER.forEach((key) => {
      if (!(key in values)) return;
      if (key === "tes_phalen_mandiri") {
        setPhalenValue(values[key]);
      } else {
        const input = document.getElementById(`input-${key}`);
        if (input) {
          input.value = String(values[key]);
          updateSliderTrackFill(input);
        }
      }
    });
    updateDescriptiveBadgesAndKPIs();
  }

  function clearActivePresetChips() {
    document.querySelectorAll(".preset-chip").forEach((c) => {
      c.classList.remove("active");
    });
  }

  async function applyPreset(presetKey) {
    const preset = DEMO_PRESETS[presetKey];
    if (!preset) return;

    setFormValues(preset.values);
    clearActivePresetChips();
    const chip = document.querySelector(`.preset-chip[data-preset="${presetKey}"]`);
    if (chip) chip.classList.add("active");

    showToast(`Preset "${preset.name}" diterapkan. Menjalankan inferensi ANN...`, "info", 2400);
    await runPrediction();
  }

  function resetFormToDefault() {
    clearActivePresetChips();
    setFormValues(DEFAULT_VALUES);
    showToast("Form skrining dikembalikan ke nilai awal.", "info", 2200);
  }

  // Exact visual factor burden formulas from DATA_CONTRACT.md Section 3
  function computeVisualFactorScores(v) {
    return [
      Math.round((v.durasi_main_jam_hari / 12.0) * 100),
      Math.round(((v.posisi_pergelangan_menekuk - 1) / 4) * 100),
      Math.round(((5 - v.frekuensi_jeda_istirahat) / 4) * 100), // Protective inverted
      Math.round((v.nyeri_pergelangan_nprs / 10) * 100),
      Math.round(((v.kesemutan_atau_kebas - 1) / 4) * 100),
      Math.round(((v.gejala_memburuk_malam_hari - 1) / 4) * 100),
      Math.round(((v.penurunan_kekuatan_genggaman - 1) / 4) * 100),
      Math.round(v.tes_phalen_mandiri * 100),
    ];
  }

  // =========================================================================
  // Chart.js: Donut Softmax & 8-Factor Rounded Bar Chart
  // =========================================================================

  function initCharts() {
    const donutCtx = document.getElementById("softmax-donut-chart");
    if (donutCtx && typeof Chart !== "undefined") {
      if (donutChart) donutChart.destroy();
      donutChart = new Chart(donutCtx, {
        type: "doughnut",
        data: {
          labels: ["Rendah", "Sedang", "Tinggi"],
          datasets: [
            {
              data: [34, 33, 33],
              backgroundColor: ["#E2E8F0", "#E2E8F0", "#E2E8F0"],
              borderWidth: 3,
              borderColor: "#FFFFFF",
              hoverOffset: 5,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "72%",
          animation: {
            duration: 600,
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#2B2E3B",
              padding: 10,
              cornerRadius: 10,
              callbacks: {
                label: (ctx) => ` ${ctx.label}: ${formatIdDecimal(ctx.parsed, 2)}%`,
              },
            },
          },
        },
      });
    }

    const barCtx = document.getElementById("factors-bar-chart");
    if (barCtx && typeof Chart !== "undefined") {
      if (barChart) barChart.destroy();
      const initialScores = computeVisualFactorScores(getFormValues());

      barChart = new Chart(barCtx, {
        type: "bar",
        data: {
          labels: [
            "Durasi",
            "Tekuk",
            "Jeda*",
            "Nyeri",
            "Kebas",
            "Malam",
            "Genggam",
            "Phalen",
          ],
          datasets: [
            {
              label: "Beban Faktor (%)",
              data: initialScores,
              backgroundColor: "#4E42F5",
              hoverBackgroundColor: "#3D32D9",
              borderRadius: 8,
              borderSkipped: false,
              maxBarThickness: 26,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 380 },
          scales: {
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: {
                color: "#64748B",
                font: {
                  family: "'Plus Jakarta Sans', sans-serif",
                  size: 11,
                  weight: "600",
                },
              },
            },
            y: {
              min: 0,
              max: 100,
              border: { display: false },
              grid: {
                color: "#EEF2F7",
              },
              ticks: {
                stepSize: 25,
                color: "#94A3B8",
                font: {
                  family: "'Plus Jakarta Sans', sans-serif",
                  size: 11,
                },
                callback: (val) => `${val}%`,
              },
            },
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#2B2E3B",
              padding: 10,
              cornerRadius: 10,
              callbacks: {
                label: (ctx) => ` Beban Risiko: ${ctx.parsed.y}%`,
              },
            },
          },
        },
      });
    }
  }

  function updateFactorsBarChart(values) {
    if (!barChart) return;
    barChart.data.datasets[0].data = computeVisualFactorScores(values);
    barChart.update();
  }

  function updateDonutChart(probabilities, predictedLabel) {
    const rendah = Number(probabilities.Rendah || 0);
    const sedang = Number(probabilities.Sedang || 0);
    const tinggi = Number(probabilities.Tinggi || 0);

    document.getElementById("prob-rendah").textContent = `${formatIdDecimal(rendah, 2)}%`;
    document.getElementById("prob-sedang").textContent = `${formatIdDecimal(sedang, 2)}%`;
    document.getElementById("prob-tinggi").textContent = `${formatIdDecimal(tinggi, 2)}%`;

    const total = Math.round((rendah + sedang + tinggi) * 100) / 100;
    document.getElementById("softmax-total-badge").textContent = `Total ${formatIdDecimal(total, 0)}%`;
    document.getElementById("donut-center-label").textContent = predictedLabel;

    if (donutChart) {
      donutChart.data.datasets[0].data = [rendah, sedang, tinggi];
      donutChart.data.datasets[0].backgroundColor = ["#5CE08E", "#FBD865", "#F49062"];
      donutChart.update();
    }
  }

  // =========================================================================
  // Backend API Integration (/api/predict & /api/model-info)
  // =========================================================================

  function setAnalyzeLoading(isLoading) {
    const btn = document.getElementById("btn-analyze");
    const icon = document.getElementById("btn-analyze-icon");
    const spinner = document.getElementById("btn-analyze-spinner");
    const text = document.getElementById("btn-analyze-text");

    if (!btn) return;
    btn.disabled = isLoading;
    icon.classList.toggle("hidden", isLoading);
    spinner.classList.toggle("hidden", !isLoading);
    text.textContent = isLoading ? "Menganalisis dengan ANN..." : "Analisis Risiko CTS";
  }

  function renderPredictionResult(data) {
    latestPrediction = data;

    const label = data.predicted_label;
    const confidence = Number(data.confidence);
    const cls = Number(data.predicted_class);

    const toneMap = { 0: "low", 1: "medium", 2: "high" };
    const dotMap = { 0: "#5CE08E", 1: "#FBD865", 2: "#F49062" };
    const statusTextMap = {
      0: "Kondisi Relatif Aman",
      1: "Perlu Evaluasi Ergonomi",
      2: "Prioritas Istirahat & Konsultasi",
    };
    const captionMap = {
      0: "Kebiasaan bermain dan gejala saat ini menunjukkan profil risiko CTS rendah. Pertahankan jeda rutin.",
      1: "Terdapat kombinasi faktor risiko sedang. Kurangi sesi maraton dan terapkan peregangan berkala.",
      2: "Terdeteksi profil risiko tinggi oleh model ANN. Istirahatkan pergelangan dan pertimbangkan konsultasi klinis.",
    };

    const tone = toneMap[cls] || "info";

    // Update Hero Card
    document.getElementById("hero-risk-label").textContent = `Risiko ${label}`;
    document.getElementById("hero-confidence").textContent = `${formatIdDecimal(confidence, 2)}%`;
    document.getElementById("hero-status-dot").style.backgroundColor = dotMap[cls] || "#7E9AF7";
    document.getElementById("hero-status-text").textContent = statusTextMap[cls] || label;
    document.getElementById("hero-caption").textContent = captionMap[cls] || "";

    // Update Donut & Bar Charts
    updateDonutChart(data.probabilities, label);
    if (data.inputs) {
      updateFactorsBarChart(data.inputs);
    }

    // Update Recommendations Card
    const recPill = document.getElementById("rec-risk-pill");
    recPill.textContent = `Risiko ${label}`;
    setPillStyle(recPill, tone);

    const recList = document.getElementById("recommendations-list");
    const recs = Array.isArray(data.recommendations) ? data.recommendations : [];
    recList.innerHTML = recs
      .map(
        (rec, idx) => `
        <li class="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E8EDF5]">
          <span class="w-6 h-6 rounded-full bg-[#ECEBFF] text-[#4E42F5] text-[12px] font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">${idx + 1}</span>
          <p class="text-[13px] text-[#181B29] leading-relaxed font-medium">${escapeHtml(rec)}</p>
        </li>
      `
      )
      .join("");

    // Update Live z-score Table (Page 4)
    renderZScoreTable();
  }

  async function runPrediction() {
    const payload = getFormValues();
    setAnalyzeLoading(true);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Gagal memproses prediksi di server.");
      }

      renderPredictionResult(data);
      addHistoryRecord(data);

      const toastTone =
        data.predicted_class === 0
          ? "success"
          : data.predicted_class === 1
            ? "warning"
            : "error";
      showToast(
        `Analisis ANN selesai: Risiko ${data.predicted_label} (${formatIdDecimal(data.confidence, 2)}%).`,
        toastTone
      );

      // On mobile / tablet, smoothly scroll to the result Hero Card
      if (window.innerWidth < 1024) {
        const panel = document.getElementById("results-panel");
        if (panel) {
          panel.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    } catch (err) {
      showToast(err.message || "Terjadi kesalahan jaringan ke server Flask.", "error", 4500);
    } finally {
      setAnalyzeLoading(false);
    }
  }

  async function fetchModelInfo() {
    try {
      const res = await fetch("/api/model-info");
      if (!res.ok) return;
      const info = await res.json();
      modelInfoCache = info;

      if (info.dataset_summary) {
        document.getElementById("metric-records").textContent = String(
          info.dataset_summary.clean_records
        );
      }
      if (info.metrics) {
        document.getElementById("metric-accuracy").textContent = `${formatIdDecimal(
          info.metrics.accuracy,
          2
        )}%`;
        document.getElementById("metric-f1").textContent = `${formatIdDecimal(
          info.metrics.macro_f1,
          2
        )}%`;
      }
      if (info.architecture) {
        document.getElementById("metric-params").textContent = String(
          info.architecture.total_params
        );
        document.getElementById("arch-summary-pill").textContent =
          info.architecture.summary;

        const layers = info.architecture.layers || [];
        if (layers[0]) {
          document.getElementById("layer-0-params").textContent = String(layers[0].params);
        }
        if (layers[2]) {
          document.getElementById("layer-2-params").textContent = String(layers[2].params);
        }
        if (layers[3]) {
          document.getElementById("layer-3-params").textContent = String(layers[3].params);
        }
      }

      renderZScoreTable();
    } catch {
      const statusEl = document.getElementById("topbar-model-status");
      if (statusEl) statusEl.textContent = "Server Flask Offline";
    }
  }

  function renderZScoreTable() {
    const tbody = document.getElementById("zscore-table-body");
    const statusPill = document.getElementById("zscore-status-pill");
    if (!tbody) return;

    if (latestPrediction && Array.isArray(latestPrediction.scaled_features)) {
      statusPill.textContent = `Live · Prediksi: ${latestPrediction.predicted_label}`;
      const tone =
        latestPrediction.predicted_class === 0
          ? "low"
          : latestPrediction.predicted_class === 1
            ? "medium"
            : "high";
      setPillStyle(statusPill, tone);

      tbody.innerHTML = latestPrediction.scaled_features
        .map((feat, idx) => {
          const z = Number(feat.z_score);
          const sign = z >= 0 ? "+" : "";
          const zColor =
            Math.abs(z) >= 1.2
              ? z > 0
                ? "text-[#B91C1C] bg-[#FEE2E2]"
                : "text-[#15803D] bg-[#DCFCE7]"
              : "text-[#3B5BDB] bg-[#EEF2FF]";

          return `
            <tr>
              <td class="font-mono-tech text-[12px] text-[#64748B] tabular-nums">${idx}</td>
              <td>
                <p class="font-mono-tech text-[12px] font-semibold text-[#181B29]">${escapeHtml(feat.name)}</p>
                <p class="text-[11px] text-[#64748B]">${escapeHtml(feat.label || "")}</p>
              </td>
              <td class="font-mono-tech text-[13px] font-bold text-[#181B29] tabular-nums">${feat.raw}</td>
              <td class="font-mono-tech text-[12px] text-[#64748B] tabular-nums">${Number(feat.mean).toFixed(4)}</td>
              <td class="font-mono-tech text-[12px] text-[#64748B] tabular-nums">${Number(feat.scale).toFixed(4)}</td>
              <td>
                <span class="font-mono-tech text-[12px] font-bold px-2.5 py-1 rounded-full tabular-nums ${zColor}">
                  ${sign}${z.toFixed(4)}
                </span>
              </td>
            </tr>
          `;
        })
        .join("");
      return;
    }

    // Before first prediction: show scaler mean & scale from /api/model-info
    const specs = modelInfoCache && modelInfoCache.feature_specs ? modelInfoCache.feature_specs : [];
    statusPill.textContent = "Menunggu Prediksi Pertama";
    setPillStyle(statusPill, "info");

    tbody.innerHTML = specs
      .map(
        (spec) => `
        <tr>
          <td class="font-mono-tech text-[12px] text-[#64748B] tabular-nums">${spec.index}</td>
          <td>
            <p class="font-mono-tech text-[12px] font-semibold text-[#181B29]">${escapeHtml(spec.name)}</p>
            <p class="text-[11px] text-[#64748B]">${escapeHtml(spec.label)}</p>
          </td>
          <td class="font-mono-tech text-[12px] text-[#94A3B8]">—</td>
          <td class="font-mono-tech text-[12px] text-[#64748B] tabular-nums">${Number(spec.mean).toFixed(4)}</td>
          <td class="font-mono-tech text-[12px] text-[#64748B] tabular-nums">${Number(spec.scale).toFixed(4)}</td>
          <td class="font-mono-tech text-[12px] text-[#94A3B8]">Jalankan skrining</td>
        </tr>
      `
      )
      .join("");
  }

  // =========================================================================
  // Session History (localStorage) & Export CSV (/api/export-csv)
  // =========================================================================

  function loadHistory() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(historyItems));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }

  function updateRailHistoryBadge() {
    const badge = document.getElementById("rail-history-badge");
    if (!badge) return;
    if (historyItems.length > 0) {
      badge.textContent = historyItems.length > 99 ? "99+" : String(historyItems.length);
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  }

  function addHistoryRecord(predictionData) {
    const nextNum = historyItems.length + 1;
    const now = new Date();
    const record = {
      id: `MBR-${String(nextNum).padStart(3, "0")}`,
      timestamp: now.toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      predicted_class: predictionData.predicted_class,
      predicted_label: predictionData.predicted_label,
      confidence: predictionData.confidence,
      probabilities: predictionData.probabilities,
      inputs: predictionData.inputs,
    };

    historyItems.unshift(record);
    if (historyItems.length > 100) {
      historyItems = historyItems.slice(0, 100);
    }

    saveHistory();
    updateRailHistoryBadge();
    renderHistoryView();
  }

  function renderHistoryView() {
    const total = historyItems.length;
    const lowCount = historyItems.filter((i) => i.predicted_label === "Rendah").length;
    const medCount = historyItems.filter((i) => i.predicted_label === "Sedang").length;
    const highCount = historyItems.filter((i) => i.predicted_label === "Tinggi").length;

    document.getElementById("stat-total").textContent = String(total);
    document.getElementById("stat-low").textContent = String(lowCount);
    document.getElementById("stat-medium").textContent = String(medCount);
    document.getElementById("stat-high").textContent = String(highCount);

    const tbody = document.getElementById("history-table-body");
    const emptyState = document.getElementById("history-empty-state");
    if (!tbody || !emptyState) return;

    const filtered = historyItems.filter((item) => {
      const matchFilter =
        historyFilter === "all" || item.predicted_label === historyFilter;
      const q = historySearchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.predicted_label.toLowerCase().includes(q) ||
        item.timestamp.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");

    tbody.innerHTML = filtered
      .map((item) => {
        const tone =
          item.predicted_label === "Rendah"
            ? "low"
            : item.predicted_label === "Sedang"
              ? "medium"
              : "high";
        const dotColor =
          tone === "low" ? "#5CE08E" : tone === "medium" ? "#FBD865" : "#F49062";
        const phalenPos = Number(item.inputs?.tes_phalen_mandiri) === 1;

        return `
          <tr>
            <td class="font-mono-tech text-[12px] font-bold text-[#181B29]">${escapeHtml(item.id)}</td>
            <td class="text-[#64748B] text-[12px] whitespace-nowrap">${escapeHtml(item.timestamp)}</td>
            <td class="font-semibold tabular-nums">${formatIdDecimal(item.inputs?.durasi_main_jam_hari ?? 0, 1)} jam</td>
            <td class="font-semibold tabular-nums">${escapeHtml(item.inputs?.nyeri_pergelangan_nprs ?? 0)} / 10</td>
            <td>
              <span class="status-pill ${phalenPos ? "status-pill-high" : "status-pill-low"}">
                ${phalenPos ? "Positif (1)" : "Negatif (0)"}
              </span>
            </td>
            <td class="font-bold text-[#181B29] tabular-nums">${formatIdDecimal(item.confidence, 2)}%</td>
            <td>
              <span class="status-pill status-pill-${tone}">
                <span class="status-dot" style="background:${dotColor}"></span>
                Risiko ${escapeHtml(item.predicted_label)}
              </span>
            </td>
            <td class="text-right">
              <button
                type="button"
                data-load-history="${escapeHtml(item.id)}"
                class="text-[12px] font-bold text-[#4E42F5] hover:text-[#3D32D9] px-2.5 py-1 rounded-full hover:bg-[#ECEBFF] transition-colors"
              >
                Muat
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-load-history]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-load-history");
        const found = historyItems.find((item) => item.id === id);
        if (found && found.inputs) {
          clearActivePresetChips();
          setFormValues(found.inputs);
          switchTab("screening");
          showToast(`Parameter sesi ${found.id} dimuat kembali ke form skrining.`, "info");
        }
      });
    });
  }

  async function exportHistoryCsv() {
    if (historyItems.length === 0) {
      showToast("Riwayat masih kosong. Lakukan minimal 1 skrining sebelum Export CSV.", "warning");
      return;
    }

    try {
      const response = await fetch("/api/export-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(historyItems),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Gagal mengekspor CSV.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `riwayat_skrining_mabar_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      showToast("File CSV riwayat skrining berhasil diunduh.", "success");
    } catch (err) {
      showToast(err.message || "Gagal mengunduh file CSV.", "error");
    }
  }

  function setupHistoryControls() {
    const searchEl = document.getElementById("history-search");
    if (searchEl) {
      searchEl.addEventListener("input", () => {
        historySearchQuery = searchEl.value;
        renderHistoryView();
      });
    }

    document.querySelectorAll("[data-history-filter]").forEach((chip) => {
      chip.addEventListener("click", () => {
        historyFilter = chip.getAttribute("data-history-filter") || "all";
        document.querySelectorAll("[data-history-filter]").forEach((c) => {
          c.classList.toggle("active", c === chip);
        });
        renderHistoryView();
      });
    });

    const exportBtn = document.getElementById("btn-export-csv");
    if (exportBtn) {
      exportBtn.addEventListener("click", exportHistoryCsv);
    }

    const clearBtn = document.getElementById("btn-clear-history");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (historyItems.length === 0) {
          showToast("Riwayat skrining sudah kosong.", "info");
          return;
        }

        if (!clearConfirmArmed) {
          clearConfirmArmed = true;
          clearBtn.textContent = "Klik lagi untuk Hapus";
          clearBtn.classList.add("text-[#B91C1C]", "border-[#FECACA]");
          showToast("Klik sekali lagi tombol Hapus untuk mengosongkan seluruh riwayat sesi.", "warning", 3500);
          clearConfirmTimer = window.setTimeout(() => {
            clearConfirmArmed = false;
            clearBtn.textContent = "Hapus Riwayat";
            clearBtn.classList.remove("text-[#B91C1C]", "border-[#FECACA]");
          }, 4000);
          return;
        }

        window.clearTimeout(clearConfirmTimer);
        clearConfirmArmed = false;
        clearBtn.textContent = "Hapus Riwayat";
        clearBtn.classList.remove("text-[#B91C1C]", "border-[#FECACA]");
        historyItems = [];
        saveHistory();
        updateRailHistoryBadge();
        renderHistoryView();
        showToast("Seluruh riwayat skrining sesi berhasil dihapus.", "success");
      });
    }
  }

  // =========================================================================
  // Phalen 60-Second Interactive Timer
  // =========================================================================

  function renderTimerUI() {
    const mins = Math.floor(timerRemaining / 60);
    const secs = timerRemaining % 60;
    document.getElementById("timer-display").textContent = `${String(mins).padStart(
      2,
      "0"
    )}:${String(secs).padStart(2, "0")}`;

    const circle = document.getElementById("timer-progress-circle");
    const elapsedFraction = (TIMER_DURATION - timerRemaining) / TIMER_DURATION;
    circle.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    circle.style.strokeDashoffset = String(RING_CIRCUMFERENCE * elapsedFraction);
    circle.style.stroke = timerRemaining === 0 ? "#5CE08E" : "#4E42F5";

    const statusPill = document.getElementById("timer-status-pill");
    const subtext = document.getElementById("timer-subtext");
    const btnStart = document.getElementById("btn-timer-start");
    const btnPause = document.getElementById("btn-timer-pause");

    if (timerRemaining === 0) {
      statusPill.textContent = "Selesai 60 Detik";
      setPillStyle(statusPill, "low");
      subtext.textContent = "Pilih hasil Negatif atau Positif di bawah";
      btnStart.textContent = "Ulangi";
      btnPause.disabled = true;
    } else if (timerRunning) {
      statusPill.textContent = "Berjalan";
      setPillStyle(statusPill, "info");
      subtext.textContent = "Pertahankan posisi santai tanpa dipaksa";
      btnStart.textContent = "Berjalan...";
      btnStart.disabled = true;
      btnPause.disabled = false;
    } else if (timerRemaining < TIMER_DURATION) {
      statusPill.textContent = "Dijeda";
      setPillStyle(statusPill, "medium");
      subtext.textContent = "Tekan Lanjutkan atau Reset";
      btnStart.textContent = "Lanjutkan";
      btnStart.disabled = false;
      btnPause.disabled = true;
    } else {
      statusPill.textContent = "Siap";
      setPillStyle(statusPill, "info");
      subtext.textContent = "Tahan posisi 60 detik";
      btnStart.textContent = "Mulai";
      btnStart.disabled = false;
      btnPause.disabled = true;
    }
  }

  function startPhalenTimer() {
    if (timerRunning) return;
    if (timerRemaining === 0) {
      timerRemaining = TIMER_DURATION;
    }
    timerRunning = true;
    renderTimerUI();

    timerInterval = window.setInterval(() => {
      timerRemaining = Math.max(0, timerRemaining - 1);
      if (timerRemaining === 0) {
        window.clearInterval(timerInterval);
        timerInterval = null;
        timerRunning = false;
        showToast(
          "Tes Phalen 60 detik selesai! Terapkan hasil Negatif atau Positif ke form.",
          "success",
          4500
        );
      }
      renderTimerUI();
    }, 1000);
  }

  function pausePhalenTimer() {
    if (!timerRunning) return;
    window.clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;
    renderTimerUI();
  }

  function resetPhalenTimer() {
    if (timerInterval) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
    timerRunning = false;
    timerRemaining = TIMER_DURATION;
    renderTimerUI();
  }

  function setupPhalenTimer() {
    renderTimerUI();

    document.getElementById("btn-timer-start").addEventListener("click", startPhalenTimer);
    document.getElementById("btn-timer-pause").addEventListener("click", pausePhalenTimer);
    document.getElementById("btn-timer-reset").addEventListener("click", resetPhalenTimer);

    const applyResult = (val) => {
      pausePhalenTimer();
      setPhalenValue(val, true);
      switchTab("screening", "phalen-field-box");
      const label = val === 1 ? "Positif (1)" : "Negatif (0)";
      showToast(`Hasil Tes Phalen "${label}" diterapkan ke form skrining.`, "success");
    };

    document.getElementById("btn-apply-phalen-0").addEventListener("click", () => applyResult(0));
    document.getElementById("btn-apply-phalen-1").addEventListener("click", () => applyResult(1));
  }

  // =========================================================================
  // Event Binding & Bootstrapping
  // =========================================================================

  function setupScreeningForm() {
    document.querySelectorAll(".mabar-slider").forEach((slider) => {
      updateSliderTrackFill(slider);
      slider.addEventListener("input", () => {
        clearActivePresetChips();
        updateSliderTrackFill(slider);
        updateDescriptiveBadgesAndKPIs();
      });
    });

    document.getElementById("phalen-btn-0").addEventListener("click", () => {
      clearActivePresetChips();
      setPhalenValue(0);
    });
    document.getElementById("phalen-btn-1").addEventListener("click", () => {
      clearActivePresetChips();
      setPhalenValue(1);
    });

    document.querySelectorAll(".preset-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const key = chip.getAttribute("data-preset");
        if (key) applyPreset(key);
      });
    });

    const resetBtn = document.getElementById("btn-reset-form");
    if (resetBtn) resetBtn.addEventListener("click", resetFormToDefault);

    const railResetBtn = document.getElementById("btn-rail-reset");
    if (railResetBtn) {
      railResetBtn.addEventListener("click", () => {
        switchTab("screening");
        resetFormToDefault();
      });
    }

    const heroScrollBtn = document.getElementById("btn-hero-scroll-rec");
    if (heroScrollBtn) {
      heroScrollBtn.addEventListener("click", () => {
        const recCard = document.getElementById("rekomendasi-card");
        if (recCard) recCard.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    const form = document.getElementById("screening-form");
    if (form) {
      form.addEventListener("submit", async (evt) => {
        evt.preventDefault();
        await runPrediction();
      });
    }
  }

  function init() {
    setTodayDate();
    setupNavigation();
    setupScreeningForm();
    setupHistoryControls();
    setupPhalenTimer();
    initCharts();
    updateDescriptiveBadgesAndKPIs();
    updateRailHistoryBadge();
    renderHistoryView();
    fetchModelInfo();

    // Optional deep-link preset (e.g., /?preset=hardcore) for live demos
    const presetParam = new URLSearchParams(window.location.search).get("preset");
    if (presetParam && DEMO_PRESETS[presetParam]) {
      window.setTimeout(() => applyPreset(presetParam), 250);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
