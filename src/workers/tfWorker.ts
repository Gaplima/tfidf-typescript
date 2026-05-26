import { parentPort } from "worker_threads";
import { Tokenizer } from "../service/Tokenizer";
import { TfIdfCalculator } from "../service/TfIdfCalculator";

const tokenizer = new Tokenizer();

const calculator = new TfIdfCalculator();

parentPort?.on("message", (document) => {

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