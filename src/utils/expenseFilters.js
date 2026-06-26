export const PERSONAL_EXPENSE_FILTERS = {
    search: '',
    category: '',
    payer: '',
    expense_kind: '',
    trip_id: '',
    sort: 'newest',
}

export const TRIP_EXPENSE_FILTERS = {
    search: '',
    category: '',
    payer: '',
    expense_kind: '',
    sort: 'newest',
}

export function handleExpenseFilterChange(event, setFilters) {
    const { name, value } = event.target

    setFilters((prev) => ({
        ...prev,
        [name]: value,
    }))
}

export function applyExpenseFilters(expenses, filters) {
    let next = [...expenses]

    if (filters.search.trim()) {
        const query = filters.search.trim().toLowerCase()
        next = next.filter((expense) =>
            expense.title?.toLowerCase().includes(query)
        )
    }

    if (filters.category) {
        next = next.filter((expense) => expense.category_id === filters.category)
    }

    if (filters.payer) {
        next = next.filter((expense) => expense.paid_by === filters.payer)
    }

    if (filters.expense_kind) {
        next = next.filter(
            (expense) => expense.expense_kind === filters.expense_kind
        )
    }

    if (filters.trip_id) {
        next = next.filter((expense) => expense.trip_id === filters.trip_id)
    }

    switch (filters.sort) {
        case 'oldest':
            next.sort(
                (a, b) => new Date(a.expense_date) - new Date(b.expense_date)
            )
            break
        case 'highest':
            next.sort((a, b) => Number(b.amount_total) - Number(a.amount_total))
            break
        case 'lowest':
            next.sort((a, b) => Number(a.amount_total) - Number(b.amount_total))
            break
        case 'title_asc':
            next.sort((a, b) => a.title.localeCompare(b.title))
            break
        case 'title_desc':
            next.sort((a, b) => b.title.localeCompare(a.title))
            break
        case 'newest':
        default:
            next.sort(
                (a, b) => new Date(b.expense_date) - new Date(a.expense_date)
            )
            break
    }

    return next
}

export function getExpenseCategoryTotals(expenses) {
    const map = new Map()

    expenses.forEach((expense) => {
        const name = expense.category?.name || 'Other'
        map.set(name, (map.get(name) || 0) + Number(expense.amount_total || 0))
    })

    return Array.from(map.entries()).map(([name, total]) => ({
        name,
        total,
    }))
}