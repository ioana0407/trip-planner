import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import ExpenseFormModal from '../components/expenses/ExpenseFormModal'
import ExpenseList from '../components/expenses/ExpenseList'
import ExpenseStats from '../components/expenses/ExpenseStats'
import ExpenseCharts from '../components/expenses/ExpenseCharts'
import SettlementSummary from '../components/expenses/SettlementSummary'
import ExpenseFilters from '../components/expenses/ExpenseFilters'
import PageHero from '../components/PageHero'
import '../styles/pages/expenses-page.css'
import { supabase } from '../lib/supabaseClient'
import {
    buildExpenseFormInitialValues,
    buildExpensePayloadFromForm,
    createExpense,
    createSettlement,
    deleteExpense,
    getExpenseCategories,
    getExpenseStats,
    getSettlementSummary,
    getPersonalTripStats,
    getTripExpenses,
    getTripSettlements,
    updateExpense,
} from '../services/expenseService'
import { getTripById, getTripMembers } from '../services/tripService'
import {
    TRIP_EXPENSE_FILTERS,
    applyExpenseFilters,
    handleExpenseFilterChange,
} from '../utils/expenseFilters'

function TripExpensesPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [session, setSession] = useState(null)
    const [trip, setTrip] = useState(null)
    const [members, setMembers] = useState([])
    const [expenses, setExpenses] = useState([])
    const [settlements, setSettlements] = useState([])
    const [categories, setCategories] = useState([])

    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [successMessage, setSuccessMessage] = useState('')
    const [showExpenseModal, setShowExpenseModal] = useState(false)
    const [editingExpense, setEditingExpense] = useState(null)
    const [showFilters, setShowFilters] = useState(false)
    const [filters, setFilters] = useState(TRIP_EXPENSE_FILTERS)

    const currentUserId = session?.user?.id || ''

    const loadPageData = async () => {
        const [tripData, membersData, expensesData, categoriesData, settlementsData] =
            await Promise.all([
                getTripById(id),
                getTripMembers(id),
                getTripExpenses(id),
                getExpenseCategories(),
                getTripSettlements(id),
            ])

        setTrip(tripData)
        setMembers(membersData)
        setExpenses(expensesData)
        setCategories(categoriesData)
        setSettlements(settlementsData)
    }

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

                await loadPageData()
            } catch (error) {
                console.log(error)
                setErrorMessage(error.message || 'Could not load trip expenses.')
            } finally {
                setLoading(false)
            }
        }

        init()
    }, [id, navigate])

    const stats = useMemo(() => getExpenseStats(expenses, members), [expenses, members])

    const settlement = useMemo(
        () => getSettlementSummary(expenses, members, settlements),
        [expenses, members, settlements]
    )

    const personalTripStats = useMemo(
        () => getPersonalTripStats(expenses, currentUserId, settlements),
        [expenses, currentUserId, settlements]
    )

    const filteredExpenses = useMemo(
        () => applyExpenseFilters(expenses, filters),
        [expenses, filters]
    )

    const payerOptions = useMemo(() => {
        return members.map((member) => {
            const profile = member.profiles || member.profile || member

            return {
                id: profile?.id || member.user_id,
                full_name: profile?.full_name || 'Unknown user',
            }
        })
    }, [members])

    const openCreateModal = () => {
        setEditingExpense(null)
        setErrorMessage('')
        setSuccessMessage('')
        setShowExpenseModal(true)
    }

    const openEditModal = (expense) => {
        setEditingExpense(expense)
        setErrorMessage('')
        setSuccessMessage('')
        setShowExpenseModal(true)
    }

    const closeExpenseModal = () => {
        setShowExpenseModal(false)
        setEditingExpense(null)
    }

    const handleResetFilters = () => {
        setFilters(TRIP_EXPENSE_FILTERS)
    }

    const handleMarkSettlement = async (item) => {
        setErrorMessage('')
        setSuccessMessage('')

        try {
            await createSettlement({
                trip_id: id,
                from_profile_id: item.from_profile_id,
                to_profile_id: item.to_profile_id,
                amount: item.amount,
                settled_by: currentUserId,
            })

            await loadPageData()
            setSuccessMessage('Settlement marked as completed.')
        } catch (error) {
            console.log(error)
            setErrorMessage(error.message || 'Could not mark settlement.')
        }
    }

    const handleSubmitExpense = async (formData) => {
        setErrorMessage('')
        setSuccessMessage('')

        try {
            const payload = buildExpensePayloadFromForm(formData)

            if (editingExpense) {
                await updateExpense(editingExpense.expense_id, {
                    expenseData: payload.expenseData,
                    participants: payload.participants,
                    newAttachmentFile: payload.attachmentFile,
                    removeExistingAttachment: payload.removeExistingAttachment,
                })

                setSuccessMessage('Expense updated successfully.')
            } else {
                await createExpense({
                    expenseData: payload.expenseData,
                    participants: payload.participants,
                    attachmentFile: payload.attachmentFile,
                })

                setSuccessMessage('Expense added successfully.')
            }

            await loadPageData()
            closeExpenseModal()
        } catch (error) {
            console.log(error)
            setErrorMessage(error.message || 'Could not save expense.')
        }
    }

    const handleDeleteExpense = async (expense) => {
        const confirmed = window.confirm('Delete this expense?')

        if (!confirmed) {
            return
        }

        setErrorMessage('')
        setSuccessMessage('')

        try {
            await deleteExpense(expense)
            await loadPageData()
            setSuccessMessage('Expense deleted successfully.')
        } catch (error) {
            console.log(error)
            setErrorMessage(error.message || 'Could not delete expense.')
        }
    }

    if (loading) {
        return (
            <AppLayout>
                <p className="muted">Loading expenses...</p>
            </AppLayout>
        )
    }

    if (!trip) {
        return (
            <AppLayout>
                <p className="muted">Trip does not exist.</p>
            </AppLayout>
        )
    }

    return (
        <AppLayout>
            <PageHero
                eyebrow="Trip expenses"
                title={trip.title}
                subtitle={`Track shared costs, personal spending, and balances for ${trip.destination}.`}
                secondaryActionLabel="Back to trip"
                onSecondaryAction={() => navigate(`/trip/${id}`)}
                primaryActionLabel="Add expense"
                onPrimaryAction={openCreateModal}
            />

            {errorMessage ? (
                <p className="message message-error">{errorMessage}</p>
            ) : null}

            {successMessage ? (
                <p className="message message-success">{successMessage}</p>
            ) : null}

            <ExpenseStats stats={stats} currency="RON" />

            <ExpenseCharts
                categoryTotals={stats.categoryTotals}
                personalStats={personalTripStats}
                currency="RON"
                title="Your trip summary"
            />

            <SettlementSummary
                settlement={settlement}
                currency="RON"
                onMarkSettled={handleMarkSettlement}
            />

            <section className="page-section">
                <div className="expense-list-header">
                    <h2 className="section-title-text">All expenses</h2>
                    <span className="count-pill">{filteredExpenses.length}</span>
                </div>

                <div className="expense-list-toolbar">
                    <ExpenseFilters
                        filters={filters}
                        categories={categories}
                        payers={payerOptions}
                        isOpen={showFilters}
                        onToggle={() => setShowFilters((prev) => !prev)}
                        onChange={(e) => handleExpenseFilterChange(e, setFilters)}
                        onReset={handleResetFilters}
                    />
                </div>

                <ExpenseList
                    expenses={filteredExpenses}
                    currency="RON"
                    onEdit={openEditModal}
                    onDelete={handleDeleteExpense}
                    hideHeader
                />
            </section>

            <ExpenseFormModal
                isOpen={showExpenseModal}
                members={members}
                expense={editingExpense}
                initialValues={buildExpenseFormInitialValues({
                    tripId: id,
                    currentUserId,
                    expense: editingExpense,
                })}
                onClose={closeExpenseModal}
                onSubmit={handleSubmitExpense}
            />
        </AppLayout>
    )
}

export default TripExpensesPage