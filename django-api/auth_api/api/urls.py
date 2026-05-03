from django.urls import path
from . import views

urlpatterns = [
    path('csrf-token/', views.CSRFTokenView.as_view(), name='csrf_token'),
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('user/', views.UserView.as_view(), name='user'), # GET, PUT, DELETE
    path('user/blocked/', views.CheckBlockedStatusView.as_view(), name='check_blocked'), # Заблокирован ли пользователь
    path('check-auth/', views.CheckAuthView.as_view(), name='check_auth'),

    # 🔥 ЖАЛОБЫ
    path('complaints/create/', views.CreateComplaintView.as_view(), name='create_complaint'),
    path('complaints/my/', views.MyComplaintsView.as_view(), name='my_complaints'),
    path('complaints/against-me/', views.ComplaintsAgainstMeView.as_view(), name='complaints_against_me'),
    
    # 🔥 АДМИН ПАНЕЛЬ
    path('admin/users/', views.AdminUserListView.as_view(), name='admin_users'),
    path('admin/users/block/', views.AdminBlockUserView.as_view(), name='admin_block_user'),
    path('admin/users/unblock/', views.AdminUnblockUserView.as_view(), name='admin_unblock_user'),
    path('admin/complaints/', views.AdminComplaintsView.as_view(), name='admin_complaints'),
    path('admin/complaints/<int:complaint_id>/', views.AdminComplaintsView.as_view(), name='admin_complaint_detail'),
    path('admin/block-history/', views.AdminBlockHistoryView.as_view(), name='admin_block_history'),

   
]