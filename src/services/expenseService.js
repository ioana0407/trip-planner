import { supabase } from '../lib/supabaseClient'

const EXPENSE_SELECT = `
    expense_id,
    trip_id,
    paid_by,
    category_id,
    title,
    amount_total,
    currency,
    expense_date,
    expense_kind,
    split_type,
    notes,
    created_at,
    trips (
        trip_id,
        title,
        destination
    ),
    expense_categories (
        category_id,
        name
    ),
    profiles:paid_by (
        id,
        full_name,
        email
    ),
    expense_participants (
        id,
        expense_id,
        profile_id,
        share_amount,
        is_settled,
        created_at,
        profiles (
            id,
            full_name,
            email
        )
    ),
    expense_attachments (
        attachment_id,
        expense_id,
        uploaded_by,
        file_url,
        file_path,
        file_name,
        file_type,
        created_at
    )
`

const EXPENSE_SETTLEMENT_SELECT = `
    settlement_id,
    trip_id,
    from_profile_id,
    to_profile_id,
    amount,
    settled_at,
    settled_by,
    from_profile:from_profile_id (
        id,
        full_name,
        email
    ),
    to_profile:to_profile_id (
        id,
        full_name,
        email
    ),
    settled_by_profile:settled_by (
        id,
        full_name,
        email
    )
`

export async function getExpenseCategories() {
    const { data, error } = await supabase
        .from('expense_categories')
        .select('*')
        .order('name', { ascending: true })

    if (error) throw error

    return data || []
}

export async function getTripExpenses(tripId) {
    const { data, error } = await supabase
        .from('expenses')
        .select(EXPENSE_SELECT)
        .eq('trip_id', tripId)
        .order('expense_date', { ascending: false })
        .order('created_at', { ascending: false })

    if (error) throw error

    return (data || []).map(normalizeExpense)
}

export async function getExpenseById(expenseId) {
    const { data, error } = await supabase
        .from('expenses')
        .select(EXPENSE_SELECT)
        .eq('expense_id', expenseId)
        .single()

    if (error) throw error

    return normalizeExpense(data)
}

export async function getUserRelatedExpenses(userId) {
    const { data: memberRows, error: memberError } = await supabase
        .from('trip_members')
        .select('trip_id')
        .eq('user_id', userId)

    if (memberError) throw memberError

    const tripIds = [...new Set((memberRows || []).map((row) => row.trip_id))]

    if (!tripIds.length) return []

    const { data, error } = await supabase
        .from('expenses')
        .select(EXPENSE_SELECT)
        .in('trip_id', tripIds)
        .order('expense_date', { ascending: false })
        .order('created_at', { ascending: false })

    if (error) throw error

    return (data || []).map(normalizeExpense)
}

export async function getTripSettlements(tripId) {
    const { data, error } = await supabase
        .from('expense_settlements')
        .select(EXPENSE_SETTLEMENT_SELECT)
        .eq('trip_id', tripId)
        .order('settled_at', { ascending: false })

    if (error) throw error

    return (data || []).map((item) => ({
        ...item,
        amount: toAmount(item.amount),
    }))
}

export async function getUserRelatedSettlements(userId) {
    const { data, error } = await supabase
        .from('expense_settlements')
        .select(EXPENSE_SETTLEMENT_SELECT)
        .or(`from_profile_id.eq.${userId},to_profile_id.eq.${userId}`)
        .order('settled_at', { ascending: false })

    if (error) throw error

    return (data || []).map((item) => ({
        ...item,
        amount: toAmount(item.amount),
    }))
}

export async function createSettlement({
    trip_id,
    from_profile_id,
    to_profile_id,
    amount,
    settled_by,
}) {
    if (!trip_id) throw new Error('Trip is required.')

    if (!from_profile_id || !to_profile_id) {
        throw new Error('Settlement participants are required.')
    }

    if (from_profile_id === to_profile_id) {
        throw new Error('Settlement users must be different.')
    }

    const numericAmount = roundMoney(Number(amount))

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        throw new Error('Settlement amount must be greater than 0.')
    }

    if (!settled_by) throw new Error('Current user is required.')

    const { data, error } = await supabase
        .from('expense_settlements')
        .insert([
            {
                trip_id,
                from_profile_id,
                to_profile_id,
                amount: numericAmount,
                settled_by,
            },
        ])
        .select()
        .single()

    if (error) throw error

    return data
}

export async function createExpense({
    expenseData,
    participants,
    attachmentFile,
}) {
    validateExpenseInput({ expenseData, participants })
    const normalizedParticipants = buildNormalizedParticipants({
        amountTotal: expenseData.amount_total,
        expenseKind: expenseData.expense_kind,
        splitType: expenseData.split_type,
        participants,
    })
    const { data: insertedExpense, error: expenseError } = await supabase
        .from('expenses')
        .insert([expenseData])
        .select()
        .single()
    if (expenseError) throw expenseError
    const participantRows = normalizedParticipants.map((participant) => ({
        expense_id: insertedExpense.expense_id,
        profile_id: participant.profile_id,
        share_amount: participant.share_amount,
        is_settled: false,
    }))
    const { error: participantsError } = await supabase
        .from('expense_participants')
        .insert(participantRows)
    if (participantsError) {
        await rollbackExpense(insertedExpense.expense_id)
        throw participantsError
    }
    if (attachmentFile) {
        try {
            await uploadExpenseAttachment({
                tripId: insertedExpense.trip_id,
                expenseId: insertedExpense.expense_id,
                uploadedBy: insertedExpense.paid_by,
                file: attachmentFile,
            })
        } catch (error) {
            await rollbackExpense(insertedExpense.expense_id)
            throw error
        }
    }
    return getExpenseById(insertedExpense.expense_id)
}

export async function updateExpense(
    expenseId,
    {
        expenseData,
        participants,
        newAttachmentFile,
        removeExistingAttachment = false,
    }
) {
    validateExpenseInput({ expenseData, participants })

    const normalizedParticipants = buildNormalizedParticipants({
        amountTotal: expenseData.amount_total,
        expenseKind: expenseData.expense_kind,
        splitType: expenseData.split_type,
        participants,
    })

    const currentExpense = await getExpenseById(expenseId)

    const { error: updateExpenseError } = await supabase
        .from('expenses')
        .update(expenseData)
        .eq('expense_id', expenseId)

    if (updateExpenseError) throw updateExpenseError

    const { error: deleteParticipantsError } = await supabase
        .from('expense_participants')
        .delete()
        .eq('expense_id', expenseId)

    if (deleteParticipantsError) throw deleteParticipantsError

    const participantRows = normalizedParticipants.map((participant) => ({
        expense_id: expenseId,
        profile_id: participant.profile_id,
        share_amount: participant.share_amount,
        is_settled: false,
    }))

    const { error: insertParticipantsError } = await supabase
        .from('expense_participants')
        .insert(participantRows)

    if (insertParticipantsError) throw insertParticipantsError

    if (removeExistingAttachment && currentExpense.attachment) {
        await deleteExpenseAttachment(currentExpense.attachment)
    }

    if (newAttachmentFile) {
        if (currentExpense.attachment) {
            await deleteExpenseAttachment(currentExpense.attachment)
        }

        await uploadExpenseAttachment({
            tripId: expenseData.trip_id,
            expenseId,
            uploadedBy: expenseData.paid_by,
            file: newAttachmentFile,
        })
    }

    return getExpenseById(expenseId)
}

export async function deleteExpense(expense) {
    const attachment = expense?.attachment

    if (attachment?.file_path) {
        await deleteExpenseAttachment(attachment)
    }

    const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('expense_id', expense.expense_id)

    if (error) throw error
}

export async function uploadExpenseAttachment({
    tripId,
    expenseId,
    uploadedBy,
    file,
}) {
    validateAttachmentFile(file)

    const extension = getFileExtension(file.name)
    const sanitizedName = sanitizeFileName(file.name)
    const filePath = `${tripId}/${expenseId}/${Date.now()}-${sanitizedName}`

    const { error: uploadError } = await supabase.storage
        .from('expense-attachments')
        .upload(filePath, file, {
            upsert: false,
        })

    if (uploadError) throw uploadError

    const {
        data: { publicUrl },
    } = supabase.storage.from('expense-attachments').getPublicUrl(filePath)

    const fileType = file.type === 'application/pdf' ? 'pdf' : 'image'

    const { data, error } = await supabase
        .from('expense_attachments')
        .insert([
            {
                expense_id: expenseId,
                uploaded_by: uploadedBy,
                file_url: publicUrl,
                file_path: filePath,
                file_name: file.name || `attachment.${extension}`,
                file_type: fileType,
            },
        ])
        .select()
        .single()

    if (error) {
        await supabase.storage.from('expense-attachments').remove([filePath])
        throw error
    }

    return data
}

export async function deleteExpenseAttachment(attachment) {
    if (!attachment) return

    if (attachment.file_path) {
        const { error: storageError } = await supabase.storage
            .from('expense-attachments')
            .remove([attachment.file_path])

        if (storageError) throw storageError
    }

    const { error } = await supabase
        .from('expense_attachments')
        .delete()
        .eq('attachment_id', attachment.attachment_id)

    if (error) throw error
}

export function getExpenseStats(expenses, members = []) {
    const safeExpenses = Array.isArray(expenses) ? expenses : []
    const safeMembers = Array.isArray(members) ? members : []

    const totalSpent = safeExpenses.reduce(
        (sum, expense) => sum + toAmount(expense.amount_total),
        0
    )

    const totalExpenses = safeExpenses.length

    const categoryTotalsMap = new Map()
    const dailyTotalsMap = new Map()
    const paidByTotalsMap = new Map()
    const owedShareTotalsMap = new Map()

    safeExpenses.forEach((expense) => {
        const amount = toAmount(expense.amount_total)
        const categoryName = expense.category?.name || 'Other'
        const dateKey = expense.expense_date
        const paidById = expense.payer?.id || expense.paid_by

        categoryTotalsMap.set(
            categoryName,
            (categoryTotalsMap.get(categoryName) || 0) + amount
        )

        dailyTotalsMap.set(dateKey, (dailyTotalsMap.get(dateKey) || 0) + amount)

        if (paidById) {
            paidByTotalsMap.set(
                paidById,
                (paidByTotalsMap.get(paidById) || 0) + amount
            )
        }

        expense.participants.forEach((participant) => {
            const profileId = participant.profile_id
            owedShareTotalsMap.set(
                profileId,
                (owedShareTotalsMap.get(profileId) || 0) +
                toAmount(participant.share_amount)
            )
        })
    })

    const memberLookup = buildMemberLookup(safeMembers, safeExpenses)

    const categoryTotals = Array.from(categoryTotalsMap.entries())
        .map(([name, total]) => ({
            name,
            total: roundMoney(total),
        }))
        .sort((a, b) => b.total - a.total)

    const dailyTotals = Array.from(dailyTotalsMap.entries())
        .map(([date, total]) => ({
            date,
            total: roundMoney(total),
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date))

    const personalTotals = Array.from(memberLookup.entries())
        .map(([profileId, profile]) => {
            const paid = roundMoney(paidByTotalsMap.get(profileId) || 0)
            const owed = roundMoney(owedShareTotalsMap.get(profileId) || 0)

            return {
                profile_id: profileId,
                full_name: profile.full_name,
                email: profile.email,
                paid,
                owed,
                balance: roundMoney(paid - owed),
            }
        })
        .sort((a, b) => b.paid - a.paid)

    const topSpender =
        [...personalTotals].sort((a, b) => b.paid - a.paid)[0] || null

    const biggestExpense =
        [...safeExpenses].sort(
            (a, b) => toAmount(b.amount_total) - toAmount(a.amount_total)
        )[0] || null

    return {
        totalSpent: roundMoney(totalSpent),
        totalExpenses,
        categoryTotals,
        dailyTotals,
        personalTotals,
        topSpender,
        biggestExpense,
    }
}

export function getPersonalTripStats(expenses, currentUserId, settlements = []) {
    const safeExpenses = Array.isArray(expenses) ? expenses : []
    const safeSettlements = Array.isArray(settlements) ? settlements : []

    if (!currentUserId) {
        return {
            paid: 0,
            owed: 0,
            recoverable: 0,
            stillToPay: 0,
            barData: [],
        }
    }

    let paid = 0
    let owed = 0

    safeExpenses.forEach((expense) => {
        const payerId = expense.payer?.id || expense.paid_by

        if (payerId === currentUserId) {
            paid += toAmount(expense.amount_total)
        }

        expense.participants.forEach((participant) => {
            if (participant.profile_id === currentUserId) {
                owed += toAmount(participant.share_amount)
            }
        })
    })

    const settledToUser = safeSettlements
        .filter((item) => item.to_profile_id === currentUserId)
        .reduce((sum, item) => sum + toAmount(item.amount), 0)

    const settledFromUser = safeSettlements
        .filter((item) => item.from_profile_id === currentUserId)
        .reduce((sum, item) => sum + toAmount(item.amount), 0)

    const netBalance = roundMoney(paid - owed)

    const recoverable =
        netBalance > 0 ? Math.max(roundMoney(netBalance - settledToUser), 0) : 0

    const stillToPay =
        netBalance < 0 ? Math.max(roundMoney(Math.abs(netBalance) - settledFromUser), 0) : 0

    return {
        paid: roundMoney(paid),
        owed: roundMoney(owed),
        recoverable: roundMoney(recoverable),
        stillToPay: roundMoney(stillToPay),
        barData: [
            { name: 'Your share', value: roundMoney(owed) },
            { name: 'To receive', value: roundMoney(recoverable) },
            { name: 'To pay', value: roundMoney(stillToPay) },
        ],
    }
}

export function getOverallPersonalStats(expenses, userId, settlements = []) {
    const safeExpenses = Array.isArray(expenses) ? expenses : []
    const safeSettlements = Array.isArray(settlements) ? settlements : []

    let paid = 0
    let owed = 0
    const tripIds = new Set()

    safeExpenses.forEach((expense) => {
        if (expense.trip_id) {
            tripIds.add(expense.trip_id)
        }

        const payerId = expense.payer?.id || expense.paid_by

        if (payerId === userId) {
            paid += toAmount(expense.amount_total)
        }

        expense.participants.forEach((participant) => {
            if (participant.profile_id === userId) {
                owed += toAmount(participant.share_amount)
            }
        })
    })

    const settledToUser = safeSettlements
        .filter((item) => item.to_profile_id === userId)
        .reduce((sum, item) => sum + toAmount(item.amount), 0)

    const settledFromUser = safeSettlements
        .filter((item) => item.from_profile_id === userId)
        .reduce((sum, item) => sum + toAmount(item.amount), 0)

    const netBalance = roundMoney(paid - owed)

    const recoverable =
        netBalance > 0 ? Math.max(roundMoney(netBalance - settledToUser), 0) : 0

    const stillToPay =
        netBalance < 0 ? Math.max(roundMoney(Math.abs(netBalance) - settledFromUser), 0) : 0

    return {
        paid: roundMoney(paid),
        owed: roundMoney(owed),
        recoverable: roundMoney(recoverable),
        stillToPay: roundMoney(stillToPay),
        tripsInvolved: tripIds.size,
        barData: [
            { name: 'Your share', value: roundMoney(owed) },
            { name: 'Still to receive', value: roundMoney(recoverable) },
            { name: 'Still to pay', value: roundMoney(stillToPay) },
        ],
    }
}

export function getSettlementSummary(expenses, members = [], settlements = []) {
    const safeExpenses = Array.isArray(expenses) ? expenses : []
    const safeSettlements = Array.isArray(settlements) ? settlements : []
    const memberLookup = buildMemberLookup(members, safeExpenses)

    const paidMap = new Map()
    const owedMap = new Map()

    safeExpenses.forEach((expense) => {
        if (expense.expense_kind !== 'group') return

        const payerId = expense.payer?.id || expense.paid_by
        const amountPaid = toAmount(expense.amount_total)

        if (payerId) {
            paidMap.set(payerId, (paidMap.get(payerId) || 0) + amountPaid)
        }

        expense.participants.forEach((participant) => {
            const profileId = participant.profile_id
            const shareAmount = toAmount(participant.share_amount)

            owedMap.set(profileId, (owedMap.get(profileId) || 0) + shareAmount)
        })
    })

    const balances = Array.from(memberLookup.entries()).map(
        ([profileId, profile]) => {
            const paid = paidMap.get(profileId) || 0
            const owed = owedMap.get(profileId) || 0
            return {
                profile_id: profileId,
                full_name: profile.full_name,
                email: profile.email,
                balance: roundMoney(paid - owed),
            }
        }
    )
    const creditors = balances
        .filter((item) => item.balance > 0.009)
        .map((item) => ({ ...item, amount: item.balance }))
        .sort((a, b) => b.amount - a.amount)

    const debtors = balances
        .filter((item) => item.balance < -0.009)
        .map((item) => ({ ...item, amount: Math.abs(item.balance) }))
        .sort((a, b) => b.amount - a.amount)

    const settlementsSummary = safeSettlements.map((item) => ({
        ...item,
        amount: roundMoney(item.amount),
    }))
    const settlementsMap = new Map()
    settlementsSummary.forEach((item) => {
        const key = `${item.from_profile_id}:${item.to_profile_id}`
        settlementsMap.set(
            key,
            roundMoney((settlementsMap.get(key) || 0) + toAmount(item.amount))
        )
    })
    
    const calculatedSettlements = []
    let creditorIndex = 0
    let debtorIndex = 0
    while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
        const creditor = creditors[creditorIndex]
        const debtor = debtors[debtorIndex]
        const theoreticalAmount = roundMoney(
            Math.min(creditor.amount, debtor.amount)
        )
        const key = `${debtor.profile_id}:${creditor.profile_id}`
        const alreadySettled = roundMoney(settlementsMap.get(key) || 0)
        const remainingAmount = roundMoney(theoreticalAmount - alreadySettled)
        if (remainingAmount > 0.009) {
            calculatedSettlements.push({
                from_profile_id: debtor.profile_id,
                from_name: debtor.full_name,
                to_profile_id: creditor.profile_id,
                to_name: creditor.full_name,
                amount: remainingAmount,
                already_settled_amount: alreadySettled,
            })
        }
        creditor.amount = roundMoney(creditor.amount - theoreticalAmount)
        debtor.amount = roundMoney(debtor.amount - theoreticalAmount)
        if (creditor.amount <= 0.009) creditorIndex += 1
        if (debtor.amount <= 0.009) debtorIndex += 1
    }
    return {
        balances: balances.sort((a, b) => b.balance - a.balance),
        settlements: calculatedSettlements,
        settledHistory: settlementsSummary,
    }
}


export function buildExpenseFormInitialValues({
    tripId,
    currentUserId,
    expense = null,
}) {
    if (expense) {
        return {
            title: expense.title || '',
            amount_total: String(expense.amount_total ?? ''),
            currency: expense.currency || 'RON',
            expense_date: expense.expense_date || '',
            category_id: expense.category_id || '',
            paid_by: expense.paid_by || currentUserId || '',
            expense_kind: expense.expense_kind || 'group',
            split_type: expense.split_type || 'equal',
            notes: expense.notes || '',
            trip_id: expense.trip_id || tripId,
            selected_participants:
                expense.participants?.map((participant) => participant.profile_id) ||
                [],
            manual_shares: expense.participants?.reduce((acc, participant) => {
                acc[participant.profile_id] = String(
                    participant.share_amount ?? ''
                )
                return acc
            }, {}) || {},
            attachment: null,
            remove_existing_attachment: false,
        }
    }

    const defaultSelectedParticipantIds = currentUserId ? [currentUserId] : []

    const defaultManualShares = defaultSelectedParticipantIds.reduce(
        (acc, profileId) => {
            acc[profileId] = ''
            return acc
        },
        {}
    )

    return {
        title: '',
        amount_total: '',
        currency: 'RON',
        expense_date: new Date().toISOString().slice(0, 10),
        category_id: '',
        paid_by: currentUserId || '',
        expense_kind: 'group',
        split_type: 'equal',
        notes: '',
        trip_id: tripId,
        selected_participants: defaultSelectedParticipantIds,
        manual_shares: defaultManualShares,
        attachment: null,
        remove_existing_attachment: false,
    }
}

export function buildExpensePayloadFromForm(formData) {
    const expenseData = {
        trip_id: formData.trip_id,
        paid_by: formData.paid_by,
        category_id: formData.category_id || null,
        title: formData.title.trim(),
        amount_total: roundMoney(Number(formData.amount_total)),
        currency: (formData.currency || 'RON').toUpperCase(),
        expense_date: formData.expense_date,
        expense_kind: formData.expense_kind,
        split_type:
            formData.expense_kind === 'individual'
                ? 'manual'
                : formData.split_type,
        notes: formData.notes?.trim() || null,
    }

    const participants =
        formData.expense_kind === 'individual'
            ? [
                {
                    profile_id: formData.paid_by,
                    share_amount: roundMoney(Number(formData.amount_total)),
                },
            ]
            : formData.selected_participants.map((profileId) => ({
                profile_id: profileId,
                share_amount:
                    formData.split_type === 'manual'
                        ? roundMoney(Number(formData.manual_shares[profileId] || 0))
                        : null,
            }))

    return {
        expenseData,
        participants,
        attachmentFile: formData.attachment || null,
        removeExistingAttachment: !!formData.remove_existing_attachment,
    }
}

function normalizeExpense(expense) {
    return {
        ...expense,
        amount_total: toAmount(expense.amount_total),
        trip: Array.isArray(expense.trips)
            ? expense.trips[0]
            : expense.trips || null,
        category: Array.isArray(expense.expense_categories)
            ? expense.expense_categories[0]
            : expense.expense_categories || null,
        payer: Array.isArray(expense.profiles)
            ? expense.profiles[0]
            : expense.profiles || null,
        participants: Array.isArray(expense.expense_participants)
            ? expense.expense_participants.map((participant) => ({
                ...participant,
                share_amount: toAmount(participant.share_amount),
                profile: Array.isArray(participant.profiles)
                    ? participant.profiles[0]
                    : participant.profiles || null,
            }))
            : [],
        attachment: Array.isArray(expense.expense_attachments)
            ? expense.expense_attachments[0] || null
            : expense.expense_attachments || null,
    }
}

function validateExpenseInput({ expenseData, participants }) {
    if (!expenseData?.trip_id) {
        throw new Error('Trip is required.')
    }

    if (!expenseData?.paid_by) {
        throw new Error('Payer is required.')
    }

    if (!expenseData?.title?.trim()) {
        throw new Error('Title is required.')
    }

    if (!expenseData?.expense_date) {
        throw new Error('Expense date is required.')
    }

    const amountTotal = Number(expenseData.amount_total)

    if (!Number.isFinite(amountTotal) || amountTotal <= 0) {
        throw new Error('Amount must be greater than 0.')
    }

    if (!['individual', 'group'].includes(expenseData.expense_kind)) {
        throw new Error('Invalid expense type.')
    }

    if (!['equal', 'manual'].includes(expenseData.split_type)) {
        throw new Error('Invalid split type.')
    }

    if (!Array.isArray(participants) || participants.length === 0) {
        throw new Error('At least one participant is required.')
    }

    const participantIds = participants.map((participant) => participant.profile_id)

    if (new Set(participantIds).size !== participantIds.length) {
        throw new Error('Participants must be unique.')
    }

    if (
        expenseData.expense_kind === 'individual' &&
        (participants.length !== 1 || participants[0].profile_id !== expenseData.paid_by)
    ) {
        throw new Error(
            'An individual expense must belong only to the payer.'
        )
    }

    if (
        expenseData.expense_kind === 'group' &&
        !participantIds.includes(expenseData.paid_by)
    ) {
        throw new Error('The payer must also be included in the split.')
    }

    if (expenseData.expense_kind === 'group' && expenseData.split_type === 'manual') {
        const manualTotal = participants.reduce(
            (sum, participant) => sum + Number(participant.share_amount || 0),
            0
        )

        if (Math.abs(roundMoney(manualTotal) - roundMoney(amountTotal)) > 0.01) {
            throw new Error(
                'Manual shares must add up to the total amount.'
            )
        }
    }
}

function buildNormalizedParticipants({
    amountTotal,
    expenseKind,
    splitType,
    participants,
}) {
    const totalAmount = roundMoney(Number(amountTotal))

    if (expenseKind === 'individual') {
        return [
            {
                profile_id: participants[0].profile_id,
                share_amount: totalAmount,
            },
        ]
    }

    if (splitType === 'manual') {
        return participants.map((participant) => ({
            profile_id: participant.profile_id,
            share_amount: roundMoney(Number(participant.share_amount || 0)),
        }))
    }

    const participantCount = participants.length
    const baseShare = Math.floor((totalAmount / participantCount) * 100) / 100
    let assignedTotal = 0

    return participants.map((participant, index) => {
        const isLast = index === participantCount - 1
        const shareAmount = isLast
            ? roundMoney(totalAmount - assignedTotal)
            : roundMoney(baseShare)

        assignedTotal = roundMoney(assignedTotal + shareAmount)

        return {
            profile_id: participant.profile_id,
            share_amount: shareAmount,
        }
    })
}

async function rollbackExpense(expenseId) {
    await supabase.from('expenses').delete().eq('expense_id', expenseId)
}

function buildMemberLookup(members = [], expenses = []) {
    const map = new Map()

    members.forEach((member) => {
        const profile = member.profiles || member.profile || member

        if (!profile?.id) return

        map.set(profile.id, {
            id: profile.id,
            full_name: profile.full_name || 'Unknown user',
            email: profile.email || '',
        })
    })

    expenses.forEach((expense) => {
        const payer = expense.payer

        if (payer?.id && !map.has(payer.id)) {
            map.set(payer.id, {
                id: payer.id,
                full_name: payer.full_name || 'Unknown user',
                email: payer.email || '',
            })
        }

        expense.participants.forEach((participant) => {
            const profile = participant.profile

            if (profile?.id && !map.has(profile.id)) {
                map.set(profile.id, {
                    id: profile.id,
                    full_name: profile.full_name || 'Unknown user',
                    email: profile.email || '',
                })
            }
        })
    })

    return map
}

function validateAttachmentFile(file) {
    if (!file) {
        throw new Error('Attachment file is required.')
    }

    const acceptedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
    ]

    if (!acceptedTypes.includes(file.type)) {
        throw new Error('Only PDF, JPG, PNG, and WEBP files are allowed.')
    }

    const maxSizeInBytes = 5 * 1024 * 1024

    if (file.size > maxSizeInBytes) {
        throw new Error('Attachment must be smaller than 5MB.')
    }
}

function sanitizeFileName(fileName) {
    return fileName.replace(/[^a-zA-Z0-9._-]/g, '-')
}

function getFileExtension(fileName = '') {
    const parts = fileName.split('.')
    return parts.length > 1 ? parts.pop().toLowerCase() : ''
}

function toAmount(value) {
    const amount = Number(value)
    return Number.isFinite(amount) ? amount : 0
}

function roundMoney(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}