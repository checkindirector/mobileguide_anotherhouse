# Room-key follow-up and reporting quality correction — 2026-11-30

The weekly review found a Traditional Chinese restatement of a room lockout
falling back to a generic key-card policy. Room-key aliases now include short
Korean key references, English hotel/access cards and common Chinese card names.
Forgotten-card wording supports the observed Chinese word order. A guest saying
the key is not lost but is left inside still receives the access guidance.

Short follow-ups retain the complete approved recovery policy, booking-channel
contact instructions and distinction between the shared entrance and room door.
Context stops after a different topic or an explicit resolution. Contact questions
answer the contact procedure. No replacement exception or new room code is added.

The English phrase “forget to” accidentally contained a substring matching
“get to,” causing unrelated transit-map enrichment. Word boundaries and an
access-response guard prevent those maps while retaining travel comparisons.

Classification version `2026-11-30.intent.1` gives self-contained early check-in
and key access questions the same labels across five languages. Both reporting
periods and daily details use the correction while retaining original labels,
sent answers and database rows. On the private 46-question review, two early
check-in labels and one key-access label change; the total remains 46.

Validation: 321 tests, production build, telemetry checks and diff checks pass.
Regressions cover aliases, short follow-ups, contact, topic changes, resolved
issues, other keys, negative wording, compound requests, completed checkout and
both weekly reporting periods. Production smoke evidence is kept privately.
