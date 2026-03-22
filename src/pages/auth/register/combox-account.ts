// import { userRoutes } from "@/modules/services/api/user";

export async function fetchAccountTypes() {

    // const data = await userRoutes.getAllUser();
    // const filteredRoles = data
    // const ACCOUNT_TYPES = Array.isArray(filteredRoles) && filteredRoles.map((role) => ({
    //     label: role.role,
    //     value: role.id_user
    // }));

    return [
        { label: "ADMINISTRADOR", value: "ADMINISTRADOR" },
        { label: "OPERADOR", value: "OPERADOR" },
        { label: "GERENTE", value: "GERENTE" },
    ];
}