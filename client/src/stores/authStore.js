import { writable } from "svelte/store";
import { fetchGet } from "../util/fetch.js";

export const user = writable(null);

export async function refreshSession() {
    const result = await fetchGet("/auth/session");

    if (result.data) {
        user.set(result.data);
        return true;
    }

    user.set(null);
    return false;
}