import config from './config.ts';
import loadFile from './load-file.ts';
import logger from './logger.ts';

function calculateWidth(artLines: string[]) {
    let width = 0;
    for (const line of artLines) {
        width = Math.max(width, line.length);
    }
    return width;
}

function selectArt() {
    const index = Math.floor(Math.random() * config.app.artChoices.length);
    return config.app.artChoices[index];
}

export default async function () {
    logger.debug('Selecting art from these choices: {ArtChoices}', config.app.artChoices);
    const choice = selectArt();
    logger.debug('Selected art choice: {Choice}', choice);
    const art = await loadFile(`./art/${choice}.txt`, true);
    const artLines = art.split('\n');
    logger.debug('Art total lines: {TotalLines}', artLines.length);
    const artWidth = calculateWidth(artLines);
    const terminalWidth = process.stdout.columns;
    const leftPadding = ' '.repeat((terminalWidth - artWidth) / 2);
    for (const line of artLines) {
        console.info(`${leftPadding}${line}`);
    }
};
