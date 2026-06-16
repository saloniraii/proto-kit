/**
 * Type Ramp Demo
 *
 * Displays all typography variants from the Slack type ramp
 * Matches the visual presentation from the Figma Desktop Slack Kit
 */

import React from 'react';
import {
  Typography,
  Headline,
  Title,
  Subtitle,
  LargeBody,
  Body,
  Caption,
  Micro,
} from '@lib/slack-kit/typography/typography';

interface TypeSpecRowProps {
  name: string;
  sizeInfo: string;
  weights: string;
  children: React.ReactNode;
}

function TypeSpecRow({ name, sizeInfo, weights, children }: TypeSpecRowProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '200px 150px 200px 1fr',
        alignItems: 'center',
        gap: '24px',
        padding: '16px 0',
        borderBottom: '1px solid var(--dt_color-otl-ter)',
      }}
    >
      <div style={{ fontFamily: 'var(--font-family-monospace)', fontSize: '13px', color: 'var(--dt_color-content-sec)' }}>
        {name}
      </div>
      <div style={{ fontFamily: 'var(--font-family-monospace)', fontSize: '11px', color: 'var(--dt_color-content-ter)' }}>
        {sizeInfo}
      </div>
      <div style={{ fontFamily: 'var(--font-family-monospace)', fontSize: '11px', color: 'var(--dt_color-content-ter)' }}>
        {weights}
      </div>
      <div>{children}</div>
    </div>
  );
}

export function TypeRampDemo() {
  return (
    <div
      style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '48px 24px',
        backgroundColor: 'var(--dt_color-base-pry)',
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '48px' }}>
        <Typography variant="headline" weight="black" style={{ marginBottom: '12px' }}>
          Slack Type Ramp
        </Typography>
        <Typography variant="body" style={{ color: 'var(--dt_color-content-sec)' }}>
          Complete typography system extracted from Slack Desktop Kit
        </Typography>
      </div>

      {/* Column Headers */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '200px 150px 200px 1fr',
          gap: '24px',
          padding: '12px 0',
          borderBottom: '2px solid var(--dt_color-otl-sec)',
          marginBottom: '8px',
        }}
      >
        <div style={{
          fontFamily: 'var(--font-family-default)',
          fontSize: '14px',
          fontWeight: 'var(--dt_static_type-weight-bold)',
          color: 'var(--dt_color-content-pry)',
          opacity: 0.8,
          letterSpacing: '0.7px',
        }}>
          Name
        </div>
        <div style={{
          fontFamily: 'var(--font-family-default)',
          fontSize: '14px',
          fontWeight: 'var(--dt_static_type-weight-bold)',
          color: 'var(--dt_color-content-pry)',
          opacity: 0.8,
          letterSpacing: '0.7px',
        }}>
          Size / Line
        </div>
        <div style={{
          fontFamily: 'var(--font-family-default)',
          fontSize: '14px',
          fontWeight: 'var(--dt_static_type-weight-bold)',
          color: 'var(--dt_color-content-pry)',
          opacity: 0.8,
          letterSpacing: '0.7px',
        }}>
          Weights
        </div>
        <div style={{
          fontFamily: 'var(--font-family-default)',
          fontSize: '14px',
          fontWeight: 'var(--dt_static_type-weight-bold)',
          color: 'var(--dt_color-content-pry)',
          opacity: 0.8,
          letterSpacing: '0.7px',
        }}>
          Example
        </div>
      </div>

      {/* Type Specimens */}
      <div>
        <TypeSpecRow name="Headline" sizeInfo="28px / 34px" weights="Black">
          <Headline>Headline</Headline>
        </TypeSpecRow>

        <TypeSpecRow name="Title" sizeInfo="22px / 30px" weights="Black">
          <Title>Title</Title>
        </TypeSpecRow>

        <TypeSpecRow name="Subtitle" sizeInfo="18px / 24px" weights="Black, Bold, Reg.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Subtitle weight="black">Subtitle - Black</Subtitle>
            <Subtitle weight="bold">Subtitle - Bold</Subtitle>
            <Subtitle weight="regular">Subtitle - Regular</Subtitle>
          </div>
        </TypeSpecRow>

        <TypeSpecRow name="Large body" sizeInfo="18px / 27px" weights="Black, Bold, Reg.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <LargeBody weight="black">Large body - Black</LargeBody>
            <LargeBody weight="bold">Large body - Bold</LargeBody>
            <LargeBody weight="regular">Large body - Regular</LargeBody>
          </div>
        </TypeSpecRow>

        <TypeSpecRow name="Body" sizeInfo="15px / 22px" weights="Black, Bold, Reg.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Body weight="black">Body - Black</Body>
            <Body weight="bold">Body - Bold</Body>
            <Body weight="regular">Body - Regular</Body>
          </div>
        </TypeSpecRow>

        <TypeSpecRow name="Caption" sizeInfo="13px / 18px" weights="Bold, Regular">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Caption weight="bold">Caption - Bold</Caption>
            <Caption weight="regular">Caption - Regular</Caption>
          </div>
        </TypeSpecRow>

        <TypeSpecRow name="Micro" sizeInfo="12px / 18px" weights="Bold, Regular">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Micro weight="bold">Micro - Bold</Micro>
            <Micro weight="regular">Micro - Regular</Micro>
          </div>
        </TypeSpecRow>
      </div>

      {/* Usage Examples */}
      <div style={{ marginTop: '64px' }}>
        <Typography variant="title" weight="black" style={{ marginBottom: '24px' }}>
          Usage Examples
        </Typography>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Message Example */}
          <div style={{
            padding: '20px',
            backgroundColor: 'var(--dt_color-base-sec)',
            borderRadius: 'var(--dt_static_radius-large)',
          }}>
            <Typography variant="body" weight="bold" style={{ marginBottom: '4px' }}>
              John Doe
            </Typography>
            <Typography variant="body">
              This is a typical Slack message using the Body variant with regular weight.
              It's readable and comfortable for longer text passages.
            </Typography>
            <Caption style={{ color: 'var(--dt_color-content-ter)', marginTop: '4px' }}>
              2:34 PM
            </Caption>
          </div>

          {/* Workspace Header Example */}
          <div style={{
            padding: '20px',
            backgroundColor: 'var(--dt_color-base-sec)',
            borderRadius: 'var(--dt_static_radius-large)',
          }}>
            <Headline style={{ marginBottom: '8px' }}>
              My Workspace
            </Headline>
            <Subtitle weight="regular">
              Design Team • 47 members
            </Subtitle>
          </div>

          {/* Channel Header Example */}
          <div style={{
            padding: '20px',
            backgroundColor: 'var(--dt_color-base-sec)',
            borderRadius: 'var(--dt_static_radius-large)',
          }}>
            <Title style={{ marginBottom: '8px' }}>
              # general
            </Title>
            <Body>
              Company-wide announcements and work-based matters
            </Body>
          </div>
        </div>
      </div>

      {/* Token Reference */}
      <div style={{ marginTop: '64px', padding: '24px', backgroundColor: 'var(--dt_color-base-ter)', borderRadius: 'var(--dt_static_radius-large)' }}>
        <Typography variant="subtitle" weight="bold" style={{ marginBottom: '16px' }}>
          CSS Custom Properties
        </Typography>
        <div style={{ fontFamily: 'var(--font-family-monospace)', fontSize: '13px', lineHeight: '1.6' }}>
          <div style={{ marginBottom: '16px' }}>
            <strong>Font Sizes:</strong><br />
            --text-micro (12px) | --text-caption (13px) | --text-base (15px) | --text-large-body (18px)<br />
            --text-subtitle (18px) | --text-title (22px) | --text-headline (28px)
          </div>
          <div style={{ marginBottom: '16px' }}>
            <strong>Line Heights:</strong><br />
            --leading-micro (18px) | --leading-caption (18px) | --leading-base (22px)<br />
            --leading-large-body (27px) | --leading-subtitle (24px)<br />
            --leading-title (30px) | --leading-headline (34px)
          </div>
          <div>
            <strong>Weights:</strong><br />
            --weight-regular (400) | --weight-bold (700) | --weight-black (900)
          </div>
        </div>
      </div>
    </div>
  );
}
