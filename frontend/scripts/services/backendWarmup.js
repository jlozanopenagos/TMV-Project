// ==========================================================================
// TMV - Precalentamiento y Aviso de Arranque del Backend (backendWarmup.js)
// ==========================================================================

import { apiFetch, BACKEND_AWAKE_KEY } from "./api.js";

const AWAKE_TTL_MS = 3 * 60 * 1000;
const BANNER_ID = "tmv-wakeup-banner";

let initialized = false;
let warmupPromise = null;
let elapsedTimer = null;
let hideTimer = null;

function isRecentlyAwake() {
    try {
        const raw = sessionStorage.getItem(BACKEND_AWAKE_KEY);
        if (!raw) return false;
        return (Date.now() - Number(raw)) < AWAKE_TTL_MS;
    } catch {
        return false;
    }
}

function ensureBanner() {
    let banner = document.getElementById(BANNER_ID);
    if (banner) return banner;

    banner = document.createElement("div");
    banner.id = BANNER_ID;
    banner.className = "tmv-wakeup-banner";
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");
    banner.hidden = true;
    banner.innerHTML = `
        <span class="tmv-wakeup-spinner" aria-hidden="true"></span>
        <div class="tmv-wakeup-text">
            <strong class="tmv-wakeup-title">Encendiendo nuestro servidor...</strong>
            <span class="tmv-wakeup-detail">Puede tardar entre 60 y 90 s la primera vez.</span>
        </div>
        <span class="tmv-wakeup-timer" aria-hidden="true">0 s</span>
    `;
    document.body.appendChild(banner);
    return banner;
}

function showWakingBanner(initialElapsedMs = 0) {
    if (typeof document === "undefined" || !document.body) return;

    clearTimeout(hideTimer);
    const banner = ensureBanner();
    const titleEl = banner.querySelector(".tmv-wakeup-title");
    const detailEl = banner.querySelector(".tmv-wakeup-detail");
    const timerEl = banner.querySelector(".tmv-wakeup-timer");

    banner.classList.remove("is-ready");
    if (titleEl) titleEl.textContent = "Encendiendo nuestro servidor...";
    if (detailEl) detailEl.textContent = "El servicio gratuito estaba en reposo (60-90 s). Espera un momento.";

    const startedAt = Date.now() - Math.max(0, initialElapsedMs);
    const updateTimer = () => {
        if (!timerEl) return;
        const secs = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
        timerEl.textContent = `${secs} s`;
    };

    updateTimer();
    clearInterval(elapsedTimer);
    elapsedTimer = setInterval(updateTimer, 1000);
    banner.hidden = false;
}

function hideWakingBanner(succeeded) {
    clearInterval(elapsedTimer);
    elapsedTimer = null;

    const banner = document.getElementById(BANNER_ID);
    if (!banner || banner.hidden) return;

    if (succeeded) {
        const titleEl = banner.querySelector(".tmv-wakeup-title");
        const detailEl = banner.querySelector(".tmv-wakeup-detail");
        banner.classList.add("is-ready");
        if (titleEl) titleEl.textContent = "Servidor listo";
        if (detailEl) detailEl.textContent = "Conexión establecida correctamente.";
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            banner.hidden = true;
            banner.classList.remove("is-ready");
        }, 1600);
    } else {
        banner.hidden = true;
    }
}

/**
 * Despierta el contenedor de SnapDeploy y la base de datos en segundo plano
 * sin mostrar banner en páginas estáticas, mientras escucha eventos reales
 * de espera en peticiones de usuario.
 */
export function triggerSilentWarmup() {
    if (warmupPromise || isRecentlyAwake()) {
        return warmupPromise || Promise.resolve();
    }

    warmupPromise = apiFetch("/api/productos?page=0&size=1", {
        skipAuth: true,
        retryOnWakeup: true,
        silent: true
    }).catch(() => null).finally(() => {
        warmupPromise = null;
    });

    return warmupPromise;
}

export function initBackendWarmup() {
    if (initialized || typeof window === "undefined") return;
    initialized = true;

    window.addEventListener("tmv:backend-waking", (event) => {
        showWakingBanner(event.detail?.elapsedMs || 0);
    });

    window.addEventListener("tmv:backend-ready", (event) => {
        hideWakingBanner(Boolean(event.detail?.succeeded));
    });

    triggerSilentWarmup();
}
