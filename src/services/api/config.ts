/** Caminho base público da API (nunca coloque segredos aqui). Vazio = modo demonstrativo. */
export const API_BASE_URL = (import.meta.env["VITE_API_BASE_URL"] ?? "").replace(/\/+$/, "");
export const IS_DEMO = API_BASE_URL === "";
