const express = require('express');
const authMiddleware = require('../middleware/authmiddleware');
const { getActiveRide } = require('../controllers/driver.controller');

const router = express.Router();

/**
 * @swagger
 * /api/ride/active-ride/{userId}:
 *   get:
 *     summary: Get active ride (for driver or passenger)
 *     tags: [Rides]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         description: User ID (driver or passenger)
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Active ride details or no active ride
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 active:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   nullable: true
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "64f9a56d89cdef1234567890"
 *                     status:
 *                       type: string
 *                       example: "accepted"
 *                     driver:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                           example: "Driver One"
 *                     passenger:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                           example: "Passenger One"
 *                     pickupLocation:
 *                       type: object
 *                       properties:
 *                         lat:
 *                           type: number
 *                           example: 18.5204
 *                         lng:
 *                           type: number
 *                           example: 73.8567
 *                     dropLocation:
 *                       type: object
 *                     pickupKm:
 *                       type: number
 *                       example: 3.2
 *                     pickupTime:
 *                       type: number
 *                       example: 7
 */

router.get('/active-ride/:userId', authMiddleware, getActiveRide);
module.exports = router;
