import { LoggerConfiguration, ConsoleSink } from "serilogger";
import config from "./config.ts";

const logger = new LoggerConfiguration()
    .minLevel(config.logging.minLevel)
    .writeTo(new ConsoleSink(config.logging.consoleOptions))
    .create();

export default logger;
