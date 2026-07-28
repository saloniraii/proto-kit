/**
 * Ownership and entitlement utilities
 */

import { getOwnedProducts, getEligibleProductIds } from '../contracts/contracts.js';
import { getAllProducts, getProductById } from '../products/products.js';

export function getProductCatalog(customerId) {
  const allProducts = getAllProducts();
  const ownedProducts = getOwnedProducts(customerId);
  const eligibleProductIds = getEligibleProductIds(customerId);

  const ownershipMap = new Map();
  ownedProducts.forEach(owned => {
    ownershipMap.set(owned.productId, owned);
  });

  return allProducts.map(product => {
    const owned = ownershipMap.get(product.id);
    const eligible = eligibleProductIds.includes(product.id);

    return {
      ...product,
      isOwned: !!owned,
      isEligible: eligible,
      ownership: owned || null,
      canPurchase: eligible && !owned,
      canAddLicenses: eligible && !!owned
    };
  });
}

export function formatProductPrice(product) {
  if (product.basePrice === null) {
    return 'Contact Sales';
  }

  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });

  const price = formatter.format(product.basePrice);

  switch (product.pricingModel) {
    case 'per_user':
      return `${price}/user/month`;
    case 'flat':
      return `${price}/month`;
    case 'consumption':
      return `Starting at ${price}`;
    default:
      return price;
  }
}

export function filterProducts(products, filters = {}) {
  let filtered = [...products];

  if (filters.category && filters.category !== 'All') {
    filtered = filtered.filter(p => p.category === filters.category);
  }

  if (filters.query) {
    const q = filters.query.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }

  if (filters.contractId) {
    // Filter by contract eligibility
    filtered = filtered.filter(p => p.isEligible);
  }

  return filtered;
}
