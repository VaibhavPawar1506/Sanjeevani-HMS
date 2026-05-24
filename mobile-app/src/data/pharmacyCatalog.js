export const getProductDiscountPercent = (product) => {
  if (!product?.mrp || !product?.price || product.mrp <= product.price) {
    return 0;
  }
  return Math.round(((product.mrp - product.price) / product.mrp) * 100);
};
