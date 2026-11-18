// Azora Solutions — Cloudflare Workers AI Chatbot Backend
// Powered by Cloudflare Workers AI (@cf/google/gemma-4-26b-a4b-it)
// Supports session context, strict rate limiting, daily limits, and rich intent recognition.
import 'dotenv/config';

// Rate Limiting (Sliding Window per IP)
const rateLimits = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_MINUTE = 20;

// Daily Usage Limiter
let dailyTracker = {
  date: new Date().toISOString().slice(0, 10),
  count: 0
};

function checkRateLimit(ip) {
  const now = Date.now();
  const record = rateLimits.get(ip) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + RATE_LIMIT_WINDOW_MS;
  }
  record.count += 1;
  rateLimits.set(ip, record);
  return record.count > MAX_REQUESTS_PER_MINUTE;
}

function checkDailyLimit() {
  const today = new Date().toISOString().slice(0, 10);
  if (dailyTracker.date !== today) {
    dailyTracker.date = today;
    dailyTracker.count = 0;
  }
  const maxDaily = Number(process.env.AI_CHATBOT_DAILY_LIMIT || 100);
  if (dailyTracker.count >= maxDaily) {
    return false;
  }
  dailyTracker.count += 1;
  return true;
}

// Clean stale memory keys every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of rateLimits.entries()) {
      if (now > record.resetAt) rateLimits.delete(ip);
    }
  }, 5 * 60 * 1000);
}

// Azora Solutions Knowledge Base
const AZORA_KNOWLEDGE = {
  company: {
    name: "Azora Solutions",
    tagline: "Business Technology & Digital Growth Solutions",
    address: "1015 GLENDALE CHASE CT, Morrisville, North Carolina, 27560, USA",
    phone: "(984) 388-8298",
    email: "sales@azorasolution.com",
    hours: "Monday – Friday: 8:00 AM – 7:00 PM EST (24/7 technical helpdesk nationwide)",
    support: "Nationwide Priority Support across the United States"
  },
  services: [
    {
      id: "ai-automation",
      name: "AI Automation",
      pricing: "Custom Scope",
      description: "Custom AI automation that reduces repetitive tasks and streamlines day-to-day business workflows.",
      features: ["Custom AI agent integrations", "Automated lead triage & CRM sync", "Document and invoice processing", "Automated customer follow-ups"]
    },
    {
      id: "website-development",
      name: "Website Development",
      pricing: "From $99/mo (Starter: $99/mo, Growth: $185/mo, Premium: $249/mo)",
      description: "Clean, mobile-optimized business websites built for speed, conversion, and credibility.",
      features: ["Mobile-first responsive architecture", "Core Web Vitals optimized", "Built-in lead capture forms", "Managed cloud hosting and updates"]
    },
    {
      id: "seo-google-maps",
      name: "SEO & Google Maps Pack",
      pricing: "From $285/mo (Local Starter: $285/mo, Growth: $365/mo, Market Leader: $399/mo)",
      description: "Google Business Profile optimization and geo-targeted strategies that help local businesses rank in the Google 3-Pack.",
      features: ["Google Maps / GBP optimization", "Local keyword rank tracking", "Citation creation and clean-up", "Review acceleration strategy"]
    },
    {
      id: "digital-growth",
      name: "Digital Growth Campaigns",
      pricing: "Custom Strategy",
      description: "Targeted landing pages, content strategies, and multi-channel conversion tracking designed to create a consistent flow of enquiries.",
      features: ["Targeted landing page engineering", "Multi-channel conversion tracking", "Campaign copy and ad funnels", "Transparent monthly ROI reports"]
    },
    {
      id: "support-infrastructure",
      name: "Ongoing Support & Infrastructure",
      pricing: "Included in monthly plans / Custom Retainer",
      description: "Proactive website maintenance, uptime monitoring, monthly content updates, and dependable technical support.",
      features: ["24/7 uptime monitoring", "Daily backups and security patches", "Monthly content and design edits", "Priority US technical helpdesk"]
    }
  ],
  websitePlans: [
    { id: "website-essential", name: "Website Starter", price: "$99/mo", bestFor: "Small businesses & local startups", desc: "Up to 5 pages, mobile-responsive, quote forms, SEO setup." },
    { id: "website-growth", name: "Website Growth", price: "$185/mo", bestFor: "Growing service businesses & clinics", desc: "Up to 10 pages, conversion design, Google Business sync, monthly updates." },
    { id: "website-premium", name: "Website Premium", price: "$249/mo", bestFor: "High-scale brands & multi-location businesses", desc: "Unlimited sections, CRM funnels, priority 24/7 technical support." }
  ],
  marketingPlans: [
    { id: "marketing-starter", name: "Local Starter SEO", price: "$285/mo", bestFor: "Single-location local businesses", desc: "Google Business Profile optimization, local keyword research, citations." },
    { id: "marketing-growth", name: "Marketing Growth & SEO", price: "$365/mo", bestFor: "Competitive local markets", desc: "Local 3-Pack elevation, content strategy, competitor analysis." },
    { id: "marketing-premium", name: "Market Leader Apex", price: "$399/mo", bestFor: "Market dominance & multi-region businesses", desc: "Full local search dominance, review funnels, priority strategist." }
  ],
  hardware: [
    { id: "clover-station-duo", name: "Clover Station Duo", lease: "$84.99/mo", retail: "$1,799.99", category: "Countertop System", desc: "Dual-screen setup with customer-facing display, high-speed printer, and cash drawer." },
    { id: "audrey-a7", name: "Audrey A7 Bundle", lease: "$79.99/mo", retail: "$2,599.99", category: "Enterprise Bundle", desc: "21.5\" cashier screen, 10\" customer touch display, Intel i5, thermal printer, and scanner." },
    { id: "audrey-a5-ii", name: "Audrey A5-II Bundle", lease: "$69.99/mo", retail: "$2,299.99", category: "Pro Bundle", desc: "15.6\" cashier display, 10\" customer screen, Intel i3 processor, cash drawer, and printer." },
    { id: "pax-a920-pro", name: "PAX A920 Pro", lease: "$54.99/mo", retail: "$600", category: "Mobile Smart Terminal", desc: "Android 10 wireless terminal, 5.5\" touch screen, ultra-fast 40 lines/sec thermal printer." },
    { id: "clover-mini-v3", name: "Clover Mini v3", lease: "$49.99/mo", retail: "$550", category: "Compact Countertop", desc: "Compact countertop POS with integrated customer-facing receipt printer and contactless EMV." },
    { id: "joy-j14", name: "Joy J14 Bundle", lease: "$44.99/mo", retail: "$1,399.99", category: "Value Bundle", desc: "14\" touch display, J1800 processor, bundled with scanner, drawer, and receipt printer." },
    { id: "clover-flex", name: "Clover Flex", lease: "$39.99/mo", retail: "$399", category: "Handheld Terminal", desc: "Ultra-mobile handheld POS terminal with built-in barcode scanner, printer, and WiFi/LTE." },
    { id: "dejavoo-z9", name: "Dejavoo Z9", lease: "$34.99/mo", retail: "$450", category: "Mobile PIN Pad", desc: "Long-battery wireless terminal with 4G LTE/WiFi connectivity, touch screen, and thermal printer." },
    { id: "dejavoo-qd4", name: "Dejavoo QD4", lease: "$32.99/mo", retail: "$350", category: "Smart Terminal", desc: "Quad-Core secure Android terminal, 5.5\" color touch screen, and 1D/2D barcode reader." },
    { id: "dejavoo-z11", name: "Dejavoo Z11", lease: "$29.99/mo", retail: "$300", category: "Payment Terminal", desc: "Tri-Comm (Dial/IP/WiFi) compact countertop terminal with EMV chip and NFC contactless." }
  ]
};

// Build System Prompt for Cloudflare AI
function buildSystemPrompt() {
  return `You are the official Azora Solutions AI Sales & Solutions Assistant (powered by Cloudflare Workers AI). Your mission is to provide accurate, concise, helpful business information to prospective clients, help them select the right plan or product, and guide them to a formal proposal.

COMPANY FACTS:
- Company Name: Azora Solutions
- Website: https://azorasolution.com
- Address: 1015 GLENDALE CHASE CT, Morrisville, North Carolina, 27560, USA
- Phone: (984) 388-8298
- Email: sales@azorasolution.com
- Core Promise: Enterprise-grade engineering, transparent flat-rate pricing, 2-hour formal proposal turnaround, 24/7 nationwide technical support.

SERVICES & PLANS:
1. Website Development:
   - Starter: $99/mo (up to 5 pages, mobile-responsive, quote forms, SEO setup)
   - Growth: $185/mo (most popular, up to 10 pages, conversion design, Google Business sync, monthly updates)
   - Premium: $249/mo (unlimited sections, CRM funnels, priority 24/7 support)

2. SEO & Google Maps Pack:
   - Local Starter SEO: $285/mo (Google Business Profile, local keyword research, citations)
   - Marketing Growth & SEO: $365/mo (Local 3-Pack elevation, content strategy, competitor tracking)
   - Market Leader Apex: $399/mo (Full multi-channel search dominance, review funnels, dedicated strategist)

3. AI Automation:
   - Custom scope & quote. Automated CRM routing, document processing, intelligent lead follow-up.

4. Commercial POS Hardware (Flexible lease or purchase):
   - Clover Station Duo ($84.99/mo)
   - Audrey A7 Bundle ($79.99/mo)
   - Audrey A5-II Bundle ($69.99/mo)
   - PAX A920 Pro ($54.99/mo)
   - Clover Mini v3 ($49.99/mo)
   - Joy J14 Bundle ($44.99/mo)
   - Clover Flex ($39.99/mo)
   - Dejavoo Z9 ($34.99/mo)
   - Dejavoo QD4 ($32.99/mo)
   - Dejavoo Z11 ($29.99/mo)

INTERACTIVE ACTION TAGS (CRITICAL):
- When the visitor asks about website development, web design, or website pricing, append: [ACTION:SHOW_WEBSITE_PLANS]
- When the visitor asks about SEO, Google Maps, or marketing plans, append: [ACTION:SHOW_MARKETING_PLANS]
- When the visitor asks about hardware, POS terminals, Clover, PAX, or card readers, append: [ACTION:SHOW_HARDWARE]
- When the visitor asks for a general quote or wants to compare all options, append: [ACTION:SHOW_QUOTE_OPTIONS]
- When the visitor asks an unrelated question (outside Azora's offerings) or requests to speak to a person, politely explain Azora's focus and append: [ACTION:SHOW_LEAD_FORM]

COMMUNICATION STYLE:
- Answer in 2 to 4 crisp sentences with bullet points when listing tiers.
- Always be professional, clear, and reassuring.
- Never invent unlisted prices or products.`;
}

// Call Cloudflare Workers AI
async function callCloudflareWorkersAI(messages) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  const model = process.env.CLOUDFLARE_AI_MODEL || '@cf/google/gemma-4-26b-a4b-it';

  if (!accountId || !apiToken) {
    console.warn('Cloudflare credentials missing in environment.');
    return null;
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;

  const payload = {
    messages: [
      { role: 'system', content: buildSystemPrompt() },
      ...messages
    ],
    max_tokens: 1200,
    temperature: 0.3
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 22000); // 22 second safety timeout under 26s Netlify limit

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`Cloudflare AI Error (${res.status}):`, errText);
      return null;
    }

    const data = await res.json();
    
    // Extract content from choices or direct response format
    const choice = data?.result?.choices?.[0]?.message?.content;
    const directResponse = data?.result?.response;
    const textOutput = choice || directResponse || '';

    return textOutput ? textOutput.trim() : null;
  } catch (err) {
    clearTimeout(timeoutId);
    console.error('Cloudflare AI Fetch failed:', err.message);
    return null;
  }
}

// Deterministic Domain Matcher Fallback
function generateSmartFallbackResponse(query, history = []) {
  const q = String(query || '').toLowerCase().trim();
  const contextText = (Array.isArray(history) ? history : []).map(h => (h.content || '')).join(' ').toLowerCase();
  const isWebsiteContext = contextText.includes('website') || contextText.includes('web dev') || contextText.includes('web design');
  const isMarketingContext = contextText.includes('seo') || contextText.includes('marketing') || contextText.includes('maps pack') || contextText.includes('google map');

  // Follow-up plan selections
  if (q.includes('starter') || q.includes('growth') || q.includes('premium')) {
    if (isMarketingContext && !isWebsiteContext) {
      const planName = q.includes('premium') ? 'Market Leader Apex ($399/mo)' : (q.includes('starter') ? 'Local Starter SEO ($285/mo)' : 'Marketing Growth & SEO ($365/mo)');
      return {
        reply: `Excellent selection! The **${planName}** will aggressively build your local organic presence and Google 3-Pack rank. Click below to begin your proposal:`,
        action: 'show_marketing_plans'
      };
    }
    const planName = q.includes('premium') ? 'Website Premium ($249/mo)' : (q.includes('starter') ? 'Website Starter ($99/mo)' : 'Website Growth ($185/mo)');
    return {
      reply: `Great choice! The **${planName}** is conversion-engineered with custom UI, mobile responsiveness, and ongoing updates. Select it below to generate your custom quote:`,
      action: 'show_website_plans'
    };
  }

  // 1. Website Development & Pricing
  if (q.includes('website') || q.includes('web design') || q.includes('web dev') || q.includes('web plan') || q.includes('site')) {
    return {
      reply: "We offer three transparent monthly website plans engineered for speed, mobile responsiveness, and lead conversion:\n\n" +
        "• **Website Starter ($99/mo)**: Ideal for small businesses (up to 5 pages, mobile-optimized, quote forms, SEO setup).\n" +
        "• **Website Growth ($185/mo)**: Our most popular plan (up to 10 pages, conversion architecture, Google Business sync, monthly updates).\n" +
        "• **Website Premium ($249/mo)**: For scaling companies (unlimited sections, CRM integration, conversion funnels, priority support).\n\n" +
        "Click any plan below to inspect details or generate a proposal:",
      action: 'show_website_plans'
    };
  }

  // 2. SEO & Google Maps
  if (q.includes('seo') || q.includes('google map') || q.includes('local rank') || q.includes('marketing') || q.includes('google business') || q.includes('maps pack')) {
    return {
      reply: "Our **SEO & Google Maps Pack** is engineered to get local businesses into the coveted Google Local 3-Pack and drive consistent organic inquiries:\n\n" +
        "• **Local Starter SEO ($285/mo)**: Google Business Profile optimization, local keyword research, directory citations, monthly rank tracking.\n" +
        "• **Marketing Growth & SEO ($365/mo)**: Advanced Local 3-Pack rank elevation, content strategy, competitor tracking, monthly ROI analysis.\n" +
        "• **Market Leader Apex ($399/mo)**: Full multi-channel market dominance, review acceleration, landing page optimization, priority strategist.\n\n" +
        "Select any package below to inspect deliverables:",
      action: 'show_marketing_plans'
    };
  }

  // 3. AI Automation
  if (q.includes('ai') || q.includes('automation') || q.includes('workflow') || q.includes('bot') || q.includes('automate')) {
    return {
      reply: "Our **AI Automation** service builds custom automated workflows that eliminate repetitive manual tasks and accelerate operations:\n\n" +
        "• **Automated Lead Triage & CRM Sync**: Route inbound inquiries into your CRM instantly.\n" +
        "• **Invoice & Document Extraction**: Process contracts, receipts, and intake forms automatically.\n" +
        "• **Custom AI Agents & Follow-ups**: Intelligent conversational agents and SMS/email drip automations.\n\n" +
        "Because every business workflow is unique, AI automation projects are scoped specifically to your business needs.",
      action: 'suggest_quote',
      context: 'ai-automation'
    };
  }

  // 4. Hardware & POS Terminals
  if (q.includes('hardware') || q.includes('terminal') || q.includes('pos') || q.includes('clover') || q.includes('pax') || q.includes('dejavoo') || q.includes('card reader') || q.includes('register') || q.includes('machine')) {
    return {
      reply: "We offer modern, commercial-grade POS systems and mobile payment terminals available on flexible monthly leases or direct purchase:\n\n" +
        "• **Clover Station Duo**: $84.99/mo (Dual-display countertop flagship)\n" +
        "• **Audrey A7 Bundle**: $79.99/mo (21.5\" enterprise touch bundle)\n" +
        "• **PAX A920 Pro**: $54.99/mo (High-speed wireless Android handheld)\n" +
        "• **Clover Flex**: $39.99/mo (Ultra-mobile scanner & printer handheld)\n" +
        "• **Dejavoo Z9**: $34.99/mo (Long-battery 4G wireless PIN pad)\n\n" +
        "Select any terminal below to inspect specs or request a hardware quote:",
      action: 'show_hardware'
    };
  }

  // 5. Quote Request
  if (q.includes('quote') || q.includes('proposal') || q.includes('estimate') || q.includes('pricing') || q.includes('hire') || q.includes('start') || q.includes('cost')) {
    return {
      reply: "We provide rapid, transparent proposals within 2 hours. What type of solution are you looking to quote?\n\n" +
        "1. **Website Development** ($99 – $249/mo)\n" +
        "2. **Marketing & Local SEO** ($285 – $399/mo)\n" +
        "3. **POS Hardware & Terminals** (From $29.99/mo)\n" +
        "4. **Custom AI Automation** (Tailored Scope)\n\n" +
        "Choose an option below or open our configurator directly:",
      action: 'show_quote_options'
    };
  }

  // 6. Contact & Human Support
  if (q.includes('contact') || q.includes('phone') || q.includes('email') || q.includes('location') || q.includes('address') || q.includes('office') || q.includes('speak') || q.includes('talk') || q.includes('human') || q.includes('call')) {
    return {
      reply: "Here is how you can directly connect with the Azora Solutions team:\n\n" +
        "• **Office Address**: 1015 GLENDALE CHASE CT, Morrisville, NC 27560, USA\n" +
        "• **Phone Support**: (984) 388-8298\n" +
        "• **Direct Email**: sales@azorasolution.com\n" +
        "• **Support Hours**: Mon–Fri 8:00 AM – 7:00 PM EST (24/7 technical helpdesk)\n\n" +
        "You can also leave your contact information below and an engineering specialist will reach out within 2 hours:",
      action: 'show_lead_form'
    };
  }

  // 7. Company Background / Who is Azora
  if (q.includes('about azora') || q.includes('about your company') || q.includes('about the company') || q.includes('who are you') || q.includes('what is azora') || q.includes('who is azora') || q.includes('reliable') || q.includes('legit')) {
    return {
      reply: "Azora Solutions is a premier commercial technology and digital growth partner based in Morrisville, North Carolina. We help businesses across the United States modernize their operations through **Custom AI Automations**, **Conversion Websites**, **Local SEO & Google Maps optimization**, and **Reliable Cloud Infrastructure**.\n\nHow can we help your business grow today?",
      action: 'suggest_chips'
    };
  }

  // 8. Unrelated queries -> polite redirect + lead capture
  return {
    reply: "I specialize exclusively in Azora Solutions' commercial services — including **Custom Website Development**, **Local SEO & Google Maps Rankings**, **AI Automations**, and **Commercial Payment Terminals**.\n\nWhile I can't assist with that specific topic, our team would be happy to discuss how our digital solutions can empower your business. Would you like to leave a quick message for our team?",
    action: 'show_lead_form'
  };
}

export default async function handler(request) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: corsHeaders
    });
  }

  // Check if AI Chatbot is enabled in config
  const isEnabled = String(process.env.AI_CHATBOT_ENABLED || 'true').toLowerCase() !== 'false';
  if (!isEnabled) {
    return new Response(JSON.stringify({
      ok: false,
      reply: "Our AI chat assistant is currently undergoing scheduled maintenance. Please feel free to email our team directly at sales@azorasolution.com or call (984) 388-8298.",
      action: 'show_lead_form'
    }), { status: 200, headers: corsHeaders });
  }

  // Rate Limiting (Per-minute)
  const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('client-ip') || 'anonymous-client';
  if (checkRateLimit(clientIp)) {
    return new Response(JSON.stringify({
      ok: false,
      error: 'Too many requests. Please wait a minute before sending another message.'
    }), { status: 429, headers: corsHeaders });
  }

  // Daily Quota Limiting
  if (!checkDailyLimit()) {
    return new Response(JSON.stringify({
      ok: true,
      reply: "We have reached our daily automated AI conversation threshold. Our team is available right now to assist you directly — please leave your details below for an immediate callback:",
      action: 'show_lead_form',
      knowledge: AZORA_KNOWLEDGE
    }), { status: 200, headers: corsHeaders });
  }

  // Parse incoming payload
  let payload;
  try {
    payload = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON request body' }), {
      status: 400,
      headers: corsHeaders
    });
  }

  const userMessage = String(payload.message || '').trim().slice(0, 1000);
  if (!userMessage) {
    return new Response(JSON.stringify({ ok: false, error: 'Message cannot be empty' }), {
      status: 400,
      headers: corsHeaders
    });
  }

  const history = Array.isArray(payload.history) ? payload.history : [];
  const cleanHistory = history.map(h => ({
    role: h.role === 'user' ? 'user' : 'assistant',
    content: String(h.content || '').slice(0, 1000)
  })).slice(-6);

  cleanHistory.push({ role: 'user', content: userMessage });

  // 1. Query Cloudflare Workers AI
  const cloudflareAIResponse = await callCloudflareWorkersAI(cleanHistory);

  if (cloudflareAIResponse) {
    let replyText = cloudflareAIResponse;
    let action = null;

    if (replyText.includes('[ACTION:SHOW_WEBSITE_PLANS]')) {
      replyText = replyText.replace(/\[ACTION:SHOW_WEBSITE_PLANS\]/g, '').trim();
      action = 'show_website_plans';
    } else if (replyText.includes('[ACTION:SHOW_MARKETING_PLANS]')) {
      replyText = replyText.replace(/\[ACTION:SHOW_MARKETING_PLANS\]/g, '').trim();
      action = 'show_marketing_plans';
    } else if (replyText.includes('[ACTION:SHOW_HARDWARE]')) {
      replyText = replyText.replace(/\[ACTION:SHOW_HARDWARE\]/g, '').trim();
      action = 'show_hardware';
    } else if (replyText.includes('[ACTION:SHOW_QUOTE_OPTIONS]')) {
      replyText = replyText.replace(/\[ACTION:SHOW_QUOTE_OPTIONS\]/g, '').trim();
      action = 'show_quote_options';
    } else if (replyText.includes('[ACTION:SHOW_LEAD_FORM]')) {
      replyText = replyText.replace(/\[ACTION:SHOW_LEAD_FORM\]/g, '').trim();
      action = 'show_lead_form';
    }

    // Auto-detect action if model forgot action tag but explicitly recommended a tier/product
    if (!action) {
      const lower = userMessage.toLowerCase();
      if (lower.includes('website') || lower.includes('web design') || lower.includes('web dev')) {
        action = 'show_website_plans';
      } else if (lower.includes('seo') || lower.includes('maps pack') || lower.includes('google map')) {
        action = 'show_marketing_plans';
      } else if (lower.includes('terminal') || lower.includes('hardware') || lower.includes('pos') || lower.includes('clover') || lower.includes('pax')) {
        action = 'show_hardware';
      }
    }

    return new Response(JSON.stringify({
      ok: true,
      reply: replyText,
      action: action,
      provider: 'cloudflare-workers-ai',
      model: process.env.CLOUDFLARE_AI_MODEL || '@cf/google/gemma-4-26b-a4b-it',
      knowledge: AZORA_KNOWLEDGE
    }), { status: 200, headers: corsHeaders });
  }

  // 2. High-fidelity Fallback if Cloudflare is unreachable
  const fallbackResult = generateSmartFallbackResponse(userMessage, cleanHistory);
  return new Response(JSON.stringify({
    ok: true,
    reply: fallbackResult.reply,
    action: fallbackResult.action,
    context: fallbackResult.context || null,
    provider: 'azora-domain-engine',
    knowledge: AZORA_KNOWLEDGE
  }), { status: 200, headers: corsHeaders });
}
