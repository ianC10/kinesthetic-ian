from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import StudyMaterial
from .utils import generate_game_tokens
import os
from django.conf import settings

class MaterialUploadView(APIView):
    def post(self, request):
        try:
            file_obj = request.FILES.get('file')
            if not file_obj:
                return Response({'error': 'No file provided'}, status=400)

            # 1. Save the file (We know this works!)
            material = StudyMaterial.objects.create(file=file_obj)

            # 2. COMMENT OUT THE AI FOR A SECOND
            # tokens_data = generate_game_tokens(material.file.path, top_n=10)
            
            # 3. USE DUMMY DATA INSTEAD
            tokens_data = [
                {"token": "DEBUG", "display_word": "DEBUG", "clue": "This is a test to prove the API works.", "relevance_score": 0.99}
            ]

            return Response({
                'message': 'File processed',
                'material_id': material.id,
                'game_data': tokens_data
            }, status=201)

        except Exception as e:
            import traceback
            print("================ ERROR ================")
            traceback.print_exc()  # This will print the error in your terminal
            print("=======================================")
            return Response({'error': str(e)}, status=500)
        
# main/views.py (add this below your MaterialUploadView)

class MaterialDataView(APIView):
    def get(self, request, pk):
        try:
            material = StudyMaterial.objects.get(id=pk)
            # Re-run extraction (or ideally, save these to the DB during upload to save processing time)
            tokens_data = generate_game_tokens(material.file.path, top_n=10)
            
            return Response({'game_data': tokens_data}, status=status.HTTP_200_OK)
        except StudyMaterial.DoesNotExist:
            return Response({'error': 'Material not found'}, status=status.HTTP_404_NOT_FOUND)