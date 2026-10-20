/* ==========================================
   LUMINA PROFILE VIEW - USER DASHBOARD
   ========================================== */

export const profileView = {
  render(container, state, actions) {
    const totalOrdersCount = state.orders.length;
    const totalSpent = state.orders.reduce((sum, order) => {
      return sum + (order.total || 0);
    }, 0);

    const connectionMode = state.isLocalMode || !state.token || state.token.startsWith('local-token')
      ? 'Offline Local Storage (Simulation)'
      : 'Full-Stack Relational SQL (Active)';

    container.innerHTML = `
      <div class="profile-container">
        <!-- Section Header -->
        <div class="section-header" style="text-align: left;">
          <h1 class="section-title" style="font-size: 2.25rem;">User Profile</h1>
          <p class="section-subtitle">Manage your device credentials and view system telemetry logs.</p>
        </div>

        <div class="profile-layout">
          <!-- Profile Left Card -->
          <div class="profile-card user-info-card">
            <div class="avatar-container">
              <div class="avatar-rings"></div>
              <div class="avatar-face">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
            </div>
            <h2 class="profile-username">${state.username || 'Client'}</h2>
            <span class="profile-role">Registered Lumina Client</span>

            <div class="profile-details-list">
              <div class="profile-details-item">
                <span class="detail-label">Email Address</span>
                <span class="detail-val">${state.email || 'client@lumina.io'}</span>
              </div>
              <div class="profile-details-item">
                <span class="detail-label">Connection Node</span>
                <span class="detail-val connection-badge">${connectionMode}</span>
              </div>
            </div>
            
            <button class="btn-dark logout-profile-btn" id="profile-logout-btn">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign Out from Device
            </button>
            <button class="btn-dark reset-profile-btn" id="profile-reset-btn" style="margin-top: 0.75rem; border-color: rgba(239, 68, 68, 0.25); color: #f87171; width: 100%; justify-content: center; display: inline-flex; align-items: center; gap: 0.5rem;">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
              Reset Device Storage
            </button>
          </div>

          <!-- Profile Right Metrics -->
          <div class="profile-metrics-column">
            <div class="metrics-grid">
              <div class="metric-card">
                <span class="metric-title">Acquisitions</span>
                <span class="metric-value">${totalOrdersCount}</span>
                <span class="metric-desc">Total orders logged</span>
              </div>
              <div class="metric-card">
                <span class="metric-title">Total Invested</span>
                <span class="metric-value">$${totalSpent.toFixed(2)}</span>
                <span class="metric-desc">Hardware investments</span>
              </div>
            </div>

            <!-- Profile Info Banner -->
            <div class="telemetry-log-card">
              <h3 class="telemetry-title">Terminal Diagnostics</h3>
              <div class="telemetry-logs">
                <div class="log-line"><span class="log-time">[${new Date().toLocaleTimeString()}]</span> Connected to host container gateway</div>
                <div class="log-line"><span class="log-time">[${new Date().toLocaleTimeString()}]</span> Device ID: LUM-${Math.floor(100000 + Math.random() * 900000)}</div>
                <div class="log-line"><span class="log-time">[${new Date().toLocaleTimeString()}]</span> Sync status: <span style="color: var(--color-cyan)">OK</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Bind buttons
    container.querySelector('#profile-logout-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      actions.logout();
    });

    container.querySelector('#profile-reset-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm("Are you sure you want to clear all local storage, accounts, and cart data? This will reset the offline client simulator.")) {
        localStorage.clear();
        window.location.reload();
      }
    });
  }
};
