<script>
  import { Router, Route, Link } from "svelte-routing";
  import Dashboard from "./pages/Dashboard/Dashboard.svelte";
  import Login from "./pages/Login/Login.svelte";
  import Signup from "./pages/Signup/Signup.svelte";
  import { user } from "./stores/authStore.js";
  import { onMount } from "svelte";
  import { fetchGet } from "./util/fetch.js";
  import "toastr/build/toastr.min.css";

  const url = "";

  onMount (async () => {
    const result = await fetchGet("/auth/session");
    console.log(result);

    if (result.errorMessage) {
      user.set(null);
      return;
    }

    if (result.data) {
      user.set(result.data);
    }
  });

</script>

<Router {url}>
  <nav>
    {#if $user}
      <Link to="/dashboard">Dashboard</Link>
    {:else}
      <Link to="/">Login</Link>
      <Link to="/signup">Sign up</Link>
    {/if}
  </nav>

  <div>
    <Route path="/"><Login /></Route>
    <Route path="/signup"><Signup /></Route>
    <Route path="/dashboard"><Dashboard /></Route>
  </div>
</Router>
