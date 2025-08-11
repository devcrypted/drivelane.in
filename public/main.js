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

async function loadCars() {
  const list = document.getElementById('car-list');
  if (!list) return;
  const data = await api('/api/cars');
  if (data.cars) data.cars.forEach(car => list.appendChild(renderCarCard(car)));
}

function updateYear() {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}

async function setupAuth() {
  const area = document.getElementById('auth-area');
  if (!area) return;
  const me = await api('/api/auth/me');
  area.innerHTML = '';
  if (me && me.user) {
    // Profile avatar and name
    const navUser = document.createElement('div');
    navUser.className = 'nav-user';
    navUser.tabIndex = 0;
    navUser.innerHTML = `
      <img class="avatar" src="${me.user.profile_pic || '/avatar.png'}" alt="avatar">
      <span class="user-name">${me.user.name || me.user.email}</span>
      <i class="fa fa-chevron-down" style="font-size:0.9em;color:#888;"></i>
    `;
    // Dropdown
    const dropdown = document.createElement('div');
    dropdown.className = 'profile-dropdown';
    dropdown.innerHTML = `
      <a href="/favorites.html"><i class="fa fa-heart"></i> Favorites</a>
      ${me.user.is_admin === 1 ? '<a href="/admin.html"><i class="fa fa-cog"></i> Admin</a>' : ''}
      <a href="/api/auth/logout"><i class="fa fa-sign-out-alt"></i> Logout</a>
    `;
    navUser.appendChild(dropdown);
    // Toggle dropdown
    navUser.addEventListener('click', function(e) {
      e.stopPropagation();
      dropdown.classList.toggle('show');
    });
    // Hide dropdown on outside click
    document.addEventListener('click', function() {
      dropdown.classList.remove('show');
    });
    area.appendChild(navUser);
  } else {
    const disclaimer = 'Your data is never used or spammed.';
    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.alignItems = 'flex-end';
    const login = document.createElement('a'); login.href = '/api/auth/login'; login.className = 'btn primary'; login.textContent = 'Login with Google'; login.title = disclaimer;
    const note = document.createElement('small'); note.className = 'muted'; note.textContent = disclaimer;
    wrapper.append(login, note);
    area.appendChild(wrapper);
  }
}

function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('contact-status');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = 'Sending...';
    const data = Object.fromEntries(new FormData(form).entries());
    const res = await api('/api/contact', { method: 'POST', body: data });
    if (res.success) { status.textContent = 'Thanks! We will contact you soon.'; form.reset(); }
    else { status.textContent = res.error || 'Failed to send. Try again later.'; }
  });
}

loadCars();
updateYear();
setupAuth();
setupContactForm();
