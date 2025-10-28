const express = require('express');
const { 
    getUserProfile, 
    updateUserProfile,
    getAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Route to get user profile
router.route('/profile').get(protect, getUserProfile);

// Route to update user profile
router.route('/profile').put(protect, updateUserProfile);

// Address routes
router.route('/addresses').get(protect, getAddresses);
router.route('/addresses').post(protect, addAddress);
router.route('/addresses/:id').put(protect, updateAddress);
router.route('/addresses/:id').delete(protect, deleteAddress);
router.route('/addresses/:id/default').put(protect, setDefaultAddress);

module.exports = router;