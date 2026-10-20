/* ==========================================
   LUMINA HOME VIEW - LANDING & HERO SHOWCASE
   ========================================== */

export const homeView = {
  render(container, state, actions) {
    container.innerHTML = `
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-left">
          <span class="hero-badge">New Collection Now Online</span>
          <h1 class="hero-title">Illuminate Your Creative Space</h1>
          <p class="hero-description">
            Discover a premium ecosystem of smart ambient lighting, custom peripherals, spatial audio, and wearables crafted for developers and creators.
          </p>
          <div class="hero-actions-container">
            <button class="btn-grad" id="hero-explore-btn">
              Explore Catalog
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <polyline points="19 12 12 19 5 12"></polyline>
              </svg>
            </button>
            <button class="btn-dark" id="hero-ai-btn">
              Talk to AI Assistant
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 0 1 0 3M15.5 10a1.5 1.5 0 0 1 0 3"/>
                <rect x="5" y="8" width="14" height="10" rx="3"></rect>
                <line x1="9" y1="22" x2="9" y2="18"></line>
                <line x1="15" y1="22" x2="15" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        <div class="hero-right">
          <!-- Featured Smart Lamp Card -->
          <div class="hero-card" id="hero-featured-card">
            <div class="hero-card-img-wrapper">
              <img src="assets/lumina_aura_lamp.png" alt="Lumina Aura Smart Lamp" class="hero-card-img">
            </div>
            <div class="hero-card-overlay">
              <h3 class="hero-card-title">Lumina Aura Smart Lamp</h3>
              <p class="hero-card-subtitle">Premium ambient glow</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Our Ecosystem Section -->
      <section class="ecosystem-section">
        <div class="section-header">
          <h2 class="section-title">Our Ecosystem</h2>
          <p class="section-subtitle">Designed for perfection. Engineered for utility.</p>
        </div>

        <div class="ecosystem-grid">
          <!-- Lighting Category -->
          <div class="ecosystem-card glow-cyan" data-cat="Lighting">
            <div class="ecosystem-icon-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A5 5 0 0 0 8 8c0 1 .3 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path>
                <line x1="9" y1="18" x2="15" y2="18"></line>
                <line x1="10" y1="22" x2="14" y2="22"></line>
              </svg>
            </div>
            <h3 class="ecosystem-card-title">Ambient Lighting</h3>
            <p class="ecosystem-card-desc">Sync smart glowbars and lamps with your screens and sounds to enhance concentration.</p>
            <a href="#" class="ecosystem-link">
              Shop Lighting
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </a>
          </div>

          <!-- Peripherals Category -->
          <div class="ecosystem-card glow-purple" data-cat="Peripherals">
            <div class="ecosystem-icon-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                <line x1="8" y1="21" x2="16" y2="21"></line>
                <line x1="12" y1="17" x2="12" y2="21"></line>
              </svg>
            </div>
            <h3 class="ecosystem-card-title">Custom Peripherals</h3>
            <p class="ecosystem-card-desc">Sleek, hot-swappable mechanical keyboards engineered for precision and typing comfort.</p>
            <a href="#" class="ecosystem-link">
              Shop Peripherals
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </a>
          </div>

          <!-- Audio Category -->
          <div class="ecosystem-card glow-cyan" data-cat="Audio">
            <div class="ecosystem-icon-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
              </svg>
            </div>
            <h3 class="ecosystem-card-title">Spatial Audio</h3>
            <p class="ecosystem-card-desc">Acoustic precision headphones offering full soundscapes, active ANC, and high-fidelity sound.</p>
            <a href="#" class="ecosystem-link">
              Shop Audio
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </a>
          </div>

          <!-- Wearables Category -->
          <div class="ecosystem-card glow-purple" data-cat="Wearables">
            <div class="ecosystem-icon-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="7"></circle>
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3"></path>
              </svg>
            </div>
            <h3 class="ecosystem-card-title">Smart Wearables</h3>
            <p class="ecosystem-card-desc">Biometric devices that monitor and sync focus scores with smart ambient environments.</p>
            <a href="#" class="ecosystem-link">
              Explore Wearables
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </a>
          </div>
        </div>
      </section>
    `;

    // Event listeners
    document.getElementById('hero-explore-btn')?.addEventListener('click', () => {
      actions.setView('shop');
    });

    document.getElementById('hero-featured-card')?.addEventListener('click', () => {
      actions.setView('shop');
      // Set filter to lighting
      setTimeout(() => {
        const lightFilter = document.querySelector('.filter-tab[data-category="Lighting"]');
        if (lightFilter) lightFilter.dispatchEvent(new Event('click'));
      }, 50);
    });

    document.getElementById('hero-ai-btn')?.addEventListener('click', () => {
      const chatPane = document.getElementById('chatbot-pane');
      if (chatPane) chatPane.classList.add('active');
    });

    // Wire up ecosystem category click to shop with preset filters
    document.querySelectorAll('.ecosystem-card').forEach(card => {
      card.addEventListener('click', (e) => {
        e.preventDefault();
        const category = card.getAttribute('data-cat');
        actions.setView('shop');
        setTimeout(() => {
          const filterTab = document.querySelector(`.filter-tab[data-category="${category}"]`);
          if (filterTab) {
            filterTab.dispatchEvent(new Event('click'));
          }
        }, 50);
      });
    });
  }
};
