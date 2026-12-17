import { LoggerConfiguration, ConsoleSink } from "serilogger";
import config from "./config.ts";

const sink = new ConsoleSink({
    includeTimestamps: true
});

function normalizeNamespace(ns?: string): string {
    return ns ? `${config.logging.rootNamespace}.${ns}` : config.logging.rootNamespace;
}

export default function createLogger(namespace?: string) {
    return new LoggerConfiguration()
        .minLevel(config.logging.minLevel)
        .enrich({
            Namespace: normalizeNamespace(namespace)
        })
        .writeTo(sink)
        .create();
}
