import { apiClient } from './apiClient';

export const orderProduct = async (productId, quantity) => {
  return await apiClient('/api/cart', {
    method: 'POST',
    body: JSON.stringify({
      items: [
        {
          productId: productId,
          quantity: quantity,
        },
      ],
    }),
  });
};
