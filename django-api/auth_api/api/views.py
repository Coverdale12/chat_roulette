from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.db.models import Q
from django.middleware.csrf import get_token
from .serializers import RegisterSerializer, UserSerializer, LoginSerializer

class CSRFTokenView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        csrf_token = get_token(request)
        return Response({'csrfToken': csrf_token})

class RegisterView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # 🔥 ИСПРАВЛЕНО: используем authenticate после создания пользователя
            # Это устанавливает правильный backend
            user = authenticate(
                request,
                username=user.username,
                password=serializer.validated_data['password']
            )
            login(request, user)
            
            return Response({
                'user': UserSerializer(user).data,
                'message': 'Регистрация успешна'
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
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
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        logout(request)
        return Response({'message': 'Выход выполнен успешно'})

class UserView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        return Response(UserSerializer(request.user).data)

class CheckAuthView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        if request.user.is_authenticated:
            return Response({
                'isAuthenticated': True,
                'user': UserSerializer(request.user).data
            })
        return Response({'isAuthenticated': False})

class LoginView(APIView):
    """Авторизация пользователя по email ИЛИ username"""
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            # 🔥 ИСПРАВЛЕНО: правильно получаем поле username_or_email
            username_or_email = serializer.validated_data['username_or_email']
            password = serializer.validated_data['password']
            
            # Ищем пользователя по email или username
            try:
                user = User.objects.get(
                    Q(email=username_or_email) | Q(username=username_or_email)
                )
            except User.DoesNotExist:
                return Response(
                    {'username_or_email': 'Неправильный логин или пароль!'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
            
            # Проверяем пароль
            if user.check_password(password):
                login(request, user)
                return Response({
                    'user': UserSerializer(user).data,
                    'message': 'Вход выполнен успешно'
                })
            
            return Response(
                {'username_or_email': 'Неправильный логин или пароль!'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LogoutView(APIView):
    """Выход из системы"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        logout(request)
        return Response({'message': 'Выход выполнен успешно'})

class UserView(APIView):
    """Получение текущего пользователя"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        return Response(UserSerializer(request.user).data)

class CheckAuthView(APIView):
    """Проверка авторизации"""
    permission_classes = [AllowAny]
    
    def get(self, request):
        if request.user.is_authenticated:
            return Response({
                'isAuthenticated': True,
                'user': UserSerializer(request.user).data
            })
        return Response({'isAuthenticated': False})