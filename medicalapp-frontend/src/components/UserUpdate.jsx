import React, { useState, useEffect, useRef } from "react";
import useClickOutside from "../hooks/useClickOutside";
import { useUpdateUserMutation } from "../store/slices/userApi";
import { showSuccess, showError } from "../utils/toast";

const UserUpdate = ({ user, closeModal }) => {
  const modalRef = useRef();
  useClickOutside(modalRef, closeModal);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    role: "",
    date_of_birth: "",
    address: "",
    gender: "",
  });

  const [updateUser] = useUpdateUserMutation();

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone_number: user.phone_number || "",
        role: user.role || "",
        date_of_birth: user.date_of_birth || "",
        address: user.address || "",
        gender: user.gender || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Corrected updateUser call to match API expectation
      await updateUser({ id: user.id, data: formData }).unwrap();
      showSuccess("User updated successfully!");
      closeModal();
    } catch (error) {
      showError("Failed to update user.");
    }
  };

  return (
    <div ref={modalRef} className="p-4 bg-white rounded w-full max-w-md mx-auto">
      <h3 className="text-center text-base font-semibold mb-4">Update User</h3>
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        {/* Input Fields */}
        {[
          { name: "first_name", label: "First Name", type: "text" },
          { name: "last_name", label: "Last Name", type: "text" },
          { name: "email", label: "Email", type: "email" },
          { name: "phone_number", label: "Phone Number", type: "text" },
          { name: "date_of_birth", label: "Date of Birth", type: "date" },
        ].map(({ name, label, type }) => (
          <div key={name}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
              type={type}
              name={name}
              value={formData[name]}
              onChange={handleChange}
              className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>
        ))}

        {/* Role Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <option value="">Select Role</option>
            <option value="admin">Admin</option>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
            <option value="employee">Employee</option>
          </select>
        </div>

        {/* Gender Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Address Textarea */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows={3}
            className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-2">
          <button
            type="submit"
            className="px-4 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Update
          </button>
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserUpdate;
