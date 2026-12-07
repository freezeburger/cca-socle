import { useState } from "react";

const API_URL = "https://dummyjson.com/products";

interface Product {
    id: number;
    title: string;
    description: string;
    price: number;
    thumbnail: string;
}

interface ApiResponse {
    products: Product[];
}

/**
 * Load products from the REST API
 * @example
 * const { data, load } = useProductApi();
 * useEffect(() => {
 *     load();
 * }, []);
 */
export const useProductApi = () => {

    const [data, setData] = useState<Product[]>([]);

    const load = async () => {
        const response = await fetch(API_URL);
        const result: ApiResponse = await response.json();
        setData(result.products);
    }

    return { data, load };
};