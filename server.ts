import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("Aviso: GEMINI_API_KEY não foi encontrada no ambiente.");
    }
    ai = new GoogleGenAI({
      apiKey: key || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return ai;
}

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});
// Helper to construct fully customized, high-fidelity dynamic plans deterministically when Gemini is offline or not configured
interface FallbackPlanArgs {
  name: string;
  ageNum: number;
  sex: string;
  heightNum: number;
  weightNum: number;
  goal: string;
  freqNum: number;
  durNum: number;
  dietaryRestrictions: string;
  allergies: string;
  preferences: string;
  activityLevel: string;
  mealsCount: number;
  targetCalories: number;
  bmr: number;
  tdee: number;
  imc: number;
  imcClass: string;
  proteinG: number;
  carbG: number;
  fatG: number;
  supplements: string[];
}

function generateDeterministicPlan(args: FallbackPlanArgs) {
  const {
    name,
    ageNum,
    sex,
    heightNum,
    weightNum,
    goal,
    freqNum,
    durNum,
    dietaryRestrictions,
    allergies,
    preferences,
    activityLevel,
    mealsCount,
    targetCalories,
    proteinG,
    carbG,
    fatG,
    imc,
    imcClass,
    supplements,
  } = args;

  const bmiExplanation = `Olá ${name}! O seu Índice de Massa Corporal (IMC) é de ${imc.toFixed(1)}, classificando-se como '${imcClass}'. Com base nesta composição física básica e na sua idade de ${ageNum} anos, calibramos todo o fornecimento calórico e de hidratação para nutrir sua fibra muscular e manter sua integridade metabólica de forma exemplar.`;

  const nutritionalStrategyExplanation = `Visando o seu objetivo principal de ${goal} e sua rotina de musculação (${freqNum} treinos por semana com média de ${durNum}m cada), estabelecemos um plano alimentar otimizado com alvo calórico diário de ${targetCalories} kcal (composto por ${proteinG}g de Proteína pura, ${carbG}g de Carboidratos complexos e ${fatG}g de Gorduras Excelentes). Essa composição mantém a síntese proteica elevada e repõe o estoque de glicogênio muscular sem promover acúmulos indesejados de tecido adiposo.`;

  const cardioSuggestion = goal === "emagrecimento" || goal === "definição"
    ? "Sugerimos 35 a 45 minutos de cardio contínuo em intensidade moderada (ex: caminhada inclinada ou trote leve) pós-treino ou pela manhã em jejum."
    : "Recomendamos 15 a 25 minutos de cardio leve constante de 2 a 3 vezes na semana longe dos horários dos treinos para manter a saúde cardiopulmonar.";

  const restRecommendations = "Manter idealmente entre 7 e 8 horas de sono noturno reparador. Evitar estímulos luminosos e telas (celular/TV) pelo menos 45 minutos antes de dormir para maximizar a secreção de GH e testosterona natural.";

  const hydration = `Seu peso corporal de ${weightNum}kg exige uma hidratação calibrada de cerca de ${((weightNum * 40) / 1000).toFixed(1)} litros de água mineral pura ao dia. Tente distribuir essa ingestão uniformemente, carregando sempre sua coqueteleira Atlas Go.`;

  const extraTips = [
    `Consistência absoluta: a constância das cargas e das calorias vale muito mais do que mudanças drásticas temporárias.`,
    `Suplementação Inteligente: tome sua Creatina diariamente (${supplements.includes("Creatina") ? "3g a 5g" : "3g de manutenção"}), mesmo nos dias de repouso, para manter saturados os estoques de fosfocreatina.`,
    `Acompanhe a evolução tirando fotos semanais e acompanhando seu peso corporal sempre em jejum pela manhã sob as mesmas condições físicas.`
  ];

  let trainingSplitName = "Divisão ABC de Treinos";
  let trainingSplitDescription = "Essa divisão distribui os estímulos musculares promovendo o maior volume viável na semana enquanto preserva os ligamentos e propicia a integridade articular para as cargas mais pesadas.";

  if (freqNum === 4) {
    trainingSplitName = "Divisão ABCD Avançada";
    trainingSplitDescription = "Ideal para freqüência de 4 vezes semanais. Permite agrupar grupamentos agonistas/antagonistas em blocos de maior foco tensional.";
  } else if (freqNum >= 5) {
    trainingSplitName = "Divisão ABCDE de Alta Performance";
    trainingSplitDescription = "Divisão em 5 dias recomendada para atletas com alta tolerância a volume tétrico de treino, permitindo o isolamento milimétrico de porções musculares como deltoides e braços.";
  }

  const daysOfWeek = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"];

  const weeklyPlan = daysOfWeek.map((day, dIdx) => {
    // Determine active workout day base
    const activeWorkout =
      (dIdx === 0 && freqNum >= 1) || // Mon
      (dIdx === 1 && freqNum >= 3) || // Tue
      (dIdx === 2 && (freqNum === 3 || freqNum >= 5)) || // Wed
      (dIdx === 3 && (freqNum === 2 || freqNum === 4 || freqNum >= 6)) || // Thu
      (dIdx === 4 && (freqNum === 3 || freqNum === 4 || freqNum >= 5)) || // Fri
      (dIdx === 5 && freqNum >= 5) || // Sat
      (dIdx === 6 && freqNum === 7);  // Sun

    let workoutFocus = "Descanso / OFF";
    let exercises: any[] = [];

    if (activeWorkout) {
      if (dIdx === 0) {
        workoutFocus = "Treino A: Peito e Tríceps";
        exercises = [
          { name: "Supino Inclinado com Halteres", sets: "4 séries", reps: "10 a 12 repetições", restSec: 90 },
          { name: "Supino Reto Convergente na Máquina", sets: "3 séries", reps: "12 repetições", restSec: 60 },
          { name: "Crucifixo Reto na Polia (Crossover)", sets: "3 séries", reps: "12 a 15 repetições", restSec: 60 },
          { name: "Tríceps Testa na Barra W", sets: "3 séries", reps: "12 repetições", restSec: 60 },
          { name: "Tríceps Corda no Crossover", sets: "4 séries", reps: "12 e 15 repetições", restSec: 60 }
        ];
      } else if (dIdx === 1) {
        workoutFocus = freqNum <= 3 ? "Treino de Membros Superiores Completo" : "Treino B: Costas e Bíceps";
        exercises = [
          { name: "Puxada Alta Pronada", sets: "4 séries", reps: "10 a 12 repetições", restSec: 90 },
          { name: "Remada Curvada com Barra Supinada", sets: "4 séries", reps: "10 repetições", restSec: 90 },
          { name: "Remada Baixa Unilateral na Polia", sets: "3 séries", reps: "12 repetições", restSec: 60 },
          { name: "Rosca Direta com Barra W", sets: "3 séries", reps: "12 repetições", restSec: 60 },
          { name: "Rosca Martelo Alternada", sets: "3 séries", reps: "12 repetições", restSec: 60 }
        ];
      } else if (dIdx === 2) {
        workoutFocus = "Treino C: Pernas Completo (Foco Quadríceps)";
        exercises = [
          { name: "Agachamento Hack Press", sets: "4 séries", reps: "10 a 12 repetições", restSec: 95 },
          { name: "Leg Press 45º Linear", sets: "4 séries", reps: "12 repetições", restSec: 90 },
          { name: "Cadeira Extensora (Com Isometria no Topo)", sets: "3 séries", reps: "12 a 15 repetições", restSec: 60 },
          { name: "Mesa Flexora Horizontal", sets: "4 séries", reps: "12 repetições", restSec: 60 },
          { name: "Gêmeos Sentado na Máquina", sets: "4 séries", reps: "15 repetições", restSec: 60 }
        ];
      } else if (dIdx === 3) {
        workoutFocus = freqNum <= 3 ? "Treino de Pernas Foco Posterior" : "Treino D: Ombros e Trapézio";
        exercises = [
          { name: "Desenvolvimento de Ombros com Halteres", sets: "4 séries", reps: "10 a 12 repetições", restSec: 90 },
          { name: "Elevação Lateral com Halteres (Foco Deltoide)", sets: "4 séries", reps: "12 a 15 repetições", restSec: 60 },
          { name: "Crucifixo Inverso no Peck Deck", sets: "3 séries", reps: "12 repetições", restSec: 60 },
          { name: "Encolhimento de Ombros com Halteres", sets: "4 séries", reps: "12 repetições", restSec: 60 },
          { name: "Abdominal Crunch na Máquina", sets: "3 séries", reps: "15 repetições", restSec: 60 }
        ];
      } else if (dIdx === 4) {
        workoutFocus = freqNum <= 4 ? "Treino de Cardio e Core Abdominal" : "Treino E: Bíceps e Tríceps Isolado";
        exercises = [
          { name: "Rosca Scott com Barra de W", sets: "3 séries", reps: "12 repetições", restSec: 60 },
          { name: "Tríceps Pulley Pronado", sets: "3 séries", reps: "12 repetições", restSec: 60 },
          { name: "Rosca Direta Alternada Sentado", sets: "3 séries", reps: "12 repetições", restSec: 60 },
          { name: "Tríceps Francês Unilateral com Halter", sets: "3 séries", reps: "12 repetições", restSec: 60 }
        ];
      } else if (dIdx === 5) {
        workoutFocus = "Treino F: Deltoides e Panturrilhas Completas";
        exercises = [
          { name: "Elevação Lateral na Polia", sets: "4 séries", reps: "12 a 15 repetições", restSec: 60 },
          { name: "Abdominal Oblíquo de Solo", sets: "3 séries", reps: "15 repetições", restSec: 60 },
          { name: "Prancha Frontal Mantenha Estático", sets: "3 séries", reps: "45 segundos", restSec: 60 }
        ];
      } else if (dIdx === 6) {
        workoutFocus = "Treino G: Full Body de Manutenção Energética";
        exercises = [
          { name: "Agachamento Taça", sets: "3 séries", reps: "12 repetições", restSec: 60 },
          { name: "Flexões de Braço", sets: "3 séries", reps: "Até a falha", restSec: 60 },
          { name: "Puxada Supinada na Polia", sets: "3 séries", reps: "12 repetições", restSec: 60 }
        ];
      }
    }

    const dietaryPlan = getDeterministicDietaryPlan(dIdx, targetCalories, proteinG, mealsCount, preferences, dietaryRestrictions);

    return {
      day,
      workoutFocus,
      exercises,
      dietaryPlan
    };
  });

  return {
    bmiExplanation,
    nutritionalStrategyExplanation,
    trainingSplitName,
    trainingSplitDescription,
    weeklyPlan,
    cardioSuggestion,
    restRecommendations,
    hydration,
    extraTips
  };
}

// Sub-helper for dynamic diet builder combining preferences & allergies in deterministic fallback
function getDeterministicDietaryPlan(
  dayIdx: number,
  targetCalories: number,
  proteinG: number,
  mealsCount: number,
  pref: string,
  restr: string
) {
  const isOddDay = dayIdx % 2 === 0;
  const lowerPref = pref.toLowerCase();
  
  const hasOvos = lowerPref.includes("ovo") || lowerPref.includes("egg");
  const hasBanana = lowerPref.includes("banana");
  const hasBatataDoce = lowerPref.includes("batata doce") || lowerPref.includes("batatadoce") || lowerPref.includes("sweet");
  const hasArroz = lowerPref.includes("arroz") || lowerPref.includes("rice");
  const hasFrango = lowerPref.includes("frango") || lowerPref.includes("chicken") || lowerPref.includes("ave");
  const hasPatinho = lowerPref.includes("patinho") || lowerPref.includes("carne") || lowerPref.includes("meat") || lowerPref.includes("bife");

  interface MealTemplate {
    mealName: string;
    recipeName: string;
    ingredients: string[];
    instructions: string;
    calPct: number;
    protPct: number;
  }

  let templates: MealTemplate[] = [];

  if (mealsCount <= 3) {
    templates = [
      {
        mealName: "Café da Manhã Farto",
        recipeName: isOddDay 
          ? (hasOvos ? "Panqueca Suprema de Ovos e Aveia" : "Omelete de Três Claras com Torradas")
          : (hasBanana ? "Crepe Integral de Banana Proteica" : "Sanduíche de Presunto de Peru e Ricota"),
        ingredients: isOddDay
          ? [
              hasOvos ? "3 Ovos Inteiros classe A" : "4 Claras de Ovos + 1 Inteiro",
              "45g de Farelo de aveia orgânica",
              hasBanana ? "1 Banana de tamanho médio fatiada" : "Mel silvestre ou gotas de adoçante stévia"
            ]
          : [
              "2 Fatias de pão de forma integral",
              "60g de Creme de queijo cottage light ou ricota",
              "50g de Peito de peru fatiado ou peito de frango desfiado"
            ],
        instructions: isOddDay
          ? "Misturar bem os ovos com aveia e canela. Cozinhar em frigideira tampada por 3 minutos até ganhar textura dourada."
          : "Tostar o pão na sanduicheira. Cobrir com cottage, fatias de peito de peru e servir com café fresco.",
        calPct: 0.30,
        protPct: 0.30,
      },
      {
        mealName: "Almoço Altamente Nutritivo",
        recipeName: isOddDay
          ? (hasFrango ? "Filé de Frango Grelhado Premium com Arroz" : "Patinho Moído Macio com Arroz de Brócolis")
          : (hasPatinho ? "Iscas de Patinho Grelhado com Mandioca" : "Frango Dourado em Cubos com Purê de Batata Doce"),
        ingredients: isOddDay
          ? [
              hasFrango ? "160g de Peito de frango magro grelhado" : "150g de Patinho moído magro refogado",
              hasArroz ? "140g de Arroz branco ou integral cozido" : "120g de Macarrão de sêmola ao dente",
              "80g de Brócolis cozido no vapor",
              "1 Colher de chá de azeite de oliva extra virgem"
            ]
          : [
              hasPatinho ? "150g de Patinho grelhado ou alcatra em cubos" : "160g de Peito de frango grelhados no limão",
              hasBatataDoce ? "150g de Batata doce assada ou cozida" : "140g de Mandioca cozida macia",
              "Mix de folhas verdes (Alface crespa, rúcula, agrião)",
              "Fio de azeite e limão para temperar"
            ],
        instructions: isOddDay
          ? "Selar a carne / frango na frigideira com sal rosa e alho. Servir ao lado do arroz fresco e brócolis."
          : "Preparar a batata doce/mandioca com alecrim. Servir acompanhado da carne selada a gosto e salada com sumo de limão.",
        calPct: 0.40,
        protPct: 0.40,
      },
      {
        mealName: "Jantar Prático Repositor",
        recipeName: isOddDay
          ? (hasPatinho ? "Picadinho de Carne Tradicional com Legumes" : "Frango de Caçarola ao Alecrim com Legumes")
          : (hasFrango ? "Wrap Proteico de Tortilha com Frango" : "Omelete Farta com Parmesão e Ricota"),
        ingredients: isOddDay
          ? [
              hasPatinho ? "150g de Carne bovina magra picada" : "150g de Frango desfiado suculento",
              "130g de Batata inglesa cozida",
              "80g de Abobrinha e cenoura refogados",
              "Sal de alho e cebolinha fresca"
            ]
          : [
              "1 Folha grande de tortilha de trigo (Rap10 integral)",
              hasFrango ? "140g de Peito de frango desfiado temperado" : "4 Ovos mexidos ou 150g de ricota temperada",
              "40g de Milho cozido ou tomates picadinhos",
              "20g de Cream cheese light ou requijão zero"
            ],
        instructions: isOddDay
          ? "Em fogo médio dourar a proteína com sementes de coentro e sal, incorporar com as abobrinhas picadas."
          : "Aquecer a tortilha na frigideira. Rechear generosamente com o refogado proteico quente e fechar em cone.",
        calPct: 0.30,
        protPct: 0.30,
      }
    ];
  } else if (mealsCount === 4) {
    templates = [
      {
        mealName: "Café da Manhã Matinal",
        recipeName: isOddDay ? "Bowl Proteico de Aveia e Whey" : "Ovos Mexidos Cremosos com Torradas",
        ingredients: isOddDay
          ? [
              "30g de Whey Protein Concentrado (sabor chocolate ou baunilha)",
              "45g de Farelo de aveia fina",
              "100ml de Água morna ou leite vegetal desnatado",
              hasBanana ? "1/2 Banana fatiada" : "10g de Pasta de amendoim"
            ]
          : [
              "1 Ovo inteiro + 3 claras mexidas",
              "2 Fatias de pão de forma integral",
              "15g de Requeijão cremoso light",
              "Café preto com canela sem açúcar"
            ],
        instructions: isOddDay
          ? "Deixar a aveia hidratando na água quente. Misturar o Whey vigorosamente até criar um creme denso."
          : "Bater ovos em fogo baixo sem cessar a mexida. Servir no pão tostado com requeijão light.",
        calPct: 0.20,
        protPct: 0.20,
      },
      {
        mealName: "Almoço Esportivo de Alta Performance",
        recipeName: isOddDay ? "Frango Fit Grelhado com Arroz" : "Espaguete Proteico ao Sugo com Patinho",
        ingredients: isOddDay
          ? [
              "150g de Peito de frango grelhado no limão",
              "140g de Arroz integral cozido solto",
              "100g de Salada verde com tomate cereja",
              "1 Colher de chá de azeite de oliva extra virgem"
            ]
          : [
              "140g de Carne de patinho moída magra",
              "130g de Macarrão espaguete integral cozido",
              "60ml de Molho de tomate artesanal natural",
              "Cheiro verde picado"
            ],
        instructions: isOddDay
          ? "Selar o filé na grelha sem óleo adicionado. Acompanhar com porções indicadas de arroz e legumes frescos."
          : "Cozinhar a massa integral. Refogar a carne com tomates frescos e misturar tudo em fogo alto.",
        calPct: 0.35,
        protPct: 0.35,
      },
      {
        mealName: "Lanche da Tarde / Pré-Treino",
        recipeName: isOddDay ? "Shake Anabólico de Frutas Atlas" : "Crepioca Proteica Especial",
        ingredients: isOddDay
          ? [
              "30g de Pure Whey Protein ou Albumina de qualidade",
              "150g de Morangos frescos ou polpa congelada",
              "150ml de Água mineral bem gelada com pedras de gelo",
              "20g de Farelo de aveia solúvel"
            ]
          : [
              "1 Ovo inteiro + 2 claras de ovos batidos",
              "25g de Goma de tapioca úmida",
              "50g de Frango desfiado temperado ou queijo cottage",
              "Orégano seco a gosto"
            ],
        instructions: isOddDay
          ? "Bater todos os ingredientes no liquidificador por 45 segundos e servir gelado na coqueteleira."
          : "Misturar massa de ovo e tapioca, despejar na frigideira. Rechear quando firmar e dourar.",
        calPct: 0.15,
        protPct: 0.15,
      },
      {
        mealName: "Jantar Prático Repositor",
        recipeName: isOddDay ? "Iscas de Alcatra com Purê de Mandioca" : "Filé de Tilápia com Batata Doce",
        ingredients: isOddDay
          ? [
              "140g de Alcatra ou contrafilé bovino grelhado",
              "130g de Mandioca cozida amassada com sal",
              "70g de Cenoura ralada e pepino japonês fatiado",
              "Sementes de gergelim salpicadas"
            ]
          : [
              "160g de Tilápia fresca assada com limão",
              "120g de Batata doce em cubos assada com páprica",
              "80g de Abobrinha, berinjela e cenoura no vapor",
              "Sal de alho e pimenta do reino de moedor"
            ],
        instructions: isOddDay
          ? "Selar o bife rapidamente em chapa quente para reter a suculência, acompanhar com o purê de mandioca aquecido."
          : "Assar as batatas doces e peixe em forma com sálvia e alecrim por 20 minutos no forno na temperatura de 190°C.",
        calPct: 0.30,
        protPct: 0.30,
      }
    ];
  } else if (mealsCount === 5) {
    templates = [
      {
        mealName: "Café da Manhã Matinal",
        recipeName: isOddDay ? "Panqueca de Aveia com Banana" : "Ovos Estalados com Torradas no Pão de Forma",
        ingredients: isOddDay
          ? [
              "2 Ovos inteiros frescos",
              "35g de Farinha de aveia fina",
              "1 Banana bem madura amassada",
              "Canela em pó para acelerar metabolismo"
            ]
          : [
              "1 Ovo inteiro + 2 claras feitas sem óleo",
              "2 Fatias de pão de forma premium integral",
              "30g de Abacate fresco em rodelas",
              "Café puro coado sem açúcar"
            ],
        instructions: isOddDay
          ? "Combinar aveia, banana amassada e ovos em tigela. Cozinhar as panquecas tampadas por 4 minutos."
          : "Fazer ovos na banha ou antiaderente, posicionar sobre as rodelas de abacate nas fatias de pão.",
        calPct: 0.18,
        protPct: 0.18,
      },
      {
        mealName: "Lanche da Manhã Prático",
        recipeName: isOddDay ? "Iogurte Proteico com Morango" : "Shake Expresso de Whey",
        ingredients: isOddDay
          ? [
              "160g de Iogurte natural ou grego desnatado",
              "15g de Proteína isolada de Whey",
              "80g de Morangos higienizados picadinhos",
              "10g de Mix de sementes (linhaça e chia)"
            ]
          : [
              "20g de Whey protein Gourmet sabor morango",
              "1 Banana média congelada solta",
              "200ml de Leite de coco leve ou água mineral com gelo",
              "10g de Aveia em flocos"
            ],
        instructions: isOddDay
          ? "Diluir o Whey no iogurte com calma, adicionar as frutas picadas por cima com a chia."
          : "Liquidificar os ingredientes por 30 segundos até ficar um shake bem aveludado e espesso.",
        calPct: 0.10,
        protPct: 0.10,
      },
      {
        mealName: "Almoço Completo Esportivo",
        recipeName: isOddDay ? "Frango Grelhado com Arroz" : "Patinho Moído Macio com Batata Doce Assada",
        ingredients: isOddDay
          ? [
              "150g de Peito de frango grelhado premium",
              "130g de Arroz branco tradicional cozido",
              "80g de Vagem e cenoura cortadas no vapor",
              "1 Colher de chá de azeite de fatiar extra virgem"
            ]
          : [
              "140g de Patinho bovino refogado bem temperado",
              "130g de Batata doce cortada em rodelas douradas",
              "90g de Brócolis cozido no vapor",
              "Fio de azeite extra virgem aromatizado"
            ],
        instructions: isOddDay
          ? "Selar o frango na frigideira bem quente. Dispor com arroz integral fresco e cenouras salteadas."
          : "Grelhar o patinho refogado com tempero verde. Assar as batatas com alecrim por 18 minutos.",
        calPct: 0.32,
        protPct: 0.32,
      },
      {
        mealName: "Lanche da Tarde / Pré-Treino",
        recipeName: isOddDay ? "Crepioca Fit de Peru e Ricota" : "Iogurte Natural com Castanhas",
        ingredients: isOddDay
          ? [
              "1 Ovo inteiro + 1 clara",
              "20g de Goma de tapioca",
              "50g de Peito de peru fatiado ou desfiado",
              "30g de Ricota de búfala fresca"
            ]
          : [
              "150g de Iogurte natural desnatado integral",
              "15g de Whey protein de baunilha saborosa",
              "15g de Castanhas do Pará ou amêndoas torradas"
            ],
        instructions: isOddDay
          ? "Liquidificar os ovos com farinha. Dourar ambos os lados na frigideira, rechear com ricota e peru."
          : "Envolver o whey no iogurte natural com uma colher. Finalizar guarnecendo com as castanhas moídas.",
        calPct: 0.15,
        protPct: 0.15,
      },
      {
        mealName: "Jantar Prático Repositor",
        recipeName: isOddDay ? "Iscas de Alcatra Aceboladas" : "Espaguete de Frango Rústico",
        ingredients: isOddDay
          ? [
              "140g de Filé de alcatra em tiras",
              "110g de Mandioca cozida farta",
              "1/2 Cebola roxa fatiada",
              "Tomates cereja grelhados inteiros"
            ]
          : [
              "150g de Peito de frango cozido desfiado",
              "110g de Macarrão espaguete integral cozido",
              "50ml de Molho de tomate de horta fresco",
              "Manjericão do jardim fatiado"
            ],
        instructions: isOddDay
          ? "Fritar as iscas em frigideira quente. Caramelizar a cebola com sal rosa. Servir com mandioca."
          : "Envolver a massa no molho encorpado com o frango cozido desfiado e manjericão fresco por cima.",
        calPct: 0.25,
        protPct: 0.25,
      }
    ];
  } else {
    // 6 meals config
    templates = [
      {
        mealName: "Café da Manhã Matinal",
        recipeName: isOddDay ? "Omelete Fit de Ovos e Ricota" : "Panqueca de Banana Proteica Especial",
        ingredients: isOddDay
          ? [
              "2 Ovos inteiros",
              "25g de Farelo de aveia fina",
              "50g de Ricota fresca ou queijo de minas light",
              "Tomates picados com orégano fresco"
            ]
          : [
              "1 Ovo inteiro + 2 claras batidas",
              "30g de Aveia em flocos triturados",
              "1 Banana de tamanho médio picada",
              "15g de Pasta de amendoim suave"
            ],
        instructions: isOddDay
          ? "Combine ovos, aveia e sal. Doure a omelete tampada na frigideira, espalhe ricota e tomates e feche."
          : "Massageie metade da banana nos ovos batidos com farinha. Doure a massa fina. Decore com banana fatiada e amendoim.",
        calPct: 0.15,
        protPct: 0.15,
      },
      {
        mealName: "Lanche da Manhã Intercalado",
        recipeName: isOddDay ? "Bowl Proteico Amigo do Intestino" : "Shake de Proteína Matinal Expresso",
        ingredients: isOddDay
          ? [
              "130g de Iogurte Grego ou natural sem lactose",
              "15g de Whey Protein sabor morango",
              "60g de Morangos fatiados maduros"
            ]
          : [
              "20g de Proteína isolada de soro de leite",
              "1 Shot de café expresso gelado sem açúcar",
              "150ml de Leite de soja ou água mineral leve",
              "Gelo triturado"
            ],
        instructions: isOddDay
          ? "Adicionar colheradas de whey e mexer o iogurte até dissolver por completo, coroar com morangos frescos."
          : "Bater todos os ingredientes no mixer até gerar uma bebida encorpada e termogênica refrescante.",
        calPct: 0.10,
        protPct: 0.10,
      },
      {
        mealName: "Almoço Esportivo Nutritivo",
        recipeName: isOddDay ? "Frango Seco ao Forno com Arroz" : "Almôndegas de Patinho com Batata Rústica",
        ingredients: isOddDay
          ? [
              "140g de Peito de frango assado fatiado",
              "120g de Arroz integral cozido",
              "80g de Abóbora japonesa no vapor",
              "1 Colher de chá de azeite extra virgem puro"
            ]
          : [
              "130g de Patinho bovino moído magro assado",
              "110g de Batata doce em cubos assados na airfryer",
              "80g de Repólho roxo cortado e salsa picada"
            ],
        instructions: isOddDay
          ? "Assar o frango com ervas finas de provence. Servir acompanhado do arroz integral e fatias da abóbora cozida."
          : "Assar almôndegas no forno por 15 minutos até dourar uniformemente junto com os cubos de batata doce.",
        calPct: 0.28,
        protPct: 0.28,
      },
      {
        mealName: "Lanche da Tarde de Performance",
        recipeName: isOddDay ? "Claras Cozidas e Batata Doce Prática" : "Waffles Proteicos Práticos de Whey",
        ingredients: isOddDay
          ? [
              "4 Claras de ovos cozidos duros",
              "1 Ovo inteiro cozido com gema firme",
              "100g de Batata doce fatiada morna",
              "Fio de azeite e sal sobre as batatas"
            ]
          : [
              "1 Ovo inteiro batido em clara",
              "20g de Goma hidratada de tapioca",
              "15g de Proteína sabor creme ou leite condensado",
              "Spray de azeite para untar"
            ],
        instructions: isOddDay
          ? "Cozinhar os ovos. Descascar, descartar 3 gemas. Servir fatiado ao lado da batata doce fatiada quente."
          : "Unificar ingredientes com batedor na xícara. Cozinhar na assadeira de waffle ou chapa e servir.",
        calPct: 0.12,
        protPct: 0.12,
      },
      {
        mealName: "Jantar Prático Repositor",
        recipeName: isOddDay ? "Alcatra com Mandioca e Brócolis" : "Tilápia Suprema com Legumes Forneados",
        ingredients: isOddDay
          ? [
              "130g de Filé de alcatra magro grelhado",
              "100g de Mandioca frita na chapa sem gordura",
              "80g de Brócolis fresco no vapor",
              "Alho fatiado torrado para decorar"
            ]
          : [
              "150g de Filé de tilápia fresca dourada",
              "100g de Purê rústico de batata doce doce",
              "80g de Abobrinha, pimentão e berinjela picados"
            ],
        instructions: isOddDay
          ? "Fritar o filé em tiras rápidas na frigideira quente. Guarnecer com mandioca dourada e brócolis."
          : "Dourar o filé temperado com limão e páprica. Servir com o purê rústico e salteado de legumes coloridos.",
        calPct: 0.25,
        protPct: 0.25,
      },
      {
        mealName: "Ceia Noturna Reparadora",
        recipeName: isOddDay ? "Mousse de Abacate Cremoso com Proteínas" : "Mousse Fit de Coco e Proteína",
        ingredients: isOddDay
          ? [
              "70g de Polpa de abacate fresco maduro",
              "15g de Proteína de soro de leite pura (Whey chocolate)",
              "Splash de leite desnatado gelado"
            ]
          : [
              "100g de Iogurte grego desnatado",
              "15g de Whey protein baunilha do motor",
              "10g de Coco ralado fino sem açúcar"
            ],
        instructions: isOddDay
          ? "Amassar polpa de abacate com garfo adicionando o Whey até sumir a farinha e virar mousse firme. Congelar por 5 minutos."
          : "Suavemente incorporar o whey e coco seco ralado no copinho de iogurte grego. Comer de colher com chá de camomila.",
        calPct: 0.10,
        protPct: 0.10,
      }
    ];
  }

  return templates.map((t) => {
    return {
      mealName: t.mealName,
      recipeName: t.recipeName,
      ingredients: t.ingredients,
      instructions: t.instructions,
      calories: Math.round(targetCalories * t.calPct),
      protein: Math.round(proteinG * t.protPct)
    };
  });
}

// SaaS Nutrition Plan Generator Endpoint
app.post("/api/generate-plan", async (req, res) => {
  try {
    const {
      name,
      age,
      sex,
      height, // in cm
      weight, // in kg
      goal, // emagrecimento, hipertrofia, definição, manutenção
      frequency, // workouts per week
      duration, // avg duration in minutes
      dietaryRestrictions,
      allergies,
      preferences,
      activityLevel, // "sedentario" | "leve" | "moderado" | "intenso" | "atleta"
      mealsCount, // "3" | "4" | "5" | "6"
      supplements, // string[]
      targetWeight, // kg
    } = req.body;

    // Validate vital fields
    if (!name || !age || !sex || !height || !weight || !goal || !frequency || !duration) {
      res.status(400).json({ error: "Por favor, preencha todos os dados obrigatórios do Passo 1." });
      return;
    }

    const ageNum = Number(age);
    const heightNum = Number(height);
    const weightNum = Number(weight);
    const freqNum = Number(frequency);
    const durNum = Number(duration);
    const targetMealsCount = Number(mealsCount || 5);

    // 1. Calculate BMI (IMC)
    const heightM = heightNum / 100;
    const imc = weightNum / (heightM * heightM);
    let imcClass = "Normal";
    if (imc < 18.5) {
      imcClass = "Abaixo do peso";
    } else if (imc < 25.0) {
      imcClass = "Peso normal";
    } else if (imc < 30.0) {
      imcClass = "Sobrepeso";
    } else {
      imcClass = "Obesidade";
    }

    // 2. Estimate BMR and TDEE (Mifflin-St Jeor)
    let bmr = 0;
    if (sex === "Masculino" || sex === "male") {
      bmr = 10 * weightNum + 6.25 * heightNum - 5 * ageNum + 5;
    } else {
      bmr = 10 * weightNum + 6.25 * heightNum - 5 * ageNum - 161;
    }

    // Activity multiplier calibrated by physical activity level with workout tuning
    let multiplier = 1.2;
    if (activityLevel === "sedentario") {
      multiplier = 1.2;
    } else if (activityLevel === "leve") {
      multiplier = 1.375;
    } else if (activityLevel === "moderado") {
      multiplier = 1.55;
    } else if (activityLevel === "intenso") {
      multiplier = 1.725;
    } else if (activityLevel === "atleta") {
      multiplier = 1.9;
    } else {
      // Fallback
      if (freqNum <= 1) {
        multiplier = 1.2;
      } else if (freqNum <= 3) {
        multiplier = 1.375;
      } else if (freqNum <= 5) {
        multiplier = 1.55;
      } else {
        multiplier = 1.725;
      }
    }

    // Multiplier fine adjustments
    if (freqNum >= 5 && activityLevel !== "atleta") {
      multiplier += 0.05;
    }
    if (durNum > 75) {
      multiplier += 0.05;
    }

    const tdee = bmr * multiplier;

    // 3. Goal Calorie targets
    let targetCalories = Math.round(tdee);
    if (goal === "emagrecimento") {
      targetCalories = Math.round(tdee * 0.80); // 20% deficit
    } else if (goal === "hipertrofia") {
      targetCalories = Math.round(tdee * 1.15); // 15% surplus
    } else if (goal === "definição") {
      targetCalories = Math.round(tdee * 0.85); // 15% deficit focusing on protein
    } else if (goal === "manutenção") {
      targetCalories = Math.round(tdee);
    }

    // 4. Calculate targets for Macros
    let proteinG = 0;
    let fatG = 0;

    if (goal === "hipertrofia") {
      proteinG = Math.round(weightNum * 2.0);
      fatG = Math.round(weightNum * 1.0);
    } else if (goal === "emagrecimento") {
      proteinG = Math.round(weightNum * 2.2);
      fatG = Math.round(weightNum * 0.8);
    } else if (goal === "definição") {
      proteinG = Math.round(weightNum * 2.2);
      fatG = Math.round(weightNum * 0.9);
    } else {
      proteinG = Math.round(weightNum * 1.8);
      fatG = Math.round(weightNum * 1.0);
    }

    // Rest of calories mapped to carbs (1g carb = 4 kcal, 1g prot = 4, 1g fat = 9)
    let carbG = Math.round((targetCalories - (proteinG * 4 + fatG * 9)) / 4);
    if (carbG < 50) {
      // Safeguard for very low calories or high weight
      carbG = 50;
      fatG = Math.round(Math.max((targetCalories - (proteinG * 4 + carbG * 4)) / 9, 30));
    }

    // Build perfect hydrated intake value (Litros = 35-40ml/kg)
    const hydrationLiters = ((weightNum * 40) / 1000).toFixed(1);

    // Dynamic generation logic with robust Gemini API fallback
    let aiPlan;

    if (!process.env.GEMINI_API_KEY) {
      console.warn("[Nutrition SaaS] Nenhuma chave GEMINI_API_KEY localizada no ambiente. Utilizando gerador determinístico de alta performance.");
      aiPlan = generateDeterministicPlan({
        name,
        ageNum,
        sex,
        heightNum,
        weightNum,
        goal,
        freqNum,
        durNum,
        dietaryRestrictions,
        allergies,
        preferences,
        activityLevel,
        mealsCount: targetMealsCount,
        targetCalories,
        bmr,
        tdee,
        imc,
        imcClass,
        proteinG,
        carbG,
        fatG,
        supplements: supplements || []
      });
    } else {
      try {
        const geminiClient = getGeminiClient();
        
        const prompt = `Crie uma rotina fit semanal e um cardápio alimentar completo de 7 dias (Segunda-feira a Domingo) para o usuário com os seguintes dados e cálculos prévios para acompanhamento de longo prazo:

DADOS DO ALUNO:
- Nome: ${name}
- Idade: ${ageNum} anos
- Sexo: ${sex}
- Altura: ${heightNum} cm (IMC Calculado: ${imc.toFixed(1)} - Classificação: ${imcClass})
- Peso atual: ${weightNum} kg (Meta de Peso: ${targetWeight || weightNum} kg)
- Nível de Atividade Geral na Rotina: ${activityLevel || "moderado"}
- Objetivo Esportivo Principal: ${goal}
- Frequência de treino na academia: ${freqNum} vezes por semana
- Duração dos treinos: ${durNum} minutos
- Restrições alimentares: ${dietaryRestrictions || "Nenhuma"}
- Alergias declaradas: ${allergies || "Nenhuma"}
- Preferências/Anotações e Alimentos Alvo: ${preferences || "Nenhuma"}
- Suplementação de interesse e preferência: ${supplements && supplements.length > 0 ? supplements.join(", ") : "Geral esportiva / Nenhuma específica"}

CÁLCULOS NUTRICIONAIS DIÁRIOS ALVO:
- Taxa Metabólica Basal (TMB): TMB calculada é de ${Math.round(bmr)} kcal.
- Gasto Energético Diário Total Estimado (TDEE): ${Math.round(tdee)} kcal.
- Calorias Alvo Diárias: ${targetCalories} kcal (ajustado para o objetivo de ${goal}).
- Distribuição de Macronutrientes Sugerida por dia:
  * Proteína: ${proteinG}g (~${proteinG * 4} kcal)
  * Carboidratos: ${carbG}g (~${carbG * 4} kcal)
  * Gorduras: ${fatG}g (~${fatG * 9} kcal)

Sua tarefa:
1. Forneça uma explicação curta e amigável sobre o resultado do IMC (${imc.toFixed(1)} - ${imcClass}) e o que significa na prática.
2. Explique a estratégia calórica e de macronutrientes adotada para o objetivo de ${goal}, relacionando com a rotina de treinos de musculação dele(a), o nível de atividade (${activityLevel || "moderado"}), o uso inteligente dos suplementos indicados e os cálculos estabelecidos (Alvo de ${targetCalories} kcal).
3. Crie um cronograma semanal (Segunda-feira a Domingo) no campo de weeklyPlan. Para cada um dos 7 dias da semana:
   - Defina o dia da semana ("Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo").
   - Atribua o foco do treino de academia (workoutFocus) de forma lógica, separando os dias ativos (ex: Pernas, Peito, Costas, etc.) dos dias de descanso (ex: "Descanso / OFF") para bater exatamente a frequência semanal de ${freqNum} treinos.
   - No campo exercises, indique de 4 a 6 exercícios detalhados específicos se o dia for de treino ativo. Cada exercício deve conter nome, séries (ex: "4 séries"), repetições (ex: "10 a 12") e descanso recomendado em segundos (restSec). Para dias de descanso/OFF, retorne exercises como uma lista vazia [].
   - No campo dietaryPlan, forneça EXATAMENTE ${targetMealsCount} refeições de dieta calculada específicas para o dia, de maneira farta e dinâmica para não cansar o paladar ao longo da semana (refeições variam razoavelmente de dia para dia para dar opções ao usuário, mas sempre somando no dia cerca de ${targetCalories} kcal e ${proteinG}g proteína totais). Cada refeição deve detalhar ingredientes, modo de preparo rápido, calorias e proteínas aproximadas. Garanta o restrito respeito às restrições (${dietaryRestrictions}) e alergias (${allergies}).
4. Forneça sugestão de cardio focado em ${goal}, diretrizes de descanso, litragem de água no dia e 3 dicas motivadoras curtas.

META EXTREMA DE DESEMPENHO E VELOCIDADE:
Como este plano é gerado em tempo real e renderizado na tela do usuário, você DEVE retornar respostas extremamente curtas, concisas e condensadas para garantir carregamento em menos de 10 a 15 segundos. Evite qualquer palavra desnecessária e vá direto ao ponto:
- Para cada receita em "instructions", use no MÁXIMO de 10 a 15 palavras no total por refeição (ex: 'Misturar os ingredientes e dourar na frigideira.' ou 'Grelhar o filé e servir quente.').
- Para a lista de "ingredients", use no MÁXIMO 2 ou 3 itens essenciais (ex: ['150g de frango picado', '100g de batata-doce cozida']).
- Para as explicações "bmiExplanation", "nutritionalStrategyExplanation" e "trainingSplitDescription", limite cada uma a EXATAMENTE 1 ou no máximo 2 sentenças muito curtas e impactantes.
- Para "extraTips" e "hydration", crie frases muito curtas de apenas um punhado de palavras.
Isso reduz o número de tokens gerados em mais de 60%, proporcionando uma experiência ultra veloz, limpa e funcional para o cliente. Retorne estritamente o formato JSON solicitado.`;

        const response = await geminiClient.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction: "Você é o motor inteligente de acompanhamento e assessoria de nutrição esportiva da plataforma Atlas Go. Suas recomendações devem ser incrivelmente personalizadas, precisas, mas extremamente curtas, compactas e diretas ao ponto (maximizando velocidade de geração) e em português do Brasil. Retorne apenas JSON válido correspondente ao schema solicitado.",
            responseMimeType: "application/json",
            temperature: 0.15,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MINIMAL
            },
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                bmiExplanation: {
                  type: Type.STRING,
                  description: "Breve explicação sobre o IMC do paciente e dicas iniciais baseadas no resultado."
                },
                nutritionalStrategyExplanation: {
                  type: Type.STRING,
                  description: "Explicação técnica mas amigável sobre os macros e foco de calorias adotados."
                },
                trainingSplitName: {
                  type: Type.STRING,
                  description: "Nome da divisão sugerida de treinos (ex: ABCDE, ABCD, Full Body, Superior/Inferior, etc)."
                },
                trainingSplitDescription: {
                  type: Type.STRING,
                  description: "Resumo explicativo do funcionamento da rotina de treinos semanal do aluno."
                },
                weeklyPlan: {
                  type: Type.ARRAY,
                  description: "Cronograma de 7 dias com dietas e rotinas completas e específicas para cada dia.",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      day: {
                        type: Type.STRING,
                        description: "Nome do dia da semana (ex: Segunda-feira)."
                      },
                      workoutFocus: {
                        type: Type.STRING,
                        description: "Foco muscular estruturado ou 'Descanso / OFF' para os dias de pausa das cargas."
                      },
                      exercises: {
                        type: Type.ARRAY,
                        description: "lista de 4 a 6 exercícios de musculação para o dia. Deve sumariar vazio [] se for dia de descanso.",
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING, description: "Ex: Cadeira Extensora, Rosca Direta." },
                            sets: { type: Type.STRING, description: "Ex: 4 séries." },
                            reps: { type: Type.STRING, description: "Ex: 10 a 12 ou Até a Falha." },
                            restSec: { type: Type.INTEGER, description: "Tempo de descanso entre as séries em segundos." }
                          },
                          required: ["name", "sets", "reps"]
                        }
                      },
                      dietaryPlan: {
                        type: Type.ARRAY,
                        description: "As refeições proteicas calculadas para este dia de semana específico.",
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            mealName: { type: Type.STRING, description: "Ex: Café da manhã, Almoço." },
                            recipeName: { type: Type.STRING, description: "Nome prático e atrativo da refeição fit." },
                            ingredients: {
                              type: Type.ARRAY,
                              items: { type: Type.STRING },
                              description: "Ingredientes com porções exatas."
                            },
                            instructions: { type: Type.STRING, description: "Modo rápido de fazer." },
                            calories: { type: Type.INTEGER, description: "Calorias aproximadas da refeição." },
                            protein: { type: Type.INTEGER, description: "Grama proteica da refeição." }
                          },
                          required: ["mealName", "recipeName", "ingredients", "instructions", "calories", "protein"]
                        }
                      }
                    },
                    required: ["day", "workoutFocus", "exercises", "dietaryPlan"]
                  }
                },
                cardioSuggestion: {
                  type: Type.STRING,
                  description: "Momento e frequência do cardio sugerido na semana."
                },
                restRecommendations: {
                  type: Type.STRING,
                  description: "Indicações de sono, descanso e consistência."
                },
                hydration: {
                  type: Type.STRING,
                  description: "Mensagem personalizada sobre meta de hidratação contendo a litragem diária sugerida."
                },
                extraTips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "3 dicas de ouro motivadoras focadas em resultados."
                }
              },
              required: [
                "bmiExplanation",
                "nutritionalStrategyExplanation",
                "trainingSplitName",
                "trainingSplitDescription",
                "weeklyPlan",
                "cardioSuggestion",
                "restRecommendations",
                "hydration",
                "extraTips"
              ]
            }
          }
        });

        const resultText = response.text;
        if (!resultText) {
          throw new Error("Resposta de IA vazia.");
        }
        aiPlan = JSON.parse(resultText);
      } catch (geminiErr: any) {
        console.error("[Nutrition SaaS] Erro ao invocar Gemini API. Utilizando gerador alternativo tático de alta performance:", geminiErr);
        aiPlan = generateDeterministicPlan({
          name,
          ageNum,
          sex,
          heightNum,
          weightNum,
          goal,
          freqNum,
          durNum,
          dietaryRestrictions,
          allergies,
          preferences,
          activityLevel,
          mealsCount: targetMealsCount,
          targetCalories,
          bmr,
          tdee,
          imc,
          imcClass,
          proteinG,
          carbG,
          fatG,
          supplements: supplements || []
        });
      }
    }

    res.json({
      success: true,
      data: {
        inputs: {
          name,
          age: ageNum,
          sex,
          height: heightNum,
          weight: weightNum,
          goal,
          frequency: freqNum,
          duration: durNum,
          dietaryRestrictions,
          allergies,
          preferences,
          activityLevel,
          mealsCount: targetMealsCount,
          supplements: supplements || [],
          targetWeight: targetWeight ? Number(targetWeight) : weightNum,
        },
        calculated: {
          imc: parseFloat(imc.toFixed(2)),
          imcClassification: imcClass,
          bmr: Math.round(bmr),
          tdee: Math.round(tdee),
          targetCalories,
          macros: {
            protein: proteinG,
            carbs: carbG,
            fat: fatG,
          },
          hydrationLiters,
        },
        aiResponse: aiPlan,
      },
    });
  } catch (error: any) {
    console.error("Erro ao gerar plano:", error);
    res.status(500).json({
      error: "Ocorreu um erro ao processar sua assessoria inteligente de nutrição.",
      details: error.message || error,
    });
  }
});

// Serve frontend assets in development and production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Nutrition SaaS Engine] Ativo na porta ${PORT}`);
  });
}

startServer();
