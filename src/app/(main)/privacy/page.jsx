export const metadata = { title: "Privacy Policy | WedPlan" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 lg:px-6">
      <h1 className="font-serif text-4xl font-semibold">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: January 2026</p>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          WedPlan collects the account information you provide when registering — such as your name,
          email address, profile photo, role, and optional business or wedding details — to operate
          the marketplace and connect couples with wedding vendors.
        </p>
        <p>
          Booking requests you submit, including event dates, locations, and messages, are shared
          with the selected vendor so they can respond. Subscription payments are processed by
          Stripe; WedPlan does not store full card details.
        </p>
        <p>
          Images you upload are hosted through ImgBB. We retain account and marketplace records
          while your account is active and as needed to comply with legal obligations.
        </p>
        <p>
          You can update your profile information at any time from Profile Settings. For privacy
          requests, contact concierge@wedplan.com.
        </p>
      </div>
    </main>
  );
}
