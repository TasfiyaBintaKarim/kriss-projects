# React/Node.js Setup Guide

## Step 1: Install Node.js ✅

### Windows Installation:
1. Go to https://nodejs.org/
2. Download **LTS (Long Term Support)** version
3. Run the installer and follow the prompts
4. **Important:** Check "Add to PATH" during installation
5. Restart your terminal/PowerShell

### Verify Installation:
Open PowerShell and run:
```powershell
node --version
npm --version
```

You should see version numbers like `v18.x.x` and `9.x.x`

---

## Step 2: Create React Project

After Node.js is installed, run these commands in PowerShell:

```powershell
cd e:\Python\kriss-projects
npm install
npm start
```

This will:
- Install all dependencies (React, Vite, etc.)
- Start the development server
- Open your app at http://localhost:5173

---

## Step 3: Build Commands

### Development Mode (with hot reload):
```powershell
npm start
```

### Build for Production:
```powershell
npm run build
```

### Preview Production Build:
```powershell
npm run preview
```

---

## Troubleshooting

**Issue: "npm is not recognized"**
- Make sure you restarted PowerShell after installing Node.js
- Or restart your entire computer

**Issue: Port 5173 is in use**
- Vite will automatically use the next available port

**Issue: Dependencies installation fails**
- Delete `node_modules` folder and `package-lock.json`
- Run `npm install` again

---

## Project Structure
```
kriss-projects/
├── package.json           (Project configuration)
├── package-lock.json      (Dependencies lock file)
├── vite.config.js         (Build configuration)
├── index.html             (Entry HTML)
├── src/
│   └── main.jsx          (React entry point)
├── kids_kriss.js         (Your React component)
└── node_modules/         (Installed packages - do not edit)
```

---

## Next Steps

1. Install Node.js from nodejs.org
2. Restart PowerShell
3. Come back here and run `npm start`
4. The app will open automatically in your browser

Good luck! 🚀
