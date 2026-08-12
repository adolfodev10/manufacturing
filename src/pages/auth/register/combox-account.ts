
export async function fetchAccountTypes() {
    return [
        { label: "ADMINISTRADOR", value: "ADMINISTRADOR" },
        { label: "OPERADOR", value: "OPERADOR" },
        { label: "GERENTE", value: "GERENTE" },
    ];
}