import { formatMoney, getInitials } from '../../utils/expenseUi'

function ExpenseCard({ expense, currency, onEdit, onDelete }) {
    const participantCount = expense.participants?.length || 0
    const payerName = expense.payer?.full_name || 'Unknown user'
    const categoryName = expense.category?.name || 'Other'
    const hasAttachment = !!expense.attachment
    const isGroupExpense = expense.expense_kind === 'group'

    return (
        <article className="expense-row card hover-soft">
            <div className="expense-row-main">
                <div className="expense-row-top">
                    <div className="expense-row-title-wrap">
                        <h3 className="card-title-text expense-row-title">
                            {expense.title}
                        </h3>

                        <div className="expense-card-badges compact">
                            <span className="expense-badge expense-badge-category">
                                {categoryName}
                            </span>

                            <span
                                className={`expense-badge ${isGroupExpense
                                    ? 'expense-badge-group'
                                    : 'expense-badge-individual'
                                    }`}
                            >
                                {isGroupExpense ? 'Group' : 'Individual'}
                            </span>

                            {isGroupExpense ? (
                                <span className="expense-badge expense-badge-split">
                                    {expense.split_type === 'manual'
                                        ? 'Manual split'
                                        : 'Equal split'}
                                </span>
                            ) : null}
                        </div>
                    </div>

                    <div className="expense-row-amount">
                        {formatMoney(expense.amount_total, currency)}
                    </div>
                </div>

                <div className="expense-row-meta">
                    <div className="expense-row-meta-item">
                        <span className="members-avatar members-avatar-sm">
                            {getInitials(payerName)}
                        </span>
                        <span>Paid by {payerName}</span>
                    </div>

                    <div className="expense-row-meta-item">{expense.expense_date}</div>

                    <div className="expense-row-meta-item">
                        {participantCount} participants
                    </div>

                    {expense.trip?.title ? (
                        <div className="expense-row-meta-item">
                            <span className="expense-inline-trip">
                                Trip: {expense.trip.title}
                            </span>
                        </div>
                    ) : null}

                    {hasAttachment ? (
                        <a
                            href={expense.attachment.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="expense-inline-link"
                        >
                            Attachment
                        </a>
                    ) : null}
                </div>

                {expense.notes ? (
                    <p className="expense-row-notes">{expense.notes}</p>
                ) : null}
            </div>

            {onEdit || onDelete ? (
                <div className="expense-row-actions">
                    {onEdit ? (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => onEdit(expense)}
                        >
                            Edit
                        </button>
                    ) : null}

                    {onDelete ? (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => onDelete(expense)}
                        >
                            Delete
                        </button>
                    ) : null}
                </div>
            ) : null}
        </article>
    )
}

export default ExpenseCard