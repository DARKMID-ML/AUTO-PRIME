package com.autoprime.config;

import com.autoprime.entity.Vehicule;
import com.autoprime.repository.ServiceRepository;
import com.autoprime.repository.VehiculeRepository;
import com.autoprime.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Initialisation du déploiement.
 *
 * Les véhicules de démonstration sont optionnels, désactivés par défaut et
 * ajoutés uniquement si le catalogue est vide. Au premier démarrage sont créés :
 *  - le compte administrateur (si ADMIN_IDENTIFIANT / ADMIN_MOT_DE_PASSE
 *    sont renseignés) ;
 *  - les domaines d'expertise éditoriaux du site ;
 *  - les véhicules fictifs si app.demo-data.enabled=true.
 *
 * Désactivé sous le profil `test` : les tests créent leurs propres données.
 */
@Component
@Profile("!test")
public class DataSeeder implements CommandLineRunner {

    private static final Logger LOG = LoggerFactory.getLogger(DataSeeder.class);

    private final ServiceRepository serviceRepository;
    private final VehiculeRepository vehiculeRepository;
    private final AuthService authService;

    @Value("${app.site.nom:AutoPrime}")
    private String nomSite;

    @Value("${app.admin.identifiant:}")
    private String adminIdentifiant;

    @Value("${app.admin.mot-de-passe:}")
    private String adminMotDePasse;

    @Value("${app.demo-data.enabled:false}")
    private boolean demoDataEnabled;

    public DataSeeder(ServiceRepository serviceRepository,
                      VehiculeRepository vehiculeRepository,
                      AuthService authService) {
        this.serviceRepository = serviceRepository;
        this.vehiculeRepository = vehiculeRepository;
        this.authService = authService;
    }

    @Override
    public void run(String... args) {
        seedCompteAdmin();
        seedServices();
        seedVehicules();
    }

    // ------------------------------------------------------------------ //
    // Compte admin : une seule fois, au premier démarrage.                 //
    // ------------------------------------------------------------------ //
    private void seedCompteAdmin() {
        if (adminIdentifiant == null || adminIdentifiant.isBlank()
                || adminMotDePasse == null || adminMotDePasse.isBlank()) {
            LOG.warn("Aucun compte admin créé : ADMIN_IDENTIFIANT / ADMIN_MOT_DE_PASSE ne sont pas renseignés.");
            return;
        }
        authService.initialiserCompteAdmin(nomSite, adminIdentifiant, adminMotDePasse);
    }

    // ------------------------------------------------------------------ //
    // Domaines d'expertise : contenu éditorial du site.                    //
    // ------------------------------------------------------------------ //
    private void seedServices() {
        if (serviceRepository.count() > 0) {
            return;
        }

        saveService("Vente de Véhicules",
                "Large gamme de véhicules neufs et d'occasion, soigneusement sélectionnés et inspectés pour vous garantir qualité et fiabilité.",
                "directions_car", "bg-brand-red", "/vente", true, 1);

        saveService("Location de Véhicules",
                "Des solutions de location flexibles pour tous vos besoins, que ce soit pour un jour, une semaine ou plus longtemps.",
                "car_rental", "bg-brand-blue", "/location", true, 2);

        saveService("Transit Automobile",
                "Service de transit et d'importation de véhicules, avec une gestion complète des formalités douanières.",
                "local_shipping", "bg-brand-dark", "/transit", true, 3);

        saveService("Expertise & Conseil",
                "Plus de 15 ans d'expérience du marché automobile à votre service pour un achat serein.",
                "verified", "bg-brand-blue", "", false, 4);
    }

    private void saveService(String titre, String description, String icone,
                             String couleur, String lien, Boolean hasLink, Integer ordre) {
        com.autoprime.entity.Service s = new com.autoprime.entity.Service();
        s.setTitre(titre);
        s.setDescription(description);
        s.setIcone(icone);
        s.setCouleur(couleur);
        s.setLien(lien);
        s.setHasLink(hasLink);
        s.setOrdre(ordre);
        serviceRepository.save(s);
    }

    private void seedVehicules() {
        if (!demoDataEnabled || vehiculeRepository.count() > 0) {
            return;
        }

        List<Vehicule> vehicules = List.of(
                demoVehicule("Toyota", "Land Cruiser", 2023, "SUV", "48 500 000 FCFA",
                        "toyota-land-cruiser.jpg", "Vente", "34 000 km", "9,5 L/100 km", "Automatique", "7", "Diesel", "4x4",
                        "4x4 permanent, caméra de recul, sellerie cuir"),
                demoVehicule("Toyota", "Hilux", 2022, "Pick-up", "27 500 000 FCFA",
                        "toyota-hilux.jpg", "Vente", "41 000 km", "8,2 L/100 km", "Automatique", "5", "Diesel", "4x4",
                        "Double cabine, 4x4, aide au stationnement"),
                demoVehicule("BMW", "X5", 2021, "SUV", "39 000 000 FCFA",
                        "bmw-x5.jpg", "Vente", "38 000 km", "9,0 L/100 km", "Automatique", "5", "Essence", "Luxe",
                        "Toit panoramique, caméra 360°, intérieur cuir"),
                demoVehicule("Mercedes-Benz", "Classe E", 2022, "Berline", "180 000 FCFA / jour",
                        "mercedes-classe-e.jpg", "Location", "29 000 km", "7,2 L/100 km", "Automatique", "5", "Diesel", "Luxe",
                        "Climatisation, confort premium, Bluetooth"),
                demoVehicule("Mercedes-Benz", "Classe S", 2021, "Berline", "44 000 000 FCFA",
                        "mercedes-classe-s.jpg", "Vente", "31 000 km", "8,0 L/100 km", "Automatique", "5", "Essence", "Luxe",
                        "Toit ouvrant, caméra 360°, sièges chauffants"),
                demoVehicule("Ford", "Ranger", 2023, "Pick-up", "28 000 000 FCFA",
                        "ford-ranger.jpg", "Vente", "25 000 km", "8,5 L/100 km", "Automatique", "5", "Diesel", "4x4",
                        "Double cabine, aide à la conduite, 4x4"),
                demoVehicule("Audi", "A6", 2022, "Berline", "27 000 000 FCFA",
                        "audi-a6.jpg", "Vente", "29 000 km", "7,4 L/100 km", "Automatique", "5", "Essence", "Luxe",
                        "Navigation GPS, caméra de recul, intérieur cuir"),
                demoVehicule("Hyundai", "Tucson", 2024, "SUV", "22 500 000 FCFA",
                        "hyundai-tucson.jpg", "Vente", "12 000 km", "7,1 L/100 km", "Automatique", "5", "Essence", "SUV",
                        "Écran tactile, caméra de recul, aide au maintien de voie"),
                demoVehicule("Mitsubishi", "Pajero", 2021, "SUV", "24 000 000 FCFA",
                        "mitsubishi-pajero.jpg", "Vente", "45 000 km", "9,2 L/100 km", "Automatique", "7", "Diesel", "4x4",
                        "7 places, transmission 4x4, climatisation"),
                demoVehicule("Tesla", "Model S", 2022, "Berline", "58 000 000 FCFA",
                        "tesla-model-s.jpg", "Vente", "19 000 km", "Électrique", "Automatique", "5", "Électrique", "Électrique",
                        "Autonomie longue portée, écran tactile, conduite assistée"),
                demoVehicule("Toyota", "Coaster", 2021, "Minibus", "250 000 FCFA / jour",
                        "toyota-coaster.jpg", "Location", "52 000 km", "12,0 L/100 km", "Manuelle", "25", "Diesel", "Minibus",
                        "25 places, climatisation, idéal pour les groupes")
        );

        vehiculeRepository.saveAll(vehicules);
        LOG.info("{} véhicules fictifs de démonstration ajoutés au catalogue.", vehicules.size());
    }

    private Vehicule demoVehicule(String marque, String model, int annee, String type, String prix,
                                  String nomImage, String service, String km, String consomation,
                                  String transmission, String places, String carburant, String category,
                                  String atouts) {
        String image = "/images/vehicules/" + nomImage;
        Vehicule vehicule = new Vehicule();
        vehicule.setMarque(marque);
        vehicule.setModel(model);
        vehicule.setAnnee(annee);
        vehicule.setType(type);
        vehicule.setPrix(prix);
        vehicule.setImage(image);
        vehicule.setPhotos(image);
        vehicule.setDescription("Annonce fictive de démonstration. Prix et disponibilité à confirmer auprès de l'agence.");
        vehicule.setStatut("Disponible");
        vehicule.setService(service);
        vehicule.setKm(km);
        vehicule.setConsomation(consomation);
        vehicule.setTransmission(transmission);
        vehicule.setPlaces(places);
        vehicule.setClimatisation("Oui");
        vehicule.setAtouts(atouts);
        vehicule.setPeinture("Selon disponibilité");
        vehicule.setInterieur("Selon disponibilité");
        vehicule.setCategory(category);
        vehicule.setCarburant(carburant);
        vehicule.setLocalisation("Bamako");
        return vehicule;
    }
}
