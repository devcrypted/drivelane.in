// Car Management
export class CarManager {
  constructor() {
    this.cars = [];
    this.favorites = [];
  }

  async fetchAll() {
    try {
      const response = await fetch('/api/cars', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      this.cars = data.cars || [];
      return this.cars;
    } catch (error) {
      console.error('Failed to fetch cars:', error);
      throw error;
    }
  }

  async fetchById(id) {
    try {
      const response = await fetch(`/api/cars/${encodeURIComponent(id)}`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.car;
    } catch (error) {
      console.error('Failed to fetch car:', error);
      throw error;
    }
  }

  async fetchFavorites() {
    try {
      const response = await fetch('/api/favorites', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          return []; // Not logged in
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      this.favorites = data.favorites || [];
      return this.favorites;
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
      return [];
    }
  }

  async toggleFavorite(carId) {
    try {
      const response = await fetch('/api/favorites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ car_id: parseInt(carId) })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Update local favorites list
      if (data.added) {
        this.favorites.push({ car_id: carId });
      } else {
        this.favorites = this.favorites.filter(fav => fav.car_id !== carId);
      }
      
      return data;
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      throw error;
    }
  }

  isFavorited(carId) {
    return this.favorites.some(fav => fav.car_id === parseInt(carId));
  }

  formatPrice(price) {
    if (!price) return 'Price on request';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  }

  formatMileage(mileage) {
    if (!mileage) return 'N/A';
    return new Intl.NumberFormat('en-IN').format(mileage) + ' km';
  }

  getImageUrl(imageRef, width = 400, height = 300) {
    if (!imageRef) return '/placeholder.jpg';
    return `/api/images/${encodeURIComponent(imageRef)}?w=${width}&h=${height}`;
  }
}
