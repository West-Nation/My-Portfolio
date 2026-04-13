# Portfolio Projects Guide

This guide explains how to add projects to your portfolio cards, configure previews (including the built-in UI/UX editor), and manually add projects for each category.

## Overview
- Project data is defined in a single JSON file used to render cards, modals and previews.
- Previews are handled based on project properties: Expo Snack for mobile apps, iframe/live links for web projects, Figma embeds for UI/UX design, and the built-in UI/UX code editor for HTML/CSS/JS demos.

## Key Files
- projects.json: Source of truth for project cards and previews
- index.html: Contains filter buttons and modal structure
- main.js: Renders project cards, handles filters, and builds preview/editor layouts
- styles.css: Styles the workspace (preview + editor), modal, and sticky controls

## Supported Categories
Use one of these exact category labels for consistent filtering and layout:
- All
- Web Development
- Mobile Apps
- AI/ML
- UI/UX Design
- Canva Design
- Avatar

If you need a new category, add the string to the `categories` array in projects.json, and add a matching filter button in index.html.

## Adding a Project Entry (Step-by-step)
1. Open projects.json and add a new object to the top-level `projects` array.
2. Provide these core fields:
   - id: unique string identifier
   - title: human-readable project title
   - description: short summary
   - detailedDescription: a longer description for the modal
   - techStack: array of strings, e.g. ["React", "Node.js"]
   - category: one of the supported labels above
   - status: e.g. "Ready", "live", "development", "design"
   - featured: boolean (true/false)
   - thumbnail: relative image path for the card thumbnail (e.g. images/myproj-thumb.jpg)
   - screenshots: optional array of image paths
3. Choose ONE appropriate preview source (depending on project type):
   - Web Development: set `liveUrl` to a deploy URL or relative demo path (prefer external URLs or simple in-repo examples)
   - Mobile Apps: set `expoUrl` to a Snack link (snack.expo.dev)
   - UI/UX Design (Figma): set `figmaUrl` to the share/embed URL
   - UI/UX Editor (HTML/CSS/JS demo): set `codeSnippets` using either object or array format (see next section)
   - Videos: set `videos` to an array of .mp4 or .webm paths to show the video player
   - Image Gallery: set `imageGallery` to an array of image paths

## Mobile Apps via Expo Snack (snack.expo.dev)
To show a mobile app preview, add `expoUrl` with a Snack link:
```
"category": "Mobile Apps",
"expoUrl": "https://snack.expo.dev/@youruser/your-app"
```
When present, the UI will show an Expo preview button and treat the project as a mobile app. Use Snack for consistent, embeddable previews.

## UI/UX Editor for HTML/CSS/JS Demos
There’s a built-in code editor that displays tabs for HTML, CSS, and JS, plus Run and Copy controls. Only the code panes scroll; tabs and controls remain static.

Two data formats are supported for `codeSnippets`:
1) Object format:
```
"codeSnippets": {
  "html": "<div class=\"card\">...</div>",
  "css": "body{...}",
  "js": "console.log('Hello')"
}
```
2) Array format (title + language + code):
```
"codeSnippets": [
  { "title": "HTML", "language": "html", "code": "<div>...</div>" },
  { "title": "CSS", "language": "css", "code": "body{...}" },
  { "title": "JavaScript", "language": "javascript", "code": "alert('Hi')" }
]
```
Notes:
- Escape quotes in JSON strings properly.
- Keep code concise for better UX. The preview iframe height auto-adjusts to match content where applicable.

## Manually Adding Projects for Each Category
- Web Development: Use `liveUrl` (preferred) or provide `videos`/`imageGallery`.
- Mobile Apps: Provide `expoUrl` with a Snack link and use the "Mobile Apps" category.
- AI/ML: If it’s a web-based demo, use `liveUrl`. If it’s a mobile demo, you may also provide `expoUrl`.
- UI/UX Design: Provide `figmaUrl` for interactive Figma previews, or `codeSnippets` to use the built-in editor.
- Canva Design: Provide external links via `links` field, e.g. to Canva sites or designs.
- Avatar: Provide `imageGallery` or `videos` as appropriate.

## JSON Formatting Requirements
- Use double quotes around keys and string values.
- Separate items with commas and avoid trailing commas.
- Validate JSON after edits (you can paste into a JSON validator).
- Keep arrays and object nesting consistent. For embedded code in strings, escape quotes and newlines properly.

## Preview and Editor Alignment
- The preview and editor are aligned vertically so their top/bottom edges match for a cleaner UX.
- The editor tabs (top) and Run/Copy controls (bottom) are sticky. Only the code panes scroll.
- If your code content is very long, the preview iframe will grow up to a safe max height.

## Images and Assets
- Place new images in the images/ folder.
- Reference them using relative paths like "images/myproj-thumb.jpg".
- Keep thumbnails optimized and named consistently.

## Troubleshooting
- Filters not showing your project: Confirm `category` matches the supported labels exactly (e.g. "Mobile Apps"). Also ensure the filter button in index.html uses the same label in its data-category.
- Expo preview not appearing: Confirm `expoUrl` points to snack.expo.dev and the project’s category is "Mobile Apps".
- UI editor not rendering: Ensure `codeSnippets` is provided in one of the supported formats and the category is "UI/UX Design".
- Misalignment of preview/editor: The system auto-syncs heights; click Run to re-render if you’ve changed a lot of code.

## Example Minimal Entries
Web Development:
```
{
  "id": "my-web-app",
  "title": "My Web App",
  "description": "A modern web app.",
  "detailedDescription": "Longer details...",
  "techStack": ["React", "Node"],
  "category": "Web Development",
  "status": "live",
  "featured": false,
  "liveUrl": "https://example.com",
  "thumbnail": "images/my-web-thumb.jpg",
  "screenshots": []
}
```
Mobile Apps via Snack:
```
{
  "id": "my-mobile-app",
  "title": "My Mobile App",
  "description": "A React Native app.",
  "detailedDescription": "Longer details...",
  "techStack": ["React Native", "Expo"],
  "category": "Mobile Apps",
  "status": "development",
  "featured": true,
  "expoUrl": "https://snack.expo.dev/@me/my-mobile",
  "thumbnail": "images/my-mobile-thumb.jpg",
  "screenshots": []
}
```
UI/UX Editor Demo:
```
{
  "id": "my-uiux-demo",
  "title": "Neumorphic Card Demo",
  "description": "Soft UI demo.",
  "detailedDescription": "Longer details...",
  "techStack": ["HTML", "CSS", "JavaScript"],
  "category": "UI/UX Design",
  "status": "Ready",
  "featured": false,
  "thumbnail": "images/uiux-thumb.jpg",
  "screenshots": [],
  "codeSnippets": {
    "html": "<div class=\"card\">Hello</div>",
    "css": ".card{padding:20px;border-radius:12px;background:#f0f0f0}",
    "js": "console.log('run')"
  }
}
```

## Final Checklist
- Category label matches an existing filter.
- Preview source provided (expoUrl/liveUrl/figmaUrl/codeSnippets/videos/imageGallery).
- Thumbnail and assets are present in the images/ folder.
- JSON syntax is valid.
- Test locally to confirm card appears and preview/editor behaves as expected.

## Canva In-App Preview Integration

To ensure all Canva content opens inside the portfolio modal preview (not in new tabs), follow these steps:

1. In projects.json, create a project with category set to "Canva Design".
2. Provide a preview source using liveUrl that points to your Canva Site or an internal HTML landing page for the portfolio (recommended):
   - Example: "liveUrl": "projects/canva-designs/index.html"
   - If you use a direct Canva link, it will render in the preview iframe.
3. Add any additional Canva links in externalLinks. These will appear as buttons. Clicking them will load the link directly into the modal preview iframe (no external tab will open).
4. Keep thumbnails and images in images/ and reference with relative paths.

Preview behavior requirements:
- All externalLinks for Canva Design projects are opened inside the modal preview iframe.
- The preview iframe is sandboxed to reduce unexpected pop-ups. Scripts and forms are allowed; top navigation requires explicit user activation.
- Iframe height is responsive per styles.css and may adjust based on content.

Troubleshooting manual upload errors:
- If a Canva Site fails to render: verify the URL is publicly accessible and not restricted to team accounts.
- If clicking a Canva link does nothing: ensure the project category is exactly "Canva Design" and links are properly formatted as absolute URLs.
- If the preview shows a blank page: some Canva routes block embedding. Use a Canva Site or export an embeddable page. Alternatively, host a simple index.html under projects/canva-designs/ and link assets there.
- JSON errors after adding links: validate projects.json for proper escaping (quotes, newlines) and trailing commas.

Maintaining existing functionality:
- Non-Canva projects continue to open external links in new tabs.
- Expo, Figma, and web project previews are unchanged.
- The UI/UX editor remains available only for UI/UX projects.