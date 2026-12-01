// ==========================================================================
// TMV - Cliente HTTP Base (api.js)
// ==========================================================================

import { obtenerToken, limpiarSesionJWT } from "../auth/sessionStorage.js";

export const API_BASE_URL = "https://tmv-project-6fb99.containers.snapdeploy.app";
export const BACKEND_AWAKE_KEY = "tmvBackendAwakeAt";

const WAKEUP_SLOW_MS = 2500;
const WAKEUP_RETRY_DELAY_MS = 4000;
const WAKEUP_MAX_WAIT_MS = 105000;
const RETRYABLE_HTTP_STATUS = new Set([502, 503, 504]);

let activeWakingRequests = 0;
let wakingSince = 0;

function emitBackendEvent(name, detail = {}) {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(name, { detail }));
    }
}

function markBackendAwake() {
    try {
        sessionStorage.setItem(BACKEND_AWAKE_KEY, String(Date.now()));
    } catch { /* storage no disponible */ }
}

function sleep(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(errorDeComunicacion(signal.reason, signal));
            return;
        }
        const timer = setTimeout(() => {
            signal?.removeEventListener("abort", onAbort);
            resolve();
        }, ms);
        function onAbort() {
            clearTimeout(timer);
            reject(errorDeComunicacion(signal.reason, signal));
        }
        signal?.addEventListener("abort", onAbort, { once: true });
    });
}

function errorDeComunicacion(cause, signal) {
    const cancelada = cause?.name === "AbortError" || signal?.aborted;
    const error = new Error(cancelada
        ? "La petición fue cancelada."
        : "No se pudo conectar con el servidor. Verifica que el backend esté encendido.",
    { cause });
    error.kind = cancelada ? "aborted" : "network";
    if (cancelada) error.name = "AbortError";
    return error;
}

/**
 * Realiza peticiones HTTP contra el backend de TMV con manejo uniforme de JSON, errores
 * y reintentos automáticos cuando el servidor está despertando (cold start).
 * Errores: kind = http | network | aborted | invalid-response.
 * @param {string} endpoint - Ruta relativa, por ejemplo "/api/productos"
 * @param {RequestInit & { skipAuth?: boolean, retryOnWakeup?: boolean, silent?: boolean }} [options]
 * @returns {Promise<any>}
 */
export async function apiFetch(endpoint, options = {}) {
    const {
        skipAuth = false,
        retryOnWakeup,
        silent = false,
        headers: customHeaders = {},
        body,
        ...restOptions
    } = options;

    const method = (restOptions.method || "GET").toUpperCase();
    const shouldRetry = retryOnWakeup ?? (method === "GET" || method === "HEAD");

    const headers = new Headers(customHeaders);
    if (body !== undefined && body !== null
        && !(typeof FormData !== "undefined" && body instanceof FormData)
        && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const token = skipAuth ? null : obtenerToken();
    if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
    }
    // Una cabecera personalizada de otro usuario no invalida la sesión local.
    const tokenEnviado = headers.get("Authorization")?.match(/^Bearer (.+)$/i)?.[1];

    const startedAt = Date.now();
    let attempt = 0;
    let notifiedWaking = false;
    let slowTimer = null;

    const notifyWaking = () => {
        if (silent || notifiedWaking) return;
        notifiedWaking = true;
        if (activeWakingRequests === 0) {
            wakingSince = startedAt;
        }
        activeWakingRequests += 1;
        emitBackendEvent("tmv:backend-waking", {
            elapsedMs: Date.now() - wakingSince,
            attempt
        });
    };

    const finishWaking = (succeeded) => {
        clearTimeout(slowTimer);
        if (succeeded) {
            markBackendAwake();
        }
        if (!notifiedWaking) return;
        activeWakingRequests = Math.max(0, activeWakingRequests - 1);
        if (activeWakingRequests === 0) {
            emitBackendEvent("tmv:backend-ready", {
                succeeded,
                elapsedMs: Date.now() - wakingSince
            });
            wakingSince = 0;
        }
    };

    if (!silent) {
        slowTimer = setTimeout(notifyWaking, WAKEUP_SLOW_MS);
    }

    try {
        while (true) {
            attempt += 1;
            let response;
            try {
                response = await fetch(`${API_BASE_URL}${endpoint}`, {
                    ...restOptions,
                    headers,
                    body
                });
            } catch (cause) {
                const netError = errorDeComunicacion(cause, restOptions.signal);
                const elapsed = Date.now() - startedAt;
                if (shouldRetry && netError.kind === "network" && elapsed < WAKEUP_MAX_WAIT_MS) {
                    notifyWaking();
                    await sleep(WAKEUP_RETRY_DELAY_MS, restOptions.signal);
                    continue;
                }
                throw netError;
            }

            if (shouldRetry && RETRYABLE_HTTP_STATUS.has(response.status) && (Date.now() - startedAt) < WAKEUP_MAX_WAIT_MS) {
                notifyWaking();
                await sleep(WAKEUP_RETRY_DELAY_MS, restOptions.signal);
                continue;
            }

            let sessionCleanupError;
            if (response.status === 401 && token && tokenEnviado === token) {
                try {
                    limpiarSesionJWT(token);
                } catch (error) {
                    sessionCleanupError = error;
                }
            }

            if (response.status === 204) {
                finishWaking(true);
                return null;
            }

            const contentType = (response.headers.get("content-type") || "")
                .split(";")[0].trim().toLowerCase();
            const isJson = contentType === "application/json" || contentType.endsWith("+json");
            let data = null;
            let responseError;
            let texto;
            try {
                texto = await response.text();
            } catch (cause) {
                if (response.ok) throw errorDeComunicacion(cause, restOptions.signal);
                responseError = cause;
            }
            if (texto !== undefined) {
                data = texto;
                if (isJson) {
                    try {
                        data = JSON.parse(texto);
                    } catch (cause) {
                        if (response.ok) {
                            const error = new Error("El servidor devolvió una respuesta JSON inválida.", { cause });
                            error.kind = "invalid-response";
                            error.status = response.status;
                            error.data = texto;
                            throw error;
                        }
                        responseError = cause;
                    }
                }
            }

            if (!response.ok) {
                const message = (data && typeof data === "object" && (data.error || data.message))
                    || (!responseError && typeof data === "string" && data)
                    || `Error HTTP ${response.status}`;
                const error = new Error(message);
                error.status = response.status;
                error.data = data;
                error.kind = "http";
                if (responseError) error.responseError = responseError;
                if (sessionCleanupError) error.sessionCleanupError = sessionCleanupError;
                throw error;
            }

            finishWaking(true);
            return data;
        }
    } catch (error) {
        finishWaking(false);
        throw error;
    }
}
