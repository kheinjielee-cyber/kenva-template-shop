
// SUPABASE CONFIGURATION
const SUPABASE_URL = "https://vvcpfmlhfebslazoczlz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KwNZ1Oag_b8577sAxYF3jg_IKvAL9SO";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KwNZ1Oag_b8577sAxYF3jg_IKvAL9SO";
// CONNECT TO SUPABASE
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// PASSWORD RESET FORM
const resetPasswordForm = document.getElementById("resetPasswordForm");
const resetMessage = document.getElementById("resetMessage");

resetPasswordForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const newPassword = document.getElementById("newPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (newPassword.length < 8) {
    resetMessage.textContent = "Password must be at least 8 characters.";
    return;
  }

  if (newPassword !== confirmPassword) {
    resetMessage.textContent = "Passwords do not match.";
    return;
  }

  resetMessage.textContent = "Updating your password...";

  const { error } = await supabaseClient.auth.updateUser({
    password: newPassword
  });

  if (error) {
    resetMessage.textContent = error.message;
    return;
  }

  resetMessage.textContent =
    "Password updated successfully! You can now log in.";

  resetPasswordForm.reset();
});
