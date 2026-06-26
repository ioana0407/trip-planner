import { useEffect, useMemo, useState } from 'react'
import { getExpenseCategories } from '../../services/expenseService'
import { getInitials, formatAmount, getMemberProfile, getInitialManualShares } from '../../utils/expenseUi'

function ExpenseFormModal({
    isOpen,
    members,
    initialValues,
    expense,
    onClose,
    onSubmit,
}) {
    const [formData, setFormData] = useState(initialValues)
    const [categories, setCategories] = useState([])
    const [loadingCategories, setLoadingCategories] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        if (!isOpen) return
        setFormData(initialValues)
        setErrorMessage('')
    }, [isOpen, initialValues])

    useEffect(() => {
        const loadCategories = async () => {
            if (!isOpen) return

            try {
                setLoadingCategories(true)
                const data = await getExpenseCategories()
                setCategories(data)
            } catch (error) {
                console.log(error)
                setErrorMessage('Could not load expense categories.')
            } finally {
                setLoadingCategories(false)
            }
        }

        loadCategories()
    }, [isOpen])

    const memberOptions = useMemo(() => {
        return (members || []).map((member) => {
            const profile = getMemberProfile(member)

            return {
                id: profile?.id || member?.user_id,
                full_name: profile?.full_name || 'Unknown user',
                email: profile?.email || '',
            }
        })
    }, [members])

    const selectedParticipants = formData.selected_participants || []
    const isGroupExpense = formData.expense_kind === 'group'
    const isManualSplit = isGroupExpense && formData.split_type === 'manual'
    const existingAttachment = expense?.attachment || null

    const manualSharesTotal = useMemo(() => {
        if (!isManualSplit) return 0

        return selectedParticipants.reduce((sum, profileId) => {
            return sum + Number(formData.manual_shares?.[profileId] || 0)
        }, 0)
    }, [formData.manual_shares, isManualSplit, selectedParticipants])

    const amountDifference = useMemo(() => {
        if (!isManualSplit) return 0

        return (
            Math.round(
                ((Number(formData.amount_total || 0) - manualSharesTotal) +
                    Number.EPSILON) *
                100
            ) / 100
        )
    }, [formData.amount_total, isManualSplit, manualSharesTotal])

    if (!isOpen) return null

    const handleFieldChange = (e) => {
        const { name, value, files } = e.target

        if (name === 'attachment') {
            setFormData((prev) => ({
                ...prev,
                attachment: files?.[0] || null,
            }))
            return
        }

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleExpenseKindChange = (e) => {
        const value = e.target.value

        setFormData((prev) => {
            if (value === 'individual') {
                return {
                    ...prev,
                    expense_kind: 'individual',
                    split_type: 'manual',
                    selected_participants: prev.paid_by ? [prev.paid_by] : [],
                    manual_shares: prev.paid_by
                        ? { [prev.paid_by]: prev.amount_total || '' }
                        : {},
                }
            }

            const fallbackParticipants =
                prev.selected_participants?.length > 0
                    ? prev.selected_participants
                    : prev.paid_by
                        ? [prev.paid_by]
                        : []

            return {
                ...prev,
                expense_kind: 'group',
                split_type: 'equal',
                selected_participants: fallbackParticipants,
                manual_shares: {
                    ...getInitialManualShares(fallbackParticipants),
                    ...prev.manual_shares,
                },
            }
        })
    }

    const handlePaidByChange = (e) => {
        const value = e.target.value

        setFormData((prev) => {
            if (prev.expense_kind === 'individual') {
                return {
                    ...prev,
                    paid_by: value,
                    selected_participants: value ? [value] : [],
                    manual_shares: value
                        ? { [value]: prev.amount_total || '' }
                        : {},
                }
            }

            const alreadySelected = prev.selected_participants.includes(value)
            const nextSelectedParticipants = alreadySelected
                ? prev.selected_participants
                : value
                    ? [...prev.selected_participants, value]
                    : prev.selected_participants

            return {
                ...prev,
                paid_by: value,
                selected_participants: nextSelectedParticipants,
                manual_shares: {
                    ...getInitialManualShares(nextSelectedParticipants),
                    ...prev.manual_shares,
                },
            }
        })
    }

    const handleSplitTypeChange = (e) => {
        const value = e.target.value

        setFormData((prev) => ({
            ...prev,
            split_type: value,
            manual_shares: {
                ...getInitialManualShares(prev.selected_participants),
                ...prev.manual_shares,
            },
        }))
    }

    const handleParticipantToggle = (profileId) => {
        setFormData((prev) => {
            const isSelected = prev.selected_participants.includes(profileId)

            let nextParticipants

            if (isSelected) {
                if (profileId === prev.paid_by) {
                    return prev
                }

                nextParticipants = prev.selected_participants.filter(
                    (id) => id !== profileId
                )
            } else {
                nextParticipants = [...prev.selected_participants, profileId]
            }

            const nextManualShares = { ...prev.manual_shares }
            if (!isSelected && nextManualShares[profileId] === undefined) {
                nextManualShares[profileId] = ''
            }

            if (isSelected) {
                delete nextManualShares[profileId]
            }

            return {
                ...prev,
                selected_participants: nextParticipants,
                manual_shares: nextManualShares,
            }
        })
    }

    const handleManualShareChange = (profileId, value) => {
        setFormData((prev) => ({
            ...prev,
            manual_shares: {
                ...prev.manual_shares,
                [profileId]: value,
            },
        }))
    }

    const handleAmountChange = (e) => {
        const { value } = e.target

        setFormData((prev) => {
            if (prev.expense_kind === 'individual' && prev.paid_by) {
                return {
                    ...prev,
                    amount_total: value,
                    manual_shares: {
                        [prev.paid_by]: value,
                    },
                }
            }

            return {
                ...prev,
                amount_total: value,
            }
        })
    }

    const handleRemoveExistingAttachmentToggle = (e) => {
        const checked = e.target.checked

        setFormData((prev) => ({
            ...prev,
            remove_existing_attachment: checked,
        }))
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        setErrorMessage('')

        if (!formData.title.trim()) {
            setErrorMessage('Title is required.')
            return
        }

        if (!formData.amount_total || Number(formData.amount_total) <= 0) {
            setErrorMessage('Amount must be greater than 0.')
            return
        }

        if (!formData.expense_date) {
            setErrorMessage('Expense date is required.')
            return
        }

        if (!formData.paid_by) {
            setErrorMessage('Please select who paid.')
            return
        }

        if (formData.expense_kind === 'group') {
            if (!formData.selected_participants.length) {
                setErrorMessage('Select at least one participant.')
                return
            }

            if (!formData.selected_participants.includes(formData.paid_by)) {
                setErrorMessage('The payer must be included in the split.')
                return
            }

            if (formData.split_type === 'manual') {
                const total = selectedParticipants.reduce((sum, profileId) => {
                    return sum + Number(formData.manual_shares?.[profileId] || 0)
                }, 0)

                if (
                    Math.abs(
                        Math.round((total + Number.EPSILON) * 100) / 100 -
                        Math.round(
                            (Number(formData.amount_total) + Number.EPSILON) *
                            100
                        ) / 100
                    ) > 0.01
                ) {
                    setErrorMessage(
                        'Manual shares must add up to the total amount.'
                    )
                    return
                }
            }
        }

        onSubmit(formData)
    }

    return (
        <div className="modal-backdrop">
            <div className="modal-card expense-modal-card">
                <div className="modal-header">
                    <h2 className="modal-title">
                        {expense ? 'Edit expense' : 'Add expense'}
                    </h2>

                    <button
                        type="button"
                        className="icon-btn icon-btn-md icon-btn-glass"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        ×
                    </button>
                </div>

                {errorMessage ? (
                    <p className="message message-error">{errorMessage}</p>
                ) : null}

                <form className="form" onSubmit={handleSubmit}>
                    <div className="expense-form-grid">
                        <div className="field">
                            <label className="field-label" htmlFor="expense-title">
                                Title
                            </label>
                            <input
                                id="expense-title"
                                className="input"
                                type="text"
                                name="title"
                                placeholder="Dinner, hotel, taxi..."
                                value={formData.title}
                                onChange={handleFieldChange}
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="expense-amount">
                                Amount
                            </label>
                            <input
                                id="expense-amount"
                                className="input"
                                type="number"
                                name="amount_total"
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                value={formData.amount_total}
                                onChange={handleAmountChange}
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="expense-date">
                                Expense date
                            </label>
                            <input
                                id="expense-date"
                                className="input"
                                type="date"
                                name="expense_date"
                                value={formData.expense_date}
                                onChange={handleFieldChange}
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="expense-currency">
                                Currency
                            </label>
                            <input
                                id="expense-currency"
                                className="input"
                                type="text"
                                name="currency"
                                maxLength="3"
                                value={formData.currency}
                                onChange={handleFieldChange}
                                placeholder="RON"
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="expense-category">
                                Category
                            </label>
                            <select
                                id="expense-category"
                                className="input"
                                name="category_id"
                                value={formData.category_id}
                                onChange={handleFieldChange}
                                disabled={loadingCategories}
                            >
                                <option value="">Select category</option>
                                {categories.map((category) => (
                                    <option
                                        key={category.category_id}
                                        value={category.category_id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="expense-paid-by">
                                Paid by
                            </label>
                            <select
                                id="expense-paid-by"
                                className="input"
                                name="paid_by"
                                value={formData.paid_by}
                                onChange={handlePaidByChange}
                                required
                            >
                                <option value="">Select member</option>
                                {memberOptions.map((member) => (
                                    <option key={member.id} value={member.id}>
                                        {member.full_name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="field">
                        <label className="field-label">Expense type</label>

                        <div className="expense-toggle-row">
                            <label className="expense-toggle-option">
                                <input
                                    type="radio"
                                    name="expense_kind"
                                    value="group"
                                    checked={formData.expense_kind === 'group'}
                                    onChange={handleExpenseKindChange}
                                />
                                <span>Group expense</span>
                            </label>

                            <label className="expense-toggle-option">
                                <input
                                    type="radio"
                                    name="expense_kind"
                                    value="individual"
                                    checked={formData.expense_kind === 'individual'}
                                    onChange={handleExpenseKindChange}
                                />
                                <span>Individual expense</span>
                            </label>
                        </div>
                    </div>

                    {isGroupExpense ? (
                        <>
                            <div className="field">
                                <label className="field-label">Split type</label>

                                <div className="expense-toggle-row">
                                    <label className="expense-toggle-option">
                                        <input
                                            type="radio"
                                            name="split_type"
                                            value="equal"
                                            checked={formData.split_type === 'equal'}
                                            onChange={handleSplitTypeChange}
                                        />
                                        <span>Equal split</span>
                                    </label>

                                    <label className="expense-toggle-option">
                                        <input
                                            type="radio"
                                            name="split_type"
                                            value="manual"
                                            checked={formData.split_type === 'manual'}
                                            onChange={handleSplitTypeChange}
                                        />
                                        <span>Manual split</span>
                                    </label>
                                </div>
                            </div>

                            <div className="field">
                                <label className="field-label">Split between</label>

                                <div className="expense-members-grid">
                                    {memberOptions.map((member) => {
                                        const isSelected =
                                            selectedParticipants.includes(member.id)
                                        const isPayer = formData.paid_by === member.id

                                        return (
                                            <label
                                                key={member.id}
                                                className={`expense-member-option${isSelected ? ' selected' : ''
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() =>
                                                        handleParticipantToggle(
                                                            member.id
                                                        )
                                                    }
                                                />

                                                <span className="members-avatar">
                                                    {getInitials(member.full_name)}
                                                </span>

                                                <span className="expense-member-info">
                                                    <span className="expense-member-name">
                                                        {member.full_name}
                                                    </span>
                                                    <span className="expense-member-meta">
                                                        {isPayer
                                                            ? 'Payer'
                                                            : member.email}
                                                    </span>
                                                </span>
                                            </label>
                                        )
                                    })}
                                </div>
                            </div>

                            {isManualSplit ? (
                                <div className="field">
                                    <label className="field-label">
                                        Manual shares
                                    </label>

                                    <div className="expense-manual-list">
                                        {selectedParticipants.map((profileId) => {
                                            const member = memberOptions.find(
                                                (item) => item.id === profileId
                                            )

                                            if (!member) return null

                                            return (
                                                <div
                                                    key={profileId}
                                                    className="expense-manual-row"
                                                >
                                                    <div className="expense-manual-user">
                                                        <span className="members-avatar">
                                                            {getInitials(
                                                                member.full_name
                                                            )}
                                                        </span>

                                                        <div>
                                                            <p className="expense-manual-name">
                                                                {member.full_name}
                                                            </p>
                                                            <p className="expense-manual-meta">
                                                                {member.email}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <input
                                                        className="input expense-manual-input"
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        value={
                                                            formData.manual_shares?.[
                                                            profileId
                                                            ] || ''
                                                        }
                                                        onChange={(e) =>
                                                            handleManualShareChange(
                                                                profileId,
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>
                                            )
                                        })}
                                    </div>

                                    <div className="expense-manual-summary">
                                        <span>
                                            Assigned: {formatAmount(manualSharesTotal)}{' '}
                                            {formData.currency}
                                        </span>
                                        <span
                                            className={
                                                Math.abs(amountDifference) <= 0.01
                                                    ? 'expense-balance-ok'
                                                    : 'expense-balance-warning'
                                            }
                                        >
                                            Remaining:{' '}
                                            {formatAmount(amountDifference)}{' '}
                                            {formData.currency}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <div className="expense-note surface-soft">
                                    <p className="text-card-soft">
                                        The total amount will be split equally
                                        between all selected participants.
                                    </p>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="expense-note surface-soft">
                            <p className="text-card-soft">
                                This expense will only be counted in the payer’s
                                personal spending and will not create shared
                                balances.
                            </p>
                        </div>
                    )}

                    <div className="field">
                        <label className="field-label" htmlFor="expense-notes">
                            Notes
                        </label>
                        <textarea
                            id="expense-notes"
                            className="textarea"
                            name="notes"
                            placeholder="Optional notes..."
                            value={formData.notes}
                            onChange={handleFieldChange}
                        />
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="expense-attachment">
                            Attachment
                        </label>
                        <input
                            id="expense-attachment"
                            className="input"
                            type="file"
                            name="attachment"
                            accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                            onChange={handleFieldChange}
                        />

                        {existingAttachment ? (
                            <label className="expense-attachment-remove">
                                <input
                                    type="checkbox"
                                    checked={
                                        !!formData.remove_existing_attachment
                                    }
                                    onChange={
                                        handleRemoveExistingAttachmentToggle
                                    }
                                />
                                <span>
                                    Remove current attachment (
                                    {existingAttachment.file_name})
                                </span>
                            </label>
                        ) : null}

                        {formData.attachment ? (
                            <p className="text-soft">
                                Selected file: {formData.attachment.name}
                            </p>
                        ) : null}
                    </div>

                    <div className="page-actions page-actions-compact">
                        <button type="submit" className="btn btn-primary">
                            {expense ? 'Save changes' : 'Add expense'}
                        </button>

                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default ExpenseFormModal