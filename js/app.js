/**
 * OpinionAxis - Main Application
 * Enhanced with Wallet Integration & Premium Features
 */

const App = {
  state: {
    currentView: 'dashboard',
    countdownInterval: null,
    dataRefreshInterval: null,
    isLoading: false
  },

  /**
   * Initialize the application
   */
  async init() {
    console.log('🧠 OpinionAxis initializing...');

    // Show loading state
    this.showLoadingOverlay();

    // Initialize core components
    this.initNavigation();
    this.initWalletConnect();
    this.initCountdown();
    this.initTabs();
    this.initChartTimeframe();
    this.initKeyboardShortcuts();
    this.initScrollAnimations();

    // Render initial data with stagger
    await this.renderAllComponents();

    // Initialize charts
    setTimeout(() => {
      Charts.init();
      Charts.refreshAllCharts();
    }, 100);

    // Auto-connect wallet if previously connected
    if (typeof Wallet !== 'undefined') {
      await Wallet.autoConnect();
    }

    // Start real-time simulation
    this.startDataSimulation();

    // Hide loading
    this.hideLoadingOverlay();

    console.log('✅ OpinionAxis ready!');

    // Welcome message for connected users
    setTimeout(() => {
      if (Wallet.state.connected) {
        Utils.showToast('Welcome back! Your wallet is connected.', 'success');
      }
    }, 1000);
  },

  /**
   * Show loading overlay
   */
  showLoadingOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'loading-overlay';
    overlay.innerHTML = `
      <div class="loading-content">
        <div class="loading-logo">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="url(#loading-gradient)"/>
            <path d="M16 6C10.477 6 6 10.477 6 16s4.477 10 10 10 10-4.477 10-10S21.523 6 16 6zm0 3c1.657 0 3 1.343 3 3s-1.343 3-3 3-3-1.343-3-3 1.343-3 3-3zm0 14c-2.67 0-5.01-1.36-6.38-3.42.17-.81 3.08-1.58 6.38-1.58s6.21.77 6.38 1.58C21.01 21.64 18.67 23 16 23z" fill="white"/>
            <defs>
              <linearGradient id="loading-gradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stop-color="#FF6B00"/>
                <stop offset="1" stop-color="#FF8F40"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div class="loading-text">Loading OpinionAxis...</div>
        <div class="loading-bar">
          <div class="loading-bar-fill"></div>
        </div>
      </div>
    `;
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      background: var(--bg-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      transition: opacity 0.3s ease;
    `;
    document.body.appendChild(overlay);

    // Add styles
    const style = document.createElement('style');
    style.id = 'loading-styles';
    style.textContent = `
      .loading-content {
        text-align: center;
      }
      .loading-logo svg {
        width: 64px;
        height: 64px;
        animation: float 2s ease-in-out infinite;
      }
      .loading-text {
        margin-top: 24px;
        font-family: var(--font-display);
        font-size: 18px;
        color: var(--text-secondary);
      }
      .loading-bar {
        margin-top: 16px;
        width: 200px;
        height: 4px;
        background: var(--bg-tertiary);
        border-radius: 2px;
        overflow: hidden;
      }
      .loading-bar-fill {
        height: 100%;
        width: 30%;
        background: var(--accent-gradient);
        border-radius: 2px;
        animation: loadingMove 1s ease-in-out infinite;
      }
      @keyframes loadingMove {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(400%); }
      }
    `;
    document.head.appendChild(style);
  },

  /**
   * Hide loading overlay
   */
  hideLoadingOverlay() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.remove();
        document.getElementById('loading-styles')?.remove();
      }, 300);
    }
  },

  /**
   * Initialize navigation
   */
  initNavigation() {
    const navLinks = Utils.$$('.nav-link');
    const navToggle = Utils.$('#nav-toggle');
    const nav = Utils.$('#main-nav');

    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = link.dataset.view;
        this.switchView(view);

        // Update active state
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Close mobile nav
        nav?.classList.remove('open');
      });
    });

    // Mobile nav toggle
    if (navToggle) {
      navToggle.addEventListener('click', () => {
        nav?.classList.toggle('open');
      });
    }
  },

  /**
   * Switch view with animation
   */
  switchView(viewName) {
    const views = Utils.$$('.view');
    const currentView = Utils.$('.view.active');
    const targetView = Utils.$(`#view-${viewName}`);

    if (!targetView || targetView === currentView) return;

    // Fade out current
    if (currentView) {
      currentView.style.opacity = '0';
      currentView.style.transform = 'translateY(10px)';
    }

    setTimeout(() => {
      views.forEach(view => view.classList.remove('active'));
      targetView.classList.add('active');

      // Fade in new
      targetView.style.opacity = '0';
      targetView.style.transform = 'translateY(10px)';

      requestAnimationFrame(() => {
        targetView.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        targetView.style.opacity = '1';
        targetView.style.transform = 'translateY(0)';
      });

      this.state.currentView = viewName;

      // Refresh charts if needed
      if (viewName === 'dashboard' || viewName === 'portfolio') {
        setTimeout(() => Charts.refreshAllCharts(), 100);
      }
    }, 150);
  },

  /**
   * Initialize wallet connection with real MetaMask
   */
  initWalletConnect() {
    const connectBtn = Utils.$('#connect-wallet');

    if (connectBtn) {
      connectBtn.addEventListener('click', async () => {
        if (typeof Wallet !== 'undefined') {
          if (Wallet.state.connected) {
            this.showWalletModal();
          } else {
            await Wallet.connect();
          }
        } else {
          Utils.showToast('Wallet module not loaded', 'error');
        }
      });
    }

    // Listen for wallet state changes
    window.addEventListener('walletStateChanged', (e) => {
      this.onWalletStateChange(e.detail);
    });
  },

  /**
   * Handle wallet state changes
   */
  onWalletStateChange(walletState) {
    // Update hero stats if connected
    if (walletState.connected) {
      // Could fetch real data from Opinion API here
      this.renderHeroStats();
    }
  },

  /**
   * Show wallet modal
   */
  showWalletModal() {
    const modal = this.createModal({
      title: 'Wallet Connected',
      content: `
        <div class="wallet-modal-content">
          <div class="wallet-address-display">
            <div class="wallet-avatar">${Wallet.state.address?.slice(2, 4).toUpperCase() || 'XX'}</div>
            <div class="wallet-details">
              <span class="wallet-address-full">${Wallet.state.address || 'Not connected'}</span>
              <span class="wallet-network">${Wallet.getNetworkName()}</span>
            </div>
          </div>
          <div class="wallet-balance-display">
            <span class="wallet-balance-label">Balance</span>
            <span class="wallet-balance-value">${Wallet.state.balance?.toFixed(4) || '0.0000'} BNB</span>
          </div>
          <div class="wallet-actions">
            <button class="btn btn-secondary" onclick="Wallet.openExplorer(); App.closeModal();">
              View on Explorer
            </button>
            <button class="btn btn-outline" onclick="Wallet.disconnect(); App.closeModal();">
              Disconnect
            </button>
          </div>
        </div>
      `
    });

    // Add modal styles
    const style = document.createElement('style');
    style.textContent = `
      .wallet-modal-content {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }
      .wallet-address-display {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        background: var(--bg-tertiary);
        border-radius: var(--radius-xl);
      }
      .wallet-avatar {
        width: 48px;
        height: 48px;
        background: var(--accent-gradient);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--font-mono);
        font-weight: 700;
        font-size: 16px;
      }
      .wallet-details {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .wallet-address-full {
        font-family: var(--font-mono);
        font-size: 13px;
        color: var(--text-primary);
        word-break: break-all;
      }
      .wallet-network {
        font-size: 12px;
        color: var(--text-tertiary);
      }
      .wallet-balance-display {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        background: var(--bg-secondary);
        border-radius: var(--radius-lg);
        border: 1px solid var(--border-secondary);
      }
      .wallet-balance-label {
        color: var(--text-secondary);
        font-size: 14px;
      }
      .wallet-balance-value {
        font-family: var(--font-mono);
        font-size: 18px;
        font-weight: 600;
        color: var(--text-primary);
      }
      .wallet-actions {
        display: flex;
        gap: 12px;
      }
      .wallet-actions .btn {
        flex: 1;
      }
    `;
    modal.appendChild(style);
  },

  /**
   * Create modal dialog
   */
  createModal({ title, content, onClose }) {
    // Remove existing modal
    this.closeModal();

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-content spring-in">
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-close" onclick="App.closeModal()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          ${content}
        </div>
      </div>
    `;

    // Add modal styles
    const style = document.createElement('style');
    style.id = 'modal-styles';
    style.textContent = `
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 24px;
      }
      .modal-content {
        background: var(--bg-secondary);
        border: 1px solid var(--border-primary);
        border-radius: var(--radius-2xl);
        width: 100%;
        max-width: 420px;
        box-shadow: var(--shadow-2xl);
      }
      .modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 24px;
        border-bottom: 1px solid var(--border-secondary);
      }
      .modal-title {
        font-family: var(--font-display);
        font-size: 18px;
        font-weight: 600;
      }
      .modal-close {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-md);
        color: var(--text-tertiary);
        transition: all 0.2s ease;
      }
      .modal-close:hover {
        background: var(--bg-tertiary);
        color: var(--text-primary);
      }
      .modal-body {
        padding: 24px;
      }
    `;
    document.head.appendChild(style);

    // Close on backdrop click
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        this.closeModal();
        if (onClose) onClose();
      }
    });

    // Close on escape
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        this.closeModal();
        if (onClose) onClose();
        document.removeEventListener('keydown', handleEscape);
      }
    };
    document.addEventListener('keydown', handleEscape);

    document.body.appendChild(backdrop);

    // Trigger animation
    requestAnimationFrame(() => {
      backdrop.classList.add('open');
    });

    return backdrop;
  },

  /**
   * Close modal
   */
  closeModal() {
    const backdrop = document.querySelector('.modal-backdrop');
    if (backdrop) {
      backdrop.classList.remove('open');
      setTimeout(() => {
        backdrop.remove();
        document.getElementById('modal-styles')?.remove();
      }, 200);
    }
  },

  /**
   * Initialize countdown timer with animation
   */
  initCountdown() {
    const updateCountdown = () => {
      const countdown = Utils.getWeeklyCountdown();

      const daysEl = Utils.$('#countdown-days');
      const hoursEl = Utils.$('#countdown-hours');
      const minsEl = Utils.$('#countdown-mins');
      const secsEl = Utils.$('#countdown-secs');

      // Animate value changes
      const animateValue = (el, newValue) => {
        if (el && el.textContent !== newValue.toString()) {
          el.style.transform = 'translateY(-100%)';
          el.style.opacity = '0';
          setTimeout(() => {
            el.textContent = newValue;
            el.style.transform = 'translateY(0)';
            el.style.opacity = '1';
          }, 100);
        }
      };

      if (daysEl) animateValue(daysEl, countdown.days);
      if (hoursEl) animateValue(hoursEl, countdown.hours.toString().padStart(2, '0'));
      if (minsEl) animateValue(minsEl, countdown.minutes.toString().padStart(2, '0'));
      if (secsEl) animateValue(secsEl, countdown.seconds.toString().padStart(2, '0'));
    };

    updateCountdown();
    this.state.countdownInterval = setInterval(updateCountdown, 1000);
  },

  /**
   * Initialize tabs
   */
  initTabs() {
    // Leaderboard tabs
    const leaderboardTabs = Utils.$$('.leaderboard-tab');
    leaderboardTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        leaderboardTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.renderLeaderboard(tab.dataset.tab);
      });
    });

    // Market category tabs
    const categoryTabs = Utils.$$('.tabs .tab');
    categoryTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        categoryTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.filterMarkets(tab.dataset.category);
      });
    });
  },

  /**
   * Initialize chart timeframe buttons
   */
  initChartTimeframe() {
    const timeframeBtns = Utils.$$('.chart-timeframe-btn');
    timeframeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        timeframeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const period = btn.dataset.period;
        const canvas = Utils.$('#performance-chart');
        if (canvas) {
          Charts.drawLineChart(canvas, OpinionData.performanceData[period]);
        }
      });
    });
  },

  /**
   * Initialize keyboard shortcuts
   */
  initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Skip if typing in input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      // Navigation shortcuts
      if (e.key === '1') this.switchViewByNav('dashboard');
      if (e.key === '2') this.switchViewByNav('portfolio');
      if (e.key === '3') this.switchViewByNav('markets');
      if (e.key === '4') this.switchViewByNav('pts');
      if (e.key === '5') this.switchViewByNav('intelligence');

      // Connect wallet
      if (e.key === 'c' && !e.ctrlKey && !e.metaKey) {
        if (typeof Wallet !== 'undefined' && !Wallet.state.connected) {
          Wallet.connect();
        }
      }
    });
  },

  /**
   * Switch view by updating nav
   */
  switchViewByNav(viewName) {
    const navLink = Utils.$(`.nav-link[data-view="${viewName}"]`);
    if (navLink) navLink.click();
  },

  /**
   * Initialize scroll animations
   */
  initScrollAnimations() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    Utils.$$('.reveal').forEach(el => observer.observe(el));
  },

  /**
   * Render all components
   */
  async renderAllComponents() {
    this.renderHeroStats();
    this.renderRecommendedMarkets();
    this.renderLeaderboard('volume');
    this.renderUpcomingEvents();
    this.renderActivityFeed();
    this.renderWhaleAlerts();
    this.renderAllMarkets();
  },

  /**
   * Start real-time data simulation
   */
  startDataSimulation() {
    // Simulate price updates every 5 seconds
    this.state.dataRefreshInterval = setInterval(() => {
      // Random price fluctuations
      OpinionData.recommendedMarkets.forEach(market => {
        const change = (Math.random() - 0.5) * 0.02;
        market.yesPrice = Math.max(0.01, Math.min(0.99, market.yesPrice + change));
        market.noPrice = 1 - market.yesPrice;
      });

      // Update if on dashboard
      if (this.state.currentView === 'dashboard') {
        this.updateMarketPrices();
      }
    }, 5000);
  },

  /**
   * Update market prices with animation
   */
  updateMarketPrices() {
    const markets = Utils.$$('#recommended-markets .market-item');
    markets.forEach((item, index) => {
      const market = OpinionData.recommendedMarkets[index];
      if (!market) return;

      const probValue = item.querySelector('.probability-value');
      const yesBtn = item.querySelector('.btn-yes');
      const noBtn = item.querySelector('.btn-no');

      if (probValue) {
        const newValue = `${(market.yesPrice * 100).toFixed(0)}%`;
        if (probValue.textContent !== newValue) {
          probValue.classList.add('price-up');
          probValue.textContent = newValue;
          setTimeout(() => probValue.classList.remove('price-up'), 500);
        }
      }

      if (yesBtn) yesBtn.textContent = `${(market.yesPrice * 100).toFixed(0)}¢`;
      if (noBtn) noBtn.textContent = `${(market.noPrice * 100).toFixed(0)}¢`;
    });
  },

  /**
   * Render hero stats
   */
  renderHeroStats() {
    const container = Utils.$('#hero-stats');
    if (!container) return;

    const icons = {
      volume: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>`,
      'trending-up': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
      positions: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>`,
      star: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
    };

    container.innerHTML = OpinionData.heroStats.map((stat, i) => `
      <div class="stat-card card-animated hover-lift delay-${i * 75}">
        <div class="stat-card-header">
          <div class="stat-card-icon ${stat.color}">
            ${icons[stat.icon]}
          </div>
        </div>
        <div class="stat-card-content">
          <span class="stat-card-value">${stat.value}</span>
          <span class="stat-card-label">${stat.label}</span>
        </div>
        <div class="stat-card-footer">
          <span class="stat-change ${stat.positive ? 'stat-change-positive' : 'stat-change-negative'}">
            ${stat.change}
          </span>
          <span class="text-xs text-tertiary">vs last week</span>
        </div>
      </div>
    `).join('');
  },

  /**
   * Render recommended markets
   */
  renderRecommendedMarkets() {
    const container = Utils.$('#recommended-markets');
    if (!container) return;

    container.innerHTML = OpinionData.recommendedMarkets.map(market => `
      <div class="market-item hover-border-glow" data-market-id="${market.id}">
        <div class="market-info">
          <span class="market-title">${market.title}</span>
          <div class="market-meta">
            <span class="market-category">${market.categoryIcon} ${market.category}</span>
            <span class="market-volume">Vol: ${Utils.formatCurrency(market.volume24h)}</span>
          </div>
        </div>
        <div class="market-probability">
          <span class="probability-value">${(market.yesPrice * 100).toFixed(0)}%</span>
          <span class="probability-label">YES</span>
        </div>
        <div class="market-buttons">
          <button class="btn btn-yes btn-sm">${(market.yesPrice * 100).toFixed(0)}¢</button>
          <button class="btn btn-no btn-sm">${(market.noPrice * 100).toFixed(0)}¢</button>
        </div>
      </div>
    `).join('');

    // Add click handlers
    container.querySelectorAll('.market-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (!e.target.closest('.btn')) {
          window.open('https://app.opinion.trade/macro', '_blank');
        }
      });

      // Button click handlers
      item.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!Wallet.state.connected) {
            Utils.showToast('Please connect your wallet first', 'warning');
            Wallet.connect();
          } else {
            Utils.showToast('Opening trade on Opinion...', 'info');
            window.open('https://app.opinion.trade/macro', '_blank');
          }
        });
      });
    });
  },

  /**
   * Render leaderboard
   */
  renderLeaderboard(type = 'volume') {
    const container = Utils.$('#leaderboard-list');
    if (!container) return;

    const data = OpinionData.leaderboard[type] || [];

    container.innerHTML = data.map(item => `
      <div class="leaderboard-item">
        <div class="leaderboard-rank ${item.rank <= 3 ? `top-${item.rank}` : ''}">
          ${item.rank}
        </div>
        <div class="leaderboard-user">
          <div class="avatar avatar-sm">${item.address.slice(2, 4).toUpperCase()}</div>
          <span class="leaderboard-address">${item.address}</span>
        </div>
        <span class="leaderboard-value">${item.value}</span>
      </div>
    `).join('');
  },

  /**
   * Render upcoming events
   */
  renderUpcomingEvents() {
    const container = Utils.$('#event-list');
    if (!container) return;

    container.innerHTML = OpinionData.upcomingEvents.map(event => `
      <div class="event-item">
        <div class="event-date">
          <span class="event-day">${event.date.day}</span>
          <span class="event-month">${event.date.month}</span>
        </div>
        <div class="event-info">
          <span class="event-title">${event.title}</span>
          <span class="event-description">${event.description}</span>
          <div class="event-impact">
            <span>Impact:</span>
            <div class="impact-dots">
              ${Array(5).fill(0).map((_, i) => `
                <span class="impact-dot ${i < event.impact ? 'active' : ''}"></span>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `).join('');
  },

  /**
   * Render activity feed
   */
  renderActivityFeed() {
    const container = Utils.$('#activity-feed');
    if (!container) return;

    container.innerHTML = OpinionData.recentActivity.map(activity => `
      <div class="activity-item">
        <div class="activity-icon ${activity.type}">
          ${activity.type === 'buy' ? '↑' : '↓'}
        </div>
        <div class="activity-content">
          <span class="activity-title">${activity.title}</span>
          <span class="activity-time">${activity.time} · ${activity.amount}</span>
        </div>
      </div>
    `).join('');
  },

  /**
   * Render whale alerts
   */
  renderWhaleAlerts() {
    const container = Utils.$('#whale-alerts');
    if (!container) return;

    container.innerHTML = OpinionData.whaleAlerts.map(alert => `
      <div class="whale-alert">
        <span class="whale-icon">${alert.icon}</span>
        <div class="whale-content">
          <span class="whale-title">${alert.title}</span>
          <span class="whale-description">${alert.description}</span>
        </div>
        <span class="whale-time">${alert.time}</span>
      </div>
    `).join('');
  },

  /**
   * Render all markets
   */
  renderAllMarkets(category = 'all') {
    const container = Utils.$('#all-markets');
    if (!container) return;

    let markets = OpinionData.allMarkets;
    if (category !== 'all') {
      markets = markets.filter(m => m.category === category);
    }

    container.innerHTML = markets.map(market => `
      <div class="market-item hover-border-glow" data-market-id="${market.id}">
        <div class="market-info">
          <span class="market-title">${market.title}</span>
          <div class="market-meta">
            <span class="market-category badge badge-default">${market.category}</span>
            <span class="market-volume">Vol: ${Utils.formatCurrency(market.volume24h)}</span>
          </div>
        </div>
        <div class="market-probability">
          <span class="probability-value">${(market.yesPrice * 100).toFixed(0)}%</span>
          <span class="probability-label">YES</span>
        </div>
        <div class="market-buttons">
          <button class="btn btn-yes btn-sm">${(market.yesPrice * 100).toFixed(0)}¢</button>
          <button class="btn btn-no btn-sm">${((1 - market.yesPrice) * 100).toFixed(0)}¢</button>
        </div>
      </div>
    `).join('');
  },

  /**
   * Filter markets by category
   */
  filterMarkets(category) {
    this.renderAllMarkets(category);
  },

  /**
   * Cleanup on page unload
   */
  destroy() {
    if (this.state.countdownInterval) {
      clearInterval(this.state.countdownInterval);
    }
    if (this.state.dataRefreshInterval) {
      clearInterval(this.state.dataRefreshInterval);
    }
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  App.destroy();
});

// Export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = App;
}
