from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from rest_framework import status


class IsAdmin(BasePermission):
    """Admin users have full access to all resources"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class IsDoctor(BasePermission):
    """Doctor users can access doctor-specific resources"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'doctor'

    def has_object_permission(self, request, view, obj):
        # Doctors can only access their own resources
        if hasattr(obj, 'doctor'):
            return obj.doctor == request.user
        if hasattr(obj, 'user') and obj.user.role == 'doctor':
            return obj.user == request.user
        return True


class IsPatient(BasePermission):
    """Patient users can access patient-specific resources"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'patient'

    def has_object_permission(self, request, view, obj):
        # Patients can only access their own resources
        if hasattr(obj, 'patient'):
            return obj.patient == request.user
        if hasattr(obj, 'user') and obj.user.role == 'patient':
            return obj.user == request.user
        return True


class IsEmployee(BasePermission):
    """Employee users can access employee-specific resources"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'employee'


class IsDoctorOrEmployee(BasePermission):
    """Allow access to doctors and employees"""
    def has_permission(self, request, view):
        return (request.user.is_authenticated and 
                request.user.role in ['doctor', 'employee'])


class IsAdminOrEmployee(BasePermission):
    """Allow access to admins and employees"""
    def has_permission(self, request, view):
        return (request.user.is_authenticated and 
                request.user.role in ['admin', 'employee'])


class IsOwnerOrReadOnly(BasePermission):
    """
    Custom permission to only allow owners of an object to edit it.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions for any authenticated user
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True

        # Write permissions only to the owner of the object
        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'patient'):
            return obj.patient == request.user
        if hasattr(obj, 'doctor'):
            return obj.doctor == request.user
        
        return False


class CanAccessPatientData(BasePermission):
    """Permission for accessing patient data - doctors, employees, admins, and the patient themselves"""
    def has_permission(self, request, view):
        return (request.user.is_authenticated and 
                request.user.role in ['doctor', 'employee', 'admin', 'patient'])

    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Admins and employees have full access
        if user.role in ['admin', 'employee']:
            return True
            
        # Patients can only access their own data
        if user.role == 'patient':
            if hasattr(obj, 'patient'):
                return obj.patient == user
            if hasattr(obj, 'user') and obj.user.role == 'patient':
                return obj.user == user
                
        # Doctors can access their patients' data
        if user.role == 'doctor':
            if hasattr(obj, 'doctor'):
                return obj.doctor == user
            # Additional logic for appointments, medical records, etc.
            if hasattr(obj, 'patient'):
                # Check if doctor has treated this patient
                from .models import Appointment
                return Appointment.objects.filter(
                    patient=obj.patient, 
                    doctor=user,
                    status__in=['confirmed', 'completed']
                ).exists()
                
        return False


class IsSecretary(BasePermission):
    """Secretary users can access general information but not sensitive medical data"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'secretary'


class IsSecretaryOrHigher(BasePermission):
    """Allow access to secretary, employee, admin roles - for general data"""
    def has_permission(self, request, view):
        return (request.user.is_authenticated and 
                request.user.role in ['secretary', 'employee', 'admin'])


class IsNotSecretary(BasePermission):
    """Restrict secretary access - for sensitive medical data"""
    def has_permission(self, request, view):
        return (request.user.is_authenticated and 
                request.user.role != 'secretary')


class CanAccessGeneralData(BasePermission):
    """Permission for general data that secretary can access"""
    def has_permission(self, request, view):
        return (request.user.is_authenticated and 
                request.user.role in ['doctor', 'employee', 'admin', 'secretary', 'patient'])

    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Admins, employees, and secretaries have access to general data
        if user.role in ['admin', 'employee', 'secretary']:
            return True
            
        # Patients can only access their own data
        if user.role == 'patient':
            if hasattr(obj, 'patient'):
                return obj.patient == user
            if hasattr(obj, 'user') and obj.user.role == 'patient':
                return obj.user == user
                
        # Doctors can access their related data
        if user.role == 'doctor':
            if hasattr(obj, 'doctor'):
                return obj.doctor == user
                
        return False


class CanAccessSensitiveMedicalData(BasePermission):
    """Permission for sensitive medical data - excludes secretary"""
    def has_permission(self, request, view):
        return (request.user.is_authenticated and 
                request.user.role in ['doctor', 'employee', 'admin', 'patient'])

    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Admins and employees have full access to sensitive medical data
        if user.role in ['admin', 'employee']:
            return True
            
        # Patients can only access their own sensitive medical data
        if user.role == 'patient':
            if hasattr(obj, 'patient'):
                return obj.patient == user
            if hasattr(obj, 'user') and obj.user.role == 'patient':
                return obj.user == user
                
        # Doctors can access their patients' sensitive medical data
        if user.role == 'doctor':
            if hasattr(obj, 'doctor'):
                return obj.doctor == user
            # Check if doctor has treated this patient
            if hasattr(obj, 'patient'):
                from .models import Appointment
                return Appointment.objects.filter(
                    patient=obj.patient, 
                    doctor=user,
                    status__in=['confirmed', 'completed']
                ).exists()
                
        return False


class CanManageAppointments(BasePermission):
    """Permission for managing appointments - secretary can view but not see status"""
    def has_permission(self, request, view):
        return (request.user.is_authenticated and 
                request.user.role in ['doctor', 'employee', 'admin', 'patient', 'secretary'])

    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Admins and employees can manage all appointments
        if user.role in ['admin', 'employee']:
            return True
            
        # Secretaries can view appointments but with restrictions
        if user.role == 'secretary':
            # Only allow read access, no write access
            if request.method in ['GET', 'HEAD', 'OPTIONS']:
                return True
            return False
            
        # Patients can only view/cancel their own appointments
        if user.role == 'patient':
            if request.method in ['GET', 'HEAD', 'OPTIONS', 'DELETE']:
                return obj.patient == user
            return False
            
        # Doctors can manage appointments assigned to them
        if user.role == 'doctor':
            return obj.doctor == user
            
        return False
