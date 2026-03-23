from django.contrib import admin

# Register your models here.
from .models import Rider, Commande

admin.site.register(Rider)
admin.site.register(Commande)