/**
 * Gestionale ASD — Mobile UX v3 Controller (One-Handed / Thumb-Zone)
 * Attivo SOLO su viewport <= 768px quando body ha la classe .mobile-v2.
 * Zero impatto su Desktop (> 768px), zero modifiche alla logica di business,
 * rollback istantaneo in-app verso la vista mobile classica.
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'asd_mobile_ui_v2';

    const PAGE_META = {
        'dashboard':              { title: 'Gestionale ASD',    headerMode: 'offline', drawer: false, fab: { label: 'Azioni', action: 'quickSheet' } },
        'soci':                   { title: 'Gestionale ASD',    headerMode: 'filtra',  drawer: false, fab: { label: 'Nuovo Socio', action: () => app.openAddSocioModal() } },
        'ricevute':               { title: 'Cassa & Ricevute',  headerMode: 'filtra',  drawer: false, fab: { label: 'Nuova Ricevuta', action: () => app.openAddRicevutaModal() } },
        'primanota':              { title: 'Prima Nota',        headerMode: 'filtra',  drawer: false, fab: { label: 'Movimento', action: () => app.showPrimaNotaForm() } },
        'schede-atleti':          { title: 'Schede Atleti',     headerMode: 'offline', drawer: false, fab: null },
        'sala-pesi':              { title: 'Calendario',        headerMode: 'offline', drawer: true,  fab: { label: 'Attività', action: () => app.openNewCorsoModal() } },
        'corsi':                  { title: 'Corsi',             headerMode: 'offline', drawer: true,  fab: { label: 'Pianifica', action: () => app.openNewCorsoModal() } },
        'eventi':                 { title: 'Eventi',            headerMode: 'offline', drawer: true,  fab: { label: 'Evento', action: () => app.openEventoModal() } },
        'istruttori':             { title: 'Istruttori',        headerMode: 'offline', drawer: true,  fab: { label: 'Istruttore', action: () => app.openAddIstruttoreModal() } },
        'dati-organizzazione':    { title: 'Dati ASD',          headerMode: 'offline', drawer: true,  fab: null },
        'ricevute-collaboratori': { title: 'Collaboratori',     headerMode: 'filtra',  drawer: true,  fab: { label: 'Compenso', action: () => app.openCompensoIstruttoreModal() } },
        'magazzino':              { title: 'Magazzino',         headerMode: 'offline', drawer: true,  fab: { label: 'Articolo', action: () => app.openMagazzinoModal() } },
        'rimborsi':               { title: 'Rimborsi Spese',    headerMode: 'filtra',  drawer: true,  fab: { label: 'Rimborso', action: () => app.openRimborsoModal() } },
        'verbali':                { title: 'Verbali',           headerMode: 'offline', drawer: true,  fab: null },
        'acquisizione-scansioni': { title: 'Scansione QR',      headerMode: 'offline', drawer: true,  fab: null },
        'database':               { title: 'Impostazioni',      headerMode: 'offline', drawer: true,  fab: null },
        'guida':                  { title: 'Guida',             headerMode: 'offline', drawer: true,  fab: null }
    };

    const SVG = {
        plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
        phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
        whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.2-4.96-4.39-.14-.2-1.19-1.58-1.19-3.01 0-1.43.75-2.14 1.02-2.43.27-.29.58-.36.78-.36.19 0 .39.01.56.01.18.01.42-.07.66.5.24.59.82 2.02.9 2.17.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.26 1.64 2.04 1.13 1 2.08 1.32 2.38 1.46.29.15.46.12.63-.07.17-.2.73-.85.93-1.15.2-.29.39-.24.66-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38z"/></svg>',
        cert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M9 16l2 2 4-4"/></svg>',
        alertTriangle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        receiptPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
        userPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
        verbali: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>',
        qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M20 14v3h-3"/><path d="M14 20h7"/></svg>',
        pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 18 15 15"/></svg>'
    };

    function esc(s) {
        if (s === null || s === undefined) return '';
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtEuro(val) {
        const num = Number(val) || 0;
        const neg = num < 0 ? '-' : '';
        const [intPart, decPart] = Math.abs(num).toFixed(2).split('.');
        return neg + intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + decPart;
    }

    function fmtEuroShort(val) {
        const num = Number(val) || 0;
        const neg = num < 0 ? '-' : '';
        const hasCents = Math.abs(num - Math.trunc(num)) > 0.004;
        const [intPart, decPart] = Math.abs(num).toFixed(hasCents ? 2 : 0).split('.');
        const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        return neg + (decPart !== undefined ? `${grouped},${decPart}` : grouped);
    }

    function fmtShortDate(iso) {
        if (!iso) return '';
        const parts = String(iso).split('T')[0].split('-');
        if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}`;
        }
        const d = new Date(iso);
        if (isNaN(d.getTime())) return String(iso);
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yy = String(d.getFullYear()).slice(-2);
        return `${dd}/${mm}/${yy}`;
    }

    function parseLocalDate(iso) {
        if (!iso) return null;
        const parts = String(iso).split('T')[0].split('-');
        let d;
        if (parts.length === 3) {
            d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        } else {
            d = new Date(iso);
        }
        if (isNaN(d.getTime())) return null;
        d.setHours(0, 0, 0, 0);
        return d;
    }

    const MobileUX = {
        _initialized: false,
        _enhancing: false,
        _mainObserver: null,
        _lastScrollY: 0,
        _popstateGuard: false,
        _sheetMode: null,
        _activeFilterCfg: null,
        _activeFilterBar: null,
        _mobileSociChip: 'ANNO_CORRENTE',   // 'ANNO_CORRENTE' | 'ATTIVO' | 'QUOTA_SCADUTA' | 'RINNOVI' | 'ALL'
        _mobileRicevuteStato: 'all',        // 'all' | 'bozza' | 'emessa' | 'annullata'

        isEnabled() {
            return localStorage.getItem(STORAGE_KEY) !== 'false';
        },

        isMobileViewport() {
            return window.innerWidth <= 768;
        },

        setEnabled(enabled, rerender = true) {
            localStorage.setItem(STORAGE_KEY, enabled ? 'true' : 'false');
            document.body.classList.toggle('mobile-v2', !!enabled);

            if (!enabled) {
                this._cleanupInjectedUI();
                if (typeof app !== 'undefined' && typeof app.toast === 'function') {
                    app.toast('Interfaccia Mobile Classica ripristinata', 'info');
                }
            } else {
                this._ensureShellElements();
                if (typeof app !== 'undefined' && typeof app.toast === 'function') {
                    app.toast('Interfaccia Mobile Touch-First attivata', 'success');
                }
            }

            this._syncDrawerToggleRow();
            if (rerender && typeof app !== 'undefined' && typeof app.showPage === 'function') {
                app.showPage(app.state?.currentPage || 'dashboard');
            }
        },

        toggleEnabled() {
            this.setEnabled(!this.isEnabled(), true);
        },

        init() {
            if (this._initialized) return;
            this._initialized = true;

            document.body.classList.toggle('mobile-v2', this.isEnabled());

            this._wrapAppMethods();
            this._ensureShellElements();
            this._injectDrawerRollbackRow();
            this._setupMainObserver();
            this._setupScrollListeners();
            this._setupPopstate();
            this._setupModalSwipe();

            if (this.isEnabled() && this.isMobileViewport()) {
                this.syncAll();
            }

            window.addEventListener('resize', () => {
                if (this.isEnabled() && this.isMobileViewport()) {
                    this.syncAll();
                } else if (!this.isMobileViewport()) {
                    document.body.classList.remove(
                        'has-mobile-fab', 'has-filter-bar',
                        'm-page-dashboard', 'm-page-soci', 'm-page-ricevute'
                    );
                }
            });
        },

        // ====================================================================
        // WRAPPER METODI APP (non distruttivo: desktop e classico intatti)
        // ====================================================================
        _wrapAppMethods() {
            if (typeof app === 'undefined') return;

            // 1. Navigazione rapida senza flash
            const origShowPage = app.showPage.bind(app);
            app.showPage = (pageId) => {
                if (this.isEnabled() && this.isMobileViewport()) {
                    this._fastShowPage(pageId, origShowPage);
                } else {
                    origShowPage(pageId);
                }
            };

            // 2. Renderer dedicato Soci Cards (solo mobile v2)
            if (typeof app.renderSociCards === 'function') {
                const origRenderSociCards = app.renderSociCards.bind(app);
                app.renderSociCards = (soci, filtered, visibleLimit) => {
                    if (this.isEnabled() && this.isMobileViewport()) {
                        this._renderSociCardsV3(soci, filtered, visibleLimit);
                    } else {
                        origRenderSociCards(soci, filtered, visibleLimit);
                    }
                };
            }

            // 3. Renderer dedicato Ricevute Cards (solo mobile v2)
            if (typeof app.renderRicevuteCards === 'function') {
                const origRenderRicevuteCards = app.renderRicevuteCards.bind(app);
                app.renderRicevuteCards = (receipts) => {
                    if (this.isEnabled() && this.isMobileViewport()) {
                        this._renderRicevuteCardsV3(receipts);
                    } else {
                        origRenderRicevuteCards(receipts);
                    }
                };
            }

            // 4. Hook openModal / closeModal
            const origOpenModal = app.openModal.bind(app);
            app.openModal = (title, contentHtml) => {
                origOpenModal(title, contentHtml);
                if (this.isEnabled() && this.isMobileViewport()) {
                    this._pushOverlayState('modal');
                    this._enhanceInputs(document.getElementById('modal-content'));
                    this._syncFabVisibility();
                }
            };

            const origCloseModal = app.closeModal.bind(app);
            app.closeModal = () => {
                origCloseModal();
                if (this.isEnabled() && this.isMobileViewport()) {
                    this._popOverlayStateIfTop('modal');
                    this._syncFabVisibility();
                }
            };

            // 5. Hook Compensi & Rimborsi
            if (typeof app.filterCompensi === 'function') {
                const origFC = app.filterCompensi.bind(app);
                app.filterCompensi = () => {
                    origFC();
                    if (this.isEnabled() && this.isMobileViewport()) this._renderCompensiCards();
                };
            }
            if (typeof app.filterRimborsi === 'function') {
                const origFR = app.filterRimborsi.bind(app);
                app.filterRimborsi = () => {
                    origFR();
                    if (this.isEnabled() && this.isMobileViewport()) this._renderRimborsiCards();
                };
            }

            // 6. Hook renderPostit
            if (typeof app.renderPostit === 'function') {
                const origRP = app.renderPostit.bind(app);
                app.renderPostit = () => {
                    origRP();
                    if (this._sheetMode === 'postit') this._renderPostitSheetBody();
                };
            }

            // 7. Hook renderDatabase per rollback toggle in Impostazioni
            if (typeof app.renderDatabase === 'function') {
                const origRD = app.renderDatabase.bind(app);
                app.renderDatabase = () => {
                    origRD();
                    if (this.isMobileViewport()) this._injectSettingsRollbackCard();
                };
            }

            // 8. Hook mobileBottomNav drawer open/close
            if (typeof mobileBottomNav !== 'undefined') {
                const origOpenMenu = mobileBottomNav.openMenu.bind(mobileBottomNav);
                mobileBottomNav.openMenu = () => {
                    origOpenMenu();
                    this._injectDrawerRollbackRow();
                    this._syncDrawerToggleRow();
                    if (this.isEnabled() && this.isMobileViewport()) {
                        this._pushOverlayState('drawer');
                        this._syncFabVisibility();
                    }
                };
                const origCloseMenu = mobileBottomNav.closeMenu.bind(mobileBottomNav);
                mobileBottomNav.closeMenu = () => {
                    origCloseMenu();
                    if (this.isEnabled() && this.isMobileViewport()) {
                        this._popOverlayStateIfTop('drawer');
                        this._syncFabVisibility();
                    }
                };
            }
        },

        _fastShowPage(pageId, origShowPage) {
            this.closeSheets(true);

            const main = document.getElementById('main-content');
            const tableContainer = document.querySelector('#main-content .table-container') || document.querySelector('.table-container');
            if (app.state.currentPage === 'soci' && tableContainer) {
                if (tableContainer.scrollTop > 0 || !app._restoringSociScroll) {
                    app.state.lastSociScroll = tableContainer.scrollTop;
                    localStorage.setItem('asd_last_soci_scroll', app.state.lastSociScroll.toString());
                }
            } else if (app.state.currentPage === 'ricevute' && tableContainer) {
                if (tableContainer.scrollTop > 0 || !app._restoringRicevuteScroll) {
                    app.state.lastRicevuteScroll = tableContainer.scrollTop;
                    localStorage.setItem('asd_last_ricevute_scroll', app.state.lastRicevuteScroll.toString());
                }
            } else if (app.state.currentPage === 'primanota' && tableContainer) {
                if (tableContainer.scrollTop > 0 || !app._restoringPnScroll) {
                    app.state.lastPrimaNotaScroll = tableContainer.scrollTop;
                    localStorage.setItem('asd_last_primanota_scroll', app.state.lastPrimaNotaScroll.toString());
                }
            }

            if (main) {
                main.classList.toggle('page-schede-atleti', pageId === 'schede-atleti');
                main.classList.toggle('page-verbali', pageId === 'verbali');
                if (pageId !== 'verbali') {
                    main.style.overflowY = '';
                    main.style.display = '';
                }
            }

            app.state.currentPage = pageId;
            localStorage.setItem('asd_current_page', pageId);

            document.querySelectorAll('.nav-item').forEach(el => {
                el.classList.toggle('active', el.dataset.page === pageId);
            });

            switch (pageId) {
                case 'dashboard': app.renderDashboard(); break;
                case 'soci': {
                    this._mobileSociChip = 'ANNO_CORRENTE';
                    app.renderSoci();
                    break;
                }
                case 'ricevute': {
                    this._mobileRicevuteStato = 'all';
                    app.renderRicevute(false);
                    break;
                }
                case 'primanota': {
                    app.renderPrimaNota(false);
                    break;
                }
                case 'ricevute-collaboratori': app.renderRicevuteCollaboratori(); break;
                case 'schede-atleti': app.renderSchedeAtleti(); break;
                case 'sala-pesi': app.renderSalaPesi(); break;
                case 'corsi': app.renderCorsi(); break;
                case 'istruttori': app.renderIstruttori(); break;
                case 'magazzino': app.renderMagazzino(); break;
                case 'eventi': app.renderEventi(); break;
                case 'rimborsi': app.renderRimborsi(); break;
                case 'verbali':
                    if (main) {
                        main.classList.add('page-verbali');
                        main.style.overflowY = 'auto';
                        main.style.display = 'block';
                    }
                    if (app.state.verbali_current_view !== 'preview') {
                        app.state.verbali_current_view = 'hub';
                    }
                    app.renderVerbali();
                    break;
                case 'acquisizione-scansioni':
                    if (app.renderAcquisizioneScansioni) app.renderAcquisizioneScansioni();
                    break;
                case 'dati-organizzazione': app.renderDatiOrganizzazione(); break;
                case 'database': app.renderDatabase(); break;
                case 'guida': app.renderGuida(); break;
                default:
                    origShowPage(pageId);
                    return;
            }

            if (main) main.scrollTop = 0;
            this.syncAll();
        },

        // ====================================================================
        // SHELL DOM (Topbar Title + Right Slot, FAB +, Sheets)
        // ====================================================================
        _ensureShellElements() {
            if (!this.isEnabled()) return;

            const logoArea = document.querySelector('aside .logo-area');
            if (logoArea && !document.getElementById('mobile-topbar-page-title')) {
                const titleSpan = document.createElement('span');
                titleSpan.id = 'mobile-topbar-page-title';
                titleSpan.className = 'm-v2-only';
                titleSpan.textContent = 'Gestionale ASD';
                logoArea.appendChild(titleSpan);
                logoArea.classList.add('has-page-title');
            }

            const asideActions = document.querySelector('aside .aside-actions');
            if (asideActions && !document.getElementById('m-topbar-right-slot')) {
                const slot = document.createElement('div');
                slot.id = 'm-topbar-right-slot';
                slot.className = 'm-v2-only';
                asideActions.appendChild(slot);
            }

            if (!document.getElementById('mobile-fab')) {
                const fab = document.createElement('button');
                fab.id = 'mobile-fab';
                fab.type = 'button';
                fab.setAttribute('aria-label', 'Nuova azione rapida');
                fab.innerHTML = `${SVG.plus}<span id="mobile-fab-label">Nuovo</span>`;
                fab.addEventListener('click', () => this._handleFabClick());
                document.body.appendChild(fab);
            }

            if (!document.getElementById('mobile-filter-sheet')) {
                const backdrop = document.createElement('div');
                backdrop.id = 'mobile-filter-sheet-backdrop';
                backdrop.addEventListener('click', () => this.closeSheets());

                const sheet = document.createElement('div');
                sheet.id = 'mobile-filter-sheet';
                sheet.setAttribute('role', 'dialog');
                sheet.setAttribute('aria-modal', 'true');
                sheet.innerHTML = `
                    <div class="m-sheet-handle"></div>
                    <div class="m-sheet-header">
                        <span class="m-sheet-title" id="m-filter-sheet-title">Filtri & Azioni</span>
                        <button type="button" class="mnd-close-btn" id="m-filter-sheet-close" aria-label="Chiudi">✕</button>
                    </div>
                    <div id="m-filter-sheet-body"></div>
                `;
                document.body.appendChild(backdrop);
                document.body.appendChild(sheet);
                document.getElementById('m-filter-sheet-close').addEventListener('click', () => this.closeSheets());
            }

            if (!document.getElementById('mobile-quick-sheet')) {
                const backdrop = document.createElement('div');
                backdrop.id = 'mobile-quick-sheet-backdrop';
                backdrop.addEventListener('click', () => this.closeSheets());

                const sheet = document.createElement('div');
                sheet.id = 'mobile-quick-sheet';
                sheet.setAttribute('role', 'dialog');
                sheet.setAttribute('aria-modal', 'true');
                sheet.innerHTML = `
                    <div class="m-sheet-handle"></div>
                    <div class="m-sheet-header">
                        <span class="m-sheet-title" id="m-quick-sheet-title">Azioni Rapide</span>
                        <button type="button" class="mnd-close-btn" id="m-quick-sheet-close" aria-label="Chiudi">✕</button>
                    </div>
                    <div id="m-quick-sheet-body"></div>
                `;
                document.body.appendChild(backdrop);
                document.body.appendChild(sheet);
                document.getElementById('m-quick-sheet-close').addEventListener('click', () => this.closeSheets());
            }
        },

        _cleanupInjectedUI() {
            document.body.classList.remove(
                'has-mobile-fab', 'has-filter-bar',
                'm-page-dashboard', 'm-page-soci', 'm-page-ricevute'
            );
            const logoArea = document.querySelector('aside .logo-area');
            if (logoArea) logoArea.classList.remove('has-page-title');

            document.querySelectorAll(
                '.m-v2-only, #mobile-fab, #mobile-filter-sheet-backdrop, #mobile-filter-sheet, #mobile-quick-sheet-backdrop, #mobile-quick-sheet, .m-home-v3, .m-cassa-pills, .m-filter-bar, #mobile-istruttori-cards, #mobile-compensi-cards, #mobile-rimborsi-cards, #mobile-magazzino-cards'
            ).forEach(el => el.remove());

            document.querySelectorAll('.m-cards-replaced-table').forEach(el => el.classList.remove('m-cards-replaced-table'));
            document.querySelectorAll('.m-toolbar-enhanced').forEach(el => el.classList.remove('m-toolbar-enhanced'));
            document.querySelectorAll('.m-kpi-scroll-grid').forEach(el => el.classList.remove('m-kpi-scroll-grid'));

            const menuBtn = document.getElementById('mbn-menu-btn');
            if (menuBtn) menuBtn.classList.remove('active-drawer-route');
        },

        // ====================================================================
        // SYNC HEADER, BOTTOM NAV, FAB
        // ====================================================================
        syncAll() {
            if (!this.isEnabled() || !this.isMobileViewport()) return;
            this._ensureShellElements();

            const pageId = (typeof app !== 'undefined' && app.state?.currentPage) ? app.state.currentPage : 'dashboard';
            document.body.classList.toggle('m-page-dashboard', pageId === 'dashboard');
            document.body.classList.toggle('m-page-soci', pageId === 'soci');
            document.body.classList.toggle('m-page-ricevute', pageId === 'ricevute');

            this.syncHeader(pageId);
            this.syncBottomNav(pageId);
            this.syncFab(pageId);
            this.enhanceCurrentPage();
        },

        syncHeader(pageId) {
            const meta = PAGE_META[pageId] || { title: 'Gestionale ASD', headerMode: 'offline' };
            const titleEl = document.getElementById('mobile-topbar-page-title');
            if (titleEl) titleEl.textContent = meta.title;

            const slot = document.getElementById('m-topbar-right-slot');
            if (!slot) return;

            if (meta.headerMode === 'filtra') {
                slot.innerHTML = `
                    <button type="button" class="m-topbar-filtra-btn" id="m-topbar-filtra-btn" aria-label="Apri filtri avanzati">
                        <span>Filtra</span>
                        <span class="m-filter-count-pill" id="m-topbar-filter-count" style="display:none;">0</span>
                    </button>
                `;
                document.getElementById('m-topbar-filtra-btn').addEventListener('click', () => {
                    if (this._activeFilterCfg) {
                        this.openFilterSheet(this._activeFilterCfg, this._activeFilterBar);
                    }
                });
            } else {
                const cs = typeof app !== 'undefined' ? app.cloudSync : null;
                const isOnline = !!(cs && cs.syncEnabled && cs.accessToken);
                const hasDirty = !!(cs && typeof cs.hasUnsyncedLocalChanges === 'function' && cs.hasUnsyncedLocalChanges());
                const label = isOnline ? 'CLOUD OK' : 'OFFLINE OK';
                slot.innerHTML = `
                    <button type="button" class="m-offline-badge ${isOnline ? 'is-cloud' : ''} ${hasDirty ? 'has-dirty' : ''}" id="m-topbar-offline-btn" title="Stato salvataggio offline / sincronizzazione cloud">
                        ${label}
                    </button>
                `;
                document.getElementById('m-topbar-offline-btn').addEventListener('click', () => {
                    if (app?.cloudSync) {
                        if (isOnline && typeof app.cloudSync.syncNow === 'function') {
                            app.cloudSync.syncNow();
                        } else if (typeof app.cloudSync.toggleOnlineOffline === 'function') {
                            app.cloudSync.toggleOnlineOffline();
                        }
                    }
                });
            }
        },

        syncBottomNav(pageId) {
            const meta = PAGE_META[pageId];
            document.querySelectorAll('#mobile-bottom-nav .mbn-item[data-page]').forEach(btn => {
                const target = btn.dataset.page;
                const isActive = (target === pageId) || (target === 'ricevute' && pageId === 'primanota');
                btn.classList.toggle('active', isActive);
            });
            const menuBtn = document.getElementById('mbn-menu-btn');
            if (menuBtn) {
                menuBtn.classList.toggle('active-drawer-route', !!(meta && meta.drawer));
            }
        },

        syncFab(pageId) {
            const fab = document.getElementById('mobile-fab');
            const meta = PAGE_META[pageId];
            if (!fab) return;

            if (meta && meta.fab) {
                document.body.classList.add('has-mobile-fab');
                fab.setAttribute('aria-label', meta.fab.label || 'Azione rapida');
                fab.setAttribute('title', meta.fab.label || 'Azione rapida');
                fab.style.display = 'flex';
                this._syncFabVisibility();
            } else {
                document.body.classList.remove('has-mobile-fab');
                fab.style.display = 'none';
            }
        },

        _syncFabVisibility() {
            const fab = document.getElementById('mobile-fab');
            if (!fab) return;
            const modalOpen = document.getElementById('modal-overlay')?.style.display === 'flex';
            const drawerOpen = document.getElementById('mobile-nav-drawer')?.classList.contains('open');
            const sheetOpen = !!this._sheetMode;
            fab.classList.toggle('fab-hidden', !!(modalOpen || drawerOpen || sheetOpen));
        },

        _handleFabClick() {
            const pageId = app?.state?.currentPage || 'dashboard';
            const meta = PAGE_META[pageId];
            if (!meta || !meta.fab) return;
            if (meta.fab.action === 'quickSheet') {
                this.openQuickActionSheet();
            } else if (typeof meta.fab.action === 'function') {
                meta.fab.action();
            }
        },

        // ====================================================================
        // MAIN OBSERVER & ROUTER
        // ====================================================================
        _setupMainObserver() {
            const main = document.getElementById('main-content');
            if (!main) return;
            let rafId = null;
            this._mainObserver = new MutationObserver(() => {
                if (this._enhancing || !this.isEnabled() || !this.isMobileViewport()) return;
                if (rafId) cancelAnimationFrame(rafId);
                rafId = requestAnimationFrame(() => {
                    this.enhanceCurrentPage();
                });
            });
            this._mainObserver.observe(main, { childList: true, subtree: true });
        },

        enhanceCurrentPage() {
            if (this._enhancing || !this.isEnabled() || !this.isMobileViewport() || typeof app === 'undefined') return;
            this._enhancing = true;
            try {
                const pageId = app.state?.currentPage || 'dashboard';
                document.body.classList.remove('has-filter-bar');
                this._activeFilterCfg = null;
                this._activeFilterBar = null;

                if (pageId === 'dashboard') {
                    this._renderDashboardV3();
                } else if (pageId === 'soci') {
                    this._enhanceSociFilterBar();
                    // Assicura render card v3 anche su primo caricamento
                    if (!document.querySelector('#soci-cards-container .m-card-v3, #soci-cards-container .sc-empty')) {
                        app.filterSoci();
                    }
                } else if (pageId === 'ricevute') {
                    this._enhanceRicevuteHeaderAndFilterBar();
                    if (!document.querySelector('#ricevute-cards-container .m-card-v3, #ricevute-cards-container .sc-empty')) {
                        app.filterRicevute();
                    }
                } else if (pageId === 'primanota') {
                    this._enhanceFilterBar({
                        searchId: 'pn-search',
                        placeholder: 'Cerca causale o categoria...',
                        selectId: 'pn-tipo',
                        chips: [
                            { value: 'all', label: 'TUTTI' },
                            { value: 'Entrata', label: 'ENTRATE', cls: 'chip-success' },
                            { value: 'Uscita', label: 'USCITE', cls: 'chip-danger' },
                            { value: 'Giroconto', label: 'GIROCONTI' }
                        ],
                        extraControls: [
                            { type: 'button', label: '🧾 Vai a Cassa & Ricevute', onclick: () => mobileBottomNav.navigate('ricevute') },
                            { type: 'select', id: 'pn-year', label: 'Anno Sportivo' },
                            { type: 'select', id: 'pn-quarter', label: 'Trimestre' },
                            { type: 'select', id: 'pn-tipo', label: 'Tipo Movimento' },
                            { type: 'input', id: 'pn-search-importo', label: 'Filtra Importo Esatto (€)' },
                            { type: 'checkbox', id: 'pn-hide-riconciliazione', label: 'Nascondi Riporti & Rettifiche' },
                            { type: 'button', label: '💰 Saldi Iniziali', onclick: () => app.openSaldoInizialeModal() },
                            { type: 'button', label: '🔒 Chiusura Esercizio', onclick: () => app.chiudiEsercizio() },
                            { type: 'button', label: '📊 Esporta Excel', onclick: () => app.exportPrimaNotaExcel() },
                            { type: 'button', label: '📄 Esporta PDF', onclick: () => app.exportPrimaNotaPDF() }
                        ]
                    });
                } else if (pageId === 'istruttori') {
                    this._renderIstruttoriCards();
                    this._convertKpiGridToScroll();
                } else if (pageId === 'ricevute-collaboratori') {
                    this._enhanceFilterBar({
                        searchId: 'compensi-search',
                        placeholder: 'Cerca collaboratore o N. ricevuta...',
                        selectId: 'compensi-filter-istruttore',
                        chipsFromSelect: true,
                        extraControls: [
                            { type: 'select', id: 'compensi-filter-istruttore', label: 'Collaboratore' },
                            { type: 'select', id: 'compensi-filter-anno', label: 'Stagione Sportiva' },
                            { type: 'dateRange', startId: 'compensi-date-start', endId: 'compensi-date-end', clearFn: () => app.clearCompensiDateFilter() },
                            { type: 'button', label: '📊 Esporta Excel', onclick: () => app.exportCompensiExcel() }
                        ]
                    });
                    this._convertKpiGridToScroll();
                    this._renderCompensiCards();
                } else if (pageId === 'rimborsi') {
                    this._enhanceFilterBar({
                        searchId: 'rimborsi-search',
                        placeholder: 'Cerca richiedente o spesa...',
                        selectId: 'rimborsi-filter-stato',
                        chips: [
                            { value: 'all', label: 'TUTTI' },
                            { value: 'da_pagare', label: 'DA PAGARE', cls: 'chip-warning' },
                            { value: 'pagato', label: 'PAGATI', cls: 'chip-success' },
                            { value: 'bozza', label: 'BOZZE', cls: 'chip-danger' },
                            { value: 'annullato', label: 'ANNULLATI' }
                        ],
                        extraControls: [
                            { type: 'select', id: 'rimborsi-filter-anno', label: 'Stagione Sportiva' },
                            { type: 'select', id: 'rimborsi-filter-stato', label: 'Stato' },
                            { type: 'dateRange', startId: 'rimborsi-date-start', endId: 'rimborsi-date-end', clearFn: () => app.clearRimborsiDateFilter() },
                            { type: 'button', label: '📊 Esporta Excel', onclick: () => app.exportRimborsiExcel() }
                        ]
                    });
                    this._convertKpiGridToScroll();
                    this._renderRimborsiCards();
                } else if (pageId === 'magazzino') {
                    this._renderMagazzinoCards();
                } else if (pageId === 'database') {
                    this._injectSettingsRollbackCard();
                }

                this._enhanceInputs(document.getElementById('main-content'));
            } finally {
                this._enhancing = false;
            }
        },

        // ====================================================================
        // HOME / DASHBOARD v3 (Mockup 3: Saldo Totale, Alert Rosso, Griglia 2x2)
        // ====================================================================
        _renderDashboardV3() {
            const pageContent = document.querySelector('#main-content .page-content');
            if (!pageContent) return;

            let saldi = { cassaReale: 0, bancaDigitale: 0, totale: 0 };
            if (typeof app.calculateSaldiPrimaNota === 'function') {
                try { saldi = app.calculateSaldiPrimaNota(); } catch (e) {}
            }

            const certAlerts = typeof app.getCertificateAlerts === 'function' ? app.getCertificateAlerts().length : 0;
            const activeSoci = (app.state?.soci || []).filter(s => typeof app.isActiveMember === 'function' ? app.isActiveMember(s) : true).length;

            const now = new Date();
            const monthlyIncome = (app.state?.ricevute || [])
                .filter(r => {
                    const d = new Date(r.data);
                    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && r.socio_id !== 0 && !r.annullata;
                })
                .reduce((sum, r) => sum + (parseFloat(r.importo) || 0), 0);

            const bozzeCount = (app.state?.ricevute || []).filter(r => r.tipo !== 'Compenso Sportivo' && r.stato === 'bozza' && !r.annullata).length;

            let root = document.getElementById('m-home-v3');
            if (!root) {
                root = document.createElement('div');
                root.id = 'm-home-v3';
                root.className = 'm-home-v3';
                pageContent.insertBefore(root, pageContent.firstChild);
            }

            const certText = certAlerts > 0
                ? `${certAlerts} ${certAlerts === 1 ? 'Certificato in scadenza' : 'Certificati in scadenza'}`
                : 'Tutti i certificati in regola';

            root.innerHTML = `
                <section class="m-balance-hero" aria-label="Saldo finanziario">
                    <div class="m-balance-label">SALDO TOTALE</div>
                    <div class="m-balance-total ${saldi.totale < 0 ? 'is-negative' : ''}">€ ${fmtEuro(saldi.totale)}</div>
                    <div class="m-balance-subgrid">
                        <button type="button" class="m-balance-subbox" onclick="MobileUX.openPrimaNotaFiltered('cassa')">
                            <span class="m-balance-sublabel">Contanti</span>
                            <span class="m-balance-subval">€ ${fmtEuroShort(saldi.cassaReale)}</span>
                        </button>
                        <button type="button" class="m-balance-subbox" onclick="MobileUX.openPrimaNotaFiltered('banca')">
                            <span class="m-balance-sublabel">Banca / POS</span>
                            <span class="m-balance-subval">€ ${fmtEuroShort(saldi.bancaDigitale)}</span>
                        </button>
                    </div>
                </section>

                <button type="button" class="m-cert-alert-banner ${certAlerts === 0 ? 'is-ok' : ''}" onclick="app.openCertAlertsModal()">
                    ${certAlerts > 0 ? SVG.alertTriangle : SVG.checkCircle}
                    <span>${esc(certText)}</span>
                </button>

                <section class="m-home-grid-2x2" aria-label="Azioni rapide">
                    <button type="button" class="m-home-tile" onclick="app.openAddRicevutaModal()">
                        <span class="m-home-tile-icon tone-blue">${SVG.receiptPlus}</span>
                        <span>Nuova Ricevuta</span>
                    </button>
                    <button type="button" class="m-home-tile" onclick="app.openAddSocioModal()">
                        <span class="m-home-tile-icon tone-green">${SVG.userPlus}</span>
                        <span>Nuovo Socio</span>
                    </button>
                    <button type="button" class="m-home-tile" onclick="mobileBottomNav.navigate('verbali')">
                        <span class="m-home-tile-icon tone-purple">${SVG.verbali}</span>
                        <span>Verbali</span>
                    </button>
                    <button type="button" class="m-home-tile" onclick="mobileBottomNav.navigate('acquisizione-scansioni')">
                        <span class="m-home-tile-icon tone-slate">${SVG.qr}</span>
                        <span>Scansione QR</span>
                    </button>
                </section>

                <section class="m-home-mini-strip" aria-label="Riepilogo rapido">
                    <button type="button" class="m-home-mini-card" onclick="mobileBottomNav.navigate('soci')">
                        <span class="m-home-mini-val">${activeSoci}</span>
                        <span class="m-home-mini-lbl">Soci Attivi</span>
                    </button>
                    <button type="button" class="m-home-mini-card" onclick="mobileBottomNav.navigate('ricevute')">
                        <span class="m-home-mini-val" style="color:var(--m-green);">€ ${fmtEuroShort(monthlyIncome)}</span>
                        <span class="m-home-mini-lbl">Incassi Mese</span>
                    </button>
                    <button type="button" class="m-home-mini-card" onclick="MobileUX.openRicevuteBozze()">
                        <span class="m-home-mini-val" style="color:${bozzeCount > 0 ? 'var(--m-orange)' : 'var(--m-ink)'};">${bozzeCount}</span>
                        <span class="m-home-mini-lbl">Bozze Aperte</span>
                    </button>
                </section>
            `;
        },

        openPrimaNotaFiltered(metodo) {
            if (typeof app !== 'undefined') {
                app.pnMetodoFilter = metodo || 'all';
            }
            if (typeof mobileBottomNav !== 'undefined') {
                mobileBottomNav.navigate('primanota');
            } else if (typeof app !== 'undefined') {
                app.showPage('primanota');
            }
        },

        openRicevuteBozze() {
            this._mobileRicevuteStato = 'bozza';
            if (typeof mobileBottomNav !== 'undefined') {
                mobileBottomNav.navigate('ricevute');
            } else if (typeof app !== 'undefined') {
                app.showPage('ricevute');
            }
            setTimeout(() => {
                this._mobileRicevuteStato = 'bozza';
                const bar = document.querySelector('#main-content .m-filter-bar');
                if (bar) {
                    bar.querySelectorAll('.m-chip[data-stato]').forEach(c => {
                        c.classList.toggle('active', c.dataset.stato === 'bozza');
                    });
                }
                if (typeof app !== 'undefined' && typeof app.filterRicevute === 'function') {
                    app.filterRicevute();
                }
            }, 30);
        },

        // ====================================================================
        // SOCI: FILTER BAR + CARD RENDERER v3 (Mockup 1)
        // ====================================================================
        _enhanceSociFilterBar() {
            const memberCard = document.querySelector('#main-content .member-card');
            if (!memberCard) return;

            document.body.classList.add('has-filter-bar');
            memberCard.classList.add('m-toolbar-enhanced');

            const origSearch = document.getElementById('socio-search');
            const origSelect = document.getElementById('socio-filter-status');

            const cfg = {
                searchId: 'socio-search',
                selectId: 'socio-filter-status',
                extraControls: [
                    { type: 'select', id: 'socio-filter-status', label: 'Stato Soci (Completo)' },
                    { type: 'button', label: '📊 Esporta Excel Selezione', onclick: () => app.exportSociFiltratiExcel() }
                ]
            };

            let bar = memberCard.querySelector('.m-filter-bar');
            if (!bar) {
                bar = document.createElement('div');
                bar.className = 'm-filter-bar';
                bar.innerHTML = `
                    <div class="m-filter-search-row">
                        <div class="m-search-wrap">
                            ${SVG.search}
                            <input type="search" class="m-search-input" placeholder="Cerca socio o codice fiscale..." value="${esc(origSearch ? origSearch.value : '')}" aria-label="Cerca socio">
                            <button type="button" class="m-search-clear ${origSearch && origSearch.value ? 'visible' : ''}" aria-label="Pulisci ricerca">✕</button>
                        </div>
                    </div>
                    <div class="m-chips-row" role="tablist" aria-label="Filtri rapidi soci">
                        <button type="button" class="m-chip" data-chip="ANNO_CORRENTE">TUTTI</button>
                        <button type="button" class="m-chip chip-success" data-chip="ATTIVO">ATTIVI</button>
                        <button type="button" class="m-chip chip-danger" data-chip="QUOTA_SCADUTA">SCADUTI</button>
                        <button type="button" class="m-chip chip-warning" data-chip="RINNOVI">RINNOVI</button>
                        <button type="button" class="m-chip" data-chip="ALL">ARCHIVIO</button>
                    </div>
                `;
                memberCard.insertBefore(bar, memberCard.firstChild);

                const mSearch = bar.querySelector('.m-search-input');
                const mClear = bar.querySelector('.m-search-clear');

                mSearch.addEventListener('input', () => {
                    mClear.classList.toggle('visible', mSearch.value.length > 0);
                    if (origSearch) {
                        origSearch.value = mSearch.value;
                        origSearch.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                });

                mClear.addEventListener('click', () => {
                    mSearch.value = '';
                    mClear.classList.remove('visible');
                    if (origSearch) {
                        origSearch.value = '';
                        origSearch.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                    mSearch.focus();
                });

                bar.querySelectorAll('.m-chip[data-chip]').forEach(chip => {
                    chip.addEventListener('click', () => {
                        const mode = chip.dataset.chip;
                        this._mobileSociChip = mode;
                        if (origSelect) {
                            origSelect.value = (mode === 'RINNOVI') ? 'ANNO_CORRENTE' : mode;
                            origSelect.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                        this._syncSociChips(bar);
                        this._updateFilterCountBadge(cfg);
                    });
                });
            }

            this._activeFilterCfg = cfg;
            this._activeFilterBar = bar;
            this._syncSociChips(bar);
            this._updateFilterCountBadge(cfg);
        },

        _syncSociChips(bar) {
            if (!bar) return;
            const origSelect = document.getElementById('socio-filter-status');
            const activeChip = this._mobileSociChip === 'RINNOVI'
                ? 'RINNOVI'
                : (origSelect ? origSelect.value : 'ANNO_CORRENTE');

            bar.querySelectorAll('.m-chip[data-chip]').forEach(ch => {
                ch.classList.toggle('active', ch.dataset.chip === activeChip);
            });
        },

        _renderSociCardsV3(soci, filtered, visibleLimit) {
            const container = document.getElementById('soci-cards-container');
            if (!container) return;

            const now = new Date();
            now.setHours(0, 0, 0, 0);

            // Se filtro mobile "RINNOVI": isola soci con quota o certificato scaduti o in scadenza entro 30gg
            let list = soci;
            let totalFiltered = filtered;
            if (this._mobileSociChip === 'RINNOVI') {
                totalFiltered = (filtered || []).filter(s => {
                    if (s.stato === 'CESSATO') return false;
                    const qd = parseLocalDate(s.quota_scadenza);
                    const cd = parseLocalDate(s.certificato_scadenza);
                    const qSoon = qd && Math.ceil((qd - now) / 86400000) <= 30;
                    const cSoon = cd && Math.ceil((cd - now) / 86400000) <= 30;
                    return !!(qSoon || cSoon);
                });
                list = totalFiltered.slice(0, visibleLimit || 200);
            }

            if (!list || list.length === 0) {
                const search = (document.getElementById('socio-search')?.value || '').trim();
                const status = document.getElementById('socio-filter-status')?.value || 'ANNO_CORRENTE';
                if (search && status === 'ANNO_CORRENTE') {
                    container.innerHTML = `
                        <div class="sc-empty">
                            <div style="margin-bottom:12px;">Nessun socio trovato per <strong>"${esc(search)}"</strong></div>
                            <button type="button" class="sc-load-more" onclick="MobileUX._mobileSociChip='ALL'; document.getElementById('socio-filter-status').value='ALL'; app.state.sociVisibleCount=50; app.filterSoci();">
                                Cerca in tutto l'archivio (${(app.state?.soci || []).length} soci)
                            </button>
                        </div>
                    `;
                } else {
                    container.innerHTML = `<div class="sc-empty">Nessun socio trovato con i filtri attuali.</div>`;
                }
                return;
            }

            const html = list.map(s => {
                const qScad = parseLocalDate(s.quota_scadenza);
                const cScad = parseLocalDate(s.certificato_scadenza);
                const tessScadStr = typeof app.getTesseramentoScadenza === 'function' ? app.getTesseramentoScadenza(s) : '';
                const isTessActive = typeof app.isTesseramentoAttivo === 'function' ? app.isTesseramentoAttivo(s) : true;
                const displayStato = typeof app.getSocioDisplayStato === 'function' ? app.getSocioDisplayStato(s) : (s.stato || 'ATTIVO');

                const hasExpiredQ = !!(qScad && qScad < now);
                const hasExpiredT = !!(tessScadStr && !isTessActive);
                const isExpired = (displayStato === 'MOROSO' || displayStato === 'NON ATTIVO' || hasExpiredQ || hasExpiredT) && displayStato !== 'CESSATO';

                let isWarning = false;
                if (!isExpired && displayStato !== 'CESSATO' && qScad) {
                    const diffQ = Math.ceil((qScad - now) / 86400000);
                    if (diffQ >= 0 && diffQ <= 5) isWarning = true;
                }

                // Giant Status Pill (Mockup 1: ATTIVO verde / SCADUTA rosso)
                let statusCls = 'st-attivo';
                let statusText = 'ATTIVO';
                if (displayStato === 'CESSATO') {
                    statusCls = 'st-neutral';
                    statusText = 'CESSATO';
                } else if (isExpired) {
                    statusCls = 'st-scaduta';
                    statusText = 'SCADUTA';
                } else if (isWarning) {
                    statusCls = 'st-warning';
                    statusText = 'IN SCADENZA';
                }

                // Certificato medico indicator
                let certCls = '';
                let certLabel = 'CERT';
                let certVal = 'N/D';
                if (cScad) {
                    const diffC = Math.ceil((cScad - now) / 86400000);
                    certVal = fmtShortDate(s.certificato_scadenza);
                    if (diffC < 0) {
                        certCls = 'cert-expired';
                        certLabel = 'CERT SCADUTO';
                    } else if (diffC <= 30) {
                        certCls = 'cert-warn';
                        certLabel = 'CERT IN SCAD.';
                    } else {
                        certCls = 'cert-ok';
                    }
                } else {
                    certCls = 'cert-warn';
                }

                const fullName = `${s.nome || ''} ${s.cognome || ''}`.trim() || 'Socio';
                const tel = (s.tel || s.telefono || s.cellulare || '').toString().trim();
                const telHref = tel ? `tel:${tel.replace(/\s+/g, '')}` : '#';
                const eta = (typeof app.calcolaEta === 'function' && s.data_nascita) ? app.calcolaEta(s.data_nascita) : null;
                const isMinore = eta !== null && eta < 18;
                const showLib = eta === null || isMinore;
                const cardId = `sc-${s.id}`;

                return `
                    <article class="m-card-v3 ${isExpired ? 'is-expired' : ''}" id="${cardId}">
                        <div class="m-card-head" onclick="app._toggleSocioCard('${cardId}')">
                            <div class="m-card-head-left">
                                <div class="m-card-kicker">
                                    <span>Socio</span>
                                    ${isMinore ? '<span style="background:#EFF6FF;color:#2563EB;padding:1px 6px;border-radius:6px;font-weight:800;font-size:0.68rem;">U18</span>' : ''}
                                    ${s.note ? '<span title="Note presenti">📝</span>' : ''}
                                    ${qScad ? `<span>· Quota ${fmtShortDate(s.quota_scadenza)}</span>` : ''}
                                </div>
                                <div class="m-card-title">${esc(fullName)}</div>
                            </div>
                            <span class="m-status-pill ${statusCls}">${statusText}</span>
                        </div>

                        <div class="m-socio-mid-row ${isExpired && tel ? 'has-urgent' : ''}">
                            <a class="m-icon-circle-btn btn-call ${!tel ? 'is-disabled' : ''}" href="${esc(telHref)}" aria-label="Chiama ${esc(fullName)}" title="${tel ? 'Chiama ' + esc(tel) : 'Nessun telefono'}">
                                ${SVG.phone}
                            </a>
                            <button type="button" class="m-icon-circle-btn btn-wa ${!tel ? 'is-disabled' : ''}" onclick="app.openContactSocioModal(${s.id})" aria-label="WhatsApp ${esc(fullName)}" title="Messaggio WhatsApp / Contatta">
                                ${SVG.whatsapp}
                            </button>
                            ${isExpired && tel ? `
                                <button type="button" class="m-cert-box ${certCls}" onclick="app.openEditSocioModal(${s.id})" title="Scadenza certificato medico">
                                    ${SVG.cert}
                                    <span class="m-cert-text">
                                        <span class="m-cert-lbl">${certLabel}</span>
                                        <span class="m-cert-date">${esc(certVal)}</span>
                                    </span>
                                </button>
                                <button type="button" class="m-contact-urgent-btn" onclick="app.openContactSocioModal(${s.id})">CONTATTA</button>
                            ` : `
                                <button type="button" class="m-cert-box ${certCls}" onclick="app.openEditSocioModal(${s.id})" title="Scadenza certificato medico">
                                    ${SVG.cert}
                                    <span class="m-cert-text">
                                        <span class="m-cert-lbl">${certLabel}</span>
                                        <span class="m-cert-date">${esc(certVal)}</span>
                                    </span>
                                </button>
                            `}
                        </div>

                        <div class="m-card-actions-2">
                            <button type="button" class="m-btn-touch btn-green" onclick="app.openAddRicevutaModal(null, null, null, ${s.id})">
                                RINNOVA QUOTA
                            </button>
                            <button type="button" class="m-btn-touch btn-soft" onclick="MobileUX.openSchedaFitnessForSocio(${s.id})">
                                SCHEDA FITNESS
                            </button>
                        </div>

                        <div class="m-card-extra">
                            ${s.cf ? `<div class="m-extra-row"><span>Codice Fiscale</span><strong style="font-family:monospace;">${esc(s.cf)}</strong></div>` : ''}
                            ${tel ? `<div class="m-extra-row"><span>Telefono</span><strong>${esc(tel)}</strong></div>` : ''}
                            ${s.email ? `<div class="m-extra-row"><span>Email</span><strong>${esc(s.email)}</strong></div>` : ''}
                            ${s.residenza ? `<div class="m-extra-row"><span>Residenza</span><strong>${esc(s.residenza)}</strong></div>` : ''}
                            <div class="m-extra-row"><span>Tesseramento</span><strong>${isTessActive ? 'Attivo' : (tessScadStr ? 'Scaduto' : 'Non attivo')}${s.tesseramento_data ? ' · ' + fmtShortDate(s.tesseramento_data) : ''}</strong></div>
                            ${s.note ? `<div class="m-extra-row"><span>Note</span><strong style="font-style:italic;">${esc(s.note)}</strong></div>` : ''}
                            <div class="m-extra-actions">
                                <button type="button" class="m-extra-chip" onclick="app.openEditSocioModal(${s.id})">✏️ Modifica</button>
                                <button type="button" class="m-extra-chip" onclick="app.openQuickNoteModal(${s.id})">📝 Nota</button>
                                ${showLib ? `<button type="button" class="m-extra-chip" onclick="app.gestisciLiberatoria(${s.id})">📑 Liberatoria</button>` : ''}
                                <button type="button" class="m-extra-chip danger" onclick="app.deleteSocio(${s.id})">🗑️ Elimina</button>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');

            container.innerHTML = html;

            if (totalFiltered && totalFiltered.length > (visibleLimit || list.length)) {
                container.innerHTML += `
                    <button type="button" class="sc-load-more" onclick="app.state.sociVisibleCount+=50; app.filterSoci();">
                        Carica altri soci (${list.length} di ${totalFiltered.length})
                    </button>
                `;
            }
        },

        openSchedaFitnessForSocio(socioId) {
            try {
                localStorage.setItem('asd_selected_athlete_id', String(socioId));
            } catch (e) {}
            const socio = (app.state?.soci || []).find(s => Number(s.id) === Number(socioId));
            if (typeof mobileBottomNav !== 'undefined') {
                mobileBottomNav.navigate('schede-atleti');
            } else if (typeof app !== 'undefined') {
                app.showPage('schede-atleti');
            }
            if (socio && typeof app?.toast === 'function') {
                app.toast(`Schede Fitness — ${socio.nome || ''} ${socio.cognome || ''}`.trim(), 'info');
            }
        },

        // ====================================================================
        // CASSA & RICEVUTE: PILLOLE CONTANTI/BANCA + FILTRI + CARD v3 (Mockup 2)
        // ====================================================================
        _enhanceRicevuteHeaderAndFilterBar() {
            const memberCard = document.querySelector('#main-content .member-card');
            if (!memberCard) return;

            document.body.classList.add('has-filter-bar');
            memberCard.classList.add('m-toolbar-enhanced');

            // 1. Pillole riepilogative Contanti & Banca in testa
            let saldi = { cassaReale: 0, bancaDigitale: 0, totale: 0 };
            if (typeof app.calculateSaldiPrimaNota === 'function') {
                try { saldi = app.calculateSaldiPrimaNota(); } catch (e) {}
            }

            let pillsWrap = memberCard.querySelector('.m-cassa-pills');
            if (!pillsWrap) {
                pillsWrap = document.createElement('div');
                pillsWrap.className = 'm-cassa-pills';
                memberCard.insertBefore(pillsWrap, memberCard.firstChild);
            }
            pillsWrap.innerHTML = `
                <button type="button" class="m-cassa-pill pill-contanti" onclick="MobileUX.openPrimaNotaFiltered('cassa')">
                    <span>Contanti</span>
                    <strong>€ ${fmtEuroShort(saldi.cassaReale)}</strong>
                </button>
                <button type="button" class="m-cassa-pill pill-banca" onclick="MobileUX.openPrimaNotaFiltered('banca')">
                    <span>Banca</span>
                    <strong>€ ${fmtEuroShort(saldi.bancaDigitale)}</strong>
                </button>
            `;

            // 2. Barra ricerca + pillole TUTTE / BOZZE / EMESSE (+ ANNULLATE / PRIMA NOTA)
            const origSearch = document.getElementById('receipt-search');
            const cfg = {
                searchId: 'receipt-search',
                selectId: 'receipt-filter-registro',
                extraControls: [
                    { type: 'button', label: '💶 Apri Prima Nota & Movimenti', onclick: () => mobileBottomNav.navigate('primanota') },
                    { type: 'select', id: 'receipt-filter-anno', label: 'Stagione Sportiva' },
                    { type: 'select', id: 'receipt-filter-registro', label: 'Registro (Digitale / Cartaceo)' },
                    { type: 'dateRange', startId: 'receipt-date-start', endId: 'receipt-date-end', clearFn: () => app.clearRicevuteDateFilter() },
                    { type: 'button', label: '📊 Esporta Excel', onclick: () => app.exportRicevuteExcel() }
                ]
            };

            let bar = memberCard.querySelector('.m-filter-bar');
            if (!bar) {
                bar = document.createElement('div');
                bar.className = 'm-filter-bar';
                bar.innerHTML = `
                    <div class="m-filter-search-row">
                        <div class="m-search-wrap">
                            ${SVG.search}
                            <input type="search" class="m-search-input" placeholder="Cerca socio o N. ricevuta..." value="${esc(origSearch ? origSearch.value : '')}" aria-label="Cerca ricevuta">
                            <button type="button" class="m-search-clear ${origSearch && origSearch.value ? 'visible' : ''}" aria-label="Pulisci ricerca">✕</button>
                        </div>
                    </div>
                    <div class="m-chips-row" role="tablist" aria-label="Stato ricevute">
                        <button type="button" class="m-chip" data-stato="all">TUTTE</button>
                        <button type="button" class="m-chip chip-warning" data-stato="bozza">BOZZE</button>
                        <button type="button" class="m-chip chip-success" data-stato="emessa">EMESSE</button>
                        <button type="button" class="m-chip chip-danger" data-stato="annullata">STORNATE</button>
                        <button type="button" class="m-chip" data-nav="primanota">PRIMA NOTA →</button>
                    </div>
                `;
                memberCard.insertBefore(bar, pillsWrap.nextSibling);

                const mSearch = bar.querySelector('.m-search-input');
                const mClear = bar.querySelector('.m-search-clear');

                mSearch.addEventListener('input', () => {
                    mClear.classList.toggle('visible', mSearch.value.length > 0);
                    if (origSearch) {
                        origSearch.value = mSearch.value;
                        origSearch.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                });

                mClear.addEventListener('click', () => {
                    mSearch.value = '';
                    mClear.classList.remove('visible');
                    if (origSearch) {
                        origSearch.value = '';
                        origSearch.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                    mSearch.focus();
                });

                bar.querySelectorAll('.m-chip[data-stato]').forEach(chip => {
                    chip.addEventListener('click', () => {
                        this._mobileRicevuteStato = chip.dataset.stato;
                        this._syncRicevuteChips(bar);
                        app.filterRicevute();
                    });
                });

                const pnChip = bar.querySelector('.m-chip[data-nav="primanota"]');
                if (pnChip) {
                    pnChip.addEventListener('click', () => mobileBottomNav.navigate('primanota'));
                }
            }

            this._activeFilterCfg = cfg;
            this._activeFilterBar = bar;
            this._syncRicevuteChips(bar);
            this._updateFilterCountBadge(cfg);
        },

        _syncRicevuteChips(bar) {
            if (!bar) return;
            bar.querySelectorAll('.m-chip[data-stato]').forEach(ch => {
                ch.classList.toggle('active', ch.dataset.stato === this._mobileRicevuteStato);
            });
        },

        _renderRicevuteCardsV3(receipts) {
            const container = document.getElementById('ricevute-cards-container');
            if (!container) return;

            // Aggiorna sempre anche le pillole saldi in testa (es. dopo storno/emissione)
            const pillsWrap = document.querySelector('#main-content .m-cassa-pills');
            if (pillsWrap && typeof app.calculateSaldiPrimaNota === 'function') {
                try {
                    const saldi = app.calculateSaldiPrimaNota();
                    pillsWrap.innerHTML = `
                        <button type="button" class="m-cassa-pill pill-contanti" onclick="MobileUX.openPrimaNotaFiltered('cassa')">
                            <span>Contanti</span>
                            <strong>€ ${fmtEuroShort(saldi.cassaReale)}</strong>
                        </button>
                        <button type="button" class="m-cassa-pill pill-banca" onclick="MobileUX.openPrimaNotaFiltered('banca')">
                            <span>Banca</span>
                            <strong>€ ${fmtEuroShort(saldi.bancaDigitale)}</strong>
                        </button>
                    `;
                } catch (e) {}
            }

            let list = [...(receipts || [])];

            // Applica filtro pillole stato mobile (TUTTE / BOZZE / EMESSE / STORNATE)
            if (this._mobileRicevuteStato === 'bozza') {
                list = list.filter(r => r.stato === 'bozza' && !r.annullata);
            } else if (this._mobileRicevuteStato === 'emessa') {
                list = list.filter(r => r.stato !== 'bozza' && !r.annullata);
            } else if (this._mobileRicevuteStato === 'annullata') {
                list = list.filter(r => !!r.annullata);
            }

            // Ordina più recenti / numero più alto in alto
            list.sort((a, b) => {
                const dA = new Date(a.data).getTime() || 0;
                const dB = new Date(b.data).getTime() || 0;
                if (dB !== dA) return dB - dA;
                return (parseInt(b.numero, 10) || 0) - (parseInt(a.numero, 10) || 0);
            });

            if (list.length === 0) {
                container.innerHTML = `<div class="sc-empty">Nessuna ricevuta trovata con i filtri attuali.</div>`;
                return;
            }

            container.innerHTML = list.map(r => {
                const isCartacea = (r.cartacea === true || String(r.cartacea) === 'true');
                const isBozza = r.stato === 'bozza';
                const isAnnullata = Boolean(r.annullata);
                const isSalvata = Boolean(r.salvata_in_cartella);
                const isRateale = typeof app.isReceiptRateale === 'function' ? app.isReceiptRateale(r) : false;

                const s = (app.state?.soci || []).find(x => x.id == r.socio_id || String(x.id) === String(r.socio_id));
                const socioTel = (s ? (s.tel || s.telefono || s.cellulare) : r.tel) || '';
                const socioEmail = (s ? s.email : r.email) || '';
                const hasTel = Boolean(String(socioTel).trim());
                const hasEmail = Boolean(String(socioEmail).trim());

                const metodo = r.metodo_pagamento || r.pagamento || 'Contanti';
                const causale = r.pacchetto_nome
                    ? r.pacchetto_nome + (r.tess && parseFloat(r.tess) > 0 && !r.pacchetto_nome.includes('Tesseramento') ? ' + Tess.' : '')
                    : (r.tipo || 'Quota associativa');

                const numPadded = String(r.numero || 0).padStart(3, '0');
                const annoFmt = typeof app.formatAnno === 'function' ? app.formatAnno(r.anno) : (r.anno || '');
                const cardId = `rc-${r.id}`;

                let statusPill = `<span class="m-status-pill st-emessa">EMESSA</span>`;
                let cardCls = '';
                if (isAnnullata) {
                    statusPill = `<span class="m-status-pill st-annullata">STORNATA</span>`;
                    cardCls = 'is-annullata';
                } else if (isBozza) {
                    statusPill = `<span class="m-status-pill st-bozza">BOZZA</span>`;
                    cardCls = 'is-bozza';
                }

                let actionsHtml = '';
                if (isAnnullata) {
                    actionsHtml = `
                        <div class="m-card-actions-2">
                            <button type="button" class="m-btn-touch btn-soft" onclick="app.generatePDF('${esc(r.id)}')">
                                ${SVG.pdf}<span>PDF</span>
                            </button>
                            <button type="button" class="m-btn-touch btn-soft" onclick="app.printReceipt('${esc(r.id)}')">
                                🖨️ Stampa
                            </button>
                        </div>
                    `;
                } else if (isBozza) {
                    actionsHtml = `
                        <div class="m-card-actions-2">
                            <button type="button" class="m-btn-touch btn-soft" onclick="app.openEditRicevutaModal('${esc(r.id)}')">
                                MODIFICA
                            </button>
                            <button type="button" class="m-btn-touch btn-green" onclick="app.toggleRicevutaStato('${esc(r.id)}', event)">
                                EMETTI
                            </button>
                        </div>
                    `;
                } else {
                    const pdfNeedsSave = !isCartacea && !isSalvata;
                    actionsHtml = `
                        <div class="m-card-actions-3">
                            <button type="button" class="m-btn-touch btn-soft" onclick="app.generatePDF('${esc(r.id)}')">
                                ${SVG.pdf}<span>PDF${pdfNeedsSave ? ' •' : ''}</span>
                            </button>
                            <button type="button" class="m-btn-touch btn-wa-pill ${!hasTel ? 'is-disabled' : ''}" onclick="app.sendReceiptWhatsApp('${esc(r.id)}')" aria-label="Invia ricevuta via WhatsApp">
                                ${SVG.whatsapp}<span>WA</span>
                            </button>
                            <button type="button" class="m-btn-touch btn-danger-soft" onclick="app.annullaRicevuta('${esc(r.id)}')">
                                STORNA
                            </button>
                        </div>
                    `;
                }

                return `
                    <article class="m-card-v3 ${cardCls}" id="${cardId}">
                        <div class="m-card-head" onclick="app._toggleRicevutaCard('${cardId}')">
                            <div class="m-card-head-left">
                                <div class="m-card-kicker">
                                    <span>Ricevuta #${esc(numPadded)}/${esc(annoFmt)}</span>
                                    <span>· ${fmtShortDate(r.data)}</span>
                                </div>
                                <div class="m-card-title">${esc(r.socio_nome || '—')}</div>
                            </div>
                            ${statusPill}
                        </div>

                        <div class="m-rec-meta-row">
                            <div class="m-rec-causale">
                                ${esc(causale)}${isRateale ? ` · Rata ${r.rata || 1}/${r.rate_totali || 4}` : ''} · ${esc(metodo)}
                            </div>
                            <div class="m-rec-amount ${isAnnullata ? 'is-annullata' : ''}">€ ${fmtEuro(r.importo)}</div>
                        </div>

                        ${actionsHtml}

                        <div class="m-card-extra">
                            <div class="m-extra-row"><span>Data</span><strong>${esc(app.formatDate ? app.formatDate(r.data) : r.data)}${r.ora ? ' ' + esc(r.ora) : ''}</strong></div>
                            <div class="m-extra-row"><span>Metodo</span><strong>${esc(metodo)}</strong></div>
                            <div class="m-extra-row"><span>Registro</span><strong>${isCartacea ? 'Cartaceo' : 'Digitale'}</strong></div>
                            ${r.note ? `<div class="m-extra-row"><span>Note</span><strong style="font-style:italic;">${esc(r.note)}</strong></div>` : ''}
                            <div class="m-extra-actions">
                                <button type="button" class="m-extra-chip" onclick="app.printReceipt('${esc(r.id)}')">🖨️ Stampa A4</button>
                                ${hasEmail && !isAnnullata ? `<button type="button" class="m-extra-chip" onclick="app.sendReceiptEmail('${esc(r.id)}')">📧 Email</button>` : ''}
                                ${isBozza && !isAnnullata ? `<button type="button" class="m-extra-chip danger" onclick="app.annullaRicevuta('${esc(r.id)}')">🚫 Storna</button>` : ''}
                            </div>
                        </div>
                    </article>
                `;
            }).join('');
        },

        // ====================================================================
        // FILTER BAR GENERICA (Prima Nota, Compensi, Rimborsi)
        // ====================================================================
        _enhanceFilterBar(cfg) {
            const memberCard = document.querySelector('#main-content .member-card');
            if (!memberCard) return;

            document.body.classList.add('has-filter-bar');
            memberCard.classList.add('m-toolbar-enhanced');

            const origSearch = document.getElementById(cfg.searchId);
            const origSelect = cfg.selectId ? document.getElementById(cfg.selectId) : null;

            let chips = cfg.chips || [];
            if (cfg.chipsFromSelect && origSelect) {
                chips = Array.from(origSelect.options).slice(0, 8).map(opt => ({
                    value: opt.value,
                    label: (opt.text.replace(/^[^\w\s]+\s*/, '').trim() || opt.text).toUpperCase()
                }));
            }

            let bar = memberCard.querySelector('.m-filter-bar');
            if (!bar) {
                bar = document.createElement('div');
                bar.className = 'm-filter-bar';
                bar.innerHTML = `
                    <div class="m-filter-search-row">
                        <div class="m-search-wrap">
                            ${SVG.search}
                            <input type="search" class="m-search-input" placeholder="${esc(cfg.placeholder)}" value="${esc(origSearch ? origSearch.value : '')}">
                            <button type="button" class="m-search-clear ${origSearch && origSearch.value ? 'visible' : ''}" aria-label="Pulisci">✕</button>
                        </div>
                    </div>
                    ${chips.length > 0 ? `
                        <div class="m-chips-row">
                            ${chips.map(c => `<button type="button" class="m-chip ${c.cls || ''}" data-val="${esc(c.value)}">${esc(c.label)}</button>`).join('')}
                        </div>
                    ` : ''}
                `;
                memberCard.insertBefore(bar, memberCard.firstChild);

                const mSearch = bar.querySelector('.m-search-input');
                const mClear = bar.querySelector('.m-search-clear');

                mSearch.addEventListener('input', () => {
                    mClear.classList.toggle('visible', mSearch.value.length > 0);
                    if (origSearch) {
                        origSearch.value = mSearch.value;
                        origSearch.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                });

                mClear.addEventListener('click', () => {
                    mSearch.value = '';
                    mClear.classList.remove('visible');
                    if (origSearch) {
                        origSearch.value = '';
                        origSearch.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                    mSearch.focus();
                });

                bar.querySelectorAll('.m-chip[data-val]').forEach(chip => {
                    chip.addEventListener('click', () => {
                        if (!origSelect) return;
                        origSelect.value = chip.dataset.val;
                        origSelect.dispatchEvent(new Event('change', { bubbles: true }));
                        this._syncChipsActive(bar, origSelect);
                        this._updateFilterCountBadge(cfg);
                    });
                });
            }

            this._activeFilterCfg = cfg;
            this._activeFilterBar = bar;
            if (origSelect) this._syncChipsActive(bar, origSelect);
            this._updateFilterCountBadge(cfg);
        },

        _syncChipsActive(bar, origSelect) {
            const cur = String(origSelect.value);
            bar.querySelectorAll('.m-chip[data-val]').forEach(ch => {
                ch.classList.toggle('active', String(ch.dataset.val) === cur);
            });
        },

        _updateFilterCountBadge(cfg) {
            let count = 0;
            (cfg.extraControls || []).forEach(ctrl => {
                if (ctrl.type === 'select') {
                    const el = document.getElementById(ctrl.id);
                    if (el && el.selectedIndex > 0 && el.value !== 'all' && el.value !== 'ANNO_CORRENTE') count++;
                } else if (ctrl.type === 'dateRange') {
                    const s = document.getElementById(ctrl.startId)?.value;
                    const e = document.getElementById(ctrl.endId)?.value;
                    if (s || e) count++;
                } else if (ctrl.type === 'input') {
                    if (document.getElementById(ctrl.id)?.value) count++;
                }
            });
            const btn = document.getElementById('m-topbar-filtra-btn');
            const pill = document.getElementById('m-topbar-filter-count');
            if (btn) btn.classList.toggle('has-active', count > 0);
            if (pill) {
                pill.textContent = String(count);
                pill.style.display = count > 0 ? 'inline-flex' : 'none';
            }
        },

        openFilterSheet(cfg, bar) {
            const body = document.getElementById('m-filter-sheet-body');
            const title = document.getElementById('m-filter-sheet-title');
            if (!body) return;
            if (title) title.textContent = 'Filtri & Azioni';

            const fragments = [];
            (cfg.extraControls || []).forEach((ctrl, idx) => {
                if (ctrl.type === 'select') {
                    const orig = document.getElementById(ctrl.id);
                    if (!orig) return;
                    const optsHtml = Array.from(orig.options).map(o =>
                        `<option value="${esc(o.value)}" ${o.value === orig.value ? 'selected' : ''}>${esc(o.text)}</option>`
                    ).join('');
                    fragments.push(`
                        <div class="form-group">
                            <label>${esc(ctrl.label)}</label>
                            <select class="form-control m-proxy-select" data-target="${esc(ctrl.id)}">${optsHtml}</select>
                        </div>
                    `);
                } else if (ctrl.type === 'dateRange') {
                    const sVal = document.getElementById(ctrl.startId)?.value || '';
                    const eVal = document.getElementById(ctrl.endId)?.value || '';
                    fragments.push(`
                        <div class="form-group">
                            <label>Intervallo Date</label>
                            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                                <input type="date" class="form-control m-proxy-date" data-target="${esc(ctrl.startId)}" value="${esc(sVal)}">
                                <input type="date" class="form-control m-proxy-date" data-target="${esc(ctrl.endId)}" value="${esc(eVal)}">
                            </div>
                            <button type="button" class="btn btn-outline m-proxy-date-clear" data-idx="${idx}" style="margin-top:8px; width:100%; justify-content:center;">✕ Azzera Date</button>
                        </div>
                    `);
                } else if (ctrl.type === 'input') {
                    const val = document.getElementById(ctrl.id)?.value || '';
                    fragments.push(`
                        <div class="form-group">
                            <label>${esc(ctrl.label)}</label>
                            <input type="text" inputmode="decimal" class="form-control m-proxy-input" data-target="${esc(ctrl.id)}" value="${esc(val)}" placeholder="Es. 50.00">
                        </div>
                    `);
                } else if (ctrl.type === 'checkbox') {
                    const checked = !!document.getElementById(ctrl.id)?.checked;
                    fragments.push(`
                        <label style="display:flex; align-items:center; gap:10px; padding:12px; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:12px; margin-bottom:12px; cursor:pointer; min-height:48px;">
                            <input type="checkbox" class="m-proxy-check" data-target="${esc(ctrl.id)}" ${checked ? 'checked' : ''} style="width:20px; height:20px; accent-color:#2563EB;">
                            <span style="font-size:0.9rem; font-weight:700; color:#0F172A;">${esc(ctrl.label)}</span>
                        </label>
                    `);
                } else if (ctrl.type === 'button') {
                    fragments.push(`
                        <button type="button" class="btn btn-outline m-proxy-action" data-idx="${idx}" style="width:100%; justify-content:center; margin-bottom:8px;">${esc(ctrl.label)}</button>
                    `);
                }
            });

            body.innerHTML = fragments.join('') + `
                <button type="button" class="btn btn-primary" id="m-filter-sheet-done" style="width:100%; justify-content:center; margin-top:6px;">Applica e Chiudi</button>
            `;

            body.querySelectorAll('.m-proxy-select').forEach(sel => {
                sel.addEventListener('change', () => {
                    const target = document.getElementById(sel.dataset.target);
                    if (target) {
                        if (sel.dataset.target === 'socio-filter-status') {
                            this._mobileSociChip = sel.value;
                        }
                        target.value = sel.value;
                        target.dispatchEvent(new Event('change', { bubbles: true }));
                        if (bar && cfg.selectId === 'socio-filter-status') this._syncSociChips(bar);
                        else if (bar && cfg.selectId === sel.dataset.target) this._syncChipsActive(bar, target);
                        this._updateFilterCountBadge(cfg);
                    }
                });
            });

            body.querySelectorAll('.m-proxy-date').forEach(inp => {
                inp.addEventListener('change', () => {
                    const target = document.getElementById(inp.dataset.target);
                    if (target) {
                        target.value = inp.value;
                        target.dispatchEvent(new Event('change', { bubbles: true }));
                        this._updateFilterCountBadge(cfg);
                    }
                });
            });

            body.querySelectorAll('.m-proxy-date-clear').forEach(btn => {
                btn.addEventListener('click', () => {
                    const ctrl = cfg.extraControls[parseInt(btn.dataset.idx, 10)];
                    if (ctrl && typeof ctrl.clearFn === 'function') ctrl.clearFn();
                    body.querySelectorAll('.m-proxy-date').forEach(d => { d.value = ''; });
                    this._updateFilterCountBadge(cfg);
                });
            });

            body.querySelectorAll('.m-proxy-input').forEach(inp => {
                inp.addEventListener('input', () => {
                    const target = document.getElementById(inp.dataset.target);
                    if (target) {
                        target.value = inp.value;
                        target.dispatchEvent(new Event('input', { bubbles: true }));
                        this._updateFilterCountBadge(cfg);
                    }
                });
            });

            body.querySelectorAll('.m-proxy-check').forEach(chk => {
                chk.addEventListener('change', () => {
                    const target = document.getElementById(chk.dataset.target);
                    if (target) {
                        target.checked = chk.checked;
                        target.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                });
            });

            body.querySelectorAll('.m-proxy-action').forEach(btn => {
                btn.addEventListener('click', () => {
                    const ctrl = cfg.extraControls[parseInt(btn.dataset.idx, 10)];
                    this.closeSheets();
                    if (ctrl && typeof ctrl.onclick === 'function') ctrl.onclick();
                });
            });

            document.getElementById('m-filter-sheet-done').addEventListener('click', () => this.closeSheets());
            this._openSheet('filter');
        },

        // ====================================================================
        // MOBILE CARDS MODULI SECONDARI (Istruttori, Compensi, Rimborsi, Magazzino)
        // ====================================================================
        _convertKpiGridToScroll() {
            document.querySelectorAll('#main-content .glass-card > div[style*="grid-template-columns"]').forEach(grid => {
                grid.classList.add('m-kpi-scroll-grid');
            });
        },

        _renderIstruttoriCards() {
            const table = document.getElementById('istruttori-table');
            if (!table) return;
            const tableWrap = table.closest('.table-container');
            if (!tableWrap) return;
            tableWrap.classList.add('m-cards-replaced-table');

            let container = document.getElementById('mobile-istruttori-cards');
            if (!container) {
                container = document.createElement('div');
                container.id = 'mobile-istruttori-cards';
                container.style.cssText = 'display:flex; flex-direction:column; gap:12px;';
                tableWrap.parentNode.insertBefore(container, tableWrap.nextSibling);
            }

            const list = typeof app.getSortedIstruttori === 'function' ? app.getSortedIstruttori() : (app.state?.istruttori || []);
            if (list.length === 0) {
                container.innerHTML = `<div class="sc-empty">Nessun istruttore registrato. Premi <strong>+</strong> per iniziare.</div>`;
                return;
            }

            container.innerHTML = list.map(i => {
                const initial = ((i.nome || '?')[0]).toUpperCase();
                const corsi = (app.state?.corsi || []).filter(c => c.istruttore_id == i.id);
                const cardId = `m-ist-${i.id}`;
                return `
                    <div class="socio-card m-entity-card" id="${cardId}">
                        <div class="sc-header" onclick="document.getElementById('${cardId}').classList.toggle('sc-open')">
                            <div class="sc-avatar">${esc(initial)}</div>
                            <div class="sc-main-info">
                                <div class="sc-name">${esc(i.nome)}</div>
                                <div class="sc-subtitle">${esc((i.discipline || []).join(', ') || 'Nessuna disciplina')}</div>
                            </div>
                            <div class="sc-badge-wrap">
                                <span style="font-size:0.78rem; font-weight:800; color:#16A34A;">${i.compenso_mensile ? '€ ' + fmtEuroShort(i.compenso_mensile) + '/m' : (i.ore_settimanali ? i.ore_settimanali + 'h/s' : '')}</span>
                            </div>
                            <span class="sc-chevron">▼</span>
                        </div>
                        <div class="sc-details">
                            ${i.tel ? `<div class="sc-detail-row"><span class="sc-detail-icon">📞</span><span class="sc-detail-label">Telefono</span><span class="sc-detail-value"><a href="tel:${esc(i.tel)}">${esc(i.tel)}</a></span></div>` : ''}
                            ${i.email ? `<div class="sc-detail-row"><span class="sc-detail-icon">✉️</span><span class="sc-detail-label">Email</span><span class="sc-detail-value"><a href="mailto:${esc(i.email)}">${esc(i.email)}</a></span></div>` : ''}
                            <div class="sc-detail-row"><span class="sc-detail-icon">⏱️</span><span class="sc-detail-label">Monte Ore</span><span class="sc-detail-value">${i.ore_settimanali ? esc(i.ore_settimanali) + ' ore/settimana' : '—'} (${corsi.length} turni)</span></div>
                            <div class="sc-detail-divider"></div>
                            <div class="sc-actions">
                                <button type="button" class="sc-action-btn primary" onclick="app.openAssegnaOrariModal(${i.id})">📅 Orari</button>
                                <button type="button" class="sc-action-btn success" onclick="app.openCompensoIstruttoreModal(${i.id})">📄 Compenso</button>
                                <button type="button" class="sc-action-btn" onclick="app.openEditIstruttoreModal(${i.id})">✏️ Modifica</button>
                                <button type="button" class="sc-action-btn danger" onclick="app.deleteIstruttore(${i.id})">🗑️</button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        },

        _renderCompensiCards() {
            const tbody = document.getElementById('compensi-tbody');
            if (!tbody) return;
            const tableWrap = tbody.closest('.table-container');
            if (!tableWrap) return;
            tableWrap.classList.add('m-cards-replaced-table');

            let container = document.getElementById('mobile-compensi-cards');
            if (!container) {
                container = document.createElement('div');
                container.id = 'mobile-compensi-cards';
                container.style.cssText = 'display:flex; flex-direction:column; gap:12px;';
                tableWrap.parentNode.insertBefore(container, tableWrap.nextSibling);
            }

            const list = typeof app.getFilteredCompensi === 'function' ? app.getFilteredCompensi() : [];
            if (list.length === 0) {
                container.innerHTML = `<div class="sc-empty">Nessuna ricevuta compenso trovata.</div>`;
                return;
            }

            const sorted = [...list].sort((a, b) => (new Date(b.data).getTime() || 0) - (new Date(a.data).getTime() || 0));
            container.innerHTML = sorted.map(r => {
                const instr = (app.state?.istruttori || []).find(i => i.id == r.istruttore_id);
                const nome = (instr ? instr.nome : (r.socio_nome || '—')).replace('ISTRUTTORE: ', '');
                const sYear = app.getRecordSportsYear(r);
                const numFmt = `C${String(r.numero).padStart(3, '0')}/${app.formatAnno(sYear)}`;
                const isAnn = !!r.annullata;
                const isBozza = r.stato === 'bozza';
                const cardId = `m-comp-${r.id}`;
                const statusPill = isAnn
                    ? `<span class="m-status-pill st-annullata">ANNULLATA</span>`
                    : (isBozza ? `<span class="m-status-pill st-bozza">BOZZA</span>` : `<span class="m-status-pill st-emessa">EMESSA</span>`);

                return `
                    <article class="m-card-v3 ${isAnn ? 'is-annullata' : (isBozza ? 'is-bozza' : '')}" id="${cardId}">
                        <div class="m-card-head" onclick="document.getElementById('${cardId}').classList.toggle('sc-open')">
                            <div class="m-card-head-left">
                                <div class="m-card-kicker"><span>${esc(numFmt)}</span><span>· ${fmtShortDate(r.data)}</span></div>
                                <div class="m-card-title">${esc(nome)}</div>
                            </div>
                            ${statusPill}
                        </div>
                        <div class="m-rec-meta-row">
                            <div class="m-rec-causale">${esc(r.prestazione || 'Attività sportiva')} · ${esc(r.pagamento || 'Bonifico')}</div>
                            <div class="m-rec-amount ${isAnn ? 'is-annullata' : ''}">€ ${fmtEuro(r.importo)}</div>
                        </div>
                        <div class="m-card-actions-2">
                            <button type="button" class="m-btn-touch btn-soft" onclick="app.printCompensoReceipt('${esc(r.id)}')">🖨️ STAMPA</button>
                            ${isBozza && !isAnn
                                ? `<button type="button" class="m-btn-touch btn-green" onclick="app.toggleCompensoStato('${esc(r.id)}', event)">EMETTI</button>`
                                : (!isAnn ? `<button type="button" class="m-btn-touch btn-danger-soft" onclick="app.annullaCompensoReceipt('${esc(r.id)}')">STORNA</button>` : '<span></span>')
                            }
                        </div>
                    </article>
                `;
            }).join('');
        },

        _renderRimborsiCards() {
            const tbody = document.getElementById('rimborsi-tbody');
            if (!tbody) return;
            const tableWrap = tbody.closest('.table-container');
            if (!tableWrap) return;
            tableWrap.classList.add('m-cards-replaced-table');

            let container = document.getElementById('mobile-rimborsi-cards');
            if (!container) {
                container = document.createElement('div');
                container.id = 'mobile-rimborsi-cards';
                container.style.cssText = 'display:flex; flex-direction:column; gap:12px;';
                tableWrap.parentNode.insertBefore(container, tableWrap.nextSibling);
            }

            const list = typeof app.getFilteredRimborsi === 'function' ? app.getFilteredRimborsi() : [];
            if (list.length === 0) {
                container.innerHTML = `<div class="sc-empty">Nessun rimborso trovato con i filtri attuali.</div>`;
                return;
            }

            const sorted = [...list].sort((a, b) => (new Date(b.data).getTime() || 0) - (new Date(a.data).getTime() || 0));
            container.innerHTML = sorted.map(r => {
                const isAnn = !!r.annullato;
                const isPag = !!r.pagato && !isAnn;
                const isBozza = r.stato === 'bozza';
                const voci = (r.voci && r.voci.length > 0) ? r.voci : [{ tipo: 'Altro', desc: r.descrizione || 'Spesa sostenuta', importo: r.importo || 0 }];
                const cardId = `m-rimb-${r.id}`;
                const statusPill = isAnn
                    ? `<span class="m-status-pill st-annullata">STORNATO</span>`
                    : (isPag ? `<span class="m-status-pill st-emessa">PAGATO</span>` : `<span class="m-status-pill st-bozza">DA PAGARE</span>`);

                return `
                    <article class="m-card-v3 ${isAnn ? 'is-annullata' : (!isPag ? 'is-bozza' : '')}" id="${cardId}">
                        <div class="m-card-head" onclick="document.getElementById('${cardId}').classList.toggle('sc-open')">
                            <div class="m-card-head-left">
                                <div class="m-card-kicker"><span>${fmtShortDate(r.data)}</span><span>· ${voci.length} ${voci.length === 1 ? 'voce' : 'voci'}</span></div>
                                <div class="m-card-title">${esc(r.richiedente || '—')}</div>
                            </div>
                            ${statusPill}
                        </div>
                        <div class="m-rec-meta-row">
                            <div class="m-rec-causale">${esc(voci[0]?.desc || voci[0]?.tipo || 'Rimborso spese')}</div>
                            <div class="m-rec-amount ${isAnn ? 'is-annullata' : ''}">€ ${fmtEuro(r.importo)}</div>
                        </div>
                        <div class="m-card-actions-2">
                            <button type="button" class="m-btn-touch btn-soft" onclick="app.stampaModuloRimborso('${esc(r.id)}', true)">🖨️ MODULO</button>
                            ${!isAnn && !isPag
                                ? `<button type="button" class="m-btn-touch btn-green" onclick="app.segnaRimborsoPagato('${esc(r.id)}')">SEGNA PAGATO</button>`
                                : (!isAnn ? `<button type="button" class="m-btn-touch btn-danger-soft" onclick="app.annullaRimborso('${esc(r.id)}')">STORNA</button>` : '<span></span>')
                            }
                        </div>
                        <div class="m-card-extra">
                            ${voci.map(v => `<div class="m-extra-row"><span>${esc(v.tipo || 'Voce')}</span><strong>${esc(v.desc || '')} (€ ${fmtEuro(v.importo)})</strong></div>`).join('')}
                            <div class="m-extra-actions">
                                ${isBozza && !isAnn ? `<button type="button" class="m-extra-chip" onclick="app.toggleRimborsoStato('${esc(r.id)}', event)">🟢 Emetti</button>` : ''}
                                ${(isBozza || app.state?.debugMode) && !isAnn ? `<button type="button" class="m-extra-chip" onclick="app.openEditRimborsoModal('${esc(r.id)}')">✏️ Modifica</button>` : ''}
                            </div>
                        </div>
                    </article>
                `;
            }).join('');
        },

        _renderMagazzinoCards() {
            const table = document.querySelector('#main-content table.data-table');
            if (!table) return;
            const glassCard = table.closest('.glass-card');
            if (!glassCard) return;
            table.classList.add('m-cards-replaced-table');

            let container = document.getElementById('mobile-magazzino-cards');
            if (!container) {
                container = document.createElement('div');
                container.id = 'mobile-magazzino-cards';
                container.style.cssText = 'display:flex; flex-direction:column; gap:10px; padding:6px;';
                glassCard.appendChild(container);
            }

            const items = app.state?.magazzino || [];
            if (items.length === 0) {
                container.innerHTML = `<div class="sc-empty">Nessun articolo in magazzino.</div>`;
                return;
            }

            container.innerHTML = items.map(m => {
                const isLow = m.quantita <= m.scorta_minima;
                return `
                    <div class="m-card-v3 ${isLow ? 'is-expired' : ''}" style="flex-direction:row; align-items:center; justify-content:space-between; gap:10px; padding:14px;">
                        <div style="min-width:0; flex:1;">
                            <div style="font-weight:800; font-size:0.98rem; color:${isLow ? '#DC2626' : '#0F172A'};">${esc(m.nome)}</div>
                            <div style="font-size:0.78rem; color:#64748B; margin-top:2px;">
                                Scorta min: ${m.scorta_minima} ${isLow ? '· <strong style="color:#DC2626;">In esaurimento</strong>' : ''}
                            </div>
                        </div>
                        <div class="m-qty-stepper">
                            <button type="button" class="m-qty-btn" onclick="app.updateMagazzinoQty(${m.id}, -1)" aria-label="Diminuisci">−</button>
                            <span class="m-qty-val">${m.quantita}</span>
                            <button type="button" class="m-qty-btn" onclick="app.updateMagazzinoQty(${m.id}, 1)" aria-label="Aumenta">+</button>
                        </div>
                    </div>
                `;
            }).join('');
        },

        // ====================================================================
        // QUICK ACTION SHEET & POST-IT SHEET
        // ====================================================================
        openQuickActionSheet() {
            const title = document.getElementById('m-quick-sheet-title');
            const body = document.getElementById('m-quick-sheet-body');
            if (!body) return;
            if (title) title.textContent = 'Azioni Rapide';

            body.innerHTML = `
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
                    <button type="button" class="m-btn-touch btn-blue" style="min-height:52px;" onclick="MobileUX.closeSheets(); app.openAddRicevutaModal();">+ RICEVUTA</button>
                    <button type="button" class="m-btn-touch btn-green" style="min-height:52px;" onclick="MobileUX.closeSheets(); app.openAddSocioModal();">+ NUOVO SOCIO</button>
                    <button type="button" class="m-btn-touch btn-soft" style="min-height:48px;" onclick="MobileUX.closeSheets(); app.showPrimaNotaForm();">+ MOVIMENTO</button>
                    <button type="button" class="m-btn-touch btn-soft" style="min-height:48px;" onclick="MobileUX.closeSheets(); app.openRimborsoModal();">+ RIMBORSO</button>
                </div>
                <button type="button" class="btn btn-outline" style="width:100%; justify-content:center; margin-bottom:8px;" onclick="MobileUX.closeSheets(); MobileUX.openPostitSheet();">📌 Gestisci Note Post-it</button>
                <button type="button" class="btn btn-outline" style="width:100%; justify-content:center;" onclick="MobileUX.closeSheets(); app.cloudSync.syncNow();">☁️ Sincronizza Google Drive</button>
            `;
            this._openSheet('quick');
        },

        openPostitSheet() {
            const title = document.getElementById('m-quick-sheet-title');
            const body = document.getElementById('m-quick-sheet-body');
            if (!body) return;
            if (title) title.textContent = '📌 Note Rapide (Post-it)';
            this._renderPostitSheetBody();
            this._openSheet('postit');
        },

        _renderPostitSheetBody() {
            const body = document.getElementById('m-quick-sheet-body');
            if (!body || typeof app === 'undefined') return;
            const list = (app.state?.postit || []).filter(p => !p.nascosto);

            body.innerHTML = `
                <button type="button" class="btn btn-primary" style="width:100%; justify-content:center; margin-bottom:12px;" onclick="app.nuovoPostit(); MobileUX._renderPostitSheetBody();">
                    + Nuovo Post-it
                </button>
                ${list.length === 0 ? `<div class="sc-empty">Nessuna nota attiva.</div>` : list.map(p => `
                    <div style="background:#FEFCE8; border:1px solid #FDE047; border-radius:14px; padding:12px; margin-bottom:10px;">
                        <textarea class="form-control" rows="2" placeholder="Scrivi nota..." style="background:#FFFFFF !important; color:#0F172A !important; margin-bottom:8px; ${p.fatto ? 'text-decoration:line-through; opacity:0.6;' : ''}" oninput="app.updatePostitText('${esc(p.id)}', this.value)">${esc(p.testo || '')}</textarea>
                        <div style="display:flex; justify-content:flex-end; gap:8px;">
                            <button type="button" class="m-extra-chip" onclick="app.togglePostitFatto('${esc(p.id)}'); MobileUX._renderPostitSheetBody();">${p.fatto ? '↩️ Da fare' : '☑️ Fatto'}</button>
                            <button type="button" class="m-extra-chip danger" onclick="app.deletePostit('${esc(p.id)}'); MobileUX._renderPostitSheetBody();">🗑️ Elimina</button>
                        </div>
                    </div>
                `).join('')}
            `;
        },

        _openSheet(mode) {
            this._sheetMode = mode;
            const prefix = mode === 'filter' ? 'mobile-filter-sheet' : 'mobile-quick-sheet';
            const sheet = document.getElementById(prefix);
            const backdrop = document.getElementById(prefix + '-backdrop');
            if (backdrop) backdrop.classList.add('open');
            if (sheet) sheet.classList.add('open');
            this._pushOverlayState('sheet');
            this._syncFabVisibility();
        },

        closeSheets(skipPop = false) {
            if (!this._sheetMode) return;
            ['mobile-filter-sheet', 'mobile-quick-sheet'].forEach(id => {
                document.getElementById(id)?.classList.remove('open');
                document.getElementById(id + '-backdrop')?.classList.remove('open');
            });
            this._sheetMode = null;
            if (!skipPop) this._popOverlayStateIfTop('sheet');
            this._syncFabVisibility();
        },

        // ====================================================================
        // ROLLBACK TOGGLE UI (Drawer + Impostazioni)
        // ====================================================================
        _injectDrawerRollbackRow() {
            const body = document.querySelector('#mobile-nav-drawer .mnd-body');
            if (!body || document.getElementById('mnd-rollback-wrap')) return;
            const wrap = document.createElement('div');
            wrap.id = 'mnd-rollback-wrap';
            wrap.innerHTML = `
                <div class="mnd-divider"></div>
                <div class="mnd-section-label">Interfaccia Mobile</div>
                <div class="mnd-action-row">
                    <button type="button" class="mnd-action-btn" id="mnd-toggle-v2-btn" onclick="mobileBottomNav.closeMenu(); MobileUX.toggleEnabled();">
                        ↩️ Torna a Mobile Classico
                    </button>
                </div>
            `;
            body.appendChild(wrap);
            this._syncDrawerToggleRow();
        },

        _syncDrawerToggleRow() {
            const btn = document.getElementById('mnd-toggle-v2-btn');
            if (!btn) return;
            btn.textContent = this.isEnabled()
                ? '↩️ Torna a Interfaccia Mobile Classica'
                : '✨ Attiva Interfaccia Touch-First';
        },

        _injectSettingsRollbackCard() {
            const grid = document.querySelector('#main-content .page-content > div[style*="grid-template-columns"]');
            if (!grid || document.getElementById('m-settings-v2-card')) return;
            const card = document.createElement('div');
            card.id = 'm-settings-v2-card';
            card.className = 'glass-card';
            card.style.cssText = 'border-left: 4px solid #2563EB; grid-column: 1 / -1;';
            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                    <div>
                        <h3 style="margin:0 0 4px 0;">📱 Interfaccia Mobile Touch-First</h3>
                        <p style="margin:0; font-size:0.84rem; color:#64748B;">Puoi attivare o disattivare in qualsiasi momento il layout mobile a card touch-first con barra inferiore e filtri a pillola.</p>
                    </div>
                    <button type="button" class="btn ${this.isEnabled() ? 'btn-outline' : 'btn-primary'}" onclick="MobileUX.toggleEnabled()">
                        ${this.isEnabled() ? '↩️ Ripristina Mobile Classico' : '✨ Attiva Touch-First'}
                    </button>
                </div>
            `;
            grid.insertBefore(card, grid.firstChild);
        },

        // ====================================================================
        // INPUT ERGONOMICS, SCROLL FAB & BACK BUTTON
        // ====================================================================
        _enhanceInputs(root) {
            if (!root) return;
            root.querySelectorAll('input').forEach(inp => {
                if (inp.dataset.mEnhanced) return;
                inp.dataset.mEnhanced = '1';
                const step = inp.getAttribute('step') || '';
                const name = (inp.name || inp.id || '').toLowerCase();
                if (inp.type === 'number' && (step.includes('.') || name.includes('importo') || name.includes('commiss'))) {
                    inp.setAttribute('inputmode', 'decimal');
                } else if (inp.type === 'number') {
                    inp.setAttribute('inputmode', 'numeric');
                } else if (inp.type === 'tel' || name.includes('tel')) {
                    inp.setAttribute('inputmode', 'tel');
                }
            });
        },

        _setupScrollListeners() {
            const main = document.getElementById('main-content');
            if (!main) return;
            main.addEventListener('scroll', (e) => {
                if (!this.isEnabled() || !this.isMobileViewport()) return;
                const tgt = e.target;
                if (tgt !== main && !tgt.classList?.contains('page-content')) return;
                const fab = document.getElementById('mobile-fab');
                if (!fab || !document.body.classList.contains('has-mobile-fab')) return;
                const cur = tgt.scrollTop;
                if (cur > this._lastScrollY + 28 && cur > 100) {
                    fab.classList.add('fab-hidden');
                } else if (cur < this._lastScrollY - 12 || cur <= 40) {
                    this._syncFabVisibility();
                }
                this._lastScrollY = cur;
            }, { passive: true, capture: true });
        },

        _pushOverlayState(kind) {
            try {
                if (!history.state || history.state.mobileOverlay !== kind) {
                    history.pushState({ mobileOverlay: kind }, '');
                }
            } catch (e) {}
        },

        _popOverlayStateIfTop(kind) {
            if (this._popstateGuard) return;
            try {
                if (history.state && history.state.mobileOverlay === kind) {
                    this._popstateGuard = true;
                    history.back();
                    setTimeout(() => { this._popstateGuard = false; }, 60);
                }
            } catch (e) {}
        },

        _setupPopstate() {
            window.addEventListener('popstate', () => {
                if (!this.isEnabled() || !this.isMobileViewport() || this._popstateGuard) return;
                this._popstateGuard = true;
                try {
                    if (this._sheetMode) {
                        this.closeSheets(true);
                    } else if (document.getElementById('modal-overlay')?.style.display === 'flex') {
                        app.closeModal();
                    } else if (document.getElementById('mobile-nav-drawer')?.classList.contains('open')) {
                        mobileBottomNav.closeMenu();
                    }
                } finally {
                    setTimeout(() => { this._popstateGuard = false; }, 60);
                }
            });
        },

        _setupModalSwipe() {
            const modal = document.getElementById('modal-content');
            if (!modal) return;
            let startY = 0, startTime = 0, canSwipe = false;
            modal.addEventListener('touchstart', (e) => {
                if (!this.isEnabled() || !this.isMobileViewport()) return;
                canSwipe = modal.scrollTop <= 2;
                startY = e.touches[0].clientY;
                startTime = Date.now();
            }, { passive: true });
            modal.addEventListener('touchend', (e) => {
                if (!canSwipe || !this.isEnabled() || !this.isMobileViewport()) return;
                const dy = e.changedTouches[0].clientY - startY;
                const dt = Date.now() - startTime;
                if (dy > 90 && dt < 380 && typeof app !== 'undefined') {
                    app.closeModal();
                }
            }, { passive: true });
        }
    };

    window.MobileUX = MobileUX;

    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => MobileUX.init(), 280);
    });
})();
