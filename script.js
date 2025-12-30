// EmailJS Configuration
// IMPORTANT: Replace these with your EmailJS credentials
// Sign up at https://www.emailjs.com/ and get your keys
const EMAILJS_PUBLIC_KEY = "e-2xfNsfrYOE73Ac-" // Replace with your public key
const EMAILJS_SERVICE_ID = "service_5yltfse" // Replace with your service ID
const EMAILJS_TEMPLATE_ID = "template_21j7q86" // Replace with your template ID

// Declare the emailjs variable
const emailjs = window.emailjs

// Initialize EmailJS
if (EMAILJS_PUBLIC_KEY !== "e-2xfNsfrYOE73Ac-") {
  emailjs.init(EMAILJS_PUBLIC_KEY)
}

// State management
let goals = JSON.parse(localStorage.getItem("goals2026")) || []
let currentFilter = "all"
let isDarkMode = localStorage.getItem("darkMode") === "true"

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  initializeDarkMode()
  setupEventListeners()
  renderGoals()
  checkReminders()
  // Check reminders every hour
  setInterval(checkReminders, 3600000)
})

// Dark mode toggle
function initializeDarkMode() {
  if (isDarkMode) {
    document.documentElement.setAttribute("data-theme", "dark")
    document.getElementById("darkModeToggle").textContent = "☀️"
  }
}

document.getElementById("darkModeToggle").addEventListener("click", () => {
  isDarkMode = !isDarkMode
  localStorage.setItem("darkMode", isDarkMode)
  document.documentElement.setAttribute("data-theme", isDarkMode ? "dark" : "light")
  document.getElementById("darkModeToggle").textContent = isDarkMode ? "☀️" : "🌙"
})

// Event listeners setup
function setupEventListeners() {
  // Form submission
  document.getElementById("goalForm").addEventListener("submit", handleGoalSubmit)

  // Timeframe selector
  document.getElementById("timeframe").addEventListener("change", (e) => {
    const customDateGroup = document.getElementById("customDateGroup")
    customDateGroup.style.display = e.target.value === "custom" ? "block" : "none"
  })

  // Add todo button
  document.getElementById("addTodoBtn").addEventListener("click", addTodoItem)

  // Filter buttons
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"))
      e.target.classList.add("active")
      currentFilter = e.target.dataset.filter
      renderGoals()
    })
  })
}

// Add new todo item input
function addTodoItem() {
  const todoList = document.getElementById("todoList")
  const todoItem = document.createElement("div")
  todoItem.className = "todo-item"
  todoItem.innerHTML = `
        <input type="text" class="todo-input" placeholder="Task ${todoList.children.length + 1}">
        <button type="button" class="remove-todo">×</button>
    `

  todoItem.querySelector(".remove-todo").addEventListener("click", () => {
    if (todoList.children.length > 1) {
      todoItem.remove()
    } else {
      showNotification("You need at least one task!", "error")
    }
  })

  todoList.appendChild(todoItem)
}

// Handle form submission
function handleGoalSubmit(e) {
  e.preventDefault()

  const title = document.getElementById("goalTitle").value.trim()
  const description = document.getElementById("goalDescription").value.trim()
  const timeframe = document.getElementById("timeframe").value
  const customDate = document.getElementById("customDate").value
  const email = document.getElementById("email").value.trim()

  // Validate email
  if (!isValidEmail(email)) {
    showNotification("Please enter a valid email address", "error")
    return
  }

  // Get todos
  const todos = Array.from(document.querySelectorAll(".todo-input"))
    .map((input) => input.value.trim())
    .filter((todo) => todo !== "")

  if (todos.length === 0) {
    showNotification("Please add at least one task", "error")
    return
  }

  // Calculate deadline
  const deadline = calculateDeadline(timeframe, customDate)

  if (!deadline) {
    showNotification("Please select a valid deadline", "error")
    return
  }

  // Create goal object
  const goal = {
    id: Date.now(),
    title,
    description,
    todos,
    timeframe,
    deadline: deadline.toISOString(),
    email,
    createdAt: new Date().toISOString(),
    remindersSent: [],
  }

  goals.push(goal)
  saveGoals()
  renderGoals()

  // Reset form
  document.getElementById("goalForm").reset()
  document.getElementById("customDateGroup").style.display = "none"
  resetTodoList()

  showNotification("Goal added successfully! 🎉", "success")

  // Check if reminders should be sent immediately
  checkReminders()
}

// Calculate deadline based on timeframe
function calculateDeadline(timeframe, customDate) {
  const now = new Date()
  let deadline

  switch (timeframe) {
    case "daily":
      deadline = new Date(now)
      deadline.setDate(deadline.getDate() + 1)
      deadline.setHours(23, 59, 59)
      break
    case "weekly":
      deadline = new Date(now)
      deadline.setDate(deadline.getDate() + 7)
      deadline.setHours(23, 59, 59)
      break
    case "monthly":
      deadline = new Date(now)
      deadline.setMonth(deadline.getMonth() + 1)
      deadline.setHours(23, 59, 59)
      break
    case "custom":
      if (!customDate) return null
      deadline = new Date(customDate)
      deadline.setHours(23, 59, 59)
      break
    default:
      return null
  }

  return deadline
}

// Reset todo list to one item
function resetTodoList() {
  const todoList = document.getElementById("todoList")
  todoList.innerHTML = `
        <div class="todo-item">
            <input type="text" class="todo-input" placeholder="Task 1">
            <button type="button" class="remove-todo">×</button>
        </div>
    `
  setupTodoRemoveButtons()
}

function setupTodoRemoveButtons() {
  document.querySelectorAll(".remove-todo").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const todoList = document.getElementById("todoList")
      if (todoList.children.length > 1) {
        e.target.parentElement.remove()
      } else {
        showNotification("You need at least one task!", "error")
      }
    })
  })
}

// Render goals
function renderGoals() {
  const container = document.getElementById("goalsContainer")

  // Filter goals
  let filteredGoals = goals
  if (currentFilter !== "all") {
    filteredGoals = goals.filter((goal) => goal.timeframe === currentFilter)
  }

  if (filteredGoals.length === 0) {
    container.innerHTML = '<p class="empty-state">No goals found. Add your first goal above! 🚀</p>'
    return
  }

  container.innerHTML = filteredGoals
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .map((goal) => createGoalCard(goal))
    .join("")

  // Add event listeners to action buttons
  document.querySelectorAll(".delete-goal").forEach((btn) => {
    btn.addEventListener("click", () => deleteGoal(Number.parseInt(btn.dataset.id)))
  })
}

// Create goal card HTML
function createGoalCard(goal) {
  const deadline = new Date(goal.deadline)
  const now = new Date()
  const daysUntil = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24))

  let status = "upcoming"
  let statusText = `${daysUntil} days remaining`
  let cardClass = ""

  if (daysUntil < 0) {
    status = "overdue"
    statusText = `${Math.abs(daysUntil)} days overdue`
    cardClass = "overdue"
  } else if (daysUntil <= 7) {
    status = "due-soon"
    statusText = daysUntil === 0 ? "Due today!" : `${daysUntil} days remaining`
    cardClass = "due-soon"
  }

  // Calculate progress (based on time elapsed)
  const created = new Date(goal.createdAt)
  const totalDuration = deadline - created
  const elapsed = now - created
  const progress = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100))

  const todosList = goal.todos.map((todo) => `<li>${todo}</li>`).join("")

  return `
        <div class="goal-card ${cardClass}">
            <div class="goal-header">
                <h3>${goal.title}</h3>
                <div class="goal-actions">
                    <button class="delete-goal" data-id="${goal.id}" title="Delete goal">🗑️</button>
                </div>
            </div>
            ${goal.description ? `<p class="goal-description">${goal.description}</p>` : ""}
            <div class="goal-tasks">
                <h4>Tasks:</h4>
                <ul>${todosList}</ul>
            </div>
            <div class="goal-meta">
                <span class="meta-item">
                    <span class="badge ${status}">${statusText}</span>
                </span>
                <span class="meta-item">📅 ${deadline.toLocaleDateString()}</span>
                <span class="meta-item">📧 ${goal.email}</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
        </div>
    `
}

// Delete goal
function deleteGoal(id) {
  if (confirm("Are you sure you want to delete this goal?")) {
    goals = goals.filter((goal) => goal.id !== id)
    saveGoals()
    renderGoals()
    showNotification("Goal deleted", "success")
  }
}

// Check reminders and send emails
function checkReminders() {
  const now = new Date()

  goals.forEach((goal) => {
    const deadline = new Date(goal.deadline)
    const daysUntil = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24))

    // Check if reminder should be sent (7 days, 3 days, or 1 day)
    const reminderDays = [7, 3, 1]

    reminderDays.forEach((days) => {
      if (daysUntil === days && !goal.remindersSent.includes(days)) {
        sendReminderEmail(goal, days)
        goal.remindersSent.push(days)
      }
    })
  })

  saveGoals()
}

// Send reminder email using EmailJS
function sendReminderEmail(goal, daysRemaining) {
  // Check if EmailJS is configured
  if (EMAILJS_PUBLIC_KEY === "YOUR_PUBLIC_KEY") {
    console.log(`Reminder would be sent for goal "${goal.title}" - ${daysRemaining} days remaining`)
    console.log("Please configure EmailJS to enable email reminders")
    return
  }

  const templateParams = {
    to_email: goal.email,
    goal_title: goal.title,
    goal_description: goal.description || "No description provided",
    deadline: new Date(goal.deadline).toLocaleDateString(),
    days_remaining: daysRemaining,
    tasks: goal.todos.join(", "),
    message:
      daysRemaining === 1
        ? "⏰ Your deadline is tomorrow! Time to finish up!"
        : `⏰ You have ${daysRemaining} days remaining. Keep up the great work!`,
  }

  emailjs
    .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
    .then((response) => {
      console.log("Reminder email sent successfully!", response.status, response.text)
    })
    .catch((error) => {
      console.error("Failed to send reminder email:", error)
    })
}

// Save goals to localStorage
function saveGoals() {
  localStorage.setItem("goals2026", JSON.stringify(goals))
}

// Validate email format
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Show notification toast
function showNotification(message, type = "success") {
  const notification = document.getElementById("notification")
  notification.textContent = message
  notification.className = `notification ${type}`
  notification.classList.add("show")

  setTimeout(() => {
    notification.classList.remove("show")
  }, 3000)
}
