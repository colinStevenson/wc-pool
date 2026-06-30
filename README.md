# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Deploying to GitHub Pages

Follow these steps to deploy this Vite + React app to GitHub Pages using the `gh-pages` package.

- Ensure `vite.config.js` has the correct `base` option set for your repository, for example:

```js
// vite.config.js
export default defineConfig({
	plugins: [react()],
	base: '/wc-pool/' // update if your repo name or path differs
})
```

- Add these scripts to `package.json` (already added in this project):

```json
"scripts": {
	"predeploy": "npm run build",
	"deploy": "gh-pages -d dist"
}
```

- Install the deploy tool (already included as a devDependency here):

```bash
npm install --save-dev gh-pages
# or
yarn add --dev gh-pages
```

- Recommended: use Node 20+ to run the build (Vite requires Node >= 20.19 or 22.12+).

- Build and deploy:

```bash
npm install
npm run deploy
```

- After running `npm run deploy`, `gh-pages` will publish the `dist` folder to the `gh-pages` branch. In your repository's GitHub Pages settings, select the `gh-pages` branch as the source (or use the default `gh-pages` setting).

- Commit the configuration changes and push them to your remote:

```bash
git add package.json vite.config.js README.md
git commit -m "Configure GitHub Pages deployment"
git push origin main
```

If you prefer publishing from the `docs/` folder instead of `gh-pages`, change Vite's build output or move the built files into `docs/` and push to `main`.

If you'd like, I can also add a small CI workflow to automate deployments on push to `main`.
