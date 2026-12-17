import express from 'express';
import PersonSvc from '../services/person-svc.ts';

const router = express.Router();
const personSvc = new PersonSvc();

router.get('/', async (req, res, next) => {
    const result = await personSvc.getAll();
    if (result.success) {
        res.json(result.data);
    } else {
        next(result.error);
    }
});

export default router;
