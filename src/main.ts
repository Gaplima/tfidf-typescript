import path from "path";
import { Worker } from "worker_threads";

import { FileLoader } from "./util/FileLoader";
import { Document } from "./model/Document";
import { TfIdfCalculator } from "./service/TfIdfCalculator";


const loader = new FileLoader();
const calculator = new TfIdfCalculator();
const documents = loader.loadDocuments("./docs");

const sharedBuffer = new SharedArrayBuffer(4 * 4);
const sharedState = new Int32Array(sharedBuffer);
const controlFlag = new Int32Array(sharedBuffer);
controlFlag[0] = 1;

const RUNNING = 0;
const DOCUMENTS = 1;
const TOKENS = 2;
const ERRORS = 3;

Atomics.store(sharedState, RUNNING, 1);
Atomics.store(sharedState, DOCUMENTS, 0);
Atomics.store(sharedState, TOKENS, 0);
Atomics.store(sharedState, ERRORS, 0);

const statsInterval = setInterval(() => {

    const documents = Atomics.load(sharedState,DOCUMENTS);
    const tokens = Atomics.load(sharedState,TOKENS);
    const errors = Atomics.load(sharedState,ERRORS);

    console.log("\nESTATÍSTICAS");
    console.log(`Documentos processados: ${documents}`);
    console.log(`Tokens processados: ${tokens}`);
    console.log(`Erros: ${errors}`);

}, 1000);

const processedDocuments: {
    name: string;
    tokens: string[];
    tf: Map<string, number>;
}[] = [];

let completedWorkers = 0;

for (const document of documents) {

    const worker = new Worker(
        path.join(__dirname, "workers/tfWorker.js")
    );

    worker.postMessage({document, sharedBuffer});

    worker.on("message", (result) => {

        processedDocuments.push({
            name: result.name,
            tokens: result.tokens,
            tf: new Map(
                Object.entries(result.tf)
            )
        });

        completedWorkers++;

        if (completedWorkers === documents.length) {

            finalizeTFIDF();
        }
    });

    worker.on("error", (err) => {
        console.error(err);
    });

    worker.on("exit", (code) => {

        if (code !== 0) {
            console.error(`Worker finalizado com código ${code}`);
        }
    });

    setTimeout(() => {
        console.log("\nCancelando processamento...");
        Atomics.store(controlFlag, 0, 0);
    }, 1000000);
}

clearInterval(statsInterval);

function finalizeTFIDF() {


    const docs: Document[] = processedDocuments.map(p => {
        const doc = new Document(p.name,"");
        doc.tokens = p.tokens;
        return doc;
    });

    const idf = calculator.calculateIDF(docs);

    for (const doc of processedDocuments) {

        const tfidf = calculator.calculateTFIDF(doc.tf, idf);

        console.log(`\nDocumento: ${doc.name}`);

        for (const [word, score] of tfidf.entries()) {

            console.log(`${word}: ${score.toFixed(4)}`);
        }
    }
}