const express = require('express');
const { sendContact } = require('../controllers/contact.controller');
const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Contact
 *     description: Contact form and support messages
 *
 * components:
 *   schemas:
 *     ContactRequest:
 *       type: object
 *       required:
 *         - subject
 *         - message
 *       properties:
 *         name:
 *           type: string
 *           example: "John Doe"
 *         email:
 *           type: string
 *           format: email
 *           example: "john@example.com"
 *         phone:
 *           type: string
 *           example: "+91-9876543210"
 *         subject:
 *           type: string
 *           example: "Issue with booking"
 *         message:
 *           type: string
 *           example: "I booked a ride but the driver never showed up."
 *
 *     ContactResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "650fa1234b567c890d123456"
 *         name:
 *           type: string
 *           example: "John Doe"
 *         email:
 *           type: string
 *           example: "john@example.com"
 *         phone:
 *           type: string
 *           example: "+91-9876543210"
 *         subject:
 *           type: string
 *           example: "Issue with booking"
 *         message:
 *           type: string
 *           example: "I booked a ride but the driver never showed up."
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/contact:
 *   post:
 *     summary: Submit a contact form or support message
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ContactRequest'
 *     responses:
 *       200:
 *         description: Contact message stored successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ContactResponse'
 *       400:
 *         description: Missing required fields
 */
router.post('/', sendContact);

module.exports = router;
