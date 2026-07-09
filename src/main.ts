import os from "os";

import { FileLoader } from "./util/FileLoader";
import { WorkerPool } from "./pool/WorkerPool";

const loader = new FileLoader();

const documents =
    loader.loadDocuments("./docs");

const sharedBuffer =
    new SharedArrayBuffer(16);

const workers =
    Math.max(1, os.cpus().length);

const pool =
    new WorkerPool(
        workers,
        sharedBuffer
    );

async function main() {

    const results =
        await pool.execute(documents);

    console.log(results);

    await pool.shutdown();

}

main();