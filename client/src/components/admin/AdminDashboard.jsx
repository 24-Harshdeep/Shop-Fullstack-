import React, { useEffect, useState } from 'react';
import { getUsers, getProducts, getOrders } from '../../utils/api';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const usersData = await getUsers();
            const productsData = await getProducts();
            const ordersData = await getOrders();

            setUsers(usersData);
            setProducts(productsData);
            setOrders(ordersData);
        };

        fetchData();
    }, []);

    return (
        <div className="admin-dashboard">
            <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
            <div className="stats grid grid-cols-3 gap-4">
                <div className="users bg-gray-200 p-4 rounded">
                    <h2 className="font-semibold">Total Users</h2>
                    <p>{users.length}</p>
                </div>
                <div className="products bg-gray-200 p-4 rounded">
                    <h2 className="font-semibold">Total Products</h2>
                    <p>{products.length}</p>
                </div>
                <div className="orders bg-gray-200 p-4 rounded">
                    <h2 className="font-semibold">Total Orders</h2>
                    <p>{orders.length}</p>
                </div>
            </div>
            <div className="user-list mt-6">
                <h2 className="text-xl font-semibold">User List</h2>
                <ul>
                    {users.map(user => (
                        <li key={user._id} className="border-b py-2">
                            {user.name} - {user.email}
                        </li>
                    ))}
                </ul>
            </div>
            <div className="product-list mt-6">
                <h2 className="text-xl font-semibold">Product List</h2>
                <ul>
                    {products.map(product => (
                        <li key={product._id} className="border-b py-2">
                            {product.name} - ₹{product.price}
                        </li>
                    ))}
                </ul>
            </div>
            <div className="order-list mt-6">
                <h2 className="text-xl font-semibold">Order List</h2>
                <ul>
                    {orders.map(order => (
                        <li key={order._id} className="border-b py-2">
                            Order #{order._id} - {order.status}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default AdminDashboard;