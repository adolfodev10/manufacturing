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

    async updateProduct(id: string, updateData: Partial<IProduct>) {
        const { data } = await api.put(`/product/edit/${id}`, updateData);
        return data;
    }

    async findByName(name: string) {
        try {

            const products = await this.getAll();
            const productList = Array.isArray(products) ? products : products?.data ? products.data : products?.products || [];

            return productList.find(
                (p: IProduct) => p.name_product?.toLowerCase() === name.toLowerCase()
            );
        }
        catch (error) {
            console.error("Erro ao buscar produtos:", error);
            return null;
        }
    }

}
export const addProductRoutes = new AddProductRoutes();