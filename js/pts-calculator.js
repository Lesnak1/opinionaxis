/**
 * OpinionAxis - PTS Calculator & Optimizer
 */

const PTSCalculator = {
    /**
     * Calculate estimated points for a limit order
     */
    calculateLimitOrderPoints(orderData) {
        const {
            size,              // Order size in USD
            priceDistance,     // Distance from market price (0-1)
            duration,          // How long order stays open (hours)
            isDesignatedMarket // Whether market has bonus multiplier
        } = orderData;

        // Base points: larger orders = more points
        let basePoints = size * 0.1;

        // Proximity bonus: closer to market price = more points
        // Orders within 5% of market earn max bonus
        const proximityMultiplier = Math.max(0, 1 - (priceDistance * 10));
        basePoints *= (1 + proximityMultiplier);

        // Duration bonus: longer duration = more points
        const durationMultiplier = Math.min(2, 1 + (duration / 24));
        basePoints *= durationMultiplier;

        // Designated market bonus
        if (isDesignatedMarket) {
            basePoints *= 2;
        }

        return Math.round(basePoints);
    },

    /**
     * Calculate estimated points for trading activity
     */
    calculateTradingPoints(tradeData) {
        const { volume, tradeCount } = tradeData;

        // Base: 1 point per $10 volume
        let points = volume / 10;

        // Activity bonus for consistent trading
        if (tradeCount >= 10) {
            points *= 1.2;
        }
        if (tradeCount >= 25) {
            points *= 1.1; // Additional 10%
        }

        return Math.round(points);
    },

    /**
     * Calculate position holding points
     */
    calculateHoldingPoints(positionData) {
        const {
            tokenAmount,       // Number of tokens held
            durationDays,      // Days held
            marketMultiplier   // Market-specific multiplier
        } = positionData;

        // Base: tokens * days * 0.01
        let points = tokenAmount * durationDays * 0.01;

        // Apply market multiplier
        points *= (marketMultiplier || 1);

        return Math.round(points);
    },

    /**
     * Get weekly point estimate
     */
    getWeeklyEstimate(userData) {
        const { limitOrders, trades, positions } = userData;

        let total = 0;
        const breakdown = {
            limitOrders: 0,
            trading: 0,
            holding: 0
        };

        // Calculate limit order points
        if (limitOrders) {
            limitOrders.forEach(order => {
                breakdown.limitOrders += this.calculateLimitOrderPoints(order);
            });
        }

        // Calculate trading points
        if (trades) {
            breakdown.trading = this.calculateTradingPoints(trades);
        }

        // Calculate holding points
        if (positions) {
            positions.forEach(pos => {
                breakdown.holding += this.calculateHoldingPoints(pos);
            });
        }

        total = breakdown.limitOrders + breakdown.trading + breakdown.holding;

        return {
            total,
            breakdown,
            rank: this.estimateRank(total)
        };
    },

    /**
     * Estimate rank based on points
     */
    estimateRank(points) {
        // Mock ranking estimation
        if (points >= 5000) return 'Top 50';
        if (points >= 3000) return 'Top 100';
        if (points >= 1500) return 'Top 250';
        if (points >= 1000) return 'Top 500';
        if (points >= 500) return 'Top 1000';
        return 'Top 2000+';
    },

    /**
     * Get optimization suggestions
     */
    getOptimizationTips(currentActivity) {
        const tips = [];

        // Check limit order usage
        if (!currentActivity.limitOrders || currentActivity.limitOrders.length < 5) {
            tips.push({
                priority: 'high',
                title: 'Increase Limit Orders',
                description: 'Limit orders earn 2-3x more points than market orders. Place orders closer to market price for maximum earnings.',
                potentialBonus: '+50%'
            });
        }

        // Check designated markets
        if (!currentActivity.designatedMarketVolume) {
            tips.push({
                priority: 'high',
                title: 'Trade Designated Markets',
                description: 'This week\'s designated markets offer 2x point multipliers. Focus here for maximum earnings.',
                potentialBonus: '+100%'
            });
        }

        // Check position holding
        if (currentActivity.avgHoldingDays < 3) {
            tips.push({
                priority: 'medium',
                title: 'Hold Positions Longer',
                description: 'Holding positions for 3+ days earns time-weighted bonus points.',
                potentialBonus: '+25%'
            });
        }

        // Volume suggestion
        if (currentActivity.weeklyVolume < 200) {
            tips.push({
                priority: 'low',
                title: 'Minimum Volume',
                description: 'Reach $200 weekly volume to qualify for the points program.',
                potentialBonus: 'Required'
            });
        }

        return tips;
    },

    /**
     * Get designated markets for current week
     */
    getDesignatedMarkets() {
        // In production, this would fetch from API
        return [
            { id: 1, title: 'Fed holds rates at January FOMC', multiplier: 2 },
            { id: 2, title: 'ECB rate decision January', multiplier: 2 },
            { id: 3, title: 'BTC above $100K end of January', multiplier: 1.5 }
        ];
    },

    /**
     * Calculate optimal order price
     */
    getOptimalOrderPrice(marketPrice, side) {
        // Suggest price that maximizes points while maintaining fill probability
        // Closer to market = more points but might fill quickly
        // Further = fewer points but more time to earn duration bonus

        const optimalDistance = 0.02; // 2% from market

        if (side === 'buy') {
            return Math.max(0.01, marketPrice - optimalDistance);
        } else {
            return Math.min(0.99, marketPrice + optimalDistance);
        }
    }
};

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PTSCalculator;
}
