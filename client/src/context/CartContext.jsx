import React, { createContext, useReducer, useEffect, useContext } from 'react';

export const CartContext = createContext();

// Load cart from localStorage
const loadCartFromStorage = () => {
  try {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : { items: [], totalAmount: 0, totalItems: 0 };
  } catch (error) {
    console.error('Error loading cart from storage:', error);
    return { items: [], totalAmount: 0, totalItems: 0 };
  }
};

const initialState = loadCartFromStorage();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItemIndex = state.items.findIndex(
        item => item._id === action.payload._id
      );

      let updatedItems;
      if (existingItemIndex >= 0) {
        // Item exists, update quantity
        updatedItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        // New item, add with quantity 1
        updatedItems = [...state.items, { ...action.payload, quantity: 1 }];
      }

      const totalAmount = updatedItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );
      const totalItems = updatedItems.reduce((total, item) => total + item.quantity, 0);

      return {
        ...state,
        items: updatedItems,
        totalAmount,
        totalItems,
      };
    }

    case 'REMOVE_ITEM': {
      const filteredItems = state.items.filter(item => item._id !== action.payload);
      const totalAmount = filteredItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );
      const totalItems = filteredItems.reduce((total, item) => total + item.quantity, 0);

      return {
        ...state,
        items: filteredItems,
        totalAmount,
        totalItems,
      };
    }

    case 'UPDATE_QUANTITY': {
      const updatedItems = state.items.map(item =>
        item._id === action.payload.id
          ? { ...item, quantity: action.payload.quantity }
          : item
      );

      const totalAmount = updatedItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );
      const totalItems = updatedItems.reduce((total, item) => total + item.quantity, 0);

      return {
        ...state,
        items: updatedItems,
        totalAmount,
        totalItems,
      };
    }

    case 'CLEAR_CART':
      return { items: [], totalAmount: 0, totalItems: 0 };

    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state));
  }, [state]);

  const addItemToCart = (item) => {
    dispatch({ type: 'ADD_ITEM', payload: item });
  };

  const removeItemFromCart = (id) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeItemFromCart(id);
    } else {
      dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
    }
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  return (
    <CartContext.Provider 
      value={{ 
        cart: state, 
        addItemToCart, 
        removeItemFromCart, 
        updateQuantity,
        clearCart 
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};