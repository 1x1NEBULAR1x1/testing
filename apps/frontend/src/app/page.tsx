'use client';

import { Container, Grid, Typography, Box, CircularProgress, Alert } from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navbar } from '@/components/Navbar';
import { ProductCard } from '@/components/ProductCard';
import { api } from '@/lib/api';
import { Product } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { data: products, isLoading, error } = useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: async () => {
      const response = await api.get('/products');
      return response.data;
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await api.post('/cart/items', {
        productId,
        quantity: 1,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const handleAddToCart = (productId: string) => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    addToCartMutation.mutate(productId);
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
            Featured Products
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Discover our latest collection of premium products
          </Typography>
        </Box>

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Failed to load products. Please try again later.
          </Alert>
        )}

        {addToCartMutation.isSuccess && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Product added to cart successfully!
          </Alert>
        )}

        {addToCartMutation.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Failed to add product to cart. Please try again.
          </Alert>
        )}

        <Grid container spacing={3}>
          {products?.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
              <ProductCard product={product} onAddToCart={handleAddToCart} />
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}

