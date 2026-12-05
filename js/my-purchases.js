// SUPABASE CONFIGURATION
const SUPABASE_URL = "https://vvcpfmlhfebslazoczlz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KwNZ1Oag_b8577sAxYF3jg_IKvAL9SO";

// CONNECT TO SUPABASE
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
// TEST SUPABASE CONNECTION
supabaseClient.auth.getSession().then(function(/** @type {any} */ result) {
  console.log("My Purchases Supabase connection ready!");
  console.log("Session:", result.data.session);
});

// LOAD CUSTOMER PURCHASES
purchasesContainer.textContent = "Loading your purchases...";

const { data: purchases, error: purchasesError } =
  await supabaseClient
    .from("purchases")
    .select("id, product_id, canva_link, granted_at, products(name)")
    .order("granted_at", { ascending: false });

if (purchasesError) {
  console.error("PURCHASES ERROR:", purchasesError.message);
  purchasesContainer.textContent =
    "Unable to load your purchases. Please try again.";
  return;
}

if (!purchases || purchases.length === 0) {
  purchasesContainer.textContent =
    "You have no purchased templates yet.";
  return;
}

purchasesContainer.innerHTML = "";

purchases.forEach(function(/** @type {any} */ purchase) {
  const card = document.createElement("div");
  card.className = "purchase-card";

  const title = document.createElement("h3");
  title.textContent =
    purchase.products?.name || "Digital Template";

  
card.appendChild(title);

// CANVA TEMPLATE ACCESS BUTTON
if (purchase.canva_link) {
  const accessButton = document.createElement("a");

  accessButton.textContent = "Access Your Template";
  accessButton.href = purchase.canva_link;
  accessButton.target = "_blank";
  accessButton.rel = "noopener noreferrer";
  accessButton.className = "purchase-access-btn";

  card.appendChild(accessButton);
}

purchasesContainer.appendChild(card);

});

// CHECK CUSTOMER LOGIN
async function loadCustomerPurchases() {
  purchasesContainer.textContent = "Checking your account...";

  const { data, error } = await supabaseClient.auth.getUser();

  if (error || !data.user) {
    purchasesContainer.innerHTML = `
      <p>Please log in to view your purchases.</p>
      <a href="index.html">Go to Login</a>
    `;
    return;
  }

  purchasesContainer.textContent =
    "Welcome! Your account is verified. Loading purchases...";
}

loadCustomerPurchases();
