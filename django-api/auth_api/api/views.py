from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.db.models import Q
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .serializers import RegisterSerializer, UpdateUserSerializer, UserSerializer, LoginSerializer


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

# ========== ТЕКУЩИЙ ПОЛЬЗОВАТЕЛЬ (ТОЛЬКО ДЛЯ АВТОРИЗОВАННЫХ) ==========
class UserView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Получение текущего пользователя"""
        return Response(UserSerializer(request.user).data)
    
    def put(self, request):
        """Обновление текущего пользователя"""
        serializer = UpdateUserSerializer(instance=request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'user': UserSerializer(request.user).data,
                'message': 'Данные обновлены успешно'
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request):
        """Удаление текущего пользователя"""
        user = request.user
        username = user.username
        
        # Выходим из аккаунта перед удалением
        logout(request)
        
        # Удаляем пользователя
        user.delete()
        
        return Response({
            'message': f'Пользователь {username} успешно удалён'
        }, status=status.HTTP_200_OK)

# ========== ПРОВЕРКА АВТОРИЗАЦИИ (ОТКРЫТЫЙ) ==========
class CheckAuthView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        if request.user.is_authenticated:
            return Response({
                'isAuthenticated': True,
                'user': UserSerializer(request.user).data
            })
        return Response({'isAuthenticated': False})