import { Router } from 'express';
import { validateDocument } from '../middleware/validation.js';
import { reserveAIRequest, requireAccessCode } from '../middleware/protection.js';
import { analyze, answer } from '../services/gemini.js';

const router = Router();

function validateRequest(requireQuestion) {
    return (req, res, next) => {
        try {
            req.document = validateDocument(req.body, requireQuestion);
            return next();
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    };
}

router.post('/analyze', requireAccessCode, validateRequest(false), reserveAIRequest, async (req, res) => {
    const result = await analyze(req.document.text);
    res.json(result);
});

router.post('/ask', requireAccessCode, validateRequest(true), reserveAIRequest, async (req, res) => {
    const result = await answer(req.document.text, req.document.question);
    res.json(result);
});

export default router;
