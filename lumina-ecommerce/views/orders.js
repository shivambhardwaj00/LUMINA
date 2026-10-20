/* ==========================================
   LUMINA ORDERS VIEW - ORDER TRACKING
   ========================================== */

export const ordersView = {
  render(container, state, actions) {
    // Simulate order shipping progression in background for realism
    state.orders.forEach(order => {
      if (order.status === 'processing') {
        // Change to shipping in 12 seconds
        if (!order.timerStarted) {
          order.timerStarted = true;
          setTimeout(() => {
            order.status = 'shipping';
            actions.saveState();
            if (state.currentView === 'orders') {
              this.render(container, state, actions); // Re-render to update UI
            }
            actions.showToast(`Order ${order.orderId} is now In Transit!`, 'info');
          }, 12000);
        }
      } else if (order.status === 'shipping') {
        // Change to delivered in another 15 seconds
        if (!order.timerDeliveredStarted) {
          order.timerDeliveredStarted = true;
          setTimeout(() => {
            order.status = 'delivered';
            actions.saveState();
            if (state.currentView === 'orders') {
              this.render(container, state, actions); // Re-render to update UI
            }
            actions.showToast(`Order ${order.orderId} has been Delivered!`, 'success');
          }, 15000);
        }
      }
    });

    if (state.orders.length === 0) {
      container.innerHTML = `
        <div class="orders-container">
          <div class="section-header" style="text-align: left;">
            <h1 class="section-title" style="font-size: 2.25rem;">My Orders</h1>
            <p class="section-subtitle">Manage and track your premium hardware acquisitions.</p>
          </div>
          <div class="orders-empty">
            <svg class="orders-empty-icon" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"></path>
            </svg>
            <h2 style="font-family: var(--font-family-title); font-size: 1.5rem; color: var(--color-text-primary);">No Orders Yet</h2>
            <p style="color: var(--color-text-secondary); max-width: 380px; margin: 0 auto;">
              Your acquisition logs are empty. Head over to the store page to outfit your desk with the LUMINA ecosystem.
            </p>
            <button class="btn-grad" id="orders-go-shop" style="margin-top: 0.5rem;">Go to Shop</button>
          </div>
        </div>
      `;

      document.getElementById('orders-go-shop')?.addEventListener('click', () => {
        actions.setView('shop');
      });
      return;
    }

    const getTimelineHTML = (status) => {
      const steps = [
        { key: 'processing', label: 'Processing', val: 1 },
        { key: 'shipping', label: 'In Transit', val: 2 },
        { key: 'delivered', label: 'Delivered', val: 3 }
      ];
      
      let currentVal = 1;
      if (status === 'shipping') currentVal = 2;
      if (status === 'delivered') currentVal = 3;

      let progressWidth = '0%';
      if (currentVal === 2) progressWidth = '50%';
      if (currentVal === 3) progressWidth = '100%';

      return `
        <div class="order-tracking-timeline">
          <div class="timeline-progress-bar" style="width: ${progressWidth}"></div>
          ${steps.map(step => {
            const isCompleted = step.val <= currentVal;
            const completedClass = isCompleted ? 'completed' : '';
            const checkIcon = step.val < currentVal || status === 'delivered' 
              ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>` 
              : step.val;
            return `
              <div class="timeline-step ${completedClass}">
                <div class="step-node">${checkIcon}</div>
                <span class="step-label">${step.label}</span>
              </div>
            `;
          }).join('')}
        </div>
      `;
    };

    container.innerHTML = `
      <div class="orders-container">
        <!-- Section Header -->
        <div class="section-header" style="text-align: left;">
          <h1 class="section-title" style="font-size: 2.25rem;">My Orders</h1>
          <p class="section-subtitle">Track shipment statuses and download invoices for your acquisitions.</p>
        </div>

        <!-- Orders List -->
        <div class="orders-list">
          ${state.orders.map(order => {
            const orderTotal = order.items.reduce((sum, item) => sum + (item.price * item.qty), 0);
            return `
              <div class="order-group-card" data-order-id="${order.orderId}">
                <!-- Card Header -->
                <div class="order-header-row">
                  <div class="order-metadata">
                    <div class="order-meta-item">
                      <span class="order-meta-label">Order ID</span>
                      <span class="order-meta-val order-id-val">${order.orderId}</span>
                    </div>
                    <div class="order-meta-item">
                      <span class="order-meta-label">Date Placed</span>
                      <span class="order-meta-val">${order.date}</span>
                    </div>
                    <div class="order-meta-item">
                      <span class="order-meta-label">Total Amount</span>
                      <span class="order-meta-val">$${orderTotal.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <button class="invoice-btn" data-order-id="${order.orderId}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7 10 12 15 17 10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                    Invoice
                  </button>
                </div>

                <!-- Card Body -->
                <div class="order-body">
                  <div class="order-items-list">
                    ${order.items.map(item => `
                      <div class="order-item-row">
                        <div class="order-item-info">
                          <img src="${item.image}" alt="${item.title}" class="order-item-thumb">
                          <div class="order-item-details">
                            <span class="order-item-name">${item.title}</span>
                            <span class="order-item-qty-price">$${item.price.toFixed(2)} &times; ${item.qty}</span>
                          </div>
                        </div>
                        <span class="order-item-subtotal">$${(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    `).join('')}
                  </div>

                  <!-- Tracking Timeline -->
                  ${getTimelineHTML(order.status)}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Wire up Invoice Download clicks
    container.querySelectorAll('.invoice-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const orderId = btn.getAttribute('data-order-id');
        actions.showToast(`Downloading invoice for Order ${orderId}...`, 'success');
        
        // Simulate PDF download by generating text block in window or logs
        const order = state.orders.find(o => o.orderId === orderId);
        if (order) {
          const invoiceContent = `
========================================
            LUMINA INVOICE
========================================
Order ID: ${order.orderId}
Date: ${order.date}
Status: ${order.status.toUpperCase()}
----------------------------------------
Items Purchased:
${order.items.map(i => `- ${i.title} (x${i.qty}): $${(i.price * i.qty).toFixed(2)}`).join('\n')}
----------------------------------------
TOTAL PAID: $${order.items.reduce((s, i) => s + (i.price * i.qty), 0).toFixed(2)}
========================================
Thank you for support of LUMINA Technologies!
          `;
          
          // Download invoice file dynamically
          const blob = new Blob([invoiceContent], { type: 'text/plain' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `LUMINA-Invoice-${orderId}.txt`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      });
    });
  }
};
