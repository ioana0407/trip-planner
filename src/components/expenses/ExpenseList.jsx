import ExpenseCard from './ExpenseCard'

function ExpenseList({
    expenses,
    onEdit,
    onDelete,
    currency,
    hideHeader = false,
}) {
    if (!expenses.length) {
        return (
            <div className="expense-list-empty-wrap">
                <div className="card expense-empty-card">
                    <h3 className="card-title-text">No expenses yet</h3>
                    <p className="text-card-soft">
                        Add your first expense to start tracking shared costs,
                        personal spending, and balances for this trip.
                    </p>
                </div>
            </div>
        )
    }

    return (
        <>
            {!hideHeader ? (
                <div className="expense-list-header">
                    <h2 className="section-title-text">All expenses</h2>
                    <span className="count-pill">{expenses.length}</span>
                </div>
            ) : null}

            <div className="expense-list">
                {expenses.map((expense) => (
                    <ExpenseCard
                        key={expense.expense_id}
                        expense={expense}
                        currency={currency}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />
                ))}
            </div>
        </>
    )
}

export default ExpenseList