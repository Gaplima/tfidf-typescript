import os from "os";
import { performance } from "perf_hooks";
import { FileLoader } from "./util/FileLoader";
import { WorkerPool } from "./pool/WorkerPool";

const start = performance.now();
const sharedBuffer = new SharedArrayBuffer(4 * 4);
const sharedState = new Int32Array(sharedBuffer);

const RUNNING = 0;
const DOCUMENTS = 1;
const TOKENS = 2;
const ERRORS = 3;

Atomics.store(sharedState, RUNNING, 1);
Atomics.store(sharedState, DOCUMENTS, 0);
Atomics.store(sharedState, TOKENS, 0);
Atomics.store(sharedState, ERRORS, 0);

async function main() {

    const loader = new FileLoader();
    const pool = new WorkerPool(4, sharedBuffer);
    const documents = loader.loadDocuments("./docs/d3");
    const results = await pool.execute(documents);
    console.log(results);
    await pool.shutdown();

    const end = performance.now();
    console.log(`Tempo: ${(end - start).toFixed(3)} ms`);
    const throughput = 300 / ((end - start) / 1000);
    console.log(`Throughput: ${throughput}`);
}

main();