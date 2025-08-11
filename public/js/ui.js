// UI Manager
export class UIManager {
  constructor() {
    this.notifications = [];
  }

  showLoading() {
    const loading = document.getElementById('loading');
    if (loading) loading.classList.remove('hidden');
  }

  hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) loading.classList.add('hidden');
  }

  showError(message, duration = 5000) {
    this.showNotification(message, 'error', duration);
  }

  showSuccess(message, duration = 3000) {
    this.showNotification(message, 'success', duration);
  }

  showNotification(message, type = 'info', duration = 5000) {
    // Create notification container if it doesn't exist
    let container = document.getElementById('notification-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'notification-container';
      container.className = 'fixed top-4 right-4 z-50 space-y-2';
      document.body.appendChild(container);
    }

    // Create notification element
    const notification = document.createElement('div');
    const id = 'notification-' + Date.now();
    notification.id = id;
    
    const bgColor = {
      success: 'bg-green-500',
      error: 'bg-red-500',
      warning: 'bg-yellow-500',
      info: 'bg-blue-500'
    }[type] || 'bg-blue-500';

    notification.className = `${bgColor} text-white px-6 py-3 rounded-lg shadow-lg transform translate-x-full transition-transform duration-300 ease-out max-w-sm`;
    
    notification.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">${message}</span>
        <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
    `;

    container.appendChild(notification);

    // Animate in
    setTimeout(() => {
      notification.classList.remove('translate-x-full');
    }, 10);

    // Auto remove
    if (duration > 0) {
      setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
          if (notification.parentElement) {
            notification.remove();
          }
        }, 300);
      }, duration);
    }

    this.notifications.push({ id, element: notification });
  }

  showNoCars(message = 'No cars found') {
    const noCars = document.getElementById('no-cars');
    const carList = document.getElementById('car-list');
    
    if (noCars) {
      noCars.classList.remove('hidden');
      noCars.querySelector('p').textContent = message;
    }
    
    if (carList) {
      carList.classList.add('hidden');
    }
  }

  showModal(title, content, actions = []) {
    // Remove existing modal
    const existingModal = document.getElementById('ui-modal');
    if (existingModal) {
      existingModal.remove();
    }

    // Create modal
    const modal = document.createElement('div');
    modal.id = 'ui-modal';
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    
    const actionsHtml = actions.map(action => 
      `<button onclick="${action.onClick}" class="${action.className || 'bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded'}">${action.text}</button>`
    ).join('');

    modal.innerHTML = `
      <div class="bg-white rounded-lg shadow-lg max-w-md w-full">
        <div class="p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-semibold text-gray-900">${title}</h3>
            <button onclick="document.getElementById('ui-modal').remove()" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
          <div class="mb-6 text-gray-700">${content}</div>
          <div class="flex justify-end space-x-3">
            ${actionsHtml}
            <button onclick="document.getElementById('ui-modal').remove()" class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded">Cancel</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });

    // Close on escape key
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        modal.remove();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  }

  confirmAction(message, onConfirm) {
    this.showModal(
      'Confirm Action',
      message,
      [
        {
          text: 'Confirm',
          className: 'bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded',
          onClick: `document.getElementById('ui-modal').remove(); (${onConfirm.toString()})()`
        }
      ]
    );
  }

  updateLoadingState(element, isLoading, loadingText = 'Loading...', normalText = 'Submit') {
    if (!element) return;

    if (isLoading) {
      element.disabled = true;
      element.innerHTML = `
        <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        ${loadingText}
      `;
    } else {
      element.disabled = false;
      element.innerHTML = normalText;
    }
  }

  clearNotifications() {
    this.notifications.forEach(notification => {
      if (notification.element.parentElement) {
        notification.element.remove();
      }
    });
    this.notifications = [];
  }
}
