import React, { useState, useRef, useCallback, useEffect } from "react";
import { useCreateWorkingHourMutation, useGetWorkingHoursQuery } from "../store/slices/workingHoursApi";
import { useGetDoctorsQuery } from "../store/slices/doctorApi";
import { toast } from "react-hot-toast";
import useClickOutside from "../hooks/useClickOutside";
import {
  XMarkIcon,
  ClockIcon,
  UserGroupIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  MagnifyingGlassIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";


// Days of the week for the dropdown
const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const WorkingHoursCreate = ({ closeModal }) => {
  const modalRef = useRef(null);
  const searchRef = useRef(null);
  useClickOutside(modalRef, closeModal);

  // Form state
  const [formData, setFormData] = useState({
    doctor: "",
    day_of_week: "",
    start_time: "09:00",
    end_time: "17:00",
  });

  // Time slots state
  const [timeSlots, setTimeSlots] = useState([
    { day_of_week: 0, start_time: "09:00", end_time: "17:00" }
  ]);

  // Validation states
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Search state
  const [doctorSearch, setDoctorSearch] = useState("");
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);
  const [selectedDoctorName, setSelectedDoctorName] = useState("");
  

  const { data: doctors = [], isLoading: loadingDoctors } = useGetDoctorsQuery();
  const { data: existingWorkingHours = [] } = useGetWorkingHoursQuery();
  const [createWorkingHour, { isLoading: isCreating }] = useCreateWorkingHourMutation();
  
  // Conflict detection state
  const [conflicts, setConflicts] = useState([]);
  const [showConflicts, setShowConflicts] = useState(false);

  // Filter doctors based on search query
  const filteredDoctors = (doctors?.results || doctors || []).filter(
    (doctor) =>
      doctorSearch === "" || 
      `${doctor.first_name} ${doctor.last_name}`
        .toLowerCase()
        .includes(doctorSearch.toLowerCase()) ||
      doctor.specialization?.toLowerCase().includes(doctorSearch.toLowerCase())
  ).slice(0, 10);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when field is edited
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  // Handle time slot changes
  const handleTimeSlotChange = (index, field, value) => {
    const newTimeSlots = [...timeSlots];
    newTimeSlots[index] = {
      ...newTimeSlots[index],
      [field]: field === 'day_of_week' ? daysOfWeek.indexOf(value) : value
    };
    setTimeSlots(newTimeSlots);
  };

  // Add a new time slot
  const addTimeSlot = () => {
    setTimeSlots([
      ...timeSlots,
      { day_of_week: 0, start_time: "09:00", end_time: "17:00" },
    ]);
  };

  // Remove a time slot
  const removeTimeSlot = (index) => {
    if (timeSlots.length > 1) {
      const newTimeSlots = [...timeSlots];
      newTimeSlots.splice(index, 1);
      setTimeSlots(newTimeSlots);
    }
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      // Prepare the data for the API
      const workingHoursData = {
        doctor: formData.doctor,
        is_active: true,
        items: timeSlots.map((slot) => ({
          day_of_week: typeof slot.day_of_week === 'number' 
            ? slot.day_of_week 
            : daysOfWeek.indexOf(slot.day_of_week),
          start_time: slot.start_time,
          end_time: slot.end_time,
        })),
      };

      // Call the API
      await createWorkingHour(workingHoursData).unwrap();
      
      // Show success message and close the modal
      toast.success("Working hours created successfully");
      closeModal(true); // Pass true to indicate successful creation
    } catch (error) {
      console.error("Error creating working hours:", error);
      toast.error(
        error?.data?.message || "Une erreur est survenue lors de la création des horaires"
      );
    }
  };

  // Time conflict detection utilities
  const checkTimeOverlap = (time1Start, time1End, time2Start, time2End) => {
    const start1 = new Date(`2000-01-01T${time1Start}`);
    const end1 = new Date(`2000-01-01T${time1End}`);
    const start2 = new Date(`2000-01-01T${time2Start}`);
    const end2 = new Date(`2000-01-01T${time2End}`);
    
    return start1 < end2 && start2 < end1;
  };

  const detectConflicts = (slots, doctorId) => {
    const detectedConflicts = [];
    
    // Check internal conflicts (within current time slots)
    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        const slot1 = slots[i];
        const slot2 = slots[j];
        
        // Check if same day
        if (slot1.day_of_week === slot2.day_of_week) {
          if (checkTimeOverlap(slot1.start_time, slot1.end_time, slot2.start_time, slot2.end_time)) {
            detectedConflicts.push({
              type: 'internal',
              message: `Time slots ${i + 1} and ${j + 1} overlap on ${daysOfWeek[slot1.day_of_week]}`,
              slots: [i, j],
              severity: 'error'
            });
          }
        }
      }
    }
    
    // Check conflicts with existing schedules
    if (doctorId && existingWorkingHours.length > 0) {
      const doctorExistingSchedules = existingWorkingHours.filter(wh => 
        (wh.doctor_id === doctorId || wh.doctor?.id === doctorId) && wh.items
      );
      
      slots.forEach((newSlot, slotIndex) => {
        doctorExistingSchedules.forEach(existingWH => {
          existingWH.items?.forEach(existingItem => {
            if (existingItem.day_of_week === newSlot.day_of_week) {
              if (checkTimeOverlap(
                newSlot.start_time, newSlot.end_time,
                existingItem.start_time, existingItem.end_time
              )) {
                detectedConflicts.push({
                  type: 'existing',
                  message: `Time slot ${slotIndex + 1} conflicts with existing schedule on ${daysOfWeek[newSlot.day_of_week]} (${existingItem.start_time}-${existingItem.end_time})`,
                  slots: [slotIndex],
                  existingSchedule: existingItem,
                  severity: 'error'
                });
              }
            }
          });
        });
      });
    }
    
    // Check for healthcare-specific violations
    const daySchedules = {};
    slots.forEach((slot, index) => {
      if (!daySchedules[slot.day_of_week]) {
        daySchedules[slot.day_of_week] = [];
      }
      daySchedules[slot.day_of_week].push({ ...slot, index });
    });
    
    // Check for excessive daily hours
    Object.entries(daySchedules).forEach(([dayOfWeek, daySlots]) => {
      const totalMinutes = daySlots.reduce((total, slot) => {
        const start = new Date(`2000-01-01T${slot.start_time}`);
        const end = new Date(`2000-01-01T${slot.end_time}`);
        return total + (end - start) / (1000 * 60);
      }, 0);
      
      if (totalMinutes > 12 * 60) { // More than 12 hours
        detectedConflicts.push({
          type: 'healthcare',
          message: `Total working hours on ${daysOfWeek[dayOfWeek]} exceed 12 hours (${Math.round(totalMinutes/60)}h ${totalMinutes%60}m)`,
          slots: daySlots.map(s => s.index),
          severity: 'warning'
        });
      }
    });
    
    return detectedConflicts;
  };

  // Form validation with conflict detection
  const validateForm = () => {
    const newErrors = {};

    if (!formData.doctor) {
      newErrors.doctor = "Doctor is required";
    }

    // Validate each time slot
    timeSlots.forEach((slot, index) => {
      if (slot.day_of_week === "") {
        newErrors[`timeSlot_${index}_day`] = "Day is required";
      }
      if (!slot.start_time) {
        newErrors[`timeSlot_${index}_start`] = "Start time is required";
      }
      if (!slot.end_time) {
        newErrors[`timeSlot_${index}_end`] = "End time is required";
      } else if (slot.start_time && slot.end_time <= slot.start_time) {
        newErrors[`timeSlot_${index}_end`] = "End time must be after start time";
      }
    });
    
    // Detect conflicts
    const detectedConflicts = detectConflicts(timeSlots, formData.doctor);
    setConflicts(detectedConflicts);
    
    // Add conflict errors
    const errorConflicts = detectedConflicts.filter(c => c.severity === 'error');
    if (errorConflicts.length > 0) {
      newErrors.conflicts = `${errorConflicts.length} scheduling conflict${errorConflicts.length !== 1 ? 's' : ''} detected`;
      setShowConflicts(true);
    }

    return newErrors;
  };
  
  // Real-time conflict checking when time slots change
  useEffect(() => {
    if (formData.doctor && timeSlots.length > 0) {
      const detectedConflicts = detectConflicts(timeSlots, formData.doctor);
      setConflicts(detectedConflicts);
    }
  }, [timeSlots, formData.doctor, existingWorkingHours]);

  // Format time for display
  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${period}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 p-4 pt-8">
      <div 
        ref={modalRef}
        className="bg-white rounded-xl shadow-3xl w-full max-w-4xl max-h-[85vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <ClockIcon className="h-6 w-6 text-emerald-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-800">
                Create Working Hours
              </h2>
            </div>
            <button
              onClick={closeModal}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              aria-label="Close"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Doctor Selection - Searchable Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Doctor <span className="text-red-500">*</span>
            </label>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className={`block w-full pl-10 pr-3 py-3 border rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors ${
                  errors.doctor ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'
                }`}
                placeholder="Search for doctor by name or specialization..."
                value={selectedDoctorName || doctorSearch}
                onChange={(e) => {
                  setDoctorSearch(e.target.value);
                  setSelectedDoctorName("");
                  setFormData(prev => ({ ...prev, doctor: "" }));
                  setShowDoctorDropdown(true);
                  if (errors.doctor) {
                    setErrors(prev => ({ ...prev, doctor: undefined }));
                  }
                }}
                onFocus={() => setShowDoctorDropdown(true)}
                onBlur={() => setTimeout(() => setShowDoctorDropdown(false), 200)}
              />
              
              {/* Dropdown */}
              {showDoctorDropdown && doctorSearch && filteredDoctors.length > 0 && (
                <div className="absolute z-30 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {filteredDoctors.map((doctor) => (
                    <div
                      key={doctor.id}
                      className="px-3 py-2 hover:bg-emerald-50 cursor-pointer flex items-center gap-3"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, doctor: doctor.id }));
                        setSelectedDoctorName(`Dr. ${doctor.first_name} ${doctor.last_name}`);
                        setDoctorSearch("");
                        setShowDoctorDropdown(false);
                        if (errors.doctor) {
                          setErrors(prev => ({ ...prev, doctor: undefined }));
                        }
                      }}
                    >
                      <div className="h-8 w-8 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 flex items-center justify-center text-white font-semibold text-xs">
                        {doctor.first_name.charAt(0)}{doctor.last_name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          Dr. {doctor.first_name} {doctor.last_name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {doctor.specialization || 'General Practitioner'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {errors.doctor && (
              <div className="mt-2 flex items-center gap-2 text-red-600">
                <ExclamationTriangleIcon className="h-4 w-4" />
                <p className="text-sm">{errors.doctor}</p>
              </div>
            )}
          </div>

          {/* Conflict Warning Display */}
          {conflicts.length > 0 && (
            <div className="mb-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-yellow-800 mb-2">
                      {conflicts.filter(c => c.severity === 'error').length > 0 
                        ? 'Schedule Conflicts Detected' 
                        : 'Schedule Warnings'
                      }
                    </h4>
                    <div className="space-y-2">
                      {conflicts.map((conflict, index) => (
                        <div
                          key={index}
                          className={`text-sm p-2 rounded ${
                            conflict.severity === 'error'
                              ? 'bg-red-50 text-red-800 border border-red-200'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          <div className="font-medium">
                            {conflict.severity === 'error' ? '⚠️ Conflict:' : '📋 Warning:'}
                          </div>
                          <div>{conflict.message}</div>
                        </div>
                      ))}
                    </div>
                    {conflicts.filter(c => c.severity === 'error').length > 0 && (
                      <div className="mt-3 text-sm text-yellow-700">
                        <InformationCircleIcon className="h-4 w-4 inline mr-1" />
                        Please resolve conflicts before creating the schedule.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Time Slots Section */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-800">Time Slots</h3>
              <button
                type="button"
                onClick={addTimeSlot}
                className="inline-flex items-center px-3 py-2.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
              >
                <PlusIcon className="-ml-0.5 mr-1.5 h-4 w-4" />
                Add Time Slot
              </button>
            </div>

            {timeSlots.map((slot, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-lg mb-4 relative">
                {timeSlots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTimeSlot(index)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                    aria-label="Remove time slot"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Day of Week */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Day of Week <span className="text-red-500">*</span>
                    </label>
                    <select
                      className="w-full rounded-lg border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500 text-sm py-3.5 px-3 bg-white"
                      value={daysOfWeek[slot.day_of_week] || ''}
                      onChange={(e) => handleTimeSlotChange(index, 'day_of_week', e.target.value)}
                    >
                      <option value="" className="text-gray-500">Select a day</option>
                      {daysOfWeek.map((day, i) => (
                        <option key={day} value={day} className="text-gray-900">
                          {day}
                        </option>
                      ))}
                    </select>
                    {errors[`timeSlot_${index}_day`] && (
                      <p className="mt-1 text-sm text-red-600">{errors[`timeSlot_${index}_day`]}</p>
                    )}
                  </div>

                  {/* Start Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Time <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <ClockIcon className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        type="time"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                        value={slot.start_time}
                        onChange={(e) => handleTimeSlotChange(index, 'start_time', e.target.value)}
                      />
                    </div>
                    {errors[`timeSlot_${index}_start`] && (
                      <p className="mt-1 text-sm text-red-600">{errors[`timeSlot_${index}_start`]}</p>
                    )}
                  </div>

                  {/* End Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Time <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <ClockIcon className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        type="time"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                        value={slot.end_time}
                        onChange={(e) => handleTimeSlotChange(index, 'end_time', e.target.value)}
                        min={slot.start_time}
                      />
                    </div>
                    {errors[`timeSlot_${index}_end`] && (
                      <p className="mt-1 text-sm text-red-600">{errors[`timeSlot_${index}_end`]}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Form Actions */}
          <div className="mt-8 flex justify-end space-x-3">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
              disabled={isCreating}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 ${
                conflicts.filter(c => c.severity === 'error').length > 0
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
              disabled={isCreating || !formData.doctor || timeSlots.length === 0 || conflicts.filter(c => c.severity === 'error').length > 0}
            >
              {isCreating ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </>
              ) : (
                <>
                  {conflicts.filter(c => c.severity === 'warning').length > 0 && '⚠️ '}
                  Create Schedule
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkingHoursCreate;
