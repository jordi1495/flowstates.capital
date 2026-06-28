import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';

export default function CookiePolicy() {
  return (
    <>
      <PageMeta path="/cookies" />

      {/* Hero */}
      <section className="bg-brand-green pt-24 lg:pt-32 pb-16 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <ScrollReveal>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">
              Cookie Policy
            </h1>
            <p className="mt-4 text-white/60">Last updated: January 2025</p>
          </ScrollReveal>
        </div>
      </section>

      <SectionWrapper>
        <ScrollReveal>
          <div className="max-w-4xl mx-auto space-y-6 text-brand-black/70 leading-relaxed">
            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">1. What Are Cookies</h2>
              <p>
                Cookies are small text files that are placed on your device when you visit a website.
                They are widely used to make websites work more efficiently, enhance user experience,
                and provide information to website owners.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">2. How We Use Cookies</h2>
              <p>We use cookies for the following purposes:</p>
              <ul className="list-disc pl-6 space-y-2 mt-2">
                <li><strong>Essential Cookies:</strong> Required for the website to function properly.</li>
                <li><strong>Analytics Cookies:</strong> Help us understand how visitors interact with our website.</li>
                <li><strong>Preference Cookies:</strong> Remember your settings and preferences.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">3. Managing Cookies</h2>
              <p>
                You can control and manage cookies in your browser settings. Most browsers allow you to
                block or delete cookies. However, please note that blocking certain cookies may affect
                the functionality of our website.
              </p>
              <p className="mt-2">
                To learn how to manage cookies in popular browsers, visit the browser's help section:
              </p>
              <ul className="list-disc pl-6 space-y-1 mt-2">
                <li>Google Chrome</li>
                <li>Mozilla Firefox</li>
                <li>Safari</li>
                <li>Microsoft Edge</li>
              </ul>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">4. Third-Party Cookies</h2>
              <p>
                We may use third-party services (such as analytics providers) that place cookies on
                our website. These third parties have their own cookie policies governing the use of
                data collected through cookies.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">5. Contact</h2>
              <p>
                If you have questions about our use of cookies, please contact us at{' '}
                <a href="mailto:contact@flowstates.capital" className="text-brand-green underline">
                  contact@flowstates.capital
                </a>.
              </p>
            </section>
          </div>
        </ScrollReveal>
      </SectionWrapper>
    </>
  );
}