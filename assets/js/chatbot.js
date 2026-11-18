/* ============================================================
   Azora Solutions — Premium AI Assistant & Concierge Engine
   Powered by Cloudflare Workers AI with Streaming & Precision Memory
   ============================================================ */

(function () {
  'use strict';

  if (window._azoraChatInitialized) return;
  window._azoraChatInitialized = true;

  // Session state
  var chatState = {
    isOpen: false,
    history: [],
    isStreaming: false
  };

  // Distinctive Azora AI Vector Icon & UI SVGs
  var ICONS = {
    // Unique Azora AI Geometric Diamond Nexus
    azoraAi:
      '<svg class="azora-ai-glyph" viewBox="0 0 48 48" width="22" height="22" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="azG1" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#38BDF8" />' +
            '<stop offset="55%" stop-color="#2563EB" />' +
            '<stop offset="100%" stop-color="#1D4ED8" />' +
          '</linearGradient>' +
          '<linearGradient id="azG2" x1="16" y1="16" x2="32" y2="32" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#FDE047" />' +
            '<stop offset="60%" stop-color="#F59E0B" />' +
            '<stop offset="100%" stop-color="#D97706" />' +
          '</linearGradient>' +
          '<filter id="azGlow" x="-30%" y="-30%" width="160%" height="160%">' +
            '<feGaussianBlur stdDeviation="2.5" result="blur" />' +
            '<feComposite in="SourceGraphic" in2="blur" operator="over" />' +
          '</filter>' +
        '</defs>' +
        '<polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" stroke="url(#azG1)" stroke-width="2.2" stroke-linejoin="round" fill="rgba(11, 19, 32, 0.7)" />' +
        '<path d="M24 9 L34 31 H29 L26.5 25.5 H21.5 L19 31 H14 L24 9Z" fill="url(#azG1)" fill-opacity="0.95" />' +
        '<polygon points="24,16 21.8,22 26.2,22" fill="#0B1320" />' +
        '<polygon points="24,20 27.5,24.5 24,29 20.5,24.5" fill="url(#azG2)" filter="url(#azGlow)" />' +
        '<circle cx="24" cy="3" r="1.8" fill="#38BDF8" />' +
        '<circle cx="42" cy="24" r="1.5" fill="#60A5FA" />' +
        '<circle cx="6" cy="24" r="1.5" fill="#60A5FA" />' +
        '<circle cx="24" cy="45" r="1.8" fill="#F59E0B" />' +
      '</svg>',

    send: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    minimize: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
  };

  function getTimeStr() {
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + (m < 10 ? '0' + m : m) + ' ' + ampm;
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderMarkdown(text) {
    if (!text) return '';
    var safe = esc(text);
    safe = safe.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/^• (.*?)$/gm, '<li class="ml-2.5">$1</li>');
    safe = safe.replace(/(<li.*<\/li>)/s, '<ul class="my-1 space-y-0.5">$1</ul>');
    safe = safe.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-[#38BDF8] underline font-semibold hover:text-white" target="_blank">$1</a>');
    return safe.replace(/\n\n/g, '<p class="mt-1.5"></p>').replace(/\n/g, '<br/>');
  }

  // Build the complete chatbot DOM structure
  function initChatbotDOM() {
    if (!document.getElementById('azora-chatbot-css')) {
      var link = document.createElement('link');
      link.id = 'azora-chatbot-css';
      link.rel = 'stylesheet';
      link.href = '/assets/css/chatbot.css';
      document.head.appendChild(link);
    }

    var mount = document.getElementById('concierge-root') || document.body;

    // Premium Floating Trigger Button
    var triggerHtml =
      '<button id="azora-chat-trigger" aria-label="Open Azora AI Assistant">' +
        '<div class="chat-trigger-icon-wrap">' +
          ICONS.azoraAi +
          '<span class="chat-trigger-pulse"></span>' +
          '<span class="chat-trigger-badge"></span>' +
        '</div>' +
        '<div class="chat-trigger-label">' +
          '<span class="chat-trigger-title">Azora AI</span>' +
          '<span class="chat-trigger-sub">Online · Instant</span>' +
        '</div>' +
      '</button>';

    // Chat Window
    var windowHtml =
      '<div id="azora-chat-window" role="dialog" aria-label="Azora AI Assistant Chat Window">' +
        // Header
        '<div class="chat-header">' +
          '<div class="chat-header-brand">' +
            '<div class="chat-avatar-ai">' +
              ICONS.azoraAi +
              '<span class="chat-live-dot"></span>' +
            '</div>' +
            '<div class="chat-header-info">' +
              '<h3>Azora AI Assistant</h3>' +
              '<span>Active · Answers in 1s</span>' +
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
          '<button type="button" class="chat-chip" data-query="What website development plans do you offer?">Website Plans</button>' +
          '<button type="button" class="chat-chip" data-query="How does the Local SEO & Google Maps Pack work?">SEO & Maps</button>' +
          '<button type="button" class="chat-chip" data-query="What AI Automation solutions do you build?">AI Automation</button>' +
          '<button type="button" class="chat-chip" data-query="Show me commercial POS hardware terminals">POS Hardware</button>' +
          '<button type="button" class="chat-chip" data-query="I would like to request a quote">Get a Quote</button>' +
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

    bindChatEvents();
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
      }, 80);
    } else {
      win.classList.remove('chat-open');
      if (trigger) trigger.style.display = 'flex';
    }
  }

  function scrollToBottom() {
    var box = document.getElementById('azora-chat-messages');
    if (box) {
      box.scrollTop = box.scrollHeight;
    }
  }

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

    chatState.history.push({ role: 'user', content: text });
  }

  function showTypingIndicator() {
    var box = document.getElementById('azora-chat-messages');
    if (!box) return;

    var existing = document.getElementById('azora-typing-indicator');
    if (existing) existing.remove();

    var row = document.createElement('div');
    row.id = 'azora-typing-indicator';
    row.className = 'chat-row chat-row-ai';
    row.innerHTML =
      '<div class="chat-bubble chat-bubble-ai chat-typing-bubble">' +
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

  // Create stream bubble placeholder
  function createStreamAIBubble() {
    removeTypingIndicator();
    var box = document.getElementById('azora-chat-messages');
    if (!box) return null;

    var row = document.createElement('div');
    row.className = 'chat-row chat-row-ai';

    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-ai azora-ai-pulse';
    bubble.innerHTML = '<span class="chat-stream-text"></span><span class="chat-cursor"></span>';

    row.appendChild(bubble);
    box.appendChild(row);
    scrollToBottom();

    return {
      row: row,
      bubble: bubble,
      textSpan: bubble.querySelector('.chat-stream-text'),
      cursor: bubble.querySelector('.chat-cursor')
    };
  }

  // Finalize AI message with interactive action card
  function finalizeAIMessage(bubble, text, action, context) {
    bubble.classList.remove('azora-ai-pulse');
    var cursor = bubble.querySelector('.chat-cursor');
    if (cursor) cursor.remove();

    var textSpan = bubble.querySelector('.chat-stream-text');
    if (textSpan) {
      textSpan.innerHTML = renderMarkdown(text);
    } else {
      bubble.innerHTML = renderMarkdown(text);
    }

    // Attach interactive cards only if appropriate
    if (action === 'show_website_plans') {
      bubble.appendChild(buildWebsitePlansCards());
    } else if (action === 'show_marketing_plans') {
      bubble.appendChild(buildMarketingPlansCards());
    } else if (action === 'show_hardware') {
      bubble.appendChild(buildHardwareCards());
    } else if (action === 'show_lead_form') {
      bubble.appendChild(buildLeadCaptureForm(context));
    }

    var timeDiv = document.createElement('div');
    timeDiv.className = 'chat-time';
    timeDiv.textContent = getTimeStr();
    bubble.appendChild(timeDiv);

    scrollToBottom();
    chatState.history.push({ role: 'assistant', content: text });
  }

  function appendAIMessage(text, action, context) {
    removeTypingIndicator();
    var box = document.getElementById('azora-chat-messages');
    if (!box) return;

    var row = document.createElement('div');
    row.className = 'chat-row chat-row-ai';

    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-ai';
    bubble.innerHTML = '<span class="chat-stream-text">' + renderMarkdown(text) + '</span>';

    finalizeAIMessage(bubble, text, action, context);
    row.appendChild(bubble);
    box.appendChild(row);
    scrollToBottom();
  }

  // Interactive Website Plans Cards
  function buildWebsitePlansCards() {
    var data = [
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
          '<span class="chat-card-price">' + esc(plan.price) + '</span>' +
        '</div>' +
        '<div class="chat-card-desc">' + esc(plan.desc) + '</div>' +
        '<a href="/get-a-quote?plan=' + encodeURIComponent(plan.id) + '" class="chat-card-action">' +
          '<span>Select &amp; Request Quote</span>' + ICONS.arrowRight +
        '</a>';
      wrap.appendChild(card);
    });

    return wrap;
  }

  // Interactive Marketing & SEO Cards
  function buildMarketingPlansCards() {
    var data = [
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
          '<span class="chat-card-price">' + esc(plan.price) + '</span>' +
        '</div>' +
        '<div class="chat-card-desc">' + esc(plan.desc) + '</div>' +
        '<a href="/get-a-quote?plan=' + encodeURIComponent(plan.id) + '" class="chat-card-action">' +
          '<span>Select &amp; Request Quote</span>' + ICONS.arrowRight +
        '</a>';
      wrap.appendChild(card);
    });

    return wrap;
  }

  // Interactive Hardware Cards
  function buildHardwareCards() {
    var prods = [
      { id: 'clover-station-duo', name: 'Clover Station Duo', lease: '$84.99/mo', desc: 'Dual-Screen Countertop' },
      { id: 'audrey-a7', name: 'Audrey A7 Bundle', lease: '$79.99/mo', desc: '21.5" Touch POS Bundle' },
      { id: 'pax-a920-pro', name: 'PAX A920 Pro', lease: '$54.99/mo', desc: 'Wireless Android Handheld' },
      { id: 'clover-flex', name: 'Clover Flex', lease: '$39.99/mo', desc: 'Mobile Handheld POS' },
      { id: 'dejavoo-z9', name: 'Dejavoo Z9', lease: '$34.99/mo', desc: 'Long-Battery 4G PIN Pad' }
    ];

    var wrap = document.createElement('div');
    wrap.className = 'chat-cards-grid';

    prods.forEach(function (p) {
      var card = document.createElement('div');
      card.className = 'chat-hardware-card';
      card.innerHTML =
        '<div class="chat-card-top">' +
          '<span class="chat-card-title">' + esc(p.name) + '</span>' +
          '<span class="chat-card-price">' + esc(p.lease) + '</span>' +
        '</div>' +
        '<div class="chat-card-desc">' + esc(p.desc) + '</div>' +
        '<a href="/get-a-quote?hardware=' + encodeURIComponent(p.id) + '" class="chat-card-action">' +
          '<span>Quote Terminal</span>' + ICONS.arrowRight +
        '</a>';
      wrap.appendChild(card);
    });

    return wrap;
  }

  // Inline Lead Capture Form (Strictly shown only when requested)
  function buildLeadCaptureForm(extraNote) {
    var box = document.createElement('div');
    box.className = 'chat-lead-box';

    box.innerHTML =
      '<h4>Request Your Official Proposal</h4>' +
      '<p class="text-[11px] text-white/60 mb-2">Leave your contact details and an engineering specialist will prepare your custom quote:</p>' +
      '<form onsubmit="return false;">' +
        '<input type="text" class="chat-lead-field" name="name" placeholder="Full Name *" required />' +
        '<input type="email" class="chat-lead-field" name="email" placeholder="Work Email *" required />' +
        '<input type="tel" class="chat-lead-field" name="phone" placeholder="Phone Number" />' +
        '<textarea class="chat-lead-field resize-none" name="message" rows="2" placeholder="Project requirements or questions..."></textarea>' +
        '<button type="button" class="chat-lead-submit">Submit Proposal Request</button>' +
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
      btn.textContent = 'Submitting...';

      var payload = {
        event_type: 'contact_request',
        business: 'Chatbot Direct Lead',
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
              '<div class="flex items-center justify-center gap-1.5 font-bold mb-1">' + ICONS.check + ' Request Received!</div>' +
              '<div class="text-[11px] text-white/80">Thank you, <strong>' + esc(name) + '</strong>. Reference: <span class="font-mono text-emerald-400">' + esc((res && res.ref) || 'AZ-PROPOSAL') + '</span>. We will follow up shortly.</div>' +
            '</div>';
        } else {
          await fetch('/api/lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          box.innerHTML =
            '<div class="chat-lead-success">' +
              '<div class="flex items-center justify-center gap-1.5 font-bold mb-1">' + ICONS.check + ' Request Received!</div>' +
              '<div class="text-[11px] text-white/80">Thank you. An Azora specialist will contact you at <strong>' + esc(email) + '</strong>.</div>' +
            '</div>';
        }
      } catch (e) {
        btn.disabled = false;
        btn.textContent = 'Submit Proposal Request';
        alert('Unable to submit inquiry. Please email us at sales@azorasolution.com');
      }
    });

    return box;
  }

  // Streaming Message Handler with Progressive Rendering (<1-2s TTFT)
  async function handleSendMessage(query) {
    if (chatState.isStreaming) return;

    var input = document.getElementById('azora-chat-input');
    var text = query || (input ? input.value : '');
    text = String(text || '').trim();
    if (!text) return;

    if (input) input.value = '';

    appendUserMessage(text);
    showTypingIndicator();
    chatState.isStreaming = true;

    try {
      var resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatState.history.slice(-8),
          stream: true
        })
      });

      if (!resp.ok) {
        throw new Error('Service unavailable');
      }

      var contentType = resp.headers.get('content-type') || '';

      // 1. Streaming response processing
      if (contentType.includes('text/event-stream') && resp.body) {
        var streamUI = createStreamAIBubble();
        var reader = resp.body.getReader();
        var decoder = new TextDecoder();
        var buffer = '';
        var accumulatedText = '';
        var finalAction = null;

        while (true) {
          var chunk = await reader.read();
          if (chunk.done) break;

          buffer += decoder.decode(chunk.value, { stream: true });
          var lines = buffer.split('\n');
          buffer = lines.pop();

          for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            if (line.indexOf('data: ') === 0) {
              var raw = line.slice(6).trim();
              if (raw === '[DONE]') continue;
              try {
                var data = JSON.parse(raw);
                if (data.token) {
                  accumulatedText += data.token;
                  if (streamUI && streamUI.textSpan) {
                    streamUI.textSpan.innerHTML = renderMarkdown(accumulatedText);
                    scrollToBottom();
                  }
                }
                if (data.done) {
                  finalAction = data.action;
                  if (data.fullText) accumulatedText = data.fullText;
                }
              } catch (e) {}
            }
          }
        }

        if (streamUI && streamUI.bubble) {
          finalizeAIMessage(streamUI.bubble, accumulatedText, finalAction);
        }
      } else {
        // 2. Standard JSON Fallback
        var data = await resp.json();
        removeTypingIndicator();
        if (data && data.reply) {
          appendAIMessage(data.reply, data.action, data.context);
        } else {
          appendAIMessage('How can we assist your business with websites, SEO, or commercial POS hardware today?');
        }
      }
    } catch (err) {
      removeTypingIndicator();
      appendAIMessage('I am currently operating in offline mode. Please feel free to email our team at sales@azorasolution.com or call (984) 388-8298.');
    } finally {
      chatState.isStreaming = false;
      removeTypingIndicator();
    }
  }

  function clearChat() {
    chatState.history = [];
    var box = document.getElementById('azora-chat-messages');
    if (box) box.innerHTML = '';
    loadOrInitMessages();
  }

  // Concise Welcome Message
  function loadOrInitMessages() {
    var box = document.getElementById('azora-chat-messages');
    if (!box || box.children.length > 0) return;

    appendAIMessage(
      "Hello! I am Azora's AI assistant.\n\n" +
      "How can I help with your website, SEO, AI automation, or POS hardware today?"
    );
  }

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

    document.addEventListener('click', function (e) {
      var chip = e.target.closest('.chat-chip');
      if (chip && chip.dataset.query) {
        handleSendMessage(chip.dataset.query);
      }
    });

    window.AZ = window.AZ || {};
    window.AZ.openChatbot = function (query) {
      toggleChat(true);
      if (query) {
        setTimeout(function () {
          handleSendMessage(query);
        }, 200);
      }
    };
    window.AZ.toggleConcierge = function () {
      toggleChat();
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbotDOM);
  } else {
    initChatbotDOM();
  }

})();
