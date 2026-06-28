import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';

export default function PrivacyPolicy() {
  return (
    <>
      <PageMeta path="/privacy" />

      {/* Hero */}
      <section className="bg-brand-green pt-24 lg:pt-32 pb-16 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <ScrollReveal>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">
              Privacy Policy
            </h1>
            <p className="mt-4 text-white/60">Last updated: January 2025</p>
          </ScrollReveal>
        </div>
      </section>

      <SectionWrapper>
        <ScrollReveal>
          <div className="max-w-4xl mx-auto prose prose-sm sm:prose">
            <div className="space-y-6 text-brand-black/70 leading-relaxed">
              <section>
                <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">1. Introduction</h2>
                <p>
                  Flowstate Capital ("we," "our," "us") respects your privacy and is committed to protecting
                  your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard
                  your information when you visit our website.
                </p>
              </section>

              <section>
                <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">2. Information We Collect</h2>
                <p>We may collect the following types of information:</p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li><strong>Personal Identification Information:</strong> Name, email address, phone number, company name.</li>
                  <li><strong>Usage Data:</strong> Information about how you interact with our website, including pages visited and time spent.</li>
                  <li><strong>Technical Data:</strong> IP address, browser type, device information, and cookies.</li>
                </ul>
              </section>

              <section>
                <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">3. How We Use Your Information</h2>
                <p>We use the collected information for the following purposes:</p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li>To respond to your inquiries and provide requested information.</li>
                  <li>To improve our website and user experience.</li>
                  <li>To send relevant communications about our services and investment opportunities.</li>
                  <li>To comply with legal and regulatory obligations.</li>
                </ul>
              </section>

              <section>
                <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">4. Data Protection</h2>
                <p>
                  We implement appropriate technical and organizational measures to protect your personal data
                  against unauthorized access, alteration, disclosure, or destruction. We use secure servers,
                  encryption, and access controls to safeguard your information.
                </p>
              </section>

              <section>
                <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">5. Your Rights</h2>
                <p>Depending on your jurisdiction, you may have the right to:</p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li>Access your personal data held by us.</li>
                  <li>Request correction of inaccurate data.</li>
                  <li>Request deletion of your data (subject to legal obligations).</li>
                  <li>Object to or restrict processing of your data.</li>
                  <li>Data portability.</li>
                </ul>
              </section>

              <section>
                <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">6. Contact</h2>
                <p>
                  If you have any questions about this Privacy Policy or wish to exercise your data rights,
                  please contact us at{' '}
                  <a href="mailto:contact@flowstates.capital" className="text-brand-green underline">
                    contact@flowstates.capital
                  </a>.
                </p>
              </section>
            </div>
          </div>
        </ScrollReveal>
      </SectionWrapper>
    </>
  );
}