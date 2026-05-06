import { RichCard } from './RichCard';
import { Button } from '../atoms/Button';

interface ConfigCardProps {
  emoji: string;
  label: string;
  description: string;
  standardFields: string[];
  customFields: string[];
  confirmed: boolean;
  onConfirm: () => void;
  onCustomize: () => void;
}

export function ConfigCard({ emoji, label, description, standardFields, customFields, confirmed, onConfirm, onCustomize }: ConfigCardProps) {
  return (
    <RichCard>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
        <span style={{ fontSize: '24px', lineHeight: 1, flexShrink: 0 }}>{emoji}</span>
        <div>
          <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 900, fontSize: '15px', lineHeight: '20px', color: 'var(--content-primary)', marginBottom: '2px' }}>
            {label}
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 400, fontSize: '13px', lineHeight: '18px', color: 'var(--content-secondary)' }}>
            {description}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '8px' }}>
        <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '11px', lineHeight: '14px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--content-tertiary)', marginBottom: '6px' }}>
          Standard Fields
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {standardFields.map(f => (
            <span key={f} style={{ display: 'inline-block', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', color: 'var(--content-secondary)', backgroundColor: 'var(--surface-primary)', border: '1px solid var(--outline-tertiary)' }}>
              {f}
            </span>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
          <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '11px', lineHeight: '14px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--content-tertiary)' }}>
            Custom Fields
          </span>
          <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '9px', textTransform: 'uppercase', backgroundColor: 'rgba(232,168,32,0.15)', color: 'var(--color-sunflower-60)', padding: '1px 5px', borderRadius: '3px' }}>
            Personalized
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {customFields.map(f => (
            <span key={f} style={{ display: 'inline-block', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', color: 'var(--color-sunflower-60)', backgroundColor: 'rgba(232,168,32,0.15)', border: '1px solid rgba(232,168,32,0.25)' }}>
              {f}
            </span>
          ))}
        </div>
      </div>

      {confirmed ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '12px', color: 'var(--color-jade-60)' }}>
          ✅ Confirmed
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '6px' }}>
          <Button size="sm" variant="primary" onClick={onConfirm}>👍 Looks good</Button>
          <Button size="sm" variant="secondary" onClick={onCustomize}>✏️ Customize</Button>
        </div>
      )}
    </RichCard>
  );
}
