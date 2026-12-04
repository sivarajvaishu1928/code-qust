import {
  auth,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  firebaseConfigured,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword
} from "./firebase-auth.js";

const emailForm = document.getElementById("emailForm");
const emailSubmit = document.getElementById("emailSubmit");
const emailMode = document.getElementById("emailMode");
const resetPasswordButton = document.getElementById("resetPassword");
const status = document.getElementById("authStatus");
const returnToParam = new URLSearchParams(window.location.search).get("returnTo");

let isCreatingAccount = false;

function getSafeReturnTo() {
  const fallback = "index%20backup.html#home";
  if (!returnToParam) return fallback;
  try {
    const target = new URL(returnToParam, window.location.href);
    if (target.origin !== window.location.origin || target.pathname.endsWith("/login.html")) {
      return fallback;
    }
    return target.href;
  } catch {
    return fallback;
  }
}

function showStatus(message, kind = "") {
  status.className = `status${kind ? ` ${kind}` : ""}`;
  status.textContent = message;
}

function clearStatus() {
  status.className = "status";
  status.textContent = "";
}

function showSetupRequirements() {
  showStatus(
    window.location.protocol === "file:"
      ? "Firebase sign-in needs a local web server or an HTTPS website. Open this site using localhost or its deployed HTTPS address."
      : "Firebase is not configured. Check firebase-config.js and your Firebase project settings.",
    "error"
  );
}

function readableAuthError(error) {
  const messages = {
    "auth/invalid-email": "Enter a valid email address.",
    "auth/missing-password": "Enter your password.",
    "auth/weak-password": "Choose a password with at least 6 characters.",
    "auth/email-already-in-use": "An account already uses this email. Sign in instead.",
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/user-not-found": "No account was found for this email. Create an account or check the address.",
    "auth/wrong-password": "The email or password is incorrect.",
    "auth/too-many-requests": "Too many attempts. Wait a little while and try again.",
    "auth/operation-not-allowed": "Enable this sign-in method in Firebase Authentication settings.",
    "auth/unauthorized-domain": "Add this website's hostname to the authorized domains in Firebase Authentication settings.",
    "auth/network-request-failed": "A network error interrupted sign-in. Check your connection and try again."
  };
  return messages[error.code] || `Sign-in failed: ${error.message || "Please try again."}`;
}

function setFormAvailability(enabled) {
  emailSubmit.disabled = !enabled;
  emailMode.disabled = false;
  resetPasswordButton.disabled = !enabled;
}

document.querySelectorAll("#emailForm input")
  .forEach(input => input.addEventListener("input", clearStatus));

emailMode.addEventListener("click", () => {
  isCreatingAccount = !isCreatingAccount;
  emailSubmit.textContent = isCreatingAccount ? "Create email account" : "Sign in with email";
  emailMode.textContent = isCreatingAccount
    ? "Already registered? Sign in"
    : "New here? Create an account";
  document.getElementById("password").autocomplete =
    isCreatingAccount ? "new-password" : "current-password";
  clearStatus();
});

emailForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!firebaseConfigured || !auth) {
    showSetupRequirements();
    return;
  }
  showStatus(isCreatingAccount ? "Creating your account…" : "Signing in…");
  emailSubmit.disabled = true;
  emailMode.disabled = true;
  resetPasswordButton.disabled = true;
  try {
    await setPersistence(auth, browserLocalPersistence);
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    if (isCreatingAccount) {
      await createUserWithEmailAndPassword(auth, email, password);
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    showStatus("Signed in. Opening CODE QUEST…", "success");
    window.location.replace(getSafeReturnTo());
  } catch (error) {
    console.error("Email sign-in failed.", error);
    showStatus(readableAuthError(error), "error");
  } finally {
    emailSubmit.disabled = false;
    emailMode.disabled = false;
    resetPasswordButton.disabled = false;
  }
});

resetPasswordButton.addEventListener("click", async () => {
  if (!firebaseConfigured || !auth) {
    showSetupRequirements();
    return;
  }
  const email = document.getElementById("email").value.trim();
  if (!email) {
    showStatus("Enter your email address first so Firebase knows where to send the reset link.", "error");
    document.getElementById("email").focus();
    return;
  }
  resetPasswordButton.disabled = true;
  showStatus("Sending password reset email…");
  try {
    await sendPasswordResetEmail(auth, email);
    showStatus("If an account exists for that address, Firebase has sent a password reset email.", "success");
  } catch (error) {
    console.error("Password reset request failed.", error);
    showStatus(readableAuthError(error), "error");
  } finally {
    resetPasswordButton.disabled = false;
  }
});

window.authPageReady = true;
window.clearTimeout(window.authPageFallback);

if (window.location.protocol !== "file:" && firebaseConfigured && auth) {
  setFormAvailability(true);
  onAuthStateChanged(auth, user => {
    if (user) {
      window.location.replace(getSafeReturnTo());
    }
  }, error => {
    console.error("Could not check the current sign-in.", error);
    showStatus("Could not contact Firebase. Check your internet connection and project configuration.", "error");
  });
}

if (window.location.protocol === "file:" || !firebaseConfigured || !auth) {
  setFormAvailability(true);
  clearStatus();
}
