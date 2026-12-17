import { Hono } from 'hono'
import type { WorkerBindings } from "./bindings";
import profileRoutes from "./routes/profile";

const app = new Hono<{ Bindings: WorkerBindings }>();
app.route("/api/pfp", profileRoutes);

export default {
    fetch(request: Request, env: WorkerBindings) {
        if (new URL(request.url).pathname.startsWith('/api/')) return app.fetch(request, env);
        return env.ASSETS.fetch(request);
    },
}
