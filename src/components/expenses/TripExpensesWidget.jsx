import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { getPersonalTripStats } from '../../services/expenseService'
import { formatMoney } from '../../utils/expenseUi'

function TripExpensesWidget({ trip, expenses, settlements, currentUserId }) {
    const personalStats = useMemo(
        () => getPersonalTripStats(expenses, currentUserId, settlements),
        [expenses, currentUserId, settlements]
    )

    const totalSpent = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount_total || 0),
        0
    )

    const paid = Number(personalStats.paid || 0)
    const owed = Number(personalStats.owed || 0)
    const stillToPay = Number(personalStats.stillToPay || 0)

    const maxValue = Math.max(totalSpent, paid, owed, stillToPay, 1)

    return (
        <Link
            to={`/trip/${trip.trip_id}/expenses`}
            className="trip-card trip-dashboard-card card hover-lift dashboard-widget-rich"
        >
            <div className="trip-dashboard-card-header">
                <h4 className="card-title-text">Expenses</h4>
            </div>

            <div className="expense-widget-total">
                <span>Total spent</span>
                <strong>{formatMoney(totalSpent, 'RON')}</strong>
            </div>

            <div className="expense-widget-bars">
                <ExpenseMiniBar
                    label="Your share"
                    value={owed}
                    maxValue={maxValue}
                />
                <ExpenseMiniBar
                    label="Still to pay"
                    value={stillToPay}
                    maxValue={maxValue}
                />
            </div>

            <div className="dashboard-widget-footer-row">
                <span>{expenses.length} expenses</span>
                <strong>{formatMoney(stillToPay, 'RON')} due</strong>
            </div>
        </Link>
    )
}

function ExpenseMiniBar({ label, value, maxValue }) {
    const width = Math.min(Math.max((value / maxValue) * 100, 4), 100)

    return (
        <div className="expense-mini-bar-row">
            <div className="expense-mini-bar-top">
                <span>{label}</span>
                <strong>{formatMoney(value, 'RON')}</strong>
            </div>

            <div className="expense-mini-bar-track">
                <div
                    className="expense-mini-bar-fill"
                    style={{ width: `${width}%` }}
                />
            </div>
        </div>
    )
}

export default TripExpensesWidget