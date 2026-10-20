/* ==========================================
   LUMINA CHATBOT COMPONENT - FLOATING AI ASSISTANT
   ========================================== */

let chatState = null;
let chatActions = null;

export const initChatbot = (state, actions) => {
  chatState = state;
  chatActions = actions;

  const container = document.getElementById('chatbot-widget');
  if (!container) return;

  // Render chatbot widget skeleton
  container.innerHTML = `
    <!-- Floating toggle button -->
    <button class="chatbot-toggle" id="chatbot-toggle-btn" aria-label="Open AI Assistant">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"></path>
        <rect x="5" y="8" width="14" height="10" rx="3"></rect>
        <line x1="9" y1="22" x2="9" y2="18"></line>
        <line x1="15" y1="22" x2="15" y2="18"></line>
        <line x1="9" y1="13" x2="9.01" y2="13"></line>
        <line x1="15" y1="13" x2="15.01" y2="13"></line>
      </svg>
    </button>

    <!-- Chat Pane dialogue -->
    <div class="chatbot-pane" id="chatbot-pane">
      <div class="chatbot-header">
        <div class="chatbot-header-info">
          <div class="chatbot-header-avatar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="5" y="8" width="14" height="10" rx="3"></rect>
              <path d="M12 2v6"></path>
            </svg>
          </div>
          <div class="chatbot-header-title">
            <span class="chatbot-name">Lumina AI</span>
            <span class="chatbot-status">Online</span>
          </div>
        </div>
        <button class="chatbot-close-btn" id="chatbot-close-btn" aria-label="Close assistant">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <div class="chatbot-messages" id="chatbot-messages-box">
        <!-- Message bubbles injected here -->
      </div>

      <div class="chatbot-suggestions">
        <button class="suggestion-chip" data-msg="Discount Code">Discount Code</button>
        <button class="suggestion-chip" data-msg="Recommend Lighting">Smart Lighting</button>
        <button class="suggestion-chip" data-msg="Track Order">Track Order</button>
        <button class="suggestion-chip" data-msg="Returns Policy">Returns</button>
      </div>

      <form class="chatbot-input-form" id="chatbot-input-form">
        <input type="text" class="chatbot-input" id="chatbot-text-input" placeholder="Type your message..." autocomplete="off">
        <button type="submit" class="chatbot-send-btn" aria-label="Send message">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </form>
    </div>
  `;

  const toggleBtn = document.getElementById('chatbot-toggle-btn');
  const closeBtn = document.getElementById('chatbot-close-btn');
  const pane = document.getElementById('chatbot-pane');
  const msgBox = document.getElementById('chatbot-messages-box');
  const form = document.getElementById('chatbot-input-form');
  const input = document.getElementById('chatbot-text-input');

  // Toggle pane
  toggleBtn?.addEventListener('click', () => {
    pane?.classList.toggle('active');
    if (pane?.classList.contains('active') && msgBox?.children.length === 0) {
      // Add greeting
      addMessage(`Hi ${chatState.username || 'Guest'}! I am your LUMINA Assistant. How can I help illuminate your setup today?`, 'bot');
    }
  });

  closeBtn?.addEventListener('click', () => {
    pane?.classList.remove('active');
  });

  const addMessage = (text, sender) => {
    if (!msgBox) return;
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    bubble.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'); // basic bold formatting
    msgBox.appendChild(bubble);
    msgBox.scrollTop = msgBox.scrollHeight;
  };

  const showTypingIndicator = () => {
    if (!msgBox) return;
    const indicator = document.createElement('div');
    indicator.className = 'chat-bubble bot typing-indicator-wrapper';
    indicator.id = 'typing-indicator';
    indicator.innerHTML = `
      <div class="typing-indicator">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    `;
    msgBox.appendChild(indicator);
    msgBox.scrollTop = msgBox.scrollHeight;
  };

  const removeTypingIndicator = () => {
    const indicator = document.getElementById('typing-indicator');
    indicator?.remove();
  };

  // Bot response mapping
  const getResponseText = (cleanText) => {
    const text = cleanText.toLowerCase();

    if (text.includes('discount') || text.includes('code') || text.includes('offer')) {
      return "Use code **LUMINA10** for 10% off your purchase! You can add products to your cart and check out.";
    }
    if (text.includes('light') || text.includes('lamp') || text.includes('aura') || text.includes('prism') || text.includes('ambient')) {
      return "LUMINA offers state-of-the-art illumination gears:\n- **Lumina Aura Smart Lamp** ($129.00) with premium HSL color sync.\n- **Lumina Prism Light Bar** ($89.00) with zero screen glare.\nHead over to the **Shop** view to add them to your cart.";
    }
    if (text.includes('track') || text.includes('order') || text.includes('ship') || text.includes('transit')) {
      return "You can view and track your orders live in the **My Orders** navigation view. Shipments progress in real time from Processing to Delivered!";
    }
    if (text.includes('return') || text.includes('refund') || text.includes('warranty')) {
      return "LUMINA offers a **30-day money-back guarantee** with free return labels. Contact support@lumina.tech to start a return.";
    }
    if (text.includes('keyboard') || text.includes('matrix') || text.includes('peripheral') || text.includes('keycaps')) {
      return "The **Lumina Matrix Keyboard** ($189.00) features low-profile keycaps, silent switches, and customizable neon backlighting. Perfect for typing under dark setups!";
    }
    if (text.includes('audio') || text.includes('headphones') || text.includes('portal') || text.includes('anc')) {
      return "Our flagship **Lumina Portal Headphones** ($249.00) deliver hybrid ANC and immersive 3D spatial soundstages.";
    }
    if (text.includes('hi') || text.includes('hello') || text.includes('hey') || text.includes('greet')) {
      return "Hello! I can help you with product recommendations, discount codes, order tracking, and returns. What are you looking to add to your setup?";
    }

    return "LUMINA manufactures premium ambient setups and gears for creators. You can checkout items in your cart to place orders, track them, or email support@lumina.tech for custom developer packages.";
  };

  const handleUserMessage = (userText) => {
    if (!userText.trim()) return;

    addMessage(userText, 'user');
    showTypingIndicator();

    setTimeout(() => {
      removeTypingIndicator();
      const botResponse = getResponseText(userText);
      addMessage(botResponse, 'bot');
    }, 1200);
  };

  // Submit form
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = input.value;
    if (message.trim()) {
      handleUserMessage(message);
      input.value = '';
    }
  });

  // Wire suggestion chips
  container.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const msg = chip.getAttribute('data-msg');
      handleUserMessage(msg);
    });
  });
};
