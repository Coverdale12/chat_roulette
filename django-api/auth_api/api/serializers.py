from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from api.models import Profile
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password2')
    
    def validate_email(self, value):
        """Проверка уникальности email"""
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Пользователь с таким email уже существует")
        return value
    
    def validate_username(self, value):
        """Проверка уникальности username"""
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Пользователь с таким именем уже существует")
        return value
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Пароли не совпадают"})
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class UpdateUserSerializer(serializers.ModelSerializer):
    """Сериализатор для обновления пользователя"""
    current_password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    new_password = serializers.CharField(write_only=True, required=False, validators=[validate_password], allow_blank=True)
    new_password2 = serializers.CharField(write_only=True, required=False, allow_blank=True)
    
    country = serializers.CharField(max_length=10, required=False, allow_blank=True, allow_null=True)
    gender = serializers.ChoiceField(choices=Profile.Gender.choices, required=False, )
    phone_number = serializers.CharField(max_length=20, required=False, allow_blank=True, allow_null=True)
    birth_date = serializers.DateField(required=False, allow_null=True)
    

    class Meta:
        model = User
        fields = ('username', 'email', 'first_name', 'last_name', 
                  'current_password', 'new_password', 'new_password2',
                  'country', 'gender', 'phone_number', 'birth_date')
    
    def validate_username(self, value):
        if User.objects.exclude(pk=self.instance.pk).filter(username=value).exists():
            raise serializers.ValidationError("Пользователь с таким именем уже существует")
        return value
    
    def validate_email(self, value):
        if User.objects.exclude(pk=self.instance.pk).filter(email=value).exists():
            raise serializers.ValidationError("Пользователь с таким email уже существует")
        return value
    
    def validate(self, attrs):
        # Проверка смены пароля
        if attrs.get('new_password') or attrs.get('new_password2'):
            if not attrs.get('current_password'):
                raise serializers.ValidationError({"current_password": "Введите текущий пароль"})
            
            if attrs['new_password'] != attrs['new_password2']:
                raise serializers.ValidationError({"new_password": "Новые пароли не совпадают"})
            
            # Проверка текущего пароля
            if not self.instance.check_password(attrs['current_password']):
                raise serializers.ValidationError({"current_password": "Неверный текущий пароль"})
        
        return attrs
    
    def update(self, instance, validated_data):
        # Обновляем пароль если передан
        if validated_data.get('new_password'):
            instance.set_password(validated_data['new_password'])

        # Обновляем поля пользователя (только те, что есть в модели User)
        if 'username' in validated_data:
            instance.username = validated_data['username']
        if 'email' in validated_data:
            instance.email = validated_data['email']
        if 'first_name' in validated_data:
            instance.first_name = validated_data['first_name']
        if 'last_name' in validated_data:
            instance.last_name = validated_data['last_name']

        instance.save()

        # 🔥 Обновляем поля профиля (через related_name 'profile')
        profile = instance.profile

        if 'gender' in validated_data:
            profile.gender = validated_data['gender']
        if 'phone_number' in validated_data:
            profile.phone_number = validated_data['phone_number']
        if 'country_code' in validated_data:  # или 'country'
            profile.country_code = validated_data['country_code']
        if 'birth_date' in validated_data:
            profile.birth_date = validated_data['birth_date']

        profile.save()

        return instance
class UserSerializer(serializers.ModelSerializer):
    
    country = serializers.CharField(source='profile.country', read_only=True, default='')
    gender = serializers.CharField(source='profile.gender', read_only=True, default='N')
    phone_number = serializers.CharField(source='profile.phone_number', read_only=True, default='')
    birth_date = serializers.DateField(source='profile.birth_date', read_only=True, default=None)
    
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'date_joined', "first_name", "last_name", 
                  'country', 'gender', 'phone_number', 'birth_date')

class LoginSerializer(serializers.Serializer):
    # 🔥 username_or_email может быть как email, так и username
    username_or_email = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)