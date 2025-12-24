// js/router.js

const mainContainer = document.getElementById("main-container");

/**
 * Load an HTML partial into #main-container
 * @param {string} page - page name (dashboard, knowledge, intents, admins)
 */
export async function loadPage(page) {
  try {
    if (!mainContainer) {
      console.error("[ROUTER] main-container not found");
      return;
    }

    // Loading state
    mainContainer.innerHTML =
      `<div class="text-center p-5">Loading…</div>`;

    // Fetch partial
    const res = await fetch(`partials/${page}.html`);
    if (!res.ok) throw new Error("Partial not found");

    const html = await res.text();
    mainContainer.innerHTML = html;

    // Call page hook AFTER DOM is injected
    callPageHook(page);

  } catch (err) {
    console.error("[ROUTER] Failed to load page:", err);
    mainContainer.innerHTML = `
      <div class="alert alert-danger">
        Failed to load page.
      </div>`;
  }
}

/**
 * Call page-specific hook if defined
 */
function callPageHook(page) {
  const hookMap = {
    dashboard: "onDashboardLoaded",
    knowledge: "onKnowledgeLoaded",
    intents: "onIntentsLoaded",
    admins: "onAdminsLoaded"
  };

  const hookName = hookMap[page];
  const hookFn = window[hookName];

  if (typeof hookFn === "function") {
    console.log(`[ROUTER] Calling ${hookName}`);
    hookFn();
  } else {
    console.log(`[ROUTER] No hook for ${page}`);
  }
}

/**
 * Init sidebar navigation
 */
export function initRouter() {
  document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();

      // Active state
      document.querySelectorAll(".nav-item")
        .forEach(li => li.classList.remove("active"));
      link.closest(".nav-item")?.classList.add("active");

      loadPage(link.dataset.page);
    });
  });
}
