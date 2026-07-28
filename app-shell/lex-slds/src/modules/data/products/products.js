/**
 * Product catalog data
 *
 * Represents the full catalog of Salesforce products available for purchase.
 * Product visibility and purchase eligibility is determined by customer contracts
 * (see data/contracts/contracts.js).
 */

// Product categories for filtering
export const PRODUCT_CATEGORIES = [
  'All',
  'Agentforce',
  'Sales',
  'Service',
  'Marketing',
  'Commerce',
  'Data',
  'Slack',
  'Credits',
  'CRM',
  'Storage'
];

// Pricing models
export const PRICING_MODELS = {
  PER_USER: 'per_user',
  FLAT: 'flat',
  CONSUMPTION: 'consumption'
};

// Product editions (tiers)
export const EDITIONS = {
  ESSENTIALS: 'essentials',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise',
  UNLIMITED: 'unlimited'
};

/**
 * Sample product catalog
 *
 * Each product has:
 * - id: unique identifier
 * - name: product display name
 * - category: one of PRODUCT_CATEGORIES (for filtering)
 * - description: short description
 * - icon: SLDS icon name (without "utility:" prefix)
 * - basePrice: per user/month or flat monthly price
 * - pricingModel: 'per_user', 'flat', or 'consumption'
 * - minLicenses: minimum number of licenses required
 * - features: array of key features
 * - editions: available editions/tiers (if applicable)
 */
export const PRODUCTS = [
  // Agentforce
  {
    id: 'agentforce-core',
    name: 'Agentforce Core',
    category: 'Agentforce',
    description: 'AI-powered autonomous agents that work across your business',
    icon: 'einstein',
    basePrice: 2,
    pricingModel: PRICING_MODELS.CONSUMPTION,
    minLicenses: 1,
    features: [
      'Autonomous AI agents',
      'Natural language understanding',
      'Cross-app intelligence',
      'Real-time decision making'
    ],
    editions: null
  },
  {
    id: 'agentforce-analytics',
    name: 'Agentforce Analytics',
    category: 'Agentforce',
    description: 'AI agents that analyze data and surface insights automatically',
    icon: 'chart',
    basePrice: 150,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 10,
    features: [
      'Automated insights',
      'Predictive analytics',
      'Natural language queries',
      'Custom dashboards'
    ],
    editions: null
  },

  // Sales
  {
    id: 'sales-cloud',
    name: 'Sales Cloud',
    category: 'Sales',
    description: 'Complete CRM for sales teams of any size',
    icon: 'opportunity',
    basePrice: 25,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 1,
    features: [
      'Lead & opportunity management',
      'Contact & account tracking',
      'Sales forecasting',
      'Mobile app'
    ],
    editions: [EDITIONS.ESSENTIALS, EDITIONS.PROFESSIONAL, EDITIONS.ENTERPRISE, EDITIONS.UNLIMITED]
  },
  {
    id: 'sales-engagement',
    name: 'Sales Engagement',
    category: 'Sales',
    description: 'Automate and optimize sales outreach',
    icon: 'email',
    basePrice: 50,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 5,
    features: [
      'Email sequences',
      'Call automation',
      'Engagement analytics',
      'A/B testing'
    ],
    editions: null
  },
  {
    id: 'cpq',
    name: 'CPQ',
    category: 'Sales',
    description: 'Configure, price, and quote complex products',
    icon: 'product',
    basePrice: 75,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 10,
    features: [
      'Product configuration',
      'Dynamic pricing',
      'Quote generation',
      'Approval workflows'
    ],
    editions: null
  },

  // Service
  {
    id: 'service-cloud',
    name: 'Service Cloud',
    category: 'Service',
    description: 'Complete customer service and support platform',
    icon: 'cases',
    basePrice: 25,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 1,
    features: [
      'Case management',
      'Knowledge base',
      'Omnichannel routing',
      'Service analytics'
    ],
    editions: [EDITIONS.ESSENTIALS, EDITIONS.PROFESSIONAL, EDITIONS.ENTERPRISE, EDITIONS.UNLIMITED]
  },
  {
    id: 'field-service',
    name: 'Field Service',
    category: 'Service',
    description: 'Manage and optimize field service operations',
    icon: 'strategy',
    basePrice: 50,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 5,
    features: [
      'Work order management',
      'Mobile workforce app',
      'Scheduling optimization',
      'Asset tracking'
    ],
    editions: null
  },

  // Marketing
  {
    id: 'marketing-cloud',
    name: 'Marketing Cloud',
    category: 'Marketing',
    description: 'Enterprise marketing automation and personalization',
    icon: 'campaign',
    basePrice: 1250,
    pricingModel: PRICING_MODELS.FLAT,
    minLicenses: 1,
    features: [
      'Email marketing',
      'Customer journeys',
      'Marketing automation',
      'Analytics & reporting'
    ],
    editions: null
  },
  {
    id: 'marketing-cloud-account-engagement',
    name: 'Marketing Cloud Account Engagement',
    category: 'Marketing',
    description: 'B2B marketing automation (formerly Pardot)',
    icon: 'email_chatter',
    basePrice: 1250,
    pricingModel: PRICING_MODELS.FLAT,
    minLicenses: 1,
    features: [
      'Lead generation',
      'Lead nurturing',
      'Sales alignment',
      'ROI reporting'
    ],
    editions: null
  },

  // Commerce
  {
    id: 'commerce-cloud',
    name: 'Commerce Cloud',
    category: 'Commerce',
    description: 'Unified B2C and B2B commerce platform',
    icon: 'cart',
    basePrice: 2500,
    pricingModel: PRICING_MODELS.FLAT,
    minLicenses: 1,
    features: [
      'Storefront management',
      'Product catalog',
      'Order management',
      'Personalization'
    ],
    editions: null
  },
  {
    id: 'order-management',
    name: 'Order Management',
    category: 'Commerce',
    description: 'Intelligent order orchestration and fulfillment',
    icon: 'orders',
    basePrice: 75,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 5,
    features: [
      'Order orchestration',
      'Inventory management',
      'Fulfillment optimization',
      'Returns management'
    ],
    editions: null
  },

  // Data
  {
    id: 'data-cloud',
    name: 'Data Cloud',
    category: 'Data',
    description: 'Real-time customer data platform',
    icon: 'database',
    basePrice: 108000,
    pricingModel: PRICING_MODELS.CONSUMPTION,
    minLicenses: 1,
    features: [
      'Customer 360 profiles',
      'Real-time data integration',
      'Identity resolution',
      'Data harmonization'
    ],
    editions: null
  },
  {
    id: 'mulesoft',
    name: 'MuleSoft Anypoint Platform',
    category: 'Data',
    description: 'API-led integration and connectivity',
    icon: 'integration',
    basePrice: 5000,
    pricingModel: PRICING_MODELS.FLAT,
    minLicenses: 1,
    features: [
      'API design & development',
      'Integration runtime',
      'API management',
      'Monitoring & analytics'
    ],
    editions: null
  },
  {
    id: 'tableau',
    name: 'Tableau',
    category: 'Data',
    description: 'Visual analytics and business intelligence',
    icon: 'report',
    basePrice: 70,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 1,
    features: [
      'Interactive dashboards',
      'Data visualization',
      'Self-service analytics',
      'Embedded analytics'
    ],
    editions: null
  },

  // Slack
  {
    id: 'slack-pro',
    name: 'Slack Pro',
    category: 'Slack',
    description: 'Team communication and collaboration',
    icon: 'slack',
    basePrice: 7.25,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 1,
    features: [
      'Unlimited message history',
      'Unlimited apps & integrations',
      'Group video calls',
      'Guest accounts'
    ],
    editions: null
  },
  {
    id: 'slack-business-plus',
    name: 'Slack Business+',
    category: 'Slack',
    description: 'Advanced Slack for larger organizations',
    icon: 'slack',
    basePrice: 12.50,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 1,
    features: [
      'All Pro features',
      'SAML-based SSO',
      'Compliance exports',
      '99.99% uptime SLA'
    ],
    editions: null
  },
  {
    id: 'slack-enterprise-grid',
    name: 'Slack Enterprise Grid',
    category: 'Slack',
    description: 'Slack for the largest enterprises',
    icon: 'slack',
    basePrice: null, // Custom pricing
    pricingModel: PRICING_MODELS.FLAT,
    minLicenses: 500,
    features: [
      'Unlimited workspaces',
      'Organization-wide channels',
      'Enterprise-grade security',
      'Dedicated success manager'
    ],
    editions: null
  },

  // Credits
  {
    id: 'flex-credits',
    name: 'Flex Credits',
    category: 'Credits',
    description: 'Flexible consumption credits for AI and platform services',
    icon: 'currency',
    basePrice: 10000,
    pricingModel: PRICING_MODELS.CONSUMPTION,
    minLicenses: 1,
    features: [
      'Use across products',
      'Predictable billing',
      'Automatic renewal',
      'Usage analytics'
    ],
    editions: null
  },

  // CRM
  {
    id: 'crm-analytics',
    name: 'CRM Analytics',
    category: 'CRM',
    description: 'AI-powered analytics for Sales and Service Cloud',
    icon: 'analytics',
    basePrice: 75,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 5,
    features: [
      'Prebuilt dashboards',
      'Einstein predictions',
      'Custom analytics',
      'Mobile analytics'
    ],
    editions: null
  },
  {
    id: 'revenue-cloud',
    name: 'Revenue Cloud',
    category: 'CRM',
    description: 'Streamline revenue operations from quote to cash',
    icon: 'revenue',
    basePrice: 100,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 10,
    features: [
      'CPQ integration',
      'Subscription management',
      'Revenue recognition',
      'Billing automation'
    ],
    editions: null
  },

  // Storage
  {
    id: 'data-storage',
    name: 'Additional Data Storage',
    category: 'Storage',
    description: 'Expand your data storage capacity',
    icon: 'data_cloud',
    basePrice: 100,
    pricingModel: PRICING_MODELS.FLAT,
    minLicenses: 1,
    features: [
      '100 GB per pack',
      'Automatic backup',
      'High availability',
      '99.9% uptime SLA'
    ],
    editions: null
  },
  {
    id: 'file-storage',
    name: 'Additional File Storage',
    category: 'Storage',
    description: 'Extra storage for files and attachments',
    icon: 'file',
    basePrice: 50,
    pricingModel: PRICING_MODELS.FLAT,
    minLicenses: 1,
    features: [
      '1 TB per pack',
      'Version history',
      'Virus scanning',
      'Searchable content'
    ],
    editions: null
  },

  // More CRM products
  {
    id: 'experience-cloud',
    name: 'Experience Cloud',
    category: 'CRM',
    description: 'Build connected digital experiences',
    icon: 'portal',
    basePrice: 2,
    pricingModel: PRICING_MODELS.PER_USER,
    minLicenses: 100,
    features: [
      'Self-service portals',
      'Partner communities',
      'Customer portals',
      'Mobile-responsive templates'
    ],
    editions: null
  }
];

/**
 * Get all products
 */
export function getAllProducts() {
  return PRODUCTS;
}

/**
 * Get products by category
 */
export function getProductsByCategory(category) {
  if (category === 'All') {
    return PRODUCTS;
  }
  return PRODUCTS.filter(p => p.category === category);
}

/**
 * Get product by ID
 */
export function getProductById(id) {
  return PRODUCTS.find(p => p.id === id);
}

/**
 * Search products by name or description
 */
export function searchProducts(query) {
  const q = query.toLowerCase();
  return PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q)
  );
}
