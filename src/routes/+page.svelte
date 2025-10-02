<script lang="ts">
    import { slide, scale, fade, fly } from "svelte/transition";
    interface DownloadItem {
        name: string;
        fileUrl: string;
        extension: string;
        description?: string;
        version?: string;
        warning?: string;
        isStable?: boolean;
        webAlternatives?: Array<{ name: string; url: string }>;
    }

    const downloads: DownloadItem[] = [
        {
            name: "TournamentAssistant Plugin v1.40.8",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.40.8.dll",
            extension: "dll",
            description: "The 1.40.8 plugin for TournamentAssistant.",
            version: "TA Rewrite",
            warning: "Warning, this is still a beta version and not stable",
            isStable: false
        },
        {
            name: "TournamentAssistant Plugin v1.39.1",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.39.1.dll",
            extension: "dll",
            description: "The 1.39.1 plugin for TournamentAssistant.",
            version: "TA Rewrite",
            // warning: "Warning, this is still a beta version and not stable",
            isStable: true
        },
        {
            name: "TournamentAssistant Plugin v1.34.2",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.34.2.dll",
            extension: "dll",
            description: "The 1.34.2 plugin for TournamentAssistant.",
            version: "TA Rewrite",
            isStable: true
        },
        {
            name: "TournamentAssistant Plugin v1.29.1",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.29.1.dll",
            extension: "dll",
            description: "The 1.29.1 plugin for TournamentAssistant.",
            version: "TA Rewrite",
            isStable: true
        },
        {
            name: "TournamentAssistant User Interface (TAUI)",
            fileUrl: "https://tournamentassistant.net/downloads/taui.exe",
            extension: "exe",
            description: "This is what is often referred to as 'coordinator panel' etc. Graphical interface for coordination and tournament management.",
            version: "TA Rewrite UI",
            isStable: true,
            webAlternatives: [
                { name: "tournamentassistant.net", url: "https://tournamentassistant.net" },
                { name: "staging.taui.shyyluna.dev", url: "https://staging.taui.shyyluna.dev" }
            ]
        }
    ];

    let showWarningDialog = false;
    let currentDownload: DownloadItem | null = null;
    let showWebAlternatives = false;
    let isDarkMode = true;

    const toggleTheme = () => {
        isDarkMode = !isDarkMode;
    };

    const initiateDownload = (download: DownloadItem) => {
        currentDownload = download;
        
        if (download.webAlternatives) {
            showWebAlternatives = true;
        } else if (download.warning) {
            showWarningDialog = true;
        } else {
            executeDownload(download);
        }
    };

    const executeDownload = (download: DownloadItem) => {
        const link = document.createElement('a');
        link.href = download.fileUrl;
        link.setAttribute('download', download.name);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        closeDialogs();
    };

    const closeDialogs = () => {
        showWarningDialog = false;
        showWebAlternatives = false;
        currentDownload = null;
    };

    const proceedWithDownload = () => {
        if (currentDownload) {
            executeDownload(currentDownload);
        }
    };
</script>

<svelte:head>
    <title>TA Downloads</title>
</svelte:head>

<div class="page" class:dark={isDarkMode}>
    <div class="discord-banner">
        <i class="pi pi-discord"></i>
        <span>Join our community on Discord:</span>
        <a href="https://discord.gg/HQaJhnR3XM" target="_blank" rel="noopener noreferrer" class="discord-link">
            discord.gg/HQaJhnR3XM
            <i class="pi pi-external-link"></i>
        </a>
        <button class="theme-toggle" on:click={toggleTheme} aria-label="Toggle theme">
            <i class="pi {isDarkMode ? 'pi-sun' : 'pi-moon'}"></i>
        </button>
    </div>

    <div class="header">
        <h1>TournamentAssistant Downloads</h1>
        <p>Download the latest versions of TournamentAssistant mods</p>
    </div>

    <div class="downloads-container">
        {#each downloads as download}
            <div class="download-card">
                <div class="card-header">
                    <div class="icon-wrapper">
                        {#if download.extension === "exe"}
                            <i class="pi pi-desktop exe-icon"></i>
                        {:else if download.extension === "dll"}
                            <i class="pi pi-box dll-icon"></i>
                        {:else}
                            <i class="pi pi-file"></i>
                        {/if}
                    </div>
                    <div class="title-section">
                        <h2>{download.name}</h2>
                        <div class="badges">
                            {#if download.version}
                                <span class="badge version-badge">
                                    <i class="pi pi-tag"></i>
                                    {download.version}
                                </span>
                            {/if}
                            <span class="badge file-badge">
                                <i class="pi pi-file"></i>
                                {download.extension.toUpperCase()}
                            </span>
                            {#if download.isStable === false}
                                <span class="badge beta-badge">
                                    <i class="pi pi-exclamation-triangle"></i>
                                    BETA
                                </span>
                            {/if}
                        </div>
                    </div>
                </div>
                
                {#if download.description}
                    <p class="description">{download.description}</p>
                {/if}

                <button class="download-button" on:click={() => initiateDownload(download)}>
                    <i class="pi pi-download"></i>
                    Download
                </button>
            </div>
        {/each}
    </div>

    {#if showWarningDialog && currentDownload}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div class="dialog-overlay" on:click={closeDialogs} transition:fade>
            <div class="dialog warning-dialog" on:click={(e) => e.stopPropagation()} transition:scale>
                <div class="dialog-header">
                    <div class="dialog-title">
                        <i class="pi pi-exclamation-triangle warning-icon"></i>
                        <h3>Warning</h3>
                    </div>
                    <!-- svelte-ignore a11y_consider_explicit_label -->
                    <button class="icon-button" on:click={closeDialogs}>
                        <i class="pi pi-times"></i>
                    </button>
                </div>
                <div class="dialog-content">
                    <p>{currentDownload.warning}</p>
                </div>
                <div class="dialog-footer">
                    <button class="button button-secondary" on:click={closeDialogs}>
                        Cancel
                    </button>
                    <button class="button button-primary" on:click={proceedWithDownload}>
                        Download Anyway
                    </button>
                </div>
            </div>
        </div>
    {/if}

    <!-- svelte-ignore a11y_click_events_have_key_events -->
    {#if showWebAlternatives && currentDownload && currentDownload.webAlternatives}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <!-- svelte-ignore unknown_code -->
        <div class="dialog-overlay" on:click={closeDialogs} transition:fade>
            <!-- svelte-ignore a11y_click_events_have_key_e vents -->
            <div class="dialog alternatives-dialog" on:click={(e) => e.stopPropagation()} transition:scale>
                <div class="dialog-header">
                    <div class="dialog-title">
                        <i class="pi pi-info-circle info-icon"></i>
                        <h3>Web Alternatives Available</h3>
                    </div>
                    <!-- svelte-ignore a11y_consider_explicit_label -->
                    <button class="icon-button" on:click={closeDialogs}>
                        <i class="pi pi-times"></i>
                    </button>
                </div>
                <div class="dialog-content">
                    <p class="alternatives-intro">You may also use these web-based alternatives to access this UI:</p>
                    
                    {#each currentDownload.webAlternatives as alternative}
                        <div class="info-box">
                            <i class="pi pi-globe"></i>
                            <div class="info-content">
                                <a href={alternative.url} target="_blank" rel="noopener noreferrer" class="alternative-link">
                                    {alternative.name}
                                    <i class="pi pi-external-link"></i>
                                </a>
                            </div>
                        </div>
                    {/each}

                    <div class="divider">
                        <span>or</span>
                    </div>

                    <p class="download-option">Download the desktop application:</p>
                </div>
                <div class="dialog-footer">
                    <button class="button button-secondary" on:click={closeDialogs}>
                        Cancel
                    </button>
                    <button class="button button-primary" on:click={proceedWithDownload}>
                        <i class="pi pi-download"></i>
                        Download Desktop App
                    </button>
                </div>
            </div>
        </div>
    {/if}
</div>

<style>
    :root {
        --primary-color: #3B82F6;
        --primary-hover: #2563EB;
        --border-radius: 6px;
        --border-radius-lg: 8px;
        --transition: 0.2s ease;
    }

    /* Light mode colors */
    :root {
        --surface-0: #ffffff;
        --surface-50: #fafafa;
        --surface-100: #f5f5f5;
        --surface-200: #eeeeee;
        --surface-300: #e0e0e0;
        --surface-border: #dee2e6;
        --text-primary: #212529;
        --text-secondary: #6c757d;
        --text-tertiary: #adb5bd;
        --warning-color: #f59e0b;
        --warning-light: #fef3c7;
        --warning-dark: #78350f;
        --success-color: #10b981;
        --info-color: #3B82F6;
        --info-light: #dbeafe;
        --info-dark: #1e40af;
        --shadow-1: 0 1px 3px rgba(0, 0, 0, 0.1);
        --shadow-2: 0 4px 6px rgba(0, 0, 0, 0.1);
        --shadow-3: 0 10px 15px rgba(0, 0, 0, 0.1);
    }

    /* Dark mode colors */
    .page.dark {
        --surface-0: #1e1e1e;
        --surface-50: #121212;
        --surface-100: #2a2a2a;
        --surface-200: #3a3a3a;
        --surface-300: #4a4a4a;
        --surface-border: #3f3f46;
        --text-primary: #f5f5f5;
        --text-secondary: #a1a1aa;
        --text-tertiary: #71717a;
        --warning-color: #fbbf24;
        --warning-light: #422006;
        --warning-dark: #fde68a;
        --success-color: #34d399;
        --info-color: #60a5fa;
        --info-light: #1e3a8a;
        --info-dark: #93c5fd;
        --shadow-1: 0 1px 3px rgba(0, 0, 0, 0.3);
        --shadow-2: 0 4px 6px rgba(0, 0, 0, 0.3);
        --shadow-3: 0 10px 15px rgba(0, 0, 0, 0.4);
    }

    * {
        box-sizing: border-box;
    }

    .page {
        min-height: 100vh;
        background: var(--surface-50);
        padding: 0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        transition: background var(--transition), color var(--transition);
    }

    .discord-banner {
        background: #5865F2;
        color: white;
        padding: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        font-size: 0.95rem;
        box-shadow: var(--shadow-1);
        flex-wrap: wrap;
    }

    .discord-banner i.pi-discord {
        font-size: 1.5rem;
    }

    .discord-link {
        color: white;
        text-decoration: none;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.35rem 0.75rem;
        background: rgba(255, 255, 255, 0.15);
        border-radius: var(--border-radius);
        transition: background var(--transition);
    }

    .discord-link:hover {
        background: rgba(255, 255, 255, 0.25);
    }

    .theme-toggle {
        margin-left: auto;
        background: rgba(255, 255, 255, 0.15);
        border: none;
        color: white;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: var(--border-radius);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background var(--transition);
    }

    .theme-toggle:hover {
        background: rgba(255, 255, 255, 0.25);
    }

    .theme-toggle i {
        font-size: 1.25rem;
    }

    .header {
        text-align: center;
        padding: 3rem 1rem 2rem;
        max-width: 900px;
        margin: 0 auto;
    }

    .header h1 {
        color: var(--text-primary);
        font-size: 2.5rem;
        font-weight: 600;
        margin: 0 0 0.5rem;
    }

    .header p {
        color: var(--text-secondary);
        font-size: 1.125rem;
        margin: 0;
    }

    .downloads-container {
        max-width: 900px;
        margin: 0 auto;
        padding: 0 1rem 4rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .download-card {
        background: var(--surface-0);
        border: 1px solid var(--surface-border);
        border-radius: var(--border-radius-lg);
        padding: 1.5rem;
        box-shadow: var(--shadow-1);
        transition: box-shadow var(--transition), background var(--transition), border-color var(--transition);
    }

    .download-card:hover {
        box-shadow: var(--shadow-2);
    }

    .card-header {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        margin-bottom: 1rem;
    }

    .icon-wrapper {
        width: 3rem;
        height: 3rem;
        background: var(--surface-100);
        border-radius: var(--border-radius);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: background var(--transition);
    }

    .icon-wrapper i {
        font-size: 1.5rem;
        color: var(--text-secondary);
    }

    .exe-icon {
        color: var(--primary-color) !important;
    }

    .dll-icon {
        color: var(--success-color) !important;
    }

    .title-section {
        flex: 1;
    }

    .title-section h2 {
        margin: 0 0 0.5rem;
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text-primary);
    }

    .badges {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }

    .badge {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.25rem 0.6rem;
        border-radius: var(--border-radius);
        font-size: 0.8rem;
        font-weight: 500;
        transition: background var(--transition), color var(--transition);
    }

    .version-badge {
        background: var(--info-light);
        color: var(--info-dark);
    }

    .file-badge {
        background: var(--surface-100);
        color: var(--text-secondary);
    }

    .beta-badge {
        background: var(--warning-light);
        color: var(--warning-dark);
    }

    .badge i {
        font-size: 0.75rem;
    }

    .description {
        color: var(--text-secondary);
        margin: 0 0 1.25rem;
        line-height: 1.6;
    }

    .download-button {
        width: 100%;
        padding: 0.75rem 1.25rem;
        background: var(--primary-color);
        color: white;
        border: none;
        border-radius: var(--border-radius);
        font-size: 1rem;
        font-weight: 500;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        transition: background var(--transition);
    }

    .download-button:hover {
        background: var(--primary-hover);
    }

    .download-button i {
        font-size: 1.1rem;
    }

    .dialog-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        z-index: 1000;
    }

    .dialog {
        background: var(--surface-0);
        border-radius: var(--border-radius-lg);
        box-shadow: var(--shadow-3);
        max-width: 32rem;
        width: 100%;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        border: 1px solid var(--surface-border);
    }

    .dialog-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1.25rem 1.5rem;
        border-bottom: 1px solid var(--surface-border);
    }

    .dialog-title {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .dialog-title h3 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text-primary);
    }

    .dialog-title i {
        font-size: 1.5rem;
    }

    .warning-icon {
        color: var(--warning-color);
    }

    .info-icon {
        color: var(--info-color);
    }

    .icon-button {
        width: 2rem;
        height: 2rem;
        border: none;
        background: transparent;
        color: var(--text-secondary);
        cursor: pointer;
        border-radius: var(--border-radius);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background var(--transition), color var(--transition);
    }

    .icon-button:hover {
        background: var(--surface-100);
        color: var(--text-primary);
    }

    .icon-button i {
        font-size: 1.25rem;
    }

    .dialog-content {
        padding: 1.5rem;
        overflow-y: auto;
    }

    .dialog-content p {
        margin: 0 0 1rem;
        color: var(--text-secondary);
        line-height: 1.6;
    }

    .dialog-content p:last-child {
        margin-bottom: 0;
    }

    .alternatives-intro {
        margin-bottom: 1.25rem !important;
    }

    .download-option {
        margin-top: 1.25rem !important;
        margin-bottom: 0 !important;
    }

    .info-box {
        background: var(--info-light);
        border: 1px solid var(--surface-border);
        border-radius: var(--border-radius);
        padding: 1rem;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 0.75rem;
        transition: background var(--transition), border-color var(--transition);
    }

    .info-box:last-of-type {
        margin-bottom: 0;
    }

    .info-box i.pi-globe {
        color: var(--info-color);
        font-size: 1.25rem;
        flex-shrink: 0;
    }

    .info-content {
        flex: 1;
    }

    .alternative-link {
        color: var(--info-dark);
        text-decoration: none;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.35rem;
    }

    .alternative-link:hover {
        text-decoration: underline;
    }

    .divider {
        margin: 1.5rem 0;
        text-align: center;
        position: relative;
    }

    .divider::before {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        height: 1px;
        background: var(--surface-border);
    }

    .divider span {
        background: var(--surface-0);
        padding: 0 1rem;
        color: var(--text-secondary);
        position: relative;
        font-size: 0.875rem;
    }

    .dialog-footer {
        padding: 1rem 1.5rem;
        border-top: 1px solid var(--surface-border);
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
    }

    .button {
        padding: 0.625rem 1.25rem;
        border: none;
        border-radius: var(--border-radius);
        font-size: 0.95rem;
        font-weight: 500;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: background var(--transition), color var(--transition), border-color var(--transition);
    }

    .button-primary {
        background: var(--primary-color);
        color: white;
    }

    .button-primary:hover {
        background: var(--primary-hover);
    }

    .button-secondary {
        background: transparent;
        color: var(--text-secondary);
        border: 1px solid var(--surface-border);
    }

    .button-secondary:hover {
        background: var(--surface-100);
        color: var(--text-primary);
    }

    @media (max-width: 640px) {
        .discord-banner {
            padding: 0.75rem;
        }

        .theme-toggle {
            margin-left: 0;
        }

        .header h1 {
            font-size: 2rem;
        }

        .card-header {
            flex-direction: column;
        }

        .icon-wrapper {
            width: 2.5rem;
            height: 2.5rem;
        }

        .icon-wrapper i {
            font-size: 1.25rem;
        }

        .dialog-footer {
            flex-direction: column;
        }

        .button {
            width: 100%;
            justify-content: center;
        }
    }
</style>