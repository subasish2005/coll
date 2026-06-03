import { useState } from "react";
import PriceTickerWidget from "../components/PriceTickerWidget";
import MarketHeatmap from "../components/MarketHeatmap";
import AdvancedOrderBook from "../components/AdvancedOrderBook";

export default function CryptoMarketPage() {
    const [selectedSymbol, setSelectedSymbol] = useState("BTCUSDT");
    const [expandedSection, setExpandedSection] = useState(null);

    const toggleSection = (section) => {
        setExpandedSection(expandedSection === section ? null : section);
    };

    return (
        <>
            {/* Enhanced Hero Header */}
            <div className="crypto-header-enhanced">
                <div className="header-content">
                    <div className="header-text">
                        <h1>Crypto Market Terminal</h1>
                        <p className="subtitle">Real-time Binance data • Professional trading interface</p>
                    </div>
                    <div className="header-badge">
                        <span className="pulse"></span>
                        Live Market Data
                    </div>
                </div>
            </div>

            {/* Price Ticker */}
            <PriceTickerWidget />

            {/* Market Overview Section */}
            <section className="market-section">
                <div className="section-header">
                    <div>
                        <h2>Market Heatmap</h2>
                        <p className="section-subtitle">Click any cryptocurrency to view advanced order book</p>
                    </div>
                    <div className="section-controls">
                        <span className="stat-badge">20 Assets</span>
                        <span className="stat-badge active">Live</span>
                    </div>
                </div>

                <MarketHeatmap 
                    onCoinSelect={(symbol) => setSelectedSymbol(symbol)}
                    limit={20}
                />
            </section>

            {/* Order Book Section */}
            <section className="market-section">
                <div className="section-header">
                    <div>
                        <h2>Order Book Depth</h2>
                        <p className="section-subtitle">Real Binance liquidity • Bid-Ask spread visualization</p>
                    </div>
                    <div className="section-controls">
                        <span className="symbol-badge">{selectedSymbol.replace('USDT', '')}</span>
                    </div>
                </div>

                <AdvancedOrderBook symbol={selectedSymbol} />
            </section>

            {/* Trading Guide */}
            <section className="market-section collapsible" onClick={() => toggleSection('trading')}>
                <div className="section-header interactive">
                    <div>
                        <h2>📖 Trading Guide</h2>
                        <p className="section-subtitle">Step-by-step instructions for trading</p>
                    </div>
                    <span className={`toggle-icon ${expandedSection === 'trading' ? 'open' : ''}`}>▼</span>
                </div>

                {expandedSection === 'trading' && (
                    <div className="section-content">
                        <div className="guide-grid">
                            <div className="guide-card">
                                <div className="card-number">1</div>
                                <h3>Select Asset</h3>
                                <p>Click on any cryptocurrency tile in the heatmap above to select it for trading</p>
                            </div>
                            <div className="guide-card">
                                <div className="card-number">2</div>
                                <h3>Analyze Liquidity</h3>
                                <p>View real Binance order book depth and understand bid-ask spread dynamics</p>
                            </div>
                            <div className="guide-card">
                                <div className="card-number">3</div>
                                <h3>Place Order</h3>
                                <p>Navigate to Portfolio tab and execute buy/sell orders at your chosen price</p>
                            </div>
                            <div className="guide-card">
                                <div className="card-number">4</div>
                                <h3>Track Orders</h3>
                                <p>Monitor your orders in real-time and manage your positions efficiently</p>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* Data Information */}
            <section className="market-section collapsible" onClick={() => toggleSection('data')}>
                <div className="section-header interactive">
                    <div>
                        <h2>📊 Data Information</h2>
                        <p className="section-subtitle">Understanding the market data feeds</p>
                    </div>
                    <span className={`toggle-icon ${expandedSection === 'data' ? 'open' : ''}`}>▼</span>
                </div>

                {expandedSection === 'data' && (
                    <div className="section-content">
                        <div className="info-box">
                            <p>All cryptocurrency prices and order books are sourced directly from <strong>Binance Public API</strong>, the world's largest cryptocurrency exchange by trading volume. Our data infrastructure refreshes every 2-5 seconds, giving you near-real-time market insights.</p>
                        </div>
                        <div className="stats-grid">
                            <div className="stat-item">
                                <div className="stat-icon">🌐</div>
                                <div className="label">Data Source</div>
                                <div className="value">Binance Public API</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-icon">⚡</div>
                                <div className="label">Update Frequency</div>
                                <div className="value">2-5 seconds</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-icon">💎</div>
                                <div className="label">Supported Pairs</div>
                                <div className="value">15+ cryptos</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-icon">📈</div>
                                <div className="label">Liquidity Depth</div>
                                <div className="value">Top 20 levels</div>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* Key Features */}
            <section className="market-section features-section">
                <h2>Key Features</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">📊</div>
                        <h3>Heatmap View</h3>
                        <p>Color-coded performance grid showing bullish (green) and bearish (red) assets</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">🔢</div>
                        <h3>Depth Chart</h3>
                        <p>Visualize order book depth with volume percentages and bid-ask spread</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">⚡</div>
                        <h3>Live Ticker</h3>
                        <p>Continuous price updates with instant percentage change indicators</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">🔄</div>
                        <h3>Real-Time Sync</h3>
                        <p>Order matching engine with automatic execution and trade history</p>
                    </div>
                </div>
            </section>
        </>
    );
}
