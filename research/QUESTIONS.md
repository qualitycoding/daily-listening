# Question tree

Engineering branch only (`software` is the sole profile). Each leaf names what it informs.

- Q1 Discogs
  - Q1.1 How does a personal token authenticate, and what must every request send? → C-001 → D-003, T-005
  - Q1.2 What are the rate limits and how are they reported? → C-002 → D-003, T-005
  - Q1.3 Which endpoint lists the whole collection, and how is it paged? → C-003 → D-003, T-005
  - Q1.4 Which fields does each collection item carry? → C-004 → D-004, T-001, T-005
  - Q1.5 Can the page display Discogs cover images without authentication? → C-005 (inferred) → D-005, T-006, R-register
  - Q1.6 What do the API terms allow us to publish? → C-006 → D-005, D-008
- Q2 Pictures
  - Q2.1 Can an unattended job read the owner's Google Photos library? → C-007 → D-006, A-002
  - Q2.2 How is a Discogs release mapped to a MusicBrainz release? → C-016 → D-005, T-006
  - Q2.3 How does the Cover Art Archive serve a front image, and what does it return when there is none? → C-017 → D-005, T-006
- Q3 Scheduling and time
  - Q3.1 How reliable is the Actions schedule, in which time zone, and when is it disabled? → C-008, C-009 → D-007, T-004
  - Q3.2 Does the browser and Node runtime give correct London wall-clock time across DST changes? → C-010 → D-007, T-004
- Q4 WhatsApp
  - Q4.1 What is the export format on iOS and Android in a UK locale? → C-011, C-012 → D-009, T-002
  - Q4.2 How much history does an export contain? → C-013 → A-004
- Q5 Hosting and CI
  - Q5.1 Which action versions exist, at which commits? → C-014 → D-010
  - Q5.2 What do Pages deployments require? → C-015 → D-010, G-002
  - Q5.3 Which hosts can the planning sandbox reach? → C-018 → D-002
  - Q5.4 Which Node version and test runner? → C-019 → D-001

Pruned: Q2.4 "Google Photos Picker API session flow" (informs nothing once A-002 put Google Photos out of scope).
