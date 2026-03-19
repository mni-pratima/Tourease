const Booking = require("../model/Booking");
const Package = require("../model/Package");
const User = require("../model/User");
const Destination = require("../model/Destination");
const Contact = require("../model/Contact");

const getAdminDashboardStats = async (req, res) => {
    try {
        // Allow both admin and serviceprovider
        if (!req.user || (req.user.role !== "admin" && req.user.role !== "serviceprovider")) {
            return res.status(403).json({ error: "Access denied. Admins only" });
        }

        const adminPackages = await Package.find({ createdBy: req.user._id }).select("_id");
        const packageIds = adminPackages.map(pkg => pkg._id);

        if (packageIds.length === 0) {
            return res.status(200).json({
                totalNumberOfPeople: 0,
                totalBookings: 0,
                totalRevenue: 0,
                canceledBookings: 0,
                totalCanceledPackages: 0,
                totalUsers: await User.countDocuments(),
                totalDestinations: await Destination.countDocuments(),
                totalPackages: await Package.countDocuments(),
                totalMessages: await Contact.countDocuments(),
            });
        }

        const stats = await Booking.aggregate([
            { $match: { package: { $in: packageIds } } },
            {
                $facet: {
                    totalNumberOfPeople: [{ $group: { _id: null, total: { $sum: "$numberOfPeople" } } }],
                    totalBookings: [{ $count: "count" }],
                    totalRevenue: [
                        { $match: { paymentStatus: "paid" } },
                        { $group: { _id: null, total: { $sum: "$amountPaid" } } }
                    ],
                    canceledBookings: [
                        { $match: { status: "Cancelled" } },
                        { $group: { _id: null, total: { $sum: 1 } } }
                    ],
                    totalCanceledPackages: [
                        { $match: { status: "Cancelled" } },
                        { $count: "count" }
                    ]
                }
            }
        ]);

        res.status(200).json({
            totalNumberOfPeople: stats[0].totalNumberOfPeople[0]?.total || 0,
            totalBookings: stats[0].totalBookings[0]?.count || 0,
            totalRevenue: stats[0].totalRevenue[0]?.total || 0,
            canceledBookings: stats[0].canceledBookings[0]?.total || 0,
            totalCanceledPackages: stats[0].totalCanceledPackages[0]?.count || 0,
            totalUsers: await User.countDocuments(),
            totalDestinations: await Destination.countDocuments(),
            totalPackages: await Package.countDocuments(),
            totalMessages: await Contact.countDocuments(),
        });
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
};

const addDestination = async (req, res) => {
    try {
        const newDestination = new Destination(req.body);
        await newDestination.save();
        res.status(201).json(newDestination);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getAdminDashboardStats, addDestination };