import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../config/api';

const SellProduct = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: 'Jewelry',
        countInStock: '',
        image: ''
    });

    const categories = [
        'Jewelry',
        'Bags & Wallets',
        'Fashion & Clothing',
        'Watches',
        'Home Decor'
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validation
        if (!formData.name || !formData.description || !formData.price || !formData.countInStock) {
            setError('Please fill in all required fields');
            return;
        }

        if (parseFloat(formData.price) <= 0) {
            setError('Price must be greater than 0');
            return;
        }

        if (parseInt(formData.countInStock) < 0) {
            setError('Stock count cannot be negative');
            return;
        }

        try {
            setLoading(true);
            const token = localStorage.getItem('token');

            const productData = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                category: formData.category,
                countInStock: parseInt(formData.countInStock),
                image: formData.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop&auto=format',
                rating: 0,
                numReviews: 0
            };

            const response = await axios.post(
                `${API_BASE_URL}/api/products`,
                productData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            setSuccess('Product listed successfully! Redirecting to products page...');
            setFormData({
                name: '',
                description: '',
                price: '',
                category: 'Jewelry',
                countInStock: '',
                image: ''
            });

            setTimeout(() => {
                navigate('/products');
            }, 2000);

        } catch (err) {
            console.error('Error creating product:', err);
            setError(err.response?.data?.message || 'Failed to create product. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Please login to sell products</h2>
                    <Link to="/login" className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700">
                        Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-16">
                <div className="container mx-auto px-4">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">Sell Your Product</h1>
                    <p className="text-xl text-gray-100">List your items and start selling today!</p>
                </div>
            </section>

            {/* Form Section */}
            <section className="container mx-auto px-4 py-12">
                <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-8">
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Product Name */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Product Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g., Handmade Silver Bracelet"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                required
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe your product in detail..."
                                rows="4"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                required
                            />
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Category <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                required
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        {/* Price and Stock */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Price (USD) <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-3 text-gray-600">$</span>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleChange}
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0"
                                        className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Stock Count <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="countInStock"
                                    value={formData.countInStock}
                                    onChange={handleChange}
                                    placeholder="0"
                                    min="0"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    required
                                />
                            </div>
                        </div>

                        {/* Image URL */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Image URL (Optional)
                            </label>
                            <input
                                type="url"
                                name="image"
                                value={formData.image}
                                onChange={handleChange}
                                placeholder="https://example.com/image.jpg"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                            <p className="text-sm text-gray-500 mt-2">
                                💡 Tip: Use Unsplash or Imgur for free image hosting
                            </p>
                        </div>

                        {/* Preview */}
                        {formData.image && (
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Image Preview
                                </label>
                                <div className="w-32 h-32 rounded-lg overflow-hidden border border-gray-300">
                                    <img 
                                        src={formData.image} 
                                        alt="Preview" 
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop&auto=format';
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Submit Button */}
                        <div className="flex gap-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className={`flex-1 bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-700 transition ${
                                    loading ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                            >
                                {loading ? 'Listing Product...' : '🚀 List Product'}
                            </button>
                            <Link
                                to="/products"
                                className="bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition"
                            >
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>

                {/* Info Section */}
                <div className="max-w-3xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-lg shadow text-center">
                        <div className="text-4xl mb-2">📦</div>
                        <h3 className="font-semibold text-gray-800 mb-1">List for Free</h3>
                        <p className="text-sm text-gray-600">No listing fees, only pay when you sell</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow text-center">
                        <div className="text-4xl mb-2">🌍</div>
                        <h3 className="font-semibold text-gray-800 mb-1">Reach Millions</h3>
                        <p className="text-sm text-gray-600">Connect with buyers worldwide</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow text-center">
                        <div className="text-4xl mb-2">💰</div>
                        <h3 className="font-semibold text-gray-800 mb-1">Secure Payments</h3>
                        <p className="text-sm text-gray-600">Get paid safely and quickly</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default SellProduct;
