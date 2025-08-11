// Common Header Component
export function createHeader() {
  return `
    <header class="header">
      <div class="header-content">
        <a href="/" class="logo">
          <span class="logo-icon">🚗</span>
          Drivelane
        </a>
        
        <nav class="nav">
          <ul class="nav-links">
            <li><a href="/" class="nav-link" data-nav="home">
              <i class="fas fa-home"></i>
              <span>Home</span>
            </a></li>
            <li><a href="/favorites.html" class="nav-link" data-nav="favorites">
              <i class="fas fa-heart"></i>
              <span>Favorites</span>
            </a></li>
            <li><a href="/contact.html" class="nav-link" data-nav="contact">
              <i class="fas fa-envelope"></i>
              <span>Contact</span>
            </a></li>
          </ul>
          
          <button class="mobile-nav-toggle" aria-label="Toggle navigation">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </nav>
        
        <div id="auth-area" class="auth-area">
          <!-- Auth content will be dynamically loaded -->
        </div>
      </div>
    </header>
  `;
}

// Common Footer Component
export function createFooter() {
  return `
    <footer class="footer">
      <div class="footer-content">
        <div class="footer-section">
          <div class="footer-logo">
            <span class="logo-icon">🚗</span>
            Drivelane
          </div>
          <p class="footer-description">
            Premium used cars with detailed inspections, verified history, and competitive pricing.
          </p>
        </div>
        
        <div class="footer-section">
          <h4>Quick Links</h4>
          <ul class="footer-links">
            <li><a href="/">Home</a></li>
            <li><a href="/favorites.html">Favorites</a></li>
            <li><a href="/contact.html">Contact</a></li>
          </ul>
        </div>
        
        <div class="footer-section">
          <h4>Contact Info</h4>
          <ul class="footer-contact">
            <li><i class="fas fa-envelope"></i> hello@drivelane.in</li>
            <li><i class="fas fa-phone"></i> +91 99999 88888</li>
          </ul>
        </div>
        
        <div class="footer-section">
          <h4>Follow Us</h4>
          <div class="social-links">
            <a href="#" aria-label="Facebook"><i class="fab fa-facebook"></i></a>
            <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
            <a href="#" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
            <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin"></i></a>
          </div>
        </div>
      </div>
      
      <div class="footer-bottom">
        <p>&copy; <span id="year">${new Date().getFullYear()}</span> Drivelane. All rights reserved.</p>
      </div>
    </footer>
  `;
}

// Initialize common components
export function initializeCommonComponents() {
  // Add header if header-placeholder exists
  const headerPlaceholder = document.getElementById('header-placeholder');
  if (headerPlaceholder) {
    headerPlaceholder.innerHTML = createHeader();
  }
  
  // Add footer if footer-placeholder exists
  const footerPlaceholder = document.getElementById('footer-placeholder');
  if (footerPlaceholder) {
    footerPlaceholder.innerHTML = createFooter();
  }
}
