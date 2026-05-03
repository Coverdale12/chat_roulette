from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    avatar_url = models.URLField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Gender(models.TextChoices):
        MALE = 'M', 'Мужской'
        FEMALE = 'F', 'Женский'
        OTHER = 'O', 'Другой'
        NOT_SPECIFIED = 'N', 'Не указано'
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    
    country = models.CharField(
        max_length=2,
        blank=True,
        null=True,
        verbose_name='Cтрана',
        help_text='Например: ru, en'
    )
    
    gender = models.CharField(
        max_length=1,
        choices=Gender.choices,
        default=Gender.NOT_SPECIFIED,
        verbose_name='Пол'
    )
    
    phone_number = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        verbose_name='Номер телефона'
    )
    
    birth_date = models.DateField(
        blank=True,
        null=True,
        verbose_name='Дата рождения'
    )
    
        # 🔥 НОВЫЕ ПОЛЯ ДЛЯ БЛОКИРОВКИ
    
    is_blocked = models.BooleanField(default=False, verbose_name='Заблокирован')
    
    blocked_at = models.DateTimeField(blank=True, null=True, verbose_name='Дата блокировки')
    
    blocked_by = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='blocked_users',
        verbose_name='Заблокирован администратором'
    )
    
    block_reason = models.TextField(blank=True, null=True, verbose_name='Причина блокировки')
    
    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)


    def __str__(self):
        return self.user.username
    

class Complaint(models.Model):
    """Модель жалобы на пользователя"""
    
    class ComplaintStatus(models.TextChoices):
        PENDING = 'PENDING', 'На рассмотрении'
        APPROVED = 'APPROVED', 'Подтверждена'
        REJECTED = 'REJECTED', 'Отклонена'
        RESOLVED = 'RESOLVED', 'Решена'
    
    class ComplaintType(models.TextChoices):
        SPAM = 'SPAM', 'Спам'
        INSULT = 'INSULT', 'Оскорбления'
        VIOLENCE = 'VIOLENCE', 'Насилие'
        ADULT = 'ADULT', '18+ контент'
        FAKE = 'FAKE', 'Фейковый аккаунт'
        OTHER = 'OTHER', 'Другое'
    
    complainant = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name='complaints_made',
        verbose_name='Кто пожаловался'
    )
    accused = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name='complaints_received',
        verbose_name='На кого пожаловались'
    )
    
    complaint_type = models.CharField(
        max_length=20, 
        choices=ComplaintType.choices, 
        default=ComplaintType.OTHER,
        verbose_name='Тип жалобы'
    )
    description = models.TextField(verbose_name='Описание жалобы')
    status = models.CharField(
        max_length=20, 
        choices=ComplaintStatus.choices, 
        default=ComplaintStatus.PENDING,
        verbose_name='Статус'
    )
    
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')
    resolved_at = models.DateTimeField(blank=True, null=True, verbose_name='Дата решения')
    resolved_by = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='resolved_complaints',
        verbose_name='Кто решил'
    )
    admin_comment = models.TextField(blank=True, null=True, verbose_name='Комментарий администратора')
    
    def __str__(self):
        return f"Жалоба от {self.complainant.username} на {self.accused.username} - {self.get_complaint_type_display()}"
    
    class Meta:
        verbose_name = 'Жалоба'
        verbose_name_plural = 'Жалобы'
        ordering = ['-created_at']


class BlockHistory(models.Model):
    """История блокировок пользователей"""
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='block_history', verbose_name='Пользователь')
    blocked_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='blocks_made', verbose_name='Кто заблокировал')
    reason = models.TextField(verbose_name='Причина блокировки')
    blocked_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата блокировки')
    unblocked_at = models.DateTimeField(blank=True, null=True, verbose_name='Дата разблокировки')
    unblocked_by = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='unblocks_made',
        verbose_name='Кто разблокировал'
    )
    
    def __str__(self):
        return f"{self.user.username} заблокирован {self.blocked_by.username} - {self.blocked_at}"
    
    class Meta:
        verbose_name = 'История блокировок'
        verbose_name_plural = 'История блокировок'

@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """Создаёт профиль при создании пользователя"""
    if created:
        Profile.objects.get_or_create(user=instance)
        

@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    """Сохраняет профиль при сохранении пользователя"""
    if hasattr(instance, 'profile'):
        instance.profile.save()
    else:
        # Если профиля нет - создаём
        Profile.objects.get_or_create(user=instance)