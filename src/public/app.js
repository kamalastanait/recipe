const API = ""; // same origin (server serves UI + API)

const tokenPill = document.getElementById("tokenPill");
const authState = document.getElementById("authState");
const btnLogout = document.getElementById("btnLogout");
const toast = document.getElementById("toast");

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const btnProfile = document.getElementById("btnProfile");
const profileOut = document.getElementById("profileOut");

const mealCard = document.getElementById("mealCard");
const btnRandomMeal = document.getElementById("btnRandomMeal");

const recipeForm = document.getElementById("recipeForm");
const btnLoad = document.getElementById("btnLoad");
const recipesList = document.getElementById("recipesList");
const countLabel = document.getElementById("countLabel");

const tabs = document.querySelectorAll(".tab");
const panes = document.querySelectorAll(".pane");

function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

function setToken(token) {
  if (token) localStorage.setItem("token", token);
  else localStorage.removeItem("token");
  updateAuthUI();
}

function getToken() {
  return localStorage.getItem("token");
}

function updateAuthUI() {
  const token = getToken();
  if (!tokenPill || !authState) return;

  const dot = tokenPill.querySelector(".dot");
  if (!dot) return;

  if (token) {
    dot.classList.add("on");
    authState.textContent = "Logged in";
    if (btnLogout) btnLogout.style.display = "inline-block";
  } else {
    dot.classList.remove("on");
    authState.textContent = "Not logged in";
    if (btnLogout) btnLogout.style.display = "none";
  }
}

async function api(path, options = {}) {
  const token = getToken();
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(API + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

// Tabs
tabs.forEach((t) => {
  t.addEventListener("click", () => {
    tabs.forEach((x) => x.classList.remove("active"));
    t.classList.add("active");

    const name = t.dataset.tab;
    panes.forEach((p) => p.classList.remove("show"));
    if (name === "register") panes[0].classList.add("show");
    else panes[1].classList.add("show");
  });
});

// Register
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = new FormData(registerForm);
    const body = {
      username: form.get("username"),
      email: form.get("email"),
      password: form.get("password")
    };

    try {
      const data = await api("/api/auth/register", { method: "POST", body: JSON.stringify(body) });
      setToken(data.token);
      showToast("Kamal account created ✅");
    } catch (err) {
      if (profileOut) profileOut.textContent = err.message;
      showToast(err.message);
    }
  });
}

// Login
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = new FormData(loginForm);
    const body = { email: form.get("email"), password: form.get("password") };

    try {
      const data = await api("/api/auth/login", { method: "POST", body: JSON.stringify(body) });
      setToken(data.token);
      showToast("Kamal logged in ✅");
    } catch (err) {
      if (profileOut) profileOut.textContent = err.message;
      showToast(err.message);
    }
  });
}

// Logout
if (btnLogout) {
  btnLogout.addEventListener("click", () => {
    setToken(null);
    if (profileOut) profileOut.textContent = "Profile output…";
    if (mealCard) mealCard.style.display = "none";
    if (recipesList) recipesList.innerHTML = "";
    if (countLabel) countLabel.textContent = "0 items";
    showToast("Logged out");
  });
}

// Profile
if (btnProfile) {
  btnProfile.addEventListener("click", async () => {
    try {
      const data = await api("/api/users/me");
      if (profileOut) profileOut.textContent = JSON.stringify(data, null, 2);
      showToast("Profile loaded ✅");
    } catch (err) {
      if (profileOut) profileOut.textContent = err.message;
      showToast(err.message);
    }
  });
}

// Create recipe
if (recipeForm) {
  recipeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = new FormData(recipeForm);

    const ingredients = (form.get("ingredients") || "").split("\n").map(s => s.trim()).filter(Boolean);
    const steps = (form.get("steps") || "").split("\n").map(s => s.trim()).filter(Boolean);
    const tags = (form.get("tags") || "").split(",").map(s => s.trim()).filter(Boolean);

    const body = {
      title: form.get("title"),
      description: form.get("description") || "",
      cookingTimeMinutes: Number(form.get("cookingTimeMinutes") || 0),
      servings: Number(form.get("servings") || 1),
      ingredients,
      steps,
      tags,
      imageUrl: form.get("imageUrl") || ""
    };

    try {
      await api("/api/resource", { method: "POST", body: JSON.stringify(body) });
      showToast("Recipe created 🍯");
      await loadRecipes();
      recipeForm.reset();
    } catch (err) {
      if (profileOut) profileOut.textContent = err.message;
      showToast(err.message);
    }
  });
}

// Load recipes
if (btnLoad) btnLoad.addEventListener("click", loadRecipes);

async function loadRecipes() {
  try {
    const data = await api("/api/resource");
    const recipes = data.recipes || [];
    if (countLabel) countLabel.textContent = `${recipes.length} items`;
    if (recipesList) recipesList.innerHTML = recipes.map(renderRecipe).join("");
    showToast("Recipes loaded ✅");
  } catch (err) {
    if (profileOut) profileOut.textContent = `LOAD ERROR: ${err.message}\n\n(If 401 — do Login first)`;
    showToast(err.message);
  }
}

function renderRecipe(r) {
  const safe = (s) => (s || "").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const tags = (r.tags || []).map(t => `<span class="badge">#${safe(t)}</span>`).join(" ");
  return `
    <div class="recipe">
      <h4>${safe(r.title)}</h4>
      <div class="meta">
        <span class="badge">⏱ ${r.cookingTimeMinutes || 0} min</span>
        <span class="badge">🍽 ${r.servings || 1} servings</span>
        ${tags}
      </div>
      <p class="muted">${safe(r.description || "")}</p>
    </div>
  `;
}

// ✅ External random meal (pretty card)
if (btnRandomMeal) {
  btnRandomMeal.addEventListener("click", async () => {
    try {
      const data = await api("/api/external/random-meal");
      const meal = data.meal;

      if (!meal) {
        showToast("No meal returned");
        return;
      }

      // Build ingredients list from strIngredient1..20 + strMeasure1..20
      const items = [];
      for (let i = 1; i <= 20; i++) {
        const ing = (meal[`strIngredient${i}`] || "").trim();
        const meas = (meal[`strMeasure${i}`] || "").trim();
        if (ing) items.push(`${meas ? meas + " " : ""}${ing}`);
      }

      if (mealCard) {
        mealCard.style.display = "block";
        const instr = (meal.strInstructions || "No instructions")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;");

        mealCard.innerHTML = `
          <div class="meal-head">
            <img class="meal-img" src="${meal.strMealThumb || ""}" alt="Meal image">
            <div>
              <h3 class="meal-title">${meal.strMeal || "Random meal"}</h3>
              <p class="meal-sub">
                ${meal.strCategory ? `Category: <b>${meal.strCategory}</b>` : ""}
                ${meal.strArea ? ` • Area: <b>${meal.strArea}</b>` : ""}
              </p>
              <div class="meal-links">
                ${meal.strSource ? `<a href="${meal.strSource}" target="_blank">Source</a>` : ""}
                ${meal.strYoutube ? `<a href="${meal.strYoutube}" target="_blank">YouTube</a>` : ""}
              </div>
            </div>
          </div>

          <div class="meal-grid">
            <div class="meal-box">
              <h4>Ingredients</h4>
              <ul class="meal-list">
                ${items.map(x => `<li>${x}</li>`).join("")}
              </ul>
            </div>

            <div class="meal-box">
              <h4>Instructions</h4>
              <p class="meal-text">${instr}</p>
            </div>
          </div>
        `;
      }

      // small debug output
      if (profileOut) {
        profileOut.textContent = JSON.stringify(
          {
            name: meal.strMeal,
            category: meal.strCategory,
            area: meal.strArea,
            ingredientsCount: items.length
          },
          null,
          2
        );
      }

      showToast("Random meal loaded 🍲");
    } catch (err) {
      if (profileOut) profileOut.textContent = `EXTERNAL ERROR: ${err.message}`;
      showToast(err.message);
    }
  });
} else {
  if (profileOut) {
    profileOut.textContent = 'btnRandomMeal not found. Update index.html (missing id="btnRandomMeal").';
  }
}

updateAuthUI();
