// ======================
// SUPABASE SETUP
// ======================

const supabaseUrl = "https://ptbecjlfjtybfjxwzxha.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0YmVjamxmanR5YmZqeHd6eGhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODExNDUwODEsImV4cCI6MjA5NjcyMTA4MX0.4Dwfc_jKxJj22ix_2Ad1n2gzhmiVC4oYu5KLvbgg96M";

const client = window.supabase.createClient(
  supabaseUrl,
  supabaseKey
);

// ======================
// TAB SWITCH (SIGN IN / SIGN UP)
// ======================

const signinTab =
document.getElementById("signinTab");

const signupTab =
document.getElementById("signupTab");

const signinForm =
document.getElementById("signinForm");

const signupForm =
document.getElementById("signupForm");

signinTab.onclick = () => {
signinTab.classList.add("active");
signupTab.classList.remove("active");

signinForm.style.display = "block";
signupForm.style.display = "none";
};

signupTab.onclick = () => {
signupTab.classList.add("active");
signinTab.classList.remove("active");

signupForm.style.display = "block";
signinForm.style.display = "none";
};

// ======================
// SIGN UP
// ======================

signupForm.addEventListener("submit", async (e) => {
e.preventDefault();

const name = e.target[0].value;
const email = e.target[1].value;
const password = e.target[2].value;

const { data, error } = await client.auth.signUp({
email,
password,
options: {
data: {
full_name: name
}
}
});

if (error) {
alert(error.message);
} else {
alert("Check your email to verify your account!");
signupForm.reset();
}
});

// ======================
// SIGN IN
// ======================

signinForm.addEventListener("submit", async (e) => {
e.preventDefault();

const email = e.target[0].value;
const password = e.target[1].value;

const { data, error } = await client.auth.signInWithPassword({
email,
password
});

if (error) {
alert(error.message);
} else {
window.location.href = "dashboard.html";
}
});

// ======================
// GOOGLE LOGIN
// ======================

const googleBtn = document.querySelector(".google-btn");

if (googleBtn) {
googleBtn.addEventListener("click", async () => {

const { error } = await client.auth.signInWithOAuth({
provider: "google",
options: {
redirectTo: window.location.origin + "/dashboard.html"
}
});

if (error) {
alert(error.message);
}

});
}

// ======================
// AUTO LOGIN CHECK
// ======================

window.addEventListener("load", async () => {

const { data } = await client.auth.getUser();

if (data?.user) {
window.location.href = "dashboard.html";
}

});


// ======================
// PRELOADER READY
// ======================

window.addEventListener(
"load",
()=>{

document.body.classList.add(
"loaded"
);

}
);
window.addEventListener("load",()=>{

const preloader =
document.getElementById("preloader");

setTimeout(()=>{

preloader.classList.add("hide");

setTimeout(()=>{

preloader.remove();

},600);

},1000);

});