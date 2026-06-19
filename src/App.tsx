import React, { useState, useEffect } from "react";
import { 
  Dumbbell, 
  Flame, 
  Droplet, 
  Utensils, 
  Scale, 
  Clock, 
  Sparkles, 
  CheckCircle, 
  Printer, 
  Calendar,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Heart,
  Plus,
  ClipboardList,
  Info,
  X
} from "lucide-react";
import { UserFormData, ApiResponseData, TrackingData } from "./types";
import FormWizard from "./components/FormWizard";
import { saveUserPlan, loadUserPlan, saveTrackingData, loadTrackingData } from "./lib/firebase";

// Helper to get structured biomechanics instructions for exercises
function getDetailedExerciseGuide(name: string) {
  const norm = name.toLowerCase();
  
  if (norm.includes("supino reto")) {
    return {
      execution: "Deite-se no banco plano, mantenha os pés firmes no chão de forma estável. Faça a adução das escápulas (junte os ombros para trás) e contraia o abdômen. Segure a barra com pegada pronada sutilmente na largura dos ombros. Desça a barra de forma lenta e controlada até tocar suavemente na linha do peito (porção média). Empurre a barra de forma explosiva, mantendo os cotovelos alinhados e sem travar totalmente as articulações no topo.",
      targetMuscles: "Peitoral Maior (fibras médias), Tríceps Braquial e Deltoide Anterior.",
      proTip: "Evite levantar a região lombar excessivamente do banco (ponte exagerada) para manter a máxima ativação isolada e evitar compressão articular.",
      safety: "Certifique-se de que as travas de segurança estão prontas ou treine com um parceiro (spotter), especialmente ao progredir carga."
    };
  }
  if (norm.includes("supino inclinado")) {
    return {
      execution: "Ajuste o banco em uma inclinação recomendada de 30 a 45 graus. Apoie bem as costas e as solas dos pés para manter a estabilidade. Retire a barra do suporte (ou posicione os halteres) e desça de forma controlada em direção à porção clavicular (peito superior). Segure um segundo na fase excêntrica e empurre o peso verticalmente focando na contração das fibras superiores.",
      targetMuscles: "Peitoral Maior (porção clavicular/superior), Deltoide Anterior e Tríceps.",
      proTip: "Manter uma inclinação maior que 45 graus transfere excessivamente o estímulo do peitoral para os ombros. Menos é mais para recrutar o peito superior de forma precisa.",
      safety: "Mantenha os punhos perfeitamente alinhados e firmes sobre a barra ou halteres para evitar estresse nos ligamentos."
    };
  }
  if (norm.includes("crucifixo") || norm.includes("pec deck") || norm.includes("voador")) {
    return {
      execution: "Sente-se de forma emparelhada na máquina ou no banco plano com os halteres. Mantenha os cotovelos levemente flexionados (em formato de arco) durante todo o arco de movimento. Abra os braços sentindo o alongamento lateral profundo do peitoral. Junte os braços à frente contraindo as escápulas e o peitoral, espremendo o músculo na fase de contração máxima por completo.",
      targetMuscles: "Peitoral Maior (ênfase na porção esternal e linha interna), Deltoide Anterior.",
      proTip: "O movimento é de abraço, e não de empurrar. Foque em aproximar os seus bíceps um do outro, maximizando a contração.",
      safety: "Não exagere na amplitude excêntrica de abertura para não tensionar ou lesionar os tendões sensíveis do complexo do ombro."
    };
  }
  if (norm.includes("tríceps pulley") || norm.includes("tricep pulley") || norm.includes("tríceps corda") || norm.includes("tríceps barra")) {
    return {
      execution: "Fique de frente para a polia, flexione levemente os joelhos e incline o tronco sutilmente para frente. Segure a barra ou o cabo com firmeza com os cotovelos colados ao lado do tronco. Empurre a barra/corda estendendo totalmente os cotovelos para baixo. Retorne lentamente sentindo o alongamento do tríceps sem deixar que os cotovelos se movimentem para frente ou para trás.",
      targetMuscles: "Tríceps Braquial (foco na porção lateral e medial).",
      proTip: "Durante a execução, imagine que seus cotovelos estão fixados no seu corpo por parafusos. Apenas o antebraço realiza o arco de rotação.",
      safety: "Use uma carga que permita o controle total da volta excêntrica. O retorno descontrolado pode machucar ombros e articulações."
    };
  }
  if (norm.includes("tríceps testa")) {
    return {
      execution: "Deite-se no banco horizontal segurando a barra EZ ou os halteres com os braços estendidos na linha dos ombros. Incline levemente os braços para trás (cerca de 10 a 15 graus) para manter a tensão constante na porção longa. Flexione apenas os cotovelos, descendo a carga em direção à testa de forma segura e controlada. Estenda de volta à posição inicial.",
      targetMuscles: "Tríceps Braquial (foco especial na porção longa, responsável pela densidade e volume do braço).",
      proTip: "Manter os cotovelos apontados para dentro (sem abrir para os lados) é o segredo clínico para isolar a porção longa do tríceps.",
      safety: "Cuidado absoluto na fase descendente em direção ao rosto. Priorize sempre barras curvas (EZ) que poupam a articulação do punho."
    };
  }
  if (norm.includes("agachamento")) {
    return {
      execution: "Posicione a barra apoiada sobre o trapézio (não no pescoço!). Afaste os pés na largura dos ombros com as pontas sutilmente apontando para fora. Inicie o movimento projetando o quadril para trás, como se fosse sentar em uma cadeira. Desça quebrando o paralelo (90 graus) enquanto mantém o abdômen contraído e o peito aberto. Empurre o chão com a força do calcanhar para retornar.",
      targetMuscles: "Quadríceps Femoral, Glúteo Máximo, Isquiotibiais e Core Abdominal.",
      proTip: "Não deixe os seus joelhos entrarem para dentro (valgo dinâmico) ao empurrar o peso de volta. Mantenha-os projetados para fora alinhados aos pés.",
      safety: "Mantenha a sola dos pés 100% em contato com o solo. Nunca tire os calcanhares do chão para poupar o joelho."
    };
  }
  if (norm.includes("leg press")) {
    return {
      execution: "Apoie os pés na plataforma (largura média). Destrave o equipamento de forma segura. Flexione os joelhos trazendo a plataforma em direção ao peito até formar um ângulo de 90 graus nas pernas de maneira controlada. Empurre a plataforma de volta usando a força dos calcanhares, sem travar repentinamente as articulações no final.",
      targetMuscles: "Quadríceps, Glúteo Máximo, Adutores e Isquiotibiais.",
      proTip: "Ajuste os pés mais acima na plataforma para aumentar ativação de glúteos e posterior. Mais abaixo foca intensamente na região do quadríceps.",
      safety: "Grave isso para a sua segurança articular: NUNCA estenda completamente os joelhos travando as pernas com cargas pesadas."
    };
  }
  if (norm.includes("cadeira extensora") || norm.includes("extensora")) {
    return {
      execution: "Ajuste o encosto de forma que a sua articulação do joelho fique alinhada com o eixo da máquina. O rolo deve ficar sobre os tornozelos. Segure os apoios laterais para prender o quadril ao banco. Estenda os joelhos totalmente contraindo vigorosamente os quadríceps. Segure 1 a 2 segundos no ponto de contração e controle a descida.",
      targetMuscles: "Quadríceps Femoral (destacando o reto femoral).",
      proTip: "Mantenha o quadril pressionado firmemente contra o banco para isolar os quadríceps e evitar compensações com a lombar.",
      safety: "Evite dar chutes abruptos na fase de subida. Prefira uma força contínua e uniforme do início ao fim."
    };
  }
  if (norm.includes("mesa flexora") || norm.includes("cadeira flexora") || norm.includes("flexora")) {
    return {
      execution: "Sente-se ou deite-se confortavelmente alinhando os joelhos ao ponto de rotação. Ajuste o rolo de apoio sob os tendões de aquiles. Flexione as pernas puxando o apoio de forma potente em direção aos glúteos. Retorne desacelerando o peso resistindo ao máximo à gravidade.",
      targetMuscles: "Bíceps Femoral, Semitendinoso, Semimembranoso (Posteriores de Coxa).",
      proTip: "Ao realizar a cadeira flexora, mantenha os pés apontados para cima para manter o máximo alongamento ativo do posterior.",
      safety: "Em mesas deitadas, não permita que o quadril se eleve do banco durante a fase concêntrica, o que gera desconforto lombar."
    };
  }
  if (norm.includes("puxada") || norm.includes("pulldown") || norm.includes("pull down")) {
    return {
      execution: "Segure a barra com uma pegada um pouco mais larga que a dos ombros. Sente-se ajustando os rolos de coxa firmemente. Inicie puxando o peso iniciando com a depressão das escápulas e levando os cotovelos em direção aos bolsos, trazendo a barra até a altura do queixo ou parte superior do peito. Mantenha o peito estendido.",
      targetMuscles: "Latíssimo do Dorso (Asas da costas), Redondo Maior, Bíceps Braquial.",
      proTip: "Não puxe com as mãos. Imagine suas mãos apenas como ganchos sustentando a barra e force a tração usando puramente os cotovelos.",
      safety: "Evite oscilar excessivamente o tronco para trás criando embalos. Mantenha a coluna ereta e controlada."
    };
  }
  if (norm.includes("remada")) {
    return {
      execution: "Com pegada neutra ou pronada, puxe o pegador ou a barra em direção à linha do umbigo, projetando os cotovelos para trás e espremendo toda a musculatura das costas. Alongue totalmente os braços, permitindo que as escápulas se projetem para frente para alongar as costas.",
      targetMuscles: "Latíssimo do Dorso, Trapézio Médio/Inferior, Romboides e Bíceps.",
      proTip: "Foque na contração total no final do arco, tentando encostar uma escápula na outra por um segundo completo.",
      safety: "Mantenha a lombar perfeitamente preservada e o abdômen ativado para neutralizar cargas de cisalhamento axial."
    };
  }
  if (norm.includes("rosca direta") || norm.includes("biceps") || norm.includes("bíceps") || norm.includes("rosca alternada") || norm.includes("rosca")) {
    return {
      execution: "Fique em pé de forma estável, segurando a barra ou os halteres à frente das coxas com pegada supinada. Flexione os cotovelos erguendo o peso até a altura do peito, mantendo os cotovelos absolutamente estáticos na lateral da costela. Desça estendendo de forma controlada.",
      targetMuscles: "Bíceps Braquial, Braquiorradial e Braquial.",
      proTip: "No topo do movimento de halteres, rotacione sutilmente o dedo mindinho para fora para otimizar o pico de contração do bíceps.",
      safety: "Evite jogar os cotovelos para frente no topo do movimento, o que transfere o peso para a parte anterior dos ombros."
    };
  }
  if (norm.includes("elevação lateral") || norm.includes("lateral raise") || norm.includes("ombro")) {
    return {
      execution: "Fique em pé segurando os halteres na lateral das coxas. Eleve os braços lateralmente num arco sutilmente projetado para a frente (ângulo do plano escapular, cerca de 15 graus). Levante os braços até que fiquem paralelos ao solo na linha dos ombros, e desça retendo a gravidade.",
      targetMuscles: "Deltoide Lateral (responsável pelo visual largo de ombros 'cebola').",
      proTip: "Imagine estar derramando água de uma jarra no topo para manter as mãos sutilmente rotacionadas, estimulando puramente a porção média.",
      safety: "Não eleve as cargas além da linha dos ombros para evitar compressão no espaço subacromial gerando pinçamentos dolorosos."
    };
  }

  // Fallback for any other exercises
  return {
    execution: `Foque no alinhamento perfeito de ${name}. Mantenha a coluna vertebral em sua curva neutra e ative vigorosamente a musculatura do Core (abdômen) para estruturar a base. Realize a fase concêntrica (força) de forma controlada por 1 a 2 segundos e use a fase excêntrica (retorno) de forma bem desacelerada por 3 segundos para maximizar os micro-danos hipertróficos de maneira estruturada.`,
    targetMuscles: "Grupos musculares primários atuantes descritos no plano esportivo.",
    proTip: "Mantenha uma cadência lenta e controlada, priorizando a perfeição biomecânica acima do excesso de carga. O músculo não sabe ler números de peso, ele responde puramente a tempo sob tensão.",
    safety: "Inicie sempre a primeira série com uma carga de aquecimento menor para lubrificar as articulações e conectar a coordenação motora com o músculo antes de progredir para as séries de trabalho pesado."
  };
}

export default function App() {
  
  // Check if we are in print mode from query parameters to render a raw printable page
  const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const isPrintMode = params.get("print") === "true";
  const printQueryScope = params.get("scope") as "week" | "day" | null;
  const printQueryDayStr = params.get("day");
  const printQueryDay = printQueryDayStr ? parseInt(printQueryDayStr, 10) : 0;

  // Navigation View: "landing" | "form" | "dashboard" | "tracking"
  const [currentView, setCurrentView] = useState<"landing" | "form" | "dashboard" | "tracking">("landing");
  
  // Active Dashboard Sub-tab for viewing the generated plan: "diet" | "routine"
  const [activeDashboardTab, setActiveDashboardTab] = useState<"diet" | "routine">("diet");

  // Form Wizard current step: 1 | 2 | 3
  const [formStep, setFormStep] = useState<number>(1);

  // Main User Form data containing physical activities & meals customization
  const [formData, setFormData] = useState<UserFormData>({
    name: "",
    age: "",
    sex: "" as any,
    height: "",
    weight: "",
    goal: "" as any,
    frequency: "",
    duration: "",
    dietaryRestrictions: "",
    allergies: "",
    preferences: "",
    activityLevel: "",
    mealsCount: "",
    supplements: [],
    targetWeight: ""
  });

  // State for AI-generated response plan
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [planData, setPlanData] = useState<ApiResponseData["data"] | null>(null);
  
  // Detail selection for meals
  const [selectedMealIndex, setSelectedMealIndex] = useState<number>(0);

  // Detail selection for workout days
  const [selectedWorkoutDayIndex, setSelectedWorkoutDayIndex] = useState<number>(0);

  // Print scope state: "week" prints the whole week; "day" prints only the active selected day
  const [printScope, setPrintScope] = useState<"week" | "day">("week");

  // Selected exercise for detail modal popup
  const [selectedExerciseDetail, setSelectedExerciseDetail] = useState<{
    name: string;
    sets: string | number;
    reps: string | number;
    restSec?: string | number;
  } | null>(null);

  // Interactive local progress tracking diary state
  const [trackingData, setTrackingData] = useState<TrackingData>(() => {
    try {
      const saved = localStorage.getItem("atlas_go_tracking");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Error reading localStorage", e);
    }
    
    // Default pre-loaded diary logs for beautiful high-fidelity visuals
    return {
      targetWeight: 78,
      waterIntakeToday: 750,
      waterGoalMl: 3400,
      currentStreakDays: 3,
      completedMeals: ["Café da manhã"],
      habitsChecked: ["treino", "suplementou"],
      weightHistory: [
        { id: "1", date: "24/05", weight: 89.2, feeling: "bem", notes: "Início do diário" },
        { id: "2", date: "28/05", weight: 88.0, feeling: "bem", notes: "Primeira semana de constatação" },
        { id: "3", date: "02/06", weight: 86.8, feeling: "excelente", notes: "Disposição subindo no treino" },
        { id: "4", date: "04/06", weight: 85.0, feeling: "excelente", notes: "Retenção abdominal diminuída" }
      ]
    };
  });

  // Sync general targetWeight to tracking state on profile generation
  useEffect(() => {
    if (planData?.inputs.targetWeight) {
      setTrackingData(prev => {
        const updated = {
          ...prev,
          targetWeight: Number(planData.inputs.targetWeight) || prev.targetWeight
        };
        localStorage.setItem("atlas_go_tracking", JSON.stringify(updated));
        return updated;
      });
    }
  }, [planData]);

  // Load saved plan and tracking from Firebase on mount with robust local storage fallbacks
  useEffect(() => {
    async function loadSavedData() {
      const urlParams = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
      const urlPlanId = urlParams.get("planId");
      const urlTrackingId = urlParams.get("trackingId");

      const savedPlanId = urlPlanId || localStorage.getItem("atlas_go_plan_id");
      const savedTrackingId = urlTrackingId || localStorage.getItem("atlas_go_tracking_id");
      
      const savedLocalPlanFallback = localStorage.getItem("atlas_go_plan_data_fallback");
      const savedLocalTracking = localStorage.getItem("atlas_go_tracking");
      
      // Load offline version instantly from local storage (if we're not loading a specific URL plan ID or if it matches)
      if (savedLocalPlanFallback && (!urlPlanId || urlPlanId === localStorage.getItem("atlas_go_plan_id"))) {
        try {
          const parsed = JSON.parse(savedLocalPlanFallback);
          setPlanData(parsed);
          setCurrentView("dashboard");
        } catch (e) {
          console.error("Error parsing offline fallback plan", e);
        }
      }

      if (savedLocalTracking && (!urlTrackingId || urlTrackingId === localStorage.getItem("atlas_go_tracking_id"))) {
        try {
          const parsed = JSON.parse(savedLocalTracking);
          setTrackingData(parsed);
        } catch (e) {
          console.error("Error parsing offline fallback tracking", e);
        }
      }

      // Refresh / Synchronize in background if IDs exist and we have network
      if (savedPlanId) {
        try {
          const loadedPlan = await loadUserPlan(savedPlanId);
          if (loadedPlan) {
            setPlanData(loadedPlan);
            if (!urlPlanId) {
              localStorage.setItem("atlas_go_plan_data_fallback", JSON.stringify(loadedPlan));
            }
          }
        } catch (e) {
          console.warn("Background Firebase plan sync skipped/failed:", e);
        }
      }
      
      if (savedTrackingId) {
        try {
          const loadedTracking = await loadTrackingData(savedTrackingId);
          if (loadedTracking) {
            setTrackingData(loadedTracking);
            if (!urlTrackingId) {
              localStorage.setItem("atlas_go_tracking", JSON.stringify(loadedTracking));
            }
          }
        } catch (e) {
          console.warn("Background Firebase tracking sync skipped/failed:", e);
        }
      }
    }
    loadSavedData();
  }, []);

  // Synchronize trackingData modifications to localStorage & Firestore Cloud in real-time
  useEffect(() => {
    if (trackingData) {
      localStorage.setItem("atlas_go_tracking", JSON.stringify(trackingData));
    }
    const trackingId = localStorage.getItem("atlas_go_tracking_id");
    if (trackingId && trackingData) {
      saveTrackingData(trackingId, trackingData).catch(e => {
        console.warn("Failed to sync tracking data online to Firestore:", e);
      });
    }
  }, [trackingData]);

  // Print Mode URL Params sync on mount/change
  useEffect(() => {
    if (isPrintMode) {
      if (printQueryScope === "week" || printQueryScope === "day") {
        setPrintScope(printQueryScope);
      }
      if (typeof printQueryDay === "number" && !isNaN(printQueryDay)) {
        setSelectedWorkoutDayIndex(printQueryDay);
      }
    }
  }, [isPrintMode, printQueryScope, printQueryDay]);

  // Handle auto-printing in print tab once data settled
  useEffect(() => {
    if (isPrintMode && planData) {
      const timer = setTimeout(() => {
        window.print();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isPrintMode, planData]);

  // Handler for custom AI Plan API Call
  const handleGeneratePlan = async () => {
    setLoading(true);
    setErrorMessage(null);
    setCurrentView("dashboard"); // Go immediately to dashboard to display elegant skeleton
    setActiveDashboardTab("diet");

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Ocorreu um erro ao gerar a assessoria inteligente.");
      }

      const resJson: ApiResponseData = await response.json();
      if (resJson.success) {
        const newPlanId = "plan_" + Math.random().toString(36).substring(2, 11);
        const newTrackingId = "track_" + Math.random().toString(36).substring(2, 11);
        
        localStorage.setItem("atlas_go_plan_id", newPlanId);
        localStorage.setItem("atlas_go_tracking_id", newTrackingId);
        localStorage.setItem("atlas_go_plan_data_fallback", JSON.stringify(resJson.data));

        // Tenta salvar os dados no Firestore de forma opcional e assíncrona (não-bloqueante)
        try {
          await saveUserPlan(newPlanId, resJson.data);
        } catch (fbErr) {
          console.warn("Firestore saveUserPlan error (checking rules config):", fbErr);
        }

        const initialTracking: TrackingData = {
          targetWeight: Number(resJson.data.inputs.targetWeight) || 78,
          waterIntakeToday: 750,
          waterGoalMl: 3400,
          currentStreakDays: 3,
          completedMeals: ["Café da manhã"],
          habitsChecked: ["treino", "suplementou"],
          weightHistory: [
            { id: "1", date: "24/05", weight: 89.2, feeling: "bem", notes: "Início do diário" },
            { id: "2", date: "28/05", weight: 88.0, feeling: "bem", notes: "Primeira semana de constatação" },
            { id: "3", date: "02/06", weight: 86.8, feeling: "excelente", notes: "Disposição subindo no treino" },
            { id: "4", date: "04/06", weight: 85.0, feeling: "excelente", notes: "Retenção abdominal diminuída" }
          ]
        };

        localStorage.setItem("atlas_go_tracking", JSON.stringify(initialTracking));

        try {
          await saveTrackingData(newTrackingId, initialTracking);
        } catch (fbErr) {
          console.warn("Firestore saveTrackingData error (checking rules config):", fbErr);
        }

        setPlanData(resJson.data);
        setTrackingData(initialTracking);
        setSelectedMealIndex(0);
        setSelectedWorkoutDayIndex(0);
      } else {
        throw new Error("Formato inválido retornado do servidor.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Erro de conexão com os servidores Atlas.");
      setCurrentView("form"); // Switch back to form so they can fix or retry
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isPrintMode) {
    return (
      <div className="bg-white text-slate-900 p-8 min-h-screen text-sm font-sans">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Include a highly visible status for print view to guide them */}
          <div className="bg-emerald-50 border-2 border-emerald-500 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between print:hidden gap-4 shadow-sm animate-fade-in mb-6">
            <div>
              <h4 className="font-extrabold text-emerald-800 text-sm flex items-center gap-1.5">
                <span>🖨️ MODO DE IMPRESSÃO COMPLETO (ATLAS GO)</span>
              </h4>
              <p className="text-[11px] text-slate-600 mt-0.5">Seu layout foi otimizado para gerar um PDF com todas as páginas do plano (Capa + 7 Dias de Treino e Dieta).</p>
            </div>
            <div className="flex gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
              >
                Abrir Janela de Impressão (PDF)
              </button>
              <button
                type="button"
                onClick={() => window.close()}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
              >
                Fechar Aba
              </button>
            </div>
          </div>

          {planData ? (
            <div className="text-slate-900 bg-white min-h-screen text-sm">
              {/* COVER / PRESCRIPTION SHEET */}
              <div className="border-4 border-emerald-600 p-6 rounded-3xl space-y-6 mb-8 bg-slate-50 break-inside-avoid">
                <div className="flex justify-between items-center border-b-2 border-emerald-600 pb-4">
                  <div>
                    <h1 className="text-3xl font-black text-emerald-700 tracking-tight">ATLAS GO</h1>
                    <p className="text-xs uppercase font-extrabold tracking-widest text-slate-500">Assessoria & Nutrição de Alta Performance</p>
                  </div>
                  <div className="text-right">
                    <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded">PRESCRIÇÃO PREMIUM</span>
                    <p className="text-xs text-slate-500 mt-1">Geração: {new Date().toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xl font-black text-slate-800">PLANEJAMENTO INTEGRAL: {planData.inputs.name.toUpperCase()}</h2>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-bold">Objetivo Principal</span>
                      <span className="font-extrabold text-slate-800 uppercase text-xs">{planData.inputs.goal}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-bold">Idade / Peso / Altura</span>
                      <span className="font-extrabold text-slate-800 text-xs">{planData.inputs.age} anos • {planData.inputs.weight}kg • {planData.inputs.height}cm</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-bold">Meta Calórica</span>
                      <span className="font-extrabold text-emerald-600 text-xs">{planData.calculated.targetCalories} kcal / dia</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-bold">Frequência Semanal</span>
                      <span className="font-extrabold text-slate-800 text-xs">{planData.inputs.frequency} treinos / semana</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-xl border border-slate-200">
                    <h3 className="text-xs font-bold text-emerald-700 uppercase mb-1">Diagnóstico Corporal (IMC)</h3>
                    <p className="text-xs text-slate-600 leading-relaxed italic">
                      O seu Índice de Massa Corporal (IMC) é de {planData.calculated.imc}, classificado como {planData.calculated.imcClassification}.
                      "{planData.aiResponse.bmiExplanation}"
                    </p>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200">
                    <h3 className="text-xs font-bold text-emerald-700 uppercase mb-1">Estratégia Nutricional Determina</h3>
                    <p className="text-xs text-slate-600 leading-relaxed italic">
                      "{planData.aiResponse.nutritionalStrategyExplanation}"
                    </p>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200">
                    <h3 className="text-xs font-bold text-emerald-700 uppercase mb-1">Estruturação de Sprints Acadêmicos</h3>
                    <p className="text-xs text-slate-705 font-bold">
                      {planData.aiResponse.trainingSplitName}: {planData.aiResponse.trainingSplitDescription}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-emerald-50 p-3 rounded-lg text-xs leading-relaxed border border-emerald-100">
                    <strong className="text-emerald-800 uppercase block text-[10px] font-bold">Dose de Hidratação Diária</strong>
                    {planData.aiResponse.hydration}
                  </div>
                  <div className="bg-indigo-50 p-3 rounded-lg text-xs leading-relaxed border border-indigo-100">
                    <strong className="text-indigo-800 uppercase block text-[10px] font-bold">Cardio Recomendado</strong>
                    {planData.aiResponse.cardioSuggestion}
                  </div>
                </div>
              </div>

              {/* PAGES FOR EACH DAY OF THE WEEK - ALWAYS PRINT ALL 7 DAYS */}
              {planData.aiResponse.weeklyPlan.map((dayItem, index) => {
                const isRest = dayItem.workoutFocus.toLowerCase().includes("descanso") || dayItem.workoutFocus.toLowerCase().includes("off");
                const mealsList = dayItem.dietaryPlan || [];
                const exercisesList = dayItem.exercises || [];

                return (
                  <div 
                    key={index} 
                    className="page-break-always py-6 space-y-6 border-t-2 border-dashed border-slate-200 pt-8 mt-8"
                  >
                    {/* HEADER OF THE PAGE */}
                    <div className="flex justify-between items-center border-b-2 border-slate-300 pb-3">
                      <div>
                        <span className="text-emerald-700 text-lg font-black uppercase tracking-tight">{dayItem.day}</span>
                        <span className="text-xs uppercase font-extrabold tracking-widest text-slate-500 ml-3">Atlas Go - Planejamento Diário</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 font-bold block">Aluno: {planData.inputs.name.toUpperCase()}</span>
                      </div>
                    </div>

                    {/* WORKOUT FOCUS OVERVIEW */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase block font-bold">Foco do Treinamento</span>
                        <span className="font-extrabold text-slate-800 uppercase text-xs">{dayItem.workoutFocus}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] text-slate-500 uppercase block font-bold">Tipo de Atividade</span>
                        <span className="font-bold text-xs text-slate-700">{isRest ? "Recuperação / Repouso" : "Hipertrofia Ativa"}</span>
                      </div>
                    </div>

                    {/* DETAILED ROTINA GRID */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                      
                      {/* DIET CARD DO DIA */}
                      <div className="space-y-4">
                        <h3 className="text-xs font-black text-emerald-800 uppercase tracking-widest border-b-2 border-emerald-500 pb-1">
                          🍽️ Planejamento de Refeições
                        </h3>
                        <div className="space-y-3">
                          {mealsList.map((mealItem, mIdx) => (
                            <div key={mIdx} className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2 break-inside-avoid shadow-sm animate-fade-in">
                              <div className="flex justify-between items-center">
                                <span className="text-[9.5px] font-black uppercase tracking-wider text-emerald-600">⚡ {mealItem.mealName}</span>
                                <span className="text-[9px] font-mono font-black bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                                  {mealItem.calories} kcal | {mealItem.protein}g P
                                </span>
                              </div>
                              <h4 className="text-[11px] font-extrabold text-slate-800 leading-tight">{mealItem.recipeName}</h4>
                              
                              <div className="text-[10px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                                <strong className="text-[8.5px] uppercase tracking-wide text-slate-500 block mb-1">Ingredientes:</strong>
                                <ul className="list-disc pl-3.5 space-y-0.5 font-sans">
                                  {mealItem.ingredients.map((ing, ingIdx) => (
                                    <li key={ingIdx}>{ing}</li>
                                  ))}
                                </ul>
                              </div>

                              <p className="text-[10px] text-slate-600 leading-normal">
                                <strong className="text-[8.5px] uppercase tracking-wide text-slate-500 block">Preparo:</strong>
                                {mealItem.instructions}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* WORKOUT LIST DO DIA */}
                      <div className="space-y-4">
                        <h3 className="text-xs font-black text-emerald-800 uppercase tracking-widest border-b-2 border-emerald-500 pb-1">
                          🏋️‍♂️ Prescrição de Exercícios
                        </h3>
                        
                        {isRest ? (
                          <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl text-center space-y-2">
                            <span className="text-2xl block">💤</span>
                            <h5 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide bg-transparent">Recuperação e Supercompensação</h5>
                            <p className="text-[10.5px] text-slate-505 leading-relaxed bg-transparent">
                              Dia inteiramente voltado para a recuperação das fibras musculares e das articulações. Mantenha as calorias planejadas e atenda a recomendação de hidratação e descanso recomendados para hoje.
                            </p>
                          </div>
                        ) : exercisesList.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">Nenhum exercício prescrito para hoje.</p>
                        ) : (
                          <div className="space-y-4">
                            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
                              <table className="w-full text-left text-[10px] border-collapse bg-white">
                                <thead>
                                  <tr className="border-b border-slate-300 text-slate-505 uppercase text-[8px] font-bold bg-slate-50">
                                    <th className="py-2 px-3">Exercício</th>
                                    <th className="py-2 px-2 text-center">Séries</th>
                                    <th className="py-2 px-2 text-center">Reps</th>
                                    <th className="py-2 px-3 text-right">Descanso</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {exercisesList.map((ex, exIdx) => (
                                    <tr key={exIdx} className="border-b border-slate-200 break-inside-avoid">
                                      <td className="py-2.5 px-3 font-bold text-slate-800">{exIdx + 1}. {ex.name}</td>
                                      <td className="py-2.5 px-2 text-center font-mono font-semibold text-slate-700 bg-slate-50/20">{ex.sets}</td>
                                      <td className="py-2.5 px-2 text-center font-mono font-semibold text-slate-700 bg-slate-50/20">{ex.reps}</td>
                                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600">{ex.restSec ? `${ex.restSec}s` : "Padrão"}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            {/* Additional instructions/tips */}
                            <div className="bg-emerald-50/50 border border-emerald-100 p-3.5 rounded-xl text-[10px] text-slate-600 leading-relaxed font-semibold">
                              <strong className="text-emerald-800 uppercase block text-[8px] font-bold mb-1">Dica de Ouro de Execução:</strong>
                              Mantenha cadência controlada em todas as repetições (ex. 2s na subida, 3s na descida). A técnica perfeitamente executada previne lesões e aciona os grupamentos musculares alvo com precisão fisiológica máxima.
                            </div>
                          </div>
                        )}
                      </div>

                    </div>

                    {/* PAGE FOOTER IN PRINT OUT */}
                    <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-[8.5px] text-slate-400 font-bold">
                      <span>Atlas Go — Motor de Assessoria Esportiva e Nutrição de Alta Performance</span>
                      <span>Página {index + 2} de 8</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center space-y-4 bg-white/95 rounded-2xl p-8 border border-slate-200">
              <span className="text-4xl">⚠️</span>
              <h2 className="text-lg font-extrabold text-slate-800">Conexão Local de Impressão Desativada</h2>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                Por motivos de sandbox de segurança do navegador, a impressão direta em novas abas requer uma nuvem ativa. 
                <br /><br />
                <strong>Por favor, use diretamente o botão de Impressão na página principal do app!</strong> Ele funciona 100% de forma off-line e instantânea, sem precisar de internet ou banco de dados secundários.
              </p>
              <div className="pt-4">
                <button
                  onClick={() => window.close()}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl uppercase tracking-wider transition"
                >
                  Fechar Janela
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col antialiased selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Wrap everything interactive in the print-hidden container */}
      <div className="print-hidden flex flex-col min-h-screen justify-between w-full">
        {/* SaaS Global Navigation Header branded Atlas Go */}
        <header className="bg-slate-900/80 backdrop-blur border-b border-slate-800 sticky top-0 z-40 px-6 py-4 transition-all print:hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo Brand Title (Atlas Go) */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentView("landing")}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-slate-950 shadow-md shadow-emerald-500/20">
              <Dumbbell size={20} className="font-bold shrink-0" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-[9px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-md">Atlas Go</span>
                <span className="text-[10px] text-slate-400 font-bold hidden sm:inline">• MOTOR FITNESS PREMIUM</span>
              </div>
              <h1 className="text-base font-black text-white tracking-tight leading-none mt-1">ATLAS GO</h1>
            </div>
          </div>

          {/* Corrected Header Menu Links (Styled as highly visible button pills) */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 font-bold text-xs uppercase tracking-wider">
            
            {currentView !== "landing" && (
              <button 
                onClick={() => setCurrentView("landing")}
                className="px-4 py-2 rounded-xl border-2 border-slate-700 hover:border-emerald-500 bg-slate-950 text-white font-black hover:text-emerald-400 transition-all duration-200 cursor-pointer hover:scale-[1.03] active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 shadow-md shadow-slate-950/50"
              >
                Início
              </button>
            )}

            <button 
              onClick={() => {
                setFormStep(1);
                setCurrentView("form");
              }}
              className={`px-4.5 py-2 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:scale-[1.03] active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                currentView === "form" 
                  ? "bg-emerald-500 border-emerald-400 text-slate-950 shadow-xl shadow-emerald-500/25 font-black uppercase" 
                  : "bg-slate-950 border-emerald-500/45 hover:border-emerald-500 text-white font-black hover:text-emerald-400 hover:bg-slate-900 shadow-md shadow-slate-950/50"
              }`}
            >
              Plano Personalizado
            </button>

          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 flex flex-col justify-center">
        
        {/* VIEW 1: LANDING PAGE */}
        {currentView === "landing" && (
          <div className="space-y-16 py-8 md:py-12">
            
            {/* Elegant Hero Section */}
            <div className="text-center max-w-4xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1 text-xs text-emerald-400 rounded-full shadow-inner">
                <Sparkles size={12} className="animate-pulse" />
                <span className="font-extrabold uppercase tracking-wide">Planejamento Científico de Atletas e Amantes de Academia</span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
                Acompanhamento Personalizado e Nutrição de <span className="bg-gradient-to-r from-emerald-400 to-emerald-500 bg-clip-text text-transparent">Alta Performance</span>
              </h1>
              
              <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
                Pare de errar com cardápios estáticos e genéricos. Na plataforma <strong>Atlas Go</strong>, calculamos seus macros biométricos exatos, criamos rotinas fit semanais acopladas com indicação de suplementação e oferecemos um diário de progresso integrado.
              </p>

              {/* Single Polished Centered Action Card */}
              <div className="max-w-xl mx-auto pt-6">
                <div className="bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 p-8 rounded-3xl text-center space-y-6 transition duration-300 flex flex-col justify-between shadow-2xl backdrop-blur-sm">
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xl mx-auto">
                      ⚔️
                    </div>
                    <h3 className="text-xl font-extrabold text-white">Monte seu Plano Personalizado</h3>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                      Responda o nosso questionário rápido. Nosso motor inteligente calculará seus macros esportivos calibrando uma rotina semanal de cardápio e treinos para os 7 dias da semana.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setFormStep(1);
                      setCurrentView("form");
                    }}
                    className="w-full bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-450 hover:to-emerald-350 text-slate-950 font-black text-xs py-4 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 border border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <span>Começar Plano Inteligente</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

            </div>



          </div>
        )}

        {/* VIEW 2: 3-STEP QUESTIONNAIRE (FormWizard) */}
        {currentView === "form" && (
          <div className="space-y-4">
            {errorMessage && (
              <div className="max-w-3xl mx-auto p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl flex items-start gap-3 text-xs animate-fade-in">
                <AlertTriangle className="shrink-0 text-red-400 mt-0.5" size={16} />
                <div className="flex-1 space-y-1">
                  <p className="font-bold uppercase tracking-wide text-red-400">Falha na Geração</p>
                  <p className="text-slate-300 font-sans">{errorMessage}</p>
                </div>
                <button 
                  type="button" 
                  onClick={() => setErrorMessage(null)} 
                  className="text-slate-400 hover:text-white font-bold px-1 text-sm leading-none transition-colors"
                >
                  ✕
                </button>
              </div>
            )}
            <FormWizard
              formData={formData}
              setFormData={setFormData}
              formStep={formStep}
              setFormStep={setFormStep}
              onGenerate={handleGeneratePlan}
              onBack={() => setCurrentView("landing")}
              loading={loading}
            />
          </div>
        )}

        {/* VIEW 3: AI GENERATION RESULT PANEL (Dashboard) */}
        {currentView === "dashboard" && (
          <div className="space-y-6 animate-fade-in py-2">
            
            {/* Show Loading Skeleton while awaiting Gemini stream/JSON */}
            {loading ? (
              <div className="space-y-6 py-12 max-w-4xl mx-auto">
                <div className="flex items-center space-x-3 justify-center mb-6">
                  <div className="w-4 h-4 rounded-full bg-emerald-500 animate-bounce"></div>
                  <div className="w-4 h-4 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-4 h-4 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.4s]"></div>
                </div>
                
                <h3 className="text-center font-bold text-white text-base">GERANDO PAINEL ESPORTIVO INTELIGENTE...</h3>
                <p className="text-center text-xs text-slate-400 max-w-md mx-auto">
                  A nossa IA está processando o perfil físico de {formData.name}, calculando as calorias ideais para {formData.goal} e montando as receitas ricas em proteínas.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
                  <div className="h-24 bg-slate-900 rounded-2xl animate-pulse"></div>
                  <div className="h-24 bg-slate-900 rounded-2xl animate-pulse"></div>
                  <div className="h-24 bg-slate-900 rounded-2xl animate-pulse"></div>
                </div>
                <div className="h-56 bg-slate-900 rounded-2xl animate-pulse"></div>
              </div>
            ) : errorMessage ? (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-2xl text-center space-y-4 max-w-md mx-auto">
                <AlertTriangle size={32} className="mx-auto" />
                <h3 className="font-extrabold uppercase tracking-wide text-sm">Ocorreu um problema</h3>
                <p className="text-xs">{errorMessage}</p>
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => setCurrentView("form")}
                    className="px-4 py-2 bg-slate-900 text-xs font-bold rounded-xl border border-slate-800 hover:bg-slate-850"
                  >
                    Ajustar Parâmetros
                  </button>
                  <button
                    onClick={handleGeneratePlan}
                    className="px-4 py-2 bg-red-500 text-slate-950 text-xs font-bold rounded-xl hover:bg-red-400"
                  >
                    Tentar Novamente
                  </button>
                </div>
              </div>
            ) : !planData ? (
              <div className="text-center py-12 text-slate-500">
                Sem dados de planejamento para exibir. Inicie o questionário para carregar o algoritmo.
              </div>
            ) : (
              
              // DISPLAY SYSTEM PLAN RESULT
              <div className="space-y-6">
                
                {/* Result header layout */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-810 p-5 rounded-3xl shadow-lg">
                  <div>
                    <span className="text-[9px] uppercase font-black text-emerald-400 tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded">
                      Planejamento Gerado Exclusivo
                    </span>
                    <h2 className="text-xl font-extrabold text-white mt-1">Estratégia Integral: Mestre {planData.inputs.name}</h2>
                    <p className="text-xs text-slate-400">
                      Cálculos de micronutrientes, treino de academia e descanso para {planData.inputs.goal}.
                    </p>
                  </div>

                  <div className="flex flex-col items-stretch sm:items-end gap-1.5 w-full md:w-auto print:hidden">
                    <button
                      onClick={handlePrint}
                      className="w-full md:w-auto px-6 py-3 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 font-black text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-emerald-500/10 font-sans uppercase tracking-widest"
                    >
                      <Printer size={15} className="text-slate-950 stroke-[3]" />
                      <span>Imprimir Plano Completo (PDF 8 Págs)</span>
                    </button>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider self-center sm:self-end">
                      Inclui Capa + Prescrições de todos os 7 dias
                    </div>
                  </div>
                </div>

                {/* Grid calculations metrics cards row */}
                <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                  
                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-850">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block">IMC do Aluno</span>
                    <p className="text-xl font-black text-white mt-1">{planData.calculated.imc}</p>
                    <span className="text-[9px] text-emerald-400 mt-1 block font-semibold">{planData.calculated.imcClassification}</span>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-850">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block">Estimação TMB</span>
                    <p className="text-xl font-black text-white mt-1">{planData.calculated.bmr} <span className="text-xs">kcal</span></p>
                    <span className="text-[9px] text-slate-500 block">Basal absoluto</span>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-850">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block">Estimativa TDEE</span>
                    <p className="text-xl font-black text-white mt-1">{planData.calculated.tdee} <span className="text-xs">kcal</span></p>
                    <span className="text-[9px] text-slate-500 block">Gasto total diário</span>
                  </div>

                  <div className="bg-slate-950 border-2 border-emerald-500/30 p-4 rounded-2xl">
                    <span className="text-[9px] text-emerald-400 uppercase tracking-widest font-black block">Alvo Calórico</span>
                    <p className="text-xl font-black text-emerald-400 mt-1">{planData.calculated.targetCalories} <span className="text-xs">kcal</span></p>
                    <span className="text-[9px] text-emerald-300 font-semibold block uppercase">Meta Estratégica</span>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-850 col-span-2">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block">Distribuição Macro Alvo</span>
                    <div className="grid grid-cols-3 gap-2 mt-1 text-center font-mono">
                      <div className="bg-red-500/10 py-1 rounded">
                        <p className="text-[10px] text-red-400 font-bold">P: {planData.calculated.macros.protein}g</p>
                      </div>
                      <div className="bg-blue-500/10 py-1 rounded">
                        <p className="text-[10px] text-blue-400 font-bold">C: {planData.calculated.macros.carbs}g</p>
                      </div>
                      <div className="bg-yellow-500/10 py-1 rounded">
                        <p className="text-[10px] text-yellow-405 font-bold">G: {planData.calculated.macros.fat}g</p>
                      </div>
                    </div>
                  </div>

                </div>

                {/* AI Coaching Explanation Text Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-850 space-y-1.5">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Classificação & Diagnóstico Corporal</span>
                    <p className="text-xs text-slate-200 leading-relaxed italic">
                      "{planData.aiResponse.bmiExplanation}"
                    </p>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-850 space-y-1.5">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Estratégia Metabólica Determinada</span>
                    <p className="text-xs text-slate-200 leading-relaxed italic">
                      "{planData.aiResponse.nutritionalStrategyExplanation}"
                    </p>
                  </div>
                </div>

                {/* 7-Day Unified Calendar Day Selector */}
                <div className="bg-slate-905 p-5 rounded-3xl border border-slate-800 space-y-4 shadow-lg mb-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <span className="bg-emerald-500 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider font-extrabold text-[10px]">
                        PROGRAMAÇÃO SEMANAL COMPLETA (7 DIAS)
                      </span>
                      <h3 className="text-sm font-bold text-white mt-1.5 uppercase">Rotina de Dieta & Exercícios de Segunda a Domingo</h3>
                      <p className="text-xs text-slate-400">Selecione o dia abaixo para visualizar o cardápio e a lista de exercícios correspondentes.</p>
                    </div>

                    <div className="text-right">
                      <p className="text-[9px] text-slate-500 uppercase font-black">Divisão de Treinos (Split)</p>
                      <p className="text-xs font-semibold text-emerald-400">{planData.aiResponse.trainingSplitName || "Split Muscular"}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 bg-slate-950 p-4.5 rounded-2xl border border-slate-850 leading-relaxed font-semibold">
                    <strong>Metodologia Aplicada: </strong> {planData.aiResponse.trainingSplitDescription || "Metodologia prescrita pelo motor de assessoria inteligente."}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                    {planData.aiResponse.weeklyPlan.map((dayItem, index) => {
                      const isRest = dayItem.workoutFocus.toLowerCase().includes("descanso") || dayItem.workoutFocus.toLowerCase().includes("off");
                      const isSelected = selectedWorkoutDayIndex === index;
                      return (
                        <button
                          type="button"
                          key={index}
                          onClick={() => {
                            setSelectedWorkoutDayIndex(index);
                            setSelectedMealIndex(0); // Reset selected meal index on day change
                          }}
                          className={`p-4 rounded-3xl border-2 text-left cursor-pointer transition-all duration-300 select-none flex flex-col justify-between min-h-[110px] w-full focus:outline-none transform hover:scale-[1.03] active:scale-[0.97] ${
                            isSelected
                              ? "bg-gradient-to-br from-emerald-900/50 to-slate-900/90 border-emerald-400 text-emerald-300 shadow-xl shadow-emerald-500/15 font-black ring-4 ring-emerald-500/10 scale-[1.02]" 
                              : isRest
                                ? "bg-slate-950 border-slate-900 text-slate-500 hover:bg-slate-900/60 hover:border-slate-800" 
                                : "bg-slate-900/60 border-slate-800 text-slate-200 hover:bg-slate-850/80 hover:border-slate-700 hover:shadow-lg hover:shadow-slate-900/45"
                          }`}
                        >
                          <div className="flex justify-between items-center w-full">
                            <span className={`text-[10px] font-extrabold uppercase tracking-widest ${isSelected ? "text-emerald-400 font-black" : "text-slate-450"}`}>{dayItem.day}</span>
                            {isSelected ? (
                              <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                              </span>
                            ) : (
                              !isRest && <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                            )}
                          </div>
                          
                          <div className="mt-2 text-left w-full min-w-0">
                            <span className={`text-[11px] font-black leading-snug uppercase block break-words tracking-wide ${
                              isRest 
                                ? isSelected ? "text-slate-350" : "text-slate-500" 
                                : isSelected ? "text-white font-black" : "text-slate-200"
                            }`}>
                              {isRest ? "OFF" : dayItem.workoutFocus}
                            </span>
                            {!isRest && (
                              <span className={`text-[9px] font-semibold mt-1 block uppercase tracking-wider ${
                                isSelected ? "text-emerald-300" : "text-slate-500"
                              }`}>
                                {dayItem.exercises ? `${dayItem.exercises.length} Exercícios` : "Musculação"}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Unified Diet & Exercise Pane for the Selected Day */}
                {(() => {
                  const activeDayPlan = planData.aiResponse.weeklyPlan[selectedWorkoutDayIndex];
                  if (!activeDayPlan) return <p className="text-xs text-slate-400 text-center">Nenhum plano configurado para este dia.</p>;
                  
                  const isRest = activeDayPlan.workoutFocus.toLowerCase().includes("descanso") || activeDayPlan.workoutFocus.toLowerCase().includes("off");
                  const exerciseList = activeDayPlan.exercises || [];
                  const mealsList = activeDayPlan.dietaryPlan || [];

                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                      
                      {/* Diet Meals Column */}
                      <div className="lg:col-span-5 space-y-4">
                        <div className="flex justify-between items-center bg-slate-950/45 border border-slate-850 p-4 rounded-2xl">
                          <span className="text-[10px] uppercase text-emerald-400 font-extrabold tracking-widest">
                            🍽️ CARDÁPIO • {activeDayPlan.day.toUpperCase()}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono font-bold">{mealsList.length} refeições</span>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                          {mealsList.map((mealItem, index) => {
                            const isSelected = selectedMealIndex === index;
                            return (
                              <button
                                type="button"
                                key={index}
                                onClick={() => setSelectedMealIndex(index)}
                                className={`p-4.5 rounded-3xl border-2 text-left cursor-pointer transition-all duration-300 focus:outline-none w-full transform hover:scale-[1.015] active:scale-[0.985] ${
                                  isSelected 
                                    ? "bg-gradient-to-r from-emerald-950/40 to-slate-900 border-emerald-500 shadow-lg shadow-emerald-950/20 text-white ring-4 ring-emerald-500/5" 
                                    : "bg-slate-950/75 border-slate-850 text-slate-400 hover:border-slate-705 hover:bg-slate-900/50 hover:shadow-md"
                                }`}
                              >
                                <div className="flex justify-between items-center gap-4 font-semibold">
                                  <div className="min-w-0 flex-1">
                                    <span className={`text-[9.5px] font-black uppercase tracking-widest block mb-0.5 ${isSelected ? "text-emerald-400" : "text-slate-500"}`}>
                                      ⚡ {mealItem.mealName}
                                    </span>
                                    <h4 className={`text-xs sm:text-sm font-black leading-tight break-words pr-2 ${isSelected ? "text-white" : "text-slate-200"}`}>
                                      {mealItem.recipeName}
                                    </h4>
                                  </div>
                                  <div className="text-right font-mono leading-tight shrink-0 bg-slate-950/85 border border-slate-800/80 rounded-2xl px-3 py-1.5 min-w-[76px] shadow-inner">
                                    <span className="block text-emerald-400 text-xs font-black">{mealItem.calories} <span className="text-[9px] font-normal uppercase">kcal</span></span>
                                    <span className="block text-slate-400 text-[10px] font-bold mt-0.5">{mealItem.protein}g <span className="text-[9px] font-normal text-slate-500">PROT</span></span>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Selected Meal Details Box */}
                        {(() => {
                          const currentMeal = mealsList[selectedMealIndex] || mealsList[0];
                          if (!currentMeal) return null;
                          return (
                            <div className="bg-slate-900 border border-slate-850 p-5 rounded-3xl space-y-4">
                              <div className="border-b border-slate-800 pb-3">
                                <span className="text-[9px] font-black text-emerald-450 tracking-wider uppercase">
                                  {currentMeal.mealName} • RECEITA PERSONALIZADA
                                </span>
                                <h4 className="text-sm font-black text-white mt-1 flex items-center gap-2">
                                  <Utensils size={14} className="text-emerald-400 shrink-0" />
                                  <span>{currentMeal.recipeName}</span>
                                </h4>
                              </div>
                              <div className="space-y-4 font-semibold">
                                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                                  <h5 className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2 font-bold">Ingredientes Recomendados</h5>
                                  <ul className="text-xs space-y-1.5 text-slate-350 list-disc pl-4">
                                    {currentMeal.ingredients.map((ing, idx) => (
                                      <li key={idx} className="leading-snug">{ing}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 font-semibold">
                                  <h5 className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1.5">Preparo Prático</h5>
                                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                                    {currentMeal.instructions}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Gym Exercises Column */}
                      <div className="lg:col-span-7 space-y-4 font-semibold">
                        <div className="flex justify-between items-center bg-slate-950/45 border border-slate-850 p-4 rounded-2xl">
                          <span className="text-[10px] uppercase text-emerald-400 tracking-widest">
                            🏋️‍♂️ ACADEMIA • FOCO: {activeDayPlan.workoutFocus.toUpperCase()}
                          </span>
                          <span className="text-[10px] bg-slate-900 text-slate-400 border border-slate-800 px-3 py-0.5 rounded-xl font-mono">
                            {isRest ? "Dia OFF" : `${exerciseList.length} Exercícios`}
                          </span>
                        </div>

                        {isRest ? (
                          <div className="bg-slate-950 border border-slate-900 p-8 rounded-3xl text-center space-y-3.5 shadow-xl">
                            <span className="text-3xl block">💤</span>
                            <h5 className="text-sm font-extrabold text-slate-350 uppercase tracking-wide">Descanso & Recuperação</h5>
                            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                              Nenhum exercício resistido de musculação programado para hoje. Músculos se regeneram e crescem durante as janelas de resguardo e sono profundo. Mantenha a hidratação e a disciplina calórica!
                            </p>
                          </div>
                        ) : exerciseList.length === 0 ? (
                          <div className="text-center py-10 bg-slate-950 rounded-2xl border border-slate-850 text-slate-500 text-xs">
                            Nenhum exercício cadastrado para o treino de hoje.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {exerciseList.map((ex, exIdx) => (
                              <button 
                                type="button"
                                key={exIdx} 
                                onClick={() => setSelectedExerciseDetail(ex)}
                                className="w-full text-left bg-gradient-to-b from-slate-900/70 to-slate-900/30 hover:from-slate-900 hover:to-slate-900 border-2 border-slate-850 hover:border-emerald-500/65 hover:shadow-lg hover:shadow-emerald-950/10 p-5 rounded-3xl flex items-center justify-between gap-4 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer group focus:outline-none"
                              >
                                <div className="space-y-2 min-w-0 flex-1">
                                  <div className="flex items-start gap-2.5">
                                    <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[11px] font-black font-mono shrink-0 mt-0.5 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors duration-300">
                                      {exIdx + 1}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <h5 className="text-xs sm:text-sm font-black text-white group-hover:text-emerald-400 transition-colors leading-snug break-words">
                                        {ex.name}
                                      </h5>
                                      <span className="text-[10px] text-emerald-400/85 font-extrabold tracking-wider mt-1 flex items-center gap-1 group-hover:text-emerald-300 transition-colors">
                                        <Info size={11} className="shrink-0 animate-pulse" /> Ver Execução Biomecânica
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 text-[11px] text-slate-405 font-mono pl-8.5">
                                    <span className="bg-slate-950/90 px-2 py-0.5 rounded-lg border border-slate-800 text-slate-350 font-semibold">{ex.sets} séries</span>
                                    <span className="text-slate-600">•</span>
                                    <span className="bg-slate-950/90 px-2 py-0.5 rounded-lg border border-slate-800 text-slate-350 font-semibold">{ex.reps} reps</span>
                                  </div>
                                </div>

                                {ex.restSec && (
                                  <div className="bg-slate-950/90 border border-slate-800 group-hover:border-emerald-500/35 rounded-2xl px-3 py-2 text-center font-mono min-w-[64px] shrink-0 font-bold shadow-inner transition-colors">
                                    <span className="text-[8px] text-slate-500 block uppercase tracking-wider font-extrabold mb-0.5">Descanso</span>
                                    <span className="text-[11px] text-emerald-400 font-black block">{ex.restSec}s</span>
                                  </div>
                                )}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Cardio, Rest, & Hydration */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850">
                            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-1">Prescrição de Cardio</span>
                            <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                              {planData.aiResponse.cardioSuggestion}
                            </p>
                          </div>

                          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850">
                            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-1">Recuperação Celular</span>
                            <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                              {planData.aiResponse.restRecommendations}
                            </p>
                          </div>

                          <div className="bg-emerald-950/20 border border-emerald-500/20 p-4 rounded-2xl">
                            <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-black block mb-1 font-bold">Dose Hidratação</span>
                            <p className="text-xs text-slate-100 leading-relaxed font-semibold">
                              {planData.aiResponse.hydration}
                            </p>
                          </div>
                        </div>

                        {/* Specialist Tips */}
                        <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-850 space-y-2">
                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">3 Dicas Motivacionais Do Especialista</span>
                          <ul className="text-xs space-y-2 text-slate-305">
                            {planData.aiResponse.extraTips?.map((tip, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                      </div>

                    </div>
                  );
                })()}


                {/* TAB CONTENT: TRAINING WEEKLY CALENDAR (DISABLED/DEPRECATED IN FAVOR OF UNIFIED 7-DAY DISPLAY) */}
                {false && (
                  <div className="space-y-6 pt-2">
                    
                    <div className="bg-slate-905 p-5 rounded-3xl border border-slate-800 space-y-5 shadow-lg">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                        <div>
                          <span className="bg-emerald-500 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                            Roteiro de Treinos do Aluno
                          </span>
                          <h3 className="text-lg font-bold text-white mt-1.5">Rotina Fit Semanal & Academia</h3>
                          <p className="text-xs text-slate-400">Desenvolvido com frequência semanal de {planData.inputs.frequency} treinos</p>
                        </div>

                        <div className="text-right">
                          <p className="text-[9px] text-slate-500 uppercase font-black">Split de Foco Sugerido</p>
                          <p className="text-sm font-semibold text-emerald-400">{planData.aiResponse.fitRoutine.trainingSplitName || "Split Muscular"}</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 bg-slate-950 p-4 rounded-xl border border-slate-850 leading-relaxed font-semibold">
                        <strong>Metodologia Aplicada: </strong> {planData.aiResponse.fitRoutine.trainingSplitDescription}
                      </p>

                      <div className="space-y-3">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Calendar size={12} className="text-emerald-400" />
                          <span>Sugestão de Cronograma de Academia (Clique nos dias para ver exercícios)</span>
                        </h4>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                          {planData.aiResponse.fitRoutine.days.map((dayItem, index) => {
                            const isRest = dayItem.focus.toLowerCase().includes("descanso") || dayItem.focus.toLowerCase().includes("off");
                            const isSelected = selectedWorkoutDayIndex === index;
                            return (
                              <div 
                                key={index}
                                onClick={() => setSelectedWorkoutDayIndex(index)}
                                className={`p-3.5 rounded-2xl border flex flex-col justify-between cursor-pointer transition min-h-[96px] text-left select-none ${
                                  isRest 
                                    ? isSelected
                                      ? "bg-slate-900 border-slate-700 text-slate-400 shadow-md"
                                      : "bg-slate-950 border-slate-900 text-slate-500 hover:bg-slate-900/40" 
                                    : isSelected
                                      ? "bg-emerald-950/45 border-emerald-500 text-emerald-300 shadow shadow-emerald-500/10" 
                                      : "bg-slate-950 border-slate-850 hover:border-slate-800 text-white shadow-inner"
                                }`}
                              >
                                <div className="flex justify-between items-center w-full">
                                  <span className="text-[9px] font-extrabold text-slate-450 tracking-wider uppercase">{dayItem.day}</span>
                                  {isSelected && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                  )}
                                </div>
                                <span className={`text-[11px] font-black mt-2 leading-snug uppercase ${
                                  isRest 
                                    ? isSelected ? "text-slate-300" : "text-slate-500" 
                                    : isSelected ? "text-emerald-400" : "text-slate-200"
                                }`}>
                                  {dayItem.focus}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Detailed Exercises recommendations pane */}
                      {(() => {
                        const activeDay = planData.aiResponse.fitRoutine.days[selectedWorkoutDayIndex];
                        if (!activeDay) return null;
                        const isRest = activeDay.focus.toLowerCase().includes("descanso") || activeDay.focus.toLowerCase().includes("off");
                        const exerciseList = activeDay.exercises || [];

                        return (
                          <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4 shadow-inner mt-2">
                            <div className="flex justify-between items-start md:items-center gap-2 border-b border-slate-850 pb-3">
                              <div>
                                <span className="text-[9px] font-black text-emerald-400 tracking-wider uppercase">
                                  Rotina Detalhada • {activeDay.day}
                                </span>
                                <h4 className="text-sm font-bold text-white mt-1 flex items-center gap-1.5">
                                  🏋️‍♂️ Foco Muscular: <span className="text-emerald-400 font-extrabold">{activeDay.focus}</span>
                                </h4>
                              </div>
                              <span className="text-[9px] bg-slate-900 text-slate-400 border border-slate-800 px-2.5 py-1 rounded-xl shrink-0 font-bold">
                                {isRest ? "Dia OFF" : `${exerciseList.length} exercícios sugeridos`}
                              </span>
                            </div>

                            {isRest ? (
                              <div className="text-center py-4 text-slate-500 space-y-2">
                                <span className="text-xl">💤</span>
                                <h5 className="text-xs font-bold text-slate-300">Descanso Construtivo / OFF</h5>
                                <p className="text-[11px] text-slate-400 max-w-sm mx-auto leading-relaxed">
                                  Nenhum esforço resistido prescrito para hoje. Lembre-se, o tecido muscular regenera e cresce durante o sono e repouso de musculação. Mantenha boa hidratação celular!
                                </p>
                              </div>
                            ) : exerciseList.length === 0 ? (
                              <div className="text-center py-4 text-slate-500 text-xs">
                                Seus exercícios recomendados estão sendo calculados para o split de treinos deste dia.
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                {exerciseList.map((ex, exIdx) => (
                                  <div 
                                    key={exIdx} 
                                    className="bg-slate-900/40 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 p-3 rounded-xl flex items-center justify-between gap-4 transition"
                                  >
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-2">
                                        <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[10px] font-bold font-mono">
                                          {exIdx + 1}
                                        </span>
                                        <h5 className="text-xs font-semibold text-white truncate max-w-[200px] sm:max-w-none">{ex.name}</h5>
                                      </div>
                                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                                        <span className="bg-slate-950 px-1.5 py-0.5 rounded text-slate-300">{ex.sets}</span>
                                        <span>•</span>
                                        <span className="bg-slate-950 px-1.5 py-0.5 rounded text-slate-300">{ex.reps} recs</span>
                                      </div>
                                    </div>

                                    {ex.restSec && (
                                      <div className="bg-slate-950 border border-slate-850 rounded-xl px-2 py-1 text-center font-mono min-w-[56px] shrink-0">
                                        <span className="text-[8px] text-slate-500 block uppercase tracking-wide">Descanso</span>
                                        <span className="text-[10px] text-emerald-400 font-bold block">{ex.restSec}s</span>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Cardio Recovery & hydration insights */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                        
                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850">
                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-1">Prescrição de Cardio</span>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {planData.aiResponse.fitRoutine.cardioSuggestion}
                          </p>
                        </div>

                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850">
                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-1">Recuperação Celular</span>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {planData.aiResponse.fitRoutine.restRecommendations}
                          </p>
                        </div>

                        <div className="bg-emerald-950/20 border border-emerald-500/20 p-4 rounded-2xl">
                          <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-black block mb-1">Suporte de Hidratação</span>
                          <p className="text-xs text-slate-100 leading-relaxed">
                            {planData.aiResponse.fitRoutine.hydration}
                          </p>
                        </div>
                      </div>

                      {/* Specialist Tips */}
                      <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-850 space-y-2">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">3 Dicas Motivacionais Do Especialista</span>
                        <ul className="text-xs space-y-2 text-slate-300">
                          {planData.aiResponse.fitRoutine.extraTips?.map((tip, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                    </div>

                  </div>
                )}

              </div>
            )}

          </div>
        )}



      </main>

      {/* Branded Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 mt-12 print:hidden text-slate-500 text-xs text-center sm:text-left transition">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Atlas Go SaaS • Algoritmos esportivos avançados de acompanhamento e nutrição de academia.</p>
          <div className="flex gap-4 font-semibold">
            <a href="#" className="hover:text-slate-300 transition">Termos de Uso</a>
            <a href="#" className="hover:text-slate-300 transition">Políticas Nutricionais</a>
            <a href="#" className="hover:text-slate-300 transition">Eficácia Física</a>
          </div>
        </div>
      </footer>

      </div> {/* Closing the print-hidden container */}

      {/* PRINT-ONLY VERSION FOR PERFECT PDF GENERATION */}
      {planData && (
        <div className="print-only text-slate-900 bg-white min-h-screen p-8 text-sm">
          {/* COVER / PRESCRIPTION SHEET */}
          <div className="border-4 border-emerald-600 p-6 rounded-3xl space-y-6 mb-8 bg-slate-50 break-inside-avoid">
            <div className="flex justify-between items-center border-b-2 border-emerald-600 pb-4">
              <div>
                <h1 className="text-3xl font-black text-emerald-700 tracking-tight">ATLAS GO</h1>
                <p className="text-xs uppercase font-extrabold tracking-widest text-slate-500">Assessoria & Nutrição de Alta Performance</p>
              </div>
              <div className="text-right">
                <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded">PRESCRIÇÃO PREMIUM</span>
                <p className="text-xs text-slate-550 mt-1">Geração: {new Date().toLocaleDateString('pt-BR')}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-black text-slate-800">PLANEJAMENTO INTEGRAL: {planData.inputs.name.toUpperCase()}</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">Objetivo Principal</span>
                  <span className="font-extrabold text-slate-800 uppercase text-xs">{planData.inputs.goal}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">Idade / Peso / Altura</span>
                  <span className="font-extrabold text-slate-800 text-xs">{planData.inputs.age} anos • {planData.inputs.weight}kg • {planData.inputs.height}cm</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">Meta Calórica</span>
                  <span className="font-extrabold text-emerald-600 text-xs">{planData.calculated.targetCalories} kcal / dia</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">Frequência Semanal</span>
                  <span className="font-extrabold text-slate-800 text-xs">{planData.inputs.frequency} treinos / semana</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h3 className="text-xs font-bold text-emerald-705 uppercase mb-1">Diagnóstico Corporal (IMC)</h3>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  O seu Índice de Massa Corporal (IMC) é de {planData.calculated.imc}, classificado como {planData.calculated.imcClassification}.
                  "{planData.aiResponse.bmiExplanation}"
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h3 className="text-xs font-bold text-emerald-705 uppercase mb-1">Estratégia Nutricional Determinada</h3>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  "{planData.aiResponse.nutritionalStrategyExplanation}"
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h3 className="text-xs font-bold text-emerald-705 uppercase mb-1">Estruturação de Sprints Acadêmicos</h3>
                <p className="text-xs text-slate-700 font-bold">
                  {planData.aiResponse.trainingSplitName}: {planData.aiResponse.trainingSplitDescription}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-emerald-50 p-3 rounded-lg text-xs leading-relaxed border border-emerald-100">
                <strong className="text-emerald-800 uppercase block text-[10px] font-bold">Dose de Hidratação Diária</strong>
                {planData.aiResponse.hydration}
              </div>
              <div className="bg-indigo-50 p-3 rounded-lg text-xs leading-relaxed border border-indigo-100">
                <strong className="text-indigo-800 uppercase block text-[10px] font-bold">Cardio Recomendado</strong>
                {planData.aiResponse.cardioSuggestion}
              </div>
            </div>
          </div>

          {/* PAGES FOR EACH DAY OF THE WEEK */}
          {planData.aiResponse.weeklyPlan.map((dayItem, index) => {
            if (printScope === "day" && index !== selectedWorkoutDayIndex) return null;

            const isRest = dayItem.workoutFocus.toLowerCase().includes("descanso") || dayItem.workoutFocus.toLowerCase().includes("off");
            const mealsList = dayItem.dietaryPlan || [];
            const exercisesList = dayItem.exercises || [];

            return (
              <div 
                key={index} 
                className="page-break-always py-6 space-y-6"
              >
                {/* HEADER OF THE PAGE */}
                <div className="flex justify-between items-center border-b-2 border-slate-300 pb-3">
                  <div>
                    <span className="text-emerald-700 text-lg font-black uppercase tracking-tight">{dayItem.day}</span>
                    <span className="mx-2 text-slate-450">|</span>
                    <span className="text-xs uppercase font-extrabold tracking-widest text-slate-500">Atlas Go - Planejamento Diário</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-450 font-bold block">Aluno: {planData.inputs.name.toUpperCase()}</span>
                  </div>
                </div>

                {/* WORKOUT FOCUS OVERVIEW */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center bg-slate-50">
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase block font-bold">Foco do Treinamento</span>
                    <span className="font-extrabold text-slate-800 uppercase text-xs">{dayItem.workoutFocus}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-slate-500 uppercase block font-bold">Tipo de Atividade</span>
                    <span className="font-bold text-xs text-slate-700">{isRest ? "Recuperação / Repouso" : "Hipertrofia Ativa"}</span>
                  </div>
                </div>

                {/* DETAILED ROTINA GRID */}
                <div className="grid grid-cols-2 gap-8 items-start">
                  
                  {/* DIET CARD DO DIA */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-emerald-800 uppercase tracking-widest border-b-2 border-emerald-500 pb-1">
                      🍽️ Planejamento de Refeições
                    </h3>
                    <div className="space-y-3">
                      {mealsList.map((mealItem, mIdx) => (
                        <div key={mIdx} className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2 break-inside-avoid shadow-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-[9.5px] font-black uppercase tracking-wider text-emerald-600">⚡ {mealItem.mealName}</span>
                            <span className="text-[9px] font-mono font-black bg-slate-100 px-2 py-0.5 rounded text-slate-705">
                              {mealItem.calories} kcal | {mealItem.protein}g P
                            </span>
                          </div>
                          <h4 className="text-[11px] font-extrabold text-slate-800 leading-tight">{mealItem.recipeName}</h4>
                          
                          <div className="text-[10px] text-slate-655 bg-slate-50 p-2.5 rounded-lg border border-slate-150">
                            <strong className="text-[8.5px] uppercase tracking-wide text-slate-500 block mb-1">Ingredientes:</strong>
                            <ul className="list-disc pl-3.5 space-y-0.5">
                              {mealItem.ingredients.map((ing, ingIdx) => (
                                <li key={ingIdx}>{ing}</li>
                              ))}
                            </ul>
                          </div>

                          <p className="text-[10px] text-slate-600 leading-normal">
                            <strong className="text-[8.5px] uppercase tracking-wide text-slate-500 block">Preparo:</strong>
                            {mealItem.instructions}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* WORKOUT LIST DO DIA */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-emerald-800 uppercase tracking-widest border-b-2 border-emerald-500 pb-1">
                      🏋️‍♂️ Prescrição de Exercícios
                    </h3>
                    
                    {isRest ? (
                      <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl text-center space-y-2 bg-slate-50">
                        <span className="text-2xl block">💤</span>
                        <h5 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide bg-transparent">Recuperação e Supercompensação</h5>
                        <p className="text-[10.5px] text-slate-500 leading-relaxed bg-transparent">
                          Dia inteiramente voltado para a recuperação das fibras musculares e das articulações. Mantenha as calorias planejadas e atenda a recomendação de hidratação e descanso recomendados para hoje.
                        </p>
                      </div>
                    ) : exercisesList.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">Nenhum exercício prescrito para hoje.</p>
                    ) : (
                      <div className="space-y-4">
                        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                          <table className="w-full text-left text-[10px] border-collapse bg-white">
                            <thead>
                              <tr className="border-b border-slate-300 text-slate-500 uppercase text-[8px] font-bold bg-slate-50">
                                <th className="py-2 px-3">Exercício</th>
                                <th className="py-2 px-2 text-center">Séries</th>
                                <th className="py-2 px-2 text-center">Reps</th>
                                <th className="py-2 px-3 text-right">Descanso</th>
                              </tr>
                            </thead>
                            <tbody>
                              {exercisesList.map((ex, exIdx) => (
                                <tr key={exIdx} className="border-b border-slate-200 break-inside-avoid">
                                  <td className="py-2.5 px-3 font-bold text-slate-800">{exIdx + 1}. {ex.name}</td>
                                  <td className="py-2.5 px-2 text-center font-mono font-semibold text-slate-705 bg-slate-50/20">{ex.sets}</td>
                                  <td className="py-2.5 px-2 text-center font-mono font-semibold text-slate-705 bg-slate-50/20">{ex.reps}</td>
                                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600">{ex.restSec ? `${ex.restSec}s` : "Padrão"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Additional instructions/tips */}
                        <div className="bg-emerald-50/50 border border-emerald-110 p-3.5 rounded-xl text-[10px] text-slate-650 leading-relaxed font-semibold">
                          <strong className="text-emerald-800 uppercase block text-[8px] font-bold mb-1">Dica de Ouro de Execução:</strong>
                          Mantenha cadência controlada em todas as repetições (ex. 2s na subida, 3s na descida). A técnica perfeitamente executada previne lesões e aciona os grupamentos musculares alvo com precisão fisiológica máxima.
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                {/* PAGE FOOTER IN PRINT OUT */}
                <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-[8.5px] text-slate-400 font-bold">
                  <span>Atlas Go — Motor de Assessoria Esportiva e Nutrição de Alta Performance</span>
                  <span>Página {printScope === "day" ? "2 de 2" : `${index + 2} de 8`}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EXERCISE DETAIL MODAL */}
      {selectedExerciseDetail && (() => {
        const guide = getDetailedExerciseGuide(selectedExerciseDetail.name);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in print:hidden">
            <div className="relative w-full max-w-lg bg-slate-900 border-2 border-emerald-500/20 hover:border-emerald-500/40 rounded-3xl p-6 shadow-2xl shadow-emerald-950/40 space-y-5 animate-scale-up max-h-[90vh] overflow-y-auto">
              
              {/* Close Button top-right corner */}
              <button
                type="button"
                onClick={() => setSelectedExerciseDetail(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-950/80 hover:bg-slate-800 p-2 rounded-full border border-slate-800 transition cursor-pointer focus:outline-none"
              >
                <X size={16} />
              </button>

              <div className="border-b border-slate-850 pb-4 pr-8">
                <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black tracking-widest px-2.5 py-1 rounded inline-block uppercase font-extrabold mb-2.5">
                  🏋️‍♂️ GUIA TÉCNICO DE EXECUÇÃO
                </span>
                <h3 className="text-base sm:text-lg font-black text-white leading-snug">
                  {selectedExerciseDetail.name}
                </h3>
              </div>

              {/* Training Specs grid */}
              <div className="grid grid-cols-3 gap-2.5 text-center font-mono">
                <div className="bg-slate-950/90 p-2.5 rounded-2xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 block uppercase tracking-wider font-extrabold mb-0.5">SÉRIES</span>
                  <span className="text-slate-100 text-sm font-black">{selectedExerciseDetail.sets}</span>
                </div>
                <div className="bg-slate-950/90 p-2.5 rounded-2xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 block uppercase tracking-wider font-extrabold mb-0.5">REPETIÇÕES</span>
                  <span className="text-slate-100 text-sm font-black">{selectedExerciseDetail.reps}</span>
                </div>
                <div className="bg-slate-950/90 p-2.5 rounded-2xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 block uppercase tracking-wider font-extrabold mb-0.5">DESCANSO</span>
                  <span className="text-emerald-400 text-sm font-black">{selectedExerciseDetail.restSec ? `${selectedExerciseDetail.restSec}s` : "Padrão"}</span>
                </div>
              </div>

              {/* Details sections */}
              <div className="space-y-4">
                
                <div className="bg-slate-950/90 p-4.5 rounded-2xl border border-slate-850">
                  <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <CheckCircle size={12} className="text-emerald-400" />
                    <span>Como Executar Corretamente</span>
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                    {guide.execution}
                  </p>
                </div>

                <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-850">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 shadow-sm">
                    🎯 MÚSCULOS ATIVADOS E ALVO
                  </h4>
                  <p className="text-xs text-slate-300 font-semibold leading-relaxed">
                    {guide.targetMuscles}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2">
                  <div className="bg-emerald-950/10 border border-emerald-500/10 p-3.5 rounded-xl">
                    <span className="text-[8px] uppercase tracking-wider text-emerald-400 font-black block mb-0.5">💡 DICA ESPECIAL</span>
                    <p className="text-[11px] text-slate-300 leading-snug font-semibold">{guide.proTip}</p>
                  </div>
                  <div className="bg-amber-950/15 border border-amber-500/10 p-3.5 rounded-xl">
                    <span className="text-[8px] uppercase tracking-wider text-amber-400 font-black block mb-0.5">⚠️ PRESERVAÇÃO & SEGURANÇA</span>
                    <p className="text-[11px] text-slate-300 leading-snug font-semibold">{guide.safety}</p>
                  </div>
                </div>

              </div>

              {/* Close CTAs */}
              <div className="pt-3 border-t border-slate-800/80 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedExerciseDetail(null)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-450 hover:to-emerald-350 text-slate-950 font-black text-xs rounded-xl hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer shadow-lg shadow-emerald-500/10 focus:outline-none"
                >
                  Entendi, Prosseguir Treino
                </button>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
