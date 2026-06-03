import { useEffect, useState } from "react";
import { getOrderBook } from "../api/client";

const formatMoney = (value) =>
    Number(value).toLocaleString("en-US", {
        style: "currency",
        currency: "USD"
    });

export default function OrderBook({ stockId }) {
    const [orderBook, setOrderBook] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                setLoading(true);
                const data = await getOrderBook(stockId);
                if (active) {
                    setOrderBook(data);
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
        const interval = setInterval(load, 2000);
        return () => {
            active = false;
            clearInterval(interval);
        };
    }, [stockId]);

    if (loading && !orderBook) {
        return <div className="order-book-skeleton">Loading order book...</div>;
    }

    if (error) {
        return <div className="alert">{error}</div>;
    }

    const buyOrders = orderBook?.buy || [];
    const sellOrders = orderBook?.sell || [];

    return (
        <div className="order-book">
            <div className="order-book-header">
                <h3>Order Book</h3>
            </div>
            <div className="order-book-content">
                <div className="order-side buy-side">
                    <div className="side-title">Buy Orders</div>
                    <div className="orders-table">
                        <div className="table-header">
                            <div className="col-qty">Quantity</div>
                            <div className="col-price">Price</div>
                        </div>
                        <div className="orders-list">
                            {buyOrders.length === 0 ? (
                                <div className="empty-orders">No buy orders</div>
                            ) : (
                                buyOrders.map((order, idx) => (
                                    <div key={idx} className="order-row buy">
                                        <div className="col-qty">{order.quantity}</div>
                                        <div className="col-price">{formatMoney(order.price)}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="order-side sell-side">
                    <div className="side-title">Sell Orders</div>
                    <div className="orders-table">
                        <div className="table-header">
                            <div className="col-price">Price</div>
                            <div className="col-qty">Quantity</div>
                        </div>
                        <div className="orders-list">
                            {sellOrders.length === 0 ? (
                                <div className="empty-orders">No sell orders</div>
                            ) : (
                                sellOrders.map((order, idx) => (
                                    <div key={idx} className="order-row sell">
                                        <div className="col-price">{formatMoney(order.price)}</div>
                                        <div className="col-qty">{order.quantity}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
