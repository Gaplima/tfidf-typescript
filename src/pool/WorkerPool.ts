import path from "path";
import { Worker } from "worker_threads";

import { Document } from "../model/Document";
import { ProcessedDocument } from "../model/ProcessedDocument";

export class WorkerPool {

    private workers: Worker[] = [];
    private idleWorkers: Worker[] = [];
    private queue: Document[] = [];
    private results: ProcessedDocument[] = [];

    private completed = 0;

    constructor(
        private workerCount: number,
        private sharedBuffer: SharedArrayBuffer
    ) {

        for (let i = 0; i < workerCount; i++) {

            const worker = new Worker(
                path.resolve(__dirname, "../workers/tfWorker.js")
            );

            worker.on("message", (result) => {

                this.results.push({
                    name: result.name,
                    tokens: result.tokens,
                    tf: new Map(Object.entries(result.tf))
                });

                this.completed++;

                this.idleWorkers.push(worker);

                this.dispatch();

            });

            worker.on("error", console.error);

            this.workers.push(worker);
            this.idleWorkers.push(worker);
        }

    }

    execute(documents: Document[]): Promise<ProcessedDocument[]> {

        this.queue.push(...documents);

        return new Promise(resolve => {

            const interval = setInterval(() => {

                this.dispatch();

                if (this.completed === documents.length) {

                    clearInterval(interval);

                    resolve(this.results);

                }

            }, 5);

        });

    }

    private dispatch() {

        while (
            this.queue.length > 0 &&
            this.idleWorkers.length > 0
        ) {

            const worker = this.idleWorkers.pop()!;

            const document = this.queue.shift()!;

            worker.postMessage({
                document,
                sharedBuffer: this.sharedBuffer
            });

        }

    }

    async shutdown() {

        await Promise.all(
            this.workers.map(worker => worker.terminate())
        );

    }

}