import PageMeta from '../components/PageMeta';
import SectionWrapper from '../components/SectionWrapper';
import ScrollReveal from '../components/ScrollReveal';

export default function Disclaimer() {
  return (
    <>
      <PageMeta path="/disclaimer" />

      {/* Hero */}
      <section className="bg-brand-green pt-24 lg:pt-32 pb-16 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <ScrollReveal>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-white">
              Disclaimer
            </h1>
            <p className="mt-4 text-white/60">Last updated: January 2025</p>
          </ScrollReveal>
        </div>
      </section>

      <SectionWrapper>
        <ScrollReveal>
          <div className="max-w-4xl mx-auto space-y-6 text-brand-black/70 leading-relaxed">
            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">General Information</h2>
              <p>
                The information provided on this website is for general informational purposes only
                and does not constitute investment advice, an offer to sell, or a solicitation of an
                offer to buy any security or financial instrument.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">No Investment Advice</h2>
              <p>
                Nothing on this website constitutes investment, legal, tax, or other professional advice.
                You should consult with appropriate qualified professionals before making any investment
                decisions. Past performance is not indicative of future results.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">Forward-Looking Statements</h2>
              <p>
                This website may contain forward-looking statements regarding future events or the future
                financial performance of Flowstate Capital or its portfolio companies. These statements
                are based on current expectations and assumptions and involve known and unknown risks
                that could cause actual results to differ materially.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">Limitation of Liability</h2>
              <p>
                Flowstate Capital and its affiliates shall not be liable for any direct, indirect,
                incidental, consequential, or punitive damages arising out of your access to, or use of,
                this website. We make no representations or warranties about the accuracy or completeness
                of the information on this website.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">Third-Party Links</h2>
              <p>
                This website may contain links to third-party websites. These links are provided for
                convenience only. Flowstate Capital does not endorse or assume responsibility for the
                content, privacy policies, or practices of any third-party websites.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-brand-green mb-3">Contact</h2>
              <p>
                If you have questions about this disclaimer, please contact us at{' '}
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