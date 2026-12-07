
import { useProductApi } from "./hooks/useProductApi";
import Button from "../components/Button";

const ProductList = () => {

   
    const { data, load } = useProductApi();

    return (
        <div>
            <h1>Product List</h1>
            <hr />
            <Button variant="primary" onClick={load}>Load Products Data</Button>
            <hr />

            <ul>
                {data.map(product => (
                    <li key={product.id}>
                        <h2>{product.title}</h2>
                        <p>{product.description}</p>
                        <p>Price: ${product.price}</p>
                        <img src={product.thumbnail} alt={product.title} />
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default ProductList;