/**
 * Customer invoices data
 */

export const INVOICE_STATUS = {
  PAID: 'paid',
  PENDING: 'pending',
  OVERDUE: 'overdue',
  VOID: 'void'
};

export const INVOICES = [
  {
    id: 'INV-2026-07-001',
    customerId: 'cust-acme-001',
    invoiceDate: '2026-07-01',
    dueDate: '2026-07-31',
    paidDate: '2026-07-15',
    status: INVOICE_STATUS.PAID,
    subtotal: 45250.00,
    tax: 3620.00,
    total: 48870.00,
    currency: 'USD',
    lineItems: [
      {
        description: 'Sales Cloud Enterprise - 250 licenses',
        productId: 'sales-cloud',
        contractId: 'ctr-001',
        quantity: 250,
        unitPrice: 150,
        amount: 37500.00,
        billingPeriod: '2026-07-01 to 2026-07-31'
      },
      {
        description: 'Sales Engagement - 150 licenses',
        productId: 'sales-engagement',
        contractId: 'ctr-001',
        quantity: 150,
        unitPrice: 50,
        amount: 7500.00,
        billingPeriod: '2026-07-01 to 2026-07-31'
      }
    ]
  },
  {
    id: 'INV-2026-06-001',
    customerId: 'cust-acme-001',
    invoiceDate: '2026-06-01',
    dueDate: '2026-06-30',
    paidDate: '2026-06-10',
    status: INVOICE_STATUS.PAID,
    subtotal: 44750.00,
    tax: 3580.00,
    total: 48330.00,
    currency: 'USD',
    lineItems: [
      {
        description: 'Sales Cloud Enterprise - 250 licenses',
        productId: 'sales-cloud',
        contractId: 'ctr-001',
        quantity: 250,
        unitPrice: 150,
        amount: 37500.00,
        billingPeriod: '2026-06-01 to 2026-06-30'
      }
    ]
  }
];

export function getCustomerInvoices(customerId) {
  return INVOICES
    .filter(inv => inv.customerId === customerId)
    .sort((a, b) => new Date(b.invoiceDate) - new Date(a.invoiceDate));
}

export function getInvoiceById(invoiceId) {
  return INVOICES.find(inv => inv.id === invoiceId);
}

export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
}
