// js/script.js - Final Version for your backend

const BASE_URL = "http://localhost:5000";

// ====================== USER (Auth) ======================

// Register New User
async function registerUser(name, email, password, role) {
  try {
    const res = await fetch(`${BASE_URL}/add-user`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role })
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.message || "Registration failed");

    alert("✅ Registration Successful! Please Login.");
    window.location.href = "login.html";

  } catch (err) {
    alert("Error: " + err.message);
  }
}

// Login User (We will find user by email + password)
async function loginUser(email, password) {
  try {
    // First get all users
    const res = await fetch(`${BASE_URL}/users`);
    const users = await res.json();

    // Find matching user
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      alert("❌ Wrong email or password");
      return;
    }

    // Save user in localStorage
    localStorage.setItem("currentUser", JSON.stringify(user));

    alert(`✅ Welcome ${user.name}!`);
    
    // Redirect based on role
    if (user.role.toLowerCase() === "manager") {
      window.location.href = "manager-dashboard.html";
    } else {
      window.location.href = "employee-dashboard.html";
    }

  } catch (err) {
    alert("Cannot connect to backend. Is server running?");
    console.error(err);
  }
}

// Get Current Logged-in User
function getCurrentUser() {
  const user = localStorage.getItem("currentUser");
  return user ? JSON.parse(user) : null;
}

// Logout
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

// ====================== TIMESHEET ======================

// Add New Timesheet
async function addTimesheet(date, hours, task) {
  const user = getCurrentUser();
  if (!user) return alert("Please login first");

  try {
    const res = await fetch(`${BASE_URL}/add-timesheet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.id,
        date: date,
        hours: parseFloat(hours),
        task: task,
        status: "pending"
      })
    });

    if (res.ok) {
      alert("✅ Timesheet Submitted Successfully!");
      return true;
    } else {
      alert("Failed to submit timesheet");
    }
  } catch (err) {
    alert("Error connecting to server");
  }
}

// Get All Timesheets of Current User
async function getMyTimesheets() {
  const user = getCurrentUser();
  if (!user) return [];

  try {
    const res = await fetch(`${BASE_URL}/timesheets`);
    const allTimesheets = await res.json();
    // Filter only current user's timesheets
    return allTimesheets.filter(t => t.user_id === user.id);
  } catch (err) {
    console.error(err);
    return [];
  }
}