import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const SellerDashboard = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await axios.get('/api/products/seller'); // Adjust the endpoint as necessary
                setProducts(response.data);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const handleDelete = async (productId) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await axios.delete(`/api/products/${productId}`);
                setProducts(products.filter(product => product._id !== productId));
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div className="seller-dashboard">
            <h1>Your Products</h1>
            <Link to="/seller/upload" className="btn btn-primary">Upload New Product</Link>
            <table className="table">
                <thead>
                    <tr>
                        <th>Product Name</th>
                        <th>Price</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {products.length === 0 ? (
                        <tr>
                            <td colSpan="3">No products found.</td>
                        </tr>
                    ) : (
                        products.map(product => (
                            <tr key={product._id}>
                                <td>{product.name}</td>
                                <td>₹{product.price.toFixed(0)}</td>
                                <td>
                                    <Link to={`/seller/edit/${product._id}`} className="btn btn-secondary">Edit</Link>
                                    <button onClick={() => handleDelete(product._id)} className="btn btn-danger">Delete</button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default SellerDashboard;