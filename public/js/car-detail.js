// Car Detail Page
import { AuthManager } from './auth.js';
import { CarManager } from './cars.js';
import { UIManager } from './ui.js';

class CarDetailApp {
  constructor() {
    this.auth = new AuthManager();
    this.cars = new CarManager();
    this.ui = new UIManager();
    this.currentUser = null;
    this.carId = null;
    this.car = null;
  }

  async init() {
    try {
      // Get car ID from URL
      const urlParams = new URLSearchParams(window.location.search);
      this.carId = urlParams.get('id');
      
      if (!this.carId) {
        this.showError('No car ID provided');
        return;
      }

      // Initialize auth
      await this.auth.init();
      this.currentUser = await this.auth.getCurrentUser();
      this.updateAuthUI();

      // Load car details
      await this.loadCarDetails();

      // Setup event listeners
      this.setupEventListeners();

    } catch (error) {
      console.error('Car detail initialization failed:', error);
      this.showError('Failed to load car details');
    }
  }

  async loadCarDetails() {
    try {
      this.car = await this.cars.fetchById(this.carId);
      
      if (!this.car) {
        this.showError('Car not found');
        return;
      }

      this.renderCarDetails();
      this.hideLoading();

    } catch (error) {
      console.error('Failed to load car details:', error);
      this.showError('Failed to load car details');
    }
  }

  renderCarDetails() {
    // Update page title and meta
    document.getElementById('page-title').textContent = `${this.car.name} - Drivelane`;
    document.getElementById('page-description').content = `${this.car.name} - ${this.car.description || 'Premium used car with verified history'}`;
    
    // Update breadcrumb
    document.getElementById('breadcrumb-car-name').textContent = this.car.name;

    // Render main content
    this.renderCarInfo();
    this.renderImageGallery();
    this.renderSpecifications();
    this.renderFeatures();
    this.updateContactInfo();
    this.calculateFinancing();

    // Show content
    document.getElementById('car-content').classList.remove('hidden');
  }

  renderCarInfo() {
    document.getElementById('car-name').textContent = this.car.name;
    document.getElementById('car-price').textContent = this.cars.formatPrice(this.car.price);
    document.getElementById('car-description').textContent = this.car.description || 'No description available';

    // Update favorite button
    this.updateFavoriteButton();
  }

  renderImageGallery() {
    const mainImage = document.getElementById('main-image');
    const thumbnailGallery = document.getElementById('thumbnail-gallery');
    
    const images = this.car.image_refs || [];
    
    if (images.length === 0) {
      mainImage.src = '/placeholder.jpg';
      mainImage.alt = 'No image available';
      return;
    }

    // Set main image
    mainImage.src = this.cars.getImageUrl(images[0], 800, 600);
    mainImage.alt = this.car.name;

    // Render thumbnails
    thumbnailGallery.innerHTML = images.map((imageRef, index) => {
      const thumbnailUrl = this.cars.getImageUrl(imageRef, 150, 100);
      return `
        <img src="${thumbnailUrl}" 
             alt="${this.car.name} ${index + 1}" 
             class="w-full h-20 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity duration-200 ${index === 0 ? 'ring-2 ring-primary-500' : ''}"
             onclick="carDetail.setMainImage('${imageRef}', ${index})">
      `;
    }).join('');
  }

  setMainImage(imageRef, index) {
    const mainImage = document.getElementById('main-image');
    mainImage.src = this.cars.getImageUrl(imageRef, 800, 600);
    
    // Update thumbnail selection
    const thumbnails = document.querySelectorAll('#thumbnail-gallery img');
    thumbnails.forEach((thumb, i) => {
      if (i === index) {
        thumb.classList.add('ring-2', 'ring-primary-500');
      } else {
        thumb.classList.remove('ring-2', 'ring-primary-500');
      }
    });
  }

  renderSpecifications() {
    const specsContainer = document.getElementById('car-specs');
    
    const specs = [
      { label: 'Year', value: this.car.year || 'N/A' },
      { label: 'Mileage', value: this.cars.formatMileage(this.car.mileage) },
      { label: 'Fuel Type', value: this.car.fuel_type || 'N/A' },
      { label: 'Transmission', value: this.car.transmission || 'N/A' },
      { label: 'Engine', value: this.car.engine || 'N/A' },
      { label: 'Condition', value: this.car.condition || 'Excellent' }
    ];

    specsContainer.innerHTML = specs.map(spec => `
      <div class="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
        <span class="text-gray-600 font-medium">${spec.label}:</span>
        <span class="text-gray-900">${spec.value}</span>
      </div>
    `).join('');
  }

  renderFeatures() {
    const features = this.car.features || [];
    const featuresSection = document.getElementById('car-features-section');
    const featuresContainer = document.getElementById('car-features');
    
    if (features.length === 0) {
      featuresSection.classList.add('hidden');
      return;
    }

    featuresSection.classList.remove('hidden');
    featuresContainer.innerHTML = features.map(feature => `
      <span class="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm font-medium">
        ${feature}
      </span>
    `).join('');
  }

  updateContactInfo() {
    const emailBtn = document.getElementById('email-btn');
    if (emailBtn) {
      const subject = encodeURIComponent(`Inquiry about ${this.car.name}`);
      const body = encodeURIComponent(`Hi,\n\nI'm interested in learning more about the ${this.car.name} listed on your website.\n\nPlease contact me with more details.\n\nThank you!`);
      emailBtn.href = `mailto:drivelane.in@gmail.com?subject=${subject}&body=${body}`;
    }
  }

  calculateFinancing() {
    const price = this.car.price || 0;
    const downPayment = price * 0.2; // 20% down payment
    const loanAmount = price - downPayment;
    const interestRate = 0.085; // 8.5% annual
    const years = 5;
    
    // Calculate EMI using formula
    const monthlyRate = interestRate / 12;
    const months = years * 12;
    const emi = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);

    document.getElementById('loan-amount').textContent = this.cars.formatPrice(loanAmount);
    document.getElementById('emi-amount').textContent = this.cars.formatPrice(emi);
  }

  async updateFavoriteButton() {
    const favoriteBtn = document.getElementById('favorite-btn');
    
    if (!this.currentUser) {
      favoriteBtn.style.display = 'none';
      return;
    }

    favoriteBtn.style.display = 'block';
    
    // Load favorites to check if this car is favorited
    await this.cars.fetchFavorites();
    const isFavorited = this.cars.isFavorited(this.carId);
    
    const heartIcon = favoriteBtn.querySelector('svg');
    if (isFavorited) {
      heartIcon.classList.add('text-red-500', 'fill-current');
      heartIcon.classList.remove('text-gray-400');
      favoriteBtn.title = 'Remove from favorites';
    } else {
      heartIcon.classList.add('text-gray-400');
      heartIcon.classList.remove('text-red-500', 'fill-current');
      favoriteBtn.title = 'Add to favorites';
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

    // Favorite button
    const favoriteBtn = document.getElementById('favorite-btn');
    if (favoriteBtn) {
      favoriteBtn.addEventListener('click', () => this.toggleFavorite());
    }
  }

  async toggleFavorite() {
    if (!this.currentUser) {
      this.ui.showError('Please login to add favorites');
      return;
    }

    try {
      await this.cars.toggleFavorite(this.carId);
      await this.updateFavoriteButton();
      
      const isFavorited = this.cars.isFavorited(this.carId);
      this.ui.showSuccess(isFavorited ? 'Added to favorites!' : 'Removed from favorites!');
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      this.ui.showError('Failed to update favorite. Please try again.');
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
          <button onclick="carDetail.auth.logout()" class="text-gray-700 hover:text-primary-600">Logout</button>
        </div>
      `;
    } else {
      authArea.innerHTML = `
        <button onclick="carDetail.auth.login()" class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200">
          Login
        </button>
      `;
    }
  }

  hideLoading() {
    document.getElementById('loading').classList.add('hidden');
  }

  showError(message) {
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('error').classList.remove('hidden');
    console.error('Car detail error:', message);
  }
}

// Initialize the app
window.carDetail = new CarDetailApp();
document.addEventListener('DOMContentLoaded', () => {
  window.carDetail.init();
});
