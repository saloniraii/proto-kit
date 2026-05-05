/**
 * SidebarDivider Molecule
 *
 * A horizontal divider line in the sidebar
 */

export function SidebarDivider() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: '8px',
        paddingBottom: '8px',
        borderRadius: '6px',
        width: '100%',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          flex: '1 0 0',
          minWidth: '1px',
          height: '0',
          borderTop: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      />
    </div>
  );
}
