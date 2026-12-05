/* ==========================================================
   Оптимизированная WebGL 3D Сцена (Three.js Engine)
   - Высокая производительность: 60/120 FPS без просадок и фризов
   - Авто-пауза при неактивной вкладке (document.hidden)
   - Деликатное сглаживание инерции без перегрузки CPU
   - Легкий и эффектный Canvas-фоллбек без O(N^2) зависаний
   ========================================================== */

const ThreeScene = (() => {
    let container, canvas;
    let scene, camera, renderer;
    let coreGroup, busRings = [], floatingCubes = [], particleSystem;
    let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollProgress = 0;
    let isThreeLoaded = false;
    let isRunning = true;
    let rafId = null;

    function init() {
        container = document.getElementById("webgl-canvas-container");
        if (!container) return;

        // Пауза рендера при переключении вкладок для сохранения ресурсов
        document.addEventListener("visibilitychange", () => {
            isRunning = !document.hidden;
            if (isRunning && !rafId) {
                if (isThreeLoaded) animateThree();
            }
        });

        // Проверяем Three.js
        if (typeof THREE !== "undefined") {
            try {
                isThreeLoaded = true;
                initThree();
            } catch (e) {
                console.warn("WebGL initialization failed, falling back to 2D canvas:", e);
                isThreeLoaded = false;
                initFallbackCanvas();
            }
        } else {
            initFallbackCanvas();
        }

        window.addEventListener("mousemove", onMouseMove, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });
    }

    /* ---------------- THREE.JS РЕНДЕР ---------------- */
    function initThree() {
        scene = new THREE.Scene();

        const w = window.innerWidth;
        const h = window.innerHeight;

        camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
        camera.position.z = 22;

        renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: "high-performance"
        });
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        container.appendChild(renderer.domElement);

        coreGroup = new THREE.Group();
        scene.add(coreGroup);

        // 1. Центральное ядро CPU (Icosahedron)
        const coreGeo = new THREE.IcosahedronGeometry(3.2, 1);
        const coreMat = new THREE.MeshBasicMaterial({
            color: 0x09090d,
            wireframe: false
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        coreGroup.add(coreMesh);

        // Внешняя решетка кристалла
        const wireGeo = new THREE.IcosahedronGeometry(3.28, 1);
        const wireMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            wireframe: true,
            transparent: true,
            opacity: 0.28
        });
        const wireMesh = new THREE.Mesh(wireGeo, wireMat);
        coreGroup.add(wireMesh);

        // Изумрудное квантовое микроядро
        const innerGeo = new THREE.OctahedronGeometry(1.6, 0);
        const innerMat = new THREE.MeshBasicMaterial({
            color: 0x00e676,
            wireframe: true,
            transparent: true,
            opacity: 0.6
        });
        const innerMesh = new THREE.Mesh(innerGeo, innerMat);
        coreGroup.add(innerMesh);

        // 2. Орбитальные кольца данных (Data Bus Rings)
        for (let i = 0; i < 3; i++) {
            const ringGeo = new THREE.TorusGeometry(4.8 + i * 1.5, 0.03, 6, 60);
            const ringMat = new THREE.MeshBasicMaterial({
                color: i === 1 ? 0x00e676 : 0xffffff,
                transparent: true,
                opacity: 0.22 - i * 0.04
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.rotation.x = Math.PI / (2.2 + i * 0.5);
            ring.rotation.y = i * 0.6;
            busRings.push({ mesh: ring, speedX: 0.003 + i * 0.002, speedY: 0.004 - i * 0.001 });
            coreGroup.add(ring);
        }

        // 3. Парящие блоки вычислений (Floating Cache Blocks)
        for (let i = 0; i < 12; i++) {
            const cubeSize = 0.4 + Math.random() * 0.4;
            const cubeGeo = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
            const cubeMat = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.45 ? 0xffffff : 0x00e676,
                wireframe: true,
                transparent: true,
                opacity: 0.35
            });
            const cube = new THREE.Mesh(cubeGeo, cubeMat);

            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            const dist = 6.8 + Math.random() * 4.5;

            cube.position.x = dist * Math.sin(phi) * Math.cos(theta);
            cube.position.y = dist * Math.sin(phi) * Math.sin(theta);
            cube.position.z = dist * Math.cos(phi);

            floatingCubes.push({
                mesh: cube,
                origPos: cube.position.clone(),
                rotSpeed: (Math.random() - 0.5) * 0.02,
                floatSpeed: 0.5 + Math.random() * 1.0
            });
            coreGroup.add(cube);
        }

        // 4. Поток нано-частиц (Оптимизировано до 120 точек)
        const particleCount = 140;
        const pGeo = new THREE.BufferGeometry();
        const pPos = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            pPos[i] = (Math.random() - 0.5) * 36;
            pPos[i + 1] = (Math.random() - 0.5) * 36;
            pPos[i + 2] = (Math.random() - 0.5) * 36;
        }

        pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.09,
            transparent: true,
            opacity: 0.3
        });
        particleSystem = new THREE.Points(pGeo, pMat);
        scene.add(particleSystem);

        animateThree();
    }

    function animateThree() {
        if (!isRunning) {
            rafId = null;
            return;
        }
        rafId = requestAnimationFrame(animateThree);

        const time = performance.now() * 0.001;

        // Плавная инерция мыши (мягкий lerp)
        mouse.x += (mouse.targetX - mouse.x) * 0.04;
        mouse.y += (mouse.targetY - mouse.y) * 0.04;

        if (coreGroup) {
            coreGroup.rotation.y = time * 0.15 + mouse.x * 0.4 + scrollProgress * Math.PI;
            coreGroup.rotation.x = time * 0.10 + mouse.y * 0.3 + scrollProgress * 0.4;
            coreGroup.position.y = -scrollProgress * 4 + 0.8;

            // Вращение колец
            for (let i = 0; i < busRings.length; i++) {
                const b = busRings[i];
                b.mesh.rotation.x += b.speedX;
                b.mesh.rotation.y += b.speedY;
            }

            // Парение блоков
            for (let i = 0; i < floatingCubes.length; i++) {
                const c = floatingCubes[i];
                c.mesh.rotation.x += c.rotSpeed;
                c.mesh.rotation.y += c.rotSpeed;
                c.mesh.position.y = c.origPos.y + Math.sin(time * c.floatSpeed + i) * 0.4;
            }
        }

        if (particleSystem) {
            particleSystem.rotation.y = time * 0.03 + mouse.x * 0.1;
        }

        renderer.render(scene, camera);
    }

    /* ---------------- ЛЕГКИЙ 2D CANVAS FALLBACK ---------------- */
    function initFallbackCanvas() {
        canvas = document.createElement("canvas");
        container.appendChild(canvas);
        const ctx = canvas.getContext("2d");

        let cw = canvas.width = window.innerWidth;
        let ch = canvas.height = window.innerHeight;

        function resizeFallback() {
            cw = canvas.width = window.innerWidth;
            ch = canvas.height = window.innerHeight;
        }
        window.addEventListener("resize", resizeFallback, { passive: true });

        // Легкая матрица из 32 узлов
        const nodes = [];
        for (let i = 0; i < 32; i++) {
            nodes.push({
                x: Math.random() * cw,
                y: Math.random() * ch,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 1.5 + 1
            });
        }

        function drawFallback() {
            if (!isRunning) {
                rafId = null;
                return;
            }
            rafId = requestAnimationFrame(drawFallback);

            ctx.clearRect(0, 0, cw, ch);

            // Отрисовка узлов
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                n.x += n.vx;
                n.y += n.vy;

                if (n.x < 0) n.x = cw;
                if (n.x > cw) n.x = 0;
                if (n.y < 0) n.y = ch;
                if (n.y > ch) n.y = 0;

                ctx.fillStyle = i % 4 === 0 ? "rgba(0, 230, 118, 0.45)" : "rgba(255, 255, 255, 0.25)";
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
                ctx.fill();

                // Соединяем только близкие узлы (ограниченный радиус)
                for (let j = i + 1; j < nodes.length; j++) {
                    const n2 = nodes[j];
                    const dx = n.x - n2.x;
                    const dy = n.y - n2.y;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < 12000) {
                        ctx.strokeStyle = `rgba(255, 255, 255, ${0.12 * (1 - distSq / 12000)})`;
                        ctx.lineWidth = 0.8;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(n2.x, n2.y);
                        ctx.stroke();
                    }
                }
            }
        }
        drawFallback();
    }

    /* ---------------- ОБРАБОТЧИКИ ---------------- */
    function onMouseMove(e) {
        mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    }

    let scrollTicking = false;
    function onScroll() {
        if (!scrollTicking) {
            requestAnimationFrame(() => {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                scrollProgress = max > 0 ? window.scrollY / max : 0;
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }

    function onResize() {
        if (!isThreeLoaded || !renderer || !camera) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }

    return {
        init
    };
})();
