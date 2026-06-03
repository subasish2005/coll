import { useEffect, useState } from "react";
import { getCryptoOrderBook } from "../api/client";

const formatPrice = (price) => {
    if (price > 1) {
        return `$${Number(price).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
    }
    return `$${price.toFixed(4)}`;
};

export default function AdvancedOrderBook({ symbol = "BTCUSDT" }) {
    const [orderBook, setOrderBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [hoveredPrice, setHoveredPrice] = useState(null);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                setLoading(true);
                const data = await getCryptoOrderBook(symbol, 15);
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
    }, [symbol]);

    if (loading && !orderBook) {
        return <div className="loading-skeleton">📊 Loading order book...</div>;
    }

    if (error) {
        return <div className="alert">⚠️ {error}</div>;
    }

    if (!orderBook) {
        return <div className="empty-state">No order book data available</div>;
    }

    const bids = orderBook.bids || [];
    const asks = orderBook.asks || [];

    const maxQuantity = Math.max(
        ...bids.map(b => b.quantity),
        ...asks.map(a => a.quantity),
        1
    );

    const totalBidVolume = bids.reduce((sum, b) => sum + b.quantity, 0);
    const totalAskVolume = asks.reduce((sum, a) => sum + a.quantity, 0);

    const highestBid = bids.length > 0 ? bids[0].price : 0;
    const lowestAsk = asks.length > 0 ? asks[0].price : 0;
    const spread = lowestAsk - highestBid;
    const spreadPercent = highestBid > 0 ? (spread / highestBid) * 100 : 0;

    return (
        <div className="advanced-orderbook-enhanced">
            <div className="orderbook-header-enhanced">
                <div>
                    <h3>Order Book</h3>
                    <span className="orderbook-symbol">{symbol.replace("USDT", "")}/USDT</span>
                </div>
                <div className="orderbook-meta-enhanced">
                    <div className="meta-item">
                        <span className="meta-label">Spread</span>
                        <span className="meta-value spread-value">{formatPrice(spread)}</span>
                        <span className="meta-percent">({spreadPercent.toFixed(3)}%)</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-label">Bid Vol</span>
                        <span className="meta-value">{totalBidVolume.toFixed(2)}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-label">Ask Vol</span>
                        <span className="meta-value">{totalAskVolume.toFixed(2)}</span>
                    </div>
                    <span className="live-indicator">⚡ Live</span>
                </div>
            </div>

            <div className="orderbook-grid-enhanced">
                <div className="orderbook-side-enhanced">
                    <div className="side-header buy-header">
                        <span className="side-title">Buy Orders</span>
                        <span className="side-count">{bids.length} levels</span>
                    </div>
                    <div className="orderbook-list-enhanced">
                        {bids.length === 0 ? (
                            <div className="empty-orders">No active bids</div>
                        ) : (
                            bids.map((bid, idx) => {
                                const percentage = (bid.quantity / maxQuantity) * 100;
                                const cumulativePercentage = ((bid.quantity / totalBidVolume) * 100);
                                return (
                                    <div 
                                        key={idx} 
                                        className="orderbook-row-enhanced bid"
                                        onMouseEnter={() => setHoveredPrice(bid.price)}
                                        onMouseLeave={() => setHoveredPrice(null)}
                                    >
                                        <div className="depth-bar" style={{ 
                                            width: `${percentage}%`,
                                            opacity: hoveredPrice === bid.price ? 0.3 : 0.15
                                        }} />
                                        <span className="price">{formatPrice(bid.price)}</span>
                                        <span className="quantity">{bid.quantity.toFixed(2)}</span>
                                        <span className="cumulative">{cumulativePercentage.toFixed(1)}%</span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                <div className="orderbook-divider">
                    <div className="spread-info">
                        <div className="spread-label">Bid-Ask Spread</div>
                        <div className="spread-amount">{formatPrice(spread)}</div>
                        <div className="spread-pct">{spreadPercent.toFixed(3)}%</div>
                    </div>
                </div>

                <div className="orderbook-side-enhanced">
                    <div className="side-header sell-header">
                        <span className="side-title">Sell Orders</span>
                        <span className="side-count">{asks.length} levels</span>
                    </div>
                    <div className="orderbook-list-enhanced">
                        {asks.length === 0 ? (
                            <div className="empty-orders">No active asks</div>
                        ) : (
                            asks.map((ask, idx) => {
                                const percentage = (ask.quantity / maxQuantity) * 100;
                                const cumulativePercentage = ((ask.quantity / totalAskVolume) * 100);
                                return (
                                    <div 
                                        key={idx} 
                                        className="orderbook-row-enhanced ask"
                                        onMouseEnter={() => setHoveredPrice(ask.price)}
                                        onMouseLeave={() => setHoveredPrice(null)}
                                    >
                                        <span className="cumulative">{cumulativePercentage.toFixed(1)}%</span>
                                        <span className="quantity">{ask.quantity.toFixed(2)}</span>
                                        <span className="price">{formatPrice(ask.price)}</span>
                                        <div className="depth-bar" style={{ 
                                            width: `${percentage}%`,
                                            opacity: hoveredPrice === ask.price ? 0.3 : 0.15
                                        }} />
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
