from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User
from django.utils.html import format_html
from django.urls import reverse
from django.utils import timezone
from .models import Profile, Complaint, BlockHistory


# ========== INLINE ДЛЯ ПРОФИЛЯ В ПОЛЬЗОВАТЕЛЕ ==========
class ProfileInline(admin.StackedInline):
    model = Profile
    can_delete = False
    verbose_name_plural = 'Профиль'
    fk_name = 'user'
    fields = ('is_blocked', 'block_reason', 'blocked_at', 'blocked_by')
    readonly_fields = ('blocked_at',)


# ========== КАСТОМНЫЙ ADMIN ДЛЯ ПОЛЬЗОВАТЕЛЯ ==========
class CustomUserAdmin(UserAdmin):
    inlines = (ProfileInline,)
    
    list_display = ('username', 'email', 'first_name', 'last_name', 'is_active', 
                    'is_staff', 'is_blocked_display', 'complaints_count')
    list_filter = ('is_staff', 'is_superuser', 'is_active')
    search_fields = ('username', 'email', 'first_name', 'last_name')
    
    actions = ['block_selected_users', 'unblock_selected_users', 'ban_selected_users']
    
    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        Profile.objects.get_or_create(user=obj)
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.prefetch_related('profile', 'complaints_received')
    
    def is_blocked_display(self, obj):
        if hasattr(obj, 'profile') and obj.profile and obj.profile.is_blocked:
            return format_html('<span style="color: red;">🔴 Заблокирован</span>')
        return format_html('<span style="color: green;">🟢 Активен</span>')
    is_blocked_display.short_description = 'Статус'
    
    def complaints_count(self, obj):
        count = obj.complaints_received.count()
        if count > 0:
            url = reverse('admin:api_complaint_changelist') + f'?accused__id__exact={obj.id}'
            return format_html('<a href="{}">⚠️ {}</a>', url, count)
        return '0'
    complaints_count.short_description = 'Жалобы'
    
    def block_selected_users(self, request, queryset):
        for user in queryset:
            if not user.is_superuser:
                profile, created = Profile.objects.get_or_create(user=user)
                if not profile.is_blocked:
                    profile.is_blocked = True
                    profile.blocked_at = timezone.now()
                    profile.blocked_by = request.user
                    profile.block_reason = 'Заблокирован администратором через админ-панель'
                    profile.save()
                    
                    BlockHistory.objects.create(
                        user=user,
                        blocked_by=request.user,
                        reason=profile.block_reason
                    )
        self.message_user(request, f'Заблокировано пользователей: {queryset.count()}')
    block_selected_users.short_description = 'Заблокировать выбранных пользователей'
    
    def unblock_selected_users(self, request, queryset):
        for user in queryset:
            if hasattr(user, 'profile') and user.profile:
                profile = user.profile
                profile.is_blocked = False
                profile.blocked_at = None
                profile.blocked_by = None
                profile.block_reason = None
                profile.save()
                
                last_block = BlockHistory.objects.filter(user=user, unblocked_at__isnull=True).first()
                if last_block:
                    last_block.unblocked_at = timezone.now()
                    last_block.unblocked_by = request.user
                    last_block.save()
        self.message_user(request, f'Разблокировано пользователей: {queryset.count()}')
    unblock_selected_users.short_description = 'Разблокировать выбранных пользователей'
    
    def ban_selected_users(self, request, queryset):
        for user in queryset:
            if not user.is_superuser:
                profile, created = Profile.objects.get_or_create(user=user)
                profile.is_blocked = True
                profile.blocked_at = timezone.now()
                profile.blocked_by = request.user
                profile.block_reason = 'Пользователь забанен через админ-панель'
                profile.save()
                
                user.is_active = False
                user.save()
                
                BlockHistory.objects.create(
                    user=user,
                    blocked_by=request.user,
                    reason=profile.block_reason
                )
        self.message_user(request, f'Забанено пользователей: {queryset.count()}')
    ban_selected_users.short_description = 'Забанить (блокировка + деактивация)'


admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)


# ========== ADMIN ДЛЯ ПРОФИЛЯ ==========
@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'is_blocked', 'blocked_at', 'updated_at')
    list_filter = ('is_blocked',)
    search_fields = ('user__username', 'user__email')
    readonly_fields = ('created_at', 'updated_at', 'blocked_at')
    
    fieldsets = (
        ('Пользователь', {
            'fields': ('user',)
        }),
        ('Блокировка', {
            'fields': ('is_blocked', 'block_reason', 'blocked_at', 'blocked_by'),
        }),
        ('Системная информация', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['block_profiles', 'unblock_profiles']
    
    def block_profiles(self, request, queryset):
        for profile in queryset:
            if not profile.user.is_superuser:
                profile.is_blocked = True
                profile.blocked_at = timezone.now()
                profile.blocked_by = request.user
                profile.save()
                
                BlockHistory.objects.create(
                    user=profile.user,
                    blocked_by=request.user,
                    reason='Заблокирован через админ-панель (профиль)'
                )
        self.message_user(request, f'Заблокировано профилей: {queryset.count()}')
    block_profiles.short_description = 'Заблокировать выбранные профили'
    
    def unblock_profiles(self, request, queryset):
        for profile in queryset:
            profile.is_blocked = False
            profile.blocked_at = None
            profile.blocked_by = None
            profile.block_reason = None
            profile.save()
            
            last_block = BlockHistory.objects.filter(user=profile.user, unblocked_at__isnull=True).first()
            if last_block:
                last_block.unblocked_at = timezone.now()
                last_block.unblocked_by = request.user
                last_block.save()
        self.message_user(request, f'Разблокировано профилей: {queryset.count()}')
    unblock_profiles.short_description = 'Разблокировать выбранные профили'


# ========== ADMIN ДЛЯ ЖАЛОБ (ИСПРАВЛЕННЫЙ) ==========
@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = ('id', 'get_complainant', 'get_accused', 'get_complaint_type', 
                    'get_status', 'created_at')
    list_filter = ('status', 'complaint_type', 'created_at')
    search_fields = ('complainant__username', 'accused__username', 'description')
    readonly_fields = ('created_at', 'updated_at', 'resolved_at')
    
    fieldsets = (
        ('Информация о жалобе', {
            'fields': ('complainant', 'accused', 'complaint_type', 'description')
        }),
        ('Статус и решение', {
            'fields': ('status', 'admin_comment', 'resolved_by', 'resolved_at'),
            'classes': ('collapse',)
        }),
        ('Системная информация', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related('complainant', 'accused', 'resolved_by')
    
    def get_complainant(self, obj):
        url = reverse('admin:auth_user_change', args=[obj.complainant.id])
        return format_html('<a href="{}">{}</a>', url, obj.complainant.username)
    get_complainant.short_description = 'Кто пожаловался'
    
    def get_accused(self, obj):
        url = reverse('admin:auth_user_change', args=[obj.accused.id])
        return format_html('<a href="{}">{}</a>', url, obj.accused.username)
    get_accused.short_description = 'На кого пожаловались'
    
    def get_complaint_type(self, obj):
        colors = {
            'SPAM': 'orange',
            'INSULT': 'red',
            'VIOLENCE': 'darkred',
            'ADULT': 'purple',
            'FAKE': 'brown',
            'OTHER': 'gray',
        }
        color = colors.get(obj.complaint_type, 'gray')
        return format_html('<span style="color: {}; font-weight: bold;">{}</span>', 
                          color, obj.get_complaint_type_display())
    get_complaint_type.short_description = 'Тип'
    
    def get_status(self, obj):
        colors = {
            'PENDING': 'orange',
            'APPROVED': 'red',
            'REJECTED': 'green',
            'RESOLVED': 'blue',
        }
        color = colors.get(obj.status, 'gray')
        status_names = {
            'PENDING': '⏳ На рассмотрении',
            'APPROVED': '✅ Подтверждена',
            'REJECTED': '❌ Отклонена',
            'RESOLVED': '📌 Решена',
        }
        return format_html('<span style="color: {}; font-weight: bold;">{}</span>', 
                          color, status_names.get(obj.status, obj.status))
    get_status.short_description = 'Статус'
    
    actions = ['approve_complaints', 'reject_complaints', 'block_accused']
    
    def approve_complaints(self, request, queryset):
        count = 0
        for complaint in queryset:
            if complaint.status == 'PENDING':
                complaint.status = 'APPROVED'
                complaint.resolved_at = timezone.now()
                complaint.resolved_by = request.user
                complaint.save()
                count += 1
                
                profile = complaint.accused.profile
                profile.is_blocked = True
                profile.blocked_at = timezone.now()
                profile.blocked_by = request.user
                profile.block_reason = f'Жалоба #{complaint.id}: {complaint.get_complaint_type_display()}'
                profile.save()
                
                BlockHistory.objects.create(
                    user=complaint.accused,
                    blocked_by=request.user,
                    reason=profile.block_reason
                )
        self.message_user(request, f'Подтверждено жалоб: {count}')
    approve_complaints.short_description = 'Подтвердить выбранные жалобы (заблокировать пользователей)'
    
    def reject_complaints(self, request, queryset):
        count = queryset.update(status='REJECTED', resolved_at=timezone.now(), resolved_by=request.user)
        self.message_user(request, f'Отклонено жалоб: {count}')
    reject_complaints.short_description = 'Отклонить выбранные жалобы'
    
    def block_accused(self, request, queryset):
        count = 0
        for complaint in queryset:
            user = complaint.accused
            profile, created = Profile.objects.get_or_create(user=user)
            if not profile.is_blocked:
                profile.is_blocked = True
                profile.blocked_at = timezone.now()
                profile.blocked_by = request.user
                profile.block_reason = f'Заблокирован по жалобе #{complaint.id}'
                profile.save()
                count += 1
                
                BlockHistory.objects.create(
                    user=user,
                    blocked_by=request.user,
                    reason=profile.block_reason
                )
        self.message_user(request, f'Заблокировано пользователей: {count}')
    block_accused.short_description = 'Заблокировать нарушителей (без изменения статуса жалобы)'


# ========== ADMIN ДЛЯ ИСТОРИИ БЛОКИРОВОК ==========
@admin.register(BlockHistory)
class BlockHistoryAdmin(admin.ModelAdmin):
    list_display = ('get_user', 'get_blocked_by', 'reason_preview', 'blocked_at', 
                    'unblocked_at', 'get_unblocked_by', 'duration')
    list_filter = ('blocked_at', 'unblocked_at')
    search_fields = ('user__username', 'blocked_by__username', 'reason')
    readonly_fields = ('blocked_at',)
    
    fieldsets = (
        ('Информация о блокировке', {
            'fields': ('user', 'blocked_by', 'reason', 'blocked_at')
        }),
        ('Информация о разблокировке', {
            'fields': ('unblocked_by', 'unblocked_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related('user', 'blocked_by', 'unblocked_by')
    
    def get_user(self, obj):
        url = reverse('admin:auth_user_change', args=[obj.user.id])
        if hasattr(obj.user, 'profile') and obj.user.profile and obj.user.profile.is_blocked:
            return format_html('<a href="{}" style="color: red;">🔴 {}</a>', url, obj.user.username)
        return format_html('<a href="{}">🟢 {}</a>', url, obj.user.username)
    get_user.short_description = 'Пользователь'
    
    def get_blocked_by(self, obj):
        url = reverse('admin:auth_user_change', args=[obj.blocked_by.id])
        return format_html('<a href="{}">{}</a>', url, obj.blocked_by.username)
    get_blocked_by.short_description = 'Кто заблокировал'
    
    def get_unblocked_by(self, obj):
        if obj.unblocked_by:
            url = reverse('admin:auth_user_change', args=[obj.unblocked_by.id])
            return format_html('<a href="{}">{}</a>', url, obj.unblocked_by.username)
        return '—'
    get_unblocked_by.short_description = 'Кто разблокировал'
    
    def reason_preview(self, obj):
        if obj.reason and len(obj.reason) > 100:
            return obj.reason[:100] + '...'
        return obj.reason or '—'
    reason_preview.short_description = 'Причина'
    
    def duration(self, obj):
        if obj.unblocked_at:
            delta = obj.unblocked_at - obj.blocked_at
            days = delta.days
            hours = delta.seconds // 3600
            if days > 0:
                return f'{days} дн., {hours} ч.'
            return f'{hours} ч.'
        return 'Активна'
    duration.short_description = 'Длительность'