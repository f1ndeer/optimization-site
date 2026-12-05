document.addEventListener("DOMContentLoaded", () => {
    const yr = document.getElementById("year");
    if (yr) yr.textContent = new Date().getFullYear();

    initMobileMenu();
    initInspector();
    initGallery();
    initFaqAccordion();
    initCatalogFilters();
    initLightbox();
    initCopyButtons();
});

function initMobileMenu() {
    const burger = document.getElementById("burger");
    const nav = document.getElementById("nav");
    if (!burger || !nav) return;

    burger.addEventListener("click", () => {
        const open = burger.classList.toggle("is-open");
        nav.classList.toggle("is-open", open);
    });

    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            burger.classList.remove("is-open");
            nav.classList.remove("is-open");
        });
    });
}

function initInspector() {
    const dataMap = {
        gamedvr: {
            label: "HKCU\\System\\GameConfigStore",
            val: "GameDVR_Enabled = 0",
            desc: "Отключает фоновый захват видео и оверлей Game Bar, которые добавляют лишнюю буферизацию кадров.",
            code: 'reg add "HKCU\\System\\GameConfigStore" /v GameDVR_Enabled /t REG_DWORD /d 0 /f'
        },
        mmcss: {
            label: "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile",
            val: "SystemResponsiveness = 0 / GPU Priority = 8",
            desc: "Убирает резерв процессорного времени под фоновые системные задачи и задает играм повышенный приоритет GPU.",
            code: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v SystemResponsiveness /t REG_DWORD /d 0 /f'
        },
        nagle: {
            label: "HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces",
            val: "TcpAckFrequency = 1 / TCPNoDelay = 1",
            desc: "Отключает буферизацию мелких TCP-пакетов (алгоритм Нейгла), чтобы пакеты уходили в сеть без ожидания.",
            code: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v NetworkThrottlingIndex /t REG_DWORD /d 0xffffffff /f'
        },
        sysmain: {
            label: "Службы Windows (только на текущий сеанс)",
            val: "SysMain, WSearch, DiagTrack",
            desc: "Временная остановка фоновой индексации и телеметрии до перезагрузки. Тип запуска служб не изменяется.",
            code: "net stop SysMain /y && net stop WSearch /y && net stop DiagTrack /y"
        }
    };

    const items = document.querySelectorAll(".inspector-item");
    const labelEl = document.getElementById("inspector-label");
    const valEl = document.getElementById("inspector-val");
    const descEl = document.getElementById("inspector-desc");
    const codeEl = document.getElementById("inspector-code");
    const copyBtn = document.getElementById("inspector-copy");

    if (!items.length || !codeEl) return;

    function select(item) {
        items.forEach(i => i.classList.remove("is-selected"));
        item.classList.add("is-selected");
        const entry = dataMap[item.getAttribute("data-inspect")];
        if (!entry) return;
        if (labelEl) labelEl.textContent = entry.label;
        if (valEl) valEl.textContent = entry.val;
        if (descEl) descEl.textContent = entry.desc;
        codeEl.textContent = entry.code;
        if (copyBtn) copyBtn.setAttribute("data-copy", entry.code);
    }

    items.forEach(item => {
        item.addEventListener("click", () => select(item));
    });
}

function initGallery() {
    const tabs = document.querySelectorAll(".gallery-tab");
    const slides = document.querySelectorAll(".gallery-slide");
    if (!tabs.length || !slides.length) return;

    tabs.forEach((tab, idx) => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("is-active"));
            slides.forEach(s => s.classList.remove("is-active"));
            tab.classList.add("is-active");
            if (slides[idx]) slides[idx].classList.add("is-active");
        });
    });
}

function initFaqAccordion() {
    document.querySelectorAll(".faq-row").forEach(row => {
        const header = row.querySelector(".faq-header");
        const symbol = row.querySelector(".faq-symbol");
        if (!header) return;

        header.addEventListener("click", () => {
            const willOpen = !row.classList.contains("is-open");
            document.querySelectorAll(".faq-row").forEach(r => {
                r.classList.remove("is-open");
                const s = r.querySelector(".faq-symbol");
                if (s) s.textContent = "+";
            });
            if (willOpen) {
                row.classList.add("is-open");
                if (symbol) symbol.textContent = "-";
            }
        });
    });
}

function initCatalogFilters() {
    const buttons = document.querySelectorAll(".catalog-filter-btn");
    const cards = document.querySelectorAll("[data-category]");
    const searchInput = document.getElementById("catalog-search-input");
    if (!cards.length) return;

    function apply() {
        const activeBtn = document.querySelector(".catalog-filter-btn.is-active");
        const cat = activeBtn ? activeBtn.getAttribute("data-cat") : "all";
        const query = searchInput ? searchInput.value.toLowerCase().trim() : "";

        cards.forEach(card => {
            const matchCat = cat === "all" || card.getAttribute("data-category") === cat;
            const matchQuery = !query || card.textContent.toLowerCase().includes(query);
            card.style.display = matchCat && matchQuery ? "" : "none";
        });
    }

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            buttons.forEach(b => b.classList.remove("is-active"));
            btn.classList.add("is-active");
            apply();
        });
    });

    if (searchInput) {
        searchInput.addEventListener("input", apply);
    }
}

function initLightbox() {
    const triggers = document.querySelectorAll("[data-lightbox]");
    if (!triggers.length) return;

    const modal = document.createElement("div");
    modal.className = "lightbox-modal";
    modal.innerHTML = `
        <div class="lightbox-content">
            <div class="lightbox-top">
                <span id="lightbox-caption"></span>
                <button class="lightbox-close-btn" type="button">Закрыть</button>
            </div>
            <img id="lightbox-img" src="" alt="">
        </div>
    `;
    document.body.appendChild(modal);

    const imgEl = modal.querySelector("#lightbox-img");
    const captionEl = modal.querySelector("#lightbox-caption");
    const closeBtn = modal.querySelector(".lightbox-close-btn");

    function close() {
        modal.classList.remove("is-open");
        document.body.style.overflow = "";
    }

    triggers.forEach(el => {
        el.addEventListener("click", () => {
            const src = el.getAttribute("data-lightbox");
            const title = el.getAttribute("data-title") || "";
            if (!src) return;
            imgEl.src = src;
            imgEl.alt = title;
            captionEl.textContent = title;
            modal.classList.add("is-open");
            document.body.style.overflow = "hidden";
        });
    });

    closeBtn.addEventListener("click", close);
    modal.addEventListener("click", e => {
        if (e.target === modal) close();
    });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && modal.classList.contains("is-open")) close();
    });
}

function initCopyButtons() {
    document.querySelectorAll("[data-copy]").forEach(btn => {
        btn.addEventListener("click", e => {
            e.preventDefault();
            const text = btn.getAttribute("data-copy");
            if (!text) return;
            navigator.clipboard.writeText(text)
                .then(() => showToast("Скопировано"))
                .catch(() => showToast("Не удалось скопировать"));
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
    toast.textContent = message;
    toast.classList.add("is-active");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("is-active"), 2200);
}
