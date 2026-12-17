<script>
    import { fetchPost } from "../../util/fetch.js";
    import { navigate } from "svelte-routing";
    import toastr from "toastr";

    let email = $state("");
    let password = $state("");

    async function login(event) {
        event.preventDefault();

        const result = await fetchPost('/auth/login', {email, password});
        console.log(result);

        if (result.errorMessage) {
            toastr.error(result.errorMessage);
            return;
        } 
        
        if (result.data) {
            toastr.success(result.data);
            navigate("/dashboard");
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
