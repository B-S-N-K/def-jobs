import React from 'react';
import { Link } from 'react-router-dom';

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-shield-bg-light">
      {/* Header */}
      <div className="bg-shield-black py-16 px-4 text-center">
        <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-shield-off-white uppercase tracking-tight mb-4">
          Privacy Policy
        </h1>
        <p className="text-shield-silver text-base max-w-xl mx-auto">
          Last updated: December 2026
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white border-[1.5px] border-shield-border-l rounded-2xl p-8 space-y-8">

          {/* 1. DATA CONTROLLER */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">1. Data Controller</h2>
            <p className="text-shield-text-lm leading-relaxed mb-3">
              DefJobs (defjobs.eu) is a job board connecting civilian professionals with European defense and aerospace employers.
            </p>
            <ul className="text-shield-text-lm space-y-1.5 text-sm leading-relaxed">
              <li><strong>Controller:</strong> Martin Shon, IČO: 21047987</li>
              <li><strong>Address:</strong> Available upon request via hello@defjobs.eu</li>
              <li><strong>Email:</strong> <a href="mailto:hello@defjobs.eu" className="text-shield-navy-lt hover:underline">hello@defjobs.eu</a></li>
            </ul>
            <p className="text-shield-text-lm leading-relaxed text-sm mt-3">
              Personal data is processed in accordance with Regulation (EU) 2016/679 (GDPR), Czech Act No. 110/2019 Coll. on personal data processing, and the ePrivacy Directive (2002/58/EC) as transposed into Czech law.
            </p>
          </section>

          {/* 2. DATA SUBJECTS */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">2. Whose Data We Process</h2>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li><strong>Candidates</strong> - people who apply for a listing, submit a CV to the talent pool, or sign up for job alerts</li>
              <li><strong>Employers</strong> - representatives of companies that submit job listings or purchase services</li>
              <li><strong>Website visitors</strong> - anyone who visits defjobs.eu</li>
            </ul>
          </section>

          {/* 3. WHAT DATA WE COLLECT */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">3. What Personal Data We Collect</h2>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">3.1 Data you provide</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li><strong>Job applications</strong> (listings published on DefJobs): full name, email address, optional cover message, CV as a PDF file</li>
              <li><strong>Talent pool:</strong> full name, email address, job function, preferred location, optional introduction, CV as a PDF file</li>
              <li><strong>Job alerts:</strong> email address and the search filters you had selected (keyword, location, department, employment type)</li>
              <li><strong>Contact form:</strong> name, email address, message</li>
              <li><strong>Employer listings:</strong> company name and the content of the listing (title, location, salary, description). If an employer receives a portal link, we store the contact name and email address used for it</li>
              <li><strong>Payments:</strong> processed by Stripe. We receive the customer email address, the amount and the selected plan. We never see your card details</li>
            </ul>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">3.2 Data collected automatically</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li><strong>Technical data:</strong> IP address, browser type and similar information are processed by our hosting provider as part of normal server operation and are kept in technical logs for a limited period set by the provider</li>
              <li><strong>Abuse protection:</strong> to limit the number of requests to our forms, your IP address is held temporarily in the memory of our server. It is not stored in our database</li>
              <li><strong>External listings:</strong> when you click the apply button on an external listing, we record only the listing ID and a timestamp. No IP address, browser data or user identifier is stored</li>
              <li><strong>Analytics (Google Analytics 4)</strong> and <strong>advertising (Meta Pixel):</strong> only with your consent, see our <Link to="/cookies" className="text-shield-navy-lt hover:underline">Cookie Policy</Link></li>
            </ul>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">3.3 Data we do not ask for</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>Special categories of personal data (Article 9 GDPR), such as health, religion, political opinions or ethnic origin. Please do not include them in your CV or messages</li>
              <li>Data about criminal convictions (Article 10 GDPR)</li>
              <li>We do not use automated decision-making or profiling that produces legal effects (Article 22 GDPR)</li>
            </ul>
          </section>

          {/* 4. PURPOSES AND LEGAL BASES */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">4. Purposes and Legal Bases</h2>

            <div className="space-y-5">
              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.1 Job applications</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> make your application and CV available to the employer of the listing through a secure employer portal.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> steps taken at your request before entering into a contract (Art. 6(1)(b)) and your consent (Art. 6(1)(a)).</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> deleted no later than 6 months after the application date.</p>
              </div>

              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.2 Talent pool</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> keep your CV and profile on file, consider you for suitable opportunities, and share them with relevant employers.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> your consent (Art. 6(1)(a)).</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> until you withdraw consent, and in any case deleted no later than 12 months after submission.</p>
              </div>

              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.3 Job alerts</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> keep your email address and search filters so that we can notify you about new matching listings.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> your consent (Art. 6(1)(a)).</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> until you withdraw consent, and in any case deleted no later than 12 months after sign-up.</p>
              </div>

              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.4 Employer listings and payments</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> receive and publish listings, provide employer portal links, process payments.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> performance of a contract (Art. 6(1)(b)) and compliance with legal obligations (Art. 6(1)(c)), for example accounting.</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> for the duration of the business relationship, and financial records for the period required by Czech accounting and tax law.</p>
              </div>

              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.5 Review of submitted listings</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> listings submitted through the public form are reviewed before they appear on the site, to prevent abuse and fraudulent listings.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> legitimate interest (Art. 6(1)(f)).</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> rejected submissions are removed from the platform.</p>
              </div>

              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.6 Anonymous click counting on external listings</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> measure how many visitors follow a link to an employer&apos;s website.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> legitimate interest (Art. 6(1)(f)). Only the listing ID and a timestamp are stored, so no individual can be identified.</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> the counts are deleted together with the listing.</p>
              </div>

              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.7 Website analytics (Google Analytics 4)</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> understand how visitors use the platform and improve it.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> your explicit consent (Art. 6(1)(a)). Analytics cookies are activated only after consent.</p>
                <p className="text-shield-text-lm text-sm"><strong>Data shared with:</strong> Google Ireland Ltd. / Google LLC, transfer under the EU-US Data Privacy Framework.</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> GA4 data retention is set to 14 months.</p>
              </div>

              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.8 Advertising measurement (Meta Pixel)</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> measure the effectiveness of ad campaigns on Facebook and Instagram.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> your explicit consent (Art. 6(1)(a)). The Meta Pixel is activated only after you consent to marketing cookies.</p>
                <p className="text-shield-text-lm text-sm"><strong>Data shared with:</strong> Meta Platforms Ireland Ltd. / Meta Platforms Inc., transfer under the EU-US Data Privacy Framework and standard contractual clauses.</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> Meta Pixel cookies expire after 90 days.</p>
              </div>

              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.9 Security and website operation</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> operate the platform, prevent abuse and limit automated requests to our forms.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> legitimate interest (Art. 6(1)(f)).</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> technical logs are kept by the hosting provider for a limited period.</p>
              </div>

              <div className="p-4 bg-shield-bg-light rounded-xl">
                <h3 className="font-heading font-bold text-sm text-shield-text-l uppercase tracking-wide mb-1">4.10 Contact form</h3>
                <p className="text-shield-text-lm text-sm"><strong>Purpose:</strong> respond to your questions or requests.</p>
                <p className="text-shield-text-lm text-sm"><strong>Legal basis:</strong> your consent (Art. 6(1)(a)) and/or pre-contractual measures (Art. 6(1)(b)).</p>
                <p className="text-shield-text-lm text-sm"><strong>Retention:</strong> 12 months after resolution.</p>
              </div>
            </div>
          </section>

          {/* 5. RECIPIENTS */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">5. Processors and Recipients</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm mb-4">
              We share personal data only with the recipients below, under data processing terms in accordance with Article 28 GDPR:
            </p>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2">5.1 Processors</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li><strong>Supabase Inc.</strong> (USA) - database and CV file storage. Our project is hosted in an EU region (Ireland). As the provider is a US company, transfers are covered by standard contractual clauses.</li>
              <li><strong>Railway Corp.</strong> (USA) - application hosting. Transfer: standard contractual clauses.</li>
              <li><strong>Stripe Payments Europe Ltd.</strong> (Ireland) / Stripe Inc. (USA) - payment processing.</li>
              <li><strong>Resend Inc.</strong> (USA) - sending transactional emails (confirmations and notifications). Transfer: standard contractual clauses.</li>
              <li><strong>Namecheap Inc.</strong> (USA) - domain registration and our email mailbox, which receives notifications about applications and messages. Transfer: standard contractual clauses.</li>
              <li><strong>Google Ireland Ltd. / Google LLC</strong> - website analytics (only with your consent).</li>
              <li><strong>Meta Platforms Ireland Ltd. / Meta Platforms Inc.</strong> - advertising measurement (only with your consent).</li>
            </ul>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">5.2 Employers (separate controllers)</h3>
            <p className="text-shield-text-lm text-sm leading-relaxed mb-2">
              When you apply for a listing published on DefJobs, your name, email address, message and CV are made available to the employer of that listing through a secure employer portal. The employer receives a unique, random link that expires after 90 days. CV files are not sent as attachments. Employers open them through temporary links that expire after 1 hour.
            </p>
            <p className="text-shield-text-lm text-sm leading-relaxed">
              Once an employer has viewed or downloaded your data, it becomes an independent controller of that data. We recommend reading the employer&apos;s own privacy policy.
            </p>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">5.3 External listings</h3>
            <p className="text-shield-text-lm text-sm leading-relaxed">
              Some listings lead to the employer&apos;s own website. When you click the apply button, you leave DefJobs and the employer&apos;s privacy policy applies. We do not receive or store your application, only the anonymous click described in section 4.6.
            </p>

            <h3 className="font-heading font-bold text-sm text-shield-navy-lt uppercase tracking-wide mb-2 mt-4">5.4 We do NOT share data with</h3>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>Data brokers or resellers</li>
              <li>Third parties for their own marketing purposes</li>
            </ul>
          </section>

          {/* 6. INTERNATIONAL TRANSFERS */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">6. International Data Transfers</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm mb-3">
              Some processors are based in the USA. We rely on:
            </p>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>EU-US Data Privacy Framework (where the provider is certified)</li>
              <li>EU Standard Contractual Clauses approved by European Commission Decision 2021/914</li>
              <li>Supplementary technical measures where appropriate</li>
            </ul>
          </section>

          {/* 7. YOUR RIGHTS */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">7. Your Rights Under GDPR</h2>
            <p className="text-shield-text-lm leading-relaxed text-sm mb-3">
              Contact <a href="mailto:hello@defjobs.eu" className="text-shield-navy-lt hover:underline">hello@defjobs.eu</a> to exercise any right. We respond within 30 days.
            </p>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li><strong>Right of access</strong> (Art. 15) - request a copy of the personal data we hold about you</li>
              <li><strong>Right to rectification</strong> (Art. 16) - correct inaccurate or incomplete data</li>
              <li><strong>Right to erasure</strong> (Art. 17) - request deletion of your data, including your CV file</li>
              <li><strong>Right to restriction</strong> (Art. 18) - limit how we use your data</li>
              <li><strong>Right to data portability</strong> (Art. 20) - receive your data in a structured format</li>
              <li><strong>Right to object</strong> (Art. 21) - object to processing based on legitimate interest</li>
              <li><strong>Right to withdraw consent</strong> (Art. 7(3)) - at any time. For analytics and marketing cookies use the Cookie Settings link in the footer</li>
              <li><strong>Right to lodge a complaint</strong> - Czech supervisory authority: Úřad pro ochranu osobních údajů (ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, <a href="https://www.uoou.cz" target="_blank" rel="noopener noreferrer" className="text-shield-navy-lt hover:underline">www.uoou.cz</a></li>
            </ul>
          </section>

          {/* 8. SECURITY */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">8. Data Security</h2>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>All data is transmitted over HTTPS/TLS</li>
              <li>Database tables are not publicly accessible: row level security is enabled and data is read and written only by our server</li>
              <li>CV files are stored in a private bucket and opened only through temporary links that expire after 1 hour</li>
              <li>Uploads are limited to PDF files of up to 5 MB and are checked on the server</li>
              <li>Employer portal links contain a random secret token and expire after 90 days</li>
              <li>The admin panel is accessible only to the platform operator after authentication</li>
              <li>Payment webhooks are verified by signature; API keys are stored as environment variables, never in the browser</li>
              <li>Public forms are protected by rate limiting</li>
            </ul>
          </section>

          {/* 9. DATA RETENTION */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">9. Retention Summary</h2>
            <ul className="list-disc list-inside text-shield-text-lm space-y-2 text-sm leading-relaxed">
              <li>Job applications (including CVs): no later than 6 months</li>
              <li>Talent pool (including CVs): until withdrawal, no later than 12 months</li>
              <li>Job alert subscriptions: until withdrawal, no later than 12 months</li>
              <li>Employer data: business relationship, financial records per Czech accounting and tax law</li>
              <li>Contact inquiries: 12 months after resolution</li>
              <li>Employer portal links: expire after 90 days</li>
              <li>Anonymous click counts: deleted together with the listing</li>
              <li>Cookie consent record: 12 months, then consent is requested again</li>
              <li>Google Analytics data: 14 months</li>
              <li>Meta Pixel cookies: 90 days</li>
            </ul>
          </section>

          {/* 10. CHILDREN */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">10. Children&apos;s Data</h2>
            <p className="text-shield-text-lm leading-relaxed">
              DefJobs is not intended for individuals under 16. We do not knowingly collect data from children. If we discover such data, we will delete it promptly.
            </p>
          </section>

          {/* 11. CHANGES */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">11. Changes to This Policy</h2>
            <p className="text-shield-text-lm leading-relaxed">
              We will announce material changes with a notice on the platform. The date of the latest update is shown at the top of this page.
            </p>
          </section>

          {/* 12. CONTACT */}
          <section>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase tracking-wide mb-3">12. Contact</h2>
            <p className="text-shield-text-lm leading-relaxed">
              For privacy questions or data requests, contact us at{' '}
              <a href="mailto:hello@defjobs.eu" className="text-shield-navy-lt hover:underline">hello@defjobs.eu</a>.
            </p>
          </section>

        </div>
      </div>
    </div>
  );
}