<script>
    import { fetchPost } from "../../util/fetch.js";
    import { navigate } from "svelte-routing";
    import toastr from "toastr";
    import { refreshSession } from "../../stores/authStore.js";

    let email = $state("");
    let password = $state("");

    async function login(event) {
        event.preventDefault();

        const result = await fetchPost("/auth/login", { email, password });
        console.log(result);

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        }

        if (result.data) {
            const success = await refreshSession();

            if (success) {
                toastr.success(result.data);
                navigate("/");
            } else {
                toastr.error("Could not retrieve session");
            }
        }
    }
</script>

<h1>Login</h1>

<form onsubmit={login}>
    <fieldset>
        <label for="email">Email</label>
        <input
            type="email"
            id="email"
            name="email"
            autocomplete="email"
            required
            placeholder="you@example.com"
            bind:value={email}
        />

        <label for="password">Password</label>
        <input
            type="password"
            id="password"
            name="password"
            required
            autocomplete="current-password"
            bind:value={password}
        />

        <button type="submit">Login</button>
    </fieldset>
</form>
