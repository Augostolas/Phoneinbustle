document.addEventListener('DOMContentLoaded', () => {
    const cliInput = document.getElementById('cliInput');
    const dynamicContent = document.getElementById('dynamicContent');
    const matrixCanvas = document.getElementById('matrixCanvas');
    const asciiWatermark = document.getElementById('asciiWatermark');
    const eggCounter = document.getElementById('eggCounter');
    const backgroundMusic = document.getElementById('backgroundMusic');
    const geedorahFlash = document.getElementById('geedorahFlash');
    const audioToggle = document.getElementById('audioToggle');
    const appStatus = document.getElementById('appStatus');
    const imageLightbox = document.getElementById('imageLightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const lightboxClose = document.getElementById('lightboxClose');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const easterEggsFound = {
        matrix: false,
        '123': false,
        admin: false
    };
    let discoveryModulePromise = null;

    fetch('assets/ui/ascii-watermark.txt')
        .then(response => {
            if (!response.ok) throw new Error('Watermark unavailable');
            return response.text();
        })
        .then(text => {
            asciiWatermark.textContent = text.replace(/^(?:[ \t]*\r?\n)+|(?:\r?\n[ \t]*)+$/g, '');
        })
        .catch(() => {
            asciiWatermark.hidden = true;
        });

    const state = {
        history: [],
        historyIndex: 0,
        activeTab: 'projects',
        activeFolder: null,
        activePriceItem: 'work-arrangements',
        lightboxCase: null,
        lightboxIndex: 0,
        matrixActive: false,
        matrixFrame: null,
        matrixLastFrame: 0,
        matrixScene: null,
        rgbWaveCleanup: null
    };

    const folders = {
        animating: {
            title: 'Animating',
            experience: 'None',
            emptyMessage: 'Coming soon — animation reels are being prepared.',
            files: []
        },
        building: {
            title: 'Building',
            experience: '6–7 years',
            files: [
                {
                    name: '001',
                    description: '',
                    preview: 'assets/building/destroyed-building.png'
                },
                {
                    name: '002',
                    description: '',
                    preview: 'assets/building/street-storefront.png'
                },
                {
                    name: '003',
                    description: '',
                    preview: 'assets/building/red-temple-arena.png'
                },
                {
                    name: '004',
                    description: '',
                    preview: 'assets/building/red-interior-room.png'
                },
                {
                    name: '005',
                    description: '',
                    preview: 'assets/building/sandstone-street.png'
                },
                {
                    name: '006',
                    description: '',
                    preview: 'assets/building/sunny-plaza.png'
                },
                {
                    name: '007',
                    description: '',
                    preview: 'assets/building/checkered-lounge.png'
                },
                {
                    name: '008',
                    description: '',
                    preview: 'assets/building/academy-facade.png'
                },
                {
                    name: '009',
                    description: '',
                    preview: 'assets/building/blue-office-lobby.png'
                },
                {
                    name: '010',
                    description: '',
                    preview: 'assets/building/blue-office-corridor.png'
                },
                {
                    name: '011',
                    description: '',
                    preview: 'assets/building/outdoor-city-showcase.gif'
                },
                {
                    name: '012',
                    description: '',
                    preview: 'assets/building/autumn-camp-showcase.gif'
                }
            ]
        },
        scripting: {
            title: 'Scripting',
            experience: '4 years',
            files: [
                {
                    name: 'Molotov',
                    description: 'Throw it, it breaks, burns stuff, and drops whoever gets hit.',
                    preview: 'assets/scripting/molotov.webp'
                },
                {
                    name: 'Ragdoll',
                    description: 'Full-body ragdoll with cleaner hits and less janky movement.',
                    preview: 'assets/scripting/ragdoll.webp'
                },
                {
                    name: 'Laser',
                    description: 'A heavy laser that pushes harder and hurts more the longer it hits.',
                    preview: 'assets/scripting/laser.webp'
                },
                {
                    name: 'Bezier Projectile',
                    description: 'Curved shot with aim preview, camera control, and a clean release.',
                    preview: 'assets/scripting/bezier-projectile.webp'
                }
            ]
        },
        vfxing: {
            title: 'VFXing',
            experience: '2 years',
            files: [
                {
                    name: '001',
                    preview: 'assets/vfxing/crimson-aura.webp'
                },
                {
                    name: '002',
                    preview: 'assets/vfxing/golden-aura.webp'
                },
                {
                    name: '003',
                    preview: 'assets/vfxing/Ivy.gif',
                    previewMode: 'portrait'
                }
            ]
        }
    };

    function updateEggDisplay() {
        const found = Object.values(easterEggsFound).filter(Boolean).length;
        if (eggCounter) eggCounter.textContent = `${found}/3 Easter eggs found`;
    }

    async function syncGlobalDiscovery() {
        if (['localhost', '127.0.0.1'].includes(window.location.hostname)) return;

        try {
            discoveryModulePromise ||= import('./config.js?v=20261219-5');
            const discoveryModule = await discoveryModulePromise;
            await discoveryModule.incrementGlobalDiscoveryCount();
        } catch (error) {
            console.warn('Global discovery tracking is unavailable.', error);
        }
    }

    async function trackView(category, item) {
        if (['localhost', '127.0.0.1'].includes(window.location.hostname)) return;

        if (typeof window.gtag === 'function') {
            window.gtag('event', 'section_view', {
                category,
                item
            });
        }

        try {
            discoveryModulePromise ||= import('./config.js?v=20261219-5');
            const discoveryModule = await discoveryModulePromise;
            await discoveryModule.incrementSectionView(category, item);
        } catch (error) {
            console.warn('Section view tracking is unavailable.', error);
        }
    }

    function markEasterEggFound(name) {
        if (!easterEggsFound[name]) {
            easterEggsFound[name] = true;
            updateEggDisplay();
            syncGlobalDiscovery();

            if (Object.values(easterEggsFound).every(Boolean)) {
                unlockMatrixBackground();
                document.body.classList.add('primary-eggs-complete');
            }
        }
        updateEggDisplay();
    }

    function escapeHTML(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function scrollToPrompt() {
        if (reducedMotion.matches) {
            window.scrollTo({ top: document.body.scrollHeight });
            return;
        }

        requestAnimationFrame(() => {
            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        });
    }

    function announce(message) {
        if (!appStatus) return;
        appStatus.textContent = '';
        requestAnimationFrame(() => {
            appStatus.textContent = message;
        });
    }

    function appendEntry(command, outputHTML = '') {
        dynamicContent.insertAdjacentHTML('beforeend', `
<section class="terminal-entry">
    <div class="terminal-command"><span class="prompt-path">C:\\PORTFOLIO&gt;</span> ${escapeHTML(command)}</div>
    <div class="terminal-output">${outputHTML}</div>
</section>`);
        scrollToPrompt();
    }

    function setAppOutput(outputHTML) {
        let surface = document.getElementById('appSurface');
        if (!surface) {
            dynamicContent.innerHTML = '<section class="terminal-entry app-entry" id="appSurface"><div class="terminal-output"></div></section>';
            surface = document.getElementById('appSurface');
        }
        surface.querySelector('.terminal-output').innerHTML = outputHTML;
        scrollToPrompt();
    }

    function renderTabs(active = state.activeTab) {
        const tabs = [
            ['projects', 'Projects'],
            ['contact', 'Contact'],
            ['prices', 'Prices']
        ];

        return `
<div class="cmd-tabs" role="tablist" aria-label="Portfolio sections">
    ${tabs.map(([view, label]) => `
        <button class="cmd-tab ${active === view ? 'active' : ''}" id="tab-${view}" data-view="${view}" role="tab" aria-selected="${active === view}" aria-controls="view-panel" tabindex="${active === view ? '0' : '-1'}">
            [${label}]
        </button>
    `).join('')}
</div>`;
    }

    function renderProjectFile(artifact) {

        if (!artifact.preview) {
            return `
            <div class="file-row">
                <span class="file-name">${escapeHTML(artifact.name)}</span>
                <span class="file-desc">${escapeHTML(artifact.description)}</span>
            </div>`;
        }

        return `
            <a class="preview-card" href="${escapeHTML(artifact.preview)}" target="_blank" rel="noopener">
                <img class="${artifact.previewMode === 'portrait' ? 'preview-image--portrait' : ''}" src="${escapeHTML(artifact.preview)}" alt="${escapeHTML(artifact.name)}" loading="lazy" decoding="async">
                ${artifact.hideLabel ? '' : `<span class="preview-name">${escapeHTML(artifact.name)}</span>`}
                ${artifact.description ? `<span class="preview-desc">${escapeHTML(artifact.description)}</span>` : ''}
            </a>`;
    }

    function renderProjects(folderKey = null) {
        const folderRows = Object.entries(folders).map(([key, folder]) => `
            <button class="folder-row ${key === 'animating' ? 'animating-folder' : ''} ${folderKey === key ? 'active' : ''}" data-folder="${key}">
                <span class="folder-icon theme-icon" aria-hidden="true"></span>
                <span class="folder-title">${folder.title}</span>
                ${key === 'animating' ? '<img class="animation-gear" src="assets/ui/animating-gear.png" alt="" aria-hidden="true">' : ''}
                <span class="folder-experience">${folder.experience}</span>
            </button>
        `).join('');

        const selected = folderKey ? folders[folderKey] : null;
        const hasPreviews = selected?.files.some(file => file.preview);
        const fileRows = selected?.files.length ? `
            <div class="${hasPreviews ? 'preview-grid' : 'plain-file-list'}">
                ${selected.files.map(renderProjectFile).join('')}
            </div>
        ` : `
            <div class="empty-folder">${selected ? escapeHTML(selected.emptyMessage || 'Nothing has been published here yet.') : 'Select a folder to inspect project files.'}</div>
        `;

        return `
${renderTabs('projects')}
<p class="portfolio-updated">Last updated: 23/10/2025</p>
<section class="view-panel" id="view-panel" role="tabpanel" aria-labelledby="tab-projects" tabindex="0">
<div class="file-manager">
    <div class="fm-toolbar">
        <span>C:\\PORTFOLIO\\PROJECTS${selected ? `\\${selected.title.toUpperCase()}` : ''}</span>
        <span>${selected ? selected.files.length : Object.keys(folders).length} item(s)</span>
    </div>
    <div class="fm-grid">
        <div class="folder-list">
            ${folderRows}
        </div>
        <div class="file-list">
            ${fileRows}
        </div>
    </div>
</div>
</section>`;
    }

    function renderContact() {
        return `
${renderTabs('contact')}
<section class="content-section view-panel" id="view-panel" role="tabpanel" aria-labelledby="tab-contact" tabindex="0">
    <pre class="ascii-header">CONTACT CHANNELS
----------------</pre>
    <div class="contact-channels">
        <a class="contact-channel" href="https://create.roblox.com/talent/creators/1162594847" target="_blank" rel="noopener noreferrer" aria-label="Open Roblox Talent profile in a new tab">
            <span class="theme-icon roblox-talent-icon" aria-hidden="true"></span>
            <span class="contact-channel-name">Roblox Talent</span>
        </a>
    </div>
    <p>Discord : augostoletal</p>
</section>`;
    }

    const pricingCases = {
        'case-01': {
            sidebarLabel: 'Case 01',
            sidebarMeta: 'Weekly',
            pathLabel: 'CASE_001',
            title: 'CASE_001 // Map Revamp 1',
            rate: '$200 USD / week',
            workType: 'Weekly',
            type: 'Building',
            proofs: [
                {
                    step: '01',
                    tag: 'NEGOTIATION',
                    date: '11/10/2026',
                    src: 'assets/prices/case-01/01-agreement.jpg'
                },
                {
                    step: '02',
                    tag: 'PAYMENT',
                    date: '11/10/2026',
                    src: 'assets/prices/case-01/02-paypal-proof.jpg'
                },
                {
                    step: '03',
                    tag: 'CONTENT',
                    date: '11/10/2026',
                    src: 'assets/prices/case-01/03-map-before.jpg'
                },
                {
                    step: '04',
                    tag: 'CONTENT',
                    date: '12/10/2026',
                    src: 'assets/prices/case-01/04-lighting-options.jpg'
                },
                {
                    step: '05',
                    tag: 'CONTENT',
                    date: '12/10/2026',
                    src: 'assets/prices/case-01/05-sidewalks-layout.jpg'
                },
                {
                    step: '06',
                    tag: 'CONTENT',
                    date: '13/10/2026',
                    src: 'assets/prices/case-01/06-zone-roadmap.jpg'
                }
            ]
        },
        'case-02': {
            sidebarLabel: 'Case 02',
            sidebarMeta: 'Task',
            pathLabel: 'CASE_002',
            title: 'CASE_002 // Task',
            rate: '8,000 Robux (+ tax)',
            workType: 'Task',
            type: 'Scripting',
            proofs: [
                {
                    step: '01',
                    tag: 'NEGOTIATION',
                    date: '09/11/2026',
                    src: 'assets/prices/case-02/01-quote-scope.jpg'
                },
                {
                    step: '02',
                    tag: 'CONTENT',
                    date: '10/11/2026',
                    src: 'assets/prices/case-02/02-demo-approval.jpg'
                },
                {
                    step: '03',
                    tag: 'PAYMENT',
                    date: '10–11/11/2026',
                    src: 'assets/prices/case-02/03-gamepass-delivery.jpg'
                }
            ]
        },
        'case-03': {
            sidebarLabel: 'Case 03',
            sidebarMeta: 'Hourly',
            pathLabel: 'CASE_003',
            title: 'CASE_003 // Map Revamp 2',
            rate: '$27 USD / hour',
            workType: 'Paid hours',
            type: 'Building',
            proofs: [
                {
                    step: '01',
                    tag: 'NEGOTIATION',
                    date: '27/09/2026',
                    src: 'assets/prices/case-03/01-initial-offer.jpg'
                },
                {
                    step: '02',
                    tag: 'NEGOTIATION',
                    date: '28/09/2026',
                    src: 'assets/prices/case-03/02-build-test-brief.jpg'
                },
                {
                    step: '03',
                    tag: 'CONTENT',
                    date: '28–29/09/2026',
                    src: 'assets/prices/case-03/03-build-test-result.jpg'
                },
                {
                    step: '04',
                    tag: 'NEGOTIATION',
                    date: '02/10/2026',
                    src: 'assets/prices/case-03/04-creative-freedom.jpg'
                },
                {
                    step: '05',
                    tag: 'NEGOTIATION',
                    date: '02/10/2026',
                    src: 'assets/prices/case-03/05-hourly-proposal.jpg'
                },
                {
                    step: '06',
                    tag: 'NEGOTIATION',
                    date: '02/10/2026',
                    src: 'assets/prices/case-03/06-hourly-rate.jpg'
                },
                {
                    step: '07',
                    tag: 'CONTENT',
                    date: '02/10/2026',
                    src: 'assets/prices/case-03/07-clock-in-layout.jpg'
                },
                {
                    step: '08',
                    tag: 'CONTENT',
                    date: '02/10/2026',
                    src: 'assets/prices/case-03/08-ceiling-notes.jpg'
                },
                {
                    step: '09',
                    tag: 'CONTENT',
                    date: '02/10/2026',
                    src: 'assets/prices/case-03/09-pipe-effect.jpg'
                },
                {
                    step: '10',
                    tag: 'CONTENT',
                    date: '02–03/10/2026',
                    src: 'assets/prices/case-03/10-room-update.jpg'
                }
            ]
        }
    };

    function renderPricingCase(caseKey) {
        const entry = pricingCases[caseKey];
        if (!entry) return '';

        const proofCards = entry.proofs.map((proof, index) => `
            <button type="button" class="preview-card price-proof-card" data-proof-case="${escapeHTML(caseKey)}" data-proof-index="${index}" aria-label="Open preview: ${escapeHTML(proof.tag)} ${escapeHTML(proof.step)}">
                <div class="price-proof-meta">
                    <span class="price-proof-step">#${escapeHTML(proof.step)}</span>
                    <span class="price-proof-tag">${escapeHTML(proof.tag)}</span>
                    <span class="price-proof-date">${escapeHTML(proof.date)}</span>
                </div>
                <img class="protected-img" src="${escapeHTML(proof.src)}" alt="${escapeHTML(entry.title)} - ${escapeHTML(proof.tag)}" loading="lazy" decoding="async" draggable="false">
            </button>
        `).join('');

        return `
        <article class="file-list pricing-document pricing-case">
            <div class="price-case-header">
                <h2>${escapeHTML(entry.title)}</h2>
                <span class="price-case-rate">${escapeHTML(entry.rate)}</span>
            </div>

            <div class="price-case-specs">
                <div><span class="spec-label">WORK TYPE:</span> ${escapeHTML(entry.workType)}</div>
                <div><span class="spec-label">TYPE:</span> ${escapeHTML(entry.type)}</div>
            </div>

            <h3>&gt; Proofs &amp; Timeline (${entry.proofs.length}) <span class="price-proof-hint">[click to enlarge]</span></h3>
            <div class="price-proof-grid">
                ${proofCards}
            </div>

            <p class="price-verification-note">I blurred out personal info for privacy. If you wanna see the full Discord/PayPal proof live, just ask for a screenshare.</p>
        </article>`;
    }

    function renderPricingWorkArrangements() {
        return `
        <article class="file-list pricing-document">
            <h2>Payment &amp; Work Arrangements</h2>
            <p>I have diversified methods when it comes to payment and work arrangements.</p>
            <p>I built my experience by working with different types of clients and adapting to what each client’s situation required, whether that meant weekly payments, payments every two weeks, paid hours, commissions, or upfront payments.</p>
            <p>Because of that, I created a way to make longer work periods, usually 2 weeks or more, more financially beneficial for my clients in a practical way.</p>
            <p>With that in mind, I separated a detailed explanation of how it works:</p>

            <h3>1. Fixed-time work</h3>
            <p>Instead of paying small amounts immediately, which may not be as worth it for the client over a not-so-long period, a fixed price will be calculated based on a few methods I developed throughout these years.</p>
            <p>These methods include:</p>

            <h4>1.1. Fixed work hours per day during a specific period</h4>
            <p>It is possible to define a fixed amount of work hours per day during a certain period. This value can be adjusted according to the client’s needs.</p>
            <p>This option can also be left out for a lower cost, but with a longer delivery margin, due to competition with other projects.</p>

            <h4>1.2. Weekend work</h4>
            <p>Working on weekends is also configurable, meaning it can be included or not, always depending on each client’s needs.</p>

            <h4>1.3. Discounts for longer periods</h4>
            <p>Values that go beyond two weeks are subject to general discounts, especially when they involve a heavier workload.</p>
            <p>For example:</p>
            <div class="pricing-example">
                <span>1 week = X value</span>
                <span>2 weeks = 1.6X</span>
                <span>1 month = 3.2X</span>
            </div>
            <p>In a common method, the price would be 2X for two weeks and 4X for one month. With this discount system, these values make a real difference.</p>
            <p>This value already includes factors such as daily work hours, weekends, exclusivity, and other agreed details.</p>

            <h4>1.4. Exclusivity</h4>
            <p>This exclusivity system basically keeps me working exclusively on your project until the agreed period is over, resulting in faster deliveries and possible courtesy extras.</p>

            <h3>2. Tasks</h3>
            <p>The task system is what everyone already knows: you ask me for something, and I get it done within a certain period of time.</p>
            <p>Usually, this model does not include discounts. At most, there may be extra costs, split payments, or upfront payments for a more advantageous development process, depending on what is agreed and on the client’s needs.</p>

            <h3>3. Upfront payments</h3>
            <p>This is one of the most beneficial methods and usually connects with the first one.</p>
            <p>The difference is that, in this case, it is not closed around a predefined period of time. The price is determined based on a specific goal, along with a shorter delivery time and some possible benefits.</p>
        </article>`;
    }

    function renderPrices(activeItem = state.activePriceItem || 'work-arrangements') {
        const isValidCase = Boolean(pricingCases[activeItem]);
        const currentKey = isValidCase ? activeItem : 'work-arrangements';
        const selectedCase = isValidCase ? pricingCases[currentKey] : null;
        const toolbarPath = selectedCase
            ? `C:\\PORTFOLIO\\PRICES\\${selectedCase.pathLabel}`
            : 'C:\\PORTFOLIO\\PRICES\\WORK_ARRANGEMENTS';
        const itemCount = selectedCase ? selectedCase.proofs.length : 1;

        const caseRows = Object.entries(pricingCases).map(([key, item]) => `
            <button class="folder-row ${currentKey === key ? 'active' : ''}" data-price-item="${key}">
                <span class="folder-icon theme-icon" aria-hidden="true"></span>
                <span class="folder-title">${escapeHTML(item.sidebarLabel)}</span>
                <span class="folder-experience">${escapeHTML(item.sidebarMeta)}</span>
            </button>
        `).join('');

        return `
${renderTabs('prices')}
<section class="view-panel" id="view-panel" role="tabpanel" aria-labelledby="tab-prices" tabindex="0">
<div class="file-manager prices-file-manager">
    <div class="fm-toolbar">
        <span>${toolbarPath}</span>
        <span>${itemCount} item(s)</span>
    </div>
    <div class="fm-grid">
        <div class="folder-list">
            <button class="folder-row ${currentKey === 'work-arrangements' ? 'active' : ''}" data-price-item="work-arrangements">
                <span class="folder-icon theme-icon" aria-hidden="true"></span>
                <span class="folder-title">Work Arrangements</span>
            </button>
            <div class="pricing-sidebar-divider" aria-hidden="true">DEAL EXAMPLES</div>
            ${caseRows}
        </div>
        ${selectedCase ? renderPricingCase(currentKey) : renderPricingWorkArrangements()}
    </div>
</div>
</section>`;
    }

    function run123EasterEgg(command) {
        markEasterEggFound('123');
        appendEntry(command, `
<div class="egg-message">
    Good
</div>`);
    }

    function discoverMatrix(command) {
        markEasterEggFound('matrix');
        appendEntry(command, '<div class="content-section"><p>Follow the white rabbit.</p></div>');
    }

    function runGeedorahEasterEgg(command) {
        document.body.classList.add('geedorah-mode');
        if (state.matrixActive) startMatrixRain();
        playGeedorahFlash();
        startBackgroundMusic();
        appendEntry(command, `
<div class="geedorah-message">
    Good taste mate :)
</div>`);
    }

    function clearRgbWave() {
        document.body.classList.remove('admin-rgb-wave');
        document.querySelectorAll('.rgb-glyph').forEach(glyph => glyph.replaceWith(glyph.textContent));
        document.querySelectorAll('.terminal-screen, .egg-counter-panel').forEach(root => root.normalize());
        state.rgbWaveCleanup = null;
    }

    function playRgbWave() {
        if (state.rgbWaveCleanup) state.rgbWaveCleanup();
        document.body.classList.add('admin-rgb-wave');

        const textNodes = [];
        const roots = [document.getElementById('terminalScreen'), document.querySelector('.egg-counter-panel')];
        roots.forEach(root => {
            if (!root) return;
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            let node = walker.nextNode();
            while (node) {
                if (node.nodeValue.trim() && !node.parentElement.closest('.sr-only, input, style, script')) textNodes.push(node);
                node = walker.nextNode();
            }
        });

        const totalGlyphs = textNodes.reduce((total, node) => total + [...node.nodeValue].filter(character => !/\s/.test(character)).length, 0);
        let glyphIndex = 0;

        textNodes.forEach(node => {
            const fragment = document.createDocumentFragment();
            [...node.nodeValue].forEach(character => {
                if (/\s/.test(character)) {
                    fragment.append(character);
                    return;
                }

                const glyph = document.createElement('span');
                glyph.className = 'rgb-glyph';
                glyph.textContent = character;
                glyph.style.setProperty('--rgb-delay', `${Math.round((glyphIndex / Math.max(totalGlyphs - 1, 1)) * 900)}ms`);
                fragment.append(glyph);
                glyphIndex += 1;
            });
            node.replaceWith(fragment);
        });

        const timer = window.setTimeout(clearRgbWave, 2300);
        state.rgbWaveCleanup = () => {
            window.clearTimeout(timer);
            clearRgbWave();
        };
    }

    function runAdminEasterEgg(command) {
        appendEntry(command, '<div class="admin-message">ADMIN CHANNEL // ACCESS GRANTED</div>');
        markEasterEggFound('admin');
        requestAnimationFrame(playRgbWave);
    }

    function startBackgroundMusic() {
        if (!backgroundMusic) return;
        const playback = backgroundMusic.play();
        if (playback) {
            playback
                .then(updateAudioControl)
                .catch(() => updateAudioControl());
        }
    }

    function stopBackgroundMusic() {
        if (!backgroundMusic) return;
        backgroundMusic.pause();
        updateAudioControl();
    }

    function updateAudioControl() {
        if (!audioToggle || !backgroundMusic) return;
        const playing = !backgroundMusic.paused;
        audioToggle.textContent = `AUDIO: ${playing ? 'ON' : 'OFF'}`;
        audioToggle.setAttribute('aria-pressed', String(playing));
    }

    function playGeedorahFlash() {
        if (!geedorahFlash) return;
        geedorahFlash.classList.remove('active');
        void geedorahFlash.offsetWidth;
        geedorahFlash.classList.add('active');
    }

    function processEasterEgg(rawCommand) {
        const command = rawCommand.trim();
        if (!command) return;

        state.history.push(command);
        state.historyIndex = state.history.length;
        const cmd = command.toLowerCase().replace(/\s+/g, ' ');

        if (cmd === '123') {
            run123EasterEgg(command);
            return;
        }

        if (cmd === 'matrix') {
            discoverMatrix(command);
            return;
        }

        if (cmd === 'admin') {
            runAdminEasterEgg(command);
            return;
        }

        if (cmd === 'king geedorah') {
            runGeedorahEasterEgg(command);
            return;
        }

        appendEntry(command, '<div class="content-section error-line">No easter egg found.</div>');
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function runStartupSequence() {
        dynamicContent.innerHTML = '';
        cliInput.disabled = true;

        dynamicContent.innerHTML = `
<section class="terminal-entry loading-entry">
    <div class="terminal-command"><span class="prompt-path">C:\\PORTFOLIO&gt;</span> client_app.exe</div>
    <div class="terminal-output">
        <div class="content-section">
            <p class="loading-head">Starting client workspace...</p>
            <div class="asset-log" id="assetLog"><p>Interface shell ... OK</p></div>
        </div>
    </div>
</section>`;

        const assetLog = document.getElementById('assetLog');
        const stageDelay = reducedMotion.matches ? 250 : 850;
        const fontReady = Promise.race([
            document.fonts?.ready?.catch(() => {}) || Promise.resolve(),
            sleep(reducedMotion.matches ? 250 : 1200)
        ]);
        await Promise.all([fontReady, sleep(stageDelay)]);
        assetLog.insertAdjacentHTML('beforeend', '<p>Visual archive ... OK</p>');
        await sleep(stageDelay);
        assetLog.insertAdjacentHTML('beforeend', '<p>Project catalog ... OK</p>');
        await sleep(stageDelay);
        assetLog.insertAdjacentHTML('beforeend', '<p>Audio channel ... STANDBY</p><p>Ready.</p>');
        await sleep(reducedMotion.matches ? 100 : 300);

        cliInput.disabled = false;
        cliInput.focus();
        setAppOutput(renderProjects());
        announce('Projects section loaded.');
    }

    cliInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            const command = cliInput.value;
            cliInput.value = '';
            processEasterEgg(command);
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (state.history.length) {
                state.historyIndex = Math.max(0, state.historyIndex - 1);
                cliInput.value = state.history[state.historyIndex] || '';
                cliInput.setSelectionRange(cliInput.value.length, cliInput.value.length);
            }
            return;
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (state.history.length) {
                state.historyIndex = Math.min(state.history.length, state.historyIndex + 1);
                cliInput.value = state.history[state.historyIndex] || '';
                cliInput.setSelectionRange(cliInput.value.length, cliInput.value.length);
            }
        }
    });

    function switchView(view, focusTab = false) {
        const views = {
            projects: () => renderProjects(),
            contact: renderContact,
            prices: renderPrices
        };

        if (!views[view]) return;
        state.activeTab = view;
        state.activeFolder = null;
        if (view === 'prices') state.activePriceItem = 'work-arrangements';
        setAppOutput(views[view]());
        announce(`${view[0].toUpperCase()}${view.slice(1)} section loaded.`);
        trackView('tab', view);

        if (focusTab) {
            requestAnimationFrame(() => document.getElementById(`tab-${view}`)?.focus());
        }
    }

    function updateLightbox() {
        const entry = state.lightboxCase ? pricingCases[state.lightboxCase] : null;
        if (!entry || !imageLightbox) return;
        const proof = entry.proofs[state.lightboxIndex];
        if (!proof) return;

        lightboxImage.src = proof.src;
        lightboxImage.alt = `${entry.title} - ${proof.tag}`;
        lightboxCaption.textContent = `#${proof.step} [${proof.tag}] · ${proof.date} (${state.lightboxIndex + 1}/${entry.proofs.length})`;
        if (lightboxPrev) lightboxPrev.disabled = entry.proofs.length <= 1;
        if (lightboxNext) lightboxNext.disabled = entry.proofs.length <= 1;
    }

    function openLightbox(caseKey, index) {
        if (!pricingCases[caseKey] || !imageLightbox) return;
        state.lightboxCase = caseKey;
        state.lightboxIndex = index;
        updateLightbox();
        imageLightbox.hidden = false;
        imageLightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('lightbox-open');
        lightboxClose?.focus();
        const proof = pricingCases[caseKey].proofs[index];
        trackView('proof', `${caseKey}-${proof?.step || index + 1}`);
    }

    function closeLightbox() {
        if (!imageLightbox || imageLightbox.hidden) return;
        const prevCase = state.lightboxCase;
        const prevIndex = state.lightboxIndex;
        imageLightbox.hidden = true;
        imageLightbox.setAttribute('aria-hidden', 'true');
        lightboxImage.src = '';
        document.body.classList.remove('lightbox-open');
        state.lightboxCase = null;
        if (prevCase !== null) {
            document.querySelector(`[data-proof-case="${prevCase}"][data-proof-index="${prevIndex}"]`)?.focus();
        }
    }

    function stepLightbox(delta) {
        const entry = state.lightboxCase ? pricingCases[state.lightboxCase] : null;
        if (!entry || entry.proofs.length <= 1) return;
        state.lightboxIndex = (state.lightboxIndex + delta + entry.proofs.length) % entry.proofs.length;
        updateLightbox();
    }

    document.addEventListener('click', event => {
        const proofButton = event.target.closest('[data-proof-case]');
        if (proofButton) {
            openLightbox(proofButton.dataset.proofCase, Number(proofButton.dataset.proofIndex) || 0);
            return;
        }

        if (event.target === imageLightbox || event.target === lightboxClose) {
            closeLightbox();
            return;
        }

        if (event.target === lightboxPrev) {
            stepLightbox(-1);
            return;
        }

        if (event.target === lightboxNext) {
            stepLightbox(1);
            return;
        }

        const tabButton = event.target.closest('[data-view]');
        if (tabButton) {
            switchView(tabButton.dataset.view, true);
            return;
        }

        const folderButton = event.target.closest('[data-folder]');
        if (folderButton && folders[folderButton.dataset.folder]) {
            state.activeTab = 'projects';
            state.activeFolder = folderButton.dataset.folder;
            setAppOutput(renderProjects(state.activeFolder));
            announce(`${folders[state.activeFolder].title} folder opened.`);
            trackView('folder', state.activeFolder);
            requestAnimationFrame(() => document.querySelector(`[data-folder="${state.activeFolder}"]`)?.focus());
            return;
        }

        const priceButton = event.target.closest('[data-price-item]');
        if (priceButton) {
            const targetItem = priceButton.dataset.priceItem;
            if (targetItem === 'work-arrangements' || pricingCases[targetItem]) {
                state.activeTab = 'prices';
                state.activePriceItem = targetItem;
                setAppOutput(renderPrices(state.activePriceItem));
                const label = targetItem === 'work-arrangements' ? 'Work Arrangements' : pricingCases[targetItem].sidebarLabel;
                announce(`${label} opened.`);
                trackView('prices', targetItem);
                requestAnimationFrame(() => document.querySelector(`[data-price-item="${state.activePriceItem}"]`)?.focus());
            }
            return;
        }

        if (event.target === audioToggle) {
            if (backgroundMusic.paused) startBackgroundMusic();
            else stopBackgroundMusic();
            return;
        }

        if (!event.target.closest('a, button, input')) cliInput.focus();
    });

    document.addEventListener('contextmenu', event => {
        if (event.target.closest('.protected-img, .price-proof-card, #imageLightbox')) {
            event.preventDefault();
        }
    });

    document.addEventListener('dragstart', event => {
        if (event.target.closest('.protected-img, .price-proof-card, #imageLightbox')) {
            event.preventDefault();
        }
    });

    document.addEventListener('keydown', event => {
        if (imageLightbox && !imageLightbox.hidden) {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeLightbox();
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                stepLightbox(-1);
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                stepLightbox(1);
            }
            return;
        }

        const activeTab = event.target.closest?.('[role="tab"]');
        if (!activeTab) return;

        const tabOrder = ['projects', 'contact', 'prices'];
        const currentIndex = tabOrder.indexOf(activeTab.dataset.view);
        let nextIndex = null;

        if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabOrder.length;
        if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabOrder.length) % tabOrder.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = tabOrder.length - 1;
        if (nextIndex === null) return;

        event.preventDefault();
        switchView(tabOrder[nextIndex], true);
    });

    function unlockMatrixBackground() {
        if (state.matrixActive) return;
        state.matrixActive = true;
        document.body.classList.add('matrix-unlocked');
        matrixCanvas.style.display = 'block';
        startMatrixRain();
    }

    function prepareMatrixScene() {
        const ctx = matrixCanvas.getContext('2d');
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
        matrixCanvas.width = Math.round(window.innerWidth * pixelRatio);
        matrixCanvas.height = Math.round(window.innerHeight * pixelRatio);
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        const glyphs = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const fontSize = 16;
        const columns = Math.ceil(window.innerWidth / fontSize);
        const drops = Array.from({ length: columns }, () => 1);

        ctx.fillStyle = document.body.classList.contains('geedorah-mode') ? '#ffffff' : '#000000';
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
        state.matrixScene = { ctx, glyphs, fontSize, drops };
    }

    function drawMatrixFrame() {
        if (!state.matrixScene) return;
        const { ctx, glyphs, fontSize, drops } = state.matrixScene;
        const geedorahActive = document.body.classList.contains('geedorah-mode');
        ctx.fillStyle = geedorahActive ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
        ctx.fillStyle = geedorahActive ? '#d71938' : '#00ff66';
        ctx.font = `${fontSize}px monospace`;

        drops.forEach((drop, index) => {
            const glyph = glyphs[Math.floor(Math.random() * glyphs.length)];
            ctx.fillText(glyph, index * fontSize, drop * fontSize);
            if (drop * fontSize > window.innerHeight && Math.random() > 0.975) drops[index] = 0;
            drops[index] += 1;
        });
    }

    function runMatrixFrame(timestamp) {
        if (!state.matrixActive || document.hidden || reducedMotion.matches) return;
        if (timestamp - state.matrixLastFrame >= 50) {
            drawMatrixFrame();
            state.matrixLastFrame = timestamp;
        }
        state.matrixFrame = requestAnimationFrame(runMatrixFrame);
    }

    function stopMatrixRain() {
        if (state.matrixFrame) cancelAnimationFrame(state.matrixFrame);
        state.matrixFrame = null;
    }

    function startMatrixRain() {
        stopMatrixRain();
        prepareMatrixScene();
        drawMatrixFrame();
        if (!reducedMotion.matches && !document.hidden) {
            state.matrixFrame = requestAnimationFrame(runMatrixFrame);
        }
    }

    window.addEventListener('resize', () => {
        if (state.matrixActive) startMatrixRain();
    });

    document.addEventListener('visibilitychange', () => {
        if (!state.matrixActive) return;
        if (document.hidden) stopMatrixRain();
        else startMatrixRain();
    });

    reducedMotion.addEventListener('change', () => {
        if (state.matrixActive) startMatrixRain();
    });

    updateEggDisplay();
    if (backgroundMusic) {
        backgroundMusic.volume = 0.0105;
        backgroundMusic.addEventListener('play', updateAudioControl);
        backgroundMusic.addEventListener('pause', updateAudioControl);
    }
    updateAudioControl();
    cliInput.focus();
    runStartupSequence();
});

