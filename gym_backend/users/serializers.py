from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import MemberProfile, TrainerProfile, CheckinLog,Payment, Specialization, Card
import uuid
from datetime import timedelta, date

User = get_user_model()
class CheckinLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = CheckinLog
        fields = ['id', 'member', 'time',]
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        # On exclude username, on auto-génère en create()
        fields = ['email', 'first_name', 'last_name', 'phone', 'address', 'role','is_active']

class CardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Card
        fields = ['id', 'card_id', 'card_type', 'is_active', 'issued_at', 'notes']
class MemberProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    cards = CardSerializer(many=True, read_only=True)  # show assigned cards
    last_visit = serializers.SerializerMethodField()
    last_payment_status = serializers.SerializerMethodField()
    last_payment_id = serializers.SerializerMethodField()
    checkin_logs = serializers.SerializerMethodField()
    rfid_uid = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = MemberProfile
        fields = [
            'id', 'user', 'membership_type', 'start_date', 'end_date',
            'trainer','rfid_uid',
            'last_visit', 'last_payment_status', 'checkin_logs', 'last_payment_id','cards'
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
        """
        Override the destroy method to delete the associated user
        when a member profile is deleted
        """
        user = instance.user
        # Delete the member profile first
        instance.delete()
        # Then delete the user
        user.delete()
    def validate(self, data):
        user_data = data.get('user', {})
        email = user_data.get('email')
        
        # Get current user instance if updating
        current_user = self.instance.user if self.instance else None
        
        if email:
            # Exclude current user when checking email existence during update
            if current_user:
                if User.objects.filter(email=email).exclude(id=current_user.id).exists():
                    raise serializers.ValidationError({
                        'user': {'email': ['Un utilisateur avec cet email existe déjà.']}
                    })
            # Normal check during creation
            elif User.objects.filter(email=email).exists():
                raise serializers.ValidationError({
                    'user': {'email': ['Un utilisateur avec cet email existe déjà.']}
                })
        return data
    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        rfid = validated_data.pop('rfid_uid', None)
        
        # Update User fields
        user = instance.user
        for attr, value in user_data.items():
            setattr(user, attr, value)
        user.save()
        
        # Update MemberProfile fields including rfid_uid
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        # Handle RFID update
        if rfid is not None:
            instance.rfid_uid = rfid
            
            # Update or create Card entry
            existing_card = instance.cards.filter(card_type='rfid').first()
            if existing_card:
                existing_card.card_id = rfid
                existing_card.save()
            else:
                Card.objects.create(card_id=rfid, card_type='rfid', member=instance)
        
        instance.save()
        
        return instance
    
    def create(self, validated_data):
        user_data = validated_data.pop('user')
        rfid = validated_data.pop('rfid_uid', None)

        # Check if user already exists
        if User.objects.filter(email=user_data['email']).exists():
            raise serializers.ValidationError({
                'user': {'email': ['Un utilisateur avec cet email existe déjà.']}
            })

        # Generate UUID + username
        generated_uuid = uuid.uuid4()
        username = f"user_{generated_uuid.hex[:8]}"
        user = User.objects.create(
            username=username,
            uuid=generated_uuid,
            **user_data
        )

        # Create member profile
        profile = MemberProfile.objects.create(user=user, **validated_data)
        Card.objects.create(card_id=rfid, card_type='rfid', member=profile)

        # 🧠 Generate and save the QR code
        profile.save()

        # After profile.save()
        Payment.objects.create(
            member=profile,
            amount=50.00,
            due_date=date.today() + timedelta(days=30),
            status='paid'
        )


        return profile

# serializers.py
class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['id', 'member', 'card', 'amount', 'date', 'due_date', 'status']



# serializers.py
# Update your TrainerProfileSerializer to handle specializations correctly
# trainers/serializers.py
from rest_framework import serializers
from .models import TrainerProfile, Specialization
from users.serializers import UserSerializer  # adjust to your path

# In your serializers.py, update the TrainerProfileSerializer
# serializers.py
class TrainerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    specializations = serializers.PrimaryKeyRelatedField(
        queryset=Specialization.objects.all(),
        many=True,
        required=False
    )
    specialization_names = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = TrainerProfile
        fields = ["id", "user", "specializations", "specialization_names"]
    def destroy(self, instance):
        """
        Override the destroy method to delete the associated user
        when a member profile is deleted
        """
        user = instance.user
        # Delete the member profile first
        instance.delete()
        # Then delete the user
        user.delete()
    def get_specialization_names(self, obj):
        return [spec.name for spec in obj.specializations.all()]

    def to_representation(self, instance):
        # Get the default representation
        representation = super().to_representation(instance)
        # Include specialization details in the response
        representation['specializations_detail'] = [
            {'id': spec.id, 'name': spec.name} 
            for spec in instance.specializations.all()
        ]
        return representation

    def create(self, validated_data):
        user_data = validated_data.pop("user")
        specs = validated_data.pop("specializations", [])
        user = User.objects.create(
            username=f"trainer_{uuid.uuid4().hex[:8]}",
            uuid=uuid.uuid4(),
            **user_data
        )
        trainer = TrainerProfile.objects.create(user=user)
        trainer.specializations.set(specs)
        return trainer

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        specs = validated_data.pop("specializations", None)

        # update user
        for attr, value in user_data.items():
            setattr(instance.user, attr, value)
        instance.user.save()

        # update specializations
        if specs is not None:
            instance.specializations.set(specs)
        return instance


class SpecializationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Specialization
        fields = ["id", "name"]
