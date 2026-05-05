import type { IProduct } from "@/interfaces/routes/product";
import { api } from "../axios";

class AddProductRoutes {
    async getAll() {
        const { data } = await api.get("/product/getAll");
        return data;
    }

    async AddProduct(add: IProduct) {
        const { data } = await api.post<IProduct>("/product/add", add);
        return data;
    }
}
export const addProductRoutes = new AddProductRoutes();