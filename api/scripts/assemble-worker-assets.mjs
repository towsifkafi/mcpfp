import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = resolve(apiRoot, "dist");
const webBuildDirectory = resolve(apiRoot, "../web/build");

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });
await cp(webBuildDirectory, outputDirectory, { recursive: true });
await cp(resolve(apiRoot, "assets"), resolve(outputDirectory, "assets"), { recursive: true });