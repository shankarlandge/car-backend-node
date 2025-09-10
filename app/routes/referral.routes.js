const express = require('express');
const authMiddleware = require('../middleware/authmiddleware');
const { getMyReferral, applyReferral } = require('../controllers/referral.controller');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Referral
 *     description: Referral system (get your code, apply a friend's code)
 *
 * components:
 *   schemas:
 *     Referral:
 *       type: object
 *       properties:
 *         code:
 *           type: string
 *           example: "REF12345"
 *         totalReferrals:
 *           type: number
 *           example: 3
 *         rewardsEarned:
 *           type: number
 *           example: 150
 *           description: Reward amount or credits earned
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     ApplyReferralRequest:
 *       type: object
 *       required:
 *         - code
 *       properties:
 *         code:
 *           type: string
 *           description: Referral code you want to apply
 *           example: "REF98765"
 */

/**
 * @swagger
 * /api/referral/me:
 *   get:
 *     summary: Get my referral details (code, count, rewards)
 *     tags: [Referral]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Referral details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Referral'
 *       401:
 *         description: Unauthorized
 */
router.get('/me', authMiddleware, getMyReferral);

/**
 * @swagger
 * /api/referral/apply:
 *   post:
 *     summary: Apply a referral code
 *     tags: [Referral]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApplyReferralRequest'
 *     responses:
 *       200:
 *         description: Referral code applied successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Referral applied successfully. You earned 50 credits."
 *       400:
 *         description: Invalid referral code or already used
 *       401:
 *         description: Unauthorized
 */
router.post('/apply', authMiddleware, applyReferral);

module.exports = router;
