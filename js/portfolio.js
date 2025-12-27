/**
 * OpinionAxis - Portfolio Analytics
 */

const Portfolio = {
    /**
     * Calculate portfolio metrics
     */
    calculateMetrics(positions) {
        const totalValue = positions.reduce((sum, p) => sum + p.value, 0);
        const totalPnl = positions.reduce((sum, p) => sum + p.pnl, 0);
        const wins = positions.filter(p => p.pnl > 0).length;
        const losses = positions.filter(p => p.pnl < 0).length;

        return {
            totalValue,
            totalPnl,
            winRate: positions.length > 0 ? (wins / positions.length) * 100 : 0,
            wins,
            losses,
            avgWin: wins > 0 ? positions.filter(p => p.pnl > 0).reduce((s, p) => s + p.pnl, 0) / wins : 0,
            avgLoss: losses > 0 ? Math.abs(positions.filter(p => p.pnl < 0).reduce((s, p) => s + p.pnl, 0)) / losses : 0
        };
    },

    /**
     * Calculate portfolio allocation
     */
    calculateAllocation(positions) {
        const totalValue = positions.reduce((sum, p) => sum + p.value, 0);

        const categories = {};
        positions.forEach(p => {
            if (!categories[p.category]) {
                categories[p.category] = 0;
            }
            categories[p.category] += p.value;
        });

        return Object.entries(categories).map(([category, value]) => ({
            category,
            value,
            percentage: (value / totalValue) * 100
        }));
    },

    /**
     * Calculate risk metrics
     */
    calculateRisk(positions, trades) {
        // Calculate max drawdown
        let peak = 0;
        let maxDrawdown = 0;
        let runningPnl = 0;

        trades.forEach(trade => {
            runningPnl += trade.pnl;
            if (runningPnl > peak) {
                peak = runningPnl;
            }
            const drawdown = peak - runningPnl;
            if (drawdown > maxDrawdown) {
                maxDrawdown = drawdown;
            }
        });

        // Calculate concentration risk
        const totalValue = positions.reduce((sum, p) => sum + p.value, 0);
        const maxPosition = Math.max(...positions.map(p => p.value));
        const concentrationRisk = totalValue > 0 ? (maxPosition / totalValue) * 100 : 0;

        // Risk level determination
        let riskLevel = 'Low';
        if (concentrationRisk > 40 || maxDrawdown > totalValue * 0.2) {
            riskLevel = 'High';
        } else if (concentrationRisk > 25 || maxDrawdown > totalValue * 0.1) {
            riskLevel = 'Medium';
        }

        return {
            maxDrawdown,
            concentrationRisk,
            riskLevel,
            diversificationScore: Math.max(0, 100 - concentrationRisk)
        };
    },

    /**
     * Get position recommendations
     */
    getRecommendations(positions, metrics) {
        const recommendations = [];

        // Check concentration
        if (metrics.concentrationRisk > 30) {
            recommendations.push({
                type: 'warning',
                message: 'Consider diversifying - single position exceeds 30% of portfolio'
            });
        }

        // Check win rate
        if (metrics.winRate < 50) {
            recommendations.push({
                type: 'info',
                message: 'Win rate below 50% - review your market selection strategy'
            });
        }

        // Check risk-reward
        if (metrics.avgLoss > metrics.avgWin * 1.5) {
            recommendations.push({
                type: 'warning',
                message: 'Average losses exceed average wins - consider tighter exit strategies'
            });
        }

        return recommendations;
    },

    /**
     * Format position for display
     */
    formatPosition(position) {
        return {
            ...position,
            valueFormatted: Utils.formatCurrency(position.value),
            pnlFormatted: Utils.formatCurrency(position.pnl),
            pnlPercentage: ((position.pnl / (position.value - position.pnl)) * 100).toFixed(1) + '%',
            isProfit: position.pnl >= 0
        };
    }
};

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Portfolio;
}
