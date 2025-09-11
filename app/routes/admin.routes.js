const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authmiddleware');
const {
    listUsers,
    listDrivers,
    verifyDriver,
    overviewStats,
    adminLogin
} = require('../controllers/admin.controller');

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin management APIs
 */

/**
 * @swagger
 * /api/admin/login:
 *   post:
 *     summary: Admin login
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "admin@example.com"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "yourPassword123"
 *     responses:
 *       200:
 *         description: Login successful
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
 *                   example: "Login successful"
 *                 token:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 admin:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "64a8c37f23d9b2f0a7a6b1c1"
 *                     name:
 *                       type: string
 *                       example: "Admin Name"
 *                     email:
 *                       type: string
 *                       example: "admin@example.com"
 *       400:
 *         description: Email or password missing
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Email and password required"
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Invalid credentials"
 */
router.post('/login',adminLogin);

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get list of users with filters, search, and pagination
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [passenger, driver, admin]
 *         description: Filter users by role (optional)
 *       - in: query
 *         name: verificationStatus
 *         schema:
 *           type: string
 *           enum: [pending, verified, rejected]
 *         description: Filter drivers by verification status (only applies if role=driver)
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [offline, online, busy]
 *         description: Filter drivers by status (only applies if role=driver)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search users by name or email (optional)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of users per page
 *     responses:
 *       200:
 *         description: List of users with pagination info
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
 *                       _id:
 *                         type: string
 *                         example: "64a8c37f23d9b2f0a7a6b1c1"
 *                       name:
 *                         type: string
 *                         example: "John Doe"
 *                       email:
 *                         type: string
 *                         example: "john@example.com"
 *                       phone:
 *                         type: string
 *                         example: "9876543210"
 *                       role:
 *                         type: string
 *                         example: "driver"
 *                       driver:
 *                         type: object
 *                         properties:
 *                           verificationStatus:
 *                             type: string
 *                             example: "pending"
 *                           status:
 *                             type: string
 *                             example: "offline"
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 45
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     totalPages:
 *                       type: integer
 *                       example: 5
 */


router.get('/users', authMiddleware, listUsers);

/**
 * @swagger
 * /api/admin/drivers:
 *   get:
 *     summary: Get all drivers
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of drivers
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
 */
router.get('/drivers', authMiddleware, listDrivers);

/**
 * @swagger
 * /api/admin/drivers/verify:
 *   post:
 *     summary: Verify or reject a driver
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [driverId, status]
 *             properties:
 *               driverId:
 *                 type: string
 *                 example: "64a8c37f23d9b2f0a7a6b1c1"
 *               status:
 *                 type: string
 *                 enum: [verified, rejected, pending]
 *                 example: verified
 *     responses:
 *       200:
 *         description: Driver verification updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 */
router.post('/drivers/verify', authMiddleware, verifyDriver);

/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     summary: Get system overview stats
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Overview statistics of users, drivers, and rides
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
 *                     users:
 *                       type: integer
 *                       example: 120
 *                     drivers:
 *                       type: integer
 *                       example: 30
 *                     rides:
 *                       type: integer
 *                       example: 450
 */
router.get('/stats', authMiddleware, overviewStats);

module.exports = router;
