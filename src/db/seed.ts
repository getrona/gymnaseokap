import { db } from "./index";
import {
  departments,
  projects,
  projectNeeds,
  projectPhases,
  faqs,
  siteSettings,
} from "./schema";

async function seed() {
  console.log("🌱 Seeding database...");

  // ============================================================================
  // DEPARTMENTS (7 sports)
  // ============================================================================
  console.log("Creating departments...");

  const depts = await db
    .insert(departments)
    .values([
      {
        slug: "tennis",
        name: {
          fr: "Tennis",
          ht: "Tenis",
          en: "Tennis",
        },
        shortDescription: {
          fr: "Sport de raquette pour tous les âges et niveaux",
          ht: "Espò rakèt pou tout laj ak nivo",
          en: "Racquet sport for all ages and skill levels",
        },
        description: {
          fr: "[À COMPLÉTER] Description complète du tennis au gymnase.",
          ht: "[À KONPLETE] Deskripsyon konplè tenis nan jimnaz la.",
          en: "[TO COMPLETE] Full description of tennis at the gymnasium.",
        },
        category: "raquette",
        ageGroups: {
          fr: "Enfants (6-12 ans), Ados (13-17 ans), Adultes (18+)",
          ht: "Timoun (6-12 zan), Adolesan (13-17 zan), Granmoun (18+)",
          en: "Children (6-12 years), Teens (13-17 years), Adults (18+)",
        },
        colorAccent: "#F5B700",
        sortOrder: 1,
      },
      {
        slug: "basketball",
        name: {
          fr: "Basketball",
          ht: "Baskètbòl",
          en: "Basketball",
        },
        shortDescription: {
          fr: "Sport d'équipe dynamique et populaire",
          ht: "Espò ekip dinamik ak popilè",
          en: "Dynamic and popular team sport",
        },
        description: {
          fr: "[À COMPLÉTER] Description complète du basketball au gymnase.",
          ht: "[À KONPLETE] Deskripsyon konplè baskètbòl nan jimnaz la.",
          en: "[TO COMPLETE] Full description of basketball at the gymnasium.",
        },
        category: "ballon",
        ageGroups: {
          fr: "Jeunes (8-14 ans), Juniors (15-18 ans), Seniors (18+)",
          ht: "Jèn (8-14 zan), Jinyò (15-18 zan), Senyò (18+)",
          en: "Youth (8-14 years), Juniors (15-18 years), Seniors (18+)",
        },
        colorAccent: "#FF6B35",
        sortOrder: 2,
      },
      {
        slug: "volleyball",
        name: {
          fr: "Volleyball",
          ht: "Vòlèbòl",
          en: "Volleyball",
        },
        shortDescription: {
          fr: "Sport collectif technique et stratégique",
          ht: "Espò kolektif teknik ak estratejik",
          en: "Technical and strategic team sport",
        },
        description: {
          fr: "[À COMPLÉTER] Description complète du volleyball au gymnase.",
          ht: "[À KONPLETE] Deskripsyon konplè vòlèbòl nan jimnaz la.",
          en: "[TO COMPLETE] Full description of volleyball at the gymnasium.",
        },
        category: "ballon",
        ageGroups: {
          fr: "Cadets (10-14 ans), Juniors (15-18 ans), Seniors (18+)",
          ht: "Kadè (10-14 zan), Jinyò (15-18 zan), Senyò (18+)",
          en: "Cadets (10-14 years), Juniors (15-18 years), Seniors (18+)",
        },
        colorAccent: "#4ECDC4",
        sortOrder: 3,
      },
      {
        slug: "football",
        name: {
          fr: "Football",
          ht: "Foutbòl",
          en: "Football (Soccer)",
        },
        shortDescription: {
          fr: "Le sport roi, accessible à tous",
          ht: "Espò wa a, aksesib pou tout moun",
          en: "The world's game, accessible to all",
        },
        description: {
          fr: "[À COMPLÉTER] Description complète du football au gymnase.",
          ht: "[À KONPLETE] Deskripsyon konplè foutbòl nan jimnaz la.",
          en: "[TO COMPLETE] Full description of football at the gymnasium.",
        },
        category: "ballon",
        ageGroups: {
          fr: "Mini-foot (6-10 ans), Jeunes (11-15 ans), Adultes (16+)",
          ht: "Mini-fout (6-10 zan), Jèn (11-15 zan), Granmoun (16+)",
          en: "Mini-football (6-10 years), Youth (11-15 years), Adults (16+)",
        },
        colorAccent: "#95E1D3",
        sortOrder: 4,
      },
      {
        slug: "boxe",
        name: {
          fr: "Boxe",
          ht: "Bòks",
          en: "Boxing",
        },
        shortDescription: {
          fr: "Art noble de l'autodéfense et du dépassement de soi",
          ht: "La nòb pou defans tèt ou ak depase tèt ou",
          en: "Noble art of self-defense and self-improvement",
        },
        description: {
          fr: "[À COMPLÉTER] Description complète de la boxe au gymnase.",
          ht: "[À KONPLETE] Deskripsyon konplè bòks nan jimnaz la.",
          en: "[TO COMPLETE] Full description of boxing at the gymnasium.",
        },
        category: "combat",
        ageGroups: {
          fr: "Jeunes (12-15 ans), Juniors (16-18 ans), Adultes (18+)",
          ht: "Jèn (12-15 zan), Jinyò (16-18 zan), Granmoun (18+)",
          en: "Youth (12-15 years), Juniors (16-18 years), Adults (18+)",
        },
        colorAccent: "#D21034",
        sortOrder: 5,
      },
      {
        slug: "kickboxing",
        name: {
          fr: "Kickboxing",
          ht: "Kikbòks",
          en: "Kickboxing",
        },
        shortDescription: {
          fr: "Combinaison dynamique de boxe et d'arts martiaux",
          ht: "Konbinezon dinamik bòks ak la masyal",
          en: "Dynamic combination of boxing and martial arts",
        },
        description: {
          fr: "[À COMPLÉTER] Description complète du kickboxing au gymnase.",
          ht: "[À KONPLETE] Deskripsyon konplè kikbòks nan jimnaz la.",
          en: "[TO COMPLETE] Full description of kickboxing at the gymnasium.",
        },
        category: "combat",
        ageGroups: {
          fr: "Adolescents (13-17 ans), Adultes (18+)",
          ht: "Adolesan (13-17 zan), Granmoun (18+)",
          en: "Teenagers (13-17 years), Adults (18+)",
        },
        colorAccent: "#FF4757",
        sortOrder: 6,
      },
      {
        slug: "taekwondo",
        name: {
          fr: "Taekwondo",
          ht: "Taekwondo",
          en: "Taekwondo",
        },
        shortDescription: {
          fr: "Art martial coréen centré sur les coups de pied",
          ht: "La masyal koreyen konsantre sou kout pye",
          en: "Korean martial art focused on kicking techniques",
        },
        description: {
          fr: "[À COMPLÉTER] Description complète du taekwondo au gymnase.",
          ht: "[À KONPLETE] Deskripsyon konplè taekwondo nan jimnaz la.",
          en: "[TO COMPLETE] Full description of taekwondo at the gymnasium.",
        },
        category: "combat",
        ageGroups: {
          fr: "Enfants (5-11 ans), Cadets (12-14 ans), Juniors (15-17 ans), Adultes (18+)",
          ht: "Timoun (5-11 zan), Kadè (12-14 zan), Jinyò (15-17 zan), Granmoun (18+)",
          en: "Children (5-11 years), Cadets (12-14 years), Juniors (15-17 years), Adults (18+)",
        },
        colorAccent: "#00209F",
        sortOrder: 7,
      },
    ])
    .returning();

  console.log(`✓ Created ${depts.length} departments`);

  // ============================================================================
  // PROJET LUMIÈRE
  // ============================================================================
  console.log("Creating Projet Lumière...");

  const [projetLumiere] = await db
    .insert(projects)
    .values({
      slug: "projet-lumiere",
      title: {
        fr: "Projet Lumière",
        ht: "Pwojè Limyè",
        en: "Projet Lumière (Light Project)",
      },
      summary: {
        fr: "Installation d'un système d'éclairage LED complet alimenté par énergie solaire pour permettre l'utilisation du gymnase en soirée.",
        ht: "Enstalasyon yon sistèm limyè LED konplè alimante pa enèji solè pou pèmèt itilize jimnaz la nan aswè.",
        en: "Installation of a complete LED lighting system powered by solar energy to enable evening use of the gymnasium.",
      },
      body: {
        fr: "Le Gymnase du Champ de Mars n'a actuellement aucun système d'éclairage. Cela limite fortement son utilisation aux heures de jour et empêche la pratique sportive en soirée, période où la plupart des jeunes et adultes sont disponibles après l'école ou le travail.\n\n**Objectifs du projet :**\n- Installer des panneaux solaires pour une source d'énergie durable\n- Équiper le gymnase de projecteurs LED haute efficacité\n- Permettre l'utilisation du gymnase jusqu'à 21h\n- Réduire la dépendance au réseau électrique instable\n- Créer un modèle pour d'autres infrastructures communautaires\n\n**Impact attendu :**\n- Doubler le nombre d'heures d'utilisation du gymnase\n- Accueillir plus de 500 athlètes supplémentaires\n- Organiser des événements et compétitions en soirée\n- Renforcer la sécurité et l'attractivité du site",
        ht: "Jimnaz Chanmas pa gen okenn sistèm limyè kounye a. Sa limite anpil itilizasyon li nan lè lajounen epi anpeche pratik espò nan aswè, peryòd kote pifò jèn yo ak granmoun disponib apre lekòl oswa travay.\n\n**Objektif pwojè a :**\n- Enstale panno solè pou yon sous enèji dirab\n- Ekipe jimnaz la ak pwojektè LED wo efikasite\n- Pèmèt itilize jimnaz la jiska 9è nan aswè\n- Redui depandans sou rezo elektrik ki pa estab\n- Kreye yon modèl pou lòt enfrastrikti kominotè yo\n\n**Enpak espere :**\n- Doub kantite èdtan pou itilize jimnaz la\n- Resevwa plis pase 500 atlèt siplemantè\n- Òganize evènman ak konpetisyon nan aswè\n- Ranfòse sekirite ak atireman sit la",
        en: "The Gymnase du Champ de Mars currently has no lighting system. This severely limits its use to daylight hours and prevents sports practice in the evening, the time when most youth and adults are available after school or work.\n\n**Project objectives:**\n- Install solar panels for a sustainable energy source\n- Equip the gymnasium with high-efficiency LED floodlights\n- Enable use of the gymnasium until 9pm\n- Reduce dependence on the unstable electrical grid\n- Create a model for other community infrastructure\n\n**Expected impact:**\n- Double the number of gymnasium usage hours\n- Welcome over 500 additional athletes\n- Host evening events and competitions\n- Strengthen the safety and attractiveness of the site",
      },
      status: "fundraising",
      goalMinor: 0, // TBD - to be set by admin
      raisedMinor: 0,
      currency: "USD",
      isFeatured: true,
      sortOrder: 1,
    })
    .returning();

  console.log("✓ Created Projet Lumière");

  // ============================================================================
  // PROJECT NEEDS
  // ============================================================================
  console.log("Creating project needs...");

  await db.insert(projectNeeds).values([
    {
      projectId: projetLumiere.id,
      item: {
        fr: "Panneaux solaires (340W+)",
        ht: "Panno solè (340W+)",
        en: "Solar panels (340W+)",
      },
      quantityNeeded: 20,
      quantityPledged: 0,
      sortOrder: 1,
    },
    {
      projectId: projetLumiere.id,
      item: {
        fr: "Batteries lithium (200Ah+)",
        ht: "Batri lityòm (200Ah+)",
        en: "Lithium batteries (200Ah+)",
      },
      quantityNeeded: 8,
      quantityPledged: 0,
      sortOrder: 2,
    },
    {
      projectId: projetLumiere.id,
      item: {
        fr: "Onduleur/Régulateur solaire (10kW+)",
        ht: "Ondilè/Regilatè solè (10kW+)",
        en: "Solar inverter/Charge controller (10kW+)",
      },
      quantityNeeded: 2,
      quantityPledged: 0,
      sortOrder: 3,
    },
    {
      projectId: projetLumiere.id,
      item: {
        fr: "Projecteurs LED high-bay (200W)",
        ht: "Pwojektè LED high-bay (200W)",
        en: "High-bay LED floodlights (200W)",
      },
      quantityNeeded: 12,
      quantityPledged: 0,
      sortOrder: 4,
    },
    {
      projectId: projetLumiere.id,
      item: {
        fr: "Câblage et matériel d'installation",
        ht: "Kab ak materyèl enstalasyon",
        en: "Wiring and installation materials",
      },
      quantityNeeded: 1,
      quantityPledged: 0,
      sortOrder: 5,
    },
  ]);

  console.log("✓ Created 5 project needs");

  // ============================================================================
  // PROJECT PHASES
  // ============================================================================
  console.log("Creating project phases...");

  await db.insert(projectPhases).values([
    {
      projectId: projetLumiere.id,
      title: {
        fr: "Étude technique",
        ht: "Etid teknik",
        en: "Technical study",
      },
      description: {
        fr: "Évaluation des besoins énergétiques, dimensionnement du système, plans détaillés",
        ht: "Evalyasyon bezwen enèjetik yo, dimansyonman sistèm nan, plan detaye",
        en: "Energy needs assessment, system sizing, detailed plans",
      },
      status: "pending",
      sortOrder: 1,
    },
    {
      projectId: projetLumiere.id,
      title: {
        fr: "Collecte de fonds",
        ht: "Kolèkt lajan",
        en: "Fundraising",
      },
      description: {
        fr: "Levée de fonds via donations, partenariats et dons en nature",
        ht: "Leve lajan pa donasyon, patenarya ak don an nati",
        en: "Fundraising through donations, partnerships and in-kind contributions",
      },
      status: "in_progress",
      sortOrder: 2,
    },
    {
      projectId: projetLumiere.id,
      title: {
        fr: "Achat et logistique",
        ht: "Achte ak lojistik",
        en: "Procurement and logistics",
      },
      description: {
        fr: "Commande des équipements, transport, dédouanement",
        ht: "Kòmand ekipman yo, transpò, dedwanman",
        en: "Equipment ordering, transport, customs clearance",
      },
      status: "pending",
      sortOrder: 3,
    },
    {
      projectId: projetLumiere.id,
      title: {
        fr: "Installation",
        ht: "Enstalasyon",
        en: "Installation",
      },
      description: {
        fr: "Installation des panneaux, batteries, onduleurs et projecteurs par des techniciens qualifiés",
        ht: "Enstalasyon panno yo, batri yo, ondilè yo ak pwojektè yo pa teknisyen kalifye",
        en: "Installation of panels, batteries, inverters and floodlights by qualified technicians",
      },
      status: "pending",
      sortOrder: 4,
    },
    {
      projectId: projetLumiere.id,
      title: {
        fr: "Inauguration",
        ht: "Enogire",
        en: "Inauguration",
      },
      description: {
        fr: "Cérémonie d'inauguration avec la communauté, les partenaires et les athlètes",
        ht: "Seremoni enogire ak kominote a, patnè yo ak atlèt yo",
        en: "Inauguration ceremony with the community, partners and athletes",
      },
      status: "pending",
      sortOrder: 5,
    },
  ]);

  console.log("✓ Created 5 project phases");

  // ============================================================================
  // FAQs
  // ============================================================================
  console.log("Creating FAQs...");

  await db.insert(faqs).values([
    {
      question: {
        fr: "Comment puis-je inscrire mon enfant dans un sport ?",
        ht: "Kijan mwen ka enskri pitit mwen nan yon espò ?",
        en: "How can I enroll my child in a sport?",
      },
      answer: {
        fr: "Contactez directement le responsable du département sportif qui vous intéresse. Les coordonnées sont disponibles sur la page de chaque sport. Les inscriptions se font en personne au gymnase.",
        ht: "Kontakte dirèkteman responsab depatman espò ou enterese a. Enfòmasyon kontak yo disponib sou paj chak espò. Enskripsyon yo fèt an pèsòn nan jimnaz la.",
        en: "Contact the head of the sports department you are interested in directly. Contact information is available on each sport's page. Registration is done in person at the gymnasium.",
      },
      sortOrder: 1,
    },
    {
      question: {
        fr: "Quels sont les tarifs d'inscription ?",
        ht: "Ki tarif enskripsyon yo ?",
        en: "What are the registration fees?",
      },
      answer: {
        fr: "Les tarifs varient selon le sport et la catégorie d'âge. Contactez le département concerné pour connaître les montants exacts. Des arrangements sont possibles selon la situation familiale.",
        ht: "Tarif yo varye selon espò a ak kategori laj. Kontakte depatman konsène a pou konnen montan egzak yo. Aranjman posib selon sitiyasyon fanmi an.",
        en: "Fees vary by sport and age category. Contact the relevant department for exact amounts. Arrangements are possible depending on family circumstances.",
      },
      sortOrder: 2,
    },
    {
      question: {
        fr: "Le gymnase est-il ouvert le soir ?",
        ht: "Èske jimnaz la louvri nan aswè ?",
        en: "Is the gymnasium open in the evening?",
      },
      answer: {
        fr: "Actuellement, le gymnase n'a pas d'éclairage et ferme à la tombée de la nuit. C'est précisément pourquoi nous travaillons sur le Projet Lumière, qui permettra des activités jusqu'à 21h une fois complété.",
        ht: "Kounye a, jimnaz la pa gen limyè epi li fèmen lè solèy kouche. Se egzakteman poukisa n ap travay sou Pwojè Limyè a, ki pral pèmèt aktivite jiska 9è nan aswè lè li fini.",
        en: "Currently, the gymnasium has no lighting and closes at nightfall. This is precisely why we are working on Projet Lumière, which will enable activities until 9pm once completed.",
      },
      sortOrder: 3,
    },
    {
      question: {
        fr: "Comment puis-je contribuer au Projet Lumière ?",
        ht: "Kijan mwen ka kontribye nan Pwojè Limyè a ?",
        en: "How can I contribute to Projet Lumière?",
      },
      answer: {
        fr: "Vous pouvez contribuer de plusieurs façons : donation financière via nos liens de paiement, don d'équipement (panneaux solaires, batteries, projecteurs), expertise technique, ou en devenant partenaire. Consultez la page Soutenir pour plus de détails.",
        ht: "Ou ka kontribye nan plizyè fason : donasyon finansye atravè lyen peman nou yo, don ekipman (panno solè, batri, pwojektè), ekspertiz teknik, oswa vin patnè. Gade paj Sipòte a pou plis detay.",
        en: "You can contribute in several ways: financial donation via our payment links, equipment donation (solar panels, batteries, floodlights), technical expertise, or by becoming a partner. See the Support page for more details.",
      },
      sortOrder: 4,
    },
    {
      question: {
        fr: "Qui gère le gymnase ?",
        ht: "Kimoun ki jere jimnaz la ?",
        en: "Who manages the gymnasium?",
      },
      answer: {
        fr: "Le gymnase appartient à la communauté et aux autorités locales. Un comité de bénévoles citoyens travaille à sa modernisation et à son bon fonctionnement pour le bénéfice de tous les habitants de Cap-Haïtien.",
        ht: "Jimnaz la se pou kominote a ak otorite lokal yo. Yon komite volontè sitwayen ap travay sou modènizasyon li ak bon fonksyònman li pou benefis tout moun ki rete Okap.",
        en: "The gymnasium belongs to the community and local authorities. A committee of volunteer citizens works on its modernization and proper functioning for the benefit of all residents of Cap-Haïtien.",
      },
      sortOrder: 5,
    },
  ]);

  console.log("✓ Created 5 FAQs");

  // ============================================================================
  // SITE SETTINGS
  // ============================================================================
  console.log("Creating site settings...");

  await db.insert(siteSettings).values({
    heroTitle: {
      fr: "Gymnase du Champ de Mars",
      ht: "Jimnaz Chanmas",
      en: "Gymnase du Champ de Mars",
    },
    heroSubtitle: {
      fr: "Un lieu de sport et de communauté au cœur de Cap-Haïtien",
      ht: "Yon kote pou espò ak kominote nan kè Okap",
      en: "A place for sports and community in the heart of Cap-Haïtien",
    },
    missionStatement: {
      fr: "Moderniser le Gymnase du Champ de Mars pour servir la communauté de Cap-Haïtien",
      ht: "Modernize Jimnaz Chanmas pou sèvi kominote Okap",
      en: "Modernize the Gymnase du Champ de Mars to serve the Cap-Haïtien community",
    },
    yearsServing: null,
    sportsCount: 7,
    athletesCount: null,
    volunteersCount: null,
    contactEmail: "[À COMPLÉTER]",
    contactPhone: "[À COMPLÉTER]",
    contactWhatsapp: "[À COMPLÉTER]",
    contactAddress: "Champ de Mars, Cap-Haïtien, Haïti",
    requirePostApproval: true,
  });

  console.log("✓ Created site settings");

  console.log("✅ Seeding completed successfully!");
}

seed()
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
