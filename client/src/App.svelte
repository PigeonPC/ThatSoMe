<script>
  import { Router, Route, Link } from "svelte-routing";
  import { onMount } from "svelte";
  import toastr from "toastr";
  import "toastr/build/toastr.min.css";

  import Home from "./pages/Home/Home.svelte";
  import Login from "./pages/Login/Login.svelte";
  import Signup from "./pages/Signup/Signup.svelte";
  import MyProfile from "./pages/MyProfile/MyProfile.svelte";
  import UserProfile from "./pages/UserProfile/UserProfile.svelte";
  import { refreshSession, user } from "./stores/authStore.js";

  const url = "";

  onMount(async () => {
    await refreshSession();
  });

  toastr.options = {
    positionClass: "toast-bottom-right",
    timeOut: 2500,
    preventDuplicates: true,
  };
</script>

<Router {url}>
  <header class="site-header">
    <div class="site-banner">
      <Link to="/" class="site-logo">ThatSoMe</Link>
    </div>

    <nav class="site-nav">
      {#if $user}
        <Link to="/">Home</Link>
        <Link to="/profile">My Profile</Link>
      {:else}
        <Link to="/login">Login</Link>
        <Link to="/signup">Sign up</Link>
      {/if}
    </nav>
  </header>

  <div>
    {#if $user}
      <Route path="/"><Home /></Route>
      <Route path="/profile"><MyProfile /></Route>
      <Route path="/profile/:userId" let:params>
        <UserProfile userId={params.userId} />
      </Route>
    {:else}
      <Route path="/login"><Login /></Route>
      <Route path="/signup"><Signup /></Route>
    {/if}
  </div>
</Router>
