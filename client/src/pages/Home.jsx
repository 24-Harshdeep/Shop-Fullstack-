import React, { useState, useEffect } from 'react';
import ProductList from '../components/products/ProductList';
import SearchBar from '../components/common/SearchBar';
import axios from 'axios';
import API_BASE_URL from '../config/api';

const Home = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch products from backend
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${API_BASE_URL}/api/products`);
                setProducts(response.data.products || response.data || []);
                setError(null);
            } catch (err) {
                console.error('Error fetching products:', err);
                setError('Failed to load products. Using sample data.');
                // Fallback to sample products if backend fails
                setProducts(sampleProducts);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // Sample products as fallback
    const sampleProducts = [
        {
            _id: '1',
            name: 'Handmade Leather Bag',
            description: 'Beautiful handcrafted leather bag',
            price: 89.99,
            image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400',
            category: 'Fashion'
        },
        {
            _id: '2',
            name: 'Artisan Coffee Mug',
            description: 'Handmade ceramic coffee mug',
            price: 24.99,
            image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
            category: 'Home Decor'
        },
        {
            _id: '3',
            name: 'Boho Style Necklace',
            description: 'Unique handmade jewelry',
            price: 34.99,
            image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400',
            category: 'Accessories'
        },
        {
            _id: '4',
            name: 'Vintage Scarf',
            description: 'Elegant silk scarf',
            price: 45.99,
            image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=400',
            category: 'Fashion'
        },
        {
            _id: '5',
            name: 'Woven Basket',
            description: 'Handwoven storage basket',
            price: 39.99,
            image: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=400',
            category: 'Home Decor'
        },
        {
            _id: '6',
            name: 'Silver Bracelet',
            description: 'Handcrafted silver bracelet',
            price: 59.99,
            image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400',
            category: 'Accessories'
        }
    ];

    const handleSearch = (query) => {
        setSearchQuery(query);
    };

    // Filter products based on search query
    const filteredProducts = products.filter(product => {
        const matchesSearch = !searchQuery || 
            product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.category.toLowerCase().includes(searchQuery.toLowerCase());
        
        return matchesSearch;
    });

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-800 dark:to-blue-800 text-white py-20">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-5xl md:text-6xl font-bold mb-6">
                        Discover Unique Treasures
                    </h1>
                    <p className="text-xl md:text-2xl mb-8 text-gray-100 dark:text-gray-200">
                        Fashion, Handmade Goods & Artisan Creations
                    </p>
                    <button className="bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-400 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition-all transform hover:scale-105">
                        Shop Now
                    </button>
                </div>
            </section>

            {/* Search Bar Section */}
            <section className="container mx-auto px-4 -mt-8">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
                    <SearchBar onSearch={handleSearch} />
                </div>
            </section>

            {/* Main Content */}
            <section className="container mx-auto px-4 py-12">
                <div className="mb-6">
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Featured Products</h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                        {loading ? 'Loading products...' : error ? error : `${filteredProducts.length} handpicked items just for you`}
                    </p>
                </div>
                
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-600 dark:border-purple-400"></div>
                    </div>
                ) : (
                    <ProductList products={filteredProducts} />
                )}
            </section>

            {/* Features Section */}
            <section className="bg-white dark:bg-gray-800 py-16">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                        <div className="p-6">
                            <div className="text-5xl mb-4">🚚</div>
                            <h3 className="text-xl font-bold mb-2 dark:text-white">Free Shipping</h3>
                            <p className="text-gray-600 dark:text-gray-400">On orders over $50</p>
                        </div>
                        <div className="p-6">
                            <div className="text-5xl mb-4">✨</div>
                            <h3 className="text-xl font-bold mb-2 dark:text-white">Handmade Quality</h3>
                            <p className="text-gray-600 dark:text-gray-400">Artisan crafted products</p>
                        </div>
                        <div className="p-6">
                            <div className="text-5xl mb-4">🔒</div>
                            <h3 className="text-xl font-bold mb-2 dark:text-white">Secure Payment</h3>
                            <p className="text-gray-600 dark:text-gray-400">100% secure transactions</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;