export default function StatCard({ icon, label, value, helper, trend }) {
    const isPositive = trend !== undefined && trend >= 0;
    const isNegative = trend !== undefined && trend < 0;

    return (
        <div className={`stat-card-enhanced ${isPositive ? 'positive-trend' : ''} ${isNegative ? 'negative-trend' : ''}`}>
            <div className="stat-card-header">
                <div className="stat-icon">{icon}</div>
                {isPositive && <span className="trend-badge up">↑</span>}
                {isNegative && <span className="trend-badge down">↓</span>}
            </div>
            <div className="stat-label-enhanced">{label}</div>
            <div className="stat-value-enhanced">{value}</div>
            {helper ? <div className="stat-helper-enhanced">{helper}</div> : null}
        </div>
    );
}
