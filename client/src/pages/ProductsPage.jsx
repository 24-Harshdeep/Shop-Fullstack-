import React, { useState, useEffect } from 'react';
import ProductList from '../components/products/ProductList';
import SearchBar from '../components/common/SearchBar';
import FilterSidebar from '../components/common/FilterSidebar';
import axios from 'axios';
import API_BASE_URL from '../config/api';

const ProductsPage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilters, setSelectedFilters] = useState([]);
    const [priceRange, setPriceRange] = useState({ min: 0, max: 83000 });
    const [minRating, setMinRating] = useState(0);
    const [sortBy, setSortBy] = useState('featured');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${API_BASE_URL}/api/products`);
                
                const productsData = response.data.products || response.data || [];
                console.log('✅ Products loaded:', productsData.length, 'items');
                
                setProducts(productsData);
                setError(null);
            } catch (err) {
                console.error('❌ Error fetching products:', err);
                setError('Failed to load products. Please make sure the backend is running.');
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const handleSearch = (query) => {
        setSearchQuery(query);
    };

    const handleFilterChange = (filter, checked) => {
        if (checked) {
            setSelectedFilters([...selectedFilters, filter]);
        } else {
            setSelectedFilters(selectedFilters.filter(f => f !== filter));
        }
    };

    const handlePriceRangeChange = (min, max) => {
        setPriceRange({ min, max });
    };

    const handleRatingChange = (rating) => {
        setMinRating(rating);
    };

    const handleSortChange = (e) => {
        setSortBy(e.target.value);
    };

    let filteredProducts = products.filter(product => {
        const matchesSearch = !searchQuery || 
            product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.category.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesCategory = selectedFilters.length === 0 || 
            selectedFilters.includes(product.category);
        
        const matchesPrice = product.price >= priceRange.min && product.price <= priceRange.max;
        
        const matchesRating = (product.rating || 0) >= minRating;
        
        return matchesSearch && matchesCategory && matchesPrice && matchesRating;
    });

    filteredProducts = [...filteredProducts].sort((a, b) => {
        switch (sortBy) {
            case 'price-low':
                return a.price - b.price;
            case 'price-high':
                return b.price - a.price;
            case 'rating':
                return (b.rating || 0) - (a.rating || 0);
            case 'name':
                return a.name.localeCompare(b.name);
            default:
                return 0;
        }
    });

    const categories = [...new Set(products.map(p => p.category))].map((cat, index) => ({
        id: index + 1,
        name: cat
    }));

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <section className="bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-800 dark:to-blue-800 text-white py-16">
                <div className="container mx-auto px-4">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        All Products
                    </h1>
                    <p className="text-xl text-gray-100 dark:text-gray-200">
                        Browse our complete collection
                    </p>
                </div>
            </section>

            <section className="container mx-auto px-4 -mt-8">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
                    <SearchBar onSearch={handleSearch} />
                </div>
            </section>

            <section className="container mx-auto px-4 py-12">
                <div className="flex flex-col lg:flex-row gap-8">
                    <aside className="w-full lg:w-1/4">
                        <FilterSidebar 
                            categories={categories} 
                            onFilterChange={handleFilterChange}
                            onPriceRangeChange={handlePriceRangeChange}
                            onRatingChange={handleRatingChange}
                            selectedFilters={selectedFilters}
                            priceRange={priceRange}
                            minRating={minRating}
                        />
                    </aside>
                    
                    <main className="w-full lg:w-3/4">
                        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                                    {searchQuery ? `Search results for "${searchQuery}"` : 'All Products'}
                                </h2>
                                <p className="text-gray-600 dark:text-gray-400 mt-1">
                                    {loading ? 'Loading...' : `${filteredProducts.length} products found`}
                                </p>
                            </div>
                            
                            <select 
                                value={sortBy}
                                onChange={handleSortChange}
                                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 dark:text-white"
                            >
                                <option value="featured">Sort by: Featured</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="rating">Best Rating</option>
                                <option value="name">Name: A-Z</option>
                            </select>
                        </div>

                        {error && (
                            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded mb-6">
                                {error}
                            </div>
                        )}
                        
                        {loading ? (
                            <div className="flex justify-center items-center h-64">
                                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-600 dark:border-purple-400"></div>
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="text-6xl mb-4">🔍</div>
                                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">No products found</h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-4">Try adjusting your search or filters</p>
                                {(selectedFilters.length > 0 || searchQuery || minRating > 0) && (
                                    <button
                                        onClick={() => {
                                            setSelectedFilters([]);
                                            setSearchQuery('');
                                            setMinRating(0);
                                            setPriceRange({ min: 0, max: 83000 });
                                        }}
                                        className="bg-purple-600 dark:bg-purple-700 text-white px-6 py-2 rounded-lg hover:bg-purple-700 dark:hover:bg-purple-600 transition"
                                    >
                                        Clear All Filters
                                    </button>
                                )}
                            </div>
                        ) : (
                            <ProductList products={filteredProducts} />
                        )}
                    </main>
                </div>
            </section>
        </div>
    );
};

export default ProductsPage;
