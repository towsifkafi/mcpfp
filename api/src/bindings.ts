export interface WorkerBindings {
	ASSETS: {
		fetch(request: Request | URL | string): Promise<Response>;
	};
}