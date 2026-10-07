import LegalPage, { Section } from "@/components/legal/LegalPage";

export const metadata = { title: "Terms of Service — ScrapeFlow" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="September 27, 2026">
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        This is a template for a developer preview and is not legal advice. Have
        counsel review it before you rely on it in production.
      </p>

      <Section n="1" title="Agreement to terms">
        <p>
          These Terms of Service (&quot;Terms&quot;) govern your access to and
          use of ScrapeFlow&apos;s websites, APIs, SDKs, and dashboard
          (collectively, the &quot;Services&quot;). By creating an account or
          using the Services, you agree to these Terms.
        </p>
      </Section>

      <Section n="2" title="Accounts">
        <p>
          You must provide accurate information and keep your API keys secure. You
          are responsible for all activity that occurs under your account and
          keys. Notify us immediately of any unauthorized use.
        </p>
      </Section>

      <Section n="3" title="Acceptable use">
        <p>You agree not to use the Services to:</p>
        <ul className="ml-5 list-disc space-y-1">
          <li>Access data you are not legally permitted to access.</li>
          <li>Violate the terms, robots directives, or rate limits of target sites in a manner that is unlawful.</li>
          <li>Collect personal data in violation of applicable privacy laws.</li>
          <li>Attempt to disrupt, reverse engineer, or overload the Services.</li>
        </ul>
        <p>
          You are solely responsible for ensuring your use of scraped data
          complies with applicable laws and third-party terms.
        </p>
      </Section>

      <Section n="4" title="Credits, plans, and billing">
        <p>
          Paid plans include a monthly allotment of credits. Usage beyond your
          plan is billed as overage at the rates shown on our pricing page.
          Credits do not roll over unless stated. You are only charged for
          successful (2xx) API responses.
        </p>
      </Section>

      <Section n="5" title="Service availability">
        <p>
          We aim for high availability but do not guarantee uninterrupted
          service. Scheduled maintenance and factors outside our control may
          affect availability.
        </p>
      </Section>

      <Section n="6" title="Intellectual property">
        <p>
          The Services, including software and documentation, are owned by
          ScrapeFlow and protected by law. We grant you a limited, non-exclusive
          license to use the Services per these Terms.
        </p>
      </Section>

      <Section n="7" title="Termination">
        <p>
          You may cancel at any time. We may suspend or terminate access for
          violations of these Terms or non-payment.
        </p>
      </Section>

      <Section n="8" title="Disclaimers & limitation of liability">
        <p>
          The Services are provided &quot;as is&quot; without warranties of any
          kind. To the maximum extent permitted by law, ScrapeFlow is not liable
          for indirect or consequential damages, and total liability is limited
          to the amounts you paid in the prior twelve months.
        </p>
      </Section>

      <Section n="9" title="Changes">
        <p>
          We may update these Terms. Material changes will be communicated, and
          continued use constitutes acceptance.
        </p>
      </Section>

      <Section n="10" title="Contact">
        <p>Questions about these Terms? Email legal@scrapeflow.dev.</p>
      </Section>
    </LegalPage>
  );
}
