
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from users.models import Doctor, Patient, Department, Hospital, ServiceType

User = get_user_model()

class Command(BaseCommand):
    help = 'Create test data for development'

    def handle(self, *args, **options):
        # Create hospital
        hospital, created = Hospital.objects.get_or_create(
            name="General Hospital",
            defaults={
                'address': '123 Medical St',
                'phone': '555-0123',
                'email': 'info@generalhospital.com'
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS('Created hospital'))

        # Create department
        department, created = Department.objects.get_or_create(
            hospital=hospital,
            name="General Medicine",
            defaults={'description': 'General medical services'}
        )
        if created:
            self.stdout.write(self.style.SUCCESS('Created department'))

        # Create service type
        service_type, created = ServiceType.objects.get_or_create(
            department=department,
            name="Consultation",
            defaults={
                'duration_minutes': 30,
                'base_price': 100.00,
                'description': 'General consultation'
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS('Created service type'))

        # Create test patient
        try:
            patient = Patient.objects.get(id=4)
            self.stdout.write(self.style.WARNING('Patient with ID 4 already exists'))
        except Patient.DoesNotExist:
            patient = Patient.objects.create_user(
                email='patient4@example.com',
                first_name='Test',
                last_name='Patient4',
                password='testpass123456',
                role='patient',
                date_of_birth='1990-01-01',
                gender='Male'
            )
            self.stdout.write(self.style.SUCCESS('Created patient with ID 4'))

        # Create test doctor
        try:
            doctor = Doctor.objects.get(id=2)
            self.stdout.write(self.style.WARNING('Doctor with ID 2 already exists'))
        except Doctor.DoesNotExist:
            doctor = Doctor.objects.create_user(
                email='doctor2@example.com',
                first_name='Test',
                last_name='Doctor2',
                password='testpass123456',
                role='doctor',
                specialization='General Medicine',
                license_number='LIC002',
                department=department,
                consultation_fee=150.00
            )
            self.stdout.write(self.style.SUCCESS('Created doctor with ID 2'))

        self.stdout.write(self.style.SUCCESS('Test data creation completed!'))
