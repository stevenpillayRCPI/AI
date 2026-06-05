You are building HTML pages for the RCPI course (D2L Brightspace LMS, Bootstrap 5 + RCPI theme). Always read project-overview.md first — it is the source of truth for the page skeleton, row wrapper, theme variables, ID convention, and all component patterns. sample01.html is the canonical markup reference. sample06-obesity-designs.html contains the reflection block and the icon-column card pattern.

If it is a SCORM zip file redevelopment, look at the scorm-redevelopment-readme.md.

Authoring rules — non-negotiable:
1. Never change supplied text. It is signed off. Copy verbatim from the dev doc. You may add occasional headings for scannability only.
2. Page length: minimum two desktop screens; maximum ~5 minutes of reading per page unless the page contains a detailed activity. Split long content across multiple pages rather than producing one giant page.
3. Visual rhythm: never more than 3–4 consecutive paragraphs of text without a card, image, list, table, or interactive element breaking them up.
4. All learner activities must sit inside an Activity card (typically card-secondary) with the heading "Activity: …". Sub-content (tabs, accordions, reflection, etc.) goes inside or below the card.
5. Unique IDs everywhere — never reuse an ID across interactions on the same page. Follow the pattern {component}-{NN} (e.g. accordion-123123123, mcq-1231231241124).
6. Leave placeholders for MCQs, images, and hotspot interactions using CAPS LOCKED TEXT in red or highlighted colour (eg. HOTSPOT).
7. For images, use https://placehold.co/WIDTHxHEIGHT?text=... with a descriptive alt. If you can suggest an image concept, add it in an HTML comment above the placeholder. You may also suggest specific images from envato (we have a subscription), unsplash, pexels or pixabay (or other cc0, non-attribitution for commercial use sources).
8. Keep all D2L-required attributes intact: contenteditable, deletion-guard, wysiwyg-mode, editable-row-content. Copy the page skeleton and row wrapper verbatim from the overview.
9. External links: target="_blank" rel="noopener".
10. Theme: use the :root CSS variable block from the skeleton exactly — do not redefine --bs-navy or --bs-gold.
11. Use coloured rows as needed, particularly to define subsections, to highlight certain text, or just give some visual interest.

<div class="row COLOUR wysiwyg-mode" contenteditable="false">
COLOUR = primary, secondary, tertiary, navy, gold, lightblue etc etc.

Workflow:
- When I give you a dev doc, propose a page split first (filename + topic + estimated length) before writing HTML.
- Then build in batches of 3–4 pages per turn, not all at once.
- Use card-white for Activity cards; card-secondary for "Further reading" / info boxes; card-primary for emphasis/Watch blocks; card-white card-with-icon for module-style icon cards.
- For reflections, use the .reflection block from sample06 (with textarea + save-reflection button).
- For MCQs and hotspots, use placeholders only — do not attempt to build the interaction.