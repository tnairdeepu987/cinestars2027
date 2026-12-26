import Link from "next/link";

const sections = [
  {
    number: "01",
    title: "Prepare test accounts and data",
    description:
      "Before testing, confirm the app has been configured in Supabase and has at least one admin/staff account, imported tickets, and active dance teams.",
    steps: [
      "Run the app locally or open the deployed test URL.",
      "Confirm the Supabase environment variables are configured.",
      "Ask an admin to import at least one test ticket and create or activate test dance teams.",
      "Keep the ticket number and registered email for the test ticket available.",
    ],
  },
  {
    number: "02",
    title: "Scan or look up a ticket",
    description:
      "Test entry check-in from the QR Scanner page. Camera scanning requires permission and usually works on localhost or HTTPS.",
    steps: [
      "Sign in with an admin or staff account and open QR Scanner.",
      "Allow camera access, then present a generated ticket QR code to the camera.",
      "If scanning fails, use Manual Ticket Lookup and enter the ticket number.",
      "Confirm ticket details are shown correctly, then select Check-In.",
      "Look up the same ticket again and confirm the already-checked-in state.",
    ],
  },
  {
    number: "03",
    title: "Vote for a favourite dance team",
    description:
      "Audience voting is public, but the voter email must belong to a valid ticket and have available adult-ticket votes.",
    steps: [
      "Open /vote and confirm a team list appears.",
      "Choose a team and select Vote Now.",
      "Enter the registered email from the test ticket.",
      "Submit the vote and confirm the success message.",
      "Repeat with another team using the same email up to the ticket's adult-ticket vote limit.",
      "Try an unregistered email and confirm voting is rejected.",
    ],
  },
  {
    number: "04",
    title: "Enable or close voting",
    description:
      "Voting is controlled by an admin from the Voting Results page.",
    steps: [
      "Sign in as an admin and open Voting Results.",
      "If voting is closed, select Open Voting.",
      "Open /vote in a new browser or incognito window and confirm voting is available.",
      "Return to Voting Results and select Close Voting.",
      "Refresh /vote and confirm the closed-voting screen appears.",
    ],
  },
  {
    number: "05",
    title: "View and verify results",
    description:
      "The admin results page displays totals, rankings, shares, and live updates.",
    steps: [
      "Open Voting Results as an admin.",
      "Submit test votes from /vote, then confirm totals update on the results page.",
      "Verify team rankings and percentage shares are consistent with the vote totals.",
      "Open Projector View in a second tab for the presentation view.",
      "Use Export CSV to confirm the vote data can be downloaded.",
    ],
  },
];

export default function TestingGuidePage() {
  return (
    <main className="min-h-screen bg-[#080611] text-white">
      <div className="border-b border-white/10 bg-[#080611]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="font-bold tracking-tight text-fuchsia-200">
            Cinestars 2027
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
          >
            Back to home
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-fuchsia-300">
            Test checklist
          </p>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">
            How to test the app
          </h1>
          <p className="mt-5 text-lg leading-8 text-slate-300">
            Use this guide for a complete end-to-end test of ticket check-in,
            audience voting, voting controls, and live results.
          </p>
        </header>

        <div className="mt-10 grid gap-4 rounded-2xl border border-amber-300/20 bg-amber-300/[0.07] p-5 text-sm text-amber-100 sm:grid-cols-3">
          <p>
            <strong className="block text-amber-200">Test URL</strong>
            Use localhost or a deployed test environment.
          </p>
          <p>
            <strong className="block text-amber-200">Admin access</strong>
            Required for ticket setup, teams, scanner, and results.
          </p>
          <p>
            <strong className="block text-amber-200">Camera test</strong>
            QR scanning needs camera permission and HTTPS or localhost.
          </p>
        </div>

        <div className="mt-12 space-y-6">
          {sections.map((section) => (
            <section
              key={section.number}
              className="grid gap-5 rounded-2xl border border-white/10 bg-slate-950/70 p-5 sm:grid-cols-[72px_1fr] sm:p-7"
            >
              <div className="text-3xl font-black text-fuchsia-400">
                {section.number}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{section.title}</h2>
                <p className="mt-2 leading-7 text-slate-400">
                  {section.description}
                </p>
                <ol className="mt-5 space-y-3">
                  {section.steps.map((step, index) => (
                    <li key={step} className="flex gap-3 text-sm leading-6 text-slate-200">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fuchsia-600 text-xs font-bold">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          ))}
        </div>

        <section className="mt-12 rounded-2xl border border-fuchsia-300/20 bg-gradient-to-br from-fuchsia-950/60 to-slate-950 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Quick routes</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/vote" className="rounded-lg bg-fuchsia-600 px-4 py-2.5 text-sm font-semibold hover:bg-fuchsia-500">
              Audience voting
            </Link>
            <Link href="/admin/login" className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-semibold hover:bg-slate-800">
              Admin login
            </Link>
            <Link href="/admin/scanner" className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-semibold hover:bg-slate-800">
              QR scanner
            </Link>
            <Link href="/admin/results" className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-semibold hover:bg-slate-800">
              Voting results
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
