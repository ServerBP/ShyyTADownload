<script lang="ts">
    import { onMount } from "svelte";
    import { fade, scale, slide } from "svelte/transition";

    interface DownloadItem {
        name: string;
        fileUrl: string;
        extension: string;
        description: string;
        version: string;
        isStable: boolean;
        kind: "plugin" | "standalone" | "ui";
        fileName?: string;
        gameVersions?: string[];
        webAlternatives?: Array<{ name: string; url: string }>;
        downloadWarning?: string;
    }

    interface DeveloperDownload {
        platform: string;
        architecture: string;
        fileUrl: string;
        fileName: string;
        format: string;
        icon: string;
    }

    const downloads: DownloadItem[] = [
        {
            name: "TournamentAssistant Plugin",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.42.0.dll",
            extension: "dll",
            description: "Plugin build for game version 1.42.0.",
            version: "TA Rewrite",
            isStable: true,
            kind: "plugin",
            gameVersions: ["1.42.0"]
        },
        {
            name: "TournamentAssistant Plugin",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.41.1.dll",
            extension: "dll",
            description: "Plugin build for game version 1.41.1.",
            version: "TA Rewrite",
            isStable: true,
            kind: "plugin",
            gameVersions: ["1.41.1"]
        },
        {
            name: "TournamentAssistant Plugin",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.40.8.dll",
            extension: "dll",
            description: "Plugin build for game version 1.40.8.",
            version: "TA Rewrite",
            isStable: true,
            kind: "plugin",
            gameVersions: ["1.40.8"]
        },
        {
            name: "TournamentAssistant Plugin",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.39.1.dll",
            extension: "dll",
            description: "Plugin build for game version 1.39.1.",
            version: "TA Rewrite",
            isStable: true,
            kind: "plugin",
            gameVersions: ["1.39.1"]
        },
        {
            name: "TournamentAssistant Plugin",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.34.2.dll",
            extension: "dll",
            description: "Plugin build for game version 1.34.2.",
            version: "TA Rewrite",
            isStable: true,
            kind: "plugin",
            gameVersions: ["1.34.2"]
        },
        {
            name: "TournamentAssistant Plugin",
            fileUrl: "https://tournamentassistant.net/downloads/TournamentAssistant_1.29.1.dll",
            extension: "dll",
            description: "Plugin build for game version 1.29.1.",
            version: "TA Rewrite",
            isStable: true,
            kind: "plugin",
            gameVersions: ["1.29.1"]
        },
        {
            name: "TournamentAssistant Standalone",
            fileUrl: "https://tournamentassistant.net/downloads/TAS_1.40.8_7379.qmod",
            fileName: "TAS_1.40.8_7379.qmod",
            extension: "qmod",
            description: "Native standalone build for Quest.",
            version: "Standalone Native",
            isStable: true,
            kind: "standalone",
            gameVersions: ["1.40.8"],
            downloadWarning: "This build requires Beat Saber 1.40.8 and ScoreSaber."
        },
        {
            name: "TournamentAssistant User Interface (TAUI)",
            fileUrl: "https://tournamentassistant.net/downloads/taui.exe",
            extension: "exe",
            description: "Desktop UI for coordination and tournament management.",
            version: "TA Rewrite UI",
            isStable: true,
            kind: "ui",
            webAlternatives: [
                { name: "tournamentassistant.net", url: "https://tournamentassistant.net" },
                { name: "taui.shyyluna.dev", url: "https://taui.shyyluna.dev" }
            ]
        }
    ];

    const mockClientDownloads: DeveloperDownload[] = [
        {
            platform: "macOS",
            architecture: "Apple Silicon",
            fileUrl: "/MockClient/MockClient",
            fileName: "MockClient",
            format: "Binary",
            icon: "pi-apple"
        },
        {
            platform: "Linux",
            architecture: "x86-64",
            fileUrl: "/MockClient/MockClient.AppImage",
            fileName: "MockClient.AppImage",
            format: "AppImage",
            icon: "pi-desktop"
        },
        {
            platform: "Windows",
            architecture: "x86-64",
            fileUrl: "/MockClient/MockClient.exe",
            fileName: "MockClient.exe",
            format: ".exe",
            icon: "pi-microsoft"
        }
    ];

    const pluginDownloads = downloads.filter((d) => d.kind === "plugin");
    const standaloneDownloads = downloads.filter((d) => d.kind === "standalone");
    const tauiDownload = downloads.find((d) => d.kind === "ui") ?? null;
    const gameVersions = [...new Set(
        [...pluginDownloads, ...standaloneDownloads].flatMap((d) => d.gameVersions ?? [])
    )].sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: "base" }));

    let currentDownload: DownloadItem | null = null;
    let showWebAlternatives = false;
    let showDownloadWarning = false;
    let selectedGameVersion = "";
    let dropdownOpen = false;
    let developerResourcesOpen = false;
    let shouldLoadBackground = false;

    let versionRequest = "";
    let requestStatus: "idle" | "loading" | "success" | "error" = "idle";
    let requestMessage = "";

    $: filteredPlugins = selectedGameVersion.length > 0
        ? pluginDownloads.filter((p) => p.gameVersions?.includes(selectedGameVersion))
        : pluginDownloads;

    $: filteredStandalone = selectedGameVersion.length > 0
        ? standaloneDownloads.filter((p) => p.gameVersions?.includes(selectedGameVersion))
        : standaloneDownloads;

    $: visibleCount = filteredPlugins.length + filteredStandalone.length;

    onMount(() => {
        const scheduleBackgroundLoad = () => {
            const loadVideo = () => {
                shouldLoadBackground = true;
            };

            if ("requestIdleCallback" in window) {
                window.requestIdleCallback(loadVideo, { timeout: 2500 });
            } else {
                setTimeout(loadVideo, 900);
            }
        };

        if (document.readyState === "complete") {
            scheduleBackgroundLoad();
            return;
        }

        window.addEventListener("load", scheduleBackgroundLoad, { once: true });

        return () => {
            window.removeEventListener("load", scheduleBackgroundLoad);
        };
    });

    const selectVersion = (ver: string) => {
        selectedGameVersion = ver;
        dropdownOpen = false;
    };

    const initiateDownload = (download: DownloadItem) => {
        currentDownload = download;

        if (download.downloadWarning) {
            showDownloadWarning = true;
            return;
        }

        if (download.webAlternatives?.length) {
            showWebAlternatives = true;
            return;
        }

        executeDownload(download);
    };

    const executeDownload = (download: DownloadItem) => {
        const link = document.createElement("a");
        link.href = download.fileUrl;
        link.setAttribute("download", download.fileName ?? download.name);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        closeDialogs();
    };

    const closeDialogs = () => {
        showWebAlternatives = false;
        showDownloadWarning = false;
        currentDownload = null;
    };

    const submitVersionRequest = async () => {
        const trimmedVersion = versionRequest.trim();

        if (!trimmedVersion) {
            requestStatus = "error";
            requestMessage = "Enter a version before sending.";
            return;
        }

        requestStatus = "loading";
        requestMessage = "Sending request...";

        try {
            const response = await fetch("/?/requestVersion", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({ version: trimmedVersion })
            });

            if (!response.ok) {
                throw new Error(`Webhook failed with status ${response.status}`);
            }

            const result = (await response.json()) as { success?: boolean; message?: string };
            if (!result.success) {
                throw new Error(result.message ?? "Unknown server error");
            }

            requestStatus = "success";
            requestMessage = result.message ?? "Version request sent to Discord.";
            versionRequest = "";
        } catch (error) {
            requestStatus = "error";
            requestMessage = "Could not send request right now.";
            console.error(error);
        }
    };

    const handleOutsideClick = (event: MouseEvent) => {
        const target = event.target as HTMLElement;
        if (!target.closest(".custom-select-wrap")) {
            dropdownOpen = false;
        }
    };
</script>

<svelte:head>
    <title>TA Downloads</title>
</svelte:head>

<svelte:window on:click={handleOutsideClick} />

<div class="page">
    <div class="bg-layer" aria-hidden="true">
        {#if shouldLoadBackground}
            <video class="bg-video" autoplay muted loop playsinline preload="none">
                <source src="/bg.webm" type="video/webm" />
            </video>
        {/if}
        <div class="bg-tint"></div>
    </div>

    <div class="discord-banner">
        <i class="pi pi-discord"></i>
        <span>Join our community on Discord:</span>
        <a href="https://discord.gg/HQaJhnR3XM" target="_blank" rel="noopener noreferrer" class="discord-link">
            discord.gg/HQaJhnR3XM
            <i class="pi pi-external-link"></i>
        </a>
    </div>

    <main class="content-wrap">
        <header class="header">
            <h1>TournamentAssistant Downloads</h1>
            <p>Pick your game version or grab any release directly.</p>
        </header>

        <section class="main-block">
            <div class="filter-row">
                <i class="pi pi-filter filter-icon"></i>
                <span class="filter-label">Filter by game version</span>

                <div class="custom-select-wrap">
                    <button
                        class="custom-select-btn"
                        class:open={dropdownOpen}
                        on:click|stopPropagation={() => (dropdownOpen = !dropdownOpen)}
                        aria-haspopup="listbox"
                        aria-expanded={dropdownOpen}
                    >
                        <span class:placeholder={!selectedGameVersion}>
                            {selectedGameVersion || "All versions"}
                        </span>
                        <i class="pi pi-chevron-down chevron" class:rotated={dropdownOpen}></i>
                    </button>

                    {#if dropdownOpen}
                        <div class="dropdown-list" role="listbox" transition:fade={{ duration: 80 }}>
                            <button
                                class="dropdown-item"
                                class:selected={!selectedGameVersion}
                                role="option"
                                aria-selected={!selectedGameVersion}
                                on:click|stopPropagation={() => selectVersion("")}
                            >
                                <span>All versions</span>
                            </button>
                            {#each gameVersions as ver, i}
                                <button
                                    class="dropdown-item"
                                    class:selected={selectedGameVersion === ver}
                                    role="option"
                                    aria-selected={selectedGameVersion === ver}
                                    on:click|stopPropagation={() => selectVersion(ver)}
                                >
                                    <span>{ver}</span>
                                    {#if i === 0}
                                        <span class="ver-tag">latest</span>
                                    {/if}
                                </button>
                            {/each}
                        </div>
                    {/if}
                </div>

                {#if selectedGameVersion}
                    <button class="clear-filter" on:click={() => selectVersion("")} transition:fade={{ duration: 100 }}>
                        clear
                    </button>
                {/if}

                <span class="release-count">
                    {selectedGameVersion ? `${visibleCount} ${visibleCount === 1 ? "match" : "matches"}` : `${visibleCount} releases`}
                </span>
            </div>

            <div class="section-subheader">
                <i class="pi pi-box subheader-icon"></i>
                <span>Plugin builds</span>
            </div>

            <div class="plugin-list">
                {#each pluginDownloads as plugin (plugin.fileUrl)}
                    {#if !selectedGameVersion || plugin.gameVersions?.includes(selectedGameVersion)}
                        <article
                            class="download-row"
                            class:highlighted={selectedGameVersion && plugin.gameVersions?.includes(selectedGameVersion)}
                        >
                            <div class="row-icon dll-icon">
                                <i class="pi pi-box"></i>
                            </div>
                            <div class="row-info">
                                <span class="row-name">{plugin.name}</span>
                                <div class="row-meta">
                                    {#if !plugin.isStable}
                                        <span class="pill pill-stable"><i class="pi pi-exclamation-triangle"></i> BETA</span>
                                    {/if}
                                    <span class="pill pill-dll">.DLL</span>
                                    <span class="pill pill-ver">{plugin.version}</span>
                                    {#if plugin.gameVersions?.length}
                                        <span class="game-ver-tag">v{plugin.gameVersions.join(", ")}</span>
                                    {/if}
                                </div>
                            </div>
                            <button class="dl-btn" on:click={() => initiateDownload(plugin)}>
                                <i class="pi pi-download"></i>
                                Download
                            </button>
                        </article>
                    {/if}
                {/each}
            </div>

            {#if filteredStandalone.length}
                <div class="standalone-zone">
                    <div class="standalone-zone-label">
                        <span><i class="pi pi-mobile"></i> Native standalone</span>
                        <span class="new-tag">new</span>
                    </div>
                    {#each filteredStandalone as standalone (standalone.fileUrl)}
                        <article class="download-row standalone-row">
                            <div class="row-icon qmod-icon">
                                <i class="pi pi-mobile"></i>
                            </div>
                            <div class="row-info">
                                <span class="row-name">{standalone.name}</span>
                                <div class="row-meta">
                                    <span class="pill pill-qmod">.QMOD</span>
                                    <span class="pill pill-ver">{standalone.version}</span>
                                    <span class="game-ver-tag">v{standalone.gameVersions?.join(", ")}</span>
                                </div>
                                <p class="row-desc">{standalone.description}</p>
                            </div>
                            <button class="dl-btn dl-btn-accent" on:click={() => initiateDownload(standalone)}>
                                <i class="pi pi-download"></i>
                                Download
                            </button>
                        </article>
                    {/each}
                </div>
            {/if}

            {#if tauiDownload}
                <div class="taui-zone">
                    <div class="taui-zone-label">
                        <i class="pi pi-desktop"></i>
                        Desktop UI (TAUI)
                    </div>
                    <article class="download-row taui-row">
                        <div class="row-icon exe-icon">
                            <i class="pi pi-desktop"></i>
                        </div>
                        <div class="row-info">
                            <span class="row-name">{tauiDownload.name}</span>
                            <div class="row-meta">
                                {#if !tauiDownload.isStable}
                                    <span class="pill pill-stable"><i class="pi pi-exclamation-triangle"></i> BETA</span>
                                {/if}
                                <span class="pill pill-exe">.EXE</span>
                                <span class="pill pill-ver">{tauiDownload.version}</span>
                            </div>
                            <p class="row-desc">{tauiDownload.description}</p>
                        </div>
                        <button class="dl-btn dl-btn-accent" on:click={() => initiateDownload(tauiDownload)}>
                            <i class="pi pi-download"></i>
                            Get TAUI
                        </button>
                    </article>
                </div>
            {/if}
        </section>

        <section class="developer-panel">
            <button
                class="developer-toggle"
                class:open={developerResourcesOpen}
                type="button"
                aria-expanded={developerResourcesOpen}
                aria-controls="developer-resources-list"
                on:click={() => (developerResourcesOpen = !developerResourcesOpen)}
            >
                <span class="developer-toggle-title">
                    <i class="pi pi-code"></i>
                    <span>
                        <strong>Developer Resources</strong>
                        <small>Mock Client builds</small>
                    </span>
                </span>
                <i class="pi pi-chevron-down developer-chevron"></i>
            </button>

            {#if developerResourcesOpen}
                <div id="developer-resources-list" class="developer-resources" transition:slide={{ duration: 150 }}>
                    <div class="developer-intro">
                        <span>Mock Client</span>
                        <span>Choose your platform</span>
                    </div>
                    {#each mockClientDownloads as mockClient (mockClient.fileUrl)}
                        <article class="developer-download-row">
                            <div class="row-icon developer-icon">
                                <i class={`pi ${mockClient.icon}`}></i>
                            </div>
                            <div class="row-info">
                                <span class="row-name">Mock Client for {mockClient.platform}</span>
                                <div class="row-meta">
                                    <span class="pill pill-resource">{mockClient.format.toUpperCase()}</span>
                                    <span class="pill pill-ver">{mockClient.architecture}</span>
                                </div>
                            </div>
                            <a
                                class="dl-btn developer-dl-btn"
                                href={mockClient.fileUrl}
                                download={mockClient.fileName}
                            >
                                <i class="pi pi-download"></i>
                                Download
                            </a>
                        </article>
                    {/each}
                </div>
            {/if}
        </section>

        <section class="request-panel">
            <div class="request-header">
                <i class="pi pi-send"></i>
                <span>Request a build</span>
                <span class="request-note">missing a game version? (this will send us a direct message :D)</span>
            </div>
            <div class="request-row">
                <input
                    type="text"
                    placeholder="e.g. 1.37.3"
                    bind:value={versionRequest}
                    aria-label="Requested version"
                    on:keydown={(e) => e.key === "Enter" && submitVersionRequest()}
                />
                <button
                    class="send-btn"
                    on:click={submitVersionRequest}
                    disabled={requestStatus === "loading"}
                >
                    <i class="pi pi-send"></i>
                    {requestStatus === "loading" ? "Sending..." : "Send"}
                </button>
            </div>
            {#if requestStatus !== "idle"}
                <p
                    class="status-msg"
                    class:ok={requestStatus === "success"}
                    class:err={requestStatus === "error"}
                    transition:fade
                >
                    {requestMessage}
                </p>
            {/if}
        </section>
    </main>

    {#if showWebAlternatives && currentDownload && currentDownload.webAlternatives}
        <div
            class="dialog-overlay"
            on:click={closeDialogs}
            on:keydown={(e) => e.key === "Escape" && closeDialogs()}
            transition:fade={{ duration: 120 }}
        >
            <div
                class="dialog"
                on:click|stopPropagation
                on:keydown|stopPropagation
                transition:scale={{ duration: 120, start: 0.96 }}
            >
                <div class="dialog-head">
                    <div class="dialog-title">
                        <i class="pi pi-exclamation-triangle warn-icon"></i>
                        <h3>External links notice</h3>
                    </div>
                    <button class="close-btn" on:click={closeDialogs} aria-label="Close">
                        <i class="pi pi-times"></i>
                    </button>
                </div>
                <div class="dialog-body">
                    <p class="dialog-intro">
                        TAUI is also available as a web app. These links open external sites.
                    </p>
                    {#each currentDownload.webAlternatives as alt}
                        <div class="alt-link-row">
                            <i class="pi pi-globe"></i>
                            <a href={alt.url} target="_blank" rel="noopener noreferrer">
                                {alt.name}
                                <i class="pi pi-external-link"></i>
                            </a>
                        </div>
                    {/each}
                    <div class="divider-or"><span>or</span></div>
                    <p class="dialog-dl-label">Download the desktop application instead:</p>
                </div>
                <div class="dialog-foot">
                    <button class="cancel-btn" on:click={closeDialogs}>Cancel</button>
                    <button class="confirm-btn" on:click={() => currentDownload && executeDownload(currentDownload)}>
                        <i class="pi pi-download"></i>
                        Download .exe
                    </button>
                </div>
            </div>
        </div>
    {/if}

    {#if showDownloadWarning && currentDownload && currentDownload.downloadWarning}
        <div
            class="dialog-overlay"
            role="presentation"
            on:click={closeDialogs}
            on:keydown={(e) => e.key === "Escape" && closeDialogs()}
            transition:fade={{ duration: 120 }}
        >
            <div
                class="dialog warning-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="download-warning-title"
                on:click|stopPropagation
                on:keydown|stopPropagation
                transition:scale={{ duration: 120, start: 0.96 }}
            >
                <div class="dialog-head">
                    <div class="dialog-title">
                        <i class="pi pi-exclamation-triangle warn-icon"></i>
                        <h3 id="download-warning-title">Before you download</h3>
                    </div>
                    <button class="close-btn" on:click={closeDialogs} aria-label="Close">
                        <i class="pi pi-times"></i>
                    </button>
                </div>
                <div class="dialog-body warning-body">
                    <p>{currentDownload.downloadWarning}</p>
                </div>
                <div class="dialog-foot">
                    <button class="cancel-btn" on:click={closeDialogs}>Cancel</button>
                    <button class="confirm-btn warning-confirm" on:click={() => currentDownload && executeDownload(currentDownload)}>
                        <i class="pi pi-download"></i>
                        Download QMOD
                    </button>
                </div>
            </div>
        </div>
    {/if}
</div>

<style>
    :root {
        --bg: #0b0c0f;
        --s1: #111318;
        --s2: #161820;
        --s3: #1c1f28;
        --b0: rgba(255, 255, 255, 0.06);
        --b1: rgba(255, 255, 255, 0.11);
        --b2: rgba(255, 255, 255, 0.18);
        --edge: rgba(255, 255, 255, 0.22);
        --txt: #edf0f7;
        --muted: #7a8394;
        --dim: #4a5060;
        --accent: #3b8ef0;
        --ok: #36d98d;
        --warn: #f0a03b;
        --radius: 8px;
        --radius-lg: 14px;
        --blur: blur(20px);
        --shadow: 0 14px 50px rgba(0, 0, 0, 0.45);
    }

    * {
        box-sizing: border-box;
    }

    .page {
        min-height: 100vh;
        color: var(--txt);
        background: var(--bg);
        position: relative;
        font-family: "Segoe UI", "Inter", sans-serif;
        overflow-x: hidden;
    }

    .bg-layer {
        position: fixed;
        inset: 0;
        z-index: 0;
        background:
            radial-gradient(circle at 22% 12%, rgba(255, 126, 62, 0.18), transparent 42%),
            radial-gradient(circle at 82% 82%, rgba(56, 93, 170, 0.2), transparent 46%),
            #0c0d11;
    }

    .bg-video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        filter: blur(7px) saturate(0.82) brightness(0.47);
        transform: scale(1.08);
    }

    .bg-tint {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(5, 5, 8, 0.35), rgba(5, 5, 8, 0.86));
    }

    .discord-banner {
        position: sticky;
        top: 0;
        z-index: 3;
        backdrop-filter: var(--blur);
        background: rgba(67, 80, 198, 0.44);
        color: #fff;
        border-bottom: 1px solid rgba(255, 255, 255, 0.12);
        padding: 0.85rem 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.7rem;
        flex-wrap: wrap;
    }

    .discord-link {
        color: #fff;
        text-decoration: none;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.32rem 0.65rem;
        border-radius: 999px;
    }

    .discord-link:hover {
        background: rgba(255, 255, 255, 0.28);
    }

    .content-wrap {
        position: relative;
        z-index: 1;
        max-width: 940px;
        margin: 0 auto;
        padding: 1.75rem 1.15rem 3.25rem;
    }

    .header {
        text-align: center;
        margin: 0 0 1.15rem;
        padding: 2.2rem 1.15rem 1.75rem;
    }

    .header h1 {
        margin: 0;
        font-size: clamp(1.75rem, 4.3vw, 2.6rem);
        letter-spacing: 0.02em;
    }

    .header p {
        margin: 0.6rem 0 0;
        color: var(--muted);
        font-size: 0.98rem;
    }

    .main-block {
        background: rgba(17, 19, 24, 0.9);
        backdrop-filter: var(--blur);
        border: 1px solid var(--b1);
        border-top: 1.5px solid var(--edge);
        border-radius: var(--radius-lg);
        overflow: visible;
        margin-bottom: 14px;
    }

    .filter-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 16px;
        background: var(--s2);
        border-bottom: 1px solid var(--b0);
        flex-wrap: wrap;
    }

    .filter-icon {
        font-size: 13px;
        color: var(--muted);
        flex-shrink: 0;
    }

    .filter-label {
        font-size: 13px;
        color: var(--muted);
        white-space: nowrap;
    }

    .release-count {
        font-size: 12px;
        color: var(--dim);
        margin-left: auto;
    }

    .clear-filter {
        font-size: 13px;
        color: var(--accent);
        background: none;
        border: none;
        cursor: pointer;
        padding: 0;
    }

    .clear-filter:hover {
        text-decoration: underline;
    }

    .custom-select-wrap {
        position: relative;
    }

    .custom-select-btn {
        height: 34px;
        padding: 0 12px;
        background: var(--s3);
        border: 1px solid var(--b1);
        border-top: 1.5px solid var(--edge);
        border-radius: var(--radius);
        color: var(--txt);
        font-size: 14px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 7px;
        white-space: nowrap;
        outline: none;
        min-width: 180px;
    }

    .custom-select-btn:hover {
        border-color: var(--b2);
    }

    .custom-select-btn.open {
        border-color: rgba(59, 142, 240, 0.6);
        box-shadow: 0 0 0 2px rgba(59, 142, 240, 0.12);
    }

    .custom-select-btn span.placeholder {
        color: var(--muted);
    }

    .chevron {
        font-size: 10px;
        color: var(--muted);
        transition: transform 0.15s;
        margin-left: auto;
    }

    .chevron.rotated {
        transform: rotate(180deg);
    }

    .dropdown-list {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        min-width: 100%;
        z-index: 100;
        background: var(--s3);
        border: 1px solid var(--b2);
        border-top: 1.5px solid var(--edge);
        border-radius: var(--radius);
        overflow: hidden;
        max-height: min(280px, 45vh);
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
    }

    .dropdown-item {
        padding: 10px 13px;
        font-size: 14px;
        cursor: pointer;
        color: var(--txt);
        background: none;
        border: none;
        border-bottom: 1px solid var(--b0);
        text-align: left;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        transition: background 0.1s;
    }

    .dropdown-item:last-child {
        border-bottom: none;
    }

    .dropdown-item:hover {
        background: rgba(255, 255, 255, 0.04);
    }

    .dropdown-item.selected {
        color: var(--accent);
        background: rgba(59, 142, 240, 0.08);
    }

    .ver-tag {
        font-size: 12px;
        color: var(--muted);
        font-family: monospace;
    }

    .section-subheader {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 11px 16px;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--muted);
        border-bottom: 1px solid var(--b0);
    }

    .subheader-icon {
        font-size: 12px;
        opacity: 0.7;
    }

    .plugin-list {
        display: flex;
        flex-direction: column;
    }

    .download-row {
        display: grid;
        grid-template-columns: 38px 1fr auto;
        gap: 0 12px;
        align-items: center;
        padding: 12px 16px;
        border-bottom: 1px solid var(--b0);
        position: relative;
        transition: background 0.1s;
    }

    .download-row:last-child {
        border-bottom: none;
    }

    .download-row:hover {
        background: rgba(255, 255, 255, 0.02);
    }

    .download-row.highlighted {
        background: rgba(59, 142, 240, 0.06);
    }

    .download-row.highlighted::before {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 2px;
        background: var(--accent);
    }

    .row-icon {
        width: 38px;
        height: 38px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--s3);
        border: 1px solid var(--b1);
        border-radius: var(--radius);
        flex-shrink: 0;
        font-size: 15px;
    }

    .dll-icon {
        color: var(--ok);
    }

    .qmod-icon {
        color: #c69cff;
    }

    .exe-icon {
        color: var(--accent);
    }

    .row-info {
        min-width: 0;
    }

    .row-name {
        font-size: 14.5px;
        font-weight: 600;
        color: var(--txt);
        display: block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .row-meta {
        margin-top: 5px;
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        align-items: center;
    }

    .row-desc {
        margin-top: 4px;
        font-size: 13px;
        color: var(--muted);
    }

    .game-ver-tag {
        font-size: 12px;
        color: #7ec4ff;
        font-family: monospace;
    }

    .pill {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 3px 7px;
        border-radius: 2px;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.03em;
    }

    .pill i {
        font-size: 10px;
    }

    .pill-stable {
        background: rgba(217, 57, 54, 0.1);
        color: #d95c36;
        border: 1px solid rgba(217, 89, 54, 0.28);
    }

    .pill-dll {
        background: rgba(54, 217, 141, 0.07);
        color: #5dcba3;
        border: 1px solid rgba(54, 217, 141, 0.18);
    }

    .pill-exe {
        background: rgba(59, 142, 240, 0.1);
        color: #7ec4ff;
        border: 1px solid rgba(59, 142, 240, 0.25);
    }

    .pill-qmod {
        background: rgba(166, 103, 239, 0.1);
        color: #c69cff;
        border: 1px solid rgba(166, 103, 239, 0.28);
    }

    .pill-ver {
        background: rgba(255, 255, 255, 0.05);
        color: var(--muted);
        border: 1px solid var(--b1);
    }

    .dl-btn {
        height: 34px;
        padding: 0 14px;
        background: var(--s3);
        border: 1px solid var(--b2);
        border-top: 1.5px solid var(--edge);
        border-radius: var(--radius);
        color: var(--txt);
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        transition: border-color 0.12s, color 0.12s, background 0.12s;
        flex-shrink: 0;
    }

    .dl-btn:hover {
        background: var(--s2);
        border-color: rgba(59, 142, 240, 0.5);
        color: #7ec4ff;
    }

    .dl-btn i {
        font-size: 12px;
    }

    .dl-btn-accent {
        border-color: rgba(59, 142, 240, 0.4);
        border-top-color: rgba(59, 142, 240, 0.65);
        color: #7ec4ff;
        background: rgba(59, 142, 240, 0.1);
    }

    .dl-btn-accent:hover {
        background: rgba(59, 142, 240, 0.18);
        border-color: rgba(59, 142, 240, 0.6);
        color: #aad4ff;
    }

    .taui-zone {
        border-top: 1px solid var(--b1);
        padding: 12px 16px 14px;
    }

    .standalone-zone {
        border-top: 1px solid var(--b1);
        padding: 14px 16px 16px;
        background: linear-gradient(135deg, rgba(166, 103, 239, 0.055), transparent 50%);
    }

    .standalone-zone-label {
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: var(--muted);
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
    }

    .standalone-zone-label span:first-child {
        display: inline-flex;
        align-items: center;
        gap: 6px;
    }

    .standalone-zone-label i {
        font-size: 12px;
    }

    .new-tag {
        padding: 3px 7px;
        border-radius: 999px;
        color: #c69cff;
        background: rgba(166, 103, 239, 0.1);
        border: 1px solid rgba(166, 103, 239, 0.24);
        font-size: 10px;
        line-height: 1;
    }

    .standalone-row {
        padding: 0;
        border-bottom: 0;
    }

    .standalone-row:hover {
        background: transparent;
    }

    .taui-zone-label {
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--muted);
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .taui-zone-label i {
        font-size: 12px;
        opacity: 0.7;
    }

    .taui-row {
        border-bottom: none;
        padding: 0;
    }

    .taui-row:hover {
        background: transparent;
    }

    .developer-panel {
        background: rgba(17, 19, 24, 0.9);
        backdrop-filter: var(--blur);
        border: 1px solid var(--b1);
        border-top: 1.5px solid var(--edge);
        border-radius: var(--radius-lg);
        margin-bottom: 14px;
        overflow: hidden;
    }

    .developer-toggle {
        width: 100%;
        padding: 14px 16px;
        border: 0;
        background: transparent;
        color: var(--txt);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        text-align: left;
        transition: background 0.12s;
    }

    .developer-toggle:hover,
    .developer-toggle.open {
        background: rgba(255, 255, 255, 0.025);
    }

    .developer-toggle-title {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .developer-toggle-title > i {
        color: #c69cff;
        font-size: 14px;
    }

    .developer-toggle-title span {
        display: flex;
        align-items: baseline;
        gap: 9px;
        flex-wrap: wrap;
    }

    .developer-toggle-title strong {
        font-size: 13px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
    }

    .developer-toggle-title small {
        color: var(--dim);
        font-size: 12px;
        font-weight: 400;
    }

    .developer-chevron {
        color: var(--muted);
        font-size: 11px;
        transition: transform 0.15s;
    }

    .developer-toggle.open .developer-chevron {
        transform: rotate(180deg);
    }

    .developer-resources {
        border-top: 1px solid var(--b1);
    }

    .developer-intro {
        padding: 10px 16px;
        background: var(--s2);
        border-bottom: 1px solid var(--b0);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        color: var(--muted);
        font-size: 12px;
    }

    .developer-intro span:first-child {
        color: var(--txt);
        font-weight: 600;
    }

    .developer-download-row {
        display: grid;
        grid-template-columns: 38px 1fr auto;
        gap: 0 12px;
        align-items: center;
        padding: 12px 16px;
        border-bottom: 1px solid var(--b0);
        transition: background 0.1s;
    }

    .developer-download-row:last-child {
        border-bottom: 0;
    }

    .developer-download-row:hover {
        background: rgba(255, 255, 255, 0.02);
    }

    .developer-icon {
        color: #c69cff;
    }

    .pill-resource {
        background: rgba(166, 103, 239, 0.1);
        color: #c69cff;
        border: 1px solid rgba(166, 103, 239, 0.28);
    }

    .developer-dl-btn {
        text-decoration: none;
    }

    .request-panel {
        background: rgba(17, 19, 24, 0.9);
        backdrop-filter: var(--blur);
        border: 1px solid var(--b1);
        border-top: 1.5px solid var(--edge);
        border-radius: var(--radius-lg);
        padding: 14px 16px;
        margin-bottom: 14px;
    }

    .request-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--muted);
    }

    .request-header i {
        font-size: 12px;
    }

    .request-note {
        font-size: 12px;
        color: var(--dim);
        font-weight: 400;
        text-transform: none;
        letter-spacing: 0;
    }

    .request-row {
        display: flex;
        gap: 10px;
    }

    .request-row input {
        flex: 1;
        height: 36px;
        background: var(--s3);
        border: 1px solid var(--b1);
        border-top: 1.5px solid var(--edge);
        border-radius: var(--radius);
        color: var(--txt);
        padding: 0 12px;
        font-size: 14px;
        outline: none;
    }

    .request-row input:focus {
        border-color: rgba(59, 142, 240, 0.55);
        box-shadow: 0 0 0 2px rgba(59, 142, 240, 0.1);
    }

    .request-row input::placeholder {
        color: var(--dim);
    }

    .send-btn {
        height: 36px;
        padding: 0 16px;
        background: rgba(59, 142, 240, 0.12);
        border: 1px solid rgba(59, 142, 240, 0.38);
        border-top: 1.5px solid rgba(59, 142, 240, 0.62);
        border-radius: var(--radius);
        color: #7ec4ff;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: background 0.12s;
    }

    .send-btn:hover {
        background: rgba(59, 142, 240, 0.22);
    }

    .send-btn:disabled {
        opacity: 0.5;
        cursor: wait;
    }

    .status-msg {
        margin-top: 10px;
        font-size: 13px;
        color: var(--muted);
    }

    .status-msg.ok {
        color: var(--ok);
    }

    .status-msg.err {
        color: #ff6b6b;
    }

    .dialog-overlay {
        position: fixed;
        inset: 0;
        z-index: 20;
        background: rgba(0, 0, 0, 0.68);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
    }

    .dialog {
        max-width: 430px;
        width: 100%;
        background: var(--s2);
        border: 1px solid var(--b2);
        border-top: 2px solid var(--edge);
        border-radius: var(--radius-lg);
        overflow: hidden;
    }

    .dialog-head {
        padding: 12px 16px;
        border-bottom: 1px solid var(--b1);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
    }

    .dialog-title {
        display: flex;
        align-items: center;
        gap: 9px;
        font-weight: 600;
        font-size: 15px;
    }

    .dialog-title h3 {
        margin: 0;
        font-size: 15px;
        font-weight: 600;
    }

    .warn-icon {
        color: var(--warn);
        font-size: 14px;
    }

    .close-btn {
        width: 26px;
        height: 26px;
        background: var(--s3);
        border: 1px solid var(--b1);
        border-radius: var(--radius);
        cursor: pointer;
        color: var(--muted);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        transition: color 0.1s, border-color 0.1s;
    }

    .close-btn:hover {
        color: var(--txt);
        border-color: var(--b2);
    }

    .dialog-body {
        padding: 14px 16px;
    }

    .dialog-intro {
        font-size: 13px;
        color: var(--muted);
        margin-bottom: 11px;
    }

    .alt-link-row {
        display: flex;
        align-items: center;
        gap: 10px;
        background: var(--s3);
        border: 1px solid var(--b1);
        border-left: 2px solid var(--accent);
        border-radius: var(--radius);
        padding: 10px 13px;
        margin-bottom: 8px;
        font-size: 14px;
    }

    .alt-link-row i {
        color: var(--muted);
        font-size: 13px;
        flex-shrink: 0;
    }

    .alt-link-row a {
        color: var(--accent);
        text-decoration: none;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 5px;
    }

    .alt-link-row a:hover {
        color: #7ec4ff;
    }

    .alt-link-row a i {
        font-size: 11px;
        color: inherit;
    }

    .divider-or {
        text-align: center;
        color: var(--dim);
        font-size: 13px;
        margin: 11px 0;
        position: relative;
    }

    .divider-or::before {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        border-top: 1px solid var(--b1);
    }

    .divider-or span {
        position: relative;
        padding: 0 10px;
        background: var(--s2);
    }

    .dialog-dl-label {
        font-size: 13px;
        color: var(--muted);
    }

    .dialog-foot {
        padding: 12px 16px;
        border-top: 1px solid var(--b1);
        display: flex;
        justify-content: flex-end;
        gap: 8px;
    }

    .cancel-btn {
        height: 34px;
        padding: 0 14px;
        background: var(--s3);
        border: 1px solid var(--b1);
        border-top: 1.5px solid var(--edge);
        border-radius: var(--radius);
        color: var(--muted);
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: color 0.1s, border-color 0.1s;
    }

    .cancel-btn:hover {
        color: var(--txt);
        border-color: var(--b2);
    }

    .confirm-btn {
        height: 34px;
        padding: 0 14px;
        background: rgba(59, 142, 240, 0.14);
        border: 1px solid rgba(59, 142, 240, 0.38);
        border-top: 1.5px solid rgba(59, 142, 240, 0.65);
        border-radius: var(--radius);
        color: #7ec4ff;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: background 0.12s;
    }

    .confirm-btn:hover {
        background: rgba(59, 142, 240, 0.25);
    }

    .warning-dialog {
        max-width: 400px;
    }

    .warning-body p {
        margin: 0;
        color: var(--muted);
        font-size: 14px;
        line-height: 1.55;
    }

    .warning-confirm {
        color: #ffd089;
        background: rgba(240, 160, 59, 0.11);
        border-color: rgba(240, 160, 59, 0.42);
        border-top-color: rgba(240, 160, 59, 0.65);
    }

    .warning-confirm:hover {
        background: rgba(240, 160, 59, 0.2);
    }

    @media (max-width: 600px) {
        .filter-row {
            flex-wrap: wrap;
        }

        .download-row {
            grid-template-columns: 34px 1fr;
            grid-template-rows: auto auto;
            row-gap: 8px;
        }

        .developer-download-row {
            grid-template-columns: 34px 1fr;
            grid-template-rows: auto auto;
            row-gap: 8px;
        }

        .dl-btn,
        .developer-dl-btn {
            grid-column: 2;
        }

        .dialog-foot {
            flex-direction: column;
        }

        .dialog-foot button {
            width: 100%;
        }

        .request-note {
            display: none;
        }
    }
</style>
