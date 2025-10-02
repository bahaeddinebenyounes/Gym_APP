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
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    phone = models.CharField(max_length=20)
    address = models.TextField(blank=True)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)


    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.role})"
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
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    specializations = models.ManyToManyField(Specialization)

    def __str__(self):
        return f"Trainer: {self.user.first_name} {self.user.last_name}"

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
    