/**
 * Default Email Templates for Knowith Capital
 * 10 professionally designed, email-client-compatible HTML templates
 */

import { SITE_URL } from '@/lib/site';

export interface DefaultTemplate {
  name: string;
  description: string;
  category: string;
  subject: string;
  htmlContent: string;
}

const baseStyle = `
  body { margin: 0; padding: 0; background-color: #f4f4f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; }
  .email-wrapper { width: 100%; background-color: #f4f4f7; padding: 40px 0; }
  .email-container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .header { background: linear-gradient(135deg, #1e3a5f 0%, #0f2b4a 100%); padding: 32px 40px; text-align: center; }
  .header h1 { color: #ffffff; font-size: 24px; margin: 0; font-weight: 700; }
  .header .subtitle { color: #c5a55a; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; margin-top: 8px; }
  .content { padding: 40px; color: #374151; font-size: 15px; line-height: 1.7; }
  .content h2 { color: #1e3a5f; font-size: 20px; margin-top: 0; }
  .content p { margin: 0 0 16px; }
  .cta-btn { display: inline-block; background: linear-gradient(135deg, #c5a55a 0%, #b8963e 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; font-size: 15px; margin: 16px 0; }
  .divider { height: 1px; background: #e5e7eb; margin: 24px 0; }
  .footer { background: #1e3a5f; padding: 24px 40px; text-align: center; color: #9ca3af; font-size: 12px; line-height: 1.6; }
  .footer a { color: #c5a55a; text-decoration: none; }
  .metric-box { display: inline-block; text-align: center; padding: 16px 24px; background: #f9fafb; border-radius: 8px; margin: 8px; min-width: 120px; }
  .metric-value { font-size: 28px; font-weight: 700; color: #1e3a5f; }
  .metric-label { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; }
`;

const footer = `
  <div style="background: #1e3a5f; padding: 24px 40px; text-align: center; color: #9ca3af; font-size: 12px; line-height: 1.6;">
    <p style="margin: 0 0 8px;">Knowith Capital | Premium Wealth Intelligence</p>
    <p style="margin: 0 0 8px;">{{companyAddress}}</p>
    <p style="margin: 0;">
      <a href="{{unsubscribe}}" style="color: #c5a55a; text-decoration: none;">Unsubscribe</a> &nbsp;|&nbsp;
      <a href="{{viewInBrowser}}" style="color: #c5a55a; text-decoration: none;">View in Browser</a> &nbsp;|&nbsp;
      <a href="mailto:{{supportEmail}}" style="color: #c5a55a; text-decoration: none;">Contact Support</a>
    </p>
    <p style="margin: 8px 0 0; color: #6b7280;">© {{currentYear}} Knowith Capital. All rights reserved.</p>
  </div>
`;

// Letters that talk about investing carry the same notice as the website
const riskNote = `
  <div style="padding: 16px 40px; background: #f9fafb; color: #6b7280; font-size: 12px; line-height: 1.6; text-align: center;">
    Knowith Capital is an AMFI registered mutual fund distributor. Mutual fund investments are subject to market risks. Read all scheme related documents carefully. This email is general information, not investment or tax advice.
  </div>
`;

// Logo strip at the top of every default template (an absolute address, since email clients cannot read relative ones)
const logoBand = `
  <div style="background: #0f2b4a; padding: 20px 40px; text-align: center;">
    <img src="${SITE_URL}/images/brand/logo-horizontal-dark.png" alt="Knowith Capital" width="180" style="display: inline-block; width: 180px; max-width: 100%; height: auto;" />
  </div>
`;

function wrap(content: string, opts = { riskNote: true }): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><style>${baseStyle}</style></head>
<body>
<div style="width: 100%; background-color: #f4f4f7; padding: 40px 0;">
<div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
${logoBand}
${content}
${opts.riskNote ? riskNote : ''}
${footer}
</div>
</div>
</body>
</html>`;
}

/** Coloured title area. The plain background colour is for inboxes that ignore gradients, such as Outlook. */
const hero = (small: string, title: string) => `
      <div style="background-color: #0f2b4a; background-image: linear-gradient(135deg, #1e3a5f 0%, #0f2b4a 100%); padding: 40px; text-align: center;">
        <p style="color: #c5a55a; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 8px;">${small}</p>
        <h1 style="color: #ffffff; font-size: 26px; line-height: 1.3; margin: 0;">${title}</h1>
      </div>`;

const button = (text: string, href: string) => `
        <div style="text-align: center; margin: 32px 0;">
          <a href="${href}" style="display: inline-block; background-color: #c5a55a; color: #0f2b4a; text-decoration: none; padding: 14px 40px; border-radius: 6px; font-weight: 600; font-size: 15px;">${text}</a>
        </div>`;

const link = (text: string, path: string) => `<a href="${SITE_URL}${path}" style="color: #8a6522; font-weight: 600;">${text}</a>`;

/** A heading with a sentence or two under it. */
const part = (title: string, text: string) => `
        <h3 style="color: #1e3a5f; font-size: 17px; margin: 24px 0 6px;">${title}</h3>
        <p style="margin: 0 0 16px;">${text}</p>`;

const letter = (body: string) => `
      <div style="padding: 40px; color: #374151; font-size: 15px; line-height: 1.7;">
        <h2 style="color: #1e3a5f; font-size: 20px; margin-top: 0;">Dear {{firstName}},</h2>${body}
        <p style="margin: 24px 0 0;">Warm regards,<br><strong>The Knowith Capital Team</strong></p>
      </div>`;

/** Opens the reader's email app with a reply to us, so sign-ups need no separate system. */
const replyLink = (subject: string) => `mailto:{{supportEmail}}?subject=${encodeURIComponent(subject)}`;

const details = (rows: [string, string][]) => `
        <div style="background: #f9fafb; padding: 20px 24px; border-radius: 8px; border-left: 4px solid #c5a55a; margin: 24px 0;">
${rows.map(([label, text]) => `          <p style="margin: 4px 0;"><strong style="color: #1e3a5f;">${label}:</strong> ${text}</p>`).join('\n')}
        </div>`;

// Every sentence below must be true of the website and the firm without editing. Only the event and
// webinar letters have [Add ...] gaps, and the site refuses to send those until they are filled in.
export const defaultTemplates: DefaultTemplate[] = [
  {
    name: 'Welcome Email',
    description: 'Welcome new clients to Knowith Capital',
    category: 'Welcome',
    subject: 'Welcome to Knowith Capital, {{firstName}}',
    htmlContent: wrap(`${hero('Knowith Capital', 'Welcome')}${letter(`
        <p>Thank you for choosing Knowith Capital. We are glad to have you with us.</p>
        <p>Our website is a good place to start:</p>
        ${part('Client area', `Sign in with your email address and a 6-digit code. There is no password to remember. You will find research tools there, and your portfolio report once we have added it.`)}${part('Markets', `Compare mutual funds and ETFs, and see how stock markets around the world are doing, on our ${link('Markets page', '/market-concentration')}.`)}${part('Calculators', `Plan a SIP, a loan or your retirement with our free ${link('calculators', '/calculators')}.`)}${button('Sign in to your client area', `${SITE_URL}/login`)}
        <p>Have a question? Just reply to this email.</p>`)}
    `),
  },
  {
    name: 'Newsletter',
    description: 'Regular newsletter that points to the website',
    category: 'Newsletter',
    subject: 'Knowith Capital newsletter, {{currentDate}}',
    htmlContent: wrap(`${hero('{{currentDate}}', 'Knowith Capital Newsletter')}${letter(`
        <p>Here is what you can read and use on our website.</p>
        ${part('Articles and reports', `Our newest articles, research reports and infographics are always at the top of the ${link('Insights page', '/insights')}.`)}${part('Company results', `The ${link('Quarterly Results Tracker', '/insights/quarterly-results')} shows how companies did in their latest results.`)}${part('Mutual funds and ETFs', `See returns, risk and costs side by side on the ${link('Markets page', '/market-concentration')}.`)}${button('Read the latest insights', `${SITE_URL}/insights`)}
        <p>Is there a topic you would like us to write about? Reply to this email and tell us.</p>`)}
    `),
  },
  {
    name: 'Investment Update',
    description: 'Friendly check-in that invites clients to review their plan',
    category: 'Investment',
    subject: 'Is your investment plan still right for you, {{firstName}}?',
    htmlContent: wrap(`${hero('Investment update', 'Time for a quick check')}${letter(`
        <p>Life changes, and an investment plan should keep up with it. Here are four simple questions to ask yourself:</p>
        <ul style="padding-left: 20px; margin: 0 0 16px;">
          <li style="margin-bottom: 8px;">Have my goals changed, such as a home, a child&rsquo;s education or retirement?</li>
          <li style="margin-bottom: 8px;">Has my income changed, and should my SIP change with it?</li>
          <li style="margin-bottom: 8px;">Do I have enough savings set aside for an emergency?</li>
          <li style="margin-bottom: 8px;">Am I still comfortable with the ups and downs of my investments?</li>
        </ul>
        <p>If you are not sure about any of these, let us go through them together.</p>${button('Talk to us', `${SITE_URL}/contact`)}
        <p>You can also reply to this email with a time that suits you.</p>`)}
    `),
  },
  {
    name: 'Market Intelligence',
    description: 'Invites readers to the live Markets page',
    category: 'Market',
    subject: 'Markets at a glance, {{currentDate}}',
    htmlContent: wrap(`${hero('{{currentDate}}', 'Markets at a glance')}${letter(`
        <p>Our Markets page is updated every morning. This is what you can see there today:</p>
        ${part('Around the world', `The size of the stock market in 20 countries, its return over one year, and how much of it is held by its largest companies.`)}${part('Mutual funds in India', `Returns from 1 month to 10 years, SIP returns, risk and charges, for every regular growth plan in the category you choose.`)}${part('ETFs in India', `The same details for equity, gold, silver, debt and international ETFs.`)}${button('See the markets today', `${SITE_URL}/market-concentration`)}
        <p>Would you like help understanding what you see? Reply to this email and we will explain it.</p>`)}
    `),
  },
  {
    name: 'Portfolio Review',
    description: 'Send after uploading reports in Admin, Portfolio Reports',
    category: 'Portfolio',
    subject: 'Your portfolio report is ready, {{firstName}}',
    htmlContent: wrap(`${hero('Your portfolio', 'Your report is ready')}${letter(`
        <p>Your latest portfolio report is ready in your private client area. Other clients cannot see it.</p>
        <p><strong>How to open it:</strong></p>
        <ol style="padding-left: 20px; margin: 0 0 16px;">
          <li style="margin-bottom: 8px;">Click the button below.</li>
          <li style="margin-bottom: 8px;">Choose <strong>Your portfolio</strong> and type this email address: {{email}}</li>
          <li style="margin-bottom: 8px;">We will email you a 6-digit code. Type it on the website.</li>
        </ol>${button('Open my report', `${SITE_URL}/login`)}
        <p>Please do not share the code with anyone. If anything in the report is not clear, reply to this email and we will go through it with you.</p>`)}
    `),
  },
  {
    name: 'Tax Planning Reminder',
    description: 'Reminder before the 31 March deadline',
    category: 'Tax',
    subject: 'Tax planning reminder: 31 March is the last date',
    htmlContent: wrap(`${hero('Before 31 March', 'Tax planning reminder')}${letter(`
        <p>The tax year ends on <strong>31 March</strong>. If you use the <strong>old tax regime</strong>, investments and payments must be made by then to count for this year. Here is a short checklist:</p>
        <ul style="padding-left: 20px; margin: 0 0 16px;">
          <li style="margin-bottom: 10px;"><strong>Tax-saving investments:</strong> ELSS, PPF, EPF and life insurance, up to ₹1.5 lakh in total. This was Section 80C, and is Section 123 in the new Income Tax Act.</li>
          <li style="margin-bottom: 10px;"><strong>Health insurance:</strong> premiums for yourself and your family. This was Section 80D, and is now Section 126.</li>
          <li style="margin-bottom: 10px;"><strong>Old or new regime:</strong> most of these deductions are not available in the new regime. Compare both before you invest only to save tax.</li>
        </ul>
        <p>Please do not wait for the last week. Payments can take a few days to go through.</p>${button('Plan it with us', `${SITE_URL}/contact`)}
        <p>Please check with your tax advisor what applies to you.</p>`)}
    `),
  },
  {
    name: 'Event Invitation',
    description: 'Invitation to an event. Fill in the name, date and place',
    category: 'Event',
    subject: 'You are invited: an event by Knowith Capital',
    htmlContent: wrap(`${hero('You are invited', 'Join us at our next event')}${letter(`
        <p>We would be happy to have you with us at our next event for investors.</p>
        ${details([['Event', '[Add event name]'], ['Date and time', '[Add date and time]'], ['Place', '[Add place]']])}
        <p>Come with your questions. Our team will be there to meet you.</p>${button('Yes, I will come', replyLink('I will come to the event'))}
        <p>The button opens an email to us. Just press send, and tell us if you are bringing someone.</p>`)}
    `),
  },
  {
    name: 'Webinar',
    description: 'Invitation to a free online session. Fill in the topic, date and joining link',
    category: 'Webinar',
    subject: 'You are invited: a free webinar by Knowith Capital',
    htmlContent: wrap(`${hero('Free webinar', 'Learn with us online')}${letter(`
        <p>Join us for a free online session. You can take part from home, on your phone or computer.</p>
        ${details([['Topic', '[Add topic]'], ['Date and time', '[Add date and time]'], ['Speaker', '[Add speaker]']])}
        <p>There will be time for your questions at the end.</p>${button('Save my place', replyLink('Please save my place in the webinar'))}
        <p>The button opens an email to us. Just press send, and we will reply with the link to join.</p>`)}
    `),
  },
  {
    name: 'Festival Greeting',
    description: 'Festival and holiday greetings to clients',
    category: 'Greeting',
    subject: 'Season\'s Greetings from Knowith Capital 🎉',
    htmlContent: wrap(`
      <div style="background: linear-gradient(135deg, #1e3a5f 0%, #0f2b4a 100%); padding: 48px 40px; text-align: center;">
        <p style="font-size: 48px; margin: 0;">🎉</p>
        <h1 style="color: #ffffff; font-size: 28px; margin: 12px 0 0;">Season's Greetings</h1>
        <p style="color: #c5a55a; font-size: 14px; margin-top: 8px;">From all of us at Knowith Capital</p>
      </div>
      <div style="padding: 40px; color: #374151; font-size: 15px; line-height: 1.7; text-align: center;">
        <h2 style="color: #1e3a5f; margin-top: 0;">Dear {{firstName}},</h2>
        <p>Wishing you and your family a joyous and prosperous season.</p>
        <p>Thank you for your continued trust in Knowith Capital. We look forward to helping you achieve your financial goals in the year ahead.</p>
        <div style="height: 1px; background: #e5e7eb; margin: 32px 0;"></div>
        <p style="color: #6b7280; font-size: 14px;">Here's to a prosperous {{currentYear}}!</p>
        <p style="margin-top: 24px;"><strong>The Knowith Capital Team</strong></p>
      </div>
    `, { riskNote: false }),
  },
  {
    name: 'Product Launch',
    description: 'Announces the new website. Change the words to announce something else',
    category: 'Product',
    subject: 'Our new website is ready for you',
    htmlContent: wrap(`${hero('Now online', 'Our new website is here')}${letter(`
        <p>We have built a new website to make investing easier to understand. Here is what you will find:</p>
        ${part('Markets', `Mutual funds, ETFs and 20 stock markets around the world, on ${link('one page', '/market-concentration')}.`)}${part('Calculators', `Free ${link('calculators', '/calculators')} for SIPs, loans, regular withdrawals and early retirement.`)}${part('Insights', `${link('Articles, reports and infographics', '/insights')} from our team.`)}${part('Your client area', `Research tools and your portfolio report, after you ${link('sign in', '/login')} with your email address.`)}${button('Visit the website', SITE_URL)}
        <p>Tell us what you think. Just reply to this email.</p>`)}
    `),
  },
];
