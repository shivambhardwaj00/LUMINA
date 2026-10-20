/* ==========================================
   LUMINA SPA - GLOBAL STATE & API ROUTER (DUAL MODE FALLBACK)
   ========================================== */

import { homeView } from './views/home.js';
import { shopView } from './views/shop.js';
import { ordersView } from './views/orders.js';
import { loginView } from './views/login.js';
import { profileView } from './views/profile.js';
import { initCart, updateCartDrawer } from './components/cart.js';
import { initChatbot } from './components/chatbot.js';

// --- Global API Base Path Config ---
export const API_BASE = (window.location.port === '3000') ? '' : 'http://localhost:3000';

// --- Global Application State ---
export const state = {
  token: localStorage.getItem('lumina_token') || null,
  username: localStorage.getItem('lumina_username') || null,
  email: localStorage.getItem('lumina_email') || null,

  cart: JSON.parse(localStorage.getItem('lumina_cart')) || [],
  orders: [], // Loaded from API or LocalStorage fallback
  currentView: 'login',
  
  // Default inventory configuration
  products: [
    {
      id: "aura-lamp",
      title: "Lumina Aura Smart Lamp",
      description: "Smart ambient lighting that matches your display colors and syncs with your music.",
      price: 129.00,
      category: "Lighting",
      image: "assets/lumina_aura_lamp.png"
    },
    {
      id: "matrix-keyboard",
      title: "Lumina Matrix Keyboard",
      description: "Low-profile mechanical keyboard with custom RGB presets, hot-swappable switches, and quiet acoustics.",
      price: 189.00,
      category: "Peripherals",
      image: "assets/lumina_cyber_keyboard.png"
    },
    {
      id: "portal-headphones",
      title: "Lumina Portal Headphones",
      description: "Over-ear spatial audio headset with active hybrid noise cancellation and high-fidelity drivers.",
      price: 249.00,
      category: "Audio",
      image: "assets/lumina_spatial_audio.png"
    },
    {
      id: "prism-lightbar",
      title: "Lumina Prism Light Bar",
      description: "Asymmetrical screen lightbar casting zero reflection on screen while flooding workspace with soft light.",
      price: 89.00,
      category: "Lighting",
      image: "assets/lumina_ambient_bar.png"
    }
  ]
};

// State flag to track if we are running in local simulation fallback mode
export let isLocalMode = false;

// --- Shared Application Actions ---
export const actions = {
  // Client-side Router with Auth Guards
  setView(viewName) {
    if (!state.token && viewName !== 'login') {
      viewName = 'login';
      this.showToast("Please sign in to access the store.", 'error');
    }

    state.currentView = viewName;
    
    // Toggle header components based on auth state
    const headerNav = document.getElementById('header-nav');
    const headerActions = document.getElementById('header-actions');
    const userDisplayName = document.getElementById('user-display-name');

    if (state.token && viewName !== 'login') {
      if (headerNav) headerNav.style.display = 'flex';
      if (headerActions) headerActions.style.display = 'flex';
      if (userDisplayName) userDisplayName.textContent = `Logout (${state.username})`;
    } else {
      if (headerNav) headerNav.style.display = 'none';
      if (headerActions) headerActions.style.display = 'none';
    }

    // Update active nav state links
    document.querySelectorAll('.nav-item').forEach(item => {
      if (item.getAttribute('data-view') === viewName) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    const container = document.getElementById('view-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Smooth transition
    container.style.opacity = '0';
    container.style.transform = 'translateY(8px)';
    container.style.transition = 'opacity 0.2s ease, transform 0.2s ease';

    setTimeout(async () => {
      try {
        if (viewName === 'login') {
          loginView.render(container, state, actions);
        } else if (viewName === 'home') {
          homeView.render(container, state, actions);
        } else if (viewName === 'shop') {
          await this.fetchProducts();
          shopView.render(container, state, actions);
        } else if (viewName === 'orders') {
          await this.fetchOrders();
          ordersView.render(container, state, actions);
        } else if (viewName === 'profile') {
          await this.fetchOrders(); // load orders count/metrics
          profileView.render(container, state, actions);
        }
      } catch (err) {
        console.error("View render failed", err);
      }
      
      container.style.opacity = '1';
      container.style.transform = 'translateY(0)';
      window.scrollTo(0, 0);
    }, 100);
  },

  // Auth Action: Login Success
  async loginSuccess(token, username, email) {
    state.token = token;
    state.username = username;
    state.email = email;

    localStorage.setItem('lumina_token', token);
    localStorage.setItem('lumina_username', username);
    localStorage.setItem('lumina_email', email);

    this.showToast(`Welcome back, ${username}!`, 'success');
    
    await this.fetchProducts();
    await this.fetchOrders();

    this.setView('home');
    updateCartDrawer();
  },

  // Auth Action: Logout User
  async logout() {
    try {
      if (state.token && !isLocalMode) {
        await fetch(`${API_BASE}/api/auth/logout`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${state.token}` }
        });
      }
    } catch (err) {
      console.warn("Logout request failed, cleaning local state.");
    }

    state.token = null;
    state.username = null;
    state.email = null;
    state.orders = [];
    state.cart = [];

    localStorage.removeItem('lumina_token');
    localStorage.removeItem('lumina_username');
    localStorage.removeItem('lumina_email');
    localStorage.removeItem('lumina_cart');

    this.updateCartBadge();
    updateCartDrawer();
    this.showToast("You have been signed out.", 'info');
    
    this.setView('login');
  },

  // Database Fetch: Get Inventory products
  async fetchProducts() {
    try {
      const res = await fetch(`${API_BASE}/api/products`);
      if (res.ok) {
        state.products = await res.json();
        isLocalMode = false;
      } else {
        throw new Error("Server responded with error status");
      }
    } catch (err) {
      // Backend unreachable: Switch to Local Fallback
      isLocalMode = true;
      console.info("LUMINA Backend server down/offline. Running in Local Simulation Mode.");
    }
  },

  // Database Fetch: Get User Orders
  async fetchOrders() {
    if (!state.token) return;

    if (isLocalMode) {
      // Local Fallback: load user-specific orders from localStorage
      const allOrders = JSON.parse(localStorage.getItem('lumina_orders_local')) || [];
      state.orders = allOrders.filter(o => o.username && o.username.toLowerCase() === state.username.toLowerCase());
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        headers: { 'Authorization': `Bearer ${state.token}` }
      });
      if (res.ok) {
        state.orders = await res.json();
      } else {
        throw new Error();
      }
    } catch (err) {
      isLocalMode = true;
      await this.fetchOrders(); // Retry locally
    }
  },

  // Add Item to Cart
  addToCart(product) {
    const existingItem = state.cart.find(item => item.id === product.id);
    if (existingItem) {
      existingItem.qty += 1;
    } else {
      state.cart.push({ ...product, qty: 1 });
    }
    
    this.saveCartState();
    this.updateCartBadge();
    updateCartDrawer();
    this.showToast(`Added ${product.title} to your cart.`, 'success');
  },

  // Modify Quantity inside Cart
  updateCartQty(productId, change) {
    const item = state.cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += change;
    
    if (item.qty <= 0) {
      state.cart = state.cart.filter(i => i.id !== productId);
      this.showToast("Item removed from cart.", 'info');
    }
    
    this.saveCartState();
    this.updateCartBadge();
    updateCartDrawer();
  },

  // Remove Item directly
  removeFromCart(productId) {
    state.cart = state.cart.filter(i => i.id !== productId);
    this.saveCartState();
    this.updateCartBadge();
    updateCartDrawer();
    this.showToast("Item removed from cart.", 'info');
  },

  // Place Order on Backend DB (with Local Fallback)
  async checkout() {
    if (state.cart.length === 0) {
      this.showToast("Your cart is empty.", 'error');
      return;
    }

    if (!state.token) {
      this.setView('login');
      return;
    }

    if (isLocalMode) {
      // Local Mode Checkout Fallback
      const orderId = `LUM-${Math.floor(1000 + Math.random() * 9000)}`;
      const date = new Date().toISOString().split('T')[0];
      const total = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      
      const newOrder = {
        orderId,
        date,
        total,
        status: "processing",
        username: state.username,
        items: [...state.cart]
      };

      const allOrders = JSON.parse(localStorage.getItem('lumina_orders_local')) || [];
      allOrders.unshift(newOrder);
      localStorage.setItem('lumina_orders_local', JSON.stringify(allOrders));

      state.orders.unshift(newOrder);
      state.cart = [];
      
      this.saveCartState();
      this.updateCartBadge();
      updateCartDrawer();

      this.closeCartDrawer();
      this.showToast(`Order ${orderId} created locally!`, 'success');
      this.setView('orders');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${state.token}`
        },
        body: JSON.stringify({ items: state.cart })
      });

      if (!res.ok) {
        throw new Error();
      }

      const newOrder = await res.json();
      state.orders.unshift(newOrder);
      state.cart = [];
      
      this.saveCartState();
      this.updateCartBadge();
      updateCartDrawer();
      
      this.closeCartDrawer();
      this.showToast(`Order ${newOrder.orderId} created successfully!`, 'success');
      this.setView('orders');
    } catch (err) {
      // Server errored mid-checkout, fall back to local flow
      isLocalMode = true;
      this.showToast("Server unreachable. Checking out locally...", 'info');
      await this.checkout();
    }
  },

  closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    if (drawer) drawer.classList.remove('active');
    if (backdrop) backdrop.classList.remove('active');
  },

  // Save Cart State locally
  saveCartState() {
    localStorage.setItem('lumina_cart', JSON.stringify(state.cart));
  },

  // Sync badge element
  updateCartBadge() {
    const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const badge = document.getElementById('cart-badge-count');
    if (badge) {
      badge.textContent = count;
      badge.style.transform = 'scale(1.2)';
      badge.style.transition = 'transform 0.15s ease';
      setTimeout(() => {
        badge.style.transform = 'scale(1)';
      }, 150);
    }
  },

  // Display Toast Message
  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg class="toast-icon-box success" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    } else {
      iconSvg = `<svg class="toast-icon-box" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
    }

    toast.innerHTML = `
      ${iconSvg}
      <span class="toast-text">${message}</span>
    `;

    container.appendChild(toast);
    
    // Animation trigger
    setTimeout(() => {
      toast.classList.add('active');
    }, 10);

    // Auto-destruct after 3s
    setTimeout(() => {
      toast.classList.remove('active');
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3000);
  }
};

// --- App Initialization Core ---
document.addEventListener('DOMContentLoaded', async () => {
  // Check URL parameters for reset request
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('reset') === 'true') {
    localStorage.clear();
    window.location.href = window.location.pathname; // Reload without query params
    return;
  }

  // Navigation Links listeners
  document.getElementById('nav-home')?.addEventListener('click', (e) => {
    e.preventDefault();
    actions.setView('home');
  });
  
  document.getElementById('nav-shop')?.addEventListener('click', (e) => {
    e.preventDefault();
    actions.setView('shop');
  });

  document.getElementById('nav-cart')?.addEventListener('click', (e) => {
    e.preventDefault();
    // Toggle the cart drawer open
    document.getElementById('cart-drawer')?.classList.add('active');
    document.getElementById('cart-backdrop')?.classList.add('active');
    updateCartDrawer();
  });
  
  document.getElementById('nav-orders')?.addEventListener('click', (e) => {
    e.preventDefault();
    actions.setView('orders');
  });

  document.getElementById('nav-profile')?.addEventListener('click', (e) => {
    e.preventDefault();
    actions.setView('profile');
  });

  document.getElementById('logo-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (state.token) {
      actions.setView('home');
    } else {
      actions.setView('login');
    }
  });

  // Logout button listener
  document.getElementById('user-logout-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    actions.logout();
  });

  // Query server connectivity state
  await actions.fetchProducts();

  // Check Session state
  if (state.token) {
    actions.setView('home');
  } else {
    actions.setView('login');
  }
  
  actions.updateCartBadge();

  // Initialize Components
  initCart(state, actions);
  initChatbot(state, actions);
});
