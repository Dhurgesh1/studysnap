const client = window.supabase.createClient(
"https://ptbecjlfjtybfjxwzxha.supabase.co",
"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0YmVjamxmanR5YmZqeHd6eGhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODExNDUwODEsImV4cCI6MjA5NjcyMTA4MX0.4Dwfc_jKxJj22ix_2Ad1n2gzhmiVC4oYu5KLvbgg96M"

);

// AUTH CHECK
window.onload = async () => {
const { data: { session } } = await client.auth.getSession();
if (!session) window.location.href = "login.html";
};

// LOGOUT
document.getElementById("logout").onclick = async () => {
await client.auth.signOut();
window.location.href = "login.html";
};

// TAB SWITCH
function showTab(id){
document.querySelectorAll(".section").forEach(s=>s.classList.remove("active"));
document.getElementById(id).classList.add("active");
}

// CHAT SYSTEM
const chatBox = document.getElementById("chatBox");

document.getElementById("sendBtn").onclick = async () => {

const input = document.getElementById("userInput");
const text = input.value;

if(!text) return;

// user msg
chatBox.innerHTML += `<div class="msg user">${text}</div>`;

// AI fake response (later we connect AI)
let response = "I can analyze your notes, generate quizzes, or summarize PDFs.";

if(text.includes("quiz")){
response = "Generating quiz from your notes...";
}

if(text.includes("summary")){
response = "Summarizing your uploaded content...";
}

chatBox.innerHTML += `<div class="msg ai">${response}</div>`;

input.value = "";
};