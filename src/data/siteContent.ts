// ============================================================================
// Flowstate Capital — Centralized Site Content
// ============================================================================
import meesImg from './images/mees.png';
import jordiImg from './images/jordi.png';
import willemImg from './images/willem.png';

// Portfolio company logos
import aberfeldLogo from '../public/images/Aberfeldlogo.png';
import easyfinanceLogo from '../public/images/easyfinancelogo.png';
import reflectumLogo from '../public/images/Reflectumlogo.png';
import yourLaplandLogo from '../public/images/YourLaplandLogo.png';
import swissVirtualOfficesLogo from '../public/images/swissvirtualofficeslogo.png';
import stellarLogo from '../public/images/Stellarlogo.png';
import belmonteLogo from '../public/images/Belmontelogo.png';
import ogpuLogo from '../public/images/OGPUlogo.png';
import nativelyaiLogo from '../public/images/nativelyailogo.png';
import alpineHotelReichLogo from '../public/images/alpinehotelreichlogo.png';
import smartPartnersLogo from '../public/images/smartpartnerslogo.png';
export interface Office {
  country: string;
  city: string;
  address: string;
  role: string;
}

export const siteMetadata = {
  title: 'Flowstate Capital',
  tagline: 'Capital in Flowstate',
  description:
    'Flowstate Capital is an international private equity firm headquartered in Switzerland, investing across Real Estate, AI, Life Science & Pharma, and Asset Management.',
  email: 'contact@flowstates.capital',
  url: 'https://flowstates.capital',
};

export const navigation = {
  primary: [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Services', path: '/services' },
    { label: 'Investment Strategy', path: '/investment-strategy' },
    { label: 'Portfolio', path: '/portfolio' },
    { label: 'Sectors', path: '/sectors' },
    { label: 'Team', path: '/team' },
    { label: 'Sustainability & Compliance', path: '/sustainability' },
    { label: 'News & Insights', path: '/news' },
    { label: 'Contact', path: '/contact' },
  ],
  legal: [
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Cookie Policy', path: '/cookies' },
    { label: 'Disclaimer', path: '/disclaimer' },
  ],
  social: [
    { label: 'LinkedIn', url: 'https://linkedin.com/company/flowstatecapital' },
  ],
};

export const offices: Office[] = [
  {
    country: 'Switzerland',
    city: 'Summaprada',
    address: 'Summaprada, Canton of Graubünden, Switzerland',
    role: 'Headquarters',
  },
  {
    country: 'Netherlands',
    city: 'Amersfoort',
    address: 'Stationsplein 1, 3818 LE Amersfoort, Netherlands',
    role: 'European Office',
  },
  {
    country: 'Saudi Arabia',
    city: 'Jeddah',
    address: 'Prince Sultan Road, Al Zahra, Jeddah 23423, Saudi Arabia',
    role: 'Middle East Office',
  },
  {
    country: 'United States',
    city: 'San Francisco',
    address: '101 California Street, Suite 2450, San Francisco, CA 94111, USA',
    role: 'North America Office',
  },
  {
    country: 'Luxembourg',
    city: 'Capellen',
    address: '2 Rue de l\'Eau, L-8365 Capellen, Luxembourg',
    role: 'Legal & Compliance Office',
  },
];

// ============================================================================
// Philosophy & Values
// ============================================================================

export const philosophyPillars = [
  {
    title: 'Integrity',
    description:
      'Trust is the foundation of every relationship. We act with transparency, accountability and the highest ethical standard. Mutual respect is of paramount importance to us.',
    icon: 'integrity',
  },
  {
    title: 'Partnership',
    description:
      'Long-term success is built together. We value partners over customers.',
    icon: 'partnership',
  },
  {
    title: 'Momentum',
    description:
      'We specialize in recognizing when the right people, ideas, capital and timing are aligned. Acting on these moments with confidence is what transforms opportunity into enduring value.',
    icon: 'momentum',
  },
  {
    title: 'Resilience',
    description:
      'Markets evolve, opportunities change, but disciplined investing and adaptability create lasting success.',
    icon: 'resilience',
  },
  {
    title: 'Precision',
    description:
      'We believe consistent outcomes and responsible risk-management are achieved by careful analysis, attention to detail and disciplined high-speed execution.',
    icon: 'precision',
  },
];

export const values = [
  {
    title: 'Integrity',
    description:
      'We operate with unwavering ethical standards. Transparency and honesty are the foundations of every relationship we build.',
  },
  {
    title: 'Partnership',
    description:
      'We believe in the power of collaboration. Our success is measured by the success of our partners and portfolio companies.',
  },
  {
    title: 'Precision',
    description:
      'From deal structuring to execution, we approach every detail with meticulous care. Excellence is in the details.',
  },
  {
    title: 'Momentum',
    description:
      'We identify and harness momentum — the critical force that transforms potential into exceptional outcomes.',
  },
  {
    title: 'Resilience',
    description:
      'We build for the long term. Through market cycles and challenges, our resolve and commitment remain unshaken.',
  },
];

export const whyFlowstate = [
  {
    title: 'Unmatched Precision',
    description:
      'Every investment is researched, analyzed, and structured with rigorous attention to detail. We leave nothing to chance.',
  },
  {
    title: 'Strategic Partnerships',
    description:
      'Our network spans industries and continents, giving our partners access to opportunities that others cannot reach.',
  },
  {
    title: 'Proven Execution',
    description:
      'From deal sourcing to post-investment management, our team has a track record of delivering results across sectors.',
  },
  {
    title: 'Momentum-Driven Timing',
    description:
      'We enter markets and investments at the inflection point — capturing value before it becomes apparent to the broader market.',
  },
  {
    title: 'Long-Term Commitment',
    description:
      'We invest alongside our partners with aligned incentives. Our capital and expertise remain engaged for the duration.',
  },
];

// ============================================================================
// Sectors
// ============================================================================
export interface Sector {
  title: string;
  subtitle: string;
  description: string;
  whereWeInvest: string;
  ourApproach: string;
  image?: string;
}

export const sectors: Sector[] = [
  {
    title: 'Real Estate',
    subtitle: 'Real Estate',
    description:
      'Real estate has always been one of the cornerstones of wealth creation. At Flowstate Capital, we invest in carefully selected residential, commercial and hospitality assets across Saudi Arabia, Finland, the Netherlands and Switzerland, focusing on markets where long-term demographic trends, economic development and local expertise create sustainable opportunities.\n\nThrough our proprietary investment funds, we combine our own capital with capital from our trusted investor network to acquire, develop and actively manage high-quality real estate. Our involvement extends well beyond financing. Together with local partners and industry specialists, we contribute strategic direction, operational expertise and international market access to maximise long-term value.',
    whereWeInvest:
      'Residential developments with strong long-term fundamentals\nCommercial real estate in established European markets\nHospitality assets in high-potential destinations\nStrategic developments and redevelopment projects in Saudi Arabia\nSelective off-market investment opportunities',
    ourApproach:
      'We believe successful real estate investing is built on disciplined acquisitions, active asset management and strong local partnerships. Every investment is evaluated not only on financial performance, but also on its ability to create lasting value for investors, communities and future generations.',
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80',
  },
  {
    title: 'Artificial Intelligence',
    subtitle: 'AI',
    description:
      'Artificial Intelligence is not just one of our investment sectors—it is embedded in the core of everything we do. At Flowstate Capital, we believe AI will fundamentally reshape every industry, transforming the way businesses operate, make decisions and create value.\n\nOur investment strategy spans the entire AI ecosystem, from decentralized compute infrastructure and enterprise AI platforms to intelligent financial technologies and next-generation developer tools. We actively support companies building the infrastructure that powers tomorrow\'s AI economy, while investing in applications that solve real-world challenges across finance, healthcare, legal services and other industries.\n\nBeyond investing, we implement Artificial Intelligence throughout our own organisation and portfolio companies. By integrating AI into investment analysis, financial processes, operational workflows and strategic decision-making, we help our businesses operate more efficiently, scale faster and remain competitive in an increasingly AI-driven world.',
    whereWeInvest:
      'Decentralized compute infrastructure and orchestration\nEnterprise Artificial Intelligence platforms\nAI-powered financial technologies and automation\nDeveloper tools and infrastructure\nVertical AI solutions across finance, healthcare, legal services and real estate',
    ourApproach:
      'We invest in visionary founders developing technologies that will define the next generation of Artificial Intelligence. Beyond capital, we contribute operational expertise, international partnerships and access to a global ecosystem of technology, infrastructure and strategic investors, helping our portfolio companies accelerate sustainable growth.',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80',
  },
  {
    title: 'Life Science & Pharma',
    subtitle: 'Life Science & Pharma',
    description:
      'Advances in life sciences and pharmaceutical innovation have the potential to improve millions of lives. At Flowstate Capital, we invest in companies developing the next generation of healthcare solutions, with a particular focus on plant-based medicine and personalized medicine.\n\nOur approach combines strategic investment with deep industry knowledge and active operational involvement. Working alongside founders, management teams and regulatory specialists, we support companies throughout every stage of their growth—from product development and regulatory strategy to commercialization, international expansion and strategic partnerships.\n\nThrough our international network of pharmaceutical experts, manufacturers, researchers and commercial partners, we help innovative healthcare companies transform scientific breakthroughs into sustainable businesses with global impact.',
    whereWeInvest:
      'Plant-based medicine\nPersonalized medicine\nPharmaceutical manufacturing and commercialization\nGMP and GDP infrastructure\nHealthcare technologies and innovative treatment platforms\nPharmaceutical supply chains and strategic distribution',
    ourApproach:
      'We invest in companies that combine scientific innovation with clear commercial potential. Beyond capital, we provide strategic guidance, regulatory expertise, international partnerships and operational support to accelerate sustainable growth while delivering meaningful value for patients, investors and society.',
    image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80',
  },
  {
    title: 'Asset Management',
    subtitle: 'Asset Management',
    description:
      'At Flowstate Capital, asset management is built around long-term partnerships, disciplined investing and carefully structured investment opportunities. Through our AFM-licensed investment platform Aberfeld, we manage proprietary investment funds and provide professional asset management services for a select group of investors within our international network.\n\nComplementing these activities, our Luxembourg operations specialize in Alternative Investment Funds (AIFs), cross-border investment structures and institutional investment vehicles, providing flexible solutions for professional investors, family offices and strategic partners across multiple jurisdictions.\n\nOur investment philosophy extends beyond portfolio management. By combining disciplined capital allocation with active involvement, strategic expertise and international market access, we help investors participate in carefully selected opportunities across real estate, artificial intelligence, life science & pharma and alternative investments.',
    whereWeInvest:
      'Proprietary investment funds\nAlternative Investment Funds (AIFs)\nCross-border investment structures\nPrivate equity and co-investments\nReal estate and alternative assets\nTailored investment solutions for professional investors and family offices',
    ourApproach:
      'We believe successful asset management is built on alignment. By investing alongside our partners and combining institutional investment structures with entrepreneurial thinking, we create transparent, flexible and long-term investment solutions designed to preserve and grow capital across generations.',
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80',
  },
];

// ============================================================================
// Services / Pillars
// ============================================================================

export const servicePillars = [
  {
    title: 'Finance',
    description:
      'Managing assets and providing strategic investment across multiple jurisdictions and asset classes. Our financial expertise ensures optimal capital allocation and risk management.',
    gradient: 'from-[#162A22] to-[#1a3228]',
  },
  {
    title: 'Network',
    description:
      'Unparalleled access to a global network of experts, institutional investors, strategic partners, and industry leaders across the sectors we serve.',
    gradient: 'from-[#162A22] to-[#1e382c]',
  },
  {
    title: 'Legal, Tax & Compliance',
    description:
      'Comprehensive legal, tax, and compliance services across Switzerland, Netherlands, Luxembourg, Saudi Arabia, and the USA, ensuring regulatory excellence in every jurisdiction.',
    gradient: 'from-[#162A22] to-[#223e30]',
  },
  {
    title: 'Business Development',
    description:
      'Marketing, sales assistance, and go-to-market strategy support for portfolio companies and partners, accelerating growth and market penetration.',
    gradient: 'from-[#162A22] to-[#264434]',
  },
  {
    title: 'Strategy',
    description:
      'Innovative ideas, execution support, and strategic guidance to help our partners achieve their most ambitious goals. We turn vision into reality.',
    gradient: 'from-[#162A22] to-[#2a4a38]',
  },
];

// ============================================================================
// Portfolio Companies
// ============================================================================

export interface PortfolioCompany {
  name: string;
  country: string;
  industry: string;
  description: string;
  extendedDescription?: string;
  website?: string;
  linkedin?: string;
  logo?: string;
}

export const portfolioCompanies: PortfolioCompany[] = [
  {
    name: 'Aberfeld',
    country: 'Netherlands',
    industry: 'Asset Management',
    description:
      'AFM-licensed asset management platform providing professional investment management services.',
    extendedDescription:
      'Based in the Netherlands, Aberfeld is an AFM-licensed asset management platform that delivers institutional-grade investment solutions to sophisticated investors across multiple asset classes. Our platform combines rigorous risk management with strategic asset allocation, serving as a cornerstone of Flowstate Capital\'s asset management vertical.',
    website: 'https://aberfeld.com',
    linkedin: 'https://linkedin.com/company/aberfeld',
    logo: aberfeldLogo,
  },
  {
    name: 'Easy Finance',
    country: 'Netherlands',
    industry: 'Fintech / AI',
    description:
      'AI-powered bookkeeping and accountancy platform that automates financial administration.',
    extendedDescription:
      'Easy Finance is revolutionizing SME financial administration through its AI-powered bookkeeping and accountancy platform. By combining cutting-edge artificial intelligence with expert human oversight, Easy Finance delivers accurate, real-time financial insights that empower business owners to make informed decisions.',
    website: 'https://easyfinance.nl',
    linkedin: 'https://linkedin.com/company/easyfinance',
    logo: easyfinanceLogo,
  },
  {
    name: 'Reflectum',
    country: 'Netherlands',
    industry: 'B2B Services',
    description:
      'International B2B mediation services connecting businesses across borders.',
    extendedDescription:
      'Reflectum is an international B2B mediation firm that bridges businesses across European and Middle Eastern markets. Through tailored matchmaking and cross-border commercial solutions, Reflectum enables companies to expand their reach and forge strategic partnerships that drive sustainable growth.',
    website: 'https://reflectum.com',
    linkedin: 'https://linkedin.com/company/reflectum',
    logo: reflectumLogo,
  },
  {
    name: 'Your Lapland',
    country: 'Finland',
    industry: 'Hospitality',
    description:
      'Boutique hotel in Finnish Lapland offering unique Arctic luxury experiences.',
    extendedDescription:
      'Nestled in the pristine wilderness of Finnish Lapland, Your Lapland offers discerning travelers an unparalleled Arctic luxury experience. From mesmerising Northern Lights views to authentic Sami culture encounters, every stay is crafted to create lifelong memories at the crossroads of nature and refined comfort.',
    website: 'https://yourlapland.com',
    linkedin: 'https://linkedin.com/company/yourlapland',
    logo: yourLaplandLogo,
  },
  {
    name: 'Alpine Hotel Reich',
    country: 'Switzerland',
    industry: 'Hospitality',
    description:
      'Boutique hotel and restaurant in the Swiss Alps combining tradition with modern comfort.',
    extendedDescription:
      'Situated in the breathtaking Swiss Alps, Alpine Hotel Reich redefines Alpine hospitality by seamlessly blending century-old traditions with contemporary luxury. Our boutique property offers world-class cuisine, a curated wine cellar, and year-round access to Switzerland\'s most spectacular natural playground.',
    website: 'https://alpinehotelreich.ch',
    linkedin: 'https://linkedin.com/company/alpinehotelreich',
    logo: alpineHotelReichLogo,
  },
  {
    name: 'Swiss Virtual Offices',
    country: 'Switzerland',
    industry: 'Professional Services',
    description:
      'Legal, tax, compliance, and domicile services for international companies seeking a Swiss presence.',
    extendedDescription:
      'Swiss Virtual Offices provides comprehensive legal, tax, compliance, and corporate domicile solutions for international companies and high-net-worth individuals seeking to establish or maintain a Swiss corporate presence. Their deep expertise in Swiss regulatory frameworks ensures seamless market entry and ongoing compliance.',
    website: 'https://swissvirtualoffices.ch',
    linkedin: 'https://linkedin.com/company/swissvirtualoffices',
    logo: swissVirtualOfficesLogo,
  },
  {
    name: 'Stellar Capital',
    country: 'Switzerland',
    industry: 'Life Science / Pharma',
    description:
      'Investment platform focused on pharmaceutical and life science opportunities.',
    extendedDescription:
      'Stellar Capital is a specialized investment platform deploying strategic capital into high-potential pharmaceutical and life science ventures. By combining deep scientific expertise with rigorous investment discipline, Stellar Capital identifies and nurtures breakthrough therapies and medical technologies that have the potential to transform patient outcomes globally.',
    website: 'https://stellarcapital.ch',
    linkedin: 'https://linkedin.com/company/stellarcapital',
    logo: stellarLogo,
  },
  {
    name: 'Smart Partners',
    country: 'Saudi Arabia',
    industry: 'Real Estate & Trading',
    description:
      'Real estate development, trading, and market access services in Saudi Arabia.',
    extendedDescription:
      'Smart Partners serves as the gateway for international investment into the Kingdom of Saudi Arabia, offering end-to-end real estate development, trading, and market access services. With deep local expertise and strong government relationships, Smart Partners facilitates seamless cross-border transactions in one of the world\'s fastest-growing economies.',
    website: 'https://smartpartners.sa',
    linkedin: 'https://linkedin.com/company/smartpartners',
    logo: smartPartnersLogo,
  },
  {
    name: 'Belmonte Capital',
    country: 'Luxembourg',
    industry: 'Legal & Compliance',
    description:
      'Luxembourg-based legal, tax, and compliance advisory for international investment structures.',
    extendedDescription:
      'Belmonte Capital is a premier Luxembourg-based advisory firm specializing in legal, tax, and compliance solutions for international investment structures. Leveraging Luxembourg\'s sophisticated regulatory environment, Belmonte Capital provides the legal infrastructure that enables Flowstate Capital and its partners to operate with confidence across jurisdictions.',
    website: 'https://belmontecapital.lu',
    linkedin: 'https://linkedin.com/company/belmontecapital',
    logo: belmonteLogo,
  },
  {
    name: 'OpenGPU Network',
    country: 'Luxembourg',
    industry: 'Blockchain / AI Infrastructure',
    description:
      'Compute-capacity distribution platform and Layer-1 blockchain for decentralized GPU access.',
    extendedDescription:
      'OpenGPU Network is pioneering the democratization of AI compute through its innovative decentralized platform. By building a Layer-1 blockchain that connects GPU providers with AI researchers and enterprises, OpenGPU is creating a global compute-capacity marketplace that reduces costs, increases accessibility, and accelerates the pace of AI innovation.',
    website: 'https://opengpu.network',
    linkedin: 'https://linkedin.com/company/opengpunetwork',
    logo: ogpuLogo,
  },
  {
    name: 'NativelyAI',
    country: 'USA',
    industry: 'AI / Developer Tools',
    description:
      'AI developer tools, compute derivatives marketplace, and startup incubator.',
    extendedDescription:
      'NativelyAI is at the forefront of the AI revolution, building the essential infrastructure that empowers developers and enterprises to create, deploy, and scale AI-native applications. Through its developer tools platform, compute derivatives marketplace, and startup incubator, NativelyAI is accelerating the transition to an AI-driven future.',
    website: 'https://natively.ai',
    linkedin: 'https://linkedin.com/company/nativelyai',
    logo: nativelyaiLogo,
  },
];

// ============================================================================
// Helper — Group Portfolio By Territory
// ============================================================================

/** Group portfolio companies by their country for territory-based display */
export function groupByTerritory(
  companies: PortfolioCompany[]
): { territory: string; companies: PortfolioCompany[] }[] {
  const map = new Map<string, PortfolioCompany[]>();
  for (const c of companies) {
    const list = map.get(c.country) ?? [];
    list.push(c);
    map.set(c.country, list);
  }
  // Preserve order of first appearance
  const seen = new Set<string>();
  const result: { territory: string; companies: PortfolioCompany[] }[] = [];
  for (const c of companies) {
    if (!seen.has(c.country)) {
      seen.add(c.country);
      result.push({ territory: c.country, companies: map.get(c.country)! });
    }
  }
  return result;
}


// ============================================================================
// Team Members
// ============================================================================

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image?: string;
}

export const teamMembers: TeamMember[] = [
  {
    name: 'Mees Bulens',
    role: '',
    bio: 'Mees Bulens is a Saudi Arabia-based financial law specialist with extensive experience in asset management, investment structuring and institutional investments. His expertise in legal, regulatory and financial frameworks enables Flowstate Capital to structure complex international transactions while maintaining the highest standards of governance, compliance and risk management.',
    image: meesImg,
  },
  {
    name: 'Willem Leushuis Jr.',
    role: '',
    bio: 'Willem Leushuis Jr. is a Swiss-based investment professional with a background in executive recruitment, strategic investments and entrepreneurship. Actively involved in multiple Artificial Intelligence ventures, he combines a strong international network with a talent for identifying exceptional investment opportunities. Within Flowstate Capital, Willem focuses on originating investments, building strategic partnerships and driving long-term value creation across the portfolio.',
    image: willemImg,
  },
  {
    name: 'Jordi van Uden',
    role: '',
    bio: 'Jordi van Uden is a Swiss-based strategist with extensive experience in international legal practice, business development and cross-border transactions. Actively involved in various Artificial Intelligence and Life Science ventures, he combines legal expertise with commercial insight to identify, structure and scale strategic investment opportunities while supporting portfolio companies in their operational and international growth.',
    image: jordiImg,
  },
];

// ============================================================================
// News Articles (Static)
// ============================================================================

export interface NewsArticle {
  id: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  content: string;
}

export const newsArticles: NewsArticle[] = [
  {
    id: 'flowstate-mena-expansion-2026',
    title: 'Flowstate Capital Launches Strategic Expansion Across MENA Region',
    date: 'January 12, 2026',
    category: 'Corporate Update',
    excerpt:
      'Flowstate Capital deepens its footprint in the Middle East & North Africa, capitalising on Saudi Arabia\'s Vision 2030 momentum and the region\'s accelerating economic transformation.',
    content:
      'Flowstate Capital has announced a major strategic expansion across the Middle East and North Africa, establishing new partnerships and investment vehicles to capitalise on the region\'s unprecedented economic transformation. The expansion aligns with Saudi Arabia\'s Vision 2030 initiative, which has entered its most ambitious phase yet with over $1 trillion in giga-project investments underway across NEOM, the Red Sea Project, and Diriyah Gate. Flowstate will deploy capital across real estate development, AI infrastructure, and healthcare — three sectors where the Kingdom has identified critical national priorities. The firm has established a dedicated MENA investment desk in Jeddah, led by senior partners with deep regional expertise, to originate and manage opportunities across the GCC and broader Middle East.',
  },
  {
    id: 'open-gpu-q1-milestone',
    title: 'OpenGPU Network Reaches Key Technical Milestone — AI Compute Goes Decentralised',
    date: 'March 5, 2026',
    category: 'Portfolio News',
    excerpt:
      'Flowstate Capital portfolio company OpenGPU Network successfully completes its mainnet test phase, signalling a paradigm shift in how AI compute capacity is accessed and traded globally.',
    content:
      'OpenGPU Network, a Flowstate Capital portfolio company, has successfully completed its mainnet test phase — a pivotal milestone toward democratising access to AI compute capacity worldwide. The milestone comes at a time when global demand for AI compute has skyrocketed, with major hyperscalers reporting GPU utilisation rates above 95% and enterprise AI adoption accelerating faster than industry forecasts predicted. The OpenGPU Network platform allows GPU providers to connect directly with AI researchers and enterprises through a decentralised Layer-1 blockchain, effectively creating a global compute-capacity marketplace. Early benchmarks show cost reductions of 40-60% compared to traditional cloud providers, with latency improvements that make the platform viable for real-time AI inference workloads.',
  },
  {
    id: 'european-real-estate-2026',
    title: 'European Real Estate Market Shifts: Flowstate Capital\'s Strategic Positioning Pays Off',
    date: 'April 22, 2026',
    category: 'Market Analysis',
    excerpt:
      'As European commercial real estate undergoes its most significant recalibration in a decade, Flowstate Capital\'s selective, value-oriented strategy is delivering resilient returns across its portfolio.',
    content:
      'European commercial real estate is navigating its most significant market recalibration since the 2008 financial crisis. Shifting interest rate expectations, evolving workplace patterns, and new sustainability regulations are reshaping asset valuations across the continent. Flowstate Capital\'s selective investment approach — focused on prime residential, hospitality, and strategic redevelopment — is proving particularly resilient in this environment. The firm\'s hospitality assets in Finland and Switzerland have seen RevPAR (Revenue Per Available Room) grow 18% year-over-year, driven by a surge in Arctic tourism and the continued strength of Swiss Alpine travel. Meanwhile, Flowstate\'s residential developments in the Netherlands and Saudi Arabia are benefiting from structural housing shortages that persist despite broader market volatility.',
  },
  {
    id: 'esg-regulation-june-2026',
    title: 'New EU ESG Regulations Take Effect: How Flowstate Capital Is Leading Compliance',
    date: 'June 8, 2026',
    category: 'ESG & Compliance',
    excerpt:
      'With the EU\'s most stringent ESG reporting standards now in force, Flowstate Capital\'s multi-jurisdictional compliance infrastructure positions the firm well ahead of the regulatory curve.',
    content:
      'June 2026 marks a watershed moment for sustainable finance in Europe, as the EU\'s enhanced Corporate Sustainability Reporting Directive (CSRD) and revised Sustainable Finance Disclosure Regulation (SFDR) come into full effect. These regulations require asset managers and investment firms to provide unprecedented levels of transparency around their ESG metrics, climate risk assessments, and sustainability outcomes. Flowstate Capital has been preparing for this regulatory shift since 2024, building a compliance infrastructure that spans its Swiss, Dutch, Luxembourgish, and Saudi Arabian operations. The firm\'s integrated ESG framework — which scores every investment against environmental impact, social contribution, and governance quality — already exceeds the new reporting thresholds. Flowstate expects these regulations to accelerate capital flows toward firms with genuine sustainability credentials, further validating the firm\'s merit-based investment philosophy.',
  },
];
// ============================================================================
// SEO Meta Tags
// ============================================================================

export interface PageMeta {
  title: string;
  description: string;
}

export const pageMeta: Record<string, PageMeta> = {
  '/': {
    title: 'Flowstate Capital — Capital in Flowstate',
    description:
      'Flowstate Capital is an international private equity firm headquartered in Switzerland, investing across Real Estate, AI, Life Science & Pharma, and Asset Management.',
  },
  '/about': {
    title: 'About — Flowstate Capital',
    description:
      'Discover the Flowstate Capital story, our mission, vision, and the team behind our success.',
  },
  '/services': {
    title: 'Services — Flowstate Capital',
    description:
      'Flowstate Capital provides comprehensive services across Finance, Network, Legal & Compliance, Business Development, and Strategy.',
  },
  '/investment-strategy': {
    title: 'Investment Strategy — Flowstate Capital',
    description:
      'Learn about Flowstate Capital\'s disciplined investment philosophy, opportunity identification, and active partnership model.',
  },
  '/portfolio': {
    title: 'Portfolio — Flowstate Capital',
    description:
      'Explore Flowstate Capital\'s portfolio of companies across Real Estate, AI, Life Science & Pharma, and Asset Management.',
  },
  '/sectors': {
    title: 'Sectors — Flowstate Capital',
    description:
      'Flowstate Capital invests in Real Estate, Artificial Intelligence, Life Science & Pharma, and Asset Management.',
  },
  '/team': {
    title: 'Team — Flowstate Capital',
    description:
      'Meet the Flowstate Capital team — experienced private equity professionals with multidisciplinary expertise.',
  },
  '/sustainability': {
    title: 'Sustainability & Compliance — Flowstate Capital',
    description:
      'Flowstate Capital\'s commitment to responsible investment, ESG integration, and regulatory compliance.',
  },
  '/news': {
    title: 'News & Insights — Flowstate Capital',
    description:
      'Latest news, investment insights, and market analysis from Flowstate Capital.',
  },
  '/contact': {
    title: 'Contact — Flowstate Capital',
    description:
      'Get in touch with Flowstate Capital. Contact our team for partnership and investment inquiries.',
  },
  '/privacy': {
    title: 'Privacy Policy — Flowstate Capital',
    description: 'Flowstate Capital Privacy Policy — how we collect, use, and protect your personal data.',
  },
  '/cookies': {
    title: 'Cookie Policy — Flowstate Capital',
    description: 'Flowstate Capital Cookie Policy — how we use cookies and similar technologies.',
  },
  '/disclaimer': {
    title: 'Disclaimer — Flowstate Capital',
    description: 'Flowstate Capital Disclaimer — important legal information about our website content.',
  },
};
