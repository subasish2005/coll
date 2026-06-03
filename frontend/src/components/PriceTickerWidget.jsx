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

export default function PriceTickerWidget() {
    const [prices, setPrices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const data = await getCryptoPrices();
                if (active) {
                    setPrices(data.slice(0, 15));
                    setLoading(false);
                }
            } catch (err) {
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

    if (loading) {
        return <div className="ticker-marquee"><div className="subtle">Loading...</div></div>;
    }

    const scrollItems = [...prices, ...prices];

    return (
        <div className="ticker-marquee">
            <div className="ticker-scroll">
                {scrollItems.map((price, idx) => (
                    <div key={idx} className="ticker-item">
                        <span className="symbol">{price.name}</span>
                        <span className="price">{formatPrice(price.price)}</span>
                        <span className={`change ${Number(price.change_percent) >= 0 ? "up" : "down"}`}>
                            {formatPercent(price.change_percent)}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
