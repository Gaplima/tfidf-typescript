import { FileLoader } from "./util/FileLoader";
import { Tokenizer } from "./service/Tokenizer";
import { TfIdfCalculator } from "./service/TfIdfCalculator";
import { performance } from "perf_hooks";

const start = performance.now();
const loader = new FileLoader();
const tokenizer = new Tokenizer();
const calculator = new TfIdfCalculator();


const documents = loader.loadDocuments("./docs/d3");

for (const doc of documents) {
    doc.tokens = tokenizer.tokenize(doc.content);
}


const idf = calculator.calculateIDF(documents);

for (const doc of documents) {

    const tf = calculator.calculateTF(doc.tokens);

    const tfidf = calculator.calculateTFIDF(tf, idf);

    console.log(`\nDocumento: ${doc.name}`);

    for (const [word, score] of tfidf.entries()) {

        console.log(
            `${word}: ${score.toFixed(4)}`
        );
    }
}

const end = performance.now();
console.log(`Tempo: ${(end - start).toFixed(3)} ms`);
const throughput = 300 / ((end - start) / 1000);
console.log(`Throughput: ${throughput} MB/s`)