# main/urls.py
from django.urls import path
from .views import MaterialUploadView, MaterialDataView

urlpatterns = [
    path('upload/', MaterialUploadView.as_view(), name='material-upload'),
    path('material/<uuid:pk>/', MaterialDataView.as_view(), name='material-data'),
]