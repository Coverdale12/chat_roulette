# api/backends.py
from django.contrib.auth.backends import ModelBackend
from django.contrib.auth import get_user_model
from django.db.models import Q

User = get_user_model()

class EmailOrUsernameBackend(ModelBackend):
    """
    Бэкенд аутентификации, который позволяет войти как по email, так и по username
    """
    
    def authenticate(self, request, username=None, password=None, **kwargs):
        if username is None or password is None:
            return None
        
        # Пытаемся найти пользователя по email или username
        try:
            user = User.objects.get(
                Q(email=username) | Q(username=username)
            )
        except User.DoesNotExist:
            # Запускаем стандартный механизм аутентификации
            return None
        
        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        
        return None