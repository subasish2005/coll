import { useEffect, useState } from "react";
import { getMarketAnalysis, getPortfolio, getStocks } from "../api/client";
import StatCard from "../components/StatCard";
import StockTable from "../components/StockTable";
import StockDetailModal from "../components/StockDetailModal";

const formatMoney = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return "--";
    }
    return number.toLocaleString("en-US", { style: "currency", currency: "USD" });
};

const formatPercent = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return "--";
    }
    const sign = number >= 0 ? "+" : "";
    return `${sign}${number.toFixed(2)}%`;
};

export default function DashboardPage() {
    const [portfolio, setPortfolio] = useState(null);
    const [stocks, setStocks] = useState([]);
    const [analysis, setAnalysis] = useState(null);
    const [error, setError] = useState("");
    const [selectedStock, setSelectedStock] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const [portfolioData, stocksData, analysisData] = await Promise.all([
                    getPortfolio(),
                    getStocks(),
                    getMarketAnalysis()
                ]);
                if (!active) {
                    return;
                }
                setPortfolio(portfolioData);
                setStocks(stocksData);
                setAnalysis(analysisData);
            } catch (err) {
                if (active) {
                    setError(err.message);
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

    const totalValue = portfolio?.totals?.totalValue;
    const dailyChange = portfolio?.totals?.dailyChange;
    const dailyChangePercent = portfolio?.totals?.dailyChangePercent;
    const marketStatus = analysis?.summary?.marketStatus || "--";
    const topMover = analysis?.summary?.topMover;

    return (
        <>
            <div className="dashboard-header">
                <div className="header-content">
                    <div>
                        <h1 className="header-title">Portfolio Dashboard</h1>
                        <p className="header-subtitle">Track your investments and market movement in real-time</p>
                    </div>
                    <div className="header-badge">
                        <span className="badge-dot"></span>
                        <span>Market Active</span>
                    </div>
                </div>
            </div>
            
            {error ? <div className="alert error-alert">{error}</div> : null}
            
            <div className="stats-grid">
                <StatCard 
                    icon="💼"
                    label="Portfolio Value" 
                    value={formatMoney(totalValue)} 
                    trend={dailyChangePercent}
                />
                <StatCard
                    icon="📈"
                    label="Daily Change"
                    value={formatMoney(dailyChange)}
                    helper={formatPercent(dailyChangePercent)}
                    trend={dailyChangePercent}
                />
                <StatCard 
                    icon="🎯"
                    label="Market Status" 
                    value={marketStatus} 
                />
                <StatCard
                    icon="⭐"
                    label="Top Mover"
                    value={topMover ? topMover.symbol : "--"}
                    helper={topMover ? formatPercent(topMover.change_percent) : ""}
                    trend={topMover?.change_percent}
                />
            </div>

            <div className="stocks-section">
                <div className="section-header-custom">
                    <div>
                        <h2 className="section-title">Top Stocks</h2>
                        <p className="section-subtitle">Live market prices. Click any stock to trade.</p>
                    </div>
                    <div className="section-badge">Top 6</div>
                </div>
                <StockTable stocks={stocks.slice(0, 6)} onStockClick={handleStockClick} />
            </div>

            <StockDetailModal 
                stock={selectedStock} 
                onClose={() => setShowModal(false)}
                isOpen={showModal}
            />
        </>
    );
}
