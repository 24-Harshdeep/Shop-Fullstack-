import React, { useContext } from 'react';
import { CartContext } from '../../context/CartContext';
import CartItem from './CartItem';

const Cart = () => {
  const { cartItems, totalAmount, clearCart } = useContext(CartContext);

  return (
    <div className="container mx-auto my-8">
      <h1 className="text-2xl font-bold mb-4">Shopping Cart</h1>
      {cartItems.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map(item => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>
          <div className="flex justify-between mt-4">
            <h2 className="text-xl font-semibold">Total: ${totalAmount.toFixed(2)}</h2>
            <button 
              className="bg-red-500 text-white px-4 py-2 rounded" 
              onClick={clearCart}
            >
              Clear Cart
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;