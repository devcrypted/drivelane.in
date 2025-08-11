export async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const body = opts.body ? JSON.stringify(opts.body) : undefined;
  const res = await fetch(path, { method: opts.method || 'GET', headers, body, credentials: 'include' });
  try { return await res.json(); } catch { return { error: 'Network error' }; }
}

export function formatCurrency(n) {
  const num = Number(n || 0);
  return num.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
}

export function renderImage(ref) {
  const img = document.createElement('img');
  img.loading = 'lazy';
  img.decoding = 'async';
  img.src = `/api/images/${encodeURIComponent(ref)}?w=800`;
  img.alt = 'Car image';
  return img;
}

export function renderCarCard(car) {
  const a = document.createElement('a');
  a.href = `/car.html?id=${encodeURIComponent(car.id)}`;
  a.className = 'card';
  const first = (car.image_refs || [])[0];
  a.innerHTML = `
    <img src="${first ? `/api/images/${encodeURIComponent(first)}?w=640&h=360` : '/placeholder.jpg'}" alt="${car.name}">
    <div class="card-content">
      <h3>${car.name}</h3>
      <p class="price">${formatCurrency(car.price)}</p>
      <p class="muted">${(car.description || '').slice(0, 80)}...</p>
    </div>
  `;
  return a;
}

// Navigation Manager
function getCurrentPage() {
  const path = window.location.pathname;
  if (path === '/' || path === '/index.html') return 'home';
  if (path.includes('favorites')) return 'favorites';
  if (path.includes('contact')) return 'contact';
  if (path.includes('admin')) return 'admin';
  if (path.includes('car.html')) return 'cars';
  return 'home';
}

function setActiveNavigation() {
  const currentPage = getCurrentPage();
  
  // Remove all active classes
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
  });

  // Add active class to current page
  const currentNavLink = document.querySelector(`[data-nav="${currentPage}"]`);
  if (currentNavLink) {
    currentNavLink.classList.add('active');
  }
}

// Setup mobile navigation
function setupMobileNavigation() {
  const mobileToggle = document.querySelector('.mobile-nav-toggle');
  const nav = document.querySelector('.nav-links');
  
  if (mobileToggle && nav) {
    mobileToggle.addEventListener('click', () => {
      nav.classList.toggle('mobile-active');
      mobileToggle.classList.toggle('active');
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !mobileToggle.contains(e.target)) {
        nav.classList.remove('mobile-active');
        mobileToggle.classList.remove('active');
      }
    });
  }
}

async function loadCars() {
  const list = document.getElementById('car-list');
  if (!list) return;
  
  // Show loading state
  list.innerHTML = '<div class="loading-container"><span class="loading"></span> Loading cars...</div>';
  
  const data = await api('/api/cars');
  list.innerHTML = '';
  
  if (data.cars && data.cars.length > 0) {
    data.cars.forEach(car => list.appendChild(renderCarCard(car)));
  } else {
    list.innerHTML = '<p class="no-cars">No cars available at the moment.</p>';
  }
}

function updateYear() {
  const yearElements = document.querySelectorAll('#year, .year');
  const currentYear = new Date().getFullYear();
  yearElements.forEach(el => el.textContent = currentYear);
}

async function setupAuth() {
  const authArea = document.getElementById('auth-area');
  if (!authArea) return;
  authArea.innerHTML = '';

  try {
    const res = await api('/api/auth/me');
    if (res && res.user) {
      // Logged in: Show profile dropdown
      const user = res.user;
      const dropdown = document.createElement('div');
      dropdown.className = 'profile-dropdown';

      const btn = document.createElement('button');
      btn.className = 'profile-btn';
      btn.innerHTML = `<img src="${user.profile_pic || '/avatar.png'}" alt="Profile" class="profile-avatar" onerror="this.src='/avatar.png'">`;
      
      const menu = document.createElement('div');
      menu.className = 'profile-menu';

      const menuItems = [];
      if (user.is_admin === 1) {
        menuItems.push({ href: '/admin.html', icon: 'fas fa-cog', text: 'Admin' });
      }
      menuItems.push({ href: '/api/auth/logout', icon: 'fas fa-sign-out-alt', text: 'Logout', class: 'logout' });

      menuItems.forEach(item => {
        const a = document.createElement('a');
        a.href = item.href;
        if (item.class) a.className = item.class;
        a.innerHTML = `<i class="${item.icon}"></i><span>${item.text}</span>`;
        menu.appendChild(a);
      });

      dropdown.appendChild(btn);
      dropdown.appendChild(menu);
      authArea.appendChild(dropdown);

      // Toggle logic
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
      });

      document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target)) {
          dropdown.classList.remove('open');
        }
      });
      
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          dropdown.classList.remove('open');
        }
      });

    } else {
      // Not logged in: Show sign-in button
      const signInBtn = document.createElement('a');
      signInBtn.href = '/api/auth/login';
      signInBtn.className = 'auth-signin-btn';
      signInBtn.innerHTML = '<i class="fab fa-google"></i> Sign In';
      authArea.appendChild(signInBtn);
    }
  } catch (e) {
    // Error state: Show sign-in button
    const signInBtn = document.createElement('a');
    signInBtn.href = '/api/auth/login';
    signInBtn.className = 'auth-signin-btn';
    signInBtn.innerHTML = '<i class="fab fa-google"></i> Sign In';
    authArea.appendChild(signInBtn);
  }
}

function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  
  const status = document.getElementById('contact-status');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (status) {
      status.textContent = 'Sending...';
      status.className = 'status info';
    }
    
    const data = Object.fromEntries(new FormData(form).entries());
    const res = await api('/api/contact', { method: 'POST', body: data });
    
    if (status) {
      if (res.success) {
        status.textContent = 'Thanks! We will contact you soon.';
        status.className = 'status success';
        form.reset();
      } else {
        status.textContent = res.error || 'Failed to send. Try again later.';
        status.className = 'status error';
      }
    }
  });
}

// Initialize everything
function init() {
  updateYear();
  setActiveNavigation();
  setupMobileNavigation();
  setupAuth();
  setupContactForm();
  loadCars();
}

// Run on DOM content loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
