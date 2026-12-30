import type { Metadata } from "next";
import Link from "next/link";
import Notice from "../Notice";

export const metadata: Metadata = {
  title: "PressureML Verify terms of use",
  description: "What the browser checks cover, how private pilots work and where to get support.",
  alternates: { canonical: "/pressureml/terms/" },
};

export default function TermsPage() {
  return (
    <Notice title="Terms of use">
      <p>
        These terms cover the public PressureML Verify tools provided by SDS. An organisation
        testing a private integration also agrees a written pilot scope with SDS.
      </p>
      <h2>Public tools</h2>
      <p>
        You can use the PDF checker and the fictional agent example without a subscription.
        The PDF beta checks selected arithmetic patterns in files with selectable text.
        It can miss errors and flag correct figures. The agent example illustrates a review
        process using fixed records. It does not access a live assistant or change a real report.
      </p>
      <h2>Your review and permissions</h2>
      <p>
        Use only records you have permission to handle. Check findings against the original evidence
        and confirm the reporting period, units and meaning before you rely on a result.
        A matching calculation cannot certify a source, prove a cause or authorise a transaction.
        You remain responsible for decisions, publication and actions taken by your systems.
      </p>
      <h2>Connecting an agent</h2>
      <p>
        ChatGPT, Claude and custom agent integrations are private pilot proposals. Availability
        depends on your host, administrator permissions and integration setup. A pilot must define
        the permitted sources, checks, data handling, reviewers, failure handling, support, fees
        and end date before work begins. A signed agreement governs the services it covers.
      </p>
      <p>
        Your application must send the steps to check and enforce any pause or approval rule.
        Keep human approval for consequential actions. Do not send secrets, credentials,
        restricted personal data or full conversation histories. Report unexpected access promptly.
      </p>
      <h2>Pricing and payments</h2>
      <p>
        Published monthly prices describe proposed plans. A pilot enquiry creates no order,
        subscription or automatic charge. SDS quotes private work separately. Confirm the amount,
        currency, scope, renewal, cancellation and refund terms before accepting an offer.
        Paystack billing is planned for a separate account portal. There is no checkout on this
        page or in a PressureML assistant plugin.
      </p>
      <h2>Support</h2>
      <p>
        Contact <a href="mailto:contact@datasds.org">contact@datasds.org</a> about a product issue
        or security concern. Send billing questions to{" "}
        <a href="mailto:accounts@datasds.org">accounts@datasds.org</a>. For data handling and
        removal requests, read the <Link href="/pressureml/privacy/">privacy notice</Link>.
      </p>
    </Notice>
  );
}
