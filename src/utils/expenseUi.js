export function getInitials(name) {
    if (!name) return 'U'

    const parts = name.trim().split(' ').filter(Boolean)

    if (parts.length === 1) {
        return parts[0][0].toUpperCase()
    }

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function formatMoney(amount, currency) {
    return `${Number(amount || 0).toFixed(2)} ${currency}`
}

export function formatAmount(value) {
    const amount = Number(value)
    return Number.isFinite(amount) ? amount.toFixed(2) : '0.00'
}

export function getMemberProfile(member) {
    return member?.profiles || member?.profile || member
}

export function getInitialManualShares(selectedParticipants = []) {
    return selectedParticipants.reduce((acc, profileId) => {
        acc[profileId] = ''
        return acc
    }, {})
}