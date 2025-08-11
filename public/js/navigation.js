// Navigation Manager - Handles active states and common navigation functionality
export class NavigationManager {
  constructor() {
    this.currentPage = this.getCurrentPage();
    this.init();
  }

  getCurrentPage() {
    const path = window.location.pathname;
    if (path === '/' || path === '/index.html') return 'home';
    if (path.includes('favorites')) return 'favorites';
    if (path.includes('contact')) return 'contact';
    if (path.includes('admin')) return 'admin';
    if (path.includes('car.html')) return 'cars';
    return 'home';
  }

  init() {
    this.setActiveNavigation();
    this.setupMobileNavigation();
  }

  setActiveNavigation() {
    // Remove all active classes
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });

    // Add active class to current page
    const currentNavLink = document.querySelector(`[data-nav="${this.currentPage}"]`);
    if (currentNavLink) {
      currentNavLink.classList.add('active');
    }
  }

  setupMobileNavigation() {
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    const nav = document.querySelector('.nav-links');
    
    if (mobileToggle && nav) {
      mobileToggle.addEventListener('click', () => {
        nav.classList.toggle('mobile-active');
        mobileToggle.classList.toggle('active');
      });
    }
  }
}

// Initialize navigation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new NavigationManager();
});
