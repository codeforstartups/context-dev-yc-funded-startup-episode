import LegalPage, { Section } from "@/components/legal/LegalPage";

export const metadata = { title: "Privacy Policy — ScrapeFlow" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="September 27, 2026">
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        This is a template for a developer preview and is not legal advice. Have
        counsel review it before you rely on it in production.
      </p>

      <Section n="1" title="Overview">
        <p>
          This Privacy Policy explains how ScrapeFlow (&quot;we&quot;) collects,
          uses, and protects information when you use our Services.
        </p>
      </Section>

      <Section n="2" title="Information we collect">
        <ul className="ml-5 list-disc space-y-1">
          <li><strong>Account data:</strong> name, email, and authentication identifiers (including via Google Sign-In).</li>
          <li><strong>Usage data:</strong> API requests, credits consumed, timestamps, and IP address.</li>
          <li><strong>Billing data:</strong> plan and payment metadata (processed by our payment provider; we do not store card numbers).</li>
        </ul>
      </Section>

      <Section n="3" title="How we use information">
        <p>We use your information to provide and secure the Services, meter usage and credits, prevent abuse, and communicate with you about your account.</p>
      </Section>

      <Section n="4" title="Authentication & sessions">
        <p>
          We use Firebase Authentication to sign you in. A session token is
          stored in your browser so you stay logged in across visits. You can log
          out at any time to clear it.
        </p>
      </Section>

      <Section n="5" title="Scraped content">
        <p>
          When you scrape a URL, we fetch and return the content to you. We may
          cache results briefly to improve performance and reliability. You are
          the controller of the data you collect through the Services.
        </p>
      </Section>

      <Section n="6" title="Sharing">
        <p>
          We do not sell your personal data. We share data only with
          infrastructure sub-processors (e.g. AWS) and service providers needed to
          operate the Services, under appropriate agreements.
        </p>
      </Section>

      <Section n="7" title="Data retention & security">
        <p>
          We retain account and usage data for as long as your account is active
          or as required by law. We use encryption in transit and at rest and
          least-privilege access controls.
        </p>
      </Section>

      <Section n="8" title="Your rights">
        <p>
          Depending on your location, you may have rights to access, correct, or
          delete your personal data. Contact us to exercise them.
        </p>
      </Section>

      <Section n="9" title="International users">
        <p>
          The Services are operated on cloud infrastructure that may process data
          in multiple regions. We support EU/US data residency options on eligible
          plans.
        </p>
      </Section>

      <Section n="10" title="Contact">
        <p>Privacy questions? Email privacy@scrapeflow.dev.</p>
      </Section>
    </LegalPage>
  );
}
