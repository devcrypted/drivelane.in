// Favorites Page
import { AuthManager } from './auth.js';
import { CarManager } from './cars.js';
import { UIManager } from './ui.js';

class FavoritesApp {
  constructor() {
    this.auth = new AuthManager();
    this.cars = new CarManager();
    this.ui = new UIManager();
    this.currentUser = null;
    this.favorites = [];
    this.favoriteCars = [];
  }

  async init() {
    try {
      // Initialize auth
      await this.auth.init();
      this.currentUser = await this.auth.getCurrentUser();
      
      this.updateAuthUI();
      this.setupEventListeners();

      if (!this.currentUser) {
        this.showLoginRequired();
        return;
      }

      // Load favorites
      this.showLoading();
      await this.loadFavorites();
      this.hideLoading();

    } catch (error) {
      console.error('Favorites initialization failed:', error);
      this.ui.showError('Failed to load favorites page');
    }
  }

  async loadFavorites() {
    try {
      // Fetch favorites from API
      this.favorites = await this.cars.fetchFavorites();
      
      if (this.favorites.length === 0) {
        this.showNoFavorites();
        return;
      }

      // Fetch detailed car information for each favorite
      this.favoriteCars = await Promise.all(
        this.favorites.map(async (favorite) => {
          try {
            const car = await this.cars.fetchById(favorite.car_id);
            return car;
          } catch (error) {
            console.error(`Failed to fetch car ${favorite.car_id}:`, error);
            return null;
          }
        })
      );

      // Filter out any failed car fetches
      this.favoriteCars = this.favoriteCars.filter(car => car !== null);

      this.renderFavorites();
      this.showFavoritesContent();

    } catch (error) {
      console.error('Failed to load favorites:', error);
      this.ui.showError('Failed to load your favorites');
    }
  }

  renderFavorites() {
    const favoritesList = document.getElementById('favorites-list');
    const favoritesCount = document.getElementById('favorites-count');
    const clearAllBtn = document.getElementById('clear-all-btn');

    // Update count
    const count = this.favoriteCars.length;
    favoritesCount.textContent = `${count} favorite${count !== 1 ? 's' : ''}`;

    // Show/hide clear all button
    if (count > 0) {
      clearAllBtn.classList.remove('hidden');
    } else {
      clearAllBtn.classList.add('hidden');
    }

    // Render car cards
    if (count === 0) {
      this.showNoFavorites();
      return;
    }

    favoritesList.innerHTML = this.favoriteCars.map(car => this.renderFavoriteCarCard(car)).join('');
  }

  renderFavoriteCarCard(car) {
    const imageUrl = car.image_refs?.[0] 
      ? this.cars.getImageUrl(car.image_refs[0], 400, 300) 
      : '/placeholder.jpg';
    
    const price = this.cars.formatPrice(car.price);
    const description = (car.description || '').substring(0, 100) + (car.description?.length > 100 ? '...' : '');

    return `
      <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
        <div class="relative">
          <img src="${imageUrl}" alt="${car.name}" class="w-full h-48 object-cover">
          <div class="absolute top-2 right-2">
            <button onclick="favoritesApp.removeFavorite(${car.id})" class="bg-white rounded-full p-2 shadow-md hover:bg-red-50 transition-colors duration-200" title="Remove from favorites">
              <i class="fas fa-heart text-red-500 w-5 h-5"></i>
            </button>
          </div>
          <div class="absolute top-2 left-2">
            <span class="bg-red-500 text-white text-xs px-2 py-1 rounded">
                <i class="fas fa-heart" style="font-size: 12px; margin-right: 4px;"></i>
                Favorite
            </span>
          </div>
        </div>
        <div class="p-6">
          <h3 class="text-xl font-semibold text-gray-900 mb-2">${car.name}</h3>
          <p class="text-2xl font-bold text-primary-600 mb-2">${price}</p>
          <p class="text-gray-600 mb-4">${description}</p>
          <div class="flex justify-between items-center">
            <span class="text-sm text-gray-500">${car.year || 'Year N/A'} • ${this.cars.formatMileage(car.mileage)}</span>
            <a href="/car.html?id=${car.id}" class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200">
              View Details
            </a>
          </div>
        </div>
      </div>
    `;
  }

  async removeFavorite(carId) {
    try {
      await this.cars.toggleFavorite(carId);
      
      // Remove from local arrays
      this.favorites = this.favorites.filter(fav => fav.car_id !== parseInt(carId));
      this.favoriteCars = this.favoriteCars.filter(car => car.id !== parseInt(carId));
      
      this.renderFavorites();
      this.ui.showSuccess('Removed from favorites');

      // If no favorites left, show empty state
      if (this.favoriteCars.length === 0) {
        this.showNoFavorites();
      }

    } catch (error) {
      console.error('Failed to remove favorite:', error);
      this.ui.showError('Failed to remove from favorites');
    }
  }

  async clearAllFavorites() {
    this.ui.confirmAction(
      'Are you sure you want to remove all favorites? This action cannot be undone.',
      async () => {
        try {
          // Remove all favorites
          await Promise.all(
            this.favoriteCars.map(car => this.cars.toggleFavorite(car.id))
          );

          this.favorites = [];
          this.favoriteCars = [];
          this.showNoFavorites();
          this.ui.showSuccess('All favorites cleared');

        } catch (error) {
          console.error('Failed to clear all favorites:', error);
          this.ui.showError('Failed to clear all favorites');
        }
      }
    );
  }

  sortFavorites() {
    const sortBy = document.getElementById('sort-select').value;
    
    this.favoriteCars.sort((a, b) => {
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

    this.renderFavorites();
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

    // Sort dropdown
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => this.sortFavorites());
    }

    // Clear all button
    const clearAllBtn = document.getElementById('clear-all-btn');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => this.clearAllFavorites());
    }
  }

  updateAuthUI() {
    const authArea = document.getElementById('auth-area');
    
    if (!authArea) return;

    if (this.currentUser) {
      authArea.innerHTML = `
        <div class="flex items-center space-x-4">
          <span class="text-gray-700 hidden sm:inline">Hello, ${this.currentUser.name}</span>
          ${this.currentUser.is_admin ? `<a href="/admin.html" class="bg-primary-600 text-white px-3 py-1 rounded text-sm hover:bg-primary-700">Admin</a>` : ''}
          <button onclick="favoritesApp.auth.logout()" class="text-gray-700 hover:text-primary-600">Logout</button>
        </div>
      `;
    } else {
      authArea.innerHTML = `
        <button onclick="favoritesApp.auth.login()" class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200">
          Login
        </button>
      `;
    }
  }

  showLoginRequired() {
    document.getElementById('login-required').classList.remove('hidden');
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('favorites-content').classList.add('hidden');
  }

  showLoading() {
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('login-required').classList.add('hidden');
    document.getElementById('favorites-content').classList.add('hidden');
  }

  hideLoading() {
    document.getElementById('loading').classList.add('hidden');
  }

  showFavoritesContent() {
    document.getElementById('favorites-content').classList.remove('hidden');
    document.getElementById('login-required').classList.add('hidden');
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('no-favorites').classList.add('hidden');
  }

  showNoFavorites() {
    document.getElementById('favorites-content').classList.remove('hidden');
    document.getElementById('no-favorites').classList.remove('hidden');
    document.getElementById('favorites-list').innerHTML = '';
    
    // Update count
    const favoritesCount = document.getElementById('favorites-count');
    const clearAllBtn = document.getElementById('clear-all-btn');
    if (favoritesCount) favoritesCount.textContent = '0 favorites';
    if (clearAllBtn) clearAllBtn.classList.add('hidden');
  }
}

// Initialize the app
window.favoritesApp = new FavoritesApp();
document.addEventListener('DOMContentLoaded', () => {
  window.favoritesApp.init();
});
