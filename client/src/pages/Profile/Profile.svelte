<script>
    import { onMount } from "svelte";
    import { fetchGet, fetchPost, fetchPatch } from "../../util/fetch.js";
    import { navigate } from "svelte-routing";
    import toastr from "toastr";

    let profile = $state(null);
    let isEditing = $state(false);
    let profileDraft = $state(null);
    let moods = $state([]);

    onMount(async () => {
        getProfile();
        getMoods();
    });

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

    function startEditing() {
        profileDraft = { ...profile };
        isEditing = true;
    }

    async function saveEdit(event) {
        event.preventDefault();

        const result = await fetchPatch("/api/profiles/me", {
            display_name: profileDraft.display_name,
            personal_message: profileDraft.personal_message,
            bio: profileDraft.bio,
            mood_id: profileDraft.mood_id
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
</script>

{#if profile}
    <h1>{profile.display_name}</h1>
    <p>{profile.username}</p>
    <p>{profile.personal_message}</p>
    <span>{profile.mood_name} {profile.mood_emoticon}</span>
    <p>{profile.bio}</p>

    {#if isEditing}
        <form onsubmit={saveEdit}>
            <fieldset>
                <label for="display_name">Display Name</label>
                <input
                    type="text"
                    id="display_name"
                    required
                    bind:value={profileDraft.display_name}
                />

                <label for="personal_message">Personal Message</label>
                <input
                    type="text"
                    id="personal_message"
                    bind:value={profileDraft.personal_message}
                />

                <label for="bio">Bio</label>
                <textarea id="bio" bind:value={profileDraft.bio}></textarea>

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

                <button type="submit">Save changes</button>
                <button type="button" onclick={() => (isEditing = false)}>
                    Cancel
                </button>
            </fieldset>
        </form>
    {:else}
        <button onclick={startEditing}> Edit profile </button>
    {/if}
{/if}
