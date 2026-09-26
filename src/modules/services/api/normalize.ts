export function normalizeArray<T = any>(response: any): T[] {
    if (Array.isArray(response)) return response;

    if (!response || typeof response !== "object") {
        if (response) {
        }
        return [];
    }

    const keys = ["data", "items", "results", "vendas", "produtos", "clients", "users", "dividas", "producoes", "materias", "faturas", "caixas"];

    for (const key of keys) {
        if (Array.isArray(response[key])) {
            return response[key];
        }
    }

    for (const key of Object.keys(response)) {
        if (Array.isArray(response[key])) {
            return response[key];
        }
    }
    return [];
}