# ServiceHub — Responsive service booking demo

## What is included
- `index.html`, `styles.css`, `app.js`: responsive, accessible service catalogue and simulated booking flow.
- `data/practice-data.csv`: unchanged supplied practice input (24 records).
- `data/data-dictionary.csv`, `data/mock-input.json`, `data/validation-template.csv`: supplied reference inputs, preserved.
- `data/working-services.csv`: separate working copy used by the page.
- `evidence/validation-results.csv` and `evidence/validation-log.txt`: validation outcomes and evidence.
- `evidence/`: generated validation evidence. No real customer data or credentials are used.

## Run locally
The page fetches a CSV file, so run it from a local web server rather than opening `index.html` as a `file://` URL.

1. Extract the ZIP.
2. Open a terminal in this folder.
3. Run `python -m http.server 8000`.
4. Visit `http://localhost:8000` in a browser.
5. Resize the browser or use device emulation to inspect mobile, tablet and desktop layouts.

No build tools, package installation, external APIs, account access or backend are required.

## Original-to-output workflow
1. Read `data/practice-data.csv` and `data/data-dictionary.csv`.
2. Preserve the original supplied CSV in `data/`.
3. Create `data/working-services.csv` as a separate working copy.
4. Load the working CSV in the page, validate its required columns and values, then render service cards.
5. Filter by service name/ID and available slot; sort by price or duration.
6. Open the booking dialog and confirm a clearly labelled simulated booking.

## Data fields and assumptions
The supplied schema is retained: `service_id` (text identifier), `name` (fictional service label), `duration_min` (duration in minutes), `price` (numeric price), and `available_slot` (24-hour HH:MM time). The supplied sample uses names such as Sample A/B/C and has no currency code. The UI displays prices with an INR symbol as a presentation assumption for this India-oriented demo; this is not verified by the input data. No service names, slots, durations or numeric values are invented or rewritten.

Validation constraints applied by the page:
- all five fields must be present and non-empty;
- service IDs must be unique;
- duration must be a positive whole number;
- price must be a non-negative number (up to two decimal places);
- available slot must be valid 24-hour `HH:MM` time.

The practice file meets these constraints. Missing/empty input and constraint violations are rejected with a visible message rather than silently filled or changed.

## Accessibility and responsive decisions
- Semantic header, navigation, main, sections, footer and headings.
- Skip-to-content link, visible keyboard focus, labelled search/filter controls, accessible booking buttons, dialog labels and live status regions.
- Responsive CSS breakpoints at 850px and 600px; card grid changes from three columns to two and then one.
- Reduced-motion preference is respected.
- No stock photos or third-party icons are used. Visual decoration is made with CSS and text symbols.

## Validation and limitations
See `evidence/validation-results.csv` and `evidence/validation-log.txt`. Three cases cover normal data, empty input and an invalid constraint. These are data-validation tests; visual inspection should also be performed at the target screen widths.

This is a front-end simulation only. Booking confirmation is local UI feedback; there is no database, authentication, payment, calendar integration, live inventory, server-side validation or actual reservation. The sample service labels and prices are fictional. Google Fonts is referenced as a progressive enhancement; the layout falls back to local sans-serif fonts if the network is unavailable.
