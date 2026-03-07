# yanayiApp - Netlify Deployment Guide

This application is ready to be deployed on Netlify. Follow these steps to get it live:

## 1. Prerequisites
- A [Netlify](https://www.netlify.com/) account.
- The source code pushed to a Git repository (GitHub, GitLab, or Bitbucket).

## 2. Deployment Steps
1. Log in to your Netlify dashboard.
2. Click **"Add new site"** -> **"Import an existing project"**.
3. Connect your Git provider and select the repository for **yanayiApp**.
4. Netlify should automatically detect the build settings from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. **CRITICAL: Set Environment Variables**
   - Go to **Site configuration** -> **Environment variables**.
   - Add a new variable:
     - **Key:** `GEMINI_API_KEY`
     - **Value:** Your Google AI Studio API key.
6. Click **"Deploy site"**.

## 3. Configuration Details
- **SPA Routing:** The `netlify.toml` file includes a redirect rule (`/* -> /index.html 200`) to ensure that client-side routing works correctly when users refresh the page or navigate directly to a URL.
- **Node.js Version:** The project is configured to use Node.js 22.

## 4. Local Testing
To test the production build locally before deploying:
```bash
npm run build
npx serve -s dist
```

---
*Note: This app uses Gemini AI with Google Search grounding, which requires a valid API key to function.*
