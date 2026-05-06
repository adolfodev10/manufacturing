interface Invoice {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    invoices?:any[];
    id_invoice:string;
    client_id: string;
    product_id?: string;
    product_name?:string;
    price: string;
    date: string;
    approval: "PAGAS" | "NAO_PAGAS";
}