from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.db.models import Q
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .serializers import (RegisterSerializer, UserSerializer, UserAdminSerializer, LoginSerializer,
    UpdateUserSerializer, ComplaintSerializer, CreateComplaintSerializer,
    BlockUserSerializer, UnblockUserSerializer
)
from .models import Profile, Complaint, BlockHistory


# ========== CSRF ТОКЕН (ОТКРЫТЫЙ) ==========
class CSRFTokenView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        csrf_token = get_token(request)
        return Response({'csrfToken': csrf_token})

# ========== РЕГИСТРАЦИЯ (ДОСТУПНА ВСЕМ) ==========
@method_decorator(csrf_exempt, name='dispatch')
class RegisterView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        # 🔥 Если пользователь уже авторизован - выходим из текущего аккаунта
        if request.user.is_authenticated:
            logout(request)
        
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            user = authenticate(
                request,
                username=user.username,
                password=serializer.validated_data['password']
            )
            login(request, user)
            
            return Response({
                'user': UserSerializer(user).data,
                'message': 'Регистрация успешна. Вы вошли в новый аккаунт.'
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# ========== ЛОГИН (ДОСТУПЕН ВСЕМ) ==========
class LoginView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        # 🔥 Если пользователь уже авторизован - выходим из текущего аккаунта
        if request.user.is_authenticated:
            logout(request)
        
        serializer = LoginSerializer(data=request.data)
        
        if serializer.is_valid():
            username_or_email = serializer.validated_data['username_or_email']
            password = serializer.validated_data['password']
            
            # Сначала пробуем авторизоваться через стандартный бэкенд
            user = authenticate(request, username=username_or_email, password=password)
            
            # Если не получилось, пробуем найти по email и авторизоваться
            if user is None:
                try:
                    user_obj = User.objects.get(email=username_or_email)
                    user = authenticate(request, username=user_obj.username, password=password)
                except User.DoesNotExist:
                    pass
            
            if user is not None:
                login(request, user)
                return Response({
                    'user': UserSerializer(user).data,
                    'message': 'Вход выполнен успешно'
                })
            
            return Response(
                {'error': 'Неверный email/username или пароль'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# ========== ЛОГАУТ (ТОЛЬКО ДЛЯ АВТОРИЗОВАННЫХ) ==========
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        logout(request)
        return Response({'message': 'Выход выполнен успешно'})

class UserView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Получение текущего пользователя"""
        return Response(UserSerializer(request.user).data)
    
    def put(self, request):
        """Обновление текущего пользователя"""
        # 🔥 ВАЖНО: передаём instance=request.user
        serializer = UpdateUserSerializer(
            instance=request.user,  # <-- ЭТО КЛЮЧЕВОЙ МОМЕНТ!
            data=request.data,
            partial=True,
            context={'user': request.user}
        )
        
        if serializer.is_valid():
            updated_user = serializer.save()
            return Response({
                'user': UserSerializer(updated_user).data,
                'message': 'Данные обновлены успешно'
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request):
        """Удаление текущего пользователя"""
        user = request.user
        username = user.username
        
        logout(request)
        user.delete()
        
        return Response({
            'message': f'Пользователь {username} успешно удалён'
        }, status=status.HTTP_200_OK)


class CheckAuthView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        if request.user.is_authenticated:
            if hasattr(request.user, 'profile') and request.user.profile.is_blocked:
                return Response({
                    'isAuthenticated': False,
                    'blocked': True,
                    'message': 'Ваш аккаунт заблокирован'
                })
            return Response({
                'isAuthenticated': True,
                'user': UserSerializer(request.user).data
            })
        return Response({'isAuthenticated': False})


# ========== 🔥 НОВЫЕ ЭНДПОИНТЫ ДЛЯ ЖАЛОБ ==========

class CreateComplaintView(APIView):
    """Создание жалобы на пользователя"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        # Проверка на блокировку
        if hasattr(request.user, 'profile') and request.user.profile.is_blocked:
            return Response(
                {'error': 'Заблокированные пользователи не могут отправлять жалобы'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = CreateComplaintSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            try:
                accused = User.objects.get(id=serializer.validated_data['accused_id'])
                complaint = Complaint.objects.create(
                    complainant=request.user,
                    accused=accused,
                    complaint_type=serializer.validated_data['complaint_type'],
                    description=serializer.validated_data['description'],
                    room_id=serializer.validated_data.get('room_id'),
                    screenshot_url=serializer.validated_data.get('screenshot_url')
                )
                
                return Response({
                    'complaint': ComplaintSerializer(complaint).data,
                    'message': 'Жалоба отправлена. Администратор рассмотрит её в ближайшее время.'
                }, status=status.HTTP_201_CREATED)
            except User.DoesNotExist:
                return Response({'error': 'Пользователь не найден'}, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MyComplaintsView(APIView):
    """Получение своих жалоб"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        complaints = Complaint.objects.filter(complainant=request.user).order_by('-created_at')
        serializer = ComplaintSerializer(complaints, many=True)
        return Response(serializer.data)


class ComplaintsAgainstMeView(APIView):
    """Получение жалоб на меня"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        complaints = Complaint.objects.filter(accused=request.user).order_by('-created_at')
        serializer = ComplaintSerializer(complaints, many=True)
        return Response(serializer.data)


# Посмотреть заблокирован ли текущий пользователь
class CheckBlockedStatusView(APIView):
    """Проверка, заблокирован ли текущий пользователь"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        is_blocked = hasattr(user, 'profile') and user.profile and user.profile.is_blocked
        
        return Response({
            'is_blocked': is_blocked,
            'user_id': user.id,
            'username': user.username
        })

# ========== 🔥 НОВЫЕ ЭНДПОИНТЫ ДЛЯ АДМИНИСТРАТОРА ==========

class AdminUserListView(APIView):
    """Список всех пользователей (только для админов)"""
    permission_classes = [IsAdminUser]
    
    def get(self, request):
        users = User.objects.all().order_by('-date_joined')
        serializer = UserAdminSerializer(users, many=True)
        return Response(serializer.data)
    
    def delete(self, request):
        """Удаление пользователя по id"""
        user_id = request.data.get('user_id')
        if not user_id:
            return Response({'error': 'user_id обязателен'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = User.objects.get(id=user_id)
            if user.is_superuser:
                return Response({'error': 'Нельзя удалить суперпользователя'}, status=status.HTTP_403_FORBIDDEN)
            
            username = user.username
            user.delete()
            return Response({'message': f'Пользователь {username} удалён'})
        except User.DoesNotExist:
            return Response({'error': 'Пользователь не найден'}, status=status.HTTP_404_NOT_FOUND)


class AdminBlockUserView(APIView):
    """Блокировка пользователя (только для админов)"""
    permission_classes = [IsAdminUser]
    
    def post(self, request):
        serializer = BlockUserSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            try:
                user = User.objects.get(id=serializer.validated_data['user_id'])
                reason = serializer.validated_data['reason']
                
                # Блокируем пользователя
                profile = user.profile
                profile.is_blocked = True
                profile.blocked_at = timezone.now()
                profile.blocked_by = request.user
                profile.block_reason = reason
                profile.save()
                
                # Записываем в историю
                BlockHistory.objects.create(
                    user=user,
                    blocked_by=request.user,
                    reason=reason
                )
                
                return Response({
                    'message': f'Пользователь {user.username} заблокирован',
                    'user': UserAdminSerializer(user).data
                })
            except User.DoesNotExist:
                return Response({'error': 'Пользователь не найден'}, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminUnblockUserView(APIView):
    """Разблокировка пользователя (только для админов)"""
    permission_classes = [IsAdminUser]
    
    def post(self, request):
        serializer = UnblockUserSerializer(data=request.data)
        
        if serializer.is_valid():
            try:
                user = User.objects.get(id=serializer.validated_data['user_id'])
                
                profile = user.profile
                profile.is_blocked = False
                profile.blocked_at = None
                profile.blocked_by = None
                profile.block_reason = None
                profile.save()
                
                # Обновляем историю
                last_block = BlockHistory.objects.filter(user=user, unblocked_at__isnull=True).first()
                if last_block:
                    last_block.unblocked_at = timezone.now()
                    last_block.unblocked_by = request.user
                    last_block.save()
                
                return Response({
                    'message': f'Пользователь {user.username} разблокирован',
                    'user': UserAdminSerializer(user).data
                })
            except User.DoesNotExist:
                return Response({'error': 'Пользователь не найден'}, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminComplaintsView(APIView):
    """Управление жалобами (только для админов)"""
    permission_classes = [IsAdminUser]
    
    def get(self, request):
        """Получить все жалобы"""
        status_filter = request.query_params.get('status', None)
        complaints = Complaint.objects.all().order_by('-created_at')
        
        if status_filter:
            complaints = complaints.filter(status=status_filter)
        
        serializer = ComplaintSerializer(complaints, many=True)
        return Response(serializer.data)
    
    def put(self, request, complaint_id):
        """Обновить статус жалобы"""
        try:
            complaint = Complaint.objects.get(id=complaint_id)
            new_status = request.data.get('status')
            admin_comment = request.data.get('admin_comment', '')
            
            if new_status not in ['APPROVED', 'REJECTED', 'RESOLVED']:
                return Response({'error': 'Неверный статус'}, status=status.HTTP_400_BAD_REQUEST)
            
            complaint.status = new_status
            complaint.admin_comment = admin_comment
            complaint.resolved_at = timezone.now()
            complaint.resolved_by = request.user
            complaint.save()
            
            # Если жалоба подтверждена - блокируем пользователя
            if new_status == 'APPROVED':
                profile = complaint.accused.profile
                profile.is_blocked = True
                profile.blocked_at = timezone.now()
                profile.blocked_by = request.user
                profile.block_reason = f"Жалоба #{complaint.id}: {complaint.get_complaint_type_display()}"
                profile.save()
                
                BlockHistory.objects.create(
                    user=complaint.accused,
                    blocked_by=request.user,
                    reason=f"Жалоба #{complaint.id}: {complaint.description[:200]}"
                )
            
            return Response({
                'complaint': ComplaintSerializer(complaint).data,
                'message': f'Жалоба обновлена. Статус: {new_status}'
            })
            
        except Complaint.DoesNotExist:
            return Response({'error': 'Жалоба не найдена'}, status=status.HTTP_404_NOT_FOUND)


class AdminBlockHistoryView(APIView):
    """История блокировок (только для админов)"""
    permission_classes = [IsAdminUser]
    
    def get(self, request):
        user_id = request.query_params.get('user_id', None)
        blocks = BlockHistory.objects.all().order_by('-blocked_at')
        
        if user_id:
            blocks = blocks.filter(user_id=user_id)
        
        data = []
        for block in blocks:
            data.append({
                'id': block.id,
                'user': block.user.username,
                'user_id': block.user.id,
                'blocked_by': block.blocked_by.username,
                'reason': block.reason,
                'blocked_at': block.blocked_at,
                'unblocked_at': block.unblocked_at,
                'unblocked_by': block.unblocked_by.username if block.unblocked_by else None,
            })
        
        return Response(data)