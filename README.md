# EVOSKILL - Local Setup Guide

This guide will help you set up and run **EVOSKILL** on your local machine using **Visual Studio Code** (or Visual Studio).

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)
- **Git** (optional, for cloning)

## 🚀 Getting Started

### 1. Extract/Clone the Project
If you haven't already, extract the project files into a folder of your choice.

### 2. Open in Visual Studio Code
1. Open **Visual Studio Code**.
2. Go to `File > Open Folder...` and select the project root directory.

### 3. Install Dependencies
Open the integrated terminal in VS Code (`Ctrl + ` ` or `Terminal > New Terminal`) and run:
```bash
npm install
```

### 4. Configure Environment Variables
1. In the root directory, create a new file named `.env`.
2. Copy the contents from `.env.example` into `.env`.
3. Add your **Gemini API Key**:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```
   *You can get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).*

### 5. Run the Application
In the terminal, run the development command:
```bash
npm run dev
```

The application will start, and you can access it at:
**[http://localhost:3000](http://localhost:3000)**

---

## 🖥️ Using Full Visual Studio (2022+)

If you are using the full **Visual Studio** IDE instead of VS Code:
1. Open Visual Studio.
2. Select **"Open a local folder"**.
3. Choose the project directory.
4. Visual Studio should detect the `package.json`. You can right-click it and select **"Install npm Packages"**.
5. To run, open the **"Terminal"** (View > Terminal) and type `npm run dev`.

---

## 🛠️ Troubleshooting for Visual Studio

### "Command not found" or "npm is not recognized"
Ensure Node.js is correctly added to your system's `PATH` environment variable. Restart Visual Studio after installing Node.js.

### Port 3000 is already in use
If you have another app running on port 3000, you can change the port in `server.ts`:
```typescript
const PORT = 3000; // Change this to 3001 or another number
```

### Database Errors
The app uses **SQLite** (via `better-sqlite3`). It will automatically create a file named `skillfuture.db` in your root folder. You don't need to install a separate database server.

---

## 📦 Building for Production
To create a production-ready build:
```bash
npm run build
npm start
```

Developed by **Work Flow Wizards 2026**
