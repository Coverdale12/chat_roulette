from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from api.models import Profile, Complaint, BlockHistory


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


class UpdateUserSerializer(serializers.Serializer):
    """Все поля необязательные"""
    username = serializers.CharField(required=False)
    email = serializers.EmailField(required=False)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    
    country = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    gender = serializers.ChoiceField(choices=['M', 'F', 'O', 'N'], required=False, allow_blank=True, allow_null=True)
    phone_number = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    birth_date = serializers.DateField(required=False, allow_null=True)
    
    current_password = serializers.CharField(required=False, write_only=True)
    new_password = serializers.CharField(required=False, write_only=True)
    new_password2 = serializers.CharField(required=False, write_only=True)
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # 🔥 Проверяем, что instance передан
        if self.instance is None:
            raise ValueError("UpdateUserSerializer requires 'instance' parameter")
    
    def validate_username(self, value):
        if value:
            # 🔥 Используем self.instance вместо self.context['user']
            if User.objects.exclude(pk=self.instance.pk).filter(username=value).exists():
                raise serializers.ValidationError("Пользователь с таким именем уже существует")
        return value
    
    def validate_email(self, value):
        if value:
            # 🔥 Используем self.instance вместо self.context['user']
            if User.objects.exclude(pk=self.instance.pk).filter(email=value).exists():
                raise serializers.ValidationError("Пользователь с таким email уже существует")
        return value
    
    def validate_gender(self, value):
        if value and value not in ['M', 'F', 'O', 'N']:
            raise serializers.ValidationError("Пол должен быть M, F, O или N")
        return value
    
    def validate(self, attrs):
        if attrs.get('new_password') or attrs.get('new_password2'):
            if not attrs.get('current_password'):
                raise serializers.ValidationError({"current_password": "Введите текущий пароль"})
            
            if attrs.get('new_password') != attrs.get('new_password2'):
                raise serializers.ValidationError({"new_password": "Новые пароли не совпадают"})
            
            # 🔥 Используем self.instance для проверки пароля
            if not self.instance.check_password(attrs.get('current_password')):
                raise serializers.ValidationError({"current_password": "Неверный текущий пароль"})
        
        return attrs
    
    def update(self, instance, validated_data):
        # Обновляем поля пользователя
        if 'username' in validated_data:
            instance.username = validated_data['username']
        if 'email' in validated_data:
            instance.email = validated_data['email']
        if 'first_name' in validated_data:
            instance.first_name = validated_data['first_name']
        if 'last_name' in validated_data:
            instance.last_name = validated_data['last_name']
        
        if validated_data.get('new_password'):
            instance.set_password(validated_data['new_password'])
        
        instance.save()
        
        # Обновляем профиль
        profile = instance.profile
        
        if 'country' in validated_data:
            profile.country = validated_data['country']
        if 'gender' in validated_data:
            profile.gender = validated_data['gender']
        if 'phone_number' in validated_data:
            profile.phone_number = validated_data['phone_number']
        if 'birth_date' in validated_data:
            profile.birth_date = validated_data['birth_date']
        
        profile.save()
        
        return instance


class UserSerializer(serializers.ModelSerializer):
    
    country = serializers.CharField(source='profile.country', read_only=True, default='')
    gender = serializers.CharField(source='profile.gender', read_only=True, default='N')
    phone_number = serializers.CharField(source='profile.phone_number', read_only=True, default='')
    birth_date = serializers.DateField(source='profile.birth_date', read_only=True, default=None)
    is_blocked = serializers.BooleanField(source='profile.is_blocked', read_only=True, default=False)

    is_superuser = serializers.BooleanField(read_only=True)
    is_staff = serializers.BooleanField(read_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'date_joined', "first_name", "last_name", 
                  'country', 'gender', 'phone_number', 'birth_date', 'is_blocked',
                  'is_superuser', 'is_staff')


class UserAdminSerializer(serializers.ModelSerializer):
    """Сериализатор для администратора (с информацией о блокировке)"""
    profile = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'date_joined',
                  'is_active', 'is_staff', 'is_superuser', 'profile')
    
    def get_profile(self, obj):
        return {
            'is_blocked': obj.profile.is_blocked,
            'blocked_at': obj.profile.blocked_at,
            'block_reason': obj.profile.block_reason,
            'blocked_by': obj.profile.blocked_by.username if obj.profile.blocked_by else None,
        }


class ComplaintSerializer(serializers.ModelSerializer):
    complainant_name = serializers.CharField(source='complainant.username', read_only=True)
    accused_name = serializers.CharField(source='accused.username', read_only=True)
    
    class Meta:
        model = Complaint
        fields = ('id', 'complaint_type', 'description',
                  'status', 'complainant_name', 'accused_name', 'created_at', 
                  'admin_comment', 'resolved_at')
        read_only_fields = ('id', 'status', 'created_at', 'resolved_at', 'complainant_name', 'accused_name')


class CreateComplaintSerializer(serializers.Serializer):
    """Сериализатор для создания жалобы"""
    accused_id = serializers.IntegerField(required=True)
    complaint_type = serializers.ChoiceField(choices=Complaint.ComplaintType.choices)
    description = serializers.CharField(required=True, max_length=1000)
    room_id = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    screenshot_url = serializers.URLField(required=False, allow_blank=True, allow_null=True)
    
    def validate_accused_id(self, value):
        try:
            accused = User.objects.get(id=value)
            if accused.id == self.context['request'].user.id:
                raise serializers.ValidationError("Нельзя жаловаться на самого себя")
            return value
        except User.DoesNotExist:
            raise serializers.ValidationError("Пользователь не найден")


class BlockUserSerializer(serializers.Serializer):
    """Сериализатор для блокировки пользователя"""
    user_id = serializers.IntegerField(required=True)
    reason = serializers.CharField(required=True, max_length=500)
    
    def validate_user_id(self, value):
        try:
            user = User.objects.get(id=value)
            if user.is_superuser:
                raise serializers.ValidationError("Нельзя заблокировать администратора")
            if user.id == self.context['request'].user.id:
                raise serializers.ValidationError("Нельзя заблокировать самого себя")
            return value
        except User.DoesNotExist:
            raise serializers.ValidationError("Пользователь не найден")


class UnblockUserSerializer(serializers.Serializer):
    """Сериализатор для разблокировки пользователя"""
    user_id = serializers.IntegerField(required=True)
    
    def validate_user_id(self, value):
        try:
            user = User.objects.get(id=value)
            return value
        except User.DoesNotExist:
            raise serializers.ValidationError("Пользователь не найден")


class LoginSerializer(serializers.Serializer):
    # 🔥 username_or_email может быть как email, так и username
    username_or_email = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)