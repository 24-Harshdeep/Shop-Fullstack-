import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const ProductCard = ({ product, onAddToCart }) => {
    const { addItemToCart } = useCart();
    const [isAdded, setIsAdded] = useState(false);

    const handleAddToCart = () => {
        if (onAddToCart) {
            onAddToCart(product);
        } else {
            addItemToCart(product);
            setIsAdded(true);
            setTimeout(() => setIsAdded(false), 2000);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            {/* Product Image */}
            <Link to={`/product/${product._id}`}>
                <div className="relative overflow-hidden h-64 bg-gray-100 dark:bg-gray-700">
                    <img 
                        src={product.image || 'https://via.placeholder.com/400'} 
                        alt={product.name} 
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                    />
                    {product.category && (
                        <span className="absolute top-3 left-3 bg-purple-600 dark:bg-purple-700 text-white px-3 py-1 rounded-full text-sm font-semibold">
                            {product.category}
                        </span>
                    )}
                </div>
            </Link>
            
            {/* Product Info */}
            <div className="p-4">
                <Link to={`/product/${product._id}`}>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white hover:text-purple-600 dark:hover:text-purple-400 transition-colors mb-2 line-clamp-2">
                        {product.name}
                    </h3>
                </Link>
                
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                    {product.description}
                </p>
                
                {/* Price and Button */}
                <div className="flex items-center justify-between mt-4">
                    <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                        ₹{product.price?.toFixed(0)}
                    </span>
                    <button 
                        onClick={handleAddToCart}
                        className={`${
                            isAdded 
                                ? 'bg-green-500 hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-700' 
                                : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 dark:from-purple-700 dark:to-blue-700 dark:hover:from-purple-600 dark:hover:to-blue-600'
                        } text-white py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 font-semibold`}
                    >
                        {isAdded ? '✓ Added!' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;