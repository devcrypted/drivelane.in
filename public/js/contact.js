// Contact Form Manager
export class ContactManager {
  constructor() {
    this.isSubmitting = false;
  }

  async handleSubmit(form) {
    if (this.isSubmitting) return;

    const statusElement = document.getElementById('contact-status');
    const submitButton = form.querySelector('button[type="submit"]');
    
    try {
      this.isSubmitting = true;
      
      // Update UI
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerHTML = `
          <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Sending...
        `;
      }

      // Get form data
      const formData = new FormData(form);
      const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        message: formData.get('message')
      };

      // Validate data
      if (!data.name || !data.email || !data.message) {
        throw new Error('Please fill in all required fields');
      }

      if (!this.isValidEmail(data.email)) {
        throw new Error('Please enter a valid email address');
      }

      // Submit to API
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      // Show success message
      this.showStatus(statusElement, 'success', 'Message sent successfully! We\'ll get back to you soon.');
      
      // Reset form
      form.reset();

    } catch (error) {
      console.error('Contact form submission failed:', error);
      this.showStatus(statusElement, 'error', error.message || 'Failed to send message. Please try again.');
    } finally {
      this.isSubmitting = false;
      
      // Reset button
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = 'Send Message';
      }
    }
  }

  showStatus(element, type, message) {
    if (!element) return;

    element.className = `mt-4 p-3 rounded-lg text-center ${
      type === 'success' 
        ? 'bg-green-100 text-green-800 border border-green-200' 
        : 'bg-red-100 text-red-800 border border-red-200'
    }`;
    element.textContent = message;
    element.classList.remove('hidden');

    // Auto-hide after 5 seconds
    setTimeout(() => {
      element.classList.add('hidden');
    }, 5000);
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
