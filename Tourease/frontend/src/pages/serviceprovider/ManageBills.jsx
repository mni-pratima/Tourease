import React, { useEffect, useState } from "react";
import AdminHeader from "../../components/Admin/Header";
import Sidebar from "../../components/Admin/Sidebar";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const ManageBills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    user: "",
    bookingId: "",
    amount: "",
    description: "",
    status: "unpaid",
  });
  const [editingBillId, setEditingBillId] = useState(null);

  const navigate = useNavigate();

  // Fetch existing bills
  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/bills", { withCredentials: true });
      setBills(res.data);
    } catch (error) {
      toast.error("Failed to fetch bills");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBills();
  }, []);

  // Fetch booking details when bookingId changes and is valid integer
  useEffect(() => {
    const fetchBookingDetails = async () => {
      if (!form.bookingId || isNaN(form.bookingId)) return;
      try {
        const res = await axios.get(`/api/bills/booking/${form.bookingId}`, { withCredentials: true });
        if (res.data) {
          setForm(prevForm => ({
            ...prevForm,
            user: res.data.user?._id || "",
            package: res.data.package?._id || "",
            bookingDate: res.data.bookingDate || "",
            numberOfPeople: res.data.numberOfPeople || 0,
            amount: res.data.amount,
            description: res.data.description,
            status: res.data.status,
          }));
        }
      } catch (error) {
        toast.error("Failed to fetch booking details");
      }
    };
    fetchBookingDetails();
  }, [form.bookingId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "bookingId" && value !== "" && !/^\d*$/.test(value)) return; // Only allow digits for bookingId

    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!form.bookingId) {
      toast.error("Please enter valid Booking ID");
      return;
    }

    try {
      let payload;

      if (form._id) {
        // Edit mode
        payload = {
          _id: form._id,
          user: form.user || form._id,
          bookingId: Number(form.bookingId),
          amount: Number(form.amount),
          description: form.description,
          status: form.status,
        };
        await axios.put(`/api/bills/${form._id}`, payload, {
          withCredentials: true,
        });
        // Also update paymentStatus on booking via new API
        await axios.put(`/api/bookings/payment-status/${form.bookingId}`, { paymentStatus: form.status }, { withCredentials: true });
        toast.success("Bill and payment status updated successfully");
      } else {
        // Create mode
        payload = {
          user: form.user,
          bookingId: Number(form.bookingId),
          amount: Number(form.amount),
          description: form.description,
          status: form.status,
        };
        await axios.post("/api/bills", payload, {
          withCredentials: true,
        });
        toast.success("Bill created successfully");
      }

      // Reset form
      setForm({
        user: "",
        bookingId: "",
        amount: "",
        description: "",
        status: "unpaid",
      });

      setEditingBillId(null);
      setShowForm(false);
      fetchBills();

    } catch (error) {
      console.error("Error saving bill:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });

      toast.error(error.response?.data?.error || "Failed to save bill");
    }
  };

  const handleEdit = (bill) => {
    setForm({
      _id: bill._id,
      user: bill.user,
      bookingId: bill.bookingId || "",
      amount: bill.amount,
      description: bill.description || "",
      status: bill.status,
    });
    setEditingBillId(bill._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bill?")) return;

    try {
      await axios.delete(`/api/bills/${id}`, { withCredentials: true });
      toast.success("Bill deleted successfully");
      fetchBills();
    } catch (error) {
      console.error("Error deleting bill:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error("Failed to delete bill");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <AdminHeader />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-semibold text-gray-700">Manage Bills</h1>
            {!showForm && (
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                onClick={() => {
                  setForm({
                    user: "",
                    bookingId: "",
                    amount: "",
                    description: "",
                    status: "pending",
                  });
                  setShowForm(true);
                }}
              >
                Create Bill
              </button>
            )}
          </div>

          {showForm && (
            <div className="bg-white p-6 rounded shadow mb-6 w-full max-w-xl mx-auto">
              <h2 className="text-xl font-semibold mb-4 text-center">
                {form._id ? "Edit Bill" : "Add New Bill"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Booking ID</label>
                  <input
                    type="text"
                    name="bookingId"
                    value={form.bookingId}
                    onChange={handleChange}
                    placeholder="Enter booking ID"
                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  <input
                    type="number"
                    name="amount"
                    value={form.amount}
                    readOnly
                    placeholder="Amount fetched from booking"
                    className="w-full p-2 border border-gray-300 rounded bg-gray-100 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    name="description"
                    value={form.description}
                    readOnly
                    placeholder="Description fetched from booking"
                    className="w-full p-2 border border-gray-300 rounded bg-gray-100 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="rejected">Rejected</option>
                    <option value="partial pay">Partial Pay</option>
                  </select>
                </div>

                <div className="flex justify-end gap-4 mt-6">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setForm({
                        user: "",
                        bookingId: "",
                        amount: "",
                        description: "",
                        status: "pending",
                      });
                      setEditingBillId(null);
                    }}
                    className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <p>Loading bills...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white rounded-lg shadow overflow-hidden">
                <thead className="bg-gray-200 text-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left">Booking ID</th>
                    <th className="px-6 py-3 text-left">UserName</th>
                    <th className="px-6 py-3 text-left">Payment Status</th>
                    <th className="px-6 py-3 text-left">Details</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {bills.length > 0 ? (
                    bills.map((bill) => (
                      <tr key={bill._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">{bill.bookingId}</td>
                        <td className="px-6 py-4">{bill.booking?.userName || "-"}</td>
                        <td className={`px-6 py-4 font-semibold ${
                          bill.status === 'paid' ? 'text-green-600' :
                          bill.status === 'cancelled' ? 'text-red-600' :
                          bill.status === 'rejected' ? 'text-red-600' :
                          'text-yellow-600'
                        }`}>
                          {bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => navigate("/serviceprovider/booking-details", { state: { booking: bill.booking, packageData: bill.packageData } })}
                            className="text-blue-600 hover:underline"
                          >
                            View Bill
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => handleEdit(bill)}
                            className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500 transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(bill._id)}
                            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center py-6 text-gray-500">
                        No bills found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ManageBills;

