// Portfolio Dashboard JavaScript
class PortfolioDashboard {
    constructor() {
        this.projects = [];
        this.currentFilter = 'All';
        this.currentView = 'grid';
        this.currentVideoIndex = 0;
        this.currentVideos = [];
        this.init();
    }

    async init() {
        try {
            await this.loadProjects();
            this.setupEventListeners();
            this.renderProjects();
            this.initAnimations();
            this.initTypingEffect();
        } catch (error) {
            console.error('Failed to initialize portfolio:', error);
            this.showFallbackContent();
        }
    }

    async loadProjects() {
        try {
            const response = await fetch('./projects.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            this.projects = data.projects || [];
        } catch (error) {
            console.error('Error loading projects:', error);
            // Fallback to hardcoded data
            this.projects = this.getFallbackProjects();
        }
    }

    setupEventListeners() {
        // Category filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterProjects(e.target.dataset.category);
            });
        });

        // View toggle buttons
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.toggleView(e.target.dataset.view);
            });
        });

        // Modal close handlers
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });

        // Hamburger menu
        const hamburger = document.querySelector('.hamburger');
        const navUl = document.querySelector('.nav ul');
        hamburger.addEventListener('click', () => {
            navUl.classList.toggle('show');
        });

        // Smooth scrolling for navigation
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    filterProjects(category) {
        this.currentFilter = category;

        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.category === category) {
                btn.classList.add('active');
            }
        });

        this.renderProjects();
    }

    toggleView(view) {
        this.currentView = view;

        // Update active view button
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.view === view) {
                btn.classList.add('active');
            }
        });

        const grid = document.getElementById('projects-grid');
        if (grid) {
            grid.className = view === 'list' ? 'projects-grid list-view' : 'projects-grid';
        }
    }

    renderProjects() {
        const grid = document.getElementById('projects-grid');
        if (!grid) return;

        const filteredProjects = this.currentFilter === 'All'
            ? this.projects
            : this.projects.filter(project => project.category === this.currentFilter);

        grid.innerHTML = filteredProjects.map(project => this.createProjectCard(project)).join('');

        // Add event listeners to project cards
        grid.querySelectorAll('.project-card').forEach(card => {
            card.addEventListener('click', () => {
                const projectId = card.dataset.projectId;
                this.openProjectModal(projectId);
            });
        });

        // Add event listeners to view details buttons
        grid.querySelectorAll('.view-details-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const projectId = btn.dataset.projectId;
                this.openProjectModal(projectId);
            });
        });

        // Translate dynamically generated content
        if (window.translationSystem) {
            window.translationSystem.updatePageContent();
        }

        // Animate cards on render
        this.animateCards();
    }

    createProjectCard(project) {
        const techStack = project.techStack.map(tech =>
            `<span class="tech-tag">${tech}</span>`
        ).join('');

        const featuredBadge = project.featured ?
            `<span class="featured-badge" data-translate="projects.featured">Featured</span>` : '';

        const links = this.createProjectLinks(project);

        return `
            <div class="project-card ${project.featured ? 'featured' : ''}" data-project-id="${project.id}">
                <div class="project-header">
                    <div>
                        <h3 class="project-title">${project.title}</h3>
                        <span class="project-category">${project.category}</span>
                        ${featuredBadge}
                    </div>
                </div>
                <p class="project-description" data-translate="projects.descriptions.${project.id}">${project.description}</p>
                <div class="tech-stack">${techStack}</div>
                <div class="project-actions">
                    <div class="project-links">${links}</div>
                    <button class="view-details-btn" data-project-id="${project.id}" data-translate="projects.view_details">
                        View Details
                    </button>
                </div>
            </div>
        `;
    }

    createProjectLinks(project) {
        const links = [];

        if (project.githubUrl) {
            links.push(`<a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="project-link" onclick="event.stopPropagation()">
                <i class="fab fa-github"></i> <span data-translate="projects.github">GitHub</span>
            </a>`);
        }

        if (project.liveUrl) {
            // Removed Try Code button per requirements
        }

        if (project.expoUrl) {
            links.push(`<button class="project-link expo-preview-btn" onclick="event.stopPropagation(); window.portfolioDashboard.openProjectModal('${project.id}')">
                <i class="fas fa-mobile-alt"></i> <span data-translate="projects.view_expo">View Expo</span>
            </button>`);
        }

        // Render any custom external links provided by the project
        if (project.externalLinks && Array.isArray(project.externalLinks)) {
            project.externalLinks.forEach(link => {
                const label = link.label || 'Link';
                const url = link.url;
                if (url) {
                    // Open custom links in a new tab universally
                    links.push(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="project-link" onclick="event.stopPropagation()">
                        <i class="fas fa-link"></i> <span>${label}</span>
                    </a>`);
                }
            });
        }

        return links.join('');
    }

    openProjectModal(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        if (!project) return;

        const modal = document.getElementById('project-modal');
        const title = document.getElementById('modal-title');
        const description = document.getElementById('modal-description');
        const techStack = document.getElementById('modal-tech-stack');
        const links = document.getElementById('modal-links');
        const preview = document.getElementById('modal-preview');
        const codeSnippets = document.getElementById('modal-code-snippets');

        if (title) title.textContent = project.title;
        if (description) description.textContent = project.detailedDescription || project.description;

        if (techStack) {
            techStack.innerHTML = project.techStack.map(tech =>
                `<span class="tech-tag">${tech}</span>`
            ).join('');
        }

        if (links) {
            links.innerHTML = this.createProjectLinks(project);
        }

        // Determine if this project should use the UI/UX preview/editor layout
        const isUx = project.category === 'UI/UX Design' || project.category === 'UI/UX';

        if (preview) {
            if (isUx) {
                preview.innerHTML = this.createUxPreview(project);
            } else {
                preview.innerHTML = this.createProjectPreview(project);
            }
        }
        // Theme toggle removed globally; no bindings retained

        if (codeSnippets) {
            const isMobile = project.category === 'Mobile Apps' || !!project.expoUrl;
            const isWeb = project.category === 'Web Development' || !!project.liveUrl;
            const hideEditor = (project.category === 'Mobile Apps' || project.category === 'Web Development' || project.category === 'AI/ML');

            if (isUx && project.codeSnippets) {
                codeSnippets.innerHTML = this.createUxEditor(project.codeSnippets);
                this.bindUxEditorEvents();
            } else if (!hideEditor && project.codeSnippets) {
                codeSnippets.innerHTML = this.createCodeWorkspace(project.codeSnippets);
                if (window.Prism) {
                    window.Prism.highlightAll();
                }
                this.bindCodeWorkspaceEvents();
            } else {
                codeSnippets.innerHTML = '';
            }
        }
        // Apply category-specific layout classes
        const workspaceContainer = document.querySelector('.project-workspace');
        const infoContainer = document.querySelector('.project-info');
        if (workspaceContainer) {
            if (isUx) {
                workspaceContainer.classList.add('ux-layout');
                workspaceContainer.classList.remove('single-layout');
                if (infoContainer) infoContainer.classList.add('ux-info');
            } else {
                workspaceContainer.classList.remove('ux-layout');
                workspaceContainer.classList.add('single-layout');
                if (infoContainer) infoContainer.classList.remove('ux-info');
            }
        }

        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';

        // Set up video navigation if this is an avatar project with videos
        if (project.category === 'Avatar' && project.imageGallery) {
            this.currentVideos = project.imageGallery;
            this.currentVideoIndex = 0;
        }
    }

    createProjectPreview(project) {
        // Color chip: use provided themeColor or fallback
        const chip = project.themeColor || '';
        const previewSrc = project.liveUrl || project.expoUrl || project.figmaUrl || null;
        const isMobile = project.category === 'Mobile Apps' || !!project.expoUrl;
        const previewClass = isMobile ? 'mobile' : 'web';

        if (!previewSrc) {
            if (project.videoDemo && project.category === 'Avatar' && project.imageGallery) {
                return this.createVideoPlayer(project.imageGallery);
            } else if (project.videoDemo) {
                return `<video controls autoplay muted loop style="width: 100%; height: 400px; object-fit: cover; border-radius: 15px;">
                    <source src="${project.videoDemo}" type="video/mp4">
                    Your browser does not support the video tag.
                </video>`;
            } else if (project.screenshots && project.screenshots.length > 0) {
                return `<img src="${project.screenshots[0]}" alt="${project.title} Screenshot" style="width: 100%; border-radius: 15px;">`;
            } else if (project.imageGallery && project.imageGallery.length > 0) {
                // Render 3D image slideshow for Image projects
                return this.createImageGallery(project.imageGallery);
            }
            return '<div style="padding: 2rem; text-align: center; color: rgba(255,255,255,0.6);" data-translate="projects.no_preview">No preview available</div>';
        }

        // Render preview container header with color chip (theme toggle removed globally)
        return `
            <div class="workspace-preview ${previewClass}">
                <div class="preview-header">
                    <span class="color-chip" style="background:${chip}"></span>
                    <span class="color-text">${chip}</span>
                </div>
                <div class="preview-body">
                    <iframe id="modalPreviewFrame" src="${previewSrc}" title="${project.title} Preview" loading="lazy"></iframe>
                </div>
            </div>
        `;
    }

    openInPreview(projectId, url) {
        const project = this.projects ? this.projects.find(p => p.id === projectId) : null;

        // Always open the project modal first so the preview container is visible and populated
        if (projectId) {
            this.openProjectModal(projectId);
        }

        const previewContainer = document.getElementById('modal-preview');
        if (!previewContainer) return;

        let frame = document.getElementById('modalPreviewFrame');
        const chip = (project && project.themeColor) ? project.themeColor : '';

        // If the iframe does not exist yet (e.g., project had no liveUrl), create it
        if (!frame) {
            const isMobile = project && (project.category === 'Mobile Apps' || !!project.expoUrl);
            const previewClass = isMobile ? 'mobile' : 'web';
            previewContainer.innerHTML = `
                <div class="workspace-preview ${previewClass}">
                    <div class="preview-header">
                        <span class="color-chip" style="background:${chip}"></span>
                        <span class="color-text">${chip}</span>
                    </div>
                    <div class="preview-body">
                        <iframe id="modalPreviewFrame" src="about:blank" title="${project ? project.title : 'Preview'}" loading="lazy"></iframe>
                    </div>
                </div>
            `;
            frame = document.getElementById('modalPreviewFrame');
        }

        // Update the iframe source to open inside the modal (no external tab)
        try {
            if (frame) {
                frame.src = url;
            }
        } catch (e) {
            console.warn('Failed to open link in preview:', e);
        }
    }

    createImageGallery(images) {
        // 3D carousel implementation for image galleries (supports images; videos fallback)
        const hasVideo = images.some(src => src.endsWith('.mp4') || src.endsWith('.webm') || src.endsWith('.ogg'));
        if (hasVideo) {
            // Fallback to original simple video-first gallery if videos are present
            const first = images[0];
            const isVideo = (src) => src.endsWith('.mp4') || src.endsWith('.webm') || src.endsWith('.ogg');
            return `
                <div class="image-gallery">
                    <div class="gallery-main">
                        ${isVideo(first) ?
            `<video controls autoplay muted loop class="gallery-main-image" style="width: 100%; height: 350px; object-fit: cover;">
                                <source src="${first}" type="video/mp4">
                                Your browser does not support the video tag.
                            </video>` :
            `<img src="${first}" alt="Gallery image" class="gallery-main-image" id="gallery-main-img">`
        }
                    </div>
                    <div class="gallery-thumbnails">
                        ${images.map((item, index) => {
                if (isVideo(item)) {
                    return `<video class="gallery-thumb ${index === 0 ? 'active' : ''}" muted preload="metadata" onclick="this.parentNode.parentNode.querySelector('.gallery-main').innerHTML='<video controls autoplay muted loop class=\\"gallery-main-image\\" style=\\"width: 100%; height: 350px; object-fit: cover;\\"><source src=\\"${item}\\" type=\\"video/mp4\\">Your browser does not support the video tag.</video>'; this.parentNode.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active')); this.classList.add('active');"><source src="${item}" type="video/mp4"></video>`;
                } else {
                    return `<img src="${item}" alt="Thumbnail ${index + 1}" class="gallery-thumb ${index === 0 ? 'active' : ''}" onclick="this.parentNode.parentNode.querySelector('.gallery-main').innerHTML='<img src=\\"${item}\\" alt=\\"Gallery image\\" class=\\"gallery-main-image\\">'; this.parentNode.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active')); this.classList.add('active');">`;
                }
            }).join('')}
                    </div>
                </div>
            `;
        }

        const radius = 300;
        const angleStep = 360 / images.length;
        const carouselId = `carousel-${Math.random().toString(36).slice(2)}`;
        const itemsHtml = images.map((src, i) => {
            const angle = i * angleStep;
            return `<div class="carousel-item" style="transform: rotateY(${angle}deg) translateZ(${radius}px)">
                        <img src="${src}" alt="Image ${i + 1}">
                    </div>`;
        }).join('');

        return `
            <div class="image-carousel-3d" id="${carouselId}">
                <div class="carousel-ring">
                    ${itemsHtml}
                </div>
                <div class="carousel-controls">
                    <button class="prev" aria-label="Previous">⮜</button>
                    <button class="next" aria-label="Next">⮞</button>
                    <div class="upload-hint" style="margin-top:8px; opacity:0.8; font-size:0.9rem;">
                        Note: Add images by uploading them manually. External embeds are disabled.
                    </div>
                </div>
            </div>
            <script>(function(){
                 const root = document.getElementById('${carouselId}');
                 if(!root) return;
                 const ring = root.querySelector('.carousel-ring');
                 const prev = root.querySelector('.prev');
                 const next = root.querySelector('.next');
                 const count = ${images.length};
                 const step = 360 / count;
                 let index = 0;
                 const radius = 300;
                 const render = () => {
                     ring.style.transform = 'translateZ(-' + radius + 'px) rotateY(' + (index * -step) + 'deg)';
                 };
                 render();
                 prev.addEventListener('click', () => { index = (index - 1 + count) % count; render(); });
                 next.addEventListener('click', () => { index = (index + 1) % count; render(); });
             })();</script>
         `;
    }

    // UI/UX specific preview (simple iframe inside a light card) — theme toggle removed
    createUxPreview(project) {
        const initialSrc = 'about:blank';
        return `
            <div class="project-box">
                <iframe id="projectFrame" src="${initialSrc}" title="${project.title} Live Preview"></iframe>
            </div>
        `;
    }

    // UI/UX specific editor (textarea panes with tabs, Run & Copy)
    createUxEditor(snippets) {
        // Normalize codeSnippets to support both array format [{title, language, code}, ...]
        // and object format { html, css, js }
        const normalized = Array.isArray(snippets) ? (() => {
            const m = { html: '', css: '', js: '' };
            snippets.forEach(s => {
                if (!s || !s.language || !s.code) return;
                const lang = (s.language || '').toLowerCase();
                if (lang.startsWith('html')) m.html = s.code;
                else if (lang.startsWith('css')) m.css = s.code;
                else if (lang.startsWith('js')) m.js = s.code;
            });
            return m;
        })() : (snippets || {});

        const html = normalized.html ? this.escapeHtml(normalized.html) : this.escapeHtml('<div class="drop" style="--clr:#3a9cf1">\n  <div class="content">\n    <h2>01</h2>\n    <p>Preview your project live on the left.</p>\n    <a href="#">Read More</a>\n  </div>\n</div>');
        const css = normalized.css ? this.escapeHtml(normalized.css) : this.escapeHtml('body{\n  background:#e6e7e5;\n  display:flex;\n  justify-content:center;\n  align-items:center;\n  height:100vh;\n}\n.drop{\n  width:350px;height:350px;\n  background:#f8f9f7;\n  border-radius:67% 33% 28% 72% / 59% 52% 48% 41%;\n  box-shadow:inset 20px 20px 20px rgba(0,0,0,0.05),\n             25px 35px 20px rgba(0,0,0,0.05),\n             inset 25px 30px 30px rgba(255,255,255,0.9);\n  display:flex;align-items:center;justify-content:center;\n}');
        const js = normalized.js ? this.escapeHtml(normalized.js) : this.escapeHtml("console.log('Project running...')");
        return `
            <div class="ux-editor">
                <div class="tabs">
                    <button class="tab active" data-target="htmlCode">HTML</button>
                    <button class="tab" data-target="cssCode">CSS</button>
                    <button class="tab" data-target="jsCode">JS</button>
                </div>
                <div class="editor-area">
                    <textarea id="htmlCode" class="code-pane active">${html}</textarea>
                    <textarea id="cssCode" class="code-pane">${css}</textarea>
                    <textarea id="jsCode" class="code-pane">${js}</textarea>
                </div>
                <div class="controls">
                    <button id="runBtn" class="project-link"><i class="fas fa-play"></i> <span>Run</span></button>
                    <button id="copyBtn" class="project-link"><i class="fas fa-copy"></i> <span>Copy</span></button>
                </div>
            </div>
        `;
    }

    bindUxEditorEvents() {
        const editor = document.querySelector('.ux-editor');
        if (!editor) return;
        const tabs = editor.querySelectorAll('.tab');
        const panes = editor.querySelectorAll('.code-pane');
        const runBtn = editor.querySelector('#runBtn');
        const copyBtn = editor.querySelector('#copyBtn');
        const projectFrame = document.getElementById('projectFrame');

        // Tab switching
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                panes.forEach(p => p.classList.remove('active'));
                tab.classList.add('active');
                const targetId = tab.dataset.target;
                const targetPane = editor.querySelector(`#${targetId}`);
                if (targetPane) targetPane.classList.add('active');
            });
        });

        // Helper to render current editor code to preview
        const renderEditorToPreview = () => {
            if (!projectFrame) return;
            const htmlVal = editor.querySelector('#htmlCode')?.value || '';
            const cssVal = editor.querySelector('#cssCode')?.value || '';
            const jsVal = editor.querySelector('#jsCode')?.value || '';
            const themeCss = ':root{--bg:#e8e8e8;--text:#111;} *,*::before,*::after{box-sizing:border-box;} body{margin:0;background:var(--bg);color:var(--text);} ';
            const combined = `\n<!DOCTYPE html>\n<html>\n  <head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <style>${themeCss}${cssVal}</style>\n  </head>\n  <body>\n    ${htmlVal}\n    <script>${jsVal}<\\/script>\n  </body>\n</html>`;
            try {
                projectFrame.srcdoc = combined;
                const syncHeights = () => {
                    const doc = projectFrame.contentDocument;
                    if (!doc) return;
                    const contentHeight = Math.max(
                        doc.body ? doc.body.scrollHeight : 0,
                        doc.documentElement ? doc.documentElement.scrollHeight : 0
                    );
                    const newHeight = contentHeight > 0 ? Math.min(contentHeight, 1200) : 500;
                    projectFrame.style.height = newHeight + 'px';
                    const box = document.querySelector('.project-box');
                    if (box) { box.style.minHeight = '0px'; box.style.height = newHeight + 'px'; }
                    const editorEl = document.querySelector('.ux-editor');
                    if (editorEl) editorEl.style.height = newHeight + 'px';
                };
                projectFrame.onload = () => setTimeout(syncHeights, 30);
                setTimeout(syncHeights, 60);
            } catch (e) { console.warn('Render failed', e); }
        };

        // Run: combine HTML/CSS/JS and render in iframe via srcdoc
        if (runBtn && projectFrame) {
            runBtn.addEventListener('click', renderEditorToPreview);
        }
        // Copy: write active pane content to clipboard
        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                const activePane = editor.querySelector('.code-pane.active');
                const text = activePane ? activePane.value : '';
                try {
                    await navigator.clipboard.writeText(text);
                    const span = copyBtn.querySelector('span');
                    const original = span ? span.textContent : '';
                    if (span) span.textContent = 'Copied';
                    setTimeout(() => { if (span) span.textContent = original; }, 1000);
                } catch (e) { console.warn('Copy failed', e); }
            });
        }
        // Initial render to align preview/editor heights and content
        renderEditorToPreview();
    }
    createVideoPlayer(videos) {
        return `
            <div class="video-player-container">
                <video id="videoFrame" controls autoplay muted style="width: 100%; height: 500px; object-fit: cover; border-radius: 15px;">
                    <source src="${videos[0]}" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
                <div style="margin-top: 15px; text-align: center;">
                    <button onclick="window.portfolioDashboard.previousVideo()" class="vid-btn" data-translate="projects.previous">⮜ Previous</button>
                    <button onclick="window.portfolioDashboard.nextVideo()" class="vid-btn" data-translate="projects.next">Next ⮞</button>
                </div>
            </div>
        `;
    }

    createCodeSnippet(snippet) {
        return `
            <div class="code-snippet">
                <div class="code-snippet-header">
                    <span class="code-snippet-title">${snippet.title}</span>
                    <span class="code-snippet-lang">${snippet.language}</span>
                </div>
                <div class="code-snippet-content">
                    <pre><code class="language-${snippet.language}">${this.escapeHtml(snippet.code)}</code></pre>
                </div>
            </div>
        `;
    }

    createImageGallery(images) {
        const isVideo = (src) => src.endsWith('.mp4') || src.endsWith('.webm') || src.endsWith('.ogg');

        return `
            <div class="image-gallery">
                <div class="gallery-main">
                    ${isVideo(images[0]) ?
                `<video controls autoplay muted loop class="gallery-main-image" style="width: 100%; height: 350px; object-fit: cover;">
                            <source src="${images[0]}" type="video/mp4">
                            Your browser does not support the video tag.
                        </video>` :
                `<img src="${images[0]}" alt="Gallery image" class="gallery-main-image" id="gallery-main-img">`
            }
                </div>
                <div class="gallery-thumbnails">
                    ${images.map((item, index) => {
                if (isVideo(item)) {
                    return `<video class="gallery-thumb ${index === 0 ? 'active' : ''}" muted preload="metadata" onclick="this.parentNode.parentNode.querySelector('.gallery-main').innerHTML='<video controls autoplay muted loop class=\\"gallery-main-image\\" style=\\"width: 100%; height: 350px; object-fit: cover;\\"><source src=\\"${item}\\" type=\\"video/mp4\\">Your browser does not support the video tag.</video>'; this.parentNode.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active')); this.classList.add('active');"><source src="${item}" type="video/mp4"></video>`;
                } else {
                    return `<img src="${item}" alt="Thumbnail ${index + 1}" class="gallery-thumb ${index === 0 ? 'active' : ''}" onclick="this.parentNode.parentNode.querySelector('.gallery-main').innerHTML='<img src=\\"${item}\\" alt=\\"Gallery image\\" class=\\"gallery-main-image\\">'; this.parentNode.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active')); this.classList.add('active');">`;
                }
            }).join('')}
                </div>
            </div>
        `;
    }

    // Code Workspace: Tabbed viewer with copy button
    createCodeWorkspace(snippets) {
        if (!snippets) return '';

        const tabs = [];
        const panes = [];

        if (snippets.html) {
            tabs.push('<button class="tab active" data-pane="html">HTML</button>');
            panes.push(`
                <div class="code-pane active" data-pane="html">
                    <pre><code class="language-html">${this.escapeHtml(snippets.html)}</code></pre>
                </div>
            `);
        }
        if (snippets.css) {
            tabs.push('<button class="tab" data-pane="css">CSS</button>');
            panes.push(`
                <div class="code-pane" data-pane="css">
                    <pre><code class="language-css">${this.escapeHtml(snippets.css)}</code></pre>
                </div>
            `);
        }
        if (snippets.js) {
            tabs.push('<button class="tab" data-pane="js">JS</button>');
            panes.push(`
                <div class="code-pane" data-pane="js">
                    <pre><code class="language-js">${this.escapeHtml(snippets.js)}</code></pre>
                </div>
            `);
        }

        return `
            <div class="code-workspace">
                <div class="workspace-header">
                    <div class="tabs">${tabs.join('')}</div>
                    <div class="workspace-actions">
                        <button class="copy-btn" aria-label="Copy">Copy</button>
                    </div>
                </div>
                <div class="workspace-body">${panes.join('')}</div>
            </div>
        `;
    }

    bindCodeWorkspaceEvents() {
        const workspace = document.querySelector('.code-workspace');
        if (!workspace) return;

        // Tab switching
        workspace.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const target = tab.dataset.pane;
                // Update active tab
                workspace.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                // Update active pane
                workspace.querySelectorAll('.code-pane').forEach(p => {
                    if (p.dataset.pane === target) {
                        p.classList.add('active');
                        // Re-highlight when switching
                        const codeEl = p.querySelector('code');
                        if (window.Prism && codeEl) {
                            window.Prism.highlightElement(codeEl);
                        }
                    } else {
                        p.classList.remove('active');
                    }
                });
            });
        });

        // Copy current pane content
        const copyBtn = workspace.querySelector('.copy-btn');
        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                const activePane = workspace.querySelector('.code-pane.active');
                const codeEl = activePane ? activePane.querySelector('code') : null;
                const text = codeEl ? codeEl.textContent : '';
                try {
                    if (navigator.clipboard && text) {
                        await navigator.clipboard.writeText(text);
                        copyBtn.classList.add('copied');
                        copyBtn.textContent = 'Copied';
                        setTimeout(() => {
                            copyBtn.classList.remove('copied');
                            copyBtn.textContent = 'Copy';
                        }, 1200);
                    }
                } catch (err) {
                    console.warn('Copy failed:', err);
                }
            });
        }
    }

    closeModal() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
        document.body.style.overflow = 'auto';
    }

    previousVideo() {
        if (this.currentVideos.length > 0) {
            this.currentVideoIndex = (this.currentVideoIndex - 1 + this.currentVideos.length) % this.currentVideos.length;
            this.updateVideoSource();
        }
    }

    nextVideo() {
        if (this.currentVideos.length > 0) {
            this.currentVideoIndex = (this.currentVideoIndex + 1) % this.currentVideos.length;
            this.updateVideoSource();
        }
    }

    updateVideoSource() {
        const videoElement = document.getElementById('videoFrame');
        if (videoElement && this.currentVideos.length > 0) {
            videoElement.src = '';
            videoElement.innerHTML = `<source src="${this.currentVideos[this.currentVideoIndex]}" type="video/mp4">`;
            videoElement.load();
            videoElement.play();
        }
    }

    animateCards() {
        const cards = document.querySelectorAll('.project-card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';

            setTimeout(() => {
                card.style.transition = 'all 0.6s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    initAnimations() {
        // GSAP animations for page elements
        if (window.gsap) {
            gsap.registerPlugin(ScrollTrigger);

            // Header animation
            gsap.from('.header-content', {
                duration: 1,
                y: -50,
                opacity: 0,
                ease: 'power2.out'
            });

            // Dashboard header animation
            gsap.from('.dashboard-header', {
                duration: 1,
                y: 30,
                opacity: 0,
                delay: 0.3,
                ease: 'power2.out'
            });

            // Skills animation
            gsap.from('.skills-container', {
                scrollTrigger: {
                    trigger: '.skills-container',
                    start: 'top 80%'
                },
                duration: 1,
                scale: 0.8,
                opacity: 0,
                ease: 'power2.out'
            });
        }
    }

    initTypingEffect() {
        const texts = [
            'Full-Stack Developer',
            'AI Enthusiast',
            'Mobile App Developer',
            'UI/UX Designer',
            'Problem Solver'
        ];

        const typingElement = document.querySelector('.typing-text');
        if (!typingElement) return;

        let textIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        const typeSpeed = 100;
        const deleteSpeed = 50;
        const pauseTime = 2000;

        function type() {
            const currentText = texts[textIndex];

            if (isDeleting) {
                typingElement.textContent = currentText.substring(0, charIndex - 1);
                charIndex--;
            } else {
                typingElement.textContent = currentText.substring(0, charIndex + 1);
                charIndex++;
            }

            let timeout = isDeleting ? deleteSpeed : typeSpeed;

            if (!isDeleting && charIndex === currentText.length) {
                timeout = pauseTime;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                textIndex = (textIndex + 1) % texts.length;
            }

            setTimeout(type, timeout);
        }

        type();
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }

    showFallbackContent() {
        const grid = document.getElementById('projects-grid');
        if (grid) {
            grid.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: white;">
                    <h3 data-translate="projects.loading">Projects are loading...</h3>
                    <p data-translate="projects.check_back">Please check back soon to see my latest work.</p>
                </div>
            `;
        }
    }

    getFallbackProjects() {
        return [
            {
                id: 'westvox',
                title: 'West-Vox News Blog',
                description: 'A modern news platform built with React',
                category: 'Web Development',
                techStack: ['React', 'JavaScript', 'CSS3'],
                status: 'live',
                featured: true,
                liveUrl: 'https://west-vox.netlify.app',
                githubUrl: 'https://github.com/AIchika/west-vox'
            }
        ];
    }
}

// Global functions for modal control
function closeModal() {
    if (window.portfolioDashboard) {
        window.portfolioDashboard.closeModal();
    }
}

// Contact form functionality
function handleContactForm() {
    const form = document.querySelector('.contact-form form');
    if (form) {
        // Check for URL parameters on page load
        const urlParams = new URLSearchParams(window.location.search);
        const status = urlParams.get('status');

        if (status === 'success') {
            showPopup('Thank you! Your message has been sent successfully.');
            // Clear URL parameters
            window.history.replaceState({}, document.title, window.location.pathname);
        } else if (status === 'error') {
            showPopup('Sorry, there was an error sending your message. Please try again.');
            window.history.replaceState({}, document.title, window.location.pathname);
        } else if (status === 'validation_error') {
            const errors = urlParams.get('errors');
            showPopup('Please fix the following errors: ' + decodeURIComponent(errors));
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }
}

function showPopup(message) {
    const popup = document.getElementById('popup');
    if (popup) {
        popup.querySelector('p').textContent = message;
        popup.style.display = 'block';
        setTimeout(() => {
            popup.style.display = 'none';
        }, 5000);
    }
}

// Custom Translation System
class TranslationSystem {
    constructor() {
        this.translations = {};
        this.currentLanguage = 'en';
        this.loadTranslations();
    }

    async loadTranslations() {
        try {
            const response = await fetch('./translations.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            this.translations = await response.json();
            console.log('Translations loaded successfully');
        } catch (error) {
            console.error('Error loading translations:', error);
        }
    }

    changeLanguage(language) {
        this.currentLanguage = language;
        this.updatePageContent();

        // Store language preference
        localStorage.setItem('preferredLanguage', language);

        // Update flag display
        const flagMap = {
            'en': '🇺🇸',
            'es': '🇪🇸',
            'ja': '🇯🇵',
            'zh': '🇨🇳',
            'fr': '🇫🇷'
        };

        const flagElement = document.getElementById('current-flag');
        if (flagElement && flagMap[language]) {
            flagElement.textContent = flagMap[language];
            localStorage.setItem('preferredFlag', flagMap[language]);
        }
    }

    updatePageContent() {
        const elements = document.querySelectorAll('[data-translate]');

        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            const translation = this.getTranslation(key);

            if (translation) {
                if (element.tagName === 'INPUT' && element.type === 'submit') {
                    element.value = translation;
                } else if (element.hasAttribute('data-translate-placeholder')) {
                    element.placeholder = translation;
                } else {
                    element.textContent = translation;
                }
            }
        });

        // Handle placeholder translations separately
        const placeholderElements = document.querySelectorAll('[data-translate-placeholder]');
        placeholderElements.forEach(element => {
            const key = element.getAttribute('data-translate-placeholder');
            const translation = this.getTranslation(key);

            if (translation) {
                element.placeholder = translation;
            }
        });

        // Update document language attribute for better accessibility
        document.documentElement.lang = this.currentLanguage;
    }

    getTranslation(key) {
        const keys = key.split('.');
        let translation = this.translations[this.currentLanguage];

        for (const k of keys) {
            if (translation && translation[k]) {
                translation = translation[k];
            } else {
                console.warn(`Translation not found for key: ${key} in language: ${this.currentLanguage}`);
                return null;
            }
        }

        return translation;
    }

    loadLanguagePreference() {
        const savedLang = localStorage.getItem('preferredLanguage');
        const savedFlag = localStorage.getItem('preferredFlag');

        if (savedLang && savedFlag) {
            const flagElement = document.getElementById('current-flag');
            if (flagElement) {
                flagElement.textContent = savedFlag;
            }

            if (savedLang !== 'en') {
                this.changeLanguage(savedLang);
            }
        }
    }
}

// Language Selection Functions
function toggleLanguageDropdown() {
    const dropdown = document.getElementById('language-dropdown');
    const button = document.querySelector('.language-btn');

    dropdown.classList.toggle('show');
    button.classList.toggle('active');

    // Close dropdown when clicking outside
    if (dropdown.classList.contains('show')) {
        document.addEventListener('click', function closeDropdown(e) {
            if (!e.target.closest('.language-selector')) {
                dropdown.classList.remove('show');
                button.classList.remove('active');
                document.removeEventListener('click', closeDropdown);
            }
        });
    }
}

function changeLanguage(langCode, flagEmoji) {
    // Use the translation system instead of Google Translate
    if (window.translationSystem) {
        window.translationSystem.changeLanguage(langCode);
    }

    // Close dropdown
    const dropdown = document.getElementById('language-dropdown');
    const button = document.querySelector('.language-btn');
    if (dropdown) dropdown.classList.remove('show');
    if (button) button.classList.remove('active');
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.portfolioDashboard = new PortfolioDashboard();
    window.translationSystem = new TranslationSystem();

    handleContactForm();

    // Load language preference after translation system is ready
    setTimeout(() => {
        if (window.translationSystem) {
            window.translationSystem.loadLanguagePreference();
        }
    }, 1000);

    // Initialize animated-border parallax movement
    initAnimatedBorderParallax();

    // Initialize custom cursor
    initCustomCursor();

    // Mobile language selector uses the same translation system
    const mobileLangSelect = document.getElementById('mobileLangSelect');
    if (mobileLangSelect) {
        mobileLangSelect.addEventListener('change', function() {
            if (window.translationSystem) {
                window.translationSystem.changeLanguage(this.value);
            }
        });
    }
});

// Initialize custom cursor if needed
function initCustomCursor() {
    const cursor = document.createElement('div');
    cursor.className = 'cursor';
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    document.addEventListener('mousedown', () => cursor.classList.add('grow'));
    document.addEventListener('mouseup', () => cursor.classList.remove('grow'));
}

// Depth Parallax with Cursor for animated-border
function initAnimatedBorderParallax() {
    const sections = document.querySelectorAll('.animated-border');

    sections.forEach((section) => {
        // Ensure parallax layers exist
        let layersContainer = section.querySelector('.parallax-layers');
        if (!layersContainer) {
            layersContainer = document.createElement('div');
            layersContainer.className = 'parallax-layers';

            // Create 3 layers with varying speeds and depth
            const specs = [
                { speed: 5, blur: 6, scale: 1.05 },
                { speed: 3, blur: 3, scale: 1.02 },
                { speed: 1, blur: 0, scale: 1 }
            ];

            specs.forEach(({ speed, blur, scale }) => {
                const layer = document.createElement('div');
                layer.className = 'layer';
                layer.setAttribute('data-speed', String(speed));
                layer.style.setProperty('--blur', `${blur}px`);
                layer.style.setProperty('--scale', `${scale}`);
                layersContainer.appendChild(layer);
            });

            section.appendChild(layersContainer);
        }
    });

    // Mousemove parallax effect
    document.addEventListener('mousemove', (e) => {
        document.querySelectorAll('.parallax-layers .layer').forEach((layer) => {
            const speed = parseFloat(layer.getAttribute('data-speed') || '1');
            const x = (window.innerWidth - e.pageX * speed) / 100;
            const y = (window.innerHeight - e.pageY * speed) / 100;
            const scale = getComputedStyle(layer).getPropertyValue('--scale') || '1';
            // Apply transform with scale for depth illusion
            layer.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale.trim()})`;
        });
    });
}

const hamburger = document.querySelector('.hamburger');
const mobileNav = document.getElementById('mobileNav');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileNav.classList.toggle('active');
});

function closeMobileMenu() {
    hamburger.classList.remove('active');
    mobileNav.classList.remove('active');
}

// Close menu if clicked outside
document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileNav.contains(e.target) && mobileNav.classList.contains('active')) {
        closeMobileMenu();
    }
});

// Removed duplicate legacy language functions to avoid conflicts.
// The primary toggleLanguageDropdown and changeLanguage implementations above
// use classList toggling and the TranslationSystem, matching CSS `.language-dropdown.show`.
