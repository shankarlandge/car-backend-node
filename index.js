require('dotenv').config();
const express = require('express');
const db=require('./app/config/db');
const authRoutes = require('./app/routes/authRoutes');
const userRoutes = require('./app/routes/userRoutes');
const SessionMiddleware = require('./app/middleware/seessionMiddleware');
const path = require('path');
const cors=require('cors')
const http=require('http');
const passengerRoutes= require('./app/routes/passenger.routes.js');
const driverRoutes= require('./app/routes/driver.routes.js');
const adminRoutes= require('./app/routes/admin.routes.js');
const paymentRoutes= require('./app/routes/payment.routes.js');
const geocodeRoutes= require('./app/routes/geocodeRoutes.js');
const complaintRoutes = require('./app/routes/complaint.routes.js');
const referralRoutes = require('./app/routes/referral.routes');
const contactRoutes = require('./app/routes/contact.routes.js');
const chatRoutes = require('./app/routes/chat.routes.js');
const callRoutes = require('./app/routes/call.routes.js');
const rideRoutes = require('./app/routes/rideRoutes.js');
// const { notFound, errorHandler }= require('./app/middleware/errorMiddleware.js');


const swaggerUi = require('swagger-ui-express');
const { userOption } = require('./app/config/swagger');
const { initSocket } = require('./app/config/socket.js');


const app= express();
const port= 3000;


const server = http.createServer(app);
initSocket(server);
db();

app.use(cors())
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'app/uploads')));

app.use(SessionMiddleware);



app.get('/health', (req, res) => res.json({ ok: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/passenger', passengerRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/geocode', geocodeRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/referral', referralRoutes);
app.use('/api/contact', contactRoutes)
app.use('/api/chat', chatRoutes);
app.use('/api/call', callRoutes);
app.use('/api/ride', rideRoutes);


//swagger
app.use('/api-docs', swaggerUi.serve, (req, res) => {
    userOption(req.query.option)(req, res);
});

server.listen(port,()=>{
    console.log(`App running on port ${port}`);
})