import { parentPort } from "worker_threads";
import { Tokenizer } from "../service/Tokenizer";
import { TfIdfCalculator } from "../service/TfIdfCalculator";

const tokenizer = new Tokenizer();

const calculator = new TfIdfCalculator();

parentPort?.on("message", (data) => {
    const { document, sharedBuffer } = data;
    const controlFlag = new Int32Array(sharedBuffer);

    for (let i = 0; i < 10_000_000; i++) {
        const running = Atomics.load(controlFlag, 0);

        if (running === 0) {
            console.log(`Worker ${document.name} cancelado`);
            return;
        }
    }

    const tokens = tokenizer.tokenize(
        document.content
    );

    const tf = calculator.calculateTF(tokens);

    parentPort?.postMessage({
        name: document.name,
        tokens,
        tf: Object.fromEntries(tf)
    });
});