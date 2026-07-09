export interface EmailParams {
  goal: string;
  coreMessage: string;
  cta: string;
  audienceName: string;
  kpi: string;
  guardrails: string;
  layout: 'minimal' | 'hero' | 'two-column';
}

export interface GeneratedEmail {
  subject: string;
  preheader: string;
  html: string;
}

export function generateCampaignEmail(params: EmailParams): GeneratedEmail {
  const { goal, coreMessage, cta, audienceName, layout } = params;

  // Generate contextual subject and preheader
  const subject = generateSubject(goal, coreMessage);
  const preheader = generatePreheader(goal, coreMessage);

  // Generate HTML based on layout
  const html = generateHtml({ subject, coreMessage, cta, audienceName, layout });

  return { subject, preheader, html };
}

function generateSubject(goal: string, message: string): string {
  const goalLower = goal.toLowerCase();
  if (goalLower.includes('sign-up') || goalLower.includes('sign up')) return 'Your exclusive invitation awaits';
  if (goalLower.includes('re-engage') || goalLower.includes('lapsed')) return "We miss you — here's what's new";
  if (goalLower.includes('announce') || goalLower.includes('product')) return 'Introducing something new for your workflow';
  if (goalLower.includes('event') || goalLower.includes('promote')) return "You're invited — don't miss this";
  // Fallback: derive from message
  const words = message.split(' ').slice(0, 6).join(' ');
  return words.length > 40 ? words.substring(0, 40) + '...' : words || 'An update from our team';
}

function generatePreheader(goal: string, message: string): string {
  const goalLower = goal.toLowerCase();
  if (goalLower.includes('sign-up') || goalLower.includes('sign up')) return 'Limited spots available — act now';
  if (goalLower.includes('re-engage') || goalLower.includes('lapsed')) return 'See what you\'ve been missing';
  if (goalLower.includes('announce') || goalLower.includes('product')) return 'A better way to get things done';
  if (goalLower.includes('event') || goalLower.includes('promote')) return 'Save your seat today';
  return message.substring(0, 80) || 'Important update inside';
}

function generateHtml(params: { subject: string; coreMessage: string; cta: string; audienceName: string; layout: string }): string {
  const { subject, coreMessage, cta, layout } = params;

  const buttonHtml = `<a href="#" style="display:inline-block;background:#0B5CAB;color:#ffffff;padding:14px 28px;border-radius:6px;text-decoration:none;font-weight:700;font-size:16px;">${cta || 'Learn More'}</a>`;

  const bodyContent = `
    <h1 style="margin:0 0 16px;font-size:24px;color:#1a1a1a;">${subject}</h1>
    <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#333333;">${coreMessage || 'We have an exciting update to share with you. Our team has been working hard to bring you new capabilities that will transform your workflow.'}</p>
    <p style="margin:0 0 32px;font-size:16px;line-height:1.6;color:#333333;">This is designed with you in mind — whether you're managing outreach, tracking opportunities, or growing your pipeline, these improvements make it easier to hit your goals.</p>
    <div style="text-align:center;margin:32px 0;">${buttonHtml}</div>
    <p style="margin:24px 0 0;font-size:14px;color:#666666;">Questions? Just reply to this email — we'd love to hear from you.</p>
  `;

  if (layout === 'hero') {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f4f4f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;">
        <div style="background:linear-gradient(135deg,#0B5CAB 0%,#1a8cff 100%);padding:60px 40px;text-align:center;">
          <h1 style="margin:0;font-size:28px;color:#ffffff;font-weight:700;">${subject}</h1>
          <p style="margin:12px 0 0;font-size:16px;color:rgba(255,255,255,0.85);">For our ${params.audienceName} audience</p>
        </div>
        <div style="padding:40px;">${bodyContent.replace(/<h1[^>]*>.*?<\/h1>/, '')}</div>
        <div style="padding:20px 40px;background:#f8f9fa;text-align:center;font-size:12px;color:#999999;">
          <p style="margin:0;">You're receiving this because you're part of our community. <a href="#" style="color:#0B5CAB;">Unsubscribe</a></p>
        </div>
      </div>
    </body></html>`;
  }

  if (layout === 'two-column') {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f4f4f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;">
        <div style="padding:24px 40px;border-bottom:1px solid #eee;">
          <strong style="font-size:14px;color:#0B5CAB;">CAMPAIGN UPDATE</strong>
        </div>
        <div style="display:flex;padding:0;">
          <div style="width:180px;background:#f8f9fa;padding:32px 20px;border-right:1px solid #eee;">
            <p style="font-size:12px;color:#666;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 12px;">Quick links</p>
            <p style="font-size:14px;margin:0 0 8px;"><a href="#" style="color:#0B5CAB;text-decoration:none;">Product page</a></p>
            <p style="font-size:14px;margin:0 0 8px;"><a href="#" style="color:#0B5CAB;text-decoration:none;">Case studies</a></p>
            <p style="font-size:14px;margin:0 0 8px;"><a href="#" style="color:#0B5CAB;text-decoration:none;">Help center</a></p>
            <p style="font-size:14px;margin:0;"><a href="#" style="color:#0B5CAB;text-decoration:none;">Contact us</a></p>
          </div>
          <div style="flex:1;padding:32px 40px;">${bodyContent}</div>
        </div>
        <div style="padding:20px 40px;background:#f8f9fa;text-align:center;font-size:12px;color:#999999;">
          <p style="margin:0;">You're receiving this because you're part of our community. <a href="#" style="color:#0B5CAB;">Unsubscribe</a></p>
        </div>
      </div>
    </body></html>`;
  }

  // Default: minimal layout
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f4f4f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;padding:48px 40px;">
      ${bodyContent}
    </div>
    <div style="max-width:600px;margin:0 auto;padding:20px 40px;text-align:center;font-size:12px;color:#999999;">
      <p style="margin:0;">You're receiving this because you're part of our community. <a href="#" style="color:#0B5CAB;">Unsubscribe</a></p>
    </div>
  </body></html>`;
}
