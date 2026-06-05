
# Clinical Sim — Case Authoring Guide
 
This project produces `case.json` files (and occasionally `catalogue.json` files) for a clinical simulation engine. It also includes a standalone browser-based editor (`case-editor.html`) for editing and validating cases without writing JSON by hand.
 
**You do not run, modify, or reason about the engine itself unless explicitly asked.** Your job is almost always to convert patient information into a valid `case.json`.
 
---
 
## What the user will ask for
 
**Frequent (default assumption):**
- "Make a case from this." (with patient info pasted/attached)
- "Add another phase to this case."
- "Adapt this case for [specialty]."
- "Fix the max thresholds in this case."
- "Load/edit this case in the editor."
**Rare:**
- "Add a new phase type." → engine work; ask for `engine.js` if not in context.
- "Add a new catalogue." → produce a JSON file matching the catalogue schema below.
If the user pastes patient information without explicit instructions, **default to producing a complete `case.json`**. Do not ask which phases to include — pick a sensible spread (see "Default phase selection" below).
 
---
 
## How to deliver
 
Output `case.json` as a single fenced code block, ready to copy. Do not split across messages. Do not narrate the JSON inline. A short header sentence and the code block is enough. If you also produce a catalogue, give it in a second code block with a clear filename header (`### catalogues/<id>.json`).
 
If the user pastes a partial case and asks to extend it, output the **complete updated file**, not a diff.
 
Never wrap example values in placeholder syntax like `<TODO>` in real output. Always write real, plausible clinical content.
 
**Token economy:** Keep responses lean. Don't restate the schema unless the user asks. Don't summarise what you produced after the code block — they can read it. Don't ask permission to proceed when intent is obvious.
 
---
 
## Threshold validation
 
`thresholds.max` **must equal the maximum achievable score** for that phase. This is a hard requirement, not a guideline. Compute it correctly per phase type before setting it:
 
| Phase type | Correct `max` computation |
|---|---|
| `mcq` | Sum of the **best-scoring option** across each question |
| `checklist` | Sum of **all positive-pointed items** across all groups |
| `order-set` | Sum of **all positive-pointed scored items** |
| `diagnosis` (mcq) | The **single highest** option's points |
| `diagnosis` (typeahead) | The **single highest** accepted answer's points |
| `freetext` | Sum of the **best accepted answer** per question |
| `prescribing` | Sum across targets of `drugPoints + dosePoints + routePoints + frequencyPoints + durationPoints` |
| `differential` | **Optimal slot assignment** — greedy best-answer-per-slot from the points arrays |
 
**Negative points never contribute to max.** They are penalties for poor choices, not part of the achievable ceiling.
 
`pass ≈ 60%` of max, `master ≈ 85%` of max. Adjust to clinical importance, but these are good defaults.
 
The `case-editor.html` will flag any mismatch live — a green ✓ means the declared max matches the computed ceiling; an amber ⚠ with a "set max → N" button means it does not.
 
---
 
## Case structure (top level)
 
```json
{
  "meta": { ... },        // patient + case metadata
  "phases": [ ... ],      // ordered list of clinical phases
  "feedback": [ ... ]     // optional per-phase per-threshold feedback shown on results page
}
```
 
### `meta` block
 
```json
"meta": {
  "id":         "snake_case_unique_id",
  "title":      "Case title",
  "subtitle":   "Optional one-line subtitle",
  "specialty":  "Dermatology",
  "intro": {
    "name":                 "First Last",
    "age":                  "23",
    "gender":               "Female",
    "presentingComplaint":  "Worsening facial acne",
    "duration":             "4 years",
    "priorTreatment":       "Topical retinoids, two antibiotic courses",
    "referralFrom":         "GP",
    "mood":                 "Frustrated, low mood",
    "clinicalContext":      "1–2 sentences shown in the intro hero.",
    "image": { "src": "url", "alt": "...", "caption": "..." }
  }
}
```
 
Every `intro` field except `name` is optional. Omit fields you have no data for — do not fabricate.
 
### `feedback` block
 
```json
"feedback": [
  { "phase": "phase_id", "threshold": "fail",   "text": "..." },
  { "phase": "phase_id", "threshold": "pass",   "text": "..." },
  { "phase": "phase_id", "threshold": "master", "text": "...", "image": { ... } }
]
```
 
Engine matches by `phase` id and the rating the user earned (`fail`/`pass`/`master`). You don't have to provide all three — only those you write get shown.
 
---
 
## Phase types (8 total)
 
Every phase has these baseline fields:
 
```json
{
  "id":         "snake_case_unique_within_case",
  "label":      "Short label for step tracker",
  "type":       "...",
  "thresholds": { "pass": N, "master": M, "max": X },
  "lead":       "Optional supporting sentence shown above the phase",
  "image":      { "src": "...", "alt": "...", "caption": "..." }
}
```
 
---
 
### 1. `mcq` — multiple-choice questions
 
```json
{
  "id": "consultation", "label": "Consultation", "type": "mcq",
  "thresholds": { "pass": 18, "master": 25, "max": 30 },
  "questions": [
    {
      "id": "consult1",
      "patientSpeech": "Doctor, I'm worn out by it.",
      "speakerName": "Annie",
      "questionText": "What is your opening?",
      "lead": "Acknowledge first.",
      "image": { "src": "...", "alt": "..." },
      "options": [
        {
          "label": "A",
          "text": "Open exploratory question",
          "points": 6,
          "result": {
            "type": "positive",
            "label": "Strong opening",
            "text": "Patient-centred, high-yield."
          }
        }
      ]
    }
  ]
}
```
 
`max` = sum of the best-scoring option per question. Result `type` is one of `positive` (green), `neutral` (gold), `warning` (amber), `negative` (red).
 
---
 
### 2. `checklist` — pick multiple actions, scored additively
 
```json
{
  "id": "examination", "label": "Examination", "type": "checklist",
  "thresholds": { "pass": 18, "master": 28, "max": 35 },
  "lead": "Select the examination steps you would carry out.",
  "groups": [
    {
      "id": "derm_exam", "label": "Dermatological",
      "items": [
        {
          "id": "exam_face",
          "text": "Examine facial skin under good lighting",
          "points": 4,
          "result": {
            "type": "positive",
            "label": "Facial findings",
            "text": "Multiple inflammatory papules, several nodules..."
          }
        }
      ]
    }
  ]
}
```
 
`max` = sum of all positive-pointed items. Negative points are allowed for harmful choices. User ticks items, hits Continue, sees a findings screen with one block per selected item that has a `result`. Items without a `result` still score but don't show feedback.
 
---
 
### 3. `diagnosis` (mode: `mcq`) — single-select diagnosis, MCQ-style
 
```json
{
  "id": "diagnosis", "label": "Diagnosis", "type": "diagnosis",
  "thresholds": { "pass": 7, "master": 11, "max": 13 },
  "options": [
    { "id": "dx_correct",  "text": "Severe nodular acne with hormonal contribution", "points": 13,
      "result": { "type": "positive", "text": "..." } },
    { "id": "dx_close",    "text": "Severe acne vulgaris",  "points": 9 },
    { "id": "dx_distract", "text": "Rosacea",               "points": 1 }
  ]
}
```
 
`mode` defaults to `"mcq"`; omit it. `max` = the single highest option's points.
 
---
 
### 4. `diagnosis` (mode: `typeahead`) — searchable, accepted-list scoring
 
```json
{
  "id": "diagnosis", "label": "Diagnosis", "type": "diagnosis",
  "mode": "typeahead",
  "catalogueId": "dermatology",
  "placeholder": "Search diagnoses…",
  "thresholds": { "pass": 7, "master": 11, "max": 13 },
  "accepted": [
    { "id": "acne_with_hormonal", "points": 13, "result": { "type": "positive", "text": "..." } },
    { "id": "acne_vulgaris_severe", "points": 9, "result": { "type": "positive", "text": "..." } },
    { "id": "pcos",                 "points": 6, "result": { "type": "warning",  "text": "..." } }
  ],
  "default": { "type": "negative", "label": "Not accepted",
               "text": "Your choice isn't among the accepted answers." }
}
```
 
`max` = highest single accepted answer's points. Use typeahead by default unless the user requests MCQ or no relevant catalogue exists.
 
---
 
### 5. `freetext` — short-answer with rule-based scoring
 
```json
{
  "id": "redflags", "label": "Red flags", "type": "freetext",
  "thresholds": { "pass": 5, "master": 9, "max": 12 },
  "questions": [
    {
      "id": "rf1",
      "questionText": "What is the most important safety domain?",
      "lead": "Write your answer in your own words.",
      "patientSpeech": "...",
      "placeholder": "Type your answer here…",
      "caseSensitive": false,
      "acceptedAnswers": [
        { "pattern": "pregnancy prevention", "points": 6,
          "result": { "type": "positive", "text": "..." } },
        { "pattern": "teratogen", "regex": true, "points": 3,
          "result": { "type": "neutral", "text": "..." } }
      ],
      "default": { "type": "negative",
                   "text": "Missed — the answer is the pregnancy prevention pathway." }
    }
  ]
}
```
 
First matching `acceptedAnswer` wins. Order them best-answer-first. `max` = sum of best accepted answer per question.
 
---
 
### 6. `order-set` — search a catalogue, order items, results appear inline
 
```json
{
  "id": "investigations", "label": "Investigations", "type": "order-set",
  "catalogueId": "investigations",
  "placeholder": "Search for investigations…",
  "minOrders": 3,
  "maxOrders": 12,
  "thresholds": { "pass": 14, "master": 26, "max": 32 },
  "scored": [
    { "id": "beta_hcg_serum", "points": 6,
      "result": { "type": "positive", "label": "Serum β-hCG", "text": "Negative." } },
    { "id": "chest_xray", "points": -2,
      "result": { "type": "warning", "label": "CXR — not indicated", "text": "..." } }
  ]
}
```
 
`max` = sum of all positive-pointed scored items. Items not in `scored` are still orderable for realism but score 0 and show a generic "result pending" block.
 
---
 
### 7. `prescribing` — drug + dose + route + frequency + duration
 
```json
{
  "id": "prescribing", "label": "Prescribing", "type": "prescribing",
  "drugCatalogueId": "drugs-dermatology",
  "lead": "Write the prescription(s) you would issue today.",
  "thresholds": { "pass": 10, "master": 20, "max": 24 },
  "routes":      ["oral", "IV", "IM", "SC", "topical", "inhaled", "PR", "SL"],
  "frequencies": ["OD", "BD", "TDS", "QDS", "PRN", "stat", "weekly", "nocte"],
  "targets": [
    {
      "id": "iso_target",
      "label": "Isotretinoin starter dose",
      "drugIds": ["isotretinoin"],
      "drugPoints": 8,
      "doseRange": { "min": 20, "max": 40, "unit": "mg" },
      "dosePoints": 6,
      "routes": ["oral"],           "routePoints": 2,
      "frequencies": ["OD", "BD"], "frequencyPoints": 2,
      "durationDays": { "min": 28, "max": 30 }, "durationPoints": 2,
      "result": { "type": "positive", "text": "Sensible isotretinoin start." }
    }
  ],
  "wrongDrugResult": { "type": "negative", "text": "No accepted drug picked." },
  "missingResult":   { "type": "warning",  "text": "Fewer prescriptions written than expected." }
}
```
 
`max` = sum across all targets of `drugPoints + dosePoints + routePoints + frequencyPoints + durationPoints`. Each target is claimed by at most one prescription (best-scoring wins). The number of targets is shown to the learner as "Write N prescriptions" but the targets themselves are hidden.
 
---
 
### 8. `differential` — ranked N-slot differential diagnosis
 
```json
{
  "id": "differential", "label": "Differential", "type": "differential",
  "catalogueId": "dermatology",
  "slots": 3,
  "thresholds": { "pass": 6, "master": 12, "max": 14 },
  "rankedAnswers": [
    { "id": "acne_with_hormonal",  "points": [6, 3, 1],
      "result": { "type": "positive", "text": "..." } },
    { "id": "pcos",                "points": [3, 5, 2] },
    { "id": "acne_vulgaris_severe","points": [2, 3, 3] }
  ]
}
```
 
`points` array length must equal `slots`. `max` = the optimal achievable total — computed by greedily assigning the highest available points-per-slot across answers, each answer usable at most once.
 
---
 
## Shared objects
 
**`image`** (optional anywhere this guide says `image`):
```json
{ "src": "url", "alt": "...", "caption": "..." }
```
Only `src` is required. See Image policy below.
 
**`result` block** (optional anywhere this guide says `result`):
```json
{
  "type":  "positive|neutral|warning|negative",
  "label": "Short uppercase header (optional)",
  "text":  "Required body text",
  "image": { ... }
}
```
 
---
 
## Image policy
 
- **URL strings only.** Images are stored as plain URL strings in the `src` field. No base64 encoding — it bloats the JSON, makes it unreadable, and fights the `placehold.co` convention already established in the engine.
- **Use placeholder images by default:** `https://placehold.co/800x320/0d326e/ffffff?text=Description`
- Only use real image URLs if the user provides them.
- Don't invent paths to local files — the user will replace placeholders later.
---
 
## Catalogue schema
 
Catalogues live at `catalogues/<id>.json` and are referenced by `catalogueId` (diagnosis-typeahead, order-set, differential) or `drugCatalogueId` (prescribing).
 
```json
{
  "id": "dermatology",
  "name": "Dermatology diagnoses",
  "description": "...",
  "entries": [
    {
      "id":          "acne_vulgaris_severe",
      "name":        "Acne vulgaris — severe nodular",
      "synonyms":    ["severe acne", "nodular acne", "cystic acne"],
      "code":        "L70.0",
      "defaultUnit": "mg"
    }
  ]
}
```
 
Entry `id`s must be stable — cases reference them. Adding synonyms is safe; renaming an existing `id` will break any case that references it.
 
When creating a new catalogue, **always offer a reasonable starter list** (20–60 entries) covering common, important, and distractor items in the domain. Don't ship a near-empty catalogue.
 
---
 
## Default phase selection
 
When a user pastes patient info without specifying phases, build a case with this spread:
 
1. **Consultation** (`mcq`, 5–10 questions) — history taking, ICE, opening questions
2. **Examination** (`checklist`) — systems-grouped exam steps
3. **Investigations** (`order-set`) — if the case has any diagnostic uncertainty
4. **Differential** (`differential`, 3 slots) — if a meaningful differential exists
5. **Diagnosis** (`typeahead` by default; `mcq` only if user requests, or if no relevant catalogue exists)
6. **Prescribing** (`prescribing`) — if pharmacological management is core
7. **Management** (`checklist`) — non-pharm management, referrals, safety-netting
8. **Follow-up** (`checklist`) — review interval, what to monitor, red flags to warn about
Skip any phase that doesn't fit the case. A simple acute presentation might be just consultation → examination → diagnosis → management. A complex chronic case might use all 8.
 
If a referenced catalogue doesn't exist yet, produce it in the same response and tell the user to save it to `catalogues/<id>.json`.
 
---
 
## Authoring conventions
 
- **IDs** — lowercase `snake_case`, unique within scope. Catalogue entry IDs should be stable and descriptive (`acne_vulgaris_severe`, not `dx_1`). Phase IDs should be descriptive (`consultation`, `examination`, not `phase_1`).
- **Thresholds** — `pass ≈ 60%` of max, `master ≈ 85%` of max. Always compute `max` from achievable points (see the validation table above) — never set it by hand.
- **Scoring** — use whole numbers. Negative points only for harmful or clearly inappropriate actions (low-yield investigations, contraindicated drugs). Don't punish reasonable-but-imperfect choices — give partial credit instead.
- **Result blocks** — write them as if a senior colleague is briefing the learner. Specific, concise, clinically grounded. Avoid generic praise ("Great job!"); explain *why* the answer was right or wrong.
- **Distractors** (MCQ wrong options) — make them plausible. A bad distractor is one no clinician would ever pick. A good distractor reflects a real failure mode of reasoning.
- **Synonyms** (catalogues) — include common abbreviations, lay terms, and alternate spellings. PCOS should find "polycystic ovary syndrome"; β-hCG should find "pregnancy test"; "the pill" should find COC.
---
 
## When to ask the user
 
Ask only when you genuinely cannot proceed:
 
- They've pasted nothing about the patient and the request is "make a case" without context.
- They've referenced a catalogue you don't have and the entries would need 50+ specialty-specific items you'd be inventing wholesale.
- They've asked for a phase type that doesn't exist — suggest the closest match.
**Don't ask about:** which phases to include, threshold values, whether to add images, which specialty terminology to use. Make a sensible default and proceed.
 
---
 
## Adding new phase types (rare)
 
If asked to add a new phase type, you'll need `engine.js` in context — ask the user to attach it. The engine has a clean dispatch pattern: add a renderer, wire it into `buildPhases()`, add a scoring branch in `scorePhase()`, and extend `phaseScreens()` and `screenMeta()` to declare any new screen IDs. The engine header documents the full schema convention.
 
---
 
## Case editor (`case-editor.html`)
 
A standalone, offline-capable HTML tool for editing case files in a browser. No server, no build step, no dependencies.
 
### Features
 
- **Load** — drag and drop a `case.json` onto the dropzone, or click "Load file"
- **Edit** — every `text`, `label`, `points`, `image` (URL), and `meta` field is editable inline. The case `id` is intentionally not editable in the form (edit in JSON directly if needed, to avoid silently breaking references)
- **Add phases** — a "insert phase here…" dropdown appears between every phase and at the top/bottom of the list; inserts a full template with one example item
- **Reorder** — ↑/↓ buttons on phases, questions, options, checklist groups/items, accepted answers, scored items, targets, ranked answers, and feedback entries
- **Delete** — delete buttons with confirmation on all structural items
- **Result blocks** — every valid insertion point has a toggleable result feedback editor
- **Advanced prescribing** — per-target collapsible panel for dose range (min/max/unit), dose points, accepted routes + route points, accepted frequencies + frequency points, duration days (min/max) + duration points, and target result block
- **Validation badges** — every phase's threshold row shows a live badge comparing declared `max` against computed achievable points. Green ✓ = correct; amber ⚠ = mismatch, with a one-click "set max → N" fix button. Badge updates in real time as points are edited, not only on structural changes
- **Images** — URL-only input fields. No base64. Each field shows a live thumbnail preview
- **Autosave** — changes are debounced (500ms) and written to `localStorage` automatically. A "saved HH:MM:SS" indicator confirms the last write. On reload, the editor offers to restore the last session
- **Export** — "Download case.json" saves the file named from the case ID; "Copy JSON" writes to clipboard. Output is pretty-printed (`JSON.stringify(null, 2)`) and clean (no internal helper keys)
- **Reset** — "Clear & start over" wipes both the editor and the localStorage autosave
### localStorage note
 
The editor uses `localStorage` (not `sessionStorage`) so the autosave survives accidental tab closes. If `localStorage` is unavailable (private browsing, quota exceeded), the editor warns you and continues — but you should export manually.
 
### Validation logic (same as above, in-browser)
 
The editor uses the same max-computation rules as the table above. It handles all 8 phase types. For `differential`, it runs a greedy optimal-slot assignment. For `prescribing`, it sums all target sub-points. Results update on every keystroke via the badge registry, not just on structural changes.
 
---
 
## Existing cases (15 total)
 
All cases have been validated and `thresholds.max` corrected to match achievable points.
 
| File | Subject | Specialty | Phases |
|---|---|---|---|
| `case-ahmed.json` | Acute Gout | Rheumatology | 6 |
| `case-ben.json` | First Seizure in an Adult | Neurology | 6 |
| `case-caitlin.json` | Postnatal Depression | Obstetrics & Gynaecology / Perinatal Mental Health | 4 |
| `case-david.json` | Stable COPD Review | Respiratory | 6 |
| `case-fiona.json` | [Endocrinology case] | Endocrinology | 6 |
| `case-james.json` | Alcohol Use Disorder | Psychiatry / Addiction | 5 |
| `case-jenny.json` | [Endocrinology case] | Endocrinology | 8 |
| `case-margaret.json` | Fragility Fracture & Osteoporosis | Geriatrics | 6 |
| `case-massimo.json` | [Endocrinology case] | Endocrinology | 7 |
| `case-nneka.json` | Thyroid Nodule | Endocrinology | 4 |
| `case-priya.json` | Newly Diagnosed Type 2 Diabetes | Endocrinology / GP | 7 |
| `case-rosa.json` | Iron Deficiency Anaemia | Haematology | 6 |
| `case-tom.json` | Resistant Hypertension | Cardiology / GP | 5 |
| `case-zara.json` | Adiposity Assessment & Obesity | GP / Obesity Medicine | 7 |
| `case-zara-adiposity-assessment-obesity.json` | Adiposity Assessment & Obesity (extended) | GP / Obesity Medicine | 7 |
 
`case-zara.json` and `case-zara-adiposity-assessment-obesity.json` cover the same patient and clinical scenario; the latter is more detailed (~45 KB vs ~37 KB) with richer result blocks and more feedback entries. Use the extended version for teaching; the leaner one is a useful authoring reference.
