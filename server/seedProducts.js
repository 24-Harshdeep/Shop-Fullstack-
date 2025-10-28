const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const User = require('./models/User');

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB connected'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

const sampleProducts = [
    // ========== JEWELRY ==========
    {
        name: 'Classic Gold Hoop Earrings - Medium Size',
        description: 'Elegant 14k gold-plated hoop earrings. Lightweight and hypoallergenic. Perfect everyday accessory.',
        price: 3236,
        image: 'https://images.pexels.com/photos/13081070/pexels-photo-13081070.jpeg',
        category: 'Jewelry',
        countInStock: 40,
        rating: 4.8,
        numReviews: 52
    },
    {
        name: 'Sterling Silver Chain Bracelet with Clasp',
        description: 'Handcrafted sterling silver bracelet with secure clasp. Intricate link design details.',
        price: 4979,
        image: 'https://images.pexels.com/photos/15684188/pexels-photo-15684188.jpeg',
        category: 'Jewelry',
        countInStock: 25,
        rating: 4.9,
        numReviews: 45
    },
    {
        name: 'Bohemian Multi-Layer Stone Necklace',
        description: 'Unique handmade boho necklace with natural turquoise stones and brass chain details.',
        price: 2904,
        image: 'https://images.pexels.com/photos/7595279/pexels-photo-7595279.jpeg',
        category: 'Jewelry',
        countInStock: 20,
        rating: 4.7,
        numReviews: 32
    },
    {
        name: 'Freshwater Pearl Drop Pendant',
        description: 'Elegant single freshwater pearl pendant on 18-inch sterling silver chain.',
        price: 5643,
        image: 'https://images.pexels.com/photos/1599643478518-a784e5dc4c8f?w=500&h=500&fit=crop&auto=format',
        category: 'Jewelry',
        countInStock: 19,
        rating: 4.9,
        numReviews: 73
    },
    {
        name: 'Natural Stone Beaded Bracelet Stack',
        description: 'Set of 3 handmade stretch bracelets with natural stones, wood and metal beads.',
        price: 2323,
        image: 'https://images.pexels.com/photos/15684188/pexels-photo-15684188.jpeg',
        category: 'Jewelry',
        countInStock: 33,
        rating: 4.4,
        numReviews: 38
    },
    {
        name: 'Genuine Turquoise Bead Bracelet',
        description: 'Handmade stretch bracelet with authentic turquoise stone beads. One size fits all.',
        price: 3319,
        image: 'https://www.pexels.com/photo/hand-holding-a-blue-beads-bracelet-19755488/',
        category: 'Jewelry',
        countInStock: 21,
        rating: 4.7,
        numReviews: 37
    },
    {
        name: 'Mixed Metal Stackable Ring Set',
        description: 'Set of 3 thin stackable rings - rose gold, silver, and yellow gold plated stainless steel.',
        price: 3734,
        image: 'https://media.istockphoto.com/id/802410290/photo/beautiful-golden-ring-isolated-on-black-background.jpg?s=2048x2048&w=is&k=20&c=rtK1bWm5jPPZChBJDjjNWPyzz-JK95DwA0CgwtqsZpw=',
        category: 'Jewelry',
        countInStock: 26,
        rating: 4.6,
        numReviews: 55
    },
    {
        name: 'Round Diamond Stud Earrings 14K White Gold',
        description: 'Classic round brilliant cut diamond studs. 0.5 carat total weight in 14k white gold settings.',
        price: 16599,
        image: 'https://www.pexels.com/photo/heart-shaped-earrings-on-paper-25881606/',
        category: 'Jewelry',
        countInStock: 12,
        rating: 5.0,
        numReviews: 89
    },

    // ========== BAGS & WALLETS ==========
    {
        name: 'Tan Brown Leather Tote Bag - Large',
        description: 'Beautiful handcrafted full-grain leather tote with top handles. Premium quality. Perfect for daily use.',
        price: 7469,
        image: 'https://www.pexels.com/photo/brown-leather-bag-23223861/',
        category: 'Bags & Wallets',
        countInStock: 15,
        rating: 4.5,
        numReviews: 24
    },
    {
        name: 'Slim Bifold Leather Wallet - Black',
        description: 'Handcrafted slim wallet with 8 card slots and bill compartment. Premium Italian leather.',
        price: 3568,
        image: 'https://www.pexels.com/photo/close-up-shot-of-black-leather-wall-near-the-camera-4452506/t',
        category: 'Bags & Wallets',
        countInStock: 22,
        rating: 4.7,
        numReviews: 36
    },
    {
        name: 'Mini Crossbody Cell Phone Purse',
        description: 'Small leather crossbody bag with phone pocket and card slots. Adjustable shoulder strap.',
        price: 2738,
        image: 'https://www.pexels.com/photo/camera-on-purse-18254366/',
        category: 'Bags & Wallets',
        countInStock: 42,
        rating: 4.5,
        numReviews: 48
    },
    {
        name: 'Eco Canvas Shopping Tote - Natural Beige',
        description: 'Eco-friendly 100% cotton canvas tote with handprinted design. Reusable shopping bag.',
        price: 2489,
        image: 'https://www.pexels.com/photo/close-up-of-bag-17191564/',
        category: 'Bags & Wallets',
        countInStock: 35,
        rating: 4.4,
        numReviews: 31
    },
    {
        name: 'Minimalist Leather Card Case Wallet',
        description: 'Ultra-slim leather card holder. Holds 6-8 cards. RFID blocking protection.',
        price: 2489,
        image: 'https://www.pexels.com/photo/leather-wallet-with-cash-on-wooden-floor-4452375/',
        category: 'Bags & Wallets',
        countInStock: 37,
        rating: 4.7,
        numReviews: 44
    },
    {
        name: 'Vintage Canvas Messenger Bag - Khaki',
        description: 'Classic waxed canvas messenger bag with leather trim. Adjustable strap. Work or travel.',
        price: 9959,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=500&fit=crop&auto=format',
        category: 'Bags & Wallets',
        countInStock: 18,
        rating: 4.8,
        numReviews: 67
    },

    // ========== FASHION & CLOTHING ==========
    {
        name: 'Vintage Floral Print Silk Scarf - Square',
        description: 'Elegant 100% silk scarf with vintage-inspired floral patterns. 35x35 inches. Adds style to any outfit.',
        price: 3817,
        image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=500&h=500&fit=crop&auto=format',
        category: 'Fashion & Clothing',
        countInStock: 12,
        rating: 4.3,
        numReviews: 18
    },
    {
        name: 'Classic Brown Leather Belt with Brass Buckle',
        description: 'Timeless leather belt with solid brass buckle. Genuine full-grain leather. Sizes 30-42.',
        price: 2987,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=500&fit=crop&auto=format',
        category: 'Fashion & Clothing',
        countInStock: 28,
        rating: 4.6,
        numReviews: 41
    },
    {
        name: 'Retro Round Frame Sunglasses - UV400',
        description: 'Trendy round metal frame sunglasses with UV400 protection. Unisex style for any face shape.',
        price: 4149,
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&h=500&fit=crop&auto=format',
        category: 'Fashion & Clothing',
        countInStock: 45,
        rating: 4.5,
        numReviews: 67
    },
    {
        name: '100% Mulberry Silk Scrunchie Set - 5 Pack',
        description: 'Set of 5 luxurious pure mulberry silk scrunchies. Gentle on hair, prevents frizz and breakage.',
        price: 1908,
        image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&h=500&fit=crop&auto=format',
        category: 'Fashion & Clothing',
        countInStock: 50,
        rating: 4.3,
        numReviews: 29
    },
    {
        name: 'Metal Hair Claw Clips Set - Gold & Silver',
        description: 'Set of 4 elegant metal claw clips in gold and silver tones. Perfect for all hair types and styles.',
        price: 1576,
        image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&h=500&fit=crop&auto=format',
        category: 'Fashion & Clothing',
        countInStock: 55,
        rating: 4.2,
        numReviews: 33
    },
    {
        name: 'Embroidered Logo Baseball Cap - Black',
        description: 'Premium 100% cotton baseball cap with embroidered front logo. Adjustable back strap.',
        price: 2489,
        image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500&h=500&fit=crop&auto=format',
        category: 'Fashion & Clothing',
        countInStock: 40,
        rating: 4.4,
        numReviews: 52
    },
    {
        name: 'Cable Knit Winter Beanie - Wool Blend',
        description: 'Warm cable knit beanie in multiple colors. Soft merino wool blend. Unisex fit.',
        price: 2074,
        image: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=500&h=500&fit=crop&auto=format',
        category: 'Fashion & Clothing',
        countInStock: 60,
        rating: 4.5,
        numReviews: 43
    },

    // ========== WATCHES ==========
    {
        name: 'Classic Analog Wristwatch - Brown Leather Strap',
        description: 'Timeless round dial analog watch with genuine leather strap. Water resistant 3ATM.',
        price: 7137,
        image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=500&h=500&fit=crop&auto=format',
        category: 'Watches',
        countInStock: 15,
        rating: 4.8,
        numReviews: 91
    },
    {
        name: 'Fitness Tracker Smartwatch - Black Sport Band',
        description: 'Advanced fitness smartwatch with heart rate monitor, GPS, and sleep tracking. 7-day battery life.',
        price: 12449,
        image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&h=500&fit=crop&auto=format',
        category: 'Watches',
        countInStock: 25,
        rating: 4.7,
        numReviews: 128
    },
    {
        name: 'Ultra-Thin Minimalist Watch - Silver Mesh Band',
        description: 'Sleek minimalist design with stainless steel mesh band. Japanese quartz movement. 6mm thin.',
        price: 9959,
        image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=500&h=500&fit=crop&auto=format',
        category: 'Watches',
        countInStock: 20,
        rating: 4.9,
        numReviews: 76
    },
    {
        name: 'Military Style Digital Sports Watch',
        description: 'Durable tactical digital watch with stopwatch, alarm, and dual time zones. Waterproof 50M.',
        price: 3817,
        image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=500&h=500&fit=crop&auto=format',
        category: 'Watches',
        countInStock: 35,
        rating: 4.4,
        numReviews: 54
    },

    // ========== HOME DECOR ==========
    {
        name: 'Handmade Ceramic Coffee Mug - Blue Glaze 12oz',
        description: 'Artisan handmade ceramic coffee mug with unique reactive blue glaze. Each piece is one of a kind.',
        price: 2074,
        image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&h=500&fit=crop&auto=format',
        category: 'Home Decor',
        countInStock: 30,
        rating: 4.8,
        numReviews: 15
    },
    {
        name: 'Natural Seagrass Storage Basket - Medium',
        description: 'Handwoven round seagrass basket made from natural materials. Eco-friendly storage solution.',
        price: 3319,
        image: 'https://images.unsplash.com/photo-1594717527389-a6d0f7df5752?w=500&h=500&fit=crop&auto=format',
        category: 'Home Decor',
        countInStock: 18,
        rating: 4.6,
        numReviews: 21
    },
    {
        name: 'Chunky Knit Wool Throw Blanket 50x60"',
        description: 'Cozy handwoven chunky knit blanket perfect for sofas. Made with 100% natural merino wool.',
        price: 6639,
        image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500&h=500&fit=crop&auto=format',
        category: 'Home Decor',
        countInStock: 10,
        rating: 4.8,
        numReviews: 28
    },
    {
        name: 'Modern White Ceramic Vase Set - 3 Pieces',
        description: 'Set of 3 handmade minimalist ceramic vases in different heights. Matte white finish.',
        price: 4564,
        image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500&h=500&fit=crop&auto=format',
        category: 'Home Decor',
        countInStock: 14,
        rating: 4.5,
        numReviews: 19
    },
    {
        name: 'Acacia Wood Charcuterie Serving Board 18"',
        description: 'Handcrafted wooden serving board from premium acacia hardwood. Food-safe mineral oil finish.',
        price: 5394,
        image: 'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?w=500&h=500&fit=crop&auto=format',
        category: 'Home Decor',
        countInStock: 16,
        rating: 4.9,
        numReviews: 27
    },
    {
        name: 'Boho Macrame Wall Hanging - Large 36"',
        description: 'Beautiful handmade macrame wall art tapestry. Adds bohemian charm to any living space.',
        price: 4066,
        image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=500&h=500&fit=crop&auto=format',
        category: 'Home Decor',
        countInStock: 8,
        rating: 4.6,
        numReviews: 22
    },
    {
        name: 'Natural Soy Candle Set - Lavender, Vanilla, Citrus',
        description: 'Set of 3 hand-poured natural soy candles with essential oils. 8oz each, 40hr burn time.',
        price: 2904,
        image: 'https://images.unsplash.com/photo-1602874801006-95d39d4c4fae?w=500&h=500&fit=crop&auto=format',
        category: 'Home Decor',
        countInStock: 45,
        rating: 4.7,
        numReviews: 86
    },
    {
        name: 'Geometric Pattern Throw Pillow Covers - Set of 2',
        description: 'Set of 2 decorative pillow covers with modern geometric patterns. 100% cotton. 18x18 inches.',
        price: 3568,
        image: 'https://images.unsplash.com/photo-1631889993959-41b4e9c6e3c5?w=500&h=500&fit=crop&auto=format',
        category: 'Home Decor',
        countInStock: 28,
        rating: 4.5,
        numReviews: 34
    },
    {
        name: 'Mini Succulent Plants in Ceramic Pots - Set of 3',
        description: 'Set of 3 assorted live succulent plants in white ceramic pots. Low maintenance indoor decor.',
        price: 2489,
        image: 'https://images.unsplash.com/photo-1509937528035-ad76254b0356?w=500&h=500&fit=crop&auto=format',
        category: 'Home Decor',
        countInStock: 50,
        rating: 4.8,
        numReviews: 62
    }
];

const seedDatabase = async () => {
    try {
        // Find or create a default seller
        let seller = await User.findOne({ email: 'seller@shophub.com' });
        
        if (!seller) {
            seller = new User({
                name: 'ShopHub Seller',
                email: 'seller@shophub.com',
                password: 'Seller@123',
                role: 'seller'
            });
            await seller.save();
            console.log('✅ Default seller created');
        }

        // Clear existing products
        await Product.deleteMany({});
        console.log('🗑️  Cleared existing products');

        // Add seller ID to products
        const productsWithSeller = sampleProducts.map(product => ({
            ...product,
            seller: seller._id
        }));

        // Insert products
        const products = await Product.insertMany(productsWithSeller);
        console.log(`✅ ${products.length} products seeded successfully!`);

        console.log('\n📦 Sample Products:');
        products.forEach((product, index) => {
            console.log(`${index + 1}. ${product.name} - ₹${product.price}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding products:', error);
        process.exit(1);
    }
};

seedDatabase();
