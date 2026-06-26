import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import ExpenseFilters from '../components/expenses/ExpenseFilters'
import ExpenseList from '../components/expenses/ExpenseList'
import ExpenseCharts from '../components/expenses/ExpenseCharts'
import PageHero from '../components/PageHero'
import { supabase } from '../lib/supabaseClient'
import { getUserTrips } from '../services/tripService'
import {
    getExpenseCategories,
    getOverallPersonalStats,
    getUserRelatedExpenses,
    getUserRelatedSettlements,
} from '../services/expenseService'
import {
    PERSONAL_EXPENSE_FILTERS,
    applyExpenseFilters,
    getExpenseCategoryTotals,
    handleExpenseFilterChange,
} from '../utils/expenseFilters'
import '../styles/pages/expenses-page.css'

function PersonalExpensesPage() {
    const navigate = useNavigate()

    const [session, setSession] = useState(null)
    const [expenses, setExpenses] = useState([])
    const [settlements, setSettlements] = useState([])
    const [trips, setTrips] = useState([])
    const [categories, setCategories] = useState([])

    const [loading, setLoading] = useState(true)
    const [showFilters, setShowFilters] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [filters, setFilters] = useState(PERSONAL_EXPENSE_FILTERS)

    const currentUserId = session?.user?.id || ''

    useEffect(() => {
        const init = async () => {
            try {
                const {
                    data: { session: currentSession },
                } = await supabase.auth.getSession()

                setSession(currentSession)

                if (!currentSession) {
                    navigate('/', { replace: true })
                    return
                }

                const [expensesData, settlementsData, tripsData, categoriesData] =
                    await Promise.all([
                        getUserRelatedExpenses(currentSession.user.id),
                        getUserRelatedSettlements(currentSession.user.id),
                        getUserTrips(currentSession.user.id),
                        getExpenseCategories(),
                    ])

                setExpenses(expensesData)
                setSettlements(settlementsData)
                setTrips(tripsData)
                setCategories(categoriesData)
            } catch (error) {
                console.log(error)
                setErrorMessage(error.message || 'Could not load expenses.')
            } finally {
                setLoading(false)
            }
        }

        init()
    }, [navigate])

    const payerOptions = useMemo(() => {
        const map = new Map()

        expenses.forEach((expense) => {
            const payer = expense.payer

            if (payer?.id && !map.has(payer.id)) {
                map.set(payer.id, {
                    id: payer.id,
                    full_name: payer.full_name,
                })
            }
        })

        return Array.from(map.values())
    }, [expenses])

    const filteredExpenses = useMemo(
        () => applyExpenseFilters(expenses, filters),
        [expenses, filters]
    )

    const filteredSettlements = useMemo(() => {
        if (!filters.trip_id) {
            return settlements
        }

        return settlements.filter((item) => item.trip_id === filters.trip_id)
    }, [settlements, filters.trip_id])

    const categoryTotals = useMemo(
        () => getExpenseCategoryTotals(filteredExpenses),
        [filteredExpenses]
    )

    const personalStats = useMemo(
        () =>
            getOverallPersonalStats(
                filteredExpenses,
                currentUserId,
                filteredSettlements
            ),
        [filteredExpenses, currentUserId, filteredSettlements]
    )

    const handleResetFilters = () => {
        setFilters(PERSONAL_EXPENSE_FILTERS)
    }

    if (loading) {
        return (
            <AppLayout>
                <p className="muted">Loading expenses...</p>
            </AppLayout>
        )
    }

    return (
        <AppLayout>
            <PageHero
                eyebrow="Personal expenses"
                title="My Expenses"
                subtitle="Track your spending across all trips and filter the overview by trip, category, and type."
            />

            {errorMessage ? (
                <p className="message message-error">{errorMessage}</p>
            ) : null}

            <section className="page-section">
                <div className="expense-list-toolbar">
                    <ExpenseFilters
                        filters={filters}
                        categories={categories}
                        payers={payerOptions}
                        trips={trips}
                        showTripFilter
                        isOpen={showFilters}
                        onToggle={() => setShowFilters((prev) => !prev)}
                        onChange={(e) => handleExpenseFilterChange(e, setFilters)}
                        onReset={handleResetFilters}
                    />
                </div>
            </section>

            <ExpenseCharts
                categoryTotals={categoryTotals}
                personalStats={personalStats}
                currency="RON"
                title="Your summary"
            />

            <section className="page-section">
                <div className="expense-list-header">
                    <h2 className="section-title-text">All expenses</h2>
                    <span className="count-pill">{filteredExpenses.length}</span>
                </div>

                <ExpenseList
                    expenses={filteredExpenses}
                    currency="RON"
                    hideHeader
                />
            </section>
        </AppLayout>
    )
}

export default PersonalExpensesPage