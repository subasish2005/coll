import { useEffect, useState } from "react";
import { getOrders, cancelOrder, getStocks } from "../api/client";

const formatMoney = (value) =>
    Number(value).toLocaleString("en-US", {
        style: "currency",
        currency: "USD"
    });

const formatPercent = (value) => {
    const number = Number(value);
    const sign = number >= 0 ? "+" : "";
    return `${sign}${number.toFixed(2)}%`;
};

export default function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const [stocks, setStocks] = useState([]);
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                setLoading(true);
                const [ordersData, stocksData] = await Promise.all([
                    getOrders(),
                    getStocks()
                ]);
                if (active) {
                    setOrders(ordersData || []);
                    setStocks(stocksData || []);
                    setError("");
                }
            } catch (err) {
                if (active) {
                    setError(err.message);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        load();
        const interval = setInterval(load, 3000);
        return () => {
            active = false;
            clearInterval(interval);
        };
    }, []);

    const handleCancel = async (orderId) => {
        setError("");
        setStatus("");

        try {
            await cancelOrder(orderId);
            setStatus("Order cancelled successfully");
            setOrders(orders.filter(o => o.id !== orderId));
        } catch (err) {
            setError(err.message);
        }
    };

    const getStockSymbol = (stockId) => {
        const stock = stocks.find(s => s.id === stockId);
        return stock ? stock.symbol : `#${stockId}`;
    };

    const filteredOrders = filter === "all" 
        ? orders 
        : orders.filter(o => o.status === filter.toUpperCase());

    const openOrders = orders.filter(o => ["OPEN", "PARTIAL"].includes(o.status));
    const filledOrders = orders.filter(o => o.status === "FILLED");
    const cancelledOrders = orders.filter(o => o.status === "CANCELLED");

    return (
        <>
            <div className="dashboard-header">
                <div className="header-content">
                    <div>
                        <h1 className="header-title">Orders</h1>
                        <p className="header-subtitle">Manage your pending and executed orders</p>
                    </div>
                </div>
            </div>

            {error ? <div className="error-alert">{error}</div> : null}
            {status ? <div className="success-alert">{status}</div> : null}

            <div className="stats-grid">
                <div className="stat-card-enhanced">
                    <div className="stat-card-header">
                        <div className="stat-icon">📋</div>
                    </div>
                    <div className="stat-label-enhanced">Open Orders</div>
                    <div className="stat-value-enhanced">{openOrders.length}</div>
                </div>
                <div className="stat-card-enhanced">
                    <div className="stat-card-header">
                        <div className="stat-icon">✅</div>
                    </div>
                    <div className="stat-label-enhanced">Filled</div>
                    <div className="stat-value-enhanced">{filledOrders.length}</div>
                </div>
                <div className="stat-card-enhanced">
                    <div className="stat-card-header">
                        <div className="stat-icon">❌</div>
                    </div>
                    <div className="stat-label-enhanced">Cancelled</div>
                    <div className="stat-value-enhanced">{cancelledOrders.length}</div>
                </div>
            </div>

            <div className="stocks-section">
                <div className="section-header-custom">
                    <div>
                        <h2 className="section-title">All Orders</h2>
                        <p className="section-subtitle">View and manage your orders</p>
                    </div>
                    <div className="filter-buttons">
                        <button 
                            className={`button-small ${filter === "all" ? "active" : ""}`}
                            onClick={() => setFilter("all")}
                        >
                            All
                        </button>
                        <button 
                            className={`button-small ${filter === "open" ? "active" : ""}`}
                            onClick={() => setFilter("open")}
                        >
                            Open
                        </button>
                        <button 
                            className={`button-small ${filter === "filled" ? "active" : ""}`}
                            onClick={() => setFilter("filled")}
                        >
                            Filled
                        </button>
                    </div>
                </div>

                {loading && orders.length === 0 ? (
                    <div className="empty-state">Loading orders...</div>
                ) : filteredOrders.length === 0 ? (
                    <div className="empty-state">No orders found.</div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Symbol</th>
                                <th>Type</th>
                                <th>Price</th>
                                <th>Quantity</th>
                                <th>Filled</th>
                                <th>Status</th>
                                <th>Created</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((order) => (
                                <tr key={order.id} className={`stock-row`}>
                                    <td className="symbol">{getStockSymbol(order.stock_id)}</td>
                                    <td>
                                        <span className={`chip ${order.type.toLowerCase() === "buy" ? "positive" : "negative"}`}>
                                            {order.type}
                                        </span>
                                    </td>
                                    <td>{formatMoney(order.price)}</td>
                                    <td>{order.quantity}</td>
                                    <td>
                                        <span className="progress">
                                            {order.filled_quantity}/{order.quantity}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`chip ${order.status === "FILLED" ? "positive" : order.status === "CANCELLED" ? "negative" : ""}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="created-at">
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </td>
                                    <td>
                                        {(order.status === "OPEN" || order.status === "PARTIAL") && (
                                            <button 
                                                className="button-small cancel"
                                                onClick={() => handleCancel(order.id)}
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}
