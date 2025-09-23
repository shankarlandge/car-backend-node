const express = require('express');
const authMiddleware = require('../middleware/authmiddleware');
const { getActiveRide, saveUserRoute } = require('../controllers/driver.controller');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Rides
 *   description: Ride management APIs
 */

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
 *                     pickupKm:
 *                       type: number
 *                       example: 3.2
 *                     pickupEtaMin:
 *                       type: number
 *                       example: 7
 */
router.get('/active-ride/:userId', authMiddleware, getActiveRide);

/**
 * @swagger
 * /api/ride/save-route/{userId}:
 *   post:
 *     summary: Save user's last visited route
 *     tags: [Rides]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         description: User ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               route:
 *                 type: string
 *                 example: "RideScreen"
 *     responses:
 *       200:
 *         description: Route saved successfully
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
 *                   example: "Route saved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "64f9a56d89cdef1234567890"
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     phone:
 *                       type: string
 *                       example: "+911234567890"
 *                     lastRoute:
 *                       type: string
 *                       example: "RideScreen"
 */


router.post('/save-route/:userId', authMiddleware, saveUserRoute);

module.exports = router;
