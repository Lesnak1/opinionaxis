/**
 * OpinionAxis - Wallet Integration
 * BNB Chain (BSC) Wallet Connection with ethers.js-like functionality
 */

const Wallet = {
    // Wallet state
    state: {
        connected: false,
        address: null,
        chainId: null,
        balance: null,
        provider: null
    },

    // BNB Chain configuration
    networks: {
        56: {
            name: 'BNB Smart Chain',
            symbol: 'BNB',
            rpcUrl: 'https://bsc-dataseed.binance.org/',
            blockExplorer: 'https://bscscan.com',
            decimals: 18
        },
        97: {
            name: 'BNB Testnet',
            symbol: 'tBNB',
            rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545/',
            blockExplorer: 'https://testnet.bscscan.com',
            decimals: 18
        }
    },

    // Target chain ID (BNB Mainnet)
    TARGET_CHAIN_ID: 56,

    /**
     * Check if MetaMask is installed
     */
    isMetaMaskInstalled() {
        return typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask;
    },

    /**
     * Connect wallet
     */
    async connect() {
        if (!this.isMetaMaskInstalled()) {
            Utils.showToast('Please install MetaMask to connect!', 'warning');
            window.open('https://metamask.io/download/', '_blank');
            return null;
        }

        try {
            // Request account access
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts'
            });

            if (accounts.length === 0) {
                Utils.showToast('No accounts found. Please unlock MetaMask.', 'error');
                return null;
            }

            this.state.address = accounts[0];
            this.state.connected = true;

            // Get chain ID
            const chainId = await window.ethereum.request({ method: 'eth_chainId' });
            this.state.chainId = parseInt(chainId, 16);

            // Check if on correct network
            if (this.state.chainId !== this.TARGET_CHAIN_ID) {
                await this.switchToBNBChain();
            }

            // Get balance
            await this.updateBalance();

            // Setup event listeners
            this.setupEventListeners();

            // Update UI
            this.updateUI();

            Utils.showToast('Wallet connected successfully!', 'success');

            // Store connection preference
            Utils.storage.set('walletConnected', true);

            return this.state.address;

        } catch (error) {
            console.error('Wallet connection error:', error);

            if (error.code === 4001) {
                Utils.showToast('Connection rejected by user', 'warning');
            } else {
                Utils.showToast('Failed to connect wallet', 'error');
            }

            return null;
        }
    },

    /**
     * Disconnect wallet
     */
    disconnect() {
        this.state.connected = false;
        this.state.address = null;
        this.state.chainId = null;
        this.state.balance = null;

        Utils.storage.remove('walletConnected');
        this.updateUI();
        Utils.showToast('Wallet disconnected', 'info');
    },

    /**
     * Switch to BNB Chain
     */
    async switchToBNBChain() {
        const network = this.networks[this.TARGET_CHAIN_ID];

        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: `0x${this.TARGET_CHAIN_ID.toString(16)}` }]
            });
        } catch (switchError) {
            // Chain not added, add it
            if (switchError.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: `0x${this.TARGET_CHAIN_ID.toString(16)}`,
                            chainName: network.name,
                            nativeCurrency: {
                                name: network.symbol,
                                symbol: network.symbol,
                                decimals: network.decimals
                            },
                            rpcUrls: [network.rpcUrl],
                            blockExplorerUrls: [network.blockExplorer]
                        }]
                    });
                } catch (addError) {
                    console.error('Failed to add BNB Chain:', addError);
                    Utils.showToast('Failed to add BNB Chain network', 'error');
                }
            } else {
                console.error('Failed to switch network:', switchError);
            }
        }
    },

    /**
     * Update wallet balance
     */
    async updateBalance() {
        if (!this.state.connected || !this.state.address) return;

        try {
            const balance = await window.ethereum.request({
                method: 'eth_getBalance',
                params: [this.state.address, 'latest']
            });

            // Convert from wei to BNB
            const balanceInWei = parseInt(balance, 16);
            this.state.balance = balanceInWei / 1e18;

        } catch (error) {
            console.error('Failed to get balance:', error);
        }
    },

    /**
     * Setup event listeners for wallet changes
     */
    setupEventListeners() {
        if (!window.ethereum) return;

        // Account changed
        window.ethereum.on('accountsChanged', (accounts) => {
            if (accounts.length === 0) {
                this.disconnect();
            } else {
                this.state.address = accounts[0];
                this.updateBalance();
                this.updateUI();
                Utils.showToast('Account changed', 'info');
            }
        });

        // Chain changed
        window.ethereum.on('chainChanged', (chainId) => {
            this.state.chainId = parseInt(chainId, 16);
            this.updateBalance();
            this.updateUI();

            if (this.state.chainId !== this.TARGET_CHAIN_ID) {
                Utils.showToast('Please switch to BNB Chain', 'warning');
            }
        });

        // Disconnect
        window.ethereum.on('disconnect', () => {
            this.disconnect();
        });
    },

    /**
     * Update UI elements
     */
    updateUI() {
        const connectBtn = document.getElementById('connect-wallet');
        const walletText = document.getElementById('wallet-text');
        const ptsDisplay = document.getElementById('user-pts');
        const walletInfo = document.getElementById('wallet-info');

        if (this.state.connected && this.state.address) {
            // Update connect button
            if (connectBtn) {
                connectBtn.classList.remove('btn-primary');
                connectBtn.classList.add('btn-secondary');
            }

            if (walletText) {
                walletText.textContent = Utils.truncateAddress(this.state.address);
            }

            // Update PTS display
            if (ptsDisplay) {
                ptsDisplay.textContent = `${Utils.formatNumber(OpinionData.user.pts)} PTS`;
            }

            // Show wallet info if exists
            if (walletInfo) {
                walletInfo.style.display = 'flex';
                const balanceEl = walletInfo.querySelector('.wallet-balance');
                if (balanceEl && this.state.balance !== null) {
                    balanceEl.textContent = `${this.state.balance.toFixed(4)} BNB`;
                }
            }

            // Update user data
            OpinionData.user.address = this.state.address;
            OpinionData.user.connected = true;

        } else {
            // Reset to disconnected state
            if (connectBtn) {
                connectBtn.classList.remove('btn-secondary');
                connectBtn.classList.add('btn-primary');
            }

            if (walletText) {
                walletText.textContent = 'Connect';
            }

            if (ptsDisplay) {
                ptsDisplay.textContent = '0 PTS';
            }

            if (walletInfo) {
                walletInfo.style.display = 'none';
            }

            OpinionData.user.address = null;
            OpinionData.user.connected = false;
        }

        // Dispatch custom event for other components
        window.dispatchEvent(new CustomEvent('walletStateChanged', {
            detail: { ...this.state }
        }));
    },

    /**
     * Get formatted address
     */
    getFormattedAddress() {
        return this.state.address ? Utils.truncateAddress(this.state.address) : null;
    },

    /**
     * Get network name
     */
    getNetworkName() {
        const network = this.networks[this.state.chainId];
        return network ? network.name : 'Unknown Network';
    },

    /**
     * Check if on correct network
     */
    isOnCorrectNetwork() {
        return this.state.chainId === this.TARGET_CHAIN_ID;
    },

    /**
     * Open block explorer for address
     */
    openExplorer() {
        if (!this.state.address) return;
        const network = this.networks[this.state.chainId] || this.networks[this.TARGET_CHAIN_ID];
        window.open(`${network.blockExplorer}/address/${this.state.address}`, '_blank');
    },

    /**
     * Auto-connect if previously connected
     */
    async autoConnect() {
        if (Utils.storage.get('walletConnected') && this.isMetaMaskInstalled()) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                if (accounts.length > 0) {
                    await this.connect();
                }
            } catch (error) {
                console.log('Auto-connect failed:', error);
            }
        }
    },

    /**
     * Sign message (for future authentication)
     */
    async signMessage(message) {
        if (!this.state.connected) {
            Utils.showToast('Please connect wallet first', 'warning');
            return null;
        }

        try {
            const signature = await window.ethereum.request({
                method: 'personal_sign',
                params: [message, this.state.address]
            });
            return signature;
        } catch (error) {
            console.error('Signing failed:', error);
            Utils.showToast('Message signing cancelled', 'warning');
            return null;
        }
    }
};

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Wallet;
}
