using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace erp_univ_back.Migrations
{
    /// <inheritdoc />
    public partial class InitialeCreation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "cycles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Nom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Ordre = table.Column<int>(type: "integer", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_cycles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "etablissements",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Nom = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Adresse = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    CodePostal = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    Ville = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Pays = table.Column<string>(type: "text", nullable: false),
                    Telephone = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Email = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    SiteWeb = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    Logo = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    Sigle = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    Description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    Code = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Statut = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_etablissements", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AnneeAcademiques",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Libelle = table.Column<string>(type: "character varying(15)", maxLength: 15, nullable: false),
                    DateDebut = table.Column<DateOnly>(type: "date", nullable: false),
                    DateFin = table.Column<DateOnly>(type: "date", nullable: false),
                    EstActive = table.Column<bool>(type: "boolean", nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AnneeAcademiques", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AnneeAcademiques_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "etudiants",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Matricule = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    Nom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Prenom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    DateNaissance = table.Column<DateOnly>(type: "date", nullable: false),
                    LieuNaissance = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    NumeroCin = table.Column<string>(type: "character varying(17)", maxLength: 17, nullable: true),
                    NumeroTelephone = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Email = table.Column<string>(type: "text", nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_etudiants", x => x.Id);
                    table.ForeignKey(
                        name: "FK_etudiants_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "filieres",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Nom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "character varying(250)", maxLength: 250, nullable: true),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_filieres", x => x.Id);
                    table.ForeignKey(
                        name: "FK_filieres_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "niveaux",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Nom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Ordre = table.Column<int>(type: "integer", nullable: false),
                    CycleId = table.Column<Guid>(type: "uuid", nullable: true),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_niveaux", x => x.Id);
                    table.ForeignKey(
                        name: "FK_niveaux_cycles_CycleId",
                        column: x => x.CycleId,
                        principalTable: "cycles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_niveaux_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "parents",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Nom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Prenom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    NumeroTelphone = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Profession = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "text", nullable: true),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_parents", x => x.Id);
                    table.ForeignKey(
                        name: "FK_parents_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "professeurs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Matricule = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    Nom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Prenom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    NumeroTelephone = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Email = table.Column<string>(type: "text", nullable: true),
                    NumeroCin = table.Column<string>(type: "character varying(17)", maxLength: 17, nullable: false),
                    DateNaissance = table.Column<DateOnly>(type: "date", nullable: false),
                    LieuNaissance = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_professeurs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_professeurs_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "filiere_niveaux",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    FiliereId = table.Column<Guid>(type: "uuid", nullable: false),
                    NiveauId = table.Column<Guid>(type: "uuid", nullable: false),
                    LibelleAffiche = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: true),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_filiere_niveaux", x => x.Id);
                    table.ForeignKey(
                        name: "FK_filiere_niveaux_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_filiere_niveaux_filieres_FiliereId",
                        column: x => x.FiliereId,
                        principalTable: "filieres",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_filiere_niveaux_niveaux_NiveauId",
                        column: x => x.NiveauId,
                        principalTable: "niveaux",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "frais_catalogue",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    AnneeAcademiqueId = table.Column<Guid>(type: "uuid", nullable: false),
                    CycleId = table.Column<Guid>(type: "uuid", nullable: true),
                    FiliereId = table.Column<Guid>(type: "uuid", nullable: true),
                    NiveauId = table.Column<Guid>(type: "uuid", nullable: true),
                    Categorie = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Libelle = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    MontantTotal = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                    MoyensPaiementAutorises = table.Column<int>(type: "integer", nullable: false),
                    EstObligatoirePourDossier = table.Column<bool>(type: "boolean", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_frais_catalogue", x => x.Id);
                    table.ForeignKey(
                        name: "FK_frais_catalogue_AnneeAcademiques_AnneeAcademiqueId",
                        column: x => x.AnneeAcademiqueId,
                        principalTable: "AnneeAcademiques",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_frais_catalogue_cycles_CycleId",
                        column: x => x.CycleId,
                        principalTable: "cycles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_frais_catalogue_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_frais_catalogue_filieres_FiliereId",
                        column: x => x.FiliereId,
                        principalTable: "filieres",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_frais_catalogue_niveaux_NiveauId",
                        column: x => x.NiveauId,
                        principalTable: "niveaux",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "etudiant_parent",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Role = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    ParentId = table.Column<Guid>(type: "uuid", nullable: false),
                    EtudiantId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_etudiant_parent", x => x.Id);
                    table.ForeignKey(
                        name: "FK_etudiant_parent_etudiants_EtudiantId",
                        column: x => x.EtudiantId,
                        principalTable: "etudiants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_etudiant_parent_parents_ParentId",
                        column: x => x.ParentId,
                        principalTable: "parents",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "inscriptions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EtudiantId = table.Column<Guid>(type: "uuid", nullable: false),
                    FiliereNiveauId = table.Column<Guid>(type: "uuid", nullable: false),
                    AnneeAcademiqueId = table.Column<Guid>(type: "uuid", nullable: false),
                    TypeInscription = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Statut = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_inscriptions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_inscriptions_AnneeAcademiques_AnneeAcademiqueId",
                        column: x => x.AnneeAcademiqueId,
                        principalTable: "AnneeAcademiques",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_inscriptions_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_inscriptions_etudiants_EtudiantId",
                        column: x => x.EtudiantId,
                        principalTable: "etudiants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_inscriptions_filiere_niveaux_FiliereNiveauId",
                        column: x => x.FiliereNiveauId,
                        principalTable: "filiere_niveaux",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "unites_enseignement",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Nom = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    Credit = table.Column<int>(type: "integer", nullable: false),
                    Semestre = table.Column<int>(type: "integer", nullable: false),
                    FiliereNiveauId = table.Column<Guid>(type: "uuid", nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_unites_enseignement", x => x.Id);
                    table.ForeignKey(
                        name: "FK_unites_enseignement_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_unites_enseignement_filiere_niveaux_FiliereNiveauId",
                        column: x => x.FiliereNiveauId,
                        principalTable: "filiere_niveaux",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "plans_paiement",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    FraisCatalogueId = table.Column<Guid>(type: "uuid", nullable: false),
                    Nom = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    NombreTranches = table.Column<int>(type: "integer", nullable: false),
                    EstActif = table.Column<bool>(type: "boolean", nullable: false, defaultValue: true),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_plans_paiement", x => x.Id);
                    table.ForeignKey(
                        name: "FK_plans_paiement_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_plans_paiement_frais_catalogue_FraisCatalogueId",
                        column: x => x.FraisCatalogueId,
                        principalTable: "frais_catalogue",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "echeances_etudiant",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    InscriptionId = table.Column<Guid>(type: "uuid", nullable: false),
                    FraisCatalogueId = table.Column<Guid>(type: "uuid", nullable: false),
                    NumeroOrdre = table.Column<int>(type: "integer", nullable: false),
                    Libelle = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    MontantAttendu = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                    MontantDejaPaye = table.Column<decimal>(type: "numeric(18,2)", nullable: false, defaultValue: 0m),
                    DateLimite = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ExigePourValiderInscription = table.Column<bool>(type: "boolean", nullable: false),
                    Statut = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_echeances_etudiant", x => x.Id);
                    table.ForeignKey(
                        name: "FK_echeances_etudiant_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_echeances_etudiant_frais_catalogue_FraisCatalogueId",
                        column: x => x.FraisCatalogueId,
                        principalTable: "frais_catalogue",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_echeances_etudiant_inscriptions_InscriptionId",
                        column: x => x.InscriptionId,
                        principalTable: "inscriptions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "transactions_paiement",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    InscriptionId = table.Column<Guid>(type: "uuid", nullable: false),
                    EtudiantId = table.Column<Guid>(type: "uuid", nullable: false),
                    Montant = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                    MoyenPaiement = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    NomBanque = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    ReferenceExterne = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    DateOperationDeclaree = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    PreuveImageUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    DonneesExtraitesIaJson = table.Column<string>(type: "text", nullable: true),
                    StatutValidation = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    VerifieParUtilisateurId = table.Column<Guid>(type: "uuid", nullable: true),
                    DateValidation = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    MotifRejet = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_transactions_paiement", x => x.Id);
                    table.ForeignKey(
                        name: "FK_transactions_paiement_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_transactions_paiement_etudiants_EtudiantId",
                        column: x => x.EtudiantId,
                        principalTable: "etudiants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_transactions_paiement_inscriptions_InscriptionId",
                        column: x => x.InscriptionId,
                        principalTable: "inscriptions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Matieres",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Nom = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    Code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Coefficient = table.Column<int>(type: "integer", nullable: false),
                    UniteEnseignementId = table.Column<Guid>(type: "uuid", nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Matieres", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Matieres_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Matieres_unites_enseignement_UniteEnseignementId",
                        column: x => x.UniteEnseignementId,
                        principalTable: "unites_enseignement",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "modeles_tranches",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    PlanPaiementId = table.Column<Guid>(type: "uuid", nullable: false),
                    NumeroOrdre = table.Column<int>(type: "integer", nullable: false),
                    Libelle = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    Montant = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                    DateLimite = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ExigePourValiderInscription = table.Column<bool>(type: "boolean", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_modeles_tranches", x => x.Id);
                    table.ForeignKey(
                        name: "FK_modeles_tranches_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_modeles_tranches_plans_paiement_PlanPaiementId",
                        column: x => x.PlanPaiementId,
                        principalTable: "plans_paiement",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "evaluations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Titre = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: true),
                    TypeEvaluation = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Session = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    DateEvaluation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Bareme = table.Column<decimal>(type: "numeric(5,2)", nullable: false, defaultValue: 20.00m),
                    Poids = table.Column<decimal>(type: "numeric(5,2)", nullable: false, defaultValue: 1.00m),
                    EstVerrouillee = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    DateVerrouillage = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    MatiereId = table.Column<Guid>(type: "uuid", nullable: false),
                    FiliereNiveauId = table.Column<Guid>(type: "uuid", nullable: false),
                    AnneeAcademiqueId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProfesseurId = table.Column<Guid>(type: "uuid", nullable: true),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_evaluations", x => x.Id);
                    table.ForeignKey(
                        name: "FK_evaluations_AnneeAcademiques_AnneeAcademiqueId",
                        column: x => x.AnneeAcademiqueId,
                        principalTable: "AnneeAcademiques",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_evaluations_Matieres_MatiereId",
                        column: x => x.MatiereId,
                        principalTable: "Matieres",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_evaluations_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_evaluations_filiere_niveaux_FiliereNiveauId",
                        column: x => x.FiliereNiveauId,
                        principalTable: "filiere_niveaux",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_evaluations_professeurs_ProfesseurId",
                        column: x => x.ProfesseurId,
                        principalTable: "professeurs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "notes",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EvaluationId = table.Column<Guid>(type: "uuid", nullable: false),
                    InscriptionId = table.Column<Guid>(type: "uuid", nullable: false),
                    EtudiantId = table.Column<Guid>(type: "uuid", nullable: false),
                    Valeur = table.Column<decimal>(type: "numeric(5,2)", nullable: true),
                    EstAbsent = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    Commentaire = table.Column<string>(type: "character varying(250)", maxLength: 250, nullable: true),
                    EtablissementId = table.Column<Guid>(type: "uuid", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DateModification = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_notes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_notes_etablissements_EtablissementId",
                        column: x => x.EtablissementId,
                        principalTable: "etablissements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_notes_etudiants_EtudiantId",
                        column: x => x.EtudiantId,
                        principalTable: "etudiants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_notes_evaluations_EvaluationId",
                        column: x => x.EvaluationId,
                        principalTable: "evaluations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_notes_inscriptions_InscriptionId",
                        column: x => x.InscriptionId,
                        principalTable: "inscriptions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "cycles",
                columns: new[] { "Id", "Code", "DateCreation", "DateModification", "Nom", "Ordre" },
                values: new object[,]
                {
                    { new Guid("11111111-1111-1111-1111-111111111111"), "LICENCE", new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Licence", 1 },
                    { new Guid("22222222-2222-2222-2222-222222222222"), "MASTER", new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Master", 2 },
                    { new Guid("33333333-3333-3333-3333-333333333333"), "DOCTORAT", new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Doctorat", 3 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_AnneeAcademiques_EtablissementId_Libelle",
                table: "AnneeAcademiques",
                columns: new[] { "EtablissementId", "Libelle" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_cycles_Code",
                table: "cycles",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_echeances_etudiant_EtablissementId",
                table: "echeances_etudiant",
                column: "EtablissementId");

            migrationBuilder.CreateIndex(
                name: "IX_echeances_etudiant_FraisCatalogueId",
                table: "echeances_etudiant",
                column: "FraisCatalogueId");

            migrationBuilder.CreateIndex(
                name: "IX_echeances_etudiant_InscriptionId",
                table: "echeances_etudiant",
                column: "InscriptionId");

            migrationBuilder.CreateIndex(
                name: "IX_etablissements_Code",
                table: "etablissements",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_etablissements_Sigle",
                table: "etablissements",
                column: "Sigle",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_etudiant_parent_EtudiantId_ParentId",
                table: "etudiant_parent",
                columns: new[] { "EtudiantId", "ParentId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_etudiant_parent_ParentId",
                table: "etudiant_parent",
                column: "ParentId");

            migrationBuilder.CreateIndex(
                name: "IX_etudiants_EtablissementId_Matricule",
                table: "etudiants",
                columns: new[] { "EtablissementId", "Matricule" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_etudiants_EtablissementId_NumeroCin",
                table: "etudiants",
                columns: new[] { "EtablissementId", "NumeroCin" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_etudiants_EtablissementId_NumeroTelephone",
                table: "etudiants",
                columns: new[] { "EtablissementId", "NumeroTelephone" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_evaluations_AnneeAcademiqueId",
                table: "evaluations",
                column: "AnneeAcademiqueId");

            migrationBuilder.CreateIndex(
                name: "IX_evaluations_EtablissementId_MatiereId_FiliereNiveauId_Annee~",
                table: "evaluations",
                columns: new[] { "EtablissementId", "MatiereId", "FiliereNiveauId", "AnneeAcademiqueId" });

            migrationBuilder.CreateIndex(
                name: "IX_evaluations_FiliereNiveauId",
                table: "evaluations",
                column: "FiliereNiveauId");

            migrationBuilder.CreateIndex(
                name: "IX_evaluations_MatiereId",
                table: "evaluations",
                column: "MatiereId");

            migrationBuilder.CreateIndex(
                name: "IX_evaluations_ProfesseurId",
                table: "evaluations",
                column: "ProfesseurId");

            migrationBuilder.CreateIndex(
                name: "IX_filiere_niveaux_EtablissementId_FiliereId_NiveauId",
                table: "filiere_niveaux",
                columns: new[] { "EtablissementId", "FiliereId", "NiveauId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_filiere_niveaux_FiliereId",
                table: "filiere_niveaux",
                column: "FiliereId");

            migrationBuilder.CreateIndex(
                name: "IX_filiere_niveaux_NiveauId",
                table: "filiere_niveaux",
                column: "NiveauId");

            migrationBuilder.CreateIndex(
                name: "IX_filieres_EtablissementId_Code",
                table: "filieres",
                columns: new[] { "EtablissementId", "Code" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_frais_catalogue_AnneeAcademiqueId",
                table: "frais_catalogue",
                column: "AnneeAcademiqueId");

            migrationBuilder.CreateIndex(
                name: "IX_frais_catalogue_CycleId",
                table: "frais_catalogue",
                column: "CycleId");

            migrationBuilder.CreateIndex(
                name: "IX_frais_catalogue_EtablissementId",
                table: "frais_catalogue",
                column: "EtablissementId");

            migrationBuilder.CreateIndex(
                name: "IX_frais_catalogue_FiliereId",
                table: "frais_catalogue",
                column: "FiliereId");

            migrationBuilder.CreateIndex(
                name: "IX_frais_catalogue_NiveauId",
                table: "frais_catalogue",
                column: "NiveauId");

            migrationBuilder.CreateIndex(
                name: "IX_inscriptions_AnneeAcademiqueId",
                table: "inscriptions",
                column: "AnneeAcademiqueId");

            migrationBuilder.CreateIndex(
                name: "IX_inscriptions_EtablissementId_EtudiantId_FiliereNiveauId_Ann~",
                table: "inscriptions",
                columns: new[] { "EtablissementId", "EtudiantId", "FiliereNiveauId", "AnneeAcademiqueId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_inscriptions_EtudiantId",
                table: "inscriptions",
                column: "EtudiantId");

            migrationBuilder.CreateIndex(
                name: "IX_inscriptions_FiliereNiveauId",
                table: "inscriptions",
                column: "FiliereNiveauId");

            migrationBuilder.CreateIndex(
                name: "IX_Matieres_EtablissementId",
                table: "Matieres",
                column: "EtablissementId");

            migrationBuilder.CreateIndex(
                name: "IX_Matieres_UniteEnseignementId",
                table: "Matieres",
                column: "UniteEnseignementId");

            migrationBuilder.CreateIndex(
                name: "IX_modeles_tranches_EtablissementId",
                table: "modeles_tranches",
                column: "EtablissementId");

            migrationBuilder.CreateIndex(
                name: "IX_modeles_tranches_PlanPaiementId",
                table: "modeles_tranches",
                column: "PlanPaiementId");

            migrationBuilder.CreateIndex(
                name: "IX_niveaux_CycleId",
                table: "niveaux",
                column: "CycleId");

            migrationBuilder.CreateIndex(
                name: "IX_niveaux_EtablissementId_Code",
                table: "niveaux",
                columns: new[] { "EtablissementId", "Code" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_notes_EtablissementId_EvaluationId_EtudiantId",
                table: "notes",
                columns: new[] { "EtablissementId", "EvaluationId", "EtudiantId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_notes_EtudiantId",
                table: "notes",
                column: "EtudiantId");

            migrationBuilder.CreateIndex(
                name: "IX_notes_EvaluationId",
                table: "notes",
                column: "EvaluationId");

            migrationBuilder.CreateIndex(
                name: "IX_notes_InscriptionId",
                table: "notes",
                column: "InscriptionId");

            migrationBuilder.CreateIndex(
                name: "IX_parents_EtablissementId_NumeroTelphone",
                table: "parents",
                columns: new[] { "EtablissementId", "NumeroTelphone" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_plans_paiement_EtablissementId",
                table: "plans_paiement",
                column: "EtablissementId");

            migrationBuilder.CreateIndex(
                name: "IX_plans_paiement_FraisCatalogueId",
                table: "plans_paiement",
                column: "FraisCatalogueId");

            migrationBuilder.CreateIndex(
                name: "IX_professeurs_EtablissementId_Matricule",
                table: "professeurs",
                columns: new[] { "EtablissementId", "Matricule" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_professeurs_EtablissementId_NumeroCin",
                table: "professeurs",
                columns: new[] { "EtablissementId", "NumeroCin" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_professeurs_EtablissementId_NumeroTelephone",
                table: "professeurs",
                columns: new[] { "EtablissementId", "NumeroTelephone" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_transactions_paiement_EtablissementId_MoyenPaiement_NomBanq~",
                table: "transactions_paiement",
                columns: new[] { "EtablissementId", "MoyenPaiement", "NomBanque", "ReferenceExterne" },
                unique: true,
                filter: "\"ReferenceExterne\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_transactions_paiement_EtudiantId",
                table: "transactions_paiement",
                column: "EtudiantId");

            migrationBuilder.CreateIndex(
                name: "IX_transactions_paiement_InscriptionId",
                table: "transactions_paiement",
                column: "InscriptionId");

            migrationBuilder.CreateIndex(
                name: "IX_unites_enseignement_EtablissementId_Code",
                table: "unites_enseignement",
                columns: new[] { "EtablissementId", "Code" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_unites_enseignement_FiliereNiveauId",
                table: "unites_enseignement",
                column: "FiliereNiveauId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "echeances_etudiant");

            migrationBuilder.DropTable(
                name: "etudiant_parent");

            migrationBuilder.DropTable(
                name: "modeles_tranches");

            migrationBuilder.DropTable(
                name: "notes");

            migrationBuilder.DropTable(
                name: "transactions_paiement");

            migrationBuilder.DropTable(
                name: "parents");

            migrationBuilder.DropTable(
                name: "plans_paiement");

            migrationBuilder.DropTable(
                name: "evaluations");

            migrationBuilder.DropTable(
                name: "inscriptions");

            migrationBuilder.DropTable(
                name: "frais_catalogue");

            migrationBuilder.DropTable(
                name: "Matieres");

            migrationBuilder.DropTable(
                name: "professeurs");

            migrationBuilder.DropTable(
                name: "etudiants");

            migrationBuilder.DropTable(
                name: "AnneeAcademiques");

            migrationBuilder.DropTable(
                name: "unites_enseignement");

            migrationBuilder.DropTable(
                name: "filiere_niveaux");

            migrationBuilder.DropTable(
                name: "filieres");

            migrationBuilder.DropTable(
                name: "niveaux");

            migrationBuilder.DropTable(
                name: "cycles");

            migrationBuilder.DropTable(
                name: "etablissements");
        }
    }
}
