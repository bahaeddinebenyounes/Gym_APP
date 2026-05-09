# views.py
from time import timezone
from django.shortcuts import render
from rest_framework import viewsets
from .models import MemberProfile, Payment, TrainerProfile, User, CheckinLog, Specialization, Card
from .serializers import MemberProfileSerializer, PaymentSerializer, TrainerProfileSerializer, CheckinLogSerializer, SpecializationSerializer
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from datetime import date,timedelta
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework import status
from rest_framework.permissions import AllowAny  # Import this
from .permissions import IsStaffOrAdmin
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from django.db.models import Sum
from datetime import datetime
from dateutil.relativedelta import relativedelta   
from .models import TrainerPayment
from .serializers import TrainerPaymentSerializer

class TrainerPaymentViewSet(viewsets.ModelViewSet):
    serializer_class = TrainerPaymentSerializer
    permission_classes = [IsStaffOrAdmin]

    def get_queryset(self):
        return TrainerPayment.objects.filter(
            trainer_id=self.kwargs['trainer_pk']
        ).order_by('-date')

    def create(self, request, *args, **kwargs):
        try:
            trainer = TrainerProfile.objects.get(pk=self.kwargs['trainer_pk'])
        except TrainerProfile.DoesNotExist:
            return Response({'error': 'Trainer not found'}, status=404)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(trainer=trainer)
        return Response(serializer.data, status=201)

# Assign members to trainer endpoint
@api_view(['POST'])
@permission_classes([IsStaffOrAdmin])
def assign_members_to_trainer(request, trainer_id):
    member_ids = request.data.get('member_ids', [])
    try:
        trainer = TrainerProfile.objects.get(id=trainer_id)
        MemberProfile.objects.filter(id__in=member_ids).update(trainer=trainer)
        return Response({'message': f'{len(member_ids)} member(s) assigned.'})
    except TrainerProfile.DoesNotExist:
        return Response({'error': 'Trainer not found'}, status=404)

# Unassign a member from trainer
@api_view(['POST'])  
@permission_classes([IsStaffOrAdmin])
def unassign_member_from_trainer(request, trainer_id, member_id):
    try:
        member = MemberProfile.objects.get(id=member_id, trainer_id=trainer_id)
        member.trainer = None
        member.save()
        return Response({'message': 'Member unassigned.'})
    except MemberProfile.DoesNotExist:
        return Response({'error': 'Member not found'}, status=404)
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
        today      = date.today()
        first_this = today.replace(day=1)
        first_last = first_this - relativedelta(months=1)
        last_last  = first_this - timedelta(days=1)   # last day of previous month
 
        # ── Current counts ────────────────────────────────────
        total     = MemberProfile.objects.count()
        active    = MemberProfile.objects.filter(end_date__gte=today).count()
        expired   = MemberProfile.objects.filter(end_date__lt=today).count()
        suspended = MemberProfile.objects.filter(user__is_active=False).count()
 
        # ── Previous-month counts ──────────────────────────────
        # "total last month" = members that existed at the start of this month
        total_last   = MemberProfile.objects.filter(start_date__lt=first_this).count()
        # "active last month" = members whose subscription covered first_this
        active_last  = MemberProfile.objects.filter(
                            start_date__lt=first_this,
                            end_date__gte=first_this
                        ).count()
        # "expired last month" = members whose subscription ended inside the previous month
        expired_last = MemberProfile.objects.filter(
                            end_date__gte=first_last,
                            end_date__lt=first_this
                        ).count()
 
        # ── Revenue ───────────────────────────────────────────
        revenue_this = (
            Payment.objects
                .filter(date__gte=first_this, date__lte=today, status='paid')
                .aggregate(s=Sum('amount'))['s'] or 0
        )
        revenue_last = (
            Payment.objects
                .filter(date__gte=first_last, date__lte=last_last, status='paid')
                .aggregate(s=Sum('amount'))['s'] or 0
        )
 
        def pct(current, previous):
            if previous == 0:
                return None
            return round(((current - previous) / previous) * 100, 1)
 
        return Response({
            'total':          total,
            'active':         active,
            'expired':        expired,
            'suspended':      suspended,
            'revenue':        float(revenue_this),
            'total_change':   pct(total,              total_last),
            'active_change':  pct(active,             active_last),
            'expired_change': pct(expired,            expired_last),
            'revenue_change': pct(float(revenue_this), float(revenue_last)),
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
@api_view(['GET'])
def get_member_stats(request):
    total = Member.objects.count()
    active = Member.objects.filter(status='Active').count()
    expired = Member.objects.filter(status='Expired').count()
    
    # Calculate revenue for the current month
    current_month = datetime.now().month
    monthly_revenue = Payment.objects.filter(
        date__month=current_month
    ).aggregate(Sum('amount'))['amount__sum'] or 0

    return Response({
        'total': total,
        'active': active,
        'expired': expired,
        'revenue': monthly_revenue
    })
# ── MembershipPlan viewset ──────────────────────────────────────────────────
from .models import MembershipPlan, Course, CourseSession
from .serializers import (
    MembershipPlanSerializer, CourseSerializer, CourseSessionSerializer
)
 
class MembershipPlanViewSet(viewsets.ModelViewSet):
    queryset = MembershipPlan.objects.all().order_by('price')
    serializer_class = MembershipPlanSerializer
    permission_classes = [IsStaffOrAdmin]
 
 
# ── Course viewset ──────────────────────────────────────────────────────────
class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.select_related('trainer__user', 'specialization').all()
    serializer_class = CourseSerializer
    permission_classes = [IsStaffOrAdmin]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'trainer__user__first_name', 'trainer__user__last_name']
 
    @action(detail=True, methods=['post'], url_path='log-session')
    def log_session(self, request, pk=None):
        """Staff logs that a session happened. Auto-creates trainer commission."""
        course = self.get_object()
        date_str = request.data.get('date')
        notes = request.data.get('notes', '')
        attendee_ids = request.data.get('attendee_ids', [])
 
        if not date_str:
            return Response({'error': 'date is required'}, status=400)
 
        session = CourseSession.objects.create(
            course=course,
            date=date_str,
            notes=notes
        )
        if attendee_ids:
            session.attendees.set(attendee_ids)
 
        return Response(CourseSessionSerializer(session).data, status=201)
 
    @action(detail=True, methods=['get'], url_path='sessions')
    def sessions(self, request, pk=None):
        course = self.get_object()
        qs = course.sessions.order_by('-date')
        return Response(CourseSessionSerializer(qs, many=True).data)
 
    @action(detail=False, methods=['get'], url_path='eligible-trainers')
    def eligible_trainers(self, request):
        """Return trainers that have a given specialization."""
        spec_id = request.query_params.get('specialization_id')
        qs = TrainerProfile.objects.select_related('user')
        if spec_id:
            qs = qs.filter(specializations__id=spec_id)
        data = [
            {'id': t.id, 'name': f"{t.user.first_name} {t.user.last_name}"}
            for t in qs
        ]
        return Response(data)
 
 
# ── Stripe trainer payment ──────────────────────────────────────────────────
# pip install stripe
import stripe
from django.conf import settings   # add STRIPE_SECRET_KEY to settings.py
 
@api_view(['POST'])
@permission_classes([IsStaffOrAdmin])
def create_trainer_stripe_payment(request, payment_id):
    stripe.api_key = settings.STRIPE_SECRET_KEY
 
    try:
        trainer_payment = TrainerPayment.objects.select_related(
            'trainer__user'
        ).get(pk=payment_id)
    except TrainerPayment.DoesNotExist:
        return Response({'error': 'Payment not found'}, status=404)
 
    if trainer_payment.status == 'paid':
        return Response({'error': 'Already paid'}, status=400)
 
    amount_cents = int(float(trainer_payment.amount) * 100)   # Stripe uses cents
    trainer_name = (
        f"{trainer_payment.trainer.user.first_name} "
        f"{trainer_payment.trainer.user.last_name}"
    )
 
    session = stripe.checkout.Session.create(
        payment_method_types=['card'],
        line_items=[{
            'price_data': {
                'currency': 'usd',   # change to your currency
                'product_data': {
                    'name': f"Payment to trainer {trainer_name}",
                    'description': trainer_payment.note or 'Trainer payment',
                },
                'unit_amount': amount_cents,
            },
            'quantity': 1,
        }],
        mode='payment',
        success_url=(
            f"{settings.FRONTEND_URL}/trainers"
            f"?stripe_success=1&payment_id={payment_id}"
        ),
        cancel_url=f"{settings.FRONTEND_URL}/trainers?stripe_cancelled=1",
        metadata={'trainer_payment_id': payment_id},
    )
 
    return Response({'checkout_url': session.url})
 
 
@api_view(['POST'])
@permission_classes([AllowAny])   # Stripe calls this, not the frontend
def stripe_webhook(request):
    """
    Listens for stripe checkout.session.completed to mark payment as paid.
    Register this URL in your Stripe dashboard webhook settings.
    """
    stripe.api_key = settings.STRIPE_SECRET_KEY
    payload = request.body
    sig_header = request.META.get('HTTP_STRIPE_SIGNATURE', '')
 
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except (ValueError, stripe.error.SignatureVerificationError):
        return Response({'error': 'Invalid webhook'}, status=400)
 
    if event['type'] == 'checkout.session.completed':
        session_data = event['data']['object']
        payment_id = session_data.get('metadata', {}).get('trainer_payment_id')
        if payment_id:
            TrainerPayment.objects.filter(pk=payment_id).update(
                status='paid', method='online'
            )
 
    return Response({'status': 'ok'})