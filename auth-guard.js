import {
  auth,
  firebaseConfigured,
  onAuthStateChanged,
  signOut
} from "./firebase-auth.js";

const pendingClass = "auth-pending";
const root = document.documentElement;
const returnTo = window.location.pathname + window.location.search + window.location.hash;

function showAuthError(message) {
  window.clearTimeout(window.authGuardFallback);
  root.classList.remove(pendingClass);
  let notice = document.getElementById("authGuardNotice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "authGuardNotice";
    notice.style.cssText =
      "position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:24px;background:#080b18;color:#f4f5ff;font:16px/1.6 Arial,sans-serif;text-align:center";
    document.body.appendChild(notice);
  }
  notice.innerHTML = "";
  const content = document.createElement("div");
  content.style.maxWidth = "520px";
  const heading = document.createElement("h1");
  heading.textContent = "Sign-in verification unavailable";
  const detail = document.createElement("p");
  detail.textContent = message;
  const link = document.createElement("a");
  link.href = `login.html?returnTo=${encodeURIComponent(returnTo)}`;
  link.textContent = "Open sign in";
  link.style.color = "#38bdf8";
  content.append(heading, detail, link);
  notice.appendChild(content);
}

if (!firebaseConfigured || !auth) {
  window.location.replace(`login.html?setup=1&returnTo=${encodeURIComponent(returnTo)}`);
} else if (window.location.protocol === "file:") {
  showAuthError("Firebase sign-in requires a local web server or an HTTPS website. Open CODE QUEST using localhost or its deployed HTTPS address.");
} else {
  try {
    const user = await new Promise((resolve, reject) => {
      const unsubscribe = onAuthStateChanged(
        auth,
        currentUser => {
          unsubscribe();
          resolve(currentUser);
        },
        reject
      );
    });

    if (!user) {
      window.location.replace(`login.html?returnTo=${encodeURIComponent(returnTo)}`);
    } else {
      window.clearTimeout(window.authGuardFallback);
      root.classList.remove(pendingClass);
      const accountArea = document.getElementById("authAccount");
      const userLabel = document.getElementById("authUserLabel");
      if (!accountArea) {
        const header = document.querySelector("body > header") || document.querySelector("main > header");
        if (header) {
          const controls = document.createElement("div");
          controls.className = "auth-user-controls";
          controls.style.cssText =
            "display:flex;align-items:center;gap:8px;max-width:260px;min-width:0";
          const label = document.createElement("span");
          label.textContent = user.email || "Signed in";
          label.style.cssText =
            "overflow:hidden;color:#a4acc7;font-size:12px;text-overflow:ellipsis;white-space:nowrap";
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.signOut = "";
          button.textContent = "Sign out";
          button.style.cssText =
            "flex:0 0 auto;margin:0;padding:8px 10px;border:1px solid #3b4568;border-radius:9px;background:#242b48;color:#f4f5ff;font:600 12px Arial,sans-serif;cursor:pointer";
          controls.append(label, button);
          header.appendChild(controls);
        }
      }
      if (accountArea) accountArea.hidden = false;
      if (userLabel) userLabel.textContent = user.email || "Signed in";
      document.querySelectorAll("[data-sign-out]").forEach(button => {
        button.addEventListener("click", async () => {
          button.disabled = true;
          try {
            await signOut(auth);
            window.location.replace("login.html");
          } catch (error) {
            console.error("Could not sign out.", error);
            button.disabled = false;
            showAuthError("Sign out failed. Check your connection and try again.");
          }
        });
      });
    }
  } catch (error) {
    console.error("Could not verify the current sign-in.", error);
    showAuthError("Could not reach Firebase Authentication. Check your network connection and Firebase project configuration, then reload.");
  }
}
