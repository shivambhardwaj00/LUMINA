/* ==========================================
   LUMINA CART COMPONENT - GLASSMORPHIC SLIDEOUT DRAWER
   ========================================== */

let appState = null;
let appActions = null;

export const initCart = (state, actions) => {
  appState = state;
  appActions = actions;

  const toggleBtn = document.getElementById('cart-toggle-btn');
  const closeBtn = document.getElementById('cart-close-btn');
  const backdrop = document.getElementById('cart-backdrop');
  const drawer = document.getElementById('cart-drawer');

  // Toggle open
  toggleBtn?.addEventListener('click', () => {
    drawer?.classList.add('active');
    backdrop?.classList.add('active');
    updateCartDrawer();
  });

  // Toggle close
  const closeCart = () => {
    drawer?.classList.remove('active');
    backdrop?.classList.remove('active');
  };

  backdrop?.addEventListener('click', closeCart);
  
  // Initial drawer render
  updateCartDrawer();
};

export const updateCartDrawer = () => {
  const drawer = document.getElementById('cart-drawer');
  if (!drawer || !appState || !appActions) return;

  const total = appState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  if (appState.cart.length === 0) {
    drawer.innerHTML = `
      <div class="cart-header">
        <h2 class="cart-header-title">Shopping Cart</h2>
        <button class="cart-close-btn" id="cart-close-btn" aria-label="Close cart">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="cart-body">
        <div class="cart-empty">
          <svg class="cart-empty-icon" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"></path>
          </svg>
          <p>Your workspace is dark. Add LUMINA gears to illuminate it.</p>
        </div>
      </div>
    `;
  } else {
    drawer.innerHTML = `
      <div class="cart-header">
        <h2 class="cart-header-title">Shopping Cart</h2>
        <button class="cart-close-btn" id="cart-close-btn" aria-label="Close cart">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <div class="cart-body">
        ${appState.cart.map(item => `
          <div class="cart-item">
            <img src="${item.image}" alt="${item.title}" class="cart-item-img">
            <div class="cart-item-details">
              <span class="cart-item-name">${item.title}</span>
              <span class="cart-item-price">$${item.price.toFixed(2)}</span>
              
              <div class="cart-item-actions">
                <div class="quantity-controls">
                  <button class="qty-btn dec-btn" data-id="${item.id}">-</button>
                  <span class="qty-val">${item.qty}</span>
                  <button class="qty-btn inc-btn" data-id="${item.id}">+</button>
                </div>
                
                <button class="cart-item-delete" data-id="${item.id}" aria-label="Delete item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="cart-footer">
        <div class="cart-summary-row">
          <span class="cart-summary-label">Subtotal</span>
          <span class="cart-summary-price">$${total.toFixed(2)}</span>
        </div>
        <button class="checkout-btn" id="cart-checkout-btn">Proceed to Checkout</button>
      </div>
    `;
  }

  // Close Event inside new nodes
  drawer.querySelector('#cart-close-btn')?.addEventListener('click', () => {
    drawer.classList.remove('active');
    document.getElementById('cart-backdrop')?.classList.remove('active');
  });

  // Quantity control listeners
  drawer.querySelectorAll('.inc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      appActions.updateCartQty(id, 1);
    });
  });

  drawer.querySelectorAll('.dec-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      appActions.updateCartQty(id, -1);
    });
  });

  drawer.querySelectorAll('.cart-item-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      appActions.removeFromCart(id);
    });
  });

  // Checkout Listener
  drawer.querySelector('#cart-checkout-btn')?.addEventListener('click', () => {
    appActions.checkout();
  });
};
