import { LightningElement, track } from 'lwc';
import { getProductCatalog, formatProductPrice, filterProducts } from '../../data/ownership/ownership';
import { getCustomerContracts } from '../../data/contracts/contracts';
import { PRODUCT_CATEGORIES } from '../../data/products/products';

export default class Catalog extends LightningElement {
  @track selectedContractId = 'ctr-001';
  @track selectedTab = 'shop'; // 'shop' or 'manage'
  @track searchQuery = '';
  @track selectedCategory = 'All';
  @track cart = [];

  customerId = 'cust-acme-001';

  get contracts() {
    return getCustomerContracts(this.customerId);
  }

  get selectedContract() {
    return this.contracts.find(c => c.id === this.selectedContractId);
  }

  get contractOptions() {
    return this.contracts.map(c => ({
      label: `${c.name} (${c.id})`,
      value: c.id
    }));
  }

  get categories() {
    return PRODUCT_CATEGORIES.map(cat => ({
      label: cat,
      value: cat,
      selected: cat === this.selectedCategory
    }));
  }

  get allProducts() {
    const catalog = getProductCatalog(this.customerId);
    return filterProducts(catalog, {
      category: this.selectedCategory,
      query: this.searchQuery,
      contractId: this.selectedContractId
    });
  }

  get availableProducts() {
    return this.allProducts.filter(p => p.canPurchase);
  }

  get ownedProducts() {
    return this.allProducts.filter(p => p.isOwned);
  }

  get displayProducts() {
    const products = this.selectedTab === 'shop' ? this.availableProducts : this.ownedProducts;

    // Enrich products with UI helpers
    return products.map(product => ({
      ...product,
      hasPromo: this.hasPromo(product),
      visibleFeatures: this.getVisibleFeatures(product),
      hasMoreFeatures: product.features && product.features.length > 3,
      editions: this.getFormattedEditions(product)
    }));
  }

  hasPromo(product) {
    // Only certain products have promos - configured here
    const promoProducts = ['agentforce-analytics', 'sales-engagement'];
    return promoProducts.includes(product.id);
  }

  getVisibleFeatures(product) {
    if (!product.features) return [];
    // Show first 3 features, rest behind "See more..."
    return product.features.slice(0, 3);
  }

  getFormattedEditions(product) {
    if (!product.editions || product.editions.length === 0) return null;
    // Format editions with proper capitalization
    return product.editions.map(e => {
      return e.charAt(0).toUpperCase() + e.slice(1) + ' Edition';
    });
  }

  get isShopTab() {
    return this.selectedTab === 'shop';
  }

  get isManageTab() {
    return this.selectedTab === 'manage';
  }

  get shopTabClass() {
    return this.isShopTab
      ? 'slds-tabs_default__item slds-is-active'
      : 'slds-tabs_default__item';
  }

  get manageTabClass() {
    return this.isManageTab
      ? 'slds-tabs_default__item slds-is-active'
      : 'slds-tabs_default__item';
  }

  get cartCount() {
    return this.cart.length;
  }

  handleContractChange(event) {
    this.selectedContractId = event.detail.value;
  }

  handleTabSelect(event) {
    this.selectedTab = event.currentTarget.dataset.tab;
  }

  handleCategorySelect(event) {
    this.selectedCategory = event.detail.value;
  }

  handleSearch(event) {
    this.searchQuery = event.target.value;
  }

  handleIncrement(event) {
    const productId = event.currentTarget.dataset.productId;
    const input = this.template.querySelector(`input[data-product-id="${productId}"]`);
    if (input) {
      input.value = parseInt(input.value || 0) + 1;
    }
  }

  handleDecrement(event) {
    const productId = event.currentTarget.dataset.productId;
    const input = this.template.querySelector(`input[data-product-id="${productId}"]`);
    if (input) {
      const newValue = Math.max(0, parseInt(input.value || 0) - 1);
      input.value = newValue;
    }
  }

  handleQuantityChange(event) {
    const value = parseInt(event.target.value);
    if (isNaN(value) || value < 0) {
      event.target.value = 0;
    }
  }

  handleAddToCart(event) {
    const productId = event.currentTarget.dataset.productId;
    const input = this.template.querySelector(`input[data-product-id="${productId}"]`);
    const quantity = parseInt(input?.value || 0);

    if (quantity === 0) {
      // Show warning toast
      this.dispatchEvent(new CustomEvent('showtoast', {
        detail: {
          title: 'Warning',
          message: 'Please select a quantity',
          variant: 'warning'
        },
        bubbles: true,
        composed: true
      }));
      return;
    }

    this.cart.push({
      productId,
      quantity,
      addedAt: new Date()
    });

    // Reset quantity to 0 after adding
    if (input) {
      input.value = 0;
    }

    // Show toast notification
    this.dispatchEvent(new CustomEvent('showtoast', {
      detail: {
        title: 'Success',
        message: 'Product added to cart',
        variant: 'success'
      },
      bubbles: true,
      composed: true
    }));
  }

  handleSeeMore(event) {
    event.preventDefault();
    const productId = event.currentTarget.dataset.productId;
    // TODO: Expand to show all features
    console.log('See more features for product:', productId);
  }

  handleViewCart() {
    // Navigate to cart view
    this.dispatchEvent(new CustomEvent('navigate', {
      detail: { page: 'cart' },
      bubbles: true,
      composed: true
    }));
  }

  getProductPrice(product) {
    return formatProductPrice(product);
  }

  getProductQuantityKey(productId) {
    return `quantity-${productId}`;
  }
}
