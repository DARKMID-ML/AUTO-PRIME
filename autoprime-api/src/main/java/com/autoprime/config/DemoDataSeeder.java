package com.autoprime.config;

import com.autoprime.entity.Avis;
import com.autoprime.entity.Compte;
import com.autoprime.entity.Contact;
import com.autoprime.entity.DemandeEssai;
import com.autoprime.entity.DemandeLocation;
import com.autoprime.entity.DevisTransit;
import com.autoprime.entity.ParametreSite;
import com.autoprime.entity.Sinistre;
import com.autoprime.entity.Vehicule;
import com.autoprime.repository.AvisRepository;
import com.autoprime.repository.CompteRepository;
import com.autoprime.repository.ContactRepository;
import com.autoprime.repository.DemandeEssaiRepository;
import com.autoprime.repository.DemandeLocationRepository;
import com.autoprime.repository.DevisTransitRepository;
import com.autoprime.repository.ParametreSiteRepository;
import com.autoprime.repository.SinistreRepository;
import com.autoprime.repository.VehiculeRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Component
@Profile("demo")
@Order(1)
public class DemoDataSeeder implements CommandLineRunner {

    private static final Logger LOG = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final VehiculeRepository vehiculeRepository;
    private final CompteRepository compteRepository;
    private final AvisRepository avisRepository;
    private final ContactRepository contactRepository;
    private final DemandeEssaiRepository demandeEssaiRepository;
    private final DemandeLocationRepository demandeLocationRepository;
    private final DevisTransitRepository devisTransitRepository;
    private final SinistreRepository sinistreRepository;
    private final ParametreSiteRepository parametreSiteRepository;
    private final ObjectMapper objectMapper;

    public DemoDataSeeder(VehiculeRepository vehiculeRepository,
                          CompteRepository compteRepository,
                          AvisRepository avisRepository,
                          ContactRepository contactRepository,
                          DemandeEssaiRepository demandeEssaiRepository,
                          DemandeLocationRepository demandeLocationRepository,
                          DevisTransitRepository devisTransitRepository,
                          SinistreRepository sinistreRepository,
                          ParametreSiteRepository parametreSiteRepository,
                          ObjectMapper objectMapper) {
        this.vehiculeRepository = vehiculeRepository;
        this.compteRepository = compteRepository;
        this.avisRepository = avisRepository;
        this.contactRepository = contactRepository;
        this.demandeEssaiRepository = demandeEssaiRepository;
        this.demandeLocationRepository = demandeLocationRepository;
        this.devisTransitRepository = devisTransitRepository;
        this.sinistreRepository = sinistreRepository;
        this.parametreSiteRepository = parametreSiteRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public void run(String... args) throws JsonProcessingException {
        migrerAncienCompteAdminDemo();
        seedVehicules();
        seedAvis();
        seedContacts();
        seedDemandesEssai();
        seedDemandesLocation();
        seedDevisTransit();
        seedSinistres();
        seedParametresSite();
    }

    private void migrerAncienCompteAdminDemo() {
        if (compteRepository.existsByIdentifiant("dev")) return;
        compteRepository.findByIdentifiant("demo")
                .filter(compte -> "admin".equals(compte.getRole()))
                .ifPresent(compte -> {
                    compte.setIdentifiant("dev");
                    compteRepository.save(compte);
                    LOG.info("Ancien compte admin de démonstration renommé en `dev`.");
                });
    }

    private void seedVehicules() {
        if (vehiculeRepository.count() > 0) return;
        vehiculeRepository.saveAll(List.of(
                vehicule("Toyota", "Land Cruiser", 2023, "SUV", "48 500 000 FCFA", "toyota-land-cruiser.jpg", "Vente", "34 000 km", "9,5 L/100 km", "Automatique", "7", "Diesel", "4x4", "Blanc nacré", "Cuir noir", "Caméra 360°, 4x4 permanent, toit ouvrant"),
                vehicule("Toyota", "Hilux", 2022, "Pick-up", "27 500 000 FCFA", "toyota-hilux.jpg", "Vente", "41 000 km", "8,2 L/100 km", "Automatique", "5", "Diesel", "4x4", "Gris métallisé", "Tissu noir", "Double cabine, benne protégée, aide au stationnement"),
                vehicule("BMW", "X5", 2021, "SUV", "39 000 000 FCFA", "bmw-x5.jpg", "Vente", "38 000 km", "9,0 L/100 km", "Automatique", "5", "Essence", "Luxe", "Noir métallisé", "Cuir beige", "Toit panoramique, caméra 360°, sièges chauffants"),
                vehicule("Mercedes-Benz", "Classe E", 2022, "Berline", "180 000 FCFA / jour", "mercedes-classe-e.jpg", "Location", "29 000 km", "7,2 L/100 km", "Automatique", "5", "Diesel", "Luxe", "Gris", "Cuir noir", "Climatisation, Bluetooth, assistance routière"),
                vehicule("Mercedes-Benz", "Classe S", 2021, "Berline", "44 000 000 FCFA", "mercedes-classe-s.jpg", "Vente", "31 000 km", "8,0 L/100 km", "Automatique", "5", "Essence", "Luxe", "Noir", "Cuir crème", "Toit ouvrant, caméra 360°, sièges chauffants"),
                vehicule("Ford", "Ranger", 2023, "Pick-up", "28 000 000 FCFA", "ford-ranger.jpg", "Vente", "25 000 km", "8,5 L/100 km", "Automatique", "5", "Diesel", "4x4", "Bleu", "Tissu noir", "Double cabine, aide à la conduite, transmission 4x4"),
                vehicule("Audi", "A6", 2022, "Berline", "27 000 000 FCFA", "audi-a6.jpg", "Vente", "29 000 km", "7,4 L/100 km", "Automatique", "5", "Essence", "Luxe", "Gris clair", "Cuir noir", "Navigation GPS, caméra de recul, intérieur cuir"),
                vehicule("Hyundai", "Tucson", 2024, "SUV", "22 500 000 FCFA", "hyundai-tucson.jpg", "Vente", "12 000 km", "7,1 L/100 km", "Automatique", "5", "Essence", "SUV", "Blanc", "Tissu gris", "Écran tactile, caméra de recul, maintien de voie"),
                vehicule("Mitsubishi", "Pajero", 2021, "SUV", "24 000 000 FCFA", "mitsubishi-pajero.jpg", "Vente", "45 000 km", "9,2 L/100 km", "Automatique", "7", "Diesel", "4x4", "Vert foncé", "Cuir noir", "7 places, transmission 4x4, climatisation"),
                vehicule("Tesla", "Model S", 2022, "Berline", "58 000 000 FCFA", "tesla-model-s.jpg", "Vente", "19 000 km", "Autonomie 520 km", "Automatique", "5", "Électrique", "Électrique", "Rouge", "Cuir blanc", "Autonomie longue portée, écran tactile, conduite assistée"),
                vehicule("Toyota", "Coaster", 2021, "Minibus", "250 000 FCFA / jour", "toyota-coaster.jpg", "Location", "52 000 km", "12,0 L/100 km", "Manuelle", "25", "Diesel", "Minibus", "Blanc", "Tissu gris", "25 places, climatisation, idéal pour les groupes")
        ));
        LOG.info("11 véhicules fictifs ajoutés à la base de démonstration.");
    }

    private Vehicule vehicule(String marque, String model, int annee, String type, String prix,
                              String imageNom, String service, String km, String consommation,
                              String transmission, String places, String carburant, String category,
                              String peinture, String interieur, String atouts) {
        String image = "/images/vehicules/" + imageNom;
        Vehicule vehicule = new Vehicule();
        vehicule.setMarque(marque);
        vehicule.setModel(model);
        vehicule.setAnnee(annee);
        vehicule.setType(type);
        vehicule.setPrix(prix);
        vehicule.setImage(image);
        vehicule.setPhotos(image);
        vehicule.setDescription("Annonce fictive de démonstration — prix et disponibilité à confirmer auprès d'AbcMotors.");
        vehicule.setStatut("Disponible");
        vehicule.setService(service);
        vehicule.setKm(km);
        vehicule.setConsomation(consommation);
        vehicule.setTransmission(transmission);
        vehicule.setPlaces(places);
        vehicule.setClimatisation("Oui");
        vehicule.setAtouts(atouts);
        vehicule.setPeinture(peinture);
        vehicule.setInterieur(interieur);
        vehicule.setCategory(category);
        vehicule.setCarburant(carburant);
        vehicule.setLocalisation("Samé, Bamako");
        return vehicule;
    }

    private void seedAvis() {
        if (avisRepository.count() > 0) return;
        avisRepository.saveAll(List.of(
                avis("Mariam Traoré", "mariam@example.test", "L'équipe m'a accompagnée du premier essai jusqu'à la remise des clés. Très bonne expérience.", "MT"),
                avis("Ibrahim Coulibaly", "ibrahim@example.test", "Le véhicule correspondait exactement à l'annonce et les démarches ont été rapides.", "IC"),
                avis("Aïssata Diallo", "aissata@example.test", "Service sérieux et conseils clairs pour choisir un véhicule adapté à ma famille.", "AD")
        ));
    }

    private Avis avis(String nom, String email, String message, String initiales) {
        Avis avis = new Avis();
        avis.setNom(nom);
        avis.setEmail(email);
        avis.setMessage("DÉMO — " + message);
        avis.setInitiales(initiales);
        return avis;
    }

    private void seedContacts() {
        if (contactRepository.count() > 0) return;
        contactRepository.saveAll(List.of(
                contact("Aminata Cissé", "aminata@example.test", "+223 00 000 001", "Achat de véhicule", "DÉMO — Je souhaite obtenir des informations sur le Toyota Land Cruiser."),
                contact("Moussa Koné", "moussa@example.test", "+223 00 000 002", "Location de véhicule", "DÉMO — Avez-vous un véhicule disponible pour une location de trois jours ?")
        ));
    }

    private Contact contact(String nom, String email, String telephone, String sujet, String message) {
        Contact contact = new Contact();
        contact.setNom(nom);
        contact.setEmail(email);
        contact.setTelephone(telephone);
        contact.setSujet(sujet);
        contact.setMessage(message);
        contact.setStatut("new");
        contact.setCreatedAt(LocalDateTime.now().minusDays(1));
        return contact;
    }

    private void seedDemandesEssai() {
        if (demandeEssaiRepository.count() > 0) return;
        demandeEssaiRepository.saveAll(List.of(
                demandeEssai("Fatoumata Keïta", "+223 00 000 003", "fatoumata@example.test", "Toyota Land Cruiser", 3, "DÉMO — Disponible en matinée."),
                demandeEssai("Boubacar Traoré", "+223 00 000 004", "boubacar@example.test", "Hyundai Tucson", 5, "DÉMO — Souhaite comparer les options de financement.")
        ));
    }

    private DemandeEssai demandeEssai(String client, String telephone, String email, String vehicule, int jours, String message) {
        DemandeEssai demande = new DemandeEssai();
        demande.setClient(client);
        demande.setTelephone(telephone);
        demande.setEmail(email);
        demande.setVehicule(vehicule);
        demande.setDateEssai(LocalDate.now().plusDays(jours).toString());
        demande.setMessage(message);
        demande.setStatut("en_attente");
        demande.setCreatedAt(LocalDateTime.now().minusHours(3));
        return demande;
    }

    private void seedDemandesLocation() {
        if (demandeLocationRepository.count() > 0) return;
        demandeLocationRepository.saveAll(List.of(
                demandeLocation("Oumar Sangaré", "+223 00 000 005", "oumar@example.test", "Mercedes-Benz Classe E", 2, 4, "en_attente"),
                demandeLocation("Nana Maïga", "+223 00 000 006", "nana@example.test", "Toyota Coaster", 8, 10, "validee")
        ));
    }

    private DemandeLocation demandeLocation(String client, String telephone, String email, String vehicule,
                                             int debutDans, int finDans, String statut) {
        DemandeLocation demande = new DemandeLocation();
        demande.setClient(client);
        demande.setTelephone(telephone);
        demande.setEmail(email);
        demande.setVehicule(vehicule);
        demande.setDateDebut(LocalDate.now().plusDays(debutDans).toString());
        demande.setDateFin(LocalDate.now().plusDays(finDans).toString());
        demande.setJours(finDans - debutDans);
        demande.setMessage("DÉMO — Demande de location à Samé, Bamako.");
        demande.setStatut(statut);
        demande.setCreatedAt(LocalDateTime.now().minusHours(2));
        return demande;
    }

    private void seedDevisTransit() {
        if (devisTransitRepository.count() > 0) return;
        devisTransitRepository.saveAll(List.of(
                devis("Seydou Diarra", "+223 00 000 007", "seydou@example.test", "Toyota Land Cruiser 2023", "france", "DÉMO — Demande de devis pour l'importation et le dédouanement."),
                devis("Kadiatou Dembélé", "+223 00 000 008", "kadiatou@example.test", "BMW X5 2021", "usa", "DÉMO — Souhaite connaître le délai de livraison estimé.")
        ));
    }

    private DevisTransit devis(String nom, String telephone, String email, String vehicule, String pays, String message) {
        DevisTransit devis = new DevisTransit();
        devis.setNom(nom);
        devis.setTelephone(telephone);
        devis.setEmail(email);
        devis.setVehicule(vehicule);
        devis.setPays(pays);
        devis.setMessage(message);
        devis.setStatut("new");
        devis.setCreatedAt(LocalDateTime.now().minusDays(2));
        return devis;
    }

    private void seedSinistres() {
        if (sinistreRepository.count() > 0) return;
        sinistreRepository.saveAll(List.of(
                sinistre("Adama Touré", "+223 00 000 009", "Mercedes-Benz Classe E", "DEMO-0001", 1, "mineure", "DÉMO — Rayure légère signalée sur la portière arrière."),
                sinistre("Binta Konaté", "+223 00 000 010", "Toyota Coaster", "DEMO-0002", 2, "majeure", "DÉMO — Incident signalé après un trajet, véhicule immobilisé pour contrôle.")
        ));
    }

    private Sinistre sinistre(String client, String telephone, String vehicule, String immatriculation,
                              int jours, String gravite, String description) {
        Sinistre sinistre = new Sinistre();
        sinistre.setClient(client);
        sinistre.setTelephone(telephone);
        sinistre.setVehicule(vehicule);
        sinistre.setImmatriculation(immatriculation);
        sinistre.setDateIncident(LocalDate.now().minusDays(jours).toString());
        sinistre.setDescription(description);
        sinistre.setGravite(gravite);
        sinistre.setStatut(jours == 1 ? "recue" : "en_examen");
        sinistre.setDecision(jours == 1 ? "DÉMO — Dossier reçu, en attente de vérification." : "DÉMO — Inspection technique en cours.");
        sinistre.setCreatedAt(LocalDateTime.now().minusDays(jours));
        return sinistre;
    }

    private void seedParametresSite() throws JsonProcessingException {
        seedParametre("theme", theme());
        seedParametre("accueil", accueil());
        seedParametre("entreprise", entreprise());
        seedParametre("services", services());
        seedParametre("entetes", entetes());
        seedParametre("temoignages", temoignages());
        seedParametre("engagements", engagements());
        seedParametre("domaines", domaines());
        seedParametre("pages", Map.of("vente", true, "location", true, "transit", true, "services", true, "mes-demandes", true));
        seedParametre("pages-libres", List.of(pageLibre()));
        seedParametre("pages-contenu", contenusPagesFixes());
        migrerPageExpertiseDemo();
    }

    private void migrerPageExpertiseDemo() throws JsonProcessingException {
        String cleMigration = "demo-migration-pages-services-v1";
        if (parametreSiteRepository.existsById(cleMigration)) return;

        ParametreSite parametreServices = parametreSiteRepository.findById("services").orElse(null);
        if (parametreServices != null) {
            JsonNode valeur;
            try {
                valeur = objectMapper.readTree(parametreServices.getValeur());
            } catch (JsonProcessingException exception) {
                LOG.warn("Impossible de migrer les pages de service démo : le paramètre est invalide.", exception);
                return;
            }
            if (valeur instanceof ArrayNode services) {
                boolean modifie = false;
                for (JsonNode service : services) {
                    if (service instanceof ObjectNode objet
                            && "Expertise automobile".equals(objet.path("titre").asText())
                            && objet.path("creerPage").asBoolean()) {
                        objet.put("creerPage", false);
                        modifie = true;
                    }
                }
                if (modifie) {
                    parametreServices.setValeur(objectMapper.writeValueAsString(services));
                    parametreSiteRepository.save(parametreServices);
                    LOG.info("Page de service démo « Expertise automobile » désactivée.");
                }
            }
        }
        seedParametre(cleMigration, true);
    }

    private Map<String, Object> theme() {
        return Map.of(
                "color", "ocean",
                "typography", "technical",
                "layout", "spacious",
                "siteLayout", "atelier",
                "navbarStyle", "atelier",
                "footerStyle", "atelier",
                "modalStyle", "atelier",
                "radius", "rounded"
        );
    }

    private Map<String, Object> accueil() {
        List<Map<String, String>> galerie = List.of(
                media("demo-land-cruiser", "/images/vehicules/toyota-land-cruiser.jpg"),
                media("demo-mercedes-classe-e", "/images/vehicules/mercedes-classe-e.jpg"),
                media("demo-bmw-x5", "/images/vehicules/bmw-x5.jpg")
        );
        return Map.of(
                "type", "image",
                "source", galerie.get(0).get("source"),
                "galerieAtelier", galerie,
                "fondIntegralAtelier", true
        );
    }

    private Map<String, String> media(String id, String source) {
        return Map.of("id", id, "type", "image", "source", source);
    }

    private void seedParametre(String cle, Object valeur) throws JsonProcessingException {
        if (!parametreSiteRepository.existsById(cle)) {
            parametreSiteRepository.save(new ParametreSite(cle, objectMapper.writeValueAsString(valeur)));
        }
    }

    private Map<String, Object> entreprise() {
        return Map.ofEntries(
                Map.entry("nom", "AbcMotors"),
                Map.entry("nomLong", "AbcMotors — votre partenaire automobile"),
                Map.entry("baseline", "Vente, location et transit automobile"),
                Map.entry("slogan", "La route de vos projets commence ici."),
                Map.entry("anciennete", "Depuis 2015"),
                Map.entry("titrePage", "AbcMotors à Bamako"),
                Map.entry("descriptionPage", "DÉMO — Découvrez les véhicules, la location et les services automobiles d'AbcMotors à Samé, Bamako."),
                Map.entry("telephoneFixe", "+223 72029272"),
                Map.entry("telephoneMobile", "+223 72029272"),
                Map.entry("whatsapp", "22372029272"),
                Map.entry("email", "contact@abcmotors.example"),
                Map.entry("adresseRue", "Samé"),
                Map.entry("adresseVille", "Bamako"),
                Map.entry("adressePays", "Mali"),
                Map.entry("horaires", List.of(
                        Map.of("jour", "Lundi — Vendredi", "heures", "08:00 — 18:00"),
                        Map.of("jour", "Samedi", "heures", "09:00 — 15:00"),
                        Map.of("jour", "Dimanche", "heures", "Fermé")
                )),
                Map.entry("statistiques", List.of(
                        Map.of("id", 1, "chiffre", "10+", "label", "Années d'expérience — démo"),
                        Map.of("id", 2, "chiffre", "1200+", "label", "Véhicules accompagnés — démo"),
                        Map.of("id", 3, "chiffre", "4.8/5", "label", "Satisfaction — démo"),
                        Map.of("id", 4, "chiffre", "3", "label", "Services automobiles")
                ))
        );
    }

    private List<Map<String, Object>> services() {
        return List.of(
                service(1, "Vente de véhicules", "Des véhicules inspectés et prêts à prendre la route.", "directions_car", "bg-brand-red", "/vente", "Choisir un véhicule en toute confiance", "/images/vehicules/toyota-land-cruiser.jpg", 1, false),
                service(2, "Location de véhicules", "Une flotte confortable pour vos déplacements et événements.", "car_rental", "bg-brand-blue", "/location", "Une location simple et transparente", "/images/vehicules/mercedes-classe-e.jpg", 2, false),
                service(3, "Transit automobile", "Accompagnement à l'achat, au transport et aux formalités d'importation.", "local_shipping", "bg-brand-dark", "/transit", "Votre projet d'importation accompagné", "/images/vehicules/audi-a6.jpg", 3, false),
                service(4, "Entretien et révision", "Des contrôles et conseils pour garder votre véhicule en bon état.", "build", "bg-brand-red", "/services", "Un véhicule suivi avec attention", "/images/vehicules/hyundai-tucson.jpg", 4, true),
                service(5, "Expertise automobile", "Une inspection claire avant l'achat ou la mise en vente.", "verified", "bg-brand-blue", "/services", "Décider avec les bonnes informations", "/images/vehicules/bmw-x5.jpg", 5, false),
                service(6, "Accompagnement administratif", "Des conseils pour préparer les documents de votre dossier.", "description", "bg-brand-dark", "/contact", "Un dossier prêt, sans mauvaise surprise", "/images/vehicules/ford-ranger.jpg", 6, false)
        );
    }

    private Map<String, Object> service(int id, String titre, String description, String icone, String couleur,
                                        String lien, String sectionTitre, String image, int ordre, boolean creerPage) {
        return Map.ofEntries(
                Map.entry("id", id),
                Map.entry("titre", titre),
                Map.entry("description", "DÉMO — " + description),
                Map.entry("descriptionDetaillee", "DÉMO — " + description + " L'équipe AbcMotors vous présente les étapes, les options disponibles et les points à vérifier avant de vous engager."),
                Map.entry("icone", icone),
                Map.entry("couleur", couleur),
                Map.entry("lien", lien),
                Map.entry("hasLink", true),
                Map.entry("creerPage", creerPage),
                Map.entry("pageLayout", "standard"),
                Map.entry("detailPosition", "before"),
                Map.entry("ordre", ordre),
                Map.entry("pageSections", List.of(
                        Map.of("id", "intro-" + id, "type", "text", "title", sectionTitre, "text", "DÉMO — Notre équipe vous accompagne à chaque étape et répond à vos questions avant de confirmer votre choix.", "alignment", "left", "visible", true),
                        Map.of("id", "image-" + id, "type", "image", "title", "Un exemple de notre sélection", "text", "Illustration fictive — contactez AbcMotors pour connaître les disponibilités réelles.", "imageUrl", image, "imageAlt", "Véhicule de démonstration", "imagePosition", "right", "visible", true),
                        Map.of("id", "avantages-" + id, "type", "list", "title", "Les points importants", "items", List.of("Conseil personnalisé", "Informations détaillées", "Suivi par l'équipe AbcMotors"), "columns", 3, "visible", true),
                        Map.of("id", "contact-" + id, "type", "cta", "title", "Parlons de votre projet", "text", "Notre équipe est disponible à Samé, Bamako.", "buttonLabel", "Nous contacter", "href", "/contact", "visible", true)
                ))
        );
    }

    private Map<String, Object> entetes() {
        return Map.of(
                "vente", Map.of("surtitre", "Le parc AbcMotors", "titre", "Nos véhicules à la vente", "chapeau", "DÉMO — Des annonces détaillées, des photos et des filtres pour comparer les véhicules."),
                "location", Map.of("surtitre", "Location", "titre", "Votre prochaine route commence ici", "chapeau", "DÉMO — Choisissez un véhicule et envoyez une demande de location."),
                "transit", Map.of("surtitre", "Transit automobile", "titre", "Importez avec un accompagnement clair", "chapeau", "DÉMO — Présentez votre projet et recevez un devis fictif."),
                "services", Map.of("surtitre", "Nos services", "titre", "Les services AbcMotors", "chapeau", "DÉMO — Découvrez les activités et leurs pages de présentation."),
                "contact", Map.of("surtitre", "Contact", "titre", "Parlons de votre projet automobile", "chapeau", "DÉMO — Contactez notre équipe à Samé, Bamako."),
                "mes-demandes", Map.of("surtitre", "Suivi", "titre", "Vos demandes", "chapeau", "DÉMO — Retrouvez les demandes associées à cet appareil.")
        );
    }

    private List<Map<String, Object>> temoignages() {
        return List.of(
                Map.of("id", 1, "nom", "Mariam Traoré", "initiales", "MT", "message", "DÉMO — Un accompagnement rassurant et une remise du véhicule sans surprise."),
                Map.of("id", 2, "nom", "Ibrahim Coulibaly", "initiales", "IC", "message", "DÉMO — Les informations étaient claires et l'équipe a pris le temps de répondre."),
                Map.of("id", 3, "nom", "Aïssata Diallo", "initiales", "AD", "message", "DÉMO — Une expérience agréable du premier contact à la livraison.")
        );
    }

    private List<Map<String, Object>> engagements() {
        return List.of(
                Map.of("id", 1, "titre", "Véhicules inspectés", "description", "DÉMO — Les annonces sont présentées avec des informations détaillées.", "icone", "fact_check"),
                Map.of("id", 2, "titre", "Conseil transparent", "description", "DÉMO — L'équipe explique les options et répond aux questions.", "icone", "support_agent"),
                Map.of("id", 3, "titre", "Suivi personnalisé", "description", "DÉMO — Un interlocuteur accompagne chaque demande.", "icone", "handshake"),
                Map.of("id", 4, "titre", "Présence à Bamako", "description", "DÉMO — Retrouvez AbcMotors à Samé, Bamako.", "icone", "location_on")
        );
    }

    private List<Map<String, Object>> domaines() {
        return List.of(
                Map.of("id", 1, "titre", "Vente", "description", "DÉMO — Véhicules neufs et d'occasion.", "icone", "directions_car", "lien", "/vente"),
                Map.of("id", 2, "titre", "Location", "description", "DÉMO — Solutions de déplacement à la journée.", "icone", "car_rental", "lien", "/location"),
                Map.of("id", 3, "titre", "Transit", "description", "DÉMO — Importation et formalités automobiles.", "icone", "local_shipping", "lien", "/transit"),
                Map.of("id", 4, "titre", "Expertise", "description", "DÉMO — Conseils et inspection avant achat.", "icone", "verified", "lien", "/services")
        );
    }

    private Map<String, Object> pageLibre() {
        return Map.ofEntries(
                Map.entry("id", "demo-conseils-achat"),
                Map.entry("slug", "conseils-achat"),
                Map.entry("titre", "Conseils pour choisir votre véhicule"),
                Map.entry("surtitre", "Guide AbcMotors"),
                Map.entry("chapeau", "DÉMO — Quelques repères pour préparer votre visite et comparer les annonces."),
                Map.entry("imageUrl", "/images/vehicules/toyota-land-cruiser.jpg"),
                Map.entry("publiee", true),
                Map.entry("afficherDansMenu", true),
                Map.entry("pageLayout", "standard"),
                Map.entry("sections", List.of(
                        Map.of("id", "guide-intro", "type", "text", "title", "Avant votre visite", "text", "DÉMO — Notez vos besoins, votre budget et les trajets habituels afin de comparer les véhicules sur les mêmes critères.", "alignment", "left", "visible", true),
                        Map.of("id", "guide-liste", "type", "list", "title", "À vérifier", "items", List.of("Historique et documents", "État général et essai", "Consommation et entretien"), "columns", 1, "visible", true),
                        Map.of("id", "guide-cta", "type", "cta", "title", "Besoin d'un conseil ?", "text", "Contactez AbcMotors pour préparer votre visite.", "buttonLabel", "Contacter l'équipe", "href", "/contact", "visible", true)
                ))
        );
    }

    private Map<String, Object> contenusPagesFixes() {
        return Map.ofEntries(
                Map.entry("accueil", contenu("home", "Bienvenue chez AbcMotors", "DÉMO — Retrouvez nos annonces, nos services et nos coordonnées à Samé.")),
                Map.entry("vente", contenu("vente", "Préparer votre achat", "DÉMO — Comparez le prix, le kilométrage, la motorisation et les équipements.")),
                Map.entry("location", contenu("location", "Préparer votre location", "DÉMO — Précisez vos dates et le véhicule souhaité dans le formulaire.")),
                Map.entry("transit", contenu("transit", "Votre projet d'importation", "DÉMO — Indiquez le pays d'origine et le modèle recherché pour recevoir un devis.")),
                Map.entry("services", contenu("services", "L'accompagnement AbcMotors", "DÉMO — Découvrez les prestations proposées et les informations de chaque page.")),
                Map.entry("contact", contenu("contact", "Nous trouver à Samé", "DÉMO — AbcMotors vous accueille à Bamako sur rendez-vous.")),
                Map.entry("mes-demandes", contenu("suivi", "Suivre une demande", "DÉMO — Les formulaires d'essai, de location et de sinistre alimentent l'espace admin.")),
                Map.entry("vehicule", contenu("fiche", "Une fiche véhicule détaillée", "DÉMO — Consultez les photos, caractéristiques, prix et informations de disponibilité."))
        );
    }

    private Map<String, Object> contenu(String id, String titre, String texte) {
        return Map.of(
                "position", "after",
                "layout", "standard",
                "afficherContenuNatif", true,
                "sections", List.of(Map.of("id", id, "type", "text", "title", titre, "text", texte, "alignment", "left", "visible", true))
        );
    }
}