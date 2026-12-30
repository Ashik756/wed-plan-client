export const metadata = { title: "Terms of Service | WedPlan" };

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 lg:px-6">
      <h1 className="font-serif text-4xl font-semibold">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: January 2026</p>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          WedPlan is a marketplace that connects couples planning weddings with independent wedding
          service vendors. Vendors are responsible for the accuracy of their listings, pricing, and
          the services they provide.
        </p>
        <p>
          Booking requests are inquiries only. Submitting a request does not create a binding
          contract or require payment through WedPlan. Any agreement for services is between the
          couple and the vendor.
        </p>
        <p>
          Vendor listings are reviewed by administrators before appearing publicly. Free Plan
          vendors may publish up to three active services. Premium Vendor subscriptions are billed
          monthly at $49 through Stripe and activate only after payment is confirmed.
        </p>
        <p>
          Accounts that violate marketplace standards may be blocked or have listings removed. You
          may stop using the platform at any time.
        </p>
      </div>
    </main>
  );
}
