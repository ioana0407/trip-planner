function ExpenseStats({ stats, currency }) {
    return (
        <section className="page-section">
            <h2 className="section-title-text">Overview</h2>

            <div className="expenses-stats-grid">
                <div className="card stat-card expense-stat-card">
                    <span className="stat-label">Total spent</span>
                    <span className="stat-value expense-stat-value">
                        {stats.totalSpent.toFixed(2)} {currency}
                    </span>
                </div>

                <div className="card stat-card expense-stat-card">
                    <span className="stat-label">Expenses</span>
                    <span className="stat-value expense-stat-value">
                        {stats.totalExpenses}
                    </span>
                </div>

                <div className="card stat-card expense-stat-card">
                    <span className="stat-label">Top spender</span>
                    <span className="stat-value expense-stat-value expense-stat-value-text">
                        {stats.topSpender?.full_name || '—'}
                    </span>
                </div>

                <div className="card stat-card expense-stat-card">
                    <span className="stat-label">Biggest expense</span>
                    <span className="stat-value expense-stat-value expense-stat-value-text">
                        {stats.biggestExpense
                            ? `${Number(stats.biggestExpense.amount_total).toFixed(2)} ${currency}`
                            : '—'}
                    </span>
                </div>
            </div>
        </section>
    )
}

export default ExpenseStats