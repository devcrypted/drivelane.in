// Modern Drivelane Application
import { AuthManager } from './auth.js';
import { CarManager } from './cars.js';
import { ContactManager } from './contact.js';
import { UIManager } from './ui.js';

class DrivelineApp {
  constructor() {
    this.auth = new AuthManager();
    this.cars = new CarManager();
    this.contact = new ContactManager();
    this.ui = new UIManager();
    this.currentUser = null;
  }

  async init() {
    try {
      // Initialize UI
      this.ui.showLoading();
      this.setupEventListeners();

      // Initialize auth and load user
      await this.auth.init();
      this.currentUser = await this.auth.getCurrentUser();

      // Update UI based on auth state
      this.updateAuthUI();

      // Load cars
      await this.loadCars();

      // Setup year in footer
      document.getElementById('year').textContent = new Date().getFullYear();

      this.ui.hideLoading();
    } catch (error) {
      console.error('App initialization failed:', error);
      this.ui.showError('Failed to load application. Please refresh the page.');
    }
  }

  setupEventListeners() {
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
      });
    }

    // Search and filter
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');

    if (searchInput) {
      searchInput.addEventListener('input', this.debounce(() => {
        this.filterAndSortCars();
      }, 300));
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        this.filterAndSortCars();
      });
    }

    // Contact form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.contact.handleSubmit(e.target);
      });
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  async loadCars() {
    try {
      this.allCars = await this.cars.fetchAll();

      // Load favorites if user is logged in
      if (this.currentUser) {
        await this.cars.fetchFavorites();
      }

      this.filterAndSortCars();
    } catch (error) {
      console.error('Failed to load cars:', error);
      this.ui.showNoCars('Failed to load cars. Please try again later.');
    }
  }

  filterAndSortCars() {
    if (!this.allCars) return;

    const searchTerm = document.getElementById('search-input')?.value.toLowerCase() || '';
    const sortBy = document.getElementById('sort-select')?.value || 'newest';

    // Filter cars
    let filteredCars = this.allCars.filter(car => {
      const searchableText = `${car.name} ${car.description} ${car.brand || ''}`.toLowerCase();
      return searchableText.includes(searchTerm);
    });

    // Sort cars
    filteredCars.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return (a.price || 0) - (b.price || 0);
        case 'price-high':
          return (b.price || 0) - (a.price || 0);
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'newest':
        default:
          return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      }
    });

    this.renderCars(filteredCars);
  }

  renderCars(cars) {
    const carList = document.getElementById('car-list');
    const noCars = document.getElementById('no-cars');

    if (!carList) return;

    if (cars.length === 0) {
      carList.classList.add('hidden');
      if (noCars) noCars.classList.remove('hidden');
      return;
    }

    if (noCars) noCars.classList.add('hidden');
    carList.classList.remove('hidden');

    carList.innerHTML = cars.map(car => this.renderCarCard(car)).join('');
  }

  renderCarCard(car) {
    const imageUrl = car.image_refs?.[0]
      ? `/api/images/${encodeURIComponent(car.image_refs[0])}?w=400&h=300`
      : '/placeholder.jpg';

    const price = this.formatPrice(car.price);
    const description = (car.description || '').substring(0, 100) + (car.description?.length > 100 ? '...' : '');

    return `
      <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
        <div class="relative">
          <img src="${imageUrl}" alt="${car.name}" class="w-full h-48 object-cover">
          <div class="absolute top-2 right-2">
            <button onclick="app.toggleFavorite(${car.id})" class="bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors duration-200">
              <svg class="w-5 h-5 ${this.isCarFavorited(car.id) ? 'text-red-500 fill-current' : 'text-gray-400'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
              </svg>
            </button>
          </div>
        </div>
        <div class="p-6">
          <h3 class="text-xl font-semibold text-gray-900 mb-2">${car.name}</h3>
          <p class="text-2xl font-bold text-primary-600 mb-2">${price}</p>
          <p class="text-gray-600 mb-4">${description}</p>
          <div class="flex justify-between items-center">
            <span class="text-sm text-gray-500">${car.year || 'Year N/A'} • ${car.mileage || 'N/A'} km</span>
            <a href="/car.html?id=${car.id}" class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200">
              View Details
            </a>
          </div>
        </div>
      </div>
    `;
  }

  formatPrice(price) {
    if (!price) return 'Price on request';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  }

  isCarFavorited(carId) {
    return this.cars.isFavorited(carId);
  }

  async toggleFavorite(carId) {
    if (!this.currentUser) {
      this.ui.showError('Please login to add favorites');
      return;
    }

    try {
      const result = await this.cars.toggleFavorite(carId);
      // Update UI to reflect the change
      this.filterAndSortCars();

      const message = result.added ? 'Added to favorites!' : 'Removed from favorites!';
      this.ui.showSuccess(message);
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      this.ui.showError('Failed to update favorite. Please try again.');
    }
  }

  updateAuthUI() {
    const authArea = document.getElementById('auth-area');
    const adminFooterLink = document.getElementById('admin-footer-link');

    if (!authArea) return;

    if (this.currentUser) {
      // User is logged in - show profile dropdown
      authArea.innerHTML = `
      <div class="user-profile">
        <button class="profile-trigger" onclick="toggleProfileMenu(event)">
          <img src="${this.currentUser.picture || '/default-avatar.png'}"
               alt="${this.currentUser.name}"
               class="profile-avatar">
          <span class="profile-name">${this.currentUser.name}</span>
          <i class="fas fa-chevron-down profile-chevron"></i>
        </button>

        <div class="profile-menu">
          <a href="/profile.html" class="profile-menu-item">
            <i class="fas fa-user"></i>
            Profile
          </a>
          <a href="/favorites.html" class="profile-menu-item">
            <i class="fas fa-heart"></i>
            Favorites
          </a>
          ${this.currentUser.is_admin ? `
            <a href="/admin.html" class="profile-menu-item">
              <i class="fas fa-cog"></i>
              Admin Panel
            </a>
          ` : ''}
          <a href="#" class="profile-menu-item logout" onclick="handleLogout(event)">
            <i class="fas fa-sign-out-alt"></i>
            Logout
          </a>
        </div>
      </div>
    `;

      if (this.currentUser.is_admin && adminFooterLink) {
        adminFooterLink.classList.remove('hidden');
      }
    } else {
      // User is not logged in - show login button
      authArea.innerHTML = `
      <button onclick="app.auth.login()" class="auth-button">
        <i class="fab fa-google"></i>
        Login with Google
      </button>
    `;
    }
  }
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
}

// Initialize the app
window.app = new DrivelineApp();
document.addEventListener('DOMContentLoaded', () => {
  window.app.init();
});
