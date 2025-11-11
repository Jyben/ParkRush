#!/bin/bash

echo "🧪 Test du serveur de l'éditeur ParkRush"
echo "========================================"
echo ""

echo "1️⃣ Test de connexion au serveur..."
echo ""

response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3002/api/levels 2>/dev/null)

if [ "$response" = "000" ]; then
    echo "❌ Le serveur ne répond pas sur le port 3002"
    echo ""
    echo "💡 Solution :"
    echo "   Démarrer le serveur avec : npm run dev:editor-server"
    echo ""
    exit 1
elif [ "$response" = "200" ]; then
    echo "✅ Le serveur répond correctement !"
    echo ""
    echo "2️⃣ Récupération de la liste des niveaux..."
    echo ""
    
    levels=$(curl -s http://localhost:3002/api/levels)
    echo "📦 Réponse du serveur :"
    echo "$levels" | jq '.' 2>/dev/null || echo "$levels"
    echo ""
    
    count=$(echo "$levels" | jq '.levels | length' 2>/dev/null)
    if [ "$count" -gt 0 ]; then
        echo "✅ $count niveau(x) trouvé(s) !"
        echo ""
        echo "🎉 Tout fonctionne ! Vous pouvez utiliser l'éditeur."
    else
        echo "⚠️ Aucun niveau trouvé"
        echo ""
        echo "💡 Vérifier que les fichiers .json existent dans : public/assets/levels/"
    fi
else
    echo "⚠️ Le serveur répond mais avec le code HTTP $response"
    echo ""
    echo "💡 Vérifier les logs du serveur"
fi

echo ""
echo "📊 Résumé des ports :"
echo "   - 3002 : Serveur API de l'éditeur"
echo "   - 5173 : Interface de l'éditeur (Vite)"
echo "   - 3000 : Jeu principal"

