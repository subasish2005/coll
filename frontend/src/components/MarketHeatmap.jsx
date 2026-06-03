import { useEffect, useState } from "react";
import { getCryptoPrices } from "../api/client";

const formatPrice = (price) => {
    if (price > 1) {
        return `$${Number(price).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
    }
    return `$${price.toFixed(4)}`;
};

const formatPercent = (value) => {
    const number = Number(value);
    const sign = number >= 0 ? "+" : "";
    return `${sign}${number.toFixed(2)}%`;
};

export default function MarketHeatmap({ onCoinSelect, limit = 16 }) {
    const [prices, setPrices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const data = await getCryptoPrices();
                if (active) {
                    setPrices(data.slice(0, limit));
                    setLoading(false);
                }
            } catch (err) {
                if (active) {
                    setLoading(false);
                }
            }
        };

        load();
        const interval = setInterval(load, 5000);
        return () => {
            active = false;
            clearInterval(interval);
        };
    }, [limit]);

    if (loading) {
        return <div className="loading-skeleton">Loading market heatmap...</div>;
    }

    return (
        <div className="heatmap">
            {prices.map((coin) => {
                const isUp = Number(coin.change_percent) >= 0;
                return (
                    <div
                        key={coin.symbol}
                        className={`heatmap-cell ${isUp ? "bullish" : "bearish"}`}
                        onClick={() => onCoinSelect && onCoinSelect(coin.symbol)}
                        style={{ cursor: onCoinSelect ? "pointer" : "default" }}
                    >
                        <div className="symbol">{coin.name}</div>
                        <div className="price">{formatPrice(coin.price)}</div>
                        <div className="change">{formatPercent(coin.change_percent)}</div>
                    </div>
                );
            })}
        </div>
    );
}
