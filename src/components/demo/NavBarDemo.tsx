/**
 * NavBar Demo
 *
 * Visual comparison of the NavBar component against the reference image
 */

import { useState } from 'react';
import { NavBar } from '../organisms/NavBar';

export function NavBarDemo() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div style={{ padding: '48px 24px', backgroundColor: 'var(--base-primary)' }}>
      <h2 style={{
        fontSize: 'var(--text-headline)',
        fontWeight: 'var(--weight-black)',
        marginBottom: '24px',
      }}>
        NavBar Component
      </h2>

      <div style={{ display: 'flex', gap: '48px', alignItems: 'flex-start' }}>
        {/* Live Component */}
        <div>
          <h3 style={{
            fontSize: 'var(--text-subtitle)',
            fontWeight: 'var(--weight-bold)',
            marginBottom: '16px',
          }}>
            Live Component
          </h3>
          <div style={{
            border: '1px solid var(--outline-tertiary)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            height: '756px',
          }}>
            <NavBar
              workspaceIcon="/pages/a-rice/slackcrm-hg/images/workspaces/workspace-04.png"
              workspaceBadge={2}
              userAvatar="/pages/a-rice/slackcrm-hg/images/avatar-photo/Carmen Vega.png"
              userStatus="online"
              userCustomStatus="🔮"
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </div>
        </div>

        {/* Reference Image */}
        <div>
          <h3 style={{
            fontSize: 'var(--text-subtitle)',
            fontWeight: 'var(--weight-bold)',
            marginBottom: '16px',
          }}>
            Figma Reference
          </h3>
          <div style={{
            border: '1px solid var(--outline-tertiary)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            height: '756px',
          }}>
            <img
              src="/visual-specs/COMPONENT_Nav_Bar.png"
              alt="NavBar Reference"
              style={{
                display: 'block',
                height: '100%',
                objectFit: 'contain',
              }}
            />
          </div>
        </div>
      </div>

      {/* Component Info */}
      <div style={{
        marginTop: '48px',
        padding: '24px',
        backgroundColor: 'var(--base-secondary)',
        borderRadius: 'var(--radius-lg)',
      }}>
        <h3 style={{
          fontSize: 'var(--text-subtitle)',
          fontWeight: 'var(--weight-bold)',
          marginBottom: '16px',
        }}>
          Component Structure
        </h3>
        <ul style={{ lineHeight: '1.6', color: 'var(--content-secondary)' }}>
          <li><strong>Atoms:</strong> Avatar, Badge, Icon</li>
          <li><strong>Molecules:</strong> NavTab</li>
          <li><strong>Organism:</strong> NavBar</li>
          <li><strong>Dimensions:</strong> 76px width × 756px height (full viewport)</li>
          <li><strong>Background:</strong> var(--color-aubergine-80)</li>
          <li><strong>Active tab:</strong> {activeTab}</li>
        </ul>
      </div>
    </div>
  );
}
