const express = require('express');
const authMiddleware = require('../middleware/authmiddleware');
const {
  createComplaint,
  myComplaints,
  adminListComplaints,
  adminUpdateComplaint
} = require('../controllers/complaintController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Complaints
 *     description: Complaint and support ticket operations
 *
 * components:
 *   schemas:
 *     CreateComplaintRequest:
 *       type: object
 *       required:
 *         - subject
 *         - message
 *       properties:
 *         subject:
 *           type: string
 *           example: "Driver was rude"
 *         message:
 *           type: string
 *           example: "Driver shouted and refused to help with luggage"
 *         attachments:
 *           type: array
 *           items:
 *             type: string
 *             description: Base64 string or URL of attachment
 *           example: []
 *         rideId:
 *           type: string
 *           description: Optional related ride id
 *           example: "64f1d4ab12d34c56a7c9ef01"
 *
 *     Complaint:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         user:
 *           type: string
 *         role:
 *           type: string
 *           example: passenger
 *         ride:
 *           type: string
 *           nullable: true
 *         subject:
 *           type: string
 *         message:
 *           type: string
 *         attachments:
 *           type: array
 *           items:
 *             type: string
 *         status:
 *           type: string
 *           enum: [open, in_progress, resolved, closed]
 *         assignedTo:
 *           type: string
 *           nullable: true
 *         response:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     UpdateComplaintRequest:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum: [open, in_progress, resolved, closed]
 *           example: in_progress
 *         assignedTo:
 *           type: string
 *           description: admin user id to assign ticket
 *         response:
 *           type: string
 *           example: "We are investigating. Your refund is processed."
 */

/**
 * @swagger
 * /api/complaints:
 *   post:
 *     summary: Create a new complaint/ticket
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateComplaintRequest'
 *     responses:
 *       201:
 *         description: Complaint created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Complaint'
 *       400:
 *         description: Bad request (missing required fields)
 */
router.post('/', authMiddleware, createComplaint);

/**
 * @swagger
 * /api/complaints/me:
 *   get:
 *     summary: Get complaints raised by the authenticated user
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's complaints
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
 *                     $ref: '#/components/schemas/Complaint'
 */
router.get('/me', authMiddleware, myComplaints);

/**
 * @swagger
 * /api/complaints/admin:
 *   get:
 *     summary: Admin - list complaints (filterable)
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [open, in_progress, resolved, closed]
 *         required: false
 *         description: Filter complaints by status
 *     responses:
 *       200:
 *         description: List of complaints (admin view)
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
 *                     $ref: '#/components/schemas/Complaint'
 *       403:
 *         description: Forbidden - only admins can access
 */
router.get('/admin', authMiddleware, adminListComplaints);

/**
 * @swagger
 * /api/complaints/admin/{id}:
 *   put:
 *     summary: Admin - update a complaint (status, assignment, response)
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Complaint ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateComplaintRequest'
 *     responses:
 *       200:
 *         description: Complaint updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Complaint'
 *       403:
 *         description: Forbidden - only admins can update
 *       404:
 *         description: Complaint not found
 */
router.put('/admin/:id', authMiddleware, adminUpdateComplaint);

module.exports = router;
