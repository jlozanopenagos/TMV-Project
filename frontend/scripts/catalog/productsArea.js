// ==========================================================================
// TMV - Orquestador del Área de Productos (productsArea.js)
// ==========================================================================

import { fetchProducts } from "../services/product-service.js";
import { setProductsCache } from "./productsData.js";
import { createProductCard } from "./productCard.js";
import { paginateItems, renderPagination, DEFAULT_ITEMS_PER_PAGE } from "./pagination.js";

const state = {
    allProducts: [],
    selectedCategory: "all",
    searchTerm: "",
    sortOption: "default",
    currentPage: 1,
    itemsPerPage: DEFAULT_ITEMS_PER_PAGE
};

function getFilteredAndSortedProducts() {
    let list = [...state.allProducts];

    if (state.selectedCategory && state.selectedCategory !== "all") {
        list = list.filter((p) => p.category === state.selectedCategory);
    }

    if (state.searchTerm) {
        const term = state.searchTerm.toLowerCase();
        list = list.filter((p) =>
            (p.title || "").toLowerCase().includes(term) ||
            (p.description || "").toLowerCase().includes(term)
        );
    }

    switch (state.sortOption) {
        case "price-asc":
            list.sort((a, b) => a.price - b.price);
            break;
        case "price-desc":
            list.sort((a, b) => b.price - a.price);
            break;
        case "name-asc":
            list.sort((a, b) => (a.title || "").localeCompare(b.title || "", "es"));
            break;
    }

    return list;
}

function renderCatalog() {
    const gridContainer = document.getElementById("products-grid");
    const paginationContainer = document.getElementById("pagination");
    const countElement = document.getElementById("product-count");

    if (!gridContainer) return;

    const filtered = getFilteredAndSortedProducts();

    if (filtered.length === 0) {
        gridContainer.innerHTML = `
            <div class="products-empty text-center py-5">
                <p class="status-message">No hay productos disponibles con los filtros seleccionados.</p>
            </div>
        `;
        if (paginationContainer) paginationContainer.style.display = "none";
        if (countElement) countElement.textContent = "0 productos disponibles";
        return;
    }

    const { paginatedItems, totalItems, startIndex, endIndex } = paginateItems(
        filtered,
        state.currentPage,
        state.itemsPerPage
    );

    const fragment = document.createDocumentFragment();
    paginatedItems.forEach((product) => {
        fragment.appendChild(createProductCard(product));
    });

    gridContainer.replaceChildren(fragment);

    if (paginationContainer) {
        renderPagination(paginationContainer, {
            totalItems,
            currentPage: state.currentPage,
            itemsPerPage: state.itemsPerPage,
            onPageChange: (newPage) => {
                state.currentPage = newPage;
                renderCatalog();

                const scrollTarget = document.querySelector(".catalog-layout") || gridContainer;
                scrollTarget.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    if (countElement) {
        countElement.textContent = `Mostrando ${startIndex + 1}-${endIndex} de ${totalItems} productos`;
    }
}

async function loadCatalogFromApi() {
    const gridContainer = document.getElementById("products-grid");
    const paginationContainer = document.getElementById("pagination");
    const countElement = document.getElementById("product-count");

    if (!gridContainer) return;

    gridContainer.innerHTML = `
        <div class="products-loading text-center py-5">
            <p class="status-message" id="catalog-loading-status">Cargando catálogo...</p>
        </div>
    `;
    if (paginationContainer) paginationContainer.style.display = "none";
    if (countElement) countElement.textContent = "Cargando productos...";

    const onBackendWaking = () => {
        const loadingEl = document.getElementById("catalog-loading-status");
        if (loadingEl) {
            loadingEl.textContent = "Encendiendo el servidor (plan gratuito)... Esto puede tardar entre 60 y 90 segundos la primera vez.";
        }
        if (countElement) countElement.textContent = "Encendiendo servidor...";
    };
    window.addEventListener("tmv:backend-waking", onBackendWaking);

    try {
        const { products } = await fetchProducts({ size: 100 });
        state.allProducts = products;
        state.currentPage = 1;
        setProductsCache(products);

        document.dispatchEvent(new CustomEvent("catalog:products-loaded", {
            bubbles: true,
            detail: { products }
        }));

        renderCatalog();
    } catch (error) {
        console.error("[TMV Catalog] Error al cargar productos:", error);
        gridContainer.innerHTML = `
            <div class="products-empty text-center py-5">
                <p class="status-message">${error.message || "No se pudo cargar el catálogo."}</p>
                <button type="button" id="retry-catalog-btn" class="btn-tmv mt-3">Reintentar</button>
            </div>
        `;
        if (countElement) countElement.textContent = "Error al cargar productos";
        document.getElementById("retry-catalog-btn")?.addEventListener("click", loadCatalogFromApi);
    } finally {
        window.removeEventListener("tmv:backend-waking", onBackendWaking);
    }
}

export function initProductsArea() {
    const gridContainer = document.getElementById("products-grid");
    if (!gridContainer) return;

    document.addEventListener("catalog:filters-changed", (event) => {
        const detail = event.detail || {};
        if (detail.selectedCategory !== undefined) {
            state.selectedCategory = detail.selectedCategory;
        }
        if (detail.searchTerm !== undefined) {
            state.searchTerm = detail.searchTerm;
        }
        if (detail.sortOption !== undefined) {
            state.sortOption = detail.sortOption;
        }
        state.currentPage = 1;
        renderCatalog();
    });

    loadCatalogFromApi();
}
