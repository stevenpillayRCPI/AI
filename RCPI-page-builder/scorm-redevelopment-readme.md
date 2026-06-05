# SCORM Redevelopment — Process Guide
 
Reference document for Claude sessions tasked with converting Storyline 360 SCORM packages into RCPI-template HTML pages for D2L Brightspace.
 
Read this alongside `project-overview.md` before touching any files.
 
---
 
## What This Process Does
 
Takes a Storyline 360 SCORM `.zip` file (without the original `.story` source) and redevelops all content into RCPI-template HTML pages using the standard block builder component system. The resulting pages are drop-in replacements for D2L content items.
 
---
 
## Step 1 — Inventory the SCORM
 
Upload the zip and run the following in `bash_tool`:
 
```bash
mkdir /tmp/scorm_extract
unzip -q /path/to/file.zip -d /tmp/scorm_extract
```
 
Then read the manifest to confirm it's a valid SCORM package and find the title:
 
```bash
cat /tmp/scorm_extract/imsmanifest.xml
```
 
---
 
## Step 2 — Extract Slide Content, Slide Order, and Audio/Video Mapping
 
All slide text lives in individual JS files under `html5/data/js/`. Slide order, asset index, and audio/video mapping all come from `data.js`. Run this combined script — it does everything in one pass and filters out known UI noise:
 
```python
import re, glob, os
 
BASE = '/tmp/scorm_extract'
 
# --- UI noise: strings present in every module that carry no content ---
UI_NOISE = {
    'Button 1', 'Button 2', 'Close B.png', 'Do you want to Exit?',
    'adminMenu_singleModules.png', 'logo_RCPI.jpg', 'rcip_logo_sm.png',
    'popup_Menu_sectionBlank.png', 'popup_Menu_sectionIntro.png',
    'slice3.png', 'Introduction', 'Rectangle', 'Rectangle 1', 'Rectangle 2',
    'Rectangle 8', 'Rectangle 9', 'Line', 'Oval', 'Picture', 'Group\\r\\',
}
 
def clean_html(text):
    text = re.sub(r'<[^>]+>', '', text)
    text = text.replace('\\n', '\n').replace('\\"', '"').replace('\\\\', '\\')
    return re.sub(r'[ \t]+', ' ', text).strip()
 
# --- Slide order (unique, in sequence, excluding Storyline prompt scenes) ---
with open(f'{BASE}/html5/data/js/data.js', 'r', errors='replace') as f:
    data_raw = f.read()
 
slide_seq = re.findall(r'"id":"([A-Za-z0-9]+\.[A-Za-z0-9]+)"', data_raw)
seen_slides = []
for s in slide_seq:
    if s not in seen_slides and not s.startswith('Prompt'):
        seen_slides.append(s)
 
print(f"--- Slide order ({len(seen_slides)} slides) ---")
for i, s in enumerate(seen_slides):
    print(f"  {i+1:2d}. {s.split('.')[-1]}")
 
# --- Asset index (audio + video) ---
asset_pattern = r'\{"kind":"asset","id":(\d+)[^}]*?"url":"([^"]+)"[^}]*\}'
assets = {}
for m in re.finditer(asset_pattern, data_raw):
    assets[int(m.group(1))] = m.group(2)
 
print("\n--- Audio assets ---")
for k, v in assets.items():
    if 'mp3' in v: print(f"  {k}: {v}")
print("\n--- Video assets ---")
for k, v in assets.items():
    if 'mp4' in v: print(f"  {k}: {v}")
 
# --- Slide → audio mapping ---
slide_audio = re.findall(r'"id":"([A-Za-z0-9]+\.[A-Za-z0-9]+)"[^}]*?"assetIds":\[([^\]]+)\]', data_raw)
print("\n--- Slide → Audio ---")
for sid, aids in slide_audio:
    asset_ids = [int(x.strip()) for x in aids.split(',')]
    audio = [assets[a] for a in asset_ids if a in assets and 'mp3' in assets.get(a, '')]
    if audio:
        print(f"  {sid.split('.')[-1]}: {[a.split('/')[-1] for a in audio]}")
 
# --- Slide text content (noise-filtered) ---
skip = {'data.js', 'frame.js', 'paths.js'}
slide_files = sorted(
    glob.glob(f'{BASE}/html5/data/js/5*.js') +
    glob.glob(f'{BASE}/html5/data/js/6*.js')
)
print("\n--- Slide text content ---")
for fpath in slide_files:
    fname = os.path.basename(fpath)
    if fname in skip: continue
    with open(fpath, 'r', errors='replace') as f:
        content = f.read()
    alt_texts = re.findall(r'"altText":"([^"]{5,})"', content)
    var_texts = re.findall(r'"vartext":"(.*?)"(?:,|\})', content)
    html_texts = re.findall(r'"html":"(.*?)"(?:,|\})', content)
    all_texts = []
    seen_t = set()
    for t in alt_texts + var_texts + html_texts:
        cleaned = clean_html(t)
        if (len(cleaned) > 8 and cleaned not in UI_NOISE
                and not cleaned.startswith('Slide %')
                and not cleaned.endswith('.png') and not cleaned.endswith('.jpg')
                and 'Pasted Image' not in cleaned and cleaned not in seen_t):
            seen_t.add(cleaned)
            all_texts.append(cleaned)
    if all_texts:
        print(f"\n  [{fname}]")
        for t in all_texts:
            print(f"    • {t}")
```
 
**What you get:** Slide sequence, audio/video asset filenames, and all content text — headings, body copy, quiz questions, feedback text — with UI chrome already stripped.
 
**Note on `txt__default_` images:** Some `mobile/` folders contain files named `txt__default_XXXX.png`. These are Storyline text layers rendered as graphics (e.g. stylised headings). They sometimes contain content not captured by the JS extraction. Check these manually if a slide appears to have text you'd expect but didn't find in the script output.
 
---
 
## Step 3 — Map Images to Slides
 
Images live in the `mobile/` folder. Filenames encode their display dimensions: `_CX{width}_CY{height}`. Run the same asset-mapping script but filter for image extensions. Focus on images with display width ≥ 200px — smaller ones are usually UI icons or buttons.
 
**Tip:** Background/full-slide images are typically 1024×522 or 1025×523. Person/illustration images are typically 200–500px wide. Icon sets appear as groups of same-size images (e.g. 12 × 161px = 6 domain icons with hover states).
 
---
 
## Step 4 — Identify Slide Types and Build the Page Plan
 
Before writing any HTML, map every slide to a content type:
 
| Storyline type | RCPI equivalent |
|---|---|
| Static text + image | Plain content row(s) with `figure-wrapper` |
| Tabbed content | Horizontal tabs → render as standard accordion |
| Click-to-reveal hotspot | `HOTSPOT` placeholder in `card-white` activity card + accordion fallback listing the revealed content |
| Accordion / click headings | Standard accordion |
| Drag and drop | Described as activity in `card-white`; interaction replaced with `MCQ` placeholder |
| Pick-many / pick-one MCQ | `MCQ` placeholder in its own content row |
| Text entry / free-text activity | Reflection block (`card-white` with `.reflection` div + textarea) |
| Audio narration slide | `<audio>` element + transcript icon-accordion beneath |
| Video slide | `card-primary` Watch block with `<video>` element |
| Title / transition slide | Merge into adjacent page; don't create a standalone page |
| Thank you / completion | Short `card-primary` completion message at end of final page |
| Summary / click-heading recap | Standard accordion with one item per summary point |
 
**Propose a page split before writing HTML.** Present it to the user for approval. Page count is driven by content volume — a dense 25-slide module may need 5 pages; a focused 10-slide module may only need 3. The aim is 2–5 desktop screens per page, not a fixed page count.
 
---
 
## Step 5 — Conventions for This Job Type
 
### Media paths
 
All media (audio, video, images) uses relative paths from a `media/` folder sitting alongside the HTML files:
 
```
./media/FILENAME.ext
```
 
The `media/` folder should contain the original SCORM filenames unchanged (e.g. `5ik6LEM9eU1_22050_160_0.mp3`).
 
### Audio
 
Every audio file gets:
1. An `<audio>` element in its own content row, placed where the narration occurred in the original:
```html
<audio controls style="width:100%;" aria-label="Descriptive label">
  <source src="./media/FILENAME.mp3" type="audio/mpeg">
</audio>
```
 
2. An icon-accordion immediately below it for the transcript:
```html
<div contenteditable="false">
  <div class="col-12">
    <div class="accordion transcript" id="icon-accordion-transcript-{id}">
      <div class="accordion-item">
        <div class="deletion-guard" contenteditable="true"></div>
        <h3 class="accordion-header" role="heading" aria-level="3" id="icon-accordion-transcript-{id}-header-0">
          <button class="accordion-button collapsed d-flex align-items-center gap-2 icon-header"
                  type="button" data-bs-toggle="collapse"
                  data-bs-target="#icon-accordion-transcript-{id}-collapse-0"
                  aria-expanded="false"
                  aria-controls="icon-accordion-transcript-{id}-collapse-0"
                  contenteditable="false">
            <i class="bi bi-card-text"></i>
            <span contenteditable="true">Audio Transcript</span>
            <span class="ms-auto"></span>
          </button>
        </h3>
        <div id="icon-accordion-transcript-{id}-collapse-0" class="accordion-collapse collapse"
             aria-labelledby="icon-accordion-transcript-{id}-header-0">
          <div class="deletion-guard" contenteditable="true"></div>
          <div class="accordion-body">
            <div contenteditable="false">
              <div contenteditable="true">
                <p>[Transcript to be added here.]</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```
 
If the transcript text was present in the SCORM (e.g. as a text layer or the narration matched on-screen text), use it verbatim as the transcript body.
 
**Multiple audio files per slide:** Some slides have two separate audio tracks in `assetIds` (e.g. an intro narration followed by a deeper explanation). Render each as its own `<audio>` + transcript accordion pair, in sequence, within the same content row or in adjacent rows. Give each accordion a unique ID suffix (`-01`, `-02`, etc.).
 
### Video
 
Use the `card-primary` Watch block pattern from `sample06-obesity-designs.html`, with a native `<video>` element:
 
```html
<div class="col-12">
  <div class="card card-primary" contenteditable="false">
    <div class="card-body">
      <div contenteditable="true">
        <div class="icon-heading">
          <animated-icons ...></animated-icons>
          <h3 class="card-title d-inline">Watch</h3>
        </div>
        <p class="card-text">Video title or description</p>
        <p class="card-text">
          <video controls style="max-width:100%;" poster="./media/POSTER.jpg"
                 aria-label="Descriptive label">
            <source src="./media/FILENAME.mp4" type="video/mp4">
          </video>
        </p>
      </div>
    </div>
  </div>
</div>
```
 
**Video poster:** Storyline always exports a `.jpg` thumbnail alongside every `.mp4`, with the same base filename (e.g. `video_6pyYTGf8Gnz_18_160_878x494.mp4` → `video_6pyYTGf8Gnz_18_160_878x494.jpg`). Always use it as the `poster` attribute — it is always available.
 
### Images
 
Include content images (backgrounds, person photos, diagrams, infographics) using the standard `figure-wrapper` pattern. Do not include UI chrome images (navigation buttons, progress bars, player controls, small icon buttons under ~80px).
 
For Venn diagrams or composite images made of multiple Storyline layers: use the most representative single image and note in an HTML comment that the original was a composite.
 
### Banner
 
Use `https://placehold.co/1200x200?text=COURSE+TITLE` until a real banner is provided.
 
### ID convention
 
Use `{component}-{descriptor}-{module-number}-{page-number}` e.g.:
- `accordion-summary-qi-01-13`
- `icon-accordion-transcript-qi-01-07`
- `flip-card-title-qi-01-04-2`
For a multi-module series: module 1 = `qi-01`, module 2 = `qi-02` etc.
 
### Card usage (non-obesity courses)
 
Without course-specific icon images, use:
- `card-primary` — course objectives, completion message, Watch/video blocks
- `card-white` — activity cards, how-to guides, general callouts
- No `card-with-icon` unless the course has its own icon assets
Activities never use icon cards. Activity heading is always `Activity` (no colon or sub-title in the heading itself; context goes in the body text).
 
### Content rules
 
- **Never add or change text.** SCORM content is considered signed-off. Only add headings for scannability if the original slide had an explicit heading that was rendered as a graphic rather than text.
- Transcript text found in the SCORM may be used verbatim.
- Where interactions cannot be replicated (drag-and-drop, branching), describe the activity in plain text inside a `card-white` Activity card, then add an `MCQ` or `HOTSPOT` placeholder on its own line as appropriate.
- If the SCORM had a patient story or case narrative as audio, include the full text as the transcript body — don't truncate it.
---
 
## Step 6 — File Delivery
 
Deliver pages as individual `.html` files named:
 
```
qi-01-01-landing.html
qi-01-02-quality.html
...
```
 
Work in batches of 2 pages: deliver, wait for review, then continue. Do not produce all pages in one turn without a review checkpoint unless explicitly told to.
 
---
 
## Common Gotchas
 
**Storyline encodes text in two places.** `altText` fields contain accessible text strings (often the real content). `vartext`/`html` fields contain rich text as escaped HTML. Both need to be extracted and cross-referenced — neither alone is complete.
 
**Font ligatures break text.** Storyline's SVG rendering sometimes drops letters from words when extracting from `paths.js` (e.g. "effective" becomes "eective", "first" becomes "rst"). Always cross-check against `altText` extractions and correct silently.
 
**Hover states double the image count.** Domain icon sets and similar interactive elements have two image assets per icon (normal + hover state). Use the first (non-`_X` or non-`_Y` suffix) variant.
 
**Slide order is in `data.js`, not the filenames.** The `slideMap.slideRefs` array in `data.js` gives the actual presentation order. File naming (5xxx, 6xxx) does not reflect sequence.
 
**Background images ≠ content images.** Full-slide backgrounds (1024×522) are decorative. Only include them if they contain meaningful visual information (e.g. a hospital corridor with labelled QI projects). Otherwise omit them.
 
**The `mobile/` folder contains all usable images.** The `story_content/` folder contains audio, video, and a `story.js` (Flash fallback — ignore). All images in a modern Storyline SCORM are in `mobile/`.
 
---
 
## Existing Pages Produced
 
| Job | SCORM title | Pages | Output files |
|---|---|---|---|
| QI Module 1 | RCPI_QualityImprovement_MODULE1 | 6 | `qi-01-01` through `qi-01-06` |
| QI Module 2 | RCPI_QualityImprovement_MODULE2 | 5 | `qi-02-01` through `qi-02-05` |
| QI Module 3 | RCPI_QualityImprovement_MODULE3 | 3 | `qi-03-01` through `qi-03-03` |
| QI Module 4 | RCPI_QualityImprovement_MODULE4 | 4 | `qi-04-01` through `qi-04-04` |
