const express = require('express');
const authMiddleware = require('../middleware/authmiddleware');
const { sendMessage, getChatHistory, getContactList } = require('../controllers/chat.controller');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Chat
 *     description: Messaging between passenger and driver
 *
 * components:
 *   schemas:
 *     Message:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         from:
 *           type: string
 *         to:
 *           type: string
 *         ride:
 *           type: string
 *           nullable: true
 *         text:
 *           type: string
 *         read:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     SendMessageRequest:
 *       type: object
 *       required: [to, text]
 *       properties:
 *         to:
 *           type: string
 *           description: Recipient user ID
 *           example: "64b7f3a4e3f92c001234abcd"
 *         ride:
 *           type: string
 *           description: Optional ride ID
 *           example: "64f1d4ab12d34c56a7c9ef01"
 *         text:
 *           type: string
 *           description: Message text
 *           example: "I am at the pickup location"
 */

/**
 * @swagger
 * /api/chat/send:
 *   post:
 *     summary: Send a chat message
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SendMessageRequest'
 *     responses:
 *       200:
 *         description: Message sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Message'
 */
router.post('/send', authMiddleware, sendMessage);

/**
 * @swagger
 * /api/chat/{userId}:
 *   get:
 *     summary: Get chat history with another user
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the other user in the conversation
 *       - in: query
 *         name: rideId
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter messages by ride
 *     responses:
 *       200:
 *         description: Chat history retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Message'
 */
router.get('/:userId', authMiddleware, getChatHistory);

/**
 * @swagger
 * /api/chat/contacts:
 *   get:
 *     summary: Get contact list with last message
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of contacts with last message
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       userId:
 *                         type: string
 *                       lastMessage:
 *                         $ref: '#/components/schemas/Message'
 */
router.get('/contacts/list', authMiddleware, getContactList);

module.exports = router;
