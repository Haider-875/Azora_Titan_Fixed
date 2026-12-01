/* Azora Solutions — services & plans shared data (POS hardware removed; pricing strictly preserved) */
window.AZ_DATA = {
  products: [],
  services: [
    { id: 'ai-automation', name: 'AI Front Office & AI Automation', category: 'Core Service', lease: 'Custom', icon: 'cpu',
      blurb: 'Custom AI front office assistants and workflow automations that capture leads, book appointments, and eliminate repetitive tasks.',
      features: ['24/7 AI lead intake & response', 'Automated scheduling & routing', 'CRM & calendar workflow sync', 'Custom business AI assistants'] },
    { id: 'custom-software', name: 'Custom Enterprise Software & Cloud Workflows', category: 'Core Service', lease: 'Custom', icon: 'cpu',
      blurb: 'Bespoke business software, cloud workflow bridges, and internal dashboards engineered around your operational rules.',
      features: ['Custom internal portals & dashboards', 'API & legacy system integrations', 'Cloud workflow automation', 'Role-based access & reliability'] },
    { id: 'website-development', name: 'Website Design & Development', category: 'Core Service', lease: '$375/mo', icon: 'globe',
      blurb: 'Clean, mobile-optimized business websites built for speed, conversion, and credibility—turning visitors into calls, appointments, and repeat buyers.',
      features: ['Conversion-focused architecture', 'Mobile-first responsive UI', 'Speed & Core Web Vitals optimization', 'Lead capture & forms integration'] },
    { id: 'seo-google-maps', name: 'Local SEO & Organic Growth', category: 'Core Service', lease: '$285/mo', icon: 'map',
      blurb: 'Google Business Profile optimization, technical SEO, and geo-targeted strategies that help local businesses reach nearby customers.',
      features: ['Google Business Profile optimization', 'Local search & Maps visibility', 'Geo-targeted citations & audit', 'Review management workflow'] },
    { id: 'digital-growth', name: 'Digital Growth & Lead Generation', category: 'Core Service', lease: 'Custom', icon: 'trend',
      blurb: 'Targeted landing pages, content strategies, and multi-channel conversion tracking designed to create a consistent flow of enquiries.',
      features: ['Dedicated high-conversion landing pages', 'Multi-channel lead tracking', 'Content & acquisition strategy', 'Performance analytics setup'] },
    { id: 'support-infrastructure', name: 'Website Maintenance & Technical Support', category: 'Core Service', lease: 'Included', icon: 'shield',
      blurb: 'Proactive website maintenance, monitoring, monthly content updates, and dependable technical support.',
      features: ['Proactive health & uptime monitoring', 'Regular security patching & backups', 'Monthly content updates & edits', 'Responsive engineering support'] },
    { id: 'website-essential', name: 'Website Starter Plan', category: 'Web Design', lease: '$375', icon: 'globe',
      blurb: 'A professional business website built to establish credibility and convert traffic.',
      features: ['Mobile responsive design', 'Up to 5 website pages', 'Contact & quote forms', 'Basic SEO setup', 'Security & speed optimization'] },
    { id: 'website-growth', name: 'Website Growth Plan', category: 'Web Design', lease: '$475', icon: 'globe',
      blurb: 'A complete growth-focused website built to turn visitors into calls, leads and customers.',
      features: ['Everything in Starter', 'Up to 10 website pages', 'Conversion-focused design', 'Advanced SEO structure', 'Google Business integration', 'Monthly website updates'] },
    { id: 'website-premium', name: 'Website Premium Plan', category: 'Web Design', lease: '$599', icon: 'globe',
      blurb: 'A high-performance digital presence for businesses ready to compete and scale.',
      features: ['Everything in Growth', 'Unlimited website sections', 'Advanced conversion optimization', 'Advanced analytics setup', 'Priority website support', 'Ongoing improvements'] },
    { id: 'marketing-starter', name: 'Local Marketing Starter Plan', category: 'Marketing & SEO', lease: '$285', icon: 'trend',
      blurb: 'A strong local marketing foundation to help nearby customers discover and trust your business.',
      features: ['Google Business Profile optimization', 'Local SEO optimization', 'Local keyword research', 'Citation & directory setup', 'Monthly performance report', 'Monthly strategy review'] },
    { id: 'marketing-growth', name: 'Growth Marketing & Local SEO Plan', category: 'Marketing & SEO', lease: '$365', icon: 'trend',
      blurb: 'A stronger growth campaign combining local SEO, deeper optimization and ongoing strategy.',
      features: ['Everything in Local Starter', 'Advanced keyword targeting', 'On-page SEO optimization', 'Content strategy', 'Local competitor research', 'Monthly ROI & ranking report'] },
    { id: 'marketing-premium', name: 'Market Leader Marketing Plan', category: 'Marketing & SEO', lease: '$399', icon: 'trend',
      blurb: 'Our highest-tier growth plan for businesses that want stronger visibility, more leads and continued optimization.',
      features: ['Everything in Growth', 'Advanced local SEO campaign', 'Content & landing page strategy', 'Competitor monitoring', 'Lead generation optimization', 'Priority strategy & support'] }
  ],
  websitePlans: [
    {
      id: 'website-essential',
      tier: 'Starter',
      name: 'Website Starter',
      price: '$375',
      period: '/month',
      badge: 'Starter',
      popular: false,
      bestFor: 'Local brands',
      desc: 'Everything a small business needs to establish a professional and credible online presence.',
      features: [
        'Professional business website',
        'Mobile responsive design',
        'Up to 5 website pages',
        'Contact & quote forms',
        'Basic SEO setup',
        'Security & speed optimization'
      ],
      ctaText: 'Get Started',
      ctaHref: '/get-a-quote?type=plan&product=website-essential'
    },
    {
      id: 'website-growth',
      tier: 'Growth',
      name: 'Website Growth',
      price: '$475',
      period: '/month',
      badge: 'Most Popular',
      popular: true,
      bestFor: 'Growing teams',
      desc: 'A complete growth-focused website built to turn visitors into calls, leads and customers.',
      features: [
        'Everything in Starter',
        'Up to 10 website pages',
        'Conversion-focused design',
        'Advanced SEO structure',
        'Google Business integration',
        'Monthly website updates'
      ],
      ctaText: 'Choose Growth',
      ctaHref: '/get-a-quote?type=plan&product=website-growth'
    },
    {
      id: 'website-premium',
      tier: 'Premium',
      name: 'Website Premium',
      price: '$599',
      period: '/month',
      badge: 'Premium',
      popular: false,
      bestFor: 'Scaling brands',
      desc: 'A premium digital presence for businesses ready to compete, scale and stand out in their market.',
      features: [
        'Everything in Growth',
        'Unlimited website sections',
        'Advanced conversion optimization',
        'Advanced analytics setup',
        'Priority website support',
        'Ongoing improvements'
      ],
      ctaText: 'Go Premium',
      ctaHref: '/get-a-quote?type=plan&product=website-premium'
    }
  ],
  marketingPlans: [
    {
      id: 'marketing-starter',
      tier: 'Local Starter',
      name: 'Local Starter',
      price: '$285',
      period: '/month',
      badge: 'Launch',
      popular: false,
      bestFor: 'Local brands',
      desc: 'A strong local marketing foundation to help nearby customers discover and trust your business.',
      features: [
        'Google Business Profile optimization',
        'Local SEO optimization',
        'Local keyword research',
        'Citation & directory setup',
        'Monthly performance report',
        'Monthly strategy review'
      ],
      ctaText: 'Get Started',
      ctaHref: '/get-a-quote?type=plan&product=marketing-starter'
    },
    {
      id: 'marketing-growth',
      tier: 'Growth',
      name: 'Marketing Growth',
      price: '$365',
      period: '/month',
      badge: 'Most Popular',
      popular: true,
      bestFor: 'Growing teams',
      desc: 'A stronger growth campaign combining local SEO, deeper optimization and ongoing strategy.',
      features: [
        'Everything in Local Starter',
        'Advanced keyword targeting',
        'On-page SEO optimization',
        'Content strategy',
        'Local competitor research',
        'Monthly ROI & ranking report'
      ],
      ctaText: 'Choose Growth',
      ctaHref: '/get-a-quote?type=plan&product=marketing-growth'
    },
    {
      id: 'marketing-premium',
      tier: 'Market Leader',
      name: 'Market Leader',
      price: '$399',
      period: '/month',
      badge: 'Market Leader',
      popular: false,
      bestFor: 'Scaling brands',
      desc: 'Our highest-tier growth plan for businesses that want stronger visibility, more leads and continued optimization.',
      features: [
        'Everything in Growth',
        'Advanced local SEO campaign',
        'Content & landing page strategy',
        'Competitor monitoring',
        'Lead generation optimization',
        'Priority strategy & support'
      ],
      ctaText: 'Go Premium',
      ctaHref: '/get-a-quote?type=plan&product=marketing-premium'
    }
  ]
};
