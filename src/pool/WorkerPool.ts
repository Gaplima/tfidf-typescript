import { Worker } from "worker_threads";
import path from "path";
import { Document } from "../model/Document";

export interface WorkerResult {
    name: string;
    tokens: string[];
    tf: Record<string, number>;
}

export class WorkerPool {

    private workers: Worker[] = [];
    private idleWorkers: Worker[] = [];
    private queue: Document[] = [];
    private results: WorkerResult[] = [];
    private completed = 0;

    constructor(
        private workerCount: number,
        private sharedBuffer: SharedArrayBuffer
    ) {

        for (let i = 0; i < workerCount; i++) {

            const worker = new Worker(
                path.resolve(__dirname, "../workers/tfWorker.js")
            );

            this.configureWorker(worker);

            this.workers.push(worker);
            this.idleWorkers.push(worker);
        }
    }

    public execute(documents: Document[]): Promise<WorkerResult[]> {

        this.queue.push(...documents);

        return new Promise((resolve, reject) => {

            const schedule = () => {

                while (
                    this.idleWorkers.length > 0 &&
                    this.queue.length > 0
                ) {

                    const worker = this.idleWorkers.shift()!;
                    const document = this.queue.shift()!;

                    worker.postMessage({
                        document,
                        sharedBuffer: this.sharedBuffer
                    });
                }

                if (this.completed === documents.length) {

                    resolve(this.results);
                }
            };

            this.schedule = schedule;

            schedule();

        });
    }

    private schedule: (() => void) | null = null;

    private configureWorker(worker: Worker): void {

        worker.on("message", (result: WorkerResult) => {

            this.results.push(result);

            this.completed++;

            this.idleWorkers.push(worker);

            this.schedule?.();

        });

        worker.on("error", err => {

            console.error(err);

        });

    }

    public async shutdown(): Promise<void> {

        await Promise.all(

            this.workers.map(worker => worker.terminate())

        );

    }

}