import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../../config/api';
import ProductCard from './ProductCard';
import LoadingSpinner from '../common/LoadingSpinner';

const ProductList = ({ products: propProducts }) => {
    const [products, setProducts] = useState(propProducts || []);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // If products are passed as props, use them
        if (propProducts && propProducts.length > 0) {
            setProducts(propProducts);
            setLoading(false);
            return;
        }

        // Otherwise fetch from API
        const fetchProducts = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/products`);
                setProducts(Array.isArray(response.data) ? response.data : []);
            } catch (err) {
                console.error('Failed to fetch products:', err);
                setError('Failed to fetch products');
                setProducts([]); // Set empty array on error
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [propProducts]);

    if (loading) {
        return <LoadingSpinner />;
    }

    if (error) {
        return (
            <div className="text-center py-8">
                <p className="text-red-500">{error}</p>
                <p className="text-gray-600 mt-2">No products available at the moment.</p>
            </div>
        );
    }

    if (!products || products.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-600">No products found.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-4">
            {products.map(product => (
                <ProductCard key={product._id || product.id} product={product} />
            ))}
        </div>
    );
};

export default ProductList;