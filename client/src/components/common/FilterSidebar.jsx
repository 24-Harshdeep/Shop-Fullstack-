import React, { useState } from 'react';

const FilterSidebar = ({ 
    categories = [], 
    onFilterChange,
    onPriceRangeChange,
    onRatingChange,
    selectedFilters = [],
    priceRange = { min: 0, max: 83000 },
    minRating = 0
}) => {
    const [selectedPriceRange, setSelectedPriceRange] = useState('all');

    const priceRanges = [
        { id: 'all', label: 'All Prices', min: 0, max: 83000 },
        { id: 'under-2000', label: 'Under ₹2,000', min: 0, max: 2000 },
        { id: '2000-4000', label: '₹2,000 - ₹4,000', min: 2000, max: 4000 },
        { id: '4000-7000', label: '₹4,000 - ₹7,000', min: 4000, max: 7000 },
        { id: '7000-10000', label: '₹7,000 - ₹10,000', min: 7000, max: 10000 },
        { id: 'over-10000', label: 'Over ₹10,000', min: 10000, max: 83000 }
    ];

    const handlePriceChange = (range) => {
        setSelectedPriceRange(range.id);
        if (onPriceRangeChange) {
            onPriceRangeChange(range.min, range.max);
        }
    };

    return (
        <div className="filter-sidebar bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sticky top-4">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">Filters</h2>
                {(selectedFilters.length > 0 || selectedPriceRange !== 'all' || minRating > 0) && (
                    <button
                        onClick={() => {
                            selectedFilters.forEach(filter => onFilterChange(filter, false));
                            setSelectedPriceRange('all');
                            if (onPriceRangeChange) onPriceRangeChange(0, 83000);
                            if (onRatingChange) onRatingChange(0);
                        }}
                        className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 font-medium"
                    >
                        Clear All
                    </button>
                )}
            </div>

            <div className="filter-category mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-md font-semibold mb-4 text-gray-800 dark:text-white">Categories</h3>
                <ul className="space-y-3">
                    {categories && categories.length > 0 ? (
                        categories.map((category) => (
                            <li key={category.id}>
                                <label className="flex items-center space-x-3 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        value={category.name}
                                        checked={selectedFilters.includes(category.name)}
                                        onChange={(e) => onFilterChange && onFilterChange(e.target.value, e.target.checked)}
                                        className="w-4 h-4 text-purple-600 dark:text-purple-400 border-gray-300 dark:border-gray-600 rounded focus:ring-purple-500 dark:focus:ring-purple-400 cursor-pointer"
                                    />
                                    <span className="text-gray-700 dark:text-gray-300 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                                        {category.name}
                                    </span>
                                </label>
                            </li>
                        ))
                    ) : (
                        <li className="text-gray-500 dark:text-gray-400 text-sm">No categories available</li>
                    )}
                </ul>
            </div>

            <div className="filter-price mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-md font-semibold mb-4 text-gray-800 dark:text-white">Price Range</h3>
                <ul className="space-y-3">
                    {priceRanges.map((range) => (
                        <li key={range.id}>
                            <label className="flex items-center space-x-3 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="priceRange"
                                    value={range.id}
                                    checked={selectedPriceRange === range.id}
                                    onChange={() => handlePriceChange(range)}
                                    className="w-4 h-4 text-purple-600 dark:text-purple-400 border-gray-300 dark:border-gray-600 focus:ring-purple-500 dark:focus:ring-purple-400 cursor-pointer"
                                />
                                <span className="text-gray-700 dark:text-gray-300 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                                    {range.label}
                                </span>
                            </label>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="filter-rating">
                <h3 className="text-md font-semibold mb-4 text-gray-800 dark:text-white">Rating</h3>
                <ul className="space-y-3">
                    {[4, 3, 2, 1].map((rating) => (
                        <li key={rating}>
                            <label className="flex items-center space-x-3 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="rating"
                                    value={rating}
                                    checked={minRating === rating}
                                    onChange={() => onRatingChange && onRatingChange(rating)}
                                    className="w-4 h-4 text-purple-600 dark:text-purple-400 border-gray-300 dark:border-gray-600 focus:ring-purple-500 dark:focus:ring-purple-400 cursor-pointer"
                                />
                                <div className="flex items-center">
                                    <span className="text-gray-700 dark:text-gray-300 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors mr-1">
                                        {rating}★ & above
                                    </span>
                                </div>
                            </label>
                        </li>
                    ))}
                    <li>
                        <label className="flex items-center space-x-3 cursor-pointer group">
                            <input
                                type="radio"
                                name="rating"
                                value="0"
                                checked={minRating === 0}
                                onChange={() => onRatingChange && onRatingChange(0)}
                                className="w-4 h-4 text-purple-600 dark:text-purple-400 border-gray-300 dark:border-gray-600 focus:ring-purple-500 dark:focus:ring-purple-400 cursor-pointer"
                            />
                            <span className="text-gray-700 dark:text-gray-300 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">All Ratings</span>
                        </label>
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default FilterSidebar;
