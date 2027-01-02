import { apiClient } from './apiClient.js';

export const fetchProductsUser = async (page) => {
  const productRes = await apiClient(`/api/product?page=${page}&size=10`);

  const initialQty = {};
  productRes.content.forEach((product) => {
    initialQty[product.id] = 1;
  });

  return { initialQty, productRes };
};

export const handleProductSearch = async (search, page) => {
  const productRes = await apiClient(
    `/api/product/search?keyword=${search}&page=${page}&size=${10}`
  );

  const initialQty = {};
  productRes.content.forEach((product) => {
    initialQty[product.id] = 1;
  });

  return { initialQty, productRes };
};

export const handleProductSearchAdmin = async (search, page) => {
  return await apiClient(`/api/product/search?keyword=${search}&page=${page}&size=${10}`);
};
