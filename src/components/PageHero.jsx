function PageHero({
    eyebrow,
    title,
    subtitle,
    primaryActionLabel,
    onPrimaryAction,
    secondaryActionLabel,
    onSecondaryAction,
    showPrimaryAction = true,
}) {
    return (
        <section className="page-section shared-page-hero">
            <p className="page-subtitle-text">{eyebrow}</p>
            <h1 className="hero-title-text">{title}</h1>
            <p className="hero-subtitle-text">{subtitle}</p>

            <div className="shared-page-hero-actions">
                {secondaryActionLabel ? (
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onSecondaryAction}
                    >
                        {secondaryActionLabel}
                    </button>
                ) : null}

                {showPrimaryAction && primaryActionLabel ? (
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={onPrimaryAction}
                    >
                        {primaryActionLabel}
                    </button>
                ) : null}
            </div>

            <div className="section-divider" />
        </section>
    )
}

export default PageHero