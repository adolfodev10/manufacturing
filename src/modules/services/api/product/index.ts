import type { IProduct, IProducts } from "@/interfaces/routes/product";
import { api } from "../axios";

class ProductRoutes {
    async createProduct(p: IProduct) {
        const response = await api.post<IProduct>("/product/create", p);
        return response.data;
    }

    async getAll() {
        const { data } = await api.get("/product/getAll");
        return data;
    }

    async getAllProductTheVenda() {
        const { data } = await api.get<IProduct[]>("/product/getAllProductTheVenda");
        return data;
    }

    async updateProduct(productId: string, product: IProducts) {
        const { data } = await api.put<IProduct>(`/product/edit/${productId}`, product);
        return data;
    }

    async deleteProduct(productId: string) {
        const { data } = await api.delete<IProduct>(`/product/delete/${productId}`);
        return data;
    }

    async getProductById(productId: string) {
        const response = await api.get(`/product/${productId}`);
        return response.data;
    }

    async getProfitByMonth() {
        const { data } = await api.get(`/product/getProfitByMonth`);
        return data;
    }
}
export const productRoutes = new ProductRoutes();