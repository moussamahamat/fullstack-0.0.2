
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from users.security import SecurityManager

User = get_user_model()

class Command(BaseCommand):
    help = 'Check user account status and fix common issues'

    def add_arguments(self, parser):
        parser.add_argument('email', type=str, help='User email to check')
        parser.add_argument('--unlock', action='store_true', help='Unlock the account')
        parser.add_argument('--reset-password', type=str, help='Reset password to new value')

    def handle(self, *args, **options):
        email = options['email']
        
        try:
            user = User.objects.get(email=email)
            
            self.stdout.write(f"User found: {user.first_name} {user.last_name}")
            self.stdout.write(f"Role: {user.role}")
            self.stdout.write(f"Is active: {user.is_active}")
            self.stdout.write(f"Failed login attempts: {user.failed_login_attempts}")
            self.stdout.write(f"Account locked until: {user.account_locked_until}")
            self.stdout.write(f"Last login: {user.last_login}")
            
            if user.is_account_locked():
                self.stdout.write(self.style.WARNING("Account is currently LOCKED"))
                if options['unlock']:
                    user.unlock_account()
                    self.stdout.write(self.style.SUCCESS("Account unlocked successfully"))
            else:
                self.stdout.write(self.style.SUCCESS("Account is not locked"))
            
            if options['reset_password']:
                new_password = options['reset_password']
                try:
                    # Validate password strength
                    validation = SecurityManager.validate_password_strength(new_password)
                    if validation['is_valid']:
                        user.set_password(new_password)
                        user.save()
                        self.stdout.write(self.style.SUCCESS("Password reset successfully"))
                    else:
                        self.stdout.write(self.style.ERROR(f"Password validation failed: {', '.join(validation['errors'])}"))
                except Exception as e:
                    self.stdout.write(self.style.ERROR(f"Error resetting password: {str(e)}"))
                    
        except User.DoesNotExist:
            self.stdout.write(self.style.ERROR(f"User with email {email} not found"))
