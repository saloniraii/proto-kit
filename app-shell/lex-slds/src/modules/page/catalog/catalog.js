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
    return this.selectedTab === 'shop' ? this.availableProducts : this.ownedProducts;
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

  handleAddToCart(event) {
    const productId = event.currentTarget.dataset.productId;
    const quantity = parseInt(event.currentTarget.dataset.quantity || 1, 10);

    this.cart.push({
      productId,
      quantity,
      addedAt: new Date()
    });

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
