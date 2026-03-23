
from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import Commande, Rider 
from .serializers import RiderSerializer, CommandeSerializer
from django.contrib.auth import authenticate
from rest_framework.decorators import api_view , permission_classes
from rest_framework.authtoken.models import Token
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth.hashers import check_password



class RiderViewSet(viewsets.ModelViewSet):
    queryset = Rider.objects.all()
    serializer_class = RiderSerializer

    def destroy(self, request, *args, **kwargs):
        rider = self.get_object()

        # récupérer commandes assignées
        commandes = Commande.objects.filter(rider=rider)

        # riders disponibles (hors celui à supprimer)
        available_riders = Rider.objects.filter(est_disponible=True).exclude(id=rider.id)

        if commandes.exists():

            # aucun rider dispo alors blocage
            if not available_riders.exists():
                return Response(
                    {"error": "Impossible de supprimer : aucun rider disponible pour reprendre les commandes"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # redistribuer les commandes
            riders_list = list(available_riders)

            for i, commande in enumerate(commandes):
                new_rider = riders_list[i % len(riders_list)]

                commande.rider = new_rider
                commande.save()

                # rendre ce rider indisponible
                new_rider.est_disponible = False
                new_rider.save()

        # suppression du rider
        rider.delete()

        return Response({"message": "Rider supprimé avec succès"}, status=status.HTTP_200_OK)


class CommandesViewSet(viewsets.ModelViewSet):
    queryset = Commande.objects.all()
    serializer_class = CommandeSerializer

    def create(self, request, *args, **kwargs):
        product = request.data.get('product')
        address = request.data.get('address')

        riders = list(Rider.objects.filter(est_disponible=True))
        rider = None

        if riders:
            last_order = Commande.objects.order_by('-created_at').first()
            last_index = -1

            if last_order and last_order.rider in riders:
                last_index = riders.index(last_order.rider)

            rider = riders[(last_index + 1) % len(riders)]

        order = Commande.objects.create(
            product=product,
            address=address,
            rider=rider
        )

      
        if rider:
            rider.est_disponible = False
            rider.save()

        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


    
    def update(self, request, *args, **kwargs):
        instance = self.get_object()

        old_rider = instance.rider
        new_rider_id = request.data.get("rider")
        new_status = request.data.get("status")

        # mise à jour produit / adresse
        instance.product = request.data.get("product", instance.product)
        instance.address = request.data.get("address", instance.address)

        # gestion rider
        if new_rider_id:
            try:
                new_rider = Rider.objects.get(id=new_rider_id)

                if old_rider:
                    old_rider.est_disponible = True
                    old_rider.save()

                instance.rider = new_rider

                new_rider.est_disponible = False
                new_rider.save()

            except Rider.DoesNotExist:
                pass

        # gestion statut
        if new_status:
            instance.status = new_status

            if new_status == "livree" and instance.rider:
                instance.rider.est_disponible = True
                instance.rider.save()

        instance.save()

        serializer = self.get_serializer(instance)
        return Response(serializer.data)
    
    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()

        if instance.status == "livree":
            return Response(
                {"error": "Impossible de supprimer une commande livrée"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if instance.rider:
            instance.rider.est_disponible = True
            instance.rider.save()

        instance.delete()

        return Response(
            {"message": "Commande supprimée avec succès"},
            status=status.HTTP_200_OK
    )
        


@api_view(['POST'])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(username=username, password=password)

    if user is None:
        return Response({
            "error": "Identifiants invalides"
        }, status=status.HTTP_401_UNAUTHORIZED)

    if not user.is_superuser:
        return Response({
            "error": "Accès réservé aux administrateurs"
        }, status=status.HTTP_403_FORBIDDEN)

    token, _ = Token.objects.get_or_create(user=user)

    return Response({
        "token": token.key,
        "username": user.username  # ✅ ICI
    })
    

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    user = request.user

    return Response({
        "username": user.username,
        "email": user.email
    })
    
    

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    old_password = request.data.get("old_password")
    new_password = request.data.get("new_password")

    if not check_password(old_password, user.password):
        return Response({"error": "Ancien mot de passe incorrect"}, status=400)

    user.set_password(new_password)
    user.save()

    return Response({"message": "Mot de passe modifié"})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def stats_view(request):
    total = Commande.objects.count()
    en_cours = Commande.objects.filter(status='encours').count()
    livrees = Commande.objects.filter(status='livree').count()
    riders_dispo = Rider.objects.filter(est_disponible=True).count()

    return Response({
        "total_commandes": total,
        "commandes_en_cours": en_cours,
        "commandes_livrees": livrees,
        "riders_disponibles": riders_dispo
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    try:
        #-----------------------------
        #ici on parle de suppression de token pour forcer la déconnexion
        #--------------------------------
        request.user.auth_token.delete()
        return Response({"message": "Déconnexion réussie"}, status=status.HTTP_200_OK)
    except:
        return Response({"error": "Erreur lors de la déconnexion"}, status=400)
