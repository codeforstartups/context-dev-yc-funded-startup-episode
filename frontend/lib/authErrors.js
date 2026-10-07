// Maps Firebase auth error codes to friendly, user-facing messages.
const MESSAGES = {
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/user-not-found": "No account found with that email.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Please choose a password with at least 6 characters.",
  "auth/popup-closed-by-user": "The Google sign-in window was closed.",
  "auth/cancelled-popup-request": "Only one sign-in window can be open at a time.",
  "auth/popup-blocked": "Your browser blocked the sign-in popup. Allow popups and try again.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/expired-action-code": "This reset link has expired. Request a new one.",
  "auth/invalid-action-code": "This reset link is invalid or has already been used.",
};

export function authErrorMessage(err) {
  const code = err?.code || "";
  return MESSAGES[code] || err?.message || "Something went wrong. Please try again.";
}
