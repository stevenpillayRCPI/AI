# RCPI Obesity Course – Project Overview
 
Reference document for Claude sessions working on the RCPI obesity education course. Read this before touching HTML pages in this project.
 
## Context
 
- **Owner:** Royal College of Physicians of Ireland (RCPI)
- **Course:** Diploma in Obesity – multi-module online course
- **LMS:** D2L Brightspace (the HTML pages are imported into D2L's WYSIWYG editor)
- **Framework:** Bootstrap 5 with a custom RCPI theme layer
- **Current work:** Module 3, Week 4 — *Governance, Policy, and the Economics of Equity*. Unique IDs in this week use the pattern `{component}-{descriptor}-3-4-{NN}` where `3-4` = Module 3 Week 4 and `NN` is sequential. Future weeks should mirror this — e.g. `3-5-NN` for Module 3 Week 5.
## File Layout
 
`/mnt/project/` contains:
 
- **`sample01.html` – `sample05.html`** — Canonical RCPI page templates. Treat as the source of truth for markup conventions.
- **`sample06-obesity-designs.html`** — Component design reference. Contains the reflection block, icon-column card pattern, and copy-button script.
- **`bootstrap.css` / `bootstrap_bundle.js`** — Theme + Bootstrap 5 bundle (loaded from a shared path: `/shared/HTML-Template-Library/HTML-Templates-RCPI/rcpi_template/01_layout_templates/../../../Templates2025/`).
- **`health-icons.css` / `icon-data.js`** — Custom icon system.
- **Interaction modules** (each provides the JS for one component pattern):
  - `accordions.js`, `numbered-accordions.js`, `icon-accordions.js`
  - `tabs.js`, `vertical-tabs.js`
  - `flipcards.js`
  - `click-and-reveal.js`
  - `image-carousels.js`, `text-carousels.js`
  - `tables.js`, `reveal-tables.js`
  - `icon-lists.js`, `static-templates.js`
- **Tooling:** `builder.js`, `copy.js`, `ids.js`, `color-theme.js`.
When working with this project, the JS interaction files are **rarely needed**. The markup is static Bootstrap with `data-bs-toggle` attributes; D2L picks up the scripts at runtime. To save tokens, future sessions should only load `sample01.html` + one or two relevant samples unless a specific interaction is being debugged.
 
## Standard Page Skeleton
 
Every page follows this skeleton. Copy verbatim and only edit the title + body content rows.
 
```html
<!DOCTYPE html>
<html lang="en"><head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PAGE TITLE</title>
    <link rel="stylesheet" href="/shared/HTML-Template-Library/HTML-Templates-RCPI/rcpi_template/01_layout_templates/../../../Templates2025/bootstrap.css">
    <script defer="" src="/shared/HTML-Template-Library/HTML-Templates-RCPI/rcpi_template/01_layout_templates/../../../Templates2025/bootstrap.bundle.js"></script>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
    <link rel="stylesheet" href="/shared/HTML-Template-Library/HTML-Templates-RCPI/rcpi_template/01_layout_templates/../../../Templates2025/health-icons.css">
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined" rel="stylesheet">
    <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.hugeicons.com/font/hgi-stroke-rounded.css">
    <script defer="" src="/shared/HTML-Template-Library/HTML-Templates-RCPI/rcpi_template/01_layout_templates/../../../Templates2025/embed-animated-icons.js"></script>
  <style>
    :root {
      --bs-primary: var(--bs-navy);
      --bs-secondary: var(--bs-gold);
      --bs-tertiary: var(--bs-navy);
      --bs-primary-text: #ffffff;
      --bs-secondary-text: #000000;
      --bs-tertiary-text: #ffffff;
    }
  </style>
</head>
<body>
<div class="container">
  <header contenteditable="false">
    <div class="header-image-wrapper decorative" contenteditable="true">
      <img class="decorative"
           src="/shared/HTML-Template-Library/HTML-Templates-RCPI/rcpi_template/01_layout_templates/../../../../banners/obesity-dip-header.png"
           alt="" title="" data-d2l-editor-default-img-style="true" style="max-width: 100%;">
    </div>
    <div class="header-text-primary" contenteditable="true">
      <h1>PAGE TITLE</h1>
    </div>
  </header>
 
  <!-- One or more content rows here -->
</div>
</body>
</html>
```
 
## Content Row Pattern
 
Every block of page content lives inside this row wrapper. The `deletion-guard` divs and `contenteditable` attributes are required for the D2L editor — do not remove them.
 
```html
<div class="row wysiwyg-mode" contenteditable="false">
  <div class="deletion-guard" contenteditable="true"></div>
  <div class="editable-row-content wysiwyg-mode" contenteditable="true">
    <!-- Real content goes here -->
  </div>
  <div class="deletion-guard" contenteditable="true"></div>
</div>
```
 
## CSS Variables (Theme)
 
The `:root` block in the skeleton remaps Bootstrap's primary palette to RCPI navy/gold:
 
| Variable | Value | Used for |
|---|---|---|
| `--bs-primary` | `var(--bs-navy)` | Primary buttons, primary cards, primary accents |
| `--bs-secondary` | `var(--bs-gold)` | Secondary buttons, "Open All", highlights |
| `--bs-tertiary` | `var(--bs-navy)` | Tertiary cards, info-style boxes |
| `--bs-primary-text` | `#ffffff` | Text on primary background |
| `--bs-secondary-text` | `#000000` | Text on gold background |
| `--bs-tertiary-text` | `#ffffff` | Text on tertiary background |
 
`bootstrap.css` itself defines the underlying `--bs-navy` and `--bs-gold` tokens — do not redefine them per page.
 
## Card Usage Rules
 
**For obesity course content**, use the module icon cards (`card-white card-with-icon`) with the module image icons (m1-icon, m2-icon, m3-icon). These are the standard callout/highlight card for this course. Do **not** use Bootstrap icon variants (`bi bi-star-fill` etc.) in their place.
 
**For non-obesity or general content**, prefer `card-white` first, then `card-primary`. Avoid `card-secondary` and `card-tertiary` unless there is a specific design reason.
 
**Activity cards** always use `card-white` with an "Activity:" heading (see Activity Card section below).
 
Module icon paths:
- Module 1: `/content/enforced/13933-COURSEREDESIGN_18AUG2025/module-icons/m1-icon-540-gold-whitebg.png`
- Module 2: `/content/enforced/13933-COURSEREDESIGN_18AUG2025/module-icons/m2-icon-540-mixed-whitebg.png.png`
- Module 3: `/content/enforced/13933-COURSEREDESIGN_18AUG2025/module-icons/m3-icon-540-mixed-whitebg.png`
Use the icon matching the module the page belongs to.
 
## Reusable Component Patterns
 
All examples use the `3-4-NN` ID convention; substitute the active week and a fresh sequence number.
 
### Module Icon Card (obesity course standard callout)
 
```html
<div class="col-12">
  <div class="card card-white card-with-icon" contenteditable="false">
    <div class="card-body d-flex">
      <div class="icon-column">
        <img class="decorative" src="/content/enforced/13933-COURSEREDESIGN_18AUG2025/module-icons/m3-icon-540-mixed-whitebg.png" alt="" title="" data-d2l-editor-default-img-style="true" style="max-width: 100%;">
      </div>
      <div class="content-column">
        <div contenteditable="true">
          <p>Card content here.</p>
        </div>
      </div>
    </div>
  </div>
</div>
```
 
### Plain Card (white or primary)
 
```html
<div class="col-12">
  <div class="card card-white" contenteditable="false">
    <div class="card-body">
      <div contenteditable="true">
        <h3 class="card-title">Title</h3>
        <p class="card-text">Content</p>
      </div>
    </div>
  </div>
</div>
```
 
### Accordion (standard, with Open All button)
 
The accordion header `<span>` and accordion body inner `<div>` both need `contenteditable="true"`. The outer structural elements are `contenteditable="false"`.
 
```html
<div class="col-12">
  <div class="d-flex justify-content-end" contenteditable="false">
    <button class="btn btn-secondary mb-3 accordion-toggle-button"
            data-accordion-id="accordion-NAME-3-4-NN">Open All</button>
  </div>
  <div class="accordion wysiwyg-mode" id="accordion-NAME-3-4-NN">
    <div class="accordion-item">
      <div class="deletion-guard" contenteditable="true"></div>
      <h3 class="accordion-header" role="heading" aria-level="3" id="accordion-NAME-3-4-NN-header-0">
        <button class="accordion-button collapsed" type="button"
                data-bs-toggle="collapse"
                data-bs-target="#accordion-NAME-3-4-NN-collapse-0"
                aria-expanded="false"
                aria-controls="accordion-NAME-3-4-NN-collapse-0"
                contenteditable="false">
          <span contenteditable="true">Item title</span>
        </button>
      </h3>
      <div id="accordion-NAME-3-4-NN-collapse-0" class="accordion-collapse collapse"
           aria-labelledby="accordion-NAME-3-4-NN-header-0">
        <div class="deletion-guard" contenteditable="true"></div>
        <div class="accordion-body">
          <div contenteditable="false">
            <div contenteditable="true">
              <p>Body content…</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Repeat accordion-item blocks -->
  </div>
</div>
```
 
### Numbered Accordion
 
Same structure as standard accordion but add class `numbered-accordion` to the `.accordion` div and include an empty `<ol></ol>` immediately inside it (D2L JS uses this to inject numbers).
 
```html
<div class="accordion numbered-accordion wysiwyg-mode" id="numbered-accordion-NAME-3-4-NN">
  <ol></ol>
  <div class="accordion-item">
    <!-- same internal structure as standard accordion -->
  </div>
</div>
```
 
### Icon Accordion (transcript style)
 
Used for transcripts, image-text alt versions, and audio transcripts. The `accordion` div also takes the `transcript` class. Note the icon and `ms-auto` span inside the button.
 
```html
<div class="col-12">
  <div class="accordion transcript wysiwyg-mode" id="icon-accordion-NAME-3-4-NN">
    <div class="accordion-item">
      <div class="deletion-guard" contenteditable="true"></div>
      <h3 class="accordion-header" role="heading" aria-level="3" id="icon-accordion-NAME-3-4-NN-header-0">
        <button class="accordion-button collapsed d-flex align-items-center gap-2 icon-header"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#icon-accordion-NAME-3-4-NN-collapse-0"
                aria-expanded="false"
                aria-controls="icon-accordion-NAME-3-4-NN-collapse-0"
                contenteditable="false">
          <i class="bi bi-card-text"></i>
          <span contenteditable="true">Transcript</span>
          <span class="ms-auto"></span>
        </button>
      </h3>
      <div id="icon-accordion-NAME-3-4-NN-collapse-0" class="accordion-collapse collapse"
           aria-labelledby="icon-accordion-NAME-3-4-NN-header-0">
        <div class="deletion-guard" contenteditable="true"></div>
        <div class="accordion-body">
          <div contenteditable="false">
            <div contenteditable="true">
              <p>Transcript content…</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```
 
### References Accordion
 
A specific variant of the icon accordion used at the bottom of every page. Uses `bi-card-list` icon and id `references-accordion`.
 
```html
<div class="col-12">
  <div class="accordion transcript" id="references-accordion">
    <div class="accordion-item">
      <div class="deletion-guard" contenteditable="true"></div>
      <h2 class="accordion-header" role="heading" aria-level="3" id="references-accordion-header-0">
        <button class="accordion-button collapsed d-flex align-items-center gap-2 icon-header"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#references-accordion-collapse-0"
                aria-expanded="true"
                aria-controls="references-accordion-collapse-0"
                contenteditable="false">
          <i class="bi bi-card-list"></i>
          <span contenteditable="true">References</span>
        </button>
      </h2>
      <div id="references-accordion-collapse-0" class="accordion-collapse collapse show"
           aria-labelledby="references-accordion-header-0">
        <div class="deletion-guard" contenteditable="true"></div>
        <div class="accordion-body">
          <div contenteditable="false">
            <div contenteditable="true">
              <ol>
                <li>Reference here.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```
 
### Tabs (horizontal)
 
The tab nav and tab content panes both need `wysiwyg-mode` so they are visible in D2L edit view. Tab button labels use `contenteditable="true"` spans. Tab pane content divs are `contenteditable="true"`.
 
```html
<div class="col-12">
  <ul class="nav nav-tabs nav-fill horizontal-tabs wysiwyg-mode" id="tabs-NAME-3-4-NN-nav" role="tablist" contenteditable="false">
    <li class="nav-item" role="presentation">
      <span class="deletion-guard" contenteditable="true"></span>
      <button class="nav-link active" id="tabs-NAME-3-4-NN-tab-0"
              data-bs-toggle="tab" data-bs-target="#tabs-NAME-3-4-NN-content-0"
              role="tab" aria-controls="tabs-NAME-3-4-NN-content-0"
              aria-selected="true" type="button" contenteditable="false">
        <span class="deletion-guard" contenteditable="true">&nbsp;</span>
        <span contenteditable="true">Tab A</span>
        <span class="deletion-guard" contenteditable="true">&nbsp;</span>
      </button>
      <span class="deletion-guard" contenteditable="true"></span>
    </li>
    <!-- more nav-item blocks -->
  </ul>
  <div class="tab-content border border-1 p-3 wysiwyg-mode" id="tabs-NAME-3-4-NN-content" contenteditable="false">
    <div class="tab-pane active" id="tabs-NAME-3-4-NN-content-0" role="tabpanel" aria-labelledby="tabs-NAME-3-4-NN-tab-0">
      <div contenteditable="true">
        <h3>Tab A heading</h3>
        <p>Tab A content…</p>
      </div>
    </div>
    <!-- more tab-pane blocks -->
  </div>
</div>
```
 
### Vertical Tabs
 
```html
<div class="vertical-tabs-wrapper" contenteditable="false">
  <ul class="nav nav-tabs d-flex flex-row flex-md-column" id="vertical-tabs-NAME-3-4-NN" role="tablist">
    <li class="nav-item" role="presentation">
      <button class="nav-link active" id="vtab-NAME-3-4-NN-1-tab"
              data-bs-toggle="tab" data-bs-target="#vtab-NAME-3-4-NN-1-content"
              role="tab" aria-controls="vtab-NAME-3-4-NN-1-content"
              aria-selected="true" type="button">
        <span class="deletion-guard" contenteditable="true"></span>
        <span contenteditable="true">Tab 1</span>
        <span class="deletion-guard" contenteditable="true"></span>
      </button>
    </li>
    <!-- more nav-item blocks -->
  </ul>
  <div class="tab-content">
    <div class="tab-pane show active" id="vtab-NAME-3-4-NN-1-content" role="tabpanel" aria-labelledby="vtab-NAME-3-4-NN-1-tab">
      <div class="deletion-guard" contenteditable="true"></div>
      <div contenteditable="true">
        <h3>Tab 1 heading</h3>
        <p>Tab 1 content…</p>
      </div>
      <div class="deletion-guard" contenteditable="true"></div>
    </div>
  </div>
</div>
```
 
### Flip Cards
 
Flip cards sit inside `<div class="editable-row-content wysiwyg-mode" contenteditable="true">` — this is what keeps them visible in D2L edit mode (they do not use a separate `wysiwyg-mode` wrapper inside). Front and back content divs are `contenteditable="true"`. The outer `.flip-cards` wrapper is `contenteditable="false"`.
 
```html
<div class="flip-cards" contenteditable="false">
  <div class="col-12 col-sm-6">
    <div class="flip-card-container">
      <div class="flip-card mx-auto my-3 show" aria-labelledby="flip-card-title-NAME-3-4-NN-0">
        <div class="flip-card-inner" aria-label="Flip card" tabindex="0">
          <div class="flip-card-front">
            <div class="flip-card-front-content">
              <div contenteditable="true">
                <h3 id="flip-card-title-NAME-3-4-NN-0">Front title</h3>
              </div>
            </div>
          </div>
          <div class="flip-card-back">
            <div class="flip-card-back-content">
              <div class="flip-card-header-primary">
                <div contenteditable="true">
                  <h3>Back title</h3>
                </div>
              </div>
              <div class="flip-card-back-body">
                <div contenteditable="true">
                  <p>Back content…</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- Repeat per card -->
</div>
```
 
### Click-and-Reveal
 
```html
<div class="col-12">
  <div class="reveal-container mb-4">
    <button class="btn btn-secondary reveal-button"
            id="reveal-button-NAME-3-4-NN-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#reveal-NAME-3-4-NN-0"
            aria-expanded="false"
            aria-controls="reveal-NAME-3-4-NN-0"
            contenteditable="false">
      <span contenteditable="true">Reveal</span>
    </button>
    <div class="row wysiwyg-mode">
      <div class="reveal-item">
        <div class="collapse" id="reveal-NAME-3-4-NN-0" role="region" aria-labelledby="reveal-button-NAME-3-4-NN-0">
          <div contenteditable="false">
            <div contenteditable="true">
              <p>Revealed content…</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```
 
### Standard Table
 
Wrap in `.table-responsive`. The outer `<div>` gets `contenteditable="true"`; do **not** add `contenteditable` to individual cells, headers, or rows.
 
```html
<div class="table-responsive" contenteditable="true">
  <table class="table">
    <caption>Descriptive caption</caption>
    <thead>
      <tr><th>Col 1</th><th>Col 2</th></tr>
    </thead>
    <tbody>
      <tr><td>…</td><td>…</td></tr>
    </tbody>
  </table>
</div>
```
 
### Reveal Table
 
The caption gets `contenteditable="true"`. The header row (`<tr>` inside `<thead>`) gets `contenteditable="true"` but individual `<th>` cells do **not**. Do not add `contenteditable` to body cells or buttons.
 
```html
<div class="col-12">
  <div class="table-responsive row reveal-table fade-in">
    <table class="table">
      <caption contenteditable="true">Caption</caption>
      <thead>
        <tr contenteditable="true">
          <th scope="col">Prompt</th>
          <th scope="col">Reveal Content</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td contenteditable="false" class="flex-column">
            <div contenteditable="true">Row prompt text</div>
            <button class="btn btn-secondary mt-2 mx-auto" type="button"
                    id="reveal-button-reveal-tables-NAME-3-4-NN-0"
                    data-bs-toggle="collapse"
                    data-bs-target="#reveal-tables-NAME-3-4-NN-0"
                    aria-expanded="false"
                    aria-controls="reveal-tables-NAME-3-4-NN-0"
                    contenteditable="false">
              <span contenteditable="true">Reveal</span>
            </button>
          </td>
          <td>
            <div class="collapse table-collapse" id="reveal-tables-NAME-3-4-NN-0" role="region"
                 aria-labelledby="reveal-button-reveal-tables-NAME-3-4-NN-0">
              <div contenteditable="false">
                <div contenteditable="true">Revealed content</div>
              </div>
            </div>
          </td>
        </tr>
        <!-- Repeat rows -->
      </tbody>
    </table>
    <button class="scroll-arrow" aria-hidden="true" style="transition: opacity 0.5s ease-out;">→</button>
  </div>
</div>
```
 
### Text Carousel
 
```html
<div class="row fade-in">
  <div id="text-carousel-NAME-3-4-NN" class="text-carousel carousel slide col-12 wysiwyg-mode"
       aria-roledescription="carousel" aria-label="Text carousel" contenteditable="false">
    <div class="carousel-indicators text-carousel-indicators" role="tablist">
      <button type="button" data-bs-target="#text-carousel-NAME-3-4-NN" data-bs-slide-to="0"
              role="tab" class="active" aria-selected="true" aria-current="true" aria-label="Slide 1"></button>
      <button type="button" data-bs-target="#text-carousel-NAME-3-4-NN" data-bs-slide-to="1"
              role="tab" aria-selected="false" aria-label="Slide 2"></button>
    </div>
    <div class="text-carousel-container">
      <button class="text-carousel-control-prev btn btn-dark" type="button"
              data-bs-target="#text-carousel-NAME-3-4-NN" data-bs-slide="prev" aria-label="Previous slide">
        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Previous</span>
      </button>
      <div class="carousel-inner">
        <div class="carousel-item active" id="text-carousel-NAME-3-4-NN-item-0"
             role="tabpanel" aria-roledescription="slide" aria-label="1 of 2">
          <div class="deletion-guard" contenteditable="true"></div>
          <div class="text-carousel-content">
            <div contenteditable="true">
              <h3>Slide 1 heading</h3>
              <p>Slide 1 content…</p>
            </div>
          </div>
          <div class="deletion-guard" contenteditable="true"></div>
        </div>
        <!-- Repeat carousel-item blocks -->
      </div>
      <button class="text-carousel-control-next btn btn-dark" type="button"
              data-bs-target="#text-carousel-NAME-3-4-NN" data-bs-slide="next" aria-label="Next slide">
        <span class="carousel-control-next-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Next</span>
      </button>
    </div>
  </div>
</div>
```
 
### Image Carousel
 
```html
<div class="row fade-in">
  <div id="carousel-NAME-3-4-NN" class="carousel image-carousel slide col-12 col-md-10 offset-md-1 wysiwyg-mode"
       aria-roledescription="carousel" aria-label="Image carousel" contenteditable="false">
    <div class="carousel-indicators" role="tablist">
      <button type="button" data-bs-target="#carousel-NAME-3-4-NN" data-bs-slide-to="0"
              role="tab" class="active" aria-selected="true" aria-current="true" aria-label="Slide 1"></button>
      <!-- more indicators -->
    </div>
    <div class="carousel-inner">
      <div class="carousel-item active" id="carousel-NAME-3-4-NN-item-0"
           role="tabpanel" aria-roledescription="slide" aria-label="1 of 2">
        <div class="deletion-guard" contenteditable="true"></div>
        <div class="carousel-image" contenteditable="false">
          <div contenteditable="true">
            <img src="https://placehold.co/600x400/EEE/31343C?text=Image" alt="Descriptive alt" class="d-block w-100">
          </div>
        </div>
        <div class="deletion-guard" contenteditable="true"></div>
        <div class="carousel-caption d-md-block" contenteditable="false">
          <div contenteditable="true">
            <h3>Caption heading</h3>
            <p>Caption text</p>
          </div>
        </div>
        <div class="deletion-guard" contenteditable="true"></div>
      </div>
    </div>
    <div class="d-flex">
      <button class="carousel-control-prev btn btn-dark w-1" type="button"
              data-bs-target="#carousel-NAME-3-4-NN" data-bs-slide="prev" aria-label="Previous slide">
        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Previous</span>
      </button>
      <button class="carousel-control-next btn btn-dark w-1" type="button"
              data-bs-target="#carousel-NAME-3-4-NN" data-bs-slide="next" aria-label="Next slide">
        <span class="carousel-control-next-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Next</span>
      </button>
    </div>
    <div class="fullscreen-icon" role="button" aria-label="View image in fullscreen" tabindex="0">
      <i class="bi bi-arrows-fullscreen" aria-hidden="true"></i>
    </div>
  </div>
</div>
```
 
### Reflection Block
 
From `sample06-obesity-designs.html`. Use the module icon card (`card-white card-with-icon`) as the wrapper.
 
```html
<div class="col-12">
  <div class="card card-white card-with-icon" contenteditable="false">
    <div class="card-body d-flex">
      <div class="icon-column">
        <img class="decorative" src="/content/enforced/13933-COURSEREDESIGN_18AUG2025/module-icons/m3-icon-540-mixed-whitebg.png" alt="" title="" data-d2l-editor-default-img-style="true" style="max-width: 100%;">
      </div>
      <div class="content-column">
        <div contenteditable="true">
          <div class="reflection">
            <h2 class="reflection-title">Reflection</h2>
            <p>Reflection prompt text here.</p>
            <p><em>You may use the box below to write and export your thoughts.</em></p>
            <p><em>Note: Your response will not be submitted, viewed, or graded.</em></p>
            <textarea class="reflection-text" placeholder="Enter your text here..."></textarea>
            <button class="save-reflection">Save to Word Document</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```
 
### Activity Card
 
All learner activities must sit inside a `card-white` card with an "Activity:" heading. Sub-content (tabs, accordions, reveals, reflections, etc.) goes inside or below the card body.
 
```html
<div class="col-12">
  <div class="card card-white" contenteditable="false">
    <div class="card-body">
      <div contenteditable="true">
        <h2 class="card-title">Activity</h2>
        <p class="card-text">Activity instructions…</p>
        <!-- Sub-content (tabs, accordion, reflection, etc.) here -->
      </div>
    </div>
  </div>
</div>
```
 
### MCQ and Hotspot Markers
 
Do **not** build MCQ or hotspot interactions, or include question text, options, or answers. Place only a single capitalised marker word in its own content row:
 
```html
<div class="row wysiwyg-mode" contenteditable="false">
  <div class="deletion-guard" contenteditable="true"></div>
  <div class="editable-row-content wysiwyg-mode" contenteditable="true">
    MCQ
  </div>
  <div class="deletion-guard" contenteditable="true"></div>
</div>
```
 
```html
<div class="row wysiwyg-mode" contenteditable="false">
  <div class="deletion-guard" contenteditable="true"></div>
  <div class="editable-row-content wysiwyg-mode" contenteditable="true">
    HOTSPOT
  </div>
  <div class="deletion-guard" contenteditable="true"></div>
</div>
```
 
### Image Placeholders
 
For images not yet supplied, use `https://placehold.co/WIDTHxHEIGHT?text=...` with a descriptive `alt`. Add an HTML comment above suggesting the image concept if relevant.
 
```html
<!-- Suggested image: [describe concept] -->
<div class="col-12">
  <div class="figure-wrapper">
    <figure class="wysiwyg-mode" contenteditable="false">
      <div class="image-container" contenteditable="true">
        <img src="https://placehold.co/1200x600?text=Image+description" alt="Descriptive alt text" class="img-fluid">
      </div>
      <figcaption contenteditable="false">
        <span contenteditable="true">Caption text</span>
      </figcaption>
    </figure>
  </div>
</div>
```
 
## contenteditable and wysiwyg-mode Reference
 
This table summarises the rules for the most common components. When in doubt, follow the sample files exactly.
 
| Component | `wysiwyg-mode` on | `contenteditable="true"` on |
|---|---|---|
| Row wrapper | `.row`, `.editable-row-content` | `.deletion-guard`, `.editable-row-content` |
| Accordion | `.accordion` | `.deletion-guard` divs, header `<span>`, body inner `<div>` |
| Tabs (horizontal) | `.nav` (nav-tabs), `.tab-content` | Tab label `<span>`, tab pane content `<div>` |
| Flip cards | n/a (parent row handles it) | Front content `<div>`, back title `<div>`, back body `<div>` |
| Text carousel | `.text-carousel` | `.text-carousel-content` inner `<div>`, `.deletion-guard` divs |
| Image carousel | `.image-carousel` | `.carousel-image` inner `<div>`, `.carousel-caption` inner `<div>`, `.deletion-guard` divs |
| Standard table | n/a | Outer `.table-responsive` wrapper `<div>` only |
| Reveal table | n/a | `<caption>`, header `<tr>` (not individual `<th>`), prompt `<div>` inside `<td>` |
| Click-and-reveal | `.row` inside reveal-item | Reveal button `<span>`, content inner `<div>` |
 
## Authoring Rules (from the project brief)
 
These rules apply to the obesity course specifically. For non-obesity content ignore the obesity specific cards but you may use the Watch block and the reflection blocks from the obesity sample.
 
For SCORM redevelopment work, see scorm-redevelopment-readme.md.
 
1. **No text changes.** Content has been signed off — copy verbatim. New headings may be added sparingly for scannability.
2. **Length:** every page must be at least two desktop screens, but no more than ~5 minutes of reading (longer only if there's a detailed activity).
3. **Visual rhythm:** never more than 3–4 consecutive paragraphs without a card, image, list, or interactive element breaking them up.
4. **Activities live in cards** — `card-white` with an "Activity:" heading. Sub-content (tabs/accordions/reflection etc.) goes inside or below the card.
5. **Unique IDs everywhere.** Two interactions on the same page must never share an ID. Use the `{component}-{descriptor}-{module}-{week}-{NN}` pattern.
6. **External links** always `target="_blank" rel="noopener"`.
7. **D2L-friendly markup:** keep `contenteditable`, `deletion-guard`, and `wysiwyg-mode` attributes intact on all components.
8. **MCQ / Hotspot:** write only the word `MCQ` or `HOTSPOT` in its own content row. No question text, options, or components.
9. **Images:** use `https://placehold.co/` placeholders with descriptive `alt` text. Add an HTML comment suggesting the image concept above the figure wrapper.
## Module 3 Week 4 — Pages Produced
 
| # | Filename | Topic |
|---|---|---|
| 00 | `00-landing.html` | Weekly overview, learning outcomes, activities table, guiding questions |
| 01 | `01-policy-appraisal-intro.html` | WPR framework intro + Bacchi's 6 questions |
| 02 | `02-applying-wpr-lens.html` | Canada / England examples + Ireland policy timeline 2005–2015 |
| 03 | `03-wpr-lens-ireland-who.html` | HSE Obesity Model of Care vs WHO European framework |
| 04 | `04-analysing-structures-intro.html` | 8 governance flip cards + 3-layer governance accordion |
| 05 | `05-data-sharing-structures.html` | Digital health, fragmented vs integrated scenarios, minimum datasets |
| 06 | `06-equity-resource-allocation.html` | Resource tabs + upstream/downstream river analogy |
| 07 | `07-prevention-levels-challenges.html` | Primary/Secondary/Tertiary prevention + 7 challenges + 3 MCQs |
| 08 | `08-evaluate-models-reforms.html` | Irish Chronic Disease Framework, integrated models, reforms |
| 09 | `09-application-task.html` | €10 million Ministerial Briefing + AI role-play |
| 10 | `10-summary.html` | Week wrap-up + 4 key-takeaway cards |
| 11 | `11-references.html` | References + further reading + resource links |
| 12 | `12-discussion-forum.html` | Discussion prompt + engagement guidance |
| 13 | `13-knowledge-check.html` | 6-question MCQ quiz |
 
## Token-Saving Tips for Future Sessions
 
1. **Send the dev doc + `sample01.html` only.** The other samples and all JS files are covered by this overview document.
2. **Reference this overview** rather than asking Claude to re-derive conventions.
3. **Work in batches of 3–4 pages** per turn rather than one giant turn — it gives natural cost checkpoints.
4. **Reuse the skeleton verbatim** — no per-page variation needed in the `<head>` or header.
## Related Documents
 
- **`scorm-redevelopment-readme.md`** — Process guide for converting Storyline 360 SCORM packages into RCPI-template HTML pages. Read this when a `.zip` SCORM file is provided rather than a dev doc.
