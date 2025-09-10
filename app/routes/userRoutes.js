const express = require('express');
const router = express.Router();
const { getUsersByRole, updateUserLocation, getNearbyDrivers, deleteAccount } = require('../controllers/userController');
const authMiddleware = require('../middleware/authmiddleware');

/**
 * @swagger
 * /api/users/role/{role}:
 *   get:
 *     summary: Get all users by role
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         schema:
 *           type: string
 *           enum: [passenger, driver, admin]
 *         required: true
 *         description: Role of the users to fetch
 *     responses:
 *       200:
 *         description: List of users for given role
 */
router.get('/role/:role', authMiddleware, getUsersByRole);

/**
 * @swagger
 * /api/users/update-location:
 *   put:
 *     summary: Update authenticated user's location
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - latitude
 *               - longitude
 *             properties:
 *               latitude:
 * 
 *                 type: number
 *                 example: 18.5204
 *               longitude:
 *                 type: number
 *                 example: 73.8567
 *     responses:
 *       200:
 *         description: Location updated successfully
 */
router.put('/update-location', authMiddleware, updateUserLocation);

/**
 * @swagger
 * /api/users/nearby-drivers:
 *   get:
 *     summary: Get nearby drivers within 100 meters of auth user's location
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of nearby drivers
 */
router.get('/nearby-drivers', authMiddleware, getNearbyDrivers);


/**
 * @swagger
 * /api/account/me:
 *   delete:
 *     summary: Delete my account permanently
 *     description: Deletes the currently authenticated user's account and all related data. This action cannot be undone.
 *     tags: [Account]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account deleted successfully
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
 *                   example: "Your account has been deleted."
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       404:
 *         description: Account not found
 */
router.delete('/me', authMiddleware, deleteAccount);


module.exports = router;
