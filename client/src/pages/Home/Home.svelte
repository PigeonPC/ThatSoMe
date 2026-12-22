<script>
    import { fetchPost } from "../../util/fetch.js";
    import { navigate } from "svelte-routing";
    import { user } from "../../stores/authStore.js";
    import toastr from "toastr";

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
            navigate("/login");
        }
    }
</script>

{#if $user}
    <h1>Home</h1>

    <div class="home-card">
        <h2>Welcome, {$user.username}!</h2>
        <p>You are now logged in</p>
        <p class="user-email">{$user.email}</p>

        <button onclick={logout}>Logout</button>
    </div>
{/if}
