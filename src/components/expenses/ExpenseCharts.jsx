import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Sector,
} from 'recharts'
import { useState } from 'react'

const COLORS = ['#8b80ff', '#6c63ff', '#a78bfa', '#7c3aed', '#6366f1', '#9f96ff']

function renderActiveShape(props) {
    const {
        cx,
        cy,
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
        fill,
    } = props

    return (
        <Sector
            cx={cx}
            cy={cy}
            innerRadius={innerRadius}
            outerRadius={outerRadius + 8}
            startAngle={startAngle}
            endAngle={endAngle}
            fill={fill}
        />
    )
}

function ExpenseCharts({ categoryTotals = [], personalStats, currency, title = 'Your summary' }) {
    const [activeCategoryIndex, setActiveCategoryIndex] = useState(null)

    return (
        <section className="page-section">
            <div className="expenses-insights-grid">
                <div className="card expenses-chart-card expenses-chart-card-category">
                    <h3 className="card-title-text">By category</h3>

                    <div className="category-chart-layout">
                        <div className="expenses-chart-wrap centered pie-side">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryTotals}
                                        dataKey="total"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={110}
                                        activeIndex={activeCategoryIndex ?? undefined}
                                        activeShape={renderActiveShape}
                                        onMouseLeave={() => setActiveCategoryIndex(null)}
                                    >
                                        {categoryTotals.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={COLORS[index % COLORS.length]}
                                                onMouseEnter={() => setActiveCategoryIndex(index)}
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip
                                        formatter={(value) => `${Number(value).toFixed(2)} ${currency}`}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="pie-legend side">
                            {categoryTotals.map((item, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    className={`pie-legend-item${activeCategoryIndex === index ? ' active' : ''}`}
                                    onMouseEnter={() => setActiveCategoryIndex(index)}
                                    onMouseLeave={() => setActiveCategoryIndex(null)}
                                    onClick={() =>
                                        setActiveCategoryIndex((prev) => (prev === index ? null : index))
                                    }
                                >
                                    <span
                                        className="pie-legend-color"
                                        style={{ background: COLORS[index % COLORS.length] }}
                                    />
                                    <span className="pie-legend-name">{item.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="card expenses-chart-card expenses-chart-card-wide">
                    <h3 className="card-title-text">{title}</h3>

                    <div className="personal-summary-top">

                        <div className="personal-summary-item">
                            <span className="stat-label">Your share</span>
                            <span className="personal-trip-stat-value">
                                {personalStats.owed.toFixed(2)} {currency}
                            </span>
                        </div>

                        <div className="personal-summary-item">
                            <span className="stat-label">Still to receive</span>
                            <span className="personal-trip-stat-value">
                                {personalStats.recoverable.toFixed(2)} {currency}
                            </span>
                        </div>

                        <div className="personal-summary-item">
                            <span className="stat-label">Still to pay</span>
                            <span className="personal-trip-stat-value">
                                {personalStats.stillToPay.toFixed(2)} {currency}
                            </span>
                        </div>
                    </div>

                    <div className="expenses-chart-wrap bar">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={personalStats.barData}>
                                <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip
                                    formatter={(value, name, props) =>
                                        `${Number(props.payload.realValue ?? value).toFixed(2)} ${currency}`
                                    }
                                />
                                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="var(--primary)" barSize={42} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default ExpenseCharts