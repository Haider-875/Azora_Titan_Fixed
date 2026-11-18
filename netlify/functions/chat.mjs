// Azora Solutions — Serverless AI Chatbot Handler
// Secure backend: protects API keys, sanitizes input, rate-limits, and grounds responses in factual Azora data.
import 'dotenv/config';

// Rate limiting in-memory store (sliding window per IP)
const rateLimits = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 20;

function isRateLimited(ip) {
  const now = Date.now();
  const record = rateLimits.get(ip) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + RATE_LIMIT_WINDOW_MS;
  }
  record.count += 1;
  rateLimits.set(ip, record);
  return record.count > MAX_REQUESTS_PER_WINDOW;
}

// Clean up stale rate limits every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of rateLimits.entries()) {
      if (now > record.resetAt) rateLimits.delete(ip);
    }
  }, 5 * 60 * 1000);
}

// Azora Solutions Factual Knowledge Base
const AZORA_KNOWLEDGE = {
  company: {
    name: "Azora Solutions",
    tagline: "Business Technology & Digital Growth Solutions",
    address: "1015 GLENDALE CHASE CT, Morrisville, North Carolina, 27560, USA",
    phone: "(984) 388-8298",
    email: "sales@azorasolution.com",
    support: "24/7 Priority Support Nationwide (USA)",
    hours: "Monday – Friday: 8:00 AM – 7:00 PM EST, Emergency Tech Support: 24/7"
  },
  services: [
    {
      id: "ai-automation",
      name: "AI Automation",
      pricing: "Custom Scope",
      description: "Custom AI automation that eliminates repetitive tasks, integrates with internal CRMs, and streamlines business workflows.",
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
      description: "Google Business Profile optimization and geo-targeted ranking strategies that help local businesses rank in the Google 3-Pack.",
      features: ["Google Maps / GBP optimization", "Local keyword rank tracking", "Citation creation and clean-up", "Review acceleration strategy"]
    },
    {
      id: "digital-growth",
      name: "Digital Growth Campaigns",
      pricing: "Custom Strategy",
      description: "High-converting targeted landing pages, content strategies, and multi-channel conversion tracking.",
      features: ["Targeted landing page engineering", "Multi-channel conversion tracking", "Campaign copy and ad funnels", "Transparent monthly ROI reports"]
    },
    {
      id: "support-infrastructure",
      name: "Ongoing Support & Infrastructure",
      pricing: "Included in monthly plans / Custom Retainer",
      description: "Proactive website maintenance, 24/7 uptime monitoring, security patching, and dedicated engineer support.",
      features: ["24/7 uptime monitoring", "Daily backups and security patches", "Monthly content and design edits", "Priority US technical helpdesk"]
    }
  ],
  websitePlans: [
    { id: "website-essential", name: "Website Starter", price: "$99/mo", bestFor: "Small businesses & local startups", features: ["Up to 5 pages", "Mobile responsive design", "Contact & quote forms", "Basic SEO setup", "Hosting & security included"] },
    { id: "website-growth", name: "Website Growth", price: "$185/mo", bestFor: "Growing service businesses & clinics", features: ["Up to 10 pages", "Conversion-focused design", "Advanced SEO architecture", "Google Business integration", "Monthly content updates"] },
    { id: "website-premium", name: "Website Premium", price: "$249/mo", bestFor: "High-scale brands & multi-location businesses", features: ["Unlimited website sections", "Advanced conversion funnels", "CRM & analytics integration", "Priority 24/7 support", "Ongoing UX improvements"] }
  ],
  marketingPlans: [
    { id: "marketing-starter", name: "Local Starter SEO", price: "$285/mo", bestFor: "Single-location local businesses", features: ["Google Business Profile optimization", "Local keyword targeting", "Directory citations", "Monthly ranking reports"] },
    { id: "marketing-growth", name: "Marketing Growth & SEO", price: "$365/mo", bestFor: "Competitive local markets", features: ["Everything in Starter", "Advanced local 3-Pack optimization", "On-page content strategy", "Competitor tracking", "Monthly ROI report"] },
    { id: "marketing-premium", name: "Market Leader Apex", price: "$399/mo", bestFor: "Market dominance & multi-region businesses", features: ["Everything in Growth", "Full multi-channel search dominance", "Landing page optimization", "Review management workflows", "Dedicated marketing strategist"] }
  ],
  hardware: [
    { id: "clover-station-duo", name: "Clover Station Duo", lease: "$84.99/mo", retail: "$1,799.99", category: "Countertop System", details: "Dual-screen setup with customer-facing display, high-speed printer, and cash drawer." },
    { id: "audrey-a7", name: "Audrey A7 Bundle", lease: "$79.99/mo", retail: "$2,599.99", category: "Enterprise Bundle", details: "21.5\" cashier screen, 10\" customer touch display, Intel i5, thermal printer, and scanner." },
    { id: "audrey-a5-ii", name: "Audrey A5-II Bundle", lease: "$69.99/mo", retail: "$2,299.99", category: "Pro Bundle", details: "15.6\" cashier display, 10\" customer screen, Intel i3 processor, cash drawer, and printer." },
    { id: "pax-a920-pro", name: "PAX A920 Pro", lease: "$54.99/mo", retail: "$600", category: "Mobile Smart Terminal", details: "Android 10 wireless terminal, 5.5\" touch screen, ultra-fast 40 lines/sec thermal printer." },
    { id: "clover-mini-v3", name: "Clover Mini v3", lease: "$49.99/mo", retail: "$550", category: "Compact Countertop", details: "Compact countertop POS with integrated customer-facing receipt printer and contactless EMV." },
    { id: "joy-j14", name: "Joy J14 Bundle", lease: "$44.99/mo", retail: "$1,399.99", category: "Value Bundle", details: "14\" touch display, J1800 processor, bundled with scanner, drawer, and receipt printer." },
    { id: "clover-flex", name: "Clover Flex", lease: "$39.99/mo", retail: "$399", category: "Handheld Terminal", details: "Ultra-mobile handheld POS terminal with built-in barcode scanner, printer, and WiFi/LTE." },
    { id: "dejavoo-z9", name: "Dejavoo Z9", lease: "$34.99/mo", retail: "$450", category: "Mobile PIN Pad", details: "Long-battery wireless terminal with 4G LTE/WiFi connectivity, touch screen, and thermal printer." },
    { id: "dejavoo-qd4", name: "Dejavoo QD4", lease: "$32.99/mo", retail: "$350", category: "Smart Terminal", details: "Quad-Core secure Android terminal, 5.5\" color touch screen, and 1D/2D barcode reader." },
    { id: "dejavoo-z11", name: "Dejavoo Z11", lease: "$29.99/mo", retail: "$300", category: "Payment Terminal", details: "Tri-Comm (Dial/IP/WiFi) compact countertop terminal with EMV chip and NFC contactless." }
  ]
};

// Fallback high-fidelity NLP matcher for when external AI API keys are not supplied
function generateSmartFallbackResponse(query, history = []) {
  const q = String(query || '').toLowerCase().trim();
  const contextText = (Array.isArray(history) ? history : []).map(h => (h.content || '')).join(' ').toLowerCase();
  const isWebsiteContext = contextText.includes('website') || contextText.includes('web dev') || contextText.includes('web design');
  const isMarketingContext = contextText.includes('seo') || contextText.includes('marketing') || contextText.includes('maps pack') || contextText.includes('google map');
  const isHardwareContext = contextText.includes('terminal') || contextText.includes('pos') || contextText.includes('clover') || contextText.includes('hardware');

  // Context-aware plan selection follow-ups
  if (q.includes('starter') || q.includes('growth') || q.includes('premium')) {
    if (isMarketingContext && !isWebsiteContext) {
      const planName = q.includes('premium') ? 'Market Leader Apex ($399/mo)' : (q.includes('starter') ? 'Local Starter SEO ($285/mo)' : 'Marketing Growth & SEO ($365/mo)');
      return {
        reply: `Great choice! The **${planName}** will aggressively build your local organic presence and rankings. Click below to begin your proposal:`,
        action: 'show_marketing_plans'
      };
    }
    const planName = q.includes('premium') ? 'Website Premium ($249/mo)' : (q.includes('starter') ? 'Website Starter ($99/mo)' : 'Website Growth ($185/mo)');
    return {
      reply: `Excellent selection! The **${planName}** includes speed optimization, conversion funnels, and ongoing updates. Select it below to generate your custom quote:`,
      action: 'show_website_plans'
    };
  }

  // 1. Website Development & Pricing
  if (q.includes('website') || q.includes('web design') || q.includes('web dev') || q.includes('web plan') || q.includes('site')) {
    if (q.includes('price') || q.includes('cost') || q.includes('plan') || q.includes('how much') || q.includes('tier') || q.includes('quote')) {
      return {
        reply: "We offer three transparent monthly website plans engineered for speed, mobile responsiveness, and lead conversion:\n\n" +
          "• **Website Starter ($99/mo)**: Ideal for small businesses (up to 5 pages, mobile-optimized, quote forms, SEO setup).\n" +
          "• **Website Growth ($185/mo)**: Our most popular plan (up to 10 pages, conversion architecture, Google Business sync, monthly updates).\n" +
          "• **Website Premium ($249/mo)**: For scaling companies (unlimited sections, CRM integration, conversion funnels, priority support).\n\n" +
          "Click any plan below to inspect details or generate a proposal:",
        action: 'show_website_plans'
      };
    }
    return {
      reply: "Azora Solutions builds high-speed, conversion-focused business websites designed to turn visitors into paying customers. Every website includes mobile-first architecture, Core Web Vitals optimization, secure hosting, and reliable monthly maintenance.\n\nWould you like to review our website pricing tiers or request a custom proposal?",
      action: 'show_website_plans'
    };
  }

  // 2. SEO & Google Maps
  if (q.includes('seo') || q.includes('google map') || q.includes('local rank') || q.includes('marketing') || q.includes('google business') || q.includes('maps pack')) {
    if (q.includes('price') || q.includes('cost') || q.includes('plan') || q.includes('how much') || q.includes('tier')) {
      return {
        reply: "Here are our proven Local SEO and Digital Marketing growth plans:\n\n" +
          "• **Local Starter SEO ($285/mo)**: Google Business Profile optimization, local keyword research, directory citations, monthly rank tracking.\n" +
          "• **Marketing Growth & SEO ($365/mo)**: Advanced Local 3-Pack rank elevation, content strategy, competitor tracking, monthly ROI analysis.\n" +
          "• **Market Leader Apex ($399/mo)**: Full multi-channel market dominance, review acceleration, landing page optimization, priority strategist.\n\n" +
          "Select any package below to inspect deliverables:",
        action: 'show_marketing_plans'
      };
    }
    return {
      reply: "Our **SEO & Google Maps Pack** is engineered to get local businesses into the coveted Google Local 3-Pack and drive consistent organic inquiries. We optimize your Google Business Profile, fix citations, target high-intent local search queries, and manage local reputation.",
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

  // 6. Contact / Human Support / Location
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

  // 8. Unrelated / Out-of-scope queries -> polite redirect + lead capture
  return {
    reply: "I specialize exclusively in Azora Solutions' services — including **Custom Website Development**, **Local SEO & Google Maps Rankings**, **AI Automations**, and **Commercial Payment Terminals**.\n\nWhile I can't assist with that specific topic, our team would be happy to discuss how our digital solutions can empower your business. Would you like to leave a quick message for our team?",
    action: 'show_lead_form'
  };
}

// Generate LLM system prompt
function buildSystemPrompt() {
  return `You are the official Azora Solutions AI Business Assistant. Your role is to assist prospective clients, small business owners, and enterprise operators with accurate information about Azora Solutions' services, plans, pricing, and hardware products.

COMPANY FACTS:
- Name: Azora Solutions
- Website: https://azorasolution.com
- Location: 1015 GLENDALE CHASE CT, Morrisville, North Carolina, 27560, USA
- Phone: (984) 388-8298
- Email: sales@azorasolution.com
- Core Value: Transparent pricing, enterprise engineering, fast turnaround, 24/7 US support.

CORE SERVICES:
1. AI Automation: Custom AI workflows eliminating manual tasks (CRM routing, document processing, intelligent triage). Custom scope.
2. Website Development: Conversion-focused, mobile-first business sites ($99/mo Starter, $185/mo Growth, $249/mo Premium).
3. SEO & Google Maps Pack: Google Business Profile & local 3-Pack ranking elevation ($285/mo Local Starter, $365/mo Growth, $399/mo Market Leader).
4. Digital Growth Campaigns: Dedicated landing pages, multi-channel funnels, analytics.
5. Ongoing Support & Infrastructure: 24/7 uptime monitoring, security patching, monthly content updates.

HARDWARE LINEUP (Flexible leasing & sales):
- Clover Station Duo ($84.99/mo) - Dual screen countertop
- Audrey A7 Bundle ($79.99/mo) - 21.5" enterprise kit
- Audrey A5-II Bundle ($69.99/mo) - 15.6" retail kit
- PAX A920 Pro ($54.99/mo) - Android wireless mobile terminal
- Clover Mini v3 ($49.99/mo) - Compact countertop POS
- Joy J14 Bundle ($44.99/mo) - Value retail bundle
- Clover Flex ($39.99/mo) - Mobile scanner/printer handheld
- Dejavoo Z9 ($34.99/mo) - 4G LTE/WiFi wireless mobile PIN pad
- Dejavoo QD4 ($32.99/mo) - Android touch handheld
- Dejavoo Z11 ($29.99/mo) - Countertop dial/IP/WiFi terminal

STRICT RULES:
1. NEVER invent prices, products, or features not in this prompt.
2. Answer concisely, professionally, and helpfully.
3. If user wants a quote or pricing for websites, include "[ACTION:SHOW_WEBSITE_PLANS]".
4. If user asks about SEO/marketing plans, include "[ACTION:SHOW_MARKETING_PLANS]".
5. If user asks about hardware or terminals, include "[ACTION:SHOW_HARDWARE]".
6. If user asks something unrelated to Azora Solutions, politely explain what Azora does and include "[ACTION:SHOW_LEAD_FORM]".
7. If user wants to talk to a human or leave their info, include "[ACTION:SHOW_LEAD_FORM]".`;
}

// Call external AI if configured in environment (Gemini / OpenAI / Groq)
async function callExternalAI(messages) {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  // 1. Google Gemini
  if (geminiKey) {
    try {
      const contents = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
          contents,
          generationConfig: { maxOutputTokens: 600, temperature: 0.3 }
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch (e) {
      console.warn('Gemini API call failed, falling back to smart engine:', e.message);
    }
  }

  // 2. OpenAI
  if (openaiKey) {
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: buildSystemPrompt() },
            ...messages.slice(-6)
          ],
          max_tokens: 500,
          temperature: 0.3
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) return text;
      }
    } catch (e) {
      console.warn('OpenAI API call failed, falling back to smart engine:', e.message);
    }
  }

  return null;
}

export default async function handler(request) {
  // CORS Headers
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

  // Rate Limiting
  const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('client-ip') || 'anonymous-client';
  if (isRateLimited(clientIp)) {
    return new Response(JSON.stringify({
      ok: false,
      error: 'Too many requests. Please wait a moment before sending another message.'
    }), { status: 429, headers: corsHeaders });
  }

  // Parse payload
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

  // 1. Try external AI if configured
  const aiResponse = await callExternalAI(cleanHistory);

  if (aiResponse) {
    // Parse any action tag
    let replyText = aiResponse;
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
    } else if (replyText.includes('[ACTION:SHOW_LEAD_FORM]')) {
      replyText = replyText.replace(/\[ACTION:SHOW_LEAD_FORM\]/g, '').trim();
      action = 'show_lead_form';
    }

    return new Response(JSON.stringify({
      ok: true,
      reply: replyText,
      action: action,
      knowledge: AZORA_KNOWLEDGE
    }), { status: 200, headers: corsHeaders });
  }

  // 2. Deterministic Domain Matcher fallback
  const fallbackResult = generateSmartFallbackResponse(userMessage, cleanHistory);
  return new Response(JSON.stringify({
    ok: true,
    reply: fallbackResult.reply,
    action: fallbackResult.action,
    context: fallbackResult.context || null,
    knowledge: AZORA_KNOWLEDGE
  }), { status: 200, headers: corsHeaders });
}
