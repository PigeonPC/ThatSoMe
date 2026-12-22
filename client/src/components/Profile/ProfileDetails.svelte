<script>
    // --------------------- PROFILE DETAILS ---------------------
    // Name, mood, status and editing (only own profile)

    const { profile, moods, isOwnProfile, onSaveProfile } = $props();

    let isEditing = $state(false);
    let profileDraft = $state(null);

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

        const success = await onSaveProfile(profileDraft);

        if (success) {
            isEditing = false;
        }
    }
</script>

<section class="window">
    <h1 class="window-title-bar">Profile</h1>

    <div class="window-content">
        {#if isEditing}
            <form onsubmit={saveEdit}>
                <fieldset>
                    <label for="display_name">Display name</label>
                    <input
                        type="text"
                        id="display_name"
                        required
                        bind:value={profileDraft.display_name}
                    />

                    <label for="mood">Mood</label>
                    <select id="mood" bind:value={profileDraft.mood_id}>
                        <option value={null}>No mood</option>

                        {#each moods as mood}
                            <option value={mood.id}>
                                {mood.name}
                                {mood.emoticon}
                            </option>
                        {/each}
                    </select>

                    <label for="personal_message">Personal message</label>
                    <input
                        type="text"
                        id="personal_message"
                        bind:value={profileDraft.personal_message}
                    />

                    <button type="submit">Save changes</button>

                    <button type="button" onclick={() => (isEditing = false)}>
                        Cancel
                    </button>
                </fieldset>
            </form>
        {:else}
            <h1>{profile.display_name}</h1>
            <p>@{profile.username}</p>

            {#if profile.mood_name !== undefined}
                <p>
                    Mood: {profile.mood_name ?? "No mood"}
                    {profile.mood_emoticon ?? ""}
                </p>

                <p>{profile.personal_message}</p>
            {/if}

            {#if isOwnProfile}
                <button onclick={startEditing}>Edit profile</button>
            {/if}
        {/if}
    </div>
</section>
