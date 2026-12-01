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
    check: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    azoraAiMini:
      '<svg class="azora-ai-glyph" viewBox="0 0 48 48" width="15" height="15" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" stroke="#38BDF8" stroke-width="3" stroke-linejoin="round" fill="rgba(11, 19, 32, 0.85)" />' +
        '<polygon points="24,14 31,24 24,34 17,24" fill="#38BDF8" />' +
        '<circle cx="24" cy="24" r="3.2" fill="#F59E0B" />' +
      '</svg>'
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
    var existingCss = document.getElementById('azora-chatbot-css');
    var cssReady = false;
    var revealed = false;

    function revealTrigger() {
      if (revealed) return;
      revealed = true;
      var trigger = document.getElementById('azora-chat-trigger');
      if (trigger) {
        trigger.style.visibility = '';
        trigger.style.position = '';
        trigger.style.bottom = '';
        trigger.style.right = '';
        trigger.style.pointerEvents = '';
      }
    }

    if (!existingCss) {
      var link = document.createElement('link');
      link.id = 'azora-chatbot-css';
      link.rel = 'stylesheet';
      link.href = '/assets/css/chatbot.css';
      link.onload = function () { cssReady = true; revealTrigger(); };
      document.head.appendChild(link);
    } else {
      cssReady = !!(existingCss.sheet && existingCss.rel === 'stylesheet');
      if (!cssReady) {
        existingCss.addEventListener('load', function () {
          if (existingCss.rel === 'stylesheet') {
            cssReady = true;
            revealTrigger();
          }
        });
      }
    }

    var mount = document.getElementById('concierge-root') || document.body;

    // Premium Floating Trigger Button (hidden until stylesheet loads to prevent CLS)
    var triggerStyle = cssReady ? '' : ' style="visibility:hidden;position:fixed;bottom:16px;right:16px;pointer-events:none"';
    var triggerHtml =
      '<button id="azora-chat-trigger"' + triggerStyle + ' aria-label="Open Azora AI Assistant">' +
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

    // Chat Window (kept display:none until opened to avoid layout shifts and offscreen LCP candidates)
    var windowHtml =
      '<div id="azora-chat-window" style="display:none" role="dialog" aria-label="Azora AI Assistant Chat Window">' +
        // Header (Branded AI Assistant)
        '<div class="chat-header">' +
          '<div class="chat-header-brand" aria-label="Azora AI">' +
            '<div class="chat-avatar-ai">' +
              ICONS.azoraAi +
              '<span class="chat-live-dot"></span>' +
            '</div>' +
            '<div class="chat-brand-meta">' +
              '<div class="chat-brand-title-row">' +
                '<span class="chat-brand-name">Azora AI</span>' +
                '<span class="chat-verified-badge" title="Official Azora AI Assistant">' +
                  '<svg viewBox="0 0 24 24" width="12" height="12" fill="#38BDF8"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>' +
                '</span>' +
              '</div>' +
              '<span class="chat-brand-status"><span class="chat-status-pulse"></span>Online · Replies Instantly</span>' +
            '</div>' +
          '</div>' +
          '<div class="chat-header-actions">' +
            '<button class="chat-btn-icon" id="azora-chat-clear" title="Clear conversation" aria-label="Clear chat">' + ICONS.trash + '</button>' +
            '<button class="chat-btn-icon" id="azora-chat-minimize" title="Minimize chat" aria-label="Minimize chat">' + ICONS.minimize + '</button>' +
            '<button class="chat-btn-icon chat-btn-close" id="azora-chat-close" title="Close chat" aria-label="Close chat">' + ICONS.close + '</button>' +
          '</div>' +
        '</div>' +

        // Responsive Quick Prompt Chips
        '<div class="chat-suggestions-bar" id="azora-suggestions-bar">' +
          '<div class="chat-suggestions-header">' +
            '<span class="chat-suggestions-title">Quick Prompts</span>' +
            '<button type="button" class="chat-suggestions-toggle" id="azora-chips-toggle" title="Toggle quick prompts" aria-label="Toggle quick prompts">' +
              '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="chat-chips-wrap" id="azora-chips-wrap">' +
            '<button type="button" class="chat-chip" data-query="What website development plans do you offer?">Website Plans</button>' +
            '<button type="button" class="chat-chip" data-query="How does the Local SEO & Google Maps Pack work?">SEO &amp; Maps</button>' +
            '<button type="button" class="chat-chip" data-query="What AI Automation solutions do you build?">AI Automation</button>' +
            '<button type="button" class="chat-chip" data-query="I would like to schedule a callback with your team">Schedule Callback</button>' +
            '<button type="button" class="chat-chip" data-query="I would like to request an official proposal">Request Proposal</button>' +
          '</div>' +
        '</div>' +

        // Messages Box
        '<div id="azora-chat-messages" class="chat-messages"></div>' +

        // Input Area
        '<form id="azora-chat-form" class="chat-input-area" onsubmit="return false;">' +
          '<div class="chat-input-box">' +
            '<input type="text" id="azora-chat-input" class="chat-input" placeholder="Ask about websites, SEO, AI, or quotes..." autocomplete="off" />' +
            '<button type="submit" id="azora-chat-send" class="chat-send-btn" aria-label="Send Message">' +
              ICONS.send +
            '</button>' +
          '</div>' +
          '<div class="chat-input-footer">' +
            '<span class="chat-footer-badge">Instant AI</span>' +
            '<span class="chat-footer-dot">·</span>' +
            '<span class="chat-footer-text">Azora Solutions Verified</span>' +
          '</div>' +
        '</form>' +
      '</div>';

    var container = document.createElement('div');
    container.id = 'azora-chatbot-wrapper';
    container.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;overflow:visible;z-index:55;';
    container.innerHTML = triggerHtml + windowHtml;
    mount.appendChild(container);

    if (!cssReady) {
      setTimeout(revealTrigger, 1800);
    }
    bindChatEvents();
  }

  // Toggle open/close
  function toggleChat(forceState) {
    var win = document.getElementById('azora-chat-window');
    var trigger = document.getElementById('azora-chat-trigger');
    if (!win) return;

    chatState.isOpen = typeof forceState === 'boolean' ? forceState : !chatState.isOpen;
    if (chatState.isOpen) {
      loadOrInitMessages();
      win.style.display = 'flex';
      void win.offsetWidth;
      win.classList.add('chat-open');
      if (trigger) trigger.style.display = 'none';
      if (window.innerWidth <= 640) {
        document.body.classList.add('azora-chat-locked');
      }
      setTimeout(function () {
        var input = document.getElementById('azora-chat-input');
        if (input) input.focus();
        scrollToBottom();
      }, 80);
    } else {
      win.classList.remove('chat-open');
      document.body.classList.remove('azora-chat-locked');
      setTimeout(function () {
        if (!chatState.isOpen && win) {
          win.style.display = 'none';
        }
      }, 280);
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

    var avatar = document.createElement('div');
    avatar.className = 'chat-row-avatar';
    avatar.innerHTML = ICONS.azoraAiMini;

    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-ai chat-typing-bubble';
    bubble.innerHTML =
      '<div class="chat-typing-dots">' +
        '<span class="chat-dot"></span>' +
        '<span class="chat-dot"></span>' +
        '<span class="chat-dot"></span>' +
      '</div>';

    row.appendChild(avatar);
    row.appendChild(bubble);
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

    var avatar = document.createElement('div');
    avatar.className = 'chat-row-avatar';
    avatar.innerHTML = ICONS.azoraAiMini;

    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-ai azora-ai-pulse';
    bubble.innerHTML = '<div class="chat-bubble-sender">Azora AI</div><span class="chat-stream-text"></span><span class="chat-cursor"></span>';

    row.appendChild(avatar);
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

    var avatar = document.createElement('div');
    avatar.className = 'chat-row-avatar';
    avatar.innerHTML = ICONS.azoraAiMini;

    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-ai';
    bubble.innerHTML = '<div class="chat-bubble-sender">Azora AI</div><span class="chat-stream-text">' + renderMarkdown(text) + '</span>';

    finalizeAIMessage(bubble, text, action, context);
    row.appendChild(avatar);
    row.appendChild(bubble);
    box.appendChild(row);
    scrollToBottom();
  }

  // Interactive Website Plans Cards
  function buildWebsitePlansCards() {
    var data = [
      { id: 'website-essential', name: 'Website Starter', price: '$375/mo', desc: 'Up to 5 pages, mobile-responsive, quote forms, SEO setup.' },
      { id: 'website-growth', name: 'Website Growth', price: '$475/mo', desc: 'Up to 10 pages, conversion design, Google Business sync.' },
      { id: 'website-premium', name: 'Website Premium', price: '$599/mo', desc: 'Unlimited sections, CRM funnels, priority technical support.' }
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
      { id: 'marketing-growth', name: 'Marketing Growth & SEO', price: '$365/mo', desc: 'Local Map Pack strategy, content optimization, competitor analysis.' },
      { id: 'marketing-premium', name: 'Market Leader Apex', price: '$399/mo', desc: 'Comprehensive local authority, conversion funnels, priority strategist.' }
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

  function getDefaultTomorrowDate() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  // Inline Lead Capture Form with Smart Follow-Up Callback Scheduling
  function buildLeadCaptureForm(extraNote) {
    var box = document.createElement('div');
    box.className = 'chat-lead-box';

    var tomorrowDate = getDefaultTomorrowDate();

    box.innerHTML =
      '<h4>Request Proposal &amp; Schedule Callback</h4>' +
      '<p class="text-[11px] text-white/60 mb-2">Leave your contact details and let us know your preferred time to connect:</p>' +
      '<form onsubmit="return false;">' +
        '<input type="text" class="chat-lead-field" name="name" placeholder="Full Name *" required />' +
        '<input type="email" class="chat-lead-field" name="email" placeholder="Work Email *" required />' +
        '<input type="tel" class="chat-lead-field" name="phone" placeholder="Phone / WhatsApp Number *" required />' +
        '<div style="margin-top:6px;margin-bottom:3px;font-size:10.5px;font-weight:700;color:#93c5fd;">Preferred Callback Details</div>' +
        '<div class="chat-lead-grid-2" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
          '<input type="date" class="chat-lead-field" name="preferred_date" id="chat-pref-date" value="' + tomorrowDate + '" />' +
          '<input type="text" class="chat-lead-field" name="preferred_time" id="chat-pref-time" placeholder="Time (e.g. 3:00 PM)" value="3:00 PM" />' +
        '</div>' +
        '<div class="chat-lead-grid-2" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
          '<select class="chat-lead-field" name="preferred_method" style="background:#0e1726;color:#fff;">' +
            '<option value="WhatsApp" selected>Via WhatsApp</option>' +
            '<option value="Phone">Via Phone Call</option>' +
            '<option value="Email">Via Email</option>' +
          '</select>' +
          '<select class="chat-lead-field" name="preferred_timezone" style="background:#0e1726;color:#fff;">' +
            '<option value="EST (UTC-05:00)" selected>EST (UTC-05:00)</option>' +
            '<option value="CST (UTC-06:00)">CST (UTC-06:00)</option>' +
            '<option value="MST (UTC-07:00)">MST (UTC-07:00)</option>' +
            '<option value="PST (UTC-08:00)">PST (UTC-08:00)</option>' +
            '<option value="GMT/UTC">GMT / UTC</option>' +
          '</select>' +
        '</div>' +
        '<label style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:rgba(255,255,255,0.7);margin:4px 0 6px;cursor:pointer;">' +
          '<input type="checkbox" name="skip_schedule" id="chat-skip-schedule" /> Contact anytime (no fixed callback)' +
        '</label>' +
        '<textarea class="chat-lead-field resize-none" name="message" rows="2" placeholder="Project requirements or questions..."></textarea>' +
        '<button type="button" class="chat-lead-submit">Submit Proposal &amp; Callback Request</button>' +
      '</form>';

    var btn = box.querySelector('.chat-lead-submit');
    var form = box.querySelector('form');

    btn.addEventListener('click', async function () {
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var phone = form.phone.value.trim();
      var message = form.message.value.trim();
      var skipSchedule = form.skip_schedule && form.skip_schedule.checked;
      var preferredDate = skipSchedule ? '' : (form.preferred_date ? form.preferred_date.value : '');
      var preferredTime = skipSchedule ? '' : (form.preferred_time ? form.preferred_time.value.trim() : '');
      var timezone = form.preferred_timezone ? form.preferred_timezone.value : 'EST (UTC-05:00)';
      var preferredMethod = form.preferred_method ? form.preferred_method.value : 'WhatsApp';

      if (!name || !email || !email.includes('@')) {
        alert('Please enter your full name and a valid email address.');
        return;
      }
      if (!phone) {
        alert('Please enter your phone or WhatsApp number for the callback.');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Submitting...';

      var followupStatus = preferredDate ? 'Preferred Time Received' : 'Not Scheduled';
      var appointmentStatus = preferredDate ? 'Requested' : 'Not Requested';

      var payload = {
        event_type: 'contact_request',
        business: 'Chatbot Direct Lead',
        contact: name,
        email: email,
        phone: phone,
        message: message + (extraNote ? ' [Context: ' + extraNote + ']' : ''),
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        preferred_timezone: timezone,
        preferred_method: preferredMethod,
        followup_status: followupStatus,
        appointment_status: appointmentStatus,
        transcript: chatState.history.slice(-10),
        items: []
      };

      try {
        var res = null;
        if (window.AZStore && typeof window.AZStore.saveLead === 'function') {
          res = await window.AZStore.saveLead(payload);
        } else {
          var resp = await fetch('/api/lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (!resp.ok) throw new Error('Server returned status ' + resp.status);
          res = await resp.json();
        }

        var refNum = (res && res.ref) || 'AZ-SUBMITTED';
        var scheduleSummary = preferredDate
          ? '<div style="margin:8px 0;padding:8px 10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:8px;font-size:11px;text-align:left;line-height:1.5;">' +
              '<div><span style="color:rgba(255,255,255,0.5);">Preferred Callback:</span> <strong>' + esc(preferredDate) + (preferredTime ? ' at ' + esc(preferredTime) : '') + ' (' + esc(timezone) + ')</strong></div>' +
              '<div><span style="color:rgba(255,255,255,0.5);">Contact Method:</span> <strong>' + esc(preferredMethod) + '</strong></div>' +
            '</div>' +
            '<div style="margin-top:6px;padding:8px 10px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.28);border-radius:8px;font-size:10.5px;color:#fde68a;text-align:left;line-height:1.4;">' +
              '<strong>Please note:</strong> Your callback time is a preference and is not yet officially confirmed. Our team will review your request and confirm the follow-up accordingly.' +
            '</div>'
          : '<div class="text-[11px] text-white/80 mt-1">Thank you. An Azora specialist will contact you shortly via <strong>' + esc(preferredMethod) + '</strong>.</div>';

        box.innerHTML =
          '<div class="chat-lead-success">' +
            '<div class="flex items-center justify-center gap-1.5 font-bold mb-1" style="color:#10b981;">' + ICONS.check + ' Request Received!</div>' +
            '<div class="text-[12px] font-semibold text-white/90">Reference: <span style="font-family:monospace;color:#38bdf8;font-weight:800;">' + esc(refNum) + '</span></div>' +
            scheduleSummary +
          '</div>';
      } catch (e) {
        btn.disabled = false;
        btn.textContent = 'Retry Submission';
        alert('Unable to submit inquiry. Please email us directly at sales@azorasolution.com or call (984) 388-8298.');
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
          appendAIMessage('How can we assist your business with websites, SEO, or AI automation today?');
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
      "I can help you explore **Website Development Plans**, **Local SEO & Google Maps**, **AI Automations**, or request a **Custom Proposal & Callback**.\n\n" +
      "How can we support your business today?"
    );
  }

  function bindChatEvents() {
    var trigger = document.getElementById('azora-chat-trigger');
    var closeBtn = document.getElementById('azora-chat-close');
    var minBtn = document.getElementById('azora-chat-minimize');
    var clearBtn = document.getElementById('azora-chat-clear');
    var form = document.getElementById('azora-chat-form');
    var chipsToggle = document.getElementById('azora-chips-toggle');
    var suggestionsBar = document.getElementById('azora-suggestions-bar');

    if (trigger) trigger.addEventListener('click', function () { toggleChat(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { toggleChat(false); });
    if (minBtn) minBtn.addEventListener('click', function () { toggleChat(false); });
    if (clearBtn) clearBtn.addEventListener('click', clearChat);
    if (chipsToggle && suggestionsBar) {
      chipsToggle.addEventListener('click', function () {
        suggestionsBar.classList.toggle('collapsed');
      });
    }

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
