import './styles/tokens.css';
import { CheckoutPage } from './components/checkout/CheckoutPage';

export function Checkout() {
  return (
    <div
      style={{
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-base)',
        color: 'var(--content-primary)',
        backgroundColor: 'var(--base-secondary)',
        minHeight: '100vh',
      }}
    >
      <CheckoutPage workspaceName="Weimannforce" />
    </div>
  );
}
