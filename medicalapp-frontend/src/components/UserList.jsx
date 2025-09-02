import React, { useState } from "react";
import {
  useGetUsersQuery,
  useDeleteUserMutation,
} from "../store/slices/userApi";
import {
  PlusIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/solid";
import UserCreate from "./UserCreate";
import UserDetail from "./UserDetail";
import UserUpdate from "./UserUpdate";
import { showSuccess, showError, showLoading } from "../utils/toast";
import { toast } from "react-hot-toast";

const UserList = () => {
  const { data: users, isLoading, error } = useGetUsersQuery();
  const [deleteUser] = useDeleteUserMutation();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const openCreateModal = () => setIsCreateModalOpen(true);
  const closeCreateModal = () => setIsCreateModalOpen(false);

  const openDetailModal = (user) => {
    setSelectedUser(user);
    setIsDetailModalOpen(true);
  };
  const closeDetailModal = () => {
    setSelectedUser(null);
    setIsDetailModalOpen(false);
  };

  const openUpdateModal = (user) => {
    setSelectedUser(user);
    setIsUpdateModalOpen(true);
  };
  const closeUpdateModal = () => {
    setSelectedUser(null);
    setIsUpdateModalOpen(false);
  };

  const handleDelete = async (id) => {
    const toastId = showLoading("Deleting user...");
    try {
      await deleteUser(id).unwrap();
      toast.dismiss(toastId);
      showSuccess("User deleted successfully.");
    } catch (err) {
      toast.dismiss(toastId);
      showError("Failed to delete user.");
    }
  };

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error fetching users</p>;

  return (
    <div className="mt-0">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-base font-semibold">Users List</h3>
        <button
          onClick={openCreateModal}
          className="p-1 bg-gray-500 text-white rounded-full hover:bg-gray-700 transition shadow"
          title="Create User"
        >
          <PlusIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <div className="w-full fixed inset-0 flex items-start justify-center bg-black bg-opacity-50 z-50 overflow-y-auto">
          <div className="bg-white mt-20 p-6 rounded-md shadow-md max-w-md w-full">
            <UserCreate closeModal={closeCreateModal} />
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {isDetailModalOpen && (
        <UserDetail user={selectedUser} onClose={closeDetailModal} />
      )}

      {/* Update Modal */}
      {isUpdateModalOpen && (
        <div className="w-full fixed inset-0 flex items-start justify-center bg-black bg-opacity-50 z-50 overflow-y-auto">
          <div className="bg-white mt-20 p-6 rounded-md shadow-md max-w-md w-full">
            <UserUpdate user={selectedUser} closeModal={closeUpdateModal} />
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="overflow-x-auto bg-white rounded-md shadow-md border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-gray-700 text-left">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3">Role</th>
              <th className="px-6 py-3">Gender</th>
              <th className="px-6 py-3">Phone</th>
              <th className="px-6 py-3">DOB</th>
               <th className="px-6 py-3">Role</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 max-w-[150px] truncate overflow-hidden whitespace-nowrap capitalize">{user.id}</td>
                <td className="px-6 py-4 max-w-[150px] truncate overflow-hidden whitespace-nowrap capitalize capitalize">
                  {user.first_name} {user.last_name}
                </td>
                <td className="px-6 py-4 max-w-[150px] truncate overflow-hidden whitespace-nowrap">{user.email}</td>
                <td className="px-6 py-4 max-w-[150px] truncate overflow-hidden whitespace-nowrap capitalize">{user.role}</td>
                <td className="px-6 py-4 max-w-[150px] truncate overflow-hidden whitespace-nowrap capitalize">{user.gender}</td>
                <td className="px-6 py-4 max-w-[150px] truncate overflow-hidden whitespace-nowrap capitalize">{user.phone_number}</td>
                <td className="px-6 py-4 max-w-[150px] truncate overflow-hidden whitespace-nowrap capitalize">{user.date_of_birth}</td>
                <td className="px-6 py-4 max-w-[150px] truncate overflow-hidden whitespace-nowrap capitalize">{user.role}</td>
                <td className="px-6 py-4 max-w-[150px] truncate overflow-hidden whitespace-nowrap capitalize flex flex-row items-center space-x-2">
                  <button
                    onClick={() => openDetailModal(user)}
                    className="p-1 text-gray-600 rounded hover:bg-gray-200"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => openUpdateModal(user)}
                    className="p-1 text-gray-600 rounded hover:bg-gray-200"
                  >
                    <PencilSquareIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(user.id)}
                    className="p-1 text-gray-600 rounded hover:bg-gray-200"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserList;
