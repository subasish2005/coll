import { useState } from "react";
import { placeOrder } from "../api/client";
import OrderBook from "./OrderBook";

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

export default function StockDetailModal({ stock, onClose, isOpen }) {
    const [orderForm, setOrderForm] = useState({ type: "BUY", price: stock?.price || 0, quantity: 1 });
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");

    if (!isOpen || !stock) return null;

    const handleOrderChange = (e) => {
        const { name, value } = e.target;
        setOrderForm(prev => ({ ...prev, [name]: value }));
    };

    const handlePlaceOrder = async () => {
        setError("");
        setStatus("");

        try {
            if (!orderForm.price || !orderForm.quantity || orderForm.quantity <= 0 || orderForm.price <= 0) {
                setError("Invalid price or quantity");
                return;
            }

            await placeOrder(stock.id, orderForm.type, Number(orderForm.price), Number(orderForm.quantity));
            setStatus(`${orderForm.type} order placed successfully`);
            setOrderForm({ type: "BUY", price: stock.price, quantity: 1 });

            setTimeout(() => {
                onClose();
            }, 1500);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <h2>{stock.symbol}</h2>
                        <p className="subtle">{stock.name}</p>
                    </div>
                    <button className="close-button" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    <div className="stock-info">
                        <div className="info-group">
                            <span className="label">Current Price</span>
                            <span className="value large">{formatMoney(stock.price)}</span>
                        </div>
                        <div className="info-group">
                            <span className="label">Change</span>
                            <span className={`value ${Number(stock.change_percent) >= 0 ? "positive" : "negative"}`}>
                                {formatPercent(stock.change_percent)}
                            </span>
                        </div>
                    </div>

                    <OrderBook stockId={stock.id} />

                    <div className="order-form-container">
                        <div className="page-title">Place Order</div>
                        {error ? <div className="alert">{error}</div> : null}
                        {status ? <div className="success">{status}</div> : null}
                        
                        <div className="form">
                            <div>
                                <label htmlFor="order-type">Order Type</label>
                                <select 
                                    id="order-type"
                                    name="type"
                                    value={orderForm.type}
                                    onChange={handleOrderChange}
                                >
                                    <option value="BUY">Buy</option>
                                    <option value="SELL">Sell</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="order-price">Price</label>
                                <input
                                    id="order-price"
                                    name="price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={orderForm.price}
                                    onChange={handleOrderChange}
                                />
                            </div>
                            <div>
                                <label htmlFor="order-quantity">Quantity</label>
                                <input
                                    id="order-quantity"
                                    name="quantity"
                                    type="number"
                                    step="1"
                                    min="1"
                                    value={orderForm.quantity}
                                    onChange={handleOrderChange}
                                />
                            </div>
                            <button 
                                className="button full-width"
                                onClick={handlePlaceOrder}
                            >
                                Place {orderForm.type} Order
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
