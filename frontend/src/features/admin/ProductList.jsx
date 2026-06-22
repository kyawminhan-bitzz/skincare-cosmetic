import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../../app/slice/productSlice';

function ProductList() {
    const dispatch = useDispatch();
    const { items, loading } = useSelector(state => state.products);

    useEffect(() => {
        dispatch(fetchProducts());
        
    }, [dispatch]);

    if (loading) return <div>Loading...</div>;

    return (
        <div className="product-list">
            <div className="d-flex justify-content-between mb-3">
                <h2>Products</h2>
                <button className="btn btn-primary">Add Product</button>
            </div>
            <table className="table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Image</th>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map(product => (
                        <tr key={product.id}>
                            <td>{product.id}</td>
                            <td><img src={product.imageUrl} width="40" alt="" /></td>
                            <td>{product.name}</td>
                            <td>{product.price} Ks</td>
                            <td>{product.stock}</td>
                            <td>
                                <button className="btn btn-sm btn-warning">Edit</button>
                                <button className="btn btn-sm btn-danger">Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default ProductList;