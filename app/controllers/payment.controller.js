const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Ride = require('../models/Ride');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// 1. Create Razorpay Order
exports.createOrder = async (req, res) => {
  try {
    const { rideId, amount, provider } = req.body;

    if (!rideId || !amount) {
      return res.status(400).json({ success: false, message: "rideId and amount are required" });
    }

    const ride = await Ride.findById(rideId).populate("passenger driver");
    if (!ride) {
      return res.status(404).json({ success: false, message: "Ride not found" });
    }

    let payment;

    if (provider === "cash") {
      // 💵 Cash Payment - directly mark as paid
      payment = await Payment.create({
        ride: rideId,
        passenger: ride.passenger?._id,
        driver: ride.driver?._id,
        provider: "cash",
        amount,
        status: "paid",
      });

      ride.paymentId = payment._id;
      ride.paymentStatus = "paid";
      ride.paymentProvider = "cash";
      await ride.save();

      return res.json({ success: true, message: "Cash payment recorded", payment, ride });
    }

    // Otherwise create Razorpay order
    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `ride_${rideId}_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    payment = await Payment.create({
      ride: rideId,
      passenger: ride.passenger?._id,
      driver: ride.driver?._id,
      provider: "razorpay",
      providerPaymentId: order.id,
      amount,
      status: "created",
      meta: { order },
    });

    ride.paymentId = payment._id;
    ride.paymentStatus = "pending";
    ride.paymentProvider = "razorpay";
    await ride.save();

    res.json({ success: true, order, payment, ride });
  } catch (err) {
    console.error("createOrder error", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 2. Verify Razorpay Payment
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing payment verification fields" });
    }

    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generatedSignature = hmac.digest("hex");

    if (generatedSignature === razorpay_signature) {
      // ✅ Payment verified
      const payment = await Payment.findOneAndUpdate(
        { providerPaymentId: razorpay_order_id },
        { status: "paid", meta: { razorpay_payment_id, razorpay_signature } },
        { new: true }
      );

      if (payment) {
        await Ride.findByIdAndUpdate(payment.ride, {
          paymentStatus: "paid",
          paymentProvider: "razorpay",
          paymentId: payment._id,
        });
      }

      return res.json({ success: true, message: "Payment verified successfully", payment });
    } else {
      await Payment.findOneAndUpdate(
        { providerPaymentId: razorpay_order_id },
        { status: "failed" }
      );

      return res.status(400).json({ success: false, message: "Invalid signature" });
    }
  } catch (err) {
    console.error("verifyPayment error", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
