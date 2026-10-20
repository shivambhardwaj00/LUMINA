/* ==========================================
   LUMINA SHOP VIEW - PRODUCTS CATALOG
   ========================================== */

export const shopView = {
  render(container, state, actions) {
    let activeCategory = 'All';
    let searchQuery = '';

    const renderProductsList = () => {
      const filteredProducts = state.products.filter(product => {
        const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
        const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              product.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      });

      const gridContainer = container.querySelector('#shop-product-grid');
      if (!gridContainer) return;

      if (filteredProducts.length === 0) {
        gridContainer.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 2rem; color: var(--color-text-secondary);">
            <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" style="margin-bottom: 1rem; opacity: 0.5;">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <h4 style="font-family: var(--font-family-title); font-size: 1.25rem; color: var(--color-text-primary); margin-bottom: 0.5rem;">No Products Found</h4>
            <p>We couldn't find anything matching your search criteria.</p>
          </div>
        `;
        return;
      }

      gridContainer.innerHTML = filteredProducts.map(product => `
        <div class="product-card" data-id="${product.id}">
          <div class="product-image-container">
            <span class="product-category-tag">${product.category}</span>
            <img src="${product.image}" alt="${product.title}" class="product-image">
          </div>
          <div class="product-info">
            <h3 class="product-title">${product.title}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-meta-row">
              <span class="product-price">$${product.price.toFixed(2)}</span>
              <button class="btn-add-cart" data-id="${product.id}" aria-label="Add to cart">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </button>
            </div>
          </div>
        </div>
      `).join('');

      // Wire up Add to Cart buttons
      gridContainer.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const productId = btn.getAttribute('data-id');
          const product = state.products.find(p => p.id === productId);
          if (product) {
            actions.addToCart(product);
          }
        });
      });
    };

    container.innerHTML = `
      <div class="shop-container">
        <!-- Section Header -->
        <div class="section-header" style="text-align: left; margin-bottom: 1rem;">
          <h1 class="section-title" style="font-size: 2.25rem;">Ecosystem Store</h1>
          <p class="section-subtitle">Equip your studio with smart lighting and premium creator gears.</p>
        </div>

        <!-- Shop Controls -->
        <div class="shop-controls">
          <!-- Filter Tabs -->
          <div class="filter-tabs">
            <button class="filter-tab active" data-category="All">All Items</button>
            <button class="filter-tab" data-category="Lighting">Lighting</button>
            <button class="filter-tab" data-category="Peripherals">Peripherals</button>
            <button class="filter-tab" data-category="Audio">Audio</button>
          </div>

          <!-- Search Bar -->
          <div class="search-bar-wrapper">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" class="search-input" id="catalog-search" placeholder="Search product catalog...">
          </div>
        </div>

        <!-- Product Grid -->
        <div class="product-grid" id="shop-product-grid">
          <!-- Injected via renderProductsList -->
        </div>
      </div>
    `;

    // Initialize list
    renderProductsList();

    // Event listeners
    const searchInput = container.querySelector('#catalog-search');
    searchInput?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProductsList();
    });

    const tabs = container.querySelectorAll('.filter-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeCategory = tab.getAttribute('data-category');
        renderProductsList();
      });
    });
  }
};
