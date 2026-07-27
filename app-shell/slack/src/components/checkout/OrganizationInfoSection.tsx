import { fieldStyle, labelStyle, sectionHeadingStyle, sectionStyle } from './styles';

export function OrganizationInfoSection() {
  return (
    <section style={sectionStyle}>
      <h3 style={sectionHeadingStyle}>1. Organization info</h3>
      <p
        style={{
          margin: '0 0 20px',
          fontSize: 'var(--text-caption)',
          color: 'var(--content-secondary)',
        }}
      >
        This information will be included on all billing invoices on your
        account.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '12px',
        }}
      >
        <Field id="company_name" label="Company name" />
        <Field id="country_code" label="Country" defaultValue="United States" as="select">
          <option>United States</option>
          <option>Canada</option>
          <option>United Kingdom</option>
          <option>Germany</option>
          <option>Japan</option>
          <option>Australia</option>
        </Field>
        <Field id="line1" label="Address line 1" />
        <Field id="line2" label="Address line 2 (optional)" />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr',
            gap: '12px',
          }}
        >
          <Field id="city" label="City" />
          <Field id="state" label="State" />
          <Field id="postal_code" label="ZIP" />
        </div>
      </div>
    </section>
  );
}

interface FieldProps {
  id: string;
  label: string;
  defaultValue?: string;
  as?: 'input' | 'select';
  children?: React.ReactNode;
}

function Field({ id, label, defaultValue, as = 'input', children }: FieldProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <label htmlFor={id} style={labelStyle}>
        {label}
      </label>
      {as === 'select' ? (
        <select id={id} defaultValue={defaultValue} style={fieldStyle}>
          {children}
        </select>
      ) : (
        <input
          id={id}
          type="text"
          defaultValue={defaultValue}
          style={fieldStyle}
        />
      )}
    </div>
  );
}
