/**
 * OpinionAxis - Mock Data
 * Simulates Opinion Labs API responses for demo purposes
 */

const OpinionData = {
    // User data
    user: {
        address: null,
        connected: false,
        pts: 1245,
        rank: 127,
        multiplier: 2.5,
        totalVolume: 12500,
        totalPnl: 2847.50,
        winRate: 67.8
    },

    // Hero stats for dashboard
    heroStats: [
        {
            id: 'total-volume',
            value: '$12,547',
            label: 'Total Volume',
            change: '+8.2%',
            positive: true,
            icon: 'volume',
            color: 'accent'
        },
        {
            id: 'total-pnl',
            value: '+$2,847',
            label: 'Total P&L',
            change: '+12.4%',
            positive: true,
            icon: 'trending-up',
            color: 'success'
        },
        {
            id: 'active-positions',
            value: '24',
            label: 'Active Positions',
            change: '+3',
            positive: true,
            icon: 'positions',
            color: 'info'
        },
        {
            id: 'weekly-pts',
            value: '1,245',
            label: 'Est. Weekly PTS',
            change: '+156',
            positive: true,
            icon: 'star',
            color: 'warning'
        }
    ],

    // Recommended markets
    recommendedMarkets: [
        {
            id: 1,
            title: 'Fed holds rates at January 2025 FOMC',
            category: 'Macro',
            categoryIcon: '🏦',
            yesPrice: 0.89,
            noPrice: 0.11,
            volume24h: 125000,
            endDate: '2025-01-29',
            sentiment: 'bullish',
            recommendation: 'High confidence - strong market consensus'
        },
        {
            id: 2,
            title: 'BTC stays above $100K through January',
            category: 'Crypto',
            categoryIcon: '₿',
            yesPrice: 0.72,
            noPrice: 0.28,
            volume24h: 89000,
            endDate: '2025-01-31',
            sentiment: 'bullish',
            recommendation: 'Moderate edge detected'
        },
        {
            id: 3,
            title: 'ECB cuts rates by 25bps in January',
            category: 'Macro',
            categoryIcon: '🇪🇺',
            yesPrice: 0.58,
            noPrice: 0.42,
            volume24h: 67000,
            endDate: '2025-01-30',
            sentiment: 'neutral',
            recommendation: 'Diverging signals - proceed with caution'
        },
        {
            id: 4,
            title: 'ETH flips $4,000 before February',
            category: 'Crypto',
            categoryIcon: 'Ξ',
            yesPrice: 0.45,
            noPrice: 0.55,
            volume24h: 54000,
            endDate: '2025-02-01',
            sentiment: 'bearish',
            recommendation: 'Contrarian opportunity'
        }
    ],

    // All markets
    allMarkets: [
        { id: 1, title: 'Fed holds rates at January 2025 FOMC', category: 'macro', yesPrice: 0.89, volume24h: 125000 },
        { id: 2, title: 'BTC stays above $100K through January', category: 'crypto', yesPrice: 0.72, volume24h: 89000 },
        { id: 3, title: 'ECB cuts rates by 25bps in January', category: 'macro', yesPrice: 0.58, volume24h: 67000 },
        { id: 4, title: 'ETH flips $4,000 before February', category: 'crypto', yesPrice: 0.45, volume24h: 54000 },
        { id: 5, title: 'BoJ raises rates in January meeting', category: 'macro', yesPrice: 0.35, volume24h: 42000 },
        { id: 6, title: 'Satoshi moves Bitcoin in 2025', category: 'crypto', yesPrice: 0.08, volume24h: 156000 },
        { id: 7, title: 'Gold hits $3,000 in Q1 2025', category: 'macro', yesPrice: 0.22, volume24h: 38000 },
        { id: 8, title: 'SOL reaches $300 in January', category: 'crypto', yesPrice: 0.31, volume24h: 45000 },
        { id: 9, title: 'Super Bowl 2025: Chiefs win', category: 'sports', yesPrice: 0.42, volume24h: 89000 },
        { id: 10, title: 'Oscars 2026: Best Picture winner', category: 'sports', yesPrice: 0.18, volume24h: 23000 }
    ],

    // Leaderboard data
    leaderboard: {
        volume: [
            { rank: 1, address: '0x7a...3f2c', value: '$2.4M' },
            { rank: 2, address: '0x4d...8e1a', value: '$1.8M' },
            { rank: 3, address: '0x9b...5c7f', value: '$1.2M' },
            { rank: 4, address: '0x2e...9d4b', value: '$890K' },
            { rank: 5, address: '0x6f...1a3e', value: '$756K' }
        ],
        pnl: [
            { rank: 1, address: '0x3c...7f2a', value: '+$145K' },
            { rank: 2, address: '0x8e...4b1c', value: '+$98K' },
            { rank: 3, address: '0x1d...6a9f', value: '+$67K' },
            { rank: 4, address: '0x5a...2c8e', value: '+$45K' },
            { rank: 5, address: '0x9f...3d7b', value: '+$38K' }
        ],
        pts: [
            { rank: 1, address: '0x2a...8c1f', value: '54,230 PTS' },
            { rank: 2, address: '0x7e...3a9d', value: '48,120 PTS' },
            { rank: 3, address: '0x4b...6f2c', value: '41,890 PTS' },
            { rank: 4, address: '0x1c...9e5a', value: '38,450 PTS' },
            { rank: 5, address: '0x8d...2b7f', value: '35,670 PTS' }
        ]
    },

    // Upcoming events
    upcomingEvents: [
        {
            id: 1,
            date: { day: 29, month: 'JAN' },
            title: 'FOMC Meeting Decision',
            description: 'Federal Reserve interest rate announcement',
            impact: 5
        },
        {
            id: 2,
            date: { day: 30, month: 'JAN' },
            title: 'ECB Rate Decision',
            description: 'European Central Bank monetary policy',
            impact: 4
        },
        {
            id: 3,
            date: { day: 31, month: 'JAN' },
            title: 'US GDP Q4 2024',
            description: 'Quarterly economic growth data',
            impact: 3
        }
    ],

    // Activity feed
    recentActivity: [
        { type: 'buy', title: 'Bought YES on Fed holds rates', amount: '$500', time: '2 mins ago' },
        { type: 'sell', title: 'Sold NO on BTC > $100K', amount: '$250', time: '15 mins ago' },
        { type: 'buy', title: 'Bought YES on ECB cut', amount: '$300', time: '1 hour ago' },
        { type: 'sell', title: 'Closed position on BoJ rate', amount: '+$125', time: '3 hours ago' }
    ],

    // Whale alerts
    whaleAlerts: [
        {
            icon: '🐋',
            title: 'Large buy on Fed holds rates',
            description: '$50,000 YES order placed at 0.89',
            time: '5 mins ago'
        },
        {
            icon: '🐋',
            title: 'Whale accumulation on BTC $100K',
            description: 'Multiple orders totaling $125,000',
            time: '23 mins ago'
        },
        {
            icon: '🦈',
            title: 'Smart money exit detected',
            description: 'Large NO position closed on ECB cut',
            time: '1 hour ago'
        }
    ],

    // Performance chart data
    performanceData: {
        '1d': [
            { time: '00:00', value: 2700 },
            { time: '04:00', value: 2720 },
            { time: '08:00', value: 2780 },
            { time: '12:00', value: 2750 },
            { time: '16:00', value: 2820 },
            { time: '20:00', value: 2847 }
        ],
        '1w': [
            { time: 'Mon', value: 2400 },
            { time: 'Tue', value: 2520 },
            { time: 'Wed', value: 2480 },
            { time: 'Thu', value: 2650 },
            { time: 'Fri', value: 2720 },
            { time: 'Sat', value: 2780 },
            { time: 'Sun', value: 2847 }
        ],
        '1m': [
            { time: 'Week 1', value: 1800 },
            { time: 'Week 2', value: 2100 },
            { time: 'Week 3', value: 2400 },
            { time: 'Week 4', value: 2847 }
        ],
        'all': [
            { time: 'Oct', value: 500 },
            { time: 'Nov', value: 1200 },
            { time: 'Dec', value: 2100 },
            { time: 'Jan', value: 2847 }
        ]
    },

    // Portfolio allocation
    portfolioAllocation: [
        { category: 'Macro', percentage: 45, color: '#22C55E', amount: 5625 },
        { category: 'Crypto', percentage: 30, color: '#3B82F6', amount: 3750 },
        { category: 'Politics', percentage: 15, color: '#F59E0B', amount: 1875 },
        { category: 'Sports', percentage: 10, color: '#8B5CF6', amount: 1250 }
    ],

    // PTS earning breakdown
    ptsBreakdown: {
        limitOrders: 650,
        tradingActivity: 380,
        positionHolding: 215,
        total: 1245
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OpinionData;
}
