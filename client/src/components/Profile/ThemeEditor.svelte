<script>
    // --------------------- THEME EDIT ---------------------
    // Theme colors and presets

    import { themePresets } from "../../util/profileThemes.js";

    let { savedTheme, themeDraft = $bindable(null), onSaveTheme } = $props();

    // =========================================
    // Start profile theme editing
    // =========================================
    function startThemeEditing() {
        themeDraft = { ...savedTheme };
    }

    // =========================================
    // Save profile theme edit
    // =========================================
    async function saveThemeEdit(event) {
        event.preventDefault();

        const success = await onSaveTheme(themeDraft);

        if (success) {
            themeDraft = null;
        }
    }

    // =========================================
    // Select theme preset
    // =========================================
    function selectTheme(preset) {
        themeDraft = { ...preset.colors };
    }

</script>

<section class="window">
    <h1 class="window-title-bar">Appearance</h1>

    <div class="window-content">
        <!-- EDIT THEME -->
        {#if themeDraft}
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
                    <label for="background_color"> Background </label>

                    <div class="color-field">
                        <input
                            type="color"
                            id="background_color"
                            bind:value={themeDraft.background_color}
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
                            bind:value={themeDraft.surface_color}
                        />
                        <code>{themeDraft.surface_color}</code>
                    </div>

                    <!-- TITLE BAR -->
                    <label for="title_bar_color"> Title bar</label>

                    <div class="color-field">
                        <input
                            type="color"
                            id="title_bar_color"
                            bind:value={themeDraft.title_bar_color}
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
                    <label for="surface_text_color"> Surface text </label>

                    <div class="color-field">
                        <input
                            type="color"
                            id="surface_text_color"
                            bind:value={themeDraft.surface_text_color}
                        />
                        <code>
                            {themeDraft.surface_text_color}
                        </code>
                    </div>

                    <!-- TITLE BAR TEXT -->
                    <label for="title_bar_text_color"> Title bar text </label>

                    <div class="color-field">
                        <input
                            type="color"
                            id="title_bar_text_color"
                            bind:value={themeDraft.title_bar_text_color}
                        />
                        <code>
                            {themeDraft.title_bar_text_color}
                        </code>
                    </div>

                    <button type="submit"> Save theme </button>

                    <button
                        type="button"
                        onclick={() => (themeDraft = null)}
                    >
                        Cancel
                    </button>
                </fieldset>
            </form>
        {:else}
            <button onclick={startThemeEditing}> Edit theme </button>
        {/if}
    </div>
</section>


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
</style>