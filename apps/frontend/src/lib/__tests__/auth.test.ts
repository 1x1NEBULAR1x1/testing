import { authService, User } from '../auth';

const mockUser: User = {
  id: '1',
  email: 'test@example.com',
  name: 'Test User',
  role: 'USER',
};

describe('authService', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  describe('getUser', () => {
    it('returns null when no user is stored', () => {
      expect(authService.getUser()).toBeNull();
    });

    it('returns user when stored in localStorage', () => {
      localStorage.setItem('user', JSON.stringify(mockUser));
      
      const user = authService.getUser();
      
      expect(user).toEqual(mockUser);
    });
  });

  describe('getToken', () => {
    it('returns null when no token is stored', () => {
      expect(authService.getToken()).toBeNull();
    });

    it('returns token when stored in localStorage', () => {
      const token = 'test-token';
      localStorage.setItem('token', token);
      
      expect(authService.getToken()).toBe(token);
    });
  });

  describe('isAuthenticated', () => {
    it('returns false when no token is stored', () => {
      expect(authService.isAuthenticated()).toBe(false);
    });

    it('returns true when token is stored', () => {
      localStorage.setItem('token', 'test-token');
      
      expect(authService.isAuthenticated()).toBe(true);
    });
  });

  describe('isAdmin', () => {
    it('returns false when no user is stored', () => {
      expect(authService.isAdmin()).toBe(false);
    });

    it('returns false when user is not admin', () => {
      localStorage.setItem('user', JSON.stringify(mockUser));
      
      expect(authService.isAdmin()).toBe(false);
    });

    it('returns true when user is admin', () => {
      const adminUser = { ...mockUser, role: 'ADMIN' as const };
      localStorage.setItem('user', JSON.stringify(adminUser));
      
      expect(authService.isAdmin()).toBe(true);
    });
  });

  describe('logout', () => {
    it('removes token and user from localStorage', () => {
      localStorage.setItem('token', 'test-token');
      localStorage.setItem('user', JSON.stringify(mockUser));
      
      authService.logout();
      
      expect(localStorage.getItem('token')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });
  });
});

