<script>
    import { onMount } from "svelte";
    import { fetchGet, fetchPatch, fetchPut } from "../../util/fetch.js";
    import toastr from "toastr";

    import { defaultTheme, themePresets } from "../../util/profileThemes.js";

    onMount(async () => {
        getProfile();
        getMoods();
    });

    // =====================================================================
    // PROFILE EDIT
    // =====================================================================

    let profile = $state(null);
    let isEditing = $state(false);
    let profileDraft = $state(null);
    let moods = $state([]);

    // =========================================
    // GET profile
    // =========================================
    async function getProfile() {
        const result = await fetchGet("/api/profiles/me");

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        }

        if (result.data) {
            profile = result.data;
        }
    }

    // =========================================
    // GET moods
    // =========================================
    async function getMoods() {
        const result = await fetchGet("/api/moods");

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        }

        if (result.data) {
            moods = result.data;
        }
    }

    // =========================================
    // Start editing profile
    // =========================================
    function startEditing() {
        profileDraft = { ...profile };
        isEditing = true;
    }

    // =========================================
    // Save profile edit
    // =========================================
    async function saveEdit(event) {
        event.preventDefault();

        const result = await fetchPatch("/api/profiles/me", {
            display_name: profileDraft.display_name,
            personal_message: profileDraft.personal_message,
            mood_id: profileDraft.mood_id,
        });

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        }

        if (result.data) {
            toastr.success(result.data);
            isEditing = false;
            await getProfile();
        }
    }

    // =====================================================================
    // BIO EDIT
    // =====================================================================

    let isEditingBio = $state(false);
    let bioDraft = $state("");

    // =========================================
    // Start editing bio
    // =========================================
    function startBioEditing() {
        bioDraft = profile.bio ?? "";
        isEditingBio = true;
    }

    // =========================================
    // Save bio
    // =========================================
    async function saveBioEdit(event) {
        event.preventDefault();

        const result = await fetchPatch("/api/profiles/me", {
            bio: bioDraft,
        });

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        }

        if (result.data) {
            await getProfile();
            isEditingBio = false;
        }
    }

    // =====================================================================
    // THEMES
    // =====================================================================

    let isEditingTheme = $state(false);
    let themeDraft = $state(null);

    // SAVED THEME
    let savedTheme = $derived({
        background_color: profile?.background_color ?? defaultTheme.background_color,
        surface_color: profile?.surface_color ?? defaultTheme.surface_color,
        title_bar_color: profile?.title_bar_color ?? defaultTheme.title_bar_color,
        accent_color: profile?.accent_color ?? defaultTheme.accent_color,
        surface_text_color: profile?.surface_text_color ?? defaultTheme.surface_text_color,
        title_bar_text_color: profile?.title_bar_text_color ?? defaultTheme.title_bar_text_color,
    });

    // THEME SHOWN ON SCREEN - if editing, showing draft, else show saved.
    let activeTheme = $derived(isEditingTheme ? themeDraft : savedTheme);

    // =========================================
    // Start profile theme editing
    // =========================================
    function startThemeEditing() {
        themeDraft = { ...savedTheme };
        isEditingTheme = true;
    }

    // =========================================
    // Save profile theme edit
    // =========================================
    async function saveThemeEdit(event) {
        event.preventDefault();

        const result = await fetchPut("/api/profiles/me/theme", themeDraft);

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        }

        if (result.data) {
            toastr.success(result.data);
            isEditingTheme = false;
            await getProfile();
        }
    }

    // =========================================
    // Select theme preset
    // =========================================
    function selectTheme(preset) {
        themeDraft = { ...preset.colors };
    }
</script>

<!-- ==================== PROFILE PAGE THEME ==================== -->

<div
    class="profile-page"
    style:--background-color={activeTheme.background_color}
    style:--surface-color={activeTheme.surface_color}
    style:--title-bar-color={activeTheme.title_bar_color}
    style:--accent-color={activeTheme.accent_color}
    style:--surface-text-color={activeTheme.surface_text_color}
    style:--title-bar-text-color={activeTheme.title_bar_text_color}
>
    {#if profile}
        <div class="profile-layout">
            <!-- ==================== LEFT COLUMN ==================== -->

            <aside class="profile-column">
                <!-- PROFILE -->
                <section class="window">
                    <h1 class="window-title-bar">Profile</h1>

                    <div class="window-content">
                        {#if isEditing}
                            <form onsubmit={saveEdit}>
                                <fieldset>
                                    <label for="display_name">
                                        Display name
                                    </label>
                                    <input
                                        type="text"
                                        id="display_name"
                                        required
                                        bind:value={profileDraft.display_name}
                                    />

                                    <label for="mood">Mood</label>
                                    <select
                                        id="mood"
                                        bind:value={profileDraft.mood_id}
                                    >
                                        <option value={null}>No mood</option>

                                        {#each moods as mood}
                                            <option value={mood.id}>
                                                {mood.name}
                                                {mood.emoticon}
                                            </option>
                                        {/each}
                                    </select>

                                    <label for="personal_message">
                                        Personal message
                                    </label>
                                    <input
                                        type="text"
                                        id="personal_message"
                                        bind:value={
                                            profileDraft.personal_message
                                        }
                                    />

                                    <button type="submit">Save changes</button>

                                    <button
                                        type="button"
                                        onclick={() => (isEditing = false)}
                                    >
                                        Cancel
                                    </button>
                                </fieldset>
                            </form>
                        {:else}
                            <h1>{profile.display_name}</h1>
                            <p>@{profile.username}</p>

                            <p>
                                Mood: {profile.mood_name ?? "No mood"}
                                {profile.mood_emoticon ?? ""}
                            </p>

                            <p>{profile.personal_message}</p>

                            <button onclick={startEditing}>Edit profile</button>
                        {/if}
                    </div>
                </section>

                <!-- APPEARANCE -->
                <section class="window">
                    <h1 class="window-title-bar">Appearance</h1>

                    <div class="window-content">
                        <!-- EDIT THEME -->
                        {#if isEditingTheme}
                            <form onsubmit={saveThemeEdit}>
                                <fieldset>
                                    <!-- THEME PRESETS -->
                                    {#each themePresets as preset}
                                        <button
                                            type="button"
                                            onclick={() => selectTheme(preset)}
                                        >
                                            {preset.name}
                                        </button>
                                    {/each}

                                    <!-- BACKGROUND -->
                                    <label for="background_color">
                                        Background
                                    </label>

                                    <div class="color-field">
                                        <input
                                            type="color"
                                            id="background_color"
                                            bind:value={
                                                themeDraft.background_color
                                            }
                                        />
                                        <code>
                                            {themeDraft.background_color}
                                        </code>
                                    </div>

                                    <!-- SURFACE -->
                                    <label for="surface_color">Surface</label>

                                    <div class="color-field">
                                        <input
                                            type="color"
                                            id="surface_color"
                                            bind:value={
                                                themeDraft.surface_color
                                            }
                                        />
                                        <code>{themeDraft.surface_color}</code>
                                    </div>

                                    <!-- TITLE BAR -->
                                    <label for="title_bar_color">
                                        Title bar
                                    </label>

                                    <div class="color-field">
                                        <input
                                            type="color"
                                            id="title_bar_color"
                                            bind:value={
                                                themeDraft.title_bar_color
                                            }
                                        />
                                        <code>
                                            {themeDraft.title_bar_color}
                                        </code>
                                    </div>

                                    <!-- ACCENT -->
                                    <label for="accent_color">Accent</label>

                                    <div class="color-field">
                                        <input
                                            type="color"
                                            id="accent_color"
                                            bind:value={themeDraft.accent_color}
                                        />
                                        <code>{themeDraft.accent_color}</code>
                                    </div>

                                    <!-- SURFACE TEXT -->
                                    <label for="surface_text_color">
                                        Surface text
                                    </label>

                                    <div class="color-field">
                                        <input
                                            type="color"
                                            id="surface_text_color"
                                            bind:value={
                                                themeDraft.surface_text_color
                                            }
                                        />
                                        <code>
                                            {themeDraft.surface_text_color}
                                        </code>
                                    </div>

                                    <!-- TITLE BAR TEXT -->
                                    <label for="title_bar_text_color">
                                        Title bar text
                                    </label>

                                    <div class="color-field">
                                        <input
                                            type="color"
                                            id="title_bar_text_color"
                                            bind:value={
                                                themeDraft.title_bar_text_color
                                            }
                                        />
                                        <code>
                                            {themeDraft.title_bar_text_color}
                                        </code>
                                    </div>

                                    <button type="submit"> Save theme </button>

                                    <button
                                        type="button"
                                        onclick={() => (isEditingTheme = false)}
                                    >
                                        Cancel
                                    </button>
                                </fieldset>
                            </form>
                        {:else}
                            <button onclick={startThemeEditing}>
                                Edit theme
                            </button>
                        {/if}
                    </div>
                </section>
            </aside>

            <!-- ==================== CENTER COLUMN ==================== -->

            <div class="profile-column">
                <!-- ABOUT ME -->
                <section class="window">
                    <h1 class="window-title-bar">About me</h1>

                    <div class="window-content">
                        {#if isEditingBio}
                            <form onsubmit={saveBioEdit}>
                                <fieldset>
                                    <textarea
                                        aria-label="Bio"
                                        bind:value={bioDraft}></textarea>

                                    <button type="submit">
                                        Save changes
                                    </button>

                                    <button
                                        type="button"
                                        onclick={() => (isEditingBio = false)}
                                    >
                                        Cancel
                                    </button>
                                </fieldset>
                            </form>
                        {:else}
                            <p>{profile.bio}</p>

                            <button onclick={startBioEditing}>
                                Edit bio
                            </button>
                        {/if}
                    </div>
                </section>

                <!-- POSTS -->
                <section class="window">
                    <h1 class="window-title-bar">Posts</h1>

                    <div class="window-content"></div>
                </section>
            </div>

            <!-- ==================== RIGHT COLUMN ==================== -->

            <div class="profile-column">
                <!-- FRIENDS -->
                <section class="window">
                    <h1 class="window-title-bar">Friends</h1>

                    <div class="window-content"></div>
                </section>

                <!-- GUESTBOOK -->
                <section class="window">
                    <h1 class="window-title-bar">Guestbook</h1>

                    <div class="window-content"></div>
                </section>
            </div>
        </div>
    {/if}
</div>

<style>
    /* =====================================================================
       THEME EDITOR
       ===================================================================== */

    .color-field {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    input[type="color"] {
        width: 56px;
        height: 32px;
        padding: 3px;
        margin: 0;
        cursor: pointer;
    }

    /* =====================================================================
       PROFILE LAYOUT
       ===================================================================== */

    .profile-page {
        max-width: 70rem;
        margin: 0 auto;
        background-color: var(--background-color);
        padding: 24px;
        min-height: 80vh;
    }

    .profile-layout {
        display: grid;
        grid-template-columns: 1fr 2fr 1fr;
        gap: 0.75rem;
        max-width: 70rem;
        margin: 0 auto;
        align-items: start;
    }

    .profile-column {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        min-width: 0;
    }

    /* =====================================================================
       RESPONSIVE LAYOUT
       ===================================================================== */

    @media (max-width: 38rem) {
        .profile-page {
            padding: 0.5rem;
        }

        .profile-layout {
            grid-template-columns: 1fr;
            gap: 0.5rem;
        }
    }
</style>
