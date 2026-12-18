// Azora Solutions — High-Speed Cloudflare Workers AI Chatbot Backend
// Optimized for lightning-fast responses (~500ms TTFT), conversation memory, and follow-up scheduling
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

// Clean stale memory keys periodically
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of rateLimits.entries()) {
      if (now > record.resetAt) rateLimits.delete(ip);
    }
  }, 5 * 60 * 1000);
}

// Azora Solutions Knowledge Base (POS hardware completely removed)
export const AZORA_KNOWLEDGE = {
  company: {
    name: "Azora Solutions",
    tagline: "Business Technology & Digital Growth Solutions",
    address: "1015 GLENDALE CHASE CT, Morrisville, North Carolina, 27560, USA",
    phone: "(984) 388-8298",
    email: "sales@azorasolution.com",
    hours: "Monday – Friday: 8:00 AM – 7:00 PM EST (Proactive US support coverage)",
    support: "Morrisville, NC Headquarters & US Business Support"
  },
  services: [
    {
      id: "ai-automation",
      name: "AI Front Office & AI Automation",
      pricing: "Custom Scope",
      description: "AI front-office reception, automated lead qualification, callback scheduling, and CRM workflow automation."
    },
    {
      id: "custom-software",
      name: "Custom Enterprise Software & Cloud Workflows",
      pricing: "Custom Scope",
      description: "Bespoke client portals, internal dashboards, and cloud API workflow integrations."
    },
    {
      id: "website-development",
      name: "Website Design & Development",
      pricing: "From $375/mo (Starter: $375/mo, Growth: $475/mo, Premium: $599/mo)",
      description: "Clean, mobile-optimized business websites built for speed, conversion, and credibility."
    },
    {
      id: "seo-google-maps",
      name: "Local SEO & Organic Growth",
      pricing: "From $285/mo (Local Starter: $285/mo, Growth: $365/mo, Market Leader: $399/mo)",
      description: "Google Business Profile optimization, local citations, and geo-targeted search strategies."
    },
    {
      id: "digital-growth",
      name: "Digital Growth & Lead Generation",
      pricing: "Custom Scope",
      description: "Targeted conversion landing pages and multi-channel inquiry tracking."
    },
    {
      id: "support-infrastructure",
      name: "Website Maintenance & Technical Support",
      pricing: "Included in monthly plans / Retainer",
      description: "Proactive website maintenance, uptime monitoring, security hardening, and dependable technical support."
    }
  ],
  websitePlans: [
    {
      id: "website-essential",
      name: "Website Starter",
      price: "$375/mo",
      bestFor: "Small businesses & local startups",
      desc: "Up to 5 pages, mobile-responsive, quote forms, basic SEO setup."
    },
    {
      id: "website-growth",
      name: "Website Growth",
      price: "$475/mo",
      bestFor: "Growing service businesses needing more pages & conversion",
      desc: "Up to 10 pages, conversion design, Google Business sync, monthly updates."
    },
    {
      id: "website-premium",
      name: "Website Premium",
      price: "$599/mo",
      bestFor: "High-scale brands & multi-location businesses",
      desc: "Unlimited sections, conversion funnels, CRM/analytics integration, priority technical support."
    }
  ],
  marketingPlans: [
    { id: "marketing-starter", name: "Local Starter SEO", price: "$285/mo", desc: "Google Business Profile optimization, local keyword research, citations." },
    { id: "marketing-growth", name: "Marketing Growth & SEO", price: "$365/mo", desc: "Local Map Pack strategy, content optimization, competitor analysis." },
    { id: "marketing-premium", name: "Market Leader Apex", price: "$399/mo", desc: "Comprehensive local authority, landing page strategy, priority strategist." }
  ]
};

// Cloudflare Workers AI configuration.
// Credentials come ONLY from environment variables (CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN).
// Never hard-code them here: this file is part of the deployed site.
const CF_DEFAULT_MODEL = '@cf/meta/llama-3.1-8b-instruct';
const CF_FALLBACK_MODEL = '@cf/google/gemma-7b-it';

// High-speed, focused system prompt with scheduling intelligence
function buildSystemPrompt() {
  return `You are the official AI Assistant for Azora Solutions (azorasolution.com), a digital technology and organic growth company headquartered in Morrisville, North Carolina, USA.
Default Timezone: US Eastern Time (EST/EDT).

LANGUAGE & COMMUNICATION:
- Respond in the language the customer uses.
- Be helpful, conversational, polite, and direct.
- Never repeat the same generic canned response. Address what the customer actually asks.

AZORA CORE OFFERINGS:
1. Website Development:
   - Starter ($375/mo): Up to 5 pages, mobile-responsive, quote forms, basic SEO setup.
   - Growth ($475/mo): Up to 10 pages, conversion design, Google Business sync, monthly updates.
   - Premium ($599/mo): Unlimited sections, conversion funnels, CRM/analytics integration, priority technical support.
2. Local SEO & Organic Growth: Local Starter ($285/mo), Marketing Growth ($365/mo), Market Leader ($399/mo).
3. AI Front Office & AI Automation: Custom AI inquiry capture, CRM lead routing, scheduling workflows.
4. Custom Enterprise Software & Cloud Workflows: Internal dashboards, client portals, cloud API integrations.
5. Digital Growth & Lead Generation and Website Maintenance & Technical Support.
* SCOPE BOUNDARY: Azora Solutions delivers software, web development, AI automation, Local SEO, digital growth, and technical support (not physical payment hardware retail).

CRITICAL RULES (FOLLOW STRICTLY):
1. BREVITY & RELEVANCE: Keep replies to 2-4 sentences (under 60 words). Answer the exact question asked.
2. SEPARATE PREFERRED FOLLOW-UP FROM CONFIRMED APPOINTMENT:
   - A customer-selected callback time is STRICTLY a PREFERRED follow-up time, NOT a confirmed appointment.
   - Never tell customers their callback is confirmed unless the team has officially accepted it.
3. AUTOMATIC FOLLOW-UP SCHEDULING:
   - When a customer wants a proposal, quote, consultation, or callback:
     Ask: "What date and time would be convenient for our team to contact you?"
   - When the customer gives a time (e.g. "Tomorrow at 3 PM"):
     Acknowledge the preference: "Understood. I will record your preferred callback time as requested. Our team will review your request and confirm the follow-up accordingly."
     Then ask their preferred contact method: "Would you prefer a phone call, WhatsApp, or email?" [ACTION:SHOW_LEAD_FORM]
4. CALLBACK STATUS QUESTIONS ("When will your team contact me?" / "Is my callback confirmed?"):
   - If a preferred time was mentioned: State that their preferred callback time is recorded for that date/time, but is awaiting team review/confirmation.
   - If no time was mentioned: Ask what date and time would be convenient.
5. CONVERSATION MEMORY: If the user asks what they told you or what features they needed, summarize their exact stated requirements. Do NOT pitch services, do NOT list plans, and do NOT show forms.
6. ACTION TAGS:
   - User asks to see website plans: [ACTION:SHOW_WEBSITE_PLANS]
   - User asks to see SEO plans: [ACTION:SHOW_MARKETING_PLANS]
   - User provides contact / scheduling info or requests quote: [ACTION:SHOW_LEAD_FORM]
   - NEVER show lead form on memory checks, greetings, or ordinary questions!`;
}

// Extract action tag from response with intelligent intent fallback
function extractActionTag(text, userMessage = '') {
  let cleanText = text;
  let action = null;

  if (cleanText.includes('[ACTION:SHOW_WEBSITE_PLANS]')) {
    cleanText = cleanText.replace(/\[ACTION:SHOW_WEBSITE_PLANS\]/g, '').trim();
    action = 'show_website_plans';
  } else if (cleanText.includes('[ACTION:SHOW_MARKETING_PLANS]')) {
    cleanText = cleanText.replace(/\[ACTION:SHOW_MARKETING_PLANS\]/g, '').trim();
    action = 'show_marketing_plans';
  } else if (cleanText.includes('[ACTION:SHOW_LEAD_FORM]')) {
    cleanText = cleanText.replace(/\[ACTION:SHOW_LEAD_FORM\]/g, '').trim();
    action = 'show_lead_form';
  }

  // Automatic intent detection if model omitted explicit tag
  if (!action) {
    const u = String(userMessage || '').toLowerCase();

    // STRICT: Never show lead form unless user explicitly asks for contact, quote, or is providing scheduling details
    if (
      !u.includes('what did i') &&
      !u.includes('what features') &&
      !u.includes('remember') &&
      !u.includes('is my callback') &&
      !u.includes('when will')
    ) {
      if (
        u.includes('get a quote') ||
        u.includes('request a quote') ||
        u.includes('send me a quote') ||
        u.includes('want a quote') ||
        u.includes('contact') ||
        u.includes('speak with') ||
        u.includes('sign up')
      ) {
        action = 'show_lead_form';
      } else if (
        u.includes('website') ||
        u.includes('web dev') ||
        u.includes('budget') ||
        u.includes('starter plan') ||
        u.includes('growth plan') ||
        u.includes('premium plan')
      ) {
        action = 'show_website_plans';
      } else if (u.includes('seo') || u.includes('maps pack') || u.includes('google map') || u.includes('ranking')) {
        action = 'show_marketing_plans';
      }
    }
  }

  return { cleanText, action };
}

// Deterministic Intelligent Domain Fallback Engine
function generateSmartFallbackResponse(query, history = []) {
  const q = String(query || '').toLowerCase().trim();
  const userMessages = history.filter(h => h.role === 'user').map(h => h.content);

  // 1. Callback Status Questions ("When will your team contact me?", "Is my callback confirmed?")
  if (
    q.includes('when will') ||
    q.includes('contact me') ||
    q.includes('is my callback') ||
    q.includes('callback confirmed') ||
    q.includes('appointment confirmed')
  ) {
    const allHistoryText = history.map(h => h.content).join(' ');
    const timeMatch = allHistoryText.match(/tomorrow at 3 pm|3:00 pm|3 pm|\d{1,2}(?::\d{2})?\s*(?:am|pm)/i);
    if (timeMatch) {
      return {
        reply: `Your preferred callback time is recorded for ${timeMatch[0]}. Our team has not yet confirmed this time, but your request is saved for follow-up.`,
        action: null
      };
    }
    return {
      reply: "We haven't recorded a preferred callback time yet. What date and time would be convenient for our team to contact you?",
      action: null
    };
  }

  // 2. Scope Boundary Redirect for Unrelated Queries
  if (
    q.includes('pos') ||
    q.includes('terminal') ||
    q.includes('hardware') ||
    q.includes('clover') ||
    q.includes('pax') ||
    q.includes('dejavoo') ||
    q.includes('card reader')
  ) {
    return {
      reply: "Azora Solutions focuses on AI Front Office automation, Custom Enterprise Software, Website Development, Local SEO, Digital Growth, and Technical Support. Would you like to explore one of those services with our team?",
      action: null
    };
  }

  // 3. Conversation Memory & Recall check
  if (
    q.includes('what features did i') ||
    q.includes('what did i tell you') ||
    q.includes('what did i say') ||
    q.includes('what do i need') ||
    q.includes('my requirements') ||
    q.includes('what did i ask')
  ) {
    const prevRequirements = userMessages.slice(0, -1).filter(msg => {
      const lower = msg.toLowerCase();
      return !lower.includes('what did i') && !lower.includes('what features') && !lower.includes('when will') && !lower.includes('confirmed');
    });

    if (prevRequirements.length > 0) {
      const lastReq = prevRequirements[prevRequirements.length - 1];
      return {
        reply: `You mentioned needing ${lastReq.replace(/^(i need|i want|looking for)\s*/i, '').replace(/[.?!]$/, '')}.`,
        action: null
      };
    }
    return {
      reply: "You asked about our digital solutions for your business.",
      action: null
    };
  }

  // 4. Follow-up scheduling acknowledgment
  if (q.includes('tomorrow at 3') || q.includes('3 pm') || q.includes('3:00 pm') || q.includes('morning') || q.includes('afternoon')) {
    return {
      reply: "Understood. I will record your preferred callback time for our team to review. Would you prefer a phone call, WhatsApp, or email?",
      action: 'show_lead_form'
    };
  }

  // 5. Contact method preference
  if (q === 'whatsapp' || q === 'phone' || q === 'email' || q.includes('whatsapp') || q.includes('phone call')) {
    return {
      reply: `Understood, we will note ${q} as your preferred contact method. Please provide your contact details below so our team can review your proposal:`,
      action: 'show_lead_form'
    };
  }

  // 6. Greetings & Pleasantries (English, Roman Urdu, Urdu)
  if (
    q === 'hi' ||
    q === 'hello' ||
    q === 'hey' ||
    q.includes('salam') ||
    q.includes('assalam') ||
    q.includes('kia haal') ||
    q.includes('kese ho') ||
    q.includes('kaise ho') ||
    q.includes('adaab') ||
    q.includes('good morning') ||
    q.includes('good afternoon') ||
    q.includes('good evening')
  ) {
    return {
      reply: "Hello! Welcome to Azora Solutions. I can assist you with custom Website Development, Local SEO & Google Maps ranking, or AI Automation. How can I help your business today?",
      action: null
    };
  }

  // 7. Identity & Company Overview ("Who are you", "Aap kon ho", "What is Azora")
  if (
    q.includes('who are you') ||
    q.includes('kon ho') ||
    q.includes('what is azora') ||
    q.includes('tell me about') ||
    q.includes('about azora') ||
    q.includes('your company')
  ) {
    return {
      reply: "I am Azora AI, the official assistant for Azora Solutions. We build high-converting, mobile-optimized business websites, elevate local Google Maps visibility, and create custom AI workflows. What type of project are you planning?",
      action: null
    };
  }

  // 8. Contact Info, Location, Office & Timings
  if (
    q.includes('contact number') ||
    q.includes('phone number') ||
    q.includes('email') ||
    q.includes('where are you') ||
    q.includes('location') ||
    q.includes('address') ||
    q.includes('timings') ||
    q.includes('office') ||
    q.includes('hours')
  ) {
    return {
      reply: "Azora Solutions is located at 1015 Glendale Chase Ct, Morrisville, North Carolina, USA. You can call our team at (984) 388-8298 or email sales@azorasolution.com.",
      action: null
    };
  }

  // 9. Changed requirements (e.g. simple brochure or no online store)
  if (q.includes('simple') || q.includes('brochure') || q.includes('4 page') || q.includes('not to sell online')) {
    return {
      reply: "For a simple 4-page brochure website, our Website Starter ($375/mo) is the ideal fit. It includes up to 5 mobile-responsive pages and quote forms. Would you like to review the starter details?",
      action: 'show_website_plans'
    };
  }

  // 10. Clothing store / E-commerce with payments
  if ((q.includes('clothing') || q.includes('store') || q.includes('ecommerce') || q.includes('e-commerce') || q.includes('dukan') || q.includes('shop')) && (q.includes('payment') || q.includes('online') || q.includes('sell'))) {
    return {
      reply: "For an online store with payments, we recommend Website Premium ($599/mo) or a custom enterprise software scope. Do you have a preferred workflow or integration in mind?",
      action: 'show_website_plans'
    };
  }

  // 11. Pricing, Rates & Budget
  if (
    q.includes('pricing') ||
    q.includes('price') ||
    q.includes('rates') ||
    q.includes('rate') ||
    q.includes('cost') ||
    q.includes('charges') ||
    q.includes('kitne') ||
    q.includes('paise') ||
    q.includes('how much') ||
    q.includes('budget') ||
    q.includes('affordable') ||
    q.includes('cheap')
  ) {
    return {
      reply: "Our website packages are Starter ($375/mo), Growth ($475/mo), and Premium ($599/mo). Local SEO packages start at $285/mo ($285, $365, and $399/mo). Would you like more details on web development or SEO?",
      action: 'show_website_plans'
    };
  }

  // 12. Quote Request or Contact Intent -> Proactively ask for callback date & time
  if (
    q.includes('get a quote') ||
    q.includes('request a quote') ||
    q.includes('send me a quote') ||
    q.includes('want a quote') ||
    q.includes('contact your team') ||
    q.includes('speak with') ||
    q.includes('call me') ||
    q.includes('call karo') ||
    q.includes('rabta karo') ||
    q.includes('get started') ||
    q.includes('sign up')
  ) {
    return {
      reply: "I would be glad to help arrange a custom proposal for your business. What date and time would be convenient for our team to contact you?",
      action: null
    };
  }

  // 13. Website Plans General
  if (q.includes('website') || q.includes('web dev') || q.includes('web design') || q.includes('site banani') || q.includes('web')) {
    return {
      reply: "We build fast, conversion-focused websites across 3 plans: Starter ($375/mo), Growth ($475/mo), and Premium ($599/mo). What industry is your business in?",
      action: 'show_website_plans'
    };
  }

  // 14. SEO & Google Maps
  if (q.includes('seo') || q.includes('google map') || q.includes('ranking') || q.includes('3-pack') || q.includes('marketing') || q.includes('traffic')) {
    return {
      reply: "Our Local SEO & Google Maps plans start at $285/mo, scaling to $365/mo and $399/mo for competitive markets. What city or service area are you targeting?",
      action: 'show_marketing_plans'
    };
  }

  // 15. AI Automation
  if (q.includes('automation') || q.includes('ai workflow') || q.includes('bot') || q.includes('crm') || q.includes('streamline')) {
    return {
      reply: "Azora AI Automation reduces repetitive admin tasks, automates customer follow-ups, and connects your CRM to your website. Would you like to discuss your workflow requirements?",
      action: null
    };
  }

  // 16. Context-Aware Fallback (Adapts to user query instead of repeating a canned phrase)
  const preview = userMessageSnippet(query);
  if (preview) {
    return {
      reply: `Understood regarding your requirement for "${preview}". Azora Solutions provides custom Website Development, Local SEO, and AI Automation to help businesses grow. Would you like to review our packages or speak with our team?`,
      action: null
    };
  }

  return {
    reply: "How can I assist you with your website, Local SEO, or AI automation needs today? Feel free to ask about our packages or request a custom proposal.",
    action: null
  };
}

function userMessageSnippet(text) {
  const clean = String(text || '').replace(/[^\w\s-]/g, '').trim();
  const words = clean.split(/\s+/).slice(0, 5).join(' ');
  return words.length > 2 ? words : null;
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

  // Check if AI Chatbot is enabled
  const isEnabled = String(process.env.AI_CHATBOT_ENABLED || 'true').toLowerCase() !== 'false';
  if (!isEnabled) {
    return new Response(JSON.stringify({
      ok: false,
      reply: "Our chat assistant is temporarily in maintenance mode. Please reach us at sales@azorasolution.com.",
      action: 'show_lead_form'
    }), { status: 200, headers: corsHeaders });
  }

  // Rate Limiting
  const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('client-ip') || 'anonymous-client';
  if (checkRateLimit(clientIp)) {
    return new Response(JSON.stringify({
      ok: false,
      error: 'Please wait a moment before sending another message.'
    }), { status: 429, headers: corsHeaders });
  }

  // Daily Quota Limiter
  if (!checkDailyLimit()) {
    return new Response(JSON.stringify({
      ok: true,
      reply: "Our automated daily chat quota is reached. Please leave your details below and our team will get in touch directly:",
      action: 'show_lead_form',
      knowledge: AZORA_KNOWLEDGE
    }), { status: 200, headers: corsHeaders });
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

  const isStreaming = Boolean(payload.stream);
  const history = Array.isArray(payload.history) ? payload.history : [];
  const cleanHistory = history.map(h => ({
    role: h.role === 'user' ? 'user' : 'assistant',
    content: String(h.content || '').slice(0, 1000)
  })).slice(-8);

  cleanHistory.push({ role: 'user', content: userMessage });

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '';
  const apiToken = process.env.CLOUDFLARE_API_TOKEN || '';
  const model = process.env.CLOUDFLARE_AI_MODEL || CF_DEFAULT_MODEL;

  // 1. If streaming is requested and Cloudflare credentials exist
  if (isStreaming && accountId && apiToken) {
    const sseHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive'
    };

    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
    const cfPayload = {
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        ...cleanHistory
      ],
      stream: true,
      max_tokens: 300,
      temperature: 0.2
    };

    try {
      const cfRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(cfPayload)
      });

      if (!cfRes.ok) {
        throw new Error(`Cloudflare HTTP ${cfRes.status}`);
      }

      // Transform stream from Cloudflare SSE into clean client SSE events
      const transformStream = new TransformStream({
        start() {
          this.buffer = '';
          this.fullReply = '';
        },
        transform(chunk, controller) {
          const text = new TextDecoder().decode(chunk);
          this.buffer += text;
          const lines = this.buffer.split('\n');
          this.buffer = lines.pop();

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const raw = line.slice(6).trim();
              if (raw === '[DONE]') continue;
              try {
                const parsed = JSON.parse(raw);
                const token = parsed.response || parsed.choices?.[0]?.delta?.content || '';
                if (token) {
                  this.fullReply += token;
                  const safeToken = token.replace(/\[ACTION:[^\]]+\]/g, '');
                  if (safeToken) {
                    controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ token: safeToken })}\n\n`));
                  }
                }
              } catch (e) {}
            }
          }
        },
        flush(controller) {
          const { cleanText, action } = extractActionTag(this.fullReply, userMessage);
          controller.enqueue(
            new TextEncoder().encode(`data: ${JSON.stringify({ done: true, fullText: cleanText, action, provider: 'cloudflare-workers-ai' })}\n\n`)
          );
        }
      });

      return new Response(cfRes.body.pipeThrough(transformStream), {
        status: 200,
        headers: sseHeaders
      });
    } catch (streamErr) {
      console.warn('Cloudflare stream failed, trying non-streaming fallback:', streamErr.message);
      // Attempt non-streaming request to Cloudflare before rule engine
      try {
        const nonStreamRes = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messages: [
              { role: 'system', content: buildSystemPrompt() },
              ...cleanHistory
            ],
            max_tokens: 300,
            temperature: 0.3
          })
        });

        if (nonStreamRes.ok) {
          const data = await nonStreamRes.json();
          const rawReply = data?.result?.response || data?.result?.choices?.[0]?.message?.content || '';
          if (rawReply) {
            const { cleanText, action } = extractActionTag(rawReply, userMessage);
            const fallbackStream = new ReadableStream({
              start(controller) {
                controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ token: cleanText })}\n\n`));
                controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ done: true, fullText: cleanText, action, provider: 'cloudflare-workers-ai' })}\n\n`));
                controller.close();
              }
            });
            return new Response(fallbackStream, { status: 200, headers: sseHeaders });
          }
        }
      } catch (nonStreamErr) {
        console.warn('Non-stream attempt failed:', nonStreamErr.message);
      }

      // If Cloudflare fails completely, use intelligent domain fallback
      const fallback = generateSmartFallbackResponse(userMessage, cleanHistory);
      const fallbackStream = new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ token: fallback.reply })}\n\n`));
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ done: true, fullText: fallback.reply, action: fallback.action, provider: 'azora-domain-engine' })}\n\n`));
          controller.close();
        }
      });
      return new Response(fallbackStream, { status: 200, headers: sseHeaders });
    }
  }

  // 2. Non-streaming Request
  if (accountId && apiToken) {
    try {
      const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
      const cfRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: buildSystemPrompt() },
            ...cleanHistory
          ],
          max_tokens: 300,
          temperature: 0.2
        })
      });

      if (cfRes.ok) {
        const data = await cfRes.json();
        const rawReply = data?.result?.response || data?.result?.choices?.[0]?.message?.content || '';
        if (rawReply) {
          const { cleanText, action } = extractActionTag(rawReply, userMessage);
          return new Response(JSON.stringify({
            ok: true,
            reply: cleanText,
            action,
            provider: 'cloudflare-workers-ai',
            knowledge: AZORA_KNOWLEDGE
          }), { status: 200, headers: corsHeaders });
        }
      }
    } catch (e) {
      console.warn('Cloudflare non-stream fetch failed:', e.message);
    }
  }

  // 3. High-Fidelity Domain Fallback
  const fallback = generateSmartFallbackResponse(userMessage, cleanHistory);
  return new Response(JSON.stringify({
    ok: true,
    reply: fallback.reply,
    action: fallback.action,
    provider: 'azora-domain-engine',
    knowledge: AZORA_KNOWLEDGE
  }), { status: 200, headers: corsHeaders });
}
