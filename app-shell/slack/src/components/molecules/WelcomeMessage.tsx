/**
 * WelcomeMessage Molecule
 *
 * Welcome message for new channels
 */

interface WelcomeMessageProps {
  channelName: string;
}

export function WelcomeMessage({ channelName }: WelcomeMessageProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        height: '220px',
        alignItems: 'flex-start',
        justifyContent: 'flex-end',
        lineHeight: 0,
        paddingBottom: '16px',
        paddingLeft: '20px',
        paddingRight: '20px',
        flexShrink: 0,
        width: '100%',
      }}
    >
      <h1
        style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 900,
          fontSize: 'var(--text-headline)',
          lineHeight: '34px',
          color: 'var(--content-primary)',
          margin: 0,
        }}
      >
        👋 Booyah! Welcome to #{channelName}
      </h1>
      <p
        style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 400,
          fontSize: 'var(--text-base)',
          lineHeight: '22px',
          color: 'var(--content-secondary)',
          margin: 0,
        }}
      >
        This channel is for everything #{channelName}. Use it to generally communicate, in
        general.
      </p>
    </div>
  );
}
