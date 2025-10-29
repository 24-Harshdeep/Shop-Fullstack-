import React from 'react';

const CartItem = ({ item, onRemove, onUpdateQuantity }) => {
    const { id, name, price, quantity, image } = item;

    const handleRemove = () => {
        onRemove(id);
    };

    const handleQuantityChange = (e) => {
        onUpdateQuantity(id, e.target.value);
    };

    return (
        <div className="flex items-center justify-between p-4 border-b">
            <img src={image} alt={name} className="w-20 h-20 object-cover" />
            <div className="flex-1 mx-4">
                <h2 className="text-lg font-semibold">{name}</h2>
                <p className="text-gray-600">₹{price.toFixed(0)} x {quantity}</p>
            </div>
            <div className="flex items-center">
                <input
                    type="number"
                    value={quantity}
                    min="1"
                    onChange={handleQuantityChange}
                    className="w-16 text-center border rounded"
                />
                <button onClick={handleRemove} className="ml-4 text-red-500">Remove</button>
            </div>
        </div>
    );
};

export default CartItem;