# views.py
from time import timezone
from django.shortcuts import render
from rest_framework import viewsets
from .models import MemberProfile, Payment, TrainerProfile, User, CheckinLog, Specialization, Card
from .serializers import MemberProfileSerializer, PaymentSerializer, TrainerProfileSerializer, CheckinLogSerializer, SpecializationSerializer
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from datetime import date
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework import status
from rest_framework.permissions import AllowAny  # Import this
from .permissions import IsStaffOrAdmin
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token

@api_view(['POST'])
@permission_classes([AllowAny])  # This is the key fix - allow anyone to access login
def staff_login(request):
    email = request.data.get('email')
    password = request.data.get('password')

    print(f"Login attempt for email: {email}")  # Debug log

    if not email or not password:
        return Response({'error': 'Email and password required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(email=email)
        print(f"User found: {user.email}, role: {user.role}")  # Debug log
    except User.DoesNotExist:
        print(f"User not found for email: {email}")  # Debug log
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

    # Check password
    if not user.check_password(password):
        print(f"Invalid password for user: {email}")  # Debug log
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

    # Only allow staff/admin to log in via this endpoint
    if user.role not in ['staff', 'admin']:
        print(f"Access denied for role: {user.role}")  # Debug log
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)

    token, created = Token.objects.get_or_create(user=user)
    print(f"Token {'created' if created else 'retrieved'} for user: {user.email}")  # Debug log
    
    return Response({
        'token': token.key,
        'user': {
            'id': user.id,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role
        }
    })

# Also make checkin endpoints public (no auth required for RFID readers)
@api_view(['GET'])
@permission_classes([AllowAny])
def checkin_member(request, uuid):
    try:
        user = User.objects.get(uuid=uuid, role='member')
        member = MemberProfile.objects.get(user=user)
        CheckinLog.objects.create(member=member)

        today = date.today()
        if member.end_date >= today:
            message = f"✅ Welcome {user.first_name}, your membership is active until {member.end_date}."
            active = True
        else:
            message = f"❌ Sorry {user.first_name}, your membership expired on {member.end_date}."
            active = False

        return Response({
            'name': f"{user.first_name} {user.last_name}",
            'active': active,
            'expires': member.end_date,
            'message': message
        })

    except User.DoesNotExist:
        return Response({'error': 'Member not found'}, status=status.HTTP_404_NOT_FOUND)
    except MemberProfile.DoesNotExist:
        return Response({'error': 'Profile not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
@permission_classes([AllowAny])
def checkin_card(request):
    """
    Generic endpoint where readers POST {"uid":"xxxx","type":"rfid","reader_id":"gate1"}
    """
    uid = request.data.get('uid')
    ctype = request.data.get('type', 'rfid')
    if not uid:
        return Response({'error': 'UID required'}, status=400)

    try:
        card = Card.objects.get(card_id=uid, card_type=ctype)
        # Optionally check card.is_active
        if not card.is_active:
            return Response({'message': '❌ Card inactive'}, status=403)

        member = card.member
        if member is None:
            return Response({'message': '❌ Card not assigned to a member'}, status=404)

        # Check membership validity
        if member.end_date >= date.today():
            # log checkin
            CheckinLog.objects.create(member=member)
            return Response({'message': '✅ Access granted', 'member': member.user.first_name})
        else:
            return Response({'message': '❌ Membership expired'}, status=403)

    except Card.DoesNotExist:
        return Response({'error': 'Card UID not found'}, status=404)

@api_view(['POST'])
@permission_classes([AllowAny])
def handle_rfid_scan(request):
    """
    Endpoint for RFID hardware to call when a card is scanned
    """
    # Get the UID from the request
    card_uid = request.data.get('uid')
    
    if not card_uid:
        return Response(
            {'error': 'No UID provided'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        # Look up member by RFID UID
        member = MemberProfile.objects.get(rfid_uid=card_uid)
        
        # Check if membership is valid
        today = timezone.now().date()
        if member.end_date >= today and member.user.is_active:
            # Log the successful check-in
            CheckinLog.objects.create(member=member)
            
            # Return access granted response
            return Response({
                'access_granted': True,
                'member_name': f"{member.user.first_name} {member.user.last_name}",
                'message': 'Access granted'
            })
        else:
            # Membership expired or suspended
            return Response({
                'access_granted': False,
                'message': 'Membership expired or suspended'
            })
            
    except MemberProfile.DoesNotExist:
        # No member found with this RFID UID
        return Response({
            'access_granted': False,
            'message': 'Card not registered'
        })

# Keep your existing viewsets with authentication
class MemberProfileViewSet(viewsets.ModelViewSet):
    queryset = MemberProfile.objects.select_related('user').prefetch_related('payments')
    serializer_class = MemberProfileSerializer
    permission_classes = [IsStaffOrAdmin]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['membership_type']
    search_fields = ['user__first_name', 'user__last_name', 'user__email']
    
    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.get_serializer().destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)
    
    def get_queryset(self):
        qs = super().get_queryset()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            today = date.today()
            if status_filter == 'active':
                qs = qs.filter(end_date__gte=today)
            elif status_filter == 'expired':
                qs = qs.filter(end_date__lt=today)
            elif status_filter == 'suspended':
                qs = qs.filter(user__is_active=False)
        
        mtype = self.request.query_params.get('type')
        if mtype:
            qs = qs.filter(membership_type__iexact=mtype)
        return qs

    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        today = date.today()
        total = MemberProfile.objects.count()
        active = MemberProfile.objects.filter(end_date__gte=today).count()
        expired = MemberProfile.objects.filter(end_date__lt=today).count()
        suspended = MemberProfile.objects.filter(user__is_active=False).count()
        return Response({
            'total': total,
            'active': active,
            'expired': expired,
            'suspended': suspended
        })

class TrainerProfileViewSet(viewsets.ModelViewSet):
    queryset = TrainerProfile.objects.select_related('user')
    serializer_class = TrainerProfileSerializer
    permission_classes = [IsStaffOrAdmin]
    
    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.get_serializer().destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)

class SpecializationViewSet(viewsets.ModelViewSet):
    queryset = Specialization.objects.all()
    serializer_class = SpecializationSerializer
    permission_classes = [IsStaffOrAdmin]

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related('member').all()
    serializer_class = PaymentSerializer
    permission_classes = [IsStaffOrAdmin]