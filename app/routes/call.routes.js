const express = require('express');
const authMiddleware = require('../middleware/authmiddleware');
const { createCall } = require('../controllers/call.controller');
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Calls
 *   description: Calling related operations
 */

/**
 * @swagger
 * /api/calls/make:
 *   post:
 *     summary: Initiate a call between two phone numbers
 *     description: Uses Twilio to connect a passenger and a driver (or any two numbers).
 *     tags: [Calls]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - to
 *               - connectTo
 *             properties:
 *               to:
 *                 type: string
 *                 description: Phone number of the first party (e.g. passenger) in E.164 format
 *                 example: "+14155552671"
 *               connectTo:
 *                 type: string
 *                 description: Phone number of the second party (e.g. driver) in E.164 format
 *                 example: "+14155559876"
 *     responses:
 *       200:
 *         description: Call initiated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     sid:
 *                       type: string
 *                       description: Twilio Call SID
 *                       example: "CA1234567890abcdef1234567890abcdef"
 *       400:
 *         description: Missing required fields (to or connectTo)
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       500:
 *         description: Server error
 */

router.post('/make', authMiddleware, createCall);



module.exports = router;
