<div align="center">
<img width="150" src="https://github.com/user-attachments/assets/59b82859-ccfa-4b06-ba7a-8160add8fdbf">
<br>

# `mcpfp-api`
</div>


This project is an API server designed to generate cute profile pictures from Minecraft skins. It's based on [**mcpfp**](https://github.com/MauritsWilke/mcpfp) by **MauritsWilke**, with additional features like overlays and cosmetics. The API runs on [Cloudflare Workers](https://developers.cloudflare.com/workers/)

<div align="center">
<img width="130" src="https://github.com/user-attachments/assets/a4feaa87-09a2-424c-a5f2-36edae1f6a29">
<img width="130" src="https://github.com/user-attachments/assets/6a865eeb-db83-4926-90e2-d4c50b55e1da">
<img width="130" src="https://github.com/user-attachments/assets/75e5be95-57a6-4736-9662-6e91f1950a13">
<img width="130" src="https://github.com/user-attachments/assets/ea91189b-c948-4569-b4e1-88674fb86a38">
<img width="130" src="https://github.com/user-attachments/assets/a9432826-ec91-48d8-87de-af2c5f02dcc2">
<img width="130" src="https://github.com/user-attachments/assets/8b8a0103-3abc-47bf-9e94-8756e77ae438">
</div>

> You can try a public instance of this here: https://pfp.arcticbd.net

## Cloudflare Workers

The API and static web interface run on one Cloudflare Worker. Profile images are decoded and encoded with the worker compatible [photon](https://silvia-odwyer.github.io/photon/) WebAssembly package. the avatar drawing uses an RGBA pixel surface so it does not depend on a native Canvas runtime.

Requirements: Node.js and npm. Install all workspace dependencies once from the repository root:

```bash
npm ci
```

Run the common lifecycle commands from the repository root:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Build the web app and start the local Worker at `http://localhost:8787` |
| `npm test` | Run renderer and cache unit tests |
| `npm run build` | Typecheck, build the web app, and assemble Worker assets |
| `npm run preview` | Build and run the production Worker locally |
| `npm run deploy` | Build and deploy to Cloudflare Workers |

The web package builds into `web/build`. The API build assembles that output and `api/assets` into the ignored `api/dist` directory that wrangler deploys. Do not edit generated files there.

```bash
npm run deploy
```


The Worker serves PNG, JPG, and WebP output. Existing query options include `pfp-type`, `flip`, `gradient`, `no-background`, `no-backdrop`, `url`, `props`, and `namemc`. Set `flip=true` to mirror the complete profile image horizontally. Custom skin URLs are restricted to the host allowlist in `api/src/utils/checkURL.ts`, upstream images are size-limited before decoding.
## Contributing
Contributions are welcome! Please feel free to submit pull requests or issues.