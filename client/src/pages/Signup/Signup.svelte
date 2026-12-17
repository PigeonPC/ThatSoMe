<script>
    import { navigate } from "svelte-routing";
    import { fetchPost } from "../../util/fetch.js";
    import toastr from "toastr";

    let email = $state("");
    let username = $state("");
    let password = $state("");

    async function signUp(event) {
        event.preventDefault();
        
        const result = await fetchPost('/auth/signup', { email, username, password });
        console.log(result);

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        }
        
        if (result.data) {
            toastr.success(result.data);
            navigate("/login");
        }
    }

</script>

<h1>Signup</h1>

<form onsubmit={signUp}>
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

        <label for="username">Username</label>
        <input
            type="text"
            id="username"
            name="username"
            autocomplete="username"
            required
            bind:value={username}
        />

        <label for="password">Password</label>
        <input
            type="password"
            id="password"
            name="password"
            required
            autocomplete="new-password"
            bind:value={password}
        />

        <button type="submit">Sign up</button>
    </fieldset>
</form>
