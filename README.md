**Language: English**

# CMA CGM AI Agent


Conversational AI agent for CMA CGM.

> ⚠️ **STATUS**: Application **non-functional** - Supabase RAG is disabled due to database storage costs.

🔗 **Online Demo**: [http://cma-eta.vercel.app/](http://cma-eta.vercel.app/) *(non-functional)*

Connected with:
- **Mistral AI** (Intelligence)
- **Supabase** (PostgreSQL Database) - ⚠️ **Disabled**

## Data Model (SQL)

The application relies on two main interconnected tables:

### 1. `bookings` (Reservations)
Contains general transport information:
- **Reference**: `job_reference` (Primary Key)
- **Carrier**: `shipcomp_code`, `shipcomp_name`
- **Route**: `point_load` (POL), `point_disch` (POD), `origin`, `destination`
- **Status & Dates**: `job_status`, `booking_confirmation_date`, `cancellation_date`

### 2. `dtl_sequences` (Container Details)
Linked to `bookings` (1-N Relationship), contains logistics details:
- **Volumes**: `nb_teu` (TEU), `nb_units`, `net_weight`
- **Commodity**: `commodity_description`, `commodity_code_lara`
- **Specifics**: `haz_flag` (Hazardous), `reef_flag` (Reefer), `oversize_flag` (Out of Gauge)

## How the AI Works

1. **User Question**: "What is the total TEU volume from Shanghai?"
2. **SQL Translation (Mistral)**: The AI generates the corresponding SQL query.
   ```sql
   SELECT SUM(d.nb_teu) as total_teu 
   FROM bookings b
   JOIN dtl_sequences d ON b.job_reference = d.job_reference
   WHERE b.point_load LIKE '%SHANGHAI%'
   ```
3. **Execution**: Supabase executes the secured query.
4. **Response**: The AI synthesizes results in natural language and generates charts.

## Key Features

- **Interactive Canvas (Sandpack)**: Real-time code visualization and previews.
- **Voxtral (Voice)**: Bidirectional voice interaction (Speech-to-Text).
- **Translation**: Bilingual support (FR/EN).
- **Share & Export**: Link sharing and PDF report export.
- **Data Visualization**: Automatic chart generation based on SQL results.
- **Customization**: Adaptable interface (Color/Theme changes).

---
**Langue : Français**
# Agent IA CMA CGM


Agent IA conversationnel pour la CMA CGM.

> ⚠️ **STATUT** : Application **non fonctionnelle** - Le RAG Supabase est désactivé en raison du coût de stockage de la base de données.

🔗 **Démo en ligne** : [http://cma-eta.vercel.app/](http://cma-eta.vercel.app/) *(non fonctionnelle)*

Connecté avec :
- **Mistral IA** (Intelligence)
- **Supabase** (Base de données PostgreSQL) - ⚠️ **Désactivé**

## Modèle de Données (SQL)

L'application repose sur deux tables principales interconnectées :

### 1. `bookings` (Réservations)
Contient les informations générales de transport :
- **Référence** : `job_reference` (Clé Primaire)
- **Transporteur** : `shipcomp_code`, `shipcomp_name`
- **Route** : `point_load` (POL), `point_disch` (POD), `origin`, `destination`
- **Statut & Dates** : `job_status`, `booking_confirmation_date`, `cancellation_date`

### 2. `dtl_sequences` (Détails Conteneurs)
Liée à `bookings` (Relation 1-N), elle contient les détails logistiques :
- **Volumes** : `nb_teu` (EVP), `nb_units`, `net_weight`
- **Marchandise** : `commodity_description`, `commodity_code_lara`
- **Spécificités** : `haz_flag` (Dangereux), `reef_flag` (Réfrigéré), `oversize_flag` (Hors gabarit)

## Fonctionnement de l'IA

1. **Question Utilisateur** : "Quel est le volume total TEU au départ de Shanghai ?"
2. **Traduction SQL (Mistral)** : L'IA génère la requête SQL correspondante.
   ```sql
   SELECT SUM(d.nb_teu) as total_teu 
   FROM bookings b
   JOIN dtl_sequences d ON b.job_reference = d.job_reference
   WHERE b.point_load LIKE '%SHANGHAI%'
   ```
3. **Exécution** : Supabase exécute la requête sécurisée.
4. **Réponse** : L'IA synthétise les résultats en langage naturel et génère des graphiques.

## Fonctionnalités Clés

- **Canvas Interactif (Sandpack)** : Visualisation de code et previews en temps réel.
- **Voxtral (Vocal)** : Interaction vocale bidirectionnelle (Speech-to-Text).
- **Traduction** : Support bilingue (FR/EN).
- **Partage & Export** : Partage de liens et export de rapports en PDF.
- **Visualisation de Données** : Génération automatique de graphiques (Charts) basés sur les résultats SQL.
- **Personnalisation** : Interface adaptable (Changement de couleurs / Thèmes).
