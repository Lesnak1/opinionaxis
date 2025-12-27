/**
 * OpinionAxis - Chart Rendering
 * Custom chart implementations using Canvas API
 */

const Charts = {
    /**
     * Draw line chart
     */
    drawLineChart(canvas, data, options = {}) {
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas.getBoundingClientRect();

        // Set canvas size for retina displays
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const {
            lineColor = '#FF6B00',
            gradientStart = 'rgba(255, 107, 0, 0.3)',
            gradientEnd = 'rgba(255, 107, 0, 0)',
            lineWidth = 2,
            showPoints = true,
            showGrid = true,
            animate = true
        } = options;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        if (!data || data.length === 0) return;

        // Calculate values
        const values = data.map(d => d.value);
        const minValue = Math.min(...values) * 0.95;
        const maxValue = Math.max(...values) * 1.05;
        const valueRange = maxValue - minValue;

        const padding = { top: 20, right: 20, bottom: 40, left: 20 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        // Draw grid
        if (showGrid) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
            ctx.lineWidth = 1;

            // Horizontal lines
            for (let i = 0; i <= 4; i++) {
                const y = padding.top + (chartHeight / 4) * i;
                ctx.beginPath();
                ctx.moveTo(padding.left, y);
                ctx.lineTo(width - padding.right, y);
                ctx.stroke();
            }
        }

        // Calculate points
        const points = data.map((d, i) => ({
            x: padding.left + (chartWidth / (data.length - 1)) * i,
            y: padding.top + chartHeight - ((d.value - minValue) / valueRange) * chartHeight
        }));

        // Draw gradient fill
        const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
        gradient.addColorStop(0, gradientStart);
        gradient.addColorStop(1, gradientEnd);

        ctx.beginPath();
        ctx.moveTo(points[0].x, height - padding.bottom);
        points.forEach(point => ctx.lineTo(point.x, point.y));
        ctx.lineTo(points[points.length - 1].x, height - padding.bottom);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw line
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);

        // Smooth curve using bezier
        for (let i = 1; i < points.length; i++) {
            const prev = points[i - 1];
            const curr = points[i];
            const cpx = (prev.x + curr.x) / 2;
            ctx.bezierCurveTo(cpx, prev.y, cpx, curr.y, curr.x, curr.y);
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Draw points
        if (showPoints) {
            points.forEach((point, i) => {
                if (i === points.length - 1) {
                    // Highlight last point
                    ctx.beginPath();
                    ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
                    ctx.fillStyle = lineColor;
                    ctx.fill();

                    ctx.beginPath();
                    ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
                    ctx.fillStyle = '#fff';
                    ctx.fill();
                }
            });
        }

        // Draw labels
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';

        data.forEach((d, i) => {
            if (i % Math.ceil(data.length / 6) === 0 || i === data.length - 1) {
                const x = padding.left + (chartWidth / (data.length - 1)) * i;
                ctx.fillText(d.time, x, height - 10);
            }
        });
    },

    /**
     * Draw donut chart
     */
    drawDonutChart(canvas, data, options = {}) {
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas.getBoundingClientRect();

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const {
            innerRadiusRatio = 0.65,
            animate = true
        } = options;

        ctx.clearRect(0, 0, width, height);

        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 10;
        const innerRadius = radius * innerRadiusRatio;

        const total = data.reduce((sum, d) => sum + d.percentage, 0);
        let currentAngle = -Math.PI / 2;

        data.forEach(segment => {
            const sliceAngle = (segment.percentage / total) * Math.PI * 2;

            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = segment.color;
            ctx.fill();

            currentAngle += sliceAngle;
        });

        // Draw inner circle (donut hole)
        ctx.beginPath();
        ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#1A1A1A';
        ctx.fill();
    },

    /**
     * Draw sparkline (mini line chart)
     */
    drawSparkline(canvas, data, options = {}) {
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas.getBoundingClientRect();

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const {
            color = '#22C55E',
            lineWidth = 1.5
        } = options;

        ctx.clearRect(0, 0, width, height);

        if (!data || data.length === 0) return;

        const minValue = Math.min(...data);
        const maxValue = Math.max(...data);
        const range = maxValue - minValue || 1;

        const padding = 2;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        ctx.beginPath();

        data.forEach((value, i) => {
            const x = padding + (chartWidth / (data.length - 1)) * i;
            const y = padding + chartHeight - ((value - minValue) / range) * chartHeight;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();
    },

    /**
     * Draw progress ring
     */
    drawProgressRing(canvas, percentage, options = {}) {
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas.getBoundingClientRect();

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const {
            color = '#FF6B00',
            bgColor = 'rgba(255, 255, 255, 0.1)',
            lineWidth = 8
        } = options;

        ctx.clearRect(0, 0, width, height);

        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - lineWidth;

        // Background arc
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = bgColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();

        // Progress arc
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + (percentage / 100) * Math.PI * 2;

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();
    },

    /**
     * Draw bar chart
     */
    drawBarChart(canvas, data, options = {}) {
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas.getBoundingClientRect();

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const {
            barColor = '#FF6B00',
            barRadius = 4,
            barGap = 8
        } = options;

        ctx.clearRect(0, 0, width, height);

        if (!data || data.length === 0) return;

        const padding = { top: 20, right: 20, bottom: 40, left: 20 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        const maxValue = Math.max(...data.map(d => d.value));
        const barWidth = (chartWidth - barGap * (data.length - 1)) / data.length;

        data.forEach((d, i) => {
            const barHeight = (d.value / maxValue) * chartHeight;
            const x = padding.left + (barWidth + barGap) * i;
            const y = padding.top + chartHeight - barHeight;

            // Draw rounded bar
            ctx.beginPath();
            ctx.roundRect(x, y, barWidth, barHeight, [barRadius, barRadius, 0, 0]);
            ctx.fillStyle = d.color || barColor;
            ctx.fill();

            // Label
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.font = '11px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(d.label, x + barWidth / 2, height - 10);
        });
    },

    /**
     * Initialize all charts with resize handling
     */
    init() {
        // Debounced resize handler
        const handleResize = Utils.debounce(() => {
            this.refreshAllCharts();
        }, 250);

        window.addEventListener('resize', handleResize);
    },

    /**
     * Refresh all charts (call after data update or resize)
     */
    refreshAllCharts() {
        // Performance chart
        const perfCanvas = document.getElementById('performance-chart');
        if (perfCanvas) {
            const period = document.querySelector('.chart-timeframe-btn.active')?.dataset.period || '1w';
            this.drawLineChart(perfCanvas, OpinionData.performanceData[period]);
        }

        // Allocation chart
        const allocCanvas = document.getElementById('allocation-chart');
        if (allocCanvas) {
            this.drawDonutChart(allocCanvas, OpinionData.portfolioAllocation);
        }
    }
};

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Charts;
}
