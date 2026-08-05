import { LightningElement } from 'lwc';

const PARTNERS = [
  { id: 'p-101', name: 'Acme Digital', tier: 'Platinum', region: 'North America', manager: 'Jordan Lee', pipeline: '$4.8M', health: 'Healthy', healthClass: 'status status_healthy', nextStep: 'QBR on Aug 12' },
  { id: 'p-102', name: 'BluePeak Systems', tier: 'Gold', region: 'EMEA', manager: 'Priya Shah', pipeline: '$2.7M', health: 'Healthy', healthClass: 'status status_healthy', nextStep: 'Review joint plan' },
  { id: 'p-103', name: 'Northstar Cloud', tier: 'Silver', region: 'APAC', manager: 'Marcus Chen', pipeline: '$1.9M', health: 'Needs attention', healthClass: 'status status_attention', nextStep: 'Complete enablement' },
  { id: 'p-104', name: 'Summit Consulting', tier: 'Gold', region: 'North America', manager: 'Elena Torres', pipeline: '$3.4M', health: 'At risk', healthClass: 'status status_risk', nextStep: 'Resolve deal blockers' },
  { id: 'p-105', name: 'Vertex Group', tier: 'Registered', region: 'LATAM', manager: 'Jordan Lee', pipeline: '$860K', health: 'Onboarding', healthClass: 'status status_neutral', nextStep: 'Assign learning path' },
];

export default class Partners extends LightningElement {
  partners = PARTNERS;
  searchTerm = '';

  get visiblePartners() {
    const query = this.searchTerm.trim().toLowerCase();
    if (!query) return this.partners;
    return this.partners.filter((partner) =>
      [partner.name, partner.tier, partner.region, partner.manager, partner.health]
        .some((value) => value.toLowerCase().includes(query))
    );
  }

  get partnerCountLabel() {
    return `${this.visiblePartners.length} partners`;
  }

  handleSearch(event) {
    this.searchTerm = event.target.value;
  }
}
