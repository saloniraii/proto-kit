/**
 * LinkedInPlatform - Placeholder
 * LinkedIn Recruiter-style interface
 */

export function LinkedInPlatform() {
  return (
    <div style={{
      paddingTop: '56px',
      height: '100vh',
      backgroundColor: '#f3f2ef',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, system-ui, BlinkMacSystemFont'
    }}>
      <div style={{ textAlign: 'center', maxWidth: '600px', padding: '32px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 0 0 1px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.08)' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '16px', color: '#0a66c2' }}>💼 LinkedIn View</h1>
        <p style={{ fontSize: '18px', color: '#666', marginBottom: '24px' }}>
          This is a placeholder for the LinkedIn Recruiter-style interface.
        </p>
        <p style={{ fontSize: '14px', color: '#999' }}>
          Will show: messaging inbox wireframe with inline automated nudge reviews.
        </p>
      </div>
    </div>
  );
}
