<script>
    import { onMount } from "svelte";
    import toastr from "toastr";

    import { defaultTheme } from "../../util/profileThemes.js";
    import { fetchGet, fetchPatch, fetchPut } from "../../util/fetch.js";

    import AboutMe from "../../components/Profile/AboutMe.svelte";
    import ProfileDetails from "../../components/Profile/ProfileDetails.svelte";
    import ThemeEditor from "../../components/Profile/ThemeEditor.svelte";

    // =====================================================================
    // PROFILE
    // =====================================================================

    onMount(async () => {
        getProfile();
        getMoods();
    });

    let profile = $state(null);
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
    // Save profile edit
    // =========================================
    async function saveProfileEdit(profileDraft) {
        const result = await fetchPatch("/api/profiles/me", {
            display_name: profileDraft.display_name,
            personal_message: profileDraft.personal_message,
            mood_id: profileDraft.mood_id,
        });

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return false;
        }

        if (result.data) {
            toastr.success(result.data);
            await getProfile();
            return true;
        }

        return false;
    }

    // =====================================================================
    // BIO EDIT
    // =====================================================================

    async function saveBioEdit(bio) {
        const result = await fetchPatch("/api/profiles/me", { bio });

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return false;
        }

        if (result.data) {
            await getProfile();
            return true;
        }

        return false;
    }

    // =====================================================================
    // THEMES
    // =====================================================================

    let themeDraft = $state(null);

    // THEME SHOWN ON SCREEN - draft if editing, otherwise saved theme
    let displayedTheme = $derived(themeDraft ?? savedTheme);

    // SAVED THEME
    let savedTheme = $derived({
        background_color:
            profile?.background_color ?? defaultTheme.background_color,
        surface_color: profile?.surface_color ?? defaultTheme.surface_color,
        title_bar_color:
            profile?.title_bar_color ?? defaultTheme.title_bar_color,
        accent_color: profile?.accent_color ?? defaultTheme.accent_color,
        surface_text_color:
            profile?.surface_text_color ?? defaultTheme.surface_text_color,
        title_bar_text_color:
            profile?.title_bar_text_color ?? defaultTheme.title_bar_text_color,
    });

    // =========================================
    // Save profile theme
    // =========================================
    async function saveProfileTheme(themeDraft) {
        const result = await fetchPut("/api/profiles/me/theme", themeDraft);

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return false;
        }

        if (result.data) {
            toastr.success(result.data);
            await getProfile();
            return true;
        }

        return false;
    }
</script>

<!-- ==================== PROFILE PAGE THEME ==================== -->
<div
    class="profile-page"
    style:--background-color={displayedTheme.background_color}
    style:--surface-color={displayedTheme.surface_color}
    style:--title-bar-color={displayedTheme.title_bar_color}
    style:--accent-color={displayedTheme.accent_color}
    style:--surface-text-color={displayedTheme.surface_text_color}
    style:--title-bar-text-color={displayedTheme.title_bar_text_color}
>
    {#if profile}
        <div class="profile-layout">
            <!-- ==================== LEFT COLUMN ==================== -->

            <aside class="profile-column">
                <!-- PROFILE -->
                <ProfileDetails
                    {profile}
                    {moods}
                    isOwnProfile={true}
                    onSaveProfile={saveProfileEdit}
                />

                <!-- APPEARANCE -->
                <ThemeEditor
                    {savedTheme}
                    bind:themeDraft
                    onSaveTheme={saveProfileTheme}
                />
            </aside>

            <!-- ==================== CENTER COLUMN ==================== -->

            <div class="profile-column">
                <!-- ABOUT ME -->
                <AboutMe
                    bio={profile.bio}
                    isOwnProfile={true}
                    onSaveBio={saveBioEdit}
                />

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
