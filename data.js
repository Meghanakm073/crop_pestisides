// ---------- 1. Crops and pests ----------
// [name, type, unit, ETL, source]  source "" = sample value, verify before use
const CROPS = [
  ["Rice", "🌾", "#0f766e", [["Brown planthopper","sucking","hoppers per hill",10,"NIPHM"], ["Stem borer","chewing","% dead hearts",10,"NIPHM"], ["Leaf blast","fungal","lesions per leaf",3,"NIPHM"]]],
  ["Wheat", "🌿", "#a16207", [["Aphid","sucking","aphids per ear head",5,"Assam Agri Dept"], ["Armyworm","chewing","larvae per metre row",4,"Assam Agri Dept"], ["Yellow rust","fungal","% leaf area affected",5,""]]],
  ["Maize", "🌽", "#c2410c", [["Armyworm","chewing","larvae per plant",1,"NIPHM"], ["Leaf blight","fungal","% incidence",10,"NIPHM"], ["Fall armyworm","chewing","% plants with fresh damage",10,""]]],
  ["Cotton", "☁️", "#4f46e5", [["Whitefly","sucking","whiteflies per plant, middle canopy",10,"NIPHM"], ["Jassid","sucking","jassids per leaf",2,"NIPHM"], ["Pink bollworm","chewing","% flowers or bolls with larvae",10,"NIPHM"]]],
  ["Sugarcane", "🎋", "#15803d", [["Early shoot borer","chewing","% dead hearts",15,""], ["Top borer","chewing","% affected shoots",5,""]]],
  ["Tomato", "🍅", "#be123c", [["Fruit borer","chewing","larvae per plant",1,""], ["Whitefly","sucking","whiteflies per leaf",5,""], ["Early blight","fungal","% leaf area affected",5,""]]],
  ["Potato", "🥔", "#92400e", [["Aphid","sucking","aphids per 100 leaves",20,"Assam Agri Dept"], ["Late blight","fungal","% leaf area affected",1,"Assam Agri Dept"], ["Tuber moth","chewing","moths per trap per night",15,"Assam Agri Dept"]]],
  ["Groundnut", "🥜", "#7e22ce", [["Leaf miner","chewing","larvae per plant",2,"NIPHM"], ["Jassid","sucking","jassids per plant",15,"NIPHM"], ["Tikka leaf spot","fungal","% leaf area affected",5,""]]]
];

// Favourable weather by pest type (sample ranges): temperature and humidity
const TYPES = {
  sucking: { t: [18,24,32,38], h: [40,60,85,101], tip: "Put up yellow sticky traps and spray neem-based formulation as per label." },
  chewing: { t: [18,24,34,40], h: [35,55,85,101], tip: "Set pheromone traps, remove egg masses and larvae, and add bird perches." },
  fungal:  { t: [12,18,28,34], h: [65,85,100,101], tip: "Remove infected leaves, improve drainage and air flow, and avoid overhead watering." }
};

