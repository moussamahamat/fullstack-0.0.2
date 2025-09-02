
from django.core.management.base import BaseCommand
from users.models import AppointmentStatus


class Command(BaseCommand):
    help = 'Create default appointment statuses'

    def handle(self, *args, **options):
        statuses = [
            ('pending', 'Pending', '#fbbf24', 1),
            ('confirmed', 'Confirmed', '#10b981', 2),
            ('checked_in', 'Checked In', '#3b82f6', 3),
            ('in_progress', 'In Progress', '#8b5cf6', 4),
            ('completed', 'Completed', '#059669', 5),
            ('cancelled', 'Cancelled', '#ef4444', 6),
            ('no_show', 'No Show', '#f97316', 7),
            ('rescheduled', 'Rescheduled', '#06b6d4', 8),
        ]

        created_count = 0
        for name, description, color, order in statuses:
            status_obj, created = AppointmentStatus.objects.get_or_create(
                name=name,
                defaults={
                    'description': description,
                    'color_code': color,
                    'order': order,
                    'is_active': True
                }
            )
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created status: {status_obj.name}')
                )

        if created_count == 0:
            self.stdout.write(
                self.style.WARNING('All appointment statuses already exist')
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(f'Successfully created {created_count} appointment statuses')
            )
