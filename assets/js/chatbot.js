/* ============================================================
   Azora Solutions — Professional AI Chatbot & Concierge Engine
   Fully grounded in Azora business data, smart quote routing & Supabase lead capture
   ============================================================ */

(function () {
  'use strict';

  // Prevent double initialization
  if (window._azoraChatInitialized) return;
  window._azoraChatInitialized = true;

  // Session state
  var chatState = {
    isOpen: false,
    isMinimized: false,
    history: [],
    leadSubmitted: false
  };

  // SVGs for clean UI rendering
  var ICONS = {
    bot: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><rect x="4" y="8" width="16" height="12" rx="3"/><circle cx="9" cy="14" r="1.5" fill="currentColor"/><circle cx="15" cy="14" r="1.5" fill="currentColor"/><path d="M9 18h6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 5.6L20 10l-5.6 2.4L12 18l-2.4-5.6L4 10l5.6-2.4z"/></svg>',
    send: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    minimize: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
  };

  // Helper formatting for timestamps
  function getTimeStr() {
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + (m < 10 ? '0' + m : m) + ' ' + ampm;
  }

  // Escape HTML to prevent XSS
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Parse lightweight markdown (bold, bullet points, links)
  function renderMarkdown(text) {
    if (!text) return '';
    var safe = esc(text);
    // Bold
    safe = safe.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Bullet lines
    safe = safe.replace(/^• (.*?)$/gm, '<li class="ml-3">$1</li>');
    safe = safe.replace(/(<li.*<\/li>)/s, '<ul class="my-1.5 space-y-1">$1</ul>');
    // Links [text](url)
    safe = safe.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-[#38BDF8] underline font-semibold hover:text-white" target="_blank">$1</a>');
    // Paragraph breaks
    return safe.replace(/\n\n/g, '<p class="mt-2"></p>').replace(/\n/g, '<br/>');
  }

  // Build the complete chatbot DOM structure
  function initChatbotDOM() {
    // 1. Ensure CSS is loaded
    if (!document.getElementById('azora-chatbot-css')) {
      var link = document.createElement('link');
      link.id = 'azora-chatbot-css';
      link.rel = 'stylesheet';
      link.href = '/assets/css/chatbot.css';
      document.head.appendChild(link);
    }

    // 2. Identify mount point (use concierge-root or append to body)
    var mount = document.getElementById('concierge-root') || document.body;

    // Trigger button
    var triggerHtml =
      '<button id="azora-chat-trigger" aria-label="Open Azora AI Assistant">' +
        '<div class="chat-trigger-icon-wrap">' +
          ICONS.spark +
          '<span class="chat-trigger-badge"></span>' +
        '</div>' +
        '<span class="chat-trigger-text">Chat with AI</span>' +
      '</button>';

    // Chat Window
    var windowHtml =
      '<div id="azora-chat-window" role="dialog" aria-label="Azora AI Assistant Chat Window">' +
        // Header
        '<div class="chat-header">' +
          '<div class="chat-header-brand">' +
            '<div class="chat-avatar-ai">' +
              ICONS.bot +
              '<span class="chat-live-dot"></span>' +
            '</div>' +
            '<div class="chat-header-info">' +
              '<h3>Azora AI Assistant</h3>' +
              '<span>Online · Answers Instantly</span>' +
            '</div>' +
          '</div>' +
          '<div class="chat-header-actions">' +
            '<button class="chat-btn-icon" id="azora-chat-clear" title="Clear conversation">' + ICONS.trash + '</button>' +
            '<button class="chat-btn-icon" id="azora-chat-minimize" title="Minimize chat">' + ICONS.minimize + '</button>' +
            '<button class="chat-btn-icon" id="azora-chat-close" title="Close chat">' + ICONS.close + '</button>' +
          '</div>' +
        '</div>' +

        // Suggestion Chips
        '<div class="chat-suggestions-bar">' +
          '<button type="button" class="chat-chip" data-query="Tell me about your Website Development plans and pricing">Website Plans</button>' +
          '<button type="button" class="chat-chip" data-query="How does your Local SEO & Google Maps Pack work?">SEO & Maps</button>' +
          '<button type="button" class="chat-chip" data-query="What AI Automation solutions do you build?">AI Automation</button>' +
          '<button type="button" class="chat-chip" data-query="Show me POS hardware terminals and monthly lease pricing">POS Hardware</button>' +
          '<button type="button" class="chat-chip" data-query="I want to request a quote for my business">Request Quote</button>' +
          '<button type="button" class="chat-chip" data-query="How can I contact the Azora Solutions team?">Contact Team</button>' +
        '</div>' +

        // Messages Box
        '<div id="azora-chat-messages" class="chat-messages"></div>' +

        // Input Area
        '<form id="azora-chat-form" class="chat-input-area" onsubmit="return false;">' +
          '<input type="text" id="azora-chat-input" class="chat-input" placeholder="Ask about websites, SEO, AI, or quotes..." autocomplete="off" />' +
          '<button type="submit" id="azora-chat-send" class="chat-send-btn" aria-label="Send Message">' +
            ICONS.send +
          '</button>' +
        '</form>' +
      '</div>';

    var container = document.createElement('div');
    container.id = 'azora-chatbot-wrapper';
    container.innerHTML = triggerHtml + windowHtml;
    mount.appendChild(container);

    // Bind event handlers
    bindChatEvents();

    // Populate initial welcome message
    loadOrInitMessages();
  }

  // Toggle open/close
  function toggleChat(forceState) {
    var win = document.getElementById('azora-chat-window');
    var trigger = document.getElementById('azora-chat-trigger');
    if (!win) return;

    chatState.isOpen = typeof forceState === 'boolean' ? forceState : !chatState.isOpen;
    if (chatState.isOpen) {
      win.classList.add('chat-open');
      if (trigger) trigger.style.display = 'none';
      setTimeout(function () {
        var input = document.getElementById('azora-chat-input');
        if (input) input.focus();
        scrollToBottom();
      }, 100);
    } else {
      win.classList.remove('chat-open');
      if (trigger) trigger.style.display = 'flex';
    }
  }

  // Scroll messages to bottom smoothly
  function scrollToBottom() {
    var box = document.getElementById('azora-chat-messages');
    if (box) {
      box.scrollTop = box.scrollHeight;
    }
  }

  // Append user message
  function appendUserMessage(text) {
    var box = document.getElementById('azora-chat-messages');
    if (!box) return;

    var row = document.createElement('div');
    row.className = 'chat-row chat-row-user';
    row.innerHTML =
      '<div class="chat-bubble chat-bubble-user">' +
        esc(text) +
        '<div class="chat-time text-right">' + getTimeStr() + '</div>' +
      '</div>';
    box.appendChild(row);
    scrollToBottom();

    // Save to history
    chatState.history.push({ role: 'user', content: text });
  }

  // Append typing indicator
  function showTypingIndicator() {
    var box = document.getElementById('azora-chat-messages');
    if (!box) return;

    var id = 'azora-typing-indicator';
    var existing = document.getElementById(id);
    if (existing) existing.remove();

    var row = document.createElement('div');
    row.id = id;
    row.className = 'chat-row chat-row-ai';
    row.innerHTML =
      '<div class="chat-bubble chat-bubble-ai">' +
        '<div class="chat-typing-dots">' +
          '<span class="chat-dot"></span>' +
          '<span class="chat-dot"></span>' +
          '<span class="chat-dot"></span>' +
        '</div>' +
      '</div>';
    box.appendChild(row);
    scrollToBottom();
  }

  function removeTypingIndicator() {
    var indicator = document.getElementById('azora-typing-indicator');
    if (indicator) indicator.remove();
  }

  // Append AI message with optional rich interactive cards or lead form
  function appendAIMessage(text, action, context) {
    removeTypingIndicator();
    var box = document.getElementById('azora-chat-messages');
    if (!box) return;

    var row = document.createElement('div');
    row.className = 'chat-row chat-row-ai';

    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-ai';
    bubble.innerHTML = renderMarkdown(text);

    // Interactive Action Attachment
    if (action === 'show_website_plans') {
      bubble.appendChild(buildWebsitePlansCards());
    } else if (action === 'show_marketing_plans') {
      bubble.appendChild(buildMarketingPlansCards());
    } else if (action === 'show_hardware') {
      bubble.appendChild(buildHardwareCards());
    } else if (action === 'show_quote_options') {
      bubble.appendChild(buildQuoteOptionsCards());
    } else if (action === 'show_lead_form') {
      bubble.appendChild(buildLeadCaptureForm(context));
    } else if (action === 'suggest_quote' && context) {
      bubble.appendChild(buildServiceQuoteButton(context));
    }

    var timeDiv = document.createElement('div');
    timeDiv.className = 'chat-time';
    timeDiv.textContent = getTimeStr();
    bubble.appendChild(timeDiv);

    row.appendChild(bubble);
    box.appendChild(row);
    scrollToBottom();

    chatState.history.push({ role: 'assistant', content: text });
  }

  // Build Website Plan Cards
  function buildWebsitePlansCards() {
    var data = (window.AZ_DATA && window.AZ_DATA.websitePlans) || [
      { id: 'website-essential', name: 'Website Starter', price: '$99/mo', desc: 'Up to 5 pages, mobile-responsive, quote forms, SEO setup.' },
      { id: 'website-growth', name: 'Website Growth', price: '$185/mo', desc: 'Up to 10 pages, conversion design, Google Business sync.' },
      { id: 'website-premium', name: 'Website Premium', price: '$249/mo', desc: 'Unlimited sections, CRM funnels, priority 24/7 technical support.' }
    ];

    var wrap = document.createElement('div');
    wrap.className = 'chat-cards-grid';

    data.forEach(function (plan) {
      var card = document.createElement('div');
      card.className = 'chat-plan-card';
      card.innerHTML =
        '<div class="chat-card-top">' +
          '<span class="chat-card-title">' + esc(plan.name) + '</span>' +
          '<span class="chat-card-price">' + esc(plan.price || '$99/mo') + '</span>' +
        '</div>' +
        '<div class="chat-card-desc">' + esc(plan.desc || '') + '</div>' +
        '<a href="/get-a-quote?plan=' + encodeURIComponent(plan.id) + '" class="chat-card-action">' +
          '<span>Select &amp; Request Quote</span>' + ICONS.arrowRight +
        '</a>';
      wrap.appendChild(card);
    });

    return wrap;
  }

  // Build Marketing & SEO Plan Cards
  function buildMarketingPlansCards() {
    var data = (window.AZ_DATA && window.AZ_DATA.marketingPlans) || [
      { id: 'marketing-starter', name: 'Local Starter SEO', price: '$285/mo', desc: 'Google Business Profile, local keyword research, citations.' },
      { id: 'marketing-growth', name: 'Marketing Growth & SEO', price: '$365/mo', desc: 'Local 3-Pack elevation, content strategy, competitor analysis.' },
      { id: 'marketing-premium', name: 'Market Leader Apex', price: '$399/mo', desc: 'Full local search dominance, review funnels, priority strategist.' }
    ];

    var wrap = document.createElement('div');
    wrap.className = 'chat-cards-grid';

    data.forEach(function (plan) {
      var card = document.createElement('div');
      card.className = 'chat-plan-card';
      card.innerHTML =
        '<div class="chat-card-top">' +
          '<span class="chat-card-title">' + esc(plan.name) + '</span>' +
          '<span class="chat-card-price">' + esc(plan.price || '$285/mo') + '</span>' +
        '</div>' +
        '<div class="chat-card-desc">' + esc(plan.desc || '') + '</div>' +
        '<a href="/get-a-quote?plan=' + encodeURIComponent(plan.id) + '" class="chat-card-action">' +
          '<span>Select &amp; Request Quote</span>' + ICONS.arrowRight +
        '</a>';
      wrap.appendChild(card);
    });

    return wrap;
  }

  // Build Hardware Product Cards
  function buildHardwareCards() {
    var prods = (window.AZ_DATA && window.AZ_DATA.products) || [
      { id: 'clover-station-duo', name: 'Clover Station Duo', lease: '$84.99/mo', category: 'Dual-Screen Countertop' },
      { id: 'audrey-a7', name: 'Audrey A7 Bundle', lease: '$79.99/mo', category: '21.5" Enterprise Bundle' },
      { id: 'pax-a920-pro', name: 'PAX A920 Pro', lease: '$54.99/mo', category: 'High-Speed Wireless Android' },
      { id: 'clover-flex', name: 'Clover Flex', lease: '$39.99/mo', category: 'Handheld Scanner & Printer' },
      { id: 'dejavoo-z9', name: 'Dejavoo Z9', lease: '$34.99/mo', category: 'Long-Battery 4G Mobile Terminal' }
    ];

    var wrap = document.createElement('div');
    wrap.className = 'chat-cards-grid';

    // Show top 5 prominent models to keep chat compact
    prods.slice(0, 5).forEach(function (p) {
      var card = document.createElement('div');
      card.className = 'chat-hardware-card';
      card.innerHTML =
        '<div class="chat-card-top">' +
          '<span class="chat-card-title">' + esc(p.name) + '</span>' +
          '<span class="chat-card-price">' + esc(p.lease || '$39.99/mo') + '</span>' +
        '</div>' +
        '<div class="chat-card-desc">' + esc(p.category || p.tagline || 'Commercial POS Terminal') + '</div>' +
        '<a href="/get-a-quote?hardware=' + encodeURIComponent(p.id) + '" class="chat-card-action">' +
          '<span>Quote Terminal</span>' + ICONS.arrowRight +
        '</a>';
      wrap.appendChild(card);
    });

    return wrap;
  }

  // Build Quote Navigation Selector
  function buildQuoteOptionsCards() {
    var wrap = document.createElement('div');
    wrap.className = 'chat-cards-grid';

    var options = [
      { title: 'Website Development Quote', href: '/get-a-quote?type=plan&product=website-growth', desc: 'From $99/mo · Delivered in 5 business days' },
      { title: 'Local SEO & Marketing Quote', href: '/get-a-quote?type=plan&product=marketing-growth', desc: 'From $285/mo · Google 3-Pack rank elevation' },
      { title: 'Custom AI Automation Scope', href: '/get-a-quote?service=ai-automation', desc: 'Tailored workflow architecture & CRM integrations' }
    ];

    options.forEach(function (opt) {
      var item = document.createElement('div');
      item.className = 'chat-plan-card';
      item.innerHTML =
        '<div class="chat-card-title">' + esc(opt.title) + '</div>' +
        '<div class="chat-card-desc">' + esc(opt.desc) + '</div>' +
        '<a href="' + opt.href + '" class="chat-card-action">' +
          '<span>Configure Proposal</span>' + ICONS.arrowRight +
        '</a>';
      wrap.appendChild(item);
    });

    return wrap;
  }

  // Single Quote CTA for AI Automation or specific service
  function buildServiceQuoteButton(serviceId) {
    var wrap = document.createElement('div');
    wrap.className = 'mt-2';
    wrap.innerHTML =
      '<a href="/get-a-quote?service=' + encodeURIComponent(serviceId) + '" class="chat-card-action w-full">' +
        '<span>Request Custom Proposal</span>' + ICONS.arrowRight +
      '</a>';
    return wrap;
  }

  // Inline Lead Capture Form (for unrelated queries or direct contact)
  function buildLeadCaptureForm(extraNote) {
    var box = document.createElement('div');
    box.className = 'chat-lead-box';

    box.innerHTML =
      '<h4>' + ICONS.spark + ' Speak with an Azora Specialist</h4>' +
      '<p class="text-[11px] text-white/60 mb-2.5">Leave your details below and an engineering specialist will contact you within 2 hours:</p>' +
      '<form onsubmit="return false;">' +
        '<input type="text" class="chat-lead-field" name="name" placeholder="Full Name *" required />' +
        '<input type="email" class="chat-lead-field" name="email" placeholder="Work Email *" required />' +
        '<input type="tel" class="chat-lead-field" name="phone" placeholder="Phone Number" />' +
        '<textarea class="chat-lead-field resize-none" name="message" rows="2" placeholder="Briefly describe your requirements or inquiry..."></textarea>' +
        '<button type="button" class="chat-lead-submit">Submit Inquiry</button>' +
      '</form>';

    var btn = box.querySelector('.chat-lead-submit');
    var form = box.querySelector('form');

    btn.addEventListener('click', async function () {
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var phone = form.phone.value.trim();
      var message = form.message.value.trim();

      if (!name || !email || !email.includes('@')) {
        alert('Please enter your full name and a valid email address.');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Saving Inquiry...';

      var payload = {
        event_type: 'contact_request',
        business: 'Chatbot Direct Inquiry',
        contact: name,
        email: email,
        phone: phone,
        message: message + (extraNote ? ' [Context: ' + extraNote + ']' : ''),
        items: []
      };

      try {
        if (window.AZStore && typeof window.AZStore.saveLead === 'function') {
          var res = await window.AZStore.saveLead(payload);
          box.innerHTML =
            '<div class="chat-lead-success">' +
              '<div class="flex items-center justify-center gap-1.5 font-bold mb-1">' + ICONS.check + ' Inquiry Received!</div>' +
              '<div class="text-[11px] text-white/80">Thank you, <strong>' + esc(name) + '</strong>. Ref: <span class="font-mono text-emerald-400">' + esc((res && res.ref) || 'AZ-CHAT') + '</span>. We will reach out shortly.</div>' +
            '</div>';
        } else {
          // Fallback fetch to /api/lead
          await fetch('/api/lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          box.innerHTML =
            '<div class="chat-lead-success">' +
              '<div class="flex items-center justify-center gap-1.5 font-bold mb-1">' + ICONS.check + ' Inquiry Received!</div>' +
              '<div class="text-[11px] text-white/80">Thank you. An Azora specialist will contact you at <strong>' + esc(email) + '</strong>.</div>' +
            '</div>';
        }
      } catch (e) {
        btn.disabled = false;
        btn.textContent = 'Submit Inquiry';
        alert('Unable to submit inquiry right now. Please email us directly at sales@azorasolution.com');
      }
    });

    return box;
  }

  // Send user message to AI backend
  async function handleSendMessage(query) {
    var input = document.getElementById('azora-chat-input');
    var text = query || (input ? input.value : '');
    text = String(text || '').trim();
    if (!text) return;

    if (input) input.value = '';

    appendUserMessage(text);
    showTypingIndicator();

    try {
      var resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatState.history.slice(-6)
        })
      });

      if (!resp.ok) {
        throw new Error('Chat service temporarily unavailable');
      }

      var data = await resp.json();
      if (data && data.reply) {
        appendAIMessage(data.reply, data.action, data.context);
      } else {
        appendAIMessage('I am having trouble processing that question right now. You can reach our team at sales@azorasolution.com or (984) 388-8298.', 'show_lead_form');
      }
    } catch (err) {
      removeTypingIndicator();
      appendAIMessage(
        "I'm momentarily having trouble connecting to the network. How can our team help your business? You can also leave your details below for a direct callback:",
        'show_lead_form'
      );
    }
  }

  // Clear conversation
  function clearChat() {
    chatState.history = [];
    var box = document.getElementById('azora-chat-messages');
    if (box) box.innerHTML = '';
    loadOrInitMessages();
  }

  // Load welcome message
  function loadOrInitMessages() {
    var box = document.getElementById('azora-chat-messages');
    if (!box || box.children.length > 0) return;

    appendAIMessage(
      "👋 Hello! Welcome to **Azora Solutions**.\n\n" +
      "I'm your AI Business Concierge. I can help you with:\n" +
      "• **Custom Website Development** ($99 – $249/mo)\n" +
      "• **Local SEO & Google Maps Pack** ($285 – $399/mo)\n" +
      "• **Custom AI Automations & Workflows**\n" +
      "• **Commercial POS Hardware & Terminals**\n\n" +
      "What can I help you explore today?"
    );
  }

  // Bind UI Events
  function bindChatEvents() {
    var trigger = document.getElementById('azora-chat-trigger');
    var closeBtn = document.getElementById('azora-chat-close');
    var minBtn = document.getElementById('azora-chat-minimize');
    var clearBtn = document.getElementById('azora-chat-clear');
    var form = document.getElementById('azora-chat-form');

    if (trigger) trigger.addEventListener('click', function () { toggleChat(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { toggleChat(false); });
    if (minBtn) minBtn.addEventListener('click', function () { toggleChat(false); });
    if (clearBtn) clearBtn.addEventListener('click', clearChat);

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        handleSendMessage();
      });
    }

    // Quick suggestion chip clicks
    document.addEventListener('click', function (e) {
      var chip = e.target.closest('.chat-chip');
      if (chip && chip.dataset.query) {
        handleSendMessage(chip.dataset.query);
      }
    });

    // Global hook for AZ namespace
    window.AZ = window.AZ || {};
    window.AZ.openChatbot = function (query) {
      toggleChat(true);
      if (query) {
        setTimeout(function () {
          handleSendMessage(query);
        }, 300);
      }
    };
    window.AZ.toggleConcierge = function () {
      toggleChat();
    };
  }

  // Initialize on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbotDOM);
  } else {
    initChatbotDOM();
  }

})();
