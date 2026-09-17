interface Divida {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    dividas?: any[];
    id_divida: string;
    client_id: string;
    product_id?: string;
    product_name?: string;
    price: string;
    date: string;
    approval: "PAGAS" | "NAO_PAGAS";
}