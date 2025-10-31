# Deployment Guide

This guide covers deploying TalentFlow to various platforms. The app is ready to deploy with existing configuration files.

## Quick Deploy Options

### Option 1: Vercel (Recommended - Easiest)

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with GitHub
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Vite settings
   - Click "Deploy"

That's it! Vercel will:
- Automatically run `npm run build`
- Deploy from the `dist` folder
- Handle routing with the `vercel.json` config

**Your app will be live at:** `https://your-project.vercel.app`

### Option 2: Netlify

1. **Push to GitHub** (same as above)

2. **Deploy to Netlify**:
   - Go to [netlify.com](https://netlify.com)
   - Sign up/login with GitHub
   - Click "Add new site" → "Import an existing project"
   - Select your GitHub repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Click "Deploy site"

**Your app will be live at:** `https://your-project.netlify.app`

### Option 3: GitHub Pages

1. **Install GitHub Pages deployment package**:
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Add deploy script to package.json**:
   ```json
   "scripts": {
     "deploy": "npm run build && gh-pages -d dist"
   }
   ```

3. **Update vite.config.ts** with base path:
   ```typescript
   export default defineConfig({
     base: '/your-repo-name/', // Replace with your actual repo name
     // ... rest of config
   })
   ```

4. **Deploy**:
   ```bash
   npm run deploy
   ```

**Your app will be live at:** `https://your-username.github.io/your-repo-name/`

## Manual Deployment Checklist

Before deploying, make sure:

- [ ] Build runs successfully: `npm run build`
- [ ] No TypeScript errors
- [ ] All routes work (test locally with `npm run preview`)
- [ ] Environment variables are set (if any)

## Testing the Build Locally

Always test your production build before deploying:

```bash
npm run build
npm run preview
```

Visit `http://localhost:4173` and test:
- All pages load correctly
- Routing works (try direct URLs)
- Data persists (IndexedDB)
- All features work

## Troubleshooting

### Routes return 404
- **Vercel**: The `vercel.json` should handle this automatically
- **Netlify**: The `netlify.toml` should handle this automatically
- **GitHub Pages**: Make sure base path is set correctly in `vite.config.ts`

### Build fails
- Check Node.js version (requires 18+)
- Run `npm install` to ensure dependencies are installed
- Check for TypeScript errors: `npx tsc --noEmit`

### Assets not loading
- Ensure all paths use relative imports
- Check that base path matches your deployment URL structure

## Custom Domain (Optional)

### Vercel
1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS setup instructions

### Netlify
1. Go to Site Settings → Domain Management
2. Add custom domain
3. Update DNS records as instructed

## Environment Variables

If you need environment variables:

### Vercel
- Go to Project Settings → Environment Variables
- Add variables for Production, Preview, and Development

### Netlify
- Go to Site Settings → Build & Deploy → Environment
- Add environment variables

Note: TalentFlow currently doesn't need any environment variables since it's frontend-only.

## Continuous Deployment

Both Vercel and Netlify automatically deploy when you push to your main branch:

1. Make changes locally
2. Commit and push: `git push origin main`
3. Deployment starts automatically
4. Get notified when it's live

You can also set up branch previews for pull requests - each PR gets its own deployment URL for testing.

## Recommended Setup

For the best experience, I recommend:

1. **Use Vercel** - Fastest setup, great DX, free tier is generous
2. **Connect GitHub** - Automatic deployments on push
3. **Enable preview deployments** - Test PRs before merging
4. **Set up custom domain** - Professional URL

## Build Optimization

The current build generates a single bundle. For large apps, consider:

- Code splitting by route
- Lazy loading components
- Tree shaking (already enabled in Vite)

These optimizations can be added later if needed. The current build is optimized enough for the project size.

