from django.contrib.auth.models import AbstractUser
from django.db import models
import qrcode
from io import BytesIO
from django.core.files import File
import uuid

class User(AbstractUser):
    ROLE_CHOICES = [
        ('member', 'Member'),
        ('trainer', 'Trainer'),
        ('staff', 'Staff'),
        ('admin', 'Admin'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='member') 
    phone = models.CharField(max_length=20)
    address = models.TextField(blank=True)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)


    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.role})"
    def save(self, *args, **kwargs):
        if self.is_superuser:
            self.role = 'admin'
        super().save(*args, **kwargs)
class MemberProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    membership_type = models.CharField(max_length=50)
    start_date = models.DateField()
    end_date = models.DateField()
    trainer = models.ForeignKey("TrainerProfile", null=True, blank=True, on_delete=models.SET_NULL)
    rfid_uid = models.CharField(max_length=100, blank=True, null=True)
    def __str__(self):
        return f"Member: {self.user.first_name} {self.user.last_name}"
class Specialization(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name

class TrainerProfile(models.Model):
    TRAINER_TYPE_CHOICES = [
        ('gym', 'Gym Trainer'),
        ('private', 'Private Trainer'),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    specializations = models.ManyToManyField(Specialization)
    trainer_type = models.CharField(max_length=20, choices=TRAINER_TYPE_CHOICES, default='gym')
    monthly_salary = models.DecimalField(max_digits=8, decimal_places=2, default=0)  # for gym trainers
    commission_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0)  # for private trainers (e.g. 20.00 = 20%)

    def __str__(self):
        return f"Trainer: {self.user.first_name} {self.user.last_name}"


class TrainerPayment(models.Model):
    STATUS_CHOICES = [
        ('paid', 'Paid'),
        ('pending', 'Pending'),
    ]
    METHOD_CHOICES = [
        ('online', 'Online'),
        ('manual', 'Manual'),
    ]
    trainer = models.ForeignKey(TrainerProfile, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=8, decimal_places=2)
    date = models.DateField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    method = models.CharField(max_length=20, choices=METHOD_CHOICES, default='manual')
    note = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.trainer} - {self.amount} - {self.status}"

DAYS_OF_WEEK = [
    ("monday", "Monday"),
    ("tuesday", "Tuesday"),
    ("wednesday", "Wednesday"),
    ("thursday", "Thursday"),
    ("friday", "Friday"),
    ("saturday", "Saturday"),
    ("sunday", "Sunday"),
]

class TrainerSchedule(models.Model):
    trainer = models.ForeignKey(TrainerProfile, on_delete=models.CASCADE, related_name="schedules")
    day = models.CharField(max_length=10, choices=DAYS_OF_WEEK)
    start_time = models.TimeField()
    end_time = models.TimeField()

    def __str__(self):
        return f"{self.trainer} - {self.day}: {self.start_time} to {self.end_time}"
class StaffProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    position = models.CharField(max_length=50)
    schedule = models.TextField()

    def __str__(self):
        return f"Staff: {self.user.first_name} {self.user.last_name}"

class CheckinLog(models.Model):
    member = models.ForeignKey(MemberProfile, on_delete=models.CASCADE)
    time = models.DateTimeField(auto_now_add=True)
# Add to models.py
class Card(models.Model):
    CARD_TYPE_CHOICES = (
        ('rfid', 'RFID'),
        ('nfc', 'NFC'),
        ('other', 'Other'),
    )
    card_id = models.CharField(max_length=128, unique=True)  # raw UID read from reader
    card_type = models.CharField(max_length=20, choices=CARD_TYPE_CHOICES, default='rfid')
    member = models.ForeignKey(MemberProfile, on_delete=models.CASCADE, related_name='cards', null=True, blank=True)
    is_active = models.BooleanField(default=True)
    issued_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.card_type.upper()}:{self.card_id} ({'active' if self.is_active else 'inactive'})"

class Payment(models.Model):
    member = models.ForeignKey(MemberProfile, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=8, decimal_places=2)
    date = models.DateField(auto_now_add=True)
    due_date = models.DateField()
    status = models.CharField(max_length=20, choices=[
        ('paid', 'Paid'),
        ('pending', 'Pending'),
        ('overdue', 'Overdue')
    ])
    def __str__(self):
        return f"{self.member.user.email} - {self.amount} - {self.status}"
    
class MembershipPlan(models.Model):
    name = models.CharField(max_length=50, unique=True)   # e.g. "Basic", "VIP"
    price = models.DecimalField(max_digits=8, decimal_places=2)
    duration_days = models.IntegerField(default=30)       # how long the membership lasts
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)         # hide/show in UI
    created_at = models.DateTimeField(auto_now_add=True)
 
    def __str__(self):
        return f"{self.name} – {self.price} TND"
 
 
class Course(models.Model):
    name = models.CharField(max_length=100)               # e.g. "Zumba Monday 18h"
    description = models.TextField(blank=True)
    specialization = models.ForeignKey(
        Specialization, on_delete=models.SET_NULL, null=True, blank=True,
        help_text="Only trainers with this specialization can be assigned"
    )
    trainer = models.ForeignKey(
        TrainerProfile, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='courses'
    )
    capacity = models.IntegerField(default=20)
    price_per_session = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    commission_percentage = models.DecimalField(
        max_digits=5, decimal_places=2, default=0,
        help_text="% of price_per_session paid to trainer per session"
    )
    day = models.CharField(max_length=10, choices=DAYS_OF_WEEK, blank=True)
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
 
    def __str__(self):
        return f"{self.name} ({self.trainer})"
 
 
class CourseSession(models.Model):
    """One physical occurrence of a course (logged by staff)."""
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='sessions')
    date = models.DateField()
    attendees = models.ManyToManyField(MemberProfile, blank=True, related_name='course_sessions')
    notes = models.TextField(blank=True)
    trainer_payment = models.OneToOneField(
        TrainerPayment, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='course_session'
    )
    logged_at = models.DateTimeField(auto_now_add=True)
 
    def __str__(self):
        return f"{self.course.name} – {self.date}"
 
    def save(self, *args, **kwargs):
        """Auto-create a pending TrainerPayment when a session is first logged."""
        is_new = self.pk is None
        super().save(*args, **kwargs)
        if is_new and self.course.trainer and self.course.commission_percentage > 0:
            commission = round(
                float(self.course.price_per_session)
                * float(self.course.commission_percentage) / 100,
                2
            )
            payment = TrainerPayment.objects.create(
                trainer=self.course.trainer,
                amount=commission,
                status='pending',
                method='manual',
                note=f"Commission: {self.course.name} session on {self.date}"
            )
            CourseSession.objects.filter(pk=self.pk).update(trainer_payment=payment)