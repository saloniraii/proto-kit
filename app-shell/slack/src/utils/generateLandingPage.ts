export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'select' | 'number';
  placeholder?: string;
  options?: string[];
  required?: boolean;
}

export type FormPurpose = 'lead-gen' | 'event' | 'learn-more' | 'other';

export function defaultFormFields(purpose: FormPurpose): FormField[] {
  switch (purpose) {
    case 'lead-gen':
      return [
        { id: 'first-name', label: 'First name', type: 'text', placeholder: 'Jane', required: true },
        { id: 'last-name', label: 'Last name', type: 'text', placeholder: 'Smith', required: true },
        { id: 'email', label: 'Email', type: 'email', placeholder: 'jane@example.com', required: true },
        {
          id: 'challenge',
          label: "What's your biggest investment challenge?",
          type: 'select',
          options: ["Just getting started", "Building an emergency fund", "Saving for retirement", "Paying off debt first", "Other"],
        },
      ];
    case 'event':
      return [
        { id: 'name', label: 'Full name', type: 'text', placeholder: 'Jane Smith', required: true },
        { id: 'email', label: 'Email', type: 'email', placeholder: 'jane@example.com', required: true },
        { id: 'company', label: 'Company', type: 'text', placeholder: 'Acme Inc' },
        { id: 'attendees', label: '# of attendees', type: 'number', placeholder: '1' },
      ];
    case 'learn-more':
      return [
        { id: 'name', label: 'Full name', type: 'text', placeholder: 'Jane Smith', required: true },
        { id: 'email', label: 'Email', type: 'email', placeholder: 'jane@example.com', required: true },
        {
          id: 'savings-stage',
          label: 'Current savings stage',
          type: 'select',
          options: ["Just starting out", "Building a cushion", "Actively investing", "Planning for retirement"],
        },
        {
          id: 'contact-method',
          label: 'Preferred contact method',
          type: 'select',
          options: ["Email", "Phone", "Text", "No preference"],
        },
      ];
    default:
      return [
        { id: 'name', label: 'Your name', type: 'text', placeholder: 'Jane Smith', required: true },
        { id: 'email', label: 'Email', type: 'email', placeholder: 'jane@example.com', required: true },
      ];
  }
}

function renderFormFields(fields: FormField[]): string {
  return fields.map(f => {
    const req = f.required ? '<span style="color:#F5A623">*</span>' : '';
    if (f.type === 'select') {
      const opts = (f.options ?? []).map(o => `<option value="${o}">${o}</option>`).join('');
      return `
        <div style="display:flex;flex-direction:column;gap:6px">
          <label style="font-size:14px;font-weight:600;color:#0F2D5A">${f.label} ${req}</label>
          <select style="padding:10px 14px;border:1px solid #d0d8e4;border-radius:6px;font-size:15px;color:#0F2D5A;background:#fff;appearance:none">
            <option value="">Select…</option>${opts}
          </select>
        </div>`;
    }
    return `
      <div style="display:flex;flex-direction:column;gap:6px">
        <label style="font-size:14px;font-weight:600;color:#0F2D5A">${f.label} ${req}</label>
        <input type="${f.type}" placeholder="${f.placeholder ?? ''}" style="padding:10px 14px;border:1px solid #d0d8e4;border-radius:6px;font-size:15px;color:#0F2D5A" />
      </div>`;
  }).join('');
}

function formSection(fields: FormField[]): string {
  return `
  <section style="background:#f4f7fb;padding:60px 20px">
    <div style="max-width:480px;margin:0 auto">
      <h2 style="font-size:26px;font-weight:800;color:#0F2D5A;margin:0 0 8px">Get started today</h2>
      <p style="font-size:16px;color:#3d5a80;margin:0 0 28px">Fill out the form and we'll be in touch shortly.</p>
      <form style="display:flex;flex-direction:column;gap:18px" onsubmit="return false">
        ${renderFormFields(fields)}
        <button type="submit" style="margin-top:8px;background:#F5A623;color:#fff;border:none;border-radius:8px;padding:14px 28px;font-size:16px;font-weight:700;cursor:pointer">Submit</button>
      </form>
    </div>
  </section>`;
}

function headlineFromGoal(goal: string): string {
  if (!goal || goal.trim().length < 4) return 'The smarter path to financial freedom';
  const clean = goal.trim().replace(/[.!?]+$/, '');
  // If it's a short phrase, use it directly capitalised
  if (clean.length < 60) {
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  return 'The smarter path to financial freedom';
}

function subheadlineFromGoal(goal: string): string {
  if (!goal || goal.trim().length < 4) {
    return 'FinPath AI gives beginning and mid-life investors the tools they need — without the complexity or the high fees.';
  }
  return 'FinPath AI gives beginning and mid-life investors the tools they need — without the complexity or the high fees.';
}

const clickEditScript = `
<script>
(function() {
  var highlighted = null;
  document.addEventListener('mouseover', function(e) {
    var t = e.target;
    if (t === document.body || t === document.documentElement) return;
    if (highlighted && highlighted !== t) {
      highlighted.style.outline = '';
      highlighted.style.outlineOffset = '';
    }
    t.style.outline = '2px solid #4A90E2';
    t.style.outlineOffset = '2px';
    highlighted = t;
  });
  document.addEventListener('mouseout', function(e) {
    var t = e.target;
    if (t === highlighted) {
      t.style.outline = '';
      t.style.outlineOffset = '';
      highlighted = null;
    }
  });
  document.addEventListener('click', function(e) {
    e.preventDefault();
    var t = e.target;
    if (t === document.body || t === document.documentElement) return;
    var rect = t.getBoundingClientRect();
    window.parent.postMessage({
      type: 'element-click',
      tagName: t.tagName,
      outerHTML: t.outerHTML,
      innerText: t.innerText,
      rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
    }, '*');
  });
})();
</script>`;

export function generateLandingPageHtml(
  answers: { goal: string; cta: string; kpi: string; embedForm: boolean },
  layout: 'A' | 'B' | 'C',
  formFields: FormField[]
): string {
  const headline = headlineFromGoal(answers.goal);
  const subheadline = subheadlineFromGoal(answers.goal);
  const ctaText = answers.cta && answers.cta.trim().length > 1 ? answers.cta.trim() : 'Start my free trial';
  const form = answers.embedForm ? formSection(formFields) : '';

  const commonHead = `
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Inter',sans-serif;color:#0F2D5A;background:#fff}
    a{color:inherit;text-decoration:none}
    .cta-btn{display:inline-block;background:#F5A623;color:#fff;border:none;border-radius:8px;padding:16px 32px;font-size:17px;font-weight:700;cursor:pointer;transition:opacity .15s}
    .cta-btn:hover{opacity:.88}
  </style>`;

  const footer = `
  <footer style="background:#0F2D5A;color:rgba(255,255,255,0.7);text-align:center;padding:28px 20px;font-size:13px">
    FinPath AI · Trusted by investors who are just getting started
  </footer>`;

  let body = '';

  if (layout === 'A') {
    body = `
  <section style="background:linear-gradient(135deg,#0F2D5A 0%,#1a4a8a 100%);color:#fff;padding:100px 20px 80px;text-align:center">
    <div style="max-width:680px;margin:0 auto">
      <div style="display:inline-block;background:rgba(245,166,35,0.15);color:#F5A623;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:6px 14px;border-radius:20px;margin-bottom:24px">FinPath AI Advisor</div>
      <h1 style="font-size:clamp(32px,5vw,52px);font-weight:800;line-height:1.15;margin-bottom:20px">${headline}</h1>
      <p style="font-size:18px;line-height:1.6;opacity:.85;margin-bottom:40px;max-width:560px;margin-left:auto;margin-right:auto">${subheadline}</p>
      <button class="cta-btn" style="font-size:18px;padding:18px 40px">${ctaText}</button>
    </div>
  </section>
  ${form}
  ${footer}`;
  } else if (layout === 'B') {
    body = `
  <section style="background:linear-gradient(135deg,#0F2D5A 0%,#1a4a8a 100%);color:#fff;padding:80px 20px 60px;text-align:center">
    <div style="max-width:720px;margin:0 auto">
      <h1 style="font-size:clamp(28px,4vw,48px);font-weight:800;line-height:1.2;margin-bottom:16px">${headline}</h1>
      <p style="font-size:17px;line-height:1.6;opacity:.85;margin-bottom:36px">${subheadline}</p>
      <button class="cta-btn">${ctaText}</button>
    </div>
  </section>
  <section style="padding:70px 20px;background:#fff">
    <div style="max-width:900px;margin:0 auto">
      <h2 style="text-align:center;font-size:28px;font-weight:800;margin-bottom:48px;color:#0F2D5A">Everything you need to invest smarter</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:32px">
        <div style="padding:28px;border:1px solid #e4ecf5;border-radius:12px;text-align:center">
          <div style="font-size:36px;margin-bottom:16px">🤖</div>
          <h3 style="font-size:18px;font-weight:700;margin-bottom:10px;color:#0F2D5A">AI-Powered Advice</h3>
          <p style="font-size:14px;color:#3d5a80;line-height:1.6">Get personalised recommendations based on your goals, timeline, and risk tolerance.</p>
        </div>
        <div style="padding:28px;border:1px solid #e4ecf5;border-radius:12px;text-align:center">
          <div style="font-size:36px;margin-bottom:16px">💰</div>
          <h3 style="font-size:18px;font-weight:700;margin-bottom:10px;color:#0F2D5A">No Hidden Fees</h3>
          <p style="font-size:14px;color:#3d5a80;line-height:1.6">Transparent pricing so you keep more of what you earn. No commissions, no surprises.</p>
        </div>
        <div style="padding:28px;border:1px solid #e4ecf5;border-radius:12px;text-align:center">
          <div style="font-size:36px;margin-bottom:16px">📈</div>
          <h3 style="font-size:18px;font-weight:700;margin-bottom:10px;color:#0F2D5A">Real Results</h3>
          <p style="font-size:14px;color:#3d5a80;line-height:1.6">Clients see an average of 18% better returns in year one compared to going it alone.</p>
        </div>
      </div>
    </div>
  </section>
  <section style="background:#0F2D5A;padding:60px 20px;text-align:center">
    <div style="max-width:560px;margin:0 auto">
      <h2 style="font-size:28px;font-weight:800;color:#fff;margin-bottom:16px">Ready to take control?</h2>
      <p style="font-size:16px;color:rgba(255,255,255,0.8);margin-bottom:32px">Join thousands of investors who found their smarter path with FinPath AI.</p>
      <button class="cta-btn">${ctaText}</button>
    </div>
  </section>
  ${form}
  ${footer}`;
  } else {
    body = `
  <section style="background:#0F2D5A;color:#fff;padding:80px 20px 60px;text-align:center">
    <div style="max-width:640px;margin:0 auto">
      <h1 style="font-size:clamp(28px,4vw,46px);font-weight:800;line-height:1.2;margin-bottom:16px">${headline}</h1>
      <p style="font-size:17px;line-height:1.6;opacity:.85">${subheadline}</p>
    </div>
  </section>
  <section style="padding:70px 20px;max-width:680px;margin:0 auto">
    <p style="font-size:18px;line-height:1.8;color:#1e3a5f;margin-bottom:24px">When Carmen launched FinPath AI, she had one goal: make smart investing accessible to people who felt left behind by traditional finance. Today, thousands of investors use FinPath AI to build wealth — without the jargon, without the high minimums, and without the hidden fees.</p>
    <p style="font-size:18px;line-height:1.8;color:#1e3a5f">Our AI Advisor meets you where you are — whether you're just starting to save or preparing for the next chapter — and gives you a personalised plan that actually fits your life.</p>
  </section>
  <section style="background:#f4f7fb;padding:50px 20px">
    <div style="max-width:680px;margin:0 auto">
      <h2 style="font-size:22px;font-weight:800;color:#0F2D5A;margin-bottom:32px;text-align:center">What our investors say</h2>
      <div style="display:flex;flex-direction:column;gap:20px">
        <blockquote style="background:#fff;border-left:4px solid #F5A623;padding:20px 24px;border-radius:8px">
          <p style="font-size:15px;line-height:1.7;color:#1e3a5f;margin-bottom:10px">"I always felt overwhelmed by investing. FinPath AI explained everything in plain English and I started my first portfolio in under 20 minutes."</p>
          <footer style="font-size:13px;font-weight:700;color:#0F2D5A">— Priya N., Teacher</footer>
        </blockquote>
        <blockquote style="background:#fff;border-left:4px solid #F5A623;padding:20px 24px;border-radius:8px">
          <p style="font-size:15px;line-height:1.7;color:#1e3a5f;margin-bottom:10px">"I'm 45 and just started thinking seriously about retirement. FinPath AI gave me a realistic plan without making me feel behind."</p>
          <footer style="font-size:13px;font-weight:700;color:#0F2D5A">— James O., Contractor</footer>
        </blockquote>
      </div>
    </div>
  </section>
  <section style="padding:70px 20px;text-align:center">
    <div style="max-width:540px;margin:0 auto">
      <h2 style="font-size:28px;font-weight:800;color:#0F2D5A;margin-bottom:16px">Your smarter path starts here</h2>
      <p style="font-size:16px;color:#3d5a80;margin-bottom:32px">Join the growing community of investors who chose clarity over complexity.</p>
      <button class="cta-btn" style="font-size:18px;padding:18px 40px">${ctaText}</button>
    </div>
  </section>
  ${form}
  ${footer}`;
  }

  return `<!DOCTYPE html><html lang="en"><head>${commonHead}</head><body>${body}${clickEditScript}</body></html>`;
}

export function generateEmailHtml(
  publishedUrl: string,
  cta: string
): string {
  const ctaText = cta && cta.trim().length > 1 ? cta.trim() : 'Start my free trial';
  return `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>body{font-family:'Inter',sans-serif;background:#f4f7fb;margin:0;padding:0}</style>
</head><body>${clickEditScript}
  <div style="max-width:600px;margin:0 auto;background:#fff">
    <!-- Header -->
    <div style="background:#0F2D5A;padding:28px 32px;display:flex;align-items:center;gap:12px">
      <div style="width:36px;height:36px;background:#F5A623;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;color:#0F2D5A">F</div>
      <span style="font-size:18px;font-weight:800;color:#fff">FinPath AI</span>
    </div>
    <!-- Body -->
    <div style="padding:36px 32px">
      <h1 style="font-size:24px;font-weight:800;color:#0F2D5A;margin:0 0 16px">You deserve a smarter path to financial freedom 🌟</h1>
      <p style="font-size:15px;line-height:1.7;color:#1e3a5f;margin:0 0 20px">Hi there,</p>
      <p style="font-size:15px;line-height:1.7;color:#1e3a5f;margin:0 0 20px">I wanted to reach out personally because I think FinPath AI's new AI Advisor could genuinely change the way you think about investing — especially if you've ever felt like the financial world wasn't designed for you.</p>
      <p style="font-size:15px;font-weight:700;color:#0F2D5A;margin:0 0 12px">Here's what you get when you try it:</p>
      <ul style="font-size:15px;line-height:1.8;color:#1e3a5f;padding-left:20px;margin:0 0 24px">
        <li>A personalised investment plan built around your goals and timeline</li>
        <li>AI-powered recommendations with no jargon and no hidden fees</li>
        <li>Progress tracking that keeps you motivated — even when markets move</li>
      </ul>
      <!-- CTA -->
      <div style="text-align:center;margin:32px 0">
        <a href="${publishedUrl}" style="display:inline-block;background:#F5A623;color:#fff;border-radius:8px;padding:16px 36px;font-size:16px;font-weight:700;text-decoration:none">${ctaText}</a>
      </div>
      <p style="font-size:15px;line-height:1.7;color:#1e3a5f;margin:0 0 8px">Looking forward to helping you build something you're proud of.</p>
      <p style="font-size:15px;line-height:1.7;color:#1e3a5f;margin:0">Warmly,<br /><strong>Carmen Reyes</strong><br />Sales &amp; Marketing Ops, FinPath AI</p>
    </div>
    <!-- Footer -->
    <div style="background:#f4f7fb;padding:20px 32px;text-align:center;font-size:12px;color:#7a8aa0">
      FinPath AI · <a href="#" style="color:#7a8aa0">Unsubscribe</a>
    </div>
  </div>
</body></html>`;
}
