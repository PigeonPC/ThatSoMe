<script>
  import { Router, Route, Link } from "svelte-routing";
  import Home from "./pages/Home/Home.svelte";
  import Login from "./pages/Login/Login.svelte";
  import Signup from "./pages/Signup/Signup.svelte";
  import Profile from "./pages/Profile/Profile.svelte";
  import { user } from "./stores/authStore.js";
  import { onMount } from "svelte";
  import { fetchGet } from "./util/fetch.js";
  
  import toastr from "toastr";
  import "toastr/build/toastr.min.css";
  

  const url = "";

  onMount(async () => {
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
    <Route path="/login"><Login /></Route>
    <Route path="/signup"><Signup /></Route>
    <Route path="/"><Home /></Route>
    <Route path="/profile"><Profile /></Route>
  </div>
</Router>
