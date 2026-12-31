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

export const fetchCartItems = async () => {
  return await apiClient('/api/cart');
}

export const updateQuantity = async (productId, newQty) => {
  await apiClient(`/api/cart/${productId}?quantity=${newQty}`, {
    method: 'PUT',
  });
}

export const removeItem = async (productId) => {
  await apiClient(`/api/cart/${productId}`, {
    method: 'DELETE',
  });
}

export const cartOrder = async () => {
  return await apiClient('/api/user/order/cart', {
    method: 'POST',
  });
}

export const clearCart = async () => {
  return await apiClient('/api/cart', {
    method: 'DELETE',
  });
}