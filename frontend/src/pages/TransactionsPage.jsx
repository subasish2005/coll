import { useEffect, useState } from "react";
import { getTransactions } from "../api/client";
import TransactionTable from "../components/TransactionTable";

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const data = await getTransactions();
                if (active) {
                    setTransactions(data || []);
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

    return (
        <>
            <div className="dashboard-header">
                <div className="header-content">
                    <div>
                        <h1 className="header-title">Transactions</h1>
                        <p className="header-subtitle">View your trading history and activity</p>
                    </div>
                </div>
            </div>

            {error ? <div className="error-alert">{error}</div> : null}

            <div className="stocks-section">
                <div className="section-header-custom">
                    <div>
                        <h2 className="section-title">Transaction History</h2>
                        <p className="section-subtitle">All your buy and sell transactions</p>
                    </div>
                </div>
                {loading ? (
                    <div className="empty-state">Loading transactions...</div>
                ) : (
                    <TransactionTable transactions={transactions} />
                )}
            </div>
        </>
    );
}
