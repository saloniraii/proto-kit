import './styles/tokens.css';
import { CheckoutPage } from './components/checkout/CheckoutPage';

function readParams() {
  const params = new URLSearchParams(
    typeof window !== 'undefined' ? window.location.search : '',
  );
  const planId = params.get('plan') ?? undefined;
  const usersRaw = Number(params.get('users'));
  const seats = Number.isFinite(usersRaw) && usersRaw > 0 ? Math.floor(usersRaw) : 1;
  return { planId, seats };
}

export function Checkout() {
  const { planId, seats } = readParams();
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
      <CheckoutPage workspaceName="Weimannforce" planId={planId} seats={seats} />
    </div>
  );
}
