// UserCreate.jsx
import React, { useState, useRef } from "react";
import { useCreateUserMutation } from "../store/slices/userApi";
import { showSuccess, showError, showLoading } from "../utils/toast";
import { toast } from "react-hot-toast";
import useClickOutside from "../hooks/useClickOutside";

const UserCreate = ({ closeModal }) => {
  const modalRef = useRef(null);
  useClickOutside(modalRef, closeModal);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    address: "",
    password: "",
    role: "",
    gender: "",
    date_of_birth: "",
  });

  const [createUser] = useCreateUserMutation();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const toastId = showLoading("Creating user...");

    try {
      await createUser(formData).unwrap();
      toast.dismiss(toastId);
      showSuccess("User created successfully!");
      closeModal();
    } catch (error) {
      toast.dismiss(toastId);
      showError("Failed to create user.");
    }
  };

  return (
    <div ref={modalRef}>
      <h3 className="text-center text-base font-semibold mb-2">Create User</h3>
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">First Name</label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              required
              className="w-full py-2 px-4 border border-gray-200 rounded-md"
              placeholder="First name"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Last Name</label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              required
              className="w-full py-2 px-4 border border-gray-200 rounded-md"
              placeholder="Last name"
            />
          </div>
        </div>

        <div>
          <label className="block font-medium mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full py-2 px-4 border border-gray-200 rounded-md"
            placeholder="Email address"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Address</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            className="w-full py-2 px-4 border border-gray-200 rounded-md"
            placeholder="Address"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Phone Number</label>
          <input
            type="tel"
            name="phone_number"
            value={formData.phone_number}
            onChange={handleChange}
            required
            className="w-full py-2 px-4 border border-gray-200 rounded-md"
            placeholder="Phone number"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full py-2 px-4 border border-gray-200 rounded-md"
            placeholder="Password"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Role</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            required
            className="w-full py-2 px-4 border border-gray-200 rounded-md"
          >
            <option value="">Select role</option>
            <option value="admin">Admin</option>
            <option value="doctor">Doctor</option>
            <option value="nurse">Nurse</option>
            <option value="patient">Patient</option> {/* lowercase patient matches backend */}
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">Gender</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            required
            className="w-full py-2 px-4 border border-gray-200 rounded-md"
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>    {/* match backend case */}
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">Date of Birth</label>
          <input
            type="date"
            name="date_of_birth"
            value={formData.date_of_birth}
            onChange={handleChange}
            required
            className="w-full py-2 px-4 border border-gray-200 rounded-md"
          />
        </div>

        <div className="flex justify-end space-x-2">
          <button
            type="submit"
            className="px-4 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Create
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

export default UserCreate;
