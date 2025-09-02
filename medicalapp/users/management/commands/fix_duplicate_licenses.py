
from django.core.management.base import BaseCommand
from users.models import Doctor
from django.db import transaction

class Command(BaseCommand):
    help = 'Fix duplicate license numbers by making them unique'

    def handle(self, *args, **options):
        self.stdout.write('Fixing duplicate license numbers...')
        
        with transaction.atomic():
            # Find all doctors with duplicate license numbers
            seen_licenses = set()
            doctors_to_update = []
            
            for doctor in Doctor.objects.all().order_by('id'):
                if doctor.license_number in seen_licenses:
                    # Make license number unique by appending doctor ID
                    new_license = f"{doctor.license_number}-{doctor.id}"
                    doctor.license_number = new_license
                    doctors_to_update.append(doctor)
                    self.stdout.write(
                        self.style.WARNING(
                            f'Updated doctor {doctor.id} license from {doctor.license_number} to {new_license}'
                        )
                    )
                else:
                    seen_licenses.add(doctor.license_number)
            
            # Bulk update all modified doctors
            if doctors_to_update:
                Doctor.objects.bulk_update(doctors_to_update, ['license_number'])
                self.stdout.write(
                    self.style.SUCCESS(
                        f'Successfully updated {len(doctors_to_update)} duplicate license numbers'
                    )
                )
            else:
                self.stdout.write(
                    self.style.SUCCESS('No duplicate license numbers found')
                )
