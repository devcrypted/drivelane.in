// Authentication Manager
export class AuthManager {
  constructor() {
    this.currentUser = null;
  }

  async init() {
    // Check if user is already logged in
    try {
      this.currentUser = await this.getCurrentUser();
    } catch (error) {
      console.error('Auth initialization failed:', error);
    }
  }

  async getCurrentUser() {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        this.currentUser = data.user;
        return data.user;
      }
      return null;
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }

  async login() {
    try {
      window.location.href = '/api/auth/login';
    } catch (error) {
      console.error('Login failed:', error);
      throw new Error('Failed to initiate login');
    }
  }

  async logout() {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        this.currentUser = null;
        window.location.reload();
      } else {
        throw new Error('Logout failed');
      }
    } catch (error) {
      console.error('Logout failed:', error);
      // Force reload anyway
      window.location.reload();
    }
  }

  isLoggedIn() {
    return !!this.currentUser;
  }

  isAdmin() {
    return this.currentUser?.is_admin || false;
  }
}
