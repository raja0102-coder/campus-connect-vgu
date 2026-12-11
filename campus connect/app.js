/* ==========================================================================
   Campus Connect - Core Application & Reactive Store
   ========================================================================== */

(function () {
  'use strict';

  // State Initialization with LocalStorage Persistence
  const STORAGE_KEY = 'CAMPUS_CONNECT_STATE_V2';

  const defaultState = {
    user: {
      name: 'Aarav Mehta',
      roll: 'CS23B1042',
      branch: 'Computer Science & Engineering',
      hostel: 'Tagore Hall B-214',
      avatar: 'images/avatar.jpg',
      isPartner: true,
      partnerStats: {
        completed: 12,
        activeMins: 210,
        earnings: 480
      }
    },
    boardStatus: 'All Clear · 14 Runners Active',
    marketplace: [
      {
        id: 'm1',
        title: 'Casio fx-991EX Scientific Calculator',
        category: 'Study',
        price: 750,
        condition: 'Like New',
        seller: 'Rohan Sharma',
        sellerAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
        verified: true,
        image: 'images/calculator.jpg',
        description: 'Ideal for semester 3 & 4 engineering exams. Dual power solar + battery. All matrix and complex mode features unlocked.',
        date: '2 hours ago',
        status: 'available'
      },
      {
        id: 'm2',
        title: 'Sleek Gear Hybrid Bicycle + Heavy Lock',
        category: 'Mobility',
        price: 2800,
        condition: 'Good Condition',
        seller: 'Ananya Gupta',
        sellerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
        verified: true,
        image: 'images/bicycle.jpg',
        description: 'Lightweight aluminium frame. Front suspension, smooth 21-speed gears. Perfect for campus commuting from hostels to academic blocks.',
        date: '5 hours ago',
        status: 'available'
      },
      {
        id: 'm3',
        title: 'Minimalist Touch LED Desk Study Lamp',
        category: 'Electronics',
        price: 450,
        condition: 'Excellent',
        seller: 'Priya Patel',
        sellerAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
        verified: true,
        image: 'images/lamp.jpg',
        description: 'Warm ambient LED light with 3 brightness modes and flexible neck. USB rechargeable.',
        date: '1 day ago',
        status: 'available'
      },
      {
        id: 'm4',
        title: 'Signals & Systems Printed Notes + Solved PYQs',
        category: 'Study',
        price: 150,
        condition: 'Brand New',
        seller: 'Aarav Mehta',
        sellerAvatar: 'images/avatar.jpg',
        verified: true,
        image: 'images/notes.jpg',
        description: 'Comprehensive handwritten engineering notes covering Op-Amps, Bode Plots, and Fourier Transforms with step-by-step solved questions.',
        date: 'Just now',
        status: 'available'
      }
    ],
    deliveries: [
      {
        id: 'd101',
        platform: 'Amazon',
        gate: 'North Gate',
        hostel: 'Tagore Hall B-214',
        room: 'B-214',
        item: 'Electronics Box (1.2 kg)',
        tip: 40,
        runner: 'Aarav Mehta',
        status: 'in-transit', // available, in-transit, completed
        step: 3, // 1: Order Placed, 2: Gate Pickup, 3: On The Move, 4: Delivered
        date: '15 mins ago'
      },
      {
        id: 'd102',
        platform: 'Flipkart',
        gate: 'Main Gate',
        hostel: 'Visvesvaraya Hall',
        room: 'A-102',
        item: 'Ergonomic Study Cushion',
        tip: 50,
        runner: 'Unassigned',
        status: 'available',
        step: 1,
        date: '25 mins ago'
      }
    ],
    resources: [
      {
        id: 'r1',
        title: 'Data Structures & Algorithms C++ Master Sheet',
        subject: 'CS201',
        type: 'Notes',
        price: 0,
        author: 'Rohan Sharma',
        downloads: 142,
        rating: 4.9,
        link: '#'
      },
      {
        id: 'r2',
        title: 'Digital Logic PYQ Solutions (2020-2025)',
        subject: 'CS204',
        type: 'Question Bank',
        price: 50,
        author: 'Ananya Gupta',
        downloads: 89,
        rating: 4.8,
        link: '#'
      },
      {
        id: 'r3',
        title: 'Signals & Systems Quick Formula Cheat Sheet',
        subject: 'EC202',
        type: 'Cheat Sheet',
        price: 0,
        author: 'Aarav Mehta',
        downloads: 215,
        rating: 5.0,
        link: '#'
      }
    ],
    notifications: [
      {
        id: 'n1',
        title: 'New Marketplace Inquiry',
        desc: 'Priya Patel sent a message regarding your Signals & Systems Notes.',
        time: '10m ago',
        unread: true,
        type: 'market'
      },
      {
        id: 'n2',
        title: 'Delivery Progress Alert',
        desc: 'Handoff #d101 picked up at North Gate. En route to Tagore Hall.',
        time: '25m ago',
        unread: true,
        type: 'delivery'
      },
      {
        id: 'n3',
        title: 'Weekly Partner Bonus Unlocked',
        desc: 'Complete 3 more gate deliveries today to earn an extra ₹100 campus bonus.',
        time: '2h ago',
        unread: true,
        type: 'partner'
      }
    ]
  };

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return defaultState;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateBadges();
  }

  const state = loadState();

  // Helper Functions
  function updateBadges() {
    const unreadCount = state.notifications.filter(n => n.unread).length;
    const notifBadge = document.getElementById('header-notif-badge');
    const navNotifCount = document.getElementById('nav-notif-count');
    if (notifBadge) notifBadge.textContent = unreadCount;
    if (navNotifCount) navNotifCount.textContent = unreadCount;

    const marketCount = document.getElementById('nav-market-count');
    if (marketCount) marketCount.textContent = state.marketplace.length;

    const deliveryCount = document.getElementById('nav-delivery-count');
    if (deliveryCount) deliveryCount.textContent = state.deliveries.filter(d => d.status !== 'completed').length;
  }

  function showToast(title, message, iconClass = 'fa-solid fa-circle-check') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <i class="${iconClass}" style="color: var(--accent-cyan); font-size: 1.2rem;"></i>
      <div>
        <h4 style="font-size: 0.9rem; font-weight: 700; margin-bottom: 2px;">${title}</h4>
        <p style="font-size: 0.8rem; color: var(--text-secondary);">${message}</p>
      </div>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'slideInRight 0.3s reverse forwards';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // Navigation Router
  function navigateTo(viewName) {
    // Update Active Link UI
    document.querySelectorAll('.nav-link, .mobile-nav-item').forEach(el => {
      if (el.getAttribute('data-view') === viewName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    const appView = document.getElementById('app-view');
    if (!appView) return;

    window.location.hash = `#/${viewName}`;

    switch (viewName) {
      case 'dashboard':
        renderDashboard(appView);
        break;
      case 'marketplace':
        renderMarketplace(appView);
        break;
      case 'delivery':
        renderDelivery(appView);
        break;
      case 'partner':
        renderPartner(appView);
        break;
      case 'resources':
        renderResources(appView);
        break;
      case 'notifications':
        renderNotifications(appView);
        break;
      case 'profile':
        renderProfile(appView);
        break;
      default:
        renderDashboard(appView);
    }
    window.scrollTo(0, 0);
  }

  // VIEW 1: Dashboard
  function renderDashboard(container) {
    const activeDeliveries = state.deliveries.filter(d => d.status !== 'completed').length;
    const unreadNotifs = state.notifications.filter(n => n.unread).length;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <span class="date-badge">FRIDAY · 04 SEPTEMBER</span>
          <h2>Good morning, ${state.user.name.split(' ')[0]} 👋</h2>
          <p>Here is what is happening across campus today.</p>
        </div>
        <button class="btn-primary" onclick="window.app.openRequestDeliveryModal()">
          <i class="fa-solid fa-truck-fast"></i>
          <span>Request Gate Handoff</span>
        </button>
      </div>

      <!-- Metric Summary Cards -->
      <div class="grid-4">
        <div class="metric-card">
          <div class="metric-icon">
            <i class="fa-solid fa-store"></i>
          </div>
          <div>
            <div class="metric-value">${state.marketplace.length}</div>
            <div class="metric-label">Active Listings</div>
          </div>
        </div>

        <div class="metric-card emerald">
          <div class="metric-icon">
            <i class="fa-solid fa-user-check"></i>
          </div>
          <div>
            <div class="metric-value">14</div>
            <div class="metric-label">Runners Online</div>
          </div>
        </div>

        <div class="metric-card amber">
          <div class="metric-icon">
            <i class="fa-solid fa-box-open"></i>
          </div>
          <div>
            <div class="metric-value">${activeDeliveries}</div>
            <div class="metric-label">Live Handoffs</div>
          </div>
        </div>

        <div class="metric-card violet">
          <div class="metric-icon">
            <i class="fa-solid fa-bell"></i>
          </div>
          <div>
            <div class="metric-value">${unreadNotifs}</div>
            <div class="metric-label">Unread Alerts</div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <!-- Fresh on the Board -->
        <div>
          <div class="panel-header">
            <h3 class="panel-title"><i class="fa-solid fa-fire"></i> Fresh on the Board</h3>
            <button class="btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="window.app.navigateTo('marketplace')">View All</button>
          </div>
          <div class="grid-3" style="margin-bottom: 0;">
            ${state.marketplace.slice(0, 3).map(item => `
              <div class="product-card" onclick="window.app.openItemDetailModal('${item.id}')">
                <div class="product-image-wrap">
                  <img src="${item.image}" alt="${item.title}">
                  <span class="category-tag">${item.category}</span>
                  <span class="price-tag">₹${item.price}</span>
                </div>
                <div class="product-body">
                  <h4 class="product-title">${item.title}</h4>
                  <p class="product-desc">${item.description}</p>
                  <div class="seller-row">
                    <div class="seller-info">
                      <img src="${item.sellerAvatar}" class="seller-avatar" alt="${item.seller}">
                      <span>${item.seller}</span>
                    </div>
                    ${item.verified ? '<i class="fa-solid fa-circle-check verified-badge" title="Verified Student"></i>' : ''}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Quick Activity Ticker & Actions -->
        <div>
          <div class="panel" style="margin-bottom: 20px;">
            <h3 class="panel-title" style="margin-bottom: 16px;"><i class="fa-solid fa-bolt"></i> Quick Actions</h3>
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <button class="btn-primary" style="width: 100%; justify-content: center;" onclick="window.app.openCreateMarketplaceModal()">
                <i class="fa-solid fa-tag"></i> Sell Something
              </button>
              <button class="btn-secondary" style="width: 100%; justify-content: center;" onclick="window.app.openRequestDeliveryModal()">
                <i class="fa-solid fa-box"></i> Need a Handoff?
              </button>
              <button class="btn-secondary" style="width: 100%; justify-content: center;" onclick="window.app.openShareResourceModal()">
                <i class="fa-solid fa-file-arrow-up"></i> Share Study Notes
              </button>
            </div>
          </div>

          <div class="panel">
            <h3 class="panel-title" style="margin-bottom: 16px;"><i class="fa-solid fa-clock-rotate-left"></i> Little Updates</h3>
            <div style="display: flex; flex-direction: column; gap: 14px;">
              <div style="display: flex; gap: 12px; font-size: 0.85rem;">
                <i class="fa-solid fa-circle-dot" style="color: var(--accent-cyan); margin-top: 4px;"></i>
                <div>
                  <div style="font-weight: 600;">North Gate Handoff Ready</div>
                  <div style="color: var(--text-secondary); font-size: 0.78rem;">Runner assigned for package #d101</div>
                </div>
              </div>
              <div style="display: flex; gap: 12px; font-size: 0.85rem;">
                <i class="fa-solid fa-circle-dot" style="color: var(--accent-emerald); margin-top: 4px;"></i>
                <div>
                  <div style="font-weight: 600;">New Study Notes Added</div>
                  <div style="color: var(--text-secondary); font-size: 0.78rem;">Signals & Systems Formulas shared by Aarav</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // VIEW 2: Marketplace
  function renderMarketplace(container, filterCat = 'All') {
    const categories = ['All', 'Study', 'Mobility', 'Electronics', 'Room'];
    const filtered = filterCat === 'All' 
      ? state.marketplace 
      : state.marketplace.filter(i => i.category === filterCat);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h2>Campus Marketplace 🛒</h2>
          <p>Buy, sell, and trade textbook notes, electronics, and dorm essentials safely.</p>
        </div>
        <button class="btn-primary" onclick="window.app.openCreateMarketplaceModal()">
          <i class="fa-solid fa-plus"></i> Post New Listing
        </button>
      </div>

      <!-- Filter Pills Bar -->
      <div class="filter-bar">
        ${categories.map(cat => `
          <button class="filter-pill ${cat === filterCat ? 'active' : ''}" onclick="window.app.filterMarketplace('${cat}')">
            ${cat}
          </button>
        `).join('')}
      </div>

      <!-- Grid of Items -->
      <div class="grid-3">
        ${filtered.map(item => `
          <div class="product-card" onclick="window.app.openItemDetailModal('${item.id}')">
            <div class="product-image-wrap">
              <img src="${item.image}" alt="${item.title}">
              <span class="category-tag">${item.category}</span>
              <span class="price-tag">₹${item.price}</span>
            </div>
            <div class="product-body">
              <h4 class="product-title">${item.title}</h4>
              <p class="product-desc">${item.description}</p>
              <div class="seller-row">
                <div class="seller-info">
                  <img src="${item.sellerAvatar}" class="seller-avatar" alt="${item.seller}">
                  <span>${item.seller}</span>
                </div>
                ${item.verified ? '<i class="fa-solid fa-circle-check verified-badge" title="Verified Student"></i>' : ''}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // VIEW 3: Gate Handoffs (Deliveries)
  function renderDelivery(container) {
    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h2>Gate-to-Room Handoffs 🚚</h2>
          <p>Get your packages delivered from campus main gates straight to your hostel room.</p>
        </div>
        <button class="btn-primary" onclick="window.app.openRequestDeliveryModal()">
          <i class="fa-solid fa-plus"></i> Request Gate Delivery
        </button>
      </div>

      <div class="panel">
        <h3 class="panel-title" style="margin-bottom: 20px;"><i class="fa-solid fa-map-location-dot"></i> Live Handoffs Tracker</h3>
        ${state.deliveries.map(del => `
          <div class="delivery-card">
            <div class="delivery-header">
              <div class="delivery-route">
                <i class="fa-solid fa-location-dot"></i> ${del.gate} &nbsp; ➔ &nbsp; ${del.hostel} (${del.room})
              </div>
              <span class="tip-badge">Tip: ₹${del.tip}</span>
            </div>

            <div style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 12px;">
              <strong>Item:</strong> ${del.item} | <strong>Platform:</strong> ${del.platform} | <strong>Runner:</strong> ${del.runner}
            </div>

            <!-- Stepper -->
            <div class="stepper-wrap">
              <div class="stepper-line-active" style="width: ${(del.step - 1) * 33.3}%;"></div>
              
              <div class="step-node ${del.step >= 1 ? (del.step > 1 ? 'completed' : 'active') : ''}">
                <div class="step-dot"><i class="fa-solid fa-clock"></i></div>
                <span class="step-label">Placed</span>
              </div>

              <div class="step-node ${del.step >= 2 ? (del.step > 2 ? 'completed' : 'active') : ''}">
                <div class="step-dot"><i class="fa-solid fa-box"></i></div>
                <span class="step-label">Gate Pickup</span>
              </div>

              <div class="step-node ${del.step >= 3 ? (del.step > 3 ? 'completed' : 'active') : ''}">
                <div class="step-dot"><i class="fa-solid fa-person-running"></i></div>
                <span class="step-label">On the Move</span>
              </div>

              <div class="step-node ${del.step >= 4 ? 'completed active' : ''}">
                <div class="step-dot"><i class="fa-solid fa-house-circle-check"></i></div>
                <span class="step-label">Delivered</span>
              </div>
            </div>

            <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 16px;">
              <span style="font-size: 0.78rem; color: var(--text-muted);">${del.date}</span>
              ${del.step < 4 ? `
                <button class="btn-secondary" style="padding: 6px 14px; font-size: 0.8rem;" onclick="window.app.advanceDeliveryStep('${del.id}')">
                  <i class="fa-solid fa-forward"></i> Simulate Next Step
                </button>
              ` : '<span style="color: var(--accent-emerald); font-weight: 700; font-size: 0.85rem;"><i class="fa-solid fa-circle-check"></i> Delivery Complete</span>'}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // VIEW 4: Partner Desk
  function renderPartner(container) {
    const availableJobs = state.deliveries.filter(d => d.status === 'available');

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h2>Campus Runner Partner Desk ⚡</h2>
          <p>Earn extra pocket money by picking up gate packages on your way back to hostel.</p>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-weight: 600; font-size: 0.9rem;">Partner Status:</span>
          <button class="btn-primary" style="background: ${state.user.isPartner ? 'var(--gradient-accent)' : 'var(--bg-tertiary)'};" onclick="window.app.togglePartnerStatus()">
            <i class="fa-solid fa-power-off"></i> ${state.user.isPartner ? 'Available Now' : 'Offline'}
          </button>
        </div>
      </div>

      <!-- Partner Weekly Stats -->
      <div class="grid-3">
        <div class="metric-card emerald">
          <div class="metric-icon"><i class="fa-solid fa-indian-rupee-sign"></i></div>
          <div>
            <div class="metric-value">₹${state.user.partnerStats.earnings}</div>
            <div class="metric-label">Total Earnings</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon"><i class="fa-solid fa-person-running"></i></div>
          <div>
            <div class="metric-value">${state.user.partnerStats.completed}</div>
            <div class="metric-label">Handoffs Completed</div>
          </div>
        </div>

        <div class="metric-card amber">
          <div class="metric-icon"><i class="fa-solid fa-stopwatch"></i></div>
          <div>
            <div class="metric-value">${state.user.partnerStats.activeMins} min</div>
            <div class="metric-label">Time On the Move</div>
          </div>
        </div>
      </div>

      <div class="panel">
        <h3 class="panel-title" style="margin-bottom: 20px;"><i class="fa-solid fa-list-check"></i> Available Handoff Requests</h3>
        ${availableJobs.length > 0 ? availableJobs.map(job => `
          <div class="delivery-card">
            <div class="delivery-header">
              <div class="delivery-route">
                <i class="fa-solid fa-location-dot"></i> ${job.gate} ➔ ${job.hostel} (${job.room})
              </div>
              <span class="tip-badge">Tip Earn: ₹${job.tip}</span>
            </div>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 14px;">
              Item: ${job.item} | Delivery Service: ${job.platform}
            </p>
            <button class="btn-primary" onclick="window.app.acceptDelivery('${job.id}')">
              <i class="fa-solid fa-hand-holding-hand"></i> Accept & Pickup Order
            </button>
          </div>
        `).join('') : '<p style="color: var(--text-muted); font-size: 0.9rem;">No unassigned deliveries available right now. Check back soon!</p>'}
      </div>
    `;
  }

  // VIEW 5: Study Shelf (Resources)
  function renderResources(container) {
    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h2>Academic Study Shelf 📚</h2>
          <p>Access and share verified lecture notes, PYQs, formula cheat sheets, and lab reports.</p>
        </div>
        <button class="btn-primary" onclick="window.app.openShareResourceModal()">
          <i class="fa-solid fa-file-arrow-up"></i> Share Resource
        </button>
      </div>

      <div class="grid-3">
        ${state.resources.map(res => `
          <div class="panel" style="margin-bottom: 0;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
              <span class="category-tag" style="position: static;">${res.subject}</span>
              <span style="font-weight: 700; color: var(--accent-emerald); font-size: 0.88rem;">${res.price === 0 ? 'FREE' : '₹' + res.price}</span>
            </div>
            <h4 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 8px;">${res.title}</h4>
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 16px;">
              By ${res.author} · <i class="fa-solid fa-star" style="color: var(--accent-amber);"></i> ${res.rating} (${res.downloads} downloads)
            </div>
            <button class="btn-secondary" style="width: 100%; justify-content: center;" onclick="window.app.downloadResource('${res.title}')">
              <i class="fa-solid fa-download"></i> View / Download
            </button>
          </div>
        `).join('')}
      </div>
    `;
  }

  // VIEW 6: Notifications
  function renderNotifications(container) {
    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h2>Notification Inbox 🔔</h2>
          <p>Stay up-to-date with marketplace responses and package tracking updates.</p>
        </div>
        <button class="btn-secondary" onclick="window.app.markAllNotificationsRead()">
          <i class="fa-solid fa-check-double"></i> Mark All as Read
        </button>
      </div>

      <div class="panel">
        <div style="display: flex; flex-direction: column; gap: 14px;">
          ${state.notifications.map(n => `
            <div style="display: flex; align-items: flex-start; gap: 16px; padding: 14px; border-radius: var(--radius-sm); background: ${n.unread ? 'rgba(0, 242, 254, 0.05)' : 'transparent'}; border: 1px solid ${n.unread ? 'var(--border-highlight)' : 'var(--border-color)'};">
              <i class="fa-solid fa-bell" style="color: ${n.unread ? 'var(--accent-cyan)' : 'var(--text-muted)'}; margin-top: 2px;"></i>
              <div style="flex: 1;">
                <h4 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 2px;">${n.title}</h4>
                <p style="font-size: 0.85rem; color: var(--text-secondary);">${n.desc}</p>
                <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 4px; display: block;">${n.time}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // VIEW 7: Digital Student ID & Profile
  function renderProfile(container) {
    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h2>Verified Student Profile 👤</h2>
          <p>Digital Identity Card and Campus Connect settings.</p>
        </div>
      </div>

      <div class="grid-2">
        <!-- 3D Holographic ID Card -->
        <div class="id-card-wrapper">
          <div class="id-card">
            <div class="id-card-header">
              <span class="id-institution">INSTITUTE OF TECHNOLOGY</span>
              <i class="fa-solid fa-shield-halved" style="color: var(--accent-cyan); font-size: 1.4rem;"></i>
            </div>
            <div class="id-card-body">
              <img src="${state.user.avatar}" alt="${state.user.name}" class="id-photo">
              <div class="id-details">
                <h3>${state.user.name}</h3>
                <p>${state.user.branch}</p>
                <p><i class="fa-solid fa-building-user"></i> ${state.user.hostel}</p>
                <span class="id-roll">${state.user.roll}</span>
              </div>
            </div>
            <div class="id-card-footer">
              <span>STATUS: VERIFIED STUDENT</span>
              <span>CAMPUS CONNECT ID</span>
            </div>
          </div>
        </div>

        <!-- Account Settings & Stats -->
        <div class="panel">
          <h3 class="panel-title" style="margin-bottom: 18px;"><i class="fa-solid fa-sliders"></i> Account Preferences</h3>
          
          <div style="margin-bottom: 20px;">
            <label style="font-weight: 600; font-size: 0.88rem; display: block; margin-bottom: 8px;">Delivery Partner Runner Mode</label>
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; background: rgba(255,255,255,0.04); border-radius: var(--radius-sm);">
              <span>Enable Partner Dispatch</span>
              <button class="btn-primary" style="padding: 6px 14px; font-size: 0.8rem;" onclick="window.app.togglePartnerStatus()">
                ${state.user.isPartner ? 'Active' : 'Disabled'}
              </button>
            </div>
          </div>

          <div>
            <h4 style="font-weight: 600; font-size: 0.88rem; margin-bottom: 12px;">Your Activity Summary</h4>
            <div style="display: flex; flex-direction: column; gap: 8px; font-size: 0.85rem; color: var(--text-secondary);">
              <div>• Marketplace Items Posted: <strong>1 item</strong></div>
              <div>• Gate Handoffs Requested: <strong>2 orders</strong></div>
              <div>• Resources Shared: <strong>1 cheat sheet</strong></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Modals Implementation
  function openModal(htmlContent) {
    const overlay = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');
    if (!overlay || !content) return;
    content.innerHTML = htmlContent;
    overlay.classList.add('active');
  }

  function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('active');
  }

  // Modal 1: Create Marketplace Listing
  function openCreateMarketplaceModal() {
    openModal(`
      <div class="modal-header">
        <h3 style="font-size: 1.2rem;"><i class="fa-solid fa-plus-circle" style="color: var(--accent-cyan);"></i> Post Marketplace Listing</h3>
        <button class="modal-close" onclick="window.app.closeModal()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form onsubmit="window.app.handleCreateListing(event)">
        <div class="form-group">
          <label>Item Title</label>
          <input type="text" id="m-title" placeholder="e.g. Ergonomic Desk Chair" required>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Category</label>
            <select id="m-category">
              <option value="Study">Study</option>
              <option value="Mobility">Mobility</option>
              <option value="Electronics">Electronics</option>
              <option value="Room">Room</option>
            </select>
          </div>
          <div class="form-group">
            <label>Price (₹)</label>
            <input type="number" id="m-price" placeholder="450" required>
          </div>
        </div>
        <div class="form-group">
          <label>Condition</label>
          <input type="text" id="m-condition" placeholder="e.g. Like New / 6 months used" required>
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea id="m-desc" rows="3" placeholder="Provide details about the item..." required></textarea>
        </div>
        <button type="submit" class="btn-primary" style="width: 100%; justify-content: center;">
          <i class="fa-solid fa-paper-plane"></i> Publish Listing
        </button>
      </form>
    `);
  }

  function handleCreateListing(e) {
    e.preventDefault();
    const title = document.getElementById('m-title').value;
    const category = document.getElementById('m-category').value;
    const price = parseInt(document.getElementById('m-price').value);
    const condition = document.getElementById('m-condition').value;
    const description = document.getElementById('m-desc').value;

    const newItem = {
      id: 'm' + Date.now(),
      title,
      category,
      price,
      condition,
      seller: state.user.name,
      sellerAvatar: state.user.avatar,
      verified: true,
      image: 'images/lamp.jpg',
      description,
      date: 'Just now',
      status: 'available'
    };

    state.marketplace.unshift(newItem);
    saveState();
    closeModal();
    showToast('Listing Published!', `${title} is now live on Campus Market.`);
    navigateTo('marketplace');
  }

  // Modal 2: Request Gate Handoff
  function openRequestDeliveryModal() {
    openModal(`
      <div class="modal-header">
        <h3 style="font-size: 1.2rem;"><i class="fa-solid fa-truck-fast" style="color: var(--accent-cyan);"></i> Request Gate Delivery</h3>
        <button class="modal-close" onclick="window.app.closeModal()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form onsubmit="window.app.handleRequestDelivery(event)">
        <div class="form-row">
          <div class="form-group">
            <label>Pickup Gate</label>
            <select id="d-gate">
              <option value="North Gate">North Gate</option>
              <option value="Main Gate">Main Gate</option>
              <option value="South Gate">South Gate</option>
            </select>
          </div>
          <div class="form-group">
            <label>E-Commerce Platform</label>
            <input type="text" id="d-platform" placeholder="Amazon / Flipkart / Zomato" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Hostel & Room #</label>
            <input type="text" id="d-hostel" value="${state.user.hostel}" required>
          </div>
          <div class="form-group">
            <label>Runner Tip Fee (₹)</label>
            <input type="number" id="d-tip" value="40" required>
          </div>
        </div>
        <div class="form-group">
          <label>Package Description</label>
          <input type="text" id="d-item" placeholder="e.g. Small cardboard package with OTP 4921" required>
        </div>
        <button type="submit" class="btn-primary" style="width: 100%; justify-content: center;">
          <i class="fa-solid fa-paper-plane"></i> Submit Delivery Request
        </button>
      </form>
    `);
  }

  function handleRequestDelivery(e) {
    e.preventDefault();
    const gate = document.getElementById('d-gate').value;
    const platform = document.getElementById('d-platform').value;
    const hostel = document.getElementById('d-hostel').value;
    const tip = parseInt(document.getElementById('d-tip').value);
    const item = document.getElementById('d-item').value;

    const newDel = {
      id: 'd' + Date.now(),
      platform,
      gate,
      hostel,
      room: hostel.split(' ').pop() || 'Room',
      item,
      tip,
      runner: 'Unassigned',
      status: 'available',
      step: 1,
      date: 'Just now'
    };

    state.deliveries.unshift(newDel);
    saveState();
    closeModal();
    showToast('Handoff Requested!', 'Your gate pickup request is broadcasted to online runners.');
    navigateTo('delivery');
  }

  // Modal 3: Share Resource
  function openShareResourceModal() {
    openModal(`
      <div class="modal-header">
        <h3 style="font-size: 1.2rem;"><i class="fa-solid fa-file-arrow-up" style="color: var(--accent-cyan);"></i> Share Study Resource</h3>
        <button class="modal-close" onclick="window.app.closeModal()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form onsubmit="window.app.handleShareResource(event)">
        <div class="form-group">
          <label>Resource Title</label>
          <input type="text" id="r-title" placeholder="e.g. Signals & Systems Mid-Sem Solved Papers" required>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Subject Code</label>
            <input type="text" id="r-subject" placeholder="EC202" required>
          </div>
          <div class="form-group">
            <label>Resource Type</label>
            <select id="r-type">
              <option value="Notes">Notes</option>
              <option value="Cheat Sheet">Cheat Sheet</option>
              <option value="Question Bank">Question Bank</option>
            </select>
          </div>
        </div>
        <button type="submit" class="btn-primary" style="width: 100%; justify-content: center;">
          <i class="fa-solid fa-upload"></i> Upload & Share Notes
        </button>
      </form>
    `);
  }

  function handleShareResource(e) {
    e.preventDefault();
    const title = document.getElementById('r-title').value;
    const subject = document.getElementById('r-subject').value;
    const type = document.getElementById('r-type').value;

    const newRes = {
      id: 'r' + Date.now(),
      title,
      subject,
      type,
      price: 0,
      author: state.user.name,
      downloads: 1,
      rating: 5.0,
      link: '#'
    };

    state.resources.unshift(newRes);
    saveState();
    closeModal();
    showToast('Resource Uploaded!', `${title} is now available on Study Shelf.`);
    navigateTo('resources');
  }

  // Modal 4: Item Detail View
  function openItemDetailModal(itemId) {
    const item = state.marketplace.find(i => i.id === itemId);
    if (!item) return;

    openModal(`
      <div class="modal-header">
        <h3 style="font-size: 1.2rem;">${item.title}</h3>
        <button class="modal-close" onclick="window.app.closeModal()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div style="margin-bottom: 16px; height: 220px; border-radius: var(--radius-md); overflow: hidden;">
        <img src="${item.image}" alt="${item.title}" style="width: 100%; height: 100%; object-fit: cover;">
      </div>
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
        <span class="category-tag" style="position: static;">${item.category} · ${item.condition}</span>
        <span style="font-size: 1.4rem; font-weight: 800; color: var(--accent-cyan);">₹${item.price}</span>
      </div>
      <p style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 20px;">
        ${item.description}
      </p>
      <div style="display: flex; gap: 12px;">
        <button class="btn-primary" style="flex: 1; justify-content: center;" onclick="window.app.contactSeller('${item.seller}')">
          <i class="fa-solid fa-comment"></i> Contact Seller (${item.seller})
        </button>
      </div>
    `);
  }

  // Interactive Actions
  function advanceDeliveryStep(id) {
    const del = state.deliveries.find(d => d.id === id);
    if (!del) return;
    if (del.step < 4) {
      del.step += 1;
      if (del.step === 4) del.status = 'completed';
      saveState();
      showToast('Delivery Updated', `Handoff #${id} advanced to Step ${del.step}`);
      const currentView = window.location.hash.replace('#/', '') || 'dashboard';
      navigateTo(currentView);
    }
  }

  function togglePartnerStatus() {
    state.user.isPartner = !state.user.isPartner;
    saveState();
    showToast('Partner Status Changed', `You are now ${state.user.isPartner ? 'AVAILABLE' : 'OFFLINE'}`);
    const currentView = window.location.hash.replace('#/', '') || 'dashboard';
    navigateTo(currentView);
  }

  function acceptDelivery(id) {
    const del = state.deliveries.find(d => d.id === id);
    if (!del) return;
    del.status = 'in-transit';
    del.runner = state.user.name;
    del.step = 2;
    saveState();
    showToast('Handoff Accepted!', `You are now the runner for order #${id}. Tip reward: ₹${del.tip}`);
    navigateTo('partner');
  }

  function filterMarketplace(cat) {
    const appView = document.getElementById('app-view');
    renderMarketplace(appView, cat);
  }

  function contactSeller(sellerName) {
    closeModal();
    showToast('Inquiry Sent!', `Message notification sent to ${sellerName}.`);
  }

  function downloadResource(title) {
    showToast('Opening Resource', `Downloading document: ${title}`);
  }

  function markAllNotificationsRead() {
    state.notifications.forEach(n => n.unread = false);
    saveState();
    showToast('Inbox Cleared', 'All notifications marked as read.');
    navigateTo('notifications');
  }

  // Global Search Handler
  function initSearch() {
    const searchInput = document.getElementById('global-search-input');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      if (!q) return;
      
      // If user presses enter or searches, redirect to marketplace
      if (window.location.hash !== '#/marketplace') {
        navigateTo('marketplace');
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  // Theme Toggle
  function initTheme() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (!themeBtn) return;
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      themeBtn.innerHTML = next === 'dark' ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
    });
  }

  // App Initialization
  function init() {
    updateBadges();
    initSearch();
    initTheme();

    // Event listeners for Navigation links
    document.querySelectorAll('.nav-link, .mobile-nav-item').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = link.getAttribute('data-view');
        if (view) navigateTo(view);
      });
    });

    // Hash change handler
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#/', '') || 'dashboard';
      navigateTo(hash);
    });

    // Header Action Button (Default: Request Delivery)
    const headerBtn = document.getElementById('header-action-btn');
    if (headerBtn) {
      headerBtn.addEventListener('click', () => openRequestDeliveryModal());
    }

    // Initial View Render
    const initialView = window.location.hash.replace('#/', '') || 'dashboard';
    navigateTo(initialView);
  }

  // Expose Public API to Window for Inline Handlers
  window.app = {
    navigateTo,
    openCreateMarketplaceModal,
    handleCreateListing,
    openRequestDeliveryModal,
    handleRequestDelivery,
    openShareResourceModal,
    handleShareResource,
    openItemDetailModal,
    closeModal,
    advanceDeliveryStep,
    togglePartnerStatus,
    acceptDelivery,
    filterMarketplace,
    contactSeller,
    downloadResource,
    markAllNotificationsRead
  };

  document.addEventListener('DOMContentLoaded', init);
})();
