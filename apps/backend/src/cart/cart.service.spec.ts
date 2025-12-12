import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { CartService } from './cart.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CartService', () => {
  let service: CartService;
  let prisma: jest.Mocked<PrismaService>;

  const mockProduct = {
    id: 'product-1',
    name: 'Test Product',
    description: 'Test Description',
    price: 99.99,
    stock: 10,
    imageUrl: 'https://example.com/image.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCart = {
    id: 'cart-1',
    userId: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
    items: [],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        {
          provide: PrismaService,
          useValue: {
            cart: {
              findUnique: jest.fn(),
              create: jest.fn(),
            },
            cartItem: {
              findUnique: jest.fn(),
              findFirst: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              deleteMany: jest.fn(),
            },
            product: {
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    prisma = module.get(PrismaService) as jest.Mocked<PrismaService>;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getCart', () => {
    it('should return existing cart', async () => {
      (prisma.cart.findUnique as jest.Mock).mockResolvedValue(mockCart);

      const result = await service.getCart('user-1');

      expect(result).toEqual(mockCart);
      expect(prisma.cart.findUnique).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });

    it('should create cart if not exists', async () => {
      (prisma.cart.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.cart.create as jest.Mock).mockResolvedValue(mockCart);

      const result = await service.getCart('user-1');

      expect(result).toEqual(mockCart);
      expect(prisma.cart.create).toHaveBeenCalled();
    });
  });

  describe('addToCart', () => {
    it('should add new item to cart', async () => {
      const addToCartDto = { productId: 'product-1', quantity: 2 };
      
      (prisma.product.findUnique as jest.Mock).mockResolvedValue(mockProduct);
      (prisma.cart.findUnique as jest.Mock).mockResolvedValue(mockCart);
      (prisma.cartItem.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.cartItem.create as jest.Mock).mockResolvedValue({
        id: 'item-1',
        cartId: 'cart-1',
        productId: 'product-1',
        quantity: 2,
        product: mockProduct,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.addToCart('user-1', addToCartDto);

      expect(result).toBeDefined();
      expect(prisma.cartItem.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException when product not found', async () => {
      (prisma.product.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.addToCart('user-1', { productId: 'invalid', quantity: 1 }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when not enough stock', async () => {
      (prisma.product.findUnique as jest.Mock).mockResolvedValue({
        ...mockProduct,
        stock: 1,
      });

      await expect(
        service.addToCart('user-1', { productId: 'product-1', quantity: 10 }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('removeFromCart', () => {
    it('should remove item from cart', async () => {
      const mockCartItem = {
        id: 'item-1',
        cartId: 'cart-1',
        productId: 'product-1',
        quantity: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (prisma.cart.findUnique as jest.Mock).mockResolvedValue(mockCart);
      (prisma.cartItem.findFirst as jest.Mock).mockResolvedValue(mockCartItem);
      (prisma.cartItem.delete as jest.Mock).mockResolvedValue(mockCartItem);

      const result = await service.removeFromCart('user-1', 'item-1');

      expect(result).toEqual(mockCartItem);
      expect(prisma.cartItem.delete).toHaveBeenCalledWith({
        where: { id: 'item-1' },
      });
    });

    it('should throw NotFoundException when item not found', async () => {
      (prisma.cart.findUnique as jest.Mock).mockResolvedValue(mockCart);
      (prisma.cartItem.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(service.removeFromCart('user-1', 'invalid')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});

