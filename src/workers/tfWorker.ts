import { parentPort } from "worker_threads";
import { Tokenizer } from "../service/Tokenizer";
import { TfIdfCalculator } from "../service/TfIdfCalculator";

const tokenizer = new Tokenizer();

const calculator = new TfIdfCalculator();

const RUNNING = 0;
const DOCUMENTS = 1;
const TOKENS = 2;
const ERRORS = 3;

parentPort?.on("message", (data) => {
    const { document, sharedBuffer } = data;
    console.log(`Worker recebeu ${document.name}`);
    const sharedState = new Int32Array(sharedBuffer);

    console.log(
        "RUNNING =",
        Atomics.load(sharedState, RUNNING)
    );

    try{
        for (let i = 0; i < 10_000_000; i++) {
            const running = Atomics.load(sharedState, RUNNING);

            if (running === 0) {
                console.log(`Worker ${document.name} cancelado`);
                return;
            }
        }

        const tokens = tokenizer.tokenize(document.content);

        const tf = calculator.calculateTF(tokens);

        Atomics.add(
            sharedState,
            DOCUMENTS,
            1
        );

        Atomics.add(
            sharedState,
            TOKENS,
            tokens.length
        );
        
        parentPort?.postMessage({
            name: document.name,
            tokens,
            tf: Object.fromEntries(tf)
        });
    } catch (err) {
        Atomics.add(
            sharedState,
            ERRORS,
            1
        );
        console.error(err);
    }
});