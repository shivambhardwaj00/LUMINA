/* ==========================================
   LUMINA LOGIN VIEW - DUAL MODE AUTHENTICATION
   ========================================== */

import { API_BASE } from '../app.js';

export const loginView = {
  render(container, state, actions) {
    let activeTab = 'signin'; // signin or signup

    const renderForm = () => {
      const formContainer = container.querySelector('#auth-form-viewport');
      if (!formContainer) return;

      if (activeTab === 'signin') {
        formContainer.innerHTML = `
          <form class="auth-form" id="signin-form">
            <div class="form-group">
              <label for="signin-username" class="form-label">Username</label>
              <input type="text" id="signin-username" class="form-input" placeholder="Enter your username" required autocomplete="username">
            </div>

            <div class="form-group">
              <label for="signin-password" class="form-label">Password</label>
              <div class="password-input-wrapper">
                <input type="password" id="signin-password" class="form-input" placeholder="Enter your password" required autocomplete="current-password">
                <button type="button" class="password-toggle-btn" tabindex="-1">
                  <svg class="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
              </div>
            </div>

            <button type="submit" class="btn-grad auth-submit-btn" id="signin-submit">
              Sign In
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </form>
        `;
      } else {
        formContainer.innerHTML = `
          <form class="auth-form" id="signup-form">
            <div class="form-group">
              <label for="signup-username" class="form-label">Username</label>
              <input type="text" id="signup-username" class="form-input" placeholder="Create a username" required autocomplete="username">
            </div>

            <div class="form-group">
              <label for="signup-email" class="form-label">Email Address</label>
              <input type="email" id="signup-email" class="form-input" placeholder="Enter your email" required autocomplete="email">
            </div>

            <div class="form-group">
              <label for="signup-password" class="form-label">Password</label>
              <div class="password-input-wrapper">
                <input type="password" id="signup-password" class="form-input" placeholder="Create a password" required autocomplete="new-password">
                <button type="button" class="password-toggle-btn" tabindex="-1">
                  <svg class="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
              </div>
            </div>

            <div class="form-group">
              <label for="signup-confirm" class="form-label">Confirm Password</label>
              <input type="password" id="signup-confirm" class="form-input" placeholder="Confirm your password" required autocomplete="new-password">
            </div>

            <button type="submit" class="btn-grad auth-submit-btn" id="signup-submit">
              Create Account
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="20" y1="8" x2="20" y2="14"></line>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
            </button>
          </form>
        `;
      }

      // Bind show/hide password toggle
      formContainer.querySelectorAll('.password-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const wrapper = btn.closest('.password-input-wrapper');
          const inputField = wrapper?.querySelector('input');
          if (inputField) {
            if (inputField.type === 'password') {
              inputField.type = 'text';
              btn.classList.add('visible');
            } else {
              inputField.type = 'password';
              btn.classList.remove('visible');
            }
          }
        });
      });

      // Bind Sign In submit handler
      const signinForm = formContainer.querySelector('#signin-form');
      signinForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = signinForm.querySelector('#signin-username').value;
        const password = signinForm.querySelector('#signin-password').value;
        
        showLoadingState(true, 'signin-submit', 'Signing In...');
        clearFeedback();

        try {
          const res = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
          });
          const data = await res.json();
          
          if (!res.ok) {
            showFeedback(data.message || "Invalid credentials.", 'error');
            showLoadingState(false, 'signin-submit', 'Sign In');
          } else {
            actions.loginSuccess(data.token, data.username, data.email);
          }
        } catch (err) {
          // Connection failed: Fallback to local simulation mode
          console.warn("Auth server offline. Attempting local registration log lookup.");
          const users = JSON.parse(localStorage.getItem('lumina_sim_users')) || [];
          const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
          
          setTimeout(() => {
            if (user) {
              const mockToken = `local-token-${Math.random().toString(36).substring(2,10)}`;
              actions.loginSuccess(mockToken, user.username, user.email);
            } else {
              showFeedback("Invalid credentials (Local Mode).", 'error');
              showLoadingState(false, 'signin-submit', 'Sign In');
            }
          }, 600);
        }
      });

      // Bind Sign Up submit handler
      const signupForm = formContainer.querySelector('#signup-form');
      signupForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = signupForm.querySelector('#signup-username').value;
        const email = signupForm.querySelector('#signup-email').value;
        const password = signupForm.querySelector('#signup-password').value;
        const confirm = signupForm.querySelector('#signup-confirm').value;

        if (password !== confirm) {
          showFeedback("Passwords do not match.", 'error');
          return;
        }

        showLoadingState(true, 'signup-submit', 'Creating Account...');
        clearFeedback();

        try {
          const res = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
          });
          const data = await res.json();

          if (!res.ok) {
            showFeedback(data.message || "Registration failed.", 'error');
            showLoadingState(false, 'signup-submit', 'Create Account');
          } else {
            showFeedback(data.message || "Account created! Please sign in.", 'success');
            transitionToSignIn();
          }
        } catch (err) {
          // Connection failed: Fallback to register user locally in localStorage
          console.warn("Registration server offline. Creating user locally.");
          const users = JSON.parse(localStorage.getItem('lumina_sim_users')) || [];
          const userExists = users.some(u => u.username.toLowerCase() === username.toLowerCase());

          setTimeout(() => {
            if (userExists) {
              showFeedback("Username is already taken locally.", 'error');
              showLoadingState(false, 'signup-submit', 'Create Account');
            } else {
              users.push({ username, email, password });
              localStorage.setItem('lumina_sim_users', JSON.stringify(users));
              showFeedback("Registration successful (Local Mode)! Please sign in.", 'success');
              transitionToSignIn();
            }
          }, 600);
        }
      });
    };

    const transitionToSignIn = () => {
      setTimeout(() => {
        activeTab = 'signin';
        container.querySelector('.auth-tab[data-tab="signup"]')?.classList.remove('active');
        container.querySelector('.auth-tab[data-tab="signin"]')?.classList.add('active');
        renderForm();
      }, 1500);
    };

    const showFeedback = (msg, type) => {
      const box = container.querySelector('#auth-feedback-box');
      if (box) {
        box.textContent = msg;
        box.className = `auth-feedback ${type}`;
        box.style.display = 'block';
      }
    };

    const clearFeedback = () => {
      const box = container.querySelector('#auth-feedback-box');
      if (box) {
        box.style.display = 'none';
        box.className = 'auth-feedback';
      }
    };

    const showLoadingState = (isLoading, btnId, defaultText) => {
      const btn = container.querySelector(`#${btnId}`);
      if (btn) {
        btn.disabled = isLoading;
        btn.innerHTML = isLoading 
          ? `<span class="loading-dots"></span>${defaultText}` 
          : `${defaultText} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
      }
    };

    container.innerHTML = `
      <div class="auth-container">
        <div class="auth-card">
          <!-- Card Header -->
          <div class="auth-card-header">
            <svg class="auth-logo-icon" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 2L29 10V22L16 30L3 22V10L16 2Z" stroke="url(#auth-logo-grad)" stroke-width="2.5" stroke-linejoin="round"/>
              <path d="M16 8L24 13V19L16 24L8 19V13L16 8Z" fill="url(#auth-logo-grad)" opacity="0.8"/>
              <defs>
                <linearGradient id="auth-logo-grad" x1="3" y1="2" x2="29" y2="30" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#00f0ff"/>
                  <stop offset="0.5" stop-color="#7000ff"/>
                  <stop offset="1" stop-color="#bd34fe"/>
                </linearGradient>
              </defs>
            </svg>
            <h2 class="auth-card-title">Join LUMINA</h2>
            <p class="auth-card-subtitle">Authorize your device to unlock the smart ambient ecosystem.</p>
          </div>

          <!-- Tabs -->
          <div class="auth-tabs">
            <button class="auth-tab active" data-tab="signin">Sign In</button>
            <button class="auth-tab" data-tab="signup">Create Account</button>
          </div>

          <!-- Feedback Box -->
          <div class="auth-feedback" id="auth-feedback-box" style="display: none;"></div>

          <!-- Form Viewport -->
          <div class="auth-form-viewport" id="auth-form-viewport">
            <!-- Injected form goes here -->
          </div>
        </div>
      </div>
    `;

    renderForm();

    // Tab Listeners
    container.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        if (target === activeTab) return;
        
        container.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeTab = target;
        clearFeedback();
        renderForm();
      });
    });
  }
};
