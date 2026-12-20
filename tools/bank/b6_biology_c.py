"""Batch 6 — NEET Biology C (19 Dec 2026): statement-pair and 'how many are correct' questions.
Each statement carries its truth value; the key is derived from them."""
from b6_twostate import two, count
from b6_biology_a import (LW, BC, PK, AK, MFP, AFP, SOA, CELL, BM, CC, PS, RP, PGD, BEG, BFC, EXC, LOC, NCC, CCI)
from b6_biology_b import SR, HR, RH, PIV, MBI, EVO, HHD, MHW, BPP, BAP, OP, ECO, BDC


def T(ch, s1, v1, s2, v2, e):
    two("NEET", "Biology", ch, s1, v1, s2, v2, e)


def C(ch, stem, items, e):
    count("NEET", "Biology", ch, stem, items, e)


T(LW, "Herbarium specimens are dried, pressed and preserved plant specimens on sheets.", True,
  "Museums usually preserve insects in preservative solutions and never as dry specimens.", False, "Insects are preserved in boxes after collecting, killing and pinning.")
T(BC, "Euglenoids have a protein-rich pellicle instead of a cell wall.", True,
  "Euglenoids are strictly autotrophic in all conditions.", False, "In darkness they behave like heterotrophs by predating on smaller organisms.")
T(BC, "Deuteromycetes are called imperfect fungi because only their asexual or vegetative phases are known.", True,
  "Most deuteromycetes are decomposers of litter and help in mineral cycling.", True, "Examples: Alternaria, Colletotrichum, Trichoderma.")
T(PK, "In angiosperms the male gametophyte is the pollen grain.", True,
  "Double fertilisation is a characteristic feature of gymnosperms.", False, "Double fertilisation is unique to angiosperms.")
T(PK, "Mosses, along with lichens, are among the first organisms to colonise rocks.", True,
  "Sphagnum provides peat used as fuel and as packing material.", True, "Peat has water-holding capacity.")
T(AK, "Annelids have a closed circulatory system.", True,
  "Arthropods have a closed circulatory system.", False, "Arthropods have an open circulatory system.")
T(AK, "Molluscs have a soft body covered by a calcareous shell and a feather-like gill in the mantle cavity.", True,
  "Radula, a file-like rasping organ, is present in the mouth of molluscs.", True, "Radula helps in feeding.")
T(AK, "Cyclostomes have jaws and paired fins.", False,
  "Cyclostomes migrate to fresh water for spawning and die after a few days.", True, "Cyclostomes are jawless (Agnatha) without paired fins.")
T(AK, "Chondrichthyes have a notochord persisting throughout life and placoid scales.", True,
  "Bony fishes lack an air bladder.", False, "Osteichthyes have an air bladder that regulates buoyancy.")
T(MFP, "In Fabaceae, the stamens are diadelphous and the ovary is monocarpellary.", True,
  "In Liliaceae, the flower is trimerous and the ovary is superior and tricarpellary.", True, "Fabaceae: (9) + 1; Liliaceae: G(3), axile placentation.")
T(MFP, "Hypogynous flowers have the ovary in the highest position.", True,
  "Guava and cucumber have epigynous flowers.", True, "In epigynous flowers the ovary is inferior.")
T(AFP, "In monocot stems, vascular bundles are surrounded by a sclerenchymatous bundle sheath.", True,
  "Phloem parenchyma is absent in monocot stems.", True, "Water-containing cavities are also present in vascular bundles.")
T(AFP, "Annual rings are formed due to unequal activity of cambium in spring and autumn.", True,
  "Autumn wood (late wood) has vessels with wider cavities than spring wood.", False, "Spring wood has wider vessels and is lighter; autumn wood is darker and denser.")
T(SOA, "Smooth muscle fibres are involuntary and taper at both ends.", True,
  "Cardiac muscles have intercalated discs that help cells contract as a unit.", True, "Intercalated discs are fusion points of plasma membranes.")
T(CELL, "Lysosomes are formed by the Golgi apparatus and contain hydrolytic enzymes active at acidic pH.", True,
  "Peroxisomes are double-membrane-bound organelles.", False, "Microbodies (peroxisomes) are single-membrane bound.")
T(CELL, "The cytoskeleton is made of microtubules, microfilaments and intermediate filaments.", True,
  "Ribosomes are surrounded by a single membrane.", False, "Ribosomes are non-membranous.")
T(BM, "Enzymes lower the activation energy of a reaction.", True,
  "Enzymes change the equilibrium constant of the reaction they catalyse.", False, "They speed up attainment of equilibrium without changing K.")
T(BM, "Nucleotides contain a nitrogenous base, a pentose sugar and a phosphate group.", True,
  "Adenosine is a nucleotide.", False, "Adenosine is a nucleoside (base + sugar); adenylic acid is a nucleotide.")
T(CC, "In meiosis I, homologous chromosomes separate.", True,
  "Meiosis II resembles mitosis because sister chromatids separate.", True, "Meiosis I is reductional; meiosis II equational.")
T(CC, "Interphase is the resting phase in which no metabolic activity occurs.", False,
  "DNA replication occurs during the S phase of interphase.", True, "Interphase is metabolically very active; cell prepares for division.")
T(PS, "Photosystem I has P700 and photosystem II has P680 as reaction centres.", True,
  "In non-cyclic photophosphorylation, electrons from water ultimately reduce NADP⁺.", True, "Z-scheme.")
T(PS, "C₄ plants are more efficient at high temperature than C₃ plants.", True,
  "Sugarcane and maize are C₃ plants.", False, "Sugarcane and maize are C₄ plants.")
T(RP, "Glycolysis occurs in the cytoplasm of all living cells.", True,
  "During glycolysis, one glucose molecule gives two molecules of pyruvic acid.", True, "Also net 2 ATP and 2 NADH.")
T(RP, "Oxidative phosphorylation needs oxygen as the final electron acceptor.", True,
  "Complex V is the ATP synthase of the inner mitochondrial membrane.", True, "F₀–F₁ particle.")
T(PGD, "Auxins promote rooting in stem cuttings.", True,
  "Cytokinins promote apical dominance.", False, "Cytokinins help overcome apical dominance.")
T(PGD, "Ethylene promotes senescence and abscission of leaves and flowers.", True,
  "Ethylene is the most widely used PGR in agriculture.", True, "Ethylene is most widely used; it is applied via ethephon.")
T(BEG, "Inspiration occurs when intra-pulmonary pressure becomes less than atmospheric pressure.", True,
  "Contraction of the diaphragm decreases the volume of the thoracic chamber.", False, "Diaphragm contraction increases thoracic volume.")
T(BEG, "The partial pressure of O₂ in alveoli is about 104 mm Hg.", True,
  "The partial pressure of CO₂ in deoxygenated blood is about 45 mm Hg.", True, "These gradients drive diffusion.")
T(BFC, "Lymph contains specialised lymphocytes responsible for immune responses.", True,
  "Lymph is red because it contains haemoglobin.", False, "Lymph is colourless; it has no RBCs.")
T(BFC, "In mammals, the left ventricle pumps oxygenated blood into the aorta.", True,
  "Pulmonary veins carry deoxygenated blood to the heart.", False, "Pulmonary veins carry oxygenated blood from lungs to the left atrium.")
T(EXC, "Glomerular filtrate contains plasma proteins.", False,
  "Bowman's capsule, glomerulus and PCT are located in the renal cortex.", True, "Proteins are too large to be filtered normally.")
T(EXC, "ADH increases water reabsorption from the distal parts of the tubule.", True,
  "Juxtaglomerular apparatus secretes renin when glomerular blood flow falls.", True, "Renin activates the RAAS.")
T(LOC, "Each skeletal muscle fibre has many nuclei.", True,
  "The sarcoplasmic reticulum stores calcium ions.", True, "Muscle fibre is a syncytium.")
T(LOC, "The pectoral girdle consists of a clavicle and a scapula on each side.", True,
  "The acetabulum is a cavity in the pectoral girdle.", False, "The acetabulum is in the pelvic girdle; the glenoid cavity is in the scapula.")
T(NCC, "The cerebellum maintains body posture and equilibrium.", True,
  "The medulla contains centres regulating respiration, cardiovascular reflexes and gastric secretion.", True, "Both are hindbrain regions.")
T(NCC, "Myelinated fibres conduct impulses faster than non-myelinated fibres.", True,
  "Impulses jump from node to node of Ranvier in myelinated fibres.", True, "Saltatory conduction.")
T(CCI, "Insulin promotes glycogenesis in the liver.", True,
  "Glucagon is a hypoglycaemic hormone.", False, "Glucagon is hyperglycaemic.")
T(CCI, "Hypothyroidism during pregnancy can cause cretinism in the child.", True,
  "Exophthalmic goitre is a form of hypothyroidism.", False, "Graves' disease is hyperthyroidism.")
T(SR, "Cleistogamous flowers ensure assured seed-set even without pollinators.", True,
  "Cleistogamous flowers produce assured cross-pollinated seeds.", False, "They are invariably self-pollinated (autogamous).")
T(SR, "In most angiosperms the zygote divides only after some endosperm is formed.", True,
  "Polyembryony occurs in citrus and mango.", True, "Nucellar cells can develop into embryos.")
T(HR, "Sertoli cells provide nutrition to germ cells.", True,
  "Leydig cells synthesise androgens.", True, "Leydig (interstitial) cells lie outside seminiferous tubules.")
T(HR, "The first menstruation is called menopause.", False,
  "Menstrual cycle ceases around 50 years of age.", True, "First menstruation is menarche.")
T(RH, "Vasectomy blocks the vas deferens and tubectomy blocks the fallopian tubes.", True,
  "These sterilisation methods are easily reversible.", False, "Reversibility is very poor.")
T(RH, "MTP is legal in India under specified conditions.", True,
  "MTP is considered relatively safe during the first trimester.", True, "Up to 12 weeks of pregnancy.")
T(PIV, "Mendel's law of segregation is universally applicable.", True,
  "Linked genes always show independent assortment.", False, "Linked genes tend to be inherited together.")
T(PIV, "Haemophilia is a sex-linked recessive disease.", True,
  "A haemophilic father passes the gene to his sons.", False, "Sons get the Y chromosome from the father; daughters become carriers.")
T(MBI, "In transcription, only one strand of DNA is used as template.", True,
  "The template strand has polarity 5′→3′ in the direction of transcription.", False, "The template is read 3′→5′; RNA grows 5′→3′.")
T(MBI, "The genetic code is degenerate — some amino acids are coded by more than one codon.", True,
  "The genetic code is ambiguous — one codon specifies more than one amino acid.", False, "The code is unambiguous and specific.")
T(EVO, "Convergent evolution produces analogous structures.", True,
  "Wings of a butterfly and of a bird are homologous.", False, "They are analogous.")
T(EVO, "According to de Vries, mutations are large and sudden and cause speciation (saltation).", True,
  "Darwinian variations are small, directional and gradual.", True, "Mutation theory vs Darwinian theory.")
T(HHD, "Ascaris spreads through contaminated food and water.", True,
  "Wuchereria is transmitted by the female Culex mosquito.", True, "Elephantiasis vector is Culex.")
T(HHD, "Antibodies are produced by T lymphocytes.", False,
  "Cell-mediated immunity is responsible for graft rejection.", True, "B cells produce antibodies; T cells mediate CMI.")
T(MHW, "Lactobacillus increases vitamin B₁₂ in curd.", True,
  "Dough for idli and dosa is fermented by bacteria.", True, "CO₂ produced puffs up the dough.")
T(MHW, "Penicillin was discovered by Alexander Fleming.", True,
  "Its full potential as an antibiotic was established by Chain and Florey.", True, "Nobel Prize 1945.")
T(BPP, "Restriction endonucleases cut DNA at specific positions within it.", True,
  "Exonucleases remove nucleotides from the ends of DNA.", True, "Endo vs exo nucleases.")
T(BPP, "A cloning vector must have an origin of replication, a selectable marker and cloning sites.", True,
  "Having many recognition sites for the same enzyme within a vector helps cloning.", False, "A single recognition site is preferred.")
T(BAP, "Bt toxin is inactive in the bacterium and becomes active in the alkaline gut of the insect.", True,
  "Bt toxin kills the bacterium that produces it.", False, "It is a protoxin; the bacterium is not harmed.")
T(BAP, "ELISA is based on the principle of antigen–antibody interaction.", True,
  "PCR can detect very low amounts of a pathogen's DNA.", True, "Used in early diagnosis.")
T(OP, "Mycorrhiza is an example of mutualism.", True,
  "Cattle egret and grazing cattle is an example of commensalism.", True, "Egrets catch insects stirred up by cattle.")
T(OP, "Organisms that can tolerate a wide range of temperature are called stenothermal.", False,
  "Organisms that tolerate a wide range of salinity are euryhaline.", True, "Wide temperature tolerance: eurythermal.")
T(ECO, "Detritus food chain begins with dead organic matter.", True,
  "In aquatic ecosystems, the grazing food chain is the major conduit for energy flow.", True, "In terrestrial ecosystems more energy flows through the detritus chain.")
T(ECO, "Gross primary productivity minus respiration losses gives net primary productivity.", True,
  "Net primary productivity is the biomass available for consumption by heterotrophs.", True, "NPP = GPP − R.")
T(BDC, "Tropical rain forests show the greatest species diversity.", True,
  "Species diversity increases from the equator towards the poles.", False, "Diversity decreases from equator to poles.")
T(BDC, "Sacred groves are an example of in-situ conservation.", True,
  "Botanical gardens are an example of in-situ conservation.", False, "Botanical gardens are ex situ.")

C(CELL, "How many of the following are single-membrane-bound organelles?",
  [("Lysosome", True), ("Vacuole", True), ("Mitochondrion", False), ("Peroxisome", True), ("Ribosome", False)], "Mitochondria have two membranes; ribosomes have none.")
C(BC, "How many of the following are prokaryotes?",
  [("Nostoc", True), ("Mycoplasma", True), ("Euglena", False), ("Methanogens", True), ("Yeast", False)], "Euglena and yeast are eukaryotes.")
C(PK, "How many of the following are heterosporous?",
  [("Selaginella", True), ("Salvinia", True), ("Pinus", True), ("Dryopteris", False), ("Funaria", False)], "Seed plants and some pteridophytes are heterosporous.")
C(AK, "How many of the following animals are oviparous?",
  [("Crow", True), ("Platypus", True), ("Frog", True), ("Whale", False), ("Scoliodon (dogfish)", False)], "Scoliodon is viviparous; whale is a viviparous mammal.")
C(AK, "How many of the following are cold-blooded (poikilothermous)?",
  [("Frog", True), ("Lizard", True), ("Pigeon", False), ("Rohu", True), ("Bat", False)], "Birds and mammals are homeothermous.")
C(MFP, "How many of the following are modified stems?",
  [("Potato tuber", True), ("Sweet potato", False), ("Ginger", True), ("Onion bulb", True), ("Carrot", False)], "Sweet potato and carrot are modified roots.")
C(SOA, "How many of the following are connective tissues?",
  [("Blood", True), ("Bone", True), ("Cartilage", True), ("Ciliated epithelium", False), ("Adipose tissue", True)], "Epithelium is not connective tissue.")
C(BM, "How many of the following are polysaccharides?",
  [("Cellulose", True), ("Glycogen", True), ("Chitin", True), ("Sucrose", False), ("Inulin", True)], "Sucrose is a disaccharide.")
C(PS, "How many of the following occur in the light reaction?",
  [("Photolysis of water", True), ("ATP synthesis", True), ("NADPH formation", True), ("Carboxylation of RuBP", False), ("O₂ evolution", True)], "Carboxylation is part of the Calvin cycle.")
C(RP, "How many of the following steps of the Krebs cycle produce NADH?",
  [("Isocitrate → α-ketoglutarate", True), ("α-Ketoglutarate → succinyl-CoA", True), ("Malate → oxaloacetate", True), ("Succinate → fumarate", False), ("Citrate → isocitrate", False)], "Succinate → fumarate gives FADH₂.")
C(PGD, "How many of the following are functions of gibberellins?",
  [("Increase in length of grape stalks", True), ("Bolting in cabbage", True), ("Malting in brewing industry", True), ("Stomatal closure", False), ("Delay of senescence", True)], "Stomatal closure is by ABA.")
C(BFC, "How many of the following are granulocytes?",
  [("Neutrophils", True), ("Eosinophils", True), ("Basophils", True), ("Monocytes", False), ("Lymphocytes", False)], "Monocytes and lymphocytes are agranulocytes.")
C(EXC, "How many of the following are reabsorbed actively in the nephron?",
  [("Glucose", True), ("Amino acids", True), ("Na⁺", True), ("Water in the descending limb", False), ("Urea", False)], "Water moves passively; urea mostly passively.")
C(LOC, "How many of the following are synovial joints?",
  [("Ball and socket", True), ("Hinge", True), ("Pivot", True), ("Joint between skull bones", False), ("Saddle", True)], "Skull sutures are fibrous joints.")
C(NCC, "How many of the following are parts of the forebrain?",
  [("Cerebrum", True), ("Thalamus", True), ("Hypothalamus", True), ("Pons", False), ("Cerebellum", False)], "Pons and cerebellum are hindbrain.")
C(CCI, "How many of the following hormones are secreted by the anterior pituitary?",
  [("GH", True), ("TSH", True), ("ACTH", True), ("Oxytocin", False), ("Prolactin", True)], "Oxytocin and vasopressin are stored in the posterior pituitary.")
C(SR, "How many of the following are outbreeding devices?",
  [("Dichogamy", True), ("Self-incompatibility", True), ("Dioecy", True), ("Cleistogamy", False), ("Herkogamy", True)], "Cleistogamy ensures selfing.")
C(HR, "How many of the following are secreted by the placenta?",
  [("hCG", True), ("hPL", True), ("Estrogen", True), ("Relaxin", False), ("Progesterone", True)], "Relaxin is secreted by the ovary in late pregnancy.")
C(RH, "How many of the following are barrier methods of contraception?",
  [("Condom", True), ("Diaphragm", True), ("Cervical cap", True), ("Copper-T", False), ("Vault", True)], "Copper-T is an IUD.")
C(PIV, "How many of the following are autosomal disorders?",
  [("Sickle-cell anaemia", True), ("Phenylketonuria", True), ("Thalassemia", True), ("Haemophilia", False), ("Colour blindness", False)], "Haemophilia and colour blindness are X-linked.")
C(MBI, "How many of the following are stop codons?",
  [("UAA", True), ("UAG", True), ("UGA", True), ("AUG", False), ("UGG", False)], "AUG = Met (start); UGG = Trp.")
C(EVO, "How many of the following are examples of homologous organs?",
  [("Forelimbs of whale and bat", True), ("Thorns of Bougainvillea and tendrils of Cucurbita", True), ("Wings of bird and butterfly", False), ("Vertebrate hearts", True), ("Flippers of penguin and dolphin", False)], "Penguin and dolphin flippers are analogous.")
C(HHD, "How many of the following are viral diseases?",
  [("Common cold", True), ("AIDS", True), ("Dengue", True), ("Typhoid", False), ("Ringworm", False)], "Typhoid is bacterial; ringworm is fungal.")
C(MHW, "How many of the following are biofertilisers?",
  [("Rhizobium", True), ("Azotobacter", True), ("Glomus", True), ("Anabaena", True), ("Trichoderma", False)], "Trichoderma is a biocontrol agent.")
C(BPP, "How many of the following are used in rDNA technology to cut or join DNA?",
  [("EcoRI", True), ("DNA ligase", True), ("BamHI", True), ("Lysozyme", False), ("Hind II", True)], "Lysozyme breaks bacterial cell walls.")
C(BAP, "How many of the following are applications of transgenic animals?",
  [("Testing vaccine safety", True), ("Producing biological products like α-1-antitrypsin", True), ("Studying normal physiology", True), ("Chemical safety testing", True), ("Creating new species by hybridisation", False)], "Hybridisation is not a transgenic technique.")
C(OP, "How many of the following are attributes of a population?",
  [("Birth rate", True), ("Death rate", True), ("Sex ratio", True), ("Age distribution", True), ("Number of trophic levels", False)], "Trophic levels relate to ecosystems.")
C(ECO, "How many of the following are decomposition steps?",
  [("Fragmentation", True), ("Leaching", True), ("Catabolism", True), ("Humification", True), ("Photosynthesis", False)], "Also mineralisation.")
C(BDC, "How many of the following are causes of biodiversity loss (the 'Evil Quartet')?",
  [("Habitat loss and fragmentation", True), ("Over-exploitation", True), ("Alien species invasion", True), ("Co-extinctions", True), ("Ecological succession", False)], "The Evil Quartet.")
C(CC, "How many of the following events occur in prophase I of meiosis?",
  [("Synapsis", True), ("Crossing over", True), ("Terminalisation of chiasmata", True), ("Separation of sister chromatids", False), ("Disappearance of nucleolus", True)], "Sister chromatids separate in anaphase II.")
C(AFP, "How many of the following are complex permanent tissues?",
  [("Xylem", True), ("Phloem", True), ("Collenchyma", False), ("Sclerenchyma", False), ("Parenchyma", False)], "Collenchyma, sclerenchyma and parenchyma are simple tissues.")
C(BEG, "How many of the following increase the binding of O₂ to haemoglobin?",
  [("High pO₂", True), ("Low pCO₂", True), ("Low H⁺ concentration", True), ("High temperature", False), ("High 2,3-BPG", False)], "Conditions in alveoli favour oxyhaemoglobin.")
C(LW, "How many of the following are defining properties of living organisms?",
  [("Metabolism", True), ("Cellular organisation", True), ("Consciousness", True), ("Growth", False), ("Reproduction", False)], "Growth and reproduction are not defining.")
