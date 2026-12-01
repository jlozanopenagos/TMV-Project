// =============================================================================
// TMV - Página de Acceso y Registro (login.js - Orquestador)
// =============================================================================

import { initNotebookToggle } from "../auth/authToggle.js";
import { initRegistroUsuario } from "../auth/registroUsuario.js";
import { initLoginUsuario } from "../auth/loginUsuario.js";
import { initBackendWarmup } from "../services/backendWarmup.js";

document.addEventListener("DOMContentLoaded", () => {
    initBackendWarmup();
    initNotebookToggle();
    initRegistroUsuario();
    initLoginUsuario();

    document.querySelectorAll(".auth-password-toggle").forEach((button) => {
        const input = document.getElementById(button.getAttribute("aria-controls"));
        const setVisible = (visible) => {
            input.type = visible ? "text" : "password";
            button.setAttribute("aria-pressed", String(visible));
        };

        button.addEventListener("click", () => setVisible(input.type === "password"));
        input.form.addEventListener("reset", () => setVisible(false));
        button.hidden = false;
    });
});
