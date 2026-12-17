<script>
    import { onMount } from "svelte";
    import { fetchGet, fetchPost } from "../../util/fetch.js";
    import { navigate } from "svelte-routing";
    import { user } from "../../stores/authStore.js";
    import toastr from "toastr";

    onMount(async () => {
        const result = await fetchGet("/auth/session");
        console.log(result);

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            user.set(null);
            navigate("/");
            return;
        }

        if (result.data) {
            user.set(result.data);
        }
    });

    async function logout() {
        const result = await fetchPost("/auth/logout");
        console.log(result);

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        }

        if (result.data) {
            toastr.success(result.data);
            user.set(null);
            navigate("/");
        }
    }
</script>

{#if $user}
    <h1>Dashboard</h1>

    <div class="dashboard-card">
        <h2>Welcome, {$user.username}!</h2>
        <p>You are now logged in</p>
        <p class="user-email">{$user.email}</p>

        <button onclick={logout}>Logout</button>
    </div>
{/if}
