/* ==========================================================
   WinOptimizer — Главный интерактивный движок сайта
   - Плавная высокоскоростная физика (без лагов и фризов)
   - Интерактивный Before / After слайдер с drag-контроллером
   - Галерея скриншотов с плавными 3D переходами и миниатюрами
   - Полноэкранный Lightbox для просмотра изображений
   - Интерактивный калькулятор оптимизации и прироста FPS
   - Симулятор фреймтайма реального времени (без layout-thrashing)
   - Копирование команд в буфер с плавающим Toast-уведомлением
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Инициализация фоновой 3D сцены
    if (typeof ThreeScene !== "undefined") {
        ThreeScene.init();
    }

    // 2. Год в подвале
    const yr = document.getElementById("year");
    if (yr) yr.textContent = new Date().getFullYear();

    // 3. Шапка при скролле (с дебаунсом через rAF)
    initHeaderScroll();

    // 4. Мобильное меню
    initMobileMenu();

    // 5. Плавный прилёт объектов (IntersectionObserver)
    initScrollAnimations();

    // 6. Оптимизированный 3D Tilt карточек (без лагов, через rAF)
    initCardTilt();

    // 7. Интерактивный инспектор компонентов (главная страница)
    initInspector();

    // 8. Симулятор бенчмарка в реальном времени
    initSimulator();

    // 9. FAQ аккордеон
    initFaqAccordion();

    // 10. Фильтрация и поиск в каталогах (твики, службы, гайды)
    initCatalogFilters();

    // 11. Интерактивный Before / After слайдер изображений
    initBeforeAfterSlider();

    // 12. Интерактивная галерея скриншотов с плавными переходами
    initScreenshotGallery();

    // 13. Полноэкранный Lightbox для картинок
    initImageLightbox();

    // 14. Интерактивный калькулятор прироста FPS
    initOptimizationCalculator();

    // 15. Кнопки быстрого копирования команд
    initCopyButtons();
});

/* ---------------- ШАПКА ПРИ СКРОЛЛЕ ---------------- */
function initHeaderScroll() {
    const header = document.getElementById("header");
    if (!header) return;

    let isScrolled = false;
    let ticking = false;

    window.addEventListener("scroll", () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const scrolledNow = window.scrollY > 20;
                if (scrolledNow !== isScrolled) {
                    isScrolled = scrolledNow;
                    header.classList.toggle("is-scrolled", isScrolled);
                }
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

/* ---------------- МОБИЛЬНОЕ МЕНЮ ---------------- */
function initMobileMenu() {
    const burger = document.getElementById("burger");
    const nav = document.getElementById("nav");
    if (!burger || !nav) return;

    burger.addEventListener("click", () => {
        const isOpen = burger.classList.toggle("is-open");
        nav.classList.toggle("is-open", isOpen);
        document.body.style.overflow = isOpen ? "hidden" : "";
    });

    nav.querySelectorAll("a").forEach(a => {
        a.addEventListener("click", () => {
            burger.classList.remove("is-open");
            nav.classList.remove("is-open");
            document.body.style.overflow = "";
        });
    });
}

/* ---------------- ПРИЛЁТ ПРИ СКРОЛЛЕ (FLY-IN) ---------------- */
function initScrollAnimations() {
    const targets = document.querySelectorAll(".fly-in-left, .fly-in-right, .fly-in-depth, .stagger-3d-grid");
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-in-view");
                obs.unobserve(entry.target); // Отключаем повторное срабатывание для экономии ресурсов
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    });

    targets.forEach(el => observer.observe(el));
}

/* ---------------- 3D TILT КАРТОЧЕК С RAF-ДЕБАУНСОМ ---------------- */
function initCardTilt() {
    if (window.matchMedia("(hover: none)").matches) return;
    const cards = document.querySelectorAll(".card-3d-tilt");

    cards.forEach(card => {
        let rafId = null;
        let bounds = null;

        function updateTilt(e) {
            if (!bounds) bounds = card.getBoundingClientRect();
            const x = e.clientX - bounds.left;
            const y = e.clientY - bounds.top;
            const cx = bounds.width / 2;
            const cy = bounds.height / 2;

            const rotX = ((y - cy) / cy) * -6;
            const rotY = ((x - cx) / cx) * 6;

            card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-3px)`;
            card.style.setProperty("--gx", `${x.toFixed(1)}px`);
            card.style.setProperty("--gy", `${y.toFixed(1)}px`);
            rafId = null;
        }

        card.addEventListener("mousemove", (e) => {
            if (!rafId) {
                rafId = requestAnimationFrame(() => updateTilt(e));
            }
        }, { passive: true });

        card.addEventListener("mouseenter", () => {
            bounds = card.getBoundingClientRect();
        });

        card.addEventListener("mouseleave", () => {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = null;
            bounds = null;
            card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)";
        });
    });
}

/* ---------------- ИНСПЕКТОР КОМПОНЕНТОВ ---------------- */
function initInspector() {
    const inspectorData = {
        gamedvr: {
            title: "XBOX GAMEDVR & APP CAPTURE",
            bigVal: "0 ms Delay",
            subVal: "Фоновая запись экрана полностью отключена",
            code: 'reg add "HKCU\\System\\GameConfigStore" /v GameDVR_Enabled /t REG_DWORD /d 0 /f'
        },
        mmcss: {
            title: "MMCSS MULTIMEDIA SCHEDULER",
            bigVal: "GPU Priority: 8",
            subVal: "Игровой процесс получает наивысший приоритет над службами Windows",
            code: 'SystemResponsiveness = 0; GPU Priority = 8; Priority = 6 (High Priority)'
        },
        nagle: {
            title: "TCP NODELAY (ALGORITHM NAGLE)",
            bigVal: "-15..25ms Ping",
            subVal: "Пакеты отправляются в сеть без задержки и накопления буфера",
            code: 'TcpAckFrequency = 1; TCPNoDelay = 1 (Все сетевые адаптеры)'
        },
        sysmain: {
            title: "SYSMAIN & WINDOWS SEARCH",
            bigVal: "0% Disk Load",
            subVal: "Остановка фонового кэширования устраняет спайки SSD в играх",
            code: 'net stop SysMain /y && net stop WSearch /y'
        }
    };

    const inspectorItems = document.querySelectorAll(".inspector-item");
    const screenTitle = document.getElementById("inspector-screen-title");
    const screenBigVal = document.getElementById("inspector-screen-big");
    const screenSubVal = document.getElementById("inspector-screen-sub");
    const screenCode = document.getElementById("inspector-screen-code");

    inspectorItems.forEach(item => {
        item.addEventListener("mouseenter", () => {
            inspectorItems.forEach(i => i.classList.remove("is-selected"));
            item.classList.add("is-selected");

            const key = item.getAttribute("data-inspect");
            const data = inspectorData[key];
            if (data && screenTitle && screenBigVal && screenSubVal && screenCode) {
                screenTitle.textContent = data.title;
                screenBigVal.textContent = data.bigVal;
                screenSubVal.textContent = data.subVal;
                screenCode.textContent = data.code;
            }
        });
    });
}

/* ---------------- СИМУЛЯТОР ФРЕЙМТАЙМА ---------------- */
function initSimulator() {
    const canvas = document.getElementById("sim-bench-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let isOptimized = false;
    let frameHistory = Array(70).fill(14.5);
    let canvasW = 380;
    let canvasH = 140;

    function resizeCanvas() {
        if (!canvas.parentElement) return;
        canvasW = canvas.width = canvas.parentElement.offsetWidth || 380;
        canvasH = canvas.height = canvas.parentElement.offsetHeight || 140;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    function loop() {
        let val;
        if (isOptimized) {
            val = 6.2 + (Math.random() - 0.5) * 0.5; // Сверхровный 165+ FPS
        } else {
            const spike = Math.random() > 0.88 ? (Math.random() * 20 + 8) : 0;
            val = 14.2 + (Math.random() - 0.5) * 3 + spike; // Спайки лагов
        }

        frameHistory.push(val);
        if (frameHistory.length > 70) frameHistory.shift();

        ctx.clearRect(0, 0, canvasW, canvasH);

        // Горизонтальные направляющие
        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 1;
        for (let y = 0; y < canvasH; y += canvasH / 3) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvasW, y);
            ctx.stroke();
        }

        // Отрисовка линии кадра
        ctx.beginPath();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = isOptimized ? "#00e676" : "#ff4d4d";

        const step = canvasW / (frameHistory.length - 1);
        for (let i = 0; i < frameHistory.length; i++) {
            const v = frameHistory[i];
            const x = i * step;
            const y = canvasH - (v / 42) * (canvasH - 20) - 10;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        const lastFrame = frameHistory[frameHistory.length - 1];
        const curFps = Math.round(1000 / lastFrame);
        const curMs = lastFrame.toFixed(1);

        const fpsEl = document.getElementById("sim-fps-num");
        const msEl = document.getElementById("sim-ms-num");
        if (fpsEl) fpsEl.textContent = `${curFps} FPS`;
        if (msEl) msEl.textContent = `${curMs} ms`;

        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // Кнопка теста
    const btnOpt = document.getElementById("btn-sim-run");
    const consoleBox = document.getElementById("sim-console-text");
    if (btnOpt && consoleBox) {
        btnOpt.addEventListener("click", () => {
            isOptimized = !isOptimized;
            btnOpt.classList.toggle("is-active", isOptimized);
            btnOpt.textContent = isOptimized ? "Сбросить к стоку Windows" : "Тест: Оптимизировать";

            const time = new Date().toTimeString().slice(0, 8);
            if (isOptimized) {
                consoleBox.innerHTML = `
                    <div>[${time}] <span class="ok">✔</span> MMCSS Gaming Priority: 8 (GPU MAX)</div>
                    <div>[${time}] <span class="ok">✔</span> NetworkThrottlingIndex: FFFFFFFF (Лимит снят)</div>
                    <div>[${time}] <span class="ok">✔</span> Nagle Algorithm отключен (TCPNoDelay = 1)</div>
                    <div>[${time}] <span style="color:#00e676;">⚡ Фреймтайм выровнен: 6.2 ms / 165+ FPS</span></div>
                `;
                showToast("Оптимизация активирована: 0 микрофризов");
            } else {
                consoleBox.innerHTML = `
                    <div>[${time}] Настройки возвращены к стоковым параметрам Windows</div>
                    <div>[${time}] Активен стандартный системный троттлинг</div>
                `;
            }
        });
    }

    // Кнопка OLED Black
    const btnWall = document.getElementById("btn-sim-oled");
    const wallStatus = document.getElementById("sim-wall-status");
    if (btnWall && wallStatus) {
        btnWall.addEventListener("click", () => {
            const active = btnWall.classList.toggle("is-active");
            wallStatus.textContent = active ? "OLED Pure Black (Включено)" : "Windows Stock (По умолчанию)";
            wallStatus.style.color = active ? "#00e676" : "#ffffff";
            showToast(active ? "Режим OLED Pure Black включен" : "Возврат к стоковым обоям");
        });
    }
}

/* ---------------- FAQ АККОРДЕОН ---------------- */
function initFaqAccordion() {
    document.querySelectorAll(".faq-row").forEach(row => {
        row.addEventListener("click", () => {
            const isOpen = row.classList.contains("is-open");
            document.querySelectorAll(".faq-row").forEach(r => r.classList.remove("is-open"));
            if (!isOpen) row.classList.add("is-open");
        });
    });
}

/* ---------------- ФИЛЬТРЫ КАТАЛОГА ---------------- */
function initCatalogFilters() {
    const filterBtns = document.querySelectorAll(".catalog-filter-btn");
    const filterCards = document.querySelectorAll("[data-category]");
    const searchInput = document.getElementById("catalog-search-input");

    function applyFilter() {
        const activeBtn = document.querySelector(".catalog-filter-btn.is-active");
        const cat = activeBtn ? activeBtn.getAttribute("data-cat") : "all";
        const query = searchInput ? searchInput.value.toLowerCase().trim() : "";

        filterCards.forEach(card => {
            const cardCat = card.getAttribute("data-category");
            const text = card.textContent.toLowerCase();

            const matchCat = (cat === "all" || cardCat === cat);
            const matchQuery = (!query || text.includes(query));

            card.style.display = (matchCat && matchQuery) ? "" : "none";
        });
    }

    if (filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                filterBtns.forEach(b => b.classList.remove("is-active"));
                btn.classList.add("is-active");
                applyFilter();
            });
        });
    }

    if (searchInput) {
        let debounceTimer;
        searchInput.addEventListener("input", () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(applyFilter, 80);
        });
    }
}

/* ---------------- ИНТЕРАКТИВНЫЙ BEFORE / AFTER СЛАЙДЕР ---------------- */
function initBeforeAfterSlider() {
    const container = document.querySelector(".before-after-container");
    if (!container) return;

    const overlay = container.querySelector(".before-after-overlay");
    const handle = container.querySelector(".before-after-handle");
    const overlayInner = container.querySelector(".before-after-overlay-inner");
    if (!overlay || !handle) return;

    let isDragging = false;

    function setWidth(pct) {
        const clamped = Math.max(0, Math.min(100, pct));
        overlay.style.width = `${clamped}%`;
        handle.style.left = `${clamped}%`;
    }

    function syncInnerWidth() {
        if (overlayInner) {
            overlayInner.style.width = `${container.offsetWidth}px`;
        }
    }
    syncInnerWidth();
    window.addEventListener("resize", syncInnerWidth, { passive: true });

    function onPointerMove(e) {
        if (!isDragging) return;
        const rect = container.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
        const x = clientX - rect.left;
        const pct = (x / rect.width) * 100;
        setWidth(pct);
    }

    function startDrag(e) {
        isDragging = true;
        document.body.style.cursor = "ew-resize";
        onPointerMove(e);
    }

    function stopDrag() {
        if (isDragging) {
            isDragging = false;
            document.body.style.cursor = "";
        }
    }

    handle.addEventListener("mousedown", startDrag);
    container.addEventListener("mousedown", startDrag);
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", stopDrag);

    handle.addEventListener("touchstart", startDrag, { passive: true });
    container.addEventListener("touchstart", startDrag, { passive: true });
    window.addEventListener("touchmove", onPointerMove, { passive: true });
    window.addEventListener("touchend", stopDrag);

    // Плавная демонстрационная авто-анимация при первом показе
    let animated = false;
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !animated) {
            animated = true;
            let step = 0;
            const animInterval = setInterval(() => {
                step += 0.05;
                const pos = 50 + Math.sin(step) * 22;
                setWidth(pos);
                if (step > Math.PI * 2) {
                    clearInterval(animInterval);
                    setWidth(50);
                }
            }, 25);
            observer.disconnect();
        }
    }, { threshold: 0.3 });
    observer.observe(container);
}

/* ---------------- ИНТЕРАКТИВНАЯ ГАЛЕРЕЯ СКРИНШОТОВ ---------------- */
function initScreenshotGallery() {
    const gallery = document.querySelector(".gallery-showcase");
    if (!gallery) return;

    const slides = gallery.querySelectorAll(".gallery-slide");
    const thumbs = document.querySelectorAll(".gallery-thumb");
    const prevBtn = gallery.querySelector(".gallery-btn--prev");
    const nextBtn = gallery.querySelector(".gallery-btn--next");
    const titleEl = document.getElementById("gallery-caption-title");
    const subEl = document.getElementById("gallery-caption-sub");

    if (!slides.length) return;
    let currentIdx = 0;
    let autoPlayTimer = null;

    const captions = [
        { title: "Панель WinOptimizer Engine v2.0", sub: "Мониторинг ядер процессора, ОЗУ и статуса DPC в реальном времени" },
        { title: "Сравнение 1% Low FPS в играх", sub: "Тесты в Counter-Strike 2, Valorant и Cyberpunk 2077 с чистым фреймтаймом" },
        { title: "Редактор твиков реестра MMCSS & QoS", sub: "Мгновенное переключение 26 параметров с контрольной точкой Windows" },
        { title: "Стенд анализа до и после оптимизации", sub: "Ликвидация 18 микрозадержек и скачков сетевого троттлинга" },
        { title: "Детальный менеджер служб Windows", sub: "Безопасная остановка 18 фоновых служб с возвратом 2.8+ ГБ памяти" }
    ];

    function showSlide(index, direction = "next") {
        slides.forEach((s, idx) => {
            s.classList.remove("is-active", "slide-prev");
            if (idx === currentIdx && direction === "next") s.classList.add("slide-prev");
        });

        currentIdx = (index + slides.length) % slides.length;
        slides[currentIdx].classList.add("is-active");

        thumbs.forEach((t, idx) => {
            t.classList.toggle("is-active", idx === currentIdx);
        });

        if (titleEl && captions[currentIdx]) titleEl.textContent = captions[currentIdx].title;
        if (subEl && captions[currentIdx]) subEl.textContent = captions[currentIdx].sub;
    }

    if (prevBtn) prevBtn.addEventListener("click", () => {
        showSlide(currentIdx - 1, "prev");
        resetAutoPlay();
    });

    if (nextBtn) nextBtn.addEventListener("click", () => {
        showSlide(currentIdx + 1, "next");
        resetAutoPlay();
    });

    thumbs.forEach((thumb, idx) => {
        thumb.addEventListener("click", () => {
            const dir = idx > currentIdx ? "next" : "prev";
            showSlide(idx, dir);
            resetAutoPlay();
        });
    });

    function startAutoPlay() {
        autoPlayTimer = setInterval(() => {
            showSlide(currentIdx + 1, "next");
        }, 5500);
    }

    function resetAutoPlay() {
        if (autoPlayTimer) clearInterval(autoPlayTimer);
        startAutoPlay();
    }

    gallery.addEventListener("mouseenter", () => clearInterval(autoPlayTimer));
    gallery.addEventListener("mouseleave", () => startAutoPlay());

    startAutoPlay();
}

/* ---------------- ПОЛНОЭКРАННЫЙ LIGHTBOX ДЛЯ ИЗОБРАЖЕНИЙ ---------------- */
function initImageLightbox() {
    let modal = document.querySelector(".lightbox-modal");
    if (!modal) {
        modal = document.createElement("div");
        modal.className = "lightbox-modal";
        modal.innerHTML = `
            <button class="lightbox-close-btn" aria-label="Закрыть">✕</button>
            <div class="lightbox-content">
                <div class="lightbox-image-box">
                    <img id="lightbox-img" src="" alt="Увеличенный просмотр">
                </div>
                <div class="lightbox-caption" id="lightbox-caption"></div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const imgEl = modal.querySelector("#lightbox-img");
    const captionEl = modal.querySelector("#lightbox-caption");
    const closeBtn = modal.querySelector(".lightbox-close-btn");

    function openModal(src, caption) {
        imgEl.src = src;
        captionEl.textContent = caption || "Просмотр скриншота WinOptimizer";
        modal.classList.add("is-open");
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        modal.classList.remove("is-open");
        document.body.style.overflow = "";
    }

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("is-open")) {
            closeModal();
        }
    });

    // Навешиваем клик на все кликабельные картинки и слайды
    document.querySelectorAll(".gallery-slide, .img-zoom-hover, [data-lightbox]").forEach(el => {
        el.addEventListener("click", () => {
            const img = el.querySelector("img, svg");
            let src = el.getAttribute("data-lightbox") || (img ? img.getAttribute("src") : "");
            const title = el.getAttribute("data-title") || "Скриншот компонента WinOptimizer";
            if (src) openModal(src, title);
        });
    });
}

/* ---------------- КАЛЬКУЛЯТОР ПРИРОСТА FPS & СТАБИЛЬНОСТИ ---------------- */
function initOptimizationCalculator() {
    const calcContainer = document.getElementById("opt-calculator");
    if (!calcContainer) return;

    const checkboxes = calcContainer.querySelectorAll(".calc-check");
    const fpsValEl = document.getElementById("calc-fps-val");
    const latencyValEl = document.getElementById("calc-latency-val");
    const ramValEl = document.getElementById("calc-ram-val");
    const scoreValEl = document.getElementById("calc-score-val");

    function updateStats() {
        let boostFps = 0;
        let latencyReduction = 0;
        let ramFreedMb = 0;
        let activeCount = 0;

        checkboxes.forEach(cb => {
            if (cb.checked) {
                boostFps += parseFloat(cb.dataset.fps || 0);
                latencyReduction += parseFloat(cb.dataset.lat || 0);
                ramFreedMb += parseFloat(cb.dataset.ram || 0);
                activeCount++;
            }
        });

        const score = Math.min(100, Math.round(50 + activeCount * 8.3));
        const finalLatency = Math.max(8.2, 142 - latencyReduction);

        if (fpsValEl) fpsValEl.textContent = `+${boostFps.toFixed(0)}%`;
        if (latencyValEl) latencyValEl.textContent = `${finalLatency.toFixed(1)} µs`;
        if (ramValEl) ramValEl.textContent = `+${(ramFreedMb / 1024).toFixed(2)} ГБ`;
        if (scoreValEl) scoreValEl.textContent = `${score}%`;
    }

    checkboxes.forEach(cb => cb.addEventListener("change", updateStats));
    updateStats();

    // Быстрые пресеты
    const presetBtns = calcContainer.querySelectorAll(".calc-preset-btn");
    presetBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            presetBtns.forEach(b => b.classList.remove("is-active"));
            btn.classList.add("is-active");

            const preset = btn.dataset.preset;
            checkboxes.forEach(cb => {
                if (preset === "all") cb.checked = true;
                else if (preset === "gaming") cb.checked = cb.dataset.type === "gaming" || cb.dataset.type === "network";
                else if (preset === "safe") cb.checked = cb.dataset.safe === "true";
            });
            updateStats();
            showToast(`Применен пресет: ${btn.textContent.trim()}`);
        });
    });
}

/* ---------------- КНОПКИ КОПИРОВАНИЯ И ВСПЛЫВАЮЩИЙ TOAST ---------------- */
function initCopyButtons() {
    document.querySelectorAll("[data-copy]").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const textToCopy = btn.getAttribute("data-copy");
            if (textToCopy) {
                navigator.clipboard.writeText(textToCopy).then(() => {
                    showToast("✔ Команда скопирована в буфер обмена!");
                }).catch(() => {
                    showToast("✔ Текст скопирован!");
                });
            }
        });
    });
}

function showToast(message) {
    let toast = document.querySelector(".toast-notice");
    if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast-notice";
        document.body.appendChild(toast);
    }

    toast.innerHTML = `<span>⚡</span> <span>${message}</span>`;
    toast.classList.add("is-active");

    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove("is-active");
    }, 2800);
}
