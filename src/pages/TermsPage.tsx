import React from 'react';
import { Link } from 'react-router-dom';

export function TermsPage() {
  return (
    <div className="min-h-screen bg-shield-bg-light">
      {/* Header */}
      <div className="bg-shield-black py-16 px-4 text-center">
        <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-shield-off-white uppercase tracking-tight mb-4">
          Terms of Service
        </h1>
        <p className="text-shield-silver text-base max-w-xl mx-auto">
          Last updated: December 2026
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white border-[1.5px] border-shield-border-l rounded-2xl p-8 space-y-8">

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">1. Introduction and Scope</h2>
            <p className="text-shield-text-lm leading-relaxed mb-3">
              These Terms of Service (&quot;Terms&quot;) govern your access to and use of the DefJobs platform (&quot;Platform&quot;), accessible at defjobs.eu, operated by Martin Shon, IČO: 21047987 (&quot;we&quot;, &quot;us&quot;, &quot;DefJobs&quot;).
            </p>
            <p className="text-shield-text-lm leading-relaxed">
              By accessing or using the Platform, you agree to these Terms, our{' '}
              <Link to="/privacy" className="text-shield-navy-lt hover:underline">Privacy Policy</Link>, and our{' '}
              <Link to="/cookies" className="text-shield-navy-lt hover:underline">Cookie Policy</Link>.
              If you do not agree, please do not use the Platform.
            </p>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">2. Definitions</h2>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li><strong>&quot;Platform&quot;</strong> - the DefJobs website at defjobs.eu and all associated services</li>
              <li><strong>&quot;User&quot;</strong> - any person who accesses the Platform, including Candidates and Employers</li>
              <li><strong>&quot;Candidate&quot;</strong> - an individual who browses listings, applies, submits a CV to the talent pool, or subscribes to alerts</li>
              <li><strong>&quot;Employer&quot;</strong> - a company or its representative that submits job listings or purchases services</li>
              <li><strong>&quot;External listing&quot;</strong> - a listing that leads to the employer&apos;s own website, where the application is completed</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">3. Services Description</h2>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">3.1 For Candidates (free)</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>Browse and search job listings in European defense and aerospace</li>
              <li>Apply to listings with a CV upload (the employer receives your application through a secure portal)</li>
              <li>Submit your CV to the talent pool</li>
              <li>Subscribe to job alerts</li>
            </ul>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">3.2 For Employers (paid)</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>Submit job listings under the selected pricing plan. We review every listing before it is published</li>
              <li>Receive candidate applications through a secure employer portal link</li>
              <li>Optional services such as social media promotion, as described on the pricing page</li>
            </ul>
            <p className="text-shield-text-lm leading-relaxed text-sm mt-2">
              Pricing is on the <Link to="/pricing" className="text-shield-navy-lt hover:underline">Pricing page</Link>. All prices exclude VAT unless stated otherwise.
            </p>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">3.3 External listings</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>We may publish short summaries, written by us, of publicly available job openings, with a link to the employer&apos;s own careers page</li>
              <li>DefJobs is not affiliated with these employers and does not imply any partnership or endorsement</li>
              <li>Applications for external listings are made on the employer&apos;s website and are governed by the employer&apos;s own terms and privacy policy. DefJobs does not receive them</li>
              <li>We count anonymous clicks on the apply button (listing ID and timestamp only)</li>
              <li>An employer may ask us to remove an external listing at any time by writing to{' '}
                <a href="mailto:hello@defjobs.eu" className="text-shield-navy-lt hover:underline">hello@defjobs.eu</a>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">4. User Obligations</h2>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">4.1 General obligations</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>Provide accurate and truthful information</li>
              <li>Do not impersonate others or misrepresent affiliation</li>
              <li>Do not use the Platform for unlawful purposes</li>
              <li>Do not scrape, copy, or access data by automated means</li>
              <li>Do not upload malicious files or interfere with platform security</li>
            </ul>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">4.2 Employer-specific obligations</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>Submit only genuine, lawful job listings for real positions, on behalf of the company named in the listing</li>
              <li>Do not post discriminatory listings (EU Directive 2000/78/EC, Czech Act No. 198/2009 Coll.)</li>
              <li>Process candidate data received via the Platform in compliance with GDPR as an independent controller</li>
              <li>Do not use candidate data beyond recruitment for the specific position applied for</li>
              <li>Do not share candidate CVs with third parties without the candidate&apos;s consent</li>
              <li>Keep your employer portal link confidential and do not share it with unauthorized persons</li>
              <li>Do not bulk-download or scrape candidate data from the employer portal</li>
              <li>Delete downloaded CVs once the recruitment process for the relevant position is complete</li>
            </ul>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">4.3 Candidate-specific obligations</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>Submit only your own CV and personal information</li>
              <li>Do not submit fraudulent or misleading applications</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">5. Listing Review</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm">
              Listings submitted through the Platform are published only after our review. We may refuse, edit, unpublish or remove any listing that violates these Terms, appears fraudulent or misleading, or does not match the Platform&apos;s focus on defense, aerospace and security. Submitting a listing or purchasing a plan does not guarantee publication.
            </p>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">6. Payments and Refunds</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm mb-3">
              Payments are processed via Stripe Payments Europe Ltd. Payment is due at the time of purchase, in EUR, subject to applicable VAT.
            </p>
            <p className="text-shield-text-lm leading-relaxed text-sm">
              <strong>Refund policy:</strong> full refund within 14 days if the listing has not yet been published. After publication, refunds are handled case by case. Contact{' '}
              <a href="mailto:hello@defjobs.eu" className="text-shield-navy-lt hover:underline">hello@defjobs.eu</a> for refund requests.
            </p>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">7. Intellectual Property</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm mb-3">
              Platform content, design and software are our property. Employers retain ownership of their listing content and grant us a non-exclusive license to display it. Candidates retain ownership of their CVs and, by applying or submitting to the talent pool, consent to their use as described in the Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">8. Limitation of Liability</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm mb-3">
              DefJobs is an intermediary. We do not guarantee employment outcomes, verify all posted information, or become party to employment contracts. We are not responsible for the content of third-party websites, including the employers&apos; websites that external listings link to.
            </p>
            <p className="text-shield-text-lm leading-relaxed text-sm">
              Maximum liability: the amount paid to DefJobs in the 12 months preceding the claim, or EUR 100, whichever is greater, to the extent permitted by law.
            </p>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">9. Account Termination</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm">
              We may suspend or terminate access for violations of these Terms, fraudulent content or misuse of data. You may stop using the Platform at any time or contact{' '}
              <a href="mailto:hello@defjobs.eu" className="text-shield-navy-lt hover:underline">hello@defjobs.eu</a> to have your data removed.
            </p>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">10. Governing Law</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm mb-3">
              Czech law applies. Disputes are resolved by the competent Czech courts.
            </p>
            <p className="text-shield-text-lm leading-relaxed text-sm">
              For consumer disputes, EU residents may use the Online Dispute Resolution (ODR) platform at{' '}
              <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-shield-navy-lt hover:underline">
                ec.europa.eu/consumers/odr
              </a>.
            </p>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">11. Transparency</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm mb-3">
              In line with EU Digital Services Act principles:
            </p>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>Promoted listings are labeled &quot;Featured&quot;</li>
              <li>By default, listings are shown newest first</li>
              <li>Externally linked listings are labeled &quot;External&quot;</li>
              <li>We do not sell ad space to unrelated third parties</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">12. Changes</h2>
            <p className="text-shield-text-lm leading-relaxed">
              We will announce material changes with a notice on the Platform and, where we have a contact address, by email to Employers with an active purchase. Updated Terms take effect 30 days after the notice. Continued use constitutes acceptance.
            </p>
          </section>

        </div>
      </div>
    </div>
  );
}