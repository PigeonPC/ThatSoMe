<script>
    // --------------------- ABOUT ME ---------------------
    // Bio and editing bio

    const { bio, isOwnProfile, onSaveBio } = $props();

    let isEditingBio = $state(false);
    let bioDraft = $state("");

    // =========================================
    // Start editing bio
    // =========================================
    function startBioEditing() {
        bioDraft = bio ?? "";
        isEditingBio = true;
    }

    // =========================================
    // Save bio
    // =========================================
    async function saveBioEdit(event) {
        event.preventDefault();

        const success = await onSaveBio(bioDraft);

        if (success) {
            isEditingBio = false;
        }
    }
</script>

<section class="window">
    <h1 class="window-title-bar">About me</h1>

    <div class="window-content">
        {#if isEditingBio}
            <form onsubmit={saveBioEdit}>
                <fieldset>
                    <textarea aria-label="Bio" bind:value={bioDraft}></textarea>

                    <button type="submit">Save changes</button>

                    <button
                        type="button"
                        onclick={() => (isEditingBio = false)}
                    >
                        Cancel
                    </button>
                </fieldset>
            </form>
        {:else}
            <p>{bio}</p>

            {#if isOwnProfile}
                <button onclick={startBioEditing}>Edit bio</button>
            {/if}
        {/if}
    </div>
</section>
