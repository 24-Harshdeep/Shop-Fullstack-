const express = require('express');
const { 
    getAllProducts, 
    getProductById, 
    createProduct, 
    updateProduct, 
    deleteProduct 
} = require('../controllers/productController');

const router = express.Router();

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
router.get('/', getAllProducts);

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', getProductById);

// @desc    Create a new product
// @route   POST /api/products
// @access  Public (for now - will add auth later)
router.post('/', createProduct);

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Public (for now - will add auth later)
router.put('/:id', updateProduct);

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Public (for now - will add auth later)
router.delete('/:id', deleteProduct);

module.exports = router;