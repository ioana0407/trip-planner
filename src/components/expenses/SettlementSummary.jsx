import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

function SettlementSummary({ settlement, currency, onMarkSettled }) {
    const [showHistory, setShowHistory] = useState(false)

    const pendingItems = settlement?.settlements || []
    const settledHistory = settlement?.settledHistory || []

    return (
        <section className="page-section">
            <div className="settlement-header">
                <h2 className="section-title-text">Who owes whom</h2>
            </div>

            <div className="settlement-list">
                {!pendingItems.length ? (
                    <div className="card settlement-empty-card">
                        <h3 className="card-title-text">Everything is settled</h3>
                        <p className="text-card-soft">
                            There are no remaining balances to settle right now.
                        </p>
                    </div>
                ) : (
                    pendingItems.map((item, index) => (
                        <div
                            key={`${item.from_profile_id}-${item.to_profile_id}-${index}`}
                            className="card settlement-card"
                        >
                            <div className="settlement-card-main">
                                <p className="card-title-text settlement-title">
                                    {item.from_name} owes {item.to_name}
                                </p>

                                <p className="settlement-amount">
                                    {item.amount.toFixed(2)} {currency}
                                </p>

                                {item.already_settled_amount > 0 ? (
                                    <p className="settlement-note">
                                        Already settled before:{' '}
                                        {item.already_settled_amount.toFixed(2)}{' '}
                                        {currency}
                                    </p>
                                ) : null}
                            </div>

                            <div className="settlement-card-actions">
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => onMarkSettled(item)}
                                >
                                    Mark as settled
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {settledHistory.length ? (
                <div className="settlement-history-block">
                    <button
                        type="button"
                        className="settlement-history-toggle card"
                        onClick={() => setShowHistory((prev) => !prev)}
                    >
                        <div className="settlement-history-toggle-left">
                            <h3 className="card-title-text settlement-history-title">
                                Settled history
                            </h3>
                            <span className="count-pill">{settledHistory.length}</span>
                        </div>

                        <div className="settlement-history-toggle-right">
                            {showHistory ? (
                                <ChevronUp size={18} />
                            ) : (
                                <ChevronDown size={18} />
                            )}
                        </div>
                    </button>

                    {showHistory ? (
                        <div className="settlement-history-list">
                            {settledHistory.map((item) => (
                                <div
                                    key={item.settlement_id}
                                    className="card settlement-history-card"
                                >
                                    <div>
                                        <p className="settlement-history-line">
                                            {item.from_profile?.full_name || 'User'} paid{' '}
                                            {item.to_profile?.full_name || 'User'}
                                        </p>
                                        <p className="settlement-history-meta">
                                            {item.amount.toFixed(2)} {currency} •{' '}
                                            {new Date(
                                                item.settled_at
                                            ).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : null}
                </div>
            ) : null}
        </section>
    )
}

export default SettlementSummary