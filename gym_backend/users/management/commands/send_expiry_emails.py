from django.core.management.base import BaseCommand
from django.core.mail import send_mail
from django.conf import settings
from datetime import date
from users.models import MemberProfile

class Command(BaseCommand):
    help = 'Send renewal reminder emails to members whose membership expired today'

    def handle(self, *args, **kwargs):
        today = date.today()

        # Only members whose membership expired TODAY — so the email fires once
        expired_today = MemberProfile.objects.filter(
            end_date=today,
            user__is_active=True
        ).select_related('user')

        if not expired_today.exists():
            self.stdout.write('No memberships expired today.')
            return

        sent = 0
        for member in expired_today:
            user = member.user
            if not user.email:
                continue
            try:
                send_mail(
                    subject='Your Gym Membership Has Expired',
                    message=f"""Hi {user.first_name},

Your gym membership expired today ({member.end_date}).

Please visit the gym or contact us to renew and regain full access.

Best regards,
The Gym Team""",
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                    fail_silently=False,
                )
                sent += 1
                self.stdout.write(f'  Sent to {user.email}')
            except Exception as e:
                self.stderr.write(f'  Failed for {user.email}: {e}')

        self.stdout.write(self.style.SUCCESS(f'Done — {sent} email(s) sent.'))