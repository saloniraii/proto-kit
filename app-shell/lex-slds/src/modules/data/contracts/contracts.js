/**
 * Customer contracts data
 *
 * A customer can have multiple contracts (e.g., one for sales department, one for service department).
 * Each contract determines:
 * - What products the customer is eligible to purchase
 * - What products the customer currently owns (with licensing details)
 */

export const CONTRACT_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  PENDING: 'pending'
};

export const PRODUCT_STATUS = {
  ACTIVE: 'active',
  TRIAL: 'trial',
  EXPIRED: 'expired'
};

/**
 * Sample customer contracts
 *
 * Each contract has:
 * - id: unique identifier
 * - name: human-readable contract name
 * - customerId: which customer owns this contract
 * - startDate: contract start (ISO date)
 * - endDate: contract end (ISO date)
 * - status: 'active', 'expired', 'pending'
 * - eligibleProducts: array of product IDs this contract allows purchasing
 * - ownedProducts: array of products currently licensed under this contract
 *   - productId: reference to product catalog
 *   - edition: which edition/tier (if applicable)
 *   - licenseCount: number of licenses
 *   - addedDate: when product was added to contract
 *   - status: 'active', 'trial', 'expired'
 */
export const CONTRACTS = [
  {
    id: 'ctr-001',
    name: 'Sales IT Department Contract',
    customerId: 'cust-acme-001',
    startDate: '2024-01-15',
    endDate: '2027-01-14',
    status: CONTRACT_STATUS.ACTIVE,
    eligibleProducts: [
      'sales-cloud',
      'sales-engagement',
      'cpq',
      'crm-analytics',
      'revenue-cloud',
      'slack-pro',
      'slack-business-plus',
      'data-storage',
      'file-storage',
      'flex-credits',
      'agentforce-core',
      'agentforce-analytics',
      'data-cloud',
      'tableau'
    ],
    ownedProducts: [
      {
        productId: 'sales-cloud',
        edition: 'enterprise',
        licenseCount: 250,
        addedDate: '2024-01-15',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'sales-engagement',
        edition: null,
        licenseCount: 150,
        addedDate: '2024-03-01',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'cpq',
        edition: null,
        licenseCount: 50,
        addedDate: '2024-06-15',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'slack-pro',
        edition: null,
        licenseCount: 300,
        addedDate: '2024-01-15',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'crm-analytics',
        edition: null,
        licenseCount: 25,
        addedDate: '2024-08-01',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'data-storage',
        edition: null,
        licenseCount: 5, // 5 packs = 500 GB
        addedDate: '2024-01-15',
        status: PRODUCT_STATUS.ACTIVE
      }
    ]
  },
  {
    id: 'ctr-002',
    name: 'Customer Service Department Contract',
    customerId: 'cust-acme-001',
    startDate: '2024-04-01',
    endDate: '2027-03-31',
    status: CONTRACT_STATUS.ACTIVE,
    eligibleProducts: [
      'service-cloud',
      'field-service',
      'experience-cloud',
      'crm-analytics',
      'slack-pro',
      'slack-business-plus',
      'data-storage',
      'file-storage',
      'flex-credits',
      'agentforce-core',
      'data-cloud'
    ],
    ownedProducts: [
      {
        productId: 'service-cloud',
        edition: 'professional',
        licenseCount: 180,
        addedDate: '2024-04-01',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'field-service',
        edition: null,
        licenseCount: 45,
        addedDate: '2024-04-01',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'slack-pro',
        edition: null,
        licenseCount: 200,
        addedDate: '2024-04-01',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'experience-cloud',
        edition: null,
        licenseCount: 500, // External portal users
        addedDate: '2024-05-15',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'agentforce-core',
        edition: null,
        licenseCount: 1,
        addedDate: '2026-01-10',
        status: PRODUCT_STATUS.TRIAL
      }
    ]
  },
  {
    id: 'ctr-003',
    name: 'Enterprise Marketing Contract',
    customerId: 'cust-acme-001',
    startDate: '2025-01-01',
    endDate: '2028-12-31',
    status: CONTRACT_STATUS.ACTIVE,
    eligibleProducts: [
      'marketing-cloud',
      'marketing-cloud-account-engagement',
      'data-cloud',
      'mulesoft',
      'slack-business-plus',
      'slack-enterprise-grid',
      'flex-credits',
      'agentforce-core',
      'agentforce-analytics'
    ],
    ownedProducts: [
      {
        productId: 'marketing-cloud',
        edition: null,
        licenseCount: 1,
        addedDate: '2025-01-01',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'data-cloud',
        edition: null,
        licenseCount: 1,
        addedDate: '2025-02-01',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'slack-business-plus',
        edition: null,
        licenseCount: 75,
        addedDate: '2025-01-01',
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productId: 'flex-credits',
        edition: null,
        licenseCount: 50, // 50 packs
        addedDate: '2025-01-01',
        status: PRODUCT_STATUS.ACTIVE
      }
    ]
  }
];

/**
 * Get all contracts for a customer
 */
export function getCustomerContracts(customerId) {
  return CONTRACTS.filter(c => c.customerId === customerId);
}

/**
 * Get a specific contract by ID
 */
export function getContractById(contractId) {
  return CONTRACTS.find(c => c.id === contractId);
}

/**
 * Get all products owned by a customer (across all contracts)
 */
export function getOwnedProducts(customerId) {
  const contracts = getCustomerContracts(customerId);
  const ownedMap = new Map();

  contracts.forEach(contract => {
    contract.ownedProducts.forEach(owned => {
      const key = `${owned.productId}-${owned.edition || 'none'}`;
      const existing = ownedMap.get(key);

      if (existing) {
        // Combine license counts if same product/edition appears in multiple contracts
        existing.licenseCount += owned.licenseCount;
        existing.contracts.push(contract.id);
      } else {
        ownedMap.set(key, {
          ...owned,
          contracts: [contract.id]
        });
      }
    });
  });

  return Array.from(ownedMap.values());
}

/**
 * Get all products eligible for purchase by a customer (across all contracts)
 * Returns unique product IDs
 */
export function getEligibleProductIds(customerId) {
  const contracts = getCustomerContracts(customerId);
  const eligibleSet = new Set();

  contracts
    .filter(c => c.status === CONTRACT_STATUS.ACTIVE)
    .forEach(contract => {
      contract.eligibleProducts.forEach(productId => {
        eligibleSet.add(productId);
      });
    });

  return Array.from(eligibleSet);
}

/**
 * Check if a customer is eligible to purchase a specific product
 */
export function isEligibleForProduct(customerId, productId) {
  const eligibleIds = getEligibleProductIds(customerId);
  return eligibleIds.includes(productId);
}

/**
 * Check if a customer owns a specific product
 */
export function ownsProduct(customerId, productId) {
  const owned = getOwnedProducts(customerId);
  return owned.some(o => o.productId === productId);
}

/**
 * Get contract summary stats for a customer
 */
export function getContractSummary(customerId) {
  const contracts = getCustomerContracts(customerId);
  const activeContracts = contracts.filter(c => c.status === CONTRACT_STATUS.ACTIVE);

  const totalOwnedProducts = new Set();
  contracts.forEach(c => {
    c.ownedProducts.forEach(p => totalOwnedProducts.add(p.productId));
  });

  const totalLicenses = contracts.reduce((sum, contract) => {
    return sum + contract.ownedProducts.reduce((contractSum, product) => {
      return contractSum + product.licenseCount;
    }, 0);
  }, 0);

  return {
    totalContracts: contracts.length,
    activeContracts: activeContracts.length,
    totalProducts: totalOwnedProducts.size,
    totalLicenses: totalLicenses
  };
}
