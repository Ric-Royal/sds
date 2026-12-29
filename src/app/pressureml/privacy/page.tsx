import type { Metadata } from "next";
import { CUSTOMER_PORTAL } from "@/lib/operations";
import Notice from "../Notice";

export const metadata: Metadata = {
  title: "PressureML Verify privacy notice",
  description: "How SDS handles browser checks, enquiries, private agent checks and billing information.",
  alternates: { canonical: "/pressureml/privacy/" },
};

export default function PrivacyPage() {
  return (
    <Notice title="Privacy notice">
      <p>
        SDS provides PressureML Verify. The public PDF checker and the fictional agent example work in
        your browser. Contacting SDS or connecting a private pilot involves different data flows.
      </p>
      <h2>Browser checks</h2>
      <p>
        Your browser opens the PDF, extracts text and creates the report locally. The checker sends no
        document content to SDS or an AI provider. Clear the review or close the tab to remove it from
        the page. Delete downloaded reports separately on your device.
      </p>
      <p>
        The agent example uses fictional records. Your selections stay in the page until you reset
        or reload it. The example has no connection to your chats, files or accounts.
        GitHub Pages serves this website and logs visitor IP addresses for security under the{" "}
        <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub privacy statement</a>.
      </p>
      <h2>Enquiries and support</h2>
      <p>
        When you submit a brief, SDS receives your name, work email, organisation if provided, selected
        service, message and consent. Our project service uses Cloudflare to record and manage enquiries
        and may use Turnstile to limit spam. SDS staff use this information to respond, scope work and
        manage your project. Email support uses the contact details and message you send.
      </p>
      <p>
        Project records remain in the SDS workspace until erased. You can request an export or erasure
        of project content. Quote, receipt and audit records may remain. See the{" "}
        <a href={`${CUSTOMER_PORTAL}#data-notice`}>workspace data notice</a> and{" "}
        <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare privacy policy</a>.
        Send a general description only. Keep prompts, private records and passwords out of your brief.
      </p>
      <h2>Private agent pilots</h2>
      <p>
        Before connecting your workflow, agree the permitted fields, hosting location, providers,
        reviewer access, retention and deletion process with SDS in writing. Your assistant provider
        may handle the conversation and tool results under its own settings and policies.
        Disconnect the integration in your host to stop future calls.
      </p>
      <p>
        The proposed hosted checker processes only the information shared for each call. This can
        include a task, a visible step, a stated reason, a claim, a source excerpt, a citation or data
        behind a chart. It uses those fields to check the step and return a result. It does not request
        private reasoning or access to your full chat history. Exclude credentials, payment card data,
        government identifiers, protected health information and sensitive personal records.
      </p>
      <p>
        The planned API event history records a digest, a hashed account identifier, step number,
        stage, timestamp, number of flags and decision. It excludes submitted claims, source text and
        full prompts. Event entries expire after 24 hours, with hourly cleanup. This schedule applies
        only to those API events. Monthly usage counters reset at the start of each UTC month.
      </p>
      <h2>Account and payment records</h2>
      <p>
        The public checker requires no billing details. Paid access is planned through a separate
        account portal. If enabled, Paystack would process payments under its{" "}
        <a href="https://paystack.com/ke/terms">Kenya privacy policy</a>. SDS would use account details,
        plan, payment reference and transaction status to confirm access and handle billing queries.
        Financial records follow separate accounting and retention requirements. Never send card
        details through an assistant, support email or the project form.
      </p>
      <h2>Questions and requests</h2>
      <p>
        Email <a href="mailto:contact@datasds.org">contact@datasds.org</a> to ask what we hold,
        request access, correction or deletion, withdraw consent or report a privacy concern.
        Include a project reference if you have one. Keep your private workspace key to yourself.
      </p>
    </Notice>
  );
}
