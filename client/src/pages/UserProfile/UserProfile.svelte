<script>
    import { onMount } from "svelte";
    import toastr from "toastr";

    import { fetchGet } from "../../util/fetch.js";
    import { defaultTheme } from "../../util/profileThemes.js";

    import AboutMe from "../../components/Profile/AboutMe.svelte";
    import ProfileDetails from "../../components/Profile/ProfileDetails.svelte";

    const { userId } = $props();

    let profile = $state(null);

    onMount(async () => {
        getProfile();
    });

    // =========================================
    // GET user profile
    // =========================================
    async function getProfile() {
        const result = await fetchGet(`/api/profiles/${userId}`);

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        }

        if (result.data) {
            profile = result.data;
        }
    }

    // =====================================================================
    // SAVED THEME
    // =====================================================================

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
</script>

<!-- ==================== PROFILE PAGE THEME ==================== -->
<div
    class="profile-page"
    style:--background-color={savedTheme.background_color}
    style:--surface-color={savedTheme.surface_color}
    style:--title-bar-color={savedTheme.title_bar_color}
    style:--accent-color={savedTheme.accent_color}
    style:--surface-text-color={savedTheme.surface_text_color}
    style:--title-bar-text-color={savedTheme.title_bar_text_color}
>
    {#if profile}
        <div class="profile-layout">
            <!-- ==================== LEFT COLUMN ==================== -->

            <aside class="profile-column">
                <!-- PROFILE -->
                <ProfileDetails {profile} isOwnProfile={false} />
            </aside>

            <!-- ==================== CENTER COLUMN ==================== -->

            <div class="profile-column">
                <!-- ABOUT ME -->
                <AboutMe bio={profile.bio} isOwnProfile={false} />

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
