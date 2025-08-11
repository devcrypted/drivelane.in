// Admin-specific functionality for car management
class AdminManager {
    constructor() {
        this.cars = [];
        this.init();
    }

    init() {
        this.loadCars();
        this.attachEventListeners();
    }

    async loadCars() {
        try {
            const response = await fetch('/api/admin/cars');
            const data = await response.json();
            this.cars = data.cars || [];
            this.renderCarsTable();
        } catch (error) {
            console.error('Failed to load cars:', error);
            this.showNotification('Failed to load cars', 'error');
        }
    }

    renderCarsTable() {
        const tbody = document.querySelector('#carsTable tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (this.cars.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="px-6 py-8 text-center text-gray-500">
                        <div class="flex flex-col items-center">
                            <svg class="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                            </svg>
                            <p>No cars found</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        this.cars.forEach(car => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-gray-50';
            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#${car.id}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">${car.name}</div>
                    <div class="text-sm text-gray-500">${car.description ? car.description.substring(0, 50) + '...' : 'No description'}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹${Number(car.price).toLocaleString('en-IN')}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        ${(car.image_refs || []).length} images
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div class="flex space-x-2">
                        <button data-edit="${car.id}" class="text-primary-600 hover:text-primary-900 font-medium">Edit</button>
                        <button data-delete="${car.id}" class="text-red-600 hover:text-red-900 font-medium">Delete</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    attachEventListeners() {
        // Table actions
        const table = document.querySelector('#carsTable');
        if (table) {
            table.addEventListener('click', this.handleTableClick.bind(this));
        }

        // Form actions
        const newCarBtn = document.querySelector('#newCar');
        if (newCarBtn) {
            newCarBtn.addEventListener('click', () => this.fillForm(null));
        }

        const resetBtn = document.querySelector('#resetForm');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.fillForm(null));
        }

        const carForm = document.querySelector('#carForm');
        if (carForm) {
            carForm.addEventListener('submit', this.handleFormSubmit.bind(this));
        }

        // Search
        const searchInput = document.querySelector('#q');
        if (searchInput) {
            searchInput.addEventListener('input', this.handleSearch.bind(this));
        }
    }

    async handleTableClick(e) {
        const button = e.target.closest('button');
        if (!button) return;

        const editId = button.getAttribute('data-edit');
        const deleteId = button.getAttribute('data-delete');

        if (editId) {
            const car = this.cars.find(c => String(c.id) === String(editId));
            if (car) {
                this.fillForm(car);
                document.querySelector('#carForm').scrollIntoView({ behavior: 'smooth' });
            }
        } else if (deleteId) {
            if (!confirm('Are you sure you want to delete this car? This action cannot be undone.')) {
                return;
            }

            try {
                const response = await fetch(`/api/admin/cars?id=${deleteId}`, { method: 'DELETE' });
                const result = await response.json();
                
                if (result.success) {
                    await this.loadCars();
                    this.fillForm(null);
                    this.showNotification('Car deleted successfully', 'success');
                } else {
                    this.showNotification(result.error || 'Failed to delete car', 'error');
                }
            } catch (error) {
                console.error('Delete error:', error);
                this.showNotification('Failed to delete car', 'error');
            }
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form);

        try {
            const response = await fetch('/api/admin/cars', { method: 'POST', body: formData });
            const result = await response.json();

            if (result.error) {
                this.showNotification(result.error, 'error');
                return;
            }

            this.fillForm(result.car);
            await this.loadCars();
            this.showNotification('Car saved successfully', 'success');
        } catch (error) {
            console.error('Save error:', error);
            this.showNotification('Failed to save car', 'error');
        }
    }

    handleSearch(e) {
        const query = e.target.value.toLowerCase().trim();

        if (!query) {
            this.renderCarsTable();
            return;
        }

        const filteredCars = this.cars.filter(car => 
            car.name.toLowerCase().includes(query) ||
            (car.description && car.description.toLowerCase().includes(query))
        );

        this.cars = filteredCars;
        this.renderCarsTable();
        
        // Restore original cars array for next search
        setTimeout(() => {
            if (document.querySelector('#q').value === query) {
                this.loadCars();
            }
        }, 100);
    }

    fillForm(car) {
        const form = document.querySelector('#carForm');
        const title = document.querySelector('#formTitle');
        
        if (!form || !title) return;

        form.id.value = car?.id || '';
        form.name.value = car?.name || '';
        form.price.value = car?.price || '';
        form.description.value = car?.description || '';
        form.features.value = car?.features ? JSON.stringify(car.features) : '';
        form.seller_name.value = car?.seller_name || '';
        form.seller_contact.value = car?.seller_contact || '';
        form.image_refs.value = car?.image_refs ? JSON.stringify(car.image_refs) : '';
        form.images.value = '';

        title.textContent = car?.id ? `Edit Car #${car.id}` : 'Add New Car';
    }

    showNotification(message, type = 'success') {
        const notification = document.querySelector('#notification');
        const messageEl = document.querySelector('#notificationMessage');
        const iconEl = document.querySelector('#notificationIcon');
        
        if (!notification || !messageEl || !iconEl) return;

        messageEl.textContent = message;

        // Set icon based on type
        if (type === 'success') {
            iconEl.innerHTML = '<svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
        } else if (type === 'error') {
            iconEl.innerHTML = '<svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
        }

        // Show notification
        notification.classList.remove('translate-x-full');

        // Auto hide after 5 seconds
        if (this.notificationTimeout) {
            clearTimeout(this.notificationTimeout);
        }
        this.notificationTimeout = setTimeout(() => {
            this.hideNotification();
        }, 5000);
    }

    hideNotification() {
        const notification = document.querySelector('#notification');
        if (notification) {
            notification.classList.add('translate-x-full');
        }
    }
}

// Initialize admin manager when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new AdminManager());
} else {
    new AdminManager();
}

// Make hideNotification available globally for the close button
window.hideNotification = function() {
    const notification = document.querySelector('#notification');
    if (notification) {
        notification.classList.add('translate-x-full');
    }
};
