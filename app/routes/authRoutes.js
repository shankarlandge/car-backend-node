const express = require('express');
const router = express.Router();
const { register, verifyOtp, login, getAuthUser, logout, updateAuthUser, updateProfileImage } = require('../controllers/authController');
const authMiddleware = require('../middleware/authmiddleware');


/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user and generate OTP for verification
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - phone
 *               - email
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *                 description: Full name of the user
 *                 example: John Doe
 *               phone:
 *                 type: string
 *                 description: User's phone number with country code
 *                 example: "+919999999999"
 *               email:
 *                 type: string
 *                 description: Email address of the user
 *                 example: "johndoe@example.com"
 *               role:
 *                 type: string
 *                 enum: [passenger, driver, admin]
 *                 description: Role of the user
 *                 example: "driver"
 *               license:
 *                 type: string
 *                 format: base64
 *                 description: Base64-encoded driver's license image (optional for drivers at registration)
 *               policeVerification:
 *                 type: string
 *                 format: base64
 *                 description: Base64-encoded police verification document (optional for drivers at registration)
 *               carFront:
 *                 type: string
 *                 format: base64
 *                 description: Base64-encoded front image of the car (optional for drivers at registration)
 *               carBack:
 *                 type: string
 *                 format: base64
 *                 description: Base64-encoded back image of the car (optional for drivers at registration)
 *               vehicle:
 *                 type: object
 *                 description: Optional vehicle details for drivers
 *                 properties:
 *                   brand:
 *                     type: string
 *                     example: "Toyota"
 *                   model:
 *                     type: string
 *                     example: "Innova"
 *                   color:
 *                     type: string
 *                     example: "White"
 *                   plate:
 *                     type: string
 *                     example: "MH12AB1234"
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "OTP sent successfully"
 *                 phone:
 *                   type: string
 *                   example: "+919999999999"
 *       400:
 *         description: Missing or invalid data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Name, phone, role, and email are required"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Server error"
 */

router.post('/register', register);


/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     summary: Verify OTP and return JWT token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *               - otp
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "9999999999"
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: OTP verified successfully
 */

router.post('/verify-otp', verifyOtp);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login using phone number (OTP sent)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "9999999999"
 *     responses:
 *       200:
 *         description: OTP sent successfully
 */
router.post('/login', login);

/**
 * @swagger
 * /api/auth/auth-user:
 *   get:
 *     summary: Get authenticated user details
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated user data
 */

router.get('/auth-user', authMiddleware, getAuthUser);

/**
 * @swagger
 * /api/auth/update:
 *   put:
 *     summary: Update authenticated user profile (with KYC auto-update and OTP flow if phone changes)
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "John Updated"
 *               phone:
 *                 type: string
 *                 example: "+919999999999"
 *                 description: If phone is changed, OTP will be sent for verification
 *               email:
 *                 type: string
 *                 example: "johnupdated@example.com"
 *               role:
 *                 type: string
 *                 enum: [passenger, driver, admin]
 *               profileImage:
 *                 type: string
 *                 description: Base64 string for driver profile image
 *               license:
 *                 type: string
 *                 description: Base64 string for driver license (optional)
 *               policeVerification:
 *                 type: string
 *                 description: Base64 string for police verification doc (optional)
 *               carFront:
 *                 type: string
 *                 description: Base64 string for car front image (optional)
 *               carBack:
 *                 type: string
 *                 description: Base64 string for car back image (optional)
 *               vehicle:
 *                 type: object
 *                 description: Optional vehicle details for drivers
 *                 properties:
 *                   brand:
 *                     type: string
 *                     example: "Toyota"
 *                   model:
 *                     type: string
 *                     example: "Innova"
 *                   color:
 *                     type: string
 *                     example: "White"
 *                   plate:
 *                     type: string
 *                     example: "MH12AB1234"
 *     responses:
 *       200:
 *         description: User updated successfully or OTP sent if phone changed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User updated successfully"
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     phone:
 *                       type: string
 *                     role:
 *                       type: string
 *                     kycStatus:
 *                       type: boolean
 *                       example: false
 *       400:
 *         description: Invalid data
 *       500:
 *         description: Server error
 */

router.put('/update', authMiddleware, updateAuthUser);

/**
 * @swagger
 * /api/auth/profile/image:
 *   put:
 *     summary: Update authenticated user's profile image
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - profileImage
 *             properties:
 *               profileImage:
 *                 type: string
 *                 format: base64
 *                 description: Base64 encoded profile image string
 *                 example: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA..."
 *     responses:
 *       200:
 *         description: Profile image updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Profile image updated successfully"
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     phone:
 *                       type: string
 *                     role:
 *                       type: string
 *                     profileImage:
 *                       type: string
 *                       description: URL or path of the uploaded profile image
 *                       example: "/uploads/profiles/profileImage-1695658392.png"
 *       400:
 *         description: Missing profile image
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Profile image is required"
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */

router.put('/profile/image', authMiddleware, updateProfileImage);
/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout the authenticated user (JWT Blacklist)
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Logged out successfully
 *       401:
 *         description: Unauthorized - Invalid or missing token
 */
router.post('/logout', authMiddleware, logout);



module.exports = router;










