// src/index.js entry point for webpack [currently deactivated, using "./dist/main.js"]

console.log("Webpack app started");

// Example: show something on the page
const app = document.createElement("div");
app.textContent = "Task Manager A2 is running!";
app.style.fontSize = "24px";
app.style.fontFamily = "Arial, sans-serif";
app.style.margin = "20px";

document.body.appendChild(app);