'use client';

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Badge,
  Box,
  Container,
} from '@mui/material';
import { ShoppingCart, User, LogOut, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Cart } from '@/types';

export function Navbar() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  const { data: cart } = useQuery<Cart>({
    queryKey: ['cart'],
    queryFn: async () => {
      const response = await api.get('/cart');
      return response.data;
    },
    enabled: isAuthenticated,
  });

  const cartItemsCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <AppBar position="sticky" elevation={2}>
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Typography
              variant="h6"
              component="div"
              sx={{ flexGrow: 0, fontWeight: 700, mr: 4, cursor: 'pointer' }}
            >
              🛍️ E-Shop
            </Typography>
          </Link>

          <Box sx={{ flexGrow: 1 }} />

          {isAuthenticated ? (
            <>
              <Typography variant="body2" sx={{ mr: 2 }}>
                {user?.name}
              </Typography>

              {user?.role === 'ADMIN' && (
                <IconButton
                  color="inherit"
                  onClick={() => router.push('/admin')}
                  title="Admin Panel"
                >
                  <LayoutDashboard size={20} />
                </IconButton>
              )}

              <IconButton
                color="inherit"
                onClick={() => router.push('/cart')}
                title="Cart"
              >
                <Badge badgeContent={cartItemsCount} color="error">
                  <ShoppingCart size={20} />
                </Badge>
              </IconButton>

              <IconButton
                color="inherit"
                onClick={() => router.push('/orders')}
                title="My Orders"
              >
                <User size={20} />
              </IconButton>

              <IconButton color="inherit" onClick={handleLogout} title="Logout">
                <LogOut size={20} />
              </IconButton>
            </>
          ) : (
            <>
              <Button color="inherit" onClick={() => router.push('/login')}>
                Login
              </Button>
              <Button
                color="inherit"
                onClick={() => router.push('/register')}
                variant="outlined"
                sx={{ ml: 1 }}
              >
                Register
              </Button>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}

