from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import MemberProfile, TrainerProfile, TrainerPayment, CheckinLog, Payment, Specialization, Card
import uuid
from datetime import timedelta, date
from .models import MembershipPlan

MEMBERSHIP_PRICES = {
    'Basic':   50.00,
    'Premium': 120.00,
    'VIP':     200.00,
    'Student': 30.00,
}

User = get_user_model()


class CheckinLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = CheckinLog
        fields = ['id', 'member', 'time']


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['email', 'first_name', 'last_name', 'phone', 'address', 'role', 'is_active']


class CardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Card
        fields = ['id', 'card_id', 'card_type', 'is_active', 'issued_at', 'notes']


class MemberProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    cards = CardSerializer(many=True, read_only=True)
    last_visit = serializers.SerializerMethodField()
    last_payment_status = serializers.SerializerMethodField()
    last_payment_id = serializers.SerializerMethodField()
    checkin_logs = serializers.SerializerMethodField()
    rfid_uid = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = MemberProfile
        fields = [
            'id', 'user', 'membership_type', 'start_date', 'end_date',
            'trainer', 'rfid_uid',
            'last_visit', 'last_payment_status', 'checkin_logs', 'last_payment_id', 'cards'
        ]
        read_only_fields = [
            'last_visit', 'last_payment_status', 'checkin_logs', 'last_payment_id'
        ]

    def get_last_visit(self, obj):
        last_log = obj.checkinlog_set.order_by('-time').first()
        return last_log.time if last_log else None

    def get_last_payment_id(self, obj):
        last_payment = obj.payments.order_by('-due_date').first()
        return last_payment.id if last_payment else None

    def get_last_payment_status(self, obj):
        last_payment = obj.payments.order_by('-due_date').first()
        return last_payment.status if last_payment else 'pending'

    def get_checkin_logs(self, obj):
        return CheckinLogSerializer(
            obj.checkinlog_set.order_by('-time')[:5],
            many=True
        ).data

    def destroy(self, instance):
        user = instance.user
        instance.delete()
        user.delete()

    def validate(self, data):
        user_data = data.get('user', {})
        email = user_data.get('email')
        current_user = self.instance.user if self.instance else None

        if email:
            if current_user:
                if User.objects.filter(email=email).exclude(id=current_user.id).exists():
                    raise serializers.ValidationError({
                        'user': {'email': ['Un utilisateur avec cet email existe déjà.']}
                    })
            elif User.objects.filter(email=email).exists():
                raise serializers.ValidationError({
                    'user': {'email': ['Un utilisateur avec cet email existe déjà.']}
                })
        return data

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        rfid = validated_data.pop('rfid_uid', None)

        old_membership_type = instance.membership_type
        old_end_date = instance.end_date

        user = instance.user
        for attr, value in user_data.items():
            setattr(user, attr, value)
        user.save()

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if rfid is not None:
            instance.rfid_uid = rfid
            existing_card = instance.cards.filter(card_type='rfid').first()
            if existing_card:
                existing_card.card_id = rfid
                existing_card.save()
            else:
                Card.objects.create(card_id=rfid, card_type='rfid', member=instance)

        instance.save()

        new_membership_type = instance.membership_type
        new_end_date = instance.end_date

        if new_membership_type != old_membership_type or new_end_date != old_end_date:
            plan = MembershipPlan.objects.filter(
                name=new_membership_type, is_active=True
            ).first()
            amount = float(plan.price) if plan else 50.00
            Payment.objects.create(
                member=instance,
                amount=amount,
                due_date=new_end_date,
                status='paid'
            )

        return instance

    def create(self, validated_data):
        user_data = validated_data.pop('user')
        rfid = validated_data.pop('rfid_uid', None)

        if User.objects.filter(email=user_data['email']).exists():
            raise serializers.ValidationError({
                'user': {'email': ['Un utilisateur avec cet email existe déjà.']}
            })

        generated_uuid = uuid.uuid4()
        username = f"user_{generated_uuid.hex[:8]}"
        user = User.objects.create(
            username=username,
            uuid=generated_uuid,
            **user_data
        )

        profile = MemberProfile.objects.create(user=user, **validated_data)

        if rfid:
            Card.objects.create(card_id=rfid, card_type='rfid', member=profile)

        profile.save()

        plan = MembershipPlan.objects.filter(
            name=profile.membership_type, is_active=True
        ).first()
        amount = float(plan.price) if plan else 50.00

        if profile.trainer and profile.trainer.trainer_type == 'private':
            commission_rate = float(profile.trainer.commission_percentage) / 100
            trainer_commission = round(amount * commission_rate, 2)
            net_amount = round(amount - trainer_commission, 2)
            TrainerPayment.objects.create(
                trainer=profile.trainer,
                amount=trainer_commission,
                status='pending',
                method='manual',
                note=f"Commission from {profile.user.get_full_name()} membership"
            )
        else:
            net_amount = amount

        Payment.objects.create(
            member=profile,
            amount=net_amount,
            due_date=profile.end_date,
            status='paid'
        )

        return profile


class TrainerPaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = TrainerPayment
        fields = ['id', 'amount', 'date', 'status', 'method', 'note']


    
class TrainerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    specializations = serializers.PrimaryKeyRelatedField(
        queryset=Specialization.objects.all(), many=True, required=False
    )
    specialization_names = serializers.SerializerMethodField(read_only=True)
    assigned_members_count = serializers.SerializerMethodField(read_only=True)
    assigned_members = serializers.SerializerMethodField(read_only=True)
    recent_payments = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = TrainerProfile
        fields = [
            'id', 'user', 'specializations', 'specialization_names',
            'trainer_type', 'monthly_salary', 'commission_percentage',
            'assigned_members_count', 'assigned_members', 'recent_payments'
        ]

    def get_specialization_names(self, obj):
        return [spec.name for spec in obj.specializations.all()]

    def get_assigned_members_count(self, obj):
        return MemberProfile.objects.filter(trainer=obj).count()

    def get_assigned_members(self, obj):
        members = MemberProfile.objects.filter(trainer=obj).select_related('user')
        return [
            {
                'id': m.id,
                'name': f"{m.user.first_name} {m.user.last_name}",
                'email': m.user.email,
                'membership_type': m.membership_type,
                'end_date': str(m.end_date),
            }
            for m in members
        ]

    def get_recent_payments(self, obj):
        return TrainerPaymentSerializer(
            obj.payments.order_by('-date')[:5], many=True
        ).data

    def to_representation(self, instance):
        rep = super().to_representation(instance)
        rep['specializations_detail'] = [
            {'id': spec.id, 'name': spec.name}
            for spec in instance.specializations.all()
        ]
        return rep

    def destroy(self, instance):
        user = instance.user
        instance.delete()
        user.delete()

    def create(self, validated_data):
        user_data = validated_data.pop('user')
        specs_data = self.context['request'].data.get('specializations_input', [])

        user = User.objects.create(
            username=f"trainer_{uuid.uuid4().hex[:8]}",
            uuid=uuid.uuid4(),
            **user_data
        )
        trainer = TrainerProfile.objects.create(user=user, **validated_data)

        if specs_data:
            spec_objs = []
            for name in specs_data:
                spec, _ = Specialization.objects.get_or_create(name=name)
                spec_objs.append(spec)
            trainer.specializations.set(spec_objs)

        return trainer

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        request = self.context.get('request')
        specs_data = request.data.get('specializations_input') if request else None

        user = instance.user
        for attr, value in user_data.items():
            setattr(user, attr, value)
        user.save()

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if specs_data is not None:
            spec_objs = []
            for name in specs_data:
                spec, _ = Specialization.objects.get_or_create(name=name)
                spec_objs.append(spec)
            instance.specializations.set(spec_objs)

        return instance


class PaymentSerializer(serializers.ModelSerializer):
    member_name = serializers.ReadOnlyField(source='member.user.get_full_name')
    member_email = serializers.ReadOnlyField(source='member.user.email')
    member_phone = serializers.ReadOnlyField(source='member.user.phone')
    subscription_end = serializers.ReadOnlyField(source='member.end_date')

    class Meta:
        model = Payment
        fields = ['id', 'amount', 'date', 'status', 'member_name', 'member_email', 'member_phone', 'subscription_end']


class SpecializationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Specialization
        fields = ["id", "name"]
# ── Append these to the bottom of your existing serializers.py ─────────────
from .models import MembershipPlan, Course, CourseSession


class MembershipPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = MembershipPlan
        fields = ['id', 'name', 'price', 'duration_days', 'description', 'is_active', 'created_at']


class CourseSerializer(serializers.ModelSerializer):
    trainer_name = serializers.SerializerMethodField(read_only=True)
    specialization_name = serializers.SerializerMethodField(read_only=True)
    session_count = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Course
        fields = [
            'id', 'name', 'description', 'specialization', 'specialization_name',
            'trainer', 'trainer_name', 'capacity', 'price_per_session',
            'commission_percentage', 'day', 'start_time', 'end_time',
            'is_active', 'session_count'
        ]

    def get_trainer_name(self, obj):
        if obj.trainer:
            return f"{obj.trainer.user.first_name} {obj.trainer.user.last_name}"
        return None

    def get_specialization_name(self, obj):
        return obj.specialization.name if obj.specialization else None

    def get_session_count(self, obj):
        return obj.sessions.count()


class CourseSessionSerializer(serializers.ModelSerializer):
    course_name = serializers.ReadOnlyField(source='course.name')
    attendee_count = serializers.SerializerMethodField()
    trainer_payment_amount = serializers.SerializerMethodField()

    class Meta:
        model = CourseSession
        fields = [
            'id', 'course', 'course_name', 'date', 'notes',
            'attendee_count', 'trainer_payment_amount', 'logged_at'
        ]

    def get_attendee_count(self, obj):
        return obj.attendees.count()

    def get_trainer_payment_amount(self, obj):
        if obj.trainer_payment:
            return float(obj.trainer_payment.amount)
        return None