from rest_framework import serializers
from .models import Rider, Commande

class RiderSerializer(serializers.ModelSerializer):
    commandes_count = serializers.SerializerMethodField()
    commandes = serializers.SerializerMethodField()
    class Meta:
        model = Rider
        fields = '__all__'
        
        
    def get_commandes_count(self, obj):
        return obj.orders.count()

    def get_commandes(self, obj):
        commandes = obj.orders.all()
        return [
            {
                "id": c.id,
                "product": c.product,
                "status": c.status
            }
            for c in commandes
        ]

class CommandeSerializer(serializers.ModelSerializer):
    rider_name = serializers.CharField(source='rider.nom', read_only=True)

    class Meta:
        model = Commande
        fields = ['id', 'product', 'address', 'rider', 'rider_name', 'status', 'created_at']
        
