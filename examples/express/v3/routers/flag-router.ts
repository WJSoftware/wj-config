import express from 'express';
import FlagService from '../services/flag-svc.ts';

const flagService = new FlagService();
const router = express.Router();

router.get('/stats', (req, res) => {
    res.json(flagService.stats);
});

router.get('/:code', async (req, res, next) => {
    const { code } = req.params;
    const result = await flagService.get(code);
    if (result.success) {
        res.setHeader('Content-Type', result.data!.type);
        res.status(200).send(Buffer.from(result.data!.data));
    } else {
        next(result.error);
    }
});

export default router;
