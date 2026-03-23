from django.db import models

class Rider(models.Model):
    nom = models.CharField(max_length=100)
    est_disponible = models.BooleanField(default=True)

    def __str__(self):
        return self.nom

class Commande(models.Model):
    STATUS_CHOICES = [
        ('encours', 'En cours'),
        ('livree', 'Livrée')
    ]

    product = models.CharField(max_length=200)
    address = models.CharField(max_length=300)
    rider = models.ForeignKey(Rider, on_delete=models.SET_NULL, null=True, blank=True, related_name="orders")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='encours')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.product} - {self.status}"