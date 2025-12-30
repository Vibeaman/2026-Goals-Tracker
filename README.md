# 🎯 2026 Goals Tracker

A responsive web application for tracking personal goals with automated email reminders.

## Features

- ✅ Create and manage goals with to-do tasks
- 📅 Set timeframes (daily, weekly, monthly, or custom dates)
- 📧 Automated email reminders (7, 3, and 1 day before deadline)
- 🎨 Dark mode support
- 📊 Progress tracking with visual progress bars
- 🔍 Filter goals by timeframe
- 💾 Data persists in browser localStorage
- 📱 Fully responsive design

## Setup Instructions

### 1. EmailJS Configuration (Required for Email Reminders)

To enable email reminders, you need to set up a free EmailJS account:

1. **Sign up at [EmailJS](https://www.emailjs.com/)**
   - Create a free account (200 emails/month free)

2. **Create an Email Service**
   - Go to Email Services tab
   - Click "Add New Service"
   - Choose your email provider (Gmail, Outlook, etc.)
   - Follow the connection instructions
   - Note your **Service ID**

3. **Create an Email Template**
   - Go to Email Templates tab
   - Click "Create New Template"
   - Use this template structure:

   ```
   Subject: Reminder: {{goal_title}} - {{days_remaining}} days left!

   Hi there!

   This is a friendly reminder about your goal:

   Goal: {{goal_title}}
   Description: {{goal_description}}
   Deadline: {{deadline}}
   Time Remaining: {{days_remaining}} days

   Your Tasks:
   {{tasks}}

   {{message}}

   Keep pushing forward! You've got this! 💪

   - Your 2026 Goals Tracker
   ```

   - Note your **Template ID**

4. **Get Your Public Key**
   - Go to Account > General
   - Find your **Public Key**

5. **Update script.js**
   - Open `script.js`
   - Replace the configuration at the top:

   ```javascript
   const EMAILJS_PUBLIC_KEY = 'your_public_key_here';
   const EMAILJS_SERVICE_ID = 'your_service_id_here';
   const EMAILJS_TEMPLATE_ID = 'your_template_id_here';
   ```

### 2. Running the Application

Simply open `index.html` in your web browser. No server required!

Or use a local development server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (install http-server globally first)
npx http-server
```

Then navigate to `http://localhost:8000`

## Usage

1. **Add a Goal**
   - Fill in the goal title (required)
   - Add description (optional)
   - Add to-do tasks (at least one required)
   - Select timeframe or custom date
   - Enter your email address
   - Click "Add Goal"

2. **Manage Goals**
   - View all goals in cards
   - See progress bars and status badges
   - Filter by timeframe
   - Delete goals when completed

3. **Email Reminders**
   - Automatically sent 7 days before deadline
   - Sent again 3 days before
   - Final reminder 1 day before
   - Reminders include goal details and tasks

4. **Dark Mode**
   - Toggle with the moon/sun icon in the header
   - Preference saved in browser

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Data Storage

All goals are stored in your browser's localStorage. Data persists across sessions but is device-specific.

## Technologies Used

- HTML5
- CSS3 (with CSS Variables for theming)
- Vanilla JavaScript (ES6+)
- EmailJS for email delivery
- LocalStorage API for data persistence

## Tips

- Set realistic deadlines to make the most of reminders
- Break large goals into smaller, actionable tasks
- Check your spam folder if reminders don't arrive
- Goals are checked for reminders every hour

Enjoy tracking your 2026 goals! 🚀
