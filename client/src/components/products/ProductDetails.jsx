import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../../config/api';

const ProductDetails = ({ product }) => {
    const { addItemToCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const [activeTab, setActiveTab] = useState('description');
    const [reviews, setReviews] = useState([]);
    const [loadingReviews, setLoadingReviews] = useState(false);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);

    if (!product) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <p className="text-xl text-gray-600 dark:text-gray-400">Product not found</p>
            </div>
        );
    }

    // Fetch reviews when component mounts or product changes
    useEffect(() => {
        fetchReviews();
    }, [product._id]);

    const fetchReviews = async () => {
        try {
            setLoadingReviews(true);
            const response = await axios.get(`${API_BASE_URL}/api/reviews/products/${product._id}/reviews`);
            if (response.data.success) {
                setReviews(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setLoadingReviews(false);
        }
    };

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addItemToCart(product);
        }
        alert(`Added ${quantity} item(s) to cart!`);
    };

    const handleBuyNow = () => {
        // Add items to cart
        for (let i = 0; i < quantity; i++) {
            addItemToCart(product);
        }
        // Navigate to checkout page
        navigate('/checkout');
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        
        if (!user) {
            alert('Please login to submit a review');
            navigate('/login');
            return;
        }

        if (!reviewForm.comment.trim()) {
            alert('Please write a comment');
            return;
        }

        try {
            setSubmittingReview(true);
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_BASE_URL}/api/reviews/products/${product._id}/reviews`,
                reviewForm,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                alert('Review submitted successfully!');
                setShowReviewForm(false);
                setReviewForm({ rating: 5, comment: '' });
                fetchReviews(); // Refresh reviews
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            alert(error.response?.data?.message || 'Failed to submit review');
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        if (!window.confirm('Are you sure you want to delete this review?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(
                `${API_BASE_URL}/api/reviews/${reviewId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                alert('Review deleted successfully!');
                fetchReviews(); // Refresh reviews
            }
        } catch (error) {
            console.error('Error deleting review:', error);
            alert(error.response?.data?.message || 'Failed to delete review');
        }
    };

    // Mock specifications
    const specifications = {
        material: product.category === 'Electronics' ? 'Premium Plastic & Metal' : 
                  product.category === 'Fashion' ? 'Cotton/Polyester Blend' : 
                  product.category === 'Home Decor' ? 'Ceramic/Wood' : 'High Quality Materials',
        brand: 'Premium Brand',
        warranty: product.category === 'Electronics' ? '1 Year Manufacturer Warranty' : 'Quality Guaranteed',
        origin: 'Made in India',
        weight: '500g',
        dimensions: '25cm x 15cm x 10cm',
    };

    const renderStars = (rating) => {
        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className={`text-xl ${star <= rating ? 'text-yellow-500' : 'text-gray-300 dark:text-gray-600'}`}>
                        ★
                    </span>
                ))}
            </div>
        );
    };

    const calculateRatingDistribution = () => {
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        reviews.forEach(review => {
            distribution[review.rating]++;
        });
        const total = reviews.length || 1;
        return Object.entries(distribution).map(([rating, count]) => ({
            rating: Number(rating),
            percentage: Math.round((count / total) * 100)
        })).reverse();
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
            <div className="container mx-auto px-4">
                {/* Breadcrumb */}
                <div className="mb-6">
                    <nav className="text-sm text-gray-600 dark:text-gray-400">
                        <Link to="/" className="hover:text-purple-600 dark:hover:text-purple-400">Home</Link>
                        <span className="mx-2">/</span>
                        <Link to="/products" className="hover:text-purple-600 dark:hover:text-purple-400">Products</Link>
                        <span className="mx-2">/</span>
                        <span className="text-gray-800 dark:text-white">{product.name}</span>
                    </nav>
                </div>

                {/* Main Product Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    {/* Product Images */}
                    <div>
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden mb-4">
                            <img 
                                src={product.image || 'https://via.placeholder.com/600'} 
                                alt={product.name}
                                className="w-full h-[500px] object-cover"
                            />
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                        {/* Category Badge */}
                        <span className="inline-block bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                            {product.category}
                        </span>

                        {/* Product Name */}
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
                            {product.name}
                        </h1>

                        {/* Rating & Reviews */}
                        <div className="flex items-center gap-4 mb-6">
                            {renderStars(product.rating || 0)}
                            <span className="text-lg text-gray-600 dark:text-gray-400">
                                {product.rating || 0} ({reviews.length} reviews)
                            </span>
                        </div>

                        {/* Price */}
                        <div className="mb-6">
                            <div className="flex items-baseline gap-3">
                                <span className="text-4xl font-bold text-purple-600 dark:text-purple-400">
                                    ₹{product.price?.toFixed(0)}
                                </span>
                                <span className="text-xl text-gray-500 dark:text-gray-500 line-through">
                                    ₹{(product.price * 1.3)?.toFixed(0)}
                                </span>
                                <span className="text-green-600 dark:text-green-400 font-semibold">
                                    23% OFF
                                </span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Inclusive of all taxes</p>
                        </div>

                        {/* Stock Status */}
                        <div className="mb-6">
                            <span className="inline-flex items-center gap-2 text-green-600 dark:text-green-400 font-semibold">
                                <span className="w-3 h-3 bg-green-600 rounded-full"></span>
                                In Stock - Ready to Ship
                            </span>
                        </div>

                        {/* Quantity Selector */}
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Quantity:
                            </label>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 w-10 h-10 rounded-lg font-bold text-gray-800 dark:text-white"
                                >
                                    -
                                </button>
                                <span className="text-xl font-semibold w-12 text-center dark:text-white">
                                    {quantity}
                                </span>
                                <button
                                    onClick={() => setQuantity(Math.min(10, quantity + 1))}
                                    className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 w-10 h-10 rounded-lg font-bold text-gray-800 dark:text-white"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4 mb-6">
                            <button
                                onClick={handleAddToCart}
                                className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-700 dark:to-blue-700 text-white py-4 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 dark:hover:from-purple-600 dark:hover:to-blue-600 transition-all transform hover:scale-105"
                            >
                                �� Add to Cart
                            </button>
                            <button 
                                onClick={handleBuyNow}
                                className="flex-1 bg-orange-500 dark:bg-orange-600 text-white py-4 rounded-lg font-semibold hover:bg-orange-600 dark:hover:bg-orange-500 transition-all transform hover:scale-105"
                            >
                                ⚡ Buy Now
                            </button>
                        </div>

                        {/* Features */}
                        <div className="border-t dark:border-gray-700 pt-6 space-y-3">
                            <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                                <span className="text-2xl">✓</span>
                                <span>Free Delivery on orders above ₹499</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                                <span className="text-2xl">✓</span>
                                <span>7 Days Easy Return & Exchange</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                                <span className="text-2xl">✓</span>
                                <span>100% Authentic Products</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                                <span className="text-2xl">✓</span>
                                <span>Secure Payments</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs Section */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden mb-8">
                    {/* Tab Headers */}
                    <div className="flex border-b dark:border-gray-700">
                        <button
                            onClick={() => setActiveTab('description')}
                            className={`px-8 py-4 font-semibold transition-colors ${
                                activeTab === 'description'
                                    ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
                            }`}
                        >
                            Description
                        </button>
                        <button
                            onClick={() => setActiveTab('specifications')}
                            className={`px-8 py-4 font-semibold transition-colors ${
                                activeTab === 'specifications'
                                    ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
                            }`}
                        >
                            Specifications
                        </button>
                        <button
                            onClick={() => setActiveTab('reviews')}
                            className={`px-8 py-4 font-semibold transition-colors ${
                                activeTab === 'reviews'
                                    ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
                            }`}
                        >
                            Reviews ({reviews.length})
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="p-8">
                        {/* Description Tab */}
                        {activeTab === 'description' && (
                            <div className="prose dark:prose-invert max-w-none">
                                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Product Description</h3>
                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                                    {product.description}
                                </p>
                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                                    This premium quality {product.category.toLowerCase()} product is carefully crafted to meet the highest standards. 
                                    Each piece undergoes rigorous quality checks to ensure you receive only the best.
                                </p>
                                <h4 className="text-xl font-bold text-gray-800 dark:text-white mb-3">Key Features:</h4>
                                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300 mb-4">
                                    <li>Premium quality materials ensuring long-lasting durability</li>
                                    <li>Authentic product with quality certification</li>
                                    <li>Expertly crafted with attention to detail</li>
                                    <li>Perfect for daily use or special occasions</li>
                                    <li>Easy to maintain and care for</li>
                                </ul>
                            </div>
                        )}

                        {/* Specifications Tab */}
                        {activeTab === 'specifications' && (
                            <div>
                                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Technical Specifications</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {Object.entries(specifications).map(([key, value]) => (
                                        <div key={key} className="border-b dark:border-gray-700 pb-4">
                                            <dt className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase mb-2">
                                                {key.replace(/([A-Z])/g, ' $1').trim()}
                                            </dt>
                                            <dd className="text-lg text-gray-800 dark:text-white font-medium">
                                                {value}
                                            </dd>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Reviews Tab */}
                        {activeTab === 'reviews' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Customer Reviews</h3>
                                    {user && !showReviewForm && (
                                        <button 
                                            onClick={() => setShowReviewForm(true)}
                                            className="bg-purple-600 dark:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 dark:hover:bg-purple-600 transition-all"
                                        >
                                            Write a Review
                                        </button>
                                    )}
                                    {!user && (
                                        <Link 
                                            to="/login"
                                            className="bg-purple-600 dark:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 dark:hover:bg-purple-600 transition-all"
                                        >
                                            Login to Review
                                        </Link>
                                    )}
                                </div>

                                {/* Review Form */}
                                {showReviewForm && (
                                    <form onSubmit={handleSubmitReview} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 mb-8">
                                        <h4 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Write Your Review</h4>
                                        
                                        <div className="mb-4">
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                Rating
                                            </label>
                                            <div className="flex gap-2">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                                        className={`text-3xl ${star <= reviewForm.rating ? 'text-yellow-500' : 'text-gray-300 dark:text-gray-600'}`}
                                                    >
                                                        ★
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="mb-4">
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                Comment
                                            </label>
                                            <textarea
                                                value={reviewForm.comment}
                                                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-800 dark:text-white"
                                                rows="4"
                                                placeholder="Share your experience with this product..."
                                                required
                                            ></textarea>
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                type="submit"
                                                disabled={submittingReview}
                                                className="bg-purple-600 dark:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 dark:hover:bg-purple-600 transition-all disabled:opacity-50"
                                            >
                                                {submittingReview ? 'Submitting...' : 'Submit Review'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setShowReviewForm(false);
                                                    setReviewForm({ rating: 5, comment: '' });
                                                }}
                                                className="bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-400 dark:hover:bg-gray-600 transition-all"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* Rating Summary */}
                                {reviews.length > 0 && (
                                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 mb-8">
                                        <div className="flex items-center gap-6">
                                            <div className="text-center">
                                                <div className="text-5xl font-bold text-gray-800 dark:text-white mb-2">
                                                    {product.rating || 0}
                                                </div>
                                                {renderStars(Math.round(product.rating || 0))}
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                                                    Based on {reviews.length} reviews
                                                </p>
                                            </div>
                                            <div className="flex-1">
                                                {calculateRatingDistribution().map(({ rating, percentage }) => (
                                                    <div key={rating} className="flex items-center gap-3 mb-2">
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-12">
                                                            {rating} ★
                                                        </span>
                                                        <div className="flex-1 bg-gray-300 dark:bg-gray-700 rounded-full h-2">
                                                            <div 
                                                                className="bg-yellow-500 h-2 rounded-full"
                                                                style={{ width: `${percentage}%` }}
                                                            ></div>
                                                        </div>
                                                        <span className="text-sm text-gray-600 dark:text-gray-400 w-12">
                                                            {percentage}%
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Individual Reviews */}
                                {loadingReviews ? (
                                    <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600 dark:border-purple-400 mx-auto"></div>
                                    </div>
                                ) : reviews.length === 0 ? (
                                    <div className="text-center py-12">
                                        <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">No reviews yet</p>
                                        <p className="text-gray-500 dark:text-gray-500">Be the first to review this product!</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {reviews.map((review) => (
                                            <div key={review._id} className="border-b dark:border-gray-700 pb-6">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <span className="font-bold text-gray-800 dark:text-white">
                                                                {review.userId?.name || 'Anonymous'}
                                                            </span>
                                                            {user && review.userId?._id === user._id && (
                                                                <button
                                                                    onClick={() => handleDeleteReview(review._id)}
                                                                    className="text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-1 rounded hover:bg-red-200 dark:hover:bg-red-900/50"
                                                                >
                                                                    Delete
                                                                </button>
                                                            )}
                                                        </div>
                                                        {renderStars(review.rating)}
                                                    </div>
                                                    <span className="text-sm text-gray-500 dark:text-gray-400">
                                                        {new Date(review.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                                    {review.comment}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Seller Information */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Seller Information</h3>
                    <div className="flex items-start gap-6">
                        <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                            <span className="text-3xl font-bold text-purple-600 dark:text-purple-400">S</span>
                        </div>
                        <div className="flex-1">
                            <h4 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                                Premium Sellers India
                            </h4>
                            <div className="flex items-center gap-2 mb-3">
                                {renderStars(4)}
                                <span className="text-gray-600 dark:text-gray-400">(4.5/5 Seller Rating)</span>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 mb-4">
                                Verified seller with 5+ years of experience. Specializing in premium quality products 
                                with excellent customer service and fast shipping.
                            </p>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">98%</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Positive Rating</div>
                                </div>
                                <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">5000+</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Products Sold</div>
                                </div>
                                <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">24hrs</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Avg. Ship Time</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
