import { useEffect, useState } from "react";
import { getMarketAnalysis } from "../api/client";
import StatCard from "../components/StatCard";
import StockTable from "../components/StockTable";
import StockDetailModal from "../components/StockDetailModal";

const formatPercent = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return "--";
    }
    const sign = number >= 0 ? "+" : "";
    return `${sign}${number.toFixed(2)}%`;
};

export default function MarketPage() {
    const [analysis, setAnalysis] = useState(null);
    const [error, setError] = useState("");
    const [selectedStock, setSelectedStock] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const data = await getMarketAnalysis();
                if (active) {
                    setAnalysis(data);
                    setError("");
                    setLoading(false);
                }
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

    const handleStockClick = (stock) => {
        setSelectedStock(stock);
        setShowModal(true);
    };

    const summary = analysis?.summary;

    return (
        <>
            <div className="dashboard-header">
                <div className="header-content">
                    <div>
                        <h1 className="header-title">Market Analysis</h1>
                        <p className="header-subtitle">Explore market trends and top movers</p>
                    </div>
                </div>
            </div>

            {error ? <div className="error-alert">{error}</div> : null}

            <div className="stats-grid">
                <StatCard 
                    icon="📊"
                    label="Market Status" 
                    value={summary?.marketStatus || "--"} 
                />
                <StatCard
                    icon="📈"
                    label="Average Change"
                    value={formatPercent(summary?.avgChangePercent)}
                />
                <StatCard
                    icon="⭐"
                    label="Top Mover"
                    value={summary?.topMover ? summary.topMover.symbol : "--"}
                    helper={summary?.topMover ? formatPercent(summary.topMover.change_percent) : ""}
                    trend={summary?.topMover?.change_percent}
                />
            </div>

            <div className="stocks-section">
                <div className="section-header-custom">
                    <div>
                        <h2 className="section-title">Top Gainers</h2>
                        <p className="section-subtitle">Stocks with biggest gains today. Click to trade.</p>
                    </div>
                </div>
                {loading ? (
                    <div className="empty-state">Loading market data...</div>
                ) : (
                    <StockTable stocks={analysis?.topMovers || []} onStockClick={handleStockClick} />
                )}
            </div>

            <div className="stocks-section">
                <div className="section-header-custom">
                    <div>
                        <h2 className="section-title">Top Losers</h2>
                        <p className="section-subtitle">Stocks with biggest declines today. Click to trade.</p>
                    </div>
                </div>
                {loading ? (
                    <div className="empty-state">Loading market data...</div>
                ) : (
                    <StockTable stocks={analysis?.topLosers || []} onStockClick={handleStockClick} />
                )}
            </div>

            <StockDetailModal 
                stock={selectedStock} 
                onClose={() => setShowModal(false)}
                isOpen={showModal}
            />
        </>
    );
}
