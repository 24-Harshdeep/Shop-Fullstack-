const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Register a new user
exports.registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
        res.status(201).json({ token, user: newUser });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Login user
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
        res.json({ token, user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Get user profile
exports.getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Update user profile
exports.updateUserProfile = async (req, res) => {
    const { name, email } = req.body;

    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.name = name || user.name;
        user.email = email || user.email;

        await user.save();
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all addresses
exports.getAddresses = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('addresses');
        res.json({ addresses: user.addresses || [] });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Add new address
exports.addAddress = async (req, res) => {
    try {
        console.log('📍 Adding new address...');
        console.log('User ID:', req.user.id);
        console.log('Request body:', req.body);

        const { fullName, phone, addressLine1, addressLine2, city, state, pincode, isDefault } = req.body;

        // Validate required fields
        if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
            console.log('❌ Missing required fields');
            return res.status(400).json({ 
                success: false,
                message: 'Missing required fields',
                required: ['fullName', 'phone', 'addressLine1', 'city', 'state', 'pincode']
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            console.log('❌ User not found');
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        console.log('✅ User found:', user.email);
        console.log('Current addresses count:', user.addresses?.length || 0);

        // If this address is set as default, unset all other default addresses
        if (isDefault) {
            user.addresses.forEach(addr => {
                addr.isDefault = false;
            });
            console.log('🔄 Unset all other default addresses');
        }

        // Add new address
        const newAddress = {
            fullName,
            phone,
            addressLine1,
            addressLine2: addressLine2 || '',
            city,
            state,
            pincode,
            isDefault: isDefault || false,
        };

        user.addresses.push(newAddress);
        console.log('➕ Added new address to array');

        await user.save();
        console.log('💾 User saved successfully');
        console.log('New addresses count:', user.addresses.length);

        res.status(201).json({ 
            success: true,
            message: 'Address added successfully', 
            addresses: user.addresses 
        });
    } catch (error) {
        console.error('❌ Error adding address:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({ 
            success: false,
            message: 'Server error',
            error: error.message 
        });
    }
};

// Update address
exports.updateAddress = async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, phone, addressLine1, addressLine2, city, state, pincode, isDefault } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const address = user.addresses.id(id);
        if (!address) {
            return res.status(404).json({ message: 'Address not found' });
        }

        // If this address is set as default, unset all other default addresses
        if (isDefault) {
            user.addresses.forEach(addr => {
                if (addr._id.toString() !== id) {
                    addr.isDefault = false;
                }
            });
        }

        // Update address fields
        address.fullName = fullName;
        address.phone = phone;
        address.addressLine1 = addressLine1;
        address.addressLine2 = addressLine2;
        address.city = city;
        address.state = state;
        address.pincode = pincode;
        address.isDefault = isDefault || false;

        await user.save();
        res.json({ message: 'Address updated successfully', addresses: user.addresses });
    } catch (error) {
        console.error('Error updating address:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete address
exports.deleteAddress = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const address = user.addresses.id(id);
        if (!address) {
            return res.status(404).json({ message: 'Address not found' });
        }

        // Remove address using pull
        user.addresses.pull(id);

        await user.save();
        res.json({ message: 'Address deleted successfully', addresses: user.addresses });
    } catch (error) {
        console.error('Error deleting address:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Set default address
exports.setDefaultAddress = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const address = user.addresses.id(id);
        if (!address) {
            return res.status(404).json({ message: 'Address not found' });
        }

        // Unset all default addresses
        user.addresses.forEach(addr => {
            addr.isDefault = false;
        });

        // Set this address as default
        address.isDefault = true;

        await user.save();
        res.json({ message: 'Default address set successfully', addresses: user.addresses });
    } catch (error) {
        console.error('Error setting default address:', error);
        res.status(500).json({ message: 'Server error' });
    }
};