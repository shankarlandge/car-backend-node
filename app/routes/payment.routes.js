const express = require('express');
const authMiddleware = require('../middleware/authmiddleware');
const { createOrder, verifyPayment } = require('../controllers/payment.controller');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Payments
 *     description: Payment operations (Razorpay,Cash)
 *
 * components:
 *   schemas:
 *     CreateOrderRequest:
 *       type: object
 *       required:
 *         - rideId
 *         - amount
 *       properties:
 *         rideId:
 *           type: string
 *           description: ID of the ride
 *           example: "64f1d4ab12d34c56a7c9ef01"
 *         amount:
 *           type: number
 *           description: Amount in smallest currency unit (e.g., paise for INR)
 *           example: 50000
 *         currency:
 *           type: string
 *           example: "INR"
 *         provider:
 *           type: string
 *           enum: [razorpay, stripe, cash]
 *           example: "razorpay"
 *
 *     CreateOrderResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         orderId:
 *           type: string
 *           description: Provider order id (e.g., Razorpay order id)
 *         amount:
 *           type: number
 *           example: 50000
 *         currency:
 *           type: string
 *           example: "INR"
 *
 *     VerifyPaymentRequest:
 *       type: object
 *       required:
 *         - orderId
 *         - paymentId
 *         - signature
 *       properties:
 *         orderId:
 *           type: string
 *           example: "order_9A33XWu170gUtm"
 *         paymentId:
 *           type: string
 *           example: "pay_29QQoUBi66xm2f"
 *         signature:
 *           type: string
 *           example: "generated_signature_from_provider"
 *
 *     Payment:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         ride:
 *           type: string
 *         passenger:
 *           type: string
 *         driver:
 *           type: string
 *         amount:
 *           type: number
 *         currency:
 *           type: string
 *         provider:
 *           type: string
 *           enum: [razorpay, stripe, cash]
 *         providerPaymentId:
 *           type: string
 *         status:
 *           type: string
 *           enum: [created, paid, failed, refunded]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/payments/order:
 *   post:
 *     summary: Create a new payment order
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderRequest'
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CreateOrderResponse'
 *       400:
 *         description: Bad request (missing fields or invalid data)
 */
router.post('/order', authMiddleware, createOrder);

/**
 * @swagger
 * /api/payments/verify:
 *   post:
 *     summary: Verify a payment after success
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyPaymentRequest'
 *     responses:
 *       200:
 *         description: Payment verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Payment'
 *       400:
 *         description: Invalid signature or verification failed
 */
router.post('/verify', authMiddleware, verifyPayment);

module.exports = router;
