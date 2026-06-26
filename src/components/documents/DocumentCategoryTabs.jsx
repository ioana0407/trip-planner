import { useMemo } from 'react'
import { getDocumentCategories } from '../../services/documentService'

function DocumentCategoryTabs({ value, onChange }) {
    const categories = useMemo(() => getDocumentCategories(), [])

    return (
        <div className="doc-tabs-wrap">
            <div className="doc-tabs">
                {categories.map((category) => (
                    <button
                        key={category.value}
                        type="button"
                        className={`doc-tab ${value === category.value ? 'active' : ''}`}
                        onClick={() => onChange(category.value)}
                    >
                        {category.label}
                    </button>
                ))}
            </div>
        </div>
    )
}

export default DocumentCategoryTabs