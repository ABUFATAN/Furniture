import { useState } from 'react';
import type { Product, ShippingOption } from '../types';
import { getGoogleMapsDistance, calculateInternalCourierCost } from '../services/shipping';

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Kopi Arabica Premium',
    description: 'Kopi arabica pilihan dari dataran tinggi Gayo',
    price: 85000,
    weight: 250,
    stock: 50,
    image: '/products/kopi1.jpg'
  },
  {
    id: '2',
    name: 'Teh Hijau Organik',
    description: 'Teh hijau organik tanpa pestisida',
    price: 45000,
    weight: 100,
    stock: 75,
    image: '/products/teh1.jpg'
  },
  {
    id: '3',
    name: 'Cokelat Artisan',
    description: 'Cokelat handmade dengan kakao lokal',
    price: 65000,
    weight: 150,
    stock: 30,
    image: '/products/cokelat1.jpg'
  }
];

export const useProducts = () => {
  const [products] = useState<Product[]>(mockProducts);

  const getProductById = (id: string) => {
    return products.find(p => p.id === id);
  };

  const updateStock = (productId: string, quantity: number) => {
    console.log(`Updating stock for ${productId} by ${quantity}`);
  };

  return {
    products,
    getProductById,
    updateStock
  };
};

export const useShippingCalculator = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const storeLocation = 'Monas, Jakarta, Indonesia';

  const calculateShipping = async (
    customerAddress: string,
    items: Array<{ product: Product; quantity: number }>
  ): Promise<ShippingOption[]> => {
    setLoading(true);
    setError(null);

    try {
      const shippingOptions: ShippingOption[] = [];

      const distanceData = await getGoogleMapsDistance(storeLocation, customerAddress);
      const internalCost = calculateInternalCourierCost(distanceData.distanceKm, 5000);

      shippingOptions.push({
        id: 'internal',
        name: `Kurir Toko (${distanceData.distanceText})`,
        courier: 'internal',
        price: internalCost,
        estimatedTime: distanceData.durationText,
        distance: distanceData.distanceKm
      });

      const mockBiteshipRates = [
        {
          courier: 'gojek',
          service: 'GoSend',
          cost: 25000,
          estimated_time: '30-60 menit'
        },
        {
          courier: 'grab',
          service: 'GrabExpress',
          cost: 28000,
          estimated_time: '30-60 menit'
        }
      ];

      mockBiteshipRates.forEach((rate) => {
        shippingOptions.push({
          id: rate.courier,
          name: `${rate.service}`,
          courier: rate.courier as 'gosend' | 'grabsend',
          price: rate.cost,
          estimatedTime: rate.estimated_time
        });
      });

      return shippingOptions;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghitung ongkos kirim');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    calculateShipping
  };
};
