import { useEffect, useState } from "react";
import { buyStock, getPortfolio, getStocks, sellStock } from "../api/client";
import PortfolioTable from "../components/PortfolioTable";

const formatMoney = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return "--";
    }
    return number.toLocaleString("en-US", { style: "currency", currency: "USD" });
};

export default function PortfolioPage() {
    const [portfolio, setPortfolio] = useState(null);
    const [stocks, setStocks] = useState([]);
    const [form, setForm] = useState({ stockId: "", quantity: 1 });
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const [portfolioData, stocksData] = await Promise.all([
                    getPortfolio(),
                    getStocks()
                ]);
                if (!active) {
                    return;
                }
                setPortfolio(portfolioData);
                setStocks(stocksData || []);
                if (stocksData && stocksData.length > 0) {
                    setForm((prev) => ({
                        ...prev,
                        stockId: prev.stockId || String(stocksData[0].id)
                    }));
                }
                setLoading(false);
            } catch (err) {
                if (active) {
                    setError(err.message);
                    setLoading(false);
                }
            }
        };

        load();
        return () => {
            active = false;
        };
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleTrade = async (type) => {
        setError("");
        setStatus("");

        if (!form.stockId) {
            setError("Select a stock first.");
            return;
        }

        if (form.quantity < 1) {
            setError("Quantity must be at least 1.");
            return;
        }

        try {
            const action = type === "buy" ? buyStock : sellStock;
            const updatedPortfolio = await action(Number(form.stockId), Number(form.quantity));
            setPortfolio(updatedPortfolio);
            setStatus(type === "buy" ? "Purchase completed successfully." : "Sale completed successfully.");
            setForm({ stockId: form.stockId, quantity: 1 });
        } catch (err) {
            setError(err.message);
        }
    };

    const currentStock = stocks.find(s => s.id === Number(form.stockId));
    const currentPrice = currentStock ? Number(currentStock.price) : 0;
    const tradeValue = currentPrice * Number(form.quantity);

    return (
        <>
            <div className="dashboard-header">
                <div className="header-content">
                    <div>
                        <h1 className="header-title">Portfolio</h1>
                        <p className="header-subtitle">Track your holdings and execute trades instantly</p>
                    </div>
                </div>
            </div>

            <div className="stocks-section">
                <div className="section-header-custom">
                    <div>
                        <h2 className="section-title">Your Holdings</h2>
                        <p className="section-subtitle">View all your current positions</p>
                    </div>
                </div>
                {loading ? (
                    <div className="empty-state">Loading portfolio...</div>
                ) : (
                    <PortfolioTable holdings={portfolio?.holdings || []} />
                )}
            </div>

            <div className="stocks-section">
                <div className="section-header-custom">
                    <div>
                        <h2 className="section-title">Quick Trade</h2>
                        <p className="section-subtitle">Buy or sell stocks instantly</p>
                    </div>
                </div>

                {error ? <div className="error-alert">{error}</div> : null}
                {status ? <div className="success-alert">{status}</div> : null}

                <form className="form">
                    <div>
                        <label htmlFor="stockId">Select Stock</label>
                        <select
                            id="stockId"
                            name="stockId"
                            value={form.stockId}
                            onChange={handleChange}
                        >
                            <option value="">-- Choose a stock --</option>
                            {stocks.map((stock) => (
                                <option key={stock.id} value={stock.id}>
                                    {stock.symbol} - {stock.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="quantity">Quantity</label>
                        <input
                            id="quantity"
                            name="quantity"
                            type="number"
                            min="1"
                            step="1"
                            value={form.quantity}
                            onChange={handleChange}
                        />
                    </div>

                    {currentStock && (
                        <div className="info-box">
                            <strong>Price per share:</strong> {formatMoney(currentPrice)}<br />
                            <strong>Total value:</strong> {formatMoney(tradeValue)}
                        </div>
                    )}

                    <div className="button-row">
                        <button 
                            className="button" 
                            type="button" 
                            onClick={() => handleTrade("buy")}
                        >
                            Buy
                        </button>
                        <button
                            className="button secondary"
                            type="button"
                            onClick={() => handleTrade("sell")}
                        >
                            Sell
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
