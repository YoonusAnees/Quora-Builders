import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileText,
  Lock,
  Globe,
  Cookie,
  UserCheck,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Building2,
} from 'lucide-react';
import PageWrapper from '../components/PageWrapper';
import SEO from '../components/SEO';
import { COMPANY } from '../config/company';

export default function PrivacyPolicy() {
  const lastUpdated = 'December 4, 2026';

  const sections = [
    {
      icon: Building2,
      title: '1. Who We Are & Scope (Sri Lanka PDPA Compliance)',
      body: [
        `This Privacy Policy explains how ${COMPANY.legalName} ("Quora Builders", "we", "our", or "us") collects, uses, protects, and handles personal information when you visit ${COMPANY.url}, request a construction quotation or Bill of Quantities (BOQ), upload site photos, or communicate with our engineering team.`,
        `We operate in accordance with Sri Lanka's Personal Data Protection Act No. 9 of 2022 (PDPA) and established data minimization and security practices for residential and commercial construction services in Kandy and across Central Province.`
      ]
    },
    {
      icon: FileText,
      title: '2. Information We Collect',
      list: [
        {
          label: 'Quote & Consultation Details:',
          text: 'Your full name, email address, phone number, project type, site location, and project description submitted through our quote or contact forms. We do not collect unnecessary sensitive identifiers (such as National Identity Card numbers or financial account details) on initial inquiry forms.'
        },
        {
          label: 'Site & Reference Photos (Cloudinary Upload):',
          text: 'Plot photographs, slope images, or architectural inspiration files you voluntarily upload via our quote form are transmitted directly from your browser to Cloudinary and cached locally in your browser storage so you can preview or attach them to your inquiry.'
        },
        {
          label: 'Project & Geotechnical Information:',
          text: 'Land dimensions, soil investigation notes, survey plans, and structural requirements you share during consultations or site visits.'
        },
        {
          label: 'Technical & Hosting Logs:',
          text: 'Standard web access metadata (such as browser type, device screen dimensions, referring page, and IP address) automatically processed by our hosting provider (Vercel) to serve pages securely and defend against abuse.'
        }
      ]
    },
    {
      icon: ShieldCheck,
      title: '3. How & Why We Use Your Data (Lawful Basis)',
      body: [
        'Under the PDPA, we process your information strictly on the lawful bases of your consent, fulfilling pre-contractual requests you initiate (such as preparing an estimate), and legitimate engineering business operations:'
      ],
      list: [
        {
          label: 'Quotations & BOQ Estimation:',
          text: 'Preparing itemized construction cost estimates, feasibility assessments, and material specifications.'
        },
        {
          label: 'Site Inspections & Approvals:',
          text: 'Scheduling site visits across Kandy, Peradeniya, Katugastota, Kundasale, Ampitiya, Digana, and Kadugannawa, and advising on Kandy Municipal Council, Pradeshiya Sabha, or NBRO requirements.'
        },
        {
          label: 'Client Communication:',
          text: 'Responding directly to your WhatsApp, phone, or email inquiries regarding residential builds, architectural 3D BIM planning, or renovations.'
        }
      ]
    },
    {
      icon: Lock,
      title: '4. Confidentiality of Blueprints, Site Photos & Client Plans',
      body: [
        'Construction projects involve sensitive property and architectural records. Any land survey deeds, 2D floor plans, 3D BIM models, geotechnical core-drilling reports, BOQ pricing sheets, or private property photos you share with Quora Builders are treated as strictly confidential.',
        'We never sell your contact details, and we never publish photographs, drone walkthroughs, or architectural details of private residences in our public portfolio without explicit homeowner permission.'
      ]
    },
    {
      icon: Globe,
      title: '5. Third-Party Tools, Embeds & Cross-Border Processing',
      body: [
        'To deliver a fast, frontend-driven experience, our website integrates trusted third-party services. Because some providers operate servers outside Sri Lanka, limited technical or inquiry data may be processed internationally under their respective security frameworks:'
      ],
      list: [
        {
          label: 'WhatsApp (Meta):',
          text: 'Submitting the quote form opens a pre-filled WhatsApp message directly to our estimating team so you remain in control before sending. Once sent, communication is governed by WhatsApp terms and privacy policies.'
        },
        {
          label: 'Cloudinary:',
          text: 'Used for secure frontend image uploads and fast WebP media delivery across our project portfolio and quote attachments.'
        },
        {
          label: 'Google Maps & Google Fonts:',
          text: 'Used to display our Akurana, Kandy office location map and load typography cleanly.'
        },
        {
          label: 'Elfsight Google Reviews:',
          text: 'Lazy-loaded only when you scroll near the customer reviews section to display verified Google reviews.'
        },
        {
          label: 'YouTube / Vimeo Video Embeds:',
          text: 'Used where embedded project walkthrough videos appear in our portfolio gallery.'
        }
      ]
    },
    {
      icon: Cookie,
      title: '6. Cookies & Browser Local Storage',
      body: [
        'Quora Builders keeps client-side tracking minimal. We do not run invasive ad-retargeting pixels on our own pages.',
        'Our quote uploader uses browser localStorage ("quora_builders_cloudinary_images") solely to keep track of images you uploaded during your visit so they are not lost if you refresh the page. You can remove them anytime using the "Clear all" button in the uploader or by clearing your browser site data.',
        'Embedded third-party widgets (such as Google Maps, Elfsight Reviews, or YouTube video players) may set their own functional or preference cookies when loaded. You can block or delete cookies anytime through your browser settings.'
      ]
    },
    {
      icon: UserCheck,
      title: '7. Data Security, Retention & Your Rights',
      body: [
        'We protect this website using HTTPS/TLS encryption, HTTP Strict Transport Security (HSTS), and strict Content-Security-Policy (CSP) rules, and we never expose private backend API secrets in client-side code.',
        'We retain inquiry and project records only for as long as necessary to provide quotations, execute construction contracts, honor structural warranty commitments, or satisfy statutory CIDA and legal recordkeeping requirements.',
        'Under the Sri Lanka Personal Data Protection Act, you have the right to request access to personal information we hold about you, ask for corrections, withdraw consent, or request deletion of your inquiry data or uploaded site photos.'
      ]
    }
  ];

  return (
    <PageWrapper>
      <SEO
        title="Privacy Policy | Quora Builders Kandy"
        description="Read Quora Builders' Privacy Policy covering Sri Lanka PDPA compliance, quote inquiries, client blueprint confidentiality, Cloudinary uploads, cookies, and third-party embeds."
        canonical="/privacy-policy"
      />

      {/* Sub-Hero Header */}
      <section className="relative bg-primary text-white py-16 sm:py-20 overflow-hidden border-b border-primary-light/30">
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-4">
          <div className="flex items-center space-x-2">
            <span className="w-8 h-1 bg-accent rounded" />
            <span className="text-accent uppercase tracking-widest text-xs font-bold">
              Legal & Data Protection
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Privacy <span className="text-accent">Policy</span>
          </h1>
          <p className="text-gray-300 max-w-2xl text-sm sm:text-base leading-relaxed">
            How {COMPANY.legalName} collects, safeguards, and respects your personal data, site photographs, and architectural blueprints.
          </p>
          <p className="text-xs font-bold uppercase tracking-wider text-accent/90">
            Last Updated: {lastUpdated}
          </p>
        </div>
      </section>

      {/* Policy Sections */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <article
                key={sec.title}
                className="bg-neutral-light border border-gray-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-primary text-accent shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-primary tracking-tight">
                    {sec.title}
                  </h2>
                </div>

                {sec.body && (
                  <div className="space-y-3 text-sm text-neutral-muted leading-relaxed">
                    {sec.body.map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                )}

                {sec.list && (
                  <ul className="space-y-2.5 text-sm text-neutral-muted leading-relaxed pt-1">
                    {sec.list.map((item) => (
                      <li key={item.label} className="flex items-start gap-2.5">
                        <span className="h-2 w-2 rounded-full bg-accent mt-2 shrink-0" />
                        <span>
                          <strong className="text-primary font-bold">{item.label}</strong>{' '}
                          {item.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}

          {/* Privacy Contact Box */}
          <div className="bg-primary text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-primary-light space-y-5">
            <div className="space-y-2">
              <span className="text-accent text-xs font-black uppercase tracking-widest">
                8. Privacy Inquiries & Data Requests
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold">
                Contact Our Data Protection Point of Contact
              </h2>
              <p className="text-gray-300 text-sm leading-relaxed max-w-2xl">
                To request access, correction, or deletion of your inquiry details or uploaded site images, or to ask any question about this Privacy Policy, please reach us directly:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span className="text-gray-200">{COMPANY.address.formatted}</span>
              </div>
              <a
                href={`mailto:${COMPANY.email}`}
                className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg p-4 flex items-center gap-3 transition-colors"
              >
                <Mail className="w-4 h-4 text-accent shrink-0" />
                <span className="text-gray-200 truncate">{COMPANY.email}</span>
              </a>
              <a
                href={`tel:${COMPANY.phoneRaw}`}
                className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg p-4 flex items-center gap-3 transition-colors"
              >
                <Phone className="w-4 h-4 text-accent shrink-0" />
                <span className="text-gray-200">{COMPANY.phone}</span>
              </a>
            </div>

            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-primary font-bold text-xs sm:text-sm px-5 py-3 rounded-lg transition-colors"
              >
                <span>Back to Contact Page</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
